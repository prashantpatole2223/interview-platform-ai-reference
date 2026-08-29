import { useCallback, useEffect, useRef, useState } from 'react';
import { useSocket } from './useSocket';

// Public STUN servers are enough for most direct peer-to-peer connections.
// For production behind restrictive NATs/firewalls you would add a TURN
// server here as well.
const ICE_SERVERS = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }],
};

/**
 * Handles everything WebRTC-related for a single interview room:
 * - getUserMedia (camera/mic)
 * - creating/maintaining an RTCPeerConnection per remote participant
 * - exchanging offers/answers/ICE candidates over the socket
 * - camera/mic toggles
 */
export const useWebRTC = (roomCode) => {
  const { socket, isConnected } = useSocket();

  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({}); // { socketId: { stream, user } }
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [mediaError, setMediaError] = useState(null);

  const peerConnectionsRef = useRef({}); // { socketId: RTCPeerConnection }
  const localStreamRef = useRef(null);

  const createPeerConnection = useCallback(
    (remoteSocketId) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc:ice-candidate', { to: remoteSocketId, candidate: event.candidate });
        }
      };

      pc.ontrack = (event) => {
        setRemoteStreams((prev) => ({
          ...prev,
          [remoteSocketId]: { ...prev[remoteSocketId], stream: event.streams[0] },
        }));
      };

      pc.onconnectionstatechange = () => {
        if (['failed', 'closed', 'disconnected'].includes(pc.connectionState)) {
          // Let the natural cleanup (peer-disconnected event) remove the tile;
          // nothing else to do here beyond logging for now.
          console.warn(`Peer connection with ${remoteSocketId} is ${pc.connectionState}`);
        }
      };

      peerConnectionsRef.current[remoteSocketId] = pc;
      return pc;
    },
    [socket]
  );

  // 1. Acquire camera/microphone as soon as we have a room to join
  useEffect(() => {
    let cancelled = false;

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        setLocalStream(stream);
      } catch (error) {
        setMediaError(
          error.name === 'NotAllowedError'
            ? 'Camera/microphone access was denied. Please allow permissions and refresh.'
            : 'Could not access your camera or microphone. Please check your device settings.'
        );
      }
    };

    if (roomCode) initMedia();

    return () => {
      cancelled = true;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
      }
    };
  }, [roomCode]);

  // 2. Once socket + local stream are ready, join the signaling room and
  //    wire up all WebRTC socket events.
  useEffect(() => {
    if (!socket || !isConnected || !roomCode || !localStream) return undefined;

    socket.emit('room:join', { roomCode }, (response) => {
      if (!response?.success) {
        console.error('Failed to join room:', response?.message);
        return;
      }
      // Announce ourselves so existing peers know to expect an offer from us
      socket.emit('webrtc:ready', { roomCode });
    });

    const handleNewPeer = async ({ socketId, user }) => {
      const pc = createPeerConnection(socketId);
      setRemoteStreams((prev) => ({ ...prev, [socketId]: { ...prev[socketId], user } }));

      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:offer', { roomCode, to: socketId, offer });
      } catch (error) {
        console.error('Error creating WebRTC offer:', error);
      }
    };

    const handleOffer = async ({ from, fromUser, offer }) => {
      const pc = peerConnectionsRef.current[from] || createPeerConnection(from);
      setRemoteStreams((prev) => ({ ...prev, [from]: { ...prev[from], user: fromUser } }));

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', { to: from, answer });
      } catch (error) {
        console.error('Error handling WebRTC offer:', error);
      }
    };

    const handleAnswer = async ({ from, answer }) => {
      const pc = peerConnectionsRef.current[from];
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      } catch (error) {
        console.error('Error handling WebRTC answer:', error);
      }
    };

    const handleIceCandidate = async ({ from, candidate }) => {
      const pc = peerConnectionsRef.current[from];
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error('Error adding ICE candidate:', error);
      }
    };

    const handlePeerDisconnected = ({ socketId }) => {
      const pc = peerConnectionsRef.current[socketId];
      if (pc) {
        pc.close();
        delete peerConnectionsRef.current[socketId];
      }
      setRemoteStreams((prev) => {
        const next = { ...prev };
        delete next[socketId];
        return next;
      });
    };

    socket.on('webrtc:new-peer', handleNewPeer);
    socket.on('webrtc:offer', handleOffer);
    socket.on('webrtc:answer', handleAnswer);
    socket.on('webrtc:ice-candidate', handleIceCandidate);
    socket.on('webrtc:peer-disconnected', handlePeerDisconnected);

    return () => {
      socket.off('webrtc:new-peer', handleNewPeer);
      socket.off('webrtc:offer', handleOffer);
      socket.off('webrtc:answer', handleAnswer);
      socket.off('webrtc:ice-candidate', handleIceCandidate);
      socket.off('webrtc:peer-disconnected', handlePeerDisconnected);

      socket.emit('room:leave');
      Object.values(peerConnectionsRef.current).forEach((pc) => pc.close());
      peerConnectionsRef.current = {};
      setRemoteStreams({});
    };
  }, [socket, isConnected, roomCode, localStream, createPeerConnection]);

  const toggleCamera = useCallback(() => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (!videoTrack) return;
    videoTrack.enabled = !videoTrack.enabled;
    setIsCameraOn(videoTrack.enabled);
  }, []);

  const toggleMic = useCallback(() => {
    if (!localStreamRef.current) return;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (!audioTrack) return;
    audioTrack.enabled = !audioTrack.enabled;
    setIsMicOn(audioTrack.enabled);
  }, []);

  const leaveCall = useCallback(() => {
    if (socket) socket.emit('room:leave');
    Object.values(peerConnectionsRef.current).forEach((pc) => pc.close());
    peerConnectionsRef.current = {};
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);
    setRemoteStreams({});
  }, [socket]);

  return {
    localStream,
    remoteStreams,
    isCameraOn,
    isMicOn,
    mediaError,
    toggleCamera,
    toggleMic,
    leaveCall,
  };
};

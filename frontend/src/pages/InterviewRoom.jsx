import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { useWebRTC } from '../hooks/useWebRTC';
import { useChat } from '../hooks/useChat';
import { getRoomByCode, endRoom } from '../services/roomService';
import VideoTile from '../components/VideoTile';
import ControlsBar from '../components/ControlsBar';
import ChatPanel from '../components/ChatPanel';
import ParticipantsList from '../components/ParticipantsList';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const InterviewRoom = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isConnected } = useSocket();

  const [room, setRoom] = useState(null);
  const [isLoadingRoom, setIsLoadingRoom] = useState(true);
  const [roomError, setRoomError] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [activeTab, setActiveTab] = useState('chat'); // chat | participants (mobile)

  const { socket } = useSocket();
  const { localStream, remoteStreams, isCameraOn, isMicOn, mediaError, toggleCamera, toggleMic, leaveCall } =
    useWebRTC(room ? code : null);
  const { messages, typingUsers, isLoadingHistory, sendMessage, notifyTyping } = useChat(room ? code : null);

  // Load room details up front so we can show a proper "invalid room" state
  useEffect(() => {
    let cancelled = false;

    const loadRoom = async () => {
      setIsLoadingRoom(true);
      setRoomError(null);
      try {
        const fetchedRoom = await getRoomByCode(code);
        if (!cancelled) setRoom(fetchedRoom);
      } catch (error) {
        if (!cancelled) {
          const status = error.response?.status;
          if (status === 404) setRoomError('This room does not exist. Please check the code and try again.');
          else if (status === 410) setRoomError('This interview room has already ended.');
          else setRoomError('Could not load this room right now.');
        }
      } finally {
        if (!cancelled) setIsLoadingRoom(false);
      }
    };

    loadRoom();
    return () => {
      cancelled = true;
    };
  }, [code]);

  // Keep the participants list in sync with the room's presence broadcasts
  useEffect(() => {
    if (!socket) return undefined;
    const handleParticipants = ({ participants: list }) => setParticipants(list);
    socket.on('room:participants', handleParticipants);
    return () => socket.off('room:participants', handleParticipants);
  }, [socket]);

  const handleLeave = () => {
    leaveCall();
    navigate('/dashboard');
  };

  const handleEndRoom = async () => {
    try {
      await endRoom(code);
    } catch (error) {
      // even if this fails, still let the host leave locally
    } finally {
      handleLeave();
    }
  };

  if (isLoadingRoom) {
    return <LoadingSpinner fullScreen label="Loading interview room..." />;
  }

  if (roomError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md">
          <ErrorMessage title="Can't join this room" message={roomError} />
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const isHost = room?.host?._id === user?.id;
  const remoteStreamList = Object.entries(remoteStreams);

  return (
    <div className="flex h-screen flex-col bg-slate-900">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-sm font-semibold text-white sm:text-base">{room?.title}</h1>
          <p className="text-xs text-slate-400">
            Code: <span className="font-mono">{room?.code}</span>
            {!isConnected && <span className="ml-2 text-amber-400">Reconnecting...</span>}
          </p>
        </div>
        {isHost && (
          <button
            onClick={handleEndRoom}
            className="rounded-lg bg-red-600/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            End room
          </button>
        )}
      </div>

      {mediaError && (
        <div className="border-b border-amber-900/40 bg-amber-950/60 px-4 py-2 text-center text-xs text-amber-300">
          {mediaError}
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Video area */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <VideoTile
              stream={localStream}
              name={user?.name}
              isLocal
              isCameraOn={isCameraOn}
              isMicOn={isMicOn}
            />
            {remoteStreamList.map(([socketId, { stream, user: remoteUser }]) => (
              <VideoTile
                key={socketId}
                stream={stream}
                name={remoteUser?.name || 'Participant'}
                isCameraOn
                isMicOn
              />
            ))}
          </div>

          {remoteStreamList.length === 0 && (
            <p className="mt-6 text-center text-sm text-slate-500">
              Waiting for other participants to join...
            </p>
          )}
        </div>

        {/* Side panel: participants + chat */}
        <div className="flex w-full flex-col border-t border-slate-800 bg-white lg:h-auto lg:w-96 lg:border-l lg:border-t-0">
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-3 text-sm font-medium transition ${
                activeTab === 'chat' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-slate-500'
              }`}
            >
              Chat
            </button>
            <button
              onClick={() => setActiveTab('participants')}
              className={`flex-1 py-3 text-sm font-medium transition ${
                activeTab === 'participants' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-slate-500'
              }`}
            >
              Participants ({participants.length})
            </button>
          </div>

          <div className="min-h-0 flex-1">
            {activeTab === 'chat' ? (
              <ChatPanel
                messages={messages}
                typingUsers={typingUsers}
                currentUserId={user?.id}
                isLoading={isLoadingHistory}
                onSend={sendMessage}
                onTyping={notifyTyping}
              />
            ) : (
              <ParticipantsList participants={participants} />
            )}
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex justify-center border-t border-slate-800 bg-slate-950 px-4 py-4">
        <ControlsBar
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onLeave={handleLeave}
        />
      </div>
    </div>
  );
};

export default InterviewRoom;

/**
 * WebRTC signaling over Socket.IO.
 *
 * The actual audio/video never passes through this server — Socket.IO is
 * only used to exchange the SDP offers/answers and ICE candidates that let
 * two browsers negotiate a direct (or TURN-relayed) peer-to-peer connection.
 *
 * Flow for a room with participants A and B:
 *  1. B joins the room -> server tells everyone else (A) that a new peer joined.
 *  2. A creates an RTCPeerConnection, creates an offer, sends it to B (targeted at B's socket id).
 *  3. B receives the offer, creates an answer, sends it back to A.
 *  4. Both sides exchange ICE candidates as they are discovered.
 */
const registerWebRTCHandlers = (io, socket) => {
  /**
   * Client -> Server: "I want to send an SDP offer to peer X"
   * Server -> targeted client only.
   */
  socket.on('webrtc:offer', ({ roomCode, to, offer }) => {
    if (!to || !offer) return;
    io.to(to).emit('webrtc:offer', {
      from: socket.id,
      fromUser: socket.user,
      offer,
    });
  });

  socket.on('webrtc:answer', ({ to, answer }) => {
    if (!to || !answer) return;
    io.to(to).emit('webrtc:answer', {
      from: socket.id,
      answer,
    });
  });

  socket.on('webrtc:ice-candidate', ({ to, candidate }) => {
    if (!to || !candidate) return;
    io.to(to).emit('webrtc:ice-candidate', {
      from: socket.id,
      candidate,
    });
  });

  /**
   * Lets newly joined peers discover who is already in the room so they
   * know which socket ids to send WebRTC offers to.
   */
  socket.on('webrtc:ready', ({ roomCode }) => {
    if (!roomCode) return;
    socket.to(roomCode).emit('webrtc:new-peer', {
      socketId: socket.id,
      user: socket.user,
    });
  });

  socket.on('disconnect', () => {
    const roomCode = socket.data.roomCode;
    if (roomCode) {
      socket.to(roomCode).emit('webrtc:peer-disconnected', { socketId: socket.id });
    }
  });
};

module.exports = registerWebRTCHandlers;

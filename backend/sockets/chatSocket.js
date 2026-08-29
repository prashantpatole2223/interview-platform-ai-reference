const Room = require('../models/Room');
const Message = require('../models/Message');

// Tracks which users are in which room, per socket, so we can broadcast an
// accurate participants list and clean up properly on disconnect.
// Shape: { [roomCode]: Map<socketId, { id, name, avatarColor }> }
const roomParticipants = {};

const getParticipantsList = (roomCode) => {
  const map = roomParticipants[roomCode];
  if (!map) return [];
  return Array.from(map.values());
};

/**
 * Registers all real-time chat + room-presence event handlers for a socket.
 */
const registerChatHandlers = (io, socket) => {
  /**
   * Client emits this right after navigating into the Interview Room page.
   */
  socket.on('room:join', async ({ roomCode }, callback) => {
    try {
      if (!roomCode) throw new Error('roomCode is required');

      const room = await Room.findOne({ code: roomCode.toUpperCase() });
      if (!room) {
        return callback?.({ success: false, message: 'Room not found' });
      }
      if (room.status === 'ended') {
        return callback?.({ success: false, message: 'This room has already ended' });
      }

      socket.join(roomCode);
      socket.data.roomCode = roomCode;

      if (!roomParticipants[roomCode]) {
        roomParticipants[roomCode] = new Map();
      }
      roomParticipants[roomCode].set(socket.id, socket.user);

      // Tell everyone else in the room a new participant joined
      socket.to(roomCode).emit('room:participant-joined', { participant: socket.user });

      // Send the full current participants list back to everyone (including the joiner)
      io.to(roomCode).emit('room:participants', { participants: getParticipantsList(roomCode) });

      return callback?.({ success: true, participants: getParticipantsList(roomCode) });
    } catch (error) {
      return callback?.({ success: false, message: error.message });
    }
  });

  /**
   * Persists a chat message to MongoDB and broadcasts it to the room.
   */
  socket.on('chat:message', async ({ roomCode, text }, callback) => {
    try {
      if (!roomCode || !text?.trim()) throw new Error('roomCode and text are required');

      const room = await Room.findOne({ code: roomCode.toUpperCase() });
      if (!room) throw new Error('Room not found');

      const message = await Message.create({
        room: room._id,
        sender: socket.user.id,
        text: text.trim(),
      });

      const payload = {
        _id: message._id,
        room: roomCode,
        text: message.text,
        sender: { _id: socket.user.id, name: socket.user.name, avatarColor: socket.user.avatarColor },
        createdAt: message.createdAt,
      };

      io.to(roomCode).emit('chat:message', payload);
      callback?.({ success: true });
    } catch (error) {
      callback?.({ success: false, message: error.message });
    }
  });

  /**
   * Typing indicator: broadcast to everyone else in the room only.
   */
  socket.on('chat:typing', ({ roomCode, isTyping }) => {
    if (!roomCode) return;
    socket.to(roomCode).emit('chat:typing', {
      userId: socket.user.id,
      name: socket.user.name,
      isTyping: !!isTyping,
    });
  });

  /**
   * Explicit leave (e.g. user clicks "Leave" button) as well as the
   * implicit leave that happens on disconnect.
   */
  const leaveRoom = () => {
    const roomCode = socket.data.roomCode;
    if (!roomCode) return;

    if (roomParticipants[roomCode]) {
      roomParticipants[roomCode].delete(socket.id);
      if (roomParticipants[roomCode].size === 0) {
        delete roomParticipants[roomCode];
      }
    }

    socket.to(roomCode).emit('room:participant-left', { participantId: socket.user.id });
    io.to(roomCode).emit('room:participants', { participants: getParticipantsList(roomCode) });

    socket.leave(roomCode);
    socket.data.roomCode = null;
  };

  socket.on('room:leave', leaveRoom);
  socket.on('disconnect', leaveRoom);
};

module.exports = registerChatHandlers;

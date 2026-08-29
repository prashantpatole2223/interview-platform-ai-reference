const Room = require('../models/Room');
const Message = require('../models/Message');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateUniqueRoomCode } = require('../services/roomService');

/**
 * POST /api/rooms
 * Creates a new interview room. The creator automatically becomes the host.
 */
const createRoom = asyncHandler(async (req, res) => {
  const { title, description, scheduledAt } = req.body;

  const code = await generateUniqueRoomCode();

  const room = await Room.create({
    code,
    title,
    description,
    host: req.user._id,
    scheduledAt: scheduledAt || null,
    participants: [{ user: req.user._id, role: 'host' }],
  });

  const populated = await room.populate('host', 'name email avatarColor');

  res.status(201).json({ success: true, message: 'Room created successfully', data: { room: populated } });
});

/**
 * POST /api/rooms/join
 * Body: { code }
 * Adds the current user to the room's participant list if not already in it.
 */
const joinRoom = asyncHandler(async (req, res) => {
  const { code } = req.body;

  const room = await Room.findOne({ code: code.trim().toUpperCase() }).populate(
    'host',
    'name email avatarColor'
  );

  if (!room) {
    throw new ApiError(404, 'No room found with this code');
  }

  if (room.status === 'ended') {
    throw new ApiError(410, 'This interview room has already ended');
  }

  const alreadyParticipant = room.participants.some(
    (p) => p.user.toString() === req.user._id.toString()
  );

  if (!alreadyParticipant) {
    room.participants.push({ user: req.user._id, role: 'guest' });
    if (room.status === 'scheduled') {
      room.status = 'active';
    }
    await room.save();
  }

  res.status(200).json({ success: true, message: 'Joined room successfully', data: { room } });
});

/**
 * GET /api/rooms/mine
 * Returns rooms where the current user is either the host or a participant.
 */
const getMyRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find({
    $or: [{ host: req.user._id }, { 'participants.user': req.user._id }],
  })
    .populate('host', 'name email avatarColor')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { rooms } });
});

/**
 * GET /api/rooms/:code
 * Fetches a single room by its code. Used when a candidate lands on the
 * interview room page directly via a shareable link.
 */
const getRoomByCode = asyncHandler(async (req, res) => {
  const { code } = req.params;

  const room = await Room.findOne({ code: code.trim().toUpperCase() })
    .populate('host', 'name email avatarColor')
    .populate('participants.user', 'name email avatarColor');

  if (!room) {
    throw new ApiError(404, 'No room found with this code');
  }

  res.status(200).json({ success: true, data: { room } });
});

/**
 * PATCH /api/rooms/:code/end
 * Only the host can end a room.
 */
const endRoom = asyncHandler(async (req, res) => {
  const { code } = req.params;

  const room = await Room.findOne({ code: code.trim().toUpperCase() });
  if (!room) {
    throw new ApiError(404, 'No room found with this code');
  }

  if (room.host.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the host can end this room');
  }

  room.status = 'ended';
  room.endedAt = new Date();
  await room.save();

  res.status(200).json({ success: true, message: 'Room ended', data: { room } });
});

/**
 * GET /api/rooms/:code/messages
 * Returns the chat history for a room, used to hydrate the chat panel
 * when a user (re)joins.
 */
const getRoomMessages = asyncHandler(async (req, res) => {
  const { code } = req.params;

  const room = await Room.findOne({ code: code.trim().toUpperCase() });
  if (!room) {
    throw new ApiError(404, 'No room found with this code');
  }

  const messages = await Message.find({ room: room._id })
    .populate('sender', 'name avatarColor')
    .sort({ createdAt: 1 });

  res.status(200).json({ success: true, data: { messages } });
});

module.exports = { createRoom, joinRoom, getMyRooms, getRoomByCode, endRoom, getRoomMessages };

// Message creation happens over Socket.IO in real time (see sockets/chatSocket.js).
// This controller currently only exposes read access via roomController.getRoomMessages.
// It is kept as its own file/route in case REST-based message management
// (e.g. moderation, deletion) is needed later.
module.exports = {};

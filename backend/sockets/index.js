const { verifyAccessToken } = require('../services/tokenService');
const User = require('../models/User');
const registerChatHandlers = require('./chatSocket');
const registerWebRTCHandlers = require('./webrtcSocket');

/**
 * Authenticates every incoming socket connection using the same access
 * token issued by the REST auth endpoints. The client sends it via
 * `socket.handshake.auth.token`.
 */
const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication error: no token provided'));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new Error('Authentication error: user not found'));
    }

    socket.user = {
      id: user._id.toString(),
      name: user.name,
      avatarColor: user.avatarColor,
    };
    return next();
  } catch (error) {
    return next(new Error('Authentication error: invalid or expired token'));
  }
};

/**
 * Wires up all Socket.IO namespaces/handlers on the given io instance.
 * Called once from server.js.
 */
const initSockets = (io) => {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (user: ${socket.user.name})`);

    registerChatHandlers(io, socket);
    registerWebRTCHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id} (user: ${socket.user.name})`);
    });
  });
};

module.exports = initSockets;

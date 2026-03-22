/**
 * @file config/socket.js
 * @description Socket.IO setup for real-time order tracking and notifications.
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (User: ${socket.userId})`);

    // Join user's personal room for targeted notifications
    socket.join(`user:${socket.userId}`);

    // Join role-based rooms
    if (socket.userRole === 'admin') socket.join('admin:room');
    if (socket.userRole === 'seller') socket.join(`seller:${socket.userId}`);

    // Order tracking
    socket.on('track:order', (orderId) => {
      socket.join(`order:${orderId}`);
      logger.info(`User ${socket.userId} tracking order ${orderId}`);
    });

    socket.on('untrack:order', (orderId) => {
      socket.leave(`order:${orderId}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('✅ Socket.IO initialized');
  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};

// Helper: emit to specific user
const emitToUser = (userId, event, data) => {
  getIO().to(`user:${userId}`).emit(event, data);
};

// Helper: emit order status update
const emitOrderUpdate = (orderId, data) => {
  getIO().to(`order:${orderId}`).emit('order:updated', data);
};

// Helper: broadcast to all admins
const emitToAdmins = (event, data) => {
  getIO().to('admin:room').emit(event, data);
};

module.exports = { initSocket, getIO, emitToUser, emitOrderUpdate, emitToAdmins };

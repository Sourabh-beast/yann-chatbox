const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { getRedisClient } = require('./redis');
const { verifyToken } = require('../utils/jwt');
const socketService = require('../services/socketService');
const presenceService = require('../services/presenceService');

let io = null;

async function initializeSocketIO(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Redis adapter for horizontal scaling
  const redisClient = getRedisClient();
  const pubClient = redisClient.duplicate();
  const subClient = redisClient.duplicate();

  await pubClient.connect();
  await subClient.connect();

  io.adapter(createAdapter(pubClient, subClient));

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token required'));
      }

      const decoded = verifyToken(token);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Set user online
    await presenceService.setUserOnline(socket.userId, socket.id);
    
    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Event handlers
    socket.on('join_conversation', async (data) => {
      await socketService.handleJoinConversation(socket, data);
    });

    socket.on('message', async (data) => {
      await socketService.handleMessage(io, socket, data);
    });

    socket.on('message_delivered', async (data) => {
      await socketService.handleMessageDelivered(io, socket, data);
    });

    socket.on('message_read', async (data) => {
      await socketService.handleMessageRead(io, socket, data);
    });

    socket.on('typing', async (data) => {
      await socketService.handleTyping(socket, data);
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);
      await presenceService.setUserOffline(socket.userId, socket.id);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  console.log('Socket.IO initialized');
  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
}

module.exports = { initializeSocketIO, getIO };
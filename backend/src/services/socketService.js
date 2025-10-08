const Conversation = require('../models/Conversation');
const messageService = require('./messageService');
const { checkMessageRateLimit } = require('../middleware/rateLimiter');
const { getIO } = require('../config/socket');

async function handleJoinConversation(socket, data) {
  try {
    const { conversationId } = data;

    // Verify conversation exists and user is participant
    const conversation = await Conversation.findOne({ conversationId });
    if (!conversation) {
      socket.emit('error', {
        code: 'CONVERSATION_NOT_FOUND',
        message: 'Conversation not found'
      });
      return;
    }

    const isParticipant = conversation.participants.some(
      p => p.userId === socket.userId
    );
    if (!isParticipant) {
      socket.emit('error', {
        code: 'NOT_PARTICIPANT',
        message: 'You are not a participant in this conversation'
      });
      return;
    }

    // Join the conversation room
    socket.join(`conversation:${conversationId}`);
    
    socket.emit('joined_conversation', {
      conversationId,
      participants: conversation.participants,
      timestamp: new Date().toISOString(),
    });

    // Notify other participants that user is online
    socket.to(`conversation:${conversationId}`).emit('presence', {
      userId: socket.userId,
      status: 'online',
      timestamp: new Date().toISOString(),
    });

    console.log(`User ${socket.userId} joined conversation ${conversationId}`);
  } catch (error) {
    console.error('Join conversation error:', error);
    socket.emit('error', {
      code: 'JOIN_FAILED',
      message: 'Failed to join conversation'
    });
  }
}

async function handleMessage(io, socket, data) {
  try {
    const { conversationId, tempId, type, text, metadata } = data;

    // Rate limiting
    if (!checkMessageRateLimit(socket.userId)) {
      socket.emit('error', {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many messages sent',
        tempId
      });
      return;
    }

    // Create message
    const result = await messageService.createMessage({
      conversationId,
      senderId: socket.userId,
      senderRole: socket.userRole,
      type,
      text,
      metadata,
      tempId,
    });

    if (!result.success) {
      socket.emit('error', {
        code: result.code,
        message: result.error,
        tempId
      });
      return;
    }

    // Send acknowledgment to sender
    socket.emit('message_ack', {
      tempId,
      messageId: result.message.messageId,
      createdAt: result.message.createdAt,
    });

    // Broadcast message to all participants in the conversation
    io.to(`conversation:${conversationId}`).emit('message', result.message);

    console.log(`Message ${result.message.messageId} sent in conversation ${conversationId}`);
  } catch (error) {
    console.error('Handle message error:', error);
    socket.emit('error', {
      code: 'MESSAGE_SEND_FAILED',
      message: 'Failed to send message',
      tempId: data.tempId
    });
  }
}

async function handleMessageDelivered(io, socket, data) {
  try {
    const { messageId } = data;

    const result = await messageService.markMessageDelivered(messageId, socket.userId);
    
    if (result.success) {
      // Notify sender about delivery
      const message = result.message;
      io.to(`conversation:${message.conversationId}`).emit('message_delivered', {
        messageId: message.messageId,
        deliveredAt: message.deliveredAt,
        userId: socket.userId,
      });
    }
  } catch (error) {
    console.error('Handle message delivered error:', error);
  }
}

async function handleMessageRead(io, socket, data) {
  try {
    const { messageId } = data;

    const result = await messageService.markMessageRead(messageId, socket.userId);
    
    if (result.success) {
      // Notify sender about read status
      const message = result.message;
      io.to(`conversation:${message.conversationId}`).emit('message_read', {
        messageId: message.messageId,
        readAt: message.readAt,
        userId: socket.userId,
      });
    }
  } catch (error) {
    console.error('Handle message read error:', error);
  }
}

async function handleTyping(socket, data) {
  try {
    const { conversationId, isTyping } = data;

    // Broadcast typing status to other participants
    socket.to(`conversation:${conversationId}`).emit('typing', {
      conversationId,
      userId: socket.userId,
      userRole: socket.userRole,
      isTyping,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Handle typing error:', error);
  }
}

module.exports = {
  handleJoinConversation,
  handleMessage,
  handleMessageDelivered,
  handleMessageRead,
  handleTyping,
};
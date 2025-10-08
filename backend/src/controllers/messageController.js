const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const messageService = require('../services/messageService');

async function getMessages(req, res) {
  try {
    const { conversationId } = req.params;
    const { limit = 30, before } = req.validatedData;

    // Verify user is participant
    const conversation = await Conversation.findOne({ conversationId });
    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
        code: 'CONVERSATION_NOT_FOUND'
      });
    }

    const isParticipant = conversation.participants.some(
      p => p.userId === req.userId
    );
    if (!isParticipant) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'NOT_PARTICIPANT'
      });
    }

    // Build query
    const query = { conversationId };
    if (before) {
      const beforeMessage = await Message.findOne({ messageId: before });
      if (beforeMessage) {
        query.createdAt = { $lt: beforeMessage.createdAt };
      }
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    const formattedMessages = messages.reverse().map(msg => ({
      messageId: msg.messageId,
      conversationId: msg.conversationId,
      senderId: msg.senderId,
      senderRole: msg.senderRole,
      type: msg.type,
      text: msg.text,
      metadata: msg.metadata,
      status: msg.status,
      createdAt: msg.createdAt,
      deliveredAt: msg.deliveredAt,
      readAt: msg.readAt,
    }));

    res.json({
      messages: formattedMessages,
      hasMore: messages.length === parseInt(limit),
      oldestMessageId: formattedMessages[0]?.messageId,
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      error: 'Failed to get messages',
      code: 'MESSAGES_GET_FAILED'
    });
  }
}

async function sendMessageHTTP(req, res) {
  try {
    const { conversationId } = req.params;
    const messageData = req.validatedData;

    const result = await messageService.createMessage({
      conversationId,
      senderId: req.userId,
      senderRole: req.userRole,
      ...messageData,
    });

    if (!result.success) {
      return res.status(result.status || 500).json({
        error: result.error,
        code: result.code
      });
    }

    res.status(201).json(result.message);
  } catch (error) {
    console.error('Send message HTTP error:', error);
    res.status(500).json({
      error: 'Failed to send message',
      code: 'MESSAGE_SEND_FAILED'
    });
  }
}

module.exports = {
  getMessages,
  sendMessageHTTP,
};

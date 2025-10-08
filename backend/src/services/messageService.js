const { v4: uuidv4 } = require('uuid');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { sanitizeMessage } = require('../utils/validators');
const pushService = require('./pushService');

async function createMessage(data) {
  try {
    const { conversationId, senderId, senderRole, type, text, metadata, tempId } = data;

    // Verify conversation exists and user is participant
    const conversation = await Conversation.findOne({ conversationId });
    if (!conversation) {
      return {
        success: false,
        status: 404,
        error: 'Conversation not found',
        code: 'CONVERSATION_NOT_FOUND'
      };
    }

    const isParticipant = conversation.participants.some(p => p.userId === senderId);
    if (!isParticipant) {
      return {
        success: false,
        status: 403,
        error: 'User not a participant',
        code: 'NOT_PARTICIPANT'
      };
    }

    // Check for duplicate using tempId
    if (tempId) {
      const existing = await Message.findOne({ tempId });
      if (existing) {
        return {
          success: true,
          message: formatMessage(existing),
          duplicate: true
        };
      }
    }

    // Create message
    const messageId = `msg_${uuidv4()}`;
    const sanitizedText = type === 'text' ? sanitizeMessage(text) : text;

    const message = await Message.create({
      messageId,
      conversationId,
      senderId,
      senderRole,
      type: type || 'text',
      text: sanitizedText,
      metadata,
      tempId,
      status: 'sent',
      createdAt: new Date(),
    });

    // Update conversation
    await Conversation.findOneAndUpdate(
      { conversationId },
      {
        lastMessage: {
          text: sanitizedText,
          senderId,
          createdAt: message.createdAt,
        },
        updatedAt: new Date(),
        $inc: conversation.participants
          .filter(p => p.userId !== senderId)
          .reduce((acc, p) => {
            acc[`unreadCount.${p.userId}`] = 1;
            return acc;
          }, {})
      }
    );

    // Get recipient info for push notification
    const recipient = conversation.participants.find(p => p.userId !== senderId);
    if (recipient) {
      await pushService.sendPushNotification({
        userId: recipient.userId,
        conversationId,
        message: {
          messageId: message.messageId,
          senderId,
          senderName: conversation.participants.find(p => p.userId === senderId)?.name,
          text: sanitizedText,
          type,
        }
      });
    }

    return {
      success: true,
      message: formatMessage(message)
    };
  } catch (error) {
    console.error('Create message error:', error);
    return {
      success: false,
      status: 500,
      error: 'Failed to create message',
      code: 'MESSAGE_CREATE_FAILED'
    };
  }
}

async function markMessageDelivered(messageId, userId) {
  try {
    const message = await Message.findOne({ messageId });
    if (!message || message.senderId === userId) {
      return { success: false };
    }

    if (message.deliveredAt) {
      return { success: true, message: formatMessage(message) };
    }

    message.deliveredAt = new Date();
    if (message.status === 'sent') {
      message.status = 'delivered';
    }
    await message.save();

    return { success: true, message: formatMessage(message) };
  } catch (error) {
    console.error('Mark delivered error:', error);
    return { success: false };
  }
}

async function markMessageRead(messageId, userId) {
  try {
    const message = await Message.findOne({ messageId });
    if (!message || message.senderId === userId) {
      return { success: false };
    }

    if (message.readAt) {
      return { success: true, message: formatMessage(message) };
    }

    message.readAt = new Date();
    message.status = 'read';
    if (!message.deliveredAt) {
      message.deliveredAt = message.readAt;
    }
    await message.save();

    // Decrement unread count
    await Conversation.findOneAndUpdate(
      { conversationId: message.conversationId },
      { $inc: { [`unreadCount.${userId}`]: -1 } }
    );

    return { success: true, message: formatMessage(message) };
  } catch (error) {
    console.error('Mark read error:', error);
    return { success: false };
  }
}

function formatMessage(message) {
  return {
    messageId: message.messageId,
    conversationId: message.conversationId,
    senderId: message.senderId,
    senderRole: message.senderRole,
    type: message.type,
    text: message.text,
    metadata: message.metadata,
    status: message.status,
    createdAt: message.createdAt,
    deliveredAt: message.deliveredAt,
    readAt: message.readAt,
    tempId: message.tempId,
  };
}

module.exports = {
  createMessage,
  markMessageDelivered,
  markMessageRead,
};
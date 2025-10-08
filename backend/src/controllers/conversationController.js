const { v4: uuidv4 } = require('uuid');
const Conversation = require('../models/Conversation');
const User = require('../models/User');

async function createConversation(req, res) {
  try {
    const { participants, rideDetails } = req.validatedData;

    // Verify participants exist
    for (const participant of participants) {
      const user = await User.findOne({ userId: participant.userId });
      if (!user) {
        // Create user if doesn't exist
        await User.create({
          userId: participant.userId,
          name: participant.name,
          role: participant.role,
          avatar: participant.avatar,
        });
      }
    }

    // Check if conversation already exists for these participants
    const participantIds = participants.map(p => p.userId).sort();
    const existing = await Conversation.findOne({
      'participants.userId': { $all: participantIds },
      status: 'active'
    });

    if (existing) {
      return res.json({
        conversationId: existing.conversationId,
        message: 'Conversation already exists',
        existing: true
      });
    }

    // Create new conversation
    const conversationId = `conv_${uuidv4()}`;
    const conversation = await Conversation.create({
      conversationId,
      participants,
      rideDetails,
      unreadCount: new Map(participants.map(p => [p.userId, 0])),
    });

    res.status(201).json({
      conversationId: conversation.conversationId,
      participants: conversation.participants,
      rideDetails: conversation.rideDetails,
      createdAt: conversation.createdAt,
      message: 'Conversation created successfully'
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      error: 'Failed to create conversation',
      code: 'CONVERSATION_CREATE_FAILED'
    });
  }
}

async function getConversation(req, res) {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findOne({ conversationId });
    
    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
        code: 'CONVERSATION_NOT_FOUND'
      });
    }

    // Check if user is participant
    const isParticipant = conversation.participants.some(
      p => p.userId === req.userId
    );

    if (!isParticipant) {
      return res.status(403).json({
        error: 'Access denied',
        code: 'NOT_PARTICIPANT'
      });
    }

    res.json({
      conversationId: conversation.conversationId,
      participants: conversation.participants,
      rideDetails: conversation.rideDetails,
      lastMessage: conversation.lastMessage,
      unreadCount: conversation.unreadCount.get(req.userId) || 0,
      status: conversation.status,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      error: 'Failed to get conversation',
      code: 'CONVERSATION_GET_FAILED'
    });
  }
}

async function getUserConversations(req, res) {
  try {
    const conversations = await Conversation.find({
      'participants.userId': req.userId,
      status: 'active'
    })
    .sort({ updatedAt: -1 })
    .limit(50);

    const formattedConversations = conversations.map(conv => ({
      conversationId: conv.conversationId,
      participants: conv.participants,
      lastMessage: conv.lastMessage,
      unreadCount: conv.unreadCount.get(req.userId) || 0,
      updatedAt: conv.updatedAt,
    }));

    res.json({
      conversations: formattedConversations,
      total: conversations.length
    });
  } catch (error) {
    console.error('Get user conversations error:', error);
    res.status(500).json({
      error: 'Failed to get conversations',
      code: 'CONVERSATIONS_GET_FAILED'
    });
  }
}

module.exports = {
  createConversation,
  getConversation,
  getUserConversations,
};
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const messageService = require('../services/messageService');

describe('Message Service', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGO_TEST_URI || 
      'mongodb://localhost:27017/ridechat-test');
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Message.deleteMany({});
    await Conversation.deleteMany({});
  });

  describe('createMessage', () => {
    it('should create a new message', async () => {
      // Create test conversation
      const conversation = await Conversation.create({
        conversationId: 'test_conv_001',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const result = await messageService.createMessage({
        conversationId: conversation.conversationId,
        senderId: 'driver_001',
        senderRole: 'driver',
        type: 'text',
        text: 'Hello passenger',
        tempId: 'temp_123'
      });

      expect(result.success).toBe(true);
      expect(result.message).toHaveProperty('messageId');
      expect(result.message.text).toBe('Hello passenger');
      expect(result.message.senderId).toBe('driver_001');
    });

    it('should prevent duplicate messages using tempId', async () => {
      const conversation = await Conversation.create({
        conversationId: 'test_conv_002',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const messageData = {
        conversationId: conversation.conversationId,
        senderId: 'driver_001',
        senderRole: 'driver',
        type: 'text',
        text: 'Test message',
        tempId: 'temp_unique_123'
      };

      // Send first time
      const result1 = await messageService.createMessage(messageData);
      expect(result1.success).toBe(true);

      // Send again with same tempId
      const result2 = await messageService.createMessage(messageData);
      expect(result2.success).toBe(true);
      expect(result2.duplicate).toBe(true);
      expect(result2.message.messageId).toBe(result1.message.messageId);
    });

    it('should sanitize message text', async () => {
      const conversation = await Conversation.create({
        conversationId: 'test_conv_003',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const result = await messageService.createMessage({
        conversationId: conversation.conversationId,
        senderId: 'driver_001',
        senderRole: 'driver',
        type: 'text',
        text: '  Message with whitespace  ',
      });

      expect(result.success).toBe(true);
      expect(result.message.text).toBe('Message with whitespace');
    });

    it('should fail for non-participant', async () => {
      const conversation = await Conversation.create({
        conversationId: 'test_conv_004',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const result = await messageService.createMessage({
        conversationId: conversation.conversationId,
        senderId: 'stranger_001',
        senderRole: 'passenger',
        type: 'text',
        text: 'Unauthorized message',
      });

      expect(result.success).toBe(false);
      expect(result.code).toBe('NOT_PARTICIPANT');
    });
  });

  describe('markMessageDelivered', () => {
    it('should mark message as delivered', async () => {
      const conversation = await Conversation.create({
        conversationId: 'test_conv_005',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const createResult = await messageService.createMessage({
        conversationId: conversation.conversationId,
        senderId: 'driver_001',
        senderRole: 'driver',
        type: 'text',
        text: 'Test message',
      });

      const result = await messageService.markMessageDelivered(
        createResult.message.messageId,
        'passenger_001'
      );

      expect(result.success).toBe(true);
      expect(result.message.status).toBe('delivered');
      expect(result.message.deliveredAt).toBeTruthy();
    });
  });

  describe('markMessageRead', () => {
    it('should mark message as read and update status', async () => {
      const conversation = await Conversation.create({
        conversationId: 'test_conv_006',
        participants: [
          { userId: 'driver_001', role: 'driver', name: 'Driver' },
          { userId: 'passenger_001', role: 'passenger', name: 'Passenger' }
        ],
        status: 'active'
      });

      const createResult = await messageService.createMessage({
        conversationId: conversation.conversationId,
        senderId: 'driver_001',
        senderRole: 'driver',
        type: 'text',
        text: 'Test message',
      });

      const result = await messageService.markMessageRead(
        createResult.message.messageId,
        'passenger_001'
      );

      expect(result.success).toBe(true);
      expect(result.message.status).toBe('read');
      expect(result.message.readAt).toBeTruthy();
    });
  });
});
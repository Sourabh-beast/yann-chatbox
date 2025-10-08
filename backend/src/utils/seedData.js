require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

async function seedData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Conversation.deleteMany({});
    await Message.deleteMany({});
    console.log('Cleared existing data');

    // Create demo users
    const driver = await User.create({
      userId: 'driver_001',
      name: 'John Driver',
      role: 'driver',
      avatar: 'https://i.pravatar.cc/150?img=12',
      phone: '+1-555-0101',
      email: 'john.driver@example.com',
      isOnline: false,
    });

    const passenger = await User.create({
      userId: 'passenger_001',
      name: 'Jane Passenger',
      role: 'passenger',
      avatar: 'https://i.pravatar.cc/150?img=45',
      phone: '+1-555-0102',
      email: 'jane.passenger@example.com',
      isOnline: false,
    });

    console.log('Created demo users');

    // Create demo conversation
    const conversation = await Conversation.create({
      conversationId: 'conv_demo_001',
      participants: [
        {
          userId: driver.userId,
          role: driver.role,
          name: driver.name,
          avatar: driver.avatar,
        },
        {
          userId: passenger.userId,
          role: passenger.role,
          name: passenger.name,
          avatar: passenger.avatar,
        },
      ],
      rideDetails: {
        rideId: 'ride_demo_001',
        pickupLocation: 'Cyber City, Gurugram, Haryana',
        dropoffLocation: 'IGI Airport, New Delhi',
        estimatedArrival: new Date(Date.now() + 20 * 60000), // 20 minutes from now
      },
      status: 'active',
      unreadCount: new Map([
        [driver.userId, 0],
        [passenger.userId, 0],
      ]),
    });

    console.log('Created demo conversation');

    // Create demo messages
    const messages = [
      {
        messageId: 'msg_001',
        conversationId: conversation.conversationId,
        senderId: passenger.userId,
        senderRole: passenger.role,
        type: 'text',
        text: 'Hi! I just booked the ride',
        status: 'read',
        createdAt: new Date(Date.now() - 10 * 60000),
        deliveredAt: new Date(Date.now() - 9 * 60000),
        readAt: new Date(Date.now() - 8 * 60000),
      },
      {
        messageId: 'msg_002',
        conversationId: conversation.conversationId,
        senderId: driver.userId,
        senderRole: driver.role,
        type: 'text',
        text: 'Hello! I\'m on my way to pick you up',
        metadata: { quickReply: true },
        status: 'read',
        createdAt: new Date(Date.now() - 7 * 60000),
        deliveredAt: new Date(Date.now() - 6 * 60000),
        readAt: new Date(Date.now() - 5 * 60000),
      },
      {
        messageId: 'msg_003',
        conversationId: conversation.conversationId,
        senderId: passenger.userId,
        senderRole: passenger.role,
        type: 'text',
        text: 'Great! I\'m waiting outside Gate 2',
        status: 'read',
        createdAt: new Date(Date.now() - 4 * 60000),
        deliveredAt: new Date(Date.now() - 3 * 60000),
        readAt: new Date(Date.now() - 2 * 60000),
      },
      {
        messageId: 'msg_004',
        conversationId: conversation.conversationId,
        senderId: driver.userId,
        senderRole: driver.role,
        type: 'text',
        text: 'Perfect! I\'ll be there in 2 minutes',
        metadata: { quickReply: true },
        status: 'delivered',
        createdAt: new Date(Date.now() - 1 * 60000),
        deliveredAt: new Date(Date.now() - 30000),
      },
    ];

    await Message.insertMany(messages);
    console.log('Created demo messages');

    // Update conversation last message
    conversation.lastMessage = {
      text: messages[messages.length - 1].text,
      senderId: messages[messages.length - 1].senderId,
      createdAt: messages[messages.length - 1].createdAt,
    };
    await conversation.save();

    console.log('\n=== SEED DATA CREATED ===');
    console.log('Demo Users:');
    console.log(`  Driver: ${driver.userId} (${driver.name})`);
    console.log(`  Passenger: ${passenger.userId} (${passenger.name})`);
    console.log(`\nDemo Conversation: ${conversation.conversationId}`);
    console.log(`Messages: ${messages.length} created`);
    console.log('\nYou can now login as either user in the frontend!');
    console.log('========================\n');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Seed data error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedData();
}

module.exports = { seedData };
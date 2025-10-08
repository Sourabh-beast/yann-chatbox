const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  conversationId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  participants: [{
    userId: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['driver', 'passenger'],
      required: true,
    },
    name: String,
    avatar: String,
  }],
  rideDetails: {
    rideId: String,
    pickupLocation: String,
    dropoffLocation: String,
    estimatedArrival: Date,
  },
  lastMessage: {
    text: String,
    senderId: String,
    createdAt: Date,
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: {},
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

conversationSchema.index({ 'participants.userId': 1 });
conversationSchema.index({ status: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
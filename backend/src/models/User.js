const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['driver', 'passenger'],
    required: true,
  },
  avatar: String,
  phone: String,
  email: String,
  deviceTokens: [{
    token: String,
    platform: {
      type: String,
      enum: ['ios', 'android', 'web'],
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastSeen: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

userSchema.index({ userId: 1, role: 1 });

module.exports = mongoose.model('User', userSchema);
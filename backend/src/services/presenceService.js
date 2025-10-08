const { getRedisClient } = require('../config/redis');
const User = require('../models/User');

const PRESENCE_EXPIRY = 300; // 5 minutes

async function setUserOnline(userId, socketId) {
  try {
    const redis = getRedisClient();
    const key = `presence:${userId}`;
    
    await redis.setEx(key, PRESENCE_EXPIRY, socketId);
    await User.findOneAndUpdate(
      { userId },
      { isOnline: true, lastSeen: new Date() }
    );
    
    console.log(`User ${userId} is now online`);
  } catch (error) {
    console.error('Set user online error:', error);
  }
}

async function setUserOffline(userId, socketId) {
  try {
    const redis = getRedisClient();
    const key = `presence:${userId}`;
    
    const currentSocketId = await redis.get(key);
    
    // Only set offline if this is the current socket
    if (currentSocketId === socketId) {
      await redis.del(key);
      await User.findOneAndUpdate(
        { userId },
        { isOnline: false, lastSeen: new Date() }
      );
      console.log(`User ${userId} is now offline`);
    }
  } catch (error) {
    console.error('Set user offline error:', error);
  }
}

async function isUserOnline(userId) {
  try {
    const redis = getRedisClient();
    const key = `presence:${userId}`;
    const result = await redis.get(key);
    return !!result;
  } catch (error) {
    console.error('Check user online error:', error);
    return false;
  }
}

module.exports = {
  setUserOnline,
  setUserOffline,
  isUserOnline,
};

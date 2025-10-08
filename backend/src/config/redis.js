const redis = require('redis');

let redisClient = null;

async function connectRedis() {
  if (redisClient && redisClient.isOpen) {
    console.log('Using existing Redis connection');
    return redisClient;
  }

  try {
    redisClient = redis.createClient({
      url: process.env.REDIS_URI || 'redis://localhost:6379',
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('Redis connected successfully');
    });

    redisClient.on('reconnecting', () => {
      console.log('Redis reconnecting...');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.error('Redis connection failed:', error);
    throw error;
  }
}

function getRedisClient() {
  if (!redisClient || !redisClient.isOpen) {
    throw new Error('Redis client not initialized');
  }
  return redisClient;
}

async function disconnectRedis() {
  if (redisClient && redisClient.isOpen) {
    await redisClient.quit();
    console.log('Redis disconnected');
  }
}

module.exports = { connectRedis, getRedisClient, disconnectRedis };
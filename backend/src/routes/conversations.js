const express = require('express');
const { authenticate } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validation');
const {
  createConversation,
  getConversation,
  getUserConversations,
} = require('../controllers/conversationController');

const router = express.Router();

router.post(
  '/',
  authenticate,
  apiLimiter,
  validate('createConversation'),
  createConversation
);

router.get(
  '/:conversationId',
  authenticate,
  apiLimiter,
  getConversation
);

router.get(
  '/',
  authenticate,
  apiLimiter,
  getUserConversations
);

module.exports = router;
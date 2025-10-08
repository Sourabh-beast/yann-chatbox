const express = require('express');
const { authenticate } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validation');
const {
  getMessages,
  sendMessageHTTP,
} = require('../controllers/messageController');

const router = express.Router();

router.get(
  '/:conversationId/messages',
  authenticate,
  apiLimiter,
  validate('pagination'),
  getMessages
);

router.post(
  '/:conversationId/messages',
  authenticate,
  apiLimiter,
  validate('sendMessage'),
  sendMessageHTTP
);

module.exports = router;

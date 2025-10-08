const express = require('express');
const { authLimiter } = require('../middleware/rateLimiter');
const { issueToken } = require('../controllers/authController');

const router = express.Router();

router.post('/token', authLimiter, issueToken);

module.exports = router;
const express = require('express');
const { authenticate } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const { validate } = require('../middleware/validation');
const {
  registerDevice,
  unregisterDevice,
} = require('../controllers/deviceController');

const router = express.Router();

router.post(
  '/register',
  authenticate,
  apiLimiter,
  validate('registerDevice'),
  registerDevice
);

router.post(
  '/unregister',
  authenticate,
  apiLimiter,
  unregisterDevice
);

module.exports = router;
const User = require('../models/User');

async function registerDevice(req, res) {
  try {
    const { userId, deviceToken, platform } = req.validatedData;

    // Verify user owns this userId or is authenticated as this user
    if (req.userId !== userId) {
      return res.status(403).json({
        error: 'Cannot register device for another user',
        code: 'FORBIDDEN'
      });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Remove existing token if present
    user.deviceTokens = user.deviceTokens.filter(
      dt => dt.token !== deviceToken
    );

    // Add new token
    user.deviceTokens.push({
      token: deviceToken,
      platform,
      addedAt: new Date(),
    });

    // Keep only last 5 tokens per user
    if (user.deviceTokens.length > 5) {
      user.deviceTokens = user.deviceTokens.slice(-5);
    }

    await user.save();

    res.json({
      message: 'Device registered successfully',
      userId,
      platform
    });
  } catch (error) {
    console.error('Register device error:', error);
    res.status(500).json({
      error: 'Failed to register device',
      code: 'DEVICE_REGISTER_FAILED'
    });
  }
}

async function unregisterDevice(req, res) {
  try {
    const { userId, deviceToken } = req.body;

    if (req.userId !== userId) {
      return res.status(403).json({
        error: 'Cannot unregister device for another user',
        code: 'FORBIDDEN'
      });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    user.deviceTokens = user.deviceTokens.filter(
      dt => dt.token !== deviceToken
    );

    await user.save();

    res.json({
      message: 'Device unregistered successfully'
    });
  } catch (error) {
    console.error('Unregister device error:', error);
    res.status(500).json({
      error: 'Failed to unregister device',
      code: 'DEVICE_UNREGISTER_FAILED'
    });
  }
}

module.exports = {
  registerDevice,
  unregisterDevice,
};
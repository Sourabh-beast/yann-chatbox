const { generateToken } = require('../utils/jwt');
const User = require('../models/User');

// Demo token generation - In production, this should be after real authentication
async function issueToken(req, res) {
  try {
    const { userId, role, name } = req.body;

    if (!userId || !role) {
      return res.status(400).json({
        error: 'userId and role are required',
        code: 'MISSING_FIELDS'
      });
    }

    if (!['driver', 'passenger'].includes(role)) {
      return res.status(400).json({
        error: 'role must be driver or passenger',
        code: 'INVALID_ROLE'
      });
    }

    // Create or update user
    await User.findOneAndUpdate(
      { userId },
      { 
        userId, 
        role, 
        name: name || `${role}_${userId}`,
        lastSeen: new Date()
      },
      { upsert: true, new: true }
    );

    const token = generateToken({ userId, role });

    res.json({
      token,
      userId,
      role,
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      message: 'Token issued successfully'
    });
  } catch (error) {
    console.error('Token issuance error:', error);
    res.status(500).json({
      error: 'Failed to issue token',
      code: 'TOKEN_ISSUE_FAILED'
    });
  }
}

module.exports = { issueToken };
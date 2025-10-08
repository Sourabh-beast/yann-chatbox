const User = require('../models/User');
const { isUserOnline } = require('./presenceService');

// FCM configuration (requires firebase-admin)
// Uncomment and configure when you have real FCM credentials
/*
const admin = require('firebase-admin');
const serviceAccount = require('../../firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
*/

async function sendPushNotification(data) {
  try {
    const { userId, conversationId, message } = data;

    // Check if user is online - don't send push if online
    const online = await isUserOnline(userId);
    if (online) {
      console.log(`User ${userId} is online, skipping push notification`);
      return { success: true, skipped: true };
    }

    // Get user device tokens
    const user = await User.findOne({ userId });
    if (!user || !user.deviceTokens || user.deviceTokens.length === 0) {
      console.log(`No device tokens found for user ${userId}`);
      return { success: false, reason: 'NO_DEVICE_TOKENS' };
    }

    const tokens = user.deviceTokens.map(dt => dt.token);

    // FCM payload
    const payload = {
      notification: {
        title: message.senderName || 'New Message',
        body: message.text || 'You have a new message',
      },
      data: {
        conversationId,
        messageId: message.messageId,
        senderId: message.senderId,
        type: message.type || 'text',
      },
    };

    console.log(`Sending push notification to user ${userId}`, payload);

    // PRODUCTION FCM IMPLEMENTATION
    // Uncomment when you have FCM configured
    /*
    const response = await admin.messaging().sendMulticast({
      tokens,
      notification: payload.notification,
      data: payload.data,
      android: {
        priority: 'high',
      },
      apns: {
        headers: {
          'apns-priority': '10',
        },
      },
    });

    console.log(`Push notification sent: ${response.successCount} success, ${response.failureCount} failures`);

    // Remove invalid tokens
    if (response.failureCount > 0) {
      const tokensToRemove = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success && 
            (resp.error.code === 'messaging/invalid-registration-token' ||
             resp.error.code === 'messaging/registration-token-not-registered')) {
          tokensToRemove.push(tokens[idx]);
        }
      });

      if (tokensToRemove.length > 0) {
        await User.findOneAndUpdate(
          { userId },
          { $pull: { deviceTokens: { token: { $in: tokensToRemove } } } }
        );
      }
    }

    return { success: true, response };
    */

    // DEVELOPMENT FALLBACK - Log instead of actually sending
    console.log('=== FCM PUSH NOTIFICATION (DEV MODE) ===');
    console.log('Recipient:', userId);
    console.log('Tokens:', tokens);
    console.log('Payload:', JSON.stringify(payload, null, 2));
    console.log('======================================');

    return { 
      success: true, 
      devMode: true,
      message: 'Push notification logged (FCM not configured)' 
    };

  } catch (error) {
    console.error('Send push notification error:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendPushNotification,
};
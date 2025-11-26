// Check Expiry Dates Cloud Function
const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Scheduled function to check ingredient expiry dates
 * Runs daily at 9:00 AM KST
 */
exports.checkExpiryDates = functions
  .region('asia-northeast3') // Seoul region
  .pubsub.schedule('0 9 * * *')
  .timeZone('Asia/Seoul')
  .onRun(async (context) => {
    const db = admin.firestore();
    const messaging = admin.messaging();

    try {
      console.log('Starting expiry date check...');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Calculate check dates
      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(threeDaysLater.getDate() + 3);

      const oneDayLater = new Date(today);
      oneDayLater.setDate(oneDayLater.getDate() + 1);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(23, 59, 59, 999);

      // Query ingredients expiring soon
      const ingredientsSnapshot = await db
        .collection('ingredients')
        .where('expiryDate', '<=', threeDaysLater)
        .where('expiryDate', '>=', today)
        .get();

      console.log(`Found ${ingredientsSnapshot.size} ingredients expiring soon`);

      // Group ingredients by user
      const userIngredients = {};

      ingredientsSnapshot.forEach((doc) => {
        const data = doc.data();
        const userId = data.userId;

        if (!userIngredients[userId]) {
          userIngredients[userId] = {
            expiring: [],
            expired: []
          };
        }

        const expiryDate = data.expiryDate.toDate();
        const daysUntil = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

        const ingredientInfo = {
          id: doc.id,
          name: data.name,
          quantity: data.quantity,
          unit: data.unit,
          expiryDate: expiryDate,
          daysUntil: daysUntil
        };

        if (daysUntil < 0) {
          userIngredients[userId].expired.push(ingredientInfo);
        } else {
          userIngredients[userId].expiring.push(ingredientInfo);
        }
      });

      // Send notifications to each user
      const notifications = [];

      for (const [userId, ingredients] of Object.entries(userIngredients)) {
        // Get user settings
        const userDoc = await db.collection('users').doc(userId).get();

        if (!userDoc.exists) continue;

        const userData = userDoc.data();

        // Check if notifications are enabled
        if (!userData.settings?.expiryAlerts) {
          console.log(`Notifications disabled for user ${userId}`);
          continue;
        }

        // Get user's FCM token
        const fcmToken = userData.fcmToken;

        if (!fcmToken) {
          console.log(`No FCM token for user ${userId}`);
          continue;
        }

        // Create notification message
        let title = '';
        let body = '';

        if (ingredients.expired.length > 0) {
          title = '🚨 유통기한 지난 식재료';
          const expiredNames = ingredients.expired.slice(0, 3).map(i => i.name).join(', ');
          body = `${expiredNames}${ingredients.expired.length > 3 ? ' 외' : ''} 유통기한이 지났어요`;
        } else if (ingredients.expiring.length > 0) {
          const urgent = ingredients.expiring.filter(i => i.daysUntil <= 1);
          const soon = ingredients.expiring.filter(i => i.daysUntil > 1);

          if (urgent.length > 0) {
            title = '⚠️ 곧 상할 식재료';
            const urgentNames = urgent.slice(0, 3).map(i => i.name).join(', ');
            body = `${urgentNames}${urgent.length > 3 ? ' 외' : ''} 유통기한 D-${urgent[0].daysUntil}`;
          } else if (soon.length > 0) {
            title = '📅 유통기한 체크';
            const soonNames = soon.slice(0, 3).map(i => i.name).join(', ');
            body = `${soonNames}${soon.length > 3 ? ' 외' : ''} 유통기한 D-${soon[0].daysUntil}`;
          }
        }

        if (title && body) {
          const message = {
            notification: {
              title: title,
              body: body,
              icon: '/icons/icon-192.png',
              badge: '/icons/icon-192.png'
            },
            data: {
              type: 'expiry_alert',
              userId: userId,
              count: String(ingredients.expiring.length + ingredients.expired.length),
              url: '/ingredients.html'
            },
            token: fcmToken
          };

          notifications.push(
            messaging.send(message)
              .then((response) => {
                console.log(`Notification sent to user ${userId}:`, response);
                return { userId, success: true };
              })
              .catch((error) => {
                console.error(`Error sending to user ${userId}:`, error);
                return { userId, success: false, error: error.message };
              })
          );
        }
      }

      // Wait for all notifications to be sent
      const results = await Promise.all(notifications);
      const successCount = results.filter(r => r.success).length;

      console.log(`Sent ${successCount} notifications out of ${results.length}`);

      return {
        success: true,
        ingredientsChecked: ingredientsSnapshot.size,
        notificationsSent: successCount
      };
    } catch (error) {
      console.error('Error in checkExpiryDates:', error);
      throw error;
    }
  });

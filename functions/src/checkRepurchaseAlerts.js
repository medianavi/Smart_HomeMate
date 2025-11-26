// Check Repurchase Alerts Cloud Function
const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Scheduled function to check product repurchase dates
 * Runs daily at 9:00 AM KST
 */
exports.checkRepurchaseAlerts = functions
  .region('asia-northeast3')
  .pubsub.schedule('0 9 * * *')
  .timeZone('Asia/Seoul')
  .onRun(async (context) => {
    const db = admin.firestore();
    const messaging = admin.messaging();

    try {
      console.log('Starting repurchase alerts check...');

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const threeDaysLater = new Date(today);
      threeDaysLater.setDate(threeDaysLater.getDate() + 3);

      // Query products needing repurchase soon
      const productsSnapshot = await db
        .collection('products')
        .where('nextPurchaseDate', '<=', threeDaysLater)
        .where('nextPurchaseDate', '>=', today)
        .get();

      console.log(`Found ${productsSnapshot.size} products needing repurchase`);

      // Group products by user
      const userProducts = {};

      productsSnapshot.forEach((doc) => {
        const data = doc.data();
        const userId = data.userId;

        if (!userProducts[userId]) {
          userProducts[userId] = [];
        }

        const nextDate = data.nextPurchaseDate.toDate();
        const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24));

        userProducts[userId].push({
          id: doc.id,
          name: data.name,
          brand: data.brand,
          category: data.category,
          nextPurchaseDate: nextDate,
          daysUntil: daysUntil
        });
      });

      // Send notifications
      const notifications = [];

      for (const [userId, products] of Object.entries(userProducts)) {
        // Get user settings
        const userDoc = await db.collection('users').doc(userId).get();

        if (!userDoc.exists) continue;

        const userData = userDoc.data();

        if (!userData.settings?.repurchaseAlerts) {
          console.log(`Repurchase alerts disabled for user ${userId}`);
          continue;
        }

        const fcmToken = userData.fcmToken;

        if (!fcmToken) {
          console.log(`No FCM token for user ${userId}`);
          continue;
        }

        // Create notification
        const urgent = products.filter(p => p.daysUntil <= 1);
        const soon = products.filter(p => p.daysUntil > 1);

        let title = '';
        let body = '';

        if (urgent.length > 0) {
          title = '🔔 곧 떨어질 생필품';
          const productNames = urgent.slice(0, 3).map(p => p.name).join(', ');
          body = `${productNames}${urgent.length > 3 ? ' 외' : ''} 주문하세요`;
        } else if (soon.length > 0) {
          title = '📦 생필품 재구매 알림';
          const productNames = soon.slice(0, 3).map(p => p.name).join(', ');
          body = `${productNames}${soon.length > 3 ? ' 외' : ''} D-${soon[0].daysUntil}`;
        }

        if (title && body) {
          const message = {
            notification: {
              title: title,
              body: body,
              icon: '/icons/icon-192.png'
            },
            data: {
              type: 'repurchase_alert',
              userId: userId,
              count: String(products.length),
              url: '/products.html'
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

      const results = await Promise.all(notifications);
      const successCount = results.filter(r => r.success).length;

      console.log(`Sent ${successCount} repurchase notifications`);

      return {
        success: true,
        productsChecked: productsSnapshot.size,
        notificationsSent: successCount
      };
    } catch (error) {
      console.error('Error in checkRepurchaseAlerts:', error);
      throw error;
    }
  });

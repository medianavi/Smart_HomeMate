// Calculate Usage Cycle Cloud Function
const functions = require('firebase-functions');
const admin = require('firebase-admin');

/**
 * Scheduled function to calculate product usage cycles
 * Runs weekly on Sunday at 2:00 AM KST
 */
exports.calculateUsageCycle = functions
  .region('asia-northeast3')
  .pubsub.schedule('0 2 * * 0')
  .timeZone('Asia/Seoul')
  .onRun(async (context) => {
    const db = admin.firestore();

    try {
      console.log('Starting usage cycle calculation...');

      // Get all products
      const productsSnapshot = await db.collection('products').get();

      console.log(`Processing ${productsSnapshot.size} products`);

      const updates = [];

      for (const doc of productsSnapshot.docs) {
        const productData = doc.data();
        const userId = productData.userId;
        const productName = productData.name;

        // Get purchase history for this product
        const historySnapshot = await db
          .collection('products')
          .where('userId', '==', userId)
          .where('name', '==', productName)
          .orderBy('registeredAt', 'asc')
          .get();

        if (historySnapshot.size < 2) {
          // Not enough data to calculate cycle
          console.log(`Not enough history for product ${productName}`);
          continue;
        }

        // Calculate average cycle
        const dates = [];
        historySnapshot.forEach((histDoc) => {
          const data = histDoc.data();
          if (data.registeredAt) {
            dates.push(data.registeredAt.toDate());
          }
        });

        if (dates.length < 2) continue;

        // Calculate intervals between purchases
        const intervals = [];
        for (let i = 1; i < dates.length; i++) {
          const diffMs = dates[i] - dates[i - 1];
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          intervals.push(diffDays);
        }

        // Calculate average interval
        const avgCycle = Math.round(
          intervals.reduce((sum, val) => sum + val, 0) / intervals.length
        );

        // Calculate next purchase date
        const lastPurchaseDate = dates[dates.length - 1];
        const nextPurchaseDate = new Date(lastPurchaseDate);
        nextPurchaseDate.setDate(nextPurchaseDate.getDate() + avgCycle);

        // Update product
        updates.push(
          doc.ref.update({
            avgUsageCycle: avgCycle,
            nextPurchaseDate: admin.firestore.Timestamp.fromDate(nextPurchaseDate),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          }).then(() => {
            console.log(`Updated ${productName}: ${avgCycle} days cycle`);
            return { success: true, product: productName };
          }).catch((error) => {
            console.error(`Error updating ${productName}:`, error);
            return { success: false, product: productName, error: error.message };
          })
        );
      }

      const results = await Promise.all(updates);
      const successCount = results.filter(r => r.success).length;

      console.log(`Updated ${successCount} products out of ${results.length}`);

      return {
        success: true,
        productsProcessed: productsSnapshot.size,
        productsUpdated: successCount
      };
    } catch (error) {
      console.error('Error in calculateUsageCycle:', error);
      throw error;
    }
  });

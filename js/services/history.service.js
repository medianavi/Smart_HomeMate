// History Service - Smart Homemate
import {
  db,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp
} from '../config/firebase-config.js';

const COLLECTION_NAME = 'usage_history';

/**
 * Add an item to usage history
 * @param {string} userId
 * @param {Object} item - The item object (ingredient or product)
 * @param {string} action - 'consumed', 'discarded', 'deleted'
 * @returns {Promise<string>} Document ID
 */
export async function addToHistory(userId, item, action) {
  try {
    const enteredAt = item.registeredAt instanceof Date ? item.registeredAt : item.registeredAt?.toDate() || new Date();
    const exitedAt = new Date();
    
    // Calculate duration in days
    const durationMs = exitedAt - enteredAt;
    const durationDays = Math.floor(durationMs / (1000 * 60 * 60 * 24));

    const historyData = {
      userId,
      itemId: item.id,
      name: item.name,
      category: item.category,
      type: item.barcode ? 'product' : 'ingredient', // Simple heuristic
      enteredAt: Timestamp.fromDate(enteredAt),
      exitedAt: serverTimestamp(),
      durationDays: Math.max(0, durationDays),
      action,
      quantity: item.quantity || 1,
      unit: item.unit || '개'
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), historyData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding to history:', error);
    // Don't throw, just log. History is secondary to the main action.
    return null;
  }
}

/**
 * Get recent history for a user
 * @param {string} userId
 * @param {number} limitCount
 * @returns {Promise<Array>}
 */
export async function getHistory(userId, limitCount = 20) {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('exitedAt', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const history = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      history.push({
        id: doc.id,
        ...data,
        enteredAt: data.enteredAt?.toDate(),
        exitedAt: data.exitedAt?.toDate()
      });
    });

    return history;
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
}

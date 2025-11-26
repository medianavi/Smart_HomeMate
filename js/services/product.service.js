// Product Service - Smart Homemate
import {
  db,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp
} from '../config/firebase-config.js';
import { addToHistory } from './history.service.js';

const COLLECTION_NAME = 'products';

/**
 * Add a new product
 * @param {string} userId
 * @param {Object} data
 * @returns {Promise<string>} Document ID
 */
export async function addProduct(userId, data) {
  try {
    const productData = {
      userId,
      barcode: data.barcode || null,
      name: data.name,
      brand: data.brand || '',
      quantity: data.quantity || 1,
      category: data.category || '기타',
      registeredAt: serverTimestamp(),
      avgUsageCycle: data.avgUsageCycle || null,
      nextPurchaseDate: data.nextPurchaseDate ? Timestamp.fromDate(new Date(data.nextPurchaseDate)) : null
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), productData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
}

/**
 * Get all products for a user
 * @param {string} userId
 * @param {Object} filters
 * @returns {Promise<Array>}
 */
export async function getProducts(userId, filters = {}) {
  try {
    let q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('registeredAt', 'desc')
    );

    if (filters.category && filters.category !== 'all') {
      q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        where('category', '==', filters.category),
        orderBy('registeredAt', 'desc')
      );
    }

    const querySnapshot = await getDocs(q);
    const products = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      products.push({
        id: doc.id,
        ...data,
        registeredAt: data.registeredAt?.toDate(),
        nextPurchaseDate: data.nextPurchaseDate?.toDate()
      });
    });

    return products;
  } catch (error) {
    console.error('Error getting products:', error);
    throw error;
  }
}

/**
 * Get a single product
 * @param {string} productId
 * @returns {Promise<Object|null>}
 */
export async function getProduct(productId) {
  try {
    const docRef = doc(db, COLLECTION_NAME, productId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        registeredAt: data.registeredAt?.toDate(),
        nextPurchaseDate: data.nextPurchaseDate?.toDate()
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting product:', error);
    throw error;
  }
}

/**
 * Update a product
 * @param {string} productId
 * @param {Object} data
 * @returns {Promise<void>}
 */
export async function updateProduct(productId, data) {
  try {
    const docRef = doc(db, COLLECTION_NAME, productId);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

/**
 * Delete a product
 * @param {string} productId
 * @returns {Promise<void>}
 */
export async function deleteProduct(productId) {
  try {
    const product = await getProduct(productId);
    if (product) {
      await addToHistory(product.userId, product, 'deleted');
    }
    const docRef = doc(db, COLLECTION_NAME, productId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time product updates
 * @param {string} userId
 * @param {Function} callback
 * @returns {Function} Unsubscribe function
 */
export function subscribeToProducts(userId, callback) {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId),
    orderBy('registeredAt', 'desc')
  );

  return onSnapshot(
    q,
    (querySnapshot) => {
      const products = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        products.push({
          id: doc.id,
          ...data,
          registeredAt: data.registeredAt?.toDate(),
          nextPurchaseDate: data.nextPurchaseDate?.toDate()
        });
      });
      callback(products);
    },
    (error) => {
      console.error('Error in products subscription:', error);
      // Even on error, call callback with empty array to hide loading
      callback([]);
    }
  );
}

/**
 * Mark product as purchased (add new entry)
 * @param {string} userId
 * @param {Object} productData
 * @returns {Promise<string>}
 */
export async function repurchaseProduct(userId, productData) {
  return addProduct(userId, {
    ...productData,
    registeredAt: new Date()
  });
}

// Product categories
export const PRODUCT_CATEGORIES = [
  { id: 'bathroom', name: '욕실', icon: '🚿' },
  { id: 'kitchen', name: '주방', icon: '🍽️' },
  { id: 'cleaning', name: '청소', icon: '🧹' },
  { id: 'baby', name: '유아', icon: '👶' },
  { id: 'laundry', name: '세탁', icon: '👕' },
  { id: 'other', name: '기타', icon: '📦' }
];

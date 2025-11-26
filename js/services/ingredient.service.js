// Ingredient Service - Smart Homemate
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


const COLLECTION_NAME = 'ingredients';

/**
 * Add a new ingredient
 * @param {string} userId - User ID
 * @param {Object} data - Ingredient data
 * @returns {Promise<string>} - Document ID
 */
export async function addIngredient(userId, data) {
  try {
    const ingredientData = {
      userId,
      name: data.name,
      quantity: data.quantity || 1,
      unit: data.unit || '개',
      storage: data.storage || '냉장실',
      category: data.category || '기타',
      registeredAt: serverTimestamp(),
      expiryDate: data.expiryDate ? Timestamp.fromDate(new Date(data.expiryDate)) : null,
      status: 'fresh'
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), ingredientData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding ingredient:', error);
    throw error;
  }
}

/**
 * Get all ingredients for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters (category, storage)
 * @returns {Promise<Array>} - Array of ingredients
 */
export async function getIngredients(userId, filters = {}) {
  try {
    let q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('expiryDate', 'asc')
    );

    if (filters.category) {
      q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        where('category', '==', filters.category),
        orderBy('expiryDate', 'asc')
      );
    }

    if (filters.storage) {
      q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        where('storage', '==', filters.storage),
        orderBy('expiryDate', 'asc')
      );
    }

    const querySnapshot = await getDocs(q);
    const ingredients = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      ingredients.push({
        id: doc.id,
        ...data,
        registeredAt: data.registeredAt?.toDate(),
        expiryDate: data.expiryDate?.toDate()
      });
    });

    return ingredients;
  } catch (error) {
    console.error('Error getting ingredients:', error);
    throw error;
  }
}

/**
 * Get a single ingredient by ID
 * @param {string} ingredientId - Ingredient document ID
 * @returns {Promise<Object|null>}
 */
export async function getIngredient(ingredientId) {
  try {
    const docRef = doc(db, COLLECTION_NAME, ingredientId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        registeredAt: data.registeredAt?.toDate(),
        expiryDate: data.expiryDate?.toDate()
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting ingredient:', error);
    throw error;
  }
}

/**
 * Update an ingredient
 * @param {string} ingredientId - Ingredient document ID
 * @param {Object} data - Data to update
 * @returns {Promise<void>}
 */
export async function updateIngredient(ingredientId, data) {
  try {
    const docRef = doc(db, COLLECTION_NAME, ingredientId);
    const updateData = { ...data };

    if (data.expiryDate) {
      updateData.expiryDate = new Date(data.expiryDate);
    }

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating ingredient:', error);
    throw error;
  }
}

/**
 * Delete an ingredient
 * @param {string} ingredientId - Ingredient document ID
 * @returns {Promise<void>}
 */
export async function deleteIngredient(ingredientId) {
  try {
    const docRef = doc(db, COLLECTION_NAME, ingredientId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting ingredient:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time ingredient updates
 * @param {string} userId - User ID
 * @param {Function} callback - Callback function with ingredients array
 * @returns {Function} - Unsubscribe function
 */
export function subscribeToIngredients(userId, callback) {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId),
    orderBy('expiryDate', 'asc')
  );

  return onSnapshot(
    q,
    (querySnapshot) => {
      const ingredients = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        ingredients.push({
          id: doc.id,
          ...data,
          registeredAt: data.registeredAt?.toDate(),
          expiryDate: data.expiryDate?.toDate()
        });
      });
      callback(ingredients);
    },
    (error) => {
      console.error('Error in ingredients subscription:', error);
      // Even on error, call callback with empty array to hide loading
      callback([]);
    }
  );
}

/**
 * Mark ingredient as consumed
 * @param {string} ingredientId
 * @returns {Promise<void>}
 */
export async function consumeIngredient(ingredientId) {
  try {
    const ingredient = await getIngredient(ingredientId);
    if (ingredient) {
      await addToHistory(ingredient.userId, ingredient, 'consumed');
    }
    return deleteIngredient(ingredientId);
  } catch (error) {
    console.error('Error consuming ingredient:', error);
    throw error;
  }
}

/**
 * Mark ingredient as discarded
 * @param {string} ingredientId
 * @returns {Promise<void>}
 */
export async function discardIngredient(ingredientId) {
  try {
    const ingredient = await getIngredient(ingredientId);
    if (ingredient) {
      await addToHistory(ingredient.userId, ingredient, 'discarded');
    }
    return deleteIngredient(ingredientId);
  } catch (error) {
    console.error('Error discarding ingredient:', error);
    throw error;
  }
}

/**
 * Extend ingredient expiry date
 * @param {string} ingredientId
 * @param {number} days - Days to extend
 * @returns {Promise<void>}
 */
export async function extendExpiry(ingredientId, days = 7) {
  try {
    const ingredient = await getIngredient(ingredientId);
    if (!ingredient) throw new Error('Ingredient not found');

    const currentExpiry = ingredient.expiryDate || new Date();
    const newExpiry = new Date(currentExpiry);
    newExpiry.setDate(newExpiry.getDate() + days);

    await updateIngredient(ingredientId, {
      expiryDate: newExpiry,
      status: 'fresh'
    });
  } catch (error) {
    console.error('Error extending expiry:', error);
    throw error;
  }
}

// Ingredient categories
export const CATEGORIES = [
  { id: 'vegetable', name: '채소', icon: '🥬' },
  { id: 'meat', name: '육류', icon: '🥩' },
  { id: 'seafood', name: '해산물', icon: '🐟' },
  { id: 'dairy', name: '유제품', icon: '🥛' },
  { id: 'egg', name: '계란', icon: '🥚' },
  { id: 'grain', name: '곡물', icon: '🌾' },
  { id: 'sauce', name: '소스/양념', icon: '🧂' },
  { id: 'fruit', name: '과일', icon: '🍎' },
  { id: 'frozen', name: '냉동식품', icon: '🧊' },
  { id: 'other', name: '기타', icon: '📦' }
];

// Storage locations
export const STORAGE_LOCATIONS = [
  { id: 'fridge', name: '냉장실', icon: '❄️' },
  { id: 'freezer', name: '냉동실', icon: '🧊' },
  { id: 'pantry', name: '상온', icon: '🏠' }
];

// Units
export const UNITS = [
  '개', 'g', 'kg', 'ml', 'L', '팩', '봉', '묶음', '줄', '근'
];

// Frequent ingredients template
export const FREQUENT_INGREDIENTS = [
  { name: '계란', category: 'egg', unit: '개', defaultExpiry: 21 },
  { name: '우유', category: 'dairy', unit: 'L', defaultExpiry: 7 },
  { name: '양파', category: 'vegetable', unit: '개', defaultExpiry: 14 },
  { name: '감자', category: 'vegetable', unit: '개', defaultExpiry: 21 },
  { name: '당근', category: 'vegetable', unit: '개', defaultExpiry: 14 },
  { name: '대파', category: 'vegetable', unit: '묶음', defaultExpiry: 7 },
  { name: '마늘', category: 'vegetable', unit: '개', defaultExpiry: 30 },
  { name: '돼지고기', category: 'meat', unit: 'g', defaultExpiry: 3 },
  { name: '소고기', category: 'meat', unit: 'g', defaultExpiry: 3 },
  { name: '닭고기', category: 'meat', unit: 'g', defaultExpiry: 2 },
  { name: '두부', category: 'other', unit: '팩', defaultExpiry: 5 },
  { name: '콩나물', category: 'vegetable', unit: '봉', defaultExpiry: 3 },
  { name: '시금치', category: 'vegetable', unit: '묶음', defaultExpiry: 3 },
  { name: '배추', category: 'vegetable', unit: '포기', defaultExpiry: 14 },
  { name: '고추', category: 'vegetable', unit: '개', defaultExpiry: 7 },
  { name: '버터', category: 'dairy', unit: 'g', defaultExpiry: 30 },
  { name: '치즈', category: 'dairy', unit: '장', defaultExpiry: 14 },
  { name: '밥', category: 'grain', unit: '공기', defaultExpiry: 1 },
  { name: '라면', category: 'grain', unit: '봉', defaultExpiry: 180 },
  { name: '김치', category: 'other', unit: 'g', defaultExpiry: 30 }
];

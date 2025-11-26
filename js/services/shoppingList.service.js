// Shopping List Service - Smart Homemate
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
  serverTimestamp
} from '../config/firebase-config.js';

const COLLECTION_NAME = 'shoppingLists';

/**
 * Create a new shopping list
 * @param {string} userId
 * @param {Object} data
 * @returns {Promise<string>} Document ID
 */
export async function createShoppingList(userId, data) {
  try {
    const listData = {
      userId,
      weeklyMenu: data.weeklyMenu || {},
      ingredientsList: data.ingredientsList || [],
      mealkitsList: data.mealkitsList || [],
      productsList: data.productsList || [],
      totalEstimatedPrice: data.totalEstimatedPrice || 0,
      status: 'draft',
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), listData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating shopping list:', error);
    throw error;
  }
}

/**
 * Get shopping lists for a user
 * @param {string} userId
 * @returns {Promise<Array>}
 */
export async function getShoppingLists(userId) {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const lists = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      lists.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate()
      });
    });

    return lists;
  } catch (error) {
    console.error('Error getting shopping lists:', error);
    throw error;
  }
}

/**
 * Update shopping list
 * @param {string} listId
 * @param {Object} data
 * @returns {Promise<void>}
 */
export async function updateShoppingList(listId, data) {
  try {
    const docRef = doc(db, COLLECTION_NAME, listId);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating shopping list:', error);
    throw error;
  }
}

/**
 * Delete shopping list
 * @param {string} listId
 * @returns {Promise<void>}
 */
export async function deleteShoppingList(listId) {
  try {
    const docRef = doc(db, COLLECTION_NAME, listId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting shopping list:', error);
    throw error;
  }
}

/**
 * Generate shopping list from weekly menu
 * @param {Object} weeklyMenu - { monday: { type, itemId }, ... }
 * @param {Array} recipes - All recipes
 * @param {Array} mealkits - All mealkits
 * @param {Array} userIngredients - User's current ingredients
 * @param {Array} productsToRepurchase - Products needing repurchase
 * @returns {Object} { ingredientsList, mealkitsList, productsList, totalPrice }
 */
export function generateShoppingList(weeklyMenu, recipes, mealkits, userIngredients, productsToRepurchase) {
  const ingredientsMap = {};
  const mealkitsList = [];
  let totalPrice = 0;

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  days.forEach(day => {
    const menu = weeklyMenu[day];
    if (!menu) return;

    if (menu.type === 'recipe') {
      // Find recipe
      const recipe = recipes.find(r => r.id === menu.itemId);
      if (recipe) {
        // Add recipe ingredients
        recipe.ingredients.forEach(ing => {
          const key = ing.name.toLowerCase();
          if (!ingredientsMap[key]) {
            ingredientsMap[key] = {
              name: ing.name,
              quantity: 0,
              unit: ing.unit,
              checked: false
            };
          }
          ingredientsMap[key].quantity += ing.quantity;
        });
      }
    } else if (menu.type === 'mealkit') {
      // Find mealkit
      const mealkit = mealkits.find(m => m.id === menu.itemId);
      if (mealkit) {
        mealkitsList.push({
          mealkitId: mealkit.id,
          name: mealkit.name,
          platform: mealkit.platform,
          price: mealkit.price,
          checked: false
        });
        totalPrice += mealkit.price;
      }
    }
  });

  // Convert ingredients map to list
  let ingredientsList = Object.values(ingredientsMap);

  // Subtract available ingredients
  ingredientsList = subtractAvailableIngredients(ingredientsList, userIngredients);

  // Add estimated prices for ingredients (simplified)
  ingredientsList.forEach(ing => {
    const estimatedPrice = estimateIngredientPrice(ing.name, ing.quantity);
    totalPrice += estimatedPrice;
  });

  // Add products needing repurchase
  const productsList = productsToRepurchase.map(p => ({
    productId: p.id,
    name: p.name,
    quantity: 1,
    checked: false
  }));

  return {
    ingredientsList,
    mealkitsList,
    productsList,
    totalEstimatedPrice: Math.round(totalPrice)
  };
}

/**
 * Subtract available ingredients from shopping list
 * @param {Array} required
 * @param {Array} available
 * @returns {Array}
 */
function subtractAvailableIngredients(required, available) {
  const availableMap = {};

  available.forEach(ing => {
    const key = ing.name.toLowerCase();
    availableMap[key] = {
      quantity: ing.quantity,
      unit: ing.unit
    };
  });

  const result = [];

  required.forEach(req => {
    const key = req.name.toLowerCase();

    if (availableMap[key] && availableMap[key].unit === req.unit) {
      const remaining = req.quantity - availableMap[key].quantity;
      if (remaining > 0) {
        result.push({
          ...req,
          quantity: remaining
        });
      }
      // If remaining <= 0, we have enough, don't add to list
    } else {
      // Don't have this ingredient, add full amount
      result.push(req);
    }
  });

  return result;
}

/**
 * Estimate ingredient price (simplified)
 * @param {string} name
 * @param {number} quantity
 * @returns {number}
 */
function estimateIngredientPrice(name, quantity) {
  // Simplified price estimation
  const priceMap = {
    '감자': 500,
    '양파': 300,
    '당근': 400,
    '대파': 1000,
    '마늘': 200,
    '돼지고기': 8000,
    '소고기': 15000,
    '닭고기': 6000,
    '계란': 5000,
    '두부': 2000,
    '김치': 8000
  };

  const basePrice = priceMap[name] || 3000;
  return Math.ceil((basePrice * quantity) / 100) * 100; // Round to 100
}

/**
 * Get optimal platform recommendation
 * @param {Array} ingredientsList
 * @param {Array} mealkitsList
 * @returns {string}
 */
export function getOptimalPlatform(ingredientsList, mealkitsList) {
  // Simplified: recommend based on mealkit count
  const platformCounts = {};

  mealkitsList.forEach(mk => {
    platformCounts[mk.platform] = (platformCounts[mk.platform] || 0) + 1;
  });

  // Find platform with most items
  let maxCount = 0;
  let optimalPlatform = '쿠팡';

  Object.keys(platformCounts).forEach(platform => {
    if (platformCounts[platform] > maxCount) {
      maxCount = platformCounts[platform];
      optimalPlatform = platform;
    }
  });

  return optimalPlatform;
}

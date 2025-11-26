// Global State Management - Smart Homemate

// Application State
export const appState = {
  user: null,
  userProfile: null,
  isLoading: true,
  ingredients: [],
  products: [],
  recipes: [],
  mealkits: [],
  shoppingList: null
};

// State change listeners
const listeners = new Set();

/**
 * Update state and notify listeners
 * @param {Object} newState - Partial state to merge
 */
export function setState(newState) {
  Object.assign(appState, newState);
  notifyListeners();
}

/**
 * Subscribe to state changes
 * @param {Function} listener
 * @returns {Function} Unsubscribe function
 */
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Notify all listeners of state change
 */
function notifyListeners() {
  listeners.forEach(listener => {
    try {
      listener(appState);
    } catch (error) {
      console.error('State listener error:', error);
    }
  });
}

/**
 * Set user in state
 * @param {Object|null} user
 */
export function setUser(user) {
  setState({ user, isLoading: false });
}

/**
 * Set user profile in state
 * @param {Object|null} profile
 */
export function setUserProfile(profile) {
  setState({ userProfile: profile });
}

/**
 * Set ingredients in state
 * @param {Array} ingredients
 */
export function setIngredients(ingredients) {
  setState({ ingredients });
}

/**
 * Set products in state
 * @param {Array} products
 */
export function setProducts(products) {
  setState({ products });
}

/**
 * Set loading state
 * @param {boolean} isLoading
 */
export function setLoading(isLoading) {
  setState({ isLoading });
}

/**
 * Clear all state (logout)
 */
export function clearState() {
  setState({
    user: null,
    userProfile: null,
    ingredients: [],
    products: [],
    recipes: [],
    mealkits: [],
    shoppingList: null
  });
}

/**
 * Get current state
 * @returns {Object}
 */
export function getState() {
  return { ...appState };
}

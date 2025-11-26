// Mealkit Service - Smart Homemate

/**
 * Load mealkits from JSON file
 * @returns {Promise<Array>}
 */
export async function loadMealkits() {
  try {
    const response = await fetch('/data/mealkits.json');
    if (!response.ok) {
      throw new Error('Failed to load mealkits');
    }
    const mealkits = await response.json();
    return mealkits;
  } catch (error) {
    console.error('Error loading mealkits:', error);
    return [];
  }
}

/**
 * Filter mealkits by child info
 * @param {Array} mealkits
 * @param {Object} childInfo
 * @returns {Array}
 */
export function filterChildFriendly(mealkits, childInfo) {
  if (!childInfo || !childInfo.age) {
    return mealkits;
  }

  return mealkits.filter(mealkit => {
    const cf = mealkit.childFriendly;

    // Check age
    if (cf.minAge && childInfo.age < cf.minAge) {
      return false;
    }

    // Check allergies
    if (childInfo.allergies && childInfo.allergies.length > 0) {
      const hasAllergen = cf.allergens.some(allergen =>
        childInfo.allergies.includes(allergen)
      );
      if (hasAllergen) {
        return false;
      }
    }

    // Check spicy preference
    if (cf.spicy && !childInfo.preferences?.spicy) {
      return false;
    }

    return true;
  });
}

/**
 * Filter by cooking time
 * @param {Array} mealkits
 * @param {number} maxTime
 * @returns {Array}
 */
export function filterByTime(mealkits, maxTime) {
  return mealkits.filter(mk => mk.cookingTime <= maxTime);
}

/**
 * Filter by difficulty
 * @param {Array} mealkits
 * @param {string} difficulty
 * @returns {Array}
 */
export function filterByDifficulty(mealkits, difficulty) {
  return mealkits.filter(mk => mk.difficulty === difficulty);
}

/**
 * Filter by platform
 * @param {Array} mealkits
 * @param {string} platform
 * @returns {Array}
 */
export function filterByPlatform(mealkits, platform) {
  return mealkits.filter(mk => mk.platform === platform);
}

/**
 * Search mealkits
 * @param {Array} mealkits
 * @param {string} query
 * @returns {Array}
 */
export function searchMealkits(mealkits, query) {
  const searchTerm = query.toLowerCase().trim();

  if (!searchTerm) {
    return mealkits;
  }

  return mealkits.filter(mk =>
    mk.name.toLowerCase().includes(searchTerm) ||
    mk.platform.toLowerCase().includes(searchTerm) ||
    (mk.tags && mk.tags.some(tag => tag.includes(searchTerm)))
  );
}

/**
 * Calculate savings tip based on user ingredients
 * @param {Object} mealkit
 * @param {Array} userIngredients
 * @returns {Object|null} { hasSavings: boolean, message: string, amount: number }
 */
export function calculateSavings(mealkit, userIngredients) {
  // Simplified logic - check if user has complementary ingredients
  // that can replace some items in the mealkit

  const userIngredientNames = userIngredients.map(i =>
    i.name.toLowerCase().trim()
  );

  // Common complementary ingredients and their estimated values
  const complementaryItems = {
    '감자': { replaceable: ['감자'], savings: 2000 },
    '양파': { replaceable: ['양파'], savings: 1500 },
    '당근': { replaceable: ['당근'], savings: 1500 },
    '대파': { replaceable: ['대파', '파'], savings: 1000 },
    '마늘': { replaceable: ['마늘'], savings: 500 },
    '계란': { replaceable: ['계란'], savings: 3000 },
    '밥': { replaceable: ['밥', '쌀'], savings: 2000 }
  };

  let totalSavings = 0;
  const savedItems = [];

  Object.keys(complementaryItems).forEach(item => {
    if (userIngredientNames.includes(item)) {
      totalSavings += complementaryItems[item].savings;
      savedItems.push(item);
    }
  });

  if (totalSavings > 0) {
    return {
      hasSavings: true,
      message: `냉장고에 ${savedItems.join(', ')}가 있으니 밑반찬 안 사도 돼요!`,
      amount: totalSavings
    };
  }

  return null;
}

/**
 * Sort by rating
 * @param {Array} mealkits
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array}
 */
export function sortByRating(mealkits, order = 'desc') {
  return [...mealkits].sort((a, b) => {
    return order === 'desc' ? b.rating - a.rating : a.rating - b.rating;
  });
}

/**
 * Sort by price
 * @param {Array} mealkits
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array}
 */
export function sortByPrice(mealkits, order = 'asc') {
  return [...mealkits].sort((a, b) => {
    return order === 'asc' ? a.price - b.price : b.price - a.price;
  });
}

/**
 * Get difficulty label in Korean
 * @param {string} difficulty
 * @returns {string}
 */
export function getDifficultyLabel(difficulty) {
  const labels = {
    'easy': '초간단',
    'medium': '보통',
    'hard': '정성'
  };
  return labels[difficulty] || difficulty;
}

/**
 * Format price
 * @param {number} price
 * @returns {string}
 */
export function formatPrice(price) {
  return price.toLocaleString('ko-KR') + '원';
}

/**
 * Open affiliate link
 * @param {string} deeplink
 * @param {string} platform
 * @param {string} mealkitId
 */
export function openAffiliate(deeplink, platform, mealkitId) {
  // Log for analytics
  console.log('Affiliate click:', { platform, mealkitId });

  // TODO: Add Firebase Analytics logging
  // logEvent(analytics, 'mealkit_clicked', { platform, mealkit_id: mealkitId });

  // Open link
  window.open(deeplink, '_blank');
}

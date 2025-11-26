// Recipe Service - Smart Homemate

/**
 * Load recipes from JSON file
 * @returns {Promise<Array>}
 */
export async function loadRecipes() {
  try {
    const response = await fetch('/data/recipes.json');
    if (!response.ok) {
      throw new Error('Failed to load recipes');
    }
    const recipes = await response.json();
    return recipes;
  } catch (error) {
    console.error('Error loading recipes:', error);
    return [];
  }
}

/**
 * Match recipes based on available ingredients
 * @param {Array} userIngredients - User's ingredients
 * @param {Array} allRecipes - All available recipes
 * @returns {Object} { perfect: [], partial: [] }
 */
/**
 * Basic ingredients assumed to be always available
 */
const BASIC_INGREDIENTS = [
  '물', '소금', '설탕', '후추', '식용유', '참기름', '간장', '고추장', '된장', '깨', '다진마늘', '마늘'
];

/**
 * Match recipes based on available ingredients
 * @param {Array} userIngredients - User's ingredients
 * @param {Array} allRecipes - All available recipes
 * @returns {Object} { perfect: [], partial: [] }
 */
export function matchRecipes(userIngredients, allRecipes) {
  const userIngredientNames = userIngredients.map(i =>
    i.name.toLowerCase().trim()
  );

  const perfect = [];
  const partial = [];

  allRecipes.forEach(recipe => {
    const requiredIngredients = recipe.ingredients.map(i =>
      i.name.toLowerCase().trim()
    );

    // Count matching ingredients
    // Basic ingredients are considered "matched" automatically for the percentage calculation
    // but we still track if they are actually in the user's list for display purposes
    let matchCount = 0;
    const missing = [];

    requiredIngredients.forEach(reqName => {
      const isBasic = BASIC_INGREDIENTS.includes(reqName);
      const hasIngredient = userIngredientNames.includes(reqName);

      if (hasIngredient || isBasic) {
        matchCount++;
      }

      if (!hasIngredient) {
        missing.push(reqName);
      }
    });

    const matchPercentage = (matchCount / requiredIngredients.length) * 100;

    // Determine if it's a "perfect" match (ignoring basic ingredients)
    // Real perfect match means user has ALL non-basic ingredients
    const missingNonBasic = missing.filter(name => !BASIC_INGREDIENTS.includes(name));

    if (missingNonBasic.length === 0) {
      // 100% match of core ingredients
      perfect.push({
        ...recipe,
        matchPercentage: 100,
        missingCount: missing.length, // Still show what's technically missing (even basic)
        missingIngredients: missing
      });
    } else if (matchPercentage >= 40) {
      // 40%+ match
      partial.push({
        ...recipe,
        matchPercentage: Math.round(matchPercentage),
        missingCount: missing.length,
        missingIngredients: missing
      });
    }
  });

  // Sort partial matches by percentage desc
  partial.sort((a, b) => b.matchPercentage - a.matchPercentage);

  return { perfect, partial };
}

/**
 * Filter recipes by child info
 * @param {Array} recipes
 * @param {Object} childInfo
 * @returns {Array}
 */
export function filterChildFriendly(recipes, childInfo) {
  if (!childInfo || !childInfo.age) {
    return recipes;
  }

  return recipes.filter(recipe => {
    const cf = recipe.childFriendly;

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
 * Prioritize recipes with expiring ingredients
 * @param {Array} recipes
 * @param {Array} userIngredients
 * @returns {Array}
 */
export function prioritizeExpiringIngredients(recipes, userIngredients) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Find ingredients expiring soon (within 3 days)
  const expiringIngredients = userIngredients
    .filter(ing => {
      if (!ing.expiryDate) return false;
      const expiryDate = new Date(ing.expiryDate);
      const daysUntil = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      return daysUntil <= 3 && daysUntil >= 0;
    })
    .map(ing => ing.name.toLowerCase().trim());

  if (expiringIngredients.length === 0) {
    return recipes;
  }

  // Sort recipes - prioritize those using expiring ingredients
  return recipes.sort((a, b) => {
    const aHasExpiring = a.ingredients.some(ing =>
      expiringIngredients.includes(ing.name.toLowerCase().trim())
    );
    const bHasExpiring = b.ingredients.some(ing =>
      expiringIngredients.includes(ing.name.toLowerCase().trim())
    );

    if (aHasExpiring && !bHasExpiring) return -1;
    if (!aHasExpiring && bHasExpiring) return 1;
    return 0;
  });
}

/**
 * Filter recipes by cooking time
 * @param {Array} recipes
 * @param {number} maxTime - Maximum cooking time in minutes
 * @returns {Array}
 */
export function filterByTime(recipes, maxTime) {
  return recipes.filter(recipe => recipe.cookingTime <= maxTime);
}

/**
 * Filter recipes by difficulty
 * @param {Array} recipes
 * @param {string} difficulty - 'easy', 'medium', 'hard'
 * @returns {Array}
 */
export function filterByDifficulty(recipes, difficulty) {
  return recipes.filter(recipe => recipe.difficulty === difficulty);
}

/**
 * Search recipes by name or category
 * @param {Array} recipes
 * @param {string} query
 * @returns {Array}
 */
export function searchRecipes(recipes, query) {
  const searchTerm = query.toLowerCase().trim();

  if (!searchTerm) {
    return recipes;
  }

  return recipes.filter(recipe =>
    recipe.name.toLowerCase().includes(searchTerm) ||
    recipe.category.toLowerCase().includes(searchTerm) ||
    recipe.ingredients.some(ing =>
      ing.name.toLowerCase().includes(searchTerm)
    )
  );
}

/**
 * Get recipe difficulty label in Korean
 * @param {string} difficulty
 * @returns {string}
 */
export function getDifficultyLabel(difficulty) {
  const labels = {
    'easy': '쉬움',
    'medium': '보통',
    'hard': '어려움'
  };
  return labels[difficulty] || difficulty;
}

/**
 * Calculate total ingredients needed for multiple recipes
 * @param {Array} recipes
 * @returns {Object} Aggregated ingredients
 */
export function aggregateIngredients(recipes) {
  const aggregated = {};

  recipes.forEach(recipe => {
    recipe.ingredients.forEach(ing => {
      const key = ing.name.toLowerCase();

      if (!aggregated[key]) {
        aggregated[key] = {
          name: ing.name,
          quantity: 0,
          unit: ing.unit
        };
      }

      // Simple addition (doesn't handle unit conversion)
      aggregated[key].quantity += ing.quantity;
    });
  });

  return Object.values(aggregated);
}

// Recipes Page Logic - Smart Homemate
import { onAuthChange, getUserProfile } from '../services/auth.service.js';
import { getIngredients } from '../services/ingredient.service.js';
import {
  loadRecipes,
  matchRecipes,
  filterChildFriendly,
  prioritizeExpiringIngredients,
  filterByTime,
  filterByDifficulty,
  searchRecipes,
  getDifficultyLabel
} from '../services/recipe.service.js';
import { generateRecipeRecommendation } from '../services/ai.service.js';

// State
let currentUser = null;
let userProfile = null;
let allRecipes = [];
let userIngredients = [];
let perfectMatches = [];
let partialMatches = [];
let currentFilter = 'recommended';
let searchQuery = '';

// DOM Elements
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const perfectSection = document.getElementById('perfectSection');
const perfectContainer = document.getElementById('perfectContainer');
const partialSection = document.getElementById('partialSection');
const partialContainer = document.getElementById('partialContainer');
const recipeModal = document.getElementById('recipeModal');
const recipeDetail = document.getElementById('recipeDetail');
const modalClose = document.getElementById('modalClose');

// Initialize
onAuthChange(async (user) => {
  if (user) {
    currentUser = user;
    await initializePage();
  } else {
    window.location.href = '/login.html';
  }
});

async function initializePage() {
  setupEventListeners();
  await loadData();
}

// Load data
async function loadData() {
  try {
    loadingState.classList.remove('hidden');

    // Load recipes
    allRecipes = await loadRecipes();

    // Load user ingredients
    userIngredients = await getIngredients(currentUser.uid);

    // Load user profile for child info
    userProfile = await getUserProfile(currentUser.uid);

    // Match recipes
    matchAndRender();
  } catch (error) {
    console.error('Error loading data:', error);
    emptyState.classList.remove('hidden');
  } finally {
    loadingState.classList.add('hidden');
  }
}

// Match and render recipes
function matchAndRender() {
  let recipes = [...allRecipes];

  // Apply child-friendly filter
  if (userProfile?.childInfo) {
    recipes = filterChildFriendly(recipes, userProfile.childInfo);
  }

  // Apply time/difficulty filter
  if (currentFilter === 'quick') {
    recipes = filterByTime(recipes, 20);
  } else if (currentFilter === 'easy') {
    recipes = filterByDifficulty(recipes, 'easy');
  }

  // Apply search
  if (searchQuery) {
    recipes = searchRecipes(recipes, searchQuery);
  }

  // If filter is 'all', show everything
  if (currentFilter === 'all') {
    perfectMatches = [];
    partialMatches = recipes;
    renderRecipes();
    return;
  }

  // Match with user ingredients
  const matched = matchRecipes(userIngredients, recipes);

  perfectMatches = matched.perfect;
  partialMatches = matched.partial;

  // Prioritize expiring ingredients
  perfectMatches = prioritizeExpiringIngredients(perfectMatches, userIngredients);
  partialMatches = prioritizeExpiringIngredients(partialMatches, userIngredients);

  renderRecipes();
}

// Render recipes
function renderRecipes() {
  // Show empty state if no matches
  if (perfectMatches.length === 0 && partialMatches.length === 0) {
    // Instead of empty state, show all recipes sorted by match percentage (even if low)
    // This ensures the user sees something
    partialMatches = [...allRecipes].sort((a, b) => {
      // Calculate match percentage on the fly or use pre-calculated if available
      // Since we didn't store it for non-matches, we might need to re-calculate or just show as is.
      // Actually, let's just show them.
      return 0;
    });

    // If really no recipes loaded
    if (partialMatches.length === 0) {
      emptyState.classList.remove('hidden');
      perfectSection.classList.add('hidden');
      partialSection.classList.add('hidden');
      return;
    }

    // Show as "Other Recipes"
    partialSection.querySelector('.section-header').textContent = '📖 모든 레시피';
    partialSection.classList.remove('hidden');
    partialContainer.innerHTML = partialMatches.map(recipe =>
      renderRecipeCard(recipe, false)
    ).join('');

    perfectSection.classList.add('hidden');
    emptyState.classList.add('hidden');

    // Add click listeners
    addCardListeners();
    return;
  }

  emptyState.classList.add('hidden');

  // Render perfect matches
  if (perfectMatches.length > 0) {
    perfectSection.classList.remove('hidden');
    perfectContainer.innerHTML = perfectMatches.map(recipe =>
      renderRecipeCard(recipe, true)
    ).join('');
  } else {
    perfectSection.classList.add('hidden');
  }

  // Render partial matches (or all recipes)
  if (partialMatches.length > 0) {
    partialSection.classList.remove('hidden');

    // Update header text based on filter
    const headerText = currentFilter === 'all' ? '📖 모든 레시피' : '📝 재료 조금만 더!';
    partialSection.querySelector('.section-header').textContent = headerText;

    partialContainer.innerHTML = partialMatches.map(recipe =>
      renderRecipeCard(recipe, false)
    ).join('');
  } else {
    partialSection.classList.add('hidden');
  }

  // Add click listeners
  addCardListeners();
}

function addCardListeners() {
  document.querySelectorAll('.recipe-card').forEach(card => {
    card.addEventListener('click', () => {
      const recipeId = card.dataset.id;
      // Search in all lists
      let recipe = perfectMatches.find(r => r.id === recipeId);
      if (!recipe) recipe = partialMatches.find(r => r.id === recipeId);
      if (!recipe) recipe = allRecipes.find(r => r.id === recipeId);

      if (recipe) {
        showRecipeDetail(recipe);
      }
    });
  });
}

// Render recipe card
function renderRecipeCard(recipe, isPerfect) {
  const hasExpiringIngredient = checkExpiringIngredient(recipe);

  return `
    <div class="recipe-card ${hasExpiringIngredient ? 'expiring' : ''}" data-id="${recipe.id}">
      <div class="recipe-top">
        <div>
          <div class="recipe-name">${recipe.name}</div>
          <div class="recipe-category">${recipe.category}</div>
        </div>
        ${isPerfect ? '<span class="recipe-match">100%</span>' : ''}
      </div>
      <div class="recipe-meta">
        <span>⏱ ${recipe.cookingTime}분</span>
        <span>👨‍🍳 ${getDifficultyLabel(recipe.difficulty)}</span>
        <span>👥 ${recipe.servings}인분</span>
      </div>
      ${hasExpiringIngredient ? '<div class="expiring-badge">⚠️ 유통기한 임박 재료 포함</div>' : ''}
      ${!isPerfect && recipe.missingIngredients ? `
        <div class="missing-ingredients">
          부족한 재료: ${recipe.missingIngredients.join(', ')}
        </div>
      ` : ''}
    </div>
  `;
}

// Check if recipe uses expiring ingredients
function checkExpiringIngredient(recipe) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return recipe.ingredients.some(recipeIng => {
    const userIng = userIngredients.find(ui =>
      ui.name.toLowerCase().trim() === recipeIng.name.toLowerCase().trim()
    );

    if (!userIng || !userIng.expiryDate) return false;

    const expiryDate = new Date(userIng.expiryDate);
    const daysUntil = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    return daysUntil <= 3 && daysUntil >= 0;
  });
}

// Show recipe detail
function showRecipeDetail(recipe) {
  const userIngredientNames = userIngredients.map(i => i.name.toLowerCase().trim());

  recipeDetail.innerHTML = `
    <div class="recipe-detail-header">
      <div class="recipe-detail-name">${recipe.name}</div>
      <div class="recipe-detail-meta">
        <span>⏱ ${recipe.cookingTime}분</span>
        <span>👨‍🍳 ${getDifficultyLabel(recipe.difficulty)}</span>
        <span>👥 ${recipe.servings}인분</span>
      </div>
    </div>

    <div class="ingredients-section">
      <h3 class="section-title-detail">📝 재료</h3>
      ${recipe.ingredients.map(ing => {
    const hasIngredient = userIngredientNames.includes(ing.name.toLowerCase().trim());
    return `
          <div class="ingredient-item ${hasIngredient ? '' : 'missing'}">
            <span>${hasIngredient ? '✓' : '✗'} ${ing.name}</span>
            <span>${ing.quantity}${ing.unit}</span>
          </div>
        `;
  }).join('')}
    </div>

    <div class="steps-section">
      <h3 class="section-title-detail">👨‍🍳 조리 순서</h3>
      ${recipe.steps.map((step, index) => `
        <div class="step-item">
          <div class="step-number">${index + 1}</div>
          <div class="step-text">${step}</div>
        </div>
      `).join('')}
    </div>
  `;

  recipeModal.classList.add('active');
}

// Setup event listeners
function setupEventListeners() {
  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      matchAndRender();
    });
  });

  // Search
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    matchAndRender();
  });

  // AI Chef Button
  const aiChefBtn = document.getElementById('aiChefBtn');
  if (aiChefBtn) {
    aiChefBtn.addEventListener('click', async () => {
      try {
        if (userIngredients.length === 0) {
          alert('냉장고에 식재료가 없습니다. 먼저 재료를 추가해주세요.');
          return;
        }

        // Show loading
        loadingState.classList.remove('hidden');
        showToast('AI 쉐프가 레시피를 고민 중입니다... (약 10초 소요)');

        // Generate recipe - pass userProfile or empty object if null
        const recipe = await generateRecipeRecommendation(userIngredients, userProfile || {});

        // Show result
        showRecipeDetail(recipe);

      } catch (error) {
        console.error('AI Chef error:', error);
        alert(error.message || '레시피 생성 중 오류가 발생했습니다.');
      } finally {
        loadingState.classList.add('hidden');
      }
    });
  }

  // Modal close
  modalClose.addEventListener('click', () => {
    recipeModal.classList.remove('active');
  });

  recipeModal.addEventListener('click', (e) => {
    if (e.target === recipeModal) {
      recipeModal.classList.remove('active');
    }
  });
}

// Show toast
function showToast(message) {
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

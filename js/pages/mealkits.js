// Mealkits Page Logic - Smart Homemate
import { onAuthChange, getUserProfile } from '../services/auth.service.js';
import { getIngredients } from '../services/ingredient.service.js';
import {
  loadMealkits,
  filterChildFriendly,
  filterByTime,
  searchMealkits,
  calculateSavings,
  sortByRating,
  sortByPrice,
  getDifficultyLabel,
  formatPrice,
  openAffiliate
} from '../services/mealkit.service.js';

// State
let currentUser = null;
let userProfile = null;
let allMealkits = [];
let userIngredients = [];
let filteredMealkits = [];
let currentTimeFilter = 'all';
let currentSort = 'rating';

// DOM Elements
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const mealkitsContainer = document.getElementById('mealkitsContainer');
const mealkitModal = document.getElementById('mealkitModal');
const mealkitDetail = document.getElementById('mealkitDetail');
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

    // Load mealkits
    allMealkits = await loadMealkits();

    // Load user ingredients for savings tip
    userIngredients = await getIngredients(currentUser.uid);

    // Load user profile for child filtering
    userProfile = await getUserProfile(currentUser.uid);

    // Filter and render
    filterAndRender();
  } catch (error) {
    console.error('Error loading data:', error);
    emptyState.classList.remove('hidden');
  } finally {
    loadingState.classList.add('hidden');
  }
}

// Filter and render
function filterAndRender() {
  let mealkits = [...allMealkits];

  // Apply child-friendly filter
  if (userProfile?.childInfo) {
    mealkits = filterChildFriendly(mealkits, userProfile.childInfo);
  }

  // Apply time filter
  if (currentTimeFilter !== 'all') {
    const maxTime = parseInt(currentTimeFilter);
    mealkits = filterByTime(mealkits, maxTime);
  }

  // Apply sort
  if (currentSort === 'rating') {
    mealkits = sortByRating(mealkits, 'desc');
  } else if (currentSort === 'price-low') {
    mealkits = sortByPrice(mealkits, 'asc');
  } else if (currentSort === 'price-high') {
    mealkits = sortByPrice(mealkits, 'desc');
  }

  filteredMealkits = mealkits;
  renderMealkits();
}

// Render mealkits
function renderMealkits() {
  if (filteredMealkits.length === 0) {
    emptyState.classList.remove('hidden');
    mealkitsContainer.innerHTML = '';
    return;
  }

  emptyState.classList.add('hidden');

  mealkitsContainer.innerHTML = filteredMealkits.map(mealkit => {
    const savings = calculateSavings(mealkit, userIngredients);

    return `
      <div class="mealkit-card" data-id="${mealkit.id}">
        <div class="mealkit-top">
          <div>
            <div class="mealkit-name">${mealkit.name}</div>
            <div class="mealkit-platform">${mealkit.platform}</div>
          </div>
          <div class="mealkit-price">${formatPrice(mealkit.price)}</div>
        </div>

        <div class="mealkit-meta">
          <span class="mealkit-rating">⭐ ${mealkit.rating}</span>
          <span>⏱ ${mealkit.cookingTime}분</span>
          <span>👨‍🍳 ${getDifficultyLabel(mealkit.difficulty)}</span>
          <span>👥 ${mealkit.servings}인분</span>
        </div>

        ${savings ? `
          <div class="savings-tip">
            💡 절약 Tip: ${savings.message}
            <span class="savings-amount">절약: ${formatPrice(savings.amount)}</span>
          </div>
        ` : ''}

        ${mealkit.tags ? `
          <div class="mealkit-tags">
            ${mealkit.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  // Add click listeners
  mealkitsContainer.querySelectorAll('.mealkit-card').forEach(card => {
    card.addEventListener('click', () => {
      const mealkitId = card.dataset.id;
      const mealkit = filteredMealkits.find(m => m.id === mealkitId);
      if (mealkit) {
        showMealkitDetail(mealkit);
      }
    });
  });
}

// Show mealkit detail
function showMealkitDetail(mealkit) {
  const savings = calculateSavings(mealkit, userIngredients);

  mealkitDetail.innerHTML = `
    <div class="recipe-detail-header">
      <div class="recipe-detail-name">${mealkit.name}</div>
      <div class="mealkit-platform" style="margin-top: 8px;">${mealkit.platform}</div>
      <div class="mealkit-price" style="margin-top: 8px; font-size: 24px;">
        ${formatPrice(mealkit.price)}
      </div>
      <div class="recipe-detail-meta">
        <span class="mealkit-rating">⭐ ${mealkit.rating}</span>
        <span>⏱ ${mealkit.cookingTime}분</span>
        <span>👨‍🍳 ${getDifficultyLabel(mealkit.difficulty)}</span>
        <span>👥 ${mealkit.servings}인분</span>
      </div>
    </div>

    ${savings ? `
      <div class="savings-tip" style="margin-top: 16px;">
        💡 절약 Tip: ${savings.message}
        <div class="savings-amount" style="margin-top: 4px;">
          절약: ${formatPrice(savings.amount)}
        </div>
      </div>
    ` : ''}

    <div class="nutrition-chart">
      <div class="nutrition-item">
        <div class="nutrition-label">단백질</div>
        <div class="nutrition-bar">
          <div class="nutrition-fill protein" style="width: ${mealkit.nutrition.protein}%"></div>
        </div>
        <div class="nutrition-value">${mealkit.nutrition.protein}%</div>
      </div>
      <div class="nutrition-item">
        <div class="nutrition-label">채소</div>
        <div class="nutrition-bar">
          <div class="nutrition-fill vegetables" style="width: ${mealkit.nutrition.vegetables}%"></div>
        </div>
        <div class="nutrition-value">${mealkit.nutrition.vegetables}%</div>
      </div>
      <div class="nutrition-item">
        <div class="nutrition-label">탄수화물</div>
        <div class="nutrition-bar">
          <div class="nutrition-fill carbs" style="width: ${mealkit.nutrition.carbs}%"></div>
        </div>
        <div class="nutrition-value">${mealkit.nutrition.carbs}%</div>
      </div>
    </div>

    ${mealkit.reviews && mealkit.reviews.length > 0 ? `
      <div class="reviews-section">
        <h3 class="section-title-detail">💬 워킹맘 후기</h3>
        ${mealkit.reviews.map(review => `
          <div class="review-item">"${review}"</div>
        `).join('')}
      </div>
    ` : ''}

    <button class="btn btn-primary btn-lg purchase-btn" id="purchaseBtn">
      🛒 ${mealkit.platform}에서 구매하기
    </button>
  `;

  // Add purchase button listener
  document.getElementById('purchaseBtn').addEventListener('click', () => {
    openAffiliate(mealkit.deeplink, mealkit.platform, mealkit.id);
  });

  mealkitModal.classList.add('active');
}

// Setup event listeners
function setupEventListeners() {
  // Time filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTimeFilter = btn.dataset.filter;
      filterAndRender();
    });
  });

  // Sort buttons
  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSort = btn.dataset.sort;
      filterAndRender();
    });
  });

  // Modal close
  modalClose.addEventListener('click', () => {
    mealkitModal.classList.remove('active');
  });

  mealkitModal.addEventListener('click', (e) => {
    if (e.target === mealkitModal) {
      mealkitModal.classList.remove('active');
    }
  });
}

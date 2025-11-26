// Shopping List Page Logic - Smart Homemate
import { onAuthChange } from '../services/auth.service.js';
import { getIngredients } from '../services/ingredient.service.js';
import { getProducts } from '../services/product.service.js';
import { loadRecipes } from '../services/recipe.service.js';
import { loadMealkits } from '../services/mealkit.service.js';
import { generateShoppingList, getOptimalPlatform } from '../services/shoppingList.service.js';

// State
let currentUser = null;
let shoppingList = null;

// DOM Elements
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const summaryCard = document.getElementById('summaryCard');
const totalPrice = document.getElementById('totalPrice');
const ingredientCount = document.getElementById('ingredientCount');
const mealkitCount = document.getElementById('mealkitCount');
const productCount = document.getElementById('productCount');
const platformRec = document.getElementById('platformRec');
const platformName = document.getElementById('platformName');
const platformBtn = document.getElementById('platformBtn');
const ingredientsSection = document.getElementById('ingredientsSection');
const mealkitsSection = document.getElementById('mealkitsSection');
const productsSection = document.getElementById('productsSection');
const ingredientsList = document.getElementById('ingredientsList');
const mealkitsList = document.getElementById('mealkitsList');
const productsList = document.getElementById('productsList');
const ingredientsCount = document.getElementById('ingredientsCount');
const mealkitsCount = document.getElementById('mealkitsCount');
const productsCount = document.getElementById('productsCount');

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
  await loadData();
}

// Load data
async function loadData() {
  try {
    loadingState.classList.remove('hidden');

    // Get weekly menu from localStorage
    const weeklyMenuStr = localStorage.getItem('weeklyMenu');
    if (!weeklyMenuStr) {
      showEmptyState();
      return;
    }

    const weeklyMenu = JSON.parse(weeklyMenuStr);

    // Load all required data
    const [recipes, mealkits, userIngredients, userProducts] = await Promise.all([
      loadRecipes(),
      loadMealkits(),
      getIngredients(currentUser.uid),
      getProducts(currentUser.uid)
    ]);

    // Filter products needing repurchase (simplified - show all for now)
    const productsToRepurchase = userProducts.filter(p => {
      if (!p.nextPurchaseDate) return false;
      const daysUntil = Math.ceil((new Date(p.nextPurchaseDate) - new Date()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 3;
    });

    // Generate shopping list
    shoppingList = generateShoppingList(
      weeklyMenu,
      recipes,
      mealkits,
      userIngredients,
      productsToRepurchase
    );

    renderShoppingList();
  } catch (error) {
    console.error('Error loading data:', error);
    showEmptyState();
  } finally {
    loadingState.classList.add('hidden');
  }
}

// Show empty state
function showEmptyState() {
  emptyState.classList.remove('hidden');
  summaryCard.classList.add('hidden');
  platformRec.classList.add('hidden');
  ingredientsSection.classList.add('hidden');
  mealkitsSection.classList.add('hidden');
  productsSection.classList.add('hidden');
}

// Render shopping list
function renderShoppingList() {
  if (!shoppingList) {
    showEmptyState();
    return;
  }

  emptyState.classList.add('hidden');
  summaryCard.classList.remove('hidden');

  // Update summary
  totalPrice.textContent = shoppingList.totalEstimatedPrice.toLocaleString('ko-KR') + '원';
  ingredientCount.textContent = shoppingList.ingredientsList.length;
  mealkitCount.textContent = shoppingList.mealkitsList.length;
  productCount.textContent = shoppingList.productsList.length;

  // Platform recommendation
  if (shoppingList.mealkitsList.length > 0) {
    const optimal = getOptimalPlatform(shoppingList.ingredientsList, shoppingList.mealkitsList);
    platformName.textContent = optimal;
    platformBtn.textContent = `${optimal}에서 주문하기`;
    platformBtn.onclick = () => {
      // Open platform (simplified)
      window.open('https://www.coupang.com', '_blank');
    };
    platformRec.classList.remove('hidden');
  }

  // Render ingredients
  if (shoppingList.ingredientsList.length > 0) {
    ingredientsSection.classList.remove('hidden');
    ingredientsCount.textContent = `${shoppingList.ingredientsList.length}개`;

    ingredientsList.innerHTML = shoppingList.ingredientsList.map((item, index) => `
      <div class="list-item">
        <div class="checkbox-wrapper">
          <input type="checkbox" class="checkbox" data-type="ingredient" data-index="${index}" ${item.checked ? 'checked' : ''}>
        </div>
        <div class="item-content">
          <div class="item-name ${item.checked ? 'checked' : ''}">${item.name}</div>
          <div class="item-meta">${item.quantity}${item.unit}</div>
        </div>
        <button class="item-delete" data-type="ingredient" data-index="${index}">🗑</button>
      </div>
    `).join('');
  } else {
    ingredientsSection.classList.add('hidden');
  }

  // Render mealkits
  if (shoppingList.mealkitsList.length > 0) {
    mealkitsSection.classList.remove('hidden');
    mealkitsCount.textContent = `${shoppingList.mealkitsList.length}개`;

    mealkitsList.innerHTML = shoppingList.mealkitsList.map((item, index) => `
      <div class="list-item">
        <div class="checkbox-wrapper">
          <input type="checkbox" class="checkbox" data-type="mealkit" data-index="${index}" ${item.checked ? 'checked' : ''}>
        </div>
        <div class="item-content">
          <div class="item-name ${item.checked ? 'checked' : ''}">${item.name}</div>
          <div class="item-meta">${item.platform} | ${item.price.toLocaleString('ko-KR')}원</div>
        </div>
        <button class="item-delete" data-type="mealkit" data-index="${index}">🗑</button>
      </div>
    `).join('');
  } else {
    mealkitsSection.classList.add('hidden');
  }

  // Render products
  if (shoppingList.productsList.length > 0) {
    productsSection.classList.remove('hidden');
    productsCount.textContent = `${shoppingList.productsList.length}개`;

    productsList.innerHTML = shoppingList.productsList.map((item, index) => `
      <div class="list-item">
        <div class="checkbox-wrapper">
          <input type="checkbox" class="checkbox" data-type="product" data-index="${index}" ${item.checked ? 'checked' : ''}>
        </div>
        <div class="item-content">
          <div class="item-name ${item.checked ? 'checked' : ''}">${item.name}</div>
          <div class="item-meta">${item.quantity}개</div>
        </div>
        <button class="item-delete" data-type="product" data-index="${index}">🗑</button>
      </div>
    `).join('');
  } else {
    productsSection.classList.add('hidden');
  }

  // Add event listeners
  document.querySelectorAll('.checkbox').forEach(cb => {
    cb.addEventListener('change', handleCheckbox);
  });

  document.querySelectorAll('.item-delete').forEach(btn => {
    btn.addEventListener('click', handleDelete);
  });
}

// Handle checkbox
function handleCheckbox(e) {
  const type = e.target.dataset.type;
  const index = parseInt(e.target.dataset.index);

  if (type === 'ingredient') {
    shoppingList.ingredientsList[index].checked = e.target.checked;
  } else if (type === 'mealkit') {
    shoppingList.mealkitsList[index].checked = e.target.checked;
  } else if (type === 'product') {
    shoppingList.productsList[index].checked = e.target.checked;
  }

  renderShoppingList();
}

// Handle delete
function handleDelete(e) {
  const type = e.target.dataset.type;
  const index = parseInt(e.target.dataset.index);

  if (!confirm('이 항목을 삭제하시겠습니까?')) return;

  if (type === 'ingredient') {
    shoppingList.ingredientsList.splice(index, 1);
  } else if (type === 'mealkit') {
    shoppingList.mealkitsList.splice(index, 1);
  } else if (type === 'product') {
    shoppingList.productsList.splice(index, 1);
  }

  renderShoppingList();
}

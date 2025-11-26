// Meal Plan Page Logic - Smart Homemate
import { onAuthChange } from '../services/auth.service.js';
import { loadRecipes } from '../services/recipe.service.js';
import { loadMealkits } from '../services/mealkit.service.js';

// State
let currentUser = null;
let allRecipes = [];
let allMealkits = [];
let weeklyMenu = {
  monday: { dinner: [] },
  tuesday: { dinner: [] },
  wednesday: { dinner: [] },
  thursday: { dinner: [] },
  friday: { dinner: [] },
  saturday: { breakfast: [], lunch: [], dinner: [] },
  sunday: { breakfast: [], lunch: [], dinner: [] }
};
let currentDay = null;
let currentMealTime = null;
let currentType = null;

// DOM Elements
const loadingState = document.getElementById('loadingState');
const daysContainer = document.getElementById('daysContainer');
const recipeCount = document.getElementById('recipeCount');
const mealkitCount = document.getElementById('mealkitCount');
const outCount = document.getElementById('outCount');
const generateBtn = document.getElementById('generateBtn');
const selectionModal = document.getElementById('selectionModal');
const modalTitle = document.getElementById('modalTitle');
const selectionList = document.getElementById('selectionList');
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
  loadSavedMenu(); // Load saved menu first, before anything else
  setupEventListeners();
  await loadData();
  renderDays(); // Render after loading saved menu and data
}

// Load data
async function loadData() {
  try {
    loadingState.classList.remove('hidden');

    allRecipes = await loadRecipes();
    allMealkits = await loadMealkits();

    loadingState.classList.add('hidden');
  } catch (error) {
    console.error('Error loading data:', error);
    loadingState.classList.add('hidden');
  }
}

// Load saved menu from localStorage
function loadSavedMenu() {
  try {
    const saved = localStorage.getItem('weeklyMenuDraft');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with default structure to ensure all days/meals exist
      Object.keys(weeklyMenu).forEach(day => {
        if (parsed[day]) {
          Object.keys(weeklyMenu[day]).forEach(mealTime => {
            if (parsed[day][mealTime] && Array.isArray(parsed[day][mealTime])) {
              weeklyMenu[day][mealTime] = parsed[day][mealTime];
            }
          });
        }
      });
      console.log('Loaded saved menu:', weeklyMenu);
    }
  } catch (error) {
    console.error('Error loading saved menu:', error);
  }
}

// Save menu to localStorage
function saveMenu() {
  try {
    localStorage.setItem('weeklyMenuDraft', JSON.stringify(weeklyMenu));
    console.log('Menu saved to localStorage');
  } catch (error) {
    console.error('Error saving menu:', error);
  }
}

// Render meal time section
function renderMealTimeSection(dayKey, mealTime, label, menus) {
  if (!menus || menus.length === 0) {
    // No meal selected yet
    return `
      <div class="meal-time-section" data-day="${dayKey}" data-mealtime="${mealTime}">
        <div class="meal-time-label">${label}</div>
        <div class="meal-type-buttons">
          <button class="meal-type-btn" data-day="${dayKey}" data-mealtime="${mealTime}" data-type="recipe">
            🍳 레시피
          </button>
          <button class="meal-type-btn" data-day="${dayKey}" data-mealtime="${mealTime}" data-type="mealkit">
            📦 밀키트
          </button>
          <button class="meal-type-btn" data-day="${dayKey}" data-mealtime="${mealTime}" data-type="out">
            🍽️ 외식
          </button>
          <button class="meal-type-btn" data-day="${dayKey}" data-mealtime="${mealTime}" data-type="custom">
            ✏️ 기타
          </button>
        </div>
      </div>
    `;
  } else {
    // Meals already selected (can be multiple)
    const menusHTML = menus.map((menu, index) => {
      let typeIcon, typeName;

      if (menu.type === 'recipe') {
        typeIcon = '🍳';
        typeName = '레시피';
      } else if (menu.type === 'mealkit') {
        typeIcon = '📦';
        typeName = '밀키트';
      } else if (menu.type === 'out') {
        typeIcon = '🍽️';
        typeName = '외식';
      } else if (menu.type === 'custom') {
        typeIcon = '✏️';
        typeName = '기타';
      } else {
        typeIcon = '🍴';
        typeName = '메뉴';
      }

      return `
        <div class="selected-menu-item">
          <div class="meal-info">
            <span class="meal-type-badge">${typeIcon} ${typeName}</span>
            <div class="meal-name">${getMenuName(menu)}</div>
          </div>
          <button class="remove-menu-btn" data-day="${dayKey}" data-mealtime="${mealTime}" data-index="${index}">
            ✕
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="meal-time-section selected" data-day="${dayKey}" data-mealtime="${mealTime}">
        <div class="meal-time-label">${label}</div>
        <div class="selected-menus-list">
          ${menusHTML}
        </div>
        <button class="add-menu-btn" data-day="${dayKey}" data-mealtime="${mealTime}">
          + 메뉴 추가
        </button>
      </div>
    `;
  }
}

// Render days
function renderDays() {
  const days = [
    { key: 'monday', name: '월요일', isWeekend: false },
    { key: 'tuesday', name: '화요일', isWeekend: false },
    { key: 'wednesday', name: '수요일', isWeekend: false },
    { key: 'thursday', name: '목요일', isWeekend: false },
    { key: 'friday', name: '금요일', isWeekend: false },
    { key: 'saturday', name: '토요일', isWeekend: true },
    { key: 'sunday', name: '일요일', isWeekend: true }
  ];

  daysContainer.innerHTML = days.map((day) => {
    const dayMenu = weeklyMenu[day.key];
    const isWeekend = day.isWeekend;

    if (isWeekend) {
      // 주말: 아침, 점심, 저녁
      return `
        <div class="day-card" data-day="${day.key}">
          <div class="day-header">
            <div class="day-name">${day.name}</div>
          </div>
          ${renderMealTimeSection(day.key, 'breakfast', '☀️ 아침', dayMenu.breakfast)}
          ${renderMealTimeSection(day.key, 'lunch', '🌤 점심', dayMenu.lunch)}
          ${renderMealTimeSection(day.key, 'dinner', '🌙 저녁', dayMenu.dinner)}
        </div>
      `;
    } else {
      // 평일: 저녁만
      return `
        <div class="day-card" data-day="${day.key}">
          <div class="day-header">
            <div class="day-name">${day.name}</div>
          </div>
          ${renderMealTimeSection(day.key, 'dinner', '🌙 저녁', dayMenu.dinner)}
        </div>
      `;
    }
  }).join('');

  // Add event listeners
  daysContainer.querySelectorAll('.meal-type-btn').forEach(btn => {
    btn.addEventListener('click', handleTypeSelection);
  });

  daysContainer.querySelectorAll('.add-menu-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const day = e.target.dataset.day;
      const mealTime = e.target.dataset.mealtime;
      // Show type selection buttons for adding additional menu
      showTypeSelectionForAdd(day, mealTime);
    });
  });

  daysContainer.querySelectorAll('.remove-menu-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const day = e.target.dataset.day;
      const mealTime = e.target.dataset.mealtime;
      const index = parseInt(e.target.dataset.index);
      removeMenu(day, mealTime, index);
    });
  });

  updateSummary();
}

// Handle type selection
function handleTypeSelection(e) {
  const day = e.target.dataset.day;
  const mealTime = e.target.dataset.mealtime;
  const type = e.target.dataset.type;

  currentDay = day;
  currentMealTime = mealTime;
  currentType = type;

  if (type === 'out') {
    // Direct selection for "외식"
    weeklyMenu[day][mealTime].push({ type: 'out', itemId: null, name: '외식' });
    saveMenu();
    renderDays();
  } else if (type === 'custom') {
    showCustomInputModal(day, mealTime);
  } else {
    // Show modal for recipe/mealkit selection
    showSelectionModal(day, mealTime, type);
  }
}

// Show type selection for adding additional menu
function showTypeSelectionForAdd(day, mealTime) {
  currentDay = day;
  currentMealTime = mealTime;

  // Show a simple modal with type selection buttons
  modalTitle.textContent = '메뉴 유형 선택';

  selectionList.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 12px; padding: 16px; max-width: 100%;">
      <button class="btn btn-outline btn-lg add-type-btn" data-type="recipe" style="padding: 14px; width: 100%; font-size: 15px;">
        🍳 레시피 추가
      </button>
      <button class="btn btn-outline btn-lg add-type-btn" data-type="mealkit" style="padding: 14px; width: 100%; font-size: 15px;">
        📦 밀키트 추가
      </button>
      <button class="btn btn-outline btn-lg add-type-btn" data-type="out" style="padding: 14px; width: 100%; font-size: 15px;">
        🍽️ 외식
      </button>
      <button class="btn btn-outline btn-lg add-type-btn" data-type="custom" style="padding: 14px; width: 100%; font-size: 15px;">
        ✏️ 기타 (직접 입력)
      </button>
    </div>
  `;

  // Add click listeners
  selectionList.querySelectorAll('.add-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      currentType = type;

      if (type === 'out') {
        weeklyMenu[currentDay][currentMealTime].push({ type: 'out', itemId: null, name: '외식' });
        saveMenu();
        renderDays();
        closeModal();
      } else if (type === 'custom') {
        showCustomInputModal(currentDay, currentMealTime);
      } else {
        showSelectionModal(currentDay, currentMealTime, type);
      }
    });
  });

  selectionModal.classList.add('active');
}

// Remove a menu from the meal time
function removeMenu(day, mealTime, index) {
  weeklyMenu[day][mealTime].splice(index, 1);
  saveMenu();
  renderDays();
}

// Show custom input modal
function showCustomInputModal(day, mealTime) {
  currentDay = day;
  currentMealTime = mealTime;

  modalTitle.textContent = '메뉴 이름 입력';

  selectionList.innerHTML = `
    <div style="padding: 12px;">
      <input
        type="text"
        id="customMenuInput"
        placeholder="예: 김치찌개, 불고기, 된장국 등"
        style="width: 100%; padding: 12px; border: 1px solid var(--gray-300); border-radius: var(--radius-md); font-size: 16px; margin-bottom: 12px;"
        autofocus
      />
      <button class="btn btn-primary btn-full btn-lg" id="addCustomMenuBtn" style="padding: 12px;">
        추가하기
      </button>
    </div>
  `;

  const input = document.getElementById('customMenuInput');
  const addBtn = document.getElementById('addCustomMenuBtn');

  // Handle Enter key
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addCustomMenu(input.value.trim());
    }
  });

  // Handle button click
  addBtn.addEventListener('click', () => {
    addCustomMenu(input.value.trim());
  });

  selectionModal.classList.add('active');

  // Focus on input after modal opens
  setTimeout(() => input.focus(), 100);
}

// Add custom menu
function addCustomMenu(menuName) {
  if (!menuName) {
    alert('메뉴 이름을 입력해주세요.');
    return;
  }

  weeklyMenu[currentDay][currentMealTime].push({
    type: 'custom',
    itemId: null,
    name: menuName
  });

  saveMenu();
  renderDays();
  closeModal();
}

// Show selection modal
function showSelectionModal(day, mealTime, type) {
  currentDay = day;
  currentMealTime = mealTime;
  currentType = type;

  modalTitle.textContent = type === 'recipe' ? '레시피 선택' : '밀키트 선택';

  const items = type === 'recipe' ? allRecipes : allMealkits;

  selectionList.innerHTML = items.map(item => `
    <div class="list-item" data-id="${item.id}" style="cursor: pointer; padding: 12px; border-bottom: 1px solid var(--gray-100);">
      <div style="flex: 1;">
        <div style="font-weight: 500;">${item.name}</div>
        <div style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">
          ⏱ ${item.cookingTime}분 | ${type === 'mealkit' ? item.platform : item.category}
        </div>
      </div>
    </div>
  `).join('');

  // Add click listeners
  selectionList.querySelectorAll('.list-item').forEach(item => {
    item.addEventListener('click', () => {
      const itemId = item.dataset.id;
      const selectedItem = items.find(i => i.id === itemId);

      weeklyMenu[currentDay][currentMealTime].push({
        type: currentType,
        itemId: itemId,
        name: selectedItem.name
      });

      saveMenu();
      renderDays();
      closeModal();
    });
  });

  selectionModal.classList.add('active');
}

// Close modal
function closeModal() {
  selectionModal.classList.remove('active');
}

// Get menu name
function getMenuName(menu) {
  if (menu.type === 'out') return '외식';
  return menu.name || '선택된 메뉴';
}

// Update summary
function updateSummary() {
  let recipes = 0;
  let mealkits = 0;
  let outs = 0;

  // Iterate through each day, then each meal time, then each menu in array
  Object.values(weeklyMenu).forEach(day => {
    Object.values(day).forEach(menus => {
      if (!menus || !Array.isArray(menus)) return;
      menus.forEach(menu => {
        if (!menu) return;
        if (menu.type === 'recipe' || menu.type === 'custom') recipes++;
        else if (menu.type === 'mealkit') mealkits++;
        else if (menu.type === 'out') outs++;
      });
    });
  });

  recipeCount.textContent = recipes;
  mealkitCount.textContent = mealkits;
  outCount.textContent = outs;

  // Enable/disable generate button
  generateBtn.disabled = (recipes + mealkits) === 0;
}

// Setup event listeners
function setupEventListeners() {
  // Generate button
  generateBtn.addEventListener('click', () => {
    // Save to localStorage and navigate
    localStorage.setItem('weeklyMenu', JSON.stringify(weeklyMenu));
    window.location.href = '/shopping-list.html';
  });

  // Modal close
  modalClose.addEventListener('click', closeModal);
  selectionModal.addEventListener('click', (e) => {
    if (e.target === selectionModal) closeModal();
  });
}

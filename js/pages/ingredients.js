// Ingredients Page Logic - Smart Homemate
import { onAuthChange } from '../services/auth.service.js';
import {
  addIngredient,
  subscribeToIngredients,
  consumeIngredient,
  discardIngredient,
  extendExpiry,
  FREQUENT_INGREDIENTS,
  CATEGORIES
} from '../services/ingredient.service.js';
import {
  getExpiryStatus,
  formatExpiryText,
  getDefaultExpiryDate,
  formatDateISO,
  formatEntryDate
} from '../utils/date.js';

// State
let currentUser = null;
let ingredients = [];
let currentStorage = 'all';
let currentCategory = 'all';
let unsubscribe = null;

// DOM Elements
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const ingredientsContainer = document.getElementById('ingredientsContainer');
const addBtn = document.getElementById('addBtn');
const addModal = document.getElementById('addModal');
const modalClose = document.getElementById('modalClose');
const addForm = document.getElementById('addIngredientForm');
const ingredientSearch = document.getElementById('ingredientSearch');
const quickAddGrid = document.getElementById('quickAddGrid');
const storageGroup = document.getElementById('storageGroup');
const voiceBtn = document.getElementById('voiceBtn');

// Initialize
onAuthChange((user) => {
  if (user) {
    currentUser = user;
    initializePage();
  } else {
    window.location.href = '/login.html';
  }
});

function initializePage() {
  setupEventListeners();
  setupQuickAddButtons();
  setupSuggestions();
  subscribeToData();
}

// Subscribe to real-time data
function subscribeToData() {
  if (unsubscribe) unsubscribe();

  unsubscribe = subscribeToIngredients(currentUser.uid, (data) => {
    ingredients = data;
    renderIngredients();
  });
}

// Setup event listeners
function setupEventListeners() {
  // Add button
  addBtn.addEventListener('click', openModal);

  // Modal close
  modalClose.addEventListener('click', closeModal);
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) closeModal();
  });

  // Form submit
  addForm.addEventListener('submit', handleAddIngredient);

  // Storage tabs
  document.querySelectorAll('.storage-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.storage-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentStorage = tab.dataset.storage;
      renderIngredients();
    });
  });

  // Category tabs
  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.category;
      renderIngredients();
    });
  });

  // Storage radio buttons
  storageGroup.querySelectorAll('.radio-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      storageGroup.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Voice button
  voiceBtn.addEventListener('click', startVoiceInput);
}

// Setup quick add buttons
function setupQuickAddButtons() {
  const frequentItems = FREQUENT_INGREDIENTS.slice(0, 19); // 19개만 (1개는 직접 입력 버튼)

  const buttonsHTML = frequentItems.map(item => `
    <button type="button" class="quick-add-btn" data-name="${item.name}" data-category="${item.category}" data-unit="${item.unit}" data-expiry="${item.defaultExpiry}">
      ${item.name}
    </button>
  `).join('');

  // Add "직접 입력" button
  const customButton = `
    <button type="button" class="quick-add-btn custom-input-btn" data-custom="true" style="background: var(--primary-light); color: var(--primary-dark); font-weight: 600;">
      ✏️ 직접 입력
    </button>
  `;

  quickAddGrid.innerHTML = buttonsHTML + customButton;

  quickAddGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.quick-add-btn');
    if (btn) {
      if (btn.dataset.custom) {
        // Focus on search input for custom entry
        ingredientSearch.value = '';
        ingredientSearch.focus();
        // Scroll to top of modal
        addModal.querySelector('.modal-content').scrollTop = 0;
      } else {
        ingredientSearch.value = btn.dataset.name;
        document.getElementById('category').value = btn.dataset.category;
        document.getElementById('unit').value = btn.dataset.unit;
        document.getElementById('expiryDate').value = getDefaultExpiryDate(parseInt(btn.dataset.expiry));
      }
    }
  });
}

// Setup search suggestions
function setupSuggestions() {
  const datalist = document.getElementById('ingredientSuggestions');
  datalist.innerHTML = FREQUENT_INGREDIENTS.map(item =>
    `<option value="${item.name}">`
  ).join('');
}

// Open modal
function openModal() {
  addModal.classList.add('active');
  ingredientSearch.value = '';
  document.getElementById('quantity').value = '1';
  document.getElementById('unit').value = '개';
  document.getElementById('category').value = 'vegetable';
  document.getElementById('expiryDate').value = getDefaultExpiryDate(7);

  // Reset storage selection
  storageGroup.querySelectorAll('.radio-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === 0);
  });

  ingredientSearch.focus();
}

// Close modal
function closeModal() {
  addModal.classList.remove('active');
}

// Handle add ingredient
async function handleAddIngredient(e) {
  e.preventDefault();

  const name = ingredientSearch.value.trim();
  if (!name) {
    alert('재료 이름을 입력해주세요.');
    return;
  }

  const quantity = parseInt(document.getElementById('quantity').value) || 1;
  const unit = document.getElementById('unit').value;
  const storage = document.querySelector('input[name="storage"]:checked').value;
  const category = document.getElementById('category').value;
  const expiryDate = document.getElementById('expiryDate').value;

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = '추가 중...';

  try {
    await addIngredient(currentUser.uid, {
      name,
      quantity,
      unit,
      storage,
      category,
      expiryDate
    });

    closeModal();
    showToast(`${name} 추가됨`);
  } catch (error) {
    console.error('Error adding ingredient:', error);
    alert('오류가 발생했습니다. 다시 시도해주세요.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '추가하기';
  }
}

// Render ingredients
function renderIngredients() {
  loadingState.classList.add('hidden');

  // Filter ingredients
  let filtered = ingredients;

  if (currentStorage !== 'all') {
    filtered = filtered.filter(item => item.storage === currentStorage);
  }

  if (currentCategory !== 'all') {
    filtered = filtered.filter(item => item.category === currentCategory);
  }

  // Show empty state if no ingredients
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    ingredientsContainer.innerHTML = '';
    return;
  }

  emptyState.classList.add('hidden');

  // Sort by expiry urgency
  filtered.sort((a, b) => {
    const dateA = a.expiryDate ? new Date(a.expiryDate) : new Date('2099-12-31');
    const dateB = b.expiryDate ? new Date(b.expiryDate) : new Date('2099-12-31');
    return dateA - dateB;
  });

  // Render cards
  ingredientsContainer.innerHTML = filtered.map(item => {
    const status = getExpiryStatus(item.expiryDate);
    const expiryText = formatExpiryText(item.expiryDate);
    const entryText = formatEntryDate(item.registeredAt);
    const categoryInfo = CATEGORIES.find(c => c.id === item.category) || { icon: '📦' };

    return `
      <div class="ingredient-card ${status}" data-id="${item.id}">
        <div class="ingredient-top">
          <div class="ingredient-info">
            <div class="ingredient-name">${categoryInfo.icon} ${item.name}</div>
            <div class="ingredient-meta">${item.quantity}${item.unit} · ${item.storage}</div>
            <div class="ingredient-date">입고: ${entryText}</div>
          </div>
          <span class="ingredient-expiry ${status}">${expiryText}</span>
        </div>
        <div class="ingredient-actions">
          <button class="ingredient-action" data-action="consume" data-id="${item.id}">
            ✓ 소진함
          </button>
          <button class="ingredient-action" data-action="discard" data-id="${item.id}">
            🗑 버림
          </button>
          <button class="ingredient-action primary" data-action="extend" data-id="${item.id}">
            📅 연장
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Add action listeners
  ingredientsContainer.querySelectorAll('.ingredient-action').forEach(btn => {
    btn.addEventListener('click', handleIngredientAction);
  });
}

// Handle ingredient actions
async function handleIngredientAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  const card = e.target.closest('.ingredient-card');
  const name = card.querySelector('.ingredient-name').textContent;

  try {
    switch (action) {
      case 'consume':
        await consumeIngredient(id);
        showToast(`${name} 소진됨`);
        break;
      case 'discard':
        if (confirm(`${name}을(를) 버리시겠습니까?`)) {
          await discardIngredient(id);
          showToast(`${name} 삭제됨`);
        }
        break;
      case 'extend':
        await extendExpiry(id, 7);
        showToast(`${name} 유통기한 7일 연장`);
        break;
    }
  } catch (error) {
    console.error('Error handling action:', error);
    alert('오류가 발생했습니다.');
  }
}

// Voice input
function startVoiceInput() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert('음성 인식이 지원되지 않는 브라우저입니다.');
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = 'ko-KR';
  recognition.continuous = false;
  recognition.interimResults = false;

  voiceBtn.classList.add('recording');

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    parseVoiceCommand(transcript);
    voiceBtn.classList.remove('recording');
  };

  recognition.onerror = () => {
    voiceBtn.classList.remove('recording');
    alert('음성 인식에 실패했습니다.');
  };

  recognition.onend = () => {
    voiceBtn.classList.remove('recording');
  };

  recognition.start();
}

// Parse voice command
function parseVoiceCommand(text) {
  // Pattern: "당근 3개 추가" or "감자 500g"
  const patterns = [
    /(.+?)\s*(\d+)\s*(개|g|kg|ml|L|팩|봉|묶음)/,
    /(.+?)\s*추가/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      ingredientSearch.value = match[1].trim();
      if (match[2]) {
        document.getElementById('quantity').value = match[2];
      }
      if (match[3]) {
        document.getElementById('unit').value = match[3];
      }
      return;
    }
  }

  // If no pattern matched, just use the text as name
  ingredientSearch.value = text.replace('추가', '').trim();
}

// Show toast message
function showToast(message) {
  // Remove existing toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  // Create toast
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  // Show toast
  setTimeout(() => toast.classList.add('show'), 10);

  // Hide toast
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

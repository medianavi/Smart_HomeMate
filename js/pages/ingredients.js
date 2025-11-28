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
const cameraBtn = document.getElementById('cameraBtn');
const addModal = document.getElementById('addModal');
const modalClose = document.getElementById('modalClose');
const cameraModal = document.getElementById('cameraModal');
const cameraModalClose = document.getElementById('cameraModalClose');
const addForm = document.getElementById('addIngredientForm');
const ingredientSearch = document.getElementById('ingredientSearch');
const quickAddGrid = document.getElementById('quickAddGrid');
const storageGroup = document.getElementById('storageGroup');
const voiceBtn = document.getElementById('voiceBtn');

// Camera Elements
const cameraPreview = document.getElementById('cameraPreview');
const cameraCanvas = document.getElementById('cameraCanvas');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const cameraControls = document.getElementById('cameraControls');
const analysisControls = document.getElementById('analysisControls');
const captureBtn = document.getElementById('captureBtn');
const cancelCameraBtn = document.getElementById('cancelCameraBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const retakeBtn = document.getElementById('retakeBtn');
const addAllBtn = document.getElementById('addAllBtn');
const analysisLoading = document.getElementById('analysisLoading');
const analysisResult = document.getElementById('analysisResult');
const analysisResultList = document.getElementById('analysisResultList');

// Camera State
let cameraStream = null;
let capturedImageData = null;
let analyzedIngredients = [];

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

  // Camera button
  cameraBtn.addEventListener('click', openCameraModal);

  // Modal close
  modalClose.addEventListener('click', closeModal);
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) closeModal();
  });

  // Camera modal close
  cameraModalClose.addEventListener('click', closeCameraModal);
  cameraModal.addEventListener('click', (e) => {
    if (e.target === cameraModal) closeCameraModal();
  });

  // Camera controls
  captureBtn.addEventListener('click', capturePhoto);
  cancelCameraBtn.addEventListener('click', closeCameraModal);
  analyzeBtn.addEventListener('click', analyzePhoto);
  retakeBtn.addEventListener('click', resetCamera);
  addAllBtn.addEventListener('click', addAllIngredients);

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

// ========== Camera & AI Analysis Functions ==========

// Open camera modal
async function openCameraModal() {
  cameraModal.classList.add('active');

  // Reset state
  cameraPreview.style.display = 'block';
  imagePreview.style.display = 'none';
  cameraControls.style.display = 'flex';
  analysisControls.style.display = 'none';
  analysisLoading.style.display = 'none';
  analysisResult.style.display = 'none';

  try {
    // Request camera access
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }, // Use back camera on mobile
      audio: false
    });

    cameraPreview.srcObject = cameraStream;
  } catch (error) {
    console.error('Camera access error:', error);
    alert('카메라에 접근할 수 없습니다. 권한을 확인해주세요.');
    closeCameraModal();
  }
}

// Close camera modal
function closeCameraModal() {
  // Stop camera stream
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  cameraModal.classList.remove('active');
  capturedImageData = null;
  analyzedIngredients = [];
}

// Capture photo
function capturePhoto() {
  const canvas = cameraCanvas;
  const video = cameraPreview;

  // Set canvas size to video size
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  // Draw video frame to canvas
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);

  // Convert to base64
  capturedImageData = canvas.toDataURL('image/jpeg', 0.8);

  // Show preview
  previewImage.src = capturedImageData;
  cameraPreview.style.display = 'none';
  imagePreview.style.display = 'block';

  // Stop camera
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  // Update UI
  cameraControls.style.display = 'none';
  analysisControls.style.display = 'block';
  retakeBtn.style.display = 'none';
  analyzeBtn.style.display = 'block';
  addAllBtn.style.display = 'none';
}

// Reset camera
async function resetCamera() {
  cameraPreview.style.display = 'block';
  imagePreview.style.display = 'none';
  cameraControls.style.display = 'flex';
  analysisControls.style.display = 'none';
  analysisResult.style.display = 'none';
  capturedImageData = null;
  analyzedIngredients = [];

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
    cameraPreview.srcObject = cameraStream;
  } catch (error) {
    console.error('Camera restart error:', error);
    alert('카메라를 다시 시작할 수 없습니다.');
    closeCameraModal();
  }
}

// Analyze photo with AI
async function analyzePhoto() {
  if (!capturedImageData) {
    alert('먼저 사진을 촬영해주세요.');
    return;
  }

  // Show loading
  analyzeBtn.style.display = 'none';
  retakeBtn.style.display = 'none';
  analysisLoading.style.display = 'block';

  try {
    const response = await fetch('/api/analyze-ingredients', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageData: capturedImageData
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'AI 분석 실패');
    }

    const result = await response.json();
    analyzedIngredients = result.ingredients || [];

    // Show results
    displayAnalysisResults(result);

  } catch (error) {
    console.error('Analysis error:', error);
    alert('AI 분석에 실패했습니다: ' + error.message);

    // Show retake button
    analysisLoading.style.display = 'none';
    retakeBtn.style.display = 'block';
  }
}

// Display analysis results
function displayAnalysisResults(result) {
  analysisLoading.style.display = 'none';
  analysisResult.style.display = 'block';
  retakeBtn.style.display = 'block';
  addAllBtn.style.display = 'block';

  if (!result.ingredients || result.ingredients.length === 0) {
    analysisResultList.innerHTML = `
      <p style="text-align: center; color: var(--text-secondary); padding: var(--spacing-lg);">
        식재료를 찾을 수 없습니다. 다시 촬영해보세요.
      </p>
    `;
    return;
  }

  // Show summary if available
  let html = '';
  if (result.summary) {
    html += `
      <div style="background: var(--primary-light); padding: var(--spacing-sm); border-radius: var(--radius-md); margin-bottom: var(--spacing-md);">
        <p style="font-size: var(--font-size-sm); color: var(--primary-dark);">
          💡 ${result.summary}
        </p>
      </div>
    `;
  }

  // Show ingredient list
  html += result.ingredients.map((item, index) => {
    const categoryIcon = {
      vegetable: '🥬',
      fruit: '🍎',
      meat: '🥩',
      seafood: '🐟',
      dairy: '🥛',
      grain: '🌾',
      sauce: '🧂',
      other: '📦'
    }[item.category] || '📦';

    const confidenceColor = {
      high: 'var(--fresh)',
      medium: 'var(--expiring)',
      low: 'var(--text-secondary)'
    }[item.confidence] || 'var(--text-secondary)';

    return `
      <div style="background: var(--white); border: 1px solid var(--gray-200); border-radius: var(--radius-md); padding: var(--spacing-sm); margin-bottom: var(--spacing-xs);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: var(--font-semibold);">
              ${categoryIcon} ${item.name}
            </div>
            <div style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-top: 2px;">
              ${item.quantity}${item.unit} · ${item.storage} · 유통기한 약 ${item.estimatedExpiry}일
            </div>
          </div>
          <div style="font-size: var(--font-size-xs); color: ${confidenceColor};">
            ${item.confidence === 'high' ? '✓' : item.confidence === 'medium' ? '~' : '?'}
          </div>
        </div>
      </div>
    `;
  }).join('');

  analysisResultList.innerHTML = html;
}

// Add all analyzed ingredients
async function addAllIngredients() {
  if (analyzedIngredients.length === 0) {
    alert('추가할 식재료가 없습니다.');
    return;
  }

  addAllBtn.disabled = true;
  addAllBtn.textContent = '추가 중...';

  try {
    let successCount = 0;

    for (const item of analyzedIngredients) {
      try {
        // Calculate expiry date
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + (item.estimatedExpiry || 7));

        await addIngredient(currentUser.uid, {
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          storage: item.storage,
          category: item.category,
          expiryDate: formatDateISO(expiryDate)
        });

        successCount++;
      } catch (error) {
        console.error(`Failed to add ${item.name}:`, error);
      }
    }

    closeCameraModal();
    showToast(`${successCount}개 식재료 추가됨`);

  } catch (error) {
    console.error('Error adding ingredients:', error);
    alert('식재료 추가 중 오류가 발생했습니다.');
  } finally {
    addAllBtn.disabled = false;
    addAllBtn.textContent = '✓ 전체 추가';
  }
}

// Products Page Logic - Smart Homemate
import { onAuthChange } from '../services/auth.service.js';
import {
  addProduct,
  subscribeToProducts,
  deleteProduct,
  repurchaseProduct,
  PRODUCT_CATEGORIES
} from '../services/product.service.js';
import {
  lookupBarcode,
  initBarcodeScanner,
  isValidBarcode,
  searchLocalBarcode
} from '../services/barcode.service.js';
import { formatEntryDate } from '../utils/date.js';

// State
let currentUser = null;
let products = [];
let currentCategory = 'all';
let scanner = null;
let unsubscribe = null;

// DOM Elements
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const productsContainer = document.getElementById('productsContainer');
const scanBtn = document.getElementById('scanBtn');
const addBtn = document.getElementById('addBtn');
const scannerModal = document.getElementById('scannerModal');
const scannerClose = document.getElementById('scannerClose');
const addModal = document.getElementById('addModal');
const addModalClose = document.getElementById('addModalClose');
const addForm = document.getElementById('addProductForm');
const manualInputLink = document.getElementById('manualInputLink');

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
  subscribeToData();
}

// Subscribe to real-time data
function subscribeToData() {
  if (unsubscribe) unsubscribe();

  unsubscribe = subscribeToProducts(currentUser.uid, (data) => {
    products = data;
    renderProducts();
  });
}

// Setup event listeners
function setupEventListeners() {
  // Scan button
  scanBtn.addEventListener('click', openScanner);

  // Add button
  addBtn.addEventListener('click', () => openAddModal());

  // Scanner modal close
  scannerClose.addEventListener('click', closeScanner);
  scannerModal.addEventListener('click', (e) => {
    if (e.target === scannerModal) closeScanner();
  });

  // Add modal close
  addModalClose.addEventListener('click', closeAddModal);
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) closeAddModal();
  });

  // Manual input link
  manualInputLink.addEventListener('click', () => {
    closeScanner();
    openAddModal();
  });

  // Form submit
  addForm.addEventListener('submit', handleAddProduct);

  // Category tabs
  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.category;
      renderProducts();
    });
  });
}

// Open scanner
async function openScanner() {
  scannerModal.classList.add('active');

  try {
    scanner = initBarcodeScanner(
      'reader',
      handleScanSuccess,
      handleScanError
    );

    await scanner.start();
  } catch (error) {
    console.error('Scanner start error:', error);
    alert('카메라를 시작할 수 없습니다. 권한을 확인해주세요.');
    closeScanner();
  }
}

// Close scanner
async function closeScanner() {
  if (scanner && scanner.isScanning()) {
    await scanner.stop();
  }
  scannerModal.classList.remove('active');
}

// Handle successful scan
async function handleScanSuccess(barcode) {
  console.log('Barcode scanned:', barcode);

  // Stop scanner
  await closeScanner();

  if (!isValidBarcode(barcode)) {
    alert('유효하지 않은 바코드입니다.');
    return;
  }

  // Show loading
  showToast('제품 정보를 찾는 중...');

  try {
    // Try local database first
    let productInfo = searchLocalBarcode(barcode);

    // If not found locally, try API
    if (!productInfo) {
      const apiResult = await lookupBarcode(barcode);

      if (apiResult.found) {
        productInfo = apiResult;
      } else {
        // Product not found
        if (confirm('제품을 찾을 수 없습니다. 직접 입력하시겠습니까?')) {
          openAddModal({ barcode });
        }
        return;
      }
    }

    // Auto-add product
    await addProduct(currentUser.uid, {
      barcode: barcode,
      name: productInfo.name,
      brand: productInfo.brand || '',
      category: productInfo.category || 'other',
      quantity: 1
    });

    showToast(`${productInfo.name} 추가됨`);
  } catch (error) {
    console.error('Barcode lookup error:', error);
    if (confirm('제품 정보를 가져오는데 실패했습니다. 직접 입력하시겠습니까?')) {
      openAddModal({ barcode });
    }
  }
}

// Handle scan error
function handleScanError(error) {
  console.error('Scanner error:', error);
}

// Open add modal
function openAddModal(prefill = {}) {
  addModal.classList.add('active');

  // Prefill form
  document.getElementById('barcode').value = prefill.barcode || '';
  document.getElementById('productName').value = prefill.name || '';
  document.getElementById('brand').value = prefill.brand || '';
  document.getElementById('quantity').value = '1';
  document.getElementById('category').value = prefill.category || 'bathroom';

  document.getElementById('productName').focus();
}

// Close add modal
function closeAddModal() {
  addModal.classList.remove('active');
  addForm.reset();
}

// Handle add product
async function handleAddProduct(e) {
  e.preventDefault();

  const barcode = document.getElementById('barcode').value.trim();
  const name = document.getElementById('productName').value.trim();
  const brand = document.getElementById('brand').value.trim();
  const quantity = parseInt(document.getElementById('quantity').value) || 1;
  const category = document.getElementById('category').value;

  if (!name) {
    alert('제품명을 입력해주세요.');
    return;
  }

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = '추가 중...';

  try {
    await addProduct(currentUser.uid, {
      barcode: barcode || null,
      name,
      brand,
      quantity,
      category
    });

    closeAddModal();
    showToast(`${name} 추가됨`);
  } catch (error) {
    console.error('Error adding product:', error);
    alert('추가에 실패했습니다.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '추가하기';
  }
}

// Render products
function renderProducts() {
  loadingState.classList.add('hidden');

  // Filter products
  let filtered = products;

  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category === currentCategory);
  }

  // Show empty state
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    productsContainer.innerHTML = '';
    return;
  }

  emptyState.classList.add('hidden');

  // Render cards
  productsContainer.innerHTML = filtered.map(product => {
    const categoryInfo = PRODUCT_CATEGORIES.find(c => c.id === product.category) || { icon: '📦' };

    // Calculate stock level (placeholder - real calculation in Phase 3.9)
    const stockLevel = 100; // Default full
    const stockClass = stockLevel < 30 ? 'empty' : stockLevel < 60 ? 'low' : '';

    // Calculate repurchase info
    let repurchaseText = '';
    let repurchaseClass = '';

    if (product.nextPurchaseDate) {
      const today = new Date();
      const nextDate = new Date(product.nextPurchaseDate);
      const daysUntil = Math.ceil((nextDate - today) / (1000 * 60 * 60 * 24));

      if (daysUntil < 0) {
        repurchaseText = `재구매 시기 ${Math.abs(daysUntil)}일 지남`;
        repurchaseClass = 'urgent';
      } else if (daysUntil === 0) {
        repurchaseText = '오늘 재구매 예정';
        repurchaseClass = 'urgent';
      } else if (daysUntil <= 3) {
        repurchaseText = `재구매 D-${daysUntil}`;
        repurchaseClass = 'urgent';
      } else {
        repurchaseText = `다음 구매: ${daysUntil}일 후`;
      }
    }

    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-top">
          <div class="product-info">
            <div class="product-name">${categoryInfo.icon} ${product.name}</div>
            ${product.brand ? `<div class="product-brand">${product.brand}</div>` : ''}
            <div class="product-quantity">${product.quantity}개</div>
            <div class="product-date">입고: ${formatEntryDate(product.registeredAt)}</div>
          </div>
        </div>
        <div class="stock-gauge">
          <div class="stock-gauge-fill ${stockClass}" style="width: ${stockLevel}%"></div>
        </div>
        ${repurchaseText ? `<div class="repurchase-info ${repurchaseClass}">${repurchaseText}</div>` : ''}
        <div class="product-actions">
          <button class="product-action primary" data-action="repurchase" data-id="${product.id}">
            🛒 재구매
          </button>
          <button class="product-action" data-action="delete" data-id="${product.id}">
            🗑 삭제
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Add action listeners
  productsContainer.querySelectorAll('.product-action').forEach(btn => {
    btn.addEventListener('click', handleProductAction);
  });
}

// Handle product actions
async function handleProductAction(e) {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  const product = products.find(p => p.id === id);

  if (!product) return;

  try {
    switch (action) {
      case 'repurchase':
        await repurchaseProduct(currentUser.uid, product);
        showToast(`${product.name} 재구매 등록됨`);
        break;

      case 'delete':
        if (confirm(`${product.name}을(를) 삭제하시겠습니까?`)) {
          await deleteProduct(id);
          showToast(`${product.name} 삭제됨`);
        }
        break;
    }
  } catch (error) {
    console.error('Error handling action:', error);
    alert('오류가 발생했습니다.');
  }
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
  }, 2000);
}

// Settings Page Logic - Smart Homemate
import { onAuthChange, signOutUser, getUserProfile } from '../services/auth.service.js';
import { db, doc, updateDoc, collection, getDocs, deleteDoc } from '../config/firebase-config.js';
import {
  requestNotificationPermission,
  getNotificationPermission,
  isNotificationSupported
} from '../utils/notifications.js';

// State
let currentUser = null;
let userProfile = null;

// DOM Elements
const userName = document.getElementById('userName');
const userEmail = document.getElementById('userEmail');
const notificationEnabled = document.getElementById('notificationEnabled');
const expiryAlerts = document.getElementById('expiryAlerts');
const repurchaseAlerts = document.getElementById('repurchaseAlerts');
const enableNotificationsBtn = document.getElementById('enableNotificationsBtn');
const childAge = document.getElementById('childAge');
const allergyCheckboxes = document.querySelectorAll('.allergy-checkbox');
const spicyPreference = document.getElementById('spicyPreference');
const saveChildInfoBtn = document.getElementById('saveChildInfoBtn');
const logoutBtn = document.getElementById('logoutBtn');
const resetDataBtn = document.getElementById('resetDataBtn');

// Initialize
onAuthChange(async (user) => {
  if (user) {
    currentUser = user;
    await loadUserData();
    setupEventListeners();
  } else {
    window.location.href = '/login.html';
  }
});

// Load user data
async function loadUserData() {
  try {
    // Display user email
    userEmail.textContent = currentUser.email;
    userName.textContent = currentUser.email.split('@')[0];

    // Load user profile
    userProfile = await getUserProfile(currentUser.uid);

    if (userProfile) {
      // Load notification settings
      const settings = userProfile.settings || {};
      notificationEnabled.checked = settings.notificationEnabled !== false;
      expiryAlerts.checked = settings.expiryAlerts !== false;
      repurchaseAlerts.checked = settings.repurchaseAlerts !== false;

      // Load child info
      const childInfo = userProfile.childInfo || {};
      if (childInfo.age) {
        childAge.value = childInfo.age;
      }

      if (childInfo.allergies) {
        allergyCheckboxes.forEach(checkbox => {
          if (childInfo.allergies.includes(checkbox.value)) {
            checkbox.checked = true;
          }
        });
      }

      if (childInfo.preferences?.spicy !== undefined) {
        spicyPreference.checked = childInfo.preferences.spicy;
      }
    }

    // Check notification permission
    if (isNotificationSupported()) {
      const permission = getNotificationPermission();
      if (permission !== 'granted') {
        enableNotificationsBtn.style.display = 'block';
      }
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Notification toggles
  notificationEnabled.addEventListener('change', saveNotificationSettings);
  expiryAlerts.addEventListener('change', saveNotificationSettings);
  repurchaseAlerts.addEventListener('change', saveNotificationSettings);

  // Enable notifications button
  enableNotificationsBtn.addEventListener('click', async () => {
    try {
      await requestNotificationPermission();
      enableNotificationsBtn.style.display = 'none';
      showToast('알림이 활성화되었습니다');
    } catch (error) {
      alert(error.message);
    }
  });

  // Save child info
  saveChildInfoBtn.addEventListener('click', saveChildInfo);

  // Logout
  logoutBtn.addEventListener('click', handleLogout);

  // Reset data
  resetDataBtn.addEventListener('click', handleResetData);
}

// Save notification settings
async function saveNotificationSettings() {
  try {
    await updateDoc(doc(db, 'users', currentUser.uid), {
      'settings.notificationEnabled': notificationEnabled.checked,
      'settings.expiryAlerts': expiryAlerts.checked,
      'settings.repurchaseAlerts': repurchaseAlerts.checked
    });

    showToast('설정이 저장되었습니다');
  } catch (error) {
    console.error('Error saving settings:', error);
    alert('설정 저장에 실패했습니다');
  }
}

// Save child info
async function saveChildInfo() {
  try {
    const age = parseInt(childAge.value) || null;

    const allergies = Array.from(allergyCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value);

    const childInfo = {
      age,
      allergies,
      preferences: {
        spicy: spicyPreference.checked
      }
    };

    saveChildInfoBtn.disabled = true;
    saveChildInfoBtn.textContent = '저장 중...';

    await updateDoc(doc(db, 'users', currentUser.uid), {
      childInfo
    });

    showToast('아이 정보가 저장되었습니다');
  } catch (error) {
    console.error('Error saving child info:', error);
    alert('저장에 실패했습니다');
  } finally {
    saveChildInfoBtn.disabled = false;
    saveChildInfoBtn.textContent = '저장하기';
  }
}

// Handle logout
async function handleLogout() {
  try {
    await signOutUser();
    window.location.href = '/login.html';
  } catch (error) {
    console.error('Error logging out:', error);
    alert('로그아웃에 실패했습니다');
  }
}

// Handle reset data
async function handleResetData() {
  const confirmText = prompt(
    '정말로 모든 데이터를 삭제하시겠습니까?\n계속하려면 "삭제"를 입력하세요.'
  );

  if (confirmText !== '삭제') return;

  try {
    resetDataBtn.disabled = true;
    resetDataBtn.textContent = '삭제 중...';

    // Delete all ingredients
    const ingredientsSnapshot = await getDocs(
      collection(db, 'ingredients')
    );

    const deletePromises = [];

    ingredientsSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.userId === currentUser.uid) {
        deletePromises.push(deleteDoc(doc.ref));
      }
    });

    // Delete all products
    const productsSnapshot = await getDocs(
      collection(db, 'products')
    );

    productsSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.userId === currentUser.uid) {
        deletePromises.push(deleteDoc(doc.ref));
      }
    });

    // Delete all shopping lists
    const listsSnapshot = await getDocs(
      collection(db, 'shoppingLists')
    );

    listsSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.userId === currentUser.uid) {
        deletePromises.push(deleteDoc(doc.ref));
      }
    });

    await Promise.all(deletePromises);

    alert('모든 데이터가 삭제되었습니다');
    window.location.href = '/index.html';
  } catch (error) {
    console.error('Error resetting data:', error);
    alert('데이터 삭제에 실패했습니다');
  } finally {
    resetDataBtn.disabled = false;
    resetDataBtn.textContent = '초기화';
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

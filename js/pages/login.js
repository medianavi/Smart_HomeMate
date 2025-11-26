// Login Page Logic - Smart Homemate
import { signIn, signInWithGoogle, onAuthChange } from '../services/auth.service.js';
import { setUser } from '../utils/state.js';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitBtn = document.getElementById('submitBtn');
const googleLoginBtn = document.getElementById('googleLoginBtn');
const errorMessage = document.getElementById('errorMessage');

// Check if already logged in
onAuthChange((user) => {
  if (user) {
    // Already logged in, redirect to home
    window.location.href = '/index.html';
  }
});

// Form submission
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  // Disable submit button
  submitBtn.disabled = true;
  submitBtn.textContent = '로그인 중...';
  hideError();

  try {
    const userCredential = await signIn(email, password);
    setUser(userCredential.user);

    // Redirect to home
    window.location.href = '/index.html';
  } catch (error) {
    showError(error.message);
    submitBtn.disabled = false;
    submitBtn.textContent = '로그인';
  }
});

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add('show');
}

// Hide error message
function hideError() {
  errorMessage.classList.remove('show');
}

// Google Login
googleLoginBtn.addEventListener('click', async () => {
  googleLoginBtn.disabled = true;
  googleLoginBtn.textContent = '로그인 중...';
  hideError();

  try {
    const userCredential = await signInWithGoogle();
    setUser(userCredential.user);

    // Redirect to home
    window.location.href = '/index.html';
  } catch (error) {
    console.error('Google login error:', error);
    if (error.code === 'auth/popup-closed-by-user') {
      showError('로그인이 취소되었습니다.');
    } else {
      showError(error.message);
    }
    googleLoginBtn.disabled = false;
    googleLoginBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
        <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
        <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
        <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z"/>
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
      </svg>
      Google로 로그인
    `;
  }
});

// Clear error on input
emailInput.addEventListener('input', hideError);
passwordInput.addEventListener('input', hideError);

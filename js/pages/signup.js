// Signup Page Logic - Smart Homemate
import { signUp, onAuthChange } from '../services/auth.service.js';
import { setUser } from '../utils/state.js';

// DOM Elements
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const submitBtn = document.getElementById('submitBtn');
const errorMessage = document.getElementById('errorMessage');

// Check if already logged in
onAuthChange((user) => {
  if (user) {
    // Already logged in, redirect to home
    window.location.href = '/index.html';
  }
});

// Form submission
signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  // Validate password match
  if (password !== confirmPassword) {
    showError('비밀번호가 일치하지 않습니다.');
    return;
  }

  // Validate password length
  if (password.length < 6) {
    showError('비밀번호는 6자 이상이어야 합니다.');
    return;
  }

  // Disable submit button
  submitBtn.disabled = true;
  submitBtn.textContent = '가입 중...';
  hideError();

  try {
    const userCredential = await signUp(email, password);
    setUser(userCredential.user);

    // Redirect to home
    window.location.href = '/index.html';
  } catch (error) {
    showError(error.message);
    submitBtn.disabled = false;
    submitBtn.textContent = '가입하기';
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

// Clear error on input
emailInput.addEventListener('input', hideError);
passwordInput.addEventListener('input', hideError);
confirmPasswordInput.addEventListener('input', hideError);

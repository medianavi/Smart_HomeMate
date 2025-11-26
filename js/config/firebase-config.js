// Firebase Configuration - Smart Homemate
// Firebase SDK CDN imports
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getAnalytics, logEvent } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAcnF26b9SHPdBB5zCpO5wAo-6wM6WMSIE",
  authDomain: "smart-homemate.firebaseapp.com",
  projectId: "smart-homemate",
  storageBucket: "smart-homemate.firebasestorage.app",
  messagingSenderId: "277665648658",
  appId: "1:277665648658:web:ad240db3a72d91ff7948cb",
  measurementId: "G-1DXE4PS1BH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Analytics (optional - comment out if not needed)
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.log('Analytics not available');
}

// Export instances and functions
export {
  app,
  auth,
  db,
  analytics,
  // Auth functions
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  // Firestore functions
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  // Analytics
  logEvent
};

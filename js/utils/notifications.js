// Notification Utility - Smart Homemate
import { db, doc, updateDoc } from '../config/firebase-config.js';

/**
 * Check if notifications are supported
 * @returns {boolean}
 */
export function isNotificationSupported() {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * Get current notification permission status
 * @returns {NotificationPermission}
 */
export function getNotificationPermission() {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

/**
 * Request notification permission
 * @returns {Promise<NotificationPermission>}
 */
export async function requestNotificationPermission() {
  if (!isNotificationSupported()) {
    throw new Error('이 브라우저는 알림을 지원하지 않습니다.');
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission === 'denied') {
    throw new Error('알림 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해주세요.');
  }

  const permission = await Notification.requestPermission();
  return permission;
}

/**
 * Register FCM token for the user
 * @param {string} userId - User ID
 * @param {Object} messaging - Firebase Messaging instance
 * @returns {Promise<string>} - FCM token
 */
export async function registerFCMToken(userId, messaging) {
  try {
    // Request permission first
    const permission = await requestNotificationPermission();

    if (permission !== 'granted') {
      throw new Error('알림 권한이 필요합니다.');
    }

    // Get FCM token
    const token = await messaging.getToken({
      vapidKey: 'YOUR_VAPID_KEY' // TODO: Replace with actual VAPID key from Firebase Console
    });

    if (!token) {
      throw new Error('FCM 토큰을 가져올 수 없습니다.');
    }

    // Save token to Firestore
    await updateDoc(doc(db, 'users', userId), {
      fcmToken: token,
      fcmTokenUpdatedAt: new Date()
    });

    console.log('FCM token registered:', token);
    return token;
  } catch (error) {
    console.error('Error registering FCM token:', error);
    throw error;
  }
}

/**
 * Show local notification
 * @param {string} title
 * @param {Object} options
 */
export function showLocalNotification(title, options = {}) {
  if (!isNotificationSupported()) {
    console.warn('Notifications not supported');
    return;
  }

  if (Notification.permission !== 'granted') {
    console.warn('Notification permission not granted');
    return;
  }

  const notification = new Notification(title, {
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    ...options
  });

  notification.onclick = () => {
    window.focus();
    notification.close();

    if (options.url) {
      window.location.href = options.url;
    }
  };

  return notification;
}

/**
 * Schedule local notification (using setTimeout)
 * @param {string} title
 * @param {Object} options
 * @param {number} delayMs - Delay in milliseconds
 */
export function scheduleLocalNotification(title, options, delayMs) {
  return setTimeout(() => {
    showLocalNotification(title, options);
  }, delayMs);
}

/**
 * Check and show expiry notifications for ingredients
 * @param {Array} ingredients
 */
export function checkExpiryNotifications(ingredients) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  ingredients.forEach((ingredient) => {
    if (!ingredient.expiryDate) return;

    const expiryDate = new Date(ingredient.expiryDate);
    expiryDate.setHours(0, 0, 0, 0);

    const daysUntil = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    let shouldNotify = false;
    let title = '';
    let body = '';

    if (daysUntil < 0) {
      shouldNotify = true;
      title = '🚨 유통기한 지남';
      body = `${ingredient.name}의 유통기한이 ${Math.abs(daysUntil)}일 지났습니다`;
    } else if (daysUntil === 0) {
      shouldNotify = true;
      title = '⚠️ 오늘 유통기한';
      body = `${ingredient.name}의 유통기한이 오늘까지입니다`;
    } else if (daysUntil === 1) {
      shouldNotify = true;
      title = '📅 내일 유통기한';
      body = `${ingredient.name}의 유통기한이 내일까지입니다`;
    } else if (daysUntil === 3) {
      shouldNotify = true;
      title = '📅 유통기한 임박';
      body = `${ingredient.name}의 유통기한이 3일 남았습니다`;
    }

    if (shouldNotify) {
      showLocalNotification(title, {
        body,
        tag: `expiry-${ingredient.id}`,
        url: '/ingredients.html'
      });
    }
  });
}

/**
 * Unregister FCM token
 * @param {string} userId
 * @param {Object} messaging
 */
export async function unregisterFCMToken(userId, messaging) {
  try {
    await messaging.deleteToken();

    await updateDoc(doc(db, 'users', userId), {
      fcmToken: null,
      fcmTokenUpdatedAt: new Date()
    });

    console.log('FCM token unregistered');
  } catch (error) {
    console.error('Error unregistering FCM token:', error);
    throw error;
  }
}

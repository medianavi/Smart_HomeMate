// Firebase Cloud Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Firebase configuration
firebase.initializeApp({
  apiKey: "AIzaSyAcnF26b9SHPdBB5zCpO5wAo-6wM6WMSIE",
  authDomain: "smart-homemate.firebaseapp.com",
  projectId: "smart-homemate",
  storageBucket: "smart-homemate.firebasestorage.app",
  messagingSenderId: "277665648658",
  appId: "1:277665648658:web:ad240db3a72d91ff7948cb",
  measurementId: "G-1DXE4PS1BH"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Received background message:', payload);

  const notificationTitle = payload.notification?.title || 'Smart Homemate';
  const notificationOptions = {
    body: payload.notification?.body || '새로운 알림이 있습니다',
    icon: payload.notification?.icon || '/icons/icon-192.png',
    badge: payload.notification?.badge || '/icons/icon-192.png',
    data: payload.data,
    tag: payload.data?.type || 'default',
    requireInteraction: false,
    vibrate: [200, 100, 200]
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);

  event.notification.close();

  const urlToOpen = event.notification.data?.url || '/index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Check if already opened
        for (const client of clientList) {
          if (client.url === urlToOpen && 'focus' in client) {
            return client.focus();
          }
        }

        // Open new window
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

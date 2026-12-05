// Service Worker for HunterTrades Journal Push Notifications
// Place this file in frontend/public/sw.js

const CACHE_NAME = 'huntertrades-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/main.jsx',
  '/src/App.jsx',
  '/favicon.ico'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Push event - show notification
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};

  const title = data.title || 'HunterTrades Alert';
  const options = {
    body: data.body || 'New notification from HunterTrades',
    icon: data.icon || '/favicon.ico',
    badge: data.badge || '/favicon.ico',
    tag: data.tag || 'ht-notification',
    url: data.url || '/',
    data: {
      url: data.url || '/',
      type: data.type || 'alert'
    },
    actions: [
      {
        action: 'view',
        title: 'View Details'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    requireInteraction: false,
    silent: data.silent || false
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  const action = event.action;
  const notification = event.notification;

  event.waitUntil(
    clients.openWindow(notification.data.url)
  ).then(() => {
    notification.close();
  });
});

// Push subscription handling
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    fetch('/api/push/renew', {
      method: 'POST',
      body: event.oldSubscription.toJSON()
    }).then((response) => {
      if (response.ok) {
        return response.json().then((subscription) => {
          return self.registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_WEB_PUSH_PUBLIC_KEY || '')
          });
        });
      }
    }).catch((error) => {
      console.error('Push subscription renewal failed:', error);
    })
  );
});

// Utility function for VAPID key conversion
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Background sync for offline journal entries
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-journal') {
    event.waitUntil(syncPendingJournals());
  }
});

async function syncPendingJournals() {
  const pending = await localforage.getItem('pending-journals') || [];
  const token = localStorage.getItem('ht_token');

  if (pending.length === 0 || !token) return;

  for (const journal of pending) {
    try {
      await fetch('/api/journals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(journal)
      });
    } catch (e) {
      console.error('Sync failed:', e);
    }
  }

  await localforage.removeItem('pending-journals');
}
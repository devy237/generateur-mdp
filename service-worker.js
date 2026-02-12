// Service Worker pour le Générateur de MDP
// Offline-first avec cache intelligent

const CACHE_NAME = 'password-generator-v2.0';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './favicon.ico',
  './images/logo.svg'
];

// Installation
self.addEventListener('install', event => {
  console.log('📦 Installation du Service Worker...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Mise en cache des ressources principales');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        console.log('✨ Skip waiting');
        return self.skipWaiting();
      })
  );
});

// Activation
self.addEventListener('activate', event => {
  console.log('🚀 Activation du Service Worker');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log(`🗑️  Suppression de l'ancien cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Claiming clients');
      return self.clients.claim();
    })
  );
});

// Stratégie de cache: Cache First, puis réseau
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Ignorer les requêtes non-GET et les requêtes externes
  if (request.method !== 'GET' || !url.origin.startsWith(self.location.origin)) {
    return;
  }
  
  // Pour les pages HTML, utiliser Network First
  if (request.headers.get('Accept').includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Mettre à jour le cache
          const responseClone = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, responseClone));
          return response;
        })
        .catch(() => {
          return caches.match(request)
            .then(cachedResponse => cachedResponse || caches.match('./index.html'));
        })
    );
    return;
  }
  
  // Pour les autres ressources, utiliser Cache First
  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        if (cachedResponse) {
          // Mettre à jour le cache en arrière-plan
          event.waitUntil(
            fetch(request)
              .then(response => {
                caches.open(CACHE_NAME)
                  .then(cache => cache.put(request, response));
              })
          );
          return cachedResponse;
        }
        
        // Si pas dans le cache, aller sur le réseau
        return fetch(request)
          .then(response => {
            // Vérifier si la réponse est valide
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Mettre en cache la nouvelle ressource
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(request, responseToCache);
              });
            
            return response;
          })
          .catch(error => {
            console.error('❌ Fetch failed:', error);
            // Pour les CSS/JS, retourner une réponse par défaut
            if (request.url.endsWith('.css')) {
              return new Response(
                'body { background: #0a0a0f; color: white; font-family: sans-serif; padding: 20px; }',
                { headers: { 'Content-Type': 'text/css' } }
              );
            }
            if (request.url.endsWith('.js')) {
              return new Response(
                'console.log("Application en mode hors ligne");',
                { headers: { 'Content-Type': 'application/javascript' } }
              );
            }
          });
      })
  );
});

// Gestion des messages
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

// Synchronisation en arrière-plan
self.addEventListener('sync', event => {
  if (event.tag === 'update-cache') {
    event.waitUntil(updateCache());
  }
});

async function updateCache() {
  const cache = await caches.open(CACHE_NAME);
  const requests = await cache.keys();
  
  for (const request of requests) {
    try {
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response);
      }
    } catch (err) {
      console.warn(`⚠️ Impossible de mettre à jour: ${request.url}`);
    }
  }
}

// Gestion des notifications push
self.addEventListener('push', event => {
  const options = {
    body: event.data?.text() || 'Nouvelle notification',
    icon: './icon-192.png',
    badge: './icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'password-generator-notification'
  };
  
  event.waitUntil(
    self.registration.showNotification('Générateur de MDP', options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then(clientList => {
        for (const client of clientList) {
          if (client.url === '/' && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
  );
});

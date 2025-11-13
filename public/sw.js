// A simple service worker for caching the application shell.

const CACHE_NAME = 'magic-manuscript-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  // Note: The main JS and CSS bundles are dynamically named by Vite in a real build.
  // For this environment, we cache the main entry points.
  '/index.tsx', 
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Scheherazade+New:wght@400;700&family=Tajawal:wght@400;700&family=Cairo:wght@400;700&family=Cinzel+Decorative:wght@400;700&family=Uncial+Antiqua&family=Lora:ital,wght@0,400;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Noto+Sans+JP:wght@400;700&display=swap',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  'https://storage.googleapis.com/vimeo-test/music.mp3'
];

self.addEventListener('install', event => {
  // Perform install steps
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request because it's a stream and can only be consumed once.
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          response => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              if (response.type === 'opaque' || response.url.startsWith('https://fonts.gstatic.com')) {
                 // Allow opaque responses (e.g., for cross-origin font files)
                 return response;
              }
              return response;
            }

            // Clone the response because it's also a stream
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
    );
});

// Clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

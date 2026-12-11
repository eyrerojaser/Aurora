// Las notificaciones push viven en este mismo service worker (antes eran dos y se pisaban)
importScripts('/sw-push.js');

const CACHE_NAME = 'aurora-pwa-v2.64.0';
const urlsToCache = [
  '/app',
  '/index.html',
  '/style.css',
  '/script.js',
  '/manifest.json',
  '/icon-192.png?v=2',
  '/icon-512.png?v=2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== 'aurora-aviso') {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // las grabaciones de voz se guardan aparte (en el teléfono), no en esta caché
  if (new URL(event.request.url).pathname.startsWith('/api/voz')) return;
  // la música va directo (el navegador pide pedacitos con Range y eso no se guarda en caché)
  if (new URL(event.request.url).pathname.startsWith('/api/musica') || event.request.headers.has('range')) return;
  
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // solo se guarda lo que llegó bien (nunca una página de error a medias)
        if (response.ok && response.type === 'basic') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

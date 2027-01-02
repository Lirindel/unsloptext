const CACHE_NAME = 'unsloptext-v1.4.1-r2';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './og-image.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Share Target launches (?text=) must reach the page itself, so they are served from the app shell.
  const isNavigation = event.request.mode === 'navigate';
  event.respondWith(
    caches.match(isNavigation ? './index.html' : event.request, { ignoreSearch: isNavigation })
      .then((cached) => cached || fetch(event.request))
  );
});

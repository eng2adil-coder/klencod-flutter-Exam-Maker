const CACHE_NAME = 'exammaker-v16';
const ASSETS = [
  './',
  './index.html',
  './css/fonts-offline.css',
  './css/style.css',
  './fonts/NotoKufiArabic-Regular.ttf',
  './fonts/NotoKufiArabic-Bold.ttf',
  './fonts/NotoNaskhArabic-Regular.ttf',
  './fonts/NotoNaskhArabic-Bold.ttf',
  './fonts/NotoSansArabic-Regular.ttf',
  './fonts/NotoSansArabic-Bold.ttf',
  './js/symbols.js',
  './js/geometry.js',
  './js/templates.js',
  './js/storage.js',
  './js/renderer.js',
  './js/app.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => cached))
  );
});

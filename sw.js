const CACHE_NAME = 'scoreline-pro-v1';
const OFFLINE_URLS = ['/', '/index.html', '/css/style.css', '/css/responsive.css', '/js/feed-utils.js', '/js/script.js', '/js/homepage.js', '/js/football.js', '/js/cricket.js', '/js/news.js', '/404.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_URLS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((cached) => cached || caches.match('/404.html')))
  );
});

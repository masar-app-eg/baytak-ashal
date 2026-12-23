// بيتك أسهل — service worker (مصر / السعودية / العراق)
// Bump CACHE_VERSION whenever the store pages change, so installed
// apps drop the old cache on their next visit.
const CACHE_VERSION = 'baytak-ashal-v1-2026-12-23';
const CORE_ASSETS = [
  './',
  './index.html',
  './sa.html',
  './iq.html',
  './manifest.json',
  './manifest-sa.json',
  './manifest-iq.json',
  './icons/icon-eg-192.png',
  './icons/icon-eg-512.png',
  './icons/icon-eg-maskable-192.png',
  './icons/icon-eg-maskable-512.png',
  './icons/icon-sa-192.png',
  './icons/icon-sa-512.png',
  './icons/icon-sa-maskable-192.png',
  './icons/icon-sa-maskable-512.png',
  './icons/icon-iq-192.png',
  './icons/icon-iq-512.png',
  './icons/icon-iq-maskable-192.png',
  './icons/icon-iq-maskable-512.png',
  './icons/apple-touch-icon-eg.png',
  './icons/apple-touch-icon-sa.png',
  './icons/apple-touch-icon-iq.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only handle our own origin; fonts, Taager images, WhatsApp etc. pass through.
  if (url.origin !== self.location.origin) return;

  // Pages: network-first so customers always see fresh products/prices,
  // falling back to the cached page when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true })
          .then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Same-origin static assets (icons, product images, videos):
  // stale-while-revalidate — instant from cache, refreshed in background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

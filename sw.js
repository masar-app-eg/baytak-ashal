// بيتك أسهل — root service worker kill switch.
// The old root SW had scope "./" covering eg/ sa/ iq/, so Chrome treated
// the three stores as one app (installing Iraq showed Egypt/Saudi).
// This version deletes only the legacy root caches, unregisters itself,
// and reloads controlled clients so each store folder's own SW takes over.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => /^baytak-ashal-v\d/.test(key))
          .map((key) => caches.delete(key))
      );
    } catch (e) { /* ignore */ }
    try {
      await self.registration.unregister();
    } catch (e) { /* ignore */ }
    try {
      const clients = await self.clients.matchAll({ type: 'window' });
      await Promise.all(clients.map((client) => client.navigate(client.url).catch(() => {})));
    } catch (e) { /* ignore */ }
  })());
});

// No fetch handler: all requests go straight to the network.

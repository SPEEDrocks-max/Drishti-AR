/* global workbox */
// Workbox CDN import
importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js');

if (self.workbox) {
  const { routing, strategies, expiration, cacheableResponse } = workbox;

  // Cache JS/CSS at runtime with StaleWhileRevalidate
  routing.registerRoute(
    ({ request }) => request.destination === 'script' || request.destination === 'style',
    new strategies.StaleWhileRevalidate({
      cacheName: 'assets-static',
      plugins: [
        new expiration.ExpirationPlugin({ maxEntries: 100, purgeOnQuotaError: true }),
      ],
    })
  );

  // Cache small thumbnails and manifest JSON
  routing.registerRoute(
    ({ url, request }) => (
      (request.destination === 'image' && /thumbnail|thumb|\.webp$|\.jpg$|\.jpeg$/.test(url.pathname)) ||
      url.pathname.endsWith('/integrations/models/manifest.json')
    ),
    new strategies.CacheFirst({
      cacheName: 'thumbnails-and-manifest',
      plugins: [
        new cacheableResponse.CacheableResponsePlugin({ statuses: [0, 200] }),
        new expiration.ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 7 * 24 * 60 * 60 }),
      ],
    })
  );

  // Cache model files on demand (GLB/GLTF/OBJ) with a L1 cache
  routing.registerRoute(
    ({ url }) => /\.(glb|gltf|obj)$/i.test(url.pathname),
    new strategies.CacheFirst({
      cacheName: 'models-l1',
      plugins: [
        new cacheableResponse.CacheableResponsePlugin({ statuses: [0, 200] }),
        new expiration.ExpirationPlugin({ maxEntries: 30, purgeOnQuotaError: true }),
      ],
    })
  );
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  self.clients.claim();
});



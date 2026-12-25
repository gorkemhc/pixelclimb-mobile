// sw.js — Pixel Climb Mobile v2.9.1 Network-First Offline Cache (GHC Studio)
const CACHE_NAME = 'pixel-climb-mobile-v2.9.1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=2.9.1',
  './css/responsive.css?v=2.9.1',
  './js/config.js?v=2.9.1',
  './js/cosmetics.js?v=2.9.1',
  './js/storage.js?v=2.9.1',
  './js/icons.js?v=2.9.1',
  './js/audio.js?v=2.9.1',
  './js/particles.js?v=2.9.1',
  './js/platforms.js?v=2.9.1',
  './js/collectibles.js?v=2.9.1',
  './js/enemies.js?v=2.9.1',
  './js/world.js?v=2.9.1',
  './js/player.js?v=2.9.1',
  './js/shop.js?v=2.9.1',
  './js/game.js?v=2.9.1',
  './js/main.js?v=2.9.1',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

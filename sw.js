// sw.js — Pixel Climb Mobile v2.0 Offline Cache (GHC Studio)
const CACHE_NAME = 'pixel-climb-mobile-v2.1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=2.0',
  './css/responsive.css?v=2.0',
  './js/config.js?v=2.0',
  './js/cosmetics.js?v=2.0',
  './js/storage.js?v=2.0',
  './js/icons.js?v=2.0',
  './js/audio.js?v=2.0',
  './js/particles.js?v=2.0',
  './js/platforms.js?v=2.0',
  './js/collectibles.js?v=2.0',
  './js/enemies.js?v=2.0',
  './js/world.js?v=2.0',
  './js/player.js?v=2.0',
  './js/shop.js?v=2.0',
  './js/game.js?v=2.0',
  './js/main.js?v=2.0',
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
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});

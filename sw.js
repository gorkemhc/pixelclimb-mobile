// sw.js — Pixel Climb Mobile Çevrimdışı Önbelleği
const CACHE_NAME = 'pixel-climb-mobile-v1.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './css/style.css?v=1.0',
  './css/responsive.css?v=1.0',
  './js/config.js?v=1.0',
  './js/cosmetics.js?v=1.0',
  './js/storage.js?v=1.0',
  './js/audio.js?v=1.0',
  './js/icons.js?v=1.0',
  './js/particles.js?v=1.0',
  './js/shop.js?v=1.0',
  './js/collectibles.js?v=1.0',
  './js/platforms.js?v=1.0',
  './js/enemies.js?v=1.0',
  './js/player.js?v=1.0',
  './js/world.js?v=1.0',
  './js/game.js?v=1.0',
  './js/main.js?v=1.0'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

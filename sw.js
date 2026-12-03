// Caches everything the inspection needs, so it keeps working without a connection once it has loaded once.
const CACHE = 'pole-inspection-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './assets/tree.glb', './assets/bush.glb', './assets/grass.glb', './assets/poles.glb',
  './assets/ground_diff.webp', './assets/ground_nor.webp', './assets/ground_arm.webp',
  './assets/rock_diff.webp', './assets/rock_nor.webp', './assets/rock_rough.webp',
  './assets/intro_0.mp3', './assets/intro_1.mp3', './assets/intro_2.mp3', './assets/intro_3.mp3', './assets/intro_4.mp3', './assets/intro_5.mp3', './assets/intro_vr_2.mp3', './assets/intro_vr_3.mp3'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});

// Offline support. The page itself is always fetched fresh when there is a connection,
// so a headset never gets stuck on an old version; the saved copy is only used offline.
const CACHE = 'pole-inspection-v15';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './assets/tree.glb', './assets/bush.glb', './assets/grass.glb', './assets/poles.glb',
  './assets/litter_diff.webp', './assets/litter_nor.webp', './assets/litter_rough.webp', './assets/dirt_diff.webp', './assets/dirt_nor.webp', './assets/dirt_rough.webp',
  './assets/rock_diff.webp', './assets/rock_nor.webp', './assets/rock_rough.webp',
  './assets/intro_0.mp3', './assets/intro_1.mp3', './assets/intro_2.mp3', './assets/intro_3.mp3', './assets/intro_4.mp3', './assets/intro_5.mp3',
  './assets/intro_vr_2.mp3', './assets/intro_vr_3.mp3'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => r.ok && c.put(f, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const page = e.request.mode === 'navigate' || /\/(index\.html)?$|\.js$|\.webmanifest$/.test(url.pathname);
  if (page) {
    // network first, saved copy when offline
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((h) => h || caches.match('./index.html'))));
    return;
  }
  // voice files and models: saved copy first, but refresh it in the background so updates arrive
  e.respondWith(caches.match(e.request).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});

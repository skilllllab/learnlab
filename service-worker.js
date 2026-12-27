// Rete prima, copia salvata se manca la rete: cosi gli aggiornamenti arrivano sempre.
const CACHE_PREFIX = 'learnlab-';
const CACHE_NAME = 'learnlab-shell-v9';
const SHELL_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './enhancements.js',
  './refinements.js',
  './pwa.js',
  './facile.js',
  './parla.js',
  './manifest.webmanifest',
  './icons/learnlab-192.svg',
  './icons/learnlab-512.svg',
  './icons/learnlab-logo.svg',
  './manifesto.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(SHELL_FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request, { cache: 'no-cache' }).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    const saved = await cache.match(request, { ignoreSearch: true });
    if (saved) return saved;
    if (request.mode === 'navigate') return cache.match('./index.html');
    return Response.error();
  }));
});

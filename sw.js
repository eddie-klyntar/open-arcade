const CACHE = 'open-arcade-shell-v5';
const FILES = [
  './','./index.html','./manifest.webmanifest','./assets/arcade-mark.svg','./assets/launcher.css','./assets/launcher.js','./assets/maps/india-states.svg',
  './shared/core.css','./shared/core.js',
  './games/chronology/','./games/chronology/index.html','./games/chronology/game.css','./games/chronology/game.js',
  './games/atlas-blitz/','./games/atlas-blitz/index.html','./games/atlas-blitz/game.css','./games/atlas-blitz/game.js',
  './games/the-archive/','./games/the-archive/index.html','./games/the-archive/game.css','./games/the-archive/game.js',
  './games/metro-architect/','./games/metro-architect/index.html','./games/metro-architect/game.css','./games/metro-architect/game.js',
  './games/empire-ledger/','./games/empire-ledger/index.html','./games/empire-ledger/game.css','./games/empire-ledger/game.js'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new URL(path, self.registration.scope).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      } catch {
        const cleanUrl = new URL(request.url); cleanUrl.search = '';
        return (await cache.match(request)) || (await cache.match(cleanUrl.href)) || (await cache.match(new URL('./index.html', self.registration.scope).href));
      }
    }
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    } catch { return new Response('This page is not available offline yet.', { status: 503, headers: { 'content-type': 'text/plain' } }); }
  })());
});

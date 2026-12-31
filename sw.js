// Eerst het netwerk (zodat updates doorkomen), zonder internet de bewaarde kopie.
const CACHE = 'kikkertafels-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'baloo2.woff2', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('kikkertafels-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request);
      if (r.ok) e.waitUntil(cache.put(e.request, r.clone()));
      return r;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) ||
        (e.request.mode === 'navigate' && await cache.match('./')) || Response.error();
    }
  })());
});

// Takes over from the offline copy of the games that players still have from this address.
// With internet, a page is the one that is here now, which goes to the new address. Without it, the games they have still open.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    if (request.mode === 'navigate') try { return await fetch(request); } catch { /* no internet */ }
    return await caches.match(request, { ignoreSearch: true }) ?? fetch(request);
  })());
});

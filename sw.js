self.addEventListener('install', e => {
  e.waitUntil(
    caches.open('cozy-cache').then(c => {
      return c.addAll(['index.html', 'products.json']);
    })
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});

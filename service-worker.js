const CACHE_NAME = 'sdn-teladan-superapp-v2';
const ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = event.request.url;
  // Jangan pernah cache permintaan sinkronisasi ke Google Apps Script
  if (reqUrl.includes('script.google.com') || reqUrl.includes('googleusercontent.com')) {
    event.respondWith(fetch(event.request));
    return;
  }
  // Gunakan Network-First agar perangkat selalu mendapat versi aplikasi terbaru saat online
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

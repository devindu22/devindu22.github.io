const CACHE_NAME = 'devindu-portfolio-v2';
const CORE = ['./', 'index.html', 'manifest.json', 'favicon.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE).catch(() => {})));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network first, refresh the cache, fall back to cache when offline
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;
    event.respondWith(
        fetch(event.request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
            return res;
        }).catch(() => caches.match(event.request).then((r) => r || caches.match('index.html')))
    );
});

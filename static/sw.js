// Keeps the web version working without internet. New versions replace the old copy on the next visit.
const V = 'polyanka-__VERSION__';
const FILES = ['./', 'app.js', 'app.css', 'nunito-cyrillic.woff2', 'nunito-latin.woff2', 'icon-192.png', 'manifest.webmanifest', ...__ART__];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('polyanka-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });

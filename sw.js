/**
 * sw.js – Service worker de ScolFrais.
 * Il garde une copie de l'application sur l'appareil pour qu'elle
 * s'ouvre même sans connexion internet, comme une application installée.
 * Stratégie « réseau d'abord » : la version en ligne la plus récente est
 * utilisée quand internet est disponible, sinon la copie enregistrée.
 */
const CACHE = 'scolfrais-v2';
const FILES = ['app.html', 'etablissement.html', 'manifest-etablissement.json', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('app.html')))
  );
});

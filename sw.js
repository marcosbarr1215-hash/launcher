// Red primero (para no servir versiones viejas) y caché como respaldo sin conexión.
const CACHE = 'modos-launcher-v1';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './src/styles.css', './src/boot.js', './src/app.js', './src/data.js', './src/store.js', './src/ui.js',
  './src/views.js', './src/tools.js', './src/notify.js', './src/pomodoro.js',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/maskable-512.png',
  './vendor/fonts/fonts.css',
  ...['300', '400', '500', '600', '700'].map((w) => `./vendor/fonts/plus-jakarta-sans-latin-${w}-normal.woff2`),
  ...['400', '500', '600'].map((w) => `./vendor/fonts/jetbrains-mono-latin-${w}-normal.woff2`),
  ...['regular', 'duotone', 'bold', 'fill'].map((n) => `./vendor/phosphor/${n}.css`),
  ...['', '-Duotone', '-Bold', '-Fill'].map((n) => `./vendor/phosphor/Phosphor${n}.woff2`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('modos-launcher-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return response;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))),
  );
});

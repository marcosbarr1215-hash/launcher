// Al publicar cambios, subir el número de versión
const CACHE = 'modos-launcher-v2';

const LOCAL = [
    './',
    'index.html',
    'manifest.webmanifest',
    'src/styles.css',
    'src/app.js',
    'src/pwa.js',
    'icons/favicon-32.png',
    'icons/apple-touch-icon.png',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/maskable-192.png',
    'icons/maskable-512.png'
];

const CDN_HOSTS = [
    'cdn.tailwindcss.com',
    'fonts.googleapis.com',
    'fonts.gstatic.com',
    'unpkg.com'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE).then((c) => c.addAll(LOCAL)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((k) => k.startsWith('modos-launcher-') && k !== CACHE)
                    .map((k) => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('message', (event) => {
    if (event.data?.type !== 'cache') return;
    event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(
        event.data.urls
            .filter((u) => CDN_HOSTS.includes(new URL(u).hostname))
            .map(async (url) => {
                if (await cache.match(url)) return;
                try {
                    let res;
                    try { res = await fetch(url, { mode: 'cors' }); }
                    catch { res = await fetch(url, { mode: 'no-cors' }); }
                    if (res.ok || res.type === 'opaque') await cache.put(url, res);
                } catch { /* sin conexión: se intenta la próxima vez */ }
            })
    )));
});

async function fromNetwork(request) {
    const res = await fetch(request);
    if (res.ok || res.type === 'opaque') {
        const cache = await caches.open(CACHE);
        await cache.put(request, res.clone());
    }
    return res;
}

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);

    if (url.origin === self.location.origin) {
        // Archivos propios: primero la red, caché si no hay conexión
        event.respondWith(
            fromNetwork(request).catch(async () =>
                (await caches.match(request, { ignoreSearch: true })) || Response.error()
            )
        );
    } else if (CDN_HOSTS.includes(url.hostname)) {
        // CDN: primero la caché
        event.respondWith(
            caches.match(request, { ignoreVary: true }).then((hit) => hit || fromNetwork(request))
        );
    }
});

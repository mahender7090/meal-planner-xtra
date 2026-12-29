// Service worker: makes the planner work offline once it has been opened once.
// Network first (so edits show at once), cache as the fallback. Bump VERSION to drop old caches.
const VERSION = 'v2';
const CACHE = `plan-my-week-${VERSION}`;
const SHELL = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'src/main.js', 'src/week.js', 'src/store.js', 'src/planner.js', 'src/catalogue.js', 'src/view.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // The recipes too, so a planned meal can still be opened without a connection.
    const index = await (await fetch('catalogue/index.json', { cache: 'no-store' })).json();
    await cache.add('catalogue/index.json');
    await Promise.all(index.map((file) => cache.add(`catalogue/${file}`)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('plan-my-week-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      // Offline: the page may carry ?today=…, which the cached shell does not care about.
      return (await cache.match(req, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});

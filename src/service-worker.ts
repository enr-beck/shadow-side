/* Service worker: makes the game playable without a network.
   The build (vite.config.ts) puts FILES and VERSION in front and places the file next to index.html. */
declare const FILES: string[];
declare const VERSION: string;
declare const self: ServiceWorkerGlobalScope;
/* Other projects may live at the same address, so only touch our own caches */
/* The page also recognises its version by this name, see src/pwa.ts */
const PREFIX = 'browser-game-template-files-';
const CACHE = PREFIX + VERSION;
const PATIENCE = 4000;

const cached = async (request: RequestInfo) =>
  (await caches.open(CACHE)).match(request, { ignoreSearch: true });

/* Page from the network first, so that new versions arrive immediately. Without a network or with a very
   slow one from the cache, whose files always match each other. */
async function page(request: Request) {
  const fresh = fetch(request.url, { cache: 'no-cache' });
  const late = new Promise<never>((_, reject) => setTimeout(reject, PATIENCE));
  try {
    const response = await Promise.race([fresh, late]);
    if (response.ok) return response;
  } catch {}
  /* A folder such as ./ stands for the page in it */
  const file = request.url.replace(/[?#].*/, '').replace(/\/$/, '/index.html');
  return (await cached(file)) || fresh;
}

self.addEventListener('install', (e) => {
  void self.skipWaiting();
  e.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))),
  );
});
self.addEventListener('activate', (e) => {
  const clean = async () => {
    for (const key of await caches.keys())
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  };
  e.waitUntil(clean());
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    request.mode === 'navigate'
      ? page(request)
      : cached(request).then((response) => response || fetch(request)),
  );
});

const CACHE_NAME = 'vishal-ux-shell-__SW_BUILD_ID__';
const MAX_RUNTIME_ENTRIES = 60;
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/assets/vishal-profile.jpg',
  '/assets/vishal-avatar.webp',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
];

const CORE_ASSET_URLS = new Set(
  CORE_ASSETS.map((assetPath) => new URL(assetPath, self.location.origin).href)
);

function hasHtmlContentType(res) {
  const contentType = res.headers.get('content-type') || '';
  return contentType.toLowerCase().includes('text/html');
}

function offlineResponse(message) {
  return new Response(message, {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function trimRuntimeCache(cache, maxEntries) {
  const keys = await cache.keys();
  const evictable = keys.filter((req) => !CORE_ASSET_URLS.has(req.url));
  const excess = evictable.length - maxEntries;
  if (excess <= 0) return;
  await Promise.all(evictable.slice(0, excess).map((req) => cache.delete(req)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;

  // Network-first for HTML navigations so fresh deploys appear immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok && hasHtmlContentType(res)) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((c) => c.put(request, copy))
              .catch(() => undefined);
          }
          return res;
        })
        .catch(() =>
          caches
            .match(request)
            .then((r) => r || caches.match('/'))
            .then((r) => r || offlineResponse('Offline — please reconnect to load this page.'))
            .catch(() => offlineResponse('Offline — please reconnect to load this page.'))
        )
    );
    return;
  }

  // Stale-while-revalidate for static same-origin assets
  event.respondWith(
    caches
      .match(request)
      .catch(() => undefined)
      .then((cached) => {
        const network = fetch(request)
          .then((res) => {
            if (res.ok && res.type === 'basic' && !hasHtmlContentType(res)) {
              const copy = res.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) =>
                  cache
                    .put(request, copy)
                    .then(() => trimRuntimeCache(cache, MAX_RUNTIME_ENTRIES))
                )
                .catch(() => undefined);
            }
            return res;
          })
          .catch(() => cached || offlineResponse('Offline — asset unavailable.'));
        return cached || network;
      })
  );
});

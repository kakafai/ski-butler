// Ski Butler Service Worker — offline support on mountain without stale-cache traps
const SHELL_CACHE = 'sb-shell-v4';
const DATA_CACHE = 'sb-data-v1';
const API_CACHE = 'sb-api-v1';
const VENDOR_CACHE = 'sb-vendor-v1';
const TILE_CACHE = 'sb-tiles-v1';
const TILE_JSON_CACHE = 'sb-tilejson-v1';
const KEEP_CACHES = new Set([SHELL_CACHE, DATA_CACHE, API_CACHE, VENDOR_CACHE, TILE_CACHE, TILE_JSON_CACHE]);

const PRECACHE_PATHS = [
  './index.html',
  './manifest.json',
  './lift-status.json',
  './icon.png',
  './icon-192.png',
  './favicon.svg',
  './css/app.css',
  './js/data.js',
  './js/weather.js',
  './js/lifts.js',
  './js/map3d.js',
  './js/map3d-style.js',
  './js/poi.js',
  './js/lock.js'
];

const EXCLUDED_HOSTS = [
  'tile.openstreetmap.org',
  'arcgisonline.com',
  'overpass-api.de',
  'snolio.ski'
];

function normUrl(urlStr) {
  const u = new URL(urlStr, self.registration.scope);
  return u.origin + u.pathname;
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  while (keys.length > maxEntries) {
    const oldest = keys.shift();
    if (oldest) await cache.delete(oldest);
  }
}

async function fetchWithTimeout(req, ms = 6000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(req, { signal: ctrl.signal });
  } finally {
    clearTimeout(id);
  }
}

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const scope = self.registration.scope;
    await Promise.allSettled(PRECACHE_PATHS.map(async p => {
      const target = new URL(p, scope).href;
      const key = normUrl(target);
      const res = await fetchWithTimeout(new Request(target, { cache: 'reload' }), 8000);
      if (res && res.status === 200) await cache.put(key, res);
    }));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter(n => n.startsWith('sb-') && !KEEP_CACHES.has(n)).map(n => caches.delete(n))
    );
    await self.clients.claim();
  })());
});

async function networkFirstNormalized(req, cacheName, keyUrl, maxEntries = 0) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetchWithTimeout(req, 6000);
    if (res && res.status === 200) {
      const h = new Headers(res.headers);
      h.set('X-SB-Cached-At', String(Date.now()));
      const body = await res.clone().arrayBuffer();
      await cache.put(keyUrl, new Response(body, { status: res.status, statusText: res.statusText, headers: h }));
      if (maxEntries > 0) trimCache(cacheName, maxEntries).catch(() => {});
      return res;
    }
  } catch {}
  const cached = await cache.match(keyUrl);
  if (cached) {
    const h = new Headers(cached.headers);
    h.set('X-SB-From-Cache', '1');
    return new Response(await cached.clone().arrayBuffer(), { status: cached.status, statusText: cached.statusText, headers: h });
  }
  return Response.error();
}

async function staleWhileRevalidateData(req, keyUrl) {
  const cache = await caches.open(DATA_CACHE);
  const cached = await cache.match(keyUrl);
  const fetchPromise = fetchWithTimeout(req, 8000)
    .then(async res => {
      if (res && res.status === 200) {
        await cache.put(keyUrl, res.clone());
        trimCache(DATA_CACHE, 300).catch(() => {});
      }
      return res;
    })
    .catch(() => null);
  if (cached) return cached;
  const live = await fetchPromise;
  return live || Response.error();
}

async function cacheFirstVendor(req) {
  const cache = await caches.open(VENDOR_CACHE);
  const cached = await cache.match(req.url);
  if (cached) return cached;
  try {
    const res = await fetchWithTimeout(req, 8000);
    if (res && (res.status === 200 || res.type === 'opaque')) {
      await cache.put(req.url, res.clone());
    }
    return res;
  } catch {
    return Response.error();
  }
}

async function isCacheableTileResponse(res) {
  if (!res || res.status !== 200) return false;
  const cl = res.headers.get('content-length');
  if (cl === '0') return false;
  try {
    const buf = await res.clone().arrayBuffer();
    return buf.byteLength > 0;
  } catch {
    return false;
  }
}

async function cacheFirstTile(req, maxEntries = 2000) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(req.url);
  if (cached && cached.status === 200) {
    const lruClone = cached.clone();
    cache.delete(req.url).then(() => cache.put(req.url, lruClone)).catch(() => {});
    return cached;
  }
  try {
    const res = await fetchWithTimeout(req, 10000);
    if (await isCacheableTileResponse(res)) {
      await cache.put(req.url, res.clone());
      trimCache(TILE_CACHE, maxEntries).catch(() => {});
      return res;
    }
    return (cached && cached.status === 200) ? cached : Response.error();
  } catch {
    return (cached && cached.status === 200) ? cached : Response.error();
  }
}

async function networkFirstTileJson(req, maxEntries = 8) {
  const cache = await caches.open(TILE_JSON_CACHE);
  try {
    const res = await fetchWithTimeout(req, 5000);
    if (await isCacheableTileResponse(res)) {
      await cache.put(req.url, res.clone());
      trimCache(TILE_JSON_CACHE, maxEntries).catch(() => {});
      return res;
    }
  } catch {}
  const cached = await cache.match(req.url);
  return (cached && cached.status === 200) ? cached : Response.error();
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  if (EXCLUDED_HOSTS.some(h => url.hostname.includes(h) || url.href.includes(h))) {
    return;
  }

  if (url.hostname === 'tiles.openfreemap.org') {
    if (url.pathname === '/planet' || url.pathname === '/planet/') {
      event.respondWith(networkFirstTileJson(req));
      return;
    }
    if (url.pathname.endsWith('.pbf') || url.pathname.endsWith('.json')) {
      event.respondWith(cacheFirstTile(req));
      return;
    }
    return;
  }

  if (url.hostname === 's3.amazonaws.com' && url.pathname.startsWith('/elevation-tiles-prod/')) {
    event.respondWith(cacheFirstTile(req));
    return;
  }

  if (url.hostname === 'demotiles.maplibre.org') {
    if (url.pathname.startsWith('/font/')) {
      event.respondWith(cacheFirstTile(req));
    }
    return;
  }

  if (url.hostname === 'api.open-meteo.com') {
    event.respondWith(networkFirstNormalized(req, API_CACHE, req.url, 30));
    return;
  }

  if (url.hostname === 'unpkg.com') {
    event.respondWith(cacheFirstVendor(req));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    const indexKey = new URL('./index.html', self.registration.scope).href;
    event.respondWith(networkFirstNormalized(req, SHELL_CACHE, indexKey));
    return;
  }

  const key = normUrl(req.url);
  if (url.pathname.endsWith('/lift-status.json')) {
    event.respondWith(networkFirstNormalized(new Request(key, { cache: 'no-cache' }), SHELL_CACHE, key));
    return;
  }

  if (url.pathname.includes('/data/')) {
    event.respondWith(staleWhileRevalidateData(req, key));
    return;
  }

  event.respondWith(networkFirstNormalized(req, SHELL_CACHE, key));
});

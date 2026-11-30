// Service worker VoixAfrica+ : coquille hors ligne + 10 derniers articles lus.
const VERSION = "va-v3";
const STATIC_CACHE = `va-static-${VERSION}`;
const PAGES_CACHE = `va-pages-${VERSION}`;
const ARTICLE_CACHE = `va-articles-${VERSION}`;
const ARTICLE_RSC_CACHE = `va-articles-rsc-${VERSION}`;
const ARTICLE_LIMIT = 10;
const OFFLINE_URL = "/offline";
const PRECACHE = [OFFLINE_URL, "/icon.png", "/brand/voixafrica-mark.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await Promise.allSettled(PRECACHE.map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const keep = new Set([
        STATIC_CACHE,
        PAGES_CACHE,
        ARTICLE_CACHE,
        ARTICLE_RSC_CACHE,
      ]);
      await Promise.all(
        keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isCacheableStatic(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    /\.(?:css|js|woff2?|png|jpe?g|webp|avif|svg|ico)$/.test(url.pathname)
  );
}

function isExcluded(url) {
  return (
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/_next/image")
  );
}

async function trimCache(cacheName, limit) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  while (keys.length > limit) {
    const oldest = keys.shift();
    if (oldest) await cache.delete(oldest);
  }
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const url = new URL(request.url);
      const cacheName = url.pathname.startsWith("/articles/")
        ? ARTICLE_CACHE
        : PAGES_CACHE;
      const cache = await caches.open(cacheName);
      await cache.put(request, response.clone());
      if (cacheName === ARTICLE_CACHE) {
        await trimCache(ARTICLE_CACHE, ARTICLE_LIMIT);
      } else {
        await trimCache(PAGES_CACHE, 30);
      }
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    return new Response("Hors ligne", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

/**
 * Navigation client Next.js (payload RSC) vers un article : mise en cache
 * pour que les liens restent utilisables hors ligne. La recherche ignore le
 * paramètre `_rsc` (différent à chaque build) au moment de servir le cache.
 */
async function networkFirstArticleRsc(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(ARTICLE_RSC_CACHE);
      await cache.put(request, response.clone());
      await trimCache(ARTICLE_RSC_CACHE, ARTICLE_LIMIT);
    }
    return response;
  } catch {
    const cache = await caches.open(ARTICLE_RSC_CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkFirstAsset(request) {
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === "opaque")) {
      const cache = await caches.open(STATIC_CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw new Error("offline");
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (isExcluded(url)) return;

  if (
    request.headers.get("RSC") === "1" &&
    url.pathname.startsWith("/articles/")
  ) {
    event.respondWith(networkFirstArticleRsc(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (url.origin === self.location.origin && isCacheableStatic(url)) {
    event.respondWith(cacheFirst(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  if (request.destination === "image") {
    event.respondWith(networkFirstAsset(request).catch(() => Response.error()));
  }
});

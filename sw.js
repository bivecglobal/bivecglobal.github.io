/* BIVEC Open Lab — Lightweight 0-PII Offline Service Worker (v477) */
const CACHE_NAME = "bivec-offline-v477";
const MAX_HTML_ENTRIES = 50;
const CORE_SHELL = [
  "/",
  "/en/",
  "/pt/",
  "/fr/",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icon-192.png",
  "/shared/fonts/inter-var-latin.woff2",
  "/shared/bivec-chrome.css?v=20261231v477",
  "/shared/bivec-chrome.js?v=20261231v480",
  "/shared/bivec-movil.css?v=20261231v467",
  "/shared/bivec-movil.js?v=20261231v477",
  "/shared/bivec-sistema.css?v=20270101v490"
];

function langFallback(pathname) {
  if (pathname.startsWith("/en/")) return "/en/";
  if (pathname.startsWith("/pt/")) return "/pt/";
  if (pathname.startsWith("/fr/")) return "/fr/";
  return "/";
}

async function trimHtmlCache(cache) {
  try {
    const keys = await cache.keys();
    const htmlKeys = keys.filter((k) => {
      const p = new URL(k.url).pathname;
      return !p.startsWith("/shared/") && !/\.[a-z0-9]+$/i.test(p) && !["/", "/en/", "/pt/", "/fr/"].includes(p);
    });
    if (htmlKeys.length > MAX_HTML_ENTRIES) {
      await Promise.all(htmlKeys.slice(0, htmlKeys.length - MAX_HTML_ENTRIES).map((k) => cache.delete(k)));
    }
  } catch {}
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_SHELL.map((u) => cache.add(u)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache API, authenticated portals, verifier URLs, or stateful volunteer/panel routes
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/app/") ||
    url.pathname.startsWith("/en/account/") ||
    url.pathname.startsWith("/pt/conta/") ||
    url.pathname.startsWith("/fr/compte/") ||
    url.pathname.startsWith("/segunda-mirada/") ||
    url.pathname.startsWith("/v/")
  ) return;

  // Crisis helpline JSON/JS: strictly Network-First with cache fallback so emergency numbers never freeze
  if (url.pathname === "/shared/crisis-lines.json" || url.pathname === "/shared/bivec-crisis.js") {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || Response.error()))
    );
    return;
  }

  // Immutable /shared/ assets: Cache-First ONLY for fonts or versioned (?v=); SWR for unversioned files
  if (url.pathname.startsWith("/shared/")) {
    const isImmutable = url.pathname.startsWith("/shared/fonts/") || url.searchParams.has("v");
    if (isImmutable) {
      event.respondWith(
        caches.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        }).catch(() => Response.error()))
      );
    } else {
      event.respondWith(
        caches.match(req).then((hit) => {
          const net = fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          }).catch(() => hit || Response.error());
          return hit || net;
        })
      );
    }
    return;
  }

  // Network-first with language-aware offline cache fallback for clean HTML navigations (skip URLs with query tokens)
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    if (url.search !== "") return;
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy).then(() => trimHtmlCache(c)));
        }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match(langFallback(url.pathname)) || caches.match("/")))
    );
  }
});

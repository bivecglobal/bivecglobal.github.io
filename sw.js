/* BIVEC Open Lab — Lightweight 0-PII Offline Service Worker (v473) */
const CACHE_NAME = "bivec-offline-v473";
const CORE_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icon-192.png",
  "/shared/fonts/inter-var-latin.woff2",
  "/shared/bivec-chrome.css?v=20261231v473",
  "/shared/bivec-chrome.js?v=20261231v473",
  "/shared/bivec-movil.css?v=20261231v467",
  "/shared/bivec-movil.js?v=20261231v467",
  "/shared/evergreen/bivec-ooxml-kit.js?v=20261231v473"
];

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
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/app/") || url.pathname.startsWith("/segunda-mirada/")) return;

  // Cache-first for immutable shared JS/CSS/fonts/evergreen assets
  if (url.pathname.startsWith("/shared/")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }))
    );
    return;
  }

  // Network-first with offline cache fallback for HTML navigations
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
    );
  }
});

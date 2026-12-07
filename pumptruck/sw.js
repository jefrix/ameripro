// Offline support for the pump truck checklist. Network first, cache as fallback,
// so updates show up whenever the tablet has a signal.
const CACHE = "pt-checklist-v1";
const FILES = ["checklist.html", "vendor/jspdf.umd.min.js", "checklist.webmanifest", "img/icon-192.png", "img/icon-512.png", "../favicon.ico"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});

// Keeps the player and its images working when the screen loses its internet connection.
// App files: network first, then cache. Images: cache first, refreshed in the background.
// Videos are streamed with range requests and are not cached here.
// Copyright (c) 2026 Neurixmedia LLC. MIT License.
const CACHE = "nx-signage-v1";
const SHELL = ["player.html", "playlist.mjs", "docs/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const isImage = req.destination === "image";
  const isShell = new URL(req.url).origin === self.location.origin && ["document", "script", ""].includes(req.destination);
  if (isImage) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        const fresh = fetch(req).then((res) => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || fresh;
      })
    );
  } else if (isShell) {
    event.respondWith(
      fetch(req).then((res) => { if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())); return res; }).catch(() => caches.match(req, { ignoreSearch: true }))
    );
  }
});

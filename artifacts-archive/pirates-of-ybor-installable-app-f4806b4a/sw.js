// Pirates of Ybor – offline support. Bump VERSION whenever you change files.
const VERSION = "poy-v3";
const SHELL = [
  "./", "index.html", "privacy.html", "manifest.webmanifest",
  "assets/icon.svg", "assets/pops-pippy.svg",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png",
  "games/andy-golf-club.html", "games/grotto-classics.html",
  "games/tavern-games.html", "games/pour-off.html", "games/whack-a-kraken.html"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Pages: network first so updates show up, cache as fallback for offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
        .catch(() => caches.match(req).then(r => r || caches.match("index.html")))
    );
    return;
  }
  // Everything else: cache first.
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
  })));
});

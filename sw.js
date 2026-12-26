// Network first for the game's own files, so updates show up; saved copy when offline.
const CACHE = "sjkc-quest-v2";
const PREFIX = "sjkc-quest-";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
const CDN = /^https:\/\/(cdn\.tailwindcss\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // Other apps share this github.io address, so only remove this game's old caches.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const own = new URL(req.url).origin === location.origin;
  if (!own && !CDN.test(req.url)) return;
  const save = res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  };
  e.respondWith(own
    ? fetch(req).then(save).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
    : caches.match(req).then(r => r || fetch(req).then(save)));
});

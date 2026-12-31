// Network first, cache as the fallback: updates arrive online, the quiz still opens offline.
const CACHE = "little-leaves-v1";
const FILES = ["./", "index.html", "css/tokens.css", "css/components.css", "js/app.js", "js/engine.js", "js/store.js", "js/copy.js",
  "data/level-1.json", "data/level-2.json", "data/level-3.json", "manifest.webmanifest", "icons/leaf.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // Caches are shared by every site on the same github.io account, so delete only our own.
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("little-leaves-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request)
    .then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});

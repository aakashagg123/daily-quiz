// The whole app is saved as one version and served from the phone, so it opens at once and works offline.
// The deploy job writes the commit id over __VERSION__. A new version takes over at the next start.
const CACHE = "little-leaves-__VERSION__";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/leaf.svg", "css/tokens.css", "css/components.css",
  "js/app.js", "js/engine.js", "js/store.js", "js/copy.js", "js/trophies.js", "js/fonts.js", "js/loader.js", "js/intro.js", "js/chart.js",
  "js/sounds.js", "js/sound-worker.js", "js/player.js",
  "fonts/inter-latin-wght-normal.woff2", "fonts/inter-latin-ext-wght-normal.woff2",
  "data/bank-L1.json", "data/bank-L2.json", "data/bank-L3.json", "data/bank-L4.json", "data/bank-L5.json", "data/facts.json"];

self.addEventListener("install", (e) => {
  // "no-cache" asks the server again, so an old browser copy never enters a new version.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })))));
});

self.addEventListener("activate", (e) => {
  // Caches are shared by every site on the same github.io account, so delete only our own.
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("little-leaves-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((saved) => saved ?? fetch(e.request)));
});

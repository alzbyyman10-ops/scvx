const CACHE = "scvx-v2";
const FB = "https://www.gstatic.com/firebasejs/11.6.1/firebase-";
const FILES = ["./", "manifest.json", "icon-192.png", "icon-512.png", FB + "app.js", FB + "auth.js", FB + "firestore.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const own = req.url.startsWith(self.registration.scope);
  const lib = req.url.startsWith("https://www.gstatic.com/firebasejs/");
  if (!own && !lib) return;
  const hit = caches.match(req, { ignoreSearch: own });
  const net = hit.then(h => (h && lib) ? h : fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(hit.then(h => h || net.catch(() => caches.match("./"))));
});

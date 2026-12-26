/* 電波がない時も開けるように、アプリの部品を端末に置いておく。入力した内容は、ここでは扱わない */
const CACHE = "sonae-{{hash}}";
const CORE = {{core}};
const FONTS = {{fonts}};
self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(FONTS.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sonae-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (req, res) => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); } return res; };
self.addEventListener("fetch", ev => {
  const req = ev.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  if (req.mode === "navigate") {
    /* 新しい版があれば新しい版。4秒待ってもつながらない時は、端末にある版 */
    const net = fetch(req).then(r => put("./", r));
    const old = () => caches.match("./", {cacheName: CACHE});
    ev.respondWith(Promise.race([net, new Promise((_, ng) => setTimeout(ng, 4000))]).catch(() => old().then(r => r || net)));
    return;
  }
  ev.respondWith(caches.match(req, {cacheName: CACHE}).then(r => r || fetch(req).then(x => put(req, x))));
});

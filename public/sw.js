/* すぐに、電波がない時も開けるように、アプリの部品を端末に置いておく。入力した内容は、ここでは扱わない */
const CACHE = "sonae-{{hash}}", APP = "{{app}}";
const CORE = {{core}};
const FONTS = {{fonts}};
/* ページと本体は、同じ版の組でだけ置く。公開した直後に前のページが届いた時は置かずにやめて、次に開いた時にやり直す */
const same = async r => r.ok && (await r.clone().text()).includes(APP);
self.addEventListener("install", ev => {
  ev.waitUntil((async () => {
    const fresh = u => new Request(u, {cache: "no-cache"});
    const top = await fetch(fresh("./")); if (!await same(top)) throw new Error("ページがまだ前の版です");
    const k = await fetch(fresh("k/")); if (!await same(k)) throw new Error("ページがまだ前の版です");
    const c = await caches.open(CACHE); await c.put("k/", k); await c.addAll(CORE.slice(1).map(fresh)); await c.put("./", top);
    await Promise.all(FONTS.map(f => c.add(f).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sonae-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (req, res) => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); } return res; };
self.addEventListener("fetch", ev => {
  const req = ev.request, u = new URL(req.url), top = new URL("./", location).pathname;
  if (req.method !== "GET" || u.origin !== location.origin) return;
  if (req.mode === "navigate") {
    /* 端末にある版を、すぐに出す。新しい版は裏で入れて、次に開いた時に出す */
    const at = u.pathname === top || u.pathname === top + "index.html" ? "./" : u.pathname === top + "k/" ? "k/" : ""; if (!at) return;   /* k/：家族からもらったリンクのページ */
    ev.respondWith(caches.match(at, {cacheName: CACHE}).then(r => r || fetch(req).then(async x => { if (await same(x)) put(at, x); return x; })));
    return;
  }
  ev.respondWith(caches.match(req, {cacheName: CACHE}).then(r => r || fetch(req).then(x => put(req, x))));
});

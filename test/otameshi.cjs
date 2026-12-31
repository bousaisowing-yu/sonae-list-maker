// お試し版が、開くたびに最新の版になるかを確かめる（本物と同じに、ページを10分おぼえておく設定で試す）。使い方：node tools/build.mjs && node test/otameshi.cjs
const http = require("http"), fs = require("fs"), os = require("os"), path = require("path"), { execSync } = require("child_process");
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const DIST = path.join(__dirname, "..", "dist"), T = {html:"text/html; charset=utf-8", js:"text/javascript", css:"text/css", png:"image/png", woff2:"font/woff2"};
const NEW = fs.mkdtempSync(path.join(os.tmpdir(), "otameshi-")); fs.cpSync(DIST, NEW, {recursive:true});
{ const d = path.join(NEW, "otameshi"), m = fs.readdirSync(d).find(f => f.startsWith("v-")), h = path.join(d, "index.html"); fs.renameSync(path.join(d, m), path.join(d, "v-new.txt")); fs.writeFileSync(h, fs.readFileSync(h, "utf8").replace(m, "v-new.txt").replace("<body>", "<body><script>window.NEWER = 1;</script>")); }
let root = DIST, down = false, stuck = false, bad = 0, loads = 0; const ok = (n, v) => { console.log((v ? "○ " : "× ") + n); if (!v) bad++; };
const srv = http.createServer((q, r) => { if (down) return q.socket.destroy(); let u = q.url.split("?")[0].replace(/^\/app/, ""); if (u.endsWith("/")) u += "index.html"; if (u === "/otameshi/index.html") loads++; const f = path.join(stuck && u.endsWith(".html") ? DIST : root, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {"content-type": T[u.split(".").pop()] || "application/octet-stream", "cache-control": "max-age=600"}); r.end(fs.readFileSync(f)); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = `http://localhost:${srv.address().port}/app/`, b = await pw.chromium.launch();
  const ready = p => p.waitForFunction(() => document.getElementById("app") && document.getElementById("app").firstChild), newer = p => p.waitForFunction(() => window.NEWER === 1 && document.getElementById("app").firstChild, null, {timeout:8000}).then(() => true, () => false);
  const start = async (icon, sw) => { root = DIST; down = stuck = false; const c = await b.newContext({userAgent:"Mozilla/5.0 (iPhone Version/26.1 Mobile Safari/604.1)", reducedMotion:"reduce", serviceWorkers: sw ? "allow" : "block"}), p = await c.newPage();
    await p.addInitScript(icon => { if (icon) Object.defineProperty(navigator, "standalone", {value:true}); let h = false; Object.defineProperty(document, "hidden", {get: () => h}); window.setHid = v => { h = v; document.dispatchEvent(new Event("visibilitychange")); }; }, icon);
    if (sw) { await p.goto(U); await ready(p); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500); }
    await p.goto(U + "otameshi/"); await ready(p); await p.waitForTimeout(500); return p; };
  const type = p => p.evaluate(() => { S.family = [{id:"a", age:"adult", cares:{}, conds:[]}]; save(); }), typed = p => p.evaluate(() => S.family.length === 1), away = p => p.evaluate(() => { setHid(true); setTimeout(() => setHid(false), 50); });
  { const p = await start(1); loads = 0; await p.goto("about:blank"); await p.goto(U + "otameshi/"); await ready(p); await p.waitForTimeout(600); ok("新しい版がない時は、読み直さない", loads === 0);
    root = NEW; await p.goto("about:blank"); await p.goto(U + "otameshi/"); ok("端末が前のページをおぼえていても、開くと新しい版になる", await newer(p)); await p.waitForTimeout(600); ok("　読み直しは、1回だけ", loads === 1); await p.context().close(); }
  { const p = await start(0, 1); root = NEW; await p.goto("about:blank"); await p.goto(U + "otameshi/"); ok("本物のアプリを使っているSafariでも、新しい版になる", await newer(p)); await p.context().close(); }
  { const p = await start(1); await type(p); root = NEW; await p.waitForTimeout(100); await away(p); ok("アイコンのアプリが前の画面を出し直しても、新しい版になる", await newer(p)); await p.context().close(); }
  { const p = await start(1); await type(p); await p.evaluate(() => document.body.click()); await away(p); await p.waitForTimeout(700); const a = await typed(p); await p.evaluate(() => document.body.click()); root = NEW; await away(p); ok("リンクから戻った時は続きのまま。新しい版があれば、入れかわる", a && await newer(p)); await p.context().close(); }
  { const p = await start(1); await type(p); await p.waitForTimeout(100); down = true; await away(p); await p.waitForTimeout(800); ok("電波がない時に戻ってきても、画面は消えない", await typed(p)); await p.goto("about:blank"); await p.goto(U + "otameshi/"); await ready(p); await p.waitForTimeout(500); ok("電波がない時も、端末におぼえている間は開く", await p.locator(".a2card").count() === 1); await p.context().close(); }
  { const p = await start(1); root = NEW; stuck = true; loads = 0; await p.goto("about:blank"); await p.goto(U + "otameshi/"); await p.waitForTimeout(2500); ok("公開の途中で前のページが届いても、くり返し読み直さない", loads === 1 && await p.locator(".a2card").count() === 1); await p.context().close(); }
  await b.close(); srv.close(); fs.rmSync(NEW, {recursive:true}); console.log(bad ? `だめな所：${bad}` : "全部よし"); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });

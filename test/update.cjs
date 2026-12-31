// 新しい版への入れかわりと、読みこみに失敗した時を確かめる。使い方：node tools/build.mjs && node test/update.cjs [前の版の dist]
const http = require("http"), fs = require("fs"), os = require("os"), path = require("path"), { execSync } = require("child_process");
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const NEW = path.join(__dirname, "..", "dist"), T = {html:"text/html; charset=utf-8", js:"text/javascript", css:"text/css", png:"image/png", woff2:"font/woff2", webmanifest:"application/manifest+json"};
// 次の版を、番号だけ変えて作る
const NEXT = fs.mkdtempSync(path.join(os.tmpdir(), "sonae-next-")); fs.cpSync(NEW, NEXT, {recursive:true});
const v0 = fs.readFileSync(path.join(NEW, "sw.js"), "utf8").match(/app\.js\?v=(\w+)/)[1], ver = +fs.readFileSync(path.join(NEW, "app.js"), "utf8").match(/APP_VER = (\d+)/)[1];
for (const f of ["index.html", "k/index.html", "sw.js"]) fs.writeFileSync(path.join(NEXT, f), fs.readFileSync(path.join(NEW, f), "utf8").replaceAll(v0, "nextnextnext").replace(/sonae-\w{12}"/, 'sonae-nextnextnext"'));
fs.writeFileSync(path.join(NEXT, "app.js"), fs.readFileSync(path.join(NEW, "app.js"), "utf8").replace("APP_VER = " + ver, "APP_VER = " + (ver + 1)));
let bad = 0; const ok = (n, v, x = "") => { console.log((v ? "○ " : "× ") + n, x); if (!v) bad++; };
const site = async dir => { const o = {dir, stale:null, fail:0, down:false}; const srv = http.createServer((q, r) => { if (o.down) return q.socket.destroy(); let u = q.url.split("?")[0].replace(/^\/app/, ""); if (u === "/" || u === "") u = "/index.html"; else if (u.endsWith("/")) u += "index.html";
    if (u === "/app.js" && o.fail > 0) { o.fail--; return q.socket.destroy(); }
    const f = path.join(u.endsWith("index.html") && o.stale || o.dir, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {"content-type": T[f.split(".").pop()] || "application/octet-stream", "cache-control": "max-age=600"}); r.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, r)); o.url = `http://localhost:${srv.address().port}/app/`; return o; };
(async () => {
  const b = await pw.chromium.launch();
  const open = async (c, s) => { const p = await c.newPage(); await p.goto(s.url); await p.waitForFunction(() => typeof APP_VER !== "undefined" && typeof S !== "undefined" && document.getElementById("app").firstChild); return p; };
  const v = p => p.evaluate(() => APP_VER);
  const has = async (p, k) => { for (let i = 0; i < 60; i++) { if (await p.evaluate(async k => { const a = (await caches.keys()).filter(x => x.startsWith("sonae-")), r = await navigator.serviceWorker.getRegistration(); return a.length === 1 && a[0].includes(k) && !!r && !!r.active && r.active.state === "activated" && !!(await (await caches.open(a[0])).match("./")); }, k)) return true; await p.waitForTimeout(250); } return false; };
  const key = fs.readFileSync(path.join(NEW, "sw.js"), "utf8").match(/sonae-(\w{12})/)[1];
  await Promise.all([
    (async () => { const s = await site(NEW), c = await b.newContext(); let p = await open(c, s); await has(p, key); await p.evaluate(() => { S.family = [{...(S.family[0] || {}), id:"x", name:"テスト", age:"adult"}]; save(); }); await p.waitForTimeout(500); await p.close();
      s.dir = NEXT; s.stale = NEW; p = await open(c, s); await p.waitForTimeout(4000); ok("公開の直後に前のページが届いても、版がまざらない", await v(p) === ver && await has(p, key)); await p.close();
      s.stale = null; p = await open(c, s); ok("公開のあと、1回目はすぐ前の版が開く", await v(p) === ver); ok("裏で新しい版が入る", await has(p, "nextnextnext")); await p.close();
      p = await open(c, s); ok("その次は新しい版になる", await v(p) === ver + 1); ok("入力した内容が残る", await p.evaluate(() => S.family[0] && S.family[0].name === "テスト")); await p.close();
      s.down = true; p = await open(c, s); ok("新しい版も、つながらない時に開く", await v(p) === ver + 1); await c.close(); })(),
    (async () => { const s = await site(NEW), c = await b.newContext(); s.fail = 2; const p = await open(c, s); await p.waitForSelector("#splash.ready", {timeout:15000}); await p.locator("#splash").click(); await p.waitForTimeout(700); ok("本体を読めなかった時は、やり直して開く", await p.locator("#splash").count() === 0 && !(await p.evaluate(() => document.getElementById("app").inert))); await c.close(); })(),
    (async () => { const s = await site(NEW), c = await b.newContext(); await c.addInitScript(() => Object.defineProperty(window, "splashReady", {get(){ throw new Error("x"); }, set(){}})); const p = await open(c, s); await p.waitForTimeout(300); ok("アニメーションに何かあっても、アプリが開く", await p.locator("#splash").count() === 0); await c.close(); })(),
    (async () => { if (!process.argv[2]) return; const s = await site(process.argv[2]), c = await b.newContext(); let p = await open(c, s); await has(p, ""); await p.close();
      s.dir = NEW; for (let i = 0; i < 3; i++) { p = await open(c, s); if (await v(p) === ver || i === 2) break; await has(p, key); await p.close(); } ok("前の作りの版から、この版に変わる", await v(p) === ver); ok("前の作りの置き場所が片づく", await has(p, key)); await c.close(); })(),
  ]);
  await b.close(); fs.rmSync(NEXT, {recursive:true, force:true}); console.log(bad ? `だめな所：${bad}` : "全部よし"); process.exit(bad ? 1 : 0);
})();

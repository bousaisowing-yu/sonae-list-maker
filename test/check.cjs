// dist/ を開いて、ひと通り動くかを確かめる。使い方：node tools/build.mjs && node test/check.cjs  （Playwright が必要）
const http = require("http"), fs = require("fs"), path = require("path"), { execSync } = require("child_process");
let pw; try { pw = require("playwright"); } catch (e) { pw = require(execSync("npm root -g").toString().trim() + "/playwright"); }
const DIST = path.join(__dirname, "..", "dist"), T = {html:"text/html; charset=utf-8", js:"text/javascript", css:"text/css", png:"image/png", woff2:"font/woff2", webmanifest:"application/manifest+json", txt:"text/plain"};
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]).replace(/^\/app/, ""); if (u === "" || u === "/") u = "/index.html"; const f = path.join(DIST, u); if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, {"content-type": T[f.split(".").pop()] || "application/octet-stream"}); r.end(fs.readFileSync(f)); });
const ready = p => p.waitForFunction(() => { const e = document.getElementById("splash"); return !!document.getElementById("app").firstChild && (!e || e.classList.contains("ready")); });   // アプリの本体は、あとから読まれる
let bad = 0; const ok = (n, v, x = "") => { console.log((v ? "○ " : "× ") + n, x); if (!v) bad++; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL0 = `http://localhost:${srv.address().port}/app/`;
  const b = await pw.chromium.launch(), c = await b.newContext({viewport:{width:390, height:844}, isMobile:true, hasTouch:true, acceptDownloads:true}), p = await c.newPage();
  const errs = [], out = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); }); p.on("request", r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(URL0)) out.push(r.url()); });
  await p.goto(URL0); await ready(p); await p.waitForTimeout(500);
  ok("開いた時のアニメーションが出る", await p.locator("#splash.go").isVisible());
  await p.locator("#splash").click(); await p.waitForTimeout(600); ok("動いている途中でも、タップで進める", await p.locator("#splash").count() === 0);
  { const q = await (await b.newContext()).newPage(); await q.goto(URL0); await ready(q); await q.waitForTimeout(500); await q.evaluate(() => document.getAnimations().forEach(a => { if (a.effect.getComputedTiming().endTime !== Infinity) a.finish(); })); await q.waitForTimeout(600);
    { const m = () => q.evaluate(() => [...document.querySelectorAll("#splash .sw")].map(e => getComputedStyle(e).transform)); await q.evaluate(() => document.getAnimations().forEach(a => { if (a.animationName === "spYura") a.currentTime = 20000; })); const a = await m(); await q.waitForTimeout(400); const z = await m(); ok("ロゴの草と葉も、揺れ続ける", await q.evaluate(async () => { const g = [...document.querySelectorAll("#splash .bd,#splash .br,#splash .bl")], f = () => g.map(e => getComputedStyle(e).transform), a = f(); await new Promise(r => setTimeout(r, 400)); const z = f(); return g.length === 7 && a.every((x, i) => x !== z[i]); })); ok("芽が10本とも、ゆらゆら揺れ続ける", a.length === 10 && a.every((x, i) => x !== z[i])); }
    ok("最後まで動いたら、タップを待つ", await q.locator("#splash.go").isVisible() && await q.locator("#splash .hn").evaluate(e => +getComputedStyle(e).opacity > .4) && await q.evaluate(() => document.getElementById("app").inert)); await q.keyboard.press("Enter"); await q.waitForTimeout(600); ok("キーでも進める", await q.evaluate(() => !document.getElementById("splash") && !document.getElementById("app").inert)); await q.context().close(); }
  { const q = await (await b.newContext({reducedMotion:"reduce"})).newPage(); await q.goto(URL0); await ready(q); ok("動きを減らす設定の時は、アニメーションを出さない", await q.locator("#splash").count() === 0); await q.context().close(); }
  // ホーム画面に追加する案内：スマホのブラウザから開いた時だけ出る
  for (const [n, ua, icon, want] of [["iPhoneのSafari", "iPhone Version/26.1 Mobile Safari/604.1", 0, "画面の下の"], ["LINEの中", "iPhone Mobile Safari Line/15.12.1", 0, "Safariで開く"], ["Android", "Linux; Android 10 Chrome/143 Mobile", 0, "右上の"], ["iPhoneのアイコン", "iPhone Mobile", 1, ""], ["パソコン", "Windows NT 10.0 Chrome/143", 0, ""]]) {
    const q = await (await b.newContext({userAgent:"Mozilla/5.0 (" + ua + ")", reducedMotion:"reduce", serviceWorkers:"block"})).newPage(); if (icon) await q.addInitScript(() => Object.defineProperty(navigator, "standalone", {value:true}));
    await q.goto(URL0); await ready(q); const t = await q.locator(".a2card").count() ? await q.locator(".a2card").innerText() : ""; if (t) await q.locator("[data-act=a2Skip]").click();
    ok("ホーム画面に追加する案内：" + n + (want ? "には出る" : "には出ない"), (want ? t.includes(want) : !t) && await q.locator(".wzgo").isVisible()); if (want) { await q.reload(); await ready(q); const again = await q.locator(".a2card").count(); await q.evaluate(() => { A2 = false; S.family = [{id:"a", age:"adult"}]; S.ui.wiz = null; save(); }); await q.waitForTimeout(400); await q.reload(); await ready(q); const u = await q.locator(".a2card").count() ? await q.locator(".a2card").innerText() : ""; await q.locator("[data-act=a2Skip]").click(); ok("　開くたびに出る。入力した人にも出て、入力は残る：" + n, again === 1 && !!u && (n === "Android" || u.includes("ファイルに残") && u.includes("前に入力した内容を戻す")) && await q.evaluate(() => S.family.length === 1 && S.ui.wiz == null && !A2)); } await q.context().close(); }
  // 「消えることがある」の吹き出し：iPhoneで、アイコン以外から開いて、入力がある時だけ。×で7日間消える
  for (const [n, ua, icon, want] of [["iPhoneのSafari", "iPhone Version/26.1 Mobile Safari/604.1", 0, 1], ["iPhoneのアイコン", "iPhone Mobile", 1, 0], ["Android", "Linux; Android 10 Chrome/143 Mobile", 0, 0]]) {
    const q = await (await b.newContext({userAgent:"Mozilla/5.0 (" + ua + ")", reducedMotion:"reduce", serviceWorkers:"block"})).newPage(); if (icon) await q.addInitScript(() => Object.defineProperty(navigator, "standalone", {value:true}));
    await q.goto(URL0); await ready(q); const n0 = await q.evaluate(() => { A2 = false; S.ui.wiz = null; S.ui.tab = "home"; render(false); return document.querySelectorAll(".svtip").length; });
    const show = () => q.evaluate(() => { A2 = false; render(false); return document.querySelectorAll(".svtip").length; }); await q.evaluate(() => { S.family = [{id:"a", age:"adult", cares:{}, conds:[]}]; S = migrate(merge(defaults(), S)); S.sowDone = true; save(); }); let v = n0 === 0 && await show() === want;
    if (want) { await q.locator("[data-act=tipHow]").click(); v = v && await q.locator(".a2card").count() === 1; await show(); await q.locator("[data-act=tipOff]").click(); await q.waitForTimeout(300); await q.reload(); await ready(q); v = v && await show() === 0; await q.evaluate(() => { S.ui.tipOff -= 7 * 864e5; }); v = v && await show() === 1; }
    ok("消えることがある、の吹き出し：" + n + (want ? "には出て、×で7日間消える" : "には出ない"), v); await q.context().close(); }
  ok("最初のページが出る", await p.getByText("始める").first().isVisible());
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
  // 質問に答えて、リストを作る
  const next = () => p.evaluate(() => { const e = [...document.querySelectorAll("[data-act=wzNext]")].filter(x => x.offsetParent && !x.classList.contains("linkbtn")).pop(); if (e) e.click(); });
  await next(); await p.click("[data-act=qfAdd][data-age=adult]"); await p.click("[data-act=qfAdd][data-age=senior]");
  for (let i = 0; i < 12 && typeof (await p.evaluate(() => S.ui.wiz)) === "number"; i++) { if (await p.evaluate(() => S.ui.wiz === 3)) { await p.locator(".wzopts input").first().click({force:true}); await p.waitForTimeout(100); } await next(); await p.waitForTimeout(100); }
  ok("質問のあと、ホームになる", await p.evaluate(() => S.ui.wiz == null && S.family.length === 2)); await p.evaluate(() => { S.sowDone = true; S.ui.wzRes = null; render(false); });
  for (const t of ["home", "data", "koto", "mono", "export", "help"]) ok("画面：" + t, await p.evaluate(t => { S.ui.tab = t; render(false); return document.documentElement.scrollWidth <= innerWidth && !/undefined|NaN|\[object/.test(document.body.innerText); }, t));
  // 最初から出すモノ（代表が選んだ物だけ）と、前の版からの引きつぎ
  ok("最初のモノは、袋13・備蓄18・持ち歩き4（高齢者の分をふくむ）", await p.evaluate(() => ["b", "s", "d"].map(k => activeRows().filter(r => r.pl === k).length).join() === "13,18,4"));
  ok("持病を入れると、お薬手帳のコピーと常備薬が出る", await p.evaluate(() => { const bak = JSON.stringify(S); S.family[0].conds = [{id:"x", n:"高血圧", meds:[]}]; autoStar(); const k = activeRows().map(r => r.key), w = (S.mono["drugd@d"] || {}).who || []; S = JSON.parse(bak); return k.includes("dtecho@b") && w.length === 1; }));
  ok("前の版の一覧は、減りも増えもしない", await p.evaluate(() => { const id = S.family[0].id, o = migrate(merge(defaults(), {family:[{id, age:"adult", cares:{}, conds:[]}], merged1:true, mono:{"candle@s":{need:true, have:true}, "helmet@b":{need:true}, "mobi@d":{who:[id], autoWho:[id], need:true}}})), bak = S; S = o; autoStar(); const st = S.mono, r = st["helmet@b"].need && st["lighter2@s"].have && !(st["idcard@d"].who || []).length; S = bak; return r; }));
  // 人ごとのモノ。必要な人にだけ、最初から出す
  { const first = fam => p.evaluate(fam => { const bak = S; S = migrate(merge(defaults(), {merged1:true, mono:{"lighter2@s":{need:true}}, family:fam.map((f, i) => ({id:"t" + i, ageSet:true, conds:[], ...f, cares:{...(f.cares || {})}}))})); syncCare(); autoStar(); const r = activeRows().map(r => r.key), q = Object.fromEntries(activeRows().map(r => [r.key, monoQty(r.m, r.pl)])); S = bak; return {r, q}; }, fam);
    const has = (x, y, n = []) => y.every(k => x.r.includes(k)) && n.every(k => !x.r.includes(k));
    ok("人ごと：歩く・見る・聞く", has(await first([{age:"adult", cares:{mobility:true}}]), ["cane@b"], ["gloves@b", "denture@b"]) && has(await first([{age:"adult", cares:{vision:true}}]), ["card@d", "tecyo@d"], ["tecyo@b"]) && has(await first([{age:"adult", cares:{hearing:true}}]), ["hearing@b"]));
    ok("人ごと：紙パンツは、トイレに助けがいる人にだけ", has(await first([{age:"senior", cares:{senior:true}}]), ["denture@b"], ["pants@s", "care@s", "hearing@b", "cane@b"]) && has(await first([{age:"adult", adl:{toilet:"part"}, eats:{care:true}}]), ["pants@s", "care@s"]));
    ok("人ごと：エピペンは、「あり」の人にだけ", has(await first([{age:"adult", cares:{allergy:true}, epi:{has:"yes"}}]), ["epi@d", "fdrug@b", "acard@b"], ["drug@b"]) && has(await first([{age:"adult", cares:{allergy:true}}]), ["fdrug@b"], ["epi@d"]));
    const m = await first([{age:"adult"}, {age:"milk", mlOnce:"160", mlTimes:"6"}]); ok("人ごと：赤ちゃんの物と、袋の量は1日分", has(m, ["wipes@b", "wipes@s", "mch@d", "sling@d", "milk@b"], ["mch@b", "sling@b"]) && m.q["milk@b"] === 960 && m.q["wipes@b"] === 1 && m.q["wipes@s"] === 3); }
  ok("前の版の印と薬の期限が、新しい分け方に引きつがれる", await p.evaluate(() => { const o = migrate(merge(defaults(), {family:[{id:"x", age:"adult", cares:{allergy:true}, conds:[]}, {id:"y", age:"milk", cares:{}, conds:[]}], merged1:true, mono:{"diaper@b":{need:true, have:true}, "toy@b":{need:true}, "mch@b":{need:true, have:true}, "fdrug@b":{need:true, items:[{n:"A", exp:"2027-05"}]}, "drug@b":{need:true, items:[{n:"B", exp:"2027-03"}]}}})), m = o.mono; return m["wipes@b"].have && m["mch@d"].have && m["fdrug@b"].items.length === 2 && !m["drug@b"] && o.todo["calm-kid"].on; }));
  ok("アレルギーカードから、作り方を開ける", await p.evaluate(() => { const bak = JSON.stringify(S); S.family[0].cares.allergy = true; syncCare(); autoStar(); S.ui.tab = "mono"; S.ui.mtab = "b"; render(false); const e = document.querySelector('[data-act=monoJump]'); if (e) e.click(); const r = !!e && S.ui.tab === "koto" && !!document.getElementById("kc-a-card"); S = JSON.parse(bak); render(false); return r; }));
  // 端末に残る
  await p.evaluate(() => { S.family[0].name = "テスト"; save(); }); await p.waitForTimeout(400); await p.reload(); await ready(p); ok("開き直しても残る", await p.evaluate(() => S.family[0].name === "テスト"));
  // PDF
  for (const [k, n] of [["summary", "現状まとめ"], ["book", "防災手帳"], ["mono", "備えるモノリスト"], ["sheet", "本人情報シート"]]) {
    await p.evaluate(k => makePDF(k), k); await p.waitForFunction(() => /PDFができました|作れませんでした/.test((document.getElementById("ov") || {}).innerText || ""), null, {timeout:120000});
    const [d] = await Promise.all([p.waitForEvent("download", {timeout:10000}).catch(() => null), p.locator("[data-act=savePdf]").click({timeout:3000}).catch(() => {})]);
    const f = d && await d.path(); ok("PDF：" + n, !!f && fs.readFileSync(f).subarray(0, 5).toString() === "%PDF-", d ? d.suggestedFilename() : ""); await p.evaluate(() => { const o = document.getElementById("ov"); if (o) o.remove(); });
  }
  // 保存して、消して、読み込む（ほかの版の保存ファイルは、引数で渡せる）
  const load = async f => { await p.evaluate(() => { S = defaults(); S.ui.wiz = null; S.ui.tab = "home"; save(); render(false); }); await p.setInputFiles("#top-imp", f); await p.waitForTimeout(400); };
  const [d] = await Promise.all([p.waitForEvent("download", {timeout:10000}), p.evaluate(() => exportJson())]); const f = path.join(require("os").tmpdir(), "sonae-check.json"); await d.saveAs(f);
  await load(f); ok("残したファイルから戻せる（入力がなければ、聞かずに戻す）", await p.evaluate(() => S.family.length === 2 && S.family[0].name === "テスト"));
  { await p.evaluate(() => { S.family[0].name = "べつ"; save(); render(false); }); await p.setInputFiles("#top-imp", f); await p.locator("[data-act=impNo]").click(); const a = await p.evaluate(() => S.family[0].name);
    await p.setInputFiles("#top-imp", f); await p.locator("[data-act=impYes]").click(); await p.waitForTimeout(400); ok("入力がある時は、聞いてから置きかえる", a === "べつ" && await p.evaluate(() => S.family[0].name === "テスト" && !document.getElementById("ov")));
    await p.setInputFiles("#top-imp", {name:"x.json", mimeType:"application/json", buffer:Buffer.from("こわれた")}); await p.waitForTimeout(300); ok("ちがうファイルでは、入力が変わらない", await p.evaluate(() => S.family[0].name === "テスト" && !document.getElementById("ov"))); }
  ok("自動で保存していることが出る。上に、保存のボタンはない", await p.locator("#autosv").isVisible() && await p.locator(".savebar button").count() === 0);
  if (process.argv[2]) { await load(process.argv[2]); const a = JSON.parse(fs.readFileSync(process.argv[2])), z = await p.evaluate(() => snapshot()); const inc = (x, y) => x && typeof x === "object" ? !!y && Object.keys(x).every(k => inc(x[k], y[k])) : x === y, dif = Object.keys(a).filter(k => k !== "ui" && !inc(a[k], z[k]));   /* 空の欄が増えるのは、よい */ ok("渡されたファイルを読み込んで、同じ内容になる", !dif.length, dif.join()); }
  // 電波がない時（PDFは、電波がある時と同じ見た目になること）
  const one = async () => { await p.evaluate(() => makePDF("mono")); await p.waitForFunction(() => /PDFができました|作れませんでした/.test((document.getElementById("ov") || {}).innerText || ""), null, {timeout:120000}); return p.evaluate(() => { const o = document.getElementById("ov"), i = o.querySelector(".thumbs img"), s = i && i.src; o.remove(); return s; }); }, on = await one();
  await c.setOffline(true); await p.reload(); await ready(p); await p.waitForTimeout(800); ok("電波がなくても開く", await p.evaluate(async () => S.family.length > 0 && (await document.fonts.load('16px "BIZ UDPGothic"', "備え")).length > 0));
  const off = await one(); if (process.env.SHOT && off) fs.writeFileSync(process.env.SHOT, Buffer.from(off.split(",")[1], "base64"));
  ok("電波がなくても、同じPDFができる", !!on && on === off);
  await c.setOffline(false); errs.splice(0, errs.length, ...errs.filter(e => !/ERR_INTERNET_DISCONNECTED/.test(e)));
  ok("外とつながっていない", !out.length, out.slice(0, 3).join(" ")); ok("エラーなし", !errs.length, errs.slice(0, 5).join(" | "));
  await b.close(); srv.close(); console.log(bad ? `だめな所：${bad}` : "全部よし"); process.exit(bad ? 1 : 0);
})();

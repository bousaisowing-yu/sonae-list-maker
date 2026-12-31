// src/ と public/ から、配るためのファイル一式を dist/ に作る。使い方：node tools/build.mjs
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), P = (...a) => path.join(ROOT, ...a), rd = f => fs.readFileSync(f, "utf8");
const join = ext => fs.readdirSync(P("src", ext)).filter(f => f.endsWith("." + ext)).sort().map(f => rd(P("src", ext, f)).replace(/\n$/, "")).join("\n");

// 1つのページにまとめる
let page = rd(P("src/page.html")).replace("{{splash}}", () => rd(P("src/splash.html")).trim()).replace("{{css}}", () => join("css")); let js = join("js");
const text = page + js;                                   // 文字の部品を選ぶのに使う（絵を入れる前）
const img = s => s.replace(/\{\{img:([^}|]+)(\|nopad)?\}\}/g, (_, f, np) => { const b = fs.readFileSync(P("src/img", f)).toString("base64"); return np ? b.replace(/=+$/, "") : b; });
page = img(page); js = img(js);
// 大きい動く絵は別のファイル。絵が変わったら番号も変わる
const SOW = "sow/tane.webp?v=" + crypto.createHash("sha256").update(fs.readFileSync(P("public/sow/tane.webp"))).digest("hex").slice(0, 8); js = js.replace("{{sow}}", SOW);
// アプリの本体は別のファイル。中身ごとの番号を付けて、前の版とまざらないようにする
const APP = "app.js?v=" + crypto.createHash("sha256").update(js).digest("hex").slice(0, 12); page = page.replaceAll("{{app}}", APP);
const left = (page + js).match(/\{\{(img|css|js|splash|app|sow)[^}]*\}\}/); if (left) throw new Error("入っていない部品があります：" + left[0]);
new Function(join("js").replace(/\{\{img:[^}]+\}\}/g, ""));   // 書き間違いがあれば、ここで止まる
for (const bad of ["cdnjs", "googleapis", "gstatic", "window.claude"]) if ((page + js).includes(bad)) throw new Error("外とつながる部品が残っています：" + bad);

fs.rmSync(P("dist"), {recursive: true, force: true});
fs.cpSync(P("public"), P("dist"), {recursive: true});
fs.writeFileSync(P("dist/index.html"), page); fs.writeFileSync(P("dist/app.js"), js);
// お試し版：同じアプリを、いつも初めて開いた人の画面から始める。入力は画面を閉じるまでの間だけ覚えて、端末には残さない
let trial = page.replace("<body>", () => `<body><script>window.OTAMESHI = (m => ({getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }}))({});
/* アイコンから開いた時は、いったん閉じて開き直すと、最初の画面に戻す（スマホが前の画面を覚えていることがあるため）。リンクやファイルを開いて戻った時は、続きのまま */
/* いつも最新の版を出す：開いた時と、戻ってきた時に、この版の印のファイルがまだあるかを見る。なければ新しい版が出ているので、読み直す。電波がない時は、何もしないで今の画面のまま使う */
(() => { let tap = 0, back = false;
  const look = async again => { let r; try{ r = await fetch("{{mark}}?" + Date.now(), {method:"HEAD", cache:"no-store"}); }catch(e){ return; }
    if (r.status === 404) { try{ if (Date.now() - (sessionStorage.getItem("otameshi") || 0) < 15000) return; sessionStorage.setItem("otameshi", Date.now()); }catch(e){ return; } location.reload(); } else if (again) location.reload(); };
  look(); addEventListener("click", () => { tap = Date.now(); }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) back = Date.now() - tap > 1500 && (navigator.standalone === true || matchMedia("(display-mode:standalone)").matches); else { const b = back; back = false; look(b); } }); })();</script>`).replace("<title>", "<title>お試し版：").replace('web-app-title" content="備えリストメーカー"', 'web-app-title" content="お試し版"');
for (const f of [APP, "font/font.css", "icon/icon-192.png", "icon/apple-touch-icon.png"]) { if (!trial.includes(`"${f}"`)) throw new Error("お試し版で場所を直せません：" + f); trial = trial.replaceAll(`"${f}"`, `"../${f}"`); }
if (!trial.includes("window.OTAMESHI = ") || !trial.includes('content="お試し版"')) throw new Error("お試し版の印が入っていません");
const MARK = "v-" + crypto.createHash("sha256").update(trial).digest("hex").slice(0, 12) + ".txt"; if (!trial.includes("{{mark}}")) throw new Error("お試し版に、版の印が入っていません");
fs.mkdirSync(P("dist/otameshi")); fs.writeFileSync(P("dist/otameshi/index.html"), trial.replace("{{mark}}", MARK)); fs.writeFileSync(P("dist/otameshi", MARK), "お試し版の、今の版の印\n");
// ホーム画面のアイコンからも、本物のアプリではなく、お試し版が開くように、専用の設定を付ける
{ const m = JSON.parse(rd(P("public/manifest.webmanifest"))); m.name = "お試し版：" + m.name; m.short_name = "お試し版"; m.icons.forEach(i => { i.src = "../" + i.src; }); fs.writeFileSync(P("dist/otameshi/manifest.webmanifest"), JSON.stringify(m)); }
// 試すページ：まだ公開していない「家族に送る」を、本物のスマホで試す所。入力は、今のアプリとは別の場所に保存する（src/js/03-state-and-save.js の TAMESHI）
let tame = page.replace("<body>", () => "<body><script>window.TAMESHI = 1;</script>").replace("<title>", "<title>試すページ：").replace('web-app-title" content="備えリストメーカー"', 'web-app-title" content="試す 備えリスト"');
for (const f of [APP, "font/font.css", "icon/icon-192.png", "icon/apple-touch-icon.png"]) { if (!tame.includes(`"${f}"`)) throw new Error("試すページで場所を直せません：" + f); tame = tame.replaceAll(`"${f}"`, `"../${f}"`); }
if (!tame.includes("window.TAMESHI = 1") || !tame.includes('content="試す 備えリスト"')) throw new Error("試すページの印が入っていません");
fs.mkdirSync(P("dist/tameshi")); fs.writeFileSync(P("dist/tameshi/index.html"), tame);
{ const m = JSON.parse(rd(P("public/manifest.webmanifest"))); m.name = "試すページ：" + m.name; m.short_name = "試す 備えリスト"; m.icons.forEach(i => { i.src = "../" + i.src; }); fs.writeFileSync(P("dist/tameshi/manifest.webmanifest"), JSON.stringify(m)); }
// アイコンの絵が変わった時に、入れてあるスマホが気づけるように、絵ごとの番号を付ける
fs.writeFileSync(P("dist/manifest.webmanifest"), rd(P("public/manifest.webmanifest")).replace(/icon\/[\w-]+\.png/g, f => f + "?v=" + crypto.createHash("sha256").update(fs.readFileSync(P("public", f))).digest("hex").slice(0, 8)));

// 電波がない時のための一覧。アプリの文に出る文字の書体だけ、先に端末へ置く
const chars = new Set([...text].map(c => c.codePointAt(0)));
const fonts = [...rd(P("public/font/font.css")).matchAll(/@font-face\s*\{([^}]*)\}/g)].filter(([, b]) => {
  const r = b.match(/unicode-range:\s*([^;]+);/); if (!r) return true;
  return r[1].split(",").some(x => { const [a, z] = x.trim().replace(/^U\+/i, "").split("-").map(h => parseInt(h, 16)); for (let i = a; i <= (z ?? a); i++) if (chars.has(i)) return true; return false; });
}).map(([, b]) => "font/" + b.match(/url\(\.\/([^)]+)\)/)[1]);
const core = ["./", APP, "manifest.webmanifest", "font/font.css", "lib/html2canvas.min.js", "lib/jspdf.umd.min.js", "icon/icon-192.png", "icon/apple-touch-icon.png"];
const h = crypto.createHash("sha256").update(page); for (const f of core.slice(2)) h.update(fs.readFileSync(P("dist", f)));
fs.writeFileSync(P("dist/sw.js"), rd(P("public/sw.js")).replace("{{hash}}", h.digest("hex").slice(0, 12)).replaceAll("{{app}}", APP).replace("{{core}}", JSON.stringify(core)).replace("{{fonts}}", JSON.stringify(fonts)));
console.log(`できました：dist/（最初のページ ${(page.length / 1e6).toFixed(2)}MB、本体 ${(js.length / 1e6).toFixed(1)}MB、先に置く書体 ${fonts.length}個 ${(fonts.reduce((n, f) => n + fs.statSync(P("dist", f)).size, 0) / 1e6).toFixed(1)}MB）`);

/* ===== 家族に送る・家族からもらう ===== */
/* 入力した内容を小さくたたんで、リンクの「#」より後ろに入れ、使う人が選んだLINEやメールで送る。「#」より後ろは、ページを開いてもサーバーに届かない。
   アプリが自分で外に送ることはしない（送り先を選んで送るのは、使う人）。
   iPhone は、Safari に入れた内容が、アイコンから開いたアプリに引きつがれない。だから、もらった人はリンクをコピーして、アプリの中で貼りつける */
let GET = null;          /* もらう画面：{link, o} は、リンクから開いた時。{paste} は、アプリの中で貼りつける時。保存しない */
let FS_LINK = null;      /* 送るリンク（押してすぐ共有の画面を出せるように、先に作っておく）：{full, light} */
const FS_MAX = 9000;     /* LINEで1回に送れる長さ（1万字ほど）に、入るように */
const fsB64 = b => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const fsUn64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const fsPipe = async (b, t) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
/* 何も入れていない所は、送らない */
const fsDiff = (o, d) => { const r = {}; for (const k in o){ const a = o[k], b = d ? d[k] : undefined;
  if (JSON.stringify(a) === JSON.stringify(b)) continue;
  r[k] = a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b) ? fsDiff(a, b) : a; } return r; };
const fsPick = (o, ks) => Object.fromEntries(ks.filter(k => o && o[k] !== undefined).map(k => [k, o[k]]));
/* 文の中の電話番号を消す */
const fsNoTel = v => typeof v === "string" ? v.replace(/[0-9０-９][0-9０-９\-ー－‐()（） 　]{7,}[0-9０-９]/g, "") : Array.isArray(v) ? v.map(fsNoTel) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fsNoTel(x)])) : v;
function fsFull(){ const o = snapshot(); delete o.ui; delete o.seedTop; return o; }
/* 年代やペットで決まる物。これ以外の配慮（病気や体のこと）に合わせた物は、名前だけでも体のことが分かるので、「入れない」時は送らない */
const FS_CARE = ["infant","toddler","senior","pet"];
/* 「入れないで送る」：送ってよい物だけを選んで入れる（あとから増えた入力が、まちがって送られないように） */
function fsLight(){
  const s = snapshot();
  const o = Object.assign(fsPick(s, ["v","splitV","housing","housingTotal","housingFloor","days","land","merged1","sowDone"]), {
    family:(s.family || []).map(f => Object.assign(fsPick(f, ["id","name","age","ageSet","mlOnce","mlTimes"]), {cares:{}, conds:[]})),
    pets:(s.pets || []).map(p => fsPick(p, ["id","name","kind"])),
    places:(s.places || []).map(p => fsNoTel(fsPick(p, ["id","kind","label","whos","who"]))),
    bldg:fsPick(s.bldg, ["year","month","structure","kakunin","qual","diag","retro","retroYear","ext"]),
    rooms:(s.rooms || []).map(r => fsPick(r, ["id","name","kind","red","things","picks"]))}, fsNoTel(fsPick(s, ["km","meet","evac","kaeriNote","shelterNote"])));
  const bak = S;
  try{
    S = migrate(merge(defaults(), JSON.parse(JSON.stringify(o)))); S.mono = {}; syncCare();
    const mk = new Set(monoRowsAll().filter(r => !r.custom && (r.m.all || !(r.m.care || []).some(c => !FS_CARE.includes(c))) && (!FIRST_IF[r.key] || S.family.some(FIRST_IF[r.key]))).map(r => r.key)); o.mono = {}; o.todo = {};
    Object.keys(s.mono || {}).forEach(k => { if (!mk.has(k)) return; o.mono[k] = fsPick(s.mono[k], ["need","have","who","autoWho","hw","exp","skip","hide"]);
      /* 買い足す物は、備えた印と期限だけを送る。入れた品名と数は送らない */
      const m = MONO.find(x => x.id === k.split("@")[0]), l = (s.mono[k].items || []).filter(x => x.have); if (m && l.length && STOCK_IDS.has(m.id)) o.mono[k].items = [...new Set(l.map(x => x.exp || ""))].map(exp => ({n:shortName(m.name), q:"", exp, have:true})); });
    const tk = new Set(buildKoto().map(i => i.id));
    Object.keys(s.todo || {}).forEach(k => { if (tk.has(k)) o.todo[k] = fsPick(s.todo[k], ["st","on","hide","doneAt"]); });
    const n = fsNoTel(((s.todo || {}).evacplace || {}).n || ""); if (n) o.todo.evacplace = Object.assign(o.todo.evacplace || {}, {n});
  } finally { S = bak; syncCare(); }
  return o;
}
async function fsMake(o){
  const b = new TextEncoder().encode(JSON.stringify(fsDiff(o, defaults())));
  const c = typeof CompressionStream === "function" ? "1" + fsB64(await fsPipe(b, new CompressionStream("deflate"))) : "0" + fsB64(b);
  return location.origin + location.pathname + "?openExternalBrowser=1#k=" + c;   /* openExternalBrowser：LINEの中ではなく、SafariやChromeで開く */
}
/* もらった内容は、だれが作ったリンクか分からない。画面をこわす記号は、全部、大きい文字に変える */
const fsSafe = v => typeof v === "string" ? v.replace(/[<>"'&`\\]/g, c => ({"<":"＜", ">":"＞", '"':"”", "'":"’", "&":"＆", "`":"｀", "\\":"￥"}[c])) : Array.isArray(v) ? v.map(fsSafe) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => /^[\w@:.\-]+$/.test(k) && k !== "__proto__").map(([k, x]) => [k, fsSafe(x)])) : v;
const fsFind = t => (/#k=([01][\w-]+)/.exec(t || "") || [])[1] || "";
async function fsRead(t){
  const k = fsFind(t); if (!k) throw new Error("none");
  let b = fsUn64(k.slice(1)); if (k[0] === "1") b = await fsPipe(b, new DecompressionStream("deflate"));
  const o = fsSafe(JSON.parse(new TextDecoder().decode(b)));
  if (!o || !Array.isArray(o.family) || !o.family.length || !o.family.every(f => f && f.id)) throw new Error("bad");
  delete o.ui; return o;
}
/* 入れかえる。うまく出せない内容だった時は、今の内容にもどす */
function fsApply(o){
  const bak = S;
  try{ S = migrate(merge(defaults(), o)); S.ui.wiz = null; S.ui.wizDone = true; S.sowDone = true; GET = null; A2 = false; ["koto","mono","data","home"].forEach(t => { S.ui.tab = t; render(false); }); }
  catch(e){ S = bak; GET = null; render(false); toast("この内容は、入れられませんでした"); return; }
  save(); window.scrollTo(0, 0); toast("もらった内容が、入りました");
}
/* 送る画面 */
function fsPrep(){ FS_LINK = null; Promise.all([fsMake(fsFull()), fsMake(fsLight())]).then(([full, light]) => { FS_LINK = {full, light}; if (S.ui.tab === "send") render(); }).catch(() => { FS_LINK = {err:true}; if (S.ui.tab === "send") render(); }); }
function screenSend(){
  if (!FS_LINK) fsPrep();
  const l = FS_LINK || {}, long = l.err || (l.full && l.full.length > FS_MAX);
  const b = (k, t, c) => `<button class="btn block big ${c}" data-act="fsSend" data-k="${k}" ${l[k] && l[k].length <= FS_MAX ? "" : "disabled"}>${t}</button>`;
  return pageHead("家族に送る", "今の備えリストを、LINEなどで送れます。")
  + (S.family.length ? `<section class="card stack fsbox"><h2 class="wzq">電話番号や病気のことも、<br>入れますか？</h2>
      ${b("full", "全部入れて送る", "")}${b("light", "入れないで送る", "ghost")}
      ${long ? `<div class="note">書いた内容が多くて、全部は送れません。「ファイルに残す」で作ったファイルを、送ってください。<button class="btn block" style="margin-top:8px" data-act="expJson">ファイルに残す</button></div>` : ""}
      <details class="whyd"><summary>「入れない」時に、送らない物</summary><p class="why">電話番号、住所、病気や体のこと、メモ、自分で足した物は、送りません。体のことに合わせた備えも、家族のリストには出ません。名前と、家族で決めたことは送ります。</p></details></section>
    <div class="note"><b>家族だけに送ってください。</b><br>届いたリンクは、だれが開いても中が見えます。<br>あとで変えた時は、もう一度送ってください。</div>` : `<section class="card stack"><p class="small">先に、最初の質問に答えて、リストを作ってください。</p></section>`)
  + `<p class="a2skip"><button class="linkbtn" data-act="fsPaste">家族からもらった内容を入れる</button></p>`;
}
async function fsSend(k){
  const url = FS_LINK && FS_LINK[k]; if (!url) return;
  const text = "わが家の備えリストを送ります。\n下のリンクを押してください。\n" + url;
  if (navigator.share && (IS_IOS || /Android/.test(navigator.userAgent))){
    try{ await navigator.share({text}); return; }catch(e){ if (e && e.name === "AbortError") return; }
  }
  try{ await navigator.clipboard.writeText(text); toast("コピーしました。LINEやメールに貼りつけて送ってください"); }catch(e){ toast("送れませんでした。もう一度押してください"); }
}
/* もらう画面 */
function getShell(){
  const e = a2Env(), used = a2Used(), g = GET;
  let h, body;
  if (g.paste){
    h = `家族からもらった<br><span class="hl">内容を入れる</span>`;
    body = `<ol class="a2steps"><li><div><b>届いたリンクを押して、「コピーする」を押す</b><span>もうコピーした人は、2へ進みます。</span></div></li>
      <li><div><b>下のボタンを押す</b><span>「ペースト」と出たら、それも押します。</span></div></li></ol>
      <button class="btn block a2go" data-act="fsPasteGo">貼りつける</button>
      ${g.box ? `<textarea id="fs-t" rows="3" placeholder="ここに貼りつける" style="margin-top:14px"></textarea><button class="btn block" style="margin-top:8px" data-act="fsPasteBox">この内容を入れる</button>` : ""}`;
  } else if (!g.o){
    h = "開いています"; body = `<p class="a2lead">少し待ってください。</p>`;
  } else if (g.copy){
    h = `家族から、<br><span class="hl">備えリスト</span>が届きました`;
    body = `<ol class="a2steps"><li><div><b>このボタンを押す</b><button class="btn small" data-act="fsCopy">${g.copied ? "✓ コピーしました" : "コピーする"}</button></div></li>
      <li><div><b>ホーム画面のアイコンから、アプリを開く</b><span>アイコンがない人は、<button class="linkbtn fsin" data-act="fsAdd">先に追加します</button></span></div></li>
      <li><div><b>「家族からもらった内容を入れる」を押す</b><span>最初のページか、「家族に送る」の画面にあります。</span></div></li></ol>`;
  } else {
    h = `家族から、<br><span class="hl">備えリスト</span>が届きました`;
    const who = g.o.family.map((f, i) => f.name || AGE_SHORT[f.age] || "家族").slice(0, 8).join("・");
    body = `<p class="fswho">${esc(who)}</p>${used ? `<div class="note" style="text-align:left"><b>今の内容と、入れかわります。</b><br>今の入力は消えて、元にもどせません。</div>` : ""}
      <button class="btn block a2go" data-act="fsYes">${used ? "入れかえる" : "この内容を入れる"}</button>`;
  }
  return `<div class="wz wzbg a2"><div class="wrap">${saveBar("hero")}${heroBand()}<main class="stack"><section class="card a2card">${h ? `<h2 class="wzq">${h}</h2>` : ""}${body}</section>
    ${g.copy && g.o ? `<p class="a2skip"><button class="linkbtn" data-act="fsHere">アプリに入れないで、ここで見る</button></p>` : `<p class="a2skip"><button class="linkbtn" data-act="fsNo">やめる</button></p>`}</main></div></div>`;
}
/* リンクから開いた時。中身は、読んだらすぐ、画面の上の住所から消す */
function getInit(){
  const link = location.href; if (!FS_ON || !fsFind(location.hash)) return;
  try{ history.replaceState(null, "", location.pathname); }catch(e){}
  const e = a2Env(); GET = {link, copy:!e.icon && (e.ios || e.line || e.app)}; A2 = false;
  fsRead(link).then(o => { if (GET && GET.link === link){ GET.o = o; render(false); } }).catch(() => { GET = null; a2Init(); render(false); toast("リンクが、途中で切れているようです。もう一度送ってもらってください"); });
}
addEventListener("hashchange", () => { if (fsFind(location.hash)){ getInit(); render(false); } });
async function fsTake(t){
  try{ const o = await fsRead(t); GET = {o}; render(false); window.scrollTo(0, 0); }
  catch(e){ toast(fsFind(t) ? "読めませんでした。もう一度コピーしてください" : "リンクが、まだコピーされていません"); }
}
Object.assign(ACT, {
  fsSend: t => { fsSend(t.dataset.k); },
  fsPaste: () => { GET = {paste:true}; render(false); window.scrollTo(0, 0); },
  fsPasteGo: async () => { let t; try{ t = await navigator.clipboard.readText(); }catch(e){ if (GET){ GET.box = true; render(); } return; } fsTake(t); },
  fsPasteBox: () => { const t = document.getElementById("fs-t"); fsTake(t ? t.value : ""); },
  fsCopy: async () => { try{ await navigator.clipboard.writeText(GET.link); GET.copied = true; render(); }catch(e){ toast("コピーできませんでした。LINEの文を長く押して、コピーしてください"); } },
  fsAdd: () => { A2 = true; render(false); window.scrollTo(0, 0); },
  fsHere: () => { GET.copy = false; render(false); window.scrollTo(0, 0); },
  fsYes: () => { if (GET && GET.o) fsApply(GET.o); },
  fsNo: () => { GET = null; render(false); window.scrollTo(0, 0); }
});

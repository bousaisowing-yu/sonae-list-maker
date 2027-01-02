/* ===== 家族に送る・家族からもらう ===== */
/* 入力した内容を小さくたたんで、リンクの「#」より後ろに入れ、使う人が選んだLINEやメールで送る。「#」より後ろは、ページを開いてもサーバーに届かない。
   アプリが自分で外に送ることはしない（送り先を選んで送るのは、使う人）。
   もらった人は、リンクを押すだけで、中身の入ったアプリが開く。もう入力がある時だけ、入れかえる前に聞く。
   iPhone は、Safari に入れた内容が、アイコンから開いたアプリに引きつがれない。だから、もらったリンクは k/ のページで開く。k/ には manifest を付けていないので、ホーム画面に追加すると、その時の住所がそのままアイコンの行き先になる。
   追加の案内を出している間だけ、住所の「#」の後ろに今の中身を入れておき、アイコンから初めて開いた時に、それを読む。2回目からは読まない（古い中身で上書きしない）。
   もう前からアイコンで使っている人は、LINEの文をコピーして、アプリの中で貼りつける */
let GET = null;          /* もらう画面：{link, k, o} は、リンクから開いた時。{paste} は、アプリの中で貼りつける時。保存しない */
let FS_LINK = null;      /* 送るリンク（押してすぐ共有の画面を出せるように、先に作っておく）：{url} か {err} */
const FS_MAX = 9000;     /* LINEで1回に送れる長さ（1万字ほど）に、入るように */
const fsB64 = b => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const fsUn64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const fsPipe = async (b, t) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
/* 何も入れていない所は、送らない */
const fsDiff = (o, d) => { const r = {}; for (const k in o){ const a = o[k], b = d ? d[k] : undefined;
  if (JSON.stringify(a) === JSON.stringify(b)) continue;
  r[k] = a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b) ? fsDiff(a, b) : a; } return r; };
/* いつも、入れた内容を全部、そのまま送る（2026-12-31に本人が決めた：「家族やからそのまま送るで良い」）。画面の開き具合などだけは送らない */
function fsFull(){ const o = snapshot(); delete o.ui; delete o.seedTop; return o; }
async function fsMake(o){
  const b = new TextEncoder().encode(JSON.stringify(fsDiff(o, defaults())));
  const c = typeof CompressionStream === "function" ? "1" + fsB64(await fsPipe(b, new CompressionStream("deflate"))) : "0" + fsB64(b);
  return location.origin + location.pathname.replace(/k\/(index\.html)?$/, "").replace(/index\.html$/, "") + (TRY ? "" : "k/") + "?openExternalBrowser=1#k=" + c;   /* openExternalBrowser：LINEの中ではなく、SafariやChromeで開く */
}
/* もらった内容は、だれが作ったリンクか分からない。画面をこわす記号は、全部、大きい文字に変える */
const fsSafe = v => typeof v === "string" ? v.replace(/[<>"'&`\\]/g, c => ({"<":"＜", ">":"＞", '"':"”", "'":"’", "&":"＆", "`":"｀", "\\":"￥"}[c])) : Array.isArray(v) ? v.map(fsSafe) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k]) => !/[<>"'&`\\]/.test(k) && k !== "__proto__").map(([k, x]) => [k, fsSafe(x)])) : v;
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
  const bak = S, k = GET && GET.k;
  try{ S = migrate(merge(defaults(), o)); S.ui.wiz = null; S.ui.wizDone = true; S.sowDone = true; GET = null; A2 = false; ["koto","mono","data","home"].forEach(t => { S.ui.tab = t; render(false); }); }
  catch(e){ S = bak; GET = null; render(false); toast("この内容は、入れられませんでした"); return; }
  gotAdd(k); save(); window.scrollTo(0, 0); toast("もらった内容が、入りました");
}
/* 送る画面 */
function fsPrep(){ FS_LINK = null; const show = l => { FS_LINK = l; if (S.ui.tab === "send") render(); }; fsMake(fsFull()).then(url => show({url}), () => show({err:true})); }
function screenSend(){
  if (!FS_LINK) fsPrep();
  const l = FS_LINK || {}, long = l.err || (l.url && l.url.length > FS_MAX);
  return pageHead("家族に送る", "今の内容を、そのまま送れます。")
  + (S.family.length ? `<section class="card stack fsbox">
      <p><b>入力した内容が、全部入ります。<br>家族だけに送ってください。</b></p>
      ${long ? `<button class="btn block big" data-act="expJson">ファイルで送る</button><p>内容が多いので、リンクではなく、ファイルで送ります。もらった人は、最初のページか「設定」から、そのファイルを選びます。</p>`
        : `<button class="btn block big" data-act="fsSend" ${l.url ? "" : "disabled"}>LINEなどで送る</button>`}
      <p>あとで変えた時は、もう一度送ってください。</p></section>` : `<section class="card stack"><p class="small">先に、最初の質問に答えて、リストを作ってください。</p></section>`)
  + `<p class="a2skip"><button class="linkbtn" data-act="fsPaste">家族からもらった内容を入れる</button></p>`;
}
async function fsSend(){
  const url = FS_LINK && FS_LINK.url; if (!url) return;
  const text = "わが家の備えリストを送ります。\n下のリンクを押してください。\n" + url;
  if (navigator.share && (IS_IOS || /Android/.test(navigator.userAgent))){
    try{ await navigator.share({text}); msDid("send"); return; }catch(e){ if (e && e.name === "AbortError") return; }
  }
  try{ await navigator.clipboard.writeText(text); toast("コピーしました。LINEやメールに貼りつけて送ってください"); msDid("send"); }catch(e){ toast("送れませんでした。もう一度押してください"); }
}
/* もらう画面 */
function getShell(){
  const used = a2Used(), g = GET;
  let h, body;
  if (g.paste){
    h = `家族からもらった<br><span class="hl">内容を入れる</span>`;
    body = `<ol class="a2steps"><li><div><b>LINEなどに届いた文を長く押して、コピーする</b><span>もうコピーした人は、2へ進みます。</span></div></li>
      <li><div><b>下のボタンを押す</b><span>「ペースト」と出たら、それも押します。</span></div></li></ol>
      <button class="btn block a2go" data-act="fsPasteGo">貼りつける</button>
      ${g.box ? `<textarea id="fs-t" rows="3" placeholder="ここに貼りつける" style="margin-top:14px"></textarea><button class="btn block" style="margin-top:8px" data-act="fsPasteBox">この内容を入れる</button>` : ""}`;
  } else if (!g.o){
    h = "開いています"; body = `<p class="a2lead">少し待ってください。</p>`;
  } else {
    h = `家族から、<br><span class="hl">備えリスト</span>が届きました`;
    const who = g.o.family.map((f, i) => f.name || AGE_SHORT[f.age] || "家族").slice(0, 8).join("・");
    body = `<p class="fswho">${esc(who)}</p>${used ? `<div class="note" style="text-align:left"><b>今の内容と、入れかわります。</b><br>今の入力は消えて、元にもどせません。</div>` : ""}
      <button class="btn block a2go" data-act="fsYes">${used ? "入れかえる" : "この内容を入れる"}</button>`;
  }
  return `<div class="wz wzbg a2"><div class="wrap">${saveBar("hero")}${heroBand()}<main class="stack"><section class="card a2card">${h ? `<h2 class="wzq">${h}</h2>` : ""}${body}</section>
    <p class="a2skip"><button class="linkbtn" data-act="fsNo">やめる</button></p></main></div></div>`;
}
/* 一度入れたリンクの印（中身ではなく、短い数だけ）。同じリンクをまた開いた時に、あとから変えた内容を、古い中身で上書きしないため */
const GOTKEY = KEY + ":got";
const gotSig = k => { let a = 5381, b = 52711; for (let i = 0; i < k.length; i++){ const c = k.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); };
const gotAll = () => { try{ const x = JSON.parse(store().getItem(GOTKEY)); return Array.isArray(x) ? x : []; }catch(e){ return []; } };
const gotHas = k => gotAll().includes(gotSig(k));
const gotAdd = k => { if (!k || gotHas(k)) return; try{ store().setItem(GOTKEY, JSON.stringify(gotAll().concat(gotSig(k)).slice(-30))); }catch(e){} };
/* k/ のページで、追加の案内を出している間だけ、今の中身を住所に入れる。閉じたら消す（ページを人に送った時に、中身まで送らないため） */
let KH = "", KB = false;   /* KH：住所に入れた中身。"-" は、長くて入れられない時（前と同じ、ファイルに残す手順を出す） */
const kUrl = h => { try{ history.replaceState(null, "", location.pathname + h); }catch(e){ KH = "-"; } };
function kSync(){
  if (!KP || a2Env().icon) return;
  if (!(A2 && a2Used())){ KH = ""; if (fsFind(location.hash)) kUrl(""); return; }
  if (KH || KB) return;
  KB = true; const end = h => { KB = false; if (!A2) return; KH = h && h.length <= FS_MAX ? h : "-"; if (KH !== "-"){ gotAdd(fsFind(h)); kUrl(h); } render(false); };
  fsMake(fsFull()).then(u => end(u.slice(u.indexOf("#"))), () => end(""));
}
/* リンクから開いた時。中身は、読んだらすぐ、画面の上の住所から消す */
function getInit(){
  const link = location.href, k = fsFind(location.hash), e = a2Env(), used = a2Used();
  if (KP && !k && !used && !e.icon){ location.replace("../"); return; }
  if (!k) return;
  if (e.ios && !e.icon && !KP && !TRY){ location.replace("k/" + location.search + location.hash); return; }
  kUrl("");
  /* k/ から追加したアイコンは、開くたびに同じ住所で開く。読むのは、まだ何も入っていない、1回目だけ */
  if (KP && e.icon ? used || gotHas(k) : used && gotHas(k)){ A2 = false; return; }
  GET = {link, k}; A2 = false;
  fsRead(link).then(o => { if (GET && GET.link === link){ if (!a2Used()) return fsApply(o); GET.o = o; render(false); } }).catch(() => { GET = null; a2Init(); render(false); toast("リンクが、途中で切れているようです。もう一度送ってもらってください"); });
}
addEventListener("hashchange", () => { if (fsFind(location.hash)){ getInit(); render(false); } });
async function fsTake(t){
  try{ const o = await fsRead(t); GET = {o, k:fsFind(t)}; if (!a2Used()) return fsApply(o); render(false); window.scrollTo(0, 0); }
  catch(e){ toast(fsFind(t) ? "読めませんでした。もう一度コピーしてください" : "リンクが、まだコピーされていません"); }
}
Object.assign(ACT, {
  fsSend: () => { fsSend(); },
  fsPaste: () => { GET = {paste:true}; render(false); window.scrollTo(0, 0); },
  fsPasteGo: async () => { let t; try{ t = await navigator.clipboard.readText(); }catch(e){ if (GET){ GET.box = true; render(); } return; } fsTake(t); },
  fsPasteBox: () => { const t = document.getElementById("fs-t"); fsTake(t ? t.value : ""); },
  fsYes: () => { if (GET && GET.o) fsApply(GET.o); },
  fsNo: () => { GET = null; render(false); window.scrollTo(0, 0); }
});

/* ===== ミッション：使い方を、やりながら覚える（備えるコト・備えるモノを、初めて開いた時に出す） ===== */
/* 決まり：
   ・「〜しよう」という小さな目標を並べ、1つできるたびに ✓ が付く（2027-01-02に本人が決めた）。1つずつ区切るので、途中でやめて、あとで続きからできる
   ・1つの場面に、明るい所を1つと、短い文を1つだけ
   ・順番は、読む → やる・入力する → できたら「完了」。やる前に「完了」を押すように見せない（2027-01-02に本人が「開いてすぐ完了なん？」）
   ・本物のボタンを本当に押す。押したあとの動きは、本物とまったく同じにする。小さな画面を勝手に閉じたり、一覧を勝手に切りかえたりしない（2027-01-02に本人が「実際と違うから難しい」「パッと切り替わりすぎ」）
   ・押したら、案内をいったん消して、本物の変化をそのまま見せる。少し待ってから、次の案内を、ふわっと出す（T_SEE）
   ・案内の間は、明るい所しか押せない。入れる物は、例としてアプリが入れる
   ・練習なので、1つ終わるたびに、全部始める前に戻す（tourBack）。案内の間は保存もしない（03 の saveNow）ので、途中で閉じても、入力は変わらない
   ・S.ui.tour[画面] = {d:できたミッション, n:全部の数, off:1 なら続きのボタンを出さない}。ミッションの一覧は、初めて開いた時に1回だけ、自分から出る。続きは、画面の上の「ミッション」から（msLine）
   ・一覧が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。次に開いた時から出る
   ・「使い方」の画面から、はじめからやり直せる（tourAgain）
   1つのミッション = [印, 名前, 場面を作る関数（今の画面でできない時は null。その時は一覧に出さない）, 途中で見せるほかの画面]
   1つの場面 = {at:明るくする所, t:文, tap:1 ならそこを押して進む（ない時は「次へ」）, eg:案内を出す前に、例を入れる, pre:場所を探す前に、画面を整える, sh:小さな画面の中, fx:画面を動かさない}。at が見つからない場面は、とばす */
const T_SEE = 900, T_TOAST = 1700, T_IN = 300;   /* 変化を見せる時間（下に知らせが出る時は長く）、案内が出る時間 */
const tq = s => document.querySelector(s), T_CLOSE = () => tq("#sheet .shft .btn.ghost:last-child"), tVt = on => () => tq(`#app .vtabs .vt${on ? ".ok" : ":not(.ok)"}`);
const mRow = k => { const e = tq(`#app .vpanel .okb[data-k="${k}"]`) || tq(`#app .vpanel [data-id="k|${k}"]`); return e && (e.closest(".nrow") || e); };
/* はずす練習（コトもモノも同じ）。hd：題の「はずす」、bt：その行の「はずす」 */
const tCut = (w, hd, bt) => [
  {at:hd, tap:1, t:`いらない${w}は、リストから<br>はずせます。<b>はずす</b>を押します`},
  {at:bt, tap:1, t:"行の右の、<b>はずす</b>を押します"},
  {at:bt, t:"はずれました。まちがえた時は、<br><b>もどす</b>で元に戻ります"},
  {at:() => tq("#app .cuth.on"), tap:1, t:"終わったら、<br><b>終わる</b>を押します"}];
const MISSION = {
  koto: [
    ["do", "備えるコトを、1つやってみよう", () => tq("#app .vpanel .kcard .kopen") && [
      {at:() => tq("#app .vpanel .kcard .kopen"), tap:1, t:"<b>名前</b>を押してみてください"},
      {sh:1, at:() => { const e = tq("#sheet .shbody .howlist"); return e && e.parentNode; }, t:"まず、<b>何をするか</b>を読んで、<br>実際にやってみます"},
      {sh:1, at:() => tq("#sheet .shbody .btn:not(.ghost)"), t:"やって分かったことを、<br><b>ここから入力</b>します"},
      {sh:1, at:() => tq("#sheet .kst label:last-of-type") || tq("#sheet button.kst"), tap:1, t:"ぜんぶできたら、<b>完了</b>です。<br>今は練習で、押してみてください"},
      {sh:1, at:T_CLOSE, tap:1, t:"完了になりました。<br><b>閉じる</b>を押します"},
      {at:tVt(1), t:"できたコトは、<br><b>ここ</b>に移りました"}]],
    ["add", "備えるコトを、追加しよう", () => { let id = "";
      return tq("#app .vpanel .lsec h3 [data-id='k:+']") && [
      {at:() => tq("#app .vpanel .lsec h3 [data-id='k:+']"), tap:1, t:"備えるコトは、ほかにもたくさん<br>あります。<b>追加</b>を押します"},
      {sh:1, at:() => tq("#sheet .obox .obtn[aria-expanded=false]"), tap:1, t:"<b>種類の名前</b>を押すと、開きます"},
      {sh:1, at:() => { const e = tq("#sheet .obox .wantb:not(.on)"); if (e && !id) id = e.dataset.id; return e; }, tap:1, t:"わが家に必要なコトの、<br><b>追加</b>を押します"},
      {sh:1, at:T_CLOSE, tap:1, t:"選び終わったら、<br><b>閉じる</b>を押します"},
      {at:() => document.getElementById("kc-" + id), t:"リストに入りました"}]; }],
    ["cut", "備えるコトを、はずしてみよう", () => {
      const l = [...document.querySelectorAll("#app .vpanel .lsec:first-of-type .kcard")].map(e => e.id).filter(i => !/^kc-(ask-all|c\d|u)/.test(i)), id = l[l.length - 1], hd = () => tq("#app .cuth"); if (!id || !hd()) return null;
      return tCut("コト", hd, () => { const e = document.getElementById(id); return e && e.querySelector(".cutr"); }); }]],
  mono: [
    ["reg", "備えているモノを、登録しよう", () => {
      /* 聞かれることが少ない物で見せる（飲料水なら、数と期限の2つ） */
      const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .nrow .okb:not(.plus)")].map(e => all.find(x => x.key === e.dataset.k)).filter(r => r && !r.custom), r = l.find(x => !stockKind(x) && hasQ(x) && hasExp(x)) || l.find(x => askSteps(x).length > 1) || l[0]; if (!r) return null;
      const k = r.key, W = {n:"品名", q:"数", exp:"期限", kcal:"カロリー", ml:"作れる量"}, L = askSteps(r), V = {n:STOCK_EX[r.m.id] || shortName(r.name), q:"6", exp:new Date().getFullYear() + 2 + "-04", kcal:"300", ml:"200"}, got = ["q", "exp"].filter(f => L.includes(f)).map(f => `<b>${W[f]}</b>`).join("と");
      const put = f => { if (stockKind(r)) (ITEM_DRAFT[k] = ITEM_DRAFT[k] || {})[f] = V[f]; else (S.mono[k] = S.mono[k] || {})[f === "q" ? "qty" : f] = V[f]; render(true); };
      return [
      {at:() => tq("#app .mtabs"), t:"備えるモノは、<br><b>3つ</b>に分かれています"},
      {at:() => tq(`#app .vpanel .okb[data-k="${k}"]`), tap:1, t:"家に用意できたら、<b>○</b>です。<br>今は練習で、押してみてください"}]
      .concat(L.map((f, i) => ({sh:1, eg:() => put(f), tap:1, at:() => tq("#sheet .shft .btn:not(.ghost)"), t:`<b>${W[f]}</b>を入れて、<b>${i === L.length - 1 ? "備えた" : "次へ"}</b>を押します`})))
      .concat(stockKind(r) && LIST_IDS.has(r.m.id) ? [{sh:1, at:T_CLOSE, tap:1, t:"登録できました。<br><b>閉じる</b>を押します"}] : [])   /* 缶詰などは、続けて入れられるように、小さな画面が開いたまま */
      .concat([
      {at:tVt(1), tap:1, t:`登録できました。<br><b>「${W_DONE}」</b>を押します`},
      {pre:() => { if (S.ui.mfold && Object.keys(S.ui.mfold).length){ S.ui.mfold = {}; render(true); } }, at:() => mRow(k), t:`入れた${got || "モノ"}が、<br>ここに出ます`}]); }],
    ["exp", "期限が近いモノを、見てみよう", () => {
      const l = monoRowsAll().filter(r => r.pl === "s" && !r.custom && rowNeed(r) && hasExp(r)), r = l.find(x => !stockKind(x)) || l[0]; if (!r || !tq("#app .need")) return null;
      /* 期限が10日後の物を、例として1つ入れる。本物の知らせが、そのまま出る */
      const near = () => { const d = new Date(); d.setDate(d.getDate() + 10); stockAdd(r, {n:stockKind(r) ? STOCK_EX[r.m.id] : "", q:"6", exp:[d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-")}, true); render(true); };
      return [
      {pre:near, at:() => tq("#app .need .expln"), t:`期限の<b>${(EXP_WHEN.find(x => x[0] === String(S.expFrom)) || EXP_WHEN[2])[1]}</b>になると、<br>ここに出ます`},
      {fx:1, at:() => tq("#app .tabbar [data-tab=home]"), tap:1, t:"ホームにも出ます。<br><b>ホーム</b>を押してみてください"},
      {at:() => tq("#expbox .expln"), tap:1, t:"一番上に出ました。<br><b>押して</b>みてください"},
      {fx:1, at:() => tq(".expop .explist"), t:"期限が近いモノを、<br>まとめて見られます"}]; }, ["home"]],
    ["add", "備えるモノを、追加しよう", () => { let k = "";
      const b = () => [...document.querySelectorAll("#app .vpanel .lsec h3 [data-act=toggle].addb")].find(e => monoCand("s", "").some(x => inBlock(x, e.dataset.id.slice(2).split("@")[0], "s")));
      return b() && [
      {at:b, tap:1, t:"ほかのモノは、<b>追加</b>の中に<br>あります。押してみてください"},
      {sh:1, at:() => { const e = tq("#sheet .addl .wantb:not(.on)"); if (e && !k) k = e.dataset.k; return e; }, tap:1, t:"わが家に必要なモノの、<br><b>追加</b>を押します"},
      {sh:1, at:T_CLOSE, tap:1, t:"選び終わったら、<br><b>閉じる</b>を押します"},
      {at:() => mRow(k), t:"リストに入りました"}]; }],
    ["cut", "備えるモノを、はずしてみよう", () => {
      /* まだ備えていない物がある、水ではないまとまりの、一番下の物 */
      const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .lsec")].map(e => { const h = e.querySelector(".cuth"), o = [...e.querySelectorAll(".okb:not(.plus)")].map(x => x.dataset.k).filter(k => { const r = all.find(x => x.key === k); return r && !r.custom && !rowDone(r, ""); }); return h && o.length ? [h.dataset.key, o[o.length - 1]] : null; }).filter(Boolean), c = l.find(x => x[0] !== "water") || l[0]; if (!c) return null;
      return tCut("モノ", () => tq(`#app .cuth[data-key="${c[0]}"]`), () => tq(`#app .vpanel .cutr[data-id="${c[1]}"]`)); }]]
};
const tour = {page:"", id:"", i:0, l:[], h:0, s:null, bak:"", dr:"", pgs:[]};
const tourOn = () => !!tour.page, msOf = p => (S.ui.tour || {})[p], msOn = () => !!document.getElementById("mis");
const msSet = (p, o) => { S.ui.tour = Object.assign({}, S.ui.tour, {[p]:Object.assign({d:[], n:0}, msOf(p), o)}); };
/* ミッションは、「これから備える」の一覧（モノは備蓄）から始める */
function msReady(p){
  const k = p === "mono" ? "mdone" : "kdone"; if (S.ui.tab === p && !S.ui.cut && !S.ui[k] && (p !== "mono" || (S.ui.mtab || "s") === "s")) return;
  S.ui.tab = p; S.ui.cut = null; S.ui[k] = false; if (p === "mono") S.ui.mtab = "s"; closePops(); render(true);
}
/* ntipTry（16f-name-tip.js）が、ほかの小さな画面がない時に呼ぶ。初めての時に、ミッションの一覧を出せたら true */
function tourStart(p){ return tourOn() || msOn() || (!!MISSION[p] && !msOf(p) && msShow(p)); }
/* ミッションの一覧。clr は、今できたミッション */
function msShow(p, clr){
  msHide(); msReady(p); const o = msOf(p) || {d:[]}, l = MISSION[p].filter(m => o.d.includes(m[0]) || m[2]()); if (!l.length) return false;   /* 一覧が空の時などは、出さない */
  const nx = l.find(m => !o.d.includes(m[0])), w = p === "mono" ? "モノ" : "コト"; msSet(p, {n:l.length}); save(); render(true);
  const e = document.createElement("div"); e.id = "mis"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "ミッション");
  e.innerHTML = `<div class="msbox" tabindex="-1"><h2>${clr ? nx ? "クリア！" : "ぜんぶクリア！" : `<small>備える${w}の</small>ミッション`}</h2><p>${clr && !nx ? "次は、わが家の分を入れましょう" : "練習なので、リストは変わりません"}</p>
    <ol>${l.map((m, i) => { const d = o.d.includes(m[0]); return `<li><button type="button" class="msr${d ? " ok" : m === nx ? " nx" : ""}${m[0] === clr ? " now" : ""}" data-m="${m[0]}"><i aria-hidden="true">${d ? "✓" : i + 1}</i><span>${m[1].replace("、", "、<wbr>")}</span>${d ? `<span class="vh">できました</span>` : ""}</button></li>`; }).join("")}</ol>
    <button type="button" class="btn block msgo">${!nx ? "使ってみる" : clr ? "次のミッションへ" : o.d.length ? "つづける" : "はじめる"}</button>${nx ? `<button type="button" class="mslater">あとで</button>` : ""}</div>`;
  const off = () => { msHide(); WIN_TO(0, 0); };
  e.querySelectorAll(".msr").forEach(b => b.onclick = () => msPlay(p, b.dataset.m)); e.querySelector(".msgo").onclick = () => nx ? msPlay(p, nx[0]) : off(); if (nx) e.querySelector(".mslater").onclick = off;
  document.body.appendChild(e); document.getElementById("app").inert = true; e.querySelector(".msbox").focus({preventScroll:true}); return true;
}
function msHide(){ const e = document.getElementById("mis"); if (e){ e.remove(); document.getElementById("app").inert = false; } }
/* 続きのボタン。ぜんぶできるか、×を押すまで、題の下に出す */
function msLine(p){ const o = msOf(p); return !o || o.off || o.d.length >= o.n ? "" : `<div class="msline"><button type="button" data-act="msOpen" data-id="${p}"><b>ミッション</b><span>${o.d.length}／${o.n}</span><i aria-hidden="true">›</i></button><button type="button" class="x" data-act="msOff" data-id="${p}" aria-label="ミッションを、出さないようにする">×</button></div>`; }
function msPlay(p, id){
  if (tourOn()) return; const m = MISSION[p].find(x => x[0] === id); msHide(); flushSave(); const bak = JSON.stringify(S), dr = JSON.stringify(ITEM_DRAFT); msReady(p);
  const l = m[2](); if (!l){ msShow(p); return; }
  Object.assign(tour, {page:p, id, i:0, l, s:S, bak, dr, pgs:[p].concat(m[3] || [])});
  const e = document.createElement("div"); e.id = "tour"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", m[1]);
  e.innerHTML = `<button type="button" class="thole"></button><div class="tbox" tabindex="-1"><i class="tarr" aria-hidden="true"></i><p class="ttx" aria-live="polite"></p><div class="tft"><button type="button" class="tskip">やめる</button><span class="tn"></span><button type="button" class="btn tnext"></button></div></div>`;
  e.querySelector(".thole").onclick = tourNext; e.querySelector(".tnext").onclick = tourNext; e.querySelector(".tskip").onclick = tourEnd;
  document.body.appendChild(e); document.getElementById("app").inert = true;
  tourShow();
}
function tourNext(){
  const s = tour.l[tour.i], e = document.getElementById("tour"); if (!s || !e || !e.classList.contains("on") || e.classList.contains("hit")) return;
  if (!s.tap && tour.i === tour.l.length - 1) return tourEnd(true);
  if (!s.tap){ e.classList.remove("on"); tour.i++; return tourWait(T_IN, tourShow); }
  /* 押した所を少し光らせ、案内を消しきってから、本物のボタンを押す（前の案内が、変わったあとの画面に重ならないように） */
  e.classList.add("hit"); tourWait(220, () => { e.classList.remove("on"); tourWait(200, () => {
    const at = s.at(), app = document.getElementById("app"), o = document.getElementById("toast"); if (o) o.style.display = "none";
    e.classList.remove("hit"); app.inert = false; if (at) (at.querySelector("input") || at).click(); if (!tourOn()) return; app.inert = true; tour.i++;
    const o2 = document.getElementById("toast"); tourWait(o2 && o2.style.display !== "none" ? T_TOAST : T_SEE, tourShow); }); });
}
const tourWait = (ms, f) => { clearTimeout(tour.h); tour.h = setTimeout(() => { if (tourOn()) f(); }, ms); };
/* 始める前の中身に戻す。ほかの画面に変わっていた時は、その画面のまま。案内の間に、S が別の中身（もらったデータなど）に入れかわっていたら、さわらない */
function tourBack(){
  const t = S.ui.tab; if (S !== tour.s) return;
  Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(tour.bak)); S.ui.tab = t;
  Object.keys(ITEM_DRAFT).forEach(k => delete ITEM_DRAFT[k]); Object.assign(ITEM_DRAFT, JSON.parse(tour.dr)); KPIN = {}; CPIN = {}; addStart(""); REG1.id = ""; EXP_PART = {}; EXP_POP = false;
}
/* 片づけて、元に戻す。下の知らせの「もどす」は、練習の分なので、一緒に消す */
function tourDrop(){ const e = document.getElementById("tour"), o = document.getElementById("toast"); if (e) e.remove(); if (o) o.style.display = "none"; clearTimeout(tour.h); tourBack(); tour.page = ""; tour.s = null; document.getElementById("app").inert = false; }
/* 終わり。最後まで見た時（done）は ✓ を付けて、ミッションの一覧に戻る。「やめる」の時は、画面の上の「ミッション」から、また続けられる */
function tourEnd(done){
  const p = tour.page, id = tour.id; if (!p) return; tourDrop(); S.ui.tab = p; closePops(); SH_Y = null;
  if (done === true) msSet(p, {d:[...new Set(msOf(p).d.concat(id))]});
  save(); render(true); WIN_TO(0, 0); if (done === true) msShow(p, id);
}
/* 場所を合わせてから、案内を出す。画面を動かす時と、例を入れる時は、それが見えてから出す */
function tourShow(){
  const s = tour.l[tour.i]; if (!s) return tourEnd(true); let w = 30; if (s && s.pre){ s.pre(); w = 900; }
  const at = s && s.at(); if (!at){ tour.i++; return tourShow(); }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (s.sh){ const b = at.closest(".shbody"), r = at.getBoundingClientRect(), v = b && b.getBoundingClientRect(); if (b && (r.top < v.top || r.bottom > v.bottom)){ at.scrollIntoView({block:at.offsetHeight > b.clientHeight ? "start" : "center", behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 550); } }
  else if (!s.fx){ const r = at.getBoundingClientRect(), y = innerHeight * .36 - r.height / 2; if (r.top < barBottom() + 60 || r.bottom > innerHeight * .68){ WIN_TO({left:0, top:Math.max(0, scrollY + r.top - y), behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 650); } }
  if (s.eg){ s.eg(); w = Math.max(w, 700); }
  tourWait(w, tourIn);
}
function tourIn(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole"), o = document.getElementById("toast");
  if (o) o.style.display = "none";
  tx.innerHTML = s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${tour.i + 1}／${tour.l.length}`;
  nx.textContent = last ? "できた" : "次へ"; nx.hidden = !!s.tap; ho.classList.toggle("tap", !!s.tap); e.classList.toggle("lt", !!s.eg); ho.tabIndex = s.tap ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
  e.querySelector(".tskip").style.visibility = last ? "hidden" : ""; tourPut(); e.classList.add("on"); e.querySelector(".tbox").focus({preventScroll:true});
}
function tourPut(){
  const e = document.getElementById("tour"), s = tour.l[tour.i], at = tourOn() && e && s.at(); if (!at) return;
  const vis = s.sh && at.closest(".shbody"), r = at.getBoundingClientRect(), v = vis ? vis.getBoundingClientRect() : {top:0, bottom:innerHeight}, g = vis === at ? 0 : 6, W = innerWidth, H = innerHeight;
  const x0 = Math.max(4, r.left - g), x1 = Math.min(W - 4, r.right + g), y0 = Math.max(4, v.top, r.top - g), y1 = Math.min(H - 4, v.bottom, r.bottom + g), ho = e.querySelector(".thole"), b = e.querySelector(".tbox"), a = e.querySelector(".tarr");
  Object.assign(ho.style, {left:x0 + "px", top:y0 + "px", width:x1 - x0 + "px", height:y1 - y0 + "px"}); ho.classList.toggle("rd", x1 - x0 < 70 && y1 - y0 < 70);
  const bh = b.offsetHeight, bw = b.offsetWidth, up = y1 + 16 + bh > H - 8 && y0 - 16 - bh > 8, cx = (x0 + x1) / 2, bx = Math.min(W - bw - 10, Math.max(10, cx - bw / 2));
  b.style.left = bx + "px"; b.style.top = Math.min(H - bh - 8, up ? y0 - 16 - bh : y1 + 16) + "px"; b.classList.toggle("up", up);
  a.style.left = Math.min(bw - 34, Math.max(18, cx - bx - 8)) + "px";
}
["resize", "orientationchange"].forEach(n => window.addEventListener(n, () => { if (tourOn()) setTimeout(tourPut, 60); }));
["touchmove", "wheel"].forEach(n => document.addEventListener(n, e => { if (tourOn() && e.cancelable && !(e.touches && e.touches.length > 1)) e.preventDefault(); }, {passive:false}));
document.addEventListener("keydown", e => { if (e.key === "Escape" && (tourOn() || msOn())){ e.stopImmediatePropagation(); if (tourOn()) tourEnd(); else msHide(); } }, true);
Object.assign(ACT, {
  msOpen: t => msShow(t.dataset.id),
  msOff: t => { msSet(t.dataset.id, {off:1}); save(); render(true); toast("ミッションは、「使い方」からまたできます"); },
  /* 「使い方」から、はじめからやり直す。コトのあと、備えるモノを開くと、モノのミッションも出る */
  tourAgain: () => { S.ui.tour = {}; go("koto"); }
});

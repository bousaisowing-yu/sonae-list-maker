/* ===== 使い方を順番に教える案内（備えるコト・備えるモノを、初めて開いた時だけ） ===== */
/* 決まり：
   ・1つの場面に、明るい所を1つと、短い文を1つだけ
   ・順番は、読む → やる・入力する → できたら「完了」。やる前に「完了」を押すように見せない（2027-01-02に本人が「開いてすぐ完了なん？」）
   ・本物のボタンを本当に押す。押したあとの動きは、本物とまったく同じにする。小さな画面を勝手に閉じたり、一覧を勝手に切りかえたりしない（2027-01-02に本人が「実際と違うから難しい」「パッと切り替わりすぎ」）
   ・押したら、案内をいったん消して、本物の変化をそのまま見せる。少し待ってから、次の案内を、ふわっと出す（T_SEE）
   ・案内の間は、明るい所しか押せない。入れる物は、例としてアプリが入れる
   ・案内で変わった所は、終わった時に、全部始める前に戻す（tourBack）。案内の間は保存もしない（03 の saveNow）ので、途中で閉じても、入力は変わらない
   ・最後まで見るか、「とばす」を押すと、S.ui.tour に印が付いて、もう出ない。途中でアプリを閉じた時は、次に開いた時に、最初から出る
   ・案内が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。次に開いた時から出る
   ・「使い方」の画面から、もう一度見られる（tourAgain）
   1つの場面 = {at:明るくする所, t:文, tap:1 ならそこを押して進む（ない時は「次へ」）, eg:案内を出す前に、例を入れる, pre:場所を探す前に、画面を整える, sh:小さな画面の中}。at が見つからない場面は、とばす */
const T_SEE = 900, T_TOAST = 1700, T_IN = 300;   /* 変化を見せる時間（下に知らせが出る時は長く）、案内が出る時間 */
const tq = s => document.querySelector(s), T_CLOSE = () => tq("#sheet .shft .btn.ghost:last-child");
const T_END = w => `わが家に必要な${w}を<b>追加</b>します。<br>練習で押した分は、元に戻ります`;
const TOUR = {
  koto: () => tq("#app .vpanel .kcard .kopen") && [
    {at:() => tq("#app .vpanel .kcard .kopen"), tap:1, t:"<b>名前</b>を押してみてください"},
    {sh:1, at:() => { const e = tq("#sheet .shbody .howlist"); return e && e.parentNode; }, t:"まず、<b>何をするか</b>を読んで、<br>実際にやってみます"},
    {sh:1, at:() => tq("#sheet .shbody .btn:not(.ghost)"), t:"やって分かったことを、<br><b>ここから入力</b>します"},
    {sh:1, at:() => tq("#sheet .kst label:last-of-type") || tq("#sheet button.kst"), tap:1, t:"ぜんぶできたら、<b>完了</b>です。<br>今は練習で、押してみてください"},
    {sh:1, at:T_CLOSE, tap:1, t:"完了になりました。<br><b>閉じる</b>を押します"},
    {at:() => tq("#app .vtabs .vt.ok"), t:"できたコトは、<br><b>ここ</b>に移りました"},
    {at:() => tq("#app .vpanel .lsec h3 [data-id='k:+']"), tap:1, t:"備えるコトは、ほかにもたくさん<br>あります。<b>追加</b>を押してみてください"},
    {sh:1, at:() => tq("#sheet .obox .obtn[aria-expanded=false]"), tap:1, t:"<b>種類の名前</b>を押すと、開きます"},
    {sh:1, at:() => tq("#sheet .obox .wantb"), t:T_END("コト")}],
  mono: () => {
    /* 聞かれることが少ない物で見せる（飲料水なら、数と期限の2つ） */
    const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .nrow .okb:not(.plus)")].map(e => all.find(x => x.key === e.dataset.k)).filter(r => r && !r.custom), r = l.find(x => !stockKind(x) && hasQ(x) && hasExp(x)) || l.find(x => askSteps(x).length > 1) || l[0]; if (!r) return null;
    const k = r.key, pl = r.pl, fid = cutWho(), W = {n:"品名", q:"数", exp:"期限", kcal:"カロリー", ml:"作れる量"}, L = askSteps(r), V = {n:STOCK_EX[r.m.id] || shortName(r.name), q:"6", exp:new Date().getFullYear() + 2 + "-04", kcal:"300", ml:"200"};
    const row = () => { const e = tq(`#app .vpanel .okb[data-k="${k}"]`) || tq(`#app .vpanel [data-id="k|${k}"]`); return e && (e.closest(".nrow") || e); };
    /* 期限が近くなった時の見え方。今入れた分の期限を、10日後に変えて見せる（本物の知らせが、そのまま出る） */
    const near = () => { const x = rowItems(r).slice(-1)[0], d = new Date(); d.setDate(d.getDate() + 10); if (x) x.exp = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); render(true); };
    const add = () => [...document.querySelectorAll("#app .vpanel .lsec h3 [data-act=toggle].addb")].find(e => monoCand(pl, fid).some(x => inBlock(x, e.dataset.id.slice(2).split("@")[0], pl)));
    const put = f => { if (stockKind(r)) (ITEM_DRAFT[k] = ITEM_DRAFT[k] || {})[f] = V[f]; else (S.mono[k] = S.mono[k] || {})[f === "q" ? "qty" : f] = V[f]; render(true); };
    return [
    {at:() => tq("#app .mtabs"), t:"備えるモノは、<br><b>3つ</b>に分かれています"},
    {at:() => tq(`#app .vpanel .okb[data-k="${k}"]`), tap:1, t:"家に用意できたら、<b>○</b>です。<br>今は練習で、押してみてください"}]
    .concat(L.map((f, i) => ({sh:1, eg:() => put(f), tap:1, at:() => tq("#sheet .shft .btn:not(.ghost)"), t:`<b>${W[f]}</b>を入れて、<b>${i === L.length - 1 ? "備えた" : "次へ"}</b>を押します`})))
    .concat(!(stockKind(r) && LIST_IDS.has(r.m.id)) ? [] : [
    {sh:1, at:T_CLOSE, tap:1, t:"登録できました。<br><b>閉じる</b>を押します"},   /* 缶詰などは、続けて入れられるように、小さな画面が開いたまま */
    ]).concat([
    ]).concat(!L.includes("exp") ? [{at:row, t:"備えた数が出ました。<br>買い足した時は、<b>＋</b>を押します"}] : [
    {at:() => tq("#app .vtabs .vt.ok"), tap:1, t:"備えた数が出ました。<b>期限</b>は、<br><b>「備え完了」</b>で見られます"},
    {pre:() => { if (S.ui.mfold && Object.keys(S.ui.mfold).length){ S.ui.mfold = {}; render(true); } }, at:row, t:"入れた<b>期限</b>は、右に出ます"},
    {pre:near, at:() => tq("#app .need .expln"), t:`期限の<b>${(EXP_WHEN.find(x => x[0] === String(S.expFrom)) || EXP_WHEN[2])[1]}</b>になると、<br>ここと、<b>ホーム</b>の一番上に出ます`},
    {at:() => tq("#app .vtabs .vt:not(.ok)"), tap:1, t:"<b>「これから備える」</b>に戻ります"}]).concat([
    {at:add, tap:1, t:"ほかのモノは、<b>追加</b>の中に<br>あります。押してみてください"},
    {sh:1, at:() => tq("#sheet .addl .wantb"), t:T_END("モノ")}]); }
};
const tour = {page:"", i:0, l:[], h:0, s:null, bak:"", dr:""};
const tourDue = p => !!TOUR[p] && !(S.ui.tour || {})[p];
const tourOn = () => !!tour.page;
/* ntipTry（16f-name-tip.js）が、ほかの小さな画面がない時に呼ぶ。出せた時は true */
function tourStart(p){
  if (tourOn() || !tourDue(p)) return tourOn();
  if (S.ui.cut || viewDone(p)){ S.ui.cut = null; S.ui[p === "mono" ? "mdone" : "kdone"] = false; render(true); }
  const l = TOUR[p](); if (!l) return false;   /* 一覧が空の時などは、出さない */
  flushSave(); Object.assign(tour, {page:p, i:0, l, s:S, bak:JSON.stringify(S), dr:JSON.stringify(ITEM_DRAFT)});
  const e = document.createElement("div"); e.id = "tour"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "使い方の案内");
  e.innerHTML = `<button type="button" class="thole"></button><div class="tbox" tabindex="-1"><i class="tarr" aria-hidden="true"></i><p class="ttx" aria-live="polite"></p><div class="tft"><button type="button" class="tskip">とばす</button><span class="tn"></span><button type="button" class="btn tnext"></button></div></div>`;
  e.querySelector(".thole").onclick = tourNext; e.querySelector(".tnext").onclick = tourNext; e.querySelector(".tskip").onclick = tourEnd;
  document.body.appendChild(e); document.getElementById("app").inert = true;
  tourShow(); return true;
}
function tourNext(){
  const s = tour.l[tour.i], e = document.getElementById("tour"); if (!s || !e || !e.classList.contains("on") || e.classList.contains("hit")) return;
  if (tour.i === tour.l.length - 1) return tourEnd(true);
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
  const t = S.ui.tab; if (S !== tour.s || !tour.i) return;
  Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(tour.bak)); S.ui.tab = t;
  Object.keys(ITEM_DRAFT).forEach(k => delete ITEM_DRAFT[k]); Object.assign(ITEM_DRAFT, JSON.parse(tour.dr)); KPIN = {}; CPIN = {}; addStart(""); REG1.id = ""; EXP_PART = {};
}
/* 片づけて、元に戻す。印は付けないので、次に開いた時に、また出る */
function tourDrop(){ const e = document.getElementById("tour"); if (e) e.remove(); clearTimeout(tour.h); tourBack(); tour.page = ""; tour.s = null; document.getElementById("app").inert = false; }
/* 終わり。最後まで見た時（stay）は、開いている「追加」の画面を、そのまま残して、中を見てもらう */
function tourEnd(stay){
  const p = tour.page; if (!p) return; const id = stay === true ? sheetId() : "", op = S.ui.open; tourDrop();
  S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1});
  if (id){ S.ui.open = op; if (isAddId(id)) addStart(id); } else { closePops(); SH_Y = null; }
  save(); render(true); if (!id) WIN_TO(0, 0);
}
/* 場所を合わせてから、案内を出す。画面を動かす時と、例を入れる時は、それが見えてから出す */
function tourShow(){
  const s = tour.l[tour.i]; let w = 30; if (s && s.pre){ s.pre(); w = 900; }
  const at = s && s.at(); if (!at){ if (tour.i >= tour.l.length - 1) return tourEnd(true); tour.i++; return tourShow(); }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (s.sh){ const b = at.closest(".shbody"), r = at.getBoundingClientRect(), v = b && b.getBoundingClientRect(); if (b && (r.top < v.top || r.bottom > v.bottom)){ at.scrollIntoView({block:at.offsetHeight > b.clientHeight ? "start" : "center", behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 550); } }
  else { const r = at.getBoundingClientRect(), y = innerHeight * .36 - r.height / 2; if (r.top < barBottom() + 60 || r.bottom > innerHeight * .68){ WIN_TO({left:0, top:Math.max(0, scrollY + r.top - y), behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 650); } }
  if (s.eg){ s.eg(); w = Math.max(w, 700); }
  tourWait(w, tourIn);
}
function tourIn(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole"), o = document.getElementById("toast");
  if (o) o.style.display = "none";
  tx.innerHTML = s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${tour.i + 1}／${tour.l.length}`;
  nx.textContent = last ? "はじめる" : "次へ"; nx.hidden = !!s.tap; ho.classList.toggle("tap", !!s.tap); e.classList.toggle("lt", !!s.eg); ho.tabIndex = s.tap ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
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
document.addEventListener("keydown", e => { if (e.key === "Escape" && tourOn()){ e.stopImmediatePropagation(); tourEnd(); } }, true);
/* 「使い方」から、もう一度見る。コトの案内のあと、備えるモノを開くと、モノの案内も出る */
ACT.tourAgain = () => { S.ui.tour = {}; S.ui.mtab = "s"; go("koto"); };

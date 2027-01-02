/* ===== 使い方を順番に教える案内（備えるコト・備えるモノを、初めて開いた時だけ） ===== */
/* 決まり：1つの場面に、明るい所を1つと、短い文を1つだけ。本物の画面を本当に動かして、押したあとにどうなるかまで見せる（2027-01-02に本人が決めた）。
   ・案内の間は、明るい所しか押せない。入れる物は、例としてアプリが入れる
   ・案内で変わった所は、終わった時に、全部始める前に戻す（tourBack）。案内の間は保存もしない（03 の saveNow）ので、途中で閉じても、入力は変わらない
   ・最後まで見るか、「とばす」を押すと、S.ui.tour に印が付いて、もう出ない。途中でアプリを閉じた時は、次に開いた時に、最初から出る
   ・案内が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。次に開いた時から出る
   ・「使い方」の画面から、もう一度見られる（tourAgain）
   1つの場面 = {at:明るくする所, t:文, go:そこを押すと、すること（ない時は「次へ」で進む）, af:「次へ」で進む時に、すること, sh:小さな画面の中, lt:まわりを暗くしすぎない}。at が見つからない場面は、とばす */
const tq = s => document.querySelector(s), tourOpen = id => ACT.toggle({dataset:{id}});
const TOUR_END = "一覧に入りました。<br>練習で入れた物は、元に戻ります";
const TOUR = {
  koto: () => { const row = tq("#app .vpanel .kcard .kopen"), box = () => tq("#sheet .obox .obtn"), btn = () => tq("#sheet .shbody .btn:not(.ghost)"); if (!row) return null; const key = row.dataset.id, id = key.slice(2); return [
    {at:() => tq("#app .vpanel .kcard .kopen"), t:"<b>名前</b>を押してみてください", go:() => tourOpen(key)},
    {sh:1, at:() => btn() || tq("#sheet .shbody"), t:() => btn() ? "することを見て、<b>ここから入力</b>します" : "ここに、<b>すること</b>が出ます"},
    {sh:1, at:() => tq("#sheet .kst label:last-of-type") || tq("#sheet .kst"), t:"できたら、<b>完了</b>を押します。<br>押してみてください", go:() => { S.todo[id] = Object.assign({}, S.todo[id], {on:true, st:3, doneAt:todayStr()}); sheetClose(); S.ui.kdone = true; render(true); }},
    {at:() => document.getElementById("kc-" + id), t:"できたコトは、<br><b>「備え完了」</b>に移ります", af:() => { S.ui.kdone = false; render(true); }},
    {at:() => tq("#app .vpanel .lsec h3 .cuth"), t:"いらないコトは、<b>はずす</b>で外せます"},
    {at:() => tq("#app .vpanel .lsec h3 [data-id='k:+']"), t:"備えるコトは、<b>追加</b>の中にも<br>たくさんあります。押してみてください", go:() => tourOpen("k:+")},
    {sh:1, at:box, t:"種類ごとに分かれています。<br><b>種類の名前</b>を押してみてください", go:() => { const b = box(); if (b.getAttribute("aria-expanded") !== "true") ACT.toggle({dataset:{id:b.dataset.id}}); }},
    {sh:1, at:() => tq("#sheet .obox .wantb"), t:"わが家に必要なコトは、<b>追加</b>を<br>押します。押してみてください", go:() => ACT.kotoWant(tq("#sheet .obox .wantb"))},
    {sh:1, at:() => tq("#sheet .obox .wantb.on"), t:TOUR_END}]; },
  mono: () => {
    const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .nrow .okb:not(.plus)")].map(e => all.find(x => x.key === e.dataset.k)).filter(r => r && !r.custom), r = l.find(x => stockKind(x) && isKcal(x)) || l[0]; if (!r) return null;
    const k = r.key, pl = r.pl, fid = cutWho(), at = () => { const e = tq(`#app .vpanel .okb[data-k="${k}"]`) || tq(`#app .vpanel [data-id="k|${k}"]`); return e && (e.closest(".nrow") || e); }, W = {n:"品名", q:"数", exp:"期限", kcal:"カロリー", ml:"作れる量"}, L = askSteps(r);
    const add = () => [...document.querySelectorAll("#app .vpanel .lsec h3 [data-act=toggle].addb")].find(e => monoCand(pl, fid).some(x => inBlock(x, e.dataset.id.slice(2).split("@")[0], pl)));
    const eg = () => { const v = {n:STOCK_EX[r.m.id] || shortName(r.name), q:"5", exp:new Date().getFullYear() + 2 + "-04", kcal:"300", ml:"200"}; if (stockKind(r)) ITEM_DRAFT[k] = v; else { const st = (S.mono[k] = S.mono[k] || {}); L.forEach(f => { st[f === "q" ? "qty" : f] = v[f]; }); } };
    return [
    {at:() => tq("#app .mtabs"), t:"<b>置く場所</b>を、ここで選びます"},
    {at:() => tq(`#app .vpanel .okb[data-k="${k}"]`), t:"備えたら、<b>○</b>を押します。<br>押してみてください", go:() => { tourOpen("me" + k); eg(); render(true); }}]
    .concat(L.map((f, i) => { const z = i === L.length - 1; return {sh:1, lt:1, at:() => tq("#sheet .shft .btn:not(.ghost)"), t:`<b>${W[f]}</b>を入れて、<b>${z ? "備えた" : "次へ"}</b>を押します` + (i ? "" : "<br>分からない時は、空けたままで進めます"), go:z ? () => { ACT.stockOk({dataset:{k}}); if (sheetId()) sheetClose(); } : () => askMove(1)}; }))
    .concat([
    {at, t:"備えた数が出ます。<br>買い足した時は、<b>＋</b>を押します", af:() => { S.ui.mfold = {}; S.ui.mdone = true; render(true); }},
    {at, t:"<b>「備え完了」</b>にも入り、<br>期限も見られます", af:() => { S.ui.mdone = false; render(true); }},
    {at:() => tq("#app .vpanel .lsec h3 .cuth"), t:"いらないモノは、<b>はずす</b>で外せます"},
    {at:add, t:"ほかのモノは、<b>追加</b>の中にあります。<br>押してみてください", go:() => tourOpen(add().dataset.id)},
    {sh:1, at:() => tq("#sheet .addl .wantb"), t:"わが家に必要なモノは、<b>追加</b>を<br>押します。押してみてください", go:() => ACT.monoWant(tq("#sheet .addl .wantb"))},
    {sh:1, at:() => tq("#sheet .addl .wantb.on"), t:TOUR_END}]); }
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
  document.body.appendChild(e); document.getElementById("app").inert = true; document.body.classList.add("touring");
  tourShow(); return true;
}
function tourNext(){
  const s = tour.l[tour.i], n = tour.l[tour.i + 1]; if (!s) return;
  if (!n) return tourEnd(true);
  if (s.go) s.go(); else if (s.af) s.af(); else if (s.sh && !n.sh) sheetClose();
  tour.i++; tourShow();
}
/* 始める前の中身に戻す。ほかの画面に変わっていた時は、その画面のまま。案内の間に、S が別の中身（もらったデータなど）に入れかわっていたら、さわらない */
function tourBack(){
  const t = S.ui.tab; if (S !== tour.s || !tour.i) return;
  Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(tour.bak)); S.ui.tab = t;
  Object.keys(ITEM_DRAFT).forEach(k => delete ITEM_DRAFT[k]); Object.assign(ITEM_DRAFT, JSON.parse(tour.dr)); KPIN = {}; CPIN = {}; addStart(""); REG1.id = ""; EXP_PART = {};
}
/* 片づけて、元に戻す。印は付けないので、次に開いた時に、また出る */
function tourDrop(){ const e = document.getElementById("tour"); if (e) e.remove(); clearTimeout(tour.h); tourBack(); tour.page = ""; tour.s = null; document.getElementById("app").inert = false; document.body.classList.remove("touring"); }
/* 終わり。最後まで見た時（stay）は、開いている「追加」の画面を、そのまま残して、中を見てもらう */
function tourEnd(stay){
  const p = tour.page; if (!p) return; const id = stay === true ? sheetId() : "", op = S.ui.open; tourDrop();
  S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1});
  if (id){ S.ui.open = op; if (isAddId(id)) addStart(id); } else { closePops(); SH_Y = null; }
  save(); render(true); if (!id) WIN_TO(0, 0);
}
function tourShow(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), at = s.at(); if (!at){ if (s.af) s.af(); if (tour.i >= tour.l.length - 1) return tourEnd(true); tour.i++; return tourShow(); }
  const last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole");
  tx.innerHTML = typeof s.t === "function" ? s.t() : s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${tour.i + 1}／${tour.l.length}`;
  nx.textContent = last ? "はじめる" : "次へ"; nx.hidden = !!s.go; ho.classList.toggle("tap", !!s.go); ho.classList.toggle("lt", !!s.lt); ho.tabIndex = s.go ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
  /* 明るくする所が、まん中あたりに来るように、うしろを動かす */
  if (s.sh) at.scrollIntoView({block:"nearest"}); else { const r = at.getBoundingClientRect(), y = innerHeight * .36 - r.height / 2; if (r.top < barBottom() + 60 || r.bottom > innerHeight * .6) WIN_TO(0, Math.max(0, scrollY + r.top - y)); }
  const b = e.querySelector(".tbox"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
  tourPut(); clearTimeout(tour.h); tour.h = setTimeout(tourPut, 200);   /* 小さな画面は、開く時に少し大きくなるので、そのあとで合わせ直す */
  e.querySelector(".tskip").style.visibility = last ? "hidden" : ""; b.focus({preventScroll:true});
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

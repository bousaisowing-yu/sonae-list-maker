/* ===== 使い方を順番に教える案内（備えるコト・備えるモノを、初めて開いた時だけ） ===== */
/* 決まり：1つの場面に、明るい所を1つと、短い文を1つだけ。本物の画面を使い、本物の小さな画面を開いて見せる。
   ・案内の間は、明るい所しか押せない。入力やチェックは、何も変わらない
   ・最後まで見るか、「とばす」を押すと、S.ui.tour に印が付いて、もう出ない。途中でアプリを閉じた時は、次に開いた時に、最初から出る
   ・案内が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。次に開いた時から出る
   ・「使い方」の画面から、もう一度見られる（tourAgain）
   1つの場面 = {at:明るくする所, t:文, go:そこを押すと、すること（ない時は「次へ」で進む）, sh:小さな画面の中, stay:終わっても小さな画面を閉じない（そのまま「追加」の中を見てもらう）} */
const tq = s => document.querySelector(s), tourOpen = id => ACT.toggle({dataset:{id}});
const TOUR = {
  koto: () => { const row = () => tq("#app .vpanel .kcard .kopen"), box = () => tq("#sheet .obox .obtn"); return [
    {at:row, t:"<b>名前</b>を押してみてください", go:() => { const id = row().dataset.id, k = id.slice(2), o = JSON.stringify(S.todo[k]); tourOpen(id); if (o === undefined) delete S.todo[k]; else S.todo[k] = JSON.parse(o); }},
    {sh:1, at:() => tq("#sheet .shbody .btn:not(.ghost)") || tq("#sheet .shbody"), t:() => tq("#sheet .shbody .btn:not(.ghost)") ? "することを見て、<b>ここから入力</b>します" : "ここに、<b>すること</b>が出ます"},
    {sh:1, at:() => tq("#sheet .shft .seg") || tq("#sheet .shft"), t:"できたら、<b>完了</b>を押します。<br>「備え完了」に移ります"},
    {at:() => tq("#app .vpanel .lsec h3 .cuth") || tq("#app .vpanel .lsec h3"), t:"いらないコトは、<b>はずす</b>で外せます"},
    {at:() => tq("#app .vpanel .lsec h3 [data-id='k:+']"), t:"備えるコトは、<b>追加</b>の中にも<br>たくさんあります。押してみてください", go:() => tourOpen("k:+")},
    {sh:1, at:box, t:"種類ごとに分かれています。<br><b>種類の名前</b>を押してみてください", go:() => { const b = box(); if (b.getAttribute("aria-expanded") !== "true") b.click(); }},
    {sh:1, stay:1, at:() => tq("#sheet .obox .kcard .addb,#sheet .obox .kcard .wantb") || tq("#sheet .obox"), t:"わが家に必要なコトを見つけたら、<br><b>追加</b>を押します"}]; },
  mono: () => { const ok = () => tq("#app .vpanel .nrow .okb:not(.plus)") || tq("#app .vpanel .nrow .okb"); return [
    {at:() => tq("#app .mtabs"), t:"<b>置く場所</b>を、ここで選びます"},
    {at:() => { const e = ok(); return e && e.closest(".nrow").querySelector(".lnm"); }, t:"名前を押すと、<b>説明</b>が見られます"},
    {at:ok, t:"備えたら、<b>○</b>を押します。<br>押してみてください", go:() => tourOpen("me" + ok().dataset.k)},
    {sh:1, at:() => tq("#sheet .askf") || tq("#sheet .shbody"), t:"聞かれたことを、<b>1つずつ</b>入れます。<br>空けたままでも進めます"},
    {at:() => tq("#app .vtabs .vt.ok"), t:"備えたモノは、<b>ここ</b>で見られます"},
    {at:() => tq("#app .vpanel .lsec h3"), t:"いらないモノは<b>はずす</b>、<br>足したい時は<b>追加</b>を押します"}]; }
};
const tour = {page:"", i:0, l:[], h:0, r:null};
const tourDue = p => !!TOUR[p] && !(S.ui.tour || {})[p];
const tourOn = () => !!tour.page;
/* ntipTry（16f-name-tip.js）が、ほかの小さな画面がない時に呼ぶ。出せた時は true */
function tourStart(p){
  if (tourOn() || !tourDue(p)) return tourOn();
  if (S.ui.cut || viewDone(p)){ S.ui.cut = null; S.ui[p === "mono" ? "mdone" : "kdone"] = false; render(true); }
  const l = TOUR[p](); if (l.some(s => !s.sh && !s.at())) return false;   /* 一覧が空の時などは、出さない */
  Object.assign(tour, {page:p, i:0, l, r:null});
  const e = document.createElement("div"); e.id = "tour"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "使い方の案内");
  e.innerHTML = `<button type="button" class="thole"></button><div class="tbox" tabindex="-1"><i class="tarr" aria-hidden="true"></i><p class="ttx" aria-live="polite"></p><div class="tft"><button type="button" class="tskip">とばす</button><span class="tn"></span><button type="button" class="btn tnext"></button></div></div>`;
  e.querySelector(".thole").onclick = tourNext; e.querySelector(".tnext").onclick = tourNext; e.querySelector(".tskip").onclick = tourEnd;
  document.body.appendChild(e); document.getElementById("app").inert = true;
  tourShow(); return true;
}
function tourNext(){
  const s = tour.l[tour.i], n = tour.l[tour.i + 1]; if (!s) return;
  if (!n) return tourEnd(s.stay === 1);
  if (s.go) s.go(); else if (s.sh && !n.sh) sheetClose();
  tour.i++; tourShow();
}
/* 片づけるだけ。印は付けないので、次に開いた時に、また出る */
function tourDrop(){ const e = document.getElementById("tour"); if (e) e.remove(); clearTimeout(tour.h); tour.page = ""; document.getElementById("app").inert = false; }
function tourEnd(stay){
  const p = tour.page; if (!p) return; tourDrop();
  S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1}); save(); if (stay === true) return;
  if (sheetId()) sheetClose(); WIN_TO(0, 0);
}
function tourShow(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), at = s.at(); if (!at) return tourEnd();
  const last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole");
  tx.innerHTML = typeof s.t === "function" ? s.t() : s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${tour.i + 1}／${tour.l.length}`;
  nx.textContent = last ? "はじめる" : "次へ"; nx.hidden = !!s.go; ho.classList.toggle("tap", !!s.go); ho.tabIndex = s.go ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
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

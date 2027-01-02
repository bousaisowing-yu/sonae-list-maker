/* ===== 備えるコト・備えるモノを開くたびに出す案内（名前を押すと説明） ===== */
/* 決まり（2026-12-31に本人が決めた）：一覧の名前に下線は付けず、代わりに、開くたびに毎回出す。×か、ほかの所を押すと消える。
   ・「開くたび」＝別の画面から入った時。同じ画面の中の切りかえや、小さな画面を閉じた時には、もう一度出さない
   ・上に重ねて出すので、一覧は動かない。ほかの所を押した時は、その押したことも、そのまま効く */
const NTIP = {koto:"<b>名前</b>を押すと、説明が見られます<br>終わったら、その中の<b>完了</b>を押します", mono:"<b>名前</b>を押すと、説明とメモが開きます<br><b>○</b>を押すと、登録できます"};
const ntip = {page:"", wait:false, h:0, free:0};
const ntipHide = () => { const e = document.getElementById("ntip"); if (e) e.remove(); };
const TIP_BUSY = "#splash,#tour,#mis,#ov,.ippop,.wrpop,.shbox";
const ntipBusy = () => !!(sheetId() || etipDue() || document.querySelector(TIP_BUSY + ",#etip"));   /* 期限のテロップ（16b-expiry.js）を先に出し、消えてから出す */
/* 画面を描くたびに呼ぶ（07 の render） */
function ntipSee(){
  const page = !A2 && !GET && !KM && !introOn() && typeof S.ui.wiz !== "number" ? S.ui.tab : "";
  if (tourOn() && page !== tour.page) tourDrop(); if (msOn() && page !== ntip.page) msHide(); msSee();   /* 案内の途中で、ほかの画面に変わった時 */
  if (page !== ntip.page){ ntip.free = 0; ntip.page = page; ntipHide(); clearTimeout(ntip.h); ntip.wait = !!(NTIP[page] || TOUR[page]); }
  etipTry(); if (ntip.wait) ntipTry();
}
function ntipTry(){
  clearTimeout(ntip.h); if (!ntip.wait || !(NTIP[ntip.page] || TOUR[ntip.page])) return;
  if (ntipBusy()){ ntip.free = 0; ntip.h = setTimeout(ntipTry, 500); return; }   /* ほかの小さな画面が出ている間は待つ */
  /* チュートリアルの案内は、開いた画面を少し見せてから出す（「防災の種を、まきました」を閉じた時や、ページを開いた時に、急に出さない） */
  if (tourDue(ntip.page)){ ntip.free = ntip.free || Date.now(); const ms = ntip.free + T_OPEN - Date.now(); if (ms > 0){ ntip.h = setTimeout(ntipTry, ms); return; } }
  ntip.wait = false; ntipHide(); if (tourStart(ntip.page) || (msNow() && msNow().at.includes(ntip.page)) || !NTIP[ntip.page]) return;   /* 初めての時は、チュートリアル（16l-tour.js）。ミッションをしている画面では、することが上に出ているので、出さない */
  const e = document.createElement("div"); e.id = "ntip"; e.className = "telop ntip"; e.setAttribute("role", "status");
  e.innerHTML = `<span>${NTIP[ntip.page]}</span><button type="button" class="x" aria-label="閉じる">×</button>`;
  e.onclick = ntipHide;
  document.body.appendChild(e);
}
/* テロップや吹き出しは、ほかの所に触れたら消す（押した時も、画面を動かした時も。上の題や余白、下のメニューも同じ）。触れた時に消すので、押したことは、そのまま効く */
function tipTouch(e){
  const at = q => !!(e.target.closest && e.target.closest(q));
  if (!at("#ntip")) ntipHide();
  if (!at("#etip")) etipHide();
  if (!at("#mayoi") && document.getElementById("mayoi")){ mayoi.seen = true; mayoiHide(); }
  /* Safari の吹き出し：期限の知らせの下に並んでいる時は、消すと下がずれるので、次に画面を描く時に消す */
  const v = document.querySelector(".svtip"); if (v && !at(".svtip") && getComputedStyle(v).visibility === "visible"){ TIP_SEEN = true; if (!v.closest(".tipflow")) v.closest(".svtipbox").remove(); }
}
["pointerdown", "wheel", "click"].forEach(k => document.addEventListener(k, tipTouch, {capture:true, passive:true}));

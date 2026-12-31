/* ===== 備えるコト・備えるモノを開くたびに出す案内（名前を押すと説明） ===== */
/* 決まり（2026-12-31に本人が決めた）：一覧の名前に下線は付けず、代わりに、開くたびに毎回出す。×か、ほかの所を押すと消える。
   ・「開くたび」＝別の画面から入った時。同じ画面の中の切りかえや、小さな画面を閉じた時には、もう一度出さない
   ・上に重ねて出すので、一覧は動かない。ほかの所を押した時は、その押したことも、そのまま効く */
const NTIP = {koto:"<b>名前</b>を押すと、説明が見られます", mono:"<b>名前</b>を押すと、説明が見られます<br><b>○</b>を押すと、登録できます"};
const ntip = {page:"", wait:false, h:0};
const ntipHide = () => { const e = document.getElementById("ntip"); if (e) e.remove(); };
const ntipBusy = () => !!(sheetId() || document.querySelector("#splash,#ov,.ippop,.wrpop,.shbox"));
/* 画面を描くたびに呼ぶ（07 の render） */
function ntipSee(){
  const page = !A2 && !GET && !KM && !introOn() && typeof S.ui.wiz !== "number" ? S.ui.tab : "";
  if (page !== ntip.page){ ntip.page = page; ntipHide(); clearTimeout(ntip.h); ntip.wait = !!NTIP[page]; }
  if (ntip.wait) ntipTry();
}
function ntipTry(){
  clearTimeout(ntip.h); if (!ntip.wait || !NTIP[ntip.page]) return;
  if (ntipBusy()){ ntip.h = setTimeout(ntipTry, 500); return; }   /* ほかの小さな画面が出ている間は待つ */
  ntip.wait = false; ntipHide();
  const e = document.createElement("div"); e.id = "ntip"; e.className = "telop ntip"; e.setAttribute("role", "status");
  e.innerHTML = `<span>${NTIP[ntip.page]}</span><button type="button" class="x" aria-label="閉じる">×</button>`;
  e.querySelector("button").onclick = ntipHide;
  document.body.appendChild(e);
}
/* ほかの所に触れたら消す（押した時も、画面を動かした時も。上の題や余白、下のメニューも同じ）。触れた時に消すので、押したことは、そのまま効く */
["pointerdown", "wheel", "click"].forEach(k => document.addEventListener(k, e => { if (!(e.target.closest && e.target.closest("#ntip"))) ntipHide(); }, {capture:true, passive:true}));

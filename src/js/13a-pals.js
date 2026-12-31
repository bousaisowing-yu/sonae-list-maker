/* ===== 防災の種のまわりに来る、動物たち ===== */
/* 決まり（2026-12-31に本人が決めた）：備えるコトを増やしたり、わが家のデータを入れたりすると、急に来る。「あと何個で来る」の予告は、どこにも出さない。
   ・下の PAL_WHEN の1つに届くたびに、PALS の順に1匹来る。1度来た動物は、コトをはずしても、いなくならない
   ・数えるのは「いま一覧にある数」なので、追加とはずすをくり返しても、増えない
   ・ホームを開いた時に、1匹ずつ来る。覚えておくのは S.pals（got：届いた物、seen：もう来た数）だけ
   動物を足す時：防災Sowingの絵か、使ってよいと決まりにある、プロの絵を src/img/pal/ に入れて、PALS に1行足す（動きは src/css/19-pals.css の .pal-名前）。プログラムで動物を描かない */
const PALS = [
  {k:"bird", n:"小鳥", img:"data:image/webp;base64,{{img:pal/bird.webp}}"},
  {k:"dog", n:"犬", img:"data:image/webp;base64,{{img:pal/dog.webp}}"}
];
/* 自分で増やしたコト：はじめの4つと、部屋の危険から自動で入る物は、数えない */
const kotoMore = () => buildKoto().filter(i => i.id !== "ask-all" && !i.treat && !KOTO_BASE.includes(i.id) && kIn(i)).length;
const PAL_WHEN = [
  ["k1", () => kotoMore() >= 1], ["k3", () => kotoMore() >= 3], ["k6", () => kotoMore() >= 6],
  ["d5", () => dataTenths() >= 5], ["d10", () => dataTenths() >= 10],
  ["m10", () => monoStats().d >= 10], ["c3", () => kotoStats().d >= 3]
];
let PAL_IN = {i:-1, t:0};   /* いま来ているところの動物。描き直しても、動きを最初からやり直さない */
function palCheck(){
  if (!S.family.length || typeof S.ui.wiz === "number") return;
  try{ const p = S.pals = S.pals || {got:[], seen:0}, add = PAL_WHEN.filter(([k, f]) => !p.got.includes(k) && f()).map(x => x[0]);
    if (add.length){ p.got = p.got.concat(add); save(); } }catch(e){}
}
/* ホームで、ほかの小さな画面が重なっていない時に、次の1匹が来る */
function palArrive(){
  const p = S.pals; if (!p || S.ui.growPop || S.ui.wzRes || S.ui.askq || EXP_POP || FACE_OF || S.ui.dz || S.ui.pz || S.ui.hz || S.ui.rz) return;
  if (Date.now() - PAL_IN.t < 4000 || p.seen >= Math.min(p.got.length, PALS.length)) return;
  if (PAL_HOME) return;   /* ホームを1回開くごとに、1匹まで */
  PAL_HOME = true; PAL_IN = {i:p.seen, t:Date.now()}; p.seen++; save();
}
let PAL_HOME = false;
function palHtml(){
  palArrive();
  return PALS.slice(0, (S.pals || {}).seen || 0).map((x, i) => { const go = Date.now() - PAL_IN.t, now = i === PAL_IN.i && go < 4000;
    return `<span class="pal pal-${x.k}${now ? " come" : ""}"${now ? ` style="--pd:${1000 - go}ms"` : ""}><img src="${x.img}" alt="${esc(x.n)}が来ています"></span>`; }).join("");
}

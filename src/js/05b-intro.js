/* ===== はじめの説明（始める前の3画面） ===== */
/* 初めて開いた時に、「始める」のページの代わりに出す。1画面に、伝えることは1つ。最後の「始める」で、質問に進む。
   一度「始める」か「とばす」を押した人には出さない（S.ui.introSeen）。「使い方」から、もう一度見られる。
   画面の絵は、アプリと同じ部品から作る（introPic） */
let INTRO = 0, INTRO_BACK = false; /* 今の画面（0〜2）と、「使い方」から開いたか。保存しない */
const introOn = () => INTRO_BACK || (S.ui.wiz === 0 && !S.ui.introSeen);
/* 説明の中の絵：備えるモノ・備えるコトの画面を、例の家族で本当に描いて、要る所だけを切り出す。
   アプリと同じ部品なので、一覧や「追加する」の見た目を変えると、ここも一緒に変わる。押しても動かない（inert）。
   切り出す所の名前（.vtabs .lsec .lrow .kcard .other .obox）を変えたら、ここも直す（test/check.cjs でも確かめている） */
let IN_PIC = {};
function introPic(name){
  if (IN_PIC[name]) return IN_PIC[name];
  const bak = S, tpl = document.createElement("template"), box = tpl.content, $ = q => [...box.querySelectorAll(q)];
  try {
    S = migrate(merge(defaults(), {merged1:true, family:[{id:"in1", age:"adult", cares:{}, conds:[]}, {id:"in2", age:"adult", cares:{}, conds:[]}, {id:"in3", age:"child", cares:{}, conds:[]}]}));
    syncCare(); autoStar(); S.ui.wiz = null;
    if (name === "list"){
      S.ui.tab = "mono"; S.ui.mtab = "b"; S.ui.cut = {kind:"mono", off:{}}; S.ui.open = {otherm:true}; tpl.innerHTML = screenMono();
      const gid = $(".other .obtn")[0].dataset.id; S.ui.open[gid] = true; tpl.innerHTML = screenMono();
      const sec = $(".vpanel > .lsec").find(e => e.matches(".cat-hyg")) || $(".vpanel > .lsec")[0], add = $(".other .obtn").find(b => b.dataset.id === gid).closest(".obox");
      $(".vpanel > .lsec").forEach(e => e !== sec && e.remove()); [...sec.querySelectorAll(".lrow")].slice(0, -2).forEach(e => e.remove());
      $(".cutb").forEach(e => e.remove()); [...add.parentNode.children].forEach(e => e !== add && e.remove()); [...add.querySelectorAll(".lrow")].slice(1).forEach(e => e.remove());
      box.querySelectorAll(".lsec h3 small, .obtn").forEach(e => e.remove());
    } else {
      ["flash@s", "stove@s"].forEach(k => { S.mono[k] = {need:true, have:true}; }); S.ui.tab = "mono"; S.ui.mtab = "s"; S.ui.mdone = true; tpl.innerHTML = screenMono(); $(".lrow").slice(2).forEach(e => e.remove());
    }
    $("[id]").forEach(e => e.removeAttribute("id")); $("[data-act]").forEach(e => e.removeAttribute("data-act")); $("[tabindex]").forEach(e => e.removeAttribute("tabindex"));
    IN_PIC[name] = `<div class="inpic" role="img" aria-label="${name === "list" ? "一覧の絵。いらないモノは「はずす」、足りないモノは「追加」を押します" : "備え完了の一覧の絵"}"><div inert aria-hidden="true">${box.querySelector(".vwrap").outerHTML}</div></div>`;
  } finally { S = bak; }
  return IN_PIC[name];
}
const introPages = [
  () => [`<span class="nw">わが家に合わせた</span><br><span class="hl">備えが作れます</span>`,
    WZ_MK + `<p class="wzlead">質問に答えるだけ。<span class="min"><b>約3分</b></span></p><img class="wzfam" src="data:image/webp;base64,${WZ_FAM}" alt="">`],
  () => [`<span class="nw">リストは、自分で</span><br><span class="hl">変えられます</span>`,
    introPic("list")],
  () => [`<span class="nw">備えるたびに、</span><br><span class="hl">防災の種が育ちます</span>`,
    introPic("done") + `<p class="wzlead">できたら、チェック。</p><div class="inseed">${[0, 6, 14].map(n => `<img src="${SEED_ART[n]}" alt="${esc(SEED_ST[n].n)}の絵">`).join(`<i aria-hidden="true">›</i>`)}</div>`]
];
function introShell(){
  const P = introPages, n = INTRO, pg = P[n](), last = n === P.length - 1;
  return `<div class="wz wzbg wz0 intro"><div class="wrap">
    ${saveBar("hero")}
    ${heroBand()}
    <main class="stack"><section class="card wzintro in${n}" aria-label="説明 ${n + 1}／${P.length}">
      <h2 class="wzt">${pg[0]}</h2>${pg[1]}
      <button class="btn wzgo" data-act="inNext"><span>${!last ? "次へ" : INTRO_BACK ? "使い方にもどる" : "始める"}</span><i aria-hidden="true">›</i></button>
    </section>
    <div class="indots" aria-hidden="true">${P.map((_, j) => `<i class="${j === n ? "on" : ""}"></i>`).join("")}</div>
    ${last && !INTRO_BACK ? `<p class="wzsave">${WZ_LOCK}<span>入力した内容は、この端末の中だけに保存されます。</span></p>` : ""}</main>
    <p class="wzskip inrow">${n ? `<button class="linkbtn" data-act="inBack">‹ 戻る</button>` : ""}${last && !INTRO_BACK ? `<button class="linkbtn" data-act="wzOff">質問をとばして、ホームを見る</button>` : last ? "" : `<button class="linkbtn" data-act="inSkip">${INTRO_BACK ? "使い方にもどる" : "説明をとばして、始める"}</button>`}</p>
    ${n || INTRO_BACK ? "" : `<p class="wzskip wzback0"><button class="linkbtn" data-act="impFile">前に入力した内容を戻す</button>${FS_LK()}</p>`}
  </div>${WZ_TOWN}</div>`;
}
const introGo = n => { INTRO = n; render(false); window.scrollTo(0, 0); };
const introEnd = () => { INTRO = 0; if (INTRO_BACK){ INTRO_BACK = false; render(false); window.scrollTo(0, 0); } else { S.ui.introSeen = true; wzGo(1); } };
/* 横になぞっても、めくれる。最後の画面から先へは、ボタンでだけ進む */
let inX = null;
document.addEventListener("touchstart", e => { const t = e.touches; inX = t.length === 1 && e.target.closest && e.target.closest(".intro") ? [t[0].clientX, t[0].clientY] : null; }, {passive:true});
document.addEventListener("touchend", e => { if (!inX) return; const t = e.changedTouches[0], x = t.clientX - inX[0], y = t.clientY - inX[1], x0 = inX[0]; inX = null;
  if (x0 < 24 || Math.abs(x) < 50 || Math.abs(x) < Math.abs(y) * 1.5 || !introOn() || A2) return;
  if (x < 0 && INTRO < 2) introGo(INTRO + 1); else if (x > 0 && INTRO > 0) introGo(INTRO - 1); }, {passive:true});

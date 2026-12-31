/* ===== 一番最初の画面 ===== */
/* 2026-12-31 に本人が送ってくれた絵のとおりの形。絵は src/img/first/（その絵から切り出した物）、見た目は src/css/16-first-page.css。
   題やボタンの丸い書体（Maru）は、ここで使う文字だけを入れてある。文字を変える時は、書体も作り直す（README の「使っている部品」） */
const FP_IMG = {top:"{{img:first/top.webp}}", scene:"{{img:first/scene.webp}}", mono:"{{img:first/mono.webp}}", koto:"{{img:first/koto.webp}}", l:"{{img:first/leafL.webp}}", r:"{{img:first/leafR.webp}}"};
const fpSrc = k => `data:image/webp;base64,${FP_IMG[k]}`;
const fpSpark = c => `<svg class="fpsp ${c}" viewBox="0 0 40 40" aria-hidden="true"><g stroke="#FFC91F" stroke-width="7" stroke-linecap="round"><path d="M29 6l5 11"/><path d="M14 13l9 9"/><path d="M6 29l11 4"/></g></svg>`;
/* カードの中身。「使い方」から見る、はじめの説明の1枚目でも使う */
const fpBody = () => `${fpSpark("a")}<h2 class="fpt"><span>わが家に合わせた</span><br><span class="hl">備えが作れます</span></h2>
  <div class="fpmk"><div><img src="${fpSrc("mono")}" alt=""><b>備えるモノ</b><span>水、食べ物、トイレ</span></div><div><img src="${fpSrc("koto")}" alt=""><b>備えるコト</b><span>家族の約束、家の安全</span></div></div>
  <p class="fpl">${fpSpark("b")}<span>質問に答えるだけ。</span><b>約<i>3</i>分</b>${fpSpark("c")}</p>
  <img class="fpsc" src="${fpSrc("scene")}" alt="">`;
function firstPage(){
  document.documentElement.style.setProperty("--art-first", `url("${fpSrc("top")}")`);
  return `<div class="wz fpp"><div class="wrap">
    ${saveBar("hero")}
    <div class="fptop"><img src="${fpSrc("top")}" alt="防災Sowing　我が家の備えリストメーカー" width="1024" height="246"></div>
    <main><section class="card fp">${fpBody()}<button class="btn wzgo" data-act="wzNext"><span>始める</span><i aria-hidden="true">›</i></button></section>
    <p class="fpk">${WZ_LOCK}<span>入力した内容は、この端末の中だけに保存されます。</span></p>
    <p class="fpa"><button class="linkbtn" data-act="wzOff"><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 1 9h3v8h5v-5h2v5h5V9h3z" fill="#1F4A33"/></svg><span>質問をとばして、ホームを見る</span></button></p>
    <p class="fpa s"><button class="linkbtn" data-act="impFile"><span>前に入力した内容を戻す</span></button>${FS_LK()}</p></main>
  </div><img class="fpleaf l" src="${fpSrc("l")}" alt=""><img class="fpleaf r" src="${fpSrc("r")}" alt=""></div>`;
}

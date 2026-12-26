/* ===== 使い方 ===== */
/* 短く、4つの順だけ。くわしい説明は、それぞれの画面に書く。ボタンの名前を変えたら、ここも直す */
const HELP_STEPS = [
  ["data", "わが家のデータを入れる", "家族や住まいを入れると、わが家に合った備えが増えます。"],
  ["koto", "備えるコトを進める", "項目を開いて、することを読みます。終わったら「完了」を選びます。"],
  ["mono", "備えるモノをそろえる", "そろえた物に、チェックを入れます。"],
  ["export", "印刷する", "防災手帳などのPDFができます。"]
];
function screenHelp(){
  return pageHead("使い方", "この順に進めます。分かるところから、少しずつで大丈夫です。")
  + `<div class="stack">${HELP_STEPS.map(([tab, t, d], i) => `<button class="hpstep" data-act="tab" data-tab="${tab}"><i>${i + 1}</i><span><b>${t}</b><small>${d}</small></span><u aria-hidden="true">›</u></button>`).join("")}</div>
  <section class="card stack"><h2 class="band">入力した内容</h2><ul class="hplist">
    <li><b>自動で保存されます。</b>この端末の中だけに残り、外には送られません。</li>
    <li><b>時々、上の「保存」を押してください。</b>ブラウザのデータを消すと、入力も消えます。「保存」で、ファイルに残せます。</li>
    <li><b>スマホを替えた時は、「読み込む」を押します。</b>保存したファイルを選ぶと、元に戻ります。</li></ul></section>
  <section class="card stack"><h2 class="band">困った時</h2>${consultBox()}</section>`;
}

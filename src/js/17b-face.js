/* ===== 家族の顔：アプリは勝手に決めない。選ぶまでは、名前の1文字目を入れた丸を出す（2026-12-31、本人） ===== */
/* 選んだ絵は S.family[].face（WHO_ART の名前）。年代に関係なく、どの絵も選べる */
let FACE_OF = "";
const FACES = ["adult0","adult1","senior0","senior1","teen0","teen1","child0","child1","toddler0","toddler1","wean","milk"];
const faceImg = (k, i) => `<img class="whopic" src="data:image/webp;base64,${WHO_ART[k]}" alt="" style="background:${WHO_COL[i % WHO_COL.length]}">`;
/* open：まだ選んでいない丸を、押すと選べるようにする（備えるモノ。丸の外は、人の切りかえのまま） */
function whoPic(m, i, open){
  if (FACES.includes(m.face)) return faceImg(m.face, i);
  const c = `style="background:${WHO_COL[i % WHO_COL.length]}"`, t = esc([...wzLabel(m)][0] || "");
  return open ? `<span class="whoini add" ${c} role="button" tabindex="0" data-act="faceOpen" data-id="${m.id}" aria-label="${esc(wzLabel(m))}の顔を選ぶ">${t}</span>` : `<span class="whoini" ${c}>${t}</span>`;
}
/* わが家のデータの家族：いつでも選び直せる */
const faceBtn = id => { const i = S.family.findIndex(f => f.id === id), m = S.family[i]; return `<button type="button" class="fvface${m.face ? "" : " add"}" data-act="faceOpen" data-id="${id}" aria-label="${esc(wzLabel(m))}の顔を選ぶ">${whoPic(m, i)}</button>`; };
function facePop(){
  const i = S.family.findIndex(f => f.id === FACE_OF), m = S.family[i]; if (!m){ FACE_OF = ""; return ""; }
  return `<div class="wrback" data-act="faceNo"></div><div class="wrpop facepop" role="dialog" aria-modal="true" aria-label="${esc(wzLabel(m))}の顔を選ぶ"><h2>${esc(wzLabel(m))}の顔を選ぶ</h2>
    <div class="fcgrid">${FACES.map((k, n) => `<button type="button" data-act="faceSet" data-f="${k}" aria-pressed="${m.face === k}" aria-label="顔${n + 1}">${faceImg(k, i)}</button>`).join("")}</div>
    ${m.face ? `<button type="button" class="linkbtn" data-act="faceSet" data-f="">名前の文字にもどす</button>` : ""}<button type="button" class="btn ghost block" data-act="faceNo">閉じる</button></div>`;
}

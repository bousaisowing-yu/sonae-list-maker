/* ===== わが家のデータ：見出しを押すと、中身が重なる小さな画面で出る（2027-01-02、本人「押したら開いたり閉じたりじゃなくて、画面に出てくる形」） ===== */
/* 開いている画面は S.ui.open の "d:見出し"（名前の一覧）と "d:見出し/だれ・どこ"（入れた内容）。建物は1つだけなので、一覧をとばして、入れた内容を出す。
   中身は screenData が DT_IN に置いた物を使う。入力の画面を閉じると、開いていた画面にもどる */
let DT_Y = 0;
const DT_NAME = {"sec-family":"家族", "sec-pets":"ペット", "sec-bldg":"自宅の建物", "sec-drooms":"家の中の安全", "sec-dplaces":"災害のリスク"};
function dataSheet(id){
  const [sec, who] = id.slice(2).split("/"), one = who || (sec === "sec-bldg" ? "bldg" : ""), keep = S.ui.fvOpen, t = document.createElement("template");
  if (!DT_NAME[sec]) return null;
  S.ui.fvOpen = one ? {[one]:true} : {}; try{ screenData(); } finally { S.ui.fvOpen = keep; }
  t.innerHTML = addIn(DT_IN[sec]); const q = t.content, wrap = h => `<div class="dtsec dtin"><div class="stack membody">${h}</div></div>`;
  if (one){
    const hd = [...q.querySelectorAll(".fvhead")].find(e => e.dataset.id === one); if (!hd){ const up = "d:" + sec; S.ui.open[id] = false; S.ui.open[up] = true; return who ? dataSheet(up) : null; }   /* 消した人や部屋の時は、一覧を出す */
    const go = hd.parentNode.querySelector(".fvin"); go.className = "btn"; const yet = glTidy(q, sec, one);
    return {name:hd.querySelector("b").textContent, body:wrap([...q.querySelectorAll(".fvbody")].map(e => e.outerHTML).join("") + yet), foot:go.outerHTML, back:!!who, up:"dtUp"};
  }
  q.querySelectorAll(".fvhead").forEach(e => { e.insertAdjacentHTML("beforeend", glSub(sec, e.dataset.id)); e.dataset.act = "dtOpen"; e.dataset.id = id + "/" + e.dataset.id; e.removeAttribute("aria-expanded"); e.querySelector(".arw").remove(); });
  return {name:DT_NAME[sec], body:wrap(t.innerHTML)};
}
Object.assign(ACT, {
  dtOpen: t => { const b = shBody(), id = t.dataset.id; if (b) DT_Y = b.scrollTop; closePops(); S.ui.open[id] = true; save(); render(true); const n = shBody(); if (n) n.scrollTop = 0; },
  dtUp: () => { const id = sheetId().split("/")[0]; closePops(); S.ui.open[id] = true; save(); render(true); const b = shBody(); if (b) b.scrollTop = DT_Y; }
});

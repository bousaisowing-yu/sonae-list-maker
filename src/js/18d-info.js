/* ===== わが家の情報の一覧（ホームの一番下から開く。見るだけのページ） =====
   避難する所は「災害の時に使う」（13c-sos.js の sos3）と、ほかは防災手帳（18c-book.js）と、同じ部品から作る。だから、手帳に足した物は、ここにも出る。
   紙で手書きするための線と、書く枠は取る。何も入っていない行は出さない。電話番号は、押すとかけられる。見た目は src/css/21-info.css */
const INFO_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.800h6V4M8.500 10h7M8.500 13.500h7M8.500 17h4"/></svg>';
const infoRow = () => S.family.length ? `<button class="linebig sosbig infobig" data-act="tab" data-tab="info"><i>${INFO_IC}</i><span><b>わが家の情報の一覧</b><small>家族・連絡先・決めたこと</small></span><u aria-hidden="true">›</u></button>` : "";
function infoClean(html, drop){
  const t = document.createElement("template"); t.innerHTML = html; const q = t.content, rm = s => q.querySelectorAll(s).forEach(e => e.remove());
  rm(".bk-t,.bk-3,.bk-171,.bk-lv,.bk-map,.bk-photo" + (drop || ""));
  q.querySelectorAll(".hw-r").forEach(r => { const v = r.querySelector("em"); if (!v) return r.remove(); const d = document.createElement("div"), b = document.createElement("b"); d.className = "bk-r"; b.textContent = v.textContent; d.append(r.firstElementChild, b); r.replaceWith(d); });
  q.querySelectorAll(".bk-line").forEach(e => { const r = e.closest(".bk-r,.bk-spot,.bk-g,.bk-qa,.bk-way,.bk-start"); (r || e).remove(); });
  /* 「避難所で伝えること・すること」は、わが家の情報ではなく説明なので、手帳だけに出す。まだ調べていない危険の行も、ここには出さない */
  q.querySelectorAll(".bk-rt").forEach(e => e.closest(".bk-box").remove());
  q.querySelectorAll(".bk-risk").forEach(e => { e.querySelectorAll(".bk-r").forEach(x => { if (x.matches(".no") || x.querySelector("b").textContent === "未確認") x.remove(); }); if (!e.querySelector(".bk-r")) e.remove(); });
  q.querySelectorAll(".bk-r").forEach(x => { if (x.querySelector("b").textContent === "—") x.remove(); });   /* 最悪の状況で、まだ決めていない人 */
  q.querySelectorAll(".bk-tel").forEach(e => { if (!e.querySelector("em")) e.remove(); });
  q.querySelectorAll(".bk-list>div").forEach(e => { if (!e.querySelector("b").textContent.trim() && !e.querySelector("em").textContent.trim()) e.remove(); });
  q.querySelectorAll(".bk-go").forEach(e => { if (!e.querySelector(".bk-g")) e.remove(); });
  /* 中身がなくなった入れ物と、見出しだけになったまとまりを取る */
  for (let n = 1; n;){ n = 0; q.querySelectorAll(".bk-2,.bk-list,.bk-gs,.bk-box,.pp-hw,.md").forEach(e => { if (![...e.children].some(c => !c.matches(".bk-ph"))){ e.remove(); n = 1; } }); }
  q.querySelectorAll(".bk-sec").forEach(e => { if (![...e.children].some(c => !c.matches(".bk-h,.bk-warn"))){ let x = e.nextElementSibling; if (x && !x.matches(".bk-sec,.bk-warn")) { const h = e.querySelector(".bk-h"); if (h) x.before(h); } e.remove(); } });
  if (![...q.children].some(c => !c.matches(".bk-warn,.bk-h"))) return "";
  q.querySelectorAll("span").forEach(e => { if (/nowrap/.test(e.getAttribute("style") || "") && /^0/.test(e.textContent) && telOk(e.textContent)){ const a = document.createElement("a"); a.href = "tel:" + telNum(e.textContent); a.textContent = e.textContent; e.replaceWith(a); } });
  return t.innerHTML;
}
/* ［見出し, 中身］ */
function infoParts(){
  const bl = S.bldg || {}, built = bl.year ? bl.year + "年" + (bl.month ? Number(bl.month) + "月" : "") : "", hide = S.family.map(f => f.noPdf), j = b => b.filter(x => x !== PB).join("");
  BK_N = 0;
  try{
    S.family.forEach(f => { f.noPdf = false; });   /* 「印刷しない」にした持病も、自分のスマホで見る時は出す */
    return [
      ["避難する所", sos3(true)],
      ["電話番号", infoClean(j(bkPhones()))],
      ["家族", infoClean(j(bkFamily()))],
      ["住まい", infoClean(`<div class="bk-box">${bkRows([["住まい", (HOUSING_L[S.housing] || "") + (S.housing.endsWith("mansion") && S.housingTotal ? `（${S.housingTotal}階建ての${S.housingFloor || "？"}階）` : "")], ["建てた時期", built], ["備蓄の日数", (Number(S.days) || 3) + "日分"]])}</div>`)],
      ["家族で決めたこと", infoClean(j(bkRain()) + j(bkRules()))]
    ].concat(S.pets.length ? [["ペット", infoClean(j(bkPets()))]] : [], [["わが家の危険", infoClean(j(bkRisk()))]]);
  } finally { S.family.forEach((f, i) => { f.noPdf = hide[i]; }); }
}
const screenInfo = () => { const P = infoParts(); return pageHead("わが家の情報の一覧")
  + `<nav class="infnav" aria-label="見たい所へ">${P.map(([t], i) => `<button data-act="infoTo" data-i="${i}">${t}</button>`).join("")}</nav>`
  + P.map(([t, h], i) => `<section class="card stack inf" id="inf-${i}"><h2>${t}</h2>${h || '<p class="muted">まだ入っていません</p>'}</section>`).join("")
  + `<button class="btn ghost block" data-act="tab" data-tab="data">わが家のデータを入れる・直す</button>`; };
Object.assign(ACT, {infoTo: t => { const e = document.getElementById("inf-" + t.dataset.i); if (e) WIN_TO(0, e.getBoundingClientRect().top + scrollY - 70); }});

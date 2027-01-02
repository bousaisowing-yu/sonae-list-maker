/* ===== わが家の情報の一覧（ホームの一番下から開く。見るだけのページ） =====
   避難する所は「災害の時に使う」（13c-sos.js）と、ほかは防災手帳（18c-book.js）と、同じ部品から作る。だから、手帳に足した物は、ここにも出る。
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
/* 手帳の部品を、「項目 ｜ 中身」の行にそろえる。見出しは inf-h、人やペットの名前は inf-n。色の枠・地図・注意の文は出さない（2027-01-02、本人「ただの一覧やから、見やすくするだけでいい」） */
const infoLine = (k, v) => `<div class="inf-r${k ? "" : " w"}">${k ? `<span>${k}</span>` : ""}<b>${v}</b></div>`;
function infoRows(html){
  const t = document.createElement("template"), out = []; t.innerHTML = html; let head = "";
  const go = e => {
    const c = e.classList, h = s => [...e.querySelectorAll(s)].map(x => x.innerHTML).filter(Boolean).join("<br>");
    if (c.contains("bk-warn")) return;
    if (c.contains("bk-h")) { head = e.querySelector("b").textContent; if (head !== "災害の危険") out.push(`<h3 class="inf-h">${esc(head)}</h3>`); }
    else if (c.contains("bk-ph")) out.push(`<div class="inf-n">${e.innerHTML}</div>`);
    else if (c.contains("bk-tel")) out.push(infoLine(e.querySelector("span").innerHTML, h("em")));
    else if (c.contains("bk-r") || c.contains("bk-qa") || c.contains("bk-way")) out.push(infoLine(e.querySelector("span").innerHTML, h(":scope>b")));
    else if (c.contains("bk-start")) out.push(infoLine("", h("b")));
    else if (e.parentElement && e.parentElement.classList.contains("bk-list")) out.push(infoLine(e.querySelector("span").innerHTML, h(":scope>b,:scope>em")));
    else if (c.contains("bk-list") || e.querySelector("[class^=bk-],.md")) [...e.children].forEach(go);
    else if (e.textContent.trim()) e.innerHTML.split(/<br\s*\/?>|\n/).filter(x => x.trim()).forEach(x => { const m = head === "家族の役割" && x.match(/^([^：<]{1,10})：(.+)$/); out.push(m ? infoLine(m[1], m[2]) : infoLine("", x)); });
  };
  [...t.content.children].forEach(go);
  return out.join("");
}
/* 避難する所。災害ごとに1行。行き方と時間も、その場所の下に出す */
function infoPlaces(){
  const way = d => bkV(bkHome(d === "e" ? "quake" : KM_HZ[d]).r), sec = (k, h) => h ? `<h3 class="inf-h">${SOS_3[k][0]}（${SOS_3[k][1]}）</h3>${h}` : "";
  const go = ["e"].concat(Object.keys(KM_HZ)).map(d => { const l = sosPlaces(d).filter(x => x[1]), w = way(d); return l.length || w ? infoLine(KM_N[d], l.map(([a, n]) => (a ? `<small>${esc(a)}</small>` : "") + esc(n)).concat(w ? [`<small>行き方</small>${esc(w)}`] : []).join("<br>")) : ""; }).join("");
  const two = l => l.map(([a, n, at]) => bkV(n) ? infoLine(a, esc(n) + (bkV(at) ? `<br><small>会う所</small>${esc(at)}` : "")) : "").join("");
  return sec("go", go) + sec("meet", two([["第1候補", kmV("meet.quake.a"), kmV("km.d")], ["第2候補", kmV("meet.quake.b")]])) + sec("stay", two([["第1候補", kmV("km.e")], ["第2候補", kmV("km.e2")]]));
}
/* 家族の所では、上の「電話番号」にもう出ている番号を、くり返さない */
function infoNoTwice(html, phones){
  const t = document.createElement("template"); t.innerHTML = html;
  t.content.querySelectorAll(".inf-r a").forEach(a => { if (!phones.includes(`href="${a.getAttribute("href")}"`)) return; const r = a.closest(".inf-r"); a.remove(); if (!r.querySelector("b").textContent.trim()) r.remove(); });
  return t.innerHTML;
}
/* ［見出し, 中身］ */
function infoParts(){
  const bl = S.bldg || {}, built = bl.year ? bl.year + "年" + (bl.month ? Number(bl.month) + "月" : "") : "", hide = S.family.map(f => f.noPdf), j = b => infoRows(infoClean(b.filter(x => x !== PB).join("")));
  BK_N = 0;
  try{
    S.family.forEach(f => { f.noPdf = false; });   /* 「印刷しない」にした持病も、自分のスマホで見る時は出す */
    const ph = j(bkPhones());
    return [
      ["避難する所", infoPlaces()],
      ["電話番号", ph],
      ["家族", infoNoTwice(j(bkFamily().filter(x => !x.includes("<span>家の住所</span>"))), ph)],
      ["住まい", j([`<div class="bk-box">${bkRows([["住所", bkAddr()], ["住まい", (HOUSING_L[S.housing] || "") + (S.housing.endsWith("mansion") && S.housingTotal ? `（${S.housingTotal}階建ての${S.housingFloor || "？"}階）` : "")], ["建てた時期", built], ["備蓄の日数", (Number(S.days) || 3) + "日分"]])}</div>`])],
      ["家族で決めたこと", j(bkRain().filter(x => !x.includes("bk-way"))) + j(bkRules())]
    ].concat(S.pets.length ? [["ペット", j(bkPets())]] : [], [["わが家の危険", j(bkRisk())]]);
  } finally { S.family.forEach((f, i) => { f.noPdf = hide[i]; }); }
}
const screenInfo = () => pageHead("わが家の情報の一覧")
  + infoParts().map(([t, h]) => `<section class="inf"><h2>${t}</h2>${h || '<p class="muted">まだ入っていません</p>'}</section>`).join("")
  + `<button class="btn ghost block" data-act="tab" data-tab="data">わが家のデータを入れる・直す</button>`;

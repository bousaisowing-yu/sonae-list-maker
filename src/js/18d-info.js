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
/* 手帳の部品を、「項目 ｜ 中身」の行にそろえる。見出しは inf-h、人やペットの名前は inf-n。色の枠・地図・注意の文は出さない（2027-01-02、本人「ただの一覧やから、見やすくするだけでいい」）。濃い緑と薄い緑の帯を重ねた形は「見にくくなった」ので、やめた */
const infoTel = (n, l, v) => `<div class="inf-t"><span>${n ? `<b>${n}</b>` : ""}${l ? `<small>${l}</small>` : ""}</span><em>${v}</em></div>`;   /* 電話番号は、右のはしにそろえる */
const infoLine = (k, v) => `<div class="inf-r${k ? "" : " w"}">${k ? `<span>${k}</span>` : ""}<b>${v}</b></div>`;
function infoRows(html){
  const t = document.createElement("template"), out = []; t.innerHTML = html; let head = "";
  const go = e => {
    const c = e.classList, h = s => [...e.querySelectorAll(s)].map(x => x.innerHTML).filter(Boolean).join("<br>");
    if (c.contains("bk-warn")) return;
    if (c.contains("bk-h")) { head = e.querySelector("b").textContent; if (head !== "災害の危険") out.push(`<h3 class="inf-h">${esc(head)}</h3>`); }
    else if (c.contains("bk-ph")) out.push(`<div class="inf-n">${e.innerHTML}</div>`);
    else if (c.contains("bk-tel")) out.push(infoTel(h("span>b"), h("span>small"), h("em")));
    else if (c.contains("bk-r") || c.contains("bk-qa") || c.contains("bk-way")) out.push(infoLine(e.querySelector("span").innerHTML, h(":scope>b")));
    else if (c.contains("bk-start")) out.push(infoLine("", h("b")));
    else if (e.parentElement && e.parentElement.classList.contains("bk-list")) { const k = e.querySelector("span").innerHTML, b = h(":scope>b"); out.push(infoTel(b || k, b ? k : "", h(":scope>em"))); }
    else if (c.contains("bk-list") || e.querySelector("[class^=bk-],.md")) [...e.children].forEach(go);
    else if (e.textContent.trim()) e.innerHTML.split(/<br\s*\/?>|\n/).filter(x => x.trim()).forEach(x => { const m = head === "家族の役割" && x.match(/^([^：<]{1,10})：(.+)$/); out.push(m ? infoLine(m[1], m[2]) : infoLine("", x)); });
  };
  [...t.content.children].forEach(go);
  /* 人・ペット・場所は、1つずつの枠に分ける */
  let on = false; const r = out.map(x => { const n = x.startsWith('<div class="inf-n"'), z = n || x.startsWith("<h3") ? (on ? "</div>" : "") : ""; if (z) on = false; if (n) on = true; return z + (n ? '<div class="inf-p">' : "") + x; }).join("") + (on ? "</div>" : "");
  return r;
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
/* まとまりごとの絵と色。どこを見ているか、色でも分かるようにする */
const INFO_LOOK = {
  "避難する所":["#C4571B", "#FDEBDD", '<path d="M4 12h14M12.500 6l6 6-6 6"/>'],
  "電話番号":["#1F5B94", "#E3EEF8", '<path d="M6 3.500h3.500l1.700 4.300-2.200 1.600a11 11 0 0 0 5.600 5.600l1.600-2.200 4.300 1.700V18a2.500 2.500 0 0 1-2.700 2.500C10.500 20 4 13.500 3.500 6.200A2.500 2.500 0 0 1 6 3.500z"/>'],
  "家族":["#23713A", "#E5F3DC", '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.600 2.700-6 6-6s6 2.400 6 6"/><circle cx="17" cy="9" r="2.400"/><path d="M16.500 14.200c2.800.2 4.500 2.200 4.500 5.300"/>'],
  "住まい":["#7A5226", "#F4EADC", '<path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6"/>'],
  "家族で決めたこと":["#8A6400", "#FBF0CC", '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M8.500 10l2 2 4-4M8.500 16.500h7"/>'],
  "ペット":["#8B4A77", "#F7E6F1", '<circle cx="6" cy="11" r="1.800"/><circle cx="10" cy="6.500" r="1.800"/><circle cx="14.500" cy="6.500" r="1.800"/><circle cx="18.500" cy="11" r="1.800"/><path d="M12.200 11.500c-2.500 0-5 3-5 5.500 0 3 3 2.200 5 2.200s5 .8 5-2.200c0-2.500-2.500-5.500-5-5.500z"/>'],
  "わが家の危険":["#A8322A", "#FBE4E1", '<path d="M12 3.500 21.500 20h-19z"/><path d="M12 10v4.500M12 17.300h.01"/>']};
const infoIc = t => `<i style="background:${INFO_LOOK[t][1]};color:${INFO_LOOK[t][0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${INFO_LOOK[t][2]}</svg></i>`;
const infoNone = '<p class="muted">まだ入っていません</p>';
let INFO_B = false;   /* 見せ方の2つの案（本人が選ぶまで）。false＝1ページに全部、true＝名前を押すと小さな画面 */
const INFO_SUB = {"避難する所":"逃げる所・会う所・過ごす所", "電話番号":"家族・親戚・職場・電気など", "家族":"持病・薬・緊急連絡先", "住まい":"住所・建物", "家族で決めたこと":"役割・物の置き場所", "ペット":"種類・ワクチン・病院", "わが家の危険":"洪水・津波・家の中"};
function infoSheet(id){ const p = infoParts().find(x => x[0] === id.slice(2)); return p && {name:p[0], body:`<div class="inf in">${p[1] || infoNone}</div>`}; }
const screenInfo = () => pageHead("わが家の情報の一覧")
  + (INFO_B ? `<div class="infl">${infoParts().map(([t, h]) => `<button class="infb" data-act="infoOpen" data-id="i:${t}" aria-haspopup="dialog">${infoIc(t)}<span><b>${t}</b><small>${h ? INFO_SUB[t] : "まだ入っていません"}</small></span><u aria-hidden="true">›</u></button>`).join("")}</div>`
    : infoParts().map(([t, h]) => `<section class="inf${h.includes("inf-p") ? " ps" : ""}"><h2>${infoIc(t)}${t}</h2>${h || infoNone}</section>`).join(""))
  + `<button class="btn ghost block" data-act="tab" data-tab="data">わが家のデータを入れる・直す</button>`;
Object.assign(ACT, {infoOpen: t => { closePops(); S.ui.open[t.dataset.id] = true; save(); render(true); const b = shBody(); if (b) b.scrollTop = 0; }});

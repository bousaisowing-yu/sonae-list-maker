/* ===== 備蓄の一番上に出す、必要な量（日数を選ぶと、水・トイレ・カロリーが変わる） ===== */
/* 決まり（2026-12-31に本人が決めた）：「備蓄」を開いた時だけ、置き場所の切りかえと「これから備える・備え完了」の間に出す。最初は3日分。
   ・水とトイレは monoQty と同じ計算。1日に必要なカロリーは、「わが家のデータ」に入れた人はその数字、まだの人は、災害の時の参照量（1歳以上 1日1,800〜2,200kcal。厚生労働省「避難所における食事の提供に係る適切な栄養管理の実施について」）
   ・「今」は、「備え完了」に入れた物だけ。期限が切れた物は数えない。カロリーは、入れた数字だけを足す（かってに目安を入れない） */
const KCAL_DIS = [1800, 2200];
const isKcal = r => (r.custom ? recOf(r).includes("kcal") : LIST_IDS.has(r.m.id) || r.m.id === "snack") && r.cat === "food" && !isMilk(r.m.id) && careOfRow(r) !== "pet";
const isMl = r => LIST_IDS.has(r.m.id) && isMilk(r.m.id);
const okLots = r => rowItems(r).filter(x => (x.n || "").trim() && itemHave(r, x) && expState(x.exp) !== 2);
const sumLots = (rows, f) => Math.round(rows.reduce((a, r) => a + okLots(r).reduce((b, x) => b + (f ? (Number(x[f]) || 0) * (Number(x.q) || 1) : Number(x.q) || 0), 0), 0) * 10) / 10;
function needNums(){
  const days = Number(S.days) || 3, rows = monoRows().filter(r => r.pl === "s"), by = id => rows.filter(r => r.m.id === id), g = id => monoQty(MONO.find(m => m.id === id), "s") || 0;
  let lo = 0, hi = 0; S.family.forEach(f => { const k = Number(f.kcal) || 0, e = eatsOf(f); if (e.length && e.every(x => x === "milk")) return; if (k){ lo += k; hi += k; } else if (!INF0.includes(f.age)){ lo += KCAL_DIS[0]; hi += KCAL_DIS[1]; } });
  return {days, water:[g("water"), sumLots(by("water"))], toilet:[g("toilet"), sumLots(by("toilet"))], lo:lo * days, hi:hi * days, kcal:sumLots(rows.filter(isKcal), "kcal"),
    ml:S.family.filter(f => eatsOf(f).includes("milk")).reduce((a, f) => a + milkDay(f), 0) * days, mlHave:sumLots(rows.filter(isMl), "ml")};
}
function needBox(){
  const n = needNums(), cell = (c, w, need, u, have, ok, wide, act) => `<div ${act || ""} class="ndc nd-${c}${wide ? " wide" : ""}${ok ? " ok" : ""}"><span class="ndk">${w}</span><span class="ndv"><span><em>必要</em><b>${need}<small>${u}</small></b></span><span class="ndh"><em>今ある分</em><span>${ok ? "✓ " : ""}${fmtN(have)}${u}</span></span></span></div>`;
  return `<section class="need" aria-label="必要な量"><div class="ndd"><span class="ndl">${exT("備える日数", "まずは、3日分から。大規模な災害では、1週間分が望ましいとされています。")}</span><select class="nds" data-needdays aria-label="備える日数">${DAYS.map(d => `<option value="${d}"${d === n.days ? " selected" : ""}>${d}日分</option>`).join("")}</select></div>${expLine()}
    <div class="ndg">${cell("water", exT("水", `飲む分と、調理の分です。1人1日3リットル×${n.days}日×${nPeople()}人。`), fmtN(n.water[0]), "L", n.water[1], n.water[1] >= n.water[0])}
    ${cell("hyg", exT("トイレ", `1人1日5回分×${n.days}日。新生児と乳児は、おむつなので、人数に入れていません。`), fmtN(n.toilet[0]), "回分", n.toilet[1], n.toilet[0] > 0 && n.toilet[1] >= n.toilet[0])}
    ${n.hi ? cell("food", `<span class="xt">カロリー</span><span class="ul xb" role="button" tabindex="0" aria-haspopup="dialog" aria-label="カロリーをくわしく見る" data-act="toggle" data-id="${KCAL_ID}">くわしく</span>`, n.lo === n.hi ? fmtN(n.lo) : fmtN(n.lo) + "<i>〜</i>" + fmtN(n.hi), "kcal", n.kcal, n.kcal >= n.lo, 1, `data-act="toggle" data-id="${KCAL_ID}"`) : ""}
    ${n.ml ? cell("food", exT("ミルク", "「1回に飲む量×1日に飲む回数×日数」です。"), fmtN(n.ml), "ml", n.mlHave, n.mlHave >= n.ml, 1) : ""}</div></section>`;
}
/* 「カロリー」を押した時の小さな画面：食べ物ごとのカロリーと、家族ごとの必要な量（計算は 15 の kcalPanel） */
const KCAL_ID = "mnkcal@";
function kcalSheet(){
  const n = needNums(), rows = monoRows().filter(r => r.pl === "s" && isKcal(r)), li = [], late = [];
  rows.forEach(r => rowItems(r).forEach((x, i) => { const nm = (x.n || "").trim(); if (!nm || !itemHave(r, x)) return; if (expState(x.exp) === 2) return late.push(nm); const k = Number(x.kcal) || 0, q = Number(x.q) || 1;
    li.push(`<button type="button" class="stlot" data-act="toggle" data-id="mi${r.key}|${i}"><b>${esc(nm)}${nm !== shortName(r.name) ? `<small>${esc(shortName(r.name))}</small>` : ""}</b><span>${k ? (q > 1 ? `${fmtN(k)}×${fmtN(q)}個 ` : "") + `<strong>${fmtN(Math.round(k * q))}kcal</strong>` : ""}</span><em>${k ? "直す" : "カロリーを入れる"}</em></button>`); }));
  const lack = n.lo - n.kcal;
  return {name:`カロリー（${n.days}日分）`, body:`<div class="stack stk"><div class="kct"><div><span>必要</span><b>${n.lo === n.hi ? fmtN(n.lo) : fmtN(n.lo) + "〜" + fmtN(n.hi)}<small>kcal</small></b></div><div><span>今ある分</span><b>${fmtN(n.kcal)}<small>kcal</small></b></div><div class="${lack > 0 ? "lk" : "ok"}"><span>${lack > 0 ? "あと" : "✓"}</span><b>${lack > 0 ? fmtN(Math.round(lack)) + "<small>kcal</small>" : "足りています"}</b></div></div>
    <div class="stlots"><span class="lbl">備えた食べ物</span>${li.join("") || '<p class="kc0">まだありません</p>'}</div>${late.length ? `<p class="tiny short">期限が切れたので、数えていません：${late.map(esc).join("、")}</p>` : ""}
    ${kcalPanel()}</div>`};
}
/* 1人ずつの「カロリーと食事を直す」：その2つだけを、1つの画面に出す。閉じると、カロリーの画面にもどる（2026-12-31に本人が決めた） */
const KCAL_ED = "mnkced@"; let KC_Y = 0;
function kcalEdit(id){
  const i = S.family.findIndex(x => x.id === id.slice(KCAL_ED.length)), m = S.family[i]; if (!m) return null;
  return {name:famName(m, i) + "のカロリーと食事", only:"カロリーの画面にもどる", body:`<div class="stack kced">${dzBody(m, "gf:kcal")}${dzBody(m, "gf:eat")}</div>`};
}
Object.assign(ACT, {kcalData: t => { const b = shBody(); KC_Y = b ? b.scrollTop : 0; closePops(); S.ui.open[KCAL_ED + t.dataset.id] = true; save(); render(true); }});
document.addEventListener("change", e => { const t = e.target; if (t.dataset && t.dataset.needdays !== undefined){ S.days = Number(t.value); save(); render(true); const x = document.querySelector("[data-needdays]"); if (x) x.focus({preventScroll:true}); } });

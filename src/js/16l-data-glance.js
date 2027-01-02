/* ===== わが家のデータ：開いた所で、入れた内容がパッと分かる形（2027-01-02、本人「一目でパッと見えるように」「今ある我が家のデータをもっと見やすく」） ===== */
/* 見出しの札に、入れた中身の要点を出す。5つの札が、スクロールしないで見えるように、1つの札は短く。くわしい中身は、押すと出る小さな画面（16k）で見る。見た目は src/css/22-glance.css */
const glRow = (k, v, c) => `<span class="glr ${c || ""}">${k ? `<small>${esc(k)}</small>` : ""}${esc(v)}</span>`;
/* アレルギー。食べ物か薬の名前まで */
const glAllergy = m => [...new Set(foodsOf(m).concat(bkV(m.foodOther), allergyRows(m).map(r => bkV(r.n))).filter(Boolean))].join("・") || ((m.cares || {}).allergy ? "あり" : "");
const glRed = r => (r.red || []).filter(x => x !== "none");
const glHaz = id => HAZ.filter(([k]) => landOf(id)[k] === "yes").map(x => x[1]).join("・");
const GL = {
  "sec-family": () => `<span class="glf">${S.family.map((m, i) => `<span>${whoPic(m, i)}<b>${esc(famName(m, i))}</b></span>`).join("")}</span>` + S.family.map((m, i) => { const a = glAllergy(m); return a ? glRow(famName(m, i) + "のアレルギー", a, "red") : ""; }).join(""),
  "sec-pets": () => S.pets.map((p, i) => { const k = PET_KIND[p.kind] || ""; return petName(p, i) + (bkV(p.name) && k && p.kind !== "other" ? "（" + k + "）" : ""); }).join("・"),
  "sec-bldg": () => { const b = S.bldg, m = (S.housing || "").endsWith("mansion") && S.housingFloor ? " " + S.housingFloor + "階" : "";
    const two = [b.structure && b.structure !== "unknown" ? STRUCT_L[b.structure] : "", b.year ? b.year + "年" : ""].filter(Boolean);
    return S.housing ? `<span class="glr">${[HOUSING_L[S.housing] + m].concat(two).map(x => `<span class="nb">${esc(x)}</span>`).join("・")}</span>` : ""; },
  "sec-drooms": () => { const red = roomsSorted().filter(r => glRed(r).length), ok = roomsSorted().filter(r => !glRed(r).length && roomDone(r));
    return red.length ? glRow("レッドゾーンあり", red.map(roomTitle).join("・"), "warn") : ok.length ? glRow("見た範囲では、なし", ok.map(roomTitle).join("・")) : ""; },
  "sec-dplaces": () => allPlaces().filter(placeDone).map(p => { const y = glHaz(p.id); return glRow(p.label, y || (HAZ.some(([k]) => landOf(p.id)[k] === "unk") ? "分からない" : "色なし"), y ? "warn" : ""); }).join("")
};
const glBody = id => { let h = GL[id](); if (id === "sec-pets" && h) h = glRow("", h); return h ? `<span class="glb">${h}</span>` : ""; };

/* 名前の一覧の行：入力の数だけでなく、電話や持病も出す */
function glSub(sec, id){
  if (sec === "sec-family"){ const m = S.family.find(x => x.id === id); if (!m) return ""; const a = glAllergy(m), c = (m.conds || []).map(x => bkV(x.n)).concat(mcareList(m), pregOf(m).state === "pregnant" ? ["妊娠中"] : []).filter(Boolean).join("・");
    return [bkV(m.tel) ? glRow("", bkV(m.tel)) : "", c ? glRow("", c) : "", a ? glRow("アレルギー", a, "red") : ""].join(""); }
  if (sec === "sec-drooms"){ const r = S.rooms.find(x => x.id === id), d = r ? glRed(r) : []; return d.length ? glRow("", d.map(k => RED_L[k]).join("・"), "warn") : ""; }
  if (sec === "sec-dplaces"){ const y = glHaz(id.slice(3)); return y ? glRow("", y, "warn") : ""; }
  return "";
}
/* 入れた内容：入れた物だけを並べ、まだの物は、最後に名前だけをまとめる。
   持病などは、まだ答えていない時も「なし」と出る作りなので、本当に「なし」を選んだ時だけ「なし」として残す */
const GL_YN = {"持病":"cond", "既往歴":"hist", "手術歴":"surg", "アレルギー":"allergy", "必要な医療ケア":"mcare", "手帳・受給者証":"wf"};
function glTidy(q, sec, id){
  const yet = [], m = sec === "sec-family" && S.family.find(x => x.id === id);
  q.querySelectorAll(".fvsec").forEach(s => { const dl = s.querySelector("dl"), x = s.querySelector(".fvmiss"), n0 = yet.length; if (!dl) return;
    const ttl = x ? x.previousSibling.textContent : "";
    dl.querySelectorAll("dd").forEach(d => { const t = d.previousElementSibling, l = t.textContent, yn = x && m && d.textContent === "なし" && GL_YN[l] && ynOf(m, GL_YN[l]) !== "no";
      if (x && l.endsWith("の配慮") && d.textContent === "なし"){ t.remove(); d.remove(); return; }
      if (!yn && !d.classList.contains("fvnone")) return; yet.push(l === "状態" ? "妊娠" : l); t.remove(); d.remove(); });
    if (x){ if (yet.length === n0) yet.push(ttl); x.remove(); }
    if (!dl.children.length) s.remove(); });
  if (sec === "sec-bldg"){   /* 「確認できていること」は、上の表と同じ中身なので出さない。まだの物は「確認できていないこと」にあるので、そこにない物だけ */
    const ok = [...q.querySelectorAll(".fvt")].find(e => e.textContent === "確認できていること"); if (ok){ ok.nextElementSibling.remove(); ok.remove(); }
    const gap = ["構造", "建築確認日", "書類での確認", "耐震基準", "耐震診断", "耐震改修"]; yet.splice(0, yet.length, ...yet.filter(l => !gap.includes(l))); }
  return yet.length ? `<div class="glyet"><b>まだ入れていない物</b><p>${esc([...new Set(yet)].join("、"))}</p></div>` : "";
}

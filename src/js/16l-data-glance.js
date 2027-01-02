/* ===== わが家のデータ：トップは見出しと短いひとことだけ。中身は、押すと出る小さな画面で見る（2027-01-02、本人「トップに情報入れ過ぎ」） ===== */
/* トップに名前・アレルギー・部屋・災害の名前を出さない。見た目は src/css/22-glance.css */
const glRow = (k, v, c) => `<span class="glr ${c || ""}">${k ? `<small>${esc(k)}</small>` : ""}${esc(v)}</span>`;
/* アレルギー。食べ物か薬の名前まで */
const glAllergy = m => [...new Set(foodsOf(m).concat(bkV(m.foodOther), allergyRows(m).map(r => bkV(r.n))).filter(Boolean))].join("・") || ((m.cares || {}).allergy ? "あり" : "");
const glRed = r => (r.red || []).filter(x => x !== "none");
const glHaz = id => HAZ.filter(([k]) => landOf(id)[k] === "yes").map(x => x[1]).join("・");
const GL = {
  "sec-family": () => S.family.length + "人",
  "sec-pets": () => S.pets.length ? S.pets.length + "匹" : "いない",
  "sec-bldg": () => !S.housing ? "" : S.housing.endsWith("mansion") ? "マンション" : "戸建て",
  "sec-drooms": () => dtState("sec-drooms") ? S.rooms.length + "部屋" : "",
  "sec-dplaces": () => { const n = allPlaces().filter(placeDone).length; return n ? n + "か所" : ""; }
};
const glWord = id => { const v = GL[id](); return v && v !== "0人" ? `<span class="glw">${v}</span>` : '<span class="glw yet">まだ</span>'; };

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

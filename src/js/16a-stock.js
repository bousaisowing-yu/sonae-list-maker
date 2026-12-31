/* ===== 買い足していく物（水・食べ物・電池・紙など） ===== */
/* 決まり（2026-12-31に本人が決めた）：
   ・「これから備える」で押すと、先に、数と期限を入れる小さな画面が出る。「備えた」を押すと「備え完了」に入る。空けたままでも進める
   ・「備え完了」に入れても、「これから備える」から消さない。もう備えた分は、行の右に「✓ 6L　あと21L」と出す
   ・1回分ずつ S.mono[key].items に持つ（n 名前・q 数・exp 期限・have）。だから、期限のちがう分を別々に持て、知らせも別々に出る
   ・数、種の育ち方、PDFの「できた」は、1回分ずつではなく、物ごとに1つと数える（rowHave） */
/* 期限を聞かない物 */
const STOCK_NOEXP = new Set(["lwater","tp","tissue","trash","mask","diaper","wipes","period","pad","pants","napkin"]);
const STOCK_IDS = new Set([...LIST_IDS, "water", "toilet", "gascan", "batt", "warm", "wet", "sanit", "lwater", "medcom", "supp", "petdiet", "heatfuel", "petdrug", "mdsup", "suction", ...STOCK_NOEXP]);
splitSet(STOCK_IDS); splitSet(STOCK_NOEXP);
/* 数の単位（M の unit がない物）と、名前の例 */
const STOCK_UNIT = {batt:"本", tp:"ロール", tissue:"箱", mask:"枚", sanit:"本", trash:"枚", petbag:"枚", catlit:"袋", upad:"枚", pants:"枚", napkin:"枚"};
const STOCK_EX = {pack:"白いご飯", alpha:"五目ご飯", can:"さば缶", retort:"カレー", nofire2:"クラッカー", cracker:"乾パン", usual:"ふりかけ", noodle:"うどん", instant:"カップ麺", milk:"缶の粉ミルク", milkliq:"紙パックの液体ミルク", baby:"おかゆ", okayu:"白がゆ", drug:"薬の名前", fdrug:"薬の名前"};
/* 備蓄の中で、特に大切な水・トイレ・食べ物。名前に、黄色い印を付ける */
const MARK_IDS = new Set(["water","toilet","pack","alpha","can","retort","nofire2","cracker","usual","noodle","milk","baby","afood","care","devfood"]);
splitSet(MARK_IDS); MARK_IDS.delete("protbar");
const isMark = r => r.pl === "s" && MARK_IDS.has(r.m.id);
const isStock = r => r.pl !== "d" && !r.custom && STOCK_IDS.has(r.m.id);
const stockKind = r => LIST_IDS.has(r.m.id);   /* 何を備えたか（品名）も聞く物 */
const unitOf = r => stockKind(r) && r.m.id !== "ors" ? "個" : r.m.unit || STOCK_UNIT[r.m.id] || "個";
/* 前からのデータ（種類の方に、チェックと数と期限が1つだけある）を、1回分にする。チェックのない物は、そのまま */
function stockFix(mono){
  Object.keys(mono || {}).forEach(k => { const [id, pl] = k.split("@"), st = mono[k]; if (!st || !st.have || pl === "d" || !STOCK_IDS.has(id)) return; const m = MONO.find(x => x.id === id); if (!m) return;
    const named = (st.items || []).filter(x => (x.n || "").trim());
    if (named.length){ if (!named.some(x => x.have)) named.forEach(x => { x.have = true; }); }
    else { st.items = (st.items || []).concat({n:shortName(m.name), q:st.qty || "", exp:st.exp || "", have:true}); st.qty = ""; st.exp = ""; }
    st.have = false; });
}
/* 備えた分の合計。期限が切れた分は数えない。数を入れていない分がある時は、合計を出さない */
function stockSum(r){
  const l = rowNamed(r).filter(x => itemHave(r, x)), ok = l.filter(x => expState(x.exp) !== 2);
  return {n:l.length, late:l.length > 0 && !ok.length, sum:ok.length && ok.every(x => Number(x.q) > 0) ? Math.round(ok.reduce((a, x) => a + Number(x.q), 0) * 10) / 10 : 0};
}
const stockGoal = r => stockKind(r) ? 0 : monoQty(r.m, r.pl) || 0;
const fmtN = n => Number(n).toLocaleString("ja-JP");
/* 行の右に出す言葉 */
function stockGot(r){
  const s = stockSum(r), g = stockGoal(r), u = unitOf(r), mp = (c, t) => `<span class="mp ${c}">${t}</span>`; if (!s.n) return "";
  if (s.late) return mp("ex2", "期限切れ");
  return mp("got", "✓ " + (s.sum ? fmtN(s.sum) + u : "備えた")) + (g && s.sum && s.sum < g ? mp("lack", "あと" + fmtN(Math.round((g - s.sum) * 10) / 10) + u) : "");
}
/* 1回分を足す。名前と期限とカロリーが同じ物が前にあれば、そこに数を足す */
function stockAdd(r, d){
  const k = r.key, st = (S.mono[k] = S.mono[k] || {}), bak = JSON.stringify(st), n = (d.n || "").trim() || shortName(r.name), q = String(d.q || "").trim(), same = f => String(x0[f] || "") === String(d[f] || ""); let x0 = {};
  itemsHave(r); st.items = st.items || [];
  const x = st.items.find(x => (x0 = x).have && same("kcal") && same("ml") && (x.n || "").trim() === n && (x.exp || "") === (d.exp || "") && (!q || !x.q || (Number(x.q) > 0 && Number(q) > 0)));
  if (x){ if (q) x.q = x.q ? String(Math.round((Number(x.q) + Number(q)) * 10) / 10) : q; } else st.items.push(Object.assign({n, q, exp:d.exp || "", have:true}, d.kcal ? {kcal:d.kcal} : {}, d.ml ? {ml:d.ml} : {}));
  st.need = true; st.have = false; st.hide = false; st.qty = ""; st.exp = ""; delete ITEM_DRAFT[k];
  toast(n + (q ? " " + q + unitOf(r) : "") + "を、" + toView(true), () => { S.mono[k] = JSON.parse(bak); save(); render(true); });
}
const KCAL_L = ex("1つ分のカロリー", "袋や箱の表示に書いてある数字です。「100gあたり」のように書いてある時は、1つ分に直して入れます。") + "（kcal）", ML_L = ex("1つで何ml分", "缶や箱の表示を見て、1つでできるミルクの量を入れます。");
const goalHtml = r => { const g = stockGoal(r), m = r.m; return g ? `<p class="stgoal">目安 <b>${fmtN(g)}${unitOf(r)}</b>${r.pl === "s" && /^(water|toilet|gas)$/.test(m.q || "") ? `（${Number(S.days) || 3}日分・${m.q === "toilet" ? Math.max(0, nPeople() - S.family.filter(f => INF0.includes(f.age)).length) : nPeople()}人）` : r.pl === "b" ? "（持ち出し袋）" : ""}</p>` : ""; };
/* 丸を押した時の小さな画面。入れる欄を一番上に、今ある分をその下に出す。説明は、名前を押した時だけに出す */
function stockSheet(r){
  const k = r.key, m = r.m, st = rowSt(r), u = unitOf(r), kind = stockKind(r), d = ITEM_DRAFT[k] || {}, g = stockGoal(r), s = stockSum(r), lots = rowItems(r).map((x, i) => [x, i]).filter(([x]) => (x.n || "").trim() && itemHave(r, x));
  const at = (f, t) => kind ? `data-dk="${k}|${f}" value="${esc(d[f] || "")}"` : `data-p="mono.${k}.${t}" value="${esc(st[t] || "")}"`, box = (l, h) => `<div class="itf wide"><label>${l}</label>${h}</div>`;
  const per = m.q === "diaper" ? "per.diaper" : m.q === "period" ? "per.period" : "";
  const form = (kind ? box("何を備えましたか", `<input type="text" ${at("n")} placeholder="例：${esc(STOCK_EX[m.id] || "商品の名前")}">`) : "")
    + box(u === "L" ? "何リットル備えましたか" : u === "回分" ? "何回分備えましたか" : `いくつ備えましたか（${u}）`, `<input type="number" inputmode="decimal" min="0" ${at("q", "qty")}${g ? ` placeholder="目安 ${fmtN(g)}"` : ""}>`)
    + (isKcal(r) ? box(KCAL_L, `<input type="number" inputmode="decimal" min="0" ${at("kcal")} placeholder="例：300">`) : isMl(r) ? box(ML_L, `<input type="number" inputmode="decimal" min="0" ${at("ml")} placeholder="例：200">`) : "")
    + (STOCK_NOEXP.has(m.id) ? "" : box("期限はいつですか（年月）", `<span class="mph"><span class="mphl">例：2028年5月</span><input type="month" required ${at("exp", "exp")}></span>`));
  return {name:r.name, body:`<div class="stack stk">${goalHtml(r)}<div class="stform">${form}</div><p class="tiny muted">分からない所は、空けたままで大丈夫です。</p>
    ${lots.length ? `<div class="stlots"><span class="lbl">今ある分${s.sum ? `（合計 ${fmtN(s.sum)}${u}${(k => k ? "・" + fmtN(k) + "kcal" : "")(isKcal(r) ? sumLots([r], "kcal") : 0)}）` : ""}</span>${lots.map(([x, i]) => `<button type="button" class="stlot" data-act="toggle" data-id="mi${k}|${i}"><b>${kind || x.n.trim() !== shortName(r.name) ? esc(x.n) : x.q ? esc(fmtN(x.q)) + u : "備えた"}</b><span>${(kind && x.q ? `<span class="mp">${esc(x.q)}${u}</span>` : "") + expTxt(x.exp, true)}</span><em>直す</em></button>`).join("")}</div>` : ""}
    ${per ? field("1日に使う枚数（わが家の合計）", tx(per, "例：8", "number", 'inputmode="numeric"')) : ""}${isMilk(m.id) ? S.family.map((f, i) => eatsOf(f).includes("milk") ? field(famName(f, i) + "さんのミルクの量", milkForm(i)) : "").join("") : ""}</div>`, foot:`<button type="button" class="btn" data-act="stockOk" data-k="${k}">備えた</button>`};
}
/* 欄に入れたまま「閉じる」を押した時も、入れた分を備えたことにする（前からの動きと同じ） */
const stockDraft = r => { const st = rowSt(r); return stockKind(r) ? ITEM_DRAFT[r.key] || {} : {q:st.qty, exp:st.exp}; };
const stockKey = r => { const d = stockDraft(r); return [d.n || "", d.q || "", d.exp || "", d.kcal || "", d.ml || ""].join("|"); };
let STOCK0 = "";
Object.assign(ACT, {
  delItem: t => ACT.stockDel(t),
  stockDel: t => { const k = t.dataset.k, st = S.mono[k], r = monoRowsAll().find(x => x.key === k), x = st && (st.items || [])[+t.dataset.i]; if (!x) return; const bak = JSON.stringify(st);
    if (r) itemsHave(r); st.items.splice(+t.dataset.i, 1); closePops(); save(); render(true); SH_Y = null; toast(x.n + (x.q && r ? " " + x.q + unitOf(r) : "") + "を、消しました", () => { S.mono[k] = JSON.parse(bak); save(); render(true); }); },
  /* 期限だけを聞く物と、まだ備えていない品物の「備えた」。もう備えた物なら、もどす */
  regOk: t => { const k = t.dataset.k, i = t.dataset.i, r = monoRowsAll().find(x => x.key === k); if (!r) return; const st = (S.mono[k] = S.mono[k] || {}), bak = JSON.stringify(st), f = cutWho(), x = i ? rowItems(r)[+i] : null, on = !(x ? itemHave(r, x) : rowDone(r, f));
    setHave(r, f, x, on); EXP0 = expOf((i ? "mi" + k + "|" + i : "me" + k)); sheetClose(); toast((x ? x.n : shortName(r.name)) + "を、" + toView(on), () => { S.mono[k] = JSON.parse(bak); save(); render(true); }); },
  stockOk: t => { const r = monoRowsAll().find(x => x.key === t.dataset.k); if (!r) return; stockAdd(r, stockDraft(r)); STOCK0 = "||||"; sheetClose(); }
});

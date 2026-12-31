/* ===== 備えた分の登録（全部の物で同じ） ===== */
/* 決まり（2026-12-31に本人が決めた）：
   ・どの物も、備えたあとも「これから備える」に残り、何度でも追加できる（懐中電灯なども。2026-12-31に本人が決めた）
   ・「これから備える」で押すと、先に、数と期限を入れる小さな画面が出る。「備えた」を押すと「備え完了」に入る。空けたままでも進める
   ・「備え完了」に入れても、「これから備える」から消さない。もう備えた分は、行の右に「✓ 6L　あと21L」と出す
   ・1回分ずつ S.mono[key].items に持つ（n 名前・q 数・exp 期限・have）。だから、期限のちがう分を別々に持て、知らせも別々に出る
   ・持ち歩く物は、だれの分かを、1回分ずつ f（人の id）に持つ
   ・数、種の育ち方、PDFの「できた」は、1回分ずつではなく、物ごとに1つと数える（rowHave） */
/* 期限を聞かない物 */
const STOCK_NOEXP = new Set(["lwater","tp","tissue","trash","mask","diaper","wipes","period","pad","pants","napkin"]);
const STOCK_IDS = new Set([...LIST_IDS, "water", "toilet", "gascan", "batt", "warm", "wet", "sanit", "lwater", "medcom", "supp", "petdiet", "heatfuel", "petdrug", "mdsup", "suction", ...STOCK_NOEXP]);
splitSet(STOCK_IDS); splitSet(STOCK_NOEXP);
/* 数の単位（M の unit がない物）と、名前の例 */
const STOCK_UNIT = {ricebag:"枚", batt:"本", tp:"ロール", tissue:"箱", mask:"枚", sanit:"本", trash:"枚", petbag:"枚", catlit:"袋", upad:"枚", pants:"枚", napkin:"枚"};
const STOCK_EX = {pack:"白いご飯", alpha:"五目ご飯", can:"さば缶", retort:"カレー", nofire2:"クラッカー", cracker:"乾パン", usual:"ふりかけ", noodle:"うどん", instant:"カップ麺", milk:"缶の粉ミルク", milkliq:"紙パックの液体ミルク", baby:"おかゆ", okayu:"白がゆ", drug:"薬の名前", fdrug:"薬の名前"};
/* 買い足す物（STOCK_IDS）ではない物も、品名と数を聞く。PLAIN は、品名を聞かなくても分かる物。NOQ は、数を聞くとおかしい物（書類・現金など）。STUFF_EXP は、期限も聞く物 */
const PLAIN = new Set(["toilet1","bandaid","maskd","trashd","wetd","alcd","wipesout","diaperout","tsup","coag","wastebag"]);
const NOQ = new Set(["idc","note","card","kidcard","fcard","earmark","pass","zairyu","mmark","dtecho","tecyo","rx","acard","vacc","mch","mchd","vcash","vbank","seal","vid","petinfo","petphoto","copydoc","cash","idcard","dtechod","helpmark"]);
const STUFF_EXP = new Set(["heatpack","stove","drugd","first","teeth","dry","bodysheet","mouthwash","mouthwash2","gum","hearing","contact","sunscr","bug","sanisheet","watersoap","snack","drinkd","wetd","alcd","warmd","stoma","bandaid","purif","coag","tsup"]);
Object.assign(STOCK_EX, {flash:"ランタン", first:"包帯", vid:"運転免許証", idcard:"運転免許証", idc:"運転免許証", copydoc:"通帳のコピー", cash:"千円札と10円玉", vcash:"千円札と10円玉", cloth:"下着", snack:"チョコ", drinkd:"お茶", drugd:"薬の名前"});
const hasExp = r => r.custom ? recOf(r).includes("exp") : STOCK_IDS.has(r.m.id) ? !STOCK_NOEXP.has(r.m.id) : STUFF_EXP.has(r.m.id);
const hasQ = r => r.custom ? recOf(r).includes("q") : !NOQ.has(r.m.id);
/* 今見ている人の分だけにする。f が空なら、全員の分 */
const lotFor = (r, f) => x => !f || !byWho(r) || !x.f || x.f === f;
/* 自分で書いて足した食べ物も、同じように、品名・数・期限・カロリーを入れて、買い足していく。ほかの物も、「品名」を選べば同じ */
const stockKind = r => r.custom ? recOf(r).includes("n") : LIST_IDS.has(r.m.id) || !(STOCK_IDS.has(r.m.id) || PLAIN.has(r.m.id));   /* 何を備えたか（品名）も聞く物 */
const unitOf = r => LIST_IDS.has(r.m.id) && r.m.id !== "ors" ? "個" : r.m.unit || STOCK_UNIT[r.m.id] || "個";
/* 前からのデータ（種類の方に、チェックと数と期限が1つだけある）を、1回分にする。チェックのない物は、そのまま */
function stockFix(mono, custom){
  Object.keys(mono || {}).forEach(k => { const [id, pl] = k.split("@"), st = mono[k]; if (!st || !(st.have || st.hw)) return; const m = MONO.find(x => x.id === id) || (custom || []).find(c => c.id === id); if (!m) return;
    const named = (st.items || []).filter(x => (x.n || "").trim()), lot = f => Object.assign({n:shortName(m.name), q:st.qty || "", exp:st.exp || "", have:true}, f ? {f} : {});
    if (pl === "d" && (st.who || []).length){   /* 持ち歩く物は、人ごとに1回分 */
      const l = st.who.filter(f => (st.hw ? st.hw[f] : st.have) && !named.some(x => x.have && (!x.f || x.f === f))); if (!l.length && !st.have) return;
      if (l.length){ st.items = (st.items || []).concat(l.map(lot)); st.qty = ""; st.exp = ""; }
      st.hw = {}; st.have = false; return; }
    if (!st.have) return;
    if (named.length){ if (!named.some(x => x.have)) named.forEach(x => { x.have = true; }); }
    else { st.items = (st.items || []).concat(lot()); st.qty = ""; st.exp = ""; }
    st.have = false; });
}
/* 備えた分の合計。期限が切れた分は数えない。数を入れていない分がある時は、合計を出さない */
function stockSum(r, f){
  const l = rowNamed(r).filter(lotFor(r, f)).filter(x => itemHave(r, x)), ok = l.filter(x => expState(x.exp) !== 2);
  return {n:l.length, late:l.length > 0 && !ok.length, sum:ok.length && ok.every(x => Number(x.q) > 0) ? Math.round(ok.reduce((a, x) => a + Number(x.q), 0) * 10) / 10 : 0};
}
const stockGoal = r => stockKind(r) || r.pl === "d" ? 0 : monoQty(r.m, r.pl) || 0;
const fmtN = n => Number(n).toLocaleString("ja-JP");
/* 行の右に出す言葉 */
/* memo：自分のメモがある時は、アプリの目安との差（あと）は出さない */
function stockGot(r, f, memo){
  const s = stockSum(r, f), g = stockGoal(r), u = unitOf(r), mp = (c, t) => `<span class="mp ${c}">${t}</span>`; if (!s.n) return "";
  if (s.late) return mp("ex2", "期限切れ");
  return mp("got", "✓ " + (s.sum ? fmtN(s.sum) + u : "備えた")) + (!memo && g && s.sum && s.sum < g ? mp("lack", "あと" + fmtN(Math.round((g - s.sum) * 10) / 10) + u) : "");
}
/* 1回分を足す。名前と期限とカロリーが同じ物が前にあれば、そこに数を足す */
function stockAdd(r, d, quiet){
  const k = r.key, st = (S.mono[k] = S.mono[k] || {}), bak = JSON.stringify(st), n = (d.n || "").trim() || shortName(r.name), q = String(d.q || "").trim(), same = f => String(x0[f] || "") === String(d[f] || ""); let x0 = {}; const f = byWho(r) ? cutWho() : "";
  itemsHave(r); st.items = st.items || [];
  const x = st.items.find(x => (x0 = x).have && (x.f || "") === f && same("kcal") && same("ml") && (x.n || "").trim() === n && (x.exp || "") === (d.exp || "") && (!q || !x.q || (Number(x.q) > 0 && Number(q) > 0)));
  if (x){ if (q) x.q = x.q ? String(Math.round((Number(x.q) + Number(q)) * 10) / 10) : q; } else st.items.push(Object.assign({n, q, exp:d.exp || "", have:true}, d.kcal ? {kcal:d.kcal} : {}, d.ml ? {ml:d.ml} : {}, f ? {f} : {}));
  if (f && !(st.who || []).includes(f)) st.who = (st.who || []).concat(f);
  nameKeep(r, {n, kcal:d.kcal, ml:d.ml});
  st.need = true; st.have = false; st.hide = false; st.qty = ""; st.exp = ""; if (st.kcal) st.kcal = ""; delete ITEM_DRAFT[k];
  const msg = n + (q ? " " + q + unitOf(r) : "") + "を、" + toView(true); if (quiet) return msg;
  toast(msg, () => { S.mono[k] = JSON.parse(bak); save(); render(true); });
}
const KCAL_X = "袋や箱の表示に書いてある数字です。「100gあたり」のように書いてある時は、1つ分に直して入れます。", KCAL_S = exT("1つ分のカロリー", KCAL_X), KCAL_L = exT("1つ分のカロリー（kcal）", KCAL_X), ML_L = exT("1つで何ml分", "缶や箱の表示を見て、1つでできるミルクの量を入れます。");
const goalHtml = r => { const g = stockGoal(r), m = r.m; return g ? `<p class="stgoal">目安 <b>${fmtN(g)}${unitOf(r)}</b>${r.pl === "s" && /^(water|toilet|gas)$/.test(m.q || "") ? `（${Number(S.days) || 3}日分・${m.q === "toilet" ? Math.max(0, nPeople() - S.family.filter(f => INF0.includes(f.age)).length) : nPeople()}人）` : r.pl === "b" ? "（持ち出し袋）" : ""}</p>` : ""; };
/* 欄に入れたまま「閉じる」を押した時も、入れた分を備えたことにする（前からの動きと同じ） */
const stockDraft = r => { const st = rowSt(r); return stockKind(r) ? ITEM_DRAFT[r.key] || {} : {q:st.qty, exp:st.exp, kcal:st.kcal}; };
const stockKey = r => { const d = stockDraft(r); return [d.n || "", d.q || "", d.exp || "", d.kcal || "", d.ml || ""].join("|"); };
let STOCK0 = "";
Object.assign(ACT, {
  delItem: t => ACT.stockDel(t),
  stockDel: t => { const k = t.dataset.k, st = S.mono[k], r = monoRowsAll().find(x => x.key === k), x = st && (st.items || [])[+t.dataset.i]; if (!x) return; const bak = JSON.stringify(st);
    if (r){ itemsHave(r); nameKeep(r, x); } st.items.splice(+t.dataset.i, 1); closePops(); save(); render(true); SH_Y = null; toast(x.n + (x.q && r ? " " + x.q + unitOf(r) : "") + "を、消しました", () => { S.mono[k] = JSON.parse(bak); save(); render(true); }); },
  /* 期限だけを聞く物と、まだ備えていない品物の「備えた」。もう備えた物なら、もどす */
  regOk: t => { const k = t.dataset.k, i = t.dataset.i, r = monoRowsAll().find(x => x.key === k); if (!r || expLack()) return; const st = (S.mono[k] = S.mono[k] || {}), bak = JSON.stringify(st), f = cutWho(), x = i ? rowItems(r)[+i] : null, on = !(x ? itemHave(r, x) : rowDone(r, f));
    setHave(r, f, x, on); EXP0 = expOf((i ? "mi" + k + "|" + i : "me" + k)); sheetClose(); toast((x ? x.n : shortName(r.name)) + "を、" + toView(on), () => { S.mono[k] = JSON.parse(bak); save(); render(true); }); },
  stockOk: t => { const r = monoRowsAll().find(x => x.key === t.dataset.k); if (!r || expLack()) return; const kind = stockKind(r), msg = stockAdd(r, stockDraft(r), kind && (r.custom || LIST_IDS.has(r.m.id))); STOCK0 = "||||"; EXP_PART = {};
    if (kind && (r.custom || LIST_IDS.has(r.m.id))){ REG1.done = "✓ " + esc(msg); save(); render(true); const b = shBody(); if (b) b.scrollTop = 0; } else sheetClose(); }   /* 缶詰などは、続けて入れられるように、閉じない */
});

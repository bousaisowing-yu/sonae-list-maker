/* ===== PDF ===== */
function loadScript(u){ return new Promise((ok, ng) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = () => ng(new Error("load " + u)); document.head.appendChild(s); }); }
async function ensureLibs(){
  if (!window.html2canvas) await loadScript(TOP + "lib/html2canvas.min.js");
  if (!window.jspdf) await loadScript(TOP + "lib/jspdf.umd.min.js");
}
const pP = p => `<span class="pp-p ${PRI_CLS[p]}">${PRI[p]}</span>`;
const sub = (t) => `<div class="pp-small">${esc(t)}</div>`;
const kvBoxAll = rows => `<div class="pp-box"><div class="pp-kv">${rows.map(([k, v]) => `<b>${esc(k)}</b><span>${v === "" || v == null ? "—" : esc(v)}</span>`).join("")}</div></div>`;
const kvBox = kvBoxAll;
const tr = (cols, cells, th) => `<div class="pp-tr ${th ? "th" : ""}" style="grid-template-columns:${cols}">${cells.map(c => `<div>${c}</div>`).join("")}</div>`;
function tbl(cols, head, rows, size){
  const out = []; size = size || 5;
  for (let i = 0; i < Math.max(rows.length, 1); i += size)
    out.push(`<div class="pp-tbl">${tr(cols, head, true)}${rows.slice(i, i + size).map(r => tr(cols, r)).join("") || tr(cols, ["（まだありません）"].concat(head.slice(1).map(() => "")))}</div>`);
  return out;
}
function withH(title, blocks){
  if (!blocks.length) blocks = ['<div></div>'];
  const b = blocks.slice(); b[0] = `<div class="pp-sec"><div class="pp-h2">${esc(title)}</div>${b[0]}</div>`; return b;
}
/* 災害ごとの答えを、混ぜずに書く：危険あり／分からない／まだ確認していない／色なし。「安全」とは書かない */
const NOTYET = "まだ確認していません";
const hazText = l => { const g = f => HAZ.filter(([k]) => f(l[k])).map(h => h[1]).join("、"), all = f => HAZ.every(([k]) => f(l[k]));
  if (all(v => !v)) return NOTYET;
  if (all(v => v === "unk")) return "分からない";
  if (all(v => v === "no")) return "色なし";
  const y = g(v => v === "yes"), u = g(v => v === "unk"), e = g(v => !v), n = g(v => v === "no");
  return [y && "危険あり：" + y, u && "分からない：" + u, e && "まだ確認していない：" + e, !y && n && "色なし：" + n].filter(Boolean).join("／"); };
const redText = r => { const reds = (r.red || []).filter(x => x !== "none"); return reds.length ? reds.map(x => RED_L[x]).join("、") : (r.red || []).includes("none") ? "見た範囲では、なし" : NOTYET; };
const safeText = r => r.kind === "path" ? ({yes:"通れそう", no:"通れなくなりそう", unk:"分からない"}[r.pass] || NOTYET) : ({many:"多い", few:"少ない", unk:"分からない"}[r.safe] || NOTYET);
const hazYesList = l => HAZ.filter(([k]) => l[k] === "yes").map(h => h[1]).join("、");
const riskRows = () => allPlaces().map(p => { const l = landOf(p.id); return [esc(p.label), esc(hazText(l)), esc((SHINDO_L[l.shindo || ""] || "未確認") + (l.nankai ? "／南海トラフ：" + SHINDO_L[l.nankai] : "")), esc(TERRAIN_L[l.terrain || ""] || "未確認"), esc((l.probNum && String(l.probNum).trim()) ? String(l.probNum).trim().replace(/%|％$/, "") + "%" : (PROB_L[l.prob || ""] || "未確認"))]; });
const RISK_HEAD = ["場所","ハザードマップ","想定震度","土地","30年以内の確率"];
const evacPdf = () => { const rows = []; allPlaces().forEach(p => EVAC_KINDS.forEach(([k, n]) => { const e = ((S.evac || {})[p.id] || {})[k] || {}; if (e.a || e.b) rows.push([p.label + "：" + (k === "tsunami" ? "津波から逃げる場所" : n + "の時"), [e.a, e.b].filter(Boolean).join(" ／ ")]); })); return rows.length ? withH("避難場所（第一／第二）", [kvBox(rows)]) : []; };
const worstBlocks = (title, only) => WORST.filter(([k]) => !only || S.worst[k].length).flatMap(([k, n]) => withH(`${title}：${n}`, S.worst[k].length ? S.worst[k].map(x => pText(`<b>いつ：${esc(x.when || "（未入力）")}</b><br>だれがどこにいる時：${esc(x.text || "（未入力）")}${S.family.map((f, j) => `<br>${esc(famName(f, j))}：${esc((x.acts || {})[f.id] || "—")}`).join("")}`)) : [pText("まだ入力されていません")]));
const careText = () => CARES_PICK.filter(([k]) => S.care[k]).map(c => c[1]).join("、");
const careOf = f => CARES_PICK.filter(([k]) => (f.cares || {})[k]).map(c => c[1]).join("、");
const PET_KIND = {dog:"犬", cat:"猫", other:"その他"};
const petRows = pt => [["種類", PET_KIND[pt.kind] || ""],["性別・不妊去勢", [pt.sex === "m" ? "オス" : pt.sex === "f" ? "メス" : "", pt.neuter === "yes" ? "不妊・去勢：実施" : pt.neuter === "no" ? "不妊・去勢：未実施" : ""].filter(Boolean).join("　")],["生年月日・体重", [(/^(\d{4})-(\d{2})-(\d{2})$/.test(pt.birth || "") ? pt.birth.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日") : /^(\d{4})-(\d{2})$/.test(pt.birth || "") ? pt.birth.replace(/^(\d{4})-(\d{2})$/, (_, y, m) => y + "年" + Number(m) + "月") : pt.birth), pt.weight].filter(Boolean).join("　")],["マイクロチップ", pt.chip === "yes" ? "あり　" + (pt.chipNo || "") : pt.chip === "no" ? "なし" : ""],["鑑札の番号（犬）", pt.kind === "dog" ? pt.tag : ""],["ワクチン", [pt.vac, pt.vacDate ? "（" + pt.vacDate + "）" : ""].join("")],["持病・薬・アレルギー", [pt.illness, pt.meds, pt.allergy].filter(Boolean).join(" ／ ")],["かかりつけの動物病院", [pt.hosp, pt.htel].filter(Boolean).join("　")],["性格・特徴", pt.note]];
const petBlocks = () => S.pets.map((pt, i) => `<div class="pp-card"><div class="pp-ct">${esc(pt.name || "ペット " + (i + 1))}</div><div class="pp-kv2">${petRows(pt).map(([k, v]) => `<div><b>${esc(k)}</b><span>${v === "" || v == null ? "—" : esc(v)}</span></div>`).join("")}</div></div>`);
const pText = (t) => `<div class="pp-box">${t}</div>`;

/* ===== 防災手帳用：2列の部品 ===== */
const shortYm = e => String(e || "").replace(EXP_RE, (_, y, m, d) => y + "." + Number(m) + (d ? "." + Number(d) : ""));
/* 電話番号は、途中で折り返さない */
const escTel = s => nl(s).replace(/\d[\d-]{6,}\d/g, m => `<span style="white-space:nowrap">${m}</span>`);
/* 長い文も切らない（薬の名前や電話番号が欠けると、危ないため）。折り返して、全部出す */
const pCell = (title, lines) => `<div class="pp-cell"><b>${esc(title)}</b>${(lines || []).filter(l => l !== "" && l != null).map(t => `<div>${escTel(t.full || t)}</div>`).join("")}</div>`;
const pGrid = cells => `<div class="pp-2c">${cells.join("")}</div>`;
/* 2つずつ（1行ずつ）に分けると、長くなった時も、行ごとに次のページへ送れる */
const pChunks = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o.length ? o : [[]]; };
const evacCells = () => { const c = []; allPlaces().forEach(p => EVAC_KINDS.forEach(([k, n]) => { const e = ((S.evac || {})[p.id] || {})[k] || {}; if (e.a || e.b) c.push(pCell(p.label + "：" + (k === "tsunami" ? "津波" : n), ["第一：" + (e.a || "—"), e.b ? "第二：" + e.b : ""])); })); return c; };
const riskCells = () => allPlaces().map(p => { const l = landOf(p.id), pn = (l.probNum && String(l.probNum).trim()) ? String(l.probNum).trim().replace(/[%％]$/, "") + "%" : (PROB_L[l.prob || ""] || "未確認");
  return ((t, ls) => `<div class="pp-cell"><b>${esc(t)}</b>${ls.map(x => `<div style="white-space:normal">${esc(x)}</div>`).join("")}</div>`)(p.label, ["ハザードマップ：" + hazText(l), "震度：" + (SHINDO_L[l.shindo || ""] || "未確認") + (l.nankai ? "／南海 " + SHINDO_L[l.nankai] : ""), "土地：" + (TERRAIN_L[l.terrain || ""] || "未確認"), "30年以内の確率：" + pn]); });
/* ===== 備えるモノリスト（準備や買い物の時に、チェックする紙） ===== */
const mlBox = on => `<i class="ml-ck">${on ? "✓" : ""}</i>`;
function mlItem(e){
  const r = e.r, m = r.m || {}, st = rowSt(r), name = e.item && e.name !== shortName(r.name) ? r.name + "：" + e.name : e.name;
  /* メモ。持ち歩く物は、人ごとに書ける */
  const ml = t => t ? `<span class="ml-memo">メモ：${esc(t)}</span>` : "", me = e.item ? "" : memoOf(r, "");
  if (e.grp) return `<div class="ml-it"><span class="ml-nm">${esc(name)}${ml(me)}</span></div>`;
  /* 持ち歩く物は、人ごとにチェックする */
  if (byWho(r) && !e.item) return `<div class="ml-it"><span class="ml-nm">${esc(name)}<span class="ml-who">${whoIds(r).map(id => `<span>${mlBox(whoHave(st, id))}${esc((r.elig.find(x => x[0] === id) || [])[1] || "")}${memoOf(r, id) ? "（" + esc(memoOf(r, id)) + "）" : ""}</span>`).join("")}</span>${ml(me)}</span></div>`;
  const have = e.item ? !!(rowItems(r)[e.idx] || {}).have : rowHave(r);
  const tgt = !e.item && !e.qty && r.pl !== "d" && (m.q || QTY_IDS.has(m.id)) ? monoQty(m, r.pl) : "";
  const q = [e.qty || (tgt ? "目安 " + tgt + (m.unit || "") + (isMilk(m.id) ? "（粉ミルクと液体ミルクを合わせて）" : "") : ""), e.exp ? "期限 " + shortYm(e.exp) : ""].filter(Boolean).join("　");
  return `<div class="ml-it">${mlBox(have)}<span class="ml-nm">${esc(name)}${ml(me)}</span>${q ? `<span class="ml-q">${esc(q)}</span>` : ""}</div>`;
}
/* hidden data-ml の所は、ページの一番上に来た時だけ見せる（paginate で外す）。どこの続きか、分かるように */
function blocksMono(){
  const B = [], known = CATS.map(c => c[0]);
  B.push(`<div class="ml-top">${stamp()} 作成　／　そろえたら、□にチェックを入れます。</div>`);
  PLACES.forEach(([pl, n]) => {
    const ents = monoListEntries(activeRows().filter(r => r.pl === pl), "", true).filter(e => !e.grp || memoOf(e.r, ""));
    const bl = CATS.concat([["", "その他"]]).flatMap(([ck, cn]) => {
      const es = ents.filter(e => ck ? e.r.cat === ck : !known.includes(e.r.cat));
      return es.length ? pChunks(es, 6).map((ch, i) => `<div class="pp-cat${i ? " ml-cont" : ""}"><div class="pp-catt"${i ? " hidden data-ml" : ""}><span hidden data-ml>${esc(n)}：</span>${esc(cn)}${i ? "（つづき）" : ""}</div><div class="ml-2c">${ch.map(mlItem).join("")}</div></div>`) : []; });
    const memo = [["置き場所", pl === "b" ? S.stash.bag : ""], ["見直す時期", pl === "d" ? "" : S.stash["rv" + pl]]].filter(x => (x[1] || "").trim()).map(x => x[0] + "：" + x[1].trim()).join("　／　");
    if (memo) bl.unshift(`<div class="ml-top">${esc(memo)}</div>`);
    if (bl.length) bl[0] = bl[0].replace("<span hidden data-ml>" + esc(n) + "：</span>", "");
    B.push(...withH(n + (pl === "s" ? `（${Number(S.days) || 3}日分）` : ""), bl.length ? bl : [pText("まだ選んだ物がありません")]));
  });
  return B;
}
const PB = "__PB__";
function blocksSummary(){
  const B = [];
  B.push(...withH("1 家族", tbl("1.3fr 1fr 2fr", ["名前","年代","配慮が必要なこと"], S.family.map((f, i) => [esc(famName(f, i)), esc((f.ageSet === false ? "" : AGE_SHORT[f.age]) || ""), esc(careOf(f)) || "—"]))));
  if (S.pets.length) B.push(...withH("ペット", petBlocks()));
  B.push(kvBox([["住まい", (HOUSING_L[S.housing] || "") + (S.housing.endsWith("mansion") && S.housingTotal ? `（${S.housingTotal}階建ての${S.housingFloor || "？"}階）` : "")],["備蓄の日数", (Number(S.days) || 3) + "日分"]]));
  const sm = bldgSummary();
  B.push(...withH("自宅の建物の情報", [pText(`<b>確認できていること</b><br>${sm.ok.map(esc).join("<br>") || "—"}<br><b>確認できていないこと</b><br>${sm.gap.map(esc).join("<br>") || "—"}<br>${sub("建物が安全かどうかは、このアプリでは判断していません。")}`)]));
  B.push(...withH("2 災害のリスク", tbl("1fr 1.6fr 1fr 1.1fr 1.1fr", RISK_HEAD, riskRows(), 4)));
  B.push(...withH("部屋ごとの安全", tbl("1.1fr 1.5fr 1.5fr 1.5fr", ["部屋","レッドゾーン","安全な場所","備える物"], S.rooms.map(r => [esc(roomTitle(r)), esc(redText(r)), esc(safeText(r)), esc(roomThingItems(r).map(o => o.t.replace(roomTitle(r) + "の", "").replace(roomTitle(r) + "：", "").replace("が倒れる危険に備える","").replace("が落ちる危険に備える","").replace("が動く危険に備える","").replace("が割れて飛ぶ危険に備える","")).join(" / ") || "—")]), 4)));
  B.push(...worstBlocks("3 最悪の状況"));
  B.push(...withH("集合場所（地震の時、家族で集まる）", [kvBox([["第一／第二", [S.meet.quake.a, S.meet.quake.b].filter(Boolean).join(" ／ ")]])]));
  { const kr = kmPdf(); if (kr.length) B.push(...withH("家族で決めたこと", [kvBox(kr.map(([t, ls]) => [t, ls.join(" ／ ")]))])); }
  B.push(...evacPdf());
  const ks = kotoStats();
  B.push(...withH("4 備えるコト", [pText(`全体 ${ks.d} / ${ks.n} 件が完了。<br>${ks.per.map(([nm, d, n]) => `${esc(nm)} ${d}/${n}`).join(" ／ ")}`)]));
  const kcell = it => esc(it.t) + (it.id === "s-read" && calmOld() ? `<div class="pp-small">自分が落ち着ける方法：${nl(calmOld())}</div>` : noteOf(it) ? (noteLines(it).length ? `<div class="pp-small">${noteLines(it).map(nl).join("<br>")}</div>` : "") : S.todo[it.id] && S.todo[it.id].memo ? `<div class="pp-small">メモ：${esc(S.todo[it.id].memo)}</div>` : "");
  { const dc = kotoDecide(); if (dc.length) B.push(...withH("普段から備えておくコト", tbl("44px 1fr 70px", ["優先度","項目","進み具合"], dc.map(it => [pP(kPri(it)), kcell(it), esc(ST[kSt(it)])]), 5))); }
  kotoByPhase().filter(x => x.items.length).forEach(({ph, items}) => {
    B.push(...withH(`${phName(ph)}`, tbl("44px 1fr 70px", ["優先度","項目","進み具合"], items.map(it => [pP(kPri(it)), kcell(it), esc(ST[kSt(it)])]), 5)));
  });
  kotoByCare().forEach(g => B.push(...withH(`配慮が必要な方向けの備え：${g.name}`, tbl("44px 1fr 70px", ["優先度","項目","進み具合"], g.items.map(it => [pP(kPri(it)), kcell(it), esc(ST[kSt(it)])]), 5))));
  const ms = monoStats();
  B.push(...withH("5 備えるモノ", [pText(`全体 ${ms.d} / ${ms.n} 件を備えた（必要な物のうち）。<br>${PLACES.map(([k, n]) => { const s = monoStats(k); return `${esc(n)} ${s.d}/${s.n}`; }).join(" ／ ")}`)]));
  PLACES.forEach(([k, n]) => {
    const rows = activeRows().filter(r => r.pl === k).sort((a, b) => PRI_ORDER[rowPri(a)] - PRI_ORDER[rowPri(b)]);
    B.push(...withH(n, tbl("44px 1fr 54px 80px", ["優先度","品物","用意","数量・期限"], rows.map(r => [pP(rowPri(r)), esc(r.who ? r.name + "（" + r.who + "）" : r.name), rowHave(r) ? "できた" : "まだ", esc([stockSum(r).sum ? fmtN(stockSum(r).sum) + unitOf(r) : rowSt(r).qty ? rowSt(r).qty + (r.m.unit || "") : "", rowExp(r)].filter(Boolean).join(" ／ ") || "—")]), 7)));
  });
  return B;
}
function blocksBook(){
  const B = [], D = S.docs; let nn = 0; const H = x => (++nn) + " " + x;
  const dstr = v => /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "") ? v.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日") : (v || "");
  /* 1 家族の情報（連絡先を含む）と、伝言の電話番号 */
  B.push(...withH(H("家族の情報"), pChunks(S.family.map((f, i) => prnIn(f, pCell(famName(f, i), [(f.ageSet === false ? "" : AGE_SHORT[f.age]) || "", "電話：" + (f.tel || "—"), emText(f) ? "緊急連絡先：" + emText(f) : "", careOf(f) ? "配慮：" + careOf(f) : "", (f.allergy || "").trim() ? "アレルギー：" + f.allergy.trim() : "", (!eatsPicked(f).length || (eatsPicked(f).length === 1 && eatsPicked(f)[0] === "usual")) ? "" : "食べるもの：" + eatsPicked(f).map(eatsName).join("・"), (eatsOf(f).includes("milk") && Number(f.mlOnce) && Number(f.mlTimes)) ? "ミルク：1回" + f.mlOnce + "ml × 1日" + f.mlTimes + "回" : ""]))), 2).map(pGrid)));
  B.push(kvBox([["伝言を残す電話番号（171）", S.msgTel]].concat((S.kin || []).filter(x => x.n || x.t).map(x => [x.n || "名前なし", x.t]))));
  /* 10 健康・医療 */
  const ill = S.family.map((f, i) => [f, i]).filter(([f]) => (f.conds || []).length && !f.noPdf);
  const hb = [];
  if (ill.length) hb.push(...ill.map(([f, i]) => `<div class="pp-card"><div class="pp-ct">${esc(famName(f, i))}　持病と、飲んでいる薬</div>${tbl("1fr 1.2fr 1.6fr", ["持病","病院","薬（量・時間）"], f.conds.map(cd => [esc(cd.n || "—"), esc([cd.hosp, cd.htel].filter(Boolean).join("　")), (cd.meds || []).map(md => esc([md.n, md.dose, md.time].filter(Boolean).join("　"))).join("<br>") || "—"]), 6)}</div>`));
  if (S.care.medical){ const ts = medTels(), pl = planRows();
    hb.push(kvBox([["使っている医療機器", medDevs()], pl[0].slice(1)].concat(ts.length ? ts.map(x => [x[1], x[2]]) : [["医療機器の会社", ""],["訪問看護", ""]])));
    const pw = pl.slice(1).filter(x => x[2]); if (pw.length) hb.push(tbl("1fr 1.8fr", ["停電や避難の時","決めたこと"], pw.map(x => [esc(x[1]), nl(x[2])]), 6)[0]); }
  S.family.forEach((f, i) => { const e = epiOf(f); if (e.has === "yes") hb.push(kvBox([[famName(f, i) + "　エピペンの置き場所", e.place],["家族が置き場所を知っている", e.know ? "はい" : "まだ"],["使用期限", e.exp]])); });
  const hs = hospRows().map(x => [x[1], x[2]]).concat(hospOld() ? [[S.hosp.n, S.hosp.t]] : []).filter(x => x[0] || x[1]);
  if (S.care.pregnant || hs.length) (hs.length ? hs : [["", ""]]).forEach(x => hb.push(kvBox([["産院・医療機関", x[0]],["電話番号", x[1]]])));
  if (hb.length){ B.push(...withH(H("健康・医療"), hb)); }
  /* 2 ペット */
  if (S.pets.length) B.push(...withH(H("ペットの情報（顔と全身の写真を、1枚ずつ貼る）"), petBlocks()));
  /* 3〜6 集まる・逃げる・知らせる・リスク */
  B.push(...withH(H("集合場所（地震の時、家族で集まる）"), [pGrid([pCell("第一候補", [S.meet.quake.a || "—", kmV("km.d") ? "会う所：" + kmV("km.d") : ""]), pCell("第二候補", [S.meet.quake.b || "—"])]), pText("<b>集合場所は、津波から逃げる場所ではありません。津波の時は、家族を待たずに、すぐに、高い所へ。</b>")]));
  { const ec = evacCells(); if (ec.length) B.push(...withH(H("避難場所"), pChunks(ec, 2).map(pGrid))); }
  { const gr = goRows(), old = String((S.todo["d-with"] || {}).memo || "").trim(); if (gr.length || old) B.push(...withH(H("避難に手助けがいる人の動き方"), gr.map(([n, r]) => `<div class="pp-card"><div class="pp-ct">${esc(n)}さん</div><div class="pp-kv">${r.map(([k, v]) => `<b>${esc(k)}</b><span>${nl(v)}</span>`).join("")}</div></div>`).concat(old ? [pText("<b>そのほかに決めたこと</b><br>" + nl(old))] : []))); }
  B.push(...withH(H("電話が使えない時や、集まれない時の知らせ方"), [
    pText("集合場所の第一候補が使えない時は、第二候補へ移ります。家に寄れた人は、玄関のドアの内側に、行き先のメモを貼ります。" + ((S.contactOther || "").trim() ? "<br>そのほかの知らせ方：<b>" + nl(S.contactOther.trim()) + "</b>" : "")),
    pText("電話がつながった時に、家族がそれぞれ無事を伝える、遠くの人<br><b>" + ([kmV("km.f"), kmV("km.ft")].filter(Boolean).map(escTel).join("　") || "（まだ決まっていません）") + "</b>"),
    pText("<b>171の伝言「あいたいよ」</b>　あ：あなたの名前（フルネーム）／い：いまいる場所／た：だれといっしょか／い：痛いところはあるか／よ：予告（これからどう行動するか）。伝言は30秒以内。通信設備が壊れた時や携帯・電話が使えない時は、使えません。")]));
  /* 話し合い（最悪の状況など） */
  { const wb = worstBlocks("最悪の状況", true); if (wb.length){ wb[0] = wb[0].replace('pp-h2">最悪の状況', 'pp-h2">' + (++nn) + ' 最悪の状況'); B.push(...wb); } }
  if (S.talkNote.trim()) B.push(...withH(H("家族で話し合ったこと"), [pText(nl(S.talkNote))]));
  if ((S.shelterNote || "").trim()) B.push(...withH(H("避難所のメモ"), [pText(nl(S.shelterNote))]));
  if (readRows().length) B.push(...withH(H("避難所で伝えること・すること"), pChunks(readGroups().map(g => `<div class="pp-cell"><b>${esc(g.who)}${g.names ? `（${esc(g.names)}）` : ""}</b>${g.rows.flatMap(x => x.s).map(l => `<div class="pp-li">・${esc(l)}</div>`).join("")}</div>`), 2).map(pGrid)));
  { const kr = kmPdf(); if (kr.length) B.push(...withH(H("家族で決めたこと"), tbl("1fr 1.8fr", ["どんな時","決めたこと"], kr.map(([t, ls]) => [esc(t), ls.map(nl).join("<br>")]), 6))); }
  { const bn = bookNotes(); if (bn.length) B.push(...withH(H("決めたこと・聞いたこと"), tbl("1fr 1.8fr", ["何のことか","決めたこと・聞いたこと"], bn.map(([t, ls]) => [esc(t), ls.map(nl).join("<br>")]), 6))); }
  if (S.kaeriNote.trim()) B.push(...withH(H("帰宅方法の話し合い"), [pText(nl(S.kaeriNote))]));
  B.push(...withH(H("災害のリスク"), pChunks(riskCells(), 2).map(pGrid)));
  /* 11 連絡先 */
  B.push(...withH(H("ライフライン・保険・その他の連絡先"), tbl("1fr 1.4fr 1.2fr", ["種類","名前","電話番号"],
    [["電力","elec"],["ガス","gas"],["水道","water"],["通信","net"]].map(([n, k]) => [n, esc(D.ll[k + "_n"] || "") + (D.ll[k + "_c"] ? `<div class="pp-small">お客様番号：${esc(D.ll[k + "_c"])}</div>` : ""), esc(D.ll[k + "_t"] || "")])
      .concat(D.ins.filter(x => x.n || x.t).map(x => ["保険", esc(x.n || ""), esc(x.t || "")]))
      .concat(D.other.filter(x => x.n || x.t).map(x => ["その他", esc(x.n || ""), esc(x.t || "")])), 7)));
  B.push(...withH("メモ", [`<div>${Array.from({length:14}, () => '<div class="pp-line"></div>').join("")}</div>`]));
  return B;
}


/* ===== 切り取りカード：切り取って、子どもに持たせる・家族に渡す =====
   one を渡すと、その人の分だけ（だれでも持つ、連絡先・逃げる場所・171の3枚と、その人のカード） */
function blocksCards(one){
  const B = [], ppl = one ? [one] : S.family, mine = f => !one || f === one;
  const hs = hospRows().filter(x => mine(x[0])).map(x => [x[1], x[2]]).concat(!one && hospOld() ? [[S.hosp.n, S.hosp.t]] : []).filter(x => x[0] || x[1]);
  const ccard = (title, inner) => `<div class="pp-cut"><div class="pp-cut-t">✂ ${esc(title)}</div>${inner}</div>`;
  const cl = lines => lines.filter(Boolean).map(l => `<div>${escTel(l)}</div>`).join("");
  const cutLines = (head, v) => { const t = String(v || "").trimEnd(); return t.trim() ? (head + t).split("\n") : []; };
  const cuts = [];
  /* 連絡先と集合場所（財布に入れる） */
  cuts.push(ccard("家族の連絡先", cl(S.family.map((f, i) => famName(f, i) + "　" + (f.tel || "")).concat(["伝言（171）　" + (S.msgTel || ""), "集合場所　" + [S.meet.quake.a + (kmV("km.d") ? "（" + kmV("km.d") + "）" : ""), S.meet.quake.b].filter(Boolean).join(" ／ ")].concat(kmV("km.f") ? ["無事を伝える人　" + [kmV("km.f"), kmV("km.ft")].filter(Boolean).join(" ")] : [], (S.kin || []).filter(x => x.t).map(x => (x.n || "名前なし") + "　" + x.t))))));
  cuts.push(ccard("逃げる場所と、知らせ方", cl([].concat(allPlaces().flatMap(p => EVAC_KINDS.map(([k, n]) => { const e = ((S.evac || {})[p.id] || {})[k] || {}; return (e.a || e.b) ? p.label + "・" + (k === "tsunami" ? "津波" : n) + "：" + [e.a, e.b].filter(Boolean).join(" ／ ") : ""; })), cutLines("知らせ方：", S.contactOther)))));
  cuts.push(ccard("171の伝言「あいたいよ」", cl(["171に電話 → 録音は 1、再生は 2", "電話番号を入れる（市外局番から）", "あ：あなたの名前（フルネーム）", "い：いまいる場所", "た：だれといっしょか", "い：痛いところはあるか", "よ：予告（これからどう行動するか）", "伝言は30秒以内"])));
  /* 一人ひとりのカード */
  ppl.forEach(f => { const i = S.family.indexOf(f), med = !f.noPdf, conds = (f.conds || []).filter(c => c.n);
    const kid = ["toddler", "child", "teen"].includes(f.age), others = S.family.filter(x => x !== f && x.tel).map(x => famName(x, S.family.indexOf(x)) + " " + x.tel);
    cuts.push(ccard(famName(f, i) + " のカード" + (kid ? "（子ども用）" : ""), prnRows(f) + cl([(f.ageSet === false ? "" : AGE_SHORT[f.age]) || "", f.tel ? "電話：" + f.tel : "", emText(f) ? "緊急連絡先：" + emText(f) : "", careOf(f) ? "配慮：" + careOf(f) : "", med && conds.length ? "持病：" + conds.map(c => c.n).join("、") : "", med && medsText(f) ? "薬：" + medsList(f) : "", med && conds.some(c => c.hosp) ? "病院：" + conds.filter(c => c.hosp).map(c => [c.hosp, c.htel].filter(Boolean).join(" ")).join("、") : ""].concat(kid ? (others.length ? others.map(o => "家族：" + o) : ["家族の電話：—"]).concat(["集合場所：" + ([S.meet.quake.a, S.meet.quake.b].filter(Boolean).join(" ／ ") || "—"), "伝言（171）：" + (S.msgTel || "—")]) : [])))); });
  if (one ? (one.cares || {}).hearing : S.care.hearing) cuts.push(ccard("筆談を頼むカード", `<div class="pp-cut-big">耳が聞こえません。<br>筆談をお願いします。</div>`));
  allergyPeople().filter(mine).forEach(f => cuts.push(ccard(famName(f, S.family.indexOf(f)) + " のアレルギー・服薬カード", cl((cutLines("アレルギー：", f.allergy).length ? cutLines("アレルギー：", f.allergy) : ["アレルギー："]).concat(f.noPdf ? [] : cutLines("飲んでいる薬：", medsList(f)).length ? cutLines("飲んでいる薬：", medsList(f)) : ["飲んでいる薬："], epiOf(f).has === "yes" ? cutLines("エピペン：", epiOf(f).place || "あり") : [], ["緊急連絡先：" + emText(f)])))));
  if (!one && acardOld()) cuts.push(ccard("アレルギー・服薬カード（前に書いた分）", cl(cutLines("アレルギー：", S.acard.allergy).concat(cutLines("飲んでいる薬：", S.acard.meds), ["緊急連絡先：" + [S.acard.name, S.acard.tel].filter(Boolean).join(" ")]))));
  if ((one ? (one.cares || {}).pregnant : S.care.pregnant) || hs.length) (hs.length ? hs : [["", ""]]).forEach(x => cuts.push(ccard("産院・医療機関", cl([x[0], x[1] ? "電話：" + x[1] : ""]))));
  if (!one) S.pets.forEach((pt, i) => cuts.push(ccard((pt.name || "ペット " + (i + 1)) + " のカード", cl([PET_KIND[pt.kind] || "", pt.chip === "yes" ? "マイクロチップ：" + (pt.chipNo || "あり") : "", pt.kind === "dog" && pt.tag ? "鑑札：" + pt.tag : "", [pt.illness, pt.meds, pt.allergy].filter(Boolean).length ? "持病・薬・アレルギー：" + [pt.illness, pt.meds, pt.allergy].filter(Boolean).join(" ／ ") : "", (pt.hosp || pt.htel) ? "病院：" + [pt.hosp, pt.htel].filter(Boolean).join(" ") : "", "飼い主：" + S.family.filter(f => f.tel).slice(0, 2).map((f, j) => famName(f, S.family.indexOf(f)) + " " + f.tel).join(" ／ ")]))));
  B.push(...withH("切り取って、子どもや家族に持たせる", pChunks(cuts, 2).map(pGrid)));
  /* 助けてカードは、離れていても読めるように大きくする。書いていない所は、手で書けるように線を出す */
  if ((S.todo["d-card"] || {}).on !== false) B.push(...helpPeople().filter(mine).map(f => `<div class="pp-cut hc"><div class="hc-t">助けてください</div>${helpRows(f).map(([k, v]) => `<div class="hc-r"><b>${k}</b>${v ? `<span>${escTel(v)}</span>` : `<i></i>`}</div>`).join("")}</div>`));
  return B;
}

/* ===== 医療機器の近くに貼る紙（1枚） =====
   書いていない所は、手で書けるように、線だけを出す */
function blocksMed(){
  const row = ([, l, v]) => `<div class="md-row"><b>${esc(l)}</b>${v ? `<div class="md-v">${nl(v)}</div>` : `<div class="md-line"></div>`}</div>`;
  const ts = medTels(), rows = planRows(), who = medPeople().map(f => famName(f, S.family.indexOf(f)) + "さん").join("・");
  return [`<div class="md-119">息が苦しい時や、機器が止まりそうな時は、<b>迷わず119番</b></div>`, `<div class="md-top">停電した時に、見る紙</div>`, row(["", "使う人と、医療機器", [who, medDevs()].filter(Boolean).join("　")])]
    .concat(rows.slice(0, 2).map(row), ts.length ? [`<div class="md-row"><b>電話番号</b>${ts.map(x => `<div class="md-t"><span>${esc(x[1])}</span><span>${esc(x[2])}</span></div>`).join("")}</div>`] : [row(["", "医療機器の会社の電話番号", ""])], rows.slice(2).map(row));
}

/* ===== 本人情報シート（1人1枚） ===== */
function blocksSheet(f, i){
  /* 本人情報シート：書いた所だけを出す（空・なし・未入力は出さない） */
  const BAD = ["", "—", "なし", "未入力", "（未入力）"];
  const ok = v => v != null && !BAD.includes(String(v).trim());
  const kv = rows => { const r = rows.filter(([k, v]) => ok(v)); return r.length ? `<div class="sh-kv">${r.map(([k, v]) => `<b>${esc(k)}</b><span>${esc(v)}</span>`).join("")}</div>` : ""; };
  const card = (cls, title, body) => body ? `<div class="sh-card ${cls}"><div class="sh-h">${esc(title)}</div><div class="sh-b">${body}</div></div>` : "";
  const dstr = v => /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "") ? v.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日") : (v || "");
  const B = [];
  /* 1 名前・要配慮事項・連絡 */
  { const sub = [SEX_L[f.sex] || "", ageLbl(f)].filter(Boolean).join("　　");
    const chips = CARES_PICK.filter(([k]) => (f.cares || {})[k]).map(c => `<i>${esc(c[1].replace(/（.*）/, ""))}</i>`).join("");
    const ids = kv([["住所", (f.addr || "").trim()], ["電話番号", f.tel], ["緊急連絡先", emText(f)]]);
    B.push(`<div class="sh-hero"><div class="sh-name">${esc(famName(f, i))}</div>${sub ? `<div class="sh-sub">${esc(sub)}</div>` : ""}${prnRows(f)}${chips ? `<div class="sh-chips">${chips}</div>` : ""}${ids}</div>`); }
  /* 2 アレルギー */
  { const al = (f.allergy || "").trim(), ep = epiLine(f);
    if (al || (ok(ep) && ep !== "なし")) B.push(`<div class="sh-alert"><div class="sh-at">アレルギー</div>${al ? `<div class="sh-av">${esc(al)}</div>` : ""}${ok(ep) && ep !== "なし" ? `<div class="sh-ep"><b>エピペン</b>${esc(ep)}</div>` : ""}</div>`); }
  /* 2.5 妊娠 */
  { const pr = pregOf(f), d = pregWkText(f);
    const rows = pr.state === "pregnant" ? [["状態", "妊娠中"], ["出産予定日", [dstr(pr.due), d].filter(Boolean).join("　")], ["出産予定の産院", [pr.hosp, pr.htel].filter(Boolean).join("　")], ["母子健康手帳", (HB_L[pr.handbook] || "")], ["経過で気をつけること", (pr.note || "").trim()]] : [];
    B.push(card("sh-preg", "妊娠", (f.cares || {}).pregnant ? kv(rows) : "")); }
  /* 3 医療 */
  { const rows = [["必要な医療ケア", mcareList(f).join("、")]].concat(histOf(f).map((h, j) => ["既往歴 " + (j + 1), histLine(h)])).concat(surgOf(f).map((h, j) => ["手術歴 " + (j + 1), histLine(h)])).concat([["薬の情報", PBOOK_L[f.pbook] || ""]]);
    const tb = (f.conds || []).length ? `<div class="sh-sub2">持病と、病院と、飲んでいる薬</div>` + tbl("1fr 1.2fr 1.6fr", ["持病","病院","薬（量・時間）"], f.conds.map(cd => [esc(cd.n || "—"), esc([cd.hosp, cd.htel].filter(Boolean).join("　")), (cd.meds || []).map(md => esc([md.n, md.dose, md.time].filter(Boolean).join("　"))).join("<br>") || "—"]), 8)[0] : "";
    B.push(card("sh-med", "医療", kv(rows) + tb)); }
  /* 4 ADL */
  { const an = f.adlNote || {}, note = {walk:an.walk, eat:an.eat, toilet:an.toilet, talk:an.talk};
    const rows = ADL_ITEMS.filter(([k]) => (f.adl || {})[k]).map(([k, l]) => `<div class="sh-adl"><span>${esc(l)}</span><i class="lv-${f.adl[k]}">${esc(ADL_L[f.adl[k]])}</i>${(note[k] || "").trim() ? `<em>${esc(note[k].trim())}</em>` : ""}</div>`).join("");
    B.push(card("sh-adlc", "日常生活の動作（ADL）", rows ? `<div class="sh-adlg">${rows}</div>` : "")); }
  /* 5 特徴・接し方 */
  { const tr = traitRows(f); B.push(card("sh-trait", "特徴・接し方", tr.length ? kv(tr) : "")); }
  /* 6 福祉 */
  B.push(card("sh-wf", "福祉の制度", kv([["手帳・受給者証", wfList(f, true).join("、")], ["介護保険", KAIGO_L[(f.wf || {}).kaigo] || ""]])));
  /* 7 かかわる人・機関（電話する順） */
  { const tm = f.team || {}, med = (f.cares && f.cares.medical) ? S.medical : {};
    const fb = {nurse:[med.nurse, med.ntel], helper:[med.helper, med.htel], vendor:[med.vendor, med.vtel]};
    const mainDoc = mainHospOk(f) ? [f.mainHosp, f.mainTel].filter(Boolean).join("　") : ((f.team || {}).doc ? [(f.team || {}).doc, (f.team || {}).docTel].filter(Boolean).join("　") : "");
    const list = (mainDoc ? [["かかりつけ医", mainDoc, "doc"]] : []).concat(TEAM.map(([k, l]) => { const own = [tm[k], tm[k + "Tel"]].filter(Boolean).join("　"), v = own || (fb[k] || []).filter(Boolean).join("　"); return v ? [l, v, k] : null; }).filter(Boolean));
    const ordN = k => parseInt(ordOf(f, k), 10) || 99;
    const rows = list.map((r, j) => [r, j]).sort((a, b) => ordN(a[0][2]) - ordN(b[0][2]) || a[1] - b[1]).map(([r]) => `<div class="sh-tel"><em class="${ordOf(f, r[2]) ? "n" : ""}">${esc(ordOf(f, r[2]) || "")}</em><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join("");
    const emId = emWho(f), others = S.family.filter(o => o.id !== f.id && o.id !== emId && o.tel).map(o => `<div class="sh-tel"><em></em><b>家族：${esc(famName(o, S.family.indexOf(o)))}</b><span>${esc(o.tel)}</span></div>`).join("");
    B.push(card("sh-team", "かかわる人・機関（電話する順）", rows + others)); }
  return B.filter(Boolean);
}

function newPage(stage, title){
  const p = document.createElement("div"); p.className = "pdfpage";
  p.innerHTML = `<div class="pp-head"><img src="${IMG.widet}" alt=""><h1>${esc(title)}</h1></div><div class="pp-body"></div>
    <div class="pp-foot"><span>${APP_NAME} ／ ${ORG}</span><span class="pp-pn"></span></div>`;
  stage.appendChild(p); return p;
}
function coverPage(stage, title, note){
  const p = document.createElement("div"); p.className = "pdfpage pp-cover";
  p.innerHTML = `<img class="ring" src="${IMG.ring}" alt=""><div class="pp-org">${ORG}</div><h1>${APP_NAME}</h1><div class="pp-cover-title">${esc(title)}</div>
    <div style="font-size:15px">${stamp()} 作成</div>${note ? `<div class="pp-box" style="max-width:520px;text-align:left;font-size:13px">${note}</div>` : ""}`;
  stage.appendChild(p); return p;
}
function paginate(stage, title, blocks){
  const pages = []; let cur = newPage(stage, title);
  for (const b of blocks){
    if (b === PB){ if (cur.querySelector(".pp-body").children.length){ pages.push(cur); cur = newPage(stage, title); } continue; }
    const body = cur.querySelector(".pp-body");
    body.insertAdjacentHTML("beforeend", b);
    if (body.scrollHeight > body.clientHeight + 1 && body.children.length > 1){
      body.lastElementChild.remove(); pages.push(cur); cur = newPage(stage, title);
      cur.querySelector(".pp-body").insertAdjacentHTML("beforeend", b.replace(/ hidden data-ml/g, ""));
    }
  }
  pages.push(cur); return pages;
}
function overlay(msg){
  let o = document.getElementById("ov"); if (o) o.remove();
  o = document.createElement("div"); o.className = "overlay"; o.id = "ov";
  o.innerHTML = `<div class="card stack"><h2>${msg}</h2><p class="small" id="ov-p">しばらくお待ちください。</p></div>`; document.body.appendChild(o); return o;
}
/* 使う文字の書体を、先に読みこむ */
async function pdfFonts(blocks){
  const t = [...new Set(blocks.join("").replace(/<[^>]*>/g, "") + APP_NAME + ORG + "0123456789年月日作成 /")].join("");
  try{ await Promise.all(["400", "700"].map(w => document.fonts.load(w + ' 14px "BIZ UDPGothic"', t))); }catch(e){}
}
/* PDFの部品は、別の枠の中で文字の幅を測る。電波がない時は、その枠に書体が届かず、文字がずれるので、こちらから渡す */
const FONT_BUF = {};
async function giveFonts(doc){
  try{
    const W = doc.defaultView, on = new Set([...document.fonts].filter(f => f.status === "loaded").map(f => f.weight + "|" + f.unicodeRange.replace(/\s/g, "").toUpperCase()));
    const rules = [...document.styleSheets].filter(x => /font\/font\.css$/.test(x.href || "")).flatMap(x => [...x.cssRules].map(r => [r, x.href]));
    await Promise.all(rules.map(async ([r, base]) => {
      const c = r.style, w = c.getPropertyValue("font-weight"), u = c.getPropertyValue("unicode-range"), m = /url\("?([^")]+)"?\)/.exec(c.getPropertyValue("src"));
      if (!m || !on.has(w + "|" + u.replace(/\s/g, "").toUpperCase())) return;
      const url = new URL(m[1], base).href, buf = FONT_BUF[url] || (FONT_BUF[url] = await (await fetch(url)).arrayBuffer());
      const f = new W.FontFace("BIZ UDPGothic", buf, {weight:w, unicodeRange:u}); await f.load(); doc.fonts.add(f);
    }));
  }catch(e){ console.warn(e); }
}
/* ===== 印刷する時だけ聞くこと（本名・生年月日） =====
   PRN は、画面を開いている間だけ覚えておく物。S に入れない（入れると、端末に保存される） */
let PRN = {};
const PRN_KINDS = ["book", "card", "sheet"];
let CARD_WHO = "";   /* 切り取りカードを、だれの分だけ作るか。空なら家族みんな */
const cardOne = () => S.family.find(f => f.id === CARD_WHO) || null;
const prnPeople = kind => kind === "sheet" ? [S.family.find(f => f.id === S.ui.sheetWho) || S.family[0]].filter(Boolean) : kind === "card" && cardOne() ? [cardOne()] : S.family;
const prnJp = v => v.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日");
/* 書いていない所は、手で書けるように線を出す */
const prnRows = f => { const p = PRN[f.id] || {}, b = PRN[f.id] ? p.birth : f.birth || ""; return `<div class="pp-hw">${[["本名", p.name], ["生年月日", b && prnJp(b)]].map(([k, v]) => `<div class="hw-r"><span>${k}</span>${v ? `<em>${esc(v)}</em>` : "<i></i>"}</div>`).join("")}</div>`; };
const prnIn = (f, cell) => cell.replace("</b>", () => "</b>" + prnRows(f));
/* 重なる小さな画面（見た目は 12-sheet.css と同じ部品）。うしろの画面は動かさない */
function prnBox(name, body, foot){
  const o = overlay(""); o.className = "prnov";
  o.innerHTML = `<div class="shbg"></div><div class="shwrap"><div class="shbox prn" role="dialog" aria-modal="true" aria-label="${esc(name)}" tabindex="-1"><h2 class="shhd">${esc(name)}</h2><div class="shbody"><div class="stack">${body}</div></div>${foot ? `<div class="shft">${foot}</div>` : ""}</div></div>`;
  jwWrap(o); o.querySelector(".shbox").focus({preventScroll:true}); return o;
}
const PRN_CLOSE = `<button type="button" class="btn ghost" data-act="closeOverlay">閉じる</button>`;
/* 紙ごとの、短い説明と、のる個人の情報の注意（注意は、下線の中だけに入れず、画面に残す） */
const PRN_ABOUT = {
  book:["家族の連絡先、集合場所、避難場所などを、1冊にまとめます。", "電話番号や、持病・薬"],
  card:["家族の連絡先と、1人ずつのカードです。", "電話番号や、持病・薬"],
  mono:["わが家の備えるモノを、置き場所ごとにまとめます。", ""],
  summary:["家族、災害のリスク、備えの進み具合をまとめます。", ""],
  sheet:["その人の体のことや連絡先を、病院や避難所で伝えるための紙です。", "持病・薬"]
};
function prnAsk(kind){
  PRN = {}; CARD_WHO = "";
  const ab = PRN_ABOUT[kind]; if (!ab){ makePDF(kind); return; }
  const ppl = PRN_KINDS.includes(kind) ? prnPeople(kind) : [], sf = kind === "sheet" ? ppl[0] : null; if (kind === "sheet" && !sf) return;
  const how = (v, l, on) => `<label class="opt"><input type="radio" name="prnhow" value="${v}" ${on ? "checked" : ""}><span>${l}</span></label>`;
  prnBox(sf ? famName(sf, S.family.indexOf(sf)) + "の本人情報シート" : pdfTitle(kind), `<p class="prab">${ab[0]}</p>
    ${ab[1] ? `<div class="note">${ex(ab[1], "人に渡す前に、載せてよいか確認してください。" + (kind === "sheet" ? "「この人の持病と薬は、防災手帳と切り取りカードに載せない」を選んでいても、このシートには入ります。" : ""))}が入ります。</div>` : ""}
    ${kind === "card" && ppl.length > 1 ? `<label class="prnl prwho"><span>だれの分</span><select id="cardwho"><option value="">家族みんな</option>${ppl.map(f => `<option value="${f.id}">${esc(famName(f, S.family.indexOf(f)))}</option>`).join("")}</select></label>` : ""}
    ${ppl.length ? `<div class="prhow"><b>${exT("本名と生年月日", "災害の時は、保険証がなくても、名前・生年月日・連絡先などを伝えれば、病院にかかれることがあります。")}</b><div class="opts yn" role="radiogroup" aria-label="本名と生年月日">${how("hand", "紙に手で書く", 1)}${how("here", "ここで入れる")}</div></div>
    <div class="stack" id="prnform" hidden>${prnForm(ppl)}</div>` : ""}`,
    `<button type="button" class="btn" data-act="prnGo" data-kind="${kind}">PDFを作る</button>${PRN_CLOSE}`);
}
const prnForm = ppl => `<p class="wzsafe"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 018 0v3h1a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V9a1 1 0 011-1zm2 0h4V5a2 2 0 00-4 0z" fill="#1F4A33"/></svg><span>アプリには保存されません。空いた所は、紙に手で書けます。</span></p>
    ${ppl.map(f => { const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.birth || "") || []; const n = (k, ph, l, len) => `<input type="text" inputmode="numeric" maxlength="${len}" class="${k === "y" ? "bdy" : k === "m" ? "bdm" : "bdd"}" data-prn="${f.id}:${k}" value="${{y:b[1], m:b[2] && +b[2], d:b[3] && +b[3]}[k] || ""}" placeholder="${ph}" aria-label="${esc(wzLabel(f))}の${l}" autocomplete="off">`;
      return `<div class="prnp" data-pf="${f.id}">${ppl.length > 1 ? `<b class="prnn">${esc(wzLabel(f))}</b>` : ""}
        <label class="prnl"><span>本名</span><input type="text" data-prn="${f.id}:name" placeholder="例：山田 ${exName(S.family.indexOf(f))}" autocomplete="off"></label>
        <div class="prnl"><span>生年月日</span><div class="bdrow">${n("y", "1991", "生まれた年（西暦）", 4)}<span>年</span>${n("m", "10", "生まれた月", 2)}<span>月</span>${n("d", "29", "生まれた日", 2)}<span>日</span></div></div><p class="tiny" data-prnmsg="${f.id}" aria-live="polite"></p></div>`; }).join("")}`;
document.addEventListener("change", e => { if (e.target && e.target.id === "cardwho"){ CARD_WHO = e.target.value; document.querySelectorAll("#ov [data-pf]").forEach(x => { x.hidden = !!CARD_WHO && x.dataset.pf !== CARD_WHO; }); }
  if (e.target && e.target.name === "prnhow"){ const f = document.getElementById("prnform"); if (f) f.hidden = e.target.value !== "here"; } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector("#ov.prnov [data-act=closeOverlay]")) ACT.closeOverlay(); });
document.addEventListener("input", e => { const k = e.target && e.target.dataset && e.target.dataset.prn; if (!k) return; const m = document.querySelector(`[data-prnmsg="${k.split(":")[0]}"]`); if (m) m.textContent = ""; });
async function prnGo(kind){
  PRN = {};
  const hand = !document.querySelector("[name=prnhow][value=here]:checked");
  if (!hand){
    let bad = null;
    for (const f of prnPeople(kind)){
      const v = k => { const e = document.querySelector(`[data-prn="${f.id}:${k}"]`); return e ? e.value.trim() : ""; };
      const r = {y:toHalf(v("y")), m:toHalf(v("m")), d:toHalf(v("d"))}, any = r.y || r.m || r.d, c = bdCheck(r), msg = any && !c.ok ? (c.msg || "年・月・日を、全部入れてください") : "";
      const e = document.querySelector(`[data-prnmsg="${f.id}"]`); if (e) e.textContent = msg;
      if (msg) bad = bad || document.querySelector(`[data-prn="${f.id}:y"]`);
      PRN[f.id] = {name:v("name"), birth:c.ok ? c.str : ""};
    }
    if (bad){ PRN = {}; bad.focus(); return; }
  }
  try{ await makePDF(kind); } finally { PRN = {}; }
}
const pdfTitle = kind => ({book:"防災手帳", card:"切り取りカード", mono:"備えるモノリスト", sheet:"本人情報シート", med:"医療機器の近くに貼る紙"})[kind] || "現状まとめ";
async function makePDF(kind){
  const title = pdfTitle(kind);
  const sf = kind === "sheet" ? (S.family.find(f => f.id === S.ui.sheetWho) || S.family[0]) : null; if (kind === "sheet" && !sf) return;
  const c1 = kind === "card" ? cardOne() : null, sfi = sf ? S.family.indexOf(sf) : 0;
  const ov = prnBox("PDFを作っています", `<p class="prab" id="ov-p" role="status">しばらくお待ちください</p>`); const setP = t => { const e = document.getElementById("ov-p"); if (e) e.textContent = t; };
  let stage;
  try{
    await ensureLibs();
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    stage = document.createElement("div"); stage.className = "pdfstage"; document.body.appendChild(stage);
    const cover = ["sheet","mono","med","card"].includes(kind) ? null : coverPage(stage, title, kind === "book"
      ? "この手帳には、家族の電話番号や持病・薬が入っています。他の人に渡す前に、載せてよいか確認してください。"
      : "相談する時に見せるための、いまの入力内容のまとめです。");
    const blocks = kind === "book" ? blocksBook() : kind === "card" ? blocksCards(c1) : kind === "mono" ? blocksMono() : kind === "sheet" ? blocksSheet(sf, sfi) : kind === "med" ? blocksMed() : blocksSummary();
    await pdfFonts(blocks);
    const pages = (cover ? [cover] : []).concat(paginate(stage, kind === "sheet" ? "本人情報シート　" + famName(sf, sfi) : c1 ? title + "　" + famName(c1, S.family.indexOf(c1)) : title, blocks));
    pages.forEach((p, i) => { const n = p.querySelector(".pp-pn"); if (n) n.textContent = `${i + 1} / ${pages.length}`; });
    const { jsPDF } = window.jspdf; const doc = new jsPDF({unit:"pt", format:"a4", compress:true});
    const thumbs = [];
    for (let i = 0; i < pages.length; i++){
      setP(`${i + 1} / ${pages.length} ページ`);
      await new Promise(r => setTimeout(r, 30));
      const cv = await html2canvas(pages[i], {scale:1.6, backgroundColor:"#ffffff", logging:false, useCORS:true, onclone:giveFonts, windowWidth:794, scrollX:0, scrollY:0});
      const url = cv.toDataURL("image/jpeg", 0.88); thumbs.push(url);
      if (i) doc.addPage();
      doc.addImage(url, "JPEG", 0, 0, 595.28, 841.89);
    }
    const blob = doc.output("blob");
    stage.remove(); stage = null;
    window.PDF_LAST = {blob, name:`わが家の備えリストメーカー_${title}${sf ? "_" + famName(sf, sfi) : c1 ? "_" + famName(c1, S.family.indexOf(c1)) : ""}_${ymd()}.pdf`};
    if (!ov.isConnected) return;
    prnBox("PDFができました", `<button type="button" class="btn block" data-act="savePdf">PDFを保存する</button><p class="tiny" id="pdf-why"></p>
      <p class="prhelp">${ex("印刷のしかた", IS_IOS ? "「PDFを保存する」を押して、出てきた画面で「プリント」を選びます。" : "保存したPDFを開いて、印刷します。")}${ex("保存できない時", "下の画像を長押しすると、1枚ずつ保存できます。")}</p>
      <div class="thumbs">${thumbs.map((u, i) => `<img src="${u}" alt="${i + 1}ページ目">`).join("")}</div>`, PRN_CLOSE);
  }catch(e){
    if (stage) stage.remove();
    prnBox("PDFを作れませんでした", `<p class="prab">もう一度お試しください。入力した内容は、消えずに残っています。</p>`, PRN_CLOSE);
    console.error(e);
  }
}


try{ document.documentElement.style.setProperty("--town", "url(" + IMG.town + ")"); }catch(e){}
load(); closePops(); wizInit(); a2Init(); S.ui.expAll = false; getInit(); render(false);
/* 閉じずに裏に置いたまま、また開いた時も、期限を知らせる（16b-expiry.js） */
addEventListener("visibilitychange", etipBack);
/* 電波がない時も開けるようにする／保存した内容が消えにくいように、ブラウザに頼む */
if (!TRY && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  /* 開くたびに、新しい版がないかも見る（あれば裏で入れて、次に開いた時に出る） */
  const reg = () => navigator.serviceWorker.register(TOP + "sw.js").then(r => r.update()).catch(() => {});
  if (document.readyState === "complete") reg(); else addEventListener("load", reg);
}
try{ if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }catch(e){}

;(()=>{ const f = () => document.body.classList.toggle("scd", window.scrollY > 60); window.addEventListener("scroll", f, {passive:true}); f(); })();

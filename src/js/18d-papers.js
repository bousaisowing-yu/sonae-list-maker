/* ===== 備えるモノリスト・本人情報シート・現状まとめ（PDF） =====
   見た目と部品は、防災手帳（18c-book.js、20-book.css）と同じ。足した分は 21-papers.css。
   のせる物は、市や県のチェックリスト、避難の計画、救急の情報シートの記入欄をもとにした（一覧は 17-help.js の「参考にした資料」） */
const ppDate = (w, n) => `<div class="pa-date"><span>${stamp()} 作成</span><span>${w}${'<i></i>'.repeat(n || 1)}</span></div>`;

/* ===== 備えるモノリスト。置き場所ごとに、ページを分ける（持ち出し袋の紙は袋の中に、備蓄の紙は棚に、別々に置けるように） ===== */
const mlBox = on => `<i class="ml-ck">${on ? "✓" : ""}</i>`;
const mlExp = e => e.exp ? `<b${expState(e.exp) === 2 ? ' class="late"' : ""}>${esc(shortYm(e.exp))}</b>` : "";
function mlItem(e){
  const r = e.r, m = r.m || {}, st = rowSt(r), name = e.item && e.name !== shortName(r.name) ? r.name + "：" + e.name : e.name;
  /* メモ。持ち歩く物は、人ごとに書ける */
  const ml = t => t ? `<small>メモ：${esc(t)}</small>` : "", me = e.item ? "" : memoOf(r, "");
  if (e.grp) return `<div class="ml-r g"><span></span><span class="ml-nm">${esc(name)}${ml(me)}</span></div>`;
  /* 持ち歩く物は、人ごとにチェックする */
  if (byWho(r) && !e.item) return `<div class="ml-r w"><span class="ml-nm">${esc(name)}${ml(me)}</span><span class="ml-who">${whoIds(r).map(id => `<span>${mlBox(whoHave(st, id))}${esc((r.elig.find(x => x[0] === id) || [])[1] || "")}${memoOf(r, id) ? "（" + esc(memoOf(r, id)) + "）" : ""}</span>`).join("")}</span></div>`;
  const have = e.item ? !!(rowItems(r)[e.idx] || {}).have : rowHave(r);
  const tgt = !e.item && r.pl !== "d" && (m.q || QTY_IDS.has(m.id)) ? monoQty(m, r.pl) : "";
  return `<div class="ml-r">${mlBox(have)}<span class="ml-nm">${esc(name)}${ml(me)}</span><span class="n">${tgt ? esc(fmtN(tgt) + (m.unit || "")) + (isMilk(m.id) ? "<small>粉と液体を合わせて</small>" : "") : ""}</span><span class="h">${e.qty ? `<b>${esc(e.qty)}</b>` : ""}</span><span class="x">${mlExp(e)}</span></div>`;
}
/* hidden data-ml の所は、ページの一番上に来た時だけ見せる（paginate で外す）。どこの続きか、分かるように */
const mlBlank = `<div class="ml-r">${mlBox(0)}<span class="ml-nm"></span><span></span><span class="h"></span><span class="x"></span></div>`;
function blocksMono(){
  BK_N = 0;
  const B = [], known = CATS.map(c => c[0]), n = needNums();
  const NOTE = {d:"出かける時に、いつも持つ物", b:"避難する時に、持って行く物", s:"家で過ごすための物"};
  PLACES.forEach(([pl, pn]) => {
    const ents = monoListEntries(activeRows().filter(r => r.pl === pl), "", true).filter(e => !e.grp || memoOf(e.r, ""));
    const th = pl === "d" ? "" : '<div class="ml-r th"><span></span><span class="ml-nm">品物</span><span>必要な量</span><span>用意した量</span><span>期限</span></div>';
    if (B.length) B.push(PB);
    const top = pl === "d" ? "" : `<div class="pa-at">${bkRows([["置き場所", pl === "b" ? S.stash.bag : S.stash.stock, "line"], ["見直す時期", S.stash["rv" + pl], "line"]])}</div>`;
    const need = pl !== "s" ? "" : `<div class="pa-need">${[["水", fmtN(n.water[0]) + "L"], ["トイレ", fmtN(n.toilet[0]) + "回分"]].concat(n.hi ? [["食べ物", (n.lo === n.hi ? fmtN(n.lo) : fmtN(n.lo) + "〜" + fmtN(n.hi)) + "kcal"]] : [], n.ml ? [["ミルク", fmtN(n.ml) + "ml"]] : []).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("")}</div>`;
    B.push(`<div class="bk-sec">${bkT(pn + (pl === "s" ? `（${n.days}日分）` : ""))}<div class="pa-hd"><div class="pa-lead">${NOTE[pl]}</div>${ppDate("確かめた日", 3)}</div>${top}${need}${pl === "b" ? '<div class="pa-tip">背負って、歩ける重さにします。目安は、男性で15kg、女性で10kgくらいまでです。</div>' : ""}</div>`);
    let first = true;
    const bl = CATS.concat([["", "その他"]]).flatMap(([ck, cn]) => {
      const es = ents.filter(e => ck ? e.r.cat === ck : !known.includes(e.r.cat));
      return es.length ? pChunks(es, 4).map((ch, i) => { const h = first ? "" : " hidden data-ml"; first = false;
        return `<div class="ml-g${i ? " c" : ""}">${th.replace('<div class="ml-r th"', '<div class="ml-r th"' + h)}<div class="ml-c"${i ? " hidden data-ml" : ""}>${esc(cn)}${i ? "（つづき）" : ""}</div>${ch.map(mlItem).join("")}</div>`; }) : []; });
    B.push(...(bl.length ? bl : ['<div class="bk-box">まだ選んだ物がありません</div>']));
    B.push(`<div class="ml-g ml-add"><div class="ml-c">わが家で足す物</div>${mlBlank}</div>`);
  });
  return B;
}

/* ===== 本人情報シート（1人1枚。救急の人・病院・避難所の人に見せる） =====
   大事な所（アレルギー・連絡先・病気と薬）は、書いていなくても線を出す。そのほかは、書いた所だけを出す */
const TOOLS = [["glass","眼鏡・コンタクトレンズ"],["ear","補聴器"],["teeth","入れ歯"],["cane","杖・歩行器"],["chair","車いす"],["pace","ペースメーカー"]];
const toolsOf = f => TOOLS.filter(([k]) => (f.tools || {})[k]).map(x => x[1]);
function blocksSheet(f, i){
  BK_N = 0;
  const B = [], BAD = ["", "—", "なし", "未入力", "（未入力）"], ok = v => v != null && !BAD.includes(String(v).trim()), tr = traitOf(f), t = k => bkV(tr[k]);
  const sec = (title, note, body) => { if (body.length) B.push(...bkSec(bkH(title, note), body)); };
  const box = (rows, c) => { const h = bkRows(rows.map(([k, v, x]) => [k, ok(v) ? v : "", x])); return h ? [`<div class="bk-box ${c || ""}">${h}</div>`] : []; };
  const dstr = v => String(v || "").replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => y + "年" + Number(m) + "月" + Number(d) + "日");
  /* 名前 */
  B.push(`<div class="pa-me">${whoPic(f, i)}<div class="pa-nm"><b>${esc(famName(f, i))}</b><small>${[ageLbl(f), f.sex === "x" ? "" : SEX_L[f.sex]].filter(Boolean).map(esc).join("・")}</small></div><div class="pa-hw">${prnRows(f)}</div>
    <div class="pa-id">${bkRows([["住所", f.addr || bkAddr(), "line"], ["電話番号", f.tel, "line"], ["夜に寝ている部屋", f.room, "line"]])}</div></div>`);
  B.push(ppDate("見直した日", 2));
  /* まず知ってほしいこと */
  { const ep = epiOf(f), care = CARES_PICK.filter(([k]) => k !== "allergy" && (f.cares || {})[k]).map(c => c[1]), mc = mcareList(f);
    B.push(...bkSec(bkH("まず、知ってほしいこと"), [`<div class="pa-first">${bkRows([["アレルギー", bkV(f.allergy) || (ynOf(f, "allergy") === "no" ? "なし" : ""), "line" + (bkV(f.allergy) ? " al" : "")]].concat(ep.has === "yes" ? [["エピペン", [ep.place ? "置き場所：" + ep.place : "", ep.exp ? "期限：" + ep.exp : ""].filter(Boolean).join("　") || "あり", "al"]] : [],
      [["必要な配慮", care.join("、"), "line"], ["医療ケア", mc.join("、")], ["してはいけないこと", t("never"), t("never") ? "al" : ""], ["使っている物", toolsOf(f).join("、"), "line"]]))}</div>`])); }
  /* 緊急連絡先。本人が選んだ人を1番にして、電話番号がある家族、親戚の順 */
  { const em = emWho(f), L = [], seen = new Set(), add = (n, tel, l) => { const k = telNum(tel) || bkV(n); if (!bkV(tel) || seen.has(k)) return; seen.add(k); L.push([n, tel, l]); };
    if (em === "other") L.push([bkV(f.emName), bkV(f.emTel), ""]), seen.add(telNum(f.emTel)); else if (em){ const o = S.family.find(x => x.id === em); L.push([famName(o, S.family.indexOf(o)), bkV(o.tel), "家族"]); seen.add(telNum(o.tel)); }
    S.family.forEach((o, j) => { if (o !== f && o.id !== em) add(famName(o, j), o.tel, "家族"); }); add(kmV("km.f") || "遠くの人", kmV("km.ft"), ""); (S.kin || []).forEach(x => add(bkV(x.n) || "名前なし", x.t, ""));
    while (L.length < 2) L.push(["", "", ""]);
    sec("緊急連絡先", "上から順に、電話してください", [`<div class="pa-tels">${L.slice(0, 4).map(([n, tel, l], j) => `<div><i>${j + 1}</i><b>${esc(n)}</b>${l ? `<small>${l}</small>` : ""}${tel ? `<em>${escTel(tel)}</em>` : "<u></u>"}</div>`).join("")}</div>`]); }
  /* 病気と薬 */
  { const conds = (f.conds || []).filter(c => bkV(c.n) || bkV(c.hosp) || (c.meds || []).length), main = mainHospOk(f) ? [f.mainHosp, f.mainTel] : [(f.team || {}).doc, (f.team || {}).docTel], hs = main.map(bkV).filter(Boolean).join("　"), none = ynOf(f, "cond") === "no";
    const row = c => `<div><span>${c[0]}</span><span>${c[1]}</span><span>${c[2]}</span></div>`, head = '<div class="th"><span>持病</span><span>病院</span><span>飲んでいる薬（量・時間）</span></div>';
    const list = conds.length ? conds.map(c => row([`<b>${esc(c.n || "")}</b>`, escTel([c.hosp, c.htel].filter(Boolean).join("\n")), (c.meds || []).map(m => esc([m.n, m.dose, m.time].filter(Boolean).join("　"))).join("<br>")])) : none ? [row(["なし", "", ""])] : [row(["", "", ""]), row(["", "", ""])];
    const p = pregOf(f);
    sec("病気と薬", "", pChunks(list, 4).map(l => `<div class="pa-med">${head}${l.join("")}</div>`)
      .concat(box([["かかりつけの病院", hs, conds.length ? "" : "line"]].concat(histOf(f).map(h => ["前にかかった病気", histLine(h)]), surgOf(f).map(h => ["前に受けた手術", histLine(h)]), [["薬の情報", PBOOK_L[f.pbook]]]), "md")));
    if (p.state === "pregnant") sec("妊娠", "", box([["出産予定日", [dstr(p.due), pregWkText(f)].filter(Boolean).join("　"), "line"], ["産院", [p.hosp, p.htel].filter(Boolean).join("　"), "line"], ["母子健康手帳", HB_L[p.handbook]], ["気をつけること", p.note]], "md")); }
  /* 日常生活 */
  { const nt = f.adlNote || {}, L = ADL_ITEMS.filter(([k]) => (f.adl || {})[k] || bkV(nt[k])).map(([k, l]) => `<div class="pa-adl"><span>${esc(l)}</span>${(f.adl || {})[k] ? `<i class="${f.adl[k]}">${esc(ADL_L[f.adl[k]])}</i>` : "<i></i>"}<b>${nl(bkV(nt[k]))}</b></div>`);
    sec("普段の生活で、手伝いがいること", "", L.length ? [`<div class="bk-box">${L.join("")}</div>`] : []); }
  sec("伝え方と、接し方", "", box(traitRows(f).filter(x => x[0] !== "してはいけないこと")));
  /* 避難する時 */
  { const pl = bkPlaces().map(([n, rows]) => [n, (rows.find(x => x[0] === "家から") || [])[1]]).filter(x => x[1]), go = (goRows().find(x => x[0] === famName(f, i)) || [, []])[1].filter(x => x[0] !== "どこへ");
    const rd = READ.filter(x => [].concat(x.care).some(k => (f.cares || {})[k] || (k === "senior" && f.age === "senior"))).flatMap(x => x.s);
    sec("避難する時", "", box([["避難場所", pl.map(x => x.join("：")).join("\n"), "line"], ["避難所", [kmV("km.e"), kmV("km.e2")].filter(Boolean).join("\n"), "line"]].concat(go.length ? go.map(([k, v]) => [({"だれと":"手伝う人"})[k] || k, v]) : needsGoWith(f) ? [["手伝う人", "", "line"]] : [])));
    if (rd.length) sec("避難所で、お願いしたいこと・すること", "", [`<div class="bk-box">${[...new Set(rd)].map(l => `<div class="bk-li">${esc(l)}</div>`).join("")}</div>`]); }
  /* 福祉と、かかわる人（電話する順） */
  { const tm = f.team || {}, med = (f.cares || {}).medical ? S.medical : {}, fb = {nurse:[med.nurse, med.ntel], helper:[med.helper, med.htel], vendor:[med.vendor, med.vtel]}, no = k => parseInt(ordOf(f, k), 10) || 99;
    const L = TEAM.map(([k, l]) => [l, [tm[k], tm[k + "Tel"]].filter(Boolean).join("　") || (fb[k] || []).filter(Boolean).join("　"), k]).filter(x => x[1]).sort((a, b) => no(a[2]) - no(b[2]));
    sec("福祉の制度と、支えてくれる人", "", box([["手帳・受給者証", wfList(f, true).join("、")], ["介護保険", KAIGO_L[(f.wf || {}).kaigo]]].concat(L))); }
  B.push(`<div class="bk-sec bk-memo">${bkH("そのほかに、伝えたいこと")}<div></div></div>`);
  return B;
}

/* ===== 現状まとめ（相談する時に見せる。今できていることと、まだのことが、一目で分かるように） =====
   持病・薬・電話番号・アレルギーの中身は、のせない */
const suCk = (on, t, s) => `<div class="su-i${on ? " on" : ""}">${mlBox(on)}<span>${esc(t)}${s ? `<small>${s}</small>` : ""}</span></div>`;
const suList = items => pChunks(items, 2).map(c => `<div class="su-2">${c.join("")}</div>`);
function blocksSummary(){
  BK_N = 0;
  const B = [], ks = kotoStats();
  const bar = (n, d, t) => `<div class="su-bar"><span>${t}</span><b>${d}<small> / ${n}</small></b><i><u style="width:${n ? Math.round(d / n * 100) : 0}%"></u></i></div>`;
  B.push(`<div class="bk-sec">${bkT("わが家の、今")}${ppDate("相談した日")}<div class="su-top">${bar(ks.n, ks.d, "備えるコト")}${PLACES.map(([k, n]) => { const s = monoStats(k); return bar(s.n, s.d, n); }).join("")}</div></div>`);
  const ask = askLines().map(x => x.replace(/^・/, "")), memo = n => '<i class="bk-line"></i>'.repeat(n);
  B.push(`<div class="bk-sec">${bkH("相談したいこと")}<div class="bk-box su-ask">${ask.map(x => `<div class="bk-li">${esc(x)}</div>`).join("")}${memo(ask.length ? 2 : 3)}</div></div>`);
  /* 家族と住まい */
  B.push(...bkSec(bkT("家族と住まい", "sec-family"), pChunks(S.family, 6).map(c => `<div class="su-fam">${c.map(f => { const i = S.family.indexOf(f); return `<div>${whoPic(f, i)}<b>${esc(famName(f, i))}</b><small>${esc((f.ageSet === false ? "" : AGE_SHORT[f.age]) || "")}</small><span>${esc(careOf(f))}</span></div>`; }).join("")}</div>`)));
  B.push(`<div class="bk-box">${bkRows([["住まい", (HOUSING_L[S.housing] || "") + (S.housing.endsWith("mansion") && S.housingTotal ? `（${S.housingTotal}階建ての${S.housingFloor || "？"}階）` : ""), "line"], ["ペット", S.pets.map((p, i) => (p.name || "ペット " + (i + 1)) + "（" + (PET_KIND[p.kind] || "種類は未入力") + "）").join("、")], ["いつも行く所", S.places.map(plName).join("、")], ["備蓄の日数", (Number(S.days) || 3) + "日分"]])}</div>`);
  /* 災害の危険 */
  B.push(...bkRisk().map(x => x.replace("災害の危険", "ハザードマップと、揺れやすさ")));
  /* 建物 */
  { const sm = bldgSummary(), li = (l, c) => l.length ? l.map(x => `<div class="bk-li ${c}">${esc(x)}</div>`).join("") : '<div class="bk-li">まだありません</div>';
    B.push(...bkSec(bkH("自宅の建物", "建物が安全かどうかは、このアプリでは判断していません"), [`<div class="bk-2"><div class="bk-box"><div class="bk-rt">確認できていること</div>${li(sm.ok, "")}</div><div class="bk-box"><div class="bk-rt no">まだ確認できていないこと</div>${li(sm.gap, "")}</div></div>`]));
    const has = k => hasOwn(k) ? "ある" : (S[k] || {}).has === "no" ? "ない" : "まだ入れていません";
    B.push(...bkSec(bkH("火事への備え"), [`<div class="bk-3 su-3">${[["住宅用火災警報器","alarm"],["住宅用消火器具","fext"],["感震ブレーカー","breaker"]].map(([n, k]) => `<div class="${hasOwn(k) ? "on" : ""}"><span>${n}</span><b>${has(k)}</b></div>`).join("")}</div>`])); }
  /* 避難と連絡 */
  { const st = (n, v) => [n, v, "line"], yes = v => bkV(v) ? "決めた" : "", q = S.meet.quake, km = kmPdf(/^km\.(e2?|w|r)$/);
    B.push(`<div class="bk-sec">${bkT("避難と、連絡")}<div class="bk-box">${bkRows([st("集合場所", [q.a, q.b].filter(Boolean).join("\n")), st("避難場所", bkPlaces().flatMap(([n, rows]) => rows.filter(x => x[1]).map(x => n + "：" + x[1] + (x[0] === "家から" ? "" : "（" + x[0] + "）"))).join("\n")), st("避難所", [kmV("km.e"), kmV("km.e2")].filter(Boolean).join("\n")), st("避難を始める時", kmV("km.w")), st("171で使う番号", yes(S.msgTel)), st("無事を伝える遠くの人", yes(kmV("km.f") || kmV("km.ft"))), st("家族の役割", kmV("km.r"))])}</div></div>`);
    B.push(...bkSec(bkH("そのほかに決めたこと"), bkQa(km)));
    B.push(...bkSec(bkH("最悪の状況を考えたか"), [`<div class="bk-box">${bkRows(WORST.map(([k, n]) => [n, S.worst[k].map(x => ["いつ：" + (x.when || "（未入力）"), "だれがどこに：" + (x.text || "（未入力）")].concat(S.family.map((f, j) => (x.acts || {})[f.id] ? famName(f, j) + "：" + x.acts[f.id] : "").filter(Boolean)).join("\n")).join("\n\n") || "まだ書いていません"]))}</div>`])); }
  /* 備えるコト */
  { const note = it => it.id === "s-read" && calmOld() ? "自分が落ち着ける方法：" + nl(calmOld()) : noteOf(it) ? noteLines(it).map(nl).join("<br>") : S.todo[it.id] && S.todo[it.id].memo ? "メモ：" + esc(S.todo[it.id].memo) : "";
    const seen = new Set(), all = kotoDecide().concat(kotoByPhase().flatMap(x => x.items), kotoByCare().flatMap(g => g.items), kotoWorkGroups().flatMap(g => g.items)).filter(it => it.id !== "ask-all" && !seen.has(it.id) && seen.add(it.id)).sort((a, b) => PRI_ORDER[kPri(a)] - PRI_ORDER[kPri(b)]);
    const row = on => suList(all.filter(it => (kSt(it) === 3) === on).map(it => suCk(on, it.t, [!on && kSt(it) ? ST[kSt(it)] : "", note(it)].filter(Boolean).join("<br>"))));
    B.push(...bkSec(bkT("備えるコト") + bkH("これから備える", `${all.filter(it => kSt(it) !== 3).length}件`), row(false).filter(x => x.includes("su-i")).concat(row(false)[0].includes("su-i") ? [] : ['<div class="bk-box">全部、備え完了です</div>'])));
    if (all.some(it => kSt(it) === 3)) B.push(...bkSec(bkH("備え完了", `${all.filter(it => kSt(it) === 3).length}件`), row(true))); }
  /* 備えるモノ */
  PLACES.forEach(([k, n], j) => {
    const ci = r => { const i = CATS.findIndex(c => c[0] === r.cat); return i < 0 ? 99 : i; }, rows = activeRows().filter(r => r.pl === k).sort((a, b) => ci(a) - ci(b) || PRI_ORDER[rowPri(a)] - PRI_ORDER[rowPri(b)]), done = rows.filter(rowHave).length;
    const q = r => [stockSum(r).sum ? fmtN(stockSum(r).sum) + unitOf(r) : rowSt(r).qty ? rowSt(r).qty + (r.m.unit || "") : "", rowExp(r) ? "期限 " + shortYm(rowExp(r)) : ""].filter(Boolean).join("　");
    B.push(...bkSec((j ? "" : bkT("備えるモノ")) + bkH(n, `${done} / ${rows.length}`), rows.length ? suList(rows.map(r => suCk(rowHave(r), r.who ? r.name + "（" + r.who + "）" : r.name, esc(q(r))))) : ['<div class="bk-box">まだ選んだ物がありません</div>']));
  });
  B.push(`<div class="bk-sec bk-memo">${bkT("相談して、分かったこと・決めたこと")}<div></div></div>`);
  return B;
}

/* ===== 4 備えるモノ ===== */
/* 品物ごとの名前と期限 */
const rowItems = r => rowSt(r).items || [];
const rowExp = r => { const e = rowItems(r).map(x => x.exp).filter(Boolean).sort()[0]; return e || rowSt(r).exp || ""; };
const fmtYm = e => /^(\d{4})-(\d{2})$/.test(e || "") ? e.replace(/^(\d{4})-(\d{2})$/, (_, y, m) => y + "年" + Number(m) + "月") : (e || "");
/* 1品ずつの「備えた」。前からのデータ（種類の方にだけチェックがある）は、中の品物も全部備えたと読む */
const itemHave = (r, x) => !!x.have || (!!rowSt(r).have && !rowNamed(r).some(y => y.have));
const rowDone = (r, f) => f && byWho(r) ? whoHave(rowSt(r), f) : rowHave(r);
const itemsHave = r => { const st = rowSt(r), l = rowNamed(r); if (l.length && st.have){ if (!l.some(x => x.have)) l.forEach(x => { x.have = true; }); st.have = false; } };
const syncHave = r => { if (rowNamed(r).length) rowSt(r).have = false; };
function setHave(r, f, x, on){
  const st = (S.mono[r.key] = S.mono[r.key] || {});
  if (x){ itemsHave(r); x.have = on; }
  else if (f && byWho(r)){ if (!st.hw) st.hw = Object.fromEntries((st.who || []).map(id => [id, !!st.have])); st.hw[f] = on; st.have = rowHave(r); }
  else st.have = on;
}
/* 「まだ」の一覧で期限を入れたら、持っているということなので、閉じた時に「備えた」に移す */
let EXP0 = "";
const popAt = id => { const [k, i] = id.slice(2).split("|"), r = monoRowsAll().find(x => x.key === k); return {k, r, x:r && i !== undefined ? rowItems(r)[+i] : null}; };
const expOf = id => { const {r, x} = popAt(id); return (r && (x || rowSt(r)).exp) || ""; };
function expMoved(id){
  const {k, r, x} = popAt(id), f = cutWho(), e = expOf(id); if (!r || viewDone("mono") || !e || e === EXP0 || (x ? itemHave(r, x) : rowDone(r, f))) return;
  if (!x && rowNamed(r).length) return;
  const bak = JSON.stringify(rowSt(r)); setHave(r, f, x, true); toast((x ? x.n : shortName(r.name)) + "を、「備えた」に入れました", () => { S.mono[k] = JSON.parse(bak); save(); render(true); });
}
const MEMO_AT = {"stash-bag":"memob", "rv-b":"memob", "rv-s":"memos"};
const addedEnd = v => { const n = Object.keys(S.ui.added || {}).length; S.ui.added = {}; if (n) S.ui[v] = false; save(); render(true); if (n) toast(n + "個、「まだ」に入れました"); };
function itemEditInputs(r, x, i){ const k = r.key, food = r.cat === "food";
  return `<input type="text" data-p="mono.${k}.items.${i}.n" value="${esc(x.n || "")}" placeholder="品名">
      <input type="number" inputmode="numeric" data-p="mono.${k}.items.${i}.q" value="${esc(x.q || "")}" placeholder="数量" class="itq">
      ${food && r.m.id === "milk" ? `<input type="number" inputmode="numeric" data-p="mono.${k}.items.${i}.ml" value="${esc(x.ml || "")}" placeholder="1つで何ml分" class="itq">` : food ? `<input type="number" inputmode="numeric" data-p="mono.${k}.items.${i}.kcal" value="${esc(x.kcal || "")}" placeholder="1つのkcal" class="itq">` : ""}
      <span class="mph"><span class="mphl">期限 例：2028年5月</span><input type="month" required data-p="mono.${k}.items.${i}.exp" value="${esc(x.exp || "")}"></span>`; }
function itemListUI(r){
  const k = r.key, its = rowItems(r), food = r.cat === "food", dr = (typeof ITEM_DRAFT !== "undefined" && ITEM_DRAFT[k]) || {};
  const dv = f => esc(dr[f] || "");
  const form = `<div class="itform">
    <div class="itf wide"><label>品名</label><input type="text" data-dk="${k}|n" value="${dv("n")}" placeholder="例：さば缶"></div>
    <div class="itf"><label>数量</label><input type="number" inputmode="numeric" data-dk="${k}|q" value="${dv("q")}" placeholder="例：10"></div>
    ${food && r.m.id === "milk" ? `<div class="itf"><label>1つで何ml分（水に溶かしたあと）</label><input type="number" inputmode="numeric" data-dk="${k}|ml" value="${dv("ml")}" placeholder="例：200"></div>` : food ? `<div class="itf"><label>1つのカロリー（kcal）</label><input type="number" inputmode="numeric" data-dk="${k}|kcal" value="${dv("kcal")}" placeholder="例：300"></div>` : ""}
    <div class="itf ${food ? "wide" : ""}"><label>期限（年月）</label><span class="mph"><span class="mphl">例：2028年5月</span><input type="month" required data-dk="${k}|exp" value="${dv("exp")}"></span></div>
    <button class="btn block wide" data-act="addItemDraft" data-k="${k}">＋ 追加する</button></div>`;
  const rows = its.map((x, i) => {
    const key = "ie" + k + "|" + i, edit = !!S.ui.open[key] || !(x.n || "").trim();
    if (edit) return `<div class="itrow editing">${itemEditInputs(r, x, i)}
      <span class="itbtns"><button class="btn small" data-act="toggle" data-id="${key}">完了</button><button class="linkbtn bad" data-act="delItem" data-k="${k}" data-i="${i}">削除</button></span></div>`;
    const meta = [x.q ? x.q + "個" : "", x.kcal ? x.kcal + "kcal" : "", x.ml ? x.ml + "ml分" : "", x.exp ? "期限 " + fmtYm(x.exp) : ""].filter(Boolean).join("　");
    return `<div class="itview"><span class="itn">${esc(x.n)}</span><span class="itm">${esc(meta) || "—"}</span><span class="itbtns"><button class="linkbtn" data-act="toggle" data-id="${key}">直す</button><button class="linkbtn bad" data-act="delItem" data-k="${k}" data-i="${i}">削除</button></span></div>`; }).join("");
  return `<div class="itemlist"><span class="lbl">品物を足す</span>${form}
    ${its.length ? `<span class="lbl itcount">足した品物（${its.length}件）</span><div class="itlist">${rows}</div>` : ""}</div>`;
}
function monoParts(r){
  const k = r.key, st = rowSt(r), pri = rowPri(r), m = r.m, need = rowNeed(r);
  const tgt = monoQty(m, r.pl), perKey = m.q === "diaper" ? "per.diaper" : m.q === "period" ? "per.period" : "";
  const isList = LIST_IDS.has(m.id) && r.pl !== "d";
  const showQty = !!(m.q || QTY_IDS.has(m.id)) && r.pl !== "d", showExp = EXP_IDS.has(m.id) && !isList;
  const care = (m.care || []).filter(c => S.care[c]).map(c => `<span class="chip tag">${CARE_TAG[c]}</span>`).join("");
  const extra = (m.ex ? Object.keys(m.ex).filter(c => S.care[c]).map(c => `<p class="tiny">${esc(m.ex[c])}</p>`).join("") : "");
  const dsel = r.pl === "d" && r.elig && r.elig.length;
  const head = dsel
    ? `<div class="ihead"><span class="iname">${esc(r.name)}</span> ${pri === "h" ? '<i class="pstar on" title="必要になる物">★</i>' : ""} ${care}</div>`
    : `<div class="ihead"><label class="chk"><input type="checkbox" data-p="mono.${k}.need" ${st.need ? "checked" : ""}><span><span class="iname">${esc(r.name)}</span><br><span class="iwho">${pri === "h" ? '<i class="pstar on" title="必要になる物">★</i> ' : ""}${care}</span></span></label></div>`;
  const more = need ? `
    ${dsel ? "" : ""}
    ${perKey ? field("1日に使う枚数（わが家の合計）", tx(perKey, "例：8", "number", 'inputmode="numeric"')) : ""}
    ${m.id === "milk" ? S.family.map((f, i) => eatsOf(f).includes("milk") ? field(famName(f, i) + "さんのミルクの量", milkForm(i)) : "").join("") : ""}
    ${isList && tgt ? `<p class="tiny">目安：${tgt.toLocaleString("ja-JP")}${m.unit || ""}（1日分）</p>` : ""}
    ${isList ? itemListUI(r) : ""}
    ${showQty || showExp ? `<div class="ictl two">
      ${showQty ? `<div><label>数量${m.unit ? "（" + m.unit + "）" : ""}</label>${tx(`mono.${k}.qty`, tgt ? "目安 " + tgt : "", "number", 'inputmode="decimal"')}</div>` : ""}
      ${showExp ? `<div><label>期限（年月）</label><input type="month" data-p="mono.${k}.exp" value="${esc(st.exp || "")}"></div>` : ""}</div>` : ""}
    ${showQty && tgt ? `<p class="tiny">目安：${tgt}${m.unit || ""}（${r.pl === "b" ? (m.q === "wipes" ? "持ち出し袋" : "1日分") : `${Number(S.days) || 3}日分・${m.q === "wipes" ? Math.max(1, S.family.filter(f => INF.includes(f.age)).length) + "人" : m.q === "diaper" || m.q === "period" ? "1日の数から計算" : nPeople() + "人"}`}）</p>` : ""}` : "";
  const whoSets = dsel ? `<div class="stack"><span class="lbl">必要な人にチェック</span>${sets(`mono.${k}.who`, r.elig)}</div>` : "";
  return {head, extra, more, whoSets, need, r};
}
/* 「必要な物を選ぶ」の1枚（選ぶだけ。くわしい入力は一覧の「変える」） */
function monoCard(r){
  const p = monoParts(r), m = r.m;
  return `<div class="icard cat-${r.cat} noneed" id="ic-${r.key.replace(/[^\w-]/g, "_")}"><div class="ihrow">${p.head}${r.custom ? `<button class="idel" data-act="delCustomMono" data-id="${r.custom}" aria-label="${esc(r.name)}を削除">削除</button>` : `<button class="idel" data-act="hideM" data-k="${r.key}" aria-label="${esc(r.name)}を削除">削除</button>`}</div>
    <p class="kwhy">${esc(m.why)}</p>${p.extra}${p.whoSets}</div>`;
}
/* 一覧の「変える」で開く、くわしい入力 */
function monoDetail(r){
  const p = monoParts(r);
  return `<div class="ldetail stack"><p class="kwhy">${esc(r.m.why || "")}</p>${p.extra}${MONO_GO[r.m.id] ? `<button type="button" class="btn small ghost" data-act="monoJump" data-k="${r.key}" data-id="${MONO_GO[r.m.id][0]}">${MONO_GO[r.m.id][1]}</button>` : ""}${p.more}</div>`;
}
/* 選んだ物の一覧（1行1品。1画面にたくさん見える） */
function monoListEntries(rows){
  const out = [];
  rows.forEach(r => {
    const named = rowNamed(r);
    if (named.length){ out.push({r, name:r.name, grp:true, n:named.length, item:false});
      named.forEach(x => out.push({r, name:x.n.trim(), qty:x.q ? x.q + "個" : "", kcal:x.kcal ? x.kcal + "kcal" : "", ml:x.ml ? x.ml + "ml分" : "", exp:x.exp || "", item:true, child:true, idx:rowItems(r).indexOf(x), sub:""})); }
    else {
      const st = rowSt(r), m = r.m;
      const who = (r.pl === "d" && r.elig && r.elig.length) ? (st.who || []).map(id => { const e = r.elig.find(x => x[0] === id); return e ? e[1] : ""; }).filter(Boolean).join("・") : "";
      out.push({r, name:r.name, qty:st.qty ? st.qty + (m.unit || "") : "", exp:rowExp(r), item:false, who});
    }
  });
  const ci = x => { const i = CATS.findIndex(c => c[0] === x.r.cat); return i < 0 ? 99 : i; };
  return out.sort((a, b) => ci(a) - ci(b) || PRI_ORDER[rowPri(a.r)] - PRI_ORDER[rowPri(b.r)]);
}
/* 「まだ」か「備えた」の、片方だけにする。開いている物は、閉じるまで動かさない */
function monoView(entries, fid, done){
  const op = k => !!S.ui.open[k], out = [];
  entries.forEach(e => { const r = e.r;
    if (e.grp) out.push(e);
    else if (e.child){ if (itemHave(r, rowItems(r)[e.idx] || {}) === done || op("mi" + r.key + "|" + e.idx)) out.push(e); }
    else if (rowDone(r, fid) === done || op("me" + r.key)) out.push(e); });
  return out.filter((e, i) => !e.grp || (out[i + 1] && out[i + 1].child && out[i + 1].r === e.r) || op("me" + e.r.key));
}
const monoCount = (rows, fid, done) => rows.filter(r => { const l = rowNamed(r); return l.length ? l.some(x => itemHave(r, x) === done) : rowDone(r, fid) === done; }).length;
function monoListHtml(entries, fid, seen, title){
  if (!entries.length) return "";
  const groups = []; entries.forEach(e => { const c = title ? "own" : e.r.cat, g = groups[groups.length - 1]; if (g && g.cat === c) g.es.push(e); else groups.push({cat:c, es:[e]}); });
  return groups.map(g => `<div class="lsec cat-${g.cat}"><h3>${title ? esc(title) : (CATS.find(c => c[0] === g.cat) || [0, "その他"])[1]}</h3>${g.es.map(e => monoListRow(e, fid, seen)).join("")}</div>`).join("");
}
/* 期限。切れた物・近い物は、色で分かるようにする */
const expTxt = e => { const s = expState(e); return e ? `<span class="mp${s ? " ex" + s : ""}">期限 ${esc(fmtYm(e))}${s === 2 ? "（切れています）" : ""}</span>` : ""; };
function monoListRow(e, fid, seen){
  const r = e.r, st = rowSt(r), m = r.m, key = r.key, kid = String(key).replace(/[^\w-]/g, "_"), x = e.child ? rowItems(r)[e.idx] || {} : null;
  const oid = x ? "mi" + key + "|" + e.idx : "me" + key, rid = x ? "lc-" + kid + "-" + e.idx : "lr-" + kid, open = !!S.ui.open[oid], done = x ? itemHave(r, x) : rowDone(r, fid);
  const mp = v => v ? `<span class="mp">${esc(v)}</span>` : "", tgt = done || e.grp || x || LIST_IDS.has(m.id) ? 0 : monoQty(m, r.pl);
  const sub = e.grp ? "" : [mp(fid ? "" : e.who), mp(e.qty), mp(e.kcal), mp(e.ml), !e.qty && tgt ? mp("目安 " + tgt.toLocaleString("ja-JP") + (m.unit || "")) : "", expTxt(e.exp)].join("");
  const hint = e.grp ? `<button class="lhint" data-act="toggle" data-id="${oid}">＋ 品物を足す</button>` : MONO_GO[m.id] ? `<button class="lhint" data-act="monoJump" data-k="${key}" data-id="${MONO_GO[m.id][0]}">${MONO_GO[m.id][2]}</button>` : done && !e.exp && (x || EXP_IDS.has(m.id)) && r.cat !== "" && (EXP_IDS.has(m.id) || LIST_IDS.has(m.id)) ? `<button class="lhint" data-act="toggle" data-id="${oid}">期限を入れる</button>` : "";
  let pop = "";
  if (open){
    const rm = `<button class="linkbtn bad" data-act="removeNeed" data-k="${key}"${fid ? ` data-f="${fid}"` : ""}>一覧からはずす</button>`;
    let body = "";
    if (x) body = `<div class="ldetail stack"><div class="itrow editing">${itemEditInputs(r, x, e.idx)}</div><div class="lact"><button class="linkbtn bad" data-act="delItem" data-k="${key}" data-i="${e.idx}">この品物を消す</button></div></div>`;
    else if (!seen.has(key)){ seen.add(key); body = `<div class="lact">${rm}</div>` + monoDetail(r); }
    pop = `<div class="lpopbg" data-act="closeM" data-id="${oid}"></div><div class="lpop"><b class="lpt">${esc(e.name)}</b>${body}<div class="lclose"><button class="btn small ghost" data-act="closeM" data-id="${oid}" data-row="${rid}">閉じる</button></div></div>`;
  }
  return `<div class="lrow nrow${e.grp ? " grp" : ""}${x ? " child" : ""}${open ? " open" : ""}" id="${rid}"><div class="lgrid">${e.grp ? "" : okBtn(done, "monoDone", `data-k="${key}"${fid ? ` data-f="${fid}"` : ""}${x ? ` data-i="${e.idx}"` : ""}`, e.name)}
    <span class="lname"><span class="lnm">${esc(e.name)}</span>${sub ? `<small class="lwho">${sub}</small>` : ""}${e.grp ? "" : hint}</span>${e.grp ? hint : ""}
    <button class="lmore" data-act="toggle" data-id="${oid}" aria-label="${esc(e.name)}の数量・期限を直す、はずす" aria-expanded="${open}">⋯</button></div>${pop}</div>`;
}
/* 追加した物は、閉じるまで「✓ 追加した」で残す。もう一度押すと、もどる */
const addBtn2 = (act, attrs, on, name) => `<button class="adbtn${on ? " on" : ""}" data-act="${act}" ${attrs} aria-pressed="${on}" aria-label="${esc(name)}を${on ? "やめる" : "追加"}">${on ? "✓ 追加した" : "＋ 追加"}</button>`;
function monoAddRow(r){
  const m = r.m, why = m.why || "", bak = (S.ui.added || {})[r.key], had = bak ? bak.who || [] : rowSt(r).who || [];
  const care = (m.care || []).filter(c => S.care[c]).map(c => `<span class="chip tag">${CARE_TAG[c]}</span>`).join("");
  const left = byWho(r) ? r.elig.filter(e => !had.includes(e[0])) : [], who = left.map(e => e[1]).join("・");
  return `<div class="adrow cat-${r.cat}" id="ad-${r.key.replace(/[^\w-]/g, "_")}"><div class="adtxt"><span class="adn">${rowStar(r, byWho(r) ? left.map(e => e[0]) : null) ? '<i class="pstar on">★</i>' : ""}${esc(r.name)}</span>${care ? `<span class="adc">${care}</span>` : ""}${who ? `<small class="adwho">${esc(who)}の分</small>` : ""}${why ? `<small class="adwhy">${esc(why)}</small>` : ""}</div>
    ${addBtn2("addMono", `data-k="${r.key}"`, !!bak, r.name)}</div>`;
}
function sheetMonoAdd(){
  const pl = S.ui.madd, cand = monoRowsAll().filter(r => r.pl === pl && ((S.ui.added || {})[r.key] || !rowAllPicked(r) || (S.mono[r.key] || {}).hide));
  let h = cand.length ? "" : `<p class="vnone">候補の物は、すべて一覧に入っています。</p>`;
  const blocks = CATS.map(([ck, cn]) => [cn, cand.filter(r => r.cat === ck && !isPetRow(r)), ck])
    .concat(CARES.map(([ck, cn]) => [cn, cand.filter(r => careOfRow(r) === ck), "med"]))
    .filter(([, rs]) => rs.length);
  blocks.forEach(([cn, rs, cc]) => {
    rs.sort((a, b) => PRI_ORDER[rowPri(a)] - PRI_ORDER[rowPri(b)]);
    const oid = "adc" + pl + cn, op = !!S.ui.open[oid];
    h += `<div class="pbox adbox cat-${cc}"><button class="cat-h cat-${cc} adtgl" data-act="toggle" data-id="${esc(oid)}" aria-expanded="${op}"><h3><span class="arw${op ? " on" : ""}">▶</span>${esc(cn)}</h3><span>${rs.length}件</span></button>${op ? rs.map(monoAddRow).join("") : ""}</div>`;
  });
  h += foldBox("cmform", "ここにない物を、自分で書く", `${field("品名", '<input type="text" id="cm-n" placeholder="例：折りたたみ椅子">')}
    ${field("分類", `<select id="cm-c">${CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join("")}</select>`)}
    <button class="btn block" data-act="addCustomMono">追加する</button>`);
  return sheetBox("モノを追加する", plLabel(), "monoAddClose", h);
}
/* 人の絵（年代ごと） */
const WHO_COL = ["#CFE8C6","#FBE0B8","#CFE3F5","#F6D3D3","#E2D6F0","#D3EDE8","#F3E7A9"];
const WHO_ART = {milk:"{{img:person/milk.webp}}",wean:"{{img:person/wean.webp}}",toddler0:"{{img:person/toddler0.webp}}",toddler1:"{{img:person/toddler1.webp}}",child0:"{{img:person/child0.webp}}",child1:"{{img:person/child1.webp}}",teen0:"{{img:person/teen0.webp}}",teen1:"{{img:person/teen1.webp}}",adult0:"{{img:person/adult0.webp}}",adult1:"{{img:person/adult1.webp}}",senior0:"{{img:person/senior0.webp}}",senior1:"{{img:person/senior1.webp}}"};
/* 同じ年代が2人以上いる時は、2種類の絵を順番に使う */
function whoPic(m, i){
  const nth = S.family.filter(f => f.age === m.age).findIndex(f => f.id === m.id), art = WHO_ART[m.age] || WHO_ART[m.age + (Math.max(nth, 0) % 2)] || WHO_ART.adult0;
  return `<img class="whopic" src="data:image/webp;base64,${art}" alt="" style="background:${WHO_COL[i % WHO_COL.length]}">`;
}
/* だれの持ち物を見ているか。null は「みんなで使う物」 */
function monoWho(act){
  const share = act.filter(r => !byWho(r)), of = f => act.filter(r => byWho(r) && (rowSt(r).who || []).includes(f.id));
  const cur = share.length && S.ui.mper === "all" ? null : S.family.find(f => f.id === S.ui.mper) || S.family[0], rows = cur ? of(cur) : share;
  const tab = (id, on, pic, nm, n) => `<button class="whob" data-act="mper" data-id="${id}" aria-pressed="${on}">${pic}<b>${esc(nm).replace("（", "<br>（")}</b>${n ? "" : "<small>✓ そろった</small>"}</button>`;
  return {rows, fid:cur ? cur.id : "", html:`<div class="whos">${S.family.map((f, i) => { const l = of(f); return tab(f.id, cur === f, whoPic(f, i), wzLabel(f), l.length ? monoCount(l, f.id, false) : 1); }).join("")}${share.length ? tab("all", !cur, "", "みんなで使う物", monoCount(share, "", false)) : ""}</div>`};
}
function screenMono(){
  const pl = S.ui.mtab || "b", act = activeRows().filter(r => r.pl === pl), w = pl === "d" && S.family.length ? monoWho(act) : {rows:act, fid:"", html:""}, done = viewDone("mono"), seen = new Set();
  const list = (rs, title) => monoListHtml(monoView(monoListEntries(rs), w.fid, done), w.fid, seen, title);
  const body = w.fid || pl === "d" ? list(w.rows) : list(w.rows.filter(r => !isPetRow(r))) + CARES.map(([ck, cn]) => list(w.rows.filter(r => careOfRow(r) === ck), cn)).join("");
  let h = listTop("mono") + `<div class="mtabs">${PLACES.map(([k, n]) => `<button data-act="mtab" data-m="${k}" aria-pressed="${pl === k}">${n.replace(/^(普段|非常)/, "$1<br>")}</button>`).join("")}</div>${w.html}`
    + viewPanel("mono", monoCount(w.rows, w.fid, false), monoCount(w.rows, w.fid, true), body);
  if (pl === "b") h += foldBox("memob", "持ち出し袋のメモ", `<div id="stash-bag">${field("非常持ち出し袋の置き場所", tx("stash.bag", "例：玄関の靴箱の上"))}</div><div class="stack reviewbox" id="rv-b">${bagNearest("b")}${field("期限が近い物を、いつからホームで知らせますか", expWhen())}${rvField("b")}</div>`);
  if (pl === "s") h += foldBox("memos", "何日分を備えるか・備蓄のメモ", field("何日分を備えますか", radios("days", DAYS.map(d => [d, d + "日分"])), "") + `<p class="tiny muted">大規模な災害では、1週間分が望ましいとされています。数量の目安は、この日数・${nPeople()}人で計算します。</p><div class="stack reviewbox" id="rv-s">${bagNearest("s")}${field("期限が近い物を、いつからホームで知らせますか", expWhen())}${rvField("s")}</div>${kcalPanel()}`);
  return h;
}

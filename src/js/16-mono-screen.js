/* ===== 4 備えるモノ ===== */
/* 品物ごとの名前と期限 */
const rowItems = r => rowSt(r).items || [];
const rowExp = r => { const e = rowItems(r).map(x => x.exp).filter(Boolean).sort((a, b) => expKey(a).localeCompare(expKey(b)))[0]; return e || rowSt(r).exp || ""; };
const fmtYm = e => { const m = EXP_RE.exec(e || ""); return m ? `${m[1]}年${+m[2]}月${m[3] ? +m[3] + "日" : ""}` : (e || ""); };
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
/* 候補の物を、わが家の一覧に入れる */
function monoPick(r, f){
  const st = (S.mono[r.key] = S.mono[r.key] || {}); st.hide = false;
  if (f && byWho(r)){ if (!st.hw) st.hw = Object.fromEntries((st.who || []).map(id => [id, !!st.have])); if (!(st.who || []).includes(f)) st.who = (st.who || []).concat(f); st.hw[f] = false; }
  else st.need = true;
}
/* 「まだ」の一覧で期限を入れたら、持っているということなので、閉じた時に「備えた」に移す */
let EXP0 = "";
const popAt = id => { const [k, i] = id.slice(2).split("|"), r = monoRowsAll().find(x => x.key === k); return {k, r, x:r && i !== undefined ? rowItems(r)[+i] : null}; };
const expOf = id => { const {r, x} = popAt(id); return (r && (x || rowSt(r)).exp) || ""; };
function expMoved(id){
  const {k, r, x} = popAt(id), f = cutWho(), e = expOf(id); if (!r || viewDone("mono") || !e || e === EXP0 || (x ? itemHave(r, x) : rowDone(r, f))) return;
  if (!x && rowNamed(r).length) return;
  const bak = JSON.stringify(rowSt(r)); setHave(r, f, x, true); toast((x ? x.n : shortName(r.name)) + "を、" + toView(true), () => { S.mono[k] = JSON.parse(bak); save(); render(true); });
}
const MEMO_AT = {"stash-bag":"memob", "rv-b":"memob", "rv-s":"memos"};
function itemEditInputs(r, x, i){
  const p = f => `data-p="mono.${r.key}.items.${i}.${f}" value="${esc(x[f] || "")}"`, food = isKcal(r) || isMl(r), box = (l, h, w) => `<div class="itf${w ? " wide" : ""}"><label>${l}</label>${h}</div>`, num = (f, eg) => `<input type="number" inputmode="decimal" min="0" ${p(f)} placeholder="${eg}">`;
  return `<div class="stform">${stockKind(r) ? box("品名", `<input type="text" data-pn="${r.key}|${i}" value="${esc((x.n || "").trim() === shortName(r.name) ? "" : x.n || "")}" placeholder="${nameEg(r)}">`, 1) : ""}${hasQ(r) || x.q ? box(`数（${unitOf(r)}）`, num("q", ""), !food) : ""}
    ${food ? isMilk(r.m.id) ? box(ML_L, num("ml", "例：200")) : box(KCAL_S, num("kcal", "例：300")) : ""}
    ${!hasExp(r) && !x.exp ? "" : box("期限", expPick(`mono.${r.key}.items.${i}.exp`, x.exp), 1)}</div>`; }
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
    ${isMilk(m.id) ? S.family.map((f, i) => eatsOf(f).includes("milk") ? field(famName(f, i) + "さんのミルクの量", milkForm(i)) : "").join("") : ""}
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
/* 押す所の役割（2026-12-31に本人が決めた）：名前＝どんな物かを見るだけ（"mn"＋key）。丸＝登録。何を・いくつ・期限を入れ、あとから直すのも、消すのも、丸から（"me"＋key、1回分は "mi"＋key|番号） */
/* 名前を押した時の中身。説明を足す時は、ここに足す */
const monoInfo = r => r.custom ? `<p class="kwhy">自分で追加した物。</p><button type="button" class="btn small ghost" data-act="toggle" data-id="mr${r.key}">記録することを変える</button>` : [r.m.why ? `<p class="kwhy">${esc(r.m.why)}</p>` : "", monoParts(r).extra, goalHtml(r), MONO_GO[r.m.id] ? `<button type="button" class="btn small ghost" data-act="monoJump" data-k="${r.key}" data-id="${MONO_GO[r.m.id][0]}">${MONO_GO[r.m.id][1]}</button>` : ""].join("");
/* 自由に書けるメモ（「12個そろえる」など、これからの目当て。2026-12-31に本人が決めた）。備えた数とは別の物なので、合計や「あと」には使わない。
   持ち歩く物は人ごとに S.mono[key].memos[人の id]、ほかは S.mono[key].memo。書いた分は「これから備える」の名前の横に出る */
const memoFid = r => byWho(r) && S.family.length && S.ui.mper !== "all" ? (S.family.find(f => f.id === S.ui.mper) || S.family[0]).id : "";
const memoOf = (r, f) => String((f && byWho(r) ? (rowSt(r).memos || {})[f] : rowSt(r).memo) || "").trim();
const memoBox = r => { const f = memoFid(r); return `<label class="field memof"><span class="lbl">メモ</span>${tx("mono." + r.key + (f ? ".memos." + f : ".memo"), "例：12個", "text", 'maxlength="40" autocomplete="off" enterkeyhint="done"')}<small>書いたメモは、一覧の名前の横に出ます。</small></label>`; };
function monoSheet(id){
  if (id === KCAL_ID) return kcalSheet();
  if (id.startsWith(KCAL_ED)) return kcalEdit(id);
  if (isAddId(id)) return monoAddSheet(id);
  const {k, r, x} = popAt(id), i = id.split("|")[1]; if (!r || (i !== undefined && !x)) return null;
  if (id.startsWith("mr")) return r.custom ? recSheet(r) : null;
  if (id.startsWith("mn"))return {name:r.name, body:`<div class="lrow stack">${memoBox(r)}${monoInfo(r)}</div>`};
  if (!x || !itemHave(r, x)) return askSheet(r, x, id);
  if (x){ const on = itemHave(r, x); return {name:(x.n || "").trim() || r.name, body:`<div class="lrow stack">${itemEditInputs(r, x, +i)}<div class="lact">${on ? `<button class="linkbtn" data-act="toggle" data-id="me${k}">＋ 買い足した分を入れる</button>` : ""}<button class="linkbtn bad" data-act="stockDel" data-k="${k}" data-i="${i}">この分を消す</button></div></div>`, foot:on ? "" : `<button type="button" class="btn" data-act="regOk" data-k="${k}" data-i="${i}">備えた</button>`}; }
  return null;
}
/* 選んだ物の一覧（1行1品。1画面にたくさん見える） */
/* fid は見ている人。flat は印刷用で、持ち歩く物を、1回分ずつではなく、物ごとの1行にする */
function monoListEntries(rows, fid, flat){
  const out = [];
  rows.forEach(r => {
    const named = flat && byWho(r) ? [] : rowNamed(r).filter(lotFor(r, fid));
    if (named.length){ out.push({r, name:r.name, grp:true, n:named.length, item:false});
      named.forEach(x => out.push({r, name:x.n.trim(), qty:x.q ? x.q + unitOf(r) : "", kcal:x.kcal ? x.kcal + "kcal" : "", ml:x.ml ? x.ml + "ml分" : "", exp:x.exp || "", item:true, child:true, idx:rowItems(r).indexOf(x), sub:""})); }
    else {
      const st = rowSt(r), m = r.m;
      const who = (r.pl === "d" && r.elig && r.elig.length) ? (st.who || []).map(id => { const e = r.elig.find(x => x[0] === id); return e ? e[1] : ""; }).filter(Boolean).join("・") : "";
      out.push({r, name:r.name, qty:st.qty ? st.qty + (m.unit || (r.custom ? "個" : "")) : "", exp:rowExp(r), item:false, who});
    }
  });
  const ci = x => { const i = CATS.findIndex(c => c[0] === x.r.cat); return i < 0 ? 99 : i; };
  return out.sort((a, b) => ci(a) - ci(b) || PRI_ORDER[rowPri(a.r)] - PRI_ORDER[rowPri(b.r)]);
}
/* 「まだ」か「備えた」の、片方だけにする。開いている物は、閉じるまで動かさない */
function monoView(entries, fid, done){
  const op = k => !!S.ui.open[k], out = [];
  entries.forEach(e => { const r = e.r;
    if (!done && !e.child) out.push(e);   /* どの物も、備えたあとも残す（16a-stock.js） */
    else if (e.grp) return;   /* 「備え完了」では、種類の行を出さずにつめる。品物を足すのは、開いた画面の中から */
    else if (e.child){ if (itemHave(r, rowItems(r)[e.idx] || {}) === done || op("mi" + r.key + "|" + e.idx)) out.push(e); }
    else if (rowDone(r, fid) === done || op("me" + r.key)) out.push(e); });
  return out;
}
const monoCount = (rows, fid, done) => rows.filter(r => { const l = byWho(r) ? [] : rowNamed(r); return l.length ? l.some(x => itemHave(r, x) === done) : rowDone(r, fid) === done; }).length;
/* 「備え完了」の中は、缶詰などの種類ごとに1行にまとめる。押すと開き、期限が早い順に並ぶ。同じ名前の物も1行にまとめ、もう一度押すと、期限ごとに見える（2026-12-31に本人が決めた）。
   1回分しかない種類は、まとめずに、そのまま出す。開いた所は MOPEN に持つ（保存しない。最初は閉じている） */
let MOPEN = {};
const lotSort = l => l.slice().sort((a, b) => (a.exp ? expKey(a.exp) : "9").localeCompare(b.exp ? expKey(b.exp) : "9"));
function sumRow(id, name, l, u, inn){
  const q = a => a.length && a.every(x => Number(x.q) > 0) ? fmtN(Math.round(a.reduce((n, x) => n + Number(x.q), 0) * 10) / 10) + u : "", on = !!MOPEN[id], st = n => l.filter(x => expState(x.exp) === n), late = st(2), near = st(1), mp = (c, t) => `<span class="mp ${c}">${t}</span>`;
  return `<button type="button" class="sumr${inn ? " in" : ""}" data-act="mopen" data-id="${esc(id)}" aria-expanded="${on}"><span class="krw"><span class="krn">${esc(name)}</span><small>${q(l) ? mp("", q(l)) : ""}${late.length ? mp("ex2", "期限切れ" + (q(late) ? " " + q(late) : "")) : near.length ? mp("ex1", "期限が近い" + (q(near) ? " " + q(near) : "")) : ""}</small></span><i aria-hidden="true">${on ? "▲" : "▼"}</i></button>`;
}
function doneRows(entries, fid){
  const by = new Map(); entries.forEach(e => by.set(e.r.key, (by.get(e.r.key) || []).concat(e)));
  return [...by.values()].map(es => { const r = es[0].r; if (es.length === 1) return monoListRow(es[0], fid);
    const lot = e => rowItems(r)[e.idx] || {}, row = e => monoListRow(e, fid), sorted = lotSort(es), names = new Map(), u = unitOf(r), id = "k|" + r.key;
    sorted.forEach(e => names.set(e.name, (names.get(e.name) || []).concat(e)));
    return sumRow(id, names.size === 1 ? es[0].name : shortName(r.name), es.map(lot), u) + (MOPEN[id] ? `<div class="krs">${names.size === 1 ? sorted.map(row).join("") : [...names].map(([n, l]) => { if (l.length === 1) return row(l[0]); const nid = "n|" + r.key + "|" + n; return sumRow(nid, n, l.map(lot), u, true) + (MOPEN[nid] ? `<div class="krs">${l.map(row).join("")}</div>` : ""); }).join("")}</div>` : ""); }).join("");
}
/* 「備え完了」は、まとまりの題を押すと、閉じたり開いたりできる（2026-12-31に本人が決めた）。最初は開いている。閉じた所は S.ui.mfold に「置き場所|まとまり」で持つ。fold は、その名前 */
const foldHead = (fold, name, n) => { const shut = !!(S.ui.mfold || {})[fold]; return `<h3 class="fh"><button type="button" data-act="mfold" data-id="${esc(fold)}" aria-expanded="${!shut}"><span>${esc(name)}</span><small>${n}個</small><i aria-hidden="true">${shut ? "▼" : "▲"}</i></button></h3>`; };
function monoListHtml(entries, fid, title, done, key, fold){
  if (fold && entries.length) return `<div class="lsec cat-${title ? "own" : entries[0].r.cat}">${foldHead(fold, title || CATS.find(c => c[0] === entries[0].r.cat)[1], new Set(entries.map(e => e.r.key)).size)}${(S.ui.mfold || {})[fold] ? "" : doneRows(entries, fid)}</div>`;
  if (!entries.length && !key) return "";
  const groups = key ? [{cat:key.startsWith("c:") ? "own" : key, es:entries}] : []; if (!key) entries.forEach(e => { const c = title ? "own" : e.r.cat, g = groups[groups.length - 1]; if (g && g.cat === c) g.es.push(e); else groups.push({cat:c, es:[e]}); });
  return groups.map(g => `<div class="lsec cat-${g.cat}"><h3><span>${title ? esc(title) : (CATS.find(c => c[0] === g.cat) || [0, "その他"])[1]}</span>${(n => n ? `<small>${key ? "あと" : ""}${n}個</small>` : "")(new Set(g.es.filter(e => e.child || !(!done && rowDone(e.r, fid))).map(e => e.r.key)).size)}${key ? `${entries.some(e => !e.child && !rowDone(e.r, fid) || cutOff(e.r.key + (fid && byWho(e.r) ? "|" + fid : ""))) ? cutHead("mono", key, blockName(key)) : ""}${blockAdd(key, S.ui.mtab || "s")}` : ""}</h3>${g.es.map(e => monoListRow(e, fid)).join("")}</div>`).join("");
}
Object.assign(ACT, {mopen: t => { const id = t.dataset.id; if (MOPEN[id]) delete MOPEN[id]; else MOPEN[id] = true; render(true); const b = [...document.querySelectorAll("[data-act=mopen]")].find(e => e.dataset.id === id); if (b) b.focus({preventScroll:true}); }, mfold: t => { const id = t.dataset.id, f = (S.ui.mfold = S.ui.mfold || {}); if (f[id]) delete f[id]; else f[id] = true; save(); render(true); const b = [...document.querySelectorAll("[data-act=mfold]")].find(e => e.dataset.id === id); if (b) b.focus({preventScroll:true}); }});
/* 期限。切れた物・近い物は、色で分かるようにする */
const fmtSl = e => { const m = EXP_RE.exec(e || ""); return m ? `${m[1]}/${+m[2]}${m[3] ? "/" + +m[3] : ""}` : (e || ""); };   /* 一覧の行では、折れないように短く書く */
const expTxt = (e, slim) => { const s = expState(e); return e ? `<span class="mp${s ? " ex" + s : ""}">${slim ? (s === 2 ? "期限切れ " : "") + esc(fmtSl(e)) + (s === 2 ? "" : "まで") : "期限 " + esc(fmtYm(e)) + (s === 2 ? "（切れています）" : "")}</span>` : ""; };
function monoListRow(e, fid){
  if (e.grp) e = Object.assign({}, e, {grp:false});
  const r = e.r, st = rowSt(r), m = r.m, key = r.key, kid = String(key).replace(/[^\w-]/g, "_"), x = e.child ? rowItems(r)[e.idx] || {} : null;
  const oid = "me" + key, rid = x ? "lc-" + kid + "-" + e.idx : "lr-" + kid, done = x ? itemHave(r, x) : rowDone(r, fid), stk = !x, got = stk ? stockGot(r, fid) : "";
  const slim = !e.grp;   /* 品物は、名前と、数・期限だけを、1行に出す */
  const mp = v => v ? `<span class="mp">${esc(v)}</span>` : "", tgt = done || e.grp || x || LIST_IDS.has(m.id) ? 0 : monoQty(m, r.pl);
  const me = stk ? memoOf(r, fid) : "", sub = me ? `<span class="mp memo"><i>メモ</i>${esc(me)}</span>` + stockGot(r, fid, true) + (e.grp || got ? "" : expTxt(e.exp, slim)) : got ? got : e.grp ? "" : [mp(fid ? "" : e.who), mp(e.qty), mp(slim ? "" : e.kcal), mp(slim ? "" : e.ml), !e.qty && tgt ? mp("目安 " + tgt.toLocaleString("ja-JP") + (m.unit || "")) : "", expTxt(e.exp, slim)].join("");
  const hint = e.grp ? `<button class="lhint" data-act="toggle" data-id="${oid}">＋ 品物を足す</button>` : !x && !done && MONO_GO[m.id] ? `<button class="lhint" data-act="monoJump" data-k="${key}" data-id="${MONO_GO[m.id][0]}">${MONO_GO[m.id][2]}</button>` : "";
  const cid = key + (fid && byWho(r) ? "|" + fid : ""), cut = !x && !done && cutHere(r), info = !cut, btn = info ? ' role="button" tabindex="0" aria-haspopup="dialog"' : "";
  return `<div class="lrow nrow${cut && cutOff(cid) ? " off" : ""}${e.grp ? " grp" : ""}${x ? " child" : ""}" id="${rid}"><div class="lgrid">${e.grp ? "" : (stk && done ? plusBtn : okBtn)(done, "monoDone", `data-k="${key}"${fid ? ` data-f="${fid}"` : ""}${x ? ` data-i="${e.idx}"` : ""}`, e.name)}
    <span class="lname"${info ? ` data-act="toggle" data-id="mn${key}"` : ""}><span class="lnm"${btn}>${esc(e.name)}</span>${sub ? `<small class="lwho">${sub}</small>` : ""}${e.grp ? "" : hint}</span>${e.grp ? hint : ""}
    ${cut ? cutRowBtn(cid, e.name) : `<span class="lend" aria-hidden="true"${info ? ` data-act="toggle" data-id="mn${key}"` : ""}></span>`}</div></div>`;
}
/* まだ選んでいない候補。持ち歩く物は、見ている人の分だけ */
const monoCand = (pl, fid) => monoRowsAll().filter(r => r.pl === pl && (fid ? byWho(r) && r.elig.some(e => e[0] === fid) && !(rowSt(r).who || []).includes(fid) && !cutOff(r.key + "|" + fid) : !byWho(r) && (!rowSt(r).need || rowSt(r).hide) && !cutOff(r.key)));
/* 人の絵（年代ごと） */
const WHO_COL = ["#CFE8C6","#FBE0B8","#CFE3F5","#F6D3D3","#E2D6F0","#D3EDE8","#F3E7A9"];
const WHO_ART = {nb:"{{img:person/milk.webp}}",milk:"{{img:person/milk.webp}}",wean:"{{img:person/wean.webp}}",toddler0:"{{img:person/toddler0.webp}}",toddler1:"{{img:person/toddler1.webp}}",child0:"{{img:person/child0.webp}}",child1:"{{img:person/child1.webp}}",teen0:"{{img:person/teen0.webp}}",teen1:"{{img:person/teen1.webp}}",adult0:"{{img:person/adult0.webp}}",adult1:"{{img:person/adult1.webp}}",senior0:"{{img:person/senior0.webp}}",senior1:"{{img:person/senior1.webp}}"};
/* 同じ年代が2人以上いる時は、2種類の絵を順番に使う */
function whoPic(m, i){
  const nth = S.family.filter(f => f.age === m.age).findIndex(f => f.id === m.id), art = WHO_ART[m.age] || WHO_ART[m.age + (Math.max(nth, 0) % 2)] || WHO_ART.adult0;
  return `<img class="whopic" src="data:image/webp;base64,${art}" alt="" style="background:${WHO_COL[i % WHO_COL.length]}">`;
}
/* だれの持ち物を見ているか。null は「みんなで使う物」 */
function monoWho(act){
  const share = act.filter(r => !byWho(r)), of = f => act.filter(r => byWho(r) && ((rowSt(r).who || []).includes(f.id) || cutOff(r.key + "|" + f.id)));
  const sh = share.length || monoCand("d", "").length, cur = sh && S.ui.mper === "all" ? null : S.family.find(f => f.id === S.ui.mper) || S.family[0], rows = cur ? of(cur) : share;
  const tab = (id, on, pic, nm, n) => `<button class="whob" data-act="mper" data-id="${id}" aria-pressed="${on}">${pic}<b>${esc(nm).replace("（", "<br>（")}</b>${n ? "" : "<small>✓ そろった</small>"}</button>`;
  return {rows, fid:cur ? cur.id : "", html:`<div class="whos">${S.family.map((f, i) => { const l = of(f); return tab(f.id, cur === f, whoPic(f, i), wzLabel(f), l.length ? monoCount(l, f.id, false) : 1); }).join("")}${sh ? tab("all", !cur, "", "みんなで使う物", share.length ? monoCount(share, "", false) : 1) : ""}</div>`};
}
function screenMono(){
  const pl = S.ui.mtab || "s", cut = cutting("mono"), act = monoRows().filter(r => r.pl === pl && (rowNeed(r) || (cut && Object.keys(S.ui.cut.off).some(id => id.split("|")[0] === r.key)))), w = pl === "d" && S.family.length ? monoWho(act) : {rows:act, fid:"", html:""}, done = viewDone("mono");
  /* 「これから備える」では、物がないまとまりも題を出して、「＋ 追加」を押せるようにする */
  const cand = done ? [] : monoCand(pl, w.fid), keys = CATS.map(c => c[0]).concat(pl === "d" ? [] : CARES.map(c => "c:" + c[0]));
  const body = keys.map(key => { const rs = w.rows.filter(r => inBlock(r, key, pl)), care = key.startsWith("c:"); return monoListHtml(monoView(monoListEntries(rs, w.fid), w.fid, done), w.fid, care ? blockName(key) : "", done, done || (care && !rs.length && !cand.some(r => inBlock(r, key, pl))) ? "" : key, done ? pl + "|" + key : ""); }).join("");
  const left = monoCount(w.rows, w.fid, false), n0 = left - (cut ? cutN() : 0);
  let h = pageHead("備えるモノ") + `<div class="mtabs">${PLACES.map(([k, n]) => `<button data-act="mtab" data-m="${k}" aria-pressed="${pl === k}">${n.replace(/^(普段|非常)/, "$1<br>")}</button>`).join("")}</div>${w.html}`
    + (pl === "s" ? needBox() : "") + viewPanel("mono", n0, monoCount(w.rows, w.fid, true), (done || left ? "" : `<p class="vnone">${monoCount(w.rows, w.fid, true) ? "ぜんぶ、備えました！" : "まだ、ありません。"}</p>`) + body, cutEnd("mono"));
  if (pl === "b") h += foldBox("memob", "持ち出し袋のメモ", `<div id="stash-bag">${field("非常持ち出し袋の置き場所", tx("stash.bag", "例：玄関の靴箱の上"))}</div><div class="stack reviewbox" id="rv-b">${bagNearest("b")}${rvField("b")}</div>`);
  if (pl === "s") h += foldBox("memos", "備蓄のメモ", `<div class="stack reviewbox" id="rv-s">${bagNearest("s")}${rvField("s")}</div>`);
  return h;
}

/* ===== 4 備えるモノ ===== */
/* 品物ごとの名前と期限 */
const rowItems = r => rowSt(r).items || [];
const rowExp = r => { const e = rowItems(r).map(x => x.exp).filter(Boolean).sort()[0]; return e || rowSt(r).exp || ""; };
const fmtYm = e => /^(\d{4})-(\d{2})$/.test(e || "") ? e.replace(/^(\d{4})-(\d{2})$/, (_, y, m) => y + "年" + Number(m) + "月") : (e || "");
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
function monoListHtml(entries, fid, seen, noHead){
  if (!entries.length) return "";
  const groups = []; entries.forEach(e => { const g = groups[groups.length - 1]; if (g && g.cat === e.r.cat) g.es.push(e); else groups.push({cat:e.r.cat, es:[e]}); });
  return groups.map(g => { const nm = (CATS.find(c => c[0] === g.cat) || [0, "その他"])[1];
    return `<div class="lbox cat-${g.cat}">${noHead ? "" : `<div class="lcat"><h3>${nm}</h3><span>${g.es.filter(e => !e.grp).length}件</span></div>`}${g.es.map(e => monoListRow(e, fid, seen)).join("")}</div>`; }).join("");
}
function monoListRow(e, fid, seen){
  if (e.grp){ const r = e.r, key = r.key, open = !!S.ui.open["me" + key]; let panel = "";
    if (open && !seen.has(key)){ seen.add(key); panel = monoDetail(r); }
    const rid = "lr-" + String(key).replace(/[^\w-]/g, "_");
    return `<div class="lrow grp cat-${r.cat}${open ? " open" : ""}" id="${rid}"><div class="lgrid"><span class="gmark" aria-hidden="true">▼</span>
      <span class="lname">${pmark(r)}<span class="lnm">${esc(e.name)}</span><small class="lwho">${e.n}種類</small></span><button class="lhint" data-act="toggle" data-id="me${key}">＋ 品物を足す</button>
      <button class="lmore" data-act="toggle" data-id="me${key}" aria-label="品物を足す・はずす" aria-expanded="${open}">${open ? "×" : "⋯"}</button></div>
      ${open ? `<div class="lpopbg" data-act="closeM" data-id="me${key}"></div><div class="lpop"><div class="lact"><button class="linkbtn bad" data-act="removeNeed" data-k="${key}"${fid ? ` data-f="${fid}"` : ""}>はずす（必要ない）</button></div>` : ""}${panel}${open ? `<div class="lclose"><button class="btn small ghost" data-act="closeM" data-id="me${key}" data-row="${rid}">閉じる</button></div></div>` : ""}</div>`; }
  if (e.child){ const r = e.r, key = r.key, x = rowItems(r)[e.idx] || {}, ok = "mi" + key + "|" + e.idx, open = !!S.ui.open[ok], rid = "lc-" + String(key).replace(/[^\w-]/g, "_") + "-" + e.idx;
    return `<div class="lrow child cat-${r.cat} ${x.have ? "have" : ""}${open ? " open" : ""}" id="${rid}"><div class="lgrid"><input type="checkbox" data-p="mono.${key}.items.${e.idx}.have" ${x.have ? "checked" : ""} aria-label="備えた">
      <span class="lname"><span class="lnm">${esc(e.name)}</span><small class="lwho">${[e.qty, e.kcal, e.ml, e.exp ? "期限 " + fmtYm(e.exp) : ""].filter(Boolean).map(v => `<span class="mp">${esc(v)}</span>`).join("") || "数量・期限は未入力"}</small></span><span class="lqty"></span>
      <button class="lmore" data-act="toggle" data-id="${ok}" aria-label="直す・消す" aria-expanded="${open}">${open ? "×" : "⋯"}</button></div>
      ${open ? `<div class="lpopbg" data-act="closeM" data-id="${ok}"></div><div class="lpop"><div class="ldetail stack"><div class="itrow editing">${itemEditInputs(r, x, e.idx)}</div><div class="lact"><button class="linkbtn bad" data-act="delItem" data-k="${key}" data-i="${e.idx}">この品物を消す</button></div></div><div class="lclose"><button class="btn small ghost" data-act="closeM" data-id="${ok}" data-row="${rid}">閉じる</button></div></div>` : ""}</div>`; }
  const r = e.r, st = rowSt(r), key = r.key, open = !!S.ui.open["me" + key];
  const itm = e.item ? (rowItems(r)[e.idx] || {}) : null, done = e.item ? !!itm.have : fid ? whoHave(st, fid) : !!st.have;
  const box = e.item ? `<input type="checkbox" data-p="mono.${key}.items.${e.idx}.have" ${itm.have ? "checked" : ""} aria-label="備えた">` : fid ? `<input type="checkbox" data-act="haveWho" data-k="${key}" data-f="${fid}" ${done ? "checked" : ""} aria-label="備えた">` : `<input type="checkbox" data-p="mono.${key}.have" ${st.have ? "checked" : ""} aria-label="備えた">`;
  const rm = e.item ? `<button class="linkbtn bad" data-act="delItem" data-k="${key}" data-i="${e.idx}">この品物を消す</button>`
    : fid ? `<button class="linkbtn bad" data-act="removeNeed" data-k="${key}" data-f="${fid}">はずす</button>` : `<button class="linkbtn bad" data-act="removeNeed" data-k="${key}">はずす（必要ない）</button>`;
  let panel = "";
  if (open && !seen.has(key)){ seen.add(key); panel = monoDetail(r); }
  const who = [fid ? "" : e.who, e.sub].filter(Boolean).join("・");
  return `<div class="lrow cat-${r.cat} ${done ? "have" : ""}${open ? " open" : ""}" id="lr-${String(key).replace(/[^\w-]/g, "_")}"><div class="lgrid">${box}
    <span class="lname" title="${esc(e.name)}">${pmark(r, fid)}${esc(e.name)}${who ? `<small class="lwho">${esc(who)}</small>` : ""}</span>
    ${(() => { const v = [e.qty, e.exp].filter(Boolean).join("／"); if (v) return `<span class="lqty">${esc(v)}</span>`; const bid = String(key).split("@")[0]; if (MONO_GO[bid]) return `<button class="lhint" data-act="monoJump" data-k="${key}" data-id="${MONO_GO[bid][0]}">${MONO_GO[bid][2]}</button>`; const h = LIST_IDS.has(bid) ? "＋ 品物を足す" : EXP_IDS.has(bid) ? "期限を入れる" : QTY_IDS.has(bid) ? "数量を入れる" : ""; return h ? `<button class="lhint" data-act="toggle" data-id="me${key}">${h}</button>` : `<span class="lqty"></span>`; })()}
    <button class="lmore" data-act="toggle" data-id="me${key}" aria-label="変える・はずす" aria-expanded="${open}">${open ? "×" : "⋯"}</button></div>
    ${open ? `<div class="lpopbg" data-act="closeM" data-id="me${key}"></div><div class="lpop"><div class="lact">${rm}</div>` : ""}${panel}${open ? `<div class="lclose"><button class="btn small ghost" data-act="closeM" data-id="me${key}" data-row="lr-${String(key).replace(/[^\w-]/g, "_")}">閉じる</button></div></div>` : ""}</div>`;
}
function monoAddRow(r){
  const m = r.m, why = m.why || "", st = rowSt(r);
  const care = (m.care || []).filter(c => S.care[c]).map(c => `<span class="chip tag">${CARE_TAG[c]}</span>`).join("");
  const who = (r.pl === "d" && r.elig && r.elig.length) ? r.elig.filter(e => !(st.who || []).includes(e[0])).map(e => e[1]).join("・") : "";
  return `<div class="adrow cat-${r.cat}" id="ad-${r.key.replace(/[^\w-]/g, "_")}"><div class="adtxt"><span class="adn">${rowStar(r, byWho(r) ? r.elig.map(e => e[0]).filter(id => !(st.who || []).includes(id)) : null) ? '<i class="pstar on">★</i>' : ""}${esc(r.name)}</span>${care ? `<span class="adc">${care}</span>` : ""}${who ? `<small class="adwho">${esc(who)}の分</small>` : ""}${why ? `<small class="adwhy">${esc(why)}</small>` : ""}</div>
    <button class="adbtn" data-act="addMono" data-k="${r.key}">＋ 追加</button></div>`;
}
function screenMonoAdd(pl, plName){
  const cand = monoRowsAll().filter(r => r.pl === pl && (!rowAllPicked(r) || (S.mono[r.key] || {}).hide));
  let h = `<div class="adtop"><button class="btn ghost adback" data-act="monoAddClose">← 一覧にもどる</button></div>`
    + pageHead("物を追加する", esc(plName) + "の一覧に足す物を選びます。種類を押すと開きます。") ;
  if (!cand.length) h += `<section class="card stack"><p class="lead">候補の物は、すべて一覧に入っています。</p></section>`;
  const blocks = CATS.map(([ck, cn]) => [cn, cand.filter(r => r.cat === ck && !isPetRow(r)), ck])
    .concat(CARES.map(([ck, cn]) => [cn, cand.filter(r => careOfRow(r) === ck), "med"]))
    .filter(([, rs]) => rs.length);
  blocks.forEach(([cn, rs, cc]) => {
    rs.sort((a, b) => PRI_ORDER[rowPri(a)] - PRI_ORDER[rowPri(b)]);
    const oid = "adc" + pl + cn, op = !!S.ui.open[oid];
    h += `<div class="pbox adbox cat-${cc}"><button class="cat-h cat-${cc} adtgl" data-act="toggle" data-id="${esc(oid)}" aria-expanded="${op}"><h3><span class="arw${op ? " on" : ""}">▶</span>${esc(cn)}</h3><span>${rs.length}件</span></button>${op ? rs.map(monoAddRow).join("") : ""}</div>`;
  });
  h += `<section class="card stack"><h2 class="band">リストにない物を自分で書いて追加</h2>
    ${field("品名", '<input type="text" id="cm-n" placeholder="例：折りたたみ椅子">')}
    ${field("分類", `<select id="cm-c">${CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join("")}</select>`)}
    <button class="btn block" data-act="addCustomMono">追加する</button></section>
    <div class="adfoot"><button class="btn block" data-act="monoAddClose">一覧にもどる</button></div>`;
  return h;
}
/* 人の絵（年代ごと） */
const WHO_COL = ["#CFE8C6","#FBE0B8","#CFE3F5","#F6D3D3","#E2D6F0","#D3EDE8","#F3E7A9"];
const WHO_ART = {milk:"{{img:person/milk.webp}}",wean:"{{img:person/wean.webp}}",toddler0:"{{img:person/toddler0.webp}}",toddler1:"{{img:person/toddler1.webp}}",child0:"{{img:person/child0.webp}}",child1:"{{img:person/child1.webp}}",teen0:"{{img:person/teen0.webp}}",teen1:"{{img:person/teen1.webp}}",adult0:"{{img:person/adult0.webp}}",adult1:"{{img:person/adult1.webp}}",senior0:"{{img:person/senior0.webp}}",senior1:"{{img:person/senior1.webp}}"};
/* 同じ年代が2人以上いる時は、2種類の絵を順番に使う */
function whoPic(m, i){
  const nth = S.family.filter(f => f.age === m.age).findIndex(f => f.id === m.id), art = WHO_ART[m.age] || WHO_ART[m.age + (Math.max(nth, 0) % 2)] || WHO_ART.adult0;
  return `<img class="whopic" src="data:image/webp;base64,${art}" alt="" style="background:${WHO_COL[i % WHO_COL.length]}">`;
}
function monoByPerson(act, seen){
  const share = act.filter(r => !byWho(r)), of = f => act.filter(r => byWho(r) && (rowSt(r).who || []).includes(f.id)), dn = f => of(f).filter(r => whoHave(rowSt(r), f.id)).length;
  const cur = share.length && S.ui.mper === "all" ? null : S.family.find(f => f.id === S.ui.mper) || S.family[0];
  const tab = (id, on, pic, nm, d, n) => `<button class="whob" data-act="mper" data-id="${id}" aria-pressed="${on}">${pic}<b>${esc(nm).replace("（", "<br>（")}</b><small>${n && d === n ? "✓ そろった" : `${d}／${n}個`}</small></button>`;
  let h = `<p class="whoq">だれの持ち物を見ますか？</p><div class="whos">${S.family.map((f, i) => tab(f.id, cur === f, whoPic(f, i), wzLabel(f), dn(f), of(f).length)).join("")}${share.length ? tab("all", !cur, "", "みんなで使う物", share.filter(rowHave).length, share.length) : ""}</div>`;
  if (!cur) return h + `<div class="whohead"><b>みんなで使う物</b></div>` + monoListHtml(monoListEntries(share), "", seen);
  const mine = of(cur), i = S.family.indexOf(cur);
  return h + `<div class="whohead">${whoPic(cur, i)}<b>${esc(wzLabel(cur))}<small>が、いつも持ち歩く物</small></b></div>` + (mine.length ? monoListHtml(monoListEntries(mine), cur.id, seen) : `<p class="small">まだ、ありません。「＋ 物を追加する」から選べます。</p>`);
}
function screenMono(){
  const pl = S.ui.mtab || "b", rows = monoRows().filter(r => r.pl === pl);
  const ms = monoStats(pl), plName = PLACES.find(p => p[0] === pl)[1];
  if (S.ui.cut && S.ui.cut.kind === "mono") return screenCut();
  if (S.ui.madd === pl) return screenMonoAdd(pl, plName);
  const addBtn = `<button class="btn block addbig" data-act="monoAdd">＋ 物を追加する</button>`;
  let h = pageHead("備えるモノ", "そろえたら、チェックを入れます。") + fitBox("mono") + `<section class="card stack">
    <div class="mtabs">${PLACES.map(([k, n]) => `<button data-act="mtab" data-m="${k}" aria-pressed="${pl === k}">${n}</button>`).join("")}</div>
    ${pl === "s" ? field("何日分を備えますか", radios("days", DAYS.map(d => [d, d + "日分"])), "") + `<p class="tiny muted">大規模な災害では、1週間分が望ましいとされています。数量の目安は、この日数・${nPeople()}人で計算します。</p>` : ""}
    ${pl === "d" ? '<p class="small">バッグやポケットに入れて、いつも持ち歩く物です。</p>' : ""}
    ${pl === "b" ? '<p class="small">持ち出し袋は、持って歩ける重さまでです。</p>' : ""}
    ${pl === "d" && S.family.length ? "" : meter(plName + "：そろえた物", ms.d, ms.n)}</section>`;
  const act = rows.filter(rowNeed);
  h += `<section class="card stack"><h2 class="band">${pl === "d" && S.family.length ? "1人ずつの持ち物" : `一覧（${act.length}件）`}</h2>
    <ul class="howmini"><li>☐ そろえたら、チェック</li><li>★ 家族の情報から必要になりそうな物</li><li>「⋯」 数量・期限を入れる</li></ul>`;
  if (!act.length) h += `<p class="lead">まだ、一覧に物がありません。「＋ 物を追加する」から選んでください。</p>`;
  else h += (() => { const seen = new Set(); if (pl === "d" && S.family.length) return monoByPerson(act, seen); { const np = act.filter(r => !isPetRow(r)); return monoListHtml(monoListEntries(np), "", seen) + CARES.map(([ck, cn]) => { const g = act.filter(r => careOfRow(r) === ck); return g.length ? `<div class="lgroup">${esc(cn)}（${g.length}）</div>${monoListHtml(monoListEntries(g), "", seen, true)}` : ""; }).join(""); } })();
  if (act.length > 5) h += addBtn;
  h += `</section>`;
  if (pl === "b") h += `<section class="card stack"><h2 class="band">持ち出し袋のメモ</h2><div id="stash-bag">${field("非常持ち出し袋の置き場所", tx("stash.bag", "例：玄関の靴箱の上"))}</div><div class="stack reviewbox" id="rv-b">${bagNearest("b")}${field("期限が近い物を、いつからホームで知らせますか", expWhen())}${rvField("b")}</div></section>`;
  if (pl === "s") h += `<section class="card stack"><h2 class="band">備蓄のメモ</h2><div class="stack reviewbox" id="rv-s">${bagNearest("s")}${field("期限が近い物を、いつからホームで知らせますか", expWhen())}${rvField("s")}</div></section>` + `<section class="card stack">${kcalPanel()}</section>`;
  return h;
}


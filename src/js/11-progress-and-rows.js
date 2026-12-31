/* ===== 共通の小部品 ===== */
const selv = (p, cur, list) => `<select data-p="${p}">${list.map(([v,l]) => `<option value="${esc(v)}" ${String(cur)===String(v)?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
const segRadios = (p, cur, list, cls) => `<div class="seg ${list.length===3?"three":""} ${cls||""}">${list.map(([v,l,c]) =>
  `<label><input type="radio" name="${p}" data-p="${p}" ${typeof v==="number"?"data-num":""} value="${v}" ${String(cur)===String(v)?"checked":""}><span class="${c||""}">${esc(l)}</span></label>`).join("")}</div>`;
/* 選択肢が少ない、1つだけ選ぶ項目は、プルダウンにする（「""」の選択肢があれば、それを未選択として使う） */
const radsel = (p, list) => { const cur = String(val(p) ?? ""), l2 = list.some(x => x[0] === "") ? list : [["", "選ぶ"]].concat(list); return `<select data-p="${p}">${l2.map(([v, l]) => `<option value="${esc(v)}" ${cur === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`; };
const tel = (p, ph) => tx(p, ph || "電話番号", "tel");
const FIXED_SEC = new Set(["sec-land", "sec-rooms"]);
const DT_ART = {"sec-family":"data:image/webp;base64,{{img:data/family.webp}}","sec-pets":"data:image/webp;base64,{{img:data/pets.webp}}","sec-bldg":"data:image/webp;base64,{{img:data/bldg.webp}}","sec-drooms":"data:image/webp;base64,{{img:data/drooms.webp}}","sec-dplaces":"data:image/webp;base64,{{img:data/dplaces.webp}}","top":"data:image/webp;base64,{{img:data/top.webp}}","bot":"data:image/webp;base64,{{img:data/bot.webp}}","logo":"data:image/webp;base64,{{img:data/logo.webp}}","sprout":"data:image/webp;base64,{{img:data/sprout.webp}}"};
document.documentElement.style.setProperty("--art-data", `url("${DT_ART.top}")`); /* 上の帯に敷く絵（05 の saveBar） */
/* 自宅の建物で、その家に関係のある項目 */
const bldgNeed = () => { const b = S.bldg, st = hzSteps();
  return [S.housing, b.structure, b.year || U("b_year"), b.year ? b.kakunin : true].concat(st.includes("h6") ? [b.diag] : [], st.includes("h7") ? [b.retro] : [], st.includes("h8") ? [b.ext] : [], st.includes("h5") ? [b.grade] : [], st.includes("h6m") ? [b.askMgr] : []); };
/* 入力の進み具合。0 まだ／1 入力中／2 できた／-1 入れるものがない。数え方は、中の「入力済み」と同じ */
const dtState = id => { const all = (xs, done, some) => !xs.length ? 0 : xs.every(done) ? 2 : xs.some(x => done(x) || some(x)) ? 1 : 0, b = S.bldg;
  if (id === "sec-family") return all(S.family, m => { const g = gStat(m); return g.n >= g.t; }, m => gStat(m).n > 0 || !!((m.name || "").trim() || m.birth));
  if (id === "sec-pets") return S.pets.length ? all(S.pets, p => { const g = petStat(p); return g.n >= g.t; }, p => petStat(p).n > 1) : -1;
  if (id === "sec-bldg"){ const need = bldgNeed(); return need.every(Boolean) ? 2 : [b.structure, b.year, U("b_year"), b.kakunin, b.grade, b.askMgr].some(Boolean) || b.diag || b.retro || b.ext ? 1 : 0; }
  if (id === "sec-drooms") return all(S.rooms, roomDone, r => !!(r.pass || r.red.length || r.safe || r.exit || r.sleep));
  return all(allPlaces(), placeDone, () => false); };
const DT_ST = {"-1":["none","いない",""], 0:["yet","まだ",'<circle cx="8" cy="8" r="5.500"/>'], 1:["now","入力中",'<circle cx="8" cy="8" r="5.500"/><path d="M8 2.500a5.500 5.500 0 0 1 0 11z" fill="currentColor"/>'], 2:["ok","できた",'<path d="M3 8.500l3.500 3.500L13 4.500"/>']};
/* 見出しごとの「分からない」の数。ペットは、入力の中の「分からない」を全部数える */
const unkN = id => id === "sec-family" ? 0 : id === "sec-pets" ? S.pets.reduce((a, p) => a + petUnk(p), 0) : askTopics().filter(x => id === (x.hz ? "sec-bldg" : x.rk ? "sec-drooms" : x.pk ? "" : "sec-dplaces")).length;
const petUnk = p => pvRows(p).filter(x => x[1] === "分からない").length;
/* わが家のデータの5つの見出し：絵・番号・題名・矢印の、大きなボタン */
const dtSec = (id, title, inner, lead) => { const sh = (S.ui.shut || {})["s" + id], n = title.split(" ")[0], t = title.slice(n.length + 1), ds = dtState(id), un = ds === 2 ? unkN(id) : 0, [sc, sl, si] = un ? ["now", `分からない ${un}件`, ""] : DT_ST[ds];
  return `<section class="card stack dtsec${sh ? "" : " open"}" id="${id}"><img class="dtsp" src="${DT_ART.sprout}" alt=""><h2><button class="dtbtn" data-act="toggleMem" data-id="s${id}" aria-expanded="${sh ? "false" : "true"}"><img class="dtimg" src="${DT_ART[id]}" alt=""><span class="dtn">${n}</span><span class="dtc"><span class="dtt">${t}<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9.5C22 4 55 0 100 1.6 60 2.6 28 6 3 10z" fill="#BFEA86"/></svg></span><span class="dtst ${sc}">${si ? `<svg viewBox="0 0 16 16" aria-hidden="true">${si}</svg>` : ""}${sl}</span></span><span class="dtar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></span></button></h2><div class="stack membody" ${sh ? "hidden" : ""}>${inner}<button class="btn ghost block closeb" data-act="closeBlock" data-id="s${id}" data-card="${id}">▲ 閉じる</button></div></section>`; };
const sec = (id, title, inner, lead, summary) => { if (!DZR && DT_ART[id]) return dtSec(id, title, inner, lead);
 if (FIXED_SEC.has(id)) return `<section class="card stack" id="${id}"><h2 class="band"><span class="bandbtn fixedband">${title}</span></h2><div class="stack membody">${lead ? `<p class="lead">${lead}</p>` : ""}${inner}</div></section>`;
  const sh = (S.ui.shut || {})["s" + id]; return `<section class="card stack" id="${id}"><h2 class="band"><button class="bandbtn" data-act="toggleMem" data-id="s${id}" aria-expanded="${sh ? "false" : "true"}"><span class="arw">${sh ? "▶" : "▼"}</span>${title}</button></h2>${sh && summary ? `<div class="sumbox">${summary}</div>` : ""}<div class="stack membody" ${sh ? "hidden" : ""}>${lead ? `<p class="lead">${lead}</p>` : ""}${inner}<button class="btn ghost block closeb" data-act="closeBlock" data-id="s${id}" data-card="${id}">▲ 閉じる</button></div></section>`; };
const psec = (id, title, lead, items, cls, inner) => { const sh = (S.ui.shut || {})["s" + id], dn = items.filter(i => kSt(i) === 3).length;
  return `<section class="phase" id="${id}"><div class="phase-h"><h2 class="band ${cls || ""}"><button class="bandbtn" data-act="toggleMem" data-id="s${id}" aria-expanded="${sh ? "false" : "true"}"><span class="arw">${sh ? "▶" : "▼"}</span>${title}</button></h2><p class="lead">${lead}</p></div>${true ? `<div class="sumbox">${items.length ? `<b>全${items.length}項目</b>` + `<span class="stwrap">` + ST.map((nm, k) => `<span class="stc s${k}">${nm} ${items.filter(i => kSt(i) === k).length}</span>`).join("") + `</span>` : "項目はありません"}</div>` : ""}<div class="stack membody" ${sh ? "hidden" : ""}>${inner}<button class="btn ghost block closeb" data-act="closeBlock" data-id="s${id}" data-card="${id}">▲ 閉じる</button></div></section>`; };
const lineCard = () => `<a class="linebig" id="sec-line" href="${CONTACT.line}" target="_blank" rel="noopener noreferrer"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4c-5 0-9 3-9 7 0 3.300 2.700 6 6.500 6.800L10 21l4-3.200c4.200-.6 7-3.400 7-6.800 0-4-4-7-9-7z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></svg></i><span><small>分からない時は</small><b>防災Sowingの公式LINE</b></span><u aria-hidden="true">›</u></a>`;
const CONSULT_LINE = true;
const consultBox = () => CONSULT_LINE ? `<button type="button" class="linkbtn asklink" data-act="goto" data-tab="home" data-anchor="sec-line">分からない時は、防災Sowingの公式LINEで相談</button>` : `<div class="info stack"><b>防災Sowingに相談する</b><span>メール：<span class="sel">${CONTACT.mail}</span></span>
  <div class="row"><button class="btn small ghost" data-act="copyMail">メールアドレスをコピー</button><a class="btn small" href="${CONTACT.ig}" target="_blank" rel="noopener">Instagramを開く</a></div></div>`;

/* ===== 進み具合の集計 ===== */
function kotoStats(){
  const ph = kotoByPhase(), cg = kotoByCare(); let n = 0, d = 0; const per = [];
  { const dc = kotoDecide(); const dn = dc.filter(i => kSt(i) === 3).length; per.push(["普段から備えておくコト", dn, dc.length]); n += dc.length; d += dn; }
  ph.forEach(({ph, items}) => { const dn = items.filter(i => kSt(i) === 3).length; per.push([ph.n, dn, items.length]); n += items.length; d += dn; });
  cg.forEach(g => { const dn = g.items.filter(i => kSt(i) === 3).length; per.push([g.name, dn, g.items.length]); n += g.items.length; d += dn; });
  kotoWorkGroups().forEach(g => { const dn = g.items.filter(i => kSt(i) === 3).length; per.push([g.name, dn, g.items.length]); n += g.items.length; d += dn; });
  return {n, d, per};
}

/* ミルクの量：赤ちゃんによって違うので、目安の表は出さず、家族が入れた数字から1日の量を出す。入れる所は2つあるが、保存先は同じ */
const milkDay = f => Math.max(0, Number(f.mlOnce) || 0) * Math.max(0, Number(f.mlTimes) || 0);
const milkTotal = f => milkDay(f) ? `1日に必要な量：<b>${milkDay(f).toLocaleString("ja-JP")}ml</b>` : "2つの数字を入れると、1日に必要な量が出ます。";
const milkForm = i => `<div class="itform"><div class="itf"><label>1回に飲む量（ml）</label>${tx(`family.${i}.mlOnce`, "例：160", "number", 'inputmode="numeric" min="0"')}</div><div class="itf"><label>1日に飲む回数（回）</label>${tx(`family.${i}.mlTimes`, "例：6", "number", 'inputmode="numeric" min="0"')}</div></div><p class="mltotal" data-mltot="${i}">${milkTotal(S.family[i])}</p><p class="why">飲む量は月齢で変わるので、時々見直してください。</p>`;
document.addEventListener("input", e => { const m = /^family\.(\d+)\.ml(Once|Times)$/.exec((e.target && e.target.dataset && e.target.dataset.p) || ""); if (!m) return;
  setTimeout(() => { const f = S.family[+m[1]]; if (f) document.querySelectorAll(`[data-mltot="${m[1]}"]`).forEach(x => { x.innerHTML = milkTotal(f); }); }, 0); });
/* ===== 備えるモノの行を作る ===== */
const monoQty = (m, pl) => {
  /* 持ち出し袋は、赤ちゃんの物だけ、1日分を出す */
  if (pl === "b") return m.q === "milk" ? S.family.filter(f => eatsOf(f).includes("milk")).reduce((n, f) => n + milkDay(f), 0) || null
    : m.q === "diaper" ? Number(S.per.diaper) || null : m.q === "wipes" ? 1 : null;
  if (pl !== "s") return null;
  const days = Number(S.days) || 3, np = nPeople();
  if (m.q === "water") return days * 3 * np;
  if (m.q === "toilet") return days * 5 * Math.max(0, np - S.family.filter(f => INF0.includes(f.age)).length);
  if (m.q === "gas") return Math.ceil(days * 6 * np / 7);
  if (m.q === "diaper") return Number(S.per.diaper) > 0 ? Number(S.per.diaper) * days : null;
  if (m.q === "wipes") return days * Math.max(1, S.family.filter(f => INF.includes(f.age)).length);
  if (m.q === "period") return Number(S.per.period) > 0 ? Number(S.per.period) * days : null;
  return null;
};
const monoRows = () => monoRowsAll().filter(r => !(S.mono[r.key] || {}).hide);
const WHY_BAG = {toilet:"断水や停電でトイレが流せない。1人1日5回分が目安。持ち出し袋にも入れておく。",
  water:"持ち出し袋には、持てる重さまで入れる。1人1日3リットル（飲む分と、調理の分）が目安。",
  milk:"赤ちゃんは母乳以外の栄養が必要になることがある。粉ミルクと液体ミルクは、どちらかでよい。粉ミルクは、飲める水と、70℃以上のお湯で溶かす。水は、硬水を避ける。持ち出し袋には、1日分を目安に入れる。",
  milkliq:"赤ちゃんは母乳以外の栄養が必要になることがある。液体ミルクと粉ミルクは、どちらかでよい。液体ミルクは、湯がなくてもそのまま飲める。持ち出し袋には、1日分を目安に入れる。",
  diaper:"断水や避難所で替えが不足しやすく、肌荒れも防げる。持ち出し袋には、1日分を目安に入れる。",
  wipes:"水が使えない時も、おしりをきれいにできる。持ち出し袋には、1パックを目安に入れる。"};
/* 置き場所ごとの優先度。h の物が、最初から一覧に出る（FIRST と FIRST_IF は 02） */
function monoPri(m, L){
  const on = FIRST_IF[m.id + "@" + L];
  if (!on && m.care.length && (!m.all || m.care.some(c => S.care[c]))) return m.pri;
  return (on ? S.family.some(on) : FIRST[L].has(m.id)) ? "h" : m.pri === "h" ? "m" : m.pri;
}
function monoRowsAll(){
  const rows = [];
  const hasWork = S.places.some(p => p.kind === "work");
  MONO.forEach(m0 => {
    let m = m0;
    const byEats = EATERS[m.id] && S.family.some(f => eatsOf(f).includes(EATERS[m.id][0]));
    /* 配慮の種類に関係なく、必要な人がいれば出す物（FIRST_IF） */
    const byOwn = [...m.pl].some(L => FIRST_IF[m.id + "@" + L] && S.family.some(FIRST_IF[m.id + "@" + L]));
    if (m.care.length && !m.all && !m.care.some(c => S.care[c]) && !byEats && !byOwn && !(m.id === "drug" && S.family.some(f => (f.conds || []).length))) return;
    const ag = AGES_ONLY[m.id];
    if (ag && S.family.length && !S.family.some(f => eatsOf(f).includes(ag[0]))) return;
    for (const L of m0.pl){
      m = Object.assign({}, m0, {pri:monoPri(m0, L)});
      if (L === "d"){
        const elig = S.family.map((f, i) => [f, i]).filter(([f]) => (!m.da || m.da.includes(f.age)) && (!m.dc || hasCare(f, m.dc)) && (!m.el || m.el(f)));
        if (S.family.length && !elig.length) continue;
        rows.push({key:`${m.id}@d`, m, pl:"d", cat:m.cat, name:m.name, who:"", elig:elig.map(([f, i]) => [f.id, famName(f, i)]), first:FIRST_IF[`${m.id}@d`] ? elig.filter(([f]) => FIRST_IF[`${m.id}@d`](f)).map(([f]) => f.id) : null});
      } else rows.push({key:`${m.id}@${L}`, m:(L === "b" && WHY_BAG[m.id]) ? Object.assign({}, m, {why:WHY_BAG[m.id]}) : m, pl:L, cat:m.cat, name:m.name, who:""});
    }
  });
  S.customMono.forEach(c => rows.push({key:`${c.id}@${c.pl}`, m:{id:c.id, rec:c.rec, rn:c.rn, name:c.name, cat:c.cat, pri:"m", why:"自分で追加した物。", care:c.care ? [c.care] : []}, pl:c.pl, cat:c.cat, name:c.name, who:"", custom:c.id, elig:c.pl === "d" ? S.family.map((f, i) => [f.id, famName(f, i)]) : null}));
  return rows;
}
const rowSt = r => S.mono[r.key] || {};
const rowPri = r => rowSt(r).pri || r.m.pri;
/* ★を付けるか。ids（見ている人）がいる時は、その人に最初から出す物かどうかで決める */
const rowStar = (r, ids) => rowPri(r) === "h" && (!r.first || !ids || ids.some(id => r.first.includes(id)));
const pmark = (r, fid) => rowStar(r, fid ? [fid] : null) ? '<i class="pstar" title="必要になる物">★</i>' : '<i class="pstar off"></i>';
const rowNeed = r => (r.pl === "d" && r.elig && r.elig.length) ? (rowSt(r).who || []).some(id => r.elig.some(e => e[0] === id)) : !!rowSt(r).need;
const rowAllPicked = r => (r.pl === "d" && r.elig && r.elig.length) ? r.elig.every(e => (rowSt(r).who || []).includes(e[0])) : !!rowSt(r).need;
const careOfRow = r => { const m = r.m || {}; if (m.all || !(m.care || []).length) return null; return m.care.find(c => S.care[c]) || null; };
const isPetRow = r => careOfRow(r) !== null;
const rowNamed = r => rowItems(r).filter(x => (x.n || "").trim());
/* 持ち歩く物は、だれがそろえたかを st.hw（人ごと）に持つ。前からのデータ（st.have だけ）は、全員分として読む */
const whoHave = (st, fid) => (st.hw ? !!st.hw[fid] : !!st.have) || (st.items || []).some(x => x.have && (x.n || "").trim() && (!x.f || x.f === fid));
const byWho = r => r.pl === "d" && !!(r.elig && r.elig.length);
const whoIds = r => (rowSt(r).who || []).filter(id => r.elig.some(e => e[0] === id));
const rowHave = r => byWho(r) ? rowNeed(r) && whoIds(r).every(id => whoHave(rowSt(r), id)) : rowNeed(r) && (!!rowSt(r).have || rowNamed(r).some(x => x.have));
/* ★の物（家族の情報から必要になりそうな物）を、はじめから「選んだ物の一覧」に入れる。外した物は、もどさない */
function autoStar(){
  if (!S.family.length) return false;
  let ch = false;
  /* 前の版から使っている人：新しく「最初から出す」に変わった物を、勝手に足さない（03 の oldMono） */
  if (S.keepMono){ delete S.keepMono; ch = true;
    monoRowsAll().forEach(r => { if (r.custom) return; const st = (S.mono[r.key] = S.mono[r.key] || {});
      if (byWho(r)) st.autoWho = [...new Set((st.autoWho || []).concat(r.elig.map(e => e[0])))]; else if (st.need === undefined) st.need = false; }); }
  monoRows().forEach(r => {
    if (r.custom || rowPri(r) !== "h") return;
    const st = (S.mono[r.key] = S.mono[r.key] || {});
    if (st.skip) return;
    if (r.pl === "d" && r.elig && r.elig.length){
      const done = st.autoWho || [], add = (r.first || r.elig.map(e => e[0])).filter(id => !done.includes(id));
      if (add.length){ st.autoWho = done.concat(add); st.who = (st.who || []).concat(add.filter(id => !(st.who || []).includes(id))); ch = true; }
    } else if (st.need === undefined){ st.need = true; ch = true; }
  });
  return ch;
}
const monoAnyHave = pl => { try { return monoRows().some(r => r.pl === pl && rowHave(r)); } catch(e){ return false; } };
const hasSeg = k => `<div class="field"><span class="lbl">設置の状況</span>${segRadios(k + ".has", (S[k] || {}).has || "", [["yes","設置している"],["no","まだ設置していない"]])}</div>`;
const activeRows = () => monoRows().filter(rowNeed);
function monoStats(pl){ const a = activeRows().filter(r => !pl || r.pl === pl); return {n:a.length, d:a.filter(rowHave).length}; }

function wstockBlock(wp){
  const st = (S.wstock && S.wstock[wp]) || {}, chk = st.chk || {}, hide = st.hide || {}, ex = st.extra || [];
  const all = WORK_STOCK.map(([id, n]) => ({id, n})).concat(ex.map(x => ({id:x.id, n:x.n})));
  const vis = all.filter(x => !hide[x.id]), gone = all.filter(x => hide[x.id]), done = vis.filter(x => chk[x.id]).length;
  return `<div class="stack wstock"><span class="lbl">職場に備蓄する物（そろった物にチェック）　${done} / ${vis.length}</span>
    ${vis.map(x => `<div class="wsrow"><label class="chk"><input type="checkbox" data-p="wstock.${wp}.chk.${x.id}" ${chk[x.id] ? "checked" : ""}><span>${esc(x.n)}</span></label><button class="linkbtn bad" data-act="wsHide" data-w="${wp}" data-i="${x.id}">消す</button></div>`).join("") || '<p class="small muted">物はありません</p>'}
    <div class="wsadd"><input type="text" id="wsadd-${wp}" placeholder="足す物（例：ヘッドライト）"><button class="btn small" data-act="wsAdd" data-w="${wp}">足す</button></div>
    ${gone.length ? `<div class="stack"><span class="lbl">消した物（${gone.length}件）</span>${gone.map(x => `<div class="wsrow"><span>${esc(x.n)}</span><button class="linkbtn" data-act="wsShow" data-w="${wp}" data-i="${x.id}">もどす</button></div>`).join("")}</div>` : ""}</div>`;
}


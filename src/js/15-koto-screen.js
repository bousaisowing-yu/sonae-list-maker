/* ===== 3 備えるコト ===== */
/* 自分で追加した項目の理由：書いてある時だけ見せる。書きたい時は、ボタンを押すと欄が出る */
function ownWhy(it){
  const i = S.customKoto.findIndex(c => c.id === it.id);
  if (S.ui.kwhy === it.id) return field("理由（書かなくてもよい）", ta(`customKoto.${i}.why`, "例：近所の人と、助け合えるようにするため", 2)) + `<button type="button" class="btn small ghost" data-act="ownWhy" data-id="">理由の欄を閉じる</button>`;
  const why = (it.why || "").trim();
  return (why ? `<p class="kwhy"><b>理由：</b>${nl(why)}</p>` : "") + `<button type="button" class="btn small ghost" data-act="ownWhy" data-id="${esc(it.id)}">${why ? "理由を直す" : "＋ 理由を書く"}</button>`;
}
/* 項目を開いた時の中身（16c-sheet.js が、重なる画面に出す） */
function kotoSheet(id){
  if (id === "+") return {name:"コトを追加する", body:kotoOther() + askLink};
  const it = buildKoto().find(x => x.id === id); if (!it) return null; memoSet(it);
  const cand = !!CPIN[id] && !kIn(it), st = kSt(it), t = S.todo[id] || {}, fin = kFin(id);
  const cares = (it.grp === "decide" ? `<span class="chip st phchip kc-d">普段から</span>` : PHASES[it.ph] ? `<span class="chip st phchip kc-p${it.ph}">${PHASES[it.ph].n}</span>` : "") + ((it.src === "care" || it.src === "work") ? "" : (it.cares || []).map(c => `<span class="chip tag">${CARE_TAG[c]}</span>`).join(""));
  let body = "";
  {
    if (fin){ const hz = id === "hazard" || id.startsWith("land-") ? HAZ.filter(([k]) => (S.land[id === "hazard" ? "home" : id.slice(5)] || {})[k] === "yes").map(x => x[1]) : null;
      body += `<div class="info"><b>✓ 入力できています</b>${hz ? `<br>${hz.length ? "危険のある災害：" + hz.join("、") : "色がついていた災害は、ありません"}` : ""}</div>`; }
    if (it.custom) body += ownWhy(it);
    else if (it.why) body += `<p class="kwhy">${exB(it.why, "", "なぜ必要か")}</p>`;
    const li = x => `<li>${nl(x)}</li>`, fl = it.know ? it.how : it.facts;
    if (fl && fl.length) body += `<div><b>知っておくこと</b><ul class="howlist">${fl.map(li).join("")}</ul></div>`;
    if (!it.know && it.how && it.how.length) body += `<div><b>何をするか</b><ol class="howlist">${it.how.map(li).join("")}</ol></div>`;
    if (it.small) body += `<p class="small muted">${esc(it.small)}</p>`;
    if (it.ui === "read") body += readBlock();
    (it.links || []).forEach(l => body += `<a class="btn small ghost" href="${l.u}" target="_blank" rel="noopener">${esc(l.t)}</a>`);
    (it.jump || []).forEach(([k, l]) => body += `<button type="button" class="btn small ghost" data-act="kotoJump" data-id="${k}">${esc(l)}</button>`);
    if (it.warn) body += `<div class="note">${esc(it.warn)}</div>`;
    if (it.ui === "choice") body += kotoChoice(it);
    if (it.ui === "rvtext") body += bagNearest(it.pl || "b", it.id);
    if (it.ui === "docs") body += docsUI();
    if (it.ui === "talk") body += field("話し合った内容", ta("talkNote", "例：揺れたら、丈夫なテーブルの下に入る。寝室では、物が落ちてこない・倒れてこない場所に身を寄せる。", 4));
    if (it.ui === "hosp") body += hospBlock();
    if (it.ui === "wstock") body += wstockBlock(it.wp);
    if (it.ui === "wstay") { const wi = S.places.findIndex(x => x.id === it.wp); const WF = {handover:["預け先の連絡と引き渡しの方法（分かったこと）", "例：連絡は、園のアプリで届く。迎えに行く人は、家族で先に決めておく"], srule:["学校の災害時のルール（分かったこと）", "例：引き渡しの方法と、連絡の方法は、学校のお便りに書いてある。登下校中の決まりは、先生に聞く"], rule:["会社の災害時のルール（分かったこと）", "例：地震の時は、会社で待機する。安否は、アプリで報告する"], cstock:["会社の備蓄（分かったこと）", "例：水と食料は、3日分。2階の倉庫にある。毛布はない"]}[it.wf]; if (wi >= 0 && WF) body += field(WF[0], ta(`places.${wi}.${it.wf}`, WF[1], 3)); }
    if (it.ui === "sheet") { const x = S.family.find(f => f.id === it.sheetWho); if (x) body += (() => { const g = gStat(x), ok = g.n === g.t; return `<button class="btn ghost block shbtn${ok ? " ok" : ""}" data-act="goSheet" data-id="${x.id}"><span>シートを作る画面へ</span><span class="shprog"><i><u style="width:${Math.round(g.n / g.t * 100)}%"></u></i><b>入力 ${g.n}／${g.t}</b></span><small>${ok ? "✓ そろっています" : "未入力：" + esc(g.miss.join("、"))}</small></button>`; })(); }
    if (it.ui === "gowith") body += goBlock() + oldDone(GO_OLD);
    if (it.ui === "rosterold") body += oldDone(ROSTER_OLD);
    if (it.ui === "epi") { const ppl = S.family.filter(x => (x.allergy || "").trim() || epiOf(x).has); const lst = ppl.length ? ppl : S.family; body += lst.length ? lst.map(x => `<button class="btn ghost block" data-act="goto" data-tab="data" data-anchor="g-ga${x.id}">${esc(famName(x, S.family.indexOf(x)))}さんのエピペン：${esc(epiLine(x))}（アレルギーの欄で入力）</button>`).join("") : `<p class="small">先に「家族」を入れると、ここから入力できます。</p>`; }
    if (it.ui === "alarm") body += hasSeg("alarm") + `<p class="tiny">取り付ける場所：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/" target="_blank" rel="noopener">消防庁「住宅用火災警報器Q＆A」</a><br>取り付け方：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/materials/pdf/21_kasaikeihou_manual.pdf" target="_blank" rel="noopener">消防庁のサイトにある「住宅用火災警報器の適正な設置と維持管理マニュアル」（平成25年の資料。6〜7ページ）</a></p>` + field("取り付けた年月", `<input type="month" data-p="alarm.since" value="${esc((S.alarm && S.alarm.since) || "")}">`) + (alarmDue() ? `<p class="small">交換の目安：${alarmDue()}（取り付けから10年）</p>` : "");
    if (it.ui === "breaker") body += hasSeg("breaker") + field("取り付けた日付（タップして、日付を選ぶ）", `<input type="date" data-p="breaker.since" value="${/^\d{4}-\d{2}-\d{2}$/.test((S.breaker && S.breaker.since) || "") ? esc(S.breaker.since) : ""}" min="1990-01-01" max="${new Date().toISOString().slice(0,10)}">`);
    if (it.ui === "fext") body += hasSeg("fext") + field("設置した年月日（タップして、日付を選ぶ）", `<input type="date" data-p="fext.since" value="${/^\d{4}-\d{2}-\d{2}$/.test((S.fext && S.fext.since) || "") ? esc(S.fext.since) : ""}" min="1990-01-01" max="${new Date().toISOString().slice(0,10)}">`) + field("使用期限（本体に書いてある年月）", `<input type="month" data-p="fext.exp" value="${esc((S.fext && S.fext.exp) || "")}">`);
    if (it.ui === "alarmchk") body += `<p class="tiny">点検の方法：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/" target="_blank" rel="noopener">消防庁「住宅用火災警報器Q＆A」</a></p>` + (alarmDue() ? `<p class="small">交換の目安：${alarmDue()}（取り付けから10年）</p>` : `<p class="small">「住宅用火災警報器を取り付ける」に、取り付けた年月を書くと、交換の目安が出ます。</p>`);
    if (it.ui === "acard") body += acardBlock();
    if (it.ui === "helpcard") body += helpBlock();
    if (it.ui === "route") body += routeBlock() + oldDone(ROUTE_OLD);
    if (it.ui === "medplan") body += planBlock() + oldDone(PLAN_OLD);
    if (it.ui === "worst") body += worstBlock();
    if (it.ui === "kimeru") body += kmBlock();
    if (it.ui === "evac") body += evacBlock();
    if (it.ui === "shnote") body += field("聞いて分かったこと", ta("shelterNote", "例：向かう避難所は〇〇小学校。体育館に毛布の備蓄があると聞いた", 4));
    if (it.ui === "ask") body += askLineBlock();
    if (it.consult) body += consultBox();
    if (it.treat) body += field("どのように対策をするか、どのように対策したか", ta(`todo.${id}.treat`, "例：本棚を、L字金具で壁に固定する（した）", 3));
    body += noteBlock(it);
    if (it.ui === "evac") body += oldDone([["alt","避難所以外の避難先を考える"],["zai","在宅避難できるかどうかの判断基準を確認しておく"]]);
    if (askCan(it)) body += askKBlock(it);
    if (it.memo) body += field("メモ", ta(`todo.${id}.memo`, "短く書く", 2));
    if (it.go) body += `<button class="btn small" data-act="goto" data-tab="${it.go.tab}" data-anchor="${it.go.anchor || ""}" ${it.go.mtab ? `data-mtab="${it.go.mtab}"` : ""}>${esc(fin ? "入力した内容を直す" : it.go.label)}</button>`;
    if (it.id !== "ask-all") body += `
      <div class="rvrow"><div class="field">${kRvOwn(it) && it.ui !== "rvtext" ? `<span class="lbl">見直す時期（日付や、見直すきっかけを書く）</span>${tx(`todo.${id}.rvt`, "例：防災の日（9月1日）、期限の1か月前")}` : ""}</div></div>`;
    if (it.custom) body += `<button class="linkbtn bad" data-act="delCustomKoto" data-id="${id}">この項目を削除</button>`;
  }
  /* 「完了」は、中身が長くても探さなくてよいように、いつも見える下に置く（一覧の行に丸は付けない。2026-12-31に本人が決めた） */
  /* 自分で「完了」にした物は、同じボタンで「これから備える」に戻せる。入力で自動で完了になった物（fin）には、付けない（2026-12-31に本人が決めた） */
  const prog = it.id === "ask-all" || fin ? "" : st === 3 ? `<button type="button" class="btn ghost kst" data-act="kotoBack" data-id="${esc(id)}">「${W_TODO}」に戻す</button>` : it.ui === "read" ? `<button type="button" class="btn kst" data-act="readDone">家族で読んだ</button>` : `<div class="kst" role="group" aria-label="進み具合">${segRadios(`todo.${id}.st`, t.st === undefined || t.st === null || t.st === "" ? "none" : st, ST.map((s, i) => [i, s, "s" + i]), "sst")}</div>`;
  return {name:it.t, body:`<div class="kbody">${cares ? `<span class="kchips">${cares}</span>` : ""}${body}</div>`, foot:cand && addOn(id) ? "" : cand ? `<button type="button" class="btn" data-act="kotoWant" data-id="${esc(id)}">追加</button>` : prog};
}
function kotoCard(it, cand){
  const id = it.id, key = "k:" + id, st = kSt(it), on = st === 3, mid = it.ui === "ask" ? `<span class="chip stc askfin">分からない ${askEvery().length}件</span>` : (askKon(it) ? `<span class="chip stc askfin">相談に入れた</span>` : "") + (st === 1 || st === 2 ? `<span class="chip stc s${st}">${ST[st]}</span>` : "");
  const cut = !cand && !on && !it.custom && id !== "ask-all" && cutting("koto");
  return `<div class="kcard${cut && cutOff(id) ? " off" : ""}" id="kc-${esc(id)}"><div class="khead">
    <button class="kopen" data-act="toggle" data-id="${key}" aria-haspopup="dialog">${cand ? `<i class="pstar${kPri(it) === "h" ? " on" : ""}" aria-hidden="true">${kPri(it) === "h" ? "★" : ""}</i>` : ""}<span class="ktitle${cand ? "" : " dot"}"><span>${esc(it.t).replace("ダイヤル171", "ダイヤル<wbr>171")}</span> ${mid}</span></button>${cut ? cutRowBtn(id, it.t) : ""}${cand ? addBtn("kotoWant", `data-id="${esc(id)}"`, it.t, addOn(id)) : ""}</div></div>`;
}
/* 読んでおくコト：人ごとに「すること」だけを見せる。理由とくわしい説明は、押すと出る */
const readBlock = () => `<div class="rdlist">${readGroups().map(g => `<section class="rdbox"><h4>${esc(g.who)}${g.names ? `<small>（${esc(g.names)}）</small>` : ""}</h4><ul class="howlist rds">${g.rows.map(x => x.s.map(l => `<li>${esc(l)}</li>`).join("")).join("")}</ul>${g.rows.some(readWas) ? `<p class="small">✓ 前に「完了」にした物があります</p>` : ""}<details class="howto"><summary>理由とくわしい説明</summary>${g.rows.map(x => `<div class="rdrow">${g.rows.length > 1 ? `<p class="rdt">${esc(x.s.join("。"))}</p>` : ""}<p class="kwhy"><b>理由：</b>${esc(x.why)}</p>${x.more ? `<ul class="howlist">${x.more.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}${x.link ? `<a class="btn small ghost" href="${x.link.u}" target="_blank" rel="noopener">${esc(x.link.t)}</a>` : ""}</div>`).join("")}</details></section>`).join("")}${calmOld() ? field("前に書いた、自分が落ち着ける方法", ta("todo.mom-calm.memo", "", 2)) : ""}<p class="small muted">「すること」は、防災手帳のPDFにも載ります。</p></div>`;
function kotoChoice(it){
  const c = it.ch, p = "choice." + c.key;
  if (c.single){
    const cur = S.choice[c.key];
    const d = c.opts.find(o => o[0] === cur);
    return `${radios(p, c.opts.map(o => [o[0], o[1]]), {col:true, blk:true})}${d && d[2] ? `<div class="info">${esc(d[2])}</div>` : ""}`;
  }
  const cur = S.choice[c.key] || [];
  return `${sets(p, c.opts.map(o => [o[0], o[1]]), {col:true, blk:true})}${c.adv ? cur.filter(k => c.adv[k]).map(k => `<div class="info">${esc(c.adv[k])}</div>`).join("") : ""}`;
}
function docsUI(){
  const LL = [["elec","電力会社"],["gas","ガス会社"],["water","水道（市区町村の窓口）"],["net","通信・インターネット"]];
  return `<div class="stack">
    <b>ライフラインの連絡先</b>${LL.map(([k, n]) => `<div class="grid2">${field(n, tx(`docs.ll.${k}_n`, "会社名"))}${field("電話番号", tel(`docs.ll.${k}_t`))}</div>${field("お客様番号", tx(`docs.ll.${k}_c`, "検針票や請求書に書いてある番号"))}`).join("")}
    <b>地域の連絡先</b>${[["city","市区町村の防災の窓口","例：みどり市 防災課"],["town","町内会・自主防災組織","例：みどり町内会"],["fire","近くの消防署","例：みどり消防署"]].map(([k, n, ph]) => `<div class="grid2">${field(n, tx(`docs.ll.${k}_n`, ph))}${field("電話番号", tel(`docs.ll.${k}_t`))}</div>`).join("")}
    <b>保険</b><p class="tiny muted">証券番号は書かず、会社名と電話番号と、証券の置き場所だけを書きます。</p>
    ${[0, 1, 2].map(i => `<div class="sub">${field("保険の種類と会社名", tx(`docs.ins.${i}.n`, "例：火災保険 ○○損保"))}${field("電話番号", tel(`docs.ins.${i}.t`))}${field("証券の置き場所", tx(`docs.ins.${i}.p`))}</div>`).join("")}
    <b>本人確認書類</b>${field("置き場所", tx("docs.idp", "例：寝室のたんすの、上の引き出し"))}
    <b>その他の連絡先</b>${[0, 1, 2].map(i => `<div class="grid2">${field("名前（学校・病院・勤務先など）", tx(`docs.other.${i}.n`))}${field("電話番号", tel(`docs.other.${i}.t`))}</div>`).join("")}
    <b>準備できたこと</b>${sets("docs.chk", DOC_CHK.map((l, i) => ["c" + i, l]), {col:true, blk:true})}</div>`;
}
const DOC_CHK = ["証券・契約書の置き場所を決めた","本人確認書類の置き場所を決めた","通帳・印鑑の置き場所を決めた","家族の連絡先を紙に書いた","書類をまとめた袋やファイルを用意した"];

/* 追加の画面の区切り。3つの見出しの下に、［しるし, 名前, 説明, 項目］ */
function kotoCandGroups(){
  const all = kotoAllItems(true), com = all.filter(i => i.src !== "care" && i.src !== "work"), inp = i => i.src === "input" && !i.treat, rest = com.filter(i => !inp(i));
  const PH_T = ["揺れた時に、身を守る備え", "連絡・集合・避難の備え", "避難生活の備え", "生活を立て直す備え"], PH_D = ["地震直後", "", "", ""];
  return [
    ["みんなに必要な備え", [["d", "家族の約束・訓練・火災の備え", "普段から、やっておくコト", rest.filter(i => i.grp === "decide")]]
      .concat(PHASES.map(p => ["p" + p.id, PH_T[p.id], PH_D[p.id], rest.filter(i => i.grp !== "decide" && i.ph === p.id)]))],
    ["わが家に合わせた備え", CARES.map(([k, n]) => ["c" + k, n + "のための備え", "", all.filter(i => i.src === "care" && (i.cares || [])[0] === k)])
      .concat(S.places.map(p => ["w" + p.id, plName(p) + "で備えるコト", "", all.filter(i => i.src === "work" && i.wp === p.id)]))],
    ["アプリに入れておくこと", [["in", "わが家の情報の入力", "入れると、わが家に合った備えが出ます", com.filter(inp)]]]
  ].map(([t, gs]) => [t, gs.filter(g => g[3].length).map(g => [g[0], g[1], g[2], kotoSorted(g[3])])]).filter(x => x[1].length);
}
function kotoOther(){
  return `<p class="kadnote"><i class="pstar on">★</i> 先にやるコト</p>` + kotoCandGroups().flatMap(([, list]) => list).map(([gid, nm, , items]) => { const oid = "adk" + gid, op = !!S.ui.open[oid];
      return `<div class="obox kc-${/^[cw]/.test(gid) ? gid[0] : gid}"><button type="button" class="obtn" data-act="toggle" data-id="${esc(oid)}" aria-expanded="${op}"><b>${esc(nm)}</b><span>${items.length}個 ${op ? "▲" : "▼"}</span></button>${op ? items.map(i => { if (S.ui.open["k:" + i.id]) CPIN[i.id] = true; return kotoCard(i, true); }).join("") : ""}</div>`; }).join("")
    + foldBox("ckform", "ここにないコトを、自分で書く", `${field("何をするか", '<input type="text" id="ck-t" placeholder="例：町内会の防災委員に会う">')}
    ${field("理由（書かなくてもよい）", '<input type="text" id="ck-w" placeholder="なぜ必要か">')}
    ${field("いつの備えか", `<select id="ck-ph"><option value="d">普段から備えておくコト</option>${PHASES.map(p => `<option value="p${p.id}">${phName(p)}</option>`).join("")}${CARES.map(([k, n]) => `<option value="c:${k}">${n}のための備え</option>`).join("")}</select>`)}
    <button class="btn block" data-act="addCustomKoto">一覧に入れる</button>`);
}
/* 開いているコトは、「完了」にしても、閉じるまで今の一覧に残す（KPIN は、どちらで開いたか） */
let KPIN = {}, CPIN = {};   /* CPIN は、「追加する」の中で開いているコト。閉じるまで、そこに残す */
const cPinned = id => !!CPIN[id] && !!S.ui.open["k:" + id];
const kMoved = id => { const it0 = buildKoto().find(x => x.id === id), on = kSt(it0 || {id}) === 3; if (CPIN[id]){ delete CPIN[id]; const it = buildKoto().find(x => x.id === id); if (on || (it && kIn(it))) toast(on ? toView(true) : `「${W_TODO}」に入れました`); return; } if (KPIN[id] !== undefined && KPIN[id] !== on) toast(toView(on)); delete KPIN[id]; };
function kShow(it, done){
  const id = it.id, open = !!S.ui.open["k:" + id], v = (open && KPIN[id] !== undefined ? KPIN[id] : kSt(it) === 3) === done; if (v && open) KPIN[id] = done; return v;
}
function screenKoto(){
  const main = kotoDecide().concat(kotoByPhase().flatMap(x => x.items)), base = main.filter(i => KOTO_BASE.includes(i.id)), more = main.filter(i => !KOTO_BASE.includes(i.id));
  const gs = [["", base.concat(more)]].concat(kotoByCare().map(g => [g.name + "のための備え", g.items]), kotoWorkGroups().map(g => [g.name, g.items])), done = viewDone("koto"), ks = kotoStats();
  const body = gs.map(([t, l]) => { const v = l.filter(i => !cPinned(i.id) && kShow(i, done)), top = !t && !done;   /* 一番上の箱の題に、「はずす」と「追加」を置く。はずすのは、下の箱のコトも一緒 */
    return v.length || top ? `<div class="lsec kc">${t ? `<h3>${esc(t)}</h3>` : top ? `<h3><span>全部で${ks.n - ks.d - (cutting("koto") ? cutN() : 0)}個</span>${ks.n > ks.d ? cutHead("koto", "", "備えるコト") : ""}<button type="button" class="addb" data-act="toggle" data-id="k:+" aria-haspopup="dialog" aria-label="コトを追加">追加</button></h3>` : ""}${v.map(i => kotoCard(i)).join("")}</div>` : ""; }).join("");
  return pageSign("koto", "備えるコト") + msLine("koto") + viewPanel("koto", ks.n - ks.d - (cutting("koto") ? cutN() : 0), ks.d, body, cutEnd("koto"))
    + foldBox("memok", "見直す時期のメモ", field("日付や見直すきっかけを、自由に書く", ta("review.note", "例：防災の日（9月1日）に全部見直す。子どもが小学校に上がった時。離乳食に変わった時。家族が増えた時。引っ越した時。", 2)));
}

/* 食料のカロリー（備蓄） */
function kcalPanel(){
  const days = Number(S.days) || 3;
  const all = S.family.map((f, i) => { const e = eatsOf(f), mo = e.length > 0 && e.every(k => k === "milk"), ml1 = Number(f.mlOnce) || 0, mlN = Number(f.mlTimes) || 0;
    const k0 = Number(f.kcal) || 0, est = !mo && !k0 && !INF0.includes(f.age);   /* まだ入れていない人は、災害の時の参照量（16d-need.js の KCAL_DIS） */
    return {id:f.id, est, in:mo ? ml1 && mlN : k0, n:famName(f, i), k:mo ? 0 : k0 || (est ? KCAL_DIS[0] : 0), k2:mo ? 0 : k0 || (est ? KCAL_DIS[1] : 0), e, have:0, mo, milk:e.includes("milk"), mlNeed:ml1 * mlN * days, mlHave:0}; });
  const mem = all.filter(x => x.k > 0), anyMilk = all.some(x => x.milk);
  const need = mem.reduce((a, x) => a + x.k, 0) * days;
  let have = 0, lost = 0, over = 0, overMl = 0; const lostNames = [], lostMilk = [];
  all.forEach(x => { x.cap = x.k > 0 ? x.k * days : Infinity; x.mcap = x.mlNeed > 0 ? x.mlNeed : Infinity; });
  /* 等分して配る。1人の必要量までで止め、余りは、ほかの人に回す */
  const spread = (who, rest, hk, ck) => { let open = who.slice();
    while (rest > 0.5 && open.length){ const share = rest / open.length; let used = 0;
      open.forEach(w => { const give = Math.min(share, Math.max(w[ck] - w[hk], 0)); w[hk] += give; used += give; });
      rest -= used; open = open.filter(w => w[ck] - w[hk] > 0.5); if (used < 0.5) break; }
    return rest > 0.5 ? rest : 0; };
  /* 食べる人が決まっている品物を先に、その他の食べ物を後に配る */
  const frows = monoRows().filter(r => r.pl === "s" && r.cat === "food" && careOfRow(r) !== "pet" && !isMilk(r.m.id)).sort((a, b) => (eatersKeys(b.m.id) === EATERS[b.m.id] ? 1 : 0) - (eatersKeys(a.m.id) === EATERS[a.m.id] ? 1 : 0));
  frows.forEach(r => {
    const keys = eatersKeys(r.m.id), who = all.filter(x => x.e.some(e => keys.includes(e)));
    okLots(r).forEach(it => { const t = (Number(it.kcal) || 0) * (Number(it.q) || 1); if (t <= 0) return; have += t;
      if (!who.length){ lost += t; if (!lostNames.includes(r.name)) lostNames.push(r.name); return; }
      over += spread(who, t, "have", "cap"); });
  });
  /* ミルクは、mlで数える（1つで何ml分 × 数量） */
  monoRows().filter(r => r.pl === "s" && isMilk(r.m.id)).forEach(r => {
    const who = all.filter(x => x.milk);
    okLots(r).forEach(it => { const t = (Number(it.ml) || 0) * (Number(it.q) || 1); if (t <= 0) return;
      if (!who.length){ if (!lostMilk.includes(r.name)) lostMilk.push(r.name); return; }
      overMl += spread(who, t, "mlHave", "mcap"); });
  });
  const f = n => Math.round(n).toLocaleString("ja-JP");
  if (!mem.length && !anyMilk) return `<div class="info"><b>食料のカロリー</b><br>「わが家のデータ」の家族に、1日に必要なカロリーを入れると、ここに、${days}日分の必要なカロリーが出ます。</div>`;
  const left = (a, b) => Math.max(1, Math.round(a) - Math.round(b)).toLocaleString("ja-JP");   /* 画面に出ている2つの数字の差と、ぴったり合わせる */
  const cell = (a, b, c) => `<div class="kcc ${c || ""}"><span>${a}</span><b>${b}</b></div>`;
  const nums = (t, need, nd, hv, u) => `<div class="kc3">${cell(t, need + u, need.includes("〜") ? "rg" : "")}${cell("今ある分", f(hv) + u)}${hv >= nd ? cell("足りています", "✓", "ok") : cell("あと", left(nd, hv) + u, "lk")}</div>`;
  /* 1人分は、名前と「変更」、食事と1日の量、「必要・今ある分・あと」（2026-12-31に本人が、行をつめると決めた） */
  const line = x => { const day = [], parts = [], two = x.milk && !x.mo;
    if (!x.mo){ day.push(x.k ? `<b>1日 ${f(x.k)}${x.k2 > x.k ? "〜" + f(x.k2) : "kcal"}</b>${x.est ? "（目安）" : ""}` : `<b class="lk">1日のカロリーがまだです</b>`); if (x.k) parts.push(nums("必要", f(x.k * days) + (x.k2 > x.k ? "〜" + f(x.k2 * days) : ""), x.k * days, x.have, "")); }
    if (x.milk){ day.push(x.mlNeed ? `<b>${two ? "ミルク " : ""}1日 ${f(x.mlNeed / days)}ml</b>` : `<b class="lk">ミルクの量がまだです</b>`); if (x.mlNeed) parts.push(nums(two ? "ミルク" : "必要", f(x.mlNeed), x.mlNeed, x.mlHave, "<small>ml</small>")); }
    return `<div class="kcp"><div class="kch"><b>${esc(x.n)}</b><button type="button" class="kcin" data-act="kcalData" data-id="${x.id}" aria-label="${esc(x.n)}のカロリーと食事を変更">変更</button></div><div class="kcd"><span>${esc(x.e.map(eatsName).join("・"))}</span>${day.map(d => `<span>${d}</span>`).join("")}</div>${parts.join("")}</div>`; };
  return `<div class="info stack kcalbox"><b>1人ずつ（${days}日分。単位 kcal）</b>
    <div class="kcpl">${all.map(line).join("")}</div>
    ${over ? `<p class="tiny muted">食べる人の必要量をこえた分が${f(over)}kcalあります（人ごとの「備え」には、数えていません）。</p>` : ""}${overMl ? `<p class="tiny muted">ミルクの必要量をこえた分が${f(overMl)}mlあります（「備え」には、数えていません）。</p>` : ""}${lost ? `<p class="tiny short">食べる人がいない品物があります（${f(lost)}kcal）：${lostNames.map(esc).join("、")}。「わが家のデータ」で食べるものを選んでください。</p>` : ""}${lostMilk.length ? `<p class="tiny short">ミルクを飲む人がいません。「わが家のデータ」の「食べるもの」で、「母乳・ミルク」を選んでください。</p>` : ""}
    <p class="small">${ex("計算のしかた", "1日の量は、「わが家のデータ」に入れた人は、その数字です。\nまだの人は、1日1,800〜2,200kcalで計算します（厚生労働省の、避難所での目安。1歳以上）。\n離乳食の赤ちゃんは、入れるまで数えません。\n品物のカロリーは、食べる人で等分して配ります。\n1人の必要量までで止めて、余りは、ほかの人に回します。\n品物のカロリーは、「1つのカロリー」×数量です（食品の袋の裏の表示を見て入れます）。\nミルクは、「1回の量×1日の回数×日数」で必要なmlを出します。\n備えは、品物の「1つで何ml分」×数量です（缶や箱の表示を見て入れます）。\nミルクは、カロリーには数えません。")}</p></div>`;
}

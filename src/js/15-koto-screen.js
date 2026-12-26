/* ===== 3 備えるコト ===== */
/* 自分で追加した項目の理由：書いてある時だけ見せる。書きたい時は、ボタンを押すと欄が出る */
function ownWhy(it){
  const i = S.customKoto.findIndex(c => c.id === it.id);
  if (S.ui.kwhy === it.id) return field("理由（書かなくてもよい）", ta(`customKoto.${i}.why`, "例：近所の人と、助け合えるようにするため", 2)) + `<button type="button" class="btn small ghost" data-act="ownWhy" data-id="">理由の欄を閉じる</button>`;
  const why = (it.why || "").trim();
  return (why ? `<p class="kwhy"><b>理由：</b>${nl(why)}</p>` : "") + `<button type="button" class="btn small ghost" data-act="ownWhy" data-id="${esc(it.id)}">${why ? "理由を直す" : "＋ 理由を書く"}</button>`;
}
function kotoCard(it){
  const id = it.id, key = "k:" + id, open = !!S.ui.open[key], st = kSt(it), pri = kPri(it), t = S.todo[id] || {};
  const cares = (it.grp === "decide" ? `<span class="chip st phchip kc-d">普段から</span>` : PHASES[it.ph] ? `<span class="chip st phchip kc-p${it.ph}">${PHASES[it.ph].n}</span>` : "") + ((it.src === "care" || it.src === "work") ? "" : (it.cares || []).map(c => `<span class="chip tag">${CARE_TAG[c]}</span>`).join(""));
  let body = "";
  if (open){
    if (it.custom) body += ownWhy(it);
    else if (it.why) body += `<p class="kwhy"><b>理由：</b>${esc(it.why)}</p>`;
    const li = x => `<li>${nl(x)}</li>`, fl = it.know ? it.how : it.facts;
    if (fl && fl.length) body += `<div><b>知っておくこと</b><ul class="howlist">${fl.map(li).join("")}</ul></div>`;
    if (!it.know && it.how && it.how.length) body += `<div><b>何をするか</b><ol class="howlist">${it.how.map(li).join("")}</ol></div>`;
    body += wasDone(it);
    if (it.small) body += `<p class="small muted">${esc(it.small)}</p>`;
    if (it.ui === "read") body += readBlock();
    (it.links || []).forEach(l => body += `<a class="btn small ghost" href="${l.u}" target="_blank" rel="noopener">${esc(l.t)}</a>`);
    (it.jump || []).forEach(([k, l]) => body += `<button type="button" class="btn small ghost" data-act="kotoJump" data-id="${k}">${esc(l)}</button>`);
    if (it.warn) body += `<div class="note">${esc(it.warn)}</div>`;
    if (it.ui === "choice") body += kotoChoice(it);
    if (it.ui === "rvtext") body += bagNearest(it.pl || "b", it.id);
    if (it.id === "bag") body += field("非常持ち出し袋の置き場所", tx("stash.bag", "例：玄関の靴箱の上"));
    if (it.ui === "docs") body += `<button type="button" class="btn ghost block" data-act="toggle" data-id="docs" aria-expanded="${!!S.ui.open.docs}">${S.ui.open.docs ? "▲ 連絡先と書類の欄を閉じる" : "連絡先と、書類の置き場所を書く"}</button>` + (S.ui.open.docs ? docsUI() : "");
    if (it.ui === "rooms") body += roomsBlock();
    if (it.ui === "hosp") body += hospBlock();
    if (it.ui === "wstock") body += wstockBlock(it.wp);
    if (it.ui === "wstay") { const wi = S.places.findIndex(x => x.id === it.wp); const WF = {handover:["預け先の連絡と引き渡しの方法（分かったこと）", "例：連絡は、園のアプリで届く。迎えに行く人は、家族で先に決めておく"], srule:["学校の災害時のルール（分かったこと）", "例：引き渡しの方法と、連絡の方法は、学校のお便りに書いてある。登下校中の決まりは、先生に聞く"], rule:["会社の災害時のルール（分かったこと）", "例：地震の時は、会社で待機する。安否は、アプリで報告する"]}[it.wf]; if (wi >= 0 && WF) body += field(WF[0], ta(`places.${wi}.${it.wf}`, WF[1], 3)); if (wi >= 0 && it.wf2) body += field("会社の備蓄（分かったこと）", ta(`places.${wi}.${it.wf2}`, "例：水と食料は、3日分。2階の倉庫にある。毛布はない", 3)); }
    if (it.ui === "sheet") { const x = S.family.find(f => f.id === it.sheetWho); if (x) body += (() => { const g = gStat(x), ok = g.n === g.t; return `<button class="btn ghost block shbtn${ok ? " ok" : ""}" data-act="goSheet" data-id="${x.id}"><span>シートを作る画面へ</span><span class="shprog"><i><u style="width:${Math.round(g.n / g.t * 100)}%"></u></i><b>入力 ${g.n}／${g.t}</b></span><small>${ok ? "✓ そろっています" : "未入力：" + esc(g.miss.join("、"))}</small></button>`; })(); }
    if (it.ui === "gowith") body += goBlock() + oldDone(GO_OLD);
    if (it.ui === "rosterold") body += oldDone(ROSTER_OLD);
    if (it.ui === "epi") { const ppl = S.family.filter(x => (x.allergy || "").trim() || epiOf(x).has); const lst = ppl.length ? ppl : S.family; body += lst.length ? lst.map(x => `<button class="btn ghost block" data-act="goto" data-tab="data" data-anchor="g-ga${x.id}">${esc(famName(x, S.family.indexOf(x)))}さんのエピペン：${esc(epiLine(x))}（アレルギーの欄で入力）</button>`).join("") : `<p class="small">先に「家族」を入れると、ここから入力できます。</p>`; }
    if (it.ui === "alarm") body += hasSeg("alarm") + `<p class="tiny">取り付ける場所：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/" target="_blank" rel="noopener">消防庁「住宅用火災警報器Q＆A」</a><br>取り付け方：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/materials/pdf/21_kasaikeihou_manual.pdf" target="_blank" rel="noopener">消防庁のサイトにある「住宅用火災警報器の適正な設置と維持管理マニュアル」（平成25年の資料。6〜7ページ）</a></p>` + field("取り付けた年月", `<input type="month" data-p="alarm.since" value="${esc((S.alarm && S.alarm.since) || "")}">`) + (alarmDue() ? `<p class="small">交換の目安：${alarmDue()}（取り付けから10年）</p>` : "");
    if (it.ui === "breaker") body += hasSeg("breaker") + field("取り付けた日付（タップして、日付を選ぶ）", `<input type="date" data-p="breaker.since" value="${/^\d{4}-\d{2}-\d{2}$/.test((S.breaker && S.breaker.since) || "") ? esc(S.breaker.since) : ""}" min="1990-01-01" max="${new Date().toISOString().slice(0,10)}">`);
    if (it.ui === "fext") body += hasSeg("fext") + field("設置した年月日（タップして、日付を選ぶ）", `<input type="date" data-p="fext.since" value="${/^\d{4}-\d{2}-\d{2}$/.test((S.fext && S.fext.since) || "") ? esc(S.fext.since) : ""}" min="1990-01-01" max="${new Date().toISOString().slice(0,10)}">`) + field("使用期限（本体に書いてある年月）", `<input type="month" data-p="fext.exp" value="${esc((S.fext && S.fext.exp) || "")}">`);
    if (it.ui === "acard") body += acardBlock();
    if (it.ui === "helpcard") body += helpBlock();
    if (it.ui === "route") body += routeBlock() + oldDone(ROUTE_OLD);
    if (it.ui === "medplan") body += planBlock() + oldDone(PLAN_OLD);
    if (it.ui === "msgtel") body += msgBlock();
    if (it.ui === "worst") body += oldTalk() + worstBlock();
    if (it.ui === "meet") body += meetBlock() + oldDone([["k171alt","電話やスマホが使えない時の連絡方法を決める"]]);
    if (it.ui === "evac") body += evacBlock();
    if (it.ui === "shnote") body += field("避難所について、分かったこと", ta("shelterNote", "例：向かう避難所は〇〇小学校。体育館に毛布の備蓄があると聞いた", 4));
    if (it.ui === "alarmchk") body += `<p class="tiny">点検の方法：<a href="https://www.fdma.go.jp/relocation/html/life/yobou_contents/qa/" target="_blank" rel="noopener">消防庁「住宅用火災警報器Q＆A」</a></p>` + (alarmDue() ? `<p class="small">交換の目安：${alarmDue()}（取り付けから10年）</p>` : `<p class="small">「住宅用火災警報器を取り付ける」に、取り付けた年月を書くと、交換の目安が出ます。</p>`);
    if (it.ui === "kaeri") body += field("話し合った内容", ta("kaeriNote", "例：駅から歩いて帰る道を家族で決める", 3));
    if (it.ui === "ask") body += `<p class="asktext" id="asktext">${esc(askText())}</p><button type="button" class="btn block" data-act="askCopy">まとめてコピー</button><button type="button" class="btn ghost block" data-act="goto" data-tab="home" data-anchor="sec-line"><span><span class="nb">防災Sowingの</span><span class="nb">公式LINEへ</span></span></button><button type="button" class="linkbtn asklink" data-act="goto" data-tab="data">答えが分かったので、入れる</button>`;
    if (it.consult) body += consultBox();
    if (it.treat) body += field("どのように対策をするか、どのように対策したか", ta(`todo.${id}.treat`, "例：本棚を、L字金具で壁に固定する（した）", 3));
    body += noteBlock(it);
    if (it.ui === "evac") body += evacMore() + oldDone([["alt","避難所以外の避難先を考える"],["zai","在宅避難できるかどうかの判断基準を確認しておく"]]);
    if (it.gos) body += it.gos.map(g => `<button type="button" class="btn small" data-act="goto" data-tab="${g.tab}" data-anchor="${g.anchor}">${esc(g.label)}</button>`).join("");
    if (it.memo) body += field("メモ", ta(`todo.${id}.memo`, "短く書く", 2));
    if (it.go) body += `<button class="btn small" data-act="goto" data-tab="${it.go.tab}" data-anchor="${it.go.anchor || ""}" ${it.go.mtab ? `data-mtab="${it.go.mtab}"` : ""}>${esc(it.go.label)}</button>`;
    if (it.id === "ask-all") body += `<div class="rvrow"><div class="field"></div><button class="btn ghost closek" data-act="closeK" data-id="${key}" data-card="kc-${esc(id)}">▲ 閉じる</button></div>`;
    else body += (it.ui === "read" || it.ui === "readall" ? (w => `<button type="button" class="btn block${st === 3 ? " ghost" : ""}" data-act="readDone" data-id="${esc(id)}" aria-pressed="${st === 3}">${st === 3 ? `✓ ${w}（押すと、もどせます）` : w}</button>`)(it.ui === "read" ? "家族で読んだ" : "家族みんなで読んだ") : `<div class="field"><span class="lbl">進み具合</span>${segRadios(`todo.${id}.st`, t.st === undefined || t.st === null || t.st === "" ? (st || "none") : st, ST.map((s, i) => [i, s, "s" + i]), "sst")}</div>`) + `
      <div class="rvrow"><div class="field">${kRvOwn(it) && it.ui !== "rvtext" ? `<span class="lbl">見直す時期（日付や、見直すきっかけを書く）</span>${tx(`todo.${id}.rvt`, "例：防災の日（9月1日）、期限の1か月前")}` : ""}</div>${it.custom ? "" : `<button class="linkbtn bad" data-act="hideK" data-id="${esc(id)}">一覧からはずす</button>`}<button class="btn ghost closek" data-act="closeK" data-id="${key}" data-card="kc-${esc(id)}">▲ 閉じる</button></div>`;
    if (it.custom) body += `<button class="linkbtn bad" data-act="delCustomKoto" data-id="${id}">この項目を削除</button>`;
  }
  return `<div class="kcard ${st === 3 ? "done" : ""}" id="kc-${esc(id)}">
    <button class="khead" data-act="toggle" data-id="${key}" aria-expanded="${open}">
      <span class="grow"><span class="ktitle">${esc(it.t)}</span>
        <span class="kchips">${pri === "h" ? '<span class="chip kstar" title="まず備えること">★</span>' : ""}${it.ui === "ask" ? '<span class="chip askfin">答え待ち</span>' : `<span class="chip stc s${st}">${ST[st]}</span>`}${cares}${it.src === "input" ? '<span class="chip tag">入力から追加</span>' : ""}</span></span>
      <span aria-hidden="true">${open ? "▲" : "▼"}</span></button>
    ${body ? `<div class="kbody">${body}</div>` : ""}</div>`;
}
/* 読んでおくコト：人ごとに「すること」だけを見せる。理由とくわしい説明は、押すと出る */
const readBlock = () => `<div class="rdlist">${readGroups().map(g => `<section class="rdbox"><h4>${esc(g.who)}${g.names ? `<small>（${esc(g.names)}）</small>` : ""}</h4><ul class="howlist rds">${g.rows.map(x => x.s.map(l => `<li>${esc(l)}</li>`).join("")).join("")}</ul>${g.rows.some(readWas) ? `<p class="small">✓ 前に「完了」にした物があります</p>` : ""}<details class="howto"><summary>理由とくわしい説明</summary>${g.rows.map(x => `<div class="rdrow">${g.rows.length > 1 ? `<p class="rdt">${esc(x.s.join("。"))}</p>` : ""}<p class="kwhy"><b>理由：</b>${esc(x.why)}</p>${x.more ? `<ul class="howlist">${x.more.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}${[].concat(x.link || []).map(l => `<a class="btn small ghost" href="${l.u}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join("")}</div>`).join("")}</details></section>`).join("")}${calmOld() ? field("前に書いた、自分が落ち着ける方法", ta("todo.mom-calm.memo", "", 2)) : ""}<p class="small muted">「すること」は、防災手帳のPDFにも載ります。</p></div>`;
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
const kDomId = id => "ak-" + String(id).replace(/[^\w-]/g, "_");
function kotoAddRow(it){
  return `<div class="adrow" id="${kDomId(it.id)}"><span class="adn">${kPri(it) === "h" ? '<i class="pstar on">★</i>' : ""}${esc(it.t)}</span>
    <button class="adbtn" data-act="addKoto" data-id="${esc(it.id)}" aria-label="${esc(it.t)}を追加">＋ 追加</button>${it.why ? `<div class="adwhy"><b>理由</b>${esc(it.why)}</div>` : ""}</div>`;
}
function screenKotoAdd(){
  const gs = kotoCandGroups();
  let h = `<div class="adtop"><button class="btn ghost adback" data-act="kotoAddClose">← 一覧にもどる</button></div>`
    + pageHead("コトを追加する", "わが家の一覧に足すコトを選びます。種類を押すと開きます。");
  if (!gs.length) h += `<section class="card stack"><p class="lead">候補のコトは、すべて一覧に入っています。</p></section>`;
  else h += `<p class="kadnote"><i class="pstar on">★</i> は、先にやっておいてほしいコトです。</p>`;
  gs.forEach(([ttl, list]) => { h += `<h2 class="kadh">${ttl}</h2>`;
    list.forEach(([gid, nm, desc, items]) => { const oid = "adk" + gid, op = !!S.ui.open[oid], ns = items.filter(i => kPri(i) === "h").length;
      h += `<div class="pbox adbox kadbox kc-${/^[cw]/.test(gid) ? gid[0] : gid}${op ? " on" : ""}"><button class="cat-h adtgl" data-act="toggle" data-id="${esc(oid)}" aria-expanded="${op}"><h3><span class="arw${op ? " on" : ""}">▶</span>${esc(nm)}${desc ? `<small>${desc}</small>` : ""}</h3><span class="kadn">${items.length}件${ns ? `<small><i class="pstar on">★</i>${ns}</small>` : ""}</span></button>${op ? items.map(kotoAddRow).join("") : ""}</div>`; }); });
  h += `<section class="card stack"><h2 class="band">リストにないコトを自分で書いて追加</h2>
    ${field("何をするか", '<input type="text" id="ck-t" placeholder="例：町内会の防災委員に会う">')}
    ${field("理由（書かなくてもよい）", '<input type="text" id="ck-w" placeholder="なぜ必要か">')}
    ${field("いつの備えか", `<select id="ck-ph"><option value="d">普段から備えておくコト</option>${PHASES.map(p => `<option value="p${p.id}">${phName(p)}</option>`).join("")}${CARES.map(([k, n]) => `<option value="c:${k}">${n}のための備え</option>`).join("")}</select>`)}
    <button class="btn block" data-act="addCustomKoto">追加する</button></section>
    <div class="adfoot"><button class="btn block" data-act="kotoAddClose">一覧にもどる</button></div>`;
  return h;
}
function screenKoto(){
  if (S.ui.kadd) return screenKotoAdd();
  const ks = kotoStats(), main = kotoDecide().concat(kotoByPhase().flatMap(x => x.items)), cand = kotoAllItems(true).length;
  const addBtn = `<button class="btn block addbig" data-act="kotoAdd">＋ コトを追加する</button>`;
  const base = main.filter(i => KOTO_BASE.includes(i.id)), more = main.filter(i => !KOTO_BASE.includes(i.id));
  let h = pageHead("備えるコト", "わが家でやっておくコトの一覧です。まずは、ここにあるものから始めましょう。") + `<section class="card stack">
    ${meter("完了した数", ks.d, ks.n)}
    ${addBtn}<p class="small muted" style="margin:0 4px">${cand ? `できそうになったら、ここから足していきます（候補 ${cand}個）。` : "候補のコトは、すべて一覧に入っています。"}</p></section>`;
  h += base.concat(more).map(kotoCard).join("");
  kotoByCare().forEach(g => { h += `<div class="care-h">${g.name}のための備え</div>` + g.items.map(kotoCard).join(""); });
  kotoWorkGroups().forEach(g => { h += `<div class="care-h">${esc(g.name)}</div>` + g.items.map(kotoCard).join(""); });
  if (!ks.n) h += `<section class="card stack"><p class="lead">まだ、ありません。「＋ コトを追加する」から選びます。</p></section>`;
  if (ks.n > 5) h += addBtn;
  h += `<section class="card stack"><div class="stack reviewbox"><b>見直す時期（まとめて書く）</b>
      ${field("日付や見直すきっかけを、自由に書く", ta("review.note", "例：防災の日（9月1日）に全部見直す。子どもが小学校に上がった時。離乳食に変わった時。家族が増えた時。引っ越した時。", 2))}
      <p class="small">賞味期限などがある物（持ち出し袋・食品と薬の備蓄・火災警報器・消火器具・エピペン）は、その項目の中で別に決めます。</p></div></section>`;
  return h;
}

/* 食料のカロリー（備蓄） */
function kcalPanel(){
  const days = Number(S.days) || 3;
  const all = S.family.map((f, i) => { const e = eatsOf(f), mo = e.length > 0 && e.every(k => k === "milk"), ml1 = Number(f.mlOnce) || 0, mlN = Number(f.mlTimes) || 0;
    return {n:famName(f, i), k:mo ? 0 : (Number(f.kcal) || 0), e, have:0, mo, milk:e.includes("milk"), mlNeed:ml1 * mlN * days, mlHave:0}; });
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
  const frows = monoRows().filter(r => r.pl === "s" && r.cat === "food" && careOfRow(r) !== "pet" && r.m.id !== "milk").sort((a, b) => (eatersKeys(b.m.id) === EATERS[b.m.id] ? 1 : 0) - (eatersKeys(a.m.id) === EATERS[a.m.id] ? 1 : 0));
  frows.forEach(r => {
    const keys = eatersKeys(r.m.id), who = all.filter(x => x.e.some(e => keys.includes(e)));
    rowItems(r).forEach(it => { const t = (Number(it.kcal) || 0) * (Number(it.q) || 1); if (t <= 0) return; have += t;
      if (!who.length){ lost += t; if (!lostNames.includes(r.name)) lostNames.push(r.name); return; }
      over += spread(who, t, "have", "cap"); });
  });
  /* ミルクは、mlで数える（1つで何ml分 × 数量） */
  monoRows().filter(r => r.pl === "s" && r.m.id === "milk").forEach(r => {
    const who = all.filter(x => x.milk);
    rowItems(r).forEach(it => { const t = (Number(it.ml) || 0) * (Number(it.q) || 1); if (t <= 0) return;
      if (!who.length){ if (!lostMilk.includes(r.name)) lostMilk.push(r.name); return; }
      overMl += spread(who, t, "mlHave", "mcap"); });
  });
  const f = n => Math.round(n).toLocaleString("ja-JP");
  if (!mem.length && !anyMilk) return `<div class="info"><b>食料のカロリー</b><br>「わが家のデータ」の家族に、1日に必要なカロリーを入れると、ここに、${days}日分の必要なカロリーが出ます。</div>`;
  const line = x => { const parts = []; let lack = false;
    if (x.milk){ const ok = x.mlHave >= x.mlNeed; if (x.mlNeed && !ok) lack = true;
      parts.push(x.mlNeed ? `<div class="kcn"><span>ミルク 必要 ${f(x.mlNeed)}ml</span><span>備え ${f(x.mlHave)}ml</span><span class="kcr ${ok ? "" : "lk"}">${ok ? "足りています" : "あと " + f(x.mlNeed - x.mlHave) + "ml"}</span></div>` : `<div class="kcn"><span class="kcr">ミルクの1回の量と回数を入れてください</span></div>`); }
    if (!x.mo){ const nd = x.k * days, ok = x.have >= nd; if (x.k && !ok) lack = true;
      parts.push(`<div class="kcn"><span>${x.milk ? "ミルク以外 " : ""}必要 ${x.k ? f(nd) : "—"}</span><span>備え ${f(x.have)}</span><span class="kcr ${x.k && !ok ? "lk" : ""}">${!x.k ? "必要なカロリーを入れてください" : ok ? "足りています" : "あと " + f(nd - x.have)}</span></div>`); }
    return `<div class="kcp ${lack ? "lack" : ""}"><div><b>${esc(x.n)}</b> <span class="tiny muted">${esc(x.e.map(eatsName).join("・"))}</span></div>${parts.join("")}</div>`; };
  return `<div class="info stack kcalbox"><b>食料のカロリー（${days}日分。単位 kcal）${anyMilk ? "とミルク（ml）" : ""}</b>
    <div class="kcpl">${all.map(line).join("")}${mem.length ? `<div class="kcp all"><div><b>家族全員（カロリー）</b></div><div class="kcn"><span>必要 ${f(need)}</span><span>備え ${f(have)}</span><span class="kcr">${have >= need ? "足りています" : "あと " + f(need - have)}</span></div></div>` : ""}</div>
    ${over ? `<p class="tiny muted">食べる人の必要量をこえた分が${f(over)}kcalあります（人ごとの「備え」には、数えていません）。</p>` : ""}${overMl ? `<p class="tiny muted">ミルクの必要量をこえた分が${f(overMl)}mlあります（「備え」には、数えていません）。</p>` : ""}${lost ? `<p class="tiny short">食べる人がいない品物があります（${f(lost)}kcal）：${lostNames.map(esc).join("、")}。「わが家のデータ」で食べるものを選んでください。</p>` : ""}${lostMilk.length ? `<p class="tiny short">ミルクを飲む人がいません。「わが家のデータ」の「食べるもの」で、「母乳・ミルク」を選んでください。</p>` : ""}
    <p class="tiny muted">品物のカロリーは、食べる人で等分して配ります。1人の必要量までで止めて、余りは、ほかの人に回します。品物のカロリーは、「1つのカロリー」×数量です（食品の袋の裏の表示を見て入れます）。ミルクは、「1回の量×1日の回数×日数」で必要なmlを出します。備えは、品物の「1つで何ml分」×数量です（缶や箱の表示を見て入れます）。ミルクは、カロリーには数えません。</p></div>`;
}

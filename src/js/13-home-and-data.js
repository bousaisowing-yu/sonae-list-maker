/* ===== 1 わが家のデータ ===== */
/* ===== ホームの「かんたん入力」と「かんたん一覧」 ===== */

/* ===== 防災の種（備えた割合で育つ） ===== */
const SEED_ST = [
  {n:"種", at:0, msg:"種をまきました"},
  {n:"種がふくらむ", at:3, msg:"種が水をすって、ふくらみました"},
  {n:"根が出る", at:6, msg:"根が出ました"},
  {n:"発芽", at:10, msg:"芽が出ました"},
  {n:"芽がのびる", at:15, msg:"芽がのびました"},
  {n:"双葉", at:20, msg:"双葉がひらきました"},
  {n:"本葉", at:26, msg:"本葉が出ました"},
  {n:"本葉がふえる", at:33, msg:"本葉がふえました"},
  {n:"苗", at:40, msg:"苗に育ちました"},
  {n:"若木", at:50, msg:"若木に育ちました"},
  {n:"木", at:60, msg:"木に育ちました"},
  {n:"大きな木", at:70, msg:"大きな木に育ちました"},
  {n:"つぼみ", at:80, msg:"つぼみがつきました"},
  {n:"花", at:90, msg:"花が咲きました"},
  {n:"満開", at:100, msg:"満開になりました"}];
function seedNow(){
  if (!S.family.length) return null;
  const k = kotoStats(), m = monoStats(); const n = k.n + m.n, d = k.d + m.d;
  const full = n > 0 && d >= n;
  const p = full ? 100 : (n ? Math.min(99, Math.floor(d * 100 / n)) : 0); let st = 0;
  SEED_ST.forEach((x, i) => { if (p >= x.at) st = i; });
  const nx = SEED_ST[st + 1]; const need = nx ? Math.max(1, Math.ceil(nx.at * n / 100) - d) : 0;
  return {n, d, p, st, nx, need, full};
}
const SEED_ART = ["data:image/webp;base64,{{img:seed/01.webp}}",
  "data:image/webp;base64,{{img:seed/02.webp}}",
  "data:image/webp;base64,{{img:seed/03.webp}}",
  "data:image/webp;base64,{{img:seed/04.webp}}",
  "data:image/webp;base64,{{img:seed/05.webp}}",
  "data:image/webp;base64,{{img:seed/06.webp}}",
  "data:image/webp;base64,{{img:seed/07.webp}}",
  "data:image/webp;base64,{{img:seed/08.webp}}",
  "data:image/webp;base64,{{img:seed/09.webp}}",
  "data:image/webp;base64,{{img:seed/10.webp}}",
  "data:image/webp;base64,{{img:seed/11.webp}}",
  "data:image/webp;base64,{{img:seed/12.webp}}",
  "data:image/webp;base64,{{img:seed/13.webp}}",
  "data:image/webp;base64,{{img:seed/14.webp}}",
  "data:image/webp;base64,{{img:seed/15.webp}}"];
function seedImg(st){ return `<img class="sdart" src="${SEED_ART[st]}" width="1132" height="742" alt="${esc(SEED_ST[st].n)}の絵">`; }
function seedCard(){
  const z = seedNow(); if (!z) return "";
  const cur = SEED_ST[z.st];
  const marks = SEED_ST.map((x, i) => `<span class="sdmk ${i <= z.st ? "on" : ""}" style="left:${x.at}%"></span>`).join("");
  const next = z.full ? "すべて備えました。満開です！ 時々、期限や中身を見直しましょう。" : `あと <b>${z.need}個</b> 備えると、「${z.nx.n}」に育ちます。`;
  return `<section class="card seedcard ${S.ui.seedUp ? "grow" : ""}" style="flex-direction:column;align-items:stretch;gap:6px"><div class="seedimg">${seedImg(z.st)}</div>
    <div class="seedtx"><div class="seedst">${esc(cur.n)}<small>${z.p}%</small></div><div class="small muted" style="text-align:center">わが家の防災の種　${z.st + 1} / ${SEED_ST.length} 段階</div>
    <div class="sdbar"><i style="width:${z.p}%"></i>${marks}</div>
    <p class="small">${next}</p>
    <div class="seedcnt"><button class="w" data-act="tab" data-tab="koto">備えるコト <b>${kotoStats().d}</b> / ${kotoStats().n}個</button>${[["d","普段持ち歩く"],["b","持ち出し袋"],["s","備蓄"]].map(([pl, nm]) => { const m = monoStats(pl); return `<button data-act="gotolist" data-tab="mono" data-mtab="${pl}"><i>備えるモノ</i>${nm}<br><b>${m.d}</b> / ${m.n}個</button>`; }).join("")}</div></div></section>`;
}
/* 段階が上がった時だけ、お知らせを出す */
function seedCheck(){
  try{ const z = seedNow(); if (!z) return; const st = z.st;
    if (S.seedTop === undefined){ S.seedTop = st; return; }
    if (st > S.seedTop){ S.ui.growPop = {a:S.seedTop, b:st}; S.seedTop = st; S.ui.seedUp = 1; save(); }
    else if (st < S.seedTop) S.seedTop = st;
  }catch(e){}
}
function quickPanel(){
  const days = Number(S.days) || 3, n = S.family.length;
  const cnt = k => S.family.filter(f => f.age === k).length;
  const open = S.ui.qopen === undefined ? n > 0 : !!S.ui.qopen;
  let h = (S.ui.wizJust ? `<section class="wzdone"><h2>わが家の備えリストが、できました</h2>
    <p class="small">家族${n}人${S.pets.length ? "・ペット" + S.pets.length + "匹" : ""}${S.housing ? "・" + esc(HOUSING_L[S.housing] || "") + (wzMansion() && S.housingFloor ? "（" + S.housingFloor + "階）" : "") : ""}に合わせた、「まず備えるコト」と「まず備えるモノ」です。下のボタンから見てください。</p>
    <p class="small">名前・持病・配慮などを「家のデータ」にくわしく入れると、その人に合った備えが、リストに増えます。</p>
    <button class="linkbtn" data-act="wzJustOff">この案内を閉じる</button></section>` : "") + `<section class="card stack startbox"><button class="btn block big" data-act="wzRedo">最初の質問に、もう一度答える</button><p class="tiny muted" style="margin:-4px 4px 4px">家族の人数・助けや配慮・ペット・住まい・普段よく過ごす場所が変わったときに使います。</p></section><section class="card stack startbox"><h2 class="wzq" style="margin:0">くわしく入れる</h2><button class="btn ghost block big" data-act="dzOpen">家族の情報</button>
    <button class="btn ghost block big" data-act="pzOpen">ペットの情報</button>
    <button class="btn ghost block big" data-act="hzOpen">おうちのデータ</button>
    <button class="btn ghost block big" data-act="rzRooms">家の中の安全</button><p class="tiny muted" style="margin:-4px 4px 4px">部屋ごとに、地震で倒れる・落ちる物がないかを見ます。けがを防ぐために、とても大切です。</p>
    <button class="btn ghost block big" data-act="rzOpen">災害のリスク</button></section>`;
  if (n) h = seedCard() + h;
  if (!n) return h + `<section class="card stack qf"><h2 class="band">まず備えること</h2><p class="small">人数を入れると、ここに出ます。</p></section>`;
  /* 備えるコト：★の数と、ページへ飛ぶボタン */
  const seen = new Set(), list = [];
  [kotoDecide()].concat(kotoByPhase().map(x => x.items)).forEach(items => items.forEach(i => { if (i.pri === "h" && !seen.has(i.id)){ seen.add(i.id); list.push(i); } }));
  const done = list.filter(i => kSt(i) === 3).length;
  h += `<section class="card stack qf"><h2 class="band">まず備えるコト</h2>
    <button class="btn ghost block mjump" data-act="tab" data-tab="koto"><span>まず備えること（${list.length}個）</span><small>${done} / ${list.length}</small></button></section>`;
  /* 備えるモノ：3つの一覧へ飛ぶボタン */
  const q = id => { const m = MONO.find(x => x.id === id); return m ? monoQty(m, "s") : null; };
  const btn = (pl, nm) => { const ms = monoStats(pl); return `<button class="btn ghost block mjump" data-act="gotolist" data-tab="mono" data-mtab="${pl}"><span>${nm}</span><small>${ms.d} / ${ms.n}</small></button>`; };
  h += `<section class="card stack qf"><h2 class="band">まず備えるモノ</h2>
    <div class="sumbox"><b>量の目安（備蓄・${days}日分・${n}人分）</b><br>飲料水：${q("water")}L　携帯トイレ：${q("toilet")}回分</div>
    <details class="qhelp"><summary>量の考え方</summary><p class="tiny muted">1人1日、水3L・携帯トイレ5回。乳児は、おむつなので、トイレの人数に入れていません。</p></details>
    <div class="jumpgrid1">${btn("d", "普段持ち歩くもの")}${btn("b", "非常持ち出し袋")}${btn("s", "備蓄")}</div></section>`;
  return h;
}
function nextCard(){
  const n = S.family.length;
  if (!n) return `<section class="card stack nextcard"><h2 class="band">次にやること</h2><button class="btn block big" data-act="wzRedo">最初の質問に答える</button><p class="small muted" style="margin:0 4px">家族の人数や住まいを選ぶと、わが家の備えリストができます。</p></section>`;
  const seen = new Set(), list = [];
  [kotoDecide()].concat(kotoByPhase().map(x => x.items)).forEach(items => items.forEach(i => { if (i.pri === "h" && !seen.has(i.id)){ seen.add(i.id); list.push(i); } }));
  const kd = list.filter(i => kSt(i) === 3).length, ks = kotoStats(), ms = monoStats(), kFirst = kd < list.length;
  const row = (act, ttl, d, t) => `<button class="btn ghost block mjump nxrow" ${act}><span>${ttl}</span><small>${d} / ${t}個</small></button>`;
  return `<section class="card stack nextcard"><h2 class="band">次にやること</h2>
    ${S.ui.wizJust ? `<p class="small"><b>わが家の備えリストが、できました。</b>まずは、ここから始めましょう。</p>` : ""}
    ${kFirst ? row(`data-act="tab" data-tab="koto"`, "まず備えるコト<br><em>特に大事なものから</em>", kd, list.length) : row(`data-act="tab" data-tab="koto"`, "備えるコト<br><em>のこりの項目</em>", ks.d, ks.n)}
    ${kFirst ? `<p class="tiny muted" style="margin:-4px 4px 0">備えるコトは、全部で${ks.n}個あります。そのうち、特に大事な${list.length}個を「まず備えるコト」として、先に出しています。</p>` : ""}
    <p class="nxsub">備えるモノ（そろえて、チェックする）</p>
    ${[["d","普段持ち歩くもの"],["b","非常持ち出し袋"],["s","備蓄"]].map(([pl, nm]) => { const m = monoStats(pl); return row(`data-act="gotolist" data-tab="mono" data-mtab="${pl}"`, nm, m.d, m.n); }).join("")}</section>`;
}
function screenHome(){
  let h = seedCard();
  if (S.family.length) h += `<section class="card stack"><h2 class="band">わが家の情報</h2><button class="btn ghost block big" data-act="tab" data-tab="data">わが家のデータ</button><p class="tiny muted" style="margin:0 4px">家族・ペット・自宅の建物・家の中の安全・災害のリスクを入れると、備えるコト・備えるモノが、わが家に合わせて増えます。</p></section>`;
  else h += nextCard();
  h += lineCard();
  h += `<button class="btn ghost block big printbtn" data-act="tab" data-tab="export">印刷する（PDF）</button>`;
  const op = !!(S.ui.setOpen || S.ui.wipe);
  h += `<section class="card stack setbox"><button class="sethead" data-act="setTog" aria-expanded="${op}"><span>使い方・このアプリについて</span><span class="arw">${op ? "▲" : "▼"}</span></button>
    ${op ? `<div class="stack setbody">
    <button class="btn ghost block" data-act="tab" data-tab="help">使い方</button>
    <p class="tiny muted" style="margin:0 4px">入力した内容は、この端末の中だけに保存されます。</p>
    <div class="sub stack"><b>入力した内容を、すべて消す</b>
    ${S.ui.wipe ? `<div class="note">入力した内容が、すべて消えます。元には戻せません。先に「保存」で、ファイルを残しておくと安心です。本当に消しますか？</div>
    <button class="btn block bad" data-act="wipe2">はい、すべて消す</button>
    <button class="btn block ghost" data-act="wipeNo">やめる</button>` : `<p class="tiny muted">家族・住まい・チェックなど、入力した内容を、すべて消して、最初の状態に戻します。</p>
    <button class="btn block ghost bad" data-act="wipe1">入力した内容を、すべて消す</button>`}</div>
    <div class="sub stack"><b>バージョン</b><div class="appver" aria-label="バージョン ${APP_VER}"><span class="vk">Version</span><span class="vn">${APP_VER}</span></div><p class="appstart">制作開始　2026年11月3日</p><p class="tiny muted">入力した内容は、外に送られません。命に関わる内容は、防災Sowingと専門家の確認を受けて整えていきます。</p></div>
    </div>` : ""}</section>`;
  return h;
}
const GV_ALL = ["mobility","vision","hearing","medical","dev","autism","mental","internal","injury","cogn"];
const GV_NEED = {gp:["pregnant"], gh:GV_ALL, gw:GV_ALL, gd:GV_ALL, gn:GV_ALL};
const gHas = (m, k) => ({gp: () => pregOf(m).state === "pregnant", ga: () => (m.allergy || "").trim() || (m.epi && m.epi.has), gm: () => (m.conds || []).length, gr: () => histOf(m).length || surgOf(m).length, gh: () => Object.keys(m.mcare || {}).some(x => m.mcare[x]), gw: () => Object.keys(m.wf || {}).some(x => m.wf[x] && !(x === "kaigo" && (m.wf[x] === "none" || isSenior(m)))), gd: () => Object.keys(m.adl || {}).some(x => m.adl[x]) || Object.keys(m.adlNote || {}).some(x => (m.adlNote[x] || "").trim()), gn: () => traitRows(m).length, gk: () => Object.keys(m.team || {}).some(x => (m.team[x] || "").trim()) || m.mainHosp})[k];
const gv = (m, k) => { if (!GV_NEED[k] && k !== "gk") return true; const ui = S.ui || {}; if ((ui.forceG || {})[k + m.id]) return true; const c = m.cares || {}; const on = CARES_SHOW.some(([x]) => c[x]); if (k === "gk" ? on : GV_NEED[k].some(x => c[x])) return true; if (k === "gw" && isSenior(m)) return true; if (["gh","gw","gd","gk"].includes(k) && kaigoOn(m)) return true; const h = gHas(m, k); return !!(h && h()); };
const noneChk = (i, path, label, has) => `<div class="nonewrap" ${has ? "hidden" : ""}>${chkb(`family.${i}.${path}`, label)}</div>`;
const teamRows = m => ((m.conds || []).length ? ["doc"] : []).concat(TEAM.map(x => x[0]));
const condHas = m => (m.conds || []).some(c => (c.n || "").trim() || (c.hosp || "").trim() || (c.meds || []).length);
const histHas = m => histOf(m).some(h => histLine(h));
const surgHas = m => surgOf(m).some(h => histLine(h));
const mcareHas = m => MCARE.some(([x]) => (m.mcare || {})[x]);
const wfHas = m => WF.some(([x]) => (m.wf || {})[x]);
const careHas = m => CARES_SHOW.some(([x]) => (m.cares || {})[x]);
const isSenior = m => m.age === "senior" && m.ageSet !== false;
const kaigoOn = m => isSenior(m) && !!(m.wf || {}).kaigo && (m.wf || {}).kaigo !== "none";
const FOOD_REQ = ["えび","かに","くるみ","小麦","そば","卵","乳","落花生（ピーナッツ）","カシューナッツ"];
const FOOD_REC = ["アーモンド","あわび","いか","いくら","オレンジ","キウイフルーツ","牛肉","ごま","さけ","さば","大豆","鶏肉","バナナ","ピスタチオ","豚肉","マカダミアナッツ","もも","やまいも","りんご","ゼラチン"];
const FOOD_ALL = FOOD_REQ.concat(FOOD_REC);
const FOOD_GROUPS = [["表示が義務の品目（国の区分）", FOOD_REQ], ["表示を推奨する品目（国の区分）", FOOD_REC]];
const DRUG_CAT = ["抗菌薬（抗生物質）","解熱消炎鎮痛薬","造影剤","抗がん剤","局所麻酔薬","筋弛緩薬","血液製剤","市販薬","漢方薬"];
const allergyRows = m => { if (!Array.isArray(m.allerg)) m.allerg = (m.allergy || "").trim() ? [{t:"other", n:m.allergy.trim(), nSel:"", drug:"", sym:""}] : [];
  if (!Array.isArray(m.foods)) m.foods = [];
  if (m.allerg.some(r => r.t === "food")){ const sy = []; m.allerg.forEach(r => { if (r.t === "food"){ const n = (r.n || "").trim(); if (n && !m.foods.includes(n)) m.foods.push(n); if ((r.sym || "").trim()) sy.push(r.sym.trim()); } }); if (sy.length && !(m.foodSym || "").trim()) m.foodSym = sy.join("、"); m.allerg = m.allerg.filter(r => r.t !== "food"); }
  return m.allerg; };
const foodsOf = m => { allergyRows(m); return m.foods; };
const allergyHas = m => foodsOf(m).length > 0 || !!(m.foodOther || "").trim() || allergyRows(m).some(r => (r.n || "").trim());
const allergyLine = r => { const n = (r.n || "").trim(); if (!n) return ""; const dn = (r.drug || "").trim(), sy = (r.sym || "").trim(); return (r.t === "drug" ? "薬：" : "") + n + (r.t === "drug" && dn ? "（" + dn + "）" : "") + (sy ? "（" + sy + "）" : ""); };
const syncAllergy = m => { if (Array.isArray(m.allerg)){ const fo = foodsOf(m).concat((m.foodOther || "").trim() ? [(m.foodOther || "").trim()] : []), fs = (m.foodSym || "").trim(); m.allergy = (fo.length ? ["食べ物：" + fo.join("、") + (fs ? "（" + fs + "）" : "")] : []).concat(m.allerg.map(allergyLine).filter(Boolean)).join("、"); } };
const pregWeeks = due => { if (!/^\d{4}-\d{2}-\d{2}$/.test(due || "")) return null; const d = new Date(due + "T00:00:00"), t = new Date(); t.setHours(0, 0, 0, 0); const days = 280 - Math.round((d - t) / 86400000); return (days < 0 || days > 300) ? {out:true} : {w:Math.floor(days / 7), d:days % 7}; };
const pregWeekHtml = due => { if (!due) return "出産予定日を入れると、妊娠の週数が出ます。"; const r = pregWeeks(due); if (!r || r.out) return "出産予定日を、もう一度確認してください。"; return "いま 妊娠" + r.w + "週" + r.d + "日ごろ" + (r.w >= 37 ? "<br>災害のあと、妊娠37週以降なら、出産予定の産院が使えるか、インターネットなどで確認します。" : ""); };
const HB_L = {yes:"持っている（持ち歩いている）", home:"持っているが、持ち歩いていない", no:"まだ受け取っていない"};
const pregOf = m => { if (m.preg && m.preg.state === "post"){ m.preg.state = "no"; if (m.cares) m.cares.pregnant = false; } return m.preg || {}; };
const pregAsk = m => m.sex === "f" && m.ageSet !== false && ["teen","adult","senior"].includes(m.age);
const pregWkText = m => { const p = pregOf(m); if (p.state !== "pregnant") return ""; const r = pregWeeks(p.due); return r && !r.out ? "妊娠" + r.w + "週" + r.d + "日ごろ" : ""; };
const YNC = {cond:{no:"noCond", yes:"yCond", real:condHas, has:m => condHas(m) || (m.conds || []).length > 0}, hist:{no:"noHist", yes:"yHist", real:histHas, has:m => histHas(m) || histOf(m).length > 0}, surg:{no:"noSurg", yes:"ySurg", real:surgHas, has:m => surgHas(m) || surgOf(m).length > 0}, allergy:{no:"noAllergy", yes:"yAllergy", real:m => allergyHas(m), has:m => allergyHas(m) || (allergyRows(m).length > 0)}, mcare:{no:"mcNone", yes:"yMcare", real:mcareHas, has:mcareHas}, wf:{no:"wfNone", yes:"yWf", real:wfHas, has:wfHas}, care:{no:"noCare", yes:"yCare", real:careHas, has:careHas}};
const ynOf = (m, k) => { const c = YNC[k]; return c.has(m) ? "yes" : m[c.no] ? "no" : m[c.yes] ? "yes" : ""; };
const noBtn = (m, i, k, label) => { const c = YNC[k], locked = c.real(m); return `<div class="opts yn"><label class="opt"><input type="checkbox" data-ynno="${i}:${k}" ${m[c.no] ? "checked" : ""} ${locked ? "disabled" : ""}><span>${label}</span></label></div>${locked ? `<p class="why lock">選んだ内容があるので、「なし」は選べません。</p>` : ""}`; };
const ynRadios = (m, i, k) => { const cur = ynOf(m, k), locked = YNC[k].real(m); return `<div class="opts yn">${[["yes","あり"],["no","なし"]].map(([v, l]) => `<label class="opt"><input type="radio" name="yn-${m.id}-${k}" data-yn="${i}:${k}" value="${v}" ${cur === v ? "checked" : ""} ${v === "no" && locked ? "disabled" : ""}><span>${l}</span></label>`).join("")}</div>${locked ? `<p class="why lock">入力した内容があるので、「なし」は選べません。</p>` : ""}`; };
const gFilled = (m, k) => { const c = m.cares || {}; switch (k) {
  case "gb": return !!((m.name || "").trim() && m.birth && m.ageSet !== false && (!pregAsk(m) || pregOf(m).state));
  case "gt": return !!((m.tel || "").trim() || (m.addr || "").trim());
  case "gf": return !!(eatsPicked(m).length || m.kcal);
  case "gm": return !!((condHas(m) || m.noCond) && m.pbook);
  case "gr": return !!((histHas(m) || m.noHist) && (surgHas(m) || m.noSurg));
  case "gp": { const p = pregOf(m); return p.state === "pregnant" ? !!p.due : false; }
  case "gc": return !!(CARES_SHOW.some(([x]) => c[x]) || m.noCare);
  case "ga": return !!(allergyHas(m) || m.noAllergy);
  case "gh": return !!(MCARE.some(([x]) => (m.mcare || {})[x]) || m.mcNone);
  case "gw": { const kg = (m.wf || {}).kaigo; if (isSenior(m)) return !!(kg && (kg === "none" || WF.some(([x]) => (m.wf || {})[x]) || m.wfNone)); return !!((WF.some(([x]) => (m.wf || {})[x]) || m.wfNone) && kg); }
  case "gd": return ADL_ITEMS.every(([x]) => (m.adl || {})[x]);
  case "gn": return TRAIT.every(([x]) => ((m.trait || {})[x] || "").trim() || (m.traitNone || {})[x]);
  case "gk": return teamRows(m).every(x => x === "doc" ? (m.mainHosp || (m.teamNone || {}).doc) : (((m.team || {})[x] || "").trim() || ((m.team || {})[x + "Tel"] || "").trim() || (m.teamNone || {})[x]));
  default: { const h = gHas(m, k); return !!(h && h()); } } };
const G_ORDER = ["gb","gp","gt","gf","gm","gr","ga","gc","gh","gw","gd","gn","gk"];
const gProg = m => { const vis = G_ORDER.filter(k => gv(m, k)), n = vis.filter(k => gFilled(m, k)).length; return `<div class="fgprog"><span>入力済み <b>${n}</b>／${vis.length} 項目</span><i><u style="width:${Math.round(n / vis.length * 100)}%"></u></i></div>`; };
const G_LABEL = {gb:"基本",gt:"連絡先等",gf:"食べるもの",gm:"持病・薬",gr:"既往歴・手術歴",gc:"必要な配慮",gp:"妊娠",ga:"アレルギー",gh:"医療ケア",gw:"福祉の制度",gd:"ADL",gn:"特徴・接し方",gk:"かかわる人・機関"};
const gStat = m => { const vis = G_ORDER.filter(k => gv(m, k)), miss = vis.filter(k => !gFilled(m, k)); return {n: vis.length - miss.length, t: vis.length, miss: miss.map(k => G_LABEL[k])}; };
const whyFold = h => h.replace(/<p class="why">([\s\S]*?)<\/p>/g, (x, t) => `<details class="whyd"><summary>説明を見る</summary><p class="why">${t}</p></details>`);
const careLab = x => ((CARES.find(c => c[0] === x) || [])[1] || x).replace(/（.*）/, "");
/* 項目が、なぜ出ているか。入力が、必要かどうか */
const reasonOf = (m, k) => {
  if (["gm", "gr", "ga"].includes(k)) return `<p class="shown">あてはまる人だけ入力します。ない人は、「ない」を選べば、入力はいりません。</p>`;
  if (!GV_NEED[k] && k !== "gk") return "";
  const ui = S.ui || {}, c = m.cares || {}, names = (k === "gk" ? CARES_SHOW.map(x => x[0]) : GV_NEED[k]).filter(x => c[x]).map(careLab);
  let why;
  if (k === "gp" && pregOf(m).state === "pregnant") return `<p class="shown">「妊娠していますか？」で、「妊娠している」を選んだので、出ています。</p>`;
  if (names.length) why = "「" + names.join("」「") + "」を選んだので、出ています。";
  else if (k === "gw" && isSenior(m)) why = "高齢の方なので、出ています。";
  else if (["gh", "gw", "gd", "gk"].includes(k) && kaigoOn(m)) why = "介護保険を使っているので、出ています。";
  else if ((ui.forceG || {})[k + m.id]) why = "開いたので、出ています。";
  else why = "入力があるので、出ています。";
  return `<p class="shown">${why}あてはまる人だけ入力します。</p>`;
};
const fg = (m, k, t, sum, body) => { if (!gv(m, k)) return ""; body = reasonOf(m, k) + whyFold(body); const id = k + m.id, sh = (S.ui.shut || {})[id]; return `<div class="fgrp fg-${k}" id="g-${id}"><button type="button" class="fghead" data-act="toggleMem" data-id="${id}" aria-expanded="${sh ? "false" : "true"}"><span class="arw">${sh ? "▶" : "▼"}</span><b>${t}</b><span class="fgbadge${gFilled(m, k) ? " ok" : ""}">${gFilled(m, k) ? "✓ 入力済み" : "未入力"}</span></button>${sh && sum.filter(([l, v]) => v && !["未入力", "なし", "（未入力）", "—"].includes(v)).length ? `<div class="fgsum">${sum.filter(([l, v]) => v && !["未入力", "なし", "（未入力）", "—"].includes(v)).map(([l, v]) => `<div class="fgs"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join("")}</div>` : ""}<div class="stack" ${sh ? "hidden" : ""}>${body}<button type="button" class="btn ghost block closeb" data-act="closeBlock" data-id="${id}" data-card="g-${id}">▲ 閉じる</button></div></div>`; };
const SEX_OPTS = [["","選ばない"],["m","男性"],["f","女性"],["x","答えない"]];
const SEX_L = {m:"男性", f:"女性", x:"答えない"};
const ADL_ITEMS = [["walk","歩く・移動"],["eat","食事"],["toilet","トイレ"],["dress","着替え"],["bath","お風呂"],["talk","話す・伝える"],["judge","判断力・記憶"]];
const ADL_OPTS = [["","選ぶ"],["self","自分でできる"],["part","一部、助けがいる"],["full","全部、助けがいる"]];
const ADL_L = {self:"自分でできる", part:"一部、助けがいる", full:"全部、助けがいる"};
const MCARE = [["o2","在宅酸素"],["vent","人工呼吸器"],["suction","たんの吸引"],["peg","胃ろう・経管栄養"],["stoma","ストマ（人工肛門・人工膀胱）"],["cath","導尿・カテーテル"],["dialysis","人工透析"],["inject","インスリンなどの注射"],["bed","床ずれ（褥瘡）の処置"],["other","そのほか"]];
const mcareList = m => { const c = m.mcare || {}; return MCARE.filter(([k]) => c[k]).map(([k, l]) => k === "other" && (m.mcareOther || "").trim() ? "そのほか（" + m.mcareOther.trim() + "）" : l); };
const TEAM = [["visit","訪問診療医（往診の医師）","病院・名前"],["cm","ケアマネジャー","事業所・名前"],["ph","かかりつけ薬局","薬局の名前"],["nurse","訪問看護ステーション","事業所の名前"],["helper","ヘルパーステーション","事業所の名前"],["vendor","医療機器の会社","会社の名前"],["nb","近所の支援者","名前"]];
const PBOOK = [["","選ぶ"],["paper","紙のお薬手帳がある"],["denshi","電子のお薬手帳・マイナ保険証で見られる"],["none","ない・分からない"]];
const PBOOK_L = {paper:"紙のお薬手帳がある", denshi:"電子のお薬手帳・マイナ保険証で見られる", none:"ない・分からない"};
const ADL_NOTES = [["walk","移動"],["eat","食事"],["toilet","排泄（トイレ）"],["talk","コミュニケーション"]];
const sumMcare = m => [["必要な医療ケア", mcareList(m).join("、") || "なし"]];
const sumTeam = m => [["かかりつけ医", (m.teamNone || {}).doc ? "なし" : mainHospOk(m) ? ordMark(m, "doc") + [m.mainHosp, m.mainTel].filter(Boolean).join("　") : "未入力"]].concat(TEAM.map(([k, l]) => [l, (m.teamNone || {})[k] ? "なし" : ordMark(m, k) + ([(m.team || {})[k], (m.team || {})[k + "Tel"]].filter(Boolean).join("　") || "未入力")]));
const hospsOf = m => [...new Set((m.conds || []).map(c => (c.hosp || "").trim()).filter(Boolean))];
const hospOpts = m => [["", "選ぶ"]].concat(hospsOf(m).map(h => [h, h]));
const mainHospOk = m => hospsOf(m).includes((m.mainHosp || "").trim());
const teamEntered = m => (mainHospOk(m) ? [["doc", "かかりつけ医（" + m.mainHosp + "）"]] : []).concat(TEAM.filter(([k]) => !(m.teamNone || {})[k] && (((m.team || {})[k] || "").trim() || ((m.team || {})[k + "Tel"] || "").trim())).map(([k, l]) => [k, l + ((m.team || {})[k] ? "（" + m.team[k].trim() + "）" : "")]));
const ordOf = (m, k) => { const ts = m.tslot || {}; if (!teamEntered(m).some(x => x[0] === k)) return ""; for (let n = 1; n <= 3; n++) if (ts[n] === k) return String(n); return ""; };
const ordMark = (m, k) => ordOf(m, k) ? ordOf(m, k) + "番目：" : "";
const cleanTslot = m => { const ok = teamEntered(m).map(x => x[0]), ts = m.tslot; if (!ts) return; [1, 2, 3].forEach(n => { if (ts[n] && !ok.includes(ts[n])) delete ts[n]; }); };
const tslotBlock = (m, i) => `<div data-tslotof="${i}">${tslotInner(m, i)}</div>`;
const tslotInner = (m, i) => { cleanTslot(m); const ent = teamEntered(m), ts = m.tslot || {}; let h = `<span class="lbl">電話する順番（入れた中から選ぶ）</span><p class="why">${ent.length ? "どこに先に電話するかを、1番から選びます。" : "上に入れると、ここで選べます。"}</p>`; for (let j = 1; j <= 3; j++){ const used = new Set(Object.keys(ts).filter(q => +q !== j).map(q => ts[q])); h += field(j + "番目に電話する", selv(`family.${i}.tslot.${j}`, ts[j] || "", [["", "選ぶ"]].concat(ent.filter(([k]) => !used.has(k))))); } return h; };
const epiOf = f => { if (f.epi) return f.epi; const le = S.epi || {}; if ((le.place || le.exp || le.know) && S.family.length){ const first = S.family.find(x => (x.allergy || "").trim()) || S.family[0]; if (first.id === f.id) return {has:"yes", place:le.place || "", exp:le.exp || "", know:!!le.know}; } return {has:"", place:"", exp:"", know:false}; };
const EPI_L = {yes:"あり", no:"なし"};
const epiLine = f => { const e = epiOf(f); if (!e.has) return "未入力"; if (e.has === "no") return "なし"; return ["あり", e.place ? "置き場所：" + e.place : "", e.exp ? "期限：" + e.exp : "", e.know ? "家族は置き場所を知っている" : ""].filter(Boolean).join("　"); };
const sumAllergy = m => [["アレルギー", (m.allergy || "").trim() || "未入力"], ["エピペン", epiLine(m)]];
const WF = [["body","身体障害者手帳"],["ryoiku","療育手帳"],["seishin","精神障害者保健福祉手帳"],["nanbyo","特定医療費（指定難病）受給者証"],["shoman","小児慢性特定疾病医療費受給者証"]];
const KAIGO_OPTS = [["","選ぶ"],["none","なし"],["s1","要支援1"],["s2","要支援2"],["k1","要介護1"],["k2","要介護2"],["k3","要介護3"],["k4","要介護4"],["k5","要介護5"],["wait","申請中"],["consult","相談中"]];
const KAIGO_L = {none:"なし", s1:"要支援1", s2:"要支援2", k1:"要介護1", k2:"要介護2", k3:"要介護3", k4:"要介護4", k5:"要介護5", wait:"申請中", consult:"相談中"};
const wfList = (m, forSheet) => { const w = m.wf || {}; return WF.filter(([k]) => w[k] && !(forSheet && k === "seishin" && m.wfHide)).map(([k, l]) => l + (k === "body" && (w.bodyGrade || "").trim() ? "（" + w.bodyGrade.trim() + "）" : "")); };
const sumWf = m => [["手帳・受給者証", wfList(m).join("、") || "なし"], ["介護保険", KAIGO_L[(m.wf || {}).kaigo] || "未入力"]];
const TRAIT = [["nick","呼び名","例：ゆうくん"],["pain","痛みの感じ方・伝え方","例：痛みを言えない。ケガに気づきにくい"],["hate","苦手なこと","例：大きな声、子どもの泣き声、急に体に触られる"],["talk","声のかけ方・伝え方・情報の受け取り方","例：個別に、肯定的に、指示ははっきり。絵や文字で見せる／手話・筆談・点字・音声・拡大文字・補聴器"],["panic","パニックの時の様子","例：大声を出す、走り出す"],["danger","危険がわからない（行ってしまう所、触ってしまう物）","例：地盤のゆるい所に行く。医療機器を触る"],["calm","落ち着く方法・安心グッズ","例：好きな飲み物、ゲーム、ぬいぐるみ"],["never","してはいけないこと","例：大声で叱る"],["life","睡眠・トイレ・食べ物のこだわり","例：洋式トイレしか使えない"]];
const traitOf = m => m.trait || {};
const traitRows = m => TRAIT.filter(([k]) => (traitOf(m)[k] || "").trim()).map(([k, l]) => [l, traitOf(m)[k].trim()]);
const sumTrait = m => { const r = traitRows(m); return r.length ? r.slice(0, 3).map(([l, v]) => [l, v]) : [["特徴・接し方", "未入力"]]; };
const sumAdl = m => ADL_ITEMS.map(([k, l]) => [l, ADL_L[(m.adl || {})[k]] || "未入力"]).concat(ADL_NOTES.map(([k, l]) => [l + "の配慮", ((m.adlNote || {})[k] || "").trim() || "なし"]));
const ageLbl = m => m.ageSet === false ? "" : (AGES.find(a => a[0] === m.age) || ["",""])[1].replace(/（.*）/, "");
const gwGroup = (m, i) => fg(m,"gw","福祉の制度（手帳・受給者証・介護保険）",sumWf(m),`${isSenior(m) ? field("介護保険の認定（要支援・要介護）", selv(`family.${i}.wf.kaigo`, (m.wf || {}).kaigo || "", KAIGO_OPTS) + (isSenior(m) ? `<p class="why">「なし」以外を選ぶと、手帳・受給者証、医療ケア、日常生活の動作などの欄が出ます。</p>` : "")) : ""}${!isSenior(m) || kaigoOn(m) ? `<span class="lbl">手帳・受給者証</span><p class="why">持っているものを選びます。持っていない時は、「なし」を選びます。</p>${noBtn(m, i, "wf", "なし")}${`<div class="opts col">${WF.map(([k, l]) => chkb(`family.${i}.wf.${k}`, l)).join("")}</div>${(m.wf || {}).body ? field("身体障害者手帳の等級・種類（分かれば）", tx(`family.${i}.wf.bodyGrade`, "例：下肢 3級")) : ""}${(m.wf || {}).ryoiku ? `<p class="why">療育手帳は、自治体によって名前が違うことがあります。</p>` : ""}${(m.wf || {}).seishin ? chkb(`family.${i}.wfHide`, "精神障害者保健福祉手帳は、本人情報シートに載せない") : ""}`}` : ""}${isSenior(m) ? "" : field("介護保険の認定（要支援・要介護）", selv(`family.${i}.wf.kaigo`, (m.wf || {}).kaigo || "", KAIGO_OPTS) + (isSenior(m) ? `<p class="why">「なし」以外を選ぶと、手帳・受給者証、医療ケア、日常生活の動作などの欄が出ます。</p>` : ""))}`);
const sumBasic = (m, i) => [["名前", (m.name || "").trim() || "未入力"], ["性別", SEX_L[m.sex] || "未入力"], ["年代", ageLbl(m) || "未入力"], ["生年月日", m.birth ? m.birth.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1年$2月$3日") + "（" + ageText(m.birth) + "）" : "未入力"]];
const sumEat = m => [["食べるもの", eatsPicked(m).map(eatsName).join("・") || "未入力"]].concat(eatsOf(m).every(k => k === "milk") ? [] : [[eatsOf(m).includes("milk") ? "ミルク以外のカロリー" : "1日に必要なカロリー", m.kcal ? "1日 " + Number(m.kcal).toLocaleString("ja-JP") + " kcal" : "未入力"]]).concat(eatsOf(m).includes("milk") ? [["ミルク", m.mlOnce && m.mlTimes ? "1回 " + m.mlOnce + "ml × 1日 " + m.mlTimes + "回" : "未入力"]] : []);
const sumTel = m => [["電話番号", m.tel || "未入力"], ["住所", (m.addr || "").trim() || "未入力"], ["緊急連絡先", emText(m) || "未入力"]];
/* 同じ人が、すでに書いた病院名（持病・既往歴・手術歴）。2つ目からは、プルダウンで選べる */
const hospPool = (m, skip) => { const out = []; const add = (v, key) => { const n = (v || "").trim(); if (n && key !== skip && !out.includes(n)) out.push(n); };
  (m.conds || []).forEach((x, j) => add(x.hosp, "conds." + j)); histOf(m).forEach((x, j) => add(x.where, "hist." + j)); surgOf(m).forEach((x, j) => add(x.where, "surg." + j)); return out; };
const hospField = (m, i, key, cur, selFlag, ph) => { const pool = hospPool(m, key), p = `family.${i}.${key}`; return pool.length ? pickName(p, cur, selFlag, pool, ph) : tx(p, ph); };
const pickName = (p, cur, selFlag, list, ph, groups) => { cur = cur || ""; const inList = list.includes(cur), other = !inList && (cur || selFlag === "other"), v = inList ? cur : other ? "__other" : ""; const opt = (a, l) => `<option value="${esc(a)}" ${v === a ? "selected" : ""}>${esc(l)}</option>`; const body = groups ? groups.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map(x => opt(x, x)).join("")}</optgroup>`).join("") : list.map(x => opt(x, x)).join(""); return `<select data-pick="${p}">${opt("", "選ぶ")}${body}${opt("__other", "その他（手入力）")}</select>${other ? tx(p, ph) : ""}`; };
const sumHist = m => (histOf(m).length ? histOf(m).map((h, j) => ["既往歴 " + (j + 1), histLine(h) || "未入力"]) : [["既往歴", "なし"]]).concat(surgOf(m).length ? surgOf(m).map((h, j) => ["手術歴 " + (j + 1), histLine(h) || "未入力"]) : [["手術歴", "なし"]]);
const sumConds = m => [["薬の情報", PBOOK_L[m.pbook] || "未入力"]].concat((m.conds || []).length ? m.conds.map((c, j) => ["持病 " + (j + 1), [c.n || "名前なし", c.hosp].filter(Boolean).join("（") + (c.hosp ? "）" : "")]) : [["持病", "なし"]]);
const CARE_GROUPS = [["からだ", ["mobility","vision","hearing","medical","internal","injury"]], ["こころ・発達", ["dev","autism","mental","cogn"]]];
const chkb2 = (p, v, on) => `<label class="opt"><input type="checkbox" data-set="${p}" data-val="${esc(v)}" ${on ? "checked" : ""}><span>${esc(v)}</span></label>`;
const careBox = (i, k, l) => chkb(`family.${i}.cares.${k}`, l);
const careList = i => { const used = new Set(CARE_GROUPS.flatMap(g => g[1])); return CARE_GROUPS.concat([["そのほか", CARES_SHOW.map(c => c[0]).filter(k => !used.has(k))]]).map(([g, ks]) => { const items = CARES_SHOW.filter(([k]) => ks.includes(k)); return items.length ? `<span class="lbl sm">${g}</span><div class="opts">${items.map(([k, l]) => careBox(i, k, l)).join("")}</div>` : ""; }).join(""); };
const sumPreg = m => { const p = pregOf(m), dstr = v => v ? v.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1年$2月$3日") : ""; return p.state === "pregnant" ? [["状態", "妊娠中"], ["出産予定日", [dstr(p.due), pregWkText(m)].filter(Boolean).join("　") || "未入力"], ["出産予定の産院", [p.hosp, p.htel].filter(Boolean).join("　") || "未入力"], ["母子健康手帳", HB_L[p.handbook] || "未入力"], ["経過で気をつけること", (p.note || "").trim() || "未入力"]] : [["状態", "未入力"]]; };
const sumCares = m => [["必要な配慮", CARES_SHOW.filter(([k]) => (m.cares || {})[k]).map(([, l]) => l).join("、") || "なし"]];
const addIn = h => {
    const fam = new Set(S.family.map(m => m.id)), pet = new Set(S.pets.map(x => x.id)), room = new Set(S.rooms.map(x => x.id));
  return h.replace(/(<div class="fvcard" id="m-([^"]+)"><button type="button" class="fvhead"[\s\S]*?<\/button>)/g, (all, head, id) => {
      const btn = fam.has(id) ? `data-act="inGo" data-go="dzWho" data-id="${id}"` : pet.has(id) ? `data-act="inGo" data-go="pzWho" data-id="${id}"` : room.has(id) ? `data-act="inGo" data-go="rzGo" data-mode="room" data-id="${id}"` : id.startsWith("pl-") ? `data-act="inGo" data-go="rzGo" data-mode="place" data-id="${id.slice(3)}"` : "";
      return btn ? head.replace('<button type="button" class="fvhead"', '<div class="fvtop"><button type="button" class="fvhead"') + `<button class="btn small fvin" ${btn}>入力する</button></div>` : head; });
};
function screenData(){
  S.ui.shut = S.ui.shut || {}; S.family.forEach(m => { if (S.ui.shut[m.id] === undefined) S.ui.shut[m.id] = true; });
  let h = "";
  if (!S.ui.dShut2){ S.ui.dShut2 = true; ["sec-family","sec-pets","sec-bldg","sec-drooms","sec-dplaces"].forEach(id => S.ui.shut["s" + id] = true); }
  h += `<p class="dtlead"><svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#FFD23A" stroke-width="6" stroke-linecap="round"><path d="M29 6l4 10"/><path d="M15 12l9 9"/><path d="M7 26l11 4"/></g></svg>入れたい項目を、押してください。</p>`;
  /* 家族 */
  h += sec("sec-family", "1 家族", `
    ${DZR ? `    <div class="stack">${S.family.map((m, i) => `<div class="sub" id="m-${m.id}">
      <div class="row memrow"><button class="memhead" data-act="toggleMem" data-id="${m.id}" aria-expanded="${(S.ui.shut || {})[m.id] ? "false" : "true"}"><span class="arw">${(S.ui.shut || {})[m.id] ? "▶" : "▼"}</span><b data-nameof="${i}">${esc(famName(m, i))}</b><span class="noname" data-nonameof="${i}" ${(m.name || "").trim() ? "hidden" : ""}>（名前 未入力）</span><span class="tiny memsub" data-subof="f${i}" data-fb="${esc(ageLbl(m))}">${esc(subText(m.birth) || ageLbl(m))}</span></button></div>
      <div class="stack membody" ${(S.ui.shut || {})[m.id] ? "hidden" : ""}>
      ${gProg(m)}<div class="grow2"><button type="button" class="btn ghost" data-act="closeAllG" data-id="${m.id}">▲ すべて閉じる</button><button type="button" class="btn ghost" data-act="openAllG" data-id="${m.id}">▼ すべて開く</button></div>
      ${fg(m,"gb","基本",sumBasic(m,i),`
      ${field("名前", tx(`family.${i}.name`, "例：山田 花子"))}
      ${field("生年月日（西暦。数字を打つ）", (() => { const b = bdOf(m); return `<div class="bdrow" data-bdrow="${i}"><input type="text" class="bdy" inputmode="numeric" maxlength="4" placeholder="1991" value="${esc(b.y)}" data-bd="${i}:y" aria-label="生まれた年（西暦）" autocomplete="off"><span>年</span><input type="text" class="bdm" inputmode="numeric" maxlength="2" placeholder="10" value="${esc(b.m)}" data-bd="${i}:m" aria-label="生まれた月" autocomplete="off"><span>月</span><input type="text" class="bdd" inputmode="numeric" maxlength="2" placeholder="29" value="${esc(b.d)}" data-bd="${i}:d" aria-label="生まれた日" autocomplete="off"><span>日</span></div><p class="tiny bdmsg" data-bdmsg="${i}" style="color:var(--bad)">${esc(bdCheck(b).msg || "")}</p>${(b.y || b.m || b.d) ? `<button type="button" class="linkbtn" data-act="clearBd" data-i="${i}">生年月日を消す</button>` : ""}` })() + `<p class="why">被災して保険証を提示できない場合でも、氏名・生年月日・連絡先などを伝えれば、受診できる可能性がある（厚生労働省）。生年月日を入れると、年代が自動で選ばれます。</p>`)}
      ${field("年齢（生年月日から、自動で出ます）", `<div class="agebox" data-ageof="${i}">${ageText(m.birth)}</div>`)}
      ${field("年代", `<select data-agepick="${i}">${(m.ageSet === false ? [["", "選ぶ"]] : []).concat(AGES).map(([v, l]) => `<option value="${esc(v)}" ${v === "" ? "disabled" : ""} ${(m.ageSet === false ? "" : m.age) === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>` + `<p class="why">年代によって、必要な備えが変わるため。${m.ageSet === false ? "選ばないと、大人として数えます。" : ""}</p>`)}
      ${field("性別", selv(`family.${i}.sex`, m.sex || "", SEX_OPTS))}${pregAsk(m) ? field("妊娠していますか？", `<select data-pq="${i}">${[["","選ぶ"],["pregnant","妊娠している"],["no","していない"]].map(([v, l]) => `<option value="${v}" ${v === "" ? "disabled" : ""} ${(pregOf(m).state || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select>`) : ""}
      `)}
      ${isSenior(m) ? gwGroup(m, i) : ""}
      ${fg(m,"gp","妊娠",sumPreg(m),`<p class="why">妊娠の週数や、産院が分かると、避難所の人や医療の人に、早く伝わります。</p>${pregOf(m).state === "pregnant" ? field("出産予定日（タップして、日付を選ぶ）", `<input type="date" data-p="family.${i}.preg.due" value="${/^\d{4}-\d{2}-\d{2}$/.test(pregOf(m).due || "") ? esc(pregOf(m).due) : ""}"><div class="agebox" data-pregwk="${i}">${pregWeekHtml(pregOf(m).due)}</div><p class="small muted">週数は、予定日から数えた目安です。</p>`) + field("出産予定の産院（名前・電話番号）", `<div class="grid2">${tx(`family.${i}.preg.hosp`, "産院の名前")}${tx(`family.${i}.preg.htel`, "電話番号", "tel")}</div>`) + field("母子健康手帳", radsel(`family.${i}.preg.handbook`, [["yes","持っている（持ち歩いている）"],["home","持っているが、持ち歩いていない"],["no","まだ受け取っていない"]])) + field("経過で気をつけること（手入力）", ta(`family.${i}.preg.note`, "例：妊娠高血圧症候群で、塩分を控えている", 3)) : ""}`)}
      ${fg(m,"gt","連絡先等",sumTel(m),`
      ${field("電話番号", tel(`family.${i}.tel`) + `<p class="why">家族がはぐれた時に、連絡を取るため。スマホが使えなくても見られるよう、防災手帳の「家族の情報」と、紙の切り取りカードに載せる。</p>`)}
          ${field("住所（入れなくても大丈夫です）", tx(`family.${i}.addr`, "例：大阪府寝屋川市○○町1-2-3") + `<p class="small muted">本人情報シートに載ります。自分で住所を言えない人や、子どもが迷子になった時のために、入れておけます。</p>`)}
          ${(() => { const others = S.family.map((o, j) => [o, j]).filter(([o]) => o.id !== m.id), who = emWho(m); return field("緊急連絡先（タッチして選ぶ）", radios(`family.${i}.emWho`, others.map(([o, j]) => [o.id, famName(o, j)]).concat([["other", "その他"]])) + `<p class="why">本人と連絡が取れない時に、連絡する先として。子どもは、親など、家族の中の人を選びます。家族の電話番号は、上の「電話番号」を使います。</p>` + `<p class="small muted">家族以外の人を入れるときは、「その他」を選んでください。</p>`) + (who === "other" ? field("その他の人の名前", tx(`family.${i}.emName`, "例：大阪の叔母")) + field("その他の人の電話番号", tel(`family.${i}.emTel`)) : ""); })()}
      `)}
      ${fg(m,"gf","食べるもの・カロリー",sumEat(m),`
      ${field("食べるもの（当てはまるものを選ぶ）", `<div class="opts">${EATS.map(([k, l]) => chkb(`family.${i}.eats.${k}`, l)).join("")}</div><p class="why">備えるモノの、食べ物の種類と量を、人ごとに決めるため。${eatsPicked(m).length ? "選んだものを使います。" : "何も選ばないと、年代から決めた値で出します（今は「" + esc(eatsOf(m).map(eatsName).join("・")) + "」）。"}</p>`)}
      ${eatsOf(m).includes("milk") ? field("ミルクの量（1回の量 × 1日の回数）", `<div class="itform"><div class="itf"><label>1回の量（ml）</label>${tx(`family.${i}.mlOnce`, "例：160", "number", 'inputmode="numeric"')}</div><div class="itf"><label>1日の回数</label>${tx(`family.${i}.mlTimes`, "例：6", "number", 'inputmode="numeric"')}</div></div>${milkGuideHtml()}<p class="why">災害のときのミルクの量を決めるため。普段の量を入れます。${(Number(m.mlOnce) || 0) * (Number(m.mlTimes) || 0) ? "1日 " + (Number(m.mlOnce) * Number(m.mlTimes)).toLocaleString("ja-JP") + "ml。" : ""}</p>`) : ""}
      ${eatsOf(m).every(k => k === "milk") ? "" : field(eatsOf(m).includes("milk") ? "ミルク以外で必要なカロリー（離乳食など。kcal）" : "1日に必要なカロリー（kcal）", tx(`family.${i}.kcal`, "例：2000", "number", 'inputmode="numeric"') + `<p class="why">備えるモノの、食べ物の量を決めるため。自分で入れます。</p><button type="button" class="linkbtn" data-act="toggle" data-id="kref${m.id}">${S.ui.open["kref" + m.id] ? "▲ 目安の説明を閉じる" : "▼ 目安の説明を見る"}</button>${S.ui.open["kref" + m.id] ? `<div class="kref"><p class="why kr">${KCAL_REF[m.age] ? "目安（年齢と性別ごと。太字が今の年代）<br>" + kcalRefHtml(m.age) : "「年代」を選ぶと、目安が出ます。"}</p><p class="tiny muted">目安は、身体活動レベルが「ふつう」の値です（厚生労働省「日本人の食事摂取基準（2020年版）」の推定エネルギー必要量）。災害のときの参照量は、1歳以上で1日1,800〜2,200kcalです（厚生労働省「避難所における栄養の参照量」）。</p></div>` : ""}`)}
      `)}
      ${fg(m,"gm","持病・薬",sumConds(m),`${field("薬の情報の見つけ方", selv(`family.${i}.pbook`, m.pbook || "", PBOOK))}<span class="lbl">持病</span><p class="why">持病と薬を、紙で正しく伝えられるようにするため。</p>${ynRadios(m, i, "cond")}
        ${ynOf(m, "cond") !== "yes" ? "" : (m.conds || []).map((cd, j) => `<div class="sub cond">
          <div class="row"><b class="item-t">持病 ${j+1}</b><span class="grow"></span><button class="linkbtn bad" data-act="delCond" data-i="${i}" data-c="${j}">削除</button></div>
          ${field("持病の名前", pickName(`family.${i}.conds.${j}.n`, cd.n, cd.nSel, COMMON_COND, "例：高血圧"))}
          ${field("かかっている病院の名前", hospField(m, i, `conds.${j}.hosp`, cd.hosp, cd.hospSel, "例：○○内科"))}
          <span class="lbl">この持病の薬</span>
          ${(cd.meds || []).map((md, k) => `<div class="medrow">${tx(`family.${i}.conds.${j}.meds.${k}.n`, "薬の名前")}${tx(`family.${i}.conds.${j}.meds.${k}.dose`, "量（例：1錠）")}${tx(`family.${i}.conds.${j}.meds.${k}.time`, "時間（例：朝）")}<button class="linkbtn bad" data-act="delMed" data-i="${i}" data-c="${j}" data-m="${k}">削除</button></div>`).join("")}
          <button class="btn ghost small" data-act="addMed" data-i="${i}" data-c="${j}">＋ 薬を足す</button></div>`).join("")}
        ${ynOf(m, "cond") === "yes" ? `<button class="btn ghost small" data-act="addCond" data-i="${i}">＋ 持病を足す</button>` : ""}`)}
      ${fg(m,"gr","既往歴・手術歴",sumHist(m),`<span class="lbl">既往歴（過去にかかった病気）</span>${ynRadios(m, i, "hist")}${ynOf(m, "hist") !== "yes" ? "" : histOf(m).map((h, j) => `<div class="sub cond"><div class="row"><b class="item-t">既往歴 ${j+1}</b><span class="grow"></span><button class="linkbtn bad" data-act="delHist" data-i="${i}" data-c="${j}">削除</button></div>${field("どんな病気", pickName(`family.${i}.hist.${j}.what`, h.what, h.whatSel, COMMON_HIST, "例：心筋梗塞（カテーテル治療）"))}${field("いつ頃", tx(`family.${i}.hist.${j}.when`, "例：2018年、50歳のとき"))}${field("どこの病院で", hospField(m, i, `hist.${j}.where`, h.where, h.whereSel, "例：○○病院"))}</div>`).join("")}${ynOf(m, "hist") === "yes" ? `<button class="btn ghost small" data-act="addHist" data-i="${i}">＋ 既往歴を足す</button>` : ""}<span class="lbl">手術歴（過去に受けた手術）</span>${ynRadios(m, i, "surg")}${ynOf(m, "surg") !== "yes" ? "" : surgOf(m).map((h, j) => `<div class="sub cond"><div class="row"><b class="item-t">手術歴 ${j+1}</b><span class="grow"></span><button class="linkbtn bad" data-act="delSurg" data-i="${i}" data-c="${j}">削除</button></div>${field("どんな手術", pickName(`family.${i}.surg.${j}.what`, h.what, h.whatSel, COMMON_SURG, "例：胆のう摘出"))}${field("いつ頃", tx(`family.${i}.surg.${j}.when`, "例：2018年、50歳のとき"))}${field("どこの病院で", hospField(m, i, `surg.${j}.where`, h.where, h.whereSel, "例：○○病院"))}</div>`).join("")}${ynOf(m, "surg") === "yes" ? `<button class="btn ghost small" data-act="addSurg" data-i="${i}">＋ 手術歴を足す</button>` : ""}`)}
      ${fg(m,"ga","アレルギー",sumAllergy(m),`${field("アレルギー", ynRadios(m, i, "allergy"))}${ynOf(m, "allergy") !== "yes" ? "" : `<span class="lbl">食べ物（当てはまるものを選ぶ）</span><div class="opts">${FOOD_REQ.map(x => chkb2(`family.${i}.foods`, x, foodsOf(m).includes(x))).join("")}</div><details class="more" ${foodsOf(m).some(x => FOOD_REC.includes(x)) ? "open" : ""}><summary>そのほかの食べ物（20品目）${foodsOf(m).filter(x => FOOD_REC.includes(x)).length ? `<b class="cnt">選択中 ${foodsOf(m).filter(x => FOOD_REC.includes(x)).length}</b>` : ""}</summary><div class="opts">${FOOD_REC.map(x => chkb2(`family.${i}.foods`, x, foodsOf(m).includes(x))).join("")}</div></details>${field("ここにない食べ物（手入力）", tx(`family.${i}.foodOther`, "例：マンゴー"))}${field("食べ物の症状（手入力）", tx(`family.${i}.foodSym`, "例：じんましん、息が苦しくなる"))}<span class="lbl">薬・そのほか</span>` + allergyRows(m).map((r, j) => `<div class="sub cond"><div class="row"><b class="item-t">${j+1}</b><span class="grow"></span><button class="linkbtn bad" data-act="delAllerg" data-i="${i}" data-c="${j}">削除</button></div>${field("種類", `<select data-atype="${i}:${j}">${[["drug","薬"],["other","そのほか"]].map(([v, l]) => `<option value="${v}" ${(r.t || "drug") === v ? "selected" : ""}>${l}</option>`).join("")}</select>`)}${r.t === "other" ? field("アレルギーの中身", tx(`family.${i}.allerg.${j}.n`, "例：ラテックス（ゴム）")) : field("薬の種類", pickName(`family.${i}.allerg.${j}.n`, r.n, r.nSel, DRUG_CAT, "例：ペニシリン系の薬")) + field("薬の名前（分かれば）", tx(`family.${i}.allerg.${j}.drug`, "例：サワシリン"))}${field("症状（手入力）", tx(`family.${i}.allerg.${j}.sym`, "例：じんましん、息が苦しくなる"))}</div>`).join("") + `<button class="btn ghost small" data-act="addAllerg" data-i="${i}">＋ 薬・そのほかを足す</button>` + field("エピペン（アドレナリン自己注射薬）", selv(`family.${i}.epi.has`, epiOf(m).has, [["","選ぶ"],["yes","あり"],["no","なし"]])) + (epiOf(m).has === "yes" ? field("エピペンの置き場所", tx(`family.${i}.epi.place`, "例：通学かばんの前ポケット")) + field("使用期限", `<input type="month" data-p="family.${i}.epi.exp" value="${esc(epiOf(m).exp || "")}">`) + chkb(`family.${i}.epi.know`, "家族みんなが、置き場所を知っている") : "")}`)}
      ${fg(m,"gc","必要な配慮",sumCares(m),`${noBtn(m, i, "care", "なし")}<span class="lbl">当てはまるものを選ぶ</span><p class="why">選ぶと、下に、関係する医療・福祉の項目が出ます。</p>${careList(i)}`)}
      ${fg(m,"gh","必要な医療ケア",sumMcare(m),`<p class="why">今、受けているケアや、使っているものを選びます。</p><div class="opts col">${MCARE.map(([k, l]) => chkb(`family.${i}.mcare.${k}`, l)).join("")}</div>${(m.mcare || {}).other ? field("そのほかの医療ケア", tx(`family.${i}.mcareOther`, "例：胃ろうの栄養剤の交換")) : ""}${noBtn(m, i, "mcare", "なし（医療ケアは、ありません）")}`)}
      ${isSenior(m) ? "" : gwGroup(m, i)}
      ${fg(m,"gd","日常生活の動作（ADL）",sumAdl(m),`<p class="why">普段の生活で、できることと、助けがいることを選びます。分からない時は、かかりつけの先生や、ケアマネジャーに聞いてください。</p>${ADL_ITEMS.map(([k, l]) => field(l, selv(`family.${i}.adl.${k}`, (m.adl || {})[k] || "", ADL_OPTS))).join("")}<p class="why">配慮が必要なことを、書きます（なければ、空のままでよい）。</p>${ADL_NOTES.map(([k, l]) => field(l + "で、配慮が必要なこと", ta(`family.${i}.adlNote.${k}`, "例：車いすで、段差に助けがいる", 2))).join("")}`)}
      ${fg(m,"gn","特徴・接し方",sumTrait(m),`<p class="why">支援する人に伝えたいことを、書ける所だけ書きます。本人情報シートに載ります。てんかん発作などの持病は、「持病・薬」に入れます。</p>${TRAIT.map(([k, l, ph]) => (m.traitNone || {})[k] ? field(l, noneChk(i, "traitNone." + k, "なし")) : field(l, ta(`family.${i}.trait.${k}`, ph, 2) + noneChk(i, "traitNone." + k, "なし", !!((m.trait || {})[k] || "").trim()))).join("")}`)}
      ${fg(m,"gk","かかわる人・機関",sumTeam(m),`<p class="why">連絡する先を、分かるところだけ入れます。一番下で、「電話する順番」も選べます。</p>${(m.conds || []).length ? (m.teamNone || {}).doc ? field("かかりつけ医", noneChk(i, "teamNone.doc", "なし")) : field("かかりつけ医（「持病・薬」に入れた病院から選ぶ）", `<select data-p="family.${i}.mainHosp" data-hosp="${i}">${hospOpts(m).map(([v, l]) => `<option value="${esc(v)}" ${String(m.mainHosp || "") === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`) + (mainHospOk(m) ? field("かかりつけ医の電話番号", tel(`family.${i}.mainTel`)) : "") + noneChk(i, "teamNone.doc", "なし", !!m.mainHosp) : `<p class="why">かかりつけ医は、「持病・薬」に病院を入れると、ここで選べます。</p>`}${TEAM.map(([k, l, ph]) => (m.teamNone || {})[k] ? field(l, noneChk(i, "teamNone." + k, "なし")) : field(l, `<div class="grid2">${tx(`family.${i}.team.${k}`, ph)}${tx(`family.${i}.team.${k}Tel`, "電話番号", "tel")}</div>` + noneChk(i, "teamNone." + k, "なし", !!(((m.team || {})[k] || "").trim() || ((m.team || {})[k + "Tel"] || "").trim())))).join("")}${tslotBlock(m, i)}`)}
      ${(m.conds || []).length ? chkb(`family.${i}.noPdf`, "この人の持病と薬は、防災手帳のPDFに載せない") : ""}<button class="btn ghost block closeb" data-act="closeBlock" data-id="${m.id}" data-card="m-${m.id}">▲ 閉じる</button><button class="btn ghost block bad" data-act="delMember" data-i="${i}">この家族を削除する</button></div></div>`).join("")}
      <button class="btn ghost block" data-act="addMember">＋ 家族を追加する</button></div>` : famView() + `<button class="btn ghost block" data-act="inGo" data-go="dzAdd">＋ 家族を追加する</button>`}
    ${S.care.medical ? `<div class="sub" id="sec-medical"><b>医療機器について</b>
      <span class="lbl">使っている機器</span>${sets("medical.dev", [["o2","在宅酸素"],["vent","人工呼吸器"],["suction","吸引器"],["dialysis","人工透析"],["other","その他"]])}
      ${(S.medical.dev || []).includes("other") ? field("その他の機器の名前", tx("medical.devOther", "機器の名前を書く")) : ""}
      ${field("内蔵バッテリーの持ち時間（確認できたら）", tx("medical.battery", "例：約4時間（説明書で確認）"))}
      ${field("業者の名前", tx("medical.vendor"))}${field("業者の電話番号", tel("medical.vtel"))}
      ${field("訪問看護の名前", tx("medical.nurse"))}${field("訪問看護の電話番号", tel("medical.ntel"))}
      ${field("訪問介護の名前", tx("medical.helper"))}${field("訪問介護の電話番号", tel("medical.htel"))}</div>` : ""}`,
    "名前と年代を入れると、一人ひとりに合わせた備えが出ます。");

  /* ペット */
  h += sec("sec-pets", "2 ペット", `<p class="lead">ペットも、家族として登録します。入力した内容は、防災手帳に載ります。ペットを登録すると、ペット向けの備えが出ます。</p>
    ${DZR ? `<div class="stack">${S.pets.map((p, i) => `<div class="sub" id="m-${p.id}">
      <div class="row memrow"><button class="memhead" data-act="toggleMem" data-id="${p.id}" aria-expanded="${(S.ui.shut || {})[p.id] ? "false" : "true"}"><span class="arw">${(S.ui.shut || {})[p.id] ? "▶" : "▼"}</span><b data-petnameof="${i}">${esc((p.name && p.name.trim()) || ("ペット" + (i + 1)))}</b><span class="tiny memsub" data-subof="p${i}" data-fb="${esc({dog:"犬",cat:"猫",other:"その他"}[p.kind] || "")}">${esc(subText(p.birth) || {dog:"犬",cat:"猫",other:"その他"}[p.kind] || "")}</span></button><span class="grow"></span><button class="linkbtn bad" data-act="delPet" data-i="${i}">削除</button></div>
      <div class="stack membody" ${(S.ui.shut || {})[p.id] ? "hidden" : ""}>
      ${field("名前", tx(`pets.${i}.name`, "例：ミケ"))}
      ${field("種類", selv(`pets.${i}.kind`, p.kind, [["dog","犬"],["cat","猫"],["other","その他"]]))}
      <div class="grid2">${field("性別", selv(`pets.${i}.sex`, p.sex, [["","選ぶ"],["m","オス"],["f","メス"],["unk","分からない"]]))}${field("不妊・去勢", selv(`pets.${i}.neuter`, p.neuter, [["","選ぶ"],["yes","実施"],["no","未実施"],["unk","分からない"]]))}</div>
      ${field("生年月日（タップして、日付を選ぶ）", `<input type="date" data-p="pets.${i}.birth" value="${/^\d{4}-\d{2}-\d{2}$/.test(p.birth || "") ? esc(p.birth) : ""}" min="1980-01-01" max="${new Date().toISOString().slice(0,10)}">` + unkChk("pet_" + p.id + "_birth", "分からない", p.birth))}
      ${field("年齢（生年月日から、自動で出ます）", `<div class="agebox" data-ageofpet="${i}">${ageText(p.birth)}</div>`)}
      ${field("体重", tx(`pets.${i}.weight`, "例：4kg") + unkChk("pet_" + p.id + "_weight", "分からない", p.weight))}
      ${field("マイクロチップ", selv(`pets.${i}.chip`, p.chip, [["","選ぶ"],["yes","あり"],["no","なし"],["unk","分からない"]]))}
      ${p.chip === "yes" ? field("マイクロチップの番号", tx(`pets.${i}.chipNo`, "番号を書く")) : ""}
      ${p.kind === "dog" ? field("鑑札の番号（犬）", tx(`pets.${i}.tag`, "鑑札の番号") + unkChk("pet_" + p.id + "_tag", "分からない", p.tag)) : ""}
      <div class="grid2">${field("ワクチンの種類", tx(`pets.${i}.vac`, "例：狂犬病・混合") + unkChk("pet_" + p.id + "_vac", "分からない", p.vac || p.vacDate))}${field("最近の接種日（年月）", `<input type="month" data-p="pets.${i}.vacDate" value="${esc(p.vacDate || "")}">`)}</div>
      ${field("持病", ta(`pets.${i}.illness`, "あれば書く", 2) + unkChk("pet_" + p.id + "_illness", "なし", p.illness))}${field("飲んでいる薬", ta(`pets.${i}.meds`, "薬の名前や量", 2) + unkChk("pet_" + p.id + "_meds", "なし", p.meds))}${field("アレルギー", tx(`pets.${i}.allergy`, "あれば書く") + unkChk("pet_" + p.id + "_allergy", "なし", p.allergy))}
      ${field("かかりつけの動物病院", tx(`pets.${i}.hosp`, "病院の名前") + unkChk("pet_" + p.id + "_hosp", "なし", p.hosp || p.htel))}${field("動物病院の電話番号", tel(`pets.${i}.htel`))}
      ${field("性格・特徴（人や他の動物が苦手、など）", ta(`pets.${i}.note`, "例：知らない人に吠える", 2) + unkChk("pet_" + p.id + "_note", "なし", p.note))}<button class="btn ghost block closeb" data-act="closeBlock" data-id="${p.id}" data-card="m-${p.id}">▲ 閉じる</button></div></div>`).join("")}
      <button class="btn ghost block" data-act="addPet">＋ ペットを追加する</button></div>` : petView() + `<button class="btn ghost block" data-act="inGo" data-go="pzAdd">＋ ペットを追加する</button>`}`,
    "名前・種類・マイクロチップ・ワクチン・病院を入れておくと、はぐれた時や避難所で役に立ちます。");

  /* 住まいと場所 */
  {
  /* 建物 */
  const b = S.bldg, sm = bldgSummary(), bo = bldgOpts();
  h += sec("sec-bldg", "3 自宅の建物", `
${DZR ? `    ${field("住まい", radios("housing", HOUSING, {col:true, blk:true}))}
    ${S.housing.endsWith("mansion") ? `<div class="grid2">${field("何階建て", selv("housingTotal", S.housingTotal, [["","選ぶ"]].concat(Array.from({length:60}, (_, i) => [i+1, (i+1) + "階建て"]))))}${field("何階に住んでいる", selv("housingFloor", S.housingFloor, [["","選ぶ"]].concat(Array.from({length:60}, (_, i) => [i+1, (i+1) + "階"]))))}</div>` : ""}
    ${field("構造", selv("bldg.structure", b.structure, STRUCT))}${b.structure === "other" ? field("どんな構造か（分かれば書く）", tx("bldg.structureOther", "例：木造と鉄骨の混構造")) : ""}
    <div class="grid2">${field("建築確認日の年（西暦）", tx("bldg.year", "例：1985", "number", 'inputmode="numeric"') + unkChk("b_year", "分からない", S.bldg.year))}${field("月", tx("bldg.month", "例：4", "number", 'inputmode="numeric"'))}</div>
    <p class="why">建築確認日は、建築確認済証や検査済証などの書類に書いてあります。建てた年ではなく、この日付で、どの耐震基準で建てられたかが決まります。</p>
    <div class="stdbox">${stdHtml()}</div>
    ${field("建築確認日を、書類で確認できましたか", radsel("bldg.kakunin", [["yes","確認した"],["no","確認できていない"]]))}
    <div class="emph"><b class="sub-h">耐震等級（住宅性能評価書がある家だけ）</b>
      ${selv("bldg.grade", b.grade || "", [["", "選んでください"],["g1","耐震等級1"],["g2","耐震等級2"],["g3","耐震等級3"],["none","評価書がない・分からない"]])}
      <p class="small muted">耐震等級は、住宅性能評価書や、長期優良住宅の書類などで分かります。建築確認日からは分かりません。</p>
      <div class="why">
        <b class="ex-h">旧耐震・新耐震（建築基準法の耐震基準）</b>
        <ul class="howlist"><li><b>旧耐震</b>：1981年5月以前の基準。阪神・淡路大震災では、昭和56年以前に建てられた建物に、多くの被害が見られた（内閣府・国土交通省）。</li>
        <li><b>新耐震</b>：1981年6月以降の基準。震度5強程度ではほとんど損傷せず、震度6強〜7程度でも、人命に危害を及ぼすような倒壊をしないことを目安にしている（内閣府・国土交通省）。</li></ul>
        <b class="ex-h">耐震等級（評価を受けた住宅だけにある）</b>
        <ul class="howlist"><li>2000年4月に始まった住宅性能表示制度（任意）で、評価を受けた住宅だけにある（国土交通省）。</li>
        <li><b>等級1</b>：数百年に一度ぐらいの地震で、倒壊・崩壊しない程度。建築基準法の最低基準。</li>
        <li><b>等級2</b>：等級1の1.25倍の力に耐える。</li>
        <li><b>等級3</b>：等級1の1.5倍の力に耐える。</li></ul>
      </div></div>
    ${S.housing.endsWith("mansion") && S.housing.startsWith("own") ? '<p class="why">マンションの耐震診断・耐震改修は、理事会が検討し、総会で決めて進める（国土交通省）。分からない時は、理事会や管理会社に確認する。</p>' : S.housing.startsWith("rent") ? '<p class="why">賃貸の建物のことは、管理会社や大家さんに確認しないと、分からないことが多い。</p>' : ""}
    ${field("耐震診断", radsel("bldg.diag", [["done","実施"],["not","未実施"],["unk","分からない"]]))}
    ${b.diag === "done" ? field("診断の結果（分かれば）", tx("bldg.diagNote")) : ""}
    ${field("耐震改修", radsel("bldg.retro", [["done","実施"],["not","未実施"],["unk","分からない"]]))}
    ${b.retro === "done" ? field("実施した時期", tx("bldg.retroYear", "例：2015年")) : ""}
    ${S.housing.endsWith("mansion") ? "" : field("増築", radsel("bldg.ext", [["yes","あり"],["no","なし"],["unk","分からない"]]))}
    ${b.ext === "yes" ? field("増築の時期や内容（分かれば）", tx("bldg.extNote")) : ""}
    <div class="sub"><b>確認できていること</b>${sm.ok.length ? `<ul class="howlist">${sm.ok.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">まだありません</p>'}
      <b>確認できていないこと</b>${sm.gap.length ? `<ul class="howlist">${sm.gap.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">ありません</p>'}
      <p class="tiny muted">このアプリは、建物が安全かどうかは判断しません。判断は、専門家に確認してください。</p></div>
    ${b.qual === "g3" ? '<div class="info">耐震等級3の記録があります。建物の安全の判断は、専門家に確認してください。</div>' : ""}
    ${bo.length ? `<div class="stack"><span class="lbl">やることを選ぶ（選ぶと、備えるコトに入ります）</span>${bo.map(o => `<label class="pick"><input type="checkbox" data-set="bpick" data-val="${o.key}" ${S.bpick.includes(o.key) ? "checked" : ""}><span><b>${esc(o.label)}</b></span></label>`).join("")}</div>` : ""}` : bldgView()}`);
  }

  if (DZR) h += sec("sec-places", "3 普段よく過ごす場所", `
    <p class="why">職場や学校など、普段過ごす場所や、よく行く場所があれば、足しましょう。場所によって、災害のリスクが違います。</p>
    <ul class="howlist"><li><b>職場</b>：夫の職場、パート先</li><li><b>学校など</b>：長女の学校、学童、塾・習い事</li><li><b>保育園・幼稚園</b>：次女の保育園</li><li><b>その他の場所</b>：祖父母の家、実家、通院している病院、デイサービス</li></ul>
    <div class="stack">${S.places.map((p, i) => `<div class="sub">
      <div class="row"><b>${p.kind === "work" ? "職場" : p.kind === "school" ? "学校など" : p.kind === "nursery" ? "保育園・幼稚園" : "その他の場所"}</b><span class="grow"></span><button class="linkbtn bad" data-act="delPlace" data-i="${i}">削除</button></div>
      ${field("名前", tx(`places.${i}.label`, p.kind === "work" ? "例：夫の職場" : p.kind === "school" ? "例：長女の学校" : p.kind === "nursery" ? "例：次女の保育園" : "例：祖父母の家"))}
      ${field("だれの場所ですか", selv(`places.${i}.who`, p.who || "", S.family.map(m => [m.id, wzLabel(m)]).concat([["", "家族みんな"]])))}
</div>`).join("")}
      <div class="row"><button class="btn ghost small" data-act="addPlace" data-kind="work">＋ 職場を追加</button><button class="btn ghost small" data-act="addPlace" data-kind="school">＋ 学校などを追加</button><button class="btn ghost small" data-act="addPlace" data-kind="nursery">＋ 保育園・幼稚園を追加</button><button class="btn ghost small" data-act="addPlace" data-kind="other">＋ その他の場所を追加</button></div></div>`);
  if (!DZR){
  const card = (id, title, sub, rows) => { const open = (S.ui.fvOpen || {})[id]; return `<div class="fvcard" id="m-${id}"><button type="button" class="fvhead" data-act="fvToggle" data-id="${id}" aria-expanded="${!!open}"><span class="arw">${open ? "▼" : "▶"}</span><b>${esc(title)}</b><small>${esc(sub)}</small></button>${open ? `<div class="fvbody"><div class="fvsec" style="border-top:0">${dlRows(rows.map(([a, b]) => [a, /未確認|未入力/.test(b) ? "未入力" : b]))}</div></div>` : ""}</div>`; };
  h += sec("sec-drooms", "4 家の中の安全", (S.rooms.length ? `<div class="stack">${roomsSorted().map(r => card(r.id, roomTitle(r), ["safe","exit","sleep","pass"].some(k => r[k] === "unk") && roomDone(r) ? "分からない" : roomDone(r) ? "入力済み" : "まだ", roomRows(r).concat(r.kind === "path" ? [] : [["寝ている場所", SLEEP_ROOM(r) ? ({yes:"レッドゾーンになっている", no:"なっていない", unk:"分からない"}[r.sleep] || "未入力") : "—"]]))).join("")}</div>` : `<p class="small">まだ部屋が入っていません。</p>`) + `<button class="btn ghost block" data-act="inGo" data-go="rzRooms">＋ 部屋を追加する</button>`);
  h += sec("sec-dplaces", "5 災害のリスク", `<p class="small">自宅や、普段よく過ごす場所ごとに、ハザードマップで調べた結果を入れます。</p><div class="stack">${allPlaces().map(p => card("pl-" + p.id, p.id === "home" ? "自宅" : p.label, HAZ.some(([k]) => landOf(p.id)[k] === "unk") ? "分からない" : placeDone(p) ? "入力済み" : "まだ", placeRows(p))).join("")}</div><button class="btn ghost block" data-act="inGo" data-go="rzOpen">＋ 場所を追加する</button>`);
  }

  if (!DZR){
    h = addIn(h);
    h += `<section class="dtredo"><button class="linkbtn" data-act="wzRedo">最初の質問に、もう一度答える</button><p class="tiny muted" style="margin:-6px 4px 0">家族の人数・助けや配慮・ペット・住まい・普段よく過ごす場所が、大きく変わったときに使います。</p></section>`;
  }
  return h;
}


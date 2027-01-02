/* ===== 防災手帳（PDF） =====
   載せる物と順番は、消防庁「わたしの防災サバイバル手帳」の「家族の防災チェック」と、市や東京都の防災手帳・防災カードの記入欄をもとにした（一覧は 17-help.js の「参考にした資料」）。
   大きい番号の見出し（bkT）ごとに、1つの話をまとめる。見た目は src/css/20-book.css。
   書いていない大事な所は、消さずに、手で書けるように線を出す */
const bkLine = '<i class="bk-line"></i>';
let BK_N = 0;
const bkT = (title, art) => { BK_N++; return `<div class="bk-t" data-toc="${esc(title)}"><i>${BK_N}</i><b>${esc(title)}</b>${art ? `<img src="${DT_ART[art]}" alt="">` : ""}</div>`; };
const bkH = (title, note) => `<div class="bk-h"><b>${esc(title)}</b>${note ? `<span>${esc(note)}</span>` : ""}</div>`;
/* 見出しは、いつも1つ目の中身と同じページに置く */
const bkSec = (head, blocks) => blocks.length ? [`<div class="bk-sec">${head}${blocks[0]}</div>`].concat(blocks.slice(1)) : [];
const bkV = v => String(v == null ? "" : v).trim();
/* 1行。［見出し, 中身, 印］。印に line があれば、空の時に線を出す。なければ、空の行は出さない */
const bkRows = rows => rows.filter(x => bkV(x[1]) || /line/.test(x[2] || "")).map(([k, v, c]) => `<div class="bk-r ${(c || "").replace("line", "")}"><span>${esc(k)}</span>${bkV(v) ? `<b>${escTel(v)}</b>` : bkLine}</div>`).join("");
const bkPairs = (cells, cls) => pChunks(cells, 2).map(c => `<div class="bk-2 ${cls || ""}">${c.join("")}</div>`);
const bkQa = rows => rows.map(([t, ls]) => `<div class="bk-qa"><span>${esc(t)}</span>${ls.length ? `<b>${ls.map(escTel).join("<br>")}</b>` : bkLine}</div>`);
const bkHome = k => ((S.evac || {}).home || {})[k] || {};

/* 避難場所。［災害, 行［見出し, 名前］, 注意］。書いてある物は、ハザードマップで「あり」にしていない災害でも、全部出す。
   洪水と土砂災害は、「なし」と分かるまで、書いていなくても出す */
function bkPlaces(){
  const on = kmDs().map(d => KM_HZ[d]), W = {quake:"", flood:(kmQs("fl")[0] || {}).w, landslide:(kmQs("ls")[0] || {}).w};
  Object.keys(KM_HZ).forEach(d => { W[KM_HZ[d]] = (kmQs(d)[0] || {}).w; });
  return EVAC_KINDS.map(([k, n]) => {
    const h = bkHome(k), rows = [], ask = k === "quake" || on.includes(k) || (["flood","landslide"].includes(k) && kmLand(k) !== "no"), mv = k === "naisui" ? "移る所" : "家から";
    if (bkV(h.a) || (ask && (k !== "tsunami" || kmLand("tsunami") === "yes"))) rows.push([mv, bkV(h.a), bkV(h.r)]);
    if (bkV(h.b)) rows.push(["第2候補", bkV(h.b)]);
    S.places.forEach(p => { const e = (S.evac || {})[p.id] || {}, x = e[k] || {}; if (bkV(x.a) || (k === "tsunami" && kmTsPl().includes(p))) rows.push([plName(p) + "から", bkV(x.a)]); if (bkV(x.b)) rows.push([plName(p) + "から（第2候補）", bkV(x.b)]); });
    if (k === "tsunami"){ if (kmV("km.tso") || (on.includes(k) && !kmTsPl().length)) rows.push(["家にいない時", kmV("km.tso")]); if (kmV("km.t4")) rows.push(["津波のあとに集まる所", kmV("km.t4")]); }
    return rows.length ? [k === "fire" ? "大きな火事" : n, rows, k, ask && !kmLand(k) && k !== "quake" && !bkV(h.a) ? "ハザードマップで、まだ確かめていません。" : k === "tsunami" || on.includes(k) || k === "flood" || k === "landslide" ? W[k] : ""] : null;
  }).filter(Boolean);
}
function bkFirst(){
  const B = [], q = S.meet.quake, spot = (n, v, at) => `<div class="bk-spot"><small>${n}</small>${bkV(v) ? `<b>${esc(v)}</b>${at ? `<span>会う所：${esc(at)}</span>` : ""}` : bkLine}</div>`;
  B.push(bkT("災害の時に、まず見る"));
  B.push(...bkSec(bkH("集合場所", "地震の時、家族で集まる所"), [`<div class="bk-2">${spot("第1候補", q.a, kmV("km.d"))}${spot("第2候補（第1候補が使えない時）", q.b, "")}</div>`,
    '<div class="bk-warn">集合場所は、津波から逃げる場所ではありません。津波の時は、家族を待たずに、すぐに、高い所へ。</div>']));
  B.push(...bkSec(bkH("避難場所", "命を守るために、逃げる所。災害ごとにちがう"), bkPlaces().map(([n, rows, k, w]) => `<div class="bk-go"><em class="${k}">${esc(n)}</em><div><div class="bk-gs">${rows.map(([l, v]) => `<div class="bk-g"><small>${esc(l)}</small>${v ? `<b>${esc(v)}</b>` : bkLine}</div>`).join("")}</div>${w ? `<p>${esc(w)}</p>` : ""}</div></div>`)));
  B.push(...bkSec(bkH("避難所", "家に住めない時に、しばらく過ごす所"), [`<div class="bk-2">${spot("第1候補", kmV("km.e"))}${spot("第2候補（入れない時）", kmV("km.e2"))}</div>`]));
  B.push(...bkSec(bkH("電話がつながらない時", "災害用伝言ダイヤル171"), [`<div class="bk-171"><div class="bk-steps"><b>171</b><i>→</i><span>残す時は<b>1</b><br>聞く時は<b>2</b></span><i>→</i><span class="no"><small>家族で決めた番号</small>${bkV(S.msgTel) ? `<b>${escTel(S.msgTel)}</b>` : bkLine}</span></div>
    <div class="bk-ait">${[["あ","あなたの名前","（フルネーム）"],["い","いまいる場所",""],["た","だれと","いっしょか"],["い","痛いところは","あるか"],["よ","予告（これから","どう行動するか）"]].map(([a, t, u]) => `<div><b>${a}</b><span>${t}${u ? "<br>" + u : ""}</span></div>`).join("")}</div>
    <p>伝言は30秒以内。通信設備が壊れた時や携帯・電話が使えない時は、使えません。家に寄れた人は、玄関のドアの内側に、行き先のメモを貼ります。</p>${bkV(S.contactOther) ? `<p>そのほかの知らせ方：<b>${escTel(S.contactOther.trim())}</b></p>` : ""}</div>`]));
  return B;
}
/* 電話番号。形がおかしい番号も、書いたとおりに出す */
function bkPhones(){
  const B = [bkT("電話番号")], D = S.docs, seen = new Set(), tel = (n, t, l, p) => `<div class="bk-tel">${p || ""}<span>${n ? `<b>${esc(n)}</b>` : ""}${l ? `<small>${esc(l)}</small>` : ""}</span>${bkV(t) ? `<em>${escTel(t)}</em>` : ""}</div>`;
  const key = t => telNum(t) || bkV(t), ll = k => [D.ll[k + "_n"], D.ll[k + "_t"], D.ll[k + "_c"]];
  B.push('<div class="bk-3">' + [["119","火事・救急"],["110","警察"],["171","災害用伝言ダイヤル"]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("") + "</div>");
  S.family.forEach(f => seen.add(key(f.tel)));
  B.push(...bkSec(bkH("家族"), bkPairs(S.family.filter(f => bkV(f.tel) || ["adult","senior","teen"].includes(f.age)).map(f => tel(famName(f, S.family.indexOf(f)), f.tel, "", whoPic(f, S.family.indexOf(f)))), "t").filter(x => x.includes("bk-tel"))));
  const kin = [], add = (n, t, l) => { const k = key(t); if (!bkV(n) && !k) return; if (k && seen.has(k)) return; if (k) seen.add(k); kin.push(tel(bkV(n) || "名前なし", t, l)); };
  add(kmV("km.f") || (kmV("km.ft") ? "遠くの人" : ""), kmV("km.ft"), "無事を伝える、遠くの人");
  (S.kin || []).forEach(x => add(x.n, x.t, ""));
  S.family.forEach((f, i) => { if (emWho(f) === "other") add(f.emName, f.emTel, famName(f, i) + "の緊急連絡先"); });
  if (!kmV("km.f") && !kmV("km.ft")) kin.push(tel("", "", "無事を伝える、遠くの人"));
  while (kin.length < 2) kin.push(tel("", "", "親戚・知人"));
  B.push(...bkSec(bkH("親戚・知人"), bkPairs(kin, "t")));
  const pl = S.places.filter(p => p.kind !== "other" || bkV(p.tel)).map(p => tel(plName(p), p.tel, plWho(p) && !plName(p).includes(plWho(p)) ? plWho(p) : ""));
  B.push(...bkSec(bkH("職場・学校・園"), pl.length ? bkPairs(pl, "t") : []));
  const area = [["市区町村の防災の窓口","city"],["町内会・自主防災組織","town"],["近くの消防署","fire"]].map(([l, k]) => [l, ...ll(k)]);
  const li = [["電力","elec"],["ガス","gas"],["水道","water"],["通信","net"]].map(([l, k]) => [l, ...ll(k)]).concat(D.ins.filter(x => x.n || x.t).map(x => ["保険", x.n, x.t]), D.other.filter(x => x.n || x.t).map(x => ["その他", x.n, x.t]));
  const list = (rows, c) => pChunks(rows, 5).map(r => `<div class="bk-list ${c || ""}">${r.map(([k, n, t, c]) => `<div><span>${esc(k)}</span><b>${esc(n || "")}${c ? `<small>お客様番号：${esc(c)}</small>` : ""}</b><em>${escTel(t || "")}</em></div>`).join("")}</div>`);
  B.push(...bkSec(bkH("地域"), list(area, "w")));
  B.push(...bkSec(bkH("電気・ガス・水道・保険など"), list(li)));
  return B;
}
function bkRain(){
  const lv = ((kmQs("r")[0].s.find(s => s.lv) || {}).lv || []).slice().reverse(), old = bkV((S.todo["hinan-info"] || {}).memo), w = kmV("km.w");
  const B = [bkT("避難する時")];
  B.push(...bkSec(bkH("大雨や台風の時の、警戒レベル", "避難を始める合図"), [`<div class="bk-lv">${lv.map(([n, x, y]) => `<div class="l${n}"><b>${n}</b><span>${esc(x.replace(/[｛｝]/g, ""))}</span><small>${esc(y)}</small></div>`).join("")}</div><div class="bk-warn">レベル5まで待つのは、危険です。</div>`]));
  B.push(...bkSec(bkH("わが家が、避難を始める時", "大雨や台風の時"), [`<div class="bk-start">${w || old ? `<b>${[w, old].filter(Boolean).map(escTel).join("<br>")}</b>` : bkLine}</div>`]));
  const go = bkPlaces().filter(x => !["naisui"].includes(x[2])).map(([n, rows, k]) => [n, rows[0][0] === "家から" ? rows[0] : null]).filter(x => x[1]);
  B.push(...bkSec(bkH("避難場所までの行き方と、かかる時間"), go.map(([n, [, v, r]]) => `<div class="bk-way"><span>${esc(n)}</span><b>${esc(v || "")}</b>${r ? `<b>${esc(r)}</b>` : bkLine}</div>`)));
  B.push(`<div class="bk-sec bk-map">${bkH("避難場所までの地図", "手で描くか、地図を貼る。危ない所に印を付ける")}<div></div></div>`);
  return B;
}
function bkPerson(f, i){
  const eats = eatsPicked(f), pl = S.places.filter(p => p.kind !== "other" && (p.whos || [p.who]).includes(f.id)), ep = epiOf(f), pr = pregOf(f), t = f.team || {}, none = k => ynOf(f, k) === "no" ? "なし" : "";
  const home = bkAddr(), conds = f.conds || [], meds = conds.flatMap(c => (c.meds || []).map(m => [m.n, m.dose, m.time].filter(Boolean).join("　"))).filter(Boolean);
  const hs = new Map(); if (mainHospOk(f)) hs.set(bkV(f.mainHosp), bkV(f.mainTel)); else if (bkV(t.doc)) hs.set(bkV(t.doc), bkV(t.docTel));
  if (!f.noPdf) conds.forEach(c => { const h = bkV(c.hosp); if (h && !hs.get(h)) hs.set(h, bkV(c.htel)); });
  const left = prnRows(f) + bkRows([["電話", f.tel, ["baby","nb","milk","wean","toddler","child"].includes(f.age) ? "" : "line"], ["住所", bkV(f.addr) !== home ? f.addr : ""],
    ["職場・学校", pl.map(p => [plName(p), bkV(p.tel)].filter(Boolean).join("　")).join("\n"), ["adult","teen","child"].includes(f.age) ? "line" : ""], ["緊急連絡先", emText(f), "line"]]);
  const right = bkRows([["アレルギー", bkV(f.allergy) || none("allergy"), "line" + (bkV(f.allergy) ? " al" : "")]].concat(ep.has === "yes" ? [["エピペン", [ep.place, ep.exp ? "期限 " + ep.exp : ""].filter(Boolean).join("　") || "あり", "al"]] : [],
    f.noPdf ? [] : [["持病", conds.map(c => c.n).filter(Boolean).join("、") || none("cond"), "line"], ["飲んでいる薬", meds.join("\n") || none("cond"), "line"]],
    [["かかりつけの病院", [...hs].map(x => x.filter(Boolean).join("　")).join("\n"), "line"]],
    pr.state === "pregnant" ? [["産院", [pr.hosp, pr.htel].filter(Boolean).join("　"), "line"]] : [],
    [["必要な配慮", careOf(f)], ["食べるもの", (!eats.length || (eats.length === 1 && eats[0] === "usual")) ? "" : eats.map(eatsName).join("・")],
     ["ミルク", eatsOf(f).includes("milk") && Number(f.mlOnce) && Number(f.mlTimes) ? "1回" + f.mlOnce + "ml × 1日" + f.mlTimes + "回" : ""]],
    TEAM.filter(([k]) => bkV(t[k]) || bkV(t[k + "Tel"])).map(([k, l]) => [l, [t[k], t[k + "Tel"]].filter(Boolean).join("　")])));
  return `<div class="bk-per"><div class="bk-ph">${whoPic(f, i)}<b>${esc(famName(f, i))}</b><small>${[f.ageSet === false || AGE_SHORT[f.age] === famName(f, i) ? "" : AGE_SHORT[f.age], SEX_L[f.sex] || ""].filter(Boolean).join("・")}</small></div><div class="bk-pc"><div>${left}</div><div class="md">${right}</div></div></div>`;
}
const bkAddr = () => bkV((S.family.find(f => bkV(f.addr)) || {}).addr);
function bkFamily(){
  const B = [bkT("家族のこと", "sec-family"), `<div class="bk-box">${bkRows([["家の住所", bkAddr(), "line"]])}</div>`].concat(S.family.map(bkPerson));
  if (S.care.medical){ const ts = medTels(), pl = planRows();
    B.push(...bkSec(bkH("医療機器", "停電した時に見る"), [`<div class="bk-box md">${bkRows([["使っている機器", medDevs(), "line"], [pl[0][1], pl[0][2], "line"]].concat(ts.length ? ts.map(x => [x[1], x[2]]) : [["医療機器の会社", "", "line"], ["訪問看護", "", "line"]], pl.slice(1).map(x => [x[1], x[2]])))}</div>`])); }
  if (hospOld()) B.push(`<div class="bk-box md">${bkRows([["産院・医療機関", [S.hosp.n, S.hosp.t].filter(Boolean).join("　")]])}</div>`);
  { const old = bkV((S.todo["d-with"] || {}).memo);
    B.push(...bkSec(bkH("避難に、手助けがいる人の動き方"), goRows().map(([n, r]) => `<div class="bk-box"><div class="bk-ph"><b>${esc(n)}さん</b></div>${bkRows(r.filter(x => x[0] !== "どこへ"))}</div>`).concat(old ? [`<div class="bk-box">${bkRows([["そのほかに決めたこと", old]])}</div>`] : []))); }
  if (readRows().length) B.push(...bkSec(bkH("避難所で伝えること・すること"), bkPairs(readGroups().map(g => `<div class="bk-box"><div class="bk-rt">${esc(g.who)}${g.names ? `<small>${esc(g.names)}</small>` : ""}</div>${g.rows.flatMap(x => x.s).map(l => `<div class="bk-li">${esc(l)}</div>`).join("")}</div>`))));
  return B;
}
function bkRules(){
  const B = [bkT("家族で決めたこと")], km = kmPdf(/^km\.(e2?|tso|t4|w|r)$|^todo\.hinan-info\./), D = S.docs, role = kmV("km.r");
  B.push(...bkSec(bkH("家族の役割", "地震の揺れがおさまったら、だれが何をするか"), [role ? `<div class="bk-box">${nl(role)}</div>` : S.family.length > 1 ? `<div class="bk-box">${bkRows(S.family.filter(f => !["nb","milk","wean","toddler"].includes(f.age)).map(f => [famName(f, S.family.indexOf(f)), "", "line"]))}</div>` : ""].filter(Boolean)));
  B.push(...bkSec(bkH("大事な物の置き場所"), [`<div class="bk-box">${bkRows([["非常持ち出し袋", S.stash.bag, "line"], ["備蓄（水・食べ物・トイレ）", S.stash.stock, "line"], ["本人確認書類", D.idp, "line"]].concat(D.ins.some(x => bkV(x.p)) ? D.ins.filter(x => bkV(x.p)).map(x => ["保険の証券" + (bkV(x.n) ? "（" + x.n + "）" : ""), x.p]) : [["保険の証券", "", "line"]]))}</div>`]));
  B.push(...bkSec(bkH("決めたこと"), bkQa(km.concat(bookNotes()))));
  WORST.forEach(([k, n]) => B.push(...bkSec(bkH("最悪の状況：" + n), S.worst[k].map(x => `<div class="bk-box">${bkRows([["いつ", x.when || "—"], ["だれがどこにいる時", x.text || "—"]].concat(S.family.map((f, j) => [famName(f, j), (x.acts || {})[f.id] || "—"])))}</div>`))));
  [["家族で話し合ったこと", S.talkNote], ["避難所のメモ", S.shelterNote], ["帰宅方法の話し合い", S.kaeriNote]].forEach(([t, v]) => { if (bkV(v)) B.push(...bkSec(bkH(t), [`<div class="bk-box">${nl(v)}</div>`])); });
  return B;
}
const bkPets = () => S.pets.map((pt, i) => `<div class="bk-pet"><div class="bk-pi"><div class="bk-ph"><b>${esc(pt.name || "ペット " + (i + 1))}</b></div>${bkRows(petRows(pt).map(([k, v]) => [k, v, /犬/.test(k) && pt.kind !== "dog" ? "" : "line"]))}</div><div class="bk-photo"><div>顔の写真を貼る</div><div>全身の写真を貼る</div></div></div>`);
function bkRisk(){
  const B = allPlaces().map(p => { const l = landOf(p.id), g = v => HAZ.filter(([k]) => l[k] === v).map(h => h[1]).join("、"), e = HAZ.filter(([k]) => !l[k]).map(h => h[1]).join("、"), all = HAZ.every(([k]) => !l[k]);
    const pn = (l.probNum && String(l.probNum).trim()) ? String(l.probNum).trim().replace(/[%％]$/, "") + "%" : l.prob ? PROB_L[l.prob] : "";
    return `<div class="bk-risk${S.places.length ? "" : " one"}"><div class="bk-ph"><b>${esc(p.label)}</b></div>${bkRows([["危険あり", g("yes"), "al"], ["色なし", g("no")], ["分からない", g("unk")], [NOTYET, all ? "ハザードマップ" : e, "no"],
      ["想定震度", [l.shindo ? SHINDO_L[l.shindo] : "", l.nankai ? "南海トラフ " + SHINDO_L[l.nankai] : ""].filter(Boolean).join("／") || "未確認"], ["土地", l.terrain ? TERRAIN_L[l.terrain] : "未確認"], ["30年以内の確率", pn || "未確認"]])}</div>`; });
  const rm = S.rooms.filter(r => (r.red || []).length || r.safe || r.pass);
  return bkSec(bkT("わが家の危険", "sec-dplaces") + bkH("災害の危険"), S.places.length ? bkPairs(B) : B)
    .concat(bkSec(bkH("家の中の危険", "家具が倒れたり、物が落ちたりする所"), pChunks(rm, 6).filter(x => x.length).map(c => `<div class="bk-box">${bkRows(c.map(r => [roomTitle(r), redText(r) + (r.kind === "path" ? "　／　" + safeText(r) : "")]))}</div>`)));
}
function blocksBook(){
  BK_N = 0;
  const B = [...bkFirst(), PB, ...bkPhones(), PB, ...bkRain(), PB, ...bkFamily(), ...bkRules()];
  if (S.pets.length) B.push(...bkSec(bkT("ペットのこと", "sec-pets"), bkPets()));
  B.push(...bkRisk());
  B.push(`<div class="bk-sec bk-memo">${bkT("メモ")}<div></div></div>`);
  return B;
}
/* ページを分けたあとに、地図の枠とメモの線をページの下まで伸ばし、表紙に「もくじ」を入れる */
function bkFinish(pages){
  const left = (pg, e) => pg.querySelector(".pp-body").getBoundingClientRect().bottom - e.getBoundingClientRect().top - 12;
  pages.forEach(pg => { const m = pg.querySelector(".bk-map>div:last-child"), n = pg.querySelector(".bk-memo>div:last-child");
    const a = pg.querySelector(".ml-add"); if (a) a.insertAdjacentHTML("beforeend", mlBlank.repeat(Math.max(0, Math.min(9, Math.floor((left(pg, a) - a.offsetHeight) / 29)))));
    if (m) m.style.height = Math.max(200, left(pg, m)) + "px";
    if (n) n.innerHTML = "<i></i>".repeat(Math.max(3, Math.floor(left(pg, n) / 32))); });
  const t = pages[0].querySelector(".bk-toc"); if (t) t.innerHTML = pages.flatMap((pg, i) => [...pg.querySelectorAll("[data-toc]")].map(e => `<div><i>${e.querySelector("i").textContent}</i><b>${esc(e.dataset.toc)}</b><span>${i + 1}ページ</span></div>`)).join("");
}
function bkCover(stage){
  const p = document.createElement("div"); p.className = "pdfpage bk bk-cover";
  p.innerHTML = `<img class="sky" src="${DT_ART.top}" alt=""><img class="ring" src="${DT_ART.logo}" alt="">
    <h1>防災手帳</h1><div class="bk-sub">${APP_NAME}</div>
    <div class="bk-toc"></div>
    <div class="bk-date"><span>${stamp()} 作成</span><span>見直した日<i></i></span></div><div class="bk-priv">家族の電話番号や持病・薬が入っています。<br>他の人に渡す前に、載せてよいか確認してください。</div>
    <div class="bk-org">${ORG}</div><img class="land" src="${fpSrc("scene")}" alt=""><img class="lfl" src="${fpSrc("l")}" alt=""><img class="lfr" src="${fpSrc("r")}" alt="">`;
  stage.appendChild(p); return p;
}

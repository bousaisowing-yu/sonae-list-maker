/* ===== チュートリアル（最初に、ボタンの使い方を教える）と、ミッション（わが家の分を、本当に入れる） ===== */
/* この2つは、別の物（2027-01-02に本人が決めた）。
   【チュートリアル】ホーム（最初の質問のあと）・備えるコト・備えるモノを、初めて開いた時に1回だけ、順番に教える。ほかの画面には出さない（2027-01-02に本人が決めた）
   ・急に始めない。最初の質問のあとは、種をまいた画面に「次に、アプリの使い方を…」と「はじめる」「あとで」を出す（2027-01-02）。始まる前に、何のページかを伝える案内を1枚出す（tourHello。本人「急に始まるから、なんか説明が欲しい」）。「あとで」を押したら、もう出さず、「使い方」から見られると伝える
   ・1つの場面に、明るい所を1つと、短い文を1つだけ
   ・教えるのは、そのページでできる操作とボタンだけ。数や期限を実際に入れること、期限がどこに出るかは、ミッションでやる（2027-01-02に本人が決めた）
   ・「追加」と「はずす」は、押して、その画面を開いた所で説明する（本人「そのまま説明したらいい」）。見終わったら、案内のボタンが、本物の「閉じる」「終わる」を押す（go, nx）。続きの場面（c:1）は、数に入れない
   ・本物のボタンを本当に押す。押したあとの動きは、本物とまったく同じにする。小さな画面を勝手に閉じたり、一覧を勝手に切りかえたりしない（本人「実際と違うから難しい」「パッと切り替わりすぎ」）
   ・押したら、案内をいったん消して、本物の変化をそのまま見せる。少し待ってから、次の案内を、ふわっと出す（T_SEE）
   ・案内の間は、明るい所しか押せない
   ・終わったら、全部始める前に戻す（tourBack）。案内の間は保存もしない（03 の saveNow）ので、途中で閉じても、入力は変わらない
   ・ミッションとは、つなげない（2027-01-02に本人が決めた）。それぞれ別に始まり、別に終わる。ミッションをしている画面では、チュートリアルを始めない
   ・光る枠は、画面の端からではなく、本物のボタンとの差で置く（tourPut）。iPhoneでは、キーボードを閉じたあとなどに、画面に固定した物（position:fixed）だけが上にずれることがあり、固定した幕の上に置くと、ボタンとずれた（2027-01-02、本人の写真）
   ・最後まで見るか、「とばす」を押すと、S.ui.tour[画面] に印が付いて、もう出ない。途中でアプリを閉じた時は、次に開いた時に、最初から出る
   ・案内が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。「使い方」の画面から、もう一度できる（tourAgain）
   1つの場面 = {at:明るくする所, t:文, tap:1 ならそこを押して進む（ない時は「次へ」）, pre:場所を探す前に、画面を整える, sh:小さな画面の中, to:一緒に明るくする、もう1つの所, go:案内のボタンで押す、本物のボタン, nx:案内のボタンの文字, c:1 なら前の場面の続き}。at が見つからない場面は、とばす
   【ミッション】アプリの操作を、わが家の分を入れながら覚える。「備えるコトを1つやる」のような、備えそのものは入れない（備えるコトと被るため。2027-01-02に本人が決めた）
   ・ホームに、1行だけ出す（場所は本人が決めた。msHome）。押すと、9つの一覧が開き、好きなものから始められる（2027-01-02に本人が決めた。msList）。選ぶと、その画面へ行き、上に、することを出す（msBar）。押す所は黄色でふちどる（msRing）
   ・入れた物は、本当のリストに残る。できたら、✓ の小さな画面を出し、一覧へもどれるようにする（msClear）。次を勝手に始めない
   ・画面はおおわない。自由に使える。自分から先にやった分も、できたことになる
   ・無理にさせない。「今はない」は、できたことに数える。「あとで」は、やめて一覧へもどる。終わったものも、もう一度できる（入力してあることで終わりになる物は、のぞく）
   ・「備えているモノを、登録しよう」ができたら、期限がどこに出るか、近くなるとどうなるかを、入れた物で見せてから ✓ を出す（MISSION の after）。見せるための期限は、終わったら元に戻す
   ・足す・外す・順番を変える時は、MISSION の行を、足す・消す・並べかえるだけでよい
   ・S.ui.ms = {d:できたミッション, n:「今はない」にした物, on:今しているミッション, b:始めた時の入力の印, off:1 なら出さない} */
const T_OPEN = 1000, T_SEE = 900, T_TOAST = 1700, T_IN = 300;   /* 変化を見せる時間（下に知らせが出る時は長く）、案内が出る時間 */
const tq = s => document.querySelector(s), T_X = () => [...document.querySelectorAll("#sheet .shft .btn")].find(e => e.textContent.replace(/[\u200b\u2060]/g, "") === "閉じる"), tVt = on => () => tq(`#app .vtabs .vt${on ? ".ok" : ":not(.ok)"}`);
const mRow = k => { const e = tq(`#app .vpanel .okb[data-k="${k}"]`) || tq(`#app .vpanel [data-id="k|${k}"]`); return e && (e.closest(".nrow") || e); };
/* 追加とはずす。押して、開いた所で説明する。光らせるのは、上から3つまで */
const T_TOP = s => [() => tq(s), () => [...document.querySelectorAll(s)].slice(0, 3).pop()];
const T_HEAD = w => { const [a, a3] = T_TOP("#sheet .addl .lrow, #sheet .shbody .kcat, #sheet .shbody > *"), [c, c3] = T_TOP("#app .vpanel .cutr"); return [
  {at:() => tq("#app .vpanel .lsec h3 .addb:not(.cuth)"), tap:1, t:`リストにない${w}は、<br><b>追加</b>を押します`},
  {c:1, sh:1, at:a, to:a3, go:T_X, nx:"閉じる", t:`この中から、わが家に<br>必要な${w}を<b>追加</b>します`},
  {at:() => tq("#app .vpanel .lsec h3 .cuth"), tap:1, t:`いらない${w}は、<br><b>はずす</b>を押します`},
  {c:1, at:c, to:c3, go:() => tq("#app .vpanel .cuth.on"), nx:"終わる", t:`わが家にはいらない${w}を、<br>ここで<b>はずします</b>`}]; };
const TOUR = {
    home: () => S.family.length && [
    {at:() => tq("#app .seedcard .seedimg"), t:"備えるほど、<br><b>防災の種</b>が育ちます"},
    {at:() => tq("#app .seedcnt [data-tab=data]"), t:"<b>わが家のデータ</b>を押すと、<br>わが家のデータを入力できます"},
    {at:() => tq("#app .tabbar [data-tab=koto]"), to:() => tq("#app .tabbar [data-tab=mono]"), t:"<b>備えるコト</b>と<b>備えるモノ</b>は、<br>ここから開けます"},
    {at:() => tq("#app #sec-line"), t:"困った時は、<br><b>防災Sowingの公式LINE</b>に相談"},
    {at:() => tq("#app .sosbig"), t:"<b>災害の時に使える</b>ものを、<br>まとめています"}]
    /* 最後は、ミッションの行を指して終わるだけ。ミッションは、自動では始めない（本人の言葉 2027-01-02）。行が出ていない時は、なし */
    .concat(msHome().includes("msline") ? [{at:() => tq("#app .msline"), t:"まずは、<br><b>ミッション</b>をやってみよう"}] : []),
  koto: () => {
    /* 「完了」があるコトで見せる（入力の画面へ行くコトには、「完了」がない） */
    const ids = [...document.querySelectorAll("#app .vpanel .kcard")].map(e => e.id.slice(3)), b = ids.find(i => i !== "ask-all" && !/data-act="(goto|kmOpen)"/.test((kotoSheet(i) || {}).body || "")), i = b || ids[0]; if (!i) return null;
    return [
      {at:() => tq(`#kc-${i} .kopen`), tap:1, t:"<b>名前</b>を押すと、<br>やるコトが見られます"},
      Object.assign({c:1, sh:1, at:() => { const l = [...document.querySelectorAll("#sheet .shbody .howlist")], e = l.find(x => x.parentNode.textContent.replace(/[\u200b\u2060]/g, "").trim().startsWith("何をするか")) || l.pop(); return e ? e.parentNode : tq("#sheet .shbody"); }, t:"ここを見ながら、<br>実際にやってみます"}, b ? {} : {go:T_X, nx:"閉じる"})]
      .concat(b ? [{sh:1, at:() => tq("#sheet .kst label:last-of-type") || tq("#sheet button.kst") || T_X(), go:T_X, nx:"閉じる", t:"ぜんぶできたら、<br><b>完了</b>を押します"}] : [], T_HEAD("コト"), [{at:tVt(1), t:"完了したコトは、<br><b>ここ</b>に移ります"}]); },
  mono: () => {
    /* 聞かれることが少ない物で見せる（飲料水なら、数と期限の2つ） */
    const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .nrow .okb:not(.plus)")].map(e => all.find(x => x.key === e.dataset.k)).filter(r => r && !r.custom), r = l.find(x => !stockKind(x) && hasQ(x) && hasExp(x)) || l.find(x => askSteps(x).length > 1) || l[0]; if (!r) return null;
    const k = r.key, L = askSteps(r), w = [["q", "数"], ["exp", "期限"]].filter(x => L.includes(x[0])).map(x => `<b>${x[1]}</b>`).join("や");
    return [
      {at:() => tq("#app .mtabs"), t:"備えるモノは、<br><b>3つ</b>に分かれています"},
      {at:() => tq(`#app .vpanel .nrow .lname[data-id="mn${k}"] .lnm`), tap:1, t:"<b>名前</b>を押すと、<br>説明が読めます"},
      {c:1, sh:1, at:() => tq("#sheet .shbody .kwhy") || tq("#sheet .shbody"), go:T_X, nx:"閉じる", t:"なぜ必要かが、<br>ここで分かります"},
      {at:() => tq(`#app .vpanel .okb[data-k="${k}"]`), tap:1, t:"家に用意できたら、<br><b>○</b>を押します"},
      {c:1, sh:1, at:() => tq("#sheet .shbody"), go:T_X, nx:"閉じる", t:`ここで、${w ? w + "を<br>" : ""}登録できます`}]
      .concat(T_HEAD("モノ"), [{at:tVt(1), t:"登録したモノは、<br><b>ここ</b>で見られます"}]); }
};
/* 登録したあとに、入れた物で見せる。期限が近くなった時の見え方は、期限を10日後に変えて見せる（本物の知らせが、そのまま出る） */
function tourExp(){
  const pl = S.ui.mtab || "s", d = monoRowsAll().filter(x => rowDone(x, "")), r = d.find(x => x.pl === pl && hasExp(x)) || d.find(hasExp) || d.find(x => x.pl === pl) || d[0]; if (!r) return null;
  const has = rowItems(r).length, q = has && hasQ(r), ex = has && hasExp(r), near = () => { const x = rowItems(r).slice(-1)[0], d = new Date(); d.setDate(d.getDate() + 10); if (x) x.exp = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); render(true); };
  return {pl:r.pl, l:[
    {at:tVt(1), tap:1, t:`登録できました。<br><b>「${W_DONE}」</b>を押します`},
    {pre:() => { if (S.ui.mfold && Object.keys(S.ui.mfold).length){ S.ui.mfold = {}; render(true); } }, at:() => mRow(r.key), t:`登録したモノ${q || ex ? `の<b>${[q && "数", ex && "期限"].filter(Boolean).join("と")}</b>` : ""}は、<br>ここに出ます`}]
    .concat(ex ? [{pre:near, at:() => tq("#app .need .expln"), t:`期限の<b>${(EXP_WHEN.find(x => x[0] === String(S.expFrom)) || EXP_WHEN[2])[1]}</b>になると、<br>ここと、<b>ホーム</b>の一番上に出ます`}] : [])};
}
/* ミッション = {id:印, n:名前, at:{画面:[すること, 黄色でふちどる所]}（最初の画面へ行く）, no:"今はない" か "あとで"（ない時は出さない）, have:もうできているか}。
   have がない物は、その操作をした所で msDid(印) を呼ぶと、できたことになる */
const MISSION = [
  {id:"data", n:"わが家のデータを、入れてみよう", no:"あとで", at:{home:["<b>わが家のデータ</b> を押します", ".seedcnt [data-tab=data]"], data:["見出しを押して、分かる所を入れます", ""]}, have:() => dataTenths() >= 5 || (!!msS().b && msS().on === "data" && S.ui.tab === "data" && msSig() !== msS().b)},
  {id:"mono-reg", n:"備えているモノを、登録しよう", no:"あとで", at:{mono:["家にあるモノの <b>○</b> を押します", ".vpanel:not(.ok) .okb:not(.on):not(.plus) svg"]}, have:() => activeRows().some(r => rowDone(r, "")), after:tourExp},
  {id:"mono-add", n:"備えるモノを、追加しよう", no:"今はない", at:{mono:["リストにないけれど、わが家に必要なモノを、<b>追加</b>から選びます", ".lsec h3 .addb:not(.cuth)"]}},
  {id:"mono-cut", n:"備えるモノを、はずしてみよう", no:"今はない", at:{mono:["わが家にはいらないモノを、<b>はずす</b>から選びます", ".lsec h3 .cuth:not(.on)", "ここには、はずせるモノがありません"]}},
  {id:"koto-add", n:"備えるコトを、追加しよう", no:"今はない", at:{koto:["リストにないけれど、わが家に必要なコトを、<b>追加</b>から選びます", ".lsec h3 .addb:not(.cuth)"]}},
  {id:"koto-cut", n:"備えるコトを、はずしてみよう", no:"今はない", at:{koto:["わが家にはいらないコトを、<b>はずす</b>から選びます", ".lsec h3 .cuth:not(.on)", "ここには、はずせるコトがありません"]}},
  {id:"sos", n:"「災害の時に使う」を、開いてみよう", no:"あとで", at:{home:["この画面の一番下の、<b>災害の時に使う</b> を押します", ".sosbig"]}},
  {id:"send", n:"家族に、送ってみよう", no:"あとで", at:{menu:["<b>家族に送る</b> を押します", ".mnrow[data-tab=send]"], send:["<b>送る</b> を押して、送る人を選びます", ".fsbox .btn"]}},
  {id:"book", n:"防災手帳を、印刷してみよう", no:"あとで", at:{menu:["<b>印刷する</b> を押します", ".mnrow[data-tab=export]"], export:["<b>防災手帳</b> を押して、PDFを作ります", "[data-act=pdf][data-kind=book]"]}}];
const tour = {page:"", i:0, l:[], h:0, s:null, bak:"", dr:"", end:null, now:false};
const tourOn = () => !!tour.page, msOn = () => !!document.getElementById("mis"), msS = () => Object.assign({d:[], n:[], on:"", b:"", off:0}, S.ui.ms), msSet = o => { S.ui.ms = Object.assign(msS(), o); };
const msDone = m => msS().d.includes(m.id) || !!(m.have && m.have()), msCnt = () => MISSION.filter(msDone).length, msNm = m => m.n.replace("、", "、<wbr>");
const msLeft = () => MISSION.length - msCnt();
const msNow = () => MISSION.find(m => m.id === msS().on);
/* 家族や住まいの入力が変わったかを見る印（リストや画面の開き具合は入れない） */
const msSig = () => gotSig(JSON.stringify(Object.assign({}, S, {ui:0, mono:0, todo:0, seedTop:0, customMono:0, customKoto:0})));
/* ホームに出す1行（13 の screenHome）。押すと、一覧が開く。今しているミッションで、ホームで押す物がある時は、することを出す。全部終わったら出さない */
function msHome(){ const w = msNow(); return !S.family.length || msS().off ? "" : w && !msDone(w) && w.at.home ? msBar("home") : !msLeft() ? "" : `<div class="msline"><button type="button" data-act="msList" aria-haspopup="dialog"><span><b>ミッション<em>${msCnt()}／${MISSION.length}</em></b><strong>好きなものから、<wbr>やってみよう</strong></span><i aria-hidden="true">›</i></button><button type="button" class="x" data-act="msOff" aria-label="ミッションを、出さないようにする">×</button></div>`; }
/* 9つの一覧。終わったものには ✓ */
function msOpen(){
  const has = m => !!(m.have && m.have());
  msBox("msl", "ミッションの一覧", `<h2>ミッション<em>${msCnt()}／${MISSION.length}</em></h2><p>好きなものから、できます</p><div class="mslist">${MISSION.map(m => { const d = msDone(m), n = d && !has(m) && msS().n.includes(m.id); return `<button type="button" data-id="${m.id}" class="${d ? "on" : ""}"${has(m) ? " disabled" : ""}><i aria-hidden="true">${d ? "✓" : ""}</i><span>${msNm(m)}</span>${d ? `<small>${n ? "今はない" : "できた"}</small>` : `<u aria-hidden="true">›</u>`}</button>`; }).join("")}</div><button type="button" class="mslater">閉じる</button>`);
  document.querySelectorAll("#mis .mslist button").forEach(b => b.onclick = () => { msHide(); ACT.msGo({dataset:{id:b.dataset.id}}); }); tq("#mis .mslater").onclick = msHide;
}
/* ミッションをしている間、画面の上に出す（コトとモノは一覧のすぐ上、ほかは 07 の shell） */
function msBar(p){ const m = msNow(), a = m && m.at[p]; return !a || tourOn() ? "" : `<div class="msbar"><div><b>ミッション</b><strong>${msNm(m)}</strong><p>${a[0]}</p>${m.no ? `<button type="button" class="msno" data-act="msNo">${m.no}</button>` : ""}</div><button type="button" class="x" data-act="msStop" aria-label="ミッションをやめる">×</button></div>`; }
function msRing(){
  const m = msNow(), a = m && !tourOn() && m.at[S.ui.tab]; if (!a || !a[1]) return; const l = document.querySelectorAll("#app " + a[1].split(",").join(",#app ")); l.forEach(e => e.classList.add("msrg"));
  const p = tq("#app .msbar p"); if (!l.length && a[2] && p){ p.textContent = a[2]; jwWrap(p); }   /* 押す所がない時（はずせる物が、もうないなど）は、そう伝える。「今はない」で終われる */
}
const msTop = () => { const e = tq(".msbar"); if (e) WIN_TO({left:0, top:Math.max(0, scrollY + e.getBoundingClientRect().top - barBottom() - 10), behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); };
/* その操作をした所で呼ぶ（追加 16g・08、はずす 16-fit-list、送る 18b、PDF 19-pdf） */
function msDid(id){ if (tourOn() || !MISSION.some(m => m.id === id)) return; if (!msS().d.includes(id)){ msSet({d:msS().d.concat(id)}); save(); } msSee(); }
/* 画面を描くたびに、今のミッションができたかを見る（16f の ntipSee）。本物の変化と知らせを見せてから、✓ を出す */
let MS_H = 0;
function msSee(){
  clearTimeout(MS_H); msRing(); if (S.ui.tab === "sos" && !tourOn() && !msS().d.includes("sos")){ msSet({d:msS().d.concat("sos")}); save(); }
  const m = msNow(); if (!m || tourOn() || msOn() || !msDone(m)) return;
  const f = () => { if (msNow() !== m || tourOn() || msOn()) return; if (!ntip.page || sheetId() || S.ui.cut || document.querySelector(TIP_BUSY)){ MS_H = setTimeout(f, 500); return; }
    const x = m.after && m.after(); if (!x) return msClear(m); if (S.ui.tab !== "mono") go("mono"); flushSave(); tourGo("mono", () => { S.ui.mtab = x.pl; S.ui.mdone = false; return x.l; }, () => msClear(m)); };
  MS_H = setTimeout(f, sheetId() ? 500 : 2200);
}
/* ミッションの小さな画面（できた時と、一覧） */
function msBox(c, name, html){
  msHide(); const o = document.getElementById("toast"), e = document.createElement("div"); if (o) o.style.display = "none"; ntipHide(); e.id = "mis"; e.className = c; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", name);
  e.innerHTML = `<div class="msbox" tabindex="-1">${html}</div>`; document.body.appendChild(e); jwWrap(e); document.getElementById("app").inert = true; e.querySelector(".msbox").focus({preventScroll:true});
}
function msHide(){ const e = document.getElementById("mis"); if (e){ e.remove(); document.getElementById("app").inert = false; } }
function msClear(m){
  msSet({d:[...new Set(msS().d.concat(m.id))], on:""}); save(); render(true); const n = msLeft(), h = n ? "クリア！" : "ぜんぶクリア！";
  msBox("", h, `<i class="msok" aria-hidden="true">✓</i><h2>${h}</h2><p>${n ? msNm(m) : "アプリの使い方は、ばっちりです"}</p>${n ? `<button type="button" class="btn block msgo">ほかのミッションを見る</button>` : ""}<button type="button" class="${n ? "mslater" : "btn block mslater2"}">閉じる</button>${n ? `<p class="msat">ミッションは、ホームにあります</p>` : ""}`);
  if (n) tq("#mis .msgo").onclick = msOpen; tq("#mis .mslater,#mis .mslater2").onclick = msHide;
}
/* 家族からもらったリンクのページ（KP）では出さない。「ホーム画面に追加すると、次からアイコンで開けます」を先に見てもらう。アイコンから開いた時に出る */
function tourDue(p){ return !KP && !!TOUR[p] && !(S.ui.tour || {})[p] && !(msNow() && msNow().at[p]); }
/* ntipTry（16f-name-tip.js）が、ほかの小さな画面がない時に呼ぶ。チュートリアルを出せた時は true */
function tourStart(p){
  if (tourOn() || msOn()) return true; if (!tourDue(p)) return false;
  const now = tour.now; tour.now = false; return !!TOUR[p]() && (now && p === "home" ? tourRun(p) : tourHello(p));   /* 一覧が空の時などは、出さない */
}
/* ホームは、種をまいた画面（07 の wzResPop）に同じ案内があるので、そこで「はじめる」を押した時は、すぐ始める（tour.now）。ここの案内が出るのは、前から使っている人や、「使い方」からもう一度見る時 */
const T_HELLO = {home:["アプリの使い方を、<br>かんたんに紹介します", ""], mono:["ここは、家に備えるモノの<br>ページです", "ボタンの使い方を、<br>かんたんに説明します"], koto:["ここは、家でやっておくコトの<br>ページです", "ボタンの使い方を、<br>かんたんに説明します"]};
/* 終わってすぐは、Safari の「消えることがある」の吹き出し（04b）を出さない（ホームのミッションの行にかぶるため）。次に開いた時に出る */
const tourLater = p => { TIP_SEEN = true; S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1}); save(); render(true); toast("「使い方」から、いつでも見られます"); };
function tourHello(p){
  const [h, t] = T_HELLO[p], o = document.getElementById("toast"), e = document.createElement("div"); if (o) o.style.display = "none"; ntipHide(); e.id = "mis"; e.className = "hello"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "使い方の案内");
  e.innerHTML = `<div class="msbox" tabindex="-1"><h2>${h}</h2>${t ? `<p>${t}</p>` : ""}<button type="button" class="btn block msgo">はじめる</button><button type="button" class="mslater">あとで</button></div>`;
  e.querySelector(".msgo").onclick = () => { msHide(); tourRun(p); };
  e.querySelector(".mslater").onclick = () => { msHide(); tourLater(p); };
  document.body.appendChild(e); document.getElementById("app").inert = true; e.querySelector(".msbox").focus({preventScroll:true}); return true;
}
function tourRun(p){
  return tourGo(p, () => { const k = p === "mono" ? "mdone" : "kdone";
    if (S.ui.cut || S.ui[k] || (p === "mono" && (S.ui.mtab || "s") !== "s")){ S.ui.cut = null; S.ui[k] = false; if (p === "mono") S.ui.mtab = "s"; render(true); }
    return TOUR[p](); });
}
/* f：場面の並びを作る（ない時は、一覧が空の時など。出さない）。end：終わった時にすること（ミッションの説明の時。ない時は、もう出さない印を付ける） */
function tourGo(p, f, end){
  flushSave(); const bak = JSON.stringify(S), dr = JSON.stringify(ITEM_DRAFT), l = f(); if (!l) return false;
  Object.assign(tour, {page:p, i:0, l, s:S, bak, dr, end:end || null}); if (end) render(true);
  const e = document.createElement("div"); e.id = "tour"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "チュートリアル");
  e.innerHTML = `<button type="button" class="thole"></button><div class="tbox" tabindex="-1"><i class="tarr" aria-hidden="true"></i><p class="ttx" aria-live="polite"></p><div class="tft"><button type="button" class="tskip">とばす</button><span class="tn"></span><button type="button" class="btn tnext"></button></div></div>`;
  e.querySelector(".thole").onclick = tourNext; e.querySelector(".tnext").onclick = tourNext; e.querySelector(".tskip").onclick = tourEnd;
  document.body.appendChild(e); document.getElementById("app").inert = true;
  tourShow(); return true;
}
function tourNext(){
  const s = tour.l[tour.i], e = document.getElementById("tour"); if (!s || !e || !e.classList.contains("on") || e.classList.contains("hit")) return;
  if (!s.tap && tour.i === tour.l.length - 1) return tourEnd();
  if (!s.tap && !s.go){ e.classList.remove("on"); tour.i++; return tourWait(T_IN, tourShow); }
  /* 押した所を少し光らせ、案内を消しきってから、本物のボタンを押す（前の案内が、変わったあとの画面に重ならないように） */
  if (s.tap) e.classList.add("hit"); tourWait(s.tap ? 220 : 0, () => { e.classList.remove("on"); tourWait(200, () => {
    const at = (s.go || s.at)(), app = document.getElementById("app"), o = document.getElementById("toast"); if (o) o.style.display = "none";
    e.classList.remove("hit"); app.inert = false; if (at) (at.querySelector("input") || at).click(); if (!tourOn()) return; app.inert = true; tour.i++;
    tourWait(120, () => { const o2 = document.getElementById("toast"); tourWait((o2 && o2.style.display !== "none" ? T_TOAST : T_SEE) - 120, tourShow); }); }); });
}
const tourWait = (ms, f) => { clearTimeout(tour.h); tour.h = setTimeout(() => { if (tourOn()) f(); }, ms); };
/* 始める前の中身に戻す。ほかの画面に変わっていた時は、その画面のまま。案内の間に、S が別の中身（もらったデータなど）に入れかわっていたら、さわらない */
function tourBack(){
  const t = S.ui.tab; if (S !== tour.s) return;
  Object.keys(S).forEach(k => delete S[k]); Object.assign(S, JSON.parse(tour.bak)); S.ui.tab = t;
  Object.keys(ITEM_DRAFT).forEach(k => delete ITEM_DRAFT[k]); Object.assign(ITEM_DRAFT, JSON.parse(tour.dr)); KPIN = {}; CPIN = {}; addStart(""); REG1.id = ""; EXP_PART = {}; EXP_POP = false;
}
/* 片づけて、元に戻す。下の知らせの「もどす」は、チュートリアルの分なので、一緒に消す */
function tourDrop(){ const e = document.getElementById("tour"), o = document.getElementById("toast"); if (e) e.remove(); if (o) o.style.display = "none"; clearTimeout(tour.h); clearInterval(tour.k); tourBack(); tour.page = ""; tour.s = null; document.getElementById("app").inert = false; }
/* 本物のボタンの場所。to がある時は、2つを合わせた所 */
function tourRect(s){ const a = s.at().getBoundingClientRect(), z = s.to && s.to(), b = z ? z.getBoundingClientRect() : a, l = Math.min(a.left, b.left), t = Math.min(a.top, b.top), r = Math.max(a.right, b.right), m = Math.max(a.bottom, b.bottom); return {left:l, top:t, right:r, bottom:m, width:r - l, height:m - t}; }
const tourFixed = e => { while (e && getComputedStyle(e).position !== "fixed") e = e.parentElement; return !!e; };
/* 終わり */
function tourEnd(){
  const p = tour.page, f = tour.end; if (!p) return; tourDrop(); tour.end = null; if (f){ closePops(); return f(); } S.ui.tab = p; closePops(); SH_Y = null; TIP_SEEN = true; S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1});
  save(); render(true); WIN_TO(0, 0);
}
/* 場所を合わせてから、案内を出す。画面を動かす時と、例を入れる時は、それが見えてから出す */
function tourShow(){
  const s = tour.l[tour.i]; if (!s) return tourEnd(); let w = 30; if (s && s.pre){ s.pre(); w = 900; }
  const at = s && s.at(); if (!at){ tour.i++; return tourShow(); }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (s.sh){ const b = at.closest(".shbody"), r = at.getBoundingClientRect(), v = b && b.getBoundingClientRect(); if (b && (r.top < v.top || r.bottom > v.bottom)){ at.scrollIntoView({block:at.offsetHeight > b.clientHeight ? "start" : "center", behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 550); } }
  else if (!tourFixed(at)){ const r = tourRect(s), y = innerHeight * .36 - r.height / 2; if (r.top < barBottom() + 60 || r.bottom > innerHeight * .68){ WIN_TO({left:0, top:Math.max(0, scrollY + r.top - y), behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 650); } }
  tourWait(w, () => tourStill("", 0));
}
/* 画面の動きが止まるのを待ってから出す。出したあとも、ボタンが動いたら付いていく */
const tourKey = () => { const s = tour.l[tour.i], r = s && s.at() && tourRect(s); return r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : ""; };
function tourStill(k, n){ const z = tourKey(); if (z === k || n > 15) tourIn(); else tourWait(80, () => tourStill(z, n + 1)); }
function tourIn(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole"), o = document.getElementById("toast");
  if (o) o.style.display = "none";
  const N = n => tour.l.slice(0, n).filter(x => !x.c).length; tx.innerHTML = s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${N(tour.i + 1)}／${N()}`;
  nx.textContent = s.nx || (last ? tour.end ? "分かった" : "終わる" : "次へ"); nx.hidden = !!s.tap; ho.classList.toggle("tap", !!s.tap); ho.tabIndex = s.tap ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
  e.querySelector(".tskip").style.visibility = last ? "hidden" : ""; tourPut(); e.classList.add("on"); e.querySelector(".tbox").focus({preventScroll:true});
  clearInterval(tour.k); let z = tourKey(); tour.k = setInterval(() => { const k = tourOn() && document.querySelector("#tour.on") ? tourKey() : ""; if (k && k !== z){ z = k; tourPut(); } }, 150);
}
/* 一覧のボタンには、一覧と一緒に動く幕（absolute）、重なる小さな画面のボタンには、固定した幕（fixed）を使い、幕の左上からの差で置く */
function tourPut(){
  const e = document.getElementById("tour"), s = tour.l[tour.i], at = tourOn() && e && s.at(); if (!at) return;
  const fx = tourFixed(at);
  e.style.position = fx ? "fixed" : "absolute"; e.style.bottom = fx ? "0" : "auto"; e.style.height = fx ? "" : Math.max(innerHeight, document.getElementById("app").offsetHeight) + "px"; const O = e.getBoundingClientRect();
  const vis = s.sh && at.closest(".shbody"), r = tourRect(s), v = vis ? vis.getBoundingClientRect() : {top:0, bottom:innerHeight}, g = vis === at ? 0 : 6, W = document.documentElement.clientWidth, H = innerHeight;
  const x0 = Math.max(4, r.left - g), x1 = Math.min(W - 4, r.right + g), y0 = Math.max(4, v.top, r.top - g), y1 = Math.min(H - 4, v.bottom, r.bottom + g), ho = e.querySelector(".thole"), b = e.querySelector(".tbox"), a = e.querySelector(".tarr");
  Object.assign(ho.style, {left:x0 - O.left + "px", top:y0 - O.top + "px", width:x1 - x0 + "px", height:y1 - y0 + "px"}); ho.classList.toggle("rd", x1 - x0 < 70 && y1 - y0 < 70);
  b.style.left = "0"; const bh = b.offsetHeight, bw = b.offsetWidth, up = y1 + 16 + bh > H - 8 && y0 - 16 - bh > 8, cx = (x0 + x1) / 2, bx = Math.min(W - bw - 10, Math.max(10, cx - bw / 2));
  b.style.left = bx - O.left + "px"; b.style.top = Math.min(H - bh - 8, up ? y0 - 16 - bh : y1 + 16) - O.top + "px"; b.classList.toggle("up", up);
  a.style.left = Math.min(bw - 34, Math.max(18, cx - bx - 8)) + "px";
}
["resize", "orientationchange"].forEach(n => window.addEventListener(n, () => { if (tourOn()) setTimeout(tourPut, 60); }));
["touchmove", "wheel"].forEach(n => document.addEventListener(n, e => { if (tourOn() && e.cancelable && !(e.touches && e.touches.length > 1)) e.preventDefault(); }, {passive:false}));
document.addEventListener("keydown", e => { if (e.key === "Escape" && (tourOn() || msOn())){ e.stopImmediatePropagation(); if (tourOn()) tourEnd(); else (tq("#mis .mslater") || {click:msHide}).click(); } }, true);
Object.assign(ACT, {
  msList: () => msOpen(),
  msGo: t => { const id = t.dataset.id, m = MISSION.find(x => x.id === id), p = Object.keys(m.at)[0]; msSet({on:id, off:0, d:msS().d.filter(x => x !== id), n:msS().n.filter(x => x !== id), b:id === "data" ? msSig() : ""}); go(p); msTop(); },
  msStop: () => { msSet({on:""}); save(); render(true); toast("ミッションは、ホームにあります"); },
  msNo: () => { const m = msNow(); if (!m) return; msSet(Object.assign({on:""}, m.no === "あとで" ? {} : {d:[...new Set(msS().d.concat(m.id))], n:[...new Set(msS().n.concat(m.id))]})); save(); if (!msLeft()) return msClear(m); render(true); msOpen(); },
  msOff: () => { msSet({off:1, on:""}); save(); render(true); toast("ミッションは、「使い方」からまた出せます"); },
  msAgain: () => { S.ui.ms = {}; go("home"); },
  /* 「使い方」から、もう一度。ホームから始まり、備えるコト・備えるモノを開くと、そのチュートリアルも出る */
  tourAgain: () => { S.ui.tour = {}; msSet({on:""}); go("home"); }
});

/* ===== チュートリアル（最初に、操作のしかたを練習する）と、ミッション（わが家の分を、本当に入れる） ===== */
/* この2つは、別の物（2027-01-02に本人が決めた）。
   【チュートリアル】ホーム（最初の質問のあと）・備えるコト・備えるモノを、初めて開いた時に1回だけ、順番に教える。ほかの画面には出さない（2027-01-02に本人が決めた）
   ・1つの場面に、明るい所を1つと、短い文を1つだけ
   ・順番は、読む → やる・入力する → できたら「完了」。やる前に「完了」を押すように見せない（本人「開いてすぐ完了なん？」）
   ・本物のボタンを本当に押す。押したあとの動きは、本物とまったく同じにする。小さな画面を勝手に閉じたり、一覧を勝手に切りかえたりしない（本人「実際と違うから難しい」「パッと切り替わりすぎ」）
   ・押したら、案内をいったん消して、本物の変化をそのまま見せる。少し待ってから、次の案内を、ふわっと出す（T_SEE）
   ・案内の間は、明るい所しか押せない。入れる物は、例としてアプリが入れる
   ・練習なので、終わったら、全部始める前に戻す（tourBack）。案内の間は保存もしない（03 の saveNow）ので、途中で閉じても、入力は変わらない
   ・ミッションとは、つなげない（2027-01-02に本人が決めた）。それぞれ別に始まり、別に終わる。ミッションをしている画面では、チュートリアルを始めない
   ・光る枠は、画面の端からではなく、本物のボタンとの差で置く（tourPut）。iPhoneでは、キーボードを閉じたあとなどに、画面に固定した物（position:fixed）だけが上にずれることがあり、固定した幕の上に置くと、ボタンとずれた（2027-01-02、本人の写真）
   ・最後まで見るか、「とばす」を押すと、S.ui.tour[画面] に印が付いて、もう出ない。途中でアプリを閉じた時は、次に開いた時に、最初から出る
   ・案内が出た時は、開くたびに出る短い案内（16f-name-tip.js）は出さない。「使い方」の画面から、もう一度できる（tourAgain）
   1つの場面 = {at:明るくする所, t:文, tap:1 ならそこを押して進む（ない時は「次へ」）, eg:案内を出す前に、例を入れる, pre:場所を探す前に、画面を整える, sh:小さな画面の中, to:一緒に明るくする、もう1つの所}。at が見つからない場面は、とばす
   【ミッション】アプリの操作を、わが家の分を入れながら覚える。「備えるコトを1つやる」のような、備えそのものは入れない（備えるコトと被るため。2027-01-02に本人が決めた）
   ・ホームに、次の1つだけを小さく出す（場所は本人が決めた。msHome）。押すと、その画面へ行き、上に、することを出す（msBar）。押す所は黄色でふちどる（msRing）
   ・入れた物は、本当のリストに残る。できたら、✓ の小さな画面を出して、次のミッションへつなぐ（msClear）
   ・画面はおおわない。自由に使える。自分から先にやった分も、できたことになる
   ・無理にさせない。「今はない」は、できたことにして次へ。「あとで」は、ほかのミッションのあとに回す
   ・足す・外す・順番を変える時は、MISSION の行を、足す・消す・並べかえるだけでよい
   ・S.ui.ms = {d:できたミッション, k:あとに回した物, on:今しているミッション, b:始めた時の入力の印, off:1 なら出さない} */
const T_SEE = 900, T_TOAST = 1700, T_IN = 300;   /* 変化を見せる時間（下に知らせが出る時は長く）、案内が出る時間 */
const tq = s => document.querySelector(s), T_CLOSE = () => tq("#sheet .shft .btn.ghost:last-child"), tVt = on => () => tq(`#app .vtabs .vt${on ? ".ok" : ":not(.ok)"}`);
const mRow = k => { const e = tq(`#app .vpanel .okb[data-k="${k}"]`) || tq(`#app .vpanel [data-id="k|${k}"]`); return e && (e.closest(".nrow") || e); };
const T_HEAD = {at:() => { const e = [...document.querySelectorAll("#app .vpanel .lsec h3")].find(h => h.querySelector(".cuth")); return e || tq("#app .vpanel .lsec h3 .addb"); }, t:"<b>追加</b>で増やせて、<br><b>はずす</b>で減らせます"};
/* 読む → 入力する → 備え完了。入力の画面があるコトは、本物と同じに、その画面へ行って、入れて、戻ってくる（2027-01-02に本人が「そこのページに飛んでほしい」）。
   入力がないコトは、「完了」を押す。1つ目は、入れる所が1画面だけの「自宅の土地のリスク」で見せる */
const TOUR = {
  /* ホームは、練習ではなく、場所を3つ教えるだけ */
  home: () => S.family.length && [
    {at:() => tq("#app .seedcard .seedimg"), t:"備えるほど、<br><b>防災の種</b>が育ちます"},
    {at:() => tq("#app .tabbar [data-tab=koto]"), to:() => tq("#app .tabbar [data-tab=mono]"), t:"<b>備えるコト</b>と<b>備えるモノ</b>は、<br>ここから開けます"},
    {at:() => tq("#app #sec-line"), to:() => tq("#app .sosbig"), t:"困った時は、<b>防災Sowingの<br>公式LINE</b>と<b>災害の時に使う</b>"}],
  koto: () => {
    const ids = [...document.querySelectorAll("#app .vpanel .kcard")].map(e => e.id.slice(3)), HZ = ids.includes("hazard"), b = ids.find(i => i !== "ask-all" && i !== "hazard" && !/data-act="(goto|kmOpen)"/.test((kotoSheet(i) || {}).body || "")) || (HZ ? "" : ids[0]); if (!HZ && !b) return null;
    const nm = i => () => tq(`#kc-${i} .kopen`), how = {sh:1, at:() => { const e = tq("#sheet .shbody .howlist"); return e && e.parentNode; }, t:"まず、<b>何をするか</b>を読んで、<br>実際にやってみます"};
    return (HZ ? [
      {at:nm("hazard"), tap:1, t:"<b>名前</b>を押してみてください"}, how,
      {sh:1, at:() => tq("#sheet .shbody .btn:not(.ghost)"), tap:1, t:"分かったことを入力します。<br><b>押して</b>みてください"},
      {eg:() => { const e = tq('.ippop [data-act=rzHz][data-k=flood]'); if (e && e.getAttribute("aria-pressed") !== "true") e.click(); const n = tq('.ippop [data-act=rzHz][data-k=flood]'); if (n) n.scrollIntoView({block:"center"}); }, at:() => tq(".ippop .row2 [data-act=szNext]"), tap:1, t:"当てはまる物を選んで、<br><b>終える</b>を押します"},
      {at:tVt(1), t:"入力が終わったコトは、<br><b>ここ</b>に移ります"}] : []).concat(b ? [
      {at:nm(b), tap:1, t:HZ ? "入力がないコトも、<br><b>名前</b>を押して読みます" : "<b>名前</b>を押してみてください"}].concat(HZ ? [] : [how], [
      {sh:1, at:() => tq("#sheet .kst label:last-of-type") || tq("#sheet button.kst"), tap:1, t:"ぜんぶできたら、<b>完了</b>です。<br>今は練習で、押してみてください"},
      {sh:1, at:T_CLOSE, tap:1, t:"完了になりました。<br><b>閉じる</b>を押します"}]) : [], HZ ? [] : [{at:tVt(1), t:"できたコトは、<br><b>ここ</b>に移りました"}], [T_HEAD]); },
  mono: () => {
      /* 聞かれることが少ない物で見せる（飲料水なら、数と期限の2つ） */
      const all = monoRowsAll(), l = [...document.querySelectorAll("#app .vpanel .nrow .okb:not(.plus)")].map(e => all.find(x => x.key === e.dataset.k)).filter(r => r && !r.custom), r = l.find(x => !stockKind(x) && hasQ(x) && hasExp(x)) || l.find(x => askSteps(x).length > 1) || l[0]; if (!r) return null;
      const k = r.key, W = {n:"品名", q:"数", exp:"期限", kcal:"カロリー", ml:"作れる量"}, L = askSteps(r), V = {n:STOCK_EX[r.m.id] || shortName(r.name), q:"6", exp:new Date().getFullYear() + 2 + "-04", kcal:"300", ml:"200"}, got = ["q", "exp"].filter(f => L.includes(f)).map(f => `<b>${W[f]}</b>`).join("と");
      const put = f => { if (stockKind(r)) (ITEM_DRAFT[k] = ITEM_DRAFT[k] || {})[f] = V[f]; else (S.mono[k] = S.mono[k] || {})[f === "q" ? "qty" : f] = V[f]; render(true); };
      /* 期限が近くなった時の見え方。今入れた分の期限を、10日後に変えて見せる（本物の知らせが、そのまま出る） */
      const near = () => { const x = rowItems(r).slice(-1)[0], d = new Date(); d.setDate(d.getDate() + 10); if (x) x.exp = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-"); render(true); };
      return [
      {at:() => tq("#app .mtabs"), t:"備えるモノは、<br><b>3つ</b>に分かれています"},
      {at:() => tq(`#app .vpanel .okb[data-k="${k}"]`), tap:1, t:"家に用意できたら、<b>○</b>です。<br>今は練習で、押してみてください"}]
      .concat(L.map((f, i) => ({sh:1, eg:() => put(f), tap:1, at:() => tq("#sheet .shft .btn:not(.ghost)"), t:`<b>${W[f]}</b>を入れて、<b>${i === L.length - 1 ? "備えた" : "次へ"}</b>を押します`})))
      .concat(stockKind(r) && LIST_IDS.has(r.m.id) ? [{sh:1, at:T_CLOSE, tap:1, t:"登録できました。<br><b>閉じる</b>を押します"}] : [])   /* 缶詰などは、続けて入れられるように、小さな画面が開いたまま */
      .concat([
      {at:tVt(1), tap:1, t:`登録できました。<br><b>「${W_DONE}」</b>を押します`},
      {pre:() => { if (S.ui.mfold && Object.keys(S.ui.mfold).length){ S.ui.mfold = {}; render(true); } }, at:() => mRow(k), t:`入れた${got || "モノ"}が、<br>ここに出ます`}])
      .concat(L.includes("exp") ? [{pre:near, at:() => tq("#app .need .expln"), t:`期限の<b>${(EXP_WHEN.find(x => x[0] === String(S.expFrom)) || EXP_WHEN[2])[1]}</b>になると、<br>ここと、<b>ホーム</b>の一番上に出ます`}] : [])
      .concat([{at:tVt(0), tap:1, t:`<b>「${W_TODO}」</b>に戻ります`}, T_HEAD]); }
};
/* ミッション = {id:印, n:名前, at:{画面:[すること, 黄色でふちどる所]}（最初の画面へ行く）, no:"今はない" か "あとで"（ない時は出さない）, have:もうできているか}。
   have がない物は、その操作をした所で msDid(印) を呼ぶと、できたことになる */
const MISSION = [
  {id:"data", n:"わが家のデータを、入れてみよう", no:"あとで", at:{home:["<b>わが家のデータ</b> を押します", ".seedcnt [data-tab=data]"], data:["見出しを押して、分かる所を入れます", ""]}, have:() => dataTenths() >= 5 || (!!msS().b && msS().on === "data" && S.ui.tab === "data" && msSig() !== msS().b)},
  {id:"mono-reg", n:"備えているモノを、登録しよう", no:"あとで", at:{mono:["家にあるモノの <b>○</b> を押します", ".vpanel:not(.ok) .okb:not(.on):not(.plus) svg"]}, have:() => activeRows().some(r => rowDone(r, ""))},
  {id:"mono-add", n:"備えるモノを、追加しよう", no:"今はない", at:{mono:["<b>追加</b>から、わが家に必要なモノを選びます", ".lsec h3 .addb:not(.cuth)"]}},
  {id:"mono-cut", n:"備えるモノを、はずしてみよう", no:"今はない", at:{mono:["<b>はずす</b>から、いらないモノを選びます", ".lsec h3 .cuth:not(.on)"]}},
  {id:"koto-add", n:"備えるコトを、追加しよう", no:"今はない", at:{koto:["<b>追加</b>から、わが家に必要なコトを選びます", ".lsec h3 .addb:not(.cuth)"]}},
  {id:"koto-cut", n:"備えるコトを、はずしてみよう", no:"今はない", at:{koto:["<b>はずす</b>から、いらないコトを選びます", ".lsec h3 .cuth:not(.on)"]}},
  {id:"sos", n:"「災害の時に使う」を、開いてみよう", no:"あとで", at:{home:["この画面の一番下の、<b>災害の時に使う</b> を押します", ".sosbig"]}},
  {id:"send", n:"家族に、送ってみよう", no:"あとで", at:{menu:["<b>家族に送る</b> を押します", ".mnrow[data-tab=send]"], send:["<b>送る</b> を押して、送る人を選びます", ".fsbox .btn"]}},
  {id:"book", n:"防災手帳を、印刷してみよう", no:"あとで", at:{menu:["<b>印刷する</b> を押します", ".mnrow[data-tab=export]"], export:["<b>防災手帳</b> を押して、PDFを作ります", "[data-act=pdf][data-kind=book]"]}}];
const tour = {page:"", i:0, l:[], h:0, s:null, bak:"", dr:""};
const tourOn = () => !!tour.page, msOn = () => !!document.getElementById("mis"), msS = () => Object.assign({d:[], k:[], on:"", b:"", off:0}, S.ui.ms), msSet = o => { S.ui.ms = Object.assign(msS(), o); };
const msDone = m => msS().d.includes(m.id) || !!(m.have && m.have()), msCnt = () => MISSION.filter(msDone).length, msNm = m => m.n.replace("、", "、<wbr>");
/* 次のミッション。あとに回した物は、ほかが終わってから */
const msNext = () => { const l = MISSION.filter(m => !msDone(m)); return l.find(m => !msS().k.includes(m.id)) || l[0]; };
const msNow = () => MISSION.find(m => m.id === msS().on);
/* 家族や住まいの入力が変わったかを見る印（リストや画面の開き具合は入れない） */
const msSig = () => gotSig(JSON.stringify(Object.assign({}, S, {ui:0, mono:0, todo:0, seedTop:0, customMono:0, customKoto:0})));
/* ホームに出す1行（13 の screenHome）。ホームで押す物がある時は、することを出す */
function msHome(){ const w = msNow(), m = S.family.length && !msS().off && (w && !msDone(w) ? w : msNext()); return !m ? "" : m === w && m.at.home ? msBar("home") : `<div class="msline"><button type="button" data-act="msGo" data-id="${m.id}"><span><b>ミッション<em>${msCnt() + 1}／${MISSION.length}</em></b><strong>${msNm(m)}</strong></span><i aria-hidden="true">›</i></button><button type="button" class="x" data-act="msOff" aria-label="ミッションを、出さないようにする">×</button></div>`; }
/* ミッションをしている間、画面の上に出す（コトとモノは一覧のすぐ上、ほかは 07 の shell） */
function msBar(p){ const m = msNow(), a = m && m.at[p]; return !a || tourOn() ? "" : `<div class="msbar"><div><b>ミッション</b><strong>${msNm(m)}</strong><p>${a[0]}</p>${m.no ? `<button type="button" class="msno" data-act="msNo">${m.no}</button>` : ""}</div><button type="button" class="x" data-act="msStop" aria-label="ミッションをやめる">×</button></div>`; }
function msRing(){ const m = msNow(), a = m && !tourOn() && m.at[S.ui.tab]; if (a && a[1]) document.querySelectorAll("#app " + a[1].split(",").join(",#app ")).forEach(e => e.classList.add("msrg")); }
const msTop = () => { const e = tq(".msbar"); if (e) WIN_TO({left:0, top:Math.max(0, scrollY + e.getBoundingClientRect().top - barBottom() - 10), behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"}); };
/* その操作をした所で呼ぶ（追加 16g・08、はずす 16-fit-list、送る 18b、PDF 19-pdf） */
function msDid(id){ if (tourOn() || !MISSION.some(m => m.id === id)) return; if (!msS().d.includes(id)){ msSet({d:msS().d.concat(id)}); save(); } msSee(); }
/* 画面を描くたびに、今のミッションができたかを見る（16f の ntipSee）。本物の変化と知らせを見せてから、✓ を出す */
let MS_H = 0;
function msSee(){
  clearTimeout(MS_H); msRing(); if (S.ui.tab === "sos" && !tourOn() && !msS().d.includes("sos")){ msSet({d:msS().d.concat("sos")}); save(); }
  const m = msNow(); if (!m || tourOn() || msOn() || !msDone(m)) return;
  const f = () => { if (msNow() !== m || tourOn() || msOn()) return; if (!ntip.page || sheetId() || S.ui.cut || document.querySelector(TIP_BUSY)){ MS_H = setTimeout(f, 500); return; } msClear(m); };
  MS_H = setTimeout(f, sheetId() ? 500 : 2200);
}
/* できた時の小さな画面。t：題、p：その下の文、m：次のミッション */
function msCard(t, p, m){
  msHide(); const o = document.getElementById("toast"), e = document.createElement("div"); if (o) o.style.display = "none"; ntipHide(); e.id = "mis"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", t);
  e.innerHTML = `<div class="msbox" tabindex="-1"><i class="msok" aria-hidden="true">✓</i><h2>${t}</h2><p>${p}</p>${m ? `<div class="msnx"><small>次のミッション</small><b>${msNm(m)}</b></div>` : ""}<button type="button" class="btn block msgo">${m ? "やってみる" : "閉じる"}</button>${m ? `<button type="button" class="mslater">あとで</button><p class="msat">ミッションは、ホームにあります</p>` : ""}</div>`;
  e.querySelector(".msgo").onclick = () => { msHide(); if (m) ACT.msGo({dataset:{id:m.id}}); }; if (m) e.querySelector(".mslater").onclick = msHide;
  document.body.appendChild(e); document.getElementById("app").inert = true; e.querySelector(".msbox").focus({preventScroll:true});
}
function msHide(){ const e = document.getElementById("mis"); if (e){ e.remove(); document.getElementById("app").inert = false; } }
function msClear(m){
  msSet({d:[...new Set(msS().d.concat(m.id))], on:""}); save(); render(true); const nx = msNext();
  msCard(nx ? "クリア！" : "ぜんぶクリア！", nx ? msNm(m) : "アプリの使い方は、ばっちりです", nx);
}
/* ntipTry（16f-name-tip.js）が、ほかの小さな画面がない時に呼ぶ。チュートリアルを出せた時は true */
function tourStart(p){
  if (tourOn() || msOn()) return true; if (!TOUR[p] || (S.ui.tour || {})[p] || (msNow() && msNow().at[p])) return false;
  flushSave(); const bak = JSON.stringify(S), dr = JSON.stringify(ITEM_DRAFT), k = p === "mono" ? "mdone" : "kdone";
  if (S.ui.cut || S.ui[k] || (p === "mono" && (S.ui.mtab || "s") !== "s")){ S.ui.cut = null; S.ui[k] = false; if (p === "mono") S.ui.mtab = "s"; render(true); }
  const l = TOUR[p](); if (!l) return false;   /* 一覧が空の時などは、出さない */
  Object.assign(tour, {page:p, i:0, l, s:S, bak, dr});
  const e = document.createElement("div"); e.id = "tour"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "チュートリアル");
  e.innerHTML = `<button type="button" class="thole"></button><div class="tbox" tabindex="-1"><i class="tarr" aria-hidden="true"></i><p class="ttx" aria-live="polite"></p><div class="tft"><button type="button" class="tskip">とばす</button><span class="tn"></span><button type="button" class="btn tnext"></button></div></div>`;
  e.querySelector(".thole").onclick = tourNext; e.querySelector(".tnext").onclick = tourNext; e.querySelector(".tskip").onclick = tourEnd;
  document.body.appendChild(e); document.getElementById("app").inert = true;
  tourShow(); return true;
}
function tourNext(){
  const s = tour.l[tour.i], e = document.getElementById("tour"); if (!s || !e || !e.classList.contains("on") || e.classList.contains("hit")) return;
  if (!s.tap && tour.i === tour.l.length - 1) return tourEnd(true);
  if (!s.tap){ e.classList.remove("on"); tour.i++; return tourWait(T_IN, tourShow); }
  /* 押した所を少し光らせ、案内を消しきってから、本物のボタンを押す（前の案内が、変わったあとの画面に重ならないように） */
  e.classList.add("hit"); tourWait(220, () => { e.classList.remove("on"); tourWait(200, () => {
    const at = s.at(), app = document.getElementById("app"), o = document.getElementById("toast"); if (o) o.style.display = "none";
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
/* 片づけて、元に戻す。下の知らせの「もどす」は、練習の分なので、一緒に消す */
function tourDrop(){ const e = document.getElementById("tour"), o = document.getElementById("toast"); if (e) e.remove(); if (o) o.style.display = "none"; clearTimeout(tour.h); clearInterval(tour.k); tourBack(); tour.page = ""; tour.s = null; document.getElementById("app").inert = false; }
/* 本物のボタンの場所。to がある時は、2つを合わせた所 */
function tourRect(s){ const a = s.at().getBoundingClientRect(), z = s.to && s.to(), b = z ? z.getBoundingClientRect() : a, l = Math.min(a.left, b.left), t = Math.min(a.top, b.top), r = Math.max(a.right, b.right), m = Math.max(a.bottom, b.bottom); return {left:l, top:t, right:r, bottom:m, width:r - l, height:m - t}; }
const tourFixed = e => { while (e && getComputedStyle(e).position !== "fixed") e = e.parentElement; return !!e; };
/* 終わり */
function tourEnd(done){
  const p = tour.page; if (!p) return; tourDrop(); S.ui.tab = p; closePops(); SH_Y = null; S.ui.tour = Object.assign({}, S.ui.tour, {[p]:1});
  save(); render(true); WIN_TO(0, 0); if (done === true && p !== "home") toast("練習は、ここまでです。入れた分は、元に戻しました");
}
/* 場所を合わせてから、案内を出す。画面を動かす時と、例を入れる時は、それが見えてから出す */
function tourShow(){
  const s = tour.l[tour.i]; if (!s) return tourEnd(true); let w = 30; if (s && s.pre){ s.pre(); w = 900; }
  const at = s && s.at(); if (!at){ tour.i++; return tourShow(); }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (s.sh){ const b = at.closest(".shbody"), r = at.getBoundingClientRect(), v = b && b.getBoundingClientRect(); if (b && (r.top < v.top || r.bottom > v.bottom)){ at.scrollIntoView({block:at.offsetHeight > b.clientHeight ? "start" : "center", behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 550); } }
  else if (!tourFixed(at)){ const r = tourRect(s), y = innerHeight * .36 - r.height / 2; if (r.top < barBottom() + 60 || r.bottom > innerHeight * .68){ WIN_TO({left:0, top:Math.max(0, scrollY + r.top - y), behavior:calm ? "auto" : "smooth"}); w = Math.max(w, 650); } }
  if (s.eg){ s.eg(); w = Math.max(w, 700); }
  tourWait(w, () => tourStill("", 0));
}
/* 画面の動きが止まるのを待ってから出す。出したあとも、ボタンが動いたら付いていく */
const tourKey = () => { const s = tour.l[tour.i], r = s && s.at() && tourRect(s); return r ? [r.left, r.top, r.width, r.height].map(Math.round).join() : ""; };
function tourStill(k, n){ const z = tourKey(); if (z === k || n > 15) tourIn(); else tourWait(80, () => tourStill(z, n + 1)); }
function tourIn(){
  const s = tour.l[tour.i], e = document.getElementById("tour"), last = tour.i === tour.l.length - 1, tx = e.querySelector(".ttx"), nx = e.querySelector(".tnext"), ho = e.querySelector(".thole"), o = document.getElementById("toast");
  if (o) o.style.display = "none";
  tx.innerHTML = s.t; jwWrap(tx); e.querySelector(".tn").textContent = `${tour.page === "home" ? "" : "練習 "}${tour.i + 1}／${tour.l.length}`;
  nx.textContent = last ? tour.page === "home" ? "はじめる" : "できた" : "次へ"; nx.hidden = !!s.tap; ho.classList.toggle("tap", !!s.tap); e.classList.toggle("lt", !!s.eg); ho.tabIndex = s.tap ? 0 : -1; ho.setAttribute("aria-label", tx.textContent.replace(/[\u200b\u2060]/g, ""));
  e.querySelector(".tskip").style.visibility = last ? "hidden" : ""; tourPut(); e.classList.add("on"); e.querySelector(".tbox").focus({preventScroll:true});
  clearInterval(tour.k); let z = tourKey(); tour.k = setInterval(() => { const k = tourOn() && document.querySelector("#tour.on") ? tourKey() : ""; if (k && k !== z){ z = k; tourPut(); } }, 150);
}
/* 一覧のボタンには、一覧と一緒に動く幕（absolute）、重なる小さな画面のボタンには、固定した幕（fixed）を使い、幕の左上からの差で置く */
function tourPut(){
  const e = document.getElementById("tour"), s = tour.l[tour.i], at = tourOn() && e && s.at(); if (!at) return;
  const fx = tourFixed(at);
  e.style.position = fx ? "fixed" : "absolute"; e.style.bottom = fx ? "0" : "auto"; e.style.height = fx ? "" : Math.max(innerHeight, document.getElementById("app").offsetHeight) + "px"; const O = e.getBoundingClientRect();
  const vis = s.sh && at.closest(".shbody"), r = tourRect(s), v = vis ? vis.getBoundingClientRect() : {top:0, bottom:innerHeight}, g = vis === at ? 0 : 6, W = innerWidth, H = innerHeight;
  const x0 = Math.max(4, r.left - g), x1 = Math.min(W - 4, r.right + g), y0 = Math.max(4, v.top, r.top - g), y1 = Math.min(H - 4, v.bottom, r.bottom + g), ho = e.querySelector(".thole"), b = e.querySelector(".tbox"), a = e.querySelector(".tarr");
  Object.assign(ho.style, {left:x0 - O.left + "px", top:y0 - O.top + "px", width:x1 - x0 + "px", height:y1 - y0 + "px"}); ho.classList.toggle("rd", x1 - x0 < 70 && y1 - y0 < 70);
  const bh = b.offsetHeight, bw = b.offsetWidth, up = y1 + 16 + bh > H - 8 && y0 - 16 - bh > 8, cx = (x0 + x1) / 2, bx = Math.min(W - bw - 10, Math.max(10, cx - bw / 2));
  b.style.left = bx - O.left + "px"; b.style.top = Math.min(H - bh - 8, up ? y0 - 16 - bh : y1 + 16) - O.top + "px"; b.classList.toggle("up", up);
  a.style.left = Math.min(bw - 34, Math.max(18, cx - bx - 8)) + "px";
}
["resize", "orientationchange"].forEach(n => window.addEventListener(n, () => { if (tourOn()) setTimeout(tourPut, 60); }));
["touchmove", "wheel"].forEach(n => document.addEventListener(n, e => { if (tourOn() && e.cancelable && !(e.touches && e.touches.length > 1)) e.preventDefault(); }, {passive:false}));
document.addEventListener("keydown", e => { if (e.key === "Escape" && (tourOn() || msOn())){ e.stopImmediatePropagation(); if (tourOn()) tourEnd(); else msHide(); } }, true);
Object.assign(ACT, {
  msGo: t => { const m = MISSION.find(x => x.id === t.dataset.id), p = Object.keys(m.at)[0]; msSet({on:m.id, off:0, b:m.id === "data" ? msSig() : ""}); go(p); msTop(); },
  msStop: () => { msSet({on:""}); save(); render(true); toast("ミッションは、ホームにあります"); },
  msNo: () => { const m = msNow(); if (!m) return; const late = m.no === "あとで"; msSet(late ? {k:[...new Set(msS().k.concat(m.id))], on:""} : {d:msS().d.concat(m.id), on:""}); save(); const nx = msNext();
    if (!nx) return msClear(m); if (late && msS().k.includes(nx.id)){ render(true); toast("ミッションは、ホームにあります"); return; } ACT.msGo({dataset:{id:nx.id}}); },
  msOff: () => { msSet({off:1, on:""}); save(); render(true); toast("ミッションは、「使い方」からまた出せます"); },
  msAgain: () => { S.ui.ms = {}; go("home"); },
  /* 「使い方」から、もう一度。ホームから始まり、備えるコト・備えるモノを開くと、その練習も出る */
  tourAgain: () => { S.ui.tour = {}; msSet({on:""}); go("home"); }
});

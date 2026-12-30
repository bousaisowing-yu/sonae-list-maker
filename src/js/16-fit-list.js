/* ===== リストを、わが家に合わせる（はずす・足す・迷ったら聞く） ===== */
/* 一覧の一番上に出す案内。kind は mono か koto */
function fitBox(kind){
  const w = kind === "mono" ? "物" : "コト";
  return `<section class="card fitbox"><p class="fitt">わが家に合わせて、変えてください</p><p>いらない${w}は、はずす。<br>足りない${w}は、足す。</p>
    <div class="fitbtns"><button class="btn ghost" data-act="cutOpen" data-id="${kind}">－ ${w}をはずす</button><button class="btn" data-act="${kind === "mono" ? "monoAdd" : "kotoAdd"}">＋ ${w}を追加する</button></div>${S.family.length ? `<button class="linkbtn fitwhy" data-act="meritOpen" data-id="${kind}">わが家に合わせた所を見る</button>` : ""}</section>`;
}
const firstLine = s => { const t = String(s || ""), i = t.indexOf("。"); return i < 0 ? t : t.slice(0, i + 1); };
/* 今の画面で、はずせる物・コト。はずした物も、画面を閉じるまでは残して、もどせるようにする */
function cutRows(){
  const c = S.ui.cut, off = c.off || {};
  if (c.kind === "koto") return buildKoto().filter(i => i.id !== "ask-all" && !i.custom && (off[i.id] || kIn(i))).map(i => ({id:i.id, name:i.t, why:firstLine(i.why)}));
  const pl = S.ui.mtab || "b", fid = cutWho();
  return monoRowsAll().filter(r => r.pl === pl).map(r => ({r, id:r.key + (fid && byWho(r) ? "|" + fid : "")}))
    .filter(({r, id}) => off[id] || (rowNeed(r) && (pl !== "d" || !S.family.length || (fid ? byWho(r) && (rowSt(r).who || []).includes(fid) : !byWho(r)))))
    .sort((a, b) => CATS.findIndex(x => x[0] === a.r.cat) - CATS.findIndex(x => x[0] === b.r.cat))
    .map(({r, id}) => ({id, key:r.key, f:id.includes("|") ? fid : "", name:r.name, why:firstLine(r.m.why), cat:r.cat}));
}
/* 普段持ち歩くものは、選んでいる人の分だけを出す（一覧の monoByPerson と同じ選び方） */
function cutWho(){
  if ((S.ui.mtab || "b") !== "d" || !S.family.length) return "";
  if (S.ui.mper === "all") return "";
  return (S.family.find(f => f.id === S.ui.mper) || S.family[0]).id;
}
function screenCut(){
  const c = S.ui.cut, off = c.off || {}, koto = c.kind === "koto", w = koto ? "コト" : "物", rows = cutRows(), who = !koto && S.family.find(f => f.id === cutWho());
  return `<div class="adtop"><button class="btn ghost adback" data-act="cutClose">← 一覧にもどる</button></div>`
    + pageHead(w + "をはずす", `いらない${w}の「はずす」を押してください。`)
    + `<section class="card stack cutbox">${who ? `<b>${esc(wzLabel(who))}の持ち物</b>` : ""}${rows.map(x => `<div class="cutrow${off[x.id] ? " off" : ""}"><div><b>${esc(x.name)}</b>${x.why ? `<small>${esc(x.why)}</small>` : ""}</div>
      <button class="btn small${off[x.id] ? "" : " ghost"}" data-act="cutTog" data-id="${esc(x.id)}" aria-label="${esc(x.name)}を${off[x.id] ? "もどす" : "はずす"}">${off[x.id] ? "もどす" : "はずす"}</button></div>`).join("") || `<p class="lead">一覧には、まだ何もありません。</p>`}</section>
    <div class="adfoot"><button class="btn block" data-act="cutClose">一覧にもどる</button></div>`;
}

/* ===== このアプリのよい所（わが家に合わせたリスト）を伝える、短いテロップと説明 ===== */
/* 実際にリストや候補にある物だけを言う。病気・障害・妊娠・介護のことと、人・場所の名前は、人に見られることがあるので出さない */
const MERIT_WHO = [["infant","赤ちゃんがいるので"],["toddler","小さい子がいるので"],["pet","ペットがいるので"]];
const shortName = t => String(t).replace(/（.*?）/g, "");
/* ［理由, 中身］の行。exact は、この家だけの理由か */
function meritRows(kind){
  const o = [], ages = a => S.family.some(f => f.age === a);
  if (kind === "mono"){
    const rows = monoRows().filter(r => rowNeed(r) && !r.custom), star = rows.filter(r => rowPri(r) === "h");
    MERIT_WHO.forEach(([c, t]) => { const n = [...new Set(star.filter(r => !r.m.all && (r.m.care || []).length === 1 && r.m.care[0] === c && S.care[c]).map(r => shortName(r.name)))]; if (n.length) o.push([t, n.slice(0, 3).join("、") + (n.length > 3 ? "など" : ""), true, n[0] + "を入れました"]); });
    const kids = S.family.filter(f => f.age === "child" || f.age === "teen").map(f => f.id), w = star.find(r => r.key === "whistle@d");
    if (w && kids.some(id => (rowSt(w).who || []).includes(id))) o.push([(ages("child") ? "小学生" : "中高生") + "がいるので", shortName(w.name), true, shortName(w.name) + "を入れました"]);
    const q = [["water","水","L"],["toilet","携帯トイレ","回分"]].map(([id, n, u]) => { const r = rows.find(x => x.key === id + "@s"), v = r && monoQty(r.m, "s"); return v ? `${n} ${v}${u}` : ""; }).filter(Boolean);
    if (q.length) o.push([`家族${S.family.length}人・${Number(S.days) || 3}日分の目安`, q.join("、"), false, `家族${S.family.length}人に合わせて、量の目安が出ます`]);
  } else {
    const all = kotoAllItems(true).concat(kotoAllItems(false));
    o.push(["どの家にも大事なコト", "最初から、リストに入れました", false, "まずは、どの家にも大事なコトから"]);
    MERIT_WHO.forEach(([c, t]) => { const n = all.filter(i => i.src === "care" && (i.cares || [])[0] === c).length; if (n) o.push([t, `${CARE_TAG[c]}のための備えが、${n}個あります`, true, `${CARE_TAG[c]}のための備えも、選べます`]); });
    if (all.some(i => i.src === "work")) o.push(["よく行く場所があるので", "そこで備えるコトも、選べます", true, "よく行く場所で備えるコトも、選べます"]);
  }
  return o;
}
const MERIT_T = {mono:"わが家に合わせたリストです", koto:"わが家に合うコトが分かります"};
const merit = {shown:{}, h:0, off:0};
const meritKind = () => typeof S.ui.wiz === "number" || A2 || KM || !S.family.length || S.ui.cut || S.ui.askq || S.ui.merit ? "" : S.ui.tab === "mono" && !S.ui.madd ? "mono" : S.ui.tab === "koto" && !S.ui.kadd ? "koto" : "";
function meritHide(){ clearTimeout(merit.off); const e = document.getElementById("merit"); if (e) e.remove(); }
function meritShow(k){
  if (meritKind() !== k || merit.shown[k] || document.getElementById("ov") || document.querySelector(".wrpop,.lpop")) return;
  const tt = document.getElementById("toast"); if (tt && tt.style.display !== "none"){ merit.h = setTimeout(() => meritShow(k), 1500); return; }
  const rows = meritRows(k), r = rows.find(x => x[2]) || rows[0]; if (!r) return;
  merit.shown[k] = true;
  const e = document.createElement("div"); e.id = "merit"; e.className = "telop"; e.dataset.k = k; e.setAttribute("role", "status");
  e.innerHTML = `<span><b>${MERIT_T[k]}</b><small>${esc(r[2] ? r[0] + "、" + r[3] : r[3])}</small></span><button type="button" data-act="meritOpen" data-id="${k}">くわしく</button><button type="button" class="x" data-act="meritNo" data-id="${k}" aria-label="閉じる">×</button>`;
  document.body.appendChild(e); merit.off = setTimeout(meritHide, 12000);
}
/* ページを開いた時に1回。「くわしく」か×を押した人には、もう自分からは出さない（黄色い箱から、いつでも見られる） */
function meritWait(){
  const k = meritKind(), e = document.getElementById("merit"); if (e && e.dataset.k !== k) meritHide();
  clearTimeout(merit.h); if (k && !merit.shown[k] && !(S.ui.meritSeen || {})[k]) merit.h = setTimeout(() => meritShow(k), 700);
}
function meritPop(){
  const k = S.ui.merit;
  return `<div class="wrback" data-act="meritClose"></div><div class="wrpop askq meritpop" role="dialog" aria-label="${MERIT_T[k]}"><h2>${MERIT_T[k]}</h2>
    <dl>${meritRows(k).map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>
    <p>${k === "mono" ? "「わが家のデータ」を入れるほど、わが家に合うリストになります。" : "「わが家のデータ」を入れるほど、わが家に合うコトが増えます。「＋ コトを追加する」から選べます。"}</p>
    <button type="button" class="btn block" data-act="meritClose">分かりました</button></div>`;
}
const meritSeen = k => { S.ui.meritSeen = Object.assign({}, S.ui.meritSeen, {[k]:true}); save(); };

/* 迷った時だけ出る、短い案内。はずす・追加するの画面で、「はずす」「もどす」を押した時と、しばらく何も押さない時に出る */
const MAYOI_SEC = 15;
const mayoi = {h:0, seen:false};
const mayoiHere = () => !KM && typeof S.ui.wiz !== "number" && !S.ui.askq && ((S.ui.tab === "mono" && (S.ui.madd || S.ui.cut)) || (S.ui.tab === "koto" && (S.ui.kadd || S.ui.cut)));
function mayoiHide(){ const e = document.getElementById("mayoi"); if (e) e.remove(); }
function mayoiShow(){
  if (mayoi.seen || !mayoiHere() || document.getElementById("mayoi")) return;
  const e = document.createElement("div"); e.id = "mayoi"; e.className = "telop"; e.setAttribute("role", "status");
  e.innerHTML = `<span>迷っていますか？</span><button type="button" data-act="askqOpen">防災Sowingに聞く</button><button type="button" class="x" data-act="mayoiNo" aria-label="閉じる">×</button>`;
  document.body.appendChild(e);
}
/* 画面を描くたびと、何かを押すたびに、数え直す */
function mayoiWait(){ clearTimeout(mayoi.h); if (!mayoiHere()) mayoiHide(); else if (!mayoi.seen) mayoi.h = setTimeout(mayoiShow, MAYOI_SEC * 1000); }
document.addEventListener("click", mayoiWait);

/* 聞く画面。文を作ってコピーし、公式LINEを開く。アプリからは何も送らない */
const askqHidden = t => S.family.concat(S.pets, S.places, S.rooms).some(x => (x.name || "").trim() && t.includes(x.name.trim()));   /* 家族・ペット・場所・部屋の名前が入る物は、文に出さない */
function askqList(){
  const q = S.ui.askq; let a;
  if (q.from === "cut") a = cutRows().map(x => x.name);
  else if (S.ui.tab === "koto") a = kotoCandGroups().flatMap(([, gs]) => gs).filter(g => S.ui.open["adk" + g[0]]).flatMap(g => g[3].map(i => i.t));
  else { const pl = S.ui.madd; a = monoRowsAll().filter(r => r.pl === pl && !rowAllPicked(r) && (CATS.some(([k, n]) => k === r.cat && !isPetRow(r) && S.ui.open["adc" + pl + n]) || CARES.some(([k, n]) => careOfRow(r) === k && S.ui.open["adc" + pl + n]))).map(r => r.name); }
  return [...new Set(a)].filter(t => !askqHidden(t));
}
function askqText(){
  const on = S.ui.askq.on, k = S.ui.tab === "koto" ? "備えるコト" : `備えるモノ（${PLACES.find(p => p[0] === (S.ui.mtab || "b"))[1]}）`;
  return `わが家の備えリストメーカーを使っています。\n${k}で、${on.length ? "わが家に必要か、迷っています。\n\n" + on.map(t => "・" + t).join("\n") : "何がいるか、迷っています。"}\n\nよろしくお願いします。`;
}
function askqPop(){
  const q = S.ui.askq, l = askqList();
  return `<div class="wrback" data-act="askqNo"></div><div class="wrpop askq" role="dialog" aria-label="防災Sowingに聞く"><h2>どれで迷っていますか？</h2>
    ${l.length ? `<div class="askqs">${l.map(t => `<button type="button" data-act="askqTog" data-id="${esc(t)}" aria-pressed="${q.on.includes(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
    <p class="asktext" id="asktext">${esc(askqText())}</p>
    ${q.done ? `<a class="btn block" href="${CONTACT.line}" target="_blank" rel="noopener noreferrer"><span><span class="nb">防災Sowingの</span><span class="nb">公式LINEを開く</span></span></a><p class="small">LINEに貼り付けて、送ってください。</p>` : `<button type="button" class="btn block" data-act="askqCopy">この文をコピーする</button>`}
    <button type="button" class="btn ghost block" data-act="askqNo">閉じる</button></div>`;
}
Object.assign(ACT, {
  meritOpen: t => { const k = t.dataset.id; meritHide(); merit.shown[k] = true; meritSeen(k); S.ui.merit = k; render(true); },
  meritClose: () => { S.ui.merit = ""; save(); render(true); },
  meritNo: t => { meritSeen(t.dataset.id); meritHide(); },
  cutOpen: t => { S.ui.cut = {kind:t.dataset.id, off:{}}; render(false); window.scrollTo(0, 0); },
  cutClose: () => { const n = Object.keys(S.ui.cut.off).length; S.ui.cut = null; save(); render(false); window.scrollTo(0, 0); if (n) toast(n + "個、はずしました"); },
  cutTog: t => { const id = t.dataset.id, c = S.ui.cut, back = c.off[id];
    if (c.kind === "koto"){ const q = (S.todo[id] = S.todo[id] || {}); if (back){ if (back.on === undefined) delete q.on; else q.on = back.on; } else { c.off[id] = {on:q.on}; q.on = false; } }
    else { const [k, f] = id.split("|"), st = (S.mono[k] = S.mono[k] || {});
      if (back){ if (f) st.who = (st.who || []).filter(x => x !== f).concat(f); else { st.need = back.need; st.who = back.who; } }
      else { c.off[id] = {need:st.need, who:(st.who || []).slice()}; if (f) st.who = (st.who || []).filter(x => x !== f); else { st.need = false; st.who = []; } } }
    if (back) delete c.off[id]; save(); render(true); mayoiShow(); },
  mayoiNo: () => { mayoi.seen = true; mayoiHide(); },
  askqOpen: () => { mayoi.seen = true; mayoiHide(); S.ui.askq = {from:S.ui.cut ? "cut" : "add", on:[], done:false}; render(true); },
  askqTog: t => { const q = S.ui.askq, id = t.dataset.id, p = document.querySelector(".askqs"), y = p ? p.scrollTop : 0; q.on = q.on.includes(id) ? q.on.filter(x => x !== id) : q.on.concat(id); q.done = false; render(true); const z = document.querySelector(".askqs"); if (z) z.scrollTop = y; },
  askqCopy: async () => { await copyText(askqText()); if (S.ui.askq){ S.ui.askq.done = true; render(true); } },
  askqNo: () => { S.ui.askq = null; render(true); }
});

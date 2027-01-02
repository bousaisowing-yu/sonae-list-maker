/* ===== リストを、わが家に合わせる（はずす・足す・迷ったら聞く） ===== */
/* 備えるコトと備えるモノの画面は、同じ形にする：題 → 「まだ」「備えた」 → 一覧。説明の文は置かない。
   一覧は2つだけ。「まだ」の上がわが家の一覧、「＋ 追加」を押すと、まだ選んでいない候補が、重なる小さな画面で出る（16g-add.js） */
const KIND_W = {mono:"モノ", koto:"コト"};
/* 重なる小さな画面で開く物の名前（16c-sheet.js） */
const POP_RE = /^(m[aeinr].*@|k:|d:)/;
/* はずす：画面はそのままで、行の右のはしに「はずす」が出る。はずした行は、終わるまでその場に薄く残り、「もどす」でもどせる。S.ui.cut = {kind, key:まとまり, off:{はずした物:前の状態}} */
const cutting = kind => !!S.ui.cut && S.ui.cut.kind === kind && S.ui.tab === kind && !viewDone(kind);
const cutOff = id => !!(S.ui.cut && S.ui.cut.off[id]);
const cutN = () => cutRows().filter(x => cutOff(x.id)).length;   /* 今見えている一覧で、はずした数 */
/* モノは、まとまりの題の右の「はずす」で、そのまとまりだけをはずす（S.ui.cut.key）。コトは、一覧の上に1つだけ */
const cutHere = r => cutting("mono") && inBlock(r, S.ui.cut.key || "", r.pl);
const cutHead = (kind, key, name) => { const on = cutting(kind) && (S.ui.cut.key || "") === key; return `<button type="button" class="addb cuth${on ? " on" : ""}" data-act="${on ? "cutClose" : "cutOpen"}" data-id="${kind}" data-key="${esc(key)}" aria-label="${esc(name)}${on ? "を、はずすのを終わる" : "から、はずす"}">${on ? "✓ 終わる" : "はずす"}</button>`; };
/* 下の「はずすのを終わる」は、題の横の「終わる」が見えない所まで動かした時だけ出す */
function cutSee(){ const b = document.querySelector(".cutb.on"), h = document.querySelector(".cuth.on"); if (!b || !h) return; const r = h.getBoundingClientRect(), t = document.querySelector(".vtabs"), n = document.querySelector(".tabbar");
  b.classList.toggle("hid", r.top >= (t ? t.getBoundingClientRect().bottom : 0) - 4 && r.bottom <= (n ? n.getBoundingClientRect().top : innerHeight)); }
window.addEventListener("scroll", cutSee, {passive:true});
/* 備えた分がある物を、はずす時に、行の下で確かめる */
const cutAsk = (id, r, f) => { if (!S.ui.cut || S.ui.cut.ask !== id) return ""; const s = stockSum(r, f), u = unitOf(r); return `<div class="cutask" role="alert"><p>備えた分${s.sum ? `（${fmtN(s.sum)}${u}）` : ""}も、一緒に消えます。</p><div><button type="button" class="btn small ghost" data-act="cutNo">やめる</button><button type="button" class="btn small bad" data-act="cutTog" data-id="${esc(id)}" data-ok="1">はずす</button></div></div>`; };
const cutEnd = kind => cutting(kind) ? `<button type="button" class="btn small cutb on" data-act="cutClose">✓ はずすのを終わる</button>` : "";
const cutRowBtn = (id, name) => `<button type="button" class="cutr" data-act="cutTog" data-id="${esc(id)}" aria-label="${esc(name)}を${cutOff(id) ? "もどす" : "はずす"}">${cutOff(id) ? "もどす" : "はずす"}</button>`;
/* 2つの一覧の名前（コトもモノも同じ。2026-12-31に本人が決めた）。変える時は、ここだけ直す */
const W_TODO = "これから備える", W_DONE = "備え完了";
const wantBtn = (act, attrs, name) => `<button type="button" class="wantb" data-act="${act}" ${attrs} aria-label="${esc(name)}を追加">追加</button>`;
/* 「まだ」と「備えた」の切りかえ。S.ui.mdone・S.ui.kdone が true の時は「備えた」 */
const barBottom = () => { const e = document.querySelector("#app .savebar"); return e ? (parseFloat(getComputedStyle(e).top) || 0) + e.offsetHeight : 0; };
/* 2つの一覧の切りかえは、上の帯のすぐ下に固定する（06-fit-list.css の .vtabs。2026-12-31に本人が決めた） */
const barH = () => { const e = document.querySelector("#app .savebar"); if (e) document.documentElement.style.setProperty("--sbh", e.offsetHeight + "px"); };
window.addEventListener("resize", () => barH());
const viewDone = kind => !!S.ui[kind === "mono" ? "mdone" : "kdone"];
const viewTabs = (kind, n0, n1) => { const d = viewDone(kind), b = (v, t, n) => `<button type="button" class="vt${v ? " ok" : ""}" data-act="vtab" data-k="${kind}" data-id="${v ? 1 : ""}" aria-pressed="${d === v}">${t}<b>${n}</b></button>`;
  return `<div class="vtabs">${b(false, W_TODO, n0)}${b(true, "✓ " + W_DONE, n1)}</div>`; };
const viewPanel = (kind, n0, n1, body, more) => `<section class="vwrap">${viewTabs(kind, n0, n1)}<div class="vpanel${viewDone(kind) ? " ok" : ""}">${body || `<p class="vnone">${viewDone(kind) ? "まだ、ありません。" : n1 ? "ぜんぶ、備えました！" : "まだ、ありません。"}</p>`}${more || ""}</div></section>`;
const okBtn = (on, act, attrs, name) => `<button type="button" class="okb${on ? " on" : ""}" role="checkbox" aria-checked="${on}" aria-label="${esc(name)}を備えた" data-act="${act}" ${attrs}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></button>`;
/* 買い足していく物で、もう備えた分がある時の「＋」 */
const plusBtn = (on, act, attrs, name) => `<button type="button" class="okb plus" aria-label="${esc(name)}を買い足す" data-act="${act}" ${attrs}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.500v13M5.500 12h13"/></svg></button>`;
const toView = on => on ? `「${W_DONE}」に入れました` : `「${W_TODO}」にもどしました`;
/* チェックを入れた行を、少し見せてから、もう1つの一覧に移す */
function moveRow(t, on, msg, undo){
  t.classList.toggle("on", on); t.setAttribute("aria-checked", on); const row = t.closest(".lrow,.kcard"); if (row) row.classList.add("going");
  setTimeout(() => { render(true); toast(msg, undo); }, 380);
}
/* 一覧の下にたたんでおく、メモや目安 */
const foldBox = (id, title, inner) => { const op = !!S.ui.open[id]; return `<section class="fold"><button type="button" class="foldb" data-act="toggle" data-id="${id}" aria-expanded="${op}"><span>${title}</span><span aria-hidden="true">${op ? "▲" : "▼"}</span></button>${op ? `<div class="stack foldin">${inner}</div>` : ""}</section>`; };
const closePops = () => Object.keys(S.ui.open).forEach(k => { if (POP_RE.test(k)) S.ui.open[k] = false; });
const shortName = t => String(t).replace(/（.*?）/g, "");
const firstLine = s => { const t = String(s || ""), i = t.indexOf("。"); return i < 0 ? t : t.slice(0, i + 1); };
/* 今の画面で、はずせる物・コト。はずした物も、終わるまでは残して、もどせるようにする */
function cutRows(){
  const c = S.ui.cut, off = c.off || {};
  if (c.kind === "koto") return buildKoto().filter(i => i.id !== "ask-all" && !i.custom && (off[i.id] || (kIn(i) && kSt(i) !== 3))).map(i => ({id:i.id, name:i.t, why:firstLine(i.why)}));
  const pl = S.ui.mtab || "s", fid = cutWho();
  return monoRowsAll().filter(r => r.pl === pl && inBlock(r, c.key || "", pl)).map(r => ({r, id:r.key + (fid && byWho(r) ? "|" + fid : "")}))
    .filter(({r, id}) => off[id] || (rowNeed(r) && (pl !== "d" || !S.family.length || (fid ? byWho(r) && (rowSt(r).who || []).includes(fid) : !byWho(r)))))
    .sort((a, b) => CATS.findIndex(x => x[0] === a.r.cat) - CATS.findIndex(x => x[0] === b.r.cat))
    .map(({r, id}) => ({id, key:r.key, f:id.includes("|") ? fid : "", name:r.name, why:firstLine(r.m.why), cat:r.cat}));
}
/* 普段持ち歩くものは、選んでいる人の分だけを出す（一覧の monoWho と同じ選び方） */
function cutWho(){
  if ((S.ui.mtab || "s") !== "d" || !S.family.length) return "";
  if (S.ui.mper === "all") return "";
  return (S.family.find(f => f.id === S.ui.mper) || S.family[0]).id;
}
/* 迷った時だけ出る、短い案内。はずしている間に、「もどす」を押した時と、しばらく何も押さない時に出る */
const MAYOI_SEC = 15;
const mayoi = {h:0, seen:false};
const mayoiHere = () => !tourOn() && !KM && typeof S.ui.wiz !== "number" && !S.ui.askq && !!KIND_W[S.ui.tab] && !!S.ui.cut && !msS().cut;   /* ミッションの間は、吹き出しがあるので出さない */
function mayoiHide(){ const e = document.getElementById("mayoi"); if (e) e.remove(); }
function mayoiShow(){
  if (mayoi.seen || !mayoiHere() || document.getElementById("mayoi")) return;
  const e = document.createElement("div"); e.id = "mayoi"; e.className = "telop"; e.setAttribute("role", "status");
  e.innerHTML = `<span>迷っていますか？</span><button type="button" data-act="askqOpen">防災Sowingに聞く</button><button type="button" class="x" data-act="mayoiNo" aria-label="閉じる">×</button>`;
  document.body.appendChild(e);
}
/* 画面を描くたびと、何かを押すたびに、数え直す */
function mayoiWait(){ cutSee(); clearTimeout(mayoi.h); if (!mayoiHere()) mayoiHide(); else if (!mayoi.seen) mayoi.h = setTimeout(mayoiShow, MAYOI_SEC * 1000); }
document.addEventListener("click", mayoiWait);

/* 聞く画面。文を作ってコピーし、公式LINEを開く。アプリからは何も送らない */
const askqHidden = t => S.family.concat(S.pets, S.places, S.rooms).some(x => (x.name || "").trim() && t.includes(x.name.trim()));   /* 家族・ペット・場所・部屋の名前が入る物は、文に出さない */
function askqList(){
  const q = S.ui.askq; let a;
  if (q.from === "cut") a = cutRows().map(x => x.name);
  else if (S.ui.tab === "koto") a = kotoCandGroups().flatMap(([, gs]) => gs).filter(g => S.ui.open["adk" + g[0]]).flatMap(g => g[3].map(i => i.t));
  else { const [key, pl] = q.from.slice(2).split("@"); a = addSort(monoCand(pl, cutWho()).filter(r => inBlock(r, key, pl))).map(r => r.name); }
  return [...new Set(a)].filter(t => !askqHidden(t));
}
function askqText(){
  const on = S.ui.askq.on, k = S.ui.tab === "koto" ? "備えるコト" : `備えるモノ（${PLACES.find(p => p[0] === (S.ui.mtab || "s"))[1]}）`;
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
/* はずした物を、数・期限・メモごと、元にもどす */
function cutBack(kind, id, back){
  if (kind === "koto"){ const q = (S.todo[id] = S.todo[id] || {}); if (back.on === undefined) delete q.on; else q.on = back.on; return; }
  const [k, f] = id.split("|"); if (!f){ S.mono[k] = JSON.parse(back.st); return; }
  const st = (S.mono[k] = S.mono[k] || {}); st.who = (st.who || []).filter(x => x !== f).concat(f); st.items = (st.items || []).concat(back.lots);
}
/* 「はずす」のミッションは、練習。「もどす」を押して戻す所まで案内する（16l-tour の pCut）。押していない分は、終わった時も、途中で離れた時も、次に開いた時も、元に戻す（2027-01-02、本人「ミッションで外したものは戻して欲しい」）。
   控えは S.ui.ms.cut（途中でアプリを閉じても残る）。ミッションの外で、自分ではずした物は戻さない。戻した数を返す */
function cutUndo(){ const b = S.ui.ms && S.ui.ms.cut; if (!b) return 0; const l = Object.keys(b.off); l.forEach(id => cutBack(b.kind, id, b.off[id])); S.ui.ms.cut = null; S.ui.cut = null; return l.length; }
Object.assign(ACT, {
  vtab: t => { S.ui[t.dataset.k === "mono" ? "mdone" : "kdone"] = !!t.dataset.id; KPIN = {}; cutUndo(); S.ui.cut = null; closePops(); save(); render(true);
    const w = document.querySelector(".vwrap"), y = w ? w.getBoundingClientRect().top - barBottom() : 0; if (y < 0) WIN_TO(0, window.scrollY + y); },   /* 下の方で切りかえた時は、一覧の頭から見せる */
  cutOpen: t => { cutUndo(); const c = S.ui.cut = {kind:t.dataset.id, key:t.dataset.key || "", off:{}}; if (msS().on === c.kind + "-cut") msSet({cut:{kind:c.kind, off:c.off}}); closePops(); render(true); },
  cutClose: () => { const n = Object.keys(S.ui.cut.off).length; const c = S.ui.cut, u = !!msS().cut; cutUndo(); S.ui.cut = null; if (n || msS().on === c.kind + "-cut") msDid(c.kind + "-cut"); save(); render(true); if (n && u) toast("練習なので、元に戻しました"); else if (n) toast(n + "個、はずしました", () => { Object.keys(c.off).forEach(id => cutBack(c.kind, id, c.off[id])); save(); render(true); }); },
  cutNo: () => { S.ui.cut.ask = ""; render(true); },
  cutTog: t => { const id = t.dataset.id, c = S.ui.cut, back = c.off[id];
    if (back){ cutBack(c.kind, id, back); delete c.off[id]; if (msS().cut) S.ui.ms.cut.r = 1; }
    else if (c.kind === "koto"){ const q = (S.todo[id] = S.todo[id] || {}); c.off[id] = {on:q.on}; q.on = false; }
    else { const [k, f] = id.split("|"), st = (S.mono[k] = S.mono[k] || {}), mine = x => !f || x.f === f, r = monoRowsAll().find(x => x.key === k);
      if (r && rowDone(r, f || "") && !t.dataset.ok){ c.ask = id; render(true); const e = document.querySelector(".cutask"); if (e) e.scrollIntoView({block:"nearest"}); return; }
      c.off[id] = f ? {lots:(st.items || []).filter(mine)} : {st:JSON.stringify(st)};
      if (st.items) st.items = st.items.filter(x => !mine(x));
      if (f) st.who = (st.who || []).filter(x => x !== f); else { st.need = false; st.who = []; } }
    c.ask = ""; save(); render(true); if (back) mayoiShow(); },
  mayoiNo: () => { mayoi.seen = true; mayoiHide(); },
  askqOpen: () => { mayoi.seen = true; mayoiHide(); const id = sheetId(); S.ui.askq = {from:isAddId(id) ? id : "cut", on:[], done:false}; closePops(); render(true); },
  askqTog: t => { const q = S.ui.askq, id = t.dataset.id, p = document.querySelector(".askqs"), y = p ? p.scrollTop : 0; q.on = q.on.includes(id) ? q.on.filter(x => x !== id) : q.on.concat(id); q.done = false; render(true); const z = document.querySelector(".askqs"); if (z) z.scrollTop = y; },
  askqCopy: async () => { await copyText(askqText()); if (S.ui.askq){ S.ui.askq.done = true; render(true); } },
  askqNo: () => { const id = S.ui.askq.from; S.ui.askq = null; if (isAddId(id)) S.ui.open[id] = true; render(true); }
});

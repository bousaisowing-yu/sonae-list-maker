/* ===== リストを、わが家に合わせる（はずす・足す・迷ったら聞く） ===== */
/* 備えるコトと備えるモノの画面は、同じ形にする：題 → 「まだ」「備えた」 → 一覧。説明の文は置かない。
   一覧は2つだけ。「まだ」の上がわが家の一覧、その下にたたんだ「追加する」が、まだ選んでいない候補。「＋ 追加」を押すと、上に入る */
const KIND_W = {mono:"モノ", koto:"コト"}, OTHER = {mono:"otherm", koto:"otherk"};
/* はずす：画面はそのままで、行の右の「⋯」が「はずす」に変わる。はずした行は、終わるまでその場に薄く残り、「もどす」でもどせる。S.ui.cut = {kind, off:{はずした物:前の状態}} */
const cutting = kind => !!S.ui.cut && S.ui.cut.kind === kind && S.ui.tab === kind && !viewDone(kind);
const cutOff = id => !!(S.ui.cut && S.ui.cut.off[id]);
const cutN = () => cutRows().filter(x => cutOff(x.id)).length;   /* 今見えている一覧で、はずした数 */
const cutBtn = kind => `<button type="button" class="btn small ${cutting(kind) ? "cutb on" : "ghost cutb"}" data-act="${cutting(kind) ? "cutClose" : "cutOpen"}" data-id="${kind}">${cutting(kind) ? "✓ はずすのを終わる" : `－ いらない${KIND_W[kind]}をはずす`}</button>`;
const cutRowBtn = (id, name) => `<button type="button" class="cutr" data-act="cutTog" data-id="${esc(id)}" aria-label="${esc(name)}を${cutOff(id) ? "もどす" : "はずす"}">${cutOff(id) ? "もどす" : "はずす"}</button>`;
/* 2つの一覧の名前（コトもモノも同じ。2026-12-31に本人が決めた）。変える時は、ここだけ直す */
const W_TODO = "これから備える", W_DONE = "備え完了";
const wantBtn = (act, attrs, name) => `<button type="button" class="wantb" data-act="${act}" ${attrs} aria-label="${esc(name)}を追加">＋ 追加</button>`;
const otherBox = (kind, inner) => { const id = OTHER[kind], op = !!S.ui.open[id]; return `<div class="other${op ? " on" : ""}"><button type="button" class="foldb" data-act="toggle" data-id="${id}" aria-expanded="${op}"><span>＋ ${KIND_W[kind]}を追加する</span><span aria-hidden="true">${op ? "▲" : "▼"}</span></button>${op ? `<div class="stack">${inner()}</div>` : ""}</div>`; };
/* 「まだ」と「備えた」の切りかえ。S.ui.mdone・S.ui.kdone が true の時は「備えた」 */
const viewDone = kind => !!S.ui[kind === "mono" ? "mdone" : "kdone"];
const viewTabs = (kind, n0, n1) => { const d = viewDone(kind), b = (v, t, n) => `<button type="button" class="vt${v ? " ok" : ""}" data-act="vtab" data-k="${kind}" data-id="${v ? 1 : ""}" aria-pressed="${d === v}">${t}<b>${n}</b></button>`;
  return `<div class="vtabs">${b(false, W_TODO, n0)}${b(true, "✓ " + W_DONE, n1)}</div>`; };
const viewPanel = (kind, n0, n1, body, more) => `<section class="vwrap">${viewTabs(kind, n0, n1)}<div class="vpanel${viewDone(kind) ? " ok" : ""}">${body || `<p class="vnone">${viewDone(kind) ? "まだ、ありません。" : n1 ? "ぜんぶ、備えました！" : "まだ、ありません。"}</p>`}${more || ""}</div></section>`;
const okBtn = (on, act, attrs, name) => `<button type="button" class="okb${on ? " on" : ""}" role="checkbox" aria-checked="${on}" aria-label="${esc(name)}を備えた" data-act="${act}" ${attrs}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></button>`;
/* 買い足していく物で、もう備えた分がある時の「＋」 */
const plusBtn = (on, act, attrs, name) => `<button type="button" class="okb plus" aria-label="${esc(name)}を買い足した分を入れる" data-act="${act}" ${attrs}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.500v13M5.500 12h13"/></svg></button>`;
const toView = on => on ? `「${W_DONE}」に入れました` : `「${W_TODO}」にもどしました`;
/* チェックを入れた行を、少し見せてから、もう1つの一覧に移す */
function moveRow(t, on, msg, undo){
  t.classList.toggle("on", on); t.setAttribute("aria-checked", on); const row = t.closest(".lrow,.kcard"); if (row) row.classList.add("going");
  setTimeout(() => { render(true); toast(msg, undo); }, 380);
}
/* 一覧の下にたたんでおく、メモや目安 */
const foldBox = (id, title, inner) => { const op = !!S.ui.open[id]; return `<section class="fold"><button type="button" class="foldb" data-act="toggle" data-id="${id}" aria-expanded="${op}"><span>${title}</span><span aria-hidden="true">${op ? "▲" : "▼"}</span></button>${op ? `<div class="stack foldin">${inner}</div>` : ""}</section>`; };
const closePops = () => Object.keys(S.ui.open).forEach(k => { if (/^(m[ei].*@|k:)/.test(k)) S.ui.open[k] = false; });
const shortName = t => String(t).replace(/（.*?）/g, "");
const firstLine = s => { const t = String(s || ""), i = t.indexOf("。"); return i < 0 ? t : t.slice(0, i + 1); };
/* 今の画面で、はずせる物・コト。はずした物も、終わるまでは残して、もどせるようにする */
function cutRows(){
  const c = S.ui.cut, off = c.off || {};
  if (c.kind === "koto") return buildKoto().filter(i => i.id !== "ask-all" && !i.custom && (off[i.id] || (kIn(i) && kSt(i) !== 3))).map(i => ({id:i.id, name:i.t, why:firstLine(i.why)}));
  const pl = S.ui.mtab || "s", fid = cutWho();
  return monoRowsAll().filter(r => r.pl === pl).map(r => ({r, id:r.key + (fid && byWho(r) ? "|" + fid : "")}))
    .filter(({r, id}) => off[id] || (rowNeed(r) && !rowDone(r, fid) && (pl !== "d" || !S.family.length || (fid ? byWho(r) && (rowSt(r).who || []).includes(fid) : !byWho(r)))))
    .sort((a, b) => CATS.findIndex(x => x[0] === a.r.cat) - CATS.findIndex(x => x[0] === b.r.cat))
    .map(({r, id}) => ({id, key:r.key, f:id.includes("|") ? fid : "", name:r.name, why:firstLine(r.m.why), cat:r.cat}));
}
/* 普段持ち歩くものは、選んでいる人の分だけを出す（一覧の monoWho と同じ選び方） */
function cutWho(){
  if ((S.ui.mtab || "s") !== "d" || !S.family.length) return "";
  if (S.ui.mper === "all") return "";
  return (S.family.find(f => f.id === S.ui.mper) || S.family[0]).id;
}
/* 迷った時だけ出る、短い案内。はずす画面と「追加する」の中で、「もどす」を押した時と、しばらく何も押さない時に出る */
const MAYOI_SEC = 15;
const mayoi = {h:0, seen:false};
const mayoiHere = () => !KM && typeof S.ui.wiz !== "number" && !S.ui.askq && !!OTHER[S.ui.tab] && !!(S.ui.cut || (S.ui.open[OTHER[S.ui.tab]] && !viewDone(S.ui.tab)));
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
  else { const pl = S.ui.mtab || "s"; a = monoCand(pl, cutWho()).filter(r => (CATS.some(([k, n]) => k === r.cat && !isPetRow(r) && S.ui.open["adc" + pl + n]) || CARES.some(([k, n]) => careOfRow(r) === k && S.ui.open["adc" + pl + n]))).map(r => r.name); }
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
Object.assign(ACT, {
  vtab: t => { S.ui[t.dataset.k === "mono" ? "mdone" : "kdone"] = !!t.dataset.id; KPIN = {}; S.ui.cut = null; closePops(); save(); render(true); },
  cutOpen: t => { S.ui.cut = {kind:t.dataset.id, off:{}}; closePops(); render(true); },
  cutClose: () => { const n = Object.keys(S.ui.cut.off).length; S.ui.cut = null; save(); render(true); if (n) toast(n + "個、はずしました"); },
  cutTog: t => { const id = t.dataset.id, c = S.ui.cut, back = c.off[id];
    if (c.kind === "koto"){ const q = (S.todo[id] = S.todo[id] || {}); if (back){ if (back.on === undefined) delete q.on; else q.on = back.on; } else { c.off[id] = {on:q.on}; q.on = false; } }
    else { const [k, f] = id.split("|"), st = (S.mono[k] = S.mono[k] || {});
      if (back){ if (f) st.who = (st.who || []).filter(x => x !== f).concat(f); else { st.need = back.need; st.who = back.who; } }
      else { c.off[id] = {need:st.need, who:(st.who || []).slice()}; if (f) st.who = (st.who || []).filter(x => x !== f); else { st.need = false; st.who = []; } } }
    if (back) delete c.off[id]; save(); render(true); if (back) mayoiShow(); },
  mayoiNo: () => { mayoi.seen = true; mayoiHide(); },
  askqOpen: () => { mayoi.seen = true; mayoiHide(); S.ui.askq = {from:S.ui.cut ? "cut" : "add", on:[], done:false}; render(true); },
  askqTog: t => { const q = S.ui.askq, id = t.dataset.id, p = document.querySelector(".askqs"), y = p ? p.scrollTop : 0; q.on = q.on.includes(id) ? q.on.filter(x => x !== id) : q.on.concat(id); q.done = false; render(true); const z = document.querySelector(".askqs"); if (z) z.scrollTop = y; },
  askqCopy: async () => { await copyText(askqText()); if (S.ui.askq){ S.ui.askq.done = true; render(true); } },
  askqNo: () => { S.ui.askq = null; render(true); }
});

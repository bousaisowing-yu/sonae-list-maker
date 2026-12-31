/* ===== 期限が近い物を知らせる（ホームの一番上・備蓄の日数の下・開くたびのテロップ） ===== */
/* 日がない期限は、その月の終わりまでと数える（16h-exp-date.js）。S.expFrom（いつから知らせるか）は、15＝15日前、1＝1か月前、2＝2か月前。
   アプリの中だけで知らせる（スマホの通知は出さない）。近い物がない時は、何も出さない */
const EXP_WHEN = [["15","15日前"],["1","1か月前"],["2","2か月前"]];
/* ホームは人に見られることがあるので、病気や配慮が分かる名前は出さない。押すと、その物が開く */
const EXP_HIDE = {drug:"薬", fdrug:"薬", drugd:"薬", mdsup:"医療で使う物", suction:"医療で使う物", stoma:"医療で使う物", hearing:"電池", care:"食べ物", afood:"食べ物"};
const today0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
/* 0＝まだ先、1＝近い、2＝切れた */
function expState(e){
  const z = expEnd(e); if (!z) return 0;
  const y = z.getFullYear(), n = z.getMonth(), d = z.getDate(), t = today0(), w = String(S.expFrom), b = w === "2" ? 2 : 1, eom = e.length === 7;
  if (t > z) return 2;
  return t >= (w === "15" ? new Date(y, n, d - 15) : new Date(y, n - b, Math.min(eom ? 31 : d, new Date(y, n - b + 1, 0).getDate()))) ? 1 : 0;
}
function expList(){
  const o = [], pn = {b:"持ち出し袋", s:"備蓄", d:"持ち歩く物"};
  monoListEntries(activeRows()).forEach(x => { const s = x.grp ? 0 : expState(x.exp); if (s) o.push({s, exp:x.exp, name:EXP_HIDE[x.r.m.id] || shortName(x.name), pl:pn[x.r.pl], go:"mono|" + x.r.key + "|" + (x.item ? x.idx : "")}); });
  S.family.forEach(f => { const e = epiOf(f), s = e.has === "yes" ? expState(e.exp) : 0; if (s) o.push({s, exp:e.exp, name:"薬", pl:"", go:"epi|" + f.id}); });
  const fx = S.fext || {}, s = fx.has === "no" ? 0 : expState(fx.exp); if (s) o.push({s, exp:fx.exp, name:"消火器具", pl:"", go:"fext"});
  return o.sort((a, b) => expKey(a.exp).localeCompare(expKey(b.exp)));
}
const expWhen = () => segRadios("expFrom", String(S.expFrom), EXP_WHEN);
const expLeft = e => { const t = today0(), n = (+e.slice(0, 4) - t.getFullYear()) * 12 + (+e.slice(5, 7) - 1 - t.getMonth()); return e.length > 7 ? `${+e.slice(5, 7)}月${+e.slice(8)}日まで` : n === 0 ? "今月まで" : n === 1 ? "来月まで" : Number(e.slice(5)) + "月まで"; };
const expRow = x => `<button type="button" class="exprow${x.s === 2 ? " late" : ""}" data-act="expGo" data-id="${esc(x.go)}"><span><b>${esc(x.name)}</b><small>${[x.pl, fmtYm(x.exp)].filter(Boolean).map(v => `<span>${esc(v)}</span>`).join("")}</small></span><em>${x.s === 2 ? "切れています" : expLeft(x.exp)}</em><i aria-hidden="true">›</i></button>`;
const expSetter = () => `<button type="button" class="linkbtn expwh" data-act="expPref">知らせる時期を変える</button>`;   /* 選ぶ所は、メニューの「設定」だけに置く */
const expHead = l => l.every(x => x.s === 2) ? "期限が切れた物があります" : "期限が近い物があります";
function expBox(){
  const l = expList(); if (!l.length) return "";
  const show = S.ui.expAll || l.length <= 4 ? l : l.slice(0, 3);
  return `<section class="card expbox" id="expbox"><h2>${expHead(l)}</h2>
    ${show.map(expRow).join("")}
    ${show.length < l.length ? `<button type="button" class="linkbtn" data-act="expAll">ほか${l.length - show.length}個も見る</button>` : ""}
    ${expSetter()}</section>`;
}
/* 備蓄の「備える日数」の下に出す1行（16d-need.js）。備蓄だけでなく、全部の物から、期限が一番早い物を出す */
function expLine(){
  const l = expList(), x = l[0]; if (!x) return "";
  return `<button type="button" class="expln${x.s === 2 ? " late" : ""}" data-act="expPop"><b>${x.s === 2 ? "期限切れ" : "期限が近い"}</b><span class="xn">${esc(x.name)}</span><span class="xd">${fmtYm(x.exp)}</span>${l.length > 1 ? `<span class="xm">ほか${l.length - 1}つ</span>` : ""}<i aria-hidden="true">›</i></button>`;
}
/* 期限が早い順の一覧。どの画面の上にも、重ねて出す（07 の shell） */
let EXP_POP = false;
function expPop(){
  const l = expList();
  return `<div class="wrback" data-act="expNo"></div><div class="wrpop askq expop" role="dialog" aria-label="期限が近い物"><h2>${l.length ? expHead(l) : "期限が近い物はありません"}</h2>${l.map(expRow).join("")}${expSetter()}<button type="button" class="btn ghost block" data-act="expNo">閉じる</button></div>`;
}
/* アプリを開くたびに、下に出すテロップ。どの画面で開いても出す（2026-12-31に本人が決めた）。
   ・ホームは、同じ知らせ（expBox）が一番上にあるので、出さない　・×か、ほかの所に触れると消える（16f-name-tip.js の tipTouch）
   ・閉じずに裏に置いていた時も、1分以上たってから開いたら、また出す */
const etip = {wait:true, h:0, away:0};
const etipHide = () => { const e = document.getElementById("etip"); if (e) e.remove(); };
const etipDue = () => etip.wait && S.ui.tab !== "home" && !!expList().length;
function etipTry(){
  clearTimeout(etip.h); if (!ntip.page){ etipHide(); return; }
  if (S.ui.tab === "home") etipHide();
  if (!etip.wait) return;
  if (document.querySelector(TIP_BUSY) || sheetId()){ etip.h = setTimeout(etipTry, 500); return; }
  const l = etipDue() ? expList() : []; etip.wait = false; if (!l.length) return;
  const n = l.filter(x => x.s === 2).length, m = l.length - n;
  etipHide(); ntipHide(); const e = document.createElement("div"); e.id = "etip"; e.className = "telop ntip etip"; e.setAttribute("role", "status");
  e.innerHTML = `<button type="button" class="ego" data-act="expPop"><span>${[n ? `期限が<b>切れた物</b>が${n}つ` : "", m ? `期限が<b>近い物</b>が${m}つ` : ""].filter(Boolean).join("<br>")}</span><em>見る</em></button><button type="button" class="x" aria-label="閉じる">×</button>`;
  e.querySelector(".x").onclick = () => { etipHide(); ntipSee(); };
  document.body.appendChild(e);
}
/* 裏から戻った時（19 から呼ぶ） */
function etipBack(){
  if (document.visibilityState === "hidden"){ etip.away = Date.now(); return; }
  if (!etip.away || Date.now() - etip.away < 6e4) return;
  etip.away = 0; etip.wait = true; TIP_SEEN = false;
  if (document.querySelector(TIP_BUSY) || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) etip.h = setTimeout(etipTry, 500); else render(true);
}
Object.assign(ACT, {
  expAll: () => { S.ui.expAll = true; render(true); },
  expPref: () => { EXP_POP = false; go("pref"); },
  expPop: () => { etipHide(); closePops(); SH_Y = null; EXP_POP = true; render(true); },
  expNo: () => { EXP_POP = false; render(true); },
  expGo: t => {
    EXP_POP = false;
    const [k, a, i] = t.dataset.id.split("|");
    if (k === "fext") return ACT.kotoJump({dataset:{id:"fext"}});
    if (k === "epi"){ S.ui.dz = {who:a, k:"ga"}; S.ui.tab = "data"; save(); render(false); window.scrollTo(0, 0); return; }
    const pl = a.split("@")[1], r = monoRows().find(x => x.key === a);
    S.ui.mtab = pl; if (pl === "d") S.ui.mper = r && byWho(r) ? ((i && rowItems(r)[+i]) || {}).f || whoIds(r)[0] : "all";
    if (r) S.ui.mfold = {}; if (r && i){ MOPEN["k|" + a] = true; MOPEN["n|" + a + "|" + ((rowItems(r)[+i] || {}).n || "").trim()] = true; }   /* 閉じたまとまりの中の物も、見えるようにする */
    go("mono"); S.ui.mdone = !!r && (i ? itemHave(r, rowItems(r)[+i] || {}) : rowDone(r, byWho(r) ? S.ui.mper : "")); render(false); const id = a.replace(/[^\w-]/g, "_"), e = document.getElementById(i ? "lc-" + id + "-" + i : "lr-" + id);
    if (e) window.scrollBy(0, e.getBoundingClientRect().top - 150); { const o = i ? "mi" + a + "|" + i : "me" + a; EXP0 = expOf(o); askStart(o, r ? Math.max(0, askSteps(r, i).indexOf("exp")) : 0); S.ui.open[o] = true; } save(); render(true);
  }
});

/* ===== 期限が近い物を、ホームの一番上で知らせる ===== */
/* 期限は「年月」で入れるので、その月の終わりまでと数える。S.expWhen（いつから知らせるか）は、15＝15日前、1＝1か月前、2＝2か月前。
   アプリの中だけで知らせる（スマホの通知は出さない）。近い物がない時は、何も出さない */
const EXP_WHEN = [["15","15日前"],["1","1か月前"],["2","2か月前"]];
/* ホームは人に見られることがあるので、病気や配慮が分かる名前は出さない。押すと、その物が開く */
const EXP_HIDE = {drug:"薬", fdrug:"薬", drugd:"薬", mdsup:"医療で使う物", suction:"医療で使う物", care:"食べ物", afood:"食べ物"};
const today0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
/* 0＝まだ先、1＝近い、2＝切れた */
function expState(e){
  const m = /^(\d{4})-(\d{2})$/.exec(e || ""); if (!m) return 0;
  const y = +m[1], n = +m[2], t = today0(), w = String(S.expWhen);
  if (t > new Date(y, n, 0)) return 2;
  return t >= (w === "15" ? new Date(y, n, -15) : new Date(y, n - (w === "2" ? 2 : 1), 0)) ? 1 : 0;
}
function expList(){
  const o = [], pn = {b:"持ち出し袋", s:"備蓄", d:"持ち歩く物"};
  monoListEntries(activeRows()).forEach(x => { const s = x.grp ? 0 : expState(x.exp); if (s) o.push({s, exp:x.exp, name:EXP_HIDE[x.r.m.id] || shortName(x.name), pl:pn[x.r.pl], go:"mono|" + x.r.key + "|" + (x.item ? x.idx : "")}); });
  S.family.forEach(f => { const e = epiOf(f), s = e.has === "yes" ? expState(e.exp) : 0; if (s) o.push({s, exp:e.exp, name:"薬", pl:"", go:"epi|" + f.id}); });
  const fx = S.fext || {}, s = fx.has === "no" ? 0 : expState(fx.exp); if (s) o.push({s, exp:fx.exp, name:"消火器具", pl:"", go:"fext"});
  return o.sort((a, b) => a.exp.localeCompare(b.exp));
}
const expWhen = () => segRadios("expWhen", String(S.expWhen), EXP_WHEN);
function expBox(){
  const l = expList(); if (!l.length) return "";
  const all = !!S.ui.expAll, late = l.every(x => x.s === 2), show = all || l.length <= 4 ? l : l.slice(0, 3), t = today0();
  const left = e => { const n = (+e.slice(0, 4) - t.getFullYear()) * 12 + (+e.slice(5) - 1 - t.getMonth()); return n === 0 ? "今月まで" : n === 1 ? "来月まで" : Number(e.slice(5)) + "月まで"; };
  return `<section class="card expbox" id="expbox"><h2>${late ? "期限が切れた物があります" : "期限が近い物があります"}</h2>
    ${show.map(x => `<button type="button" class="exprow${x.s === 2 ? " late" : ""}" data-act="expGo" data-id="${esc(x.go)}"><span><b>${esc(x.name)}</b><small>${[x.pl, fmtYm(x.exp)].filter(Boolean).map(v => `<span>${esc(v)}</span>`).join("")}</small></span><em>${x.s === 2 ? "切れています" : left(x.exp)}</em><i aria-hidden="true">›</i></button>`).join("")}
    ${show.length < l.length ? `<button type="button" class="linkbtn" data-act="expAll">ほか${l.length - show.length}個も見る</button>` : ""}
    ${S.ui.expSet ? `<div class="expset"><span class="lbl">いつから知らせますか？</span>${expWhen()}</div>` : `<button type="button" class="linkbtn expwh" data-act="expSet">知らせる時期を変える</button>`}</section>`;
}
/* 開いた時：近い物があれば、前にどのページを見ていても、ホームから始める（1日に1回） */
function expOpen(){
  const d = today0().toDateString(); if (S.ui.expDay === d || A2 || KM || typeof S.ui.wiz === "number" || !expList().length) return false;
  S.ui.expDay = d; S.ui.tab = "home"; S.ui.expAll = S.ui.expSet = false; S.ui.madd = ""; S.ui.kadd = false; S.ui.cut = S.ui.askq = null;
  S.ui.dz = S.ui.pz = S.ui.hz = S.ui.rz = null; Object.keys(S.ui.open).forEach(k => { if (/^m[ei]/.test(k)) S.ui.open[k] = false; }); save(); return true;
}
Object.assign(ACT, {
  expAll: () => { S.ui.expAll = true; render(true); },
  expSet: () => { S.ui.expSet = true; render(true); },
  expGo: t => {
    const [k, a, i] = t.dataset.id.split("|");
    if (k === "fext") return ACT.kotoJump({dataset:{id:"fext"}});
    if (k === "epi"){ S.ui.dz = {who:a, k:"ga"}; S.ui.tab = "data"; save(); render(false); window.scrollTo(0, 0); return; }
    const pl = a.split("@")[1], r = monoRows().find(x => x.key === a);
    Object.keys(S.ui.open).forEach(o => { if (/^m[ei]/.test(o)) S.ui.open[o] = false; });
    S.ui.mtab = pl; if (pl === "d") S.ui.mper = r && byWho(r) ? whoIds(r)[0] : "all";
    go("mono"); S.ui.mdone = !!r && (i ? itemHave(r, rowItems(r)[+i] || {}) : rowDone(r, byWho(r) ? S.ui.mper : "")); render(false); const id = a.replace(/[^\w-]/g, "_"), e = document.getElementById(i ? "lc-" + id + "-" + i : "lr-" + id);
    if (e) window.scrollBy(0, e.getBoundingClientRect().top - 90); S.ui.open[i ? "mi" + a + "|" + i : "me" + a] = true; save(); render(true);
  }
});

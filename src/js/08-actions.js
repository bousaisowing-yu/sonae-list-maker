/* ===== 入力の受け取り ===== */
let PENDING = false;
function ageOf(b){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ""); if (!m) return null; const n = new Date(); let a = n.getFullYear() - +m[1]; if (n.getMonth() + 1 < +m[2] || (n.getMonth() + 1 === +m[2] && n.getDate() < +m[3])) a--; return a >= 0 && a < 130 ? a : null; }
function ageText(b){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ""); if (!m) return ""; const n = new Date(); let mo = (n.getFullYear() - +m[1]) * 12 + (n.getMonth() + 1 - +m[2]); if (n.getDate() < +m[3]) mo--; if (mo < 0 || mo > 1560) return ""; if (mo < 12) return mo + "か月"; if (mo < 36) { const y = Math.floor(mo / 12), r = mo % 12; return y + "歳" + (r ? r + "か月" : ""); } return Math.floor(mo / 12) + "歳"; }
function subText(b){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ""); if (!m) return ""; const a = ageText(b); return m[1] + "年" + Number(m[2]) + "月" + Number(m[3]) + "日" + (a ? "・" + a : ""); }
const TEXTY = new Set(["text","tel","number","month","date","search","textarea"]);
function todayStr(){ const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function afterChange(p){
  const ms = /^todo\.(.+)\.st$/.exec(p);
  if (ms && String(getPath(p)) === "3"){ const t = S.todo[ms[1]] = S.todo[ms[1]] || {}; t.doneAt = todayStr(); }
  if (/^family\.\d+\.age$/.test(p)){
    const a = getPath(p);
    const i = +p.split(".")[1], f = S.family[i];
    if (f){ f.cares = f.cares || {}; if (INF0.includes(a)) f.cares.infant = true; if (a === "toddler") f.cares.toddler = true; if (a === "senior") f.cares.senior = true; }
  }
}
const ITEM_DRAFT = {};
document.addEventListener("keydown", e => { const t = e.target; if (e.key === "Enter" && t.dataset && t.dataset.dk && t.type !== "month"){ e.preventDefault(); const k = t.dataset.dk.split("|")[0]; ACT.addItemDraft({dataset:{k}}); } });
/* 生年月日（西暦）：年・月・日を、数字で打つ */
const bdOf = m => { if (m.bdraw) return m.bdraw; const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(m.birth || ""); return b ? {y: b[1], m: String(+b[2]), d: String(+b[3])} : {y: "", m: "", d: ""}; };
const toHalf = s => String(s || "").replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)).replace(/\D/g, "");
function bdCheck(r){
  if (!r.y && !r.m && !r.d) return {ok: false, msg: ""};
  if (!r.y || !r.m || !r.d) return {ok: false, msg: ""};
  if (r.y.length !== 4) return {ok: false, msg: "年は、4けたの数字（例：1991）で入れてください"};
  const y = +r.y, mo = +r.m, d = +r.d, dt = new Date(y, mo - 1, d);
  if (y < 1900 || mo < 1 || mo > 12 || d < 1 || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return {ok: false, msg: "日付が正しくありません"};
  if (dt > new Date()) return {ok: false, msg: "未来の日付です"};
  return {ok: true, str: r.y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0")};
}
function birthApply(f, i, bs){
  f.birth = bs;
  document.querySelectorAll(`[data-ageof="${i}"]`).forEach(n => n.textContent = ageText(bs));
  document.querySelectorAll(`[data-subof="f${i}"]`).forEach(n => n.textContent = subText(bs) || n.dataset.fb);
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bs || "");
  if (b){
    const n = new Date(); let mo = (n.getFullYear() - +b[1]) * 12 + (n.getMonth() + 1 - +b[2]); if (n.getDate() < +b[3]) mo--;
    if (mo >= 0){
      const y = Math.floor(mo / 12), a = mo < 18 ? (["milk", "wean"].includes(f.age) && f.ageSet !== false ? f.age : "") : y < 6 ? "toddler" : y < 12 ? "child" : y < 18 ? "teen" : y < 65 ? "adult" : "senior";
      if (a && (f.age !== a || f.ageSet === false)){ f.age = a; applyAge(f); }
      const sel = document.querySelector(`select[data-agepick="${i}"]`); if (sel && f.ageSet) sel.value = f.age;
    }
  }
  save();
}
document.addEventListener("input", e => {
  const t = e.target; if (!t || !t.dataset || t.dataset.bd === undefined) return;
  const [is, k] = t.dataset.bd.split(":"), i = +is, f = S.family[i]; if (!f) return;
  const v = toHalf(t.value); if (v !== t.value) t.value = v;
  const r = f.bdraw = Object.assign({}, bdOf(f)); r[k] = v;
  const row = t.closest(".bdrow");
  if (row && k === "y" && v.length === 4){ const nx = row.querySelector('[data-bd$=":m"]'); if (nx) nx.focus(); }
  if (row && k === "m" && v && (v.length === 2 || +v >= 2)){ const nx = row.querySelector('[data-bd$=":d"]'); if (nx) nx.focus(); }
  const c = bdCheck(r), msg = document.querySelector(`[data-bdmsg="${i}"]`); if (msg) msg.textContent = c.msg || "";
  birthApply(f, i, c.ok ? c.str : "");
});
document.addEventListener("focusout", e => {
  const t = e.target; if (!t || !t.dataset || t.dataset.bd === undefined) return;
  setTimeout(() => { const a = document.activeElement; if (a && a.dataset && a.dataset.bd !== undefined) return; const y = window.scrollY; render(false); window.scrollTo(0, y); }, 60);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.dataset && t.dataset.dk){ const [dk, df] = t.dataset.dk.split("|"); (ITEM_DRAFT[dk] = ITEM_DRAFT[dk] || {})[df] = t.value; return; }
  if (t.dataset && t.dataset.p !== undefined && TEXTY.has(t.type || t.tagName.toLowerCase())){
    setPath(t.dataset.p, t.value); save();
    { const tm = t.dataset.p.match(/^family\.(\d+)\.(team\.|mainHosp|mainTel)/); if (tm && S.family[+tm[1]]){ const w = document.querySelector(`[data-tslotof="${+tm[1]}"]`); if (w) w.innerHTML = tslotInner(S.family[+tm[1]], +tm[1]); else cleanTslot(S.family[+tm[1]]); save(); } }
    { const fld = t.closest && t.closest(".field"), w = fld && fld.querySelector(".nonewrap"); if (w) w.hidden = [...fld.querySelectorAll("[data-p]")].some(x => x.type !== "checkbox" && (x.value || "").trim()); }
    if (t.type === "month" || t.type === "date"){ const nx = t.nextElementSibling, has = nx && nx.classList && nx.classList.contains("clrx");
      if (t.value && !has){ const b = document.createElement("button"); b.type = "button"; b.className = "linkbtn clrx"; b.dataset.act = "clearExp"; b.dataset.p = t.dataset.p; b.textContent = "日付を消す"; t.insertAdjacentElement("afterend", b); }
      else if (!t.value && has) nx.remove(); }
    const rn = t.dataset.p.match(/^rooms\.(\d+)\.name$/);
    if (rn){ const i = +rn[1]; document.querySelectorAll(`[data-roomnameof="${i}"]`).forEach(n => n.textContent = (t.value && t.value.trim()) || "部屋"); }
    const pn = t.dataset.p.match(/^pets\.(\d+)\.name$/);
    if (pn){ const i = +pn[1]; document.querySelectorAll(`[data-petnameof="${i}"]`).forEach(n => n.textContent = (t.value && t.value.trim()) || ("ペット" + (i + 1))); }
    const mp = t.dataset.p.match(/^pets\.(\d+)\.birth$/);
    if (mp){ document.querySelectorAll(`[data-ageofpet="${+mp[1]}"]`).forEach(n => n.textContent = ageText(t.value)); document.querySelectorAll(`[data-subof="p${+mp[1]}"]`).forEach(n => n.textContent = subText(t.value) || n.dataset.fb); }
    const mb = t.dataset.p.match(/^family\.(\d+)\.birth$/);
    if (mb){ document.querySelectorAll(`[data-ageof="${+mb[1]}"]`).forEach(n => n.textContent = ageText(t.value)); document.querySelectorAll(`[data-subof="f${+mb[1]}"]`).forEach(n => n.textContent = subText(t.value) || n.dataset.fb); }
    const mw = t.dataset.p.match(/^family\.(\d+)\.preg\.due$/);
    if (mw){ document.querySelectorAll(`[data-pregwk="${+mw[1]}"]`).forEach(n => n.innerHTML = pregWeekHtml(t.value)); }
    const m = t.dataset.p.match(/^family\.(\d+)\.name$/);
    if (m){ const i = +m[1]; document.querySelectorAll(`[data-nameof="${i}"]`).forEach(n => n.textContent = famName(S.family[i], i)); document.querySelectorAll(`[data-nonameof="${i}"]`).forEach(n => n.hidden = !!(t.value || "").trim()); }
  }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (!t.dataset) return;
  if (t.dataset.set){
    const a = (getPath(t.dataset.set) || []).slice();
    const i = a.indexOf(t.dataset.val);
    if (t.checked && i < 0) a.push(t.dataset.val);
    if (!t.checked && i >= 0) a.splice(i, 1);
    setPath(t.dataset.set, a); const mk = t.dataset.set.match(/^mono\.([^.]+)\.who$/); S.ui.last = mk ? mk[1] : ""; save();
    const ic = t.closest(".icard"), iid = ic && ic.id, itop = ic ? ic.getBoundingClientRect().top : 0, inx = ic && ic.nextElementSibling && ic.nextElementSibling.classList.contains("icard") ? ic.nextElementSibling.id : "";
    render();
    if (iid){ const n = document.getElementById(iid) || (inx && document.getElementById(inx)); if (n) window.scrollBy(0, n.getBoundingClientRect().top - itop); }
    return;
  }
  if (t.dataset.p === undefined) return;
  if (TEXTY.has(t.type || t.tagName.toLowerCase())){
    if (/^(mono\.|alarm\.)/.test(t.dataset.p)) PENDING = true; return; }
  let v;
  if (t.type === "checkbox") v = t.checked;
  else if (t.dataset.num !== undefined) v = Number(t.value);
  else v = t.value;
  const mkNeed = t.dataset.p.match(/^mono\.([^.]+)\.need$/), mName = mkNeed && v === true ? ((t.closest(".icard") || document).querySelector(".iname") || {}).textContent : "";
  setPath(t.dataset.p, v); afterChange(t.dataset.p); { const mk = mkNeed; S.ui.last = mk ? "" : S.ui.last; } save();
  const kc = t.closest && t.closest(".kcard"), kid = kc && kc.id, ktop = kc ? kc.getBoundingClientRect().top : 0;
  render();
  if (kid){ const n = document.getElementById(kid); if (n) window.scrollBy(0, n.getBoundingClientRect().top - ktop); }
  if (mName){ const mk2 = mkNeed[1]; toast(mName + "を選んだ物の一覧にうつしました", () => { (S.mono[mk2] = S.mono[mk2] || {}).need = false; save(); render(true); }); }
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const a = t.dataset.act;
  const fn = ACT[a];
  if (fn){ e.preventDefault(); fn(t, e); }
});

/* 入力の最後に出す言葉。全部入った時だけ「終えました」にする */
const endToast = (name, done, t) => toast(t && t.dataset && t.dataset.skip ? name + "は、あとで入れます。「わが家のデータ」からいつでも入れられます" : done ? name + "の入力を終えました" : name + "は、まだ入っていない所があります。「わが家のデータ」からいつでも入れられます");
/* 画面の #asktext と同じ文をコピーする */
async function copyText(tx){ let ok = false; try{ await navigator.clipboard.writeText(tx); ok = true; }catch(e){}
  if (!ok){ const el = document.getElementById("asktext"), g = getSelection(), r = document.createRange(); if (el){ r.selectNodeContents(el); g.removeAllRanges(); g.addRange(r); try{ ok = document.execCommand("copy"); }catch(e){} } }
  toast(ok ? "コピーしました" : "文を長押しして、コピーしてください"); }
const ACT = {
  askCopy: () => copyText(askText()),
  wzNext: () => { const st = S.ui.wiz, o = wzOrder(), j = o.indexOf(st); if (st === 1 && !S.family.length) return; if (j < 0 || j >= o.length - 1) return wzFinish(); wzGo(o[j + 1]); },
  wzBack: () => { const o = wzOrder(), j = o.indexOf(S.ui.wiz); wzGo(o[Math.max(0, j - 1)]); },
  fvToggle: t => { S.ui.fvOpen = S.ui.fvOpen || {}; S.ui.fvOpen[t.dataset.id] = !S.ui.fvOpen[t.dataset.id]; save(); render(true); },
  zDelAsk: t => { S.ui.zDel = t.dataset.id; render(true); },
  zDelNo: () => { S.ui.zDel = ""; render(true); },
  dzDel: t => { const i = S.family.findIndex(x => x.id === t.dataset.id); if (i >= 0){ const id = S.family[i].id; S.family.splice(i, 1); Object.values(S.worst).forEach(a => a.forEach(s => { if (s.acts) delete s.acts[id]; })); } S.ui.zDel = ""; syncCare(); save(); render(true); toast("消しました"); },
  pzDel: t => { const i = S.pets.findIndex(x => x.id === t.dataset.id); if (i >= 0) S.pets.splice(i, 1); S.ui.zDel = ""; save(); render(true); toast("消しました"); },
  pzOpen: () => { S.ui.pz = {who:""}; save(); render(false); window.scrollTo(0, 0); },
  hzOpen: () => { S.ui.hz = {k:"h1"}; save(); render(false); window.scrollTo(0, 0); },
  pzWho: t => { S.ui.pz = {who:t.dataset.id, k:"name"}; save(); render(false); window.scrollTo(0, 0); },
  pzAdd: () => { ACT.wzPetAdd({dataset:{kind:"dog"}}); const p = S.pets[S.pets.length - 1]; S.ui.pz = {who:p.id, k:"name"}; save(); render(false); window.scrollTo(0, 0); },
  szNext: t => { if (S.ui.rz){ const z = S.ui.rz, isR = z.mode === "room", it = isR ? S.rooms.find(x => x.id === z.who) : placeOf(z.who), st = it ? (isR ? rzRoomSteps(it) : rzPlaceSteps(it)) : [], j = st.indexOf(z.k); if (!it || j >= st.length - 1){ if (it) endToast(isR ? roomTitle(it) : it.label, isR ? roomDone(it) : z.staff ? staffDone(it) : placeDone(it), t); const ps = allPlaces(), nx = !isR && z.seq ? ps[ps.findIndex(p => p.id === z.who) + 1] : null; if (nx){ z.who = nx.id; z.k = "haz"; } else { z.who = ""; z.seq = false; } } else z.k = st[j + 1]; save(); render(false); window.scrollTo(0, 0); return; }
    if (S.ui.hz){ const st = hzSteps(), j = st.indexOf(S.ui.hz.k); if (j >= st.length - 1){ S.ui.hz = null; if (S.ui.tab !== "data" && S.ui.tab !== "risk") S.ui.tab = "home"; endToast("自宅の建物", true, t); } else S.ui.hz.k = st[j + 1]; }
    else if (S.ui.pz){ const p = S.pets.find(x => x.id === S.ui.pz.who), st = pzSteps(p), j = st.indexOf(S.ui.pz.k); if (!p || j >= st.length - 1){ S.ui.pz = {who:""}; if (p) endToast(petName(p, S.pets.indexOf(p)), true, t); } else S.ui.pz.k = st[j + 1]; }
    save(); render(false); window.scrollTo(0, 0); },
  szBack: () => { if (S.ui.rz){ const z = S.ui.rz, isR = z.mode === "room", it = isR ? S.rooms.find(x => x.id === z.who) : placeOf(z.who), st = it ? (isR ? rzRoomSteps(it) : rzPlaceSteps(it)) : [], j = st.indexOf(z.k); if (j <= 0) z.who = ""; else z.k = st[j - 1]; save(); render(false); window.scrollTo(0, 0); return; }
    if (S.ui.hz){ const st = hzSteps(), j = st.indexOf(S.ui.hz.k); if (j <= 0){ S.ui.hz = null; if (S.ui.tab !== "data" && S.ui.tab !== "risk") S.ui.tab = "home"; } else S.ui.hz.k = st[j - 1]; }
    else if (S.ui.pz){ const st = pzSteps(S.pets.find(x => x.id === S.ui.pz.who)), j = st.indexOf(S.ui.pz.k); if (j <= 0) S.ui.pz = {who:""}; else S.ui.pz.k = st[j - 1]; }
    save(); render(false); window.scrollTo(0, 0); },
  szList: () => { if (S.ui.rz){ S.ui.rz.who = ""; save(); render(false); window.scrollTo(0, 0); return; }
    if (S.ui.hz){ S.ui.hz = null; if (S.ui.tab !== "data" && S.ui.tab !== "risk") S.ui.tab = "home"; } else S.ui.pz = {who:""}; save(); render(false); window.scrollTo(0, 0); },
  rzRooms: () => { S.ui.rz = {mode:"room"}; S.ui.zDel = ""; save(); render(false); window.scrollTo(0, 0); },
  rzOpen: () => { S.ui.rz = {mode:"place"}; save(); render(false); window.scrollTo(0, 0); },
  rzMenu: () => { S.ui.rz = null; if (S.ui.tab !== "data" && S.ui.tab !== "risk") S.ui.tab = "home"; S.ui.zDel = ""; save(); render(false); window.scrollTo(0, 0); },
  rzMode: t => { S.ui.rz = {mode:t.dataset.v, who:""}; save(); render(false); window.scrollTo(0, 0); },
  rzWho: t => { const z = S.ui.rz; z.who = t.dataset.id; z.seq = false; z.staff = false; z.k = z.mode === "room" ? rzRoomSteps(S.rooms.find(x => x.id === z.who))[0] : rzPlaceSteps(placeOf(z.who))[0]; save(); render(false); window.scrollTo(0, 0); },
  rzAddRoom: t => { S.rooms.push({id:uid(), name:t.dataset.name || "", kind:t.dataset.kind || "room", red:[], things:{fall:[],drop:[],move:[],fly:[]}, other:{fall:"",drop:"",move:"",fly:""}, safe:"", near:"", block:"", picks:[]}); const r = S.rooms[S.rooms.length - 1]; S.ui.rz = {mode:"room", who:r.id, k:rzRoomSteps(r)[0]}; save(); render(false); window.scrollTo(0, 0); },
  rzAddPlace: t => { S.places.push({id:uid(), kind:t.dataset.kind, label:""}); save(); render(true); setTimeout(() => { const el = document.querySelector(`[data-p="places.${S.places.length - 1}.label"]`); if (el){ el.scrollIntoView({block:"center"}); el.focus(); } }, 50); },
  rzHz: t => { const l = landOf(S.ui.rz.who), k = t.dataset.k, on = l[k] !== "yes"; HAZ.forEach(([hk]) => { if (l[hk] !== "yes") setPath("land." + S.ui.rz.who + "." + hk, "no"); }); setPath("land." + S.ui.rz.who + "." + k, on ? "yes" : "no"); { const l2 = landOf(S.ui.rz.who); if (!on && !HAZ.some(([hk]) => l2[hk] === "yes")) HAZ.forEach(([hk]) => setPath("land." + S.ui.rz.who + "." + hk, "")); } save(); render(false); },
  rzHzAll: t => { const off = t.dataset.v === "unk" && HAZ.every(([hk]) => landOf(S.ui.rz.who)[hk] === "unk"); HAZ.forEach(([hk]) => setPath("land." + S.ui.rz.who + "." + hk, off ? "" : t.dataset.v)); save(); render(false); },
  rzStaff: t => { const z = S.ui.rz; z.who = t.dataset.id; z.seq = false; z.staff = true; z.k = "terrain"; save(); render(false); window.scrollTo(0, 0); },
  rzHaz: t => { setPath("land." + S.ui.rz.who + "." + t.dataset.k, t.dataset.v === "unk" && landOf(S.ui.rz.who)[t.dataset.k] === "unk" ? "" : t.dataset.v); save(); render(false); },
  rzReg: () => { const g = id => (document.getElementById(id) || {}).value || "", n = g("rzf-name").trim(); const ws = [...document.querySelectorAll(".rzf-who:checked")].map(x => x.value); const np = {id:uid(), kind:g("rzf-kind") || "other", label:n, whos:ws, who:ws[0] || ""}; S.places.push(np); save(); render(true); toast("「" + plTitle(np) + "」を登録しました"); },
  rzStartPlaces: () => { const ps = allPlaces(), first = ps.find(p => !placeDone(p)) || ps[0]; S.ui.rz = {mode:"place", who:first.id, k:"haz", seq:true}; save(); render(false); window.scrollTo(0, 0); },
  rzDelRoom: t => { const i = S.rooms.findIndex(x => x.id === t.dataset.id); if (i >= 0) S.rooms.splice(i, 1); S.ui.zDel = ""; save(); render(true); toast("消しました"); },
  rzDelPlace: t => { const i = S.places.findIndex(x => x.id === t.dataset.id); if (i >= 0){ delete S.land[S.places[i].id]; S.places.splice(i, 1); } S.ui.zDel = ""; save(); render(true); toast("消しました"); },
  dzOpen: () => { S.ui.dz = {who:""}; save(); render(false); window.scrollTo(0, 0); },
  dzWho: t => { const m = S.family.find(x => x.id === t.dataset.id); S.ui.dz = {who:m.id, k:dzSteps(m)[0]}; save(); render(false); window.scrollTo(0, 0); },
  dzAdd: () => { ACT.addMember(); const m = S.family[S.family.length - 1]; S.ui.dz = {who:m.id, k:"gb:name"}; save(); render(false); window.scrollTo(0, 0); },
  dzNext: t => { const z = S.ui.dz, m = S.family.find(x => x.id === z.who); if (!m) return; const st = dzSteps(m), j = st.indexOf(z.k); if (j >= st.length - 1){ S.ui.dz = {who:""}; { const g = gStat(m); endToast(wzLabel(m) + "さん", g.n === g.t, t); } } else z.k = st[j + 1]; save(); render(false); window.scrollTo(0, 0); },
  dzBack: () => { const z = S.ui.dz, m = S.family.find(x => x.id === z.who); const st = m ? dzSteps(m) : [], j = st.indexOf(z.k); if (j <= 0) S.ui.dz = {who:""}; else z.k = st[j - 1]; save(); render(false); window.scrollTo(0, 0); },
  dzList: () => { S.ui.dz = {who:""}; save(); render(false); window.scrollTo(0, 0); },
  dzClose: () => { S.ui.dz = null; S.ui.pz = null; S.ui.rz = null; S.ui.hz = null; S.ui.zFrom = false; S.ui.zDel = ""; if (S.ui.tab !== "data" && S.ui.tab !== "risk") S.ui.tab = "home"; save(); render(false); window.scrollTo(0, 0); },
  wzPop: t => { S.ui.wzPop = +t.dataset.i; render(true); },
  wzPopClose: () => { S.ui.wzPop = null; save(); render(true); },
  wzCare: t => { const m = S.family[+t.dataset.i], k = t.dataset.k, on = !wzOn(m, k); m.cares = m.cares || {};
    if (k === "allergy"){ m.yAllergy = on; m.noAllergy = !on && !allergyHas(m) ? false : m.noAllergy; if (!on && !allergyHas(m)) m.cares.allergy = false; }
    else if (k === "pregnant"){ m.preg = m.preg || {}; if (on){ m.sex = "f"; m.preg.state = "pregnant"; m.cares.pregnant = true; } else { m.preg.state = ""; m.cares.pregnant = false; } }
    else { m.cares[k] = on; if (on) m.noCare = false; }
    const pe = document.querySelector(".wzpop"), py = pe ? pe.scrollTop : 0; syncCare(); save(); render(true); const pn = document.querySelector(".wzpop"); if (pn) pn.scrollTop = py; },
  a2Skip: () => { A2 = false; expOpen(); render(false); window.scrollTo(0, 0); },
  a2Install: async () => { const q = window.A2_PROMPT; if (!q) return; window.A2_PROMPT = null; try{ q.prompt(); await q.userChoice; }catch(e){} if (A2) render(false); },
  inNext: () => INTRO < 2 ? introGo(INTRO + 1) : introEnd(),
  inBack: () => introGo(Math.max(0, INTRO - 1)),
  inSkip: () => introEnd(),
  inOpen: () => { INTRO_BACK = true; introGo(0); },
  wzOff: () => { S.ui.introSeen = true; S.ui.wiz = null; S.ui.wizDone = true; S.ui.tab = "home"; save(); render(false); window.scrollTo(0, 0); },
  wzRedo: () => wzGo(1),
  wzJustOff: () => { S.ui.wizJust = false; save(); render(true); },
  wzPetAdd: t => { S.pets.push({id:uid(), name:"", kind:t.dataset.kind, sex:"", neuter:"", birth:"", weight:"", chip:"", chipNo:"", vac:"", vacDate:"", tag:"", illness:"", meds:"", allergy:"", hosp:"", htel:"", note:""}); save(); render(true); },
  wzPetSub: t => { const k = t.dataset.kind; for (let i = S.pets.length - 1; i >= 0; i--){ const p = S.pets[i]; if (p.kind !== k) continue;
      const used = Object.entries(p).some(([key, v]) => key !== "id" && key !== "kind" && String(v || "").trim());
      if (used){ toast("名前などを入れたペットは、「わが家のデータ」で消してください"); return; }
      S.pets.splice(i, 1); save(); render(true); return; } },
  toTop: () => window.scrollTo({top:0, behavior:"smooth"}),
  tab: t => { if (t.dataset.tab === "send") FS_LINK = null; go(t.dataset.tab); },
  wzResOk: () => { S.ui.wzRes = false; S.sowDone = true; S.ui.tab = "home"; save(); render(false); },
  growOk: () => { S.ui.growPop = null; S.ui.seedUp = 0; save(); render(true); },
  rzGo: t => { S.ui.rz = {mode:t.dataset.mode, who:""}; ACT.rzWho(t); },
  goSec: t => { S.ui.shut = S.ui.shut || {}; if (!S.ui.dShut1){ S.ui.dShut1 = true; ["sec-family","sec-pets","sec-bldg","sec-drooms","sec-dplaces"].forEach(id => S.ui.shut["s" + id] = true); } go(t.dataset.tab, t.dataset.anchor); },
  inGo: t => { S.ui.zFrom = true; S.ui.zTab = S.ui.tab; ACT[t.dataset.go](t); },
  setTog: () => { S.ui.setOpen = !S.ui.setOpen; save(); render(true); },
  goSheet: t => { S.ui.sheetWho = t.dataset.id; go("home", "sec-sheet"); },
  qtoggle: t => { const n = S.family.length; S.ui.qopen = !(S.ui.qopen === undefined ? n > 0 : S.ui.qopen); save(); render(false);
    if (S.ui.qopen) setTimeout(() => { const e = document.getElementById("qf-input"); if (e) window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - 70, behavior: "smooth" }); }, 50); },
  gotolist: t => { S.ui.mtab = t.dataset.mtab; S.ui.mview = "list"; S.ui.last = ""; go(t.dataset.tab); },
  goto: t => { if (t.dataset.mtab){ S.ui.mtab = t.dataset.mtab; S.ui.mview = "pick"; } go(t.dataset.tab, t.dataset.anchor); },
  mtab: t => { S.ui.last = ""; S.ui.madd = ""; S.ui.mtab = t.dataset.m; const mt = t.closest(".mtabs"), top0 = mt ? mt.getBoundingClientRect().top : 0; save(); render(false);
    const n = document.querySelector(".mtabs"); if (n && mt) window.scrollTo(0, window.scrollY + n.getBoundingClientRect().top - top0); else window.scrollTo(0, 0); },
  kotoAdd: () => { S.ui.kadd = true; S.ui.added = {}; save(); render(true); sheetIn(); },
  kotoAddClose: () => { S.ui.kadd = false; addedEnd("kdone"); },
  addKoto: t => { const id = t.dataset.id, a = S.ui.added = S.ui.added || {}, q = (S.todo[id] = S.todo[id] || {});
    if (a[id]){ ["on","hide"].forEach(k => { if (a[id][k] === undefined) delete q[k]; else q[k] = a[id][k]; }); delete a[id]; }
    else { a[id] = {on:q.on, hide:q.hide}; q.on = true; delete q.hide; }
    save(); render(true); },
  kotoDone: t => { const id = t.dataset.id, it = buildKoto().find(x => x.id === id); if (!it) return; const on = kSt(it) !== 3, bak = JSON.stringify(S.todo[id] || {}), km = (S.km || {}).auto, q = (S.todo[id] = S.todo[id] || {});
    q.on = true; q.st = on ? 3 : 0; if (on) q.doneAt = todayStr(); if (id === "kimeru" && km) S.km.auto = false; S.ui.open["k:" + id] = false; delete KPIN[id]; save();
    moveRow(t, on, toView(on), () => { S.todo[id] = JSON.parse(bak); if (id === "kimeru" && km) S.km.auto = km; save(); render(true); }); },
  hideK: t => { const id = t.dataset.id, hq = (S.todo[id] = S.todo[id] || {}), hon = hq.on; hq.on = false; S.ui.open["k:" + id] = false;
    const kc = t.closest(".kcard"), nb = kc && (kc.nextElementSibling && kc.nextElementSibling.classList.contains("kcard") ? kc.nextElementSibling : (kc.previousElementSibling && kc.previousElementSibling.classList.contains("kcard") ? kc.previousElementSibling : null)), nid = nb && nb.id, ntop = kc ? Math.max(kc.getBoundingClientRect().top, 80) : 0;
    save(); render(true);
    if (nid){ const n = document.getElementById(nid); if (n) window.scrollBy(0, n.getBoundingClientRect().top - ntop); } toast("一覧からはずしました（「＋ コトを追加する」で、もどせます）", () => { const o = S.todo[id] || {}; if (hon === undefined) delete o.on; else o.on = hon; save(); render(true); }); },
  hideM: t => { const k = t.dataset.k, hmName = ((t.closest(".icard") || document).querySelector(".iname") || {}).textContent || "品物"; S.mono[k] = S.mono[k] || {}; S.mono[k].hide = true;
    const ic = t.closest(".icard"), nb = ic && (ic.nextElementSibling && ic.nextElementSibling.classList.contains("icard") ? ic.nextElementSibling : (ic.previousElementSibling && ic.previousElementSibling.classList.contains("icard") ? ic.previousElementSibling : null)), nid = nb && nb.id, ntop = ic ? Math.max(ic.getBoundingClientRect().top, 80) : 0;
    save(); render(true);
    if (nid){ const n = document.getElementById(nid); if (n) window.scrollBy(0, n.getBoundingClientRect().top - ntop); } toast(hmName + "を、削除しました（下の「削除した品物」からもどせます）", () => { if (S.mono[k]) delete S.mono[k].hide; save(); render(true); }); },
  clearBd: t => { const i = +t.dataset.i, f = S.family[i]; if (!f) return; f.bdraw = null; birthApply(f, i, ""); const y = window.scrollY; render(false); window.scrollTo(0, y); },
  clearExp: t => { setPath(t.dataset.p, ""); afterChange(t.dataset.p); save(); const y = window.scrollY; render(false); window.scrollTo(0, y); toast("期限を消しました"); },
  showM: t => { const k = t.dataset.k; if (S.mono[k]) delete S.mono[k].hide; save(); render(true); },
  closeK: t => { S.ui.open[t.dataset.id] = false; kMoved(t.dataset.id.slice(2)); save(); render(true); const el = document.getElementById(t.dataset.card); if (el){ el.scrollIntoView({block:"start"}); window.scrollBy(0, -70); } },
  closeAllG: t => { S.ui.shut = S.ui.shut || {}; ["gb","gt","gf","gm","gr","ga","gc","gh","gw","gd","gn","gk"].forEach(k => { S.ui.shut[k + t.dataset.id] = true; }); save(); render(true); },
  openAllG: t => { S.ui.shut = S.ui.shut || {}; ["gb","gt","gf","gm","gr","ga","gc","gh","gw","gd","gn","gk"].forEach(k => { delete S.ui.shut[k + t.dataset.id]; }); save(); render(true); },
  allNone: t => { const m = S.family.find(x => x.id === t.dataset.id); if (!m) return; if (t.dataset.k === "adl") { m.adl = m.adl || {}; ADL_ITEMS.forEach(([x]) => { if (!m.adl[x]) m.adl[x] = "self"; }); } else if (t.dataset.k === "trait") { m.traitNone = m.traitNone || {}; TRAIT.forEach(([x]) => { if (!((m.trait || {})[x] || "").trim()) m.traitNone[x] = true; }); } else { m.teamNone = m.teamNone || {}; teamRows(m).forEach(x => { const has = x === "doc" ? m.mainHosp : (((m.team || {})[x] || "").trim() || ((m.team || {})[x + "Tel"] || "").trim()); if (!has) m.teamNone[x] = true; }); } save(); render(true); },
  showAllMed: t => { S.ui.showAllMed = S.ui.showAllMed || {}; S.ui.showAllMed[t.dataset.id] = !S.ui.showAllMed[t.dataset.id]; save(); render(true); },
  closeBlock: t => { S.ui.shut = S.ui.shut || {}; S.ui.shut[t.dataset.id] = true; save(); render(true); const el = document.getElementById(t.dataset.card); if (el){ el.scrollIntoView({block:"start"}); window.scrollBy(0, -70); } },
  toggleMem: t => { S.ui.shut = S.ui.shut || {}; const id = t.dataset.id; S.ui.shut[id] = !S.ui.shut[id]; save(); render(true); },
  wsHide: t => { const w = t.dataset.w, i = t.dataset.i, y = window.scrollY; setPath(`wstock.${w}.hide.${i}`, true); save(); render(false); window.scrollTo(0, y); },
  wsShow: t => { const w = t.dataset.w, i = t.dataset.i, y = window.scrollY; setPath(`wstock.${w}.hide.${i}`, false); save(); render(false); window.scrollTo(0, y); },
  wsAdd: t => { const w = t.dataset.w, el = document.getElementById("wsadd-" + w), n = el ? el.value.trim() : ""; if (!n) return; const y = window.scrollY; setPath(`wstock.${w}.extra`, ((S.wstock && S.wstock[w] && S.wstock[w].extra) || []).concat([{id:"x" + Date.now().toString(36), n}])); save(); render(false); window.scrollTo(0, y); },
  closeM: t => { S.ui.open[t.dataset.id] = false; expMoved(t.dataset.id); save(); render(true); const el = t.dataset.row && document.getElementById(t.dataset.row); if (el && !/^m[ei]/.test(t.dataset.id)){ const r = el.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight - 120){ window.scrollBy(0, r.top - 90); } } },
  toggle: t => { const id = t.dataset.id, pop = /^m[ei]/.test(id); if (pop && S.ui.open[id]) return ACT.closeM(t); if (pop) EXP0 = expOf(id); if (id.startsWith("k:")){ if (S.ui.open[id]) kMoved(id.slice(2)); else KPIN[id.slice(2)] = viewDone("koto"); } if (pop && !S.ui.open[id]) Object.keys(S.ui.open).forEach(k => { if (/^m[ei]/.test(k)) S.ui.open[k] = false; }); S.ui.open[id] = !S.ui.open[id]; save(); render();
    if (pop && S.ui.open[id]){ const p = document.querySelector(".lpop"); if (p){ const r = p.getBoundingClientRect(), lim = innerHeight - 100; if (r.bottom > lim) window.scrollBy({top: r.bottom - lim, behavior: "smooth"}); } } },
  ownWhy: t => { S.ui.kwhy = t.dataset.id; save(); render(); const i = S.customKoto.findIndex(c => c.id === t.dataset.id), e = i >= 0 && document.querySelector(`[data-p="customKoto.${i}.why"]`); if (e) e.focus(); },
  readDone: () => { const q = readSt() === 3 ? 0 : 3, o = S.todo["s-read"] = S.todo["s-read"] || {}; o.on = true; o.st = q; if (q === 3) o.doneAt = todayStr(); save(); render(true); },
  goHelpAdd: t => { const f = S.family[Number(t.dataset.i)]; if (f && !goV(f, "goHelp")){ f.goHelp = goHelpOf(f).join("\n"); save(); render(true); } },
  kotoJump: t => { S.ui.open["k:" + t.dataset.id] = true; go("koto", "kc-" + t.dataset.id); },
  monoJump: t => { S.ui.open["me" + t.dataset.k] = false; ACT.kotoJump(t); },
  qfDone: t => { const id = t.dataset.id; S.todo[id] = S.todo[id] || {}; S.todo[id].st = S.todo[id].st === 3 ? 0 : 3; save(); render(true); },
  qfHave: t => { const k = t.dataset.key, st = (S.mono[k] = S.mono[k] || {}), on = !!st.need && !!st.have; if (on){ st.have = false; st.need = false; } else { st.need = true; st.have = true; } save(); render(true); },
  qfAdd: t => { const k = t.dataset.age; S.family.push({id:uid(), name:"", age:k, ageSet:true, tel:"", conds:[], birth:"", emWho:"", emName:"", emTel:"", noPdf:false, cares:{}, auto:true}); { const nm = S.family[S.family.length - 1]; S.ui.shut = S.ui.shut || {}; G_ORDER.forEach(g => { if (g !== "gb" && g !== "gp") S.ui.shut[g + nm.id] = true; }); } sortFamily(); syncCare(); save(); render(true); },
  qfSub: t => { const k = t.dataset.age; for (let i = S.family.length - 1; i >= 0; i--){ const f = S.family[i]; if (f.age !== k) continue;
      if (!(f.name || "").trim() && !(f.tel || "").trim() && !(f.birth || "").trim() && !(f.conds || []).length && !(typeof careHas === "function" && careHas(f))){ S.family.splice(i, 1); Object.values(S.worst).forEach(a => a.forEach(s => { if (s.acts) delete s.acts[f.id]; })); syncCare(); save(); render(true); }
      else toast("名前などを入れた家族は、「わが家のデータ」で消してください");
      return; } },
  addMember: () => { S.family.push({id:uid(), name:"", age:"adult", ageSet:false, tel:"", conds:[], birth:"", emWho:"", emName:"", emTel:"", noPdf:false, cares:{}}); { const nm = S.family[S.family.length - 1]; S.ui.shut = S.ui.shut || {}; S.ui.shut[nm.id] = false; G_ORDER.forEach(g => { if (g !== "gb" && g !== "gp") S.ui.shut[g + nm.id] = true; }); } save(); render(); },
  delMember: t => { const i = +t.dataset.i; const id = S.family[i].id; S.family.splice(i, 1);
    Object.values(S.worst).forEach(a => a.forEach(s => { if (s.acts) delete s.acts[id]; })); save(); render(); },
  addHist: t => { const f = S.family[+t.dataset.i]; histOf(f).push({when:"", what:"", where:""}); save(); render(); },
  delHist: t => { histOf(S.family[+t.dataset.i]).splice(+t.dataset.c, 1); save(); render(); },
  addSurg: t => { surgOf(S.family[+t.dataset.i]).push({when:"", what:"", where:""}); save(); render(); },
  delSurg: t => { surgOf(S.family[+t.dataset.i]).splice(+t.dataset.c, 1); save(); render(); },
  addCond: t => { const f = S.family[+t.dataset.i]; (f.conds = f.conds || []).push({id:uid(), n:"", hosp:"", htel:"", meds:[]}); save(); render(); },
  addAllerg: t => { const f = S.family[+t.dataset.i]; allergyRows(f).push({t:"drug", n:"", nSel:"", drug:"", sym:""}); save(); render(); },
  delAllerg: t => { const f = S.family[+t.dataset.i]; allergyRows(f).splice(+t.dataset.c, 1); syncAllergy(f); save(); render(); },
  delCond: t => { S.family[+t.dataset.i].conds.splice(+t.dataset.c, 1); save(); render(); },
  addMed: t => { S.family[+t.dataset.i].conds[+t.dataset.c].meds.push({n:"", dose:"", time:""}); save(); render(); setTimeout(() => { const s = document.querySelectorAll(".ippop .sub.cond")[+t.dataset.c], r = s ? s.querySelectorAll(".medrow") : [], l = r[r.length - 1]; if (l){ l.scrollIntoView({block:"center"}); const x = l.querySelector("input"); if (x) x.focus(); } }, 30); },
  delMed: t => { S.family[+t.dataset.i].conds[+t.dataset.c].meds.splice(+t.dataset.m, 1); save(); render(); },
  addPet: () => { S.pets.push({id:uid(), name:"", kind:"dog", sex:"", neuter:"", birth:"", weight:"", chip:"", chipNo:"", vac:"", vacDate:"", tag:"", illness:"", meds:"", allergy:"", hosp:"", htel:"", note:""}); save(); render(); },
  delPet: t => { S.pets.splice(+t.dataset.i, 1); save(); render(); },
  addPlace: t => { S.places.push({id:uid(), kind:t.dataset.kind, label:""}); save(); render(); },
  delPlace: t => { const i = +t.dataset.i; const id = S.places[i].id; S.places.splice(i, 1); delete S.land[id]; save(); render(); },
  addWorst: t => { S.worst[t.dataset.w].push({id:uid(), when:"", text:"", acts:{}}); save(); render(); },
  delWorst: t => { S.worst[t.dataset.w].splice(+t.dataset.i, 1); save(); render(); },
  copyMail: async () => { try{ await navigator.clipboard.writeText(CONTACT.mail); toast("メールアドレスをコピーしました"); }catch(e){ toast(CONTACT.mail); } },
  addRoom: t => { S.rooms.push({id:uid(), name:t.dataset.name||"", kind:t.dataset.kind||"room", red:[], things:{fall:[],drop:[],move:[],fly:[]}, other:{fall:"",drop:"",move:"",fly:""}, safe:"", near:"", block:"", picks:[]}); save(); render(); },
  delRoom: t => { S.rooms.splice(+t.dataset.i, 1); save(); render(); },
  addCustomKoto: () => {
    const t = (document.getElementById("ck-t")||{}).value || "";
    if (!t.trim()) { toast("何をするかを書いてください"); return; }
    const wv = (document.getElementById("ck-ph")||{value:"p1"}).value || "p1";
    S.customKoto.push({id:"c"+uid(), t:t.trim(), ph:/^p\d$/.test(wv) ? +wv.slice(1) : 1, where:/^p\d$/.test(wv) ? "" : wv, why:((document.getElementById("ck-w")||{}).value||"").trim()});
    (S.ui.added = S.ui.added || {})["own" + S.customKoto.length] = {}; save(); render(true); toast(t.trim() + "を、一覧に入れました");
  },
  delCustomKoto: t => { S.customKoto = S.customKoto.filter(c => c.id !== t.dataset.id); save(); render(); },
  addCustomMono: () => {
    const n = (document.getElementById("cm-n")||{}).value || "";
    if (!n.trim()) { toast("品名を書いてください"); return; }
    const id = "c"+uid();
    S.customMono.push({id, name:n.trim(), cat:(document.getElementById("cm-c")||{}).value||"info", pl:S.ui.mtab});
    (S.mono[`${id}@${S.ui.mtab}`] = S.mono[`${id}@${S.ui.mtab}`] || {}).need = true;
    (S.ui.added = S.ui.added || {})["own" + id] = {}; save(); render(true); toast(n.trim() + "を、一覧に入れました");
  },
  mper: t => { S.ui.mper = t.dataset.id; Object.keys(S.ui.open).forEach(k => { if (/^m[ei]/.test(k)) S.ui.open[k] = false; }); save(); render(true); },
  monoDone: t => { const k = t.dataset.k, r = monoRowsAll().find(x => x.key === k); if (!r) return; const st = (S.mono[k] = S.mono[k] || {}), bak = JSON.stringify(st), i = t.dataset.i, f = t.dataset.f || "", x = i ? rowItems(r)[+i] : null, on = !(x ? itemHave(r, x) : rowDone(r, f));
    setHave(r, f, x, on); save(); moveRow(t, on, (x ? x.n : shortName(r.name)) + "を、" + toView(on), () => { S.mono[k] = JSON.parse(bak); save(); render(true); }); },
  monoAdd: () => { S.ui.madd = S.ui.mtab || "b"; S.ui.added = {}; closePops(); save(); render(true); sheetIn(); },
  monoAddClose: () => { S.ui.madd = ""; addedEnd("mdone"); },
  addMono: t => { const k = t.dataset.k, r = monoRowsAll().find(x => x.key === k); if (!r) return; const st = (S.mono[k] = S.mono[k] || {}), a = S.ui.added = S.ui.added || {};
    if (a[k]){ Object.assign(st, {need:a[k].need, who:a[k].who, hide:a[k].hide}); delete a[k]; }
    else { a[k] = {need:!!st.need, who:(st.who || []).slice(), hide:st.hide}; st.hide = false; if (byWho(r)) st.who = r.elig.map(e => e[0]); else st.need = true; }
    save(); render(true); },
  delCustomMono: t => { S.customMono = S.customMono.filter(c => c.id !== t.dataset.id); save(); render(); },
  addItem: t => { const st = (S.mono[t.dataset.k] = S.mono[t.dataset.k] || {}); (st.items = st.items || []).push({n:"", exp:"", q:""}); save(); render(); },
  addItemDraft: t => { const k = t.dataset.k, d = ITEM_DRAFT[k] || {}; const nm = (d.n || "").trim();
    if (!nm){ toast("品名を入れてください"); const el = document.querySelector(`[data-dk="${k}|n"]`); if (el) el.focus(); return; }
    const st = (S.mono[k] = S.mono[k] || {}); r = monoRowsAll().find(x => x.key === k), on = viewDone("mono") || !!d.exp, nx = {n:nm, q:d.q || "", kcal:d.kcal || "", ml:d.ml || "", exp:d.exp || ""};
    if (r) itemsHave(r); (st.items = st.items || []).push(nx); if (on) nx.have = true; if (r) syncHave(r); delete ITEM_DRAFT[k]; save(); render(); toast(nm + "を、" + (on ? "「備えた」" : "「まだ」") + "に入れました"); },
  delItem: t => { const st = S.mono[t.dataset.k]; const r = monoRowsAll().find(x => x.key === t.dataset.k); if (st && st.items){ if (r) itemsHave(r); st.items.splice(+t.dataset.i, 1); S.ui.open["mi" + t.dataset.k + "|" + t.dataset.i] = false; } save(); render(); },
  removeNeed: t => { const k = t.dataset.k, st = (S.mono[k] = S.mono[k] || {}), rnR = monoRowsAll().find(r => r.key === k), rnName = rnR ? rnR.name : "品物", rnBak = JSON.stringify({need:st.need, who:st.who || []}); if (t.dataset.f){ st.who = (st.who || []).filter(x => x !== t.dataset.f); } else { st.need = false; st.who = []; } S.ui.last = ""; save(); render(); toast(rnName + "を、一覧からはずしました（「＋ 物を追加する」で、もどせます）", () => { const o = JSON.parse(rnBak), q = (S.mono[k] = S.mono[k] || {}); q.need = o.need; q.who = o.who; save(); render(true); }); },
  mview: t => { S.ui.last = ""; S.ui.mview = t.dataset.v; const mt = t.closest(".mtabs"), top0 = mt ? mt.getBoundingClientRect().top : 0; save(); render(false);
    const nn = document.querySelector(".mtabs.two"); if (nn && mt) window.scrollTo(0, window.scrollY + nn.getBoundingClientRect().top - top0); else window.scrollTo(0, 0); },
  skipMono: t => { const k = t.dataset.k; (S.mono[k] = S.mono[k] || {}).skip = true; save(); render(); },
  unskipMono: t => { const k = t.dataset.k; (S.mono[k] = S.mono[k] || {}).skip = false; save(); render(); },
  pdf: t => prnAsk(t.dataset.kind),
  prnForm: t => prnForm(t.dataset.kind),
  prnGo: t => prnGo(t.dataset.kind, t.dataset.hand === "1"),
  expJson: () => exportJson(),
  tipOff: () => { S.ui.tipOff = Date.now(); save(); render(true); },
  tipHow: () => { A2 = true; render(false); window.scrollTo(0, 0); },
  impYes: () => { const t = PENDING_IMP, o = document.getElementById("ov"); if (o) o.remove(); PENDING_IMP = ""; applyImport(t); },
  impNo: () => { const o = document.getElementById("ov"); if (o) o.remove(); PENDING_IMP = ""; toast("やめました"); },
  pickImp: () => openImportPanel(),
  impFile: () => { const f = document.getElementById("top-imp"); const o = document.getElementById("ov"); if (o) o.remove(); if (f){ f.value = ""; f.click(); } },
  impPaste: () => { const t = document.getElementById("imp-t"), v = t ? t.value.trim() : "";
    if (!v){ toast("メモに残した文字を貼りつけてください"); return; }
    askImport(v); },
  copyAgain: async () => { const t = document.getElementById("cp-t"); if (!t) return; try{ await navigator.clipboard.writeText(t.value); toast("コピーしました"); }catch(e){ t.focus(); t.select(); toast("文字を選びました。コピーしてください"); } },
  copyJson: () => copyJson(),
  importJson: () => importJson(),
  wipe1: () => { S.ui.wipe = true; render(); },
  wipe2: () => { S = defaults(); try{ store().removeItem(KEY); store().removeItem(TSKEY); }catch(e){} render(false); window.scrollTo(0,0); toast("入力内容を消しました"); },
  wipeNo: () => { S.ui.wipe = false; render(); },
  savePdf: async () => { const L = window.PDF_LAST; const w = document.getElementById("pdf-why"); if (!L) return; let why = "";
    try{ const dl = await getDownloads(); if (dl){ await dl.save({filename:L.name, data:L.blob}); toast("保存しました"); const o = document.getElementById("ov"); if (o) o.remove(); return; } why = "ファイル保存の機能が、この画面では使えません。"; }
    catch(e){ if (e && e.code === "declined") return; why = "保存できませんでした：" + ((e && (e.code || e.name)) || "不明") + (e && e.message ? " / " + String(e.message).slice(0, 80) : "") + "。"; }
    try{ const u = URL.createObjectURL(L.blob); const nw = window.open(u, "_blank"); if (nw){ if (w) w.textContent = why + "別のページでPDFを開きました。そこから保存してください。"; return; } }catch(e){}
    if (w) w.textContent = why + "下の画像を長押しして、保存してください。"; },
  closeOverlay: () => { const o = document.getElementById("ov"); if (o) o.remove(); }
};

document.addEventListener("focusout", ev => {
  if (!PENDING) return;
  const ft = ev.target, fp = ft && ft.dataset && ft.dataset.p, ftop = fp && ft.getBoundingClientRect ? ft.getBoundingClientRect().top : null;
  setTimeout(() => {
    const a = document.activeElement;
    if (a && a !== document.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.dataset && a.dataset.p !== undefined && TEXTY.has(a.type || a.tagName.toLowerCase())) return;
    if (PENDING){ PENDING = false; render();
      if (fp && ftop !== null){ const n = [...document.querySelectorAll("[data-p]")].find(x => x.dataset.p === fp); if (n) window.scrollBy(0, n.getBoundingClientRect().top - ftop); } }
  }, 60);
});

document.addEventListener("change", e => {
  const f = e.target;
  if (f && f.id === "top-imp" && f.files && f.files[0]){ const r = new FileReader(); r.onload = () => askImport(String(r.result)); r.readAsText(f.files[0]); f.value = ""; }
});

(function(){ const upd = () => { const b = document.querySelector(".totop"); if (b) b.classList.toggle("on", window.scrollY > 400); };
  window.addEventListener("scroll", upd, {passive:true}); setInterval(upd, 600); })();

/* かかりつけ医の選択肢は、押す直前に、いまの病院の名前から作りなおす */
(() => { const refresh = e => { const t = e.target; if (!t || !t.matches || !t.matches("select[data-hosp]")) return; const m = S.family[+t.dataset.hosp]; if (!m) return; const cur = String(m.mainHosp || ""); t.innerHTML = hospOpts(m).map(([v, l]) => `<option value="${esc(v)}" ${cur === v ? "selected" : ""}>${esc(l)}</option>`).join(""); };
  document.addEventListener("pointerdown", refresh, true); document.addEventListener("focusin", refresh, true); })();

/* プルダウンで選んだ名前を、入力欄の値として入れる（「その他」は、自分で書く） */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("select[data-pick]")) return; const p = t.dataset.pick, v = t.value;
  if (v === "__other"){ setPath(p, ""); setPath(p + "Sel", "other"); } else { setPath(p, v); setPath(p + "Sel", ""); }
  save(); render(); if (v === "__other"){ const n = document.querySelector(`[data-p="${p}"]`); if (n && n.focus) n.focus({preventScroll:true}); } });

/* 年代を、利用者が選んだ時だけ、「選んだ」ことにする（選ぶまでは、大人として数える） */
function applyAge(f){ f.ageSet = true;
  if (["milk", "wean", "toddler"].includes(f.age)){ f.cares = f.cares || {}; if (!f.cares.infant){ f.cares.infant = true; f.infantAuto = true; } }
  else if (f.infantAuto){ if (f.cares) f.cares.infant = false; f.infantAuto = false; }
  if (f.age === "senior"){ f.cares = f.cares || {}; if (!f.cares.senior){ f.cares.senior = true; f.seniorAuto = true; } }
  else if (f.seniorAuto){ if (f.cares) f.cares.senior = false; f.seniorAuto = false; } }
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("select[data-agepick]")) return; const f = S.family[+t.dataset.agepick]; if (!f || !t.value) return; f.age = t.value; applyAge(f); save(); render(); });
/* 生年月日を入れたら、年代を自動で選ぶ（乳児の「母乳・ミルク」と「離乳食」は、自分で選ぶ） */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("input[type=date][data-p]")) return; const mb = t.dataset.p.match(/^family\.(\d+)\.birth$/); if (!mb) return; const f = S.family[+mb[1]], b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.value || ""); if (!f || !b) return;
  const n = new Date(); let mo = (n.getFullYear() - +b[1]) * 12 + (n.getMonth() + 1 - +b[2]); if (n.getDate() < +b[3]) mo--; if (mo < 0) return;
  const y = Math.floor(mo / 12), a = mo < 18 ? (["milk", "wean"].includes(f.age) && f.ageSet !== false ? f.age : "") : y < 6 ? "toddler" : y < 12 ? "child" : y < 18 ? "teen" : y < 65 ? "adult" : "senior";
  if (a && (f.age !== a || f.ageSet === false)){ f.age = a; applyAge(f); }
  save();
  /* 日付を選んでいる途中で画面を描き直すと、カレンダーが消える。ここでは描き直さず、日付の欄から離れた時に描き直す */
  const sel = document.querySelector(`select[data-agepick="${+mb[1]}"]`); if (sel && f.ageSet) sel.value = f.age;
  if (!t.__rr){ t.__rr = true; t.addEventListener("blur", () => { t.__rr = false; render(); }, { once: true }); } });
/* 妊娠していますか？（女性）→ 妊婦のチェックと、妊娠の欄に反映 */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("[data-pq]")) return; const f = S.family[+t.dataset.pq]; if (!f) return; f.preg = f.preg || {}; f.preg.state = t.value; f.cares = f.cares || {};
  if (t.value === "no"){ f.cares.pregnant = false; } else { f.cares.pregnant = true; }
  save(); render(); });
/* アレルギーの種類を変えたら、前の種類の中身は消す */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("select[data-atype]")) return; const [i, j] = t.dataset.atype.split(":").map(Number), r = (allergyRows(S.family[i]) || [])[j]; if (!r) return; r.t = t.value; r.n = ""; r.nSel = ""; r.drug = ""; syncAllergy(S.family[i]); save(); render(); });

/* 「なし」だけのボタン（必要な配慮・医療ケア）。もう一度押すと、外れる */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("input[data-ynno]")) return; const [i, k] = t.dataset.ynno.split(":"), m = S.family[+i]; if (!m) return; const c = YNC[k]; m[c.no] = !!t.checked; m[c.yes] = false; save(); render(); });
/* 電話番号：入力が終わったら、ハイフンを自動で入れる（決まりにない番号は、そのまま） */
/* 市外局番は、「3桁のほかに4桁の局番がある」番号（072・042・048など）が、桁だけでは見分けられない。見分けのつく局番だけを、ここに入れる（私の記憶で、確認できていない） */
const AREA3 = new Set("011 044 045 052 072 075 078 092".split(" "));
function fmtTel(v){ let d = String(v || "").replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 0xFEE0)); if (/[+＋]/.test(d)) return v; d = d.replace(/\D/g, ""); if (!/^0/.test(d)) return v;
  if (/^(0120|0800)/.test(d) && d.length === 10) return d.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1-$2-$3");
  if (/^(050|070|080|090)/.test(d) && d.length === 11) return d.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3");
  if (/^0[36]/.test(d) && d.length === 10) return d.replace(/^(\d{2})(\d{4})(\d{4})$/, "$1-$2-$3");
  if (d.length === 10 && AREA3.has(d.slice(0, 3))) return d.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  return v; }
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("input[type=tel][data-p]")) return; const nv = fmtTel(t.value); if (nv !== t.value){ t.value = nv; t.dispatchEvent(new Event("input", { bubbles: true })); } });
/* 「あり／なし」を選ぶ（あり：入力欄が出る。なし：何も出ない） */
document.addEventListener("change", e => { const t = e.target; if (!t || !t.matches || !t.matches("input[data-yn]")) return; const [i, k] = t.dataset.yn.split(":"), m = S.family[+i]; if (!m) return; const c = YNC[k];
  if (t.value === "yes"){ m[c.no] = false; m[c.yes] = true;
    if (k === "cond" && !(m.conds || []).length) (m.conds = m.conds || []).push({id:uid(), n:"", hosp:"", htel:"", meds:[]});
    if (k === "hist" && !histOf(m).length) histOf(m).push({when:"", what:"", where:""});
    if (k === "surg" && !surgOf(m).length) surgOf(m).push({when:"", what:"", where:""});
    }
  else { m[c.yes] = false; m[c.no] = true; if (k === "cond") m.conds = []; if (k === "hist") m.hist = []; if (k === "surg") m.surg = []; if (k === "allergy"){ m.allerg = []; m.foods = []; m.foodSym = ""; m.foodOther = ""; m.allergy = ""; } }
  save(); render(); });


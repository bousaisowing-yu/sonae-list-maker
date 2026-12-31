/* ===== 状態・保存・入力の仕組み ===== */
/* 保存は、使う人の端末の中（localStorage）だけ。外には送らない。KEY を変えると、入力が消えて見えるので、変えない */
/* 試すページ（tameshi/）：まだ公開していない「家族に送る」を、本物のスマホで試す所。入力は、今のアプリとは別の場所に保存する。
   公開する時は、FS_ON を true にして、tools/build.mjs の tameshi も消す */
const TAMESHI = !!window.TAMESHI, FS_ON = TAMESHI;
const KEY = "wagaya-bosai-karte-v1" + (TAMESHI ? "-tameshi" : "");
/* お試し版（otameshi/）：いつも、初めて開いた人の画面から始まる。端末の中の本物の入力は、読まないし、書きかえない */
const TRY = !!window.OTAMESHI, TOP = TRY || TAMESHI ? "../" : "";
const store = () => TRY ? window.OTAMESHI : localStorage;
const uid = () => Math.random().toString(36).slice(2, 8);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl = s => esc(s).replace(/\n/g, "<br>");

function defaults(){
  return {
    v: 1,
    family: [], care: {}, housing: "", housingTotal: "", housingFloor: "", days: 3,
    places: [], shelter: "", msgTel: "",
    worst: {apart:[], night:[], kids:[]}, talkNote: "", kaeriNote: "", shelterNote: "", contactAlt: [], contactOther: "", evac: {}, km: {}, /* km：家族で決めておくこと（15b-kimeru.js） */
    hosp: {n:"", t:""}, epi: {place:"", know:false, exp:""}, alarm: {since:"", has:""}, breaker: {since:"", has:""}, fext: {has:"", since:"", exp:""}, acard: {allergy:"", meds:"", name:"", tel:""},
    meet: {quake:{a:"",b:""}, tsunami:{a:"",b:""}, flood:{a:"",b:""}, landslide:{a:"",b:""}},
    land: {home:{tsunami:"",flood:"",landslide:"",shindo:""}},
    consultMap: {}, unk: {},
    bldg: {year:"",month:"",structure:"",kakunin:"",qual:"",diag:"",diagNote:"",retro:"",retroYear:"",ext:"",extNote:""},
    bpick: [],
    rooms: [],
    todo: {}, choice: {},
    docs: {ll:{}, ins:[{},{},{}], other:[{},{},{}], chk:[]},
    pets: [],
    stash: {bag:"", stock:"", docs:""}, expFrom: "2", /* expFrom：期限を知らせ始める時期。最初は2か月前（16b-expiry.js） */
    medical: {dev:[], devOther:"", battery:"", vendor:"", vtel:"", nurse:"", ntel:"", helper:"", htel:"", think:""},
    terrainNote: "",
    per: {diaper:"", period:""},
    mono: {}, customKoto: [], customMono: [], names: [],
    ui: {tab:"home", open:{}, mtab:"s", exportedAt:""}
  };
}
function merge(base, add){
  if (add == null || typeof add !== "object" || Array.isArray(add)) return add === undefined ? base : add;
  const out = Array.isArray(base) ? base : Object.assign({}, base);
  for (const k of Object.keys(add)){
    const b = base ? base[k] : undefined;
    out[k] = (b && typeof b === "object" && !Array.isArray(b) && add[k] && typeof add[k] === "object" && !Array.isArray(add[k])) ? merge(b, add[k]) : add[k];
  }
  return out;
}
const hasOwn = k => { const o = S[k] || {}; return o.has === "yes" || !!(o.since || o.exp); };
const alarmDue = () => { const m = /^(\d{4})-(\d{2})$/.exec((S.alarm && S.alarm.since) || ""); return m ? (Number(m[1]) + 10) + "年" + Number(m[2]) + "月" : ""; };
let S = defaults();
let storageOK = true;
let saveTimer = 0;
function load(){
  try{
    const raw = store().getItem(KEY);
    if (raw) S = migrate(merge(defaults(), JSON.parse(raw)));
  }catch(e){ storageOK = false; }
}
/* 333で、最初から出す物を減らし、物を分けたり、置き場所を移したりした。前から使っている人の一覧は、減らしも増やしもしない。
   333からは、家族がいれば lighter2@s が必ずあるので、ないものは、前の版のデータ */
function oldMono(o){
  const m = o.mono || {}, fam = o.family || [], td = o.todo = o.todo || {}, copy = x => JSON.parse(JSON.stringify(x));
  if (!fam.length || !Object.keys(m).length || m["lighter2@s"]) return;
  /* 分けた物：前の印を、両方に付ける（数量は、分けた先には写さない） */
  [["candle@s","lighter2@s"],["idcard@d","dtechod@d"],["diaper@b","wipes@b"],["diaper@s","wipes@s"],["mdsup@s","suction@s"]].forEach(([a, b]) => { if (m[a]){ m[b] = copy(m[a]); delete m[b].qty; delete m[b].exp; } });
  if (!m["lighter2@s"]) m["lighter2@s"] = {need:false};
  /* 持ち出し袋から、普段持ち歩くものへ移した物 */
  const has = k => f => !!(f.cares || {})[k], baby = f => INF.includes(f.age), epi = fam.filter(f => (f.epi || {}).has === "yes");
  [["mch", baby],["sling", baby],["nurscape", f => INF0.includes(f.age)],["mmark", has("pregnant")],["tecyo", has("vision")],["epi", epi.length ? f => epi.includes(f) : has("allergy")]].forEach(([id, p]) => {
    const w = m[id + "@b"], ids = fam.filter(p).map(f => f.id); if (!w || m[id + "@d"] || !ids.length) return;
    m[id + "@d"] = Object.assign(copy(w), {who:w.need ? ids : [], autoWho:ids}); delete m[id + "@b"]; });
  /* アレルギーのある人の「持病の薬」と「常用薬」は、「アレルギーの薬」の1つにまとめた */
  const d = m["drug@b"], other = fam.some(f => (f.conds || []).length || has("mental")(f) || has("internal")(f));
  if (d && !other && fam.some(has("allergy"))){
    const f = m["fdrug@b"] = m["fdrug@b"] || {}, on = [d, f].filter(x => x.need);
    f.items = (f.items || []).concat(d.items || []); f.have = on.length > 0 && on.every(x => x.have); f.need = on.length > 0;
    f.qty = f.qty || d.qty || ""; f.exp = [f.exp, d.exp].filter(Boolean).sort()[0] || ""; delete m["drug@b"];
  }
  /* 備えるコトへ移した物は、そのコトを一覧に入れる */
  [["alarm@s","alarm"],["comfort@b","calm-dev"],["toy@b","calm-kid"],["wcharge@s","wc-charge"]].forEach(([k, id]) => { if (m[k] && m[k].need && !m[k].hide){ const t = td[id] = td[id] || {}; if (!t.hide) t.on = true; } });
  /* なくした物を使っていた人には、「自分で追加した物」として残す */
  if ((m["walker@s"] || {}).need && !m["walker@s"].hide) (o.customMono = o.customMono || []).push({id:"walker", name:"シルバーカー・歩行器", cat:"med", pl:"s"});
  o.keepMono = true;
}
/* 2つが一緒だった物の入力を、分けた物の全部に写す。1回だけ行う（splitV） */
function splitOld(o){
  if (o.splitV) return; o.splitV = 1; const mono = o.mono || {}, copy = x => JSON.parse(JSON.stringify(x));
  SPLIT.forEach(([a, was, ...more]) => ["d","b","s"].forEach(L => {
    const st = mono[a + "@" + L]; if (!st) return; const ids = [a].concat(more), lots = st.items || [], src = copy(st);
    ids.forEach((id, n) => { const k = id + "@" + L, m = MONO.find(x => x.id === id); if (!m || (n && mono[k])) return; const t = n ? (mono[k] = copy(src)) : st;
      if (!lots.length) return;
      t.items = src.items.filter(x => { const name = (x.n || "").trim(); if (name === was || !name) return true; const hit = ids.filter(i => SPLIT_KW[i] && new RegExp(SPLIT_KW[i]).test(name)); return hit.length === 1 ? hit[0] === id : id !== "petwater"; })
        .map(x => { const y = copy(x); if ((x.n || "").trim() === was) y.n = shortName(m.name); if (n && ((x.n || "").trim() === was || !(SPLIT_KW[id] && new RegExp(SPLIT_KW[id]).test(x.n || "")))){ delete y.kcal; delete y.ml; } return y; }); }); }));
}
function migrate(o){
  /* 前の版の expWhen。最初の「1か月前」のままの人は、新しい最初の「2か月前」にする。ほかを選んでいた人は、そのまま残す */
  if (o.expWhen !== undefined){ if (["15","2"].includes(String(o.expWhen))) o.expFrom = String(o.expWhen); delete o.expWhen; }
  if (o.meet){
    o.evac = o.evac || {}; o.evac.home = o.evac.home || {};
    ["tsunami","flood","landslide"].forEach(k => { const m = o.meet[k]; if (m && (m.a || m.b) && !o.evac.home[k]){ o.evac.home[k] = {a:m.a || "", b:m.b || ""}; } });
  }
  (o.family || []).forEach(f => { if (f.age === "infant") f.age = "milk"; });
  if (o.family && o.family.length && !o.family.some(f => f.cares) && o.care){
    const old = Object.assign({}, o.care); delete old.pet;
    o.family.forEach((f, i) => { f.cares = i === 0 ? Object.fromEntries(Object.entries(old).filter(([k, v]) => v)) : {}; });
    if (o.care.pet && !(o.pets || []).length) o.pets = [{id:"p"+Date.now().toString(36), name:"", kind:"dog", sex:"", neuter:"", birth:"", weight:"", chip:"", chipNo:"", vac:"", vacDate:"", tag:"", illness:"", meds:"", allergy:"", hosp:"", htel:"", note:""}];
  }
  (o.family || []).forEach(f => {
    f.cares = f.cares || {};
    if (!f.conds){
      f.conds = [];
      if ((f.illness || "").trim() || (f.meds || "").trim()) f.conds.push({id:"c" + Math.random().toString(36).slice(2, 7), n:(f.illness || "").trim(), hosp:"", htel:"", meds:(f.meds || "").trim() ? [{n:f.meds.trim(), dose:"", time:""}] : []});
      f.illness = ""; f.meds = "";
    }
  });
  (o.rooms || []).forEach(r => { r.things = Object.assign({fall:[],drop:[],move:[],fly:[]}, r.things || {}); r.other = Object.assign({fall:"",drop:"",move:"",fly:""}, r.other || {}); });
  Object.values(o.mono || {}).forEach(st => { if (st.need === undefined && (st.have || (st.who || []).length) && !st.skip) st.need = true; });
  ["b","s"].forEach(L => { const m = o.mono || {}, st = m["nofire@" + L]; if (st && st.items && !m["nofire2@" + L]){ m["nofire2@" + L] = st; delete m["nofire@" + L]; } });
  oldMono(o);
  /* 2026-12-31に分けた物（紙とティッシュ、マスクと消毒液）。前の印を、両方に付ける */
  [["tp","tissue"],["mask","sanit"]].forEach(([a, b]) => ["b","s"].forEach(L => { const m = o.mono || {}, x = m[a + "@" + L]; if (x && !m[b + "@" + L]){ m[b + "@" + L] = Object.assign(JSON.parse(JSON.stringify(x)), {items:[], qty:"", exp:"", have:!!x.have || (x.items || []).some(i => i.have)}); } }));
  splitOld(o);
  RENAMED.forEach(([id, was]) => ["d","b","s"].forEach(L => (((o.mono || {})[id + "@" + L] || {}).items || []).forEach(x => { if ((x.n || "").trim() === was) x.n = shortName(MONO.find(m => m.id === id).name); })));
  stockFix(o.mono, o.customMono);
  if (o.housing === "own") o.housing = "own-house";
  if (o.housing === "rent") o.housing = "rent-house";
  if (Array.isArray(o.split)){
    o.split.forEach(x => o.worst.apart.push({id:x.id, when:"", text:x.text || "", acts:x.acts || {}}));
    delete o.split;
  }
  mergeOld(o);
  return o;
}
/* まとめた項目へ、前に選んだ内容を移す。［前の id, まとめた先の id］ */
const MERGED = [["k171alt","meet"],["alt","evacplace"],["zai","evacplace"],["walkroad","routewalk"],["v-route","routewalk"],["p-walk","routewalk"],["pet-route","routewalk"],["d-route","routewalk"],["evac","d-with"],["timing","d-with"],["sr-neigh","d-with"],["welfare","roster"]];
function mergeOld(o){
  const td = o.todo = o.todo || {}, ch = o.choice = o.choice || {};
  const names = (list, picked) => list.filter(([k]) => Array.isArray(picked) && picked.includes(k)).map(x => x[1]);
  const add = (cur, more) => [String(cur || "").trim()].concat(more).filter(Boolean).join("\n");
  const c = names(OLD_PICK.contact, o.contactAlt), a = names(OLD_PICK.alt, ch.alt), l = names(OLD_PICK.life, ch.life);
  if (c.length){ o.contactOther = add(o.contactOther, c); o.contactAlt = []; }
  if (a.length){ td.evacplace = td.evacplace || {}; td.evacplace.n = add(td.evacplace.n, a); ch.alt = []; }
  if (l.length){ td.life = td.life || {}; td.life.memo = add(td.life.memo, ["やってみたもの：" + l.join("、")]); ch.life = []; }
  /* 2か所に書く形だった物を、「わが家のデータ」の1か所に移す。違う内容が両方にある時は、どちらも残す */
  const t1 = v => String(v || "").trim(), fam = o.family || [];
  const move = (from, a, b, to, c, d) => { /* from[a]=名前・from[b]=電話 を、to[c]・to[d] へ */
    const n = t1(from[a]), t = t1(from[b]); if (!n && !t) return false;
    if ((n && t1(to[c]) && t1(to[c]) !== n) || (t && t1(to[d]) && t1(to[d]) !== t)) return false;
    if (n) to[c] = n; if (t) to[d] = t; return true; };
  const pr = fam.find(f => f.preg && f.preg.state === "pregnant");
  if (pr && o.hosp && move(o.hosp, "n", "t", pr.preg, "hosp", "htel")){ o.hosp.n = ""; o.hosp.t = ""; }
  const md = fam.filter(f => (f.cares || {}).medical);
  if (md.length && o.medical) [["vendor","vtel"],["nurse","ntel"],["helper","htel"]].forEach(([a, b]) => {
    const moved = md.map(f => { f.team = f.team || {}; const ok = move(o.medical, a, b, f.team, a, a + "Tel"); if (ok && f.teamNone) f.teamNone[a] = false; return ok; });
    if (moved.every(Boolean)){ o.medical[a] = ""; o.medical[b] = ""; } });
  /* 前の項目が一覧にあったのに、まとめた先を一覧からはずしていた時は、1回だけ一覧にもどす */
  /* 道を歩く項目に書いたメモを、まとめた項目のメモへ */
  [["walkroad","memo","車いすや杖で歩く道"],["v-route","a","いつもの道"],["v-route","b","別の道"],["p-walk","memo","お腹が大きい時に歩く道"],["pet-route","memo","ペットと歩く道"],["d-route","memo","迷いやすい所"]].forEach(([k, f, l]) => {
    const v = t1((td[k] || {})[f]); if (!v) return;
    const y = td.routewalk = td.routewalk || {};
    if (f === "b" && !t1(y.b)) y.b = v; else y.memo = add(y.memo, l + "：" + v);
    td[k][f] = "";
  });
  /* 避難のしかた・避難するタイミングを、「避難に手助けがいる人の動き方」へ。当てはまる人が1人ならその人の欄へ、2人以上なら、だれの分か分からないので、下の「前に書いた分」へ */
  const NEED = ["pregnant","mobility","vision","hearing","medical","internal","injury","dev","autism","mental","cogn"], goers = fam.filter(f => f.age === "senior" || ["senior"].concat(NEED).some(k => (f.cares || {})[k]));
  const tm = (o.timing || {}).all || {}, evs = names(OLD_PICK.evac, ch.evac).concat(t1((td.evac || {}).memo) || []);
  if (goers.length && t1(tm.when)){ goers.forEach(f => { if (!f.goWhen) f.goWhen = tm.when; }); tm.when = ""; }
  const goOld = evs.concat(t1(tm.note) || []);
  if (goOld.length){
    if (goers.length === 1) goers[0].goHow = add(goers[0].goHow, goOld); else { const y = td["d-with"] = td["d-with"] || {}; y.memo = add(y.memo, goOld); }
    ch.evac = []; if (td.evac) td.evac.memo = ""; tm.note = "";
  }
  if (t1((td.welfare || {}).memo)){ const y = td.roster = td.roster || {}; y.b = add(y.b, t1(td.welfare.memo)); td.welfare.memo = ""; }
  /* 妊娠中の人の母子健康手帳とケースは、持ち出し袋から、普段持ち歩くものに移した。前に付けた「備える」「そろえた」のしるしを引きつぐ */
  const moms = fam.filter(f => (f.cares || {}).pregnant).map(f => f.id), kids = fam.some(f => (f.cares || {}).infant || (f.cares || {}).toddler);
  if (moms.length) [["mchcase@b","mchcase@d"]].concat(kids ? [] : [["mch@b","mchd@d"]]).forEach(([a, b]) => {
    const w = (o.mono || {})[a]; if (!w || o.mono[b]) return;
    o.mono[b] = Object.assign({}, w, w.need ? {who:moms.slice()} : {}, w.skip || w.need === false ? {autoWho:moms.slice()} : {}); delete o.mono[a];
  });
  if (!o.merged1){
    MERGED.forEach(([k, to]) => { const x = td[k] || {}, y = td[to]; if (y && !x.hide && (typeof x.on === "boolean" ? x.on : x.st > 0) && (y.on === false || y.hide)){ y.on = true; y.hide = false; } });
    o.merged1 = true;
  }
}
let PENDING_IMP = "";
const TSKEY = KEY + ":ts";
function saveNow(){
  try{ store().setItem(KEY, JSON.stringify(S)); store().setItem(TSKEY, String(Date.now())); }catch(e){ if (storageOK){ storageOK = false; const b = document.getElementById("autosv"); if (b) b.remove(); toast("自動で保存できませんでした"); } }
}
function save(){
  try{ (S.family || []).forEach(m => { syncAllergy(m); if (careHas(m)) m.noCare = false; if (mcareHas(m)) m.mcNone = false; m.cares = m.cares || {}; if (m.yAllergy || allergyHas(m)) m.cares.allergy = true; else if (m.noAllergy) m.cares.allergy = false; }); }catch(e){}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 150);
}
function flushSave(){ if (saveTimer){ clearTimeout(saveTimer); saveTimer = 0; saveNow(); } }
addEventListener("pagehide", flushSave);
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushSave(); });
function getPath(p){ return p.split(".").reduce((o,k) => o == null ? undefined : o[k], S); }
function setPath(p, v){
  const k = p.split("."); let o = S;
  for (let i = 0; i < k.length - 1; i++){
    if (o[k[i]] == null || typeof o[k[i]] !== "object") o[k[i]] = {};
    o = o[k[i]];
  }
  o[k[k.length-1]] = v;
}


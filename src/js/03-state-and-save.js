/* ===== 状態・保存・入力の仕組み ===== */
/* 保存は、使う人の端末の中（localStorage）だけ。外には送らない。KEY を変えると、入力が消えて見えるので、変えない */
const KEY = "wagaya-bosai-karte-v1";
const uid = () => Math.random().toString(36).slice(2, 8);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl = s => esc(s).replace(/\n/g, "<br>");

function defaults(){
  return {
    v: 1,
    family: [], care: {}, housing: "", housingTotal: "", housingFloor: "", days: 3,
    places: [], shelter: "", msgTel: "",
    worst: {apart:[], night:[], kids:[]}, talkNote: "", kaeriNote: "", shelterNote: "", contactAlt: [], contactOther: "", evac: {},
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
    stash: {bag:"", stock:"", docs:""},
    medical: {dev:[], devOther:"", battery:"", vendor:"", vtel:"", nurse:"", ntel:"", helper:"", htel:"", think:""},
    terrainNote: "",
    per: {diaper:"", period:""},
    mono: {}, customKoto: [], customMono: [],
    ui: {tab:"home", open:{}, mtab:"b", exportedAt:""}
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
    const raw = localStorage.getItem(KEY);
    if (raw) S = migrate(merge(defaults(), JSON.parse(raw)));
  }catch(e){ storageOK = false; }
}
function migrate(o){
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
  if (o.housing === "own") o.housing = "own-house";
  if (o.housing === "rent") o.housing = "rent-house";
  if (Array.isArray(o.split)){
    o.split.forEach(x => o.worst.apart.push({id:x.id, when:"", text:x.text || "", acts:x.acts || {}}));
    delete o.split;
  }
  mergeOld(o);
  mergeKoto(o);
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
/* 被っていたコトを、1つにまとめた時の引きつぎ。まとめた先の id：［前の id, 前の題名］。会社の項目は、「:場所」が付く */
const KOTO_OLD = {
  talk:[["zone","セーフティーゾーンを理解する"]],
  bag:[["bagknow","持ち出し袋の置き場所を、家族みんなが知っている状態にする"],["bagcheck","持ち出し袋の中身を定期的に見直す"],["sr-bag","非常持ち出し袋を、自分で背負って、歩いてみる"]],
  stock:[["stockchk","備蓄の中身を定期的に見直す"],["a-stock","アレルギー対応食品と薬を備蓄する"],["d-food","本人が食べられる食品を用意する"],["p-salt","塩分の少ない非常食を選んで、備えておく"]],
  k171tel:[["k171a","災害用伝言ダイヤル171は、「いつ使えて、いつ使えないか」を知る"],["k171b","171を試せる日に、家族で使い方を練習する"]],
  drill:[["shop","避難所がどう運営されるかを、聞いておく"],["p-route","妊産婦専用の避難所があるかを、市区町村に確認する"]],
  meet:[["kaeri","電車やバスが止まった時の帰宅方法を、家族や友人と話し合う"]],
  techo:[["a-card","アレルギー・服薬カードを作って、持ち出し袋に入れる"]],
  breaker:[["breakerchk","感震ブレーカーを点検する"]], alarm:[["alarmchk","住宅用火災警報器を点検する"]], fext:[["fextchk","住宅用消火器具を点検する"]],
  proc3:[["docs","連絡先と書類をまとめる"],["photo","被災前の家の状態を写真で記録する"]],
  "p-doc":[["p-hosp","かかりつけの産院の連絡先を書く"],["p-37","予定の医療機関が使えない場合に、どこで出産できるかを調べておく"]],
  "p-book":[["p-mark","マタニティマークを身につける"]],
  "i-cup":[["i-food","備蓄するミルクや離乳食に、赤ちゃんを慣れさせておく"]],
  "pet-carry":[["pet-manner","ペットのしつけをしておく"]],
  "pet-id":[["pet-info","ペットの情報を入力し、写真を持ち出し袋に入れる"],["pet-vac","ペットのワクチンをすませて、証明を手元に残す"]],
  "d-plan":[["d-sense","避難所の音や光への対策を準備する"]],
  "d-card":[["sr-cogn","名前・年齢・病歴・連絡先を紙にまとめ、身につけておく"]],
  contactp:[["medmanage","薬の管理を手伝ってくれる人を決めておく"],["consult-after","被災後に相談できる人・場所を確認しておく"]],
  "w-stay":[["w-cstock","会社の備蓄を確認する"]], "w-route":[["w-station","帰宅を助けてくれる場所を調べる"]],
  "s-read":[["i-know","乳幼児のお世話で気をつけることを知っておく"],["i-car","乳幼児連れで車中泊をする時の危険を知っておく"],["p-know","妊娠中の人が気をつけることを知っておく"],["sr-mouth","口の中を清潔にする方法を知っておく"]]
};
const KOTO_TOP = {talk:"家族で話し合う",bag:"非常持ち出し袋を用意する",stock:"備蓄を用意する",k171tel:"伝言を残す電話番号を決める",drill:"防災訓練に参加する",meet:"家族で集まる場所と、知らせ方を決める",techo:"防災手帳のPDFを印刷する",breaker:"感震ブレーカーを取り付ける",alarm:"住宅用火災警報器を取り付ける",fext:"住宅用消火器具を用意する",proc3:"被災後の手続きを知って、準備する","p-doc":"かかりつけ医と、災害の時のことを話し合っておく","p-book":"母子健康手帳を、いつも持ち歩く","i-cup":"紙コップやスプーンで飲ませる練習をしておく","pet-carry":"キャリーバッグやケージに入る練習をする","pet-id":"身元を示す物を、二重にする","d-plan":"次に何が起こるかを伝えられるよう、準備する","d-card":"「助けてカード」を作る",contactp:"「無事だよ」と最初に知らせる相手を決めておく","w-stay":"会社の災害時のルールを確認する","w-route":"歩いて帰る経路を確認する","s-read":"避難所で困らないために、読んでおく"};
/* 1回だけ動く。書いたメモは全部残す。進み具合は、まとめた先と、一覧に入っていた物が、全部「完了」の時だけ「完了」にし、残りがあれば「準備中」までにする（前に「完了」にした物の名前は was に残して、項目の中に見せる） */
function mergeKoto(o){
  if (o.merged2) return; o.merged2 = true;
  const td = o.todo, t1 = v => String(v || "").trim(), add = (cur, more) => [t1(cur), more].filter(Boolean).join("\n");
  const inList = x => !!x && !x.hide && (typeof x.on === "boolean" ? x.on : x.st > 0);
  const one = (id, olds, top) => {
    const y0 = td[id] || {}, mem = [[y0, top]].concat(olds.map(([k, t]) => [td[k] || {}, t])).filter(([x]) => inList(x) || x.st > 0);
    if (mem.length > 1 || (mem.length && mem[0][0] !== y0)){
      const y = td[id] = td[id] || {}, done = mem.filter(([x]) => x.st === 3), all = y0.st === 3 && done.length === mem.length, dates = done.map(([x]) => x.doneAt).filter(Boolean).sort();
      if (done.length) y.was = done.map(x => x[1]);
      const old = y0.st; y.st = all ? 3 : Math.min(2, Math.max(...mem.map(([x]) => x.st || 0)));
      if (y.st === 3 && old !== 3 && dates.length) y.doneAt = dates[0];
      if (mem.some(([x]) => inList(x))){ y.on = true; delete y.hide; }
    }
    /* 決まった欄のないメモと、見直す時期 */
    olds.forEach(([k, t]) => { const x = td[k]; if (!x) return; if (t1(x.rvt) && k !== "bagcheck"){ const y = td[id] = td[id] || {}, sh = o.stash || {}; if (id === "stock" && t1(sh.rvs)) sh.rvs = add(sh.rvs, t1(x.rvt)); else y.rvt = add(y.rvt, t1(x.rvt)); x.rvt = ""; } });
  };
  Object.keys(KOTO_OLD).forEach(id => { if (/^w-/.test(id)) (o.places || []).filter(p => p.kind === "work").forEach(p => one(id + ":" + p.id, KOTO_OLD[id].map(([k, t]) => [k + ":" + p.id, t]), KOTO_TOP[id])); else if (id !== "s-read") one(id, KOTO_OLD[id], KOTO_TOP[id]); });
  /* 読んでおくコト：新しく入った分を、まだ「完了」にしていない人は、「準備中」にもどす（読んでいない注意が、読んだことにならないように） */
  { const has = ks => (o.family || []).some(f => ks.some(k => (f.cares || {})[k] || f.age === k || (k === "infant" && ["milk","wean"].includes(f.age)))), y = td["s-read"];
    const need = [["i-know",["infant","toddler"]],["i-car",["infant","toddler"]],["p-know",["pregnant"]],["sr-mouth",["senior"]]].filter(x => has(x[1]));
    if (y && y.st === 3 && need.some(([k]) => (td[k] || {}).st !== 3)){ y.st = 2; y.was = [KOTO_TOP["s-read"]]; } }
  /* メモを、同じ意味の欄へ */
  const mv = (k, f) => { const v = t1((td[k] || {})[f]); if (v) td[k][f] = ""; return v; };
  { const a = mv("drill", "memo"), b = mv("p-route", "memo"); if (a) o.shelterNote = add(o.shelterNote, a); if (b) o.shelterNote = add(o.shelterNote, "妊産婦専用の避難所：" + b); }
  (o.places || []).forEach(p => { const v = mv("w-station:" + p.id, "memo"); if (v){ const y = td["w-route:" + p.id] = td["w-route:" + p.id] || {}; y.d = add(y.d, v); } });
  /* ヘルプマークは、備えるモノ（普段持ち歩くもの）だけにした */
  { const x = td.helpmark, who = (o.family || []).filter(f => ["dev","mental","internal"].some(k => (f.cares || {})[k])).map(f => f.id); if (inList(x) && who.length && !(o.mono || {})["helpmark@d"]){ o.mono = o.mono || {}; o.mono["helpmark@d"] = {need:true, who, have:x.st === 3}; } }
}
let PENDING_IMP = "";
const TSKEY = KEY + ":ts";
function saveNow(){
  S.merged2 = true; /* 新しく始めた人の入力に、mergeKoto をかけない */
  try{ localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem(TSKEY, String(Date.now())); }catch(e){ storageOK = false; }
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


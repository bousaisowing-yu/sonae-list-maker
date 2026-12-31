/* ===== 備えるコトの「分からないことを、防災Sowingの公式LINEで相談する」 ===== */
/* 決まり（2026-12-31に本人が決めた）：
   ・公式LINEのボタンは、ホームに行かず、直接LINEを開く。押した時に、相談の文もコピーする（アプリからは何も送らない）
   ・相談したかどうかは、アプリには分からないので、「答え待ち」とは出さない。残っている数だけを出す
   ・答えが分かったら、その質問の画面だけを開き、終わったら、ここにもどる */
function askLineBlock(){
  return `<p class="asktext" id="asktext">${esc(askText())}</p>
    <a class="btn block" href="${CONTACT.line}" target="_blank" rel="noopener noreferrer" data-asklinego><span><span class="nb">防災Sowingの</span><span class="nb">公式LINEを開く</span></span></a>
    <p class="small askhint">押すと、上の文がコピーされます。LINEに貼り付けて、送ってください。</p>
    <button type="button" class="linkbtn asklink" data-act="askCopy">文だけをコピーする</button>
    <div class="stlots askls"><span class="lbl">答えが分かったら、押して入れる</span>${askEvery().map(x => `<button type="button" class="stlot" data-act="askGo" data-id="${esc(x.id)}"><b>${esc(x.t)}</b><em>${x.kid ? "開く" : "入れる"}</em></button>`).join("")}</div>`;
}
/* リンクはそのまま開かせ、その前に文をコピーする。LINEに移ると待てないので、すぐ終わる方法を先に使う */
document.addEventListener("click", e => {
  if (!e.target.closest("[data-asklinego]")) return;
  const el = document.getElementById("asktext"), g = getSelection(), r = document.createRange(); let ok = false;
  if (el){ r.selectNodeContents(el); g.removeAllRanges(); g.addRange(r); try{ ok = document.execCommand("copy"); }catch(x){} g.removeAllRanges(); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(askText()).then(() => toast("文をコピーしました。LINEに貼り付けて、送ってください"), () => { if (!ok) toast("「文だけをコピーする」を押してから、開いてください"); });
  else toast(ok ? "文をコピーしました。LINEに貼り付けて、送ってください" : "「文だけをコピーする」を押してから、開いてください");
}, true);
/* 対策や、決めることを、自分で考えて書く項目にだけ出す「分からないので、防災Sowingに相談する」（2026-12-31に本人が決めた）。
   学校や会社に聞くコト・病院の連絡先・前から相談のリンクがある項目・自分で足した項目には、出さない。「完了」にすると、相談からは外れる */
const ASK_UI = new Set(["talk","worst","kimeru","evac","route","gowith","shnote","choice"]);
const askOkIt = it => !it.custom && !it.consult && it.id !== "ask-all" && (it.treat || !!noteOf(it) || it.id === "a-doc" || ASK_UI.has(it.ui));
const askKon = it => !!(S.todo[it.id] || {}).ask && askOkIt(it) && kSt(it) !== 3;
const askCan = it => askOkIt(it) && kSt(it) !== 3;
/* 相談の文には、人の名前や、自分で付けた部屋の名前を入れない */
function askKText(it){
  const r = it.treat && S.rooms.find(x => it.id.startsWith("r:" + x.id + ":")); let t = it.t;
  if (r) t = t.replace(roomTitle(r), askRoom({name:roomTitle(r)}));
  if (askqHidden(t.replace(r ? askRoom({name:roomTitle(r)}) : "", ""))) t = r ? askRoom({name:roomTitle(r)}) + "の物の危険に備える" : "備えるコト";
  return t.replace(/危険に備える$/, "危険への対策");
}
const askKoto = () => Object.values(S.todo).some(t => t && t.ask) ? buildKoto().filter(askKon).map(it => ({id:"ask-k_" + it.id, kid:it.id, t:it.t, c:askKText(it), on:true, at:"koto:" + it.id})) : [];
const askEvery = () => askTopics().concat(askKoto());
let ASK_BACK = "";   /* 「相談する」から開いた項目。閉じたら、「相談する」にもどる */
const askKBlock = it => !askKon(it) ? `<button type="button" class="btn small ghost askkb" data-act="askKon" data-id="${esc(it.id)}"><span><span class="nb">分からないので、</span><span class="nb">防災Sowingに相談する</span></span></button>`
  : `<div class="askbox askkd"><p class="askin">✓ 備えるコトの「相談する」に入りました</p><div class="row2"><button type="button" class="btn small ghost" data-act="askKoff" data-id="${esc(it.id)}">取り消す</button><button type="button" class="btn small" data-act="askKopen">相談の画面へ</button></div></div>`;
Object.assign(ACT, {
  askKon: t => { const q = (S.todo[t.dataset.id] = S.todo[t.dataset.id] || {}); q.ask = true; q.on = true; save(); render(true); const e = document.querySelector(".askkd"); if (e) e.scrollIntoView({block:"nearest"}); },
  askKoff: t => { delete (S.todo[t.dataset.id] || {}).ask; save(); render(true); },
  askKopen: () => { closePops(); ASK_BACK = ""; S.ui.open["k:ask-all"] = true; save(); render(true); },
  askGo: t => { const x = askEvery().find(q => q.id === t.dataset.id); if (!x) return;
    if (x.kid){ closePops(); ASK_BACK = "k:" + x.kid; S.ui.open[ASK_BACK] = true; save(); return render(true); }
    const [who, k] = x.at.split(":");
    KFIN0 = kFinNow(); closePops(); SH_Y = null; S.ui.dz = S.ui.pz = S.ui.hz = S.ui.rz = null;
    if (x.hz) S.ui.hz = {k:x.hz, one:true};
    else if (x.pk) S.ui.pz = {who, k:x.pk, one:true};
    else if (x.rk) S.ui.rz = {mode:"room", who, k:x.rk, one:true};
    else if (who === "map"){ const m = MAPS.findIndex(q => q.k === k); S.ui.rz = {mode:"place", who:"home", staff:m > 0, k:["hz", "terrain", "shindo"][m], one:true}; }
    else S.ui.rz = {mode:"place", who, k:"hz", one:true};
    save(); render(false); window.scrollTo(0, 0); },
  askEnd: () => { S.ui.pz = S.ui.hz = S.ui.rz = null; const n = askEvery().length; if (n) S.ui.open["k:ask-all"] = true; save(); render(false); if (!n) toast("「分からない」は、なくなりました"); },
  kotoBack: t => { const q = (S.todo[t.dataset.id] = S.todo[t.dataset.id] || {}); q.on = true; q.st = 0; delete q.doneAt; delete q.ask; if (t.dataset.id === "kimeru" && S.km) S.km.auto = false; sheetClose(); }
});

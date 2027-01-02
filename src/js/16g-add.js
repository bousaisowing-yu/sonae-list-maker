/* ===== 「＋ 追加」を押した時の、重なる小さな画面 ===== */
/* 決まり（2026-12-31に本人が決めた）：
   ・備えるモノは、「水」「食べ物」「トイレ・衛生」などのまとまりごとに、題の右に「＋ 追加」を置く。下に開く形にはせず、画面に重ねて出す
   ・押した物は、閉じるまで、その場に「✓ 追加した」で残る。もう一度押すと、取り消せる。うしろの一覧は動かない
   ・備えるコトは、一覧の下のボタンから、同じように重ねて出す
   開いている時の名前は、モノが "ma" + まとまり + "@" + 置き場所、コトが "k:+"。まとまりは CATS の名前か、"c:" + 配慮の名前 */
const ADD = {id:"", bak:{}, back:false, y:0};
const isAddId = id => /^ma.*@/.test(id) || id === "k:+";
const addStart = id => { ADD.id = id; ADD.bak = {}; ADD.back = false; ADD.y = 0; };
const addOn = id => isAddId(ADD.id) && !!ADD.bak[id];
const addBtn = (act, attrs, name, on) => on ? `<button type="button" class="wantb on" data-act="addUndo" ${attrs} aria-label="${esc(name)}の追加を取り消す">✓ 追加した</button>` : wantBtn(act, attrs, name);
/* モノのまとまり。持ち歩く物は、配慮ごとには分けない */
const inBlock = (r, key, pl) => key.startsWith("c:") ? careOfRow(r) === key.slice(2) : r.cat === key && (pl === "d" || !isPetRow(r));
const blockName = key => (key.startsWith("c:") ? CARES : CATS).find(c => c[0] === key.replace("c:", ""))[1];
const blockAdd = (key, pl) => `<button type="button" class="addb" data-act="toggle" data-id="ma${key}@${pl}" aria-haspopup="dialog" aria-label="${esc(blockName(key))}に追加">追加</button>`;
const addSort = rs => rs.sort((a, b) => PRI_ORDER[rowPri(a)] - PRI_ORDER[rowPri(b)]);
const askLink = `<button type="button" class="linkbtn addask" data-act="askqOpen">迷ったら、防災Sowingに聞く</button>`;
function monoAddSheet(id){
  const [key, pl] = id.slice(2).split("@"), fid = cutWho(), cand = new Set(monoCand(pl, fid).map(r => r.key)), rs = addSort(monoRowsAll().filter(r => r.pl === pl && inBlock(r, key, pl) && (cand.has(r.key) || addOn(r.key))));
  return {name:"「" + blockName(key) + "」に追加する", body:`<div class="addl cat-${key}">${rs.map(r => `<div class="lrow nrow orow"><div class="lgrid"><span class="lname"><span class="lnm">${r.m.why && !r.custom ? ex(r.name, r.m.why) : esc(r.name)}</span></span>${addBtn("monoWant", `data-k="${r.key}"${fid ? ` data-f="${fid}"` : ""}`, r.name, addOn(r.key))}</div></div>`).join("")}</div>${rs.length ? askLink : ""}`,
    foot:`<div class="addown"><label for="cm-n">ここにない物は、名前を書いて足せます</label><div><input type="text" id="cm-n" placeholder="品名"><button type="button" class="wantb" data-act="addCustomMono" data-key="${esc(key)}" data-pl="${pl}">追加</button></div></div>`};
}
/* 閉じる時に、いくつ足したかを知らせる */
function addEnd(){ const n = Object.keys(ADD.bak).length; ADD.id = ""; ADD.bak = {}; ADD.back = false; if (n || msS().on === S.ui.tab + "-add") msDid(S.ui.tab + "-add"); if (n) toast(`${n}個を、「${W_TODO}」に入れました`); }
/* 自分で足した物だけ、あとから「項目の種類を変える」で、別の種類に移せる（元からある物は、並びが決まっているので移さない。2026-12-31に本人が決めた）。
   備えた分・期限・メモは S.mono[id@置き場所] にあるので、そのまま付いていく */
let KIND_AT = "";
const kindKey = r => r.m.care && r.m.care.length ? "c:" + r.m.care[0] : r.cat;
function kindBox(r){
  const cur = kindKey(r), l = CATS.map(c => c[0]).concat(r.pl === "d" ? [] : CARES.map(c => "c:" + c[0]).filter(k => k === cur || S.care[k.slice(2)]));
  return `<button type="button" class="btn small ghost" data-act="kindOpen" data-k="${r.key}" aria-expanded="${KIND_AT === r.key}">項目の種類を変える</button>` + (KIND_AT === r.key ? `<div class="kinds" role="group" aria-label="項目の種類">${l.map(k => `<button type="button" data-act="kindSet" data-k="${r.key}" data-id="${k}" aria-pressed="${k === cur}">${k === cur ? "✓ " : ""}${esc(blockName(k).replace(/（.*?）/, ""))}</button>`).join("")}</div>` : "");
}
Object.assign(ACT, {
  kindOpen: t => { KIND_AT = KIND_AT === t.dataset.k ? "" : t.dataset.k; render(true); const e = document.querySelector(".kinds"); if (e) e.scrollIntoView({block:"nearest"}); },
  kindSet: t => { const k = t.dataset.k, r = monoRowsAll().find(x => x.key === k), c = S.customMono.find(x => x.id === k.split("@")[0]), to = t.dataset.id, care = to.startsWith("c:") ? to.slice(2) : ""; if (!r || !c || kindKey(r) === to) return;
    const cat = care ? "med" : to, dflt = x => recOf({m:{}, cat:x, pl:r.pl}), was = recOf(r), lots = rowItems(r);
    /* 記録することを、自分で変えていなければ、新しい種類に合わせる。もう入れた所は残す */
    if (was.join() === dflt(r.cat).join() || was.join() === ["n"].concat(dflt(r.cat)).join()) c.rec = REC_L.map(x => x[0]).filter(f => (f !== "kcal" || cat === "food") && (dflt(cat).includes(f) || (was.includes(f) && f !== "kcal" && lots.length)));
    c.cat = cat; if (care) c.care = care; else delete c.care; KIND_AT = ""; save(); render(true); toast(`「${c.name}」を、「${blockName(to).replace(/（.*?）/, "")}」に移しました`); },
  monoWant: t => { const k = t.dataset.k, r = monoRowsAll().find(x => x.key === k); if (!r) return; ADD.bak[k] = JSON.stringify(rowSt(r)); monoPick(r, t.dataset.f || ""); setHave(r, t.dataset.f || "", null, false); save(); render(true); },
  addUndo: t => { const k = t.dataset.k, id = t.dataset.id, b = ADD.bak[k || id]; if (!b) return; delete ADD.bak[k || id];
    if (id) S.todo[id] = JSON.parse(b); else if (b === "new"){ delete S.mono[k]; S.customMono = S.customMono.filter(c => c.id !== k.split("@")[0]); } else S.mono[k] = JSON.parse(b); save(); render(true); },
  kotoWant: t => { const id = t.dataset.id, q = (S.todo[id] = S.todo[id] || {}); ADD.bak[id] = JSON.stringify(q); q.on = true; delete q.hide; delete CPIN[id]; save(); if (S.ui.open["k:" + id]) sheetClose(); else render(true); },
  addCustomMono: t => { const e = document.getElementById("cm-n"), n = ((e || {}).value || "").trim(), key = t.dataset.key, pl = t.dataset.pl; if (!n){ if (e) e.focus(); return; }
    const id = "c" + uid(), care = key.startsWith("c:") ? key.slice(2) : "", k = id + "@" + pl; S.customMono.push(Object.assign({id, rec:recOf({m:{}, cat:care ? "med" : key, pl}), rn:1, name:n, cat:care ? "med" : key, pl}, care ? {care} : {}));
    monoPick(monoRowsAll().find(r => r.key === k), cutWho()); ADD.bak[k] = "new"; e.value = ""; e.blur(); save(); render(true); ACT.toggle({dataset:{id:"mr" + k}}); }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "cm-n"){ e.preventDefault(); const b = document.querySelector("#sheet [data-act=addCustomMono]"); if (b) b.click(); } });

/* ===== 丸を押した時の登録。1画面に1つずつ聞く ===== */
/* 決まり（2026-12-31に本人が決めた）：最初の質問と同じように、1つずつ聞く。何を → いくつ → 期限 → カロリー（その物に関係のない質問は出さない）。
   空けたまま「次へ」で進める。備えたあとは、同じ種類を続けて入れられる。もう備えた分を直す時は、1つずつではなく、欄を並べて出す（16-mono-screen.js の itemEditInputs） */
const REG1 = {id:"", i:0, done:"", h:0};
const askStart = (id, i) => { REG1.id = id; REG1.i = i || 0; REG1.done = ""; REG1.h = 0; };
const askSteps = (r, x) => r.custom ? (l => l.length ? l : ["q"])(recOf(r).filter(k => (k !== "kcal" || isStock(r)) && (k !== "n" || !x))) : isReg(r) ? ["exp"] : [stockKind(r) && !x ? "n" : "", "q", STOCK_NOEXP.has(r.m.id) ? "" : "exp", isKcal(r) ? "kcal" : isMl(r) ? "ml" : ""].filter(Boolean);
const nameEg = r => r.custom ? "品名" : "例：" + esc(STOCK_EX[r.m.id] || "商品の名前");
/* 自分で足した物は、置き場所ごとに別の id なので、同じ名前（お菓子など）なら、同じ種類と見る */
const nameIds = r => r.custom ? S.customMono.filter(c => c.name === r.name).map(c => c.id) : [r.m.id];
/* 前に登録した品名。名前を書く欄の下に出し、押すと入る（2026-12-31に本人が決めた）。1つ分のカロリーなども一緒に入れる。数と期限は毎回ちがうので、入れない。
   S.names に、新しい順に残す（消した物・使い切った物の名前も、次に買った時に使える）。同じ種類（缶詰なら缶詰）の名前だけを出し、置き場所は分けない */
function nameKeep(r, x){
  const n = (x.n || "").trim(), id = r.m.id; if (!stockKind(r) || !n || n === shortName(r.name)) return;
  const old = (S.names || []).find(y => y.id === id && y.n === n) || {};
  S.names = [Object.assign({id, n}, ...["kcal", "ml"].map(k => x[k] || old[k] ? {[k]:x[k] || old[k]} : {}))].concat((S.names || []).filter(y => !(y.id === id && y.n === n))).slice(0, 80);
}
function nameList(r, typed){
  const ids = nameIds(r), seen = new Set(), t = kanaKey(typed), l = (S.names || []).filter(y => ids.includes(y.id)).slice();
  Object.keys(S.mono).filter(k => ids.includes(k.split("@")[0])).forEach(k => (S.mono[k].items || []).slice().reverse().forEach(x => l.push(x)));
  return l.filter(x => { const n = (x.n || "").trim(); if (!n || n === shortName(r.name) || seen.has(n)) return false; seen.add(n); return !t || (kanaKey(n).includes(t) && n !== (typed || "").trim()); }).slice(0, 5);
}
/* ひらがなで打っている途中でも、カタカナの名前が見つかるように、そろえて比べる */
const kanaKey = s => String(s || "").normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/\s/g, "");
const nameBtns = (r, typed) => { const l = nameList(r, typed); return l.length ? `<span class="lbl">前に入れた名前（押すと入ります）</span><div class="nmb">${l.map(x => `<button type="button" data-act="nameUse" data-k="${r.key}" data-n="${esc(x.n.trim())}">${esc(x.n.trim())}</button>`).join("")}</div>` : ""; };
document.addEventListener("input", e => { const t = e.target, w = t.dataset && /\|n$/.test(t.dataset.dk || "") && document.getElementById("nmw"); if (!w) return; const r = popAt("me" + t.dataset.dk.split("|")[0]).r; if (r) w.innerHTML = nameBtns(r, t.value); });
/* 今ある分。押すと、その分を直せる */
function askLots(r){
  const k = r.key, u = unitOf(r), kind = stockKind(r), s = stockSum(r), lots = rowItems(r).map((x, i) => [x, i]).filter(([x]) => (x.n || "").trim() && itemHave(r, x)); if (!lots.length) return "";
  return `<div class="stlots"><span class="lbl">今ある分${s.sum ? `（合計 ${fmtN(s.sum)}${u}${(k => k ? "・" + fmtN(k) + "kcal" : "")(isKcal(r) ? sumLots([r], "kcal") : 0)}）` : ""}</span>${lots.map(([x, i]) => `<button type="button" class="stlot" data-act="toggle" data-id="mi${k}|${i}"><b>${kind || x.n.trim() !== shortName(r.name) ? esc(x.n) : x.q ? esc(fmtN(x.q)) + u : "備えた"}</b><span>${(kind && x.q ? `<span class="mp">${esc(x.q)}${u}</span>` : "") + expTxt(x.exp, true)}</span><em>直す</em></button>`).join("")}</div>`;
}
function askSheet(r, x, id){
  if (REG1.id !== id) askStart(id);
  const k = r.key, m = r.m, st = rowSt(r), u = unitOf(r), kind = stockKind(r), n = id.split("|")[1], d = ITEM_DRAFT[k] || {}, g = x ? 0 : stockGoal(r), L = askSteps(r, x), i = Math.min(REG1.i, L.length - 1), f = L[i], name = x ? (x.n || "").trim() || r.name : r.name + (kind && f !== "n" && (d.n || "").trim() ? "：" + d.n.trim() : "");
  if (REG1.done) return {name, ask:1, body:`<div class="askb"><p class="askok">${REG1.done}</p>${askLots(r)}</div>`, foot:`<button type="button" class="btn" data-act="askMore">＋ もう1つ入れる</button>`};
  const path = f => x ? `mono.${k}.items.${n}.${f}` : `mono.${k}.${f === "q" ? "qty" : f}`, val = f => x ? x[f] : kind ? d[f] : st[f === "q" ? "qty" : f], num = eg => `<input type="number" inputmode="decimal" min="0" aria-label="答え" ${x || !kind ? `data-p="${path(f)}"` : `data-dk="${k}|${f}"`} value="${esc(val(f) || "")}"${eg ? ` placeholder="${eg}"` : ""}>`;
  const per = m.q === "diaper" ? "per.diaper" : m.q === "period" ? "per.period" : "";
  const Q = {
    n:() => [r.custom ? "品名を入れてください" : "何を備えましたか", `<input type="text" aria-label="品名" data-dk="${k}|n" value="${esc(d.n || "")}" placeholder="${nameEg(r)}"><div id="nmw">${nameBtns(r, d.n)}</div>`],
    q:() => [u === "L" ? "何リットル備えましたか" : u === "回分" ? "何回分備えましたか" : `いくつ備えましたか（${u}）`, num(g ? "目安 " + fmtN(g) : "") + (x ? "" : goalHtml(r) + (per ? field("1日に使う枚数（わが家の合計）", tx(per, "例：8", "number", 'inputmode="numeric"')) : "") + (isMilk(m.id) ? S.family.map((f, i) => eatsOf(f).includes("milk") ? field(famName(f, i) + "さんのミルクの量", milkForm(i)) : "").join("") : ""))],
    exp:() => ["期限はいつですか", expPick(x || !kind ? path("exp") : `dk:${k}|exp`, val("exp"))],
    kcal:() => [KCAL_L, num("例：300")],
    ml:() => [ML_L, num("例：200")]
  }[f]();
  const last = i === L.length - 1;
  return {name, ask:1, back:i > 0, body:`<div class="askb"><p class="askn">${i + 1}／${L.length}</p><h3 class="askt">${Q[0]}</h3><div class="stack askf">${Q[1]}</div><p class="tiny muted askh">分からない時は、空けたままで大丈夫です。</p>${i || x ? "" : askLots(r)}</div>`,
    foot:last ? `<button type="button" class="btn" data-act="${x || isReg(r) ? "regOk" : "stockOk"}" data-k="${k}"${x ? ` data-i="${n}"` : ""}>備えた</button>` : `<button type="button" class="btn" data-act="askNext">次へ</button>`};
}
/* 自分で書いて足した物は、何を記録するか（品名・数・期限・カロリー）を選べる（2026-12-31に本人が決めた）。customMono の rec に持つ。品名は、食べ物なら最初から聞く。「お菓子」と足して、中に「ビスケット」「あめ」と、いくつでも入れられる。
   rn は、「品名」ができてから選んだ印（385）。印のない食べ物は、前に選んだ物なので、品名も聞く。
   足した時に聞く。前に足してあって、まだ選んでいない物は、最初に丸を押した時に聞く。あとから変えるのは、名前を押した画面から。カロリーは、食べ物だけ */
const REC_L = [["n","品名"],["q","数"],["exp","期限"],["kcal","カロリー"]];
const recOf = r => (l => r.cat === "food" && l.length && !r.m.rn && !l.includes("n") ? ["n"].concat(l) : l)(r.m.rec || (r.cat === "food" ? ["q", "exp", "kcal"] : ["q"])).filter(k => (k !== "kcal" || r.cat === "food") && (k !== "n" || r.pl !== "d"));
let REC_NEXT = false;   /* 丸を押して開いた時は、選んだあとに、そのまま登録へ進む */
function recSheet(r){
  const l = recOf(r); return {name:r.name, ask:1, body:`<div class="askb"><h3 class="askt">何を記録しますか</h3><p class="tiny muted askh">いらない所は、押すと外れます。</p><div class="recs">${REC_L.filter(x => (x[0] !== "kcal" || r.cat === "food") && (x[0] !== "n" || r.pl !== "d")).map(([k, n]) => `<button type="button" data-act="recTog" data-k="${r.key}" data-id="${k}" aria-pressed="${l.includes(k)}"><i aria-hidden="true">${l.includes(k) ? "✓" : ""}</i>${n}</button>`).join("")}</div></div>`, foot:`<button type="button" class="btn" data-act="recOk" data-k="${r.key}">${REC_NEXT ? "次へ" : "決める"}</button>`};
}
const recSet = (k, l) => { const c = S.customMono.find(x => x.id === k.split("@")[0]); if (!c) return; c.rec = l; c.rn = 1;
  const st = S.mono[k]; if (st && !st.have && l.includes("n") && (st.qty || st.exp)){ ITEM_DRAFT[k] = Object.assign({q:st.qty, exp:st.exp}, ITEM_DRAFT[k]); st.qty = st.exp = ""; } };   /* 入れかけの数と期限は、そのまま続きから */
/* 品名を直す。空にした時は、種類の名前にする（名前のない分は、一覧に出なくなるため） */
document.addEventListener("input", e => { const t = e.target, a = t.dataset && t.dataset.pn; if (!a) return; const {r, x} = popAt("mi" + a); if (!r || !x) return; x.n = t.value.trim() || shortName(r.name); save(); });
Object.assign(ACT, {
  recTog: t => { const r = monoRowsAll().find(x => x.key === t.dataset.k); if (!r) return; const l = recOf(r), id = t.dataset.id; recSet(r.key, REC_L.map(x => x[0]).filter(k => k === id ? !l.includes(k) : l.includes(k))); save(); render(true); },
  recOk: t => { const k = t.dataset.k, r = monoRowsAll().find(x => x.key === k); if (!r) return; const nx = REC_NEXT, l = recOf(r); recSet(k, l); save(); sheetClose(); if (!nx) return;
    if (l.length) ACT.toggle({dataset:{id:"me" + k}}); else { const b = [...document.querySelectorAll("#app .okb")].find(e => e.dataset.k === k); if (b) b.click(); } }
});
/* 次の質問に変わっても、小さな画面の高さが変わらないようにする（一番高かった時に合わせる） */
function askFit(box){
  const b = box.querySelector(".shbody"); if (!box.querySelector(".askb") || box.querySelector(".shwrap.kb")) return;
  b.style.flexBasis = "auto"; REG1.h = Math.max(REG1.h, b.offsetHeight); b.style.flexBasis = REG1.h + "px";
}
const askMove = n => { REG1.i = Math.max(0, REG1.i + n); render(true); const b = shBody(); if (b) b.scrollTop = 0; };
Object.assign(ACT, {
  askNext: () => { if (!expLack()) askMove(1); },
  nameUse: t => { const k = t.dataset.k, r = popAt("me" + k).r, x = r && nameList(r, "").concat((S.names || []).filter(y => nameIds(r).includes(y.id)), rowItems(r)).find(y => (y.n || "").trim() === t.dataset.n); if (!x) return;
    ITEM_DRAFT[k] = Object.assign(ITEM_DRAFT[k] || {}, {n:t.dataset.n, kcal:x.kcal || "", ml:x.ml || ""}); askMove(1); },
  askBack: () => askMove(-1),
  askMore: () => { REG1.i = 0; REG1.done = ""; render(true); }
});
/* 文字を打ったあとの「改行」「実行」は、下の緑のボタンと同じ */
document.addEventListener("keydown", e => { if (e.key !== "Enter" || e.isComposing || !e.target.closest || !e.target.closest(".askb input")) return; e.preventDefault(); const b = document.querySelector("#sheet .shft .btn:not(.ghost)"); if (b){ e.target.blur(); b.click(); } });

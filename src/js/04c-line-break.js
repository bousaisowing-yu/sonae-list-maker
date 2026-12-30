/* ===== 折り返し：言葉の途中で、行を変えない ===== */
/* iPhone の Safari は、CSS だけでは言葉の切れ目を選べない。画面に出た文の、言葉の切れ目に、見えない文字（ゼロ幅スペース）を入れて、
   そこでだけ行が変わるようにする。「」）の後ろは、ほうっておくと「を」や「と」だけが次の行の頭に来るので、離れない印（U+2060）を入れる（.jw。見た目は src/css/09-line-break.css）。文の元（src/js の文や S）は変えない。
   「家族で決めておくこと」は 15b-kimeru.js の kmWrap が、紙（PDF）は 19-pdf.js が受け持つので、ここでは触らない */
const JW_SKIP = ".km,.pdfstage,#splash,svg,script,style,textarea,select,.sel,.savebar";
/* 備えるモノ・備えるコトの画面は、作り直しの途中なので、まだ入れない。入れる時は、JW_LIST を空の文字（""）にする */
const JW_LIST = ".askq,.meritpop,.lpop,#merit,#mayoi", jwList = () => JW_LIST && !A2 && !GET && !introOn() && typeof S.ui.wiz !== "number" && ["mono", "koto"].includes(S.ui.tab);
let JW_P = null; const JW_MEMO = new Map(), JW_DONE = new WeakSet();
const jwLen = s => s.replace(/[\s、。（）「」！？・]/g, "").length;
/* 文を、行を変えてよい所で分ける */
function jwCut(s, max){
  const key = max + s; if (JW_MEMO.has(key)) return JW_MEMO.get(key);
  if (!JW_P) JW_P = customElements.get("budoux-ja") ? document.createElement("budoux-ja").parser : {parse:t => [t]};
  const o = [];
  JW_P.parse(s).flatMap(x => x.length > 10 ? x.split(/(?=医療費受給者証|保健福祉手帳)/) : [x]).forEach(x => { const p = o[o.length - 1];
    /* 「使える所」「出る時」「1／6」「わが家」は、離さない */
    if (p !== undefined && ((/^[時所日人道物方]/.test(x) && !/[、。）」\s]$/.test(p)) || /^\s*[／、。）」↗]/.test(x) || (/わが$/.test(p) && x[0] === "家") || (/に$/.test(p) && /^くく?/.test(x)))) o[o.length - 1] += x; else o.push(x); });
  /* 1〜2文字だけが、最後の行に残らないように、前の言葉とつなぐ */
  while (o.length > 1){ const z = o[o.length - 1], p = o[o.length - 2]; if (jwLen(z) > 2 || jwLen(p + z) > max || /[、。\s]$/.test(p)) break; o.splice(-2, 2, p + z); }
  if (JW_MEMO.size > 4000) JW_MEMO.clear();
  JW_MEMO.set(key, o); return o;
}
function jwWrap(root){
  if (!root || root.nodeType !== 1 || root.closest(JW_SKIP)) return;
  const main = jwList() ? document.querySelector("#app main") : null, ok = e => !e.closest(JW_SKIP) && !(JW_LIST && e.closest(JW_LIST)) && !(main && main.contains(e));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), groups = [];
  let n, box = null;
  while ((n = w.nextNode())){
    if (n.nodeType === 1){ if (n.tagName === "BR") box = null; continue; }
    if (!n.data.trim()) continue;
    let b = n.parentElement; while (b !== root && b.parentElement && getComputedStyle(b).display === "inline") b = b.parentElement;
    if (!box || box.b !== b) groups.push(box = {b, T:[]});
    box.T.push(n);
  }
  /* 幅のある所では、長めの言葉でもつないでよい。せまい所でつなぐと、入りきらずに途中で折れる */
  groups.filter(g => !g.T.every(x => JW_DONE.has(x)) && ok(g.T[0].parentElement)).map(g => [g, g.b.clientWidth > 220 ? 14 : 9]).forEach(([{b, T}, max]) => {
    T.forEach(x => { if (/[\u200b\u2060]/.test(x.data)) x.data = x.data.replace(/[\u200b\u2060]/g, ""); JW_DONE.add(x); });
    b.classList.add("jw");
    const cut = new Set(); let c = 0; jwCut(T.map(x => x.data).join(""), max).forEach(x => cut.add(c += x.length)); c = 0; let last = "";
    T.forEach(x => { let o = ""; for (let i = 0; i < x.data.length; i++, c++) o += (!c ? "" : cut.has(c) ? "\u200b" : /[」』）]/.test(last) && !/[\s「（]/.test(x.data[i]) ? "\u2060" : "") + (last = x.data[i]); if (o !== x.data) x.data = o; });
  });
}
/* 画面を描き直した時は render から。あとから出る窓や知らせは、出た時に */
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { const e = n.nodeType === 1 ? n : n.nodeType === 3 && !JW_DONE.has(n) ? n.parentElement : null; if (e && e.isConnected) jwWrap(e); }))).observe(document.body, {childList:true, subtree:true});

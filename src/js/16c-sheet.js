/* ===== 項目を開いた時の、重なる小さな画面（備えるコト・備えるモノ・わが家のデータで同じ） ===== */
/* 決まり：開いても、中で入力しても、閉じても、うしろの一覧は動かさない。
   ・開いている間は #sheet の中だけを描き直し、一覧は、閉じた時に、変わった所がある時だけ描き直す
   ・閉じた時は、開いた時と同じ場所（SH_Y）にもどす。iPhone は、文字を打つ時に、うしろのページを勝手に動かすため
   ・中身が長い時は .shbody だけが動く。うしろのページには、指の動きを伝えない
   開いている項目は S.ui.open の "me…"（種類）・"mi…"（品物）・"ma…"（追加する）・"k:…"（コト）・"d:…"（わが家のデータ）・"i:…"（わが家の情報の一覧）。1つだけ開く */
let SH_Y = null, APP_HTML = "", APP_TAB = "";
const sheetId = () => A2 || GET || KM || FACE_OF || introOn() || typeof S.ui.wiz === "number" || S.ui.dz || S.ui.pz || S.ui.hz || S.ui.rz || !/^(mono|koto|data|info)$/.test(S.ui.tab) ? "" : Object.keys(S.ui.open).find(k => S.ui.open[k] && (S.ui.tab === "mono" ? /^m[aeinr].*@/ : S.ui.tab === "data" ? /^d:/ : S.ui.tab === "info" ? /^i:/ : /^k:/).test(k)) || "";
function sheetHtml(id){
  const c = id.startsWith("k:") ? kotoSheet(id.slice(2)) : id.startsWith("d:") ? dataSheet(id) : id.startsWith("i:") ? infoSheet(id) : monoSheet(id); if (!c) return "";
  const at = `data-act="${id.startsWith("k:") ? "closeK" : "closeM"}" data-id="${esc(id)}"`;
  return `<div class="shbg" ${at}></div><div class="shwrap"><div class="shbox" role="dialog" aria-modal="true" aria-label="${esc(c.name)}" tabindex="-1"><h2 class="shhd">${esc(c.name)}${c.back ? `<button type="button" class="shx" ${at} aria-label="閉じる">×</button>` : ""}</h2><div class="shbody">${c.body}</div><div class="shft${c.ask ? " asks" : ""}">${c.foot || ""}${c.back ? `<button type="button" class="btn ghost" data-act="${c.up || "askBack"}">戻る</button>` : `<button type="button" class="btn ghost" ${at}>${ADD.back ? "戻る" : c.only || "閉じる"}</button>`}</div></div></div>`;
}
/* 開いている間は true を返す。中身がなくなっていたら、閉じたことにする */
function sheetPaint(){
  const box = document.getElementById("sheet"), id = sheetId(), html = id && sheetHtml(id); if (!box) return false;
  if (id && !html) S.ui.open[id] = false;
  if (!html){ box.innerHTML = ""; box.dataset.id = ""; sheetInert(false); return false; }
  const same = box.dataset.id === id && box.firstChild, y = same ? box.querySelector(".shbody").scrollTop : 0;
  if (SH_Y === null) SH_Y = window.scrollY;
  if (!same){ const o = document.getElementById("toast"); if (o) o.style.display = "none"; }   /* 前の知らせが、下のボタンにかぶらないように */
  exOff();
  /* 同じ項目のままなら、下のボタンは作り直さない（押している途中でボタンが入れかわると、押したことにならないため） */
  const t = document.createElement("template"); t.innerHTML = html; const f0 = same && box.querySelector(".shft"), f1 = t.content.querySelector(".shft");
  if (f0 && f0.outerHTML === f1.outerHTML) box.querySelector(".shbody").replaceWith(t.content.querySelector(".shbody")); else box.innerHTML = html;
  box.dataset.id = id; box.classList.toggle("in", !same); dress(box.querySelector(".shbody")); jwWrap(box.querySelector(".shhd")); sheetInert(true); sheetFit(); askFit(box);
  box.querySelector(".shbody").scrollTop = y; box.querySelector(".shbox").focus({preventScroll:true});
  return true;
}
const sheetInert = on => document.querySelectorAll("#app > .wrap,#app > .tabbar,#app > .totop").forEach(e => { e.inert = on; });
/* 閉じる時。一覧の中身が変わっていなければ、描き直さない（ちらつかせない） */
function sheetClose(){
  KIND_AT = "";
  const id = sheetId(), y = SH_Y, row = id && [...document.querySelectorAll(`#app > .wrap [data-act="toggle"],#app .dtbtn,#app .infb`)].find(e => e.dataset.id === (id.startsWith("d:") ? id.split("/")[0] : id));
  if (id) S.ui.open[id] = false;
  if (id.startsWith(KCAL_ED)){ S.ui.open[KCAL_ID] = true; save(); render(true); const b = shBody(); if (b) b.scrollTop = KC_Y; return; }
  if (isAddId(id)) addEnd(); else if (/^mr.*@/.test(id)) REC_NEXT = false;
  else if (/^m[ein].*@/.test(id)){ const {r, x} = popAt(id); if (r && !x){ if (stockKey(r) !== STOCK0 && stockKey(r) !== "||||") stockAdd(r, stockDraft(r)); STOCK0 = ""; } else expMoved(id); } else if (id.startsWith("k:")){ kMoved(id.slice(2)); if (ASK_BACK && ASK_BACK === id){ ASK_BACK = ""; if (askEvery().length){ S.ui.open["k:ask-all"] = true; save(); return render(true); } } }
  if (ADD.back && id && !isAddId(id)){ ADD.back = false; S.ui.open[ADD.id] = true; save(); render(true); const b = shBody(); if (b) b.scrollTop = ADD.y; return; }
  save(); render(true); SH_Y = null; if (y !== null) WIN_TO(0, y); if (row && row.isConnected) row.focus({preventScroll:true});
}
/* 文字を打つ画面（キーボード）が出たら、残りの見えている所に合わせて、小さくする */
function sheetFit(){
  const w = document.querySelector("#ov .shwrap") || document.querySelector("#sheet .shwrap"), v = window.visualViewport; if (!w) return;
  const kb = v && Math.abs(v.scale - 1) < .02 && innerHeight - v.height > 120;
  w.classList.toggle("kb", !!kb); w.style.top = kb ? v.offsetTop + "px" : ""; w.style.height = kb ? v.height + "px" : "";
  const a = document.activeElement, b = w.querySelector(".shbody");
  if (kb && a && b.contains(a) && a !== b){ const r = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (r.bottom > q.bottom - 8) b.scrollTop += r.bottom - q.bottom + 16; else if (r.top < q.top + 8) b.scrollTop -= q.top - r.top + 40; }
  if (!kb && SH_Y !== null && Math.abs(window.scrollY - SH_Y) > 1) WIN_TO(0, SH_Y);
}
if (window.visualViewport) ["resize", "scroll"].forEach(n => visualViewport.addEventListener(n, sheetFit));
document.addEventListener("focusout", () => { if (SH_Y !== null) setTimeout(sheetFit, 120); });
/* うしろを動かさない：中身の動く所の外と、動く所がない時は、指の動きを止める（2本の指で大きくするのは止めない） */
["touchmove", "wheel"].forEach(n => document.addEventListener(n, e => {
  if (!document.querySelector("#sheet .shbox,#ov .shbox") || (e.touches && e.touches.length > 1) || e.ctrlKey || !e.cancelable) return;
  let t = e.target; for (; t && t.nodeType === 1; t = t.parentElement){ if ((t.matches(".shbody,textarea,#xpop")) && t.scrollHeight > t.clientHeight + 1) return; if (t.matches("input[type=range]")) return; }
  e.preventDefault(); }, {passive:false}));
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector("#sheet .shbox")) sheetClose(); });
Object.assign(ACT, {closeM:sheetClose, closeK:sheetClose});

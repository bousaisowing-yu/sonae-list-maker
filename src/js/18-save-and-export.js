/* ===== 保存・書き出し ===== */
function screenExport(){
  return `<div class="pagehead"><h1>印刷する</h1><p>作りたいものを選んでください。PDFができます。</p></div><section class="card stack" id="sec-export"><h2 class="band">家族全体</h2>
    <button class="btn block" data-act="pdf" data-kind="summary">① 現状まとめを作る</button>
    <button class="btn block" data-act="pdf" data-kind="book">② 防災手帳を作る</button>
    <div class="note">② の手帳には、家族の電話番号が入ります。人に渡す前に、載せてよいか確認してください。</div>
    <button class="btn block" data-act="pdf" data-kind="mono">③ 備えるモノリストを作る</button></section>
  <section class="card stack" id="sec-sheet"><h2 class="band">1人ずつ</h2>
    ${S.family.length ? `<p class="small">1人分の情報をA4の1枚にまとめます。</p>
    ${field("だれのシートを作りますか？", selv("ui.sheetWho", (S.family.find(f => f.id === S.ui.sheetWho) || S.family[0]).id, S.family.map((f, i) => [f.id, famName(f, i)])))}
    <button class="btn block" data-act="pdf" data-kind="sheet">④ 本人情報シートを作る</button>
    <div class="note">持病・薬が入ります。「この人の持病と薬は、防災手帳のPDFに載せない」を選んでいても、このシートには入ります。人に渡す前に、載せてよいか確認してください。</div>` : `<p class="small">「わが家のデータ」で、家族を入れると、作れます。</p>`}</section>
`;
}

function rvField(pl){ const v = (S.stash && S.stash["rv" + pl]) || ((S.todo[pl === "s" ? "stock" : "bagcheck"] || {}).rvt) || ""; return field("見直す時期（日付や、見直すきっかけを書く）", `<input type="text" data-p="stash.rv${pl}" value="${esc(v)}" placeholder="例：防災の日（9月1日）、期限の1か月前">`); }
function bagNearest(pl, id){
  let e = null;
  try { e = monoListEntries(monoRows().filter(r => r.pl === pl)).filter(x => x.exp).sort((a, b) => a.exp.localeCompare(b.exp))[0]; } catch(x){}
  return `<div class="note"><b>${pl === "s" ? "備蓄" : "持ち出し袋"}の中で期限がいちばん近い物</b><br>${e ? `${esc(e.name)}（${esc(e.exp.replace(/^(\d{4})-(\d{2})$/, "$1年$2月"))}）` : `まだ、期限が入っている物がありません。「備えるモノ」の${pl === "s" ? "備蓄" : "非常持ち出し袋"}で、期限（年月）を入れると、ここに出ます。`}</div>`;
}


/* ===== 保存（JSON） ===== */
const stamp = () => { const d = new Date(); return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`; };
const ymd = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`; };
/* ファイルに残す。iPhone・iPadは共有の画面（「"ファイル"に保存」やプリント）、ほかはダウンロード */
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
async function saveFile({filename, data}){
  const type = /\.json$/.test(filename) ? "application/json" : "application/pdf";
  const blob = data instanceof Blob ? data : new Blob([data], {type});
  if (IS_IOS && navigator.canShare && typeof File === "function"){
    const file = new File([blob], filename, {type});
    if (navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file]}); return; }
      catch(e){ if (e && e.name === "AbortError"){ const c = new Error("declined"); c.code = "declined"; throw c; } }
    }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function getDownloads(){ return {save:saveFile}; }
function snapshot(){ const c = JSON.parse(JSON.stringify(S)); delete c.ui.wipe; return c; }
async function exportJson(){
  const dl = await getDownloads();
  if (!dl){ copyJson(); return; }
  try{
    S.ui.exportedAt = stamp(); save();
    await dl.save({filename:`備えリストメーカー_保存_${ymd()}.json`, data:JSON.stringify(snapshot(), null, 1)});
    toast("ファイルに残しました"); render();
  }catch(e){ if (!e || e.code !== "declined") toast("保存できませんでした。コピーを使ってください"); }
}
async function copyJson(){
  S.ui.exportedAt = stamp();
  const txt = JSON.stringify(snapshot());
  let ok = false;
  try{ await navigator.clipboard.writeText(txt); ok = true; }catch(e){}
  save();
  const old = document.getElementById("ov"); if (old) old.remove();
  const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ov";
  ov.innerHTML = `<div class="card stack"><h2>控えを残す</h2>
    <p class="small">この画面では、ファイルにできません。かわりに、入力した内容を文字にしました。</p>
    <p class="small"><b>${ok ? "コピーしました。" : "下の文字を、すべて選んで、コピーしてください。"}</b>メモなどを開いて、貼りつけて、消さずに残してください。</p>
    <p class="small muted">あとで元に戻す時は、「使い方」の「メモに残した文字から戻す」を押して、貼りつけます。</p>
    <textarea id="cp-t" rows="5" readonly></textarea>
    <button class="btn" data-act="copyAgain">もう一度、コピーする</button>
    <button class="btn ghost" data-act="closeOverlay">閉じる</button></div>`;
  document.body.appendChild(ov); const t = document.getElementById("cp-t"); t.value = txt; if (!ok){ t.focus(); t.select(); }
}
function openImportPanel(){
  const old = document.getElementById("ov"); if (old) old.remove();
  const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ov";
  ov.innerHTML = `<div class="card stack"><h2>メモに残した文字から戻す</h2>
    <textarea id="imp-t" rows="5" placeholder="ここに貼りつける"></textarea>
    <button class="btn" data-act="impPaste">この内容に戻す</button>
    <button class="btn ghost" data-act="closeOverlay">やめる</button></div>`;
  document.body.appendChild(ov);
}
/* 何も入力していなければ、すぐに戻す。入力がある時だけ、置きかえてよいかを聞く */
function askImport(txt){
  try{ const o = JSON.parse(txt); if (!o || typeof o !== "object" || !o.family) throw 0; }catch(e){ toast("戻せませんでした。このアプリで残したファイルか、文字を使ってください"); return; }
  const old = document.getElementById("ov"); if (old) old.remove();
  if (!a2Used()){ applyImport(txt); return; }
  PENDING_IMP = txt;
  const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ov";
  ov.innerHTML = `<div class="card stack"><h2>ファイルの内容に戻しますか？</h2><p class="small">今の入力は消えて、残しておいた内容に置きかわります。</p>
    <button class="btn" data-act="impYes">戻す</button><button class="btn ghost" data-act="impNo">やめる</button></div>`;
  document.body.appendChild(ov);
}
function applyImport(txt){
  try{
    const o = JSON.parse(txt);
    if (!o || typeof o !== "object" || !o.family) throw 0;
    S = migrate(merge(defaults(), o)); A2 = false; S.ui.tab = "data"; S.ui.wipe = false; delete S.ui.loadedAt; S.ui.exportedAt = ""; save(); render(false); window.scrollTo(0,0); toast("元に戻しました");
  }catch(e){ toast("戻せませんでした。このアプリで残したファイルか、文字を使ってください"); }
}
function importJson(){
  const f = document.getElementById("imp-f");
  if (f && f.files && f.files[0]){ const r = new FileReader(); r.onload = () => applyImport(String(r.result)); r.readAsText(f.files[0]); return; }
  const t = document.getElementById("imp-t");
  if (t && t.value.trim()) applyImport(t.value); else toast("保存した文字を貼りつけるか、ファイルを選んでください");
}


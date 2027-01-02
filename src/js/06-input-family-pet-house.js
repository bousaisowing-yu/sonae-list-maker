/* ===== 家族の情報を、1人ずつ順番に入れる ===== */
let DZR = false;
const FV_SUM = {gb:(m, i) => sumBasic(m, i), gp:m => sumPreg(m), gt:m => sumTel(m), gf:m => sumEat(m), gm:m => sumConds(m), gr:m => sumHist(m), ga:m => sumAllergy(m), gc:m => sumCares(m), gh:m => sumMcare(m), gw:m => sumWf(m), gd:m => sumAdl(m), gn:m => sumTrait(m), gk:m => sumTeam(m)};
function famView(){
  if (!S.family.length) return `<p class="small">まだ家族が入っていません。このページの下の「最初の質問に、もう一度答える」で入れてください。</p>`;
  return `<div class="stack">${S.family.map((m, i) => { const g = gStat(m), open = (S.ui.fvOpen || {})[m.id];
    return `<div class="fvcard" id="m-${m.id}"><button type="button" class="fvhead" data-act="fvToggle" data-id="${m.id}" aria-expanded="${!!open}"><span class="arw">${open ? "▼" : "▶"}</span><b>${esc(wzLabel(m))}</b><small>${(m.name || "").trim() ? `<span class="nb">${esc(ageLbl(m) || "")}　</span>` : ""}<span class="nb">入力済み ${g.n}／${g.t}</span></small></button>
    ${open ? `<div class="fvbody">${G_ORDER.filter(k => gv(m, k)).map(k => { let rows = []; try{ rows = FV_SUM[k](m, i) || []; }catch(e){} return `<div class="fvsec"><b class="fvt">${esc(G_LABEL[k])}${gFilled(m, k) ? "" : `<span class="fvmiss">未入力あり</span>`}</b><dl>${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd class="${v === "未入力" ? "fvnone" : ""}">${esc(v || "未入力")}</dd>`).join("")}</dl></div>`; }).join("")}</div>` : ""}</div>`; }).join("")}</div>`;
}
document.addEventListener("input", e => { const t = e.target; if (!t || !t.matches || !t.matches('[data-p="bldg.year"],[data-p="bldg.month"]')) return; setTimeout(() => { try{ setPath(t.dataset.p, t.value); bldgDerive(); document.querySelectorAll(".stdbox").forEach(x => { x.innerHTML = stdHtml(); }); }catch(err){} }, 0); });
const PET_SEX = {m:"オス", f:"メス", unk:"分からない"}, YN_L = {yes:"あり", no:"なし", unk:"分からない"};
const vOr = v => (v == null || String(v).trim() === "") ? "未入力" : String(v);
const dlRows = rows => `<dl>${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd class="${v === "未入力" ? "fvnone" : ""}">${esc(v)}</dd>`).join("")}</dl>`;
const petName = (p, i) => (p.name && p.name.trim()) || ((PET_KIND[p.kind] || "ペット") + (S.pets.filter(x => x.kind === p.kind).length > 1 ? S.pets.filter(x => x.kind === p.kind).indexOf(p) + 1 : ""));
const pvRows0 = p => [["名前", vOr(p.name)], ["種類", PET_KIND[p.kind] || "未入力"], ["性別", PET_SEX[p.sex] || "未入力"], ["不妊・去勢", {yes:"実施", no:"未実施", unk:"分からない"}[p.neuter] || "未入力"], ["生年月日", p.birth ? p.birth.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1年$2月$3日") + "（" + ageText(p.birth) + "）" : "未入力"], ["体重", vOr(p.weight)], ["マイクロチップ", p.chip === "yes" ? "あり" + (p.chipNo ? "（" + p.chipNo + "）" : "") : YN_L[p.chip] || "未入力"]].concat(p.kind === "dog" ? [["鑑札の番号", vOr(p.tag)]] : []).concat([["ワクチン", [p.vac, p.vacDate].filter(Boolean).join("　") || "未入力"], ["持病", vOr(p.illness)], ["薬", vOr(p.meds)], ["アレルギー", vOr(p.allergy)], ["動物病院", [p.hosp, p.htel].filter(Boolean).join("　") || "未入力"], ["性格・特徴", vOr(p.note)]]);
const PV_K = {"生年月日":"birth", "体重":"weight", "鑑札の番号":"tag", "ワクチン":"vac", "持病":"illness", "薬":"meds", "アレルギー":"allergy", "動物病院":"hosp", "性格・特徴":"note"};
const pvRows = p => pvRows0(p).map(([l, v]) => v === "未入力" && PV_K[l] && U("pet_" + p.id + "_" + PV_K[l]) ? [l, ["illness","meds","allergy","hosp","note"].includes(PV_K[l]) ? "なし" : "分からない"] : [l, v]);
const petStat = p => { const r = pvRows(p); return {n:r.filter(x => x[1] !== "未入力").length, t:r.length}; };
function petView(){
  if (!S.pets.length) return `<p class="small">ペットは入っていません。</p>`;
  return `<div class="stack">${S.pets.map((p, i) => { const open = (S.ui.fvOpen || {})[p.id], g = petStat(p);
    return `<div class="fvcard" id="m-${p.id}"><button type="button" class="fvhead" data-act="fvToggle" data-id="${p.id}" aria-expanded="${!!open}"><span class="arw">${open ? "▼" : "▶"}</span><b>${esc(petName(p, i))}</b><small>入力済み ${g.n}／${g.t}</small></button>${open ? `<div class="fvbody"><div class="fvsec">${dlRows(pvRows(p))}</div></div>` : ""}</div>`; }).join("")}</div>`;
}
const DIAG_L = {done:"実施", not:"未実施"};
function bldgView(){
  const b = S.bldg, isM = (S.housing || "").endsWith("mansion"), sm = bldgSummary(), bo = bldgOpts().filter(o => S.bpick.includes(o.key));
  const rows = [["住まい", HOUSING_L[S.housing] || "未入力"]].concat(isM ? [["何階建て・何階", S.housingTotal || S.housingFloor ? (S.housingTotal ? S.housingTotal + "階建ての" : "") + (S.housingFloor ? S.housingFloor + "階" : "") : "未入力"]] : []).concat([["構造", b.structure ? STRUCT_L[b.structure] + (b.structure === "other" && (b.structureOther || "").trim() ? "（" + b.structureOther.trim() + "）" : "") : "未入力"], ["建築確認日", b.year ? b.year + "年" + (b.month ? b.month + "月" : "") : (U("b_year") ? "分からない" : "未入力")], ["書類での確認", {yes:"確認した", no:"確認できていない"}[b.kakunin] || "未入力"], ["耐震基準", STD_L[bStd()] ? STD_L[bStd()][0] + "（" + STD_L[bStd()][1] + "）" : "未入力"], ["耐震等級", GRADE_L[b.grade] || "未入力"]].concat(isM || (S.housing || "").startsWith("rent") ? [["管理会社などへの確認", {yes:"確認した" + (b.askNote ? "（" + b.askNote + "）" : ""), no:"まだ確認していない"}[b.askMgr] || "未入力"]] : [["耐震診断", DIAG_L[b.diag] ? DIAG_L[b.diag] + (SCORE_L[b.score] ? "（評点：" + SCORE_L[b.score] + "）" : "") + (b.diag === "done" && b.diagNote ? "（" + b.diagNote + "）" : "") : (b.diag === "unk" ? "分からない" : "未入力")], ["耐震改修", DIAG_L[b.retro] ? DIAG_L[b.retro] + (b.retro === "done" && b.retroYear ? "（" + b.retroYear + "）" : "") + (RCERT_L[b.retroCert] ? "（" + RCERT_L[b.retroCert] + "）" : "") : (b.retro === "unk" ? "分からない" : "未入力")]])).concat(isM ? [] : [["増築", b.ext === "yes" ? "あり" + (b.extNote ? "（" + b.extNote + "）" : "") : b.ext === "no" ? "なし" : (b.ext === "unk" ? "分からない" : "未入力")]]);
  return `<div class="fvcard"><div class="fvtop"><button type="button" class="fvhead" data-act="fvToggle" data-id="bldg" aria-expanded="${!!(S.ui.fvOpen || {}).bldg}"><span class="arw">${(S.ui.fvOpen || {}).bldg ? "▼" : "▶"}</span><b>自宅の建物</b><small>${S.housing && S.bldg.structure ? "入力済みあり" : "まだ"}</small></button><button class="btn small fvin" data-act="hzOpen">入力する</button></div></div>
    ${(S.ui.fvOpen || {}).bldg ? `<div class="fvcard"><div class="fvbody"><div class="fvsec" style="border-top:0">${dlRows(rows)}</div>
    <div class="fvsec"><b class="fvt">確認できていること</b>${sm.ok.length ? `<ul class="howlist">${sm.ok.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">まだありません</p>'}
    <b class="fvt">確認できていないこと</b>${sm.gap.length ? `<ul class="howlist">${sm.gap.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">ありません</p>'}</div>
    ${bo.length ? `<div class="fvsec"><b class="fvt">選んだ、やること</b><ul class="howlist">${bo.map(o => `<li>${esc(o.label)}</li>`).join("")}</ul></div>` : ""}
    <p class="tiny muted">このアプリは、建物が安全かどうかは判断しません。判断は、専門家に確認してください。</p></div></div>` : ""}`;
}
/* 家のデータの入力欄を、順番入力の1画面ずつに分けて取り出す */
function partsOf(secId, rootSel, markers, unshut, scr){
  const sh = S.ui.shut = S.ui.shut || {}, keys = ["s" + secId].concat(unshut || []), keep = keys.map(k => sh[k]);
  keys.forEach(k => { sh[k] = false; });
  let html = ""; DZR = true; try{ html = (scr || screenData)(); }catch(e){} DZR = false;
  keys.forEach((k, j) => { if (keep[j] === undefined) delete sh[k]; else sh[k] = keep[j]; });
  const tp = document.createElement("template"); tp.innerHTML = html;
  const root = tp.content.querySelector(rootSel); if (!root) return {};
  root.querySelectorAll(":scope > .closeb, :scope > .lead").forEach(x => x.remove());
  const out = {}; let cur = "";
  [...root.children].forEach(c => { const m = markers.find(([sel]) => c.matches(sel) || c.querySelector(sel)); if (m) cur = m[1]; if (cur) out[cur] = (out[cur] || "") + c.outerHTML; });
  return out;
}
const PZ_T = {name:"名前", kind:"種類", sex:"性別", neuter:"不妊・去勢", birth:"生年月日", weight:"体重", chip:"マイクロチップ", tag:"鑑札の番号", vac:"ワクチン", ill:"持病", meds:"飲んでいる薬", allergy:"アレルギー", hosp:"かかりつけの動物病院", note:"性格・特徴"};
const PZ_G = {name:["name",{name:"name",kind:"kind"}], kind:["name",{name:"name",kind:"kind"}], sex:["sex",{sex:"sex",neuter:"neuter"}], neuter:["sex",{sex:"sex",neuter:"neuter"}], birth:["birth",{birth:"birth",weight:"weight"}], weight:["birth",{birth:"birth",weight:"weight"}], chip:["chip",{chip:"chip",tag:"tag"}], tag:["chip",{chip:"chip",tag:"tag"}], ill:["ill",{ill:"illness",meds:"meds",allergy:"allergy"}], meds:["ill",{ill:"illness",meds:"meds",allergy:"allergy"}], allergy:["ill",{ill:"illness",meds:"meds",allergy:"allergy"}]};
const pzSteps = p => Object.keys(PZ_T).filter(k => k !== "tag" || !p || p.kind === "dog");
const pzBody = (p, k) => { const i = S.pets.indexOf(p), q = f => `[data-p="pets.${i}.${f}"]`;
  const parts = partsOf("sec-pets", "#m-" + p.id + " .membody", [[q("name"), "name"], [q("sex"), "sex"], [q("birth"), "birth"], [q("chip"), "chip"], [q("vac"), "vac"], [q("illness"), "ill"], [q("hosp"), "hosp"], [q("note"), "note"]], [p.id]);
  const g = PZ_G[k], html = (g ? parts[g[0]] : parts[k]) || ""; if (!g) return html;
  const tp = document.createElement("template"); tp.innerHTML = html; const fs = [...tp.content.querySelectorAll(".field")];
  const own = f => { const hit = Object.entries(g[1]).find(([kk, fld]) => f.querySelector(q(fld))); return hit ? hit[0] : null; };
  /* 自分の項目＋そのすぐ後ろの付属（年齢・チップ番号など、どこにも属さない欄） */
  let cur = null; const out = []; fs.forEach(f => { const o = own(f); if (o) cur = o; if (cur === k) out.push(f.outerHTML); });
  return out.join(""); };
const HZ_T = {h1:"住まい", h2:"構造", h3:"建築確認日", h5:"耐震等級", h6:"耐震診断を受けたことがありますか", h7:"耐震改修", h6m:"耐震について、確認したか", h8:"増築したことがありますか", h9:"確認できていること・やること"};
const SCORE = [["","選ぶ"],["s15","1.5以上（倒壊しない）"],["s10","1.0以上1.5未満（一応、倒壊しない）"],["s07","0.7以上1.0未満（倒壊する可能性がある）"],["s00","0.7未満（倒壊する可能性が高い）"],["unknown","分からない"]];
const SCORE_L = Object.fromEntries(SCORE.slice(1));
const RCERT = [["","選ぶ"],["tekigo","耐震基準適合証明書がある"],["koji","工事の証明書（補助金・減税の書類など）がある"],["none","書類はない・分からない"]];
const RCERT_L = Object.fromEntries(RCERT.slice(1));
const GRADE = [["", "選んでください"],["g1","耐震等級1"],["g2","耐震等級2"],["g3","耐震等級3"],["none","評価書がない・分からない"]];
const GRADE_L = Object.fromEntries(GRADE.slice(1));
const post2000 = () => { const y = Number(S.bldg.year), mo = Number(S.bldg.month) || 0; return y > 2000 || (y === 2000 && mo >= 6); };
const gradeEarly = () => { const k = bStd(); return !S.bldg.year || post2000() || k === "m81" || k === "m00"; };
const hzSteps = () => { const b = S.bldg, isM = (S.housing || "").endsWith("mansion"), isR = (S.housing || "").startsWith("rent"), st = ["h1", "h2", "h3"], ge = gradeEarly();
  if (ge) st.push("h5");
  if (isM || isR) st.push("h6m");
  else if (!/^g[123]$/.test(b.grade || "") || !ge){ st.push("h6"); if (bStd() === "old" || ["s07", "s00"].includes(b.score)) st.push("h7"); if (!ge && b.retro === "done") st.push("h5"); }
  if (!isM) st.push("h8"); st.push("h9"); return st; };
function hzBody(k){
  const b = S.bldg, isM = (S.housing || "").endsWith("mansion"), isR = (S.housing || "").startsWith("rent");
  if (k === "h1") return field("住まい", radios("housing", HOUSING, {col:true, blk:true})) + (isM ? `<div class="grid2">${field("何階建て", selv("housingTotal", S.housingTotal, [["","選ぶ"]].concat(Array.from({length:60}, (_, i) => [i+1, (i+1) + "階建て"]))))}${field("何階に住んでいる", selv("housingFloor", S.housingFloor, [["","選ぶ"]].concat(Array.from({length:60}, (_, i) => [i+1, (i+1) + "階"]))))}</div>` : "");
  if (k === "h2") return field("構造", selv("bldg.structure", b.structure, STRUCT)) + (b.structure === "other" ? field("どんな構造か（分かれば書く）", tx("bldg.structureOther", "例：木造と鉄骨の混構造")) : "") + `<p class="small muted">木造かどうかで、2000年の基準が関係するかが変わります。</p>`;
  if (k === "h3") return `<div class="grid2">${field("建築確認日の年（西暦）", tx("bldg.year", "例：1985", "number", 'inputmode="numeric"') + unkChk("b_year", "分からない", S.bldg.year))}${field("月", tx("bldg.month", "例：4", "number", 'inputmode="numeric"'))}</div>
    <p class="small muted">建築確認日は、建築確認済証や検査済証などの書類に書いてあります。建てた年ではなく、この日付で、どの耐震基準で建てられたかが決まります。分からない時は、「分からない」を選びます。</p>
    <div class="stdbox">${stdHtml()}</div>
    ${field("建築確認日を書類で確認できましたか", radsel("bldg.kakunin", [["yes","確認した"],["no","確認できていない"]]))}`;
  if (k === "h5") return field(b.retro === "done" && !gradeEarly() ? "耐震改修のあと、耐震等級は分かりますか" : "耐震等級（住宅性能評価書がある家だけ）", selv("bldg.grade", b.grade || "", GRADE)) + `<p class="small muted">耐震等級は、住宅性能評価書や長期優良住宅の書類、耐震改修の証明書などで分かります。建築確認日からは分かりません。</p>`;
  if (k === "h6") return field("耐震診断を受けたことがありますか", radsel("bldg.diag", [["done","受けた"],["not","受けていない"],["unk","分からない"]])) + (b.diag === "done" && b.structure === "wood" ? field("診断の評点（上部構造評点）", selv("bldg.score", b.score || "", SCORE)) + `<p class="small muted">木造住宅の耐震診断の結果に書いてある数字です。</p>` : "") + (b.diag === "done" ? field("診断の結果（メモ。分かれば）", tx("bldg.diagNote")) : "");
  if (k === "h7") return field("耐震改修（補強の工事）を、しましたか", radsel("bldg.retro", [["done","した"],["not","していない"],["unk","分からない"]])) + (b.retro === "done" ? field("した時期", tx("bldg.retroYear", "例：2015年")) + field("改修の書類", selv("bldg.retroCert", b.retroCert || "", RCERT)) : "");
  if (k === "h6m") return field(isM && !isR ? "耐震診断や耐震改修について、管理組合（理事会）や管理会社に確認しましたか" : "耐震診断や耐震改修について、大家さんや管理会社に確認しましたか", radsel("bldg.askMgr", [["yes","確認した"],["no","まだ確認していない"]])) + (b.askMgr === "yes" ? field("聞いた内容（分かれば）", tx("bldg.askNote", "例：2010年に耐震改修済み")) : "");
  if (k === "h8") return field("増築したことがありますか", radsel("bldg.ext", [["yes","あり"],["no","なし"],["unk","分からない"]])) + (b.ext === "yes" ? field("増築の時期や内容（分かれば）", tx("bldg.extNote")) : "");
  const sm = bldgSummary(), bo = bldgOpts();
  return `<div class="sub"><b>確認できていること</b>${sm.ok.length ? `<ul class="howlist">${sm.ok.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">まだありません</p>'}
      <b>確認できていないこと</b>${sm.gap.length ? `<ul class="howlist">${sm.gap.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="small muted">ありません</p>'}
      <p class="tiny muted">このアプリは、建物が安全かどうかは判断しません。判断は、専門家に確認してください。</p></div>
    ${bo.filter(o => o.auto).length ? `<div class="info">次のことは、自動で備えるコトに入ります：${bo.filter(o => o.auto).map(o => esc(o.label)).join("、")}</div>` : ""}
    ${bo.filter(o => !o.auto).length ? `<div class="stack"><span class="lbl">やることを選ぶ（選ぶと、備えるコトに入ります）</span>${bo.filter(o => !o.auto).map(o => `<label class="pick"><input type="checkbox" data-set="bpick" data-val="${o.key}" ${S.bpick.includes(o.key) ? "checked" : ""}><span><b>${esc(o.label)}</b></span></label>`).join("")}</div>` : ""}`;
}
/* 順番入力の、共通の枠 */
function stepShell(head, title, body, j, n, lite){
  return `<div class="wz"><div class="wrap">
    <div class="wzstep"><b>${esc(head)}${askOne() ? "" : `　${j + 1}／${n}`}</b><div class="wzdots">${askOne() ? "" : Array.from({length:n}, (_, x) => `<i class="${x <= j ? "on" : ""}"></i>`).join("")}</div></div>
    <main class="stack"><section class="card stack dzcard"><h2 class="wzq">${esc(title)}</h2>${body}</section></main>
  </div>
  <nav class="wznav" aria-label="進む・戻る"><div class="wznav-in">
    ${askOne() ? `<div class="row2 one"><button class="btn" data-act="askEnd">もどる</button></div></div></nav></div>` : `<div class="row2"><button class="btn ghost" data-act="szBack">${j ? "戻る" : "一覧へ"}</button><button class="btn" data-act="szNext">${j === n - 1 ? "終える" : "次へ"}</button></div>
    <div class="dzlinks"><button class="linkbtn" data-act="szNext" data-skip="1">あとで入れる</button>${lite ? "" : `<button class="linkbtn" data-act="szList">${S.ui.hz ? "閉じる" : "閉じる（一覧へ）"}</button>`}</div>
  </div></nav></div>`}`;
}
function listShell(title, lead, items, addAct, addLabel){
  return `<div class="wz"><div class="wrap"><div class="wzlogo"><img src="${IMG.widet}" alt="特定非営利活動法人 防災Sowing"></div><main class="stack"><section class="card stack"><h2 class="wzq">${title}</h2><p class="wzhint">${lead}</p>
    <div class="wzppl">${items}</div>${addAct ? `<button class="btn ghost block" data-act="${addAct}">${addLabel}</button>` : ""}</section></main></div>
    <nav class="wznav" aria-label="閉じる"><div class="wznav-in"><div class="row2 one"><button class="btn" data-act="dzClose">閉じる</button></div></div></nav></div>`;
}
/* 消す：一覧の行の中に、小さい「消す」（delBtn）だけを出し、押したら、その行の下で確かめる（delRow） */
const DEL_W = {pzDel:"ペット", rzDelPlace:"場所", rzDelRoom:"部屋"};
const delBtn = (id, act) => S.ui.zDel === id ? "" : `<button type="button" class="linkbtn bad zdelb" data-act="zDelAsk" data-id="${id}" aria-label="この${DEL_W[act] || "人"}を消す">消す</button>`;
const delRow = (id, act) => S.ui.zDel === id ? `<div class="zdel"><span>本当に消しますか？元には戻せません。</span><button class="btn small bad" data-act="${act}" data-id="${id}">消す</button><button class="btn small ghost" data-act="zDelNo">やめる</button></div>` : "";
function pzShell(){
  const z = S.ui.pz, p = S.pets.find(x => x.id === z.who);
  if (!p) return listShell("ペットの情報をくわしく入れる", "入れるペットを選んでください。1匹ずつ、質問に順番に答えていきます。",
    S.pets.length ? S.pets.map((p, i) => { const g = petStat(p); return `<div class="wzp"><div class="wzph"><b>${esc(petName(p, i))}<small class="dzprog">入力済み ${g.n}／${g.t}${delBtn(p.id, "pzDel")}</small></b><button type="button" class="wzb" data-act="pzWho" data-id="${p.id}">${g.n ? "続きを入れる" : "入れる"}</button></div>${delRow(p.id, "pzDel")}</div>`; }).join("") : `<p class="small">ペットは入っていません。</p>`, "pzAdd", "＋ ペットを追加する");
  const st = pzSteps(p); let j = st.indexOf(z.k); if (j < 0){ j = 0; z.k = st[0]; }
  return stepShell(petName(p, S.pets.indexOf(p)), PZ_T[z.k], pzBody(p, z.k) + askBox([p.id + ":" + z.k]), j, st.length);
}
function hzShell(){
  const z = S.ui.hz, st = hzSteps(); let j = st.indexOf(z.k); if (j < 0){ j = 0; z.k = st[0]; }
  return stepShell("自宅の建物", HZ_T[z.k], hzBody(z.k) + askBox([z.k]), j, st.length);
}
const plKindL = k => ({work:"職場", school:"学校など", nursery:"保育園・幼稚園", other:"その他の場所"})[k] || "場所";
const plWho = pl => (Array.isArray(pl.whos) ? pl.whos : pl.who ? [pl.who] : []).map(id => S.family.find(x => x.id === id)).filter(Boolean).map(wzLabel).join("・");
const plName = pl => (pl.label || "").trim() || ((plWho(pl) ? plWho(pl) + "の" : "") + ({work:"職場", school:"学校", nursery:"保育園・幼稚園"}[pl.kind] || "よく行く場所"));
const plTitle = pl => (plWho(pl) ? plWho(pl) + "の" : "") + plKindL(pl.kind) + ((pl.label || "").trim() ? "：" + pl.label.trim() : "");
const plForm = () => `<div class="rzform">${field("種類", `<select id="rzf-kind"><option value="work">職場</option><option value="school">学校など</option><option value="nursery">保育園・幼稚園</option><option value="other">その他の場所</option></select>`)}
      ${fieldX("だれの場所ですか", "いくつでも選べます。選ばないと、「家族みんな」の場所になります。", `<div class="opts">${S.family.map(m => `<label class="opt"><input type="checkbox" class="rzf-who" value="${esc(m.id)}"><span>${esc(wzLabel(m))}</span></label>`).join("")}</div>`)}
      ${fieldX("名前", "書かなくても登録できます。", `<input type="text" id="rzf-name" placeholder="例：〇〇商事">`)}
      ${fieldX("電話番号", "防災手帳と「災害の時に使う」に出ます。書かなくても登録できます。", `<input type="tel" id="rzf-tel" placeholder="例：000-000-0000">`)}
      <button class="btn block" data-act="rzReg">この場所を登録する</button></div>`;

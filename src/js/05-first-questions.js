/* ===== はじめての質問（1画面に1つずつ聞く） ===== */
/* 0 はじめに → 1 家族の人数 → 7 呼び名 → 5 助けや配慮 → 2 ペット → 3 住まい → 4 何階（マンションだけ） → 6 よく過ごす場所 → 8 入れた情報の一覧 → 種まき → ホーム */
const wzMansion = () => (S.housing || "").endsWith("mansion");
const wzQs = () => [1, 7, 5, 2, 3].concat(wzMansion() ? [4] : [], [6]);
const wzOrder = () => [0].concat(wzQs());
const wzLabel = m => { if ((m.name || "").trim()) return m.name.trim(); const same = S.family.filter(x => ageSame(x.age, m.age)); return (AGE_SHORT[m.age] || "家族") + (same.length > 1 ? same.indexOf(m) + 1 : ""); };
/* 入力の例に出す呼び名。1人ずつ、ちがう名前にする */
const EX_NAMES = ["たろう","はな","けん","ゆい","そら","めい","りく","あおい"];
const exName = i => EX_NAMES[i % EX_NAMES.length];
const WZ_CARES = () => CARES_SHOW.concat([["allergy","アレルギー（食べ物・薬）"],["pregnant","妊娠している"]]);
const wzNeed = m => m.wzNeed || (careHas(m) || m.yAllergy || pregOf(m).state === "pregnant" ? "yes" : m.noCare ? "no" : "");
const wzOn = (m, k) => k === "allergy" ? !!(m.yAllergy || (m.cares || {}).allergy) : k === "pregnant" ? pregOf(m).state === "pregnant" : !!(m.cares || {})[k];
function wizInit(){
  const has = (S.family || []).length || (S.pets || []).length || S.housing;
  if (typeof S.ui.wiz === "number") return;
  if (!S.ui.wizDone && !has) S.ui.wiz = 0; else S.ui.wiz = null;
}
const ageRow = k => AGE_X[k] ? ex(AGE_SHORT[k], AGE_X[k]) : esc(AGES.find(x => x[0] === k)[1]);
/* 「助けや配慮」の下線を押すと出る例 */
const EX_CARE = "例えば、こんな場合です。\n・歩く時に助けが必要\n・見えにくい、聞こえにくい\n・医療的なケアが必要\n・体調や病気への配慮が必要\n・状況の理解や判断に助けが必要\n・アレルギー、妊娠している など";
const wzCount = (arr, key, v) => arr.filter(x => x[key] === v).length;
const WZ_IC = {"ppl": "data:image/webp;base64,{{img:question/ppl.webp}}"};
const WZ_FAM = "{{img:question/family.webp}}";
/* 上の絵（最初のページ・質問・ホームで同じ） */
const heroBand = () => `<div class="hero hband under"><img src="${IMG.hero}" alt="我が家の備えリストメーカー" width="1704" height="564"></div>`;
/* 上の帯。入力があれば「自動で保存しています」と出す。over は、絵の上に重ねる時（"hero" か "data"）。
   iPhone のホーム画面から開くと、画面の一番上に、時計の帯のぼかしが重なる（iOS 26 から）。一番上に、色の付いた、横いっぱいの固定の帯があると、ぼかしが出ない。
   だから、帯に色を付け、その上に、後ろの絵と同じ絵を敷いて、つながって見えるようにしている（page.html の .savebar.over）。帯を透明にしない */
document.documentElement.style.setProperty("--art-hero", `url("${IMG.hero}")`);
/* 最初のページの「家族からもらった内容を入れる」 */
const FS_LK = () => FS_ON ? `<button class="linkbtn" data-act="fsPaste">家族からもらった内容を入れる</button>` : "";
const saveBar = over => `<div class="savebar${over ? " over on-" + over : ""}">${TRY ? `<span class="autosv">お試し版（保存されません）</span>` : TAMESHI ? `<span class="autosv">「家族に送る」を試すページ</span>` : storageOK && a2Used() ? `<span class="autosv" id="autosv">✓ 自動で保存しています</span>` : ""}<input type="file" id="top-imp" accept=".json,application/json" hidden></div>`;
/* ファイルに残す・ファイルから戻す（スマホを替える時）。ふだんは自動で保存されるので、メニューの「設定」だけに出す */
const fileBox = () => `<div class="sub stack"><b>${ex("スマホを替える時", "入力した内容を、新しいスマホにうつせます。")}</b>
    <button class="btn block ghost" data-act="expJson">前のスマホで：ファイルに残す</button>
    <button class="btn block ghost" data-act="impFile">新しいスマホで：ファイルから戻す</button></div>`;
const WZ_MK = `<div class="wzmk"><div><b>備えるモノ</b><span>水、食べ物、トイレ</span></div><div><b>備えるコト</b><span>家族の約束、家の安全</span></div></div>`;
const WZ_LOCK = `<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 018 0v3h1a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V9a1 1 0 011-1zm2 0h4V5a2 2 0 00-4 0z" fill="#1F4A33"/></svg>`;
const WZ_TOWN = `<div class="wztown bot"><svg viewBox="0 0 360 90" preserveAspectRatio="none" aria-hidden="true"><g fill="#8DBF78"><path d="M20 70h26V52l-13-11-13 11z"/><path d="M62 70h40V48L82 32 62 48z"/><rect x="200" y="20" width="34" height="50" rx="2"/><path d="M250 70h28V50l-14-12-14 12z"/></g><g fill="#fff" opacity=".85"><rect x="76" y="54" width="12" height="10"/><rect x="206" y="28" width="8" height="8"/><rect x="220" y="28" width="8" height="8"/><rect x="206" y="42" width="8" height="8"/><rect x="220" y="42" width="8" height="8"/></g><g fill="#7AB463"><circle cx="128" cy="46" r="14"/><circle cx="178" cy="52" r="11"/><circle cx="300" cy="50" r="12"/><circle cx="335" cy="44" r="15"/></g><g fill="#6C9E57"><rect x="126" y="56" width="4" height="14"/><rect x="176" y="60" width="4" height="10"/><rect x="298" y="60" width="4" height="10"/><rect x="333" y="56" width="4" height="14"/></g><path d="M0 70c80-14 160-14 240-4s90 6 120 2v22H0z" fill="#B9DCA6"/><path d="M0 80c90-10 200-10 360 0v10H0z" fill="#9CCB86"/></svg></div>`;
/* 入れた情報の一覧：[質問の番号, 名前, 中身（空なら「入れていません」）]。
   助けや配慮は、横から見られても困らないように、人数だけを出す（だれの、何かは、行を押した先で見る） */
const wzLater = k => !!(S.ui.wzLater || {})[k];
function wzSum(){
  const nCare = S.family.filter(m => WZ_CARES().some(([k]) => wzOn(m, k))).length, named = S.family.some(m => (m.name || "").trim());
  const cnt = (rows, f) => rows.map(([k, l]) => [l, f(k)]).filter(x => x[1]);
  return [
    [1, "家族", cnt(AGE_ASK.map(k => [k, AGE_SHORT[k]]), k => S.family.filter(x => ageSame(x.age, k)).length).map(([l, n]) => l + n + "人").join("、")],
    [7, "呼び名", named ? S.family.map(wzLabel).join("、") : ""],
    [5, "助けや配慮", nCare ? "必要な人 " + nCare + "人" : wzLater(5) ? "" : "必要な人は、いない"],
    [2, "ペット", cnt(Object.entries(PET_KIND), k => wzCount(S.pets, "kind", k)).map(([l, n]) => l + n + "匹").join("、") || "いない"],
    [3, "住まい", (HOUSING.find(x => x[0] === S.housing) || [])[1] || ""]
  ].concat(wzMansion() ? [[4, "何階", S.housingFloor ? S.housingFloor + "階" : ""]] : [], [[6, "よく過ごす場所", (S.places || []).map(plTitle).join("、") || "なし"]]);
}
function wizShell(){
  const st = S.ui.wiz, qs = wzQs(), qi = qs.indexOf(st);
  const dots = qi < 0 || S.ui.wzFix ? "" : `<div class="wzstep wzrow"><b>質問 ${qi + 1}／${qs.length}</b><div class="wzdots">${qs.map((_, j) => `<i class="${j <= qi ? "on" : ""}"></i>`).join("")}</div></div>`;
  let body = "", next = "次へ", nextOff = false, skip = "";
  if (st === 0){
    body = `<section class="card wzintro">
      <svg class="wzspk" viewBox="0 0 40 40" aria-hidden="true"><g stroke="#FFD23A" stroke-width="6" stroke-linecap="round"><path d="M29 6l4 10"/><path d="M15 12l9 9"/><path d="M7 26l11 4"/></g></svg>
      <h2 class="wzt"><span class="nw">わが家に合わせた</span><br><span class="hl">備えが作れます</span></h2>
      ${WZ_MK}
      <p class="wzlead">質問に答えるだけ。<span class="min"><b>約3分</b></span></p>
      <img class="wzfam" src="data:image/webp;base64,${WZ_FAM}" alt="">
      <button class="btn wzgo" data-act="wzNext"><span>始める</span><i aria-hidden="true">›</i></button>
    </section>
      <p class="wzsave">${WZ_LOCK}<span>入力した内容は、この端末の中だけに保存されます。</span></p>`;
    next = "始める";
  } else if (st === 1){
    const n = S.family.length;
    body = `<section class="card stack"><h2 class="wzq">一緒に住んでいる家族は、何人ですか？</h2>
      <p class="wzhint"><span class="one1">自分も入れて、＋を押してください。</span></p>
      <div class="qflist">${AGE_ASK.map(k => `<div class="qfrow"><span class="qfn">${ageRow(k)}</span><button type="button" class="qfb" data-act="qfSub" data-age="${k}" aria-label="${esc(AGE_SHORT[k])}を1人減らす">－</button><span class="qfc" aria-live="polite">${S.family.filter(x => ageSame(x.age, k)).length}</span><button type="button" class="qfb" data-act="qfAdd" data-age="${k}" aria-label="${esc(AGE_SHORT[k])}を1人増やす">＋</button></div>`).join("")}</div>
      <p class="qftot">合計　${n}人</p>
    </section>`;
    nextOff = !n;
  } else if (st === 7){
    body = `<section class="card stack"><h2 class="wzq">家族の${ex("呼び名", "ニックネームで大丈夫です。")}を入れてください</h2>
      <p class="wzhint">空のままでも、次へ進めます。</p>
      <div class="wzppl wznames">${S.family.map((m, i) => `<label class="wzp wzname"><span class="wzage">${(() => { const same = S.family.filter(x => ageSame(x.age, m.age)); return esc((AGE_SHORT[m.age] || "家族") + (same.length > 1 ? same.indexOf(m) + 1 : "")); })()}</span>${tx(`family.${i}.name`, "例：" + exName(i))}</label>`).join("")}</div>
      <p class="wzsafe"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5a4 4 0 018 0v3h1a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V9a1 1 0 011-1zm2 0h4V5a2 2 0 00-4 0z" fill="#1F4A33"/></svg><span>${ex("この端末の中だけ", "入力した内容は、この端末の中だけに保存されます。防災Sowingにも届きません。")}に保存されます。</span></p>
    </section>`;
  } else if (st === 5){
    const pop = S.ui.wzPop, pm = typeof pop === "number" ? S.family[pop] : null;
    body = `<section class="card wzhead"><div class="wzhi"><img src="${WZ_IC.ppl}" alt=""></div><h2 class="wzq"><span class="hl">${ex("助けや配慮", EX_CARE)}がいる人は、いますか？</span></h2>
      <p class="wzsub">いる人だけ、<mark>「必要」</mark>を押してください。</p></section>
      <div class="wzppl wzppl2">${S.family.map((m, i) => { const on = WZ_CARES().filter(([k]) => wzOn(m, k)).map(([, l]) => l.replace(/（.*）/, "")); return `<div class="wzp${on.length ? " on" : ""}"><div class="wzph"><b>${esc(wzLabel(m))}</b><button type="button" class="wzb${on.length ? " sel" : ""}" data-act="wzPop" data-i="${i}">${on.length ? "✓ 必要" : "必要"}</button></div>${on.length ? `<p class="wzsel">${esc(on.join("、"))}</p>` : ""}</div>`; }).join("")}</div>`;
    if (pm) body += `<div class="wzmask" data-act="wzPopClose"></div><div class="wzpop" role="dialog" aria-label="${esc(wzLabel(pm))}の助けや配慮"><div class="wzpoph"><b>${esc(wzLabel(pm))}</b><span class="tiny muted">当てはまるものをすべて選ぶ</span></div>
      <div class="opts col wzpopl">${WZ_CARES().filter(([k]) => k !== "pregnant" || ["teen","adult"].includes(pm.age)).map(([k, l]) => `<label class="opt blk"><input type="checkbox" data-act="wzCare" data-i="${pop}" data-k="${k}" ${wzOn(pm, k) ? "checked" : ""}><span>${esc(l)}</span></label>`).join("")}</div>
      <button class="btn block" data-act="wzPopClose">閉じる</button></div>`;
    skip = `<button class="linkbtn" data-act="wzNext" data-later="5">分からないので、あとで入れる</button>`;
  } else if (st === 2){
    const n = S.pets.length;
    body = `<section class="card stack"><h2 class="wzq">ペットはいますか？</h2>
      <div class="qflist">${Object.entries(PET_KIND).map(([k, l]) => `<div class="qfrow"><span class="qfn">${esc(l)}</span><button type="button" class="qfb" data-act="wzPetSub" data-kind="${k}" aria-label="${esc(l)}を1匹減らす">－</button><span class="qfc" aria-live="polite">${wzCount(S.pets, "kind", k)}</span><button type="button" class="qfb" data-act="wzPetAdd" data-kind="${k}" aria-label="${esc(l)}を1匹増やす">＋</button></div>`).join("")}</div>
      <p class="qftot">${n ? "合計　" + n + "匹" : "いない"}</p>
    </section>`;
  } else if (st === 3){
    body = `<section class="card stack"><h2 class="wzq">住まいは、どれですか？</h2>
      <div class="wzopts">${radios("housing", HOUSING, {col:true, blk:true})}</div>
    </section>`;
    skip = `<button class="linkbtn" data-act="wzNext">分からないので、あとで入れる</button>`;
  } else if (st === 4){
    body = `<section class="card stack wzfloor"><h2 class="wzq">${ex("何階", "高い階では、エレベーターが止まると、水や物を運ぶのが大変になります。その分の備えがリストに入ります。")}に住んでいますか？</h2>
      ${selv("housingFloor", S.housingFloor, [["","選んでください"]].concat(Array.from({length:60}, (_, i) => [i+1, (i+1) + "階"])))}
    </section>`;
    skip = `<button class="linkbtn" data-act="wzNext">あとで入れる</button>`;
  } else if (st === 6){
    const pl = S.places || [];
    body = `<section class="card stack"><h2 class="wzq">自宅のほかに、${ex("普段よく過ごす場所", "職場・学校・保育園などです。そこでの災害のリスクも、あとで調べられます。")}はありますか？</h2>
      <p class="wzhint"><span class="one1">なければ、「${S.ui.wzFix ? "一覧に戻る" : "次へ"}」を押してください。</span></p>
      ${plForm()}
      ${pl.length ? `<span class="lbl">登録した場所</span>
      <div class="wzppl wzreg" aria-live="polite">${pl.map(x => `<div class="wzp on" data-pl="${x.id}"><div class="wzph"><b>${esc(plTitle(x))}</b>${delBtn(x.id, "rzDelPlace")}</div>${delRow(x.id, "rzDelPlace")}</div>`).join("")}</div>` : ""}
    </section>`;
  }
  else if (st === 8){
    body = `<section class="card stack"><h2 class="wzq">${S.sowDone ? "この内容で、よいですか？" : "この内容で、リストを作りますか？"}</h2>
      <p class="wzhint"><span class="one1">直したい所は、押すと直せます。</span></p>
      <div class="wzsum">${wzSum().map(([k, l, v]) => `<button type="button" class="wzsr" data-act="wzFixGo" data-k="${k}"><span class="k">${l}</span><span class="v${v ? "" : " no"}">${v ? (k === 5 ? [v] : (v.match(/[^、]+、?|、/g) || [v])).map(x => `<span>${esc(x)}</span>`).join("") : "入れていません"}</span><i aria-hidden="true">›</i></button>`).join("")}</div>
    </section>`;
    next = S.sowDone ? "これでよい" : "リストを作る";
  }
  const fix = S.ui.wzFix && st !== 8; if (fix){ next = "一覧に戻る"; skip = ""; }
  return `<div class="wz wzbg ${st === 0 ? "wz0" : "wq"}"><div class="wrap">
    ${saveBar("hero")}
    ${heroBand()}
    ${dots}<main class="stack">${body}</main>
    ${st === 0 ? `<p class="wzskip"><button class="linkbtn" data-act="wzOff"><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 1 9h3v8h5v-5h2v5h5V9h3z" fill="#1F4A33"/></svg>質問をとばして、ホームを見る<b aria-hidden="true">›</b></button></p>
    <p class="wzskip wzback0"><button class="linkbtn" data-act="impFile">前に入力した内容を戻す</button>${FS_LK()}</p>` : ""}
  </div>
  ${st === 0 ? WZ_TOWN : ""}${st === 0 ? "" : `<nav class="wznav" aria-label="進む・戻る"><div class="wznav-in">
    <div class="row2 ${st === 0 || fix ? "one" : ""}">${st === 0 || fix ? "" : st === 8 ? `<button class="btn ghost wzbk" data-act="wzRedo">やり直す</button>` : `<button class="btn ghost wzbk" data-act="wzBack"><i aria-hidden="true">←</i>戻る</button>`}<button class="btn wznx" data-act="wzNext" ${nextOff ? "disabled" : ""}><span>${next}</span><i aria-hidden="true">›</i></button></div>
    ${skip}
  </div></nav>`}</div>`;
}

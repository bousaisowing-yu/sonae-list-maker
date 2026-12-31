/* ===== 2 災害のリスク ===== */
const HAZ_ICON = {
tsunami:`<path d="M8 40c0-14 10-24 24-24 8 0 13 5 13 11 0 5-4 8-8 7-3-1-3-5 0-6-2-4-8-3-10 2-3 7 2 13 9 14H8z" fill="#2F8FCB"/><path d="M6 46c6 3 10-3 16 0s10-3 16 0 10-3 16 0v8H6z" fill="#8FD0F0"/>`,
flood:`<path d="M32 10 10 28h6v12h32V28h6z" fill="#7A8791"/><rect x="22" y="28" width="8" height="8" fill="#fff"/><rect x="34" y="28" width="8" height="8" fill="#fff"/><path d="M6 42c6 3 10-3 16 0s10-3 16 0 10-3 16 0v12H6z" fill="#3AA0D8"/>`,
naisui:`<path d="M32 10 10 28h6v12h32V28h6z" fill="#7A8791"/><path d="M32 30c-3 4-5 6-5 9a5 5 0 0 0 10 0c0-3-2-5-5-9z" fill="#3AA0D8"/><path d="M6 46c6 3 10-3 16 0s10-3 16 0 10-3 16 0v8H6z" fill="#3AA0D8"/>`,
storm:`<path d="M6 38c0-12 8-20 20-20 8 0 12 4 12 9 0 4-3 7-7 6-2-1-3-4-1-5-2-3-7-2-9 2-2 6 2 10 8 11H6z" fill="#2F8FCB"/><path d="M6 46c6 3 10-3 16 0s10-3 16 0 10-3 16 0v8H6z" fill="#8FD0F0"/><circle cx="50" cy="16" r="6" fill="#F2B84B"/>`,
landslide:`<path d="M4 50 24 18l12 18 8-10 16 24z" fill="#9A6B3F"/><path d="M14 52c4-6 8-6 12-12s8-4 12-8l10 20z" fill="#C79A66"/><rect x="40" y="40" width="10" height="8" rx="2" fill="#6B4423"/>`,
liquef:`<path d="M8 20h48v10H8z" fill="#8A8F94"/><path d="M8 30h22l4 6h22v-6" fill="#B7BCC0"/><path d="M6 44c6 3 10-3 16 0s10-3 16 0 10-3 16 0v10H6z" fill="#B58A5A"/><path d="M26 34l12 6" stroke="#6B4423" stroke-width="3"/>`,
fire:`<path d="M32 8c3 10 14 14 14 28a14 14 0 0 1-28 0c0-8 5-10 6-18 3 3 5 5 8-10z" fill="#E8602C"/><path d="M32 30c2 6 8 8 8 15a8 8 0 0 1-16 0c0-5 4-7 8-15z" fill="#F7C531"/>`};
const hazIcon = k => `<span class="hzic"><svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">${HAZ_ICON[k] || ""}</svg></span>`;
const HAZ_WHAT = {
tsunami:{t:"海の底で大きな地震が起きると、海底が上下に動き、その上にある海の水も、まとめて動きます。この動きが、大きな波になって広がるのが津波です。深い海では、飛行機と同じくらい速く進みます。海の水が引かずに、いきなり高い波が来ることもあります。何回も押し寄せ、後から来る津波のほうが高くなることもあります。",s:"気象庁「津波発生と伝播のしくみ」",u:"https://www.jma.go.jp/jma/kishou/know/jishin/tsunami/generation.html"},
flood:{t:"大雨で川の水が増え、堤防をこえたり、堤防がこわれたりして、まちに水が流れこむ水害です。専門用語では「外水氾濫」といいます。",s:"国土交通省 北海道開発局の資料",u:"https://www.hkd.mlit.go.jp/sp/kasen_keikaku/e1lg9o000000h7xn-att/e1lg9o000000h80v.pdf"},
naisui:{t:"市街地に降った雨が、下水道などで流す力を超えたり、川に排水できなくなったりして、水があふれる水害です。川の水があふれる「洪水（外水氾濫）」とは、別のものです。",s:"国土交通省「下水道による浸水対策」",u:"https://www.mlit.go.jp/mizukokudo/sewerage/crd_sewerage_tk_000117.html"},
storm:{t:"台風が近づいた時などに、海の水面が、いつもよりずっと高くなることです。気圧が低いと海面が持ち上がり、強い風が海の水を岸へ押すために起こります。",s:"気象庁「高潮」",u:"https://www.jma.go.jp/jma/kishou/know/expert/pdf/r3_text/r3_takashio.pdf"},
landslide:{t:"次の3つがあります。①がけくずれ：傾きが30度以上の、急な斜面がくずれる。②土石流：山や谷の土や石が、水と一緒に一気に流れてくる。③地すべり：地下水などの影響で、斜面が下へ動く。",s:"国土交通省 砂防部の資料",u:"https://www.mlit.go.jp/river/sabo/dosyahou_torikumi/130129/130129_sankoshiryo2.pdf"},
liquef:{t:"地震の強い揺れで、水をふくんだ砂の地面が、液体のようにやわらかくなることです。建物が傾いたり、しずんだりすることがあります。",how:["①地理院地図の「地形分類」で土地の成り立ちを見る。","②ネットで「（お住まいの市区町村、もしくは指定する市区町村）　液状化　リスク」と調べる。","どちらも目安です。"],s:"国土交通省「液状化現象について」",u:"https://www.mlit.go.jp/toshi/toshi_fr1_000010.html"},
fire:{t:"地震のあと、多くの場所で同時に火が出て、広い範囲に燃え広がる火災です。木造の家が集まっている所では、火を早く消せないと、まわりの家に次々と燃え移り、逃げおくれるおそれがあります。",how:["ネットで「（お住まいの市区町村、もしくは指定する市区町村）　大規模火災　リスク」と調べる。"],s:"内閣府の資料",u:"https://www.bousai.go.jp/jishin/pdf/daikibo.pdf"}};
const hazWhat = (k, n) => { const w = HAZ_WHAT[k]; return w ? `<details class="howto"><summary>${esc(n)}とは？</summary><p class="hzwhat">${esc(w.t)}</p>${w.how ? `<p class="hzhow"><b>調べ方</b><br>${w.how.map(esc).join("<br>")}</p>` : ""}<p class="tiny">出典：<a href="${w.u}" target="_blank" rel="noopener">${esc(w.s)}</a></p></details>` : ""; };
const RK_IC = {
bars:`<path d="M8 40h10v14H8zM27 28h10v26H27zM46 12h10v42H46z" fill="#fff"/>`,
pulse:`<path d="M6 34h14l6-16 10 30 7-20 4 6h11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
pin:`<path d="M32 6c-10 0-18 8-18 18 0 13 18 34 18 34s18-21 18-34c0-10-8-18-18-18z" fill="#fff"/><circle cx="32" cy="24" r="7" fill="#237A3C"/>`,
land:`<path d="M4 50 22 20l10 14 8-10 20 26z" fill="#fff"/>`};
const rkq = (ic, t) => `<div class="rkqh"><span class="rkic"><svg viewBox="0 0 64 64" width="26" height="26" aria-hidden="true">${RK_IC[ic]}</svg></span><b>${t}</b></div>`;
const seg3 = p => `<div class="rkseg">${[["yes","あり","sg-yes"],["no","なし","sg-no"],["","未確認","sg-unk"]].map(([v,l,c]) => `<label class="sg ${c}"><input type="radio" name="${p}" data-p="${p}" value="${v}" ${String(val(p) ?? "") === v ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>`;
const rkOpen = (u, t) => `<a class="btn ghost block rkopen" href="${u}" target="_blank" rel="noopener">${esc(t)}&nbsp;↗</a>`;
const SLEEP_ROOM = r => r.kind !== "path" && !["リビング","キッチン"].includes(roomBase(r));
function screenRisk(){
  if (!DZR){ S.ui.tab = "data"; return screenData(); }
  let h = pageHead("災害のリスクを知る", "場所ごとの災害リスクと、部屋ごとの安全を入力します。入力すると、そのリスクに必要な備えるコトが、反映されます。");
  h += sec("sec-maps", "地図で調べる", MAPS.map(m => `<div class="maplink" id="map-${m.k}"><b>${m.n}</b><span class="small">${m.d}</span>
    <a class="btn small" href="${m.u}" target="_blank" rel="noopener">${m.ul}</a>${chkb(`consultMap.${m.k}`, "見方が分からない")}</div>`).join(""));

  h += sec("sec-land", "場所ごとのリスク", allPlaces().map(p => `<div class="sub place" id="m-pl-${p.id}"><div class="row memrow"><button class="memhead" data-act="toggleMem" data-id="pl-${p.id}" aria-expanded="${(S.ui.shut || {})["pl-" + p.id] ? "false" : "true"}"><span class="arw">${(S.ui.shut || {})["pl-" + p.id] ? "▶" : "▼"}</span><b>${esc(p.label)}</b></button></div>
    ${(S.ui.shut || {})["pl-" + p.id] ? `<div class="sumplace"><dl>${placeRows(p).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>` : ""}
    <div class="stack membody" ${(S.ui.shut || {})["pl-" + p.id] ? "hidden" : ""}>
    <div class="rkcard rk1"><div class="rkh"><i>1</i><b>ハザードマップ</b><svg class="rkwarn" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true"><path d="M32 6 61 56H3z" fill="#D93025"/><rect x="29" y="22" width="6" height="18" rx="3" fill="#fff"/><circle cx="32" cy="47" r="3.5" fill="#fff"/></svg></div>
      <p class="rkq">この場所に危険があるか</p>
      ${HAZ.map(([k, n]) => `<div class="rkrow">${hazIcon(k)}<div class="rkbody"><b class="rkn">${n}</b>${seg3(`land.${p.id}.${k}`)}</div>${hazWhat(k, n)}</div>`).join("")}
      ${rkOpen(MAPS[0].u, MAPS[0].ul)}
      ${(() => { const ys = HAZ.filter(([k]) => landOf(p.id)[k] === "yes").map(([, n]) => n); return `<p class="why">避難場所は、備えるコトの「${p.id === "home" ? "家族で決めておくこと" : "職場や学校などで、避難する場所を決める"}」で入れます。${ys.length ? "「あり」にした「" + ys.join("・") + "」の分も、そこに出ます。" : "ここで「あり」を選んだ災害の分が、そこに出ます。"}</p>`; })()}
      <button class="btn ghost block" data-act="goto" data-tab="koto" data-anchor="kc-${p.id === "home" ? "kimeru" : "evacplace"}">この場所の避難場所を入力する（備えるコトへ）</button></div>
    <div class="rkcard rk2"><div class="rkh"><i>2</i><b>土地の成り立ち</b></div>
      ${rkq("land","国土地理院地図で見た、土地の成り立ち")}
      ${selv(`land.${p.id}.terrain`, landOf(p.id).terrain || "", TERRAIN)}
      ${terrainNote(landOf(p.id).terrain)}
      ${rkOpen(MAPS[1].u, MAPS[1].ul)}</div>
    <div class="rkcard rk3"><div class="rkh"><i>3</i><b>地震の揺れ</b></div>
      ${rkOpen("https://www.j-shis.bosai.go.jp/labs/map/", "J-SHIS MAPを開く")}
      ${rkq("bars","今後30年以内に、震度6弱以上の揺れにみまわれる確率")}
      <div class="probrow">${tx(`land.${p.id}.probNum`, "例：70", "text", 'inputmode="decimal"')}<span class="probu">%</span></div>
      <p class="rknote"><i>i</i><span>J-SHIS MAPに出た数字を、そのまま入れてください（分からなければ空のままでよい）。</span></p>
      <details class="howto"><summary>見方を見る</summary><ol><li>J-SHIS MAPを開く。</li><li>上のタブの「確率論的地震動予測地図」を押す。</li><li>地図を拡大して、自分の場所をダブルクリック（スマホはダブルタップ）する。</li><li>「今後30年間の超過確率」と「想定される震度」が出る。地図の色は、下の凡例で読める。</li></ol><p class="src">出典：J-SHIS 使い方</p></details>
      ${rkq("pulse","想定される最大の震度")}
      ${selv(`land.${p.id}.shindo`, landOf(p.id).shindo || "", SHINDO)}
      <details class="howto"><summary>見方を見る</summary><ol><li>左の「震源断層」の欄で、「主要活断層帯」にチェックを入れる。</li><li>地図の近くの断層帯を押す。</li><li>上のタブの「想定地震地図」を押す。</li><li>その断層が動いた時の震度の地図が出る。自分の場所の色を凡例で読む。</li></ol><p class="src">出典：J-SHIS 使い方</p></details>
      ${rkq("pin","南海トラフ地震での想定震度")}
      ${selv(`land.${p.id}.nankai`, landOf(p.id).nankai || "", SHINDO)}
      <details class="howto"><summary>見方を見る</summary><ol><li>左の欄で、海溝型地震（主要海溝型地震）の震源断層にチェックを入れる。</li><li>地図に出る、黄色い震源断層を押す。</li><li>上のタブの「条件付超過確率」（英語の画面では CPE）を押す。</li><li>選ぶ欄で「想定震度」を選ぶ。</li></ol><p class="src">出典：J-SHIS 使い方</p></details>
      </div>
    <button class="btn ghost block closeb" data-act="closeBlock" data-id="pl-${p.id}" data-card="m-pl-${p.id}">▲ 閉じる</button></div></div>`).join(""),
    "災害から命を守るには、身のまわりでどんな災害リスクがあるかを、事前に確認して備えることが大切。ハザードマップ・国土地理院地図・J-SHIS MAPで確認した結果を選びます。",
    allPlaces().map(p => { const rows = placeRows(p);
      return `<div class="sumplace"><b>${esc(p.label)}</b><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>`; }).join(""));

  /* 部屋 */
  h += sec("sec-rooms", "部屋ごとの安全", `
    <div class="plainnote"><p><b>部屋ごとに地震の時の危険を確認します。</b></p>
      <ol class="howlist"><li>部屋を見て、レッドゾーン（落ちてくる・倒れてくる・移動してくる・飛んでくる）に、当てはまるものを選びます。</li>
      <li>選んだものは、何の物かを選びます。</li>
      <li>最後に、セーフティーゾーンが多いか、少ないかを選びます。</li></ol>
      <p>廊下・玄関・土間は、最後に、地震の時に通れそうかを選びます。</p>
      <p>選んだ物は、備えるコトに、「リビングの本棚が倒れる危険に備える」のように入ります。</p></div>
    <div class="zone zone-red"><b>レッドゾーン</b>：地震の時に、物が落ちてくる・倒れてくる・移動してくる・飛んでくる場所。</div>
    <div class="zone zone-safe"><b>セーフティーゾーン</b>：そのどれもない場所。</div>
    <div class="note-warn">※ 建物そのものが危険な場合は、部屋の中の対策だけでは足りないことがあります。耐震性能の欄も確認してください。</div>
    ${S.rooms.map((r, i) => { const hasRed = r.red.filter(x => x !== "none").length; const shR = (S.ui.shut || {})[r.id]; return `<div class="room" id="m-${r.id}">
      <div class="row memrow"><button class="memhead" data-act="toggleMem" data-id="${r.id}" aria-expanded="${shR ? "false" : "true"}"><span class="arw">${shR ? "▶" : "▼"}</span><b data-roomnameof="${i}">${esc(roomTitle(r))}</b></button><span class="grow"></span><button class="linkbtn bad" data-act="delRoom" data-i="${i}">削除</button></div>
      ${shR ? `<div class="sumplace"><dl>${roomRows(r).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>` : ""}
      <div class="stack membody" ${shR ? "hidden" : ""}>
      <div class="room-h">${tx(`rooms.${i}.name`, "部屋の名前")}</div>
      ${field("レッドゾーン（当てはまるものを選ぶ）", `<div class="redlist">${RED.map(([k, l]) => { const on = r.red.includes(k); return `<label class="opt blk"><input type="checkbox" data-set="rooms.${i}.red" data-val="${k}" ${on ? "checked" : ""}><span>${redOpt(k, l, r)}</span></label>` + (on && k !== "none" ? `<div class="sub"><b class="sub-h">${RED_L[k]}物は何ですか</b>
             ${sets(`rooms.${i}.things.${k}`, thingsOf(r, k))}
             ${field("その他（書いてもよい）", tx(`rooms.${i}.other.${k}`, "例：大きな置き時計"))}</div>` : ""); }).join("")}</div>`)}
           ${r.kind === "path"
             ? field("地震の時に、通れそうですか", radsel(`rooms.${i}.pass`, [["yes","通れそう"],["no","通れなくなりそう"],["unk","分からない"]])) + '<p class="tiny muted">' + esc(roomTitle(r)) + 'は、地震の後に、外へ逃げる通り道です。選んだ物を見て、判断します。</p>'
             : field("セーフティーゾーンは", radsel(`rooms.${i}.safe`, [["many","多い"],["few","少ない"],["unk","分からない"]])) + field("出入り口は、地震で、ふさがれそうですか", radsel(`rooms.${i}.exit`, [["yes","ふさがれそう"],["no","ふさがれなさそう"],["unk","分からない"]]))
               + (SLEEP_ROOM(r) ? field("普段寝ている場所は、レッドゾーンになっていませんか", radsel(`rooms.${i}.sleep`, [["yes","なっている"],["no","なっていない"],["unk","分からない"]])) : "")}
      <p class="tiny muted">選んだ物は、備えるコトに「リビングの本棚が倒れる危険に備える」のように入ります。</p>
    <button class="btn ghost block closeb" data-act="closeBlock" data-id="${r.id}" data-card="m-${r.id}">▲ 閉じる</button></div></div>`; }).join("")}
    <div class="stack"><span class="lbl">部屋を追加する</span><div class="opts">${ROOM_PRESETS.map(([n, k]) => `<button class="btn ghost small" data-act="addRoom" data-name="${n}" data-kind="${k}">＋ ${n}</button>`).join("")}<button class="btn ghost small" data-act="addRoom" data-name="" data-kind="room">＋ その他</button></div></div>`, "", S.rooms.length ? S.rooms.map(r => { const reds = r.red.filter(x => x !== "none").map(k => RED_L[k]).join("、");
      const rows = r.kind === "path" ? [["レッドゾーン", r.red.includes("none") && !reds ? "なし" : (reds || "未確認")], ["地震の時に通れるか", r.pass === "yes" ? "通れそう" : r.pass === "no" ? "通れなくなりそう" : r.pass === "unk" ? "分からない" : "未確認"]]
        : [["レッドゾーン", r.red.includes("none") && !reds ? "なし" : (reds || "未確認")], ["セーフティーゾーン", r.safe === "many" ? "多い" : r.safe === "few" ? "少ない" : r.safe === "unk" ? "分からない" : "未確認"], ["出入り口", r.exit === "yes" ? "ふさがれそう" : r.exit === "no" ? "ふさがれなさそう" : r.exit === "unk" ? "分からない" : "未確認"]];
      return `<div class="sumplace"><b>${esc(roomTitle(r))}</b><dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>`; }).join("") : "（部屋は、まだ入れていません）");
  return h;
}


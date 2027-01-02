/* ===== 災害のリスクを、順番に入れる ===== */
const ROOM_ORDER = ["寝室","リビング","キッチン","子ども部屋","個室"];
const roomSortKey = r => r.kind === "path" ? 100 + ["廊下","玄関","土間"].indexOf(roomBase(r)) : (ROOM_ORDER.indexOf(roomBase(r)) < 0 ? 50 : ROOM_ORDER.indexOf(roomBase(r)));
const roomsSorted = () => S.rooms.slice().sort((a, b) => roomSortKey(a) - roomSortKey(b));
const roomDone = r => r.kind === "path" ? !!(r.red.length && r.pass) : !!(r.red.length && r.safe && r.exit && (!SLEEP_ROOM(r) || r.sleep));
const reds = r => r.red.filter(x => x !== "none");
const rzRoomSteps = r => (roomOwn(r) ? ["name"] : []).concat(["red"], reds(r).length ? ["things"] : []).concat(r.kind === "path" ? ["pass"] : ["exit", "safe"]).concat(SLEEP_ROOM(r) ? ["sleep"] : []);
const RZR_T = {name:"部屋の名前", red:"レッドゾーンは、ありますか", things:"当てはまる物を選んでください", exit:"出入り口は、地震で、ふさがれそうですか", safe:"セーフティーゾーンは、多いですか", sleep:"寝ている場所は、レッドゾーンになっていませんか", pass:"地震の時に、通れそうですか"};
function rzRoomBody(r, k){
  const i = S.rooms.indexOf(r);
  if (k === "name") return field("部屋の名前", tx(`rooms.${i}.name`, "例：書斎"));
  if (k === "red") return `<p class="redlead">レッドゾーンは、地震の時に、物が落ちてきたり、倒れてきたりする、危ない場所です。${r.kind === "path" ? "この場所" : "この部屋"}に当てはまるものを、全部選んでください。</p><div class="redlist">${RED.map(([v, l]) => `<label class="opt blk"><input type="checkbox" data-set="rooms.${i}.red" data-val="${v}" ${r.red.includes(v) ? "checked" : ""}><span>${redOpt(v, l, r)}</span></label>`).join("")}</div>`;
  if (k === "things") return reds(r).map(v => `<div class="sub"><b class="sub-h">${RED_L[v]}物</b>${sets(`rooms.${i}.things.${v}`, thingsOf(r, v))}${field("その他（書いてもよい）", tx(`rooms.${i}.other.${v}`, "例：大きな置き時計"))}</div>`).join("") + `<p class="tiny muted">選んだ物は、備えるコトに「${esc(roomTitle(r))}の${r.kind === "path" ? "げた箱" : "本棚"}が倒れる危険に備える」のように入ります。</p>`;
  if (k === "exit") return field("出入り口は、地震で、ふさがれそうですか", radsel(`rooms.${i}.exit`, [["yes","ふさがれそう"],["no","ふさがれなさそう"],["unk","分からない"]])) + `<p class="small muted">倒れた家具や落ちた物で、ドアが開かなくなったり、通れなくなったりしないかを見ます。</p>`;
  if (k === "safe") return `<p class="redlead">セーフティーゾーンは、何も落ちてこない、倒れてこない、移動してこない、飛んでこない場所です。</p>` + field("セーフティーゾーンは、多いですか", radsel(`rooms.${i}.safe`, [["many","多い"],["few","少ない"],["unk","分からない"]]));
  if (k === "sleep") return field("普段寝ている場所は、レッドゾーンになっていませんか", radsel(`rooms.${i}.sleep`, [["yes","なっている"],["no","なっていない"],["unk","分からない"]])) + `<p class="small muted">寝ている時は、すぐに動けません。頭の近くに、落ちてくる・倒れてくる物がないかを見ます。</p>`;
  if (k === "pass") return field("地震の時に、通れそうですか", radsel(`rooms.${i}.pass`, [["yes","通れそう"],["no","通れなくなりそう"],["unk","分からない"]])) + `<p class="small muted">${esc(roomTitle(r))}は、地震の後に外へ逃げる通り道です。物が置いてあって、通りにくくならないかを見ます。</p>`;
  return "";
}
const placeOf = id => allPlaces().find(p => p.id === id);
const placeDone = p => { const l = landOf(p.id); return HAZ.some(([k]) => l[k]); };
const staffDone = p => { const l = landOf(p.id); return !!(l.terrain || l.shindo || l.nankai || l.probNum || l.prob); };
const rzPlaceSteps = p => (S.ui.rz || {}).staff ? ["terrain", "shindo", "nankai", "prob"] : ["hz"];
const RZP_T = {hz:"ハザードマップで色がついていた災害は？", ...Object.fromEntries(HAZ.map(([k, n]) => ["h:" + k, n + "の危険は、ありますか"])), name:"場所の名前", haz:"ハザードマップで危険はありますか", terrain:"土地の成り立ち", shindo:"想定される最大の震度", nankai:"南海トラフ地震での想定震度", prob:"30年以内に、震度6弱以上の揺れにみまわれる確率"};
function rzPlaceBody(p, k){
  if (k === "name"){ const i = S.places.findIndex(x => x.id === p.id); return field("名前", tx(`places.${i}.label`, p.kind === "work" ? "例：夫の職場" : p.kind === "school" ? "例：長女の学校" : p.kind === "nursery" ? "例：次女の保育園" : "例：祖父母の家")) + field("だれの場所ですか", selv(`places.${i}.who`, S.places[i].who || "", S.family.map(m => [m.id, wzLabel(m)]).concat([["", "家族みんな"]]))); }
  const how = (site, what) => `<ol class="rzhow"><li>下のボタンで「${site}」を開く</li><li>この場所の住所を入れて、地図を出す</li><li>${what}</li></ol>`;
  if (k === "hz"){
    const l = landOf(p.id), all = v => HAZ.every(([hk]) => l[hk] === v);
    return `<div class="rzlite">` + how("重ねるハザードマップ", "色がついていた災害を、下で全部タップする")
      + `<a class="btn ghost block rkopen" href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener">ハザードマップポータルサイトを開く&nbsp;↗</a>`
      + `<div class="rzchips">${HAZ.map(([hk, n]) => `<button type="button" class="${l[hk] === "yes" ? "sel" : ""}" data-act="rzHz" data-k="${hk}">${l[hk] === "yes" ? "✓ " : ""}${n}</button>`).join("")}</div>`
      + `<div class="rzbig two"><button type="button" class="${all("no") ? "sel" : ""}" data-act="rzHzAll" data-v="no">${all("no") ? "✓ " : ""}どれもなし</button><button type="button" class="${all("unk") ? "sel" : ""}" data-act="rzHzAll" data-v="unk">${all("unk") ? "✓ " : ""}分からない</button></div>`
      + chkb(`consultMap.${MAPS[0].k}`, "地図の見方が分からない") + `</div>`;
  }
  if (k.startsWith("h:")){
    const hk = k.slice(2), hi = HAZ.findIndex(h => h[0] === hk), cur = landOf(p.id)[hk] || "";
    const parts0 = partsOf("sec-land", "#m-pl-" + p.id + " .membody", [[".rk1", "haz"]], ["pl-" + p.id], screenRisk);
    const tp0 = document.createElement("template"); tp0.innerHTML = parts0.haz || "";
    const row = tp0.content.querySelectorAll(".rkrow")[hi], ic = row && row.querySelector(".hzic"), dt = row && row.querySelector("details.howto"), op = tp0.content.querySelector(".rkopen");
    return `<div class="rzlite">` + (hi === 0 ? how("重ねるハザードマップ", "「" + HAZ[hi][1] + "」の色がついていれば「あり」") : `<p class="wzhint">開いた地図で「${HAZ[hi][1]}」を選んで見てください。色がついていれば「あり」です。</p>`)
      + (op ? op.outerHTML : "") + (ic ? `<div class="rzic">${ic.outerHTML}</div>` : "")
      + `<div class="rzbig">${[["yes", "あり"], ["no", "なし"], ["unk", "分からない"]].map(([v, l]) => `<button type="button" class="${cur === v ? "sel" : ""}" data-act="rzHaz" data-k="${hk}" data-v="${v}">${cur === v ? "✓ " : ""}${l}</button>`).join("")}</div>`
      + (dt ? dt.outerHTML : "") + (hi === 0 ? chkb(`consultMap.${MAPS[0].k}`, "地図の見方が分からない") : "") + `</div>`;
  }
  const parts = partsOf("sec-land", "#m-pl-" + p.id + " .membody", [[".rk1", "haz"], [".rk2", "terrain"], [".rk3", "quake"]], ["pl-" + p.id], screenRisk);
  const tp = document.createElement("template");
  if (k === "haz" || k === "terrain"){ tp.innerHTML = parts[k] || ""; tp.content.querySelectorAll(".rkh, [data-act=goto]").forEach(x => x.remove()); { const op = tp.content.querySelector(".rkopen"), cd = tp.content.firstElementChild; if (op && cd) cd.prepend(op); if (cd){ cd.classList.remove("rkcard"); cd.classList.add("stack"); } } return `<div class="rzlite">` + how("国土地理院地図", "「地形分類」を出して、その場所の色の説明を見て、下で選ぶ") + tp.innerHTML + chkb(`consultMap.${MAPS[k === "haz" ? 0 : 1].k}`, "地図の見方が分からない") + `</div>`; }
  tp.innerHTML = parts.quake || ""; const card = tp.content.querySelector(".rk3"); if (!card) return "";
  const segs = [[]], head = []; let started = false;
  [...card.children].forEach(c => { if (c.classList.contains("rkh")) return; if (c.classList.contains("rkqh")){ if (started) segs.push([]); started = true; } if (!started) head.push(c.outerHTML); else segs[segs.length - 1].push(c.outerHTML); });
  const idx = {prob:0, shindo:1, nankai:2}[k];
  return `<div class="rzlite">` + how("J-SHIS MAP", {prob:"「30年以内に震度6弱以上の確率」の色を見て、下で選ぶ", shindo:"「想定される最大の震度」の色を見て、下で選ぶ", nankai:"「南海トラフ地震」の想定震度の色を見て、下で選ぶ"}[k]) + head.join("") + (segs[idx] || []).join("") + chkb(`consultMap.${MAPS[2].k}`, "地図の見方が分からない") + `</div>`;
}
function rzShell(){
  const z = S.ui.rz; if (!z.mode) z.mode = "place";
  /* 自分で書いた名前が、ほかの部屋と同じなら、書き終わった時に数字をつけて見分けられるようにする */
  if (!(z.who && z.k === "name")) S.rooms.forEach((r, i) => { if ((r.name || "").trim() && S.rooms.slice(0, i).some(x => roomTitle(x) === roomTitle(r))) r.name = roomUniq(roomTitle(r), r); });
  if (!z.mode) return listShell("災害のリスクをくわしく入れる", "どちらから入れても大丈夫です。部屋は、家の中を見るだけで答えられます。", `<div class="wzp"><div class="wzph"><b>① 部屋ごとの安全<small class="dzprog">入力済み ${S.rooms.filter(roomDone).length}／${S.rooms.length}部屋</small></b><button type="button" class="wzb" data-act="rzMode" data-v="room">入れる</button></div></div><div class="wzp"><div class="wzph"><b>② 場所ごとのリスク<small class="dzprog">入力済み ${allPlaces().filter(placeDone).length}／${allPlaces().length}か所</small></b><button type="button" class="wzb" data-act="rzMode" data-v="place">入れる</button></div></div>`, "", "");
  if (z.mode === "room" && !z.who){
    return listShell("家の中の安全（部屋ごと）", "入れる部屋を選んでください。寝ている時間が長い、寝室から始めるのがおすすめです。", (S.rooms.length ? roomsSorted().map(r => `<div class="wzp${roomDone(r) ? " on" : ""}"><div class="wzph"><b>${esc(roomTitle(r))}<small class="dzprog">${roomDone(r) ? "入力済み" : "まだ"}${delBtn(r.id, "rzDelRoom")}</small></b><button type="button" class="wzb${roomDone(r) ? " sel" : ""}" data-act="rzWho" data-id="${r.id}">${roomDone(r) ? "✓ 見直す" : "入れる"}</button></div>${delRow(r.id, "rzDelRoom")}</div>`).join("") : `<p class="small">まだ部屋が入っていません。下から足してください。</p>`)
      + `<span class="lbl">部屋を足す</span><div class="opts">${ROOM_PRESETS.slice().sort((a, b) => roomSortKey({name:a[0], kind:a[1]}) - roomSortKey({name:b[0], kind:b[1]})).map(([n, k]) => `<button class="btn ghost small" data-act="rzAddRoom" data-name="${n}" data-kind="${k}">＋ ${n}</button>`).join("")}<button class="btn ghost small" data-act="rzAddRoom" data-name="" data-kind="room">＋ その他</button></div>`, "", "");
  }
  if (z.mode === "place" && !z.who){
    const kindL = plKindL;
    const rows = allPlaces().map(p => { const pl = S.places.find(x => x.id === p.id);
      return `<div class="wzp${placeDone(p) ? " on" : ""}" data-pl="${p.id}"><div class="wzph"><b>${p.id === "home" ? "自宅" : esc(plTitle(pl))}</b></div>
        <div class="rz2"><button type="button" class="wzb${placeDone(p) ? " sel" : ""}" data-act="rzWho" data-id="${p.id}">${placeDone(p) ? "✓ " : ""}ハザードマップ<small>${placeDone(p) ? "入力済み" : "未入力"}</small></button><button type="button" class="wzb${staffDone(p) ? " sel" : ""}" data-act="rzStaff" data-id="${p.id}">${staffDone(p) ? "✓ " : ""}揺れやすさ<small>${staffDone(p) ? "入力済み" : "未入力"}</small></button></div></div>`; }).join("");
    z.staff = false;
    if (z.add) return listShell("場所を追加する", "登録したら、その場所のハザードマップを入れられます。", plForm(), "", "");
    return listShell("場所ごとのリスク", "最初の質問で登録した場所が並んでいます。場所ごとに「ハザードマップ」を入れてください。「揺れやすさ」（土地の成り立ち・震度など）は、分かる範囲でかまいません。分からなければ、相談や訪問の時に、防災Sowingのスタッフが調べて入れます。", rows
      + `<button class="btn block big" data-act="rzStartPlaces">全部の場所のハザードマップを順番に入れる（${allPlaces().length}か所）</button><p class="tiny muted">場所を増やしたり消したりする時は、「わが家のデータ」の「最初の質問に、もう一度答える」を押してください。</p>`, "", "");
  }
  if (z.mode === "room"){ const r = S.rooms.find(x => x.id === z.who); if (!r){ z.who = ""; return rzShell(); } const st = rzRoomSteps(r); let j = st.indexOf(z.k); if (j < 0){ j = 0; z.k = st[0]; } return stepShell(roomTitle(r), RZR_T[z.k], rzRoomBody(r, z.k) + askBox([r.id + ":" + z.k]), j, st.length); }
  const p = placeOf(z.who); if (!p){ z.who = ""; return rzShell(); } const st = rzPlaceSteps(p); let j = st.indexOf(z.k); if (j < 0){ j = 0; z.k = st[0]; } return stepShell(p.label + (z.staff ? "：揺れやすさ" : ""), RZP_T[z.k], (z.staff && j === 0 ? `<p class="small muted">分かる範囲で入れてください。分からなければ、飛ばしてかまいません。相談や訪問の時に、防災Sowingのスタッフが調べて入れることもできます。</p>` : "") + rzPlaceBody(p, z.k) + askBox((z.staff ? [] : [p.id + ":hz"]).concat(MAPS.map(m => "map:" + m.k))), j, st.length, true);
}
/* 災害のリスクのページ：見るだけ */
function riskView(){
  let h = pageHead("災害のリスクを知る", "自宅や普段よく過ごす場所ごとに、災害のリスクを入れて、確かめます。");
  S.ui.shut = S.ui.shut || {}; if (!S.ui.rShut1){ S.ui.rShut1 = true; S.ui.shut["ssec-dplaces"] = true; }
  h += `<p class="small" style="margin:0 4px">名前の横の「入力する」を押して、1つずつ入れます。名前を押すと、入れた結果が見られます。</p>`;
  if (0) h += sec("sec-maps", "地図で調べる", MAPS.map(m => `<div class="maplink" id="map-${m.k}"><b>${m.n}</b><span class="small">${m.d}</span><a class="btn small" href="${m.u}" target="_blank" rel="noopener">${m.ul}</a></div>`).join(""));
  const card = (id, title, sub, rows) => { const open = (S.ui.fvOpen || {})[id]; return `<div class="fvcard" id="m-${id}"><button type="button" class="fvhead" data-act="fvToggle" data-id="${id}" aria-expanded="${!!open}"><span class="arw">${open ? "▼" : "▶"}</span><b>${esc(title)}</b><small>${esc(sub)}</small></button>${open ? `<div class="fvbody"><div class="fvsec" style="border-top:0">${dlRows(rows.map(([a, b]) => [a, /未確認|未入力/.test(b) ? "未入力" : b]))}</div></div>` : ""}</div>`; };
  h += sec("sec-dplaces", "場所ごとのリスク", `<div class="stack">${allPlaces().map(p => card("pl-" + p.id, p.id === "home" ? "自宅" : p.label, HAZ.some(([k]) => landOf(p.id)[k] === "unk") ? "分からない" : placeDone(p) ? "入力済み" : "まだ", placeRows(p))).join("")}</div><button class="btn ghost block" data-act="inGo" data-go="rzAddPl">＋ 場所を追加する</button>`);
  return addIn(h);
}
const DZ_T = {"gt:tel":"電話番号","gt:addr":"住所と、寝ている部屋","gt:em":"緊急連絡先","gf:eat":"食べるもの","gf:kcal":"1日に必要なカロリー","gm:book":"お薬手帳","gm:cond":"持病","gm:tool":"普段から使っている物","gr:hist":"既往歴（過去にかかった病気）","gr:surg":"手術歴（過去に受けた手術）","gb:name":"呼び名","gb:birth":"年代","gb:sex":"性別",gp:"妊娠",gt:"連絡先（電話・住所・緊急連絡先）",gf:"食べるもの・カロリー",gm:"持病・薬",gr:"既往歴・手術歴",ga:"アレルギー",gc:"必要な配慮",gh:"必要な医療ケア",gw:"手帳・受給者証・介護保険",gd:"日常生活の動作",gn:"特徴・接し方",gk:"かかわる人・機関"};
const DZ_SPL = {gt:["tel","addr","em"], gf:["eat","kcal"], gm:["book","cond","tool"], gr:["hist","surg"]};
const dzSteps = m => ["gb:name","gb:birth","gb:sex"].concat(["gp","gt","gf","gm","gr","ga","gh","gw","gd","gn","gk"].filter(k => gv(m, k)).flatMap(k => DZ_SPL[k] ? DZ_SPL[k].map(x => k + ":" + x) : [k]).flatMap(k => k === "gm:cond" && ynOf(m, "cond") === "yes" ? [k, "gm:meds"] : [k]));
const dzTitle = (m, k) => k === "gm:meds" ? "飲んでいる薬" : (DZ_T[k] || "");
function dzBody(m, key){
  const k = key.split(":")[0], sh = S.ui.shut = S.ui.shut || {}, keep = {a:sh[m.id], b:sh[k + m.id], c:sh["ssec-family"]};
  sh[m.id] = false; sh[k + m.id] = false; delete sh["ssec-family"];
  let html = ""; DZR = true; try{ html = screenData(); }catch(e){} DZR = false;
  sh[m.id] = keep.a; sh[k + m.id] = keep.b; if (keep.c !== undefined) sh["ssec-family"] = keep.c;
  const tp = document.createElement("template"); tp.innerHTML = html;
  const g = tp.content.getElementById("g-" + k + m.id); if (!g) return "";
  const st = g.querySelector(":scope > .stack"); if (!st) return "";
  st.querySelectorAll(":scope > .closeb, :scope > .fgrp").forEach(x => x.remove());
  if (k === "gb"){
    const fs = [...st.querySelectorAll(":scope > .field")], part = key.split(":")[1];
    const pick = part === "name" ? fs.slice(0, 1) : part === "birth" ? fs.slice(m.birth || m.bdraw ? 1 : 3, 4) /* 前に入れた生年月日がある人だけ、直す・消す欄も出す */ : fs.slice(4);
    return pick.map(x => x.outerHTML).join("");
  }
  const part = key.split(":")[1];
  if (DZ_SPL[k] && part){
    const kids = [...st.children], fs = kids.filter(x => x.classList.contains("field")), oh = a => a.map(x => x.outerHTML).join("");
    if (k === "gt") return part === "tel" ? oh(fs.slice(0, 1)) : part === "addr" ? oh(fs.slice(1, 2)) : oh(fs.slice(2));
    if (k === "gf") return part === "eat" ? oh(fs.slice(0, 1)) : oh(fs.slice(1));
    if (k === "gm"){ const f = fs[0], subs = kids.filter(x => x.classList.contains("cond"));
      if (part === "book") return oh([f]);
      const tl = kids.find(x => x.hasAttribute("data-tools")); if (part === "tool"){ tl.querySelector(".lbl").remove(); return oh([tl]); }
      const isMed = x => x.classList.contains("medrow") || x.matches("[data-act=addMed]") || (x.tagName === "SPAN" && /この持病の薬/.test(x.textContent));
      if (part === "cond") return kids.filter(x => x !== f && x !== tl).map(x => { if (!subs.includes(x)) return x.outerHTML; const c = x.cloneNode(true); [...c.children].filter(isMed).forEach(y => y.remove()); return c.outerHTML; }).join("");
      if (part === "meds") return `<p class="wzhint">持病ごとに、薬の名前・量・飲む時間を入れます。お薬手帳を見ながら入れると、かんたんです。</p>` + subs.map((x, j) => { const cd = (m.conds || [])[j] || {}, nm = (cd.n || "").trim() || ("持病" + (j + 1)); return `<div class="sub cond"><b class="item-t">${esc(nm)}の薬</b>` + oh([...x.children].filter(y => y.classList.contains("medrow") || y.matches("[data-act=addMed]"))) + `</div>`; }).join("");
      return ""; }
    if (k === "gr"){ const i = kids.findIndex(x => x.tagName === "SPAN" && /手術/.test(x.textContent)); if (i < 0) return st.innerHTML; const head = kids[0] && kids[0].classList.contains("shown") ? [kids[0]] : []; return part === "hist" ? oh(kids.slice(0, i)) : oh(head.concat(kids.slice(i))); }
  }
  return st.innerHTML;
}
function dzShell(){
  const z = S.ui.dz, m = S.family.find(x => x.id === z.who);
  if (!m){
    const body = `<section class="card stack"><h2 class="wzq">家族の情報をくわしく入れる</h2>
      <p class="wzhint">入れる人を選んでください。1人ずつ、質問に順番に答えていきます。分からない所は、「あとで入れる」で飛ばせます。</p>
      <div class="wzppl">${S.family.map((m, i) => { const g = gStat(m); return `<div class="wzp${g.n === g.t ? " on" : ""}"><div class="wzph"><b>${esc(wzLabel(m))}<small class="dzprog">入力済み ${g.n}／${g.t}${delBtn(m.id, "dzDel")}</small></b><button type="button" class="wzb${g.n === g.t ? " sel" : ""}" data-act="dzWho" data-id="${m.id}">${g.n === g.t ? "✓ 見直す" : g.n ? "続きを入れる" : "入れる"}</button></div>${delRow(m.id, "dzDel")}</div>`; }).join("")}</div>
      <button class="btn ghost block" data-act="dzAdd">＋ 家族を追加する</button>
    </section>`;
    return `<div class="wz"><div class="wrap"><div class="wzlogo"><img src="${IMG.widet}" alt="特定非営利活動法人 防災Sowing"></div><main class="stack">${body}</main></div>
      <nav class="wznav" aria-label="閉じる"><div class="wznav-in"><div class="row2 one"><button class="btn" data-act="dzClose">閉じる</button></div></div></nav></div>`;
  }
  const steps = dzSteps(m); let j = steps.indexOf(z.k); if (j < 0){ j = 0; z.k = steps[0]; }
  const last = j === steps.length - 1;
  return `<div class="wz"><div class="wrap">
    <div class="wzstep"><b>${esc(wzLabel(m))}さん　${j + 1}／${steps.length}</b><div class="wzdots">${steps.map((_, n) => `<i class="${n <= j ? "on" : ""}"></i>`).join("")}</div></div>
    <main class="stack"><section class="card stack dzcard"><h2 class="wzq">${esc(dzTitle(m, z.k))}</h2>${dzBody(m, z.k)}</section></main>
  </div>
  <nav class="wznav" aria-label="進む・戻る"><div class="wznav-in">
    <div class="row2"><button class="btn ghost" data-act="dzBack">${j ? "戻る" : "一覧へ"}</button><button class="btn" data-act="dzNext">${last ? "この人を終える" : "次へ"}</button></div>
    <div class="dzlinks"><button class="linkbtn" data-act="dzNext" data-skip="1">あとで入れる</button><button class="linkbtn" data-act="dzList">閉じる（一覧へ）</button></div>
  </div></nav></div>`;
}
const wzGo = n => { S.ui.wiz = n; S.ui.wzPop = null; save(); render(false); window.scrollTo(0, 0); };
const wzFinish = () => { S.ui.wiz = null; S.ui.wzFix = false; S.ui.wizDone = true; S.ui.wizJust = true; if (!S.sowDone) S.ui.wzRes = true; S.ui.tab = "home"; S.ui.qopen = true; save(); render(false); window.scrollTo(0, 0); };
/* 種をまく、数秒のアニメーション */
/* 種を植える動き。利用者のGIFの土の絵から、土の動く絵（public/sow/tane.webp、6秒、1回だけ動く）と、防災Sowingのロゴから取り出した手の絵 te.webp（左手。右手は、左右反対にして使う）を作った。
   手は、腕ごと動かす（05-questions.css の sw6-）。両手が、土にのせた種（t0、t1＝手の上にある間のふちの線）を持って、画面の下から入る→ゆっくり一度で置く（押さえたり、はねたりしない）→手を添えたまま少し止まる→両手が土から離れ、手の形がはっきり見えてから、手だけがふわっと消える（土と種は残る）→うしろの景色が変わり、最後の絵（.sw4-end＝ホームの1番目の絵）になる。手のひらと手首は、ロゴで文字やハートにかくれている所を、見えている線につないで足した。のせた土は、ホームの1番目の絵の、山のてっぺんと同じ形（置いたらそのまま絵になる）。親指と手の付け根は、土の前（f0・f1）。まわりの土は、最初から、ホームの1番目の絵と同じ形（ひとりでに変えない）。影は、手とは別の絵（ka・s0）。土に落ちる影は、土の動く絵に入れてある。種は手と一緒に動き、手が離れる時には、もう最後の場所にある（ひとりでに動かさない、土をかぶせない）。手の絵は、入れかえず、薄く重ねない（つながって見えなくなる）。芽は出さない。
   土の絵は大きいので本体には入れず、開いたあとで裏で読んでおく。土と種は、ホームの1番目の種の絵（SEED_ART[0]）と同じ物を使う。少し止まったあと、全体がその絵に変わり、最後のコマはその絵と同じになる（その絵を変えたら、土の絵も作り直す）。まだ読めていない時は、動きを出さずに結果を出す */
const SOW_MV = (window.OTAMESHI || window.KPAGE ? "../" : "") + "{{sow}}"; let sowMv = null;
function sowLoad(){ if (!sowMv) sowMv = fetch(SOW_MV).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => URL.createObjectURL(b)).catch(() => { sowMv = null; return ""; }); return sowMv; }
const SOW_HAND = {p0:"{{img:sow/te.webp}}", q0:"{{img:sow/ka.webp}}", s0:"{{img:sow/s0.webp}}", t0:"{{img:sow/t0.webp}}", t1:"{{img:sow/t1.webp}}"}; SOW_HAND.p1 = SOW_HAND.f0 = SOW_HAND.f1 = SOW_HAND.p0; SOW_HAND.q1 = SOW_HAND.q0; const SOW_ORDER = ["p0", "p1", "q0", "q1", "s0", "t0", "t1", "f0", "f1"];   // この順に重ねる
function sowSvg(){ return `<div class="sow sow4" aria-hidden="true"><div class="sw4-cam">${SOW_ORDER.map(k => `<img class="sw6 sw6-${k}" src="data:image/webp;base64,${SOW_HAND[k]}" alt="" draggable="false">`).join("")}</div><img class="sw4-end" src="${SEED_ART[0]}" alt="" draggable="false"></div>`; }
/* 種をまく間は、絵を画面のまん中に置く（2027-01-02、本人「防災の種を蒔くときは画面の中央がいい」）。窓のまん中までの差を --sy に入れ、終わったら 05-questions.css の sowup で上へ動かす */
function sowMid(){ const p = document.querySelector(".sowpop"), i = p && p.querySelector(".sowimg"); if (i) i.style.setProperty("--sy", Math.round(p.offsetHeight / 2 - i.offsetTop - i.offsetHeight / 2) + "px"); }
window.addEventListener("resize", sowMid);
function sowStart(){
  if (S.sowDone) return;
  if (!document.getElementById("splash")) sowLoad();
  const p = document.querySelector(".sowpop:not(.go)"); if (!p || p.dataset.wait) return; p.dataset.wait = "1"; sowMid();
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches, late = ms => new Promise(r => setTimeout(() => r(""), ms));
  const go = () => {
    if (document.getElementById("splash")) return setTimeout(go, 200);
    Promise.race([still ? "" : sowLoad(), late(2500)]).then(u => {
      if (!u){ p.classList.add("nomv", "go"); return; }
      const im = new Image(); im.alt = ""; im.draggable = false; im.src = u;
      return Promise.race([Promise.all([im, ...p.querySelectorAll(".sw6")].map(x => x.decode().catch(() => {}))), late(800)]).then(() => { im.className = "sw6-soil"; p.querySelector(".sw4-cam").prepend(im); p.classList.add("go"); });
    });
  };
  go();
}
function growPop(){
  const g = S.ui.growPop, z = seedNow(); if (!z) return "";
  const next = z.full ? "すべて備えました。満開です！" : `あと <b>${z.need}個</b> 備えると、「${esc(z.nx.n)}」に育ちます。`;
  return `<div class="wrback" data-act="growOk"></div><div class="wrpop grpop" role="dialog" aria-label="${esc(SEED_ST[g.b].msg)}">
    <div class="wrimg grw"><div class="gr-old">${seedImg(g.a)}</div><div class="gr-new">${seedImg(g.b)}</div>
      <svg class="gr-fx" viewBox="0 0 120 116" width="180" height="174" aria-hidden="true"><path class="gr-drop" d="M60 6 q-4 7 0 10 q4 -3 0 -10z" fill="#A9DDF3" stroke="#4A97C0" stroke-width="1.4"/><g class="gr-star" fill="#F3D27E" stroke="#D9B45E" stroke-width=".8"><path d="M24 40 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z"/><path d="M94 30 l1.3 2.7 2.7 1.3 -2.7 1.3 -1.3 2.7 -1.3 -2.7 -2.7 -1.3 2.7 -1.3z"/><path d="M88 70 l1 2 2 1 -2 1 -1 2 -1 -2 -2 -1 2 -1z"/></g></svg></div>
    <div class="wrtx grtx"><h2>${esc(SEED_ST[g.b].msg)}！</h2>
      <p class="small" style="text-align:center">わが家の防災の種　${g.b + 1} / ${SEED_ST.length} 段階（${esc(SEED_ST[g.b].n)}）</p>
      <p class="small" style="text-align:center;margin:4px 0 12px">${next}</p>
      <button class="btn block big" data-act="growOk">続ける</button></div></div>`;
}
function wzResPop(){
  const seen = new Set(), list = [];
  [kotoDecide()].concat(kotoByPhase().map(x => x.items)).forEach(items => items.forEach(i => { if (i.pri === "h" && !seen.has(i.id)){ seen.add(i.id); list.push(i); } }));
  const ks = kotoStats(), ms = monoStats(), n = S.family.length;
  return `<div class="wrback"></div><div class="wrpop sowpop" role="dialog" aria-label="わが家の備えリストが、できました">
    <div class="wrimg sowimg">${sowSvg()}</div>
    <div class="sowtx"><div class="sowin">
      <h2 class="sowh"><img src="data:image/webp;base64,{{img:sow/moji.webp}}" width="1080" height="197" alt="防災の種を、まきました" draggable="false"></h2>
      <p class="small">${["家族" + n + "人", S.pets.length ? "ペット" + S.pets.length + "匹" : "", esc(HOUSING_L[S.housing] || "")].filter(Boolean).join("・")}に合わせた、わが家の備えリストが、できました。備えるたびに種が育ちます。</p>
      <div class="wrrow"><span>備えるコト</span><b>${ks.n}<small>個</small></b></div>
      <div class="wrrow"><span>備えるモノ</span><b>${ms.n}<small>個</small></b></div>
      <p class="sownx">次に、<b>アプリの使い方</b>を、<br>かんたんに紹介します</p>
      <button class="btn block big" data-act="wzResOk">はじめる</button>
      <button class="sowlt" data-act="wzResOk" data-id="later">あとで</button>
    </div></div></div>`;
}
function shell(){
  kSync();
  if (A2) return a2Shell();
  if (GET) return getShell();
  if (KM) return kmShell();
  if (introOn()) return introShell();
  if (typeof S.ui.wiz === "number") return wizShell();
  if (S.ui.zFrom && ((S.ui.dz && !S.ui.dz.who) || (S.ui.pz && !S.ui.pz.who) || (S.ui.rz && !S.ui.rz.who))){ S.ui.dz = null; S.ui.pz = null; S.ui.rz = null; S.ui.zFrom = false; S.ui.tab = S.ui.zTab || "data"; }
  const inner = S.ui.dz ? dzShell() : S.ui.pz ? pzShell() : S.ui.hz ? hzShell() : S.ui.rz ? rzShell() : "";
  const t = S.ui.tab;
  if (!inner) kFinTell();
  tipHold(!!(inner || tourOn() || msOn() || (t === "home" && S.family.length && tourDue(t)) || S.ui.askq || EXP_POP || FACE_OF || (S.family.length && (S.ui.growPop || (S.ui.wzRes && t === "home")))));
  const screen = t==="home" ? screenHome() : t==="data" ? screenData() : t==="risk" ? screenRisk() : t==="koto" ? screenKoto() : t==="mono" ? screenMono() : t==="help" ? screenHelp() : t==="send" ? screenSend() : t==="sos" ? screenSos() : t==="menu" ? screenMenu() : t==="pref" ? screenPref() : t==="about" ? screenAbout() : screenExport();
  return `
  <div class="wrap">
    ${saveBar(t==="data" ? "data" : "hero")}${t==="home" && !expList().length ? saveTip() : ""}
    ${t==="data" ? `<div class="dttop under" style="background-image:url(${DT_ART.top})"><img src="${DT_ART.logo}" alt="防災Sowing"><div class="dttx"><h1>わが家のデータ</h1></div></div>` : heroBand()}
    ${MENU_SUB.includes(t) ? `<div class="backrow"><button class="btn ghost small" data-act="tab" data-tab="menu">‹ メニューにもどる</button></div>` : t === "sos" ? `<div class="backrow"><button class="btn ghost small" data-act="tab" data-tab="home">‹ ホームにもどる</button></div>` : ""}
    ${storageOK ? "" : `<div class="note" style="margin-top:10px">この画面では、自動で保存できません。閉じる前に、ファイルに残してください。<button class="btn block" style="margin-top:8px" data-act="expJson">ファイルに残す</button></div>`}
    <main class="stack" style="margin-top:${t==="home" ? "2px" : "12px"}">${/^(home|koto|mono)$/.test(t) ? "" : msBar(t)}${screen}</main>
    ${t==="data" ? `<img class="dtbot" src="${DT_ART.bot}" alt="">` : `<div class="footer">
      <div class="logobox"><img src="${IMG.widet}" alt=""></div>
    </div>`}
  </div>
  <nav class="tabbar${t==="data" ? " dttab" : ""}" aria-label="画面の切りかえ"><div class="tabbar-in">
    ${TABS.map(([k,l,ic]) => `<button class="tab" data-act="tab" data-tab="${k}" ${t===k||(k==="menu"&&MENU_SUB.includes(t))||(k==="home"&&t==="sos")?'aria-current="page"':""}>${ic}<span>${l}</span></button>`).join("")}
  </div></nav>
  <button class="totop" data-act="toTop" aria-label="一番上へ">▲<span>上へ</span></button>${inner ? `<div class="ipback"></div><div class="ippop" role="dialog" aria-label="入力">${inner}</div>` : S.ui.wzRes && S.family.length && t === "home" ? wzResPop() : S.ui.growPop && S.family.length ? growPop() : S.ui.askq ? askqPop() : EXP_POP ? expPop() : FACE_OF ? facePop() : ""}<div id="sheet"></div>`;
}
/* 家族ごとの配慮から、全体の配慮（S.care）を作る */
function syncCare(){
  const care = {};
  (S.family || []).forEach(f => {
    if ((f.cares || {}).foreign) delete f.cares.foreign;
    /* 性別を女性以外に変えたら、妊娠の状態と妊婦の配慮を外す */
    if (f.sex !== "f" && (f.cares || {}).pregnant){ f.cares.pregnant = false; if (f.preg && f.preg.state === "pregnant") f.preg.state = ""; save(); }
    Object.entries(f.cares || {}).forEach(([k, v]) => { if (v) care[k] = true; });
    if (f.age){ f.cares = f.cares || {}; f.cares.infant = INF0.includes(f.age); f.cares.toddler = f.age === "toddler"; }
    if (INF0.includes(f.age)) care.infant = true;
    if (f.age === "toddler") care.toddler = true;
    if (f.age === "senior") care.senior = true;
  });
  if ((S.pets || []).length) care.pet = true;
  S.devAuto = !!(care.autism && !care.dev); if (care.autism) care.dev = true;
  S.care = care;
}
let LASTCH = null;
document.addEventListener("change", e => { LASTCH = e.target; }, true);
/* 入力の吹き出しや、項目の小さな画面が開いている時は、うしろのページを動かさず、その中だけを動かす。ページを動かす時は WIN_TO・WIN_BY */
const WIN_TO = window.scrollTo.bind(window), WIN_BY = window.scrollBy.bind(window), shBody = () => document.querySelector("#sheet .shbody");
window.scrollTo = function(){ if (shBody()) return; const p = document.querySelector(".ippop"); if (p){ p.scrollTop = 0; return; } return WIN_TO.apply(window, arguments); };
window.scrollBy = function(x, y){ const b = shBody(); if (b){ b.scrollTop += y || 0; return; } return WIN_BY.apply(window, arguments); };
/* 描いたあとの仕上げ（日付を消すボタン・説明の場所・折り返し） */
/* iPhone では、空の日付のらんに何も出ない。選ぶ所だと分かるように、空の間だけ「日付を選ぶ」と出す（.dno。見た目は src/css/13-input-small.css） */
const dateHint = root => root.querySelectorAll('input[type="month"],input[type="date"]').forEach(i => i.classList.toggle("dno", !i.value));
["input", "change", "focusout"].forEach(n => document.addEventListener(n, e => { if (e.target.matches && e.target.matches('input[type="month"],input[type="date"]')) dateHint(e.target.parentNode); }));
function dress(root){
  exTidy(root); jwWrap(root);
  dateHint(root);
  root.querySelectorAll('input[type="month"][data-p],input[type="date"][data-p]').forEach(i => { if (i.value){ const b = document.createElement("button"); b.type = "button"; b.className = "linkbtn clrx"; b.dataset.act = "clearExp"; b.dataset.p = i.dataset.p; b.textContent = "日付を消す"; i.insertAdjacentElement("afterend", b); } });
  root.querySelectorAll(".field > .lbl").forEach(l => { const f = l.parentNode, w = f.querySelector(":scope > .whyd, :scope > * > .whyd"); if (w && w.previousElementSibling !== l) l.after(w); });
}
function render(keep){
  try{ bldgDerive(); }catch(e){}
  syncCare(); stockFix(S.mono, S.customMono);
  try { if (autoStar()) save(); } catch(e){}
  seedCheck();
  const app = document.getElementById("app"); let sid = sheetId();
  if (keep !== false && sid && APP_TAB === S.ui.tab && !app.querySelector(".ippop,.wrpop") && sheetPaint()){ LASTCH = null; mayoiWait(); ntipSee(); return; }
  const html = shell(); sid = sheetId();   /* 入力が終わった時は、shell の中で入力の画面が閉じるので、開いていた小さな画面にもどれるよう、もう一度見る */
  if (keep !== false && !sid && shBody() && html === APP_HTML){ LASTCH = null; sheetPaint(); mayoiWait(); return; }
  const y = SH_Y !== null && (sid || shBody()) ? SH_Y : window.scrollY;
  /* 押したボタンのある「かたまり」を目印にして、描き直したあとも、同じ見え方の位置に戻す */
  let anc = null, ancTop = 0;
  { const a = (LASTCH && document.contains(LASTCH)) ? LASTCH : document.activeElement;
    if (a && a.dataset){
      const sel = a.dataset.p ? `[data-p="${a.dataset.p}"]` : a.dataset.ynno ? `[data-ynno="${a.dataset.ynno}"]` : "";
      if (sel){ const all = [...document.querySelectorAll("#app " + sel)]; const n = all.indexOf(a); if (n >= 0){ anc = {sel, n}; ancTop = a.getBoundingClientRect().top; } } } }
  LASTCH = null;
  exOff(); app.innerHTML = APP_HTML = html; APP_TAB = S.ui.tab; dress(app); barH();
  if (keep !== false){ window.scrollTo(0, y); if (anc){ const g = document.querySelectorAll('#app ' + anc.sel)[anc.n]; if (g) window.scrollBy(0, g.getBoundingClientRect().top - ancTop); } }
  if (sid && !app.querySelector(".ippop,.wrpop")){ WIN_TO(0, y); sheetPaint(); }
  if (KM) kmWire();
  mayoiWait(); sowStart(); ntipSee();
}
const SCR = {};
/* 家族は、高齢者から、年が上の順に並べる（同じ年代は、いまの順のまま） */
const AGE_ORDER = ["senior","adult","teen","child","toddler","wean","milk","nb"], AGE_ASK = AGE_ORDER.filter(k => k !== "milk");
/* 画面で同じ年代に見える人（乳児は、milk と wean を1つに数える） */
const ageSame = (a, b) => a === b || (["milk","wean"].includes(a) && ["milk","wean"].includes(b));
const sortFamily = () => { S.family.sort((a, b) => AGE_ORDER.indexOf(a.age) - AGE_ORDER.indexOf(b.age)); };
/* 備えるコトから、入力の画面を開いた時：閉じたら備えるコトにもどり、終わったコトを知らせる */
let KFIN0 = null;
const kFinNow = () => buildKoto().filter(i => kIn(i) && kSt(i) !== 3).map(i => [i.id, i.t]);
function kFinTell(){ if (!KFIN0 || S.ui.tab !== "koto") return; const l = KFIN0.filter(([id]) => kFin(id)); KFIN0 = null; if (l.length) setTimeout(() => toast(l.length > 1 ? `${l.length}個を、${toView(true)}` : `「${l[0][1]}」を、${toView(true)}`), 60); }
function go(tab, anchor){
  if ((tab === "risk" || tab === "data") && S.ui.tab === "koto" && anchor){ KFIN0 = kFinNow(); S.ui.zFrom = /^(m|g)-/.test(anchor); S.ui.zTab = "koto"; } else KFIN0 = null;
  KM = null; closePops(); SH_Y = null; ASK_BACK = ""; S.ui.wipe = S.ui.sosEd = S.ui.sosNo = false; kinTidy();
  cutUndo(); S.ui.cut = null; ADD.id = ""; ADD.bak = {}; ADD.back = false; CPIN = {}; S.ui.askq = null; S.ui.mdone = S.ui.kdone = false; KPIN = {};
  if (MEMO_AT[anchor]) S.ui.open[MEMO_AT[anchor]] = true;
  if (tab === "koto" && anchor && anchor.startsWith("kc-")){ const it = buildKoto().find(x => x.id === anchor.slice(3)); if (it){ const q = (S.todo[it.id] = S.todo[it.id] || {}); if (!kIn(it) || q.on !== true){ q.on = true; delete q.hide; } } }
  if (tab === "risk" && anchor && anchor !== "sec-maps" && !anchor.startsWith("map-")){ const r = S.rooms.find(x => anchor === "m-" + x.id), pl = anchor.startsWith("m-pl-") ? placeOf(anchor.slice(5)) : null; S.ui.rz = r ? {mode:"room", who:r.id, k:rzRoomSteps(r)[0]} : pl ? {mode:"place", who:pl.id, k:rzPlaceSteps(pl)[0]} : anchor === "sec-rooms" ? {mode:"room", who:""} : {mode:"place", who:""}; save(); render(false); window.scrollTo(0, 0); return; }
  if (tab === "data" && (anchor === "sec-places" || (anchor && anchor.startsWith("m-place")))){ S.ui.rz = {mode:"place", who:""}; save(); render(false); window.scrollTo(0, 0); return; }
  if (tab === "data" && anchor === "sec-bldg"){ S.ui.hz = {k:"h1"}; save(); render(false); window.scrollTo(0, 0); return; }
  if (tab === "data" && (anchor === "sec-pets" || (anchor && S.pets.some(x => anchor === "m-" + x.id)))){ const pp = anchor && S.pets.find(x => anchor === "m-" + x.id); S.ui.pz = pp ? {who:pp.id, k:"name"} : {who:""}; save(); render(false); window.scrollTo(0, 0); return; }
  if (tab === "data" && anchor){ const fm = S.family.find(x => (anchor.startsWith("g-") || anchor.startsWith("m-")) && anchor.endsWith(x.id)); if (anchor === "sec-family" || fm){ let k = fm && anchor.startsWith("g-") ? anchor.slice(2, 4) : ""; if (fm && !dzSteps(fm).includes(k)) k = dzSteps(fm).find(x => x.split(":")[0] === k) || dzSteps(fm)[0]; S.ui.dz = fm ? {who:fm.id, k} : {who:""}; save(); render(false); window.scrollTo(0, 0); return; } }
  if (tab === "data") sortFamily();
  if (S.ui.tab !== tab) SCR[S.ui.tab] = window.scrollY;
  S.ui.tab = tab;
  if (anchor && S.ui.shut){
    delete S.ui.shut["s" + anchor];
    if (anchor.startsWith("map-")) delete S.ui.shut["ssec-maps"];
    if (anchor.startsWith("m-")){ const id = anchor.slice(2); delete S.ui.shut[id];
      const sx = anchor.startsWith("m-pl-") ? "sec-land" : S.rooms.some(r => r.id === id) ? "sec-rooms" : S.pets.some(p => p.id === id) ? "sec-pets" : S.family.some(m => m.id === id) ? "sec-family" : "";
      if (sx) delete S.ui.shut["s" + sx]; }
  }
  if (anchor && anchor.startsWith("g-") && S.ui.shut){ delete S.ui.shut[anchor.slice(2)]; delete S.ui.shut[anchor.slice(4)]; S.ui.forceG = S.ui.forceG || {}; S.ui.forceG[anchor.slice(2)] = true; delete S.ui.shut["ssec-family"]; }
  if (anchor && anchor.startsWith("kc-")){ const id = anchor.slice(3); S.ui.open["k:" + id] = true; S.ui.kdone = kSt(buildKoto().find(x => x.id === id) || {id}) === 3; S.ui.shut = S.ui.shut || {}; Object.keys(S.ui.shut).forEach(k => { if (k.startsWith("skp-") && k !== "skp-del") delete S.ui.shut[k]; }); }
  save(); render(false);
  let el = anchor && document.getElementById(anchor);
  if (anchor && (!el || el.getClientRects().length === 0) && S.ui.shut){
    Object.keys(S.ui.shut).forEach(k => { if (k !== "skp-del" && !k.startsWith("mdel")) delete S.ui.shut[k]; });
    save(); render(false); el = document.getElementById(anchor);
  }
  if (el){ el.scrollIntoView({block:"start"}); WIN_BY(0, -70); } else window.scrollTo(0, SCR[tab] || 0);
  if (shBody()) SH_Y = window.scrollY;
}
function toast(msg, undo){
  let t = document.getElementById("toast");
  if (!t){ t = document.createElement("div"); t.id = "toast"; t.setAttribute("role","status");
    t.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom,0px));background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:18px;font-weight:700;z-index:95;box-sizing:border-box;width:max-content;max-width:92vw;text-align:center;text-wrap:balance";
    document.body.appendChild(t); }
  t.textContent = ""; { const p = document.createElement("span"); p.textContent = msg; t.appendChild(p); } t.style.display = undo ? "flex" : "block"; t.style.alignItems = "center";
  if (undo){ const b = document.createElement("button"); b.type = "button"; b.textContent = "もどす";
    b.style.cssText = "margin-left:12px;padding:6px 14px;border-radius:99px;min-height:40px;flex:none;border:2px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;white-space:nowrap";
    b.onclick = () => { t.style.display = "none"; clearTimeout(toast.h); undo(); }; t.appendChild(b); }
  clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = "none", undo ? 6000 : 2600);
}


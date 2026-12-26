/* ===== 備えるコトの中の入力 ===== */
const WEX = {"apart": ["平日の夏の昼過ぎ", "父は職場で津波にあう。母も仕事中。長女は、学校から帰る途中", ["職場の高い階か、近くの高い建物へ逃げる。夏の昼は暑いので、日陰で待ち、涼しくなってから動く", "職場で待つ。連絡が取れなくても、状況が落ち着いたら、長女を迎えに行く。会えなければ、決めておいた集合場所へ向かう", "帰り道なら、自宅に向かわず、学校へ引き返す。津波が来る場合は、近くの高い建物へ逃げる。そのあとは、先生や大人の指示に従い、迎えを待つ"]], "night": ["冬の夜中の2時ごろ", "全員が、それぞれの部屋で寝ている", ["布団の中で頭を守り、揺れがおさまったら、スリッパか靴をはき、ライトで足元を照らす", "子どもの部屋へ行き、ライトで安全を確認して、一緒に玄関へ向かう", "揺れている間は動かず、頭を守る。おさまったら、枕元の靴をはいて、親の所へ行く"]], "kids": ["平日の午後、親が仕事の時間", "小学生の子ども2人が留守番している", ["家の中のセーフティーゾーンで頭を守る。揺れがおさまったら、決めた集合場所へ向かう。近所の人に助けを求める", "姉と一緒に動く。1人にならない"]]};
const worstBlock = () => '<p class="small">最悪の状況を考えて、一人ひとりの動きを決めます。状況は、足していけます。例は、自分の家族に合わせて書き換えてください。</p>' + WORST.map(([k, n]) => `<div class="sub"><b class="sub-h">${n}</b>
    ${S.worst[k].map((x, i) => `<div class="room">
      <div class="room-h"><b class="item-t">状況 ${i+1}</b><button class="linkbtn bad" data-act="delWorst" data-w="${k}" data-i="${i}">削除</button></div>
      ${field("いつ", tx(`worst.${k}.${i}.when`, "例：" + WEX[k][0]))}
      ${field("だれがどこにいる時", ta(`worst.${k}.${i}.text`, "例：" + WEX[k][1], 2))}
      ${S.family.length ? `<span class="lbl">その時、それぞれがどう動くか</span>` + S.family.map((f, j) => field(famName(f, j), ta(`worst.${k}.${i}.acts.${f.id}`, WEX[k][2][j] ? "例：" + WEX[k][2][j] : "どう動くかを書く", 3))).join("") : '<p class="small muted">先に、「わが家のデータ」で家族を入れてください。</p>'}
    </div>`).join("")}
    <button class="btn ghost block" data-act="addWorst" data-w="${k}">＋ 「${n}」の状況を書く</button></div>`).join("");
/* 揺れた時に、身を守る場所：入れてある部屋と場所ごとに書く（保存先は S.safeAt[部屋や場所の id]）。部屋がまだない時は、寝る部屋とよくいる部屋の2つ。保育園・幼稚園は、園に聞く項目がある */
const safeSpots = () => { const v = id => String((S.safeAt || {})[id] || "").trim(), rs = roomsSorted().filter(r => r.kind !== "path"), base = [["d-sleep","寝る部屋","例：たんすから離れた、ベッドの右側"],["d-live","よくいる部屋","例：丈夫なテーブルの下"]];
  return (rs.length ? base.filter(x => v(x[0])) : base).concat(rs.map(r => [r.id, roomTitle(r), SLEEP_ROOM(r) ? base[0][2] : base[1][2]]), S.places.filter(p => p.kind !== "nursery").map(p => [p.id, plName(p), p.kind === "other" ? "例：棚や窓から離れた所" : "例：机の下"])).map(x => x.concat(v(x[0]))); };
const safeLeft = () => safeSpots().filter(x => !x[3]).length;
/* 全部書いたら「完了」。自分で進み具合を選んだ時は、そちらを使う */
const safeSt = () => { const t = S.todo.talk || {}, n = safeSpots().length, l = safeLeft(); return t.st !== undefined && t.st !== null && t.st !== "" ? t.st : !l ? 3 : l < n ? 2 : 0; };
const safeMsg = () => { const n = safeSpots().length, l = safeLeft(); return l ? `${n}か所のうち、${n - l}か所が決まりました` : "✓ 全部決まりました"; };
const safeBlock = () => `<div class="sub"><b>身を守る場所</b>${safeSpots().map(x => field(x[1], tx("safeAt." + x[0], x[2]))).join("")}<p class="small" data-safemsg>${safeMsg()}</p></div>` + (S.talkNote.trim() ? field("前に書いた、家族で話し合った内容", ta("talkNote", "", 3)) : "");
document.addEventListener("input", e => { if (!/^safeAt\./.test((e.target.dataset || {}).p || "")) return; setTimeout(() => { const m = document.querySelector("[data-safemsg]"); if (m) m.textContent = safeMsg(); const r = document.querySelectorAll('input[name="todo.talk.st"]'); if (r.length){ const v = safeSt(); r.forEach(x => { x.checked = v > 0 && x.value === String(v); }); const c = document.querySelector("#kc-talk .stc"); if (c){ c.className = "chip stc s" + v; c.textContent = ST[v]; } } }, 0); });
const meetBlock = () => `<div class="sub"><b>地震の時</b>
  ${field("第一候補", tx("meet.quake.a", "例：○○公園"))}${field("第二候補", tx("meet.quake.b", "第一候補が使えない時の場所"))}</div>
  ${field("電話が使えない時や、集まれない時に、どう知らせるか", ta("contactOther", "例：集合場所にメモを残す。避難所の掲示板に、名前を書いておく", 3))}`;
/* まとめる前の項目に「完了」が付いていた時の印。［前の id, 前の題名］ */
const wasDone = it => { const w = (S.todo[it.id] || {}).was; return kSt(it) !== 3 && w && w.length ? `<p class="small">✓ 前に「完了」にした物：${w.map(esc).join("、")}</p>` : ""; };
const oldDone = list => { const d = list.filter(([k]) => (S.todo[k] || {}).st === 3); return d.length ? `<p class="small">✓ 前に「完了」にした物：${d.map(x => x[1]).join("、")}</p>` : ""; };
/* 「避難する場所を決める」の下に、小さく出す部分 */
const evacMore = () => `<details class="howto"><summary>避難所のほかに行く時に、先にしておくこと</summary><ul class="howlist"><li>自宅：建物が安全な時だけ、とどまれる</li><li>親戚や知人の家：何人で行っていいか、先にお願いしておく</li><li>車やテント：安全に置ける場所を、先に探しておく</li><li>ホテルなど：遠くの安全な地域で、行き方も調べておく</li></ul></details>
  <div class="sub"><b>自宅にとどまれるかを見る資料</b><p class="small muted">判断の基準は、このアプリには書いていません。下の資料で確認します。</p>
  <a class="btn small ghost" href="${sl("東京都 在宅避難者の生活への支援ガイドライン")}" target="_blank" rel="noopener">東京都「在宅避難者の生活への支援ガイドライン」を調べる</a>
  <a class="btn small ghost" href="${sl("内閣府 大規模地震発生直後における施設管理者等による建物の緊急点検に係る指針")}" target="_blank" rel="noopener">内閣府「大規模地震発生直後における施設管理者等による建物の緊急点検に係る指針」を調べる</a>
  <div class="note">自分で点検できず不安な時や行政・専門家に危険と言われた時は、別の場所に避難する。</div></div>`;
const placeRows = p => { const l = landOf(p.id); 
      const pn = (l.probNum && String(l.probNum).trim()) ? String(l.probNum).trim().replace(/[%％]$/, "") + "%" : "";
      return [["ハザードマップ", hazText(l)], ["土地の成り立ち", (l.terrain && l.terrain !== "other") ? TERRAIN_L[l.terrain] : (TERRAIN_L[l.terrain || ""] === "その他・分からない" ? "その他・分からない" : "未確認")], ["30年以内に震度6弱以上", pn || "未確認"], ["最大の震度", SHINDO_L[l.shindo || ""] && l.shindo ? SHINDO_L[l.shindo] : "未確認"], ["南海トラフの想定震度", l.nankai ? SHINDO_L[l.nankai] : "未確認"]]; };
const EVAC_KINDS = [["quake","地震"],["tsunami","津波"],["storm","高潮"],["flood","洪水"],["naisui","内水氾濫"],["landslide","土砂災害"]];
const evacBlock = () => allPlaces().map(p => `<div class="sub"><b class="sub-h">${esc(p.label)}</b>
  ${EVAC_KINDS.filter(([k]) => k === "quake" || landOf(p.id)[k] === "yes").map(([k, n]) => `<div class="stack"><b>${k === "tsunami" ? "津波から逃げる場所" : n + "の時の避難場所"}</b><div class="grid2">${field("第一候補", tx(`evac.${p.id}.${k}.a`, "例：○○小学校"))}${field("第二候補", tx(`evac.${p.id}.${k}.b`, "第一候補が使えない時の場所"))}</div></div>`).join("")}</div>`).join("") + '<p class="tiny muted">地震以外は、「災害のリスク」で「あり」を選んだ災害の分だけ出ます。</p>';
const msgBlock = () => `${field("災害用伝言ダイヤル171で伝言を残す電話番号", tel("msgTel", "例：家族のだれかの固定電話・携帯の番号"))}`;

const TERRAIN_DETAIL = {
  mtn:[["山麓堆積地形","地盤崩壊、土石流・斜面崩壊"],["扇状地","土石流・斜面崩壊"],["崖",""],["地すべり（滑落崖・移動体）",""]],
  terrace:[["台地（段丘面）",""],["切土地",""],["凹地・浅い谷",""]],
  low:[["谷底平野・氾濫平野","洪水氾濫・内水氾濫"],["河川沿いの微高地（自然堤防を含む）",""],["天井川",""]],
  valley:[["旧河道","液状化、洪水氾濫・内水氾濫"],["後背低地","洪水氾濫・内水氾濫、高潮洪水"],["湿地",""],["水部・旧水部",""]],
  coast:[["海岸平野・三角州","洪水氾濫・内水氾濫、高潮洪水"],["干拓地","洪水氾濫・内水氾濫、高潮洪水"]],
  dune:[["砂州・砂堆・砂丘","液状化（砂丘の縁辺部・砂州間低地）、高潮洪水（砂州・砂堆）"]],
  reclaim:[["盛土地・埋立地","液状化、地盤崩壊、高潮洪水"]]};
const terrainNote = k => !k || k === "other" || !TERRAIN_DETAIL[k] ? "" : `<div class="terrain-note"><b>国土地理院の表の、この地形と災害リスク</b><ul>${TERRAIN_DETAIL[k].map(([n, r]) => `<li><b>${n}</b>：${r || "表に記載なし"}</li>`).join("")}</ul><span class="tiny">地形だけでは、危険は決まりません。ハザードマップで確認してください。</span></div>`;
const roomRows = r => { if (r.kind === "path") return [["地震の時に通れるか", r.pass === "yes" ? "通れそう" : r.pass === "no" ? "通れなくなりそう" : r.pass === "unk" ? "分からない" : "未確認"]];
  const rows = []; const reds = (r.red || []).filter(x => x !== "none");
  reds.forEach(k => { const labs = ((r.things || {})[k] || []).map(v => ((THINGS[k] || []).find(t => t[0] === v) || ["", v])[1]); const o = ((r.other || {})[k] || "").trim(); if (o) labs.push(o); rows.push([RED_L[k], labs.length ? labs.join("、") : "（物は未選択）"]); });
  if (!reds.length) rows.push(["レッドゾーン", (r.red || []).includes("none") ? "見た範囲では、なし" : "未確認"]);
  rows.push(["セーフティーゾーン", r.safe === "many" ? "多い" : r.safe === "few" ? "少ない" : r.safe === "unk" ? "分からない" : "未確認"]);
  rows.push(["出入り口", r.exit === "yes" ? "ふさがれそう" : r.exit === "no" ? "ふさがれなさそう" : r.exit === "unk" ? "分からない" : "未確認"]);
  if (SLEEP_ROOM(r)) rows.push(["普段寝ている場所", r.sleep === "yes" ? "レッドゾーンになっている" : r.sleep === "no" ? "レッドゾーンではない" : r.sleep === "unk" ? "分からない" : "未確認"]);
  return rows; };

/* ===== 医療機器：停電や避難の時に、どう使い続けるか =====
   電話番号は「わが家のデータ」の「かかわる人・機関」から選ぶ（ここでは書かない）。書いた物は S.todo["m-plan"]、バッテリーの持ち時間は S.medical.battery */
const MED_DEV = {o2:"在宅酸素", vent:"人工呼吸器", suction:"吸引器", dialysis:"人工透析"};
const medDevs = () => (S.medical.dev || []).map(k => MED_DEV[k] || S.medical.devOther || "その他").join("、");
const medPeople = () => S.family.filter(f => (f.cares || {}).medical);
const MED_TEAM = [["vendor","医療機器の会社"],["nurse","訪問看護"],["helper","訪問介護"],["visit","訪問診療医"]];
/* ［選ぶ時の名前, 見出し, 「名前 電話」］。同じ相手は1回だけ。まとめる前の欄に、違う内容が残っている時は、それも出す */
function medTels(){
  const ppl = medPeople(), out = [], add = (k, l, n, t) => { const v = [n, t].map(x => String(x || "").trim()).filter(Boolean).join(" "); if (v && !out.some(x => x[1].split("（")[0] === l.split("（")[0] && x[2] === v)) out.push([k, l, v]); };
  ppl.forEach(f => { const who = ppl.length > 1 ? "（" + famName(f, S.family.indexOf(f)) + "）" : "";
    MED_TEAM.forEach(([k, l]) => add(f.id + "-" + k, l + who, (f.team || {})[k], (f.team || {})[k + "Tel"]));
    if (mainHospOk(f)) add(f.id + "-doc", "かかりつけ医" + who, f.mainHosp, f.mainTel); });
  medOld().forEach(([k, l, , , v]) => add("old-" + k, l + "（前に書いた分）", v, ""));
  return out;
}
/* 「医療機器について」の欄に、前に書いた電話番号のうち、移せなかった物 */
const medOld = () => [["vendor","医療機器の会社","vendor","vtel"],["nurse","訪問看護","nurse","ntel"],["helper","訪問介護","helper","htel"]].map(x => x.concat([[S.medical[x[2]], S.medical[x[3]]].map(v => String(v || "").trim()).filter(Boolean).join(" ")])).filter(x => x[4]);
const medOldBlock = () => medOld().length ? `<p class="small">前にここに書いた連絡先です。「かかわる人・機関」と違うので、残しています。いらない時は、消してください。</p>` + medOld().map(([, l, a, b]) => field(l + "の名前", tx("medical." + a)) + field(l + "の電話番号", tel("medical." + b))).join("") : "";
const planV = k => String((S.todo["m-plan"] || {})[k] || "").trim();
const planCall = () => { const c = planV("call"), x = medTels().find(y => y[0] === c); return x ? x[1] + "　" + x[2] : c === "other" ? [planV("n"), planV("tel")].filter(Boolean).join(" ") : ""; };
/* ［しるし, 見出し, 書いた内容］。画面・防災手帳・貼る紙で、同じ並びにする */
const planRows = () => [["bat","バッテリーの持ち時間",String(S.medical.battery || "").trim()],["call","停電したら、最初に電話する相手",planCall()],["move","何時間たったら、どこへ移動するか",planV("move")],["carry","機器の運び方と、手伝ってくれる人",planV("carry")],["think","聞いたこと・そのほかに決めたこと",String(S.medical.think || "").trim()]];
function planBlock(){
  const ts = medTels(), p0 = medPeople()[0], P = "todo.m-plan.";
  return field("バッテリーの持ち時間", tx("medical.battery", "例：約○時間（会社に確認した）"))
    + `<div class="field"><span class="lbl">停電したら、最初に電話する相手</span>${ts.length ? "" : `<p class="small">「わが家のデータ」に、医療機器の会社や訪問看護の電話番号を入れると、ここで選べます。</p>`}${radios(P + "call", ts.map(x => [x[0], x[1] + "　" + x[2].replace(/-/g, "-\u2060")]).concat([["other","ほかの人"]]), {col:true, blk:true})}</div>`
    + (planV("call") === "other" ? `<div class="grid2">${field("名前", tx(P + "n", "例：姉の○○"))}${field("電話番号", tel(P + "tel"))}</div>` : "")
    + (p0 ? `<button type="button" class="btn small ghost" data-act="goto" data-tab="data" data-anchor="g-gk${p0.id}">「わが家のデータ」で、電話番号を入れる</button>` : "")
    + field("何時間たったら、どこへ移動するか", ta(P + "move", "例：停電して○時間たったら、○○病院へ行く", 2))
    + field("機器の運び方と、手伝ってくれる人", ta(P + "carry", "例：専用のかばんに入れて、となりの○○さんと車で運ぶ", 2))
    + field("聞いたこと・そのほかに決めたこと", ta("medical.think", "例：避難したら、会社に電話して、今いる場所を伝える", 4))
    + `<button type="button" class="btn ghost block" data-act="pdf" data-kind="med">機器の近くに貼る紙を作る（PDF）</button>`;
}
/* アレルギーのカードの中身は、「わが家のデータ」から出す */
const allergyPeople = () => S.family.filter(f => (f.cares || {}).allergy);
const medsOf = f => (f.conds || []).flatMap(c => (c.meds || []).map(m => [m.n, m.dose, m.time].filter(Boolean).join(" "))).filter(Boolean);
const medsText = f => medsOf(f).join("、");
/* カード用：薬が2つ以上ある時は、1行に1つずつ */
const medsList = f => { const a = medsOf(f); return a.length > 1 ? "\n" + a.map(x => "・" + x).join("\n") : a[0] || ""; };
const acardOld = () => ["allergy","meds","name","tel"].some(k => String(S.acard[k] || "").trim());
const acardBlock = () => allergyPeople().map(f => { const i = S.family.indexOf(f), r = [["アレルギー", (f.allergy || "").trim()],["飲んでいる薬", f.noPdf ? "カードに載せない設定です" : medsText(f)],["緊急連絡先", emText(f)]];
    return `<div class="sub"><b>${esc(famName(f, i))}さんのカードに出る内容</b>${r.map(([k, v]) => `<p class="small">${k}：${v ? esc(v) : "まだ入っていません"}</p>`).join("")}<button type="button" class="btn small ghost" data-act="goto" data-tab="data" data-anchor="g-ga${f.id}">「わが家のデータ」で入れる</button></div>`; }).join("")
  + (acardOld() ? `<div class="sub"><b>前にここに書いた内容</b><p class="small">このまま、別のカードとして防災手帳に載ります。「わが家のデータ」に入れ直したら、消してかまいません。</p>${field("アレルギーの内容", ta("acard.allergy", "", 2))}${field("飲んでいる薬", ta("acard.meds", "", 2))}<div class="grid2">${field("緊急連絡先の名前", tx("acard.name"))}${field("電話番号", tel("acard.tel"))}</div></div>` : "");
/* 産院の名前と電話番号は、「わが家のデータ」の妊娠の欄から出す */
const hospRows = () => S.family.filter(f => pregOf(f).state === "pregnant").map(f => [f, String(pregOf(f).hosp || "").trim(), String(pregOf(f).htel || "").trim()]);
const hospOld = () => [S.hosp.n, S.hosp.t].some(v => String(v || "").trim());
const hospBlock = () => hospRows().map(([f, n, t]) => `<div class="sub"><b>${esc(famName(f, S.family.indexOf(f)))}さんの産院</b><p class="small">名前：${n ? esc(n) : "まだ入っていません"}</p><p class="small">電話番号：${t ? esc(t) : "まだ入っていません"}</p><button type="button" class="btn small ghost" data-act="goto" data-tab="data" data-anchor="g-gp${f.id}">「わが家のデータ」で入れる</button></div>`).join("")
  + (hospOld() || !hospRows().length ? `<div class="sub">${hospRows().length ? `<b>前にここに書いた内容</b><p class="small">「わが家のデータ」と違うので、残しています。いらない時は、消してください。</p>` : ""}<div class="grid2">${field("産院・医療機関の名前", tx("hosp.n"))}${field("電話番号", tel("hosp.t"))}</div></div>` : "");
/* 助けてカード：中身は、「わが家のデータ」の「特徴・接し方」と連絡先から出す。［見出し, 内容］ */
const helpPeople = () => S.family.filter(f => ["dev","autism","cogn"].some(k => (f.cares || {})[k]));
const helpRows = f => { const t = k => String(traitOf(f)[k] || "").trim(), fam = S.family.filter(o => o !== f && String(o.tel || "").trim()).slice(0, 2).map(o => famName(o, S.family.indexOf(o)) + " " + o.tel).join("\n");
  return [["わたしの名前", t("nick") || (f.name || "").trim()],["苦手なこと", t("hate")],["こうしてもらえると落ち着きます", t("calm")],["連絡先", emText(f) || fam]]; };
const helpBlock = () => helpPeople().map(f => `<div class="sub"><b>${esc(famName(f, S.family.indexOf(f)))}さんのカードに出る内容</b>${helpRows(f).map(([k, v]) => `<p class="small">${k}：${v ? nl(v) : "まだ入っていません"}</p>`).join("")}<button type="button" class="btn small ghost" data-act="goto" data-tab="data" data-anchor="g-gn${f.id}">呼び名・苦手なこと・落ち着く方法を入れる</button><button type="button" class="btn small ghost" data-act="goto" data-tab="data" data-anchor="g-gt${f.id}">連絡先を入れる</button></div>`).join("");

/* ===== 避難に手助けがいる人の動き方（いつ・だれと・どこへ・どうやって・してほしいこと） =====
   family[].goWhen / goWith / goHow / goHelp に入れる。どこへ は、「避難する場所を決める」で書いた自宅の場所を出す */
/* 手伝う人にしてほしいこと。出典：静岡県「災害時要配慮者支援の手引き」、東京都「目の不自由な方へ」、京都府「避難所支援の手引き」、認知症の人と家族の会の冊子など。
   けがをしている人は、書いてある資料が見つからなかったので、入れていない */
const GO_HELP = [["senior","早めに声をかける。歩く時に支える"],["mobility","体をかかえて運ぶ時は、1人ではなく、2人以上で運ぶ"],["vision","先に名前を言う。肩かひじにつかまってもらい、段差や危ない所を言葉で伝える"],["hearing","放送が聞こえないので、避難の情報を、文字や身ぶりで伝える"],["medical","医療機器と予備の電源を、一緒に運ぶ"],["internal","疲れやすいので、休みながら動く。薬や、使っている装具を持って行く"],["dev","次にすることを、短い言葉で伝える。急に腕を引いたり、大きな声を出したりしない"],["mental","おだやかに声をかけ続ける。薬とお薬手帳を持って行く"],["cogn","よく知っている人が、そばにいる。急がせず、短い言葉で伝える"],["pregnant","転ばないように、あわてずに歩く"]];
const goHelpOf = f => GO_HELP.filter(([k]) => (f.cares || {})[k] || (k === "senior" && f.age === "senior") || (k === "dev" && (f.cares || {}).autism)).map(x => x[1]);
const goPlaces = () => EVAC_KINDS.map(([k, n]) => { const e = ((S.evac || {}).home || {})[k] || {}, a = [e.a, e.b].map(v => String(v || "").trim()).filter(Boolean); return a.length ? [(k === "tsunami" ? "津波" : n) + "の時", a[0] + (a[1] ? `（使えない時は、${a[1]}）` : "")] : null; }).filter(Boolean);
const goV = (f, k) => String(f[k] || "").trim();
/* 警戒レベル4は、前に選んだ人にだけ残す（国の資料では、避難に時間がかかる人はレベル3で避難する） */
const goBlock = () => {
  const ppl = S.family.map((f, i) => [f, i]).filter(([f]) => needsGoWith(f)), pl = goPlaces();
  if (!ppl.length) return '<p class="small">先に「わが家のデータ」で家族を入れると、ここから入力できます。</p>';
  const old = String((S.todo["d-with"] || {}).memo || "").trim();
  return `<div class="note">大雨や台風の時は、警戒レベル3（高齢者等避難）が出たら避難する。避難に時間がかかる人と、手伝う人が、避難を始める合図とされている。<br>地震の時は、揺れがおさまって、家にいるのが危ない時に避難する。海の近くでは、揺れがおさまったら、津波警報を待たずに、すぐ高い所へ避難する。</div>
  <a class="btn small ghost" href="https://www.fdma.go.jp/relocation/e-college/cat63/cat38/cat69/2-33.html" target="_blank" rel="noopener">消防庁「警戒レベルと避難情報」</a>`
  + ppl.map(([f, i]) => { const P = `family.${i}.`, h = goHelpOf(f); return `<div class="sub"><b class="sub-h">${esc(famName(f, i))}さん</b>
    ${field("いつ（大雨や台風の時）", selv(P + "goWhen", f.goWhen || "", TIMING.filter(x => x[0] !== "l4" || f.goWhen === "l4")))}
    ${field("だれと（来られない時のために、2人以上）", ta(P + "goWith", "例：母。母がいない時は、となりの○○さん（電話番号）", 2))}
    <div class="field"><span class="lbl">どこへ</span>${pl.length ? `<ul class="howlist">${pl.map(([a, b]) => `<li>${esc(a)}：${esc(b)}</li>`).join("")}</ul>` : '<p class="small">まだ決めていません。</p>'}<button type="button" class="btn small ghost" data-act="kotoJump" data-id="evacplace">「避難する場所を決める」を開く</button></div>
    ${field("どうやって", ta(P + "goHow", (f.cares || {}).mobility ? "例：車いすで行く。階段は、2人以上に手伝ってもらう" : "例：歩いて行く。階段の少ない道を通る", 2))}
    ${field("手伝う人に、してほしいこと", ta(P + "goHelp", "例：" + (h[0] || "荷物を持ってもらう"), 3))}
    ${h.length && !goV(f, "goHelp") ? `<button type="button" class="btn small ghost" data-act="goHelpAdd" data-i="${i}">例の文を入れる</button>` : ""}</div>`; }).join("")
  + (old ? field("前に書いた分", ta("todo.d-with.memo", "", 3)) : "");
};
/* 防災手帳に載せる分。［名前, 行］。何も書いていない人は載せない */
const goRows = () => S.family.map((f, i) => { if (!needsGoWith(f)) return null;
  const r = [["いつ（大雨や台風の時）", f.goWhen && f.goWhen !== "other" ? TIMING_L[f.goWhen] || "" : ""],["だれと", goV(f, "goWith")],["どうやって", goV(f, "goHow")],["してほしいこと", goV(f, "goHelp")]].filter(x => x[1]);
  if (!r.length) return null;
  const pl = goPlaces(); if (pl.length) r.splice(r.findIndex(x => x[0] === "どうやって" || x[0] === "してほしいこと") < 0 ? r.length : r.findIndex(x => x[0] === "どうやって" || x[0] === "してほしいこと"), 0, ["どこへ", pl.map(x => x.join("：")).join("\n")]);
  return [famName(f, i), r]; }).filter(Boolean);

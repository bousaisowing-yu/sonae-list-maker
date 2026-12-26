/* ===== 備えるコトの中の入力 ===== */
const WEX = {"apart": ["平日の夏の昼過ぎ", "父は職場で津波にあう。母も仕事中。長女は、学校から帰る途中", ["職場の高い階か、近くの高い建物へ逃げる。夏の昼は暑いので、日陰で待ち、涼しくなってから動く", "職場で待つ。連絡が取れなくても、状況が落ち着いたら、長女を迎えに行く。会えなければ、決めておいた集合場所へ向かう", "帰り道なら、自宅に向かわず、学校へ引き返す。津波が来る場合は、近くの高い建物へ逃げる。そのあとは、先生や大人の指示に従い、迎えを待つ"]], "night": ["冬の夜中の2時ごろ", "全員が、それぞれの部屋で寝ている", ["布団の中で頭を守り、揺れがおさまったら、スリッパか靴をはき、ライトで足元を照らす", "子どもの部屋へ行き、ライトで安全を確認して、一緒に玄関へ向かう", "揺れている間は動かず、頭を守る。おさまったら、枕元の靴をはいて、親の所へ行く"]], "kids": ["平日の午後、親が仕事の時間", "小学生の子ども2人が留守番している", ["家の中のセーフティーゾーンで頭を守る。揺れがおさまったら、決めた集合場所へ向かう。近所の人に助けを求める", "姉と一緒に動く。1人にならない"]]};
const worstBlock = () => '<p class="small">最悪の状況を考えて、一人ひとりの動きを決めます。状況は、足していけます。例は、自分の家族に合わせて書き換えてください。</p>' + WORST.map(([k, n]) => `<div class="sub"><b class="sub-h">${n}</b>
    ${S.worst[k].map((x, i) => `<div class="room">
      <div class="room-h"><b class="item-t">状況 ${i+1}</b><button class="linkbtn bad" data-act="delWorst" data-w="${k}" data-i="${i}">削除</button></div>
      ${field("いつ", tx(`worst.${k}.${i}.when`, "例：" + WEX[k][0]))}
      ${field("だれがどこにいる時", ta(`worst.${k}.${i}.text`, "例：" + WEX[k][1], 2))}
      ${S.family.length ? `<span class="lbl">その時、それぞれがどう動くか</span>` + S.family.map((f, j) => field(famName(f, j), ta(`worst.${k}.${i}.acts.${f.id}`, WEX[k][2][j] ? "例：" + WEX[k][2][j] : "どう動くかを書く", 3))).join("") : '<p class="small muted">先に「1 家族」を入力してください。</p>'}
    </div>`).join("")}
    <button class="btn ghost block" data-act="addWorst" data-w="${k}">＋ 「${n}」の状況を書く</button></div>`).join("");
const meetBlock = () => `<div class="sub"><b>地震の時</b>
  ${field("第一候補", tx("meet.quake.a", "例：○○公園"))}${field("第二候補", tx("meet.quake.b", "第一候補が使えない時の場所"))}</div>
  ${field("電話が使えない時や、集まれない時に、どう知らせるか", ta("contactOther", "例：集合場所にメモを残す。避難所の掲示板に、名前を書いておく", 3))}`;
/* まとめる前の項目に「完了」が付いていた時の印。［前の id, 前の題名］ */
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

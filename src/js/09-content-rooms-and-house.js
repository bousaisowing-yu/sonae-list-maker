/* ===== 部屋ごとの危険と、選んだ物から出る備えるコト ===== */
const ASK = "固定のやり方が分からない時は、ホームセンターの家具固定のコーナーで、家具の写真を見せて店員に聞く";
const VERB = {fall:"倒れる", drop:"落ちる", move:"動く", fly:"割れて飛ぶ"};
function thingPri(kind, k){
  if (kind === "fall") return "h";
  if (kind === "drop") return ["light","aircon","fan","ceil"].includes(k) ? "h" : "m";
  if (kind === "fly") return ["glass","mirror","dish"].includes(k) ? "h" : "m";
  return "m";
}
/* 出典：東京消防庁「家具類の転倒・落下・移動防止対策ハンドブック」、総務省消防庁の資料 */
const FIX_OWN = ["壁の中の柱や間柱（下地）を、下地探知センサーや壁をたたいた音で探す","下地に、長めの木ネジで、金具をしっかり止める（石こうボードだけに止めても効かない）","家具の天板が弱い時は、家具の幅いっぱいに板を渡してネジ止めしてから、金具をつける","2段重ねの家具は、上下を連結金具でつないでから固定する"];
const FIX_RENT = ["壁に穴を開けてよいか、先に管理会社に聞く","穴を開けない時は、ポール式（突っ張り棒）を家具の両端の奥に付ける","天井に強度がない時は、家具の幅以上の板を当てて、補強する","ポール式に、ストッパー式や粘着マット式を組み合わせる（ストッパーやマットだけでは、効果が小さい）"];
const FRIDGE_HOW = rent => ["冷蔵庫の説明書で、固定してよい位置と方法を確認する","まず、メーカーや販売店に、専用の転倒防止金具があるか聞く","脚の固定脚を引き出して、ロックする","冷蔵庫の上部を、ベルトで背面の壁につなぐ（裏面の取手や、背面上部のベルト取付け部に通す）","壁にネジ止めする器具は、壁の下地がある強い所に付ける"].concat(rent
  ? ["粘着式のベルトやフックは、ネジ式より弱いので、管理会社に確認してから使う","市販の突っ張り棒は、冷蔵庫の上の基板を傷めることがある。メーカーの説明書で、使えるか確認する"]
  : ["市販の突っ張り棒は、冷蔵庫の上の基板を傷めることがある。メーカーの説明書で、使えるか確認する"]).concat(["倒れたり動いたりしても、出口をふさがない置き方にする"]);
/* sleep：寝る部屋かどうか */
function thingHow(kind, k, rent, sleep){
  if (kind === "fall"){
    if (k === "fridge") return FRIDGE_HOW(rent);
    if (k === "tvstand") return ["テレビ台を、床や壁に固定する（テレビは重心が高く、台ごと倒れることがある）","テレビを、ストラップで台や壁に固定する。形や重さに合わせて、4本以上が目安","粘着マットは、台の面に凹凸が大きいと付かない","壁にヒートンとロープで止める時は、壁の間柱など、強い所に付ける"].concat(rent ? ["壁に穴を開けてよいか、管理会社に聞く"] : []);
    if (k === "piano") return ["ピアノは重いので、固定の方法は、専門の業者に相談する","ピアノ用の固定器具（ジャッキ機能付きの粘着マット、敷板式など）を使う","アップライトピアノは、壁際に置き、壁と固定する"];
    const h = (rent ? FIX_RENT : FIX_OWN).slice();
    if (k === "bookshelf") h.push("本が落ちないように、落下防止バーや落下防止テープを付ける");
    if (k === "cupboard") h.push("扉に、開放防止器具を付ける（粘着、チェーン、ネジ固定の掛け金、感震ラッチ）。重い物が入っている時は、ネジ固定にする","ガラス戸には、飛散防止フィルムを貼る");
    if (k === "dresser") h.push("引き出しには、重い物を入れない","引き出しが飛び出さない、ラッチ付きの物を選ぶ");
    if (k === "altar") h.push("扉や中の物が、飛び出さないようにする");
    h.push("固定できない時は、背の低い家具に替える","寝室や出口の近くには、背の高い家具を置かない", ASK);
    return h;
  }
  if (kind === "drop"){
    if (k === "light") return ["吊り下げ式の照明は、長周期地震動で大きく揺れて、天井にぶつかって落ちることがある。ワイヤーで固定する","取り付けの金具やネジが、ゆるんでいないか確認する"];
    if (k === "shelftop") return ["棚の上の物を全部おろす","重い物や割れる物を、上に置かない"];
    if (k === "clock") return ["落ちにくい留め具に替える","落ちても、人がいない場所にする"];
    if (k === "aircon" || k === "fan") return ["取り付けの金具やネジが、ゆるんでいないか確認する","ゆるみやガタつきがあれば、電器店や管理会社に見てもらう"].concat(sleep ? ["真下で寝ないように、ベッドやふとんの場所を変える"] : []);
    return ["取り付けの金具やネジが、ゆるんでいないか確認する","軽くて割れにくい物に取り替える"];
  }
  if (kind === "move"){
    if (k === "fridge") return FRIDGE_HOW(rent);
    if (k === "piano") return ["ピアノは重いので、固定の方法は、専門の業者に相談する","ピアノ用の固定器具（ジャッキ機能付きの粘着マット、敷板式など）を使う"];
    if (k === "caster") return ["動かす時以外は、必ず、キャスターロックをかける","いつも置く場所があれば、着脱できる移動防止ベルトで壁につなぐ","日ごろ動かさない物は、キャスターの下に受け皿を置く。ポール式の転倒防止も付ける"];
    if (k === "microwave") return ["電子レンジを、レンジ台か壁に固定する（ストラップ式や、粘着マット式）","レンジ台も床か壁に固定する"];
    return ["メーカーの説明書で、固定の方法を確認する","壁際に置く","動いても、出口をふさがない位置に置く"];
  }
  if (k === "dish" || k === "shard") return ["食器棚の中の段に滑り止めシートを敷く","重い食器を下の段に移す","扉に、開放防止器具（感震ラッチなど）をつける"];
  if (k === "glass") return ["飛散防止フィルムを貼る。両面に貼るのが効果的","片面だけの時は、外側のガラス面に貼る。霧吹きで水をたっぷりかけてから貼る","窓際には、背の高い家具や倒れやすい物を置かない（窓から外に落ちて、通る人がけがをすることもある）","厚手のカーテンを閉める"];
  return ["飛散防止フィルムを貼る","割れた時に、人にかからない位置に置く"];
}
const fixNear = place => `${place}の近くにある、本棚やタンスなどを固定する（固定のやり方は、「本棚が倒れる危険に備える」などの項目に書いてあります）`;
function roomThingItems(r){
  const rent = S.housing.startsWith("rent"), title = roomTitle(r), out = [];
  if (r.kind === "path" && r.pass === "no")
    out.push({id:`r:${r.id}:clear`, t:`${title}：地震の時に、通り道がふさがれないようにする`, pri:"h", why:`${title}は、通り道・出口になる。地震の後に通れなくならないようにする。`, how:[fixNear("通り道"),"通り道に、倒れたり落ちたりしそうな物を置かない","人が横向きで通れる幅を、あけておく"]});
  if (r.kind !== "path" && r.exit === "yes")
    out.push({id:`r:${r.id}:exit`, t:`${title}：地震の時に、出入り口がふさがれないようにする`, pri:"h", why:`${title}の出入り口がふさがれると、部屋から出られない。`, how:[fixNear("出入り口"),"出入り口の近くに、倒れたり落ちたりしそうな物を置かない","人が横向きで通れる幅を、あけておく"]});
  if (r.kind !== "path" && r.sleep === "yes")
    out.push({id:`r:${r.id}:sleep`, t:`${title}：普段寝ている場所をセーフティーゾーンにする`, pri:"h", why:`寝ている間は、地震の時に、すぐに動けない。`, how:[fixNear("寝ている場所"),"寝ている場所の近くに、倒れたり落ちたりしそうな物を置かない"]});
  const why = `${title}のレッドゾーンを減らし、セーフティーゾーンを広げる。`;
  ["drop","fall","move","fly"].forEach(kind => {
    if (!r.red.includes(kind)) return;
    const lab = Object.fromEntries(THINGS[kind]);
    (((r.things || {})[kind]) || []).forEach(k => out.push({id:`r:${r.id}:${kind}:${k}`,
      t: kind === "fly" && k === "shard" ? `${title}：割れた物の破片が飛ぶ危険に備える` : `${title}の${lab[k]}が${VERB[kind]}危険に備える`,
      pri:thingPri(kind, k), why, how:thingHow(kind, k, rent, SLEEP_ROOM(r))}));
    const ot = (((r.other || {})[kind]) || "").trim();
    const oid = `r:${r.id}:${kind}:o`, ott = `${title}の${ot}が${kind === "fly" ? "飛ぶ" : VERB[kind]}危険に備える`;
    /* 選んだ物と同じ名前なら、2つは出さない。もう対策を書いてある時は、書いた分が見えなくならないように残す */
    const same = out.some(o => o.t === ott), was = S.todo[oid] || {};
    if (ot && (!same || was.st > 0 || (was.treat || "").trim()))
      out.push({id:oid, t:same ? ott + "（自分で書いた物）" : ott, pri:"m", why,
        how: (kind === "fly" ? ["地震で動いたり落ちたりしにくい置き方にする","寝る場所や出口の近くには、置かない"] : thingHow(kind, "other", rent)).concat(kind === "fall" || kind === "move" ? [ASK] : [])});
  });
  return out;
}

/* ===== 建物の「確認できていること／できていないこと」 ===== */
const STD_L = {old:["1981年より前の基準","旧耐震"], new:["1981年基準","新耐震"], y2000:["2000年基準","木造のみ"]};
function bStd(){ const b = S.bldg, y = Number(b.year), mo = Number(b.month) || 0; if (!y) return ""; if (y < 1981 || (y === 1981 && mo && mo < 6)) return "old"; if (y === 1981 && !mo) return "m81"; if (y < 2000 || (y === 2000 && mo && mo < 6)) return "new"; if (b.structure !== "wood") return "new"; if (y === 2000 && !mo) return "m00"; return "y2000"; }
const stdLabel = k => STD_L[k] ? `${STD_L[k][0]}<small class="stdsub">（${STD_L[k][1]}）</small>` : "";
function stdHtml(){ const k = bStd(); if (!k) return `<span class="muted">建築確認日を入れると、どの耐震基準で建てられたかが、ここに出ます。</span>`;
  if (k === "m81") return `1981年は、6月より前か後かで基準が変わります。月も入れてください。`; if (k === "m00") return `木造で2000年は、6月より前か後かで基準が変わります。月も入れてください。`;
  return `耐震基準：<b>${stdLabel(k)}</b>${S.bldg.kakunin === "yes" ? "" : `<br><span class="small">書類で確認するまでは、目安です。</span>`}<br><span class="tiny muted">新しい基準でも、古くなったり、工事や増築の内容によっては、弱くなっていることがあります。</span>`; }
function bldgDerive(){ const b = S.bldg; if (!b) return; if (!b.grade && /^g[123]$/.test(b.qual || "")) b.grade = b.qual;
  const k = bStd(); if (/^g[123]$/.test(b.grade || "")) b.qual = b.grade; else if (STD_L[k]) b.qual = k; else if (b.year) b.qual = "unknown"; else if (/^g[123]$/.test(b.qual || "")) b.qual = ""; }
function bldgSummary(){
  const b = S.bldg, ok = [], gap = [];
  if (b.year) ok.push(`建築確認日：${b.year}年${b.month ? b.month + "月" : ""}`); else gap.push("建築確認日が分からない");
  if (b.structure && b.structure !== "unknown") ok.push(`構造：${STRUCT_L[b.structure]}`); else gap.push("構造が分からない");
  if (S.housing.endsWith("mansion") && S.housingTotal) ok.push(`${S.housingTotal}階建ての${S.housingFloor || "？"}階`);
  if (b.kakunin === "yes") ok.push("建築確認日を書類で確認した"); else gap.push("建築確認日を、書類で確認できていない（旧耐震か新耐震かは、書類の日付で決まります）");
  { const k = bStd(); if (STD_L[k]) ok.push(`耐震基準：${STD_L[k][0]}（${STD_L[k][1]}）` + (b.kakunin === "yes" ? "" : "（書類で確認するまでは目安）")); else gap.push("どの耐震基準で建てられたか（建築確認日）が分からない"); }
  if (/^g[123]$/.test(b.grade || "")) ok.push(`耐震等級：${b.grade.slice(1)}`);
  if (b.diag === "done") ok.push("耐震診断：実施" + (SCORE_L[b.score] && b.score !== "unknown" ? `（評点 ${SCORE_L[b.score]}）` : "") + (b.diagNote ? `（結果：${b.diagNote}）` : "")); else if (b.diag === "not") gap.push("耐震診断：未実施"); else gap.push("耐震診断を実施したか、分からない");
  if (b.retro === "done") ok.push("耐震改修：実施" + (b.retroYear ? `（${b.retroYear}ごろ）` : "") + (RCERT_L[b.retroCert] && b.retroCert !== "none" ? `（${RCERT_L[b.retroCert]}）` : "")); else if (b.retro === "not") ok.push("耐震改修：未実施"); else gap.push("耐震改修を実施したか、分からない");
  if (b.askMgr === "yes") ok.push("耐震について、管理会社などに確認した" + (b.askNote ? `（${b.askNote}）` : ""));
  if (b.ext === "yes" && !b.extNote) gap.push("増築の時期や内容が分からない");
  if (b.ext === "yes" && b.extNote) ok.push(`増築あり（${b.extNote}）`);
  return {ok, gap};
}
function bldgOpts(){
  const b = S.bldg, o = [];
  if (!b.qual) return o;
  const isM = (S.housing || "").endsWith("mansion"), isR = (S.housing || "").startsWith("rent");
  if (b.qual !== "g3"){
    if (b.kakunin !== "yes")
      o.push({key:"papers", auto:true, label:"建築確認日が分かる書類を探す", how:isM || isR ? ["管理組合や管理会社、大家さんに、建築確認日が分かる書類があるか確認する","書類がない時は、建築確認の記録が市区町村に残っているか、市区町村の建築指導課に聞く"] : ["建築確認済証や検査済証を探す","書類がない時は、建築確認の記録が市区町村に残っているか、市区町村の建築指導課に聞く"]});
    if ((isR || isM) && b.askMgr === "yes"){} else if (isR) o.push({key:"diag", label:"耐震診断を受けているか、管理会社や大家さんに確認する", how:["建物の耐震診断を受けたことがあるか、管理会社や大家さんに確認する","結果が分かれば、このアプリの「耐震診断」に入れる"]});
    else if (isM) o.push({key:"diag", label:"耐震診断について、理事会（管理組合）に確認する", how:["耐震診断を受けたことがあるか、理事会や管理会社に確認する","受けていない時は、耐震診断を受けたいと理事会に伝える（マンションの耐震診断は、理事会が検討し、総会で決める。国土交通省）"]});
    else if (b.diag !== "done" && !/^g[123]$/.test(b.grade || "")) o.push({key:"diag", label:"耐震診断を受ける", how:["市区町村の建築指導課などに電話して、耐震診断の補助があるか聞く","診断に必要な図面を探す","市区町村の窓口か、建築士に申し込む","分からない時は、防災Sowingの公式LINEで相談する"]});
    if (!isM && !isR) o.push({key:"micro", label:"常時微動測定を受ける（内容は専門家に確認中）", how:["建物の揺れ方を測る調査","受けられる業者、費用、向いている建物は、建築士や専門家に確認する"]});
    o.push({key:"consult", label:"耐震について、防災Sowingの公式LINEで相談する", how:["「現状まとめ」のPDFを作り、確認できていること・できていないことを見せる","防災Sowingの公式LINEで相談する"]});
  }
  if (b.ext === "yes" && !isM) o.push({key:"ext", label:"増築の図面・確認書類を探して、建築士に相談する", how:["増築した時の図面や確認申請の書類を探す","見つからない時は、購入時の不動産会社や市区町村の建築指導課に聞く","書類をそろえて、建築士に相談する"]});
  return o;
}


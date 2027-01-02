/* ===== 災害の時に使う（ホームから1回押すと開く） =====
   避難する所・電話番号・171を、1つの画面にまとめる。避難する所と171の番号は「家族で決めておくこと」（15b-kimeru.js）、家族の電話番号は「わが家のデータ」に入れた物を、そのまま使う。
   ここだけの入力は、家族のほかの人（S.kin＝[{id, n:名前, t:電話番号}]）。
   地図と電話は、使う人が押した時だけ開く。地図には、その場所の名前だけを渡す */
const SOS_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 21.500 20h-19z"/><path d="M12 10v4.500M12 17.300h.01"/></svg>';
const sosRow = () => S.family.length ? `<button class="linebig sosbig" data-act="tab" data-tab="sos"><i>${SOS_IC}</i><span><b>災害の時に使う</b><small>避難する所・電話・伝言ダイヤル171</small></span><u aria-hidden="true">›</u></button>` : "";
const telNum = v => String(v || "").replace(/[０-９]/g, x => String.fromCharCode(x.charCodeAt(0) - 0xFEE0)).replace(/[^\d+]/g, "");
const telOk = v => /^(\+\d{8,15}|[01]\d{2,10})$/.test(telNum(v));

/* 行は［見出し, 名前, 質問の場所, 会う所］。家の中や、親戚の家は、地図で探せないので、地図のボタンを出さない */
const sosMap = n => /(家|宅|階|部屋|寝室|実家)$|^家|階の/.test(n) ? "" : `<a class="sosgo" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(n)}を地図で見る">地図</a>`;
const sosAt = (d, key) => { const Q = kmQs(d); for (let q = 0; q < Q.length; q++) for (let s = 0; s < Q[q].s.length; s++) if (kmKeys(Q[q].s[s]).includes(key)) return [q, s]; return [0, 0]; };
/* 災害ごとの、すぐ逃げる所（避難場所） */
function sosPlaces(d){
  if (d === "e") return [["", kmV("evac.home.quake.a"), "evac.home.quake.a"], ["第2候補", kmV("evac.home.quake.b"), ""]].concat(S.places.flatMap(p => [[plName(p) + "から", kmV(`evac.${p.id}.quake.a`), ""], [plName(p) + "から（第2候補）", kmV(`evac.${p.id}.quake.b`), ""]]));
  const k = KM_HZ[d], home = d !== "ts" || kmLand("tsunami") === "yes" || kmHas("evac.home.tsunami.a") || kmHas("evac.home.tsunami.b");
  return (home ? [[d === "ns" ? "移る所" : "", kmV(`evac.home.${k}.a`), `evac.home.${k}.a`], ["第2候補", kmV(`evac.home.${k}.b`), ""]] : [])
    .concat(S.places.flatMap(p => [[plName(p) + "から", kmV(`evac.${p.id}.${k}.a`), d === "ts" && kmTsPl().includes(p) ? `evac.${p.id}.${k}.a` : ""], [plName(p) + "から（第2候補）", kmV(`evac.${p.id}.${k}.b`), ""]]), d === "ts" ? [["家にいない時", kmV("km.tso"), home || kmTsPl().length ? "" : "km.tso"], ["津波のあとに集まる所", kmV("km.t4"), ""]] : []);
}
/* 3つの所。名前だけでは違いが分かりにくい（2027-01-02、本人）ので、何のために行く所かを、大きい字の見出しにする。町の看板と同じ名前は、右に出す。
   言葉の意味は、国土地理院「指定緊急避難場所・指定避難所データ」の説明に合わせる（避難場所＝命を守るために逃げる所、避難所＝しばらく過ごす所）。
   「わが家の情報の一覧」（18d-info.js）は、同じ見出しと場所を、色も地図もない、ただの行で出す */
const SOS_3 = {
  go:["すぐ逃げる所", "避難場所", "命が危ない時。災害ごとにちがう。", '<path d="M4 12h14M12.500 6l6 6-6 6"/>'],
  meet:["家族と会う所", "集合場所", "地震のあと、家族がはなれている時。", '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'],
  stay:["しばらく過ごす所", "避難所", "家がこわれて、住めない時。", '<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9"/>']};
function sos3(){
  const row = d => ([l, n, key, at]) => `<div class="sosr"><span>${l ? `<small>${esc(l)}</small>` : ""}${n ? `<b>${esc(n)}</b>${at ? `<small>会う所：${esc(at)}</small>` : ""}` : '<em>まだ決めていません</em>'}</span>${n ? sosMap(n) : `<button class="sosgo no" data-act="sosDecide" data-d="${d}" data-k="${esc(key)}">決める</button>`}</div>`;
  const pick = l => l.filter(([, n, key]) => n || key), warn = w => w ? `<p class="sosw">${w}</p>` : "", on = kmDs();
  const go = ["e"].concat(Object.keys(KM_HZ)).map(d => { const l = pick(sosPlaces(d)); return l.length && (on.includes(d) || l.some(x => x[1])) ? `<div class="sosd"><b class="when ${d}">${KM_N[d]}</b><div>${l.map(row(d)).join("")}</div>${d === "e" ? "" : warn((kmQs(d)[0] || {}).w)}</div>` : ""; }).join("");
  const two = l => pick(l).map(row("e")).join("");
  const meet = two([["第1候補", kmV("meet.quake.a"), "meet.quake.a", kmV("km.d")], ["第2候補", kmV("meet.quake.b"), ""]]), stay = two([["第1候補", kmV("km.e"), "km.e"], ["第2候補", kmV("km.e2"), ""]]);
  const box = (k, h) => { const [t, n, x, ic] = SOS_3[k]; return h ? `<div class="sos3 ${k}"><div class="sosq"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></i><h3>${t}</h3><em>${n}</em><p>${x}</p></div><div class="sosb">${h}</div></div>` : ""; };
  return box("go", go) + box("meet", meet && meet + warn(kmQs("e")[0].w)) + box("stay", stay);
}
const sosPlaceBox = () => `<section class="card stack sosc"><h2>避難する所</h2>${sos3()}
    <a class="btn ghost block soss" href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener noreferrer">近くの避難場所を地図で探す（国のサイト）</a></section>`;

/* 電話番号。同じ番号は、1回だけ出す */
function sosTels(){
  const out = [], seen = new Set(), add = (n, t, l) => { const k = telNum(t); if (!telOk(t) || seen.has(k)) return; seen.add(k); out.push([n, t, l]); };
  S.family.forEach((f, i) => add(famName(f, i), f.tel, "家族"));
  (S.kin || []).forEach(x => add((x.n || "").trim() || "名前なし", x.t, ""));
  S.places.forEach(p => add(plName(p), p.tel, plKindL(p.kind)));
  add(kmV("km.f") || "無事を伝える人", kmV("km.ft"), "無事を伝える人");
  S.family.forEach((f, i) => { if (emWho(f) === "other") add((f.emName || "").trim() || "緊急連絡先", f.emTel, famName(f, i) + "の緊急連絡先"); });
  return out;
}
function sosTelBox(){
  const l = sosTels();
  if (S.ui.sosEd) return `<section class="card stack sosc" id="sos-tel"><h2>電話番号</h2>
    <b class="sub-h">家族</b>${S.family.map((f, i) => `<label class="il">${esc(famName(f, i))}${tel(`family.${i}.tel`)}</label>`).join("")}
    ${S.places.length ? `<b class="sub-h">職場・学校・園など</b>${S.places.map((p, i) => `<label class="il">${esc(plName(p))}${tel(`places.${i}.tel`)}</label>`).join("")}` : ""}<b class="sub-h">親族など</b>${(S.kin || []).map((x, i) => `<div class="sosk">${tx(`kin.${i}.n`, "例：大阪の叔母", "text", 'aria-label="名前"')}${tx(`kin.${i}.t`, "電話番号", "tel", 'aria-label="電話番号"')}<button class="linkbtn bad" data-act="kinDel" data-i="${i}">この人を消す</button></div>`).join("")}
    <button class="btn ghost block" data-act="kinAdd">＋ 追加</button><button class="btn block" data-act="sosEnd">終わる</button></section>`;
  return `<section class="card stack sosc" id="sos-tel">${l.length ? `<div class="sosh2"><h2>電話番号</h2><small>押すとかかる</small><button class="linkbtn" data-act="sosEdit">入れる・直す</button></div><div>${l.map(([n, t, s]) => `<a class="sost" href="tel:${esc(telNum(t))}"><span><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ""}</span><em>${esc(t)}</em></a>`).join("")}</div>` : '<h2>電話番号</h2><p class="small">家族や親族の番号を入れておくと、ここから、すぐにかけられます。</p><button class="btn ghost block soss" data-act="sosEdit">電話番号を入れる・直す</button>'}</section>`;
}

/* 171。ボタンは、171にかける所だけ。「1」と番号を「,」で続けて自動で押す形は、本物のiPhoneで進まなかった（2027-01-02）ので、やめた。案内の長さに合わせられない。
   代わりに、押す順番を、かける前に見えるように、ボタンの上に出す */
const sosMsgOk = () => /^0\d{9,10}$/.test(telNum(S.msgTel));
const sos171 = () => `<section class="card stack sosc" id="sos-171">${sosMsgOk() && !S.ui.sosNo ? `<div class="sosh2"><h2>災害用伝言ダイヤル171</h2><button class="linkbtn" data-act="sosNo" aria-label="伝言を残す番号を変える">変える</button></div>
    <p class="small">声の案内が流れたら、この順番に押します。</p>
    <div class="sosh">${[["残す時", 1], ["聞く時", 2]].map(([t, n]) => `<p><small>${t}</small><span><i>${n}</i>→<b>${esc(S.msgTel)}</b></span></p>`).join("")}</div>
    <a class="btn block big" href="tel:171">171に電話する</a>`
  : `<h2>災害用伝言ダイヤル171</h2><label class="il">家族で決めた、伝言を残す電話番号${tel("msgTel", "例：090-0000-0000")}</label><p class="small">市外局番から入れます。家族みんなで、同じ番号を使います。</p><button class="btn block" data-act="sosNoOk">この番号にする</button>`}
    <p class="small">${ex("練習できる日", "毎月1日と15日、1月1日から3日、1月15日9時から21日17時、8月30日9時から9月5日17時です。")}　${ex("使えない時", "・まだ始まっていない時（始まると、テレビやラジオで知らされます）\n・電話そのものが、つながらない時")}　${ex("話すこと", "名前、いる所、だれといるか、けがはないか、これからどうするか。30秒以内で話します。")}</p>
    <a class="btn ghost block soss" href="https://www.web171.jp/" target="_blank" rel="noopener noreferrer">インターネットの伝言板（web171）</a></section>`;
const screenSos = () => pageHead("災害の時に使う") + sosPlaceBox() + sosTelBox() + sos171();
const sosTo = id => { const e = document.getElementById(id); if (e) e.scrollIntoView({block:"start"}); };
/* 名前も番号もない行は、残さない */
const kinTidy = () => { S.kin = (S.kin || []).filter(x => (x.n || "").trim() || (x.t || "").trim()); };
Object.assign(ACT, {
  sosDecide: t => { const [q, s] = sosAt(t.dataset.d, t.dataset.k); KM = null; kmGo({v:"q", d:t.dataset.d, q, s, ed:true, ret:"sos"}); },
  sosEdit: () => { S.ui.sosEd = true; save(); render(true); sosTo("sos-tel"); },
  sosEnd: () => { kinTidy(); S.ui.sosEd = false; save(); render(true); sosTo("sos-tel"); },
  kinAdd: () => { (S.kin = S.kin || []).push({id:uid(), n:"", t:""}); save(); render(true); const e = [...document.querySelectorAll('[data-p^="kin."][data-p$=".n"]')].pop(); if (e) e.focus(); },
  kinDel: t => { const i = +t.dataset.i, x = S.kin.splice(i, 1)[0]; save(); render(true); if (x && (x.n || x.t)) toast((x.n || "この人") + "を消しました", () => { S.kin.splice(i, 0, x); save(); render(true); }); },
  sosNo: () => { S.ui.sosNo = true; save(); render(true); },
  sosNoOk: () => { if (!sosMsgOk()){ toast("市外局番から、電話番号を入れてください"); return; } S.ui.sosNo = false; save(); render(true); }
});

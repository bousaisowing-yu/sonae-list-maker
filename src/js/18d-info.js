/* ===== わが家の情報の一覧（ホームの一番下から開く。見るだけの1画面） =====
   決まり（2027-01-02、本人「一目でパッと見えるようにしてほしい」「長い」「わが家のデータとあんま変わらん」）：スクロールしないで、全部が見える。押して開く物は置かない。
   だから、載せるのは、家族（電話、命に関わること）・避難する所・住所・大事な物の置き場所だけ。ほかは、わが家のデータと防災手帳で見る。見た目は src/css/21-info.css */
const INFO_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.800h6V4M8.500 10h7M8.500 13.500h7M8.500 17h4"/></svg>';
const infoRow = () => S.family.length ? `<button class="linebig sosbig infobig" data-act="tab" data-tab="info"><i>${INFO_IC}</i><span><b>わが家の情報の一覧</b><small>家族・電話・避難する所</small></span><u aria-hidden="true">›</u></button>` : "";
const infoYet = '<em class="yet">まだ</em>';
/* 命に関わること。アレルギーは赤い字。「印刷しない」にした持病も、自分のスマホで見る時は出す */
function infoLife(f){
  const ep = epiOf(f), red = [bkV(f.allergy) ? "アレルギー：" + bkV(f.allergy).replace(/^食べ物：/, "") : (f.cares || {}).allergy ? "アレルギーあり" : "", ep.has === "yes" ? "エピペン" + (bkV(ep.place) ? "：" + bkV(ep.place) : "あり") : ""].filter(Boolean);
  const o = (f.conds || []).map(c => bkV(c.n)).concat(mcareList(f), pregOf(f).state === "pregnant" || (f.cares || {}).pregnant ? ["妊娠中"] : []).filter(Boolean);
  return (red.length ? `<small class="red">${esc(red.join("、"))}</small>` : "") + (o.length ? `<small>${esc([...new Set(o)].join("、"))}</small>` : "");
}
const infoWho = (f, i) => `<div class="inf-p">${whoPic(f, i)}<span><b>${esc(famName(f, i))}</b>${infoLife(f)}</span>${telOk(f.tel) ? `<a href="tel:${esc(telNum(f.tel))}">${esc(f.tel)}</a>` : bkV(f.tel) ? `<em>${esc(f.tel)}</em>` : ["adult","senior","teen"].includes(f.age) ? '<em class="yet">電話 まだ</em>' : ""}</div>`;
/* すぐ逃げる所。家からの第1候補だけ。同じ場所は、災害の名前をまとめる */
function infoGo(){
  const m = new Map(); ["e"].concat(Object.keys(KM_HZ)).forEach(d => { const n = bkV(bkHome(d === "e" ? "quake" : KM_HZ[d]).a); if (n) m.set(n, (m.get(n) || []).concat(KM_N[d])); });
  return [...m].map(([n, d]) => `<span class="go"><small>${d.join("・")}</small>${esc(n)}</span>`).join("");
}
const screenInfo = () => {
  const row = (k, v, c) => `<div class="inf-r ${c || ""}"><span>${k}</span><b>${v || infoYet}</b></div>`, t = v => esc(bkV(v));
  return `<div class="inf-top"><button class="inf-b" data-act="tab" data-tab="home" aria-label="ホームにもどる">‹</button><h1>わが家の情報の一覧</h1><button class="inf-b" data-act="tab" data-tab="data" aria-label="わが家のデータを入れる・直す">直す</button></div>
    <section class="inf fam${S.family.length > 4 ? " two" : ""}">${S.family.map(infoWho).join("")}</section>
    <section class="inf">${row(SOS_3.go[0], infoGo(), "go")}${row(SOS_3.meet[0], t(kmV("meet.quake.a")), "meet")}${row(SOS_3.stay[0], t(kmV("km.e")), "stay")}</section>
    <section class="inf">${row("住所", t(bkAddr()))}${row("持ち出し袋", t(S.stash.bag))}${row("備蓄", t(S.stash.stock))}</section>`;
};

/* ===== ホーム画面に追加する案内 ===== */
/* スマホのブラウザから開いた時に、1番最初（「始める」のページより前）に出す。ホーム画面のアイコンから開いた人と、パソコンの人には出さない。
   iPhone は、Safari に入れた内容が、アイコンから開いた時に引きつがれない。だから、もう何か入れてある人には、「ファイルに残す」と「前に入力した内容を戻す」でうつす手順も出す。もう追加したかどうかは、iPhone では分からない */
let A2 = false, A2_DONE = false; /* A2 は、案内を出しているか。保存しない */
function a2Env(){
  const ua = navigator.userAgent, ios = IS_IOS, and = /Android/.test(ua);
  const icon = !TRY && (navigator.standalone === true || ["standalone","fullscreen","minimal-ui"].some(m => matchMedia(`(display-mode:${m})`).matches)); /* お試し版は、アイコンから開いても、初めての人と同じに案内から出す */
  const v = /iPhone/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) ? +(/Version\/(\d+)/.exec(ua) || [])[1] || 0 : 0;
  return {ios, and, icon, line: /\bLine\//i.test(ua), app: /Instagram|FBAN|FBAV|FB_IAB|Barcelona|TikTok|musical_ly/i.test(ua), dots: v >= 26};
}
const a2Used = () => !!((S.family || []).length || (S.pets || []).length || S.housing || (S.places || []).length || ["todo","mono","customKoto","customMono"].some(k => Object.keys(S[k] || {}).length));
function a2Init(){ const e = a2Env(); A2 = !e.icon && (e.ios || e.and); }
/* 吹き出し：iPhone・iPad で、アイコン以外（Safari など）から開いて、入力がある時に、ホームに出す。Safari は、7日使う間に一度も開かないと、入れた内容を消すため。×を押すと、7日間は出ない */
/* 種まきや、種が育つ画面などが重なっている間は出さない。閉じて1秒たってから出す（tipHold は、画面を作る時に毎回よぶ） */
let TIP_AT = 0, TIP_SEEN = false;   /* TIP_SEEN：×でなく、ほかの所に触れて消した時。次に開いた時は、また出す */
const tipHold = over => { if (over) TIP_AT = Infinity; else if (TIP_AT === Infinity) TIP_AT = Date.now() + 1000; };
const saveTip = () => { const e = a2Env(); if (TIP_SEEN || TIP_AT === Infinity || !e.ios || e.icon || !storageOK || !a2Used() || Date.now() - (S.ui.tipOff || 0) < 7 * 864e5) return "";
  return `<div class="svtipbox"><div class="svtip${Date.now() < TIP_AT ? " late" : ""}" role="note">${KP ? `<p><b>家族の備えリストが、入りました。</b>ホーム画面に追加すると、次からアイコンで開けます。</p><p>${ex("もうアイコンがある人", "アイコンから開いて、「メニュー」の「家族に送る」にある「家族からもらった内容を入れる」を押してください。")}</p>` : `<p>しばらく開かないと、入力が消えることがあります。<b>ホーム画面に追加すると、消えにくくなります。</b></p>`}<button class="linkbtn" data-act="tipHow">追加のしかたを見る</button><button class="svx" data-act="tipOff" aria-label="閉じる">×</button></div></div>`; };
const A2_SHARE = `<svg class="a2ic" viewBox="0 0 24 24" role="img" aria-label="共有のマーク"><path d="M8 9H5.5v12h13V9H16M12 15V2.5M7.8 6.5 12 2.4l4.2 4.1" fill="none" stroke="#1B6FD0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const a2Dots = up => `<svg class="a2ic" viewBox="0 0 24 24" role="img" aria-label="点が3つのマーク"><g fill="#2A3A2E">${[5, 12, 19].map(n => up ? `<circle cx="12" cy="${n}" r="2.2"/>` : `<circle cx="${n}" cy="12" r="2.2"/>`).join("")}</g></svg>`;
const a2Shell = () => `<div class="wz wzbg a2"><div class="wrap">${saveBar("hero")}${heroBand()}<main class="stack">${a2Screen()}</main></div></div>`;
/* 1画面に収める。手順は1行ずつ。細かい説明は、下線の言葉（ex）を押すと出る */
function a2Screen(){
  const e = a2Env(), inApp = e.line || e.app, br = e.ios ? "Safari" : "ブラウザ", used = a2Used(), got = KP && used && KH !== "-", mv = used && !got;   /* got：もらったリンクのページ。中身は、住所に入れてアイコンへ持っていくので、ファイルに残さなくてよい */
  const step = (t, sub) => `<li><div><b>${t}</b>${sub ? `<span>${sub}</span>` : ""}</div></li>`, keep = `<button class="btn small" data-act="expJson">ファイルに残す</button>`;
  const head = t => `<div class="a2head"><img src="${TOP}icon/icon-192.png" alt="備えリストメーカーのアイコン"><h2 class="wzq">${t}</h2></div>`;
  let h, lead, main;
  if (A2_DONE) return `<section class="card a2card">${head(`<span class="hl">追加できました</span>`)}<p class="a2lead">この画面を閉じて、アイコンから開いてください。</p></section>
    <p class="a2skip"><button class="linkbtn" data-act="a2Skip">このまま、ここで始める</button></p>`;
  if (inApp){
    const menu = e.ios ? "「Safariで開く」" : "「ブラウザで開く」";
    h = `<h2 class="wzq">先に、<span class="hl">${br}</span>で開きましょう</h2>`;
    lead = `${e.line ? "LINE" : "このアプリ"}の中からは、ホーム画面に追加できません。`;
    main = (mv ? `<div class="a2keep"><p>入力は${ex("うつりません", `ここで入力した内容は、${br}には自動でうつりません。先に、ファイルに残してください。${br}で開いたら、最初のページの「前に入力した内容を戻す」で戻せます。`)}</p>${keep}</div>` : "")
      + (e.line ? `<a class="btn block a2go" href="${esc(location.origin + location.pathname)}?openExternalBrowser=1${got ? KH : ""}">${br}で開く</a><p class="a2sub">${ex("開かない時", `この画面のメニューから、${menu}を選んでください。`)}</p>`
        : `<p class="a2sub">この画面のメニューから、<b>${menu}</b>か<b>「外部ブラウザで開く」</b>を選んでください。</p>`);
  } else {
    h = head(`${got ? "" : "先に、"}<span class="hl">ホーム画面</span>に<br>追加しましょう`);
    lead = got ? "今の中身のまま、アイコンから開けます。" : e.ios ? `入力した内容が、${ex("消えにくく", "ここで入れた内容は、しばらく開かないと消えることがあります。ホーム画面のアイコンから開くと、消えにくくなります。")}なります。` : "次からは、アイコンを押すだけで開けます。";
    main = e.ios ? `<ol class="a2steps">
        ${mv ? `<li class="a2k"><b>今までの入力を</b>${keep}</li>` : ""}
        ${e.dots ? step(`画面の下の${a2Dots()}から「${ex("共有", "四角から矢印が出ているマークが見えている時は、それを押してください。")}」を押す`) : step(`${A2_SHARE}（${ex("共有", "画面の下か、上にあります。")}）を押す`)}
        ${step(`「${ex("ホーム画面に追加", "見えない時は、下へ動かすか、「その他」を押してください。")}」を押す`)}
        ${step(`「${e.dots ? ex("追加", "「Webアプリとして開く」は、オンのままにしてください。") : "追加"}」を押す`)}
        ${mv ? step(`アイコンから開いて、「${ex("前に入力した内容を戻す", "残したファイルを選ぶと、入力が戻ります。")}」を押す`) : ""}
        ${got ? step(`アイコンから開く（${ex("中身がない時", "最初のページの「家族からもらった内容を入れる」を押して、LINEに届いた文を貼りつけてください。")}）`) : ""}
      </ol>` : window.A2_PROMPT ? `<button class="btn block a2go" data-act="a2Install">ホーム画面に追加する</button>` : `<ol class="a2steps">
        ${step(`画面の右上の${a2Dots(1)}を押す`)}
        ${step("「ホーム画面に追加」を選ぶ", "または「インストールしてショートカットを作成」")}
        ${step("画面の案内にそって、追加する")}
      </ol>`;
  }
  return `<section class="card a2card">${h}<p class="a2lead">${lead}</p>${main}</section>
    <p class="a2done">もう追加した人は、アイコンから開いてください</p>
    <p class="a2skip"><button class="linkbtn" data-act="a2Skip">追加しないで、このまま${used ? "使う" : "始める"}</button></p>`;
}
/* Android：追加が終わったら、アイコンから開くように伝える */
window.addEventListener("a2prompt", () => { if (A2) render(false); });
window.addEventListener("appinstalled", () => { window.A2_PROMPT = null; A2_DONE = true; if (A2) render(false); });

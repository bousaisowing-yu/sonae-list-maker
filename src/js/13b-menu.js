/* ===== メニュー（一番下の4つ目） =====
   印刷・PDFにする・家族に送る・設定・使い方・このアプリについての入口は、ここだけ（2026-12-31に本人が決めた）。「アプリを人に教える」も、ここに置く。ほかの画面に足さない。
   設定は、全部 screenPref にまとめる。ほかの画面には置かず、ここへの短いリンクだけにする */
const MENU_SUB = ["export","send","pref","help","about"];
const MENU = [
  ["export", "防災手帳等を印刷・PDFにする", '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'],
  ["send", "入力した内容を家族に送る", '<path d="M4 11.500 20 4l-5.500 16-3.500-6.500z"/><path d="M11 13.500 20 4"/>'],
  ["pref", "設定", '<path d="M4 7h9M18 7h2M4 12h2M11 12h9M4 17h8M17 17h3"/><circle cx="15.500" cy="7" r="2.300"/><circle cx="8.500" cy="12" r="2.300"/><circle cx="14.500" cy="17" r="2.300"/>', "お知らせや保存"],
  ["help", "使い方", '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500z"/><path d="M12 6.500V19"/>', "ボタンの説明"],
  ["about", "このアプリについて", '<path d="M12 20v-8M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/>']
];
/* アプリを人に教える：アプリのリンクだけを送る。入力した内容は入れない。お試し版から押しても、本物のリンクを送る。
   openExternalBrowser：LINEの中ではなく、SafariやChromeで開く */
const TELL_URL = "https://bousaisowing-yu.github.io/sonae-list-maker/?openExternalBrowser=1";
const TELL_TEXT = "家族に合わせて、災害の備えのリストが作れるアプリです。\n" + TELL_URL;
/* 1行に、絵・名前・短い説明（右）。説明は8文字くらいまで（小学生が読んでわかる言葉で。2027-01-02） */
const mnRow = (attr, t, ic, sub) => `<button class="prrow mnrow" ${attr}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}<i aria-hidden="true">›</i></button>`;
const tellRow = () => mnRow('data-act="tell"', "アプリを人に教える", '<path d="M12 15V4M8 7.500L12 3.500l4 4"/><path d="M7.500 11H6v9h12v-9h-1.500"/>', "アプリだけ届く");
async function tellApp(){
  if (navigator.share && (IS_IOS || /Android/.test(navigator.userAgent))){
    try{ await navigator.share({text:TELL_TEXT}); return; }catch(e){ if (e && e.name === "AbortError") return; }
  }
  try{ await navigator.clipboard.writeText(TELL_TEXT); toast("リンクをコピーしました。LINEなどに貼りつけて送ってください"); return; }catch(e){}
  const old = document.getElementById("ov"); if (old) old.remove();
  const ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ov";
  ov.innerHTML = `<div class="card stack"><h2>アプリを人に教える</h2><p class="small">下の文字をコピーして、LINEなどに貼りつけて送ってください。</p>
    <textarea id="cp-t" rows="4" readonly></textarea><button class="btn block" data-act="copyAgain">コピーする</button><button class="btn ghost block" data-act="closeOverlay">閉じる</button></div>`;
  document.body.appendChild(ov); document.getElementById("cp-t").value = TELL_TEXT;
}
/* 2つのまとまりに分ける。上は印刷・PDF・送る、下はアプリのこと */
const menuRows = ids => ids.map(id => { const [tab, t, ic, sub] = MENU.find(m => m[0] === id); return mnRow(`data-act="tab" data-tab="${tab}"`, t, ic, sub); }).join("");
const screenMenu = () => `<div class="mnpage">${pageHead("メニュー")}<section class="prbox"><h2>印刷・PDF・送る</h2>${menuRows(["export","send"])}</section>
  <section class="prbox"><h2>このアプリのこと</h2>${menuRows(["help","pref"])}${tellRow()}${menuRows(["about"])}</section></div>`;
const screenPref = () => pageHead("設定") + `<section class="card stack" id="prefbox">
    <div class="sub stack"><b>期限が近い物を、いつから知らせますか</b>${expWhen()}</div>
    ${fileBox()}
    <div class="sub stack"><b>入力した内容をすべて消す</b>
    ${S.ui.wipe ? `<div class="note">入力した内容がすべて消えます。元には戻せません。先に、上の「ファイルに残す」を押しておくと安心です。本当に消しますか？</div>
    <button class="btn block bad" data-act="wipe2">はい、すべて消す</button>
    <button class="btn block ghost" data-act="wipeNo">やめる</button>` : `<button class="btn block ghost bad" data-act="wipe1">入力した内容をすべて消す</button>`}</div></section>`;
const screenAbout = () => pageHead("このアプリについて") + `<section class="card stack">
    <div class="sub stack"><b>バージョン</b><div class="appver" aria-label="バージョン ${APP_VER}"><span class="vk">Version</span><span class="vn">${APP_VER}</span></div><p class="appstart">制作開始　2026年11月3日</p><p class="tiny muted">入力した内容は、自分で「家族に送る」を押した時のほかは、外に送られません。命に関わる内容は、防災Sowingと専門家の確認を受けて整えていきます。</p></div></section>`;

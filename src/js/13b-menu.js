/* ===== メニュー（一番下の4つ目） =====
   印刷する・設定・使い方・このアプリについての入口は、ここだけ（2026-12-31に本人が決めた）。ほかの画面に足さない。
   設定は、全部 screenPref にまとめる。ほかの画面には置かず、ここへの短いリンクだけにする */
const MENU_SUB = ["export","pref","help","about"];
const MENU = [
  ["export", "印刷する", '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'],
  ["pref", "設定", '<path d="M4 7h9M18 7h2M4 12h2M11 12h9M4 17h8M17 17h3"/><circle cx="15.500" cy="7" r="2.300"/><circle cx="8.500" cy="12" r="2.300"/><circle cx="14.500" cy="17" r="2.300"/>'],
  ["help", "使い方", '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500z"/><path d="M12 6.500V19"/>'],
  ["about", "このアプリについて", '<path d="M12 20v-8M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/>']
];
const screenMenu = () => pageHead("メニュー") + `<div class="stack">${MENU.map(([tab, t, ic]) => `<button class="hpstep mnrow" data-act="tab" data-tab="${tab}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></i><span><b>${t}</b></span><u aria-hidden="true">›</u></button>`).join("")}</div>`;
const screenPref = () => pageHead("設定") + `<section class="card stack" id="prefbox">
    <div class="sub stack"><b>期限が近い物を、いつから知らせますか</b>${expWhen()}</div>
    ${fileBox()}
    <div class="sub stack"><b>入力した内容をすべて消す</b>
    ${S.ui.wipe ? `<div class="note">入力した内容がすべて消えます。元には戻せません。先に、上の「ファイルに残す」を押しておくと安心です。本当に消しますか？</div>
    <button class="btn block bad" data-act="wipe2">はい、すべて消す</button>
    <button class="btn block ghost" data-act="wipeNo">やめる</button>` : `<button class="btn block ghost bad" data-act="wipe1">入力した内容をすべて消す</button>`}</div></section>`;
const screenAbout = () => pageHead("このアプリについて") + `<section class="card stack">
    <div class="sub stack"><b>バージョン</b><div class="appver" aria-label="バージョン ${APP_VER}"><span class="vk">Version</span><span class="vn">${APP_VER}</span></div><p class="appstart">制作開始　2026年11月3日</p><p class="tiny muted">入力した内容は、${FS_ON ? "自分で「家族に送る」を押した時のほかは、" : ""}外に送られません。命に関わる内容は、防災Sowingと専門家の確認を受けて整えていきます。</p></div></section>`;

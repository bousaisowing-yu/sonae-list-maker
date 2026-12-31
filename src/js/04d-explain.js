/* ===== 下線の言葉：押すと、説明が出る ===== */
/* 画面に出す文を減らすため、説明は、下線の言葉の中に入れる。
   使い方： ex("高齢者", "65歳以上の人です。") を、画面の文の中に、そのまま入れる。説明の中で行を変える時は \n。
   説明は、言葉のすぐ下（入らない時は上）に、重ねて出す。まわりの物は動かない。どこを押しても閉じる。
   ボタンや、選ぶ欄（label）の中に入れても、そのボタンは押されない。見た目は src/css/11-explain.css。
   命や個人の情報に関わる注意は、下線の中だけに入れず、短くして画面に残す */
const ex = (word, text) => `<span role="button" tabindex="0" class="xw" data-x="${esc(text)}" aria-expanded="false">${esc(word)}</span>`;
/* 題や、欄の名前の説明は、下線にせず、すぐ後ろに「説明」のボタンを付ける（2026-12-31に本人が決めた）。文の中の1つの言葉は、下線（ex）のまま。
   使い方： exB("説明の文")。前にある題や名前（name）は、読み上げの時に「○○の説明」と伝えるために渡す */
const exB = (text, name, word) => `<span role="button" tabindex="0" class="xw xb" data-x="${esc(text)}" aria-expanded="false"${name ? ` aria-label="${esc(name)}の説明"` : ""}>${word || "説明"}</span>`;
const exT = (name, text) => `<span class="xt">${esc(name)}</span>${exB(text, name)}`;
let exOn = null, exTop = 0, exAt = 0, exSig = "", exVw = 0;
const exOff = () => { const p = document.getElementById("xpop"); if (p) p.remove(); if (exOn) exOn.setAttribute("aria-expanded", "false"); exOn = null; };
function exShow(w){
  exOff(); exOn = w; w.setAttribute("aria-expanded", "true"); exAt = Date.now(); exSig = ""; exVw = innerWidth;
  const p = document.createElement("div"); p.id = "xpop"; p.setAttribute("role", "status"); p.innerHTML = `<b class="xh">説明</b><span>${esc(w.dataset.x)}</span>`; document.body.appendChild(p); jwWrap(p);
  const W = Math.min(document.documentElement.clientWidth - 24, 380); p.style.width = "max-content"; p.style.maxWidth = W + "px";
  { const r = document.createRange(); r.selectNodeContents(p); if (p.offsetHeight > 56) p.style.width = Math.min(W, Math.ceil(r.getBoundingClientRect().width) + 38) + "px"; }   /* 右だけが空かないように、文の幅に合わせる */
  exPlace(p); exTop = w.getBoundingClientRect().top; requestAnimationFrame(exFollow);
}
/* 言葉のすぐ下（入らない時は上）に置く */
function exPlace(p){
  const w = exOn, R = w.getClientRects(), a = R[0], b = R[R.length - 1]; if (!a) return exOff();
  const vw = document.documentElement.clientWidth, w0 = p.offsetWidth, h = p.offsetHeight, l = Math.max(12, Math.min((b.left + b.right) / 2 - w0 / 2, vw - 12 - w0));
  const nav = document.querySelector(".ippop .wznav, .wznav, .tabbar"), end = nav ? Math.min(innerHeight, nav.getBoundingClientRect().top || innerHeight) : innerHeight;
  const up = b.bottom + 10 + h > end - 4 && a.top - 10 - h > 4, z = up ? a : b, y = up ? a.top - 10 - h : Math.min(b.bottom + 10, Math.max(8, innerHeight - h - 8));
  p.classList.toggle("up", up); p.style.left = l + "px"; p.style.top = y + "px"; p.style.setProperty("--x", Math.max(14, Math.min((z.left + z.right) / 2 - l - 8, w0 - 32)) + "px");
  /* iPhone でキーボードが出ている間は、指定した位置と、出る位置がちがうことがある。出た位置を測って、ちがう分だけ直す */
  const d = y - p.getBoundingClientRect().top; if (Math.abs(d) > 1) p.style.top = y + d + "px";
}
/* 開いている間は、言葉と吹き出しの位置を見続ける。キーボードが閉じるなどして言葉が動いたら、吹き出しも一緒に動かす */
function exFollow(){
  const p = document.getElementById("xpop"); if (!exOn || !p) return; if (!exOn.isConnected) return exOff();
  const sig = [exOn.getBoundingClientRect().top, exOn.getBoundingClientRect().left, p.getBoundingClientRect().top, innerHeight].map(Math.round).join();
  if (sig !== exSig){ exPlace(p); if (!exOn) return; exSig = [exOn.getBoundingClientRect().top, exOn.getBoundingClientRect().left, p.getBoundingClientRect().top, innerHeight].map(Math.round).join(); }
  requestAnimationFrame(exFollow);
}
document.addEventListener("click", e => { const t = e.target; if (!t || !t.closest) return;
  const w = t.closest(".xw"); if (w){ e.preventDefault(); e.stopPropagation(); exOn === w ? exOff() : exShow(w); } else if (exOn){ if (t.closest("#xpop")){ e.preventDefault(); e.stopPropagation(); } exOff(); } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") return exOff(); if ((e.key === "Enter" || e.key === " ") && e.target.classList && /^(xw|lnm|ul|whoini)( |$)/.test(e.target.className)){ e.preventDefault(); e.stopPropagation(); e.target.click(); } }, true);
/* 指で動かしたら閉じる。押してすぐ（キーボードが閉じて動く時）は、閉じずについていく */
document.addEventListener("scroll", e => { if (!exOn || e.target.id === "xpop") return; const y = exOn.getBoundingClientRect().top; if (Date.now() - exAt < 1000) exTop = y; else if (Math.abs(y - exTop) > 24) exOff(); }, true);
window.addEventListener("resize", () => { if (exOn && innerWidth !== exVw) exOff(); });

/* 入力の吹き出し：題や欄の名前の下にある説明を、その題・名前の「説明」ボタンに移す。題と同じ欄の名前は、くり返さない */
const EX_DROP = /^(タップして選ぶ|タップして、日付を選ぶ|当てはまるものを選ぶ|選ぶと、.*|数字を打つ|いくつでも選べます|書いてもよい)$/, EX_KEEP = /kcal|ml|西暦|メモ|分かれば/;
function exTidy(root){
  /* カロリーの画面から開く「カロリーと食事」（16d-need.js）も、欄の名前の「説明」ボタンに入れる */
  root.querySelectorAll(".kced .field").forEach(f => { const l = f.querySelector(":scope > .lbl"), d = f.querySelectorAll("details.whyd"); if (!l || !d.length) return; const x = [...d].flatMap(e => [...e.querySelectorAll(".why")].map(w => w.textContent.trim())).join("\n"); d.forEach(e => e.remove()); l.innerHTML = exT(l.textContent.replace(/（当てはまるものを選ぶ）$/, ""), x); });
  root.querySelectorAll(".ippop main > .card").forEach(card => {
    const h = card.querySelector(":scope > .wzq"); if (!h) return;
    const T = new Map([[h, []]]), add = (t, x) => { x = x.trim(); if (!x) return; if (!T.has(t)) T.set(t, []); if (!T.get(t).includes(x)) T.get(t).push(x); };
    const cut = l => { const m = l.childNodes.length === 1 && l.textContent.match(/^(.+?)（([^（）]+)）$/); if (!m || EX_KEEP.test(m[2])) return; l.textContent = m[1]; if (!EX_DROP.test(m[2])) add(l, m[2].replace(/。?$/, "。")); };
    cut(h); const labs = [...card.querySelectorAll(".lbl")]; labs.forEach(cut);
    card.querySelectorAll("p.shown, details.whyd, p.why, p.wzhint, p.small.muted, p.tiny.muted").forEach(p => {
      if (!p.isConnected || p.closest(".kref,.stdbox,.sub,.howto") || p.querySelector("a,button,input")) return;
      const f = p.closest(".field"), l = p.matches(".shown") ? h : (f && f.querySelector(":scope > .lbl")) || h, s = p.matches("details") ? [...p.querySelectorAll(".why")].map(x => x.innerText || x.textContent).join("\n") : p.textContent;
      add(l, s); p.remove();
    });
    const same = (a, b) => { a = a.replace(/[？?、。\s]/g, ""); b = b.replace(/[？?、。\s]/g, ""); return a === b || a.endsWith(b); };
    const l0 = labs[0] || card.querySelector(".rkqh"); [l0, card.querySelector(".rkqh b")].filter(Boolean).forEach(l => { const u = (l.textContent.match(/（(kcal|ml)）$/) || [])[0] || ""; if (!same(l.textContent.replace(u, ""), h.textContent)) return; h.textContent += u; (T.get(l) || []).forEach(x => add(h, x)); T.delete(l); (l.closest(".rkqh") || l).classList.add("vh"); });
    /* 名前が短く、入れる所が1つだけの欄は、名前を左、入れる所を右に、1行で並べる（src/css/13-input-small.css） */
    card.querySelectorAll(".field").forEach(f => { const c = [...f.children].filter(x => !x.hidden), l = c[0]; if (c.length === 2 && l.matches(".lbl:not(.vh)") && l.textContent.replace(/[\u200b\u2060]/g, "").length <= 7 && c[1].matches("select,input,.agebox")) f.classList.add("inl"); });
    T.forEach((xs, l) => { if (xs.length) l.innerHTML = exT(l.textContent, xs.join("\n")); });
  });
}

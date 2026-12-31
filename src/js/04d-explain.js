/* ===== 下線の言葉：押すと、説明が出る ===== */
/* 画面に出す文を減らすため、説明は、下線の言葉の中に入れる。
   使い方： ex("高齢者", "65歳以上の人です。") を、画面の文の中に、そのまま入れる。説明の中で行を変える時は \n。
   説明は、言葉のすぐ下（入らない時は上）に、重ねて出す。まわりの物は動かない。どこを押しても閉じる。
   ボタンや、選ぶ欄（label）の中に入れても、そのボタンは押されない。見た目は src/css/11-explain.css。
   命や個人の情報に関わる注意は、下線の中だけに入れず、短くして画面に残す */
const ex = (word, text) => `<span role="button" tabindex="0" class="xw" data-x="${esc(text)}" aria-expanded="false">${esc(word)}</span>`;
let exOn = null, exTop = 0;
const exOff = () => { const p = document.getElementById("xpop"); if (p) p.remove(); if (exOn) exOn.setAttribute("aria-expanded", "false"); exOn = null; };
/* 長い事例は、吹き出しの中で動かして読む。room は、出せる高さ。続きがある間は、下のほうをうすくする */
function exFit(p, room){
  const q = p.querySelector(".csb"); p.style.maxHeight = ""; p.classList.remove("more"); if (!q || p.offsetHeight <= room) return;
  p.style.maxHeight = room + "px"; const f = () => p.classList.toggle("more", q.scrollTop + q.clientHeight < q.scrollHeight - 4); q.tabIndex = 0; q.onscroll = f; f();
}
function exShow(w){
  exOff(); exOn = w; w.setAttribute("aria-expanded", "true");
  const p = document.createElement("div"); p.id = "xpop"; p.setAttribute("role", "status"); if (w.dataset.cs){ p.className = "ca"; p.innerHTML = caseHtml(w.dataset.cs); } else p.textContent = w.dataset.x; document.body.appendChild(p); jwWrap(p);
  exTop = w.getBoundingClientRect().top; const R = w.getClientRects(), a = R[0], b = R[R.length - 1], vw = document.documentElement.clientWidth, W = Math.min(vw - 24, 380), mid = (b.left + b.right) / 2;
  p.style.width = "max-content"; p.style.maxWidth = W + "px";
  { const r = document.createRange(); r.selectNodeContents(p); if (p.offsetHeight > 56) p.style.width = Math.min(W, Math.ceil(r.getBoundingClientRect().width) + 38) + "px"; }   /* 右だけが空かないように、文の幅に合わせる */
  const w0 = p.offsetWidth, l = Math.max(12, Math.min(mid - w0 / 2, vw - 12 - w0)); p.style.left = l + "px";
  const nav = document.querySelector(".ippop .wznav, .wznav, .tabbar"), end = nav ? Math.min(innerHeight, nav.getBoundingClientRect().top || innerHeight) : innerHeight;
  if (w.dataset.cs) exFit(p, Math.max(end - 8 - b.bottom - 10, a.top - 18));
  const h = p.offsetHeight, up = b.bottom + 10 + h > end - 4 && a.top - 10 - h > 4, z = up ? a : b;
  p.classList.toggle("up", up); p.style.top = (up ? a.top - 10 - h : Math.min(b.bottom + 10, Math.max(8, innerHeight - h - 8))) + "px";
  p.style.setProperty("--x", Math.max(14, Math.min((z.left + z.right) / 2 - l - 8, w0 - 32)) + "px");
}
document.addEventListener("click", e => { const t = e.target; if (!t || !t.closest) return;
  const w = t.closest(".xw"); if (w){ e.preventDefault(); e.stopPropagation(); exOn === w ? exOff() : exShow(w); } else if (exOn){ if (t.closest("#xpop")){ e.preventDefault(); e.stopPropagation(); } exOff(); } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") return exOff(); if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("xw")){ e.preventDefault(); e.stopPropagation(); e.target.click(); } }, true);
document.addEventListener("scroll", e => { if (exOn && !(e.target.closest && e.target.closest("#xpop")) && Math.abs(exOn.getBoundingClientRect().top - exTop) > 24) exOff(); }, true);   /* 言葉が動いたら閉じる */
window.addEventListener("resize", exOff);

/* 入力の吹き出し：題や欄の名前の下にある説明を、その題・名前の下線に移す。題と同じ欄の名前は、くり返さない */
const EX_DROP = /^(タップして選ぶ|タップして、日付を選ぶ|当てはまるものを選ぶ|選ぶと、.*|数字を打つ|いくつでも選べます)$/, EX_KEEP = /kcal|ml|西暦|メモ|分かれば/;
function exTidy(root){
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
    T.forEach((xs, l) => { if (xs.length) l.innerHTML = ex(l.textContent, xs.join("\n")); });
  });
}

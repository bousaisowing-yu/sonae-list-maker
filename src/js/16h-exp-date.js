/* ===== 期限を、年・月・日で選ぶ欄 ===== */
/* 決まり（2026-12-31に本人が決めた）：期限は、何月何日まで入れられる。日が書いていない物は、年と月だけでよく、その月の終わりまでと数える。
   持ち方は "2028-05" か "2028-05-10"。前に年月だけで入れた物は、そのまま使える。
   data-ed は、入れる所：S の中の場所か、"dk:" + 書きかけ（ITEM_DRAFT）の場所 */
const EXP_RE = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;
const expKey = e => String(e || "").length === 7 ? e + "-99" : String(e || "");   /* 早い順に並べる時に使う。日がない物は、その月の最後 */
const expEnd = e => { const m = EXP_RE.exec(e || ""); return !m ? null : m[3] ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(+m[1], +m[2], 0); };
let EXP_PART = {};   /* 年だけ選んだ時など、まだ期限にならない書きかけ */
const lastDay = (y, m) => new Date(y || 2028, m || 1, 0).getDate();
function expPick(at, v){
  const m = EXP_RE.exec(v || ""), p = EXP_PART[at] || (m ? {y:m[1], m:String(+m[2]), d:m[3] ? String(+m[3]) : ""} : {y:"", m:"", d:""}), y0 = new Date().getFullYear(), ys = Array.from({length:18}, (_, i) => String(y0 - 2 + i)); if (p.y && !ys.includes(p.y)) ys.push(p.y);
  const sel = (k, l, a, u) => `<select data-ek="${k}" aria-label="期限の${l}"><option value="">${l}</option>${a.map(x => `<option value="${x}"${p[k] === x ? " selected" : ""}>${x}${u}</option>`).join("")}</select>`, seq = n => Array.from({length:n}, (_, i) => String(i + 1));
  return `<div class="exd" role="group" aria-label="期限" data-ed="${esc(at)}">${sel("y", "年", ys.sort(), "年")}${sel("m", "月", seq(12), "月")}${sel("d", "日", seq(p.m ? lastDay(+p.y, +p.m) : 31), "日")}</div><p class="tiny muted exn">日が書いていない物は、年と月だけで大丈夫です。</p>`;
}
document.addEventListener("change", e => {
  const b = e.target.dataset && e.target.dataset.ek && e.target.closest("[data-ed]"); if (!b) return;
  const at = b.dataset.ed, s = k => b.querySelector(`[data-ek="${k}"]`), y = s("y").value, m = s("m").value, ds = s("d"), n = m ? lastDay(+y, +m) : 31; let d = ds.value;
  while (ds.options.length - 1 > n) ds.remove(ds.options.length - 1);
  while (ds.options.length - 1 < n) ds.add(new Option(ds.options.length + "日", ds.options.length));
  if (+d > n) d = ds.value = String(n);
  const p2 = x => String(x).padStart(2, "0"), v = y && m ? y + "-" + p2(m) + (d ? "-" + p2(d) : "") : "";
  if (v || !(y || m || d)) delete EXP_PART[at]; else EXP_PART[at] = {y, m, d};
  if (at.startsWith("dk:")){ const [k, f] = at.slice(3).split("|"); (ITEM_DRAFT[k] = ITEM_DRAFT[k] || {})[f] = v; } else setPath(at, v);
  const w = b.parentNode.querySelector(".exw"); if (w) w.remove(); save();
});
/* 「次へ」「備えた」の前に見る。年か月が足りない時は、欄の下で知らせて、進まない */
function expLack(){
  const b = document.querySelector("#sheet [data-ed]"); if (!b || !EXP_PART[b.dataset.ed]) return false;
  if (!b.parentNode.querySelector(".exw")) b.insertAdjacentHTML("afterend", '<p class="exw" role="alert">年と月を、選んでください。</p>'); return true;
}

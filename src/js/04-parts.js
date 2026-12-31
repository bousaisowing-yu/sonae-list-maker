/* ===== 画面部品（入力欄は data-p にデータの場所を持つ） ===== */
const histOf = f => { if (!Array.isArray(f.hist)) { f.hist = (f.history || "").trim() ? [{when:"", what:f.history.trim(), where:""}] : []; f.history = ""; } return f.hist; };
const surgOf = f => (Array.isArray(f.surg) ? f.surg : (f.surg = []));
const histLine = h => [h.when, h.what, h.where].map(x => (x || "").trim()).filter(Boolean).join("　");
const emWho = f => { const w = f.emWho; if (w === "other") return "other"; if (w && S.family.some(o => o.id === w && o.id !== f.id)) return w; return (!w && (f.emName || f.emTel)) ? "other" : ""; };
const emText = f => { const w = emWho(f); if (w === "other") return [f.emName, f.emTel].filter(Boolean).join(" "); const o = w && S.family.find(x => x.id === w); return o ? [(o.name || "").trim() || "家族", o.tel].filter(Boolean).join(" ") : ""; };
const val = p => { const v = getPath(p); return v == null ? "" : v; };
const tx = (p, ph, type, extra) => `<input type="${type||"text"}" data-p="${p}" value="${esc(val(p))}" placeholder="${esc(ph||"")}" ${extra||""}>`;
const ta = (p, ph, rows) => `<textarea data-p="${p}" rows="${rows||3}" placeholder="${esc(ph||"")}">${esc(val(p))}</textarea>`;
const radios = (p, list, o) => `<div class="opts ${o&&o.col?"col":""}">${list.map(([v,l]) =>
  `<label class="opt ${o&&o.blk?"blk":""}"><input type="radio" name="${p}" data-p="${p}" value="${esc(v)}" ${String(val(p))===String(v)?"checked":""}><span>${esc(l)}</span></label>`).join("")}</div>`;
const sel = (p, list) => `<select data-p="${p}">${list.map(([v,l]) => `<option value="${esc(v)}" ${String(val(p))===String(v)?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
const sets = (p, list, o) => { const a = getPath(p) || [];
  return `<div class="opts ${o&&o.col?"col":""}">${list.map(([v,l]) =>
  `<label class="opt ${o&&o.blk?"blk":""}"><input type="checkbox" data-set="${p}" data-val="${esc(v)}" ${a.includes(v)?"checked":""}><span>${esc(l)}</span></label>`).join("")}</div>`; };
const chkb = (p, label) => `<label class="opt"><input type="checkbox" data-p="${p}" ${val(p)?"checked":""}><span>${esc(label)}</span></label>`;
const U = k => !!(S.unk || {})[k];
/* 書く欄の下の「分からない」「なし」。書いてある時は隠す */
const unkChk = (k, label, has) => `<div class="nonewrap" ${String(has || "").trim() ? "hidden" : ""}>${chkb("unk." + k, label)}</div>`;
const fieldX = (label, x, inner) => `<div class="field"><span class="lbl">${exT(label, x)}</span>${inner}</div>`;
const field = (label, inner, id) => `<div class="field" ${id?`id="${id}"`:""}><span class="lbl">${esc(label)}</span>${inner}</div>`;
const priChip = p => `<span class="chip ${PRI_CLS[p]}">優先度 ${PRI[p]}</span>`;
const bar = (n, d) => `<div class="bar" role="img" aria-label="${n} / ${d}"><i style="width:${d ? Math.round(100*n/d) : 0}%"></i></div>`;
const METER_IC = {"備えるコト":'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',"備えるモノ":'<svg viewBox="0 0 24 24"><path d="M9 3h6l1 4H8z"/><path d="M8 7h8v4l-1 2v8H9v-8l-1-2z"/><path d="M12 3V1.5M5 4l1.5 1.5M19 4l-1.5 1.5"/></svg>'};
const meter = (label, n, d, pre) => `<div class="meter"><div class="mh"><span class="mlab">${METER_IC[label] ? `<i class="mic">${METER_IC[label]}</i>` : ""}${esc(label)}</span><span>${pre ? esc(pre) + " " : ""}<b>${n}</b> / ${d}</span></div>${bar(n,d)}</div>`;

/* ===== 取り出し役 ===== */
const nPeople = () => Math.max(1, S.family.length);
const famName = (m, i) => wzLabel(m); /* 名前がない時は「大人1」「小学生」のように、年代で呼ぶ */
/* 「一緒に避難する人」の欄を出す人。乳児・幼児は、いつも家族と一緒なので入れない。自閉症は、S.care では発達障害に入る（syncCare） */
const GOWITH = ["pregnant","senior","mobility","vision","hearing","medical","internal","injury","dev","mental","cogn"];
const needsGoWith = f => f.age === "senior" || GOWITH.concat("autism").some(k => (f.cares || {})[k]);
const allPlaces = () => [{id:"home", kind:"home", label:"自宅"}].concat(S.places.map(p => ({id:p.id, kind:p.kind, label:plName(p)})));
const landOf = id => S.land[id] || {};
const hazYes = k => allPlaces().some(p => landOf(p.id)[k] === "yes");
const careOn = k => !!S.care[k];
const activeCares = () => CARES.filter(([k]) => S.care[k] && !(k === "dev" && S.devAuto)).map(([k]) => k);
const careIntersect = arr => (arr||[]).filter(k => S.care[k]);
const roomTitle = r => r.name && r.name.trim() ? r.name.trim() : r.def || "部屋";
/* 「寝室2」のような、同じ種類の2つ目からの部屋も、元の種類（寝室）として扱う */
const roomBase = r => (r.name || "").trim().replace(/[0-9０-９]+$/, "");
/* 同じ名前があれば、2・3…をつける */
const roomUniq = (n, me) => { const has = x => S.rooms.some(r => r !== me && roomTitle(r) === x); if (!has(n)) return n; let k = 2; while (has(n + k)) k++; return n + k; };
/* 部屋を足す。「個室」と「その他」（own）は、名前を自分で書く。書かない間は、def の名前で出す */
const newRoom = (name, kind) => { const own = !name || name === "個室", t = roomUniq(name || "部屋"), r = {id:uid(), name:own ? "" : t, kind:kind || "room", red:[], things:{fall:[],drop:[],move:[],fly:[]}, other:{fall:"",drop:"",move:"",fly:""}, safe:"", near:"", block:"", picks:[]}; if (own){ r.own = true; r.def = t; } S.rooms.push(r); return r; };
const roomOwn = r => r.kind !== "path" && (r.own || roomBase(r) === "個室" || !ROOM_PRESETS.some(([n]) => n === roomBase(r)));

/* ===== 描画の土台 ===== */
const IC = {
  home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  data:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c3 .2 5 2.2 5 5.3"/></svg>',
  risk:'<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18.3v.2"/></svg>',
  koto:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 9l2 2 3-4"/><path d="M8 16h8"/></svg>',
  mono:'<svg viewBox="0 0 24 24"><path d="M7 8V6a5 5 0 0110 0v2"/><rect x="4" y="8" width="16" height="13" rx="3"/><path d="M9 13h6"/></svg>',
  menu:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
};
const TABS = [["home","ホーム",IC.home],["koto","備えるコト",IC.koto],["mono","備えるモノ",IC.mono],["menu","メニュー",IC.menu]];



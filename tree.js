// ===== مشجرة الأسرة التفاعلية =====
// النسب الكامل لكل شخص — صلة القرابة بين أي شخصين — المتوفون والمتوفيات — إحصاءات الذكور والإناث — تعديل لجنة التوثيق — اقتراحات التصحيح
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const T = window.TREE = { can: false, edit: false, data: null, by: {}, kids: {}, open: {}, tab: "tree", A: null, B: null, filter: "all" };
  const FAM = "آل شعيبي";
  const nk = s => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, "").trim();

  // ---------- تخمين الجنس من الاسم (يُصحَّح يدوياً) ----------
  const FEM = "صفاء وفاء رجاء دعاء ولاء اسماء هيفاء شيماء علياء عفراء غيداء مريم زينب هيا سارا ساره منى هدى ليلى دلال نوف رزان جود ريم لمى شهد غدير عبير امل سعاد وجدان بشاير نجلاء رهف ريناد ديم لين جنى رغد اسيل اريج ابتسام احلام اسماء الاء الهنوف العنود الجوهره البندري الدانه تهاني جمانه حنان خلود دانه ذكرى رحاب رنا روان ريام سجى سلمى سما سمر شوق شيماء عهود غاده غيداء فجر لولوه لجين لطيفه مها ميار ميساء ميعاد نجود نجوى نسرين نهى نوال وعد وفاء وئام ياسمين هند بدور بيان تسنيم جوري حلا حصه دينا رهام ريتاج زهور سهام شذى عفاف غلا قمر لانا لميس مرام مزنه منيره موضي نوره هيفاء وداد يارا اسيل ايمان هاجر نجد صيته طرفه وسمي".split(" ").map(nk);
  const MASC_H = ["اسامه", "حمزه", "طلحه", "عبيده", "معاويه", "عكرمه", "قتاده", "جبله", "خليفه", "عطيه", "حذيفه", "عقبه", "ربيعه", "شيبه", "عويضه", "عتيبه"].map(nk);
  window.treeGuessG = n => { const k = nk(String(n || "").split(" ")[0]); if (MASC_H.includes(k)) return "m"; if (FEM.includes(k) || /ه$/.test(k) && !/^عبد|الله$/.test(k)) return "f"; return "m"; };

  // ---------- فهرسة ----------
  function index() {
    const ppl = (T.data && T.data.people) || []; T.by = {}; T.kids = {};
    ppl.forEach(p => { T.by[p.id] = p; });
    ppl.forEach(p => { const k = p.p && T.by[p.p] ? p.p : ""; (T.kids[k] = T.kids[k] || []).push(p); });
    Object.values(T.kids).forEach(L => L.sort((a, b) => (a.o || 0) - (b.o || 0)));
    T.roots = T.kids[""] || [];
    T.gen = {}; const walk = (p, g) => { T.gen[p.id] = g; (T.kids[p.id] || []).forEach(c => walk(c, g + 1)); }; T.roots.forEach(r => walk(r, 1));
    T.desc = {}; const cnt = p => { let n = 0; (T.kids[p.id] || []).forEach(c => { n += 1 + cnt(c); }); T.desc[p.id] = n; return n; }; T.roots.forEach(cnt);
  }
  const kids = id => T.kids[id] || [];
  const chain = id => { const L = []; let p = T.by[id], g = 0; while (p && g++ < 60) { L.push(p); p = T.by[p.p]; } return L; };
  const isF = p => p.g === "f";
  window.treeNasab = (id, max) => {
    const L = chain(id); if (!L.length) return ""; let s = L[0].n;
    L.slice(1, max ? max + 1 : undefined).forEach((a, i) => { s += (i === 0 && isF(L[0]) ? " بنت " : " بن ") + a.n; });
    const top = L[L.length - 1]; if (!max || L.length <= max + 1) { if (nk(top.n) !== nk(FAM)) s += " " + FAM; } return s.replace(" بن " + FAM, " " + FAM).replace(" بنت " + FAM, " " + FAM);
  };
  const short = id => treeNasab(id, 3);
  const rahma = p => p.d ? `<span class="tr-dead">${isF(p) ? "رحمها الله" : "رحمه الله"}</span>` : "";

  // ---------- الإحصاءات ----------
  function stats(list) {
    const o = { all: 0, m: 0, f: 0, dm: 0, df: 0 };
    list.forEach(p => { if (T.roots.includes(p) && nk(p.n) === nk(FAM)) return; o.all++; if (isF(p)) { o.f++; if (p.d) o.df++; } else { o.m++; if (p.d) o.dm++; } });
    o.alive = o.all - o.dm - o.df; return o;
  }
  const descList = id => { const out = []; const w = x => kids(x).forEach(c => { out.push(c); w(c.id); }); w(id); return out; };
  function statCards(o) {
    const c = (ic, l, v, cl) => `<div class="tr-stat ${cl || ""}"><span>${ic} ${l}</span><b>${fmtInt(v)}</b></div>`;
    return `<div class="tr-stats">${c("👥", "الإجمالي", o.all)}${c("👨", "الذكور", o.m, "m")}${c("👩", "الإناث", o.f, "f")}${c("🌿", "الأحياء", o.alive, "ok")}${c("🤲", "الذكور المتوفون", o.dm, "d")}${c("🤲", "الإناث المتوفيات", o.df, "d")}</div>`;
  }

  // ---------- صلة القرابة ----------
  function kinship(aId, bId) {
    if (aId === bId) return { t: "نفس الشخص" };
    const A = chain(aId), B = chain(bId), aIdx = {}; A.forEach((x, i) => { aIdx[x.id] = i; });
    let db = -1, da = -1; for (let j = 0; j < B.length; j++) if (aIdx[B[j].id] !== undefined) { db = j; da = aIdx[B[j].id]; break; }
    if (da < 0) return { t: "لا يوجد جد مشترك مسجّل في المشجرة" };
    const a = A[0], b = B[0], lca = A[da], bf = isF(b);
    // وصف «ب» بالنسبة إلى «أ»
    const ORD = ["", "", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة"];
    const dg = n => ` من الدرجة ${ORD[n] || n} لـ`;
    // كل وصف يُكمَل باسم الشخص الآخر (إضافة) — وما ينتهي بـ«لـ» يُلصق بما بعده
    const anc = n => n === 1 ? "والد" : n === 2 ? "جدّ" : "جدّ" + dg(n - 1);
    const des = (n, f) => n === 1 ? (f ? "ابنة" : "ابن") : n === 2 ? (f ? "حفيدة" : "حفيد") : (f ? "حفيدة" : "حفيد") + dg(n - 1);
    const same = (n, f) => n === 1 ? (f ? "أخت" : "أخ") : n === 2 ? (f ? "ابنة عمّ" : "ابن عمّ") : (f ? "ابنة عمّ" : "ابن عمّ") + dg(n - 1);
    const upW = k => k === 1 ? "والد" : k === 2 ? "جدّ" : k === 3 ? "والد جدّ" : k === 4 ? "جدّ جدّ" : "جدّ" + dg(k - 1);
    const li = w => /^ا/.test(w) ? "لا" + w.slice(1) : "ل" + w;
    const join = (x, y) => /لـ$/.test(x) ? x.slice(0, -2) + li(y) : x + " " + y;
    let t;
    if (db === 0) t = anc(da);
    else if (da === 0) t = des(db, bf);
    else if (da === db) t = same(da, bf);
    else if (db > da) t = join(des(db - da, bf), same(da, false));
    else { const k = da - db; t = db === 1 ? (k === 1 ? (bf ? "عمّة" : "عمّ") : join(bf ? "عمّة" : "عمّ", upW(k - 1))) : join(same(db, bf), upW(k)); }
    T.join = join;
    return { t, da, db, lca, degree: da + db, a, b };
  }

  // ---------- التحميل والحفظ ----------
  async function load() {
    const out = await reqCall({ action: "treeGet" });
    T.data = out.tree || { people: [], rev: 0 }; T.edit = !!out.edit; T.sugNew = out.sugNew || 0; index();
    if (!Object.keys(T.open).length) T.roots.forEach(r => { T.open[r.id] = 1; kids(r.id).forEach(c => { T.open[c.id] = 1; }); });
  }
  async function save(what) {
    const msg = $("trSaveMsg"); if (msg) msg.textContent = "⏳ جارٍ الحفظ...";
    try {
      const out = await reqCall({ action: "treeSave", rev: T.data.rev || 0, people: T.data.people, what });
      T.data.rev = out.rev; T.data.at = out.at; if (msg) msg.textContent = "✅ حُفظ";
      setTimeout(() => { if (msg) msg.textContent = ""; }, 3000); return true;
    } catch (e) {
      if (String(e.message) === "conflict") { alert("عدّل شخص آخر المشجرة قبل قليل — سيُعاد تحميلها، أعد تعديلك."); await load(); render(); }
      else alert("تعذّر الحفظ: " + reqErr(e));
      return false;
    }
  }
  const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // ---------- الواجهة ----------
  function sheet(html, wide) {
    let m = $("trModal"); if (!m) { m = document.createElement("div"); m.id = "trModal"; m.className = "evr-nm-bg"; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
    m.innerHTML = `<div class="evr-nm${wide ? " tl-wide" : ""}">${html}</div>`; return m;
  }
  window.trClose = () => { const m = $("trModal"); if (m) m.remove(); };

  function render() {
    const box = $("treeBody"); if (!box) return;
    const S = stats(T.data.people);
    $("treeHead").innerHTML = statCards(S) + `<div class="tr-meta">${T.data.at ? `آخر تحديث ${new Date(T.data.at).toLocaleDateString("ar-SA-u-ca-gregory")}${T.data.by ? " — " + E(T.data.by) : ""}` : ""} <span id="trSaveMsg"></span></div>`;
    document.querySelectorAll("#trTabs button").forEach(b => { b.classList.toggle("active", b.dataset.t === T.tab); if (b.dataset.t === "sug") { b.style.display = T.edit ? "" : "none"; b.innerHTML = "✉️ الاقتراحات" + (T.sugNew ? ` <b class="adm-badge">${T.sugNew}</b>` : ""); } if (b.dataset.t === "tools") b.style.display = T.edit ? "" : "none"; });
    if (T.tab === "tree") return renderTree();
    if (T.tab === "kin") return renderKin();
    if (T.tab === "stats") return renderStats();
    if (T.tab === "sug") return renderSug();
    if (T.tab === "tools") return renderTools();
  }
  window.trTab = t => { T.tab = t; render(); };

  // --- الشجرة القابلة للطي ---
  function node(p) {
    const k = kids(p.id), op = T.open[p.id], hide = (T.filter === "dead" && !p.d && !descList(p.id).some(x => x.d)) || (T.filter === "f" && !isF(p) && !descList(p.id).some(isF));
    if (hide) return "";
    return `<li class="${isF(p) ? "f" : "m"}${p.d ? " d" : ""}" data-id="${p.id}"><div class="tr-row">${k.length ? `<button type="button" class="tr-tg" onclick="trToggle('${p.id}')">${op ? "−" : "+"}</button>` : '<span class="tr-tg0"></span>'}
      <button type="button" class="tr-nm" onclick="trPerson('${p.id}')">${isF(p) ? "♀" : "♂"} ${E(p.n)}</button>${p.d ? '<span class="tr-dot" title="متوفى">✦</span>' : ""}${k.length ? `<small class="tr-c">${T.desc[p.id]}</small>` : ""}</div>
      ${k.length && op ? `<ul>${k.map(node).join("")}</ul>` : ""}</li>`;
  }
  function renderTree() {
    const box = $("treeBody");
    if (!T.data.people.length) { box.innerHTML = `<div class="tl-muted" style="padding:14px;">لا توجد أسماء بعد.${T.edit ? " أضفها من «أدوات المشجرة»." : ""}</div>`; return; }
    box.innerHTML = `<div class="tr-bar"><input class="rec-input" id="trQ" placeholder="🔍 ابحث بالاسم الثلاثي أو الرباعي…" oninput="trSearch(this.value)" autocomplete="off">
      <select class="rec-input" onchange="TREE.filter=this.value;renderTreeList()"><option value="all">الكل</option><option value="dead" ${T.filter === "dead" ? "selected" : ""}>المتوفون فقط</option><option value="f" ${T.filter === "f" ? "selected" : ""}>الإناث فقط</option></select>
      <button type="button" class="btn-action btn-outline att-btn" onclick="trExpand(1)">⊕ فتح الكل</button><button type="button" class="btn-action btn-outline att-btn" onclick="trExpand(0)">⊖ طي</button></div>
      <div id="trRes"></div><div class="tr-legend"><span class="m">♂ ذكر</span><span class="f">♀ أنثى</span><span class="d">✦ متوفى/متوفاة</span><span>الرقم = عدد الذرية</span></div><ul class="tr-tree" id="trList"></ul>`;
    renderTreeList();
  }
  window.renderTreeList = () => { const ul = $("trList"); if (ul) ul.innerHTML = T.roots.map(node).join(""); };
  window.trToggle = id => { T.open[id] = !T.open[id]; renderTreeList(); };
  window.trExpand = on => { T.open = {}; if (on) T.data.people.forEach(p => { T.open[p.id] = 1; }); else T.roots.forEach(r => { T.open[r.id] = 1; }); renderTreeList(); };
  function find(q, lim) {
    const parts = String(q || "").trim().split(/\s+(?:بن|بنت|ابن)?\s*/).map(nk).filter(Boolean); if (!parts.length) return [];
    const out = [];
    for (const p of T.data.people) {
      const L = chain(p.id); if (!L.length) continue; let ok = true;
      for (let i = 0; i < parts.length; i++) { if (!L[i] || !nk(L[i].n).startsWith(parts[i])) { ok = false; break; } }
      if (ok) out.push(p); if (out.length >= (lim || 30)) break;
    }
    return out;
  }
  window.trSearch = q => {
    const R = find(q, 30), box = $("trRes");
    box.innerHTML = q.trim() ? (R.length ? `<div class="tr-res">${R.map(p => `<button type="button" class="tr-hit ${isF(p) ? "f" : ""}" onclick="trGo('${p.id}')">${E(treeNasab(p.id, 4))}${p.d ? " ✦" : ""}</button>`).join("")}</div>` : '<div class="tl-muted">لا نتائج — جرّب الاسم الأول ثم اسم الأب.</div>') : "";
  };
  window.trGo = id => {
    chain(id).slice(1).forEach(a => { T.open[a.id] = 1; }); renderTreeList();
    const el = document.querySelector(`#trList li[data-id="${id}"] > .tr-row`); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("hl"); setTimeout(() => el.classList.remove("hl"), 2500); }
    trPerson(id);
  };

  // --- بطاقة الشخص ---
  window.trPerson = id => {
    const p = T.by[id]; if (!p) return; const L = chain(id), f = T.by[p.p], sib = f ? kids(f.id).filter(x => x.id !== id) : [], K = kids(id), D = descList(id), S = stats(D);
    const chip = x => `<button type="button" class="tr-chip ${isF(x) ? "f" : ""}${x.d ? " d" : ""}" onclick="trPerson('${x.id}')">${E(x.n)}${x.d ? " ✦" : ""}</button>`;
    sheet(`<div class="tr-card-h ${isF(p) ? "f" : ""}"><div class="tr-av">${isF(p) ? "👩" : "👨"}</div><div><h3 style="margin:0;">${E(p.n)} ${rahma(p)}</h3><small>الجيل ${T.gen[id] || "?"} · ${isF(p) ? "أنثى" : "ذكر"}${p.d ? (isF(p) ? " · متوفاة" : " · متوفى") : ""}</small></div></div>
      <div class="tr-nasab"><span>النسب</span>${E(treeNasab(id))}</div>
      <div class="tr-path">${L.slice().reverse().map(a => `<button type="button" onclick="trPerson('${a.id}')" class="${a.id === id ? "on" : ""}">${E(a.n)}</button>`).join("<i>›</i>")}</div>
      ${f ? `<div class="evn-sub">الإخوة والأخوات (${sib.length})</div><div class="tr-chips">${sib.map(chip).join("") || '<span class="tl-muted">—</span>'}</div>` : ""}
      <div class="evn-sub">الأبناء (${K.filter(x => !isF(x)).length}) والبنات (${K.filter(isF).length})</div><div class="tr-chips">${K.map(chip).join("") || '<span class="tl-muted">لا يوجد مسجّل</span>'}</div>
      ${D.length ? `<div class="evn-sub">الذرية المسجلة (${D.length})</div>${statCards(S)}` : ""}
      ${p.nt ? `<p class="tl-muted">📝 ${E(p.nt)}</p>` : ""}
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="trKinFrom('${id}')">🔗 صلة القرابة بشخص آخر</button><button type="button" class="btn-action btn-outline" onclick="trClose();trTab('tree');setTimeout(()=>trGo('${id}'),50)">🌳 موقعه في الشجرة</button>
      ${T.edit ? `<button type="button" class="btn-action btn-outline" onclick="trEdit('${id}')">✏️ تعديل</button><button type="button" class="btn-action btn-outline" onclick="trAddKid('${id}')">➕ إضافة ابن/بنت</button>` : ""}<button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`, true);
  };

  // --- صلة القرابة ---
  window.trKinFrom = id => { T.A = id; T.B = null; trClose(); T.tab = "kin"; render(); };
  function picker(side) {
    const v = T[side];
    return `<div class="tr-pick"><label class="evr-nm-f"><span>${side === "A" ? "الشخص الأول" : "الشخص الثاني"}</span>
      ${v ? `<div class="tr-picked ${isF(T.by[v]) ? "f" : ""}"><b>${E(treeNasab(v, 4))}</b><button type="button" onclick="TREE.${side}=null;trTab('kin')">✕</button></div>` : `<input class="rec-input" placeholder="اكتب الاسم ثم اسم الأب…" oninput="trPickQ('${side}',this.value)" autocomplete="off"><div id="trPk${side}" class="tr-res"></div>`}</label></div>`;
  }
  window.trPickQ = (side, q) => { const R = q.trim() ? find(q, 12) : []; $("trPk" + side).innerHTML = R.map(p => `<button type="button" class="tr-hit ${isF(p) ? "f" : ""}" onclick="TREE.${side}='${p.id}';trTab('kin')">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  function renderKin() {
    const box = $("treeBody");
    let res = "";
    if (T.A && T.B) {
      const R = kinship(T.A, T.B), a = T.by[T.A], b = T.by[T.B];
      if (!R.lca) res = `<div class="tr-kin"><b>${E(R.t)}</b></div>`;
      else {
        const R2 = kinship(T.B, T.A);
        const up = (id, n) => chain(id).slice(0, n + 1).reverse();
        const col = (id, n) => `<div class="tr-col">${up(id, n).map((x, i) => `<div class="tr-k ${isF(x) ? "f" : ""}${i === 0 ? " top" : ""}${x.id === id ? " me" : ""}">${E(x.n)}</div>`).join('<i>↓</i>')}</div>`;
        res = `<div class="tr-kin"><div class="tr-kin-t"><b>${E(b.n)}</b> ${isF(b) ? "هي" : "هو"} <span>${E(T.join(R.t, a.n))}</span></div>
          <div class="tr-kin-t sm"><b>${E(a.n)}</b> ${isF(a) ? "هي" : "هو"} <span>${E(T.join(R2.t, b.n))}</span></div>
          <p class="tl-muted">يلتقيان في: <b>${E(treeNasab(R.lca.id, 3))}</b> — ${R.lca.id === a.id || R.lca.id === b.id ? "مباشرة" : `على بُعد ${R.da} ${R.da > 2 ? "أجيال" : "جيل"} من الأول و${R.db} من الثاني`} · درجة القرابة: ${R.degree}</p>
          ${R.lca.id !== a.id && R.lca.id !== b.id ? `<div class="tr-cols">${col(T.A, R.da)}${col(T.B, R.db)}</div>` : `<div class="tr-cols">${col(R.da > R.db ? T.A : T.B, Math.max(R.da, R.db))}</div>`}</div>`;
      }
    }
    box.innerHTML = `<p class="tl-muted">اختر شخصين لمعرفة صلة القرابة بينهما والجد الذي يلتقيان فيه.</p><div class="tr-picks">${picker("A")}${picker("B")}</div>${res}`;
  }

  // --- الإحصاءات ---
  function renderStats() {
    const box = $("treeBody"), byGen = {};
    T.data.people.forEach(p => { const g = T.gen[p.id] || 0; (byGen[g] = byGen[g] || []).push(p); });
    const lvl = T.lvl || defLvl(), heads = T.data.people.filter(p => T.gen[p.id] === lvl && !isF(p) && T.desc[p.id] > 0);
    const row = (lab, o) => `<tr><td>${lab}</td><td class="n">${o.all}</td><td class="n">${o.m}</td><td class="n">${o.f}</td><td class="n">${o.alive}</td><td class="n">${o.dm}</td><td class="n">${o.df}</td></tr>`;
    const th = "<tr><th></th><th>الإجمالي</th><th>ذكور</th><th>إناث</th><th>أحياء</th><th>ذكور متوفون</th><th>إناث متوفيات</th></tr>";
    box.innerHTML = `<div class="evn-sub">حسب الفروع</div><label class="tl-muted">الفرع = ذرية الجد في الجيل <select class="rec-input" style="width:auto;display:inline-block" onchange="TREE.lvl=Number(this.value);trTab('stats')">${[2, 3, 4, 5, 6].map(g => `<option ${g === lvl ? "selected" : ""}>${g}</option>`).join("")}</select></label>
      <div class="tl-tw"><table class="tl-t"><thead>${th}</thead><tbody>${heads.map(h => row(`<a href="#" onclick="trPerson('${h.id}');return false;">${E(treeNasab(h.id, 2))}</a>`, stats([h].concat(descList(h.id))))).join("")}</tbody></table></div>
      <div class="evn-sub">حسب الأجيال</div><div class="tl-tw"><table class="tl-t"><thead>${th}</thead><tbody>${Object.keys(byGen).sort((a, b) => a - b).map(g => row("الجيل " + g, stats(byGen[g]))).join("")}</tbody></table></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="trXlsx()">📥 Excel بكل الأسماء والنسب</button></div>`;
  }
  function defLvl() { let g = 1; while (g < 6) { const L = T.data.people.filter(p => T.gen[p.id] === g && !isF(p) && T.desc[p.id] > 0); if (L.length >= 4) return g; g++; } return 3; }
  window.trXlsx = () => loadSheetJS(() => {
    const rows = [["الرقم", "الاسم", "النسب الكامل", "الجنس", "الحالة", "الجيل", "اسم الأب (الرقم)", "عدد الأبناء", "عدد البنات", "ملاحظة"]];
    const walk = p => { const K = kids(p.id); rows.push([p.id, p.n, treeNasab(p.id), isF(p) ? "أنثى" : "ذكر", p.d ? (isF(p) ? "متوفاة" : "متوفى") : "", T.gen[p.id], p.p || "", K.filter(x => !isF(x)).length, K.filter(isF).length, p.nt || ""]); K.forEach(walk); };
    T.roots.forEach(walk);
    const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet(rows); ws["!cols"] = [{ wch: 14 }, { wch: 16 }, { wch: 70 }, { wch: 6 }, { wch: 8 }, { wch: 6 }, { wch: 14 }, { wch: 8 }, { wch: 8 }, { wch: 30 }]; wb.Workbook = { Views: [{ RTL: true }] };
    XLSX.utils.book_append_sheet(wb, ws, "المشجرة"); XLSX.writeFile(wb, "مشجرة_أسرة_الشعيبي.xlsx");
  });

  // --- التعديل ---
  window.trEdit = id => {
    const p = T.by[id];
    sheet(`<h3>✏️ تعديل: ${E(treeNasab(id, 3))}</h3>
      <div class="evr-nm-g"><label class="evr-nm-f"><span>الاسم</span><input class="rec-input" id="teN" value="${E(p.n)}"></label>
      <label class="evr-nm-f"><span>الجنس</span><select class="rec-input" id="teG"><option value="m">ذكر</option><option value="f" ${isF(p) ? "selected" : ""}>أنثى</option></select></label>
      <label class="evr-nm-f"><span>الحالة</span><select class="rec-input" id="teD"><option value="0">على قيد الحياة</option><option value="1" ${p.d ? "selected" : ""}>متوفى / متوفاة</option></select></label>
      <label class="evr-nm-f"><span>الترتيب بين إخوته</span><input class="rec-input" id="teO" type="number" value="${p.o || 0}"></label></div>
      <label class="evr-nm-f" style="margin-top:8px;"><span>ملاحظة</span><input class="rec-input" id="teT" value="${E(p.nt || "")}"></label>
      <label class="evr-nm-f" style="margin-top:8px;"><span>نقله تحت أب آخر (اكتب اسم الأب الجديد)</span><input class="rec-input" id="teP" oninput="trMoveQ(this.value)" placeholder="اتركه فارغاً لعدم النقل"><div id="teRes" class="tr-res"></div></label>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="trEditSave('${id}')">💾 حفظ</button>${kids(id).length ? "" : `<button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="trDel('${id}')">🗑️ حذف</button>`}<button type="button" class="btn-action btn-outline" onclick="trPerson('${id}')">رجوع</button></div>`);
  };
  window.trMoveQ = q => { T.moveTo = null; $("teRes").innerHTML = (q.trim() ? find(q, 8) : []).filter(p => !isF(p)).map(p => `<button type="button" class="tr-hit" onclick="TREE.moveTo='${p.id}';document.getElementById('teP').value=this.textContent;document.getElementById('teRes').innerHTML=''">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  window.trEditSave = async id => {
    const p = T.by[id], n = $("teN").value.trim(); if (!n) return;
    if (T.moveTo && chain(T.moveTo).some(a => a.id === id)) { alert("لا يمكن نقله تحت أحد ذريته."); return; }
    const old = treeNasab(id, 2);
    Object.assign(p, { n, g: $("teG").value, d: $("teD").value === "1" ? 1 : 0, o: Number($("teO").value) || 0, nt: $("teT").value.trim() }); if (T.moveTo) p.p = T.moveTo;
    index(); if (await save("تعديل " + old)) { trPerson(id); renderTreeList && $("trList") && renderTreeList(); render(); trPerson(id); }
  };
  window.trDel = async id => { const p = T.by[id]; if (!confirm(`حذف «${treeNasab(id, 3)}» من المشجرة؟`)) return; T.data.people = T.data.people.filter(x => x.id !== id); index(); if (await save("حذف " + p.n)) { trClose(); render(); } };
  window.trAddKid = id => {
    sheet(`<h3>➕ إضافة إلى ذرية ${E(treeNasab(id, 3))}</h3><p class="evr-nm-o">اكتب اسماً في كل سطر. ضع * بعد الاسم للمتوفى، و (ب) للأنثى إن لم يتعرّف عليها النظام.</p>
      <textarea class="rec-input" id="taK" rows="5" placeholder="محمد\nنورة\nعبدالله *"></textarea>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="trAddKidSave('${id}')">💾 إضافة</button><button type="button" class="btn-action btn-outline" onclick="trPerson('${id}')">رجوع</button></div>`);
  };
  function parseName(s) {
    let n = String(s).trim(), d = 0, g = null;
    if (/\*|✦|\(م\)|متوف/.test(n)) d = 1; if (/\((ب|أ|ا)\)|♀/.test(n)) g = "f"; if (/\(ذ\)|♂/.test(n)) g = "m";
    n = n.replace(/\*|✦|♀|♂|\((ب|أ|ا|م|ذ)\)|رحم[هـ]?ا? الله|متوفا?ة?ى?/g, "").replace(/\s+/g, " ").trim();
    return { n, d, g: g || treeGuessG(n) };
  }
  window.trAddKidSave = async id => {
    const L = $("taK").value.split("\n").map(s => s.trim()).filter(Boolean); if (!L.length) return;
    const base = kids(id).length; L.forEach((s, i) => { const x = parseName(s); if (x.n) T.data.people.push({ id: newId(), n: x.n, g: x.g, d: x.d, p: id, o: base + i + 1 }); });
    index(); T.open[id] = 1; if (await save(`إضافة ${L.length} إلى ذرية ${T.by[id].n}`)) { render(); trPerson(id); }
  };

  // --- الاقتراحات ---
  const SK = { add: "➕ إضافة اسم", fix: "✏️ تصحيح", dead: "🤲 وفاة", other: "📝 ملاحظة" };
  async function renderSug() {
    const box = $("treeBody"); box.innerHTML = '<div class="tl-muted" style="padding:12px;">⏳</div>';
    let L; try { L = (await reqCall({ action: "treeSugList" })).list; } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; }
    const url = "https://portal.alshuaibi.family/tree-fix/";
    box.innerHTML = `<p class="tl-muted">يرسل أفراد الأسرة الإضافات والتصحيحات (مولود جديد، وفاة، خطأ في اسم) من صفحة عامة، ولا يرون المشجرة نفسها.</p>
      <div class="evr-nm-a" style="margin-bottom:10px;"><button type="button" class="btn-action btn-gold" onclick="copyText(${JSON.stringify("🌳 مشجرة أسرة آل شعيبي — لإضافة مولود أو تسجيل وفاة أو تصحيح اسم:\n" + url)}).then(o=>alert(o?'نُسخت الرسالة':''))">📋 نسخ رابط الصفحة</button><a class="btn-action btn-outline" href="${url}" target="_blank" rel="noopener">👁️ معاينة</a></div>
      ${L.length ? L.map(s => `<div class="tl-item ${s.status === "new" ? "warn" : "info"}" style="margin-top:8px;"><b>${SK[s.kind] || ""}</b> — ${E(s.person)}<br>${E(s.text)}<br><small class="tl-muted">من ${E(s.from)}${s.phone ? " · " + E(s.phone) : ""} · ${new Date(s.at).toLocaleDateString("ar-SA-u-ca-gregory")}${s.status !== "new" ? ` · ${s.status === "done" ? "✅ نُفّذ" : "✕ مرفوض"} (${E(s.by || "")})` : ""}</small>
        <div class="evr-nm-a" style="margin-top:6px;">${s.status === "new" ? `<button type="button" class="btn-action btn-green att-btn" onclick="trSug('${s.id}','done')">✅ تم</button><button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','rejected')">✕ رفض</button><button type="button" class="btn-action btn-outline att-btn" onclick="trTab('tree');setTimeout(()=>{const q=document.getElementById('trQ');q.value=${JSON.stringify(s.person.split(" ").slice(0, 3).join(" "))};trSearch(q.value)},50)">🔍 بحث</button>` : ""}<button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','del')">🗑️</button></div></div>`).join("") : '<div class="tl-muted">لا توجد اقتراحات.</div>'}`;
  }
  window.trSug = async (id, st) => { try { await reqCall(st === "del" ? { action: "treeSugSet", id, del: 1 } : { action: "treeSugSet", id, status: st }); if (st === "done" || st === "rejected") T.sugNew = Math.max(0, T.sugNew - 1); render(); } catch (e) { alert(reqErr(e)); } };

  // --- الأدوات: استيراد نصي متدرج / Excel ---
  function renderTools() {
    $("treeBody").innerHTML = `<div class="evn-sub">📥 استيراد أسماء بالتدرّج</div><p class="tl-muted">كل سطر اسم، والمسافة البادئة (أو الشرطات «-») تحدد الجيل: الابن يُكتب تحت أبيه بإزاحة أكبر. ضع * للمتوفى و(ب) للأنثى عند الحاجة.</p>
      <textarea class="rec-input" id="tiTxt" rows="10" dir="rtl" placeholder="آل شعيبي\n- عبدالله\n-- عبدالرحمن\n--- محمد *\n--- مريم (ب)"></textarea>
      <div class="evr-nm-a" style="margin-top:8px;"><select class="rec-input" id="tiMode" style="width:auto;"><option value="add">إضافة تحت شخص (ابحث عنه في الشجرة أولاً)</option><option value="replace">استبدال المشجرة كاملة</option></select>
      <input class="rec-input" id="tiUnder" placeholder="اسم الأب الذي تُضاف تحته (للإضافة)" oninput="trUnderQ(this.value)" style="max-width:280px;"><div id="tiRes" class="tr-res"></div>
      <button type="button" class="btn-action btn-gold" onclick="trImport()">📥 استيراد</button></div>
      <div class="evn-sub">📊 من ملف Excel</div><p class="tl-muted">ملف بأعمدة «الرقم، الاسم، الجنس، الحالة، اسم الأب (الرقم)» — نفس الملف الذي تنزّله من «الإحصاءات». يستبدل المشجرة كاملة.</p>
      <label class="btn-action btn-outline" style="cursor:pointer;">📂 اختيار ملف<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="trImportX(this)"></label>
      <div class="evn-sub">🕓 سجل التعديلات</div><div class="tl-tw" style="max-height:240px;"><table class="tl-t"><tbody>${((T.data.log || []).slice().reverse().slice(0, 50)).map(l => `<tr><td class="c">${new Date(l.at).toLocaleString("ar-SA-u-ca-gregory")}</td><td>${E(l.by)}</td><td>${E(l.what)}</td></tr>`).join("") || '<tr><td>—</td></tr>'}</tbody></table></div>`;
  }
  window.trUnderQ = q => { T.under = null; $("tiRes").innerHTML = (q.trim() ? find(q, 8) : []).map(p => `<button type="button" class="tr-hit" onclick="TREE.under='${p.id}';document.getElementById('tiUnder').value=this.textContent;document.getElementById('tiRes').innerHTML=''">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  window.treeParseIndented = txt => {
    const out = [], stack = [];
    String(txt).split("\n").forEach(line => {
      if (!line.trim() || /^\s*#/.test(line)) return;
      const m = line.match(/^([\s\-–—\.]*)(.*)$/), lead = m[1].replace(/\t/g, "  "), lvl = (lead.match(/[-–—.]/g) || []).length + Math.floor((lead.match(/ /g) || []).length / 2);
      const x = parseName(m[2]); if (!x.n) return;
      while (stack.length && stack[stack.length - 1].lvl >= lvl) stack.pop();
      const par = stack.length ? stack[stack.length - 1].id : "";
      const id = newId() + out.length; out.push({ id, n: x.n, g: x.g, d: x.d, p: par, o: out.filter(o => o.p === par).length + 1 }); stack.push({ lvl, id });
    });
    return out;
  };
  window.trImport = async () => {
    const L = treeParseIndented($("tiTxt").value); if (!L.length) { alert("لا توجد أسماء."); return; }
    const mode = $("tiMode").value;
    if (mode === "replace") { if (!confirm(`استبدال المشجرة كاملة بـ ${L.length} اسماً؟`)) return; T.data.people = L; }
    else { if (!T.under) { alert("اختر الأب الذي تُضاف تحته من نتائج البحث."); return; } const base = kids(T.under).length; L.forEach(p => { if (!p.p) { p.p = T.under; p.o += base; } }); T.data.people = T.data.people.concat(L); }
    index(); if (await save((mode === "replace" ? "استبدال المشجرة: " : "استيراد: ") + L.length + " اسماً")) { $("tiTxt").value = ""; T.tab = "tree"; render(); }
  };
  window.trImportX = input => {
    const f = input.files && input.files[0]; input.value = ""; if (!f) return;
    loadSheetJS(() => { const r = new FileReader(); r.onload = async ev => {
      try {
        const wb = XLSX.read(ev.target.result, { type: "array" }), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" }), h = rows[0].map(c => String(c).trim());
        const ci = k => h.findIndex(x => x.indexOf(k) === 0), iId = ci("الرقم"), iN = ci("الاسم"), iG = ci("الجنس"), iD = ci("الحالة"), iP = ci("اسم الأب");
        if (iId < 0 || iN < 0 || iP < 0) { alert("الملف يحتاج أعمدة: الرقم، الاسم، اسم الأب (الرقم)"); return; }
        const L = rows.slice(1).filter(r => String(r[iN]).trim()).map((r, i) => ({ id: String(r[iId]).trim() || newId() + i, n: String(r[iN]).trim(), g: /أنث|f/i.test(String(r[iG])) ? "f" : iG >= 0 && String(r[iG]).trim() ? "m" : treeGuessG(r[iN]), d: /متوف|1/.test(String(iD >= 0 ? r[iD] : "")) ? 1 : 0, p: String(r[iP]).trim(), o: i }));
        if (!confirm(`استبدال المشجرة بـ ${L.length} اسماً من الملف؟`)) return;
        T.data.people = L; index(); if (await save("استيراد من Excel: " + L.length)) { T.tab = "tree"; render(); }
      } catch (e) { alert("تعذّر قراءة الملف: " + e.message); }
    }; r.readAsArrayBuffer(f); });
  };

  // ---------- الصفحة والتبويب ----------
  const css = document.createElement("style");
  css.textContent = `.tr-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:6px 0}.tr-stat{background:#F7FAF7;border:1.5px solid #D6E2D7;border-radius:14px;padding:9px 10px;text-align:center}.tr-stat span{display:block;font-size:.78rem;font-weight:800;color:var(--muted)}.tr-stat b{font-size:1.35rem;color:var(--primary-dark)}.tr-stat.m b{color:#1D4F91}.tr-stat.f b{color:#A23B72}.tr-stat.d{background:#F6F4EF}.tr-stat.d b{color:#6B5B3E}.tr-stat.ok b{color:#1E6B3A}
  .tr-meta{font-size:.78rem;color:var(--muted);text-align:left;min-height:1em}
  .tr-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.tr-bar #trQ{flex:1;min-width:200px}.tr-bar select{width:auto}
  .tr-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:.78rem;font-weight:700;color:var(--muted);margin:4px 0 6px}.tr-legend .m{color:#1D4F91}.tr-legend .f{color:#A23B72}.tr-legend .d{color:#8A6A00}
  .tr-tree,.tr-tree ul{list-style:none;margin:0;padding:0}.tr-tree ul{margin-inline-start:14px;padding-inline-start:10px;border-inline-start:2px solid #DCE6DC}
  .tr-row{display:flex;align-items:center;gap:6px;padding:2px 0;border-radius:8px}.tr-row.hl{background:#FFF3C4;transition:background .3s}
  .tr-tg{width:24px;height:24px;flex:none;border:1.5px solid #C9D8CA;background:#fff;border-radius:7px;font-weight:900;cursor:pointer;color:var(--primary-dark);line-height:1}.tr-tg0{width:24px;flex:none}
  .tr-nm{border:none;background:none;font-family:inherit;font-weight:800;font-size:.95rem;color:#1D4F91;cursor:pointer;padding:3px 2px;text-align:right}.f>.tr-row .tr-nm{color:#A23B72;font-weight:700}.d>.tr-row .tr-nm{color:#7A6A4F}
  .tr-dot{color:#B08A1E;font-size:.8rem}.tr-c{background:#EEF5EE;color:#1E6B3A;border-radius:999px;padding:0 7px;font-weight:800;font-size:.72rem}
  .tr-res{display:flex;flex-direction:column;gap:4px;margin:4px 0}.tr-hit{text-align:right;border:1px solid #E2E8E2;background:#fff;border-radius:10px;padding:7px 10px;font-family:inherit;cursor:pointer;font-weight:700;color:#1D4F91}.tr-hit.f{color:#A23B72}.tr-hit:hover{background:#F2F7F2}
  .tr-card-h{display:flex;gap:12px;align-items:center;background:linear-gradient(160deg,#EAF1FA,#fff);border-radius:14px;padding:10px 12px}.tr-card-h.f{background:linear-gradient(160deg,#F9EAF2,#fff)}.tr-av{font-size:2rem}
  .tr-dead{font-size:.75rem;color:#8A6A00;background:#FBF3DC;border-radius:999px;padding:1px 8px;font-weight:800;vertical-align:middle}
  .tr-nasab{margin:10px 0;background:#FBF7EC;border:1px dashed #D9C892;border-radius:12px;padding:10px 12px;font-weight:800;line-height:1.9}.tr-nasab span{display:block;font-size:.75rem;color:var(--muted)}
  .tr-path{display:flex;flex-wrap:wrap;gap:3px;align-items:center;font-size:.8rem}.tr-path button{border:1px solid #DCE6DC;background:#fff;border-radius:8px;padding:2px 7px;font-family:inherit;cursor:pointer}.tr-path button.on{background:var(--primary);color:#fff}.tr-path i{color:#999;font-style:normal}
  .tr-chips{display:flex;flex-wrap:wrap;gap:5px}.tr-chip{border:1.5px solid #C9D8EA;background:#F4F8FD;color:#1D4F91;border-radius:999px;padding:3px 11px;font-family:inherit;font-weight:700;cursor:pointer}.tr-chip.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-chip.d{opacity:.75}
  .tr-picks{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tr-picked{display:flex;justify-content:space-between;gap:8px;align-items:center;border:1.5px solid #C9D8EA;background:#F4F8FD;border-radius:12px;padding:8px 10px;color:#1D4F91}.tr-picked.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-picked button{border:none;background:none;cursor:pointer;font-weight:900;color:#B42318}
  .tr-kin{margin-top:12px;border:2px solid #C9A646;border-radius:16px;padding:14px;background:#FFFDF6}.tr-kin-t{font-size:1.1rem;line-height:1.9}.tr-kin-t span{background:#2F5233;color:#FFF7DC;border-radius:8px;padding:1px 10px;font-weight:900}.tr-kin-t.sm{font-size:.92rem;margin-top:4px}.tr-kin-t.sm span{background:#EEF5EE;color:#1E6B3A}
  .tr-cols{display:flex;gap:16px;justify-content:center;margin-top:10px;flex-wrap:wrap}.tr-col{display:flex;flex-direction:column;align-items:center;gap:2px}.tr-col i{font-style:normal;color:#999}.tr-k{border:1.5px solid #C9D8EA;background:#F4F8FD;color:#1D4F91;border-radius:10px;padding:4px 12px;font-weight:800}.tr-k.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-k.top{background:#C9A646;color:#1E3821;border-color:#C9A646}.tr-k.me{box-shadow:0 0 0 3px rgba(47,82,51,.25)}
  @media(max-width:640px){.tr-picks{grid-template-columns:1fr}.tr-stats{grid-template-columns:repeat(3,1fr)}.tr-stat b{font-size:1.1rem}.tr-tree ul{margin-inline-start:8px;padding-inline-start:6px}.tr-nm{font-size:.9rem}}`;
  document.head.appendChild(css);

  async function open() {
    $("treeBody").innerHTML = '<div class="tl-muted" style="padding:14px;">⏳ جارٍ تحميل المشجرة...</div>';
    try { await load(); render(); } catch (e) { $("treeBody").innerHTML = `<div class="tl-bad">${E(String(e.message) === "forbidden" ? "المشجرة متاحة للمدير ولجنة التوثيق و الإحصاء فقط." : reqErr(e))}</div>`; }
  }
  const origSV = window.switchView;
  window.switchView = function (v) {
    origSV(v); const tv = $("treeView"), b = $("tabTreeBtn"); if (tv) tv.style.display = v === "tree" ? "block" : "none"; if (b) b.classList.toggle("active", v === "tree");
    if (v === "tree") open();
  };
  async function detect() {
    const b = $("tabTreeBtn"); if (!b) return;
    if (typeof reqMe === "undefined" || !reqMe) { b.style.display = "none"; return; }
    if (reqMe.admin) { b.style.display = ""; return; }
    try { const r = await reqCall({ action: "treeMe" }); b.style.display = r.can ? "" : "none"; } catch (e) { b.style.display = "none"; }
  }
  const origDetect = window.reqDetectMe;
  if (typeof origDetect === "function") window.reqDetectMe = async function () { const r = await origDetect.apply(this, arguments); detect(); return r; };
  setTimeout(detect, 0);
  const origLock = window.lockApp; if (typeof origLock === "function") window.lockApp = function () { const r = origLock.apply(this, arguments); setTimeout(detect, 50); return r; };
  window.treeKinship = kinship; window.treeIndex = () => index();
})();

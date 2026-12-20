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
    { const B = T.data && T.data.branches; if (B && B["العبدالله العبدالله"] && !B["العبدالله بن عبدالله"]) { B["العبدالله بن عبدالله"] = B["العبدالله العبدالله"]; delete B["العبدالله العبدالله"]; T.brRenamed = true; } }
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
  // عدد الذرية حسب الأجيال: الأبناء، الأحفاد، أبناء الأحفاد…
  const genCounts = id => { const out = []; let lv = kids(id); while (lv.length && out.length < 12) { out.push(lv.length); lv = [].concat(...lv.map(x => kids(x.id))); } return out; };
  const GEN_LBL = ["الأبناء والبنات", "الأحفاد", "أبناء الأحفاد", "الجيل الرابع", "الجيل الخامس", "الجيل السادس", "الجيل السابع", "الجيل الثامن", "الجيل التاسع", "الجيل العاشر", "الجيل 11", "الجيل 12"];
  // المواليد والإضافات الجديدة: أُضيف خلال آخر سنة، أو وُلد في السنة الهجرية الحالية أو الماضية
  const isNew = p => { if (p.a0) { const t = Date.parse(p.a0); if (!isNaN(t) && Date.now() - t < 365 * 86400000) return true; } return !!(p.by && Number(p.by) >= HY - 1); };
  window.trIsNew = id => !!(T.by[id] && isNew(T.by[id]));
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
    T.data = out.tree || { people: [], rev: 0 }; T.edit = !!out.edit; T.admin = !!out.admin; T.notify = !!out.notify; T.sugNew = out.sugNew || 0; index(); if (T.brRenamed && T.edit) { T.brRenamed = false; setTimeout(() => save("توحيد اسم الفرع: «العبدالله العبدالله» ← «العبدالله بن عبدالله»", true), 800); }
    if (!Object.keys(T.open).length) T.roots.forEach(r => { T.open[r.id] = 1; kids(r.id).forEach(c => { T.open[c.id] = 1; }); });
  }
  async function save(what, silent) {
    const msg = $("trSaveMsg"); if (msg) msg.textContent = "⏳ جارٍ الحفظ...";
    try {
      const out = await reqCall({ action: "treeSave", rev: T.data.rev || 0, people: T.data.people, what, branches: T.data.branches || {}, assign: T.data.assign || {}, cmap: T.data.cmap || {}, cfg: T.data.cfg || {}, silent: !!silent });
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
    const box = $(T.host || "treeBody"); if (!box) return;
    const S = stats(T.data.people);
    $("treeHead").innerHTML = statCards(S) + `<div class="tr-meta">${T.data.at ? `آخر تحديث ${new Date(T.data.at).toLocaleDateString("ar-SA-u-ca-gregory")}${T.data.by ? " — " + E(T.data.by) : ""}` : ""} <span id="trSaveMsg"></span></div>`;
    document.querySelectorAll("#trTabs button").forEach(b => { b.classList.toggle("active", b.dataset.t === T.tab); if (b.dataset.t === "sug") { b.style.display = T.edit ? "" : "none"; b.innerHTML = "✉️ الاقتراحات" + (T.sugNew ? ` <b class="adm-badge">${T.sugNew}</b>` : ""); } if (b.dataset.t === "tools" || b.dataset.t === "review" || b.dataset.t === "quality") b.style.display = T.edit ? "" : "none"; if (b.dataset.t === "contrib" || b.dataset.t === "admin" || b.dataset.t === "join") b.style.display = T.admin ? "" : "none"; });
    if (T.tab === "tree") return renderTree();
    if (T.tab === "kin") return renderKin();
    if (T.tab === "stats") return renderStats();
    if (T.tab === "sug") return renderSug();
    if (T.tab === "tools") return renderTools();
    if (T.tab === "review") return renderReview();
    if (T.tab === "dir") return renderDir();
    if (T.tab === "arc") return renderArchive();
    if (T.tab === "contrib") return renderContrib();
    if (T.tab === "quality") return renderQuality();
    if (T.tab === "admin") return renderAdmin();
    if (T.tab === "join") return renderJoin();
  }
  window.trTab = t => { T.tab = t; render(); };
  // تلوين غصن شخص وكل ذريته في الشجرة المرسومة
  window.trBranchHl = id => {
    const D = descList(id); trClose(); T.tab = "tree"; if (T.view === "list") T.view = "draw";
    T.hl = {}; chain(id).forEach(x => { T.hl[x.id] = 1; }); D.forEach(x => { T.hl[x.id] = 1; }); T.sel = id; T.kA = null;
    if (!T.full) { T.dopen = T.dopen || {}; chain(id).forEach(x => { T.dopen[x.id] = 1; }); D.forEach(x => { if (kids(x.id).length) T.dopen[x.id] = 1; }); }
    T.dv = null; render();
    setTimeout(() => { const L = T.dL; if (!L || !$("trdSvg")) return; const N = [id].concat(D.map(x => x.id)).map(k => L.pos[k]).filter(Boolean); if (!N.length) return;
      const xs = N.map(n => n.X), ys = N.map(n => n.Y), x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + DW + 40, y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + DH + 40, B = dBox();
      const sc = Math.max(0.05, Math.min(1.1, (B.w - 20) / (x1 - x0), (B.h - 140) / (y1 - y0))); T.dv = { s: sc, tx: (B.w - (x1 + x0) * sc) / 2, ty: (B.h + 30 - (y1 + y0) * sc) / 2 }; dApply(); }, 60);
  };
  // صورة جاهزة لمكان الشخص في الشجرة (طريقه إلى الجد الأعلى) للمشاركة في الواتساب
  window.trShare = id => {
    const p = T.by[id]; if (!p) return;
    const keep = { full: T.full, dopen: T.dopen, hl: T.hl, sel: T.sel, dL: T.dL };
    let F;
    try { T.full = false; T.dopen = {}; T.hl = {}; chain(id).forEach(x => { if (x.id !== id) T.dopen[x.id] = 1; T.hl[x.id] = 1; }); T.sel = id; T.dL = dLayout(); F = fullSvg(); }
    finally { Object.assign(T, keep); }
    const svg = F.svg.replace(/<image[^>]*\/>/g, "").replace(/<clipPath[^>]*>.*?<\/clipPath>/g, ""), sc = Math.max(0.5, Math.min(2, 5000 / Math.max(F.W, F.H))), img = new Image();
    sheet(`<h3>📤 مكان ${E(p.n)} في الشجرة</h3><p class="tl-muted">${E(treeNasab(id))}</p><div id="trShImg" class="tl-muted">⏳ جارٍ تجهيز الصورة…</div>`);
    img.onload = () => { const c = document.createElement("canvas"); c.width = Math.round(F.W * sc); c.height = Math.round(F.H * sc); const g = c.getContext("2d"); g.scale(sc, sc); g.drawImage(img, 0, 0);
      c.toBlob(b => { const box = $("trShImg"); if (!box || !b) return; const url = URL.createObjectURL(b), nm = "مكان_" + p.n + "_في_مشجرة_آل_شعيبي.png"; T.shareFile = new File([b], nm, { type: "image/png" });
        box.className = ""; box.innerHTML = `<img src="${url}" alt="" style="width:100%;max-height:52vh;object-fit:contain;border:1px solid #DDE5DA;border-radius:12px;background:#F6FAF2"><div class="evr-nm-a" style="margin-top:10px;">${navigator.canShare && navigator.canShare({ files: [T.shareFile] }) ? '<button type="button" class="btn-action btn-gold" onclick="trShareGo()">📤 مشاركة (واتساب وغيره)</button>' : ""}<a class="btn-action btn-outline" href="${url}" download="${E(nm)}">⬇️ تنزيل الصورة</a></div>`; }, "image/png"); };
    img.onerror = () => { const box = $("trShImg"); if (box) box.textContent = "تعذّر إنشاء الصورة."; };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
  window.trShareGo = () => { const f = T.shareFile; if (!f) return; navigator.share({ files: [f], title: "مشجرة أسرة آل شعيبي", text: "مكاني في مشجرة أسرة آل شعيبي بالأحساء 🌳" }).catch(() => {}); };
  // قائمة المتوفين للدعاء — مرتبة حسب الفروع، جاهزة للطباعة
  window.trDua = () => {
    const D = T.data.people.filter(p => p.d), G = {};
    D.forEach(p => { const b = treeBranchOf(p.id) || "الأجداد والفروع الأخرى"; (G[b] = G[b] || []).push(p); });
    const order = Object.keys(G).sort((a, b) => (a === "الأجداد والفروع الأخرى") - (b === "الأجداد والفروع الأخرى") || a.localeCompare(b, "ar"));
    const w = window.open("", "_blank"); if (!w) { alert("اسمح بفتح النوافذ المنبثقة ثم أعد المحاولة."); return; }
    w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ذكرى الراحلين — أسرة آل شعيبي</title><style>@page{size:A4;margin:14mm}body{font-family:Tahoma,Arial;color:#1E2A1F;margin:0}h1{text-align:center;color:#2F5233;margin:0 0 4px;font-size:24px}.sub{text-align:center;color:#8C6E2A;font-size:15px;margin-bottom:14px}.dua{border:2px solid #C9A646;border-radius:14px;padding:12px 16px;text-align:center;font-size:16px;line-height:2;background:#FFFBEE;margin-bottom:16px}h2{background:#2F5233;color:#F3E3B2;font-size:16px;padding:6px 12px;border-radius:8px;margin:16px 0 8px;break-after:avoid}ol{columns:2;column-gap:28px;margin:0;padding-right:22px;font-size:13.5px;line-height:1.9}li{break-inside:avoid}.c{color:#777;font-size:12px}.f{text-align:center;color:#777;font-size:11px;margin-top:18px}</style></head><body>
      <h1>🤲 ذكرى الراحلين من أسرة آل شعيبي بالأحساء</h1><div class="sub">${D.length} من الآباء والأجداد والأمهات — رحمهم الله جميعاً</div>
      <div class="dua">اللهم اغفر لهم وارحمهم، وعافهم واعفُ عنهم، وأكرم نُزُلهم، ووسّع مدخلهم، واغسلهم بالماء والثلج والبرد،<br>ونقّهم من الخطايا كما يُنقّى الثوب الأبيض من الدنس، واجمعنا بهم في جنات النعيم.</div>
      ${order.map(b => `<h2>${E(b)} <span class="c" style="color:#E2C77E">(${G[b].length})</span></h2><ol>${G[b].sort((x, y) => (T.gen[x.id] || 0) - (T.gen[y.id] || 0)).map(p => `<li>${E(treeNasab(p.id, 3))}</li>`).join("")}</ol>`).join("")}
      <div class="f">من مشجرة أسرة آل شعيبي بالأحساء — ${new Date().toLocaleDateString("ar-SA-u-ca-islamic-umalqura")}</div><script>setTimeout(()=>print(),500)<\/script></body></html>`); w.document.close();
  };
  // أحدث المواليد والإضافات (للصفحة الرئيسية وتبويب الإحصاءات)
  const newList = () => T.data.people.filter(isNew).sort((a, b) => String(b.a0 || "").localeCompare(String(a.a0 || "")) || (Number(b.by) || 0) - (Number(a.by) || 0));
  window.trNewborns = async () => { if (!T.data || !T.data.people) await load(); return newList().map(p => ({ id: p.id, n: p.n, f: isF(p), nasab: treeNasab(p.id, 3), by: p.by || "", a0: p.a0 || "" })); };
  window.trOpenPerson = async id => { if (typeof switchView === "function") switchView("tree"); setTimeout(() => { if (T.by[id]) trPerson(id); }, 600); };
  // طلبات التسجيل وربط المساهمين انتقلت إلى «لوحة التحكم» (ليست من تبويبات المشجرة)
  window.trMembers = async t => {
    T.host = "admMemBody"; T.tab = t || T.memTab || "join"; T.memTab = T.tab;
    document.querySelectorAll("#admMemTabs button").forEach(b => b.classList.toggle("active", b.dataset.t === T.tab));
    const box = $("admMemBody"); if (!box) return;
    if (!T.data || !T.data.people) { box.innerHTML = '<div class="tl-muted" style="padding:12px">⏳ جارٍ التحميل…</div>'; try { await load(); } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; } }
    render();
  };

  // --- الشجرة القابلة للطي ---
  function node(p) {
    const k = kids(p.id), op = T.open[p.id], hide = (T.filter === "dead" && !p.d && !descList(p.id).some(x => x.d)) || (T.filter === "f" && !isF(p) && !descList(p.id).some(isF)) || (T.filter === "rev" && isRev(p) && !descList(p.id).some(x => !isRev(x)));
    if (hide) return "";
    return `<li class="${isF(p) ? "f" : "m"}${p.d ? " d" : ""}" data-id="${p.id}"><div class="tr-row">${k.length ? `<button type="button" class="tr-tg" onclick="trToggle('${p.id}')">${op ? "−" : "+"}</button>` : '<span class="tr-tg0"></span>'}
      <button type="button" class="tr-nm" onclick="trPerson('${p.id}')">${isF(p) ? "♀" : "♂"} ${E(p.n)}</button>${p.d ? '<span class="tr-dot" title="متوفى">✦</span>' : ""}${k.length ? `<small class="tr-c">${T.desc[p.id]}</small>` : ""}</div>
      ${k.length && op ? `<ul>${k.map(node).join("")}</ul>` : ""}</li>`;
  }
  function renderTree() {
    const box = $(T.host || "treeBody");
    if (!T.data.people.length) { box.innerHTML = `<div class="tl-muted" style="padding:14px;">لا توجد أسماء بعد.${T.edit ? " أضفها من «أدوات المشجرة»." : ""}</div>`; return; }
    if (T.view !== "list") return renderDraw();
    box.innerHTML = `${viewSwitch()}<div class="tr-bar"><input class="rec-input" id="trQ" placeholder="🔍 ابحث بالاسم الثلاثي أو الرباعي…" oninput="trSearch(this.value)" autocomplete="off">
      <select class="rec-input" onchange="TREE.filter=this.value;renderTreeList()"><option value="all">الكل</option><option value="dead" ${T.filter === "dead" ? "selected" : ""}>المتوفون فقط</option><option value="f" ${T.filter === "f" ? "selected" : ""}>الإناث فقط</option><option value="rev" ${T.filter === "rev" ? "selected" : ""}>غير المراجَع</option></select>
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
    if (T.view !== "list") { if (!$("trdSvg")) renderTree(); trdGo(id); return; }
    chain(id).slice(1).forEach(a => { T.open[a.id] = 1; }); renderTreeList();
    const el = document.querySelector(`#trList li[data-id="${id}"] > .tr-row`); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("hl"); setTimeout(() => el.classList.remove("hl"), 2500); }
    trPerson(id);
  };

  // --- بطاقة الشخص ---
  window.trPerson = id => {
    const p = T.by[id]; if (!p) return; const L = chain(id), f = T.by[p.p], sib = f ? kids(f.id).filter(x => x.id !== id) : [], K = kids(id), D = descList(id), S = stats(D);
    const chip = x => `<button type="button" class="tr-chip ${isF(x) ? "f" : ""}${x.d ? " d" : ""}" onclick="trPerson('${x.id}')">${E(x.n)}${x.d ? " ✦" : ""}</button>`;
    sheet(`<div class="tr-card-h ${isF(p) ? "f" : ""}"><div class="tr-av">${p.ph ? `<img src="${p.ph}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : isF(p) ? "👩" : "👨"}</div><div><h3 style="margin:0;">${E(p.n)} ${rahma(p)}</h3><small>الجيل ${T.gen[id] || "?"} · ${isF(p) ? "أنثى" : "ذكر"}${p.d ? (isF(p) ? " · متوفاة" : " · متوفى") : ""}</small></div></div>
      <div class="tr-nasab"><span>النسب</span>${E(treeNasab(id))}</div><div style="margin:-4px 0 8px;">${revBadge(p)}${p.by ? ` <span class="tr-badge">مواليد ${p.by}هـ — ${HY - p.by} سنة</span>` : ""}${treeBranchOf(id) ? ` <span class="tr-badge">الفرع: ${E(treeBranchOf(id))}</span>` : ""}</div>
      <div class="tr-path">${L.slice().reverse().map(a => `<button type="button" onclick="trPerson('${a.id}')" class="${a.id === id ? "on" : ""}">${E(a.n)}</button>`).join("<i>›</i>")}</div>
      ${f ? `<div class="evn-sub">الإخوة والأخوات (${sib.length})</div><div class="tr-chips">${sib.map(chip).join("") || '<span class="tl-muted">—</span>'}</div>` : ""}
      <div class="evn-sub">الأبناء (${K.filter(x => !isF(x)).length}) والبنات (${K.filter(isF).length})</div><div class="tr-chips">${K.map(chip).join("") || '<span class="tl-muted">لا يوجد مسجّل</span>'}</div>
      ${D.length ? `<div class="evn-sub">الذرية المسجلة (${D.length})</div>${statCards(S)}<div class="tr-gens">${genCounts(id).map((n, i) => `<span><b>${n}</b>${GEN_LBL[i]}</span>`).join("")}</div>` : ""}
      ${isNew(p) ? `<p style="margin:4px 0;"><span class="tr-badge" style="background:#E7F6DD;color:#24561F;">🌱 ${p.by && Number(p.by) >= HY - 1 ? "من المواليد الجدد" : "أُضيف حديثاً"}</span></p>` : ""}
      ${p.nt ? `<p class="tl-muted">📝 ${E(p.nt)}</p>` : ""}
      ${p.tel && p.telOk ? `<p style="margin:6px 0;">📞 <a href="tel:${E(p.tel)}" dir="ltr">${E(p.tel)}</a> · <a href="https://wa.me/${E(waNum(p.tel))}" target="_blank" rel="noopener">واتساب</a></p>` : ""}
      ${(p.ar || []).length ? `<div class="evn-sub">📜 الوثائق والصور (${p.ar.length})</div><div class="tr-chips">${p.ar.map((a, i) => `<button type="button" class="tr-chip" onclick="trArOpen('${id}',${i})">${/pdf/.test(a.mime || "") ? "📄" : "🖼️"} ${E(a.t)}</button>`).join("")}</div>` : ""}
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-outline" onclick="trSetMe('${id}')">📍 هذا أنا</button><button type="button" class="btn-action btn-gold" onclick="trKinFrom('${id}')">🔗 صلة القرابة بشخص آخر</button><button type="button" class="btn-action btn-outline" onclick="trClose();trTab('tree');setTimeout(()=>trGo('${id}'),50)">🌳 موقعه في الشجرة</button>${D.length ? `<button type="button" class="btn-action btn-outline" onclick="trBranchHl('${id}')">🌿 تلوين ذريته</button>` : ""}<button type="button" class="btn-action btn-outline" onclick="trShare('${id}')">📤 مشاركة مكانه</button>
      ${T.edit ? `<button type="button" class="btn-action btn-outline" onclick="trDeadOne('${id}')">🤲 ${p.d ? "إلغاء الوفاة" : (isF(p) ? "متوفاة" : "متوفى")}</button><button type="button" class="btn-action btn-outline" onclick="trEdit('${id}')">✏️ تعديل</button><button type="button" class="btn-action btn-outline" onclick="trAddKid('${id}')">➕ إضافة ابن/بنت</button>${p.r ? `<button type="button" class="btn-action btn-outline" onclick="trUnmark('${id}')">↩️ إلغاء المراجعة</button>` : p.v ? "" : `<button type="button" class="btn-action btn-green" onclick="trMark('${id}')">✔️ تأكيد الاسم والنسب</button>`}${D.length ? `<button type="button" class="btn-action btn-outline" onclick="if(confirm('تأكيد مراجعة ${D.length + 1} اسماً (هو وذريته)؟'))trMark('${id}',1)">✔️ تأكيد ذريته كلها</button>` : ""}` : ""}${K.length ? `<button type="button" class="btn-action btn-outline" onclick="trChart('${id}')">🖼️ رسم الذرية</button>` : ""}<button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`, true);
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
    const box = $(T.host || "treeBody");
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
    const box = $(T.host || "treeBody"), byGen = {};
    T.data.people.forEach(p => { const g = T.gen[p.id] || 0; (byGen[g] = byGen[g] || []).push(p); });
    const lvl = T.lvl || defLvl(), heads = T.data.people.filter(p => T.gen[p.id] === lvl && !isF(p) && T.desc[p.id] > 0);
    const row = (lab, o) => `<tr><td>${lab}</td><td class="n">${o.all}</td><td class="n">${o.m}</td><td class="n">${o.f}</td><td class="n">${o.alive}</td><td class="n">${o.dm}</td><td class="n">${o.df}</td></tr>`;
    const th = "<tr><th></th><th>الإجمالي</th><th>ذكور</th><th>إناث</th><th>أحياء</th><th>ذكور متوفون</th><th>إناث متوفيات</th></tr>";
    box.innerHTML = `<div class="evn-sub">حسب الفروع</div><label class="tl-muted">الفرع = ذرية الجد في الجيل <select class="rec-input" style="width:auto;display:inline-block" onchange="TREE.lvl=Number(this.value);trTab('stats')">${[2, 3, 4, 5, 6].map(g => `<option ${g === lvl ? "selected" : ""}>${g}</option>`).join("")}</select></label>
      <div class="tl-tw"><table class="tl-t"><thead>${th}</thead><tbody>${heads.map(h => row(`<a href="#" onclick="trPerson('${h.id}');return false;">${E(treeNasab(h.id, 2))}</a>`, stats([h].concat(descList(h.id))))).join("")}</tbody></table></div>
      <div class="evn-sub">حسب الأجيال</div><div class="tl-tw"><table class="tl-t"><thead>${th}</thead><tbody>${Object.keys(byGen).sort((a, b) => a - b).map(g => row("الجيل " + g, stats(byGen[g]))).join("")}</tbody></table></div>
      <div class="evn-sub">🌱 أحدث المواليد والإضافات (آخر سنة)</div>${(() => { const N = newList(); return N.length ? `<div class="tr-chips">${N.slice(0, 60).map(p => `<button type="button" class="tr-chip ${isF(p) ? "f" : ""}" onclick="trPerson('${p.id}')">🌱 ${E(treeNasab(p.id, 3))}${p.by ? ` <small>${p.by}هـ</small>` : ""}</button>`).join("")}</div>` : '<p class="tl-muted">لا توجد إضافات خلال السنة الأخيرة.</p>'; })()}
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="trXlsxAsk()">📥 Excel بالأسماء والنسب</button><button type="button" class="btn-action btn-gold" onclick="trDua()">🤲 قائمة المتوفين للدعاء (طباعة)</button></div>`;
  }
  function defLvl() { let g = 1; while (g < 6) { const L = T.data.people.filter(p => T.gen[p.id] === g && !isF(p) && T.desc[p.id] > 0); if (L.length >= 4) return g; g++; } return 3; }
  window.trXlsx = women => loadSheetJS(() => {
    const rows = [["الرقم", "الاسم", "النسب الكامل", "الجنس", "الحالة", "الجيل", "اسم الأب (الرقم)", "عدد الأبناء", "عدد البنات", "ملاحظة"]];
    const walk = p => { const K = kids(p.id); if (!women && isF(p)) return; rows.push([p.id, p.n, treeNasab(p.id), isF(p) ? "أنثى" : "ذكر", p.d ? (isF(p) ? "متوفاة" : "متوفى") : "", T.gen[p.id], p.p || "", K.filter(x => !isF(x)).length, K.filter(isF).length, p.nt || ""]); K.forEach(walk); };
    T.roots.forEach(walk);
    const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet(rows); ws["!cols"] = [{ wch: 14 }, { wch: 16 }, { wch: 70 }, { wch: 6 }, { wch: 8 }, { wch: 6 }, { wch: 14 }, { wch: 8 }, { wch: 8 }, { wch: 30 }]; wb.Workbook = { Views: [{ RTL: true }] };
    XLSX.utils.book_append_sheet(wb, ws, "المشجرة"); XLSX.writeFile(wb, women ? "مشجرة_أسرة_الشعيبي_كاملة.xlsx" : "مشجرة_أسرة_الشعيبي.xlsx");
  });

  // --- التعديل ---
  window.trEdit = id => {
    const p = T.by[id]; T.newPh = undefined;
    sheet(`<h3>✏️ تعديل: ${E(treeNasab(id, 3))}</h3>
      <div class="evr-nm-g"><label class="evr-nm-f"><span>الاسم</span><input class="rec-input" id="teN" value="${E(p.n)}"></label>
      <label class="evr-nm-f"><span>الجنس</span><select class="rec-input" id="teG"><option value="m">ذكر</option><option value="f" ${isF(p) ? "selected" : ""}>أنثى</option></select></label>
      <label class="evr-nm-f"><span>الحالة</span><select class="rec-input" id="teD"><option value="0">على قيد الحياة</option><option value="1" ${p.d ? "selected" : ""}>متوفى / متوفاة</option></select></label>
      <label class="evr-nm-f"><span>الترتيب بين إخوته</span><input class="rec-input" id="teO" type="number" value="${p.o || 0}"></label><label class="evr-nm-f"><span>سنة الميلاد (هجري، اختياري)</span><input class="rec-input" id="teBy" type="number" inputmode="numeric" min="1300" max="1500" placeholder="مثال: 1415" value="${p.by || ""}"></label></div>
      <label class="evr-nm-f" style="margin-top:8px;"><span>ملاحظة</span><input class="rec-input" id="teT" value="${E(p.nt || "")}"></label>
      <div class="evr-nm-g" style="margin-top:8px;"><label class="evr-nm-f"><span>📷 صورة شخصية (اختياري)</span><input class="rec-input" type="file" accept="image/*" onchange="trPhoto(this)"><span id="tePhMsg" class="tl-muted">${p.ph ? `<img src="${p.ph}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;vertical-align:middle"> <a href="#" onclick="TREE.newPh='';this.parentNode.textContent='ستُحذف الصورة عند الحفظ';return false;">حذف الصورة</a>` : ""}</span></label>
      ${isF(p) ? "" : `<label class="evr-nm-f"><span>📞 رقم الجوال (للدليل)</span><input class="rec-input" id="teTel" dir="ltr" inputmode="tel" value="${E(p.tel || "")}" placeholder="05xxxxxxxx"><label style="font-size:12.5px;display:flex;gap:6px;align-items:center;margin-top:4px"><input type="checkbox" id="teTelOk" ${p.telOk ? "checked" : ""}> صاحب الرقم وافق على ظهوره في دليل التواصل</label></label>`}</div>
      ${T.edit ? `<label class="evr-nm-f" style="margin-top:8px;"><span>📜 إضافة وثيقة/صورة قديمة للأرشيف</span><input class="rec-input" id="teArT" placeholder="عنوان الوثيقة (مثال: صك 1390هـ)"><input class="rec-input" type="file" accept="image/*,application/pdf" onchange="trArUp('${id}',this)" style="margin-top:4px"><span id="teArMsg" class="tl-muted"></span></label>` : ""}
      <label class="evr-nm-f" style="margin-top:8px;"><span>نقله تحت أب آخر (اكتب اسم الأب الجديد)</span><input class="rec-input" id="teP" oninput="trMoveQ(this.value)" placeholder="اتركه فارغاً لعدم النقل"><div id="teRes" class="tr-res"></div></label>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="trEditSave('${id}')">💾 حفظ</button>${kids(id).length ? "" : `<button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="trDel('${id}')">🗑️ حذف</button>`}<button type="button" class="btn-action btn-outline" onclick="trPerson('${id}')">رجوع</button></div>`);
  };
  window.trMoveQ = q => { T.moveTo = null; $("teRes").innerHTML = (q.trim() ? find(q, 8) : []).filter(p => !isF(p)).map(p => `<button type="button" class="tr-hit" onclick="TREE.moveTo='${p.id}';document.getElementById('teP').value=this.textContent;document.getElementById('teRes').innerHTML=''">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  window.trEditSave = async id => {
    const p = T.by[id], n = $("teN").value.trim(); if (!n) return;
    if (T.moveTo && chain(T.moveTo).some(a => a.id === id)) { alert("لا يمكن نقله تحت أحد ذريته."); return; }
    const old = treeNasab(id, 2), wasD = !!p.d; let nt = $("teT").value.trim();
    if (n !== p.n && /قراءة الاسم تحتاج تأكيد|الاسم غير واضح/.test(nt)) nt = ""; // صُحّح الاسم فتسقط علامة «يحتاج تأكيد»
    Object.assign(p, { n, g: $("teG").value, d: $("teD").value === "1" ? 1 : 0, o: Number($("teO").value) || 0, nt }); if (T.moveTo) p.p = T.moveTo;
    { const by = Number($("teBy").value); if (by >= 1300 && by <= 1500) p.by = Math.round(by); else delete p.by; }
    if (T.newPh !== undefined) { if (T.newPh) p.ph = T.newPh; else delete p.ph; }
    if ($("teTel")) { const tel = $("teTel").value.replace(/[^\d+]/g, ""); if (tel) { p.tel = tel; p.telOk = $("teTelOk").checked ? 1 : 0; } else { delete p.tel; delete p.telOk; } }
    index(); if (await save("تعديل " + old)) { render(); if (!wasD && p.d) shareMsg(p, "dead"); else trPerson(id); }
  };
  const waNum = t => { let d = String(t || "").replace(/\D/g, ""); if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1); return d; };
  // صورة الشخص: تُصغّر إلى 112 بكسل وتُحفظ داخل بيانات المشجرة
  window.trPhoto = inp => {
    const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const S = 112, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d"), m = Math.min(im.width, im.height);
      g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); T.newPh = c.toDataURL("image/jpeg", 0.72);
      $("tePhMsg").innerHTML = `<img src="${T.newPh}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;vertical-align:middle"> ستُحفظ عند الضغط على «حفظ»`; }; im.src = r.result; };
    r.readAsDataURL(f);
  };
  // الأرشيف: وثائق وصور قديمة تُرفع إلى Drive وتُربط بالشخص
  window.trArUp = async (id, inp) => {
    const f0 = inp.files && inp.files[0]; inp.value = ""; if (!f0) return; const t = ($("teArT").value || "").trim() || f0.name.replace(/\.[^.]+$/, "");
    if (!/^image\/|application\/pdf/.test(f0.type)) { alert("الملف يجب أن يكون صورة أو PDF."); return; }
    const msg = $("teArMsg"); msg.textContent = "⏳ جارٍ الرفع...";
    try {
      const f = await shrinkImage(f0); if (f.size > 9 * 1024 * 1024) { msg.textContent = "حجم الملف أكبر من 9 ميجابايت."; return; }
      const out = await reqCall({ action: "treeUpload", name: t + " — " + treeNasab(id, 2) + " — " + f.name, mime: f.type, data: await fileToBase64(f), desc: treeNasab(id, 3) + " — " + t });
      const p = T.by[id]; p.ar = (p.ar || []).concat([{ id: out.file.id, t, mime: out.file.mime || f.type, at: new Date().toISOString().slice(0, 10) }]);
      if (await save("أرشيف: " + t + " — " + p.n, true)) { msg.textContent = "✅ أُضيفت للأرشيف"; $("teArT").value = ""; }
    } catch (e) { msg.textContent = "تعذّر الرفع: " + (e && e.message); }
  };
  window.trArOpen = async (id, i) => {
    const a = ((T.by[id] || {}).ar || [])[i]; if (!a) return;
    sheet(`<h3>📜 ${E(a.t)}</h3><p class="tl-muted">${E(treeNasab(id, 3))}${a.at ? " · " + E(a.at) : ""}</p><div id="trArV" style="min-height:120px">⏳ جارٍ التحميل...</div>
      <div class="evr-nm-a" style="margin-top:10px;">${T.edit ? `<button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="trArDel('${id}',${i})">🗑️ حذف من الأرشيف</button>` : ""}<button type="button" class="btn-action btn-outline" onclick="trPerson('${id}')">رجوع</button></div>`, true);
    try {
      const out = await reqCall({ action: "treeFile", id: a.id });
      const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(out.data), c => c.charCodeAt(0))], { type: out.mime || a.mime }));
      $("trArV").innerHTML = /pdf/.test(out.mime || a.mime) ? `<iframe src="${url}" style="width:100%;height:65vh;border:0"></iframe>` : `<img src="${url}" alt="" style="max-width:100%;border-radius:10px">`;
    } catch (e) { $("trArV").innerHTML = `<b style="color:#B42318">تعذّر فتح الملف: ${E(e && e.message)}</b>`; }
  };
  window.trArDel = async (id, i) => { const p = T.by[id], a = p.ar[i]; if (!confirm(`حذف «${a.t}» من الأرشيف؟`)) return; p.ar.splice(i, 1); if (!p.ar.length) delete p.ar; if (await save("حذف من الأرشيف: " + a.t, true)) trPerson(id); };
  function renderArchive() {
    const L = []; T.data.people.forEach(p => (p.ar || []).forEach((a, i) => L.push({ p, a, i })));
    L.sort((x, y) => String(y.a.at || "").localeCompare(String(x.a.at || "")));
    $(T.host || "treeBody").innerHTML = `<p class="tl-muted">وثائق وصور الأسرة القديمة مرتبطة بأصحابها في المشجرة.${T.edit ? " للإضافة: افتح بطاقة الشخص ← ✏️ تعديل ← «إضافة وثيقة/صورة للأرشيف» (للوثائق العامة استخدم جد الأسرة)." : ""}</p>
      ${L.length ? `<div class="tr-arc">${L.map(x => `<button type="button" onclick="trArOpen('${x.p.id}',${x.i})"><span>${/pdf/.test(x.a.mime || "") ? "📄" : "🖼️"}</span><b>${E(x.a.t)}</b><small>${E(treeNasab(x.p.id, 2))}${x.a.at ? " · " + E(x.a.at) : ""}</small></button>`).join("")}</div>` : `<div class="tl-muted" style="padding:30px;text-align:center">لا توجد وثائق بعد.</div>`}`;
  }
  function renderDir() {
    const q = nk(T.dirQ || ""), L = T.data.people.filter(p => p.tel && p.telOk && !p.d && (!q || nk(treeNasab(p.id, 3)).includes(q)));
    L.sort((a, b) => treeNasab(a.id, 3).localeCompare(treeNasab(b.id, 3), "ar"));
    const pend = T.edit ? T.data.people.filter(p => p.tel && !p.telOk).length : 0;
    $(T.host || "treeBody").innerHTML = `<p class="tl-muted">أرقام أفراد الأسرة الذين وافقوا على ظهورها فقط. ${T.edit ? "لإضافة رقم: بطاقة الشخص ← ✏️ تعديل ← رقم الجوال + علامة الموافقة." : ""}${pend ? ` <b>(${pend} رقماً محفوظاً بلا موافقة لا يظهر)</b>` : ""}</p>
      <input class="rec-input" placeholder="🔍 ابحث بالاسم…" value="${E(T.dirQ || "")}" oninput="TREE.dirQ=this.value;clearTimeout(TREE.dirT);TREE.dirT=setTimeout(()=>{trTab('dir');const i=document.querySelector('#treeBody input');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250)">
      <div class="tr-dir">${L.map(p => `<div><button type="button" class="tr-dn" onclick="trPerson('${p.id}')">${p.ph ? `<img src="${p.ph}" alt="">` : "👨"}<b>${E(treeNasab(p.id, 3))}</b></button><a class="trd-btn" href="tel:${E(p.tel)}">📞</a><a class="trd-btn" href="https://wa.me/${E(waNum(p.tel))}" target="_blank" rel="noopener">💬</a></div>`).join("") || '<div class="tl-muted" style="padding:20px;text-align:center">لا توجد أرقام بعد.</div>'}</div>`;
  }
  // ===================== تطويرات (19 ديسمبر — 2) =====================
  const HY = (() => { try { return Number(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", timeZone: "Asia/Riyadh" }).format(new Date()).replace(/\D/g, "")) || 1448; } catch (e) { return 1448; } })();
  const ageOf = p => p && p.by ? HY - Number(p.by) : null;
  const isAdm = () => !!T.admin;
  const headsMap = () => { const H = {}; Object.entries((T.data && T.data.branches) || {}).forEach(([nm, id]) => { if (T.by[id]) H[id] = nm; }); return H; };
  const branchName = id => { const H = headsMap(); let x = T.by[id], g = 0; while (x && g++ < 60) { if (H[x.id]) return H[x.id]; x = T.by[x.p]; } return ""; };
  const dl = (rows, name) => loadSheetJS(() => { const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet(rows); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "البيانات"); XLSX.writeFile(wb, name); });

  // ---------- 1) المساهمون والمشجرة + الرجال المكلّفون ----------
  const stripTok = s => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").split(/\s+/).filter(w => w && !/^(بن|بنت|ابن|ال|آل|ال?شعيبي|الشعيبي|شعيبي|العم|الشيخ)$/.test(w));
  function contribNames() {
    const out = []; try { (contribData.menBranches || []).forEach(b => (b.subFamilies || []).forEach(sf => (sf.members || []).forEach(m => out.push({ name: String(m).trim(), branch: b.name, sub: sf.title })))); } catch (e) {}
    return out;
  }
  function autoMatch(name) {
    const tk = stripTok(name); if (tk.length < 2) return { ids: [] };
    const hits = T.data.people.filter(p => !isF(p)).filter(p => { let x = p; for (let i = 0; i < tk.length; i++) { if (!x || nk(x.n) !== nk(tk[i])) return false; x = T.by[x.p]; } return true; });
    const alive = hits.filter(p => !p.d); const ids = (alive.length ? alive : hits).map(p => p.id); return { ids };
  }
  function linkState() {
    const cm = (T.data.cmap = T.data.cmap || {}), L = contribNames(), linked = {}, rows = [];
    L.forEach(c => { const k = nk(c.name); let id = cm[k]; let st = "manual"; if (!id || !T.by[id]) { const m = autoMatch(c.name); id = m.ids.length === 1 ? m.ids[0] : ""; st = m.ids.length === 1 ? "auto" : m.ids.length ? "many" : "none"; c.cands = m.ids; } c.id = id; c.st = id ? st : (c.cands && c.cands.length ? "many" : "none"); if (id) linked[id] = c; rows.push(c); });
    return { rows, linked };
  }
  function obligatedByBranch(withUnknown) {
    const H = headsMap(), R = {}; Object.values(H).forEach(n => { R[n] = { name: n, obl: 0, unk: 0, con: 0, non: [] }; });
    const { linked } = linkState();
    T.data.people.forEach(p => { if (isF(p) || p.d) return; const b = branchName(p.id); if (!b || !R[b]) return; const a = ageOf(p);
      const isObl = a != null ? a >= 18 : !!withUnknown; if (a == null) R[b].unk++; if (!isObl) return; R[b].obl++; if (linked[p.id]) R[b].con++; else R[b].non.push(p); });
    return Object.values(R);
  }
  function renderContrib() {
    const box = $(T.host || "treeBody"), st = linkState(), B = obligatedByBranch(!!T.cwU), un = st.rows.filter(r => !r.id);
    const tot = B.reduce((a, x) => ({ obl: a.obl + x.obl, con: a.con + x.con, unk: a.unk + x.unk }), { obl: 0, con: 0, unk: 0 });
    box.innerHTML = `<p class="tl-muted">يُربط كل اسم في سجل المساهمين (الرجال) بورقته في المشجرة، فتُحسب نسبة المساهمة لكل فرع من المشجرة مباشرة. «المكلَّف» = ذكر على قيد الحياة عمره 18 سنة فأكثر حسب سنة الميلاد (${HY}هـ الآن).</p>
      <div class="tr-stats"><div class="tr-stat"><span>🔗 مربوطون</span><b>${st.rows.length - un.length} / ${st.rows.length}</b></div><div class="tr-stat ok"><span>👨 المكلَّفون</span><b>${tot.obl}</b></div><div class="tr-stat m"><span>✅ مساهمون منهم</span><b>${tot.con}</b></div><div class="tr-stat d"><span>❔ بلا سنة ميلاد</span><b>${tot.unk}</b></div></div>
      <label class="tl-muted"><input type="checkbox" ${T.cwU ? "checked" : ""} onchange="TREE.cwU=this.checked;trTab('contrib')"> احسب الأحياء الذين لا نعرف سنة ميلادهم ضمن المكلَّفين</label>
      <div class="tl-tw" style="margin-top:8px"><table class="tl-t"><thead><tr><th>الفرع</th><th>المكلَّفون</th><th>المساهمون</th><th>النسبة</th><th>غير المساهمين</th><th>بلا سنة ميلاد</th></tr></thead><tbody>${B.map((b, i) => `<tr><td>${E(b.name)}</td><td class="n">${b.obl}</td><td class="n">${b.con}</td><td class="n">${b.obl ? Math.round(b.con / b.obl * 100) + "%" : "—"}</td><td class="n"><a href="#" onclick="trNonList(${i});return false;">${b.non.length}</a></td><td class="n">${b.unk}</td></tr>`).join("")}</tbody></table></div>
      <div class="evr-nm-a" style="margin-top:8px"><button type="button" class="btn-action btn-gold" onclick="trCmapSave()">💾 حفظ الربط</button><button type="button" class="btn-action btn-outline" onclick="trNonXlsx()">📥 غير المساهمين (Excel)</button>${typeof isAdmin !== "undefined" && isAdmin ? `<button type="button" class="btn-action btn-green" onclick="trApplyObl()">📌 اعتماد أعداد المكلَّفين في صفحة المساهمين</button>` : ""}</div>
      <div class="evn-sub">أسماء لم تُربط بعد (${un.length})</div>
      ${un.length ? un.map((r, i) => `<div class="tl-item ${r.st === "many" ? "warn" : "info"}" style="margin-top:6px"><b>${E(r.name)}</b> <small class="tl-muted">${E(r.branch)} — ${E(r.sub)}</small><br>${(r.cands || []).slice(0, 6).map(id => `<button type="button" class="tr-chip" onclick="trCLink(${JSON.stringify(r.name).replace(/"/g, "&quot;")},'${id}')">${E(treeNasab(id, 4))}</button>`).join("")}
        <input class="rec-input" placeholder="ابحث في المشجرة للربط يدوياً…" oninput="trCSearch(this,${i})" style="margin-top:4px"><div id="trCS${i}"></div></div>`).join("") : '<div class="tl-muted">✅ كل الأسماء مربوطة.</div>'}
      <div class="evn-sub">المربوطون</div><div class="tl-tw" style="max-height:300px"><table class="tl-t"><tbody>${st.rows.filter(r => r.id).map(r => `<tr><td>${E(r.name)}</td><td><a href="#" onclick="trPerson('${r.id}');return false;">${E(treeNasab(r.id, 4))}</a></td><td class="c">${r.st === "auto" ? "تلقائي" : "يدوي"} <a href="#" onclick="trCLink(${JSON.stringify(r.name).replace(/"/g, "&quot;")},'');return false;" title="فك الربط">✕</a></td></tr>`).join("")}</tbody></table></div>`;
    T._un = un; T._B = B;
  }
  window.trCLink = (name, id) => { const cm = (T.data.cmap = T.data.cmap || {}), k = nk(name); if (id) cm[k] = id; else cm[k] = "-"; T.cDirty = 1; renderContrib(); };
  window.trCSearch = (inp, i) => { const r = T._un[i]; $("trCS" + i).innerHTML = (inp.value.trim() ? find(inp.value, 8) : []).filter(p => !isF(p)).map(p => `<button type="button" class="tr-hit" onclick='trCLink(${JSON.stringify(r.name)},"${p.id}")'>${E(treeNasab(p.id, 4))}</button>`).join(""); };
  window.trCmapSave = async () => { const st = linkState(); st.rows.forEach(r => { if (r.id && r.st === "auto") T.data.cmap[nk(r.name)] = r.id; }); if (await save("ربط المساهمين بالمشجرة", true)) { T.cDirty = 0; renderContrib(); } };
  window.trNonList = i => { const b = T._B[i]; sheet(`<h3>غير المساهمين — ${E(b.name)} (${b.non.length})</h3><div class="tl-tw" style="max-height:60vh"><table class="tl-t"><tbody>${b.non.map(p => `<tr><td><a href="#" onclick="trPerson('${p.id}');return false;">${E(treeNasab(p.id, 4))}</a></td><td class="c">${p.by ? HY - p.by + " سنة" : "—"}</td></tr>`).join("")}</tbody></table></div><div class="evr-nm-a"><button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`, true); };
  window.trNonXlsx = () => { const rows = [["الفرع", "الاسم الكامل", "سنة الميلاد", "العمر"]]; (T._B || []).forEach(b => b.non.forEach(p => rows.push([b.name, treeNasab(p.id), p.by || "", p.by ? HY - p.by : ""]))); dl(rows, "غير_المساهمين_من_المشجرة.xlsx"); };
  window.trApplyObl = () => {
    const B = T._B || [], list = (contribData.branchesSummary || []); let n = 0;
    if (!confirm(`سيُستبدل عدد «الملزمين» لكل فرع في صفحة المساهمين بعدد المكلَّفين من المشجرة${T.cwU ? " (مع من لا نعرف أعمارهم)" : " (بدون من لا نعرف أعمارهم)"}. متابعة؟`)) return;
    B.forEach(b => { const x = list.find(s => branchKey(s.name) === branchKey(b.name)); if (x && b.obl > 0) { x.obligated = b.obl; n++; } });
    try { recountMen(); portalStore.setItem("shuaibi_contrib_" + activeYear); renderAll(); } catch (e) { alert("تعذّر التحديث: " + e.message); return; }
    alert(`✅ حُدّث ${n} فرعاً في صفحة المساهمين.`);
  };

  // ---------- 2) جودة البيانات ----------
  function renderQuality() {
    const P = T.data.people, issues = [], add = (k, p, t) => issues.push({ k, p, t });
    const keyOf = p => chain(p.id).slice(0, 5).map(x => nk(x.n)).join("|"), seen = {};
    P.forEach(p => { const k = keyOf(p); (seen[k] = seen[k] || []).push(p); });
    Object.values(seen).filter(a => a.length > 1).forEach(a => a.forEach(p => add("dup", p, `مكرر محتمل — ${a.length} بنفس النسب`)));
    P.forEach(p => {
      if (!p.n || p.n.trim().length < 2) add("name", p, "اسم قصير أو فارغ");
      else if (/[A-Za-z0-9]/.test(p.n)) add("name", p, "الاسم فيه حروف لاتينية أو أرقام");
      if (isF(p) && kids(p.id).length) add("fem", p, "أنثى مسجّل تحتها أبناء (المشجرة بالنسب للأب)");
      const f = T.by[p.p]; if (p.by && f && f.by && p.by - f.by < 14) add("by", p, `سنة الميلاد (${p.by}) قريبة جداً من سنة ميلاد الأب (${f.by})`);
      if (p.by && (HY - p.by > 110) && !p.d) add("old", p, `عمره ${HY - p.by} سنة ومسجّل حيّاً`);
      if (!p.d && descList(p.id).some(x => (T.gen[x.id] || 0) - (T.gen[p.id] || 0) >= 4 && !x.d)) add("old", p, "حيّ وله أحفاد من الجيل الرابع — راجع حالة الوفاة");
      if (/تأكيد|غير متأكد|\?/.test(p.nt || "")) add("note", p, "ملاحظة تحتاج تأكيد: " + p.nt);
    });
    const noBy = P.filter(p => !isF(p) && !p.d && !p.by).length;
    const K = { dup: "🔁 تكرار محتمل", name: "🔤 أسماء", fem: "♀ أبناء تحت أنثى", by: "📅 سنوات الميلاد", old: "🤲 حالة الوفاة", note: "📝 ملاحظات" };
    const g = {}; issues.forEach(x => (g[x.k] = g[x.k] || []).push(x));
    $(T.host || "treeBody").innerHTML = `<p class="tl-muted">فحص تلقائي للمشجرة. اضغط على أي اسم لفتح بطاقته وتصحيحه.</p>
      <div class="tr-stats"><div class="tr-stat ${issues.length ? "d" : "ok"}"><span>🩺 ملاحظات</span><b>${issues.length}</b></div><div class="tr-stat"><span>📅 ذكور أحياء بلا سنة ميلاد</span><b>${noBy}</b></div></div>
      ${Object.keys(K).filter(k => g[k]).map(k => `<div class="evn-sub">${K[k]} (${g[k].length})</div><div class="tl-tw" style="max-height:260px"><table class="tl-t"><tbody>${g[k].slice(0, 300).map(x => `<tr><td><a href="#" onclick="trPerson('${x.p.id}');return false;">${E(treeNasab(x.p.id, 4))}</a></td><td>${E(x.t)}</td></tr>`).join("")}</tbody></table></div>`).join("") || '<div class="tl-muted" style="padding:20px;text-align:center">✅ لا توجد ملاحظات.</div>'}`;
  }

  // ---------- 3) الإدارة: النسخ الاحتياطي، الرموز الشخصية، الإشعارات ----------
  async function renderAdmin() {
    const box = $(T.host || "treeBody"); box.innerHTML = '<div class="tl-muted" style="padding:12px">⏳</div>';
    let bk = [], pins = { list: [], sharedOff: false };
    try { bk = (await reqCall({ action: "treeBkList" })).list || []; } catch (e) {}
    try { pins = await reqCall({ action: "treePinList" }); } catch (e) {}
    T._pins = pins.list || [];
    const has = {}; T._pins.forEach(x => { has[x.tid] = x; });
    const cand = T.data.people.filter(p => !isF(p) && !p.d && !has[p.id] && (ageOf(p) == null || ageOf(p) >= 15));
    box.innerHTML = `<div class="evn-sub">🔔 إشعار المواليد والوفيات</div>
      <label class="tr-sw"><input type="checkbox" ${T.notify ? "checked" : ""} onchange="trNotify(this.checked)"> إرسال إشعار للمجلس ولجنة التوثيق عند تسجيل مولود أو وفاة <b>(${T.notify ? "مفعّل" : "متوقف"})</b></label>
      <div class="evn-sub">💾 النسخ الاحتياطي للمشجرة</div><p class="tl-muted">نسخة تلقائية كل يوم في مجلد «نسخ احتياطية — مشجرة أسرة الشعيبي» في Drive (آخر 90 نسخة). قبل أي استرجاع تُحفظ نسخة من الوضع الحالي.</p>
      <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="trBkNow()">💾 نسخة الآن</button></div>
      <div class="tl-tw" style="max-height:260px;margin-top:6px"><table class="tl-t"><tbody>${bk.map(f => `<tr><td>${E(f.name.replace(/\.json$/, "").replace(/_/g, " "))}</td><td class="c">${Math.round(f.size / 1024)} ك.ب</td><td class="c"><button type="button" class="btn-action btn-outline att-btn" onclick="trBkRestore('${f.id}',${JSON.stringify(f.name).replace(/"/g, "&quot;")})">↩️ استرجاع</button></td></tr>`).join("") || '<tr><td class="tl-muted">ستُنشأ أول نسخة تلقائياً اليوم.</td></tr>'}</tbody></table></div>
      <div class="evn-sub">🔑 رموز الدخول الشخصية للأعضاء</div>
      <p class="tl-muted">لكل عضو رمز من 6 أرقام مربوط بورقته في المشجرة: يدخل به البوابة كعضو، فتعرفه «أين أنا؟» تلقائياً وتصل طلباته باسمه. الرموز تُعرض <b>مرة واحدة فقط</b> عند الإنشاء — احفظها أو اطبعها ووزّعها بشكل خاص.</p>
      <div class="evr-nm-a"><select class="rec-input" id="tpScope" style="width:auto"><option value="all">كل الذكور الأحياء بلا رمز (${cand.length})</option>${Object.entries(T.data.branches || {}).map(([nm, id]) => `<option value="${id}">فرع ${E(nm)}</option>`).join("")}</select><button type="button" class="btn-action btn-gold" onclick="trPinGen()">🔑 إنشاء الرموز</button></div>
      <div class="evr-nm-a" style="margin-top:6px"><input class="rec-input" placeholder="أو ابحث عن شخص لإنشاء رمز له…" oninput="trPinQ(this.value)" style="max-width:320px"><div id="tpRes" class="tr-res"></div></div>
      <label class="tr-sw" style="margin-top:8px"><input type="checkbox" ${pins.sharedOff ? "checked" : ""} onchange="trShared(this.checked)"> إيقاف رمز الأعضاء المشترك (لا يدخل إلا أصحاب الرموز الشخصية) <b>(${pins.sharedOff ? "موقوف" : "يعمل"})</b></label>
      <div class="tl-tw" style="max-height:300px;margin-top:6px"><table class="tl-t"><thead><tr><th>العضو</th><th>أُنشئ</th><th>الحالة</th><th></th></tr></thead><tbody>${T._pins.map(x => `<tr><td>${E(x.name)}</td><td class="c">${E(x.at)}</td><td class="c">${x.active ? "✅ فعّال" : "⏸️ موقوف"}</td><td class="c"><button type="button" class="btn-action btn-outline att-btn" onclick="trPinSet('${x.tid}',${x.active ? 0 : 1})">${x.active ? "إيقاف" : "تفعيل"}</button><button type="button" class="btn-action btn-outline att-btn" onclick="trPinReset('${x.tid}')">رمز جديد</button></td></tr>`).join("") || '<tr><td class="tl-muted">لا توجد رموز بعد.</td></tr>'}</tbody></table></div>`;
    T._pinCand = cand;
  }
  window.trNotify = async on => { try { const r = await reqCall({ action: "treeNotifySet", on: !!on }); T.notify = !!r.notify; renderAdmin(); } catch (e) { alert(reqErr(e)); } };
  window.trBkNow = async () => { try { await reqCall({ action: "treeBkNow" }); renderAdmin(); } catch (e) { alert(reqErr(e)); } };
  window.trBkRestore = async (id, name) => { if (!confirm(`استرجاع النسخة «${name}»؟ ستحل محل المشجرة الحالية (وتُحفظ نسخة من الحالية قبل ذلك).`)) return; try { await reqCall({ action: "treeBkRestore", id }); await load(); render(); alert("✅ تم الاسترجاع"); } catch (e) { alert(reqErr(e)); } };
  function pinCards(codes) {
    if (!codes.length) { alert("لا يوجد أشخاص جدد بلا رموز في هذا النطاق."); return; }
    const url = "https://portal.alshuaibi.family/";
    sheet(`<h3>🔑 الرموز الجديدة (${codes.length})</h3><p class="tl-bad" style="padding:8px">لن تظهر هذه الرموز مرة أخرى — اطبعها أو نزّلها الآن، ولا تنشرها في مجموعة عامة.</p>
      <div class="tl-tw" style="max-height:50vh"><table class="tl-t"><tbody>${codes.map(c => `<tr><td>${E(c.name)}</td><td class="c" dir="ltr"><b style="font-size:1.1rem;letter-spacing:2px">${E(c.code)}</b></td><td class="c"><button type="button" class="btn-action btn-outline att-btn" onclick='copyText(${JSON.stringify("السلام عليكم " + c.name.split(" ")[0] + "\nرمز دخولك الشخصي لبوابة أسرة الشعيبي: " + c.code + "\n" + url + "\nالرمز خاص بك فلا تشاركه.")}).then(o=>o&&alert("نُسخت الرسالة"))'>📋 رسالة</button></td></tr>`).join("")}</tbody></table></div>
      <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="trPinPrint()">🖨️ طباعة بطاقات</button><button type="button" class="btn-action btn-outline" onclick="trPinXlsx()">📥 Excel</button><button type="button" class="btn-action btn-outline" onclick="trClose();trTab('admin')">إغلاق</button></div>`, true);
    T._codes = codes;
  }
  window.trPinPrint = () => { const w = window.open("", "_blank"); if (!w) return alert("اسمح بالنوافذ المنبثقة"); w.document.write(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>بطاقات الدخول</title><style>body{font-family:Tahoma,Arial;margin:8mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.c{border:1.5px dashed #2F5233;border-radius:4mm;padding:5mm;page-break-inside:avoid}.c h4{margin:0 0 2mm;color:#2F5233}.k{font-size:20pt;font-weight:800;letter-spacing:3pt;direction:ltr;text-align:center;margin:2mm 0}small{color:#555}</style></head><body><div class="g">${T._codes.map(c => `<div class="c"><h4>بوابة أسرة الشعيبي</h4><div>${E(c.name)}</div><div class="k">${E(c.code)}</div><small>portal.alshuaibi.family — الرمز خاص بك فلا تشاركه</small></div>`).join("")}</div><script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); };
  window.trPinXlsx = () => dl([["الاسم", "الرمز"]].concat(T._codes.map(c => [c.name, c.code])), "رموز_الأعضاء_خاص.xlsx");
  window.trPinGen = async () => {
    const sc = $("tpScope").value, cand = T._pinCand || [];
    const ids = (sc === "all" ? cand : cand.filter(p => p.id === sc || chain(p.id).some(a => a.id === sc))).map(p => p.id);
    if (!ids.length) return alert("لا يوجد أشخاص بلا رموز في هذا النطاق.");
    if (!confirm(`إنشاء ${ids.length} رمزاً شخصياً؟`)) return;
    try { let codes = []; for (let i = 0; i < ids.length; i += 150) { const r = await reqCall({ action: "treePinGen", ids: ids.slice(i, i + 150) }); codes = codes.concat(r.codes || []); } pinCards(codes); } catch (e) { alert(reqErr(e)); }
  };
  window.trPinQ = q => { $("tpRes").innerHTML = (q.trim() ? find(q, 8) : []).map(p => `<button type="button" class="tr-hit" onclick="trPinOne('${p.id}')">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  window.trPinOne = async id => { try { const r = await reqCall({ action: "treePinReset", tid: id }); pinCards(r.codes || []); } catch (e) { alert(reqErr(e)); } };
  window.trPinReset = async id => { if (!confirm("إنشاء رمز جديد؟ سيتوقف الرمز القديم فوراً.")) return; trPinOne(id); };
  window.trPinSet = async (id, on) => { try { await reqCall({ action: "treePinSet", tid: id, active: !!on }); renderAdmin(); } catch (e) { alert(reqErr(e)); } };
  window.trShared = async off => { if (off && !confirm("بعد الإيقاف لن يدخل أحد برمز الأعضاء المشترك، بل بالرموز الشخصية فقط. تأكد أنك وزّعت الرموز أولاً. متابعة؟")) { renderAdmin(); return; } try { await reqCall({ action: "treeShared", off: !!off }); renderAdmin(); } catch (e) { alert(reqErr(e)); } };

  // ---------- 4) طلبات «حدّث بيانات أسرتي» ----------
  window.trFamApply = async sid => {
    const s = (T.sugList || []).find(x => x.id === sid); if (!s) return;
    let pid = s.tid && T.by[s.tid] ? s.tid : T.famPick;
    if (!pid) { alert("حدّد صاحب الطلب في المشجرة أولاً (ابحث تحت الطلب)."); return; }
    const p = T.by[pid], K = kids(pid), added = [];
    (s.kids || []).forEach((k, i) => { if (K.some(x => nk(x.n) === nk(k.n))) return; const o = { id: newId(), n: k.n, g: k.g === "f" ? "f" : "m", p: pid, d: 0, o: K.length + i + 1, nt: "" }; if (k.by) o.by = k.by; T.data.people.push(o); added.push(k.n); });
    if (s.phone) { p.tel = s.phone; p.telOk = s.telOk ? 1 : 0; } if (s.myBy) p.by = s.myBy;
    index();
    if (await save(`اعتماد طلب تحديث أسرة: ${treeNasab(pid, 3)}${added.length ? " (+" + added.join("، ") + ")" : ""}`)) { try { await reqCall({ action: "treeSugSet", id: sid, status: "done" }); T.sugNew = Math.max(0, T.sugNew - 1); } catch (e) {} T.famPick = null; render(); }
  };
  window.trFamQ = (inp, sid) => { $("trFQ" + sid).innerHTML = (inp.value.trim() ? find(inp.value, 6) : []).filter(p => !isF(p)).map(p => `<button type="button" class="tr-hit" onclick="TREE.famPick='${p.id}';this.parentNode.innerHTML='✔️ ${E(treeNasab(p.id, 4))}'">${E(treeNasab(p.id, 4))}</button>`).join(""); };
  function famCard(s) {
    return `<div class="tl-item ${s.status === "new" ? "warn" : "info"}" style="margin-top:8px;"><b>👨‍👩‍👧 تحديث بيانات أسرة</b> — ${E(s.from)}${s.tid && T.by[s.tid] ? ` <a href="#" onclick="trPerson('${s.tid}');return false;">(في المشجرة)</a>` : ""}
      ${(s.kids || []).length ? `<br>الأبناء والبنات: ${s.kids.map(k => `${k.g === "f" ? "♀" : "♂"} ${E(k.n)}${k.by ? " (" + k.by + "هـ)" : ""}`).join("، ")}` : ""}
      ${s.myBy ? `<br>سنة ميلاده: ${s.myBy}هـ` : ""}${s.phone ? `<br>📞 ${E(s.phone)} ${s.telOk ? "— موافق على الظهور في الدليل" : "— لا يريد الظهور في الدليل"}` : ""}${s.text ? `<br>📝 ${E(s.text)}` : ""}
      <br><small class="tl-muted">${new Date(s.at).toLocaleDateString("ar-SA-u-ca-gregory")} · ${s.status === "new" ? "جديد" : s.status === "done" ? "تم" : "مرفوض"}</small>
      ${s.status === "new" ? `${!s.tid || !T.by[s.tid] ? `<input class="rec-input" placeholder="ابحث عن صاحب الطلب في المشجرة…" oninput="trFamQ(this,'${s.id}')" style="margin-top:6px"><div id="trFQ${s.id}"></div>` : ""}
        <div class="evr-nm-a" style="margin-top:6px;"><button type="button" class="btn-action btn-green att-btn" onclick="trFamApply('${s.id}')">✅ اعتماد وإضافة للمشجرة</button><button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','rejected')">✕ رفض</button></div>` : `<div class="evr-nm-a" style="margin-top:6px;"><button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','del')">🗑️ حذف</button></div>`}</div>`;
  }

  // ---------- 5) لوحة الشجرة كاملة للطباعة الكبيرة (بتخطيط المشجرة المطبوعة) ----------
  function posterSvg() {
    const P = T.data.people, lay = T.data.lay || {}, pos = {}, kidsOf = {};
    P.forEach(p => { (kidsOf[p.p] = kidsOf[p.p] || []).push(p); if (lay[p.id]) pos[p.id] = { x: lay[p.id][0], y: lay[p.id][1], s: lay[p.id][2] || 55 }; });
    // من ليس له موقع: حول أبيه
    let pass = 0, left = P.filter(p => !pos[p.id]);
    while (left.length && pass++ < 12) {
      left.forEach(p => { const f = pos[p.p]; if (!f) return; const sib = (kidsOf[p.p] || []).filter(x => !lay[x.id]), i = sib.indexOf(p), n = sib.length, a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.45; pos[p.id] = { x: f.x + Math.cos(a) * 120, y: f.y + Math.sin(a) * 120, s: 48 }; });
      left = P.filter(p => !pos[p.id]);
    }
    const xs = Object.values(pos).map(q => q.x), ys = Object.values(pos).map(q => q.y), x0 = Math.min(...xs) - 120, x1 = Math.max(...xs) + 120, y0 = Math.min(...ys) - 220, y1 = Math.max(...ys) + 140, W = x1 - x0, H = y1 - y0;
    const dc = {}; const cnt = id => dc[id] != null ? dc[id] : (dc[id] = (kidsOf[id] || []).reduce((a, c) => a + 1 + cnt(c.id), 0));
    const links = P.filter(p => pos[p.id] && pos[p.p]).map(p => { const a = pos[p.p], b = pos[p.id], w = Math.min(16, 1.4 + Math.sqrt(cnt(p.id)) * 0.9), mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) + (Math.max(a.y, b.y) - Math.min(a.y, b.y)) * 0.25;
      return `<path d="M${(a.x - x0).toFixed(0)},${(a.y - y0).toFixed(0)} Q${(mx - x0).toFixed(0)},${(my - y0).toFixed(0)} ${(b.x - x0).toFixed(0)},${(b.y - y0).toFixed(0)}" stroke="#7A5634" stroke-width="${w.toFixed(1)}" fill="none" stroke-linecap="round" opacity=".85"/>`; }).join("");
    const BC = branchColors();
    const nodes = P.filter(p => pos[p.id]).map(p => { const q = pos[p.id], s = Math.max(36, Math.min(60, q.s)) / 55, f = isF(p), bi = BC.of(p.id), col = p.d ? "#C9A646" : bi >= 0 ? BCOL[bi][0] : f ? "#C2578A" : "#4E9A3C", fill = p.d ? "#F6EBC4" : f ? "#FBE3EE" : "#E5F3DC";
      const rw = (Math.max(2, p.n.length) * 11.5 + 22) * s, rh = 33 * s;
      return `<g transform="translate(${(q.x - x0).toFixed(0)},${(q.y - y0).toFixed(0)})"><ellipse rx="${(rw / 2).toFixed(1)}" ry="${(rh / 2).toFixed(1)}" fill="${fill}" stroke="${col}" stroke-width="${(2 * s).toFixed(1)}"/><text y="${(6.5 * s).toFixed(1)}" text-anchor="middle" font-size="${(19 * s).toFixed(1)}" font-weight="700" fill="#1E2A1F">${E(p.n)}</text></g>`; }).join("");
    const legend = Object.entries(T.data.branches || {}).filter(([, id]) => T.by[id]).map(([nm], i) => `<g transform="translate(${W - 60 - i * 240},${H - 50})"><rect x="-22" width="22" height="22" rx="5" fill="${BCOL[i % BCOL.length][0]}"/><text x="-30" y="18" text-anchor="start" font-size="24" fill="#333">${E(nm)}</text></g>`).join("");
    const title = `<text x="${W / 2}" y="70" text-anchor="middle" font-size="64" font-weight="800" fill="#1E3821">مشجرة أسرة آل شعيبي بالأحساء</text><text x="${W / 2}" y="118" text-anchor="middle" font-size="28" fill="#5C6B5E">${P.length} اسماً — حُدّثت ${new Date().toLocaleDateString("ar-SA-u-ca-islamic-umalqura")}</text>`;
    return { W, H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma, Arial" direction="rtl"><rect width="${W}" height="${H}" fill="#FBFDF8"/>${title}${links}${nodes}${legend}</svg>` };
  }
  window.trPoster = (size) => {
    const F = posterSvg(), land = F.W >= F.H, pg = size === "A1" ? (land ? "84.1cm 59.4cm" : "59.4cm 84.1cm") : (land ? "118.9cm 84.1cm" : "84.1cm 118.9cm");
    const w = window.open("", "_blank"); if (!w) return alert("اسمح بفتح النوافذ المنبثقة ثم أعد المحاولة.");
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>مشجرة آل شعيبي — لوحة ${size || "A0"}</title><style>@page{size:${pg};margin:6mm}html,body{margin:0}svg{width:100%;height:auto;display:block}</style></head><body>${F.svg}<script>setTimeout(()=>print(),600)<\/script></body></html>`); w.document.close(); trClose();
  };
  window.trPosterPng = () => {
    const F = posterSvg(), sc = Math.min(3, 14000 / Math.max(F.W, F.H)), img = new Image();
    img.onload = () => { const c = document.createElement("canvas"); c.width = Math.round(F.W * sc); c.height = Math.round(F.H * sc); const g = c.getContext("2d"); g.scale(sc, sc); g.drawImage(img, 0, 0); c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "لوحة_مشجرة_آل_شعيبي.png"; document.body.appendChild(a); a.click(); a.remove(); trClose(); }, "image/png"); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(F.svg);
  };
  window.__trPosterSvg = posterSvg;

  // ---------- 6) طلبات تسجيل الأعضاء (للمدير) ----------
  const JST = { new: "🆕 جديد", approved: "✅ معتمد", rejected: "✕ مرفوض" };
  async function renderJoin() {
    const box = $(T.host || "treeBody"); box.innerHTML = '<div class="tl-muted" style="padding:12px">⏳</div>';
    try { const jr = await reqCall({ action: "joinList" }); T.joins = jr.list || []; T.joinOpen = !!jr.open; T.joinLogin = !!jr.login; } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; }
    const f = T.jf || "new", L = T.joins.filter(o => f === "all" || o.status === f || (f === "new" && o.resetReq));
    const url = "https://portal.alshuaibi.family/join/";
    box.innerHTML = `<label class="tl-item ${T.joinOpen ? "info" : "warn"}" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" ${T.joinOpen ? "checked" : ""} onchange="trJOpen(this.checked)"> <b>صفحة التسجيل العامة: ${T.joinOpen ? "🟢 مفتوحة — يستطيع الأعضاء التسجيل" : "🔒 مغلقة — لا تظهر ولا تقبل طلبات"}</b></label>
      <label class="tl-item ${T.joinLogin ? "info" : "warn"}" style="display:flex;gap:8px;align-items:center;cursor:pointer;margin-top:6px"><input type="checkbox" ${T.joinLogin ? "checked" : ""} onchange="trJLogin(this.checked)"> <b>«دخول الأعضاء المسجّلين» في شاشة الدخول: ${T.joinLogin ? "🟢 ظاهر — يدخل الأعضاء بالجوال وكلمة المرور" : "🔒 مخفي ومتوقف"}</b></label>
      <p class="tl-muted">يسجّل أفراد الأسرة أنفسهم من الصفحة العامة، ويصلك تنبيه بكل طلب. راجع البيانات وعدّلها إن لزم، ثم اعتمد واربط بالمشجرة أو ارفض. بعد الاعتماد يدخل العضو بجواله أو بريده وكلمة المرور التي اختارها.</p>
      <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick='copyText(${JSON.stringify("📝 تسجيل أفراد أسرة الشعيبي في بوابة الأسرة:\n" + url)}).then(o=>o&&alert("نُسخ الرابط"))'>📋 نسخ رابط التسجيل</button>
        ${["new", "approved", "rejected", "all"].map(k => `<button type="button" class="btn-action ${f === k ? "btn-green" : "btn-outline"}" onclick="TREE.jf='${k}';trTab('join')">${k === "all" ? "الكل" : JST[k]} (${k === "all" ? T.joins.length : T.joins.filter(o => o.status === k || (k === "new" && o.resetReq)).length})</button>`).join("")}</div>
      ${L.map(joinCard).join("") || '<div class="tl-muted" style="padding:20px;text-align:center">لا توجد طلبات.</div>'}`;
  }
  function joinCard(o) {
    const fld = (k, lab, v, ex) => `<label class="evr-nm-f"><span>${lab}</span><input class="rec-input" data-jf="${k}" value="${E(v || "")}" ${ex || ""}></label>`;
    const cands = (o.cands || []).filter(id => T.by[id]);
    return `<div class="tl-item ${o.status === "new" ? "warn" : o.status === "approved" ? "info" : ""}" style="margin-top:10px" id="jc_${o.id}">
      <div style="display:flex;gap:10px;align-items:center">${o.ph ? `<img src="${o.ph}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">` : `<span style="font-size:34px">${o.gender === "f" ? "👩" : "👨"}</span>`}
        <div><b style="font-size:1.05rem">${E(o.name)}</b><br><small class="tl-muted">${JST[o.status] || ""} · ${new Date(o.at).toLocaleDateString("ar-SA-u-ca-gregory")}${o.tid && T.by[o.tid] ? ` · <a href="#" onclick="trPerson('${o.tid}');return false;">مربوط بالمشجرة</a>` : ""}${o.lastLogin ? " · آخر دخول " + new Date(o.lastLogin).toLocaleDateString("ar-SA-u-ca-gregory") : ""}${o.disabled ? " · ⏸️ موقوف" : ""}${o.resetReq ? ' · <b style="color:#B42318">طلب استعادة كلمة مرور</b>' : ""}</small></div></div>
      <div class="evr-nm-g" style="margin-top:8px">${fld("first", "الاسم", o.first)}${fld("father", "اسم الأب", o.father)}${fld("grand", "اسم الجد", o.grand)}
        <label class="evr-nm-f"><span>النوع</span><select class="rec-input" data-jf="gender"><option value="m">ذكر</option><option value="f" ${o.gender === "f" ? "selected" : ""}>أنثى</option></select></label>
        <label class="evr-nm-f"><span>الفرع</span><select class="rec-input" data-jf="branch">${Object.keys(T.data.branches || {}).concat(["غير ذلك / لا أعرف"]).map(b => `<option ${b === o.branch ? "selected" : ""}>${E(b)}</option>`).join("")}${o.branch && !(T.data.branches || {})[o.branch] && o.branch !== "غير ذلك / لا أعرف" ? `<option selected>${E(o.branch)}</option>` : ""}</select></label>
        ${fld("phone", "الجوال", o.phone, 'dir="ltr"')}${fld("email", "البريد", o.email, 'dir="ltr"')}
        <label class="evr-nm-f"><span>فصيلة الدم</span><select class="rec-input" data-jf="blood" dir="ltr"><option value="">—</option>${["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(b => `<option ${b === o.blood ? "selected" : ""}>${b}</option>`).join("")}</select></label>
        ${fld("note", "ملاحظة (تظهر للعضو عند الرفض)", o.note)}</div>
      <div class="evr-nm-a" style="margin-top:6px"><button type="button" class="btn-action btn-outline att-btn" onclick="trJSave('${o.id}')">💾 حفظ التعديلات</button>${o.ph ? `<button type="button" class="btn-action btn-outline att-btn" onclick="trJSave('${o.id}',1)">حذف الصورة</button>` : ""}
        ${o.phone ? `<a class="btn-action btn-outline att-btn" href="https://wa.me/${E(o.phone)}" target="_blank" rel="noopener">💬 واتساب</a>` : ""}</div>
      ${o.status !== "approved" ? `<div class="evn-sub" style="margin-top:8px">الربط بالمشجرة عند الاعتماد</div>
        ${cands.length ? cands.map(id => `<label style="display:block;margin:3px 0"><input type="radio" name="jl_${o.id}" value="t:${id}" ${cands.length === 1 ? "checked" : ""}> هو: <a href="#" onclick="trPerson('${id}');return false;">${E(treeNasab(id, 4))}</a></label>`).join("") : '<div class="tl-muted">لم نجد اسماً مطابقاً تلقائياً.</div>'}
        <label style="display:block;margin:3px 0"><input type="radio" name="jl_${o.id}" value="pick"> هو شخص آخر موجود / أضِفه تحت أبيه: <input class="rec-input" placeholder="ابحث في المشجرة…" oninput="trJQ(this,'${o.id}')" style="max-width:260px"></label><div id="jq_${o.id}"></div>
        <label style="display:block;margin:3px 0"><input type="radio" name="jl_${o.id}" value="none" ${cands.length ? "" : "checked"}> اعتماد بدون ربط بالمشجرة</label>
        <div class="evr-nm-a" style="margin-top:6px"><button type="button" class="btn-action btn-green" onclick="trJDecide('${o.id}','approved')">✅ اعتماد</button>${o.status === "new" ? `<button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="trJDecide('${o.id}','rejected')">✕ رفض</button>` : `<button type="button" class="btn-action btn-outline" onclick="trJDecide('${o.id}','new')">↩️ إعادة للمراجعة</button>`}</div>`
      : `<div class="evr-nm-a" style="margin-top:6px"><button type="button" class="btn-action btn-outline att-btn" onclick="trJPw('${o.id}')">🔐 كلمة مرور مؤقتة</button><button type="button" class="btn-action btn-outline att-btn" onclick="trJDis('${o.id}',${o.disabled ? 0 : 1})">${o.disabled ? "▶️ تفعيل الحساب" : "⏸️ إيقاف الحساب"}</button><button type="button" class="btn-action btn-outline att-btn" onclick="trJDecide('${o.id}','new')">↩️ إعادة للمراجعة</button></div>`}
    </div>`;
  }
  const jFields = id => { const f = {}; document.querySelectorAll(`#jc_${id} [data-jf]`).forEach(i => { f[i.dataset.jf] = i.value; }); return f; };
  window.trJSave = async (id, noPh) => { const f = jFields(id); if (noPh) f.ph = ""; try { const r = await reqCall({ action: "joinSave", id, fields: f }); T.joins = r.list; renderJoin(); } catch (e) { alert(reqErr(e)); } };
  window.trJQ = (inp, id) => { $("jq_" + id).innerHTML = (inp.value.trim() ? find(inp.value, 6) : []).map(p => `<div style="margin:2px 0">${E(treeNasab(p.id, 4))} <button type="button" class="btn-action btn-outline att-btn" onclick="TREE.jpick={id:'${id}',t:'${p.id}'};this.parentNode.parentNode.innerHTML='✔️ هو: ${E(treeNasab(p.id, 3))}'">هو هذا</button><button type="button" class="btn-action btn-outline att-btn" onclick="TREE.jpick={id:'${id}',parent:'${p.id}'};this.parentNode.parentNode.innerHTML='✔️ يُضاف تحت: ${E(treeNasab(p.id, 3))}'">أضِفه تحت هذا</button></div>`).join(""); document.querySelector(`input[name="jl_${id}"][value="pick"]`).checked = true; };
  window.trJDecide = async (id, st) => {
    const o = (T.joins || []).find(x => x.id === id); if (!o) return; const body = { action: "joinDecide", id, status: st, note: jFields(id).note || "" };
    if (st === "approved") {
      const v = (document.querySelector(`input[name="jl_${id}"]:checked`) || {}).value || "none";
      if (v.startsWith("t:")) body.tid = v.slice(2);
      else if (v === "pick") { const pk = T.jpick && T.jpick.id === id ? T.jpick : null; if (!pk) return alert("ابحث واختر الشخص أو أباه أولاً."); if (pk.t) body.tid = pk.t; else body.parent = pk.parent; }
      try { await reqCall({ action: "joinSave", id, fields: jFields(id) }); } catch (e) {}
    }
    if (st === "rejected" && !confirm("رفض طلب " + o.name + "؟")) return;
    try { const r = await reqCall(body); T.joins = r.list; if (body.tid || body.parent) await load(); T.jpick = null; renderJoin();
      if (st === "approved" && o.phone) { const msg = `السلام عليكم ${o.first}\nتم اعتماد تسجيلك في بوابة أسرة الشعيبي بالأحساء ✅\nادخل من: https://portal.alshuaibi.family/\nاختر «دخول الأعضاء المسجّلين» واكتب رقم جوالك وكلمة المرور التي اخترتها.`; if (confirm("تم الاعتماد. إرسال رسالة واتساب للعضو؟")) window.open("https://wa.me/" + o.phone + "?text=" + encodeURIComponent(msg), "_blank"); }
    } catch (e) { alert(reqErr(e)); }
  };
  window.trJPw = async id => { const o = (T.joins || []).find(x => x.id === id); if (!confirm("إنشاء كلمة مرور مؤقتة لـ " + o.name + "؟ ستتوقف كلمة المرور الحالية.")) return;
    try { const r = await reqCall({ action: "joinPw", id }); T.joins = r.list; renderJoin(); const msg = `السلام عليكم ${o.first}\nكلمة المرور المؤقتة لبوابة أسرة الشعيبي: ${r.temp}\nادخل من https://portal.alshuaibi.family/ ثم غيّرها من «نسيت كلمة المرور» إن أردت.`;
      sheet(`<h3>🔐 كلمة المرور المؤقتة</h3><p style="font-size:1.6rem;font-weight:800;letter-spacing:3px;text-align:center" dir="ltr">${E(r.temp)}</p><p class="tl-muted">أرسلها للعضو بشكل خاص — لن تظهر مرة أخرى.</p><div class="evr-nm-a">${o.phone ? `<a class="btn-action btn-gold" target="_blank" rel="noopener" href="https://wa.me/${E(o.phone)}?text=${encodeURIComponent(msg)}">💬 إرسال واتساب</a>` : ""}<button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`);
    } catch (e) { alert(reqErr(e)); } };
  window.trJLogin = async on => { if (on && !confirm("إظهار «دخول الأعضاء المسجّلين» في شاشة الدخول وتفعيله؟")) { renderJoin(); return; } try { await reqCall({ action: "joinLoginSet", on: !!on }); renderJoin(); } catch (e) { alert(reqErr(e)); } };
  window.trJOpen = async on => { if (on && !confirm("فتح صفحة التسجيل العامة لأفراد الأسرة؟")) { renderJoin(); return; } try { await reqCall({ action: "joinOpenSet", open: !!on }); renderJoin(); } catch (e) { alert(reqErr(e)); } };
  window.trJDis = async (id, off) => { try { const r = await reqCall({ action: "joinDisable", id, off: !!off }); T.joins = r.list; renderJoin(); } catch (e) { alert(reqErr(e)); } };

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
    const added = T.data.people.slice(-L.length); index(); T.open[id] = 1; if (await save(`إضافة ${L.length} إلى ذرية ${T.by[id].n}`)) { render(); const nb = added.filter(x => !x.d); if (L.length === 1 && nb.length === 1) shareMsg(nb[0], "born"); else trPerson(id); }
  };

  // --- الاقتراحات ---
  const SK = { add: "➕ إضافة اسم", fix: "✏️ تصحيح", dead: "🤲 وفاة", other: "📝 ملاحظة" };
  async function renderSug() {
    const box = $(T.host || "treeBody"); box.innerHTML = '<div class="tl-muted" style="padding:12px;">⏳</div>';
    let L; try { L = (await reqCall({ action: "treeSugList" })).list; T.sugList = L; } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; }
    const url = "https://portal.alshuaibi.family/tree-fix/";
    box.innerHTML = `<p class="tl-muted">يرسل أفراد الأسرة الإضافات والتصحيحات (مولود جديد، وفاة، خطأ في اسم) من صفحة عامة، ولا يرون المشجرة نفسها.</p>
      <div class="evr-nm-a" style="margin-bottom:10px;"><button type="button" class="btn-action btn-gold" onclick="copyText(${JSON.stringify("🌳 مشجرة أسرة آل شعيبي — لإضافة مولود أو تسجيل وفاة أو تصحيح اسم:\n" + url)}).then(o=>alert(o?'نُسخت الرسالة':''))">📋 نسخ رابط الصفحة</button><a class="btn-action btn-outline" href="${url}" target="_blank" rel="noopener">👁️ معاينة</a></div>
      ${L.length ? L.map(s => s.kind === "family" ? famCard(s) : `<div class="tl-item ${s.status === "new" ? "warn" : "info"}" style="margin-top:8px;"><b>${SK[s.kind] || ""}</b> — ${E(s.person)}<br>${E(s.text)}<br><small class="tl-muted">من ${E(s.from)}${s.phone ? " · " + E(s.phone) : ""} · ${new Date(s.at).toLocaleDateString("ar-SA-u-ca-gregory")}${s.status !== "new" ? ` · ${s.status === "done" ? "✅ نُفّذ" : "✕ مرفوض"} (${E(s.by || "")})` : ""}</small>
        <div class="evr-nm-a" style="margin-top:6px;">${s.status === "new" ? `<button type="button" class="btn-action btn-green att-btn" onclick="trSug('${s.id}','done')">✅ تم</button><button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','rejected')">✕ رفض</button><button type="button" class="btn-action btn-outline att-btn" onclick="trTab('tree');setTimeout(()=>{const q=document.getElementById('trQ');q.value=${JSON.stringify(s.person.split(" ").slice(0, 3).join(" "))};trSearch(q.value)},50)">🔍 بحث</button>` : ""}<button type="button" class="btn-action btn-outline att-btn" onclick="trSug('${s.id}','del')">🗑️</button></div></div>`).join("") : '<div class="tl-muted">لا توجد اقتراحات.</div>'}`;
  }
  window.trSug = async (id, st) => { try { await reqCall(st === "del" ? { action: "treeSugSet", id, del: 1 } : { action: "treeSugSet", id, status: st }); if (st === "done" || st === "rejected") T.sugNew = Math.max(0, T.sugNew - 1); render(); } catch (e) { alert(reqErr(e)); } };

  // --- الأدوات: استيراد نصي متدرج / Excel ---
  function renderTools() {
    $(T.host || "treeBody").innerHTML = `<div class="evn-sub">📥 استيراد أسماء بالتدرّج</div><p class="tl-muted">كل سطر اسم، والمسافة البادئة (أو الشرطات «-») تحدد الجيل: الابن يُكتب تحت أبيه بإزاحة أكبر. ضع * للمتوفى و(ب) للأنثى عند الحاجة.</p>
      <textarea class="rec-input" id="tiTxt" rows="10" dir="rtl" placeholder="آل شعيبي\n- عبدالله\n-- عبدالرحمن\n--- محمد *\n--- مريم (ب)"></textarea>
      <div class="evr-nm-a" style="margin-top:8px;"><select class="rec-input" id="tiMode" style="width:auto;"><option value="add">إضافة تحت شخص (ابحث عنه في الشجرة أولاً)</option><option value="replace">استبدال المشجرة كاملة</option></select>
      <input class="rec-input" id="tiUnder" placeholder="اسم الأب الذي تُضاف تحته (للإضافة)" oninput="trUnderQ(this.value)" style="max-width:280px;"><div id="tiRes" class="tr-res"></div>
      <button type="button" class="btn-action btn-gold" onclick="trImport()">📥 استيراد</button></div>
      <div class="evn-sub">📊 من ملف Excel</div><p class="tl-muted">ملف بأعمدة «الرقم، الاسم، الجنس، الحالة، اسم الأب (الرقم)» — نفس الملف الذي تنزّله من «الإحصاءات». يستبدل المشجرة كاملة.</p>
      <label class="btn-action btn-outline" style="cursor:pointer;">📂 اختيار ملف<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="trImportX(this)"></label>
      ${branchMapUi()}<div class="evn-sub">🕓 سجل التعديلات</div><div class="tl-tw" style="max-height:240px;"><table class="tl-t"><tbody>${((T.data.log || []).slice().reverse().slice(0, 50)).map(l => `<tr><td class="c">${new Date(l.at).toLocaleString("ar-SA-u-ca-gregory")}</td><td>${E(l.by)}</td><td>${E(l.what)}</td></tr>`).join("") || '<tr><td>—</td></tr>'}</tbody></table></div>`;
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


  // =====================================================================
  // (1) المراجعة المنظمة — تكليف مراجع لكل فرع، وتأكيد الأسماء، وتقدّم المراجعة
  // =====================================================================
  const isRev = p => !!(p.v || p.r);
  const revBadge = p => p.v ? '<span class="tr-badge ok">✅ موثّق من سجل المساهمين</span>' : p.r ? `<span class="tr-badge ok">✔️ روجع — ${E(String(p.r).split("|")[0])}</span>` : (p.nt && /تأكيد|غير واضح/.test(p.nt)) ? '<span class="tr-badge warn">⚠️ يحتاج تأكيد</span>' : '<span class="tr-badge">لم يُراجع بعد</span>';
  const stamp = () => (reqMe && reqMe.name ? reqMe.name : "المراجع") + "|" + new Date().toISOString().slice(0, 10);
  window.trMark = async (id, all) => {
    const L = all ? [T.by[id]].concat(descList(id)) : [T.by[id]]; let n = 0;
    L.forEach(p => { if (!p.r) { p.r = stamp(); n++; } if (p.nt && /قراءة الاسم تحتاج تأكيد/.test(p.nt)) p.nt = ""; });
    if (await save(all ? `تأكيد مراجعة ${L.length} من ذرية ${T.by[id].n}` : `تأكيد مراجعة ${T.by[id].n}`)) { if ($("trModal")) trPerson(id); if (T.tab === "review") renderReview(); }
  };
  window.trUnmark = async id => { const p = T.by[id]; delete p.r; if (await save(`إلغاء مراجعة ${p.n}`)) trPerson(id); };
  function branchHeads() {
    const B = T.data.branches || {}, out = Object.keys(B).filter(k => T.by[B[k]]).map(k => ({ name: k, id: B[k] }));
    if (out.length) return out.sort((a, b) => arCmp(a.name, b.name));
    const lv = defLvl(); return T.data.people.filter(p => T.gen[p.id] === lv && !isF(p) && T.desc[p.id] > 0).map(p => ({ name: treeNasab(p.id, 2), id: p.id }));
  }
  function renderReview() {
    const box = $(T.host || "treeBody"), H = branchHeads(), A = T.data.assign || {};
    const all = T.data.people, done = all.filter(isRev).length, warn = all.filter(p => !isRev(p) && p.nt && /تأكيد|غير واضح/.test(p.nt)).length;
    const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
    box.innerHTML = `<p class="tl-muted">وزّع المراجعة على أعضاء لجنة التوثيق حسب الفروع، ويؤكد كل مراجع الأسماء بعد مطابقتها. «الموثّق» تأكّد تلقائياً من سجل المساهمين.</p>
      <div class="tr-prog"><div style="width:${pc(done, all.length)}%"></div></div><p class="tl-muted" style="text-align:center;">تمت مراجعة <b>${fmtInt(done)}</b> من ${fmtInt(all.length)} (${pc(done, all.length)}%) · تحتاج تأكيداً: <b>${warn}</b></p>
      <div class="tl-tw"><table class="tl-t"><thead><tr><th>الفرع</th><th>المراجع المكلّف</th><th>الأسماء</th><th>روجع</th><th>يحتاج تأكيد</th><th></th></tr></thead><tbody>${H.map(h => {
        const L = [T.by[h.id]].concat(descList(h.id)), d = L.filter(isRev).length, w = L.filter(p => !isRev(p) && p.nt && /تأكيد|غير واضح/.test(p.nt)).length;
        return `<tr><td><a href="#" onclick="trPerson('${h.id}');return false;">${E(h.name)}</a></td><td><input class="rec-input" style="min-width:120px" value="${E(A[h.id] || "")}" placeholder="اسم المراجع" onchange="trAssign('${h.id}',this.value)"></td><td class="n">${L.length}</td><td class="n">${d} <small>(${pc(d, L.length)}%)</small></td><td class="n">${w}</td><td><button type="button" class="btn-action btn-outline att-btn" onclick="trRevList('${h.id}')">📋 القائمة</button></td></tr>`; }).join("")}</tbody></table></div>
      <div id="trRevL"></div>`;
  }
  window.trAssign = async (id, v) => { T.data.assign = Object.assign({}, T.data.assign || {}); if (v.trim()) T.data.assign[id] = v.trim(); else delete T.data.assign[id]; await save(`تكليف مراجع لفرع ${T.by[id].n}: ${v.trim() || "—"}`, true); };
  window.trRevList = (id, onlyWarn) => {
    const L = [T.by[id]].concat(descList(id)).filter(p => !isRev(p) && (!onlyWarn || (p.nt && /تأكيد|غير واضح/.test(p.nt))));
    $("trRevL").innerHTML = `<div class="evn-sub">غير المراجَع في ذرية ${E(treeNasab(id, 2))} (${L.length}) <button type="button" class="btn-action btn-outline att-btn" onclick="trRevList('${id}',${!onlyWarn})">${onlyWarn ? "عرض الكل" : "⚠️ الذي يحتاج تأكيداً فقط"}</button></div>
      ${L.slice(0, 300).map(p => `<div class="pl-row"><div><b class="${isF(p) ? "tr-fn" : ""}">${E(treeNasab(p.id, 4))}</b>${p.nt ? `<br><small class="tl-muted">${E(p.nt)}</small>` : ""}</div><div class="tl-nc-a"><button type="button" class="btn-action btn-green att-btn" onclick="trMark('${p.id}').then(()=>trRevList('${id}',${!!onlyWarn}))">✔️</button><button type="button" class="btn-action btn-outline att-btn" onclick="trEdit('${p.id}')">✏️</button></div></div>`).join("") || '<div class="tl-ok">✅ تمت مراجعة كل أسماء هذا الفرع.</div>'}`;
    $("trRevL").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // =====================================================================
  // مطابقة المشجرة مع سجل المساهمين (النسب الكامل لكل مساهم)
  // =====================================================================
  const HAMZA = { "احمد": "أحمد", "ابراهيم": "إبراهيم", "اسامه": "أسامة", "اسامة": "أسامة", "اسماعيل": "إسماعيل", "انس": "أنس", "ايمن": "أيمن", "اياد": "إياد", "امل": "أمل", "اسماء": "أسماء", "ايمان": "إيمان", "اروى": "أروى", "اسيل": "أسيل", "عبدالاله": "عبدالإله" };
  const fixN = w => HAMZA[w] || w;
  function contribLineages() {
    const L = []; PORTAL_YEARS.forEach(y => { const c = (portalYearSource(y) || {}).contribData; if (!c) return;
      (c.menBranches || []).forEach(b => (b.subFamilies || []).forEach(s => (s.members || []).forEach(m => L.push({ b: b.name, s: m, g: "m" }))));
      (c.womenList || []).forEach(w => L.push({ b: w.branch, s: w.name, g: "f" })); });
    const out = new Map();
    L.forEach(x => { const t = String(x.s).replace(/[()]/g, " ").split(/\s+/).filter(w => w && !/^(بن|بنت|ابن)$/.test(w)); if (t.length < 3 || t.slice(1).some(w => /^ال/.test(w) && w !== "الله")) return;
      const k = t.map(nk).join(" "); if (!out.has(k) || out.get(k).t.length < t.length) out.set(k, { t, g: x.g, b: x.b }); });
    return [...out.values()];
  }
  function syncPlan() {
    const P = T.data.people.map(p => Object.assign({}, p)); let by = {}, ks = {};
    const re = () => { by = {}; ks = {}; P.forEach(p => { by[p.id] = p; }); P.forEach(p => { (ks[p.p && by[p.p] ? p.p : ""] = ks[p.p && by[p.p] ? p.p : ""] || []).push(p); }); }; re();
    const root = (ks[""] || [])[0]; if (!root) return null;
    const under = (a, anc) => { let c = by[a], g = 0; while (c && g++ < 80) { if (c.id === anc) return true; c = by[c.p]; } return false; };
    const desc = (node, toks) => { let cur = node, s = 0; for (const w of toks) { const c = (ks[cur.id] || []).find(c => nk(c.n) === nk(w)); if (!c) break; cur = c; s++; } return s; };
    const cnt = {}; P.forEach(p => { cnt[nk(p.n)] = (cnt[nk(p.n)] || 0) + 1; });
    const R = { ver: new Set(), moves: [], adds: [], miss: 0, total: 0, br: {} };
    const anchor = t => {
      if (nk(t[0]) === nk(root.n) && t[1] && (ks[root.id] || []).some(c => nk(c.n) === nk(t[1]))) return root;
      let best = null, tie = false; P.forEach(p => { if (nk(p.n) !== nk(t[0])) return; const s = desc(p, t.slice(1)); if (!best || s > best.s) { best = { p, s }; tie = false; } else if (s === best.s) tie = true; });
      return best && !tie && best.s >= 2 ? best.p : null;
    };
    const Ls = contribLineages().sort((a, b) => b.t.length - a.t.length); R.total = Ls.length;
    for (const L of Ls) {
      const t = L.t.slice().reverse(); let cur = anchor(t); if (!cur) { R.miss++; continue; }
      R.ver.add(cur.id);
      for (let k = 1; k < t.length; k++) {
        const w = t[k]; let c = (ks[cur.id] || []).find(c => nk(c.n) === nk(w));
        if (!c) {
          const rest = t.slice(k + 1); let best = null, tie = false;
          P.forEach(p => { if (nk(p.n) !== nk(w) || R.ver.has(p.id) || under(cur.id, p.id) || p.p === cur.id) return; const s = desc(p, rest); if (!best || s > best.s) { best = { p, s }; tie = false; } else if (s === best.s) tie = true; });
          const need = cnt[nk(w)] > 2 ? 2 : 1;
          if (best && !tie && rest.length && best.s >= Math.min(need, rest.length)) { R.moves.push({ id: best.p.id, from: best.p.p, to: cur.id }); best.p.p = cur.id; re(); c = best.p; }
          else { c = { id: newId() + R.adds.length, n: fixN(w), g: k === t.length - 1 ? L.g : "m", p: cur.id, d: 0, o: 99, src: 1, nt: "أُضيف من سجل المساهمين" }; P.push(c); R.adds.push(c); re(); }
        }
        cur = c; R.ver.add(cur.id);
      }
      if (L.b) (R.br[L.b] = R.br[L.b] || []).push(cur.id);
    }
    // اقتراح ربط فروع البوابة بأجدادها في المشجرة (أقرب جد مشترك لمساهمي الفرع)
    R.map = {};
    Object.keys(R.br).forEach(b => { const ids = R.br[b]; if (ids.length < 2) return;
      const ch = id => { const L = []; let c = by[id]; while (c) { L.push(c.id); c = by[c.p]; } return L.reverse(); };
      let pre = ch(ids[0]); ids.slice(1).forEach(i => { const c = ch(i); let n = 0; while (n < pre.length && n < c.length && pre[n] === c[n]) n++; pre = pre.slice(0, n); });
      if (pre.length > 2) R.map[b] = pre[pre.length - 1]; });
    R.people = P; return R;
  }
  window.trSync = () => {
    const R = syncPlan(); if (!R) return; T.plan = R; const by = {}; R.people.forEach(p => { by[p.id] = p; });
    const nas = (id, n) => { const L = []; let c = by[id], g = 0; while (c && g++ < (n || 5)) { L.push(c.n); c = by[c.p]; } return L.join(" بن "); };
    const newV = [...R.ver].filter(id => T.by[id] && !T.by[id].v).length;
    sheet(`<h3>🔗 مطابقة المشجرة مع سجل المساهمين</h3><p class="evr-nm-o">يحتوي سجل المساهمين على النسب الكامل لكل مساهم ومساهمة. تُطابَق كل سلسلة مع المشجرة: ما يطابق يُعلَّم «موثّقاً»، والاسم الموجود في مكان خاطئ يُنقل تحت أبيه الصحيح، والناقص يُضاف.</p>
      <div class="tl-sum"><span class="tl-s ok">نسب في السجل: ${R.total}</span><span class="tl-s ok">أسماء ستُوثَّق: ${R.ver.size} (جديد ${newV})</span><span class="tl-s warn">نقل: ${R.moves.length}</span><span class="tl-s warn">إضافة: ${R.adds.length}</span><span class="tl-s">لم تُطابق: ${R.miss}</span></div>
      ${R.moves.length ? `<div class="evn-sub">🔀 أسماء ستُنقل تحت أبيها الصحيح</div><div class="tl-tw" style="max-height:30vh"><table class="tl-t"><tbody>${R.moves.map(m => `<tr><td>${E(by[m.id].n)}</td><td><small>من: ${E(T.by[m.from] ? treeNasab(m.from, 3) : "—")}</small><br><b>إلى: ${E(nas(m.to, 4))}</b></td></tr>`).join("")}</tbody></table></div>` : ""}
      ${R.adds.length ? `<div class="evn-sub">➕ أسماء ستُضاف</div><div class="tl-tw" style="max-height:30vh"><table class="tl-t"><tbody>${R.adds.map(a => `<tr><td>${E(nas(a.id, 5))}</td></tr>`).join("")}</tbody></table></div>` : ""}
      ${Object.keys(R.map).length ? `<p class="tl-muted">وسيُربط ${Object.keys(R.map).length} من فروع البوابة بأجدادها في المشجرة تلقائياً (يمكن تعديله من «أدوات المشجرة»).</p>` : ""}
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="trSyncApply()">✅ تطبيق</button><button type="button" class="btn-action btn-outline" onclick="trClose()">إلغاء</button></div>`, true);
  };
  window.trSyncApply = async () => {
    const R = T.plan; if (!R) return;
    R.people.forEach(p => { if (R.ver.has(p.id)) p.v = 1; });
    T.data.people = R.people; T.data.branches = Object.assign({}, R.map, T.data.branches || {});
    index(); if (await save(`مطابقة مع سجل المساهمين: توثيق ${R.ver.size}، نقل ${R.moves.length}، إضافة ${R.adds.length}`, true)) { trClose(); render(); alert("تمت المطابقة وحُفظت المشجرة."); }
  };

  // =====================================================================
  // (2) ربط المشجرة بالبوابة: اختيار الاسم من المشجرة + ربط الفروع
  // =====================================================================
  window.treeBranchOf = id => { const B = T.data && T.data.branches || {}, inv = {}; Object.keys(B).forEach(k => { inv[B[k]] = k; }); let c = T.by[id], g = 0; while (c && g++ < 60) { if (inv[c.id]) return inv[c.id]; c = T.by[c.p]; } return ""; };
  window.treePick = async cb => {
    if (!T.data) { try { await load(); } catch (e) { alert(String(e.message) === "forbidden" ? "المشجرة متاحة للمدير ولجنة التوثيق فقط." : reqErr(e)); return; } }
    T.pickCb = cb;
    sheet(`<h3>🌳 اختيار من المشجرة</h3><input class="rec-input" id="tpQ" placeholder="اكتب الاسم ثم اسم الأب ثم الجد…" oninput="trPickTreeQ(this.value)" autocomplete="off"><div id="tpRes" class="tr-res"></div>
      <div class="evr-nm-a" style="margin-top:8px;"><button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`);
    setTimeout(() => { const q = $("tpQ"); if (q) q.focus(); }, 50);
  };
  window.trPickTreeQ = q => { $("tpRes").innerHTML = (q.trim() ? find(q, 15) : []).map(p => `<button type="button" class="tr-hit ${isF(p) ? "f" : ""}" onclick="trPickTreeDo('${p.id}')">${E(treeNasab(p.id, 4))}${treeBranchOf(p.id) ? ` <small class="tl-muted">— ${E(treeBranchOf(p.id))}</small>` : ""}</button>`).join(""); };
  window.trPickTreeDo = id => { const L = chain(id); const r = { id, first: (L[0] || {}).n || "", father: (L[1] || {}).n || "", grand: (L[2] || {}).n || "", branch: treeBranchOf(id), nasab: treeNasab(id), g: (L[0] || {}).g }; trClose(); if (T.pickCb) T.pickCb(r); };
  const origEvrEdit = window.evrEditName;
  if (typeof origEvrEdit === "function") window.evrEditName = function (id) {
    origEvrEdit.apply(this, arguments);
    const f = document.getElementById("evrNm_first"); if (!f || document.getElementById("evrTreeBtn")) return;
    const can = typeof reqMe !== "undefined" && reqMe && (reqMe.admin || /التوثيق/.test(String(reqMe.committee || "")));
    if (!can) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "evrTreeBtn"; b.className = "btn-action btn-outline att-btn"; b.style.margin = "6px 0"; b.textContent = "🌳 اختيار الاسم من المشجرة";
    b.onclick = () => treePick(r => { const m = document.getElementById("evrNameModal"); if (!m) return; const set = (k, v) => { const e = document.getElementById("evrNm_" + k); if (e) e.value = v; }; set("first", r.first); set("father", r.father); set("grand", r.grand);
      const s = document.getElementById("evrNm_branch"); if (s && r.branch) { const o = [...s.options].find(o => nk(o.value) === nk(r.branch)); if (o) s.value = o.value; } });
    const g = f.closest(".evr-nm-g"); if (g) g.parentNode.insertBefore(b, g);
  };
  function branchMapUi() {
    const names = [...new Set(((contribData || {}).branchesSummary || []).map(b => b.name))], B = T.data.branches || {};
    return `<div class="evn-sub">🔗 ربط فروع البوابة بالمشجرة</div><p class="tl-muted">لكل فرع في سجل المساهمين جدٌّ في المشجرة؛ بهذا الربط يُعرف فرع أي شخص تختاره من المشجرة (في تسجيل الفعاليات مثلاً).</p>
      <div class="tl-tw"><table class="tl-t"><tbody>${names.map(n => `<tr><td><b>${E(n)}</b></td><td>${B[n] && T.by[B[n]] ? E(treeNasab(B[n], 3)) : '<span class="tl-muted">غير مربوط</span>'}</td><td><button type="button" class="btn-action btn-outline att-btn" onclick='treePick(r=>trSetBranch(${JSON.stringify(n)},r.id))'>اختيار الجد</button></td></tr>`).join("")}</tbody></table></div>
      <div class="evn-sub">🔗 مطابقة مع سجل المساهمين</div><p class="tl-muted">يوثّق الأسماء المطابقة لسجل المساهمين، وينقل المكان الخطأ، ويضيف الناقص — مع معاينة قبل التطبيق.</p><button type="button" class="btn-action btn-gold" onclick="trSync()">🔗 مطابقة الآن</button>`;
  }
  window.trSetBranch = async (name, id) => { T.data.branches = Object.assign({}, T.data.branches || {}, { [name]: id }); if (await save(`ربط فرع ${name} بـ ${treeNasab(id, 2)}`, true)) render(); };

  // =====================================================================
  // (3) رسم شجري مرئي لذرية أي شخص — للطباعة والمشاركة
  // =====================================================================
  window.trChart = (id, depth, women) => {
    depth = depth || 3; women = women !== false; T.chart = { id, depth, women };
    const W = 112, Hh = 46, GX = 12, GY = 44; let x = 0; const nodes = [], links = [];
    const lay = (p, d) => { const K = d < depth ? kids(p.id).filter(c => women || !isF(c)) : []; const n = { p, d, k: [] };
      if (!K.length) { n.x = x; x += W + GX; } else { K.forEach(c => n.k.push(lay(c, d + 1))); n.x = (n.k[0].x + n.k[n.k.length - 1].x) / 2; }
      nodes.push(n); n.k.forEach(c => links.push([n, c])); return n; };
    lay(T.by[id], 0);
    const tw = Math.max(x - GX, W), th = (depth + 1) * (Hh + GY);
    const X = n => tw - n.x - W, Y = n => n.d * (Hh + GY) + 70; // من اليمين إلى اليسار
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tw + 40}" height="${th + 90}" viewBox="-20 0 ${tw + 40} ${th + 90}" font-family="Tahoma, Arial" direction="rtl">
      <rect x="-20" y="0" width="${tw + 40}" height="${th + 90}" fill="#FBF7EC"/>
      <text x="${tw / 2}" y="34" text-anchor="middle" font-size="22" font-weight="700" fill="#1E3821">ذرية ${E(treeNasab(id, 3))}</text>
      <text x="${tw / 2}" y="56" text-anchor="middle" font-size="12" fill="#6B776C">مشجرة أسرة آل شعيبي بالأحساء</text>
      ${links.map(([a, b]) => { const x1 = X(a) + W / 2, y1 = Y(a) + Hh, x2 = X(b) + W / 2, y2 = Y(b), ym = (y1 + y2) / 2; return `<path d="M${x1},${y1} V${ym} H${x2} V${y2}" fill="none" stroke="#8B6B3E" stroke-width="2"/>`; }).join("")}
      ${nodes.map(n => { const f = isF(n.p), c = n.d === 0 ? "#C9A646" : f ? "#FCEFF5" : "#EAF3EA", s = f ? "#C98AAA" : "#7FA683"; const more = n.d === depth && kids(n.p.id).length;
        return `<g><rect x="${X(n)}" y="${Y(n)}" width="${W}" height="${Hh}" rx="12" fill="${c}" stroke="${s}" stroke-width="1.5"/><text x="${X(n) + W / 2}" y="${Y(n) + (n.p.d || more ? 20 : 28)}" text-anchor="middle" font-size="${n.p.n.length > 10 ? 12 : 14}" font-weight="700" fill="${f ? "#8A2E5C" : "#1E3821"}">${E(n.p.n)}</text>${n.p.d ? `<text x="${X(n) + W / 2}" y="${Y(n) + 37}" text-anchor="middle" font-size="10" fill="#8A6A00">${f ? "رحمها الله" : "رحمه الله"}</text>` : more ? `<text x="${X(n) + W / 2}" y="${Y(n) + 37}" text-anchor="middle" font-size="10" fill="#6B776C">+${T.desc[n.p.id]}</text>` : ""}</g>`; }).join("")}
    </svg>`;
    T.svg = svg;
    sheet(`<h3>🖼️ رسم ذرية ${E(treeNasab(id, 2))}</h3>
      <div class="evr-nm-a" style="margin-bottom:8px;"><label>الأجيال <select class="rec-input" style="width:auto" onchange="trChart('${id}',+this.value,TREE.chart.women)">${[1, 2, 3, 4, 5, 6, 8, 12].map(d => `<option ${d === depth ? "selected" : ""}>${d}</option>`).join("")}</select></label>
      <label style="display:flex;gap:6px;align-items:center;font-weight:700;"><input type="checkbox" ${women ? "checked" : ""} onchange="trChart('${id}',TREE.chart.depth,this.checked)"> إظهار البنات</label></div>
      <div class="tr-chart" id="trChartBox">${svg}</div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="trChartPng()">🖼️ تنزيل صورة</button><button type="button" class="btn-action btn-outline" onclick="trChartPrint()">🖨️ طباعة / PDF</button><button type="button" class="btn-action btn-outline" onclick="trPerson('${id}')">رجوع</button></div>`, true);
    const bx = $("trChartBox"), rt = nodes[nodes.length - 1]; if (bx) bx.scrollLeft = Math.max(0, X(rt) + 20 + W / 2 - bx.clientWidth / 2);
  };
  window.trChartPrint = () => evrOpenPrint(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>مشجرة</title><style>@page{size:A3 landscape;margin:8mm}body{margin:0}svg{width:100%;height:auto}</style></head><body>${T.svg}<script>setTimeout(()=>print(),400)<\/script></body></html>`);
  window.trChartPng = () => {
    const img = new Image(), url = URL.createObjectURL(new Blob([T.svg], { type: "image/svg+xml" }));
    img.onload = () => { const sc = Math.min(2, 8000 / img.width); const c = document.createElement("canvas"); c.width = img.width * sc; c.height = img.height * sc; const g = c.getContext("2d"); g.scale(sc, sc); g.drawImage(img, 0, 0); URL.revokeObjectURL(url);
      c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "ذرية_" + T.by[T.chart.id].n + ".png"; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); }, "image/png"); };
    img.src = url;
  };

  // =====================================================================
  // (4) رسالة تهنئة بالمولود / تعزية بالوفاة بعد الحفظ
  // =====================================================================
  function shareMsg(p, kind) {
    const nas = treeNasab(p.id, 4);
    const txt = kind === "born" ? `🎉 تهنئة\nتتقدم أسرة آل شعيبي بالأحساء بالتهنئة بقدوم ${isF(p) ? "المولودة" : "المولود"} «${p.n}»\n${nas}\nجعله الله من مواليد السعادة وأقرّ به عين والديه.`
      : `🤲 انتقل${isF(p) ? "ت" : ""} إلى رحمة الله تعالى\n${nas}\nإنا لله وإنا إليه راجعون. نسأل الله ${isF(p) ? "لها" : "له"} المغفرة والرحمة ولأهله الصبر والسلوان.`;
    T.msg = txt;
    sheet(`<h3>${kind === "born" ? "🎉 رسالة تهنئة" : "🤲 رسالة تعزية"}</h3><p class="evr-nm-o">حُفظ في المشجرة ووصل إشعار للمجلس. هذه رسالة جاهزة لمجموعات الأسرة (يمكنك تعديلها):</p>
      <textarea class="rec-input" id="trMsgT" rows="6">${E(txt)}</textarea>
      <div class="evr-nm-a" style="margin-top:8px;"><button type="button" class="btn-action btn-gold" onclick="copyText(document.getElementById('trMsgT').value).then(o=>{if(o)this.textContent='✅ نُسخت'})">📋 نسخ</button><button type="button" class="btn-action btn-green" onclick="window.open('https://wa.me/?text='+encodeURIComponent(document.getElementById('trMsgT').value),'_blank')">💬 واتساب</button><button type="button" class="btn-action btn-outline" onclick="trPerson('${p.id}')">إغلاق</button></div>`);
  }

  // =====================================================================
  // (5) تنزيل Excel: أسماء النساء لا تُضمَّن إلا بطلب صريح
  // =====================================================================
  window.trXlsxAsk = () => sheet(`<h3>📥 تنزيل المشجرة Excel</h3><p class="evr-nm-o">حفاظاً على الخصوصية، يُنزَّل الملف بأسماء الذكور فقط، ويظهر عدد البنات لكل شخص دون أسمائهن.</p>
    <label style="display:flex;gap:8px;align-items:center;font-weight:700;margin:8px 0;"><input type="checkbox" id="trXw"> أريد تضمين أسماء النساء أيضاً (للاستخدام الداخلي فقط)</label>
    <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="trXlsx(document.getElementById('trXw').checked);trClose()">📥 تنزيل</button><button type="button" class="btn-action btn-outline" onclick="trClose()">إلغاء</button></div>`);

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
  .tr-arc{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}.tr-arc button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 8px;border:1px solid #E3D9BD;border-radius:12px;background:#FFFDF6;font-family:inherit;cursor:pointer}.tr-arc span{font-size:30px}.tr-arc small{color:#6B6B6B}
  .tr-dir{display:flex;flex-direction:column;gap:6px;margin-top:10px}.tr-dir>div{display:flex;gap:6px;align-items:center;border:1px solid #E6E1D2;border-radius:12px;padding:6px 8px;background:#fff}.tr-dn{flex:1;display:flex;gap:8px;align-items:center;border:0;background:none;font-family:inherit;text-align:right;cursor:pointer;font-size:14px}.tr-dn img{width:34px;height:34px;border-radius:50%;object-fit:cover}.tr-dir a.trd-btn{text-decoration:none;display:inline-flex;align-items:center}
  .tr-chips{display:flex;flex-wrap:wrap;gap:5px}.tr-chip{border:1.5px solid #C9D8EA;background:#F4F8FD;color:#1D4F91;border-radius:999px;padding:3px 11px;font-family:inherit;font-weight:700;cursor:pointer}.tr-chip.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-chip.d{opacity:.75}
  .tr-picks{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tr-picked{display:flex;justify-content:space-between;gap:8px;align-items:center;border:1.5px solid #C9D8EA;background:#F4F8FD;border-radius:12px;padding:8px 10px;color:#1D4F91}.tr-picked.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-picked button{border:none;background:none;cursor:pointer;font-weight:900;color:#B42318}
  .tr-kin{margin-top:12px;border:2px solid #C9A646;border-radius:16px;padding:14px;background:#FFFDF6}.tr-kin-t{font-size:1.1rem;line-height:1.9}.tr-kin-t span{background:#2F5233;color:#FFF7DC;border-radius:8px;padding:1px 10px;font-weight:900}.tr-kin-t.sm{font-size:.92rem;margin-top:4px}.tr-kin-t.sm span{background:#EEF5EE;color:#1E6B3A}
  .tr-gens{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.tr-gens span{background:#F2F7EE;border:1px solid #D7E6CF;border-radius:10px;padding:4px 10px;font-size:.8rem;color:#2F5233}.tr-gens b{margin-left:5px;font-size:.95rem}
  .tr-badge{display:inline-block;font-size:.75rem;font-weight:800;border-radius:999px;padding:2px 10px;background:#F2F2EE;color:#667085;margin:2px}.tr-badge.ok{background:#E6F4EA;color:#1E6B3A}.tr-badge.warn{background:#FFF4E5;color:#B54708}.tr-fn{color:#A23B72}
  .tr-prog{height:14px;background:#EFE8D3;border-radius:999px;overflow:hidden;margin-top:8px}.tr-prog>div{height:100%;background:linear-gradient(90deg,#C9A646,#2F5233)}
  .tr-chart{direction:ltr;overflow:auto;max-height:65vh;border:1px solid #E7DDBF;border-radius:12px;background:#FBF7EC}.tr-chart svg{display:block}
  .tr-cols{display:flex;gap:16px;justify-content:center;margin-top:10px;flex-wrap:wrap}.tr-col{display:flex;flex-direction:column;align-items:center;gap:2px}.tr-col i{font-style:normal;color:#999}.tr-k{border:1.5px solid #C9D8EA;background:#F4F8FD;color:#1D4F91;border-radius:10px;padding:4px 12px;font-weight:800}.tr-k.f{border-color:#EBC7DA;background:#FCF3F8;color:#A23B72}.tr-k.top{background:#C9A646;color:#1E3821;border-color:#C9A646}.tr-k.me{box-shadow:0 0 0 3px rgba(47,82,51,.25)}
  @media(max-width:640px){.tr-picks{grid-template-columns:1fr}.tr-stats{grid-template-columns:repeat(3,1fr)}.tr-stat b{font-size:1.1rem}.tr-tree ul{margin-inline-start:8px;padding-inline-start:6px}.tr-nm{font-size:.9rem}}`;
  document.head.appendChild(css);

  async function open() {
    $(T.host || "treeBody").innerHTML = '<div class="tl-muted" style="padding:14px;">⏳ جارٍ تحميل المشجرة...</div>';
    try { await load(); render(); } catch (e) { $(T.host || "treeBody").innerHTML = `<div class="tl-bad">${E(String(e.message) === "forbidden" ? "المشجرة متاحة للمدير ولجنة التوثيق و الإحصاء فقط." : reqErr(e))}</div>`; }
  }
  const origSV = window.switchView;
  window.switchView = function (v) {
    origSV(v); const tv = $("treeView"), b = $("tabTreeBtn"); if (tv) tv.style.display = v === "tree" ? "block" : "none"; if (b) b.classList.toggle("active", v === "tree");
    if (v === "tree") { T.host = null; if (T.tab === "contrib" || T.tab === "join") T.tab = "tree"; open(); }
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

  // ===================== الشجرة المرسومة =====================
  // رسم من الأعلى إلى الأسفل، يُفتح غصناً غصناً، مع تكبير وسحب بالإصبع، والبحث يقفز إلى الشخص ويلوّن طريقه حتى الجد الأعلى
  (function injectDrawCss() {
    if (document.getElementById("trDrawCss")) return;
    const st = document.createElement("style"); st.id = "trDrawCss";
    st.textContent = `
.trd-wrap{position:relative;border:1px solid #E3DCC8;border-radius:14px;background:linear-gradient(#EAF4FB 0%,#F4F9F1 70%,#EEF3E2 100%);overflow:hidden;height:min(74vh,700px);touch-action:none;user-select:none;-webkit-user-select:none}
.trd-wrap.fs{position:fixed;inset:0;z-index:2500;height:auto;border-radius:0}
.trd-wrap svg{display:block;width:100%;height:100%;cursor:grab}
.trd-wrap svg.drag{cursor:grabbing}
.trd-wrap.drag svg{cursor:grabbing}.trd-wrap.drag [filter]{filter:none}.trd-wrap.drag .trd-mini{opacity:.5}
#trdG{will-change:transform}

.trd-ctl{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:6px;z-index:2}
.trd-ctl button{width:40px;height:40px;border-radius:12px;border:1px solid #D8CFB6;background:#fff;font-size:18px;font-weight:700;color:#1E3821;box-shadow:0 2px 6px rgba(0,0,0,.08)}
.trd-top{position:absolute;top:8px;right:8px;left:60px;display:flex;gap:6px;z-index:2;flex-wrap:wrap}
.trd-top input{flex:1;min-width:140px;height:40px;border-radius:12px;border:1px solid #D8CFB6;padding:0 12px;font:inherit;background:#fff}
.trd-res{position:absolute;top:54px;right:8px;left:60px;z-index:3;max-height:45%;overflow:auto;background:#fff;border:1px solid #E3DCC8;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.12)}
.trd-res:empty{display:none}
.trd-res button{display:block;width:100%;text-align:right;padding:10px 12px;border:0;border-bottom:1px solid #F0EADB;background:#fff;font:inherit;color:#1E3821}
.trd-res button.f{color:#8A2E5C}
.trd-bot{position:absolute;bottom:8px;right:8px;left:8px;display:flex;gap:6px;justify-content:space-between;align-items:center;z-index:2;flex-wrap:wrap;pointer-events:none}
.trd-bot>*{pointer-events:auto}
.trd-chip{background:rgba(255,255,255,.94);border:1px solid #E3DCC8;border-radius:999px;padding:6px 12px;font-size:12.5px;color:#3B4A3C}
.trd-chip b{color:#1E3821}
.trd-btn{height:38px;border-radius:999px;border:1px solid #D8CFB6;background:#fff;padding:0 14px;font:inherit;font-weight:700;color:#1E3821}
.trd-btn.on{background:#1E3821;color:#fff;border-color:#1E3821}
.trd-mini{position:absolute;left:8px;bottom:58px;width:150px;height:104px;background:rgba(255,255,255,.88);border:1px solid #D8CFB6;border-radius:10px;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.1);cursor:pointer}
.trd-bleg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 2px}.trd-bleg button{border:1.5px solid;border-radius:999px;padding:3px 10px;font:inherit;font-size:12px;font-weight:700;background:#fff;cursor:pointer}
.trd-kin{position:absolute;top:54px;right:8px;left:60px;z-index:3;background:#FFFDF6;border:2px solid #C9A646;border-radius:12px;padding:8px 12px;font-size:13.5px;line-height:1.8;box-shadow:0 4px 12px rgba(0,0,0,.12)}.trd-kin span{background:#2F5233;color:#FFF7DC;border-radius:7px;padding:0 8px;font-weight:800}
.trd-leg{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:#5B665C;margin:8px 2px}
.trd-leg i{display:inline-block;width:14px;height:10px;border-radius:3px;margin-left:4px;vertical-align:middle}
.trd-view{display:inline-flex;border:1px solid #D8CFB6;border-radius:999px;overflow:hidden;margin-bottom:8px}
.trd-view button{border:0;background:#fff;padding:8px 16px;font:inherit;font-weight:700;color:#1E3821}
.trd-view button.on{background:#1E3821;color:#fff}
@media(max-width:700px){
  .trd-wrap{height:calc(100svh - 150px);min-height:420px;border-radius:12px}
  .trd-bot{flex-direction:column;align-items:stretch;gap:5px;bottom:6px;right:6px;left:6px}
  .trd-bot>span:last-child{flex-wrap:nowrap!important;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px}
  .trd-bot>span:last-child::-webkit-scrollbar{display:none}
  .trd-btn{height:36px;padding:0 12px;white-space:nowrap;flex:0 0 auto;font-size:13px}
  .trd-chip{align-self:flex-start;font-size:12px;max-width:100%}
  .trd-mini{width:104px;height:72px;bottom:96px;left:6px}
  .trd-ctl button{width:42px;height:42px}
}
@media print{.trd-ctl,.trd-top,.trd-bot{display:none}}`;
    document.head.appendChild(st);
  })();

  const DW = 108, DH = 56, DGX = 6, DGY = 96; // أبعاد البطاقة والمسافات
  T.view = T.view || "draw"; T.dopen = T.dopen || null; T.dv = T.dv || null; T.hl = T.hl || {}; T.sel = T.sel || null; T.eMode = false;
  const unsure = p => /تأكيد|غير واضح|غير متأكد/.test((p.nt || "") + p.n);

  function dDefaultOpen() {
    // يُفتح الطريق من الجد الأعلى حتى رؤوس الأفرع السبعة، وتبقى الأفرع مطويّة
    T.dopen = {};
    const heads = Object.values((T.data && T.data.branches) || {}).filter(id => T.by[id]);
    if (heads.length) heads.forEach(h => chain(h).slice(1).forEach(a => { T.dopen[a.id] = 1; }));
    else T.roots.forEach(r => { T.dopen[r.id] = 1; });
  }
  function dLayout() {
    if (T.full) return fullLayout();
    // شجرة تنبت من الأسفل: الجذع والجد الأعلى في الأسفل، والأجيال تصعد للأعلى
    let x = 0; const nodes = [], links = [], pos = {};
    const lay = (p, d) => {
      const K = T.dopen[p.id] ? kids(p.id) : []; const n = { p, d, k: [] };
      if (!K.length) { n.x = x; x += DW + DGX; }
      else { K.forEach(c => n.k.push(lay(c, d + 1))); n.x = (n.k[0].x + n.k[n.k.length - 1].x) / 2; }
      nodes.push(n); n.k.forEach(c => links.push([n, c])); return n;
    };
    T.roots.forEach(r => { lay(r, 0); x += DW; });
    const W = Math.max(x, DW);
    let maxD = 0; nodes.forEach(n => { if (n.d > maxD) maxD = n.d; });
    const TR = 150; // مساحة الجذع والأرض أسفل الجد الأعلى
    nodes.forEach(n => { n.X = W - n.x - DW; n.Y = (maxD - n.d) * (DH + DGY) - (n.k.length ? 0 : (Math.round(n.x / (DW + DGX)) % 2) * 22); pos[n.p.id] = n; }); // الأوراق الطرفية متعرجة قليلاً مثل الشجرة // من اليمين إلى اليسار
    return { nodes, links, pos, W, H: (maxD + 1) * (DH + DGY) + TR, maxD, TR };
  }
  // ورقة شجر حقيقية: قاعدة مستديرة ورأس مدبّب وحافة مسنّنة وعِرق أوسط وعروق جانبية وعنق (مثل أوراق المشجرة المطبوعة)
  const LEAF = (() => {
    const pt = [], N = 56;
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = -34 + 70 * t;
      let w = 22 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.85) * (1 - 0.3 * t);
      if (i % 2 && t > 0.1 && t < 0.93) w += 1.6;
      pt.push([x, w]);
    }
    const T_ = pt.map(([x, w]) => `${x.toFixed(1)},${(-w).toFixed(1)}`), B_ = pt.slice().reverse().map(([x, w]) => `${x.toFixed(1)},${w.toFixed(1)}`);
    return `M-34,0 L${T_.join(" L")} L${B_.join(" L")} Z`;
  })();
  const VEINS = `M-40,0 L33,0 M-14,0 Q-8,-9 0,-15 M-14,0 Q-8,9 0,15 M2,0 Q8,-8 15,-12 M2,0 Q8,8 15,12 M16,0 Q21,-5 25,-7 M16,0 Q21,5 25,7`;
  const LS = () => ({ sx: DW / 60, sy: (DH + 14) / 46 });
  // اتجاه الورقة: تميل للأعلى نحو جهة غصنها؛ وموضع قاعدتها (حيث يتصل الغصن)
  function leafPose(n, L) {
    const par = n.d ? L.pos[n.p.p] : null; const j = ((n.p.id.charCodeAt(n.p.id.length - 1) % 5) - 2) * 4;
    const dx = par ? n.X - par.X : 0; const mir = par ? dx > 0 : false; // اليمين = ورقة تتجه يميناً
    let ang = -20 + j + (par ? -Math.min(16, Math.abs(dx) / 16) : -25);
    const { sx, sy } = LS(), r = ang * Math.PI / 180, bx0 = -40 * sx, by0 = 0;
    let bx = bx0 * Math.cos(r) - by0 * Math.sin(r), by = bx0 * Math.sin(r) + by0 * Math.cos(r);
    if (!mir) bx = -bx; // صورة مرآة للأوراق المتجهة يساراً
    return { ang, mir: !mir, bx: DW / 2 + bx, by: DH / 2 + by };
  }
  const LEAFDEFS = `<defs>
    <linearGradient id="lgM" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#7DB45E"/><stop offset=".55" stop-color="#A9D48A"/><stop offset="1" stop-color="#CFE8B6"/></linearGradient>
    <linearGradient id="lgF" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#D98CB0"/><stop offset=".55" stop-color="#EDB9CF"/><stop offset="1" stop-color="#F8DDE8"/></linearGradient>
    <linearGradient id="lgO" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#C9A24E"/><stop offset=".55" stop-color="#E2C77E"/><stop offset="1" stop-color="#F3E3B2"/></linearGradient>
    <linearGradient id="lgH" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#D9A93A"/><stop offset="1" stop-color="#F7E08F"/></linearGradient>
    <filter id="lfSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.2" flood-color="#2E4A22" flood-opacity=".28"/></filter>
  </defs>`;
  // تلوين الأوراق حسب الفروع السبعة
  const BCOL = [["#1F6FB2", "#BFDDF5"], ["#D2691E", "#FAD9BC"], ["#7B3FB0", "#E2CCF5"], ["#C99A06", "#FBEBA8"], ["#0E8C80", "#BDEDE6"], ["#C0392B", "#F6C6C0"], ["#2C3E8F", "#C9D1F2"], ["#D81B8C", "#FAC8E6"]];
  function branchColors() {
    const heads = Object.entries((T.data && T.data.branches) || {}).filter(([, id]) => T.by[id]);
    const hi = {}; heads.forEach(([, id], i) => { hi[id] = i % BCOL.length; });
    const memo = {};
    const of = id => { if (memo[id] !== undefined) return memo[id]; let x = T.by[id], r = -1, g = 0; while (x && g++ < 60) { if (hi[x.id] !== undefined) { r = hi[x.id]; break; } x = T.by[x.p]; } memo[id] = r; return r; };
    const defs = `<defs><linearGradient id="lgN" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#B9B9B2"/><stop offset="1" stop-color="#F1F1EC"/></linearGradient>${BCOL.map((c, i) => `<linearGradient id="lgB${i}" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join("")}</defs>`;
    return { of, defs, heads: heads.map(([nm, id], i) => ({ nm, id, c: BCOL[i % BCOL.length] })) };
  }
  // ---------- الشجرة كاملة بتخطيط المشجرة المطبوعة ----------
  function fullLayout() {
    const P = T.data.people, lay = T.data.lay || {}, pos = {}, kidsOf = {};
    P.forEach(p => { (kidsOf[p.p] = kidsOf[p.p] || []).push(p); if (lay[p.id]) pos[p.id] = { x: lay[p.id][0], y: lay[p.id][1] }; });
    let pass = 0, left = P.filter(p => !pos[p.id]);
    while (left.length && pass++ < 12) {
      left.forEach(p => { const f = pos[p.p]; if (!f) return; const sib = (kidsOf[p.p] || []).filter(x => !lay[x.id]), i = sib.indexOf(p), n = sib.length, a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.45; pos[p.id] = { x: f.x + Math.cos(a) * 120, y: f.y + Math.sin(a) * 120 }; });
      left = P.filter(p => !pos[p.id]);
    }
    if (left.length) { let lx = 0; left.forEach(p => { pos[p.id] = { x: lx, y: -200 }; lx += 140; }); }
    const xs = Object.values(pos).map(q => q.x), ys = Object.values(pos).map(q => q.y);
    const x0 = Math.min(...xs) - 160, y0 = Math.min(...ys) - 110, W = Math.max(...xs) - x0 + 160, H = Math.max(...ys) - y0 + 420;
    const map = {}, nodes = P.map(p => { const q = pos[p.id]; const n = { p, d: 0, k: [], cx: q.x - x0, cy: q.y - y0 }; n.X = n.cx - DW / 2; n.Y = n.cy - DH / 2; map[p.id] = n; return n; });
    const links = P.filter(p => map[p.p]).map(p => [map[p.p], map[p.id]]);
    return { nodes, links, pos: map, W, H, maxD: 0, TR: 0, full: true };
  }
  function wholeSvg(L) {
    const hl = T.hl, sel = T.sel, BC = T.bcol ? branchColors() : null, wd = id => Math.min(50, 2.6 + Math.sqrt(T.desc[id] || 0) * 1.55);
    const root = L.nodes.find(n => !n.p.p) || L.nodes[0], gy = L.H - 70;
    // التاج: ظلال خضراء ناعمة خلف الأوراق الطرفية
    const crown = L.nodes.filter(n => !T.desc[n.p.id]).map(n => `<circle cx="${n.cx.toFixed(0)}" cy="${n.cy.toFixed(0)}" r="${58 + (n.p.id.charCodeAt(n.p.id.length - 1) % 4) * 6}"/>`).join("");
    // الجذع والأرض
    const tw = wd(root.p.id) * 2.3 + 50, cx = root.cx, top = root.cy + 6, bot = gy;
    const trunk = `<ellipse cx="${cx}" cy="${gy + 8}" rx="${Math.max(L.W * 0.3, 420)}" ry="50" fill="#BFD69E" opacity=".8"/>
      <path d="M${cx - tw * 1.35},${bot} C${cx - tw * 0.7},${bot - 40} ${cx - tw * 0.55},${top + 60} ${cx - tw * 0.4},${top} L${cx + tw * 0.4},${top} C${cx + tw * 0.55},${top + 60} ${cx + tw * 0.7},${bot - 40} ${cx + tw * 1.35},${bot} Q${cx},${bot + 18} ${cx - tw * 1.35},${bot} Z" fill="url(#bark)" stroke="#5C4128" stroke-width="2.5"/>
      <path d="M${cx - tw * 0.2},${bot - 12} C${cx - tw * 0.12},${bot - 90} ${cx + tw * 0.08},${top + 70} ${cx},${top + 12}" fill="none" stroke="#5C4128" stroke-width="3" opacity=".45"/>
      <path d="M${cx + tw * 0.25},${bot - 20} C${cx + tw * 0.3},${bot - 70} ${cx + tw * 0.15},${top + 90} ${cx + tw * 0.2},${top + 40}" fill="none" stroke="#5C4128" stroke-width="2" opacity=".35"/>`;
    // الأغصان: مستدقة من الأب إلى الابن، أغلظ كلما كثرت الذرية
    const ln = L.links.map(([a, b]) => { const on = hl[a.p.id] && hl[b.p.id], w = wd(b.p.id), w0 = Math.min(w * 1.25, wd(a.p.id)), x1 = a.cx, y1 = a.cy, x2 = b.cx, y2 = b.cy;
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, bend = ((b.p.id.charCodeAt(b.p.id.length - 1) % 3) - 1) * len * 0.08;
      const mx = x1 + dx * 0.5 + nx * bend, my = y1 + dy * 0.5 + ny * bend - len * 0.12, h0 = w0 / 2, h1 = Math.max(0.8, w * 0.32);
      const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
      const d = `M${P(x1 + nx * h0, y1 + ny * h0)} Q${P(mx + nx * (h0 + h1) / 2, my + ny * (h0 + h1) / 2)} ${P(x2 + nx * h1, y2 + ny * h1)} L${P(x2 - nx * h1, y2 - ny * h1)} Q${P(mx - nx * (h0 + h1) / 2, my - ny * (h0 + h1) / 2)} ${P(x1 - nx * h0, y1 - ny * h0)} Z`;
      return `<path d="${d}" fill="${on ? "#C9A646" : "url(#bark)"}" stroke="${on ? "#9C7A1E" : "#5C4128"}" stroke-width="${on ? 1.6 : 0.8}"/>`; }).join("");
    // الأوراق: ورقة شجر حقيقية لكل فرد واسمه عليها
    const nd = L.nodes.map(n => { const p = n.p, f = isF(p), on = hl[p.id], isSel = p.id === sel, par = L.pos[p.p], bi = BC ? BC.of(p.id) : -1, old = !p.p || T.gen[p.id] <= 2;
      const grad = isSel || on ? "lgH" : p.d ? "lgO" : bi >= 0 ? "lgB" + bi : old ? "lgO" : isNew(p) ? "lgNew" : f ? "lgF" : "lgM";
      const edge = isSel ? "#B42318" : on ? "#B8891F" : p.d ? "#8C6E2A" : bi >= 0 ? BCOL[bi][0] : f ? "#A85C82" : "#3F7A2B";
      let ang = par ? Math.atan2(n.cy - par.cy, n.cx - par.cx) * 180 / Math.PI : -90; const mir = ang > 90 || ang < -90; if (mir) ang = 180 - ang; if (ang > 180) ang -= 360;
      ang = Math.max(-38, Math.min(30, ang * 0.45));
      const nm = p.n.length > 12 ? p.n.slice(0, 11) + "…" : p.n, sx = Math.max(1.05, (nm.length * 10.5 + 24) / 70), sy = 0.95;
      return `<g class="trd-n" data-id="${p.id}" transform="translate(${n.cx.toFixed(0)},${n.cy.toFixed(0)})" style="cursor:pointer">
        <g transform="${mir ? "scale(-1,1) " : ""}rotate(${ang.toFixed(0)}) scale(${sx.toFixed(2)},${sy})" filter="url(#lfSh)"><path d="M-34,0 L-44,1.5" stroke="#5C4128" stroke-width="3" stroke-linecap="round"/><path d="${LEAF}" fill="url(#${grad})" stroke="${edge}" stroke-width="${isSel || on ? 2.6 : 1.1}" stroke-linejoin="round"${p.d ? ' stroke-dasharray="4 3"' : ""}/><path d="${VEINS}" stroke="${edge}" stroke-width="0.9" fill="none" opacity=".45"/></g>
        <text y="6" text-anchor="middle" font-size="17" font-weight="700" fill="${f && !old ? "#5E1238" : "#14301A"}" paint-order="stroke" stroke="rgba(255,255,255,.85)" stroke-width="3.4" stroke-linejoin="round">${E(nm)}${p.d ? " ✦" : ""}</text></g>`; }).join("");
    const defs = `<defs><linearGradient id="bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B4C2E"/><stop offset=".45" stop-color="#9A7651"/><stop offset="1" stop-color="#6B4C2E"/></linearGradient><linearGradient id="lgNew" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#B8E986"/><stop offset="1" stop-color="#F0FFD9"/></linearGradient><radialGradient id="crownG"><stop offset="0" stop-color="#8CC46B" stop-opacity=".55"/><stop offset="1" stop-color="#8CC46B" stop-opacity="0"/></radialGradient></defs>`;
    return `${LEAFDEFS}${BC ? BC.defs : ""}${defs}<g id="trdG"><rect x="-4000" y="-4000" width="${L.W + 8000}" height="${L.H + 8000}" fill="transparent"/><g fill="url(#crownG)">${crown}</g>${trunk}${ln}${nd}</g>`;
  }
  function dSvg(L) { return T.full ? wholeSvg(L) : dSvgN(L); }
  function dSvgN(L) {
    const hl = T.hl, sel = T.sel, wd = id => Math.min(26, 2.2 + Math.sqrt(T.desc[id] || 0) * 1.15);
    const gy = L.H - L.TR + DH;
    const roots = L.nodes.filter(n => n.d === 0);
    let base = `<ellipse cx="${L.W / 2}" cy="${gy + L.TR - 40}" rx="${Math.max(L.W * 0.55, 260)}" ry="46" fill="#CFE0B4" opacity=".75"/>`;
    roots.forEach(r => { const cx = r.X + DW / 2, w = wd(r.p.id) * 1.6 + 16, top = r.Y + DH - 4, bot = gy + L.TR - 52;
      base += `<path d="M${cx - w},${bot} C${cx - w * 0.55},${bot - 50} ${cx - w * 0.5},${top + 40} ${cx - w * 0.38},${top} L${cx + w * 0.38},${top} C${cx + w * 0.5},${top + 40} ${cx + w * 0.55},${bot - 50} ${cx + w},${bot} Q${cx},${bot + 14} ${cx - w},${bot} Z" fill="#8A6A45" stroke="#6B4F31" stroke-width="2"/>
        <path d="M${cx - w * 0.15},${bot - 10} C${cx - w * 0.1},${bot - 60} ${cx + w * 0.05},${top + 60} ${cx},${top + 10}" fill="none" stroke="#6B4F31" stroke-width="2" opacity=".55"/>`; });
    const BC = T.bcol ? branchColors() : null;
    const lk = L.links.map(([a, b]) => { const on = hl[a.p.id] && hl[b.p.id]; const pb = leafPose(b, L); const x1 = a.X + DW / 2, y1 = a.Y + DH / 2, x2 = b.X + pb.bx, y2 = b.Y + pb.by, ym = (y1 + y2) / 2;
      const w = wd(b.p.id); const d = `M${x1},${y1} C${x1},${ym} ${x2},${ym + 8} ${x2},${y2}`;
      return `<path d="${d}" fill="none" stroke="${on ? "#C9A646" : "#7A5C3B"}" stroke-width="${w + (on ? 3 : 0)}" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="${on ? "#F2DC8B" : "#A88560"}" stroke-width="${Math.max(1, w * 0.35)}" stroke-linecap="round" opacity=".7"/>`; }).join("");
    const nd = L.nodes.map(n => { const p = n.p, f = isF(p), K = kids(p.id), op = T.dopen[p.id], on = hl[p.id], isSel = p.id === sel;
      const old = n.d === 0 || T.gen[p.id] <= 2;
      const bi = BC ? BC.of(p.id) : -1;
      const grad = T.dmode ? (p.d ? "lgDd" : f ? "lgF" : "lgM") : isSel || on ? "lgH" : bi >= 0 ? "lgB" + bi : BC ? "lgN" : old ? "lgO" : f ? "lgF" : "lgM", vein = old ? "#9C7B2E" : f ? "#B5668C" : "#4F8A37", edge = isSel || on ? "#B8891F" : old ? "#8C6E2A" : f ? "#A85C82" : "#3F7A2B";
      const nm = p.n.length > 12 ? p.n.slice(0, 11) + "…" : p.n, fs = nm.length > 9 ? 12 : nm.length > 6 ? 13 : 14.5;
      const sub = p.d ? (f ? "رحمها الله" : "رحمه الله") : (K.length && !op ? `ذرية: ${T.desc[p.id]}` : "");
      const ps = leafPose(n, L), { sx, sy } = LS(), txt = "#14301A";
      return `<g class="trd-n" data-id="${p.id}" transform="translate(${n.X},${n.Y})">
        <g transform="translate(${DW / 2},${DH / 2}) ${ps.mir ? "scale(-1,1)" : ""} rotate(${ps.ang.toFixed(1)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})" filter="url(#lfSh)">
          <path d="M-33,0 L-42,1.5" stroke="#6E5233" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="${LEAF}" fill="url(#${grad})" stroke="${edge}" stroke-width="${isSel || on ? 2.4 : 1}" stroke-linejoin="round" ${p.d ? 'stroke-dasharray="4 3"' : ""}/>
          <path d="${VEINS}" stroke="${vein}" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/>
        </g>
        <text x="${DW / 2}" y="${sub ? 27 : 33}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${f && !old ? "#5E1238" : txt}" paint-order="stroke" stroke="rgba(255,255,255,.82)" stroke-width="3.2" stroke-linejoin="round">${E(nm)}</text>
        ${sub ? `<text x="${DW / 2}" y="41" text-anchor="middle" font-size="10" fill="${p.d ? "#6E4F00" : "#2F3F30"}" paint-order="stroke" stroke="rgba(255,255,255,.8)" stroke-width="2.6">${E(sub)}</text>` : ""}
        ${p.d ? `<text x="${DW / 2 - 26}" y="17" font-size="11" fill="#8A6A00">✦</text>` : ""}${isNew(p) ? `<g transform="translate(10,8)"><circle r="9" fill="#E7F6DD" stroke="#4E9A3C" stroke-width="1.2"/><text y="4.5" text-anchor="middle" font-size="11">🌱</text></g>` : ""}
        ${p.ph ? `<clipPath id="cp_${p.id}"><circle cx="${DW - 12}" cy="${DH - 6}" r="13"/></clipPath><circle cx="${DW - 12}" cy="${DH - 6}" r="14.5" fill="#fff" stroke="${edge}" stroke-width="1.2"/><image href="${p.ph}" x="${DW - 25}" y="${DH - 19}" width="26" height="26" clip-path="url(#cp_${p.id})" preserveAspectRatio="xMidYMid slice"/>` : ""}
        ${unsure(p) && T.edit ? `<circle cx="${DW - 16}" cy="8" r="7" fill="#F79009"/><text x="${DW - 16}" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">؟</text>` : ""}
        ${K.length ? `<g class="trd-t" data-t="${p.id}" transform="translate(${DW / 2},-4)"><circle r="10" fill="${op ? "#fff" : "#2E5A2F"}" stroke="#2E5A2F" stroke-width="1.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="${op ? "#2E5A2F" : "#fff"}">${op ? "−" : "+"}</text></g>` : ""}
      </g>`; }).join("");
    return `${LEAFDEFS}${BC ? BC.defs : ""}${T.dmode ? '<defs><linearGradient id="lgDd" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#8E8E86"/><stop offset="1" stop-color="#DADAD2"/></linearGradient></defs>' : ""}<g id="trdG">${base}${lk}${nd}</g>`;
  }

  function renderDraw() {
    const box = $(T.host || "treeBody");
    if (!T.dopen) dDefaultOpen();
    box.innerHTML = `${viewSwitch()}
      <div class="trd-wrap" id="trdWrap">
        <svg id="trdSvg" xmlns="http://www.w3.org/2000/svg" font-family="Tahoma, Arial" direction="rtl"></svg>
        <div class="trd-top"><input id="trdQ" placeholder="🔍 ابحث: محمد عبدالله…" oninput="trdSearch(this.value)" autocomplete="off"><button type="button" class="trd-btn trd-all${T.full ? " on" : ""}" onclick="trdAll()" title="فتح كل الأغصان والأوراق">🌳 الشجرة كاملة</button><button type="button" class="trd-btn" onclick="trdRoot()" title="الرجوع إلى الجد الأول">⤓ الجد الأول</button></div>
        <div class="trd-res" id="trdRes"></div>
        <canvas class="trd-mini" id="trdMini" width="150" height="104" title="الخريطة المصغّرة — اضغط للانتقال"></canvas>
        <div class="trd-ctl"><button type="button" title="تكبير" onclick="trdZoom(1.25)">+</button><button type="button" title="تصغير" onclick="trdZoom(0.8)">−</button><button type="button" title="ملاءمة الشاشة" onclick="trdFit()">⤢</button><button type="button" title="ملء الشاشة" onclick="trdFs()">⛶</button></div>
        <div class="trd-bot"><span class="trd-chip" id="trdInfo"></span>
          <span style="display:flex;gap:6px;flex-wrap:wrap;">${T.edit ? `<button type="button" class="trd-btn${T.eMode ? " on" : ""}" id="trdEBtn" onclick="trdEMode()">✏️ وضع التعديل</button><button type="button" class="trd-btn${T.dmode ? " on" : ""}" id="trdDBtn" onclick="trdDead()">🤲 تحديد المتوفين</button>` : ""}<button type="button" class="trd-btn" onclick="trdMe()">📍 أين أنا؟</button><button type="button" class="trd-btn${T.kmode ? " on" : ""}" id="trdKBtn" onclick="trdKin()">🔗 القرابة على الشجرة</button><button type="button" class="trd-btn${T.bcol ? " on" : ""}" onclick="trdBcol()">🎨 ألوان الفروع</button><button type="button" class="trd-btn" onclick="trdReset()">↺ الأفرع</button><button type="button" class="trd-btn" onclick="trdPrintSel()">🖨️ طباعة الفرع</button><button type="button" class="trd-btn" onclick="trdExport()">🖼️ حفظ صورة / PDF</button></span></div>
      </div>
      <div class="trd-leg"><span><i style="background:#BFDDA9;border:1px solid #5F9447;border-radius:50% 50% 50% 0"></i>ذكر</span><span><i style="background:#F6D7E4;border:1px solid #C47F9F;border-radius:50% 50% 50% 0"></i>أنثى</span><span><i style="background:#fff;border:1px dashed #8A6A00"></i>✦ متوفى/متوفاة</span>${T.edit ? '<span><i style="background:#F79009"></i>؟ يحتاج تأكيد</span>' : ""}<span>الشجرة تنبت من الجذع (الجد الأعلى) إلى الأعلى · (+ / −) فتح وطي الذرية · الرقم = عدد الذرية · اضغط الاسم لبطاقته</span></div>`;
    if (T.bcol) { const BC = branchColors(); box.insertAdjacentHTML("beforeend", `<div class="trd-bleg">${BC.heads.map(h => `<button type="button" style="border-color:${h.c[0]};color:${h.c[0]}" onclick="trdGo('${h.id}')"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${h.c[0]};margin-left:4px"></i>${E(h.nm)}</button>`).join("")}</div>`); }
    dPaint(true);
    dBind();
    const mc = $("trdMini"); if (mc) mc.addEventListener("click", e => { const r = mc.getBoundingClientRect(), M = T.mini; if (!M) return; const x = (e.clientX - r.left - M.ox) / M.k, y = (e.clientY - r.top - M.oy) / M.k, B = dBox(); T.dv.tx = B.w / 2 - x * T.dv.s; T.dv.ty = B.h / 2 - y * T.dv.s; dApply(); });
  }
  // الخريطة المصغّرة: كل الشجرة المعروضة مع مستطيل يبيّن ما تراه الآن
  function dMini() {
    const c = $("trdMini"), L = T.dL; if (!c || !L || !T.dv) return; const g = c.getContext("2d"), W = c.width, H = c.height;
    const k = Math.min((W - 10) / L.W, (H - 10) / L.H), ox = (W - L.W * k) / 2, oy = (H - L.H * k) / 2; T.mini = { k, ox, oy };
    g.clearRect(0, 0, W, H);
    g.strokeStyle = "#A88560"; g.lineWidth = 1; g.beginPath(); L.links.forEach(([a, b]) => { g.moveTo(ox + (a.X + DW / 2) * k, oy + (a.Y + DH / 2) * k); g.lineTo(ox + (b.X + DW / 2) * k, oy + (b.Y + DH / 2) * k); }); g.stroke();
    L.nodes.forEach(n => { g.fillStyle = T.hl[n.p.id] ? "#C9A646" : isF(n.p) ? "#D98CB0" : "#6FAF55"; g.fillRect(ox + (n.X + DW / 2) * k - 1.5, oy + (n.Y + DH / 2) * k - 1.5, 3, 3); });
    const B = dBox(), v = T.dv; g.strokeStyle = "#B42318"; g.lineWidth = 1.5; g.strokeRect(ox + (-v.tx / v.s) * k, oy + (-v.ty / v.s) * k, (B.w / v.s) * k, (B.h / v.s) * k);
  }
  function viewSwitch() {
    return `<div class="trd-view"><button type="button" class="${T.view === "draw" ? "on" : ""}" onclick="trdView('draw')">🌳 الشجرة المرسومة</button><button type="button" class="${T.view === "list" ? "on" : ""}" onclick="trdView('list')">📋 القائمة</button></div>`;
  }
  window.trdView = v => { T.view = v; renderTree(); };

  function dPaint(first) {
    const svg = $("trdSvg"); if (!svg) return;
    T.dL = dLayout(); svg.innerHTML = dSvg(T.dL);
    if (first && !T.dv) { const c = T.dL.pos[T.sel] || T.dL.pos[(T.roots[0] || {}).id]; dFitOrCenter(c); } else dApply();
    const shown = T.dL.nodes.length; $("trdInfo").innerHTML = `المعروض <b>${shown}</b> من <b>${T.data.people.length}</b>${T.sel && T.by[T.sel] ? ` · المحدد: <b>${E(treeNasab(T.sel, 3))}</b>` : ""}`;
  }
  // لا تخرج الشجرة من الشاشة: يبقى جزء منها ظاهراً دائماً
  function dClamp() { const L = T.dL, v = T.dv; if (!L || !v) return; const B = dBox(), W = L.W * v.s, H = L.H * v.s, m = Math.min(120, B.w * 0.3);
    v.tx = Math.min(B.w - m, Math.max(m - W, v.tx)); v.ty = Math.min(B.h - m, Math.max(m - H, v.ty)); }
  function dApply() { dClamp(); const g = $("trdG"); if (g && T.dv) g.setAttribute("transform", `translate(${T.dv.tx},${T.dv.ty}) scale(${T.dv.s})`); if (!T.miniQ) { T.miniQ = 1; requestAnimationFrame(() => { T.miniQ = 0; dMini(); }); } }
  function dBox() { const w = $("trdWrap"); return w ? { w: w.clientWidth, h: w.clientHeight } : { w: 360, h: 500 }; }
  function dFitOrCenter(n) {
    const B = dBox(), L = T.dL; const s = Math.min(1.2, Math.max(0.15, Math.min((B.w - 20) / L.W, (B.h - 120) / L.H)));
    if (s >= 0.55 || !n) T.dv = { s, tx: (B.w - L.W * s) / 2, ty: B.h - 56 - L.H * s };
    else { T.dv = { s: B.w < 700 ? 0.5 : 0.75, tx: 0, ty: 0 }; dCenter(n.p.id); T.dv.ty = B.h - (B.w < 700 ? 110 : 56) - L.H * T.dv.s; dApply(); return; } // الجذع في أسفل الشاشة
    dApply();
  }
  function dCenter(id, s) {
    const n = T.dL.pos[id]; if (!n) return; const B = dBox(); T.dv = T.dv || { s: 1 }; if (s) T.dv.s = s;
    T.dv.tx = B.w / 2 - (n.X + DW / 2) * T.dv.s; T.dv.ty = B.h / 2 - (n.Y + DH / 2) * T.dv.s; dApply();
  }
  window.trdZoom = (k, cx, cy) => { const B = dBox(); cx = cx == null ? B.w / 2 : cx; cy = cy == null ? B.h / 2 : cy; const s0 = T.dv.s, s1 = Math.min(3, Math.max(0.03, s0 * k));
    T.dv.tx = cx - (cx - T.dv.tx) * (s1 / s0); T.dv.ty = cy - (cy - T.dv.ty) * (s1 / s0); T.dv.s = s1; dApply(); };
  window.trdFit = () => { T.dv = null; const B = dBox(), L = T.dL; const s = Math.max(0.03, Math.min(1.2, (B.w - 20) / L.W, (B.h - (L.full ? 150 : 120)) / L.H)); T.dv = { s, tx: (B.w - L.W * s) / 2, ty: L.full ? Math.max(56, (B.h - L.H * s) / 2 + 20) : B.h - 56 - L.H * s }; dApply(); };
  window.trdFs = () => { const w = $("trdWrap"); if (!w) return; w.classList.toggle("fs"); document.body.style.overflow = w.classList.contains("fs") ? "hidden" : ""; setTimeout(() => T.sel ? dCenter(T.sel) : trdFit(), 60); };
  window.trdAll = () => { T.full = true; T.hl = {}; T.sel = null; T.kA = null; T.dv = null; renderTree(); trdFit(); };
  window.trdRoot = () => { const r = T.roots[0]; if (!r) return; T.full = false; T.hl = { [r.id]: 1 }; T.sel = r.id; T.kA = null; T.dopen = { [r.id]: 1 }; T.dv = null; renderTree(); const B = dBox(); dCenter(r.id, B.w < 700 ? 0.8 : 1); T.dv.ty = B.h - (B.w < 700 ? 140 : 110) - (T.dL.pos[r.id].Y + DH) * T.dv.s; dApply(); };
  window.trdReset = () => { T.full = false; T.hl = {}; T.sel = null; dDefaultOpen(); T.dv = null; dPaint(true); };
  // تحديد المتوفين بسرعة: اضغط على الأوراق واحدة تلو الأخرى ثم احفظ مرة واحدة
  T.dChg = {};
  const dInfo = () => { const n = Object.keys(T.dChg).length, i = $("trdInfo"); if (!i) return;
    i.innerHTML = `🤲 اضغط على الورقة لتبديل حالتها (الرمادي = متوفى) · <label style="white-space:nowrap"><input type="checkbox" id="trdDAnc" ${T.dAnc !== false ? "checked" : ""} onchange="TREE.dAnc=this.checked"> مع آبائه وأجداده</label> ${n ? `· <b>${n}</b> تغيير <button type="button" class="trd-btn on" style="height:28px;padding:0 10px" onclick="trdDeadSave()">💾 حفظ</button> <button type="button" class="trd-btn" style="height:28px;padding:0 10px" onclick="trdDeadUndo()">تراجع</button>` : ""}`; };
  const dRedraw = () => { $("trdSvg").innerHTML = dSvg(T.dL); dApply(); dInfo(); };
  function deadTap(id) {
    const p = T.by[id]; if (!p) return; const to = p.d ? 0 : 1;
    const L = to && T.dAnc !== false ? chain(id) : [p];
    L.forEach(x => { if (!!x.d === !!to) return; if (!(x.id in T.dChg)) T.dChg[x.id] = x.d ? 1 : 0; x.d = to; if (T.dChg[x.id] === to) delete T.dChg[x.id]; });
    T.sel = id; dRedraw();
  }
  window.trdDead = async () => {
    if (T.dmode && Object.keys(T.dChg).length) { if (confirm("حفظ التغييرات قبل الخروج؟")) { if (!(await trdDeadSave())) return; } else trdDeadUndo(); }
    T.dmode = !T.dmode; if (T.dmode) { T.kmode = false; T.eMode = false; } const b = $("trdDBtn"); if (b) b.classList.toggle("on", T.dmode);
    if (T.dmode) dRedraw(); else { $("trdSvg").innerHTML = dSvg(T.dL); dApply(); $("trdInfo").innerHTML = `المعروض <b>${T.dL.nodes.length}</b> من <b>${T.data.people.length}</b>`; }
  };
  window.trdDeadUndo = () => { Object.entries(T.dChg).forEach(([id, v]) => { if (T.by[id]) T.by[id].d = v; }); T.dChg = {}; dRedraw(); };
  window.trdDeadSave = async () => {
    const ids = Object.keys(T.dChg); if (!ids.length) return true;
    const dead = ids.filter(i => T.by[i] && T.by[i].d).length, alive = ids.length - dead;
    const ok = await save(`تحديد المتوفين: ${dead ? dead + " وفاة" : ""}${dead && alive ? " و" : ""}${alive ? alive + " إلغاء وفاة" : ""}`, true);
    if (ok) { T.dChg = {}; const dv = T.dv; render(); if (dv && T.dv) { T.dv = dv; dApply(); } if (T.dmode) setTimeout(dInfo, 50); } return ok;
  };
  window.trDeadOne = async id => {
    const p = T.by[id]; if (!p) return; const to = p.d ? 0 : 1;
    if (!confirm(to ? `تسجيل وفاة «${treeNasab(id, 3)}»؟` : `إلغاء تسجيل الوفاة عن «${treeNasab(id, 3)}»؟`)) return;
    p.d = to; if (await save((to ? "تسجيل وفاة " : "إلغاء وفاة ") + p.n)) { render(); if (to) shareMsg(p, "dead"); else trPerson(id); } else p.d = to ? 0 : 1;
  };
  window.trdEMode = () => { T.eMode = !T.eMode; const b = $("trdEBtn"); if (b) b.classList.toggle("on", T.eMode); const i = $("trdInfo"); if (i && T.eMode) i.innerHTML = "✏️ اضغط أي اسم لتعديله مباشرة"; };
  window.trdPrintSel = () => { if (!T.sel || !T.by[T.sel]) { alert("اضغط اسم شخص في الشجرة أولاً، ثم «طباعة الفرع» لطباعة ذريته."); return; } trChart(T.sel, 4); };

  function dToggle(id) {
    const n0 = T.dL.pos[id]; const before = n0 ? { x: n0.X, y: n0.Y } : null;
    T.dopen[id] = !T.dopen[id];
    if (!T.dopen[id]) descList(id).forEach(c => { delete T.dopen[c.id]; });
    T.dL = dLayout(); $("trdSvg").innerHTML = dSvg(T.dL);
    const n1 = T.dL.pos[id]; if (before && n1) { T.dv.tx += (before.x - n1.X) * T.dv.s; T.dv.ty += (before.y - n1.Y) * T.dv.s; } // يبقى الشخص في مكانه على الشاشة
    dApply(); $("trdInfo").innerHTML = `المعروض <b>${T.dL.nodes.length}</b> من <b>${T.data.people.length}</b>`;
  }
  function dTap(id) {
    if (T.dmode) { deadTap(id); return; }
    if (T.kmode) { kinTap(id); return; }
    T.sel = id; T.hl = {}; chain(id).forEach(a => { T.hl[a.id] = 1; });
    $("trdSvg").innerHTML = dSvg(T.dL); dApply();
    $("trdInfo").innerHTML = `المحدد: <b>${E(treeNasab(id, 4))}</b>`;
    if (T.eMode && T.edit) trEdit(id); else trPerson(id);
  }

  // صلة القرابة على الشجرة نفسها: اضغط شخصين فيتلوّن الطريق بينهما والجد المشترك
  window.trdKin = () => { T.kmode = !T.kmode; T.kA = null; const b = $("trdKBtn"); if (b) b.classList.toggle("on", T.kmode); const k = $("trdKinBox"); if (k) k.remove();
    if (T.kmode) $("trdInfo").innerHTML = "🔗 اضغط على <b>الشخص الأول</b> ثم الثاني"; else { T.hl = {}; $("trdSvg").innerHTML = dSvg(T.dL); dApply(); } };
  function kinTap(id) {
    if (!T.kA) { T.kA = id; T.hl = { [id]: 1 }; T.sel = id; $("trdSvg").innerHTML = dSvg(T.dL); dApply(); $("trdInfo").innerHTML = `الأول: <b>${E(treeNasab(id, 3))}</b> — اضغط الآن على الشخص الثاني`; return; }
    const A = T.kA, R = kinship(A, id), R2 = kinship(id, A); T.hl = {}; T.sel = id;
    if (R.lca) { [A, id].forEach(x => { for (const a of chain(x)) { T.hl[a.id] = 1; if (a.id === R.lca.id) break; } }); [A, id].forEach(x => chain(x).slice(1).forEach(a => { T.dopen[a.id] = 1; })); T.dL = dLayout(); }
    $("trdSvg").innerHTML = dSvg(T.dL); dApply(); T.kA = null;
    const a = T.by[A], b = T.by[id], w = $("trdWrap"); let k = $("trdKinBox"); if (!k) { k = document.createElement("div"); k.id = "trdKinBox"; k.className = "trd-kin"; w.appendChild(k); }
    k.innerHTML = R.lca ? `<b>${E(b.n)}</b> ${isF(b) ? "هي" : "هو"} <span>${E(T.join(R.t, a.n))}</span><br><b>${E(a.n)}</b> ${isF(a) ? "هي" : "هو"} <span>${E(T.join(R2.t, b.n))}</span><br><small>يلتقيان في: <b>${E(treeNasab(R.lca.id, 3))}</b> (الطريق ملوّن بالذهبي)</small> <button type="button" class="trd-btn" style="height:28px;padding:0 10px" onclick="this.parentNode.remove()">✕</button>` : `${E(R.t)} <button type="button" class="trd-btn" style="height:28px" onclick="this.parentNode.remove()">✕</button>`;
    $("trdInfo").innerHTML = "🔗 لصلة أخرى اضغط شخصين جديدين";
  }
  // أين أنا؟ — يفتح الشجرة على العضو الذي دخل البوابة (يُحفظ اختياره على جهازه)
  window.trdMe = () => {
    let me = null; try { me = localStorage.getItem("tr_me"); } catch (e) {}
    if (me && T.by[me]) { trdGo(me); return; }
    const nm = (typeof reqMe !== "undefined" && reqMe && reqMe.name) || "";
    const R = nm ? find(nm, 8) : [];
    if (R.length === 1) { try { localStorage.setItem("tr_me", R[0].id); } catch (e) {} trdGo(R[0].id); return; }
    const box = $("trdRes"); if (!box) return;
    box.innerHTML = `<div class="tl-muted" style="padding:8px 12px;">${R.length ? "اختر اسمك ليُحفظ على هذا الجهاز:" : "اكتب اسمك في البحث، ثم افتح بطاقتك واضغط «📍 هذا أنا»."}</div>` + R.map(p => `<button type="button" onclick="trSetMe('${p.id}')">${E(treeNasab(p.id, 4))}</button>`).join("");
    if (!R.length) { const q = $("trdQ"); if (q) q.focus(); }
  };
  window.trSetMe = id => { try { localStorage.setItem("tr_me", id); } catch (e) {} trClose(); if (T.tab !== "tree") { T.tab = "tree"; render(); } if (T.view === "list") T.view = "draw"; if (!$("trdSvg")) renderTree(); trdGo(id); };
  window.trdBcol = () => { T.bcol = !T.bcol; const dv = T.dv; renderTree(); if (dv) { T.dv = dv; dApply(); } };
  // حفظ الشجرة المعروضة صورة عالية الدقة أو PDF
  function fullSvg() {
    const L = T.dL, pad = 30, W = L.W + pad * 2, H = L.H + pad * 2 + 40;
    const inner = dSvg(L).replace('<g id="trdG">', `<g transform="translate(${pad},${pad + 40})">`);
    const title = `<text x="${W / 2}" y="36" text-anchor="middle" font-size="26" font-weight="700" fill="#1E3821">مشجرة أسرة آل شعيبي بالأحساء${T.sel && T.by[T.sel] ? " — " + E(treeNasab(T.sel, 2)) : ""}</text>`;
    return { W, H, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Tahoma, Arial" direction="rtl"><rect width="${W}" height="${H}" fill="#F6FAF2"/>${title}${inner}</svg>` };
  }
  window.trdExport = () => sheet(`<h3>🖼️ حفظ الشجرة</h3><p class="evr-nm-o">يُحفظ الجزء المفتوح من الشجرة الآن (افتح الأغصان التي تريدها أولاً). المعروض: <b>${T.dL ? T.dL.nodes.length : 0}</b> اسماً.</p>
    <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="trdPng()">🖼️ صورة PNG عالية الدقة</button><button type="button" class="btn-action btn-outline" onclick="trdPdf()">📄 PDF للطباعة</button></div><div class="evn-sub">🗺️ الشجرة كاملة لوحةً كبيرة (بتخطيط المشجرة المطبوعة)</div><div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="trPoster('A0')">🖨️ لوحة A0</button><button type="button" class="btn-action btn-outline" onclick="trPoster('A1')">🖨️ لوحة A1</button><button type="button" class="btn-action btn-outline" onclick="trPosterPng()">🖼️ صورة PNG كبيرة</button><button type="button" class="btn-action btn-outline" onclick="trClose()">إغلاق</button></div>`);
  window.trdPng = () => {
    const F = fullSvg(), sc = Math.max(0.4, Math.min(2.5, 14000 / Math.max(F.W, F.H))), img = new Image();
    img.onload = () => { const c = document.createElement("canvas"); c.width = Math.round(F.W * sc); c.height = Math.round(F.H * sc); const g = c.getContext("2d"); g.scale(sc, sc); g.drawImage(img, 0, 0);
      c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "مشجرة_آل_شعيبي.png"; document.body.appendChild(a); a.click(); a.remove(); trClose(); }, "image/png"); };
    img.onerror = () => alert("تعذّر إنشاء الصورة — جرّب PDF.");
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(F.svg);
  };
  window.trdPdf = () => {
    const F = fullSvg(), w = window.open("", "_blank"); if (!w) { alert("اسمح بفتح النوافذ المنبثقة ثم أعد المحاولة."); return; }
    w.document.write(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>مشجرة آل شعيبي</title><style>@page{size:${F.W > F.H ? "A3 landscape" : "A3 portrait"};margin:8mm}html,body{margin:0}svg{width:100%;height:auto;display:block}</style></head><body>${F.svg}<script>setTimeout(()=>print(),400)<\/script></body></html>`); w.document.close(); trClose();
  };

  function dBind() {
    const svg = $("trdSvg"), wrap = $("trdWrap"); if (!svg) return;
    const P = new Map(); let start = null, moved = false, pinch = null, raf = 0, lastTap = 0;
    const pt = e => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const paint = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; dApply(); }); };
    const begin1 = q => { start = { x: q.x, y: q.y, tx: T.dv.tx, ty: T.dv.ty }; };
    const begin2 = () => { const [a, b] = [...P.values()]; pinch = { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), s: T.dv.s, tx: T.dv.tx, ty: T.dv.ty, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; };
    svg.addEventListener("pointerdown", e => {
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      P.set(e.pointerId, pt(e));
      if (P.size === 1) { moved = false; begin1(pt(e)); start.tgt = e.target; }
      if (P.size === 2) { moved = true; begin2(); wrap.classList.add("drag"); }
    });
    svg.addEventListener("pointermove", e => {
      if (!P.has(e.pointerId)) return; P.set(e.pointerId, pt(e));
      if (P.size >= 2 && pinch) {
        const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        const s1 = Math.min(3, Math.max(0.03, pinch.s * d / pinch.d));
        T.dv.s = s1; T.dv.tx = cx - (pinch.cx - pinch.tx) * (s1 / pinch.s); T.dv.ty = cy - (pinch.cy - pinch.ty) * (s1 / pinch.s); paint(); return;
      }
      if (P.size === 1 && start) {
        const q = pt(e), dx = q.x - start.x, dy = q.y - start.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) > 8) { moved = true; wrap.classList.add("drag"); }
        if (moved) { T.dv.tx = start.tx + dx; T.dv.ty = start.ty + dy; paint(); }
      }
    });
    const end = e => {
      const was = P.size; P.delete(e.pointerId);
      if (was === 2 && P.size === 1) { pinch = null; begin1([...P.values()][0]); return; } // إصبع رُفع بعد التكبير: نكمل السحب بلا قفزة
      if (P.size === 0) {
        wrap.classList.remove("drag"); pinch = null;
        if (was === 1 && start && !moved && e.type === "pointerup") {
          const now = Date.now(), q = pt(e);
          const el = document.elementFromPoint(e.clientX, e.clientY) || start.tgt; const t = el && el.closest && el.closest(".trd-t"); const n = el && el.closest && el.closest(".trd-n");
          if (t) dToggle(t.dataset.t); else if (n) dTap(n.dataset.id);
          else if (now - lastTap < 320) { trdZoom(1.8, q.x, q.y); lastTap = 0; } else lastTap = now; // نقرتان على الفراغ = تكبير
        }
        start = null; dApply();
      }
    };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end); svg.addEventListener("lostpointercapture", e => { if (P.has(e.pointerId)) end(e); });
    let wt = 0; svg.addEventListener("wheel", e => { e.preventDefault(); const q = pt(e); wrap.classList.add("drag"); clearTimeout(wt); wt = setTimeout(() => wrap.classList.remove("drag"), 180);
      const k = Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.0022); trdZoom(k, q.x, q.y); }, { passive: false });
    document.addEventListener("keydown", function esc(e) { const w = $("trdWrap"); if (!w) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape" && w.classList.contains("fs")) trdFs(); });
  }

  window.trdSearch = q => {
    const box = $("trdRes"); if (!box) return; const R = q.trim() ? find(q, 25) : [];
    box.innerHTML = q.trim() ? (R.length ? R.map(p => `<button type="button" class="${isF(p) ? "f" : ""}" onclick="trdGo('${p.id}')">${E(treeNasab(p.id, 4))}${p.d ? " ✦" : ""}</button>`).join("") : '<div class="tl-muted" style="padding:10px;">لا نتائج — جرّب الاسم الأول ثم اسم الأب.</div>') : "";
  };
  window.trdGo = id => {
    const q = $("trdQ"), r = $("trdRes"); if (q) q.value = ""; if (r) r.innerHTML = "";
    chain(id).slice(1).forEach(a => { T.dopen[a.id] = 1; });
    T.sel = id; T.hl = {}; chain(id).forEach(a => { T.hl[a.id] = 1; });
    T.dL = dLayout(); $("trdSvg").innerHTML = dSvg(T.dL); dCenter(id, Math.max(T.dv ? T.dv.s : 1, 0.9));
    $("trdInfo").innerHTML = `المحدد: <b>${E(treeNasab(id, 4))}</b>`;
  };

  window.treeKinship = kinship; window.treeIndex = () => index();
})();

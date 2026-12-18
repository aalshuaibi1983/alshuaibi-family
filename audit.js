// ===== صفحة المتابعة والتقييم (لجنة المتابعة) + الاستبيانات =====
// لوحة أداء اللجان (تلقائية) — التقييم الدوري — الاستبيانات (رابط عام + باركود) — التقرير الدوري للمجلس
(function () {
  const SV_BASE = "https://portal.alshuaibi.family/survey/";
  const CRIT = [["plan", "الالتزام بالخطة"], ["budget", "الالتزام بالميزانية"], ["settle", "سرعة التسوية بالفواتير"], ["quality", "جودة التنفيذ"], ["comm", "التواصل والتنسيق"]];
  const QT = { stars: "تقييم بالنجوم (1–5)", yn: "نعم / لا", choice: "اختيار واحد", multi: "اختيار متعدد", text: "رأي مكتوب" };
  const A = window.AU = { tab: "dash", dash: null, evals: null, svs: null, manage: false, view: false, mine: [] };
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const money = n => fmtInt(Math.round(Number(n || 0))) + " ر.س";
  const stars = v => { v = Number(v) || 0; let s = ""; for (let i = 1; i <= 5; i++) s += i <= Math.round(v) ? "★" : "☆"; return `<span class="au-stars">${s}</span>`; };
  const ck = n => comKey(n || "");
  const call = body => reqCall(body);
  const daysBetween = (a, b) => (new Date(b) - new Date(a)) / 86400000;

  // ---------- صلاحية الدخول للصفحة ----------
  window.auInit = async function () {
    const btn = $("tabAuditBtn"); if (!btn) return;
    let show = false;
    try {
      const me = await call({ action: "auMe" }); A.manage = !!me.manage; A.view = !!me.view; show = A.view;
      if (!show) { const l = await call({ action: "auSvList" }); A.mine = l.list || []; show = A.mine.length > 0; }
      if (!show && window.decLoad) { try { const dl = await decLoad(true); A.decs = dl.length; show = dl.length > 0; } catch (e) {} }
    } catch (e) { show = false; }
    btn.style.display = show ? "" : "none";
    btn.textContent = A.view ? "📊 لجنة المتابعة و التدقيق" : (A.mine.length ? "📋 استبيانات فعالياتي" : "📌 قرارات المجلس");
    // رئيس لجنة المتابعة: الصفحة الرئيسية عند الدخول
    if (A.manage && typeof reqMe !== "undefined" && reqMe && !reqMe.admin) switchView("audit");
  };

  window.auShow = function () {
    $("auTabs").style.display = A.view || (A.mine.length && A.decs) ? "" : "none";
    if (!A.view && !["sv", "dec"].includes(A.tab)) A.tab = A.mine.length ? "sv" : "dec";
    document.querySelectorAll("#auTabs button").forEach(b => { b.style.display = A.view || ["sv", "dec"].includes(b.dataset.t) ? "" : "none"; });
    document.querySelectorAll("#auTabs button").forEach(b => b.classList.toggle("active", b.dataset.t === A.tab));
    ["dash", "eval", "sv", "rep", "dec"].forEach(t => { const el = $("au_" + t); if (el) el.style.display = A.tab === t ? "" : "none"; });
    $("auWho").textContent = A.manage ? "إدارة كاملة" : A.view ? "اطلاع" : "نتائج استبيانات فعاليات لجنتك";
    if (A.tab === "dash") auDash();
    if (A.tab === "eval") auEvals();
    if (A.tab === "sv") auSvs();
    if (A.tab === "rep") auRepForm();
    if (A.tab === "dec" && window.decRender) decRender();
  };
  window.auTab = t => { A.tab = t; auShow(); };

  async function loadDash(force) {
    if (A.dash && !force) return A.dash;
    const out = await call({ action: "auDash" }); A.dash = out; return out;
  }
  // ---------- 1) لوحة متابعة اللجان ----------
  function comList(d) {
    const m = new Map(), add = (n, head) => { n = String(n || "").trim(); if (!n) return; const k = ck(n); if (!m.has(k)) m.set(k, { name: n, head: head || "" }); else if (head && !m.get(k).head) m.get(k).head = head; };
    (d.committees || []).forEach(c => add(c.name, c.head));
    const b = d.board || {}; if (b.viceExtra) add(String(b.viceExtra).replace(/^رئيس(ة)?\s+/, ""), b.vice);
    Object.values(d.budgets || {}).forEach(o => Object.keys(o || {}).forEach(k => add(k)));
    (d.requests || []).forEach(r => add(r.committee)); (d.events || []).forEach(e => add(e.committeeName));
    return [...m.values()];
  }
  function comStats(d, name, year, from, to) {
    const k = ck(name), sd = Number(d.settleDays || 14), now = Date.now();
    const inP = r => (!year || String(r.year || "") === String(year)) && (!from || (r.at || "") >= from) && (!to || (r.at || "") <= to + "T23:59:59");
    const rs = (d.requests || []).filter(r => ck(r.committee) === k && inP(r));
    const o = { name, budget: Number((((d.budgets || {})[String(year)] || {})[Object.keys((d.budgets || {})[String(year)] || {}).find(x => ck(x) === k)]) || 0), used: 0, pend: 0, n: rs.length, pending: 0, approved: 0, paid: 0, rejected: 0, settled: 0, settleWait: 0, late: 0, decide: [], lateList: [] };
    rs.forEach(r => {
      if (r.status === "pending") { o.pending++; o.pend += Number(r.amount || 0); }
      if (r.status === "approved") { o.approved++; o.used += Number(r.approvedAmount || r.amount || 0); }
      if (r.status === "rejected") o.rejected++;
      if (r.status === "paid") {
        o.paid++; o.used += r.settle ? Number(r.settle.spent || 0) : Number((r.pay || {}).amount || r.approvedAmount || r.amount || 0);
        if (r.settle && r.settle.closed) o.settled++;
        else if (r.settle) o.settleWait++;
        else { const pd = (r.pay && r.pay.date) || r.paidAt; if (pd && now > new Date(pd).getTime() + sd * 86400000) { o.late++; o.lateList.push(r); } }
      }
      if (r.decidedAt && r.at) o.decide.push(daysBetween(r.at, r.decidedAt));
    });
    o.avgDecide = o.decide.length ? o.decide.reduce((a, b) => a + b, 0) / o.decide.length : null;
    o.pct = o.budget ? Math.round(o.used / o.budget * 100) : null;
    o.events = (d.events || []).filter(e => ck(e.committeeName) === k && (!year || !e.year || String(e.year) === String(year)));
    o.evalAvg = evalAvg(name);
    return o;
  }
  function evalAvg(name, list) {
    const ev = (list || A.evals || []).filter(e => ck(e.committee) === ck(name));
    const all = []; ev.forEach(e => Object.values(e.scores || {}).forEach(v => all.push(Number(v))));
    return all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
  }
  async function auDash(force) {
    const box = $("au_dash"); box.innerHTML = '<p class="au-muted">⏳ جارٍ التحميل...</p>';
    let d; try { d = await loadDash(force); if (!A.evals) { const ev = await call({ action: "auEvalList" }); A.evals = ev.list || []; } } catch (e) { box.innerHTML = `<p class="au-err">تعذّر التحميل: ${E(reqErr ? reqErr(e) : e.message)}</p>`; return; }
    const y = A.year || activeYear;
    const years = [...new Set([activeYear, ...Object.keys(d.budgets || {}), ...(d.requests || []).map(r => String(r.year || "")).filter(Boolean)])].sort().reverse();
    const cs = comList(d).map(c => Object.assign(comStats(d, c.name, y), { head: c.head }));
    const T = cs.reduce((a, c) => ({ budget: a.budget + c.budget, used: a.used + c.used, pending: a.pending + c.pending, late: a.late + c.late, n: a.n + c.n, ev: a.ev + c.events.length, reg: a.reg + c.events.reduce((s, e) => s + e.n, 0) }), { budget: 0, used: 0, pending: 0, late: 0, n: 0, ev: 0, reg: 0 });
    const st = (l, v, c) => `<div class="ev-stat ${c || ""}"><span>${l}</span><b>${v}</b></div>`;
    box.innerHTML = `<div class="req-filters"><label class="au-lbl">السنة المالية</label><select class="rec-input" style="max-width:140px" onchange="AU.year=this.value; auDashR()">${years.map(x => `<option ${x === y ? "selected" : ""} value="${x}">${x}هـ</option>`).join("")}</select><button class="btn-action btn-outline" type="button" onclick="auDashR(true)">🔄 تحديث</button></div>
      <div class="ev-stats eu-stats au-kpis">${st("اللجان", cs.length, "gold")}${st("إجمالي الميزانيات", money(T.budget))}${st("المصروف", money(T.used))}${st("نسبة الصرف", T.budget ? Math.round(T.used / T.budget * 100) + "%" : "—")}${st("طلبات الصرف", T.n)}${st("بانتظار الاعتماد", T.pending)}${st("تسويات متأخرة", T.late, T.late ? "red" : "green")}${st("الفعاليات", T.ev)}${st("المسجلون في الفعاليات", fmtInt(T.reg))}</div>
      <div class="au-grid">${cs.map(c => comCard(c)).join("")}</div>
      <p class="au-muted">تُحسب البيانات تلقائياً من طلبات الصرف والميزانيات والفعاليات المسجلة في البوابة. التسوية «متأخرة» إذا تجاوزت ${d.settleDays || 14} يوماً من الصرف دون رفع الفواتير.</p>`;
  }
  window.auDashR = f => auDash(f);
  function comCard(c) {
    const bar = c.pct == null ? "" : `<div class="au-bar"><i style="width:${Math.min(100, c.pct)}%; background:${c.pct > 100 ? "#B42318" : c.pct > 85 ? "#D97706" : "#2F7D4F"}"></i></div>`;
    const flags = [c.late ? `<span class="au-flag red">⏰ ${c.late} تسوية متأخرة</span>` : "", c.pending ? `<span class="au-flag">⏳ ${c.pending} بانتظار الاعتماد</span>` : "", c.pct != null && c.pct > 100 ? '<span class="au-flag red">تجاوز الميزانية</span>' : "", c.settleWait ? `<span class="au-flag">🧾 ${c.settleWait} تسوية بانتظار المراجعة</span>` : ""].join("");
    return `<div class="au-card"><div class="au-card-h"><b>${E(c.name)}</b>${c.evalAvg != null ? `<span title="متوسط التقييم">${stars(c.evalAvg)} <small>${c.evalAvg.toFixed(1)}</small></span>` : '<small class="au-muted">لم تُقيَّم بعد</small>'}</div>
      ${c.head ? `<div class="au-muted">👤 ${E(c.head)}</div>` : ""}
      <div class="au-row"><span>الميزانية</span><b>${c.budget ? money(c.budget) : "غير محددة"}</b></div>
      <div class="au-row"><span>المصروف</span><b>${money(c.used)}${c.pct != null ? ` (${c.pct}%)` : ""}</b></div>${bar}
      <div class="au-row"><span>الطلبات</span><b>${c.n} — معتمد ${c.approved + c.paid} · مرفوض ${c.rejected}</b></div>
      <div class="au-row"><span>التسويات المقفلة</span><b>${c.settled} من ${c.paid}</b></div>
      <div class="au-row"><span>متوسط مدة الاعتماد</span><b>${c.avgDecide == null ? "—" : c.avgDecide < 1 ? "أقل من يوم" : c.avgDecide.toFixed(1) + " يوم"}</b></div>
      <div class="au-row"><span>الفعاليات</span><b>${c.events.length ? c.events.map(e => `${E(e.title)} (${fmtInt(e.n)}${e.kids ? " + " + e.kids + " أبناء" : ""})`).join("، ") : "—"}</b></div>
      ${flags ? `<div class="au-flags">${flags}</div>` : ""}
      ${c.lateList.length ? `<details class="au-det"><summary>عرض التسويات المتأخرة</summary>${c.lateList.map(r => `<div>طلب رقم ${E(r.no)} — ${E(r.purpose || "")} — ${money((r.pay || {}).amount || r.amount)} — صُرف ${E(((r.pay || {}).date || r.paidAt || "").slice(0, 10))}</div>`).join("")}</details>` : ""}</div>`;
  }

  // ---------- 2) التقييم الدوري ----------
  async function auEvals(force) {
    const box = $("au_eval"); box.innerHTML = '<p class="au-muted">⏳ جارٍ التحميل...</p>';
    try { const d = await loadDash(); if (!A.evals || force) { const ev = await call({ action: "auEvalList" }); A.evals = ev.list || []; } A.coms = comList(d); } catch (e) { box.innerHTML = `<p class="au-err">${E(e.message)}</p>`; return; }
    const byC = {}; A.evals.forEach(e => (byC[e.committee] = byC[e.committee] || []).push(e));
    box.innerHTML = `${A.manage ? `<button class="btn-action btn-gold" type="button" onclick="auEvalOpen()">➕ تقييم جديد</button>` : ""}
      <div class="au-grid" style="margin-top:12px">${A.coms.map(c => { const l = (byC[c.name] || []).concat(Object.keys(byC).filter(k => k !== c.name && ck(k) === ck(c.name)).flatMap(k => byC[k])).sort((a, b) => (b.at || "").localeCompare(a.at || "")); const av = evalAvg(c.name);
        return `<div class="au-card"><div class="au-card-h"><b>${E(c.name)}</b>${av != null ? `<span>${stars(av)} <small>${av.toFixed(1)}</small></span>` : ""}</div>
        ${l.length ? l.map(e => evalItem(e)).join("") : '<p class="au-muted">لا توجد تقييمات بعد.</p>'}</div>`; }).join("")}</div>`;
  }
  window.auEvalsR = () => auEvals(true);
  function evalItem(e) {
    const vals = Object.values(e.scores || {}).map(Number), av = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return `<details class="au-det"><summary><b>${E(e.period || "")}</b>${e.eventTitle ? " — " + E(e.eventTitle) : ""} — ${stars(av)} <small>${av.toFixed(1)}</small></summary>
      ${CRIT.map(([k, l]) => e.scores && e.scores[k] ? `<div class="au-row"><span>${l}</span><b>${stars(e.scores[k])}</b></div>` : "").join("")}
      ${e.strengths ? `<p><b>نقاط القوة:</b> ${E(e.strengths)}</p>` : ""}${e.improve ? `<p><b>جوانب التحسين:</b> ${E(e.improve)}</p>` : ""}${e.recs ? `<p><b>التوصيات:</b> ${E(e.recs)}</p>` : ""}
      <p class="au-muted">بواسطة ${E(e.by || "")} — ${E((e.at || "").slice(0, 10))}</p>
      ${A.manage ? `<button class="btn-action btn-outline att-btn" type="button" onclick="auEvalOpen('${e.id}')">✏️ تعديل</button> <button class="btn-action btn-outline att-btn" type="button" onclick="auEvalDel('${e.id}')">🗑️ حذف</button>` : ""}</details>`;
  }
  window.auEvalOpen = function (id) {
    const e = (A.evals || []).find(x => x.id === id) || {};
    const evs = (A.dash && A.dash.events) || [], y = activeYear;
    const periods = ["الربع الأول", "الربع الثاني", "الربع الثالث", "الربع الرابع"].map(q => `${q} ${y}هـ`).concat([`سنة ${y}هـ`, "بعد فعالية"]);
    $("auModalBody").innerHTML = `<h3>${id ? "✏️ تعديل تقييم" : "➕ تقييم جديد"}</h3>
      <label class="au-f">اللجنة<select class="rec-input" id="aeCom">${(A.coms || []).map(c => `<option ${c.name === e.committee ? "selected" : ""}>${E(c.name)}</option>`).join("")}</select></label>
      <label class="au-f">الفترة<select class="rec-input" id="aePer" onchange="document.getElementById('aeEvW').style.display=this.value==='بعد فعالية'?'':'none'">${periods.concat(e.period && !periods.includes(e.period) ? [e.period] : []).map(p => `<option ${p === e.period ? "selected" : ""}>${E(p)}</option>`).join("")}</select></label>
      <label class="au-f" id="aeEvW" style="display:${e.period === "بعد فعالية" ? "" : "none"}">الفعالية<select class="rec-input" id="aeEv"><option value="">—</option>${evs.map(v => `<option value="${E(v.id)}" ${v.id === e.eventId ? "selected" : ""}>${E(v.title)}</option>`).join("")}</select></label>
      <div class="au-crit">${CRIT.map(([k, l]) => `<div class="au-row"><span>${l}</span><span class="au-rate" data-k="${k}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-v="${n}" class="${(e.scores || {})[k] >= n ? "on" : ""}" onclick="auRate(this)">★</button>`).join("")}</span></div>`).join("")}</div>
      <label class="au-f">نقاط القوة<textarea class="rec-input" id="aeS" rows="2">${E(e.strengths || "")}</textarea></label>
      <label class="au-f">جوانب التحسين<textarea class="rec-input" id="aeI" rows="2">${E(e.improve || "")}</textarea></label>
      <label class="au-f">التوصيات<textarea class="rec-input" id="aeR" rows="2">${E(e.recs || "")}</textarea></label>
      <p class="au-err" id="aeMsg"></p>
      <div class="au-actions"><button class="btn-action btn-gold" type="button" onclick="auEvalSave('${id || ""}')">💾 حفظ التقييم</button><button class="btn-action btn-outline" type="button" onclick="auModalClose()">إلغاء</button></div>`;
    $("auModal").classList.add("show");
  };
  window.auRate = function (b) { const v = Number(b.dataset.v); b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", Number(x.dataset.v) <= v)); b.parentElement.dataset.v = v; };
  window.auEvalSave = async function (id) {
    const scores = {}; document.querySelectorAll("#auModal .au-rate").forEach(r => { const n = r.querySelectorAll("button.on").length; if (n) scores[r.dataset.k] = n; });
    if (!Object.keys(scores).length) { $("aeMsg").textContent = "اختر التقييم بالنجوم لمعيار واحد على الأقل"; return; }
    const evSel = $("aeEv"), per = $("aePer").value;
    const item = { id: id || "", committee: $("aeCom").value, period: per, eventId: per === "بعد فعالية" ? evSel.value : "", eventTitle: per === "بعد فعالية" && evSel.value ? evSel.options[evSel.selectedIndex].text : "", scores, strengths: $("aeS").value, improve: $("aeI").value, recs: $("aeR").value };
    const old = (A.evals || []).find(x => x.id === id); if (old) item.at = old.at;
    try { const out = await call({ action: "auEvalSave", item }); A.evals = out.list || []; auModalClose(); auEvals(); } catch (e) { $("aeMsg").textContent = "تعذّر الحفظ: " + e.message; }
  };
  window.auEvalDel = async function (id) { if (!confirm("حذف هذا التقييم؟")) return; try { const out = await call({ action: "auEvalDel", id }); A.evals = out.list || []; auEvals(); } catch (e) { alert(e.message); } };

  // ---------- 3) الاستبيانات ----------
  async function auSvs(force) {
    const box = $("au_sv"); box.innerHTML = '<p class="au-muted">⏳ جارٍ التحميل...</p>';
    try { const out = await call({ action: "auSvList" }); A.svs = out.list || []; if (A.view) await loadDash(); } catch (e) { box.innerHTML = `<p class="au-err">${E(e.message)}</p>`; return; }
    box.innerHTML = `${A.manage ? `<button class="btn-action btn-gold" type="button" onclick="auSvOpen()">➕ استبيان جديد</button> <button class="btn-action btn-outline" type="button" onclick="auSvOpen('', true)">⚡ استبيان رضا عن فعالية (جاهز)</button>` : ""}
      <div style="margin-top:12px">${A.svs.length ? A.svs.slice().sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).map(s => `<div class="au-sv">
        <div><b>${E(s.title)}</b> ${s.open && !s.expired ? '<span class="au-flag green">مفتوح</span>' : `<span class="au-flag red">${s.expired ? "انتهى" : "مغلق"}</span>`}<div class="au-muted">${s.eventTitle ? "🎉 " + E(s.eventTitle) + " — " : ""}${s.committeeName ? E(s.committeeName) + " — " : ""}${s.questions.length} أسئلة${s.deadline ? " — آخر موعد " + E(s.deadline) : ""}</div></div>
        <div class="au-sv-n"><b>${s.responses}</b><span>إجابة</span></div>
        <div class="au-sv-b"><button class="btn-action btn-gold att-btn" type="button" onclick="auSvRes('${s.id}')">📊 النتائج</button><button class="btn-action btn-outline att-btn" type="button" onclick="auSvShare('${s.id}')">🔗 الرابط والباركود</button>${A.manage ? `<button class="btn-action btn-outline att-btn" type="button" onclick="auSvOpen('${s.id}')">✏️ تعديل</button><button class="btn-action btn-outline att-btn" type="button" onclick="auSvToggle('${s.id}')">${s.open ? "⏸ إيقاف" : "▶ فتح"}</button><button class="btn-action btn-outline att-btn" type="button" onclick="auSvDel('${s.id}')">🗑️</button>` : ""}</div></div>`).join("") : '<p class="au-muted">لا توجد استبيانات بعد.</p>'}</div>`;
  }
  window.auSvsR = () => auSvs(true);
  const TPL = () => [
    { type: "stars", q: "ما تقييمك العام للفعالية؟", req: true },
    { type: "stars", q: "ما تقييمك لتنظيم الفعالية وترتيبها؟", req: true },
    { type: "stars", q: "ما تقييمك لمناسبة الموقع والتوقيت؟", req: false },
    { type: "stars", q: "ما تقييمك للبرامج والمسابقات المقدمة؟", req: false },
    { type: "yn", q: "هل تودّ تكرار هذه الفعالية مستقبلاً؟", req: true },
    { type: "choice", q: "كيف علمت بالفعالية؟", opts: ["مجموعات الواتساب", "من أحد أفراد الأسرة", "الإعلان", "أخرى"], req: false },
    { type: "text", q: "ما الذي أعجبك أكثر؟", req: false },
    { type: "text", q: "ما اقتراحاتك للتطوير؟", req: false }];
  let svQ = [];
  window.auOfficialDoc = officialDoc;
  window.auSvResHtml = (r, pr) => svResHtml(r, pr);
  window.auSvSummary = async function (evId) {
    const l = await call({ action: "auSvList" }), out = [];
    for (const s of (l.list || []).filter(x => x.eventId === evId)) { try { out.push(await call({ action: "auSvResults", id: s.id })); } catch (e) {} }
    return out;
  };
  window.auSvForEvent = async function (evId) {
    try { await loadDash(); } catch (e) { alert("تعذر فتح الاستبيانات: " + e.message); return; }
    switchView("audit"); A.tab = "sv"; auShow();
    setTimeout(() => { auSvOpen("", true); const s = $("svE"); if (s) { s.value = evId; auSvEv(); } }, 350);
  };
  window.auSvOpen = function (id, tpl) {
    const s = (A.svs || []).find(x => x.id === id) || {};
    const evs = (A.dash && A.dash.events) || [];
    svQ = s.questions ? JSON.parse(JSON.stringify(s.questions)) : tpl ? TPL() : [{ type: "stars", q: "", req: true }];
    $("auModalBody").innerHTML = `<h3>${id ? "✏️ تعديل استبيان" : "➕ استبيان جديد"}</h3>
      <label class="au-f">عنوان الاستبيان<input class="rec-input" id="svT" value="${E(s.title || (tpl ? "استبيان رضا عن الفعالية" : ""))}"></label>
      <label class="au-f">مقدمة قصيرة (اختياري)<textarea class="rec-input" id="svI" rows="2">${E(s.intro || (tpl ? "نشكر مشاركتكم، ونسعد برأيكم لتطوير فعاليات الأسرة القادمة." : ""))}</textarea></label>
      <label class="au-f">الفعالية المرتبطة (اختياري)<select class="rec-input" id="svE" onchange="auSvEv()"><option value="">— بدون —</option>${evs.map(v => `<option value="${E(v.id)}" data-c="${E(v.committeeName)}" data-k="${E(v.kind)}" ${v.id === s.eventId ? "selected" : ""}>${E(v.title)}</option>`).join("")}</select></label>
      <label class="au-f">اللجنة المعنية<select class="rec-input" id="svC"><option value="">—</option>${comList(A.dash || {}).map(c => `<option ${c.name === s.committeeName ? "selected" : ""}>${E(c.name)}</option>`).join("")}</select></label>
      <label class="au-f">آخر موعد للإجابة (اختياري)<input class="rec-input" type="date" id="svD" value="${E(s.deadline || "")}"></label>
      <p class="au-note">🔒 الاستبيان <b>بدون اسم</b> — لا يُطلب من المشارك كتابة اسمه، وتُحسب إجابة واحدة لكل جوال.</p>
      <div class="evn-sub">الأسئلة</div><div id="svQs"></div>
      <button class="btn-action btn-outline" type="button" onclick="auQAdd()">➕ إضافة سؤال</button>
      <p class="au-err" id="svMsg"></p>
      <div class="au-actions"><button class="btn-action btn-gold" type="button" onclick="auSvSave('${id || ""}')">💾 حفظ الاستبيان</button><button class="btn-action btn-outline" type="button" onclick="auModalClose()">إلغاء</button></div>`;
    auQRender(); auSvEv(true); $("auModal").classList.add("show");
  };
  window.auSvEv = function (init) {
    const o = $("svE").selectedOptions[0]; const isReg = o && o.dataset.k === "reg";
    if (!init && o && o.value) { const c = o.dataset.c; [...$("svC").options].forEach(x => { if (ck(x.value) === ck(c)) x.selected = true; }); }
  };
  function auQRender() {
    $("svQs").innerHTML = svQ.map((q, i) => `<div class="au-q"><div class="au-q-h"><b>${i + 1}</b><select class="rec-input" onchange="auQSet(${i},'type',this.value)">${Object.keys(QT).map(t => `<option value="${t}" ${q.type === t ? "selected" : ""}>${QT[t]}</option>`).join("")}</select>
      <button type="button" class="btn-action btn-outline att-btn" onclick="auQMv(${i},-1)" ${i ? "" : "disabled"}>▲</button><button type="button" class="btn-action btn-outline att-btn" onclick="auQMv(${i},1)" ${i < svQ.length - 1 ? "" : "disabled"}>▼</button><button type="button" class="btn-action btn-outline att-btn" onclick="auQDel(${i})">🗑️</button></div>
      <input class="rec-input" placeholder="نص السؤال" value="${E(q.q)}" oninput="auQSet(${i},'q',this.value)">
      ${q.type === "choice" || q.type === "multi" ? `<textarea class="rec-input" rows="3" placeholder="الخيارات — كل خيار في سطر" oninput="auQSet(${i},'opts',this.value)">${E((q.opts || []).join("\n"))}</textarea>` : ""}
      <label class="au-chk"><input type="checkbox" ${q.req ? "checked" : ""} onchange="auQSet(${i},'req',this.checked)"> إجابة إلزامية</label></div>`).join("");
  }
  window.auQSet = (i, k, v) => { if (k === "opts") svQ[i].opts = String(v).split("\n").map(x => x.trim()).filter(Boolean); else svQ[i][k] = v; if (k === "type") { if ((v === "choice" || v === "multi") && !(svQ[i].opts || []).length) svQ[i].opts = ["", ""].slice(0, 0); auQRender(); } };
  window.auQAdd = () => { svQ.push({ type: "stars", q: "", req: false }); auQRender(); };
  window.auQDel = i => { svQ.splice(i, 1); auQRender(); };
  window.auQMv = (i, d) => { const j = i + d; if (j < 0 || j >= svQ.length) return; [svQ[i], svQ[j]] = [svQ[j], svQ[i]]; auQRender(); };
  window.auSvSave = async function (id) {
    const qs = svQ.filter(q => String(q.q || "").trim()).map((q, i) => Object.assign({}, q, { k: q.k || ("q" + Date.now().toString(36) + i) }));
    if (!$("svT").value.trim()) { $("svMsg").textContent = "اكتب عنوان الاستبيان"; return; }
    if (!qs.length) { $("svMsg").textContent = "أضف سؤالاً واحداً على الأقل"; return; }
    const bad = qs.find(q => (q.type === "choice" || q.type === "multi") && (q.opts || []).length < 2); if (bad) { $("svMsg").textContent = `أضف خيارين على الأقل للسؤال: ${bad.q}`; return; }
    const eo = $("svE").selectedOptions[0];
    const survey = { id: id || "", title: $("svT").value.trim(), intro: $("svI").value.trim(), eventId: $("svE").value, eventTitle: $("svE").value ? eo.text : "", committeeName: $("svC").value, deadline: $("svD").value, askName: false, restrict: false, questions: qs };
    try { const out = await call({ action: "auSvSave", survey }); auModalClose(); await auSvs(true); if (!id) auSvShare(out.survey.id); } catch (e) { $("svMsg").textContent = "تعذّر الحفظ: " + e.message; }
  };
  window.auSvToggle = async function (id) { const s = A.svs.find(x => x.id === id); if (!s) return; try { await call({ action: "auSvSave", survey: { id, open: !s.open } }); auSvs(true); } catch (e) { alert(e.message); } };
  window.auSvDel = async function (id) { if (!confirm("حذف الاستبيان وجميع إجاباته نهائياً؟")) return; try { await call({ action: "auSvDel", id }); auSvs(true); } catch (e) { alert(e.message); } };
  const svUrl = id => SV_BASE + "?id=" + encodeURIComponent(id);
  window.auSvShare = function (id) {
    const s = (A.svs || []).find(x => x.id === id) || { title: "" }, u = svUrl(id);
    const msg = `السلام عليكم ورحمة الله\nنسعد بمشاركتكم في «${s.title}»${s.eventTitle ? " — " + s.eventTitle : ""}\n${u}\nشاكرين تعاونكم`;
    $("auModalBody").innerHTML = `<h3>🔗 رابط الاستبيان</h3><p><b>${E(s.title)}</b></p>
      <div class="au-qr" id="svQR">${window.qrSvg ? qrSvg(u, { border: 3, color: "#1B361E" }) : ""}</div>
      <div class="au-url" dir="ltr">${E(u)}</div>
      <div class="au-actions" style="flex-wrap:wrap"><button class="btn-action btn-gold" type="button" onclick="copyText(${E(JSON.stringify(u))}).then(()=>document.getElementById('svShMsg').textContent='✅ تم نسخ الرابط')">📋 نسخ الرابط</button>
      <button class="btn-action btn-outline" type="button" onclick="window.open('https://wa.me/?text='+encodeURIComponent(${E(JSON.stringify(msg))}),'_blank')" style="border-color:#25D366;color:#128C4A">💬 إرسال عبر واتساب</button>
      <button class="btn-action btn-outline" type="button" onclick="auQrPng(${E(JSON.stringify(u))}, ${E(JSON.stringify(s.title))})">🖼️ حفظ الباركود صورة</button>
      <a class="btn-action btn-outline" href="${E(u)}" target="_blank" rel="noopener">👁️ معاينة</a></div><p class="au-ok" id="svShMsg"></p>`;
    $("auModal").classList.add("show");
  };
  window.auQrPng = async function (u, title) {
    const svg = qrSvg(u, { border: 4, color: "#1B361E" }), img = new Image(), W = 1000, H = 1200;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await new Promise(r => { img.onload = r; img.onerror = r; });
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.strokeStyle = "#C9A646"; x.lineWidth = 14; x.strokeRect(20, 20, W - 40, H - 40);
    x.fillStyle = "#1B361E"; x.textAlign = "center"; x.direction = "rtl"; x.font = 'bold 46px Tahoma, Arial'; x.fillText(title || "استبيان", W / 2, 110);
    x.imageSmoothingEnabled = false; x.drawImage(img, 150, 170, 700, 700);
    x.font = 'bold 40px Tahoma, Arial'; x.fillText("امسح الباركود بكاميرا الجوال", W / 2, 960);
    x.font = '30px Tahoma, Arial'; x.fillStyle = "#555"; x.fillText("بوابة أسرة الشعيبي بالأحساء", W / 2, 1040);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "باركود_" + String(title || "استبيان").replace(/\s+/g, "_") + ".png"; document.body.appendChild(a); a.click(); a.remove();
  };
  window.auSvRes = async function (id) {
    $("auModalBody").innerHTML = '<p class="au-muted">⏳ جارٍ تحميل النتائج...</p>'; $("auModal").classList.add("show");
    let r; try { r = await call({ action: "auSvResults", id }); } catch (e) { $("auModalBody").innerHTML = `<p class="au-err">${E(e.message)}</p>`; return; }
    A.res = r; $("auModalBody").innerHTML = `<h3>📊 ${E(r.survey.title)}</h3><p class="au-muted">${r.survey.eventTitle ? "🎉 " + E(r.survey.eventTitle) + " — " : ""}عدد الإجابات: <b>${r.count}</b></p>${svResHtml(r, false)}
      <div class="au-actions"><button class="btn-action btn-gold" type="button" onclick="auSvPrint()">🖨️ طباعة التقرير</button><button class="btn-action btn-outline" type="button" onclick="auSvExcel()">📥 تصدير Excel</button><button class="btn-action btn-outline" type="button" onclick="auModalClose()">إغلاق</button></div>`;
  };
  function svResHtml(r, print) {
    return r.survey.questions.map((q, i) => { const s = r.summary[q.k] || { n: 0 }; let b = "";
      const barRow = (l, n, tot) => `<div class="au-rbar"><span>${E(l)}</span><div><i style="width:${tot ? Math.round(n / tot * 100) : 0}%"></i></div><b>${n} (${tot ? Math.round(n / tot * 100) : 0}%)</b></div>`;
      if (q.type === "stars") b = `<div class="au-big">${stars(s.avg)} <b>${(s.avg || 0).toFixed(2)}</b> من 5</div>` + [5, 4, 3, 2, 1].map(k => barRow(k + " ★", s.dist ? s.dist[k - 1] : 0, s.n)).join("");
      else if (q.type === "yn") b = barRow("نعم", s.yes || 0, s.n) + barRow("لا", s.no || 0, s.n);
      else if (q.type === "choice" || q.type === "multi") b = q.opts.map((o, j) => barRow(o, (s.counts || [])[j] || 0, s.n)).join("");
      else b = (s.texts || []).length ? `<ul class="au-texts">${s.texts.map(t => `<li>${E(t)}</li>`).join("")}</ul>` : '<p class="au-muted">لا توجد إجابات</p>';
      return `<div class="au-res"><div class="au-res-q">${i + 1}. ${E(q.q)} <small>(${s.n} إجابة)</small></div>${b}</div>`; }).join("");
  }
  const PCSS = `.au-stars{color:#C9A646;letter-spacing:1px}.au-res{break-inside:avoid;border:1px solid #ddd;border-radius:8px;padding:8px 10px;margin:8px 0}.au-res-q{font-weight:800;margin-bottom:6px}.au-rbar{display:grid;grid-template-columns:120px 1fr 90px;gap:8px;align-items:center;font-size:.85rem;margin:3px 0}.au-rbar div{background:#eee;height:12px;border-radius:6px;overflow:hidden}.au-rbar i{display:block;height:100%;background:#2F5233;-webkit-print-color-adjust:exact;print-color-adjust:exact}.au-big{font-size:1.1rem;margin-bottom:4px}.au-texts{margin:0;padding-right:18px;font-size:.85rem;line-height:1.7}.au-muted{color:#666;font-size:.85rem}`;
  function officialDoc(title, sub, meta, body, foot) {
    let prefs = {}; try { prefs = JSON.parse(localStorage.getItem("shuaibi_official_report_prefs") || "{}"); } catch (e) {}
    const entity = prefs.ofEntity || "المجلس الإداري لأسرة الشعيبي بالأحساء";
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${hEsc(title)}</title><style>${OFFICIAL_CSS} body{margin:18px;background:#fff}.fr .fr-cover{padding:14px;min-height:0;margin-bottom:12px}.fr .fr-cover img{width:64px}.fr .fr-cover h1{font-size:1.1rem}.fr .fr-cover h2{font-size:1.05rem}${PCSS} table{width:100%} .fr .fr-foot::after{content:none}@page{size:A4 portrait;margin:10mm}</style></head><body><div class="fr">
      <div class="fr-cover"><img src="${LOGO_SRC}" alt=""><h1>${hEsc(entity)}</h1><h2>${hEsc(title)}</h2>${sub ? `<div style="font-weight:800;color:#2F5233">${hEsc(sub)}</div>` : ""}<div class="fr-meta"><div>${meta}</div><div><strong>تاريخ الطباعة:</strong> ${formatGregorianToday()}</div></div></div>
      ${body}<div class="fr-foot" style="--x:1">${hEsc(entity)} — إعداد ${hEsc(foot || "لجنة المتابعة و التدقيق")}</div></div><script>window.onload=()=>setTimeout(()=>window.print(),400)<\/script></body></html>`;
  }
  window.auSvPrint = function () { const r = A.res; if (!r) return; evrOpenPrint(officialDoc("نتائج " + r.survey.title, r.survey.eventTitle || r.survey.committeeName || "", `<strong>عدد الإجابات:</strong> ${r.count}`, svResHtml(r, true))); };
  window.auSvExcel = function () {
    const r = A.res; if (!r) return;
    loadSheetJS(() => {
      const qs = r.survey.questions, nm = r.survey.askName;
      const rows = [["م", "التاريخ"].concat(nm ? ["الاسم", "الفرع"] : [], qs.map(q => q.q))];
      r.responses.forEach((x, i) => rows.push([i + 1, String(x.at || "").slice(0, 16).replace("T", " ")].concat(nm ? [x.a._name || "", x.a._branch || ""] : [], qs.map(q => { const v = x.a[q.k]; return Array.isArray(v) ? v.join("، ") : v === "yes" ? "نعم" : v === "no" ? "لا" : v == null ? "" : v; }))));
      const ws = XLSX.utils.aoa_to_sheet(rows); ws["!views"] = [{ RTL: true }]; ws["!cols"] = rows[0].map((h, i) => ({ wch: i < 2 ? 14 : 24 }));
      const wb = XLSX.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "الإجابات");
      XLSX.writeFile(wb, `نتائج_${r.survey.title.replace(/\s+/g, "_")}.xlsx`);
    });
  };

  // ---------- 4) التقرير الدوري للمجلس ----------
  function auRepForm() {
    const y = activeYear;
    $("au_rep").innerHTML = `<p>تقرير رسمي بالشعار يجمع: أداء اللجان المالي، ونتائج التقييمات، والفعاليات والمسجلين، وملخص الاستبيانات — للفترة التي تختارها.</p>
      <div class="req-filters"><label class="au-lbl">السنة المالية</label><input class="rec-input" id="arY" value="${E(y)}" style="max-width:100px">
      <label class="au-lbl">من تاريخ</label><input class="rec-input" type="date" id="arF" style="max-width:170px"><label class="au-lbl">إلى</label><input class="rec-input" type="date" id="arT" style="max-width:170px"></div>
      <label class="au-chk"><input type="checkbox" id="arR" checked> إضافة التوصيات العامة في نهاية التقرير</label>
      <textarea class="rec-input" id="arTxt" rows="3" placeholder="توصيات لجنة المتابعة للمجلس (اختياري)"></textarea>
      <div class="au-actions"><button class="btn-action btn-gold" type="button" onclick="auReport()">🖨️ إنشاء التقرير وطباعته</button></div>`;
  }
  window.auReport = async function () {
    let d, svs; try { d = await loadDash(true); const ev = await call({ action: "auEvalList" }); A.evals = ev.list || []; svs = (await call({ action: "auSvList" })).list || []; } catch (e) { alert(e.message); return; }
    const y = $("arY").value.trim() || activeYear, from = $("arF").value, to = $("arT").value;
    const inR = s => (!from || (s || "") >= from) && (!to || (s || "").slice(0, 10) <= to);
    const cs = comList(d).map(c => comStats(d, c.name, y, from, to));
    const T = cs.reduce((a, c) => ({ b: a.b + c.budget, u: a.u + c.used, n: a.n + c.n, late: a.late + c.late }), { b: 0, u: 0, n: 0, late: 0 });
    const evals = A.evals.filter(e => inR((e.at || "").slice(0, 10)));
    const tbl = `<table class="ev-fix"><thead><tr><th>اللجنة</th><th>الميزانية</th><th>المصروف</th><th>النسبة</th><th>الطلبات</th><th>تسويات متأخرة</th><th>التقييم</th></tr></thead><tbody>${cs.map(c => `<tr><td>${hEsc(c.name)}</td><td>${c.budget ? money(c.budget) : "—"}</td><td>${money(c.used)}</td><td>${c.pct != null ? c.pct + "%" : "—"}</td><td>${c.n}</td><td>${c.late || "—"}</td><td>${(a => a == null ? "—" : a.toFixed(1) + " / 5")(evalAvg(c.name, evals))}</td></tr>`).join("")}<tr style="font-weight:900;background:#F4F1E4"><td>الإجمالي</td><td>${money(T.b)}</td><td>${money(T.u)}</td><td>${T.b ? Math.round(T.u / T.b * 100) + "%" : "—"}</td><td>${T.n}</td><td>${T.late || "—"}</td><td></td></tr></tbody></table>`;
    const evs = (d.events || []).filter(e => !y || !e.year || String(e.year) === String(y));
    const evT = evs.length ? `<table class="ev-fix"><thead><tr><th>الفعالية</th><th>اللجنة</th><th>المسجلون</th><th>الأبناء</th></tr></thead><tbody>${evs.map(e => `<tr><td>${hEsc(e.title)}</td><td>${hEsc(e.committeeName)}</td><td>${fmtInt(e.n)}</td><td>${e.kids || "—"}</td></tr>`).join("")}</tbody></table>` : "<p>لا توجد فعاليات.</p>";
    const evalH = evals.length ? evals.map(e => { const v = Object.values(e.scores || {}).map(Number), av = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
      return `<div class="au-res"><div class="au-res-q">${hEsc(e.committee)} — ${hEsc(e.period)}${e.eventTitle ? " — " + hEsc(e.eventTitle) : ""}: ${stars(av)} ${av.toFixed(1)} / 5</div>${CRIT.map(([k, l]) => e.scores[k] ? `<span class="au-muted">${l}: ${e.scores[k]}/5</span> &nbsp; ` : "").join("")}${e.strengths ? `<div><b>نقاط القوة:</b> ${hEsc(e.strengths)}</div>` : ""}${e.improve ? `<div><b>جوانب التحسين:</b> ${hEsc(e.improve)}</div>` : ""}${e.recs ? `<div><b>التوصيات:</b> ${hEsc(e.recs)}</div>` : ""}</div>`; }).join("") : "<p>لا توجد تقييمات في الفترة.</p>";
    let svH = "";
    for (const s of svs.filter(s => inR((s.createdAt || "").slice(0, 10)))) {
      try { const r = await call({ action: "auSvResults", id: s.id }); const starQs = r.survey.questions.filter(q => q.type === "stars");
        const av = starQs.length ? starQs.reduce((a, q) => a + ((r.summary[q.k] || {}).avg || 0), 0) / starQs.length : null;
        svH += `<div class="au-res"><div class="au-res-q">${hEsc(s.title)}${s.eventTitle ? " — " + hEsc(s.eventTitle) : ""}</div><div>عدد الإجابات: <b>${r.count}</b>${av != null ? ` — متوسط التقييم: ${stars(av)} <b>${av.toFixed(2)}</b> / 5` : ""}</div>${starQs.map(q => `<div class="au-muted">• ${hEsc(q.q)}: ${((r.summary[q.k] || {}).avg || 0).toFixed(2)}</div>`).join("")}${r.survey.questions.filter(q => q.type === "yn").map(q => { const z = r.summary[q.k] || {}; return `<div class="au-muted">• ${hEsc(q.q)}: نعم ${z.yes || 0} — لا ${z.no || 0}</div>`; }).join("")}</div>`;
      } catch (e) {}
    }
    const per = from || to ? `من ${from || "البداية"} إلى ${to || "اليوم"}` : `السنة المالية ${y}هـ`;
    const decH = window.decReportHtml ? await decReportHtml() : "";
    const body = `<h3 style="color:#2F5233">أولاً: أداء اللجان المالي</h3>${tbl}<h3 style="color:#2F5233">ثانياً: الفعاليات والمسجلون</h3>${evT}<h3 style="color:#2F5233">ثالثاً: تقييمات لجنة المتابعة</h3>${evalH}<h3 style="color:#2F5233">رابعاً: نتائج الاستبيانات</h3>${svH || "<p>لا توجد استبيانات في الفترة.</p>"}${decH}${$("arR").checked && $("arTxt").value.trim() ? `<h3 style="color:#2F5233">التوصيات</h3><p style="white-space:pre-line">${hEsc($("arTxt").value.trim())}</p>` : ""}`;
    evrOpenPrint(officialDoc("تقرير لجنة المتابعة و التدقيق", per, `<strong>عدد اللجان:</strong> ${cs.length} — <strong>إجمالي المصروف:</strong> ${money(T.u)} من ${money(T.b)}`, body));
  };
  window.auModalClose = () => $("auModal").classList.remove("show");
})();

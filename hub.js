// hub.js — «المراجعة والإقفال»: قفل الفترات المعتمدة، مستندات المصروفات وحزمة المراجع،
// ربط صرف الزكاة والصدقات بحالات معتمدة، وسجل المشاريع (مشروع مجلس الأسرة).
(function () {
  "use strict";
  const E = v => escHtml(v == null ? "" : String(v));
  const r2 = v => Math.round(Number(v || 0) * 100) / 100;
  const SET = () => (typeof portalSettings === "object" && portalSettings) || {};
  const $ = id => document.getElementById(id);
  const MI = m => HIJRI_MONTHS_LIST.indexOf(m) + 1;
  const gOf = (t, year, m) => hijriTxToG(t, year, MI(m)) || normG(t.gDate) || "";
  const isFee = t => /رسوم تحويل|عموله/.test(normAr((t.type || "") + " " + (t.desc || "")));
  const isXfer = t => !!t.invest || /تحويل/.test(normAr(t.type || ""));

  // =================== 1. قفل الفترات المعتمدة ===================
  const locks = () => (SET().locks || []).filter(l => !l.removed);
  const lockTo = () => locks().map(l => l.to).sort().pop() || "";
  window.hubLockTo = lockTo;
  const SIGF = ["id", "gDate", "hDate", "desc", "type", "rev", "exp", "account", "cat", "rcat"];
  function lockedSig(tx, year) {
    const L = lockTo(); if (!L || !tx) return "";
    const out = [];
    HIJRI_MONTHS_LIST.forEach(m => ((tx[m]) || []).forEach(t => { const g = gOf(t, year, m); if (g && g <= L) out.push(m + "|" + SIGF.map(k => String(t[k] == null ? "" : t[k])).join("|")); }));
    return out.sort().join("\n");
  }
  function serverTx(year) { try { return JSON.parse(portalLastJson[yearKey("tx", year)] || "null"); } catch (e) { return null; } }
  function lockGuard() {
    const L = lockTo(); if (!L || !txData) return true;
    const base = serverTx(activeYear); if (!base) return true;
    if (lockedSig(txData, activeYear) === lockedSig(base, activeYear)) return true;
    txData = portalClone(base);
    alert(`🔒 لا يمكن إضافة أو تعديل أو حذف حركات بتاريخ ${fmtDateAr(L)}م أو قبله لأن الفترة مقفلة بعد اعتماد القوائم المالية.\n\nأي تصحيح يُسجَّل قيداً جديداً بتاريخ اليوم مع ذكر السبب.\n(إرفاق المستندات وربط الحالات مسموح دائماً.)`);
    return false;
  }
  const origSave = window.saveTxAndFin;
  window.saveTxAndFin = function () { lockGuard(); return origSave.apply(this, arguments); };
  const origPersist = window.persistTx;
  window.persistTx = function () { if (!lockGuard()) { try { saveTxAndFin(); } catch (e) {} return; } return origPersist.apply(this, arguments); };
  window.hubLock = () => {
    const d = ($("hbLockDate") || {}).value, note = (($("hbLockNote") || {}).value || "").trim();
    if (!d) { alert("حدد تاريخ نهاية الفترة المعتمدة."); return; }
    if (!confirm(`قفل جميع الحركات بتاريخ ${fmtDateAr(d)}م وما قبله؟\nلن يمكن تعديلها أو حذفها أو إضافة حركات بتاريخها بعد ذلك.`)) return;
    const L = (SET().locks || []).concat([{ to: d, note: note || "اعتماد القوائم المالية", at: new Date().toISOString(), by: "رئيس اللجنة المالية" }]);
    saveSettings({ locks: L }); logEvent(`🔒 قفل الفترة حتى ${fmtDateAr(d)}م — ${note || "اعتماد القوائم المالية"}`);
    hubRender();
  };
  window.hubUnlock = i => {
    const all = (SET().locks || []).slice(), l = all[i]; if (!l) return;
    const why = prompt(`سبب فك قفل الفترة حتى ${fmtDateAr(l.to)}م؟ (يُسجل في سجل التعديلات)`); if (!why || why.trim().length < 5) return;
    all[i] = Object.assign({}, l, { removed: true, removedAt: new Date().toISOString(), why: why.trim() });
    saveSettings({ locks: all }); logEvent(`🔓 فك قفل الفترة حتى ${fmtDateAr(l.to)}م — السبب: ${why.trim()}`);
    hubRender();
  };

  // =================== 2. مستندات المصروفات ===================
  function allTx() {
    const out = [];
    (PORTAL_YEARS || []).slice().sort().forEach(y => {
      const src = portalYearSource(y); if (!src || !src.txData) return;
      HIJRI_MONTHS_LIST.forEach(m => ((src.txData[m]) || []).forEach((t, idx) => out.push({ y, m, idx, t, g: gOf(t, y, m) })));
    });
    return out;
  }
  // القيود التي لا تحتاج مستنداً: التحويلات الداخلية بين حسابات الصندوق وتحويلات المحافظ (تُثبت بكشف البنك)
  function internalSet() {
    const S = new Set();
    try { const dr = unifiedDateRange(); if (dr.min && window.npoCompute) { const R = npoCompute({ range: { from: dr.min, to: dr.max } }); R.E2.forEach(e => { if (/^(xfer|inv)/.test(R.kind[e.i] || "")) S.add(e.t); }); } } catch (e) {}
    return S;
  }
  let INT = null;
  const needsDoc = x => Number(x.t.exp || 0) > 0 && !isFee(x.t) && !isXfer(x.t) && !isOpeningTx(x.t) && !(INT || (INT = internalSet())).has(x.t);
  function docStats(from, to) {
    if (!INT) INT = internalSet();
    const L = allTx().filter(x => needsDoc(x) && (!from || x.g >= from) && (!to || x.g <= to));
    const has = L.filter(x => (x.t.att || []).length), miss = L.filter(x => !(x.t.att || []).length);
    return { all: L, has, miss, amt: r2(L.reduce((s, x) => s + Number(x.t.exp), 0)), amtHas: r2(has.reduce((s, x) => s + Number(x.t.exp), 0)), amtMiss: r2(miss.reduce((s, x) => s + Number(x.t.exp), 0)) };
  }
  window.hubDocStats = docStats;
  window.hubOpenAtt = (y, m, idx) => { if (String(y) !== String(activeYear)) { alert(`هذه الحركة في سنة ${y}هـ. اختر السنة ${y}هـ من أعلى الصفحة ثم أعد المحاولة.`); return; } openAttModal(m, idx); const iv = setInterval(() => { const md = $("attModal"); if (!md || !md.classList.contains("show")) { clearInterval(iv); hubRender(); } }, 800); };

  // =================== 3. ربط صرف الزكاة والصدقات بحالات معتمدة ===================
  let AID = null;
  const caseCode = id => "ح-" + String(id || "").slice(-5).toUpperCase();
  window.hubCaseCode = caseCode;
  const isCharity = x => Number(x.t.exp || 0) > 0 && !isFee(x.t) && !isXfer(x.t) && /زكا|صدق/.test(normAr(x.t.account || "")) && !(INT || (INT = internalSet())).has(x.t);
  async function loadAid() { try { AID = (await reqCall({ action: "aidList" })).list || []; } catch (e) { AID = AID || []; } }
  window.hubSetCase = (y, m, idx, val) => {
    if (String(y) !== String(activeYear)) { alert(`اختر السنة ${y}هـ من أعلى الصفحة أولاً.`); hubRender(); return; }
    const t = (txData[m] || [])[idx]; if (!t) return;
    if (!val) delete t.case; else if (val === "general") t.case = { id: "general", code: "صرف عام بقرار المجلس" };
    else { const a = (AID || []).find(z => z.id === val); t.case = { id: val, code: caseCode(val), type: a ? a.type : "" }; }
    saveTxAndFin(); hubRender();
  };

  // =================== 4. سجل المشاريع ===================
  const DEF_PROJ = [{ id: "council", name: "مشروع مجلس الأسرة الجديد", account: "مشروع مجلس الأسرة", budget: 1500000, start: "", end: "", progress: 0, status: "تحت التنفيذ", capitalize: true, completed: "", depRate: 3, contracts: [], notes: "" }];
  const projects = () => (Array.isArray(SET().projects) && SET().projects.length ? SET().projects : DEF_PROJ);
  window.hubProjects = projects;
  function projSpent(p) {
    const L = allTx().filter(x => x.t.account === p.account && Number(x.t.exp || 0) > 0 && !isXfer(x.t));
    return { list: L, total: r2(L.reduce((s, x) => s + Number(x.t.exp), 0)) };
  }
  window.hubProjSave = i => {
    const P = projects().map(p => Object.assign({}, p, { contracts: (p.contracts || []).slice() }));
    const p = P[i]; if (!p) return;
    const v = k => (($(`hbP${i}_${k}`) || {}).value || "").trim();
    p.name = v("name") || p.name; p.account = v("account") || p.account; p.budget = Number(v("budget")) || 0; p.start = v("start"); p.end = v("end");
    p.progress = Math.max(0, Math.min(100, Number(v("progress")) || 0)); p.status = v("status") || p.status; p.notes = v("notes");
    p.completed = v("completed"); p.depRate = Number(v("depRate")) || 0; p.capitalize = !!($(`hbP${i}_cap`) || {}).checked;
    saveSettings({ projects: P }); logEvent(`🏗️ تحديث سجل ${p.name}: نسبة الإنجاز ${p.progress}%`); hubRender();
  };
  window.hubContractAdd = i => {
    const P = projects().map(p => Object.assign({}, p, { contracts: (p.contracts || []).slice() }));
    const v = k => (($(`hbC${i}_${k}`) || {}).value || "").trim();
    if (!v("party") || !Number(v("value"))) { alert("اكتب اسم الطرف وقيمة العقد."); return; }
    P[i].contracts.push({ party: v("party"), desc: v("desc"), value: Number(v("value")), date: v("date") });
    saveSettings({ projects: P }); hubRender();
  };
  window.hubContractDel = (i, k) => {
    if (!confirm("حذف هذا العقد من السجل؟")) return;
    const P = projects().map(p => Object.assign({}, p, { contracts: (p.contracts || []).slice() }));
    P[i].contracts.splice(k, 1); saveSettings({ projects: P }); hubRender();
  };

  // =================== حزمة المراجع (ملف مضغوط) ===================
  function zipBlob(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const nameB = enc.encode(f.name), dataB = f.bytes || enc.encode(f.data), crc = xlsxCrc32(dataB);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, dataB.length, true); lh.setUint32(22, dataB.length, true); lh.setUint16(26, nameB.length, true);
      parts.push(new Uint8Array(lh.buffer), nameB, dataB);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, dataB.length, true); ch.setUint32(24, dataB.length, true); ch.setUint16(28, nameB.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), nameB);
      offset += 30 + nameB.length + dataB.length;
    });
    const cd = central.reduce((s, a) => s + a.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cd, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }
  const safe = s => String(s || "").replace(/[\\/:*?"<>|\n\r]+/g, "_").slice(0, 70);
  window.hubPackage = async () => {
    const from = ($("hbPkFrom") || {}).value, to = ($("hbPkTo") || {}).value, withAtt = ($("hbPkAtt") || {}).checked;
    if (!from || !to || from > to) { alert("حدد فترة صحيحة."); return; }
    const msg = $("hbPkMsg"), say = t => { if (msg) msg.textContent = t; };
    try {
      say("⏳ تجهيز التقرير الرسمي…");
      let prefs = {}; try { prefs = JSON.parse(localStorage.getItem("shuaibi_official_report_prefs") || "{}"); } catch (e) {}
      const o = Object.assign({ ofEntity: "المجلس الإداري لأسرة الشعيبي بالأحساء", ofPreparerRole: "أمين الصندوق", ofApproverRole: "رئيس المجلس الإداري" }, prefs, { ofKind: "npo", ofAppendix: true, ofRecon: true, range: { from, to } });
      o.isDraft = o.ofStatus !== "final";
      const rep = buildOfficialReportHtml(o), st = rep.st, R = npoCompute(o);
      const css = Array.from(document.querySelectorAll("style")).map(s => s.textContent).join("\n");
      const files = [];
      files.push({ name: "01_التقرير_المالي_الرسمي.html", data: `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>التقرير المالي الرسمي</title><style>${css} body{background:#fff;margin:0;padding:16px;} @media print{body{padding:0}.noprint{display:none}}</style></head><body><div class="noprint" style="text-align:center;margin:8px"><button onclick="print()" style="font-size:16px;padding:8px 18px">🖨️ طباعة / حفظ PDF</button></div><div style="max-width:820px;margin:auto">${rep.html}</div></body></html>` });
      say("⏳ تجهيز ملفات Excel…");
      const ent = R.f.legalName || o.ofEntity;
      files.push({ name: "02_القوائم_والكشوفات.xlsx", bytes: new Uint8Array(await buildXlsxBlob([sheetSummary(st, ent, "قائمة الأرصدة النقدية بالحسابات"), sheetReceiptsPayments(st, ent), sheetMonthly(st, ent, "الحركة الشهرية"), sheetAllTx(st, ent)]).arrayBuffer()) });
      // فهرس المستندات والمطابقات والحالات
      const D = docStats(from, to), C = allTx().filter(x => isCharity(x) && x.g >= from && x.g <= to);
      const csv = rows => "\uFEFF" + rows.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
      const docRows = [["السنة", "الشهر", "التاريخ الميلادي", "التاريخ الهجري", "البيان", "الحساب", "المبلغ", "عدد المستندات", "أسماء ملفات المستندات"]];
      D.all.forEach(x => docRows.push([x.y, x.m, x.g, x.t.hDate || "", x.t.desc, x.t.account, x.t.exp, (x.t.att || []).length, (x.t.att || []).map((a, k) => `${x.y}_${safe(x.m)}_${x.t.id}_${k + 1}_${safe(a.name)}`).join(" ؛ ")]));
      files.push({ name: "03_فهرس_مستندات_المصروفات.csv", data: csv(docRows) });
      files.push({ name: "04_مصروفات_بلا_مستند.csv", data: csv([["السنة", "الشهر", "التاريخ", "البيان", "الحساب", "المبلغ"]].concat(D.miss.map(x => [x.y, x.m, x.g, x.t.desc, x.t.account, x.t.exp]))) });
      files.push({ name: "05_صرف_الزكاة_والصدقات_والحالات.csv", data: csv([["التاريخ", "الحساب", "المبلغ", "رقم الحالة", "نوع الحالة"]].concat(C.map(x => [x.g, x.t.account, x.t.exp, x.t.case ? x.t.case.code : "غير مربوط", x.t.case ? (x.t.case.type || "") : ""]))) });
      const bank = (typeof bankRec === "object" && bankRec) || {};
      files.push({ name: "06_المطابقات_البنكية.csv", data: csv([["الحساب", "البنك", "الرصيد الدفتري نهاية الفترة", "رصيد آخر كشف بنكي", "تاريخ الكشف"]].concat(st.accounts.map(a => [a.name, (R.f.accBanks || {})[a.name] || "", a.closing, (bank[a.name] || {}).balance || "", (bank[a.name] || {}).date || ""]))) });
      files.push({ name: "00_اقرأني.txt", data: `حزمة المراجع — ${ent}\nترخيص رقم ${R.f.licenseNo} — الرقم الوطني الموحد ${R.f.unn}\nالفترة: من ${from} إلى ${to}\nتاريخ الإعداد: ${new Date().toISOString().slice(0, 10)}\n\n01 التقرير المالي الرسمي (يفتح في المتصفح، ويُطبع أو يُحفظ PDF من زر الطباعة)\n02 القوائم والكشوفات (Excel)\n03 فهرس مستندات المصروفات، ويربط كل مصروف بملفات مستنداته في مجلد «المستندات»\n04 المصروفات التي لا يوجد لها مستند مرفق\n05 صرف الزكاة والصدقات وأرقام الحالات المعتمدة (دون أسماء المستفيدين)\n06 المطابقات البنكية\n\nعدد المصروفات: ${D.all.length} — لها مستند: ${D.has.length} — بلا مستند: ${D.miss.length}\nالفترة المقفلة حتى: ${lockTo() || "لا يوجد قفل"}\n` });
      if (withAtt) {
        const att = []; D.has.forEach(x => (x.t.att || []).forEach((a, k) => att.push({ x, a, k })));
        for (let i = 0; i < att.length; i++) {
          const { x, a, k } = att[i];
          say(`⏳ تنزيل المستندات ${i + 1} من ${att.length}…`);
          try { const out = await bkCall({ action: "file", id: a.id }); files.push({ name: `المستندات/${x.y}_${safe(x.m)}_${x.t.id}_${k + 1}_${safe(a.name)}`, bytes: Uint8Array.from(atob(out.data), c => c.charCodeAt(0)) }); }
          catch (e) { files.push({ name: `المستندات/تعذر_تنزيل_${x.t.id}_${k + 1}.txt`, data: `تعذر تنزيل الملف ${a.name}: ${e.message}` }); }
        }
      }
      say("⏳ ضغط الملفات…");
      saveBlobFile(zipBlob(files), `حزمة_المراجع_${from}_${to}.zip`);
      say(`✅ تم تجهيز الحزمة (${files.length} ملفاً).`);
      logEvent(`📦 تجهيز حزمة المراجع للفترة ${from} — ${to}`);
    } catch (e) { console.error(e); say("⚠️ تعذر تجهيز الحزمة: " + e.message); }
  };

  // =================== الواجهة ===================
  async function hubRender() {
    const box = $("hubBody"); if (!box || !isAdmin) return;
    INT = null;
    if (AID === null) { AID = []; loadAid().then(hubRender); }
    const L = locks(), LT = lockTo(), all = SET().locks || [];
    const today = new Date().toISOString().slice(0, 10);
    const lic = (window.npoCompute && (() => { try { return (JSON.parse(localStorage.getItem("shuaibi_fund_info") || "{}").licenseDate) || (SET().fundInfo || {}).licenseDate || "2025-08-14"; } catch (e) { return "2025-08-14"; } })()) || "2025-08-14";
    const D = docStats(), C = allTx().filter(isCharity);
    const cLinked = C.filter(x => x.t.case), aidOk = (AID || []).filter(a => /approved|done/.test(a.status || ""));
    const opts = sel => `<option value="">— غير مربوط —</option><option value="general" ${sel === "general" ? "selected" : ""}>صرف عام بقرار المجلس</option>${aidOk.map(a => `<option value="${E(a.id)}" ${sel === a.id ? "selected" : ""}>${caseCode(a.id)} — ${E(a.type || "")}${a.amount ? " — " + fmtNum(a.amount) : ""}</option>`).join("")}`;
    const P = projects();
    box.innerHTML = `
    <div class="hb-sec"><h5>🔒 قفل الفترات المعتمدة</h5>
      <p class="hb-p">بعد اعتماد المحاسب القانوني للقوائم تُقفل حركات الفترة، فلا تُعدّل ولا تُحذف ولا تُضاف حركات بتاريخها. إرفاق المستندات وربط الحالات يبقى مسموحاً. أي تصحيح لاحق يُسجَّل قيداً جديداً بتاريخ اليوم.</p>
      <div class="hb-st ${LT ? "on" : ""}">${LT ? `🔒 الحركات مقفلة حتى <b>${fmtDateAr(LT)}م</b>` : "🔓 لا توجد فترة مقفلة"}</div>
      ${all.length ? `<table class="hb-t"><thead><tr><th>مقفلة حتى</th><th>السبب</th><th>التاريخ</th><th></th></tr></thead><tbody>${all.map((l, i) => `<tr class="${l.removed ? "off" : ""}"><td>${fmtDateAr(l.to)}م</td><td>${E(l.note)}${l.removed ? `<br><small>فُك القفل: ${E(l.why || "")}</small>` : ""}</td><td>${E(String(l.at || "").slice(0, 10))}</td><td>${l.removed ? "—" : `<button type="button" class="btn-action btn-outline hb-b" onclick="hubUnlock(${i})">فك القفل</button>`}</td></tr>`).join("")}</tbody></table>` : ""}
      <div class="hb-row"><label>قفل حتى تاريخ<input type="date" id="hbLockDate" class="rec-input"></label><label style="flex:2">السبب<input id="hbLockNote" class="rec-input" placeholder="مثال: اعتماد القوائم المالية من مكتب المراجعة"></label><button type="button" class="btn-action btn-gold" onclick="hubLock()">🔒 قفل الفترة</button></div>
    </div>
    <div class="hb-sec"><h5>🧾 مستندات المصروفات</h5>
      <div class="hb-k"><div><span>المصروفات</span><b>${D.all.length}</b><small>${fmtNum(D.amt)} ر.س</small></div><div class="ok"><span>لها مستند</span><b>${D.has.length}</b><small>${fmtNum(D.amtHas)} ر.س</small></div><div class="${D.miss.length ? "bad" : "ok"}"><span>بلا مستند</span><b>${D.miss.length}</b><small>${fmtNum(D.amtMiss)} ر.س</small></div><div><span>نسبة التغطية بالمبلغ</span><b>${D.amt ? Math.round(D.amtHas / D.amt * 100) : 100}%</b></div></div>
      ${D.miss.length ? `<details class="hb-d"><summary>عرض المصروفات التي بلا مستند (${D.miss.length}) — الأكبر مبلغاً أولاً</summary><table class="hb-t"><thead><tr><th>السنة</th><th>التاريخ</th><th>البيان</th><th>الحساب</th><th>المبلغ</th><th></th></tr></thead><tbody>${D.miss.slice().sort((a, b) => b.t.exp - a.t.exp).slice(0, 200).map(x => `<tr><td>${x.y}</td><td>${E(x.t.hDate || x.g)}</td><td>${E(x.t.desc)}</td><td>${E(x.t.account)}</td><td class="n">${fmtNum(x.t.exp)}</td><td><button type="button" class="btn-action btn-outline hb-b" onclick="hubOpenAtt('${x.y}','${E(x.m)}',${x.idx})">📎 إرفاق</button></td></tr>`).join("")}</tbody></table></details>` : ""}
    </div>
    <div class="hb-sec"><h5>🤝 ربط صرف الزكاة والصدقات بالحالات المعتمدة</h5>
      <p class="hb-p">يُربط كل صرف من حساب الزكاة أو الصدقات برقم حالة معتمدة من «طلبات المساعدة» (لجنة شؤون الأسرة)، أو بـ«صرف عام بقرار المجلس». يرى المراجع رقم الحالة ونوعها فقط، دون اسم المستفيد. الحالات المعتمدة المتاحة: ${aidOk.length}.</p>
      <div class="hb-k"><div><span>عمليات الصرف</span><b>${C.length}</b></div><div class="ok"><span>مربوطة</span><b>${cLinked.length}</b></div><div class="${C.length - cLinked.length ? "bad" : "ok"}"><span>غير مربوطة</span><b>${C.length - cLinked.length}</b></div></div>
      ${C.length ? `<details class="hb-d" ${C.length - cLinked.length ? "open" : ""}><summary>عمليات الصرف (${C.length})</summary><table class="hb-t"><thead><tr><th>السنة</th><th>التاريخ</th><th>الحساب</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>${C.slice().reverse().slice(0, 300).map(x => `<tr><td>${x.y}</td><td>${E(x.t.hDate || x.g)}</td><td>${E(x.t.account)}</td><td class="n">${fmtNum(x.t.exp)}</td><td>${String(x.y) === String(activeYear) ? `<select class="rec-input hb-sel" onchange="hubSetCase('${x.y}','${E(x.m)}',${x.idx},this.value)">${opts(x.t.case ? x.t.case.id : "")}</select>` : (x.t.case ? E(x.t.case.code) : `<small>اختر سنة ${x.y}هـ لربطها</small>`)}</td></tr>`).join("")}</tbody></table></details>` : ""}
    </div>
    <div class="hb-sec"><h5>🏗️ سجل المشاريع</h5>
      ${P.map((p, i) => { const S = projSpent(p), pc = p.budget ? Math.min(100, S.total / p.budget * 100) : 0, ctot = (p.contracts || []).reduce((s, c) => s + Number(c.value || 0), 0), bal = (() => { try { const dr = unifiedDateRange(); if (!dr.min) return 0; const a0 = (computeStatements({ from: dr.min, to: dr.max > today ? dr.max : today }).accounts || []).find(a => a.name === p.account); return a0 ? a0.closing : 0; } catch (e) { return 0; } })();
        return `<div class="hb-proj"><div class="hb-ph"><b>${E(p.name)}</b><span class="hb-tag">${E(p.status || "")}</span></div>
        <div class="hb-k"><div><span>الميزانية</span><b>${fmtNum(p.budget)}</b></div><div><span>قيمة العقود</span><b>${fmtNum(ctot)}</b></div><div><span>المصروف حتى الآن</span><b>${fmtNum(S.total)}</b><small>${pc.toFixed(0)}% من الميزانية</small></div><div><span>رصيد حساب المشروع</span><b>${fmtNum(bal)}</b></div><div><span>نسبة الإنجاز</span><b>${Number(p.progress || 0)}%</b></div></div>
        <div class="bud-bar" style="height:9px;margin:6px 0"><i style="width:${Number(p.progress || 0)}%"></i></div>
        <details class="hb-d"><summary>تعديل بيانات المشروع</summary><div class="hb-g">
          <label>اسم المشروع<input id="hbP${i}_name" class="rec-input" value="${E(p.name)}"></label>
          <label>الحساب البنكي للمشروع<input id="hbP${i}_account" class="rec-input" value="${E(p.account)}"></label>
          <label>الميزانية المعتمدة<input id="hbP${i}_budget" type="number" class="rec-input" value="${Number(p.budget || 0)}"></label>
          <label>الحالة<select id="hbP${i}_status" class="rec-input">${["قيد التخطيط", "تحت التنفيذ", "متوقف مؤقتاً", "مكتمل"].map(s => `<option ${s === p.status ? "selected" : ""}>${s}</option>`).join("")}</select></label>
          <label>تاريخ البدء<input id="hbP${i}_start" type="date" class="rec-input" value="${E(p.start)}"></label>
          <label>تاريخ الانتهاء المتوقع<input id="hbP${i}_end" type="date" class="rec-input" value="${E(p.end)}"></label>
          <label>نسبة الإنجاز %<input id="hbP${i}_progress" type="number" min="0" max="100" class="rec-input" value="${Number(p.progress || 0)}"></label>
          <label>تاريخ الاكتمال والتسليم<input id="hbP${i}_completed" type="date" class="rec-input" value="${E(p.completed)}"></label>
          <label>نسبة الاستهلاك السنوي % (بعد الاكتمال)<input id="hbP${i}_depRate" type="number" step="0.5" class="rec-input" value="${Number(p.depRate == null ? 3 : p.depRate)}"></label>
          <label class="w"><input id="hbP${i}_cap" type="checkbox" ${p.capitalize !== false ? "checked" : ""}> تُسجَّل مدفوعات المشروع أصلاً (أعمال تحت التنفيذ) في القوائم المالية، لا مصروفاً</label>
          <label class="w">ملاحظات<textarea id="hbP${i}_notes" class="rec-input" rows="2">${E(p.notes)}</textarea></label></div>
          <button type="button" class="btn-action btn-gold" onclick="hubProjSave(${i})">💾 حفظ</button></details>
        <details class="hb-d"><summary>العقود (${(p.contracts || []).length})</summary>
          ${(p.contracts || []).length ? `<table class="hb-t"><thead><tr><th>الطرف</th><th>الوصف</th><th>التاريخ</th><th>القيمة</th><th></th></tr></thead><tbody>${p.contracts.map((c, k) => `<tr><td>${E(c.party)}</td><td>${E(c.desc)}</td><td>${E(c.date)}</td><td class="n">${fmtNum(c.value)}</td><td><button type="button" class="btn-action btn-outline hb-b" onclick="hubContractDel(${i},${k})">🗑️</button></td></tr>`).join("")}</tbody></table>` : ""}
          <div class="hb-row"><input id="hbC${i}_party" class="rec-input" placeholder="الطرف (المقاول/المكتب)"><input id="hbC${i}_desc" class="rec-input" placeholder="وصف العقد"><input id="hbC${i}_date" type="date" class="rec-input"><input id="hbC${i}_value" type="number" class="rec-input" placeholder="القيمة"><button type="button" class="btn-action btn-outline" onclick="hubContractAdd(${i})">➕ إضافة</button></div></details>
        <details class="hb-d"><summary>المدفوعات من حساب المشروع (${S.list.length})</summary>${S.list.length ? `<table class="hb-t"><thead><tr><th>التاريخ</th><th>البيان</th><th>المبلغ</th><th>مستند</th></tr></thead><tbody>${S.list.map(x => `<tr><td>${E(x.t.hDate || x.g)}</td><td>${E(x.t.desc)}</td><td class="n">${fmtNum(x.t.exp)}</td><td>${(x.t.att || []).length ? "✅" : `<button type="button" class="btn-action btn-outline hb-b" onclick="hubOpenAtt('${x.y}','${E(x.m)}',${x.idx})">📎</button>`}</td></tr>`).join("")}</tbody></table>` : `<p class="hb-p">لا توجد مدفوعات من حساب المشروع بعد.</p>`}</details></div>`; }).join("")}
    </div>
    <div class="hb-sec"><h5>📦 حزمة المراجع</h5>
      <p class="hb-p">ملف مضغوط واحد يُسلَّم لمكتب المراجعة، فيه: التقرير المالي الرسمي، والقوائم والكشوفات (Excel)، وفهرس مستندات المصروفات، والمصروفات التي بلا مستند، وصرف الزكاة والصدقات بأرقام الحالات، والمطابقات البنكية، ومجلد بكل المستندات المرفقة مسماة برقم القيد.</p>
      <div class="hb-row"><label>من<input type="date" id="hbPkFrom" class="rec-input" value="${E(lic)}"></label><label>إلى<input type="date" id="hbPkTo" class="rec-input" value="${today}"></label><label style="align-self:center"><input type="checkbox" id="hbPkAtt" checked> تضمين المستندات</label><button type="button" class="btn-action btn-gold" onclick="hubPackage()">📦 تجهيز الحزمة</button></div>
      <div id="hbPkMsg" class="hb-p" style="font-weight:700"></div>
    </div>`;
  }
  window.hubRender = hubRender;
  const st = document.createElement("style");
  st.textContent = `.hb-sec{border:1px solid #DCE7D6;border-radius:14px;padding:12px 14px;margin:0 0 12px;background:#fff}.hb-sec h5{margin:0 0 8px;font-size:1rem;color:var(--primary-dark)}.hb-p{font-size:.84rem;color:var(--text-muted);line-height:1.8;margin:4px 0 8px}
    .hb-st{display:inline-block;border-radius:99px;padding:4px 12px;font-weight:800;font-size:.85rem;background:#F3F4F2;margin-bottom:8px}.hb-st.on{background:#FFF3D6;color:#7A5B00}
    .hb-t{width:100%;border-collapse:collapse;font-size:.8rem;margin:6px 0}.hb-t th{background:#EEF4EA;color:#1E3821;padding:6px;text-align:right}.hb-t td{border-bottom:1px solid #EEF2EC;padding:5px 6px}.hb-t td.n{direction:ltr;text-align:left;white-space:nowrap}.hb-t tr.off{opacity:.55}
    .hb-row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin-top:6px}.hb-row label{display:flex;flex-direction:column;font-size:.78rem;font-weight:700;flex:1;min-width:130px}.hb-row input{min-width:0}
    .hb-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:6px 0}.hb-k div{border:1px solid #E3ECDD;border-radius:10px;padding:7px 10px;background:#FAFCF9}.hb-k span{display:block;font-size:.74rem;color:var(--text-muted)}.hb-k b{font-size:1.1rem;color:var(--primary-dark)}.hb-k small{display:block;font-size:.72rem;color:var(--text-muted)}.hb-k .ok b{color:#1E7A3A}.hb-k .bad b{color:#B42318}
    .hb-d{margin:6px 0}.hb-d summary{cursor:pointer;font-weight:700;font-size:.85rem;color:var(--primary-dark)}.hb-b{padding:3px 8px!important;font-size:.75rem!important}.hb-sel{padding:4px!important;font-size:.78rem!important;max-width:220px}
    .hb-proj{border:1px dashed #CFDCCB;border-radius:12px;padding:10px;margin:6px 0}.hb-ph{display:flex;gap:8px;align-items:center}.hb-tag{background:#EEF4EA;border-radius:99px;padding:2px 10px;font-size:.75rem;font-weight:700}
    .hb-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:8px 0}.hb-g label{font-size:.78rem;font-weight:700;display:flex;flex-direction:column;gap:3px}.hb-g .w{grid-column:1/-1;flex-direction:row;align-items:center;gap:6px}`;
  document.head.appendChild(st);
  const origTab = window.adminTab;
  window.adminTab = function (tab, init) { const r = origTab.apply(this, arguments); if (tab === "audit") setTimeout(hubRender, init ? 900 : 0); return r; };
})();

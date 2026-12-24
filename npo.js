// npo.js — التقرير المالي الرسمي للجهات المختصة:
// بيانات الصندوق والترخيص + القوائم المالية وفق معيار المحاسبة للمنشآت غير الهادفة للربح
// (المركز المالي، الأنشطة، التغيرات في صافي الأصول، التدفقات النقدية) + الإيضاحات المتممة.
(function () {
  "use strict";
  const DEF = {
    legalName: "الأسرة الاجتماعي",
    serves: "أسرة الشعيبي بالأحساء",
    orgType: "صندوق عائلي",
    office: "محافظة الأحساء",
    licenseNo: "1200758100",
    unn: "7051185622",
    licenseDate: "2025-08-14",
    licenseExpiry: "2029-08-14",
    supervisor: "المركز الوطني لتنمية القطاع غير الربحي",
    basis: "نظام الجمعيات والمؤسسات الأهلية الصادر بالمرسوم الملكي رقم (م/8) وتاريخ 19/02/1437هـ، والقواعد التنظيمية للصناديق العائلية، واللائحة الأساسية للصندوق",
    scope: "حسب ما تحدده اللائحة الأساسية للصندوق",
    purpose: "تعزيز صلة الرحم، وبث روح التكافل والتآلف بين أفراد الأسرة، ومساعدة المحتاجين منهم، وتنظيم أنشطة الأسرة ومناسباتها، والإسهام في تعليم أفرادها وتطويرهم",
    governing: "المجلس الإداري للصندوق",
    chair: "",
    banks: "مصرف الراجحي (حسابات المساهمات والدعم والزكاة والصدقات)، وبنك الرياض (حساب مشروع مجلس الأسرة الجديد)",
    corrections: [
      { from: "الزكاة", to: "المساهمات و الدعم", amount: 600, kind: "rev", note: "مساهمة سنوية أودعها أحد أفراد الأسرة في حساب الزكاة، فحُوّلت إلى حساب المساهمات والدعم" },
      { from: "الصدقات", to: "المساهمات و الدعم", amount: 10900, kind: "exp", note: "صدقات صُرفت لمستحقيها من حساب المساهمات والدعم، فعُوّض حساب المساهمات من حساب الصدقات" }
    ],
    loanGifts: [
      { match: "عبدالله بن عثمان العثمان", amount: 5000 },
      { match: "محمد بن عبدالله بن ابراهيم العبدالله", amount: 20000 }
    ],
    accountsOpened: "2025-09-11",
    propertyNote: "يجري نقل ملكية عقار مجلس الأسرة إلى الصندوق، وقد نُقل حتى تاريخ القوائم نصيب خمسة فروع بموجب توكيل، وتحمّل الصندوق تكاليف التوكيل والنقل البالغة 6,000 ر.س ضمن المصروفات الإدارية. ولم يُثبت العقار ضمن أصول الصندوق لعدم اكتمال نقل ملكيته وتقييمه، وسيُثبت بقيمته العادلة عند اكتمال ذلك.",
    custodyDeposit: { date: "2025-09-21", amount: 42933.51, acc: "المساهمات و الدعم" },
    zakatLoan: { lender: "عبدالرحمن محمد البراهيم", lenderTotal: 77773.58, amount: 41600, fixMatch: "زكاة مودعة في حساب المساهمات والدعم", payMatch: "مساعدة العوائل المحتاجة", loanDate: "2026-10-29", payDate: "2026-10-30", settleFrom: "الزكاة", settleTo: "المساهمات و الدعم", bookDate: "2026-06-16" },
    accBanks: { "المساهمات و الدعم": "مصرف الراجحي", "الزكاة": "مصرف الراجحي", "الصدقات": "مصرف الراجحي", "مشروع مجلس الأسرة": "بنك الرياض" },
    addr: "محافظة الأحساء — المملكة العربية السعودية",
    approveDate: "",
    restricted: {
      "الزكاة": "أموال الزكاة — تُصرف لمستحقيها من المصارف الشرعية",
      "الصدقات": "الصدقات — تُصرف في أوجه البر ومساعدة المحتاجين",
      "مشروع مجلس الأسرة": "مخصصة لمشروع مجلس الأسرة الجديد"
    }
  };
  const FIELDS = [
    ["legalName", "اسم المنظمة كما في شهادة الترخيص"], ["serves", "الأسرة التي يخدمها الصندوق"], ["orgType", "نوع المنظمة"], ["office", "المقر"],
    ["licenseNo", "رقم الترخيص"], ["unn", "الرقم الوطني الموحد"], ["licenseDate", "تاريخ الترخيص", "date"], ["licenseExpiry", "سريان الترخيص حتى", "date"],
    ["supervisor", "جهة الإشراف"], ["scope", "نطاق الخدمات"], ["governing", "الجهة المسؤولة عن إدارة الصندوق"], ["chair", "رئيس مجلس الأمناء (الاسم)"], ["viceChair", "نائب رئيس مجلس الأمناء (الاسم)"], ["treasurer", "أمين الصندوق (الاسم)"],
    ["banks", "البنوك التي لدى الصندوق حسابات فيها"], ["propertyNote", "إيضاح عقار مجلس الأسرة (اتركه فارغاً لحذفه)"], ["accountsOpened", "تاريخ فتح الحسابات البنكية", "date"], ["addr", "العنوان"], ["approveDate", "تاريخ اعتماد القوائم", "date"],
    ["basis", "الأساس النظامي", "area"], ["purpose", "أهداف الصندوق (من اللائحة الأساسية)", "area"]
  ];
  const E = v => hEsc(v);
  const r2 = v => Math.round(Number(v || 0) * 100) / 100;
  const SET = () => (typeof portalSettings === "object" && portalSettings) || {};
  function FI() {
    let loc = {};
    try { loc = JSON.parse(localStorage.getItem("shuaibi_fund_info") || "{}"); } catch (e) {}
    const srv = SET().fundInfo || {};
    const o = Object.assign({}, DEF, loc, srv);
    if (!o.banks) o.banks = DEF.banks;
    o.accBanks = Object.assign({}, DEF.accBanks, o.accBanks || {});
    if (!Array.isArray(o.corrections)) o.corrections = DEF.corrections;
    return o;
  }
  const dAr = g => (g ? fmtDateAr(g) + "م" : "....../....../..........");
  const prevDay = g => { const d = new Date(g + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };

  // ---------- واجهة: بيانات الصندوق ونوع التقرير داخل نافذة التقرير الرسمي ----------
  function injectModal() {
    if (document.getElementById("ofFund")) return;
    const grid = document.querySelector("#officialReportModal .of-grid");
    if (!grid) return;
    grid.insertAdjacentHTML("afterbegin", `<label class="of-full">نوع التقرير
      <select id="ofKind" onchange="window.npoSyncKind&&npoSyncKind()"><option value="npo_mgmt">التقرير الرسمي للجهات المختصة — يوقّعه رئيس مجلس الأمناء ونائبه وأمين الصندوق (بدون محاسب قانوني)</option><option value="npo">التقرير الرسمي للجهات المختصة — مع تقرير مكتب المحاسب القانوني</option><option value="cash">التقرير الداخلي — أساس نقدي (المقبوضات والمدفوعات)</option></select></label>`);
    if (Array.isArray(OFFICIAL_FIELDS) && !OFFICIAL_FIELDS.includes("ofKind")) OFFICIAL_FIELDS.push("ofKind");
    const apr = document.getElementById("ofApprover");
    const oc = document.getElementById("ofContrib");
    if (oc && !document.getElementById("ofSupp")) { oc.closest("label").insertAdjacentHTML("beforebegin", `<label><input id="ofSupp" type="checkbox"/> إرفاق الملاحق التفصيلية (أساس نقدي — اختيارية وليست جزءاً من القوائم)</label>`); if (Array.isArray(OFFICIAL_FIELDS) && !OFFICIAL_FIELDS.includes("ofSupp")) OFFICIAL_FIELDS.push("ofSupp"); }
    if (!document.getElementById("npoModalCss")) document.head.insertAdjacentHTML("beforeend", `<style id="npoModalCss">#officialReportModal .modal, #officialReportModal .modal-content, #officialReportModal label{min-width:0;max-width:100%}#officialReportModal select, #officialReportModal input[type=text], #officialReportModal input[type=date]{max-width:100%;min-width:0;box-sizing:border-box;width:100%}#officialReportModal select{text-overflow:ellipsis}</style>`);
    const kd0 = document.getElementById("ofKind");
    if (kd0 && !document.getElementById("ofVerNote") && typeof APP_VERSION !== "undefined") kd0.closest("label").insertAdjacentHTML("beforebegin", `<div id="ofVerNote" style="font-size:0.75rem;opacity:0.7;margin-bottom:6px;">إصدار البوابة: ${APP_VERSION}</div>`);
    const kd = document.getElementById("ofKind");
    if (kd && !document.getElementById("ofTitle")) { kd.closest("label").insertAdjacentHTML("afterend", `<label>عنوان التقرير (يظهر في الغلاف — يمكن تغييره)<input id="ofTitle" type="text" placeholder="${MG_TITLE}"/></label>`); if (Array.isArray(OFFICIAL_FIELDS) && !OFFICIAL_FIELDS.includes("ofTitle")) OFFICIAL_FIELDS.push("ofTitle"); }
    if (apr && !document.getElementById("ofVice")) { apr.closest("label").insertAdjacentHTML("afterend", `<label id="ofViceWrap">نائب رئيس مجلس الأمناء — الاسم<input id="ofVice" type="text" placeholder="اختياري"/></label>`); if (Array.isArray(OFFICIAL_FIELDS) && !OFFICIAL_FIELDS.includes("ofVice")) OFFICIAL_FIELDS.push("ofVice"); }
    grid.insertAdjacentHTML("afterend", `<details id="ofFund" class="of-fund"><summary>🏛️ بيانات الصندوق والترخيص والحسابات المقيدة <small>(تظهر في التقرير الرسمي)</small></summary><div id="ofFundBody"></div></details>`);
    const st = document.createElement("style");
    st.textContent = `.of-fund{margin:10px 0;border:1px solid #D7E6CF;border-radius:12px;padding:8px 12px;background:#F8FBF6}.of-fund summary{cursor:pointer;font-weight:800;color:var(--primary-dark)}.of-fund small{font-weight:400;color:var(--text-muted)}
      .of-fund .fi-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.of-fund label{font-size:.8rem;font-weight:700;display:block}.of-fund input,.of-fund textarea{width:100%;margin-top:3px;padding:7px 9px;border:1px solid #CFDCCB;border-radius:8px;font:inherit;font-size:.85rem}.of-fund .w{grid-column:1/-1}
      .of-fund .fi-acc{display:grid;grid-template-columns:auto 1fr 2fr 1fr;gap:6px 8px;align-items:center;font-size:.82rem;margin-top:6px}.of-fund .fi-cor>div{border:1px solid #E1EADD;border-radius:8px;padding:8px;margin:6px 0;font-size:.8rem;display:grid;gap:6px}.of-fund select{padding:6px;border:1px solid #CFDCCB;border-radius:8px;font:inherit;font-size:.82rem}.of-fund .fi-note{font-size:.78rem;color:var(--text-muted);margin:8px 0}
      @media(max-width:560px){.of-fund .fi-g{grid-template-columns:1fr}.of-fund .fi-acc{grid-template-columns:auto 1fr}.of-fund .fi-acc input[type=text]{grid-column:1/-1}}`;
    document.head.appendChild(st);
  }
  function accList() {
    const s = new Set((finData && finData.accounts || []).map(a => a.name).filter(Boolean));
    try { unifiedLedger().entries.forEach(e => s.add(e.acc)); } catch (e) {}
    Object.keys(FI().restricted || {}).forEach(a => s.add(a));
    return Array.from(s);
  }
  function fillFund() {
    const box = document.getElementById("ofFundBody"); if (!box) return;
    const f = FI(), R = f.restricted || {};
    box.innerHTML = `<div class="fi-g">${FIELDS.map(([k, l, ty]) => `<label class="${ty === "area" ? "w" : ""}">${l}${ty === "area" ? `<textarea id="fi_${k}" rows="2">${E(f[k] || "")}</textarea>` : `<input id="fi_${k}" type="${ty || "text"}" value="${E(f[k] || "")}">`}</label>`).join("")}</div>
      <div class="fi-note"><b>الحسابات:</b> اكتب البنك لكل حساب. <b>الحسابات المقيدة:</b> ضع علامة على كل حساب أمواله مقيدة بغرض محدد (كالزكاة والصدقات والمشاريع المخصصة)، واكتب وجه التقييد. الحسابات الأخرى تُعرض صافي أصول غير مقيدة.</div>
      <div class="fi-acc">${accList().map((a, i) => `<input type="checkbox" id="fiR${i}" data-acc="${E(a)}" ${R[a] != null ? "checked" : ""}><label for="fiR${i}" style="font-weight:700">${E(a)}</label><input type="text" id="fiRT${i}" placeholder="وجه التقييد" value="${E(R[a] || "")}"><input type="text" id="fiB${i}" data-accb="${E(a)}" placeholder="البنك" value="${E((f.accBanks || {})[a] || "")}">`).join("")}</div>
      ${corrUi(f)}
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn-action btn-gold" onclick="npoSaveFund()">💾 حفظ بيانات الصندوق</button><span class="fi-note" id="fiSaved"></span></div>`;
  }
  function corrUi(f) {
    let list = [];
    try { const dr = unifiedDateRange(); if (!dr.min) return ""; const R = npoCompute({ range: { from: dr.min, to: dr.max } }); list = R.xferList.filter(x => R.clsOf(x.from) !== R.clsOf(x.to)); } catch (e) { return ""; }
    if (!list.length) return "";
    const C = f.corrections || [];
    return `<div class="fi-note" style="margin-top:12px"><b>التحويلات بين حساب مقيد وحساب غير مقيد:</b> حدد طبيعة كل تحويل. «تصحيح إيداع بالخطأ»: مبلغ أُودع في الحساب الخطأ ثم نُقل لحسابه الصحيح. «تصحيح صرف بالخطأ»: مصروف دُفع من الحساب الخطأ ثم عُوّض. التصحيحات لا تظهر تحويلاً بين فئات صافي الأصول، بل يُعاد تصنيف الإيراد أو المصروف لفئته الصحيحة.</div>
      <div class="fi-cor">${list.map((x, i) => { const c = C.find(k => k.from === x.from && k.to === x.to && Math.abs(Number(k.amount) - x.amount) < 0.005) || {}; return `<div><b>${E(fmtDateAr(x.g))}م</b> — من «${E(x.from)}» إلى «${E(x.to)}» — ${fmtNum(x.amount)} ر.س
        <select id="fiC${i}" data-from="${E(x.from)}" data-to="${E(x.to)}" data-amount="${x.amount}"><option value="">تحويل فعلي بين الفئات</option><option value="rev" ${c.kind === "rev" ? "selected" : ""}>تصحيح إيداع بالخطأ</option><option value="exp" ${c.kind === "exp" ? "selected" : ""}>تصحيح صرف بالخطأ</option></select>
        <input type="text" id="fiCN${i}" placeholder="شرح مختصر يظهر في الإيضاحات" value="${E(c.note || "")}"></div>`; }).join("")}</div>`;
  }
  function readFund() {
    const f = {};
    FIELDS.forEach(([k]) => { const el = document.getElementById("fi_" + k); if (el) f[k] = el.value.trim(); });
    const R = {};
    document.querySelectorAll("#ofFundBody input[type=checkbox][data-acc]").forEach((c, i) => { if (c.checked) R[c.dataset.acc] = ((document.getElementById("fiRT" + i) || {}).value || "").trim() || "مقيدة بغرض محدد"; });
    f.restricted = R;
    const B = {}; document.querySelectorAll("#ofFundBody input[data-accb]").forEach(x => { if (x.value.trim()) B[x.dataset.accb] = x.value.trim(); });
    f.accBanks = B;
    f.corrections = [];
    document.querySelectorAll("#ofFundBody select[id^=fiC]").forEach(sel => { if (!sel.value) return; const i = sel.id.slice(3); f.corrections.push({ from: sel.dataset.from, to: sel.dataset.to, amount: Number(sel.dataset.amount), kind: sel.value, note: ((document.getElementById("fiCN" + i) || {}).value || "").trim() }); });
    return f;
  }
  window.npoSaveFund = () => {
    const f = readFund();
    try { localStorage.setItem("shuaibi_fund_info", JSON.stringify(f)); } catch (e) {}
    if (typeof isAdmin !== "undefined" && isAdmin && typeof saveSettings === "function") saveSettings({ fundInfo: f });
    const s = document.getElementById("fiSaved"); if (s) s.textContent = "✅ حُفظت — تظهر في كل التقارير القادمة";
  };
  const MG_TITLE = "البيان المالي السنوي المقدم للمركز الوطني لتنمية القطاع غير الربحي (المادة 21/2 من القواعد التنظيمية للصناديق العائلية)";
  window.NPO_MG_TITLE = MG_TITLE;
  // تبديل حقول النموذج حسب نوع التقرير
  window.npoSyncKind = function () {
    const k = (document.getElementById("ofKind") || {}).value, MG = k === "npo_mgmt";
    const lab = (id, t) => { const el = document.getElementById(id); const l = el && el.closest("label"); if (l && l.firstChild && l.firstChild.nodeType === 3) l.firstChild.nodeValue = t; };
    const show = (id, v) => { const el = document.getElementById(id); const l = el && el.closest("label"); if (l) l.style.display = v ? "" : "none"; };
    lab("ofPreparer", MG ? "أمين الصندوق — الاسم" : "المُعِد — الاسم");
    lab("ofApprover", MG ? "رئيس مجلس الأمناء — الاسم" : "المعتمِد — الاسم");
    const sp = document.getElementById("ofSupp"); const spOn = !sp || sp.checked; ["ofAppendix", "ofRecon", "ofContrib"].forEach(id => show(id, spOn)); if (sp && !sp.__b) { sp.__b = 1; sp.addEventListener("change", () => npoSyncKind()); }
    show("ofVice", MG); show("ofTitle", true); const tt = document.getElementById("ofTitle"); if (tt) tt.placeholder = MG ? MG_TITLE : "القوائم المالية والإيضاحات المتممة لها"; show("ofPreparerRole", !MG); show("ofApproverRole", !MG); show("ofAuditor", !MG); show("ofAuditorLicense", !MG);
    const ss = document.getElementById("ofStatus");
    if (ss && ss.options.length >= 2) { ss.options[0].text = MG ? "مسودة للمراجعة الداخلية (قبل التوقيع)" : "مسودة للمراجعة (قبل مطابقة المحاسب القانوني)"; ss.options[1].text = MG ? "نسخة نهائية للتوقيع من رئيس مجلس الأمناء ونائبه وأمين الصندوق" : "نسخة نهائية معتمدة (بعد المطابقة)"; }
    try { const f = FI(); if (MG) { const a = document.getElementById("ofApprover"), v = document.getElementById("ofVice"), p = document.getElementById("ofPreparer"); if (a && !a.value && f.chair) a.value = f.chair; if (v && !v.value && f.viceChair) v.value = f.viceChair; if (p && !p.value && f.treasurer) p.value = f.treasurer; } } catch (e) {}
  };
  const origOpen = window.openOfficialReportModal;
  window.openOfficialReportModal = function () {
    injectModal();
    origOpen.apply(this, arguments);
    const k = document.getElementById("ofKind");
    try { const sv = JSON.parse(localStorage.getItem("shuaibi_official_report_prefs") || "{}"); if (k) { let kv = sv.ofKind || "npo_mgmt"; if (!localStorage.getItem("npo_kind_v2")) { kv = "npo_mgmt"; localStorage.setItem("npo_kind_v2", "1"); } k.value = kv; } if (sv.ofVice != null && document.getElementById("ofVice")) document.getElementById("ofVice").value = sv.ofVice; } catch (e) {}
    fillFund();
    npoSyncKind();
    const pre = document.getElementById("ofPresets");
    if (pre && !document.getElementById("ofPreFirst")) { try { const dr = unifiedDateRange(); if (dr.min) { pre.insertAdjacentHTML("afterbegin", `<button type="button" id="ofPreFirst" class="btn-action btn-gold" style="padding:5px 12px; font-size:0.8rem;" onclick="document.getElementById('ofFrom').value='${dr.min}';document.getElementById('ofTo').value='${dr.max}';">من أول حركة (${fmtDateAr(dr.min)}م) — موصى به</button>`); } } catch (e) {} }
    try { const fe = document.getElementById("ofFrom"), dr2 = unifiedDateRange(); if (fe && dr2.min && !localStorage.getItem("npo_from_v2")) { fe.value = dr2.min; localStorage.setItem("npo_from_v2", "1"); } } catch (e) {}
    if (pre && !document.getElementById("ofPreLic")) { const f = FI(); if (f.licenseDate) pre.insertAdjacentHTML("afterbegin", `<button type="button" id="ofPreLic" class="btn-action btn-gold" style="padding:5px 12px; font-size:0.8rem;" onclick="document.getElementById('ofFrom').value='${f.licenseDate}';document.getElementById('ofTo').value=new Date().toISOString().slice(0,10)">من تاريخ الترخيص (${f.licenseDate}) حتى اليوم</button>`); }
  };

  // ---------- الحسابات ----------
  // يُصنَّف كل قيد: رصيد افتتاحي / تحويل داخلي بين حسابين / إيداع أو سحب استثمار / سلفة مستلمة أو سدادها / إيراد / مصروف
  function npoCompute(o) {
    const f = FI(), RST = f.restricted || {};
    const clsOf = acc => (RST[acc] != null ? acc : "U");
    const u = unifiedLedger();
    let range = o.range;
    if (!range) { const m = hijriYearMap(activeYear); range = { from: m.first, to: m.last }; }
    let st = computeStatements(range);
    const cleanDesc = d => String(d || "").replace(/\s*\((?:لم ي[ُ]?سجل|لم تُسجل)[^)]*\)/g, "").replace(/\s*خلال 1447هـ/g, "").trim();
    const from = range.from, to = range.to;
    const E2 = u.entries.map((e, i) => Object.assign({ i }, e));
    // العهدة النقدية: ما سُجل في حساب المساهمات قبل فتح الحسابات البنكية كان نقداً لدى المجلس حتى أُودع المتبقي منه
    const CU = f.accountsOpened && f.custodyDeposit && Number(f.custodyDeposit.amount) ? { ao: f.accountsOpened, d: f.custodyDeposit.date, amount: Number(f.custodyDeposit.amount), acc: f.custodyDeposit.acc || "المساهمات و الدعم", name: "العهدة النقدية" } : null;
    let custody = null;
    if (CU) {
      const pre = E2.filter(e => e.acc === CU.acc && e.g < CU.ao);
      const cb = date => r2(pre.filter(e => e.g <= date).reduce((s2, e) => s2 + e.rev - e.exp, 0) - (date >= CU.d ? CU.amount : 0));
      const cO = cb(prevDay(from)), cC = cb(to), atDep = r2(pre.reduce((s2, e) => s2 + e.rev - e.exp, 0));
      custody = Object.assign({}, CU, { pre, open: cO, close: cC, balAtDeposit: atDep, inRange: CU.d >= from && CU.d <= to, ok: Math.abs(atDep - CU.amount) < 0.005 });
      if (Math.abs(cO) > 0.004 || Math.abs(cC) > 0.004 || custody.inRange) {
        st = Object.assign({}, st, { accounts: [{ name: CU.name, opening: cO, closing: cC, custody: true }].concat(st.accounts.map(a => a.name === CU.acc ? Object.assign({}, a, { opening: r2(a.opening - cO), closing: r2(a.closing - cC) }) : a)) });
      }
    }
    // تحويلات داخلية: قيد صادر وقيد وارد بالمبلغ نفسه وفي اليوم نفسه بين حسابين، وأحدهما يدل على تحويل أو مشروع
    const kind = {};
    const ZL = f.zakatLoan && Number(f.zakatLoan.amount) ? f.zakatLoan : null;
    const PF = (typeof investData === "object" && investData && investData.portfolios) || [];
    E2.forEach(e => {
      const t = e.t, ty = normAr(t.type || ""), d = normAr(t.desc || "");
      if (t.invest || (/محفظه/.test(d) && /تحويل|استثمار|سحب|ارباح/.test(ty + " " + d))) { kind[e.i] = e.exp ? "invDep" : "invWd"; return; }
      if (ZL && e.rev && !e.exp && /زكا/.test(normAr(e.acc)) && Math.abs(e.rev - ZL.amount) < 0.005 && (d.includes(normAr(ZL.fixMatch)) || d.includes(normAr("قيد تسوية لتعويض حساب المساهمات")))) { kind[e.i] = "bookFix"; return; }
      if (ZL && e.exp && !e.rev && /زكا/.test(normAr(e.acc)) && e.g === ZL.payDate && Math.abs(e.exp - ZL.amount) < 0.005 && (d.includes(normAr(ZL.payMatch)) || d.includes(normAr("تعويض حساب المساهمات والدعم عن زكاة")))) { e.viaLoan = true; }
      if (e.rev && !e.exp && /المتبقي من السلف/.test(d)) { kind[e.i] = "loanIn"; e.loanRem = true; return; }
      if (/سلفه/.test(ty) && e.rev) {
        const lg = (f.loanGifts || []).find(x => normAr(t.desc || "").includes(normAr(x.match)) && Math.abs(Number(x.amount) - e.rev) < 0.005);
        // سلفة تنازل عنها صاحبها قبل الترخيص وفتح الحسابات: تبرع منذ استلامها، ولا تُعرض ضمن السلف
        if (lg) { e.gift = true; return; }
        kind[e.i] = "loanIn"; return;
      }
      if (e.exp && /سلف/.test(d) && /سداد/.test(ty + " " + d) && !/رسوم|عموله/.test(ty + " " + d.split("سداد")[0])) { kind[e.i] = "loanOut"; return; }
    });
    const hint = e => /تحويل|نقل|مشروع/.test(normAr((e.t.type || "") + " " + (e.t.desc || "")));
    const used = new Set(), pairOf = {};
    E2.forEach(a => {
      if (kind[a.i] || used.has(a.i) || !a.exp || a.rev) return;
      // يُفضَّل القيد المقابل الذي يدل نوعه على تحويل وفي اليوم نفسه، حتى لا يُقترن التحويل بمساهمة عادية بالمبلغ نفسه
      const cands = E2.filter(x => !kind[x.i] && !used.has(x.i) && x.i !== a.i && x.rev && !x.exp && x.acc !== a.acc && Math.abs(x.rev - a.exp) < 0.005 && Math.abs(dayDiff(x.g, a.g)) <= 1 && (hint(a) || hint(x)));
      cands.sort((x, y) => ((hint(x) ? 0 : 2) + Math.abs(dayDiff(x.g, a.g))) - ((hint(y) ? 0 : 2) + Math.abs(dayDiff(y.g, a.g))));
      const b = cands[0];
      if (b) { kind[a.i] = "xferOut"; kind[b.i] = "xferIn"; used.add(a.i); used.add(b.i); pairOf[a.i] = b.i; pairOf[b.i] = a.i; }
    });
    const inR = e => e.g >= from && e.g <= to;
    // مدفوعات المشاريع المرسملة (أعمال تحت التنفيذ) من سجل المشاريع
    const PROJ = (window.hubProjects ? window.hubProjects() : []).filter(p => p.capitalize !== false && p.account);
    const projOf = {};
    E2.forEach(e => { if (kind[e.i] || !e.exp || e.rev) return; const p = PROJ.find(q => q.account === e.acc); if (p && !/رسوم تحويل|عموله/.test(normAr((e.t.type || "") + " " + (e.t.desc || "")))) { kind[e.i] = "capex"; projOf[e.i] = p; } });
    const yrs = (a, b) => Math.max(0, (Date.parse(b) - Date.parse(a)) / (365.25 * 86400000));
    const projAt = (p, date) => { const cost = r2(E2.filter(e => projOf[e.i] === p && e.g <= date).reduce((s2, e) => s2 + e.exp, 0)); const dep = p.completed && date >= p.completed ? r2(Math.min(cost, cost * (Number(p.depRate) || 0) / 100 * yrs(p.completed, date))) : 0; return { cost, dep, net: r2(cost - dep) }; };
    const projs = PROJ.map(p => { const o0 = projAt(p, prevDay(from)), o1 = projAt(p, to); return { p, name: p.name, cls: clsOf(p.account), open: o0, close: o1, capex: r2(E2.filter(e => projOf[e.i] === p && inR(e)).reduce((s2, e) => s2 + e.exp, 0)), depP: r2(o1.dep - o0.dep), done: !!(p.completed && p.completed <= to) }; }).filter(x => x.open.cost || x.close.cost || x.capex);
    // السلف: الرصيد المتراكم؛ إن سُدد أكثر مما سُجل استلامه فالفرق سلف قائمة قبل بداية السجلات
    // سداد سلفة يزيد على مبلغها المستلم بفرق صغير (رسوم التحويل البنكية): يُفصل الفرق مصروفاً بنكياً
    E2.forEach(e => { if (kind[e.i] !== "loanOut") return; const x = E2.find(y => kind[y.i] === "loanIn" && e.exp - y.rev > 0.004 && e.exp - y.rev < 5 && y.g <= e.g); if (x) { e.lp = x.rev; e.fee = r2(e.exp - x.rev); } });
    const la = e => (e.lp != null ? e.lp : e.exp);
    // سلفة غير نقدية: صرفها المُقرض مباشرة لمستحقي الزكاة أثناء إيقاف الحسابات، وسُددت مع باقي السلف
    const ZLs = ZL && E2.some(e => e.viaLoan) ? { g: ZL.loanDate, amount: Number(ZL.amount) } : null;
    let run = 0, minRun = 0, zlDone = false;
    // السلف المتنازل عنها: تبقى التزاماً حتى تاريخ التنازل (عند فتح الحسابات بعد الترخيص) ثم تُثبت تبرعاً غير نقدي
    const FG = [];
    const evs = E2.map(e => ({ g: e.g, d: kind[e.i] === "loanIn" ? e.rev : kind[e.i] === "loanOut" ? -la(e) : 0 })).concat(FG.map(x => ({ g: x.g, d: -x.amount, late: 1 }))).concat(ZLs ? [{ g: ZLs.g, d: ZLs.amount, early: 1 }] : []);
    evs.sort((a, b) => a.g < b.g ? -1 : a.g > b.g ? 1 : (a.early ? -1 : b.early ? 1 : a.late ? 1 : b.late ? -1 : 0));
    evs.forEach(x => { run += x.d; minRun = Math.min(minRun, run); }); void zlDone;
    const preLoans = r2(-minRun);
    const loanBal = date => r2(preLoans + (ZLs && ZLs.g <= date ? ZLs.amount : 0) - FG.filter(x => x.g <= date).reduce((s, x) => s + x.amount, 0) + E2.filter(e => e.g <= date).reduce((s, e) => s + (kind[e.i] === "loanIn" ? e.rev : kind[e.i] === "loanOut" ? -la(e) : 0), 0));
    const loansOpen = loanBal(prevDay(from)), loansClose = loanBal(to);
    const loanMoves = E2.filter(e => inR(e) && (kind[e.i] === "loanIn" || kind[e.i] === "loanOut"));
    // الاستثمارات بالقيمة الدفترية/العادلة كما في كشوف المحافظ
    const pfOf = e => (e.t.invest && PF.find(p => p.id === e.t.invest)) || PF.find(p => normAr(e.t.desc || "").includes(normAr(p.name || "~~"))) || PF.find(p => p.source === e.acc) || null;
    const invs = PF.map(p => {
      const open = portfolioBookAt(p.id, prevDay(from)) || 0, close = portfolioBookAt(p.id, to) || 0;
      const dep = r2(E2.filter(e => inR(e) && kind[e.i] === "invDep" && pfOf(e) === p).reduce((s, e) => s + e.exp, 0));
      const wd = r2(E2.filter(e => inR(e) && kind[e.i] === "invWd" && pfOf(e) === p).reduce((s, e) => s + e.rev, 0));
      return { p, name: p.name, cls: clsOf(p.source), iban: p.iban || "", open: r2(open), close: r2(close), dep, wd, gain: r2(close - open - dep + wd), valDate: ((p.moves || []).filter(m => m.kind === "value" && m.date <= to).map(m => m.date).sort().pop()) || "" };
    }).filter(x => x.open || x.close || x.dep || x.wd);
    // قيود الاستثمار التي لا تقابلها محفظة تُعامل كاستثمار بالتكلفة
    const orphan = E2.filter(e => (kind[e.i] === "invDep" || kind[e.i] === "invWd") && !pfOf(e));
    if (orphan.length) {
      const bal = date => r2(orphan.filter(e => e.g <= date).reduce((s, e) => s + e.exp - e.rev, 0));
      invs.push({ name: "استثمارات أخرى (بالتكلفة)", cls: clsOf(orphan[0].acc), iban: "", open: bal(prevDay(from)), close: bal(to), dep: r2(orphan.filter(e => inR(e)).reduce((s, e) => s + e.exp, 0)), wd: r2(orphan.filter(e => inR(e)).reduce((s, e) => s + e.rev, 0)), gain: 0, valDate: "" });
    }
    // الإيرادات والمصروفات حسب فئة صافي الأصول
    const classes = ["U"].concat(Object.keys(RST));
    const blank = () => { const o2 = {}; classes.forEach(c => { o2[c] = 0; }); return o2; };
    const rev = {}, exp = {}, xfer = blank(), adj = blank(), gains = blank();
    const expFn = {};
    const add = (store, line, c, v) => { (store[line] = store[line] || blank()); store[line][c] = r2((store[line][c] || 0) + v); };
    const revLine = (e) => { if (e.gift) return "الدعم والتبرعات"; const a = e.acc, ty = normAr(e.t.type || ""); if (/زكا/.test(normAr(a))) return "الزكاة المحصّلة"; if (/صدق/.test(normAr(a))) return "الصدقات المحصّلة"; let c = revCatOf(e.t); if (c === CAT_TRANSFER) c = "إيرادات أخرى"; if (c === CAT_PROJECT) c = "تبرعات مخصصة لمشروع مجلس الأسرة"; if (c === "أخرى") c = "إيرادات أخرى"; if (c === "السلف المستلمة") c = "إيرادات أخرى"; return c; };
    const expLine = (e) => {
      const a = normAr(e.acc), d = normAr((e.t.type || "") + " " + (e.t.desc || ""));
      if (/رسوم تحويل|عموله|رسوم بنكيه/.test(d) || /^رسوم تحويل/.test(normAr(e.t.desc || ""))) return ["رسوم ومصروفات بنكية", "ga"];
      // ربط خدمة الدفع الإلكتروني بتطبيق الأسرة: تكلفة تقنية للتطبيق لا مصروف إداري
      if (/بوابات الدفع الالكتروني|بوابه الدفع الالكتروني|ربط خدمه الدفع/.test(normAr(e.t.desc || ""))) return ["الهوية والطباعة والتقنية", "prog"];
      if (/زكا/.test(a)) return ["صرف الزكاة لمستحقيها", "prog"];
      if (/صدق/.test(a)) return ["صرف الصدقات والمساعدات", "prog"];
      let c = catOf(e.t); if (c === CAT_TRANSFER) c = "مصروفات أخرى"; if (c === "أخرى") c = "مصروفات أخرى"; if (c === "سداد سلف") c = "مصروفات أخرى";
      return [c, /رسوم ومصروفات اداريه|مجلس الاسره \(تشغيل|تشغيل وصيانه/.test(normAr(c)) ? "ga" : "prog"];
    };
    // تبرعات مخصصة لغرض حساب مقيد (مثل مشروع مجلس الأسرة) استُلمت أولاً في حساب غير مقيد ثم حُوّلت لحسابها:
    // تُثبت إيراداً مقيداً عند استلامها، ولا يُعد تحويلها لاحقاً تحويلاً بين فئات صافي الأصول
    const words = c => normAr(c).split(/\s+/).filter(w => w.length > 2);
    const earMark = {};
    // (أ) تبرع يذكر بيانه اسم الحساب المقيد (للحسابات المخصصة متعددة الكلمات مثل «مشروع مجلس الأسرة»)
    E2.forEach(e => { if (kind[e.i] || !e.rev || clsOf(e.acc) !== "U") return; const d = normAr(e.t.desc || ""); const c = e.t.earmark || Object.keys(RST).find(c2 => { const w = words(c2); return w.length >= 2 && w.every(x => d.includes(x)); }); if (c && RST[c] != null) earMark[e.i] = c; });
    // (ب) تبرع حُوّل مبلغه كاملاً من حساب غير مقيد إلى حساب مقيد مخصص
    E2.forEach(a2 => {
      if (kind[a2.i] !== "xferOut" || clsOf(a2.acc) !== "U" || pairOf[a2.i] == null) return;
      const tc = clsOf(E2[pairOf[a2.i]].acc); if (tc === "U" || words(tc).length < 2) return;
      const cand = E2.filter(e => !kind[e.i] && earMark[e.i] == null && e.rev && !e.exp && clsOf(e.acc) === "U" && e.g <= a2.g && Math.abs(e.rev - a2.exp) < 0.005).pop();
      if (cand) earMark[cand.i] = tc;
    });
    const earInfo = {}, heldEv = [], earList = [], held = {};
    E2.forEach(e => {
      const c = earMark[e.i];
      if (c) { earInfo[e.i] = { c }; held[c] = (held[c] || 0) + e.rev; heldEv.push({ g: e.g, c, d: e.rev }); earList.push({ g: e.g, c, amount: e.rev, desc: e.t.desc || "", acc: e.acc }); return; }
      if (kind[e.i] === "xferOut" && clsOf(e.acc) === "U" && pairOf[e.i] != null) {
        const b2 = E2[pairOf[e.i]], tc = clsOf(b2.acc);
        if (tc !== "U" && (held[tc] || 0) > 0.004) { const use = Math.min(held[tc], e.exp); held[tc] -= use; earInfo[e.i] = { c: tc, use }; earInfo[b2.i] = { c: tc, use }; heldEv.push({ g: e.g, c: tc, d: -use }); const L = earList.filter(x => x.c === tc).pop(); if (L) L.xferDate = e.g; }
      }
    });
    const heldBal = date => { const o2 = {}; heldEv.forEach(h => { if (h.g <= date) o2[h.c] = (o2[h.c] || 0) + h.d; }); return o2; };
    const corrMap = {}, corrList = [];
    (f.corrections || []).forEach(cr => {
      const a3 = E2.find(e => kind[e.i] === "xferOut" && corrMap[e.i] == null && e.acc === cr.from && pairOf[e.i] != null && E2[pairOf[e.i]].acc === cr.to && Math.abs(e.exp - Number(cr.amount)) < 0.005);
      if (a3) { corrMap[a3.i] = cr; corrMap[pairOf[a3.i]] = cr; corrList.push(Object.assign({ g: a3.g }, cr)); }
    });
    let opRec = 0, opPay = 0, nonCashExp = 0; const opRecLines = {}, opPayLines = {};
    FG.forEach(x => { if (x.g >= from && x.g <= to) add(rev, "الدعم والتبرعات", "U", x.amount); });
    const pendCorr = [];
    E2.forEach(e => {
      if (!inR(e)) return;
      const k = kind[e.i], c = clsOf(e.acc);
      if ((k === "xferOut" || k === "xferIn") && corrMap[e.i]) { if (k === "xferOut") pendCorr.push(corrMap[e.i]); return; }
      if (k === "xferOut") { xfer[c] = r2(xfer[c] - e.exp + ((earInfo[e.i] || {}).use || 0)); return; }
      if (k === "xferIn") { xfer[c] = r2(xfer[c] + e.rev - ((earInfo[e.i] || {}).use || 0)); return; }
      if (k === "loanOut" && e.fee) { add(exp, "رسوم ومصروفات بنكية", c, e.fee); expFn["رسوم ومصروفات بنكية"] = "ga"; opPay += e.fee; opPayLines["رسوم ومصروفات بنكية"] = r2((opPayLines["رسوم ومصروفات بنكية"] || 0) + e.fee); return; }
      if (k) return;
      if (e.rev && earInfo[e.i]) { const tc = earInfo[e.i].c, l = "تبرعات مخصصة — " + tc; add(rev, l, tc, e.rev); opRec += e.rev; opRecLines[l] = r2((opRecLines[l] || 0) + e.rev); return; }
      if (e.rev && !e.exp && (/فائض/.test(normAr(e.t.type || "")) || /الفائض من مصاريف|المسترد من مصاريف/.test(normAr(e.t.desc || "")))) {
        // فائض مُعاد من مبلغ صُرف لنشاط: يُخصم من مصروف ذلك النشاط ولا يُعد إيراداً
        const l = /ملتقي|فعالي|حفل|يوم|مناسب/.test(normAr(e.t.desc || "")) ? "المناسبات والفعاليات" : "مصروفات أخرى";
        add(exp, l, c, -e.rev); if (!expFn[l]) expFn[l] = "prog"; opPay -= e.rev; opPayLines[l] = r2((opPayLines[l] || 0) - e.rev); return;
      }
      if (e.rev) { const l = revLine(e); add(rev, l, c, e.rev); opRec += e.rev; opRecLines[l] = r2((opRecLines[l] || 0) + e.rev); }
      if (e.exp && !e.rev && /^(اعاده|ارجاع|استرداد) (رسوم|مبلغ)/.test(normAr(e.t.desc || "").trim())) {
        // رسوم أُعيدت لأصحابها: تُخصم من إيراد الرسوم ولا تُعد مصروفاً
        const l = "رسوم الفعاليات والاشتراكات"; add(rev, l, c, -e.exp); opRec -= e.exp; opRecLines[l] = r2((opRecLines[l] || 0) - e.exp); return;
      }
      if (e.exp && e.t.loanDirect) { const [l, fn] = expLine(e); add(exp, l, c, e.exp); expFn[l] = fn; nonCashExp = r2(nonCashExp + e.exp); return; }
      if (e.exp && e.viaLoan) { const [l, fn] = expLine(e); add(exp, l, c, e.exp); expFn[l] = fn; return; }
      if (e.exp) { const [l, fn] = expLine(e); add(exp, l, c, e.exp); expFn[l] = fn; opPay += e.exp; opPayLines[l] = r2((opPayLines[l] || 0) + e.exp); }
    });
    // تصحيح الأخطاء: يُعاد تصنيف الإيراد أو المصروف إلى فئته الصحيحة بدلاً من إظهار تحويل بين الفئات
    pendCorr.forEach(cr => {
      const X = clsOf(cr.from), Y = clsOf(cr.to), A2 = Number(cr.amount);
      if (cr.kind === "rev") {
        const lx = revLine({ acc: cr.from, t: { type: "", desc: "" } }), ly = Y === "U" ? "المساهمات السنوية" : revLine({ acc: cr.to, t: { type: "", desc: "" } });
        add(rev, lx, X, -A2); add(rev, ly, Y, A2);
        opRecLines[lx] = r2((opRecLines[lx] || 0) - A2); opRecLines[ly] = r2((opRecLines[ly] || 0) + A2);
      } else {
        const lines = Object.keys(exp).filter(l => (exp[l][Y] || 0) >= A2 - 0.005);
        const ly = lines.find(l => /مساعدات|محتاج/.test(l)) || lines.sort((p, q) => (exp[q][Y] || 0) - (exp[p][Y] || 0))[0] || "مصروفات أخرى";
        const [lx] = expLine({ acc: cr.from, t: { type: "", desc: "" } });
        add(exp, ly, Y, -A2); add(exp, lx, X, A2); expFn[lx] = expFn[lx] || "prog"; expFn[ly] = expFn[ly] || "prog";
        opPayLines[ly] = r2((opPayLines[ly] || 0) - A2); opPayLines[lx] = r2((opPayLines[lx] || 0) + A2);
        cr.__line = ly;
      }
    });
    projs.forEach(x => { if (x.depP > 0.004) { const l = "استهلاك " + x.name; add(exp, l, x.cls, x.depP); expFn[l] = "ga"; } });
    invs.forEach(x => { gains[x.cls] = r2((gains[x.cls] || 0) + x.gain); });
    // زكاة صُرفت مقدماً بتمويل غير مقيد: رصيد مستحق من فئة الزكاة للفئة غير المقيدة حتى تسويته بنكياً
    const ZA = null;
    const zaBal = d => (ZA && d < ZA.settled ? Number(ZA.amount) : 0);
    const zaSettle = !!(ZA && ZA.settled >= from && ZA.settled <= to);
    (st.adjInRange || []).forEach(a => {
      if (ZLs && a.g === ZL.bookDate && ((a.acc === ZL.settleFrom && Math.abs(a.amount + ZLs.amount) < 0.005) || (a.acc === ZL.settleTo && Math.abs(a.amount - ZLs.amount) < 0.005))) return;
      if (ZA && a.g === ZA.settled && ((a.acc === ZA.acc && Math.abs(a.amount + Number(ZA.amount)) < 0.005) || (a.acc === ZA.to && Math.abs(a.amount - Number(ZA.amount)) < 0.005))) return;
      const c = clsOf(a.acc); adj[c] = r2((adj[c] || 0) + a.amount);
    });
    // صافي الأصول في بداية الفترة ونهايتها لكل فئة
    const cashOpen = blank(), cashClose = blank(), invOpen = blank(), invClose = blank();
    st.accounts.forEach(a => { const c = clsOf(a.name); cashOpen[c] = r2(cashOpen[c] + a.opening); cashClose[c] = r2(cashClose[c] + a.closing); });
    invs.forEach(x => { invOpen[x.cls] = r2(invOpen[x.cls] + x.open); invClose[x.cls] = r2(invClose[x.cls] + x.close); });
    { const hO = heldBal(prevDay(from)), hC = heldBal(to); Object.keys(hO).forEach(c => { cashOpen.U = r2(cashOpen.U - hO[c]); cashOpen[c] = r2(cashOpen[c] + hO[c]); }); Object.keys(hC).forEach(c => { cashClose.U = r2(cashClose.U - hC[c]); cashClose[c] = r2(cashClose[c] + hC[c]); }); }
    projs.forEach(x => { invOpen[x.cls] = r2(invOpen[x.cls] + x.open.net); invClose[x.cls] = r2(invClose[x.cls] + x.close.net); });
    const naOpen = blank(), naClose = blank(), change = blank(), diff = blank();
    classes.forEach(c => {
      const zf = d => (!ZA ? 0 : c === clsOf(ZA.to) ? zaBal(d) : c === clsOf(ZA.acc) ? -zaBal(d) : 0);
      naOpen[c] = r2(cashOpen[c] + invOpen[c] - (c === "U" ? loansOpen : 0) + zf(prevDay(from)));
      naClose[c] = r2(cashClose[c] + invClose[c] - (c === "U" ? loansClose : 0) + zf(to));
      const rv = Object.values(rev).reduce((s, x) => s + (x[c] || 0), 0), ex = Object.values(exp).reduce((s, x) => s + (x[c] || 0), 0);
      change[c] = r2(rv - ex + gains[c] + adj[c] + xfer[c]);
      diff[c] = r2(naClose[c] - naOpen[c] - change[c]);
    });
    const sumC = o2 => r2(classes.reduce((s, c) => s + (o2[c] || 0), 0));
    const flows = {
      opRec: r2(opRec), opPay: r2(opPay), opRecLines, opPayLines,
      adj: r2(st.tot.adjust),
      invDep: r2(E2.filter(e => inR(e) && kind[e.i] === "invDep").reduce((s, e) => s + e.exp, 0)),
      invWd: r2(E2.filter(e => inR(e) && kind[e.i] === "invWd").reduce((s, e) => s + e.rev, 0)),
      loanIn: r2(loanMoves.filter(e => kind[e.i] === "loanIn" && !e.t.loanDirect).reduce((s, e) => s + e.rev, 0)),
      loanOut: r2(loanMoves.filter(e => kind[e.i] === "loanOut").reduce((s, e) => s + la(e), 0)),
      capex: r2(projs.reduce((s2, x) => s2 + x.capex, 0)),
      xferGross: r2(E2.filter(e => inR(e) && kind[e.i] === "xferIn").reduce((s, e) => s + e.rev, 0))
    };
    const xferList = (custody && custody.inRange ? [{ g: custody.d, from: custody.name, to: custody.acc, amount: custody.amount, desc: "إيداع المتبقي من العهدة النقدية في الحساب البنكي بعد فتحه" }] : []).concat(E2.filter(e => inR(e) && kind[e.i] === "xferOut").map(a => ({ g: a.g, from: a.acc, amount: a.exp, to: (E2.find(b => kind[b.i] === "xferIn" && Math.abs(b.rev - a.exp) < 0.005 && Math.abs(dayDiff(b.g, a.g)) <= 1 && b.acc !== a.acc) || {}).acc || "", desc: cleanDesc(a.t.desc) })));
    return { nonCashExp: r2(nonCashExp), cleanDesc, custody, ZL, ZLs, FG, gifts: E2.filter(e => e.gift), ZA, zaBal, zaSettle, projs, corrList, earList, f, RST, classes, clsOf, st, range, from, to, invs, preLoans, loansOpen, loansClose, loanMoves, rev, exp, expFn, gains, adj, xfer, xferList, cashOpen, cashClose, invOpen, invClose, naOpen, naClose, change, diff, sumC, flows, kind, E2 };
  }
  window.npoCompute = npoCompute;

  // ---------- بناء التقرير ----------
  const CSS_EXTRA = `
    .fr .fr-lic { width:auto; margin:12px auto 0; font-size:0.85rem; } .fr .fr-lic td { padding:5px 10px; } .fr .fr-lic td:first-child { background:#F2F7F2; font-weight:700; width:44%; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    .fr .fr-to { margin-top:12px; font-weight:800; color:#1E3821; }
    .fr .fr-idx td { padding:7px 10px; } .fr .fr-p { font-size:0.88rem; line-height:2; text-align:justify; margin:0 0 8px; }
    .fr .fr-box { border:1.5px dashed #8AA38D; border-radius:10px; padding:18px; min-height:420px; color:#4A554B; font-size:0.9rem; line-height:2; }
    .fr .fr-nt h4 { color:#1E3821; font-size:0.95rem; margin:14px 0 6px; } .fr .fr-nt h4 span { background:#2F5233; color:#F7E9B8; border-radius:5px; padding:1px 8px; margin-left:6px; font-size:0.78rem; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    .fr td.nt { text-align:center; color:#4A554B; font-size:0.78rem; white-space:nowrap; }
    .fr tr.sub td { background:#FAFCFA; font-weight:700; }
    .fr .fr-warn { border:1.5px solid #B42318; background:#FEF2F2; color:#B42318; border-radius:8px; padding:8px 12px; font-size:0.82rem; margin:8px 0; }
  `;
  function buildNpoHtml(o) {
    const R = npoCompute(o), f = R.f, st = R.st, L = st.L, cls = R.classes;
    const MG = o.ofKind === "npo_mgmt";
    const PB = !!(f.accountsOpened && R.from < f.accountsOpened && Math.abs(st.tot.opening) > 0.004);
    const hijriOrGreg = d => { const m = /^(\d{4})-(\d{2})/.exec(d || ""); const mn = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]; return m ? `${mn[+m[2] - 1]} ${m[1]}م` : d; };
        const mgNames = { ch: o.ofApprover || f.chair || "", vc: o.ofVice || f.viceChair || "", tr: o.ofPreparer || f.treasurer || "" };
    const recAll = (() => { const b = (typeof bankRec === "object" && bankRec) || {}; const ac = st.accounts.filter(a => Math.abs(a.closing) > 0.004); return ac.length && ac.every(a => b[a.name] && b[a.name].date && Math.abs(Number(b[a.name].balance) - a.closing) < 0.5); })();
    const A = v => fmtAcc(v);
    const today = formatGregorianToday();
    const draftNote = o.isDraft ? `<div class="fr-draftnote">مسودة لأغراض المراجعة — غير مدققة ولا يُعتمد عليها قبل مراجعتها واعتمادها</div>` : "";
    const secHead = (no, title, sub) => `<div class="fr-head"><div><h3>${title}</h3><div class="fr-sub">${sub}</div></div><span class="fr-no">${no}</span></div>`;
    const periodTxt = `للفترة من ${dAr(R.from)} إلى ${dAr(R.to)}`;
    const asAt = `كما في ${dAr(R.to)}`, asOpen = `كما في ${dAr(prevDay(R.from))}`;
    const clsName = c => (c === "U" ? "غير مقيدة" : "مقيدة — " + c);
    const fam = c => (c === "U" ? "صافي الأصول غير المقيدة" : `صافي الأصول المقيدة (${E(c)})`);
    const rstKeys = cls.filter(c => c !== "U");
    const anyR = rstKeys.length > 0;
    const entity = f.legalName || o.ofEntity;
    const totAssetsC = r2(st.tot.closing + R.invs.reduce((s, x) => s + x.close, 0) + R.projs.reduce((s, x) => s + x.close.net, 0)), totAssetsO = r2(st.tot.opening + R.invs.reduce((s, x) => s + x.open, 0) + R.projs.reduce((s, x) => s + x.open.net, 0));
    const naTotC = R.sumC(R.naClose), naTotO = R.sumC(R.naOpen);
    let nNo = 0; const NT = {}; const nt = k => (NT[k] = NT[k] || ++nNo);
    ["org", "basis", "policy", "cash", "inv"].concat(R.projs.length ? ["proj"] : []).concat(["loans", "na", "rev", "exp", "zakat", "xfer"].concat(String(f.propertyNote || "").trim() ? ["prop"] : []).concat(["rp"]).concat(MG ? [] : ["compl"]).concat(["subs", "approve"])).forEach(nt);
    let html = `<style>${OFFICIAL_CSS}${CSS_EXTRA}</style><div class="fr">`;
    // الغلاف
    html += `<div class="fr-cover">
      <img src="${LOGO_SRC}" alt="الشعار">
      <h1>${E(entity)}</h1>
      <div style="color:#4A554B;font-size:0.95rem;">${E(f.orgType)} يخدم ${E(f.serves)} — ${E(f.office)}</div>
      <h2>${(MG || String(o.ofTitle || "").trim()) ? `${E(String(o.ofTitle || "").trim() || MG_TITLE)}<br><span style="font-size:0.8em;font-weight:500;">القوائم المالية والإيضاحات المتممة لها</span>` : "القوائم المالية والإيضاحات المتممة لها"}<br>${periodTxt}</h2>
      <table class="fr-lic"><tbody>
        <tr><td>نوع المنظمة</td><td>${E(f.orgType)}</td></tr>
        <tr><td>رقم الترخيص</td><td>${E(f.licenseNo)}</td></tr>
        <tr><td>الرقم الوطني الموحد</td><td>${E(f.unn)}</td></tr>
        <tr><td>تاريخ الترخيص</td><td>${dAr(f.licenseDate)}</td></tr>
        <tr><td>سريان الترخيص حتى</td><td>${dAr(f.licenseExpiry)}</td></tr>
        <tr><td>جهة الإشراف</td><td>${E(f.supervisor)}</td></tr>
        <tr><td>المقر</td><td>${E(f.office)}</td></tr>
        <tr><td>العملة</td><td>الريال السعودي</td></tr>
      </tbody></table>
      <div class="fr-to">مقدمة إلى: ${E(f.supervisor)}</div>
      <div><span class="fr-status ${o.isDraft ? "draft" : "final"}">${o.isDraft ? "مسودة للمراجعة — غير مدققة" : MG ? "نسخة نهائية معتمدة من إدارة الصندوق" : "نسخة نهائية معتمدة"}</span></div>
    </div>`;
    // الفهرس
    const idx = [].concat(MG ? [["إقرار إدارة الصندوق بالمسؤولية عن القوائم المالية واعتمادها", "—"]] : [["تقرير مراجع الحسابات المستقل", "—"], ["إقرار المجلس بالمسؤولية عن القوائم المالية", "—"]]).concat([ ["قائمة المركز المالي", "قائمة (1)"], ["قائمة الأنشطة", "قائمة (2)"], ["قائمة التغيرات في صافي الأصول", "قائمة (3)"], ["قائمة التدفقات النقدية", "قائمة (4)"], ["الإيضاحات المتممة للقوائم المالية", `(1) — (${nNo})`], ].concat(o.ofSupp ? [["الملاحق التفصيلية", "ملاحق"]] : []));
    html += `<div class="fr-section">${secHead("الفهرس", "فهرس المحتويات", "")}<table class="fr-idx"><tbody>${idx.map((x, i) => `<tr><td class="c" style="width:40px">${i + 1}</td><td>${x[0]}</td><td class="c">${x[1]}</td></tr>`).join("")}</tbody></table></div>`;
    // تقرير المراجع (يُدرج من المكتب)
    if (!MG) html += `<div class="fr-section fr-break">${secHead("المراجع", "تقرير مراجع الحسابات المستقل", `إلى السادة أعضاء ${E(f.governing)} — ${E(entity)}`)}
      <div class="fr-box">${o.ofAuditor ? `مكتب المراجعة: <b>${E(o.ofAuditor)}</b>${o.ofAuditorLicense ? ` — ترخيص رقم <b>${E(o.ofAuditorLicense)}</b>` : ""}<br>` : ""}
      تُدرج في هذه الصفحة نسخة تقرير المراجع المستقل الصادر من مكتب المحاسب القانوني المرخص، متضمناً رأيه في القوائم المالية ${periodTxt}، وفقاً لمعايير المراجعة المعتمدة في المملكة العربية السعودية.<br><br>
      التوقيع: ..................................... &nbsp;&nbsp; الختم: .......................... &nbsp;&nbsp; التاريخ: ....../....../..........</div></div>`;
    // إقرار المجلس
    html += `<div class="fr-section${MG ? " fr-break" : ""}">${secHead("إقرار", MG ? "إقرار إدارة الصندوق بالمسؤولية عن القوائم المالية واعتمادها" : "إقرار المجلس بالمسؤولية عن القوائم المالية", "")}
      <p class="fr-p">${MG ? `يقر رئيس مجلس الأمناء ونائبه وأمين الصندوق في «${E(entity)}» (رقم الترخيص ${E(f.licenseNo)}، الرقم الوطني الموحد ${E(f.unn)}) بأنهم مسؤولون عن` : `يقر ${E(f.governing)} لـ${E(entity)} (رقم الترخيص ${E(f.licenseNo)}، الرقم الوطني الموحد ${E(f.unn)}) بأنه مسؤول عن`} إعداد القوائم المالية المرفقة ${periodTxt} وعرضها بعدل وفقاً لمعيار المحاسبة للمنشآت غير الهادفة للربح المعتمد من الهيئة السعودية للمراجعين والمحاسبين، وعن نظام الرقابة الداخلية الذي ${MG ? "يرونه" : "يراه"} ضرورياً لإعداد قوائم مالية خالية من التحريف الجوهري، سواء بسبب غش أو خطأ.</p>
      <p class="fr-p">${MG ? "ويقرون" : "ويقر المجلس"} بأن جميع حسابات الصندوق مفتوحة باسمه لدى بنوك محلية، وأن جميع المقبوضات والمدفوعات ${periodTxt} قد سُجلت في سجلات الصندوق، وأن أموال الزكاة والصدقات والأموال المخصصة لأغراض محددة تُدار في حسابات مستقلة وتُصرف في أوجهها، وأنه لا توجد — حسب ${MG ? "علمهم" : "علمه"} — التزامات أو ارتباطات أو أحداث لاحقة جوهرية غير مفصح عنها في هذه القوائم.</p>${MG ? `<p class="fr-p">أعدّ أمين الصندوق هذه القوائم من سجلات الصندوق ومستنداته${recAll ? "، وطوبقت أرصدة النقد في نهاية الفترة مع كشوف الحسابات البنكية" : ""}، وراجعها رئيس مجلس الأمناء ونائبه واعتمدوها ثلاثتهم بتوقيعاتهم أدناه. ولم تخضع هذه القوائم لمراجعة أو فحص من مراجع حسابات خارجي، ويتحمل الموقعون المسؤولية عن صحة ما ورد فيها، وتبقى سجلات الصندوق ومستنداته متاحة لجهة الإشراف للاطلاع والتحقق عند الطلب.</p>` : ""}${draftNote}</div>`;

    // (1) المركز المالي
    const cashRows = st.accounts.filter(a => Math.abs(a.closing) > 0.004 || Math.abs(a.opening) > 0.004).map(a => `<tr><td style="padding-right:22px">${E(a.name)}</td><td class="nt"></td><td class="n">${A(a.closing)}</td><td class="n">${A(a.opening)}</td></tr>`).join("");
    const invRows = R.invs.map(x => `<tr><td style="padding-right:22px">${E(x.name)}</td><td class="nt"></td><td class="n">${A(x.close)}</td><td class="n">${A(x.open)}</td></tr>`).join("");
    html += `<div class="fr-section fr-break">${secHead("قائمة (1)", "قائمة المركز المالي", `${asAt} — بالريال السعودي`)}
      <table><thead><tr><th>البيان</th><th>إيضاح</th><th>${E(fmtDateAr(R.to))}م</th><th>${E(fmtDateAr(prevDay(R.from)))}م</th></tr></thead><tbody>
      <tr class="sec"><td colspan="4">الأصول</td></tr>
      <tr class="sub"><td>${PB ? "النقد وما في حكمه" : "النقد لدى البنوك"}</td><td class="nt">${nt("cash")}</td><td class="n">${A(st.tot.closing)}</td><td class="n">${A(st.tot.opening)}</td></tr>${cashRows}
      ${R.invs.length ? `<tr class="sub"><td>الاستثمارات (محافظ استثمارية)</td><td class="nt">${nt("inv")}</td><td class="n">${A(R.invs.reduce((s, x) => s + x.close, 0))}</td><td class="n">${A(R.invs.reduce((s, x) => s + x.open, 0))}</td></tr>${invRows}` : ""}
      ${R.projs.map(x => `<tr class="sub"><td>${x.done ? "مباني وتجهيزات" : "مشروعات تحت التنفيذ"} — ${E(x.name)}${x.close.dep ? " (بالصافي بعد الاستهلاك)" : ""}</td><td class="nt">${nt("proj")}</td><td class="n">${A(x.close.net)}</td><td class="n">${A(x.open.net)}</td></tr>`).join("")}
      <tr class="tot"><td>إجمالي الأصول</td><td></td><td class="n">${A(totAssetsC)}</td><td class="n">${A(totAssetsO)}</td></tr>
      <tr class="sec"><td colspan="4">الالتزامات</td></tr>
      <tr><td>سلف مستلمة من أطراف ذات علاقة (أفراد الأسرة) — بدون عوائد</td><td class="nt">${nt("loans")}</td><td class="n">${A(R.loansClose)}</td><td class="n">${A(R.loansOpen)}</td></tr>
      <tr class="tot"><td>إجمالي الالتزامات</td><td></td><td class="n">${A(R.loansClose)}</td><td class="n">${A(R.loansOpen)}</td></tr>
      <tr class="sec"><td colspan="4">صافي الأصول</td></tr>
      ${cls.map(c => `<tr><td>صافي الأصول ${clsName(c)}</td><td class="nt">${nt("na")}</td><td class="n">${A(R.naClose[c])}</td><td class="n">${A(R.naOpen[c])}</td></tr>`).join("")}
      <tr class="tot"><td>إجمالي صافي الأصول</td><td></td><td class="n">${A(naTotC)}</td><td class="n">${A(naTotO)}</td></tr>
      <tr class="tot"><td>إجمالي الالتزامات وصافي الأصول</td><td></td><td class="n">${A(R.loansClose + naTotC)}</td><td class="n">${A(R.loansOpen + naTotO)}</td></tr>
      </tbody></table><div class="fr-sub">تُعد الإيضاحات المرفقة من (1) إلى (${nNo}) جزءاً لا يتجزأ من هذه القوائم المالية.</div>${draftNote}</div>`;

    // (2) الأنشطة
    const head = `<thead><tr><th>البيان</th><th>إيضاح</th><th>غير مقيدة</th>${anyR ? "<th>مقيدة</th>" : ""}<th>الإجمالي</th></tr></thead>`;
    const rU = x => x.U || 0, rR = x => rstKeys.reduce((s, c) => s + (x[c] || 0), 0), rT = x => rU(x) + rR(x);
    const row = (label, x, noteK, strong) => `<tr${strong ? ' class="tot"' : ""}><td>${label}</td><td class="nt">${noteK ? nt(noteK) : ""}</td><td class="n">${A(rU(x))}</td>${anyR ? `<td class="n">${A(rR(x))}</td>` : ""}<td class="n">${A(rT(x))}</td></tr>`;
    const sumLines = store => { const o2 = {}; cls.forEach(c => { o2[c] = Object.values(store).reduce((s, x) => s + (x[c] || 0), 0); }); return o2; };
    const revTot = sumLines(R.rev), expTot = sumLines(R.exp);
    const revAll = {}; cls.forEach(c => { revAll[c] = (revTot[c] || 0) + (R.gains[c] || 0) + (R.adj[c] || 0); });
    const progLines = Object.keys(R.exp).filter(l => R.expFn[l] !== "ga"), gaLines = Object.keys(R.exp).filter(l => R.expFn[l] === "ga");
    const sub = (lines) => { const o2 = {}; cls.forEach(c => { o2[c] = lines.reduce((s, l) => s + (R.exp[l][c] || 0), 0); }); return o2; };
    const chg = R.change;
    html += `<div class="fr-section fr-break">${secHead("قائمة (2)", "قائمة الأنشطة", `${periodTxt} — بالريال السعودي`)}
      <table>${head}<tbody>
      <tr class="sec"><td colspan="${anyR ? 5 : 4}">الإيرادات والمكاسب</td></tr>
      ${Object.keys(R.rev).sort((a, b) => rT(R.rev[b]) - rT(R.rev[a])).map(l => row(E(l), R.rev[l], "rev")).join("")}
      ${R.invs.length ? row("أرباح ومكاسب الاستثمار (محققة وغير محققة)", R.gains, "inv") : ""}
      ${Object.values(R.adj).some(v => Math.abs(v) > 0.004) ? row("تسويات أرصدة بين السنوات المالية", R.adj, "cash") : ""}
      ${row("إجمالي الإيرادات والمكاسب", revAll, null, true)}
      <tr class="sec"><td colspan="${anyR ? 5 : 4}">المصروفات</td></tr>
      ${progLines.length ? `<tr class="sub"><td colspan="${anyR ? 5 : 4}">مصروفات البرامج والأنشطة</td></tr>${progLines.map(l => row(E(l), R.exp[l], "exp")).join("")}` : ""}
      ${gaLines.length ? `<tr class="sub"><td colspan="${anyR ? 5 : 4}">المصروفات العمومية والإدارية</td></tr>${gaLines.map(l => row(E(l), R.exp[l], "exp")).join("")}` : ""}
      ${row("إجمالي المصروفات", expTot, null, true)}
      ${row("التغير في صافي الأصول قبل التحويلات", (() => { const o2 = {}; cls.forEach(c => { o2[c] = revAll[c] - expTot[c]; }); return o2; })(), null)}
      ${anyR && cls.some(c => Math.abs(R.xfer[c] || 0) > 0.004) ? row("تحويلات بين فئات صافي الأصول", R.xfer, "xfer") : ""}
      ${row("التغير في صافي الأصول", chg, null, true)}
      </tbody></table>${draftNote}</div>`;

    // (3) التغيرات في صافي الأصول
    html += `<div class="fr-section">${secHead("قائمة (3)", "قائمة التغيرات في صافي الأصول", `${periodTxt} — بالريال السعودي`)}
      <table><thead><tr><th>البيان</th>${cls.map(c => `<th>${c === "U" ? "غير مقيدة" : E(c)}</th>`).join("")}<th>الإجمالي</th></tr></thead><tbody>
      <tr><td>صافي الأصول في بداية الفترة</td>${cls.map(c => `<td class="n">${A(R.naOpen[c])}</td>`).join("")}<td class="n">${A(naTotO)}</td></tr>
      <tr><td>التغير في صافي الأصول قبل التحويلات</td>${cls.map(c => `<td class="n">${A(chg[c] - (R.xfer[c] || 0))}</td>`).join("")}<td class="n">${A(R.sumC(chg) - R.sumC(R.xfer))}</td></tr>
      ${anyR && cls.some(c => Math.abs(R.xfer[c] || 0) > 0.004) ? `<tr><td>تحويلات بين فئات صافي الأصول</td>${cls.map(c => `<td class="n">${A(R.xfer[c])}</td>`).join("")}<td class="n">${A(R.sumC(R.xfer))}</td></tr>` : ""}
      ${cls.some(c => Math.abs(R.diff[c]) > 0.5) ? `<tr><td>فروقات غير مصنفة (تحتاج مراجعة)</td>${cls.map(c => `<td class="n">${A(R.diff[c])}</td>`).join("")}<td class="n">${A(R.sumC(R.diff))}</td></tr>` : ""}
      <tr class="tot"><td>صافي الأصول في نهاية الفترة</td>${cls.map(c => `<td class="n">${A(R.naClose[c])}</td>`).join("")}<td class="n">${A(naTotC)}</td></tr>
      </tbody></table>${cls.some(c => Math.abs(R.diff[c]) > 0.5) ? `<div class="fr-warn">⚠️ يوجد فرق بين التغير المحسوب من القيود والتغير في صافي الأصول؛ راجع تصنيف القيود قبل الاعتماد.</div>` : ""}${draftNote}</div>`;

    // (4) التدفقات النقدية — الطريقة المباشرة
    const F = R.flows;
    const opNet = r2(F.opRec - F.opPay + F.adj), invNet = r2(F.invWd - F.invDep - F.capex), finNet = r2(F.loanIn - F.loanOut), netCh = r2(opNet + invNet + finNet);
    const lines = obj => Object.keys(obj).sort((a, b) => obj[b] - obj[a]).map(l => `<tr><td style="padding-right:22px">${E(l)}</td><td class="n">${A(obj[l])}</td></tr>`).join("");
    const negLines = obj => Object.keys(obj).sort((a, b) => obj[b] - obj[a]).map(l => `<tr><td style="padding-right:22px">${E(l)}</td><td class="n">${A(-obj[l])}</td></tr>`).join("");
    html += `<div class="fr-section fr-break">${secHead("قائمة (4)", "قائمة التدفقات النقدية", `${periodTxt} — الطريقة المباشرة — بالريال السعودي`)}
      <table><thead><tr><th>البيان</th><th>المبلغ</th></tr></thead><tbody>
      <tr class="sec"><td colspan="2">التدفقات النقدية من الأنشطة التشغيلية</td></tr>
      <tr class="sub"><td>المقبوضات</td><td class="n">${A(F.opRec)}</td></tr>${lines(F.opRecLines)}
      <tr class="sub"><td>المدفوعات</td><td class="n">${A(-F.opPay)}</td></tr>${negLines(F.opPayLines)}
      ${Math.abs(F.adj) > 0.004 ? `<tr><td>تسويات أرصدة بين السنوات المالية</td><td class="n">${A(F.adj)}</td></tr>` : ""}
      <tr class="tot"><td>صافي النقد من الأنشطة التشغيلية</td><td class="n">${A(opNet)}</td></tr>
      <tr class="sec"><td colspan="2">التدفقات النقدية من الأنشطة الاستثمارية</td></tr>
      <tr><td>المحوَّل إلى المحافظ الاستثمارية</td><td class="n">${A(-F.invDep)}</td></tr>
      <tr><td>المسترد من المحافظ الاستثمارية (أصل وأرباح)</td><td class="n">${A(F.invWd)}</td></tr>
      ${R.projs.filter(x => x.capex).map(x => `<tr><td>مدفوعات ${E(x.name)} (أعمال تحت التنفيذ)</td><td class="n">${A(-x.capex)}</td></tr>`).join("")}
      <tr class="tot"><td>صافي النقد من الأنشطة الاستثمارية</td><td class="n">${A(invNet)}</td></tr>
      <tr class="sec"><td colspan="2">التدفقات النقدية من الأنشطة التمويلية</td></tr>
      <tr><td>سلف مستلمة من أطراف ذات علاقة</td><td class="n">${A(F.loanIn)}</td></tr>
      <tr><td>سداد سلف لأطراف ذات علاقة</td><td class="n">${A(-F.loanOut)}</td></tr>
      <tr class="tot"><td>صافي النقد من الأنشطة التمويلية</td><td class="n">${A(finNet)}</td></tr>
      <tr class="tot"><td>صافي التغير في النقد</td><td class="n">${A(netCh)}</td></tr>
      <tr><td>${PB ? "النقد في بداية الفترة (عهدة نقدية قبل فتح الحسابات البنكية)" : "النقد لدى البنوك في بداية الفترة"}</td><td class="n">${A(st.tot.opening)}</td></tr>
      <tr class="tot"><td>النقد لدى البنوك في نهاية الفترة</td><td class="n">${A(st.tot.opening + netCh)}</td></tr>
      </tbody></table>
      ${R.FG.some(x => x.g >= R.from && x.g <= R.to) ? `<div class="fr-sub"><b>معاملة غير نقدية:</b> تنازل أفراد من الأسرة عن سلف بمبلغ ${A(R.FG.filter(x => x.g >= R.from && x.g <= R.to).reduce((s2, x) => s2 + x.amount, 0))} ر.س فأُثبتت تبرعاً دون تدفق نقدي.</div>` : ""}
      ${(R.ZLs && R.ZLs.g >= R.from && R.ZLs.g <= R.to) || R.nonCashExp ? `<div class="fr-sub"><b>معاملة غير نقدية:</b> خلال فترة تحديث بيانات الحسابات البنكية قدّم أفراد من الأسرة سلفة دفعوا منها مباشرة ${A((R.ZLs && R.ZLs.g >= R.from && R.ZLs.g <= R.to ? R.ZLs.amount : 0) + R.nonCashExp)} ر.س (${R.ZLs && R.ZLs.g >= R.from && R.ZLs.g <= R.to ? `منها ${A(R.ZLs.amount)} ر.س زكاة لمستحقيها و` : ""}${A(R.nonCashExp)} ر.س مصروفات للمجلس)، فلم تمر بحسابات الصندوق، ولا تظهر في هذه القائمة إلا عند سداد السلفة.</div>` : ""}
      ${F.xferGross ? `<div class="fr-sub">لا تتضمن القائمة التحويلات الداخلية بين حسابات الصندوق البنكية (${A(F.xferGross)} ر.س) لأنها لا تغير النقد الإجمالي — إيضاح (${nt("xfer")}).</div>` : ""}
      ${Math.abs(st.tot.opening + netCh - st.tot.closing) > 0.5 ? `<div class="fr-warn">⚠️ رصيد النقد المحسوب لا يطابق رصيد الحسابات (${A(st.tot.closing)})؛ راجع تصنيف القيود.</div>` : ""}${draftNote}</div>`;

    // الإيضاحات
    const N = (k, t) => `<h4><span>${nt(k)}</span>${t}</h4>`;
    const bank = (typeof bankRec === "object" && bankRec) || {};
    const zk = st.accounts.filter(a => /زكا/.test(normAr(a.name)));
    const recList = R.E2.filter(e => e.g >= R.from && e.g <= R.to && !R.kind[e.i]);
    const zakatIn = r2(recList.filter(e => /زكا/.test(normAr(e.acc))).reduce((s, e) => s + e.rev, 0)), zakatOut = r2(recList.filter(e => /زكا/.test(normAr(e.acc))).reduce((s, e) => s + e.exp, 0));
    let nts = `<div class="fr-section fr-break fr-nt">${secHead("إيضاحات", "الإيضاحات المتممة للقوائم المالية", `${periodTxt} — المبالغ بالريال السعودي ما لم يُذكر خلاف ذلك`)}`;
    nts += N("org", "التكوين والنشاط") + `<p class="fr-p">${E(entity)} ${E(f.orgType)} غير هادف للربح، مرخص من ${E(f.supervisor)} بموجب الترخيص رقم (${E(f.licenseNo)}) وتاريخ ${dAr(f.licenseDate)}، ويسري الترخيص حتى ${dAr(f.licenseExpiry)}، والرقم الوطني الموحد (${E(f.unn)}). أُسس الصندوق وفقاً لـ${E(f.basis)}، ومقره ${E(f.office)}${f.addr ? ` (${E(f.addr)})` : ""}، ويخدم ${E(f.serves)}، ونطاق خدماته ${E(f.scope)}.</p>
      <p class="fr-p"><b>أهداف الصندوق:</b> ${E(f.purpose)}.</p><p class="fr-p"><b>الإدارة:</b> يتولى إدارة الصندوق وأمواله ${E(f.governing)}${f.chair ? `، ويرأس مجلس الأمناء ${E(f.chair)}` : ""}${f.viceChair ? ` ونائبه ${E(f.viceChair)}` : ""}، وتتولى اللجنة المالية مسك السجلات وإعداد التقارير المالية.</p>`;
    nts += N("basis", "أسس الإعداد") + `<p class="fr-p">أُعدت هذه القوائم المالية وفقاً لمعيار المحاسبة للمنشآت غير الهادفة للربح المعتمد من الهيئة السعودية للمراجعين والمحاسبين، وفيما لم يعالجه ذلك المعيار وفقاً للمعيار الدولي للتقرير المالي للمنشآت الصغيرة ومتوسطة الحجم المعتمد في المملكة العربية السعودية. وتُعرض المبالغ بالريال السعودي وهو عملة النشاط والعرض. ${R.range ? `الفترة المالية من ${dAr(R.from)} إلى ${dAr(R.to)}` : ""}${f.licenseDate && R.from < f.licenseDate ? `، وتتضمن حركات سابقة لتاريخ الترخيص (${dAr(f.licenseDate)}) كانت تُدار بها أموال الأسرة ثم انتقلت إلى الصندوق` : ""}. يمسك الصندوق سجلاته بالتاريخ الهجري، وحُدد التاريخ الميلادي لكل حركة بتحويل تاريخها الهجري وفق تقويم أم القرى.</p>`;
    nts += N("policy", "أهم السياسات المحاسبية") + `<ol>
      <li><b>التبرعات والمساهمات:</b> تُثبت المساهمات السنوية والتبرعات والزكاة والصدقات إيراداً عند استلامها لعدم وجود تعهدات ملزمة قابلة للتحصيل، وتُصنف مقيدة إذا قيدها المتبرع أو طبيعتها الشرعية بغرض محدد، وغير مقيدة فيما عدا ذلك.</li>
      <li><b>صافي الأصول:</b> تُصنف صافي الأصول إلى غير مقيدة ومقيدة. الحسابات المقيدة: ${rstKeys.length ? rstKeys.map(c => `${E(c)} (${E(R.RST[c])})`).join("؛ ") : "لا توجد"}. ويُعرض نقل الأموال بين حساب غير مقيد وحساب مقيد في بند «تحويلات بين فئات صافي الأصول».</li>
      <li><b>المصروفات:</b> تُثبت عند تكبدها، وتُبوب حسب الوظيفة إلى مصروفات البرامج والأنشطة والمصروفات العمومية والإدارية. لم تُسجل مصروفات مستحقة غير مدفوعة في نهاية الفترة حسب علم الإدارة.</li>
      <li><b>الاستثمارات:</b> تُقاس المحافظ الاستثمارية بقيمتها كما في آخر كشف صادر من مدير المحفظة، ويُثبت الفرق بين القيمة والمبالغ المستثمرة أرباحاً أو خسائر استثمار في قائمة الأنشطة.</li>
      <li><b>النقد:</b> يتمثل في أرصدة الحسابات البنكية الجارية باسم الصندوق، ولا يحتفظ الصندوق بنقد في الصندوق (الخزينة).</li>
      ${R.projs.length ? `<li><b>المشروعات تحت التنفيذ والأصول الثابتة:</b> تُرسمل تكاليف إنشاء ${R.projs.map(x => E(x.name)).join("، ")} ضمن «مشروعات تحت التنفيذ» بالتكلفة، وتُحوَّل عند الاكتمال إلى «مباني وتجهيزات» وتُستهلك بطريقة القسط الثابت (${R.projs.map(x => (Number(x.p.depRate) || 0) + "% سنوياً").join("، ")}). وتُحمّل مشتريات الأدوات والتجهيزات منخفضة القيمة على المصروفات عند الشراء.</li>` : `<li><b>الأصول الثابتة:</b> لا يملك الصندوق أصولاً ثابتة مسجلة باسمه في نهاية الفترة؛ وتُحمّل مشتريات الأدوات والتجهيزات منخفضة القيمة على المصروفات عند الشراء.</li>`}
      <li><b>الزكاة الشرعية على الصندوق:</b> الصندوق منشأة غير هادفة للربح ولا تخضع أمواله لزكاة عروض التجارة.</li></ol>`;
    nts += N("cash", PB ? "النقد وما في حكمه" : "النقد لدى البنوك") + `<table><thead><tr><th>الحساب</th><th>البنك</th><th>${E(fmtDateAr(R.to))}م</th><th>${E(fmtDateAr(prevDay(R.from)))}م</th><th>آخر مطابقة مع كشف البنك</th></tr></thead><tbody>
      ${st.accounts.filter(a => Math.abs(a.closing) > 0.004 || Math.abs(a.opening) > 0.004).map(a => { const b = bank[a.name]; return `<tr><td>${E(a.name)}${R.RST[a.name] != null ? " <small>(مقيد)</small>" : ""}</td><td class="c">${a.custody ? "نقد لدى المجلس" : E((f.accBanks || {})[a.name] || "—")}</td><td class="n">${A(a.closing)}</td><td class="n">${A(a.opening)}</td><td class="c">${b && b.date ? `${E(fmtDateAr(b.date))}م — كشف البنك ${A(b.balance)}` : "—"}</td></tr>`; }).join("")}
      <tr class="tot"><td colspan="2">الإجمالي</td><td class="n">${A(st.tot.closing)}</td><td class="n">${A(st.tot.opening)}</td><td></td></tr></tbody></table>
      ${f.banks ? `<p class="fr-p">جميع الحسابات مفتوحة باسم الصندوق لدى: ${E(f.banks)}.</p>` : ""}${f.accountsOpened && R.from < f.accountsOpened ? `<p class="fr-p">فُتحت الحسابات البنكية للصندوق بعد ترخيصه، في ${E(hijriOrGreg(f.accountsOpened))}. وكانت المبالغ المستلمة قبل ذلك عهدة نقدية لدى المجلس لتسيير أعماله (${PB ? `منها رصيد بداية الفترة البالغ ${A(st.tot.opening)} ر.س، و` : ""}تظهر في بند «العهدة النقدية»)${R.custody ? `، وأُودع المتبقي منها بعد خصم مدفوعاتها (${A(R.custody.amount)} ر.س) في حساب المساهمات والدعم بتاريخ ${E(fmtDateAr(R.custody.d))}م` : ""}.</p>${R.custody && R.custody.inRange ? `<p class="fr-p"><b>حركة العهدة النقدية حتى إيداعها:</b></p><table><tbody>${R.custody.pre.filter(e => e.rev).map(e => `<tr><td>${E(fmtDateAr(e.g))}م — ${E(e.gift ? R.cleanDesc(e.t.desc).replace(/^سلفة من\s*/, "تبرع من ").replace(/\s*مقابل.*$/, "") : R.cleanDesc(e.t.desc))}</td><td class="n">${A(e.rev)}</td></tr>`).join("")}${R.custody.pre.filter(e => e.exp).map(e => `<tr><td>${E(fmtDateAr(e.g))}م — ${E(R.cleanDesc(e.t.desc))}</td><td class="n">${A(-e.exp)}</td></tr>`).join("")}<tr><td>${E(fmtDateAr(R.custody.d))}م — إيداع المتبقي في حساب المساهمات والدعم</td><td class="n">${A(-R.custody.amount)}</td></tr><tr class="tot"><td>رصيد العهدة بعد الإيداع</td><td class="n">${A(R.custody.balAtDeposit - R.custody.amount)}</td></tr></tbody></table>` : ""}${R.custody && !R.custody.ok ? `<div class="fr-warn">تنبيه: رصيد العهدة في السجلات عند الإيداع ${A(R.custody.balAtDeposit)} ر.س ويختلف عن المبلغ المودع ${A(R.custody.amount)} ر.س.</div>` : ""}` : ""}${Math.abs(st.tot.adjust) > 0.004 ? `<p class="fr-p">تتضمن الحركة تسويات أرصدة بين السنوات المالية بمبلغ ${A(st.tot.adjust)} ر.س نتجت عن مطابقة الأرصدة الافتتاحية مع كشوف البنوك${o.ofSupp ? " (انظر الملاحق)" : ""}.</p>` : ""}`;
    nts += N("inv", "الاستثمارات") + (R.invs.length ? `<table><thead><tr><th>المحفظة</th><th>الفئة</th><th>بداية الفترة</th><th>المحوَّل إليها</th><th>المسترد منها</th><th>الأرباح / (الخسائر)</th><th>نهاية الفترة</th><th>تاريخ آخر كشف</th></tr></thead><tbody>
      ${R.invs.map(x => `<tr><td>${E(x.name)}${x.iban ? `<br><small dir="ltr">${E(String(x.iban).replace(/^(.{4}).*(.{4})$/, "$1 •••• $2"))}</small>` : ""}</td><td class="c">${x.cls === "U" ? "غير مقيدة" : "مقيدة"}</td><td class="n">${A(x.open)}</td><td class="n">${A(x.dep)}</td><td class="n">${A(x.wd)}</td><td class="n">${A(x.gain)}</td><td class="n">${A(x.close)}</td><td class="c">${x.valDate ? E(fmtDateAr(x.valDate)) + "م" : "—"}</td></tr>`).join("")}
      </tbody></table><p class="fr-p">تُدار المحافظ لدى جهات استثمارية مرخصة باسم الصندوق، وتتبع أموال كل محفظة فئة الحساب الذي مُوّلت منه.</p>` : `<p class="fr-p">لا توجد استثمارات في نهاية الفترة.</p>`);
    if (R.projs.length) nts += N("proj", "المشروعات تحت التنفيذ") + R.projs.map(x => { const p = x.p, ct = (p.contracts || []).reduce((s, c) => s + Number(c.value || 0), 0); return `<p class="fr-p"><b>${E(x.name)}:</b> الحالة ${E(p.status || "")}، ونسبة الإنجاز ${Number(p.progress || 0)}%${p.start ? `، وتاريخ البدء ${dAr(p.start)}` : ""}${p.end ? `، والانتهاء المتوقع ${dAr(p.end)}` : ""}${p.completed ? `، واكتمل وسُلّم بتاريخ ${dAr(p.completed)}` : ""}. الميزانية المعتمدة ${A(p.budget)} ر.س${ct ? `، وقيمة العقود المبرمة ${A(ct)} ر.س` : ""}. يُموَّل المشروع من حساب مستقل (${E(p.account)}) من تبرعات مخصصة له.</p>
      <table><tbody><tr><td>التكلفة المتراكمة في بداية الفترة</td><td class="n">${A(x.open.cost)}</td></tr><tr><td>المدفوع خلال الفترة</td><td class="n">${A(x.capex)}</td></tr><tr class="tot"><td>التكلفة المتراكمة في نهاية الفترة</td><td class="n">${A(x.close.cost)}</td></tr>${x.close.dep ? `<tr><td>مجمع الاستهلاك</td><td class="n">${A(-x.close.dep)}</td></tr><tr class="tot"><td>صافي القيمة الدفترية</td><td class="n">${A(x.close.net)}</td></tr>` : ""}
      ${ct && x.close.cost < ct ? `<tr><td>الارتباطات الرأسمالية المتبقية (عقود لم تُدفع بعد)</td><td class="n">${A(ct - x.close.cost)}</td></tr>` : ""}</tbody></table>`; }).join("");
    nts += N("loans", "سلف مستلمة من أطراف ذات علاقة") + `<p class="fr-p">تمثل مبالغ قدمها بعض أفراد الأسرة لتسيير أعمال الصندوق وأنشطته دون أي عوائد، وتُسدد من موارد الصندوق.</p>
      <table><tbody><tr><td>الرصيد في بداية الفترة</td><td class="n">${A(R.loansOpen)}</td></tr>
      ${(() => { const zr = R.ZLs && R.ZLs.g >= R.from && R.ZLs.g <= R.to ? `<tr><td style="padding-right:22px">سلفة غير نقدية — جزء من سلفة ${E(R.ZL.lender || "أحد أفراد الأسرة")}${R.ZL.lenderTotal ? ` (${A(R.ZL.lenderTotal)} ر.س)` : ""} صرفه مباشرة لمستحقي الزكاة خلال فترة تحديث بيانات الحسابات البنكية (انظر إيضاح ${nt("zakat")})</td><td class="n">${A(R.ZLs.amount)}</td></tr>` : ""; let done = !zr; const rowOf = e => `<tr><td style="padding-right:22px">${E(fmtDateAr(e.g))}م — ${E(e.t.desc || "")}</td><td class="n">${R.kind[e.i] === "loanIn" ? A(e.rev) : A(-(e.lp != null ? e.lp : e.exp))}${e.fee ? ` <small>(دُفع ${A(e.exp)} شاملاً رسوم تحويل ${A(e.fee)} حُمّلت على المصروفات البنكية)</small>` : ""}</td></tr>`; return R.loanMoves.map(e => { let pre = ""; if (!done && e.g >= R.ZLs.g) { done = true; pre = zr; } return pre + rowOf(e); }).join("") + (done ? "" : zr); })()}
      ${R.FG.filter(x => x.g >= R.from && x.g <= R.to).map(x => `<tr><td style="padding-right:22px">تنازل صاحب السلفة المستلمة بتاريخ ${E(fmtDateAr(x.e.g))}م عنها عند فتح الحسابات البنكية للصندوق (أُثبتت تبرعاً)</td><td class="n">${A(-x.amount)}</td></tr>`).join("")}
      <tr class="tot"><td>الرصيد في نهاية الفترة</td><td class="n">${A(R.loansClose)}</td></tr></tbody></table>
      ${false && R.gifts.length ? `<p class="fr-p">قُدمت ${R.gifts.length > 1 ? "سلفتان" : "سلفة"} لتسيير أعمال المجلس قبل فتح الحسابات البنكية للصندوق (${R.gifts.map(e => `${A(e.rev)} ر.س بتاريخ ${E(fmtDateAr(e.g))}م`).join("، و")})، وتنازل ${R.gifts.length > 1 ? "صاحباهما عنهما" : "صاحبها عنها"} عند فتح الحسابات، فأُثبت ${R.gifts.length > 1 ? "مبلغاهما" : "مبلغها"} تبرعاً غير مقيد ضمن «الدعم والتبرعات» بتاريخ التنازل (إجمالي ${A(R.gifts.reduce((s2, e) => s2 + e.rev, 0))} ر.س)، وهو تبرع غير نقدي لأن النقد استُلم عند تقديم السلفة.</p>` : ""}
      ${R.loanMoves.filter(e => e.loanRem).map(e => `<p class="fr-p">المبلغ المودع بتاريخ ${E(fmtDateAr(e.g))}م (${A(e.rev)} ر.س) هو المتبقي من السلف الخارجية التي قُدمت قبل تفعيل الحسابات البنكية للصندوق، أُودع في حساب المساهمات والدعم ليُسدد للمقرضين مع باقي مبالغ السلف، ولذلك لا يُعد إيراداً.</p>`).join("")}
      ${R.preLoans > 0.004 ? `<p class="fr-p">يتضمن الرصيد مبلغ ${A(R.preLoans)} ر.س سلفاً قدمها أفراد من الأسرة قبل فتح الحسابات البنكية للصندوق لتسيير أعماله، وقد أقرّتها إدارة الصندوق، وسُددت للمقرضين كما هو موضح أعلاه.</p>` : ""}`;
    nts += N("na", "صافي الأصول") + `<table><thead><tr><th>الفئة</th><th>وجه التقييد</th><th>نهاية الفترة</th><th>بداية الفترة</th></tr></thead><tbody>
      ${cls.map(c => `<tr><td>${c === "U" ? "غير مقيدة" : E(c)}</td><td>${c === "U" ? "تُصرف في أغراض الصندوق العامة وفق قرارات المجلس" : E(R.RST[c])}</td><td class="n">${A(R.naClose[c])}</td><td class="n">${A(R.naOpen[c])}</td></tr>`).join("")}
      <tr class="tot"><td colspan="2">الإجمالي</td><td class="n">${A(naTotC)}</td><td class="n">${A(naTotO)}</td></tr></tbody></table>`;
    nts += N("rev", "الإيرادات") + `<table><thead><tr><th>البند</th><th>غير مقيدة</th>${anyR ? "<th>مقيدة</th>" : ""}<th>الإجمالي</th></tr></thead><tbody>${Object.keys(R.rev).map(l => `<tr><td>${E(l)}</td><td class="n">${A(rU(R.rev[l]))}</td>${anyR ? `<td class="n">${A(rR(R.rev[l]))}</td>` : ""}<td class="n">${A(rT(R.rev[l]))}</td></tr>`).join("")}
      <tr class="tot"><td>الإجمالي</td><td class="n">${A(rU(revTot))}</td>${anyR ? `<td class="n">${A(rR(revTot))}</td>` : ""}<td class="n">${A(rT(revTot))}</td></tr></tbody></table><p class="fr-p">جميع التبرعات والمساهمات نقدية ومن أفراد الأسرة${Object.keys(R.rev).some(l => /دعم|تبرع/.test(l)) ? "، وما ورد من خارج الأسرة — إن وجد — يخضع لترخيص جمع التبرعات من جهة الإشراف" : ""}، ولم يتلقَّ الصندوق تبرعات عينية خلال الفترة.</p>${R.earList.filter(x => x.g >= R.from && x.g <= R.to).map(x => `<p class="fr-p">تتضمن الإيرادات المقيدة تبرعاً مخصصاً منذ استلامه لـ«${E(x.c)}» بمبلغ ${A(x.amount)} ر.س بتاريخ ${E(fmtDateAr(x.g))}م (${E(x.desc)})، استُلم في حساب ${E(x.acc)}${x.xferDate ? ` ثم حُوّل إلى الحساب المستقل للمشروع بتاريخ ${E(fmtDateAr(x.xferDate))}م` : " ويُحتفظ به لحين تحويله إلى الحساب المستقل للمشروع"}، ولذلك أُثبت إيراداً مقيداً ولم يُعامل تحويله تحويلاً بين فئات صافي الأصول.</p>`).join("")}`;
    nts += N("exp", "المصروفات حسب الوظيفة") + `<table><thead><tr><th>البند</th><th>الوظيفة</th><th>المبلغ</th></tr></thead><tbody>${Object.keys(R.exp).map(l => `<tr><td>${E(l)}</td><td class="c">${R.expFn[l] === "ga" ? "عمومية وإدارية" : "برامج وأنشطة"}</td><td class="n">${A(rT(R.exp[l]))}</td></tr>`).join("")}
      <tr class="tot"><td colspan="2">الإجمالي</td><td class="n">${A(rT(expTot))}</td></tr></tbody></table><p class="fr-p">لا يتقاضى أعضاء المجلس أو اللجان أي مكافآت أو رواتب من الصندوق، ولا يوجد موظفون بأجر خلال الفترة.</p>`;
    const chr = R.E2.filter(e => e.g >= R.from && e.g <= R.to && !R.kind[e.i] && e.exp && /زكا|صدق/.test(normAr(e.acc)) && !/رسوم تحويل|عموله/.test(normAr((e.t.type || "") + " " + (e.t.desc || ""))));
    const chrCase = chr.filter(e => e.t.case && e.t.case.id !== "general"), chrGen = chr.filter(e => e.t.case && e.t.case.id === "general"), chrNo = chr.filter(e => !e.t.case);
    const sumE = L2 => A(L2.reduce((s2, e) => s2 + e.exp, 0));
    nts += N("zakat", "أموال الزكاة والصدقات") + `<p class="fr-p">تُودع أموال الزكاة والصدقات في حسابات مستقلة ولا تُخلط بغيرها، وتُصرف لمستحقيها وفق المصارف الشرعية بعد دراسة الحالات من لجنة شؤون الأسرة واعتمادها، مع الحفاظ على سرية بيانات المستفيدين.</p>
      ${chr.length && !chrCase.length && !chrGen.length ? `<table><thead><tr><th>عمليات الصرف من حسابي الزكاة والصدقات</th><th>العدد</th><th>المبلغ</th></tr></thead><tbody><tr><td>صرف لمستحقين بعد دراسة حالاتهم واعتمادها (دون إظهار بياناتهم حفاظاً على سريتها)</td><td class="c">${chr.length}</td><td class="n">${sumE(chr)}</td></tr></tbody></table>` : ""}${chr.length && (chrCase.length || chrGen.length) ? `<table><thead><tr><th>عمليات الصرف من حسابي الزكاة والصدقات</th><th>العدد</th><th>المبلغ</th></tr></thead><tbody><tr><td>مرتبطة بحالات معتمدة (برقم الحالة)</td><td class="c">${chrCase.length}</td><td class="n">${sumE(chrCase)}</td></tr>${chrGen.length ? `<tr><td>صرف عام بقرار المجلس</td><td class="c">${chrGen.length}</td><td class="n">${sumE(chrGen)}</td></tr>` : ""}${chrNo.length ? `<tr><td>غير مرتبطة بحالة في السجلات</td><td class="c">${chrNo.length}</td><td class="n">${sumE(chrNo)}</td></tr>` : ""}<tr class="tot"><td>الإجمالي</td><td class="c">${chr.length}</td><td class="n">${sumE(chr)}</td></tr></tbody></table>` : ""}
      <p class="fr-p"><b>حساب الزكاة:</b></p><table><tbody>
      <tr><td>رصيد الزكاة في بداية الفترة</td><td class="n">${A(zk.reduce((s, a) => s + a.opening, 0))}</td></tr><tr><td>الزكاة المحصّلة</td><td class="n">${A(zakatIn)}</td></tr><tr><td>الزكاة المصروفة لمستحقيها ورسومها البنكية</td><td class="n">${A(-zakatOut)}</td></tr>
      ${R.zaSettle ? `<tr><td>تعويض حساب المساهمات والدعم عن زكاة صُرفت مقدماً قبل تفعيل الحسابات (انظر أدناه)</td><td class="n">${A(-Number(R.ZA.amount))}</td></tr>` : ""}
      <tr><td>صافي التحويلات الداخلية وتسويات الأرصدة (إيضاح ${nt("xfer")})</td><td class="n">${A(zk.reduce((s, a) => s + a.closing - a.opening, 0) - zakatIn + zakatOut + (R.zaSettle ? Number(R.ZA.amount) : 0))}</td></tr>
      <tr class="tot"><td>رصيد الزكاة في نهاية الفترة</td><td class="n">${A(zk.reduce((s, a) => s + a.closing, 0))}</td></tr></tbody></table>
      ${R.ZLs ? `<p class="fr-p"><b>زكاة صُرفت من سلفة:</b> تعذّر التعامل مع حسابات الصندوق البنكية مؤقتاً لتحديث بياناتها، فصرف ${E(R.ZL.lender || "أحد أفراد الأسرة")} من سلفته للصندوق${R.ZL.lenderTotal ? ` (${A(R.ZL.lenderTotal)} ر.س)` : ""} مبلغ ${A(R.ZLs.amount)} ر.س لمستحقي الزكاة مباشرة، وأُثبت ضمن الزكاة المصروفة لمستحقيها. وعند تفعيل الحسابات سُددت السلف كاملة من حساب المساهمات والدعم، ثم عوّض حساب الزكاة حساب المساهمات والدعم بالمبلغ نفسه بتاريخ ${dAr(R.ZL.payDate)}. ولا يُعد هذا التعويض صرفاً جديداً ولا تحويلاً بين فئات صافي الأصول، ولم تُستخدم أموال الزكاة في غير مصارفها.</p>` : ""}
      ${R.ZA && (R.zaSettle || R.zaBal(prevDay(R.from)) || R.zaBal(R.to)) ? `<p class="fr-p"><b>زكاة صُرفت مقدماً:</b> ${E(R.ZA.note)}، بمبلغ ${A(R.ZA.amount)} ر.س${R.zaSettle ? ` بتاريخ ${dAr(R.ZA.settled)}` : ""}. ولذلك يظهر صافي أصول الزكاة ${R.zaBal(prevDay(R.from)) ? "في بداية الفترة بالسالب بهذا المبلغ، ويقابله مبلغ مستحق للأموال غير المقيدة ضمن صافي أصولها" : "بعد هذا التعويض"}، ولا يُعد التعويض تحويلاً بين فئات صافي الأصول ولا إيراداً للأموال غير المقيدة، ولم تُستخدم أموال الزكاة في غير مصارفها.</p>` : ""}`;
    nts += N("xfer", "التحويلات الداخلية بين الحسابات") + (R.xferList.length ? `<table><thead><tr><th>التاريخ</th><th>من حساب</th><th>إلى حساب</th><th>المبلغ</th><th>البيان</th></tr></thead><tbody>${R.xferList.map(x => `<tr><td class="c">${E(fmtDateAr(x.g))}م</td><td>${E(x.from)}</td><td>${E(x.to)}</td><td class="n">${A(x.amount)}</td><td>${E(x.desc)}</td></tr>`).join("")}</tbody></table><p class="fr-p">لا تُعد هذه التحويلات إيراداً أو مصروفاً، وما كان منها بين حساب غير مقيد وحساب مقيد يظهر في بند «تحويلات بين فئات صافي الأصول» ما لم يكن إعادة تصنيف لمبلغ يخص الحساب الآخر.</p>` : `<p class="fr-p">لا توجد تحويلات داخلية خلال الفترة.</p>`)
      + (R.corrList.filter(x => x.g >= R.from && x.g <= R.to).length ? `<p class="fr-p"><b>إعادة تصنيف بين الحسابات:</b></p><ol>${R.corrList.filter(x => x.g >= R.from && x.g <= R.to).map(x => `<li>تحويل ${A(x.amount)} ر.س من حساب ${E(x.from)} إلى حساب ${E(x.to)} بتاريخ ${E(fmtDateAr(x.g))}م: ${E(String(x.note || (x.kind === "rev" ? "مبلغ أُودع في غير حسابه فحُوّل إلى حسابه" : "مبلغ صُرف من غير حسابه فعُوّض من حسابه")).replace(/ بالخطأ/g, "").replace(/ بالغلط/g, ""))}. ${x.kind === "rev" ? `أُعيد تصنيف المبلغ إيراداً ضمن ${fam(R.clsOf(x.to))} بدلاً من ${fam(R.clsOf(x.from))}` : `أُعيد تصنيف المبلغ مصروفاً من ${fam(R.clsOf(x.from))} بدلاً من ${fam(R.clsOf(x.to))}${x.__line ? ` (بند «${E(x.__line)}»)` : ""}`}، ولم يُعامل التحويل تحويلاً بين فئات صافي الأصول.</li>`).join("")}</ol>` : "");
    if (String(f.propertyNote || "").trim()) nts += N("prop", "عقار مجلس الأسرة") + `<p class="fr-p">${E(String(f.propertyNote).trim())}</p>`;
    nts += N("rp", "المعاملات مع الأطراف ذات العلاقة") + `<p class="fr-p">الأطراف ذات العلاقة هم أعضاء المجلس واللجان وأفراد الأسرة. تتمثل المعاملات معهم في المساهمات السنوية والتبرعات المقدمة منهم، والسلف الموضحة في إيضاح (${nt("loans")})، ومساعدات الأسر المحتاجة التي تُصرف وفق ضوابط المجلس. لا توجد معاملات بعوائد أو بشروط تفضيلية.</p>`;
    if (!MG) nts += N("compl", "الالتزام بالأنظمة") + `<ol><li>جميع حسابات الصندوق البنكية والاستثمارية باسمه، ويتم الصرف بتوقيع مزدوج وفق صلاحيات المجلس.</li><li>يحتفظ الصندوق بالسجلات والمستندات المالية وصور هويات المتعاملين لمدة لا تقل عن عشر سنوات وفق القواعد المنظمة ونظام مكافحة غسل الأموال وتمويل الإرهاب.</li><li>لا يجمع الصندوق تبرعات من خارج الأسرة إلا بعد الحصول على الترخيص اللازم من جهة الإشراف.</li><li>الترخيص ساري المفعول حتى ${dAr(f.licenseExpiry)}.</li>${(() => { if (MG || !window.hubDocStats) return ""; const D = window.hubDocStats(R.from, R.to); return D.all.length ? `<li>المصروفات المؤيدة بمستندات مرفقة في سجلات الصندوق: ${D.has.length} من ${D.all.length} عملية، وتمثل ${D.amt ? Math.round(D.amtHas / D.amt * 100) : 100}% من إجمالي مبالغ المصروفات.</li>` : ""; })()}${window.hubLockTo && window.hubLockTo() ? `<li>سجلات الصندوق مقفلة ضد التعديل حتى ${dAr(window.hubLockTo())} بعد اعتماد القوائم المالية لتلك الفترة.</li>` : ""}</ol>`;
    nts += N("subs", "الأحداث اللاحقة") + `<p class="fr-p">لم تقع — حسب علم ${MG ? "إدارة الصندوق" : "المجلس"} — أحداث لاحقة لتاريخ ${dAr(R.to)} تتطلب تعديل هذه القوائم أو الإفصاح عنها.</p>`;
    nts += N("approve", "اعتماد القوائم المالية") + `<p class="fr-p">${MG ? `اعتمد رئيس مجلس الأمناء${mgNames.ch ? ` (${E(mgNames.ch)})` : ""} ونائبه${mgNames.vc ? ` (${E(mgNames.vc)})` : ""} وأمين الصندوق${mgNames.tr ? ` (${E(mgNames.tr)})` : ""} هذه القوائم المالية` : `اعتمد ${E(f.governing)} هذه القوائم المالية`}${f.approveDate ? ` بتاريخ ${dAr(f.approveDate)}` : ""}.</p>`;
    nts += `${draftNote}</div>`;
    html += nts;
    // التوقيعات
    html += `<div class="fr-section">${secHead("اعتماد", "الإقرار والتوقيعات", "")}
      <div class="fr-sign">
      ${MG ? `<div><strong>إعداد</strong>أمين الصندوق<br>الاسم: ${E(mgNames.tr) || "...................................."}<br>التوقيع: ..............................<br>التاريخ: ....../....../..........</div>
        <div><strong>اعتماد</strong>نائب رئيس مجلس الأمناء<br>الاسم: ${E(mgNames.vc) || "...................................."}<br>التوقيع: ..............................<br>التاريخ: ....../....../..........</div>
        <div><strong>اعتماد</strong>رئيس مجلس الأمناء<br>الاسم: ${E(mgNames.ch) || "...................................."}<br>التوقيع: ..............................<br>التاريخ: ....../....../..........</div>` : `
        <div><strong>إعداد</strong>${E(o.ofPreparerRole || "أمين الصندوق")}<br>الاسم: ${E(o.ofPreparer) || "...................................."}<br>التوقيع: ..............................<br>التاريخ: ....../....../..........</div>
        <div><strong>اعتماد</strong>${E(o.ofApproverRole || "رئيس المجلس الإداري")}<br>الاسم: ${E(o.ofApprover || f.chair) || "...................................."}<br>التوقيع: ..............................<br>التاريخ: ....../....../..........</div>
        <div><strong>المراجعة</strong>المحاسب القانوني<br>المكتب: ${E(o.ofAuditor) || "...................................."}<br>رقم الترخيص: ${E(o.ofAuditorLicense) || "......................"}<br>التوقيع والختم:</div>`}
      </div></div>`;
    // الملاحق التفصيلية (الأساس النقدي)
    if (o.ofSupp) { const supp = buildOfficialReportHtml.__orig(Object.assign({}, o, { range: R.range, __supp: true }));
    html += `<div class="fr-section fr-break">${secHead("الملاحق", "الملاحق التفصيلية", "معلومات إضافية لا تعد جزءاً من القوائم المالية الأساسية — مُعدة من سجل الحركات (أساس نقدي)")}</div>` + supp.html; }
    html += `<div class="fr-foot">${E(entity)} — ترخيص ${E(f.licenseNo)} — القوائم المالية ${periodTxt} — صدر بتاريخ ${today}${o.isDraft ? " — مسودة غير مدققة" : MG ? " — معتمدة من إدارة الصندوق" : ""}</div></div>`;
    return { html, st, R };
  }
  window.buildNpoHtml = buildNpoHtml;

  const origBuild = window.buildOfficialReportHtml;
  const wrapped = function (o) {
    if (o && !o.__supp && /^npo/.test(o.ofKind || "npo")) {
      const r = buildNpoHtml(o);
      return { html: r.html, st: r.st };
    }
    return origBuild(o);
  };
  wrapped.__orig = origBuild;
  window.buildOfficialReportHtml = wrapped;
  buildOfficialReportHtml.__orig = origBuild;

  // ---------- Excel: ورقة القوائم الرسمية ----------
  const origXls = window.exportOfficialExcel;
  window.exportOfficialExcel = function () {
    let kind = "npo";
    try { kind = (document.getElementById("ofKind") || {}).value || "npo_mgmt"; } catch (e) {}
    if (!/^npo/.test(kind)) return origXls();
    try {
      const o = readOfficialOptions(); if (!o) return;
      const R = npoCompute(o), st = R.st, f = R.f, cls = R.classes;
      const ent = f.legalName || o.ofEntity;
      const W = 2 + cls.length + 1;
      const t = xTitleRows(`${ent} — القوائم المالية من ${fmtDateAr(R.from)}م إلى ${fmtDateAr(R.to)}م`, `ترخيص رقم ${f.licenseNo} — الرقم الوطني الموحد ${f.unn} — جهة الإشراف: ${f.supervisor} — المبالغ بالريال السعودي`, W);
      const rows = t.rows;
      const H = (s) => { rows.push([C(s, XS.SECTION)].concat(Array(W - 1).fill(C("", XS.SECTION)))); };
      const line = (lbl, vals, tot) => rows.push([C(lbl, tot ? XS.TOT_LBL : XS.TEXT)].concat(vals.map(v => C(r2(v), tot ? XS.TOT_NUM : XS.NUM))));
      H("قائمة المركز المالي");
      rows.push(["البيان", "نهاية الفترة", "بداية الفترة"].map(x => C(x, XS.HEAD)));
      line("النقد لدى البنوك", [st.tot.closing, st.tot.opening]);
      st.accounts.forEach(a => { if (a.closing || a.opening) line("   " + a.name, [a.closing, a.opening]); });
      line("الاستثمارات", [R.invs.reduce((s, x) => s + x.close, 0), R.invs.reduce((s, x) => s + x.open, 0)]);
      R.projs.forEach(x => line((x.done ? "مباني وتجهيزات — " : "مشروعات تحت التنفيذ — ") + x.name, [x.close.net, x.open.net]));
      line("إجمالي الأصول", [st.tot.closing + R.invs.reduce((s, x) => s + x.close, 0) + R.projs.reduce((s, x) => s + x.close.net, 0), st.tot.opening + R.invs.reduce((s, x) => s + x.open, 0) + R.projs.reduce((s, x) => s + x.open.net, 0)], true);
      line("سلف مستلمة من أطراف ذات علاقة", [R.loansClose, R.loansOpen]);
      cls.forEach(c => line("صافي الأصول " + (c === "U" ? "غير المقيدة" : "المقيدة — " + c), [R.naClose[c], R.naOpen[c]]));
      line("إجمالي صافي الأصول", [R.sumC(R.naClose), R.sumC(R.naOpen)], true);
      rows.push([]);
      H("قائمة الأنشطة");
      rows.push(["البيان"].concat(cls.map(c => c === "U" ? "غير مقيدة" : c)).concat(["الإجمالي"]).map(x => C(x, XS.HEAD)));
      const tl = (lbl, x, tot) => line(lbl, cls.map(c => x[c] || 0).concat([cls.reduce((s, c) => s + (x[c] || 0), 0)]), tot);
      Object.keys(R.rev).forEach(l => tl(l, R.rev[l]));
      if (R.invs.length) tl("أرباح ومكاسب الاستثمار", R.gains);
      if (Object.values(R.adj).some(v => Math.abs(v) > 0.004)) tl("تسويات أرصدة بين السنوات", R.adj);
      Object.keys(R.exp).forEach(l => { const x = {}; cls.forEach(c => { x[c] = -(R.exp[l][c] || 0); }); tl("(مصروف) " + l, x); });
      tl("تحويلات بين فئات صافي الأصول", R.xfer);
      tl("التغير في صافي الأصول", R.change, true);
      rows.push([]);
      H("قائمة التدفقات النقدية");
      const Fl = R.flows;
      [["مقبوضات تشغيلية", Fl.opRec], ["مدفوعات تشغيلية", -Fl.opPay], ["تسويات أرصدة", Fl.adj], ["المحوَّل إلى المحافظ الاستثمارية", -Fl.invDep], ["المسترد من المحافظ", Fl.invWd], ["مدفوعات المشاريع (أعمال تحت التنفيذ)", -Fl.capex], ["سلف مستلمة", Fl.loanIn], ["سداد سلف", -Fl.loanOut]].forEach(([l, v]) => line(l, [v]));
      line("النقد في بداية الفترة", [st.tot.opening]); line("النقد في نهاية الفترة", [st.tot.closing], true);
      const sheet = { name: "القوائم الرسمية", cols: [46].concat(Array(W - 1).fill(18)), rows, heights: t.heights, merges: t.merges };
      const sheets = [sheet, sheetSummary(st, ent, "قائمة الأرصدة النقدية بالحسابات"), sheetReceiptsPayments(st, ent), sheetMonthly(st, ent, "الحركة الشهرية")];
      if (o.ofAppendix) sheets.push(sheetAllTx(st, ent));
      saveBlobFile(buildXlsxBlob(sheets), `القوائم_المالية_الرسمية_${st.L.file}${o.isDraft ? "_مسودة" : ""}.xlsx`);
      showPortalToast("✅ تم تجهيز ملف القوائم المالية الرسمية (Excel)");
    } catch (e) { console.error(e); showPortalToast("⚠️ تعذر إنشاء ملف Excel"); }
  };
})();

// ===== إضافات (2) =====
// رقم مرجع لكل مساهم + الآيبان — حملات التبرع (صفحة عامة) — مقارنة السنوات — المصروفات المتكررة
// الخطط السنوية للجان واعتمادها — التقرير السنوي للجمعية العمومية — تقويم الأسرة (.ics) — سجل المتطوعين
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const r2 = v => Math.round(Number(v || 0) * 100) / 100;
  const money = n => fmtNum(r2(n));
  const SITE = "https://portal.alshuaibi.family/";
  const P = window.PLUS = { tab: "plan", plans: null, vols: null };
  const S = () => portalSettings || {};
  const gFmt = g => g ? String(g).split("-").reverse().join("/") : "—";
  const isTransfer = t => /تحويل/.test(String(t.type || "")) || catOf(t) === CAT_TRANSFER || (t.rev > 0 && revCatOf(t) === CAT_TRANSFER);
  const isOpen = t => /رصيد افتتاحي/.test(String(t.type || ""));

  function sheet(html, wide) {
    let m = $("plModal");
    if (!m) { m = document.createElement("div"); m.id = "plModal"; m.className = "evr-nm-bg"; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
    m.innerHTML = `<div class="evr-nm${wide ? " tl-wide" : ""}">${html}</div>`;
    return m;
  }
  window.plClose = () => { const m = $("plModal"); if (m) m.remove(); };
  const flash = (id, txt, bad) => { const m = $(id); if (m) { m.className = "evr-nm-msg " + (bad ? "bad" : "ok"); m.textContent = txt; } };
  const print = (title, sub, body, meta) => evrOpenPrint(auOfficialDoc(title, sub, meta || `<strong>تاريخ الإصدار:</strong> ${new Date().toLocaleDateString("ar-SA-u-ca-gregory")}`, body, "اللجنة المالية"));

  // ---------- التاريخ الهجري ----------
  function hijriOf(g) {
    try {
      const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" }).formatToParts(new Date(g + "T12:00:00Z"));
      const v = k => Number((p.find(x => x.type === k) || {}).value);
      return { y: v("year"), m: v("month"), d: v("day") };
    } catch (e) { return null; }
  }
  const pad = n => String(n).padStart(2, "0");

  // ======================================================================
  // 1) رقم مرجع ثابت لكل شخص + بيانات التحويل
  // ======================================================================
  const REF_AB = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const nk = s => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();
  window.payRef = (name, branch) => {
    let h = 2166136261; const s = nk(name) + "|" + nk(branch);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    let o = ""; for (let i = 0; i < 5; i++) { o += REF_AB[h % 32]; h = Math.floor(h / 32); if (i === 2) h ^= 0x5bd1e995 >>> 7; }
    return "SH" + o;
  };
  const payOn = () => { const p = S().pay || {}; return !!p.iban && p.refs !== false; };
  window.payRefTag = p => payOn() ? ` — المرجع ${payRef(p.name, p.branch)}` : "";
  window.payFooter = () => {
    const p = S().pay || {}; if (!p.iban) return "";
    return `\n\n💳 للتحويل${p.bank ? " (" + p.bank + ")" : ""}${p.holder ? " باسم " + p.holder : ""}:\n${p.iban}` + (p.refs !== false ? "\n📌 اكتب رقم المرجع المذكور بجانب اسمك في بيان التحويل ليُسجَّل باسمك مباشرة." : "");
  };
  function refMap() {
    const m = {};
    ((nonContrib && nonContrib.people) || []).forEach(p => { m[payRef(p.name, p.branch)] = p; });
    return m;
  }
  window.plPay = () => {
    const p = S().pay || {};
    sheet(`<h3>💳 بيانات التحويل ورقم المرجع</h3><p class="evr-nm-o">تظهر في رسائل التذكير وصفحات حملات التبرع. ويحصل كل مساهم على <b>رقم مرجع ثابت</b> (مثل SH7K2QD) يكتبه في بيان التحويل، فتتعرّف عليه «مطابقة كشف البنك» تلقائياً.</p>
      <div class="evr-nm-g"><label class="evr-nm-f" style="grid-column:1/-1"><span>رقم الآيبان (IBAN)</span><input class="rec-input" id="pyIban" dir="ltr" value="${E(p.iban || "")}" placeholder="SA0000000000000000000000"></label>
      <label class="evr-nm-f"><span>البنك</span><input class="rec-input" id="pyBank" value="${E(p.bank || "")}"></label><label class="evr-nm-f"><span>اسم صاحب الحساب</span><input class="rec-input" id="pyHolder" value="${E(p.holder || "")}"></label></div>
      <label class="evr-nm-c" style="margin-top:10px;display:flex;gap:8px;align-items:center;font-weight:800;"><input type="checkbox" id="pyRefs" ${p.refs !== false ? "checked" : ""}> إضافة رقم المرجع بجانب كل اسم في رسائل التذكير</label>
      <div class="evr-nm-msg" id="pyMsg"></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="plPaySave()">💾 حفظ</button><button type="button" class="btn-action btn-outline" onclick="plRefs()">🔖 أرقام المراجع</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`);
  };
  window.plPaySave = () => {
    const iban = $("pyIban").value.replace(/\s+/g, "").toUpperCase();
    if (iban && !/^SA\d{22}$/.test(iban)) { flash("pyMsg", "رقم الآيبان السعودي يبدأ بـ SA ويليه 22 رقماً.", true); return; }
    saveSettings({ pay: { iban, bank: $("pyBank").value.trim(), holder: $("pyHolder").value.trim(), refs: $("pyRefs").checked } });
    flash("pyMsg", "✅ تم الحفظ");
  };
  window.plRefs = () => {
    const y = activeYear, ppl = ((nonContrib && nonContrib.people) || []).slice().sort((a, b) => arCmp(a.branch, b.branch) || arCmp(a.name, b.name));
    P.refRows = ppl.map(p => [p.branch, p.name, payRef(p.name, p.branch), (p.years || {})[y] === true ? "غير مساهم" : (p.years || {})[y] === false ? "مساهم" : "—"]);
    sheet(`<h3>🔖 أرقام المراجع</h3><p class="evr-nm-o">رقم ثابت لكل اسم في قائمة المساهمين/غير المساهمين لا يتغيّر بين السنوات.</p>
      <input class="rec-input" placeholder="🔍 بحث بالاسم أو الرقم" oninput="plRefFilter(this.value)" style="margin-bottom:8px;">
      <div class="tl-tw" style="max-height:55vh;"><table class="tl-t" id="plRefT"><thead><tr><th>الفرع</th><th>الاسم</th><th>المرجع</th><th>${y}هـ</th></tr></thead><tbody>${P.refRows.map(r => `<tr><td>${E(r[0])}</td><td>${E(r[1])}</td><td class="c" dir="ltr"><b>${r[2]}</b></td><td class="c">${r[3]}</td></tr>`).join("")}</tbody></table></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="plRefsXlsx()">📥 Excel</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`, true);
  };
  window.plRefFilter = q => { q = nk(q).toUpperCase(); document.querySelectorAll("#plRefT tbody tr").forEach((tr, i) => { const r = P.refRows[i]; tr.style.display = !q || nk(r[1]).includes(q) || r[2].includes(q) || nk(r[0]).includes(q) ? "" : "none"; }); };
  window.plRefsXlsx = () => loadSheetJS(() => { const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet([["الفرع", "الاسم", "رقم المرجع", "حالة " + activeYear]].concat(P.refRows)); ws["!cols"] = [{ wch: 18 }, { wch: 40 }, { wch: 12 }, { wch: 12 }]; wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "المراجع"); XLSX.writeFile(wb, "أرقام_المراجع.xlsx"); });

  // ---------- التعرّف على المرجع في كشف البنك ----------
  const origBankRun = window.tlBankRun;
  if (typeof origBankRun === "function") window.tlBankRun = function () {
    origBankRun();
    const R = window.TOOLS && TOOLS.bkRes, out = $("tlBkOut"); if (!R || !out) return;
    const M = refMap(), hits = [];
    R.st.forEach(s => { const m = String(s.d || "").toUpperCase().match(/SH[2-9A-HJ-NP-Z]{5}/); if (m && M[m[0]] && s.amt > 0) hits.push({ s, p: M[m[0]], ref: m[0] }); });
    P.bkHits = hits; if (!hits.length) return;
    const box = document.createElement("div"), Y = activeYear;
    const act = (h, i) => h.s.match ? (((h.p.years || {})[Y] === true) ? `<small class="tl-muted">مطابقة لحركة: ${E(h.s.match.d)}</small><br><button type="button" class="btn-action btn-outline att-btn" onclick="plBkMark(${i})">✔ اعتباره مساهماً</button>` : `<span class="tl-s ok">✅ مسجلة</span>`) : `<button type="button" class="btn-action btn-green att-btn" onclick="plBkAdd(${i})">➕ تسجيل مساهمة</button>`;
    box.innerHTML = `<div class="evn-sub">🔖 تحويلات تحمل رقم مرجع مساهم (${hits.length})</div><div class="tl-tw"><table class="tl-t"><thead><tr><th>التاريخ</th><th>المساهم</th><th>المبلغ</th><th></th></tr></thead><tbody>${hits.map((h, i) => `<tr><td class="c">${gFmt(h.s.g)}</td><td>${E(h.p.name)}<br><small class="tl-muted">${E(h.p.branch)} · ${h.ref}</small></td><td class="n pos">${fmtNum(h.s.amt)}</td><td class="c" id="plBkA${i}">${act(h, i)}</td></tr>`).join("")}</tbody></table></div>
      <p class="tl-hint">💡 «تسجيل مساهمة» يضيف الحركة إلى كشف الإيرادات في شهرها الهجري ويحوّل الشخص إلى «مساهم» لسنة ${Y}هـ.</p>`;
    out.insertBefore(box, out.children[2] || null);
  };
  window.plBkMark = i => {
    const h = (P.bkHits || [])[i]; if (!h) return;
    h.p.years = h.p.years || {}; h.p.years[activeYear] = false; try { ncSave(); } catch (e) {}
    const c = $("plBkA" + i); if (c) c.innerHTML = '<span class="tl-s ok">✅ صار مساهماً</span>';
  };
  window.plBkAdd = i => {
    const h = (P.bkHits || [])[i]; if (!h) return;
    const hj = hijriOf(h.s.g); if (!hj) { alert("تعذّر تحويل التاريخ إلى هجري."); return; }
    if (String(hj.y) !== String(activeYear)) { alert(`تاريخ التحويل يقع في سنة ${hj.y}هـ، والسنة المفتوحة ${activeYear}هـ — سجّله يدوياً.`); return; }
    const month = HIJRI_MONTHS_LIST[hj.m - 1], acc = ($("tlBkAcc") || {}).value || "المساهمات و الدعم";
    if (h.s.match) return;
    if (!confirm(`تسجيل مساهمة ${fmtNum(h.s.amt)} ر.س من ${h.p.name}\nبتاريخ ${hj.y}/${pad(hj.m)}/${pad(hj.d)}هـ في حساب «${acc}»؟`)) return;
    txData[month] = txData[month] || [];
    txData[month].push({ id: Date.now(), gDate: h.s.g, hDate: `${hj.y}/${pad(hj.m)}/${pad(hj.d)}`, desc: `المساهمة السنوية من ${h.p.name} (المرجع ${h.ref})`, type: "مساهمة", rev: h.s.amt, exp: 0, account: acc });
    h.p.years = h.p.years || {}; h.p.years[activeYear] = false;
    saveTxAndFin(); try { ncSave(); } catch (e) {}
    const c = $("plBkA" + i); if (c) c.innerHTML = '<span class="tl-s ok">✅ سُجّلت</span>';
  };

  // ======================================================================
  // 2) حملات التبرع
  // ======================================================================
  const campUrl = c => SITE + "campaign/?id=" + encodeURIComponent(c.id);
  function campRaised(c) {
    let raised = 0, n = 0;
    PORTAL_YEARS.forEach(y => { const src = portalYearSource(y); if (!src || !src.txData) return; HIJRI_MONTHS_LIST.forEach(m => (src.txData[m] || []).forEach(t => {
      if (t.account !== c.account || !(Number(t.rev) > 0) || isOpen(t) || /تحويل/.test(String(t.type || ""))) return;
      if (c.from && t.gDate && String(t.gDate) < c.from) return; raised += Number(t.rev); n++;
    })); });
    return { raised: r2(raised + Number(c.extra || 0)), n };
  }
  window.plCamps = () => {
    const L = S().campaigns || [];
    sheet(`<h3>📣 حملات التبرع</h3><p class="evr-nm-o">لكل حملة صفحة عامة برابط وباركود، تعرض الهدف وما جُمع (يُحسب تلقائياً من إيرادات الحساب المختار) مع شريط تقدّم ورقم الآيبان — بدون أسماء أو مبالغ أفراد.</p>
      ${L.length ? L.map((c, i) => { const R = campRaised(c), pct = c.target ? Math.min(100, Math.round(R.raised / c.target * 100)) : 0;
        return `<div class="tl-nc" style="flex-wrap:wrap;"><div style="flex:1;min-width:180px;"><b>${E(c.title)}</b> ${c.active === false ? '<span class="tl-s warn">موقوفة</span>' : '<span class="tl-s ok">منشورة</span>'}<br><small class="tl-muted">${E(c.account)} · جُمع ${money(R.raised)}${c.target ? ` من ${money(c.target)} (${pct}%)` : ""}</small>
        <div style="height:8px;background:#EEE7D2;border-radius:9px;margin-top:6px;overflow:hidden;"><div style="height:100%;width:${c.target ? pct : 100}%;background:linear-gradient(90deg,#C9A646,#2F5233);"></div></div></div>
        <div class="tl-nc-a"><button type="button" class="btn-action btn-outline att-btn" onclick="plCampShare(${i})">🔗 الرابط</button><button type="button" class="btn-action btn-outline att-btn" onclick="plCampEdit(${i})">✏️</button></div></div>`; }).join("") : '<div class="tl-muted" style="padding:10px 0;">لا توجد حملات بعد.</div>'}
      ${(S().pay || {}).iban ? "" : '<p class="tl-hint">💡 أضف رقم الآيبان من «بيانات التحويل» ليظهر في صفحة الحملة.</p>'}
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="plCampEdit(-1)">➕ حملة جديدة</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`);
  };
  window.plCampEdit = i => {
    const L = S().campaigns || [], c = i >= 0 ? L[i] : { id: "c" + Date.now().toString(36), title: "", desc: "", target: "", account: "المساهمات و الدعم", from: new Date().toISOString().slice(0, 10), end: "", extra: 0, active: true };
    const accs = allAccountNames();
    sheet(`<h3>${i >= 0 ? "✏️ تعديل الحملة" : "➕ حملة تبرع جديدة"}</h3>
      <label class="evr-nm-f"><span>عنوان الحملة</span><input class="rec-input" id="cpT" value="${E(c.title)}" placeholder="مثال: مشروع مجلس الأسرة الجديد"></label>
      <label class="evr-nm-f" style="margin-top:8px;"><span>نبذة</span><textarea class="rec-input" id="cpD" rows="3">${E(c.desc)}</textarea></label>
      <div class="evr-nm-g" style="margin-top:8px;"><label class="evr-nm-f"><span>المبلغ المستهدف (ر.س)</span><input class="rec-input" id="cpG" type="number" min="0" value="${E(c.target)}"></label>
      <label class="evr-nm-f"><span>الحساب الذي تُحسب منه التبرعات</span><select class="rec-input" id="cpA">${accs.map(a => `<option ${a === c.account ? "selected" : ""}>${E(a)}</option>`).join("")}</select></label>
      <label class="evr-nm-f"><span>تُحسب التبرعات من تاريخ</span><input class="rec-input" id="cpF" type="date" value="${E(c.from)}"></label><label class="evr-nm-f"><span>نهاية الحملة (اختياري)</span><input class="rec-input" id="cpE" type="date" value="${E(c.end || "")}"></label>
      <label class="evr-nm-f"><span>مبالغ إضافية خارج الحساب (ر.س)</span><input class="rec-input" id="cpX" type="number" value="${E(c.extra || 0)}"></label>
      <label class="evr-nm-f"><span>الحالة</span><select class="rec-input" id="cpS"><option value="1">منشورة</option><option value="0" ${c.active === false ? "selected" : ""}>موقوفة</option></select></label></div>
      <label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-weight:700;"><input type="checkbox" id="cpH" ${c.hideIban ? "checked" : ""}> إخفاء رقم الآيبان في صفحة الحملة</label>
      <p class="tl-hint">💡 إن كان الحساب يستقبل إيرادات أخرى غير الحملة، فاجعل تاريخ البداية يوم إطلاقها، أو خصّص للحملة حساباً مستقلاً.</p>
      <div class="evr-nm-msg" id="cpMsg"></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="plCampSave(${i},'${c.id}')">💾 حفظ</button>${i >= 0 ? `<button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="plCampDel(${i})">🗑️ حذف</button>` : ""}<button type="button" class="btn-action btn-outline" onclick="plCamps()">رجوع</button></div>`);
  };
  window.plCampSave = (i, id) => {
    const title = $("cpT").value.trim(); if (!title) { flash("cpMsg", "اكتب عنوان الحملة", true); return; }
    const c = { id, title, desc: $("cpD").value.trim(), target: Number($("cpG").value) || 0, account: $("cpA").value, from: $("cpF").value, end: $("cpE").value, extra: Number($("cpX").value) || 0, active: $("cpS").value === "1", hideIban: $("cpH").checked };
    const L = (S().campaigns || []).slice(); if (i >= 0) L[i] = c; else L.push(c);
    saveSettings({ campaigns: L }); plCamps();
  };
  window.plCampDel = i => { if (!confirm("حذف الحملة؟ (لا يؤثر على الحركات المالية)")) return; const L = (S().campaigns || []).slice(); L.splice(i, 1); saveSettings({ campaigns: L }); plCamps(); };
  window.plCampShare = i => {
    const c = (S().campaigns || [])[i]; if (!c) return; const u = campUrl(c);
    sheet(`<h3>🔗 ${E(c.title)}</h3><div style="text-align:center;margin:8px 0;">${window.qrSvg ? qrSvg(u, { ec: "M" }).replace("<svg", '<svg style="width:200px;height:200px"') : ""}</div>
      <input class="rec-input" dir="ltr" readonly value="${E(u)}" onclick="this.select()"><div class="evr-nm-msg" id="cpSh"></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="copyText('${u}').then(o=>{document.getElementById('cpSh').textContent=o?'✅ نُسخ الرابط':''})">📋 نسخ</button>
      <button type="button" class="btn-action btn-green" onclick="window.open('https://wa.me/?text='+encodeURIComponent(${JSON.stringify(c.title + " — أسرة الشعيبي بالأحساء\nساهم معنا: ")}+'${u}'),'_blank')">💬 واتساب</button>
      <a class="btn-action btn-outline" href="${u}" target="_blank" rel="noopener">👁️ معاينة</a><button type="button" class="btn-action btn-outline" onclick="plCamps()">رجوع</button></div>`);
  };

  // ======================================================================
  // 3) مقارنة السنوات
  // ======================================================================
  function yearFig(y) {
    const src = portalYearSource(y); if (!src || !src.txData) return null;
    const o = { y, rev: 0, exp: 0, revBy: {}, expBy: {}, nRev: 0, nExp: 0, br: {}, ob: 0, co: 0 };
    HIJRI_MONTHS_LIST.forEach(m => (src.txData[m] || []).forEach(t => {
      if (isOpen(t) || isTransfer(t)) return;
      const rv = Number(t.rev || 0), ex = Number(t.exp || 0);
      if (rv > 0) { o.rev += rv; o.nRev++; const k = revCatOf(t); o.revBy[k] = (o.revBy[k] || 0) + rv; }
      if (ex > 0) { o.exp += ex; o.nExp++; const k = catOf(t); o.expBy[k] = (o.expBy[k] || 0) + ex; }
    }));
    ((src.contribData || {}).branchesSummary || []).forEach(b => { o.br[b.name] = b; o.ob += Number(b.obligated || 0); o.co += Number(b.contributors || 0); });
    return o;
  }
  function cmpHtml(a, b, forPrint) {
    const d = (x, y, int) => { const v = r2(y - x), p = x ? Math.round((y - x) / Math.abs(x) * 100) : null; return `<td class="n ${v < 0 ? "neg" : "pos"}">${v > 0 ? "+" : ""}${int ? fmtInt(v) : fmtNum(v)}${p !== null ? ` <small>(${p > 0 ? "+" : ""}${p}%)</small>` : ""}</td>`; };
    const pc = (c, o) => o ? Math.round(c / o * 100) + "%" : "—";
    const rows = (A, B) => [...new Set(Object.keys(A).concat(Object.keys(B)))].sort((x, y) => (B[y] || A[y] || 0) - (B[x] || A[x] || 0)).map(k => `<tr><td>${E(k)}</td><td class="n">${fmtNum(r2(A[k] || 0))}</td><td class="n">${fmtNum(r2(B[k] || 0))}</td>${d(A[k] || 0, B[k] || 0)}</tr>`).join("");
    const brs = [...new Set(Object.keys(a.br).concat(Object.keys(b.br)))].sort(arCmp);
    const T = (h, body) => `<div class="tl-tw"><table class="tl-t"><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
    return `${forPrint ? "<h3>الملخص</h3>" : '<div class="evn-sub">📊 الملخص</div>'}${T(["البند", a.y + "هـ", b.y + "هـ", "التغيّر"], `<tr><td>إجمالي المقبوضات</td><td class="n">${fmtNum(r2(a.rev))}</td><td class="n">${fmtNum(r2(b.rev))}</td>${d(a.rev, b.rev)}</tr>
        <tr><td>إجمالي المدفوعات</td><td class="n">${fmtNum(r2(a.exp))}</td><td class="n">${fmtNum(r2(b.exp))}</td>${d(a.exp, b.exp)}</tr>
        <tr><td>صافي السنة</td><td class="n">${fmtNum(r2(a.rev - a.exp))}</td><td class="n">${fmtNum(r2(b.rev - b.exp))}</td>${d(a.rev - a.exp, b.rev - b.exp)}</tr>
        <tr><td>عدد الملزمين بالمساهمة</td><td class="n">${fmtInt(a.ob)}</td><td class="n">${fmtInt(b.ob)}</td>${d(a.ob, b.ob, 1)}</tr>
        <tr><td>عدد المساهمين</td><td class="n">${fmtInt(a.co)} (${pc(a.co, a.ob)})</td><td class="n">${fmtInt(b.co)} (${pc(b.co, b.ob)})</td>${d(a.co, b.co, 1)}</tr>`)}
      ${forPrint ? "<h3>المقبوضات حسب النوع</h3>" : '<div class="evn-sub">💰 المقبوضات حسب النوع</div>'}${T(["النوع", a.y + "هـ", b.y + "هـ", "التغيّر"], rows(a.revBy, b.revBy))}
      ${forPrint ? "<h3>المدفوعات حسب البند</h3>" : '<div class="evn-sub">💸 المدفوعات حسب البند</div>'}${T(["البند", a.y + "هـ", b.y + "هـ", "التغيّر"], rows(a.expBy, b.expBy))}
      ${brs.length ? (forPrint ? "<h3>نسبة المساهمة حسب الفروع</h3>" : '<div class="evn-sub">👥 نسبة المساهمة حسب الفروع</div>') + T(["الفرع", a.y + "هـ", b.y + "هـ", "التغيّر (نقطة)"], brs.map(k => { const x = a.br[k] || {}, y = b.br[k] || {}, px = x.obligated ? x.contributors / x.obligated * 100 : null, py = y.obligated ? y.contributors / y.obligated * 100 : null;
        return `<tr><td>${E(k)}</td><td class="c">${px === null ? "—" : `${Math.round(px)}% <small>(${x.contributors}/${x.obligated})</small>`}</td><td class="c">${py === null ? "—" : `${Math.round(py)}% <small>(${y.contributors}/${y.obligated})</small>`}</td><td class="n ${px !== null && py !== null && py < px ? "neg" : "pos"}">${px !== null && py !== null ? (py - px > 0 ? "+" : "") + Math.round(py - px) : "—"}</td></tr>`; }).join("")) : ""}
      <p class="tl-muted">* الأرقام بدون الأرصدة الافتتاحية والتحويلات بين الحسابات. ${String(b.y) === String(activeYear) ? `سنة ${b.y}هـ ما زالت مفتوحة (حتى اليوم).` : ""}</p>`;
  }
  window.plCompare = () => {
    const ys = PORTAL_YEARS.slice().sort(); if (ys.length < 2) { alert("تحتاج سنتين محمّلتين على الأقل للمقارنة."); return; }
    const a = yearFig(ys[ys.length - 2]), b = yearFig(ys[ys.length - 1]); if (!a || !b) { alert("بيانات إحدى السنتين غير محمّلة."); return; }
    P.cmp = [a, b];
    sheet(`<h3>📊 مقارنة ${a.y}هـ و ${b.y}هـ</h3>${cmpHtml(a, b)}<div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="plComparePrint()">🖨️ طباعة / PDF</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`, true);
  };
  window.plComparePrint = () => { const [a, b] = P.cmp; print("مقارنة السنتين الماليتين", `${a.y}هـ و ${b.y}هـ`, cmpHtml(a, b, true)); };

  // ======================================================================
  // 4) المصروفات المتكررة
  // ======================================================================
  const REC_DEF = [
    { n: "فاتورة الكهرباء", k: "كهرباء" }, { n: "فاتورة المياه", k: "مياه" }, { n: "أتعاب المصمم", k: "مصمم" },
    { n: "إعالة العوائل المحتاجة", k: "إعالة" }, { n: "النظافة والحراسة", k: "نظافة|تنظيف|الحارس" }, { n: "الإنترنت والاتصالات", k: "انترنت|إنترنت|اتصالات|جوال" }
  ];
  const recGroups = () => (S().recurring && S().recurring.length ? S().recurring : REC_DEF);
  function recCalc() {
    const G = recGroups().map(g => ({ n: g.n, re: new RegExp(g.k), m: {} })), hj = hijriOf(new Date().toISOString().slice(0, 10));
    const yrs = PORTAL_YEARS.slice().sort(), rows = [];
    yrs.forEach(y => { const src = portalYearSource(y); if (!src || !src.txData) return; HIJRI_MONTHS_LIST.forEach((m, mi) => {
      const k = y + "-" + pad(mi + 1); if (hj && (Number(y) > hj.y || (Number(y) === hj.y && mi + 1 > hj.m))) return; rows.push({ k, y, m });
      (src.txData[m] || []).forEach(t => { const ex = Number(t.exp || 0); if (!(ex > 0) || isTransfer(t) || /^رسوم تحويل/.test(t.desc || "")) return; const g = G.find(g => g.re.test(String(t.desc || ""))); if (g) g.m[k] = (g.m[k] || 0) + ex; });
    }); });
    G.forEach(g => {
      const ks = rows.map(r => r.k), have = ks.filter(k => g.m[k]); g.total = have.reduce((s, k) => s + g.m[k], 0); g.n = g.n; g.count = have.length;
      if (!have.length) { g.missing = []; g.spikes = []; return; }
      const first = ks.indexOf(have[0]); g.missing = ks.slice(first).filter(k => !g.m[k]);
      const v = have.map(k => g.m[k]).sort((a, b) => a - b), med = v[Math.floor(v.length / 2)]; g.avg = g.total / have.length;
      g.spikes = have.filter(k => v.length >= 3 && g.m[k] > med * 1.5 && g.m[k] - med > 100);
    });
    return { G, rows };
  }
  const mName = k => { const [y, m] = k.split("-"); return HIJRI_MONTHS_LIST[Number(m) - 1] + " " + y; };
  window.plRecurring = () => {
    const R = recCalc(); P.rec = R;
    const last = R.rows.slice(-12);
    sheet(`<h3>🔁 متابعة المصروفات المتكررة</h3><p class="evr-nm-o">يجمع المصروفات الدورية حسب كلمات في البيان، ويكشف <b>الأشهر التي لم تُسدَّد فيها</b> و<b>الارتفاع غير المعتاد</b> (أكثر من مرة ونصف من المعتاد).</p>
      ${R.G.map(g => `<div class="tl-item ${g.missing && g.missing.length ? "warn" : "info"}" style="margin-top:8px;"><b>${E(g.n)}</b> <small class="tl-muted">— ${g.count ? `${g.count} شهر · متوسط ${money(g.avg)} ر.س · الإجمالي ${money(g.total)}` : "لا توجد حركات مطابقة"}</small>
        ${g.missing && g.missing.length ? `<div style="color:#B54708;font-weight:700;margin-top:4px;">⚠️ لم يُسجَّل سداد في: ${g.missing.slice(-8).map(mName).join("، ")}${g.missing.length > 8 ? ` (+${g.missing.length - 8})` : ""}</div>` : ""}
        ${g.spikes && g.spikes.length ? `<div style="color:#B42318;font-weight:700;margin-top:4px;">📈 ارتفاع غير معتاد: ${g.spikes.map(k => `${mName(k)} (${money(g.m[k])})`).join("، ")}</div>` : ""}</div>`).join("")}
      <div class="evn-sub">آخر 12 شهراً</div><div class="tl-tw"><table class="tl-t"><thead><tr><th>البند</th>${last.map(r => `<th>${E(r.m)}<br><small>${r.y}</small></th>`).join("")}</tr></thead><tbody>${R.G.map(g => `<tr><td>${E(g.n)}</td>${last.map(r => `<td class="n" style="${!g.m[r.k] && g.missing && g.missing.includes(r.k) ? "background:#FFF4E5" : g.spikes && g.spikes.includes(r.k) ? "background:#FDECEA" : ""}">${g.m[r.k] ? fmtInt(Math.round(g.m[r.k])) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <details style="margin-top:10px;"><summary style="font-weight:800;cursor:pointer;">⚙️ تعديل البنود والكلمات</summary><p class="tl-muted">سطر لكل بند: الاسم = كلمات البحث مفصولة بـ |</p>
      <textarea class="rec-input" id="recCfg" rows="6" dir="rtl">${E(recGroups().map(g => g.n + " = " + g.k).join("\n"))}</textarea><div class="evr-nm-a" style="margin-top:6px;"><button type="button" class="btn-action btn-outline" onclick="plRecSave()">💾 حفظ البنود</button><button type="button" class="btn-action btn-outline" onclick="plRecSave(true)">↺ الافتراضي</button></div></details>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`, true);
  };
  window.plRecSave = def => {
    let L = [];
    if (!def) { L = $("recCfg").value.split("\n").map(s => s.split("=")).filter(p => p.length >= 2 && p[0].trim() && p[1].trim()).map(p => ({ n: p[0].trim(), k: p.slice(1).join("=").trim().replace(/[.*+?^${}()[\]\\]/g, "") }));
      if (!L.length) { alert("اكتب بنداً واحداً على الأقل."); return; } }
    saveSettings({ recurring: L }); plRecurring();
  };

  // ======================================================================
  // 5) الخطط السنوية للجان
  // ======================================================================
  const PST = { draft: ["مسودة", "#667085"], submitted: ["بانتظار الاعتماد", "#B54708"], approved: ["معتمدة", "#1E6B3A"], returned: ["أُعيدت للتعديل", "#B54708"], rejected: ["مرفوضة", "#B42318"] };
  const stTag = s => `<span class="pl-st" style="background:${PST[s][1]}1A;color:${PST[s][1]};border-color:${PST[s][1]}55">${PST[s][0]}</span>`;
  async function planLoad() { const out = await reqCall({ action: "planList", year: activeYear }); P.plans = out; return out; }
  async function planRender() {
    const box = $("pl_plan"); box.innerHTML = '<div class="tl-muted" style="padding:14px;">⏳ جارٍ التحميل...</div>';
    let D; try { D = await planLoad(); } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; }
    if (D.budgets && isAdmin) { const all = Object.assign({}, S().comBudgets || {}); all[activeYear] = Object.assign({}, all[activeYear] || {}, D.budgets); portalSettings.comBudgets = all; }
    const mineCom = D.committee, myPlan = D.list.find(p => mineCom && comKey(p.committee) === comKey(mineCom));
    const total = D.list.filter(p => p.status === "approved").reduce((s, p) => s + Number(p.approvedTotal || 0), 0);
    box.innerHTML = `<p class="tl-muted">ترفع كل لجنة خطتها لسنة ${activeYear}هـ (الأنشطة وتكلفتها التقديرية)، ويعتمدها رئيس المجلس أو نائبه، فتصبح <b>ميزانية اللجنة</b> تلقائياً في البوابة.</p>
      ${mineCom && !D.all ? "" : `<div class="tl-sum"><span class="tl-s ok">معتمدة ${D.list.filter(p => p.status === "approved").length}</span><span class="tl-s warn">بانتظار الاعتماد ${D.list.filter(p => p.status === "submitted").length}</span><span class="tl-s">إجمالي الميزانيات المعتمدة ${money(total)} ر.س</span></div>`}
      ${mineCom ? `<div class="pl-card"><div class="pl-h"><b>📋 خطة ${E(mineCom)}</b> ${myPlan ? stTag(myPlan.status) : '<span class="tl-muted">لم تُنشأ بعد</span>'}</div>
        ${myPlan && myPlan.decisionNote ? `<div class="tl-item warn" style="margin-top:6px;">ملاحظة ${E(myPlan.decidedBy || "")}: ${E(myPlan.decisionNote)}</div>` : ""}
        <div class="evr-nm-a" style="margin-top:8px;"><button type="button" class="btn-action btn-gold" onclick="plPlanEdit('${E(mineCom)}')">${myPlan ? (["submitted", "approved"].includes(myPlan.status) ? "👁️ عرض الخطة" : "✏️ تعديل الخطة") : "➕ إعداد الخطة"}</button></div></div>` : ""}
      ${D.all ? `<div class="evn-sub">خطط اللجان</div>${D.committees.map(c => { const p = D.list.find(x => comKey(x.committee) === comKey(c));
        return `<div class="pl-row"><div><b>${E(c)}</b> ${p ? stTag(p.status) : '<span class="tl-muted">— لم تُرفع</span>'}<br><small class="tl-muted">${p ? `${p.items.length} نشاط · تقديري ${money(p.total)} ر.س${p.status === "approved" ? ` · المعتمد <b>${money(p.approvedTotal)}</b>` : ""}` : ""}</small></div>
        <div class="tl-nc-a">${p ? `<button type="button" class="btn-action btn-outline att-btn" onclick="plPlanView('${p.id}')">👁️ عرض${p.status === "submitted" && D.canDecide ? " واعتماد" : ""}</button>` : ""}${isAdmin && (!p || !["approved"].includes(p.status)) ? `<button type="button" class="btn-action btn-outline att-btn" onclick="plPlanEdit('${E(c)}')">✏️</button>` : ""}</div></div>`; }).join("")}
        <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="plPlansPrint()">🖨️ طباعة كل الخطط</button></div>` : ""}`;
  }
  function itemsTable(items, edit) {
    const opts = v => `<option value="">—</option>` + HIJRI_MONTHS_LIST.map(m => `<option ${m === v ? "selected" : ""}>${m}</option>`).join("");
    if (!edit) return `<div class="tl-tw"><table class="tl-t"><thead><tr><th>#</th><th>النشاط</th><th>الشهر</th><th>التكلفة</th><th>ملاحظة</th></tr></thead><tbody>${items.map((i, n) => `<tr><td class="c">${n + 1}</td><td>${E(i.t)}</td><td class="c">${E(i.month || "—")}</td><td class="n">${fmtNum(i.cost)}</td><td>${E(i.note || "")}</td></tr>`).join("")}<tr><td colspan="3"><b>الإجمالي</b></td><td class="n"><b>${fmtNum(items.reduce((s, i) => s + Number(i.cost || 0), 0))}</b></td><td></td></tr></tbody></table></div>`;
    return `<div id="plItems">${items.map((i, n) => `<div class="pl-it"><input class="rec-input" placeholder="النشاط" value="${E(i.t)}" data-f="t"><select class="rec-input" data-f="month">${opts(i.month)}</select><input class="rec-input" type="number" min="0" placeholder="التكلفة" value="${E(i.cost || "")}" data-f="cost" oninput="plSum()"><input class="rec-input" placeholder="ملاحظة" value="${E(i.note || "")}" data-f="note"><button type="button" class="pl-x" onclick="this.parentElement.remove();plSum()">✕</button></div>`).join("")}</div>
      <button type="button" class="btn-action btn-outline att-btn" style="margin-top:6px;" onclick="plAddItem()">➕ نشاط</button> <b id="plTot" style="margin-inline-start:10px;"></b>`;
  }
  window.plAddItem = () => { $("plItems").insertAdjacentHTML("beforeend", itemsTable([{ t: "", cost: "" }], true).replace(/^<div id="plItems">|<\/div>\s*<button[\s\S]*$/g, "")); plSum(); };
  window.plSum = () => { const t = [...document.querySelectorAll('#plItems [data-f="cost"]')].reduce((s, x) => s + (Number(x.value) || 0), 0); const e = $("plTot"); if (e) e.textContent = "الإجمالي: " + fmtNum(t) + " ر.س"; };
  const readItems = () => [...document.querySelectorAll("#plItems .pl-it")].map(r => { const o = {}; r.querySelectorAll("[data-f]").forEach(x => o[x.dataset.f] = x.value); o.cost = Number(o.cost) || 0; return o; }).filter(i => i.t.trim());
  window.plPlanEdit = com => {
    const D = P.plans || { list: [] }, p = D.list.find(x => comKey(x.committee) === comKey(com)) || { committee: com, items: [], goals: "", status: "draft" };
    const ro = ["submitted", "approved"].includes(p.status) && !isAdmin;
    P.editCom = com;
    sheet(`<h3>📋 خطة ${E(com)} — ${activeYear}هـ</h3>${p.id ? stTag(p.status) : ""}
      <label class="evr-nm-f" style="margin-top:8px;"><span>الأهداف العامة للسنة</span><textarea class="rec-input" id="plGoals" rows="3" ${ro ? "readonly" : ""}>${E(p.goals || "")}</textarea></label>
      <div class="evn-sub">الأنشطة والتكلفة التقديرية</div>${ro ? itemsTable(p.items) : itemsTable(p.items.length ? p.items : [{ t: "", cost: "" }], true)}
      ${ro ? `<p class="tl-muted">${p.status === "approved" ? "الخطة معتمدة." : "الخطة مرفوعة للاعتماد — لا يمكن تعديلها حتى يُبتّ فيها."}</p>` : ""}
      <div class="evr-nm-msg" id="plMsg"></div>
      <div class="evr-nm-a" style="margin-top:10px;">${ro ? "" : `<button type="button" class="btn-action btn-outline" onclick="plPlanSave(false)">💾 حفظ كمسودة</button><button type="button" class="btn-action btn-gold" onclick="plPlanSave(true)">📤 رفع للاعتماد</button>`}<button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`, true);
    plSum();
  };
  window.plPlanSave = async submit => {
    const items = readItems(); if (submit && !items.length) { flash("plMsg", "أضف نشاطاً واحداً على الأقل", true); return; }
    if (submit && !confirm("رفع الخطة لرئيس المجلس ونائبه للاعتماد؟ لن تتمكن من تعديلها بعد الرفع.")) return;
    flash("plMsg", "⏳ جارٍ الحفظ...");
    try { await reqCall({ action: submit ? "planSubmit" : "planSave", year: activeYear, reopen: isAdmin, plan: { committee: P.editCom, goals: $("plGoals").value, items } }); plClose(); planRender(); }
    catch (e) { flash("plMsg", String(e.message) === "locked" ? "الخطة مرفوعة للاعتماد ولا يمكن تعديلها." : reqErr(e), true); }
  };
  window.plPlanView = id => {
    const D = P.plans, p = D.list.find(x => x.id === id); if (!p) return;
    sheet(`<h3>📋 خطة ${E(p.committee)} — ${p.year}هـ</h3>${stTag(p.status)} <small class="tl-muted">أعدّها ${E(p.by || "")}${p.submittedAt ? " · رُفعت " + gFmt(p.submittedAt.slice(0, 10)) : ""}</small>
      ${p.goals ? `<div class="evn-sub">الأهداف</div><p style="white-space:pre-line;margin:0;">${E(p.goals)}</p>` : ""}<div class="evn-sub">الأنشطة</div>${itemsTable(p.items)}
      ${p.decisionNote ? `<div class="tl-item info" style="margin-top:8px;">قرار ${E(p.decidedBy || "")}: ${E(p.decisionNote)}</div>` : ""}
      ${p.status === "submitted" && D.canDecide ? `<div class="evn-sub">القرار</div><div class="evr-nm-g"><label class="evr-nm-f"><span>الميزانية المعتمدة (ر.س)</span><input class="rec-input" id="plAppr" type="number" value="${p.total}"></label><label class="evr-nm-f"><span>ملاحظة</span><input class="rec-input" id="plNote"></label></div>
        <div class="evr-nm-msg" id="plMsg"></div><div class="evr-nm-a" style="margin-top:8px;"><button type="button" class="btn-action btn-green" onclick="plDecide('${p.id}','approve')">✅ اعتماد</button><button type="button" class="btn-action btn-outline" onclick="plDecide('${p.id}','return')">↩️ إعادة للتعديل</button><button type="button" class="btn-action btn-outline" style="color:#B42318" onclick="plDecide('${p.id}','reject')">✕ رفض</button></div>` : ""}
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-outline" onclick="plPlansPrint('${p.id}')">🖨️ طباعة</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`, true);
  };
  window.plDecide = async (id, decision) => {
    const note = ($("plNote") || {}).value || "";
    if (decision !== "approve" && !note.trim()) { flash("plMsg", "اكتب سبب الإعادة أو الرفض في الملاحظة", true); return; }
    flash("plMsg", "⏳ جارٍ الحفظ...");
    try { await reqCall({ action: "planDecide", id, decision, note, approvedTotal: Number(($("plAppr") || {}).value) || 0 }); plClose(); planRender(); } catch (e) { flash("plMsg", reqErr(e), true); }
  };
  window.plPlansPrint = id => {
    const L = (P.plans.list || []).filter(p => !id || p.id === id); if (!L.length) { alert("لا توجد خطط."); return; }
    const body = L.map(p => `<h3>${hEsc(p.committee)} — ${PST[p.status][0]}${p.status === "approved" ? ` — الميزانية المعتمدة ${fmtNum(p.approvedTotal)} ر.س` : ""}</h3>${p.goals ? `<p><b>الأهداف:</b> ${hEsc(p.goals)}</p>` : ""}${itemsTable(p.items).replace(/class="tl-tw"|class="tl-t"/g, "")}`).join("");
    print(id ? "خطة " + L[0].committee : "الخطط السنوية للجان", `للسنة ${activeYear}هـ`, body);
  };

  // ======================================================================
  // 6) تقويم الأسرة (.ics)
  // ======================================================================
  const AR_M = { "يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "ابريل": 4, "مايو": 5, "يونيو": 6, "يوليو": 7, "أغسطس": 8, "اغسطس": 8, "سبتمبر": 9, "أكتوبر": 10, "اكتوبر": 10, "نوفمبر": 11, "ديسمبر": 12 };
  function parseG(txt) {
    const s = String(txt || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    let m = s.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0];
    m = s.match(/(\d{1,2})\s+(يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر)\s+(\d{4})/); if (m) return `${m[3]}-${pad(AR_M[m[2]])}-${pad(m[1])}`;
    m = s.match(/(\d{1,2})\/(\d{1,2})\/(20\d{2})/); if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
    return "";
  }
  async function calItems() {
    const it = [], add = (g, title, kind, note) => { if (g) it.push({ g, title, kind, note: note || "" }); };
    try { (EVD().list || []).forEach(e => {
      if (e.reg && Array.isArray(e.reg.days) && e.reg.days.length) e.reg.days.forEach(d => add(parseG(d.date), `${e.title} — ${d.label || ""}`.replace(/ — $/, ""), "ev", [(e.reg.info || {}).time, (e.reg.info || {}).loc && (e.reg.info || {}).loc !== "يُعلن لاحقاً" ? "الموقع: " + e.reg.info.loc : ""].filter(Boolean).join(" · ")));
      else add(parseG(e.date), e.title, "ev");
      if (e.reg && e.reg.closeAt) add(parseG(e.reg.closeAt), "آخر موعد للتسجيل: " + e.title, "dl");
    }); } catch (e) {}
    try { if (window.decLoad) { const L = await decLoad(); (L || []).filter(d => d.due && !["done", "cancel"].includes(d.status)).forEach(d => add(String(d.due).slice(0, 10), "موعد تنفيذ قرار: " + d.text, "dec", d.owner ? "المسؤول: " + d.owner : "")); } } catch (e) {}
    try { ((window.AU && AU.svs) || []).forEach(s => { if (s.closeAt || s.deadline) add(parseG(s.closeAt || s.deadline), "نهاية استبيان: " + (s.title || ""), "dl"); }); } catch (e) {}
    (S().campaigns || []).filter(c => c.active !== false && c.end).forEach(c => add(c.end, "نهاية حملة: " + c.title, "dl"));
    (S().calendar || []).forEach(c => add(c.g, c.title, "x", c.note));
    return it.sort((a, b) => a.g.localeCompare(b.g));
  }
  window.plCalItems = calItems;
  const KIND = { ev: ["🎉", "فعالية"], dec: ["📌", "قرار"], dl: ["⏳", "موعد نهائي"], x: ["📅", "مناسبة"] };
  async function calRender() {
    const box = $("pl_cal"); box.innerHTML = '<div class="tl-muted" style="padding:14px;">⏳ جارٍ التحميل...</div>';
    const L = await calItems(), today = new Date().toISOString().slice(0, 10); P.cal = L;
    const up = L.filter(x => x.g >= today), past = L.filter(x => x.g < today).slice(-5).reverse();
    const hj = g => { const h = hijriOf(g); return h ? `${h.d} ${HIJRI_MONTHS_LIST[h.m - 1]} ${h.y}هـ` : ""; };
    const wd = g => new Date(g + "T12:00:00").toLocaleDateString("ar-SA-u-ca-gregory", { weekday: "long" });
    const card = (x, i, old) => `<div class="pl-cal${old ? " old" : ""}"><div class="pl-cal-d"><b>${Number(x.g.slice(8))}</b><small>${new Date(x.g + "T12:00:00").toLocaleDateString("ar-SA-u-ca-gregory", { month: "short" })}</small></div>
      <div style="flex:1;"><div><b>${KIND[x.kind][0]} ${E(x.title)}</b></div><small class="tl-muted">${wd(x.g)} · ${hj(x.g)} · ${gFmt(x.g)}م${x.g > today ? ` · بعد ${Math.round((Date.parse(x.g) - Date.parse(today)) / 86400000)} يوماً` : x.g === today ? " · <b>اليوم</b>" : ""}${x.note ? "<br>" + E(x.note) : ""}</small></div>
      ${old ? "" : `<button type="button" class="pl-ics" title="إضافة لتقويم الجوال" onclick="plIcs(${L.indexOf(x)})">📲</button>`}</div>`;
    box.innerHTML = `<p class="tl-muted">مواعيد الأسرة في مكان واحد: الفعاليات ومواعيد التسجيل وقرارات المجلس ونهاية الحملات والاستبيانات. اضغط 📲 لإضافة موعد إلى تقويم جوالك، أو نزّل التقويم كاملاً.</p>
      <div class="evr-nm-a" style="margin-bottom:10px;"><button type="button" class="btn-action btn-gold" onclick="plIcs(-1)">📥 تنزيل كل المواعيد القادمة (.ics)</button>${isAdmin ? '<button type="button" class="btn-action btn-outline" onclick="plCalAdd()">➕ مناسبة</button>' : ""}</div>
      ${up.length ? up.map((x, i) => card(x, i)).join("") : '<div class="tl-ok">لا توجد مواعيد قادمة مسجلة.</div>'}
      ${past.length ? `<div class="evn-sub">مواعيد سابقة</div>${past.map((x, i) => card(x, i, true)).join("")}` : ""}`;
  }
  window.plIcs = i => {
    const today = new Date().toISOString().slice(0, 10), L = i >= 0 ? [P.cal[i]] : P.cal.filter(x => x.g >= today);
    if (!L.length) return;
    const esc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const d = g => g.replace(/-/g, ""), nx = g => { const t = new Date(g + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10).replace(/-/g, ""); };
    const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ev = L.map((x, n) => ["BEGIN:VEVENT", `UID:${d(x.g)}-${n}-${Math.abs([...x.title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))}@alshuaibi.family`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d(x.g)}`, `DTEND;VALUE=DATE:${nx(x.g)}`, `SUMMARY:${esc(x.title)}`, x.note ? `DESCRIPTION:${esc(x.note)}` : "", "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(x.title)}`, "END:VALARM", "END:VEVENT"].filter(Boolean).join("\r\n"));
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//alshuaibi.family//portal//AR", "CALSCALE:GREGORIAN", "X-WR-CALNAME:أسرة الشعيبي بالأحساء"].concat(ev, ["END:VCALENDAR"]).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })); a.download = i >= 0 ? "موعد_الأسرة.ics" : "تقويم_أسرة_الشعيبي.ics"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  window.plCalAdd = () => {
    const L = S().calendar || [];
    sheet(`<h3>📅 مناسبات إضافية في التقويم</h3><p class="evr-nm-o">مثل: اجتماع المجلس، اللقاء السنوي، موعد الجمعية العمومية.</p>
      ${L.map((c, i) => `<div class="tl-nc"><div><b>${E(c.title)}</b><br><small class="tl-muted">${gFmt(c.g)}</small></div><button type="button" class="btn-action btn-outline att-btn" onclick="plCalDel(${i})">🗑️</button></div>`).join("")}
      <div class="evr-nm-g" style="margin-top:8px;"><label class="evr-nm-f"><span>المناسبة</span><input class="rec-input" id="caT"></label><label class="evr-nm-f"><span>التاريخ (ميلادي)</span><input class="rec-input" id="caG" type="date"></label></div>
      <label class="evr-nm-f" style="margin-top:8px;"><span>ملاحظة (اختياري)</span><input class="rec-input" id="caN"></label>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="plCalSave()">➕ إضافة</button><button type="button" class="btn-action btn-outline" onclick="plClose();calRender()">إغلاق</button></div>`);
  };
  window.plCalSave = () => { const t = $("caT").value.trim(), g = $("caG").value; if (!t || !g) return; saveSettings({ calendar: (S().calendar || []).concat([{ title: t, g, note: $("caN").value.trim() }]) }); plCalAdd(); };
  window.plCalDel = i => { const L = (S().calendar || []).slice(); L.splice(i, 1); saveSettings({ calendar: L }); plCalAdd(); };
  window.calRender = calRender;

  // ======================================================================
  // 7) سجل المتطوعين
  // ======================================================================
  const VOL_URL = SITE + "volunteer/";
  async function volRender() {
    const box = $("pl_vol"); box.innerHTML = '<div class="tl-muted" style="padding:14px;">⏳ جارٍ التحميل...</div>';
    let D; try { D = await reqCall({ action: "volList" }); } catch (e) { box.innerHTML = `<div class="tl-bad">${E(reqErr(e))}</div>`; return; }
    P.vols = D;
    const sk = [...new Set(D.list.flatMap(v => v.skills || []))].sort(arCmp), br = [...new Set(D.list.map(v => v.branch))].sort(arCmp);
    box.innerHTML = `<p class="tl-muted">يسجّل أفراد الأسرة رغبتهم في التطوع من صفحة عامة، وتظهر هنا لرؤساء اللجان مع مجالاتهم وأرقامهم للتواصل عند تنظيم الفعاليات.</p>
      <div class="evr-nm-a" style="margin-bottom:10px;"><button type="button" class="btn-action btn-gold" onclick="plVolShare()">🔗 رابط التسجيل + باركود</button>${D.list.length ? '<button type="button" class="btn-action btn-outline" onclick="plVolXlsx()">📥 Excel</button>' : ""}</div>
      <div class="tl-sum"><span class="tl-s ok">المتطوعون ${D.list.length}</span>${sk.slice(0, 6).map(s => `<span class="tl-s">${E(s)} ${D.list.filter(v => (v.skills || []).includes(s)).length}</span>`).join("")}</div>
      ${D.list.length ? `<div class="evr-nm-g" style="margin:8px 0;"><select class="rec-input" id="vlS" onchange="plVolF()"><option value="">كل المجالات</option>${sk.map(s => `<option>${E(s)}</option>`).join("")}</select><select class="rec-input" id="vlB" onchange="plVolF()"><option value="">كل الفروع</option>${br.map(s => `<option>${E(s)}</option>`).join("")}</select></div><div id="vlList"></div>` : '<div class="tl-muted">لم يسجّل أحد بعد — شارك الرابط في مجموعات الأسرة.</div>'}`;
    if (D.list.length) plVolF();
  }
  window.plVolF = () => {
    const s = $("vlS").value, b = $("vlB").value, L = P.vols.list.filter(v => (!s || (v.skills || []).includes(s)) && (!b || v.branch === b));
    const wa = p => { p = String(p || "").replace(/^0/, "966").replace(/^\+/, ""); return p ? `https://wa.me/${p}` : ""; };
    $("vlList").innerHTML = L.map(v => `<div class="pl-row"><div><b>${E([v.first, v.father, v.grand].join(" "))}</b> <small class="tl-muted">— ${E(v.branch)}${v.gender === "f" ? " · أنثى" : ""}</small><br><small>${(v.skills || []).map(x => `<span class="pl-chip">${E(x)}</span>`).join(" ")}</small>${v.avail || v.note ? `<br><small class="tl-muted">${E([v.avail, v.note].filter(Boolean).join(" · "))}</small>` : ""}</div>
      <div class="tl-nc-a">${v.phone ? `<a class="btn-action btn-green att-btn" href="${wa(v.phone)}" target="_blank" rel="noopener">💬</a>` : ""}${P.vols.canDel ? `<button type="button" class="btn-action btn-outline att-btn" onclick="plVolDel('${v.id}')">🗑️</button>` : ""}</div></div>`).join("") || '<div class="tl-muted">لا نتائج.</div>';
  };
  window.plVolDel = async id => { if (!confirm("حذف المتطوع من السجل؟")) return; try { await reqCall({ action: "volDel", id }); volRender(); } catch (e) { alert(reqErr(e)); } };
  window.plVolXlsx = () => loadSheetJS(() => { const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet([["الاسم", "الفرع", "الجنس", "الجوال", "المجالات", "الوقت المناسب", "ملاحظة", "تاريخ التسجيل"]].concat(P.vols.list.map(v => [[v.first, v.father, v.grand].join(" "), v.branch, v.gender === "f" ? "أنثى" : "ذكر", v.phone || "", (v.skills || []).join("، "), v.avail || "", v.note || "", String(v.at || "").slice(0, 10)]))); ws["!cols"] = [{ wch: 30 }, { wch: 16 }, { wch: 8 }, { wch: 14 }, { wch: 40 }, { wch: 16 }, { wch: 30 }, { wch: 12 }]; wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "المتطوعون"); XLSX.writeFile(wb, "سجل_المتطوعين.xlsx"); });
  window.plVolShare = () => {
    const msg = "🙋 سجل المتطوعين — أسرة الشعيبي بالأحساء\nسجّل رغبتك في التطوع في فعاليات الأسرة وأنشطتها:\n" + VOL_URL;
    P.volMsg = msg;
    sheet(`<h3>🙋 رابط سجل المتطوعين</h3><div style="text-align:center;margin:8px 0;">${window.qrSvg ? qrSvg(VOL_URL, { ec: "M" }).replace("<svg", '<svg style="width:200px;height:200px"') : ""}</div>
      <input class="rec-input" dir="ltr" readonly value="${VOL_URL}" onclick="this.select()"><div class="evr-nm-msg ok" id="vlSh"></div>
      <div class="evr-nm-a" style="margin-top:10px;"><button type="button" class="btn-action btn-gold" onclick="copyText(PLUS.volMsg).then(o=>{document.getElementById('vlSh').textContent=o?'✅ نُسخت الرسالة':''})">📋 نسخ الرسالة</button><button type="button" class="btn-action btn-green" onclick="window.open('https://wa.me/?text='+encodeURIComponent(PLUS.volMsg),'_blank')">💬 واتساب</button><button type="button" class="btn-action btn-outline" onclick="plClose()">إغلاق</button></div>`);
  };

  // ======================================================================
  // 8) التقرير السنوي للجمعية العمومية
  // ======================================================================
  window.plGA = async () => {
    const y = activeYear, hj = hijriOf(new Date().toISOString().slice(0, 10));
    const st = computeStatements(null), T = st.tot;
    const tb = (h, rows) => `<table><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`;
    const grp = L => { const m = {}; L.forEach(x => { m[x.type] = (m[x.type] || 0) + x.amount; }); return Object.entries(m).filter(e => e[0] !== CAT_TRANSFER).sort((a, b) => b[1] - a[1]); };
    let n = 0; const H = t => `<h3>${++n}. ${t}</h3>`;
    let body = `<p>يسرّ المجلس الإداري لأسرة الشعيبي بالأحساء أن يقدّم لأفراد الأسرة الكرام تقريره السنوي لسنة ${y}هـ${hj && String(hj.y) === String(y) ? ` (حتى ${hj.d} ${HIJRI_MONTHS_LIST[hj.m - 1]} ${hj.y}هـ)` : ""}، متضمناً الوضع المالي والمساهمات والفعاليات وأعمال اللجان، تعزيزاً للشفافية والمشاركة.</p>`;
    const RB = grp(st.receiptsByType), PB = grp(st.paymentsByType), sm = L => L.reduce((a, e) => a + e[1], 0);
    body += H("الوضع المالي") + tb(["البيان", "المبلغ (ر.س)"], [["الأرصدة في بداية السنة", T.closing - sm(RB) + sm(PB)], ["إجمالي المقبوضات", sm(RB)], ["إجمالي المدفوعات", sm(PB)], ["الرصيد النقدي الحالي", T.closing]].map(r => `<tr><td>${r[0]}</td><td class="n">${fmtNum(r2(r[1]))}</td></tr>`).join(""))
      + `<p><b>المقبوضات حسب النوع</b></p>` + tb(["النوع", "المبلغ"], RB.map(e => `<tr><td>${hEsc(e[0])}</td><td class="n">${fmtNum(r2(e[1]))}</td></tr>`).join(""))
      + `<p><b>المدفوعات حسب البند</b></p>` + tb(["البند", "المبلغ"], PB.map(e => `<tr><td>${hEsc(e[0])}</td><td class="n">${fmtNum(r2(e[1]))}</td></tr>`).join(""))
      + `<p class="tl-muted">* بدون التحويلات الداخلية بين الحسابات.</p><p><b>أرصدة الحسابات</b></p>` + tb(["الحساب", "الرصيد"], (st.accounts || []).map(a => `<tr><td>${hEsc(a.name)}</td><td class="n">${fmtNum(r2(a.closing))}</td></tr>`).join(""));
    try { const inv = investData && investData.portfolios; if (inv && inv.length) body += `<p><b>المحافظ الاستثمارية</b></p>` + tb(["المحفظة", "القيمة"], inv.map(p => `<tr><td>${hEsc(p.name || "")}</td><td class="n">${fmtNum(r2(p.value || p.balance || 0))}</td></tr>`).join("")); } catch (e) {}
    const bs = (contribData && contribData.branchesSummary) || [];
    if (bs.length) { const ob = bs.reduce((s, b) => s + Number(b.obligated || 0), 0), co = bs.reduce((s, b) => s + Number(b.contributors || 0), 0);
      body += H("المساهمات السنوية") + `<p>بلغ عدد الملزمين بالمساهمة ${fmtInt(ob)}، ساهم منهم ${fmtInt(co)} بنسبة ${ob ? Math.round(co / ob * 100) : 0}%.</p>` + tb(["الفرع", "الملزمون", "المساهمون", "النسبة"], bs.slice().sort((a, b) => (b.contributors / (b.obligated || 1)) - (a.contributors / (a.obligated || 1))).map(b => `<tr><td>${hEsc(b.name)}</td><td class="c">${b.obligated}</td><td class="c">${b.contributors}</td><td class="c">${b.obligated ? Math.round(b.contributors / b.obligated * 100) : 0}%</td></tr>`).join("")); }
    const evs = (EVD().list || []).filter(e => String(e.year || y) === String(y));
    if (evs.length) body += H("الفعاليات") + tb(["الفعالية", "اللجنة", "عدد المسجلين"], evs.map(e => `<tr><td>${hEsc(e.title)}</td><td>${hEsc(e.committeeName || "")}</td><td class="c">${e.kind === "reg" ? "تسجيل إلكتروني" : (e.entries || []).length}</td></tr>`).join(""));
    let plans = null; try { plans = P.plans || await planLoad(); } catch (e) {}
    const cb = (S().comBudgets || {})[y] || {};
    if (Object.keys(cb).length || (plans && plans.list.length)) body += H("اللجان وميزانياتها") + tb(["اللجنة", "الخطة", "الميزانية المعتمدة"], [...new Set(Object.keys(cb).concat(plans ? plans.list.map(p => p.committee) : []))].map(c => { const p = plans && plans.list.find(x => comKey(x.committee) === comKey(c)); return `<tr><td>${hEsc(c)}</td><td class="c">${p ? PST[p.status][0] + ` (${p.items.length} نشاط)` : "—"}</td><td class="n">${cb[c] ? fmtNum(cb[c]) : "—"}</td></tr>`; }).join(""));
    const camps = (S().campaigns || []);
    if (camps.length) body += H("حملات التبرع") + tb(["الحملة", "المستهدف", "ما جُمع", "النسبة"], camps.map(c => { const R = campRaised(c); return `<tr><td>${hEsc(c.title)}</td><td class="n">${c.target ? fmtNum(c.target) : "—"}</td><td class="n">${fmtNum(R.raised)}</td><td class="c">${c.target ? Math.round(R.raised / c.target * 100) + "%" : "—"}</td></tr>`; }).join(""));
    try { const vols = P.vols || await reqCall({ action: "volList" }); if (vols.list.length) body += H("التطوع") + `<p>سجّل ${vols.list.length} من أفراد الأسرة في سجل المتطوعين.</p>`; } catch (e) {}
    try { if (window.decReportHtml) { const d = await decReportHtml(); if (d) body += H("قرارات المجلس") + d.replace(/<h3[^>]*>.*?<\/h3>/, ""); } } catch (e) {}
    body += H("الختام") + `<p>يشكر المجلس الإداري جميع أفراد الأسرة على مساهماتهم ودعمهم ومشاركتهم، ويرحّب بمقترحاتهم عبر لجان المجلس، سائلين الله أن يديم على الأسرة ألفتها وترابطها.</p>`;
    print("التقرير السنوي للجمعية العمومية", `السنة المالية ${y}هـ`, body);
  };

  // ======================================================================
  // الصفحة: الخطط والتقويم والمتطوعون
  // ======================================================================
  const css = document.createElement("style");
  css.textContent = `.pl-st{display:inline-block;border:1px solid;border-radius:999px;padding:1px 10px;font-size:.78rem;font-weight:800}
  .pl-card{border:1.5px solid #E2D9BE;border-radius:14px;padding:12px 14px;margin:10px 0;background:#FFFDF6}.pl-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .pl-row{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #EEE;padding:9px 2px}.pl-row:last-child{border:none}
  .pl-it{display:grid;grid-template-columns:2fr 1fr 1fr 1.4fr 34px;gap:6px;margin-top:6px}.pl-x{border:1px solid #F2C2BC;background:#FFF4F2;color:#B42318;border-radius:10px;cursor:pointer;font-weight:900}
  .pl-chip{display:inline-block;background:#EEF5EE;color:#1E6B3A;border-radius:999px;padding:0 8px;margin:2px 0;font-weight:700}
  .pl-cal{display:flex;gap:12px;align-items:center;border:1.5px solid #E7DDBF;border-radius:14px;padding:10px 12px;margin-top:8px;background:#FFF}.pl-cal.old{opacity:.6}
  .pl-cal-d{flex:none;width:54px;text-align:center;background:linear-gradient(160deg,#2F5233,#1E3821);color:#FFF7DC;border-radius:12px;padding:6px 0;border-bottom:3px solid #C9A646}.pl-cal-d b{display:block;font-size:1.35rem;line-height:1.1}.pl-cal-d small{font-size:.72rem}
  .pl-ics{flex:none;border:1.5px solid #D6E2D7;background:#F7FAF7;border-radius:12px;font-size:1.2rem;padding:6px 9px;cursor:pointer}
  @media(max-width:640px){.pl-it{grid-template-columns:1fr 1fr;}.pl-it input[data-f="t"],.pl-it input[data-f="note"]{grid-column:1/-1}.pl-x{grid-column:1/-1;padding:4px}.pl-row{flex-wrap:wrap}}`;
  document.head.appendChild(css);

  window.plTab = t => {
    P.tab = t;
    document.querySelectorAll("#plTabs button").forEach(b => b.classList.toggle("active", b.dataset.t === t));
    ["plan", "cal", "vol"].forEach(k => { const el = $("pl_" + k); if (el) el.style.display = k === t ? "" : "none"; });
    if (t === "plan") planRender(); if (t === "cal") calRender(); if (t === "vol") volRender();
  };
  const origSV = window.switchView;
  window.switchView = function (v) {
    origSV(v);
    const pv = $("plusView"), b = $("tabPlusBtn"); if (pv) pv.style.display = v === "plus" ? "block" : "none"; if (b) b.classList.toggle("active", v === "plus");
    if (v === "plus") plTab(P.tab);
  };
  const origDetect = window.reqDetectMe;
  if (typeof origDetect === "function") window.reqDetectMe = async function (admin) {
    const r = await origDetect.apply(this, arguments);
    const b = $("tabPlusBtn"); if (b) b.style.display = (typeof reqMe !== "undefined" && reqMe) ? "" : "none";
    return r;
  };
  const syncTab = () => { const b = $("tabPlusBtn"); if (b) b.style.display = (typeof reqMe !== "undefined" && reqMe) ? "" : "none"; };
  setTimeout(syncTab, 0); document.addEventListener("visibilitychange", syncTab);
  const origLock = window.lockApp; if (typeof origLock === "function") window.lockApp = function () { const r = origLock.apply(this, arguments); setTimeout(syncTab, 50); return r; };
})();

// ===== أدوات إضافية للمدير =====
// فحص سلامة البيانات — مراجعة ما قبل إقفال السنة — تقرير صندوق الزكاة — مطابقة كشف البنك من ملف — رسائل التذكير لكل الفروع
// إرسال سند القبض بالواتساب وحفظه صورة — آخر دخول للحسابات وعمر رمز الدخول
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const r2 = v => Math.round(Number(v || 0) * 100) / 100;
  const T = window.TOOLS = {};

  function sheet(html, wide) {
    let m = $("tlModal");
    if (!m) { m = document.createElement("div"); m.id = "tlModal"; m.className = "evr-nm-bg"; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
    m.innerHTML = `<div class="evr-nm${wide ? " tl-wide" : ""}">${html}</div>`;
    return m;
  }
  window.tlClose = () => { const m = $("tlModal"); if (m) m.remove(); };
  const gFmt = g => g ? String(g).split("-").reverse().join("/") : "—";
  const zakatAcc = () => (allAccountNames().find(n => /زكا/.test(n)) || "الزكاة");

  // ======================================================================
  // 9) فحص سلامة البيانات
  // ======================================================================
  function txAll() {
    const out = [];
    PORTAL_YEARS.forEach(y => {
      const src = portalYearSource(y); if (!src || !src.txData) return;
      HIJRI_MONTHS_LIST.forEach(m => (src.txData[m] || []).forEach(t => out.push({ y, m, t })));
    });
    return out;
  }
  function hcChecks() {
    const R = [], add = (sev, title, items, hint) => { if (items && items.length) R.push({ sev, title, items, hint }); };
    const u = unifiedLedger(), accs = allAccountNames(), all = txAll();
    add("err", "حركات بدون تاريخ صحيح", u.undated.map(x => `${x.year}هـ — ${x.month}: ${x.t.desc || "بلا وصف"} (${fmtNum(Number(x.t.rev || 0) || Number(x.t.exp || 0))} ر.س)`), "أضف التاريخ الهجري أو الميلادي للحركة من «كشف الإيرادات والمصروفات».");
    add("warn", "اختلاف بين التاريخ الهجري والميلادي في الحركة", u.mismatches.map(x => `${x.year}هـ — ${x.month}: ${x.t.desc || ""} — الهجري ${x.t.hDate || "—"} والميلادي ${gFmt(normG(x.t.gDate))}`), "التقارير تعتمد التاريخ الهجري؛ صحّح الميلادي ليطابقه.");
    const adjBy = {}; u.adjustments.forEach(a => { (adjBy[a.year] = adjBy[a.year] || []).push(a); });
    Object.keys(adjBy).forEach(y => {
      const L = adjBy[y], net = L.reduce((t, a) => t + a.amount, 0);
      if (Math.abs(net) >= 0.01) add("err", `الرصيد الافتتاحي لسنة ${y}هـ لا يطابق إقفال السنة السابقة`, L.map(a => `${a.acc}: الافتتاحي ${fmtNum(a.opening)} مقابل الإقفال ${fmtNum(a.prevClosing)} (الفرق ${fmtNum(a.amount)})`), "صحّح قيود الرصيد الافتتاحي في شهر محرم.");
      else add("info", `إعادة تصنيف بين الحسابات عند ترحيل أرصدة ${y}هـ (لا تغيّر الإجمالي)`, L.map(a => `${a.acc}: ${a.amount > 0 ? "+" : ""}${fmtNum(a.amount)} ر.س`), "موضّحة في إيضاحات التقرير المالي.");
    });
    const seen = {}, dups = [];
    all.forEach(({ y, m, t }) => {
      if (isOpeningTx(t) || /فاعل خير|محتاج|مستحق|عائلة|عوائل|مجهول/.test(String(t.desc || ""))) return;
      const k = [y, m, normG(t.gDate), t.hDate, r2(t.rev), r2(t.exp), t.account, String(t.desc || "").replace(/\s+/g, " ").trim()].join("|");
      if (seen[k]) dups.push(`${y}هـ — ${m}: ${t.desc || ""} — ${fmtNum(Number(t.rev || 0) || Number(t.exp || 0))} ر.س (${t.hDate || ""})`); else seen[k] = 1;
    });
    add("warn", "حركات مكررة (نفس التاريخ والمبلغ والحساب والوصف)", dups, "تأكد أنها ليست إدخالاً مكرراً؛ إن كانت صحيحة فتجاهل التنبيه.");
    add("err", "حركات على حساب غير موجود في قائمة الحسابات", all.filter(x => x.t.account && !accs.includes(x.t.account)).map(x => `${x.y}هـ — ${x.m}: ${x.t.desc || ""} — الحساب «${x.t.account}»`), "عدّل الحساب في الحركة.");
    add("warn", "حركات بمبلغ صفر", all.filter(x => !isOpeningTx(x.t) && !Number(x.t.rev || 0) && !Number(x.t.exp || 0)).map(x => `${x.y}هـ — ${x.m}: ${x.t.desc || "بلا وصف"}`), "احذفها أو أدخل المبلغ.");
    add("err", "رصيد دفتري سالب", accs.map(a => [a, bookBalanceAt(a, "9999-12-31")]).filter(x => x[1] < -0.004).map(x => `${x[0]}: ${fmtNum(x[1])} ر.س`), "مصروفات مسجلة على الحساب أكثر من إيراداته — راجع الحساب المختار للمصروف.");
    const zk = zakatAcc();
    add("warn", "زكاة مسجلة في حساب غير حساب الزكاة", all.filter(x => /زكا/.test(String(x.t.type || "")) && Number(x.t.rev || 0) > 0 && x.t.account && x.t.account !== zk).map(x => `${x.y}هـ — ${x.m}: ${x.t.desc || ""} — ${fmtNum(x.t.rev)} ر.س في «${x.t.account}»`), "أموال الزكاة يجب أن تُسجَّل وتُصرف من حساب الزكاة.");
    // المطابقة البنكية
    const rec = (typeof bankRec === "object" && bankRec) || {}, today = new Date(), recItems = [], recOld = [], recNone = [];
    accs.forEach(a => {
      const r = rec[a]; const book = bookBalanceAt(a, "9999-12-31");
      if (!r || !r.date) { if (Math.abs(book) > 0.004) recNone.push(`${a} (الرصيد الدفتري ${fmtNum(book)} ر.س)`); return; }
      const bk = bookBalanceAt(a, r.date), diff = r2(Number(r.balance || 0) - bk);
      if (Math.abs(diff) >= 0.01) recItems.push(`${a}: رصيد الكشف ${fmtNum(r.balance)} مقابل الدفتري ${fmtNum(bk)} بتاريخ ${gFmt(r.date)} — الفرق ${fmtNum(diff)} ر.س`);
      const days = Math.floor((today - new Date(r.date)) / 86400000); if (days > 35) recOld.push(`${a}: آخر مطابقة قبل ${days} يوماً (${gFmt(r.date)})`);
    });
    add("err", "فرق في المطابقة البنكية", recItems, "ابحث عن الحركة الناقصة — أداة «مطابقة كشف البنك من ملف» تبيّنها.");
    add("warn", "مطابقة بنكية قديمة", recOld, "حدّث رصيد كشف البنك من «المالية والمطابقة».");
    add("info", "حسابات بلا مطابقة بنكية", recNone, "");
    // المساهمون
    const dupN = {}, dn = [];
    ((contribData || {}).menBranches || []).forEach(b => (b.subFamilies || []).forEach(f => (f.members || []).forEach(m => { const n = typeof m === "string" ? m : (m && m.name) || ""; const k = nameId(n); if (!k) return; if (dupN[k]) dn.push(`${n} (${dupN[k]} و${b.name})`); else dupN[k] = b.name; })));
    add("warn", `أسماء مكررة في قائمة المساهمين ${activeYear}هـ`, dn, "تأكد أنها ليست الشخص نفسه مسجلاً مرتين.");
    const contribIds = new Set(Object.keys(dupN));
    const conf = (((typeof nonContrib === "object" && nonContrib) || {}).people || []).filter(p => (p.years || {})[activeYear] === true && contribIds.has(nameId(p.name))).map(p => `${p.name} — ${p.branch}`);
    add("warn", `أسماء في قائمة غير المساهمين ${activeYear}هـ وموجودة أيضاً في قائمة المساهمين`, conf, "إن كان قد ساهم فاحذفه من قائمة غير المساهمين أو عدّل حالته.");
    return R;
  }
  async function hcAsync() {
    const R = [];
    try {
      const evs = ((window.EVD && EVD().list) || []).filter(e => e.kind === "reg");
      for (const ev of evs) {
        const out = await bkCall({ action: "evRegList", eventId: ev.id });
        const L = (out.list || []).filter(o => ["unknown", "review"].includes((o.st || {}).status) || ((o.st || {}).auto || {}).unk);
        if (L.length) R.push({ sev: "info", title: `مسجلون في «${ev.title}» غير موجودين في السجل أو يحتاجون مراجعة`, items: L.map(o => `${[o.first, o.father, o.grand].join(" ")} — ${o.branch}`), hint: "صحّح الاسم بزر ✏️ في صفحة الفعاليات، أو اقبل الاسم المقترح." });
      }
    } catch (e) {}
    return R;
  }
  const SEV = { err: ["🔴", "يحتاج تصحيحاً"], warn: ["🟠", "يحتاج مراجعة"], info: ["🔵", "للعلم"] };
  function hcHtml(R, loading) {
    const c = k => R.filter(x => x.sev === k).length;
    const head = `<div class="tl-sum"><span class="tl-s err">🔴 ${c("err")}</span><span class="tl-s warn">🟠 ${c("warn")}</span><span class="tl-s info">🔵 ${c("info")}</span>${loading ? '<span class="tl-muted">⏳ جارٍ فحص الفعاليات...</span>' : ""}</div>`;
    if (!R.length) return head + '<div class="tl-ok">✅ لم تُكتشف مشاكل في البيانات.</div>';
    const order = { err: 0, warn: 1, info: 2 };
    return head + R.slice().sort((a, b) => order[a.sev] - order[b.sev]).map(x => `<details class="tl-item ${x.sev}"><summary>${SEV[x.sev][0]} <b>${E(x.title)}</b> <span class="tl-cnt">${x.items.length}</span></summary>
      <ol>${x.items.slice(0, 200).map(i => `<li>${E(i)}</li>`).join("")}</ol>${x.items.length > 200 ? `<p class="tl-muted">و${x.items.length - 200} أخرى…</p>` : ""}${x.hint ? `<p class="tl-hint">💡 ${E(x.hint)}</p>` : ""}</details>`).join("");
  }
  window.tlHealth = async () => {
    const R = hcChecks();
    sheet(`<h3>🩺 فحص سلامة البيانات</h3><p class="evr-nm-o">يفحص كل السنوات المحملة في البوابة. الأحمر يحتاج تصحيحاً قبل إصدار التقارير.</p><div id="tlHc">${hcHtml(R, true)}</div>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="tlHealthPrint()">🖨️ طباعة النتيجة</button><button type="button" class="btn-action btn-outline" onclick="tlClose()">إغلاق</button></div>`, true);
    const more = await hcAsync(); T.hc = R.concat(more);
    const box = $("tlHc"); if (box) box.innerHTML = hcHtml(T.hc, false);
  };
  window.tlHealthPrint = () => {
    const R = T.hc || hcChecks();
    const body = R.length ? R.map(x => `<h3>${SEV[x.sev][0]} ${hEsc(x.title)} (${x.items.length}) — ${SEV[x.sev][1]}</h3><ol>${x.items.map(i => `<li>${hEsc(i)}</li>`).join("")}</ol>${x.hint ? `<p><b>الإجراء:</b> ${hEsc(x.hint)}</p>` : ""}`).join("") : "<p>✅ لم تُكتشف مشاكل في البيانات.</p>";
    if (window.auOfficialDoc) evrOpenPrint(auOfficialDoc("فحص سلامة البيانات", "جميع السنوات المحملة: " + PORTAL_YEARS.join(" و") + "هـ", `<strong>تاريخ الفحص:</strong> ${new Date().toLocaleDateString("ar-SA-u-ca-gregory")}`, body, "اللجنة المالية"));
  };

  // ======================================================================
  // 1) مراجعة ما قبل إقفال السنة (تُضاف قبل زر «بدء السنة الجديدة» الموجود)
  // ======================================================================
  const origNewYear = window.startNewYear;
  window.startNewYear = function () {
    if (!isAdmin || typeof origNewYear !== "function") return origNewYear && origNewYear();
    const cur = newestYear(), ny = String(Number(cur) + 1), R = hcChecks(), errs = R.filter(x => x.sev === "err"), warns = R.filter(x => x.sev === "warn");
    const names = allAccountNames(), rec = (typeof bankRec === "object" && bankRec) || {};
    const rows = names.map(n => { const b = bookBalanceAt(n, "9999-12-31"), r = rec[n]; const bk = r && r.date ? bookBalanceAt(n, r.date) : null; const d = r && r.date ? r2(Number(r.balance || 0) - bk) : null;
      return `<tr><td>${E(n)}</td><td class="n">${fmtNum(b)}</td><td class="n">${r && r.date ? fmtNum(r.balance) + `<br><small>${gFmt(r.date)}</small>` : "—"}</td><td class="n ${d !== null && Math.abs(d) >= 0.01 ? "bad" : ""}">${d === null ? "—" : Math.abs(d) < 0.01 ? "✅" : fmtNum(d)}</td></tr>`; }).join("");
    const tot = names.reduce((s, n) => s + bookBalanceAt(n, "9999-12-31"), 0);
    sheet(`<h3>📅 مراجعة ما قبل إقفال سنة ${cur}هـ</h3>
      <p class="evr-nm-o">قبل بدء سنة ${ny}هـ تأكد أن الأرصدة الختامية التي ستُرحَّل مطابقة لكشوف البنك، وأن البيانات خالية من الأخطاء.</p>
      <div class="evn-sub">1️⃣ الأرصدة الختامية التي ستُرحَّل</div>
      <div class="tl-tw"><table class="tl-t"><thead><tr><th>الحساب</th><th>الرصيد الدفتري</th><th>آخر رصيد كشف</th><th>الفرق</th></tr></thead><tbody>${rows}<tr class="tot"><td>الإجمالي</td><td class="n">${fmtNum(tot)}</td><td></td><td></td></tr></tbody></table></div>
      <div class="evn-sub">2️⃣ فحص البيانات</div>
      ${errs.length ? `<div class="tl-bad">🔴 يوجد ${errs.length} ${errs.length > 2 ? "ملاحظات" : "ملاحظة"} تحتاج تصحيحاً: ${errs.map(x => E(x.title)).join("، ")}</div>` : '<div class="tl-ok">✅ لا توجد أخطاء تمنع الإقفال.</div>'}
      ${warns.length ? `<p class="tl-muted">🟠 ${warns.length} ملاحظة للمراجعة — افتح «🩺 فحص سلامة البيانات» للتفاصيل.</p>` : ""}
      <label class="evx-chk" style="margin-top:8px;"><input type="checkbox" id="tlNyOk"> راجعتُ الأرصدة وأوافق على ترحيلها كأرصدة افتتاحية لسنة ${ny}هـ</label>
      <div class="evr-nm-msg err" id="tlNyMsg"></div>
      <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="tlNyGo()">➡️ متابعة الإقفال</button><button type="button" class="btn-action btn-outline" onclick="tlHealth()">🩺 فحص البيانات</button><button type="button" class="btn-action btn-outline" onclick="tlClose()">إلغاء</button></div>`, true);
  };
  window.tlNyGo = () => {
    if (!$("tlNyOk").checked) { $("tlNyMsg").textContent = "أكّد مراجعة الأرصدة أولاً."; return; }
    const errs = hcChecks().filter(x => x.sev === "err");
    if (errs.length && !confirm(`توجد ${errs.length} ملاحظة تحتاج تصحيحاً قبل الإقفال.\nهل تريد المتابعة رغم ذلك؟`)) return;
    tlClose(); origNewYear();
  };

  // ======================================================================
  // 2) سند القبض: إرسال بالواتساب + حفظه صورة
  // ======================================================================
  function rcptData() {
    if (typeof saveReceiptPayer === "function") saveReceiptPayer();
    const t = rcptCtx && txByRef(rcptCtx.month, rcptCtx.id); if (!t) return null;
    return { t, payer: ($("rcptPayer") || {}).value ? $("rcptPayer").value.trim() : (t.payer || "") };
  }
  function rcptText(t, payer) {
    return `🧾 سند قبض — أسرة الشعيبي بالأحساء\nرقم السند: ${t.rcpt || ""}\nالتاريخ: ${t.hDate || ""}هـ${t.gDate ? " الموافق " + gFmt(t.gDate) + "م" : ""}\nاستلمنا من المكرم: ${payer || "—"}\nمبلغ: ${fmtNum(t.rev)} ر.س (${tafqit(t.rev)})\nوذلك عن: ${t.desc || ""}\nالحساب: ${t.account || ""}\n\nجزاكم الله خيراً وبارك في مالكم 🌿\nاللجنة المالية`;
  }
  window.rcptWa = () => { const d = rcptData(); if (d) window.open("https://wa.me/?text=" + encodeURIComponent(rcptText(d.t, d.payer)), "_blank"); };
  window.rcptImg = async () => {
    const d = rcptData(); if (!d) return; const { t, payer } = d;
    const W = 1240, H = 880, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const F = (sz, w) => `${w || "bold"} ${sz}px Tahoma, "Segoe UI", Arial, sans-serif`;
    x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#1E3821"; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
    x.strokeStyle = "#C9A227"; x.lineWidth = 2; x.strokeRect(38, 38, W - 76, H - 76);
    const img = new Image(); img.src = LOGO_SRC; await new Promise(r => { img.onload = r; img.onerror = r; });
    try { x.drawImage(img, W - 200, 60, 130, 130); } catch (e) {}
    x.direction = "rtl"; x.textAlign = "right";
    x.fillStyle = "#1E3821"; x.font = F(32); x.fillText("أسرة الشعيبي بالأحساء", W - 220, 110);
    x.fillStyle = "#8A6A00"; x.font = F(54); x.fillText("سند قبض", W - 220, 175);
    x.textAlign = "center"; x.strokeStyle = "#C9A227"; x.setLineDash([8, 6]); x.strokeRect(70, 70, 230, 110); x.setLineDash([]);
    x.fillStyle = "#5C6B5E"; x.font = F(24, "normal"); x.fillText("رقم السند", 185, 112); x.fillStyle = "#1E3821"; x.font = F(34); x.fillText(String(t.rcpt || ""), 185, 158);
    x.fillStyle = "#C9A227"; x.fillRect(60, 215, W - 120, 4);
    const row = (y, label, val, big, color) => {
      x.textAlign = "right"; x.fillStyle = "#5C6B5E"; x.font = F(26, "normal"); x.fillText(label, W - 80, y);
      x.fillStyle = color || "#1E3821"; x.font = F(big ? 44 : 32); let v = String(val || ""); const maxW = W - 400;
      while (x.measureText(v).width > maxW && v.length > 8) v = v.slice(0, -2); if (v !== String(val || "")) v = v.slice(0, -1) + "…";
      x.fillText(v, W - 320, y);
      x.strokeStyle = "#E3E7E3"; x.lineWidth = 1; x.beginPath(); x.moveTo(80, y + 22); x.lineTo(W - 80, y + 22); x.stroke();
    };
    row(285, "التاريخ", `${t.hDate || ""}هـ${t.gDate ? " — " + gFmt(t.gDate) + "م" : ""}`);
    row(360, "استلمنا من المكرم", payer || "................................");
    row(445, "مبلغاً وقدره", fmtNum(t.rev) + " ر.س", true, "#1E7B45");
    row(520, "كتابةً", tafqit(t.rev));
    row(595, "وذلك عن", t.desc || "");
    row(670, "الحساب", `${t.account || ""}${t.type ? " — " + t.type : ""}`);
    x.textAlign = "right"; x.fillStyle = "#1E3821"; x.font = F(28); x.fillText("أمين صندوق الأسرة", W - 80, 770);
    x.textAlign = "left"; x.fillStyle = "#8A6A00"; x.font = F(28); x.fillText("جزاكم الله خيراً وبارك في مالكم", 80, 770);
    x.textAlign = "center"; x.fillStyle = "#7A867B"; x.font = F(20, "normal"); x.fillText("portal.alshuaibi.family", W / 2, 830);
    const blob = await new Promise(r => c.toBlob(r, "image/png")); const fn = `سند_قبض_${t.rcpt || "بدون_رقم"}.png`;
    try { const f = new File([blob], fn, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: rcptText(t, payer) }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); a.remove();
    const m = $("rcptMsg"); if (m) { m.textContent = "✅ حُفظت صورة السند"; setTimeout(() => { m.textContent = ""; }, 4000); }
  };

  // ======================================================================
  // 3) تقرير صندوق الزكاة
  // ======================================================================
  function zkYear(y) {
    const src = portalYearSource(y); if (!src || !src.txData) return null;
    const zk = zakatAcc(), o = { y, opening: 0, hasOpening: false, rev: [], exp: [], outside: [] };
    HIJRI_MONTHS_LIST.forEach((m, mi) => (src.txData[m] || []).forEach(t => {
      const g = hijriTxToG(t, y, mi + 1) || normG(t.gDate);
      if (t.account === zk) {
        if (isOpeningTx(t)) { o.opening += Number(t.rev || 0) - Number(t.exp || 0); o.hasOpening = true; return; }
        if (Number(t.rev || 0)) o.rev.push({ g, h: t.hDate, d: t.desc, type: t.type, a: Number(t.rev) });
        if (Number(t.exp || 0)) o.exp.push({ g, h: t.hDate, d: t.desc, type: t.type, a: Number(t.exp) });
      } else if (/زكا/.test(String(t.type || "")) && !isOpeningTx(t)) o.outside.push({ g, h: t.hDate, d: t.desc, acc: t.account, a: Number(t.rev || 0) - Number(t.exp || 0) });
    }));
    o.tr = o.rev.reduce((s, x) => s + x.a, 0); o.te = o.exp.reduce((s, x) => s + x.a, 0); o.closing = o.opening + o.tr - o.te;
    return o;
  }
  window.tlZakat = () => {
    const ys = PORTAL_YEARS.slice().sort();
    sheet(`<h3>🕌 تقرير صندوق الزكاة</h3><p class="evr-nm-o">الزكاة الواردة والمصروفة والرصيد المتبقي في حساب «${E(zakatAcc())}»، منفصلة عن بقية الحسابات.</p>
      <label class="evr-nm-f"><span>السنة</span><select class="rec-input" id="tlZkY">${ys.slice().reverse().map(y => `<option value="${y}">${y}هـ</option>`).join("")}<option value="all">كل السنوات (${ys.join(" و")}هـ)</option></select></label>
      <label class="evx-chk" style="margin-top:8px;"><input type="checkbox" id="tlZkHide" checked> إخفاء أسماء المستفيدين في المصروفات (للسرية)</label>
      <div id="tlZkPrev" style="margin-top:10px;"></div>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="tlZakatPrint()">🖨️ طباعة التقرير</button><button type="button" class="btn-action btn-outline" onclick="tlClose()">إغلاق</button></div>`);
    const upd = () => { const sel = $("tlZkY").value, list = (sel === "all" ? ys : [sel]).map(zkYear).filter(Boolean);
      $("tlZkPrev").innerHTML = `<div class="tl-tw"><table class="tl-t"><thead><tr><th>السنة</th><th>الافتتاحي</th><th>الوارد</th><th>المصروف</th><th>المتبقي</th></tr></thead><tbody>${list.map(o => `<tr><td>${o.y}هـ</td><td class="n">${fmtNum(o.opening)}</td><td class="n">${fmtNum(o.tr)}</td><td class="n">${fmtNum(o.te)}</td><td class="n"><b>${fmtNum(o.closing)}</b></td></tr>`).join("")}</tbody></table></div>`; };
    $("tlZkY").onchange = upd; upd();
  };
  window.tlZakatPrint = () => {
    const ys = PORTAL_YEARS.slice().sort(), sel = $("tlZkY").value, hide = $("tlZkHide").checked, list = (sel === "all" ? ys : [sel]).map(zkYear).filter(Boolean);
    const tbl = (rows, lbl, isExp) => rows.length ? `<table><thead><tr><th>م</th><th>التاريخ</th><th>${lbl}</th><th>المبلغ</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td class="c">${i + 1}</td><td class="c">${hEsc(r.h || gFmt(r.g))}</td><td>${hEsc(isExp && hide ? (/تحويل/.test(String(r.type || "") + r.d) ? r.d : "صرف زكاة لمستحق") : r.d)}</td><td class="n">${fmtNum(r.a)}</td></tr>`).join("")}<tr class="tot"><td colspan="3">الإجمالي</td><td class="n">${fmtNum(rows.reduce((s, r) => s + r.a, 0))}</td></tr></tbody></table>` : "<p>لا توجد حركات.</p>";
    let body = "";
    list.forEach((o, i) => {
      const prev = i > 0 ? list[i - 1] : (sel !== "all" && ys.indexOf(o.y) > 0 ? zkYear(ys[ys.indexOf(o.y) - 1]) : null);
      body += `<h3>سنة ${o.y}هـ</h3><table><tbody><tr><td>الرصيد الافتتاحي</td><td class="n">${fmtNum(o.opening)}</td></tr><tr><td>الزكاة الواردة (${o.rev.length} حركة)</td><td class="n">${fmtNum(o.tr)}</td></tr><tr><td>الزكاة المصروفة (${o.exp.length} حركة)</td><td class="n">(${fmtNum(o.te)})</td></tr><tr class="tot"><td>الرصيد المتبقي في نهاية السنة</td><td class="n">${fmtNum(o.closing)}</td></tr></tbody></table>`;
      if (prev && o.hasOpening && Math.abs(prev.closing - o.opening) >= 0.01) body += `<p><b>⚠️ تنبيه:</b> رصيد الزكاة في نهاية ${prev.y}هـ كان ${fmtNum(prev.closing)} ر.س، بينما الرصيد الافتتاحي لـ ${o.y}هـ ${fmtNum(o.opening)} ر.س — الفرق ${fmtNum(o.opening - prev.closing)} ر.س نُقل بين حساب الزكاة والحسابات الأخرى عند ترحيل الأرصدة. يلزم التأكد أن أموال الزكاة لم تُستخدم في غير مصارفها.</p>`;
      body += `<h4>الزكاة الواردة</h4>${tbl(o.rev, "البيان", false)}<h4>الزكاة المصروفة</h4>${tbl(o.exp, "البيان", true)}`;
      if (o.outside.length) body += `<h4>⚠️ حركات زكاة مسجلة في حسابات أخرى</h4><table><thead><tr><th>التاريخ</th><th>البيان</th><th>الحساب</th><th>المبلغ</th></tr></thead><tbody>${o.outside.map(r => `<tr><td class="c">${hEsc(r.h || gFmt(r.g))}</td><td>${hEsc(hide && r.a < 0 ? "صرف زكاة لمستحق" : r.d)}</td><td>${hEsc(r.acc)}</td><td class="n">${fmtNum(r.a)}</td></tr>`).join("")}</tbody></table>`;
    });
    const last = list[list.length - 1];
    const meta = `<strong>الحساب:</strong> ${hEsc(zakatAcc())} — <strong>الرصيد المتبقي:</strong> ${last ? fmtNum(last.closing) : "—"} ر.س`;
    if (window.auOfficialDoc) evrOpenPrint(auOfficialDoc("تقرير صندوق الزكاة", sel === "all" ? "السنوات " + ys.join(" و") + "هـ" : "سنة " + sel + "هـ", meta, body, "اللجنة المالية"));
  };

  // ======================================================================
  // 4) مطابقة كشف البنك من ملف
  // ======================================================================
  const HDR = { date: /تاريخ|date|posting|value/i, debit: /مدين|سحب|debit|withdraw|مسحوب|خصم/i, credit: /دائن|إيداع|ايداع|credit|deposit|مودع/i, amount: /^\s*(المبلغ|مبلغ|amount)\s*$/i, desc: /وصف|بيان|تفاصيل|ملاحظ|description|narrat|details|memo|particular/i, bal: /رصيد|balance/i };
  function toG(v) {
    if (v == null || v === "") return "";
    if (typeof v === "number" && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 86400000)); return d.toISOString().slice(0, 10); }
    if (v instanceof Date) return new Date(v.getTime() - v.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const s = String(v).trim().replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s); if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/.exec(s); if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
    const d = new Date(s); return isNaN(d) ? "" : d.toISOString().slice(0, 10);
  }
  const num = v => { if (typeof v === "number") return v; const s = String(v || "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬,\s]|ر\.?س|SAR/gi, "").replace("٫", "."); const neg = /^\(.*\)$/.test(s) || /-$/.test(s); const n = parseFloat(s.replace(/[()\-]/g, "")); return isNaN(n) ? 0 : (neg || /^-/.test(String(v).trim()) ? -n : n); };
  window.tlBank = () => {
    const accs = allAccountNames();
    sheet(`<h3>🏦 مطابقة كشف البنك من ملف</h3><p class="evr-nm-o">نزّل كشف الحساب من البنك بصيغة Excel أو CSV ثم ارفعه هنا. تطابق البوابة كل حركة في الكشف مع الحركات المسجلة (نفس المبلغ والاتجاه وتاريخ قريب) وتُظهر غير المطابق فقط.</p>
      <label class="evr-nm-f"><span>الحساب البنكي</span><select class="rec-input" id="tlBkAcc">${accs.map(a => `<option>${E(a)}</option>`).join("")}</select></label>
      <label class="btn-action btn-gold" style="cursor:pointer; margin-top:10px; display:inline-flex;">📂 اختيار ملف كشف البنك<input type="file" accept=".xlsx,.xls,.csv" style="display:none;" onchange="tlBankFile(this)"></label>
      <div id="tlBkMap"></div><div id="tlBkOut"></div>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-outline" onclick="tlClose()">إغلاق</button></div>`, true);
  };
  window.tlBankFile = input => {
    const f = input.files && input.files[0]; input.value = ""; if (!f) return;
    $("tlBkOut").innerHTML = '<p class="tl-muted">⏳ جارٍ قراءة الملف...</p>';
    loadSheetJS(() => {
      const rd = new FileReader();
      rd.onload = ev => {
        try {
          const wb = XLSX.read(ev.target.result, { type: "array", cellDates: true });
          const ws = wb.Sheets[wb.SheetNames[0]], rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: "" });
          let hi = rows.findIndex(r => { const s = r.map(String); return s.some(c => HDR.date.test(c)) && s.some(c => HDR.debit.test(c) || HDR.credit.test(c) || HDR.amount.test(c)); });
          if (hi < 0) hi = 0;
          const head = rows[hi].map(c => String(c).trim()), data = rows.slice(hi + 1).filter(r => r.some(c => c !== ""));
          const find = re => head.findIndex(h => re.test(h));
          T.bk = { head, data, map: { date: find(HDR.date), debit: find(HDR.debit), credit: find(HDR.credit), amount: find(HDR.amount), desc: find(HDR.desc), bal: find(HDR.bal) }, name: f.name };
          tlBankMapUi(); tlBankRun();
        } catch (e) { $("tlBkOut").innerHTML = `<div class="tl-bad">تعذّرت قراءة الملف: ${E(e.message)}</div>`; }
      };
      rd.readAsArrayBuffer(f);
    });
  };
  function tlBankMapUi() {
    const B = T.bk, opt = k => `<select class="rec-input" data-k="${k}" onchange="TOOLS.bk.map['${k}']=Number(this.value); tlBankRun()"><option value="-1">—</option>${B.head.map((h, i) => `<option value="${i}" ${B.map[k] === i ? "selected" : ""}>${E(h || "عمود " + (i + 1))}</option>`).join("")}</select>`;
    $("tlBkMap").innerHTML = `<details class="tl-item info" style="margin-top:10px;"><summary>⚙️ أعمدة الملف (تم التعرف عليها تلقائياً — عدّلها عند الحاجة)</summary>
      <div class="evr-nm-g" style="margin-top:8px;"><label class="evr-nm-f"><span>التاريخ</span>${opt("date")}</label><label class="evr-nm-f"><span>البيان</span>${opt("desc")}</label>
      <label class="evr-nm-f"><span>مدين (سحب)</span>${opt("debit")}</label><label class="evr-nm-f"><span>دائن (إيداع)</span>${opt("credit")}</label>
      <label class="evr-nm-f"><span>مبلغ بإشارة (بدل مدين/دائن)</span>${opt("amount")}</label><label class="evr-nm-f"><span>الرصيد</span>${opt("bal")}</label></div></details>`;
  }
  window.tlBankRun = () => {
    const B = T.bk; if (!B) return; const M = B.map, acc = $("tlBkAcc").value;
    const st = B.data.map((r, i) => {
      const g = M.date >= 0 ? toG(r[M.date]) : ""; let amt = 0;
      if (M.debit >= 0 || M.credit >= 0) amt = (M.credit >= 0 ? Math.abs(num(r[M.credit])) : 0) - (M.debit >= 0 ? Math.abs(num(r[M.debit])) : 0);
      else if (M.amount >= 0) amt = num(r[M.amount]);
      return { i, g, amt: r2(amt), d: M.desc >= 0 ? String(r[M.desc] || "") : "", bal: M.bal >= 0 ? num(r[M.bal]) : null };
    }).filter(x => x.g && Math.abs(x.amt) >= 0.01);
    if (!st.length) { $("tlBkOut").innerHTML = '<div class="tl-bad">لم أجد حركات بتاريخ ومبلغ في الملف — راجع أعمدة الملف أعلاه.</div>'; return; }
    const from = st.reduce((a, x) => x.g < a ? x.g : a, "9999"), to = st.reduce((a, x) => x.g > a ? x.g : a, "0000");
    const add = (g, n) => { const d = new Date(g); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
    const led = unifiedLedger().entries.filter(e => e.acc === acc && e.g >= add(from, -5) && e.g <= add(to, 5)).map(e => ({ g: e.g, amt: r2(e.rev - e.exp), d: e.t.desc || "", h: e.t.hDate, used: false }));
    const ledIn = led.filter(e => e.g >= from && e.g <= to);
    const dd = (a, b) => Math.abs((Date.parse(a) - Date.parse(b)) / 86400000);
    const unSt = [];
    st.slice().sort((a, b) => a.g.localeCompare(b.g)).forEach(s => {
      let best = null; led.forEach(e => { if (e.used || Math.abs(e.amt - s.amt) >= 0.01) return; const k = dd(e.g, s.g); if (k <= 5 && (!best || k < best.k)) best = { e, k }; });
      if (best) { best.e.used = true; s.match = best.e; } else unSt.push(s);
    });
    const unLed = ledIn.filter(e => !e.used);
    const matched = st.length - unSt.length;
    const lastBal = st.filter(x => x.bal !== null && !isNaN(x.bal)).sort((a, b) => a.g.localeCompare(b.g) || a.i - b.i).pop();
    T.bkRes = { acc, from, to, st, unSt, unLed, matched };
    const li = (x, side) => `<tr><td class="c">${gFmt(x.g)}</td><td>${E(x.d)}</td><td class="n ${x.amt < 0 ? "neg" : "pos"}">${fmtNum(x.amt)}</td></tr>`;
    $("tlBkOut").innerHTML = `<div class="tl-sum" style="margin-top:10px;"><span class="tl-s ok">✅ مطابق ${matched}</span><span class="tl-s err">🏦 في الكشف فقط ${unSt.length}</span><span class="tl-s warn">📝 في البوابة فقط ${unLed.length}</span></div>
      <p class="tl-muted">الفترة: ${gFmt(from)} — ${gFmt(to)} · الحساب: ${E(acc)}${lastBal ? ` · رصيد آخر حركة في الكشف ${fmtNum(lastBal.bal)} مقابل الدفتري ${fmtNum(bookBalanceAt(acc, lastBal.g))} في ${gFmt(lastBal.g)}` : ""}</p>
      ${unSt.length ? `<div class="evn-sub">🏦 حركات في كشف البنك غير مسجلة في البوابة</div><div class="tl-tw"><table class="tl-t"><thead><tr><th>التاريخ</th><th>البيان في الكشف</th><th>المبلغ</th></tr></thead><tbody>${unSt.map(x => li(x)).join("")}</tbody></table></div>` : ""}
      ${unLed.length ? `<div class="evn-sub">📝 حركات مسجلة في البوابة وغير موجودة في الكشف</div><div class="tl-tw"><table class="tl-t"><thead><tr><th>التاريخ</th><th>البيان في البوابة</th><th>المبلغ</th></tr></thead><tbody>${unLed.map(x => li(x)).join("")}</tbody></table></div>` : ""}
      ${!unSt.length && !unLed.length ? '<div class="tl-ok">✅ كل حركات الكشف مطابقة للبوابة في هذه الفترة.</div>' : '<p class="tl-hint">💡 الحركة الموجودة في الكشف فقط غالباً لم تُسجَّل في البوابة، أو سُجّلت بمبلغ أو حساب مختلف. والموجودة في البوابة فقط قد تكون شيكاً لم يُصرف بعد أو خطأ في الإدخال.</p>'}
      <div class="evr-nm-a" style="margin-top:8px;"><button type="button" class="btn-action btn-outline" onclick="tlBankExcel()">📥 تنزيل النتيجة Excel</button></div>`;
  };
  window.tlBankExcel = () => {
    const R = T.bkRes; if (!R) return;
    loadSheetJS(() => {
      const wb = XLSX.utils.book_new();
      const s1 = [["الحالة", "التاريخ", "البيان", "المبلغ", "المقابل في البوابة"]].concat(R.st.map(x => [x.match ? "مطابق" : "في الكشف فقط", gFmt(x.g), x.d, x.amt, x.match ? x.match.d : ""]));
      const s2 = [["التاريخ", "البيان", "المبلغ"]].concat(R.unLed.map(x => [gFmt(x.g), x.d, x.amt]));
      const a = XLSX.utils.aoa_to_sheet(s1), b = XLSX.utils.aoa_to_sheet(s2); a["!cols"] = [{ wch: 14 }, { wch: 12 }, { wch: 50 }, { wch: 14 }, { wch: 50 }]; b["!cols"] = [{ wch: 12 }, { wch: 50 }, { wch: 14 }];
      wb.Workbook = { Views: [{ RTL: true }] };
      XLSX.utils.book_append_sheet(wb, a, "حركات الكشف"); XLSX.utils.book_append_sheet(wb, b, "في البوابة فقط");
      XLSX.writeFile(wb, `مطابقة_${R.acc}_${R.from}_${R.to}.xlsx`);
    });
  };

  // ======================================================================
  // 8) رسائل التذكير لكل الفروع دفعة واحدة
  // ======================================================================
  function ncMsgs() {
    const y = ($("ncYear") || {}).value || activeYear;
    const tpl = ($("ncTemplate") || {}).value || NC_DEFAULT_TEMPLATE.replace(/\\n/g, "\n");
    const ppl = ((nonContrib && nonContrib.people) || []).filter(p => (p.years || {})[y] === true && ncObliged(p));
    const brs = [...new Set(ppl.map(p => p.branch))].sort(arCmp);
    return { y, list: brs.map(b => { const rows = ppl.filter(p => p.branch === b); const names = rows.map((p, i) => `${i + 1}. ${shortName(p.name)}${window.payRefTag ? payRefTag(p) : ""}`).join("\n");
      return { b, n: rows.length, text: tpl.replace(/\{الفرع\}/g, b).replace(/\{السنة\}/g, y).replace(/\{العدد\}/g, rows.length).replace(/\{الأسماء\}/g, names) + (window.payFooter ? payFooter() : "") }; }) };
  }
  window.ncAllBranches = () => {
    const M = ncMsgs(); T.nc = M;
    sheet(`<h3>📨 رسائل التذكير لكل الفروع — ${M.y}هـ</h3><p class="evr-nm-o">رسالة جاهزة لكل فرع بأسماء غير المساهمين فيه (بدون مبالغ)، ترسلها لممثل الفرع أو مجموعته. النص من «رسالة التذكير» ويمكنك تعديله هناك.</p>
      ${M.list.length ? M.list.map((x, i) => `<div class="tl-nc"><div><b>${E(x.b)}</b> <span class="tl-cnt">${x.n}</span></div><div class="tl-nc-a"><button type="button" class="btn-action btn-outline att-btn" onclick="ncOne(${i},'copy')">📋 نسخ</button><button type="button" class="btn-action btn-green att-btn" onclick="ncOne(${i},'wa')">💬 واتساب</button></div></div>`).join("") : '<div class="tl-ok">✅ لا يوجد غير مساهمين ملزمين في هذه السنة.</div>'}
      <div class="evr-nm-msg ok" id="tlNcMsg"></div>
      <div class="evr-nm-a" style="margin-top:10px;">${M.list.length ? '<button type="button" class="btn-action btn-gold" onclick="ncOne(-1,\'copy\')">📋 نسخ كل الرسائل</button>' : ""}<button type="button" class="btn-action btn-outline" onclick="tlClose()">إغلاق</button></div>`);
  };
  window.ncOne = async (i, how) => {
    const M = T.nc; if (!M) return;
    const txt = i < 0 ? M.list.map(x => `━━━━ ${x.b} ━━━━\n${x.text}`).join("\n\n") : M.list[i].text;
    if (how === "wa") { window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank"); return; }
    const ok = await copyText(txt); const m = $("tlNcMsg"); if (m) m.textContent = ok ? (i < 0 ? "✅ نُسخت كل الرسائل" : `✅ نُسخت رسالة فرع ${M.list[i].b}`) : "تعذّر النسخ";
  };

  // ======================================================================
  // 10) آخر دخول للحسابات وعمر رمز الدخول
  // ======================================================================
  const origRenderUsers = window.renderUsers;
  if (typeof origRenderUsers === "function") window.renderUsers = function () {
    origRenderUsers();
    const items = document.querySelectorAll("#usrList .att-item"); if (!items.length) return;
    const ago = iso => { if (!iso) return ""; const d = Math.floor((Date.now() - Date.parse(iso)) / 86400000); return d <= 0 ? "اليوم" : d === 1 ? "أمس" : `قبل ${d} يوماً`; };
    const paint = seen => items.forEach((el, i) => {
      const u = usrCache[i]; if (!u) return; let tag = el.querySelector(".tl-seen"); if (!tag) { tag = document.createElement("div"); tag.className = "tl-seen"; (el.querySelector(".nm") || el).appendChild(tag); }
      const pinD = u.pinAt ? Math.floor((Date.now() - Date.parse(u.pinAt)) / 86400000) : null, s = (seen || {})[u.id];
      tag.innerHTML = `${seen ? (s ? `🕒 آخر دخول: ${ago(s)}` : "🕒 لم يدخل بعد") : ""}${pinD !== null ? ` · 🔑 الرمز ${pinD > 180 ? `<b class="old">منذ ${pinD} يوماً — يُنصح بتغييره</b>` : `منذ ${pinD} يوماً`}` : ""}`;
    });
    paint(T.seen || null);
    bkCall({ action: "usrSeen" }).then(out => { if (out && out.seen) { T.seen = out.seen; paint(out.seen); } }).catch(() => {});
  };
})();

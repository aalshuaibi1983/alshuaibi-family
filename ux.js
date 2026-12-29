// ===== تحسينات العرض: الوضع الليلي — شريط التنقل السفلي للجوال — الصفحة الرئيسية — حجم الخط — رسوم بيانية إضافية =====
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- الأنماط ----------
  const css = document.createElement("style");
  css.textContent = `
  button,input,select,textarea{font-family:inherit}
  html[data-theme=dark]{filter:invert(.9) hue-rotate(180deg);background:#111}
  html[data-theme=dark] img,html[data-theme=dark] video,html[data-theme=dark] iframe,html[data-theme=dark] .ux-noinv,html[data-theme=dark] .app-header,html[data-theme=dark] #lockScreen{filter:invert(1) hue-rotate(180deg)}
  html[data-theme=dark] .app-header img,html[data-theme=dark] #lockScreen img{filter:none}
  .ux-tools{display:inline-flex;gap:4px;align-items:center}
  .ux-tools button{border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.12);color:inherit;border-radius:999px;height:32px;min-width:34px;padding:0 9px;font-weight:800;cursor:pointer;font-size:13px}
  .ux-bnav{display:none}
  @media (max-width:760px){
    .ux-bnav{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:900;background:#fff;border-top:1px solid #DCE5DD;box-shadow:0 -3px 12px rgba(0,0,0,.08);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
    .ux-bnav button{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10.5px;font-weight:700;color:#5C6B5E;padding:4px 2px;border-radius:10px;min-width:0;cursor:pointer}
    .ux-bnav button i{font-style:normal;font-size:20px;line-height:1.1}
    .ux-bnav button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
    .ux-bnav button.on{color:#2F5233;background:#EAF3E6}
    body.ux-hasbnav{padding-bottom:70px}
    body.ux-hasbnav .nav-tabs{display:none!important}
    table td,table th{font-size:13.5px}
  }
  .ux-more{position:fixed;inset:0;z-index:950;background:rgba(0,0,0,.35);display:flex;align-items:flex-end}
  .ux-more>div{background:#fff;width:100%;border-radius:18px 18px 0 0;padding:14px 12px calc(14px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .ux-more button{border:1px solid #DCE5DD;background:#F7FAF6;border-radius:12px;padding:12px 4px;font-weight:700;font-size:12.5px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
  .ux-more button i{font-style:normal;font-size:22px}
  #homeView .hm-hi{font-size:1.25rem;font-weight:800;color:var(--primary-dark);margin:4px 2px 12px}
  #homeView .hm-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px}
  #homeView .hm-k div{background:var(--card-bg);border:1px solid var(--border);border-radius:14px;padding:12px 14px}
  #homeView .hm-k span{display:block;color:var(--muted);font-size:.85rem;font-weight:700}#homeView .hm-k b{font-size:1.35rem}
  #homeView .hm-box{background:var(--card-bg);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin-bottom:14px}
  #homeView .hm-box h3{font-size:1rem;margin:0 0 8px;color:var(--primary-dark)}
  #homeView .hm-ev{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px dashed var(--border)}#homeView .hm-ev:first-of-type{border-top:0}
  #homeView .hm-ev .d{min-width:62px;text-align:center;background:var(--gold-bg);border:1px solid var(--gold-light);border-radius:10px;padding:3px 4px;font-size:.78rem;font-weight:800;color:#7A5B00}
  #homeView .hm-go{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
  #homeView .hm-go button{border:1px solid var(--border);background:var(--gold-bg);border-radius:12px;padding:12px 6px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.88rem;color:var(--text)}
  #homeView .hm-go button i{font-style:normal;font-size:24px}
  .ux-ch{background:var(--card-bg);border:1px solid var(--border);border-radius:14px;padding:12px 14px;margin:14px 0}
  .ux-ch h3{font-size:1rem;margin:0 0 8px;color:var(--primary-dark)}
  .ux-ch-row{display:grid;grid-template-columns:2fr 1fr;gap:14px}@media (max-width:760px){.ux-ch-row{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);

  // ---------- الوضع الليلي ----------
  function theme(t) {
    if (!t) t = LS.get("ux_theme") || (matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", t);
    const b = $("uxThemeBtn"); if (b) { b.textContent = t === "dark" ? "☀️" : "🌙"; b.title = t === "dark" ? "الوضع النهاري" : "الوضع الليلي"; }
  }
  window.uxTheme = () => { const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; LS.set("ux_theme", t); theme(t); };
  theme();

  // ---------- حجم الخط ----------
  const FS = [90, 100, 112, 125, 140];
  function font(i) { if (i == null) i = Number(LS.get("ux_fs")); if (!(i >= 0 && i < FS.length)) i = 1; LS.set("ux_fs", i); document.documentElement.style.fontSize = FS[i] + "%"; document.body && (document.body.style.fontSize = FS[i] === 100 ? "" : FS[i] / 100 + "rem"); return i; }
  window.uxFont = d => { font(Math.max(0, Math.min(FS.length - 1, font() + d))); };

  // ---------- الصفحة الرئيسية ----------
  function addHome() {
    const fv = $("financeView"); if (!fv || $("homeView")) return;
    fv.insertAdjacentHTML("beforebegin", '<div id="homeView" style="display:none;"></div>');
    const nav = document.querySelector(".nav-tabs"); if (nav) nav.insertAdjacentHTML("afterbegin", '<button class="nav-tab" id="tabHomeBtn" onclick="switchView(\'home\')">🏠 الرئيسية</button>');
    const hdr = $("lockBtn"); if (hdr) hdr.insertAdjacentHTML("beforebegin", '<span class="ux-tools"><button type="button" onclick="uxFont(-1)" title="تصغير الخط">A−</button><button type="button" onclick="uxFont(1)" title="تكبير الخط">A+</button><button type="button" id="uxThemeBtn" onclick="uxTheme()"></button></span>');
    theme(document.documentElement.getAttribute("data-theme"));
    const origSV = window.switchView;
    window.switchView = function (v) {
      origSV(v); if (window.__uxUnlocked) window.__uxNav = 1;
      const hv = $("homeView"), b = $("tabHomeBtn"); if (hv) hv.style.display = v === "home" ? "block" : "none"; if (b) b.classList.toggle("active", v === "home");
      if (v === "home") renderHome();
      paintNav();
    };
  }
  const fmt = n => { try { return fmtNum(n); } catch (e) { return Number(n || 0).toLocaleString("en"); } };
  async function renderHome() {
    const box = $("homeView"); if (!box) return;
    const me = (typeof reqMe !== "undefined" && reqMe && reqMe.name ? reqMe : null) || (window.uxMe ? { name: window.uxMe.name.replace(/ بن /g, " ") } : null), k = (typeof finData !== "undefined" && finData && finData.kpis) || {};
    const rev = Number(k.totalRevenue || 0), exp = Number(k.totalExpense || 0), bal = Number(k.netBalance || rev - exp);
    const h = new Date().getHours(), hi = h < 12 ? "صباح الخير" : "مساء الخير";
    const tabs = [...document.querySelectorAll(".nav-tabs .nav-tab")].filter(b => b.id !== "tabHomeBtn" && b.style.display !== "none");
    box.innerHTML = `<div class="hm-hi">${hi}${me && me.name ? "، " + E(String(me.name).split(" ")[0]) : ""} 👋</div>
      <div class="hm-k"><div><span>💰 الإيرادات ${typeof activeYear !== "undefined" ? activeYear + "هـ" : ""}</span><b class="rev-val">${fmt(rev)}</b></div><div><span>💸 المصروفات</span><b style="color:var(--exp-red)">${fmt(exp)}</b></div><div><span>🏦 الرصيد</span><b style="color:var(--primary)">${fmt(bal)}</b></div></div>
      <div class="hm-box"><h3>🗓️ المواعيد القادمة</h3><div id="hmCal" class="tl-muted">⏳</div></div>
      ${$("myStatusInput") ? `<div class="hm-box"><h3>🔎 حالة مساهمتي</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="rec-input" id="hmMy" style="flex:1;min-width:180px" placeholder="اكتب اسمك الثلاثي" value="${E(me && me.name || "")}"><button type="button" class="btn-action btn-gold" onclick="uxMy()">عرض</button></div></div>` : ""}
      <div class="hm-box"><h3>📣 مناسبات الأسرة</h3><div id="hmOcc" class="tl-muted">⏳</div><div class="hm-go" style="margin-top:8px"><button type="button" onclick="uxOcc()"><i>➕</i>أضف مناسبة</button></div></div>
      <div class="hm-box"><h3>👤 خدماتي</h3><div class="hm-go"><button type="button" onclick="uxAcct()"><i>👤</i>حسابي</button><button type="button" onclick="uxHist()"><i>📜</i>سجل مساهماتي</button><button type="button" onclick="uxPay()"><i>🧾</i>رفع إيصال تحويل</button><button type="button" onclick="uxAid()"><i>🤝</i>طلب مساعدة (سري)</button></div></div>
      <div class="hm-box" id="hmMgr" style="display:none"><h3>🛠️ للإدارة واللجان</h3><div class="hm-go" id="hmMgrG"></div></div>
      <div class="hm-box"><h3>🌳 من المشجرة</h3><div class="hm-go"><button type="button" onclick="uxFam()"><i>👨‍👩‍👧</i>حدّث بيانات أسرتي</button><button type="button" onclick="uxDir()"><i>📞</i>دليل التواصل</button><button type="button" onclick="uxArc()"><i>📜</i>أرشيف الأسرة</button>${typeof isAdmin !== "undefined" && isAdmin ? '<button type="button" onclick="uxReport()"><i>📘</i>تقرير الجمعية العمومية</button><button type="button" onclick="uxJoinGo()"><i>📝</i>طلبات التسجيل <b id="hmJoinN" class="adm-badge" style="display:none"></b></button>' : ""}</div></div>
      <div class="hm-box" id="hmNew" style="display:none"><h3>🌱 أحدث المواليد في الأسرة</h3><div id="hmNewL" class="tr-chips"></div></div>
      <div class="hm-box"><h3>⚡ وصول سريع</h3><div class="hm-go">${tabs.map(b => { const t = b.textContent.trim(), m = t.match(/^(\S+)\s+(.*)$/); return `<button type="button" onclick="document.getElementById('${b.id}').click()"><i>${E(m ? m[1] : "•")}</i>${E((m ? m[2] : t).replace(/\s*\d+$/, ""))}</button>`; }).join("")}</div></div>`;
    if (typeof isAdmin !== "undefined" && isAdmin) reqCall({ action: "joinList", count: 1 }).then(r => { const b = $("hmJoinN"); if (b && r.pending) { b.textContent = r.pending; b.style.display = ""; } }).catch(() => {});
    renderOcc(); renderMgr();
    { const tb = $("tabTreeBtn"); if (tb && tb.style.display !== "none" && window.trNewborns) window.trNewborns().then(L => { const b = $("hmNew"), l = $("hmNewL"); if (!b || !l || !L.length) return; b.style.display = "";
      l.innerHTML = L.slice(0, 10).map(p => `<button type="button" class="tr-chip${p.f ? " f" : ""}" onclick="trOpenPerson('${p.id}')">🌱 ${E(p.nasab)}${p.by ? ` <small>${E(p.by)}هـ</small>` : ""}</button>`).join(""); }).catch(() => {}); }
    const cal = $("hmCal"); if (!cal) return;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const L = window.plCalItems ? (await window.plCalItems()).filter(x => x.g >= today).slice(0, 6) : [];
      cal.classList.toggle("tl-muted", !L.length);
      cal.innerHTML = L.length ? L.map(x => { const d = new Date(x.g + "T12:00:00"); return `<div class="hm-ev"><span class="d">${E(d.toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "short" }))}</span><div><b>${E(x.title)}</b>${x.note ? `<br><small class="tl-muted">${E(x.note)}</small>` : ""}</div></div>`; }).join("") : "لا توجد مواعيد قادمة.";
    } catch (e) { cal.textContent = "—"; }
  }
  // دليل التواصل وأرشيف الأسرة — لكل من دخل البوابة (الأرقام بموافقة أصحابها فقط)
  function uxSheet(title, body) {
    let m = $("uxSheet"); if (m) m.remove(); m = document.createElement("div"); m.id = "uxSheet"; m.className = "ux-more"; m.onclick = e => { if (e.target === m) m.remove(); };
    m.innerHTML = `<div style="display:block;max-height:82vh;overflow:auto;max-width:720px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:1.05rem;color:var(--primary-dark)">${title}</b><button type="button" class="btn-action btn-outline" style="flex:0 0 auto;align-self:center" onclick="document.getElementById('uxSheet').remove()">✕</button></div><div id="uxSheetB">${body}</div></div>`;
    document.body.appendChild(m); return $("uxSheetB");
  }
  const call = b => reqCall(b);
  const wa = t => { let d = String(t || "").replace(/\D/g, ""); if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1); return d; };
  window.uxDir = async () => {
    const b = uxSheet("📞 دليل التواصل", "⏳ جارٍ التحميل...");
    try {
      const L = (await call({ action: "treeDir" })).list || []; window.__uxDir = L;
      const paint = q => { const k = String(q || "").trim(); const R = k ? L.filter(x => x.nasab.includes(k)) : L;
        $("uxDirL").innerHTML = R.map(x => `<div style="display:flex;gap:8px;align-items:center;border:1px solid var(--border);border-radius:12px;padding:7px 9px;margin-bottom:6px">${x.ph ? `<img src="${x.ph}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">` : "👨"}<b style="flex:1;font-size:.92rem">${E(x.nasab)}</b><a class="btn-action btn-outline" href="tel:${E(x.tel)}">📞</a><a class="btn-action btn-outline" href="https://wa.me/${E(wa(x.tel))}" target="_blank" rel="noopener">💬</a></div>`).join("") || '<div class="tl-muted" style="padding:16px;text-align:center">لا توجد نتائج.</div>'; };
      b.innerHTML = `<p class="tl-muted" style="margin:0 0 8px">تظهر هنا أرقام من وافقوا على ظهورها فقط.</p><input class="rec-input" placeholder="🔍 ابحث بالاسم…" oninput="uxDirQ(this.value)" style="width:100%;margin-bottom:8px"><div id="uxDirL"></div>`;
      window.uxDirQ = paint; paint("");
      if (!L.length) $("uxDirL").innerHTML = '<div class="tl-muted" style="padding:16px;text-align:center">لا توجد أرقام بعد — تضيفها لجنة التوثيق بموافقة أصحابها.</div>';
    } catch (e) { b.innerHTML = `<b style="color:#B42318">تعذّر التحميل: ${E(e.message)}</b>`; }
  };
  window.uxArc = async () => {
    const b = uxSheet("📜 أرشيف الأسرة", "⏳ جارٍ التحميل...");
    try {
      const L = (await call({ action: "treeArc" })).list || []; window.__uxArc = L;
      b.innerHTML = L.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${L.map((x, i) => `<button type="button" class="btn-action btn-outline" style="flex-direction:column;padding:12px 6px" onclick="uxArcOpen(${i})"><span style="font-size:28px">${/pdf/.test(x.mime || "") ? "📄" : "🖼️"}</span><b>${E(x.t)}</b><small class="tl-muted">${E(x.nasab)}${x.at ? " · " + E(x.at) : ""}</small></button>`).join("")}</div>` : '<div class="tl-muted" style="padding:16px;text-align:center">لا توجد وثائق بعد.</div>';
    } catch (e) { b.innerHTML = `<b style="color:#B42318">تعذّر التحميل: ${E(e.message)}</b>`; }
  };
  window.uxArcOpen = async i => {
    const x = (window.__uxArc || [])[i]; if (!x) return;
    const b = uxSheet("📜 " + E(x.t), `<p class="tl-muted">${E(x.nasab)}</p><div id="uxArcV">⏳ جارٍ التحميل...</div><button type="button" class="btn-action btn-outline" style="margin-top:8px" onclick="uxArc()">رجوع</button>`);
    try {
      const out = await call({ action: "treeFile", id: x.id });
      const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(out.data), c => c.charCodeAt(0))], { type: out.mime || x.mime }));
      $("uxArcV").innerHTML = /pdf/.test(out.mime || x.mime) ? `<iframe src="${url}" style="width:100%;height:65vh;border:0"></iframe>` : `<img src="${url}" alt="" style="max-width:100%;border-radius:10px">`;
    } catch (e) { $("uxArcV").innerHTML = `<b style="color:#B42318">تعذّر فتح الملف: ${E(e.message)}</b>`; }
  };
  // ---------- الرمز الشخصي: معرفة العضو تلقائياً ----------
  async function uxWho() {
    try { const r = await reqCall({ action: "treeWho" }); window.uxMe = r.me || null; if (r.me && r.me.tid) LS.set("tr_me", r.me.tid); if ($("homeView") && $("homeView").style.display === "block") renderHome(); } catch (e) { window.uxMe = null; }
  }
  // ---------- «حدّث بيانات أسرتي» ----------
  window.uxFam = () => {
    const me = window.uxMe, row = i => `<div class="uxk" style="display:grid;grid-template-columns:1fr 90px 100px;gap:6px;margin-bottom:6px"><input class="rec-input" style="min-width:0;width:100%" placeholder="الاسم" data-k="n"><select class="rec-input" style="min-width:0;width:100%" data-k="g"><option value="m">ذكر</option><option value="f">أنثى</option></select><input class="rec-input" style="min-width:0;width:100%" type="number" inputmode="numeric" placeholder="الميلاد هـ" data-k="by"></div>`;
    const b = uxSheet("👨‍👩‍👧 حدّث بيانات أسرتي", `<p class="tl-muted" style="margin:0 0 8px">يصل طلبك إلى لجنة التوثيق لمراجعته وإضافته للمشجرة.</p>
      ${me ? `<p style="margin:0 0 8px">باسم: <b>${E(me.name)}</b></p>` : `<label style="display:block;margin-bottom:8px">اسمك الكامل (رباعي)<input class="rec-input" id="ufFrom" style="width:100%" placeholder="مثال: محمد عبدالله أحمد الشعيبي"></label>`}
      <label style="display:block;margin-bottom:8px">سنة ميلادك (هجري، اختياري)<input class="rec-input" id="ufMyBy" type="number" inputmode="numeric" style="width:100%" placeholder="مثال: 1405"></label>
      <div style="font-weight:700;margin:6px 0">الأبناء والبنات (المواليد الجدد أو غير المسجّلين)</div><div id="ufKids">${row(0)}${row(1)}</div>
      <button type="button" class="btn-action btn-outline" onclick="document.getElementById('ufKids').insertAdjacentHTML('beforeend', this.dataset.r)" data-r="${row(9).replace(/"/g, "&quot;")}">➕ اسم آخر</button>
      <label style="display:block;margin:10px 0 4px">رقم جوالك (اختياري)<input class="rec-input" id="ufTel" dir="ltr" inputmode="tel" style="width:100%" placeholder="05xxxxxxxx"></label>
      <label style="display:flex;gap:6px;align-items:center;font-size:.9rem"><input type="checkbox" id="ufOk"> أوافق على ظهور رقمي في دليل التواصل لأفراد الأسرة</label>
      <label style="display:block;margin:8px 0">ملاحظات (اختياري)<textarea class="rec-input" id="ufTxt" rows="2" style="width:100%"></textarea></label>
      <div id="ufMsg" style="font-weight:700;margin:6px 0"></div><button type="button" class="btn-action btn-gold" onclick="uxFamSend()">📨 إرسال</button>`);
  };
  window.uxFamSend = async () => {
    const kids = [...document.querySelectorAll("#ufKids .uxk")].map(r => ({ n: r.querySelector('[data-k="n"]').value.trim(), g: r.querySelector('[data-k="g"]').value, by: Number(r.querySelector('[data-k="by"]').value) || 0 })).filter(k => k.n);
    const body = { action: "treeFam", from: ($("ufFrom") || {}).value || "", myBy: Number($("ufMyBy").value) || 0, kids, phone: $("ufTel").value, telOk: $("ufOk").checked, text: $("ufTxt").value };
    const m = $("ufMsg"); if (!window.uxMe && String(body.from).trim().split(/\s+/).length < 3) { m.textContent = "اكتب اسمك الكامل (ثلاثي على الأقل)."; return; }
    m.textContent = "⏳ جارٍ الإرسال...";
    try { await reqCall(body); m.innerHTML = '<span style="color:var(--rev-green)">✅ وصل طلبك إلى لجنة التوثيق، شكراً لك.</span>'; } catch (e) { m.textContent = e.message === "fields" ? "أضف اسماً أو رقماً أو ملاحظة على الأقل." : "تعذّر الإرسال: " + e.message; }
  };
  // ---------- تقرير الجمعية العمومية السنوي (للمدير) ----------
  const hyOf = d => { try { return Number(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", timeZone: "Asia/Riyadh" }).format(new Date(d)).replace(/\D/g, "")); } catch (e) { return 0; } };
  window.uxReport = async () => {
    const b = uxSheet("📘 تقرير الجمعية العمومية", "⏳ جارٍ تجهيز التقرير..."), Y = Number(typeof activeYear !== "undefined" ? activeYear : 1448);
    const k = (finData && finData.kpis) || {}, acc = (finData && finData.accounts) || [], months = (finData && finData.months) || [], cs = contribData || {};
    let decs = [], births = [], deaths = [], treeTot = 0;
    try { decs = window.decLoad ? (await decLoad()) || [] : []; } catch (e) {}
    try { const t = (await reqCall({ action: "treeGet" })).tree || {}; const P = t.people || [], by = {}; P.forEach(p => { by[p.id] = p; }); treeTot = P.length;
      const nas = id => { const L = []; let x = by[id], g = 0; while (x && g++ < 5) { L.push(x.n); x = by[x.p]; } return L.length < 2 ? (L[0] || "") : L[0] + (by[id].g === "f" ? " بنت " : " بن ") + L.slice(1).join(" بن "); };
      births = P.filter(p => p.a0 && hyOf(p.a0) === Y && !p.d).map(p => (p.g === "f" ? "♀ " : "♂ ") + nas(p.id)); deaths = P.filter(p => p.dAt && hyOf(p.dAt) === Y).map(p => nas(p.id)); } catch (e) {}
    const evs = ((typeof eventsData !== "undefined" && eventsData && eventsData.list) || []);
    const f2 = n => fmt(n), row = (a, v) => `<tr><td>${a}</td><td class="n">${v}</td></tr>`;
    const html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>تقرير الجمعية العمومية ${Y}هـ</title><style>body{font-family:Tahoma,Arial;margin:14mm;color:#1A241B}h1{color:#1E3821;text-align:center;margin:0}h2{color:#2F5233;border-bottom:2px solid #C9A227;padding-bottom:4px;margin-top:22px}table{width:100%;border-collapse:collapse;font-size:12pt}td,th{border:1px solid #CBD8CC;padding:6px 8px}th{background:#2F5233;color:#F7E9B8}.n{text-align:center}.sub{text-align:center;color:#5C6B5E}.k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.k div{border:1.5px solid #C9A227;border-radius:8px;padding:8px;text-align:center}.k b{display:block;font-size:15pt}ul{margin:4px 0;padding-right:20px}@page{size:A4;margin:12mm}</style></head><body>
      <h1>التقرير السنوي للجمعية العمومية</h1><p class="sub">مجلس أسرة الشعيبي بالأحساء — لعام ${Y}هـ — أُعدّ في ${new Date().toLocaleDateString("ar-SA-u-ca-islamic-umalqura")}</p>
      <h2>أولاً: الملخص المالي</h2><div class="k"><div>إجمالي الإيرادات<b>${f2(k.totalRevenue)}</b></div><div>إجمالي المصروفات<b>${f2(k.totalExpense)}</b></div><div>الرصيد<b>${f2(k.netBalance)}</b></div></div>
      <table style="margin-top:8px"><tr><th>الحساب</th><th>الإيراد</th><th>المصروف</th><th>الرصيد</th></tr>${acc.map(a => `<tr><td>${E(a.name)}</td><td class="n">${f2(a.revenue)}</td><td class="n">${f2(a.expense)}</td><td class="n">${f2(a.balance)}</td></tr>`).join("")}</table>
      <table style="margin-top:8px"><tr><th>الشهر</th><th>الإيراد</th><th>المصروف</th></tr>${months.filter(m => Number(m.totalRev || 0) || Number(m.totalExp || 0)).map(m => `<tr><td>${E(m.month)}</td><td class="n">${f2(m.totalRev)}</td><td class="n">${f2(m.totalExp)}</td></tr>`).join("")}</table>
      <h2>ثانياً: المساهمات</h2><table>${row("الرجال الملزمون", (cs.menSummary || {}).obligated || 0)}${row("المساهمون من الرجال", (cs.menSummary || {}).contributors || 0)}${row("نسبة الالتزام", (cs.menSummary || {}).obligated ? Math.round(((cs.menSummary || {}).contributors || 0) / cs.menSummary.obligated * 100) + "%" : "—")}${row("عدد المساهمات من النساء", (cs.womenList || []).length)}</table>
      <table style="margin-top:8px"><tr><th>الفرع</th><th>الملزمون</th><th>المساهمون</th><th>النسبة</th></tr>${(cs.branchesSummary || []).map(x => `<tr><td>${E(x.name)}</td><td class="n">${x.obligated || 0}</td><td class="n">${x.contributors || 0}</td><td class="n">${x.obligated ? Math.round((x.contributors || 0) / x.obligated * 100) + "%" : "—"}</td></tr>`).join("")}</table>
      <h2>ثالثاً: الفعاليات (${evs.length})</h2>${evs.length ? `<ul>${evs.map(e => `<li>${E(e.title)}${e.date ? " — " + E(e.date) : ""}</li>`).join("")}</ul>` : "<p>—</p>"}
      <h2>رابعاً: القرارات (${decs.length})</h2>${decs.length ? `<table><tr><th>القرار</th><th>الحالة</th></tr>${decs.map(d => `<tr><td>${E(d.title || d.text || "")}</td><td class="n">${E({ open: "قيد التنفيذ", done: "منفّذ", cancel: "ملغى" }[d.status] || d.status || "")}</td></tr>`).join("")}</table>` : "<p>—</p>"}
      <h2>خامساً: المشجرة</h2><table>${row("عدد المسجّلين في المشجرة", treeTot)}${row("أسماء أُضيفت هذا العام", births.length)}${row("وفيات سُجّلت هذا العام", deaths.length)}</table>
      ${births.length ? `<p><b>الأسماء المضافة:</b></p><ul>${births.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : ""}${deaths.length ? `<p><b>انتقل إلى رحمة الله:</b></p><ul>${deaths.map(x => `<li>${E(x)} — رحمه الله</li>`).join("")}</ul>` : ""}
      <p class="sub" style="margin-top:30px">والله ولي التوفيق</p></body></html>`;
    T_report = html;
    b.innerHTML = `<p>التقرير جاهز لعام <b>${Y}هـ</b> (السنة المعروضة في البوابة). يمكنك طباعته أو حفظه PDF.</p><button type="button" class="btn-action btn-gold" onclick="uxReportOpen()">🖨️ فتح التقرير للطباعة / PDF</button>`;
  };
  let T_report = "";
  window.uxReportOpen = () => { const w = window.open("", "_blank"); if (!w) return alert("اسمح بالنوافذ المنبثقة"); w.document.write(T_report.replace("</body>", "<script>setTimeout(()=>print(),400)<\/script></body>")); w.document.close(); };

  async function renderMgr() {
    const g = $("hmMgrG"), box = $("hmMgr"); if (!g) return; const adm = typeof isAdmin !== "undefined" && isAdmin; let html = "";
    if (adm) html += `<button type="button" onclick="uxPayAdmin()"><i>🧾</i>إيصالات التحويل</button><button type="button" onclick="uxOccAdmin()"><i>📣</i>إدارة المناسبات <b id="hmOccN" class="adm-badge" style="display:none"></b></button><button type="button" onclick="uxBlood()"><i>🩸</i>المتبرعون بالدم</button>`;
    let aid = adm; if (!adm) { try { aid = !!(await reqCall({ action: "aidCan" })).can; } catch (e) {} }
    if (aid) html += `<button type="button" onclick="uxAidAdmin()"><i>🤝</i>طلبات المساعدة (سري)</button>`;
    g.innerHTML = html; box.style.display = html ? "" : "none";
    if (adm) reqCall({ action: "occList" }).then(r => { const b = $("hmOccN"); if (b && r.pending) { b.textContent = r.pending; b.style.display = ""; } }).catch(() => {});
  }
  window.uxJoinGo = () => { switchView("tree"); setTimeout(() => { try { trTab("join"); } catch (e) {} }, 900); };
  window.uxMy = () => { const v = ($("hmMy") || {}).value || ""; switchView("contributors"); const i = $("myStatusInput"); if (i) { i.value = v; try { searchMyStatus(); } catch (e) {} setTimeout(() => i.scrollIntoView({ behavior: "smooth", block: "center" }), 150); } };

  // ---------- شريط التنقل السفلي (الجوال) ----------
  const PRI = ["tabHomeBtn", "tabAdminBtn", "tabFinanceBtn", "tabContribBtn", "tabReqBtn", "tabEvUserBtn", "tabTreeBtn", "tabLedgerBtn"];
  function navItems() { return [...document.querySelectorAll(".nav-tabs .nav-tab")].filter(b => b.style.display !== "none").map(b => { const t = b.textContent.replace(/\s+/g, " ").trim(), m = t.match(/^(\S+)\s+(.*)$/); return { id: b.id, ic: m ? m[1] : "•", t: (m ? m[2] : t), on: b.classList.contains("active"), badge: (b.querySelector(".adm-badge") || {}).textContent || "" }; }); }
  function paintNav() {
    let bar = $("uxBNav"); const locked = $("lockScreen") && getComputedStyle($("lockScreen")).display !== "none";
    if (locked) { if (bar) bar.remove(); document.body.classList.remove("ux-hasbnav"); return; }
    const all = navItems(); if (all.length < 2) return;
    const pri = PRI.map(id => all.find(x => x.id === id)).filter(Boolean).slice(0, 4);
    if (!bar) { bar = document.createElement("nav"); bar.id = "uxBNav"; bar.className = "ux-bnav"; document.body.appendChild(bar); }
    document.body.classList.add("ux-hasbnav");
    const rest = all.filter(x => !pri.includes(x)), moreOn = rest.some(x => x.on);
    const short = s => s.replace(/^(المؤشرات المالية)$/, "المالية").replace(/^كشف الإيرادات والمصروفات$/, "الكشف").replace(/^صفحة الداعمين$/, "الداعمون").replace(/^طلبات الصرف.*$/, "الطلبات").replace(/^فعاليات لجنتي$/, "فعالياتي").replace(/^الخطط والتقويم$/, "التقويم").replace(/^لجنة المتابعة.*$/, "المتابعة").replace(/^لوحة التحكم$/, "التحكم").split(" ").slice(0, 2).join(" ");
    bar.innerHTML = pri.map(x => `<button type="button" class="${x.on ? "on" : ""}" onclick="document.getElementById('${x.id}').click()"><i>${E(x.ic)}</i><span>${E(short(x.t))}${x.badge && x.badge !== "0" ? " •" : ""}</span></button>`).join("") + (rest.length ? `<button type="button" class="${moreOn ? "on" : ""}" onclick="uxMore()"><i>☰</i><span>المزيد</span></button>` : "");
  }
  window.uxMore = () => {
    const rest = navItems(), m = document.createElement("div"); m.className = "ux-more"; m.onclick = e => { if (e.target === m) m.remove(); };
    m.innerHTML = `<div>${rest.map(x => `<button type="button" onclick="this.closest('.ux-more').remove();document.getElementById('${x.id}').click()"><i>${E(x.ic)}</i>${E(x.t)}</button>`).join("")}</div>`; document.body.appendChild(m);
  };

  // ---------- رسوم بيانية إضافية في المؤشرات المالية ----------
  function addCharts() {
    const anchor = $("monthsSvgChart"); if (!anchor || $("uxCharts")) return;
    const card = anchor.closest(".card, .chart-card, section") || anchor.parentNode;
    card.insertAdjacentHTML("afterend", '<div id="uxCharts" class="chart-box"></div>');
  }
  function renderCharts() {
    const box = $("uxCharts"); if (!box || typeof finData === "undefined" || !finData) return;
    const M = (finData.months || []).map(m => ({ t: m.month, v: Number(m.totalRev || 0) - Number(m.totalExp || 0) }));
    let c = 0; const cum = M.map(m => (c += m.v, { t: m.t, v: c })); const last = cum.reduce((i, m, k) => (M[k].v !== 0 ? k : i), -1);
    const P = cum.slice(0, Math.max(1, last + 1));
    const W = 460, H = 230, pl = 58, pr = 30, pt = 28, pb = 44, mx = Math.max(1, ...P.map(p => p.v)), mn = Math.min(0, ...P.map(p => p.v)), rg = mx - mn || 1;
    const X = i => pl + (P.length < 2 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (P.length - 1)), Y = v => pt + (mx - v) / rg * (H - pt - pb);
    const grid = [0, .25, .5, .75, 1].map(f => { const v = mn + f * rg; return `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E5ECE5"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="#5C6B5E">${Math.round(v).toLocaleString("en")}</text>`; }).join("");
    const line = P.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(" ");
    const area = `${line} L${X(P.length - 1).toFixed(1)},${Y(Math.max(0, mn))} L${X(0).toFixed(1)},${Y(Math.max(0, mn))} Z`;
    const svg1 = last < 0 ? '<div class="tl-muted" style="padding:20px;text-align:center">لا توجد حركة مالية بعد.</div>' : `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="تطور الرصيد التراكمي" direction="ltr" font-family="Tahoma, Arial">${grid}<path d="${area}" fill="#2F5233" opacity=".12"/><path d="${line}" fill="none" stroke="#2F5233" stroke-width="2.5"/>${P.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3.5" fill="#fff" stroke="#2F5233" stroke-width="2"><title>${E(p.t)}: ${fmt(p.v)}</title></circle><text x="${X(i)}" y="${H - pb + 16}" text-anchor="middle" font-size="12" fill="#5C6B5E">${P.length > 7 && i % 2 ? "" : E(p.t)}</text>`).join("")}<text x="${X(P.length - 1) + (P.length > 1 ? 4 : 0)}" y="${Y(P[P.length - 1].v) - 9}" text-anchor="${P.length > 1 ? "end" : "middle"}" font-size="13" font-weight="700" fill="#1E3821">${Math.round(P[P.length - 1].v).toLocaleString("en")}</text></svg>`;
    let svg2 = "";
    try {
      const s = (contribData && contribData.menSummary) || {}, ob = Number(s.obligated || 0), co = Number(s.contributors || 0);
      if (ob > 0) {
        const f = Math.min(1, co / ob), R = 62, C = 2 * Math.PI * R;
        svg2 = `<svg viewBox="0 0 180 180" width="100%" style="max-width:220px;display:block;margin:auto" font-family="Tahoma, Arial"><circle cx="90" cy="90" r="${R}" fill="none" stroke="#EDE6D0" stroke-width="22"/><circle cx="90" cy="90" r="${R}" fill="none" stroke="#2F5233" stroke-width="22" stroke-dasharray="${(f * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 90 90)" stroke-linecap="butt"/><text x="90" y="92" text-anchor="middle" font-size="26" font-weight="800" fill="#1E3821">${Math.round(f * 100)}%</text><text x="90" y="114" text-anchor="middle" font-size="11" fill="#5C6B5E">${co} من ${ob}</text></svg><div style="text-align:center;font-size:.85rem;color:var(--muted)">نسبة المساهمين من الرجال المكلّفين</div>`;
      }
    } catch (e) {}
    box.innerHTML = `<h3>📈 تطوّر الرصيد التراكمي خلال السنة</h3>${svg1}${svg2 ? `<h3 style="margin-top:14px">🎯 نسبة المشاركة في المساهمات</h3>${svg2}` : ""}`;
  }

  // ===================== حسابي، الإيصالات، المناسبات، المساعدة، سجل المساهمات، المتبرعون =====================
  const resizeImg = (file, S, q) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, S / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q || 0.75)); }; im.onerror = rej; im.src = r.result; }; r.onerror = rej; r.readAsDataURL(file); });
  const squareImg = (file, S) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const m = Math.min(im.width, im.height), c = document.createElement("canvas"); c.width = c.height = S; c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); res(c.toDataURL("image/jpeg", 0.75)); }; im.onerror = rej; im.src = r.result; }; r.readAsDataURL(file); });
  const b64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(f); });
  const dt = s => { try { return new Date(s).toLocaleDateString("ar-SA-u-ca-gregory"); } catch (e) { return ""; } };
  const ST = { new: "🆕 جديد", accepted: "✅ مقبول", rejected: "✕ مرفوض", approved: "✅ معتمد", review: "🔎 قيد الدراسة", done: "✔️ مُنجز" };
  const fld = (id, lab, attrs) => `<label style="display:block;margin:6px 0">${lab}<input class="rec-input" id="${id}" style="width:100%" ${attrs || ""}></label>`;
  const myName = () => (window.uxMe && window.uxMe.name) || (typeof reqMe !== "undefined" && reqMe && reqMe.name) || "";

  // ---- سجل المساهمات عبر السنوات ----
  const tok = s => String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").split(/\s+/).filter(w => w && !/^(بن|بنت|ابن|ال|آل|ال?شعيبي|الشعيبي|شعيبي)$/.test(w));
  function histFor(name) {
    const q = tok(name); if (q.length < 2) return null;
    const hit = n => { const t = tok(n); return q.every((w, i) => t[i] === w); };
    let ys = []; try { ys = [String(activeYear)].concat(Object.keys(yearStash || {})); } catch (e) { ys = [String(activeYear)]; }
    ys = [...new Set(ys)].sort((a, b) => b - a);
    return ys.map(y => { let src = null; try { src = portalYearSource(y); } catch (e) {} const cd = src && src.contribData; if (!cd) return { y, st: "?" };
      let r = null; (cd.menBranches || []).forEach(b => (b.subFamilies || []).forEach(sf => (sf.members || []).forEach(m => { if (!r && hit(m)) r = { y, st: "yes", br: b.name }; })));
      if (!r) (cd.womenList || []).forEach(w => { if (!r && hit(w.name)) r = { y, st: "yes", br: w.branch }; });
      return r || { y, st: "no" }; });
  }
  window.uxHist = () => {
    const b = uxSheet("📜 سجل مساهماتي عبر السنوات", `${fld("uhN", "الاسم (ثلاثي على الأقل)", `value="${E(myName().replace(/ (بن|بنت) /g, " "))}"`)}<button type="button" class="btn-action btn-gold" onclick="uxHistGo()">عرض</button><div id="uhR" style="margin-top:10px"></div>`);
    if (myName()) uxHistGo();
  };
  window.uxHistGo = () => { const R = histFor($("uhN").value), box = $("uhR"); if (!R) { box.textContent = "اكتب الاسم ثلاثياً."; return; }
    box.innerHTML = `<table class="tl-t" style="width:100%"><tbody>${R.map(r => `<tr><td><b>${r.y}هـ</b></td><td>${r.st === "yes" ? `✅ مساهم${r.br ? " — " + E(r.br) : ""}` : r.st === "no" ? "— لا توجد مساهمة مسجّلة" : "غير متاح"}</td></tr>`).join("")}</tbody></table><p class="tl-muted" style="font-size:.85rem">يعتمد على سجل المساهمين لكل سنة. إذا كان لديك ملاحظة فتواصل مع اللجنة المالية.</p>`; };

  // ---- حسابي ----
  window.uxAcct = async () => {
    const b = uxSheet("👤 حسابي", "⏳");
    let me; try { me = (await reqCall({ action: "acctGet" })).me; } catch (e) { b.innerHTML = e.message === "noacct" ? '<p>«حسابي» متاح للأعضاء المسجّلين الذين يدخلون بالجوال وكلمة المرور.</p><button type="button" class="btn-action btn-outline" onclick="uxHist()">📜 سجل مساهماتي</button>' : "تعذّر التحميل: " + E(e.message); return; }
    b.innerHTML = `<div style="display:flex;gap:10px;align-items:center">${me.ph ? `<img src="${me.ph}" style="width:64px;height:64px;border-radius:50%;object-fit:cover">` : '<span style="font-size:40px">👤</span>'}<div><b>${E(me.name)}</b><br><small class="tl-muted">فرع ${E(me.branch || "—")}</small></div></div>
      ${fld("uaPh", "الجوال", `dir="ltr" value="${E(me.phone || "")}"`)}${fld("uaEm", "البريد", `dir="ltr" value="${E(me.email || "")}"`)}
      <label style="display:block;margin:6px 0">فصيلة الدم<select class="rec-input" id="uaBl" dir="ltr" style="width:100%"><option value="">—</option>${["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(x => `<option ${x === me.blood ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <label style="display:block;margin:6px 0">تغيير الصورة<input type="file" accept="image/*" id="uaImg"></label>
      <div id="uaMsg" style="font-weight:700"></div><button type="button" class="btn-action btn-gold" onclick="uxAcctSave()">💾 حفظ</button>
      <div style="font-weight:800;margin-top:14px">🔐 تغيير كلمة المرور</div>${fld("uaOld", "كلمة المرور الحالية", 'type="password" dir="ltr"')}${fld("uaNew", "الجديدة (6 على الأقل)", 'type="password" dir="ltr"')}<button type="button" class="btn-action btn-outline" onclick="uxAcctPw()">تغيير</button><div id="uaPwM" style="font-weight:700"></div>
      <div style="font-weight:800;margin-top:14px">🧾 إيصالاتي</div><div id="uaPay" class="tl-muted">⏳</div>
      <div style="font-weight:800;margin-top:14px">🤝 طلباتي السرية</div><div id="uaAid" class="tl-muted">⏳</div>
      <div style="margin-top:12px"><button type="button" class="btn-action btn-outline" onclick="uxHist()">📜 سجل مساهماتي عبر السنوات</button></div>`;
    reqCall({ action: "payMine" }).then(r => { $("uaPay").innerHTML = (r.list || []).map(x => `<div>• ${dt(x.at)} — ${fmt(x.amount)} ر.س (${E(x.kind)}) — ${ST[x.status] || x.status}${x.note ? " — " + E(x.note) : ""}</div>`).join("") || "لا توجد."; }).catch(() => {});
    reqCall({ action: "aidMine" }).then(r => { $("uaAid").innerHTML = (r.list || []).map(x => `<div>• ${dt(x.at)} — ${E(x.type)} — ${ST[x.status] || x.status}${x.reply ? "<br>&nbsp;&nbsp;رد اللجنة: " + E(x.reply) : ""}</div>`).join("") || "لا توجد."; }).catch(() => {});
  };
  window.uxAcctSave = async () => { const m = $("uaMsg"), f = { phone: $("uaPh").value, email: $("uaEm").value, blood: $("uaBl").value }; const fi = $("uaImg").files[0];
    try { if (fi) f.ph = await squareImg(fi, 200); m.textContent = "⏳"; await reqCall({ action: "acctSave", fields: f }); m.innerHTML = '<span style="color:var(--rev-green)">✅ حُفظ</span>'; } catch (e) { m.textContent = ({ phone: "الجوال غير صحيح", email: "البريد غير صحيح", exists: "الجوال أو البريد مستخدم لحساب آخر" })[e.message] || "تعذّر الحفظ"; } };
  window.uxAcctPw = async () => { const m = $("uaPwM"); try { await reqCall({ action: "acctPw", old: $("uaOld").value, password: $("uaNew").value }); m.innerHTML = '<span style="color:var(--rev-green)">✅ تغيّرت كلمة المرور</span>'; $("uaOld").value = $("uaNew").value = ""; } catch (e) { m.textContent = e.message === "old" ? "كلمة المرور الحالية غير صحيحة" : e.message === "password" ? "الجديدة 6 أحرف على الأقل" : "تعذّر التغيير"; } };

  // ---- رفع إيصال تحويل ----
  window.uxPay = () => { const reg = !!(window.uxMe && window.uxMe.tid);
    uxSheet("🧾 رفع إيصال تحويل", `<p class="tl-muted" style="margin:0 0 6px">ارفع صورة إيصال تحويل مساهمتك ليطابقها أمين الصندوق ويسجّلها.</p>
      ${reg ? `<p>باسم: <b>${E(window.uxMe.name)}</b></p>` : fld("upFrom", "اسمك الكامل", `value="${E(myName())}"`)}
      <label style="display:block;margin:6px 0">نوع المبلغ<select class="rec-input" id="upKind" style="width:100%"><option>مساهمة</option><option>دعم</option><option>زكاة</option><option>صدقة</option><option>اشتراك فعالية</option><option>أخرى</option></select></label>
      ${fld("upAmt", "المبلغ (ر.س)", 'type="number" inputmode="decimal" dir="ltr"')}${fld("upDate", "تاريخ التحويل", 'type="date"')}${reg ? "" : fld("upPh", "جوالك (اختياري)", 'dir="ltr" inputmode="tel"')}${fld("upNote", "ملاحظة (اختياري)", "")}
      <label style="display:block;margin:6px 0">صورة الإيصال أو PDF<input type="file" id="upFile" accept="image/*,application/pdf"></label>
      <div id="upMsg" style="font-weight:700;margin:6px 0"></div><button type="button" class="btn-action btn-gold" onclick="uxPaySend()">📤 إرسال</button>`); };
  window.uxPaySend = async () => { const m = $("upMsg"), f0 = $("upFile").files[0]; if (!f0) { m.textContent = "أرفق صورة الإيصال."; return; } m.textContent = "⏳ جارٍ الرفع...";
    try { let mime = f0.type, data; if (/^image\//.test(mime)) { const u = await resizeImg(f0, 1600, 0.8); mime = "image/jpeg"; data = u.split(",")[1]; } else data = await b64(f0);
      await reqCall({ action: "paySubmit", from: ($("upFrom") || {}).value || "", kind: $("upKind").value, amount: $("upAmt").value, date: $("upDate").value, phone: ($("upPh") || {}).value || "", note: $("upNote").value, year: String(activeYear), mime, data });
      m.innerHTML = '<span style="color:var(--rev-green)">✅ وصل الإيصال، وسيُطابَق ويُسجَّل قريباً.</span>'; } catch (e) { m.textContent = ({ amount: "اكتب المبلغ.", name: "اكتب اسمك.", size: "الملف كبير.", type: "صورة أو PDF فقط." })[e.message] || "تعذّر الرفع: " + e.message; } };
  window.uxPayAdmin = async () => { const b = uxSheet("🧾 إيصالات التحويل", "⏳");
    try { const L = (await reqCall({ action: "payList" })).list || []; window.__pays = L;
      b.innerHTML = L.length ? L.map((x, i) => `<div class="tl-item ${x.status === "new" ? "warn" : "info"}" style="margin-bottom:8px"><b>${E(x.from)}</b> — <b>${fmt(x.amount)} ر.س</b> (${E(x.kind)})<br><small class="tl-muted">${dt(x.at)}${x.date ? " · تاريخ التحويل " + E(x.date) : ""}${x.phone ? " · " + E(x.phone) : ""} · ${ST[x.status] || x.status}</small>${x.note ? "<br>📝 " + E(x.note) : ""}${x.adminNote ? "<br>💬 " + E(x.adminNote) : ""}
        <div class="evr-nm-a" style="margin-top:6px"><button type="button" class="btn-action btn-outline att-btn" onclick="uxPayView(${i})">👁️ الإيصال</button>${x.status === "new" ? `<button type="button" class="btn-action btn-green att-btn" onclick="uxPaySet(${i},'accepted')">✅ قبول</button><button type="button" class="btn-action btn-outline att-btn" onclick="uxPaySet(${i},'rejected')">✕ رفض</button>` : ""}<button type="button" class="btn-action btn-outline att-btn" onclick="uxPayAdd(${i})">➕ تسجيله كمساهم</button>${x.phone ? `<a class="btn-action btn-outline att-btn" target="_blank" rel="noopener" href="https://wa.me/${E(x.phone)}">💬</a>` : ""}</div></div>`).join("") : '<div class="tl-muted">لا توجد إيصالات.</div>';
    } catch (e) { b.textContent = "تعذّر التحميل: " + e.message; } };
  window.uxPayView = async i => { const x = window.__pays[i]; try { const o = await reqCall({ action: "payFile", id: x.id }); const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(o.data), c => c.charCodeAt(0))], { type: o.mime })); window.open(url, "_blank"); } catch (e) { alert("تعذّر فتح الملف"); } };
  window.uxPaySet = async (i, st) => { const note = st === "rejected" ? prompt("سبب الرفض (يظهر للعضو):", "") : ""; if (note === null) return; try { await reqCall({ action: "paySet", id: window.__pays[i].id, status: st, note }); uxPayAdmin(); } catch (e) { alert(e.message); } };
  window.uxPayAdd = i => { const x = window.__pays[i]; document.getElementById("uxSheet").remove(); switchView("contributors"); setTimeout(() => { const n = $("manualContribName"); if (n) { n.value = String(x.from).replace(/ (بن|بنت) /g, " "); n.scrollIntoView({ behavior: "smooth", block: "center" }); n.focus(); } else alert("افتح وضع المدير لإضافة المساهم."); }, 400); };

  // ---- مناسبات الأسرة ----
  const OCC_IC = { "زواج": "💍", "تخرج": "🎓", "مولود": "👶", "نجاح": "🏅", "ترقية": "⭐", "أخرى": "📣" };
  async function renderOcc() { const box = $("hmOcc"); if (!box) return;
    try { const L = (await reqCall({ action: "occList" })).list || []; const A = L.filter(o => o.status === "approved").slice(0, 8);
      box.innerHTML = A.length ? A.map(o => `<div class="hm-ev" style="align-items:flex-start">${o.img ? `<img src="${o.img}" alt="" style="width:64px;height:64px;border-radius:10px;object-fit:cover">` : `<span style="font-size:30px">${OCC_IC[o.kind] || "📣"}</span>`}<div><b>${E(o.title)}</b>${o.text ? `<br><span style="font-size:.9rem">${E(o.text)}</span>` : ""}<br><small class="tl-muted">${E(o.kind)}${o.date ? " · " + E(o.date) : ""}</small></div></div>`).join("") : '<span class="tl-muted">لا توجد مناسبات بعد — شاركنا مناسبتك!</span>';
    } catch (e) { box.textContent = "—"; } }
  window.uxOcc = () => uxSheet("📣 أضف مناسبة", `<p class="tl-muted" style="margin:0 0 6px">تظهر المناسبة لأفراد الأسرة في الصفحة الرئيسية بعد اعتمادها.</p>
    <label style="display:block;margin:6px 0">نوع المناسبة<select class="rec-input" id="uoK" style="width:100%">${Object.keys(OCC_IC).map(k => `<option>${k}</option>`).join("")}</select></label>
    ${fld("uoT", "العنوان (مثال: زواج فلان بن فلان)", "")}<label style="display:block;margin:6px 0">التفاصيل (اختياري)<textarea class="rec-input" id="uoX" rows="3" style="width:100%"></textarea></label>${fld("uoD", "التاريخ (اختياري)", 'placeholder="مثال: الخميس 15 رجب"')}
    ${window.uxMe && window.uxMe.tid ? "" : fld("uoF", "اسمك", `value="${E(myName())}"`)}<label style="display:block;margin:6px 0">صورة (اختياري)<input type="file" id="uoI" accept="image/*"></label>
    <div id="uoM" style="font-weight:700;margin:6px 0"></div><button type="button" class="btn-action btn-gold" onclick="uxOccSend()">📤 إرسال</button>`);
  window.uxOccSend = async () => { const m = $("uoM"), fi = $("uoI").files[0]; m.textContent = "⏳";
    try { const img = fi ? await resizeImg(fi, 700, 0.72) : ""; await reqCall({ action: "occSubmit", kind: $("uoK").value, title: $("uoT").value, text: $("uoX").value, date: $("uoD").value, from: ($("uoF") || {}).value || "", img });
      m.innerHTML = `<span style="color:var(--rev-green)">✅ ${typeof isAdmin !== "undefined" && isAdmin ? "نُشرت المناسبة" : "وصلت المناسبة وستظهر بعد الاعتماد"}</span>`; renderOcc(); } catch (e) { m.textContent = e.message === "fields" ? "اكتب العنوان واسمك." : "تعذّر الإرسال"; } };
  window.uxOccAdmin = async () => { const b = uxSheet("📣 إدارة المناسبات", "⏳");
    try { const L = (await reqCall({ action: "occList" })).list || []; window.__occ = L;
      b.innerHTML = L.length ? L.map((o, i) => `<div class="tl-item ${o.status === "new" ? "warn" : "info"}" style="margin-bottom:8px">${o.img ? `<img src="${o.img}" style="width:70px;height:70px;object-fit:cover;border-radius:8px;float:left">` : ""}<b>${OCC_IC[o.kind] || ""} ${E(o.title)}</b><br>${E(o.text || "")}<br><small class="tl-muted">من ${E(o.from)} · ${dt(o.at)} · ${ST[o.status] || o.status}</small>
        <div class="evr-nm-a" style="margin-top:6px;clear:both">${o.status !== "approved" ? `<button type="button" class="btn-action btn-green att-btn" onclick="uxOccSet(${i},'approved')">✅ اعتماد ونشر</button>` : `<button type="button" class="btn-action btn-outline att-btn" onclick="uxOccSet(${i},'new')">⏸️ إخفاء</button>`}${o.status === "new" ? `<button type="button" class="btn-action btn-outline att-btn" onclick="uxOccSet(${i},'rejected')">✕ رفض</button>` : ""}<button type="button" class="btn-action btn-outline att-btn" onclick="uxOccEdit(${i})">✏️ تعديل</button><button type="button" class="btn-action btn-outline att-btn" style="color:#B42318" onclick="uxOccDel(${i})">🗑️</button></div></div>`).join("") : '<div class="tl-muted">لا توجد مناسبات.</div>';
    } catch (e) { b.textContent = "تعذّر التحميل"; } };
  window.uxOccSet = async (i, st) => { try { await reqCall({ action: "occSet", id: window.__occ[i].id, status: st }); uxOccAdmin(); } catch (e) { alert(e.message); } };
  window.uxOccDel = async i => { if (!confirm("حذف المناسبة نهائياً؟")) return; try { await reqCall({ action: "occSet", id: window.__occ[i].id, del: 1 }); uxOccAdmin(); } catch (e) { alert(e.message); } };
  window.uxOccEdit = async i => { const o = window.__occ[i], t = prompt("العنوان:", o.title); if (t === null) return; const x = prompt("التفاصيل:", o.text || ""); if (x === null) return; try { await reqCall({ action: "occSet", id: o.id, fields: { title: t, text: x } }); uxOccAdmin(); } catch (e) { alert(e.message); } };

  // ---- طلبات المساعدة السرية (لجنة شؤون الأسرة) ----
  window.uxAid = () => { const reg = !!(window.uxMe && window.uxMe.tid);
    uxSheet("🤝 طلب مساعدة (سري)", `<p class="tl-muted" style="margin:0 0 6px">🔒 لا يطّلع على طلبك إلا لجنة شؤون الأسرة ورئيس اللجنة المالية، ويُعامل بسرية تامة.</p>
      ${reg ? `<p>باسم: <b>${E(window.uxMe.name)}</b></p>` : fld("uaF", "اسمك الكامل", `value="${E(myName())}"`)}
      <label style="display:block;margin:6px 0">نوع الطلب<select class="rec-input" id="uaT" style="width:100%"><option>مساعدة مالية</option><option>منحة دراسية</option><option>علاج</option><option>سكن</option><option>زواج</option><option>أخرى</option></select></label>
      <label style="display:block;margin:6px 0">التفاصيل<textarea class="rec-input" id="uaD" rows="4" style="width:100%" placeholder="اشرح حالتك باختصار"></textarea></label>
      ${fld("uaA", "المبلغ التقريبي المطلوب (اختياري)", 'type="number" inputmode="numeric" dir="ltr"')}${fld("uaP", "جوال للتواصل", `dir="ltr" inputmode="tel"`)}
      <div id="uaM" style="font-weight:700;margin:6px 0"></div><button type="button" class="btn-action btn-gold" onclick="uxAidSend()">📤 إرسال بسرية</button>`); };
  window.uxAidSend = async () => { const m = $("uaM"); m.textContent = "⏳";
    try { await reqCall({ action: "aidSubmit", from: ($("uaF") || {}).value || "", type: $("uaT").value, details: $("uaD").value, amount: $("uaA").value, phone: $("uaP").value }); $("uxSheetB").innerHTML = '<p style="font-weight:700;color:var(--rev-green)">✅ وصل طلبك إلى لجنة شؤون الأسرة، وستتواصل معك بسرية.</p>'; }
    catch (e) { m.textContent = e.message === "fields" ? "اكتب الاسم والتفاصيل (10 أحرف على الأقل) والجوال." : "تعذّر الإرسال"; } };
  window.uxAidAdmin = async () => { const b = uxSheet("🤝 طلبات المساعدة — سري", "⏳");
    try { const L = (await reqCall({ action: "aidList" })).list || []; window.__aid = L;
      b.innerHTML = `<p class="tl-muted">🔒 سري — لجنة شؤون الأسرة ورئيس اللجنة المالية فقط.</p>` + (L.length ? L.map((x, i) => `<div class="tl-item ${x.status === "new" ? "warn" : "info"}" style="margin-bottom:8px"><b>${E(x.type)}</b> — ${E(x.from)} ${x.amount ? `— ${fmt(x.amount)} ر.س` : ""}<br>${E(x.details)}<br><small class="tl-muted">${dt(x.at)} · ${E(x.phone)} · ${ST[x.status] || x.status}</small>${x.reply ? `<br>💬 الرد للمتقدم: ${E(x.reply)}` : ""}${(x.log || []).length ? `<br><small class="tl-muted">${x.log.slice(-3).map(l => dt(l.at) + " " + E(l.by) + ": " + E(l.what)).join(" | ")}</small>` : ""}
        <div class="evr-nm-a" style="margin-top:6px"><select class="rec-input" id="aidS${i}" style="width:auto">${["new", "review", "approved", "rejected", "done"].map(s => `<option value="${s}" ${s === x.status ? "selected" : ""}>${ST[s]}</option>`).join("")}</select><button type="button" class="btn-action btn-gold att-btn" onclick="uxAidSet(${i})">حفظ الحالة</button><a class="btn-action btn-outline att-btn" target="_blank" rel="noopener" href="https://wa.me/${E(x.phone)}">💬 واتساب</a></div></div>`).join("") : '<div class="tl-muted">لا توجد طلبات.</div>');
    } catch (e) { b.textContent = e.message === "forbidden" ? "هذه الصفحة للجنة شؤون الأسرة فقط." : "تعذّر التحميل"; } };
  window.uxAidSet = async i => { const x = window.__aid[i], st = $("aidS" + i).value, note = prompt("ملاحظة داخلية (اختياري):", "") ; if (note === null) return; const reply = prompt("رد يظهر للمتقدم في «حسابي» (اختياري):", x.reply || ""); if (reply === null) return;
    try { await reqCall({ action: "aidSet", id: x.id, status: st, note, reply }); uxAidAdmin(); } catch (e) { alert(e.message); } };

  // ---- المتبرعون بالدم (للمدير) ----
  const DONORS = { "O-": ["O-"], "O+": ["O+", "O-"], "A-": ["A-", "O-"], "A+": ["A+", "A-", "O+", "O-"], "B-": ["B-", "O-"], "B+": ["B+", "B-", "O+", "O-"], "AB-": ["AB-", "A-", "B-", "O-"], "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] };
  window.uxBlood = async () => { const b = uxSheet("🩸 البحث عن متبرعين بالدم", "⏳");
    try { window.__jn = ((await reqCall({ action: "joinList" })).list || []).filter(o => o.status === "approved" && !o.disabled);
      b.innerHTML = `<p class="tl-muted" style="margin:0 0 6px">من الأعضاء المسجّلين المعتمدين الذين أدخلوا فصيلة دمهم (${window.__jn.filter(o => o.blood).length} عضواً).</p>
        <div class="evr-nm-a"><select class="rec-input" id="ubT" dir="ltr" style="width:auto">${Object.keys(DONORS).map(k => `<option>${k}</option>`).join("")}</select><label><input type="checkbox" id="ubC" checked> كل الفصائل المتوافقة للتبرع</label><button type="button" class="btn-action btn-gold" onclick="uxBloodGo()">بحث</button></div><div id="ubR" style="margin-top:8px"></div>`;
    } catch (e) { b.textContent = "تعذّر التحميل"; } };
  window.uxBloodGo = () => { const t = $("ubT").value, ok = $("ubC").checked ? DONORS[t] : [t], L = window.__jn.filter(o => ok.includes(o.blood));
    const msg = o => `السلام عليكم ${o.first}\nنحتاج متبرعاً بالدم من فصيلة ${t} لأحد أفراد الأسرة. هل يمكنك المساعدة؟\n— مجلس أسرة الشعيبي`;
    $("ubR").innerHTML = L.length ? L.map(o => `<div style="display:flex;gap:8px;align-items:center;border:1px solid var(--border);border-radius:10px;padding:6px 8px;margin-bottom:6px"><b dir="ltr" style="min-width:40px">${E(o.blood)}</b><span style="flex:1">${E(o.name)}</span><a class="btn-action btn-outline att-btn" href="tel:+${E(o.phone)}">📞</a><a class="btn-action btn-outline att-btn" target="_blank" rel="noopener" href="https://wa.me/${E(o.phone)}?text=${encodeURIComponent(msg(o))}">💬</a></div>`).join("") : '<div class="tl-muted">لا يوجد متطابقون.</div>'; };

  // ---------- دخول الأعضاء المسجّلين (الجوال/البريد + كلمة المرور) ----------
  const TOK = "shuaibi_member_tok";
  function addMemberLogin() {
    const err = $("lockErrorMsg"); if (!err || $("uxML")) return;
    err.insertAdjacentHTML("afterend", `<div id="uxML" style="display:none;margin-top:14px;border-top:1px dashed #D9CFAE;padding-top:12px;text-align:center">
      <button type="button" class="btn-unlock" style="background:#fff;color:#2C4B2E;border:1.5px solid #2C4B2E;box-shadow:none" onclick="uxMLOpen()">🔑 دخول الأعضاء المسجّلين (الجوال وكلمة المرور)</button>
      <div id="uxMLF" style="display:none;margin-top:10px;text-align:right">
        <input class="pin-input" id="uxMLu" dir="ltr" style="letter-spacing:0;font-size:1rem;padding:11px 14px" placeholder="رقم الجوال أو البريد" autocomplete="username">
        <input class="pin-input" id="uxMLp" type="password" dir="ltr" style="letter-spacing:0;font-size:1rem;padding:11px 14px;margin-top:8px" placeholder="كلمة المرور" autocomplete="current-password" onkeydown="if(event.key==='Enter')uxMLGo()">
        <label class="remember-me" style="display:block;margin:6px 0"><input type="checkbox" id="uxMLr" checked> البقاء مسجلاً على هذا الجهاز</label>
        <button type="button" class="btn-unlock" onclick="uxMLGo()">دخول</button>
        <div id="uxMLe" class="lock-error"></div>
        <div style="display:flex;justify-content:space-between;font-size:.86rem;margin-top:6px"><a href="join/#forgot">نسيت كلمة المرور؟</a><a href="join/" class="uxJoinLink" style="display:none">📝 تسجيل عضو جديد</a></div>
      </div>
      <div class="uxJoinLink" style="margin-top:8px;font-size:.86rem;display:none"><a href="join/">ليس لديك حساب؟ سجّل الآن</a></div></div>`);
    fetch(PORTAL_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "joinInfo" }) }).then(x => x.json()).then(r => { if (r && r.login) { const b = $("uxML"); if (b) b.style.display = ""; } if (r && r.open) document.querySelectorAll(".uxJoinLink").forEach(e => { e.style.display = ""; }); }).catch(() => {});
  }
  window.uxMLOpen = () => { const f = $("uxMLF"); f.style.display = f.style.display === "none" ? "" : "none"; if (f.style.display === "") $("uxMLu").focus(); };
  const ML_ERR = { bad: "الجوال/البريد أو كلمة المرور غير صحيحة.", off: "دخول الأعضاء المسجّلين غير متاح حالياً.", pending: "طلبك قيد المراجعة — ستتمكن من الدخول بعد الاعتماد.", rejected: "الحساب غير معتمد — تواصل مع اللجنة المالية.", locked: "محاولات كثيرة — انتظر 15 دقيقة." };
  async function tokLogin(tok) {
    const inp = $("accessPinInput"); if (!inp) return; inp.value = tok;
    try { handleLoginSubmit(); } catch (e) {}
  }
  window.uxMLGo = async () => {
    const u = $("uxMLu").value.trim(), p = $("uxMLp").value, e = $("uxMLe"); if (!u || !p) { e.textContent = "اكتب الجوال أو البريد وكلمة المرور."; return; }
    e.textContent = "⏳ جارٍ التحقق...";
    try {
      const r = await fetch(PORTAL_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "joinLogin", login: u, password: p }) }).then(x => x.json());
      if (!r.ok) { e.textContent = ML_ERR[r.error] || "تعذّر الدخول."; return; }
      if ($("uxMLr").checked) LS.set(TOK, r.token); e.textContent = ""; $("uxMLp").value = ""; tokLogin(r.token);
    } catch (x) { e.textContent = "تعذّر الاتصال — حاول مرة أخرى."; }
  };
  function autoTok() {
    const t = LS.get(TOK); let rem = ""; try { rem = localStorage.getItem("shuaibi_remember_v1") || ""; } catch (e) {}
    const ls = $("lockScreen"); if (!t || rem || !ls || getComputedStyle(ls).display === "none") return;
    const err = $("lockErrorMsg"); if (err) err.textContent = "⏳ جارٍ الدخول تلقائياً...";
    tokLogin(t);
    setTimeout(() => { const l = $("lockScreen"); if (l && getComputedStyle(l).display !== "none" && /رمز|غير صحيح|pin/i.test(($("lockErrorMsg") || {}).textContent || "")) { try { localStorage.removeItem(TOK); } catch (e) {} } }, 8000);
  }
  if (typeof window.lockApp === "function") { const oL = window.lockApp; window.lockApp = function (m) { if (m === true) { try { localStorage.removeItem(TOK); } catch (e) {} } return oL.apply(this, arguments); }; }

  // ===================== تنسيق عام أوضح + لوحة التحكم صفحة مستقلة =====================
  (function polish() {
    const lk = document.createElement("link"); lk.rel = "stylesheet"; lk.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"; document.head.appendChild(lk);
    const st = document.createElement("style");
    st.textContent = `
    body{font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,Arial,sans-serif;font-feature-settings:"tnum";background:#F3F6F2}
    button,input,select,textarea{font-family:inherit}
    .container{max-width:1240px}
    /* البطاقات والأقسام */
    .section-card,.chart-box,.kpi-card,.hm-box,.tl-item,.about-card,.req-card{border-radius:16px}
    .section-card,.chart-box{border:1px solid #E1E8E1;box-shadow:0 1px 2px rgba(16,40,20,.04),0 6px 18px rgba(16,40,20,.05)}
    .section-title{font-size:1.06rem;border-bottom:1px solid #EDF2ED;position:relative;padding-inline-start:12px}
    .section-title::before{content:"";position:absolute;inset-inline-start:0;top:4px;bottom:14px;width:4px;border-radius:4px;background:var(--gold)}
    /* الجداول */
    .table-wrap{border-radius:12px;border:1px solid #E1E8E1;max-height:70vh}
    .table-wrap thead th{position:sticky;top:0;z-index:1}.evr-auto{display:none!important}.table-wrap.mcards{max-height:none}@media(max-width:700px){.mcards{overflow-x:hidden!important;overflow-y:visible!important;touch-action:pan-y}.mcards tr{max-width:100%;min-width:0;overflow:hidden}.mcards td{flex-wrap:wrap;min-width:0}.mcards td>*{max-width:100%;min-width:0}.mcards select,.mcards .rec-input{max-width:100%!important}.mcards td,.mcards td *{word-break:break-word}}
    thead th{font-weight:600;font-size:.84rem;padding:10px 8px}
    .tl-t th{color:#1E3821!important}
    #admMemTabs{margin-top:4px}
    tbody td{padding:9px 8px}
    tbody tr:hover td{background:#F3F8F1}
    /* الأزرار والحقول */
    .btn-action{border-radius:10px;min-height:38px;font-weight:600;transition:transform .12s,box-shadow .12s}
    .btn-action:hover{transform:translateY(-1px);box-shadow:0 3px 10px rgba(0,0,0,.08)}
    .btn-action:focus-visible,.nav-tab:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid rgba(201,162,39,.45);outline-offset:1px}
    .rec-input,.tx-field input,.tx-field select,.toolbar input,.toolbar select{border-radius:10px}
    /* الترويسة والتنقل */
    html,body{overflow-x:clip;max-width:100%}.header-actions{max-width:100%;min-width:0}
    .nav-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;min-width:0}.nav-tabs::-webkit-scrollbar{display:none}
    .nav-tab{white-space:nowrap;font-weight:600}
    .update-banner{font-size:.82rem}
    @media (max-width:760px){
      .app-header{padding:8px 12px!important}
      .hdr-clock .hdr-dates,.hdr-clock .hdr-updated,.hdr-credit{display:none}
      .header-top{gap:6px!important}
      .header-bottom{gap:6px!important;margin-top:6px!important}
      .year-switch{margin-top:0!important}
      .container{padding:0 10px 30px;margin-top:12px}
      .section-card{padding:14px}
    }
    /* لوحة التحكم */
    #adminPanel{border:1px solid #E1E8E1;border-top:4px solid var(--gold);box-shadow:0 6px 18px rgba(16,40,20,.06)}
    #adminPanel .admin-tabs{grid-template-columns:repeat(9,minmax(0,1fr))}
    #adminPanel .admin-tabs button{border-bottom-width:1px;min-height:54px;flex-direction:column;gap:2px;font-weight:600}
    #adminPanel .admin-tabs button span{font-size:1.25rem}
    #adminPanel.has-tab .admin-grid{grid-template-columns:1fr}
    #adminToggleBtn:empty{display:none}
    #adminPanel .admin-tabs button.on{transition:none;background:var(--primary);color:var(--gold-light);border-color:var(--primary);box-shadow:0 4px 12px rgba(47,82,51,.25)}
    @media (min-width:761px){.header-actions{flex-wrap:nowrap}.header-actions .nav-tabs{min-width:0;flex:1 1 auto}}
    @media (min-width:761px){.header-actions{align-items:center}.header-actions .nav-tabs{flex-wrap:wrap;overflow:visible;justify-content:center;row-gap:4px}.header-actions .nav-tab{flex:0 0 auto}}
    #adminPanel .admin-box{background:#FFF;border:1px solid #E1E8E1!important;border-radius:14px;padding:16px 18px;grid-column:auto!important;box-shadow:0 1px 2px rgba(0,0,0,.03)}
    #adminPanel .admin-box>h4{font-size:1rem;padding-bottom:8px;margin-bottom:10px;border-bottom:1px solid #EEF2EE}
    @media (max-width:760px){
      #adminPanel{padding:12px}
      #adminPanel .admin-tabs{display:flex;overflow-x:auto;gap:6px;scrollbar-width:none;padding-bottom:4px}
      #adminPanel .admin-tabs::-webkit-scrollbar{display:none}
      #adminPanel .admin-tabs button{flex:0 0 auto;min-width:96px;min-height:58px;font-size:.78rem}
      #adminPanel .admin-tabs button:last-child{grid-column:auto}
    }
    body:not(.adm-view) #adminPanel{display:none!important}
    body.adm-view .container>*:not(#adminPanel):not(.modal-bg){display:none!important}
    html[data-theme=dark] body{background:#F3F6F2}
    `;
    document.head.appendChild(st);
  })();
  function admView(on) {
    document.body.classList.toggle("adm-view", !!on);
    const b = $("tabAdminBtn"); if (b) b.classList.toggle("active", !!on);
    if (on) { document.querySelectorAll(".nav-tabs .nav-tab").forEach(x => { if (x.id !== "tabAdminBtn") x.classList.remove("active"); }); window.scrollTo({ top: 0, behavior: "smooth" }); }
    try { paintNav(); } catch (e) {}
  }
  window.uxAdmin = () => admView(true);
  function addAdminTab() {
    const nav = document.querySelector(".nav-tabs"), panel = $("adminPanel"); if (!nav || !panel || $("tabAdminBtn")) return;
    const home = $("tabHomeBtn");
    (home || nav.firstChild).insertAdjacentHTML(home ? "afterend" : "beforebegin", '<button class="nav-tab" id="tabAdminBtn" onclick="uxAdmin()" style="display:none">⚙️ لوحة التحكم</button>');
    const sync = () => { const on = panel.style.display === "block"; const b = $("tabAdminBtn"); if (b) b.style.display = on ? "" : "none"; if (!on && document.body.classList.contains("adm-view")) admView(false); };
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ["style"] }); sync();
    const sv = window.switchView; window.switchView = function () { if (document.body.classList.contains("adm-view")) admView(false); return sv.apply(this, arguments); };
  }

  // ---------- عن الأسرة: نبذة تاريخية وأحداث مهمة (يكتبها المدير) ----------
  const FA = () => ((typeof portalSettings === "object" && portalSettings) || {}).famAbout || {};
  const faHas = () => { const f = FA(); return !!(f.intro || f.origin || (f.timeline || []).length || f.closing); };
  const faAdm = () => typeof isAdmin !== "undefined" && isAdmin;
  function faBtn() { const b = $("tabFamBtn"); if (b) b.style.display = faHas() || faAdm() ? "" : "none"; }
  function addFamily() {
    const fv = $("financeView"); if (!fv || $("famView")) return;
    fv.insertAdjacentHTML("beforebegin", '<div id="famView" style="display:none;"></div>');
    const hb = $("tabHomeBtn"); if (hb) hb.insertAdjacentHTML("afterend", '<button class="nav-tab" id="tabFamBtn" onclick="switchView(\'fam\')" style="display:none;">📜 عن الأسرة</button>');
    const origSV = window.switchView;
    window.switchView = function (v) { origSV(v); const el = $("famView"), b = $("tabFamBtn"); if (el) el.style.display = v === "fam" ? "block" : "none"; if (b) b.classList.toggle("active", v === "fam"); if (v === "fam") renderFam(); faBtn(); };
    setInterval(faBtn, 4000); setTimeout(faBtn, 1500);
  }
  const paras = t => String(t || "").split(/\n{2,}|\r\n\r\n/).map(x => x.trim()).filter(Boolean).map(x => `<p>${E(x).replace(/\n/g, "<br>")}</p>`).join("");
  function renderFam(edit) {
    const box = $("famView"); if (!box) return; const f = FA(), tl = f.timeline || [];
    if (edit && faAdm()) {
      box.innerHTML = `<div class="section-card"><div class="section-title"><span>✏️ تعديل صفحة «عن الأسرة»</span></div>
        <label class="fa-l">نبذة عن الأسرة<textarea id="faIntro" class="rec-input" rows="6" placeholder="من هي أسرة آل شعيبي، وأين تسكن، وما الذي يجمعها…">${E(f.intro || "")}</textarea></label>
        <label class="fa-l">الأصل والنسب والجد الجامع<textarea id="faOrigin" class="rec-input" rows="5">${E(f.origin || "")}</textarea></label>
        <label class="fa-l">أحداث مهمة في تاريخ الأسرة — كل حدث في سطر: السنة | الحدث<textarea id="faTl" class="rec-input" rows="7" placeholder="1300هـ | استقرار الجد عبدالله في الأحساء&#10;1446هـ | تأسيس مجلس الأسرة">${E(tl.map(x => (x.y ? x.y + " | " : "") + x.t).join("\n"))}</textarea></label>
        <label class="fa-l">كلمة ختامية (اختياري)<textarea id="faClose" class="rec-input" rows="3">${E(f.closing || "")}</textarea></label>
        <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="uxFamSave()">💾 حفظ ونشر</button><button type="button" class="btn-action btn-outline" onclick="uxFamEdit(false)">إلغاء</button></div>
        <p class="tl-muted">تظهر الصفحة لكل من يدخل البوابة بعد الحفظ، ويختفي تبويبها إذا تُركت كل الحقول فارغة.</p></div>`;
      return;
    }
    box.innerHTML = `<div class="section-card fa-card"><div class="fa-hero"><div class="fa-ic">🌳</div><div><h2>أسرة آل شعيبي بالأحساء</h2><p>نبذة عن الأسرة وتاريخها</p></div>${faAdm() ? '<button type="button" class="btn-action btn-outline" onclick="uxFamEdit(true)">✏️ تعديل</button>' : ""}</div>
      ${faHas() ? `${f.intro ? `<div class="fa-sec">${paras(f.intro)}</div>` : ""}
      ${f.origin ? `<h3 class="fa-h">🧭 الأصل والنسب</h3><div class="fa-sec">${paras(f.origin)}</div>` : ""}
      ${tl.length ? `<h3 class="fa-h">🕰️ أحداث في تاريخ الأسرة</h3><div class="fa-tl">${tl.map(x => `<div><span>${E(x.y || "")}</span><p>${E(x.t)}</p></div>`).join("")}</div>` : ""}
      ${f.closing ? `<div class="fa-close">${paras(f.closing)}</div>` : ""}` : `<p class="tl-muted">لم تُكتب النبذة بعد. اضغط «✏️ تعديل» لكتابة نبذة الأسرة وأصلها وأهم أحداثها.</p>`}</div>`;
  }
  window.uxFamEdit = on => renderFam(on);
  window.uxFamSave = () => {
    const v = id => ($(id) || {}).value || "";
    const timeline = v("faTl").split("\n").map(x => x.trim()).filter(Boolean).map(x => { const m = x.split("|"); return m.length > 1 ? { y: m[0].trim().slice(0, 30), t: m.slice(1).join("|").trim().slice(0, 400) } : { y: "", t: x.slice(0, 400) }; }).slice(0, 60);
    saveSettings({ famAbout: { intro: v("faIntro").trim().slice(0, 6000), origin: v("faOrigin").trim().slice(0, 4000), timeline, closing: v("faClose").trim().slice(0, 1500), at: new Date().toISOString() } });
    renderFam(false); faBtn();
  };
  const faCss = document.createElement("style");
  faCss.textContent = `.fa-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#2F5233,#4E7A3F);color:#F3E3B2;border-radius:16px;padding:18px;margin-bottom:14px}.fa-hero h2{margin:0;font-size:1.35rem;color:#F7E9BE}.fa-hero p{margin:2px 0 0;opacity:.85}.fa-hero .btn-action{margin-inline-start:auto}.fa-ic{font-size:2.4rem}
    .fa-sec p{line-height:2;font-size:1rem;margin:0 0 10px}.fa-h{color:var(--primary-dark);margin:18px 0 8px;font-size:1.1rem}.fa-tl{border-inline-start:3px solid #C9A646;padding-inline-start:14px;margin-inline-start:6px}.fa-tl div{position:relative;padding:6px 0 10px}.fa-tl div::before{content:"";position:absolute;inset-inline-start:-21px;top:12px;width:11px;height:11px;border-radius:50%;background:#C9A646;border:2px solid #fff;box-shadow:0 0 0 1px #C9A646}.fa-tl span{font-weight:800;color:#8C6E2A}.fa-tl p{margin:2px 0 0;line-height:1.8}
    .fa-close{margin-top:16px;background:#FFFBEE;border:1px solid #EAD9A2;border-radius:12px;padding:12px 14px;text-align:center}.fa-l{display:block;font-weight:700;margin:0 0 12px}.fa-l textarea{margin-top:6px;width:100%;line-height:1.8}`;
  document.head.appendChild(faCss);

  // ---------- التصويت الإلكتروني (لأصحاب الحسابات: المجلس ورؤساء اللجان) ----------
  const PL = window.POLL = { list: null, at: 0, mk: false, err: "" };
  window.pollLoad = async force => {
    if (!force && PL.list && Date.now() - PL.at < 60000) return;
    try { const o = await reqCall({ action: "pollList" }); PL.list = o.list || []; PL.mk = !!o.canMake; PL.err = ""; } catch (e) { PL.list = PL.list || []; PL.err = String(e.message || e); }
    PL.at = Date.now();
  };
  window.pollRender = async force => {
    const box = $("pollBox"); if (!box || typeof reqMe === "undefined" || !reqMe) return;
    await pollLoad(force);
    if (PL.err === "bad") { box.innerHTML = ""; return; }
    const open = PL.list.filter(p => p.open), done = PL.list.filter(p => !p.open).slice(0, 5);
    const card = p => { const tot = p.cnt.reduce((a, b) => a + b, 0), see = !p.open || p.mine != null || PL.mk;
      return `<div class="pl-c${p.open ? "" : " cl"}"><div class="pl-q">${E(p.q)}</div>${p.note ? `<div class="tl-muted">${E(p.note)}</div>` : ""}
        <div class="pl-o">${p.opts.map((o, i) => { const pc = tot ? Math.round(p.cnt[i] / tot * 100) : 0; return `<button type="button" class="${p.mine === i ? "on" : ""}" ${p.open ? `onclick="pollVote('${p.id}',${i})"` : "disabled"}><span>${p.mine === i ? "✔️ " : ""}${E(o)}</span>${see ? `<b>${p.cnt[i]} · ${pc}%</b><i style="width:${pc}%"></i>` : ""}</button>`; }).join("")}</div>
        <div class="pl-m">${p.open ? `🟢 مفتوح${p.closes ? " حتى " + E(p.closes) : ""}` : "🔒 مغلق"} · صوّت ${p.n}${p.mine == null && p.open ? " · لم تصوّت بعد" : ""}${!see ? " · تظهر النتيجة بعد تصويتك" : ""}
          ${PL.mk && p.voters.length ? `<details><summary>من صوّت (${p.voters.length})</summary>${p.voters.map(E).join("، ")}</details>` : ""}
          ${PL.mk && p.open ? ` <button type="button" class="pl-x" onclick="pollClose('${p.id}')">إغلاق التصويت</button>` : ""}</div></div>`; };
    box.innerHTML = `<details class="req-new" ${open.length ? "open" : ""}><summary>🗳️ التصويت${open.filter(p => p.mine == null).length ? ` <b class="adm-badge">${open.filter(p => p.mine == null).length}</b>` : ""}</summary>
      ${PL.err ? `<div class="tl-bad">تعذّر التحميل: ${E(PL.err)}</div>` : ""}
      ${PL.mk ? `<details class="pl-new"><summary>➕ تصويت جديد</summary><input id="plQ" class="rec-input" placeholder="السؤال: مثلاً موعد الاجتماع القادم"><textarea id="plO" class="rec-input" rows="4" placeholder="الخيارات — كل خيار في سطر (2 إلى 6)"></textarea><input id="plN" class="rec-input" placeholder="ملاحظة (اختياري)"><label class="tl-muted">آخر موعد للتصويت <input id="plD" type="date" class="rec-input" style="width:auto;display:inline-block"></label><button type="button" class="btn-action btn-gold" onclick="pollNew()">نشر التصويت</button></details>` : ""}
      ${open.length ? open.map(card).join("") : '<p class="tl-muted">لا يوجد تصويت مفتوح حالياً.</p>'}
      ${done.length ? `<div class="evn-sub">تصويتات سابقة</div>${done.map(card).join("")}` : ""}</details>`;
  };
  const pollDo = async b => { try { const o = await reqCall(b); PL.list = o.list || PL.list; PL.mk = !!o.canMake; PL.at = Date.now(); } catch (e) { alert("تعذّر: " + (e.message === "closed" ? "التصويت مغلق" : e.message)); } pollRender(); };
  window.pollVote = (id, i) => pollDo({ action: "pollVote", id, opt: i });
  window.pollClose = id => { if (confirm("إغلاق هذا التصويت؟ لن يُقبل بعده أي صوت.")) pollDo({ action: "pollClose", id }); };
  window.pollNew = () => { const q = ($("plQ").value || "").trim(), opts = ($("plO").value || "").split("\n").map(x => x.trim()).filter(Boolean);
    if (!q || opts.length < 2 || opts.length > 6) { alert("اكتب السؤال وخيارين إلى ستة خيارات."); return; }
    pollDo({ action: "pollSave", item: { q, opts, note: ($("plN").value || "").trim(), closes: $("plD").value || "" } }); };
  const plCss = document.createElement("style");
  plCss.textContent = `.pl-c{background:#fff;border:1px solid #DCE7D6;border-radius:14px;padding:12px;margin:10px 0}.pl-c.cl{opacity:.85;background:#FAFAF7}.pl-q{font-weight:800;font-size:1rem;margin-bottom:6px}.pl-o{display:grid;gap:6px;margin:8px 0}.pl-o button{position:relative;overflow:hidden;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:start;background:#F7FAF5;border:1.5px solid #D7E6CF;border-radius:10px;padding:9px 12px;font:inherit;cursor:pointer}.pl-o button.on{border-color:#2F5233;background:#EAF3E4;font-weight:800}.pl-o button:disabled{cursor:default}.pl-o i{position:absolute;inset-block:0;inset-inline-start:0;background:rgba(201,166,70,.18);z-index:0}.pl-o span,.pl-o b{position:relative;z-index:1}.pl-m{font-size:.82rem;color:var(--text-muted)}.pl-x{border:1px solid #E4C6C2;background:#fff;color:#B42318;border-radius:8px;padding:2px 8px;font:inherit;font-size:.78rem;cursor:pointer}.pl-new{margin:8px 0;display:grid;gap:6px}.pl-new[open]{display:grid}.pl-new>*{margin:4px 0}`;
  document.head.appendChild(plCss);

  // ---------- التشغيل ----------
  function init() {
    font(); addHome(); addFamily(); addAdminTab(); addCharts(); addMemberLogin(); setTimeout(autoTok, 400);
    const origRA = window.renderAll;
    if (typeof origRA === "function") window.renderAll = function () { const r = origRA.apply(this, arguments); try { renderCharts(); if ($("homeView") && $("homeView").style.display === "block") renderHome(); } catch (e) { console.warn("ux", e); } return r; };
    try { renderCharts(); } catch (e) {}
    const nav = document.querySelector(".nav-tabs");
    if (nav) new MutationObserver(() => { clearTimeout(init.t); init.t = setTimeout(paintNav, 80); }).observe(nav, { attributes: true, subtree: true, childList: true, characterData: true });
    const ls = $("lockScreen");
    if (ls) {
      let was = getComputedStyle(ls).display !== "none";
      new MutationObserver(() => {
        const now = getComputedStyle(ls).display !== "none"; paintNav();
        if (was && !now) { setTimeout(uxWho, 1200); window.__uxUnlocked = 1; setTimeout(() => { const fb = $("tabFinanceBtn"); if (fb && fb.classList.contains("active") && !window.__uxNav) switchView("home"); }, 900); }
        was = now;
      }).observe(ls, { attributes: true, attributeFilter: ["style", "class"] });
      if (!was) { setTimeout(uxWho, 1200); window.__uxUnlocked = 1; setTimeout(() => { const fb = $("tabFinanceBtn"); if (fb && fb.classList.contains("active") && !window.__uxNav) switchView("home"); }, 900); }
    }
    paintNav();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
// ===== قائمة جانبية ثابتة على الكمبيوتر (29 ديسمبر) =====
(function () {
  const MQ = window.matchMedia("(min-width:1200px)"), KEY = "shuaibi_sidenav";
  const css = document.createElement("style");
  css.textContent = `
  #sideNav{display:none}
  body.side-on #sideNav{display:flex;flex-direction:column;position:fixed;top:0;right:0;bottom:0;width:236px;z-index:900;background:linear-gradient(180deg,#1E3821,#2F5233);box-shadow:-4px 0 18px rgba(0,0,0,.18);padding:14px 10px;overflow-y:auto;scrollbar-width:thin}
  body.side-on{padding-right:236px}
  #sideNav .sn-head{display:flex;align-items:center;gap:8px;color:#F5E6B8;font-weight:800;font-size:.95rem;padding:4px 6px 12px;border-bottom:1px solid rgba(255,255,255,.14);margin-bottom:10px}
  #sideNav .sn-head img{width:38px;height:38px;border-radius:8px;background:#fff;object-fit:contain}
  body.side-on #sideNav .nav-tabs{display:flex;flex-direction:column;flex-wrap:nowrap;background:transparent;padding:0;gap:4px;overflow:visible;width:100%;max-width:none}
  body.side-on #sideNav .nav-tab{width:100%;text-align:right;justify-content:flex-start;padding:10px 12px;border-radius:10px;font-size:.9rem;white-space:normal;line-height:1.35}
  body.side-on #sideNav .nav-tab:not(.active):hover{background:rgba(255,255,255,.1)}
  #sideNav .sn-foot{margin-top:auto;padding-top:12px}
  #sideNav .sn-foot button,.sn-show{width:100%;background:rgba(255,255,255,.08);color:#E8EFE8;border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:8px;font:inherit;font-size:.8rem;cursor:pointer}
  .sn-show{display:none;width:auto;padding:6px 12px;background:rgba(0,0,0,.22)}
  body.side-can:not(.side-on) .sn-show{display:inline-block}
  @media print{body.side-on{padding-right:0}#sideNav{display:none!important}}`;
  document.head.appendChild(css);
  function build() {
    const nav = document.querySelector(".nav-tabs"); if (!nav) return;
    if (!document.getElementById("sideNav")) {
      const a = document.createElement("aside"); a.id = "sideNav"; a.setAttribute("aria-label", "القائمة");
      a.innerHTML = '<div class="sn-head"><img src="logo.jpg" alt=""/><span>بوابة أسرة الشعيبي</span></div><div class="sn-slot"></div><div class="sn-foot"><button type="button" title="إرجاع القائمة إلى أعلى الصفحة">⬆️ القائمة في الأعلى</button></div>';
      document.body.appendChild(a);
      a.querySelector(".sn-foot button").onclick = () => { try { localStorage.setItem(KEY, "top"); } catch (e) {} apply(); };
      const ha = document.querySelector(".header-actions");
      if (ha) { const b = document.createElement("button"); b.type = "button"; b.className = "sn-show btn-pill"; b.textContent = "📑 قائمة جانبية"; b.title = "عرض القائمة في عمود جانبي"; b.onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} apply(); }; ha.insertBefore(b, ha.firstChild); }
      nav.__home = nav.parentNode; nav.__next = nav.nextSibling;
    }
    apply();
  }
  function apply() {
    const nav = document.querySelector(".nav-tabs"), side = document.getElementById("sideNav"); if (!nav || !side) return;
    let pref = ""; try { pref = localStorage.getItem(KEY) || ""; } catch (e) {}
    const can = MQ.matches, on = can && pref !== "top";
    document.body.classList.toggle("side-can", can); document.body.classList.toggle("side-on", on);
    const slot = side.querySelector(".sn-slot");
    if (on && nav.parentNode !== slot) slot.appendChild(nav);
    if (!on && nav.parentNode === slot) nav.__home.insertBefore(nav, nav.__home.querySelector(".btn-admin") || null);
  }
  (MQ.addEventListener ? MQ.addEventListener("change", apply) : MQ.addListener(apply));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(build, 50)); else setTimeout(build, 50);
})();
// ===== تجميع التبويبات في قوائم منسدلة (29 ديسمبر) =====
(function () {
  const G = [
    { k: "fin", t: "💰 المالية", ids: ["tabFinanceBtn", "tabLedgerBtn", "tabContribBtn", "tabSupportersBtn"] },
    { k: "com", t: "🏛️ اللجان", ids: ["tabAboutBtn", "tabReqBtn", "tabAuditBtn", "tabPlusBtn"] },
    { k: "fam", t: "👨‍👩‍👦 الأسرة", ids: ["tabFamBtn", "tabTreeBtn"] },
    { k: "ev", t: "🎉 الفعاليات", ids: ["tabEventsBtn", "tabEvUserBtn"] }
  ];
  const css = document.createElement("style");
  css.textContent = `
  .ngrp{position:relative;display:flex}
  .ngrp-h{border:0;background:transparent;color:inherit;font:inherit;font-weight:600;white-space:nowrap;cursor:pointer;padding:8px 14px;border-radius:9px;color:#E8EFE8;display:flex;align-items:center;gap:6px}
  .ngrp-h::after{content:"▾";font-size:.75em;opacity:.8;transition:transform .15s}
  .ngrp.open>.ngrp-h::after{transform:rotate(180deg)}
  .ngrp-h:hover{background:rgba(255,255,255,.1)}
  .ngrp.act>.ngrp-h{background:var(--gold);color:var(--primary-dark)}
  .ngrp-m{display:none;position:absolute;top:calc(100% + 6px);right:0;min-width:230px;z-index:1200;background:#1E3821;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:6px;box-shadow:0 10px 28px rgba(0,0,0,.3);flex-direction:column;gap:3px}
  .ngrp.open>.ngrp-m{display:flex}
  .ngrp-m .nav-tab{width:100%;text-align:right;justify-content:flex-start;white-space:nowrap}
  .ngrp.one>.ngrp-h{display:none}
  .ngrp.one>.ngrp-m{display:contents}
  .ngrp.one>.ngrp-m .nav-tab{width:auto}
  .ngrp.none{display:none}
  body.side-on #sideNav .ngrp{flex-direction:column;width:100%}
  body.side-on #sideNav .ngrp-h{width:100%;justify-content:space-between;padding:10px 12px;font-size:.9rem}
  body.side-on #sideNav .ngrp-m{position:static;box-shadow:none;border:0;background:rgba(0,0,0,.16);margin-top:3px;min-width:0;padding:4px}
  body.side-on #sideNav .ngrp-m .nav-tab{white-space:normal;padding:8px 12px 8px 10px;padding-right:22px;font-size:.86rem}
  body.side-on #sideNav .ngrp.one>.ngrp-m{display:contents}
  body.side-on #sideNav .ngrp.one>.ngrp-m .nav-tab{width:100%;padding:10px 12px;font-size:.9rem}`;
  document.head.appendChild(css);
  let busy = false;
  function build() {
    const nav = document.querySelector(".nav-tabs"); if (!nav) return; busy = true;
    try {
      let after = document.getElementById("tabAdminBtn") || document.getElementById("tabHomeBtn");
      G.forEach(g => {
        let box = nav.querySelector(`.ngrp[data-g="${g.k}"]`);
        if (!box) {
          box = document.createElement("div"); box.className = "ngrp"; box.dataset.g = g.k;
          box.innerHTML = `<button type="button" class="ngrp-h" aria-haspopup="true">${g.t}</button><div class="ngrp-m" role="menu"></div>`;
          box.firstChild.onclick = e => { e.stopPropagation(); const o = !box.classList.contains("open"); if (!document.body.classList.contains("side-on")) nav.querySelectorAll(".ngrp.open").forEach(x => x.classList.remove("open")); box.classList.toggle("open", o); };
          box.lastChild.addEventListener("click", () => { if (!document.body.classList.contains("side-on")) box.classList.remove("open"); });
        }
        if (box.parentNode !== nav || (after && box.previousSibling !== after)) { if (after && after.parentNode === nav) after.after(box); else nav.appendChild(box); }
        const m = box.lastChild;
        g.ids.forEach(id => { const b = document.getElementById(id); if (b && b.parentNode !== m) m.appendChild(b); });
        after = box;
      });
    } finally { busy = false; }
    sync();
  }
  function sync() {
    const side = document.body.classList.contains("side-on");
    document.querySelectorAll(".nav-tabs .ngrp").forEach(box => {
      const vis = [...box.lastChild.children].filter(b => b.style.display !== "none"), act = vis.some(b => b.classList.contains("active"));
      box.classList.toggle("none", !vis.length); box.classList.toggle("one", vis.length === 1); box.classList.toggle("act", act && vis.length > 1);
      if (side && act && !box.__auto) { box.classList.add("open"); box.__auto = 1; }
      if (!act) box.__auto = 0;
    });
  }
  document.addEventListener("click", e => { if (document.body.classList.contains("side-on")) return; if (!e.target.closest || !e.target.closest(".ngrp")) document.querySelectorAll(".nav-tabs .ngrp.open").forEach(x => x.classList.remove("open")); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".nav-tabs .ngrp.open").forEach(x => x.classList.remove("open")); });
  function start() {
    build();
    const nav = document.querySelector(".nav-tabs"); if (!nav) return;
    new MutationObserver(() => { if (busy) return; clearTimeout(start.t); start.t = setTimeout(() => { const loose = G.some(g => g.ids.some(id => { const b = document.getElementById(id); return b && !b.closest(".ngrp"); })); if (loose) build(); else sync(); }, 60); })
      .observe(nav, { attributes: true, attributeFilter: ["style", "class"], subtree: true, childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 120)); else setTimeout(start, 120);
})();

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
      <div class="hm-box"><h3>🌳 من المشجرة</h3><div class="hm-go"><button type="button" onclick="uxFam()"><i>👨‍👩‍👧</i>حدّث بيانات أسرتي</button><button type="button" onclick="uxDir()"><i>📞</i>دليل التواصل</button><button type="button" onclick="uxArc()"><i>📜</i>أرشيف الأسرة</button>${typeof isAdmin !== "undefined" && isAdmin ? '<button type="button" onclick="uxReport()"><i>📘</i>تقرير الجمعية العمومية</button><button type="button" onclick="uxJoinGo()"><i>📝</i>طلبات التسجيل <b id="hmJoinN" class="adm-badge" style="display:none"></b></button>' : ""}</div></div>
      <div class="hm-box"><h3>⚡ وصول سريع</h3><div class="hm-go">${tabs.map(b => { const t = b.textContent.trim(), m = t.match(/^(\S+)\s+(.*)$/); return `<button type="button" onclick="document.getElementById('${b.id}').click()"><i>${E(m ? m[1] : "•")}</i>${E((m ? m[2] : t).replace(/\s*\d+$/, ""))}</button>`; }).join("")}</div></div>`;
    if (typeof isAdmin !== "undefined" && isAdmin) reqCall({ action: "joinList", count: 1 }).then(r => { const b = $("hmJoinN"); if (b && r.pending) { b.textContent = r.pending; b.style.display = ""; } }).catch(() => {});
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

  window.uxJoinGo = () => { switchView("tree"); setTimeout(() => { try { trTab("join"); } catch (e) {} }, 900); };
  window.uxMy = () => { const v = ($("hmMy") || {}).value || ""; switchView("contributors"); const i = $("myStatusInput"); if (i) { i.value = v; try { searchMyStatus(); } catch (e) {} setTimeout(() => i.scrollIntoView({ behavior: "smooth", block: "center" }), 150); } };

  // ---------- شريط التنقل السفلي (الجوال) ----------
  const PRI = ["tabHomeBtn", "tabFinanceBtn", "tabContribBtn", "tabReqBtn", "tabEvUserBtn", "tabTreeBtn", "tabLedgerBtn"];
  function navItems() { return [...document.querySelectorAll(".nav-tabs .nav-tab")].filter(b => b.style.display !== "none").map(b => { const t = b.textContent.replace(/\s+/g, " ").trim(), m = t.match(/^(\S+)\s+(.*)$/); return { id: b.id, ic: m ? m[1] : "•", t: (m ? m[2] : t), on: b.classList.contains("active"), badge: (b.querySelector(".adm-badge") || {}).textContent || "" }; }); }
  function paintNav() {
    let bar = $("uxBNav"); const locked = $("lockScreen") && getComputedStyle($("lockScreen")).display !== "none";
    if (locked) { if (bar) bar.remove(); document.body.classList.remove("ux-hasbnav"); return; }
    const all = navItems(); if (all.length < 2) return;
    const pri = PRI.map(id => all.find(x => x.id === id)).filter(Boolean).slice(0, 4);
    if (!bar) { bar = document.createElement("nav"); bar.id = "uxBNav"; bar.className = "ux-bnav"; document.body.appendChild(bar); }
    document.body.classList.add("ux-hasbnav");
    const rest = all.filter(x => !pri.includes(x)), moreOn = rest.some(x => x.on);
    const short = s => s.replace(/^(المؤشرات المالية)$/, "المالية").replace(/^كشف الإيرادات والمصروفات$/, "الكشف").replace(/^صفحة الداعمين$/, "الداعمون").replace(/^طلبات الصرف.*$/, "الطلبات").replace(/^فعاليات لجنتي$/, "فعالياتي").replace(/^الخطط والتقويم$/, "التقويم").replace(/^لجنة المتابعة.*$/, "المتابعة").split(" ").slice(0, 2).join(" ");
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

  // ---------- دخول الأعضاء المسجّلين (الجوال/البريد + كلمة المرور) ----------
  const TOK = "shuaibi_member_tok";
  function addMemberLogin() {
    const err = $("lockErrorMsg"); if (!err || $("uxML")) return;
    err.insertAdjacentHTML("afterend", `<div id="uxML" style="margin-top:14px;border-top:1px dashed #D9CFAE;padding-top:12px;text-align:center">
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
    fetch(PORTAL_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "joinInfo" }) }).then(x => x.json()).then(r => { if (r && r.open) document.querySelectorAll(".uxJoinLink").forEach(e => { e.style.display = ""; }); }).catch(() => {});
  }
  window.uxMLOpen = () => { const f = $("uxMLF"); f.style.display = f.style.display === "none" ? "" : "none"; if (f.style.display === "") $("uxMLu").focus(); };
  const ML_ERR = { bad: "الجوال/البريد أو كلمة المرور غير صحيحة.", pending: "طلبك قيد المراجعة — ستتمكن من الدخول بعد الاعتماد.", rejected: "الحساب غير معتمد — تواصل مع اللجنة المالية.", locked: "محاولات كثيرة — انتظر 15 دقيقة." };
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

  // ---------- التشغيل ----------
  function init() {
    font(); addHome(); addCharts(); addMemberLogin(); setTimeout(autoTok, 400);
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

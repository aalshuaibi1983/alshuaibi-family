// ===== قرارات المجلس ومتابعة تنفيذها =====
// يسجلها الأمين أو رئيس المجلس أو لجنة المتابعة، ويحدّث رئيس اللجنة المسؤولة حالة التنفيذ، وتظهر في التقرير الدوري
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const D = window.DEC = { list: null, canEdit: false, canDel: false, committee: "", filt: "open" };
  const ST = { new: ["🆕", "جديد"], doing: ["⏳", "قيد التنفيذ"], done: ["✅", "منفّذ"], cancel: ["⛔", "ملغى"] };
  const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const late = d => d.due && !["done", "cancel"].includes(d.status) && d.due < today();
  const gF = g => g ? String(g).split("-").reverse().join("/") : "";
  const call = b => reqCall(b);

  window.decLoad = async function (force) {
    if (D.list && !force) return D.list;
    const out = await call({ action: "decList" });
    D.list = out.list || []; D.canEdit = !!out.canEdit; D.canDel = !!out.canDel; D.committee = out.committee || "";
    return D.list;
  };
  function coms() {
    const s = (typeof portalSettings === "object" && portalSettings) || {}, fromDash = ((window.AU || {}).dash || {}).committees || [];
    const names = (s.committees || []).map(c => c.name).concat(fromDash.map(c => c.name)).filter(Boolean);
    return [...new Set(names)];
  }
  window.decRender = async function () {
    const box = $("au_dec"); if (!box) return;
    box.innerHTML = '<p class="au-muted">⏳ جارٍ التحميل...</p>';
    try { await decLoad(true); } catch (e) { box.innerHTML = `<div class="tl-bad">تعذّر تحميل القرارات: ${E(e.message)}${e.message === "bad" ? " — الخادم يحتاج تحديثاً" : ""}</div>`; return; }
    const L = D.list, c = k => L.filter(k).length;
    const shown = L.filter(d => D.filt === "all" ? true : D.filt === "late" ? late(d) : D.filt === "done" ? d.status === "done" : !["done", "cancel"].includes(d.status));
    box.innerHTML = `<div class="ev-stats eu-stats au-kpis">
        <div class="ev-stat"><span>كل القرارات</span><b>${L.length}</b></div><div class="ev-stat gold"><span>قيد المتابعة</span><b>${c(d => !["done", "cancel"].includes(d.status))}</b></div>
        <div class="ev-stat red"><span>متأخرة عن موعدها</span><b>${c(late)}</b></div><div class="ev-stat green"><span>منفّذة</span><b>${c(d => d.status === "done")}</b></div></div>
      <div class="req-filters" style="margin-top:10px;"><select class="rec-input" onchange="DEC.filt=this.value; decRender()" style="max-width:220px;">
        ${[["open", "قيد المتابعة"], ["late", "المتأخرة فقط"], ["done", "المنفّذة"], ["all", "الكل"]].map(o => `<option value="${o[0]}" ${D.filt === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>
        ${D.canEdit ? '<button type="button" class="btn-action btn-gold" onclick="decOpen()">➕ تسجيل قرار</button>' : ""}</div>
      ${shown.length ? shown.map(d => `<div class="dec-card ${late(d) ? "late" : ""} st-${d.status}">
        <div class="dec-h"><span class="dec-st">${ST[d.status][0]} ${ST[d.status][1]}${late(d) ? ' · <b class="dec-late">متأخر</b>' : ""}</span><span class="au-muted">${E(d.meeting || "")}${d.date ? " · " + gF(d.date) : ""}</span></div>
        <div class="dec-t">${E(d.text)}</div>
        <div class="dec-m">${d.owner ? `👥 ${E(d.owner)}` : ""}${d.due ? ` · 📅 موعد التنفيذ ${gF(d.due)}` : ""}</div>
        ${d.note ? `<div class="dec-n">📝 ${E(d.note)}</div>` : ""}
        <div class="dec-a">${D.canEdit ? `<button type="button" class="btn-action btn-outline att-btn" onclick="decOpen('${d.id}')">✏️ تعديل</button>` : ""}
          ${!D.canEdit && D.committee && comKey(d.owner) === comKey(D.committee) ? `<button type="button" class="btn-action btn-outline att-btn" onclick="decStatusOpen('${d.id}')">🔄 تحديث الحالة</button>` : ""}
          ${D.canDel ? `<button type="button" class="btn-action btn-outline att-btn" style="color:var(--exp-red);" onclick="decDel('${d.id}')">🗑️</button>` : ""}</div></div>`).join("") : '<p class="au-muted" style="margin-top:12px;">لا توجد قرارات في هذا التصنيف.</p>'}`;
  };
  window.decOpen = function (id) {
    const d = (D.list || []).find(x => x.id === id) || { date: today(), status: "new" };
    const cs = coms(); if (d.owner && !cs.includes(d.owner)) cs.push(d.owner);
    $("auModalBody").innerHTML = `<h3 style="margin:0 0 10px;">${id ? "✏️ تعديل قرار" : "➕ تسجيل قرار من المجلس"}</h3>
      <div class="evr-nm-g"><label class="au-f">تاريخ الاجتماع<input class="rec-input" type="date" id="dcDate" value="${E(d.date || "")}"></label>
      <label class="au-f">الاجتماع<input class="rec-input" id="dcMeet" value="${E(d.meeting || "")}" placeholder="مثل: الاجتماع الرابع"></label></div>
      <label class="au-f">نص القرار<textarea class="rec-input" id="dcText" rows="3">${E(d.text || "")}</textarea></label>
      <div class="evr-nm-g"><label class="au-f">المسؤول عن التنفيذ<select class="rec-input" id="dcOwner"><option value="">— المجلس —</option>${cs.map(c => `<option ${c === d.owner ? "selected" : ""}>${E(c)}</option>`).join("")}</select></label>
      <label class="au-f">موعد التنفيذ<input class="rec-input" type="date" id="dcDue" value="${E(d.due || "")}"></label></div>
      <label class="au-f">الحالة<select class="rec-input" id="dcSt">${Object.keys(ST).map(k => `<option value="${k}" ${d.status === k ? "selected" : ""}>${ST[k][0]} ${ST[k][1]}</option>`).join("")}</select></label>
      <label class="au-f">ملاحظات المتابعة<textarea class="rec-input" id="dcNote" rows="2">${E(d.note || "")}</textarea></label>
      <p class="au-muted">🔔 عند تسجيل قرار جديد يصل إشعار لرئيس اللجنة المسؤولة.</p>
      <div class="au-msg" id="dcMsg"></div>
      <div class="au-actions"><button type="button" class="btn-action btn-gold" onclick="decSave('${d.id || ""}')">💾 حفظ</button><button type="button" class="btn-action btn-outline" onclick="auModalClose()">إلغاء</button></div>`;
    $("auModal").classList.add("show");
  };
  window.decSave = async function (id) {
    const v = k => $(k).value.trim(), msg = $("dcMsg");
    const item = { id: id || undefined, date: v("dcDate"), meeting: v("dcMeet"), text: v("dcText"), owner: v("dcOwner"), due: v("dcDue"), status: v("dcSt"), note: v("dcNote") };
    if (!item.text) { msg.textContent = "اكتب نص القرار."; return; }
    msg.textContent = "⏳ جارٍ الحفظ...";
    try { const out = await call({ action: "decSave", item }); D.list = out.list || D.list; auModalClose(); decRender(); }
    catch (e) { msg.textContent = "تعذّر الحفظ: " + e.message; }
  };
  window.decStatusOpen = function (id) {
    const d = (D.list || []).find(x => x.id === id); if (!d) return;
    $("auModalBody").innerHTML = `<h3 style="margin:0 0 10px;">🔄 تحديث حالة القرار</h3><p class="evr-nm-o">${E(d.text)}</p>
      <label class="au-f">الحالة<select class="rec-input" id="dsSt">${["new", "doing", "done"].map(k => `<option value="${k}" ${d.status === k ? "selected" : ""}>${ST[k][0]} ${ST[k][1]}</option>`).join("")}</select></label>
      <label class="au-f">ملاحظة (ما تم إنجازه)<textarea class="rec-input" id="dsNote" rows="3">${E(d.note || "")}</textarea></label>
      <div class="au-msg" id="dsMsg"></div>
      <div class="au-actions"><button type="button" class="btn-action btn-gold" onclick="decStatusSave('${d.id}')">💾 حفظ</button><button type="button" class="btn-action btn-outline" onclick="auModalClose()">إلغاء</button></div>`;
    $("auModal").classList.add("show");
  };
  window.decStatusSave = async function (id) {
    try { const out = await call({ action: "decStatus", id, status: $("dsSt").value, note: $("dsNote").value.trim() }); D.list = out.list || D.list; auModalClose(); decRender(); }
    catch (e) { $("dsMsg").textContent = "تعذّر الحفظ: " + e.message; }
  };
  window.decDel = async function (id) {
    if (!confirm("حذف هذا القرار نهائياً؟")) return;
    try { const out = await call({ action: "decDel", id }); D.list = out.list || []; decRender(); } catch (e) { alert("تعذّر الحذف: " + e.message); }
  };
  // قسم القرارات في التقرير الدوري
  window.decReportHtml = async function () {
    try { await decLoad(true); } catch (e) { return ""; }
    const L = D.list || []; if (!L.length) return "";
    const row = d => `<tr><td>${hEsc(d.text)}</td><td>${hEsc(d.owner || "المجلس")}</td><td class="c">${gF(d.due) || "—"}</td><td class="c">${ST[d.status][1]}${late(d) ? " (متأخر)" : ""}</td><td>${hEsc(d.note || "")}</td></tr>`;
    const done = L.filter(d => d.status === "done").length, lt = L.filter(late).length;
    return `<h3 style="color:#2F5233">متابعة قرارات المجلس</h3><p>عدد القرارات: ${L.length} — منفّذ: ${done} — متأخر عن موعده: ${lt}</p>
      <table><thead><tr><th>القرار</th><th>المسؤول</th><th>الموعد</th><th>الحالة</th><th>ملاحظات</th></tr></thead><tbody>${L.filter(d => d.status !== "cancel").map(row).join("")}</tbody></table>`;
  };
})();

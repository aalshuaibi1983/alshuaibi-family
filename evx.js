// ===== إضافات صفحة الفعاليات =====
// تسجيل الحضور يوم الفعالية — اقتراح الاسم الأقرب — رسالة تذكير بالواتساب — ربط الفعالية بالاستبيان — ملخص الفعالية للمجلس
(function () {
  const $ = id => document.getElementById(id);
  const E = s => escHtml(String(s == null ? "" : s));
  const X = window.EVX = { att: false, sum: null };

  // ---------- نافذة عامة ----------
  function sheet(html) {
    let m = $("evxModal");
    if (!m) { m = document.createElement("div"); m.id = "evxModal"; m.className = "evr-nm-bg"; m.onclick = e => { if (e.target === m) m.remove(); }; document.body.appendChild(m); }
    m.innerHTML = `<div class="evr-nm">${html}</div>`;
    return m;
  }
  window.evxClose = () => { const m = $("evxModal"); if (m) m.remove(); };
  function toast(t) {
    let el = $("evxToast"); if (!el) { el = document.createElement("div"); el.id = "evxToast"; el.className = "evx-toast"; document.body.appendChild(el); }
    el.innerHTML = t; el.classList.add("show"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // ---------- 1) تسجيل الحضور ----------
  function attBtns() {
    ["evxAttBtn", "euAttBtn", "evxMAttBtn"].forEach(id => { const b = $(id); if (b) { b.textContent = X.att ? "⏹ إنهاء تسجيل الحضور" : "✅ تسجيل الحضور"; b.classList.toggle("btn-gold", X.att); } });
  }
  const rr = w => w === 1 ? renderEvUser() : w === 2 ? renderEvents() : renderEvReg();
  window.evxAttToggle = w => { X.att = !X.att; attBtns(); rr(w); if (X.att) toast(w === 2 || (w === 1 && EU() && EU().kind !== "reg") ? "✅ اضغط «تسجيل الحضور» بجانب كل اسم عند وصوله" : "✅ اضغط على اليوم بجانب كل اسم لتسجيل حضوره"); };

  // ---------- حضور فعاليات القائمة اليدوية (مثل القرقيعان) ----------
  X.matt = {}; X.mld = {};
  async function mLoad(ev, w) {
    try { const out = await (w === 1 ? reqCall : bkCall)({ action: "evAttList", eventId: ev.id }); X.matt[ev.id] = out.att || {}; }
    catch (e) { X.matt[ev.id] = X.matt[ev.id] || {}; }
    rr(w);
  }
  window.evxMAttHtml = (ev, en, w) => {
    const m = X.matt[ev.id];
    if (!m) { if (!X.mld[ev.id]) { X.mld[ev.id] = 1; mLoad(ev, w); } return ""; }
    const on = !!m[en.id];
    if (!X.att) return on ? '<div class="evx-att-done">✅ حضرت</div>' : "";
    return `<div class="evx-att"><button type="button" class="evx-a ${on ? "on" : ""}" onclick="evxMAtt('${en.id}',${w})">${on ? "✅ حضرت" : "⬜ تسجيل الحضور"}</button></div>`;
  };
  window.evxMAtt = async (id, w) => {
    const ev = w === 1 ? EU() : EVC(), m = X.matt[ev.id] = X.matt[ev.id] || {};
    const val = !m[id]; if (val) m[id] = new Date().toISOString(); else delete m[id];
    rr(w);
    try { const out = await (w === 1 ? reqCall : bkCall)({ action: "evAttSet", eventId: ev.id, entryId: id, val }); X.matt[ev.id] = out.att || m; rr(w); }
    catch (e) { alert("تعذر حفظ الحضور: " + (e.message === "bad" ? "الخادم يحتاج تحديثاً" : e.message)); delete X.matt[ev.id]; delete X.mld[ev.id]; rr(w); }
  };
  window.evxMAttStats = (ev, entries, w) => {
    const m = X.matt[ev.id] || {}, at = entries.filter(e => m[e.id]).length;
    if (!X.att && !at) return "";
    return w === 1 ? `<div class="ev-stat green"><b>${at} / ${entries.length}</b><span>الحضور</span></div>` : `<div class="ev-stat green"><span>الحضور</span><b>${at} من ${entries.length}</b></div>`;
  };
  window.evxAttHtml = (ev, o, head) => {
    const days = ((ev.reg || {}).days || []).filter(d => (o.days || []).includes(d.k)), at = o.att || {};
    if (!X.att) { const done = days.filter(d => at[d.k]); return done.length ? `<div class="evx-att-done">${done.map(d => `✅ حضر ${E(d.label)}`).join(" · ")}</div>` : ""; }
    return `<div class="evx-att">${days.map(d => { const on = !!at[d.k]; return `<button type="button" class="evx-a ${on ? "on" : ""}" onclick="evxAtt('${o.id}','${d.k}',${head ? 1 : 0})">${on ? "✅" : "⬜"} ${E(d.label)}</button>`; }).join("")}</div>`;
  };
  window.evxAtt = async (id, k, head) => {
    const ev = head ? EU() : EVC(), store = head ? euReg : evrData, list = store[ev.id] || [], o = list.find(x => x.id === id); if (!o) return;
    const val = !(o.att || {})[k];
    o.att = Object.assign({}, o.att || {}); if (val) o.att[k] = true; else delete o.att[k];
    head ? renderEvUser() : renderEvReg();
    try {
      const out = await (head ? reqCall : bkCall)({ action: "evRegSet", eventId: ev.id, id, patch: { att: { [k]: val } } });
      if (out.list) store[ev.id] = out.list;
      head ? renderEvUser() : renderEvReg();
    } catch (e) { alert("تعذر حفظ الحضور: " + e.message); if (head) { delete euReg[ev.id]; renderEvUser(); } else evrLoad(); }
  };
  window.evxAttStats = (ev, all, head) => {
    const days = (ev.reg || {}).days || [];
    if (!X.att && !all.some(o => o.att && Object.keys(o.att).length)) return "";
    return days.map(d => { const reg = all.filter(o => (o.days || []).includes(d.k)).length, at = all.filter(o => (o.att || {})[d.k]).length;
      return head ? `<div class="ev-stat green"><b>${at} / ${reg}</b><span>حضر ${E(d.label)}</span></div>` : `<div class="ev-stat green"><span>حضر ${E(d.label)}</span><b>${at} من ${reg}</b></div>`; }).join("");
  };

  // ---------- 2) اقتراح الاسم الأقرب ----------
  window.evxSuggHtml = o => {
    const au = (o.st || {}).auto || {};
    if (!au.unk || !Array.isArray(au.sugg) || !au.sugg.length || typeof o.ex === "boolean") return "";
    return `<div class="evx-sug"><span>🔎 هل يقصد:</span>${au.sugg.map((s, i) => `<button type="button" title="${E(s.name)}" onclick="evxSugg('${o.id}',${i})">${E(s.f.join(" "))} — ${E(s.branch)}</button>`).join("")}</div>`;
  };
  window.evxSugg = async (id, i) => {
    const ev = EVC(), o = (evrData[ev.id] || []).find(x => x.id === id);
    const s = ((((o || {}).st || {}).auto || {}).sugg || [])[i]; if (!s) return;
    if (!confirm(`تصحيح الاسم إلى «${s.f.join(" ")} — ${s.branch}»؟\n\n${s.name}\n\nستُحدَّد حالته تلقائياً بعد التصحيح.`)) return;
    try {
      const out = await bkCall({ action: "evRegSet", eventId: ev.id, id, patch: { first: s.f[0], father: s.f[1], grand: s.f[2], branch: s.branch } });
      evrData[ev.id] = out.list || evrData[ev.id]; renderEvReg();
      const n = (evrData[ev.id] || []).find(x => x.id === id); if (n) toast(`✅ صُحّح الاسم — الحالة الآن: <b>${E((EVR_ST[evrSt(n)] || ["—"])[0])}</b>`);
    } catch (e) { alert("تعذر الحفظ: " + (e.message === "name" ? "الاسم غير صحيح" : e.message)); }
  };

  // ---------- 4) رسالة تذكير للمسجلين ----------
  window.evxRemind = () => {
    const ev = EVC(), reg = ev.reg || {}, inf = reg.info || {};
    const days = (reg.days || []).map(d => `• ${d.label}${d.date ? " — " + d.date : ""}${d.note ? " (" + d.note + ")" : ""}`).join("\n");
    const lines = [`🔔 تذكير: ${evTY(ev)}`, ""];
    if (days) lines.push("📅 الأيام:", days, "");
    if (inf.time) lines.push(`⏰ الوقت: ${inf.time}`);
    if (inf.start) lines.push(`🕒 ${inf.start}`);
    if (inf.meet) lines.push(`🤝 الاجتماع الرسمي: ${inf.meet}`);
    if (inf.loc) lines.push(`📍 الموقع: ${inf.loc}`);
    if (inf.note) lines.push(`📌 ${inf.note}`);
    lines.push("", "نسعد بحضوركم ومشاركتكم 🌿", `— ${ev.committeeName || "المجلس الإداري لأسرة الشعيبي"}`);
    const t = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    sheet(`<h3>📣 رسالة تذكير للمسجلين</h3><p class="evr-nm-o">عدّل النص إن أردت، ثم انسخه أو أرسله لمجموعة الواتساب.</p>
      <textarea class="rec-input" id="evxTxt" rows="12" style="width:100%; font-size:15px; line-height:1.7;">${E(t)}</textarea>
      <div class="evr-nm-msg ok" id="evxMsg"></div>
      <div class="evr-nm-a"><button type="button" class="btn-action btn-gold" onclick="evxCopyTxt()">📋 نسخ</button><button type="button" class="btn-action btn-green" onclick="window.open('https://wa.me/?text=' + encodeURIComponent(document.getElementById('evxTxt').value), '_blank')">💬 واتساب</button><button type="button" class="btn-action btn-outline" onclick="evxClose()">إغلاق</button></div>`);
  };
  window.evxCopyTxt = () => {
    const v = $("evxTxt").value, m = $("evxMsg");
    const done = () => { m.textContent = "✅ نُسخت الرسالة"; };
    try { navigator.clipboard.writeText(v).then(done, () => { $("evxTxt").select(); document.execCommand("copy"); done(); }); } catch (e) { $("evxTxt").select(); document.execCommand("copy"); done(); }
  };

  // ---------- 7) ربط الفعالية بالاستبيان ----------
  window.evxSurvey = () => { if (window.auSvForEvent) auSvForEvent(EVC().id); };

  // ---------- 8) ملخص الفعالية للمجلس ----------
  const amt = r => { const s = r.settle || {}; if (s.spent != null && s.spent !== "") return Number(s.spent) || 0; if (r.pay && r.pay.amount != null) return Number(r.pay.amount) || 0; return Number(r.approvedAmount || r.amount || 0); };
  window.evxSummary = async () => {
    const ev = EVC();
    sheet(`<h3>🧾 ملخص الفعالية للمجلس</h3><p>⏳ جارٍ تجهيز البيانات...</p>`);
    if (!evrData[ev.id]) { try { await evrLoad(); } catch (e) {} }
    let reqs = []; try { const out = await reqCall({ action: "reqList" }); reqs = (out.list || []).filter(r => comKey(r.committee || "") === comKey(ev.committeeName || "") && ["approved", "paid"].includes(r.status)); } catch (e) {}
    let svs = []; try { if (window.auSvSummary) svs = await auSvSummary(ev.id); } catch (e) {}
    X.sum = { ev, reqs, svs };
    const kws = String(ev.title || "").split(/\s+/).filter(w => w.length >= 4 && !/^(فعالية|لعام|الأسرة|الاسرة|1448|1447)$/.test(w) && !/هـ$/.test(w));
    sheet(`<h3>🧾 ملخص الفعالية للمجلس</h3><p class="evr-nm-o"><b>${E(evTY(ev))}</b></p>
      <div class="evn-sub">💰 طلبات الصرف الخاصة بالفعالية — اختر ما يخصها</div>
      ${reqs.length ? reqs.map((r, i) => `<label class="evx-chk"><input type="checkbox" data-i="${i}" ${kws.some(w => String(r.purpose || "").includes(w)) ? "checked" : ""}> رقم ${E(r.no)} — ${E(r.purpose || "")} — <b>${fmtInt(amt(r))} ر.س</b></label>`).join("") : '<p class="evx-muted">لا توجد طلبات صرف معتمدة لهذه اللجنة.</p>'}
      <div class="evn-sub">📋 الاستبيانات</div>
      ${svs.length ? svs.map(r => `<p class="evx-muted">• ${E(r.survey.title)} — ${r.count} إجابة</p>`).join("") : '<p class="evx-muted">لا يوجد استبيان مرتبط بهذه الفعالية بعد.</p>'}
      <label class="evr-nm-f" style="margin-top:8px;"><span>ملاحظات وتوصيات (اختياري)</span><textarea class="rec-input" id="evxNotes" rows="3"></textarea></label>
      <div class="evr-nm-a" style="margin-top:12px;"><button type="button" class="btn-action btn-gold" onclick="evxSumPrint()">🖨️ طباعة الملخص</button><button type="button" class="btn-action btn-outline" onclick="evxClose()">إغلاق</button></div>`);
  };
  window.evxSumPrint = () => {
    const S = X.sum; if (!S) return;
    const ev = S.ev, all = evrData[ev.id] || [], days = (ev.reg || {}).days || [], qs = evrQs(ev);
    const sel = [...document.querySelectorAll("#evxModal input[data-i]")].filter(x => x.checked).map(x => S.reqs[Number(x.dataset.i)]);
    const notes = ($("evxNotes") || {}).value || "";
    const hasAtt = all.some(o => o.att && Object.keys(o.att).length);
    const kidsT = evrKidsN(ev, all, "");
    const th = a => `<tr>${a.map(x => `<th>${x}</th>`).join("")}</tr>`, td = a => `<tr>${a.map(x => `<td>${x}</td>`).join("")}</tr>`;
    let b = `<h3>أولاً: التسجيل والحضور</h3><table><thead>${th(["اليوم", "المسجلون", "الأبناء", hasAtt ? "الحضور الفعلي" : "", hasAtt ? "نسبة الحضور" : ""].filter(Boolean))}</thead><tbody>`;
    days.forEach(d => { const reg = all.filter(o => (o.days || []).includes(d.k)), at = all.filter(o => (o.att || {})[d.k]).length;
      const row = [E(d.label) + (d.date ? ` <small>(${E(d.date)})</small>` : ""), fmtInt(reg.length), d.kids ? fmtInt(evrKidsN(ev, all, d.k)) : "—"];
      if (hasAtt) row.push(fmtInt(at), reg.length ? Math.round(at / reg.length * 100) + "%" : "—"); b += td(row); });
    b += `</tbody></table><p><b>إجمالي المسجلين:</b> ${fmtInt(all.length)}${kidsT ? ` — <b>الأبناء:</b> ${fmtInt(kidsT)}` : ""} — <b>عدد الفروع:</b> ${new Set(all.map(o => o.branch)).size}</p>`;
    const brs = [...new Set(all.map(o => o.branch))].sort(arCmp);
    b += `<h3>ثانياً: المسجلون حسب الفروع</h3><table><thead>${th(["الفرع", "المسجلون", hasAtt ? "حضروا" : ""].filter(Boolean))}</thead><tbody>${brs.map(x => { const r = all.filter(o => o.branch === x); return td([E(x), fmtInt(r.length)].concat(hasAtt ? [fmtInt(r.filter(o => Object.keys(o.att || {}).length).length)] : [])); }).join("")}</tbody></table>`;
    const stc = k => all.filter(o => evrSt(o) === k).length;
    b += `<h3>ثالثاً: حالة المساهمة</h3><table><thead>${th(["مساهم في العامين", "معفي", "غير مساهم", "يحتاج مراجعة", "غير موجود في السجل"])}</thead><tbody>${td(["contrib", "exempt", "non", "review", "unknown"].map(k => fmtInt(stc(k))))}</tbody></table>`;
    if (qs.length) b += `<h3>رابعاً: المسابقات</h3><table><thead>${th(["المسابقة", "عدد المشاركين"])}</thead><tbody>${qs.map(q => td([E(q.short || q.q), fmtInt(all.filter(o => evrDayOk(ev, o, "q:" + q.k)).length)])).join("")}</tbody></table>`;
    const tot = sel.reduce((a, r) => a + amt(r), 0), heads = all.length + kidsT;
    b += `<h3>${qs.length ? "خامساً" : "رابعاً"}: التكاليف</h3>`;
    b += sel.length ? `<table><thead>${th(["رقم الطلب", "الغرض", "الحالة", "المبلغ"])}</thead><tbody>${sel.map(r => td([E(r.no), E(r.purpose || ""), r.settle && r.settle.closed ? "مُسوّى" : r.status === "paid" ? "مصروف" : "معتمد", fmtInt(amt(r)) + " ر.س"])).join("")}${td(["", "<b>الإجمالي</b>", "", `<b>${fmtInt(tot)} ر.س</b>`])}</tbody></table><p><b>متوسط التكلفة للفرد (المسجلون والأبناء):</b> ${heads ? fmtInt(Math.round(tot / heads)) : "—"} ر.س</p>` : '<p>لم تُحدَّد طلبات صرف لهذه الفعالية.</p>';
    if (S.svs.length && window.auSvResHtml) b += `<h3>${qs.length ? "سادساً" : "خامساً"}: نتائج الاستبيان</h3>` + S.svs.map(r => `<p><b>${E(r.survey.title)}</b> — عدد الإجابات: ${r.count}</p>${auSvResHtml(r, true)}`).join("");
    if (notes.trim()) b += `<h3>الملاحظات والتوصيات</h3><p style="white-space:pre-wrap">${E(notes)}</p>`;
    const meta = `<strong>اللجنة المسؤولة:</strong> ${E(ev.committeeName || "—")} — <strong>المسجلون:</strong> ${fmtInt(all.length)}`;
    if (window.auOfficialDoc) evrOpenPrint(auOfficialDoc("ملخص فعالية", evTY(ev), meta, b, ev.committeeName || ""));
  };

  // ---------- أزرار شريط التسجيل ----------
  window.evxHead = ev => {
    const sv = $("evxSvBtn"); if (sv) sv.style.display = window.AU && AU.manage ? "" : "none";
    attBtns();
  };
})();

// tpl.js — قوالب المناسبات بهوية الأسرة (صور جاهزة للواتساب ووسائل التواصل والطباعة)
// للجنة شؤون الأسرة، ولجنة العلاقات العامة والتواصل المجتمعي، وأمين المجلس، والمدير.
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const E = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const FAM = "أسرة الشعيبي بالأحساء";
  const now = new Date();
  const hYear = () => { try { return Number(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric" }).format(now).replace(/\D/g, "")); } catch (e) { return 1448; } };
  const hDate = () => { try { return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(now); } catch (e) { return ""; } };
  const gDate = () => { try { return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", { day: "numeric", month: "long", year: "numeric" }).format(now) + "م"; } catch (e) { return ""; } };
  const KING = "خادم الحرمين الشريفين الملك سلمان بن عبدالعزيز آل سعود";
  const CP = "صاحب السمو الملكي الأمير محمد بن سلمان بن عبدالعزيز آل سعود";
  const PEOPLE = {
    king: { label: "خادم الحرمين الشريفين", name: KING, title: "" },
    cp: { label: "سمو ولي العهد", name: CP, title: "ولي العهد رئيس مجلس الوزراء" },
    emir: { label: "أمير المنطقة الشرقية", name: "صاحب السمو الملكي الأمير سعود بن نايف بن عبدالعزيز آل سعود", title: "أمير المنطقة الشرقية" },
    deputy: { label: "نائب أمير المنطقة الشرقية", name: "صاحب السمو الملكي الأمير سعود بن بندر بن عبدالعزيز آل سعود", title: "نائب أمير المنطقة الشرقية" },
    gov: { label: "محافظ الأحساء", name: "صاحب السمو الملكي الأمير سعود بن طلال بن بدر آل سعود", title: "محافظ الأحساء" }
  };
  // صور المسؤولين يرفعها المستخدم من مصدر رسمي، وتُحفظ على هذا الجهاز فقط
  const PH = {}; const phImg = {};
  try { Object.assign(PH, JSON.parse(localStorage.getItem("tpl_photos") || "{}")); } catch (e) {}
  const savePH = () => { try { localStorage.setItem("tpl_photos", JSON.stringify(PH)); } catch (e) { alert("تعذر حفظ الصورة على هذا الجهاز (المساحة ممتلئة)."); } };
  const photoOf = k => { if (!PH[k]) return null; if (!phImg[k] || phImg[k].src !== PH[k]) { const i = new Image(); i.onload = () => paint(); i.src = PH[k]; phImg[k] = i; } return phImg[k].complete && phImg[k].naturalWidth ? phImg[k] : null; };
  const OCC = [["appoint", "الثقة الملكية بالتعيين"], ["renew", "تجديد الثقة الملكية"], ["ramadan", "حلول شهر رمضان"], ["fitr", "عيد الفطر"], ["adha", "عيد الأضحى"], ["national", "اليوم الوطني"], ["founding", "يوم التأسيس"], ["other", "مناسبة أخرى"]];
  const occLine = (o, p, custom) => ({ appoint: `بمناسبة صدور الثقة الملكية الكريمة بتعيين سموه ${p.title}`, renew: `بمناسبة تجديد الثقة الملكية الكريمة لسموه ${p.title}`, ramadan: "بمناسبة حلول شهر رمضان المبارك", fitr: "بمناسبة عيد الفطر المبارك", adha: "بمناسبة عيد الأضحى المبارك", national: "بمناسبة اليوم الوطني للمملكة العربية السعودية", founding: "بمناسبة ذكرى يوم التأسيس", other: custom || "" }[o] || custom || "");
  const occClose = o => ({ appoint: "سائلين الله لسموه التوفيق والسداد، وأن يعينه على حمل الأمانة", renew: "سائلين الله لسموه دوام التوفيق والسداد", ramadan: "أعاده الله على سموه وعلى الجميع بالخير واليمن والبركات", fitr: "وكل عام وسموكم بخير", adha: "وكل عام وسموكم بخير", national: "دام عزك يا وطن", founding: "يوم بدينا" }[o] || "سائلين الله لسموه دوام التوفيق والسداد");
  const regional = (id, ic, pk) => ({ id, ic, name: "مباركة " + PEOPLE[pk].label, theme: "royal", issuer: "لجنة العلاقات العامة والتواصل المجتمعي", photos: () => [pk],
    fields: [["ph_" + pk, "صورة " + PEOPLE[pk].label, "photo", pk], ["occ", "المناسبة", "sel", "appoint", OCC], ["pname", "الاسم", "", PEOPLE[pk].name], ["ptitle", "المنصب", "", PEOPLE[pk].title], ["custom", "نص المناسبة (لـ«مناسبة أخرى»)", "", ""], ["close", "عبارة الختام (اختياري)", "", ""]],
    blocks: f => { const p = { name: f.pname, title: f.ptitle }; return [["text", `يتشرف مجلس ${FAM} وأفرادها بأن يرفعوا أسمى آيات التهاني والتبريكات إلى`], ["big2", f.pname], ["small", f.ptitle], ["text", occLine(f.occ, p, f.custom)], ["title", f.close || occClose(f.occ)]]; } });
  const ISSUERS = ["", "لجنة شؤون الأسرة", "لجنة العلاقات العامة والتواصل المجتمعي", "أمين المجلس الإداري", "المجلس الإداري"];
  const g = (f, m, w) => (f.gender === "f" ? w : m);
  // كل قالب: حقول + سمة + محتوى (كتل نصية) + نص للنسخ
  const T = [
    { id: "death", ic: "🕊️", name: "نعي وفاة من الأسرة", theme: "mourn", issuer: "لجنة شؤون الأسرة",
      fields: [["gender", "المتوفى", "sel", "m", [["m", "رجل"], ["f", "امرأة"]]], ["name", "اسم المتوفى/المتوفاة", "", "فلان بن فلان الشعيبي"], ["rel", "صلة القرابة (اختياري)", "", "والد كلٍّ من: فلان وفلان"], ["pray", "الصلاة عليه", "", "بعد صلاة العصر في جامع ......"], ["burial", "الدفن", "", "مقبرة ......"], ["aza", "العزاء", "area", "للرجال: ...... — للنساء: ......\nلمدة ثلاثة أيام"]],
      blocks: f => [["verse", "﴿ يَا أَيَّتُهَا النَّفْسُ الْمُطْمَئِنَّةُ ارْجِعِي إِلَى رَبِّكِ رَاضِيَةً مَرْضِيَّةً ﴾"], ["small", "بقلوب مؤمنة بقضاء الله وقدره"], ["text", `تنعى ${FAM} ${g(f, "فقيدها", "فقيدتها")}`], ["big", f.name], f.rel && ["text", f.rel], ["text", g(f, "الذي انتقل إلى رحمة الله تعالى", "التي انتقلت إلى رحمة الله تعالى")], f.pray && ["info", "الصلاة عليه: " + f.pray], f.burial && ["info", "الدفن: " + f.burial], f.aza && ["info", "العزاء: " + f.aza], ["title", "إنا لله وإنا إليه راجعون"]] },
    { id: "condol", ic: "🤲", name: "تعزية للأسر القريبة والصديقة", theme: "mourn", issuer: "لجنة العلاقات العامة والتواصل المجتمعي",
      fields: [["family", "الأسرة المعزّاة", "", "آل ......"], ["gender", "المتوفى", "sel", "m", [["m", "رجل"], ["f", "امرأة"]]], ["name", "اسم المتوفى/المتوفاة", "", "فلان بن فلان"], ["extra", "سطر إضافي (اختياري)", "", ""]],
      blocks: f => [["verse", "﴿ وَبَشِّرِ الصَّابِرِينَ الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ ﴾"], ["text", `يتقدم مجلس ${FAM} وأفرادها بخالص العزاء وصادق المواساة`], ["text", "إلى"], ["big", "أسرة " + f.family.replace(/^أسرة\s*/, "")], ["text", `في وفاة ${g(f, "فقيدهم", "فقيدتهم")}`], ["big2", f.name], f.extra && ["text", f.extra], ["text", `سائلين الله أن ${g(f, "يتغمده", "يتغمدها")} بواسع رحمته، ${g(f, "ويسكنه", "ويسكنها")} فسيح جناته، ويلهم أهله وذويه الصبر والسلوان`], ["title", "إنا لله وإنا إليه راجعون"]] },
    { id: "wed", ic: "💍", name: "تهنئة زواج", theme: "joy", issuer: "لجنة شؤون الأسرة",
      fields: [["name", "اسم العريس", "", "فلان بن فلان الشعيبي"], ["with", "العروس / أسرة العروس (اختياري)", "", ""], ["when", "الموعد والمكان (اختياري)", "", ""]],
      blocks: f => [["small", "بسم الله الرحمن الرحيم"], ["text", `يتقدم مجلس ${FAM} وأفرادها بأجمل التهاني وأطيب التبريكات`], ["text", "إلى ابنها"], ["big", f.name], ["text", "بمناسبة زواجه الميمون" + (f.with ? " من " + f.with : "")], f.when && ["info", f.when], ["title", "بارك الله لكما وبارك عليكما وجمع بينكما في خير"]] },
    { id: "cong", ic: "🎉", name: "تهنئة (مولود، تخرج، نجاح، ترقية…)", theme: "joy", issuer: "لجنة شؤون الأسرة",
      fields: [["kind", "نوع التهنئة", "sel", "baby", [["baby", "مولود"], ["grad", "تخرج"], ["success", "نجاح وتفوق"], ["promo", "ترقية / منصب"], ["heal", "سلامة وشفاء"], ["other", "أخرى"]]], ["name", "المُهنّأ", "", "فلان بن فلان الشعيبي"], ["detail", "التفاصيل", "", ""], ["custom", "عبارة التهنئة (لنوع «أخرى» أو لتغيير العبارة)", "", ""]],
      blocks: f => { const K = { baby: ["بمناسبة ولادة", "بارك الله لكم في الموهوب، وشكرتم الواهب، وبلغ أشده، ورُزقتم برّه"], grad: ["بمناسبة تخرجه", "نسأل الله له التوفيق والسداد، وأن يجعله ذخراً لدينه ووطنه وأسرته"], success: ["بمناسبة نجاحه وتفوقه", "إلى مزيد من التميز والنجاح بإذن الله"], promo: ["بمناسبة", "نسأل الله له التوفيق والسداد في مهامه الجديدة"], heal: ["بمناسبة سلامته وشفائه", "الحمد لله على السلامة، وطهور إن شاء الله، وأتم الله عليه الصحة والعافية"], other: ["", "مع خالص التمنيات بدوام التوفيق"] }[f.kind] || ["", ""];
        return [["text", `يسر مجلس ${FAM} أن يتقدم بأجمل التهاني وأطيب التبريكات`], ["text", "إلى"], ["big", f.name], ["text", ((K[0] ? K[0] + " " : "") + (f.detail || "")).trim()], ["title", f.custom || K[1]]]; } },
    { id: "bayah_k", ic: "👑", name: "مبايعة خادم الحرمين الشريفين", theme: "royal", issuer: "المجلس الإداري", photos: () => ["king"],
      fields: [["ph_king", "صورة خادم الحرمين الشريفين", "photo", "king"], ["king", "اسم الملك", "", KING]],
      blocks: f => [["small", "بسم الله الرحمن الرحيم"], ["title", "بيعة ووفاء"], ["text", `يتشرف ${FAM} — مجلساً وأفراداً — بمبايعة`], ["big", f.king], ["text", "ملكاً للمملكة العربية السعودية، على كتاب الله وسنة رسوله ﷺ، وعلى السمع والطاعة في المنشط والمكره"], ["text", "سائلين الله أن يحفظه ويؤيده بتوفيقه، وأن يديم على بلادنا نعمة الأمن والإيمان"]] },
    { id: "bayah_cp", ic: "🤝", name: "مبايعة سمو ولي العهد", theme: "royal", issuer: "المجلس الإداري", photos: () => ["cp"],
      fields: [["ph_cp", "صورة سمو ولي العهد", "photo", "cp"], ["cp", "اسم ولي العهد", "", CP]],
      blocks: f => [["small", "بسم الله الرحمن الرحيم"], ["title", "بيعة ووفاء"], ["text", `يتشرف ${FAM} — مجلساً وأفراداً — بمبايعة`], ["big", f.cp], ["text", "ولياً للعهد، على كتاب الله وسنة رسوله ﷺ، وعلى السمع والطاعة في المنشط والمكره"], ["text", "سائلين الله أن يوفقه ويسدد خطاه لما فيه خير البلاد والعباد"]] },
    { id: "national", ic: "🇸🇦", name: "تهنئة القيادة باليوم الوطني", theme: "national", issuer: "لجنة العلاقات العامة والتواصل المجتمعي", photos: () => ["king", "cp"],
      fields: [["ph_king", "صورة خادم الحرمين الشريفين", "photo", "king"], ["ph_cp", "صورة سمو ولي العهد", "photo", "cp"], ["no", "رقم اليوم الوطني", "num", String(now.getFullYear() - 1930)], ["king", "اسم الملك", "", KING], ["cp", "اسم ولي العهد", "", CP], ["slogan", "شعار المناسبة (اختياري)", "", ""]],
      blocks: f => [["title", `اليوم الوطني ${toAr(f.no)}`], f.slogan && ["big2", f.slogan], ["text", `يرفع ${FAM} أسمى آيات التهاني والتبريكات إلى مقام`], ["big2", f.king], ["text", "وإلى"], ["big2", f.cp], ["text", "وإلى الشعب السعودي الكريم بمناسبة اليوم الوطني للمملكة العربية السعودية"], ["title", "دام عزك يا وطن"]] },
    { id: "founding", ic: "🏰", name: "تهنئة القيادة بيوم التأسيس", theme: "founding", issuer: "لجنة العلاقات العامة والتواصل المجتمعي", photos: () => ["king", "cp"],
      fields: [["ph_king", "صورة خادم الحرمين الشريفين", "photo", "king"], ["ph_cp", "صورة سمو ولي العهد", "photo", "cp"], ["no", "عدد السنوات منذ التأسيس (1727م)", "num", String((now.getMonth() >= 2 ? now.getFullYear() + 1 : now.getFullYear()) - 1727)], ["king", "اسم الملك", "", KING], ["cp", "اسم ولي العهد", "", CP]],
      blocks: f => [["title", "يوم التأسيس"], ["big2", `ذكرى مرور ${toAr(f.no)} عام على تأسيس الدولة السعودية`], ["text", `يرفع ${FAM} أسمى آيات التهاني والتبريكات إلى مقام`], ["big2", f.king], ["text", "وإلى"], ["big2", f.cp], ["text", "بمناسبة ذكرى يوم التأسيس، اعتزازاً بالجذور الراسخة لهذه الدولة المباركة"], ["title", "يوم بدينا"]] },
    { id: "ramadan", ic: "🌙", name: "تهنئة بشهر رمضان", theme: "ramadan", issuer: "المجلس الإداري",
      photos: f => (f.lead === "yes" ? ["king", "cp"] : []),
      fields: [["year", "العام الهجري", "num", String(hYear() + (new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric" }).format(now) > 9 ? 1 : 0))], ["lead", "تتضمن تهنئة القيادة", "sel", "no", [["no", "لا"], ["yes", "نعم"]]], ["ph_king", "صورة خادم الحرمين (عند تهنئة القيادة)", "photo", "king"], ["ph_cp", "صورة ولي العهد (عند تهنئة القيادة)", "photo", "cp"]],
      blocks: f => [["title", "مبارك عليكم الشهر"], ["text", `يهنئ مجلس ${FAM} أفراد الأسرة الكرام والجميع`], ["big2", `بحلول شهر رمضان المبارك لعام ${toAr(f.year)}هـ`], f.lead === "yes" && ["text", `رافعاً أسمى التهاني إلى مقام ${KING_SHORT} وسمو ولي العهد الأمين`], ["text", "سائلين الله أن يبلغنا وإياكم صيامه وقيامه، وأن يتقبل منا ومنكم صالح الأعمال"], ["title", "رمضان كريم"]] },
    { id: "fitr", ic: "🌙", name: "تهنئة بعيد الفطر", theme: "eid", issuer: "المجلس الإداري",
      photos: f => (f.lead === "yes" ? ["king", "cp"] : []),
      fields: [["year", "العام الهجري", "num", String(hYear() + (new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric" }).format(now) > 10 ? 1 : 0))], ["lead", "تتضمن تهنئة القيادة", "sel", "no", [["no", "لا"], ["yes", "نعم"]]], ["ph_king", "صورة خادم الحرمين (عند تهنئة القيادة)", "photo", "king"], ["ph_cp", "صورة ولي العهد (عند تهنئة القيادة)", "photo", "cp"], ["meet", "موعد معايدة الأسرة (اختياري)", "", ""]],
      blocks: f => [["title", "عيدكم مبارك"], ["text", `يهنئ مجلس ${FAM} أفراد الأسرة الكرام والجميع`], ["big2", `بعيد الفطر المبارك لعام ${toAr(f.year)}هـ`], f.lead === "yes" && ["text", `رافعاً أسمى التهاني إلى مقام ${KING_SHORT} وسمو ولي العهد الأمين`], ["text", "تقبل الله منا ومنكم صالح الأعمال، وأعاده علينا وعليكم باليمن والبركات"], f.meet && ["info", "المعايدة: " + f.meet], ["title", "وكل عام وأنتم بخير"]] },
    { id: "adha", ic: "🐑", name: "تهنئة بعيد الأضحى", theme: "eid", issuer: "المجلس الإداري",
      photos: f => (f.lead === "yes" ? ["king", "cp"] : []),
      fields: [["year", "العام الهجري", "num", String(hYear() + (new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric" }).format(now) > 11 ? 1 : 0))], ["lead", "تتضمن تهنئة القيادة", "sel", "no", [["no", "لا"], ["yes", "نعم"]]], ["ph_king", "صورة خادم الحرمين (عند تهنئة القيادة)", "photo", "king"], ["ph_cp", "صورة ولي العهد (عند تهنئة القيادة)", "photo", "cp"], ["meet", "موعد معايدة الأسرة (اختياري)", "", ""]],
      blocks: f => [["title", "عيدكم مبارك"], ["text", `يهنئ مجلس ${FAM} أفراد الأسرة الكرام والجميع`], ["big2", `بعيد الأضحى المبارك لعام ${toAr(f.year)}هـ`], f.lead === "yes" && ["text", `رافعاً أسمى التهاني إلى مقام ${KING_SHORT} وسمو ولي العهد الأمين بنجاح موسم الحج`], ["text", "تقبل الله من الحجاج حجهم، ومنا ومنكم صالح الأعمال"], f.meet && ["info", "المعايدة: " + f.meet], ["title", "وكل عام وأنتم بخير"]] }
  ];
  T.push(regional("emir", "🏛️", "emir"), regional("deputy", "🏛️", "deputy"), regional("gov", "🏛️", "gov"));
  const KING_SHORT = "خادم الحرمين الشريفين";
  function toAr(n) { return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]); }
  const THEMES = {
    joy: { bg: ["#1A3320", "#2F5233"], acc: "#D9B85C", acc2: "#F3E3B2", txt: "#FFFFFF", sub: "#E9DDB4", pattern: true, crescent: false },
    royal: { bg: ["#14291A", "#24442A"], acc: "#D9B85C", acc2: "#F7E9BE", txt: "#FFFFFF", sub: "#E9DDB4", pattern: true, crescent: false },
    national: { bg: ["#0B3D23", "#1E5B35"], acc: "#D9B85C", acc2: "#FFFFFF", txt: "#FFFFFF", sub: "#DDEBDD", pattern: true, crescent: false },
    founding: { bg: ["#3B2A1A", "#5A4128"], acc: "#E2C27A", acc2: "#F6E7C4", txt: "#FFF9EE", sub: "#EBDDBF", pattern: true, crescent: false },
    ramadan: { bg: ["#101E2E", "#1F3A33"], acc: "#D9B85C", acc2: "#F3E3B2", txt: "#FFFFFF", sub: "#E9DDB4", pattern: true, crescent: true },
    eid: { bg: ["#1A3320", "#2F5233"], acc: "#D9B85C", acc2: "#F3E3B2", txt: "#FFFFFF", sub: "#E9DDB4", pattern: true, crescent: true },
    mourn: { bg: ["#1D2320", "#2E3631"], acc: "#AEB7B0", acc2: "#E4E8E4", txt: "#F4F6F4", sub: "#C9D0CA", pattern: false, crescent: false }
  };
  const SIZES = { sq: [1080, 1080, "مربع (واتساب/انستقرام)"], story: [1080, 1920, "طولي (حالة/ستوري)"], a4: [1240, 1754, "A4 للطباعة"] };
  let cur = T[0], vals = {}, size = "sq", issuer = null, showDate = true, logoImg = null;

  // ---------- الرسم ----------
  function star(ctx, x, y, r, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0); ctx.beginPath(); for (let i = 0; i < 16; i++) { const rr = i % 2 ? r * 0.55 : r, t = i * Math.PI / 8; ctx[i ? "lineTo" : "moveTo"](Math.cos(t) * rr, Math.sin(t) * rr); } ctx.closePath(); ctx.restore(); }
  function wrap(ctx, text, maxW) {
    const out = [];
    String(text).split("\n").forEach(par => { const w = par.split(/\s+/); let line = ""; w.forEach(word => { const t = line ? line + " " + word : word; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t; }); if (line) out.push(line); });
    return out;
  }
  const STY = { verse: [44, "700", "Amiri", "acc2", 1.55], small: [34, "500", "IBM Plex Sans Arabic", "sub", 1.5], text: [38, "500", "IBM Plex Sans Arabic", "txt", 1.55], big: [64, "700", "Amiri", "acc", 1.35], big2: [42, "700", "Amiri", "acc", 1.4], title: [54, "700", "Amiri", "acc", 1.4], info: [32, "500", "IBM Plex Sans Arabic", "sub", 1.5] };
  function draw(cv) {
    const [W, H] = SIZES[size], th = THEMES[cur.theme], ctx = cv.getContext("2d");
    cv.width = W; cv.height = H;
    const gr = ctx.createLinearGradient(0, 0, W * 0.3, H); gr.addColorStop(0, th.bg[1]); gr.addColorStop(1, th.bg[0]);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (th.pattern) { ctx.save(); ctx.globalAlpha = 0.06; ctx.strokeStyle = th.acc; ctx.lineWidth = 2; for (let y = 60; y < H; y += 120) for (let x = (y / 120) % 2 ? 60 : 120; x < W; x += 120) { star(ctx, x, y, 34, Math.PI / 8); ctx.stroke(); } ctx.restore(); }
    // إطار مزدوج وزخارف الأركان
    const m = 38; ctx.strokeStyle = th.acc; ctx.lineWidth = 4; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m); ctx.lineWidth = 1.5; ctx.strokeRect(m + 14, m + 14, W - 2 * (m + 14), H - 2 * (m + 14));
    [[m + 14, m + 14], [W - m - 14, m + 14], [m + 14, H - m - 14], [W - m - 14, H - m - 14]].forEach(([x, y]) => { star(ctx, x, y, 26, Math.PI / 8); ctx.fillStyle = th.bg[0]; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); star(ctx, x, y, 10, 0); ctx.fillStyle = th.acc; ctx.fill(); });
    if (cur.theme === "mourn") { ctx.save(); ctx.fillStyle = "#0E1210"; ctx.beginPath(); ctx.moveTo(W - m - 14, m + 120); ctx.lineTo(W - m - 120, m + 14); ctx.lineTo(W - m - 70, m + 14); ctx.lineTo(W - m - 14, m + 70); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (th.crescent) { const oc = document.createElement("canvas"); oc.width = oc.height = 120; const o2 = oc.getContext("2d"); o2.fillStyle = th.acc; o2.beginPath(); o2.arc(60, 60, 48, 0, Math.PI * 2); o2.fill(); o2.globalCompositeOperation = "destination-out"; o2.beginPath(); o2.arc(82, 48, 42, 0, Math.PI * 2); o2.fill(); ctx.drawImage(oc, m + 60, m + 60); ctx.save(); ctx.fillStyle = th.acc; star(ctx, m + 168, m + 86, 12, 0); ctx.fill(); ctx.restore(); }
    // الشعار
    const hasPh = (cur.photos ? cur.photos(Object.assign({}, defaults(cur), vals)) : []).some(k => PH[k]), L = Math.round(Math.min(W, H) * (size === "story" ? 0.22 : 0.17) * (hasPh ? 0.62 : 1)), lx = (W - L) / 2, ly = m + (size === "story" ? 120 : 56);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 18; ctx.fillStyle = "#FFFFFF"; rr(ctx, lx - 10, ly - 10, L + 20, L * 1.12 + 20, 26); ctx.fill(); ctx.restore();
    ctx.strokeStyle = th.acc; ctx.lineWidth = 3; rr(ctx, lx - 10, ly - 10, L + 20, L * 1.12 + 20, 26); ctx.stroke();
    if (logoImg) { const k = Math.min(L / logoImg.width, (L * 1.12) / logoImg.height), iw = logoImg.width * k, ih = logoImg.height * k; ctx.drawImage(logoImg, lx + (L - iw) / 2, ly + (L * 1.12 - ih) / 2, iw, ih); }
    if (cur.theme === "mourn") { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "#808080"; rr(ctx, lx - 10, ly - 10, L + 20, L * 1.12 + 20, 26); ctx.fill(); ctx.restore(); }
    // صور المسؤولين (إن رُفعت)
    let top = ly + L * 1.12 + 40;
    const pk = (cur.photos ? cur.photos(Object.assign({}, defaults(cur), vals)) : []).filter(k => photoOf(k));
    if (pk.length) {
      const ph = Math.round((size === "story" ? 0.36 : size === "a4" ? 0.27 : pk.length > 1 ? 0.21 : 0.24) * Math.min(W, H * 0.9) * (pk.length > 1 ? 1 : 1.1)), pw = Math.round(ph * 0.8), gap = 40, tw = pk.length * pw + (pk.length - 1) * gap;
      pk.forEach((k, i) => {
        const img = photoOf(k), x = (W - tw) / 2 + (pk.length - 1 - i) * (pw + gap), y = top - 10;
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 20; ctx.fillStyle = th.bg[0]; arch(ctx, x, y, pw, ph); ctx.fill(); ctx.restore();
        ctx.save(); arch(ctx, x, y, pw, ph); ctx.clip(); const sc = Math.max(pw / img.width, ph / img.height), iw = img.width * sc, ih = img.height * sc; ctx.drawImage(img, x + (pw - iw) / 2, y, iw, ih); ctx.restore();
        ctx.strokeStyle = th.acc; ctx.lineWidth = 5; arch(ctx, x, y, pw, ph); ctx.stroke(); ctx.lineWidth = 1.5; arch(ctx, x - 9, y - 9, pw + 18, ph + 18); ctx.stroke();
      });
      top += ph + 30;
    }
    // التذييل
    const footH = 190, bottom = H - m - footH;
    const iss = issuer == null ? cur.issuer : issuer;
    ctx.textAlign = "center"; ctx.direction = "rtl"; ctx.textBaseline = "middle";
    ctx.strokeStyle = th.acc; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W * 0.3, bottom + 18); ctx.lineTo(W * 0.7, bottom + 18); ctx.stroke(); star(ctx, W / 2, bottom + 18, 9, 0); ctx.fillStyle = th.acc; ctx.fill();
    ctx.fillStyle = th.acc; ctx.font = `700 42px Amiri`; ctx.fillText(FAM, W / 2, bottom + 64);
    ctx.fillStyle = th.sub; ctx.font = `500 26px "IBM Plex Sans Arabic"`;
    const fl = [iss, showDate ? `${hDate()} — ${gDate()}` : ""].filter(Boolean);
    fl.forEach((t, i) => ctx.fillText(t, W / 2, bottom + 108 + i * 34));
    // المحتوى: يُصغَّر تلقائياً حتى يتسع
    const blocks = (cur.blocks(Object.assign({}, defaults(cur), vals)) || []).filter(b => b && b[1] && String(b[1]).trim());
    const maxW = W - 2 * (m + 50), avail = bottom - top - 20;
    let k = size === "a4" ? 1.45 : size === "story" ? 1.35 : 1.1, lay;
    for (let it = 0; it < 30; it++) {
      lay = []; let h = 0;
      blocks.forEach(([ty, s]) => { const [fs, fw, ff, col, lh] = STY[ty] || STY.text; const px = Math.round(fs * k); ctx.font = `${fw} ${px}px "${ff}"`; const lines = wrap(ctx, s, maxW); const gap = ty === "title" || ty === "big" ? px * 0.45 : px * 0.3; lay.push({ ty, px, fw, ff, col, lines, lh: px * lh, gap }); h += lines.length * px * lh + gap; });
      if (h <= avail || k < 0.45) { lay.h = h; break; }
      k *= 0.94;
    }
    let y = top + Math.max(0, (avail - lay.h) / 2);
    lay.forEach(b => {
      ctx.font = `${b.fw} ${b.px}px "${b.ff}"`; ctx.fillStyle = th[b.col] || th.txt;
      if (b.ty === "title" || b.ty === "big") { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 8; }
      b.lines.forEach(l => { ctx.fillText(l, W / 2, y + b.lh / 2); y += b.lh; });
      if (b.ty === "title" || b.ty === "big") ctx.restore();
      y += b.gap;
    });
  }
  function arch(ctx, x, y, w, h) { const r = w / 2; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const defaults = t => { const o = {}; t.fields.forEach(f => { o[f[0]] = f[3]; }); return o; };
  function plainText() {
    const f = Object.assign({}, defaults(cur), vals), iss = issuer == null ? cur.issuer : issuer;
    return (cur.blocks(f) || []).filter(b => b && b[1] && String(b[1]).trim()).map(b => (b[0] === "big" || b[0] === "title") ? `*${b[1]}*` : b[1]).join("\n") + `\n\n${FAM}${iss ? "\n" + iss : ""}`;
  }

  // ---------- الواجهة ----------
  function canUse() {
    if (typeof isAdmin !== "undefined" && isAdmin) return true;
    const me = typeof reqMe !== "undefined" ? reqMe : null; if (!me) return false;
    if (me.board === "secretary" || me.board === "chair" || me.board === "vice") return true;
    const c = (typeof normAr === "function" ? normAr : x => x)(String(me.committee || ""));
    return /ش[ؤئو]ون ?ال?اسر|العلاقات العام|التواصل المجتمعي|الانشطه|المجتمعي/.test(c);
  }
  function btnVis() { const b = $("tabTplBtn"); if (b) b.style.display = canUse() ? "" : "none"; }
  function ensureFonts() {
    if (!document.getElementById("tplFonts")) { const lk = document.createElement("link"); lk.id = "tplFonts"; lk.rel = "stylesheet"; lk.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@500;700&display=swap"; document.head.appendChild(lk); }
    return Promise.all(["700 40px Amiri", '500 30px "IBM Plex Sans Arabic"', '700 30px "IBM Plex Sans Arabic"'].map(f => document.fonts ? document.fonts.load(f).catch(() => {}) : 0));
  }
  function loadLogo() { return new Promise(res => { if (logoImg || typeof LOGO_SRC === "undefined") return res(); const i = new Image(); i.onload = () => { logoImg = i; res(); }; i.onerror = () => res(); i.src = LOGO_SRC; }); }
  function view() {
    const box = $("tplView"); if (!box) return;
    if (!canUse()) { box.innerHTML = `<div class="section-card"><p>هذه الصفحة متاحة للجنة شؤون الأسرة ولجنة العلاقات العامة والتواصل المجتمعي وأمين المجلس.</p></div>`; return; }
    const f = Object.assign({}, defaults(cur), vals);
    box.innerHTML = `<div class="section-card tp"><div class="section-title"><span>🎨 قوالب المناسبات بهوية الأسرة</span></div>
      <div class="tp-list">${T.map(t => `<button type="button" class="${t.id === cur.id ? "on" : ""}" onclick="tplPick('${t.id}')"><span>${t.ic}</span>${E(t.name)}</button>`).join("")}</div>
      <div class="tp-main"><div class="tp-form">
        ${cur.fields.map(([k, l, ty, d, opts]) => ty === "photo" ? `<div class="tp-ph"><b>${E(l)}</b>${PH[d] ? `<img src="${PH[d]}" alt=""><button type="button" class="btn-action btn-outline" onclick="tplPhotoDel('${d}')">إزالة</button>` : '<span class="tp-phn">لم تُرفع صورة — تظهر البطاقة بدونها</span>'}<label class="btn-action btn-outline tp-phup">📷 ${PH[d] ? "تغيير" : "رفع"} الصورة<input type="file" accept="image/*" onchange="tplPhoto('${d}', this)" hidden></label></div>` : `<label>${E(l)}${ty === "sel" ? `<select data-k="${k}" onchange="tplSet(this)">${opts.map(([v, t]) => `<option value="${v}" ${String(f[k]) === v ? "selected" : ""}>${t}</option>`).join("")}</select>` : ty === "area" ? `<textarea data-k="${k}" rows="3" oninput="tplSet(this)">${E(f[k])}</textarea>` : `<input data-k="${k}" ${ty === "num" ? 'type="number"' : ""} value="${E(f[k])}" oninput="tplSet(this)">`}</label>`).join("")}
        <label>الجهة المصدرة (تحت اسم الأسرة)<select onchange="tplIssuer(this.value)">${ISSUERS.map(x => `<option value="${E(x)}" ${(issuer == null ? cur.issuer : issuer) === x ? "selected" : ""}>${x || "— بدون —"}</option>`).join("")}</select></label>
        <label class="tp-chk"><input type="checkbox" ${showDate ? "checked" : ""} onchange="tplDate(this.checked)"> إظهار التاريخ الهجري والميلادي</label>
        <div class="tp-sizes">${Object.keys(SIZES).map(s => `<button type="button" class="${s === size ? "on" : ""}" onclick="tplSize('${s}')">${SIZES[s][2]}</button>`).join("")}</div>
        <div class="tp-acts"><button type="button" class="btn-action btn-gold" onclick="tplDownload()">⬇️ تنزيل الصورة</button><button type="button" class="btn-action btn-outline" onclick="tplShare()">📤 مشاركة</button><button type="button" class="btn-action btn-outline" onclick="tplCopy()">📋 نسخ النص للواتساب</button>${size === "a4" ? '<button type="button" class="btn-action btn-outline" onclick="tplPrint()">🖨️ طباعة</button>' : ""}</div>
        <div class="tp-msg" id="tplMsg"></div>
      </div><div class="tp-prev"><canvas id="tplCv"></canvas></div></div></div>`;
    paint();
  }
  let pTimer = null;
  function paint() { clearTimeout(pTimer); pTimer = setTimeout(async () => { await ensureFonts(); await loadLogo(); const cv = $("tplCv"); if (cv) draw(cv); }, 60); }
  window.tplPhoto = (k, inp) => {
    const f = inp.files && inp.files[0]; if (!f) return;
    const i = new Image(); i.onload = () => { const mx = 900, sc = Math.min(1, mx / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.round(i.width * sc); c.height = Math.round(i.height * sc); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); PH[k] = c.toDataURL("image/jpeg", 0.86); savePH(); view(); }; i.src = URL.createObjectURL(f);
  };
  window.tplPhotoDel = k => { delete PH[k]; delete phImg[k]; savePH(); view(); };
  window.tplPick = id => { cur = T.find(t => t.id === id) || T[0]; vals = {}; issuer = null; view(); };
  window.tplSet = el => { vals[el.dataset.k] = el.value; paint(); };
  window.tplIssuer = v => { issuer = v; paint(); };
  window.tplDate = v => { showDate = v; paint(); };
  window.tplSize = s => { size = s; view(); };
  const fname = () => `${cur.name.replace(/[\s()،…]+/g, "_")}_${SIZES[size][2].split(" ")[0]}.png`;
  const msg = t => { const m = $("tplMsg"); if (m) { m.textContent = t; setTimeout(() => { if (m.textContent === t) m.textContent = ""; }, 4000); } };
  window.tplDownload = () => { const cv = $("tplCv"); cv.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); msg("✅ تم تنزيل الصورة"); }, "image/png"); };
  window.tplShare = () => { const cv = $("tplCv"); cv.toBlob(b => { const file = new File([b], fname(), { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: plainText() }).catch(() => {}); else { tplDownload(); msg("المشاركة غير متاحة في هذا المتصفح — نُزّلت الصورة بدلاً منها"); } }, "image/png"); };
  window.tplCopy = () => { const t = plainText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => msg("✅ نُسخ النص")).catch(() => { prompt("انسخ النص:", t); }); };
  window.tplPrint = () => { const cv = $("tplCv"), w = window.open("", "_blank"); if (!w) return; w.document.write(`<!DOCTYPE html><html><head><title>${E(cur.name)}</title><style>@page{size:A4;margin:0}body{margin:0}img{width:100%;display:block}</style></head><body><img src="${cv.toDataURL("image/png")}" onload="setTimeout(()=>print(),300)"></body></html>`); w.document.close(); };

  function add() {
    const fv = $("financeView"); if (!fv || $("tplView")) return;
    fv.insertAdjacentHTML("beforebegin", '<div id="tplView" style="display:none;"></div>');
    const anchor = $("tabFamBtn") || $("tabHomeBtn");
    if (anchor) anchor.insertAdjacentHTML("afterend", '<button class="nav-tab" id="tabTplBtn" onclick="switchView(\'tpl\')" style="display:none;">🎨 القوالب</button>');
    const orig = window.switchView;
    window.switchView = function (v) { orig(v); const el = $("tplView"), b = $("tabTplBtn"); if (el) el.style.display = v === "tpl" ? "block" : "none"; if (b) b.classList.toggle("active", v === "tpl"); if (v === "tpl") view(); btnVis(); };
    setInterval(btnVis, 4000); setTimeout(btnVis, 1500);
    const st = document.createElement("style");
    st.textContent = `.tp-list{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}.tp-list button{display:flex;align-items:center;gap:6px;border:1.5px solid #D7E6CF;background:#F7FAF5;border-radius:12px;padding:7px 12px;font:inherit;font-weight:700;font-size:.85rem;cursor:pointer}.tp-list button.on{background:var(--primary);color:#F3E3B2;border-color:var(--primary)}
      .tp-main{display:grid;grid-template-columns:minmax(260px,380px) 1fr;gap:18px;align-items:start}.tp-form label{display:block;font-weight:700;font-size:.82rem;margin-bottom:10px}.tp-form input,.tp-form select,.tp-form textarea{width:100%;margin-top:4px;padding:8px 10px;border:1px solid #CFDCCB;border-radius:9px;font:inherit;font-size:.9rem}.tp-chk{display:flex!important;align-items:center;gap:6px}.tp-chk input{width:auto!important;margin:0!important}
      .tp-sizes{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.tp-sizes button{border:1px solid #CFDCCB;background:#fff;border-radius:99px;padding:5px 12px;font:inherit;font-size:.78rem;cursor:pointer}.tp-sizes button.on{background:#EAF3E4;border-color:var(--primary);font-weight:800}
      .tp-ph{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border:1px dashed #CFDCCB;border-radius:10px;padding:8px;margin-bottom:10px;font-size:.82rem}.tp-ph b{flex-basis:100%}.tp-ph img{width:56px;height:70px;object-fit:cover;object-position:top;border-radius:28px 28px 6px 6px;border:2px solid #C9A646}.tp-phn{color:var(--text-muted);font-size:.78rem}.tp-phup{cursor:pointer;padding:5px 12px!important;font-size:.8rem!important}
      .tp-acts{display:flex;flex-wrap:wrap;gap:6px}.tp-msg{font-size:.82rem;font-weight:700;color:var(--primary-dark);margin-top:8px;min-height:1em}
      .tp-prev{position:sticky;top:12px;text-align:center}.tp-prev canvas{max-width:100%;max-height:78vh;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18)}
      @media(max-width:760px){.tp-main{grid-template-columns:1fr}.tp-prev{position:static;order:-1}.tp-prev canvas{max-height:60vh}}`;
    document.head.appendChild(st);
  }
  window.tplPreviewForTest = (id, s, v) => { cur = T.find(t => t.id === id) || T[0]; size = s || "sq"; vals = v || {}; };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();

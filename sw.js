// Service worker for the family portal: keeps the page shell available and always prefers the newest version.
// Data is never cached — it is fetched from the server after the access code is entered.
const CACHE = "alshuaibi-shell-v60";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // always ask the network for a fresh copy (bypass the browser's HTTP cache) so updates appear immediately
  e.respondWith(fetch(req, { cache: "no-store" }).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
});

// ===== إشعارات الجوال =====
// يصل تنبيه فارغ من خدمة الإشعارات، فيجلب عامل الخدمة نصه من خادم البوابة (بعنوان الاشتراك السرّي) ثم يعرضه.
const PORTAL_API = "https://script.google.com/macros/s/AKfycbwQF1GHrbDWglWlBqo25duqT8FG8ESN4U5ACXuwPFfCQTL5OJEQvIpQwFnCGsQhoftU/exec";
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let list = [];
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        const res = await fetch(PORTAL_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "pushPull", endpoint: sub.endpoint }) });
        const out = await res.json(); list = (out && out.list) || [];
      }
    } catch (err) {}
    if (!list.length) list = [{ title: "بوابة أسرة الشعيبي", body: "لديك تحديث جديد في طلبات الصرف" }];
    for (const m of list.slice(-3)) {
      await self.registration.showNotification(m.title || "بوابة أسرة الشعيبي", { body: m.body || "", icon: "icon-192.png", badge: "icon-192.png", dir: "rtl", lang: "ar", tag: "req-" + (m.at || Date.now()), data: { url: "./" } });
    }
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => "focus" in c);
    return w ? w.focus() : self.clients.openWindow("./");
  }));
});

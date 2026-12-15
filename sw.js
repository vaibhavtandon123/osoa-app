// OSOA Desk offline helper (v2.11): keeps the app itself on the device so it opens without internet.
// Event data is kept by the app; changes made offline wait on the phone and are sent to the server later.
const APP = "osoa-app-2.15.1-r1";
const IMG = "osoa-img-1";
const SHELL = ["/", "/manifest.json", "/icons/round-192.png?v=2", "/icons/round-512.png?v=2", "/icons/logo-color.png?v=2", "/icons/logo-white.png?v=2",
  "/fonts/Inter-Light.woff", "/fonts/Inter-Regular.woff", "/fonts/Inter-Medium.woff", "/fonts/Inter-SemiBold.woff", "/fonts/Inter-Bold.woff", "/fonts/Inter-ExtraBold.woff"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(APP).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function trimImages() {
  const c = await caches.open(IMG), keys = await c.keys();
  if (keys.length > 400) for (const k of keys.slice(0, keys.length - 400)) await c.delete(k);
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.startsWith("/api") || u.pathname === "/sw.js" || u.pathname === "/version.json") return;
  if (r.mode === "navigate" || u.pathname === "/" || u.pathname === "/index.html") {
    // With internet: always the newest app (and keep it for later). No internet, or no answer in 4 seconds: the copy on this device.
    e.respondWith((async () => {
      const c = await caches.open(APP);
      const net = fetch("/", { cache: "no-store" }).then(res => { if (res.ok) c.put("/", res.clone()); return res; });
      try {
        const res = await Promise.race([net, new Promise(ok => setTimeout(() => ok(null), 4000))]);
        if (res && res.ok) return res;
      } catch (_) {}
      const hit = await c.match("/");
      if (hit) return hit;
      try { return await net; } catch (_) { return new Response("OSOA Desk needs the internet the first time it opens.", { status: 503, headers: { "Content-Type": "text/plain" } }); }
    })());
    return;
  }
  if (u.pathname === "/img") {
    // photos never change, so the copy on the device is used first
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r).catch(() => null);
      if (res && res.ok) { c.put(r, res.clone()); e.waitUntil(trimImages()); return res; }
      return res || new Response("", { status: 504 });
    }));
    return;
  }
  e.respondWith(caches.open(APP).then(async c => {
    const hit = await c.match(r); if (hit) return hit;
    const res = await fetch(r).catch(() => null);
    if (res && res.ok && res.type === "basic") c.put(r, res.clone());
    return res || new Response("", { status: 504 });
  }));
});
self.addEventListener("message", e => {
  if (e.data && e.data.type === "LOGOUT") {
    caches.delete(IMG).catch(() => {});
  }
});

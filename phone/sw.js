const revision="0ab9ea3708867fcb", files=["../logo.svg","../waves.jpg","../lake.jpg","../peaks.jpg","../phone/icon-192.png","../phone/icon-512.png","../phone/manifest.webmanifest","../phone-assets/1494790108377-be9c29b29330.jpg","../phone-assets/1500648767791-00dcc994a43e.jpg","../phone-assets/1506794778202-cad84cf45f1d.jpg","../phone-assets/1507003211169-0a1dd7228f2d.jpg","../phone-assets/1531123897727-8f129e1688ce.jpg","../phone-assets/1534528741775-53994a69daeb.jpg","../assets/roboto-latin-wght-normal-ccAYIvAh.woff2","../assets/phone-jhX8mn1R.css","../assets/phone-DXxvvKwZ.js","../assets/glyphs-DmHmJVBD.js","../phone/index.html"];
// The build supplies a revision and only the phone's local assets.
const scope = self.registration.scope;
const prefix = "metro-phone:" + scope + ":";
const cacheName = prefix + revision;
const urls = files.map((file) => new URL(file, scope).href);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(urls.map((url) => new Request(url, { cache: "reload" }))),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const key =
    request.mode === "navigate" && url.pathname === new URL(scope).pathname
      ? new URL("index.html", scope).href
      : url.href;
  if (urls.includes(key))
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match(key)) ?? fetch(request)),
    );
});

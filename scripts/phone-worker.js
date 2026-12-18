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

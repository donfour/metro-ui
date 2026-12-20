const revision="05efadf4a3b1e58e", files=["../logo.svg","../waves.jpg","../lake.jpg","../peaks.jpg","../phone/icon-192.png","../phone/icon-512.png","../phone/manifest.webmanifest","../phone-assets/1494790108377-be9c29b29330.jpg","../phone-assets/1500648767791-00dcc994a43e.jpg","../phone-assets/1506794778202-cad84cf45f1d.jpg","../phone-assets/1507003211169-0a1dd7228f2d.jpg","../phone-assets/1508214751196-bcfd4ca60f91.jpg","../phone-assets/1531123897727-8f129e1688ce.jpg","../phone-assets/1531427186611-ecfd6d936c79.jpg","../phone-assets/1534528741775-53994a69daeb.jpg","../phone-assets/sky-clear.webp","../phone-assets/sky-cloudy.webp","../phone-assets/sky-fog.webp","../phone-assets/sky-night.webp","../phone-assets/sky-partly-cloudy.webp","../phone-assets/sky-rain.webp","../phone-assets/sky-snow.webp","../phone-assets/sky-storm.webp","../assets/roboto-latin-wght-normal-ccAYIvAh.woff2","../assets/phone-CoM9uV-C.css","../assets/phone-BjCNC7g3.js","../assets/glyphs-DMc3z2sJ.js","../assets/announce-D_UlwePp.js","../assets/sheet-presentation-cxYGHRVj.js","../phone/index.html"];
// The build supplies a revision and only the phone's local assets.
const scope = self.registration.scope;
const prefix = "metro-phone:" + scope + ":";
const cacheName = prefix + revision;
const urls = files.map((file) => new URL(file, scope).href);
const assets = new URL("../assets/", scope).href;
const start = new URL(scope).pathname;
const index = new URL("index.html", scope);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(urls.map((url) => new Request(url, { cache: "reload" }))),
      )
      // Only take over once every asset for this revision is available.
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // A navigation may still reference the previous active or waiting build.
      const older = await previousCaches();
      await Promise.all(older.slice(2).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});
async function previousCaches() {
  const keys = await caches.keys();
  return keys.reverse().filter((k) => k.startsWith(prefix) && k !== cacheName);
}

// Only hashed bundles can be shared across revisions, never the HTML shell.
async function previousAsset(request) {
  for (const key of await previousCaches()) {
    const hit = await caches.match(request, { cacheName: key });
    if (hit) return hit;
  }
  return fetch(request);
}

// Revalidate the entry document on navigation. Open tabs keep their app state.
async function navigate(request) {
  try {
    const response = await fetch(request, {
      cache: "no-cache",
      signal: AbortSignal.timeout(3500),
    });
    if (response.ok) return response;
    return (await caches.match(index.href, { cacheName })) ?? response;
  } catch (error) {
    const saved = await caches.match(index.href, { cacheName });
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    request.mode === "navigate" &&
    (url.pathname === start || url.pathname === index.pathname)
  ) {
    event.respondWith(navigate(request));
  } else if (urls.includes(url.href)) {
    event.respondWith(
      caches
        .match(url.href, { cacheName })
        .then((hit) => hit ?? fetch(request)),
    );
  } else if (url.href.startsWith(assets)) {
    event.respondWith(previousAsset(request));
  }
});

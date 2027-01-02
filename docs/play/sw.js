/* Equastic service worker — cache the app shell, serve it offline.
 * Own files only: nothing here reaches the network except to refresh the cache.
 */
var CACHE = "equastic-v1.19.2";   /* must match VERSION: a stale name serves the old app forever */
var FILES = [
  "./",
  "index.html",
  "js/eq-core.js",
  "js/eq-audio.js",
  "js/eq-export.js",
  "js/eq-strings.js",
  "js/eq-presets.js",
  "js/eq-app.js",
  "vendor/audio-kit.js",
  "vendor/export-kit.js",
  "vendor/srs-kit.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
    })
  );
});

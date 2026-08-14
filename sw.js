/* Offline cache — the whole point of an app you'll use with no data roaming. */
var CACHE = "visiting-japan-v1";
var ASSETS = [
  "./",
  "index.html",
  "assets/style.css",
  "assets/app.js",
  "assets/icon.svg",
  "data/scenarios.js",
  "manifest.webmanifest"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

var DEV = ["localhost", "127.0.0.1"].indexOf(self.location.hostname) !== -1;

function fromNetwork(request) {
  return fetch(request).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(request, copy); });
    return res;
  });
}

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;

  // In production, cache-first: the content is static, and being fast with no
  // signal beats being fresh. On localhost, network-first instead, so edits show
  // up on reload — offline still falls back to the cache either way.
  e.respondWith(
    (DEV
      ? fromNetwork(e.request).catch(function () { return caches.match(e.request); })
      : caches.match(e.request).then(function (hit) { return hit || fromNetwork(e.request); })
    ).then(function (res) {
      return res || caches.match("index.html");
    }).catch(function () {
      return caches.match("index.html");
    })
  );
});

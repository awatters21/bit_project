const CACHE_NAME = "exploreni-mobile-v2";
const STATIC_ASSETS = [
  "/",
  "/homepage.html",
  "/results.html",
  "/map.html",
  "/savedpage.html",
  "/profilepage.html",
  "/landingpage.html",
  "/style.css",
  "/js/theme.js",
  "/js/search.js",
  "/js/results.js",
  "/js/map.js",
  "/js/place.js",
  "/js/profile.js",
  "/js/savedpage.js",
  "/js/saveListModal.js",
  "/manifest.json",
  "/img/ExploreNI_logo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  if (new URL(request.url).pathname.startsWith("/api/")) {
    event.respondWith(fetch(request));
    return;
  }

  event.respondWith(
    fetch(request).then((response) => {
      if (response.ok && new URL(request.url).origin === self.location.origin) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request))
  );
});

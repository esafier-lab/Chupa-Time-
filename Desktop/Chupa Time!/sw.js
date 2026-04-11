const CACHE_NAME = "chupa-time-v1";
const URLS_TO_CACHE = [
  "./",
  "./index.html",
  "./about.html",
  "./schedule.html",
  "./vendors.html",
  "./gallery.html",
  "./faq.html",
  "./contact.html",
  "./styles.css",
  "./script.js",
  "./logo.svg",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE)));
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});

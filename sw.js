// Service worker — cache la coquille de l'app pour un fonctionnement hors-ligne
// de base. Ne met jamais en cache les PDF (IndexedDB) ni les librairies externes
// (pdf.js) chargées à la demande.
const CACHE = "medos-shell-v4";
const SHELL = [
  "./", "./index.html", "./style.css", "./app.js", "./study.js", "./manifest.json",
  "./icon-192.png", "./icon-512.png", "./icon-192-maskable.png", "./icon-512-maskable.png",
  "./favicon-16.png", "./favicon-32.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // laisser passer pdf.js CDN sans mise en cache
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request).catch(() => cached)));
});

/* Calesthenic workout — service worker: installabile e utilizzabile senza rete.
   Prima la rete, la copia salvata solo se la rete manca (stessa scelta di Brain Time: con
   "prima la copia" basta dimenticare di cambiare la versione e si resta indietro per sempre).
   cache: "no-cache" perche' GitHub Pages manda max-age=600: senza, per dieci minuti dopo un
   deploy la "rete" rispondeva dalla cache HTTP del telefono e la app sembrava non aggiornarsi. */
var VERSIONE = "calesthenic-2026-12-10-0706";
var FILE = ["./", "./index.html", "./installa.html", "./manifest.webmanifest", "./thumbs.jpg", "./icona.svg", "./icone/icona-192.png", "./icone/icona-512.png", "./icone/icona-180.png"];
self.addEventListener("install", function(e){ e.waitUntil(caches.open(VERSIONE).then(function(c){ return c.addAll(FILE.map(function(f){ return new Request(f, {cache: "no-cache"}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== VERSIONE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  var u = new URL(e.request.url); if (u.origin !== location.origin) return;
  // una richiesta di navigazione non si puo' ricostruire con opzioni (il browser rifiuta): si rifa' dall'url
  var fresca = e.request.mode === "navigate" ? new Request(e.request.url, {cache: "no-cache"}) : new Request(e.request, {cache: "no-cache"});
  e.respondWith(fetch(fresca).then(function(r){ var copia = r.clone(); caches.open(VERSIONE).then(function(c){ c.put(e.request, copia); }); return r; })
    .catch(function(){ return caches.match(e.request).then(function(r){ return r || caches.match("./index.html"); }); }));
});

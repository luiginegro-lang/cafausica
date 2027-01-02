/* The Cafausica Brew Guide — service worker v20261212
   La pagina arriva sempre dalla rete quando c'è; la copia salvata serve solo offline.
   React, caratteri e icone restano salvati sul telefono.
   A ogni aggiornamento dell'app cambia VERSION: le copie vecchie vengono cancellate. */
var VERSION = "cafausica-v20270102i";
var TERRA = "cafausica-terra-6"; // le fotografie del mappamondo e dei luoghi: restano fra un aggiornamento e l'altro
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./react.production.min.js",
  "./react-dom.production.min.js",
  "./gesti.js",
  "./luoghi.html",
  "./luoghi-dati-6.js",
  "./atkinson-next.woff2",
  "./literata.woff2",
  "./literata-italic.woff2",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./privacy.html",
  "./icons/v60.png",
  "./icons/switch.png",
  "./icons/origami.png",
  "./icons/aeropress.png",
  "./icons/chemex.png",
  "./icons/frenchpress.png",
  "./icons/cuccumella.png",
  "./icons/moka.png",
  "./icons/ibrik.png",
  "./icons/jebena.png",
  "./icons/coldbrew.png",
  "./icons/afa.png",
  "./icons/gina.png",
  "./icons/rituali.png",
  "./icons/v60-dark.png",
  "./icons/switch-dark.png",
  "./icons/origami-dark.png",
  "./icons/aeropress-dark.png",
  "./icons/chemex-dark.png",
  "./icons/frenchpress-dark.png",
  "./icons/cuccumella-dark.png",
  "./icons/moka-dark.png",
  "./icons/ibrik-dark.png",
  "./icons/jebena-dark.png",
  "./icons/coldbrew-dark.png",
  "./icons/afa-dark.png",
  "./icons/gina-dark.png",
  "./icons/rituali-dark.png",
  "./suoni/legno1.m4a",
  "./suoni/legno2.m4a",
  "./suoni/legno3.m4a",
  "./suoni/colpo.m4a",
  "./suoni/avviso.m4a",
  "./suoni/gong.m4a",
  "./suoni/gonglungo.m4a",
  "./suoni/pioggia.m4a",
  "./suoni/tuono.m4a",
  "./suoni/campane.m4a",
  "./buio.js",
  "./schiobbo.js",
  "./schiobbo/logo.js",
  "./schiobbo/cavalca.js",
  "./schiobbo/sale.js",
  "./schiobbo/press.js",
  "./schiobbo/labbra.js",
  "./schiobbo/attesa.js",
  "./schiobbo/battito.js",
  "./schiobbo/versa.js",
  "./buio/acqua.js",
  "./buio/bevi.js",
  "./buio/caffe.js",
  "./buio/carbone.js",
  "./buio/coperchio.js",
  "./buio/corna0.js",
  "./buio/corna1.js",
  "./buio/corna2.js",
  "./buio/corridoio.js",
  "./buio/figura.js",
  "./buio/fondo.js",
  "./buio/fumatore.js",
  "./buio/fuoco.js",
  "./buio/gira.js",
  "./buio/macina.js",
  "./buio/anice.svg",
  "./buio/occhio.js",
  "./buio/onda.js",
  "./buio/peloso.js",
  "./buio/presenza.js",
  "./buio/sguardo.js",
  "./buio/sguardo2.js",
  "./buio/sguardo3.js",
  "./buio/sguardo4.js",
  "./buio/stella0.js",
  "./buio/stella1.js",
  "./buio/telo.js",
  "./buio/tenda.js",
  "./buio/versa.js",
  "./buio/zampe.js",
  "./metodi/v60.webp",
  "./metodi/contemplare.webp",
  "./metodi/switch.webp",
  "./metodi/origami.webp",
  "./metodi/aeropress.webp",
  "./metodi/chemex.webp",
  "./metodi/frenchpress.webp",
  "./metodi/cuccumella.webp",
  "./metodi/moka.webp",
  "./metodi/ibrik.webp",
  "./metodi/jebena.webp",
  "./metodi/coldbrew.webp",
  "./metodi/afa.webp",
  "./metodi/gina.webp",
  "./metodi/rituali.webp",
  "./afa-manifesto.pdf"
];

var ROOT = new URL("./", self.location).pathname; // es. /cafausica/

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // un file mancante non blocca l'installazione
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== TERRA; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
    .then(function () { return caches.open(TERRA); })
    .then(function (c) { c.delete("./luoghi-foto-4.js"); return Promise.all(["./terra-4.js", "./luoghi-foto-5.js"].map(function (u) { return c.match(u).then(function (hit) { return hit || c.add(u); }); })); })
    .catch(function () {})
  );
});

// una risposta rediretta non può servire una pagina: la si ricopia in una risposta semplice
function plain(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  return res.blob().then(function (body) {
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Spotify, YouTube, moduli, CDN: li gestisce il browser

  var isPage = req.mode === "navigate" || url.pathname.slice(-1) === "/" || url.pathname.slice(-5) === ".html";

  if (isPage) {
    event.respondWith(
      fetch(new Request(req.url, { cache: "no-cache", credentials: "same-origin" }))
        .then(plain)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            var isMain = url.pathname === ROOT || url.pathname === ROOT + "index.html";
            caches.open(VERSION).then(function (c) {
              // la pagina principale si apre sia da "./" sia da "./index.html": tengo aggiornate entrambe le copie
              if (isMain) return Promise.all([c.put(ROOT, copy.clone()), c.put(ROOT + "index.html", copy)]);
              return c.put(req.url, copy);
            });
          }
          return res;
        })
        .catch(function () {
          return caches.match(req, { ignoreSearch: true })
            .then(function (hit) { return hit || caches.match("./index.html"); })
            .then(function (hit) { return hit || caches.match("./"); });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});

// Toccando l'avviso di un passo si torna all'app aperta (o la si riapre).
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) { if ("focus" in list[i]) return list[i].focus(); }
      if (self.clients.openWindow) return self.clients.openWindow(ROOT);
    })
  );
});

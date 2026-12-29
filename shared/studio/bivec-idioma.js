/* Studio en el idioma del aparato. Manda lo que la persona eligió en el botón; si no eligió, el idioma de su celular o PC.
   Los buscadores ven siempre la página que pidieron. */
(function () {
  "use strict";
  var H = document.documentElement, aqui = (H.lang || "es").slice(0, 2), HAY = ["es", "pt", "en", "fr", "de"], K = "bivec:idioma", va;
  try { va = localStorage.getItem(K); } catch (e) {}
  if (HAY.indexOf(va) < 0) {
    var suyos = (navigator.languages || [navigator.language || ""]).map(function (x) { return String(x).slice(0, 2).toLowerCase(); });
    va = suyos.indexOf(aqui) >= 0 ? aqui : suyos.filter(function (x) { return HAY.indexOf(x) >= 0; })[0];
  }
  // Solo se cambia desde la versión en español, que es la de entrada. Quien abre /en/ o /fr/, o vuelve de ahí al español, lo eligió.
  var deOtro = /^\/(en|pt|fr|de)\//.test(document.referrer.indexOf(location.origin) === 0 ? document.referrer.slice(location.origin.length) : "");
  if (aqui === "es" && !deOtro && va && va !== aqui && !navigator.webdriver && !/bot|crawl|spider|google|bing|lighthouse|headless|preview|facebookexternal/i.test(navigator.userAgent)) {
    var l = document.querySelector('link[rel="alternate"][hreflang="' + va + '"], link[rel="alternate"][hreflang^="' + va + '-"]'), u = l && new URL(l.href).pathname;
    if (u && u !== location.pathname) { location.replace(u + location.search + location.hash); return; }
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".bvc-st-lang"), d = document.querySelector(".bvc-st-idioma[open]");
    if (a) { try { localStorage.setItem(K, a.getAttribute("hreflang")); } catch (x) {} }
    if (d && !d.contains(e.target)) d.open = false;
  });
  document.addEventListener("keydown", function (e) { var d = document.querySelector(".bvc-st-idioma[open]"); if (e.key === "Escape" && d) { d.open = false; d.querySelector("summary").focus(); } });
})();

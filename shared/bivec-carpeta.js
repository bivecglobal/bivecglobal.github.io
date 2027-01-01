/* Recuadro de la carpeta SUT en las páginas de Ecuador. Carga la ventana de pago solo al pulsar. */
(function () {
  "use strict";
  var DEST = "/app/?nueva=group&inst=mdt58&unlocked=1";
  function carga(ok, mal) {
    if (window.BivecPaywall) return ok();
    var s = document.createElement("script");
    s.src = "/shared/bivec-paywall.js?v=20270101v494";
    s.onload = function () { window.BivecPaywall ? ok() : mal(); };
    s.onerror = function () { s.remove(); mal(); };
    document.head.appendChild(s);
  }
  function abre(b) {
    var t = b.textContent, m = b.parentNode.querySelector("[role=status]");
    b.disabled = true; b.textContent = "Abriendo…"; if (m) m.textContent = "";
    function fin() { b.disabled = false; b.textContent = t; }
    carga(function () {
      fin();
      window.BivecPaywall.open({ trigger: "mdt58_b2b", preferredPlan: "study_pass", lockPlan: true, source: "planes_ec_" + (b.dataset.origen || "guia"), onUnlocked: function () { location.href = DEST; } });
    }, function () { fin(); if (m) m.textContent = "No se pudo abrir el pago. Revisa tu conexión e inténtalo otra vez."; });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-carpeta]");
    if (b) abre(b);
  });
  /* Al volver del pago hay que tener la ventana lista para confirmar la compra. */
  if (/[?&](paid=1|status=|checkout_status=|checkout_id=)/.test(location.search)) carga(function () {}, function () {});
})();

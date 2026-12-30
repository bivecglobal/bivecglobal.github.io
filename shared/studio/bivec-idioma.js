/* Selector de idioma en Studio: sin redirección automática por idioma del navegador ni del dispositivo.
   La URL solicitada siempre manda; el usuario cambia de idioma solo cuando lo elige en el menú. */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var d = document.querySelector(".bvc-st-idioma[open]");
    if (d && !d.contains(e.target)) d.open = false;
  });
  document.addEventListener("keydown", function (e) {
    var d = document.querySelector(".bvc-st-idioma[open]");
    if (e.key === "Escape" && d) {
      d.open = false;
      var s = d.querySelector("summary");
      if (s) s.focus();
    }
  });
})();

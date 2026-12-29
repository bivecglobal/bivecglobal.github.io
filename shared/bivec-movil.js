/* BIVEC en el celular: fichas en lugar de tablas anchas, navegación abajo y pie que se abre.
   Las tablas no cambian en el HTML: solo reciben clases y etiquetas; en PC se ven como siempre. */
(function () {
  "use strict";
  if (window.BivecMovil) return;
  var D = document, H = D.documentElement, L = (H.lang || "es").slice(0, 2), P = location.pathname, mq = matchMedia("(max-width:680px)");
  var X = { es: ["Inicio", "Tests", "Herramientas", "Buscar", "Cuenta", "Comparar con", "Ver las {n} filas", "Ver menos"], en: ["Home", "Studio", "Tools", "Search", "Account", "Compare with", "Show all {n} rows", "Show less"], pt: ["Início", "Studio", "Ferramentas", "Buscar", "Conta", "Comparar com", "Ver as {n} linhas", "Ver menos"], fr: ["Accueil", "Studio", "Outils", "Chercher", "Compte", "Comparer avec", "Voir les {n} lignes", "Voir moins"], de: ["Start", "Studio", "Tools", "Suche", "Konto", "Vergleichen mit", "Alle {n} Zeilen", "Weniger"] }[L] || null;
  if (!X) return;
  H.classList.add("bvm-js");
  var tool = /^\/(herramientas|studio|(en|de)\/(tools|studio)|fr\/(outils|studio)|pt\/(ferramentas|studio))\//.test(P), test = /^\/test-[^/]+\/(index\.html)?$/.test(P);
  var GUIA = ".guide-tbl,.ca-tbl,.cmp-tbl,.bf-cmp-tbl,.bvc-g-tbl";
  var txt = function (c) { return (c.innerText || c.textContent || "").replace(/\s+/g, " ").trim(); };

  function tabla(t) {
    if (t.__bvt || t.closest(".bvi,[data-tabla=fija]") || !t.offsetParent) return;
    if (test && t.closest("#view-report,#view-panel,#scrPanel,#fullReportWrap,.pp-wrap")) return;
    var F = []; Array.prototype.forEach.call(t.tBodies, function (b) { F = F.concat(Array.prototype.slice.call(b.rows)); });
    if (!F.length) return;
    var w = t.parentElement, cab = t.tHead && t.tHead.rows.length === 1 ? Array.prototype.slice.call(t.tHead.rows[0].cells) : null;
    if (!cab && F.length > 1 && F[0].cells.length > 1 && !F[0].querySelector("td") ) { cab = Array.prototype.slice.call(F[0].cells); F[0].hidden = true; F.shift(); }
    // Resultados de calculadoras, matrices y celdas combinadas: se mantienen como tabla, con la primera columna fija.
    var raro = t.querySelector("tbody [colspan]:not([colspan='1'])") || (cab && cab.some(function (c) { return c.colSpan > 1; }));
    if (!cab || raro || (tool && !t.matches(GUIA))) { t.__bvt = 1; if (cab || raro) { if (w && w !== D.body && /(auto|scroll)/.test(getComputedStyle(w).overflowX)) w.classList.add("bvt-fija"); } else { t.classList.add("bvt-ok"); w.classList.add("bvt-w"); } return; }
    t.__bvt = 1;
    var trozos = function (c) { var o = [], k = D.createTreeWalker(c, 4), x; while ((x = k.nextNode())) { x = x.nodeValue.replace(/\s+/g, " ").trim(); if (x) o.push(x); } return o; };
    var n = cab.length, E = cab.map(function (c) { var o = trozos(c); return t.matches(".cmp-tbl") ? o[0] || "" : o.join(" "); }), M = E.map(function () { return 0; });
    // celdas que abarcan varias filas: pasan a ser el título del grupo
    var grupo = t.querySelector("tbody [rowspan]:not([rowspan='1'])");
    F.forEach(function (r) { var d = n - r.cells.length; Array.prototype.forEach.call(r.cells, function (c, i) { if (c.rowSpan > 1) return; M[i + d] = Math.max(M[i + d], txt(c).length); }); });
    if (!grupo && n <= 3 && Math.max.apply(null, M) <= 16 && Math.max.apply(null, E.map(function (e) { return e.length; })) <= 18) { t.classList.add("bvt-ok"); w.classList.add("bvt-w"); return; }
    var num = !grupo && M[0] <= 3 && n > 2 ? 0 : -1, tit = num === 0 ? 1 : 0, bi = -1;
    E.forEach(function (e, i) { if (i !== tit && /BIVEC(?!-\d|\.\.)/i.test(e)) bi = i; });
    var cmp = bi > 0 && n >= 3 && Math.max.apply(null, M.slice(1)) > 16 && M[bi] > 16 && !grupo && !t.matches(".cmp-tbl");
    var planes = t.matches(".cmp-tbl") && n === 4;
    var cortas = E.map(function (_, i) { return i !== tit && i !== num && M[i] <= 20; }), nc = cortas.filter(Boolean).length, tres = nc >= 3 && nc !== 4 && Math.max.apply(null, M.map(function (m, i) { return cortas[i] ? m : 0; })) <= 11;
    t.classList.add("bvt"); w.classList.add("bvt-w"); w.removeAttribute("tabindex");
    t.setAttribute("role", "table");
    F.forEach(function (r) {
      r.setAttribute("role", "row"); var d = n - r.cells.length;
      Array.prototype.forEach.call(r.cells, function (c, k) {
        var i = k + d; c.setAttribute("role", "cell");
        if (c.rowSpan > 1) return c.classList.add("bvt-g");
        if (grupo && i === tit) return;
        if (grupo && M[i] <= 3) { c.classList.add("bvt-n"); return; }
        if (grupo && n === 3) return;
        if (i === tit) return c.classList.add("bvt-t");
        if (i === num) { c.classList.add("bvt-n"); return; }
        if (E[i]) c.setAttribute("data-l", E[i]);
        if (planes) c.classList.add("bvt-p"); else if (cmp) c.classList.add(i === bi ? "bvt-b" : "bvt-o");
        else if (cortas[i]) { c.classList.add(nc === 1 ? "bvt-1" : tres ? "bvt-m3" : "bvt-m2"); var bg = getComputedStyle(c).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(bg)) c.classList.add("bvt-c"); }
      });
    });
    if (cmp) {
      t.classList.add("bvt-cmp"); var ot = E.map(function (_, i) { return i; }).filter(function (i) { return i !== tit && i !== bi && i !== num; });
      var pon = function (i) { F.forEach(function (r) { ot.forEach(function (o) { r.cells[o] && r.cells[o].classList.toggle("bvt-off", o !== i); }); }); if (barra) Array.prototype.forEach.call(barra.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.i === i)); }); };
      var barra = null;
      if (ot.length > 1) {
        barra = D.createElement("div"); barra.className = "bvt-elige no-print"; barra.setAttribute("role", "group"); barra.setAttribute("aria-label", X[5]);
        var s = D.createElement("span"); s.textContent = X[5]; barra.appendChild(s);
        ot.forEach(function (i) { var b = D.createElement("button"); b.type = "button"; b.dataset.i = i; b.textContent = E[i].replace(/\s*\(.*$/, ""); b.onclick = function () { pon(i); }; barra.appendChild(b); });
        w.parentNode.insertBefore(barra, w);
      }
      pon(ot[0]);
    }
    if (F.length > 8 && !t.querySelector("input,select")) {
      var m = D.createElement("button"), ab = false; m.type = "button"; m.className = "bvt-mas no-print"; m.setAttribute("aria-expanded", "false");
      var po = function () { F.forEach(function (r, i) { r.classList.toggle("bvt-x", !ab && i > 4); }); m.textContent = ab ? X[7] : X[6].replace("{n}", F.length); m.setAttribute("aria-expanded", String(ab)); };
      m.onclick = function () { ab = !ab; po(); if (!ab) w.scrollIntoView({ block: "start" }); }; po(); w.parentNode.insertBefore(m, w.nextSibling);
    }
  }
  function tablas() { if (mq.matches) Array.prototype.forEach.call(D.querySelectorAll("main table"), function (t) { try { tabla(t); } catch (e) {} }); }

  function icono(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  function barra() {
    if (!D.querySelector("header.bvc-hdr") || D.body.getAttribute("data-bvc-no-top") === "1" || D.querySelector(".mob-nav,.bvm-tabs") || test) return;
    var b = L === "es" ? "/" : "/" + L + "/", R = { es: ["/", "/evaluacion/", "/herramientas/"], en: ["/en/", "/en/studio/", "/en/tools/"], pt: ["/pt/studio/", "/pt/studio/", "/pt/ferramentas/"], fr: ["/fr/studio/", "/fr/studio/", "/fr/outils/"], de: ["/de/studio/", "/de/studio/", "/de/tools/"] }[L];
    var I = [icono('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'), L === "es" ? icono('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>') : icono('<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>'), icono('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'), icono('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.300-4.300"/>'), icono('<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>')];
    var en = function (r) { return P.indexOf(r) === 0; }, cual = L === "es" ? (P === "/" ? 0 : en("/herramientas/") || en("/studio/") || en("/tesis/") ? 2 : /^\/(evaluacion|big-five|phq-|gad-7|burnout|orientacion|escala-|nom-035|riesgo-|test-)/.test(P) ? 1 : -1) : (en(R[1]) ? 1 : en(R[2]) ? 2 : P === R[0] ? 0 : -1);
    var nav = D.createElement("nav"); nav.className = "bvm-tabs no-print"; nav.setAttribute("aria-label", L === "es" ? "Navegación principal del celular" : X[0]);
    var it = function (i, h) { return '<a href="' + h + '"' + (i === cual ? ' aria-current="page"' : "") + (i === 4 ? ' rel="nofollow"' : "") + ">" + I[i] + "<span>" + X[i] + "</span></a>"; };
    // en los idiomas sin portada propia no se repite el mismo destino dos veces
    nav.innerHTML = (R[0] === R[1] ? "" : it(0, R[0])) + it(1, R[1]) + it(2, R[2]) + (D.getElementById("bvcCmdkTrigger") ? '<button type="button" data-busca>' + I[3] + "<span>" + X[3] + "</span></button>" : "") + it(4, "/app/");
    D.body.appendChild(nav); H.classList.add("bvm-con");
    var s = nav.querySelector("[data-busca]"); if (s) s.onclick = function () { D.getElementById("bvcCmdkTrigger").click(); };
    var y0 = scrollY, ac = 0, tick = 0;
    addEventListener("scroll", function () {
      if (tick) return; tick = 1; requestAnimationFrame(function () {
        tick = 0; var y = Math.max(0, scrollY), d = y - y0; y0 = y;
        if (D.body.style.overflow === "hidden") return;
        ac = d > 0 ? Math.max(0, ac) + d : Math.min(0, ac) + d;
        if (y < 90 || y + innerHeight > H.scrollHeight - 60) { H.classList.remove("bvm-baja"); ac = 0; } else if (ac > 24) H.classList.add("bvm-baja"); else if (ac < -24) H.classList.remove("bvm-baja");
      });
    }, { passive: true });
    // con el teclado abierto la barra estorba
    D.addEventListener("focusin", function (e) { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/checkbox|radio|range|button|submit|file/.test(e.target.type)) H.classList.add("bvm-teclado"); else if (nav.contains(e.target) || (e.target.closest && e.target.closest("header"))) H.classList.remove("bvm-baja"); });
    D.addEventListener("focusout", function () { H.classList.remove("bvm-teclado"); });
  }
  function pie() {
    Array.prototype.forEach.call(D.querySelectorAll(".bvc-ftr-col"), function (c) {
      var h = c.querySelector(".bvc-ftr-h"); if (!h) return; h.setAttribute("role", "button"); h.tabIndex = 0; h.setAttribute("aria-expanded", "false");
      var f = function () { if (!mq.matches) return; h.setAttribute("aria-expanded", String(c.classList.toggle("abre"))); };
      h.addEventListener("click", f); h.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
    });
  }
  function ya() {
    tablas(); barra(); pie();
    if (mq.addEventListener) mq.addEventListener("change", tablas);
    var T = 0, m = D.querySelector("main"); if (m && window.MutationObserver) new MutationObserver(function () { clearTimeout(T); T = setTimeout(tablas, 180); }).observe(m, { childList: true, subtree: true });
    D.addEventListener("toggle", function () { setTimeout(tablas, 30); }, true); D.addEventListener("click", function () { setTimeout(tablas, 260); }, true);
  }
  window.BivecMovil = { tablas: tablas };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", ya); else ya();
})();

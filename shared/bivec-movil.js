/* BIVEC en el celular: fichas en lugar de tablas anchas, navegación abajo y pie que se abre.
   Las tablas no cambian en el HTML: solo reciben clases y etiquetas; en PC se ven como siempre. */
(function () {
  "use strict";
  if (window.BivecMovil) return;
  var D = document, H = D.documentElement, P = location.pathname, mq = matchMedia("(max-width:680px)");
  var L = (window.BivecI18n && window.BivecI18n.getLang)
    ? window.BivecI18n.getLang(P, H.lang)
    : ((P.match(/^\/(en|pt|fr|de)(?:\/|$)/) || [])[1] || (H.lang || "es").slice(0, 2).toLowerCase());
  var X = { es: ["Tests", "Studio", "Calc.", "Buscar", "Menú", "Comparar con", "Ver las {n} filas", "Ver menos", "Mi panel", "Navegación principal del celular"], en: ["Tests", "Studio", "Calc.", "Search", "Menu", "Compare with", "Show all {n} rows", "Show less", "Account", "Mobile main navigation"], pt: ["Testes", "Studio", "Calc.", "Buscar", "Menu", "Comparar com", "Ver as {n} linhas", "Ver menos", "Conta", "Navegação principal do celular"], fr: ["Tests", "Studio", "Calc.", "Chercher", "Menu", "Comparer avec", "Voir les {n} lignes", "Voir moins", "Compte", "Navigation principale mobile"], de: ["Studio", "", "", "Suche", "Menü", "Vergleichen mit", "Alle {n} Zeilen", "Weniger", "Konto", "Mobile Hauptnavigation"] }[L] || null;
  if (!X) { H.classList.remove("bvm-pre"); return; }
  H.classList.add("bvm-js");
  var tool = /^\/(herramientas|studio|(en|de)\/(tools|studio)|fr\/(outils|studio)|pt\/(ferramentas|studio))\//.test(P), test = /^\/test-(?!dass-21|gds-15|pcl-5|big-five-rapido)[^/]+\/(index\.html)?$/.test(P);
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
      var vs = D.createElement("div"); vs.className = "bvt-vs no-print"; vs.setAttribute("aria-hidden", "true"); vs.innerHTML = "<span></span><span></span>"; w.parentNode.insertBefore(vs, w);
      var corto = function (x) { return x.replace(/\s*\(.*$/, ""); };
      var pon = function (i) { vs.firstChild.textContent = corto(E[bi]); vs.lastChild.textContent = corto(E[i]); F.forEach(function (r) { ot.forEach(function (o) { r.cells[o] && r.cells[o].classList.toggle("bvt-off", o !== i); }); }); if (barra) Array.prototype.forEach.call(barra.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.i === i)); }); };
      var barra = null;
      if (ot.length > 1) {
        barra = D.createElement("div"); barra.className = "bvt-elige no-print"; barra.setAttribute("role", "group"); barra.setAttribute("aria-label", X[5]);
        var s = D.createElement("span"); s.textContent = X[5]; barra.appendChild(s);
        ot.forEach(function (i) { var b = D.createElement("button"); b.type = "button"; b.dataset.i = i; b.textContent = E[i].replace(/\s*\(.*$/, ""); b.onclick = function () { pon(i); }; barra.appendChild(b); });
        w.parentNode.insertBefore(barra, vs);
      }
      pon(ot[0]);
    }
    var hs = F.map(function (r) { return r.offsetHeight; }), alta = hs.reduce(function (a, b) { return a + b; }, 0) / F.length, pareja = Math.max.apply(null, hs) < Math.min.apply(null, hs) * 1.7;
    // Filas largas: se leen como una lista que se abre. Nada queda fuera de la pantalla.
    if (!cmp && !planes && !grupo && !t.querySelector(USA) && F.length > 2 && alta > 165) {
      t.classList.add("bvt-abre");
      F.forEach(function (r, i) {
        var c = r.querySelector(".bvt-t"); if (!c) return;
        var nom = txt(c), p = Array.prototype.filter.call(r.cells, function (x) { return x !== c && !x.classList.contains("bvt-n") && txt(x); })[0];
        if (p) { var s = D.createElement("span"); s.className = "bvt-pre no-print"; s.setAttribute("aria-hidden", "true"); s.textContent = txt(p); c.appendChild(s); }
        var b = D.createElement("button"); b.type = "button"; b.className = "bvt-ab no-print"; b.setAttribute("aria-label", nom); c.appendChild(b);
        var pon = function (v) { r.classList.toggle("bvt-on", v); b.setAttribute("aria-expanded", String(v)); }; pon(!i);
        b.onclick = function () { pon(!r.classList.contains("bvt-on")); };
      });
      if (F.length <= 12) return;
    }
    if (F.length > 8 && !t.querySelector("input,select")) {
      var m = D.createElement("button"), ab = false; m.type = "button"; m.className = "bvt-mas no-print"; m.setAttribute("aria-expanded", "false");
      var po = function () { F.forEach(function (r, i) { r.classList.toggle("bvt-x", !ab && i > 4); }); m.textContent = ab ? X[7] : X[6].replace("{n}", F.length); m.setAttribute("aria-expanded", String(ab)); };
      m.onclick = function () { ab = !ab; po(); if (!ab) w.scrollIntoView({ block: "start" }); }; po(); w.parentNode.insertBefore(m, w.nextSibling);
    }
  }
  // Tablas de resultados: primero se intenta que quepan enteras; si no, la primera columna queda fija y el borde avisa que hay más.
  function ajusta(w) {
    var t = w.querySelector("table"); if (!t || !w.clientWidth) return;
    Array.prototype.slice.call(t.querySelectorAll("tbody td,tbody th"), 0, 600).forEach(function (c) { if (c.children.length < 2 && txt(c).length <= 9) c.classList.add("bvt-nw"); });
    w.classList.remove("bvt-ap", "bvt-ap3", "bvt-sig");
    if (w.scrollWidth > w.clientWidth + 1) { w.classList.add("bvt-ap"); if (w.scrollWidth > w.clientWidth + 1 && w.scrollWidth - w.clientWidth < 64) { w.classList.add("bvt-ap3"); if (w.scrollWidth > w.clientWidth + 1) w.classList.remove("bvt-ap3"); } if (w.scrollWidth > w.clientWidth + 1) w.classList.add("bvt-sig"); }
    var h = w.nextElementSibling; h = h && h.classList.contains("bvt-desl") ? h : null;
    if (!w.classList.contains("bvt-sig")) { if (h) h.remove(); return; }
    if (!h) { h = D.createElement("p"); h.className = "bvt-desl no-print"; h.innerHTML = '<span></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; h.firstChild.textContent = { es: "Desliza la tabla para ver más", en: "Swipe the table to see more", pt: "Deslize a tabela para ver mais", fr: "Faites glisser le tableau" }[L] || ""; w.parentNode.insertBefore(h, w.nextSibling); }
    if (!w.__ds) { w.__ds = 1; w.addEventListener("scroll", function () { w.classList.toggle("bvt-fin", w.scrollLeft + w.clientWidth >= w.scrollWidth - 4); }, { passive: true }); }
  }
  function tablas() { if (!mq.matches) return; var N = Array.prototype.filter.call(D.querySelectorAll("main table"), function (t) { return !t.__bvt && t.offsetParent && !t.classList.contains("ca-inspector-tbl"); }); if (N.length) enClaro(function () { N.forEach(function (t) { try { tabla(t); } catch (e) {} }); }); Array.prototype.forEach.call(D.querySelectorAll("main .bvt-fija"), function (w) { var t = w.querySelector("table"); if (t && w.__aj !== t && t.offsetParent) { w.__aj = t; ajusta(w); } }); }

  // Cajas: en el celular se quitan marcos repetidos. Varias fichas iguales pasan a lista o a riel deslizable.
  var NO = ".st-hub-card,.bvc-st-panel,[class*='bvc-st-'],[class*='st-net'],[class*='ml-'],.bvi,[role=dialog],.bvc-infobox,.std-bar,.specimen-card,.hero-stage,.live-card,a.tool-card,.ini-nec,.ini-tests,.tiers-grid,.tier-card,[role=tablist],[role=radiogroup],[data-caja=fija]";
  function esCaja(e) {
    var s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width < 230 || r.height < 40 || s.position === "fixed" || s.position === "absolute") return 0;
    if (parseFloat(s.borderTopLeftRadius) < 6 && parseFloat(s.borderTopRightRadius) < 6) return 0;
    var bg = s.backgroundColor, tr = /, 0\)$/.test(bg) || bg === "transparent", b = parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0;
    return b || !tr || s.boxShadow !== "none" || s.backgroundImage !== "none" ? 1 : 0;
  }
  // recuadros pequeños en cuadrícula: solo un fondo suave
  function mini(e) { var r = e.getBoundingClientRect(), s; if (r.width < 110 || r.width >= 230 || r.height < 56) return; s = getComputedStyle(e); if (parseFloat(s.borderTopLeftRadius) > 5 && parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0 && luz(e) > .9 && gris(e) && !/^(A|LABEL)$/.test(e.tagName) && s.cursor !== "pointer") { e.__bvp = 1; e.classList.add("bvp-mini"); } }
  // las medidas de color se toman siempre con los colores claros; en oscuro el resultado debe ser el mismo
  function enClaro(f) {
    var t = H.getAttribute("data-theme"); if (t !== "dark") return f();
    var S = Array.prototype.filter.call(H.children, function (x) { return x.nodeName === "STYLE" && !x.disabled; }); // hojas de bivec-theme.js
    H.classList.add("bvm-mide"); H.removeAttribute("data-theme"); S.forEach(function (x) { x.disabled = true; });
    try { f(); } finally { S.forEach(function (x) { x.disabled = false; }); H.setAttribute("data-theme", t); void H.offsetHeight; H.classList.remove("bvm-mide"); }
  }
  function luz(e) { var s = getComputedStyle(e), m = s.backgroundColor.match(/[\d.]+/g); if (s.backgroundImage !== "none" && !/rgba?\(2[3-5]\d/.test(s.backgroundImage)) return 0; var a = !m ? 0 : m.length > 3 ? +m[3] : 1, v = m ? (+m[0] * .3 + +m[1] * .59 + +m[2] * .11) / 255 : 1;
    // un blanco casi transparente sobre un panel azul es oscuro: cuenta también lo que hay detrás
    return a > .95 ? v : v * a + (e.parentElement && e.parentElement !== D.body ? luz(e.parentElement) : 1) * (1 - a); }
  function gris(e) { var m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return !m || (m.length > 3 && +m[3] < .05) || Math.max(m[0], m[1], m[2]) - Math.min(m[0], m[1], m[2]) < 9; }
  var sinCajas = test || (D.body && D.body.getAttribute("data-bvc-workbench") === "1") || /^\/(voluntariado|segunda-mirada|auditoria-ia|claridad|permanencia|lineas-ayuda|embed)\//.test(H.getAttribute("data-es") || P);
  function puntos(riel, n) {
    var d = D.createElement("div"); d.className = "bvp-pos no-print"; d.setAttribute("aria-hidden", "true"); for (var i = 0; i < n; i++) d.appendChild(D.createElement("i")); d.firstChild.className = "on";
    riel.addEventListener("scroll", function () { var max = riel.scrollWidth - riel.clientWidth, k = max > 0 ? Math.round(riel.scrollLeft / max * (n - 1)) : 0; Array.prototype.forEach.call(d.children, function (x, i) { x.className = i === k ? "on" : ""; }); }, { passive: true });
    return d;
  }
  // lo que se responde o se toca nunca va en fichas que se deslizan: quedarían preguntas escondidas
  var USA = "input:not([type=hidden]),select,textarea,button,[role=radio],[role=button],[contenteditable]";
  function cajas() {
    var m = D.querySelector("main"); if (!m || sinCajas || !mq.matches) return;
    // si la página volvió a escribir el contenido de un riel, se deshace: sin sus fichas las columnas se encogen
    Array.prototype.forEach.call(m.querySelectorAll(".bvp-riel"), function (p) {
      if (Array.prototype.every.call(p.children, function (x) { return x.classList.contains("bvp-pin"); }) && !p.querySelector(USA)) return;
      p.classList.remove("bvp-riel"); p.removeAttribute("tabindex"); if (p.nextElementSibling && p.nextElementSibling.classList.contains("bvp-pos")) p.nextElementSibling.remove();
      Array.prototype.forEach.call(p.children, function (x) { x.classList.remove("bvp-pin"); x.__bvp = 0; });
    });
    var T = [], M = [];
    Array.prototype.forEach.call(m.querySelectorAll("div,section,article,aside,a,ul,ol,dl,li,details,figure,blockquote"), function (e) {
      if (e.__bvp || !e.offsetParent || e.closest(NO) || e.closest("table,pre,svg,button,form") || /(^|\s)(btn|ini-b|bvt-|bvp-pos|kbd)/.test(e.className)) return;
      if (esCaja(e)) T.push(e); else if (!e.__min) { e.__min = 1; M.push(e); }
    });
    if (!T.length && !M.length) return;
    enClaro(function () {
    M.forEach(mini);
    var H0 = new Map(); T.forEach(function (e) { H0.set(e, [e.offsetHeight, luz(e), gris(e), !!e.querySelector("input,select,textarea,canvas,[contenteditable],[role=radio]")]); });
    T.forEach(function (e) {
      if (e.__bvp) return; var h = H0.get(e), p = e.parentElement, dentro = 0, q = p;
      while (q && q !== m) { if (H0.has(q) || /(^|\s)bvp-(plana|nota|in|pin)(\s|$)/.test(q.className)) { dentro = 1; break; } q = q.parentElement; }
      var c0 = String(e.className).split(/\s+/)[0], her = Array.prototype.filter.call(p.children, function (x) { return x.tagName === e.tagName && String(x.className).split(/\s+/)[0] === c0 && H0.has(x); });
      if (h[1] < .45) { e.__bvp = 1; if (dentro) return; return; }
      if (e.tagName === "DETAILS") { e.__bvp = 1; e.classList.add(her.length > 1 ? "bvp-fila" : "bvp-plana"); return; }
      if (h[3]) { e.__bvp = 1; if (dentro && !gris(e)) return; e.classList.add(dentro ? "bvp-in" : "bvp-plana"); return; }
      var solo = her.length === p.children.length && her.length > 1, alto = Math.max.apply(null, her.map(function (x) { return H0.get(x)[0]; })), bajo = Math.min.apply(null, her.map(function (x) { return H0.get(x)[0]; }));
      if (solo && her.length > 2 && alto > 165 && alto < bajo * 1.45 && !dentro && p !== m && !p.querySelector(USA)) {
        p.classList.add("bvp-riel"); p.tabIndex = 0; her.forEach(function (x) { x.__bvp = 1; x.classList.add("bvp-pin"); H0.set(x, H0.get(x)); }); p.parentNode.insertBefore(puntos(p, her.length), p.nextSibling); return;
      }
      if (solo && (e.tagName === "A" || alto <= 165) && !dentro) { p.classList.add("bvp-lista"); her.forEach(function (x) { x.__bvp = 1; x.classList.add("bvp-fila"); }); return; }
      e.__bvp = 1;
      if (dentro) e.classList.add("bvp-in");
      else if (e.tagName === "FIGURE" || (h[1] > .985 && h[2])) e.classList.add("bvp-plana");
      else { e.classList.add("bvp-nota"); if (h[2]) e.classList.add("bvp-gris"); }
    });
    });
  }
  // Portada de cada página: botones a lo ancho y enlaces sueltos como fichas que se deslizan.
  function portada() {
    var m = D.querySelector("main"), h1 = m && m.querySelector("h1"); if (!h1 || sinCajas || !mq.matches) return; var y = h1.getBoundingClientRect().top;
    Array.prototype.forEach.call(m.querySelectorAll("div,p"), function (e) {
      if (e.__cta || !e.offsetParent || e.closest(NO)) return; var r = e.getBoundingClientRect().top - y; if (r < 0 || r > 620) return;
      var c = e.children, n = c.length, A = e.querySelectorAll("a"), bot = n && n < 4 && Array.prototype.every.call(c, function (x) { return /^(A|BUTTON)$/.test(x.tagName) && /(^|\s)(btn|ini-b)/.test(x.className); });
      if (bot) { e.__cta = 1; e.classList.add("bvp-cta"); return; }
      if (A.length > 1 && A.length === n && !/btn|ini-b/.test(A[0].className)) { var l = 0, mx = 0; Array.prototype.forEach.call(A, function (a) { l += txt(a).length; mx = Math.max(mx, txt(a).length); }); if (l > txt(e).length * .72 && mx < 38) { e.__cta = 1; e.classList.add("bvp-chips"); } }
    });
  }
  function margen() { var m = D.querySelector("main"); if (m && parseFloat(getComputedStyle(m).paddingLeft) > 6 && !m.querySelector(":scope>section>.wrap,:scope>.wrap")) m.classList.add("bvp-mg"); }

  function icono(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  function barra() {
    if (!D.querySelector("header.bvc-hdr") || D.body.getAttribute("data-bvc-no-top") === "1" || D.querySelector(".mob-nav") || test) return;
    // v365 Opción 1 Híbrida + barra pre-pintada sin CLS: ES = Tests | Studio | Calc. | Buscar | Menú (cambia a Mi panel si hay sesión).
    var nav0 = D.querySelector(".bvm-tabs");
    var i18nDock = window.BivecI18n && window.BivecI18n.DOCK && window.BivecI18n.DOCK[L];
    var fallbackR = L === "es" ? ["/evaluacion/", "/studio/", "/herramientas/"] : (i18nDock ? i18nDock.map(function (it0) { return window.BivecI18n.route(it0.route, L); }).filter(Boolean) : ({ en: ["/en/tests/", "/en/studio/", "/en/tools/"], pt: ["/pt/avaliacao/", "/pt/studio/", "/pt/ferramentas/"], fr: ["/fr/tests/", "/fr/studio/", "/fr/outils/"] }[L] || []));
    var domR = Array.prototype.map.call(nav0 ? nav0.querySelectorAll("a[href]:not([data-cuenta])") : [], function (a) { return a.getAttribute("href"); });
    var R = L === "es" ? ["/evaluacion/", "/studio/", "/herramientas/"] : (domR.length ? domR : fallbackR);
    var acctHref = (window.BivecI18n && window.BivecI18n.accountUrl) ? window.BivecI18n.accountUrl(L) : ({ en: "/en/account/", pt: "/pt/conta/", fr: "/fr/compte/" }[L] || "/app/");
    var icoTests = icono('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>');
    var icoStudio = icono('<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>');
    var icoCalc = icono('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>');
    var icoData = icono('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>');
    var icoBusc = icono('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>');
    var icoMenu = icono('<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>');
    var icoAcct = icono('<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>');
    var I = [icoTests, icoStudio, icoCalc];
    var en = function (r) { return P.indexOf(r) === 0; };
    var stMod = /^\/(?:herramientas\/(?:tabla-1-clinica|bioplot-graficas-cientificas|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-web-reinert|machine-learning-redes-neuronales|psicometria-redes)|pt\/ferramentas\/(?:tabela-1-clinica|bioplot-graficos-cientificos|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-online-reinert|machine-learning-redes-neurais|psicometria-redes)|en\/tools\/(?:table-1-generator|bioplot-scientific-graphs|roc-curve-delong|kaplan-meier-survival|bland-altman-plot|iramuteq-reinert-web|machine-learning-neural-network-builder|psychometric-network-analysis)|fr\/outils\/(?:generateur-tableau-1|bioplot-graphiques-scientifiques|courbe-roc-delong|courbe-kaplan-meier|graphique-bland-altman|iramuteq-en-ligne-reinert|machine-learning-reseaux-neurones|psychometrie-reseaux))(\/|$)/;
    var cual = -1;
    if (L === "es") {
      if (en("/studio/") || stMod.test(P)) cual = 1;
      else if ((en("/herramientas/") && !stMod.test(P)) || en("/tesis/")) cual = 2;
      else if (/^\/(evaluacion|big-five|phq-|gad-7|burnout|orientacion|escala-|nom-035|riesgo-|test-)/.test(P)) cual = 0;
    } else {
      var E = H.getAttribute("data-es") || "", busca = function (x) { for (var i = 0; i < R.length; i++) if (x.test(R[i])) return i; return -1; };
      if (stMod.test(P) || /\/studio\/$/.test(P)) cual = busca(/\/studio\/$/);
      else if (/^\/(evaluacion|big-five|phq-|gad-7|burnout|orientacion|escala-|test-)/.test(E) || /^\/(pt\/(avaliacao|big-five|phq-gad|burnout|escala-|orientacao)|en\/(tests|big-five|phq-9|holland|burnout|rosenberg)|fr\/(tests|test-|echelle))/.test(P)) cual = busca(/\/(tests|avaliacao)\/$/);
      else if (/^\/(en\/tools|pt\/ferramentas|fr\/outils)\//.test(P) || /survey-data-cleaner|limpeza-dados|nettoyer-enquete-excel/.test(P)) cual = busca(/\/(tools|ferramentas|outils)\/$/);
      if (nav0) Array.prototype.forEach.call(nav0.querySelectorAll("a[href]:not([data-cuenta])"), function (a, i) { if (i === cual) a.setAttribute("aria-current", "page"); });
    }
    var nav = D.querySelector(".bvm-tabs"), ya = !!nav;
    nav = nav || D.createElement("nav"); nav.className = "bvm-tabs no-print"; nav.setAttribute("aria-label", X[9]);
    var it = function (i, h) { return '<a href="' + h + '"' + (i === cual ? ' aria-current="page"' : "") + ">" + I[i] + "<span>" + X[i] + "</span></a>"; };
    if (!ya || !nav.querySelector("[data-slot5]")) {
      var linksHtml = R.map(function (h, i) { return it(i, h); }).join("");
      var searchHtml = D.getElementById("bvcCmdkTrigger") ? '<button type="button" data-busca>' + icoBusc + "<span>" + X[3] + "</span></button>" : "";
      nav.innerHTML = linksHtml + searchHtml + '<span data-slot5 style="display:contents"></span>';
    }
    function syncSlot5() {
      var slot = nav.querySelector("[data-slot5]"); if (!slot) return;
      var signed = false; try { signed = !!localStorage.getItem("bivec:session"); } catch (e) {}
      if (signed) {
        slot.innerHTML = '<a href="' + acctHref + '" rel="nofollow" data-cuenta' + (en(acctHref) ? ' aria-current="page"' : "") + ">" + icoAcct + "<span>" + X[8] + "</span></a>";
      } else {
        slot.innerHTML = '<button type="button" data-menu aria-label="' + X[4] + '">' + icoMenu + "<span>" + X[4] + "</span></button>";
        var bm = slot.querySelector("[data-menu]");
        if (bm) bm.onclick = function () {
          var mb = D.getElementById("mobMenuBtn") || D.getElementById("bvcMobBtn") || D.querySelector("header .bvc-menu-btn");
          if (mb) mb.click();
        };
      }
    }
    syncSlot5();
    window.addEventListener("bivec:auth-change", syncSlot5);
    window.addEventListener("storage", function (e) { if (!e || e.key === "bivec:session" || e.key === null) syncSlot5(); });
    if (!ya) D.body.appendChild(nav); H.classList.add("bvm-con");
    var s = nav.querySelector("[data-busca]"); if (s) s.onclick = function () { D.getElementById("bvcCmdkTrigger").click(); };
    setTimeout(function () { H.classList.remove("bvm-quieto"); }, 1200);
    // con el teclado abierto la barra estorba (focus + visualViewport para iOS/Android)
    var kbdOn = function () { H.classList.add("bvm-teclado"); };
    var kbdOff = function () { H.classList.remove("bvm-teclado"); };
    D.addEventListener("focusin", function (e) { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !/checkbox|radio|range|button|submit|file/.test(e.target.type)) kbdOn(); });
    D.addEventListener("focusout", kbdOff);
    if (window.visualViewport) {
      var baseH = window.innerHeight;
      window.visualViewport.addEventListener("resize", function () {
        if (window.visualViewport.height < baseH * 0.78) kbdOn();
        else if (!D.activeElement || !/^(INPUT|TEXTAREA|SELECT)$/.test(D.activeElement.tagName)) kbdOff();
      });
    }
    // En táctil no existe hover sobre <title> en SVG: tocar un punto/barra muestra una píldora limpia y accesible.
    if (matchMedia("(hover:none),(pointer:coarse)").matches && !D._bvmSvgTip) {
      D._bvmSvgTip = 1;
      var tipEl = null, tipTimer = 0;
      D.addEventListener("click", function (ev) {
        var svg = ev.target && ev.target.closest && ev.target.closest("main svg");
        if (!svg) { if (tipEl) tipEl.hidden = true; return; }
        var cur = ev.target, ttl = null;
        while (cur && cur !== svg) {
          ttl = cur.querySelector && cur.querySelector(":scope > title");
          if (ttl && (ttl.textContent || "").trim()) break;
          ttl = null; cur = cur.parentNode;
        }
        if (!ttl) { if (tipEl) tipEl.hidden = true; return; }
        if (!tipEl) {
          tipEl = D.createElement("div");
          tipEl.className = "no-print";
          tipEl.setAttribute("role", "status");
          tipEl.style.cssText = "position:fixed;left:50%;bottom:calc(74px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#0F172A;color:#F8FAFC;padding:0.5rem 0.85rem;border-radius:10px;font-size:0.8125rem;line-height:1.35;max-width:90vw;z-index:1400;box-shadow:0 8px 24px rgba(15,23,42,0.35);pointer-events:none;";
          D.body.appendChild(tipEl);
        }
        tipEl.textContent = ttl.textContent.replace(/\s+/g, " ").trim();
        tipEl.hidden = false;
        clearTimeout(tipTimer);
        tipTimer = setTimeout(function () { if (tipEl) tipEl.hidden = true; }, 3800);
      }, { passive: true });
    }
  }
  // una pregunta de verdad para tocar: se entiende qué es el test sin leer. No guarda nada ni da resultado.
  var U = { "/big-five/": ["Me preocupo por las cosas.", ["Para nada", "Muy poco", "Neutral", "Bastante", "Totalmente"], "/test-big-five-es/", "120 frases como esta", "¿Cuánto te describe esta frase?"],
    "/phq-9/": ["Dificultad para quedarse o permanecer dormido(a), o dormir demasiado", ["Ningún día", "Varios días", "Más de la mitad de los días", "Casi todos los días"], "/test-phq-gad-es/", "9 preguntas como esta", "En las últimas dos semanas, ¿cuántos días te pasó?"],
    "/gad-7/": ["Sentirse nervioso(a), ansioso(a) o con los nervios de punta", ["Ningún día", "Varios días", "Más de la mitad de los días", "Casi todos los días"], "/test-phq-gad-es/", "7 preguntas como esta", "En las últimas dos semanas, ¿cuántos días te pasó?"],
    "/burnout-laboral/": ["¿Con qué frecuencia te sientes cansado/a?", ["Nunca", "Solo alguna vez", "Algunas veces", "Muchas veces", "Siempre"], "/test-burnout-cbi/", "19 preguntas como esta", "Elige la que más se parezca a ti"],
    "/orientacion-vocacional/": ["Construir gabinetes para cocinas", ["Me disgusta mucho", "Me disgusta", "Ni me gusta ni me disgusta", "Me gusta", "Me gusta mucho"], "/test-orientacion-vocacional/", "30 actividades como esta", "¿Cuánto te gustaría hacer esto?"] }[P];
  function prueba() {
    var h = D.querySelector("main .hero-card"); if (!U || !h || !mq.matches || D.querySelector(".bvp-prueba")) return;
    var href = (D.querySelector("main .bvp-cta a") || {}).href || U[2], e = D.createElement("section"); e.className = "bvp-prueba no-print"; e.setAttribute("aria-label", "Pregunta de muestra");
    e.innerHTML = "<small></small><strong></strong><div role='group'></div>"; e.children[0].textContent = "Prueba con una. " + U[4]; e.children[1].textContent = U[0];
    U[1].forEach(function (t) { var b = D.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-pressed", "false"); b.onclick = function () {
      Array.prototype.forEach.call(e.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      if (e.querySelector("p")) return; var p = D.createElement("p"), a = D.createElement("a"); p.setAttribute("role", "status"); p.textContent = "Así es todo el test: " + U[3] + ", una por pantalla. Una sola no dice nada; al final ves tu resultado. Esta respuesta no se guarda."; a.href = href; a.textContent = "Empezar el test"; e.appendChild(p); e.appendChild(a);
    }; e.children[2].appendChild(b); });
    h.parentNode.insertBefore(e, h);
  }
  function barras() { Array.prototype.forEach.call(D.querySelectorAll("main .hero-card"), function (c) { var x = 0; Array.prototype.forEach.call(c.querySelectorAll(".mini-val"), function (v) { x = Math.max(x, txt(v).length); }); if (x) c.style.setProperty("--mv", Math.max(46, Math.min(110, x * 7.6 + 4)) + "px"); }); }
  // índice de la página: un botón quieto debajo de la portada que abre la lista de temas
  function indice() {
    var c = D.getElementById("bvcMobCompass"), l = D.querySelectorAll("#bvcCpList .bvc-cp-item"), m = D.querySelector("main"); if (!c || l.length < 4 || H.scrollHeight < 6500 || !H.classList.contains("bvm-con") || /^\/(|evaluacion\/|herramientas\/|instituciones\/|studio\/)$/.test(H.getAttribute("data-es") || P)) return;
    var h = Array.prototype.filter.call(m.querySelectorAll("h2"), function (x) { return x.offsetParent && x.getBoundingClientRect().top + scrollY > 260; })[0]; if (!h) return;
    var w = m; if (m.children.length === 1) w = m.children[0]; while (h.parentElement !== w && h.parentElement !== m) h = h.parentElement;
    if (h.matches("article,.tool-group") || h.querySelector(":scope>.wrap")) { h = h.querySelector(":scope>.wrap>*") || h; }
    var T = { es: ["En esta página", " temas"], en: ["On this page", " topics"], pt: ["Nesta página", " temas"], fr: ["Sur cette page", " sujets"], de: ["Auf dieser Seite", " Themen"] }[L];
    var b = D.createElement("button"); b.type = "button"; b.className = "bvp-idx no-print"; b.innerHTML = T[0] + "<span>" + l.length + T[1] + "</span>" + icono('<path d="M6 9l6 6 6-6"/>'); b.onclick = function () { c.click(); }; h.parentNode.insertBefore(b, h);
    // al cerrar la lista el navegador vuelve a donde estaba y anula el salto: se salta después
    Array.prototype.forEach.call(l, function (x) { x.addEventListener("click", function () { var q = txt(x.lastChild); setTimeout(function () { var t = Array.prototype.filter.call(m.querySelectorAll("h2"), function (y) { return (y.textContent || "").replace(/\s+/g, " ").trim() === q; })[0]; if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 20, behavior: "auto" }); }, 420); }); });
  }
  function pie() {
    Array.prototype.forEach.call(D.querySelectorAll(".bvc-ftr-col"), function (c) {
      var h = c.querySelector(".bvc-ftr-h"); if (!h) return; h.setAttribute("role", "button"); h.tabIndex = 0; h.setAttribute("aria-expanded", "false");
      var f = function () { if (!mq.matches) return; h.setAttribute("aria-expanded", String(c.classList.toggle("abre"))); };
      h.addEventListener("click", f); h.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
    });
  }
  // al recargar o volver atrás, al mismo punto exacto de la página
  function vuelve() {
    var k = "bvm:y:" + P, n = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], y;
    try { y = +sessionStorage.getItem(k); sessionStorage.removeItem(k); } catch (e) {}
    if (mq.matches && y > 80 && n && /reload|back_forward/.test(n.type) && Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: "instant" });
    H.classList.remove("bvm-espera");
    addEventListener("pagehide", function () { try { sessionStorage.setItem(k, Math.round(scrollY)); } catch (e) {} });
  }
  function ya() {
    try { margen(); portada(); prueba(); barras(); cajas(); tablas(); barra(); pie(); indice(); } finally { H.classList.remove("bvm-pre"); }
    vuelve();
    if (mq.addEventListener) mq.addEventListener("change", function () { cajas(); tablas(); });
    var T = 0, m = D.querySelector("main"); if (m && window.MutationObserver) new MutationObserver(function () { clearTimeout(T); T = setTimeout(function () { cajas(); tablas(); }, 180); }).observe(m, { childList: true, subtree: true });
    D.addEventListener("toggle", function () { setTimeout(tablas, 30); }, true); D.addEventListener("click", function () { setTimeout(tablas, 260); }, true);
  }
  window.BivecMovil = { tablas: tablas };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", ya); else ya();
})();
/* Menús de la barra: se corren lo justo para no salirse de la pantalla, en cualquier ancho */
(function (D) {
  "use strict";
  function acomoda() {
    var W = D.documentElement.clientWidth;
    D.querySelectorAll(".bvc-nav-item").forEach(function (n) {
      var d = n.querySelector(".bvc-dd"); if (!d || !d.offsetWidth) return;
      var r = n.getBoundingClientRect(), w = d.offsetWidth, x = r.left + r.width / 2 - w / 2;
      var dx = x < 12 ? 12 - x : x + w > W - 12 ? W - 12 - x - w : 0;
      d.style.setProperty("--bvc-dx", Math.round(dx) + "px");
    });
  }
  function ini() { acomoda(); addEventListener("resize", acomoda, { passive: true }); addEventListener("load", acomoda); if (D.fonts && D.fonts.ready) D.fonts.ready.then(acomoda);
    var h = D.querySelector(".bvc-nav"); if (h) ["pointerover", "focusin", "click"].forEach(function (e) { h.addEventListener(e, acomoda, { passive: true }); }); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", ini); else ini();
})(document);

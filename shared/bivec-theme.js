/*! BIVEC: modo oscuro. Lee los estilos de la página y crea su versión oscura; el modo claro no cambia nada.
 *  Impresión, gráficos (SVG con texto, canvas) y descargas siguen en claro. */
(function (w, d) {
  "use strict";
  if (w.BivecTema) return;
  var COL = /#[0-9a-f]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\)|\bwhite\b|\bblack\b/gi, vars = {}, cache = {}, vistos = {}, hoja, linea, obs, n = 0, activo = false, hecha = "";
  var probe = d.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function rgba(c) {
    probe.fillStyle = "#010203"; probe.fillStyle = c; var s = probe.fillStyle;
    if (s[0] === "#") return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 1];
    var m = s.match(/[\d.]+/g); return m ? m.map(Number) : null;
  }
  function lin(x) { x /= 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }
  function gam(x) { x = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, x)) * 255); }
  function toLch(c) {
    var r = lin(c[0]), g = lin(c[1]), b = lin(c[2]),
      l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b),
      A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function toRgb(L, C, h, a) {
    var A = C * Math.cos(h), B = C * Math.sin(h), l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3),
      r = gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), g = gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), b = gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
    return a < 1 ? "rgba(" + r + "," + g + "," + b + "," + a + ")" : "rgb(" + r + "," + g + "," + b + ")";
  }
  var H = 4.45; // azul de la marca para los neutros
  function color(c, k) {
    var key = k + c; if (cache[key]) return cache[key];
    var v = rgba(c); if (!v || v[3] === 0) return (cache[key] = c);
    var o = toLch(v), L = o[0], C = o[1], h = C < 0.012 ? H : o[2], out = c;
    if (k === "t") { if (L < 0.76) out = toRgb(Math.max(0.77, 0.955 - Math.max(0, L - 0.2) * 0.42), Math.min(C, 0.11) * 0.9, h, v[3]); }
    else if (k === "b") {
      if (v[3] < 0.35 && L > 0.9) out = c;
      else if (L > 0.985) out = toRgb(0.205, 0.026, H, v[3]);
      else if (L > 0.86) out = toRgb(0.235 + (0.985 - L) * 0.5, Math.max(0.024, Math.min(C, 0.06) * 0.95), h, v[3]);
      else if (L > 0.64 && L <= 0.86 && C >= 0.05) out = toRgb(0.46, Math.min(C, 0.12) * 0.85, h, v[3]);
      else if (L > 0.7 && C < 0.05) out = toRgb(0.36, 0.03, h, v[3]);
      else if (L < 0.4 && L > 0.25) out = toRgb(0.4 + (0.4 - L) * 0.12, Math.min(0.1, C * 1.7 + 0.015), h, v[3]);
    } else if (k === "g") { if (L > 0.86) out = toRgb(0.2 + (1 - L) * 0.5, Math.max(0.026, Math.min(C, 0.07)), C < 0.012 ? H : o[2], v[3]); }
    else if (k === "l") { if (L > 0.8 && C < 0.1) out = toRgb(0.31 + (1 - L) * 0.45, Math.max(0.026, Math.min(C, 0.05)), h, v[3]); else if (L < 0.5) out = toRgb(0.62, Math.min(0.1, C), h, v[3]); }
    return (cache[key] = out);
  }
  function kind(p) { return /^(color|caret-color|-webkit-text-fill-color|text-decoration(-color)?)$/.test(p) ? "t" : /^background/.test(p) ? "b" : /^(border|outline|column-rule)/.test(p) ? "l" : ""; }
  function split(s, sep) { var o = [], b = 0, q = "", t = ""; for (var i = 0; i < s.length; i++) { var c = s[i]; if (q) { if (c === q && s[i - 1] !== "\\") q = ""; } else if (c === '"' || c === "'") q = c; else if (c === "(") b++; else if (c === ")") b--; else if (c === sep && !b) { o.push(t); t = ""; continue; } t += c; } if (t.trim()) o.push(t); return o; }
  function map(v, k) {
    var g = k === "b" && /gradient\(/.test(v) ? "g" : k, u = [];
    v = v.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, function (x) { u.push(x); return "\u0001" + (u.length - 1) + "\u0001"; });
    v = v.replace(/var\(\s*(--[\w-]+)/g, function (x, a) { return vars[a] ? "var(" + a + "__" + k : x; }).replace(COL, function (c) { return color(c, g); });
    return v.replace(/\u0001(\d+)\u0001/g, function (x, i) { return u[i]; });
  }
  function decls(css, force) {
    var out = "";
    split(css, ";").forEach(function (x) {
      var i = x.indexOf(":"); if (i < 0) return;
      var p = x.slice(0, i).trim(), v = x.slice(i + 1).trim(), imp = /!important/.test(v) || force;
      // Cuando un borde usa variables, el navegador entrega vacíos los lados que no se repiten: van con el tono de línea.
      if (!v && /^border(-(top|right|bottom|left))?(-color)?$/.test(p)) { out += (/color$/.test(p) ? p : p + "-color") + ":rgb(50,62,84)" + (force ? "!important" : "") + ";"; return; }
      v = v.replace(/\s*!important/, "");
      if (p.slice(0, 2) === "--") { if (vars[p]) ["t", "b", "l"].forEach(function (k) { out += p + "__" + k + ":" + map(v, k) + ";"; }); return; }
      var k = kind(p); if (!k || (k === "l" && /(width|style|radius|spacing|collapse|offset|image)$/.test(p)) || (/^background-(size|position|repeat|clip|origin|attachment|blend)/.test(p))) return;
      out += p + ":" + map(v, k) + (imp ? "!important" : "") + ";";
    });
    return out;
  }
  function reglas(rs, f) { for (var i = 0; i < rs.length; i++) f(rs[i]); }
  function buscarVars(r) {
    if (r.cssRules && !r.selectorText) return reglas(r.cssRules, buscarVars);
    if (r.style) for (var i = 0; i < r.style.length; i++) { var p = r.style[i]; if (p.slice(0, 2) === "--") { var v = r.style.getPropertyValue(p).trim(); if (/^(#[0-9a-f]{3,8}|rgba?\([^()]*\)|hsla?\([^()]*\)|white|black|(linear|radial)-gradient\(.*\)|var\(--[\w-]+\)|transparent)$/i.test(v)) vars[p] = 1; } }
  }
  function emitir(r) {
    if (r.selectorText) { if (r.selectorText.indexOf("data-theme") >= 0) return ""; var s = decls(r.style.cssText); return s ? r.selectorText + "{" + s + "}" : ""; }
    if (!r.cssRules || /^@(-webkit-)?keyframes/.test(r.cssText)) return "";
    var c = r.media ? "@media " + r.media.mediaText : r.conditionText ? "@supports " + r.conditionText : ""; if (!c || (r.media && /^\s*print/.test(r.media.mediaText))) return "";
    var o = ""; reglas(r.cssRules, function (x) { o += emitir(x); }); return o ? c + "{" + o + "}" : "";
  }
  var BASE = 'html{background:#0f1726;color-scheme:dark}body{background-color:transparent;color:#e4eaf4}' +
    ':where(textarea,select,input:not([type=checkbox],[type=radio],[type=range],[type=color])){background-color:#131c2b;color:#e4eaf4}svg:has(text){background:#fff;border-radius:10px}main canvas{background:#fff;border-radius:10px}main img{filter:brightness(.92)}';
  var FIN = 'body{background-color:transparent!important}header.bvc-hdr{background:rgba(15,23,38,.92)!important}' +
    '.bvc-mark rect:first-child{fill:#24436b}.bvc-dd,.bvc-mob-drw{box-shadow:0 20px 44px -12px rgba(0,0,0,.6)!important}';
  function hojas() {
    var hs = [];
    for (var i = 0; i < d.styleSheets.length; i++) { var s = d.styleSheets[i], o = s.ownerNode; if (o === hoja || o === linea || (s.media && /^print$/.test(s.media.mediaText))) continue; try { if (s.cssRules) hs.push(s.cssRules); } catch (e) {} }
    return hs;
  }
  function firma(hs) { return hs.map(function (r) { return r.length; }).join(); }
  function poner(css, f) {
    hoja.textContent = "@media screen{" + BASE + css + FIN + "}"; hecha = f;
    d.documentElement.appendChild(hoja); d.documentElement.appendChild(linea); // siempre al final, para ganar a los estilos que llegan tarde
  }
  function construir() {
    var hs = hojas(), css = "";
    hs.forEach(function (r) { reglas(r, buscarVars); });
    hs.forEach(function (r) { reglas(r, function (x) { css += emitir(x); }); });
    poner(css, firma(hs));
  }
  function crear() {
    if (hoja) return;
    hoja = d.createElement("style"); linea = d.createElement("style"); hoja.media = linea.media = "not all";
    d.documentElement.appendChild(hoja); d.documentElement.appendChild(linea);
  }
  /** Arma la versión oscura apagada, a ratos libres y sin frenar la página. */
  function prepara() {
    if (hoja) return; crear();
    var hs = hojas(), f = firma(hs), css = "", a = 0, b = 0, idle = w.requestIdleCallback || function (g) { setTimeout(function () { g({ timeRemaining: function () { return 8; } }); }, 16); };
    hs.forEach(function (r) { reglas(r, buscarVars); });
    idle(function paso(t) {
      if (activo || hecha) return;
      while (a < hs.length) {
        for (var k = 0; k < 12 && b < hs[a].length; k++) css += emitir(hs[a][b++]);
        if (b >= hs[a].length) { a++; b = 0; }
        if (t.timeRemaining() < 3) return idle(paso);
      }
      poner(css, f); sumar(enLinea(d.documentElement));
    });
  }
  function unEstilo(el) {
    if (el.namespaceURI !== "http://www.w3.org/1999/xhtml") return "";
    var s = el.getAttribute("style"); if (!s || vistos[s] || n > 4000 || !/color|background|border|outline/.test(s)) return "";
    vistos[s] = 1; var x = decls(s, true); if (!x) return ""; n++;
    return '[style="' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\a ") + '"]{' + x + "}";
  }
  function enLinea(raiz) { var o = raiz.getAttribute && raiz.getAttribute("style") ? unEstilo(raiz) : ""; if (raiz.querySelectorAll) { var l = raiz.querySelectorAll("[style]"); for (var i = 0; i < l.length; i++) o += unEstilo(l[i]); } return o; }
  function sumar(css) { if (css) linea.appendChild(d.createTextNode("@media screen{" + css + "}")); }
  function on() {
    if (activo) return; activo = true; crear();
    if (hecha !== firma(hojas())) construir();
    sumar(enLinea(d.documentElement)); hoja.media = linea.media = "all";
    obs = new MutationObserver(function (ms) {
      var css = "", re = false;
      ms.forEach(function (m) {
        if (m.type === "attributes") { css += unEstilo(m.target); return; }
        for (var i = 0; i < m.addedNodes.length; i++) { var x = m.addedNodes[i]; if (x.nodeType !== 1 || x === hoja || x === linea) continue; if (x.nodeName === "STYLE") re = true; else if (x.nodeName === "LINK" && /stylesheet/.test(x.rel)) x.addEventListener("load", construir); else css += enLinea(x); }
      });
      if (re) construir(); sumar(css);
    });
    obs.observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
    w.addEventListener("load", function () { if (activo) construir(); });
  }
  function off() { if (!activo) return; activo = false; obs.disconnect(); hoja.media = linea.media = "not all"; }
  w.BivecTema = { on: on, off: off, prepara: prepara };
  if (d.documentElement.getAttribute("data-theme") === "dark") on();
})(window, document);

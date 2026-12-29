/* BIVEC · QR de verificación de un informe.
   El QR lleva los puntajes dentro del propio enlace (después de #, que el navegador nunca envía al servidor).
   BIVEC solo recibe una huella: un número que no permite saber ni los puntajes ni de quién son.
   Quien escanea ve los puntajes originales y puede compararlos con el papel. */
(function (w) {
  "use strict";
  if (w.BivecSello) return;
  var hechos = {}, qrP;
  /** Texto en el enlace, sin base64: ocupa menos y el QR sale con cuadros más grandes. */
  function enlace(s) { return encodeURIComponent(s).replace(/%20/g, "_").replace(/%7C/g, "~").replace(/%0A/g, "!").replace(/%2C/g, ",").replace(/%2F/g, "/"); }
  function lib() {
    if (typeof w.qrcode === "function") return Promise.resolve(w.qrcode);
    return qrP = qrP || new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.integrity = "sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"; s.crossOrigin = "anonymous"; s.onload = function () { ok(w.qrcode); }; s.onerror = function () { qrP = null; mal(new Error("sin QR")); }; document.head.appendChild(s); });
  }
  /** d: { t: test, f: fecha, q: iniciales, r: [[escala, valor]], s: sal } -> { codigo, url, png } */
  async function crear(d) {
    var li = function (x) { return String(x || "").replace(/[|\n_~!]/g, " ").replace(/\s+/g, " ").trim(); };
    // Texto corto a propósito: cuanto menos lleva el QR, más fácil lo lee cualquier celular.
    var texto = [d.t, d.f, d.q, d.s].map(li).join("|") + "\n" + d.r.map(function (x) { return li(x[0]) + "|" + li(x[1]); }).join("\n");
    if (hechos[texto]) return hechos[texto];
    var h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto))), hex = Array.prototype.map.call(h, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 5000), r = await fetch("/api/ops/sello", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ h: hex }), signal: ctl.signal }); clearTimeout(t);
    var j = await r.json(); if (!r.ok || !j.ok) throw new Error("sin sello");
    var url = "https://somosbivec.com/v/?i=" + j.codigo + "#i." + enlace(texto), Q = (await lib())(0, "L"); Q.addData(url); Q.make();
    var n = Q.getModuleCount(), k = 8, c = document.createElement("canvas"); c.width = c.height = (n + 4) * k; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#0F1E33";
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (Q.isDark(a, b)) x.fillRect((b + 2) * k, (a + 2) * k, k, k);
    return hechos[texto] = { codigo: "INF-" + j.codigo, url: url, png: c.toDataURL("image/png"), n: n };
  }
  w.BivecSello = { crear: crear };
})(window);

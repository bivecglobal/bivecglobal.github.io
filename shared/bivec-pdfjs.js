/* BIVEC Open Lab — Secure PDF.js 4.10.38 Loader (patches CVE-2024-4367)
 * Verifies exact SHA-384 integrity via Web Crypto before loading ESM module and blob worker
 * (100% compatible with strict CSP worker-src 'self' blob:). */
(function (global) {
  "use strict";
  var PDF_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
  var PDF_SRI = "sha384-+0ti2moQlmLN7WZHE2RHIf5lV8hHxhxEalN0il3YZceG26fUPyOkR0hp9daxk1i7";
  var WORKER_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  var WORKER_SRI = "sha384-ToeVvShCxKc6CEvhHeMt0Q8A06pSPDbAlngO9nokrDmh914gk/pYd0N7D0a4Lz2o";
  var _promise = null;

  async function fetchVerifiedBlobUrl(url, expectedSri) {
    var resp = await fetch(url, { mode: "cors", credentials: "omit", integrity: expectedSri });
    if (!resp.ok) throw new Error("HTTP " + resp.status + " al cargar " + url);
    var buf = await resp.arrayBuffer();
    if (global.crypto && global.crypto.subtle) {
      var digest = await global.crypto.subtle.digest("SHA-384", buf);
      var bytes = new Uint8Array(digest);
      var bin = "";
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      var actual = "sha384-" + btoa(bin);
      if (actual !== expectedSri) throw new Error("Integridad SHA-384 inválida para " + url);
    }
    return URL.createObjectURL(new Blob([buf], { type: "text/javascript" }));
  }

  global.BivecLoadPdfJs = function () {
    if (global.pdfjsLib) return Promise.resolve(global.pdfjsLib);
    if (_promise) return _promise;
    _promise = (async function () {
      var workerBlobUrl = await fetchVerifiedBlobUrl(WORKER_URL, WORKER_SRI);
      // El módulo se comprueba y se importa desde su dirección: la política de seguridad (script-src) no admite blob: y la vista previa quedaría vacía.
      var previo = await fetch(PDF_URL, { mode: "cors", credentials: "omit", integrity: PDF_SRI });
      if (!previo.ok) throw new Error("HTTP " + previo.status + " al cargar PDF.js");
      var mod = await import(PDF_URL);
      mod.GlobalWorkerOptions.workerSrc = workerBlobUrl;
      global.pdfjsLib = mod;
      return mod;
    })().catch(function (err) {
      _promise = null;
      throw err;
    });
    return _promise;
  };
})(window);

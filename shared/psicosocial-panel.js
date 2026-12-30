/* ==========================================================================
 * BIVEC Open Lab · Unified Psychosocial Results Panel (?panel=CODE) v4.0
 * - Legal Compliance (Nueva LFPDPPP 2025 MX & LOPDP / Res. SPDP 2026 EC):
 *     * NO individual drill-down or name roster on GRP-* for NOM-035 G2/G3 or Ecuador MDT-58.
 *     * Hard LOPDP n < 5 pilot gate & 3-level PEDVAL (zero red false positives on all-3s).
 *     * Clinical vault drill-down ONLY for NOM-035 Guía I (ATS · Numeral 5.5).
 *     * Single-protocol test deletion (DELETE /api/studies/:code/protocols/:id).
 * - Local Zero-Network ISO 18004 Vector QR (<40 ms) + DEFLATE .docx/.xlsx/.zip + WebView-Safe PDF
 * - Persistent Org Metadata (D.E. 255 / SISAT / Registros) & Closed Areas List
 * ========================================================================== */
(function (global) {
  "use strict";

  var API = "https://api.somosbivec.com";
  var INST_LABEL = {
    "nom035-g1-mx-1.0": "NOM-035 · Guía I (ATS · 20 ítems)",
    "nom035-g2-mx-1.0": "NOM-035 · Guía II (16-50 trab. · 46 ítems)",
    "nom035-g3-mx-1.0": "NOM-035 · Guía III (>50 trab. · 72 ítems)",
    "mdt-rps-58-ec-1.0": "Ecuador MDT-58 (SUT 2026 · 58 ítems)"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  function fmtDate(ts) {
    if (!ts) return "-";
    try { return new Date(Number(ts) * 1000).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }); }
    catch (e) { return "-"; }
  }
  function fmtUtc(ts) {
    if (ts == null || ts === "") return "";
    var n = Number(ts);
    var d = isFinite(n) ? new Date(n > 1e11 ? n : n * 1000) : new Date(ts);
    if (!d || isNaN(d.getTime())) return "";
    var p2 = function (x) { return String(x).padStart(2, "0"); };
    return d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate()) + " " + p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes()) + " UTC";
  }
  function withBusy(btn, busyLabel, fn) {
    if (!btn) return Promise.resolve().then(fn);
    if (btn.disabled) return Promise.resolve();
    var orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = busyLabel || "Generando...";
    return Promise.resolve().then(fn).catch(function (err) {
      toast((err && err.message) ? err.message : "Error al generar archivo", true);
    }).finally(function () {
      btn.disabled = false;
      btn.innerHTML = orig;
    });
  }
  function savePdfBlob(doc, fname) {
    try {
      if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
        var blob = doc.output("blob");
        return Promise.resolve(global.BivecDownload.smartDownload(blob, fname));
      }
    } catch (e) {}
    doc.save(fname);
    return Promise.resolve(true);
  }
  function preloadJsPdf() {
    // Intentionally lazy-loaded on explicit user PDF click (0 background CDN network calls on panel load)
  }
  function ppConfirm(title, message, okLabel) {
    return new Promise(function (resolve) {
      var bg = document.getElementById("ppConfirmBg");
      if (!bg) {
        bg = document.createElement("div");
        bg.id = "ppConfirmBg";
        bg.className = "pp-modal-bg";
        bg.setAttribute("role", "dialog");
        bg.setAttribute("aria-modal", "true");
        document.body.appendChild(bg);
      }
      bg.innerHTML =
        '<div class="pp-modal" style="max-width:440px;">' +
          '<h2 class="pp-h2" style="margin:0 0 8px;">' + esc(title || "Confirmar acción") + '</h2>' +
          '<p class="pp-sub" style="margin:0 0 16px;">' + esc(message || "") + '</p>' +
          '<div class="pp-actions" style="justify-content:flex-end;">' +
            '<button type="button" id="ppConfCancel" class="pp-btn pp-btn-ghost pp-btn-sm">Cancelar</button>' +
            '<button type="button" id="ppConfOk" class="pp-btn pp-btn-danger pp-btn-sm">' + esc(okLabel || "Confirmar") + '</button>' +
          '</div>' +
        '</div>';
      bg.classList.add("open");
      var confHist = false, confIgn = false, confIgnT = null, settled = false;
      try { history.pushState({ ppConfirm: true }, ""); confHist = true; } catch (e) {}
      function onPop(ev) {
        if (confIgn) { confIgn = false; clearTimeout(confIgnT); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); return; }
        if (bg.classList.contains("open")) { close(false, true); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
      }
      function onKey(ev) { if (ev.key === "Escape" && bg.classList.contains("open")) close(false, false); }
      window.addEventListener("popstate", onPop);
      document.addEventListener("keydown", onKey);
      function close(val, fromPop) {
        if (settled) return;
        settled = true;
        bg.classList.remove("open");
        document.removeEventListener("keydown", onKey);
        if (confHist) {
          confHist = false;
          if (!fromPop && history.state && history.state.ppConfirm) {
            confIgn = true; clearTimeout(confIgnT);
            confIgnT = setTimeout(function () { confIgn = false; window.removeEventListener("popstate", onPop); }, 350);
            try { history.back(); } catch (e) { confIgn = false; window.removeEventListener("popstate", onPop); }
          } else {
            window.removeEventListener("popstate", onPop);
          }
        } else {
          window.removeEventListener("popstate", onPop);
        }
        resolve(val);
      }
      document.getElementById("ppConfCancel").onclick = function () { close(false, false); };
      document.getElementById("ppConfOk").onclick = function () { close(true, false); };
      bg.onclick = function (ev) { if (ev.target === bg) close(false, false); };
      var okBtn = document.getElementById("ppConfOk");
      if (okBtn) okBtn.focus();
    });
  }

  // ISO/IEC 18004 QR Code Byte-Mode ECC-M (Versions 1-10, up to 213 UTF-8 bytes, 0 Network Calls)
  function buildLocalQrMatrix(text) {
    var bytes = (typeof TextEncoder !== "undefined") ? new TextEncoder().encode(String(text)) : (function (s) {
      var u = unescape(encodeURIComponent(s)), a = new Uint8Array(u.length);
      for (var i = 0; i < u.length; i++) a[i] = u.charCodeAt(i); return a;
    })(String(text));
    var EC_M = [null,[1,16,10,0,0],[1,28,16,0,0],[1,44,26,0,0],[2,32,18,0,0],[2,43,24,0,0],[4,27,16,0,0],[4,31,18,0,0],[2,38,22,2,39],[3,36,22,2,37],[4,43,26,1,44]];
    var ALIGN = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
    var FMT_M = [0x5412,0x5125,0x5e7c,0x5b4b,0x45f9,0x40ce,0x4f97,0x4aa0];
    var VER_INFO = { 7:0x07c94, 8:0x085bc, 9:0x09a99, 10:0x0a4d3 };

    var ver = 1, ec, totalDataCW;
    for (; ver <= 10; ver++) {
      ec = EC_M[ver]; totalDataCW = ec[0] * ec[1] + ec[3] * ec[4];
      if (bytes.length <= totalDataCW - (ver < 10 ? 2 : 3)) break;
    }
    if (ver > 10) throw new Error("URL excede capacidad QR v10");

    var bits = [];
    function pushBits(v, n) { for (var i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); }
    pushBits(4, 4);
    pushBits(bytes.length, ver < 10 ? 8 : 16);
    for (var bi0 = 0; bi0 < bytes.length; bi0++) pushBits(bytes[bi0], 8);
    var capBits = totalDataCW * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8) bits.push(0);
    var dataCW = [];
    for (var b = 0; b < bits.length; b += 8) {
      var val = 0; for (var k = 0; k < 8; k++) val = (val << 1) | bits[b + k];
      dataCW.push(val);
    }
    for (var p = 0; dataCW.length < totalDataCW; p++) dataCW.push(p & 1 ? 0x11 : 0xEC);

    function gfMul(a, b2) {
      var r = 0;
      for (var i = 0; i < 8; i++) { if (b2 & 1) r ^= a; var hi = a & 0x80; a = (a << 1) & 0xff; if (hi) a ^= 0x1d; b2 >>>= 1; }
      return r;
    }
    function rsGen(deg) {
      var poly = [1], root = 1;
      for (var i = 0; i < deg; i++) {
        var next = new Array(poly.length + 1).fill(0);
        for (var j = 0; j < poly.length; j++) { next[j] ^= poly[j]; next[j + 1] ^= gfMul(poly[j], root); }
        poly = next; root = gfMul(root, 2);
      }
      return poly;
    }
    function rsRem(data, ecLen) {
      var gen = rsGen(ecLen), rem = new Array(ecLen).fill(0);
      for (var i = 0; i < data.length; i++) {
        var f = data[i] ^ rem.shift(); rem.push(0);
        for (var j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], f);
      }
      return rem;
    }

    var blocks = [], ecBlocks = [], off = 0, ecLen = ec[2];
    for (var g1 = 0; g1 < ec[0]; g1++) { var sl = dataCW.slice(off, off + ec[1]); off += ec[1]; blocks.push(sl); ecBlocks.push(rsRem(sl, ecLen)); }
    for (var g2 = 0; g2 < ec[3]; g2++) { var sl2 = dataCW.slice(off, off + ec[4]); off += ec[4]; blocks.push(sl2); ecBlocks.push(rsRem(sl2, ecLen)); }
    var codewords = [], maxD = Math.max(ec[1], ec[4]);
    for (var c = 0; c < maxD; c++) for (var bi = 0; bi < blocks.length; bi++) if (c < blocks[bi].length) codewords.push(blocks[bi][c]);
    for (var e = 0; e < ecLen; e++) for (var bi2 = 0; bi2 < ecBlocks.length; bi2++) codewords.push(ecBlocks[bi2][e]);

    var N = 17 + 4 * ver;
    var mat = Array.from({ length: N }, function () { return new Uint8Array(N); });
    var isFn = Array.from({ length: N }, function () { return new Uint8Array(N); });
    function setFn(r, c2, v) { if (r >= 0 && r < N && c2 >= 0 && c2 < N) { mat[r][c2] = v ? 1 : 0; isFn[r][c2] = 1; } }
    function finder(r0, c0) {
      for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
        var d = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFn(r0 + dr, c0 + dc, d !== 2 && d !== 4);
      }
    }
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (var ti = 0; ti < N; ti++) { setFn(6, ti, (ti & 1) === 0); setFn(ti, 6, (ti & 1) === 0); }
    var ap = ALIGN[ver];
    for (var ai = 0; ai < ap.length; ai++) for (var aj = 0; aj < ap.length; aj++) {
      if ((ai === 0 && aj === 0) || (ai === 0 && aj === ap.length - 1) || (ai === ap.length - 1 && aj === 0)) continue;
      for (var dr2 = -2; dr2 <= 2; dr2++) for (var dc2 = -2; dc2 <= 2; dc2++) setFn(ap[ai] + dr2, ap[aj] + dc2, Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1);
    }
    for (var fi = 0; fi < 9; fi++) { if (fi !== 6) { setFn(8, fi, 0); setFn(fi, 8, 0); } }
    for (var fi2 = 0; fi2 < 8; fi2++) { setFn(8, N - 1 - fi2, 0); setFn(N - 1 - fi2, 8, 0); }
    setFn(N - 8, 8, 1);
    if (VER_INFO[ver]) {
      var vb = VER_INFO[ver];
      for (var vi = 0; vi < 18; vi++) {
        var bit = (vb >>> vi) & 1, a = Math.floor(vi / 3), b3 = N - 11 + (vi % 3);
        setFn(a, b3, bit); setFn(b3, a, bit);
      }
    }

    var bitIdx = 0, totalBits = codewords.length * 8;
    for (var right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      var upward = (((right + 1) & 2) === 0);
      for (var vert = 0; vert < N; vert++) {
        var row = upward ? (N - 1 - vert) : vert;
        for (var j = 0; j < 2; j++) {
          var col = right - j;
          if (!isFn[row][col]) {
            mat[row][col] = (bitIdx < totalBits) ? ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) : 0;
            bitIdx++;
          }
        }
      }
    }

    var masks = [
      function (r, c2) { return ((r + c2) & 1) === 0; },
      function (r)     { return (r & 1) === 0; },
      function (r, c2) { return c2 % 3 === 0; },
      function (r, c2) { return (r + c2) % 3 === 0; },
      function (r, c2) { return (((r >> 1) + Math.floor(c2 / 3)) & 1) === 0; },
      function (r, c2) { return ((r * c2) % 2 + (r * c2) % 3) === 0; },
      function (r, c2) { return (((r * c2) % 2 + (r * c2) % 3) & 1) === 0; },
      function (r, c2) { return ((((r + c2) & 1) + (r * c2) % 3) & 1) === 0; }
    ];
    function applyFormat(m, maskId) {
      var fb = FMT_M[maskId];
      for (var i = 0; i <= 5; i++) m[8][i] = (fb >>> (14 - i)) & 1;
      m[8][7] = (fb >>> 8) & 1; m[8][8] = (fb >>> 7) & 1; m[7][8] = (fb >>> 6) & 1;
      for (var i2 = 0; i2 <= 5; i2++) m[5 - i2][8] = (fb >>> (5 - i2)) & 1;
      for (var j2 = 0; j2 < 8; j2++) m[8][N - 1 - j2] = (fb >>> j2) & 1;
      for (var j3 = 0; j3 < 7; j3++) m[N - 1 - j3][8] = (fb >>> (14 - j3)) & 1;
    }
    function penalty(m) {
      var pen = 0, dark = 0;
      for (var r = 0; r < N; r++) {
        var rRun = 1, cRun = 1;
        for (var c2 = 0; c2 < N; c2++) {
          if (m[r][c2]) dark++;
          if (c2 > 0) { if (m[r][c2] === m[r][c2 - 1]) { rRun++; if (rRun === 5) pen += 3; else if (rRun > 5) pen++; } else rRun = 1; }
          if (r > 0) { if (m[r][c2] === m[r - 1][c2]) { cRun++; if (cRun === 5) pen += 3; else if (cRun > 5) pen++; } else cRun = 1; }
          if (r < N - 1 && c2 < N - 1) { var v = m[r][c2]; if (v === m[r][c2 + 1] && v === m[r + 1][c2] && v === m[r + 1][c2 + 1]) pen += 3; }
        }
      }
      pen += Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
      return pen;
    }

    var bestMat = null, bestPen = 1e9;
    for (var mId = 0; mId < 8; mId++) {
      var cand = mat.map(function (row2, r) {
        var out = new Uint8Array(N);
        for (var c2 = 0; c2 < N; c2++) out[c2] = isFn[r][c2] ? row2[c2] : (row2[c2] ^ (masks[mId](r, c2) ? 1 : 0));
        return out;
      });
      applyFormat(cand, mId);
      var sc = penalty(cand);
      if (sc < bestPen) { bestPen = sc; bestMat = cand; }
    }
    return bestMat.map(function (row3) { return Array.from(row3, function (v) { return v === 1; }); });
  }

  function drawQrVectorToJsPdf(doc, url, xMm, yMm, sizeMm, rgb) {
    var matrix = buildLocalQrMatrix(url);
    var N = matrix.length, quiet = 4, cell = sizeMm / (N + quiet * 2);
    var x0 = xMm + quiet * cell, y0 = yMm + quiet * cell;
    doc.setFillColor(255, 255, 255);
    doc.rect(xMm, yMm, sizeMm, sizeMm, "F");
    rgb = rgb || [20, 43, 71];
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
    for (var r = 0; r < N; r++) {
      var c = 0;
      while (c < N) {
        if (!matrix[r][c]) { c++; continue; }
        var start = c;
        while (c < N && matrix[r][c]) c++;
        doc.rect(x0 + start * cell, y0 + r * cell, (c - start) * cell + 0.04, cell + 0.04, "F");
      }
    }
  }
  function getToken() {
    try {
      var raw = localStorage.getItem("bivec:session");
      if (!raw) return "";
      if (raw.charAt(0) === "{") return JSON.parse(raw).token || "";
      return raw;
    } catch (e) { return ""; }
  }
  function getGuestKey() {
    var m = (location.hash || "").match(/key=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : (new URLSearchParams(location.search).get("key") || "");
  }
  function authHeaders() {
    var tok = getToken() || getGuestKey();
    return tok ? { "Authorization": "Bearer " + tok } : {};
  }
  function toast(msg, isErr) {
    var el = document.getElementById("ppToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ppToast";
      el.className = "pp-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = "pp-toast show" + (isErr ? " err" : "");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = "pp-toast"; }, 2600);
  }
  function copyText(txt, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(label || "Enlace copiado"); }).catch(function () { toast("No se pudo copiar", true); });
    } else {
      var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(label || "Enlace copiado"); } catch (e) {}
      ta.remove();
    }
  }

  // Lazy-load jsPDF for Executive Vector PDF A4, Participant Receipt PDF & Printable QR Poster
  var _jsPdfPromise = null;
  function ensureJsPdf() {
    if (global.jspdf && global.jspdf.jsPDF) return Promise.resolve(global.jspdf.jsPDF);
    if (_jsPdfPromise) return _jsPdfPromise;
    _jsPdfPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.integrity = "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"; s.crossOrigin = "anonymous";
      s.async = true;
      s.onload = function () {
        if (global.jspdf && global.jspdf.jsPDF) resolve(global.jspdf.jsPDF);
        else reject(new Error("jsPDF no disponible"));
      };
      s.onerror = function () { _jsPdfPromise = null; reject(new Error("Error cargando jsPDF")); };
      document.head.appendChild(s);
    });
    return _jsPdfPromise;
  }

  function hexToRgb(hex) {
    var h = String(hex || "#142B47").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 20, parseInt(h.slice(2, 4), 16) || 43, parseInt(h.slice(4, 6), 16) || 71];
  }

  // 1-Page Mobile-Friendly PDF A4 Participation Receipt (0-PII) for Employees
  async function downloadParticipantReceiptPdf(cfg) {
    cfg = cfg || {};
    var jsPDF;
    try { jsPDF = await ensureJsPdf(); }
    catch (e) {
      if (global.BivecPsicoReports && global.BivecPsicoReports.downloadParticipationReceiptDocx) {
        global.BivecPsicoReports.downloadParticipationReceiptDocx(cfg);
      }
      return;
    }
    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, M = 18, CW = W - 2 * M;
    var dateStr = cfg.dateStr || new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
    doc.setFillColor(20, 43, 71); doc.rect(0, 0, W, 6, "F");
    doc.setFillColor(15, 118, 110); doc.rect(0, 6, W, 1.5, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(20, 43, 71);
    doc.text("BIVEC | OPEN LAB", M, 20);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(100, 116, 139);
    doc.text("ARQUITECTURA 0-PII · COMPROBANTE DE COBERTURA", W - M, 20, { align: "right" });

    doc.setFillColor(236, 253, 245); doc.setDrawColor(15, 118, 110); doc.setLineWidth(0.5);
    doc.roundedRect(M, 30, CW, 42, 3, 3, "FD");
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(15, 118, 110);
    doc.text("EVALUACIÓN COMPLETADA CORRECTAMENTE", M + 8, 40);
    doc.setFontSize(18); doc.setTextColor(15, 23, 42);
    doc.text("Constancia de Participación Anónima", M + 8, 50);
    doc.setFont("courier", "bold"); doc.setFontSize(16); doc.setTextColor(20, 43, 71);
    doc.text("FOLIO: " + String(cfg.receiptCode || "BVC-LOCAL"), M + 8, 63);

    var y = 84;
    var rows = [
      ["Instrumento oficial", cfg.instrumentLabel || "Evaluación de Riesgo Psicosocial"],
      ["Código de estudio", cfg.studyCode || "Aplicación local"],
      ["Fecha y hora", dateStr],
      ["Organización", cfg.institution || "Centro de trabajo"],
      ["Nombre del participante (opcional al entregar)", "______________________________________________"]
    ];
    rows.forEach(function (r) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(71, 85, 105);
      doc.text(r[0], M, y);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(15, 23, 42);
      doc.text(String(r[1]), M, y + 5.5);
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.25);
      doc.line(M, y + 9, W - M, y + 9);
      y += 15;
    });

    var isMxRec = cfg.suite === "nom035" || /nom-?035/i.test(String(cfg.instrumentLabel || ""));
    doc.setFillColor(248, 250, 252); doc.roundedRect(M, y + 4, CW, 28, 2.5, 2.5, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(20, 43, 71);
    doc.text(isMxRec ? "Garantía de Anonimato (Nueva LFPDPPP 2025 · NOM-035 México):" : "Garantía de Anonimato (LOPDP · AM MDT-2024-196 Ecuador):", M + 5, y + 12);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.3); doc.setTextColor(71, 85, 105);
    var noteLines = doc.splitTextToSize("Este comprobante acredita únicamente que el cuestionario fue completado para medir la cobertura organizacional. El código de folio no tiene ningún vínculo técnico con las respuestas emitidas, las cuales se analizan exclusivamente de forma colectiva (áreas n >= 5).", CW - 10);
    doc.text(noteLines, M + 5, y + 18);

    await savePdfBlob(doc, "Constancia_Participacion_Anonima_" + String(cfg.receiptCode || "BIVEC").replace(/[^A-Za-z0-9_-]/g, "_") + ".pdf");
  }

  // Printable 1-Page A4 QR Poster (100% Local Vector QR — 0 Network Calls, <40 ms, Infinite DPI!)
  async function downloadQrPosterPdf(cfg) {
    cfg = cfg || {};
    if (!cfg.returnBytes) toast("Generando Cartel QR vectorial A4...");
    var jsPDF;
    try { jsPDF = await ensureJsPdf(); }
    catch (e) { if (!cfg.returnBytes) toast("No se pudo cargar generador PDF", true); return null; }

    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, H = 297, M = 18, CW = W - 2 * M;
    var url = cfg.partUrl || "";
    var title = cfg.title || "Evaluación de Riesgo Psicosocial";
    var orgName = cfg.orgName || "Centro de trabajo";
    var instLbl = cfg.instLabel || "";

    doc.setFillColor(20, 43, 71); doc.rect(0, 0, W, 36, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(94, 234, 212);
    doc.text("EVALUACIÓN ORGANIZACIONAL ANÓNIMA (0 PII)", W / 2, 14, { align: "center" });
    doc.setFontSize(20); doc.setTextColor(255, 255, 255);
    doc.text(String(orgName).slice(0, 42), W / 2, 26, { align: "center" });

    doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(20, 43, 71);
    var tL = doc.splitTextToSize(title, CW);
    doc.text(tL, W / 2, 50, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(71, 85, 105);
    doc.text(instLbl, W / 2, 50 + tL.length * 7 + 2, { align: "center" });

    // Local ISO 18004 pure-vector QR (zero third-party API leak, zero firewall failure)
    var qrY = 76, qrSize = 86;
    doc.setDrawColor(20, 43, 71); doc.setLineWidth(0.7);
    doc.roundedRect((W - qrSize - 10) / 2, qrY - 5, qrSize + 10, qrSize + 10, 4, 4, "S");
    try {
      drawQrVectorToJsPdf(doc, url, (W - qrSize) / 2, qrY, qrSize, [20, 43, 71]);
    } catch (e) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(100, 116, 139);
      doc.text("Usa el enlace directo inferior", W / 2, qrY + qrSize / 2, { align: "center" });
    }

    doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(15, 118, 110);
    doc.text("Escanea con la cámara de tu celular", W / 2, qrY + qrSize + 18, { align: "center" });

    doc.setFillColor(248, 250, 252); doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.3);
    doc.roundedRect(M, qrY + qrSize + 25, CW, 16, 2.5, 2.5, "FD");
    doc.setFont("courier", "bold"); doc.setFontSize(9.2); doc.setTextColor(20, 43, 71);
    var uLines = doc.splitTextToSize(url, CW - 10);
    doc.text(uLines, W / 2, qrY + qrSize + 34, { align: "center" });

    var isMxQr = cfg.suite === "nom035" || /nom-?035/i.test(String(instLbl || url || ""));
    var sy = qrY + qrSize + 52;
    var steps = [
      isMxQr
        ? "1. Es 100 % anónimo: no te pedirá nombre, CURP ni correo electrónico (Nueva LFPDPPP 2025)."
        : "1. Es 100 % anónimo: no te pedirá nombre, cédula de identidad ni correo electrónico (LOPDP).",
      "2. Tarda entre 5 y 10 minutos desde cualquier teléfono o computadora.",
      "3. Al finalizar recibirás un folio anónimo (sin vínculo con tus respuestas) para acreditar tu participación.",
      "4. Áreas con menos de 5 personas se protegen automáticamente (supresión estadística)."
    ];
    doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(30, 41, 59);
    steps.forEach(function (stTxt) {
      var sl = doc.splitTextToSize(stTxt, CW - 8);
      doc.text(sl, M + 4, sy);
      sy += sl.length * 5.6 + 3;
    });

    doc.setDrawColor(226, 232, 240); doc.line(M, H - 16, W - M, H - 16);
    doc.setFontSize(8); doc.setTextColor(100, 116, 139);
    doc.text("BIVEC Open Lab · Plataforma abierta de evaluación psicosocial 0-PII · somosbivec.com", W / 2, H - 10, { align: "center" });
    if (cfg.returnBytes) {
      return new Uint8Array(doc.output("arraybuffer"));
    }
    await savePdfBlob(doc, "Cartel_QR_Evaluacion_" + String(cfg.code || "BIVEC").replace(/[^A-Za-z0-9_-]/g, "_") + ".pdf");
    toast("Cartel QR A4 descargado");
    return null;
  }

  // Executive Vector PDF A4 (honest executive summary; returns Uint8Array when returnBytes=true for .zip bundling!)
  async function generateVectorPdf(cfg) {
    // Copia personal: el informe común de BIVEC. El documento del grupo sigue su propio formato legal.
    if (!cfg.isGroup && !cfg.returnBytes && global.BivecInforme && global.BivecInforme.modelos.mdt) {
      var PR = global.BivecPsicoReports || {}, og = cfg.org || {}, B = global.BivecInforme, dd = { res: cfg.res, folio: cfg.folio === "MODO-PRUEBA" ? "" : cfg.folio, nombre: og.workerName, centro: og.name, fecha: cfg.fecha || new Date().toLocaleDateString("es-EC"), acciones: cfg.suite === "mdt58" ? PR.MDT58_DIM_PLAYBOOK : PR.NOM035_DOMAIN_PLAYBOOK };
      var mod = B.modelos[cfg.suite === "mdt58" ? "mdt" : (cfg.isG1 ? "ats" : "nom")](dd), plan = function () {
        if (cfg.pro) return true;
        try {
          var rd = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}");
          if (rd && (rd.plan === "pro" || rd.pro === true)) return true;
          var ent = JSON.parse(localStorage.getItem("bivec:entitlements") || "{}");
          if (ent && (ent.pro_active || ent.plan === "pro")) return true;
        } catch (e) {}
        return false;
      };
      // Quien se evalúa por su cuenta puede editar; quien respondió para su empresa solo ve y guarda su copia.
      if (cfg.editar) { B.abrir(mod, { directo: 1, pro: plan, aviso: toast, alPagar: function () { if (global.BivecPaywall) global.BivecPaywall.open({ trigger: "report_edit" }); } }); return null; }
      if (await B.pdf(mod, {})) toast("PDF descargado");
      return null;
    }
    var jsPDF;
    try { jsPDF = await ensureJsPdf(); }
    catch (e) { if (!cfg.returnBytes) window.print(); return null; }

    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, H = 297, M = 15, CW = W - 2 * M, y = 18;
    var suite = cfg.suite, res = cfg.res, isGroup = !!cfg.isGroup, isG1 = !!cfg.isG1;
    var org = cfg.org || {}, st = cfg.st || {}, folio = cfg.folio || st.code || "BIVEC";
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    var REP = global.BivecPsicoReports || {};

    // Con plan, el documento es de la empresa: su logo arriba y su nombre al pie. Sin plan, la marca BIVEC.
    var logo = null;
    if (cfg.pro && /^data:image\//.test(org.logo || "")) logo = await new Promise(function (ok) { var i = new Image(); i.onload = function () { var k = Math.min(1, 900 / i.width), c = document.createElement("canvas"); c.width = Math.max(1, i.width * k); c.height = Math.max(1, i.height * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); var e = Math.min(52 / c.width, 15 / c.height); ok({ u: c.toDataURL("image/png"), w: c.width * e, h: c.height * e }); }; i.onerror = function () { ok(null); }; i.src = org.logo; });
    function drawMast() {
      doc.setFillColor(20, 43, 71); doc.rect(0, 0, W, 3.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(20, 43, 71);
      if (logo && doc.getNumberOfPages() === 1) {
        doc.addImage(logo.u, "PNG", M, 7, logo.w, logo.h, undefined, "FAST");
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(100, 116, 139); doc.text("Folio: " + String(folio) + "  |  " + dateStr, W - M, 10.5, { align: "right" });
        y = 7 + logo.h + 4; doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(M, y, W - M, y); y += 7; return;
      }
      doc.text(cfg.pro ? doc.splitTextToSize(String(org.name || "Informe de riesgo psicosocial"), 95)[0] : "BIVEC | OPEN LAB", M, 10.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
      doc.text("Folio: " + String(folio) + "  |  " + dateStr, W - M, 10.5, { align: "right" });
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(M, 13, W - M, 13);
      y = 19;
    }
    function ensureSpace(need) { if (y + need > H - 18) { doc.addPage(); drawMast(); } }
    function addHeading(txt) {
      ensureSpace(20); if (y > 34) y += 5;
      doc.setFillColor(15, 118, 110); doc.rect(M, y - 3.8, 1.4, 5.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(20, 43, 71);
      doc.text(txt, M + 3.6, y); y += 6.5;
    }
    function addParagraph(txt, opts) {
      opts = opts || {};
      doc.setFont("helvetica", opts.bold ? "bold" : (opts.italic ? "italic" : "normal"));
      doc.setFontSize(opts.size || 8.8);
      var rgb = opts.color ? hexToRgb(opts.color) : [51, 65, 85];
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      var lines = doc.splitTextToSize(String(txt || ""), CW);
      ensureSpace(lines.length * 4.2 + 3);
      doc.text(lines, M, y); y += lines.length * 4.1 + (opts.after != null ? opts.after : 3);
    }
    function addBanner(txt, bgHex, txtHex) {
      var bg = hexToRgb(bgHex), tc = hexToRgb(txtHex);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8);
      var lines = doc.splitTextToSize(txt, CW - 8);
      var bh = lines.length * 3.9 + 5;
      ensureSpace(bh + 4);
      doc.setFillColor(bg[0], bg[1], bg[2]); doc.roundedRect(M, y - 3.5, CW, bh, 2, 2, "F");
      doc.setTextColor(tc[0], tc[1], tc[2]); doc.text(lines, M + 4, y + 0.5);
      y += bh + 3.5;
    }
    function addKpiStrip(cards) {
      ensureSpace(22);
      var gap = 3, cw = (CW - gap * (cards.length - 1)) / cards.length;
      cards.forEach(function (c, i) {
        var x = M + i * (cw + gap);
        var acc = hexToRgb(c.accent || "#142B47");
        doc.setFillColor(248, 250, 252); doc.setDrawColor(226, 232, 240);
        doc.roundedRect(x, y, cw, 18.5, 1.8, 1.8, "FD");
        doc.setFillColor(acc[0], acc[1], acc[2]); doc.rect(x, y, cw, 1.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.5); doc.setTextColor(100, 116, 139);
        doc.text(String(c.label || "").toUpperCase().slice(0, 22), x + 2.5, y + 5.2);
        var vc = hexToRgb(c.valColor || "#142B47");
        doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(vc[0], vc[1], vc[2]);
        doc.text(String(c.value || "-").slice(0, 18), x + 2.5, y + 11.4);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.7); doc.setTextColor(71, 85, 105);
        doc.text(String(c.sub || "").slice(0, 26), x + 2.5, y + 16);
      });
      y += 23;
    }
    function addBars(items) {
      items.forEach(function (it) {
        ensureSpace(11);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(15, 23, 42);
        doc.text(String(it.label || "").slice(0, 56), M, y);
        var bc = hexToRgb(it.color || "#142B47");
        doc.setTextColor(bc[0], bc[1], bc[2]);
        doc.text(String(it.badge || ""), W - M, y, { align: "right" });
        y += 2;
        doc.setFillColor(241, 245, 249); doc.roundedRect(M, y, CW, 3.5, 1.1, 1.1, "F");
        var ratio = Math.max(0.02, Math.min(1, (Number(it.value) || 0) / Math.max(1, Number(it.max) || 1)));
        doc.setFillColor(bc[0], bc[1], bc[2]); doc.roundedRect(M, y, Math.max(3, ratio * CW), 3.5, 1.1, 1.1, "F");
        if (it.cutRatio != null && it.cutRatio > 0 && it.cutRatio <= 1) {
          var cx = M + it.cutRatio * CW;
          doc.setDrawColor(220, 38, 38); doc.setLineWidth(0.5); doc.line(cx, y - 0.7, cx, y + 4.2);
        }
        y += 7.2;
      });
    }
    function addTable(headers, rows, widths) {
      var sumW = widths.reduce(function (a, b) { return a + b; }, 0);
      var cols = widths.map(function (w) { return (w / sumW) * CW; });
      function drawHeader() {
        ensureSpace(9);
        doc.setFillColor(241, 245, 249); doc.rect(M, y - 4, CW, 6.8, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(20, 43, 71);
        var cx = M;
        headers.forEach(function (h, i) { doc.text(String(h), cx + 1.5, y + 0.5); cx += cols[i]; });
        y += 4.5;
      }
      drawHeader();
      rows.forEach(function (r) {
        doc.setFont("helvetica", "normal"); doc.setFontSize(7.9);
        var cellLines = r.map(function (val, i) {
          var txt = (val && typeof val === "object") ? String(val.t || "") : String(val == null ? "" : val);
          return doc.splitTextToSize(txt, Math.max(10, cols[i] - 3));
        });
        var maxL = Math.max.apply(null, cellLines.map(function (l) { return l.length; }));
        var rh = Math.max(5.6, maxL * 3.7 + 2.2);
        if (y + rh > H - 18) { doc.addPage(); drawMast(); drawHeader(); }
        var cx = M;
        r.forEach(function (val, i) {
          var isObj = val && typeof val === "object";
          if (isObj && val.fill) { var fc = hexToRgb(val.fill); doc.setFillColor(fc[0], fc[1], fc[2]); doc.rect(cx, y - 1.5, cols[i], rh, "F"); }
          var tc = (isObj && val.color) ? hexToRgb(val.color) : [30, 41, 59];
          doc.setFont("helvetica", (isObj && val.bold) ? "bold" : "normal");
          doc.setTextColor(tc[0], tc[1], tc[2]);
          doc.text(cellLines[i], cx + 1.5, y + 2);
          cx += cols[i];
        });
        doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.2);
        doc.line(M, y + rh - 1.5, W - M, y + rh - 1.5);
        y += rh;
      });
      y += 3;
    }

    drawMast();
    var titleTxt = suite === "nom035"
      ? (isG1 ? (isGroup ? "Resumen Ejecutivo Anónimo · Guía I ATS (NOM-035)" : "Dictamen Clínico de Tamizaje · Guía I ATS (NOM-035)") : "Resumen Ejecutivo Gerencial · NOM-035-STPS-2018")
      : "Resumen Ejecutivo Gerencial · Ecuador MDT-58 (SUT 2026)";
    doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(20, 43, 71);
    var tLines = doc.splitTextToSize(titleTxt, CW);
    doc.text(tLines, M, y); y += tLines.length * 6.2 + 1;
    addParagraph((st.title || folio) + (org.name ? ("  |  " + org.name) : "") + (isGroup ? ("  |  n = " + res.n) : "  |  Autoevaluación / Individual"), { size: 8.8, color: "#475569", after: 3 });
    if (!isG1) {
      var bannerMain = suite === "nom035"
        ? "RESUMEN EJECUTIVO PARA DIRECCIÓN (PDF A4): Para inspección formal STPS (Numeral 7.7 incisos a-h, Programa 8.4 y Acta 7.8), utiliza el Documento Maestro editable en Word (.docx) incluido en la Carpeta NOM-035 (.zip)."
        : "RESUMEN EJECUTIVO PARA DIRECCIÓN (PDF A4): Para inspección formal MDT/SUT Ecuador (9 secciones, Matriz Cualitativa 28.1, PEDVAL y firmas D.E. 255 / SISAT), utiliza el Documento Maestro editable en Word (.docx) incluido en la Carpeta SUT (.zip).";
      addBanner(
        isGroup
          ? bannerMain
          : "RESUMEN PERSONAL / MODO PRUEBA (n = 1): Documento de autoevaluación individual sin validez como informe colectivo empresarial.",
        "#EEF3F9", "#142B47"
      );
    }

    if (suite === "nom035" && isG1 && !isGroup) {
      addBanner("CONFIDENCIAL · DATOS SENSIBLES DE SALUD (NUEVA LFPDPPP 2025 / NOM-004-SSA3-2012): Resguardo exclusivo por servicio médico o psicólogo.", "#FEE2E2", "#991B1B");
      addKpiStrip([
        { label: "Folio", value: folio, sub: dateStr },
        { label: "Exposición Secc. I", value: res.sections.I + " / 6", sub: res.sections.I >= 1 ? "Activa II-IV" : "Sin exposición", accent: res.sections.I >= 1 ? "#DC2626" : "#0F766E" },
        { label: "Umbrales DOF", value: String((res.triggers && res.triggers.length) || 0), sub: "II>=1 · III>=3 · IV>=2", accent: res.requiresClinicalReferral ? "#DC2626" : "#0F766E" },
        { label: "Dictamen Num. 5.5", value: res.requiresClinicalReferral ? "CANALIZAR" : "PREVENTIVO", sub: res.requiresClinicalReferral ? "Valoración clínica" : "Sin canalización", accent: res.requiresClinicalReferral ? "#DC2626" : "#0F766E", valColor: res.requiresClinicalReferral ? "#DC2626" : "#0F766E" }
      ]);
      addParagraph(res.summary, { size: 8.6 });
      addHeading("1. Umbrales Oficiales por Sección (línea roja = corte DOF)");
      addBars([
        { label: "Sección I · Evento traumático severo (filtro >= 1)", value: res.sections.I, max: 6, cutRatio: 1 / 6, color: res.sections.I >= 1 ? "#DC2626" : "#0F766E", badge: res.sections.I + " / 6" },
        { label: "Sección II · Recuerdos persistentes (umbral >= 1)", value: res.sections.II, max: 2, cutRatio: 1 / 2, color: (!res.stoppedEarly && res.sections.II >= 1) ? "#DC2626" : "#0F766E", badge: res.sections.II + " / 2" },
        { label: "Sección III · Evitación (umbral >= 3)", value: res.sections.III, max: 7, cutRatio: 3 / 7, color: (!res.stoppedEarly && res.sections.III >= 3) ? "#DC2626" : "#0F766E", badge: res.sections.III + " / 7" },
        { label: "Sección IV · Afectación último mes (umbral exacto >= 2)", value: res.sections.IV, max: 5, cutRatio: 2 / 5, color: (!res.stoppedEarly && res.sections.IV >= 2) ? "#DC2626" : "#0F766E", badge: res.sections.IV + " / 5" }
      ]);
      if (res.itemized && res.itemized.length) {
        addHeading("2. Auditoría Completa de los 20 Reactivos Oficiales");
        addTable(["Secc.", "#", "Reactivo oficial NOM-035 Guía I", "Resp."], res.itemized.map(function (it) {
          return [it.section, String(it.n), it.text, it.yes ? { t: "SÍ", fill: "#FEE2E2", color: "#991B1B", bold: true } : { t: "No", color: "#64748B" }];
        }), [14, 10, 136, 20]);
      }
    } else if (suite === "nom035" && isG1 && isGroup) {
      var isG1Sup = res.n < 5;
      if (isG1Sup) {
        addBanner("PROTECCIÓN NUEVA LFPDPPP 2025 ACTIVA (n = " + res.n + " < 5): Se suprimen conteos de exposición, canalización y áreas para evitar reidentificación en grupos menores a 5 personas.", "#FEE2E2", "#991B1B");
      }
      addKpiStrip([
        { label: "Evaluados (n)", value: String(res.n), sub: isG1Sup ? "Piloto n < 5 (LFPDPPP)" : "Guía I ATS" },
        { label: "Expuestos Secc. I", value: isG1Sup ? "Protegido (n<5)" : String(res.exposedCount), sub: isG1Sup ? "Supresión k >= 5" : ((res.exposedPct || 0) + " % del grupo"), accent: "#CA8A04" },
        { label: "Canalización 5.5", value: isG1Sup ? "Protegido (n<5)" : String(res.referralCount), sub: isG1Sup ? "Ver Bóveda Clínica" : (res.referralPct + " % positivos"), accent: (!isG1Sup && res.referralCount > 0) ? "#DC2626" : "#0F766E", valColor: (!isG1Sup && res.referralCount > 0) ? "#DC2626" : "#0F766E" }
      ]);
      if (!isG1Sup && res.areas && res.areas.length) {
        addHeading("Distribución Anónima por Área (n >= 5)");
        addTable(["Área", "n", "Expuestos", "Canalización", "% Pos."], res.areas.map(function (a) {
          return a.suppressed ? [a.area, "-", a.note, "-", "-"] : [a.area, String(a.n), String(a.exposedCount), String(a.referralCount), a.referralPct + " %"];
        }), [64, 16, 32, 36, 32]);
      }
    } else if (suite === "nom035") {
      var cVal = isGroup ? res.cFinalMean.toFixed(1).replace(".", ",") : String(res.cFinal);
      var hiD = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto"; }).length;
      var isMxSupPdf = isGroup && res.n < 5;
      var popPdfMx = Math.max(isGroup ? res.n : 1, Number(org.totalWorkers) || (isGroup ? res.n : 1));
      var mxTierPdf = (REP && REP.resolveMexicoComplianceTier) ? REP.resolveMexicoComplianceTier(popPdfMx, res.guide, isGroup ? res.n : 1) : null;
      if (isMxSupPdf) {
        addBanner("PROTECCIÓN LFPDPPP ACTIVA (n = " + res.n + " < 5) · MUESTRA INSUFICIENTE PARA ANONIMATO k >= 5: PROHIBIDO SU USO EN AUDITORÍA STPS / LFPDPPP. Se suprimen áreas y porcentajes individuales para impedir reidentificación (Nueva LFPDPPP 2025).", "#FEE2E2", "#991B1B");
      } else if (isGroup && mxTierPdf && mxTierPdf.alertMsg) {
        addBanner("ADVERTENCIA STPS: " + mxTierPdf.alertMsg, "#FEE2E2", "#991B1B");
      }
      addKpiStrip([
        { label: isGroup ? "Evaluados / Mín." : "Modalidad", value: isGroup ? (res.n + " / " + (mxTierPdf && mxTierPdf.minRequired ? mxTierPdf.minRequired : popPdfMx)) : "Individual", sub: isMxSupPdf ? "Piloto n < 5 (LFPDPPP)" : (res.title || res.guide) },
        { label: "Calificación C_final", value: cVal, sub: "Máx. " + (res.guide === "g2" ? "184" : "288") + " pts DOF", accent: "#0F766E" },
        { label: "Nivel de Riesgo DOF", value: (res.levelLabel || "").toUpperCase(), sub: "Vigencia: 2 años", accent: res.color, valColor: res.color },
        { label: "Dominios Alto/MA", value: hiD + " / " + (res.domains || []).length, sub: "Capítulo 8 STPS", accent: hiD > 0 ? "#DC2626" : "#0F766E", valColor: hiD > 0 ? "#DC2626" : "#0F766E" }
      ]);
      addParagraph("Criterio oficial DOF: " + (res.action || ""), { bold: true, size: 8.5 });
      addHeading("1. Perfil Priorizado por Dominios (mayor a menor riesgo)");
      var sDoms = (res.domains || []).slice().sort(function (a, b) {
        return isGroup ? (b.highRiskPct - a.highRiskPct || b.mean - a.mean) : ((b.score / Math.max(1, b.max)) - (a.score / Math.max(1, a.max)));
      });
      addBars(sDoms.map(function (d) {
        var mx = d.max || 40;
        var val = isGroup ? d.mean : d.score;
        return { label: d.name, value: val, max: mx, color: d.color, badge: (isGroup ? val.toFixed(1).replace(".", ",") : val) + "/" + mx + " · " + d.levelLabel };
      }));
      addHeading("2. Resumen Oficial por Categorías");
      var showPctPdfMx = isGroup && !isMxSupPdf;
      addTable(showPctPdfMx ? ["Categoría NOM-035", "Promedio", "Nivel", "% Alto/MA"] : ["Categoría NOM-035", isGroup ? "Promedio" : "Puntaje", "Nivel"], (res.categories || []).map(function (c) {
        var lvlCell = { t: c.levelLabel, fill: c.bg, color: c.textColor || c.color, bold: true };
        return showPctPdfMx ? [c.name, c.mean.toFixed(2).replace(".", ","), lvlCell, c.highRiskPct + " %"] : [c.name, isGroup ? c.mean.toFixed(2).replace(".", ",") : (c.score + " / " + c.max), lvlCell];
      }), showPctPdfMx ? [92, 26, 36, 26] : [108, 30, 42]);
      if (isGroup && !isMxSupPdf && res.areas && res.areas.length) {
        addHeading("3. Desglose por Área (confidencialidad n >= 5 y supresión anti-sustracción)");
        addTable(["Área", "n", "Promedio", "Nivel", "% Alto/MA"], res.areas.map(function (a) {
          return a.suppressed ? [a.area, "-", a.note || "Protegido (n < 5)", "-", "-"] : [a.area, String(a.n), a.mean.toFixed(1).replace(".", ","), { t: a.levelLabel, color: a.color, bold: true }, a.highRiskPct + " %"];
        }), [62, 16, 38, 38, 26]);
      } else if (isMxSupPdf) {
        addParagraph("Desglose por área suprimido automáticamente conforme a la Nueva LFPDPPP 2025 (muestra global n = " + res.n + " < 5).", { italic: true, size: 8.1, color: "#64748B" });
      }
      var pbNom = REP.NOM035_DOMAIN_PLAYBOOK || {};
      var critN = sDoms.filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
      addHeading("4. Focos Prioritarios de Intervención (Numerales 8.4 y 8.5)");
      (critN.length ? critN : sDoms.slice(0, 3)).forEach(function (d) {
        var p = pbNom[d.name] || {};
        addParagraph(d.name + " [" + d.levelLabel + "]: " + (p.n1 || "") + (p.n2 ? (" | 2do Nivel: " + p.n2) : ""), { size: 8.2, after: 2.4 });
      });
    } else {
      var gSc = isGroup ? res.global.avg.toFixed(1).replace(".", ",") : String(res.total);
      var gBd = isGroup ? res.global.band : res.band;
      var isEcSup = isGroup && res.n < 5;
      var subdimsEc = res.subdimensionsD8 || [];
      var pedCrit = subdimsEc.filter(function (s) { return s.pedvalLevel === "critical" || (s.pedvalLevel == null && s.protocolAlert); }).length;
      var pedPrev = subdimsEc.filter(function (s) { return s.pedvalLevel === "preventive"; }).length;
      var pedValTxt = pedCrit > 0 ? (pedCrit + " / 3 Crít.") : (pedPrev > 0 ? (pedPrev + " / 3 Prev.") : "0 / 3");
      var pedSubTxt = pedCrit > 0 ? "Activar MDT-2025-102" : (pedPrev > 0 ? "3 subdim. · 0% desfav." : "3 subdim. acoso D8");
      var pedCol = pedCrit > 0 ? "#DC2626" : (pedPrev > 0 ? "#B45309" : "#0F766E");

      if (isEcSup) {
        addBanner("PROTECCIÓN LOPDP ACTIVA (n = " + res.n + " < 5) · MUESTRA INSUFICIENTE PARA ANONIMATO k >= 5 (SIMULACIÓN / PILOTO): PROHIBIDO SU USO EN AUDITORÍA SUT/LOPDP. Se suprimen áreas y porcentajes individuales para impedir reidentificación (Res. SPDP-SPD-2026-0055-R).", "#FEE2E2", "#991B1B");
      }
      addKpiStrip([
        { label: isGroup ? "Evaluados (n)" : "Modalidad", value: isGroup ? String(res.n) : "Individual", sub: isEcSup ? "Piloto n < 5 (LOPDP)" : "Ecuador MDT-58 (2026)" },
        { label: "Puntaje Global", value: gSc + " / 232", sub: "Más puntaje, menos riesgo", accent: "#0F766E" },
        { label: "Clasificación MDT", value: gBd.label.toUpperCase(), sub: "Vigencia SUT: 12 meses", accent: gBd.color, valColor: gBd.color },
        { label: "Semáforo PEDVAL", value: pedValTxt, sub: pedSubTxt, accent: pedCol, valColor: pedCol }
      ]);
      addHeading("1. Las 8 Dimensiones Oficiales MDT (mayor a menor riesgo)");
      var sDims = (res.dimensions || []).slice().sort(function (a, b) {
        return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
      });
      addBars(sDims.map(function (d) {
        var val = isGroup ? d.avg : d.score;
        return { label: d.code + ". " + d.name, value: val, max: d.max, color: d.band.color, badge: (isGroup ? val.toFixed(1).replace(".", ",") : val) + "/" + d.max + " · " + d.band.label };
      }));
      addHeading("2. Dimensión 8 · Subdimensiones y Semáforo PEDVAL (3 niveles)");
      addTable(["Subdimensión (D8)", isGroup ? "Prom." : "Pts", "Nivel", "Estado PEDVAL (MDT-2025-102)"], subdimsEc.map(function (sd) {
        var pedCell = sd.pedvalLevel === "critical" || (sd.pedvalLevel == null && sd.protocolAlert)
          ? { t: "ACTIVAR PEDVAL (Crítica)", fill: "#FEE2E2", color: "#991B1B", bold: true }
          : (sd.pedvalLevel === "preventive"
              ? { t: "Alerta Preventiva (0% desfav.)", fill: "#FEF9C3", color: "#854D0E", bold: true }
              : (sd.isPedval ? { t: "Seguimiento preventivo", fill: "#DCFCE7", color: "#166534" } : "Vigilancia IPER / SISAT"));
        return [
          sd.name, isGroup ? sd.avg.toFixed(1).replace(".", ",") : (sd.score + "/" + sd.max),
          { t: sd.band.label, fill: sd.band.bg, color: sd.band.color, bold: true },
          pedCell
        ];
      }), [68, 20, 34, 58]);
      if (isGroup && !isEcSup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
        addHeading("3. Resultados por Área para Matriz IPER (LOPDP n >= 5)");
        var aRows = (res.areas || []).map(function (a) {
          return [a.area, String(a.n), a.avg.toFixed(1).replace(".", ","), { t: a.band.label, color: a.band.color, bold: true }, a.pctAlto + " %"];
        }).concat((res.suppressedAreas || []).map(function (s) {
          return [s.area, "-", s.note || "Protegido LOPDP (n < 5)", "-", "-"];
        }));
        addTable(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], aRows, [62, 16, 40, 36, 26]);
      } else if (isEcSup) {
        addParagraph("Sección de áreas IPER suprimida automáticamente conforme a LOPDP y Res. SPDP-SPD-2026-0055-R (muestra global n = " + res.n + " < 5).", { italic: true, size: 8.1, color: "#64748B" });
      }
      var pbM = REP.MDT58_DIM_PLAYBOOK || {};
      var critM = sDims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
      addHeading("4. Focos IPER (D.E. 255) y Plan en 3 Niveles (Anexo 3 SUT)");
      (critM.length ? critM : sDims.slice(0, 3)).forEach(function (d) {
        var p = pbM[d.code] || {};
        addParagraph(d.code + ". " + d.name + " [" + d.band.label + "]: " + (p.p1 || "") + (p.p2 ? (" | 2a: " + p.p2) : ""), { size: 8.2, after: 2.4 });
      });
    }

    var pageCount = doc.getNumberOfPages();
    for (var pi = 1; pi <= pageCount; pi++) {
      doc.setPage(pi);
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3); doc.line(M, H - 13, W - M, H - 13);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(100, 116, 139);
      doc.text(cfg.pro ? "Documento confidencial · Resultados del grupo, sin datos de personas" : "BIVEC Open Lab · Arquitectura 0-PII · somosbivec.com", M, H - 8.5);
      if (cfg.muestra && global.BivecInforme) global.BivecInforme.marcaAgua(doc);
      doc.text("Página " + pi + " de " + pageCount, W - M, H - 8.5, { align: "right" });
    }
    if (cfg.returnBytes) {
      return new Uint8Array(doc.output("arraybuffer"));
    }
    var fname = (suite === "nom035" ? (isG1 ? "NOM035_Guia1_ATS_" : "NOM035_Resumen_Ejecutivo_") : "Ecuador_MDT58_Resumen_Ejecutivo_") + String(folio).replace(/[^A-Za-z0-9_-]/g, "_") + ".pdf";
    if (await savePdfBlob(doc, fname)) toast("PDF descargado");
    return null;
  }

  var REFRESH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
  var GEAR_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>';

  async function mount(opts) {
    var suite = opts.suite;
    var code = opts.code;
    var rootEl = opts.rootEl;
    document.body.classList.add("psico-panel-mode");

    if (!document.getElementById("ppMiniHdr")) {
      var hdr = document.createElement("header");
      hdr.id = "ppMiniHdr";
      hdr.className = "pp-mini-hdr";
      hdr.innerHTML = '<div class="pp-mini-hdr-in"><a class="pp-brand" href="' + (getToken() ? '/app/' : '/') + '"><strong>BIVEC</strong><span>Open Lab</span></a><a class="pp-btn pp-btn-ghost pp-btn-sm" href="/app/">Mi cuenta</a></div>';
      document.body.insertBefore(hdr, document.body.firstChild);
    }

    var state = {
      summary: null,
      exp: null,
      tab: "resumen",
      respFilter: "all",
      respSearch: "",
      drillIdx: null,
      orgForm: {},
      areasList: []
    };

    function loadLocalMeta() {
      try { return JSON.parse(localStorage.getItem("bivec:org_meta:" + code) || "{}"); } catch (e) { return {}; }
    }
    function saveLocalMeta(obj) {
      try { localStorage.setItem("bivec:org_meta:" + code, JSON.stringify(obj || {})); } catch (e) {}
    }

    function renderSkeleton() {
      rootEl.innerHTML =
        '<div class="pp-wrap">' +
          '<div class="pp-top-bar"><a class="pp-back" href="/app/">← Mis evaluaciones</a></div>' +
          '<div class="pp-card"><div style="height:22px;width:55%;background:#e2e8f0;border-radius:6px;margin-bottom:12px;"></div><div style="height:14px;width:85%;background:#f1f5f9;border-radius:6px;margin-bottom:8px;"></div><div style="height:14px;width:68%;background:#f1f5f9;border-radius:6px;"></div></div>' +
        '</div>';
    }

    async function fetchAll() {
      renderSkeleton();
      var hdrs = authHeaders();
      try {
        var rSum = await fetch(API + "/api/studies/" + encodeURIComponent(code) + "/summary", { headers: hdrs });
        var dSum = await rSum.json().catch(function () { return {}; });
        if (!rSum.ok || !dSum.ok) {
          rootEl.innerHTML = '<div class="pp-wrap"><div class="pp-card"><h1 class="pp-h1">Inicia sesión para ver este informe</h1><p class="pp-sub">' + esc(dSum.error || "Este panel es privado y requiere sesión activa en Mi cuenta.") + '</p><a class="pp-btn pp-btn-pri" href="/app/">Entrar a Mi cuenta →</a></div></div>';
          return;
        }
        var rExp = await fetch(API + "/api/studies/" + encodeURIComponent(code) + "/export", { headers: hdrs });
        var dExp = await rExp.json().catch(function () { return { ok: false, rows: [] }; });
        state.summary = dSum;
        state.exp = dExp;
        var st = dSum.study || {};
        var wsDef = dSum.workspace_defaults || {};
        var srvExtra = st.extra || (dExp.study && dExp.study.extra) || {};
        var srvMeta = srvExtra.org_meta || {};
        var locMeta = loadLocalMeta();
        state.areasList = Array.isArray(srvExtra.areas_list) ? srvExtra.areas_list : [];
        state.orgForm = Object.assign({
          name: st.institution || wsDef.institution || wsDef.clinic || "",
          evaluator: st.report_evaluator || wsDef.evaluator || "",
          logo: wsDef.logo || (function(){ try { return localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e){ return ""; } })(),
          rfc: "", imssReg: "", address: "", activity: "", activitiesDesc: "", cedula: "",
          evaluatorRole: "", cshRep: "", buzon: "", budgetMxn: "",
          ruc: "", city: "", ciiu: "", activityRisk: "medio",
          psychologist: "", psychologistReg: "", doctor: "", doctorReg: "",
          evaluatorReg: "", legalRep: "", delegate: "", delegateAlternate: "",
          committeePresident: "", committeeSecretary: "", sutBudget: "",
          totalWorkers: 0
        }, locMeta, srvMeta);
        if (!state.orgForm.name) state.orgForm.name = st.institution || wsDef.clinic || "";
        if (!state.orgForm.evaluator) state.orgForm.evaluator = st.report_evaluator || wsDef.evaluator || "";
        render();
        preloadJsPdf();
      } catch (e) {
        rootEl.innerHTML = '<div class="pp-wrap"><div class="pp-card"><h1 class="pp-h1">Error de conexión</h1><p class="pp-sub">No se pudo conectar con api.somosbivec.com. Intenta recargar.</p><button type="button" class="pp-btn pp-btn-pri" onclick="location.reload()">Reintentar</button></div></div>';
      }
    }

    function buildShareUrls(st) {
      var instId = st.instrument_id || (suite === "nom035" ? "nom035-g2-mx-1.0" : "mdt-rps-58-ec-1.0");
      var gParam = instId === "nom035-g1-mx-1.0" ? "&guia=g1" : (instId === "nom035-g3-mx-1.0" ? "&guia=g3" : (instId === "nom035-g2-mx-1.0" ? "&guia=g2" : ""));
      var base = suite === "nom035" ? (location.origin + "/test-nom-035/") : (location.origin + "/test-riesgo-psicosocial-ecuador/");
      var isInd = /^IND-/i.test(st.code);
      var partUrl = isInd
        ? (base + "?estudio=" + encodeURIComponent(st.code) + "&pid=" + encodeURIComponent(st.code.replace(/^IND-/i, "")) + gParam)
        : (base + "?estudio=" + encodeURIComponent(st.code) + gParam);
      var directUrl = partUrl + "&directo=1";
      var label = INST_LABEL[instId] || instId;
      var waUrl = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace confidencial y anónimo para completar " + label + ": " + partUrl);
      return { partUrl: partUrl, directUrl: directUrl, waUrl: waUrl, label: label, instId: instId, isInd: isInd };
    }

    function decodeRows(instId, rows) {
      if (suite === "nom035") {
        var NOM = global.BivecNOM035;
        var g = instId === "nom035-g1-mx-1.0" ? "g1" : (instId === "nom035-g3-mx-1.0" ? "g3" : "g2");
        return (rows || []).map(function (r, idx) {
          var dec = NOM.decodeCompactRow(instId, r.responses_120, r.scores_json);
          var sc = null;
          try {
            sc = g === "g1" ? NOM.scoreGuia1(dec.answers) : (g === "g2" ? NOM.scoreGuia2(dec.responses, dec.filters) : NOM.scoreGuia3(dec.responses, dec.filters));
          } catch (e) {}
          return { raw: r, idx: idx, area: dec.area || "General", decoded: dec, scored: sc, flagged: r.normative_tier === "quarantine" || (sc && sc.validity && sc.validity.flagged) };
        }).filter(function (x) { return !!x.scored; });
      } else {
        var MDT = global.BivecMDT58;
        return (rows || []).map(function (r, idx) {
          var dec = MDT.decodeCompactRow(r.responses_120, r.scores_json);
          if (!dec) return null;
          var sc = null;
          try { sc = MDT.scoreIndividual(dec.responses); } catch (e) {}
          return sc ? { raw: r, idx: idx, area: dec.area || "General", decoded: dec, scored: sc, flagged: r.normative_tier === "quarantine" || !sc.validity.ok } : null;
        }).filter(Boolean);
      }
    }

    function renderTopBar(backHref, backLabel, onBackClick) {
      var backEl = onBackClick
        ? '<button type="button" class="pp-back" id="ppBackBtn">' + esc(backLabel) + '</button>'
        : '<a class="pp-back" href="' + esc(backHref) + '">' + esc(backLabel) + '</a>';
      return '<div class="pp-top-bar">' + backEl +
        '<div class="pp-top-icons">' +
          '<button type="button" class="pp-icon-btn" id="ppRefreshBtn" title="Actualizar">' + REFRESH_SVG + '</button>' +
          '<button type="button" class="pp-icon-btn" id="ppGearBtn" title="Ajustes, áreas y datos del informe">' + GEAR_SVG + '</button>' +
        '</div></div>';
    }

    function render() {
      var st = state.summary.study || {};
      var urls = buildShareUrls(st);
      var isG1 = urls.instId === "nom035-g1-mx-1.0";
      var items = decodeRows(urls.instId, (state.exp && state.exp.rows) || []);

      // 1. Individual view ONLY for legacy IND-* studies OR clinical drill-down inside Guía I ATS!
      if (urls.isInd && items.length > 0) {
        renderIndividualView(st, urls, items[0], false);
        return;
      }
      if (!urls.isInd && isG1 && state.drillIdx != null && items[state.drillIdx]) {
        renderIndividualView(st, urls, items[state.drillIdx], true);
        return;
      }

      if (urls.isInd && items.length === 0) {
        renderPendingInd(st, urls);
        return;
      }

      renderGroupView(st, urls, items);
    }

    function renderPendingInd(st, urls) {
      // Ya respondió, pero el servidor no muestra resultados laborales de menos de 5 personas: decirlo, en vez de «Pendiente».
      var ya = Number((state.summary && state.summary.kpi && state.summary.kpi.total_n) || (state.exp && state.exp.exported_n) || 0);
      rootEl.innerHTML =
        '<div class="pp-wrap">' +
          renderTopBar("/app/", "← Mis evaluaciones", false) +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span>' +
              '<button type="button" id="ppToggleOpen" class="pp-status-btn ' + (st.is_open ? '' : 'closed') + '"><span class="pp-status-dot"></span>' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</button></div>' +
            '<h1 class="pp-h1">' + esc(st.title || st.code) + '</h1>' +
            '<p class="pp-sub">Evaluación individual · ' + (ya ? 'Ya respondió' : 'Pendiente de respuesta') + ' (' + esc(st.code) + ')</p>' +
            (ya ? '<div>' : '<div class="pp-actions">' +
              '<a class="pp-btn pp-btn-pri" href="' + esc(urls.directUrl) + '">▶ Aplicar aquí</a>' +
              '<a class="pp-btn pp-btn-soft" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
              '<button type="button" class="pp-btn pp-btn-ghost" id="ppCopyLink">Copiar enlace</button>') +
            '</div>' +
          '</div>' +
          '<div class="pp-card"><p class="pp-sub" style="margin:0;">' + (ya ? 'La respuesta está guardada, pero su resultado no se muestra aquí. En los tests de trabajo hacen falta <strong>al menos 5 respuestas</strong>, para que nadie pueda ser identificado. Si quieres ver resultados, aplica este test a un grupo.' : 'El resultado aparece aquí en cuanto se complete esta evaluación.') + '</p></div>' +
        '</div>';
      wireCommonControls(st, urls);
    }

    // =========================================================================
    // CLINICAL INDIVIDUAL VIEW (Guía I ATS Clinical Vault & Legacy IND-* Only)
    // =========================================================================
    function renderIndividualView(st, urls, item, fromGroup) {
      var res = item.scored;
      var REP = global.BivecPsicoReports;
      var audit = Object.assign({}, (state.summary && state.summary.consent_audit) || {}, (state.exp && state.exp.consent_audit) || {});
      var folio = fromGroup ? (st.code + " · #" + (item.idx + 1)) : st.code;
      var localName = (res.guide === "g1" && global.BivecLocalRoster && item.raw.participant_code) ? global.BivecLocalRoster.getName(item.raw.participant_code) : "";
      var orgData = Object.assign({}, state.orgForm, { folio: folio, workerName: localName || (fromGroup ? "" : (st.title || "").replace(/^Evaluación\s+/i, "")) });
      var html = '<div class="pp-wrap">' + renderTopBar("/app/", fromGroup ? "← Volver al panel grupal" : "← Mis evaluaciones", fromGroup);

      if (suite === "nom035" && res.guide === "g1") {
        var isPos = res.requiresClinicalReferral;
        var vBg = isPos ? "#fef2f2" : (res.stoppedEarly ? "#f0f9ff" : "#fffbeb");
        var vCol = isPos ? "#dc2626" : (res.stoppedEarly ? "#0284c7" : "#ca8a04");
        var secBars = [
          { lbl: "Sección I · Acontecimiento traumático severo", v: res.sections.I, max: 6, cut: 1, note: "Filtro: >= 1 activa Secc. II-IV" },
          { lbl: "Sección II · Recuerdos persistentes (último mes)", v: res.sections.II, max: 2, cut: 1, note: "Umbral clínico: >= 1" },
          { lbl: "Sección III · Evitación (último mes)", v: res.sections.III, max: 7, cut: 3, note: "Umbral clínico: >= 3" },
          { lbl: "Sección IV · Afectación (último mes)", v: res.sections.IV, max: 5, cut: 2, note: "Umbral clínico exacto DOF: >= 2" }
        ].map(function (s) {
          var pct = Math.round((s.v / s.max) * 100);
          var cutPct = Math.round((s.cut / s.max) * 100);
          var over = (s.lbl.indexOf("Sección I ") === 0) ? (s.v >= s.cut) : (!res.stoppedEarly && s.v >= s.cut);
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + s.lbl + '</span><span><strong>' + s.v + ' / ' + s.max + '</strong> · <span style="color:' + (over ? '#dc2626' : '#64748b') + ';">' + s.note + '</span></span></div>' +
            '<div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + (over ? '#dc2626' : '#0f766e') + ';"></div><div class="pp-cutoff-mark" style="left:' + cutPct + '%;" title="Umbral DOF"></div></div></div>';
        }).join("");
        var itemRows = (res.itemized || []).map(function (it) {
          var badge = it.yes ? '<span class="pp-pill danger">SÍ</span>' : '<span class="pp-pill" style="background:#f1f5f9;color:#64748b;">No</span>';
          return '<tr><td><strong>' + it.section + '</strong></td><td>' + it.n + '</td><td>' + esc(it.text) + '</td><td style="text-align:center;">' + badge + '</td></tr>';
        }).join("");

        html +=
          '<div class="pp-scope-banner conf"><strong>BÓVEDA CLÍNICA CONFIDENCIAL (NUEVA LFPDPPP 2025 / NOM-004-SSA3-2012):</strong> Custodia exclusiva del médico ocupacional o psicólogo clínico. Generar Carta de Canalización únicamente para casos positivos (Numeral 5.5).</div>' +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span><span class="pp-pill ' + (isPos ? 'danger' : 'ok') + '">' + (isPos ? '● Requiere valoración clínica' : '● Sin canalización clínica') + '</span></div>' +
            '<h1 class="pp-h1">' + esc(st.title || folio) + '</h1>' +
            '<p class="pp-sub">Folio: <strong>' + esc(folio) + '</strong> · Fecha: ' + fmtDate(item.raw.created_at) + '</p>' +
            '<div class="pp-actions">' +
              '<button type="button" id="ppIndDocx" class="pp-btn pp-btn-pri">Descargar Dictamen + Carta Canalización (.docx)</button>' +
              '<button type="button" id="ppIndPrint" class="pp-btn pp-btn-soft">Descargar PDF A4</button>' +
              '<button type="button" id="ppIndConsent" class="pp-btn pp-btn-ghost">Consentimiento</button>' +
            '</div>' +
          '</div>' +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + vBg + ';border-color:' + vCol + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:' + vCol + ';letter-spacing:.04em;">DICTAMEN DE TAMIZAJE OFICIAL DOF · NUMERAL 5.5</div>' +
              '<div style="font-size:1.2rem;font-weight:800;color:#0f172a;margin-top:4px;">' + (isPos ? 'REQUIERE VALORACIÓN CLÍNICA INSTITUCIONAL' : 'NO REQUIERE VALORACIÓN CLÍNICA') + '</div></div>' +
            '</div>' +
            '<p style="font-size:.9rem;color:#334155;margin:12px 0 16px;">' + esc(res.summary) + '</p>' +
            '<h2 class="pp-h2">1. Cuadro de Umbrales Clínicos por Sección</h2>' + secBars +
          '</div>' +
          '<div class="pp-card"><h2 class="pp-h2">2. Auditoría Completa de los 20 Reactivos Oficiales</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Secc.</th><th>#</th><th>Reactivo oficial NOM-035 Guía I</th><th style="text-align:center;">Resp.</th></tr></thead><tbody>' + itemRows + '</tbody></table></div></div>';
      } else {
        // Legacy IND-* for G2/G3 or MDT-58 (clearly labeled Pilot/Autoevaluación)
        var scoreLabel = suite === "nom035" ? (res.cFinal + " / " + res.maxScore + " · " + res.levelLabel) : (res.total + " / 232 · " + res.band.label);
        var indScopeTxt = suite === "nom035"
          ? "Este reporte personal no sustituye el diagnóstico grupal exigido por la STPS (Numeral 7.7 · NOM-035-STPS-2018). Para evaluar a tu centro de trabajo crea un enlace grupal anónimo."
          : "Este reporte personal no sustituye el diagnóstico grupal exigido por el Ministerio del Trabajo (SUT Ecuador · AM MDT-2024-196 · LOPDP). Para evaluar a tu empresa crea un enlace grupal anónimo.";
        html +=
          '<div class="pp-scope-banner"><strong>Modo Prueba / Autoevaluación Individual (n = 1):</strong> ' + indScopeTxt + '</div>' +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span><span class="pp-pill ok">Evaluación piloto individual</span></div>' +
            '<h1 class="pp-h1">' + esc(st.title || folio) + '</h1>' +
            '<p class="pp-sub">Puntaje: <strong>' + esc(scoreLabel) + '</strong> · Fecha: ' + fmtDate(item.raw.created_at) + '</p>' +
            '<div class="pp-actions">' +
              '<button type="button" id="ppIndPrint" class="pp-btn pp-btn-pri">Descargar Resumen Personal PDF A4</button>' +
              '<a class="pp-btn pp-btn-soft" href="/app/?view=grupos&inst=' + (suite === 'nom035' ? 'nom035' : 'mdt58') + '">Crear enlace grupal empresa →</a>' +
            '</div>' +
          '</div>';
      }

      html += '</div>';
      rootEl.innerHTML = html;
      wireCommonControls(st, urls, fromGroup);

      var bDocx = document.getElementById("ppIndDocx");
      if (bDocx) bDocx.addEventListener("click", function () {
        if (suite === "nom035" && res.guide === "g1") withBusy(bDocx, "Generando Word...", function () { return REP.downloadNom035Guia1Docx({ result: res, org: orgData }); });
      });
      var bPrt = document.getElementById("ppIndPrint");
      if (bPrt) bPrt.addEventListener("click", function () {
        withBusy(bPrt, "Generando PDF...", function () {
          return generateVectorPdf({ suite: suite, res: res, isGroup: false, isG1: res.guide === "g1", org: orgData, st: st, folio: folio, fecha: fmtDate(item.raw.created_at) });
        });
      });
      var bConInd = document.getElementById("ppIndConsent");
      if (bConInd) bConInd.addEventListener("click", function () {
        if (global.BivecConsent && global.BivecConsent.openAnexoModal) {
          global.BivecConsent.openAnexoModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit, clinic: state.orgForm.name, evaluator: state.orgForm.evaluator, instrument_id: urls.instId, totalN: 1
          });
        }
      });
    }

    // =========================================================================
    // GROUP PANEL VIEW (GRP-* — Legally Blinded for G2/G3 & MDT-58)
    // =========================================================================
    function renderGroupView(st, urls, items) {
      var ent = state.summary.entitlements || {};
      var audit = Object.assign({}, (state.summary && state.summary.consent_audit) || {}, (state.exp && state.exp.consent_audit) || {});
      var pEnt = (state.exp && state.exp.psico_entitlements) || null;
      var totalCount = (state.exp && state.exp.exported_n) || items.length;
      var maxRows = st.max_export_rows || ent.max_rows || 200;
      // Gratis solo hasta 9 personas, igual en Ecuador y en México. El servidor aún dice 15 para México: manda el menor.
      var freeCap = Math.min(9, (pEnt && Number(pEnt.free_cap)) || 9), pagado = !!(ent.workspace_pro || st.tier === "study_pass" || st.tier === "pro");
      var isG1 = urls.instId === "nom035-g1-mx-1.0";
      var isUnlocked = isG1 || pagado || (totalCount <= freeCap && (pEnt ? pEnt.unlocked : true));
      var serverLocked = !!(pEnt && pEnt.locked_server);
      var pPriv = (state.exp && state.exp.psico_privacy) || (state.summary && state.summary.psico_privacy) || null;
      var serverGlobalSuppressed = !!(pPriv && pPriv.global_suppressed && !isG1 && totalCount > 0 && items.length === 0);

      var gCode = isG1 ? "g1" : (urls.instId === "nom035-g3-mx-1.0" ? "g3" : "g2");
      var grp = items.length
        ? (suite === "nom035"
            ? global.BivecNOM035.scoreGroup(gCode, items.map(function (x) { return Object.assign({}, x.decoded, { area: x.area, sociodem: x.decoded.sociodem }); }), { kMin: 5 })
            : global.BivecMDT58.scoreGroup(items.map(function (x) { return { area: x.area, responses: x.decoded.responses, sociodem: x.decoded.sociodem }; }), { minAreaN: 5 }))
        : null;

      var flaggedN = items.filter(function (x) { return x.flagged; }).length;
      var alertN = isG1 ? items.filter(function (x) { return x.scored.requiresClinicalReferral; }).length : 0;

      var heroActions = (totalCount === 0 || serverGlobalSuppressed)
        ? '<a class="pp-btn pp-btn-pri" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
          '<button type="button" class="pp-btn pp-btn-soft" id="ppCopyLink">Copiar enlace anónimo</button>' +
          '<button type="button" class="pp-btn pp-btn-ghost" id="ppQrPoster">Cartel QR A4</button>'
        : (isG1
            ? '<button type="button" class="pp-btn pp-btn-pri" id="ppG1GrpDocx">Informe Consolidado Anónimo (.docx)</button>' +
              '<button type="button" class="pp-btn pp-btn-soft" id="ppGrpPrint">Resumen PDF A4</button>' +
              '<button type="button" class="pp-btn pp-btn-ghost" id="ppQrPoster">Cartel QR A4</button>'
            : (isUnlocked
                ? '<button type="button" class="pp-btn pp-btn-pri" id="ppGrpPrint">Ver el informe (PDF)</button>' +
                  '<button type="button" class="pp-btn pp-btn-soft" id="ppGrpDocx">Word para editar</button>' +
                  '<button type="button" class="pp-btn pp-btn-ghost" id="ppGrpXlsx">Excel</button>' +
                  '<button type="button" class="pp-btn pp-btn-ghost" id="ppGrpZip">Todo junto (.zip)</button>'
                : '<button type="button" class="pp-btn pp-btn-pri" id="ppUnlockMain">Ver el informe del grupo</button>' +
                  '<button type="button" class="pp-btn pp-btn-ghost" id="ppQrPoster">Cartel QR A4</button>'));

      var linkStrip = (totalCount > 0 && st.is_open)
        ? '<div class="pp-link-strip"><div><strong style="font-size:.86rem;color:#142b47;">Enlace anónimo del centro de trabajo</strong><div style="font-size:.76rem;color:#64748b;">0 PII · Comparte por WhatsApp, correo o cartel impreso QR</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppCopyLink">Copiar</button><button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppQrPoster2">Cartel QR A4</button><a class="pp-btn pp-btn-soft pp-btn-sm" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">WhatsApp</a></div></div>'
        : '';

      var tab2Label = isG1 ? ('Bóveda Clínica ATS (' + totalCount + ')') : ('Control de protocolos (' + totalCount + ')');
      var tabContent = "";
      if (totalCount === 0) {
        tabContent = '<div class="pp-card"><p class="pp-sub" style="margin:0;">Aún no hay respuestas registradas. Comparte el enlace anónimo o imprime el <strong>Cartel QR A4</strong> para áreas operativas: las gráficas, el mapa de calor por áreas (n &ge; 5) y la Carpeta completa (Word Maestro + Excel + PDF) se activarán automáticamente.</p></div>';
      } else if (serverGlobalSuppressed) {
        var faltan = Math.max(1, 5 - totalCount);
        tabContent =
          '<div class="pp-card" style="border-left:4px solid #0F766E;">' +
            '<h2 class="pp-h2">Protección de anonimato laboral activa (' + totalCount + ' de 5 respuestas mínimas)</h2>' +
            '<p class="pp-sub">' + (suite === "nom035" ? 'Por cumplimiento estricto de la LFPDPPP y la NOM-035-STPS-2018' : 'Por cumplimiento estricto de la LOPDP Ecuador y Res. SPDP-SPD-2026-0055-R') + ', el servidor bloquea la visualización de resultados y descargas cuando hay menos de 5 respuestas para impedir que se identifique a una persona individual.</p>' +
            '<p class="pp-sub" style="margin:0;"><strong>Faltan ' + faltan + ' ' + (faltan === 1 ? 'respuesta' : 'respuestas') + '</strong> para habilitar automáticamente el resumen colectivo, el mapa de calor y los documentos Word/Excel. Comparte el enlace o imprime el Cartel QR A4.</p>' +
          '</div>';
      } else if (serverLocked) {
        tabContent =
          '<div class="pp-card" style="border-left:4px solid #142b47;">' +
            '<h2 class="pp-h2">Diagnóstico completado (' + totalCount + ' respuestas recolectadas)</h2>' +
            '<p class="pp-sub">Tu grupo superó el umbral gratuito de microempresa (' + freeCap + ' trabajadores) o ya utilizaste el estudio piloto gratuito de tu cuenta. Desbloquea con <strong>1 pago único de $29 USD</strong> (sin suscripción) para acceder al panel completo, Mapa de Calor por áreas (n &ge; 5), Carpeta oficial (.zip con Documento Maestro en Word, Excel SPSS protegido y PDF Gerencial) y constancia criptográfica <code>/v/</code>.</p>' +
            '<button type="button" class="pp-btn pp-btn-pri" id="ppUnlockCard">Desbloquear Carpeta Completa ($29 USD) →</button>' +
          '</div>';
      } else if (state.tab === "resumen") {
        tabContent = buildGroupSummaryHtml(st, urls, grp, items, isG1, isUnlocked, freeCap);
      } else {
        tabContent = buildGroupResponsesHtml(urls, items, isG1, grp);
      }

      rootEl.innerHTML =
        '<div class="pp-wrap">' +
          renderTopBar("/app/", "← Mis evaluaciones", false) +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span>' +
              '<button type="button" id="ppToggleOpen" class="pp-status-btn ' + (st.is_open ? '' : 'closed') + '"><span class="pp-status-dot"></span>' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</button></div>' +
            '<h1 class="pp-h1">' + esc(st.title || st.code) + '</h1>' +
            '<div class="pp-kpi-line">' +
              '<span class="pp-kpi-big">' + totalCount + '</span>' +
              '<span class="pp-kpi-txt">respuestas de ' + maxRows + ' personas</span>' +
              (isG1 && alertN > 0 ? '<button type="button" class="pp-chip-btn danger" id="ppAlertChip">' + alertN + ' canalización clínica ›</button>' : '') +
              (flaggedN > 0 ? '<button type="button" class="pp-chip-btn" id="ppFlagChip">' + flaggedN + ' por revisar ›</button>' : '') +
            '</div>' +
            '<div class="pp-actions">' + heroActions + '</div>' +
          '</div>' +
          linkStrip +
          (totalCount > 0 && !serverLocked && !serverGlobalSuppressed ? '<div class="pp-seg-tabs"><button type="button" class="pp-seg-tab ' + (state.tab === 'resumen' ? 'active' : '') + '" id="ppTabSum">Resumen Colectivo</button><button type="button" class="pp-seg-tab ' + (state.tab === 'respuestas' ? 'active' : '') + '" id="ppTabResp">' + tab2Label + '</button></div>' : '') +
          tabContent +
        '</div>';

      wireCommonControls(st, urls, false);
      wireGroupHandlers(st, urls, grp, items, isG1, isUnlocked, audit);
    }

    function buildGroupSummaryHtml(st, urls, grp, items, isG1, isUnlocked, freeCap) {
      var html = "";
      if (suite === "nom035" && isG1) {
        var isG1HtmlSup = grp.n < 5;
        html += isG1HtmlSup
          ? '<div class="pp-scope-banner conf"><strong>Protección Nueva LFPDPPP 2025 activa (n = ' + grp.n + ' &lt; 5):</strong> Por debajo de 5 participantes, el resumen agregado de Guía I (ATS) oculta conteos y porcentajes para impedir reidentificación en el expediente general. La atención confidencial de casos positivos sigue disponible solo en la pestaña <strong>Bóveda Clínica ATS</strong> bajo secreto profesional.</div>'
          : ('<div class="pp-card">' +
              '<div class="pp-verdict" style="background:' + (grp.referralCount > 0 ? '#fef2f2' : '#ecfdf5') + ';border-color:' + (grp.referralCount > 0 ? '#dc2626' : '#0f766e') + ';">' +
                '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">RESUMEN EJECUTIVO GUÍA I (ATS · CERO NOMBRES PARA RH/STPS)</div><div class="pp-verdict-score">' + grp.referralCount + ' <span style="font-size:.95rem;color:#64748b;">requieren valoración clínica (' + grp.referralPct + ' %)</span></div></div>' +
                '<span class="pp-pill ' + (grp.referralCount > 0 ? 'danger' : 'ok') + '">Expuestos Secc. I: ' + grp.exposedCount + ' / ' + grp.n + '</span>' +
              '</div>' +
              '<p class="pp-sub" style="margin:0;">Usa el botón <strong>Informe Consolidado Anónimo (.docx)</strong> para el expediente de RH/STPS. El acceso a casos individuales positivos y Cartas de Canalización está separado en la pestaña <strong>Bóveda Clínica ATS</strong> (uso médico/psicológico exclusivo).</p>' +
            '</div>');
        return html;
      }

      // Preliminary Preview Lock Banner if > freeCap and not unlocked yet
      var lockTeaser = !isUnlocked
        ? '<div class="pp-card" style="background:#F8FAFC;border:1.5px dashed #142B47;text-align:center;padding:24px 20px;">' +
            '<h2 class="pp-h2" style="margin:0 0 8px;">Aquí ves solo una parte</h2>' +
            '<p class="pp-sub" style="max-width:46ch;margin:0 auto 16px;">Abre el informe completo y míralo antes de decidir. Si te sirve, con un solo pago de $29 lo descargas en PDF y en Word para editarlo, con el mapa por áreas, el plan de acción y el Excel.</p>' +
            '<button type="button" class="pp-btn pp-btn-pri" id="ppUnlockTeaser">Ver el informe del grupo</button>' +
          '</div>'
        : '';

      if (suite === "nom035") {
        var isMxSup = grp.n < 5;
        var hasNomMx = Number(state.orgForm.totalWorkers) > 0;
        var nomNMx = hasNomMx ? Math.max(grp.n, Number(state.orgForm.totalWorkers)) : grp.n;
        var covPctMx = hasNomMx ? Math.min(100, (grp.n / Math.max(1, nomNMx)) * 100) : null;
        var mxTier = (global.BivecPsicoReports && global.BivecPsicoReports.resolveMexicoComplianceTier)
          ? global.BivecPsicoReports.resolveMexicoComplianceTier(nomNMx, grp.guide, grp.n)
          : null;
        var hiDomMx = grp.domains.filter(function (dm) { return dm.level === "alto" || dm.level === "muy_alto"; }).length;
        var d = grp.distribution || {};
        var tiers = [
          { k: "nulo", l: "Nulo", c: "#0284c7" }, { k: "bajo", l: "Bajo", c: "#15803d" },
          { k: "medio", l: "Medio", c: "#ca8a04" }, { k: "alto", l: "Alto", c: "#ea580c" }, { k: "muy_alto", l: "Muy alto", c: "#dc2626" }
        ];
        var segs = tiers.map(function (t) {
          var cnt = d[t.k] || 0; var pct = Math.round((cnt / grp.n) * 100);
          return cnt > 0 ? '<div class="pp-dist-seg" style="width:' + pct + '%;background:' + t.c + ';">' + (pct >= 12 ? (pct + '%') : '') + '</div>' : '';
        }).join("");
        var leg = tiers.map(function (t) {
          var cnt = d[t.k] || 0;
          return '<span><i class="pp-dist-dot" style="background:' + t.c + ';"></i>' + t.l + ': <strong>' + cnt + '</strong> (' + Math.round((cnt / grp.n) * 100) + '%)</span>';
        }).join("");

        var sortedDoms = grp.domains.slice().sort(function (a, b) { return b.highRiskPct - a.highRiskPct || b.mean - a.mean; });
        var visibleDoms = isUnlocked ? sortedDoms : sortedDoms.slice(0, 2);
        var domBars = visibleDoms.map(function (dm) {
          var pct = Math.min(100, Math.round((dm.mean / Math.max(1, dm.max)) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + esc(dm.name) + '</span><span>' + dm.mean.toFixed(1).replace(".", ",") + ' · <strong style="color:' + dm.color + ';">' + dm.levelLabel + '</strong>' + (isMxSup ? '' : (' (' + dm.highRiskPct + '% A/MA)')) + '</span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + dm.color + ';"></div></div></div>';
        }).join("");

        var mxPilotBanner = isMxSup
          ? '<div class="pp-scope-banner conf"><strong>Protección Nueva LFPDPPP 2025 activa (muestra n = ' + grp.n + ' &lt; 5):</strong> Por debajo de 5 participantes, el sistema suprime automáticamente Anexo 1 (46/72 reactivos), áreas, sociodemográficos y porcentajes individuales en Word/Excel/PDF para impedir reidentificación. Reúne al menos 5 respuestas para emitir un informe auditable.</div>'
          : '';
        var mxAlertBanner = (!isMxSup && mxTier && mxTier.alertMsg)
          ? '<div class="pp-scope-banner conf"><strong>Alerta de cobertura / instrumento STPS:</strong> ' + esc(mxTier.alertMsg) + '</div>'
          : '';
        var mxKpiGrid =
          '<div class="pp-kpi-grid">' +
            '<div class="pp-kpi-card" style="border-top-color:' + (!hasNomMx ? '#d97706' : ((mxTier && mxTier.sampleInsufficient) ? '#dc2626' : '#142b47')) + ';"><small>Cobertura / Ec. 1</small><strong style="color:' + (!hasNomMx ? '#b45309' : ((mxTier && mxTier.sampleInsufficient) ? '#dc2626' : '#0f172a')) + ';">' + (hasNomMx ? (covPctMx.toFixed(1).replace(".", ",") + ' %') : 'Define N') + '</strong><span>' + (hasNomMx ? (grp.n + ' de ' + nomNMx + ' (Mín. ' + (mxTier && mxTier.minRequired ? mxTier.minRequired : 'Exento') + ')') : (grp.n + ' resp. · <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em;margin-right:3px;" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2"/></svg>Configura plantilla')) + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:#0f766e;"><small>C_final Promedio</small><strong>' + grp.cFinalMean.toFixed(1).replace(".", ",") + '</strong><span>' + esc(grp.levelLabel) + ((!isMxSup && grp.reliability) ? (' · α=' + grp.reliability.cronbachAlpha.toFixed(2).replace(".", ",")) : '') + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:' + ((mxTier && mxTier.guideMismatch) ? '#dc2626' : '#142b47') + ';"><small>Régimen STPS</small><strong style="font-size:.96rem;color:' + ((mxTier && mxTier.guideMismatch) ? '#dc2626' : '#0f172a') + ';">' + esc(mxTier ? (mxTier.tierCode === "micro_1_15" ? "1-15 (Exento)" : (mxTier.tierCode === "pequena_16_50" ? "16-50 (100%)" : "51+ (Ec. 1)")) : "NOM-035") + '</strong><span>' + esc(mxTier ? ("PEC Tabla 1: " + mxTier.pecN + " entrevistas") : "Configura N en Ajustes") + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:' + (hiDomMx > 0 ? '#dc2626' : '#0f766e') + ';"><small>Dominios Alto/M.Alto</small><strong style="color:' + (hiDomMx > 0 ? '#dc2626' : '#0f766e') + ';">' + hiDomMx + ' / ' + grp.domains.length + '</strong><span>' + (hiDomMx > 0 ? 'Activa Programa 8.4' : 'Mantenimiento 7.8') + '</span></div>' +
          '</div>';

        html +=
          mxPilotBanner +
          mxAlertBanner +
          mxKpiGrid +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + grp.bg + ';border-color:' + grp.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">CALIFICACIÓN GLOBAL DEL CENTRO (C_FINAL PROMEDIO)</div><div class="pp-verdict-score">' + grp.cFinalMean.toFixed(1).replace(".", ",") + ((!isMxSup && grp.reliability) ? (' <span style="font-size:.82rem;font-weight:600;color:#64748b;">· α = ' + grp.reliability.cronbachAlpha.toFixed(2).replace(".", ",") + '</span>') : '') + '</div></div>' +
              '<span class="pp-pill" style="background:' + grp.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">Riesgo ' + grp.levelLabel + '</span>' +
            '</div>' +
            (isMxSup ? '<p class="pp-sub">Distribución porcentual suprimida mientras n &lt; 5 (Nueva LFPDPPP 2025 / k-anonimato).</p>' : ('<h2 class="pp-h2">Distribución del personal por nivel de riesgo (5 niveles DOF)</h2><div class="pp-dist-bar">' + segs + '</div><div class="pp-dist-leg">' + leg + '</div>')) +
            '<h2 class="pp-h2" style="margin-top:16px;">' + (isUnlocked ? 'Dominios priorizados (mayor a menor riesgo)' : 'Top 2 dominios prioritarios (vista preliminar)') + '</h2>' + domBars +
          '</div>';

        if (!isUnlocked) return html + lockTeaser;

        if (!isMxSup && grp.areaDomainMatrix && grp.areaDomainMatrix.length) {
          var hCols = grp.domains.map(function (dm) { return '<th style="font-size:.7rem;">' + esc(({"Condiciones en el ambiente de trabajo":"Ambiente","Carga de trabajo":"Carga","Falta de control sobre el trabajo":"Control","Jornada de trabajo":"Jornada","Interferencia en la relación trabajo-familia":"Trabajo y familia","Relaciones en el trabajo":"Relaciones","Reconocimiento del desempeño":"Reconocimiento","Insuficiente sentido de pertenencia e inestabilidad":"Pertenencia"})[dm.name] || dm.name) + '</th>'; }).join("");
          var hRows = grp.areaDomainMatrix.map(function (row) {
            return '<tr><td><strong>' + esc(row.area) + '</strong> (' + row.n + ')</td>' + row.domains.map(function (dc) {
              return '<td style="background:' + dc.bg + ';color:' + dc.color + ';font-weight:700;text-align:center;">' + dc.mean.toFixed(1).replace(".", ",") + '</td>';
            }).join("") + '</tr>';
          }).join("");
          html += '<div class="pp-card"><h2 class="pp-h2">Mapa de Calor Área × Dominio (áreas n &ge; 5)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th>' + hCols + '</tr></thead><tbody>' + hRows + '</tbody></table></div></div>';
        }
        if (!isMxSup) {
          var areaRows = grp.areas.map(function (a) {
            if (a.suppressed) return '<tr><td>' + esc(a.area) + '</td><td colspan="4" style="font-style:italic;color:#64748b;">' + esc(a.note) + '</td></tr>';
            return '<tr><td><strong>' + esc(a.area) + '</strong></td><td>' + a.n + '</td><td>' + a.mean.toFixed(1).replace(".", ",") + '</td><td><strong style="color:' + a.color + ';">' + a.levelLabel + '</strong></td><td>' + a.highRiskPct + ' %</td></tr>';
          }).join("");
          html += '<div class="pp-card"><h2 class="pp-h2">Desglose por Área (n &ge; 5 + supresión anti-sustracción)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th><th>n</th><th>Media</th><th>Nivel</th><th>% A/MA</th></tr></thead><tbody>' + areaRows + '</tbody></table></div></div>';
        }
        if (!isMxSup && global.BivecGroupNetwork) {
          html += global.BivecGroupNetwork.renderCardHtml({
            containerId: "psicoGroupNetCard",
            totalN: items.length,
            title: "Red de Factores Puente NOM-035 (Estándar BIVEC-PSY)",
            subtitle: "Identifica qué dominio psicosocial dispara en cascada otros riesgos organizacionales del centro de trabajo (EBICglasso, Bridge Strength y simulación −1 DE)."
          });
        }
        html += buildAuditToolsCard(true);
      } else {
        // ECUADOR MDT-58 (v18.1 — Hard LOPDP n < 5 Gate + 4-Card KPI Strip + 3-Level PEDVAL)
        var isEcSup = grp.n < 5;
        var hasNomEc = Number(state.orgForm.totalWorkers) > 0;
        var nomN = hasNomEc ? Math.max(grp.n, Number(state.orgForm.totalWorkers)) : grp.n;
        var covPct = hasNomEc ? Math.min(100, (grp.n / Math.max(1, nomN)) * 100) : null;
        var ecTier = (global.BivecPsicoReports && global.BivecPsicoReports.resolveEcuadorComplianceTier)
          ? global.BivecPsicoReports.resolveEcuadorComplianceTier(nomN, state.orgForm.activityRisk)
          : null;
        var mSegs = [
          { l: "Riesgo Alto", p: grp.global.pctAlto, c: "#dc2626" },
          { l: "Riesgo Medio", p: grp.global.pctMedio, c: "#d97706" },
          { l: "Riesgo Bajo", p: grp.global.pctBajo, c: "#0f766e" }
        ];
        var mBar = mSegs.map(function (s) { return s.p > 0 ? '<div class="pp-dist-seg" style="width:' + s.p + '%;background:' + s.c + ';">' + (s.p >= 12 ? (Math.round(s.p) + '%') : '') + '</div>' : ''; }).join("");
        var mLeg = mSegs.map(function (s) { return '<span><i class="pp-dist-dot" style="background:' + s.c + ';"></i>' + s.l + ': <strong>' + s.p + '%</strong></span>'; }).join("");
        var sDims = grp.dimensions.slice().sort(function (a, b) { return b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max); });
        var visDims = isUnlocked ? sDims : sDims.slice(0, 2);
        var dBars = visDims.map(function (dm) {
          var pct = Math.min(100, Math.round((dm.avg / dm.max) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + dm.code + '. ' + esc(dm.name) + '</span><span>' + dm.avg.toFixed(1).replace(".", ",") + '/' + dm.max + ' · <strong style="color:' + dm.band.color + ';">' + dm.band.label + '</strong>' + (isEcSup ? '' : (' (' + dm.pctAlto + '% Alto)')) + '</span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + dm.band.color + ';"></div></div></div>';
        }).join("");

        var pedCrit = grp.subdimensionsD8.filter(function (s) { return s.pedvalLevel === "critical" || (s.pedvalLevel == null && s.protocolAlert); });
        var pedPrev = grp.subdimensionsD8.filter(function (s) { return s.pedvalLevel === "preventive"; });
        var pedBannerHtml = pedCrit.length
          ? '<div class="pp-scope-banner conf"><strong>Alertas Críticas Protocolo PEDVAL (' + pedCrit.length + ' / 3 subdim. acoso):</strong> ' + (isUnlocked ? pedCrit.map(function (a) { var uPct = (!isEcSup && a.unfavRespPct != null) ? a.unfavRespPct : ((!isEcSup && a.unfavPct != null) ? a.unfavPct : null); return esc(a.name) + ' (' + a.band.label + (uPct != null ? ' · ' + uPct + '% desfav.' : '') + ')'; }).join(", ") : 'Abre el informe para ver el detalle.') + '</div>'
          : (pedPrev.length
              ? '<div class="pp-scope-banner"><strong>Alerta Preventiva PEDVAL (' + pedPrev.length + ' / 3 subdim. acoso · 0 % respuestas desfavorables):</strong> ' + pedPrev.map(function (a) { return esc(a.name); }).join(", ") + ' se ubica(n) en zona media sin respuestas en desacuerdo (1 o 2). Mantén prevención y difusión sin activar protocolo sancionatorio por falso positivo.</div>'
              : '');
        var pilotBannerHtml = isEcSup
          ? '<div class="pp-scope-banner conf"><strong>Protección LOPDP activa (muestra n = ' + grp.n + ' &lt; 5):</strong> Por debajo de 5 participantes, el sistema suprime automáticamente Anexo 1 (58 reactivos), áreas, sociodemográficos y porcentajes individuales en el Word/Excel para impedir reidentificación (Res. SPDP-SPD-2026-0055-R). Reúne al menos 5 respuestas para emitir un informe auditable.</div>'
          : '';
        var pedKpiV = pedCrit.length ? (pedCrit.length + ' / 3 Crít.') : (pedPrev.length ? (pedPrev.length + ' / 3 Prev.') : '0 / 3');
        var pedKpiC = pedCrit.length ? '#dc2626' : (pedPrev.length ? '#b45309' : '#0f766e');
        var kpiGridHtml =
          '<div class="pp-kpi-grid">' +
            '<div class="pp-kpi-card" style="border-top-color:' + (hasNomEc ? '#142b47' : '#d97706') + ';"><small>Cobertura SUT</small><strong style="color:' + (hasNomEc ? '#0f172a' : '#b45309') + ';">' + (hasNomEc ? (covPct.toFixed(1).replace(".", ",") + ' %') : 'Define N') + '</strong><span>' + (hasNomEc ? (grp.n + ' de ' + nomN + ' trab. IESS') : (grp.n + ' resp. · <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em;margin-right:3px;" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2"/></svg>Configura nómina')) + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:#0f766e;"><small>Puntaje MDT-58</small><strong>' + grp.global.avg.toFixed(1).replace(".", ",") + ' / 232</strong><span>' + esc(grp.global.band.label) + (grp.reliability ? (' · α=' + grp.reliability.cronbachAlpha.toFixed(2).replace(".", ",")) : '') + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:#142b47;"><small>Régimen D.E. 255 / SISAT</small><strong style="font-size:.96rem;">' + esc(ecTier ? ecTier.sisat.category.split(" (")[0] : (nomN < 10 ? "Micro 1-9" : "SUT >= 10")) + '</strong><span>' + esc(ecTier ? (ecTier.participationBody.split(" (")[0] + (ecTier.sutProgramRequired ? " · SUT oblig." : " · Exento PEDVAL")) : "Configura nómina en Ajustes") + '</span></div>' +
            '<div class="pp-kpi-card" style="border-top-color:' + pedKpiC + ';"><small>Semáforo PEDVAL (D8)</small><strong style="color:' + pedKpiC + ';">' + pedKpiV + '</strong><span>' + (pedCrit.length ? 'Activar MDT-2025-102' : (pedPrev.length ? '0% desfav. · Revisión' : '3 subdim. acoso · OK')) + '</span></div>' +
          '</div>';

        html +=
          pilotBannerHtml +
          pedBannerHtml +
          kpiGridHtml +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + grp.global.band.bg + ';border-color:' + grp.global.band.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">PUNTAJE GLOBAL MDT-58 (58-232 · mayor = menor riesgo)</div><div class="pp-verdict-score">' + grp.global.avg.toFixed(1).replace(".", ",") + (grp.reliability ? (' <span style="font-size:.82rem;font-weight:600;color:#64748b;">· α = ' + grp.reliability.cronbachAlpha.toFixed(2).replace(".", ",") + '</span>') : '') + '</div></div>' +
              '<span class="pp-pill" style="background:' + grp.global.band.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">' + grp.global.band.label + '</span>' +
            '</div>' +
            (isEcSup ? '<p class="pp-sub">Distribución porcentual suprimida mientras n &lt; 5 (LOPDP / k-anonimato).</p>' : ('<h2 class="pp-h2">Distribución global del personal (3 niveles MDT)</h2><div class="pp-dist-bar">' + mBar + '</div><div class="pp-dist-leg">' + mLeg + '</div>')) +
            '<h2 class="pp-h2" style="margin-top:16px;">' + (isUnlocked ? '8 Dimensiones MDT (mayor a menor riesgo)' : 'Top 2 dimensiones críticas (vista preliminar)') + '</h2>' + dBars +
          '</div>';

        if (!isUnlocked) return html + lockTeaser;

        if (!isEcSup && grp.areaDimMatrix && grp.areaDimMatrix.length) {
          var ecCols = grp.dimensions.map(function (dm) { return '<th style="text-align:center;">' + dm.code + '</th>'; }).join("");
          var ecRows = grp.areaDimMatrix.map(function (row) {
            return '<tr><td><strong>' + esc(row.area) + '</strong> (' + row.n + ')</td>' + row.dimensions.map(function (dc) {
              return '<td style="background:' + dc.band.bg + ';color:' + dc.band.color + ';font-weight:700;text-align:center;">' + dc.avg.toFixed(1).replace(".", ",") + '</td>';
            }).join("") + '</tr>';
          }).join("");
          html += '<div class="pp-card"><h2 class="pp-h2">Mapa de Calor IPER · Área × Dimensión (LOPDP n &ge; 5)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th>' + ecCols + '</tr></thead><tbody>' + ecRows + '</tbody></table></div></div>';
        }
        if (!isEcSup) {
          var ecAreaRows = (grp.areas || []).map(function (a) {
            return '<tr><td><strong>' + esc(a.area) + '</strong></td><td>' + a.n + '</td><td>' + a.avg.toFixed(1).replace(".", ",") + '</td><td><strong style="color:' + a.band.color + ';">' + a.band.label + '</strong></td><td>' + a.pctAlto + ' %</td></tr>';
          }).concat((grp.suppressedAreas || []).map(function (s) {
            return '<tr><td>' + esc(s.area) + '</td><td colspan="4" style="font-style:italic;color:#64748b;">' + esc(s.note) + '</td></tr>';
          })).join("");
          html += '<div class="pp-card"><h2 class="pp-h2">Desglose por Área (LOPDP n &ge; 5)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th><th>n</th><th>Media</th><th>Nivel</th><th>% Alto</th></tr></thead><tbody>' + ecAreaRows + '</tbody></table></div></div>';
        }
        if (!isEcSup && global.BivecGroupNetwork) {
          html += global.BivecGroupNetwork.renderCardHtml({
            containerId: "psicoGroupNetCard",
            totalN: items.length,
            title: "Red de Factores Puente MDT-58 (Estándar BIVEC-PSY)",
            subtitle: "Identifica qué dimensión del Ministerio del Trabajo conecta sobrecarga, organización y acoso/salud (D8) en tu empresa mediante EBICglasso y simulación −1 DE."
          });
        }
        html += buildAuditToolsCard(false);
      }
      return html;
    }

    function buildAuditToolsCard(isMx) {
      return '<div class="pp-card"><h2 class="pp-h2">Documentos complementarios de cumplimiento (0 PII)</h2><div class="pp-actions">' +
        (isMx ? '<button type="button" class="pp-btn pp-btn-soft pp-btn-sm" id="ppBtnPol">Política Guía IV + Acuse (.docx)</button>' : '<button type="button" class="pp-btn pp-btn-soft pp-btn-sm" id="ppGrpPlan">Anexo Seguimiento SUT Q1-Q4 (.docx)</button>') +
        '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppBtnConsent">Anexo Consentimiento</button>' +
        '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppBtnVerify">Certificado Criptográfico /v/</button>' +
      '</div></div>';
    }

    // LEGALLY BLINDED PROTOCOL CONTROL TAB (NO individual drill-down on G2/G3 or MDT-58!)
    function buildGroupResponsesHtml(urls, items, isG1, grp) {
      var supKeys = (grp && grp.suppressedAreaKeys) ? grp.suppressedAreaKeys : null;
      var maskArea = function (rawA) {
        if (!isG1 && grp && grp.n < 5) return "Área protegida (k < 5)";
        if (!isG1 && supKeys) {
          var eng = suite === "nom035" ? global.BivecNOM035 : global.BivecMDT58;
          if (eng && typeof eng.maskRawArea === "function") return eng.maskRawArea(rawA, supKeys);
        }
        return rawA || "General";
      };
      var filtered = items.filter(function (x) {
        if (isG1 && state.respFilter === "alert" && !x.scored.requiresClinicalReferral) return false;
        if (state.respFilter === "flagged" && !x.flagged) return false;
        if (state.respSearch) {
          var q = state.respSearch.toLowerCase();
          var safeA = maskArea(x.area);
          if ((safeA + " #" + (x.idx + 1) + " " + (isG1 ? (x.raw.participant_code || "") : "")).toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
      });

      var banner = isG1
        ? '<div class="pp-scope-banner conf" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;"><div><strong>Bóveda Clínica Guía I (ATS · Numeral 5.5):</strong> Haz clic únicamente en los casos marcados con <strong>Canalización clínica</strong> para emitir su Carta de Canalización bajo secreto profesional.</div>' + (global.BivecLocalRoster ? '<button type="button" class="pp-btn pp-btn-soft pp-btn-sm" id="ppOpenLocalRoster">Vincular padrón local (0-PII)</button>' : '') + '</div>'
        : '<div class="pp-scope-banner"><strong>Blindaje legal activo (' + (suite === "nom035" ? 'Nueva LFPDPPP 2025 / NOM-035' : 'LOPDP Ecuador / Res. SPDP-SPD-2026-0055-R') + '):</strong> Por protección de datos sensibles, el acceso a respuestas o puntajes individuales está deshabilitado en encuestas organizacionales y las áreas menores a 5 personas se muestran enmascaradas. Aquí solo puedes auditar consistencia y <strong>eliminar respuestas de prueba</strong> antes de generar tu informe oficial.</div>';

      var rowsHtml = filtered.map(function (x) {
        var pidLbl = isG1
          ? ((global.BivecLocalRoster && x.raw.participant_code) ? global.BivecLocalRoster.formatDisplay(x.raw.participant_code) : (x.raw.participant_code || ("Folio #" + (x.idx + 1))))
          : ("Protocolo anónimo #" + (x.idx + 1));
        var safeAreaLbl = maskArea(x.area);
        var delBtn = '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm pp-del-proto" data-pid="' + x.raw.id + '" style="color:#991b1b;border-color:#fecaca;">Eliminar</button>';
        if (isG1) {
          var badge = x.scored.requiresClinicalReferral ? '<span class="pp-pill danger">Canalización clínica</span>' : '<span class="pp-pill ok">Sin canalización</span>';
          return '<div class="pp-resp-card" style="cursor:default;display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div style="flex:1;cursor:pointer;" data-drill="' + x.idx + '"><strong style="color:#0f172a;font-size:.9rem;">' + esc(pidLbl) + '</strong> <span style="font-size:.78rem;color:#64748b;">· ' + esc(safeAreaLbl) + ' · ' + fmtDate(x.raw.created_at) + '</span><div style="margin-top:3px;">' + badge + '</div></div>' +
            '<div style="display:flex;gap:6px;align-items:center;"><button type="button" class="pp-btn pp-btn-soft pp-btn-sm" data-drill="' + x.idx + '">Dictamen ›</button>' + delBtn + '</div></div>';
        }
        var statusTag = x.flagged ? '<span class="pp-pill warn">Revisar consistencia</span>' : '<span class="pp-pill ok">Protocolo consistente</span>';
        return '<div class="pp-resp-card" style="cursor:default;display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div><strong style="color:#0f172a;font-size:.9rem;">' + esc(pidLbl) + '</strong> <span style="font-size:.78rem;color:#64748b;">· Área: ' + esc(safeAreaLbl) + ' · ' + fmtDate(x.raw.created_at) + '</span><div style="margin-top:3px;">' + statusTag + '</div></div>' +
          delBtn + '</div>';
      }).join("");

      return banner + '<div class="pp-card">' +
        '<div class="pp-resp-toolbar">' +
          '<div class="pp-filter-pills">' +
            '<button type="button" class="pp-fpill ' + (state.respFilter === 'all' ? 'active' : '') + '" data-rf="all">Todos (' + items.length + ')</button>' +
            (isG1 ? '<button type="button" class="pp-fpill ' + (state.respFilter === 'alert' ? 'active' : '') + '" data-rf="alert">Solo canalización ATS</button>' : '') +
            '<button type="button" class="pp-fpill ' + (state.respFilter === 'flagged' ? 'active' : '') + '" data-rf="flagged">Por revisar</button>' +
          '</div>' +
          '<input id="ppRespSearch" class="pp-search" type="search" value="' + esc(state.respSearch) + '" placeholder="Filtrar área o folio..." />' +
        '</div>' +
        (rowsHtml || '<p class="pp-sub" style="margin:8px 0 0;">Sin protocolos con este filtro.</p>') +
      '</div>';
    }

    function openSettingsModal(st) {
      var bg = document.getElementById("ppSettingsBg");
      if (!bg) {
        bg = document.createElement("div");
        bg.id = "ppSettingsBg";
        bg.className = "pp-modal-bg";
        bg.setAttribute("role", "dialog");
        bg.setAttribute("aria-modal", "true");
        bg.addEventListener("click", function (ev) { if (ev.target === bg) bg.classList.remove("open"); });
        document.body.appendChild(bg);
        var setHist = false, setIgn = false, setIgnT = null;
        if (typeof MutationObserver !== "undefined") {
          new MutationObserver(function () {
            var isOpen = bg.classList.contains("open");
            if (isOpen && !setHist) {
              try { history.pushState({ ppSettings: true }, ""); setHist = true; } catch (e) {}
            } else if (!isOpen && setHist) {
              setHist = false;
              if (history.state && history.state.ppSettings) {
                setIgn = true; clearTimeout(setIgnT);
                setIgnT = setTimeout(function () { setIgn = false; }, 350);
                try { history.back(); } catch (e) { setIgn = false; }
              }
            }
          }).observe(bg, { attributes: true, attributeFilter: ["class"] });
        }
        window.addEventListener("popstate", function (ev) {
          if (setIgn) { setIgn = false; clearTimeout(setIgnT); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); return; }
          if (bg.classList.contains("open")) { setHist = false; bg.classList.remove("open"); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); }
        });
        document.addEventListener("keydown", function (ev) {
          if (ev.key === "Escape" && bg.classList.contains("open")) bg.classList.remove("open");
        });
      }
      var isMx = suite === "nom035";
      bg.innerHTML =
        '<div class="pp-modal">' +
          '<div class="pp-head-row" style="margin-bottom:14px;"><h2 class="pp-h2" style="margin:0;">Ajustes, áreas y ficha oficial del informe</h2>' +
            '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" onclick="document.getElementById(\'ppSettingsBg\').classList.remove(\'open\')">Cerrar</button></div>' +
          '<div class="pp-form-grid">' +
            '<div class="pp-field"><label>Nombre de la evaluación</label><input id="psTitle" value="' + esc(st.title || "") + '" /></div>' +
            '<div class="pp-field"><label>Razón social / Centro de trabajo</label><input id="psOrg" value="' + esc(state.orgForm.name || "") + '" /></div>' +
            '<div class="pp-field" style="grid-column:1 / -1;"><label>Áreas cerradas (separadas por coma · evita errores de escritura)</label><input id="psAreas" value="' + esc(state.areasList.join(", ")) + '" placeholder="Ej. Administración, Operaciones, Ventas, Logística" /></div>' +
            (isMx
              ? '<div class="pp-field"><label>RFC (opcional)</label><input id="psRfc" value="' + esc(state.orgForm.rfc || "") + '" placeholder="Ej. IEM010101AAA" /></div>' +
                '<div class="pp-field"><label>Registro Patronal IMSS (opcional)</label><input id="psImss" value="' + esc(state.orgForm.imssReg || "") + '" placeholder="Ej. Y60-00000-10-0" /></div>' +
                '<div class="pp-field"><label>Domicilio del centro de trabajo</label><input id="psAddr" value="' + esc(state.orgForm.address || "") + '" placeholder="Calle, No., Col., Ciudad, CP" /></div>' +
                '<div class="pp-field"><label>Giro / Actividad económica</label><input id="psAct" value="' + esc(state.orgForm.activity || "") + '" placeholder="Ej. Manufactura y servicios" /></div>' +
                '<div class="pp-field" style="grid-column:1 / -1;"><label>Principales actividades realizadas en el centro (Numeral 7.7 inciso c)</label><input id="psActDesc" value="' + esc(state.orgForm.activitiesDesc || "") + '" placeholder="Ej. Ensamble, logística, atención comercial y gestión administrativa" /></div>' +
                '<div class="pp-field"><label>Plantilla total del centro (N · define Ecuación 1)</label><input id="psN" type="number" min="1" value="' + esc(state.orgForm.totalWorkers || 1) + '" /></div>' +
                '<div class="pp-field"><label>Presupuesto anual Programa 8.4 (MXN)</label><input id="psBudgetMx" value="' + esc(state.orgForm.budgetMxn || "") + '" placeholder="Ej. $45.000 MXN asignado" /></div>' +
                '<div class="pp-field" style="grid-column:1 / -1;"><label>Buzón confidencial de quejas (Guía IV / Numeral 8.1)</label><input id="psBuzon" value="' + esc(state.orgForm.buzon || "") + '" placeholder="Ej. buzon.etica@empresa.com o buzón físico comedor" /></div>' +
                '<div class="pp-field-sec">Responsable de la evaluación y Firmas (Numeral 7.7 h · NOM-019)</div>' +
                '<div class="pp-field"><label>Nombre completo del responsable</label><input id="psEval" value="' + esc(state.orgForm.evaluator || "") + '" /></div>' +
                '<div class="pp-field"><label>Cédula Profesional (SEP)</label><input id="psCed" value="' + esc(state.orgForm.cedula || "") + '" placeholder="Ej. 12345678" /></div>' +
                '<div class="pp-field"><label>Cargo / Perfil del responsable</label><input id="psEvalRole" value="' + esc(state.orgForm.evaluatorRole || "") + '" placeholder="Ej. Psicólogo Organizacional / RH" /></div>' +
                '<div class="pp-field"><label>Patrón / Representante Legal</label><input id="psRepMx" value="' + esc(state.orgForm.legalRep || "") + '" /></div>' +
                '<div class="pp-field" style="grid-column:1 / -1;"><label>Coordinador / Secretario Comisión de Seguridad e Higiene (NOM-019)</label><input id="psCsh" value="' + esc(state.orgForm.cshRep || "") + '" /></div>'
              : '<div class="pp-field"><label>RUC</label><input id="psRuc" value="' + esc(state.orgForm.ruc || "") + '" placeholder="1790000000001" /></div>' +
                '<div class="pp-field"><label>Ciudad / Centro</label><input id="psCity" value="' + esc(state.orgForm.city || "") + '" placeholder="Quito / Guayaquil" /></div>' +
                '<div class="pp-field"><label>Actividad económica / CIIU</label><input id="psCiiu" value="' + esc(state.orgForm.ciiu || "") + '" placeholder="Ej. C1071 · Manufactura" /></div>' +
                '<div class="pp-field"><label>Nivel de riesgo actividad (SISAT 00004-2026)</label><select id="psRisk"><option value="bajo"' + (state.orgForm.activityRisk === "bajo" ? " selected" : "") + '>Bajo (administrativo / oficina)</option><option value="medio"' + (!state.orgForm.activityRisk || state.orgForm.activityRisk === "medio" ? " selected" : "") + '>Medio (comercio / servicios / logística)</option><option value="alto"' + (state.orgForm.activityRisk === "alto" ? " selected" : "") + '>Alto (industria / construcción / minería)</option></select></div>' +
                '<div class="pp-field"><label>Nómina IESS total (define D.E. 255 / SUT / SISAT)</label><input id="psN" type="number" min="1" value="' + esc(state.orgForm.totalWorkers || 1) + '" /></div>' +
                '<div class="pp-field"><label>Presupuesto anual Programa SUT (USD)</label><input id="psBudget" value="' + esc(state.orgForm.sutBudget || "") + '" placeholder="Ej. USD 2.500 asignado" /></div>' +
                '<div class="pp-field-sec">Profesionales y Firmas Reglamentarias (D.E. 255 / SISAT)</div>' +
                '<div class="pp-field"><label>Psicólogo / Especialista evaluador</label><input id="psPsy" value="' + esc(state.orgForm.psychologist || "") + '" /></div>' +
                '<div class="pp-field"><label>Registro SENESCYT (Psicólogo)</label><input id="psPsyReg" value="' + esc(state.orgForm.psychologistReg || "") + '" placeholder="Ej. 1005-2022-XXXX" /></div>' +
                '<div class="pp-field"><label>Médico Ocupacional (SISAT)</label><input id="psDoc" value="' + esc(state.orgForm.doctor || "") + '" /></div>' +
                '<div class="pp-field"><label>Registro ACESS / MSP (Médico)</label><input id="psDocReg" value="' + esc(state.orgForm.doctorReg || "") + '" placeholder="Ej. ACESS-XXXX" /></div>' +
                '<div class="pp-field"><label>Técnico / Monitor SST</label><input id="psEval" value="' + esc(state.orgForm.evaluator || "") + '" /></div>' +
                '<div class="pp-field"><label>Registro MDT / SENESCYT (SST)</label><input id="psEvalReg" value="' + esc(state.orgForm.evaluatorReg || "") + '" placeholder="Ej. MDT-SST-XXXX" /></div>' +
                '<div class="pp-field"><label>Representante Legal / Empleador</label><input id="psRep" value="' + esc(state.orgForm.legalRep || "") + '" /></div>' +
                '<div class="pp-field"><label>Delegado SST Principal (10-49 trab.)</label><input id="psDel" value="' + esc(state.orgForm.delegate || "") + '" /></div>' +
                '<div class="pp-field"><label>Delegado SST Suplente (10-49 trab.)</label><input id="psDelAlt" value="' + esc(state.orgForm.delegateAlternate || "") + '" /></div>' +
                '<div class="pp-field"><label>Presidente Comité SST Paritario (50+)</label><input id="psComP" value="' + esc(state.orgForm.committeePresident || "") + '" /></div>' +
                '<div class="pp-field"><label>Secretario Comité SST Paritario (50+)</label><input id="psComS" value="' + esc(state.orgForm.committeeSecretary || "") + '" /></div>') +
          '</div>' +
          '<label style="display:flex;align-items:center;gap:8px;margin:14px 0;font-size:.84rem;color:#334155;cursor:pointer;">' +
            '<input id="psShowRes" type="checkbox" ' + (st.show_results ? 'checked' : '') + ' /> Permitir autorretroalimentación efímera al participante al terminar (solo visible para él)</label>' +
          '<div class="pp-actions" style="justify-content:space-between;margin-top:16px;">' +
            '<button type="button" id="psSave" class="pp-btn pp-btn-pri">Guardar cambios en la nube</button>' +
            '<button type="button" id="psDelStudy" class="pp-btn pp-btn-danger pp-btn-sm">Eliminar evaluación</button>' +
          '</div>' +
        '</div>';
      bg.classList.add("open");

      var psSaveBtn = document.getElementById("psSave");
      psSaveBtn.addEventListener("click", function () {
        withBusy(psSaveBtn, "Guardando...", async function () {
          var newTitle = document.getElementById("psTitle").value.trim() || st.title;
          state.areasList = document.getElementById("psAreas").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 30);
          state.orgForm.name = document.getElementById("psOrg").value.trim();
          state.orgForm.evaluator = document.getElementById("psEval").value.trim();
          state.orgForm.totalWorkers = Math.max(1, Number(document.getElementById("psN").value) || state.orgForm.totalWorkers || 1);
          if (isMx) {
            state.orgForm.rfc = document.getElementById("psRfc").value.trim();
            state.orgForm.imssReg = (document.getElementById("psImss") && document.getElementById("psImss").value.trim()) || "";
            state.orgForm.address = document.getElementById("psAddr").value.trim();
            state.orgForm.activity = document.getElementById("psAct").value.trim();
            state.orgForm.activitiesDesc = (document.getElementById("psActDesc") && document.getElementById("psActDesc").value.trim()) || "";
            state.orgForm.cedula = document.getElementById("psCed").value.trim();
            state.orgForm.evaluatorRole = (document.getElementById("psEvalRole") && document.getElementById("psEvalRole").value.trim()) || "";
            state.orgForm.legalRep = (document.getElementById("psRepMx") && document.getElementById("psRepMx").value.trim()) || "";
            state.orgForm.cshRep = (document.getElementById("psCsh") && document.getElementById("psCsh").value.trim()) || "";
            state.orgForm.budgetMxn = (document.getElementById("psBudgetMx") && document.getElementById("psBudgetMx").value.trim()) || "";
            state.orgForm.buzon = (document.getElementById("psBuzon") && document.getElementById("psBuzon").value.trim()) || "";
          } else {
            state.orgForm.ruc = document.getElementById("psRuc").value.trim();
            state.orgForm.city = document.getElementById("psCity").value.trim();
            state.orgForm.ciiu = document.getElementById("psCiiu").value.trim();
            state.orgForm.activityRisk = document.getElementById("psRisk").value || "medio";
            state.orgForm.sutBudget = document.getElementById("psBudget").value.trim();
            state.orgForm.psychologist = document.getElementById("psPsy").value.trim();
            state.orgForm.psychologistReg = document.getElementById("psPsyReg").value.trim();
            state.orgForm.doctor = document.getElementById("psDoc").value.trim();
            state.orgForm.doctorReg = document.getElementById("psDocReg").value.trim();
            state.orgForm.evaluatorReg = document.getElementById("psEvalReg").value.trim();
            state.orgForm.legalRep = document.getElementById("psRep").value.trim();
            state.orgForm.delegate = document.getElementById("psDel").value.trim();
            state.orgForm.delegateAlternate = document.getElementById("psDelAlt").value.trim();
            state.orgForm.committeePresident = document.getElementById("psComP").value.trim();
            state.orgForm.committeeSecretary = document.getElementById("psComS").value.trim();
          }
          var showR = document.getElementById("psShowRes").checked;
          var cleanOrgMeta = Object.assign({}, state.orgForm);
          delete cleanOrgMeta.logo;
          saveLocalMeta(cleanOrgMeta);
          var r = await fetch(API + "/api/studies/" + encodeURIComponent(st.code), {
            method: "PATCH",
            headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
            body: JSON.stringify({
              title: newTitle, institution: state.orgForm.name, report_evaluator: state.orgForm.evaluator,
              show_results: showR, areas_list: state.areasList, org_meta: cleanOrgMeta
            })
          });
          var j = await r.json().catch(function () { return {}; });
          if (!r.ok || j.ok === false) {
            throw new Error(j.error || "El servidor rechazó los ajustes (HTTP " + r.status + ")");
          }
          st.title = newTitle; st.institution = state.orgForm.name; st.report_evaluator = state.orgForm.evaluator; st.show_results = showR;
          bg.classList.remove("open");
          toast("Ajustes, registros y áreas guardados");
          render();
        });
      });

      document.getElementById("psDelStudy").addEventListener("click", async function () {
        var ok = await ppConfirm("Eliminar evaluación completa", "¿Eliminar permanentemente esta evaluación y todos sus registros anónimos? Esta acción no se puede deshacer.", "Eliminar evaluación");
        if (!ok) return;
        try {
          var r = await fetch(API + "/api/studies/" + encodeURIComponent(st.code), { method: "DELETE", headers: authHeaders() });
          if (r.ok) { location.href = "/app/"; }
          else toast("No se pudo eliminar", true);
        } catch (e) { toast("Error de red al eliminar", true); }
      });
    }

    function wireCommonControls(st, urls, fromGroup) {
      var backBtn = document.getElementById("ppBackBtn");
      if (backBtn && fromGroup) backBtn.addEventListener("click", function () { state.drillIdx = null; render(); });
      var refBtn = document.getElementById("ppRefreshBtn");
      if (refBtn) refBtn.addEventListener("click", function () { refBtn.classList.add("spinning"); fetchAll(); });
      var gearBtn = document.getElementById("ppGearBtn");
      if (gearBtn) gearBtn.addEventListener("click", function () { openSettingsModal(st); });
      var copyBtn = document.getElementById("ppCopyLink");
      if (copyBtn) copyBtn.addEventListener("click", function () { copyText(urls.partUrl, "Enlace anónimo copiado"); });
      var togBtn = document.getElementById("ppToggleOpen");
      if (togBtn) togBtn.addEventListener("click", async function () {
        var next = !st.is_open; st.is_open = next; render();
        try {
          await fetch(API + "/api/studies/" + encodeURIComponent(st.code), {
            method: "PATCH",
            headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
            body: JSON.stringify({ is_open: next })
          });
          toast(next ? "Enlace reactivado" : "Enlace cerrado");
        } catch (e) { toast("Error al actualizar estado", true); }
      });
    }

    function wireGroupHandlers(st, urls, grp, items, isG1, isUnlocked, audit) {
      var REP = global.BivecPsicoReports;
      var bc = state.summary.billing_context || {};
      var rowTs = items.map(function (x) { return Number(x.raw && x.raw.created_at); }).filter(function (v) { return isFinite(v) && v > 0; }).sort(function (a, b) { return a - b; });
      var firstRawTs = audit.first_response_ts || audit.first_consent_ts || (rowTs.length ? rowTs[0] : st.created_at);
      var lastRawTs = audit.last_response_ts || audit.last_consent_ts || (rowTs.length ? rowTs[rowTs.length - 1] : firstRawTs);
      var sealStr = audit.verify_seal || "";
      var auditObj = {
        studyCode: st.code,
        verifySeal: sealStr,
        totalN: (audit.total_n != null) ? audit.total_n : items.length,
        validN: (audit.valid_n != null) ? audit.valid_n : items.length,
        firstUtc: fmtUtc(firstRawTs),
        lastUtc: fmtUtc(lastRawTs),
        verifyUrl: "https://somosbivec.com/v/?c=" + encodeURIComponent(st.code) + (sealStr ? ("&s=" + encodeURIComponent(sealStr)) : "")
      };
      var effectiveOrg = Object.assign({}, state.orgForm, {
        totalWorkers: Math.max(items.length, Number(state.orgForm.totalWorkers) || items.length)
      });

      function openPaywall() {
        if (global.BivecPaywall && global.BivecPaywall.open) {
          global.BivecPaywall.open({
            trigger: suite === "nom035" ? "nom035_b2b" : "mdt58_b2b",
            studyCode: st.code, studyTitle: st.title, totalN: items.length,
            workspaceId: bc.workspace_id || st.workspace_id || "",
            userEmail: bc.email || "", authToken: getToken() || getGuestKey(),
            onUnlocked: function () { fetchAll(); }
          });
        }
      }

      var uc = document.getElementById("ppUnlockCard");
      if (uc) uc.addEventListener("click", openPaywall);
      /** Primero se ve el informe real, con marca de agua. El pago se ofrece ahí, cuando ya se sabe qué se compra. */
      async function verMuestra() {
        var by = await generateVectorPdf({ suite: suite, res: grp, isGroup: true, isG1: false, org: effectiveOrg, st: st, folio: st.code, returnBytes: true, pro: true, muestra: true });
        if (!by || !global.BivecDownload || !global.BivecDownload.traeVisor) return openPaywall();
        var V = await global.BivecDownload.traeVisor();
        V.pdf(new Blob([by], { type: "application/pdf" }), "muestra.pdf", { titulo: "Informe de " + (effectiveOrg.name || "tu grupo"), venta: { boton: "Descargar todo · $29", nota: "Un solo pago: PDF sin marca de agua, Word para editar, Excel" + (suite === "nom035" ? " y política." : " y plan para el SUT."), alTocar: openPaywall } });
      }
      ["ppUnlockMain", "ppUnlockTeaser"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("click", function () { withBusy(el, "Preparando el informe…", verMuestra); });
      });
      ["ppQrPoster", "ppQrPoster2"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener("click", function () {
          withBusy(el, "Generando QR...", function () {
            return downloadQrPosterPdf({ partUrl: urls.partUrl, title: st.title, orgName: effectiveOrg.name || st.institution, instLabel: urls.label, code: st.code });
          });
        });
      });

      var alChip = document.getElementById("ppAlertChip");
      if (alChip) alChip.addEventListener("click", function () { state.tab = "respuestas"; state.respFilter = "alert"; render(); });
      var flChip = document.getElementById("ppFlagChip");
      if (flChip) flChip.addEventListener("click", function () { state.tab = "respuestas"; state.respFilter = "flagged"; render(); });
      var tSum = document.getElementById("ppTabSum");
      if (tSum) tSum.addEventListener("click", function () { state.tab = "resumen"; render(); });
      var tResp = document.getElementById("ppTabResp");
      if (tResp) tResp.addEventListener("click", function () { state.tab = "respuestas"; render(); });

      document.querySelectorAll(".pp-fpill[data-rf]").forEach(function (b) {
        b.addEventListener("click", function () { state.respFilter = b.getAttribute("data-rf"); render(); });
      });
      var srch = document.getElementById("ppRespSearch");
      if (srch) srch.addEventListener("input", function () {
        var pos = srch.selectionStart || srch.value.length;
        state.respSearch = srch.value; render();
        var s2 = document.getElementById("ppRespSearch");
        if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
      });
      if (isG1) {
        document.querySelectorAll("[data-drill]").forEach(function (b) {
          b.addEventListener("click", function () { state.drillIdx = Number(b.getAttribute("data-drill")); render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
        });
        var rosterBtn = document.getElementById("ppOpenLocalRoster");
        if (rosterBtn && global.BivecLocalRoster) {
          rosterBtn.addEventListener("click", function () {
            if (typeof global.BivecLocalRoster.openLoadModal === "function") {
              global.BivecLocalRoster.openLoadModal({ studyCode: st.code, onLoaded: function () { render(); } });
            }
          });
        }
      }
      // Delete single test submission handler
      document.querySelectorAll(".pp-del-proto").forEach(function (b) {
        b.addEventListener("click", async function () {
          var pid = b.getAttribute("data-pid");
          var ok = await ppConfirm("Eliminar protocolo de prueba", "¿Eliminar este protocolo individual (útil para borrar envíos de prueba antes de emitir el informe oficial)?", "Eliminar protocolo");
          if (!ok) return;
          try {
            var r = await fetch(API + "/api/studies/" + encodeURIComponent(st.code) + "/protocols/" + encodeURIComponent(pid), {
              method: "DELETE", headers: authHeaders()
            });
            if (r.ok) { toast("Protocolo eliminado"); fetchAll(); }
            else toast("No se pudo eliminar el protocolo", true);
          } catch (e) { toast("Error de red al eliminar", true); }
        });
      });

      var rawRowsNom = suite === "nom035" ? items.map(function (x) { return { area: x.area, responses: x.decoded.responses, cFinal: x.scored.cFinal, levelLabel: x.scored.levelLabel }; }) : [];
      var rawRowsMdt = suite === "mdt58" ? items.map(function (x) { return { area: x.area, responses: x.decoded.responses, total: x.scored.total, bandLabel: x.scored.band.label }; }) : [];

      var bZip = document.getElementById("ppGrpZip");
      if (bZip) bZip.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        withBusy(bZip, "Empaquetando .zip...", async function () {
          toast("Empaquetando Carpeta Oficial (.zip)...");
          var pdfBytes = await generateVectorPdf({ suite: suite, res: grp, isGroup: true, isG1: false, org: effectiveOrg, st: st, folio: st.code, returnBytes: true, pro: true }).catch(function () { return null; });
          var qrPdfBytes = await downloadQrPosterPdf({ partUrl: urls.partUrl, title: st.title, orgName: effectiveOrg.name || st.institution, instLabel: urls.label, code: st.code, returnBytes: true }).catch(function () { return null; });
          if (suite === "nom035") await REP.downloadNom035ZipBundle({ result: grp, org: effectiveOrg, audit: auditObj, rawRows: rawRowsNom, pdfBytes: pdfBytes, qrPdfBytes: qrPdfBytes });
          else await REP.downloadMdt58ZipBundle({ result: grp, org: effectiveOrg, audit: auditObj, rawRows: rawRowsMdt, pdfBytes: pdfBytes, qrPdfBytes: qrPdfBytes });
          toast("Carpeta completa (.zip) descargada");
        });
      });
      var bG1Grp = document.getElementById("ppG1GrpDocx");
      if (bG1Grp) bG1Grp.addEventListener("click", function () {
        withBusy(bG1Grp, "Generando Word...", function () { return REP.downloadNom035Guia1GroupDocx({ result: grp, org: effectiveOrg, audit: auditObj }); });
      });
      var bDocx = document.getElementById("ppGrpDocx");
      if (bDocx) bDocx.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        withBusy(bDocx, "Generando Word...", function () {
          return suite === "nom035"
            ? REP.downloadNom035Docx({ result: grp, org: effectiveOrg, audit: auditObj })
            : REP.downloadMdt58TecnicoDocx({ result: grp, org: effectiveOrg, audit: auditObj });
        });
      });
      var bPlan = document.getElementById("ppGrpPlan");
      if (bPlan) bPlan.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        withBusy(bPlan, "Generando Anexo...", function () { return REP.downloadMdt58PlanSutDocx({ result: grp, org: effectiveOrg }); });
      });
      var bXlsx = document.getElementById("ppGrpXlsx");
      if (bXlsx) bXlsx.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        withBusy(bXlsx, "Generando Excel...", function () {
          return suite === "nom035"
            ? REP.downloadNom035Xlsx({ result: grp, org: effectiveOrg, rawRows: rawRowsNom })
            : REP.downloadMdt58Xlsx({ result: grp, org: effectiveOrg, rawRows: rawRowsMdt });
        });
      });
      var bPrt = document.getElementById("ppGrpPrint");
      if (bPrt) bPrt.addEventListener("click", function () {
        if (!isUnlocked && !isG1) { openPaywall(); return; }
        withBusy(bPrt, "Generando PDF...", function () {
          return generateVectorPdf({ suite: suite, res: grp, isGroup: true, isG1: isG1, org: effectiveOrg, st: st, folio: st.code, pro: !isG1 });
        });
      });
      var bPol = document.getElementById("ppBtnPol");
      if (bPol) bPol.addEventListener("click", function () {
        withBusy(bPol, "Generando Política...", function () { return REP.downloadNom035PoliticaDocx({ org: effectiveOrg }); });
      });
      var bCon = document.getElementById("ppBtnConsent");
      if (bCon) bCon.addEventListener("click", function () {
        if (global.BivecConsent && global.BivecConsent.openAnexoModal) {
          global.BivecConsent.openAnexoModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit, clinic: state.orgForm.name, evaluator: state.orgForm.evaluator, instrument_id: urls.instId, totalN: items.length
          });
        }
      });
      var bVer = document.getElementById("ppBtnVerify");
      if (bVer) bVer.addEventListener("click", function () {
        if (!isUnlocked && !isG1) { openPaywall(); return; }
        if (global.BivecConsent && global.BivecConsent.openVerificationAnnexModal) {
          global.BivecConsent.openVerificationAnnexModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit, clinic: state.orgForm.name, evaluator: state.orgForm.evaluator, instrument_id: urls.instId, totalN: items.length
          });
        } else window.open("/v/?c=" + encodeURIComponent(st.code), "_blank");
      });
      if (!isG1 && isUnlocked && global.BivecGroupNetwork) {
        global.BivecGroupNetwork.wireCard("psicoGroupNetCard", {
          family: suite === "nom035" ? "nom035" : "mdt58",
          items: items
        });
      }
    }

    fetchAll();
  }

  global.BivecPsicoPanel = {
    mount: mount,
    generateVectorPdf: generateVectorPdf,
    downloadParticipantReceiptPdf: downloadParticipantReceiptPdf,
    downloadQrPosterPdf: downloadQrPosterPdf,
    buildLocalQrMatrix: buildLocalQrMatrix
  };
})(typeof window !== "undefined" ? window : this);

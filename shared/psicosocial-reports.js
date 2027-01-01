/* ==========================================================================
 * BIVEC Open Lab · Generador Editorial Maestro Word (.docx), Excel (.xlsx) y Carpeta (.zip) v5.0
 * Suites Psicosociales Oficiales:
 *   1) México: NOM-035-STPS-2018 (DOF 23/10/2018 · Numeral 7.7 · 8.4/8.5 · 25 Dimensiones · Guía I · Guía IV · Nueva LFPDPPP 2025)
 *   2) Ecuador: MDT-58 Vigente 2026 (Documento Maestro Unificado: Informe Técnico + Programa SUT 3 Niveles · D.E. 255 · MDT-2024-196 · MDT-2025-102/186 · SISAT 00004-2026 · LOPDP/SPDP 2026)
 * - 100 % local en navegador (0 dependencias externas, ECMA-376 estricto)
 * - Portada ejecutiva sin encabezado (<w:titlePg/>), Tabla de Contenido automática (TOC + settings.xml),
 *   <w:cantSplit/>, <w:keepNext/>, saltos reales <w:br/>, relación de aspecto real del logo PNG
 * - Gráficos 300 DPI: barras apiladas 100 % con leyenda multilínea, barras priorizadas y Mapa de Calor Área x Dominio/Dimensión
 * - Excel nativo (.xlsx) sin macros VBA + Matriz SPSS blindada (áreas n < 5 y supresión secundaria enmascaradas)
 * - Carpeta Completa (.zip) de 1 clic para inspección STPS / SUT
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(root);
  else root.BivecPsicoReports = factory(root);
})(typeof globalThis !== "undefined" ? globalThis : (typeof self !== "undefined" ? self : this), function (root) {
  "use strict";

  var BRAND_HEX = "142B47";
  var TEAL_HEX = "0F766E";
  var PAGE_W = 9752;       // A4 usable width: 11906 - 2*1077 DXA (17.20 cm)
  var CHART_CX_EMU = 6192520; // 9752 * 635 EMU (310.1 DPI at 2100 px)

  // -------------------------------------------------------------------------
  // 1. Hybrid DEFLATE / Store ZIP + CRC32 (ECMA-376 OPC Compliant · 0 Browser Deps)
  // -------------------------------------------------------------------------
  var _nodeZlib = null;
  (function () {
    try {
      if (typeof process !== "undefined" && process.versions && process.versions.node && typeof require === "function") {
        _nodeZlib = require("zlib");
      }
    } catch (e) { _nodeZlib = null; }
  })();

  var ALREADY_COMPRESSED_RE = /\.(png|jpe?g|webp|gif|docx|xlsx|pptx|zip|gz)$/i;

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function strBytes(s) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(String(s));
    return Uint8Array.from(Buffer.from(String(s), "utf8"));
  }

  function dosNow() {
    var d = new Date();
    var time = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((d.getSeconds() >> 1) & 0x1f);
    var date = (((Math.max(1980, d.getFullYear()) - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
    return { time: time, date: date };
  }

  function packZipPrepared(prepared) {
    var locals = [], centrals = [], off = 0, ts = dosNow();
    for (var i = 0; i < prepared.length; i++) {
      var p = prepared[i];
      var nm = p.nm, payload = p.payload, rawLen = p.rawLen, crc = p.crc, method = p.method, flag = p.flag;
      var lh = new Uint8Array(30 + nm.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, flag, true);
      dv.setUint16(8, method, true);
      dv.setUint16(10, ts.time, true);
      dv.setUint16(12, ts.date, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, payload.length, true);
      dv.setUint32(22, rawLen, true);
      dv.setUint16(26, nm.length, true);
      lh.set(nm, 30);
      locals.push(lh, payload);

      var ch = new Uint8Array(46 + nm.length);
      var cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, flag, true);
      cdv.setUint16(10, method, true);
      cdv.setUint16(12, ts.time, true);
      cdv.setUint16(14, ts.date, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, payload.length, true);
      cdv.setUint32(24, rawLen, true);
      cdv.setUint16(28, nm.length, true);
      cdv.setUint32(42, off, true);
      ch.set(nm, 46);
      centrals.push(ch);
      off += lh.length + payload.length;
    }
    var cSize = centrals.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, prepared.length, true);
    edv.setUint16(10, prepared.length, true);
    edv.setUint32(12, cSize, true);
    edv.setUint32(16, off, true);
    var out = new Uint8Array(off + cSize + 22);
    var pos = 0;
    locals.concat(centrals, [eocd]).forEach(function (part) { out.set(part, pos); pos += part.length; });
    return out;
  }

  function buildZip(entries) {
    var prepared = entries.map(function (e) {
      var nm = strBytes(e.name);
      var dt = (e.content instanceof Uint8Array) ? e.content : strBytes(e.content);
      var crc = crc32(dt);
      var flag = /[^\x00-\x7F]/.test(e.name) ? 0x0800 : 0;
      var payload = dt, method = 0;
      if (_nodeZlib && dt.length >= 64 && !ALREADY_COMPRESSED_RE.test(e.name)) {
        try {
          var comp = _nodeZlib.deflateRawSync(dt, { level: 9 });
          if (comp.length < dt.length) {
            payload = new Uint8Array(comp.buffer, comp.byteOffset, comp.byteLength);
            method = 8;
          }
        } catch (err) {}
      }
      return { nm: nm, payload: payload, rawLen: dt.length, crc: crc, method: method, flag: flag };
    });
    return packZipPrepared(prepared);
  }

  function deflateRawAsync(dt) {
    if (_nodeZlib) {
      var c = _nodeZlib.deflateRawSync(dt, { level: 9 });
      return Promise.resolve(new Uint8Array(c.buffer, c.byteOffset, c.byteLength));
    }
    if (typeof CompressionStream === "undefined" || typeof Blob === "undefined" || typeof Response === "undefined") {
      return Promise.resolve(null);
    }
    try {
      var sRaw = new Blob([dt]).stream().pipeThrough(new CompressionStream("deflate-raw"));
      return new Response(sRaw).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    } catch (e1) {
      try {
        var sZlib = new Blob([dt]).stream().pipeThrough(new CompressionStream("deflate"));
        return new Response(sZlib).arrayBuffer().then(function (b) {
          var u8 = new Uint8Array(b);
          if (u8.length < 6) return null;
          var hdrLen = (u8[1] & 0x20) ? 6 : 2;
          return u8.subarray(hdrLen, u8.length - 4);
        });
      } catch (e2) {
        return Promise.resolve(null);
      }
    }
  }

  function buildZipCompressed(entries) {
    if (_nodeZlib || typeof CompressionStream === "undefined") {
      return Promise.resolve(buildZip(entries));
    }
    return Promise.all(entries.map(function (e) {
      var nm = strBytes(e.name);
      var dt = (e.content instanceof Uint8Array) ? e.content : strBytes(e.content);
      var crc = crc32(dt);
      var flag = /[^\x00-\x7F]/.test(e.name) ? 0x0800 : 0;
      if (dt.length < 64 || ALREADY_COMPRESSED_RE.test(e.name)) {
        return Promise.resolve({ nm: nm, payload: dt, rawLen: dt.length, crc: crc, method: 0, flag: flag });
      }
      return deflateRawAsync(dt).then(function (comp) {
        var useDeflate = comp && comp.length < dt.length;
        return { nm: nm, payload: useDeflate ? comp : dt, rawLen: dt.length, crc: crc, method: useDeflate ? 8 : 0, flag: flag };
      }).catch(function () {
        return { nm: nm, payload: dt, rawLen: dt.length, crc: crc, method: 0, flag: flag };
      });
    })).then(packZipPrepared);
  }

  function xEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return "-";
    return Number(v).toFixed(dec == null ? 2 : dec).replace(".", ",");
  }

  function todayES() {
    try { return new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  function cleanVal(v, fallback) {
    var s = String(v == null ? "" : v).trim();
    return s || fallback;
  }

  function triggerDownload(bytes, filename, mime) {
    if (typeof document === "undefined") return bytes;
    var blob = new Blob([bytes], { type: mime });
    if (root.BivecDownload && typeof root.BivecDownload.smartDownload === "function") {
      root.BivecDownload.smartDownload(blob, filename);
      return bytes;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return bytes;
  }

  // -------------------------------------------------------------------------
  // 2. 310 DPI Anti-Clipped Canvas PNG Chart Generators (W = 2100 px)
  // -------------------------------------------------------------------------
  function canvasToPngBytes(cv) {
    var b64 = cv.toDataURL("image/png").split(",")[1];
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function drawRoundRect(g, x, y, w, h, r) {
    if (w <= 0 || h <= 0) return;
    if (typeof g.roundRect === "function") { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); return; }
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill();
  }

  function renderHorizBarsPng(title, items) {
    if (typeof document === "undefined" || !items || !items.length) return null;
    try {
      var W = 2100, rowH = 92, padT = 114, padB = 56;
      var H = padT + items.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;

      // Dynamic padR measurement so right badges NEVER clip!
      var badgeFontSz = 24;
      g.font = "700 " + badgeFontSz + "px Calibri, Arial, sans-serif";
      var maxBadgeW = 0;
      items.forEach(function (it) {
        var bw = g.measureText(String(it.badge || it.value || "")).width;
        if (bw > maxBadgeW) maxBadgeW = bw;
      });
      var maxAllowedPadR = Math.round(W * 0.36);
      if (maxBadgeW + 64 > maxAllowedPadR) {
        badgeFontSz = Math.max(18, Math.floor(badgeFontSz * ((maxAllowedPadR - 64) / maxBadgeW)));
        g.font = "700 " + badgeFontSz + "px Calibri, Arial, sans-serif";
        maxBadgeW = 0;
        items.forEach(function (it) { maxBadgeW = Math.max(maxBadgeW, g.measureText(String(it.badge || it.value || "")).width); });
      }
      var padR = Math.max(260, Math.ceil(maxBadgeW) + 64);

      g.font = "600 25px Calibri, Arial, sans-serif";
      var maxLblW = 0;
      items.forEach(function (it) { maxLblW = Math.max(maxLblW, g.measureText(String(it.label || "")).width); });
      var padL = Math.min(Math.round(W * 0.33), Math.max(460, Math.ceil(maxLblW) + 56));
      var cw = W - padL - padR;

      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 3);
      g.fillStyle = "#142B47"; g.font = "700 32px Calibri, Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 48, 60);
      g.strokeStyle = "#E2E8F0"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(48, 84); g.lineTo(W - 48, 84); g.stroke();

      [0, 0.25, 0.5, 0.75, 1].forEach(function (r) {
        var gx = Math.round(padL + r * cw);
        g.strokeStyle = r === 0 ? "#CBD5E1" : "#F1F5F9"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(gx, padT - 6); g.lineTo(gx, H - padB + 4); g.stroke();
        g.fillStyle = "#64748B"; g.font = "600 19px Calibri, Arial, sans-serif"; g.textAlign = "center";
        g.fillText(Math.round(r * 100) + "%", gx, H - 16);
      });

      items.forEach(function (it, idx) {
        var y = padT + idx * rowH + 14;
        var barH = 48;
        g.fillStyle = "#0F172A"; g.font = "600 25px Calibri, Arial, sans-serif"; g.textAlign = "right";
        var lbl = String(it.label || "");
        if (g.measureText(lbl).width > (padL - 72)) {
          while (lbl.length > 8 && g.measureText(lbl + "...").width > (padL - 72)) lbl = lbl.slice(0, -1);
          lbl = lbl.trim() + "...";
        }
        g.fillText(lbl, padL - 24, y + 32);

        g.fillStyle = "#F1F5F9"; drawRoundRect(g, padL, y, cw, barH, 8);
        var ratio = Math.max(0.015, Math.min(1, (Number(it.value) || 0) / (Number(it.max) || 1)));
        g.fillStyle = it.color || "#142B47";
        drawRoundRect(g, padL, y, Math.max(10, ratio * cw), barH, 8);

        if (it.cutRatio != null && it.cutRatio > 0 && it.cutRatio <= 1) {
          var cx = Math.round(padL + it.cutRatio * cw);
          g.strokeStyle = "#DC2626"; g.lineWidth = 4.5;
          g.beginPath(); g.moveTo(cx, y - 8); g.lineTo(cx, y + barH + 8); g.stroke();
        }
        g.fillStyle = "#0F172A"; g.font = "700 " + badgeFontSz + "px Calibri, Arial, sans-serif"; g.textAlign = "left";
        g.fillText(String(it.badge || it.value), padL + cw + 22, y + 32);
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  function renderStackedBarPng(title, segments) {
    if (typeof document === "undefined" || !segments || !segments.length) return null;
    try {
      var W = 2100;
      var tmpCv = document.createElement("canvas");
      var tg = tmpCv.getContext("2d");
      if (!tg) return null;
      tg.font = "600 24px Calibri, Arial, sans-serif";
      var lx0 = 48, legRows = 1;
      segments.forEach(function (seg) {
        var txt = seg.label + ": " + (seg.count != null ? (seg.count + " (") : "") + fmtNum(seg.pct, 1) + "%" + (seg.count != null ? ")" : "");
        var iw = tg.measureText(txt).width + 74;
        if (lx0 + iw > W - 48 && lx0 > 48) { lx0 = 48; legRows++; }
        lx0 += iw;
      });
      var H = 256 + (legRows - 1) * 44;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 3);
      g.fillStyle = "#142B47"; g.font = "700 32px Calibri, Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 48, 60);
      var bx = 48, by = 88, bw = W - 96, bh = 78;
      g.fillStyle = "#E2E8F0"; drawRoundRect(g, bx, by, bw, bh, 10);
      var total = segments.reduce(function (s, x) { return s + (Number(x.pct) || 0); }, 0) || 100;
      var curX = bx;
      segments.forEach(function (seg) {
        var sw = Math.round(((Number(seg.pct) || 0) / total) * bw);
        if (sw > 0) {
          g.fillStyle = seg.color || "#142B47";
          g.fillRect(curX, by, sw, bh);
          if (sw >= 96) {
            g.fillStyle = "#FFFFFF"; g.font = "700 26px Calibri, Arial, sans-serif"; g.textAlign = "center";
            g.fillText(Math.round(seg.pct) + "%", curX + sw / 2, by + 48);
          }
          curX += sw;
        }
      });
      var lx = 48, ly = 216;
      g.textAlign = "left"; g.font = "600 24px Calibri, Arial, sans-serif";
      segments.forEach(function (seg) {
        var txt = seg.label + ": " + (seg.count != null ? (seg.count + " (") : "") + fmtNum(seg.pct, 1) + "%" + (seg.count != null ? ")" : "");
        var itemW = g.measureText(txt).width + 74;
        if (lx + itemW > W - 48 && lx > 48) { lx = 48; ly += 44; }
        g.fillStyle = seg.color || "#142B47"; drawRoundRect(g, lx, ly - 20, 22, 22, 4);
        g.fillStyle = "#1E293B";
        g.fillText(txt, lx + 30, ly);
        lx += itemW;
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  function render100PctStackedPng(title, rows, legendItems) {
    if (typeof document === "undefined" || !rows || !rows.length) return null;
    try {
      var W = 2100, rowH = 78, padR = 56, padT = 148, padB = 40;
      var H = padT + rows.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.font = "600 24px Calibri, Arial, sans-serif";
      var maxLblW = 0;
      rows.forEach(function (r) { maxLblW = Math.max(maxLblW, g.measureText(String(r.label || "")).width); });
      var padL = Math.min(680, Math.max(460, Math.ceil(maxLblW) + 56));

      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 3);
      g.fillStyle = "#142B47"; g.font = "700 32px Calibri, Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 48, 58);

      var lx = 48, ly = 106;
      g.font = "600 23px Calibri, Arial, sans-serif";
      (legendItems || []).forEach(function (lg) {
        g.fillStyle = lg.color; drawRoundRect(g, lx, ly - 19, 20, 20, 4);
        g.fillStyle = "#334155"; g.fillText(lg.label, lx + 28, ly);
        lx += g.measureText(lg.label).width + 64;
      });
      var cw = W - padL - padR;
      rows.forEach(function (r, idx) {
        var y = padT + idx * rowH + 12;
        g.fillStyle = "#0F172A"; g.font = "600 24px Calibri, Arial, sans-serif"; g.textAlign = "right";
        var lbl = String(r.label || "");
        if (g.measureText(lbl).width > (padL - 72)) {
          while (lbl.length > 8 && g.measureText(lbl + "...").width > (padL - 72)) lbl = lbl.slice(0, -1);
          lbl = lbl.trim() + "...";
        }
        g.fillText(lbl, padL - 22, y + 32);
        var cx = padL;
        r.segs.forEach(function (s) {
          var sw = Math.round((Math.max(0, Number(s.pct) || 0) / 100) * cw);
          if (sw > 0) {
            g.fillStyle = s.color; g.fillRect(cx, y, sw, 46);
            if (sw >= 76) {
              g.fillStyle = "#FFFFFF"; g.font = "700 21px Calibri, Arial, sans-serif"; g.textAlign = "center";
              g.fillText(Math.round(s.pct) + "%", cx + sw / 2, y + 30);
            }
            cx += sw;
          }
        });
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  function renderHeatmapPng(title, colHeaders, rowItems) {
    if (typeof document === "undefined" || !rowItems || !rowItems.length || !colHeaders || !colHeaders.length) return null;
    try {
      var W = 2100, padR = 44, padT = 168, rowH = 74, padB = 38;
      var H = padT + rowItems.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.font = "600 22px Calibri, Arial, sans-serif";
      var maxAW = 0;
      rowItems.forEach(function (ri) { maxAW = Math.max(maxAW, g.measureText(String(ri.area || "") + " (n=" + ri.n + ")").width); });
      var padL = Math.min(480, Math.max(320, Math.ceil(maxAW) + 56));

      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 3);
      g.fillStyle = "#142B47"; g.font = "700 32px Calibri, Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 44, 58);

      var colW = Math.floor((W - padL - padR) / colHeaders.length);
      g.fillStyle = "#F1F5F9"; drawRoundRect(g, 44, 82, W - 88, 72, 8);
      g.fillStyle = "#142B47"; g.font = "700 21px Calibri, Arial, sans-serif"; g.textAlign = "left";
      g.fillText("Área (n >= 5)", 60, 126);
      g.textAlign = "center"; g.font = "700 20px Calibri, Arial, sans-serif";
      colHeaders.forEach(function (ch, ci) {
        var cx = padL + ci * colW + colW / 2;
        var words = String(ch || "").split(/\s+/);
        if (words.length >= 2 && colW < 210) {
          g.fillText(words[0].slice(0, 12), cx, 112);
          g.fillText(words.slice(1).join(" ").slice(0, 12), cx, 138);
        } else {
          g.fillText(String(ch || "").slice(0, 14), cx, 126);
        }
      });

      rowItems.forEach(function (ri, idx) {
        var y = padT + idx * rowH;
        g.fillStyle = "#0F172A"; g.font = "600 22px Calibri, Arial, sans-serif"; g.textAlign = "left";
        var aLbl = String(ri.area || "") + " (n=" + ri.n + ")";
        if (g.measureText(aLbl).width > (padL - 70)) {
          while (aLbl.length > 8 && g.measureText(aLbl + "...").width > (padL - 70)) aLbl = aLbl.slice(0, -1);
          aLbl = aLbl.trim() + "...";
        }
        g.fillText(aLbl, 56, y + 45);
        ri.cells.forEach(function (c, ci) {
          var x = padL + ci * colW + 5;
          g.fillStyle = "#" + String(c.bgHex || "F8FAFC").replace("#", "");
          drawRoundRect(g, x, y + 8, colW - 10, rowH - 16, 8);
          g.fillStyle = "#" + String(c.fgHex || "0F172A").replace("#", "");
          g.font = "700 23px Calibri, Arial, sans-serif"; g.textAlign = "center";
          g.fillText(String(c.text || "-"), x + (colW - 10) / 2, y + 45);
        });
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  // Single-source-of-truth chart specs shared between Browser Canvas & Static Node Pillow 310 DPI renderer
  function buildMdt58ChartSpecs(res, opts) {
    opts = opts || {};
    var isGroup = !!(res && res.n != null && res.global);
    var isSuppressed = isGroup && res.n < 5;
    var sortedDims = (res.dimensions || []).slice().sort(function (a, b) {
      return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
    });
    var specs = {};
    if (isGroup && !isSuppressed) {
      specs.dist = {
        type: "stacked",
        title: "Distribución del Personal por Nivel de Riesgo Global (MDT-58 · 3 niveles)",
        segments: [
          { label: "Riesgo Bajo", count: res.global.countBajo, pct: res.global.pctBajo, color: "#0F766E" },
          { label: "Riesgo Medio", count: res.global.countMedio, pct: res.global.pctMedio, color: "#D97706" },
          { label: "Riesgo Alto", count: res.global.countAlto, pct: res.global.pctAlto, color: "#DC2626" }
        ]
      };
    }
    specs.bars = {
      type: "bars",
      title: "MDT-58 Ecuador · 8 Dimensiones Priorizadas (menor puntaje = mayor riesgo)",
      items: sortedDims.map(function (d) {
        return {
          label: d.code + ". " + d.name,
          value: isGroup ? d.avg : d.score,
          max: d.max,
          color: d.band.color,
          badge: fmtNum(isGroup ? d.avg : d.score, isGroup ? 1 : 0) + "/" + d.max + " · " + d.band.label + (isGroup && !isSuppressed ? (" (" + Math.round(d.pctAlto) + "% Alto)") : "")
        };
      })
    };
    if (isGroup && res.n >= 10) {
      specs.stacked = {
        type: "stacked100",
        title: "Distribución Porcentual al 100 % por Dimensión MDT-58 (Alto / Medio / Bajo)",
        rows: sortedDims.map(function (d) {
          return {
            label: d.code + ". " + d.name,
            segs: [
              { pct: d.pctAlto, color: "#DC2626" },
              { pct: d.pctMedio, color: "#D97706" },
              { pct: d.pctBajo, color: "#0F766E" }
            ]
          };
        }),
        legend: [{ label: "Riesgo Alto", color: "#DC2626" }, { label: "Riesgo Medio", color: "#D97706" }, { label: "Riesgo Bajo", color: "#0F766E" }]
      };
    }
    if (isGroup && !isSuppressed && res.areaDimMatrix && res.areaDimMatrix.length) {
      specs.heatmap = {
        type: "heatmap",
        title: "Mapa de Calor IPER Ecuador · Promedio por Área x Dimensión MDT-58 (n >= 5)",
        colHeaders: (res.dimensions || []).map(function (d) { return d.code; }),
        rowItems: res.areaDimMatrix.map(function (row) {
          return {
            area: row.area,
            n: row.n,
            cells: row.dimensions.map(function (dc) {
              var st = levelCellStyle(dc.band.label);
              return { text: fmtNum(dc.avg, 1), bgHex: st.fill || "F8FAFC", fgHex: st.color || "111827" };
            })
          };
        })
      };
    }
    return specs;
  }

  function buildNom035ChartSpecs(res) {
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var isSuppressed = isGroup && res.n < 5;
    var specs = {};
    if (isGroup && !isSuppressed && res.distribution) {
      specs.dist = {
        type: "stacked",
        title: "Distribución del Personal por Nivel de Riesgo Global (NOM-035 · 5 niveles DOF)",
        segments: [
          { label: "Nulo", count: res.distribution.nulo || 0, pct: ((res.distribution.nulo || 0) / res.n) * 100, color: "#0284C7" },
          { label: "Bajo", count: res.distribution.bajo || 0, pct: ((res.distribution.bajo || 0) / res.n) * 100, color: "#15803D" },
          { label: "Medio", count: res.distribution.medio || 0, pct: ((res.distribution.medio || 0) / res.n) * 100, color: "#CA8A04" },
          { label: "Alto", count: res.distribution.alto || 0, pct: ((res.distribution.alto || 0) / res.n) * 100, color: "#EA580C" },
          { label: "Muy alto", count: res.distribution.muy_alto || 0, pct: ((res.distribution.muy_alto || 0) / res.n) * 100, color: "#DC2626" }
        ]
      };
    }
    if (res.domains && res.domains.length) {
      var sortedD = res.domains.slice().sort(function (a, b) {
        return isGroup ? (b.highRiskPct - a.highRiskPct || b.mean - a.mean) : ((b.score / Math.max(1, b.max)) - (a.score / Math.max(1, a.max)));
      });
      specs.bars = {
        type: "bars",
        title: "NOM-035-STPS-2018 · Dominios Priorizados (mayor a menor riesgo)",
        items: sortedD.map(function (d) {
          return {
            label: d.name,
            value: isGroup ? d.mean : d.score,
            max: d.max || 40,
            color: d.color || "#142B47",
            badge: fmtNum(isGroup ? d.mean : d.score, isGroup ? 1 : 0) + " · " + d.levelLabel + (isGroup && !isSuppressed ? (" (" + Math.round(d.highRiskPct) + "% A/MA)") : "")
          };
        })
      };
      if (isGroup && res.n >= 10 && sortedD[0] && sortedD[0].dist) {
        specs.stacked = {
          type: "stacked100",
          title: "Distribución Porcentual al 100 % por Dominio (Nulo / Bajo / Medio / Alto / Muy alto)",
          rows: sortedD.map(function (d) {
            return {
              label: d.name,
              segs: [
                { pct: (d.dist.nulo / res.n) * 100, color: "#0284C7" },
                { pct: (d.dist.bajo / res.n) * 100, color: "#15803D" },
                { pct: (d.dist.medio / res.n) * 100, color: "#CA8A04" },
                { pct: (d.dist.alto / res.n) * 100, color: "#EA580C" },
                { pct: (d.dist.muy_alto / res.n) * 100, color: "#DC2626" }
              ]
            };
          }),
          legend: [{ label: "Nulo", color: "#0284C7" }, { label: "Bajo", color: "#15803D" }, { label: "Medio", color: "#CA8A04" }, { label: "Alto", color: "#EA580C" }, { label: "Muy alto", color: "#DC2626" }]
        };
      }
      if (isGroup && !isSuppressed && res.areaDomainMatrix && res.areaDomainMatrix.length) {
        var DOM_SHORT_MAP = {
          "Condiciones en el ambiente de trabajo": "Ambiente",
          "Carga de trabajo": "Carga",
          "Falta de control sobre el trabajo": "Control",
          "Jornada de trabajo": "Jornada",
          "Interferencia en la relación trabajo-familia": "Trab.-Fam.",
          "Liderazgo": "Liderazgo",
          "Relaciones en el trabajo": "Relaciones",
          "Violencia": "Violencia",
          "Reconocimiento del desempeño": "Reconocim.",
          "Insuficiente sentido de pertenencia e inestabilidad": "Pertenencia"
        };
        var shortDomHdrs = res.domains.map(function (d) { return DOM_SHORT_MAP[d.name] || d.name.slice(0, 11); });
        specs.heatmap = {
          type: "heatmap",
          title: "Mapa de Calor NOM-035 · Promedio por Área x Dominio (áreas n >= 5)",
          colHeaders: shortDomHdrs,
          rowItems: res.areaDomainMatrix.map(function (row) {
            return {
              area: row.area,
              n: row.n,
              cells: row.domains.map(function (dc) {
                var st = levelCellStyle(dc.levelLabel);
                return { text: fmtNum(dc.mean, 1), bgHex: st.fill || "F8FAFC", fgHex: st.color || "111827" };
              })
            };
          })
        };
      }
    }
    return specs;
  }

  // -------------------------------------------------------------------------
  // 3. Domain & Dimension Playbooks
  // -------------------------------------------------------------------------
  var NOM035_DOMAIN_PLAYBOOK = {
    "Condiciones en el ambiente de trabajo": {
      interp: "Refleja percepción de inseguridad física, ruido, iluminación, ergonomía o exposición a peligros en las instalaciones.",
      n1: "Auditar condiciones físicas e higiene industrial (NOM-011/025/036), mantenimiento preventivo y dotación de EPP.",
      n2: "Recorridos conjuntos con la Comisión de Seguridad e Higiene (NOM-019) y mesas de mejora con el área afectada.",
      n3: "Seguimiento médico ocupacional a personal expuesto a condiciones críticas o incidentes previos.",
      evid: "Actas de Comisión de Seguridad e Higiene, bitácora fotográfica de correcciones y órdenes de mantenimiento.",
      kpi: "% hallazgos físicos corregidos en 60 días (meta >= 90 %)"
    },
    "Carga de trabajo": {
      interp: "Indica saturación cuantitativa, plazos acelerados, multitarea excesiva, alta exigencia mental o desgaste emocional.",
      n1: "Redistribuir cargas por puesto, eliminar retrabajos, fijar metas realistas y pausas activas programadas.",
      n2: "Talleres de gestión de prioridades, delegación efectiva y estandarización de procesos operativos.",
      n3: "Valoración clínica preventiva de sobrecarga/burnout (p. ej. CBI-19) y ajuste temporal de carga a casos críticos.",
      evid: "Matriz de redistribución de cargas, descriptivos de puesto actualizados y listas de asistencia.",
      kpi: "Reducción >= 15 % de horas extra y retrabajos al trimestre"
    },
    "Falta de control sobre el trabajo": {
      interp: "Señala poca autonomía en decisiones del ritmo/orden de tareas, baja participación o insuficiente capacitación técnica.",
      n1: "Implementar reuniones breves de participación operativa y actualizar el Plan Anual de Capacitación (DC-2 / DC-3).",
      n2: "Mentoría técnica en el puesto y protocolos de autonomía gradual sobre secuencia de tareas y pausas.",
      n3: "Plan individual de cierre de brechas técnicas para personal con alta tensión por falta de herramientas.",
      evid: "Constancias DC-3, minutas de círculos de mejora y bitácoras de capacitación en el puesto.",
      kpi: ">= 85 % plantilla capacitada con constancia DC-3 vigente"
    },
    "Jornada de trabajo": {
      interp: "Alerta sobre jornadas extendidas, horas extra habituales (LFT Arts. 66-68), trabajo en descansos o rotación nocturna sin recuperación.",
      n1: "Auditar registros de asistencia/horas extra, establecer política de desconexión digital y rotar turnos en sentido horario.",
      n2: "Revisión de programación de turnos con supervisores para garantizar descansos legales mínimos.",
      n3: "Examen médico ocupacional focalizado en fatiga y sueño para personal en turnos nocturnos o jornadas prolongadas.",
      evid: "Reportes de nómina/asistencia antes y después, política escrita de desconexión y rol de turnos.",
      kpi: "Cumplimiento 100 % descansos legales y límite LFT de horas extra"
    },
    "Interferencia en la relación trabajo-familia": {
      interp: "Evidencia invasión de pendientes laborales en horarios de descanso, fines de semana o conflictos con responsabilidades familiares.",
      n1: "Regular comunicaciones fuera de horario (WhatsApp/correo) y explorar esquemas de flexibilidad o permisos familiares.",
      n2: "Sensibilización a jefaturas sobre respeto a horarios de salida y planificación anticipada de cierres.",
      n3: "Orientación psicosocial o programa de asistencia al empleado (PAE) para casos con agotamiento familiar-laboral.",
      evid: "Circular oficial de desconexión laboral, acuse de difusión y calendario de cierres sin urgencias.",
      kpi: "100 % personal enterado de política de desconexión digital"
    },
    "Liderazgo": {
      interp: "Muestra deficiencias en claridad de instrucciones, retroalimentación, trato respetuoso o solución de problemas por parte de mandos.",
      n1: "Establecer estándares de liderazgo respetuoso, juntas de alineación semanal y objetivos medibles por área.",
      n2: "Programa obligatorio de formación en liderazgo positivo, comunicación asertiva y retroalimentación constructiva para mandos.",
      n3: "Coaching ejecutivo focalizado y evaluación 360 de seguimiento en jefaturas con incidencias reiteradas.",
      evid: "Evaluaciones de capacitación a mandos, listas de asistencia firmadas y minutas de retroalimentación.",
      kpi: "100 % jefaturas certificadas en liderazgo positivo en Q1-Q2"
    },
    "Relaciones en el trabajo": {
      interp: "Refleja fricción interpersonal, baja cohesión de equipo, falta de apoyo mutuo o comunicación fragmentada entre áreas.",
      n1: "Clarificar interfaces entre departamentos y establecer acuerdos de nivel de servicio internos.",
      n2: "Facilitación de acuerdos de equipo, mediación de conflictos y dinámicas prácticas de colaboración interáreas.",
      n3: "Intervención de mediación especializada en equipos con conflicto cronificado.",
      evid: "Acuerdos de convivencia firmados, minutas de sesiones de equipo y re-evaluación de clima.",
      kpi: ">= 80 % participación en talleres de colaboración interáreas"
    },
    "Violencia": {
      interp: "Señal prioritaria de hostigamiento, acoso psicológico, malos tratos, humillación o discriminación laboral (Numeral 8.1).",
      n1: "Difundir la Política Guía IV con cero tolerancia y garantizar operación confidencial y sin represalias del Buzón de Quejas.",
      n2: "Sensibilización obligatoria sobre violencia laboral, respeto y protocolo de denuncia para todo el centro y mandos.",
      n3: "Investigación imparcial documentada con folio confidencial, medidas cautelares y canalización psicológica inmediata.",
      evid: "Acuses de difusión de Política, cartel del Buzón, protocolo de investigación y bitácora confidencial de folios.",
      kpi: "100 % denuncias atendidas en <= 15 días hábiles sin represalias"
    },
    "Reconocimiento del desempeño": {
      interp: "Indica percepción de baja retroalimentación positiva, inequidad en evaluaciones o falta de reconocimiento al esfuerzo.",
      n1: "Implantar evaluaciones de desempeño transparentes con criterios objetivos y retroalimentación semestral formal.",
      n2: "Entrenar a jefaturas en reconocimiento oportuno y conversaciones de desarrollo profesional.",
      n3: "Revisión de casos individuales con brechas de equidad o desmotivación severa.",
      evid: "Formato de evaluación de desempeño, registros de sesiones 1 a 1 y programa de reconocimiento.",
      kpi: ">= 90 % colaboradores con retroalimentación formal documentada"
    },
    "Insuficiente sentido de pertenencia e inestabilidad": {
      interp: "Refleja incertidumbre laboral, baja identificación con la organización o percepción de inestabilidad contractual.",
      n1: "Comunicar con transparencia metas del centro, procesos de onboarding y criterios claros de permanencia y crecimiento.",
      n2: "Sesiones trimestrales de comunicación interna directa con dirección y reconocimiento a antigüedad y logros.",
      n3: "Acompañamiento de transición/desarrollo en áreas sometidas a reestructura operativa.",
      evid: "Minutas de asambleas informativas, manual de inducción y encuesta de seguimiento.",
      kpi: "4 sesiones informativas trimestrales ejecutadas y documentadas"
    }
  };

  var MDT58_DIM_PLAYBOOK = {
    D1: {
      iper: "Exposición a sobrecarga cuantitativa, ritmo acelerado o presión de tiempo que incrementa fatiga y error operativo.",
      p1: "Balancear cargas por puesto en Matriz IPER (D.E. 255), eliminar cuellos de botella y programar pausas activas.",
      p2: "Capacitación en organización del trabajo, gestión de tiempos y pausas preventivas por área.",
      p3: "Vigilancia de fatiga y estrés laboral mediante Médico Ocupacional (AM MSP 00004-2026 · SISAT).",
      evid: "Matriz IPER actualizada, cronograma de pausas activas y registros de capacitación firmados.",
      kpi: "Cobertura >= 90 % en pausas activas y balance de cargas"
    },
    D2: {
      iper: "Brecha entre exigencias del cargo y capacitación/herramientas disponibles o falta de desarrollo profesional.",
      p1: "Ejecutar Plan Anual de Capacitación técnica y actualización de perfiles/manuales de puesto.",
      p2: "Inducción reforzada, mentoría interna y talleres de habilidades técnicas críticas.",
      p3: "Plan individual de acompañamiento técnico para puestos con alta curva de error o tensión.",
      evid: "Plan de capacitación ejecutado, evaluaciones de eficacia y registros de inducción.",
      kpi: ">= 85 % cumplimiento del Plan Anual de Capacitación"
    },
    D3: {
      iper: "Déficit en dirección clara, trato justo, retroalimentación o apoyo de jefaturas inmediatas.",
      p1: "Definir estándares de liderazgo saludable y canales formales de planificación semanal.",
      p2: "Formación obligatoria a supervisores y gerencias en liderazgo preventivo, comunicación y trato respetuoso.",
      p3: "Coaching directivo correctivo y seguimiento trimestral en áreas con liderazgo en Riesgo Alto.",
      evid: "Listas de asistencia de mandos, evaluaciones de liderazgo y actas de seguimiento.",
      kpi: "100 % jefaturas capacitadas en liderazgo saludable"
    },
    D4: {
      iper: "Baja autonomía sobre ritmo/método de trabajo y escasa participación en mejoras del propio puesto.",
      p1: "Habilitar participación del personal en comités operativos y protocolos flexibles de orden de tareas.",
      p2: "Mesas participativas de mejora continua junto al Comité Paritario / Delegado SST.",
      p3: "Revisión ergonómica-organizacional individual en puestos altamente repetitivos o rígidos.",
      evid: "Actas de mesas participativas y resoluciones del Comité Paritario SST.",
      kpi: "Al menos 4 mesas participativas trimestrales ejecutadas"
    },
    D5: {
      iper: "Ambigüedad de roles, duplicidad de órdenes, cambios imprevistos o comunicación interna deficiente.",
      p1: "Documentar organigrama, cadena de mando única, procedimientos operativos y flujos de comunicación.",
      p2: "Talleres de alineación interdepartamental y difusión de manuales de funciones.",
      p3: "Intervención puntual en unidades con conflictos de rol o reestructuración reciente.",
      evid: "Manual de funciones difundido, organigrama firmado y actas de socialización.",
      kpi: "100 % descriptivos de cargo actualizados y difundidos"
    },
    D6: {
      iper: "Insuficiente desconexión, afectación del descanso o dificultad para recuperar energía entre jornadas.",
      p1: "Respetar estrictamente la jornada legal, derecho a la desconexión digital y rotación saludable de turnos.",
      p2: "Sensibilización en higiene del sueño, manejo del estrés y límites trabajo-descanso.",
      p3: "Tamizaje médico ocupacional de agotamiento/insomnio (SISAT MSP 00004-2026) y derivación confidencial.",
      evid: "Política de desconexión difundida, registros de asistencia y reportes médicos agregados.",
      kpi: "100 % difusión de desconexión + tamizaje médico anual"
    },
    D7: {
      iper: "Falta de respaldo entre compañeros, escaso apoyo ante dificultades o clima de aislamiento en el equipo.",
      p1: "Fortalecer mecanismos de respaldo operativo, trabajo colaborativo y comunicación abierta.",
      p2: "Talleres de cohesión, comunicación asertiva y resolución constructiva de conflictos.",
      p3: "Mediación psicológica organizacional en equipos con fractura relacional.",
      evid: "Actas de talleres de integración/mediación y encuestas de pulso de seguimiento.",
      kpi: ">= 85 % cobertura en talleres de soporte y comunicación"
    },
    D8: {
      iper: "Indicadores transversales de vulnerabilidad, acoso discriminatorio/laboral/sexual, adicciones o condiciones críticas.",
      p1: "Implementar y difundir el Protocolo PEDVAL (AM MDT-2025-102 y reforma MDT-2025-186) y canal confidencial anti-represalias.",
      p2: "Sensibilización obligatoria anual sobre prevención de violencia, acoso, discriminación y salud integral.",
      p3: "Activación inmediata de atención confidencial ante cualquier acto grave (Sentencia CC 99-22-IN/26) y vigilancia SISAT.",
      evid: "Comprobante SUT del PEDVAL (trámite separado), canal confidencial activo y actas de difusión.",
      kpi: "100 % nómina sensibilizada en PEDVAL + canal 100 % operativo"
    }
  };

  // -------------------------------------------------------------------------
  // 4. Strict ECMA-376 OpenXML .docx Helpers (v6.0 Editorial Engineering · 9752 DXA Grid)
  // -------------------------------------------------------------------------
  var PLACEHOLDER_RE = /(\[(?:POR CONSIGNAR|ESCRIBIR|RAZÓN SOCIAL|NOMBRE O RAZÓN SOCIAL|DOMICILIO|CORREO|RUC|CIUDAD|INSERTAR|EDITAR)[^\]]*\])/gi;

  function injectYellowHighlight(rPr) {
    var h = rPr.replace(/<w:color w:val="[^"]+"\/>/, '<w:color w:val="713F12"/>');
    if (h.indexOf("<w:b/>") === -1) h = h.replace("<w:color", "<w:b/><w:color");
    return h.replace("</w:rPr>", '<w:highlight w:val="yellow"/></w:rPr>');
  }

  function runsWithBreaks(text, rPr) {
    var lines = String(text == null ? "" : text).split(/\r?\n/);
    return lines.map(function (ln, idx) {
      var br = idx > 0 ? '<w:br/>' : '';
      var segs = ln.split(PLACEHOLDER_RE);
      if (segs.length === 1) {
        return '<w:r>' + rPr + br + '<w:t xml:space="preserve">' + xEsc(ln) + '</w:t></w:r>';
      }
      var hiRPr = injectYellowHighlight(rPr);
      var out = "";
      for (var s = 0; s < segs.length; s++) {
        if (!segs[s]) continue;
        var isPh = (s % 2 === 1);
        out += '<w:r>' + (isPh ? hiRPr : rPr) + (s === 0 ? br : '') + '<w:t xml:space="preserve">' + xEsc(segs[s]) + '</w:t></w:r>';
      }
      return out || ('<w:r>' + rPr + br + '<w:t xml:space="preserve"></w:t></w:r>');
    }).join("");
  }

  function normalizeColWidths(colWidths, colCount) {
    if (!colWidths || colWidths.length !== colCount) {
      var base = Math.floor(PAGE_W / colCount);
      var out = Array.from({ length: colCount }, function () { return base; });
      out[colCount - 1] += PAGE_W - base * colCount;
      return out;
    }
    var sum = colWidths.reduce(function (a, b) { return a + b; }, 0);
    if (sum === PAGE_W) return colWidths;
    var scaled = colWidths.map(function (w) { return Math.round((w / sum) * PAGE_W); });
    var diff = PAGE_W - scaled.reduce(function (a, b) { return a + b; }, 0);
    scaled[scaled.length - 1] += diff;
    return scaled;
  }

  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 19;
    var col = opts.color || "111827";
    var sb = opts.before != null ? opts.before : 36;
    var sa = opts.after != null ? opts.after : 72;
    var pStyle = opts.style ? '<w:pStyle w:val="' + opts.style + '"/>' : "";
    var pBdr = opts.leftAccent
      ? '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + (opts.accentColor || TEAL_HEX) + '"/></w:pBdr>'
      : (opts.topRule ? '<w:pBdr><w:top w:val="single" w:sz="12" w:space="6" w:color="' + BRAND_HEX + '"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var kn = opts.keepNext ? '<w:keepNext/>' : "";
    var kl = opts.keepLines ? '<w:keepLines/>' : "";
    var font = opts.serif ? "Georgia" : "Calibri";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pb = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr>' + pStyle + kn + kl + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="252" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + pb + runsWithBreaks(text, rPr) + '</w:p>';
  }

  function captionXml(text) {
    return pXml(text, { style: "Caption", size: 15, bold: true, italic: true, color: "475569", align: "center", before: 24, after: 90 });
  }

  function levelCellStyle(levelKeyOrLabel) {
    var k = String(levelKeyOrLabel || "").toLowerCase();
    if (k.indexOf("muy") >= 0) return { fill: "FEE2E2", color: "991B1B", bold: true };
    if (k.indexOf("alto") >= 0 || k.indexOf("activar") >= 0 || k.indexOf("superado") >= 0 || k.indexOf("canalizar") >= 0 || k.indexOf("crític") >= 0) return { fill: "FEE2E2", color: "991B1B", bold: true };
    if (k.indexOf("medio") >= 0 || k.indexOf("preventiva") >= 0) return { fill: "FEF9C3", color: "854D0E", bold: true };
    if (k.indexOf("bajo") >= 0 || k.indexOf("seguimiento") >= 0) return { fill: "DCFCE7", color: "166534", bold: true };
    if (k.indexOf("nulo") >= 0) return { fill: "E0F2FE", color: "075985", bold: true };
    return { bold: true, color: BRAND_HEX };
  }

  function coverPageXml(cfg) {
    var parts = [];
    // Top Third: 2-col Deep Navy Executive Band with integrated Logo OR Editable Logo Box
    var rightCellContent = cfg.logoRelId
      ? ('<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>'
        + '<wp:inline distT="0" distB="0" distL="0" distR="0">'
        + '<wp:extent cx="' + cfg.logoCx + '" cy="' + cfg.logoCy + '"/>'
        + '<wp:effectExtent l="0" t="0" r="0" b="0"/>'
        + '<wp:docPr id="90" name="OrgLogo" descr="Logotipo organizacional"/>'
        + '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
        + '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        + '<pic:pic><pic:nvPicPr><pic:cNvPr id="190" name="org_logo.png"/><pic:cNvPicPr/></pic:nvPicPr>'
        + '<pic:blipFill><a:blip r:embed="' + cfg.logoRelId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cfg.logoCx + '" cy="' + cfg.logoCy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
        + '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>')
      : ('<w:p><w:pPr><w:spacing w:before="40" w:after="40"/><w:jc w:val="center"/></w:pPr>'
        + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="94A3B8"/><w:sz w:val="15"/></w:rPr>'
        + '<w:t>[INSERTAR LOGO</w:t><w:br/><w:t>DE LA EMPRESA]</w:t></w:r></w:p>');

    var rightCellPr = cfg.logoRelId
      ? '<w:tcW w:w="2400" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/><w:tcMar><w:top w:w="100" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/>'
      : '<w:tcW w:w="2400" w:type="dxa"/><w:tcBorders><w:top w:val="dashed" w:sz="6" w:space="0" w:color="64748B"/><w:left w:val="dashed" w:sz="6" w:space="0" w:color="64748B"/><w:bottom w:val="dashed" w:sz="6" w:space="0" w:color="64748B"/><w:right w:val="dashed" w:sz="6" w:space="0" w:color="64748B"/></w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="1E3A5F"/><w:tcMar><w:top w:w="120" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/>';

    parts.push('<w:tbl><w:tblPr><w:tblW w:w="' + PAGE_W + '" w:type="dxa"/>'
      + '<w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="single" w:sz="24" w:space="0" w:color="' + TEAL_HEX + '"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders>'
      + '<w:tblLayout w:type="fixed"/></w:tblPr>'
      + '<w:tblGrid><w:gridCol w:w="7352"/><w:gridCol w:w="2400"/></w:tblGrid>'
      + '<w:tr><w:trPr><w:cantSplit/></w:trPr>'
      + '<w:tc><w:tcPr><w:tcW w:w="7352" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="' + BRAND_HEX + '"/>'
      + '<w:tcMar><w:top w:w="200" w:type="dxa"/><w:left w:w="240" w:type="dxa"/><w:bottom w:w="200" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tcMar></w:tcPr>'
      + '<w:p><w:pPr><w:spacing w:before="0" w:after="50"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="5EEAD4"/><w:sz w:val="15"/></w:rPr><w:t>BIVEC OPEN LAB  |  ' + xEsc(cfg.kicker || "INFORME TÉCNICO OFICIAL") + '</w:t></w:r></w:p>'
      + '<w:p><w:pPr><w:spacing w:before="30" w:after="70"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="36"/></w:rPr><w:t>' + xEsc(cfg.title) + '</w:t></w:r></w:p>'
      + '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="CBD5E1"/><w:sz w:val="18"/></w:rPr><w:t>' + xEsc(cfg.subtitle) + '</w:t></w:r></w:p>'
      + '</w:tc>'
      + '<w:tc><w:tcPr>' + rightCellPr + '</w:tcPr>' + rightCellContent + '</w:tc>'
      + '</w:tr></w:tbl>');

    parts.push(pXml(" ", { size: 8, before: 30, after: 20 }));
    parts.push(tblXml(
      ["Control documental", "Versión", "Clasificación", "Vigencia legal"],
      [[cfg.docCode || "INF-PSICO-2026", "v6.1 Editable", cfg.classification || "Uso Interno / Auditoría", cfg.validity || "2 años / Anual"]],
      [2952, 1800, 2800, 2200],
      16,
      { keepTogether: true }
    ));
    parts.push(pXml(" ", { size: 8, before: 30, after: 20 }));
    // Middle Third: Institutional Ficha
    parts.push(tblXml(
      ["Ficha de identificación institucional", "Datos consignados"],
      cfg.rows || [],
      [3552, 6200],
      16,
      { keepTogether: true }
    ));
    // Bottom Third: 4 Executive KPI Traffic-Light Cards right on Cover Page!
    if (cfg.kpiCards && cfg.kpiCards.length) {
      parts.push(pXml("Resumen Ejecutivo de Indicadores Clave", { bold: true, size: 17, color: BRAND_HEX, keepNext: true, before: 120, after: 40 }));
      parts.push(kpiCardsXml(cfg.kpiCards));
    }
    if (cfg.scopeNotice) {
      parts.push(pXml(cfg.scopeNotice, { bold: true, size: 15, color: cfg.scopeColor || "854D0E", shade: cfg.scopeShade || "FEF9C3", align: "center", before: 110, after: 40 }));
    }
    parts.push(pXml("Documento técnico 100 % editable (Microsoft Word / Google Docs / LibreOffice) generado bajo arquitectura de recolección anónima en origen (0-PII) y cálculo determinista verificable en somosbivec.com. Los textos resaltados en amarillo señalan campos editables pendientes antes de firma.", { size: 14, italic: true, color: "64748B", align: "center", before: 110, after: 20 }));
    return parts.join("");
  }

  // Clean Single-Block TOC (ZERO visible Word tech note & ZERO duplicate summary table!)
  function tocPageXml(outlineItems) {
    var parts = [];
    parts.push('<w:p><w:pPr><w:pStyle w:val="TOCHeading"/><w:keepNext/><w:spacing w:before="0" w:after="120"/></w:pPr>'
      + '<w:r><w:br w:type="page"/></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="28"/></w:rPr><w:t>Tabla de Contenido</w:t></w:r></w:p>');

    var items = (outlineItems && outlineItems.length) ? outlineItems : [["Contenido del documento", ""]];
    items.forEach(function (it, idx) {
      var isFirst = idx === 0, isLast = idx === items.length - 1;
      var secTitle = Array.isArray(it) ? it[0] : String(it);
      var secDesc = (Array.isArray(it) && it[1]) ? it[1] : "";
      parts.push('<w:p><w:pPr><w:pStyle w:val="TOC1"/>'
        + '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="' + PAGE_W + '"/></w:tabs>'
        + '<w:spacing w:before="34" w:after="' + (isLast ? "110" : "34") + '"/></w:pPr>'
        + (isFirst ? '<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>' : '')
        + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="18"/></w:rPr><w:t>' + xEsc(secTitle) + '</w:t></w:r>'
        + (secDesc ? '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="15"/></w:rPr><w:t xml:space="preserve">  ·  ' + xEsc(secDesc) + '</w:t></w:r>' : '')
        + '<w:r><w:tab/></w:r>'
        + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="16"/></w:rPr><w:t>·</w:t></w:r>'
        + (isLast ? '<w:r><w:fldChar w:fldCharType="end"/></w:r>' : '')
        + '</w:p>');
    });
    return parts.join("");
  }

  function h2Xml(text, pageBreak) {
    var pb = pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:keepNext/>'
      + '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + TEAL_HEX + '"/></w:pBdr>'
      + '<w:spacing w:before="170" w:after="64" w:line="252" w:lineRule="auto"/></w:pPr>'
      + pb + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr>'
      + '<w:t xml:space="preserve">' + xEsc(text) + '</w:t></w:r></w:p>';
  }

  function imgXml(relId, cxEmu, cyEmu, alt, idNum, keepNext) {
    var picId = idNum + 100;
    return '<w:p><w:pPr>' + (keepNext ? '<w:keepNext/>' : '') + '<w:spacing w:before="60" w:after="' + (keepNext ? '24' : '90') + '"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>'
      + '<wp:inline distT="0" distB="0" distL="0" distR="0">'
      + '<wp:extent cx="' + cxEmu + '" cy="' + cyEmu + '"/>'
      + '<wp:effectExtent l="0" t="0" r="0" b="0"/>'
      + '<wp:docPr id="' + idNum + '" name="GraficoBIVEC' + idNum + '" descr="' + xEsc(alt) + '"/>'
      + '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
      + '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
      + '<pic:pic><pic:nvPicPr><pic:cNvPr id="' + picId + '" name="img' + idNum + '.png"/><pic:cNvPicPr/></pic:nvPicPr>'
      + '<pic:blipFill><a:blip r:embed="' + relId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
      + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cxEmu + '" cy="' + cyEmu + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
      + '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }

  function kpiCardsXml(cards) {
    var widths = normalizeColWidths(null, cards.length);
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + PAGE_W + '" w:type="dxa"/><w:tblCellSpacing w:w="60" w:type="dxa"/>'
      + '<w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders>'
      + '<w:tblLayout w:type="fixed"/></w:tblPr>';
    var cells = cards.map(function (c, i) {
      var topHex = String(c.accent || BRAND_HEX).replace("#", "");
      var valHex = String(c.valColor || BRAND_HEX).replace("#", "");
      return '<w:tc><w:tcPr><w:tcW w:w="' + widths[i] + '" w:type="dxa"/>'
        + '<w:tcBorders><w:top w:val="single" w:sz="24" w:space="0" w:color="' + topHex + '"/>'
        + '<w:left w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        + '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        + '<w:right w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tcBorders>'
        + '<w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>'
        + '<w:tcMar><w:top w:w="95" w:type="dxa"/><w:left w:w="105" w:type="dxa"/><w:bottom w:w="95" w:type="dxa"/><w:right w:w="105" w:type="dxa"/></w:tcMar></w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="0" w:after="32"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="64748B"/><w:sz w:val="13"/></w:rPr><w:t>' + xEsc(String(c.label || "").toUpperCase()) + '</w:t></w:r></w:p>'
        + '<w:p><w:pPr><w:spacing w:before="0" w:after="20"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="' + valHex + '"/><w:sz w:val="24"/></w:rPr><w:t>' + xEsc(c.value) + '</w:t></w:r></w:p>'
        + (c.sub ? '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="475569"/><w:sz w:val="14"/></w:rPr><w:t>' + xEsc(c.sub) + '</w:t></w:r></w:p>' : '')
        + '</w:tc>';
    }).join("");
    return "<w:tbl>" + tblPr + grid + '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + cells + "</w:tr></w:tbl>";
  }

  function tblXml(headers, rows, colWidths, cellFontSz, tblOpts) {
    if (cellFontSz && typeof cellFontSz === "object") { tblOpts = cellFontSz; cellFontSz = tblOpts.fontSz; }
    tblOpts = tblOpts || {};
    var widths = normalizeColWidths(colWidths, headers.length);
    var keepTogether = tblOpts.keepTogether === true;
    var rowHeight = tblOpts.rowHeight || 0;
    var padY = tblOpts.compact ? 36 : 56;

    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + PAGE_W + '" w:type="dxa"/>'
      + '<w:tblBorders>'
      + '<w:top w:val="single" w:sz="8" w:space="0" w:color="' + BRAND_HEX + '"/>'
      + '<w:left w:val="none"/>'
      + '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="' + BRAND_HEX + '"/>'
      + '<w:right w:val="none"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
      + '<w:insideV w:val="none"/>'
      + '</w:tblBorders>'
      + '<w:tblLayout w:type="fixed"/>'
      + '<w:tblCellMar><w:top w:w="' + padY + '" w:type="dxa"/><w:left w:w="84" w:type="dxa"/><w:bottom w:w="' + padY + '" w:type="dxa"/><w:right w:w="84" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    function mkCell(txt, w, opts, addKeepNext) {
      opts = opts || {};
      var spanXml = opts.span && opts.span > 1 ? '<w:gridSpan w:val="' + opts.span + '"/>' : "";
      var shdXml = opts.diagHatch
        ? '<w:shd w:val="diagStripe" w:color="CBD5E1" w:fill="F8FAFC"/>'
        : (opts.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + String(opts.fill).replace("#", "") + '"/>' : "");
      var kn = addKeepNext ? "<w:keepNext/>" : "";

      if (opts.signatureCell) {
        return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>'
          + '<w:tcMar><w:top w:w="40" w:type="dxa"/><w:left w:w="130" w:type="dxa"/><w:bottom w:w="50" w:type="dxa"/><w:right w:w="130" w:type="dxa"/></w:tcMar>'
          + '<w:vAlign w:val="bottom"/></w:tcPr>'
          + '<w:p><w:pPr>' + kn + '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="475569"/></w:pBdr><w:spacing w:before="360" w:after="18"/><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve"> </w:t></w:r></w:p>'
          + '<w:p><w:pPr>' + kn + '<w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="94A3B8"/><w:sz w:val="13"/></w:rPr><w:t>' + xEsc(opts.sigLabel || "Firma / Sello") + '</w:t></w:r></w:p>'
          + '</w:tc>';
      }

      var vAlign = opts.vAlign ? '<w:vAlign w:val="' + opts.vAlign + '"/>' : "";
      var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
      var sz = opts.sz || cellFontSz || 17;
      var rPr = '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
        + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
        + '<w:color w:val="' + String(opts.color || "111827").replace("#", "") + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + spanXml + shdXml + vAlign + '</w:tcPr>'
        + '<w:p><w:pPr><w:pStyle w:val="TableText"/>' + kn + '<w:spacing w:before="14" w:after="14"/>' + jc + '</w:pPr>'
        + runsWithBreaks(txt, rPr) + '</w:p></w:tc>';
    }

    var trs = [];
    trs.push('<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F1F5F9", color: BRAND_HEX, sz: cellFontSz ? Math.max(14, cellFontSz) : 16 }, true);
    }).join("") + "</w:tr>");

    var trHXml = rowHeight ? '<w:trHeight w:val="' + rowHeight + '" w:hRule="atLeast"/>' : "";
    rows.forEach(function (r, rIdx) {
      var rowKeepNext = keepTogether && (rIdx < rows.length - 1);
      if (r && r._suppressedRow) {
        var spanW = widths.slice(1).reduce(function (a, b) { return a + b; }, 0);
        trs.push('<w:tr><w:trPr><w:cantSplit/>' + trHXml + '</w:trPr>'
          + mkCell(r.name, widths[0], { color: "334155" }, rowKeepNext)
          + mkCell(r.maskText, spanW, { span: headers.length - 1, diagHatch: true, italic: true, color: "475569", align: "center", sz: 15 }, rowKeepNext)
          + "</w:tr>");
      } else {
        trs.push('<w:tr><w:trPr><w:cantSplit/>' + trHXml + '</w:trPr>' + r.map(function (val, i) {
          var isObj = val && typeof val === "object";
          return mkCell(isObj ? (val.t != null ? val.t : "") : val, widths[i], isObj ? val : {}, rowKeepNext);
        }).join("") + "</w:tr>");
      }
    });
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  function packageDocx(parts, title, mediaList, opts) {
    mediaList = mediaList || [];
    opts = opts || {};
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var hdrXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr><w:jc w:val="right"/></w:pPr>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="15"/></w:rPr>'
      + '<w:t xml:space="preserve">BIVEC Open Lab  |  ' + xEsc(String(title || "Informe Tecnico").slice(0, 72)) + '</w:t></w:r></w:p></w:hdr>';
    var ftrXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="' + PAGE_W + '"/></w:tabs></w:pPr>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="15"/></w:rPr><w:t xml:space="preserve">Documento editable · Arquitectura 0-PII · somosbivec.com</w:t></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="15"/></w:rPr><w:tab/><w:t xml:space="preserve">Página </w:t></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="142B47"/><w:sz w:val="15"/></w:rPr><w:fldChar w:fldCharType="begin"/><w:instrText xml:space="preserve"> PAGE </w:instrText><w:fldChar w:fldCharType="separate"/><w:t>1</w:t><w:fldChar w:fldCharType="end"/></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="64748B"/><w:sz w:val="15"/></w:rPr><w:t xml:space="preserve"> de </w:t></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="142B47"/><w:sz w:val="15"/></w:rPr><w:fldChar w:fldCharType="begin"/><w:instrText xml:space="preserve"> NUMPAGES </w:instrText><w:fldChar w:fldCharType="separate"/><w:t>1</w:t><w:fldChar w:fldCharType="end"/></w:r>'
      + '</w:p></w:ftr>';
    var emptyHdr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p/></w:hdr>';
    var emptyFtr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p/></w:ftr>';

    var titlePgXml = opts.noTitlePg ? "" : '<w:titlePg/><w:headerReference w:type="first" r:id="rIdHdr1"/><w:footerReference w:type="first" r:id="rIdFtr1"/>';
    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      + 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
      + 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      + 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'
      + parts.join("")
      + '<w:sectPr>'
      + titlePgXml
      + '<w:headerReference w:type="default" r:id="rIdHdr"/>'
      + '<w:footerReference w:type="default" r:id="rIdFtr"/>'
      + '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1077" w:bottom="1020" w:left="1077" w:header="510" w:footer="510" w:gutter="0"/></w:sectPr>'
      + '</w:body></w:document>';
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="70" w:line="252" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="19"/><w:szCs w:val="19"/><w:color w:val="111827"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="72"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="64"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="14" w:after="14" w:line="228" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/><w:color w:val="1E293B"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:spacing w:before="24" w:after="84"/><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:i/><w:color w:val="475569"/><w:sz w:val="15"/><w:szCs w:val="15"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="TOCHeading"><w:name w:val="TOC Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="120"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="28"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="34" w:after="34"/></w:pPr><w:rPr><w:sz w:val="18"/><w:color w:val="' + BRAND_HEX + '"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="TOC2"><w:name w:val="toc 2"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="240"/><w:spacing w:before="20" w:after="20"/></w:pPr><w:rPr><w:sz w:val="17"/><w:color w:val="475569"/></w:rPr></w:style>'
      + '</w:styles>';
    var settingsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:updateFields w:val="true"/>'
      + '</w:settings>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
      + '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
      + '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
      + '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
      + '<Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
      + '<Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rIdSty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      + '<Relationship Id="rIdSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>'
      + '<Relationship Id="rIdHdr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
      + '<Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
      + '<Relationship Id="rIdHdr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>'
      + '<Relationship Id="rIdFtr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>'
      + mediaList.map(function (m) {
          return '<Relationship Id="' + m.relId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + m.relTarget + '"/>';
        }).join("") + '</Relationships>';
    var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
      + '<dc:title>' + xEsc(title) + '</dc:title><dc:creator>BIVEC Open Lab</dc:creator>'
      + '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:created></cp:coreProperties>';
    var entries = [
      { name: "[Content_Types].xml", content: ct },
      { name: "_rels/.rels", content: rootRels },
      { name: "word/document.xml", content: docXml },
      { name: "word/styles.xml", content: stylesXml },
      { name: "word/settings.xml", content: settingsXml },
      { name: "word/header1.xml", content: hdrXml },
      { name: "word/footer1.xml", content: ftrXml },
      { name: "word/header2.xml", content: emptyHdr },
      { name: "word/footer2.xml", content: emptyFtr },
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: core }
    ];
    mediaList.forEach(function (m) { entries.push({ name: "word/" + m.relTarget, content: m.bytes }); });
    return opts._async ? buildZipCompressed(entries) : buildZip(entries);
  }

  function registerCoverLogo(media, logoDataUrl) {
    var b = dataUrlToPngBytes(logoDataUrl);
    if (!b) return null;
    var dims = readPngDims(b);
    var maxW = 1480000, maxH = 720000;
    var ratio = dims.w / dims.h;
    var cx = Math.min(maxW, Math.round(maxH * ratio));
    var cy = Math.round(cx / ratio);
    media.push({ relId: "rId9", relTarget: "media/org_logo.png", bytes: b });
    return { relId: "rId9", cx: cx, cy: cy };
  }

  function dataUrlToPngBytes(dataUrl) {
    if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/png;base64,")) return null;
    try {
      var b64 = dataUrl.split(",")[1];
      if (typeof atob === "function") {
        var bin = atob(b64);
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return arr;
      }
      return Uint8Array.from(Buffer.from(b64, "base64"));
    } catch (e) { return null; }
  }

  function readPngDims(bytes) {
    if (!bytes || bytes.length < 24) return { w: 300, h: 105 };
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var w = dv.getUint32(16, false), h = dv.getUint32(20, false);
    if (!w || !h || w > 10000 || h > 10000) return { w: 300, h: 105 };
    return { w: w, h: h };
  }

  function appendOrgLogo(parts, media, logoDataUrl) {
    var b = dataUrlToPngBytes(logoDataUrl);
    if (!b) return;
    var dims = readPngDims(b);
    var maxW = 1900000, maxH = 680000;
    var ratio = dims.w / dims.h;
    var cx = Math.min(maxW, Math.round(maxH * ratio));
    var cy = Math.round(cx / ratio);
    media.push({ relId: "rId9", relTarget: "media/org_logo.png", bytes: b });
    parts.push(imgXml("rId9", cx, cy, "Logotipo organizacional", 9));
  }

  function appendSociodemBlock(parts, sociodemSummary, scoreLabel) {
    if (!sociodemSummary) return;
    var rows = [];
    Object.keys(sociodemSummary).forEach(function (k) {
      var grp = sociodemSummary[k];
      grp.categories.forEach(function (c, idx) {
        if (c.suppressed) {
          rows.push({ _suppressedRow: true, name: (idx === 0 ? grp.label + ": " : "  ") + c.label, maskText: c.secondarySuppressed ? "Protegido (supresión secundaria anti-sustracción)" : "Protegido por confidencialidad (n < 5)" });
        } else {
          rows.push([
            (idx === 0 ? grp.label + ": " : "  ") + c.label,
            { t: String(c.n), align: "right" },
            { t: fmtNum(c.pct, 1) + " %", align: "right" },
            { t: fmtNum(c.mean, 2), align: "right", bold: true }
          ]);
        }
      });
    });
    if (!rows.length) return;
    parts.push(pXml("Perfil Sociodemográfico y Ocupacional (distribución univariada con supresión n < 5 y anti-sustracción)", { bold: true, size: 19, keepNext: true, before: 100, after: 40 }));
    parts.push(tblXml(["Variable / Categoría", "n", "% Muestra", scoreLabel || "Promedio"], rows, [4560, 1200, 1700, 1900], 16));
  }

  function appendAuditBlock(parts, audit, country) {
    if (!audit || !audit.studyCode) return;
    var isEc = country === "ec";
    var utcTxt = (audit.firstUtc && audit.lastUtc)
      ? (audit.firstUtc === audit.lastUtc ? (audit.firstUtc + " (sesión única)") : (audit.firstUtc + " a " + audit.lastUtc))
      : (audit.firstUtc || (new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC (emisión)"));
    parts.push(h2Xml("Anexo 3. Trazabilidad Criptográfica de Campo (0 PII · somosbivec.com/v/)", true));
    parts.push(tblXml(
      ["Indicador criptográfico", "Registro verificado"],
      [
        ["Código de estudio BIVEC", audit.studyCode],
        ["Sello ECDSA P-256", audit.verifySeal || "Disponible en /v/"],
        ["Protocolos recibidos / válidos", String(audit.totalN || 0) + " recibidos / " + String(audit.validN != null ? audit.validN : (audit.totalN || 0)) + " válidos"],
        ["Ventana temporal UTC", utcTxt],
        ["Enlace público de verificación", audit.verifyUrl || ("https://somosbivec.com/v/?c=" + audit.studyCode)]
      ],
      [3552, 6200],
      16,
      { keepTogether: true }
    ));
    parts.push(pXml("Qué SÍ acredita esta constancia: (1) el registro de protocolos capturados de forma anónima en origen (0 PII) durante la ventana temporal UTC indicada, anclado externamente (OpenTimestamps) contra edición retroactiva; (2) integridad de la matriz agregada mediante firma ECDSA P-256; y (3) aplicación de supresión primaria y secundaria por área (k < 5) y bloqueo global cuando n < 5.", { size: 16, color: "334155", before: 70, after: 36 }));
    var legalScopeTxt = isEc
      ? "Qué NO sustituye (alcance legal honesto · Ecuador): Esta constancia constituye evidencia técnica de integridad del trabajo de campo anónimo; NO es una certificación gubernamental del Ministerio del Trabajo (MDT), del Ministerio de Salud Pública (MSP) ni de la Superintendencia de Protección de Datos Personales (SPDP), y no sustituye la revisión y firma de los profesionales responsables, el registro anual en el SUT (AM MDT-2024-196), el trámite separado del Protocolo PEDVAL (AM MDT-2025-102/186) ni la ejecución de la vigilancia SISAT (AM MSP 00004-2026)."
      : "Qué NO sustituye (alcance legal honesto · México): Esta constancia constituye evidencia técnica de integridad del trabajo de campo anónimo; NO es una certificación gubernamental de la STPS ni de la Secretaría Anticorrupción y Buen Gobierno (SABG), y no sustituye la revisión y firma del responsable técnico, la conservación documental de 2 años ni la ejecución del Programa de Intervención conforme a la NOM-035-STPS-2018 y la Nueva LFPDPPP 2025.";
    parts.push(pXml(legalScopeTxt, { size: 16, italic: true, color: "475569", before: 18, after: 60 }));
  }

  // -------------------------------------------------------------------------
  // 5. Rich Native OpenXML .xlsx Builder (Styles s=0..12, DXF Conditional Formatting,
  //    Freeze Panes, Data Validations, AutoFilter, Landscape Fit-to-Width & DEFLATE!)
  // -------------------------------------------------------------------------
  function colLetter(idx) {
    var s = "", n = idx + 1;
    while (n > 0) {
      var m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function buildXlsx(sheets, opts) {
    opts = opts || {};
    var wbSheets = [], wbRels = [];
    var ctOverrides = [
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    ];
    var entries = [];

    sheets.forEach(function (sh, idx) {
      var sId = idx + 1;
      var safeName = String(sh.name || ("Hoja" + sId)).replace(/[\\\/?*\[\]:]/g, "").slice(0, 31) || ("Hoja" + sId);
      wbSheets.push('<sheet name="' + xEsc(safeName) + '" sheetId="' + sId + '" r:id="rId' + sId + '"/>');
      wbRels.push('<Relationship Id="rId' + sId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + sId + '.xml"/>');
      ctOverrides.push('<Override PartName="/xl/worksheets/sheet' + sId + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');

      var sheetPrXml = '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>';
      var fr = Number(sh.freezeRow || 0), fc = Number(sh.freezeCol || 0);
      var paneXml = (fr > 0 || fc > 0)
        ? ('<pane' + (fc > 0 ? ' xSplit="' + fc + '"' : '') + (fr > 0 ? ' ySplit="' + fr + '"' : '')
          + ' topLeftCell="' + colLetter(fc) + (fr + 1) + '" activePane="' + (fr > 0 && fc > 0 ? 'bottomRight' : (fr > 0 ? 'bottomLeft' : 'topRight')) + '" state="frozen"/>')
        : '';
      var viewsXml = '<sheetViews><sheetView' + (idx === 0 ? ' tabSelected="1"' : '') + ' workbookViewId="0">' + paneXml + '</sheetView></sheetViews>';

      var colsXml = "";
      if (sh.colWidths && sh.colWidths.length) {
        colsXml = "<cols>" + sh.colWidths.map(function (w, ci) {
          return '<col min="' + (ci + 1) + '" max="' + (ci + 1) + '" width="' + w + '" customWidth="1"/>';
        }).join("") + "</cols>";
      }

      var rowXmls = (sh.rows || []).map(function (row, rIdx) {
        var rNum = rIdx + 1;
        var rowHt = (rIdx === 0 && !sh.noHeaderStyle) ? ' ht="26" customHeight="1"' : '';
        var cells = row.map(function (val, cIdx) {
          var ref = colLetter(cIdx) + rNum;
          var isObj = val && typeof val === "object";
          var sIdx = (isObj && val.s != null) ? val.s : ((rIdx === 0 && !sh.noHeaderStyle) ? 1 : 2);
          var styleAttr = ' s="' + sIdx + '"';
          if (isObj && val.f) {
            var isStrRes = typeof val.v === "string";
            return '<c r="' + ref + '"' + (isStrRes ? ' t="str"' : '') + styleAttr + '><f>' + xEsc(val.f) + '</f>'
              + (val.v != null ? '<v>' + (isStrRes ? xEsc(val.v) : val.v) + '</v>' : '') + '</c>';
          }
          var rawV = isObj ? val.v : val;
          if (typeof rawV === "number" && isFinite(rawV)) {
            return '<c r="' + ref + '"' + styleAttr + '><v>' + rawV + '</v></c>';
          }
          var strVal = rawV == null ? "" : String(rawV);
          if (/^[=+\-@\t\r]/.test(strVal)) strVal = "'" + strVal;
          return '<c r="' + ref + '" t="inlineStr"' + styleAttr + '><is><t>' + xEsc(strVal) + '</t></is></c>';
        }).join("");
        return '<row r="' + rNum + '"' + rowHt + '>' + cells + '</row>';
      }).join("");

      var mergeXml = (sh.merges && sh.merges.length)
        ? ('<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join("") + '</mergeCells>')
        : '';

      var cfXml = (sh.condFormats && sh.condFormats.length)
        ? sh.condFormats.map(function (cf) {
            var rules = (cf.rules || []).map(function (rl, ri) {
              return '<cfRule type="containsText" dxfId="' + rl.dxfId + '" priority="' + (ri + 1) + '" operator="containsText" text="' + xEsc(rl.text) + '"><formula>NOT(ISERROR(SEARCH("' + xEsc(rl.text) + '",' + cf.firstCell + ')))</formula></cfRule>';
            }).join("");
            return '<conditionalFormatting sqref="' + cf.sqref + '">' + rules + '</conditionalFormatting>';
          }).join("")
        : '';

      var dvXml = (sh.validations && sh.validations.length)
        ? ('<dataValidations count="' + sh.validations.length + '">' + sh.validations.map(function (dv) {
            if (dv.type === "whole") {
              return '<dataValidation type="whole" operator="between" allowBlank="1" showInputMessage="1" showErrorMessage="1" promptTitle="' + xEsc(dv.promptTitle || "Valor permitido") + '" prompt="' + xEsc(dv.prompt || "") + '" errorTitle="' + xEsc(dv.errorTitle || "Dato inválido") + '" error="' + xEsc(dv.error || "") + '" sqref="' + dv.sqref + '"><formula1>' + dv.min + '</formula1><formula2>' + dv.max + '</formula2></dataValidation>';
            }
            return '<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="' + dv.sqref + '"><formula1>"' + xEsc(dv.list) + '"</formula1></dataValidation>';
          }).join("") + '</dataValidations>')
        : '';

      var afXml = sh.autoFilter ? '<autoFilter ref="' + sh.autoFilter + '"/>' : '';
      var pageSetupXml = '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>';

      // Strict ECMA-376 §18.3.1.99 element sequence: sheetData -> autoFilter -> mergeCells -> conditionalFormatting -> dataValidations -> pageSetup
      var sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + sheetPrXml + viewsXml + colsXml + '<sheetData>' + rowXmls + '</sheetData>'
        + afXml + mergeXml + cfXml + dvXml + pageSetupXml + '</worksheet>';
      entries.push({ name: "xl/worksheets/sheet" + sId + ".xml", content: sheetXml });
    });

    wbRels.push('<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');
    // Rich SpreadsheetML Stylesheet: s=0..12 + 3 DXFs (Red/Amber/Green conditional formatting)
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<fonts count="8">'
      + '<font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>'                     // 0: normal
      + '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'                 // 1: header white
      + '<font><b/><sz val="10"/><color rgb="FF142B47"/><name val="Calibri"/></font>'                 // 2: bold navy
      + '<font><b/><sz val="10"/><color rgb="FF991B1B"/><name val="Calibri"/></font>'                 // 3: red bold
      + '<font><b/><sz val="10"/><color rgb="FF854D0E"/><name val="Calibri"/></font>'                 // 4: amber bold
      + '<font><b/><sz val="10"/><color rgb="FF166534"/><name val="Calibri"/></font>'                 // 5: green bold
      + '<font><i/><sz val="10"/><color rgb="FF64748B"/><name val="Calibri"/></font>'                 // 6: muted italic
      + '<font><b/><sz val="11"/><color rgb="FF142B47"/><name val="Calibri"/></font>'                 // 7: banner navy 11pt
      + '</fonts>'
      + '<fills count="10">'
      + '<fill><patternFill patternType="none"/></fill>'                                              // 0
      + '<fill><patternFill patternType="gray125"/></fill>'                                           // 1
      + '<fill><patternFill patternType="solid"><fgColor rgb="FF142B47"/></patternFill></fill>'       // 2: navy header
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/></patternFill></fill>'       // 3: blue editable input
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/></patternFill></fill>'       // 4: red
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFFEF9C3"/></patternFill></fill>'       // 5: amber
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>'       // 6: green
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/></patternFill></fill>'       // 7: sky banner
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>'       // 8: summary gray
      + '<fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>'       // 9: suppressed muted
      + '</fills>'
      + '<borders count="4">'
      + '<border><left/><right/><top/><bottom/><diagonal/></border>'                                                                                                      // 0: none
      + '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' // 1: grid
      + '<border><left style="thin"><color rgb="FF2563EB"/></left><right style="thin"><color rgb="FF2563EB"/></right><top style="thin"><color rgb="FF2563EB"/></top><bottom style="thin"><color rgb="FF2563EB"/></bottom><diagonal/></border>' // 2: input blue
      + '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FF142B47"/></top><bottom style="double"><color rgb="FF142B47"/></bottom><diagonal/></border>' // 3: total
      + '</borders>'
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + '<cellXfs count="14">'
      + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'                                                                                                   // 0: default
      + '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>' // 1: navy header
      + '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'                     // 2: body text
      + '<xf numFmtId="2" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' // 3: 0.00
      + '<xf numFmtId="10" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' // 4: 0.00%
      + '<xf numFmtId="1" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' // 5: integer 0
      + '<xf numFmtId="0" fontId="2" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' // 6: editable input
      + '<xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' // 7: red
      + '<xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' // 8: amber
      + '<xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' // 9: green
      + '<xf numFmtId="0" fontId="7" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>'  // 10: section banner
      + '<xf numFmtId="0" fontId="2" fillId="8" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' // 11: total row
      + '<xf numFmtId="0" fontId="6" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' // 12: suppressed
      + '<xf numFmtId="10" fontId="3" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' // 13: red bold 0.00%
      + '</cellXfs>'
      + '<dxfs count="3">'
      + '<dxf><font><b/><color rgb="FF991B1B"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFEE2E2"/></patternFill></fill></dxf>' // 0: red
      + '<dxf><font><b/><color rgb="FF854D0E"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFFEF9C3"/></patternFill></fill></dxf>' // 1: amber
      + '<dxf><font><b/><color rgb="FF166534"/></font><fill><patternFill patternType="solid"><bgColor rgb="FFDCFCE7"/></patternFill></fill></dxf>' // 2: green
      + '</dxfs>'
      + '</styleSheet>';

    var wbXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheets>' + wbSheets.join("") + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
    var wbRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + wbRels.join("") + '</Relationships>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
    var ctXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + ctOverrides.join("") + '</Types>';

    entries.unshift(
      { name: "[Content_Types].xml", content: ctXml },
      { name: "_rels/.rels", content: rootRels },
      { name: "xl/workbook.xml", content: wbXml },
      { name: "xl/_rels/workbook.xml.rels", content: wbRelsXml },
      { name: "xl/styles.xml", content: stylesXml }
    );
    return opts._async ? buildZipCompressed(entries) : buildZip(entries);
  }

  // -------------------------------------------------------------------------
  // 6. MEXICO NOM-035-STPS-2018 — Forensic Legal Compliance Engine v6.0
  //    DOF 23/10/2018 · LFT Arts. 132 & 994-V · PEC Cap. 10 · NOM-019-STPS-2011 ·
  //    Nueva LFPDPPP (DOF 20/03/2025 · Secretaría Anticorrupción y Buen Gobierno)
  // -------------------------------------------------------------------------
  function resolveMexicoComplianceTier(popN, guide, evalN) {
    var N = Math.max(1, Math.floor(Number(popN) || 1));
    var nEval = Math.max(0, Math.floor(Number(evalN) || 0));
    var g = guide || (N > 50 ? "g3" : "g2");
    var NOM = root.BivecNOM035;
    var eq1 = (NOM && NOM.calcSampleSize) ? NOM.calcSampleSize(N) : { n: N };
    var pecN = (NOM && NOM.calcPecInterviews) ? NOM.calcPecInterviews(N) : 1;

    var tierCode, sizeLabel, requiredGuide, minRequired, sampleRuleTxt, coverBadge;
    var guideMismatch = false;
    var sampleInsufficient = false;
    var alerts = [];

    if (N <= 15) {
      tierCode = "micro_1_15";
      sizeLabel = "1 a 15 trabajadores (Microempresa)";
      requiredGuide = "g1";
      minRequired = 0;
      sampleRuleTxt = "Exento de Guías II y III (Num. 7.1). Obligatorio: Política Guía IV, Buzón confidencial y Guía I (ATS).";
      coverBadge = { t: "1-15 trab. · Exento Guías II/III (aplicación preventiva voluntaria) · Oblig. Guía I + Política", fill: "E0F2FE", color: "075985", bold: true };
    } else if (N <= 50) {
      tierCode = "pequena_16_50";
      sizeLabel = "16 a 50 trabajadores (Centro mediano · Censo 100 %)";
      requiredGuide = "g2";
      minRequired = N;
      sampleRuleTxt = "Numeral 7.1 a): Aplicación obligatoria de Guía II (46 ítems) al 100 % del personal (prohibido muestreo; mínimo = " + N + ").";
      if (nEval > 0 && nEval < N) {
        sampleInsufficient = true;
        alerts.push("COBERTURA INCOMPLETA ANTE STPS (Numeral 7.1 a): Para 16 a 50 trabajadores es obligatorio censar al 100 % (" + N + " trab.); se registran " + nEval + " evaluados (" + fmtNum((nEval / N) * 100, 1) + " %). Completa los " + (N - nEval) + " faltantes antes de auditoría.");
      }
      coverBadge = sampleInsufficient
        ? { t: "16-50 trab. · ALERTA CENSO INCOMPLETO (" + nEval + "/" + N + ") · Obligatorio 100 % Guía II (Num. 7.1 a)", fill: "FEE2E2", color: "991B1B", bold: true }
        : { t: "16-50 trab. · Guía II Censo 100 % cumplido (" + nEval + "/" + N + ") · PEC: " + pecN + " entrevistas", fill: "DCFCE7", color: "166534", bold: true };
    } else {
      tierCode = "grande_51_plus";
      sizeLabel = "Más de 50 trabajadores (" + N + " trab. · Guía III + Ecuación 1)";
      requiredGuide = "g3";
      minRequired = eq1.n;
      sampleRuleTxt = "Numeral 7.1 b) y 7.2: Obligatoria Guía III (72 ítems + Entorno Organizacional) al 100 % o muestra mínima Ecuación 1 = " + eq1.n + " trabajadores.";
      if (g === "g2") {
        guideMismatch = true;
        alerts.push("INSTRUMENTO INSUFICIENTE ANTE STPS (Numeral 7.1 b): Un centro con más de 50 trabajadores (" + N + ") DEBE aplicar la Guía de Referencia III (72 reactivos, incluye Evaluación del Entorno Organizacional). La Guía II (46 reactivos) no acredita cumplimiento en centros de 51+.");
      }
      if (nEval > 0 && nEval < eq1.n) {
        sampleInsufficient = true;
        alerts.push("MUESTRA INFERIOR A ECUACIÓN 1 (Numeral 7.2): Con N = " + N + " trabajadores, el mínimo legal obligatorio es n = " + eq1.n + " evaluados; actualmente se registran " + nEval + " (" + fmtNum((nEval / N) * 100, 1) + " %). Faltan al menos " + (eq1.n - nEval) + " respuestas para validez estadística STPS.");
      }
      coverBadge = (guideMismatch || sampleInsufficient)
        ? { t: "51+ trab. · ALERTA STPS (" + (guideMismatch ? "Requiere Guía III" : ("Muestra " + nEval + " < Mín. Ec.1 " + eq1.n)) + ") · PEC: " + pecN + " entrevistas", fill: "FEE2E2", color: "991B1B", bold: true }
        : { t: "51+ trab. · Guía III + Ecuación 1 cumplida (" + nEval + " >= " + eq1.n + ") · PEC: " + pecN + " entrevistas", fill: "DCFCE7", color: "166534", bold: true };
    }

    return {
      popN: N,
      evalN: nEval,
      guide: g,
      tierCode: tierCode,
      sizeLabel: sizeLabel,
      requiredGuide: requiredGuide,
      minRequired: minRequired,
      eq1N: eq1.n,
      pecN: pecN,
      sampleRuleTxt: sampleRuleTxt,
      guideMismatch: guideMismatch,
      sampleInsufficient: sampleInsufficient,
      alertMsg: alerts.join(" "),
      coverBadge: coverBadge
    };
  }

  var NOM035_ITEM_ACTION_CLUSTERS = [
    {
      id: "condiciones_csh",
      domain: "Condiciones en el ambiente de trabajo",
      g2Items: [1, 2, 3],
      g3Items: [1, 2, 3, 4, 5],
      eje: "Seguridad, higiene y recorridos CSH (NOM-019-STPS-2011)",
      level: "1er Nivel + 2do Nivel",
      action: "1ro: Recorrido extraordinario de la Comisión de Seguridad e Higiene (CSH) en puestos con riesgo físico/ergonómico e incorporación de controles en el diagnóstico de seguridad (NOM-030-STPS-2009).\n2do: Dotación/verificación de EPP, mantenimiento preventivo y capacitación práctica de prevención de accidentes.",
      kpi: "100 % hallazgos físicos CSH cerrados con acta en <= 60 días",
      evid: "Actas de recorrido CSH (NOM-019), órdenes de mantenimiento y listas de entrega EPP.",
      budgetMxn: "$6.000 - $28.000 MXN [EDITAR]"
    },
    {
      id: "violencia_buzon",
      domain: "Violencia",
      g2Items: [34, 35, 36, 37, 38, 39, 40],
      g3Items: [58, 59, 60, 61, 62, 63, 64],
      eje: "Prevención de violencia laboral y Buzón confidencial (Num. 8.1)",
      level: "3er Nivel + 2do + 1ro",
      action: "1ro: Difusión reforzada de Política Guía IV cero tolerancia y auditoría de confidencialidad del Buzón de Quejas sin represalias.\n2do: Taller obligatorio de prevención de acoso, hostigamiento y malos tratos para mandos y personal.\n3ro: Investigación imparcial documentada con folio reservado y canalización clínica/psicológica cuando proceda.",
      kpi: "100 % quejas atendidas en <= 15 días hábiles sin represalias",
      evid: "Acuses de difusión Política, cartel del Buzón, protocolo de atención y bitácora confidencial.",
      budgetMxn: "$5.000 - $20.000 MXN [EDITAR]"
    },
    {
      id: "jornada_desconexion",
      domain: "Jornada de trabajo",
      g2Items: [14, 15, 16, 17],
      g3Items: [17, 18, 19, 20, 21, 22],
      eje: "Control de jornadas, horas extra (LFT Arts. 66-68) y desconexión",
      level: "1er Nivel + 2do Nivel",
      action: "1ro: Auditoría de control de asistencia/horas extra, programación balanceada de turnos y circular escrita de desconexión digital fuera de horario.\n2do: Revisión con jefaturas para eliminar mensajes y entregas fuera de turno, respetando descansos legales.",
      kpi: "100 % cumplimiento límites LFT de horas extra y política de desconexión difundida",
      evid: "Reportes comparativos de asistencia/nómina, circular de desconexión firmada y rol de turnos.",
      budgetMxn: "$2.000 - $10.000 MXN [EDITAR]"
    },
    {
      id: "clientes_jefatura",
      domain: "Carga de trabajo",
      g2Items: [41, 42, 43, 44, 45, 46],
      g3Items: [65, 66, 67, 68, 69, 70, 71, 72],
      eje: "Desgaste emocional en atención a clientes y soporte a mandos",
      level: "2do Nivel + 3er Nivel",
      action: "2do: Protocolos de desescalamiento ante clientes difíciles, pausas de recuperación emocional y talleres de dirección de equipos para supervisores.\n3ro: Orientación psicosocial / PAE para personal con alta carga emocional sostenida.",
      kpi: ">= 90 % personal de atención y jefaturas capacitados en protocolos de manejo",
      evid: "Manual de atención a clientes difíciles, listas DC-3 y minutas de seguimiento a mandos.",
      budgetMxn: "$4.500 - $18.000 MXN [EDITAR]"
    }
  ];

  function mapNom035FailingItemsToActions(res, isGroup, isGlobalSuppressed) {
    if (isGlobalSuppressed || !res) return [];
    var guide = res.guide || "g3";
    var failingSet = {};
    if (isGroup && res.itemStats && res.itemStats.length) {
      res.itemStats.forEach(function (it) {
        if (it.unfavPct >= 25 || it.meanPts >= 2.2) failingSet[it.n] = true;
      });
    } else if (!isGroup && res.pointsByItem) {
      Object.keys(res.pointsByItem).forEach(function (k) {
        if (Number(res.pointsByItem[k]) >= 3) failingSet[Number(k)] = true;
      });
    }
    var out = [];
    NOM035_ITEM_ACTION_CLUSTERS.forEach(function (cl) {
      var list = guide === "g2" ? cl.g2Items : cl.g3Items;
      var hits = list.filter(function (no) { return !!failingSet[no]; });
      if (hits.length) out.push({ cluster: cl, hitNums: hits });
    });
    return out;
  }

  function buildNom035Numeral77Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var guide = (res && res.guide) || opts.guide || "g3";
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];

    var evalN = isGroup ? res.n : 1;
    var popN = Math.max(evalN, Number(org.totalWorkers) || evalN);
    var isGlobalSuppressed = isGroup && evalN < 5;
    var mxTier = resolveMexicoComplianceTier(popN, guide, evalN);
    var reqSample = { n: mxTier.eq1N };
    var pecN = mxTier.pecN;
    var covPct = Math.min(100, (evalN / Math.max(1, popN)) * 100);
    var cFinalVal = isGroup ? res.cFinalMean : res.cFinal;
    var highDomCount = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto"; }).length;

    var coverLogo = registerCoverLogo(media, org.logo);
    var scopeNoticeTxt = opts.isDemo
      ? ("EJEMPLO ILUSTRATIVO CON EMPRESA SIMULADA DE " + evalN + " TRABAJADORES (NOM-035 GUÍA III) · NO PRESENTAR COMO INFORME REAL ANTE STPS")
      : (isGlobalSuppressed
          ? ("SIMULACIÓN / MUESTRA INSUFICIENTE (n = " + evalN + " < 5) · PROHIBIDO SU USO EN AUDITORÍA STPS / LFPDPPP · Se suprimen frecuencias por reactivo, áreas y porcentajes individuales para impedir reidentificación (Nueva LFPDPPP 2025).")
          : (mxTier.alertMsg
              ? mxTier.alertMsg
              : (!isGroup ? "REPORTE INDIVIDUAL CONFIDENCIAL (AUTOEVALUACIÓN / 3ER NIVEL) · NO SUSTITUYE EL INFORME COLECTIVO NUMERAL 7.7" : "")));

    parts.push(coverPageXml({
      kicker: "MÉXICO · NORMA OFICIAL MEXICANA NOM-035-STPS-2018 (NUMERAL 7.7)",
      docCode: "NOM035-" + guide.toUpperCase() + "-7.7",
      classification: isGlobalSuppressed ? "Piloto / Muestra Insuficiente (n < 5)" : "Confidencial · Auditoría STPS / PEC Cap. 10",
      validity: "2 años (Numeral 7.9)",
      title: "Informe de Identificación y Análisis de Factores de Riesgo Psicosocial",
      subtitle: "Instrumento oficial: " + (res.title || ("Guía de Referencia " + guide.toUpperCase())) + " · Diagnóstico por Categorías, Dominios, Dimensiones, Mapa de Calor por Área y Programa de Intervención (Numerales 7.7, 8.4 y 8.5)",
      logoRelId: coverLogo ? coverLogo.relId : null,
      logoCx: coverLogo ? coverLogo.cx : 0,
      logoCy: coverLogo ? coverLogo.cy : 0,
      rows: [
        ["Razón social / Centro de trabajo", cleanVal(org.name, "[POR CONSIGNAR RAZÓN SOCIAL]")],
        ["RFC / Registro Patronal IMSS", cleanVal(org.rfc, "[POR CONSIGNAR RFC]") + " · IMSS: " + cleanVal(org.imssReg, "[OPCIONAL / IMSS]")],
        ["Domicilio del centro de trabajo", cleanVal(org.address, "[POR CONSIGNAR DOMICILIO DEL CENTRO]")],
        ["Giro / Actividad principal", cleanVal(org.activity, "[POR CONSIGNAR ACTIVIDAD ECONÓMICA]")],
        ["Régimen STPS y Cobertura", mxTier.coverBadge],
        ["Nivel de riesgo global (C_final)", Object.assign({ t: fmtNum(cFinalVal, isGroup ? 2 : 0) + " pts · " + (res.levelLabel || "").toUpperCase() }, levelCellStyle(res.levelLabel))],
        ["Responsable técnico y Cédula SEP", cleanVal(org.evaluator, "[POR CONSIGNAR RESPONSABLE]") + " · Cédula: " + cleanVal(org.cedula, "[POR CONSIGNAR CÉDULA SEP]")],
        ["Fecha de emisión y vigencia legal", dateStr + " · Vigencia obligatoria: 2 años (Numeral 7.9)"]
      ],
      kpiCards: [
        { label: "Cobertura / Ec. 1", value: evalN + " / " + popN, sub: fmtNum(covPct, 1) + "% · Mín.: " + (mxTier.minRequired || "Exento"), accent: mxTier.sampleInsufficient ? "DC2626" : BRAND_HEX, valColor: mxTier.sampleInsufficient ? "DC2626" : BRAND_HEX },
        { label: "Calificación C_final", value: fmtNum(cFinalVal, isGroup ? 1 : 0), sub: "Máximo " + (guide === "g2" ? "184" : "288") + " pts DOF", accent: TEAL_HEX },
        { label: "Nivel de Riesgo DOF", value: (res.levelLabel || "-").toUpperCase(), sub: "Vigencia legal: 2 años", accent: res.color || BRAND_HEX, valColor: res.color || BRAND_HEX },
        { label: "Dominios Alto/M.Alto", value: String(highDomCount) + " / " + (res.domains ? res.domains.length : 0), sub: "Entrevistas PEC: " + pecN + " trab.", accent: highDomCount > 0 ? "DC2626" : TEAL_HEX, valColor: highDomCount > 0 ? "DC2626" : TEAL_HEX }
      ],
      scopeNotice: scopeNoticeTxt,
      scopeColor: (opts.isDemo || isGlobalSuppressed || mxTier.alertMsg) ? "991B1B" : "854D0E",
      scopeShade: (opts.isDemo || isGlobalSuppressed || mxTier.alertMsg) ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(tocPageXml([
      ["a) Datos del centro de trabajo y Régimen STPS", "Identificación legal, RFC, Registro Patronal IMSS, plantilla N, Ecuación 1 y PEC Cap. 10."],
      ["b) y c) Objetivo y Actividades del centro de trabajo", "Alcance normativo DOF y procesos operativos reales del centro evaluado."],
      ["d) Metodología, Baremos DOF, Fiabilidad y Guía V", "Ecuación 1, inversión DOF, filtros condicionales, Alfa de Cronbach y perfil sociodemográfico."],
      ["e) Resultados: Categorías, Dominios, Dimensiones y Áreas", "5 niveles DOF, 20/25 dimensiones, Mapa de Calor Área x Dominio (n >= 5) y reactivos críticos."],
      ["f) Conclusiones Analíticas por Dominio y Área", "Diagnóstico cuantitativo vinculado a puntajes reales y unidades prioritarias."],
      ["g) Programa de Intervención (8.4 a-f, 8.5) y Gantt 12 Meses", "Matriz inteligente por 3 niveles, presupuesto MXN editable, KPIs y cronograma anual."],
      ["h) Responsable de la evaluación y Firmas Reglamentarias", "Cédula Profesional SEP, Representante Legal y Comisión de Seguridad e Higiene (NOM-019)."],
      ["Anexos 1, 2 y 3 (Frecuencias, Acta Num. 7.8 y /v/)", "Reactivos completos (k >= 5), Acta firmable Numeral 7.8 y constancia criptográfica."]
    ]));

    parts.push(pXml("Guía Rápida de Evidencias Auditables para Inspección STPS (PEC Cap. 10)", { bold: true, size: 17, color: BRAND_HEX, keepNext: true, before: 140, after: 45 }));
    parts.push(tblXml(
      ["Obligación NOM-035-STPS-2018", "Aplica a", "Evidencia documental exigida por inspector", "Vigencia / Resguardo"],
      [
        ["Política Guía IV y Buzón confidencial (Num. 5.1, 8.1)", "1+ trabajadores", "Política firmada, carteles/difusión y mecanismo de quejas sin represalias", "Permanente (actualizar cambios)"],
        ["Identificación de ATS · Guía I (Num. 5.5)", "1+ trabajadores", "Registro confidencial de canalizados en expediente clínico (NOM-004-SSA3)", "Expediente clínico (5 años)"],
        ["Identificación y Análisis · Guías II / III (Num. 7.1-7.7)", "16-50 (GII) / 51+ (GIII)", "Este Informe Numeral 7.7 firmado + evidencia muestral Ec. 1 (si N > 50)", "2 años obligatorios (Num. 7.9)"],
        ["Programa de Intervención y Difusión (Num. 7.8, 8.4)", "Centros con Medio/Alto", "Matriz 8.4 con fechas/responsables, listas DC-3 y Acta de Difusión 7.8", "Seguimiento anual + re-eval. 2 años"]
      ],
      [2552, 1650, 3850, 1700],
      15,
      { keepTogether: true }
    ));

    parts.push(h2Xml("a) Datos del centro de trabajo y Marco Jurídico Aplicable", true));
    if (mxTier.alertMsg) {
      parts.push(pXml("ADVERTENCIA DE CUMPLIMIENTO STPS: " + mxTier.alertMsg, { bold: true, size: 16, color: "991B1B", shade: "FEE2E2", before: 20, after: 60 }));
    }
    if (isGlobalSuppressed) {
      parts.push(pXml("PROTECCIÓN LFPDPPP ACTIVA (n = " + evalN + " < 5): Con menos de cinco (5) cuestionarios completados, el sistema bloquea automáticamente frecuencias por reactivo (Anexo 1), desgloses por área, perfiles demográficos y porcentajes individuales para impedir reidentificación (Nueva LFPDPPP, DOF 20 de marzo de 2025). Reúna al menos 5 respuestas para emitir un informe colectivo auditable.", { bold: true, size: 16, color: "991B1B", shade: "FEE2E2", before: 20, after: 60 }));
    }
    parts.push(pXml("Marco legal aplicable: Ley Federal del Trabajo (Arts. 132 fracc. XVI-XVII y 994 fracc. V), Reglamento Federal de Seguridad y Salud en el Trabajo (RFSST), Norma Oficial Mexicana NOM-035-STPS-2018 (DOF, 23 de octubre de 2018), NOM-019-STPS-2011 (Comisiones de Seguridad e Higiene) y Nueva Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF, 20 de marzo de 2025, Secretaría Anticorrupción y Buen Gobierno).", { size: 17, before: 20, after: 55 }));

    parts.push(tblXml(
      ["Campo obligatorio (Numeral 7.7 inciso a)", "Información registrada"],
      [
        ["Nombre, denominación o razón social", cleanVal(org.name, "[POR CONSIGNAR RAZÓN SOCIAL]")],
        ["RFC / Registro Patronal IMSS", cleanVal(org.rfc, "[POR CONSIGNAR RFC]") + "  |  IMSS: " + cleanVal(org.imssReg, "[OPCIONAL / IMSS]")],
        ["Domicilio del centro de trabajo físico", cleanVal(org.address, "[POR CONSIGNAR DOMICILIO COMPLETO]")],
        ["Actividad económica principal", cleanVal(org.activity, "[POR CONSIGNAR GIRO / ACTIVIDAD]")],
        ["Régimen normativo por plantilla", mxTier.sizeLabel + " — " + mxTier.sampleRuleTxt],
        ["Plantilla (N) / Evaluados (n) / Mínimo legal", popN + " trab. / " + evalN + " evaluados (" + fmtNum(covPct, 1) + " %) / Mín. legal: " + (mxTier.minRequired || "Exento (1-15)") + (popN > 50 ? (" (Ec. 1 = " + reqSample.n + ")") : "")],
        ["Entrevistas estimadas en inspección (PEC Cap. 10 Tabla 1)", pecN + " trabajador(es) entrevistables aleatoriamente por el inspector STPS"]
      ],
      [3752, 6000],
      16,
      { keepTogether: true }
    ));

    parts.push(h2Xml("b) Objetivo", false));
    parts.push(pXml("Identificar y analizar los factores de riesgo psicosocial" + (guide === "g3" ? " y evaluar el entorno organizacional" : "") + " en " + cleanVal(org.name, "el centro de trabajo") + " conforme a la NOM-035-STPS-2018 (Numerales 7.1, 7.2 y 7.7), determinando niveles de riesgo por calificación final, categoría, dominio, dimensión y área (con supresión estadística k < 5 bajo Nueva LFPDPPP 2025) para fundamentar el Programa de Intervención (Numerales 8.4 y 8.5).", { before: 20, after: 55 }));

    parts.push(h2Xml("c) Principales actividades realizadas en el centro de trabajo", false));
    parts.push(pXml(cleanVal(org.activitiesDesc, "[POR CONSIGNAR: Describir las principales actividades productivas, operativas, administrativas, comerciales y de servicio que desempeña el personal en este centro de trabajo físico]."), { before: 20, after: 55 }));

    parts.push(h2Xml("d) Método utilizado, Fiabilidad y Perfil Sociodemográfico Guía V (Numerales 7.2, 7.4 y 7.5)", false));
    var sampleTxt = guide === "g3"
      ? "Se aplicó la Guía de Referencia III (72 reactivos, 5 categorías, 10 dominios y 25 dimensiones) con verificación muestral mediante Ecuación 1 (Numeral 7.2: n = (0,9604 * N) / ((N - 1) * 0,0025 + 0,9604) -> N = " + popN + ", muestra mínima = " + reqSample.n + ", 95 % confianza y 5 % error)."
      : "Se aplicó la Guía de Referencia II (46 reactivos, 4 categorías, 8 dominios y 20 dimensiones) conforme al Numeral 7.1 inciso a).";
    parts.push(pXml(sampleTxt + " El motor determinista aplica la escala oficial 0-4 (mayor puntaje = mayor riesgo), la inversión exacta del DOF, asigna 0 puntos a los bloques condicionales de atención a clientes (" + (guide === "g2" ? "ítems 41-43" : "ítems 65-68") + ") y jefatura (" + (guide === "g2" ? "ítems 44-46" : "ítems 69-72") + ") cuando el filtro previo es 'No', audita patrones uniformes (LongString / IRV) y protege la confidencialidad mediante supresión primaria y secundaria anti-sustracción (n < 5).", { before: 20, after: 45 }));

    if (isGroup) {
      var relTxt = (!isGlobalSuppressed && res.reliability)
        ? ("Fiabilidad interna de la muestra (Alfa de Cronbach sobre " + res.reliability.coreItems + " ítems nucleares): alpha = " + fmtNum(res.reliability.cronbachAlpha, 3) + (res.reliability.cronbachAlpha >= 0.8 ? " (consistencia interna alta)." : (res.reliability.cronbachAlpha >= 0.7 ? " (consistencia interna aceptable)." : " (revisar heterogeneidad entre áreas).")))
        : ("Nota metodológica sobre fiabilidad (Alfa de Cronbach): requiere n >= 10 cuestionarios completos para estimación estable (muestra actual n = " + evalN + ").");
      parts.push(pXml("Control de calidad y fiabilidad psicométrica: " + (res.n - (res.flaggedCount || 0)) + " protocolos consistentes; " + (res.flaggedCount || 0) + " marcado(s) para revisión técnica. " + relTxt, { size: 16, color: "334155", shade: "F8FAFC", before: 24, after: 55 }));
    }

    var specRef = root.BivecNOM035 && (guide === "g2" ? root.BivecNOM035.G2_SPEC : root.BivecNOM035.G3_SPEC);
    if (specRef) {
      parts.push(pXml("Baremos oficiales de referencia DOF aplicados (intervalos semiabiertos [a, b))", { bold: true, size: 17, keepNext: true, before: 45, after: 28 }));
      var fc = specRef.finalCuts;
      parts.push(tblXml(
        ["Escala / Dominio DOF", "Nulo", "Bajo", "Medio", "Alto", "Muy alto"],
        [["Calificación Final (C_final)", "< " + fc[0], fc[0] + " a " + (fc[1] - 1), fc[1] + " a " + (fc[2] - 1), fc[2] + " a " + (fc[3] - 1), ">= " + fc[3]]].concat(
          specRef.domains.map(function (dm) {
            return [dm.name, "< " + dm.cuts[0], dm.cuts[0] + " a " + (dm.cuts[1] - 1), dm.cuts[1] + " a " + (dm.cuts[2] - 1), dm.cuts[2] + " a " + (dm.cuts[3] - 1), ">= " + dm.cuts[3]];
          })
        ),
        [3952, 1080, 1180, 1180, 1180, 1180],
        14,
        { keepTogether: true, compact: true }
      ));
    }

    if (isGroup && !isGlobalSuppressed && res.sociodemSummary) {
      appendSociodemBlock(parts, res.sociodemSummary, "Promedio C_final");
    } else if (isGroup) {
      parts.push(pXml("Perfil sociodemográfico y ocupacional (Guía de Referencia V): " + (isGlobalSuppressed ? ("Suprimido automáticamente por protección LFPDPPP (muestra global n = " + evalN + " < 5).") : "No se capturaron variables sociodemográficas opcionales con frecuencia >= 5 en esta aplicación; los campos Guía V (sexo, edad, estado civil, estudios, puesto, contratación, jornada, rotación y antigüedad) se integran automáticamente cuando los participantes los completan."), { size: 15, italic: true, color: "475569", shade: "F8FAFC", before: 45, after: 55 }));
    }

    parts.push(h2Xml("e) Resultados obtenidos (Categorías, Dominios, Dimensiones y Áreas)", false));
    var cFinalBanner = "Calificación final del centro (C_final): " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " / " + (guide === "g2" ? "184" : "288") + " puntos · Nivel DOF: " + (res.levelLabel || "").toUpperCase()
      + (isGlobalSuppressed ? " (distribución porcentual individual suprimida por LFPDPPP n < 5)" : "");
    parts.push(pXml(cFinalBanner, { bold: true, size: 19, color: BRAND_HEX, shade: "F8FAFC", before: 24, after: 60 }));

    var extCharts = opts.charts || {};
    var nomSpecs = buildNom035ChartSpecs(res);
    if (isGroup && !isGlobalSuppressed && res.distribution && nomSpecs.dist) {
      var distPng = extCharts.dist || renderStackedBarPng(nomSpecs.dist.title, nomSpecs.dist.segments);
      if (distPng) {
        media.push({ relId: "rId11", relTarget: "media/chart_nom035_dist.png", bytes: distPng.bytes });
        parts.push(imgXml("rId11", CHART_CX_EMU, Math.round(CHART_CX_EMU * (distPng.h / distPng.w)), "Distribución 5 niveles NOM-035", 2, true));
        parts.push(captionXml("Figura 1. Distribución porcentual del personal por nivel de riesgo global (NOM-035 · 5 niveles DOF · n = " + evalN + ")."));
      }
    }

    if (res.domains && res.domains.length) {
      var chartPng = extCharts.bars || (nomSpecs.bars ? renderHorizBarsPng(nomSpecs.bars.title, nomSpecs.bars.items) : null);
      if (chartPng) {
        media.push({ relId: "rId10", relTarget: "media/chart_nom035.png", bytes: chartPng.bytes });
        parts.push(imgXml("rId10", CHART_CX_EMU, Math.round(CHART_CX_EMU * (chartPng.h / chartPng.w)), "Gráfico de dominios NOM-035", 1, true));
        parts.push(captionXml("Figura 2. Perfil priorizado por dominios NOM-035-STPS-2018 (ordenados de mayor a menor riesgo)."));
      }

      if (isGroup && !isGlobalSuppressed && evalN >= 10 && nomSpecs.stacked) {
        var stkPng = extCharts.stacked || render100PctStackedPng(nomSpecs.stacked.title, nomSpecs.stacked.rows, nomSpecs.stacked.legend);
        if (stkPng) {
          media.push({ relId: "rId12", relTarget: "media/chart_nom035_stacked.png", bytes: stkPng.bytes });
          parts.push(imgXml("rId12", CHART_CX_EMU, Math.round(CHART_CX_EMU * (stkPng.h / stkPng.w)), "Distribución 100% por dominio NOM-035", 3, true));
          parts.push(captionXml("Figura 3. Composición porcentual al 100 % por dominio (Nulo, Bajo, Medio, Alto y Muy alto · n = " + evalN + ")."));
        }
      }
    }

    var showPctMx = isGroup && !isGlobalSuppressed;
    if (res.categories && res.categories.length) {
      parts.push(pXml("e.1) Resultados por Categoría Oficial DOF", { bold: true, size: 17, keepNext: true, before: 65, after: 28 }));
      parts.push(tblXml(
        showPctMx ? ["Categoría NOM-035", "Promedio", "Nivel de riesgo", "% Alto / Muy alto"] : ["Categoría NOM-035", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo"],
        res.categories.map(function (c) {
          var stC = Object.assign({ t: c.levelLabel, align: "center" }, levelCellStyle(c.levelLabel));
          return showPctMx
            ? [c.name, { t: fmtNum(c.mean, 2), align: "right" }, stC, { t: fmtNum(c.highRiskPct, 1) + " %", align: "right" }]
            : [c.name, { t: isGroup ? fmtNum(c.mean, 2) : String(c.score), align: "right" }, stC];
        }),
        showPctMx ? [4352, 1450, 2200, 1750] : [5352, 1750, 2650],
        16,
        { keepTogether: true }
      ));
    }

    if (res.domains && res.domains.length) {
      parts.push(pXml("e.2) Resultados por Dominio Oficial DOF", { bold: true, size: 17, keepNext: true, before: 85, after: 28 }));
      parts.push(tblXml(
        showPctMx ? ["Dominio NOM-035", "Promedio", "Nivel de riesgo", "% Alto / Muy alto"] : ["Dominio NOM-035", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo"],
        res.domains.map(function (d) {
          var stD = Object.assign({ t: d.levelLabel, align: "center" }, levelCellStyle(d.levelLabel));
          return showPctMx
            ? [d.name, { t: fmtNum(d.mean, 2), align: "right" }, stD, { t: fmtNum(d.highRiskPct, 1) + " %", align: "right" }]
            : [d.name, { t: isGroup ? fmtNum(d.mean, 2) : String(d.score), align: "right" }, stD];
        }),
        showPctMx ? [4352, 1450, 2200, 1750] : [5352, 1750, 2650],
        16,
        { keepTogether: true }
      ));
    }

    if (res.dimensions && res.dimensions.length) {
      parts.push(pXml("e.3) Desglose Analítico por las " + res.dimensions.length + " Dimensiones Oficiales DOF", { bold: true, size: 17, keepNext: true, before: 85, after: 28 }));
      parts.push(tblXml(
        ["Dimensión oficial DOF", "Dominio", isGroup ? "Media / Máx." : "Pts / Máx.", "% Tensión"],
        res.dimensions.slice().sort(function (a, b) { return b.riskPct - a.riskPct; }).map(function (dm) {
          var stM = Object.assign({ t: fmtNum(dm.riskPct, 1) + " %", align: "center" }, levelCellStyle(dm.riskPct >= 65 ? "muy_alto" : (dm.riskPct >= 50 ? "alto" : (dm.riskPct >= 35 ? "medio" : "bajo"))));
          return [
            dm.name,
            dm.domainName || dm.dom,
            { t: fmtNum(isGroup ? dm.mean : dm.score, isGroup ? 2 : 0) + " / " + dm.max, align: "right" },
            stM
          ];
        }),
        [3752, 3000, 1550, 1450],
        14,
        { compact: true }
      ));
    }

    if (isGroup && !isGlobalSuppressed && res.areas && res.areas.length) {
      parts.push(pXml("e.4) Desglose por Área y Mapa de Calor Área x Dominio (confidencialidad n >= 5 + anti-sustracción)", { bold: true, size: 17, keepNext: true, before: 85, after: 32 }));
      parts.push(tblXml(
        ["Área / Departamento", "n", "Promedio C_final", "Nivel", "% Alto / Muy alto"],
        res.areas.map(function (a) {
          if (a.suppressed) return { _suppressedRow: true, name: a.area, maskText: a.note || "Protegido por confidencialidad (n < 5)" };
          return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.mean, 2), align: "right" }, Object.assign({ t: a.levelLabel, align: "center" }, levelCellStyle(a.levelLabel)), { t: fmtNum(a.highRiskPct, 1) + " %", align: "right" }];
        }),
        [3252, 900, 1800, 1950, 1850],
        16,
        { keepTogether: true }
      ));

      if (res.areaDomainMatrix && res.areaDomainMatrix.length) {
        var shortDomHdrs = res.domains.map(function (d) { return d.name.split(" ").slice(0, 2).join(" "); });
        var hmPng = extCharts.heatmap || (nomSpecs.heatmap ? renderHeatmapPng(nomSpecs.heatmap.title, nomSpecs.heatmap.colHeaders, nomSpecs.heatmap.rowItems) : null);
        if (hmPng) {
          media.push({ relId: "rId13", relTarget: "media/chart_nom035_heatmap.png", bytes: hmPng.bytes });
          parts.push(imgXml("rId13", CHART_CX_EMU, Math.round(CHART_CX_EMU * (hmPng.h / hmPng.w)), "Mapa de calor Área x Dominio NOM-035", 4, true));
          parts.push(captionXml("Figura 4. Mapa de calor Área x Dominio NOM-035-STPS-2018 (solo áreas visibles con n >= 5)."));
        }
        if (!hmPng || opts.includeEditableHeatmapTable) {
          var hmCols = ["Área (n)"].concat(shortDomHdrs);
          var hmColW = [1860].concat(shortDomHdrs.map(function () { return Math.floor(7892 / shortDomHdrs.length); }));
          parts.push(tblXml(
            hmCols,
            res.areaDomainMatrix.map(function (row) {
              return [row.area + " (" + row.n + ")"].concat(row.domains.map(function (dc) {
                return Object.assign({ t: fmtNum(dc.mean, 1), align: "center", sz: 14 }, levelCellStyle(dc.levelLabel));
              }));
            }),
            hmColW,
            14,
            { keepTogether: true }
          ));
        }
      }
    } else if (isGlobalSuppressed) {
      parts.push(pXml("e.4) Desglose por Área y Mapa de Calor (Suprimido por LFPDPPP · n = " + evalN + " < 5): Ningún área cumple el umbral mínimo de 5 participantes requerido para publicar resultados desagregados sin riesgo de reidentificación.", { size: 15, color: "854D0E", shade: "FEF9C3", before: 55, after: 55 }));
    }

    if (isGlobalSuppressed) {
      parts.push(pXml("e.5) Reactivos de mayor tensión (Suprimido por LFPDPPP · n = " + evalN + " < 5): Con menos de 5 participantes se suprimen los reactivos críticos individuales para proteger la confidencialidad.", { size: 15, color: "854D0E", shade: "FEF9C3", before: 45, after: 55 }));
    } else if (res.topItems && res.topItems.length) {
      var kTopMx = res.topItems.length;
      parts.push(pXml("e.5) Focos operativos: Top " + kTopMx + " reactivo" + (kTopMx === 1 ? "" : "s") + " de mayor tensión (agregado 0-PII)", { bold: true, size: 17, keepNext: true, before: 75, after: 28 }));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial DOF", "Dominio", "Media", "% Alto"] : ["#", "Reactivo oficial DOF", "Dominio", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.domain, { t: fmtNum(it.meanPts, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right", bold: true }]
            : [String(it.n), it.text, it.domain, { t: String(it.points) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [580, 4712, 2060, 1200, 1200] : [580, 5312, 2560, 1300],
        15,
        { keepTogether: true }
      ));
    }

    parts.push(h2Xml("f) Conclusiones Analíticas y Diagnóstico Técnico por Dominio", false));
    var critDoms = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
    var topAreaRisk = (!isGlobalSuppressed && isGroup && res.areaDomainMatrix && res.areaDomainMatrix.length)
      ? res.areaDomainMatrix.slice().sort(function (a, b) { return b.mean - a.mean; })[0]
      : null;
    if (critDoms.length) {
      parts.push(pXml("Síntesis diagnóstica: Con una calificación global C_final de " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " puntos (nivel " + (res.levelLabel || "").toUpperCase() + "), se identifican " + critDoms.length + " dominio(s) en nivel Medio, Alto o Muy alto que activan medidas obligatorias del Capítulo 8." + (topAreaRisk ? (" El área con mayor tensión agregada es " + topAreaRisk.area + " (n = " + topAreaRisk.n + ", media C_final = " + fmtNum(topAreaRisk.mean, 1) + ", nivel " + topAreaRisk.levelLabel + ").") : "") + " Nota normativa: la STPS no sanciona por obtener riesgo alto; la obligación auditable en inspección PEC Cap. 10 es documentar y ejecutar el Programa de Intervención (Numerales 8.4 y 8.5).", { before: 24, after: 55 }));
      critDoms.forEach(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name];
        var metricStr = showPctMx ? ("media = " + fmtNum(d.mean, 2) + " pts; " + fmtNum(d.highRiskPct, 1) + " % del personal en Alto/Muy alto") : (isGroup ? ("media = " + fmtNum(d.mean, 2) + " pts") : ("puntaje = " + d.score + "/" + d.max));
        parts.push(pXml("• " + d.name + " [" + d.levelLabel + " · " + metricStr + "]: " + (pb ? pb.interp : "Requiere seguimiento organizacional y revisión de procesos."), { size: 17, color: "1E293B", before: 16, after: 36 }));
      });
    } else {
      parts.push(pXml("Todos los dominios evaluados se ubicaron en nivel Nulo o Bajo (C_final = " + fmtNum(cFinalVal, isGroup ? 2 : 0) + "). Se recomienda sostener la difusión periódica de la Política de Prevención (Guía IV), la operación confidencial del Buzón de Quejas y conservar este expediente a disposición de los trabajadores por 2 años (Numerales 7.8 y 7.9).", { before: 24, after: 55 }));
    }

    // Helper: identify real highest-risk areas per domain for Numeral 8.4 inciso a)
    function topAreasForDomain(domName) {
      if (isGlobalSuppressed || !isGroup || !res.areaDomainMatrix || !res.areaDomainMatrix.length) return "";
      var matched = [];
      res.areaDomainMatrix.forEach(function (row) {
        var cell = (row.domains || []).find(function (dc) { return dc.name === domName; });
        if (cell && (cell.level === "alto" || cell.level === "muy_alto" || cell.level === "medio")) {
          matched.push({ area: row.area, mean: cell.mean, lbl: cell.levelLabel });
        }
      });
      matched.sort(function (a, b) { return b.mean - a.mean; });
      if (!matched.length) return topAreaRisk ? ("Foco: " + topAreaRisk.area) : "Todo el centro";
      return "Áreas: " + matched.slice(0, 2).map(function (m) { return m.area + " (" + m.lbl + ")"; }).join(", ");
    }

    parts.push(h2Xml("g) Programa de Intervención (Numerales 8.4 incisos a-f y 8.5) y Cronograma Gantt", false));
    parts.push(pXml("Criterio oficial DOF (Tablas 4 y 7) para nivel " + (res.levelLabel || "") + ": " + (res.action || "") + " (Incluye los 6 elementos exigidos por el Numeral 8.4: a) áreas/trabajadores sujetos, b) tipo de acciones 1er/2do/3er nivel, c) fechas de ejecución, d) control de avances, e) evaluación posterior y f) responsable).", { bold: true, size: 16, shade: "F8FAFC", before: 20, after: 55 }));

    var itemActionMx = mapNom035FailingItemsToActions(res, isGroup, isGlobalSuppressed);
    var coveredMxDom = {};
    var planRowsMx = itemActionMx.map(function (m) {
      var cl = m.cluster;
      coveredMxDom[cl.domain] = true;
      return [
        cl.eje + "\n(Ítems: " + m.hitNums.join(", ") + ")\n" + topAreasForDomain(cl.domain),
        cl.level,
        cl.action,
        "KPI (8.4 d): " + cl.kpi + "\nEvid.: " + cl.evid + "\nRe-eval. (8.4 e): Mes 11-12",
        cleanVal(org.evaluator, "RH / CSH") + "\nPlazo (8.4 c): Mes 1-6\nPresup.: " + cl.budgetMxn
      ];
    });

    var actionDoms = critDoms.length ? critDoms : (res.domains || []).slice(0, 3);
    actionDoms.forEach(function (d) {
      if (coveredMxDom[d.name]) return;
      var pb = NOM035_DOMAIN_PLAYBOOK[d.name] || {};
      var isMA = d.level === "muy_alto", isA = d.level === "alto";
      var lvl85 = isMA ? "3er Nivel + 2do + 1ro" : (isA ? "2do Nivel + 1ro" : "1er Nivel");
      var actTxt = isMA
        ? ("1ro: " + (pb.n1 || "") + "\n2do: " + (pb.n2 || "") + "\n3ro: " + (pb.n3 || ""))
        : (isA ? ("1ro: " + (pb.n1 || "") + "\n2do: " + (pb.n2 || "")) : (pb.n1 || "Mantener prácticas preventivas y difusión."));
      planRowsMx.push([
        d.name + " (" + d.levelLabel + ")\n" + topAreasForDomain(d.name),
        lvl85,
        actTxt,
        "KPI (8.4 d): " + (pb.kpi || "Avance >= 90 %") + "\nEvid.: " + (pb.evid || "Listas, minutas y re-evaluación.") + "\nRe-eval. (8.4 e): Mes 11-12",
        cleanVal(org.evaluator, "RH / SST") + "\nPlazo (8.4 c): " + ((isMA || isA) ? "Mes 1-6" : "Mes 3-9") + "\nPresup.: $3.500 - $15.000 MXN [EDITAR]"
      ]);
    });
    planRowsMx.push([
      { t: "PRESUPUESTO ANUAL CONSOLIDADO (MXN)", bold: true, fill: "F1F5F9" },
      { t: "Consolidado", bold: true, fill: "F1F5F9", align: "center" },
      { t: "Aprobar partidas de capacitación (DC-3), difusión y acciones correctivas antes de auditoría STPS.", italic: true, fill: "F1F5F9" },
      { t: "Evid.: Presupuesto aprobado por Dirección", fill: "F1F5F9" },
      { t: cleanVal(org.budgetMxn, "[POR CONSIGNAR $ MXN]"), bold: true, fill: "F1F5F9", align: "center" }
    ]);
    parts.push(tblXml(
      ["Dominio y Áreas (8.4 a)", "Nivel 8.5", "Acciones concretas (8.4 b)", "Control de avances (8.4 d) y Re-eval. (8.4 e)", "Responsable (8.4 f), Plazo (8.4 c) y Presup."],
      planRowsMx,
      [1852, 1080, 3220, 2000, 1600],
      14
    ));

    parts.push(pXml("Cronograma Mensual de Ejecución y Evaluación Posterior (Numeral 8.4 incisos c y e · Mes 1 a Mes 12)", { bold: true, size: 17, keepNext: true, before: 75, after: 28 }));
    var ganttHdr = ["Actividad / Fase", "M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"];
    var ganttW = [4112,470,470,470,470,470,470,470,470,470,470,470,470];
    function mkGanttRow(num, name, activeMonths, fillHex) {
      var cells = [num + ". " + name];
      for (var m = 1; m <= 12; m++) {
        cells.push(activeMonths.indexOf(m) >= 0 ? { t: "X", fill: fillHex || "CCFBF1", color: "0F766E", bold: true, align: "center", sz: 14 } : { t: "", align: "center", sz: 14 });
      }
      return cells;
    }
    var gIdxMx = 1;
    var ganttRows = [
      mkGanttRow(gIdxMx++, "Difusión de Resultados (Num. 7.8) y Política Guía IV", [1, 2, 7], "E0F2FE"),
      mkGanttRow(gIdxMx++, "Operación y auditoría confidencial del Buzón de Quejas", [1,2,3,4,5,6,7,8,9,10,11,12], "DCFCE7")
    ].concat(actionDoms.slice(0, 5).map(function (d) {
      var isUrg = d.level === "muy_alto" || d.level === "alto";
      var months = isUrg ? [1,2,3,4,5,6] : [3,4,5,6,7,8,9];
      return mkGanttRow(gIdxMx++, "Intervención: " + d.name, months, isUrg ? "FFEDD5" : "FEF9C3");
    })).concat([
      mkGanttRow(gIdxMx++, "Pulso de seguimiento / control de avances (Numeral 8.4 d)", [6, 9], "E0F2FE"),
      mkGanttRow(gIdxMx++, "Evaluación posterior de eficacia (Numeral 8.4 e)", [11, 12], "DBEAFE")
    ]);
    parts.push(tblXml(ganttHdr, ganttRows, ganttW, 14, { keepTogether: true }));

    parts.push(h2Xml("h) Datos del responsable de la evaluación y Firmas Reglamentarias", false));
    parts.push(pXml("Los suscritos avalan la integridad técnica del presente informe (Numeral 7.7 NOM-035-STPS-2018) y se obligan a resguardarlo a disposición de las personas trabajadoras y de la autoridad laboral por un periodo mínimo de dos (2) años (Numerales 7.8 y 7.9).", { size: 16, color: "334155", keepNext: true, before: 18, after: 40 }));
    parts.push(tblXml(
      ["Rol reglamentario (NOM-035 / NOM-019)", "Nombre completo, cargo y Cédula Profesional (SEP)", "Firma y sello"],
      [
        ["Responsable de la evaluación (Num. 7.7 h)", cleanVal(org.evaluator, "[POR CONSIGNAR NOMBRE]") + "\nCargo: " + cleanVal(org.evaluatorRole, "Responsable técnico / Psicólogo SST") + "\nCédula Profesional SEP: " + cleanVal(org.cedula, "[POR CONSIGNAR CÉDULA SEP]"), { signatureCell: true, sigLabel: "Firma / Cédula SEP" }],
        ["Patrón / Representante Legal del centro", cleanVal(org.legalRep, "[POR CONSIGNAR REPRESENTANTE LEGAL]") + "\n" + cleanVal(org.name, "[RAZÓN SOCIAL]"), { signatureCell: true, sigLabel: "Firma / Sello Empresa" }],
        ["Comisión de Seguridad e Higiene (NOM-019)", cleanVal(org.cshRep, "[POR CONSIGNAR COORDINADOR / SECRETARIO CSH]") + "\nValidación de difusión y seguimiento", { signatureCell: true, sigLabel: "Firma CSH" }]
      ],
      [3252, 3600, 2900],
      15,
      { keepTogether: true, rowHeight: 760 }
    ));
    parts.push(pXml("Aviso de rigor normativo (México): La STPS no certifica empresas ni avala software externo en la NOM-035. El cumplimiento se acredita mediante evidencias documentales, registros y entrevistas (PEC Cap. 10; multas por omisión: 250 a 5.000 UMAs 2026 = $29.327,50 a $586.550,00 MXN). Conservar este informe por 2 años (Numerales 7.8 y 7.9).", { size: 15, italic: true, color: "475569", before: 65, after: 40 }));

    // Annex 1: Hard Gate LFPDPPP n < 5 OR Complete 46/72 Item Table
    parts.push(h2Xml("Anexo 1. Tabla Completa de Frecuencias y Medias por Reactivo (" + (guide === "g2" ? 46 : 72) + " ítems DOF)", !isGlobalSuppressed));
    if (isGlobalSuppressed) {
      parts.push(pXml("Anexo 1 suprimido por garantía de no reidentificación (n = " + evalN + " < 5 · Nueva LFPDPPP 2025): Con menos de cinco (5) participantes, exhibir medias o frecuencias por reactivo permitiría inferir respuestas individuales. Este anexo se habilita automáticamente cuando el centro alcanza n >= 5 cuestionarios completos.", { size: 16, bold: true, color: "854D0E", shade: "FEF9C3", before: 24, after: 70 }));
    } else if (isGroup && res.itemStats && res.itemStats.length) {
      parts.push(pXml("Distribución agregada (0 PII) en puntos de riesgo DOF (0 = sin riesgo a 4 = máximo riesgo), media, desviación estándar (DE) y porcentaje en tensión alta (3-4 puntos) para los " + res.itemStats.length + " reactivos oficiales.", { size: 15, color: "475569", before: 0, after: 45 }));
      parts.push(tblXml(
        ["#", "Reactivo oficial NOM-035", "Dominio", "Media", "DE", "% Alto"],
        res.itemStats.map(function (it) {
          return [
            String(it.n),
            it.text,
            it.domain,
            { t: fmtNum(it.meanPts, 2), align: "right" },
            { t: fmtNum(it.sdPts, 2), align: "right" },
            Object.assign({ t: fmtNum(it.unfavPct, 1) + " %", align: "right" }, it.unfavPct >= 40 ? { fill: "FEE2E2", color: "991B1B", bold: true } : {})
          ];
        }),
        [520, 4712, 1960, 860, 760, 940],
        14,
        { compact: true }
      ));
    } else {
      parts.push(pXml("Anexo de frecuencias colectivas disponible únicamente en aplicaciones grupales con n >= 5.", { size: 15, italic: true, color: "64748B", before: 20, after: 55 }));
    }

    // Annex 2: Physically Signable Diffusion Minute (Numeral 7.8 · rowHeight 680 = 1.2 cm!)
    parts.push(h2Xml("Anexo 2. Acta de Difusión de Resultados a los Trabajadores (Numeral 7.8 · Evidencia PEC)", true));
    parts.push(pXml("En " + cleanVal(org.address, "[POR CONSIGNAR DOMICILIO]") + ", a [POR CONSIGNAR FECHA], el centro de trabajo " + cleanVal(org.name, "[RAZÓN SOCIAL]") + " (RFC " + cleanVal(org.rfc, "[POR CONSIGNAR RFC]") + ") hace constar que puso a disposición de las personas trabajadoras los resultados globales y por área" + (isGlobalSuppressed ? " (bajo reserva LFPDPPP n < 5)" : " (n >= 5)") + " de la evaluación NOM-035-STPS-2018 así como las acciones del Programa de Intervención (Numeral 7.8), sin exponer datos ni puntajes individuales.", { size: 16, before: 18, after: 45 }));
    if (isGlobalSuppressed) {
      parts.push(pXml("Cláusula especial de confidencialidad (n = " + evalN + " < 5): Por protección de datos personales (Nueva LFPDPPP 2025), esta difusión se limita a tendencias agregadas y acciones preventivas, prohibiéndose inferir respuestas individuales.", { size: 15, bold: true, color: "854D0E", shade: "FEF9C3", before: 12, after: 40 }));
    }
    parts.push(tblXml(
      ["#", "Nombre completo del trabajador", "Área / Puesto", "Fecha", "Firma de conocimiento"],
      Array.from({ length: 10 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [560, 3492, 2300, 1250, 2150],
      15,
      { keepTogether: true, rowHeight: 680 }
    ));

    appendAuditBlock(parts, opts.audit, "mx");
    parts.push(pXml("Lista de Verificación Documental · Carpeta Física de Inspección STPS (PEC Cap. 10)", { bold: true, size: 17, color: BRAND_HEX, keepNext: true, before: 120, after: 40 }));
    parts.push(tblXml(
      ["Estado", "Documento obligatorio en carpeta del centro de trabajo", "Numeral / Norma", "Ubicación / Responsable"],
      [
        ["[  ]", "Política de Prevención de Riesgos Psicosociales firmada y difundida (Guía IV)", "Num. 5.1 y 8.1", "RH / Carteleras visibles"],
        ["[  ]", "Evidencia del Buzón confidencial de quejas y protocolo anti-violencia", "Num. 8.1 b)", "RH / CSH (NOM-019)"],
        ["[  ]", "Bitácora confidencial de canalizaciones Guía I (ATS) bajo resguardo clínico", "Num. 5.5 / NOM-004", "Servicio Médico / Psicólogo"],
        ["[  ]", "Informe Numeral 7.7 firmado con Cédula SEP, Rep. Legal y CSH (este documento)", "Num. 7.7 y 7.9", "Carpeta NOM-035 (2 años)"],
        ["[  ]", "Acta de Difusión firmada (Anexo 2) y constancias DC-3 del Programa 8.4", "Num. 7.8 y 8.4", "RH / Capacitación"]
      ],
      [760, 4892, 1850, 2250],
      15,
      { keepTogether: true }
    ));
    return packageDocx(parts, "Informe Maestro NOM-035 Numeral 7.7 - BIVEC Open Lab", media, { _async: !!opts._async });
  }

  // NOM-035 Guía I (ATS) Consolidated Anonymous Group Report
  function buildNom035Guia1GroupDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    var evalN = Number(res && res.n) || 0;
    var popN = Math.max(evalN, Number(org.totalWorkers) || evalN || 1);
    var isSupG1 = evalN < 5;
    var covPct = Math.min(100, (evalN / Math.max(1, popN)) * 100);
    var coverLogo = registerCoverLogo(media, org.logo);

    parts.push(coverPageXml({
      kicker: "MÉXICO · NOM-035-STPS-2018 · RESUMEN EJECUTIVO ANÓNIMO GUÍA I (ATS)",
      docCode: "NOM035-G1-COLECTIVO",
      classification: isSupG1 ? "Piloto n < 5 · Reserva LFPDPPP" : "Estadístico Anónimo · 0 PII",
      validity: "Vigente para expediente STPS",
      title: "Informe Consolidado Anónimo · Guía de Referencia I (ATS)",
      subtitle: "Cobertura y estadísticas agregadas de exposición a Acontecimientos Traumáticos Severos (Numeral 5.5) sin revelar identidad nominal (Nueva LFPDPPP 2025)",
      logoRelId: coverLogo ? coverLogo.relId : null,
      logoCx: coverLogo ? coverLogo.cx : 0,
      logoCy: coverLogo ? coverLogo.cy : 0,
      rows: [
        ["Razón social / Centro de trabajo", cleanVal(org.name, "[POR CONSIGNAR RAZÓN SOCIAL]")],
        ["RFC / Registro Patronal IMSS", cleanVal(org.rfc, "[POR CONSIGNAR RFC]") + " · IMSS: " + cleanVal(org.imssReg, "[OPCIONAL]")],
        ["Plantilla total / Evaluados / Cobertura", popN + " trab. / " + evalN + " evaluados (" + fmtNum(covPct, 1) + " %)"],
        ["Expuestos en Sección I", isSupG1 ? "Reservado (n < 5 · LFPDPPP)" : ((res.exposedCount || 0) + " personas (" + fmtNum(res.exposedPct || 0, 1) + " %)")],
        ["Casos que requieren canalización clínica (Num. 5.5)", isSupG1
          ? { t: "Consultar únicamente en Bóveda Clínica (n < 5)", fill: "FEF9C3", color: "854D0E", bold: true }
          : Object.assign({ t: (res.referralCount || 0) + " personas (" + fmtNum(res.referralPct || 0, 1) + " %)" }, (res.referralCount > 0) ? { fill: "FEE2E2", color: "991B1B", bold: true } : { fill: "DCFCE7", color: "166534", bold: true })],
        ["Fecha de emisión", dateStr]
      ],
      kpiCards: [
        { label: "Cobertura Guía I", value: fmtNum(covPct, 1) + " %", sub: evalN + " de " + popN + " trab.", accent: BRAND_HEX },
        { label: "Expuestos Secc. I", value: isSupG1 ? "n < 5" : String(res.exposedCount || 0), sub: isSupG1 ? "Reserva LFPDPPP" : (fmtNum(res.exposedPct || 0, 1) + " % del total"), accent: "CA8A04" },
        { label: "Canalización Num. 5.5", value: isSupG1 ? "Bóveda" : String(res.referralCount || 0), sub: isSupG1 ? "Uso médico exclusivo" : (fmtNum(res.referralPct || 0, 1) + " % positivos"), accent: (res.referralCount > 0) ? "DC2626" : TEAL_HEX, valColor: (res.referralCount > 0) ? "DC2626" : TEAL_HEX },
        { label: "Sin canalización", value: isSupG1 ? "n < 5" : String(evalN - (res.referralCount || 0)), sub: "Seguimiento preventivo", accent: TEAL_HEX }
      ],
      scopeNotice: isSupG1
        ? ("RESERVA LFPDPPP (n = " + evalN + " < 5): Los conteos desagregados se reservan a Bóveda Clínica para evitar reidentificación en grupos pequeños.")
        : "ESTE INFORME ES ESTRICTAMENTE ESTADÍSTICO (0 NOMBRES) PARA CARPETA RH/STPS · LOS DICTÁMENES INDIVIDUALES DE CASOS POSITIVOS SE RESGUARDAN EN BÓVEDA CLÍNICA (NOM-004-SSA3-2012)",
      scopeColor: isSupG1 ? "991B1B" : "854D0E",
      scopeShade: isSupG1 ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(h2Xml("1. Indicadores Colectivos de Tamizaje Guía I (ATS)", true));
    if (isSupG1) {
      parts.push(pXml("Por protección de datos sensibles de salud (Nueva LFPDPPP 2025 / NOM-004-SSA3-2012), los desgloses cuantitativos por sección y por área se suprimen en el reporte estadístico para RH cuando el grupo evaluado tiene n < 5. El médico o psicólogo responsable debe gestionar las canalizaciones individuales exclusivamente desde la Bóveda Clínica.", { size: 16, bold: true, color: "854D0E", shade: "FEF9C3", before: 24, after: 60 }));
    } else {
      var stT = res.sectionTriggers || { II: 0, III: 0, IV: 0 };
      parts.push(tblXml(
        ["Sección oficial DOF", "Umbral clínico", "Trabajadores sobre umbral", "% de evaluados"],
        [
          ["Sección I · Evento traumático severo", ">= 1 de 6", String(res.exposedCount || 0), fmtNum(res.exposedPct || 0, 1) + " %"],
          ["Sección II · Recuerdos persistentes", ">= 1 de 2", String(stT.II || 0), fmtNum(((stT.II || 0) / Math.max(1, evalN)) * 100, 1) + " %"],
          ["Sección III · Evitación", ">= 3 de 7", String(stT.III || 0), fmtNum(((stT.III || 0) / Math.max(1, evalN)) * 100, 1) + " %"],
          ["Sección IV · Afectación último mes", ">= 2 de 5 (exacto DOF)", String(stT.IV || 0), fmtNum(((stT.IV || 0) / Math.max(1, evalN)) * 100, 1) + " %"]
        ],
        [3652, 2200, 2150, 1750],
        16,
        { keepTogether: true }
      ));

      if (res.areas && res.areas.length) {
        parts.push(h2Xml("2. Distribución Anónima por Área (confidencialidad n >= 5)"));
        parts.push(tblXml(
          ["Área", "n", "Expuestos Secc. I", "Requieren canalización", "% Canalización"],
          res.areas.map(function (a) {
            if (a.suppressed) return { _suppressedRow: true, name: a.area, maskText: a.note || "Protegido (n < 5)" };
            return [a.area, { t: String(a.n), align: "right" }, { t: String(a.exposedCount), align: "right" }, { t: String(a.referralCount), align: "right", bold: a.referralCount > 0 }, { t: fmtNum(a.referralPct, 1) + " %", align: "right" }];
          }),
          [3352, 900, 1800, 2000, 1700],
          16,
          { keepTogether: true }
        ));
      }
    }

    parts.push(h2Xml("3. Resguardo Legal y Protección de Datos Sensibles (Nueva LFPDPPP 2025)"));
    parts.push(pXml("Conforme a los Numerales 5.5, 5.6 y 5.8 inciso c) de la NOM-035-STPS-2018 y la Nueva LFPDPPP (DOF 20 marzo 2025), la empresa debe conservar exclusivamente el registro de canalización de los trabajadores que sí requirieron atención clínica, bajo custodia cerrada del servicio médico o psicólogo responsable (NOM-004-SSA3-2012). Los casos negativos no deben archivarse en expedientes nominales de RH."));
    appendAuditBlock(parts, opts.audit, "mx");
    return packageDocx(parts, "Informe Consolidado Anonimo Guia I ATS NOM-035 - BIVEC", media, { _async: !!opts._async });
  }

  // NOM-035 Guía I (ATS) Confidencial + Auditoría 20 Ítems + Carta de Canalización Clínica
  function buildNom035Guia1Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    appendOrgLogo(parts, media, org.logo);
    parts.push(pXml("CONFIDENCIAL · DATOS SENSIBLES DE SALUD (NUEVA LFPDPPP 2025 / NOM-004-SSA3-2012) · ACCESO CLÍNICO RESTRINGIDO", { bold: true, size: 15, color: "991B1B", shade: "FEE2E2", align: "center", before: 0, after: 70 }));
    parts.push(pXml("Dictamen Clínico de Tamizaje · Guía de Referencia I (ATS)", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 16, after: 36 }));
    parts.push(pXml("NOM-035-STPS-2018 (Numerales 5.5, 5.6 y 8.5) | Centro de trabajo: " + cleanVal(org.name, "[POR CONSIGNAR]") + " | Folio: " + cleanVal(org.folio, "IND-ATS") + " | Fecha: " + dateStr, { size: 16, color: "475569", before: 0, after: 80 }));

    parts.push(kpiCardsXml([
      { label: "Folio / Fecha", value: cleanVal(org.folio, "IND-ATS"), sub: dateStr, accent: BRAND_HEX },
      { label: "Exposición Secc. I", value: res.sections.I + " / 6", sub: res.sections.I >= 1 ? "Confirmada (cont. II-IV)" : "Sin exposición", accent: res.sections.I >= 1 ? "DC2626" : TEAL_HEX },
      { label: "Umbrales Activados", value: String((res.triggers && res.triggers.length) || 0), sub: "II>=1 · III>=3 · IV>=2", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX },
      { label: "Dictamen Num. 5.5", value: res.requiresClinicalReferral ? "CANALIZAR" : "SIN CANALIZ.", sub: res.requiresClinicalReferral ? "Valoración clínica" : "Seguimiento preventivo", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX, valColor: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml(res.summary, { size: 17, color: "1E293B", shade: "F8FAFC", before: 45, after: 80 }));

    var g1Png = renderHorizBarsPng("Guía I (ATS) · Respuestas 'Sí' vs. Umbral Clínico Oficial DOF (línea roja)", [
      { label: "Sección I · Evento traumático (corte >= 1)", value: res.sections.I, max: 6, cutRatio: 1 / 6, color: res.sections.I >= 1 ? "#DC2626" : "#0F766E", badge: res.sections.I + " / 6" },
      { label: "Sección II · Recuerdos persistentes (>= 1)", value: res.sections.II, max: 2, cutRatio: 1 / 2, color: (!res.stoppedEarly && res.sections.II >= 1) ? "#DC2626" : "#0F766E", badge: res.sections.II + " / 2" },
      { label: "Sección III · Evitación (corte >= 3)", value: res.sections.III, max: 7, cutRatio: 3 / 7, color: (!res.stoppedEarly && res.sections.III >= 3) ? "#DC2626" : "#0F766E", badge: res.sections.III + " / 7" },
      { label: "Sección IV · Afectación (DOF exacto >= 2)", value: res.sections.IV, max: 5, cutRatio: 2 / 5, color: (!res.stoppedEarly && res.sections.IV >= 2) ? "#DC2626" : "#0F766E", badge: res.sections.IV + " / 5" }
    ]);
    if (g1Png) {
      media.push({ relId: "rId10", relTarget: "media/chart_nom035_g1.png", bytes: g1Png.bytes });
      parts.push(imgXml("rId10", 5600000, Math.round(5600000 * (g1Png.h / g1Png.w)), "Gráfico de umbrales Guía I ATS", 1));
    }

    parts.push(h2Xml("1. Resumen cuantitativo por Sección Oficial DOF"));
    parts.push(tblXml(
      ["Sección oficial DOF", "Marcados 'Sí'", "Umbral clínico DOF", "Estado"],
      [
        ["I. Acontecimiento traumático severo (6 ítems)", res.sections.I + " / 6", ">= 1 activa Secc. II-IV", { t: res.sections.I >= 1 ? "Exposición confirmada" : "Sin exposición", bold: true }],
        ["II. Recuerdos persistentes (2 ítems)", res.sections.II + " / 2", ">= 1 'Sí'", (!res.stoppedEarly && res.sections.II >= 1) ? { t: "UMBRAL SUPERADO", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Bajo umbral", color: "334155" }],
        ["III. Esfuerzo por evitar circunstancias (7 ítems)", res.sections.III + " / 7", ">= 3 'Sí'", (!res.stoppedEarly && res.sections.III >= 3) ? { t: "UMBRAL SUPERADO", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Bajo umbral", color: "334155" }],
        ["IV. Afectación último mes (5 ítems)", res.sections.IV + " / 5", ">= 2 'Sí' (exacto DOF)", (!res.stoppedEarly && res.sections.IV >= 2) ? { t: "UMBRAL SUPERADO", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Bajo umbral", color: "334155" }]
      ],
      [3552, 1300, 2400, 2500],
      15,
      { keepTogether: true }
    ));

    if (res.itemized && res.itemized.length) {
      parts.push(h2Xml("2. Auditoría completa de los 20 reactivos oficiales (uso médico/psicológico)"));
      parts.push(tblXml(
        ["Secc.", "#", "Reactivo oficial NOM-035 Guía I", "Resp."],
        res.itemized.map(function (it) {
          return [
            it.section, String(it.n), it.text,
            it.yes ? { t: "SÍ", fill: "FEE2E2", color: "991B1B", bold: true, align: "center" } : { t: "No", color: "64748B", align: "center" }
          ];
        }),
        [800, 600, 7252, 1100],
        15,
        { compact: true }
      ));
    }

    parts.push(pXml("Nota clínica: La Guía de Referencia I constituye un instrumento oficial de tamizaje preventivo, NO un diagnóstico psiquiátrico de TEPT. El resguardo de este documento corresponde exclusivamente al servicio médico/psicológico bajo secreto profesional (Nueva LFPDPPP 2025 / NOM-004-SSA3-2012).", { size: 15, italic: true, color: "475569", before: 65, after: 40 }));

    parts.push(h2Xml("OFICIO / CARTA DE CANALIZACIÓN CLÍNICA (ACUSE STPS · NUMERAL 5.5)", true));
    parts.push(pXml("Lugar y fecha: " + cleanVal(org.address, "[POR CONSIGNAR CIUDAD / DOMICILIO]") + ", a " + dateStr, { align: "right", size: 17, before: 20, after: 65 }));
    parts.push(pXml("A QUIEN CORRESPONDA · SERVICIO MÉDICO / PSICOLÓGICO (IMSS / ISSSTE / INSTITUCIÓN DE SALUD):", { bold: true, size: 17, color: BRAND_HEX, before: 30, after: 55 }));
    parts.push(pXml("En cumplimiento de los Numerales 5.5, 5.6 y 8.5 de la Norma Oficial Mexicana NOM-035-STPS-2018, por medio del presente se canaliza de manera confidencial al trabajador cuyos datos constan abajo, tras haber resultado positivo en el tamizaje oficial de la Guía de Referencia I (folio " + cleanVal(org.folio, "IND-ATS") + "), solicitando su valoración médica y/o psicológica correspondiente."));
    parts.push(tblXml(
      ["Campo confidencial para expediente clínico (resguardo cerrado)", "Registro"],
      [
        ["Razón social del centro de trabajo", cleanVal(org.name, "[POR CONSIGNAR RAZÓN SOCIAL]")],
        ["Nombre completo del trabajador", cleanVal(org.workerName, "[ESCRIBIR A MANO / EXPEDIENTE CLÍNICO]")],
        ["NSS / Número de empleado / Puesto", ""],
        ["Institución receptora (UMF IMSS / ISSSTE / Privado)", ""],
        ["Criterios activados en tamizaje Guía I", (res.triggers && res.triggers.length) ? res.triggers.join("; ") : "Evaluación preventiva"]
      ],
      [4352, 5400],
      16,
      { keepTogether: true, rowHeight: 540 }
    ));
    parts.push(pXml(" ", { size: 6, before: 20, after: 20 }));
    parts.push(tblXml(
      ["Responsable / Médico / Psicólogo que canaliza", "Acuse de recibido del trabajador (confidencial)"],
      [[
        cleanVal(org.evaluator, "[POR CONSIGNAR NOMBRE Y CÉDULA SEP]"),
        "Recibí orientación y canalización voluntaria confidencial (Numeral 5.5)."
      ], [
        { signatureCell: true, sigLabel: "Firma y Cédula SEP" },
        { signatureCell: true, sigLabel: "Firma del trabajador y fecha" }
      ]],
      [4876, 4876],
      15,
      { keepTogether: true, rowHeight: 740 }
    ));

    return packageDocx(parts, "Dictamen y Carta Canalizacion Guia I ATS NOM-035 - BIVEC", media, { noTitlePg: true, _async: !!opts._async });
  }

  function buildNom035PoliticaDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var name = cleanVal(org.name, "[NOMBRE O RAZÓN SOCIAL DEL CENTRO DE TRABAJO]");
    var buzon = cleanVal(org.buzon, "[CORREO CONFIDENCIAL O UBICACIÓN DEL BUZÓN FÍSICO]");
    var dateStr = opts.dateStr || todayES();
    var parts = [];
    parts.push(pXml("NOM-035-STPS-2018 · GUÍA DE REFERENCIA IV (EJEMPLO OFICIAL ADAPTABLE)", { bold: true, size: 15, color: TEAL_HEX, topRule: true, before: 0, after: 36 }));
    parts.push(pXml("Política de Prevención de Riesgos Psicosociales", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 16, after: 45 }));
    parts.push(pXml("Centro de trabajo: " + name + "  |  Fecha de emisión: " + dateStr, { size: 17, color: "475569", before: 0, after: 90 }));
    parts.push(pXml("En " + name + ", en relación con la prevención de los factores de riesgo psicosocial, la prevención de la violencia laboral y la promoción de un entorno organizacional favorable, se asumen los siguientes compromisos:", { before: 30, after: 65 }));
    [
      "1. Favorecer un entorno organizacional favorable en el que se promueva el sentido de pertenencia, la formación adecuada, la definición precisa de responsabilidades y la participación proactiva.",
      "2. Prevenir y erradicar toda forma de violencia laboral (acoso psicológico, hostigamiento y malos tratos) mediante la actuación objetiva, confidencial y sin represalias ante cualquier queja o denuncia.",
      "3. Mantener mecanismos seguros y confidenciales para la recepción de quejas y denuncias por prácticas opuestas al entorno organizacional favorable y violencia laboral a través de: " + buzon + ".",
      "4. Realizar los procesos de sensibilización, difusión e identificación de factores de riesgo psicosocial conforme a la NOM-035-STPS-2018 y aplicar las medidas de intervención necesarias.",
      "5. Respetar los derechos laborales, la igualdad de oportunidades y el equilibrio entre la relación trabajo-familia de todo el personal."
    ].forEach(function (c) { parts.push(pXml(c, { before: 22, after: 50 })); });
    parts.push(pXml(" ", { size: 6, before: 30, after: 20 }));
    parts.push(tblXml(
      ["Aprobación del Patrón / Representante Legal", "Validación Comisión de Seguridad e Higiene (NOM-019)"],
      [
        [cleanVal(org.legalRep, "[POR CONSIGNAR REPRESENTANTE LEGAL]") + "\nFecha de vigencia: " + dateStr, cleanVal(org.cshRep, "[POR CONSIGNAR COORDINADOR CSH]") + "\nDifusión permanente en el centro de trabajo"],
        [{ signatureCell: true, sigLabel: "Firma y sello empresa" }, { signatureCell: true, sigLabel: "Firma CSH" }]
      ],
      [4876, 4876],
      15,
      { keepTogether: true, rowHeight: 720 }
    ));

    parts.push(h2Xml("Constancia de Difusión y Acuse de Recibo (Evidencia PEC Cap. 10)", true));
    parts.push(pXml("Los abajo firmantes hacemos constar que recibimos y conocemos la Política de Prevención de Riesgos Psicosociales de " + name + ", así como el mecanismo confidencial de Buzón de Quejas y Denuncias (" + buzon + ").", { size: 16, before: 18, after: 45 }));
    parts.push(tblXml(
      ["#", "Nombre completo del trabajador", "Área / Puesto", "Fecha", "Firma de enterado"],
      Array.from({ length: 10 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [560, 3492, 2300, 1250, 2150],
      15,
      { keepTogether: true, rowHeight: 680 }
    ));
    return packageDocx(parts, "Politica Prevencion NOM-035 Guia IV y Acuse - BIVEC", [], { noTitlePg: true, _async: !!opts._async });
  }

  function buildNom035Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var isSuppressed = isGroup && res.n < 5;
    var NOM = root.BivecNOM035;
    var sheets = [
      {
        name: "Resumen_NOM035",
        colWidths: [34, 56],
        rows: [
          ["Campo", "Valor"],
          ["Norma", "NOM-035-STPS-2018 (DOF 23/10/2018) · Nueva LFPDPPP 2025"],
          ["Instrumento", res.title || res.guide],
          ["Modalidad", isGroup ? ("Grupal (n = " + res.n + (isSuppressed ? " · PROTEGIDO LFPDPPP n < 5" : "") + ")") : "Individual"],
          ["Calificación Final (C_final)", isGroup ? res.cFinalMean : res.cFinal],
          ["Nivel de Riesgo", res.levelLabel],
          ["Fiabilidad (Alfa Cronbach)", (!isSuppressed && res.reliability) ? res.reliability.cronbachAlpha : "Requiere n >= 10"],
          ["Criterio Oficial DOF", res.action || ""]
        ]
      },
      {
        name: "Categorias_y_Dominios",
        colWidths: [14, 42, 14, 20, 18],
        rows: [["Tipo", "Nombre", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo", (isGroup && !isSuppressed) ? "% Alto/Muy alto" : "Máximo"]]
          .concat((res.categories || []).map(function (c) { return ["Categoría", c.name, isGroup ? c.mean : c.score, c.levelLabel, (isGroup && !isSuppressed) ? c.highRiskPct : c.max]; }))
          .concat((res.domains || []).map(function (d) { return ["Dominio", d.name, isGroup ? d.mean : d.score, d.levelLabel, (isGroup && !isSuppressed) ? d.highRiskPct : d.max]; }))
      }
    ];
    if (res.dimensions && res.dimensions.length) {
      sheets.push({
        name: "Dimensiones_DOF",
        colWidths: [44, 32, 14, 10, 14],
        rows: [["Dimensión Oficial DOF", "Dominio", isGroup ? "Media" : "Puntaje", "Máximo", "% Tensión"]].concat(
          res.dimensions.map(function (dm) { return [dm.name, dm.domainName || dm.dom, isGroup ? dm.mean : dm.score, dm.max, dm.riskPct]; })
        )
      });
    }
    if (isSuppressed) {
      sheets.push({
        name: "Proteccion_LFPDPPP",
        colWidths: [34, 72],
        rows: [
          ["Regla de privacidad aplicada", "Detalle legal (Nueva LFPDPPP 2025)"],
          ["Muestra recibida (n)", res.n + " participante(s) (< 5 mínimo requerido)"],
          ["Hojas suprimidas", "Areas_Protegidas_k5, Frecuencias_Reactivos y Matriz_Cruda_SPSS se suprimen automáticamente mientras n < 5 para evitar reidentificación indirecta."],
          ["Acción requerida", "Completar al menos 5 respuestas anónimas en el centro de trabajo para desbloquear desagregados por área, reactivos y matriz SPSS."]
        ]
      });
    } else {
      if (isGroup && res.areas && res.areas.length) {
        sheets.push({
          name: "Areas_Protegidas_k5",
          colWidths: [28, 10, 18, 22, 18],
          rows: [["Área", "n", "Promedio C_final", "Nivel", "% Alto/Muy alto"]].concat(
            res.areas.map(function (a) {
              return a.suppressed ? [a.area, "Protegido", a.note || "Suprimido", "-", "-"] : [a.area, a.n, a.mean, a.levelLabel, a.highRiskPct];
            })
          )
        });
      }
      if (isGroup && res.itemStats && res.itemStats.length) {
        sheets.push({
          name: "Frecuencias_Reactivos",
          colWidths: [6, 56, 26, 12, 10, 12],
          rows: [["#", "Reactivo oficial NOM-035", "Dominio", "Media", "DE", "% Alto"]].concat(
            res.itemStats.map(function (it) { return [it.n, it.text, it.domain, it.meanPts, it.sdPts, it.unfavPct]; })
          )
        });
      }
      if (opts.rawRows && opts.rawRows.length) {
        var len = res.guide === "g2" ? 46 : 72;
        var hdr = ["ID_Anonimo", "Area_Protegida_k5", "C_final", "Nivel"].concat(Array.from({ length: len }, function (_, i) { return "q" + (i + 1); }));
        var supKeys = res.suppressedAreaKeys || null;
        var rData = [hdr].concat(opts.rawRows.map(function (rr, idx) {
          var safeArea = (NOM && NOM.maskRawArea) ? NOM.maskRawArea(rr.area, supKeys) : (rr.area || "General");
          var row = ["P" + (idx + 1), safeArea, rr.cFinal != null ? rr.cFinal : "", rr.levelLabel || ""];
          for (var k = 1; k <= len; k++) row.push(rr.responses && rr.responses[k] != null ? rr.responses[k] : "");
          return row;
        }));
        sheets.push({ name: "Matriz_Cruda_SPSS", rows: rData });
      }
    }
    return buildXlsx(sheets, { _async: !!opts._async });
  }

  // 6-Tab / 100-Worker Zero-Macro STPS NOM-035 Workbook (Guía II 46 items & Guía III 72 items!)
  function buildNom035FormulaTemplateXlsx(guide, opts) {
    opts = opts || {};
    var NOM = root.BivecNOM035;
    var isG2 = guide === "g2";
    var spec = isG2 ? NOM.G2_SPEC : NOM.G3_SPEC;
    var items = isG2 ? NOM.GUIA2_ITEMS : NOM.GUIA3_ITEMS;
    var nItems = items.length;
    var cStart = isG2 ? 41 : 65;
    var jStart = isG2 ? 44 : 69;
    var directMap = isG2
      ? { 18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,33:1 }
      : { 1:1,4:1,23:1,24:1,25:1,26:1,27:1,28:1,30:1,31:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1,41:1,42:1,43:1,44:1,45:1,46:1,47:1,48:1,49:1,50:1,51:1,52:1,53:1,55:1,56:1,57:1 };

    var MAX_WORKERS = 100;
    var capFirstRow = 3, capLastRow = 2 + MAX_WORKERS;
    var itemColOffset = 4; // Col A=ID(0), B=Area(1), C=Clientes_SiNo(2), D=Jefe_SiNo(3), E.. = q1..qN

    function itemPtsExpr(qNo, r) {
      var col = colLetter(itemColOffset + qNo - 1) + r;
      var valExpr = directMap[qNo] ? col : ('(4-' + col + ')');
      if (qNo >= cStart && qNo < jStart) {
        return 'IF(OR(UPPER($C' + r + ')="NO",NOT(ISNUMBER(' + col + '))),0,' + valExpr + ')';
      }
      if (qNo >= jStart) {
        return 'IF(OR(UPPER($D' + r + ')="NO",NOT(ISNUMBER(' + col + '))),0,' + valExpr + ')';
      }
      return 'IF(ISNUMBER(' + col + '),' + valExpr + ',0)';
    }
    function buildCutFormula(cellRef, cuts) {
      return 'IF(' + cellRef + '<' + cuts[0] + ',"Nulo",IF(' + cellRef + '<' + cuts[1] + ',"Bajo",IF(' + cellRef + '<' + cuts[2] + ',"Medio",IF(' + cellRef + '<' + cuts[3] + ',"Alto","Muy alto"))))';
    }

    var coreCount = isG2 ? 40 : 64;
    var coreStartCol = colLetter(itemColOffset);
    var coreEndCol = colLetter(itemColOffset + coreCount - 1);
    var domStartIdx = itemColOffset + nItems; // first Domain output column
    var catStartIdx = domStartIdx + spec.domains.length;
    var cFinalIdx = catStartIdx + spec.categories.length;
    var nivelIdx = cFinalIdx + 1;
    var cFinalCol = colLetter(cFinalIdx);
    var nivelCol = colLetter(nivelIdx);

    // Sheet 2: 02_Captura_Grupal (100 workers, Sí/No filters, live Domain/Category/C_final formulas!)
    var capHdr1 = [{ v: "CAPTURA ANÓNIMA NOM-035 " + (isG2 ? "GUÍA II (46 ÍTEMS)" : "GUÍA III (72 ÍTEMS)") + " · 0 PII · HASTA 100 TRABAJADORES — Escriba 0=Siempre | 1=Casi siempre | 2=Algunas veces | 3=Casi nunca | 4=Nunca. Si Clientes o Jefe = 'No', esos ítems valen 0 automáticamente.", s: 10 }];
    var capHdr2 = ["ID_Anonimo", "Area_Depto", "Atiende_Clientes", "Es_Jefe"]
      .concat(Array.from({ length: nItems }, function (_, i) { return "q" + (i + 1); }))
      .concat(spec.domains.map(function (d, i) { return "DOM" + (i + 1); }))
      .concat(spec.categories.map(function (c, i) { return "CAT" + (i + 1); }))
      .concat(["C_final", "Nivel_DOF"]);

    var capRows = [capHdr1, capHdr2];
    for (var w = 1; w <= MAX_WORKERS; w++) {
      var r = w + 2;
      var row = ["P" + String(w).padStart(3, "0"), "", { v: "Sí", s: 6 }, { v: "No", s: 6 }];
      for (var q = 1; q <= nItems; q++) row.push({ v: "", s: 6 });
      var guard = 'COUNT(' + coreStartCol + r + ':' + coreEndCol + r + ')=' + coreCount;
      // Domain scores
      spec.domains.forEach(function (d) {
        var sumExpr = d.items.map(function (qNo) { return itemPtsExpr(qNo, r); }).join("+");
        row.push({ f: 'IF(' + guard + ',' + sumExpr + ',"")', v: "", s: 5 });
      });
      // Category scores (sum of their domains!)
      spec.categories.forEach(function (c) {
        var domCols = [];
        spec.domains.forEach(function (d, dIdx) {
          if (d.cat === c.id) domCols.push(colLetter(domStartIdx + dIdx) + r);
        });
        row.push({ f: 'IF(' + guard + ',' + domCols.join("+") + ',"")', v: "", s: 5 });
      });
      // C_final (sum of all categories) & Nivel_DOF
      var catColsAll = spec.categories.map(function (_, cIdx) { return colLetter(catStartIdx + cIdx) + r; }).join("+");
      row.push({ f: 'IF(' + guard + ',' + catColsAll + ',"")', v: "", s: 5 });
      row.push({ f: 'IF(' + cFinalCol + r + '="","", ' + buildCutFormula(cFinalCol + r, spec.finalCuts) + ')', v: "", s: 2 });
      capRows.push(row);
    }
    var capWidths = [11, 18, 15, 10]
      .concat(Array.from({ length: nItems }, function () { return 4.8; }))
      .concat(Array.from({ length: spec.domains.length + spec.categories.length }, function () { return 8.5; }))
      .concat([10, 12]);

    // Sheet 1: 01_Resumen_NOM035 (Live Ecuación 1, Cobertura, C_final, Categorías y Dominios!)
    var defPop = isG2 ? 30 : 68;
    var cfRng = "'02_Captura_Grupal'!" + cFinalCol + capFirstRow + ":" + cFinalCol + capLastRow;
    var resRows = [
      [{ v: "PLANTILLA AUTOCALIFICABLE NOM-035-STPS-2018 " + (isG2 ? "GUÍA II (46 ÍTEMS)" : "GUÍA III (72 ÍTEMS)") + " · 100 % SIN MACROS VBA · BIVEC OPEN LAB", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }],
      ["Ficha de control del centro de trabajo (celdas azules editables)", "Dato / Fórmula", "Regla legal NOM-035-STPS-2018 (DOF)", "", "", "", ""],
      ["Razón social / Centro de trabajo físico", { v: "[ESCRIBIR RAZÓN SOCIAL]", s: 6 }, "Num. 7.1 aplica de forma independiente por centro de trabajo físico", "", "", "", ""],
      ["Plantilla total del centro de trabajo (N)", { v: defPop, s: 6 }, "1-15: Exento G2/G3 | 16-50: Guía II 100 % | 51+: Guía III + Ecuación 1", "", "", "", ""],
      ["Muestra mínima legal (Censo / Ecuación 1 Num. 7.2)", { f: "IF(B4<=15,0,IF(B4<=50,B4,ROUNDUP((0.9604*B4)/(0.0025*(B4-1)+0.9604),0)))", v: isG2 ? 30 : 58, s: 5 }, "Fórmula exacta DOF: n = (0,9604*N) / (0,0025*(N-1)+0,9604)", "", "", "", ""],
      ["Evaluados completos capturados (Hoja 2)", { f: "COUNT(" + cfRng + ")", v: 0, s: 5 }, "Cuenta protocolos con los " + coreCount + " ítems base completos (filtros = 0 si 'No')", "", "", "", ""],
      ["Cobertura real (%) y Estatus STPS", { f: "IF(B4>0,MIN(1,B6/B4),0)", v: 0, s: 4 }, { f: 'IF(B6=0,"Pendiente de captura",IF(B6<5,"BLOQUEO LFPDPPP (n < 5)",IF(AND(B4>15,B6<B5),"ALERTA: MUESTRA INSUFICIENTE STPS","CUMPLE COBERTURA / ECUACIÓN 1")))', v: "Pendiente de captura", s: 2 }, "", "", "", ""],
      ["", "", "", "", "", "", ""],
      ["Categoría / Dominio Oficial NOM-035", "Promedio", "Máx.", "Nivel Oficial DOF", "% Alto + Muy alto", "Corte Alto (>=", "Corte Muy alto (>="]
    ];
    // Row 10: Global C_final
    resRows.push([
      { v: "CALIFICACIÓN FINAL GLOBAL (C_final)", s: 11 },
      { f: 'IF(COUNT(' + cfRng + ')=0,0,AVERAGE(' + cfRng + '))', v: 0, s: 3 },
      { v: nItems * 4, s: 5 },
      { f: 'IF(COUNT(' + cfRng + ')=0,"Pendiente",' + buildCutFormula("B10", spec.finalCuts) + ')', v: "Pendiente", s: 11 },
      { f: 'IF(COUNT(' + cfRng + ')=0,0,COUNTIF(' + cfRng + ',">=' + spec.finalCuts[2] + '")/COUNT(' + cfRng + '))', v: 0, s: 4 },
      { v: spec.finalCuts[2], s: 5 },
      { v: spec.finalCuts[3], s: 5 }
    ]);
    // Categories
    spec.categories.forEach(function (c, cIdx) {
      var rNum = 11 + cIdx;
      var rng = "'02_Captura_Grupal'!" + colLetter(catStartIdx + cIdx) + capFirstRow + ":" + colLetter(catStartIdx + cIdx) + capLastRow;
      resRows.push([
        "Categoría: " + c.name,
        { f: 'IF(COUNT(' + rng + ')=0,0,AVERAGE(' + rng + '))', v: 0, s: 3 },
        { v: c.items.length * 4, s: 5 },
        { f: 'IF(COUNT(' + rng + ')=0,"Pendiente",' + buildCutFormula("B" + rNum, c.cuts) + ')', v: "Pendiente", s: 2 },
        { f: 'IF(COUNT(' + rng + ')=0,0,COUNTIF(' + rng + ',">=' + c.cuts[2] + '")/COUNT(' + rng + '))', v: 0, s: 4 },
        { v: c.cuts[2], s: 5 },
        { v: c.cuts[3], s: 5 }
      ]);
    });
    // Domains
    var domFirstSummaryRow = 11 + spec.categories.length;
    spec.domains.forEach(function (d, dIdx) {
      var rNum = domFirstSummaryRow + dIdx;
      var rng = "'02_Captura_Grupal'!" + colLetter(domStartIdx + dIdx) + capFirstRow + ":" + colLetter(domStartIdx + dIdx) + capLastRow;
      resRows.push([
        "Dominio: " + d.name,
        { f: 'IF(COUNT(' + rng + ')=0,0,AVERAGE(' + rng + '))', v: 0, s: 3 },
        { v: d.items.length * 4, s: 5 },
        { f: 'IF(COUNT(' + rng + ')=0,"Pendiente",' + buildCutFormula("B" + rNum, d.cuts) + ')', v: "Pendiente", s: 2 },
        { f: 'IF(COUNT(' + rng + ')=0,0,COUNTIF(' + rng + ',">=' + d.cuts[2] + '")/COUNT(' + rng + '))', v: 0, s: 4 },
        { v: d.cuts[2], s: 5 },
        { v: d.cuts[3], s: 5 }
      ]);
    });
    var summaryLastRow = domFirstSummaryRow + spec.domains.length - 1;

    // Sheet 3: 03_Control_Cobertura_PEC
    var pecRows = [
      ["Control de Inspección STPS (PEC Capítulo 10)", "Valor / Fórmula", "Referencia legal NOM-035-STPS-2018"],
      ["Plantilla declarada (N)", { f: "'01_Resumen_NOM035'!B4", v: defPop, s: 5 }, "Por centro de trabajo físico"],
      ["Muestra mínima legal (Ecuación 1 / Censo)", { f: "'01_Resumen_NOM035'!B5", v: isG2 ? 30 : 58, s: 5 }, "Numeral 7.1 y 7.2"],
      ["Entrevistas estimadas en inspección (PEC Tabla 1)", { f: 'IF(B2<=15,1,IF(B2<=50,2,IF(B2<=105,3,MIN(15,ROUNDUP(B2/35,0)))))', v: isG2 ? 2 : 3, s: 5 }, "PEC Capítulo 10 · Tabla 1 de entrevistas aleatorias"],
      ["Evaluados válidos capturados", { f: "'01_Resumen_NOM035'!B6", v: 0, s: 5 }, "Mínimo k >= 5 para publicación por área (Nueva LFPDPPP 2025)"],
      ["Acciones del Plan 8.4 ejecutadas", { f: 'COUNTIF(\'04_Plan_Intervencion_8_4\'!G2:G' + (spec.domains.length + 1) + ',"Ejecutado")', v: 0, s: 5 }, "Vinculado automáticamente a Hoja 4"],
      ["Avance del Programa de Intervención (%)", { f: 'IF(' + spec.domains.length + '>0,B6/' + spec.domains.length + ',0)', v: 0, s: 4 }, "Meta auditable >= 90 % anual"]
    ];

    // Sheet 4: 04_Plan_Intervencion_8_4
    var planXRows = [["Dominio NOM-035 (8.4 a)", "Nivel 8.5", "Acción de intervención (8.4 b)", "Responsable (8.4 f)", "Presup. MXN", "Fechas (8.4 c)", "Estado (8.4 d)", "Evaluación posterior (8.4 e)"]].concat(
      spec.domains.map(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name] || {};
        return [d.name, "1er / 2do Nivel", pb.n1 || "Difusión y medidas preventivas.", "RH / CSH", { v: 0, s: 6 }, "Mes 1-6", { v: "Pendiente", s: 6 }, "Re-evaluación Mes 11-12"];
      })
    );

    // Sheet 5: 05_Catalogo_Reactivos_DOF
    var domOfItem = {};
    spec.domains.forEach(function (d) { d.items.forEach(function (no) { domOfItem[no] = d.name; }); });
    var catXRows = [["#", "Dominio DOF", "Tipo escala", "Filtro condicional", "Reactivo oficial NOM-035-STPS-2018"]];
    items.forEach(function (it) {
      var flt = (it.n >= cStart && it.n < jStart) ? "Solo si Clientes = Sí" : (it.n >= jStart ? "Solo si Jefe = Sí" : "Todos");
      catXRows.push([{ v: it.n, s: 5 }, domOfItem[it.n] || "", directMap[it.n] ? "Directa (0-4)" : "Inversa (4-0)", flt, it.text]);
    });

    // Sheet 6: 06_Guia_STPS_LFPDPPP
    var guiaMxRows = [
      ["Guía Rápida NOM-035-STPS-2018 y Nueva LFPDPPP 2025 (BIVEC Open Lab)", "Detalle operativo"],
      ["1. Cero Macros VBA", "100 % compatible con Excel Windows, macOS, LibreOffice Calc y Google Sheets sin activar macros."],
      ["2. Cómo capturar en Hoja 2", "Capture 0=Siempre, 1=Casi siempre, 2=Algunas veces, 3=Casi nunca, 4=Nunca. En columnas C y D indique Sí/No para atención a clientes y jefatura; si escribe 'No', los ítems condicionales se puntúan como 0 automáticamente."],
      ["3. Reglas por tamaño de centro físico", "1-15 trabajadores: Política Guía IV + Buzón + Guía I (ATS) | 16-50: Guía I + Guía II al 100 % (prohibido muestreo) | 51+: Guía I + Guía III (100 % o muestra mínima Ecuación 1)."],
      ["4. Guía I (ATS) y Datos Sensibles", "Los resultados de la Guía I (ATS) se resguardan en expediente clínico cerrado (NOM-004-SSA3-2012). En Guías II y III nunca registre nombres, CURP ni correos."],
      ["5. Privacidad Nueva LFPDPPP 2025 (k >= 5)", "Suprima cualquier área o subgrupo con menos de 5 participantes antes de difundir resultados (Numeral 7.8). Para aplicar online 0-PII y generar el Word Maestro Numeral 7.7 automático, visite somosbivec.com/test-nom-035/."]
    ];

    var lastItemColLet = colLetter(itemColOffset + nItems - 1);
    return buildXlsx([
      {
        name: "01_Resumen_NOM035",
        freezeRow: 9,
        noHeaderStyle: true,
        merges: ["A1:G1"],
        colWidths: [40, 14, 10, 18, 18, 14, 16],
        rows: resRows,
        condFormats: [
          { sqref: "D10:D" + summaryLastRow, firstCell: "D10", rules: [{ dxfId: 0, text: "Muy alto" }, { dxfId: 0, text: "Alto" }, { dxfId: 1, text: "Medio" }, { dxfId: 2, text: "Bajo" }, { dxfId: 2, text: "Nulo" }] },
          { sqref: "C7:C7", firstCell: "C7", rules: [{ dxfId: 0, text: "ALERTA" }, { dxfId: 0, text: "BLOQUEO" }, { dxfId: 2, text: "CUMPLE" }] }
        ]
      },
      {
        name: "02_Captura_Grupal",
        freezeRow: 2,
        freezeCol: 4,
        noHeaderStyle: true,
        merges: ["A1:L1"],
        colWidths: capWidths,
        rows: capRows,
        validations: [
          { type: "list", sqref: "C3:D102", list: "Sí,No" },
          { type: "whole", min: 0, max: 4, sqref: "E3:" + lastItemColLet + "102", promptTitle: "Escala DOF (0 a 4)", prompt: "0=Siempre | 1=Casi siempre | 2=Algunas veces | 3=Casi nunca | 4=Nunca", errorTitle: "Valor inválido", error: "Ingrese un entero entre 0 y 4." }
        ],
        condFormats: [
          { sqref: nivelCol + "3:" + nivelCol + "102", firstCell: nivelCol + "3", rules: [{ dxfId: 0, text: "Muy alto" }, { dxfId: 0, text: "Alto" }, { dxfId: 1, text: "Medio" }, { dxfId: 2, text: "Bajo" }, { dxfId: 2, text: "Nulo" }] }
        ]
      },
      {
        name: "03_Control_Cobertura_PEC",
        freezeRow: 1,
        colWidths: [42, 18, 48],
        rows: pecRows
      },
      {
        name: "04_Plan_Intervencion_8_4",
        freezeRow: 1,
        colWidths: [28, 16, 44, 18, 14, 14, 14, 24],
        rows: planXRows,
        validations: [{ type: "list", sqref: "G2:G" + (spec.domains.length + 1), list: "Pendiente,En proceso,Ejecutado" }],
        condFormats: [{ sqref: "G2:G" + (spec.domains.length + 1), firstCell: "G2", rules: [{ dxfId: 0, text: "Pendiente" }, { dxfId: 1, text: "En proceso" }, { dxfId: 2, text: "Ejecutado" }] }]
      },
      {
        name: "05_Catalogo_Reactivos_DOF",
        freezeRow: 1,
        autoFilter: "A1:E" + (nItems + 1),
        colWidths: [6, 28, 15, 22, 70],
        rows: catXRows
      },
      {
        name: "06_Guia_STPS_LFPDPPP",
        freezeRow: 1,
        colWidths: [36, 74],
        rows: guiaMxRows
      }
    ], { _async: !!opts._async });
  }

  // -------------------------------------------------------------------------
  // 7. ECUADOR MDT-58 — Forensic Legal Compliance Engine v6.0
  //    D.E. 255 (2024) · AM MDT-2024-196 (Arts. 19-20 & Anexo 3 Art. 28) ·
  //    AM MDT-2025-102 & MDT-2025-186 (PEDVAL) · Sentencia CC 99-22-IN/26 ·
  //    AM MSP 00004-2026 (SISAT I-V) · LOPDP / SPDP-2025-0030-R & 2026-0055-R
  // -------------------------------------------------------------------------
  function resolveEcuadorComplianceTier(nominaN, activityRiskLevel) {
    var n = Math.max(1, Number(nominaN) || 1);
    var rawRisk = String(activityRiskLevel || "").toLowerCase().trim();
    var riskAssumed = !rawRisk || (rawRisk !== "bajo" && rawRisk !== "medio" && rawRisk !== "alto");
    var risk = riskAssumed ? "medio" : rawRisk;
    var riskLabel = (risk === "alto" ? "Alto" : (risk === "bajo" ? "Bajo" : "Medio")) + (riskAssumed ? " (confirmar CIIU)" : "");

    var sizeTier, sizeLabel, sutProgramRequired, sutPedvalRequired, participationBody, sstOfficerRole, sutCoverBadge;
    if (n <= 9) {
      sizeTier = "micro_1_9";
      sizeLabel = "1 a 9 trabajadores (Microempresa)";
      sutProgramRequired = false;
      sutPedvalRequired = false;
      participationBody = "Participación directa del personal (D.E. 255; sin Delegado ni Comité)";
      sstOfficerRole = "Monitor de Seguridad e Higiene / Responsable Preventivo (D.E. 255)";
      sutCoverBadge = {
        t: "1-9 trab. · Exento registro SUT (Programa y PEDVAL · AM MDT-2025-186) · Gestión preventiva interna y Lineamientos MDT",
        fill: "E0F2FE", color: "075985", bold: true
      };
    } else if (n <= 49) {
      sizeTier = "pequena_10_49";
      sizeLabel = "10 a 49 trabajadores (Pequeña empresa)";
      sutProgramRequired = true;
      sutPedvalRequired = true;
      participationBody = "Delegado de Seguridad y Salud en el Trabajo (Principal y Suplente · D.E. 255)";
      sstOfficerRole = risk === "bajo" ? "Monitor de SST (D.E. 255)" : "Técnico / Monitor de SST (D.E. 255)";
      sutCoverBadge = {
        t: "10-49 trab. · Registro OBLIGATORIO en SUT (Programa Psicosocial anual + Protocolo PEDVAL separado) · Delegado SST",
        fill: "FEF9C3", color: "854D0E", bold: true
      };
    } else {
      sizeTier = "mediana_gran_50_plus";
      sizeLabel = n >= 200 ? "200+ trabajadores (Gran empresa)" : "50 a 199 trabajadores (Mediana empresa)";
      sutProgramRequired = true;
      sutPedvalRequired = true;
      participationBody = "Comité de Seguridad y Salud en el Trabajo Paritario (3 empleador + 3 trabajadores, con suplentes · D.E. 255)";
      sstOfficerRole = "Técnico / Responsable de Seguridad e Higiene del Trabajo (D.E. 255)";
      sutCoverBadge = {
        t: "50+ trab. · Registro OBLIGATORIO en SUT (Programa Psicosocial anual + Protocolo PEDVAL separado) · Comité SST Paritario (3+3)",
        fill: "DBEAFE", color: "1E3A8A", bold: true
      };
    }

    var sisat;
    if (n <= 24 && risk === "bajo") {
      sisat = {
        code: "EXENTO_ART25", category: "Exento SISAT completo (Art. 25)", escalated: false,
        requiresDoctorSignature: false, requiresPsychologistMandatory: false,
        staffing: "Certificado anual de Salud en el Trabajo y evaluaciones ocupacionales por exposición de puesto.",
        badge: { t: "Exento SISAT completo (1-24 trab. · Riesgo Bajo · Art. 25) · Certificado anual Salud en el Trabajo", fill: "E0F2FE", color: "075985", bold: true }
      };
    } else if (n <= 49 && risk === "alto") {
      sisat = {
        code: "CAT_III_ESC", category: "Categoría III (escalado por Alto Riesgo)", escalated: true,
        requiresDoctorSignature: true, requiresPsychologistMandatory: false,
        staffing: "Estándares de Cat. III: Médico Ocupacional (4to nivel SST, ACESS) por visitas periódicas (>= 40 min/trab./mes).",
        badge: { t: "SISAT Categoría III [ESCALADO ALTO RIESGO] (<50 trab.) · Médico Ocupacional visitas (>=40 min/trab./mes)", fill: "FFEDD5", color: "9A3412", bold: true }
      };
    } else if (n <= 24) {
      sisat = {
        code: "CAT_I", category: "Categoría I", escalated: false,
        requiresDoctorSignature: true, requiresPsychologistMandatory: false,
        staffing: "Médico Ocupacional (4to nivel SST, ACESS) mediante visitas periódicas documentadas (>= 40 min/trab./mes).",
        badge: { t: "SISAT Categoría I (1-24 trab. · Riesgo Medio) · Médico Ocupacional por visitas (>=40 min/trab./mes)", fill: "FEF9C3", color: "854D0E", bold: true }
      };
    } else if (n <= 49) {
      sisat = {
        code: risk === "bajo" ? "CAT_II_BAJO" : "CAT_II",
        category: risk === "bajo" ? "Categoría II (Riesgo Bajo)" : "Categoría II", escalated: false,
        requiresDoctorSignature: true, requiresPsychologistMandatory: false,
        staffing: "Médico Ocupacional (4to nivel SST, ACESS) mediante visitas periódicas documentadas (>= 40 min/trab./mes).",
        badge: { t: "SISAT Categoría II (25-49 trab. · Riesgo " + (risk === "bajo" ? "Bajo" : "Medio") + ") · Médico Ocupacional visitas (>=40 min/trab./mes)", fill: "FEF9C3", color: "854D0E", bold: true }
      };
    } else if (n <= 99) {
      sisat = {
        code: "CAT_III", category: "Categoría III", escalated: false,
        requiresDoctorSignature: true, requiresPsychologistMandatory: false,
        staffing: "Médico Ocupacional (4to nivel SST, ACESS) por visitas periódicas (>= 40 min/trab./mes).",
        badge: { t: "SISAT Categoría III (50-99 trab.) · Médico Ocupacional por visitas (>=40 min/trab./mes)", fill: "FFEDD5", color: "9A3412", bold: true }
      };
    } else if (n <= 199) {
      sisat = {
        code: "CAT_IV", category: "Categoría IV", escalated: false,
        requiresDoctorSignature: true, requiresPsychologistMandatory: false,
        staffing: "Personal de salud PERMANENTE (8 h/día): Médico Ocupacional + Enfermería habilitados por ACESS.",
        badge: { t: "SISAT Categoría IV (100-199 trab.) · Médico Ocupacional y Enfermería permanentes (8 h/día)", fill: "DBEAFE", color: "1E3A8A", bold: true }
      };
    } else {
      var extras = (n >= 300 ? " + Psicólogo/a obligatorio" : "") + (n >= 1000 ? " + Especialista Medicina del Trabajo" : "");
      sisat = {
        code: "CAT_V", category: "Categoría V", escalated: false,
        requiresDoctorSignature: true, requiresPsychologistMandatory: n >= 300,
        staffing: "Personal de salud PERMANENTE (8 h/día): Médico Ocupacional + Enfermería habilitados ACESS" + extras + ".",
        badge: { t: "SISAT Categoría V (200+ trab.) · Personal médico y enfermería permanentes (8 h/día)" + extras, fill: "EDE9FE", color: "5B21B6", bold: true }
      };
    }

    return {
      nominaN: n, risk: risk, riskAssumed: riskAssumed, riskLabel: riskLabel,
      sizeTier: sizeTier, sizeLabel: sizeLabel,
      sutProgramRequired: sutProgramRequired, sutPedvalRequired: sutPedvalRequired,
      sutCoverBadge: sutCoverBadge, participationBody: participationBody,
      sstOfficerRole: sstOfficerRole, sisat: sisat
    };
  }

  function formatProfNameReg(nameVal, regVal, namePh, regPh) {
    var nm = cleanVal(nameVal, namePh);
    var rg = String(regVal || "").trim();
    if (rg) return nm + "\nReg.: " + rg;
    if (nm.indexOf("[POR CONSIGNAR") === 0) return nm;
    return nm + "\n" + regPh;
  }

  function buildEcuadorSignatureRows(tier, org) {
    var rows = [
      [
        "Psicólogo / Especialista evaluador" + (tier.sisat.requiresPsychologistMandatory ? "\n(Obligatorio SISAT Cat. V >=300)" : ""),
        formatProfNameReg(org.psychologist, org.psychologistReg, "[POR CONSIGNAR · NOMBRE Y REG. SENESCYT]", "[POR CONSIGNAR REG. SENESCYT]"),
        { signatureCell: true, sigLabel: "Firma y sello" }
      ]
    ];
    if (tier.sisat.requiresDoctorSignature) {
      rows.push([
        "Médico Ocupacional (" + tier.sisat.category + ")\nSISAT AM MSP 00004-2026 · ACESS",
        formatProfNameReg(org.doctor, org.doctorReg, "[POR CONSIGNAR · NOMBRE Y REG. MSP/ACESS]", "[POR CONSIGNAR REG. MSP/ACESS]"),
        { signatureCell: true, sigLabel: "Firma y sello" }
      ]);
    } else if (org.doctor) {
      rows.push([
        "Médico Ocupacional / Referente Salud\n(Opcional · Exento SISAT Art. 25)",
        formatProfNameReg(org.doctor, org.doctorReg, "", "[POR CONSIGNAR REG. MSP/ACESS]"),
        { signatureCell: true, sigLabel: "Firma y sello" }
      ]);
    }
    rows.push([
      tier.sstOfficerRole,
      formatProfNameReg(org.evaluator, org.evaluatorReg, "[POR CONSIGNAR · NOMBRE Y REG. SST]", "[POR CONSIGNAR REG. MDT/SENESCYT]"),
      { signatureCell: true, sigLabel: "Firma y sello" }
    ]);
    rows.push([
      "Representante Legal / Empleador",
      cleanVal(org.legalRep, "[POR CONSIGNAR · REPRESENTANTE LEGAL]"),
      { signatureCell: true, sigLabel: "Firma y sello" }
    ]);

    if (tier.sizeTier === "pequena_10_49") {
      rows.push([
        "Delegado de SST · Principal (D.E. 255)",
        cleanVal(org.delegate, "[POR CONSIGNAR · DELEGADO SST PRINCIPAL]"),
        { signatureCell: true, sigLabel: "Firma" }
      ]);
      rows.push([
        "Delegado de SST · Suplente (D.E. 255)",
        cleanVal(org.delegateAlternate, "[POR CONSIGNAR · DELEGADO SST SUPLENTE]"),
        { signatureCell: true, sigLabel: "Firma" }
      ]);
    } else if (tier.sizeTier === "mediana_gran_50_plus") {
      rows.push([
        "Presidente Comité de SST (Paritario 3+3 · D.E. 255)",
        cleanVal(org.committeePresident || org.delegate, "[POR CONSIGNAR · PRESIDENTE COMITÉ SST]"),
        { signatureCell: true, sigLabel: "Firma" }
      ]);
      rows.push([
        "Secretario Comité de SST (Paritario 3+3 · D.E. 255)",
        cleanVal(org.committeeSecretary, "[POR CONSIGNAR · SECRETARIO COMITÉ SST]"),
        { signatureCell: true, sigLabel: "Firma" }
      ]);
    }
    return rows;
  }

  var MDT58_ITEM_ACTION_CLUSTERS = [
    {
      id: "pedval_acoso_violencia",
      items: [35, 38, 41, 43, 48, 50, 53, 56],
      zeroTolerance: true,
      eje: "PEDVAL · Discriminación, Violencia y Acoso",
      level: "Primaria + Secundaria + Terciaria (Urgente)",
      action: "Activar los 4 ejes PEDVAL (AM MDT-2025-102/186): auditar canal confidencial anti-represalias en los 4 espacios (incl. comunicaciones telemáticas/ciberacoso) y para pasantes, voluntarios y prestadores; capacitación obligatoria de cero tolerancia (Sentencia CC 99-22-IN/26) y eliminación de tratos o espacios de privilegio excluyentes.",
      kpi: "100 % personal sensibilizado + canal confidencial auditado; 0 represalias",
      evid: "Comprobante PEDVAL / Lineamientos MDT, actas de difusión y protocolo de atención",
      role: function (t) { return "Comisión PEDVAL / TTHH / Psicólogo / " + (t.sizeTier === "mediana_gran_50_plus" ? "Comité SST" : (t.sizeTier === "pequena_10_49" ? "Delegado SST" : "Empleador")); },
      budgetUsd: "USD 300 - 1.800 [EDITAR]"
    },
    {
      id: "instalaciones_seguridad",
      items: [47],
      eje: "Condiciones Físicas, Equipos y Accidentes (D8)",
      level: "Primaria (Ingeniería / IPER)",
      action: "Ejecutar inspección técnica inmediata de instalaciones, maquinaria, herramientas y EPP; ejecutar mantenimiento correctivo de condiciones subestándar y actualizar controles de ingeniería/ergonomía en la Matriz IPER (D.E. 255).",
      kpi: "100 % hallazgos físicos críticos cerrados en <= 30 días",
      evid: "Informe de inspección de seguridad industrial, órdenes de mantenimiento e IPER",
      role: function (t) { return t.sstOfficerRole.split(" (")[0] + " / Jefe de Mantenimiento"; },
      budgetUsd: "USD 500 - 4.000 [EDITAR]"
    },
    {
      id: "accesibilidad_discapacidad",
      items: [40],
      eje: "Accesibilidad Universal y Medio Físico (D8)",
      level: "Primaria (Infraestructura)",
      action: "Auditoría técnica de accesibilidad física (Norma INEN: rampas, señalética, sanitarios adaptados y circulación segura) y cronograma de adecuaciones estructurales para personas con discapacidad.",
      kpi: "100 % brechas de accesibilidad priorizadas con plan ejecutado",
      evid: "Checklist de accesibilidad INEN, registro fotográfico y actas de adecuación",
      role: function (t) { return "Infraestructura / Mantenimiento / " + t.sstOfficerRole.split(" (")[0]; },
      budgetUsd: "USD 500 - 3.500 [EDITAR]"
    },
    {
      id: "salud_sisat",
      items: [44, 58, 34],
      eje: "Salud Física, Mental y Atención en Crisis (SISAT)",
      level: "Secundaria + Terciaria (SISAT MSP 00004-2026)",
      action: "Priorizar tamizaje médico ocupacional de estrés crónico, fatiga y salud mental en el Plan Anual SISAT; difundir ruta confidencial de atención médica/psicológica/trabajo social (y Línea 171 op. 6) bajo sigilo clínico estricto (historias clínicas jamás pasan a Talento Humano).",
      kpi: "100 % cobertura en vigilancia periódica SISAT y ruta de apoyo difundida",
      evid: "Plan anual SISAT, reporte epidemiológico agregado (0-PII) y certificados de aptitud",
      role: function (t) { return (t.sisat.requiresDoctorSignature ? "Médico Ocupacional SISAT (ACESS)" : "Psicólogo / Referente Salud") + " / Psicólogo"; },
      budgetUsd: "USD 400 - 2.000 [EDITAR]"
    },
    {
      id: "adiccion_desconexion",
      items: [36, 45, 51, 55, 57],
      eje: "Adicción al Trabajo y Desconexión Digital (D8)",
      level: "Primaria + Secundaria",
      action: "Expedir y socializar Política de Desconexión Digital (límites a correos y mensajería fuera de jornada), auditar metas y sobretiempos con jefaturas y ejecutar talleres de recuperación psicológica fuera del horario laboral.",
      kpi: "100 % nómina notificada de desconexión digital + >= 85 % asistencia talleres",
      evid: "Política firmada de desconexión digital, acuses de difusión y listas de asistencia",
      role: function () { return "Gerencia General / Talento Humano / Psicólogo"; },
      budgetUsd: "USD 150 - 900 [EDITAR]"
    },
    {
      id: "doble_presencia",
      items: [46, 49],
      eje: "Doble Presencia y Conciliación Vida-Trabajo (D8)",
      level: "Primaria + Secundaria",
      action: "Implementar protocolo de conciliación laboral-familiar (horarios escalonados/flexibles donde aplique, permisos normados para gestiones familiares/médicas y orientación confidencial de Trabajo Social).",
      kpi: "Protocolo vigente + >= 80 % valoración favorable en pulso semestral",
      evid: "Lineamiento de flexibilidad/permisos aprobado y registros de gestión TTHH",
      role: function () { return "Talento Humano / Jefaturas de Área / Trabajo Social"; },
      budgetUsd: "USD 0 - 600 [EDITAR]"
    },
    {
      id: "discapacidad_sustitutos",
      items: [21, 32],
      eje: "Inclusión, Discapacidad y Sustitutos (D5 / D7)",
      level: "Primaria + Terciaria (Ajustes Razonables)",
      action: "Revisar asignaciones de tareas y documentar matriz individualizada de ajustes razonables para personas con discapacidad, enfermedad o calidad de sustitutos (Art. 42 num. 33 CT / LOD), más capacitación a jefaturas.",
      kpi: "100 % casos con evaluación médica/ergonómica y ajustes razonables vigentes",
      evid: "Actas confidenciales de ajuste razonable (custodia médica) y listas de capacitación",
      role: function (t) { return "Talento Humano / Trabajo Social / " + (t.sisat.requiresDoctorSignature ? "Médico SISAT" : "Monitor SST"); },
      budgetUsd: "USD 300 - 1.500 [EDITAR]"
    },
    {
      id: "carga_ritmo",
      items: [1, 2, 3, 4],
      eje: "Carga Cuantitativa, Ritmo y Plazos (D1)",
      level: "Primaria (Organizacional / IPER)",
      action: "Ejecutar estudio de cargas y cuellos de botella por puesto, redistribuir demandas urgentes, fijar plazos/SLA factibles dentro de la jornada ordinaria y controlar horas suplementarias/extraordinarias.",
      kpi: "Reducción >= 15 % de sobrecarga/horas extra en áreas críticas; IPER actualizada",
      evid: "Estudio de cargas, matriz de funciones ajustada y reporte mensual de horas extra",
      role: function (t) { return "Jefatura de Operaciones / TTHH / " + t.sstOfficerRole.split(" (")[0]; },
      budgetUsd: "USD 0 - 800 [EDITAR]"
    },
    {
      id: "recuperacion_pausas",
      items: [25, 26, 27, 28, 29],
      eje: "Recuperación, Pausas Activas y Jornadas (D6)",
      level: "Primaria + Secundaria",
      action: "Instaurar pausas activas y cognitivas programadas (10 min por media jornada), auditar esquemas de turnos y rotación saludable conforme al Código del Trabajo y capacitar en higiene del sueño.",
      kpi: ">= 90 % cumplimiento de pausas activas y 100 % turnos auditados",
      evid: "Cronograma de pausas activas, control de turnos y registros de asistencia",
      role: function (t) { return t.sstOfficerRole.split(" (")[0] + " / TTHH / " + (t.sisat.requiresDoctorSignature ? "Médico SISAT" : "Empleador"); },
      budgetUsd: "USD 200 - 1.000 [EDITAR]"
    }
  ];

  function mapFailingItemsToActions(res, isGroup, tier, isGlobalSuppressed) {
    if (isGlobalSuppressed) return []; // Hard gate LOPDP n < 5: zero side-channel item leak!
    var byNum = {};
    if (isGroup) {
      (res.itemStats || []).forEach(function (it) { byNum[it.n] = it; });
    } else {
      (res.responses || []).forEach(function (v, idx) { byNum[idx + 1] = { n: idx + 1, meanScore: v, unfavPct: v <= 2 ? 100 : 0 }; });
    }
    var matched = [];
    MDT58_ITEM_ACTION_CLUSTERS.forEach(function (cl) {
      var hits = cl.items.map(function (no) { return byNum[no]; }).filter(function (it) {
        if (!it) return false;
        return cl.zeroTolerance ? (it.unfavPct > 0) : (it.unfavPct >= 20 || it.meanScore < 2.50);
      });
      if (!hits.length) return;
      var maxUnfav = Math.max.apply(null, hits.map(function (h) { return h.unfavPct; }));
      var minMean = Math.min.apply(null, hits.map(function (h) { return h.meanScore; }));
      matched.push({ cluster: cl, hitNums: hits.map(function (h) { return "#" + h.n; }), maxUnfav: maxUnfav, minMean: minMean });
    });
    return matched.sort(function (a, b) {
      if (a.cluster.zeroTolerance !== b.cluster.zeroTolerance) return a.cluster.zeroTolerance ? -1 : 1;
      return b.maxUnfav - a.maxUnfav || a.minMean - b.minMean;
    });
  }

  function buildMdt58TecnicoDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var evalN = isGroup ? res.n : 1;
    var nominaN = Math.max(evalN, Number(org.totalWorkers) || evalN);
    var isGlobalSuppressed = isGroup && evalN < 5;
    var tier = resolveEcuadorComplianceTier(nominaN, org.activityRisk);
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    var extCharts = opts.charts || {};
    var specs = buildMdt58ChartSpecs(res, opts);

    var covPct = Math.min(100, (evalN / Math.max(1, nominaN)) * 100);
    var gScore = isGroup ? res.global.avg : res.total;
    var gBand = isGroup ? res.global.band : res.band;

    var subdims = res.subdimensionsD8 || [];
    var pedCritCount = subdims.filter(function (s) { return s.pedvalLevel === "critical" || (s.pedvalLevel == null && s.protocolAlert); }).length;
    var pedPrevCount = subdims.filter(function (s) { return s.pedvalLevel === "preventive"; }).length;

    var pedCoverCell = pedCritCount > 0
      ? { t: pedCritCount + " de 3 subdim. críticas · ACTIVAR PROTOCOLO PEDVAL", fill: "FEE2E2", color: "991B1B", bold: true }
      : (pedPrevCount > 0
          ? { t: pedPrevCount + " de 3 subdim. en alerta preventiva (0 % desfav.) · Revisión", fill: "FEF9C3", color: "854D0E", bold: true }
          : { t: "0 de 3 alertas críticas · Seguimiento preventivo", fill: "DCFCE7", color: "166534", bold: true });

    var pedKpiVal = pedCritCount > 0 ? (pedCritCount + " / 3 Crít.") : (pedPrevCount > 0 ? (pedPrevCount + " / 3 Prev.") : "0 / 3");
    var pedKpiSub = pedCritCount > 0 ? "Activar MDT-2025-102" : (pedPrevCount > 0 ? "3 subdim. acoso · 0% desfav." : "3 subdim. acoso · Sin alerta");
    var pedKpiCol = pedCritCount > 0 ? "DC2626" : (pedPrevCount > 0 ? "B45309" : TEAL_HEX);

    var coverLogo = registerCoverLogo(media, org.logo);
    var kpiSisatSub = tier.sisat.code === "EXENTO_ART25"
      ? "Exento SISAT (Art. 25)"
      : (tier.sisat.escalated ? "SISAT Cat. III (Alto riesgo)" : tier.sisat.category.split(" (")[0]);
    var scopeNotice = "";
    var scopeColor = "854D0E", scopeShade = "FEF9C3";
    if (opts.isDemo) {
      scopeNotice = "EJEMPLO ILUSTRATIVO CON EMPRESA SIMULADA DE " + evalN + " TRABAJADORES · NO SUBIR AL SUT COMO DIAGNÓSTICO REAL";
      scopeColor = "991B1B"; scopeShade = "FEE2E2";
    } else if (isGlobalSuppressed) {
      scopeNotice = "PROTECCIÓN LOPDP ACTIVA (n = " + evalN + " < 5) · MUESTRA INSUFICIENTE PARA ANONIMATO k >= 5 (SIMULACIÓN / PILOTO) — PROHIBIDO SU USO EN AUDITORÍA SUT/LOPDP: Se suprimieron Anexo 1 (58 ítems), Top reactivos, áreas, sociodemográficos y porcentajes individuales para impedir reidentificación (Res. SPDP-SPD-2025-0030-R y SPDP-SPD-2026-0055-R).";
      scopeColor = "991B1B"; scopeShade = "FEE2E2";
    } else if (!isGroup) {
      scopeNotice = "EVALUACIÓN INDIVIDUAL CONFIDENCIAL (LOPDP / SISAT AM MSP 00004-2026) · PARA REGISTRO SUT SE REQUIERE DIAGNÓSTICO COLECTIVO ANÓNIMO (n >= 5)";
    }

    // PAGE 1: Executive 3-Third Cover Page (Logo box + Institutional Ficha + 4 KPI Cards)
    parts.push(coverPageXml({
      kicker: "REPÚBLICA DEL ECUADOR · SISTEMA ÚNICO DE TRABAJO (SUT · ANEXO 3)",
      docCode: "SUT-MDT58-MAESTRO-" + new Date().getFullYear(),
      classification: isGlobalSuppressed ? "Piloto n < 5 · Reserva LOPDP" : "Confidencial · Auditoría MDT / SISAT",
      validity: tier.sutProgramRequired ? "12 meses (Renovación anual SUT)" : "Gestión preventiva interna (D.E. 255)",
      title: "Informe Técnico de Riesgo Psicosocial y Programa Anual SUT",
      subtitle: "Documento Maestro Unificado: Diagnóstico Oficial MDT-58 (8 Dimensiones + Bloque PEDVAL), Insumo Matriz IPER (D.E. 255) y Programa de Prevención en 3 Niveles (AM MDT-2024-196)",
      logoRelId: coverLogo ? coverLogo.relId : null,
      logoCx: coverLogo ? coverLogo.cx : 0,
      logoCy: coverLogo ? coverLogo.cy : 0,
      rows: [
        ["Razón social / Institución", cleanVal(org.name, "[POR CONSIGNAR · RAZÓN SOCIAL]")],
        ["RUC / Ciudad y actividad (CIIU)", cleanVal(org.ruc, "[POR CONSIGNAR RUC]") + " · " + cleanVal(org.city, "[POR CONSIGNAR CIUDAD]") + (org.ciiu ? (" · " + org.ciiu) : "")],
        ["Nómina IESS / Evaluados / Cobertura", nominaN + " trab. / " + evalN + " evaluados (" + fmtNum(covPct, 1) + " %)"],
        ["Régimen SST / SUT (D.E. 255 · MDT-2025-186)", tier.sutCoverBadge],
        ["Categoría SISAT (AM MSP 00004-2026) · Riesgo " + tier.riskLabel, tier.sisat.badge],
        ["Resultado Global MDT-58 (58-232)", Object.assign({ t: fmtNum(gScore, isGroup ? 2 : 0) + " pts · " + gBand.label.toUpperCase() }, levelCellStyle(gBand.label))],
        ["Semáforo PEDVAL (3 subdim. acoso · D8)", pedCoverCell],
        ["Especialista / Psicólogo evaluador", formatProfNameReg(org.psychologist, org.psychologistReg, "[POR CONSIGNAR · NOMBRE Y REG. SENESCYT]", "[POR CONSIGNAR REG. SENESCYT]").replace(/\n/g, " · ")],
        ["Fecha de emisión y vigencia", dateStr + " · " + (tier.sutProgramRequired ? "Vigencia anual SUT: 12 meses" : "Revisión anual preventiva")]
      ],
      kpiCards: [
        { label: "Cobertura Nómina", value: fmtNum(covPct, 1) + " %", sub: evalN + " de " + nominaN + " trab.", accent: BRAND_HEX },
        { label: "Puntaje MDT-58", value: fmtNum(gScore, isGroup ? 1 : 0) + " / 232", sub: "Mayor puntaje = menor riesgo", accent: TEAL_HEX },
        { label: "Clasificación MDT", value: gBand.label.toUpperCase(), sub: kpiSisatSub, accent: gBand.color || BRAND_HEX, valColor: gBand.color || BRAND_HEX },
        { label: "Semáforo PEDVAL", value: pedKpiVal, sub: pedKpiSub, accent: pedKpiCol, valColor: pedKpiCol }
      ],
      scopeNotice: scopeNotice,
      scopeColor: scopeColor,
      scopeShade: scopeShade
    }));

    // PAGE 2: Clean Single-Block TOC + Section 1 (flows naturally, zero empty whitespace!)
    parts.push(tocPageXml([
      ["1. Introducción, Antecedentes y Objetivos", "Propósito institucional, régimen por nómina y objetivos técnicos."],
      ["2. Marco Legal y Normativo Vigente (Ecuador)", "D.E. 255, MDT-2024-196, MDT-2025-102/186, CC 99-22-IN/26, SISAT y LOPDP/SPDP."],
      ["3. Metodología, Baremo MDT-58, Fiabilidad y Matriz Cualitativa 3B", "Arquitectura 0-PII en origen, baremo protector, alfa de Cronbach, sociodemográficos y Art. 28.1."],
      ["4. Resultado Global MDT-58", "Puntaje global (58-232) y distribución porcentual en 3 niveles."],
      ["5. Las 8 Dimensiones Oficiales (Insumo Matriz IPER)", "Gráficos 310 DPI priorizados y tabla semáforo para Matriz IPER (D.E. 255)."],
      ["6. Bloque PEDVAL (Dimensión 8) y Reactivos Críticos", "Semáforo 3 niveles, 4 ejes/4 espacios PEDVAL y Top reactivos con tensión real."],
      ["7. Áreas IPER (LOPDP k >= 5) y Evaluación Específica Art. 28.3", "Mapa de calor por unidad con supresión anti-sustracción y protocolo cualitativo condicional."],
      ["8. Conclusiones, Programa 3 Niveles, 4 Indicadores y Gantt 12 Meses", "Plan inteligente vinculado a ítems críticos, presupuesto USD editable y cronograma SUT."],
      ["9. Firmas Reglamentarias y Anexos Auditables", "Firmas ajustadas a nómina, Anexo 1 (58 reactivos), Anexo 2 (Acta) y Anexo 3 (/v/)."]
    ]));

    parts.push(h2Xml("1. Introducción, Antecedentes y Objetivos", false));
    parts.push(pXml("Introducción y alcance por tamaño de organización: El presente Documento Maestro integra el Informe Técnico de Evaluación de Factores de Riesgo Psicosocial y el Programa Anual de Prevención para " + cleanVal(org.name, "[POR CONSIGNAR · RAZÓN SOCIAL]") + " (" + cleanVal(org.city, "[POR CONSIGNAR CIUDAD]") + ", nómina declarada: " + nominaN + " trabajadores, " + tier.sizeLabel + "), mediante el Cuestionario Oficial MDT-58 del Ministerio del Trabajo. " + (tier.sutProgramRequired ? "Al contar con 10 o más trabajadores, este documento sustenta el registro anual obligatorio en el Sistema Único de Trabajo (SUT · Arts. 19 y 20 y Anexo 3 del AM MDT-2024-196), la actualización de la Matriz IPER (D.E. 255) y la articulación con " + tier.sisat.category + " del Reglamento SISAT (AM MSP 00004-2026)." : "Al tratarse de una microempresa de 1 a 9 trabajadores, conforme a la reforma AM MDT-2025-186 se encuentra exenta del registro formal del Protocolo PEDVAL en el SUT, manteniendo la obligación vigente de gestión preventiva interna, Matriz IPER (D.E. 255) y cumplimiento de los Lineamientos del MDT.")));
    parts.push(pXml("Objetivo general: Identificar, evaluar y gestionar los factores de riesgo psicosocial en las ocho dimensiones oficiales del trabajo mediante acciones preventivas primarias, secundarias y terciarias verificables, protegiendo la salud mental, seguridad y bienestar de todo el personal.", { before: 30, after: 30 }));
    parts.push(pXml("Objetivos específicos: (1) Aplicar el Cuestionario Oficial MDT-58 bajo recolección anónima en origen (0-PII) y garantía de k-anonimato (k >= 5); (2) Integrar la matriz cualitativa base (Art. 28.1) y el diagnóstico cuantitativo por 8 dimensiones, 8 subdimensiones D8 (PEDVAL) y áreas IPER; y (3) Ejecutar el Programa Anual con indicadores de Ejecución, Cobertura, Eficacia/Impacto e Indicadores Cualitativos (Art. 28.7 Anexo 3).", { before: 20, after: 60 }));

    parts.push(h2Xml("2. Marco Legal y Normativo Vigente (Ecuador)", false));
    parts.push(tblXml(
      ["Cuerpo normativo vigente", "Disposición aplicable al diagnóstico y programa psicosocial"],
      [
        ["Constitución del Ecuador (Art. 326 num. 5) y Código del Trabajo (Art. 410)", "Derecho a desarrollar labores en un ambiente adecuado y propicio que garantice salud, integridad y bienestar."],
        ["Decisión 584 de la CAN y Decreto Ejecutivo 255 (2024)", "Reglamento de SST: integración obligatoria del riesgo psicosocial en la Matriz IPER; participación directa (1-9 trab.), Delegado SST principal y suplente (10-49 trab.) y Comité SST paritario 3+3 (50+ trab.)."],
        ["Acuerdo Ministerial MDT-2024-196 (Arts. 19-20 y Anexo 3 Art. 28)", "Registro anual obligatorio del Programa de Prevención Psicosocial en SUT (>= 10 trab., vigencia 12 meses), matriz cualitativa base (28.1), evaluación específica en riesgo alto (28.3) e indicadores cuantitativos y cualitativos (28.7)."],
        ["Acuerdos MDT-2025-102 y MDT-2025-186 (Derogan MDT-2017-0082)", "Protocolo PEDVAL en 4 ejes y 4 espacios (incl. telemáticos, pasantes, voluntarios y prestadores). Registro separado en SUT obligatorio desde 10 trab.; microempresas 1-9 exentas de registro SUT pero sujetas a Lineamientos MDT."],
        ["Sentencia Corte Constitucional 99-22-IN/26 (feb 2026)", "Elimina la exigencia de reiteración en casos graves: un solo acto grave configura acoso laboral y activa protección inmediata."],
        ["AM MSP 00004-2026 (Reglamento SISAT, jun 2026)", "Categorías I a V según nómina y riesgo (Art. 25 exención 1-24 bajo riesgo; escalamiento <50 alto riesgo a Cat. III; psicólogo obligatorio >= 300). Expedientes de salud mental bajo sigilo clínico exclusivo del médico/psicólogo; Talento Humano solo recibe Certificado de Aptitud o reportes agregados."],
        ["LOPDP + Res. SPDP-SPD-2025-0030-R y SPDP-SPD-2026-0055-R", "Prohibido entregar reportes individuales del MDT-58 a Talento Humano. BIVEC opera por recolección anónima en origen (0-PII) con k >= 5; los registros nominativos de salud que se anonimicen posteriormente exigen autorización previa SPDP + informe favorable MSP (Arts. 32-36)."]
      ],
      [3552, 6200],
      15,
      { keepTogether: true }
    ));

    // SECTION 3: Metodología, Baremo, Fiabilidad, Sociodemográficos & Matriz Cualitativa 3B
    parts.push(h2Xml("3. Metodología, Baremo MDT-58, Fiabilidad y Matriz Cualitativa (Art. 28.1)", false));
    parts.push(pXml("Diseño cuantitativo: Estudio transversal descriptivo mediante el Cuestionario Oficial MDT-58 (58 reactivos en escala Likert protectora: 4 = Completamente de acuerdo, 3 = Parcialmente de acuerdo, 2 = Poco de acuerdo, 1 = En desacuerdo; a menor puntaje corresponde mayor riesgo psicosocial). Incluye auditoría automática de patrones uniformes (LongString / IRV) y supresión primaria y secundaria anti-sustracción.", { before: 30, after: 45 }));
    parts.push(pXml("Arquitectura de recolección anónima en origen (0-PII desde la captura) vs. anonimización posterior: El cuestionario MDT-58 se captura sin identificadores directos (cero nombres, cédulas, correos, usuarios ni claves reversibles), de modo que el levantamiento cuantitativo no trata datos personales identificables ni ejecuta un proceso de anonimización posterior sobre historias clínicas o registros nominativos de salud, supuesto que bajo el Art. 31 de la LOPDP y los Arts. 32 a 36 de la Res. SPDP-SPD-2026-0055-R (en concordancia con la Res. SPDP-SPD-2025-0030-R) exige protocolo técnico aprobado, informe previo favorable de la Autoridad Sanitaria Nacional (MSP) y autorización previa de la SPDP. Para impedir reidentificación indirecta por cuasi-identificadores, se aplica supresión primaria (k < 5), supresión secundaria anti-sustracción y bloqueo global automático cuando n < 5. Cualquier entrevista nominativa o atención médica SISAT posterior sí constituye dato personal de salud sometido a sigilo clínico (jamás transferible a Talento Humano).", { size: 16, color: "334155", shade: "F8FAFC", before: 20, after: 55 }));

    // Explicit Reliability & Quality Control Note (NEVER disappears silently when n < 10!)
    var relNote = (isGroup && res.reliability)
      ? ("Fiabilidad interna de la muestra (alfa de Cronbach, 58 ítems): alpha = " + fmtNum(res.reliability.cronbachAlpha, 3) + (res.reliability.cronbachAlpha >= 0.8 ? " (consistencia interna alta)." : (res.reliability.cronbachAlpha >= 0.7 ? " (consistencia interna aceptable)." : " (revisar heterogeneidad de subgrupos).")))
      : ("Fiabilidad interna (alfa de Cronbach): No aplicable con n = " + evalN + " (requiere n >= 10 protocolos válidos para estimar consistencia interna de forma estable).");
    var qcTxt = isGroup
      ? ("Control de calidad de campo: " + (res.n - (res.flaggedCount || 0)) + " protocolo(s) consistente(s); " + (res.flaggedCount || 0) + " marcado(s) para revisión técnica (LongString / IRV). " + relNote)
      : ("Control de calidad de respuesta: LongString = " + (res.validity ? res.validity.longString : "-") + ", IRV = " + (res.validity ? fmtNum(res.validity.irv, 2) : "-") + ". " + relNote);
    parts.push(pXml(qcTxt, { size: 16, color: "1E293B", shade: "F8FAFC", before: 18, after: 55 }));

    var MDT = root.BivecMDT58;
    if (MDT && MDT.DIMENSIONS) {
      parts.push(pXml("3A. Baremo oficial de referencia MDT-58 (escala protectora: menor puntaje = mayor riesgo)", { bold: true, size: 17, keepNext: true, before: 40, after: 28 }));
      parts.push(tblXml(
        ["Escala / Dimensión Oficial MDT-58", "Rango", "Riesgo Alto", "Riesgo Medio", "Riesgo Bajo"],
        [["Puntaje Global (58 ítems)", "58-232", { t: "58 a 116", fill: "FEE2E2", color: "991B1B", align: "center", bold: true }, { t: "117 a 174", fill: "FEF9C3", color: "854D0E", align: "center", bold: true }, { t: "175 a 232", fill: "DCFCE7", color: "166534", align: "center", bold: true }]].concat(
          MDT.DIMENSIONS.map(function (d) {
            return [d.code + ". " + d.name, d.items.length + "-" + d.max, { t: d.items.length + " a " + d.altoMax, align: "center" }, { t: (d.altoMax + 1) + " a " + d.medioMax, align: "center" }, { t: (d.medioMax + 1) + " a " + d.max, align: "center" }];
          })
        ),
        [4552, 1100, 1366, 1367, 1367],
        15,
        { keepTogether: true }
      ));
    }

    // Explicit Sociodemographic section (NEVER vanishes silently!)
    if (isGlobalSuppressed) {
      parts.push(pXml("Perfil sociodemográfico (Reserva estadística LOPDP · n = " + evalN + " < 5): Al ubicarse la muestra total por debajo del umbral de k-anonimato (k = 5), se suprimen el perfil sociodemográfico, las distribuciones porcentuales por nivel y los desgloses por área/reactivo. Los promedios institucionales se emiten exclusivamente para orientación preventiva interna.", { size: 16, color: "854D0E", shade: "FEF9C3", before: 55, after: 55 }));
    } else if (isGroup && res.sociodemSummary) {
      appendSociodemBlock(parts, res.sociodemSummary, "Promedio MDT-58");
    } else {
      parts.push(pXml("Perfil sociodemográfico y ocupacional: No se consignaron variables sociodemográficas opcionales (sexo, rango de edad, antigüedad, jornada o cargo) o la totalidad de estratos quedó protegida por umbral de confidencialidad k >= 5.", { size: 16, italic: true, color: "475569", before: 45, after: 55 }));
    }

    // Section 3B: Mandatory Qualitative Matrix (Art. 28.1 Anexo 3 AM MDT-2024-196)
    var sortedDims = (res.dimensions || []).slice().sort(function (a, b) {
      return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
    });
    var critMdt = sortedDims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    parts.push(pXml("3B. Matriz Cualitativa Base de Identificación de Aspectos Psicosociales (Art. 28.1 Anexo 3 AM MDT-2024-196 · Editable)", { bold: true, size: 17, keepNext: true, before: 65, after: 28 }));
    parts.push(tblXml(
      ["Factores Intralaborales", "Factores Extralaborales", "Factores de Riesgo (Distrés)", "Riesgos Psicosociales Resultantes"],
      [
        [
          "Carga, ritmo y plazos; claridad de roles; liderazgo; margen de acción/autonomía; organización de jornadas y pausas; capacitación; comunicación interna; soporte técnico/social; condiciones físicas y accesibilidad (Dimensiones MDT-58 D1 a D8).",
          "Interacción trabajo-familia (doble presencia); responsabilidades de cuidado doméstico; tiempos de traslado; redes de apoyo familiar; acceso efectivo a descanso y desconexión fuera de jornada (D6 y D8 ítems 46, 49, 51, 57).",
          "Sobrecarga sostenida; ambigüedad o conflicto de órdenes; liderazgo ausente o autoritario; falta de pausas o desconexión digital; inestabilidad; condiciones físicas subestándar o falta de ajustes razonables; conductas hostiles o discriminatorias.",
          "Estrés laboral crónico; síndrome de desgaste profesional (burnout); fatiga mental y trastornos del sueño; violencia y acoso laboral, discriminatorio o sexual (incl. acto único grave, CC 99-22-IN/26); adicción al trabajo; deterioro de salud física/mental (SISAT)."
        ],
        [
          { t: "Enlace diagnóstico MDT-58 (" + cleanVal(org.ciiu, "Giro: [POR CONSIGNAR]") + ")", bold: true, fill: "F8FAFC" },
          { t: "Nómina: " + nominaN + " · Evaluados: " + evalN + " (" + fmtNum(covPct, 1) + " %)", fill: "F8FAFC" },
          { t: "Dimensiones en Medio/Alto: " + (critMdt.length ? critMdt.map(function (d) { return d.code + " (" + d.band.label + ")"; }).join(", ") : "Ninguna (perfil en Riesgo Bajo)"), fill: "F8FAFC" },
          { t: "PEDVAL: " + pedCritCount + " crítica(s) · " + pedPrevCount + " preventiva(s)", fill: "F8FAFC" }
        ]
      ],
      [2300, 2252, 2600, 2600],
      14,
      { keepTogether: true }
    ));

    // SECTION 4: Resultado Global
    parts.push(h2Xml("4. Resultado Global (Cuestionario Oficial MDT-58)", false));
    var globalSummaryTxt = "Puntaje global institucional: " + fmtNum(gScore, isGroup ? 2 : 0) + " / 232 puntos · Clasificación MDT: " + gBand.label.toUpperCase()
      + ((isGroup && !isGlobalSuppressed)
        ? (" (Riesgo Alto: " + fmtNum(res.global.pctAlto, 1) + " % | Riesgo Medio: " + fmtNum(res.global.pctMedio, 1) + " % | Riesgo Bajo: " + fmtNum(res.global.pctBajo, 1) + " %)")
        : (isGlobalSuppressed ? " (distribución porcentual individual suprimida por LOPDP n < 5)" : ""));
    parts.push(pXml(globalSummaryTxt, { bold: true, size: 19, color: BRAND_HEX, shade: "F8FAFC", before: 30, after: 60 }));

    if (isGroup && !isGlobalSuppressed && specs.dist) {
      var mDistPng = extCharts.dist || renderStackedBarPng(specs.dist.title, specs.dist.segments);
      if (mDistPng) {
        media.push({ relId: "rId11", relTarget: "media/chart_mdt58_dist.png", bytes: mDistPng.bytes });
        parts.push(imgXml("rId11", CHART_CX_EMU, Math.round(CHART_CX_EMU * (mDistPng.h / mDistPng.w)), "Distribución 3 niveles MDT-58", 2, true));
        parts.push(captionXml("Figura 1. Distribución porcentual del personal por nivel de riesgo global MDT-58 (n = " + evalN + ")."));
      }
    }

    // SECTION 5: 8 Dimensiones (Insumo IPER)
    parts.push(h2Xml("5. Resultados por las 8 Dimensiones Oficiales MDT (Insumo Matriz IPER · D.E. 255)", false));
    var chartPng = extCharts.bars || (specs.bars ? renderHorizBarsPng(specs.bars.title, specs.bars.items) : null);
    if (chartPng) {
      media.push({ relId: "rId10", relTarget: "media/chart_mdt58.png", bytes: chartPng.bytes });
      parts.push(imgXml("rId10", CHART_CX_EMU, Math.round(CHART_CX_EMU * (chartPng.h / chartPng.w)), "Gráfico 8 dimensiones MDT-58", 1, true));
      parts.push(captionXml("Figura 2. Perfil de las 8 dimensiones oficiales MDT-58 ordenadas de mayor a menor prioridad IPER."));
    }

    if (isGroup && evalN >= 10 && specs.stacked) {
      var mStkPng = extCharts.stacked || render100PctStackedPng(specs.stacked.title, specs.stacked.rows, specs.stacked.legend);
      if (mStkPng) {
        media.push({ relId: "rId12", relTarget: "media/chart_mdt58_stacked.png", bytes: mStkPng.bytes });
        parts.push(imgXml("rId12", CHART_CX_EMU, Math.round(CHART_CX_EMU * (mStkPng.h / mStkPng.w)), "Distribución 100% por dimensión MDT-58", 3, true));
        parts.push(captionXml("Figura 3. Composición porcentual al 100 % por dimensión (Riesgo Alto, Medio y Bajo · n = " + evalN + ")."));
      }
    }

    var showPctCols = isGroup && !isGlobalSuppressed;
    parts.push(tblXml(
      showPctCols ? ["Dimensión MDT", "Promedio", "Máx.", "Nivel", "% Alto", "% Medio"] : ["Dimensión MDT", isGroup ? "Promedio" : "Puntaje", "Máx.", "Nivel"],
      res.dimensions.map(function (d) {
        var stM = Object.assign({ t: d.band.label, align: "center" }, levelCellStyle(d.band.label));
        return showPctCols
          ? [d.code + ". " + d.name, { t: fmtNum(d.avg, 2), align: "right" }, { t: String(d.max), align: "right" }, stM, { t: fmtNum(d.pctAlto, 1) + " %", align: "right" }, { t: fmtNum(d.pctMedio, 1) + " %", align: "right" }]
          : [d.code + ". " + d.name, { t: isGroup ? fmtNum(d.avg, 2) : String(d.score), align: "right" }, { t: String(d.max), align: "right" }, stM];
      }),
      showPctCols ? [3752, 1080, 820, 1820, 1140, 1140] : [5152, 1350, 1100, 2150],
      16,
      { keepTogether: true }
    ));

    // SECTION 6: Bloque PEDVAL (3 Levels, Zero False Positives!) + 4 Ejes / 4 Espacios + Dynamic Top-K
    parts.push(h2Xml("6. Bloque PEDVAL · Subdimensiones de Dimensión 8 y Reactivos Críticos", false));
    var pedLevelsMap = (MDT && MDT.PEDVAL_LEVELS) || {
      critical: { label: "ACTIVAR PROTOCOLO PEDVAL", hexFill: "FEE2E2", hexColor: "991B1B" },
      preventive: { label: "Alerta preventiva (revisión)", hexFill: "FEF9C3", hexColor: "854D0E" },
      monitoring: { label: "Seguimiento preventivo", hexFill: "DCFCE7", hexColor: "166534" },
      none: { label: "Gestión IPER / SISAT", hexFill: "F8FAFC", hexColor: "475569" }
    };
    parts.push(tblXml(
      isGroup ? ["Subdimensión (D8)", "Promedio", "Nivel", "Estado PEDVAL (MDT-2025-102/186)"] : ["Subdimensión (D8)", "Puntaje", "Nivel", "Estado PEDVAL"],
      subdims.map(function (sd) {
        var stS = Object.assign({ t: sd.band.label, align: "center" }, levelCellStyle(sd.band.label));
        var pLvlKey = sd.pedvalLevel || (sd.protocolAlert ? "critical" : "none");
        var pm = pedLevelsMap[pLvlKey] || pedLevelsMap.none;
        var pedLbl = pm.label;
        if (pLvlKey === "critical" && sd.band && sd.band.key === "bajo") {
          pedLbl = pm.label + "\n(casos <= 2 · CC 99-22-IN/26)";
        }
        var pedCell = { t: pedLbl, fill: pm.hexFill, color: pm.hexColor, bold: pLvlKey === "critical" || pLvlKey === "preventive", align: "center" };
        return [
          sd.name,
          { t: isGroup ? fmtNum(sd.avg, 2) : String(sd.score), align: "right" },
          stS,
          pedCell
        ];
      }),
      [3552, 1150, 1950, 3100],
      15,
      { keepTogether: true }
    ));
    parts.push(pXml("Criterio técnico del semáforo PEDVAL: «ACTIVAR PROTOCOLO PEDVAL» (rojo) se dispara únicamente ante Riesgo Alto o presencia de cualquier respuesta desfavorable (1 = En desacuerdo o 2 = Poco de acuerdo, acorde a la Sentencia CC 99-22-IN/26). «Alerta preventiva» (ámbar) señala puntaje en Riesgo Medio con 0 % de respuestas desfavorables (ej. respuestas en «3 = Parcialmente de acuerdo»), recomendando revisión cualitativa sin falsa alarma.", { size: 15, italic: true, color: "475569", before: 30, after: 45 }));

    parts.push(tblXml(
      ["Marco obligatorio PEDVAL (MDT-2025-102/186 · CC 99-22-IN/26)", "Alcance exigible"],
      [
        ["4 Ejes obligatorios", "1) Prevención (política cero tolerancia y sensibilización anual); 2) Identificación (detección temprana de discriminación, violencia y acoso laboral/sexual, incluso por un solo acto grave según Sentencia CC 99-22-IN/26); 3) Atención (canal confidencial anti-represalias, investigación imparcial, medidas cautelares y apoyo SISAT); 4) Seguimiento y evaluación contra revictimización."],
        ["4 Espacios de cobertura (Art. 3)", "1) Instalaciones físicas y áreas comunes; 2) Fuera de instalaciones en actividades laborales o eventos; 3) Desplazamientos y viajes de trabajo; 4) Comunicaciones digitales o telemáticas (correo, mensajería, videollamadas y redes sociales / ciberacoso)."],
        ["Sujetos protegidos", "Trabajadores en relación de dependencia y, expresamente, pasantes, practicantes preprofesionales, voluntarios, prestadores de servicios civiles/profesionales y postulantes."],
        ["Régimen de registro SUT (" + tier.sizeLabel + ")", tier.sutPedvalRequired
          ? "OBLIGATORIO registro por única vez en trámite separado del Programa Psicosocial en el SUT (10 días término de subsanación y 15 días improrrogables para descargar la resolución antes de su eliminación)."
          : "EXENTO de registro formal del Protocolo Interno en el SUT por AM MDT-2025-186 (1-9 trabajadores); obligación vigente de acatar los Lineamientos MDT de prevención y atención inmediata ante cualquier acto grave."]
      ],
      [2752, 7000],
      14,
      { keepTogether: true }
    ));

    // 6B. Dynamic Top-K Critical Items (ZERO filler with 0% unfavorable; suppressed when n < 5!)
    if (isGlobalSuppressed) {
      parts.push(pXml("6B. Reactivos críticos (Suprimido por LOPDP · n = " + evalN + " < 5): Por protección contra reidentificación indirecta (k < 5), no se exhiben reactivos individuales ni porcentajes desfavorables con menos de 5 participantes.", { size: 15, color: "854D0E", shade: "FEF9C3", before: 55, after: 55 }));
    } else if (res.topItems && res.topItems.length > 0) {
      var kTop = res.topItems.length;
      parts.push(pXml("6B. Top " + kTop + " reactivo" + (kTop === 1 ? "" : "s") + " crítico" + (kTop === 1 ? "" : "s") + " con exposición desfavorable (media < 2,50 o % desfavorable > 0 %)", { bold: true, size: 17, keepNext: true, before: 70, after: 28 }));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial MDT-58", "Dimensión", "Media", "% Desfav."] : ["#", "Reactivo oficial MDT-58", "Dimensión", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.dimName, { t: fmtNum(it.meanScore, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right", bold: true }]
            : [String(it.n), it.text, it.dimName, { t: String(it.score) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [580, 4712, 2060, 1200, 1200] : [580, 5312, 2560, 1300],
        15,
        { keepTogether: true }
      ));
    } else {
      parts.push(pXml("6B. Reactivos críticos con exposición desfavorable (0 reactivos): No se registraron reactivos con respuestas desfavorables (0 % de respuestas 1 o 2 y medias >= 2,50 en los 58 ítems oficiales). Corresponde sostenimiento preventivo y re-evaluación anual.", { size: 16, color: "166534", shade: "DCFCE7", before: 55, after: 55 }));
    }

    // SECTION 7: Áreas IPER (LOPDP k >= 5) + Section 7B Conditional Qualitative Evaluation (Art. 28.3)
    if (isGroup && !isGlobalSuppressed && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      parts.push(h2Xml("7. Resultados por Área y Mapa de Calor IPER (LOPDP k >= 5 + Anti-sustracción)", false));
      var areaRows = (res.areas || []).map(function (a) {
        return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.avg, 2), align: "right" }, Object.assign({ t: a.band.label, align: "center" }, levelCellStyle(a.band.label)), { t: fmtNum(a.pctAlto, 1) + " %", align: "right" }];
      }).concat((res.suppressedAreas || []).map(function (s) {
        return { _suppressedRow: true, name: s.area, maskText: s.note || "Protegido por LOPDP (n < 5)" };
      }));
      parts.push(tblXml(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], areaRows, [3352, 900, 1650, 2200, 1650], 16, { keepTogether: true }));

      if (res.areaDimMatrix && res.areaDimMatrix.length) {
        var dimCodes = (res.dimensions || []).map(function (d) { return d.code; });
        var mHmPng = extCharts.heatmap || (specs.heatmap ? renderHeatmapPng(specs.heatmap.title, specs.heatmap.colHeaders, specs.heatmap.rowItems) : null);
        if (mHmPng) {
          media.push({ relId: "rId13", relTarget: "media/chart_mdt58_heatmap.png", bytes: mHmPng.bytes });
          parts.push(imgXml("rId13", CHART_CX_EMU, Math.round(CHART_CX_EMU * (mHmPng.h / mHmPng.w)), "Mapa de calor Área x Dimensión MDT-58", 4, true));
          parts.push(captionXml("Figura 4. Mapa de calor IPER Área x Dimensión MDT-58 (solo unidades con n >= 5 y supresión secundaria activa)."));
        }
        if (!mHmPng || opts.includeEditableHeatmapTable) {
          var mHmCols = ["Área (n)"].concat(dimCodes);
          var mHmW = [2152].concat(dimCodes.map(function () { return Math.floor(7600 / dimCodes.length); }));
          parts.push(tblXml(
            mHmCols,
            res.areaDimMatrix.map(function (row) {
              return [row.area + " (" + row.n + ")"].concat(row.dimensions.map(function (dc) {
                return Object.assign({ t: fmtNum(dc.avg, 1), align: "center", sz: 15 }, levelCellStyle(dc.band.label));
              }));
            }),
            mHmW,
            15,
            { keepTogether: true }
          ));
        }
      }
    } else if (isGlobalSuppressed) {
      parts.push(h2Xml("7. Desglose por Áreas para Matriz IPER (Reserva LOPDP k >= 5)", false));
      parts.push(pXml("Desglose por área suprimido (n = " + evalN + " < 5): Ninguna unidad operativa cumple el mínimo de 5 participantes requerido por la LOPDP y la Res. SPDP-SPD-2025-0030-R para publicar promedios desagregados sin riesgo de reidentificación.", { size: 16, color: "854D0E", shade: "FEF9C3", before: 24, after: 55 }));
    }

    // 7B. Conditional Specific Qualitative Evaluation (Art. 28.3 Anexo 3 AM MDT-2024-196)
    var highDims = (res.dimensions || []).filter(function (d) { return d.band && d.band.key === "alto"; });
    var highAreas = (!isGlobalSuppressed && isGroup && res.areas) ? res.areas.filter(function (a) { return a.band && a.band.key === "alto"; }) : [];
    var highMatrixAreas = (!isGlobalSuppressed && isGroup && res.areaDimMatrix)
      ? res.areaDimMatrix.filter(function (row) { return row.dimensions.some(function (dc) { return dc.band && dc.band.key === "alto"; }); })
      : [];
    var requiresQualArt283 = highDims.length > 0 || highAreas.length > 0 || highMatrixAreas.length > 0;

    if (requiresQualArt283) {
      parts.push(pXml("7B. Evaluación Cualitativa Específica Obligatoria — Riesgo Alto / Intolerable (Art. 28.3 Anexo 3 AM MDT-2024-196)", { bold: true, size: 17, color: "991B1B", keepNext: true, before: 65, after: 28 }));
      parts.push(pXml("EVALUACIÓN ESPECÍFICA ACTIVADA: Se detectó Riesgo Alto en " + (highDims.length ? ("dimensiones [" + highDims.map(function (d) { return d.code + ". " + d.name; }).join("; ") + "]") : "unidad(es) operativa(s)") + (highMatrixAreas.length ? (" y áreas visibles [" + highMatrixAreas.map(function (a) { return a.area; }).join(", ") + "]") : "") + ". Conforme al Art. 28.3 del Anexo 3 (AM MDT-2024-196), es obligatorio profundizar causas raíz en <= 60 días mediante técnicas cualitativas complementarias:", { size: 15, bold: true, color: "991B1B", shade: "FEE2E2", before: 12, after: 36 }));
      parts.push(tblXml(
        ["Técnica cualitativa Art. 28.3", "Protocolo técnico de ejecución", "Evidencia auditable", "Resp. / Plazo"],
        [
          ["Grupos Focales (Focus Groups)", "Sesiones de 6 a 10 trabajadores por área/dimensión en Riesgo Alto sin presencia de jefaturas directas; guía semiestructurada sobre causas organizacionales raíz y propuestas de mejora.", "Acta anónima de hallazgos + consentimiento informado (0-PII)", "Psicólogo / SST\nMes 1-2"],
          ["Entrevistas Semiestructuradas", "Entrevistas focalizadas a mandos medios y " + (tier.sizeTier === "mediana_gran_50_plus" ? "Comité SST" : (tier.sizeTier === "pequena_10_49" ? "Delegado SST" : "personal clave")) + " bajo sigilo profesional (si registra datos de salud: régimen LOPDP / SPDP-SPD-2026-0055-R).", "Informe cualitativo agregado sin nombres", "Psicólogo / Médico SISAT\nMes 1-2"],
          ["Observación Directa de Puestos", "Inspección in situ de carga real, ritmo, pausas, picos de demanda, accesibilidad y condiciones físicas para actualizar controles en Matriz IPER (D.E. 255).", "Lista de verificación de puesto + actualización IPER", tier.sstOfficerRole.split(" (")[0] + "\nMes 2"]
        ],
        [2052, 3700, 2350, 1650],
        14,
        { keepTogether: true }
      ));
    } else {
      parts.push(pXml("Verificación Art. 28.3 Anexo 3 (AM MDT-2024-196): Al no registrarse dimensiones globales ni áreas visibles (k >= 5) en nivel de Riesgo Alto / Intolerable, la evaluación cualitativa específica obligatoria no se activa como medida correctiva, manteniéndose disponible de forma preventiva voluntaria.", { size: 15, italic: true, color: "334155", shade: "F8FAFC", before: 45, after: 45 }));
    }

    // SECTION 8: Conclusiones, 4 Indicadores SUT/Anexo 3, Matriz Inteligente 3 Niveles & Gantt 12 Meses
    parts.push(h2Xml("8. Conclusiones, Programa de Prevención (3 Niveles) y Cronograma Mensual", false));
    var topAreaEc = (!isGlobalSuppressed && isGroup && res.areaDimMatrix && res.areaDimMatrix.length)
      ? res.areaDimMatrix.slice().sort(function (a, b) { return a.avg - b.avg; })[0]
      : null;
    parts.push(pXml("Conclusiones técnicas: Con un puntaje global de " + fmtNum(gScore, isGroup ? 2 : 0) + "/232 (" + gBand.label.toUpperCase() + "), " + (critMdt.length ? (critMdt.length + " dimensión(es) presentan exposición en Riesgo Medio o Alto y requieren intervención priorizada en la Matriz IPER (D.E. 255) y en el Programa Anual de Prevención (Anexo 3 AM MDT-2024-196).") : "la organización mantiene un perfil global en Riesgo Bajo, correspondiendo sostenimiento preventivo anual.") + (topAreaEc ? (" La unidad operativa con mayor prioridad IPER es " + topAreaEc.area + " (n = " + topAreaEc.n + ", promedio = " + fmtNum(topAreaEc.avg, 1) + ", " + topAreaEc.band.label + ").") : "") + " Régimen aplicable (" + tier.sizeLabel + "): " + tier.participationBody + "; vigilancia médica bajo " + tier.sisat.category + " (" + tier.sisat.staffing + ")", { size: 17, color: "1E293B", before: 24, after: 60 }));

    parts.push(pXml("8.1 Indicadores Cuantitativos y Cualitativos Obligatorios (SUT Art. 19 y Anexo 3 Art. 28.7)", { bold: true, size: 17, keepNext: true, before: 30, after: 28 }));
    parts.push(tblXml(
      ["Indicador oficial SUT / Anexo 3", "Fórmula / Criterio técnico", "Meta anual", "Evidencia auditable"],
      [
        ["1. Indicador de Ejecución (%) · Art. 19 SUT", "(Actividades ejecutadas / Actividades planificadas) x 100", ">= 90 %", "Actas de ejecución, cronograma firmado y reportes trimestrales"],
        ["2. Indicador de Cobertura (%) · Art. 19 SUT", "(Trabajadores alcanzados / Total nómina IESS) x 100 (<= 100 %)", "100 % (mín. >= 90 %)", "Nómina IESS + constancias anónimas de participación"],
        ["3. Indicador de Eficacia / Impacto (%) · Art. 28.7", "((% Riesgo Alto Base - % Riesgo Alto Re-eval.) / % Base) x 100 + variación ausentismo/rotación por estrés", "Reducción >= 20 % en Riesgo Alto", "Comparativa interanual MDT-58 (t0 vs. t12) y reportes agregados SISAT"],
        ["4. Indicadores Cualitativos · Art. 28.7", "Percepción de mejora en liderazgo, comunicación, trato digno y cierre de casos en canal confidencial", ">= 80 % valoración favorable", "Actas de grupos focales, encuestas de pulso y actas " + (tier.sizeTier === "mediana_gran_50_plus" ? "Comité SST" : (tier.sizeTier === "pequena_10_49" ? "Delegado SST" : "personal"))]
      ],
      [2352, 3400, 1550, 2450],
      14,
      { keepTogether: true }
    ));

    // 8.2 Smart Item-Aware Action Matrix (reads specific failing items when n >= 5 + editable USD budgets!)
    parts.push(pXml("8.2 Matriz de Intervención en 3 Niveles (Anexo 3 AM MDT-2024-196 + IPER + SISAT)", { bold: true, size: 17, keepNext: true, before: 75, after: 28 }));
    var itemActionMatches = mapFailingItemsToActions(res, isGroup, tier, isGlobalSuppressed);
    var coveredDims = {};
    var planRows = itemActionMatches.map(function (m) {
      var cl = m.cluster;
      if (cl.id === "carga_ritmo") coveredDims.D1 = true;
      if (cl.id === "recuperacion_pausas") coveredDims.D6 = true;
      if (cl.id === "pedval_acoso_violencia") coveredDims.D8 = true;
      return [
        cl.eje + "\n(Ítems: " + m.hitNums.join(", ") + ")",
        cl.level,
        cl.action,
        "KPI: " + cl.kpi + "\nEvid.: " + cl.evid,
        cl.role(tier) + "\nPresup.: " + cl.budgetUsd
      ];
    });

    var planDims = critMdt.length ? critMdt : sortedDims.slice(0, 4);
    planDims.forEach(function (d) {
      if (coveredDims[d.code]) return;
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      var isHigh = d.band && d.band.key === "alto";
      var act = isHigh
        ? ("1a (Primaria): " + (pb.p1 || "") + "\n2a (Secundaria): " + (pb.p2 || "") + "\n3a (Terciaria): " + (pb.p3 || ""))
        : ("1a (Primaria): " + (pb.p1 || "") + "\n2a (Secundaria): " + (pb.p2 || ""));
      var respTxt = tier.sstOfficerRole.split(" (")[0] + " / TTHH" + (isHigh && tier.sisat.requiresDoctorSignature ? " / Médico SISAT" : "");
      planRows.push([
        d.code + ". " + d.name + " (" + d.band.label + ")",
        isHigh ? "Primaria + Secundaria + Terciaria" : "Primaria + Secundaria",
        act,
        "KPI: " + (pb.kpi || ">= 90 %") + "\nEvid.: " + (pb.evid || "Acta + IPER"),
        respTxt + "\nPresup.: USD 150 - 900 [EDITAR]"
      ]);
    });

    var hasSisatRow = itemActionMatches.some(function (m) { return m.cluster.id === "salud_sisat"; });
    if (!hasSisatRow) {
      planRows.push([
        "Vigilancia Salud Mental SISAT (" + tier.sisat.category + ")",
        "Vigilancia / Terciaria",
        "Integrar vigilancia de estrés crónico/burnout en el Plan Anual de Salud (AM MSP 00004-2026) y canal confidencial de derivación bajo sigilo clínico (historias clínicas confidenciales; solo certificados de aptitud y reportes agregados pasan a Talento Humano).",
        "KPI: 100 % cobertura vigilancia SISAT\nEvid.: Reporte agregado SISAT (0-PII)",
        (tier.sisat.requiresDoctorSignature ? "Médico Ocupacional SISAT" : "Referente Salud / Psicólogo") + "\nPresup.: USD 300 - 2.000 [EDITAR]"
      ]);
    }
    planRows.push([
      { t: "PRESUPUESTO ANUAL CONSOLIDADO DEL PROGRAMA", bold: true, fill: "F1F5F9" },
      { t: "Consolidado", bold: true, fill: "F1F5F9", align: "center" },
      { t: "Aprobar partidas anuales en Gerencia General previo a carga/inspección SST.", italic: true, fill: "F1F5F9" },
      { t: "Evid.: Presupuesto anual SST aprobado", fill: "F1F5F9" },
      { t: cleanVal(org.sutBudget, "[POR CONSIGNAR · USD TOTAL]"), bold: true, fill: "F1F5F9", align: "center" }
    ]);
    parts.push(tblXml(
      ["Dimensión / Foco específico", "Nivel Anexo 3", "Acciones concretas inspeccionables", "KPI y Evidencia SUT", "Responsable y Presupuesto"],
      planRows,
      [1752, 1180, 3220, 2000, 1600],
      14
    ));

    // 8.3 Cleanly Numbered Monthly Gantt (1..N — zero missing numbers & keepTogether!)
    parts.push(pXml("8.3 Cronograma Mensual de Ejecución del Programa (Mes 1 a Mes 12)", { bold: true, size: 17, keepNext: true, before: 80, after: 28 }));
    var ecGanttHdr = ["Actividad del Programa", "M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"];
    var ecGanttW = [4112,470,470,470,470,470,470,470,470,470,470,470,470];
    function mkEcGantt(num, name, months, fillHex) {
      var cells = [num + ". " + name];
      for (var m = 1; m <= 12; m++) {
        cells.push(months.indexOf(m) >= 0 ? { t: "X", fill: fillHex || "CCFBF1", color: "0F766E", bold: true, align: "center", sz: 14 } : { t: "", align: "center", sz: 14 });
      }
      return cells;
    }
    var gNum = 1;
    var ecGanttRows = [
      mkEcGantt(gNum++, "Socialización con " + (tier.sizeTier === "mediana_gran_50_plus" ? "Comité SST" : (tier.sizeTier === "pequena_10_49" ? "Delegado SST" : "personal")) + (tier.sutProgramRequired ? " y Registro SUT" : " y Plan Interno"), [1, 2], "E0F2FE"),
      mkEcGantt(gNum++, "Actualización Matriz IPER (D.E. 255) y Matriz Cualitativa 3B", [1, 2, 7], "DCFCE7")
    ];
    if (requiresQualArt283) {
      ecGanttRows.push(mkEcGantt(gNum++, "Evaluación Cualitativa Específica Art. 28.3 (grupos focales / entrevistas)", [1, 2], "FEE2E2"));
    }
    planDims.slice(0, 4).forEach(function (d) {
      var isH = d.band && d.band.key === "alto";
      ecGanttRows.push(mkEcGantt(gNum++, "Intervención " + d.code + ": " + d.name, isH ? [1,2,3,4,5,6] : [3,4,5,6,7,8,9], isH ? "FEE2E2" : "FEF9C3"));
    });
    ecGanttRows.push(mkEcGantt(gNum++, "Seguimiento trimestral de 4 indicadores (Ejecución, Cobertura, Eficacia, Cualitativos)", [3, 6, 9, 12], "E0F2FE"));
    ecGanttRows.push(mkEcGantt(gNum++, "Re-evaluación anual MDT-58 y cierre de vigencia 12 meses", [11, 12], "DBEAFE"));
    parts.push(tblXml(ecGanttHdr, ecGanttRows, ecGanttW, 14, { keepTogether: true }));

    // SECTION 9: Dynamic Signatures by Company Size (1.34 cm tall rows, clean bottom-border signature cells!)
    parts.push(h2Xml("9. Firmas Reglamentarias de Responsabilidad (" + tier.sizeLabel + " · D.E. 255 / SISAT)", false));
    parts.push(pXml("Los suscritos aprueban y avalan el presente Documento Maestro (Informe Técnico MDT-58 y Programa Anual de Prevención de Riesgos Psicosociales " + new Date().getFullYear() + ") para su ejecución, socialización y respaldo ante inspecciones del Ministerio del Trabajo y del Ministerio de Salud Pública.", { size: 16, color: "334155", keepNext: true, before: 18, after: 45 }));
    parts.push(tblXml(
      ["Rol reglamentario (" + tier.sizeLabel + ")", "Nombre completo y registro SENESCYT / MSP / ACESS", "Firma y sello"],
      buildEcuadorSignatureRows(tier, org),
      [3252, 3600, 2900],
      15,
      { keepTogether: true, rowHeight: 760 }
    ));
    if (tier.sizeTier === "micro_1_9") {
      parts.push(pXml("Nota D.E. 255 (1 a 9 trabajadores): Las microempresas de 1 a 9 trabajadores no conforman Delegado ni Comité Paritario; la validación participativa consta en el Anexo 2 mediante firma directa del personal.", { size: 14, italic: true, color: "475569", before: 30, after: 40 }));
    }

    // ANEXO 1: Full 58-item table OR Hard Gate LOPDP suppression when n < 5!
    parts.push(h2Xml("Anexo 1. Tabla Completa de Frecuencias y Medias por Reactivo (58 ítems MDT-58)", !isGlobalSuppressed));
    if (isGlobalSuppressed) {
      parts.push(pXml("Anexo 1 suprimido por garantía de no reidentificación (n = " + evalN + " < 5 · LOPDP / Res. SPDP-SPD-2025-0030-R): Con menos de cinco (5) participantes, publicar medias, desviaciones estándar o frecuencias por reactivo permitiría inferir respuestas individuales de salud mental (datos sensibles). Este anexo se habilita automáticamente cuando la muestra alcanza n >= 5.", { size: 16, bold: true, color: "854D0E", shade: "FEF9C3", before: 24, after: 80 }));
    } else if (isGroup && res.itemStats && res.itemStats.length) {
      parts.push(pXml("Distribución agregada (0 PII) en escala protectora (1 = En desacuerdo a 4 = Completamente de acuerdo), media, desviación estándar (DE) y porcentaje desfavorable (respuestas 1 o 2) para los 58 ítems oficiales.", { size: 15, color: "475569", before: 0, after: 45 }));
      parts.push(tblXml(
        ["#", "Reactivo oficial MDT-58", "Dim.", "Media", "DE", "% Desfav."],
        res.itemStats.map(function (it) {
          return [
            String(it.n),
            it.text,
            it.dimName.split(".")[0],
            { t: fmtNum(it.meanScore, 2), align: "right" },
            { t: fmtNum(it.sdScore, 2), align: "right" },
            Object.assign({ t: fmtNum(it.unfavPct, 1) + " %", align: "right" }, it.unfavPct >= 40 ? { fill: "FEE2E2", color: "991B1B", bold: true } : {})
          ];
        }),
        [520, 5392, 820, 980, 880, 1160],
        14,
        { compact: true }
      ));
    } else {
      parts.push(pXml("Anexo de frecuencias colectivas disponible únicamente en aplicaciones grupales con n >= 5.", { size: 15, italic: true, color: "64748B", before: 20, after: 60 }));
    }

    // ANEXO 2: Dynamic Acta de Socialización by Company Size Tier (1.10 cm+ signable rows!)
    var cityClean = cleanVal(org.city, "[POR CONSIGNAR CIUDAD]");
    var nameClean = cleanVal(org.name, "[RAZÓN SOCIAL]");
    var rucClean = cleanVal(org.ruc, "[RUC]");
    var actaTitle, actaIntro, actaHeaders, actaRows;

    if (tier.sizeTier === "micro_1_9") {
      actaTitle = "Anexo 2. Constancia de Socialización Directa con el Personal (1 a 9 Trabajadores · D.E. 255)";
      actaIntro = "En la ciudad de " + cityClean + ", a [POR CONSIGNAR FECHA], el empleador " + nameClean + " (RUC " + rucClean + ") convocó al personal del centro de trabajo (nómina de " + nominaN + " trabajadores, participación directa conforme al D.E. 255) para socializar los resultados colectivos de la evaluación MDT-58 bajo reserva LOPDP y acordar las medidas internas de prevención psicosocial y los Lineamientos contra discriminación, violencia y acoso laboral (AM MDT-2025-186).";
      actaHeaders = ["#", "Nombre completo", "Cargo / Puesto", "Cédula", "Firma"];
      actaRows = Array.from({ length: Math.min(9, Math.max(nominaN, 5)) }, function (_, i) { return [String(i + 1), "", "", "", ""]; });
    } else if (tier.sizeTier === "pequena_10_49") {
      actaTitle = "Anexo 2. Acta de Socialización con el Delegado de SST (10 a 49 Trabajadores · D.E. 255)";
      actaIntro = "En la ciudad de " + cityClean + ", a [POR CONSIGNAR FECHA], se reunió la representación del empleador " + nameClean + " (RUC " + rucClean + "), el " + tier.sstOfficerRole + " y el Delegado de Seguridad y Salud en el Trabajo (principal y suplente electos conforme al D.E. 255) para socializar los resultados colectivos anónimos" + (isGlobalSuppressed ? " (bajo reserva LOPDP n < 5)" : " (k >= 5)") + " del diagnóstico MDT-58, aprobar el Programa Anual SUT (AM MDT-2024-196) y coordinar el Protocolo PEDVAL (AM MDT-2025-102/186).";
      actaHeaders = ["#", "Nombre completo", "Rol reglamentario (D.E. 255)", "Cédula", "Firma"];
      actaRows = ["Empleador / Rep. Legal", "Monitor / Técnico SST", "Delegado SST Principal", "Delegado SST Suplente", "Médico Ocupacional / Psicólogo", "Talento Humano / Testigo"].map(function (rol, i) { return [String(i + 1), "", rol, "", ""]; });
    } else {
      actaTitle = "Anexo 2. Acta de Socialización y Aprobación del Comité de SST (Paritario 3+3 · D.E. 255)";
      actaIntro = "En la ciudad de " + cityClean + ", a [POR CONSIGNAR FECHA], sesionó el Comité de Seguridad y Salud en el Trabajo de " + nameClean + " (RUC " + rucClean + "), conformado paritariamente por tres (3) representantes titulares del empleador y tres (3) de los trabajadores con sus suplentes (D.E. 255), junto al Técnico de SST y el servicio médico " + tier.sisat.category + " (AM MSP 00004-2026), para socializar los resultados colectivos anónimos" + (isGlobalSuppressed ? " (bajo reserva LOPDP n < 5)" : " (k >= 5)") + " del diagnóstico MDT-58, actualizar la Matriz IPER y aprobar el Programa Anual SUT (AM MDT-2024-196) y seguimiento PEDVAL (AM MDT-2025-102/186).";
      actaHeaders = ["#", "Nombre completo", "Representación Comité Paritario / Rol", "Cédula", "Firma"];
      actaRows = [
        "Rep. Empleador 1 (Titular)", "Rep. Empleador 2 (Titular)", "Rep. Empleador 3 (Titular)",
        "Rep. Trabajadores 1 (Titular)", "Rep. Trabajadores 2 (Titular)", "Rep. Trabajadores 3 (Titular)",
        "Técnico de SST", "Médico Ocupacional SISAT", "Psicólogo Evaluador", "Talento Humano / Suplente"
      ].map(function (rol, i) { return [String(i + 1), "", rol, "", ""]; });
    }

    parts.push(h2Xml(actaTitle, true));
    parts.push(pXml(actaIntro, { size: 16, before: 18, after: 45 }));
    if (isGlobalSuppressed) {
      parts.push(pXml("Cláusula especial de confidencialidad (n = " + evalN + " < 5): Los firmantes dejan constancia de que la socialización se limita a promedios institucionales agregados, sin acceso a puntajes individuales, reactivos desagregados ni cruces demográficos, conforme a la LOPDP y las Resoluciones SPDP-SPD-2025-0030-R y SPDP-SPD-2026-0055-R, quedando prohibida toda acción orientada a inferir o identificar respuestas individuales.", { size: 15, bold: true, color: "854D0E", shade: "FEF9C3", before: 18, after: 45 }));
    }
    parts.push(tblXml(actaHeaders, actaRows, [560, 2992, 2800, 1450, 1950], 15, { keepTogether: true, rowHeight: 680 }));

    // ANEXO 3: Ecuador-only Cryptographic Audit Block (ZERO "STPS México"!)
    appendAuditBlock(parts, opts.audit, "ec");
    return packageDocx(parts, "Documento Maestro MDT-58 y Programa SUT " + new Date().getFullYear() + " - BIVEC", media, { _async: !!opts._async });
  }

  // Upgraded Separate Quarterly Monitoring Annex (Full D1-D8 + 4 SUT KPIs + SISAT/PEDVAL + Sign-off!)
  function buildMdt58PlanSutDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var evalN = (res && res.n) || 1;
    var nominaN = Math.max(evalN, Number(org.totalWorkers) || evalN);
    var tier = resolveEcuadorComplianceTier(nominaN, org.activityRisk);
    var dateStr = opts.dateStr || todayES();
    var parts = [];
    parts.push(pXml("BIVEC OPEN LAB · ANEXO OPERATIVO DE SEGUIMIENTO TRIMESTRAL SUT (AM MDT-2024-196 · SISAT 00004-2026)", { bold: true, size: 15, color: TEAL_HEX, topRule: true, before: 0, after: 36 }));
    parts.push(pXml("Matriz de Control Trimestral de Indicadores SUT, SISAT y PEDVAL (Q1-Q4)", { bold: true, serif: true, size: 25, color: BRAND_HEX, before: 18, after: 36 }));
    parts.push(pXml("Organización: " + cleanVal(org.name, "[RAZÓN SOCIAL]") + " | RUC: " + cleanVal(org.ruc, "[RUC]") + " | Ciudad: " + cleanVal(org.city, "[CIUDAD]") + " | Nómina: " + nominaN + " trab. (" + tier.sizeLabel + ") | Emisión: " + dateStr, { size: 15, color: "475569", before: 0, after: 75 }));

    parts.push(h2Xml("1. Control Trimestral de los 4 Indicadores SUT / Anexo 3 (Art. 19 y Art. 28.7)", false));
    parts.push(tblXml(
      ["Indicador oficial", "Meta", "Q1", "Q2", "Q3", "Q4 / Cierre", "Verificador documental"],
      [
        ["1. Ejecución (%) · Art. 19 SUT", ">= 90 %", "___%", "___%", "___%", "___%", "Actas y cronograma ejecutado"],
        ["2. Cobertura (%) · Art. 19 SUT", "100 %", "___%", "___%", "___%", "___%", "Planilla IESS + constancias 0-PII"],
        ["3. Eficacia / Impacto (%) · Art. 28.7", "-20 % Alto", "Base", "Pulso", "Pulso", "___%", "Re-evaluación MDT-58 / CBI-19"],
        ["4. Indicadores Cualitativos · Art. 28.7", ">= 80 %", "___%", "___%", "___%", "___%", "Grupos focales + actas " + (tier.sizeTier === "mediana_gran_50_plus" ? "Comité SST" : "Delegado SST")]
      ],
      [2552, 1000, 750, 750, 750, 1050, 2900],
      14,
      { keepTogether: true }
    ));

    parts.push(h2Xml("2. Seguimiento Operativo de las 8 Dimensiones MDT-58 (D1 a D8)", false));
    var MDT = root.BivecMDT58;
    var dims = (res && res.dimensions && res.dimensions.length) ? res.dimensions : (MDT ? MDT.DIMENSIONS.map(function (d) { return { code: d.code, name: d.name, band: { label: "Planificado" } }; }) : []);
    var rows = dims.map(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      return [d.code + ". " + d.name + (d.band && d.band.label ? ("\n(" + d.band.label + ")") : ""), pb.p1 || "", pb.kpi || ">= 90 %", "[ ] Q1  [ ] Q2\n[ ] Q3  [ ] Q4", "____ %"];
    });
    parts.push(tblXml(["Dimensión (D1-D8)", "Acción prioritaria a reportar en SUT", "KPI / Meta", "Trimestre", "% Ejec."], rows, [1952, 3600, 1850, 1450, 900], 13, { keepTogether: true, compact: true }));

    parts.push(h2Xml("3. Verificación Anual Vigilancia SISAT (AM MSP 00004-2026) y Protocolo PEDVAL (MDT-2025-102/186)", false));
    parts.push(tblXml(
      ["Hito de verificación obligatoria antes del cierre SUT", "Estado", "Fecha / Comprobante SUT"],
      [
        ["Vigilancia de salud mental integrada al Plan Anual SISAT (" + tier.sisat.category + ") bajo sigilo clínico", "[ ] Cumple   [ ] Pend.", "[POR CONSIGNAR]"],
        ["Protocolo PEDVAL (4 ejes / 4 espacios incl. telemáticos, pasantes y voluntarios) · " + (tier.sutPedvalRequired ? "Registro separado SUT" : "Lineamientos MDT 1-9"), "[ ] Cumple   [ ] Pend.", "[POR CONSIGNAR]"],
        ["Descarga y respaldo de comprobante SUT dentro de los 15 días improrrogables tras aprobación", "[ ] Cumple   [ ] Pend.", "[POR CONSIGNAR]"],
        ["Actualización de Matriz IPER (D.E. 255) y archivo de actas sin vulnerar LOPDP (0-PII)", "[ ] Cumple   [ ] Pend.", "[POR CONSIGNAR]"]
      ],
      [5652, 1900, 2200],
      13,
      { keepTogether: true, compact: true }
    ));

    parts.push(h2Xml("4. Cierre y Validación Trimestral / Anual", false));
    parts.push(tblXml(
      ["Rol responsable", "Nombre y registro", "Firma"],
      [
        [tier.sstOfficerRole, cleanVal(org.evaluator, "[POR CONSIGNAR]"), { signatureCell: true, sigLabel: "Firma" }],
        [tier.sisat.requiresDoctorSignature ? "Médico Ocupacional SISAT" : "Psicólogo / Especialista", cleanVal(tier.sisat.requiresDoctorSignature ? org.doctor : org.psychologist, "[POR CONSIGNAR]"), { signatureCell: true, sigLabel: "Firma" }],
        [tier.sizeTier === "mediana_gran_50_plus" ? "Presidente Comité SST" : (tier.sizeTier === "pequena_10_49" ? "Delegado SST Principal" : "Representante Legal"), cleanVal(org.committeePresident || org.delegate || org.legalRep, "[POR CONSIGNAR]"), { signatureCell: true, sigLabel: "Firma" }]
      ],
      [3252, 3600, 2900],
      14,
      { keepTogether: true, compact: true, rowHeight: 540 }
    ));
    return packageDocx(parts, "Anexo Seguimiento Trimestral SUT " + new Date().getFullYear() + " - BIVEC", [], { noTitlePg: true, _async: !!opts._async });
  }

  function bandStyleIdx(label) {
    var k = String(label || "").toLowerCase();
    if (k.indexOf("alto") >= 0 || k.indexOf("activar") >= 0 || k.indexOf("crític") >= 0) return 7;
    if (k.indexOf("medio") >= 0 || k.indexOf("preventiva") >= 0) return 8;
    if (k.indexOf("bajo") >= 0 || k.indexOf("seguimiento") >= 0 || k.indexOf("óptimo") >= 0) return 9;
    return 2;
  }

  function buildMdt58Xlsx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var evalN = isGroup ? res.n : 1;
    var nominaN = Math.max(evalN, Number(org.totalWorkers) || evalN);
    var isGlobalSuppressed = isGroup && evalN < 5;
    var tier = resolveEcuadorComplianceTier(nominaN, org.activityRisk);
    var MDT = root.BivecMDT58;
    var pedCrit = (res.subdimensionsD8 || []).filter(function (s) { return s.pedvalLevel === "critical" || (s.pedvalLevel == null && s.protocolAlert); }).length;
    var pedPrev = (res.subdimensionsD8 || []).filter(function (s) { return s.pedvalLevel === "preventive"; }).length;

    var planDimList = (res.dimensions || []).filter(function (d) { return d.band && d.band.key !== "bajo"; });
    if (!planDimList.length) planDimList = (res.dimensions || []).slice(0, 4);
    var planEndRow = planDimList.length + 3; // +1 header +2 fixed rows (SISAT + PEDVAL)

    var sheets = [
      {
        name: "Resumen_MDT58_SUT",
        freezeRow: 1,
        colWidths: [36, 56],
        rows: [
          ["Campo de control SUT / SISAT", "Valor registrado"],
          ["Normativa vigente", "D.E. 255 (2024), AM MDT-2024-196 (Arts. 19-20 y Anexo 3 Art. 28), AM MDT-2025-102/186, CC 99-22-IN/26, AM MSP 00004-2026 (SISAT), LOPDP/SPDP 2026"],
          ["Razón social / RUC", cleanVal(org.name, "[POR CONSIGNAR]") + " · RUC: " + cleanVal(org.ruc, "[POR CONSIGNAR]")],
          ["Régimen SST / SUT (D.E. 255)", tier.sutCoverBadge.t],
          ["Categoría SISAT (AM MSP 00004-2026)", tier.sisat.badge.t],
          ["Modalidad / Nómina IESS / Evaluados", (isGroup ? "Grupal" : "Individual") + " · Nómina: " + nominaN + " · Evaluados: " + evalN + " (Cobertura: " + fmtNum(Math.min(100, (evalN / nominaN) * 100), 1) + " %)"],
          ["Puntaje Global MDT-58 (58-232)", { v: isGroup ? res.global.avg : res.total, s: 3 }],
          ["Clasificación Global MDT", { v: isGroup ? res.global.band.label : res.band.label, s: bandStyleIdx(isGroup ? res.global.band.label : res.band.label) }],
          ["Semáforo PEDVAL (D8 · 3 subdim. acoso)", { v: pedCrit > 0 ? (pedCrit + " crítica(s) · ACTIVAR PROTOCOLO PEDVAL") : (pedPrev > 0 ? (pedPrev + " alerta(s) preventiva(s) · 0% desfav.") : "0 alertas críticas · Seguimiento preventivo"), s: pedCrit > 0 ? 7 : (pedPrev > 0 ? 8 : 9) }],
          ["Fiabilidad interna (Alfa de Cronbach)", res.reliability ? { v: res.reliability.cronbachAlpha, s: 3 } : "No aplicable (requiere n >= 10)"],
          ["Blindaje LOPDP (k >= 5)", isGlobalSuppressed ? { v: "ACTIVO (n < 5): Frecuencias, áreas y matriz cruda suprimidas", s: 8 } : { v: "Activo (0-PII en origen + supresión k < 5 y anti-sustracción)", s: 9 }]
        ]
      },
      {
        name: "Dimensiones_8_IPER",
        freezeRow: 1,
        autoFilter: "A1:" + (isGroup && !isGlobalSuppressed ? "H9" : "F9"),
        colWidths: isGroup && !isGlobalSuppressed ? [8, 30, 12, 10, 16, 11, 11, 46] : [8, 30, 12, 10, 16, 46],
        rows: [isGroup && !isGlobalSuppressed
          ? ["Cód.", "Dimensión MDT-58", "Promedio", "Máx.", "Nivel IPER", "% Alto", "% Medio", "Acción prioritaria"]
          : ["Cód.", "Dimensión MDT-58", isGroup ? "Promedio" : "Puntaje", "Máx.", "Nivel IPER", "Acción prioritaria"]
        ].concat(
          (res.dimensions || []).map(function (d) {
            var base = [d.code, d.name, { v: isGroup ? d.avg : d.score, s: isGroup ? 3 : 5 }, { v: d.max, s: 5 }, { v: d.band.label, s: bandStyleIdx(d.band.label) }];
            return (isGroup && !isGlobalSuppressed)
              ? base.concat([{ v: d.pctAlto / 100, s: 4 }, { v: d.pctMedio / 100, s: 4 }, d.action || ""])
              : base.concat([d.action || ""]);
          })
        )
      },
      {
        name: "Subdimensiones_D8_PEDVAL",
        freezeRow: 1,
        colWidths: [32, 12, 10, 16, 30],
        rows: [["Subdimensión (D8)", isGroup ? "Promedio" : "Puntaje", "Máximo", "Nivel", "Estado PEDVAL (MDT-2025-102/186)"]].concat(
          (res.subdimensionsD8 || []).map(function (sd) {
            var pLbl = sd.pedvalLabel || (sd.protocolAlert ? "ACTIVAR PROTOCOLO PEDVAL" : "Gestión IPER / SISAT");
            return [
              sd.name,
              { v: isGroup ? sd.avg : sd.score, s: isGroup ? 3 : 5 },
              { v: sd.max, s: 5 },
              { v: sd.band.label, s: bandStyleIdx(sd.band.label) },
              { v: pLbl, s: bandStyleIdx(pLbl) }
            ];
          })
        )
      },
      {
        name: "Indicadores_SUT_4KPI",
        freezeRow: 1,
        colWidths: [38, 16, 16, 18, 22, 36],
        rows: [
          ["Indicador oficial SUT / Anexo 3", "Numerador", "Denominador", "% Automático", "Semáforo", "Fórmula / Criterio legal"],
          ["1. Ejecución (%) · Art. 19 SUT", { f: 'COUNTIF(Plan_SUT_Cualitativo!F2:F' + planEndRow + ',"Ejecutado")', v: 0, s: 5 }, { f: 'COUNTA(Plan_SUT_Cualitativo!C2:C' + planEndRow + ')', v: planDimList.length + 2, s: 5 }, { f: 'IF(C2>0,B2/C2,0)', v: 0, s: 4 }, { f: 'IF(D2>=0.9,"Óptimo (>=90%)",IF(D2>=0.7,"En seguimiento","Crítico"))', v: "Crítico", s: 2 }, "(Actividades ejecutadas / Planificadas) x 100"],
          ["2. Cobertura (%) · Art. 19 SUT", { v: evalN, s: 6 }, { v: nominaN, s: 6 }, { f: 'IF(C3>0,MIN(1,B3/C3),0)', v: Math.min(1, evalN / nominaN), s: 4 }, { f: 'IF(D3>=0.95,"Óptimo",IF(D3>=0.8,"En seguimiento","Crítico"))', v: evalN / nominaN >= 0.95 ? "Óptimo" : "En seguimiento", s: 2 }, "(Trabajadores alcanzados / Nómina IESS) x 100"],
          ["3. Eficacia / Reducción Riesgo Alto (%) · Art. 28.7", { v: "", s: 6 }, { v: isGroup && !isGlobalSuppressed ? res.global.pctAlto : 0, s: 3 }, { f: 'IF(OR(C4=0,B4=""),0,(C4-B4)/C4)', v: 0, s: 4 }, { f: 'IF(C4=0,"Óptimo",IF(B4="","Pendiente re-eval.",IF(D4>=0.2,"Óptimo","En seguimiento")))', v: "Pendiente re-eval.", s: 2 }, "((% Alto Base - % Alto Re-eval.) / % Alto Base) x 100 · Ingrese B4 tras re-evaluación"],
          ["4. Indicador Cualitativo (%) · Art. 28.7", { v: 0, s: 6 }, { v: 4, s: 6 }, { f: 'IF(C5>0,MIN(1,B5/C5),0)', v: 0, s: 4 }, { f: 'IF(D5>=0.8,"Óptimo","En seguimiento")', v: "En seguimiento", s: 2 }, "Hitos cualitativos cerrados (grupos focales, pulso, actas, canal)"]
        ],
        condFormats: [{
          sqref: "E2:E5", firstCell: "E2",
          rules: [{ dxfId: 0, text: "Crítico" }, { dxfId: 1, text: "En seguimiento" }, { dxfId: 2, text: "Óptimo" }]
        }]
      },
      {
        name: "Plan_SUT_Cualitativo",
        freezeRow: 1,
        colWidths: [26, 22, 44, 18, 16, 15, 30],
        rows: [["Dimensión / Eje", "Nivel Anexo 3", "Actividad inspeccionable para SUT", "Responsable", "Presup. USD", "Estado", "Hallazgos cualitativos / Actas"]].concat(
          planDimList.map(function (d) {
            var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
            return [d.code + ". " + d.name, d.band.key === "alto" ? "Primaria/Secundaria/Terciaria" : "Primaria/Secundaria", pb.p1 || d.action, tier.sstOfficerRole.split(" (")[0] + " / TTHH", { v: "Editable USD", s: 6 }, { v: "Pendiente", s: 6 }, ""];
          })
        ).concat([
          ["Salud Mental SISAT (" + tier.sisat.category + ")", "Vigilancia / Terciaria", "Integrar vigilancia de estrés crónico/burnout al Plan Anual de Salud (AM MSP 00004-2026) bajo sigilo clínico.", tier.sisat.requiresDoctorSignature ? "Médico SISAT" : "Psicólogo", { v: "Editable USD", s: 6 }, { v: "Pendiente", s: 6 }, ""],
          ["Protocolo PEDVAL (MDT-2025-102/186)", "4 Ejes / 4 Espacios", "Difusión cero tolerancia (CC 99-22-IN/26), canal confidencial (incl. telemáticos, pasantes y voluntarios) y trámite SUT separado.", "Comisión PEDVAL / TTHH", { v: "Editable USD", s: 6 }, { v: "Pendiente", s: 6 }, ""]
        ]),
        validations: [{ type: "list", sqref: "F2:F" + planEndRow, list: "Pendiente,En proceso,Ejecutado" }],
        condFormats: [{
          sqref: "F2:F" + planEndRow, firstCell: "F2",
          rules: [{ dxfId: 0, text: "Pendiente" }, { dxfId: 1, text: "En proceso" }, { dxfId: 2, text: "Ejecutado" }]
        }]
      }
    ];

    if (isGlobalSuppressed) {
      sheets.push({
        name: "Reserva_LOPDP_k5",
        colWidths: [86],
        rows: [
          ["RESERVA LEGAL DE PRIVACIDAD LOPDP / SPDP (n = " + evalN + " < 5)"],
          ["Se han suprimido automáticamente las hojas Frecuencias_58_Items, Areas_y_Heatmap_IPER_k5 y Matriz_Cruda_SPSS_0PII porque la muestra total (" + evalN + ") es inferior al umbral mínimo de k-anonimato (k = 5)."],
          ["Base legal: LOPDP Ecuador, Res. SPDP-SPD-2025-0030-R y Res. SPDP-SPD-2026-0055-R. Cuando el estudio alcance al menos 5 participantes, estas hojas se habilitarán automáticamente con enmascaramiento de áreas pequeñas."]
        ]
      });
    } else {
      if (isGroup && res.itemStats && res.itemStats.length) {
        sheets.push({
          name: "Frecuencias_58_Items",
          freezeRow: 1,
          autoFilter: "A1:J59",
          colWidths: [6, 52, 22, 10, 9, 11, 10, 10, 10, 10],
          rows: [["#", "Reactivo oficial MDT-58", "Dimensión", "Media", "DE", "% Desfav.", "% (1)", "% (2)", "% (3)", "% (4)"]].concat(
            res.itemStats.map(function (it) {
              var fp = it.freqPct || [0, 0, 0, 0];
              return [
                { v: it.n, s: 5 }, it.text, it.dimName,
                { v: it.meanScore, s: 3 }, { v: it.sdScore, s: 3 },
                { v: it.unfavPct / 100, s: it.unfavPct >= 40 ? 13 : 4 },
                { v: fp[0] / 100, s: 4 }, { v: fp[1] / 100, s: 4 }, { v: fp[2] / 100, s: 4 }, { v: fp[3] / 100, s: 4 }
              ];
            })
          )
        });
      }
      if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
        var areaSheetRows = [["Área / Unidad", "n", "Promedio", "Nivel", "% Alto", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"]];
        (res.areas || []).forEach(function (a) {
          var row = [a.area, { v: a.n, s: 5 }, { v: a.avg, s: 3 }, { v: a.band.label, s: bandStyleIdx(a.band.label) }, { v: a.pctAlto / 100, s: 4 }];
          (a.dimensions || []).forEach(function (dc) { row.push({ v: dc.avg, s: bandStyleIdx(dc.band.label) }); });
          areaSheetRows.push(row);
        });
        (res.suppressedAreas || []).forEach(function (s) {
          areaSheetRows.push([s.area, { v: "k<5", s: 12 }, { v: s.note || "Protegido LOPDP", s: 12 }, { v: "-", s: 12 }, { v: "-", s: 12 }, "-", "-", "-", "-", "-", "-", "-", "-"]);
        });
        sheets.push({
          name: "Areas_y_Heatmap_IPER_k5",
          freezeRow: 1,
          colWidths: [24, 8, 11, 15, 10, 8, 8, 8, 8, 8, 8, 8, 8],
          rows: areaSheetRows
        });
      }
      if (opts.rawRows && opts.rawRows.length) {
        var hdr = ["ID_Anonimo", "Area_Protegida_k5", "Total_58_232", "Nivel"].concat(Array.from({ length: 58 }, function (_, i) { return "i" + (i + 1); }));
        var supKeys = res.suppressedAreaKeys || null;
        var rData = [hdr].concat(opts.rawRows.map(function (rr, idx) {
          var safeArea = (MDT && MDT.maskRawArea) ? MDT.maskRawArea(rr.area, supKeys) : (rr.area || "General");
          var row = ["P" + (idx + 1), safeArea, { v: rr.total != null ? rr.total : "", s: 5 }, { v: rr.bandLabel || "", s: bandStyleIdx(rr.bandLabel) }];
          for (var k = 0; k < 58; k++) row.push(rr.responses && rr.responses[k] != null ? { v: rr.responses[k], s: 5 } : "");
          return row;
        }));
        var spssWidths = [12, 24, 13, 14].concat(Array.from({ length: 58 }, function () { return 5; }));
        sheets.push({ name: "Matriz_Cruda_SPSS_0PII", freezeRow: 1, freezeCol: 2, autoFilter: "A1:BJ" + rData.length, colWidths: spssWidths, rows: rData });
      }
    }
    return buildXlsx(sheets, { _async: !!opts._async });
  }

  // 6-Tab Zero-Macro Ecuador MDT-58 Autocalificable Workbook (1..100 workers + 8 Dims + 8 D8 Subdims + 3-Level PEDVAL + 4 SUT KPIs!)
  function buildMdt58FormulaTemplateXlsx(opts) {
    opts = opts || {};
    var MDT = root.BivecMDT58;
    var MAX_WORKERS = 100;
    var capFirstRow = 3, capLastRow = 2 + MAX_WORKERS; // rows 3..102

    // Sheet 2: 02_Captura_Grupal (Cols: A=ID, B=Area, C..BH=i1..i58, BI..BP=D1..D8, BQ=Total, BR=Nivel, BS..BZ=SubD8, CA..CC=PEDVAL unfav counts)
    var capHdr1 = [{ v: "CAPTURA ANÓNIMA MDT-58 (0 PII · HASTA 100 TRABAJADORES) — Ingrese 4=Total acuerdo | 3=Parcial | 2=Poco | 1=En desacuerdo (las columnas BI a CC se calculan automáticamente sin macros)", s: 10 }];
    var capHdr2 = ["ID_Anonimo", "Area_Depto"]
      .concat(Array.from({ length: 58 }, function (_, i) { return "i" + (i + 1); }))
      .concat(["D1_Carga", "D2_Compet", "D3_Lider", "D4_Control", "D5_Organiz", "D6_Recup", "D7_Soporte", "D8_Otros", "Total_58_232", "Nivel_Global"])
      .concat(MDT.SUBDIMENSIONS_D8.map(function (sd) { return "SD_" + sd.id; }))
      .concat(["PED_Disc_Unfav", "PED_Lab_Unfav", "PED_Sex_Unfav"]);

    var capRows = [capHdr1, capHdr2];
    for (var w = 1; w <= MAX_WORKERS; w++) {
      var r = w + 2;
      var row = ["P" + String(w).padStart(3, "0"), ""];
      for (var q = 1; q <= 58; q++) row.push({ v: "", s: 6 });
      // D1..D8 sums with COUNT incomplete guard!
      MDT.DIMENSIONS.forEach(function (d) {
        var cStart = colLetter(1 + d.items[0]) + r;
        var cEnd = colLetter(1 + d.items[d.items.length - 1]) + r;
        row.push({ f: 'IF(COUNT(' + cStart + ':' + cEnd + ')=' + d.items.length + ',SUM(' + cStart + ':' + cEnd + '),"")', v: "", s: 5 });
      });
      // BQ: Total 58-232 (only when all 58 answered!)
      row.push({ f: 'IF(COUNT(C' + r + ':BH' + r + ')=58,SUM(C' + r + ':BH' + r + '),"")', v: "", s: 5 });
      // BR: Nivel Global
      row.push({ f: 'IF(BQ' + r + '="","",IF(BQ' + r + '<=116,"Riesgo Alto",IF(BQ' + r + '<=174,"Riesgo Medio","Riesgo Bajo")))', v: "", s: 2 });
      // BS..BZ: 8 Subdimensions D8 with COUNT guard
      MDT.SUBDIMENSIONS_D8.forEach(function (sd) {
        var refs = sd.items.map(function (no) { return colLetter(1 + no) + r; }).join(",");
        row.push({ f: 'IF(COUNT(' + refs + ')=' + sd.items.length + ',SUM(' + refs + '),"")', v: "", s: 5 });
      });
      // CA..CC: Exact unfavorable (<=2) counts for the 3 PEDVAL subdimensions (prevents all-3 false positive!)
      MDT.SUBDIMENSIONS_D8.slice(0, 3).forEach(function (sd, sIdx) {
        var sdCol = colLetter(70 + sIdx) + r;
        var unfavSum = sd.items.map(function (no) { return 'COUNTIF(' + colLetter(1 + no) + r + ',"<=2")'; }).join("+");
        row.push({ f: 'IF(' + sdCol + '="","",(' + unfavSum + '))', v: "", s: 5 });
      });
      capRows.push(row);
    }
    var capWidths = [11, 18].concat(Array.from({ length: 58 }, function () { return 5; })).concat(Array.from({ length: 21 }, function () { return 11; }));

    // Sheet 1: 01_Resumen_MDT58 (Live linked to 02_Captura_Grupal!)
    var resRows = [
      [{ v: "PLANTILLA AUTOCALIFICABLE MDT-58 ECUADOR (100 % SIN MACROS VBA · BIVEC OPEN LAB)", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }, { v: "", s: 10 }],
      ["Ficha de control (celdas azules editables)", "Dato / Fórmula", "Nota legal Ecuador", "", "", "", ""],
      ["Razón social / Institución", { v: "[ESCRIBIR RAZÓN SOCIAL]", s: 6 }, "Uso interno SST / SUT (D.E. 255 / AM MDT-2024-196)", "", "", "", ""],
      ["Nómina IESS activa (total trabajadores)", { v: 25, s: 6 }, "1-9: exento SUT PEDVAL | 10-49: Delegado SST | 50+: Comité Paritario", "", "", "", ""],
      ["Evaluados completos (58 ítems respondidos)", { f: "COUNT('02_Captura_Grupal'!BQ" + capFirstRow + ":BQ" + capLastRow + ")", v: 0, s: 5 }, "Cuenta solo protocolos completos (evita sesgos por celdas vacías)", "", "", "", ""],
      ["Cobertura automática SUT (%)", { f: "IF(B4>0,MIN(1,B5/B4),0)", v: 0, s: 4 }, "Meta oficial SUT: 100 % (tope legal <= 100 %)", "", "", "", ""],
      ["", "", "", "", "", "", ""],
      ["Dimensión Oficial MDT-58 (IPER)", "Promedio", "Máx.", "Clasificación oficial", "% Riesgo Alto", "% Riesgo Medio", "% Riesgo Bajo"]
    ];
    MDT.DIMENSIONS.forEach(function (d, idx) {
      var r = 9 + idx; // rows 9..16
      var cLet = colLetter(60 + idx); // BI..BP
      var rng = "'02_Captura_Grupal'!" + cLet + capFirstRow + ":" + cLet + capLastRow;
      resRows.push([
        d.code + ". " + d.name,
        { f: 'IF(COUNT(' + rng + ')=0,0,AVERAGE(' + rng + '))', v: 0, s: 3 },
        { v: d.max, s: 5 },
        { f: 'IF(COUNT(' + rng + ')=0,"Pendiente",IF(B' + r + '<=' + d.altoMax + ',"Riesgo Alto",IF(B' + r + '<=' + d.medioMax + ',"Riesgo Medio","Riesgo Bajo")))', v: "Pendiente", s: 2 },
        { f: 'IF(COUNT(' + rng + ')=0,0,COUNTIF(' + rng + ',"<=' + d.altoMax + '")/COUNT(' + rng + '))', v: 0, s: 4 },
        { f: 'IF(COUNT(' + rng + ')=0,0,(COUNTIF(' + rng + ',"<=' + d.medioMax + '")-COUNTIF(' + rng + ',"<=' + d.altoMax + '"))/COUNT(' + rng + '))', v: 0, s: 4 },
        { f: 'IF(COUNT(' + rng + ')=0,0,COUNTIF(' + rng + ',">' + d.medioMax + '")/COUNT(' + rng + '))', v: 0, s: 4 }
      ]);
    });
    // Row 17: Global score
    var totRng = "'02_Captura_Grupal'!BQ" + capFirstRow + ":BQ" + capLastRow;
    resRows.push([
      { v: "PUNTAJE GLOBAL MDT-58 (58 a 232)", s: 11 },
      { f: 'IF(COUNT(' + totRng + ')=0,0,AVERAGE(' + totRng + '))', v: 0, s: 3 },
      { v: 232, s: 5 },
      { f: 'IF(COUNT(' + totRng + ')=0,"Pendiente",IF(B17<=116,"Riesgo Alto",IF(B17<=174,"Riesgo Medio","Riesgo Bajo")))', v: "Pendiente", s: 11 },
      { f: 'IF(COUNT(' + totRng + ')=0,0,COUNTIF(' + totRng + ',"<=116")/COUNT(' + totRng + '))', v: 0, s: 4 },
      { f: 'IF(COUNT(' + totRng + ')=0,0,(COUNTIF(' + totRng + ',"<=174")-COUNTIF(' + totRng + ',"<=116"))/COUNT(' + totRng + '))', v: 0, s: 4 },
      { f: 'IF(COUNT(' + totRng + ')=0,0,COUNTIF(' + totRng + ',">174")/COUNT(' + totRng + '))', v: 0, s: 4 }
    ]);
    resRows.push(["", "", "", "", "", "", ""]);
    // Row 19: Header for 8 Subdimensions D8 & 3-Level PEDVAL
    resRows.push(["Subdimensión de Dimensión 8 (Bloque PEDVAL)", "Promedio", "Máx.", "Nivel de riesgo", "Semáforo PEDVAL (3 niveles · CC 99-22-IN/26)", "Ítems", "Rango Alto / Medio / Bajo"]);
    MDT.SUBDIMENSIONS_D8.forEach(function (sd, idx) {
      var r = 20 + idx; // rows 20..27
      var sdCol = colLetter(70 + idx); // BS..BZ
      var sdRng = "'02_Captura_Grupal'!" + sdCol + capFirstRow + ":" + sdCol + capLastRow;
      var pedFormula;
      if (sd.protocolAlert) {
        var unfavCol = colLetter(78 + idx); // CA..CC
        var uRng = "'02_Captura_Grupal'!" + unfavCol + capFirstRow + ":" + unfavCol + capLastRow;
        pedFormula = 'IF(COUNT(' + sdRng + ')=0,"Pendiente",IF(OR(B' + r + '<=' + sd.altoMax + ',SUM(' + uRng + ')>0),"ACTIVAR PROTOCOLO PEDVAL",IF(B' + r + '<=' + sd.medioMax + ',"Alerta preventiva (revisión)","Seguimiento preventivo")))';
      } else {
        pedFormula = 'IF(COUNT(' + sdRng + ')=0,"Pendiente","Gestión IPER / SISAT")';
      }
      resRows.push([
        sd.name,
        { f: 'IF(COUNT(' + sdRng + ')=0,0,AVERAGE(' + sdRng + '))', v: 0, s: 3 },
        { v: sd.max, s: 5 },
        { f: 'IF(COUNT(' + sdRng + ')=0,"Pendiente",IF(B' + r + '<=' + sd.altoMax + ',"Riesgo Alto",IF(B' + r + '<=' + sd.medioMax + ',"Riesgo Medio","Riesgo Bajo")))', v: "Pendiente", s: 2 },
        { f: pedFormula, v: "Pendiente", s: 2 },
        sd.items.join(", "),
        sd.items.length + "-" + sd.altoMax + " / " + (sd.altoMax + 1) + "-" + sd.medioMax + " / " + (sd.medioMax + 1) + "-" + sd.max
      ]);
    });

    // Sheet 3: 03_Indicadores_SUT_4KPI
    var kpiRows = [
      ["Indicador Oficial SUT / Anexo 3 (AM MDT-2024-196)", "Numerador", "Denominador", "% Automático", "Semáforo", "Fórmula y criterio normativo"],
      ["1. Ejecución (%) · Art. 19 SUT", { f: 'COUNTIF(\'04_Matriz_Cualitativa_Plan\'!G2:G11,"Ejecutado")', v: 0, s: 5 }, { f: 'COUNTA(\'04_Matriz_Cualitativa_Plan\'!C2:C11)', v: 10, s: 5 }, { f: 'IF(C2>0,B2/C2,0)', v: 0, s: 4 }, { f: 'IF(D2>=0.9,"Óptimo (>=90%)",IF(D2>=0.7,"En seguimiento","Crítico"))', v: "Crítico", s: 2 }, "(Actividades ejecutadas en Hoja 4 / Planificadas) x 100"],
      ["2. Cobertura (%) · Art. 19 SUT", { f: "'01_Resumen_MDT58'!B5", v: 0, s: 5 }, { f: "'01_Resumen_MDT58'!B4", v: 25, s: 5 }, { f: 'IF(C3>0,MIN(1,B3/C3),0)', v: 0, s: 4 }, { f: 'IF(D3>=0.95,"Óptimo",IF(D3>=0.8,"En seguimiento","Crítico"))', v: "Crítico", s: 2 }, "(Evaluados completos / Nómina IESS) x 100 (<= 100 %)"],
      ["3. Eficacia / Reducción Riesgo Alto (%) · Art. 28.7", { v: "", s: 6 }, { v: 0, s: 6 }, { f: 'IF(OR(C4=0,B4=""),0,(C4-B4)/C4)', v: 0, s: 4 }, { f: 'IF(OR(C4=0,B4=""),"Pendiente re-eval.",IF(D4>=0.2,"Óptimo","En seguimiento"))', v: "Pendiente re-eval.", s: 2 }, "((% Alto Línea Base - % Alto Re-eval.) / % Alto Base) x 100 · Ingrese B4 tras re-evaluación"],
      ["4. Indicador Cualitativo y PEDVAL/SISAT (%) · Art. 28.7", { v: 0, s: 6 }, { v: 4, s: 6 }, { f: 'IF(C5>0,MIN(1,B5/C5),0)', v: 0, s: 4 }, { f: 'IF(D5>=0.8,"Óptimo","En seguimiento")', v: "En seguimiento", s: 2 }, "4 hitos: Matriz Cualitativa 28.1, PEDVAL 4 ejes, Canal confidencial, SISAT"]
    ];

    // Sheet 4: 04_Matriz_Cualitativa_Plan
    var matPlanRows = [
      ["Dimensión / Eje", "Nivel Anexo 3", "Acción preventiva / correctiva (SUT)", "Responsable", "Presup. USD", "Mes objetivo", "Estado", "Hallazgos cualitativos (Art. 28.1 / Comité SST)"]
    ].concat(MDT.DIMENSIONS.map(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      return [d.code + ". " + d.name, "Primaria + Secundaria", pb.p1 || d.actionAlto, "SST / TTHH", { v: 0, s: 6 }, "Q1-Q2", { v: "Pendiente", s: 6 }, ""];
    })).concat([
      ["Protocolo PEDVAL (MDT-2025-102/186)", "4 Ejes / 4 Espacios", "Difusión cero tolerancia (CC 99-22-IN/26), canal anti-represalias (incl. telemáticos, pasantes y voluntarios) y registro SUT (>=10 trab.).", "Comisión PEDVAL / TTHH", { v: 0, s: 6 }, "Q1-Q4", { v: "Pendiente", s: 6 }, ""],
      ["Vigilancia Salud Mental SISAT (MSP 00004-2026)", "Terciaria / Vigilancia", "Integrar vigilancia de estrés crónico/burnout al Plan Anual de Salud Ocupacional bajo sigilo clínico.", "Médico Ocupacional SISAT", { v: 0, s: 6 }, "Q1-Q4", { v: "Pendiente", s: 6 }, ""]
    ]);

    // Sheet 5: 05_Catalogo_58_Reactivos
    var catRows = [["#", "Dimensión", "Reactivo oficial MDT-58 (4=Completamente de acuerdo .. 1=En desacuerdo)"]];
    MDT.ITEMS.forEach(function (it) { catRows.push([{ v: it.n, s: 5 }, "D" + it.dim, it.text]); });

    // Sheet 6: 06_Guia_LOPDP_y_SUT
    var guiaRows = [
      ["Guía Rápida de Cumplimiento Legal Ecuador (BIVEC Open Lab)", "Detalle operativo"],
      ["1. Cero Macros VBA", "Esta plantilla funciona en Excel Windows, macOS, LibreOffice Calc y Google Sheets sin habilitar macros."],
      ["2. Umbrales reales D.E. 255 + MDT-2025-186", "1 a 9 trabajadores: exento registro SUT de PEDVAL, participación directa | 10 a 49 trabajadores: Delegado SST + registro obligatorio SUT | 50+ trabajadores: Comité SST Paritario (3+3) + registro obligatorio SUT."],
      ["3. Categorías SISAT (AM MSP 00004-2026)", "Cat. I (1-24 riesgo medio/alto; bajo riesgo exento Art. 25), Cat. II (25-49), Cat. III (50-99 o <50 en alto riesgo), Cat. IV (100-199 permanente), Cat. V (200+ permanente; psicólogo obligatorio >= 300)."],
      ["4. Trámites separados en SUT", "El Programa de Prevención Psicosocial (AM MDT-2024-196) se declara anualmente; el Protocolo PEDVAL (MDT-2025-102/186) se registra en trámite separado por única vez (10 días subsanación, 15 días improrrogables de descarga)."],
      ["5. Privacidad LOPDP (Res. SPDP 2025-0030-R y 2026-0055-R)", "Nunca escriba nombres, cédulas ni correos en la hoja 02_Captura_Grupal. Suprima cualquier área o subgrupo con n < 5 antes de socializar resultados. Para aplicar online 0-PII y generar el Documento Maestro Word automáticamente, use somosbivec.com/test-riesgo-psicosocial-ecuador/."]
    ];

    return buildXlsx([
      {
        name: "01_Resumen_MDT58",
        freezeRow: 8,
        noHeaderStyle: true,
        merges: ["A1:G1"],
        colWidths: [34, 14, 10, 20, 28, 15, 22],
        rows: resRows,
        condFormats: [
          { sqref: "D9:D17", firstCell: "D9", rules: [{ dxfId: 0, text: "Alto" }, { dxfId: 1, text: "Medio" }, { dxfId: 2, text: "Bajo" }] },
          { sqref: "D20:E27", firstCell: "D20", rules: [{ dxfId: 0, text: "ACTIVAR" }, { dxfId: 0, text: "Alto" }, { dxfId: 1, text: "preventiva" }, { dxfId: 1, text: "Medio" }, { dxfId: 2, text: "Bajo" }, { dxfId: 2, text: "Seguimiento" }] }
        ]
      },
      {
        name: "02_Captura_Grupal",
        freezeRow: 2,
        freezeCol: 2,
        noHeaderStyle: true,
        merges: ["A1:J1"],
        colWidths: capWidths,
        rows: capRows,
        validations: [{
          type: "whole", min: 1, max: 4, sqref: "C3:BH102",
          promptTitle: "Escala MDT-58 (1 a 4)",
          prompt: "4=Comp. acuerdo | 3=Parcial | 2=Poco | 1=En desacuerdo",
          errorTitle: "Valor fuera de rango",
          error: "Ingrese únicamente un número entero entre 1 y 4."
        }]
      },
      {
        name: "03_Indicadores_SUT_4KPI",
        freezeRow: 1,
        colWidths: [38, 14, 14, 16, 20, 42],
        rows: kpiRows,
        condFormats: [{ sqref: "E2:E5", firstCell: "E2", rules: [{ dxfId: 0, text: "Crítico" }, { dxfId: 1, text: "En seguimiento" }, { dxfId: 2, text: "Óptimo" }] }]
      },
      {
        name: "04_Matriz_Cualitativa_Plan",
        freezeRow: 1,
        colWidths: [28, 22, 44, 20, 14, 12, 15, 32],
        rows: matPlanRows,
        validations: [{ type: "list", sqref: "G2:G11", list: "Pendiente,En proceso,Ejecutado" }],
        condFormats: [{ sqref: "G2:G11", firstCell: "G2", rules: [{ dxfId: 0, text: "Pendiente" }, { dxfId: 1, text: "En proceso" }, { dxfId: 2, text: "Ejecutado" }] }]
      },
      {
        name: "05_Catalogo_58_Reactivos",
        freezeRow: 1,
        autoFilter: "A1:C59",
        colWidths: [6, 10, 74],
        rows: catRows
      },
      {
        name: "06_Guia_LOPDP_y_SUT",
        freezeRow: 1,
        colWidths: [36, 74],
        rows: guiaRows
      }
    ], { _async: !!opts._async });
  }

  // -------------------------------------------------------------------------
  // 8. 1-Click Complete Inspection Folder .zip Bundles (MX & EC · Async DEFLATE!)
  // -------------------------------------------------------------------------
  function buildNom035ZipBundle(opts) {
    opts = opts || {};
    var readme = "CARPETA DE INSPECCION NOM-035-STPS-2018 (BIVEC OPEN LAB)\r\n========================================================\r\n1) 01_Informe_Maestro_NOM035_Numeral_7_7.docx : Documento maestro editable con Portada, Indice automatico, incisos a-h, 25 Dimensiones, Mapa de Calor por Area (n >= 5), Gantt 12 meses, Anexo 1 (todos los reactivos) y Anexo 2 (Acta Numeral 7.8).\r\n2) 02_Politica_Guia4_y_Acuse_Difusion.docx : Politica editable y lista firmable de difusion.\r\n3) 03_Matriz_NOM035_y_SPSS_Protegida_k5.xlsx : Resultados completos y matriz cruda SPSS con areas < 5 enmascaradas.\r\n";
    if (opts._async) {
      var aOpts = Object.assign({}, opts, { _async: true });
      return Promise.all([
        Promise.resolve(buildNom035Numeral77Docx(aOpts)),
        Promise.resolve(buildNom035PoliticaDocx(aOpts)),
        Promise.resolve(buildNom035Xlsx(aOpts))
      ]).then(function (arr) {
        var entries = [
          { name: "01_Informe_Maestro_NOM035_Numeral_7_7.docx", content: arr[0] },
          { name: "02_Politica_Guia4_y_Acuse_Difusion.docx", content: arr[1] },
          { name: "03_Matriz_NOM035_y_SPSS_Protegida_k5.xlsx", content: arr[2] }
        ];
        if (opts.pdfBytes) entries.push({ name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
        if (opts.qrPdfBytes) entries.push({ name: "05_Cartel_QR_Imprimible_A4.pdf", content: opts.qrPdfBytes });
        entries.push({ name: "LEEME_Carpeta_STPS.txt", content: readme });
        return buildZipCompressed(entries);
      });
    }
    var entriesSync = [
      { name: "01_Informe_Maestro_NOM035_Numeral_7_7.docx", content: buildNom035Numeral77Docx(opts) },
      { name: "02_Politica_Guia4_y_Acuse_Difusion.docx", content: buildNom035PoliticaDocx(opts) },
      { name: "03_Matriz_NOM035_y_SPSS_Protegida_k5.xlsx", content: buildNom035Xlsx(opts) }
    ];
    if (opts.pdfBytes) entriesSync.push({ name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
    if (opts.qrPdfBytes) entriesSync.push({ name: "05_Cartel_QR_Imprimible_A4.pdf", content: opts.qrPdfBytes });
    entriesSync.push({ name: "LEEME_Carpeta_STPS.txt", content: readme });
    return buildZip(entriesSync);
  }

  function buildMdt58ZipBundle(opts) {
    opts = opts || {};
    var readme = "CARPETA DE INSPECCION SUT ECUADOR " + new Date().getFullYear() + " (BIVEC OPEN LAB v6.0)\r\n============================================================\r\n1) 01_Documento_Maestro_MDT58_y_Programa_SUT_" + new Date().getFullYear() + ".docx : Documento maestro unificado (Portada ejecutiva, Indice automatico, Marco legal, Matriz Cualitativa 3B Art. 28.1, Graficos 310 DPI, 8 Dimensiones IPER, Bloque PEDVAL 3 niveles + 4 ejes/4 espacios, Mapa de Calor k>=5, Evaluacion Especifica Art. 28.3, 4 Indicadores SUT, Plan inteligente por items criticos, Gantt 12 meses, Firmas dinamicas D.E. 255 / SISAT, Anexo 1 y Anexo 2 Acta).\r\n2) 02_Anexo_Seguimiento_Trimestral_SUT_Q1_Q4.docx : Anexo editable Q1-Q4 (4 KPIs SUT, D1-D8, verificacion SISAT/PEDVAL y cierre).\r\n3) 03_Matriz_Operativa_SUT_IPER_y_SPSS_Protegida.xlsx : Libro Excel sin macros con 4 KPIs SUT con formulas vivas, Plan cualitativo, frecuencias 58 items, Heatmap IPER y matriz SPSS protegida k>=5.\r\n4) 04_Resumen_Ejecutivo_Gerencial.pdf y 05_Cartel_QR_Imprimible_A4.pdf (cuando incluidos).\r\n";
    if (opts._async) {
      var aOpts = Object.assign({}, opts, { _async: true });
      return Promise.all([
        Promise.resolve(buildMdt58TecnicoDocx(aOpts)),
        Promise.resolve(buildMdt58PlanSutDocx(aOpts)),
        Promise.resolve(buildMdt58Xlsx(aOpts))
      ]).then(function (arr) {
        var entries = [
          { name: "01_Documento_Maestro_MDT58_y_Programa_SUT_" + new Date().getFullYear() + ".docx", content: arr[0] },
          { name: "02_Anexo_Seguimiento_Trimestral_SUT_Q1_Q4.docx", content: arr[1] },
          { name: "03_Matriz_Operativa_SUT_IPER_y_SPSS_Protegida.xlsx", content: arr[2] }
        ];
        if (opts.pdfBytes) entries.push({ name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
        if (opts.qrPdfBytes) entries.push({ name: "05_Cartel_QR_Imprimible_A4.pdf", content: opts.qrPdfBytes });
        entries.push({ name: "LEEME_Carpeta_SUT_" + new Date().getFullYear() + ".txt", content: readme });
        return buildZipCompressed(entries);
      });
    }
    var entriesSync = [
      { name: "01_Documento_Maestro_MDT58_y_Programa_SUT_" + new Date().getFullYear() + ".docx", content: buildMdt58TecnicoDocx(opts) },
      { name: "02_Anexo_Seguimiento_Trimestral_SUT_Q1_Q4.docx", content: buildMdt58PlanSutDocx(opts) },
      { name: "03_Matriz_Operativa_SUT_IPER_y_SPSS_Protegida.xlsx", content: buildMdt58Xlsx(opts) }
    ];
    if (opts.pdfBytes) entriesSync.push({ name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
    if (opts.qrPdfBytes) entriesSync.push({ name: "05_Cartel_QR_Imprimible_A4.pdf", content: opts.qrPdfBytes });
    entriesSync.push({ name: "LEEME_Carpeta_SUT_" + new Date().getFullYear() + ".txt", content: readme });
    return buildZip(entriesSync);
  }

  // -------------------------------------------------------------------------
  // 9. Deterministic Realistic 60-Worker Demo Dataset Generator (5 Areas, incl. n=3 suppression!)
  // -------------------------------------------------------------------------
  function generateDemoDataset(suite) {
    var areaPlan = [
      { area: "Operaciones", count: 22, stressBias: 1 },
      { area: "Ventas y Atención", count: 16, stressBias: 1 },
      { area: "Administración", count: 12, stressBias: 0 },
      { area: "Logística", count: 7, stressBias: 1 },
      { area: "Dirección", count: 3, stressBias: 0 }
    ];
    var sexos = ["Mujer", "Hombre", "Mujer", "Hombre", "Prefiero no indicar"];
    var edades = ["18-29", "30-39", "40-49", "50+"];
    var antigs = ["< 1 año", "1 a 4 años", "5 a 9 años", "10+ años"];
    var turnos = ["Diurno (fijo)", "Mixto o rotativo", "Vespertino o nocturno"];
    var puestos = ["Operativo o técnico", "Administrativo o profesional", "Mando medio o jefatura"];
    var seed = 4219;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

    var rows = [];
    var idxGlobal = 0;
    areaPlan.forEach(function (ap) {
      for (var k = 0; k < ap.count; k++) {
        idxGlobal++;
        var sociodem = {
          sexo: sexos[idxGlobal % 4],
          edad_rango: edades[(idxGlobal + k) % edades.length],
          estado_civil: ["Soltero/a", "Casado/a", "Unión libre"][idxGlobal % 3],
          escolaridad: ["Preparatoria / Bachillerato", "Técnico superior", "Licenciatura / Ingeniería", "Licenciatura / Ingeniería"][idxGlobal % 4],
          contratacion: ["Tiempo indeterminado", "Tiempo indeterminado", "Tiempo determinado"][idxGlobal % 3],
          rotacion_turnos: ap.area === "Operaciones" ? (k % 2 === 0 ? "Sí" : "No") : "No",
          antiguedad: antigs[(idxGlobal * 3 + k) % antigs.length],
          turno: ap.area === "Operaciones" ? turnos[k % 3] : (ap.area === "Logística" ? turnos[k % 2] : turnos[0]),
          puesto: ap.area === "Dirección" ? puestos[2] : (ap.area === "Administración" ? puestos[1] : puestos[k % 2])
        };
        var theta = (ap.stressBias === 1 ? 0.35 : 0.12) + rnd() * 0.62;
        if (suite === "nom035") {
          var resp = {};
          var isCli = (ap.area === "Ventas y Atención" || k % 3 === 0);
          var isJef = (sociodem.puesto === puestos[2] || k % 7 === 0);
          for (var q = 1; q <= 72; q++) {
            if (q >= 65 && q <= 68 && !isCli) continue;
            if (q >= 69 && q <= 72 && !isJef) continue;
            var domBoost = (ap.stressBias === 1 && q >= 6 && q <= 22) ? 0.16 : 0;
            var riskPts = Math.max(0, Math.min(4, Math.round((theta + domBoost) * 2.8 + (rnd() - 0.5) * 3.1)));
            var isDir = root.BivecNOM035 ? (root.BivecNOM035.itemPoints("g3", q, 0) === 0) : false;
            resp[q] = isDir ? riskPts : (4 - riskPts);
          }
          rows.push({ area: ap.area, responses: resp, filters: { clientes: isCli, jefe: isJef }, sociodem: sociodem });
        } else {
          var arr = [];
          for (var i = 1; i <= 58; i++) {
            var dimDrop = (ap.stressBias === 1 && (i <= 4 || (i >= 25 && i <= 29))) ? 0.25 : 0;
            var prot = 4 - ((theta + dimDrop) * 2.1 + (rnd() - 0.5) * 2.1);
            if (i >= 35 && i <= 58) prot += 0.35;
            arr.push(Math.max(1, Math.min(4, Math.round(prot))));
          }
          rows.push({ area: ap.area, responses: arr, sociodem: sociodem });
        }
      }
    });
    if (suite === "nom035" && root.BivecNOM035) {
      var grpN = root.BivecNOM035.scoreGroup("g3", rows, { kMin: 5 });
      return {
        group: grpN,
        rawRows: rows.map(function (rr) {
          var s = root.BivecNOM035.scoreGuia3(rr.responses, rr.filters);
          return { area: rr.area, responses: rr.responses, filters: rr.filters, sociodem: rr.sociodem, cFinal: s.cFinal, levelLabel: s.levelLabel };
        }),
        org: {
          name: "Industrias Ejemplo México S.A. de C.V. (DEMO n=60)",
          rfc: "IEM010101AAA",
          imssReg: "Y60-00000-10-0",
          address: "Ciudad de México (Datos simulados)",
          activity: "Manufactura ligera y distribución comercial",
          activitiesDesc: "Fabricación, ensamble, control de calidad, logística de entrega, atención comercial a clientes y gestión administrativa en planta única (centro de trabajo físico de 68 trabajadores).",
          evaluator: "Lic. Demo Evaluador",
          evaluatorRole: "Psicólogo Organizacional / Responsable NOM-035",
          cedula: "0000000 (Demo SEP)",
          legalRep: "Ing. Dirección General (Demo)",
          cshRep: "Coord. Comisión de Seguridad e Higiene (Demo)",
          budgetMxn: "$68.000 MXN (Referencial Demo)",
          buzon: "buzon.nom035@ejemplo-mx.com",
          totalWorkers: 68
        }
      };
    }
    if (suite === "mdt58" && root.BivecMDT58) {
      var grpM = root.BivecMDT58.scoreGroup(rows, { minAreaN: 5 });
      return {
        group: grpM,
        rawRows: rows.map(function (rr) {
          var s = root.BivecMDT58.scoreIndividual(rr.responses);
          return { area: rr.area, responses: rr.responses, total: s.total, bandLabel: s.band.label };
        }),
        org: {
          name: "Corporación Ejemplo Andina Cía. Ltda. (DEMO n=60)",
          ruc: "1790000000001",
          city: "Quito, Ecuador (Datos simulados)",
          ciiu: "C1071 · Manufactura y distribución comercial",
          activityRisk: "medio",
          psychologist: "Psic. Demo Evaluador",
          psychologistReg: "SENESCYT-1005-2026-DEMO",
          doctor: "Dr. Demo Ocupacional",
          doctorReg: "ACESS-MSP-2026-DEMO",
          evaluator: "Ing. Demo SST",
          evaluatorReg: "MDT-SST-2026-DEMO",
          legalRep: "Ing. Gerencia General (Demo)",
          committeePresident: "Pres. Comité SST Paritario (Demo)",
          committeeSecretary: "Sec. Comité SST Paritario (Demo)",
          sutBudget: "USD 3.800 (Referencial Demo)",
          totalWorkers: 68
        }
      };
    }
    return null;
  }

  function buildParticipationReceiptDocx(opts) {
    opts = opts || {};
    var isMx = opts.suite === "nom035" || /nom-?035/i.test(String(opts.instrumentLabel || ""));
    var privNote = isMx
      ? "Arquitectura 0-PII (Nueva LFPDPPP 2025 México · NOM-035-STPS-2018): BIVEC Open Lab no solicita nombres, CURP ni correos electrónicos dentro del cuestionario. Entregar este comprobante permite acreditar cobertura sin revelar ninguna respuesta individual."
      : "Arquitectura 0-PII (LOPDP Ecuador · AM MDT-2024-196): BIVEC Open Lab no solicita nombres, cédulas de identidad ni correos electrónicos dentro del cuestionario. Entregar este comprobante permite acreditar cobertura SUT sin revelar ninguna respuesta individual.";
    var parts = [
      pXml("BIVEC OPEN LAB · COMPROBANTE DE PARTICIPACIÓN ANÓNIMA (0 PII)", { bold: true, size: 16, color: TEAL_HEX, topRule: true, before: 0, after: 40 }),
      pXml("Constancia de Evaluación Completada", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 20, after: 55 }),
      pXml("Se hace constar que el portador completó satisfactoriamente la evaluación de factores de riesgo psicosocial mediante enlace anónimo. Este comprobante sirve únicamente para acreditar cumplimiento de cobertura ante Recursos Humanos / SST y NO tiene vínculo alguno con las respuestas emitidas.", { before: 35, after: 80 }),
      tblXml(
        ["Campo de verificación de cobertura", "Registro"],
        [
          ["Instrumento", cleanVal(opts.instrumentLabel, "Evaluación de Riesgo Psicosocial")],
          ["Código de estudio organizacional", cleanVal(opts.studyCode, "Aplicación local")],
          ["Código único de recibo", cleanVal(opts.receiptCode, "BVC-LOCAL")],
          ["Fecha y hora de finalización", opts.dateStr || todayES()],
          ["Nombre del participante (opcional, escribir a mano al entregar)", ""]
        ],
        [4352, 5400],
        16,
        { keepTogether: true, rowHeight: 520 }
      ),
      pXml(privNote, { size: 15, italic: true, color: "475569", before: 100, after: 40 })
    ];
    return packageDocx(parts, "Constancia Participacion Anonima - BIVEC Open Lab", [], { noTitlePg: true, _async: !!opts._async });
  }

  function dlAsync(builderFn, opts, filename, mime) {
    var o = Object.assign({}, opts, { _async: true });
    return Promise.resolve(builderFn(o)).then(function (bytes) {
      return triggerDownload(bytes, filename, mime);
    });
  }

  return {
    version: "6.1.0",
    NOM035_DOMAIN_PLAYBOOK: NOM035_DOMAIN_PLAYBOOK,
    NOM035_ITEM_ACTION_CLUSTERS: NOM035_ITEM_ACTION_CLUSTERS,
    MDT58_DIM_PLAYBOOK: MDT58_DIM_PLAYBOOK,
    MDT58_ITEM_ACTION_CLUSTERS: MDT58_ITEM_ACTION_CLUSTERS,
    resolveMexicoComplianceTier: resolveMexicoComplianceTier,
    resolveEcuadorComplianceTier: resolveEcuadorComplianceTier,
    buildMdt58ChartSpecs: buildMdt58ChartSpecs,
    buildNom035ChartSpecs: buildNom035ChartSpecs,
    generateDemoDataset: generateDemoDataset,
    buildNom035Numeral77Docx: buildNom035Numeral77Docx,
    buildNom035Guia1Docx: buildNom035Guia1Docx,
    buildNom035Guia1GroupDocx: buildNom035Guia1GroupDocx,
    buildNom035PoliticaDocx: buildNom035PoliticaDocx,
    buildNom035Xlsx: buildNom035Xlsx,
    buildNom035FormulaTemplateXlsx: buildNom035FormulaTemplateXlsx,
    buildNom035ZipBundle: buildNom035ZipBundle,
    buildMdt58TecnicoDocx: buildMdt58TecnicoDocx,
    buildMdt58PlanSutDocx: buildMdt58PlanSutDocx,
    buildMdt58Xlsx: buildMdt58Xlsx,
    buildMdt58FormulaTemplateXlsx: buildMdt58FormulaTemplateXlsx,
    buildMdt58ZipBundle: buildMdt58ZipBundle,
    buildParticipationReceiptDocx: buildParticipationReceiptDocx,
    downloadNom035Docx: function (opts) {
      return dlAsync(buildNom035Numeral77Docx, opts, "Informe_Maestro_NOM035_Numeral_7_7_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Guia1Docx: function (opts) {
      return dlAsync(buildNom035Guia1Docx, opts, "Dictamen_Guia1_ATS_NOM035_Confidencial_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Guia1GroupDocx: function (opts) {
      return dlAsync(buildNom035Guia1GroupDocx, opts, "Informe_Consolidado_Anonimo_Guia1_ATS_NOM035_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035PoliticaDocx: function (opts) {
      return dlAsync(buildNom035PoliticaDocx, opts, "Politica_Prevencion_NOM035_GuiaIV_y_Acuse_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Xlsx: function (opts) {
      return dlAsync(buildNom035Xlsx, opts, "Resultados_NOM035_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadNom035FormulaTemplateXlsx: function (guide) {
      var g = guide || "g3";
      return Promise.resolve(buildNom035FormulaTemplateXlsx(g, { _async: true })).then(function (bytes) {
        return triggerDownload(bytes, "Plantilla_Autocalificable_NOM035_" + g.toUpperCase() + "_SinMacros_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      });
    },
    downloadNom035ZipBundle: function (opts) {
      return dlAsync(buildNom035ZipBundle, opts, "Carpeta_Oficial_NOM035_STPS_BIVEC.zip", "application/zip");
    },
    downloadMdt58TecnicoDocx: function (opts) {
      return dlAsync(buildMdt58TecnicoDocx, opts, "Documento_Maestro_MDT58_Programa_SUT_" + new Date().getFullYear() + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58PlanSutDocx: function (opts) {
      return dlAsync(buildMdt58PlanSutDocx, opts, "Anexo_Seguimiento_Trimestral_SUT_" + new Date().getFullYear() + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58Xlsx: function (opts) {
      return dlAsync(buildMdt58Xlsx, opts, "Resultados_MDT58_SUT_Ecuador_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58FormulaTemplateXlsx: function () {
      return dlAsync(buildMdt58FormulaTemplateXlsx, {}, "Plantilla_Autocalificable_MDT58_Ecuador_SinMacros_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58ZipBundle: function (opts) {
      return dlAsync(buildMdt58ZipBundle, opts, "Carpeta_Oficial_SUT_" + new Date().getFullYear() + "_Ecuador_BIVEC.zip", "application/zip");
    },
    downloadParticipationReceiptDocx: function (opts) {
      return dlAsync(buildParticipationReceiptDocx, opts, "Constancia_Participacion_Anonima_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    }
  };
});

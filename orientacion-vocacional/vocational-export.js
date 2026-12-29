/* BIVEC Open Lab: Pure Browser Editable Word (.docx) Vocational Report (with Embedded Charts!) & Bulk Group/Classroom ZIP Exporter
 * Zero external dependencies · 100% client-side (0 PII) · Compatible with Word, Google Docs & LibreOffice
 * Embeds crisp high-DPI PNG charts (Holland Hexagon + 6-Area Score Bars & Group Distribution Charts) inside .docx via OpenXML DrawingML.
 * Enforces Chile CC BY-NC guard on commercial/white-label exports + includes mandatory USDOL/ETA attribution & APA 7 citation.
 */
(function (global) {
  "use strict";

  var RIASEC_ORDER = ["R", "I", "A", "S", "E", "C"];
  var RIASEC_NAMES = {
    R: "Realista",
    I: "Investigativo",
    A: "Artístico",
    S: "Social",
    E: "Empresarial",
    C: "Convencional"
  };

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
    return new TextEncoder().encode(String(s || ""));
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function dataUrlToUint8(dataUrl) {
    if (!dataUrl || typeof dataUrl !== "string" || dataUrl.indexOf(",") === -1) return null;
    try {
      var b64 = dataUrl.split(",")[1];
      var bin = atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    } catch (e) {
      return null;
    }
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  /**
   * Renders a crisp 1320x540 PNG combining:
   * - Left: Geometric Holland Hexagon (R-I-A-S-E-C)
   * - Right: Ranked 6-Area Horizontal Score Bars (0..20) + optional Big Five T-score strip
   */
  function renderIndividualChartPngBytes(res, b5) {
    if (typeof document === "undefined" || !res || !res.scores) return null;
    try {
      var canvas = document.createElement("canvas");
      canvas.width = 1320;
      canvas.height = 540;
      var ctx = canvas.getContext("2d");
      if (!ctx) return null;

      var fontSans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

      // Card background + crisp border
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 1320, 540);
      roundRectPath(ctx, 4, 4, 1312, 532, 18);
      ctx.fillStyle = "#F8FAFC";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#CBD5E1";
      ctx.stroke();

      // Top title strip
      ctx.fillStyle = "#142B47";
      ctx.font = "700 22px " + fontSans;
      ctx.fillText("Perfil Gráfico de Intereses Vocacionales (Hexágono de Holland · 0 a 20 pts)", 34, 44);

      var badgeTxt = "Código: " + (res.holland_code_3 || "-");
      ctx.font = "700 20px " + fontSans;
      var bw = Math.max(170, ctx.measureText(badgeTxt).width + 36);
      roundRectPath(ctx, 1286 - bw, 18, bw, 36, 10);
      ctx.fillStyle = "#142B47";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(badgeTxt, 1286 - bw / 2, 43);
      ctx.textAlign = "left";

      // Divider line
      ctx.beginPath();
      ctx.moveTo(30, 66);
      ctx.lineTo(1290, 66);
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // LEFT PANEL: White card for Hexagon
      roundRectPath(ctx, 30, 84, 520, 426, 14);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      var cx = 290, cy = 304, rMax = 104;
      var angles = [-150, -90, -30, 30, 90, 150]; // R, I, A, S, E, C
      function pt(deg, frac) {
        var rad = (deg * Math.PI) / 180;
        return [cx + rMax * frac * Math.cos(rad), cy + rMax * frac * Math.sin(rad)];
      }

      ctx.fillStyle = "#475569";
      ctx.font = "600 16px " + fontSans;
      ctx.textAlign = "center";
      ctx.fillText("Estructura Hexagonal RIASEC", cx, 114);

      // Rings (25%, 50%, 75%, 100%)
      [0.25, 0.5, 0.75, 1.0].forEach(function (f) {
        ctx.beginPath();
        angles.forEach(function (a, i) {
          var p = pt(a, f);
          if (i === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        });
        ctx.closePath();
        ctx.strokeStyle = f === 1.0 ? "#94A3B8" : "#E2E8F0";
        ctx.lineWidth = f === 1.0 ? 1.6 : 1.2;
        ctx.stroke();
      });

      // Radial axes
      angles.forEach(function (a) {
        var p = pt(a, 1.0);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p[0], p[1]);
        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Score polygon
      ctx.beginPath();
      RIASEC_ORDER.forEach(function (k, idx) {
        var frac = Math.max(0.07, Math.min(1, (Number(res.scores[k]) || 0) / 20));
        var p = pt(angles[idx], frac);
        if (idx === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      });
      ctx.closePath();
      ctx.fillStyle = "rgba(15, 118, 110, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#0F766E";
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Vertices & Labels
      RIASEC_ORDER.forEach(function (k, idx) {
        var sc = Number(res.scores[k]) || 0;
        var frac = Math.max(0.07, Math.min(1, sc / 20));
        var p = pt(angles[idx], frac);
        ctx.beginPath();
        ctx.arc(p[0], p[1], 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#142B47";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();

        var shortNames = { R: "Realista", I: "Investig.", A: "Artístico", S: "Social", E: "Empres.", C: "Convenc." };
        var lp = pt(angles[idx], 1.22);
        ctx.font = "700 13px " + fontSans;
        ctx.fillStyle = "#0F172A";
        if (idx === 1 || idx === 4) ctx.textAlign = "center";
        else if (lp[0] < cx) ctx.textAlign = "right";
        else ctx.textAlign = "left";
        ctx.fillText(k + " · " + shortNames[k] + " (" + sc + ")", lp[0], lp[1] + 4);
      });
      ctx.textAlign = "left";

      // RIGHT PANEL: Ranked Horizontal Bars
      roundRectPath(ctx, 570, 84, 720, 426, 14);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#142B47";
      ctx.font = "700 17px " + fontSans;
      ctx.fillText("Intensidad por Área Vocacional (Orden de Dominancia)", 596, 116);

      var areas = (res.ranked_areas && res.ranked_areas.length === 6)
        ? res.ranked_areas
        : RIASEC_ORDER.map(function (k, i) {
            var s = Number(res.scores[k]) || 0;
            return { rank: i + 1, code: k, name_es: RIASEC_NAMES[k], score: s, pct: Math.round((s / 20) * 100) };
          });

      var startY = 142;
      var rowH = b5 ? 52 : 58;
      areas.forEach(function (a, idx) {
        var y = startY + idx * rowH;
        var isTop3 = idx < 3 && !res.flat_profile;
        var level = a.score >= 15 ? "Muy alto" : (a.score >= 11 ? "Alto" : (a.score >= 6 ? "Moderado" : "Bajo"));

        ctx.fillStyle = isTop3 ? "#0F172A" : "#334155";
        ctx.font = (isTop3 ? "700 " : "600 ") + "15px " + fontSans;
        ctx.fillText((idx + 1) + ".°  " + a.name_es + " (" + a.code + ")", 596, y);

        ctx.textAlign = "right";
        ctx.fillStyle = isTop3 ? "#142B47" : "#475569";
        ctx.font = "700 15px " + fontSans;
        ctx.fillText(a.score + " / 20  ·  " + level, 1264, y);
        ctx.textAlign = "left";

        // Bar track
        var bx = 596, by = y + 9, bwTrack = 668, bh = 16;
        roundRectPath(ctx, bx, by, bwTrack, bh, 8);
        ctx.fillStyle = "#E2E8F0";
        ctx.fill();

        var fillW = Math.max(10, Math.round((Math.min(20, Math.max(0, a.score)) / 20) * bwTrack));
        if (a.score > 0) {
          roundRectPath(ctx, bx, by, fillW, bh, 8);
          ctx.fillStyle = idx === 0 ? "#142B47" : (isTop3 ? "#0F766E" : "#64748B");
          ctx.fill();
        }
      });

      if (b5 && Number.isFinite(Number(b5.C))) {
        roundRectPath(ctx, 596, 456, 668, 38, 9);
        ctx.fillStyle = "#F0FDFA";
        ctx.fill();
        ctx.strokeStyle = "#99F6E4";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#134E4A";
        ctx.font = "600 14px " + fontSans;
        ctx.fillText(
          "Big Five vinculado (Puntajes T, media 50):   Responsabilidad C=" + b5.C +
          "   ·   Neuroticismo N=" + b5.N +
          "   ·   Apertura O=" + b5.O +
          "   ·   Extraversión E=" + b5.E +
          "   ·   Amabilidad A=" + b5.A,
          610,
          480
        );
      }

      return dataUrlToUint8(canvas.toDataURL("image/png"));
    } catch (e) {
      return null;
    }
  }

  /**
   * Renders a crisp 1320x500 PNG for Group / Cohort Executive Word Reports:
   * - Left: Group Mean Score per Holland Area (0..20)
   * - Right: Dominant Area Distribution across Participants (n & %)
   */
  function renderGroupChartPngBytes(stats, groupTitle) {
    if (typeof document === "undefined" || !stats) return null;
    try {
      var canvas = document.createElement("canvas");
      canvas.width = 1320;
      canvas.height = 500;
      var ctx = canvas.getContext("2d");
      if (!ctx) return null;
      var fontSans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 1320, 500);
      roundRectPath(ctx, 4, 4, 1312, 492, 18);
      ctx.fillStyle = "#F8FAFC";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#CBD5E1";
      ctx.stroke();

      ctx.fillStyle = "#142B47";
      ctx.font = "700 21px " + fontSans;
      var ttl = "Resumen Gráfico del Grupo: " + String(groupTitle || "Cohorte Vocacional").slice(0, 48) + " (N = " + (stats.validN || 0) + ")";
      ctx.fillText(ttl, 34, 44);

      ctx.beginPath();
      ctx.moveTo(30, 64);
      ctx.lineTo(1290, 64);
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Left Card: Means (0..20)
      roundRectPath(ctx, 30, 82, 615, 390, 14);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.stroke();

      ctx.fillStyle = "#142B47";
      ctx.font = "700 17px " + fontSans;
      ctx.fillText("Promedio Grupal por Área (Escala 0 a 20)", 54, 114);

      // Right Card: Primary Area Counts
      roundRectPath(ctx, 675, 82, 615, 390, 14);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.stroke();

      ctx.fillStyle = "#0F766E";
      ctx.font = "700 17px " + fontSans;
      ctx.fillText("Distribución del Área Dominante (#1 por persona)", 699, 114);

      var tot = Math.max(1, stats.validN || 1);
      RIASEC_ORDER.forEach(function (k, idx) {
        var y = 148 + idx * 54;
        var m = Number((stats.means && stats.means[k]) || 0);
        var sd = Number((stats.sds && stats.sds[k]) || 0);
        var cnt = Number((stats.domCounts && stats.domCounts[k]) || 0);
        var pctDom = Math.round((cnt / tot) * 100);

        // Left bar
        ctx.fillStyle = "#0F172A";
        ctx.font = "600 15px " + fontSans;
        ctx.fillText(k + " · " + RIASEC_NAMES[k], 54, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#142B47";
        ctx.font = "700 15px " + fontSans;
        ctx.fillText("M = " + m.toFixed(1) + " (DE " + sd.toFixed(1) + ")", 620, y);
        ctx.textAlign = "left";

        roundRectPath(ctx, 54, y + 8, 566, 15, 7);
        ctx.fillStyle = "#E2E8F0";
        ctx.fill();
        var mw = Math.max(8, Math.round((Math.min(20, Math.max(0, m)) / 20) * 566));
        if (m > 0) {
          roundRectPath(ctx, 54, y + 8, mw, 15, 7);
          ctx.fillStyle = "#142B47";
          ctx.fill();
        }

        // Right bar
        ctx.fillStyle = "#0F172A";
        ctx.font = "600 15px " + fontSans;
        ctx.fillText(k + " · " + RIASEC_NAMES[k], 699, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#0F766E";
        ctx.font = "700 15px " + fontSans;
        ctx.fillText(cnt + " pers. (" + pctDom + "%)", 1265, y);
        ctx.textAlign = "left";

        roundRectPath(ctx, 699, y + 8, 566, 15, 7);
        ctx.fillStyle = "#E2E8F0";
        ctx.fill();
        var cw = Math.max(8, Math.round((pctDom / 100) * 566));
        if (cnt > 0) {
          roundRectPath(ctx, 699, y + 8, cw, 15, 7);
          ctx.fillStyle = "#0F766E";
          ctx.fill();
        }
      });

      return dataUrlToUint8(canvas.toDataURL("image/png"));
    } catch (e) {
      return null;
    }
  }

  function buildZipUint8(entries) {
    var localParts = [];
    var centralParts = [];
    var offset = 0;
    var now = new Date();
    var dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

    for (var i = 0; i < entries.length; i++) {
      var nameB = strBytes(entries[i].name);
      var dataB = typeof entries[i].content === "string" ? strBytes(entries[i].content) : entries[i].content;
      var crc = crc32(dataB);
      var size = dataB.length;

      var lh = new Uint8Array(30 + nameB.length);
      var ldv = new DataView(lh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true);
      ldv.setUint16(6, 0x0800, true);
      ldv.setUint16(8, 0, true);
      ldv.setUint16(10, dosTime, true);
      ldv.setUint16(12, dosDate, true);
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, size, true);
      ldv.setUint32(22, size, true);
      ldv.setUint16(26, nameB.length, true);
      ldv.setUint16(28, 0, true);
      lh.set(nameB, 30);
      localParts.push(lh, dataB);

      var ch = new Uint8Array(46 + nameB.length);
      var cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(10, 0, true);
      cdv.setUint16(12, dosTime, true);
      cdv.setUint16(14, dosDate, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, size, true);
      cdv.setUint32(24, size, true);
      cdv.setUint16(28, nameB.length, true);
      cdv.setUint16(30, 0, true);
      cdv.setUint16(32, 0, true);
      cdv.setUint16(34, 0, true);
      cdv.setUint16(36, 0, true);
      cdv.setUint32(38, 0, true);
      cdv.setUint32(42, offset, true);
      ch.set(nameB, 46);
      centralParts.push(ch);
      offset += lh.length + size;
    }

    var centralSize = centralParts.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, entries.length, true);
    edv.setUint16(10, entries.length, true);
    edv.setUint32(12, centralSize, true);
    edv.setUint32(16, offset, true);
    edv.setUint16(20, 0, true);

    var totalLen = offset + centralSize + 22;
    var out = new Uint8Array(totalLen);
    var pos = 0;
    for (var j = 0; j < localParts.length; j++) { out.set(localParts[j], pos); pos += localParts[j].length; }
    for (var k = 0; k < centralParts.length; k++) { out.set(centralParts[k], pos); pos += centralParts[k].length; }
    out.set(eocd, pos);
    return out;
  }

  function csvSafe(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function triggerDownload(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime });
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, filename);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); } catch (e) {}
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 20;
    var color = opts.color || "0F172A";
    var sb = opts.before != null ? opts.before : 40;
    var sa = opts.after != null ? opts.after : 100;
    var rPr =
      '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>' +
      (opts.bold ? "<w:b/>" : "") +
      (opts.italic ? "<w:i/>" : "") +
      '<w:color w:val="' + color + '"/>' +
      '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pBdr = opts.bottomBorder
      ? '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="142B47"/></w:pBdr>'
      : (opts.leftAccent ? '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="0F766E"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var pPr = '<w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/>' + jc + '</w:pPr>';
    var lines = String(text == null ? "" : text).split(/\r?\n/);
    var inner = lines.map(function (ln, idx) {
      return (idx > 0 ? "<w:br/>" : "") + '<w:t xml:space="preserve">' + xmlEsc(ln) + "</w:t>";
    }).join("");
    return "<w:p>" + pPr + "<w:r>" + rPr + inner + "</w:r></w:p>";
  }

  function imageXml(relId, cxEmu, cyEmu, altText, imgId) {
    var idNum = imgId || 1;
    return (
      '<w:p><w:pPr><w:spacing w:before="80" w:after="120"/><w:jc w:val="center"/></w:pPr>' +
      '<w:r><w:drawing>' +
      '<wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="' + cxEmu + '" cy="' + cyEmu + '"/>' +
      '<wp:effectExtent l="0" t="0" r="0" b="0"/>' +
      '<wp:docPr id="' + idNum + '" name="GraficoBIVEC' + idNum + '" descr="' + xmlEsc(altText || "Gráfico vocacional BIVEC") + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic>' +
      '<pic:nvPicPr><pic:cNvPr id="' + idNum + '" name="chart' + idNum + '.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + relId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cxEmu + '" cy="' + cyEmu + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
      '</pic:pic>' +
      '</a:graphicData></a:graphic>' +
      '</wp:inline>' +
      '</w:drawing></w:r></w:p>'
    );
  }

  function tableXml(headers, rows, colWidths) {
    var totalW = 9360; // ~16.5 cm inside A4 margins
    var widths = colWidths || headers.map(function () { return Math.floor(totalW / headers.length); });
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr =
      '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>' +
      '<w:tblBorders>' +
      '<w:top w:val="single" w:sz="8" w:space="0" w:color="111827"/>' +
      '<w:left w:val="none"/>' +
      '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="111827"/>' +
      '<w:right w:val="none"/>' +
      '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
      '<w:insideV w:val="none"/>' +
      '</w:tblBorders>' +
      '<w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>' +
      '</w:tblPr>';

    function cell(txt, w, isHdr) {
      return (
        '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' +
        (isHdr ? '<w:shd w:val="clear" w:color="auto" w:fill="F8F9FA"/>' : "") +
        '</w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr><w:r>' +
        '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>' +
        (isHdr ? "<w:b/>" : "") +
        '<w:color w:val="' + (isHdr ? "142B47" : "0F172A") + '"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr>' +
        '<w:t xml:space="preserve">' + xmlEsc(txt) + "</w:t></w:r></w:p></w:tc>"
      );
    }

    var trs = [];
    trs.push("<w:tr><w:trPr><w:tblHeader/></w:trPr>" + headers.map(function (h, i) { return cell(h, widths[i], true); }).join("") + "</w:tr>");
    for (var r = 0; r < rows.length; r++) {
      trs.push("<w:tr>" + rows[r].map(function (v, i) { return cell(v, widths[i], false); }).join("") + "</w:tr>");
    }
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  function wrapDocxBytes(bodyParts, docTitle, mediaList) {
    mediaList = mediaList || [];
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var docXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
      'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      "<w:body>" +
      bodyParts.join("") +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1220" w:bottom="1080" w:left="1220" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>' +
      "</w:body></w:document>";

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      "</Relationships>";

    var relItems = mediaList.map(function (m) {
      return '<Relationship Id="' + m.relId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + m.relTarget + '"/>';
    }).join("");

    var docRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + relItems + '</Relationships>';

    var coreXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + xmlEsc(docTitle || "Informe de Orientación Vocacional: BIVEC Open Lab") + "</dc:title>" +
      "<dc:creator>BIVEC Open Lab</dc:creator>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + "</dcterms:created>" +
      "</cp:coreProperties>";

    var zipEntries = [
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rootRels },
      { name: "word/document.xml", content: docXml },
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: coreXml }
    ];
    for (var i = 0; i < mediaList.length; i++) {
      zipEntries.push({ name: "word/" + mediaList[i].relTarget, content: mediaList[i].bytes });
    }
    return buildZipUint8(zipEntries);
  }

  /**
   * Build editable Word (.docx) Individual Vocational Counseling Report with embedded visual chart!
   */
  function buildVocationalReportDocxBytes(opts) {
    opts = opts || {};
    var res = opts.result;
    var country = opts.country || "MX";
    var commercialMode = Boolean(opts.commercialMode);
    var headerOrg = (opts.orgName || "").trim() || (commercialMode ? "[NOMBRE DE SU CONSULTORIO, COLEGIO O UNIVERSIDAD]" : "BIVEC Open Lab · Orientación Vocacional");
    var counselor = (opts.counselorName || "").trim() || "Autoadministrado / Profesional orientador";
    var participantLabel = (opts.participantAlias || "").trim() || "Anónimo (0 PII)";
    var includeSig = opts.includeSig !== false;
    var isBeta = (opts.itemMode === "bivec_beta") || (res && res.item_mode === "bivec_beta");
    var today = opts.dateLabel || new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

    var parts = [];
    var mediaList = [];

    parts.push(pXml(headerOrg.toUpperCase(), { bold: true, size: 18, color: "475569", before: 0, after: 40 }));
    parts.push(pXml("INFORME DE ORIENTACIÓN VOCACIONAL Y EXPLORACIÓN DE CARRERAS", { bold: true, size: 28, color: "111827", before: 20, after: 80, bottomBorder: false }));
    if (isBeta) {
      parts.push(pXml("[FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] Este informe utiliza el banco exploratorio original BIVEC-IP-30 v2.0-beta (CC BY 4.0 / CC0 1.0). No cuenta todavía con coeficientes alfa de Cronbach ni baremos poblacionales propios y no debe presentarse como el O*NET® Mini Interest Profiler.", { bold: true, size: 17, color: "111827", shade: "F8FAFC", leftAccent: true, before: 20, after: 90 }));
    }
    parts.push(pXml("Documento editable (.docx) preparado para entrega a estudiantes, familias, universidades o adultos en transición profesional. Incluye gráfico hexagonal y barras de intensidad, rutas universitarias y técnicas superiores (FP), referencias salariales en 22 países y espacio editable de entrevista.", { italic: true, size: 18, color: "475569", before: 40, after: 110 }));

    var instLabel = isBeta
      ? "BIVEC-IP-30 v2.0-beta (30 ítems originales 2026 · FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS · CC BY 4.0)"
      : "Intereses de Holland: O*NET® Mini Interest Profiler en Español (30 ítems · BIVEC-MT-03 v1.0)";

    parts.push(tableXml(
      ["Ficha de evaluación (0 PII)", "Detalle"],
      [
        ["Evaluado / Código anónimo", participantLabel],
        ["Fecha de emisión", today],
        ["Responsable / Modalidad", counselor],
        ["Instrumento base", instLabel],
        ["Código vocacional dominante", res.holland_code_3 + (res.flat_profile ? " (Perfil indiferenciado: rango ≤ 2 pts, explorar en entrevista)" : "")],
        ["País de referencia laboral", (opts.sourceMeta && opts.sourceMeta.country ? opts.sourceMeta.country : country) + " · " + (opts.sourceMeta ? opts.sourceMeta.source_name : "Fuentes oficiales")]
      ],
      [3300, 6060]
    ));

    parts.push(pXml("1. Perfil Gráfico y Puntajes de Intereses Vocacionales (Hexágono de Holland · 0 a 20 puntos)", { bold: true, size: 22, color: "142B47", before: 160, after: 60 }));

    var chartPng = renderIndividualChartPngBytes(res, opts.big5T || null);
    if (chartPng && chartPng.length > 0) {
      mediaList.push({ relId: "rIdImg1", relTarget: "media/chart1.png", bytes: chartPng });
      // 16.2 cm x 6.62 cm -> 5832000 x 2385800 EMUs
      parts.push(imageXml("rIdImg1", 5832000, 2385800, "Hexágono de Holland y barras de puntaje vocacional", 1));
    }

    var areaRows = (res.ranked_areas || []).map(function (a) {
      var level = a.score >= 15 ? "Muy alto" : (a.score >= 11 ? "Alto" : (a.score >= 6 ? "Moderado" : "Bajo"));
      return [a.rank + ".°", a.code + ": " + a.name_es, a.score + " / 20 (" + a.pct + " %)", level];
    });
    parts.push(tableXml(["Orden", "Área vocacional", "Puntaje", "Intensidad"], areaRows, [900, 3960, 2300, 2200]));
    parts.push(pXml("Nota metodológica: Los intereses vocacionales reflejan preferencia y motivación intrínseca hacia actividades laborales; NO miden aptitud cognitiva ni rendimiento académico previo.", { italic: true, size: 18, color: "475569", before: 60, after: 110 }));

    // Big Five Cross-Matrix section
    parts.push(pXml("2. Cruce Personalidad Big Five × Intereses (Persistencia y Riesgo de Desgaste)", { bold: true, size: 22, color: "142B47", before: 130, after: 70 }));
    if (res.big5_friction_diagnostics && res.big5_friction_diagnostics.length > 0) {
      res.big5_friction_diagnostics.forEach(function (d) {
        parts.push(pXml((d.type === "watch" ? "[PUNTO DE CUIDADO] " : "[FORTALEZA] ") + d.pair + ": " + d.message, { size: 19, color: "0F172A", before: 40, after: 80, leftAccent: true, shade: "F8FAFC" }));
      });
    } else if (opts.big5T) {
      parts.push(pXml("Puntajes Big Five vinculados (T, media 50): Responsabilidad C=" + opts.big5T.C + ", Reactividad Emocional N=" + opts.big5T.N + ", Apertura O=" + opts.big5T.O + ", Extraversión E=" + opts.big5T.E + ", Amabilidad A=" + opts.big5T.A + ". Perfil equilibrado sin alertas críticas de fricción con el código " + res.holland_code_3 + ".", { size: 19, color: "0F172A", before: 40, after: 90, leftAccent: true, shade: "F8FAFC" }));
    } else {
      parts.push(pXml("No se vincularon puntajes Big Five (BF-ES) en esta evaluación. Recomendación opcional: aplicar en conjunto el Test Big Five (https://somosbivec.com/test-big-five-es/) para valorar Responsabilidad (factor protector contra deserción universitaria) y Estabilidad Emocional" + (isBeta ? "." : " (Rounds et al., 2016)."), { size: 19, color: "334155", before: 40, after: 100 }));
    }

    // Top career matches & official labor market data (Dual University + Técnico Superior/FP + AI Complementarity v2.0)
    parts.push(pXml("3. Familias de Carreras con Mayor Afinidad (Rutas Universitaria y Técnico Superior / FP)", { bold: true, size: 22, color: "142B47", before: 130, after: 70 }));
    var matchList = (opts.enrichedMatches && opts.enrichedMatches.length) ? opts.enrichedMatches : (res.top_career_matches || []);
    if (matchList[0] && matchList[0].has_integrated) {
      parts.push(pXml("Fórmula abierta de ajuste integral aplicada: " + matchList[0].formula_label + " (se muestra tanto el ajuste integral como el ajuste puro RIASEC).", { italic: true, size: 17, color: "475569", before: 0, after: 60 }));
    }
    var careerRows = matchList.slice(0, 6).map(function (m, idx) {
      var lm = (m.labor_markets && (m.labor_markets[country] || m.labor_markets.INT)) || null;
      var salTxt = "Consultar fuente nacional";
      var empTxt = "-";
      if (lm) {
        if (lm.license_nc && (commercialMode || opts.omitNonCommercialLabor)) {
          salTxt = "Ver mifuturo.cl (licencia SIES CC BY-NC omitida en versión comercial/paga)";
          empTxt = "Consulta directa gratuita";
        } else {
          salTxt = lm.salary_display || salTxt;
          empTxt = lm.employability || empTxt;
        }
      }
      var fitTxt = m.has_integrated
        ? ("Integral " + m.fit_total_pct + " % | RIASEC " + m.fit_riasec_pct + " % (" + m.riasec_primary + ")")
        : (m.fit_pct + " % (" + m.riasec_primary + ")");
      var fpLine = (m.fp_technical_tracks && m.fp_technical_tracks.length) ? (" | FP/Técnico: " + m.fp_technical_tracks.slice(0, 2).join(", ")) : "";
      var aiLine = (m.ai_tier_obj && m.ai_tier_obj.short) ? (" | IA: " + m.ai_tier_obj.short) : "";
      return [
        (idx + 1) + ". " + m.name_es + " (CINE-F " + m.cine_f_2013 + ")" + fpLine + aiLine,
        fitTxt,
        salTxt,
        empTxt
      ];
    });
    parts.push(tableXml(["Familia profesional / rutas (Univ. + FP/Técnico)", "Afinidad", "Referencia salarial", "Empleabilidad / demanda"], careerRows, [3500, 1660, 2200, 2000]));

    if (opts.sourceMeta) {
      parts.push(pXml("Fuente laboral (" + opts.sourceMeta.country + "): " + opts.sourceMeta.source_name + " (" + opts.sourceMeta.reference_year + "). " + opts.sourceMeta.caveat + " URL: " + opts.sourceMeta.source_url, { italic: true, size: 17, color: "475569", before: 60, after: 110 }));
    }

    // Editable clinician interview & action plan section
    parts.push(pXml("4. Síntesis de Entrevista y Plan de Exploración (Espacio Editable)", { bold: true, size: 22, color: "142B47", before: 130, after: 70 }));
    parts.push(pXml("• Viabilidad económica, becas y preferencias geográficas: [Completar tras la entrevista]", { size: 19, before: 30, after: 55 }));
    parts.push(pXml("• Fortalezas académicas, experiencia previa y hábitos de estudio: [Completar]", { size: 19, before: 30, after: 55 }));
    parts.push(pXml("• Plan de acción recomendado (próximos 30 días): [1. Comparar mallas curriculares de las 3 carreras principales; 2. Conversar con 1 profesional en ejercicio; 3. Evaluar modalidad universitaria o técnica superior]", { size: 19, before: 30, after: 110 }));

    if (includeSig) {
      parts.push(pXml("Firma del profesional / responsable: ______________________________    Fecha: " + today, { size: 19, color: "142B47", before: 110, after: 130 }));
    }

    // Mandatory Attribution & APA 7 (strictly isolated between O*NET and BIVEC-IP-30 beta!)
    if (isBeta) {
      parts.push(pXml("Licencia abierta y estado de calibración (BIVEC-IP-30 v2.0-beta)", { bold: true, size: 18, color: "475569", before: 100, after: 40 }));
      parts.push(pXml("Los 30 reactivos exploratorios de BIVEC-IP-30 v2.0-beta son obra original de BIVEC Open Lab bajo licencia abierta CC BY 4.0 / CC0 1.0 (sin relación ni aval de USDOL/ETA). Estado actual: FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS; no deben atribuirse a este banco los coeficientes psicométricos del O*NET® Mini-IP.", { size: 16, color: "475569", before: 20, after: 45 }));
    } else {
      if (!commercialMode) {
        parts.push(pXml("Atribución oficial y cita APA 7 (USDOL/ETA & BIVEC Open Lab)", { bold: true, size: 18, color: "475569", before: 100, after: 40 }));
      } else {
        parts.push(pXml("Atribución de licencia obligatoria (USDOL/ETA)", { bold: true, size: 18, color: "475569", before: 100, after: 40 }));
      }
      parts.push(pXml(res.usdol_attribution || "Esta herramienta incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License (https://www.onetcenter.org/license_tools.html). O*NET® es una marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado ni respaldado las extensiones de BIVEC Open Lab.", { size: 16, color: "475569", before: 20, after: 45 }));
      if (!commercialMode) {
        parts.push(pXml("Cita APA 7: Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (O*NET® Mini-IP, 30 ítems), Matriz Personalidad Big Five y Crosswalk Laboral en 22 Países (Manual Técnico BIVEC-MT-03, v1.0). BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/", { size: 16, color: "475569", before: 15, after: 30 }));
      }
    }

    return wrapDocxBytes(parts, "Informe Vocacional Editable: " + participantLabel, mediaList);
  }

  function downloadVocationalReportDocx(opts) {
    var bytes = buildVocationalReportDocxBytes(opts);
    var safeAlias = String(opts.participantAlias || "Individual").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 32) || "Individual";
    triggerDownload(bytes, "Informe_Vocacional_" + safeAlias + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  function computeCohortStats(records) {
    var valid = (records || []).filter(function (r) { return !r.quarantine; });
    var useList = valid.length ? valid : (records || []);
    var n = useList.length;
    var means = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var sds = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var domCounts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var careerCounts = {};

    if (n > 0) {
      RIASEC_ORDER.forEach(function (k) {
        var vals = useList.map(function (r) { return Number((r.result && r.result.scores && r.result.scores[k]) || 0); });
        var m = vals.reduce(function (a, b) { return a + b; }, 0) / n;
        var v = n > 1 ? vals.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (n - 1) : 0;
        means[k] = m;
        sds[k] = Math.sqrt(Math.max(0, v));
      });
      useList.forEach(function (r) {
        var pa = r.result && r.result.primary_area;
        if (pa && domCounts[pa] != null) domCounts[pa]++;
        var topObj = (r.enrichedMatches && r.enrichedMatches[0]) ? r.enrichedMatches[0] : ((r.result && r.result.top_career_matches && r.result.top_career_matches[0]) ? r.result.top_career_matches[0] : null);
        var top1 = topObj ? topObj.name_es : "";
        if (top1) careerCounts[top1] = (careerCounts[top1] || 0) + 1;
      });
    }
    var topCareers = Object.keys(careerCounts).map(function (name) {
      return { name: name, count: careerCounts[name], pct: n > 0 ? Math.round((careerCounts[name] / n) * 100) : 0 };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 6);

    return {
      totalN: (records || []).length,
      validN: valid.length,
      flaggedN: Math.max(0, (records || []).length - valid.length),
      means: means,
      sds: sds,
      domCounts: domCounts,
      topCareers: topCareers
    };
  }

  /**
   * Build Group / Cohort Executive Word Report (.docx) with embedded Group Chart PNG!
   */
  function buildGroupExecutiveDocxBytes(opts) {
    opts = opts || {};
    var records = opts.records || [];
    var stats = computeCohortStats(records);
    var groupTitle = (opts.groupTitle || opts.courseCode || "Evaluación Grupal Vocacional").trim();
    var orgName = (opts.orgName || "").trim() || "BIVEC Open Lab · Informe Grupal Vocacional";
    var counselor = (opts.counselorName || "").trim() || "Coordinación / Orientación";
    var country = opts.country || "MX";
    var isBeta = (opts.itemMode === "bivec_beta") || records.some(function (r) { return r && (r.itemMode === "bivec_beta" || (r.result && r.result.item_mode === "bivec_beta")); });
    var today = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

    var parts = [];
    var mediaList = [];

    parts.push(pXml(orgName.toUpperCase(), { bold: true, size: 18, color: "475569", before: 0, after: 40 }));
    parts.push(pXml("INFORME EJECUTIVO GRUPAL DE ORIENTACIÓN VOCACIONAL (HOLLAND RIASEC)", { bold: true, size: 26, color: "111827", before: 20, after: 80, bottomBorder: false }));
    if (isBeta) {
      parts.push(pXml("[FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] Cohorte aplicada con el banco original BIVEC-IP-30 v2.0-beta (CC BY 4.0 / CC0 1.0). No atribuir propiedades psicométricas de O*NET® Mini-IP.", { bold: true, size: 17, color: "111827", shade: "F8FAFC", leftAccent: true, before: 10, after: 75 }));
    }

    parts.push(tableXml(
      ["Indicador del estudio / cohorte", "Registro"],
      [
        ["Grupo / Estudio", groupTitle],
        ["Responsable", counselor],
        ["Fecha de corte", today],
        ["Participantes evaluados", stats.totalN + " totales · " + stats.validN + " protocolos válidos" + (stats.flaggedN > 0 ? " (" + stats.flaggedN + " con alerta de revisión)" : " (100 % válidos)")],
        ["Instrumento", isBeta ? "BIVEC-IP-30 v2.0-beta (30 ítems originales · FASE DE CALIBRACIÓN · CC BY 4.0)" : "O*NET® Mini Interest Profiler en Español (30 ítems, escala 0–4 · BIVEC-MT-03 v1.0)"],
        ["País de referencia laboral", (opts.sourceMeta && opts.sourceMeta.country ? opts.sourceMeta.country : country)]
      ],
      [3300, 6060]
    ));

    parts.push(pXml("1. Distribución Gráfica Grupal por Área de Holland", { bold: true, size: 22, color: "142B47", before: 150, after: 60 }));
    var grpPng = renderGroupChartPngBytes(stats, groupTitle);
    if (grpPng && grpPng.length > 0) {
      mediaList.push({ relId: "rIdImg1", relTarget: "media/group_chart1.png", bytes: grpPng });
      parts.push(imageXml("rIdImg1", 5832000, 2209000, "Gráfico grupal de promedios y áreas dominantes de Holland", 1));
    }

    var statRows = RIASEC_ORDER.map(function (k) {
      var cnt = stats.domCounts[k] || 0;
      var pct = stats.validN > 0 ? ((cnt / stats.validN) * 100).toFixed(1).replace(".", ",") + " %" : "0,0 %";
      return [
        k + ": " + RIASEC_NAMES[k],
        stats.means[k].toFixed(2).replace(".", ",") + " / 20",
        stats.sds[k].toFixed(2).replace(".", ","),
        cnt + " (" + pct + ")"
      ];
    });
    parts.push(tableXml(["Área vocacional (RIASEC)", "Media grupal (M)", "Desv. Estándar (DE)", "Área #1 dominante (n y %)"], statRows, [2960, 2000, 2000, 2400]));

    if (stats.topCareers.length > 0) {
      parts.push(pXml("2. Familias Profesionales con Mayor Frecuencia como Opción #1 en el Grupo", { bold: true, size: 22, color: "142B47", before: 150, after: 60 }));
      var topCarRows = stats.topCareers.map(function (c, i) {
        return [(i + 1) + ".°", c.name, c.count + " participantes", c.pct + " % del grupo"];
      });
      parts.push(tableXml(["Orden", "Familia de carreras (CINE-F)", "Frecuencia", "Porcentaje"], topCarRows, [900, 4660, 1900, 1900]));
    }

    parts.push(pXml("3. Listado Consolidado de Participantes (Códigos Anónimos 0-PII)", { bold: true, size: 22, color: "142B47", before: 150, after: 60 }));
    var rosterRows = records.slice(0, 250).map(function (rec, i) {
      var top1 = (rec.enrichedMatches && rec.enrichedMatches[0])
        ? rec.enrichedMatches[0]
        : ((rec.result && rec.result.top_career_matches && rec.result.top_career_matches[0]) ? rec.result.top_career_matches[0] : { name_es: "-", fit_pct: 0 });
      var fitVal = top1.fit_total_pct != null ? top1.fit_total_pct : top1.fit_pct;
      var sc = (rec.result && rec.result.scores) || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
      return [
        String(rec.alias || ("P-" + (i + 1))),
        (rec.result ? rec.result.holland_code_3 : "-") + (rec.quarantine ? " *" : ""),
        sc.R + "-" + sc.I + "-" + sc.A + "-" + sc.S + "-" + sc.E + "-" + sc.C,
        top1.name_es + " (" + fitVal + " %)"
      ];
    });
    parts.push(tableXml(["Código / Alias", "Holland", "R-I-A-S-E-C", "Familia profesional #1"], rosterRows, [1800, 1460, 2100, 4000]));

    parts.push(pXml("4. Nota Metodológica y Cita APA 7 Lista para Tesis o Memoria Institucional", { bold: true, size: 20, color: "142B47", before: 140, after: 50 }));
    if (isBeta) {
      parts.push(pXml("Para la evaluación exploratoria de intereses vocacionales se aplicó el banco original BIVEC-IP-30 v2.0-beta (30 reactivos en escala Likert 0–4; licencia CC BY 4.0 / CC0 1.0, fase de calibración abierta sin baremos empíricos propios). Se evaluaron N = " + stats.totalN + " participantes, obteniéndose n = " + stats.validN + " protocolos válidos.", { italic: true, size: 18, color: "334155", before: 20, after: 70, leftAccent: true, shade: "F8FAFC" }));
      parts.push(pXml("Referencias APA 7: Holland, J. L. (1997). Making vocational choices (3rd ed.). PAR. | Imbaquingo Castro, J. A. (2026). Banco exploratorio BIVEC-IP-30 v2.0-beta de intereses RIASEC en español. BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/", { size: 16, color: "475569", before: 20, after: 40 }));
    } else {
      parts.push(pXml("Para la evaluación de intereses vocacionales se aplicó el O*NET® Mini Interest Profiler en español (30 reactivos, escala Likert 0–4; Rounds et al., 2016), fundamentado en el modelo hexagonal de Holland (1997), bajo el protocolo abierto BIVEC-MT-03 v1.0 (Imbaquingo Castro, 2026). Se evaluaron N = " + stats.totalN + " participantes, obteniéndose n = " + stats.validN + " protocolos válidos tras el control automático de calidad de respuesta.", { italic: true, size: 18, color: "334155", before: 20, after: 70, leftAccent: true, shade: "F8FAFC" }));
      parts.push(pXml("Atribución de licencia obligatoria (USDOL/ETA): Esta herramienta incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License (https://www.onetcenter.org/license_tools.html). O*NET® es una marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado ni respaldado las extensiones de BIVEC Open Lab.", { size: 16, color: "475569", before: 20, after: 45 }));
      parts.push(pXml("Referencias APA 7: Holland, J. L. (1997). Making vocational choices (3rd ed.). PAR. | Rounds, J., et al. (2016). Development of an O*NET Mini Interest Profiler (Mini-IP). USDOL/ETA. | Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (Manual Técnico BIVEC-MT-03, v1.0). BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/", { size: 16, color: "475569", before: 15, after: 40 }));
    }

    return wrapDocxBytes(parts, "Informe Grupal Vocacional: " + groupTitle, mediaList);
  }

  // El informe común de BIVEC (shared/bivec-informe.js) da el diseño del grupo y el de cada persona.
  function modeloGrupo(opts) {
    var records = opts.records || [], st = computeCohortStats(records);
    var isBeta = opts.itemMode === "bivec_beta" || records.some(function (r) { return r && (r.itemMode === "bivec_beta" || (r.result && r.result.item_mode === "bivec_beta")); });
    var r0 = (records.filter(function (r) { return r.result && r.result.usdol_attribution; })[0] || {}).result;
    return global.BivecInforme.modelos.grupoVoc({
      titulo: String(opts.groupTitle || opts.courseCode || "").trim(), codigo: opts.courseCode, fecha: new Date().toLocaleDateString("es-EC"), pais: opts.country, evaluador: opts.counselorName, centro: opts.orgName, st: st,
      metodo: isBeta ? "Se aplicó el banco exploratorio BIVEC-IP-30 v2.0-beta (30 actividades, de 0 a 4), en fase de calibración y sin baremos propios. No corresponde atribuirle las propiedades del O*NET Mini-IP." : "Se aplicó el O*NET Mini Interest Profiler en español (30 actividades, de 0 a 4; Rounds et al., 2016), basado en el modelo de Holland (1997). Cada área va de 0 a 20 puntos.",
      atrib: isBeta ? "" : (r0 ? r0.usdol_attribution : "Incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License. O*NET® es una marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado, avalado ni probado estas modificaciones."),
      ref: isBeta ? "Referencias: Holland, J. L. (1997). Making vocational choices (3rd ed.). PAR. Imbaquingo Castro, J. A. (2026). Banco exploratorio BIVEC-IP-30 v2.0-beta de intereses RIASEC en español. BIVEC Open Lab." : "Referencias: Holland, J. L. (1997). Making vocational choices (3rd ed.). PAR. Rounds, J., et al. (2016). Development of an O*NET Mini Interest Profiler (Mini-IP). National Center for O*NET Development. Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (Manual BIVEC-MT-03, v1.0). BIVEC Open Lab.",
      lista: records.slice(0, 250).map(function (rec, i) { var r = rec.result || {}, sc = r.scores || {}, t1 = (rec.enrichedMatches && rec.enrichedMatches[0]) || (r.top_career_matches && r.top_career_matches[0]) || null; return [String(rec.alias || "P-" + (i + 1)) + (rec.quarantine ? " *" : ""), r.flat_profile ? "Sin preferencia" : (r.holland_code_3 || "—"), RIASEC_ORDER.map(function (k) { return sc[k] == null ? "—" : sc[k]; }).join(", "), t1 ? t1.name_es + " (" + (t1.fit_total_pct != null ? t1.fit_total_pct : t1.fit_pct) + " %)" : "—"]; })
    });
  }
  function modeloPersona(rec, idx, opts) {
    var r = rec.result, src = opts.sourceMeta || {}, L = (rec.enrichedMatches && rec.enrichedMatches.length ? rec.enrichedMatches : r.top_career_matches || []).slice(0, 6), c = opts.country || "INT";
    return global.BivecInforme.modelos.voc({
      areas: r.ranked_areas, holland: r.holland_code_3, plano: r.flat_profile, beta: (rec.itemMode || r.item_mode) === "bivec_beta", atrib: r.usdol_attribution,
      carreras: L.map(function (m) { var lm = (m.labor_markets && (m.labor_markets[c] || m.labor_markets.INT)) || {}; return { n: m.name_es, af: m.has_integrated ? m.fit_total_pct : m.fit_pct, uni: (m.university_tracks || []).slice(0, 3).join(", "), tec: (m.fp_technical_tracks || []).slice(0, 2).join(", "), sal: lm.license_nc && (opts.commercialMode || opts.omitNonCommercialLabor) ? "Consultar mifuturo.cl" : (lm.salary_display || "—") }; }),
      fuente: src.source_name ? "Referencia salarial: " + src.source_name + " (" + src.reference_year + ")." : "",
      nombre: rec.alias || "P-" + (idx + 1), evaluador: opts.counselorName, centro: opts.orgName, fecha: rec.ts ? new Date(rec.ts).toLocaleDateString("es-EC") : new Date().toLocaleDateString("es-EC"), pais: c
    });
  }

  function downloadGroupExecutiveDocx(opts) {
    if (global.BivecInforme) return global.BivecInforme.abrir(modeloGrupo(opts), { pro: Boolean(opts.pro), wordLibre: true, alPagar: opts.alPagar, aviso: opts.aviso });
    var bytes = buildGroupExecutiveDocxBytes(opts);
    var safeCode = String(opts.courseCode || opts.groupTitle || "Grupo").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 32) || "Grupo";
    triggerDownload(bytes, "Informe_Grupal_Vocacional_" + safeCode + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  /**
   * Build 1-click Bulk Group / Classroom ZIP:
   *  - 00_Informe_Grupal_Ejecutivo.docx (with embedded group charts!)
   *  - Cohort summary CSV (UTF-8 BOM for Excel + Jamovi + R)
   *  - Nota_Metodologica_y_Cita_APA7.txt
   *  - SPSS scoring syntax (.sps)
   *  - Individual editable .docx report (with embedded Holland Hexagon + Bars chart!) for EVERY participant!
   */
  async function buildClassroomBulkZipBytes(opts) {
    opts = opts || {};
    var records = opts.records || [];
    if (!records.length) return null;
    var courseCode = String(opts.courseCode || "GRUPO_0PII").replace(/[^A-Za-z0-9_-]/g, "_");
    var country = opts.country || "MX";
    var entries = [];

    // 0. Group Executive Word Report (.docx with embedded group chart!)
    var isBetaZip = (opts.itemMode === "bivec_beta") || records.some(function (r) { return r && (r.itemMode === "bivec_beta" || (r.result && r.result.item_mode === "bivec_beta")); });
    var INF = global.BivecInforme, execBytes = INF ? await INF.bytesWord(modeloGrupo(Object.assign({}, opts, { courseCode: courseCode, country: country })), { pro: opts.pro }) : buildGroupExecutiveDocxBytes({
      records: records,
      courseCode: courseCode,
      groupTitle: opts.groupTitle || courseCode,
      country: country,
      itemMode: isBetaZip ? "bivec_beta" : "onet",
      orgName: opts.orgName,
      counselorName: opts.counselorName,
      sourceMeta: opts.sourceMeta
    });
    entries.push({ name: "00_Informe_Grupal_Ejecutivo_" + courseCode + ".docx", content: execBytes });

    // 1. Cohort CSV (UTF-8 BOM)
    var hasBig5 = records.some(function (r) { return r && r.big5T; });
    var csvHeaders = ["estudio_curso", "codigo_participante", "ola_t1_t2", "banco_items", "triaje_dece", "fecha_utc", "estado_validez", "duracion_seg", "codigo_holland_3", "R", "I", "A", "S", "E", "C", "perfil_plano", "carrera_top_1", "afinidad_1_pct"];
    if (hasBig5) csvHeaders = csvHeaders.concat(["BigFive_T_N", "BigFive_T_E", "BigFive_T_O", "BigFive_T_A", "BigFive_T_C"]);
    for (var q = 1; q <= 30; q++) csvHeaders.push("IP" + (q < 10 ? "0" + q : q));
    var csvLines = [csvHeaders.join(",")];

    for (var idx = 0; idx < records.length; idx++) {
      var rec = records[idx];
      if (opts.avance) opts.avance(idx + 1, records.length);
      var top1 = (rec.enrichedMatches && rec.enrichedMatches[0]) ? rec.enrichedMatches[0] : ((rec.result.top_career_matches && rec.result.top_career_matches[0]) ? rec.result.top_career_matches[0] : { name_es: "", fit_pct: 0 });
      var fit1 = top1.fit_total_pct != null ? top1.fit_total_pct : top1.fit_pct;
      var recMode = (rec.itemMode || (rec.result && rec.result.item_mode) || "onet");
      var row = [
        csvSafe(courseCode),
        csvSafe(rec.alias || ("P-" + (idx + 1))),
        csvSafe(rec.wave || "T1"),
        csvSafe(recMode),
        csvSafe((rec.triage && rec.triage.level) ? rec.triage.level : "VERDE"),
        csvSafe(rec.ts || ""),
        rec.quarantine ? "revisar" : "valido",
        rec.duration_sec != null ? rec.duration_sec : (rec.result.duration_sec || ""),
        rec.result.holland_code_3,
        rec.result.scores.R, rec.result.scores.I, rec.result.scores.A,
        rec.result.scores.S, rec.result.scores.E, rec.result.scores.C,
        rec.result.flat_profile ? 1 : 0,
        csvSafe(top1.name_es || ""),
        fit1
      ];
      if (hasBig5) {
        var b = rec.big5T;
        row = row.concat(b ? [b.N, b.E, b.O, b.A, b.C] : ["", "", "", "", ""]);
      }
      row = row.concat(rec.responses || []);
      csvLines.push(row.join(","));

      // Individual editable .docx with embedded chart inside informes_word_editables/
      var docBytes = INF ? await INF.bytesWord(modeloPersona(rec, idx, Object.assign({}, opts, { country: country })), { pro: opts.pro }) : buildVocationalReportDocxBytes({
        result: rec.result,
        enrichedMatches: rec.enrichedMatches || null,
        itemMode: recMode,
        big5T: rec.big5T || null,
        country: country,
        commercialMode: Boolean(opts.commercialMode),
        omitNonCommercialLabor: Boolean(opts.omitNonCommercialLabor || opts.commercialMode),
        orgName: opts.orgName,
        counselorName: opts.counselorName,
        participantAlias: (rec.alias || ("P-" + (idx + 1))) + " (" + courseCode + ")",
        sourceMeta: opts.sourceMeta
      });
      var safeA = String(rec.alias || ("P_" + (idx + 1))).replace(/[^A-Za-z0-9_-]/g, "_") || ("P_" + (idx + 1));
      entries.push({ name: "informes_word_editables/Informe_" + (idx + 1) + "_" + safeA + ".docx", content: docBytes });
    }

    entries.splice(1, 0, { name: "Base_Datos_" + courseCode + "_Excel_SPSS_Jamovi.csv", content: "\uFEFF" + csvLines.join("\r\n") });
    var spsName = isBetaZip ? "BIVEC_Sintaxis_BIVEC_IP30_Beta_SPSS.sps" : "BIVEC_Sintaxis_Holland_MiniIP_SPSS.sps";
    var spsHeader = isBetaZip
      ? "* BIVEC Open Lab: Sintaxis SPSS para BIVEC-IP-30 v2.0-beta (30 ítems originales, 0-4).\r\n" +
        "* [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] · Licencia abierta CC BY 4.0 / CC0 1.0 (sin aval de USDOL/ETA).\r\n" +
        "* Regla de prorrateo (máx. 1 omisión por escala): MEAN.4(...) * 5.\r\n"
      : "* BIVEC Open Lab: Sintaxis SPSS para O*NET Mini-IP en Español (30 ítems, 0-4).\r\n" +
        "* Fuente oficial de ítems: USDOL/ETA (O*NET Tools Developer License) · Protocolo BIVEC-MT-03 v1.0.\r\n" +
        "* Regla oficial de prorrateo (máx. 1 omisión por escala): MEAN.4(...) * 5.\r\n";
    entries.push({
      name: spsName,
      content:
        spsHeader +
        "COMPUTE R_Realista = RND(MEAN.4(IP01, IP07, IP13, IP19, IP25) * 5).\r\n" +
        "COMPUTE I_Investigativo = RND(MEAN.4(IP02, IP08, IP14, IP20, IP26) * 5).\r\n" +
        "COMPUTE A_Artistico = RND(MEAN.4(IP03, IP09, IP15, IP21, IP27) * 5).\r\n" +
        "COMPUTE S_Social = RND(MEAN.4(IP04, IP10, IP16, IP22, IP28) * 5).\r\n" +
        "COMPUTE E_Empresarial = RND(MEAN.4(IP05, IP11, IP17, IP23, IP29) * 5).\r\n" +
        "COMPUTE C_Convencional = RND(MEAN.4(IP06, IP12, IP18, IP24, IP30) * 5).\r\n" +
        "EXECUTE.\r\n" +
        "DESCRIPTIVES VARIABLES=R_Realista I_Investigativo A_Artistico S_Social E_Empresarial C_Convencional /STATISTICS=MEAN STDDEV MIN MAX.\r\n" +
        "RELIABILITY /VARIABLES=IP01 IP07 IP13 IP19 IP25 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP02 IP08 IP14 IP20 IP26 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP03 IP09 IP15 IP21 IP27 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP04 IP10 IP16 IP22 IP28 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP05 IP11 IP17 IP23 IP29 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP06 IP12 IP18 IP24 IP30 /MODEL=ALPHA.\r\n"
    });

    var stats = computeCohortStats(records);
    var notaTxt = isBetaZip
      ? "NOTA METODOLOGICA Y REFERENCIAS APA 7: BIVEC OPEN LAB (BIVEC-IP-30 v2.0-beta)\r\n" +
        "==============================================================================\r\n\r\n" +
        "1. INSTRUMENTO [FASE DE CALIBRACION · SIN BAREMOS EMPIRICOS PROPIOS]:\r\n" +
        "Para la exploracion de intereses vocacionales se aplico el banco abierto original BIVEC-IP-30 v2.0-beta (30 reactivos contemporaneos en escala Likert 0-4, licencia CC BY 4.0 / CC0 1.0), fundamentado en el modelo hexagonal RIASEC de Holland (1997). Este banco se encuentra en fase de calibracion abierta sin baremos empiricos propios y no hereda las propiedades psicometricas ni la atribucion de instrumentos de terceros.\r\n\r\n" +
        "2. MUESTRA DEPURADA:\r\n" +
        "Participantes registrados: N = " + stats.totalN + " | Protocolos validos: n = " + stats.validN + " | Alertas de validez: k = " + stats.flaggedN + "\r\n\r\n" +
        "3. REFERENCIAS (APA 7):\r\n" +
        "- Holland, J. L. (1997). Making vocational choices: A theory of vocational personalities and work environments (3rd ed.). Psychological Assessment Resources.\r\n" +
        "- Imbaquingo Castro, J. A. (2026). Banco exploratorio BIVEC-IP-30 v2.0-beta de intereses RIASEC en espanol (CC BY 4.0 / CC0 1.0). BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/\r\n"
      : "NOTA METODOLOGICA Y REFERENCIAS APA 7: BIVEC OPEN LAB (BIVEC-MT-03 v1.0)\r\n" +
        "=========================================================================\r\n\r\n" +
        "1. INSTRUMENTO (PARA CAPITULO DE METODO):\r\n" +
        "Para la evaluacion de intereses vocacionales se aplico el O*NET Mini Interest Profiler en su version oficial en espanol (Rounds et al., 2016), fundamentado en el modelo hexagonal de Holland (1997; dimensiones Realista, Investigativa, Artistica, Social, Empresarial y Convencional), compuesto por 30 reactivos en escala Likert de 5 puntos (0 a 4). La calificacion deterministica (0-20 por escala), el mapeo ocupacional CINE-F/CIUO-08 y los controles de calidad de respuesta siguieron el manual tecnico BIVEC-MT-03 v1.0 (Imbaquingo Castro, 2026).\r\n\r\n" +
        "2. MUESTRA DEPURADA:\r\n" +
        "Participantes registrados: N = " + stats.totalN + " | Protocolos validos: n = " + stats.validN + " | Alertas de validez: k = " + stats.flaggedN + "\r\n\r\n" +
        "3. REFERENCIAS (APA 7):\r\n" +
        "- Holland, J. L. (1997). Making vocational choices: A theory of vocational personalities and work environments (3rd ed.). Psychological Assessment Resources.\r\n" +
        "- Imbaquingo Castro, J. A. (2026). Orientacion Vocacional de Holland en Espanol (O*NET Mini-IP, 30 items), Matriz Personalidad Big Five y Crosswalk Laboral en 22 Paises (Manual Tecnico BIVEC-MT-03, Version 1.0). BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/\r\n" +
        "- Rounds, J., Wee, C. J. M., Cao, M., Song, Q. C., & Lewis, P. (2016). Development of an O*NET Mini Interest Profiler (Mini-IP) for mobile devices: Psychometric characteristics. National Center for O*NET Development, U.S. Department of Labor.\r\n";
    entries.push({ name: "Nota_Metodologica_y_Cita_APA7.txt", content: notaTxt });

    return buildZipUint8(entries);
  }

  async function downloadClassroomBulkZip(opts) {
    opts = opts || {};
    var zipBytes = await buildClassroomBulkZipBytes(opts);
    if (!zipBytes) return;
    var courseCode = String(opts.courseCode || "GRUPO_0PII").replace(/[^A-Za-z0-9_-]/g, "_");
    triggerDownload(zipBytes, "BIVEC_Vocacional_" + courseCode + "_Informes_Word_y_Base.zip", "application/zip");
  }

  /**
   * Turnkey Parental Consent + Minor Assent .docx for Schools & Counselors across ALL 22 jurisdictions
   */
  function buildMinorConsentDocxBytes(opts) {
    opts = opts || {};
    var countryCode = String(opts.country || "MX").toUpperCase();
    var isBeta = opts.itemMode === "bivec_beta";
    var orgName = (opts.orgName || "[NOMBRE DE LA INSTITUCIÓN EDUCATIVA / COLEGIO / PREPARATORIA]").trim();
    var unitMap = {
      MX: { unit: "Departamento de Orientación Educativa y Tutoría", law: "Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP DOF 2025 · SABG)" },
      ES: { unit: "Departamento de Orientación Educativa", law: "Reglamento General de Protección de Datos (RGPD Art. 8) y LOPDGDD (LO 3/2018, Art. 7)" },
      US: { unit: "School Counseling & Career Guidance Office", law: "Family Educational Rights and Privacy Act (FERPA, 20 U.S.C. § 1232g), PPRA y estándares éticos APA/ASCA" },
      CO: { unit: "Servicio de Orientación Escolar / Psicoorientación", law: "Ley Estatutaria 1581 de 2012 (Art. 7) y Decreto 1377 de 2013 (Art. 12: interés superior del menor)" },
      PE: { unit: "Departamento Psicopedagógico / Tutoría y Orientación Educativa (TOE)", law: "Ley N.° 29733 de Protección de Datos Personales y Reglamento D.S. 016-2024-JUS" },
      CL: { unit: "Unidad de Orientación Vocacional y Convivencia Escolar", law: "Ley N.° 19.628 y reforma Ley N.° 21.719 de Protección de Datos Personales" },
      AR: { unit: "Equipo de Orientación Escolar (EOE) / Gabinete Psicopedagógico", law: "Ley N.° 25.326 de Protección de los Datos Personales y Ley N.° 26.061 de Protección Integral" },
      EC: { unit: "Departamento de Orientación Estudiantil / DECE", law: "Ley Orgánica de Protección de Datos Personales (LOPDP, Art. 21: datos de niñas, niños y adolescentes)" },
      UY: { unit: "Departamento de Orientación Vocacional y Psicopedagógica", law: "Ley N.° 18.331 de Protección de Datos Personales (URCDP)" },
      CR: { unit: "Departamento de Orientación Educativa y Vocacional", law: "Ley N.° 8968 de Protección de la Persona frente al Tratamiento de sus Datos Personales (PRODHAB)" },
      PA: { unit: "Gabinete Psicopedagógico y de Orientación", law: "Ley N.° 81 de 2019 sobre Protección de Datos Personales (ANTAI)" },
      PR: { unit: "Oficina de Consejería Escolar y Orientación Vocacional", law: "FERPA (20 U.S.C. § 1232g), PPRA y normativa del Departamento de Educación" },
      DO: { unit: "Unidad de Orientación y Psicología", law: "Ley N.° 172-13 sobre Protección de Datos de Carácter Personal y Código del Menor (Ley 136-03)" },
      GT: { unit: "Departamento de Orientación Vocacional y Psicopedagogía", law: "Ley de Protección Integral de la Niñez y Adolescencia (Dto. 27-2003) y principios de privacidad educativa" },
      SV: { unit: "Unidad de Orientación Educativa y Vocacional", law: "Ley de Protección de Datos Personales (2024) y Ley Crecer Juntos" },
      HN: { unit: "Departamento de Orientación Educativa", law: "Código de la Niñez y la Adolescencia y garantías constitucionales de habeas data" },
      NI: { unit: "Consejería Escolar y Orientación Vocacional", law: "Ley N.° 787 de Protección de Datos Personales" },
      BO: { unit: "Gabinete de Orientación Vocacional y Psicopedagogía", law: "Código Niña, Niño y Adolescente (Ley N.° 548) y garantías de confidencialidad educativa" },
      PY: { unit: "Servicio de Orientación Educacional y Vocacional", law: "Ley N.° 6534/20 de Protección de Datos y Código de la Niñez y la Adolescencia" },
      VE: { unit: "Servicio de Orientación Escolar y Vocacional", law: "LOPNNA y principios éticos internacionales de confidencialidad psicopedagógica" },
      CU: { unit: "Gabinete de Orientación Profesional y Psicopedagógica", law: "Ley N.° 149 de Protección de Datos Personales" },
      GQ: { unit: "Servicio de Orientación Escolar y Psicopedagógica", law: "Ley N.° 1/2016 de Protección de Datos Personales de Guinea Ecuatorial y principios éticos internacionales de protección de menores" }
    };
    var meta = unitMap[countryCode] || {
      unit: "Departamento de Orientación Vocacional y Psicopedagogía",
      law: "normativa nacional de protección de datos de menores, Declaración de Helsinki y pautas éticas ITC"
    };

    var parts = [
      pXml(orgName.toUpperCase(), { bold: true, size: 18, color: "475569", before: 0, after: 40 }),
      pXml("CONSENTIMIENTO INFORMADO DE REPRESENTANTES LEGALES Y ASENTIMIENTO DEL ESTUDIANTE", { bold: true, size: 24, color: "111827", before: 20, after: 80, bottomBorder: false }),
      pXml("Actividad: Orientación Vocacional y Exploración Profesional (Modo Aula 0-PII)", { bold: true, size: 20, color: "0F766E", before: 40, after: 100 }),
      pXml("1. Propósito de la actividad: El " + meta.unit + " aplicará el Perfil de Intereses Vocacionales de Holland (" + (isBeta ? "banco exploratorio abierto BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS], licencia CC BY 4.0 / CC0 1.0" : "versión oficial en español O*NET® Mini-IP") + ", 30 preguntas sobre preferencias de actividades, duración aproximada de 4 minutos) como apoyo educativo para orientar la elección de formación técnica o carrera universitaria. Esta actividad NO es un diagnóstico clínico, médico ni de inteligencia.", { size: 19, before: 40, after: 90 }),
      pXml("2. Protección reforzada de privacidad (Arquitectura 0-PII): La plataforma BIVEC Open Lab opera en Modo Aula 100 % local en el navegador del dispositivo. NO solicita ni almacena nombres, apellidos, correos electrónicos, números de identidad ni direcciones IP del estudiante. En Modo Aula la calificación corre 100 % en local dentro del navegador del dispositivo, sin transmisión de protocolos de menores a servidores ni a bases abiertas de investigación. La correspondencia entre el código anónimo del estudiante (ej. EST-014) y su identidad real permanece exclusivamente bajo custodia interna del centro educativo.", { size: 19, before: 40, after: 90 }),
      pXml("3. Marco normativo aplicable: " + meta.law + ".", { size: 19, before: 40, after: 90 }),
      pXml("4. Participación voluntaria: La participación es completamente voluntaria; el estudiante o su representante legal pueden retirarse en cualquier momento sin ninguna consecuencia académica.", { size: 19, before: 40, after: 120 }),
      pXml("AUTORIZACIÓN DEL PADRE, MADRE O REPRESENTANTE LEGAL", { bold: true, size: 20, color: "142B47", before: 80, after: 60 }),
      pXml("Yo, _______________________________________________, con documento N.° ____________________, en calidad de representante legal del estudiante _______________________________________________ (Curso/Grado: _______________), declaro haber leído esta información y AUTORIZO su participación en la actividad de orientación vocacional bajo Modo Aula 0-PII.", { size: 19, before: 30, after: 100 }),
      pXml("Firma del representante: __________________________   Fecha: ____/____/202__", { size: 19, before: 40, after: 140 }),
      pXml("ASENTIMIENTO INFORMADO DEL ESTUDIANTE (OPINIÓN ESCUCHADA)", { bold: true, size: 20, color: "142B47", before: 60, after: 60 }),
      pXml("Comprendo que este cuestionario sirve para explorar mis intereses profesionales, que no tiene calificación escolar y que puedo decidir libremente participar.  [  ] Sí acepto participar   [  ] Prefiero no participar.", { size: 19, before: 30, after: 100 }),
      pXml("Firma del estudiante: _____________________________   Código anónimo asignado en aula: __________", { size: 19, before: 40, after: 120 }),
      pXml("Custodia local: Archivar este documento firmado en el centro educativo. No subir a BIVEC Open Lab. Plantilla abierta generada desde https://somosbivec.com/orientacion-vocacional/orientadores-colegios/", { italic: true, size: 16, color: "475569", before: 60, after: 20 })
    ];

    return wrapDocxBytes(parts, "Consentimiento Parental Orientacion Vocacional (" + countryCode + ")");
  }

  function downloadMinorConsentDocx(opts) {
    opts = opts || {};
    var countryCode = String(opts.country || "MX").toUpperCase();
    var bytes = buildMinorConsentDocxBytes(opts);
    triggerDownload(bytes, "Consentimiento_Parental_Vocacional_" + countryCode + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  global.BivecVocationalExport = {
    renderIndividualChartPngBytes: renderIndividualChartPngBytes,
    renderGroupChartPngBytes: renderGroupChartPngBytes,
    buildVocationalReportDocxBytes: buildVocationalReportDocxBytes,
    downloadVocationalReportDocx: downloadVocationalReportDocx,
    buildGroupExecutiveDocxBytes: buildGroupExecutiveDocxBytes,
    downloadGroupExecutiveDocx: downloadGroupExecutiveDocx,
    buildClassroomBulkZipBytes: buildClassroomBulkZipBytes,
    downloadClassroomBulkZip: downloadClassroomBulkZip,
    buildMinorConsentDocxBytes: buildMinorConsentDocxBytes,
    downloadMinorConsentDocx: downloadMinorConsentDocx
  };
})(window);

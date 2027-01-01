/* Generado por tools/espejo/espejo.py a partir de /shared/bivec-docx-apa7.js: no editar aquí. */
/* BIVEC Open Lab — Pure Browser APA 7 Word (.docx) Generator (Clickable Hyperlinks + Embedded PNG Annexes + Zero-Cookie Telemetry) */
(function (global) {
  "use strict";

  var API_BASE = "https://api.somosbivec.com";
  var SOFTWARE_VER = "1.9.0";
  var SOFTWARE_DOI = ""; // Zenodo Concept DOI slot once minted
  var BFES_DOI = "https://doi.org/10.5281/zenodo.25072172";
  var BFES_CONCEPT_DOI = "https://doi.org/10.5281/zenodo.25072171";
  var SOFTWARE_URL = "https://somosbivec.com/fr/outils/";
  var SOFTWARE_CITATION =
    "Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab : Infrastructure ouverte de psychométrie et statistique computationnelle dans le navigateur* (Version 1.9.0) [Logiciel]. BIVEC Open Lab. https://somosbivec.com/fr/";
  var BFES_CITATION =
    "Imbaquingo Castro, J. A. (2026). *Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120)* [Test de personnalité Big Five (BF-ES) : Manuel technique, éd. en espagnol] (Version 1.3.0). BIVEC Open Lab. " +
    BFES_DOI;
  /* BIVEC_CITE_UI_START */
  var CITE_UI = {"lang": "fr", "verLbl": "Version", "swLbl": "Logiciel", "availLbl": "Disponible sur :", "defaultFmt": "apa", "fmts": ["apa", "iso690", "vancouver", "bibtex"], "summary": "Comment citer cet outil", "badges": "APA 7 · ISO 690 · BibTeX · .ris", "toolbarBtn": "Copier la citation APA 7", "copied": "✓ Citation copiée", "copyBtn": "Copier la citation", "risBtn": "Télécharger .ris (Zotero)", "note": "Citez toujours d’abord les auteurs originaux de la méthode statistique ; cette référence concerne uniquement le logiciel web.", "aboutUrl": "/fr/a-propos/", "aboutLbl": "Auteur et ORCID"};
  /* BIVEC_CITE_UI_END */

  var TELEMETRY_ALIAS = {
    "formato-juicio-expertos-word": "v-de-aiken",
    "riesgo-psicosocial-chile": "nom-035",
    "riesgo-psicosocial-espana": "nom-035",
    "peru_sunafil_b2b": "riesgo-psicosocial-peru",
    "colombia_pve_b2b": "riesgo-psicosocial-colombia",
    "chile_cealsm_b2b": "nom-035",
    "espana_fpsico_b2b": "nom-035"
  };

  /* Zero-cookie, 0-PII 4-event funnel counter (view | calc | export_click | upgrade_click) */
  function track(eventName, toolSlug) {
    try {
      if (!eventName || !toolSlug) return;
      var rawSlug = String(toolSlug).trim();
      var mapped = TELEMETRY_ALIAS[rawSlug] || rawSlug;
      if (!mapped || mapped === "tool" || mapped.indexOf("_") !== -1) return;
      var payload = JSON.stringify({ event: String(eventName), tool: mapped });
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
        navigator.sendBeacon(API_BASE + "/api/telemetry/event", blob);
      } else {
        fetch(API_BASE + "/api/telemetry/event", {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: payload,
          credentials: "omit",
          keepalive: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, "")
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (m) { return m.length === 2 ? m : ""; })
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  /* Pure JS CRC32 + Uncompressed ZIP builder (OpenXML .docx 100% compatible with Word, LibreOffice & Google Docs) */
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

  function strBytes(str) {
    return new TextEncoder().encode(str);
  }

  function dataUrlToBytes(dataUrl) {
    var comma = String(dataUrl || "").indexOf(",");
    var b64 = comma >= 0 ? dataUrl.slice(comma + 1) : String(dataUrl || "");
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function buildZipBlob(entries, mimeType) {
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
      ldv.setUint16(6, 0x0800, true); // UTF-8
      ldv.setUint16(8, 0, true); // STORE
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

    return new Blob(localParts.concat(centralParts, [eocd]), {
      type: mimeType || "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
  }

  /* Relationship registry for clickable Word hyperlinks & embedded PNG images */
  function createRelRegistry() {
    var rels = [];
    var urlMap = {};
    var nextId = 1;
    return {
      addHyperlink: function (url) {
        var clean = String(url || "").trim();
        if (!clean) return null;
        if (urlMap[clean]) return urlMap[clean];
        var id = "rId" + (nextId++);
        urlMap[clean] = id;
        rels.push({
          id: id,
          type: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
          target: clean,
          external: true
        });
        return id;
      },
      addImage: function (targetPath) {
        var id = "rId" + (nextId++);
        rels.push({
          id: id,
          type: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image",
          target: targetPath,
          external: false
        });
        return id;
      },
      toXml: function () {
        var items = rels.map(function (r) {
          return '<Relationship Id="' + r.id + '" Type="' + r.type + '" Target="' + xmlEsc(r.target) + '"' +
            (r.external ? ' TargetMode="External"' : '') + '/>';
        }).join('');
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          items +
          '</Relationships>';
      }
    };
  }

  function mapWordLang(lang) {
    var l = String(lang || "es").slice(0, 2).toLowerCase();
    return { es: "es-ES", en: "en-US", pt: "pt-BR", fr: "fr-FR", de: "de-DE" }[l] || "es-ES";
  }

  function buildRunPr(opts) {
    var rPr = '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>';
    if (opts.bold) rPr += '<w:b/>';
    if (opts.italic) rPr += '<w:i/>';
    if (opts.color) rPr += '<w:color w:val="' + opts.color + '"/>';
    if (opts.underline) rPr += '<w:u w:val="single"/>';
    rPr += '<w:sz w:val="' + (opts.size || 24) + '"/><w:szCs w:val="' + (opts.size || 24) + '"/>';
    rPr += '<w:lang w:val="' + mapWordLang(opts.wLang || opts.lang) + '"/></w:rPr>';
    return rPr;
  }

  /* Render plain text runs supporting inline *italic* spans WITHOUT corrupting statistical asterisks like "r = 0,45*, p = 0,02*" */
  function buildStyledRuns(chunk, opts) {
    var s = String(chunk == null ? "" : chunk);
    if (!s) return "";
    if (opts.italic || s.indexOf("*") === -1) {
      return '<w:r>' + buildRunPr(opts) + '<w:t xml:space="preserve">' + xmlEsc(s) + '</w:t></w:r>';
    }
    var re = /(^|[\s([{"'«])\*([^\s*][^*\n]*?[^\s*]|[^\s*])\*(?=$|[\s.,;:!?)\]}"'»])/g;
    var xml = "";
    var lastIdx = 0;
    var m;
    while ((m = re.exec(s)) !== null) {
      var prefix = m[1];
      var inner = m[2];
      // Preserve statistical tokens (e.g., numbers/punctuation only) as literal asterisks
      if (!/[A-Za-z\u00C0-\u024F]/.test(inner) || /^[,;:]/.test(inner)) {
        continue;
      }
      var preEnd = m.index + prefix.length;
      if (preEnd > lastIdx) {
        xml += '<w:r>' + buildRunPr(opts) + '<w:t xml:space="preserve">' + xmlEsc(s.slice(lastIdx, preEnd)) + '</w:t></w:r>';
      }
      var itOpts = Object.assign({}, opts, { italic: true });
      xml += '<w:r>' + buildRunPr(itOpts) + '<w:t xml:space="preserve">' + xmlEsc(inner) + '</w:t></w:r>';
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < s.length) {
      xml += '<w:r>' + buildRunPr(opts) + '<w:t xml:space="preserve">' + xmlEsc(s.slice(lastIdx)) + '</w:t></w:r>';
    }
    return xml;
  }

  /**
   * Splits text into normal runs (with inline *italic* support) and clickable <w:hyperlink> runs automatically for every http(s):// URL!
   */
  function buildLinkedRuns(text, opts, relReg) {
    var str = String(text == null ? "" : text);
    if (!relReg || (str.indexOf("https://") === -1 && str.indexOf("http://") === -1)) {
      return buildStyledRuns(str, opts);
    }
    var urlRe = /(https?:\/\/[^\s<>)"']+)/g;
    var out = "";
    var lastIdx = 0;
    var m;
    while ((m = urlRe.exec(str)) !== null) {
      var rawUrl = m[1];
      var trail = "";
      while (rawUrl.length > 8 && /[.,;:!?)]$/.test(rawUrl)) {
        trail = rawUrl.slice(-1) + trail;
        rawUrl = rawUrl.slice(0, -1);
      }
      if (m.index > lastIdx) {
        out += buildStyledRuns(str.slice(lastIdx, m.index), opts);
      }
      var rId = relReg.addHyperlink(rawUrl);
      var linkOpts = {
        bold: opts.bold,
        italic: opts.italic,
        size: opts.size || 24,
        color: "1E3A5F",
        underline: true,
        wLang: opts.wLang || opts.lang
      };
      var displayTxt = opts.linkLabelFor && opts.linkLabelFor[rawUrl] ? opts.linkLabelFor[rawUrl] : rawUrl;
      out += '<w:hyperlink r:id="' + rId + '" w:history="1"><w:r>' + buildRunPr(linkOpts) +
        '<w:t xml:space="preserve">' + xmlEsc(displayTxt) + '</w:t></w:r></w:hyperlink>';
      if (trail) {
        out += '<w:r>' + buildRunPr(opts) + '<w:t xml:space="preserve">' + xmlEsc(trail) + '</w:t></w:r>';
      }
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < str.length) {
      out += buildStyledRuns(str.slice(lastIdx), opts);
    }
    return out;
  }

  function buildParagraphXml(text, opts, relReg) {
    opts = opts || {};
    var pPr = '<w:pPr>';
    if (opts.spaceBefore != null || opts.spaceAfter != null || opts.line != null) {
      pPr += '<w:spacing' +
        (opts.spaceBefore != null ? ' w:before="' + opts.spaceBefore + '"' : '') +
        (opts.spaceAfter != null ? ' w:after="' + opts.spaceAfter + '"' : '') +
        (opts.line != null ? ' w:line="' + opts.line + '" w:lineRule="auto"' : '') +
        '/>';
    }
    if (opts.align) pPr += '<w:jc w:val="' + opts.align + '"/>';
    if (opts.hanging) pPr += '<w:ind w:left="720" w:hanging="720"/>';
    pPr += '</w:pPr>';

    if (opts.prefixItalic) {
      var prefOpts = { italic: true, size: opts.size || 20, color: opts.color, wLang: opts.wLang || opts.lang };
      var bodyOpts = { size: opts.size || 20, color: opts.color, linkLabelFor: opts.linkLabelFor, wLang: opts.wLang || opts.lang };
      return '<w:p>' + pPr +
        '<w:r>' + buildRunPr(prefOpts) + '<w:t xml:space="preserve">' + xmlEsc(opts.prefixItalic) + '</w:t></w:r>' +
        buildLinkedRuns(text, bodyOpts, relReg) +
        '</w:p>';
    }

    return '<w:p>' + pPr + buildLinkedRuns(text, opts, relReg) + '</w:p>';
  }

  function buildInlineImageParagraphXml(rId, cxEmu, cyEmu, altName) {
    var safeAlt = xmlEsc(altName || "Annexe Officielle BIVEC Open Lab");
    return '<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="120"/></w:pPr>' +
      '<w:r><w:drawing>' +
        '<wp:inline distT="0" distB="0" distL="0" distR="0">' +
          '<wp:extent cx="' + cxEmu + '" cy="' + cyEmu + '"/>' +
          '<wp:effectExtent l="0" t="0" r="0" b="0"/>' +
          '<wp:docPr id="1" name="' + safeAlt + '" descr="' + safeAlt + '"/>' +
          '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
          '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
            '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
              '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
                '<pic:nvPicPr><pic:cNvPr id="0" name="anexo_bivec.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
                '<pic:blipFill>' +
                  '<a:blip r:embed="' + rId + '"/>' +
                  '<a:stretch><a:fillRect/></a:stretch>' +
                '</pic:blipFill>' +
                '<pic:spPr>' +
                  '<a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cxEmu + '" cy="' + cyEmu + '"/></a:xfrm>' +
                  '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>' +
                '</pic:spPr>' +
              '</pic:pic>' +
            '</a:graphicData>' +
          '</a:graphic>' +
        '</wp:inline>' +
      '</w:drawing></w:r></w:p>';
  }

  function computeProportionalColWidths(headers, rows, totalTwips) {
    var colCount = headers.length || 1;
    var weights = [];
    for (var ci = 0; ci < colCount; ci++) {
      var hLen = String(headers[ci] == null ? "" : headers[ci]).length;
      var maxLen = hLen;
      var sampleN = Math.min(rows.length, 40);
      for (var ri = 0; ri < sampleN; ri++) {
        var cell = rows[ri] && rows[ri][ci] != null ? String(rows[ri][ci]) : "";
        if (cell.length > maxLen) maxLen = cell.length;
      }
      weights.push(Math.max(6, Math.min(54, Math.round(maxLen * 0.85 + hLen * 0.25))));
    }
    var sumW = weights.reduce(function (a, b) { return a + b; }, 0) || colCount;
    var minCol = Math.min(Math.floor(totalTwips / colCount), 820);
    var widths = weights.map(function (w) {
      return Math.max(minCol, Math.floor((w / sumW) * totalTwips));
    });
    var diff = totalTwips - widths.reduce(function (a, b) { return a + b; }, 0);
    if (diff !== 0) {
      var maxIdx = 0;
      for (var k = 1; k < widths.length; k++) if (widths[k] > widths[maxIdx]) maxIdx = k;
      widths[maxIdx] = Math.max(minCol, widths[maxIdx] + diff);
    }
    return widths;
  }

  /**
   * Builds a strict APA 7th Edition table XML:
   * - Horizontal rules ONLY: top of header, bottom of header, bottom of last row
   * - ZERO vertical borders, ZERO heavy grid shading
   * - Proportional column widths respecting landscape/portrait page width
   */
  function buildApaTableXml(headers, rows, alignments, relReg, tableOpts) {
    tableOpts = tableOpts || {};
    var isLandscape = Boolean(tableOpts.landscape);
    var totalTwips = tableOpts.totalTwips || (isLandscape ? 13958 : 9026);
    var wLang = tableOpts.wLang || tableOpts.lang || "es";
    var colWidths = Array.isArray(tableOpts.colWidths) && tableOpts.colWidths.length === headers.length
      ? tableOpts.colWidths
      : computeProportionalColWidths(headers, rows, totalTwips);
    var grid = '<w:tblGrid>' + colWidths.map(function (cw) { return '<w:gridCol w:w="' + cw + '"/>'; }).join('') + '</w:tblGrid>';
    var tblPr =
      '<w:tblPr>' +
        '<w:tblW w:w="' + totalTwips + '" w:type="dxa"/>' +
        '<w:tblLayout w:type="autofit"/>' +
        '<w:tblBorders>' +
          '<w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>' +
          '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>' +
          '<w:left w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>' +
        '</w:tblBorders>' +
        '<w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>' +
      '</w:tblPr>';

    var headCells = headers.map(function (h, ci) {
      var al = (alignments && alignments[ci]) || (ci === 0 ? "left" : "center");
      var cw = colWidths[ci] || Math.floor(totalTwips / (headers.length || 1));
      return '<w:tc><w:tcPr><w:tcW w:w="' + cw + '" w:type="dxa"/><w:tcBorders>' +
        '<w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>' +
        '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/>' +
        '<w:left w:val="none"/><w:right w:val="none"/></w:tcBorders></w:tcPr>' +
        buildParagraphXml(h, { bold: true, size: 20, align: al, spaceBefore: 0, spaceAfter: 0, wLang: wLang }, relReg) +
        '</w:tc>';
    }).join('');
    var trXml = '<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' + headCells + '</w:tr>';

    for (var r = 0; r < rows.length; r++) {
      var isLast = r === rows.length - 1;
      var rowArr = rows[r];
      var cells = rowArr.map(function (val, ci) {
        var al = (alignments && alignments[ci]) || (ci === 0 ? "left" : "center");
        var cw = colWidths[ci] || Math.floor(totalTwips / (headers.length || 1));
        var btm = isLast ? '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>' : '<w:bottom w:val="none"/>';
        return '<w:tc><w:tcPr><w:tcW w:w="' + cw + '" w:type="dxa"/><w:tcBorders><w:top w:val="none"/>' + btm + '<w:left w:val="none"/><w:right w:val="none"/></w:tcBorders></w:tcPr>' +
          buildParagraphXml(val, { size: 20, align: al, spaceBefore: 0, spaceAfter: 0, wLang: wLang }, relReg) +
          '</w:tc>';
      }).join('');
      trXml += '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + cells + '</w:tr>';
    }

    return '<w:tbl>' + tblPr + grid + trXml + '</w:tbl>';
  }

  function packageAndDownloadDocx(opts) {
    var nowIso = opts.nowIso || new Date().toISOString().slice(0, 10);
    var isLandscape = Boolean(opts.landscape);
    var pgW = isLandscape ? 16838 : 11906;
    var pgH = isLandscape ? 11906 : 16838;
    var mar = opts.marginTwips != null ? opts.marginTwips : 1440;
    var orientAttr = isLandscape ? ' w:orient="landscape"' : '';

    var docXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">' +
        '<w:body>' +
          opts.bodyParts.join('') +
          '<w:sectPr>' +
            '<w:pgSz w:w="' + pgW + '" w:h="' + pgH + '"' + orientAttr + '/>' +
            '<w:pgMar w:top="' + mar + '" w:right="' + mar + '" w:bottom="' + mar + '" w:left="' + mar + '" w:header="720" w:footer="720" w:gutter="0"/>' +
          '</w:sectPr>' +
        '</w:body>' +
      '</w:document>';

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        (opts.pngBytes ? '<Default Extension="png" ContentType="image/png"/>' : '') +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '</Types>';

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '</Relationships>';

    var coreXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + xmlEsc(opts.title || "BIVEC Open Lab") + '</dc:title>' +
        '<dc:creator>BIVEC Open Lab (somosbivec.com)</dc:creator>' +
        '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + 'T00:00:00Z</dcterms:created>' +
        '<dcterms:modified xsi:type="dcterms:W3CDTF">' + nowIso + 'T00:00:00Z</dcterms:modified>' +
      '</cp:coreProperties>';

    var entries = [
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rootRels },
      { name: "docProps/core.xml", content: coreXml },
      { name: "word/document.xml", content: docXml },
      { name: "word/_rels/document.xml.rels", content: opts.relReg.toXml() }
    ];
    if (opts.pngBytes) {
      entries.push({ name: "word/media/image1.png", content: opts.pngBytes });
    }

    var blob = buildZipBlob(entries);
    if (opts.returnBlob) return blob;

    var fname = opts.filename || "BIVEC_Documento_APA7.docx";
    if (!fname.endsWith(".docx")) fname += ".docx";
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, fname);
      return blob;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 4500);
    return blob;
  }

  /**
   * Downloads a native APA 7th Edition .docx file with REAL clickable Word hyperlinks!
   */
  /* Pure-JS synchronous FIPS 180-4 SHA-256 (UTF-8) for stateless Word #audit= capsules */
  function utf8Bytes(str) {
    return new TextEncoder().encode(String(str == null ? "" : str));
  }

  function sha256HexSync(str) {
    var bytes = utf8Bytes(String(str == null ? "" : str));
    var K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bitLen = bytes.length * 8;
    var padLen = ((bytes.length + 9 + 63) & ~63);
    var buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 4294967296), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    var W = new Uint32Array(64);
    for (var off = 0; off < padLen; off += 64) {
      for (var t = 0; t < 16; t++) W[t] = dv.getUint32(off + t * 4, false);
      for (var t2 = 16; t2 < 64; t2++) {
        var s0 = ((W[t2 - 15] >>> 7) | (W[t2 - 15] << 25)) ^ ((W[t2 - 15] >>> 18) | (W[t2 - 15] << 14)) ^ (W[t2 - 15] >>> 3);
        var s1 = ((W[t2 - 2] >>> 17) | (W[t2 - 2] << 15)) ^ ((W[t2 - 2] >>> 19) | (W[t2 - 2] << 13)) ^ (W[t2 - 2] >>> 10);
        W[t2] = (W[t2 - 16] + s0 + W[t2 - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (var t3 = 0; t3 < 64; t3++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var temp1 = (h + S1 + ch + K[t3] + W[t3]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var hex = "";
    for (var hi = 0; hi < 8; hi++) hex += ("00000000" + H[hi].toString(16)).slice(-8);
    return hex;
  }

  function toBase64Url(str) {
    var bytes = utf8Bytes(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = (typeof btoa === "function") ? btoa(bin) : (typeof Buffer !== "undefined" ? Buffer.from(bytes).toString("base64") : "");
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function buildAuditCapsule(opts) {
    var headers = (opts.headers || []).slice(0, 10).map(function (x) { return String(x == null ? "" : x).trim().slice(0, 44); });
    var allRows = Array.isArray(opts.rows) ? opts.rows : [];
    var rows = allRows.slice(0, 16).map(function (r) {
      return (Array.isArray(r) ? r : []).slice(0, 10).map(function (x) { return String(x == null ? "" : x).trim().slice(0, 44); });
    });
    var fullRaw = JSON.stringify({
      t: opts.toolSlug || "tool",
      h: opts.headers || [],
      r: allRows,
      p: opts.paragraphs || []
    });
    var fullSha = sha256HexSync(fullRaw);
    var payload = {
      v: 1,
      t: String(opts.toolSlug || "tool").slice(0, 48),
      tt: String(opts.tableTitle || "Tabla APA 7").slice(0, 120),
      d: String(opts.nowIso || new Date().toISOString().slice(0, 10)),
      l: String(opts.lang || "fr").slice(0, 2),
      h: headers,
      r: rows,
      nr: allRows.length,
      txt: (Array.isArray(opts.paragraphs) ? opts.paragraphs.join(" ") : "").replace(/\s+/g, " ").trim().slice(0, 380)
    };
    var pStr = JSON.stringify(payload);
    var pSha = sha256HexSync(pStr);
    var envelope = { p: payload, s: pSha.slice(0, 24), f: fullSha.slice(0, 24) };
    var token = toBase64Url(JSON.stringify(envelope));
    // If overly long (>1750 chars), trim rows to 8 so hyperlink stays safe across all Word versions
    if (token.length > 1750) {
      payload.r = rows.slice(0, 8);
      payload.txt = payload.txt.slice(0, 180);
      pStr = JSON.stringify(payload);
      pSha = sha256HexSync(pStr);
      envelope = { p: payload, s: pSha.slice(0, 24), f: fullSha.slice(0, 24) };
      token = toBase64Url(JSON.stringify(envelope));
    }
    return {
      fullSha: fullSha,
      shortSha: fullSha.slice(0, 16).toUpperCase(),
      url: "https://somosbivec.com/v/#audit=" + token,
      token: token
    };
  }

  function downloadTableDocx(opts) {
    opts = opts || {};
    var filename = opts.filename || "BIVEC_Tabla_APA7.docx";
    var tableNumber = opts.tableNumber || "Tableau 1";
    var tableTitle = opts.tableTitle || "Résultats statistiques générés localement dans BIVEC Open Lab";
    var headers = opts.headers || [];
    var rows = opts.rows || [];
    var alignments = opts.alignments || null;
    var note = opts.note || "";
    var paragraphs = Array.isArray(opts.paragraphs) ? opts.paragraphs : [];
    var extraRefs = Array.isArray(opts.references) ? opts.references : [];
    var toolSlug = opts.toolSlug || "tool";
    var isBfes = Boolean(opts.instrumentId && /^bf-es/i.test(opts.instrumentId));
    var toolUrl = opts.toolUrl || ("https://somosbivec.com" + location.pathname);
    var nowIso = new Date().toISOString().slice(0, 10);
    var lang = String(opts.lang || "fr").slice(0, 2).toLowerCase();
    var isLandscape = Boolean(opts.landscape || headers.length >= 7);

    var relReg = createRelRegistry();
    var bodyParts = [];
    bodyParts.push(buildParagraphXml(tableNumber, { bold: true, size: 24, spaceBefore: 0, spaceAfter: 80, wLang: lang }, relReg));
    bodyParts.push(buildParagraphXml(tableTitle, { italic: true, size: 24, spaceBefore: 0, spaceAfter: 160, wLang: lang }, relReg));
    if (headers.length && rows.length) {
      bodyParts.push(buildApaTableXml(headers, rows, alignments, relReg, { landscape: isLandscape, wLang: lang, colWidths: opts.colWidths }));
    }
    var L = {
      es: {
        notePref: "Nota. ",
        defaultNote: "Elaboración propia; cálculos verificados con BIVEC Open Lab (somosbivec.com).",
        methH: "Redacción sugerida para el capítulo de Resultados / Metodología",
        refH: "Referencias sugeridas (APA 7)",
        swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab: Psicometría abierta y estadística APA 7 en español* [Software web]. BIVEC Open Lab. ",
        noAi: "Declaración de cómputo determinista (0 % IA generativa): Esta tabla fue calculada localmente en el navegador del autor mediante algoritmos deterministas abiertos de BIVEC Open Lab, sin enviar datos a servidores ni emplear modelos de IA generativa.",
        auditLbl: "Verificación en 1 clic para jurado/revisor (tabla congelada, auditoría statcheck APA y script R/Jamovi): ",
        foot: "Cálculo local del " + nowIso + " en " + toolUrl + " (sin subir tus datos a ningún servidor)."
      },
      en: {
        notePref: "Note. ",
        defaultNote: "Computed locally and verified with BIVEC Studio / BIVEC Open Lab (somosbivec.com).",
        methH: "Suggested Methods & Results Text",
        refH: "Suggested References",
        swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Studio: Browser-local clinical biostatistics, 600 DPI figures & text analysis* [Web software]. BIVEC Open Lab. ",
        noAi: "Deterministic Computation Statement (0% Generative AI): This table was computed 100% deterministically and locally in the author's browser using BIVEC Open Lab, with zero bytes uploaded and no generative AI involvement.",
        auditLbl: "1-click reviewer verification (frozen table, APA statcheck & R/Jamovi replication script): ",
        foot: "Local computation on " + nowIso + " at " + toolUrl + " (zero bytes uploaded)."
      },
      pt: {
        notePref: "Nota. ",
        defaultNote: "Cálculo local verificado no BIVEC Studio / BIVEC Open Lab (somosbivec.com).",
        methH: "Redação sugerida para Métodos e Resultados",
        refH: "Referências sugeridas (APA 7 / ABNT)",
        swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Studio: Bioestatística clínica, gráficos 600 DPI e análise textual Reinert no navegador* [Software web]. BIVEC Open Lab. ",
        noAi: "Declaração de computação determinística (0% IA generativa): Esta tabela foi calculada localmente no navegador do autor pelo BIVEC Open Lab, sem envio de dados a servidores e sem uso de IA generativa.",
        auditLbl: "Verificação em 1 clique para banca/revisor (tabela congelada, statcheck APA e script R/Jamovi): ",
        foot: "Cálculo local em " + nowIso + " em " + toolUrl + " (0 bytes enviados ao servidor)."
      },
      fr: {
        notePref: "Note. ",
        defaultNote: "Calcul local vérifié dans BIVEC Studio / BIVEC Open Lab (somosbivec.com).",
        methH: "Rédaction suggérée pour Méthodes et Résultats",
        refH: "Références suggérées",
        swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Studio : Biostatistique clinique, graphiques 600 DPI et méthode Reinert dans le navigateur* [Logiciel web]. BIVEC Open Lab. ",
        noAi: "Déclaration de calcul déterministe (0 % IA générative) : Ce tableau a été calculé 100 % localement dans le navigateur de l'auteur via BIVEC Open Lab, sans transfert serveur ni IA générative.",
        auditLbl: "Vérification en 1 clic pour jury/évaluateur (tableau figé, statcheck APA et script R/Jamovi) : ",
        foot: "Calcul local du " + nowIso + " sur " + toolUrl + " (zéro octet envoyé)."
      },
      de: {
        notePref: "Anmerkung. ",
        defaultNote: "Lokal berechnet und verifiziert mit BIVEC Studio / BIVEC Open Lab (somosbivec.com).",
        methH: "Textvorschlag für Methoden- und Ergebnisteil",
        refH: "Empfohlene Literaturangaben",
        swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Studio: Lokale klinische Biostatistik & 600-DPI-Publikationsgrafiken im Browser* [Web-Software]. BIVEC Open Lab. ",
        noAi: "Erklärung zur deterministischen Berechnung (0 % generative KI): Diese Tabelle wurde vollständig lokal und deterministisch im Browser mit BIVEC Open Lab berechnet, ohne Datenübertragung und ohne generative KI.",
        auditLbl: "1-Klick-Prüfung für Gutachter (eingefrorene Tabelle, APA-statcheck & R/Jamovi-Skript): ",
        foot: "Lokale Berechnung am " + nowIso + " auf " + toolUrl + " (0 Bytes hochgeladen)."
      }
    }[lang] || null;
    if (!L) L = {
      notePref: "Note. ", defaultNote: "Computed locally with BIVEC Open Lab (somosbivec.com).",
      methH: "Suggested Methods & Results Text", refH: "Suggested References",
      swCite: "Imbaquingo Castro, J. A. (2026). *BIVEC Studio* [Web software]. BIVEC Open Lab. ",
      noAi: "Deterministic Computation Statement (0% Generative AI): Computed 100% locally in the browser with BIVEC Open Lab.",
      auditLbl: "1-click reviewer verification: ",
      foot: "Local computation on " + nowIso + " at " + toolUrl + "."
    };

    var fullNote = String(note || "").trim();
    if (fullNote.toLowerCase().indexOf("somosbivec.com") === -1) {
      fullNote = (fullNote ? fullNote + (/[.!?]$/.test(fullNote) ? " " : ". ") : "") + L.defaultNote;
    }
    bodyParts.push(buildParagraphXml(fullNote, { prefixItalic: L.notePref, size: 20, spaceBefore: 120, spaceAfter: 200, line: 276, wLang: lang }, relReg));

    var extraTables = Array.isArray(opts.extraTables) ? opts.extraTables : [];
    for (var et = 0; et < extraTables.length; et++) {
      var tbl = extraTables[et];
      if (!tbl || !Array.isArray(tbl.headers) || !Array.isArray(tbl.rows) || !tbl.rows.length) continue;
      if (tbl.tableNumber) bodyParts.push(buildParagraphXml(tbl.tableNumber, { bold: true, size: 24, spaceBefore: 240, spaceAfter: 80, wLang: lang }, relReg));
      if (tbl.tableTitle) bodyParts.push(buildParagraphXml(tbl.tableTitle, { italic: true, size: 24, spaceBefore: 0, spaceAfter: 160, wLang: lang }, relReg));
      bodyParts.push(buildApaTableXml(tbl.headers, tbl.rows, tbl.alignments || null, relReg, { landscape: isLandscape, wLang: lang, colWidths: tbl.colWidths }));
      if (tbl.note) bodyParts.push(buildParagraphXml(tbl.note, { prefixItalic: L.notePref, size: 20, spaceBefore: 120, spaceAfter: 200, line: 276, wLang: lang }, relReg));
    }
    if (paragraphs.length) {
      bodyParts.push(buildParagraphXml(L.methH, {
        bold: true, size: 24, spaceBefore: 240, spaceAfter: 120, wLang: lang
      }, relReg));
      paragraphs.forEach(function (p) {
        bodyParts.push(buildParagraphXml(p, { size: 24, spaceBefore: 0, spaceAfter: 160, line: 360, wLang: lang }, relReg));
      });
    }
    bodyParts.push(buildParagraphXml(L.refH, {
      bold: true, size: 24, spaceBefore: 240, spaceAfter: 120, wLang: lang
    }, relReg));
    extraRefs.forEach(function (ref) {
      bodyParts.push(buildParagraphXml(ref, { size: 22, hanging: true, spaceBefore: 0, spaceAfter: 120, line: 276, wLang: lang }, relReg));
    });
    if (isBfes) {
      bodyParts.push(buildParagraphXml(BFES_CITATION, { size: 22, hanging: true, spaceBefore: 0, spaceAfter: 120, line: 276, wLang: lang }, relReg));
    }
    var swCitation = L.swCite + toolUrl;
    bodyParts.push(buildParagraphXml(swCitation, { size: 22, hanging: true, spaceBefore: 0, spaceAfter: 160, line: 276, wLang: lang }, relReg));

    // P2: Deterministic No-GenAI Declaration + 1-click verifiable /v/#audit= capsule
    if (headers.length && rows.length && opts.skipAuditCapsule !== true) {
      var cap = buildAuditCapsule({
        toolSlug: toolSlug,
        tableTitle: tableTitle,
        nowIso: nowIso,
        lang: lang,
        headers: headers,
        rows: rows,
        paragraphs: paragraphs
      });
      bodyParts.push(buildParagraphXml(
        L.noAi,
        { size: 18, color: "334155", spaceBefore: 120, spaceAfter: 80, line: 260, wLang: lang },
        relReg
      ));
      bodyParts.push(buildParagraphXml(
        L.auditLbl + cap.url + " (SHA-256: " + cap.shortSha + ")",
        { size: 18, color: "0F766E", spaceBefore: 0, spaceAfter: 120, line: 260, wLang: lang },
        relReg
      ));
    }

    bodyParts.push(buildParagraphXml(
      L.foot,
      { italic: true, size: 18, color: "64748B", spaceBefore: 80, spaceAfter: 0, wLang: lang },
      relReg
    ));

    var blob = packageAndDownloadDocx({
      filename: filename,
      title: tableTitle,
      nowIso: nowIso,
      landscape: isLandscape,
      bodyParts: bodyParts,
      relReg: relReg,
      returnBlob: Boolean(opts.returnBlob)
    });
    if (!opts.returnBlob) {
      track("export_click", toolSlug);
      try { showPostExportToast(); } catch (e) {}
    }
    return blob;
  }

  var NEXT_STEP_FLOW = {
    "/herramientas/tamano-muestral-tesis/": { href: "/fr/outils/puissance-statistique-gpower/", label: "Étape suivante : Puissance statistique (G*Power) →" },
    "/herramientas/consentimiento-informado-tesis/": { href: "/fr/outils/grille-validation-experts-word/", label: "Étape suivante : grille pour experts →" },
    "/herramientas/formato-juicio-expertos-word/": { href: "/fr/outils/v-aiken-validite-contenu/", label: "Étape suivante : V d'Aiken →" },
    "/herramientas/v-de-aiken/": { href: "/fr/outils/alpha-cronbach-omega-mcdonald/", label: "Étape suivante : fidélité alpha et oméga →" },
    "/herramientas/indice-de-lawshe-cvr/": { href: "/fr/outils/alpha-cronbach-omega-mcdonald/", label: "Étape suivante : fidélité alpha et oméga →" },
    "/herramientas/limpiar-encuestas-excel/": { href: "/fr/outils/alpha-cronbach-omega-mcdonald/", label: "Étape suivante : calculer alpha et oméga →" },
    "/herramientas/alfa-cronbach-omega/": { href: "/fr/outils/test-normalite-shapiro-wilk/", label: "Étape suivante : test de normalité →" },
    "/herramientas/calculadora-kr20/": { href: "/fr/outils/test-normalite-shapiro-wilk/", label: "Étape suivante : test de normalité →" },
    "/herramientas/prueba-normalidad-shapiro-wilk/": { href: "/fr/outils/correlation-spearman-pearson-apa7/", label: "Étape suivante : corrélation de Spearman / Pearson →" },
    "/herramientas/correlacion-spearman-apa7/": { href: "/fr/outils/etalonnage-percentiles-stanines/", label: "Étape suivante : niveaux bas/moyen/élevé →" },
    "/herramientas/u-de-mann-whitney-apa7/": { href: "/fr/outils/taille-effet-d-cohen/", label: "Étape suivante : taille d'effet (d / g) →" },
    "/herramientas/t-de-student-apa7/": { href: "/fr/outils/taille-effet-d-cohen/", label: "Étape suivante : taille d'effet (d / g) →" },
    "/herramientas/prueba-wilcoxon-apa7/": { href: "/fr/outils/etalonnage-percentiles-stanines/", label: "Étape suivante : normes et percentiles →" },
    "/herramientas/anova-un-factor-apa7/": { href: "/fr/outils/tableau-descriptif-correlations-apa7/", label: "Étape suivante : tableau descriptif APA 7 →" },
    "/herramientas/kruskal-wallis-apa7/": { href: "/fr/outils/etalonnage-percentiles-stanines/", label: "Étape suivante : normes et percentiles →" },
    "/herramientas/chi-cuadrado-apa7/": { href: "/fr/outils/tableau-descriptif-correlations-apa7/", label: "Étape suivante : tableau descriptif APA 7 →" },
    "/herramientas/generador-baremos-percentiles/": { href: "/fr/tests/", label: "Voir les tests gratuits →" }
  };

  function showPostExportToast() {
    if (typeof document === "undefined" || !document.body) return;
    if ((document.documentElement.getAttribute("data-es")||location.pathname).indexOf("/app/") === 0 || (document.documentElement.getAttribute("data-es")||location.pathname).indexOf("/test-") === 0) return;
    var existing = document.getElementById("bvcPostDocxTip");
    if (existing) existing.remove();
    var pth = String((document.documentElement.getAttribute("data-es")||location.pathname) || "/");
    if (!pth.endsWith("/")) pth += "/";
    var next = NEXT_STEP_FLOW[pth] || { href: "/fr/tests/", label: "Voir les tests gratuits →" };
    var isStudioMod = Boolean(document.querySelector(".st-export-row")) || pth.indexOf("/fr/studio/") === 0;
    var studioBridge = (!isStudioMod && next.href.indexOf("/fr/studio/") !== 0)
      ? '<a href="/fr/studio/" style="color:#FDE68A;font-weight:700;text-decoration:underline;white-space:nowrap;">Graphiques 600 DPI dans Studio →</a>'
      : "";
    var shareUrl = String(location.href || "https://somosbivec.com/fr/outils/").split("#")[0];
    var waMsg = "Je te partage cet outil gratuit de BIVEC Open Lab (il génère des tableaux prêts pour Word APA 7 sans installer SPSS) : " + shareUrl;
    var waHref = "https://wa.me/?text=" + encodeURIComponent(waMsg);
    var bar = document.createElement("div");
    bar.id = "bvcPostDocxTip";
    bar.setAttribute("role", "status");
    var sube = 18;
    document.querySelectorAll("nav").forEach(function (nv) { // en celular va encima del menú de abajo, sin taparlo
      var c = getComputedStyle(nv), q = nv.getBoundingClientRect();
      if (c.position === "fixed" && c.display !== "none" && q.height > 0 && q.height < 120 && q.bottom >= innerHeight - 2) sube = Math.max(sube, Math.round(innerHeight - q.top) + 10);
    });
    bar.style.cssText = "position:fixed;left:50%;bottom:" + sube + "px;width:max-content;box-sizing:border-box;transform:translateX(-50%);z-index:9990;background:#142B47;color:#fff;padding:0.78rem 3rem 0.78rem 1.05rem;border-radius:12px;box-shadow:0 14px 34px rgba(15,23,42,.28);display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;max-width:min(740px,calc(100vw - 24px));font:500 0.81rem/1.42 Inter,-apple-system,sans-serif;";
    bar.innerHTML =
      '<div style="flex:1 1 240px;">✓ <strong>Word (.docx) téléchargé.</strong> Partagez-le avec votre directeur, directrice ou équipe, ou passez à l\'étape suivante :</div>' +
      '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">' +
        '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:0.3rem;background:#0F766E;color:#fff;font-weight:700;padding:0.36rem 0.68rem;border-radius:12px;text-decoration:none;white-space:nowrap;">WhatsApp</a>' +
        '<button type="button" data-bvc-share-copy="1" style="display:inline-flex;align-items:center;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;font:700 0.78rem/1 Inter,-apple-system,sans-serif;padding:0.42rem 0.66rem;border-radius:12px;cursor:pointer;white-space:nowrap;">Copier le lien</button>' +
        '<a href="' + next.href + '" style="color:#99F6E4;font-weight:700;text-decoration:underline;white-space:nowrap;">' + next.label + '</a>' +
        studioBridge +
        '<button type="button" data-bvc-close="1" aria-label="Cerrar aviso" style="position:absolute;top:0;right:0;width:44px;height:44px;background:none;border:none;color:#CBD5E1;font-size:1.25rem;line-height:1;cursor:pointer;padding:0;">×</button>' +
      '</div>';
    var copyBtn = bar.querySelector('[data-bvc-share-copy="1"]');
    if (copyBtn) {
      copyBtn.onclick = function () {
        if (global.BivecCopy) global.BivecCopy(shareUrl, copyBtn, "✓ Lien copié");
        else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () { copyBtn.textContent = "✓ Lien copié"; });
        }
      };
    }
    var closeBtn = bar.querySelector('[data-bvc-close="1"]');
    if (closeBtn) closeBtn.onclick = function () { bar.remove(); };
    document.body.appendChild(bar);
    setTimeout(function () { if (bar.parentNode) bar.remove(); }, 15000);
  }

  /**
   * Downloads a thesis-ready 1-page Word (.docx) Annex embedding the exact high-res BIVEC editorial PNG image
   * PLUS an automatic APA 7 Note right underneath with a REAL clickable hyperlink (zero manual copy-paste!).
   */
  function downloadImageAnnexDocx(opts) {
    opts = opts || {};
    var nowIso = new Date().toISOString().slice(0, 10);
    var pngBytes = opts.pngBytes || dataUrlToBytes(opts.pngDataUrl || "");
    var isLandscape = Boolean(opts.landscape || (opts.widthPx > 0 && opts.heightPx > 0 && opts.widthPx > opts.heightPx));
    var wPx = (Number(opts.widthPx) > 0 && isFinite(Number(opts.widthPx))) ? Number(opts.widthPx) : (isLandscape ? 1600 : 1654);
    var hPx = (Number(opts.heightPx) > 0 && isFinite(Number(opts.heightPx))) ? Number(opts.heightPx) : (isLandscape ? 1130 : 2339);

    // Fit crisp onto 1 A4 page leaving clean room at bottom for the APA 7 clickable Note!
    // 1 mm = 36000 EMU. Margins = 15 mm (850 twips).
    var maxW = isLandscape ? 9288000 : 6264000; // 258 mm landscape, 174 mm portrait
    var maxH = isLandscape ? 5580000 : 8424000; // 155 mm landscape, 234 mm portrait
    var scale = Math.min(maxW / wPx, maxH / hPx);
    var cxEmu = Math.max(1, Math.round(wPx * scale));
    var cyEmu = Math.max(1, Math.round(hPx * scale));

    var relReg = createRelRegistry();
    var imgRelId = relReg.addImage("media/image1.png");
    var bodyParts = [];

    if (opts.annexHeading) {
      bodyParts.push(buildParagraphXml(opts.annexHeading, { bold: true, size: 22, spaceBefore: 0, spaceAfter: 60 }, relReg));
    }
    if (opts.annexSubtitle) {
      bodyParts.push(buildParagraphXml(opts.annexSubtitle, { italic: true, size: 20, color: "334155", spaceBefore: 0, spaceAfter: 100 }, relReg));
    }
    bodyParts.push(buildInlineImageParagraphXml(imgRelId, cxEmu, cyEmu, opts.annexHeading || "Annexe Officielle BIVEC Open Lab"));

    var verifyUrl = String(opts.verifyUrl || "https://somosbivec.com/fr/verifier/").trim();
    var linkLabelFor = {};
    if (verifyUrl && verifyUrl.length > 72 && verifyUrl.indexOf("somosbivec.com/v/#") !== -1) {
      linkLabelFor[verifyUrl] = "https://somosbivec.com/fr/verifier/ (ouvrir la vérification cryptographique)";
    }
    var captionTxt = opts.captionText ||
      ("Attestation émise automatiquement par BIVEC Open Lab (0 donnée personnelle). Vérification publique et cryptographique : " + verifyUrl + ".");
    bodyParts.push(buildParagraphXml(captionTxt, {
      prefixItalic: "Note. ",
      size: 18,
      color: "334155",
      spaceBefore: 60,
      spaceAfter: 0,
      line: 252,
      linkLabelFor: linkLabelFor
    }, relReg));

    var blob = packageAndDownloadDocx({
      filename: opts.filename || "BIVEC_Anexo_Oficial.docx",
      title: opts.annexHeading || "Annexe Officielle BIVEC Open Lab",
      nowIso: nowIso,
      landscape: isLandscape,
      marginTwips: 850,
      bodyParts: bodyParts,
      relReg: relReg,
      pngBytes: pngBytes,
      returnBlob: Boolean(opts.returnBlob)
    });
    if (!opts.returnBlob) track("export_click", opts.toolSlug || "anexo-word");
    return blob;
  }

  /**
   * Backward-compatible structured methodology & consent table annex (.docx) with clickable offline verify URL
   */
  function downloadStudyAnnexDocx(info) {
    info = info || {};
    var verifyHref = info.offlineVerifyUrl || info.verifyUrl || "https://somosbivec.com/fr/verifier/";
    var rows = [
      ["Code de l'étude", info.studyCode || "—"],
      ["Instrument validé", info.instrumentName || "Instrument ouvert BIVEC"],
      ["Institution / contexte", info.institution || "Non précisée"],
      ["Cadre éthique et réglementaire", info.legalFramework || "Helsinki / CIOMS / RGPD · Anonyme (zéro donnée personnelle)"],
      ["Référence comité d'éthique", info.ceishRef || "Non déclarée"],
      ["Protocoles reçus (N)", String(info.totalN || 0)],
      ["Protocoles valides (n)", String(info.validN || 0)],
      ["Couverture du consentement", (info.consentedN || 0) + " / " + (info.totalN || 0) + " (avant l'item 1)"],
      ["Date du premier enregistrement (UTC)", info.firstRecordUtc || "—"],
      ["Date du dernier enregistrement (UTC)", info.lastRecordUtc || "—"],
      ["Sceau cryptographique", info.verifySeal || "—"],
      ["Vérification cryptographique", verifyHref]
    ];
    return downloadTableDocx({
      filename: "BIVEC_Attestation_Etude_" + String(info.studyCode || "Study").replace(/[^A-Za-z0-9_-]/g, "") + ".docx",
      tableNumber: "Annexe Méthodologique",
      tableTitle: "Attestation technique de passation numérique et vérification des données (anonyme)",
      headers: ["Paramètre auditable", "Enregistrement vérifié"],
      rows: rows,
      alignments: ["left", "left"],
      instrumentId: info.instrumentId || "",
      toolUrl: "https://somosbivec.com/fr/verifier/",
      lang: "fr",
      note: "Cette attestation certifie uniquement des indicateurs agrégés de collecte sans conserver aucun nom, courriel ni identifiant personnel. Tout membre du jury ou comité d'éthique peut vérifier son authenticité sur " + verifyHref + ".",
      paragraphs: [
        "La collecte des données a été réalisée via la plateforme ouverte BIVEC Open Lab (https://somosbivec.com/fr/) de manière anonyme (sans nom complet, numéro d'identité ni adresse courriel des participants), avec recueil électronique obligatoire du consentement éclairé avant le premier item et contrôle automatique de qualité psychométrique.",
        "Sur les " + (info.totalN || 0) + " protocoles reçus pour l'étude " + (info.studyCode || "") + ", " + (info.validN || 0) + " ont satisfait aux critères psychométriques de validité temporelle et de cohérence interne (" + Math.max(0, (info.totalN || 0) - (info.validN || 0)) + " signalés pour révision). Fenêtre enregistrée : premier enregistrement " + (info.firstRecordUtc || "—") + ", dernier enregistrement " + (info.lastRecordUtc || "—") + ". Vérification permanente : " + verifyHref + "."
      ],
      toolSlug: "anexo-metodologico",
      returnBlob: Boolean(info.returnBlob)
    });
  }

  /* Rich HTML APA 7 table clipboard copy (pastes directly into Microsoft Word / Google Docs with APA rules) */
  function buildRichApaHtml(headers, rows, title, alignments) {
    function e(s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    var ths = headers.map(function (h, i) {
      var al = (alignments && alignments[i]) || (i === 0 ? "left" : "center");
      return '<th style="font-family:\'Times New Roman\',Times,serif;font-size:11pt;font-weight:700;text-align:' + al + ';padding:5pt 7pt;border-top:1.5pt solid #000;border-bottom:0.75pt solid #000;border-left:none;border-right:none;color:#000;background:transparent;">' + e(h) + '</th>';
    }).join("");
    var trs = rows.map(function (r, rIdx) {
      var isLast = rIdx === rows.length - 1;
      var bb = isLast ? "border-bottom:1.5pt solid #000;" : "border-bottom:none;";
      var tds = r.map(function (c, i) {
        var al = (alignments && alignments[i]) || (i === 0 ? "left" : "center");
        return '<td style="font-family:\'Times New Roman\',Times,serif;font-size:11pt;text-align:' + al + ';padding:4pt 7pt;border-top:none;border-left:none;border-right:none;' + bb + 'color:#000;">' + e(c) + '</td>';
      }).join("");
      return "<tr>" + tds + "</tr>";
    }).join("");
    var cap = title
      ? '<p style="font-family:\'Times New Roman\',Times,serif;font-size:12pt;font-weight:700;margin:0 0 4pt;color:#000;">Tableau 1</p><p style="font-family:\'Times New Roman\',Times,serif;font-size:12pt;font-style:italic;margin:0 0 8pt;color:#000;">' + e(title) + '</p>'
      : "";
    var note = '<p style="font-family:\'Times New Roman\',Times,serif;font-size:10pt;margin:6pt 0 0;color:#000;"><em>Note.</em> Source : auteur\u00b7e ; calculs v\u00e9rifi\u00e9s avec BIVEC Open Lab (https://somosbivec.com/).</p>';
    return cap + '<table style="border-collapse:collapse;width:100%;font-family:\'Times New Roman\',Times,serif;font-size:11pt;color:#000;"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>' + note;
  }

  function extractTableMatrix(tableEl) {
    if (!tableEl) return null;
    var headers = Array.prototype.slice.call(tableEl.querySelectorAll("thead th")).map(function (el) { return el.textContent.trim(); });
    var bodyRows = Array.prototype.slice.call(tableEl.querySelectorAll("tbody tr")).map(function (tr) {
      return Array.prototype.slice.call(tr.querySelectorAll("td,th")).map(function (el) { return el.textContent.trim(); });
    }).filter(function (r) { return r.length > 1 || (r.length === 1 && r[0] && !/esperando|pega al menos/i.test(r[0])); });
    if (!bodyRows.length) return null;
    if (!headers.length) headers = bodyRows.shift();
    return { headers: headers, rows: bodyRows };
  }

  function flashBtn(btn, label) {
    if (!btn || btn.nodeType !== 1) return;
    if (!btn.dataset.bvcOrigText) btn.dataset.bvcOrigText = btn.textContent;
    if (btn.__bvcT) clearTimeout(btn.__bvcT);
    btn.textContent = label;
    btn.classList.add("bvc-copied");
    btn.__bvcT = setTimeout(function () {
      btn.textContent = btn.dataset.bvcOrigText || btn.textContent;
      btn.classList.remove("bvc-copied");
      btn.__bvcT = null;
    }, 1800);
  }

  function copyRichApaTable(target, btn, onDone) {
    var data = (target && target.nodeType === 1) ? extractTableMatrix(target) : target;
    if (!data || !data.rows || !data.rows.length) return Promise.resolve(false);
    var tsv = data.headers.join("\t") + "\n" + data.rows.map(function (r) { return r.join("\t"); }).join("\n");
    var pageH1 = (typeof document !== "undefined" && document.querySelector("h1")) ? document.querySelector("h1").textContent.trim() : "";
    var html = buildRichApaHtml(data.headers, data.rows, data.title || pageH1, data.alignments || null);
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.write === "function" && typeof ClipboardItem === "function" && window.isSecureContext !== false) {
      var item = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([tsv], { type: "text/plain" })
      });
      return navigator.clipboard.write([item]).then(function () {
        flashBtn(btn, "\u2713 Tableau APA 7 copi\u00e9");
        if (typeof onDone === "function") onDone(true);
        return true;
      }, function () {
        return window.BivecCopy ? window.BivecCopy(tsv, btn, "\u2713 Tableau copi\u00e9", onDone) : false;
      });
    }
    return window.BivecCopy ? window.BivecCopy(tsv, btn, "\u2713 Tableau copi\u00e9", onDone) : Promise.resolve(false);
  }

  function getToolCitations() {
    var h1El = (typeof document !== "undefined" && document.querySelector("h1"));
    var title = h1El ? h1El.textContent.trim() : "BIVEC Open Lab";
    var canEl = (typeof document !== "undefined" && document.querySelector('link[rel="canonical"]'));
    var url = (canEl && canEl.getAttribute("href")) || (typeof location !== "undefined" && location.href ? location.href.split(/[?#]/)[0] : SOFTWARE_URL);
    var refUrl = SOFTWARE_DOI ? ("https://doi.org/" + SOFTWARE_DOI) : url;
    var slugKey = (url.replace(/\/$/, "").split("/").pop() || "tool").replace(/[^a-z0-9]+/gi, "_").toLowerCase();
    var doiBib = SOFTWARE_DOI ? (",\n  doi = {" + SOFTWARE_DOI + "}") : "";
    var apa = "Imbaquingo Castro, J. A. (2026). " + title + " (" + CITE_UI.verLbl + " " + SOFTWARE_VER + ") [" + CITE_UI.swLbl + "]. BIVEC Open Lab. " + refUrl;
    var abnt = "IMBAQUINGO CASTRO, J. A. " + title + ". " + CITE_UI.verLbl + " " + SOFTWARE_VER + ". BIVEC Open Lab, 2026. Software web. Dispon\u00edvel em: " + refUrl + ".";
    var iso690 = "IMBAQUINGO CASTRO, Jaime Alexander, 2026. " + title + " [logiciel]. Version " + SOFTWARE_VER + ". BIVEC Open Lab. Disponible \u00e0 l\u2019adresse\u00a0: " + refUrl;
    var vancouver = "Imbaquingo Castro JA. " + title + " [Internet]. " + CITE_UI.verLbl + " " + SOFTWARE_VER + ". BIVEC Open Lab; 2026. " + CITE_UI.availLbl + " " + refUrl;
    var bibtex = "@software{bivec_" + slugKey + "_2026,\n  author = {Imbaquingo Castro, Jaime Alexander},\n  title = {{" + title + "}},\n  year = {2026},\n  version = {" + SOFTWARE_VER + "},\n  publisher = {BIVEC Open Lab},\n  url = {" + url + "}" + doiBib + ",\n  note = {ORCID: 0009-0001-3526-946X}\n}";
    var risLines = [
      "TY  - COMP",
      "AU  - Imbaquingo Castro, Jaime Alexander",
      "TI  - " + title,
      "PY  - 2026",
      "VL  - " + SOFTWARE_VER,
      "PB  - BIVEC Open Lab",
      "UR  - " + url
    ];
    if (SOFTWARE_DOI) risLines.push("DO  - " + SOFTWARE_DOI);
    risLines.push("N1  - ORCID: https://orcid.org/0009-0001-3526-946X", "ER  - ");
    return {
      slug: slugKey,
      apa: apa,
      abnt: abnt,
      iso690: iso690,
      vancouver: vancouver,
      bibtex: bibtex,
      ris: risLines.join("\r\n") + "\r\n"
    };
  }

  function getCurrentToolCitation() {
    var c = getToolCitations();
    return c[CITE_UI.defaultFmt] || c.apa;
  }

  function copyBivecCitation(btn, customText) {
    var cite = customText || getCurrentToolCitation();
    if (window.BivecCopy) return window.BivecCopy(cite, btn, CITE_UI.copied);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(cite).then(function () { flashBtn(btn, CITE_UI.copied); return true; });
    }
    return Promise.resolve(false);
  }

  function downloadRisFile(cites) {
    if (!cites || !cites.ris || typeof Blob === "undefined") return;
    var blob = new Blob([cites.ris], { type: "application/x-research-info-systems;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bivec_" + (cites.slug || "tool") + "_2026.ris";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function mountCalcCiteDrawer() {
    if (typeof document === "undefined") return;
    if (document.getElementById("bvcCalcCiteBox")) return;
    if (document.querySelector(".st-shell, .st-cite-mini, .cite-box, #citeBox")) return;
    var main = document.querySelector("main") || document.body;
    if (!main) return;
    if (!document.getElementById("bvcCiteDrawerStyle")) {
      var st = document.createElement("style");
      st.id = "bvcCiteDrawerStyle";
      st.textContent =
        ".bvc-cite-d{margin:1.35rem 0 1.25rem;border:1px solid #E2E8F0;border-radius:12px;background:#F8FAFC;color:#334155;font-size:0.8125rem;line-height:1.55}" +
        ".bvc-cite-d>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.68rem .95rem;min-height:44px;font-weight:600;color:#1E293B;user-select:none}" +
        ".bvc-cite-d>summary::-webkit-details-marker{display:none}" +
        ".bvc-cite-s-l{display:inline-flex;align-items:center;gap:.45rem;min-width:0}" +
        ".bvc-cite-s-r{display:inline-flex;align-items:center;gap:.45rem;font-size:0.8125rem;font-weight:500;color:#64748B;white-space:nowrap}" +
        ".bvc-cite-chev{transition:transform .16s ease;display:inline-block}" +
        ".bvc-cite-d[open] .bvc-cite-chev{transform:rotate(180deg)}" +
        ".bvc-cite-bd{padding:0 .95rem .9rem;border-top:1px solid #E2E8F0}" +
        ".bvc-cite-tabs{display:flex;flex-wrap:wrap;gap:.35rem;padding:.65rem 0 .5rem}" +
        ".bvc-cite-tab{flex:0 0 auto;border:1px solid #CBD5E1;background:#FFFFFF;color:#334155;border-radius:999px;padding:.24rem .68rem;font:600 .76rem/1.3 inherit;cursor:pointer;min-height:30px}" +
        ".bvc-cite-tab.on{background:#142B47;border-color:#142B47;color:#FFFFFF}" +
        ".bvc-cite-pre{margin:0 0 .65rem;padding:.7rem .82rem;border:1px solid #E2E8F0;border-radius:12px;background:#FFFFFF;color:#0F172A;font-size:0.8125rem;line-height:1.55;overflow-wrap:anywhere;white-space:pre-wrap}" +
        ".bvc-cite-pre.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.8125rem}" +
        ".bvc-cite-act{display:flex;flex-wrap:wrap;gap:.45rem;align-items:center}" +
        ".bvc-cite-act button{border:1px solid #CBD5E1;background:#FFFFFF;color:#0F172A;border-radius:12px;padding:.38rem .78rem;font:600 .78rem/1.2 inherit;cursor:pointer;min-height:36px}" +
        ".bvc-cite-act button.pri{background:#0F766E;border-color:#0F766E;color:#FFFFFF}" +
        ".bvc-cite-note{margin:.6rem 0 0;font-size:0.8125rem;color:#64748B;line-height:1.45}" +
        ".bvc-cite-note a{color:#0F766E;text-decoration:underline;text-underline-offset:2px}" +
        "html[data-theme='dark'] .bvc-cite-d{background:#111D30;border-color:#24354F;color:#CBD5E1}" +
        "html[data-theme='dark'] .bvc-cite-d>summary{color:#F1F5F9}" +
        "html[data-theme='dark'] .bvc-cite-s-r,html[data-theme='dark'] .bvc-cite-note{color:#94A3B8}" +
        "html[data-theme='dark'] .bvc-cite-bd{border-top-color:#24354F}" +
        "html[data-theme='dark'] .bvc-cite-tab{background:#18263D;border-color:#33496B;color:#CBD5E1}" +
        "html[data-theme='dark'] .bvc-cite-tab.on{background:#14B8A6;border-color:#14B8A6;color:#08121E}" +
        "html[data-theme='dark'] .bvc-cite-pre{background:#0B1322;border-color:#24354F;color:#E2E8F0}" +
        "html[data-theme='dark'] .bvc-cite-act button{background:#18263D;border-color:#33496B;color:#F1F5F9}" +
        "html[data-theme='dark'] .bvc-cite-act button.pri{background:#14B8A6;border-color:#14B8A6;color:#08121E}" +
        "html[data-theme='dark'] .bvc-cite-note a{color:#5EEAD4}" +
        "@media(max-width:480px){.bvc-cite-s-r .bvc-cite-bdg{display:none}}" +
        "@media print{.bvc-cite-d{display:none!important}}";
      document.head.appendChild(st);
    }

    var cites = getToolCitations();
    var fmtLabels = { apa: "APA 7", abnt: "ABNT (NBR 6023)", iso690: "ISO 690", vancouver: "Vancouver", bibtex: "BibTeX" };
    var activeFmt = CITE_UI.defaultFmt || "apa";

    var det = document.createElement("details");
    det.id = "bvcCalcCiteBox";
    det.className = "bvc-cite-d";

    var sum = document.createElement("summary");
    sum.innerHTML =
      '<span class="bvc-cite-s-l"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>' +
      xmlEsc(CITE_UI.summary) + '</span></span>' +
      '<span class="bvc-cite-s-r"><span class="bvc-cite-bdg">' + xmlEsc(CITE_UI.badges) + '</span><span class="bvc-cite-chev" aria-hidden="true">\u25be</span></span>';
    det.appendChild(sum);

    var bd = document.createElement("div");
    bd.className = "bvc-cite-bd";

    var tabs = document.createElement("div");
    tabs.className = "bvc-cite-tabs";
    tabs.setAttribute("role", "tablist");

    var pre = document.createElement("div");
    pre.className = "bvc-cite-pre";
    pre.textContent = cites[activeFmt] || cites.apa;

    function selectFmt(f) {
      activeFmt = f;
      pre.textContent = cites[f] || cites.apa;
      pre.classList.toggle("mono", f === "bibtex");
      Array.prototype.slice.call(tabs.querySelectorAll("button")).forEach(function (b) {
        var on = b.dataset.fmt === f;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
    }

    (CITE_UI.fmts || ["apa", "vancouver", "bibtex"]).forEach(function (f) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.className = "bvc-cite-tab" + (f === activeFmt ? " on" : "");
      tb.dataset.fmt = f;
      tb.setAttribute("role", "tab");
      tb.setAttribute("aria-selected", String(f === activeFmt));
      tb.textContent = fmtLabels[f] || f.toUpperCase();
      tb.addEventListener("click", function () { selectFmt(f); });
      tabs.appendChild(tb);
    });

    var act = document.createElement("div");
    act.className = "bvc-cite-act";
    var btnCopy = document.createElement("button");
    btnCopy.type = "button";
    btnCopy.className = "pri";
    btnCopy.textContent = CITE_UI.copyBtn;
    btnCopy.addEventListener("click", function () { copyBivecCitation(btnCopy, cites[activeFmt] || cites.apa); });

    var btnRis = document.createElement("button");
    btnRis.type = "button";
    btnRis.textContent = CITE_UI.risBtn;
    btnRis.addEventListener("click", function () { downloadRisFile(cites); });

    act.appendChild(btnCopy);
    act.appendChild(btnRis);

    var note = document.createElement("p");
    note.className = "bvc-cite-note";
    note.innerHTML = xmlEsc(CITE_UI.note) + ' <a href="' + xmlEsc(CITE_UI.aboutUrl) + '">' + xmlEsc(CITE_UI.aboutLbl) + '</a> · <a href="https://orcid.org/0009-0001-3526-946X" target="_blank" rel="noopener noreferrer">ORCID</a>';

    bd.appendChild(tabs);
    bd.appendChild(pre);
    bd.appendChild(act);
    bd.appendChild(note);
    det.appendChild(bd);

    var fuentes = main.querySelector(".bvc-fuentes");
    if (fuentes && fuentes.parentNode) {
      fuentes.parentNode.insertBefore(det, fuentes.nextSibling);
    } else {
      main.appendChild(det);
    }
  }

  function findNearestTableForButton(btn) {
    var sel = btn.getAttribute("data-apa-table");
    if (sel) return document.querySelector(sel);
    // Walk up from button's container to locate the closest scoped table (never hijack a page-wide first table when multiple tables exist)
    var node = btn.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      var tbls = node.querySelectorAll("table");
      if (tbls.length === 1) return tbls[0];
      if (tbls.length > 1) {
        // Pick the last table appearing BEFORE the button in DOM order, or the first table right AFTER it
        var before = null, after = null;
        for (var i = 0; i < tbls.length; i++) {
          var pos = btn.compareDocumentPosition(tbls[i]);
          if (pos & 2) before = tbls[i]; // DOCUMENT_POSITION_PRECEDING
          else if ((pos & 4) && !after) after = tbls[i]; // DOCUMENT_POSITION_FOLLOWING
        }
        return before || after || tbls[0];
      }
      node = node.parentElement;
    }
    return null;
  }

  function initCalcToolbarEnhancer() {
    if (typeof document === "undefined" || typeof location === "undefined") return;
    if (!/^\/herramientas\/[^/]+\//.test((document.documentElement.getAttribute("data-es")||location.pathname))) return;
    // 1. Upgrade plain "Copier le tableau" buttons without hijacking custom multi-table handlers
    Array.prototype.slice.call(document.querySelectorAll("button")).forEach(function (btn) {
      var oc = (btn.getAttribute("onclick") || "").trim();
      var txt = (btn.textContent || "").trim();
      if (btn.dataset.bvcRichTable) return;
      // Never hijack buttons with explicit parameterized handlers (e.g. copyTsv('posthoc'), copyTable(2), copyPostHoc())
      var hasCustomArgs = oc && /\([^)\s]/.test(oc);
      var isGenericCopyTsv = /^copyTsv\s*\(\s*\)\s*;?$/i.test(oc);
      var isPlainCopyBtn = !oc && /^(copiar tabla|copy table|copiar tabela|copier le tableau)$/i.test(txt);
      var hasExplicitTarget = Boolean(btn.getAttribute("data-apa-table"));
      if ((hasExplicitTarget || isGenericCopyTsv || isPlainCopyBtn) && !hasCustomArgs) {
        btn.dataset.bvcRichTable = "1";
        btn.title = "Copie le tableau au format APA 7 (prêt à coller dans Word ou Google Docs)";
        btn.addEventListener("click", function (ev) {
          var tbl = findNearestTableForButton(btn);
          if (tbl && extractTableMatrix(tbl)) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            copyRichApaTable(tbl, btn);
          }
        }, true);
      }
    });
    // 2. Add 1-click localized citation button to the primary export toolbar (never in Paste/Import bars!)
    if (!document.getElementById("bvcCiteSelfBtn")) {
      var exportBtn = Array.prototype.slice.call(document.querySelectorAll(".btn-row button")).find(function (b) {
        var label = (b.textContent || "").trim();
        if (/\b(pegar|importar|cargar|pega|paste|import|upload|colar|carregar|coller|importer)\b/i.test(label)) return false;
        return /(descargar|exportar|generar|download|export|baixar|gerar|t\u00e9l\u00e9charger|exporter|g\u00e9n\u00e9rer)\b[^]*?(word|docx)|(copiar|copy|copier)\s+(p\u00e1rrafo|tabla|table|tabela|tableau|paragraph|par\u00e1grafo|paragraphe)/i.test(label);
      });
      var row = exportBtn ? exportBtn.closest(".btn-row") : (!document.querySelector(".st-cite-mini") ? document.querySelector(".st-export-actions") : null);
      if (row) {
        var citeBtn = document.createElement("button");
        citeBtn.type = "button";
        citeBtn.id = "bvcCiteSelfBtn";
        citeBtn.className = row.classList.contains("st-export-actions") ? "st-btn st-btn-sm" : "btn btn-soft";
        citeBtn.textContent = CITE_UI.toolbarBtn;
        citeBtn.title = getCurrentToolCitation();
        citeBtn.addEventListener("click", function () { copyBivecCitation(citeBtn); });
        var stMsg = row.querySelector(".st-msg, [role='status']");
        if (stMsg) row.insertBefore(citeBtn, stMsg);
        else row.appendChild(citeBtn);
      }
    }
    // 3. Mount discreet collapsed-by-default citation disclosure at the bottom of calculator pages
    mountCalcCiteDrawer();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCalcToolbarEnhancer);
    else initCalcToolbarEnhancer();
  }

  global.BivecCopyApaTable = copyRichApaTable;
  global.BivecDocxApa7 = {
    version: "2.2.0",
    SOFTWARE_VER: SOFTWARE_VER,
    SOFTWARE_DOI: SOFTWARE_DOI,
    BFES_DOI: BFES_DOI,
    BFES_CONCEPT_DOI: BFES_CONCEPT_DOI,
    SOFTWARE_CITATION: SOFTWARE_CITATION.replace(/\*/g, ""),
    BFES_CITATION: BFES_CITATION.replace(/\*/g, ""),
    track: track,
    downloadTableDocx: downloadTableDocx,
    downloadImageAnnexDocx: downloadImageAnnexDocx,
    downloadStudyAnnexDocx: downloadStudyAnnexDocx,
    copyRichApaTable: copyRichApaTable,
    copyBivecCitation: copyBivecCitation,
    getCurrentToolCitation: getCurrentToolCitation,
    getToolCitations: getToolCitations,
    showPostExportToast: showPostExportToast,
    buildAuditCapsule: buildAuditCapsule,
    _internal: {
      buildStyledRuns: buildStyledRuns,
      buildLinkedRuns: buildLinkedRuns,
      buildApaTableXml: buildApaTableXml,
      computeProportionalColWidths: computeProportionalColWidths,
      buildRichApaHtml: buildRichApaHtml,
      findNearestTableForButton: findNearestTableForButton,
      sha256HexSync: sha256HexSync,
      buildAuditCapsule: buildAuditCapsule
    },
    _internals: {
      buildZipBlob: buildZipBlob,
      createRelRegistry: createRelRegistry,
      buildParagraphXml: buildParagraphXml,
      buildApaTableXml: buildApaTableXml,
      packageAndDownloadDocx: packageAndDownloadDocx,
      xmlEsc: xmlEsc
    }
  };
})(window);

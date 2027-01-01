/* BIVEC Open Lab — Zero-Dependency ISO 29500 OOXML (.xlsx / .docx) + SVG->600 DPI PNG Exporter */
(function (global) {
  "use strict";

  var te = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

  function toUtf8(str) {
    if (te) return te.encode(String(str));
    var s = unescape(encodeURIComponent(String(str)));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  // Strict XML 1.0 sanitizer: strips invalid control chars, U+FFFE/U+FFFF, and lone UTF-16 surrogates
  function xmlEsc(v) {
    var s = String(v == null ? "" : v);
    var clean = "";
    for (var i = 0; i < s.length; i++) {
      var cp = s.charCodeAt(i);
      if (cp >= 0xD800 && cp <= 0xDBFF) {
        var nx = i + 1 < s.length ? s.charCodeAt(i + 1) : 0;
        if (nx >= 0xDC00 && nx <= 0xDFFF) {
          clean += s[i] + s[i + 1];
          i++;
        }
        continue;
      }
      if (cp >= 0xDC00 && cp <= 0xDFFF) continue;
      if (cp === 0x09 || cp === 0x0A || cp === 0x0D || (cp >= 0x20 && cp <= 0xD7FF) || (cp >= 0xE000 && cp <= 0xFFFD)) {
        clean += s[i];
      }
    }
    return clean
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  // CRC-32 table
  var CRC_TABLE = new Uint32Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[n] = c >>> 0;
  }
  function crc32(bytes) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // Build Store-mode ZIP (100% compatible with Excel, Word, LibreOffice, macOS, Windows)
  function buildZip(files) {
    var locals = [];
    var centrals = [];
    var offset = 0;
    for (var i = 0; i < files.length; i++) {
      var nameBytes = toUtf8(files[i].name);
      var dataBytes = files[i].data instanceof Uint8Array ? files[i].data : toUtf8(files[i].data);
      var crc = crc32(dataBytes);
      var local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
      var lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034B50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x599F, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      local.set(dataBytes, 30 + nameBytes.length);
      locals.push(local);

      var central = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014B50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x599F, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);
      centrals.push(central);
      offset += local.length;
    }
    var cdSize = centrals.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var out = new Uint8Array(offset + cdSize + 22);
    var pos = 0;
    for (var j = 0; j < locals.length; j++) { out.set(locals[j], pos); pos += locals[j].length; }
    for (var m = 0; m < centrals.length; m++) { out.set(centrals[m], pos); pos += centrals[m].length; }
    out.set(eocd, pos);
    return out;
  }

  function colRef(idx) {
    var s = "";
    var n = idx + 1;
    while (n > 0) {
      var r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function safeSheetName(name, fallback) {
    var clean = String(name || fallback || "Sheet")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, "")
      .replace(/[\[\]\*\?\/\\:]/g, " ")
      .replace(/^'+|'+$/g, "")
      .trim()
      .slice(0, 31)
      .replace(/^'+|'+$/g, "")
      .trim();
    if (!clean || /^history$/i.test(clean)) clean = clean ? (clean.slice(0, 26) + "_Data") : (fallback || "Sheet");
    return clean;
  }

  // Build valid multi-sheet ISO 29500 .xlsx binary (Uint8Array)
  function buildXlsxBytes(sheets) {
    if (!Array.isArray(sheets) || !sheets.length) sheets = [{ name: "Sheet1", rows: [[""]] }];
    var files = [];
    var ctOverrides = [];
    var wbSheets = [];
    var wbRels = [];

    var usedNames = Object.create(null);
    for (var s = 0; s < sheets.length; s++) {
      var sh = sheets[s] || {};
      var sid = s + 1;
      var baseName = safeSheetName(sh.name, "Sheet" + sid);
      var sname = baseName;
      var dupIdx = 2;
      while (usedNames[sname.toLowerCase()]) {
        var suf = "_" + dupIdx++;
        sname = baseName.slice(0, 31 - suf.length) + suf;
      }
      usedNames[sname.toLowerCase()] = true;
      ctOverrides.push('<Override PartName="/xl/worksheets/sheet' + sid + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>');
      wbSheets.push('<sheet name="' + xmlEsc(sname) + '" sheetId="' + sid + '" r:id="rId' + sid + '"/>');
      wbRels.push('<Relationship Id="rId' + sid + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + sid + '.xml"/>');

      var rowsXml = [];
      var rows = sh.rows || [];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r] || [];
        var cells = [];
        for (var c = 0; c < row.length; c++) {
          var val = row[c];
          if (val === null || val === undefined || val === "") continue;
          var ref = colRef(c) + (r + 1);
          var sty = r === 0 ? ' s="1"' : '';
          if (typeof val === "number" && isFinite(val)) {
            cells.push('<c r="' + ref + '"' + sty + '><v>' + val + '</v></c>');
          } else {
            var sv = String(val);
            if (sv.length > 32767) sv = Array.from(sv).slice(0, 32766).join("");
            var st = sv.replace(/^[\s\u00A0\u200B\uFEFF]+/, "");
            var isNeg = /^-\s*\d+(?:[.,]\d+)?(?:e[+-]?\d+)?$/i.test(st);
            if (/^[=+@|\t\r\n＝＋－＠]/.test(sv) || /^[=+@|＝＋－＠]/.test(st) || (/^[-－]/.test(st) && !isNeg)) sv = "'" + sv;
            if (sv.length > 32767) sv = Array.from(sv).slice(0, 32767).join("");
            cells.push('<c r="' + ref + '" t="inlineStr"' + sty + '><is><t xml:space="preserve">' + xmlEsc(sv) + '</t></is></c>');
          }
        }
        rowsXml.push('<row r="' + (r + 1) + '">' + cells.join("") + '</row>');
      }
      var sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<sheetData>' + rowsXml.join("") + '</sheetData></worksheet>';
      files.push({ name: "xl/worksheets/sheet" + sid + ".xml", data: sheetXml });
    }

    var stylesId = sheets.length + 1;
    wbRels.push('<Relationship Id="rId' + stylesId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');

    files.unshift(
      {
        name: "[Content_Types].xml",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
          ctOverrides.join("") + '</Types>'
      },
      {
        name: "_rels/.rels",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
          '</Relationships>'
      },
      {
        name: "xl/workbook.xml",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          '<sheets>' + wbSheets.join("") + '</sheets></workbook>'
      },
      {
        name: "xl/_rels/workbook.xml.rels",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          wbRels.join("") + '</Relationships>'
      },
      {
        name: "xl/styles.xml",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
          '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF142B47"/><name val="Calibri"/></font></fonts>' +
          '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill></fills>' +
          '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
          '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
          '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>' +
          '</styleSheet>'
      }
    );
    return buildZip(files);
  }

  // Build valid ISO 29500 .docx binary (supports paragraphs, headings, APA tables, and optional PNG figure)
  function buildDocxBytes(spec) {
    var bodyParts = [];
    var mediaFiles = [];
    var rels = [];
    var relSeq = 1;
    var blocks = spec.blocks || [];

    function pXml(text, opts) {
      opts = opts || {};
      var pPr = '<w:pPr>';
      if (opts.align) pPr += '<w:jc w:val="' + opts.align + '"/>';
      if (opts.spacingAfter != null || opts.spacingBefore != null || opts.line != null) {
        pPr += '<w:spacing' +
          (opts.spacingBefore != null ? ' w:before="' + opts.spacingBefore + '"' : '') +
          (opts.spacingAfter != null ? ' w:after="' + opts.spacingAfter + '"' : '') +
          (opts.line != null ? ' w:line="' + opts.line + '" w:lineRule="auto"' : '') + '/>';
      }
      if (opts.pageBreakBefore) pPr += '<w:pageBreakBefore/>';
      pPr += '</w:pPr>';
      var rPr = '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>';
      if (opts.bold) rPr += '<w:b/>';
      if (opts.italic) rPr += '<w:i/>';
      if (opts.size) rPr += '<w:sz w:val="' + opts.size + '"/><w:szCs w:val="' + opts.size + '"/>';
      if (opts.color) rPr += '<w:color w:val="' + opts.color + '"/>';
      rPr += '</w:rPr>';
      return '<w:p>' + pPr + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r></w:p>';
    }

    function tableXml(headers, rows) {
      var nCols = Math.max(1, (headers || []).length);
      var colW = Math.floor(9360 / nCols);
      var grid = '<w:tblGrid>' + Array(nCols + 1).join('<w:gridCol w:w="' + colW + '"/>') + '</w:tblGrid>';
      var tblPr = '<w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders>' +
        '<w:top w:val="single" w:sz="8" w:space="0" w:color="142B47"/>' +
        '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="142B47"/>' +
        '<w:insideH w:val="none"/><w:insideV w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>' +
        '</w:tblBorders></w:tblPr>';
      var trs = [];
      if (headers && headers.length) {
        var hCells = headers.map(function (h) {
          return '<w:tc><w:tcPr><w:tcW w:w="' + colW + '" w:type="dxa"/>' +
            '<w:tcBorders><w:bottom w:val="single" w:sz="6" w:space="0" w:color="142B47"/></w:tcBorders>' +
            '<w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/></w:tcPr>' +
            pXml(h, { bold: true, size: 20, spacingBefore: 60, spacingAfter: 60, color: "142B47" }) + '</w:tc>';
        }).join("");
        trs.push('<w:tr><w:trPr><w:tblHeader/></w:trPr>' + hCells + '</w:tr>');
      }
      for (var r = 0; r < (rows || []).length; r++) {
        var cells = (rows[r] || []).map(function (val) {
          return '<w:tc><w:tcPr><w:tcW w:w="' + colW + '" w:type="dxa"/></w:tcPr>' +
            pXml(val == null ? "" : String(val), { size: 20, spacingBefore: 40, spacingAfter: 40 }) + '</w:tc>';
        }).join("");
        trs.push('<w:tr>' + cells + '</w:tr>');
      }
      return '<w:tbl>' + tblPr + grid + trs.join("") + '</w:tbl>';
    }

    function imageXml(pngBytes, widthPx, heightPx, altText) {
      var id = relSeq++;
      var rId = "rId" + id;
      var fname = "media/image" + id + ".png";
      mediaFiles.push({ name: "word/" + fname, data: pngBytes });
      rels.push('<Relationship Id="' + rId + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="' + fname + '"/>');
      // Fit within 6.2 inches wide (5669280 EMU); enforce positive dimensions (ST_PositiveCoordinate)
      var wPx = (typeof widthPx === "number" && isFinite(widthPx) && widthPx > 0) ? widthPx : 900;
      var hPx = (typeof heightPx === "number" && isFinite(heightPx) && heightPx > 0) ? heightPx : 600;
      var maxCx = 5669280;
      var maxCy = 7000000;
      var aspect = hPx / Math.max(1, wPx);
      var cx = maxCx;
      var cy = Math.max(1, Math.round(cx * aspect));
      if (cy > maxCy) {
        cy = maxCy;
        cx = Math.max(1, Math.round(cy / aspect));
      }
      return '<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="120"/></w:pPr><w:r><w:drawing>' +
        '<wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">' +
        '<wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
        '<wp:docPr id="' + id + '" name="Picture ' + id + '" descr="' + xmlEsc(altText || "Figure") + '"/>' +
        '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
        '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
        '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
        '<pic:nvPicPr><pic:cNvPr id="' + id + '" name="image' + id + '.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
        '<pic:blipFill><a:blip r:embed="' + rId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
        '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>' +
        '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
    }

    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.type === "title") bodyParts.push(pXml(b.text, { bold: true, size: 32, align: b.align || "left", spacingAfter: 140, color: "142B47", pageBreakBefore: b.pageBreak }));
      else if (b.type === "h1") bodyParts.push(pXml(b.text, { bold: true, size: 26, align: b.align || "left", spacingBefore: 220, spacingAfter: 100, color: "142B47", pageBreakBefore: b.pageBreak }));
      else if (b.type === "h2") bodyParts.push(pXml(b.text, { bold: true, size: 23, spacingBefore: 160, spacingAfter: 80, color: "0F766E" }));
      else if (b.type === "note") bodyParts.push(pXml(b.text, { italic: true, size: 20, spacingBefore: 80, spacingAfter: 120, color: "475569" }));
      else if (b.type === "table") bodyParts.push(tableXml(b.headers, b.rows));
      else if (b.type === "image" && b.pngBytes) bodyParts.push(imageXml(b.pngBytes, b.width, b.height, b.alt));
      else bodyParts.push(pXml(b.text || "", { size: 22, align: b.align, spacingAfter: 120, line: b.doubleSpaced ? 480 : 276, bold: b.bold, italic: b.italic }));
    }

    var mTop = spec.marginTop || 1440;     // 1 inch = 1440 twips (APA 7)
    var mRight = spec.marginRight || 1440;
    var mBottom = spec.marginBottom || 1440;
    var mLeft = spec.marginLeft || 1440;

    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<w:body>' + bodyParts.join("") +
      '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/>' +
      '<w:pgMar w:top="' + mTop + '" w:right="' + mRight + '" w:bottom="' + mBottom + '" w:left="' + mLeft + '" w:header="720" w:footer="720" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>';

    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      (mediaFiles.length ? '<Default Extension="png" ContentType="image/png"/>' : '') +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '</Types>';

    var files = [
      { name: "[Content_Types].xml", data: ct },
      {
        name: "_rels/.rels",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
          '</Relationships>'
      },
      {
        name: "word/_rels/document.xml.rels",
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          rels.join("") + '</Relationships>'
      },
      { name: "word/document.xml", data: docXml }
    ].concat(mediaFiles);

    return buildZip(files);
  }

  function triggerDownload(bytesOrBlob, filename, mime) {
    var blob = bytesOrBlob instanceof Blob ? bytesOrBlob : new Blob([bytesOrBlob], { type: mime || "application/octet-stream" });
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, filename, { directo: !/\.pdf$/i.test(filename) });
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
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 4500);
  }

  // Convert an inline SVG string into a crisp high-DPI PNG (iOS Safari <= 15 MP safe)
  function svgToPng(svgStr, width, height, scale) {
    scale = scale || 3;
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      var url = URL.createObjectURL(svgBlob);
      img.onload = function () {
        try {
          var effScale = scale;
          var cw = Math.round(width * effScale);
          var ch = Math.round(height * effScale);
          var maxPixels = 15000000; // Stay safely under iOS Safari's 16.77 MP canvas cap
          if (cw * ch > maxPixels) {
            var shrink = Math.sqrt(maxPixels / (cw * ch));
            cw = Math.max(300, Math.floor(cw * shrink));
            ch = Math.max(200, Math.floor(ch * shrink));
          }
          var canvas = document.createElement("canvas");
          canvas.width = cw;
          canvas.height = ch;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          URL.revokeObjectURL(url);
          canvas.toBlob(function (blob) {
            try { canvas.width = 0; canvas.height = 0; } catch (e) {}
            if (!blob) return reject(new Error("Canvas toBlob failed"));
            blob.arrayBuffer().then(function (buf) {
              resolve({ blob: blob, bytes: new Uint8Array(buf), width: cw, height: ch });
            });
          }, "image/png");
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function (err) {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function toCsvString(headers, rows) {
    function esc(v) {
      var s = String(v == null ? "" : v);
      var trimmed = s.replace(/^[\s\u00A0]+/, "");
      // OWASP A03 CSV Formula Injection shield: neutralize direct or leading-space formula triggers while preserving pure negative numbers
      var isPureNegNum = /^-\s*\d+(?:[.,]\d+)?(?:e[+-]?\d+)?$/i.test(trimmed);
      if (/^[=+@\t\r]/.test(s) || /^[=+@]/.test(trimmed) || (/^-/.test(trimmed) && !isPureNegNum)) {
        s = "'" + s;
      }
      if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }
    var out = [headers.map(esc).join(",")];
    for (var i = 0; i < rows.length; i++) out.push((rows[i] || []).map(esc).join(","));
    return "\uFEFF" + out.join("\r\n");
  }

  // International decimal parser: handles ES/PT/FR comma decimals, unicode minus (−), full-width IME digits, and EU/US/FR thousands separators
  function parseLocaleNumber(val) {
    if (typeof val === "number") return isFinite(val) ? val : NaN;
    if (val === null || val === undefined) return NaN;
    var s = String(val);
    // Normalize full-width digits & symbols (IME) + unicode minus / en-dash / em-dash
    s = s.replace(/[\uFF10-\uFF19]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    })
    .replace(/\uFF0E/g, ".")
    .replace(/\uFF0C/g, ",")
    .replace(/\uFF0B/g, "+")
    .replace(/[\uFF0D\u2212\u2013\u2014]/g, "-")
    .replace(/[\u00A0\u202F]/g, " ")
    .trim();
    if (!s) return NaN;
    // Strip French/SI grouping spaces strictly between digits (e.g. "1 234,56" -> "1234,56")
    s = s.replace(/(?<=\d) +(?=\d)/g, "");
    // Guard fallback for engines without lookbehind (just in case)
    while (/\d +\d/.test(s)) s = s.replace(/(\d) +(\d)/g, "$1$2");

    var hasDot = s.indexOf(".") !== -1;
    var hasComma = s.indexOf(",") !== -1;
    if (hasDot && hasComma) {
      // Whichever appears last is the decimal separator (1.234,56 vs 1,234.56)
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (hasComma) {
      var commas = s.match(/,/g);
      if (commas && commas.length > 1) {
        s = s.replace(/,/g, "");
      } else {
        s = s.replace(",", ".");
      }
    } else if (hasDot) {
      var dots = s.match(/\./g);
      if (dots && dots.length > 1) {
        s = s.replace(/\./g, "");
      }
    }
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  // Prevent accidental mouse-wheel mutation of focused <input type="number"> while scrolling pages
  function guardWheelNumbers(rootEl) {
    if (!rootEl || rootEl.__bvcWheelGuarded) return;
    rootEl.__bvcWheelGuarded = true;
    rootEl.addEventListener("wheel", function () {
      var ae = typeof document !== "undefined" ? document.activeElement : null;
      if (ae && ae.tagName === "INPUT" && ae.type === "number" && rootEl.contains(ae)) {
        ae.blur();
      }
    }, { passive: true });
  }

  // Reliable 1-click clipboard copy with fallback and live button feedback
  function copyTextWithFeedback(btn, text, copiedLabel, origLabel) {
    function flash() {
      if (!btn) return;
      var restore = origLabel || btn.getAttribute("data-orig-lbl") || btn.textContent;
      if (!btn.getAttribute("data-orig-lbl")) btn.setAttribute("data-orig-lbl", restore);
      btn.textContent = copiedLabel || "Copied!";
      clearTimeout(btn.__bvcCopyTimer);
      btn.__bvcCopyTimer = setTimeout(function () {
        btn.textContent = btn.getAttribute("data-orig-lbl") || restore;
      }, 1700);
    }
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(flash).catch(function () {
        fallbackCopy(text);
        flash();
      });
    } else {
      fallbackCopy(text);
      flash();
    }
    function fallbackCopy(t) {
      try {
        var ta = document.createElement("textarea");
        ta.value = t;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch (e) {}
    }
  }

  // Persistent localStorage for non-clinical diagrams (PRISMA/CONSORT/Genogram); strictly ephemeral sessionStorage for clinical tools (0-PII)
  function _draftStore(key) {
    try {
      if (/^(prisma|consort|genogram)/i.test(String(key || "")) && typeof localStorage !== "undefined") return localStorage;
    } catch (e) {}
    try {
      if (typeof sessionStorage !== "undefined") return sessionStorage;
    } catch (e) {}
    return null;
  }
  function saveDraft(key, data) {
    try {
      var st = _draftStore(key);
      if (st) st.setItem("bivec:ev:" + key, JSON.stringify(data));
    } catch (e) {}
  }
  function loadDraft(key) {
    try {
      var st = _draftStore(key);
      var raw = st ? st.getItem("bivec:ev:" + key) : null;
      if (!raw && typeof sessionStorage !== "undefined") raw = sessionStorage.getItem("bivec:ev:" + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function clearDraft(key) {
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem("bivec:ev:" + key);
      if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("bivec:ev:" + key);
    } catch (e) {}
  }

  global.BivecOoxmlKit = {
    xmlEsc: xmlEsc,
    buildZip: buildZip,
    buildXlsxBytes: buildXlsxBytes,
    buildDocxBytes: buildDocxBytes,
    triggerDownload: triggerDownload,
    svgToPng: svgToPng,
    toCsvString: toCsvString,
    parseLocaleNumber: parseLocaleNumber,
    guardWheelNumbers: guardWheelNumbers,
    copyTextWithFeedback: copyTextWithFeedback,
    saveDraft: saveDraft,
    loadDraft: loadDraft,
    clearDraft: clearDraft
  };

  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecOoxmlKit;
})(typeof window !== "undefined" ? window : globalThis);

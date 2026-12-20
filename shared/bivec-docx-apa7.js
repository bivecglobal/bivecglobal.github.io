/* BIVEC Open Lab — Pure Browser APA 7 Word (.docx) Generator + Master DOI Citation + Zero-Cookie Telemetry */
(function (global) {
  "use strict";

  var API_BASE = "https://api.somosbivec.com";
  var MASTER_DOI = "https://doi.org/10.5281/zenodo.25072172";
  var MASTER_CITATION =
    "Imbaquingo Castro, J. A. (2026). BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional en español (v1.5) [Software]. BIVEC Open Lab. " +
    MASTER_DOI +
    " · https://somosbivec.com/";

  /* Zero-cookie, 0-PII 4-event funnel counter (view | calc | export_click | upgrade_click) */
  function track(eventName, toolSlug) {
    try {
      if (!eventName || !toolSlug) return;
      var payload = JSON.stringify({ event: String(eventName), tool: String(toolSlug) });
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon(API_BASE + "/api/telemetry/event", blob);
      } else {
        fetch(API_BASE + "/api/telemetry/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true
        }).catch(function () {});
      }
    } catch (e) {}
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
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

  function buildZipBlob(entries) {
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
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
  }

  function buildParagraphXml(text, opts) {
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

    var rPr = '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>';
    if (opts.bold) rPr += '<w:b/>';
    if (opts.italic) rPr += '<w:i/>';
    if (opts.color) rPr += '<w:color w:val="' + opts.color + '"/>';
    rPr += '<w:sz w:val="' + (opts.size || 24) + '"/><w:szCs w:val="' + (opts.size || 24) + '"/></w:rPr>';

    if (opts.prefixItalic) {
      var pRpr = '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:i/><w:sz w:val="' + (opts.size || 20) + '"/><w:szCs w:val="' + (opts.size || 20) + '"/></w:rPr>';
      var nRpr = '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="' + (opts.size || 20) + '"/><w:szCs w:val="' + (opts.size || 20) + '"/></w:rPr>';
      return '<w:p>' + pPr +
        '<w:r>' + pRpr + '<w:t xml:space="preserve">' + xmlEsc(opts.prefixItalic) + '</w:t></w:r>' +
        '<w:r>' + nRpr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r>' +
        '</w:p>';
    }

    return '<w:p>' + pPr + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r></w:p>';
  }

  /**
   * Builds a strict APA 7th Edition table XML:
   * - Horizontal rules ONLY: top of header, bottom of header, bottom of last row
   * - ZERO vertical borders, ZERO heavy grid shading
   */
  function buildApaTableXml(headers, rows, alignments) {
    var colCount = headers.length || 1;
    var totalTwips = 9360; // 6.5 in printable width on A4/Letter with 1 in margins
    var colW = Math.floor(totalTwips / colCount);
    var grid = '<w:tblGrid>' + headers.map(function () { return '<w:gridCol w:w="' + colW + '"/>'; }).join('') + '</w:tblGrid>';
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
      return '<w:tc><w:tcPr><w:tcBorders>' +
        '<w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>' +
        '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/>' +
        '<w:left w:val="none"/><w:right w:val="none"/></w:tcBorders></w:tcPr>' +
        buildParagraphXml(h, { bold: true, size: 20, align: al, spaceBefore: 0, spaceAfter: 0 }) +
        '</w:tc>';
    }).join('');
    var trXml = '<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' + headCells + '</w:tr>';

    for (var r = 0; r < rows.length; r++) {
      var isLast = r === rows.length - 1;
      var rowArr = rows[r];
      var cells = rowArr.map(function (val, ci) {
        var al = (alignments && alignments[ci]) || (ci === 0 ? "left" : "center");
        var btm = isLast ? '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>' : '<w:bottom w:val="none"/>';
        return '<w:tc><w:tcPr><w:tcBorders><w:top w:val="none"/>' + btm + '<w:left w:val="none"/><w:right w:val="none"/></w:tcBorders></w:tcPr>' +
          buildParagraphXml(val, { size: 20, align: al, spaceBefore: 0, spaceAfter: 0 }) +
          '</w:tc>';
      }).join('');
      trXml += '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + cells + '</w:tr>';
    }

    return '<w:tbl>' + tblPr + grid + trXml + '</w:tbl>';
  }

  /**
   * Downloads a native APA 7th Edition .docx file containing:
   *  - Table number (bold) + Table title (italic)
   *  - Strictly formatted APA 7 table (3 horizontal borders only)
   *  - APA 7 Note + Methodological interpretation paragraphs
   *  - Reference block pointing to BIVEC's Master DOI + source tool URL
   */
  function downloadTableDocx(opts) {
    opts = opts || {};
    var filename = opts.filename || "BIVEC_Tabla_APA7.docx";
    var tableNumber = opts.tableNumber || "Tabla 1";
    var tableTitle = opts.tableTitle || "Resultados estadísticos generados en BIVEC Open Lab";
    var headers = opts.headers || [];
    var rows = opts.rows || [];
    var alignments = opts.alignments || null;
    var note = opts.note || "";
    var paragraphs = Array.isArray(opts.paragraphs) ? opts.paragraphs : [];
    var extraRefs = Array.isArray(opts.references) ? opts.references : [];
    var toolSlug = opts.toolSlug || "tool";
    var nowIso = new Date().toISOString().slice(0, 10);

    var bodyParts = [];
    bodyParts.push(buildParagraphXml("BIVEC OPEN LAB · SALIDA LISTA EN FORMATO APA 7 (CÁLCULO LOCAL 0 PII)", {
      bold: true, size: 18, color: "475569", spaceBefore: 0, spaceAfter: 180
    }));
    bodyParts.push(buildParagraphXml(tableNumber, { bold: true, size: 24, spaceBefore: 60, spaceAfter: 80 }));
    bodyParts.push(buildParagraphXml(tableTitle, { italic: true, size: 24, spaceBefore: 0, spaceAfter: 160 }));
    if (headers.length && rows.length) {
      bodyParts.push(buildApaTableXml(headers, rows, alignments));
    }
    if (note) {
      bodyParts.push(buildParagraphXml(note, { prefixItalic: "Nota. ", size: 20, spaceBefore: 120, spaceAfter: 200, line: 276 }));
    }
    if (paragraphs.length) {
      bodyParts.push(buildParagraphXml("Redacción sugerida para el capítulo de Resultados / Metodología", {
        bold: true, size: 24, spaceBefore: 240, spaceAfter: 120
      }));
      paragraphs.forEach(function (p) {
        bodyParts.push(buildParagraphXml(p, { size: 24, spaceBefore: 0, spaceAfter: 160, line: 360 }));
      });
    }
    bodyParts.push(buildParagraphXml("Referencias sugeridas (APA 7)", {
      bold: true, size: 24, spaceBefore: 240, spaceAfter: 120
    }));
    extraRefs.forEach(function (ref) {
      bodyParts.push(buildParagraphXml(ref, { size: 22, hanging: true, spaceBefore: 0, spaceAfter: 120, line: 276 }));
    });
    bodyParts.push(buildParagraphXml(MASTER_CITATION, { size: 22, hanging: true, spaceBefore: 0, spaceAfter: 160, line: 276 }));
    bodyParts.push(buildParagraphXml(
      "Generado localmente el " + nowIso + " en https://somosbivec.com/herramientas/" + toolSlug + "/ · Cero datos enviados a servidor · Verificación abierta: https://somosbivec.com/permanencia/",
      { italic: true, size: 18, color: "64748B", spaceBefore: 140, spaceAfter: 0 }
    ));

    var docXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
        '<w:body>' +
          bodyParts.join('') +
          '<w:sectPr>' +
            '<w:pgSz w:w="11906" w:h="16838"/>' +
            '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>' +
          '</w:sectPr>' +
        '</w:body>' +
      '</w:document>';

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '</Types>';

    var rels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '</Relationships>';

    var coreXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + xmlEsc(tableTitle) + '</dc:title>' +
        '<dc:creator>BIVEC Open Lab (somosbivec.com)</dc:creator>' +
        '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + 'T00:00:00Z</dcterms:created>' +
        '<dcterms:modified xsi:type="dcterms:W3CDTF">' + nowIso + 'T00:00:00Z</dcterms:modified>' +
      '</cp:coreProperties>';

    var blob = buildZipBlob([
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rels },
      { name: "docProps/core.xml", content: coreXml },
      { name: "word/document.xml", content: docXml }
    ]);

    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".docx") ? filename : (filename + ".docx");
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 800);

    track("export_click", toolSlug);
  }

  /**
   * Downloads a standalone 2-page Methodology & Consent Annex (.docx) for thesis / CEISH juries
   * embedding the permanent offline ECDSA P-256 verification URL!
   */
  function downloadStudyAnnexDocx(info) {
    info = info || {};
    var rows = [
      ["Código de estudio", info.studyCode || "—"],
      ["Instrumento validado", info.instrumentName || "Instrumento abierto BIVEC"],
      ["Institución / contexto", info.institution || "No especificada"],
      ["Marco ético y legal", info.legalFramework || "Helsinki / CIOMS · 0 PII"],
      ["Referencia CEISH / IRB", info.ceishRef || "No declarada"],
      ["Protocolos recibidos (N)", String(info.totalN || 0)],
      ["Protocolos válidos (n)", String(info.validN || 0)],
      ["Cobertura de consentimiento", (info.consentedN || 0) + " / " + (info.totalN || 0) + " (previo al Ítem 1)"],
      ["Ventana temporal (UTC)", info.windowUtc || "—"],
      ["Sello criptográfico", info.verifySeal || "—"],
      ["Verificación perpetua offline", info.offlineVerifyUrl || info.verifyUrl || "https://somosbivec.com/v/"]
    ];
    downloadTableDocx({
      filename: "BIVEC_Anexo_Metodologico_" + String(info.studyCode || "Estudio").replace(/[^A-Za-z0-9_-]/g, "") + ".docx",
      tableNumber: "Anexo Metodológico Oficial",
      tableTitle: "Constancia de recolección psicométrica sin datos personales (0 PII) y verificación de integridad",
      headers: ["Parámetro auditable", "Registro verificado"],
      rows: rows,
      alignments: ["left", "left"],
      note: "Esta constancia certifica únicamente métricas agregadas de recolección sin almacenar nombres, correos ni identificadores personales. Cualquier miembro del tribunal o comité de ética puede comprobar su autenticidad escaneando o abriendo el enlace de verificación perpetua offline en https://somosbivec.com/v/.",
      paragraphs: [
        "La recolección de datos se realizó mediante la infraestructura abierta BIVEC Open Lab (somosbivec.com) bajo arquitectura de cero datos personales identificables (0 PII), con aceptación electrónica obligatoria del consentimiento informado previa al primer ítem y control automático de calidad de respuesta.",
        "De los " + (info.totalN || 0) + " protocolos recibidos en el estudio " + (info.studyCode || "") + ", " + (info.validN || 0) + " superaron los criterios psicométricos de validez temporal y consistencia interna (" + Math.max(0, (info.totalN || 0) - (info.validN || 0)) + " marcados para revisión). La integridad del registro puede verificarse de forma independiente y permanente en " + (info.offlineVerifyUrl || info.verifyUrl || "https://somosbivec.com/v/") + "."
      ],
      toolSlug: "anexo-metodologico"
    });
  }

  global.BivecDocxApa7 = {
    MASTER_DOI: MASTER_DOI,
    MASTER_CITATION: MASTER_CITATION,
    track: track,
    downloadTableDocx: downloadTableDocx,
    downloadStudyAnnexDocx: downloadStudyAnnexDocx
  };
})(window);

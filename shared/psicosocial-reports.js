/* ==========================================================================
 * BIVEC Open Lab · Generador Oficial de Informes Word (.docx) y Excel (.xlsx)
 * Suites Psicosociales: NOM-035-STPS-2018 (México) y MDT-58 (Ecuador · 2026)
 * 100 % local en navegador (0 dependencias externas, ECMA-376 estricto).
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BivecPsicoReports = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // -------------------------------------------------------------------------
  // 1. Minimal Store-Mode ZIP + CRC32 (ECMA-376 OpenXML compatible)
  // -------------------------------------------------------------------------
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

  function buildZip(entries) {
    var locals = [], centrals = [], off = 0;
    entries.forEach(function (e) {
      var nm = strBytes(e.name);
      var dt = (e.content instanceof Uint8Array) ? e.content : strBytes(e.content);
      var crc = crc32(dt);
      var lh = new Uint8Array(30 + nm.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(8, 0, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, dt.length, true);
      dv.setUint32(22, dt.length, true);
      dv.setUint16(26, nm.length, true);
      lh.set(nm, 30);
      locals.push(lh, dt);

      var ch = new Uint8Array(46 + nm.length);
      var cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, dt.length, true);
      cdv.setUint32(24, dt.length, true);
      cdv.setUint16(28, nm.length, true);
      cdv.setUint32(42, off, true);
      ch.set(nm, 46);
      centrals.push(ch);
      off += lh.length + dt.length;
    });
    var cSize = centrals.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, entries.length, true);
    edv.setUint16(10, entries.length, true);
    edv.setUint32(12, cSize, true);
    edv.setUint32(16, off, true);
    var out = new Uint8Array(off + cSize + 22);
    var pos = 0;
    locals.concat(centrals, [eocd]).forEach(function (part) { out.set(part, pos); pos += part.length; });
    return out;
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
    try {
      return new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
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
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    return bytes;
  }

  // -------------------------------------------------------------------------
  // 2. Strict ECMA-376 OpenXML .docx Helpers
  // -------------------------------------------------------------------------
  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 20;
    var col = opts.color || "111827";
    var sb = opts.before != null ? opts.before : 40;
    var sa = opts.after != null ? opts.after : 80;
    var pBdr = opts.leftAccent
      ? '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + (opts.accentColor || "0F766E") + '"/></w:pBdr>'
      : (opts.topRule ? '<w:pBdr><w:top w:val="single" w:sz="12" w:space="6" w:color="111827"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var font = opts.serif ? "Georgia" : "Calibri";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pb = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + pb + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xEsc(text) + '</w:t></w:r></w:p>';
  }

  function h2Xml(text) {
    return pXml(text, { bold: true, size: 24, color: "0F2744", before: 200, after: 80, leftAccent: true, accentColor: "0F766E" });
  }

  function tblXml(headers, rows, colWidths) {
    var totalW = 9360;
    var widths = colWidths || headers.map(function () { return Math.floor(totalW / headers.length); });
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>'
      + '<w:tblBorders>'
      + '<w:top w:val="single" w:sz="8" w:space="0" w:color="0F2744"/>'
      + '<w:left w:val="none"/>'
      + '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="0F2744"/>'
      + '<w:right w:val="none"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
      + '<w:insideV w:val="none"/>'
      + '</w:tblBorders>'
      + '<w:tblCellMar><w:top w:w="75" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    function mkCell(txt, w, opts) {
      opts = opts || {};
      var shdXml = opts.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.fill + '"/>' : "";
      var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + shdXml + '</w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="20" w:after="20"/>' + jc + '</w:pPr><w:r>'
        + '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
        + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
        + '<w:color w:val="' + (opts.color || "111827") + '"/><w:sz w:val="' + (opts.sz || 18) + '"/></w:rPr>'
        + '<w:t xml:space="preserve">' + xEsc(txt) + '</w:t></w:r></w:p></w:tc>';
    }

    var trs = [];
    trs.push("<w:tr><w:trPr><w:tblHeader/></w:trPr>" + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F1F5F9", color: "0F2744", sz: 18 });
    }).join("") + "</w:tr>");

    rows.forEach(function (r) {
      trs.push("<w:tr>" + r.map(function (val, i) {
        var isObj = val && typeof val === "object";
        return mkCell(isObj ? val.t : val, widths[i], isObj ? val : {});
      }).join("") + "</w:tr>");
    });
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  function packageDocx(parts, title) {
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
      + parts.join("")
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'
      + '</w:body></w:document>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
    var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
      + '<dc:title>' + xEsc(title) + '</dc:title><dc:creator>BIVEC Open Lab</dc:creator>'
      + '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:created></cp:coreProperties>';
    return buildZip([
      { name: "[Content_Types].xml", content: ct },
      { name: "_rels/.rels", content: rootRels },
      { name: "word/document.xml", content: docXml },
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: core }
    ]);
  }

  // -------------------------------------------------------------------------
  // 3. Pure Client-Side Native OpenXML .xlsx Builder (Zero External Deps)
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

  function buildXlsx(sheets) {
    // sheets: [{ name: "Resumen", rows: [[...], [...]] }]
    var wbSheets = [];
    var wbRels = [];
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

      var rowXmls = (sh.rows || []).map(function (row, rIdx) {
        var rNum = rIdx + 1;
        var cells = row.map(function (val, cIdx) {
          var ref = colLetter(cIdx) + rNum;
          var styleAttr = rIdx === 0 ? ' s="1"' : "";
          if (typeof val === "number" && isFinite(val)) {
            return '<c r="' + ref + '"' + styleAttr + '><v>' + val + '</v></c>';
          }
          return '<c r="' + ref + '" t="inlineStr"' + styleAttr + '><is><t>' + xEsc(val == null ? "" : val) + '</t></is></c>';
        }).join("");
        return '<row r="' + rNum + '">' + cells + '</row>';
      }).join("");

      var sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
        + rowXmls + '</sheetData></worksheet>';
      entries.push({ name: "xl/worksheets/sheet" + sId + ".xml", content: sheetXml });
    });

    wbRels.push('<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');

    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0F2744"/><name val="Calibri"/></font></fonts>'
      + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill></fills>'
      + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'
      + '</styleSheet>';

    var wbXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheets>' + wbSheets.join("") + '</sheets></workbook>';

    var wbRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + wbRels.join("") + '</Relationships>';

    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';

    var ctXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + ctOverrides.join("") + '</Types>';

    entries.unshift(
      { name: "[Content_Types].xml", content: ctXml },
      { name: "_rels/.rels", content: rootRels },
      { name: "xl/workbook.xml", content: wbXml },
      { name: "xl/_rels/workbook.xml.rels", content: wbRelsXml },
      { name: "xl/styles.xml", content: stylesXml }
    );
    return buildZip(entries);
  }

  // -------------------------------------------------------------------------
  // 4. NOM-035-STPS-2018 (México) — Informe Oficial Numeral 7.7 (.docx) + .xlsx
  // -------------------------------------------------------------------------
  function buildNom035Numeral77Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result; // individual or group result from BivecNOM035
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var guide = (res && res.guide) || opts.guide || "g2";
    var dateStr = opts.dateStr || todayES();
    var parts = [];

    parts.push(pXml("BIVEC OPEN LAB · INFORME DE RESULTADOS NOM-035-STPS-2018 (NUMERAL 7.7)", { bold: true, size: 16, color: "475569", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Informe de Identificación y Análisis de Factores de Riesgo Psicosocial", { bold: true, serif: true, size: 30, color: "0F2744", before: 20, after: 40 }));
    parts.push(pXml("Instrumento aplicado: " + (res.title || ("Guía de Referencia " + guide.toUpperCase())) + " | Fecha de emisión: " + dateStr, { size: 18, color: "475569", before: 0, after: 120 }));

    // a) Datos del centro de trabajo
    parts.push(h2Xml("a) Datos del centro de trabajo"));
    parts.push(tblXml(
      ["Campo obligatorio (Numeral 7.7)", "Información registrada"],
      [
        ["Nombre, denominación o razón social", org.name || "[Completar razón social del centro de trabajo]"],
        ["Domicilio", org.address || "[Completar domicilio completo]"],
        ["Actividad principal", org.activity || "[Completar giro o actividad económica principal]"],
        ["Total de trabajadores (N) / Muestra evaluada (n)", (org.totalWorkers || (isGroup ? res.n : 1)) + " / " + (isGroup ? res.n : 1)]
      ],
      [3600, 5760]
    ));

    // b) Objetivo
    parts.push(h2Xml("b) Objetivo"));
    parts.push(pXml("Identificar y analizar los factores de riesgo psicosocial" + (guide === "g3" ? " y evaluar el entorno organizacional" : "") + " en el centro de trabajo conforme a la Norma Oficial Mexicana NOM-035-STPS-2018 (DOF, 23 de octubre de 2018), a fin de determinar el nivel de riesgo por categoría y dominio y establecer el Programa de Intervención correspondiente."));

    // c) Principales actividades realizadas en el centro de trabajo
    parts.push(h2Xml("c) Principales actividades realizadas en el centro de trabajo"));
    parts.push(pXml(org.activitiesDesc || "Operaciones administrativas, técnicas, comerciales y de soporte conforme al giro declarado del centro de trabajo. (Editar este párrafo para describir los procesos operativos específicos antes de archivar en la carpeta STPS)."));

    // d) Método utilizado
    parts.push(h2Xml("d) Método utilizado (Numeral 7.4 y 7.5)"));
    var sampleNote = guide === "g3"
      ? "Para centros de trabajo de más de 50 trabajadores se aplica la Guía de Referencia III (72 reactivos, 5 categorías y 10 dominios) con cálculo determinista oficial DOF y muestra representativa verificada con la Ecuación 1 (numeral 7.2, 95 % de confianza y 5 % de margen de error)."
      : "Para centros de trabajo de 16 a 50 trabajadores se aplica la Guía de Referencia II (46 reactivos, 4 categorías y 8 dominios) a la totalidad de los trabajadores conforme al numeral 7.1 inciso a) y las tablas oficiales de calificación del DOF.";
    parts.push(pXml(sampleNote + " La captura se realizó en modalidad anónima (0 PII) con blindaje estadístico de confidencialidad (supresión de áreas con n < 5) y motor determinista auditable de BIVEC Open Lab (somosbivec.com/nom-035/)."));

    // e) Resultados obtenidos
    parts.push(h2Xml("e) Resultados obtenidos"));
    var cFinalVal = isGroup ? res.cFinalMean : res.cFinal;
    parts.push(pXml("Calificación final del cuestionario (C_final): " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " puntos — Nivel de riesgo: " + (res.levelLabel || "").toUpperCase(), { bold: true, size: 22, color: "0F2744", shade: "F8FAFC", before: 60, after: 100 }));

    if (res.categories && res.categories.length) {
      parts.push(pXml("Resultados por Categoría", { bold: true, size: 20, before: 80, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["Categoría NOM-035", "Promedio", "Nivel de riesgo", "% en Alto / Muy alto"] : ["Categoría NOM-035", "Puntaje", "Nivel de riesgo"],
        res.categories.map(function (c) {
          return isGroup
            ? [c.name, { t: fmtNum(c.mean, 2), align: "right" }, { t: c.levelLabel, bold: true }, { t: fmtNum(c.highRiskPct, 1) + " %", align: "right" }]
            : [c.name, { t: String(c.score), align: "right" }, { t: c.levelLabel, bold: true }];
        }),
        isGroup ? [4100, 1400, 2160, 1700] : [5000, 1760, 2600]
      ));
    }

    if (res.domains && res.domains.length) {
      parts.push(pXml("Resultados por Dominio", { bold: true, size: 20, before: 120, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["Dominio NOM-035", "Promedio", "Nivel de riesgo", "% en Alto / Muy alto"] : ["Dominio NOM-035", "Puntaje", "Nivel de riesgo"],
        res.domains.map(function (d) {
          return isGroup
            ? [d.name, { t: fmtNum(d.mean, 2), align: "right" }, { t: d.levelLabel, bold: true }, { t: fmtNum(d.highRiskPct, 1) + " %", align: "right" }]
            : [d.name, { t: String(d.score), align: "right" }, { t: d.levelLabel, bold: true }];
        }),
        isGroup ? [4100, 1400, 2160, 1700] : [5000, 1760, 2600]
      ));
    }

    if (isGroup && res.areas && res.areas.length) {
      parts.push(pXml("Desglose por Área (blindaje de confidencialidad n >= 5)", { bold: true, size: 20, before: 120, after: 40 }));
      parts.push(tblXml(
        ["Área / Departamento", "n", "Promedio C_final", "Nivel", "% Alto / Muy alto"],
        res.areas.map(function (a) {
          if (a.suppressed) {
            return [a.area, { t: String(a.n), align: "right" }, { t: "Suprimido (n < 5)", italic: true, color: "64748B" }, "-", "-"];
          }
          return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.mean, 2), align: "right" }, { t: a.levelLabel, bold: true }, { t: fmtNum(a.highRiskPct, 1) + " %", align: "right" }];
        }),
        [3000, 900, 1760, 1900, 1800]
      ));
    }

    // f) Conclusiones
    parts.push(h2Xml("f) Conclusiones"));
    var critDoms = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
    var conclTxt = critDoms.length
      ? "Los dominios que requieren atención prioritaria en el Programa de Intervención son: " + critDoms.map(function (d) { return d.name + " (" + d.levelLabel + ")"; }).join("; ") + "."
      : "Todos los dominios evaluados se ubicaron en nivel Nulo o Bajo. Se recomienda mantener la difusión continua de la Política de Prevención y las buenas prácticas organizacionales.";
    parts.push(pXml(conclTxt));

    // g) Recomendaciones y acciones de intervención
    parts.push(h2Xml("g) Recomendaciones y acciones de intervención (Tablas 4 y 7 DOF)"));
    parts.push(pXml("Criterio oficial de acción para el nivel global (" + (res.levelLabel || "") + "): " + (res.action || "")));
    parts.push(tblXml(
      ["Dominio priorizado", "Nivel", "Acción recomendada (Numeral 8)", "Responsable", "Plazo"],
      (critDoms.length ? critDoms : (res.domains || []).slice(0, 3)).map(function (d) {
        return [d.name, d.levelLabel, "Revisar procesos, cargas y capacitación del dominio; documentar evidencia en carpeta NOM-035.", "RH / Jefatura", d.level === "muy_alto" ? "30 días" : (d.level === "alto" ? "60 días" : "90 días")];
      }),
      [2100, 1100, 3460, 1500, 1200]
    ));

    // h) Datos del responsable de la evaluación
    parts.push(h2Xml("h) Datos del responsable de la evaluación"));
    parts.push(tblXml(
      ["Nombre completo del responsable", "Cédula profesional / Cargo", "Firma"],
      [[org.evaluator || "[Nombre del responsable de la evaluación]", org.cedula || "[Número de cédula profesional / Cargo]", "________________________"]],
      [3400, 3200, 2760]
    ));
    parts.push(pXml("Nota legal: Este informe fue generado con el motor determinista NOM-035-STPS-2018 de BIVEC Open Lab (https://somosbivec.com/nom-035/). Debe revisarse, completarse con los datos del centro de trabajo y firmarse por el responsable designado antes de su archivo para inspección STPS.", { size: 16, italic: true, color: "64748B", before: 140, after: 40 }));

    return packageDocx(parts, "Informe NOM-035 Numeral 7.7 - BIVEC Open Lab");
  }

  function buildNom035Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var sheets = [
      {
        name: "Resumen_NOM035",
        rows: [
          ["Campo", "Valor"],
          ["Norma", "NOM-035-STPS-2018 (DOF 23/10/2018)"],
          ["Instrumento", res.title || res.guide],
          ["Modalidad", isGroup ? "Grupal (n = " + res.n + ")" : "Individual"],
          ["Calificación Final (C_final)", isGroup ? res.cFinalMean : res.cFinal],
          ["Nivel de Riesgo", res.levelLabel],
          ["Criterio Oficial DOF", res.action || ""]
        ]
      },
      {
        name: "Categorias_y_Dominios",
        rows: [["Tipo", "Nombre", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo", isGroup ? "% Alto/Muy alto" : "Máximo"]]
          .concat((res.categories || []).map(function (c) { return ["Categoría", c.name, isGroup ? c.mean : c.score, c.levelLabel, isGroup ? c.highRiskPct : c.max]; }))
          .concat((res.domains || []).map(function (d) { return ["Dominio", d.name, isGroup ? d.mean : d.score, d.levelLabel, isGroup ? d.highRiskPct : d.max]; }))
      }
    ];
    if (isGroup && res.areas && res.areas.length) {
      sheets.push({
        name: "Areas_k5",
        rows: [["Área", "n", "Promedio C_final", "Nivel", "% Alto/Muy alto"]].concat(
          res.areas.map(function (a) {
            return a.suppressed ? [a.area, a.n, "Suprimido (n < 5)", "-", "-"] : [a.area, a.n, a.mean, a.levelLabel, a.highRiskPct];
          })
        )
      });
    }
    return buildXlsx(sheets);
  }

  // -------------------------------------------------------------------------
  // 5. MDT-58 (Ecuador · 2026) — Informe Técnico (.docx) + Plan SUT (.docx) + .xlsx
  // -------------------------------------------------------------------------
  function buildMdt58TecnicoDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result; // individual or group result from BivecMDT58
    var isGroup = !!(res && res.n != null && res.global);
    var dateStr = opts.dateStr || todayES();
    var parts = [];

    parts.push(pXml("BIVEC OPEN LAB · INFORME TÉCNICO DE EVALUACIÓN DE RIESGOS PSICOSOCIALES (ECUADOR)", { bold: true, size: 16, color: "475569", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Evaluación de Factores de Riesgo Psicosocial (MDT-58)", { bold: true, serif: true, size: 30, color: "0F2744", before: 20, after: 40 }));
    parts.push(pXml("Marco legal vigente 2026: Decreto Ejecutivo 255 (2024), Acuerdo Ministerial MDT-2024-196 (Anexo 3 / SUT) y Acuerdo Ministerial MDT-2025-102 (reformado por MDT-2025-186, que deroga MDT-2017-0082) | Fecha: " + dateStr, { size: 17, color: "475569", before: 0, after: 120 }));

    parts.push(h2Xml("1. Datos generales de la organización y cobertura"));
    parts.push(tblXml(
      ["Campo obligatorio SUT", "Información registrada"],
      [
        ["Razón social / Institución", org.name || "[Completar razón social]"],
        ["RUC", org.ruc || "[Completar RUC]"],
        ["Ciudad / Centro de trabajo", org.city || "[Completar ciudad / sede]"],
        ["Trabajadores evaluados (n)", String(isGroup ? res.n : 1)]
      ],
      [3400, 5960]
    ));

    parts.push(h2Xml("2. Resultado global (Cuestionario Oficial MDT-58)"));
    var gScore = isGroup ? res.global.avg : res.total;
    var gBand = isGroup ? res.global.band : res.band;
    parts.push(pXml("Puntaje global: " + fmtNum(gScore, isGroup ? 2 : 0) + " / 232 puntos — Clasificación: " + gBand.label.toUpperCase() + (isGroup ? (" (Alto: " + fmtNum(res.global.pctAlto, 1) + " % | Medio: " + fmtNum(res.global.pctMedio, 1) + " % | Bajo: " + fmtNum(res.global.pctBajo, 1) + " %)") : ""), { bold: true, size: 21, color: "0F2744", shade: "F8FAFC", before: 60, after: 100 }));
    parts.push(pXml("Escala oficial MDT (1 a 4; mayor puntaje indica menor riesgo): Riesgo Alto (58 a 116), Riesgo Medio (117 a 174), Riesgo Bajo (175 a 232).", { size: 17, color: "475569" }));

    parts.push(h2Xml("3. Resultados por las 8 Dimensiones Oficiales MDT"));
    parts.push(tblXml(
      isGroup ? ["Dimensión MDT", "Promedio", "Máx.", "Nivel", "% Alto"] : ["Dimensión MDT", "Puntaje", "Máx.", "Nivel"],
      res.dimensions.map(function (d) {
        return isGroup
          ? [d.code + ". " + d.name, { t: fmtNum(d.avg, 2), align: "right" }, { t: String(d.max), align: "right" }, { t: d.band.label, bold: true }, { t: fmtNum(d.pctAlto, 1) + " %", align: "right" }]
          : [d.code + ". " + d.name, { t: String(d.score), align: "right" }, { t: String(d.max), align: "right" }, { t: d.band.label, bold: true }];
      }),
      isGroup ? [3960, 1200, 900, 1900, 1400] : [4960, 1300, 1100, 2000]
    ));

    parts.push(h2Xml("4. Desglose de la Dimensión 8 (8 Subdimensiones y Alertas MDT-2025-102)"));
    parts.push(tblXml(
      isGroup ? ["Subdimensión (D8)", "Promedio", "Nivel", "Alerta MDT-2025-102"] : ["Subdimensión (D8)", "Puntaje", "Nivel", "Alerta MDT-2025-102"],
      res.subdimensionsD8.map(function (sd) {
        return [
          sd.name,
          { t: isGroup ? fmtNum(sd.avg, 2) : String(sd.score), align: "right" },
          { t: sd.band.label, bold: true },
          { t: sd.protocolAlert ? "ACTIVAR PROTOCOLO" : "Seguimiento estándar", bold: !!sd.protocolAlert, color: sd.protocolAlert ? "B91C1C" : "475569" }
        ];
      }),
      [3560, 1200, 1900, 2700]
    ));

    if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      parts.push(h2Xml("5. Resultados por Área (confidencialidad n >= 5)"));
      var areaRows = (res.areas || []).map(function (a) {
        return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.avg, 2), align: "right" }, { t: a.band.label, bold: true }, { t: fmtNum(a.pctAlto, 1) + " %", align: "right" }];
      }).concat((res.suppressedAreas || []).map(function (s) {
        return [s.area, { t: String(s.n), align: "right" }, { t: "Suprimido (n < 5)", italic: true, color: "64748B" }, "-", "-"];
      }));
      parts.push(tblXml(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], areaRows, [3160, 900, 1600, 2100, 1600]));
    }

    parts.push(h2Xml("6. Firmas de responsabilidad (Respaldo SUT Ecuador)"));
    parts.push(tblXml(
      ["Rol", "Nombre y cargo", "Firma"],
      [
        ["Representante Legal / Empleador", org.legalRep || "[Completar]", "______________________"],
        ["Responsable Técnico SST / Psicólogo", org.evaluator || "[Completar]", "______________________"],
        ["Médico Ocupacional (si aplica)", org.doctor || "[Completar]", "______________________"],
        ["Delegado / Comité Paritario SST", org.delegate || "[Completar]", "______________________"]
      ],
      [3000, 3560, 2800]
    ));

    return packageDocx(parts, "Informe Tecnico MDT-58 Ecuador - BIVEC Open Lab");
  }

  function buildMdt58PlanSutDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [];

    parts.push(pXml("BIVEC OPEN LAB · PROGRAMA DE PREVENCIÓN DE RIESGOS PSICOSOCIALES Y PLAN ANUAL SUT", { bold: true, size: 16, color: "475569", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Programa de Prevención y Plan de Acción Anual (SUT 2026)", { bold: true, serif: true, size: 28, color: "0F2744", before: 20, after: 40 }));
    parts.push(pXml("Empresa/Institución: " + (org.name || "[Completar razón social]") + " | Base normativa: Decreto Ejecutivo 255 (2024), MDT-2024-196 (Anexo 3) y MDT-2025-102/186 | Emisión: " + dateStr, { size: 17, color: "475569", before: 0, after: 120 }));

    parts.push(h2Xml("Fase 1 y 2. Diagnóstico y Socialización"));
    parts.push(pXml("1. Aplicar el Cuestionario Oficial MDT-58 de forma anónima a todo el personal del centro de trabajo (obligatorio para organizaciones con 10 o más trabajadores). 2. Socializar los resultados agregados con la alta dirección, el Comité Paritario / Delegado de SST y todo el personal, dejando acta y registro fotográfico de respaldo para el SUT."));

    parts.push(h2Xml("Fase 3. Matriz de Intervención Priorizada (Dimensiones y Protocolo MDT-2025-102)"));
    var dims = (res && res.dimensions) || [];
    var prioritized = dims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    var planRows = (prioritized.length ? prioritized : dims.slice(0, 4)).map(function (d) {
      return [
        d.code + ". " + d.name,
        d.band ? d.band.label : "Preventivo",
        d.action || "Implementar medida preventiva y capacitación anual.",
        "Talento Humano / SST",
        d.band && d.band.key === "alto" ? "Trimestre 1" : "Trimestre 2-3",
        "Acta + Lista de asistencia SUT"
      ];
    });
    planRows.push([
      "Protocolo MDT-2025-102",
      "Obligatorio",
      "Difundir y ejecutar el Protocolo de Prevención y Atención de Discriminación, Acoso Laboral y Toda Forma de Violencia contra la Mujer en los Espacios de Trabajo (MDT-2025-102 y reforma MDT-2025-186).",
      "Talento Humano / Comité",
      "Permanente (Anual)",
      "Registro SUT + Capacitación 100 %"
    ]);
    parts.push(tblXml(
      ["Dimensión / Eje", "Prioridad", "Acción preventiva / correctiva", "Responsable", "Plazo", "Evidencia SUT"],
      planRows,
      [1700, 1000, 3160, 1200, 1000, 1300]
    ));

    parts.push(h2Xml("Fase 4 y 5. Seguimiento Semestral, Reevaluación y Registro SUT"));
    parts.push(pXml("Ejecutar revisión semestral de indicadores (% cumplimiento del cronograma >= 90 %, % personal capacitado en Protocolo MDT-2025-102 = 100 %), reevaluar con MDT-58 al cierre del ciclo anual y cargar las evidencias en el Sistema Único de Trabajo (SUT) del Ministerio del Trabajo."));

    return packageDocx(parts, "Programa Prevencion Riesgos Psicosociales SUT 2026 - BIVEC Open Lab");
  }

  function buildMdt58Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var sheets = [
      {
        name: "Resumen_MDT58",
        rows: [
          ["Campo", "Valor"],
          ["Normativa vigente", "Decreto Ejecutivo 255 (2024), MDT-2024-196 (SUT), MDT-2025-102/186"],
          ["Modalidad", isGroup ? "Grupal (n = " + res.n + ")" : "Individual"],
          ["Puntaje Global (58-232)", isGroup ? res.global.avg : res.total],
          ["Clasificación Global", isGroup ? res.global.band.label : res.band.label]
        ]
      },
      {
        name: "Dimensiones_8",
        rows: [["Código", "Dimensión", isGroup ? "Promedio" : "Puntaje", "Máximo", "Nivel", "Acción recomendada"]].concat(
          (res.dimensions || []).map(function (d) {
            return [d.code, d.name, isGroup ? d.avg : d.score, d.max, d.band.label, d.action || ""];
          })
        )
      },
      {
        name: "Subdimensiones_D8",
        rows: [["Subdimensión", isGroup ? "Promedio" : "Puntaje", "Máximo", "Nivel", "Alerta MDT-2025-102"]].concat(
          (res.subdimensionsD8 || []).map(function (sd) {
            return [sd.name, isGroup ? sd.avg : sd.score, sd.max, sd.band.label, sd.protocolAlert ? "ACTIVAR PROTOCOLO" : "Estándar"];
          })
        )
      }
    ];
    if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      sheets.push({
        name: "Areas_k5",
        rows: [["Área", "n", "Promedio", "Nivel", "% Alto"]]
          .concat((res.areas || []).map(function (a) { return [a.area, a.n, a.avg, a.band.label, a.pctAlto]; }))
          .concat((res.suppressedAreas || []).map(function (s) { return [s.area, s.n, "Suprimido (n < 5)", "-", "-"]; }))
      });
    }
    return buildXlsx(sheets);
  }

  return {
    version: "1.0.0",
    buildNom035Numeral77Docx: buildNom035Numeral77Docx,
    buildNom035Xlsx: buildNom035Xlsx,
    buildMdt58TecnicoDocx: buildMdt58TecnicoDocx,
    buildMdt58PlanSutDocx: buildMdt58PlanSutDocx,
    buildMdt58Xlsx: buildMdt58Xlsx,
    downloadNom035Docx: function (opts) {
      var bytes = buildNom035Numeral77Docx(opts);
      return triggerDownload(bytes, "Informe_NOM035_Numeral_7_7_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Xlsx: function (opts) {
      var bytes = buildNom035Xlsx(opts);
      return triggerDownload(bytes, "Resultados_NOM035_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58TecnicoDocx: function (opts) {
      var bytes = buildMdt58TecnicoDocx(opts);
      return triggerDownload(bytes, "Informe_Tecnico_MDT58_Ecuador_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58PlanSutDocx: function (opts) {
      var bytes = buildMdt58PlanSutDocx(opts);
      return triggerDownload(bytes, "Programa_Prevencion_SUT_2026_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58Xlsx: function (opts) {
      var bytes = buildMdt58Xlsx(opts);
      return triggerDownload(bytes, "Resultados_MDT58_Ecuador_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    }
  };
});

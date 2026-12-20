/* BIVEC Open Lab — Pure Browser Editable Word (.docx) Vocational Report & Bulk Classroom ZIP Exporter
 * Zero external dependencies · 100% client-side (0 PII) · Compatible with Word, Google Docs & LibreOffice
 * Enforces Chile CC BY-NC guard on commercial/white-label exports + includes mandatory USDOL/ETA attribution.
 */
(function (global) {
  "use strict";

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

  function triggerDownload(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime });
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
    var pPr = '<w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/></w:pPr>';
    return "<w:p>" + pPr + "<w:r>" + rPr + '<w:t xml:space="preserve">' + xmlEsc(text) + "</w:t></w:r></w:p>";
  }

  function tableXml(headers, rows, colWidths) {
    var totalW = 9360; // ~16.5 cm inside A4 margins
    var widths = colWidths || headers.map(function () { return Math.floor(totalW / headers.length); });
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr =
      '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>' +
      '<w:tblBorders>' +
      '<w:top w:val="single" w:sz="8" w:space="0" w:color="142B47"/>' +
      '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="142B47"/>' +
      '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>' +
      '<w:left w:val="none"/><w:right w:val="none"/><w:insideV w:val="none"/>' +
      '</w:tblBorders>' +
      '<w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>' +
      '</w:tblPr>';

    function cell(txt, w, isHdr) {
      return (
        '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' +
        (isHdr ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF3F9"/>' : "") +
        '</w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr><w:r>' +
        '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>' +
        (isHdr ? "<w:b/>" : "") +
        '<w:color w:val="' + (isHdr ? "142B47" : "0F172A") + '"/><w:sz w:val="' + (isHdr ? 18 : 18) + '"/></w:rPr>' +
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

  function wrapDocxBytes(bodyParts, docTitle) {
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var docXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      "<w:body>" +
      bodyParts.join("") +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1270" w:bottom="1134" w:left="1270"/></w:sectPr>' +
      "</w:body></w:document>";

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      "</Relationships>";

    var docRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';

    var coreXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      "<dc:title>" + xmlEsc(docTitle || "Informe de Orientación Vocacional — BIVEC Open Lab") + "</dc:title>" +
      "<dc:creator>BIVEC Open Lab</dc:creator>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + "</dcterms:created>" +
      "</cp:coreProperties>";

    return buildZipUint8([
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rootRels },
      { name: "word/document.xml", content: docXml },
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: coreXml }
    ]);
  }

  /**
   * Build editable Word (.docx) Vocational Counseling Report (brandable white-label for clinicians/orientadores)
   * Returns Uint8Array bytes (so it can either be downloaded directly OR packed into a bulk classroom ZIP!).
   */
  function buildVocationalReportDocxBytes(opts) {
    opts = opts || {};
    var res = opts.result;
    var country = opts.country || "MX";
    var commercialMode = Boolean(opts.commercialMode);
    var headerOrg = (opts.orgName || "[ESCRIBA AQUÍ SU CONSULTORIO, COLEGIO O DEPARTAMENTO DE ORIENTACIÓN / DECE]").trim();
    var counselor = (opts.counselorName || "[Nombre del profesional orientador · Cédula / Colegiado]").trim();
    var participantLabel = (opts.participantAlias || "Código anónimo / Alias: [Completar localmente]").trim();
    var today = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

    var parts = [];
    parts.push(pXml(headerOrg.toUpperCase(), { bold: true, size: 18, color: "475569", before: 0, after: 40 }));
    parts.push(pXml("INFORME DE ORIENTACIÓN VOCACIONAL Y EXPLORACIÓN DE CARRERAS", { bold: true, size: 28, color: "142B47", before: 20, after: 80, bottomBorder: true }));
    parts.push(pXml("Documento editable (.docx) preparado para entrega a familias, estudiantes o adultos en transición profesional. Puede modificar textos, añadir su logotipo e incorporar observaciones de entrevista.", { italic: true, size: 18, color: "475569", before: 40, after: 120 }));

    parts.push(tableXml(
      ["Campo de identificación (0 PII en nube)", "Registro editable"],
      [
        ["Evaluado / Código anónimo", participantLabel],
        ["Fecha de emisión", today],
        ["Profesional responsable", counselor],
        ["Instrumento base", "Intereses de Holland — O*NET® Mini Interest Profiler en Español (30 ítems)"],
        ["Código vocacional de 3 letras", res.holland_code_3 + (res.flat_profile ? " (Perfil indiferenciado: requiere entrevista ampliada)" : "")],
        ["Mercado laboral de referencia", (opts.sourceMeta && opts.sourceMeta.country ? opts.sourceMeta.country : country) + " · " + (opts.sourceMeta ? opts.sourceMeta.source_name : "Fuentes oficiales")]
      ],
      [3400, 5960]
    ));

    parts.push(pXml("1. Perfil de Intereses Vocacionales (Hexágono de Holland · 0 a 20 puntos)", { bold: true, size: 22, color: "142B47", before: 180, after: 80 }));
    var areaRows = res.ranked_areas.map(function (a) {
      var level = a.score >= 15 ? "Muy alto" : (a.score >= 11 ? "Alto" : (a.score >= 6 ? "Moderado" : "Bajo"));
      return [a.rank + ".°", a.code + " — " + a.name_es, a.score + " / 20 (" + a.pct + "%)", level];
    });
    parts.push(tableXml(["Orden", "Área vocacional", "Puntaje", "Intensidad"], areaRows, [900, 3960, 2300, 2200]));
    parts.push(pXml("Nota metodológica: Los intereses vocacionales reflejan preferencia y motivación intrínseca hacia actividades laborales; NO miden cociente intelectual ni rendimiento académico previo.", { italic: true, size: 18, color: "475569", before: 60, after: 120 }));

    // Big Five Cross-Matrix section
    parts.push(pXml("2. Cruce Personalidad Big Five × Intereses (Persistencia y Riesgo de Desgaste)", { bold: true, size: 22, color: "142B47", before: 140, after: 80 }));
    if (res.big5_friction_diagnostics && res.big5_friction_diagnostics.length > 0) {
      res.big5_friction_diagnostics.forEach(function (d) {
        parts.push(pXml((d.type === "watch" ? "[ALERTA DE CUIDADO] " : "[FORTALEZA] ") + d.pair + ": " + d.message, { size: 19, color: "0F172A", before: 40, after: 80, leftAccent: true, shade: "F8FAFC" }));
      });
    } else {
      parts.push(pXml("No se incorporaron puntajes Big Five (BF-ES) en este corte. Recomendación: aplicar el Test Big Five (https://somosbivec.com/test-big-five-es/) para evaluar Responsabilidad (factor protector contra deserción universitaria) y Reactividad Emocional de forma independiente a los intereses (Rounds et al., 2016).", { size: 19, color: "334155", before: 40, after: 100 }));
    }

    // Top career matches & official labor market data
    parts.push(pXml("3. Familias de Carreras con Mayor Afinidad y Panorama Laboral Oficial", { bold: true, size: 22, color: "142B47", before: 140, after: 80 }));
    var careerRows = (res.top_career_matches || []).slice(0, 6).map(function (m, idx) {
      var lm = (m.labor_markets && m.labor_markets[country]) || null;
      var salTxt = "Consultar fuente nacional";
      var empTxt = "—";
      if (lm) {
        if (lm.license_nc && commercialMode) {
          salTxt = "Ver mifuturo.cl (licencia SIES CC BY-NC omitida en versión comercial)";
          empTxt = "Consulta directa gratuita";
        } else {
          salTxt = lm.salary_display || salTxt;
          empTxt = lm.employability || empTxt;
        }
      }
      return [
        (idx + 1) + ". " + m.name_es + " (CINE-F " + m.cine_f_2013 + ")",
        m.fit_pct + "% (" + m.riasec_primary + ")",
        salTxt,
        empTxt
      ];
    });
    parts.push(tableXml(["Familia profesional / carrera", "Afinidad", "Referencia salarial oficial", "Empleabilidad / demanda"], careerRows, [3200, 1460, 2400, 2300]));

    if (opts.sourceMeta) {
      parts.push(pXml("Fuente laboral oficial (" + opts.sourceMeta.country + "): " + opts.sourceMeta.source_name + " (" + opts.sourceMeta.reference_year + "). " + opts.sourceMeta.caveat + " URL: " + opts.sourceMeta.source_url, { italic: true, size: 17, color: "475569", before: 60, after: 120 }));
    }

    // Editable clinician interview & action plan section (THE #1 requested deliverable by private counselors!)
    parts.push(pXml("4. Síntesis de Entrevista Clínica / Psicopedagógica (Espacio Editable)", { bold: true, size: 22, color: "142B47", before: 140, after: 80 }));
    parts.push(pXml("• Expectativas familiares y viabilidad económica/becas: [Completar tras la entrevista con estudiante y familia]", { size: 19, before: 30, after: 60 }));
    parts.push(pXml("• Materias de mayor rendimiento y hábitos de estudio observados: [Completar]", { size: 19, before: 30, after: 60 }));
    parts.push(pXml("• Plan de exploración recomendado (próximos 30 días): [1. Revisar mallas curriculares de las 3 carreras principales; 2. Entrevistar a 1 profesional en ejercicio; 3. Contrastar acceso universitario o técnico superior]", { size: 19, before: 30, after: 120 }));

    parts.push(pXml("Firma del profesional orientador: ______________________________    Fecha: " + today, { size: 19, color: "142B47", before: 120, after: 140 }));

    // Mandatory USDOL/ETA Attribution & APA 7
    parts.push(pXml("Atribución oficial y licencia (USDOL/ETA & BIVEC Open Lab)", { bold: true, size: 18, color: "475569", before: 120, after: 40 }));
    parts.push(pXml(res.usdol_attribution || "Esta herramienta incluye información de las O*NET® Career Exploration Tools del U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilizada bajo la O*NET Tools Developer License (https://www.onetcenter.org/license_tools.html). O*NET® es una marca registrada de USDOL/ETA. USDOL/ETA no ha aprobado ni respaldado las extensiones de BIVEC Open Lab.", { size: 16, color: "475569", before: 20, after: 50 }));
    parts.push(pXml("Cita APA 7 sugerida: Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (O*NET® Mini-IP), Matriz Personalidad Big Five y Crosswalk Laboral Hispano (Manual Técnico BIVEC-MT-03, v1.0). BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/", { size: 16, color: "475569", before: 20, after: 40 }));

    return wrapDocxBytes(parts, "Informe Vocacional Editable — " + participantLabel);
  }

  function downloadVocationalReportDocx(opts) {
    var bytes = buildVocationalReportDocxBytes(opts);
    var safeAlias = String(opts.participantAlias || "Individual").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 32) || "Individual";
    triggerDownload(bytes, "Informe_Vocacional_Editable_" + safeAlias + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  /**
   * Build 1-click Bulk Classroom ZIP:
   *  - Cohort summary CSV (UTF-8 BOM for Excel + Jamovi)
   *  - SPSS scoring syntax (.sps)
   *  - Individual editable .docx report for EVERY student in the anonymous classroom cohort!
   */
  function downloadClassroomBulkZip(opts) {
    opts = opts || {};
    var records = opts.records || [];
    if (!records.length) return;
    var courseCode = String(opts.courseCode || "AULA_0PII").replace(/[^A-Za-z0-9_-]/g, "_");
    var country = opts.country || "MX";
    var entries = [];

    // 1. Cohort CSV (UTF-8 BOM)
    var csvHeaders = ["course_code", "alias_anonimo", "fecha_utc", "codigo_holland_3", "R", "I", "A", "S", "E", "C", "perfil_plano", "carrera_top_1", "afinidad_1_pct"];
    for (var q = 1; q <= 30; q++) csvHeaders.push("IP" + (q < 10 ? "0" + q : q));
    var csvLines = [csvHeaders.join(",")];
    records.forEach(function (rec) {
      var top1 = (rec.result.top_career_matches && rec.result.top_career_matches[0]) ? rec.result.top_career_matches[0] : { name_es: "", fit_pct: 0 };
      var row = [
        courseCode,
        rec.alias,
        rec.ts,
        rec.result.holland_code_3,
        rec.result.scores.R, rec.result.scores.I, rec.result.scores.A,
        rec.result.scores.S, rec.result.scores.E, rec.result.scores.C,
        rec.result.flat_profile ? 1 : 0,
        '"' + String(top1.name_es || "").replace(/"/g, '""') + '"',
        top1.fit_pct
      ].concat(rec.responses || []);
      csvLines.push(row.join(","));

      // Individual editable .docx inside informes_word/
      var docBytes = buildVocationalReportDocxBytes({
        result: rec.result,
        country: country,
        commercialMode: Boolean(opts.commercialMode),
        orgName: opts.orgName,
        counselorName: opts.counselorName,
        participantAlias: rec.alias + " (Curso: " + courseCode + ")",
        sourceMeta: opts.sourceMeta
      });
      var safeA = String(rec.alias || "EST").replace(/[^A-Za-z0-9_-]/g, "_");
      entries.push({ name: "informes_word_editables/Informe_" + safeA + ".docx", content: docBytes });
    });

    entries.unshift({ name: "Cohorte_" + courseCode + "_Excel_Jamovi.csv", content: "\uFEFF" + csvLines.join("\r\n") });
    entries.push({
      name: "BIVEC_Sintaxis_Holland_MiniIP_SPSS.sps",
      content:
        "* BIVEC Open Lab — Sintaxis SPSS para O*NET Mini-IP en Español (30 ítems, 0-4).\r\n" +
        "* Fuente oficial de ítems: USDOL/ETA (O*NET Tools Developer License).\r\n" +
        "COMPUTE R_Realista = SUM.4(IP01, IP07, IP13, IP19, IP25).\r\n" +
        "COMPUTE I_Investigativo = SUM.4(IP02, IP08, IP14, IP20, IP26).\r\n" +
        "COMPUTE A_Artistico = SUM.4(IP03, IP09, IP15, IP21, IP27).\r\n" +
        "COMPUTE S_Social = SUM.4(IP04, IP10, IP16, IP22, IP28).\r\n" +
        "COMPUTE E_Empresarial = SUM.4(IP05, IP11, IP17, IP23, IP29).\r\n" +
        "COMPUTE C_Convencional = SUM.4(IP06, IP12, IP18, IP24, IP30).\r\n" +
        "EXECUTE.\r\n" +
        "DESCRIPTIVES VARIABLES=R_Realista I_Investigativo A_Artistico S_Social E_Empresarial C_Convencional /STATISTICS=MEAN STDDEV MIN MAX.\r\n" +
        "RELIABILITY /VARIABLES=IP01 IP07 IP13 IP19 IP25 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP02 IP08 IP14 IP20 IP26 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP03 IP09 IP15 IP21 IP27 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP04 IP10 IP16 IP22 IP28 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP05 IP11 IP17 IP23 IP29 /MODEL=ALPHA.\r\n" +
        "RELIABILITY /VARIABLES=IP06 IP12 IP18 IP24 IP30 /MODEL=ALPHA.\r\n"
    });
    entries.push({
      name: "LEEME_PRIVACIDAD_0PII_Y_LICENCIA.txt",
      content:
        "PAQUETE DE ORIENTACION VOCACIONAL 0-PII — BIVEC OPEN LAB (https://somosbivec.com/orientacion-vocacional/)\r\n" +
        "======================================================================================================\r\n" +
        "Curso: " + courseCode + " | Registros: " + records.length + "\r\n" +
        "Privacidad menores (<18): Procesado 100% en su navegador. Ningun nombre, correo ni dato personal fue enviado a servidores.\r\n" +
        "Atribucion USDOL/ETA: Contiene informacion de O*NET Career Exploration Tools (USDOL/ETA) bajo O*NET Tools Developer License.\r\n"
    });

    var zipBytes = buildZipUint8(entries);
    triggerDownload(zipBytes, "BIVEC_Curso_" + courseCode + "_Informes_y_Base.zip", "application/zip");
  }

  /**
   * Turnkey Parental Consent + Minor Assent .docx for Schools / DECE / Orientadores (22 jurisdictions)
   */
  function downloadMinorConsentDocx(opts) {
    opts = opts || {};
    var countryCode = opts.country || "EC";
    var orgName = (opts.orgName || "[NOMBRE DEL CENTRO EDUCATIVO / COLEGIO / PREPARATORIA]").trim();
    var unitMap = {
      EC: { unit: "Departamento de Consejería Estudiantil (DECE)", law: "Ley Orgánica de Protección de Datos Personales (LOPDP, Art. 21 — datos de niñas, niños y adolescentes) y LOEI" },
      ES: { unit: "Departamento de Orientación Educativa", law: "Reglamento General de Protección de Datos (RGPD Art. 8) y LOPDGDD (LO 3/2018, Art. 7)" },
      CO: { unit: "Servicio de Orientación Escolar / Psicoorientación", law: "Ley Estatutaria 1581 de 2012 (Art. 7) y Decreto 1377 de 2013 (Art. 12 — interés superior y opinión del menor)" },
      MX: { unit: "Departamento de Orientación Educativa y Tutoría", law: "Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP DOF 2025 · Secretaría Anticorrupción y Buen Gobierno — SABG)" },
      PE: { unit: "Departamento Psicopedagógico / Tutoría y Orientación Educativa (TOE)", law: "Ley N.° 29733 de Protección de Datos Personales y D.S. 016-2024-JUS" },
      CL: { unit: "Unidad de Orientación Vocacional y Convivencia Escolar", law: "Ley N.° 19.628 y reforma Ley N.° 21.719 de Protección de Datos Personales" }
    };
    var meta = unitMap[countryCode] || {
      unit: "Departamento de Orientación Vocacional / Psicopedagogía",
      law: "normativa nacional de protección de datos de menores, Declaración de Helsinki y pautas éticas ITC"
    };

    var parts = [
      pXml(orgName.toUpperCase(), { bold: true, size: 18, color: "475569", before: 0, after: 40 }),
      pXml("CONSENTIMIENTO INFORMADO DE REPRESENTANTES LEGALES Y ASENTIMIENTO DEL ESTUDIANTE", { bold: true, size: 24, color: "142B47", before: 20, after: 80, bottomBorder: true }),
      pXml("Actividad: Orientación Vocacional y Exploración Profesional (Modo Aula 0-PII)", { bold: true, size: 20, color: "0F766E", before: 40, after: 100 }),
      pXml("1. Propósito de la actividad: El " + meta.unit + " aplicará el Perfil de Intereses Vocacionales de Holland (versión oficial en español O*NET® Mini-IP, 30 preguntas sobre preferencias de actividades, duración aproximada de 4 minutos) como apoyo educativo para orientar la elección de bachillerato, formación técnica o carrera universitaria. Esta actividad NO es un diagnóstico clínico, médico ni de inteligencia.", { size: 19, before: 40, after: 90 }),
      pXml("2. Protección reforzada de privacidad (Arquitectura 0-PII): La plataforma BIVEC Open Lab opera en Modo Aula 100 % local en el navegador del dispositivo. NO solicita ni almacena nombres, apellidos, correos electrónicos, números de identidad ni direcciones IP del estudiante. Los protocolos escolares están bloqueados técnicamente frente a bases de datos abiertas de investigación (encabezado de seguridad X-BIVEC-Minor-Safe). La correspondencia entre el código anónimo del estudiante (ej. EST-014) y su identidad real permanece exclusivamente bajo custodia interna del centro educativo.", { size: 19, before: 40, after: 90 }),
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

    var bytes = wrapDocxBytes(parts, "Consentimiento Parental Orientacion Vocacional (" + countryCode + ")");
    triggerDownload(bytes, "Consentimiento_Parental_Vocacional_" + countryCode + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  global.BivecVocationalExport = {
    buildVocationalReportDocxBytes: buildVocationalReportDocxBytes,
    downloadVocationalReportDocx: downloadVocationalReportDocx,
    downloadClassroomBulkZip: downloadClassroomBulkZip,
    downloadMinorConsentDocx: downloadMinorConsentDocx
  };
})(window);

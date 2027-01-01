/* BIVEC Open Lab — Pure-JS Modular PRL Audit Folder Factory (.docx + .xlsx + .zip)
 * Powers Peru (SUNAFIL), Colombia (Res. 2764), Chile (CEAL-SM SUSESO), and Spain (F-PSICO 4.1 INSST).
 * 100% local in browser (0 PII, 0 external CDN dependencies, 0 server storage).
 * Reuses BivecDocxApa7._internals for OpenXML + ZIP packaging and BivecPaywall for B2B Pro/Pass access.
 */
(function (global) {
  "use strict";

  var PENDING_SPEC_KEY = "bivec:pending_prl_spec_v1";

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, "")
      .replace(/[\uD800-\uDFFF]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function safeCellText(v) {
    var s = String(v == null ? "" : v);
    var trimmed = s.replace(/^[\s\u00A0\u200B\uFEFF]+/, "");
    var isPureNeg = /^-\s*\d+(?:[.,]\d+)?(?:e[+-]?\d+)?$/i.test(trimmed);
    if (/^[=+@|\t\r\n＝＋－＠]/.test(s) || /^[=+@|＝＋－＠]/.test(trimmed) || (/^[-－]/.test(trimmed) && !isPureNeg)) {
      s = "'" + s;
    }
    return xmlEsc(s);
  }

  function safeSlug(s) {
    return String(s || "Empresa")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 32)
      .replace(/_+$/, "") || "Empresa";
  }

  function colLetter(n) {
    var s = "";
    var v = n + 1;
    while (v > 0) {
      var m = (v - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      v = Math.floor((v - 1) / 26);
    }
    return s;
  }

  function buildSheetXml(sheet) {
    var headers = Array.isArray(sheet.headers) ? sheet.headers : [];
    var rows = Array.isArray(sheet.rows) ? sheet.rows : [];
    var widths = Array.isArray(sheet.widths) && sheet.widths.length
      ? sheet.widths
      : headers.map(function () { return 24; });

    var colsXml = widths.length
      ? "<cols>" + widths.map(function (w, i) {
          return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (Number(w) || 22) + '" customWidth="1"/>';
        }).join("") + "</cols>"
      : "";

    var rowXml = [];
    var rIdx = 1;

    if (sheet.title) {
      rowXml.push('<row r="' + rIdx + '" ht="24" customHeight="1"><c r="A' + rIdx + '" t="inlineStr" s="1"><is><t>' + safeCellText(sheet.title) + "</t></is></c></row>");
      rIdx++;
    }
    if (sheet.subtitle) {
      rowXml.push('<row r="' + rIdx + '" ht="18" customHeight="1"><c r="A' + rIdx + '" t="inlineStr" s="4"><is><t>' + safeCellText(sheet.subtitle) + "</t></is></c></row>");
      rIdx++;
    }
    if (sheet.title || sheet.subtitle) rIdx++;

    if (headers.length) {
      var hCells = headers.map(function (h, c) {
        return '<c r="' + colLetter(c) + rIdx + '" t="inlineStr" s="2"><is><t>' + safeCellText(h) + "</t></is></c>";
      }).join("");
      rowXml.push('<row r="' + rIdx + '" ht="22" customHeight="1">' + hCells + "</row>");
      rIdx++;
    }

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || [];
      var cells = [];
      for (var c = 0; c < r.length; c++) {
        var val = r[c];
        var ref = colLetter(c) + rIdx;
        if (typeof val === "number" && Number.isFinite(val)) {
          cells.push('<c r="' + ref + '" s="3"><v>' + val + "</v></c>");
        } else {
          cells.push('<c r="' + ref + '" t="inlineStr" s="3"><is><t>' + safeCellText(val) + "</t></is></c>");
        }
      }
      rowXml.push('<row r="' + rIdx + '">' + cells.join("") + "</row>");
      rIdx++;
    }

    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        colsXml +
        "<sheetData>" + rowXml.join("") + "</sheetData>" +
      "</worksheet>";
  }

  function buildXlsxUint8(sheets, buildZipBlob) {
    var safeSheets = (sheets || []).map(function (sh, idx) {
      var nm = String(sh.name || ("Hoja" + (idx + 1))).replace(/[\\/*?:[\]]/g, " ").trim().slice(0, 31) || ("Hoja" + (idx + 1));
      return { name: nm, title: sh.title, subtitle: sh.subtitle, headers: sh.headers, rows: sh.rows, widths: sh.widths };
    });

    var contentTypes =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        safeSheets.map(function (_, i) {
          return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
        }).join("") +
      "</Types>";

    var rootRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      "</Relationships>";

    var wbXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        "<sheets>" +
          safeSheets.map(function (sh, i) {
            return '<sheet name="' + xmlEsc(sh.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
          }).join("") +
        "</sheets>" +
      "</workbook>";

    var wbRels =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        safeSheets.map(function (_, i) {
          return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
        }).join("") +
        '<Relationship Id="rId' + (safeSheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      "</Relationships>";

    var stylesXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<fonts count="4">' +
          '<font><sz val="10"/><name val="Calibri"/></font>' +
          '<font><b/><sz val="13"/><color rgb="FF142B47"/><name val="Calibri"/></font>' +
          '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' +
          '<font><i/><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/></font>' +
        "</fonts>" +
        '<fills count="3">' +
          '<fill><patternFill patternType="none"/></fill>' +
          '<fill><patternFill patternType="gray125"/></fill>' +
          '<fill><patternFill patternType="solid"><fgColor rgb="FF142B47"/><bgColor indexed="64"/></patternFill></fill>' +
        "</fills>" +
        '<borders count="2">' +
          "<border><left/><right/><top/><bottom/><diagonal/></border>" +
          '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' +
        "</borders>" +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="5">' +
          '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
          '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
          '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
          '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
          '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
        "</cellXfs>" +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      "</styleSheet>";

    var entries = [
      { name: "[Content_Types].xml", content: contentTypes },
      { name: "_rels/.rels", content: rootRels },
      { name: "xl/workbook.xml", content: wbXml },
      { name: "xl/_rels/workbook.xml.rels", content: wbRels },
      { name: "xl/styles.xml", content: stylesXml }
    ];
    safeSheets.forEach(function (sh, i) {
      entries.push({ name: "xl/worksheets/sheet" + (i + 1) + ".xml", content: buildSheetXml(sh) });
    });

    var blob = buildZipBlob(entries, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return blob.arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  function buildDocxUint8(opts, docInt) {
    var nowIso = new Date().toISOString().slice(0, 10);
    var relReg = docInt.createRelRegistry();
    var parts = [];

    parts.push(docInt.buildParagraphXml(opts.docTitle || "Informe Técnico de Gestión Psicosocial", { bold: true, size: 28, color: "142B47", spaceBefore: 0, spaceAfter: 80 }, relReg));
    if (opts.docSubtitle) {
      parts.push(docInt.buildParagraphXml(opts.docSubtitle, { italic: true, size: 21, color: "475569", spaceBefore: 0, spaceAfter: 180 }, relReg));
    }

    if (Array.isArray(opts.metaRows) && opts.metaRows.length) {
      parts.push(docInt.buildApaTableXml(["Campo Técnico", "Información Consignada"], opts.metaRows, ["left", "left"], relReg));
    }

    (opts.sections || []).forEach(function (sec) {
      if (sec.heading) {
        parts.push(docInt.buildParagraphXml(sec.heading, { bold: true, size: 24, color: "142B47", spaceBefore: 240, spaceAfter: 100 }, relReg));
      }
      (sec.paragraphs || []).forEach(function (p) {
        parts.push(docInt.buildParagraphXml(p, { size: 22, spaceBefore: 0, spaceAfter: 120, line: 276 }, relReg));
      });
      if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows) && sec.table.rows.length) {
        if (sec.table.caption) {
          parts.push(docInt.buildParagraphXml(sec.table.caption, { italic: true, size: 20, color: "334155", spaceBefore: 60, spaceAfter: 80 }, relReg));
        }
        parts.push(docInt.buildApaTableXml(sec.table.headers, sec.table.rows, sec.table.alignments || null, relReg));
        if (sec.table.note) {
          parts.push(docInt.buildParagraphXml(sec.table.note, { prefixItalic: "Nota. ", size: 18, color: "475569", spaceBefore: 80, spaceAfter: 140 }, relReg));
        }
      }
    });

    if (Array.isArray(opts.references) && opts.references.length) {
      parts.push(docInt.buildParagraphXml("Marco Normativo y Referencias Oficiales", { bold: true, size: 22, color: "142B47", spaceBefore: 240, spaceAfter: 100 }, relReg));
      opts.references.forEach(function (ref) {
        parts.push(docInt.buildParagraphXml(ref, { size: 20, hanging: true, spaceBefore: 0, spaceAfter: 80 }, relReg));
      });
    }

    parts.push(docInt.buildParagraphXml(
      "Generado localmente el " + nowIso + " con BIVEC Open Lab (" + (opts.sourceUrl || "https://somosbivec.com/") + ") — procesamiento 100 % en el navegador (0 PII).",
      { italic: true, size: 18, color: "64748B", spaceBefore: 140, spaceAfter: 0 },
      relReg
    ));

    var blob = docInt.packageAndDownloadDocx({
      filename: opts.filename || "Documento.docx",
      title: opts.docTitle || "BIVEC Open Lab",
      nowIso: nowIso,
      bodyParts: parts,
      relReg: relReg,
      returnBlob: true
    });
    return blob.arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  function triggerDownload(blob, filename) {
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
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 4500);
  }

  function computeSha256Hex(uint8) {
    if (!global.crypto || !global.crypto.subtle || typeof global.crypto.subtle.digest !== "function") {
      return Promise.resolve("LOCAL-BROWSER-GENERATED");
    }
    return global.crypto.subtle.digest("SHA-256", uint8).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return b.toString(16).padStart(2, "0");
      }).join("").toUpperCase();
    }).catch(function () { return "LOCAL-BROWSER-GENERATED"; });
  }

  function showFactoryToast(msg) {
    try {
      var prev = document.getElementById("bvcPrlToast");
      if (prev) prev.remove();
      var div = document.createElement("div");
      div.id = "bvcPrlToast";
      div.setAttribute("role", "status");
      div.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9995;background:#142B47;color:#fff;padding:0.85rem 1.15rem;border-radius:12px;box-shadow:0 14px 36px rgba(15,23,42,.3);font:600 0.84rem/1.45 Inter,-apple-system,sans-serif;max-width:min(620px,calc(100vw - 24px));display:flex;align-items:center;gap:0.85rem;";
      var span = document.createElement("span");
      span.textContent = String(msg || "");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-label", "Cerrar");
      btn.style.cssText = "background:none;border:none;color:#CBD5E1;font-size:1.15rem;cursor:pointer;padding:0 2px;";
      btn.textContent = "×";
      btn.onclick = function () { div.remove(); };
      div.appendChild(span);
      div.appendChild(btn);
      document.body.appendChild(div);
      setTimeout(function () { if (div.parentNode) div.remove(); }, 9000);
    } catch (e) {}
  }

  function telemetrySlugForCountry(countryCode) {
    var cc = String(countryCode || "").toUpperCase();
    if (cc === "PE") return "riesgo-psicosocial-peru";
    if (cc === "CO") return "riesgo-psicosocial-colombia";
    if (cc === "CL") return "riesgo-psicosocial-chile";
    if (cc === "ES") return "riesgo-psicosocial-espana";
    if (cc === "EC") return "riesgo-psicosocial-ecuador";
    if (cc === "MX") return "nom-035";
    return "prl-other";
  }

  function buildAndDownloadZip(spec) {
    if (!global.BivecDocxApa7 || !global.BivecDocxApa7._internals) {
      alert("El motor de documentos Word/Excel todavía está cargando. Intenta nuevamente en un segundo.");
      return Promise.resolve(false);
    }
    var docInt = global.BivecDocxApa7._internals;
    var nowIso = new Date().toISOString().slice(0, 10);
    var orgSlug = safeSlug(spec.orgName || "Empresa");
    var countryCode = safeSlug(spec.countryCode || "PRL").toUpperCase();

    var masterName = "01_Documento_Maestro_" + countryCode + "_" + orgSlug + ".docx";
    var actName = "02_Acta_" + safeSlug(spec.committeeShort || "Comite") + "_" + countryCode + ".docx";
    var xlsxName = "03_Matriz_y_Carta_Gantt_12m_" + countryCode + "_" + orgSlug + ".xlsx";

    return Promise.all([
      buildDocxUint8({
        filename: masterName,
        docTitle: spec.masterDoc.title,
        docSubtitle: spec.masterDoc.subtitle,
        metaRows: spec.masterDoc.metaRows,
        sections: spec.masterDoc.sections,
        references: spec.references,
        sourceUrl: spec.sourceUrl
      }, docInt),
      buildDocxUint8({
        filename: actName,
        docTitle: spec.committeeAct.title,
        docSubtitle: spec.committeeAct.subtitle,
        metaRows: spec.committeeAct.metaRows,
        sections: spec.committeeAct.sections,
        references: spec.references,
        sourceUrl: spec.sourceUrl
      }, docInt),
      buildXlsxUint8(spec.excelSheets || [], docInt.buildZipBlob)
    ]).then(function (files) {
      var masterBytes = files[0];
      var actBytes = files[1];
      var xlsxBytes = files[2];
      return computeSha256Hex(masterBytes).then(function (sha) {
        var readme = [
          "======================================================================",
          "BIVEC OPEN LAB — CARPETA OFICIAL DE AUDITORIA Y GESTION PSICOSOCIAL",
          "======================================================================",
          "Paquete: " + (spec.packTitle || ""),
          "Organizacion: " + (spec.orgName || "[Sin especificar]"),
          "Identificador fiscal: " + (spec.taxId || "[Sin especificar]"),
          "Fecha de generacion: " + nowIso,
          "Jurisdiccion / Norma: " + (spec.legalBadge || countryCode),
          "Huella SHA-256 (Documento Maestro): " + sha,
          "",
          "ARCHIVOS INCLUIDOS EN ESTA CARPETA:",
          "  1) " + masterName,
          "     -> Informe tecnico completo editable en Word (.docx) con diagnostico,",
          "        priorizacion por dimensiones, medidas organizacionales y cronograma.",
          "  2) " + actName,
          "     -> Acta oficial firmable para aprobacion del Comite / Delegados.",
          "  3) " + xlsxName,
          "     -> Libro Excel nativo (.xlsx) con 3 hojas: Matriz de Riesgos,",
          "        Cronograma / Carta Gantt 12 meses e Indicadores de Cumplimiento.",
          "",
          "PRIVACIDAD (0 PII) Y ALCANCE PROFESIONAL:",
          "  - Este paquete se genero 100 % en la memoria local de tu navegador.",
          "  - Ningun nombre de trabajador, RUT/RUC/NIT/CIF o resultado se subio",
          "    a servidores externos.",
          "  - " + (spec.disclaimer || "Valida y firma los entregables junto a tu responsable SST/PRL y Comite vigente."),
          "",
          "Soporte y actualizacion normativa: " + (spec.sourceUrl || "https://somosbivec.com/"),
          "Contacto tecnico: lab@somosbivec.com"
        ].join("\r\n");

        var zipBlob = docInt.buildZipBlob([
          { name: "00_README_Auditoria.txt", content: readme },
          { name: masterName, content: masterBytes },
          { name: actName, content: actBytes },
          { name: xlsxName, content: xlsxBytes }
        ], "application/zip");

        var zipFilename = "BIVEC_Carpeta_Oficial_" + countryCode + "_" + orgSlug + "_" + nowIso + ".zip";
        triggerDownload(zipBlob, zipFilename);
        try { sessionStorage.removeItem(PENDING_SPEC_KEY); } catch (e) {}
        try {
          var cycKey = "bivec:sst_cycles_v1";
          var cycles = JSON.parse(localStorage.getItem(cycKey) || "[]");
          if (!Array.isArray(cycles)) cycles = [];
          var recId = countryCode + ":" + orgSlug;
          cycles = cycles.filter(function (c) { return c && c.id !== recId; });
          cycles.unshift({
            id: recId,
            country: countryCode,
            org: String(spec.orgName || "Empresa").slice(0, 80),
            issuedAt: new Date().toISOString(),
            url: spec.sourceUrl || ("/riesgo-psicosocial-" + (countryCode === "CO" ? "colombia" : countryCode === "PE" ? "peru" : countryCode === "CL" ? "chile" : countryCode === "ES" ? "espana" : countryCode === "EC" ? "ecuador" : "mexico") + "/")
          });
          localStorage.setItem(cycKey, JSON.stringify(cycles.slice(0, 40)));
        } catch (e) {}
        if (global.BivecDocxApa7 && typeof global.BivecDocxApa7.track === "function") {
          global.BivecDocxApa7.track("export_click", telemetrySlugForCountry(countryCode));
        }
        showFactoryToast("✓ Carpeta Oficial descargada (" + zipFilename + "): incluye Word Maestro + Acta firmable + Excel 3 hojas.");
        return true;
      });
    });
  }

  function trae(src, listo) {
    if (listo()) return Promise.resolve();
    return new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  }
  /** El documento maestro y el acta, con el formato de los informes BIVEC, para verlos antes de pagar. */
  function modeloDe(spec) {
    var sec = function (doc, anexo) {
      return (doc.sections || []).map(function (x, i) {
        var b = (x.paragraphs || []).map(function (p) { return { t: "fijo", x: String(p) }; });
        if (x.table) {
          var T = x.table, an = T.headers.map(function (h, c) { var n = String(h).length; T.rows.forEach(function (r) { n = Math.max(n, String(r[c] == null ? "" : r[c]).length); }); return Math.max(8, Math.min(46, Math.sqrt(n) * 5)); });
          b.push({ t: "tabla", cab: T.headers.map(String), an: an, filas: T.rows.map(function (r) { return r.map(function (c) { return String(c == null ? "" : c); }); }), z: 1 });
          if (T.caption) b.push({ t: "nota", x: String(T.caption) });
        }
        return { h: String(x.heading || "").replace(/^\s*[\dIVX]+[.)]\s*/, ""), b: b, anexo: anexo && !i ? 1 : 0 };
      });
    }, m = spec.masterDoc, a = spec.committeeAct || {};
    return { corto: spec.packTitle, titulo: m.title, sub: m.subtitle || "", cabeza: spec.packTitle, pie: spec.disclaimer || "", archivo: "muestra", firma: false, centro: spec.orgName, ficha: (m.metaRows || []).map(function (r) { return [String(r[0]), String(r[1] == null ? "" : r[1])]; }), secciones: sec(m).concat(a.sections ? sec(a, true) : []) };
  }
  function ofrece(spec, trigger) {
    var paga = function () { global.BivecPaywall.open({ trigger: trigger, studyTitle: spec.packTitle || "Carpeta Oficial PRL", onUnlocked: function () { return buildAndDownloadZip(spec); } }); };
    return trae("/shared/bivec-informe.js?v=20261231v480", function () { return !!global.BivecInforme; })
      .then(function () { return trae("/shared/bivec-visor.js?v=20261231v467", function () { return !!global.BivecVisor; }); })
      .then(function () { return global.BivecInforme.muestraPdf(modeloDe(spec)); })
      .then(function (blob) { global.BivecVisor.pdf(blob, "muestra.pdf", { titulo: spec.packTitle, venta: { boton: "Descargar todo · $29", nota: "Un solo pago: Word para editar, acta y Excel, sin marca de agua.", alTocar: paga } }); })
      .catch(paga);
  }

  function downloadOfficialPack(spec) {
    spec = spec || {};
    var trigger = spec.trigger || "peru_sunafil_b2b";

    if (global.BivecDocxApa7 && typeof global.BivecDocxApa7.track === "function") {
      global.BivecDocxApa7.track("upgrade_click", telemetrySlugForCountry(spec.countryCode));
    }

    if (!global.BivecPaywall || typeof global.BivecPaywall.open !== "function") {
      alert("El módulo de activación todavía está cargando. Intenta nuevamente en un segundo.");
      return Promise.resolve(false);
    }

    // Persist spec across redirect-based checkout returns (?paid=1)
    try {
      sessionStorage.setItem(PENDING_SPEC_KEY, JSON.stringify({ trigger: trigger, spec: spec, ts: Date.now() }));
    } catch (e) {}

    var checkFn = typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
      ? global.BivecPaywall.checkLocalSuiteAccess(trigger)
      : Promise.resolve({ unlocked: false });

    return Promise.resolve(checkFn).then(function (access) {
      var isUnlocked = Boolean(access === true || (access && access.unlocked === true));
      if (isUnlocked) {
        return buildAndDownloadZip(spec);
      }
      return ofrece(spec, trigger).then(function () { return false; });
    }).catch(function () {
      return ofrece(spec, trigger).then(function () { return false; });
    });
  }

  // Resume automatic ZIP export when user returns from hosted redirect checkout (?paid=1)
  if (typeof global.addEventListener === "function") {
    global.addEventListener("bivec:entitlement-unlocked", function () {
      try {
        var raw = sessionStorage.getItem(PENDING_SPEC_KEY);
        if (!raw) return;
        var parsed = JSON.parse(raw);
        if (!parsed || !parsed.spec || (Date.now() - (parsed.ts || 0)) > 3600000) {
          sessionStorage.removeItem(PENDING_SPEC_KEY);
          return;
        }
        sessionStorage.removeItem(PENDING_SPEC_KEY);
        setTimeout(function () {
          Promise.resolve(buildAndDownloadZip(parsed.spec)).catch(function (err) {
            console.warn("[BIVEC PRL] Auto-resume ZIP failed:", err);
          });
        }, 950);
      } catch (e) {
        console.warn("[BIVEC PRL] Pending ZIP state parse error:", e);
      }
    });
  }

  function downloadFreeExecutiveSummary(spec) {
    spec = spec || {};
    if (!global.BivecDocxApa7 || !global.BivecDocxApa7._internals) {
      alert("El motor Word aún está cargando. Intenta en un segundo.");
      return;
    }
    var docInt = global.BivecDocxApa7._internals;
    var nowIso = new Date().toISOString().slice(0, 10);
    var relReg = docInt.createRelRegistry();
    var parts = [];
    parts.push(docInt.buildParagraphXml(spec.freeSummaryTitle || "Resumen Ejecutivo Gratuito — Diagnóstico Psicosocial", { bold: true, size: 26, color: "142B47", spaceBefore: 0, spaceAfter: 80 }, relReg));
    parts.push(docInt.buildParagraphXml((spec.orgName || "[Empresa]") + " · " + (spec.legalBadge || "") + " · " + nowIso, { italic: true, size: 20, color: "475569", spaceBefore: 0, spaceAfter: 160 }, relReg));
    (spec.freeSummaryParagraphs || []).forEach(function (p) {
      parts.push(docInt.buildParagraphXml(p, { size: 22, spaceBefore: 0, spaceAfter: 120, line: 276 }, relReg));
    });
    if (spec.freeSummaryTable && spec.freeSummaryTable.headers && spec.freeSummaryTable.rows) {
      parts.push(docInt.buildApaTableXml(spec.freeSummaryTable.headers, spec.freeSummaryTable.rows, spec.freeSummaryTable.alignments || null, relReg));
    }
    parts.push(docInt.buildParagraphXml(
      "Nota. Este es el resumen ejecutivo gratuito generado localmente en " + (spec.sourceUrl || "https://somosbivec.com/") + ". Para la Carpeta Oficial de Auditoría completa (Documento Maestro multi-sección + Acta firmable de Comité + Excel 3 hojas con Carta Gantt 12 meses), desbloquea el Pase de Estudio ($29 USD) o BIVEC Pro.",
      { italic: true, size: 18, color: "64748B", spaceBefore: 160, spaceAfter: 0 },
      relReg
    ));
    docInt.packageAndDownloadDocx({
      filename: "BIVEC_Resumen_Gratuito_" + safeSlug(spec.countryCode || "PRL") + ".docx",
      title: spec.freeSummaryTitle || "Resumen Ejecutivo PRL",
      nowIso: nowIso,
      bodyParts: parts,
      relReg: relReg
    });
    showFactoryToast("✓ Resumen ejecutivo gratuito descargado en Word (.docx).");
  }

  global.BivecPrlFactory = {
    downloadOfficialPack: downloadOfficialPack,
    downloadFreeExecutiveSummary: downloadFreeExecutiveSummary,
    _buildAndDownloadZip: buildAndDownloadZip
  };
})(window);

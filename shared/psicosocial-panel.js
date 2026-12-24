/* ==========================================================================
 * BIVEC Open Lab · Unified Psychosocial Results Panel (?panel=CODE) v2.0
 * 100 % Visual & Functional Parity with Big Five / Burnout / Vocacional
 * Handles BOTH Individual (?panel=IND-*) AND Group (?panel=GRP-*) seamlessly
 * for Mexico NOM-035 (Guías I, II, III) and Ecuador MDT-58 (SUT 2026).
 * ========================================================================== */
(function (global) {
  "use strict";

  var API = "https://api.somosbivec.com";
  var INST_LABEL = {
    "nom035-g1-mx-1.0": "NOM-035 · Guía I (ATS · 20 ítems)",
    "nom035-g2-mx-1.0": "NOM-035 · Guía II (16–50 trab. · 46 ítems)",
    "nom035-g3-mx-1.0": "NOM-035 · Guía III (>50 trab. · 72 ítems)",
    "mdt-rps-58-ec-1.0": "Ecuador MDT-58 (SUT 2026 · 58 ítems)"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function fmtDate(ts) {
    if (!ts) return "-";
    try { return new Date(Number(ts) * 1000).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" }); }
    catch (e) { return "-"; }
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
      navigator.clipboard.writeText(txt).then(function () { toast(label || "Enlace copiado ✓"); }).catch(function () { toast("No se pudo copiar", true); });
    } else {
      var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(label || "Enlace copiado ✓"); } catch (e) {}
      ta.remove();
    }
  }

  // Direct Swiss-Editorial Vector A4 PDF Generator via jsPDF (0-PII, crisp vector bars & tables)
  var _jsPdfPromise = null;
  function ensureJsPdf() {
    if (global.jspdf && global.jspdf.jsPDF) return Promise.resolve(global.jspdf.jsPDF);
    if (_jsPdfPromise) return _jsPdfPromise;
    _jsPdfPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";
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

  async function downloadVectorPdf(cfg) {
    // cfg: { suite, res, isGroup, isG1, org, st, folio }
    toast("Generando PDF A4 vectorial...");
    var jsPDF;
    try { jsPDF = await ensureJsPdf(); }
    catch (e) { window.print(); return; }

    var doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    var W = 210, H = 297, M = 15, CW = W - 2 * M, y = 18;
    var suite = cfg.suite, res = cfg.res, isGroup = !!cfg.isGroup, isG1 = !!cfg.isG1;
    var org = cfg.org || {}, st = cfg.st || {}, folio = cfg.folio || st.code || "BIVEC";
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    var REP = global.BivecPsicoReports || {};

    function drawMast() {
      doc.setFillColor(20, 43, 71);
      doc.rect(0, 0, W, 3.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(20, 43, 71);
      doc.text("BIVEC | OPEN LAB", M, 10.5);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
      doc.text("Folio: " + String(folio) + "  |  " + dateStr, W - M, 10.5, { align: "right" });
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3);
      doc.line(M, 13, W - M, 13);
      y = 19;
    }
    function ensureSpace(need) {
      if (y + need > H - 18) { doc.addPage(); drawMast(); }
    }
    function addHeading(txt) {
      ensureSpace(14);
      doc.setFillColor(15, 118, 110);
      doc.rect(M, y - 3.8, 1.4, 5.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(20, 43, 71);
      doc.text(txt, M + 3.6, y);
      y += 6.5;
    }
    function addParagraph(txt, opts) {
      opts = opts || {};
      doc.setFont("helvetica", opts.bold ? "bold" : (opts.italic ? "italic" : "normal"));
      doc.setFontSize(opts.size || 9);
      var rgb = opts.color ? hexToRgb(opts.color) : [51, 65, 85];
      doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      var lines = doc.splitTextToSize(String(txt || ""), CW);
      ensureSpace(lines.length * 4.4 + 3);
      doc.text(lines, M, y);
      y += lines.length * 4.3 + (opts.after != null ? opts.after : 3);
    }
    function addBanner(txt, bgHex, txtHex) {
      var bg = hexToRgb(bgHex), tc = hexToRgb(txtHex);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.2);
      var lines = doc.splitTextToSize(txt, CW - 8);
      var bh = lines.length * 4 + 5;
      ensureSpace(bh + 4);
      doc.setFillColor(bg[0], bg[1], bg[2]);
      doc.roundedRect(M, y - 3.5, CW, bh, 2, 2, "F");
      doc.setTextColor(tc[0], tc[1], tc[2]);
      doc.text(lines, M + 4, y + 0.5);
      y += bh + 3.5;
    }
    function addKpiStrip(cards) {
      ensureSpace(22);
      var gap = 3, cw = (CW - gap * (cards.length - 1)) / cards.length;
      cards.forEach(function (c, i) {
        var x = M + i * (cw + gap);
        var acc = hexToRgb(c.accent || "#142B47");
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(x, y, cw, 18.5, 1.8, 1.8, "FD");
        doc.setFillColor(acc[0], acc[1], acc[2]);
        doc.rect(x, y, cw, 1.2, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(6.6); doc.setTextColor(100, 116, 139);
        doc.text(String(c.label || "").toUpperCase().slice(0, 22), x + 2.5, y + 5.2);
        var vc = hexToRgb(c.valColor || "#142B47");
        doc.setFont("helvetica", "bold"); doc.setFontSize(11.5); doc.setTextColor(vc[0], vc[1], vc[2]);
        doc.text(String(c.value || "-").slice(0, 18), x + 2.5, y + 11.4);
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.8); doc.setTextColor(71, 85, 105);
        doc.text(String(c.sub || "").slice(0, 26), x + 2.5, y + 16);
      });
      y += 23;
    }
    function addBars(items) {
      items.forEach(function (it) {
        ensureSpace(11.5);
        doc.setFont("helvetica", "bold"); doc.setFontSize(8.3); doc.setTextColor(15, 23, 42);
        doc.text(String(it.label || "").slice(0, 56), M, y);
        var bc = hexToRgb(it.color || "#142B47");
        doc.setTextColor(bc[0], bc[1], bc[2]);
        doc.text(String(it.badge || ""), W - M, y, { align: "right" });
        y += 2;
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(M, y, CW, 3.6, 1.2, 1.2, "F");
        var ratio = Math.max(0.02, Math.min(1, (Number(it.value) || 0) / Math.max(1, Number(it.max) || 1)));
        doc.setFillColor(bc[0], bc[1], bc[2]);
        doc.roundedRect(M, y, Math.max(3, ratio * CW), 3.6, 1.2, 1.2, "F");
        if (it.cutRatio != null && it.cutRatio > 0 && it.cutRatio <= 1) {
          var cx = M + it.cutRatio * CW;
          doc.setDrawColor(220, 38, 38); doc.setLineWidth(0.5);
          doc.line(cx, y - 0.7, cx, y + 4.3);
        }
        y += 7.5;
      });
    }
    function addTable(headers, rows, widths) {
      var sumW = widths.reduce(function (a, b) { return a + b; }, 0);
      var cols = widths.map(function (w) { return (w / sumW) * CW; });
      function drawHeader() {
        ensureSpace(9);
        doc.setFillColor(241, 245, 249);
        doc.rect(M, y - 4, CW, 6.8, "F");
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(20, 43, 71);
        var cx = M;
        headers.forEach(function (h, i) {
          doc.text(String(h), cx + 1.5, y + 0.5);
          cx += cols[i];
        });
        y += 4.5;
      }
      drawHeader();
      rows.forEach(function (r) {
        doc.setFont("helvetica", "normal"); doc.setFontSize(8);
        var cellLines = r.map(function (val, i) {
          var txt = (val && typeof val === "object") ? String(val.t || "") : String(val == null ? "" : val);
          return doc.splitTextToSize(txt, Math.max(10, cols[i] - 3));
        });
        var maxL = Math.max.apply(null, cellLines.map(function (l) { return l.length; }));
        var rh = Math.max(5.8, maxL * 3.8 + 2.4);
        if (y + rh > H - 18) { doc.addPage(); drawMast(); drawHeader(); }
        var cx = M;
        r.forEach(function (val, i) {
          var isObj = val && typeof val === "object";
          if (isObj && val.fill) {
            var fc = hexToRgb(val.fill);
            doc.setFillColor(fc[0], fc[1], fc[2]);
            doc.rect(cx, y - 1.5, cols[i], rh, "F");
          }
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
      ? (isG1 ? "Dictamen Clínico de Tamizaje · Guía I (ATS · NOM-035-STPS-2018)" : "Informe Técnico Oficial NOM-035-STPS-2018 (Numeral 7.7)")
      : "Informe Técnico de Riesgo Psicosocial · Ecuador MDT-58 (SUT 2026)";
    doc.setFont("helvetica", "bold"); doc.setFontSize(15.5); doc.setTextColor(20, 43, 71);
    var tLines = doc.splitTextToSize(titleTxt, CW);
    doc.text(tLines, M, y); y += tLines.length * 6.5 + 1;
    addParagraph((st.title || folio) + (org.name ? ("  |  " + org.name) : "") + (isGroup ? ("  |  n = " + res.n) : "  |  Evaluación Individual"), { size: 9, color: "#475569", after: 4 });

    if (suite === "nom035" && isG1 && !isGroup) {
      addBanner("CONFIDENCIAL · DATOS SENSIBLES DE SALUD (LFPDPPP / NOM-004-SSA3-2012): Resguardo exclusivo por servicio médico/psicológico o responsable autorizado.", "#FEE2E2", "#991B1B");
      addKpiStrip([
        { label: "Folio", value: folio, sub: dateStr },
        { label: "Exposición Secc. I", value: res.sections.I + " / 6", sub: res.sections.I >= 1 ? "Activa II-IV" : "Sin exposición", accent: res.sections.I >= 1 ? "#DC2626" : "#0F766E" },
        { label: "Umbrales DOF", value: String((res.triggers && res.triggers.length) || 0), sub: "II>=1 · III>=3 · IV>=2", accent: res.requiresClinicalReferral ? "#DC2626" : "#0F766E" },
        { label: "Dictamen Num. 5.5", value: res.requiresClinicalReferral ? "CANALIZAR" : "PREVENTIVO", sub: res.requiresClinicalReferral ? "Valoración clínica" : "Sin canalización", accent: res.requiresClinicalReferral ? "#DC2626" : "#0F766E", valColor: res.requiresClinicalReferral ? "#DC2626" : "#0F766E" }
      ]);
      addParagraph(res.summary, { size: 8.8 });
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
      addBanner("RESUMEN EJECUTIVO GUÍA I (ATS · CERO NOMBRES): Para dictámenes individuales y Carta de Canalización, ingresa a la pestaña Respuestas.", "#FEF9C3", "#854D0E");
      addKpiStrip([
        { label: "Evaluados (n)", value: String(res.n), sub: "Guía I ATS" },
        { label: "Expuestos Secc. I", value: String(res.exposedCount), sub: "Activan Secc. II-IV", accent: "#CA8A04" },
        { label: "Canalización 5.5", value: String(res.referralCount), sub: res.referralPct + " % del grupo", accent: res.referralCount > 0 ? "#DC2626" : "#0F766E", valColor: res.referralCount > 0 ? "#DC2626" : "#0F766E" }
      ]);
    } else if (suite === "nom035") {
      if (!isGroup) addBanner("REPORTE INDIVIDUAL CONFIDENCIAL (NOM-035): Válido para seguimiento 3er Nivel (Num. 5.6). No sustituye el Informe colectivo Numeral 7.7.", "#FEF9C3", "#854D0E");
      var cVal = isGroup ? res.cFinalMean.toFixed(1).replace(".", ",") : String(res.cFinal);
      var hiD = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto"; }).length;
      addKpiStrip([
        { label: isGroup ? "Evaluados (n)" : "Modalidad", value: isGroup ? String(res.n) : "Individual", sub: res.title || res.guide },
        { label: "Calificación C_final", value: cVal, sub: "Máx. " + (res.guide === "g2" ? "184" : "288") + " pts DOF", accent: "#0F766E" },
        { label: "Nivel de Riesgo DOF", value: (res.levelLabel || "").toUpperCase(), sub: "Vigencia: 2 años", accent: res.color, valColor: res.color },
        { label: "Dominios Alto/MA", value: hiD + " / " + (res.domains || []).length, sub: "Capítulo 8 STPS", accent: hiD > 0 ? "#DC2626" : "#0F766E", valColor: hiD > 0 ? "#DC2626" : "#0F766E" }
      ]);
      addParagraph("Criterio oficial DOF: " + (res.action || ""), { bold: true, size: 8.6 });
      addHeading("1. Perfil Priorizado por Dominios (mayor a menor riesgo)");
      var specD = global.BivecNOM035 && (res.guide === "g2" ? global.BivecNOM035.G2_SPEC : global.BivecNOM035.G3_SPEC);
      var sDoms = (res.domains || []).slice().sort(function (a, b) {
        return isGroup ? (b.highRiskPct - a.highRiskPct || b.mean - a.mean) : ((b.score / Math.max(1, b.max)) - (a.score / Math.max(1, a.max)));
      });
      addBars(sDoms.map(function (d) {
        var sp = specD && specD.domains ? specD.domains.find(function (x) { return x.id === d.id; }) : null;
        var mx = d.max || (sp ? sp.items.length * 4 : 40);
        var val = isGroup ? d.mean : d.score;
        return { label: d.name, value: val, max: mx, color: d.color, badge: (isGroup ? val.toFixed(1).replace(".", ",") : val) + "/" + mx + " · " + d.levelLabel };
      }));
      addHeading("2. Resumen Oficial por Categorías");
      addTable(isGroup ? ["Categoría NOM-035", "Promedio", "Nivel", "% Alto/MA"] : ["Categoría NOM-035", "Puntaje", "Nivel"], (res.categories || []).map(function (c) {
        var lvlCell = { t: c.levelLabel, fill: c.bg, color: c.textColor || c.color, bold: true };
        return isGroup ? [c.name, c.mean.toFixed(2).replace(".", ","), lvlCell, c.highRiskPct + " %"] : [c.name, c.score + " / " + c.max, lvlCell];
      }), isGroup ? [92, 26, 36, 26] : [108, 30, 42]);
      if (isGroup && res.areas && res.areas.length) {
        addHeading("3. Desglose por Área (confidencialidad n >= 5 y supresión anti-sustracción)");
        addTable(["Área", "n", "Promedio", "Nivel", "% Alto/MA"], res.areas.map(function (a) {
          return a.suppressed ? [a.area, "-", a.note || "Protegido (n < 5)", "-", "-"] : [a.area, String(a.n), a.mean.toFixed(1).replace(".", ","), { t: a.levelLabel, color: a.color, bold: true }, a.highRiskPct + " %"];
        }), [62, 16, 38, 38, 26]);
      }
      var pbNom = REP.NOM035_DOMAIN_PLAYBOOK || {};
      var critN = sDoms.filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
      addHeading("4. Programa de Intervención Prioritario (Numerales 8.4 y 8.5)");
      (critN.length ? critN : sDoms.slice(0, 3)).forEach(function (d) {
        var p = pbNom[d.name] || {};
        addParagraph(d.name + " [" + d.levelLabel + "]: " + (p.n1 || "") + (p.n2 ? (" | 2do Nivel: " + p.n2) : ""), { size: 8.3, after: 2.5 });
      });
    } else {
      // ECUADOR MDT-58
      if (!isGroup) addBanner("EVALUACIÓN INDIVIDUAL CONFIDENCIAL (LOPDP / SISAT MSP 00004-2026): Para el registro anual en el SUT se requiere diagnóstico colectivo anónimo.", "#FEF9C3", "#854D0E");
      var gSc = isGroup ? res.global.avg.toFixed(1).replace(".", ",") : String(res.total);
      var gBd = isGroup ? res.global.band : res.band;
      var pedC = (res.subdimensionsD8 || []).filter(function (s) { return s.protocolAlert; }).length;
      addKpiStrip([
        { label: isGroup ? "Evaluados (n)" : "Modalidad", value: isGroup ? String(res.n) : "Individual", sub: "Ecuador MDT-58 (2026)" },
        { label: "Puntaje Global", value: gSc + " / 232", sub: "Menor puntaje = mayor riesgo", accent: "#0F766E" },
        { label: "Clasificación MDT", value: gBd.label.toUpperCase(), sub: "Vigencia SUT: 12 meses", accent: gBd.color, valColor: gBd.color },
        { label: "Alertas PEDVAL", value: pedC + " / 3", sub: pedC > 0 ? "Activar MDT-2025-102" : "Seguimiento preventivo", accent: pedC > 0 ? "#DC2626" : "#0F766E", valColor: pedC > 0 ? "#DC2626" : "#0F766E" }
      ]);
      addHeading("1. Las 8 Dimensiones Oficiales MDT (ordenadas de mayor a menor riesgo)");
      var sDims = (res.dimensions || []).slice().sort(function (a, b) {
        return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
      });
      addBars(sDims.map(function (d) {
        var val = isGroup ? d.avg : d.score;
        return { label: d.code + ". " + d.name, value: val, max: d.max, color: d.band.color, badge: (isGroup ? val.toFixed(1).replace(".", ",") : val) + "/" + d.max + " · " + d.band.label };
      }));
      addHeading("2. Dimensión 8 · Subdimensiones y Bloque PEDVAL (AM MDT-2025-102/186)");
      addTable(["Subdimensión (D8)", isGroup ? "Prom." : "Pts", "Nivel", "Protocolo PEDVAL"], (res.subdimensionsD8 || []).map(function (sd) {
        return [
          sd.name,
          isGroup ? sd.avg.toFixed(1).replace(".", ",") : (sd.score + "/" + sd.max),
          { t: sd.band.label, fill: sd.band.bg, color: sd.band.color, bold: true },
          sd.protocolAlert ? { t: "ACTIVAR PEDVAL", fill: "#FEE2E2", color: "#991B1B", bold: true } : "Preventivo"
        ];
      }), [72, 22, 36, 50]);
      if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
        addHeading("3. Resultados por Área para Matriz IPER (LOPDP n >= 5)");
        var aRows = (res.areas || []).map(function (a) {
          return [a.area, String(a.n), a.avg.toFixed(1).replace(".", ","), { t: a.band.label, color: a.band.color, bold: true }, a.pctAlto + " %"];
        }).concat((res.suppressedAreas || []).map(function (s) {
          return [s.area, "-", s.note || "Protegido LOPDP (n < 5)", "-", "-"];
        }));
        addTable(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], aRows, [62, 16, 40, 36, 26]);
      }
      var pbM = REP.MDT58_DIM_PLAYBOOK || {};
      var critM = sDims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
      addHeading("4. Diagnóstico IPER (D.E. 255) y Plan en 3 Niveles (Anexo 3 SUT)");
      (critM.length ? critM : sDims.slice(0, 3)).forEach(function (d) {
        var p = pbM[d.code] || {};
        addParagraph(d.code + ". " + d.name + " [" + d.band.label + "]: " + (p.p1 || "") + (p.p2 ? (" | 2ª: " + p.p2) : ""), { size: 8.3, after: 2.5 });
      });
    }

    // Add page numbers & footer on every page
    var pageCount = doc.getNumberOfPages();
    for (var pi = 1; pi <= pageCount; pi++) {
      doc.setPage(pi);
      doc.setDrawColor(226, 232, 240); doc.setLineWidth(0.3);
      doc.line(M, H - 13, W - M, H - 13);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(100, 116, 139);
      doc.text("BIVEC Open Lab · Arquitectura 0-PII · Cálculo determinista verificable en somosbivec.com", M, H - 8.5);
      doc.text("Página " + pi + " de " + pageCount, W - M, H - 8.5, { align: "right" });
    }
    var fname = (suite === "nom035" ? (isG1 ? "NOM035_Guia1_ATS_" : "NOM035_Informe_") : "Ecuador_MDT58_Informe_") + String(folio).replace(/[^A-Za-z0-9_-]/g, "_") + ".pdf";
    doc.save(fname);
    toast("PDF A4 descargado ✓");
  }

  var REFRESH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
  var GEAR_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>';

  async function mount(opts) {
    // opts: { suite: "nom035" | "mdt58", code: string, rootEl: HTMLElement }
    var suite = opts.suite;
    var code = opts.code;
    var rootEl = opts.rootEl;
    document.body.classList.add("psico-panel-mode");

    // Inject minimal 60px BIVEC panel header once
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
      drillIdx: null, // when viewing a single respondent from a GRP study
      orgForm: {}
    };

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
        state.orgForm = {
          name: st.institution || wsDef.institution || "",
          evaluator: st.report_evaluator || wsDef.evaluator || "",
          logo: wsDef.logo || (function(){ try { return localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e){ return ""; } })(),
          rfc: "", address: "", activity: "", cedula: "",
          ruc: "", city: "", psychologist: "", doctor: "", legalRep: "", delegate: "",
          totalWorkers: (dExp.rows || []).length || 1
        };
        render();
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
      var waUrl = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace confidencial para completar " + label + ": " + partUrl);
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
          '<button type="button" class="pp-icon-btn" id="ppGearBtn" title="Ajustes y datos del informe">' + GEAR_SVG + '</button>' +
        '</div></div>';
    }

    function render() {
      var st = state.summary.study || {};
      var urls = buildShareUrls(st);
      var items = decodeRows(urls.instId, (state.exp && state.exp.rows) || []);

      // 1. Drilling into a single respondent (either IND-* auto-open OR clicked from GRP-* Respuestas tab)
      if (urls.isInd && items.length > 0) {
        renderIndividualView(st, urls, items[0], false);
        return;
      }
      if (!urls.isInd && state.drillIdx != null && items[state.drillIdx]) {
        renderIndividualView(st, urls, items[state.drillIdx], true);
        return;
      }

      // 2. Pending IND-* (0 responses)
      if (urls.isInd && items.length === 0) {
        renderPendingInd(st, urls);
        return;
      }

      // 3. Group Panel (GRP-*)
      renderGroupView(st, urls, items);
    }

    function renderPendingInd(st, urls) {
      rootEl.innerHTML =
        '<div class="pp-wrap">' +
          renderTopBar("/app/", "← Mis evaluaciones", false) +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span>' +
              '<button type="button" id="ppToggleOpen" class="pp-status-btn ' + (st.is_open ? '' : 'closed') + '"><span class="pp-status-dot"></span>' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</button></div>' +
            '<h1 class="pp-h1">' + esc(st.title || st.code) + '</h1>' +
            '<p class="pp-sub">Evaluación individual · Pendiente de respuesta (' + esc(st.code) + ')</p>' +
            '<div class="pp-actions">' +
              '<a class="pp-btn pp-btn-pri" href="' + esc(urls.directUrl) + '">▶ Aplicar aquí</a>' +
              '<a class="pp-btn pp-btn-soft" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
              '<button type="button" class="pp-btn pp-btn-ghost" id="ppCopyLink">Copiar enlace</button>' +
            '</div>' +
          '</div>' +
          '<div class="pp-card"><p class="pp-sub" style="margin:0;">El informe editorial completo (Word .docx, PDF A4 y Excel) se genera automáticamente en pantalla en cuanto se complete esta evaluación.</p></div>' +
        '</div>';
      wireCommonControls(st, urls);
    }

    // =========================================================================
    // FULL EDITORIAL INDIVIDUAL VIEW (IND-BN Guía I, Individual Guía II/III, Individual MDT-58)
    // =========================================================================
    function renderIndividualView(st, urls, item, fromGroup) {
      var res = item.scored;
      var REP = global.BivecPsicoReports;
      var audit = (state.summary && state.summary.consent_audit) || {};
      var folio = fromGroup ? (st.code + " · #" + (item.idx + 1)) : st.code;
      var localName = (global.BivecLocalRoster && item.raw.participant_code) ? global.BivecLocalRoster.getName(item.raw.participant_code) : "";
      var orgData = Object.assign({}, state.orgForm, { folio: folio, workerName: localName || (fromGroup ? "" : (st.title || "").replace(/^Evaluación\s+/i, "")) });
      var html = '<div class="pp-wrap">'
        + '<div class="pp-print-mast"><div><strong style="font-size:1.05rem;color:#142b47;letter-spacing:.04em;">BIVEC | OPEN LAB</strong><div style="font-size:.75rem;color:#475569;">Informe Técnico Oficial · Arquitectura 0-PII</div></div><div style="text-align:right;font-size:.75rem;color:#475569;">Folio: <strong>' + esc(folio) + '</strong><br>' + fmtDate(item.raw.created_at) + '</div></div>'
        + renderTopBar("/app/", fromGroup ? "← Volver al panel grupal" : "← Mis evaluaciones", fromGroup);

      if (suite === "nom035" && res.guide === "g1") {
        // === NOM-035 GUÍA I (ATS) FULL EDITORIAL CLINICAL SCREENING & REFERRAL REPORT ===
        var isPos = res.requiresClinicalReferral;
        var vBg = isPos ? "#fef2f2" : (res.stoppedEarly ? "#f0f9ff" : "#fffbeb");
        var vCol = isPos ? "#dc2626" : (res.stoppedEarly ? "#0284c7" : "#ca8a04");
        var secBars = [
          { lbl: "Sección I · Acontecimiento traumático severo", v: res.sections.I, max: 6, cut: 1, note: "Filtro: ≥ 1 activa Secc. II–IV" },
          { lbl: "Sección II · Recuerdos persistentes (último mes)", v: res.sections.II, max: 2, cut: 1, note: "Umbral clínico: ≥ 1" },
          { lbl: "Sección III · Evitación (último mes)", v: res.sections.III, max: 7, cut: 3, note: "Umbral clínico: ≥ 3" },
          { lbl: "Sección IV · Afectación (último mes)", v: res.sections.IV, max: 5, cut: 2, note: "Umbral clínico exacto DOF: ≥ 2" }
        ].map(function (s) {
          var pct = Math.round((s.v / s.max) * 100);
          var cutPct = Math.round((s.cut / s.max) * 100);
          var over = (s.lbl.indexOf("Sección I ") === 0) ? (s.v >= s.cut) : (!res.stoppedEarly && s.v >= s.cut);
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + s.lbl + '</span><span><strong>' + s.v + ' / ' + s.max + '</strong> · <span style="color:' + (over ? '#dc2626' : '#64748b') + ';">' + s.note + '</span></span></div>' +
            '<div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + (over ? '#dc2626' : '#0f766e') + ';"></div><div class="pp-cutoff-mark" style="left:' + cutPct + '%;" title="Umbral DOF"></div></div></div>';
        }).join("");

        var itemRows = (res.itemized || []).map(function (it) {
          var badge = it.yes
            ? '<span class="pp-pill danger">SÍ</span>'
            : '<span class="pp-pill" style="background:#f1f5f9;color:#64748b;">No</span>';
          return '<tr><td><strong>' + it.section + '</strong></td><td>' + it.n + '</td><td>' + esc(it.text) + '</td><td style="text-align:center;">' + badge + '</td></tr>';
        }).join("");

        html +=
          '<div class="pp-scope-banner conf"><strong>CONFIDENCIAL · DATOS SENSIBLES DE SALUD (LFPDPPP / NOM-004-SSA3-2012):</strong> La Guía de Referencia I (ATS) requiere resguardo estricto por servicio médico/psicológico o responsable autorizado. No archivar en expedientes públicos ni compartir con jefaturas directas.</div>' +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span><span class="pp-pill ' + (isPos ? 'danger' : 'ok') + '">' + (isPos ? '● Requiere valoración clínica' : '● Sin canalización clínica') + '</span></div>' +
            '<h1 class="pp-h1">' + esc(st.title || folio) + '</h1>' +
            '<p class="pp-sub">Folio: <strong>' + esc(folio) + '</strong> · Fecha: ' + fmtDate(item.raw.created_at) + (orgData.name ? (' · Centro: ' + esc(orgData.name)) : '') + '</p>' +
            '<div class="pp-actions pp-no-print">' +
              '<button type="button" id="ppIndDocx" class="pp-btn pp-btn-pri">Descargar Dictamen + Carta Canalización (.docx)</button>' +
              '<button type="button" id="ppIndPrint" class="pp-btn pp-btn-soft">Descargar PDF A4</button>' +
              '<button type="button" id="ppIndConsent" class="pp-btn pp-btn-ghost">Consentimiento</button>' +
            '</div>' +
          '</div>' +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + vBg + ';border-color:' + vCol + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:' + vCol + ';letter-spacing:.04em;">DICTAMEN DE TAMIZAJE OFICIAL DOF · NUMERAL 5.5</div>' +
              '<div style="font-size:1.25rem;font-weight:800;color:#0f172a;margin-top:4px;">' + (isPos ? 'REQUIERE VALORACIÓN CLÍNICA INSTITUCIONAL' : 'NO REQUIERE VALORACIÓN CLÍNICA') + '</div></div>' +
            '</div>' +
            '<div class="pp-kpi-grid">' +
              '<div class="pp-kpi-card"><small>Folio</small><strong>' + esc(folio) + '</strong><span>' + fmtDate(item.raw.created_at) + '</span></div>' +
              '<div class="pp-kpi-card" style="border-top-color:' + (res.sections.I >= 1 ? '#dc2626' : '#0f766e') + ';"><small>Exposición Secc. I</small><strong>' + res.sections.I + ' / 6</strong><span>' + (res.sections.I >= 1 ? 'Activa Secc. II–IV' : 'Sin exposición') + '</span></div>' +
              '<div class="pp-kpi-card" style="border-top-color:' + (isPos ? '#dc2626' : '#0f766e') + ';"><small>Umbrales superados</small><strong style="color:' + (isPos ? '#dc2626' : '#0f766e') + ';">' + ((res.triggers && res.triggers.length) || 0) + '</strong><span>II≥1 · III≥3 · IV≥2</span></div>' +
              '<div class="pp-kpi-card" style="border-top-color:' + vCol + ';"><small>Acción Num. 5.5</small><strong style="font-size:1.02rem;color:' + vCol + ';">' + (isPos ? 'CANALIZAR' : 'PREVENTIVO') + '</strong><span>' + (isPos ? 'IMSS/ISSSTE/Médico' : 'Sin canalización') + '</span></div>' +
            '</div>' +
            '<p style="font-size:.9rem;color:#334155;margin:0 0 16px;">' + esc(res.summary) + '</p>' +
            '<h2 class="pp-h2">1. Cuadro de Umbrales Clínicos por Sección (línea roja = corte oficial DOF)</h2>' + secBars +
          '</div>' +
          '<div class="pp-card">' +
            '<h2 class="pp-h2">2. Auditoría Completa de los 20 Reactivos Oficiales (uso médico/psicológico)</h2>' +
            '<div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Secc.</th><th>#</th><th>Reactivo oficial NOM-035 Guía I</th><th style="text-align:center;">Resp.</th></tr></thead><tbody>' + itemRows + '</tbody></table></div>' +
          '</div>' +
          '<div class="pp-card pp-letter">' +
            '<div style="font-size:.75rem;font-weight:800;color:#0f766e;letter-spacing:.05em;">ANEXO DESPRENDIBLE PARA INSPECCIÓN STPS (NUMERAL 5.5 Y 8.5)</div>' +
            '<h2 class="pp-h2" style="margin-top:4px;">Oficio / Carta de Canalización Clínica (IMSS / ISSSTE / Servicio Médico)</h2>' +
            '<p>En cumplimiento de los Numerales 5.5, 5.6 y 8.5 de la <strong>NOM-035-STPS-2018</strong>, se canaliza confidencialmente al trabajador con folio <strong>' + esc(folio) + '</strong> para valoración médica/psicológica preventiva tras superar los umbrales de la Guía I (' + esc((res.triggers && res.triggers.length) ? res.triggers.join("; ") : "Seguimiento preventivo") + ').</p>' +
            '<p style="font-size:.82rem;color:#475569;"><em>Usa el botón <strong>Descargar Dictamen + Carta Canalización (.docx)</strong> para editar razón social, nombre del trabajador, NSS y recabar el acuse de recibido firmado.</em></p>' +
          '</div>';
      } else if (suite === "nom035") {
        // === NOM-035 GUÍA II / III INDIVIDUAL EDITORIAL REPORT ===
        var sortedDoms = res.domains.slice().sort(function (a, b) { return (b.score / b.max) - (a.score / a.max); });
        var domBars = sortedDoms.map(function (d) {
          var pct = Math.min(100, Math.round((d.score / Math.max(1, d.max)) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + esc(d.name) + '</span><span><strong>' + d.score + '/' + d.max + '</strong> · <span style="color:' + d.color + ';">' + d.levelLabel + '</span></span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + d.color + ';"></div></div></div>';
        }).join("");
        var catRows = res.categories.map(function (c) {
          return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + c.score + ' / ' + c.max + '</td><td><span class="pp-pill" style="background:' + c.bg + ';color:' + c.textColor + ';">' + c.levelLabel + '</span></td></tr>';
        }).join("");
        var topHtml = (res.topItems && res.topItems.length)
          ? '<div class="pp-card"><h2 class="pp-h2">Focos de Mayor Tensión Personal (Top reactivos)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>#</th><th>Reactivo oficial</th><th>Dominio</th><th>Pts</th></tr></thead><tbody>' +
            res.topItems.map(function (t) { return '<tr><td>' + t.n + '</td><td>' + esc(t.text) + '</td><td>' + esc(t.domain) + '</td><td><strong>' + t.points + '/4</strong></td></tr>'; }).join("") +
            '</tbody></table></div></div>' : '';

        var pbNom = (REP && REP.NOM035_DOMAIN_PLAYBOOK) || {};
        var critNom = sortedDoms.filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
        var planNomHtml = '<div class="pp-card"><h2 class="pp-h2">Diagnóstico y Plan de Intervención Específico por Dominio (Numerales 8.4 y 8.5)</h2><div class="pp-pb-list">'
          + (critNom.length ? critNom : sortedDoms.slice(0, 3)).map(function (d) {
              var p = pbNom[d.name] || {};
              return '<div class="pp-pb-item" style="border-left-color:' + d.color + ';"><h3><span>' + esc(d.name) + '</span><span class="pp-pill" style="background:' + d.bg + ';color:' + d.textColor + ';">' + d.levelLabel + '</span></h3>'
                + (p.interp ? '<p><strong>Lectura técnica:</strong> ' + esc(p.interp) + '</p>' : '')
                + (p.n1 ? '<p><strong>1er Nivel (Organizacional):</strong> ' + esc(p.n1) + '</p>' : '')
                + ((d.level === "alto" || d.level === "muy_alto") && p.n2 ? '<p><strong>2do Nivel (Grupal/Mandos):</strong> ' + esc(p.n2) + '</p>' : '')
                + (d.level === "muy_alto" && p.n3 ? '<p><strong>3er Nivel (Clínico/Individual):</strong> ' + esc(p.n3) + '</p>' : '')
                + (p.evid ? '<p style="font-size:.77rem;color:#64748b;"><strong>Evidencia PEC Cap. 10:</strong> ' + esc(p.evid) + '</p>' : '')
                + '</div>';
            }).join("")
          + '</div></div>';

        html +=
          '<div class="pp-scope-banner"><strong>Alcance legal (NOM-035-STPS-2018):</strong> Reporte individual confidencial para autoevaluación o seguimiento clínico (3er Nivel, Num. 5.6/8.5). <strong>No sustituye</strong> el Informe de Resultados colectivo del centro de trabajo (Numeral 7.7).</div>' +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span><span class="pp-pill ' + (item.flagged ? 'warn' : 'ok') + '">' + (item.flagged ? '○ Revisar consistencia' : '● Protocolo consistente') + '</span></div>' +
            '<h1 class="pp-h1">' + esc(st.title || folio) + '</h1>' +
            '<p class="pp-sub">Folio: <strong>' + esc(folio) + '</strong> · Área: ' + esc(item.area) + ' · Fecha: ' + fmtDate(item.raw.created_at) + '</p>' +
            '<div class="pp-actions pp-no-print">' +
              '<button type="button" id="ppIndDocx" class="pp-btn pp-btn-pri">Descargar Informe Word (.docx)</button>' +
              '<button type="button" id="ppIndXlsx" class="pp-btn pp-btn-soft">Descargar Excel (.xlsx)</button>' +
              '<button type="button" id="ppIndPrint" class="pp-btn pp-btn-ghost">Descargar PDF A4</button>' +
              '<button type="button" id="ppIndConsent" class="pp-btn pp-btn-ghost">Consentimiento</button>' +
            '</div>' +
          '</div>' +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + res.bg + ';border-color:' + res.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:' + res.textColor + ';">CALIFICACIÓN FINAL (C_FINAL)</div><div class="pp-verdict-score">' + res.cFinal + ' <span style="font-size:.95rem;color:#64748b;font-weight:600;">/ ' + res.maxScore + '</span></div></div>' +
              '<span class="pp-pill" style="background:' + res.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">Riesgo ' + res.levelLabel + '</span>' +
            '</div>' +
            '<p style="font-size:.88rem;color:#334155;margin:0 0 16px;"><strong>Criterio oficial de acción DOF:</strong> ' + esc(res.action) + '</p>' +
            '<h2 class="pp-h2">Perfil por Dominio (ordenado de mayor a menor riesgo)</h2>' + domBars +
          '</div>' +
          '<div class="pp-card"><h2 class="pp-h2">Resumen por Categoría</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Categoría</th><th>Puntaje</th><th>Nivel</th></tr></thead><tbody>' + catRows + '</tbody></table></div></div>' +
          topHtml + planNomHtml;
      } else {
        // === ECUADOR MDT-58 INDIVIDUAL EDITORIAL REPORT ===
        var sortedDims = res.dimensions.slice().sort(function (a, b) { return (a.score / a.max) - (b.score / b.max); });
        var dimBars = sortedDims.map(function (d) {
          var pct = Math.min(100, Math.round((d.score / d.max) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + d.code + '. ' + esc(d.name) + '</span><span><strong>' + d.score + '/' + d.max + '</strong> · <span style="color:' + d.band.color + ';">' + d.band.label + '</span></span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + d.band.color + ';"></div></div></div>';
        }).join("");
        var subRows = res.subdimensionsD8.map(function (s) {
          return '<tr><td>' + esc(s.name) + '</td><td>' + s.score + '/' + s.max + '</td><td><span class="pp-pill" style="background:' + s.band.bg + ';color:' + s.band.color + ';">' + s.band.label + '</span></td><td>' + (s.protocolAlert ? '<strong style="color:#b91c1c;">Activar PEDVAL</strong>' : 'Preventivo') + '</td></tr>';
        }).join("");
        var pedvalBox = res.protocolAlerts.length
          ? '<div class="pp-scope-banner conf"><strong>Alerta Protocolo PEDVAL (AM MDT-2025-102/186 · Sentencia CC 99-22-IN/26):</strong> Riesgo detectado en ' + res.protocolAlerts.map(function (a) { return a.name; }).join(", ") + '. Un solo acto grave habilita atención confidencial inmediata.</div>' : '';
        var topMdt = (res.topItems && res.topItems.length)
          ? '<div class="pp-card"><h2 class="pp-h2">Top Reactivos de Mayor Riesgo (puntajes más bajos 1–2)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>#</th><th>Reactivo oficial MDT-58</th><th>Dimensión</th><th>Pts</th></tr></thead><tbody>' +
            res.topItems.map(function (t) { return '<tr><td>' + t.n + '</td><td>' + esc(t.text) + '</td><td>' + esc(t.dimName) + '</td><td><strong style="color:#b91c1c;">' + t.score + '/4</strong></td></tr>'; }).join("") +
            '</tbody></table></div></div>' : '';

        var pbMdt = (REP && REP.MDT58_DIM_PLAYBOOK) || {};
        var critM = sortedDims.filter(function (d) { return d.band.key === "alto" || d.band.key === "medio"; });
        var planMdtHtml = '<div class="pp-card"><h2 class="pp-h2">Diagnóstico IPER (D.E. 255) y Acciones en 3 Niveles (Anexo 3 SUT 2026)</h2><div class="pp-pb-list">'
          + (critM.length ? critM : sortedDims.slice(0, 3)).map(function (d) {
              var p = pbMdt[d.code] || {};
              return '<div class="pp-pb-item" style="border-left-color:' + d.band.color + ';"><h3><span>' + d.code + '. ' + esc(d.name) + '</span><span class="pp-pill" style="background:' + d.band.bg + ';color:' + d.band.color + ';">' + d.band.label + '</span></h3>'
                + (p.iper ? '<p><strong>Lectura Matriz IPER:</strong> ' + esc(p.iper) + '</p>' : '')
                + (p.p1 ? '<p><strong>Prevención Primaria:</strong> ' + esc(p.p1) + '</p>' : '')
                + (p.p2 ? '<p><strong>Prevención Secundaria:</strong> ' + esc(p.p2) + '</p>' : '')
                + (d.band.key === "alto" && p.p3 ? '<p><strong>Prevención Terciaria (SISAT/PEDVAL):</strong> ' + esc(p.p3) + '</p>' : '')
                + (p.evid ? '<p style="font-size:.77rem;color:#64748b;"><strong>Evidencia SUT:</strong> ' + esc(p.evid) + '</p>' : '')
                + '</div>';
            }).join("")
          + '</div></div>';

        html +=
          '<div class="pp-scope-banner"><strong>Alcance legal (Ecuador 2026 · LOPDP / SISAT MSP 00004-2026):</strong> Evaluación individual confidencial para vigilancia ocupacional o autoevaluación. Para el registro anual en el <strong>SUT</strong> se requiere el diagnóstico colectivo y anónimo de la empresa.</div>' +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span><span class="pp-pill ' + (item.flagged ? 'warn' : 'ok') + '">' + (item.flagged ? '○ Revisar consistencia' : '● Protocolo consistente') + '</span></div>' +
            '<h1 class="pp-h1">' + esc(st.title || folio) + '</h1>' +
            '<p class="pp-sub">Folio: <strong>' + esc(folio) + '</strong> · Área: ' + esc(item.area) + ' · Fecha: ' + fmtDate(item.raw.created_at) + '</p>' +
            '<div class="pp-actions pp-no-print">' +
              '<button type="button" id="ppIndDocx" class="pp-btn pp-btn-pri">Descargar Informe Técnico (.docx)</button>' +
              '<button type="button" id="ppIndPlan" class="pp-btn pp-btn-soft">Plan SUT (.docx)</button>' +
              '<button type="button" id="ppIndXlsx" class="pp-btn pp-btn-ghost">Excel (.xlsx)</button>' +
              '<button type="button" id="ppIndPrint" class="pp-btn pp-btn-ghost">Descargar PDF A4</button>' +
              '<button type="button" id="ppIndConsent" class="pp-btn pp-btn-ghost">Consentimiento</button>' +
            '</div>' +
          '</div>' +
          pedvalBox +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + res.band.bg + ';border-color:' + res.band.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:' + res.band.color + ';">PUNTAJE GLOBAL MDT-58 (menor puntaje = mayor riesgo)</div><div class="pp-verdict-score">' + res.total + ' <span style="font-size:.95rem;color:#64748b;font-weight:600;">/ 232</span></div></div>' +
              '<span class="pp-pill" style="background:' + res.band.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">' + res.band.label + '</span>' +
            '</div>' +
            '<h2 class="pp-h2">8 Dimensiones MDT (ordenadas de mayor a menor riesgo)</h2>' + dimBars +
          '</div>' +
          '<div class="pp-card"><h2 class="pp-h2">Desglose Dimensión 8 · Subdimensiones y Alertas PEDVAL</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Subdimensión</th><th>Pts</th><th>Nivel</th><th>MDT-2025-102</th></tr></thead><tbody>' + subRows + '</tbody></table></div></div>' +
          topMdt + planMdtHtml;
      }

      html += '</div>';
      rootEl.innerHTML = html;
      wireCommonControls(st, urls, fromGroup);

      var bDocx = document.getElementById("ppIndDocx");
      if (bDocx) bDocx.addEventListener("click", function () {
        if (suite === "nom035" && res.guide === "g1") REP.downloadNom035Guia1Docx({ result: res, org: orgData });
        else if (suite === "nom035") REP.downloadNom035Docx({ result: res, org: orgData });
        else REP.downloadMdt58TecnicoDocx({ result: res, org: orgData });
      });
      var bPlan = document.getElementById("ppIndPlan");
      if (bPlan) bPlan.addEventListener("click", function () { REP.downloadMdt58PlanSutDocx({ result: res, org: orgData }); });
      var bXlsx = document.getElementById("ppIndXlsx");
      if (bXlsx) bXlsx.addEventListener("click", function () {
        if (suite === "nom035") REP.downloadNom035Xlsx({ result: res });
        else REP.downloadMdt58Xlsx({ result: res });
      });
      var bPrt = document.getElementById("ppIndPrint");
      if (bPrt) bPrt.addEventListener("click", function () {
        downloadVectorPdf({ suite: suite, res: res, isGroup: false, isG1: res.guide === "g1", org: orgData, st: st, folio: folio });
      });
      var bConInd = document.getElementById("ppIndConsent");
      if (bConInd) bConInd.addEventListener("click", function () {
        if (global.BivecConsent && global.BivecConsent.openAnexoModal) {
          global.BivecConsent.openAnexoModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit,
            clinic: state.orgForm.name,
            evaluator: state.orgForm.evaluator,
            instrument_id: urls.instId,
            totalN: 1
          });
        } else toast("Módulo de consentimiento no disponible", true);
      });
    }

    // =========================================================================
    // FULL GROUP PANEL VIEW (GRP-* — 100 % Big Five / Burnout Parity)
    // =========================================================================
    function renderGroupView(st, urls, items) {
      var REP = global.BivecPsicoReports;
      var ent = state.summary.entitlements || {};
      var audit = state.summary.consent_audit || {};
      var maxRows = st.max_export_rows || ent.max_rows || 200;
      var isUnlocked = items.length <= 15 || ent.workspace_pro || st.tier === "study_pass" || st.tier === "pro";

      var isG1 = urls.instId === "nom035-g1-mx-1.0";
      var gCode = isG1 ? "g1" : (urls.instId === "nom035-g3-mx-1.0" ? "g3" : "g2");
      var grp = items.length
        ? (suite === "nom035"
            ? global.BivecNOM035.scoreGroup(gCode, items.map(function (x) { return Object.assign({}, x.decoded, { area: x.area }); }), { kMin: 5 })
            : global.BivecMDT58.scoreGroup(items.map(function (x) { return { area: x.area, responses: x.decoded.responses }; }), { minAreaN: 5 }))
        : null;

      var flaggedN = items.filter(function (x) { return x.flagged; }).length;
      var alertN = items.filter(function (x) {
        if (suite === "nom035" && isG1) return x.scored.requiresClinicalReferral;
        if (suite === "nom035") return x.scored.level === "alto" || x.scored.level === "muy_alto";
        return x.scored.band.key === "alto" || (x.scored.protocolAlerts && x.scored.protocolAlerts.length > 0);
      }).length;

      var heroActions = items.length === 0
        ? '<a class="pp-btn pp-btn-pri" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a>' +
          '<button type="button" class="pp-btn pp-btn-soft" id="ppCopyLink">Copiar enlace anónimo</button>'
        : (suite === "nom035"
            ? (isG1
                ? '<button type="button" class="pp-btn pp-btn-pri" id="ppGrpPrint">Descargar PDF A4 (Resumen ATS)</button>'
                : '<button type="button" class="pp-btn pp-btn-pri" id="ppGrpDocx">' + (isUnlocked ? 'Descargar Word Numeral 7.7 (.docx)' : 'Desbloquear Word + Excel ($29 USD / ~$580 MXN)') + '</button>' +
                  '<button type="button" class="pp-btn pp-btn-soft" id="ppGrpXlsx">Excel (.xlsx) + SPSS</button>' +
                  '<button type="button" class="pp-btn pp-btn-ghost" id="ppGrpPrint">Descargar PDF A4</button>')
            : '<button type="button" class="pp-btn pp-btn-pri" id="ppGrpDocx">' + (isUnlocked ? 'Descargar Informe Técnico (.docx)' : 'Desbloquear Paquete SUT ($29 USD)') + '</button>' +
              '<button type="button" class="pp-btn pp-btn-soft" id="ppGrpPlan">Plan Anual SUT (.docx)</button>' +
              '<button type="button" class="pp-btn pp-btn-ghost" id="ppGrpXlsx">Excel (.xlsx)</button>' +
              '<button type="button" class="pp-btn pp-btn-ghost" id="ppGrpPrint">Descargar PDF A4</button>');

      var linkStrip = (items.length > 0 && st.is_open)
        ? '<div class="pp-link-strip"><div><strong style="font-size:.86rem;color:#142b47;">Enlace anónimo del centro de trabajo</strong><div style="font-size:.76rem;color:#64748b;">0 PII · Comparte por WhatsApp o correo interno</div></div><div style="display:flex;gap:8px;"><button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppCopyLink">Copiar</button><a class="pp-btn pp-btn-soft pp-btn-sm" href="' + esc(urls.waUrl) + '" target="_blank" rel="noopener">WhatsApp</a></div></div>'
        : '';

      var tabContent = "";
      if (items.length === 0) {
        tabContent = '<div class="pp-card"><p class="pp-sub" style="margin:0;">Aún no hay respuestas registradas. Comparte el enlace anónimo superior: los gráficos, el semáforo por dimensiones, las áreas protegidas (n &ge; 5) y los informes Word/Excel se activarán automáticamente al recibir la primera respuesta.</p></div>';
      } else if (state.tab === "resumen") {
        tabContent = buildGroupSummaryHtml(st, urls, grp, items, isG1, isUnlocked);
      } else {
        tabContent = buildGroupResponsesHtml(urls, items, isG1);
      }

      rootEl.innerHTML =
        '<div class="pp-wrap">' +
          renderTopBar("/app/", "← Mis evaluaciones", false) +
          '<div class="pp-card">' +
            '<div class="pp-head-row"><span class="pp-pill">' + esc(urls.label) + '</span>' +
              '<button type="button" id="ppToggleOpen" class="pp-status-btn ' + (st.is_open ? '' : 'closed') + '"><span class="pp-status-dot"></span>' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</button></div>' +
            '<h1 class="pp-h1">' + esc(st.title || st.code) + '</h1>' +
            '<div class="pp-kpi-line">' +
              '<span class="pp-kpi-big">' + items.length + '</span>' +
              '<span class="pp-kpi-txt">respuestas de ' + maxRows + ' personas</span>' +
              (!isUnlocked ? '<button type="button" class="pp-chip-btn teal" id="ppUpgradeChip">+ Ampliar a 500 ($29 USD)</button>' : '') +
              (alertN > 0 ? '<button type="button" class="pp-chip-btn danger" id="ppAlertChip">' + alertN + (isG1 ? ' canalización ATS ›' : ' en riesgo alto ›') + '</button>' : '') +
              (flaggedN > 0 ? '<button type="button" class="pp-chip-btn" id="ppFlagChip">' + flaggedN + ' por revisar ›</button>' : '') +
            '</div>' +
            '<div class="pp-actions">' + heroActions + '</div>' +
          '</div>' +
          linkStrip +
          (items.length > 0 ? '<div class="pp-seg-tabs"><button type="button" class="pp-seg-tab ' + (state.tab === 'resumen' ? 'active' : '') + '" id="ppTabSum">Resumen</button><button type="button" class="pp-seg-tab ' + (state.tab === 'respuestas' ? 'active' : '') + '" id="ppTabResp">Respuestas (' + items.length + ')</button></div>' : '') +
          tabContent +
        '</div>';

      wireCommonControls(st, urls, false);
      wireGroupHandlers(st, urls, grp, items, isG1, isUnlocked, audit);
    }

    function buildGroupSummaryHtml(st, urls, grp, items, isG1, isUnlocked) {
      var html = "";
      if (suite === "nom035" && isG1) {
        html +=
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + (grp.referralCount > 0 ? '#fef2f2' : '#ecfdf5') + ';border-color:' + (grp.referralCount > 0 ? '#dc2626' : '#0f766e') + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">RESUMEN EJECUTIVO GUÍA I (ATS · CERO NOMBRES)</div><div class="pp-verdict-score">' + grp.referralCount + ' <span style="font-size:.95rem;color:#64748b;">requieren valoración clínica (' + grp.referralPct + ' %)</span></div></div>' +
              '<span class="pp-pill ' + (grp.referralCount > 0 ? 'danger' : 'ok') + '">Expuestos Secc. I: ' + grp.exposedCount + ' / ' + grp.n + '</span>' +
            '</div>' +
            '<p class="pp-sub" style="margin:0;">Abre la pestaña <strong>Respuestas (' + grp.n + ')</strong> para entrar a cada caso individual y descargar su <strong>Dictamen + Carta de Canalización Clínica (.docx)</strong>.</p>' +
          '</div>';
      } else if (suite === "nom035") {
        // 5-tier stacked bar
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
        var spec = grp.guide === "g2" ? global.BivecNOM035.G2_SPEC : global.BivecNOM035.G3_SPEC;
        var domBars = sortedDoms.map(function (dm) {
          var maxD = spec.domains.find(function (x) { return x.id === dm.id; }).items.length * 4;
          var pct = Math.min(100, Math.round((dm.mean / maxD) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + esc(dm.name) + '</span><span>' + dm.mean.toFixed(1).replace(".", ",") + ' · <strong style="color:' + dm.color + ';">' + dm.levelLabel + '</strong> (' + dm.highRiskPct + '% Alto/Muy alto)</span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + dm.color + ';"></div></div></div>';
        }).join("");

        var areaRows = grp.areas.map(function (a) {
          if (a.suppressed) return '<tr><td>' + esc(a.area) + '</td><td colspan="4" style="font-style:italic;color:#64748b;">' + esc(a.note) + '</td></tr>';
          return '<tr><td><strong>' + esc(a.area) + '</strong></td><td>' + a.n + '</td><td>' + a.mean.toFixed(1).replace(".", ",") + '</td><td><strong style="color:' + a.color + ';">' + a.levelLabel + '</strong></td><td>' + a.highRiskPct + ' %</td></tr>';
        }).join("");

        var topRows = (grp.topItems || []).map(function (it) {
          return '<tr><td>' + it.n + '</td><td>' + esc(it.text) + '</td><td>' + esc(it.domain) + '</td><td><strong>' + it.meanPts.toFixed(1).replace(".", ",") + '</strong> (' + it.unfavPct + '%)</td></tr>';
        }).join("");

        var pbNomG = (global.BivecPsicoReports && global.BivecPsicoReports.NOM035_DOMAIN_PLAYBOOK) || {};
        var critNomG = sortedDoms.filter(function (dm) { return dm.level === "alto" || dm.level === "muy_alto" || dm.level === "medio"; });
        var planNomGrp = '<div class="pp-card"><h2 class="pp-h2">Plan de Intervención Prioritario (Numerales 8.4 y 8.5 · Incluido editable en Word)</h2><div class="pp-pb-list">'
          + (critNomG.length ? critNomG : sortedDoms.slice(0, 3)).map(function (dm) {
              var p = pbNomG[dm.name] || {};
              return '<div class="pp-pb-item" style="border-left-color:' + dm.color + ';"><h3><span>' + esc(dm.name) + '</span><span class="pp-pill" style="background:' + dm.bg + ';color:' + dm.textColor + ';">' + dm.levelLabel + ' (' + dm.highRiskPct + '% A/MA)</span></h3>'
                + (p.interp ? '<p>' + esc(p.interp) + '</p>' : '')
                + (p.n1 ? '<p><strong>1ro:</strong> ' + esc(p.n1) + '</p>' : '')
                + ((dm.level === "alto" || dm.level === "muy_alto") && p.n2 ? '<p><strong>2do:</strong> ' + esc(p.n2) + '</p>' : '')
                + (p.evid ? '<p style="font-size:.77rem;color:#64748b;"><strong>Evidencia PEC:</strong> ' + esc(p.evid) + '</p>' : '')
                + '</div>';
            }).join("")
          + '</div></div>';

        html +=
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + grp.bg + ';border-color:' + grp.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">CALIFICACIÓN GLOBAL DEL CENTRO (C_FINAL PROMEDIO)</div><div class="pp-verdict-score">' + grp.cFinalMean.toFixed(1).replace(".", ",") + '</div></div>' +
              '<span class="pp-pill" style="background:' + grp.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">Riesgo ' + grp.levelLabel + '</span>' +
            '</div>' +
            '<h2 class="pp-h2">Distribución del personal por nivel de riesgo (STPS)</h2>' +
            '<div class="pp-dist-bar">' + segs + '</div><div class="pp-dist-leg">' + leg + '</div>' +
            '<h2 class="pp-h2" style="margin-top:16px;">Dominios priorizados (mayor a menor riesgo)</h2>' + domBars +
          '</div>' +
          '<div class="pp-card"><h2 class="pp-h2">Desglose por Área (n &ge; 5 + supresión anti-sustracción)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th><th>n</th><th>C_final</th><th>Nivel</th><th>% Alto/Muy alto</th></tr></thead><tbody>' + areaRows + '</tbody></table></div></div>' +
          '<div class="pp-card"><h2 class="pp-h2">Top 8 Reactivos Críticos del Centro (agregado 0-PII)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>#</th><th>Reactivo oficial</th><th>Dominio</th><th>Prom. (% Alto)</th></tr></thead><tbody>' + topRows + '</tbody></table></div></div>' +
          planNomGrp;
      } else {
        // MDT-58 Group Summary
        var g = grp.global;
        var segsM = [
          { l: "Bajo", p: g.pctBajo, c: "#0f766e" },
          { l: "Medio", p: g.pctMedio, c: "#d97706" },
          { l: "Alto", p: g.pctAlto, c: "#dc2626" }
        ].map(function (t) {
          return t.p > 0 ? '<div class="pp-dist-seg" style="width:' + Math.round(t.p) + '%;background:' + t.c + ';">' + (t.p >= 12 ? (t.p + '%') : '') + '</div>' : '';
        }).join("");
        var legM = '<span><i class="pp-dist-dot" style="background:#0f766e;"></i>Bajo: <strong>' + g.pctBajo + '%</strong></span>' +
          '<span><i class="pp-dist-dot" style="background:#d97706;"></i>Medio: <strong>' + g.pctMedio + '%</strong></span>' +
          '<span><i class="pp-dist-dot" style="background:#dc2626;"></i>Alto: <strong>' + g.pctAlto + '%</strong></span>';

        var sortedDims = grp.dimensions.slice().sort(function (a, b) { return b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max); });
        var dimBars = sortedDims.map(function (dm) {
          var pct = Math.min(100, Math.round((dm.avg / dm.max) * 100));
          return '<div class="pp-bar-row"><div class="pp-bar-head"><span>' + dm.code + '. ' + esc(dm.name) + '</span><span>' + dm.avg.toFixed(1).replace(".", ",") + '/' + dm.max + ' · <strong style="color:' + dm.band.color + ';">' + dm.band.label + '</strong> (' + dm.pctAlto + '% Alto)</span></div><div class="pp-bar-track"><div class="pp-bar-fill" style="width:' + pct + '%;background:' + dm.band.color + ';"></div></div></div>';
        }).join("");

        var pedAlerts = grp.subdimensionsD8.filter(function (s) { return s.protocolAlert; });
        var pedBanner = pedAlerts.length
          ? '<div class="pp-scope-banner conf"><strong>Alerta Protocolo PEDVAL (MDT-2025-102/186 · Sentencia CC 99-22-IN/26):</strong> Indicadores de acoso/discriminación en: ' + pedAlerts.map(function (a) { return a.name + ' (' + a.pctAlto + '% Alto)'; }).join(", ") + '.</div>' : '';

        var areaRowsM = (grp.areas || []).map(function (a) {
          return '<tr><td><strong>' + esc(a.area) + '</strong></td><td>' + a.n + '</td><td>' + a.avg.toFixed(1).replace(".", ",") + '</td><td><strong style="color:' + a.band.color + ';">' + a.band.label + '</strong></td><td>' + a.pctAlto + ' %</td></tr>';
        }).concat((grp.suppressedAreas || []).map(function (s) {
          return '<tr><td>' + esc(s.area) + '</td><td colspan="4" style="font-style:italic;color:#64748b;">' + esc(s.note) + '</td></tr>';
        })).join("");

        var topRowsM = (grp.topItems || []).map(function (it) {
          return '<tr><td>' + it.n + '</td><td>' + esc(it.text) + '</td><td>' + esc(it.dimName) + '</td><td><strong>' + it.meanScore.toFixed(1).replace(".", ",") + '</strong> (' + it.unfavPct + '% desfav.)</td></tr>';
        }).join("");

        var pbMdtG = (global.BivecPsicoReports && global.BivecPsicoReports.MDT58_DIM_PLAYBOOK) || {};
        var critMG = sortedDims.filter(function (dm) { return dm.band.key === "alto" || dm.band.key === "medio"; });
        var planMdtGrp = '<div class="pp-card"><h2 class="pp-h2">Plan de Acción Matriz IPER y SUT 3 Niveles (Incluido editable en Word)</h2><div class="pp-pb-list">'
          + (critMG.length ? critMG : sortedDims.slice(0, 3)).map(function (dm) {
              var p = pbMdtG[dm.code] || {};
              return '<div class="pp-pb-item" style="border-left-color:' + dm.band.color + ';"><h3><span>' + dm.code + '. ' + esc(dm.name) + '</span><span class="pp-pill" style="background:' + dm.band.bg + ';color:' + dm.band.color + ';">' + dm.band.label + ' (' + dm.pctAlto + '% Alto)</span></h3>'
                + (p.iper ? '<p>' + esc(p.iper) + '</p>' : '')
                + (p.p1 ? '<p><strong>1ª Primaria:</strong> ' + esc(p.p1) + '</p>' : '')
                + (p.p2 ? '<p><strong>2ª Secundaria:</strong> ' + esc(p.p2) + '</p>' : '')
                + (dm.band.key === "alto" && p.p3 ? '<p><strong>3ª Terciaria (SISAT):</strong> ' + esc(p.p3) + '</p>' : '')
                + (p.evid ? '<p style="font-size:.77rem;color:#64748b;"><strong>Evidencia SUT:</strong> ' + esc(p.evid) + '</p>' : '')
                + '</div>';
            }).join("")
          + '</div></div>';

        html += pedBanner +
          '<div class="pp-card">' +
            '<div class="pp-verdict" style="background:' + g.band.bg + ';border-color:' + g.band.color + ';">' +
              '<div><div style="font-size:.76rem;font-weight:800;color:#475569;">PUNTAJE GLOBAL MDT-58 (menor puntaje = mayor riesgo)</div><div class="pp-verdict-score">' + g.avg.toFixed(1).replace(".", ",") + ' <span style="font-size:.95rem;color:#64748b;">/ 232</span></div></div>' +
              '<span class="pp-pill" style="background:' + g.band.color + ';color:#fff;font-size:.86rem;padding:6px 14px;">' + g.band.label + '</span>' +
            '</div>' +
            '<h2 class="pp-h2">Distribución del personal (3 niveles MDT)</h2>' +
            '<div class="pp-dist-bar">' + segsM + '</div><div class="pp-dist-leg">' + legM + '</div>' +
            '<h2 class="pp-h2" style="margin-top:16px;">8 Dimensiones prioritarias (para Matriz IPER · D.E. 255)</h2>' + dimBars +
          '</div>' +
          '<div class="pp-card"><h2 class="pp-h2">Desglose por Área (LOPDP n &ge; 5 + supresión anti-sustracción)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>Área</th><th>n</th><th>Promedio</th><th>Nivel</th><th>% Alto</th></tr></thead><tbody>' + areaRowsM + '</tbody></table></div></div>' +
          '<div class="pp-card"><h2 class="pp-h2">Top 8 Reactivos de Mayor Riesgo (agregado 0-PII)</h2><div class="pp-tbl-wrap"><table class="pp-tbl"><thead><tr><th>#</th><th>Reactivo MDT-58</th><th>Dimensión</th><th>Prom. (% Desfav.)</th></tr></thead><tbody>' + topRowsM + '</tbody></table></div></div>' +
          planMdtGrp;
      }

      // Compliance & Verification tools strip (matches Big Five / Burnout exact row!)
      html +=
        '<div class="pp-card">' +
          '<h2 class="pp-h2">Cumplimiento, verificación criptográfica y anexos</h2>' +
          '<div class="pp-actions">' +
            '<button type="button" class="pp-btn pp-btn-soft pp-btn-sm" id="ppBtnConsent">Consentimiento informado</button>' +
            '<button type="button" class="pp-btn pp-btn-soft pp-btn-sm" id="ppBtnVerify">Certificado de aplicación (/v/ QR)</button>' +
            '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppBtnRoster">Lista de nombres (privada)</button>' +
            (suite === "nom035" ? '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" id="ppBtnPol">Política Guía IV (.docx)</button>' : '') +
          '</div>' +
        '</div>';

      return html;
    }

    function buildGroupResponsesHtml(urls, items, isG1) {
      var filtered = items.filter(function (x) {
        if (state.respFilter === "valid" && x.flagged) return false;
        if (state.respFilter === "flagged" && !x.flagged) return false;
        if (state.respFilter === "alert") {
          var isAl = (suite === "nom035" && isG1) ? x.scored.requiresClinicalReferral
            : (suite === "nom035" ? (x.scored.level === "alto" || x.scored.level === "muy_alto") : (x.scored.band.key === "alto" || x.scored.protocolAlerts.length > 0));
          if (!isAl) return false;
        }
        if (state.respSearch) {
          var q = state.respSearch.toLowerCase();
          var hay = ((x.raw.participant_code || "") + " " + x.area + " P" + (x.idx + 1)).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      var rowsHtml = filtered.map(function (x) {
        var rawCode = x.raw.participant_code || ("Protocolo #" + (x.idx + 1));
        var codeLbl = (global.BivecLocalRoster && x.raw.participant_code) ? global.BivecLocalRoster.formatDisplay(x.raw.participant_code) : rawCode;
        var metric = (suite === "nom035" && isG1)
          ? (x.scored.requiresClinicalReferral ? '<span class="pp-pill danger">Canalización clínica</span>' : '<span class="pp-pill ok">Sin canalización</span>')
          : (suite === "nom035"
              ? ('<strong>' + x.scored.cFinal + '</strong> · <span style="color:' + x.scored.color + ';font-weight:700;">' + x.scored.levelLabel + '</span>')
              : ('<strong>' + x.scored.total + '</strong> · <span style="color:' + x.scored.band.color + ';font-weight:700;">' + x.scored.band.label + '</span>'));
        return '<button type="button" class="pp-resp-card" data-drill="' + x.idx + '">' +
          '<div><strong style="color:#0f172a;font-size:.9rem;">' + esc(codeLbl) + '</strong> <span style="font-size:.78rem;color:#64748b;">· ' + esc(x.area) + ' · ' + fmtDate(x.raw.created_at) + '</span>' +
          '<div style="font-size:.82rem;margin-top:3px;">' + metric + (x.flagged ? ' · <span class="pp-pill warn">Revisar</span>' : '') + '</div></div>' +
          '<span style="font-weight:700;color:#142b47;font-size:.84rem;">Informe ›</span></button>';
      }).join("");

      return '<div class="pp-card">' +
        '<div class="pp-resp-toolbar">' +
          '<div class="pp-filter-pills">' +
            '<button type="button" class="pp-fpill ' + (state.respFilter === 'all' ? 'active' : '') + '" data-rf="all">Todas (' + items.length + ')</button>' +
            '<button type="button" class="pp-fpill ' + (state.respFilter === 'alert' ? 'active' : '') + '" data-rf="alert">' + (isG1 ? 'Canalización ATS' : 'Riesgo Alto') + '</button>' +
            '<button type="button" class="pp-fpill ' + (state.respFilter === 'flagged' ? 'active' : '') + '" data-rf="flagged">Revisar</button>' +
          '</div>' +
          '<input id="ppRespSearch" class="pp-search" type="search" value="' + esc(state.respSearch) + '" placeholder="Buscar área o código..." />' +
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
        bg.addEventListener("click", function (ev) { if (ev.target === bg) bg.classList.remove("open"); });
        document.body.appendChild(bg);
      }
      var isMx = suite === "nom035";
      bg.innerHTML =
        '<div class="pp-modal">' +
          '<div class="pp-head-row" style="margin-bottom:14px;"><h2 class="pp-h2" style="margin:0;">Ajustes y datos oficiales del informe</h2>' +
            '<button type="button" class="pp-btn pp-btn-ghost pp-btn-sm" onclick="document.getElementById(\'ppSettingsBg\').classList.remove(\'open\')">Cerrar</button></div>' +
          '<div class="pp-form-grid">' +
            '<div class="pp-field"><label>Nombre de la evaluación</label><input id="psTitle" value="' + esc(st.title || "") + '" /></div>' +
            '<div class="pp-field"><label>Razón social / Centro de trabajo</label><input id="psOrg" value="' + esc(state.orgForm.name || "") + '" /></div>' +
            (isMx
              ? '<div class="pp-field"><label>RFC (opcional)</label><input id="psRfc" value="' + esc(state.orgForm.rfc || "") + '" /></div>' +
                '<div class="pp-field"><label>Domicilio</label><input id="psAddr" value="' + esc(state.orgForm.address || "") + '" /></div>' +
                '<div class="pp-field"><label>Actividad / Giro</label><input id="psAct" value="' + esc(state.orgForm.activity || "") + '" /></div>' +
                '<div class="pp-field"><label>Plantilla total (N)</label><input id="psN" type="number" min="1" value="' + esc(state.orgForm.totalWorkers || 1) + '" /></div>' +
                '<div class="pp-field"><label>Nombre del responsable</label><input id="psEval" value="' + esc(state.orgForm.evaluator || "") + '" /></div>' +
                '<div class="pp-field"><label>Cédula profesional</label><input id="psCed" value="' + esc(state.orgForm.cedula || "") + '" /></div>'
              : '<div class="pp-field"><label>RUC</label><input id="psRuc" value="' + esc(state.orgForm.ruc || "") + '" /></div>' +
                '<div class="pp-field"><label>Ciudad / Centro</label><input id="psCity" value="' + esc(state.orgForm.city || "") + '" /></div>' +
                '<div class="pp-field"><label>Nómina total (para % Cobertura SUT)</label><input id="psN" type="number" min="1" value="' + esc(state.orgForm.totalWorkers || 1) + '" /></div>' +
                '<div class="pp-field"><label>Psicólogo / Especialista</label><input id="psPsy" value="' + esc(state.orgForm.psychologist || "") + '" /></div>' +
                '<div class="pp-field"><label>Médico Ocupacional (SISAT)</label><input id="psDoc" value="' + esc(state.orgForm.doctor || "") + '" /></div>' +
                '<div class="pp-field"><label>Técnico / Monitor SST</label><input id="psEval" value="' + esc(state.orgForm.evaluator || "") + '" /></div>' +
                '<div class="pp-field"><label>Representante Legal</label><input id="psRep" value="' + esc(state.orgForm.legalRep || "") + '" /></div>' +
                '<div class="pp-field"><label>Comité Paritario / Delegado</label><input id="psDel" value="' + esc(state.orgForm.delegate || "") + '" /></div>') +
          '</div>' +
          '<label style="display:flex;align-items:center;gap:8px;margin:14px 0;font-size:.84rem;color:#334155;cursor:pointer;">' +
            '<input id="psShowRes" type="checkbox" ' + (st.show_results ? 'checked' : '') + ' /> Permitir que el participante vea sus resultados al terminar</label>' +
          '<div class="pp-actions" style="justify-content:space-between;margin-top:16px;">' +
            '<button type="button" id="psSave" class="pp-btn pp-btn-pri">Guardar cambios</button>' +
            '<button type="button" id="psDelStudy" class="pp-btn pp-btn-danger pp-btn-sm">Eliminar evaluación</button>' +
          '</div>' +
        '</div>';
      bg.classList.add("open");

      document.getElementById("psSave").addEventListener("click", async function () {
        var newTitle = document.getElementById("psTitle").value.trim() || st.title;
        state.orgForm.name = document.getElementById("psOrg").value.trim();
        state.orgForm.evaluator = document.getElementById("psEval").value.trim();
        state.orgForm.totalWorkers = Number(document.getElementById("psN").value) || state.orgForm.totalWorkers;
        if (isMx) {
          state.orgForm.rfc = document.getElementById("psRfc").value.trim();
          state.orgForm.address = document.getElementById("psAddr").value.trim();
          state.orgForm.activity = document.getElementById("psAct").value.trim();
          state.orgForm.cedula = document.getElementById("psCed").value.trim();
        } else {
          state.orgForm.ruc = document.getElementById("psRuc").value.trim();
          state.orgForm.city = document.getElementById("psCity").value.trim();
          state.orgForm.psychologist = document.getElementById("psPsy").value.trim();
          state.orgForm.doctor = document.getElementById("psDoc").value.trim();
          state.orgForm.legalRep = document.getElementById("psRep").value.trim();
          state.orgForm.delegate = document.getElementById("psDel").value.trim();
        }
        var showR = document.getElementById("psShowRes").checked;
        try {
          await fetch(API + "/api/studies/" + encodeURIComponent(st.code), {
            method: "PATCH",
            headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
            body: JSON.stringify({ title: newTitle, institution: state.orgForm.name, report_evaluator: state.orgForm.evaluator, show_results: showR })
          });
          st.title = newTitle; st.institution = state.orgForm.name; st.report_evaluator = state.orgForm.evaluator; st.show_results = showR;
          bg.classList.remove("open");
          toast("Ajustes guardados ✓");
          render();
        } catch (e) { toast("Error al guardar ajustes", true); }
      });

      document.getElementById("psDelStudy").addEventListener("click", async function () {
        if (!confirm("¿Eliminar permanentemente esta evaluación y sus registros?")) return;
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
      if (copyBtn) copyBtn.addEventListener("click", function () { copyText(urls.partUrl, "Enlace anónimo copiado ✓"); });
      var togBtn = document.getElementById("ppToggleOpen");
      if (togBtn) togBtn.addEventListener("click", async function () {
        var next = !st.is_open;
        st.is_open = next;
        render();
        try {
          await fetch(API + "/api/studies/" + encodeURIComponent(st.code), {
            method: "PATCH",
            headers: Object.assign({ "Content-Type": "application/json" }, authHeaders()),
            body: JSON.stringify({ is_open: next })
          });
          toast(next ? "Enlace reactivado ✓" : "Enlace cerrado ✓");
        } catch (e) { toast("Error al actualizar estado", true); }
      });
    }

    function wireGroupHandlers(st, urls, grp, items, isG1, isUnlocked, audit) {
      var REP = global.BivecPsicoReports;
      var bc = state.summary.billing_context || {};
      var auditObj = {
        studyCode: st.code, verifySeal: audit.verify_seal || "",
        totalN: audit.total_n || items.length, validN: audit.valid_n || items.length,
        verifyUrl: "https://somosbivec.com/v/?c=" + encodeURIComponent(st.code)
      };

      function openPaywall() {
        if (global.BivecPaywall && global.BivecPaywall.open) {
          global.BivecPaywall.open({
            trigger: suite === "nom035" ? "nom035_b2b" : "mdt58_b2b",
            studyCode: st.code, studyTitle: st.title, totalN: items.length,
            workspaceId: bc.workspace_id || st.workspace_id || "",
            userEmail: bc.email || "", authToken: getToken(),
            onUnlocked: function () { fetchAll(); }
          });
        }
      }

      var upChip = document.getElementById("ppUpgradeChip");
      if (upChip) upChip.addEventListener("click", openPaywall);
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
        state.respSearch = srch.value;
        render();
        var s2 = document.getElementById("ppRespSearch");
        if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
      });
      document.querySelectorAll(".pp-resp-card[data-drill]").forEach(function (b) {
        b.addEventListener("click", function () { state.drillIdx = Number(b.getAttribute("data-drill")); render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      });

      var bDocx = document.getElementById("ppGrpDocx");
      if (bDocx) bDocx.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        if (suite === "nom035") REP.downloadNom035Docx({ result: grp, org: state.orgForm, audit: auditObj });
        else REP.downloadMdt58TecnicoDocx({ result: grp, org: state.orgForm, audit: auditObj });
      });
      var bPlan = document.getElementById("ppGrpPlan");
      if (bPlan) bPlan.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        REP.downloadMdt58PlanSutDocx({ result: grp, org: state.orgForm });
      });
      var bXlsx = document.getElementById("ppGrpXlsx");
      if (bXlsx) bXlsx.addEventListener("click", function () {
        if (!isUnlocked) { openPaywall(); return; }
        if (suite === "nom035") {
          REP.downloadNom035Xlsx({ result: grp, rawRows: items.map(function (x) { return { area: x.area, responses: x.decoded.responses, cFinal: x.scored.cFinal, levelLabel: x.scored.levelLabel }; }) });
        } else {
          REP.downloadMdt58Xlsx({ result: grp, rawRows: items.map(function (x) { return { area: x.area, responses: x.decoded.responses, total: x.scored.total, bandLabel: x.scored.band.label }; }) });
        }
      });
      var bPrt = document.getElementById("ppGrpPrint");
      if (bPrt) bPrt.addEventListener("click", function () {
        if (!isUnlocked && !isG1) { openPaywall(); return; }
        downloadVectorPdf({ suite: suite, res: grp, isGroup: true, isG1: isG1, org: state.orgForm, st: st, folio: st.code });
      });
      var bPol = document.getElementById("ppBtnPol");
      if (bPol) bPol.addEventListener("click", function () { REP.downloadNom035PoliticaDocx({ org: state.orgForm }); });

      var bCon = document.getElementById("ppBtnConsent");
      if (bCon) bCon.addEventListener("click", function () {
        if (global.BivecConsent && global.BivecConsent.openAnexoModal) {
          global.BivecConsent.openAnexoModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit,
            clinic: state.orgForm.name,
            evaluator: state.orgForm.evaluator,
            instrument_id: urls.instId,
            totalN: items.length
          });
        } else toast("Módulo de consentimiento cargando...");
      });
      var bVer = document.getElementById("ppBtnVerify");
      if (bVer) bVer.addEventListener("click", function () {
        if (global.BivecConsent && global.BivecConsent.openVerificationAnnexModal) {
          global.BivecConsent.openVerificationAnnexModal({
            study: Object.assign({ jurisdiction: suite === "nom035" ? "MX" : "EC" }, st, { instrument_id: urls.instId }),
            consentAudit: audit,
            clinic: state.orgForm.name,
            evaluator: state.orgForm.evaluator,
            instrument_id: urls.instId,
            totalN: items.length
          });
        } else window.open("/v/?c=" + encodeURIComponent(st.code), "_blank");
      });
      var bRos = document.getElementById("ppBtnRoster");
      if (bRos) bRos.addEventListener("click", function () {
        if (global.BivecLocalRoster && global.BivecLocalRoster.openPrepModal) {
          var gParam = urls.instId === "nom035-g1-mx-1.0" ? "guia=g1" : (urls.instId === "nom035-g3-mx-1.0" ? "guia=g3" : (urls.instId === "nom035-g2-mx-1.0" ? "guia=g2" : ""));
          var fn = global.BivecLocalRoster.count() > 0 ? global.BivecLocalRoster.openLoadModal : global.BivecLocalRoster.openPrepModal;
          fn({ studyCode: st.code, baseUrl: urls.partUrl.split("?")[0], modeParam: gParam, onLoaded: function () { render(); } });
        } else toast("Lista privada local disponible desde tu navegador.");
      });
    }

    fetchAll();
  }

  global.BivecPsicoPanel = { mount: mount };
})(typeof window !== "undefined" ? window : this);

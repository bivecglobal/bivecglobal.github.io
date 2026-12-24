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

  // -------------------------------------------------------------------------
  // 1. Minimal Store-Mode ZIP + CRC32 (ECMA-376 OpenXML & .zip Bundles)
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
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(8, 0, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, dt.length, true); dv.setUint32(22, dt.length, true);
      dv.setUint16(26, nm.length, true); lh.set(nm, 30);
      locals.push(lh, dt);

      var ch = new Uint8Array(46 + nm.length);
      var cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(4, 20, true); cdv.setUint16(6, 20, true);
      cdv.setUint32(16, crc, true); cdv.setUint32(20, dt.length, true); cdv.setUint32(24, dt.length, true);
      cdv.setUint16(28, nm.length, true); cdv.setUint32(42, off, true); ch.set(nm, 46);
      centrals.push(ch);
      off += lh.length + dt.length;
    });
    var cSize = centrals.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, entries.length, true); edv.setUint16(10, entries.length, true);
    edv.setUint32(12, cSize, true); edv.setUint32(16, off, true);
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
  // 2. 300 DPI Canvas PNG Chart Generators (Browser-only, null in Node)
  // -------------------------------------------------------------------------
  function canvasToPngBytes(cv) {
    var b64 = cv.toDataURL("image/png").split(",")[1];
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function renderHorizBarsPng(title, items) {
    if (typeof document === "undefined" || !items || !items.length) return null;
    try {
      var W = 1480, rowH = 66, padL = 470, padR = 270, padT = 84, padB = 38;
      var H = padT + items.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 25px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 36, 46);
      g.strokeStyle = "#E2E8F0"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(36, 64); g.lineTo(W - 36, 64); g.stroke();
      var cw = W - padL - padR;
      g.strokeStyle = "#F1F5F9"; g.lineWidth = 1.5;
      [0.25, 0.5, 0.75, 1].forEach(function (r) {
        var gx = Math.round(padL + r * cw);
        g.beginPath(); g.moveTo(gx, padT - 4); g.lineTo(gx, H - padB + 4); g.stroke();
      });
      items.forEach(function (it, idx) {
        var y = padT + idx * rowH + 10;
        g.fillStyle = "#0F172A"; g.font = "600 19px Arial, sans-serif"; g.textAlign = "right";
        var lbl = String(it.label || "");
        if (lbl.length > 38) lbl = lbl.slice(0, 37) + "...";
        g.fillText(lbl, padL - 18, y + 27);
        g.fillStyle = "#F1F5F9"; g.fillRect(padL, y, cw, 36);
        var ratio = Math.max(0.015, Math.min(1, (Number(it.value) || 0) / (Number(it.max) || 1)));
        g.fillStyle = it.color || "#142B47";
        g.fillRect(padL, y, Math.max(6, ratio * cw), 36);
        if (it.cutRatio != null && it.cutRatio > 0 && it.cutRatio <= 1) {
          var cx = Math.round(padL + it.cutRatio * cw);
          g.strokeStyle = "#DC2626"; g.lineWidth = 3.5;
          g.beginPath(); g.moveTo(cx, y - 5); g.lineTo(cx, y + 41); g.stroke();
        }
        g.fillStyle = "#0F172A"; g.font = "700 18px Arial, sans-serif"; g.textAlign = "left";
        g.fillText(it.badge || String(it.value), padL + cw + 14, y + 25);
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  // Fixed multi-row wrapping legend so 5-tier NOM-035 NEVER clips right edge!
  function renderStackedBarPng(title, segments) {
    if (typeof document === "undefined") return null;
    try {
      var W = 1480, H = 250;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 24px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 36, 46);
      var bx = 36, by = 68, bw = W - 72, bh = 58;
      g.fillStyle = "#E2E8F0"; g.fillRect(bx, by, bw, bh);
      var total = segments.reduce(function (s, x) { return s + (Number(x.pct) || 0); }, 0) || 100;
      var curX = bx;
      segments.forEach(function (seg) {
        var sw = Math.round(((Number(seg.pct) || 0) / total) * bw);
        if (sw > 0) {
          g.fillStyle = seg.color || "#142B47";
          g.fillRect(curX, by, sw, bh);
          if (sw >= 72) {
            g.fillStyle = "#FFFFFF"; g.font = "700 20px Arial, sans-serif"; g.textAlign = "center";
            g.fillText(Math.round(seg.pct) + "%", curX + sw / 2, by + 36);
          }
          curX += sw;
        }
      });
      var lx = 36, ly = 166;
      g.textAlign = "left"; g.font = "600 18px Arial, sans-serif";
      segments.forEach(function (seg) {
        var txt = seg.label + ": " + (seg.count != null ? (seg.count + " (") : "") + fmtNum(seg.pct, 1) + "%" + (seg.count != null ? ")" : "");
        var itemW = g.measureText(txt).width + 58;
        if (lx + itemW > W - 36 && lx > 36) { lx = 36; ly += 36; }
        g.fillStyle = seg.color || "#142B47"; g.fillRect(lx, ly - 15, 16, 16);
        g.fillStyle = "#1E293B";
        g.fillText(txt, lx + 22, ly);
        lx += itemW;
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  // 100%-Stacked Multi-Row Distribution Chart (per Domain or Dimension)
  function render100PctStackedPng(title, rows, legendItems) {
    // rows: [{ label, segs: [{ pct, color }] }]
    if (typeof document === "undefined" || !rows || !rows.length) return null;
    try {
      var W = 1480, rowH = 56, padL = 460, padR = 44, padT = 108, padB = 34;
      var H = padT + rows.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 24px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 36, 44);
      // Legend strip
      var lx = 36, ly = 78;
      g.font = "600 17px Arial, sans-serif";
      (legendItems || []).forEach(function (lg) {
        g.fillStyle = lg.color; g.fillRect(lx, ly - 14, 15, 15);
        g.fillStyle = "#334155"; g.fillText(lg.label, lx + 21, ly);
        lx += g.measureText(lg.label).width + 46;
      });
      var cw = W - padL - padR;
      rows.forEach(function (r, idx) {
        var y = padT + idx * rowH + 8;
        g.fillStyle = "#0F172A"; g.font = "600 18px Arial, sans-serif"; g.textAlign = "right";
        var lbl = String(r.label || "");
        if (lbl.length > 38) lbl = lbl.slice(0, 37) + "...";
        g.fillText(lbl, padL - 16, y + 24);
        var cx = padL;
        r.segs.forEach(function (s) {
          var sw = Math.round((Math.max(0, Number(s.pct) || 0) / 100) * cw);
          if (sw > 0) {
            g.fillStyle = s.color; g.fillRect(cx, y, sw, 34);
            if (sw >= 56) {
              g.fillStyle = "#FFFFFF"; g.font = "700 16px Arial, sans-serif"; g.textAlign = "center";
              g.fillText(Math.round(s.pct) + "%", cx + sw / 2, y + 22);
            }
            cx += sw;
          }
        });
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  // 300 DPI Color-Coded Heatmap PNG (Area x Domain / Dimension)
  function renderHeatmapPng(title, colHeaders, rowItems) {
    // rowItems: [{ area, n, cells: [{ text, bgHex, fgHex }] }]
    if (typeof document === "undefined" || !rowItems || !rowItems.length || !colHeaders || !colHeaders.length) return null;
    try {
      var W = 1480, padL = 250, padR = 28, padT = 124, rowH = 54, padB = 30;
      var H = padT + rowItems.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 24px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 30, 44);
      var colW = Math.floor((W - padL - padR) / colHeaders.length);
      g.fillStyle = "#F1F5F9"; g.fillRect(30, 62, W - 58, 52);
      g.fillStyle = "#142B47"; g.font = "700 15px Arial, sans-serif"; g.textAlign = "left";
      g.fillText("Área (n >= 5)", 40, 94);
      g.textAlign = "center";
      colHeaders.forEach(function (ch, ci) {
        var cx = padL + ci * colW + colW / 2;
        var s = String(ch || "");
        if (s.length > 12) s = s.slice(0, 11) + ".";
        g.fillText(s, cx, 94);
      });
      rowItems.forEach(function (ri, idx) {
        var y = padT + idx * rowH;
        g.fillStyle = "#0F172A"; g.font = "600 16px Arial, sans-serif"; g.textAlign = "left";
        var aLbl = String(ri.area || "") + " (n=" + ri.n + ")";
        if (aLbl.length > 24) aLbl = aLbl.slice(0, 23) + "...";
        g.fillText(aLbl, 36, y + 32);
        ri.cells.forEach(function (c, ci) {
          var x = padL + ci * colW + 3;
          g.fillStyle = "#" + String(c.bgHex || "F8FAFC").replace("#", "");
          g.fillRect(x, y + 5, colW - 6, rowH - 10);
          g.fillStyle = "#" + String(c.fgHex || "0F172A").replace("#", "");
          g.font = "700 16px Arial, sans-serif"; g.textAlign = "center";
          g.fillText(String(c.text || "-"), x + (colW - 6) / 2, y + 32);
        });
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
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
  // 4. Strict ECMA-376 OpenXML .docx Helpers (v5.0 Editorial Engineering)
  // -------------------------------------------------------------------------
  function runsWithBreaks(text, rPr) {
    var lines = String(text == null ? "" : text).split(/\r?\n/);
    return lines.map(function (ln, idx) {
      return '<w:r>' + rPr + (idx > 0 ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + xEsc(ln) + '</w:t></w:r>';
    }).join("");
  }

  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 20;
    var col = opts.color || "111827";
    var sb = opts.before != null ? opts.before : 40;
    var sa = opts.after != null ? opts.after : 80;
    var pBdr = opts.leftAccent
      ? '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + (opts.accentColor || TEAL_HEX) + '"/></w:pBdr>'
      : (opts.topRule ? '<w:pBdr><w:top w:val="single" w:sz="12" w:space="6" w:color="' + BRAND_HEX + '"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var kn = opts.keepNext ? '<w:keepNext/>' : "";
    var font = opts.serif ? "Georgia" : "Calibri";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pb = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr>' + kn + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + pb + runsWithBreaks(text, rPr) + '</w:p>';
  }

  function levelCellStyle(levelKeyOrLabel) {
    var k = String(levelKeyOrLabel || "").toLowerCase();
    if (k.indexOf("muy") >= 0) return { fill: "FEE2E2", color: "991B1B", bold: true };
    if (k.indexOf("alto") >= 0 || k.indexOf("activar") >= 0 || k.indexOf("superado") >= 0 || k.indexOf("canalizar") >= 0) return { fill: "FFEDD5", color: "9A3412", bold: true };
    if (k.indexOf("medio") >= 0) return { fill: "FEF9C3", color: "854D0E", bold: true };
    if (k.indexOf("bajo") >= 0) return { fill: "DCFCE7", color: "166534", bold: true };
    if (k.indexOf("nulo") >= 0) return { fill: "E0F2FE", color: "075985", bold: true };
    return { bold: true, color: BRAND_HEX };
  }

  function coverPageXml(cfg) {
    var parts = [];
    // Deep Navy Executive Top Band (Table block)
    parts.push('<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/></w:tblBorders></w:tblPr>'
      + '<w:tblGrid><w:gridCol w:w="9360"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="9360" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="' + BRAND_HEX + '"/>'
      + '<w:tcMar><w:top w:w="220" w:type="dxa"/><w:left w:w="260" w:type="dxa"/><w:bottom w:w="220" w:type="dxa"/><w:right w:w="260" w:type="dxa"/></w:tcMar></w:tcPr>'
      + '<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="5EEAD4"/><w:sz w:val="16"/></w:rPr><w:t>BIVEC OPEN LAB  |  ' + xEsc(cfg.kicker || "INFORME TÉCNICO OFICIAL") + '</w:t></w:r></w:p>'
      + '<w:p><w:pPr><w:spacing w:before="40" w:after="80"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="40"/></w:rPr><w:t>' + xEsc(cfg.title) + '</w:t></w:r></w:p>'
      + '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="E2E8F0"/><w:sz w:val="19"/></w:rPr><w:t>' + xEsc(cfg.subtitle) + '</w:t></w:r></w:p>'
      + '</w:tc></w:tr></w:tbl>');
    parts.push(pXml(" ", { size: 10, before: 60, after: 40 }));
    // Document Control Bar
    parts.push(tblXml(
      ["Control documental", "Versión", "Clasificación", "Vigencia legal"],
      [[cfg.docCode || "INF-PSICO-2026", "v5.0 Editable", cfg.classification || "Uso Interno / Auditoría", cfg.validity || "2 años / Anual"]],
      [2800, 1800, 2660, 2100]
    ));
    parts.push(pXml(" ", { size: 8, before: 40, after: 20 }));
    parts.push(tblXml(
      ["Ficha de identificación institucional", "Datos consignados"],
      cfg.rows || [],
      [3600, 5760]
    ));
    if (cfg.scopeNotice) {
      parts.push(pXml(cfg.scopeNotice, { bold: true, size: 16, color: cfg.scopeColor || "854D0E", shade: cfg.scopeShade || "FEF9C3", align: "center", before: 180, after: 60 }));
    }
    parts.push(pXml("Documento técnico 100 % editable (Microsoft Word / Google Docs / LibreOffice) generado bajo arquitectura de privacidad 0-PII y cálculo determinista verificable en somosbivec.com.", { size: 15, italic: true, color: "64748B", align: "center", before: 200, after: 40 }));
    return parts.join("");
  }

  function tocPageXml(outlineItems) {
    var parts = [];
    parts.push(pXml("Tabla de Contenido", { bold: true, serif: true, size: 30, color: BRAND_HEX, pageBreak: true, keepNext: true, before: 20, after: 100 }));
    parts.push(pXml("Nota para Microsoft Word: al abrir este documento, Word actualizará automáticamente la numeración exacta de páginas (o pulsa clic derecho sobre el índice -> Actualizar campos).", { size: 15, italic: true, color: "64748B", before: 0, after: 100 }));
    // Native Word TOC field
    parts.push('<w:p><w:pPr><w:spacing w:before="40" w:after="100"/></w:pPr>'
      + '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
      + '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>'
      + '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
      + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="334155"/><w:sz w:val="18"/></w:rPr><w:t>Estructura ejecutiva del documento (actualizar campos en Word para paginación dinámica):</w:t></w:r>'
      + '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>');
    if (outlineItems && outlineItems.length) {
      parts.push(tblXml(
        ["Sección", "Contenido y propósito técnico"],
        outlineItems,
        [3600, 5760]
      ));
    }
    return parts.join("");
  }

  function h2Xml(text, pageBreak) {
    var pb = pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr><w:pStyle w:val="Heading2"/><w:keepNext/>'
      + '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="' + TEAL_HEX + '"/></w:pBdr>'
      + '<w:spacing w:before="200" w:after="80" w:line="264" w:lineRule="auto"/></w:pPr>'
      + pb + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>'
      + '<w:t xml:space="preserve">' + xEsc(text) + '</w:t></w:r></w:p>';
  }

  function imgXml(relId, cxEmu, cyEmu, alt, idNum) {
    var picId = idNum + 100;
    return '<w:p><w:pPr><w:spacing w:before="80" w:after="120"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>'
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
    var totalW = 9360;
    var w = Math.floor(totalW / cards.length);
    var grid = "<w:tblGrid>" + cards.map(function () { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/><w:tblCellSpacing w:w="70" w:type="dxa"/>'
      + '<w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders></w:tblPr>';
    var cells = cards.map(function (c) {
      var topHex = String(c.accent || BRAND_HEX).replace("#", "");
      var valHex = String(c.valColor || BRAND_HEX).replace("#", "");
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>'
        + '<w:tcBorders><w:top w:val="single" w:sz="24" w:space="0" w:color="' + topHex + '"/>'
        + '<w:left w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        + '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        + '<w:right w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tcBorders>'
        + '<w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>'
        + '<w:tcMar><w:top w:w="110" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="64748B"/><w:sz w:val="14"/></w:rPr><w:t>' + xEsc(String(c.label || "").toUpperCase()) + '</w:t></w:r></w:p>'
        + '<w:p><w:pPr><w:spacing w:before="0" w:after="20"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:color w:val="' + valHex + '"/><w:sz w:val="26"/></w:rPr><w:t>' + xEsc(c.value) + '</w:t></w:r></w:p>'
        + (c.sub ? '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:color w:val="475569"/><w:sz w:val="15"/></w:rPr><w:t>' + xEsc(c.sub) + '</w:t></w:r></w:p>' : '')
        + '</w:tc>';
    }).join("");
    return "<w:tbl>" + tblPr + grid + '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + cells + "</w:tr></w:tbl>";
  }

  function tblXml(headers, rows, colWidths, cellFontSz) {
    var totalW = 9360;
    var widths = colWidths || headers.map(function () { return Math.floor(totalW / headers.length); });
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>'
      + '<w:tblBorders>'
      + '<w:top w:val="single" w:sz="8" w:space="0" w:color="' + BRAND_HEX + '"/>'
      + '<w:left w:val="none"/>'
      + '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="' + BRAND_HEX + '"/>'
      + '<w:right w:val="none"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
      + '<w:insideV w:val="none"/>'
      + '</w:tblBorders>'
      + '<w:tblCellMar><w:top w:w="68" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="68" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    function mkCell(txt, w, opts) {
      opts = opts || {};
      var spanXml = opts.span && opts.span > 1 ? '<w:gridSpan w:val="' + opts.span + '"/>' : "";
      var shdXml = opts.diagHatch
        ? '<w:shd w:val="diagStripe" w:color="CBD5E1" w:fill="F8FAFC"/>'
        : (opts.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + String(opts.fill).replace("#", "") + '"/>' : "");
      var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
      var rPr = '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
        + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
        + '<w:color w:val="' + String(opts.color || "111827").replace("#", "") + '"/><w:sz w:val="' + (opts.sz || cellFontSz || 18) + '"/></w:rPr>';
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + spanXml + shdXml + '</w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="18" w:after="18"/>' + jc + '</w:pPr>'
        + runsWithBreaks(txt, rPr) + '</w:p></w:tc>';
    }

    var trs = [];
    trs.push('<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F1F5F9", color: BRAND_HEX, sz: cellFontSz ? Math.max(14, cellFontSz) : 17 });
    }).join("") + "</w:tr>");

    rows.forEach(function (r) {
      if (r && r._suppressedRow) {
        var spanW = widths.slice(1).reduce(function (a, b) { return a + b; }, 0);
        trs.push('<w:tr><w:trPr><w:cantSplit/></w:trPr>'
          + mkCell(r.name, widths[0], { color: "334155" })
          + mkCell(r.maskText, spanW, { span: headers.length - 1, diagHatch: true, italic: true, color: "475569", align: "center", sz: 15 })
          + "</w:tr>");
      } else {
        trs.push('<w:tr><w:trPr><w:cantSplit/></w:trPr>' + r.map(function (val, i) {
          var isObj = val && typeof val === "object";
          return mkCell(isObj ? val.t : val, widths[i], isObj ? val : {});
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
      + '<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="6" w:space="4" w:color="CBD5E1"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9360"/></w:tabs></w:pPr>'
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
      + '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1180" w:right="1134" w:bottom="1180" w:left="1134" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr>'
      + '</w:body></w:document>';
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:color w:val="111827"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="30"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="' + BRAND_HEX + '"/><w:sz w:val="24"/></w:rPr></w:style>'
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
    return buildZip(entries);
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

  function appendAuditBlock(parts, audit) {
    if (!audit || !audit.studyCode) return;
    parts.push(h2Xml("Anexo de Trazabilidad Criptográfica de Campo (0 PII · somosbivec.com/v/)", true));
    parts.push(tblXml(
      ["Indicador criptográfico", "Registro verificado"],
      [
        ["Código de estudio BIVEC", audit.studyCode],
        ["Sello ECDSA P-256", audit.verifySeal || "Disponible en /v/"],
        ["Protocolos recibidos / válidos", String(audit.totalN || 0) + " recibidos / " + String(audit.validN || 0) + " válidos"],
        ["Ventana temporal UTC", (audit.firstUtc || "-") + " a " + (audit.lastUtc || "-")],
        ["Enlace público de verificación", audit.verifyUrl || ("https://somosbivec.com/v/?c=" + audit.studyCode)]
      ],
      [3400, 5960]
    ));
    parts.push(pXml("Qué SÍ acredita esta constancia: (1) el registro de protocolos anónimos (0 PII) durante la ventana temporal UTC indicada, anclado externamente (OpenTimestamps) contra edición retroactiva; (2) integridad de la matriz agregada mediante firma ECDSA P-256; y (3) aplicación de supresión primaria y secundaria por área (n < 5).", { size: 17, color: "334155", before: 80, after: 40 }));
    parts.push(pXml("Qué NO sustituye (alcance legal honesto): Esta constancia constituye evidencia técnica de integridad del trabajo de campo anónimo; NO es una certificación gubernamental de la STPS (México) ni del Ministerio del Trabajo (Ecuador), y no sustituye la revisión/firma del responsable técnico, el registro anual en el SUT ni la ejecución del Programa de Intervención o Protocolo MDT-2025-102.", { size: 17, italic: true, color: "475569", before: 20, after: 80 }));
  }

  // -------------------------------------------------------------------------
  // 5. Native OpenXML .xlsx Builder (with <cols> widths + REAL Excel Formulas)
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

      var colsXml = "";
      if (sh.colWidths && sh.colWidths.length) {
        colsXml = "<cols>" + sh.colWidths.map(function (w, ci) {
          return '<col min="' + (ci + 1) + '" max="' + (ci + 1) + '" width="' + w + '" customWidth="1"/>';
        }).join("") + "</cols>";
      }

      var rowXmls = (sh.rows || []).map(function (row, rIdx) {
        var rNum = rIdx + 1;
        var cells = row.map(function (val, cIdx) {
          var ref = colLetter(cIdx) + rNum;
          var styleAttr = rIdx === 0 ? ' s="1"' : ' s="2"';
          if (val && typeof val === "object" && val.f) {
            return '<c r="' + ref + '"' + styleAttr + '><f>' + xEsc(val.f) + '</f>' + (val.v != null ? '<v>' + val.v + '</v>' : '') + '</c>';
          }
          if (typeof val === "number" && isFinite(val)) {
            return '<c r="' + ref + '"' + styleAttr + '><v>' + val + '</v></c>';
          }
          return '<c r="' + ref + '" t="inlineStr"' + styleAttr + '><is><t>' + xEsc(val == null ? "" : val) + '</t></is></c>';
        }).join("");
        return '<row r="' + rNum + '">' + cells + '</row>';
      }).join("");

      var sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + colsXml + '<sheetData>' + rowXmls + '</sheetData></worksheet>';
      entries.push({ name: "xl/worksheets/sheet" + sId + ".xml", content: sheetXml });
    });

    wbRels.push('<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF142B47"/><name val="Calibri"/></font></fonts>'
      + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill></fills>'
      + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
      + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
      + '<cellXfs count="3">'
      + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
      + '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
      + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'
      + '</cellXfs></styleSheet>';

    var wbXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<sheets>' + wbSheets.join("") + '</sheets></workbook>';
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
    return buildZip(entries);
  }

  // -------------------------------------------------------------------------
  // 6. MEXICO NOM-035-STPS-2018 — Master Numeral 7.7 (.docx), Guía I Individual & Group, Política, Excel & ZIP
  // -------------------------------------------------------------------------
  function buildNom035Numeral77Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var guide = (res && res.guide) || opts.guide || "g3";
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];

    var popN = Number(org.totalWorkers) || (isGroup ? res.n : 1);
    var evalN = isGroup ? res.n : 1;
    var reqSample = (root.BivecNOM035 && root.BivecNOM035.calcSampleSize) ? root.BivecNOM035.calcSampleSize(popN) : { n: popN };
    var pecN = (root.BivecNOM035 && root.BivecNOM035.calcPecInterviews) ? root.BivecNOM035.calcPecInterviews(popN) : 1;
    var cFinalVal = isGroup ? res.cFinalMean : res.cFinal;
    var highDomCount = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto"; }).length;

    appendOrgLogo(parts, media, org.logo);
    parts.push(coverPageXml({
      kicker: "MÉXICO · NORMA OFICIAL MEXICANA NOM-035-STPS-2018 (NUMERAL 7.7)",
      docCode: "NOM035-" + guide.toUpperCase() + "-7.7",
      classification: "Confidencial · Auditoría STPS",
      validity: "2 años (Numeral 7.9)",
      title: "Informe de Identificación y Análisis de Factores de Riesgo Psicosocial",
      subtitle: "Instrumento oficial: " + (res.title || ("Guía de Referencia " + guide.toUpperCase())) + " · Diagnóstico por Categorías, Dominios, Dimensiones, Mapa de Calor por Área y Programa de Intervención (Capítulo 8)",
      rows: [
        ["Razón social / Centro de trabajo", cleanVal(org.name, "Por consignar antes de firma")],
        ["RFC / Domicilio", cleanVal(org.rfc, "Opcional") + " · " + cleanVal(org.address, "Por consignar")],
        ["Giro / Actividad principal", cleanVal(org.activity, "Por consignar")],
        ["Plantilla / Evaluados / Mín. Ecuación 1", popN + " trab. / " + evalN + " evaluados (" + fmtNum((evalN / Math.max(1, popN)) * 100, 1) + " %) / Mín. DOF: " + reqSample.n],
        ["Nivel de riesgo global (C_final)", Object.assign({ t: fmtNum(cFinalVal, isGroup ? 2 : 0) + " pts · " + (res.levelLabel || "").toUpperCase() }, levelCellStyle(res.levelLabel))],
        ["Responsable técnico y Cédula Prof.", cleanVal(org.evaluator, "Por consignar") + " · " + cleanVal(org.cedula, "Por consignar")],
        ["Fecha de emisión y vigencia legal", dateStr + " · Vigencia obligatoria: 2 años (Numeral 7.9)"]
      ],
      scopeNotice: opts.isDemo
        ? "EJEMPLO ILUSTRATIVO CON EMPRESA SIMULADA DE " + evalN + " TRABAJADORES · NO PRESENTAR COMO INFORME REAL ANTE STPS"
        : (!isGroup ? "REPORTE INDIVIDUAL CONFIDENCIAL (AUTOEVALUACIÓN / SEGUIMIENTO CLÍNICO 3ER NIVEL) · NO SUSTITUYE EL INFORME COLECTIVO NUMERAL 7.7" : ""),
      scopeColor: opts.isDemo ? "991B1B" : "854D0E",
      scopeShade: opts.isDemo ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(tocPageXml([
      ["Resumen Ejecutivo e Indicadores Clave", "Síntesis gerencial, cobertura frente a Ecuación 1 y marco jurídico vigente (LFT + Nueva LFPDPPP 2025)."],
      ["a) Datos del centro de trabajo", "Identificación legal, plantilla N, muestra mínima DOF y entrevistas PEC Cap. 10 Tabla 1."],
      ["b) y c) Objetivo y Actividades principales", "Alcance normativo del diagnóstico y descripción operativa del centro de trabajo."],
      ["d) Metodología, Baremos DOF y Perfil Sociodemográfico", "Ecuación 1, inversión de ítems, fiabilidad interna (alfa de Cronbach), baremos oficiales y Guía V."],
      ["e) Resultados: Categorías, Dominios, Dimensiones y Mapa de Calor", "Distribución 5 niveles, barras 100 % apiladas, 20/25 dimensiones, Heatmap Área x Dominio y Top reactivos."],
      ["f) Conclusiones Analíticas por Dominio y Área", "Diagnóstico cuantitativo vinculado a puntajes reales, porcentajes críticos y áreas prioritarias."],
      ["g) Programa de Intervención (8.4/8.5) y Cronograma Gantt 12 Meses", "Matriz por 3 niveles, cronograma mensual Mes 1-12, KPIs, recursos y fecha de re-evaluación."],
      ["h) Datos del Responsable y Anexos Auditables", "Firmas, Anexo 1 (frecuencias completas de todos los reactivos), Anexo 2 (Acta Numeral 7.8) y Constancia /v/."]
    ]));

    parts.push(h2Xml("Resumen Ejecutivo e Indicadores Clave del Diagnóstico", true));
    parts.push(kpiCardsXml([
      { label: "Evaluados / Cobertura", value: evalN + " / " + popN, sub: fmtNum((evalN / Math.max(1, popN)) * 100, 1) + "% · Mín. Ec.1: " + reqSample.n, accent: BRAND_HEX },
      { label: "Calificación C_final", value: fmtNum(cFinalVal, isGroup ? 1 : 0), sub: "Máximo " + (guide === "g2" ? "184" : "288") + " pts DOF", accent: TEAL_HEX },
      { label: "Nivel de Riesgo DOF", value: (res.levelLabel || "-").toUpperCase(), sub: "Vigencia legal: 2 años", accent: res.color || BRAND_HEX, valColor: res.color || BRAND_HEX },
      { label: "Dominios en Alto/M.Alto", value: String(highDomCount) + " / " + (res.domains ? res.domains.length : 0), sub: "Entrevistas PEC: " + pecN + " trab.", accent: highDomCount > 0 ? "DC2626" : TEAL_HEX, valColor: highDomCount > 0 ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml("Marco legal y contexto normativo: El presente informe técnico documenta los resultados oficiales de la identificación y análisis de factores de riesgo psicosocial" + (guide === "g3" ? " y evaluación del entorno organizacional" : "") + " en " + cleanVal(org.name, "el centro de trabajo evaluado") + ", en cumplimiento de la Ley Federal del Trabajo (Arts. 132 y 994 fracc. V), el Reglamento Federal de Seguridad y Salud en el Trabajo (RFSST), la Norma Oficial Mexicana NOM-035-STPS-2018 (DOF, 23 de octubre de 2018) y la Nueva Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF, 20 de marzo de 2025, bajo tutela de la Secretaría Anticorrupción y Buen Gobierno).", { before: 80, after: 80 }));

    parts.push(h2Xml("a) Datos del centro de trabajo"));
    parts.push(tblXml(
      ["Campo obligatorio (Numeral 7.7)", "Información registrada"],
      [
        ["Nombre, denominación o razón social", cleanVal(org.name, "Por consignar antes de firma")],
        ["RFC (opcional en archivo interno)", cleanVal(org.rfc, "Opcional")],
        ["Domicilio del centro de trabajo", cleanVal(org.address, "Por consignar antes de firma")],
        ["Actividad económica principal", cleanVal(org.activity, "Por consignar antes de firma")],
        ["Plantilla total (N) / Muestra Ecuación 1 / Evaluados (n)", popN + " trab. / Mínimo exigido: " + reqSample.n + " / Evaluados: " + evalN + " (" + fmtNum((evalN / Math.max(1, popN)) * 100, 1) + " %)"],
        ["Entrevistas estimadas en inspección STPS (PEC Cap. 10 Tabla 1)", pecN + " trabajador(es) entrevistables aleatoriamente"]
      ],
      [3800, 5560]
    ));

    parts.push(h2Xml("b) Objetivo"));
    parts.push(pXml("Objetivo general: Identificar y analizar los factores de riesgo psicosocial" + (guide === "g3" ? " y evaluar el entorno organizacional" : "") + " en el centro de trabajo conforme a la NOM-035-STPS-2018 (DOF, 23 de octubre de 2018), determinando niveles de riesgo por calificación final, categoría, dominio, dimensión y área para fundamentar el Programa de Intervención (Capítulo 8)."));
    parts.push(pXml("Objetivos específicos: (1) Garantizar el anonimato absoluto y el respeto a la Nueva LFPDPPP 2025 mediante captura 0-PII y supresión estadística por área (n < 5); (2) Clasificar los niveles de riesgo siguiendo exactamente los intervalos [a, b) y reglas de inversión del DOF; y (3) Formular un cronograma de intervención verificable con responsables, indicadores y evidencias auditables para inspección PEC Capítulo 10.", { before: 20, after: 60 }));

    parts.push(h2Xml("c) Principales actividades realizadas en el centro de trabajo"));
    parts.push(pXml(cleanVal(org.activitiesDesc, "Actividades operativas, administrativas, técnicas, comerciales y de soporte conforme al giro económico declarado por el centro de trabajo.")));

    parts.push(h2Xml("d) Método utilizado, Fiabilidad y Perfil Sociodemográfico (Numerales 7.2, 7.4 y 7.5)", true));
    var sampleTxt = guide === "g3"
      ? "Se aplicó la Guía de Referencia III (72 reactivos, 5 categorías, 10 dominios y 25 dimensiones) con verificación muestral mediante Ecuación 1 (numeral 7.2: n = (0.9604 * N) / ((N - 1) * 0.0025 + 0.9604) -> N = " + popN + ", muestra mínima = " + reqSample.n + ", 95 % confianza y 5 % margen de error)."
      : "Se aplicó de forma censal la Guía de Referencia II (46 reactivos, 4 categorías, 8 dominios y 20 dimensiones) conforme al numeral 7.1 inciso a).";
    parts.push(pXml(sampleTxt + " El motor determinista aplica la inversión exacta del DOF, asigna 0 puntos a los filtros condicionales de clientes y jefatura cuando la respuesta es 'No', audita patrones de respuesta uniforme (LongString / IRV) y protege la identidad laboral mediante supresión primaria y secundaria anti-sustracción (n < 5)."));

    if (isGroup && (res.flaggedCount != null || res.reliability)) {
      var relTxt = res.reliability ? ("Fiabilidad interna de la muestra (alfa de Cronbach sobre " + res.reliability.coreItems + " ítems nucleares): alpha = " + fmtNum(res.reliability.cronbachAlpha, 3) + (res.reliability.cronbachAlpha >= 0.8 ? " (consistencia interna alta)." : (res.reliability.cronbachAlpha >= 0.7 ? " (consistencia interna aceptable)." : " (revisar heterogeneidad de subgrupos)."))) : "Fiabilidad muestral disponible con n >= 10.";
      parts.push(pXml("Control de calidad y fiabilidad psicométrica: " + (res.n - (res.flaggedCount || 0)) + " protocolos sin alertas de uniformidad; " + (res.flaggedCount || 0) + " marcado(s) para revisión técnica. " + relTxt, { size: 17, color: "334155", shade: "F8FAFC", before: 40, after: 80 }));
    }

    // Official DOF Reference Cutoffs Table
    var specRef = root.BivecNOM035 && (guide === "g2" ? root.BivecNOM035.G2_SPEC : root.BivecNOM035.G3_SPEC);
    if (specRef) {
      parts.push(pXml("Baremos oficiales de referencia DOF aplicados (intervalos semiabiertos [a, b))", { bold: true, size: 18, keepNext: true, before: 60, after: 30 }));
      var fc = specRef.finalCuts;
      parts.push(tblXml(
        ["Escala / Dominio DOF", "Nulo", "Bajo", "Medio", "Alto", "Muy alto"],
        [["Calificación Final (C_final)", "< " + fc[0], fc[0] + " a " + (fc[1] - 1), fc[1] + " a " + (fc[2] - 1), fc[2] + " a " + (fc[3] - 1), ">= " + fc[3]]].concat(
          specRef.domains.map(function (dm) {
            return [dm.name, "< " + dm.cuts[0], dm.cuts[0] + " a " + (dm.cuts[1] - 1), dm.cuts[1] + " a " + (dm.cuts[2] - 1), dm.cuts[2] + " a " + (dm.cuts[3] - 1), ">= " + dm.cuts[3]];
          })
        ),
        [3760, 1020, 1140, 1140, 1140, 1160],
        15
      ));
    }

    if (isGroup && res.sociodemSummary) {
      appendSociodemBlock(parts, res.sociodemSummary, "Promedio C_final");
    }

    parts.push(h2Xml("e) Resultados obtenidos (Categorías, Dominios, Dimensiones y Áreas)", true));
    parts.push(pXml("Calificación final del cuestionario (C_final): " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " puntos · Nivel de riesgo: " + (res.levelLabel || "").toUpperCase(), { bold: true, size: 22, color: BRAND_HEX, shade: "F8FAFC", before: 40, after: 80 }));

    if (isGroup && res.distribution) {
      var distPng = renderStackedBarPng("Distribución del Personal por Nivel de Riesgo Global (NOM-035 · 5 niveles DOF)", [
        { label: "Nulo", count: res.distribution.nulo || 0, pct: ((res.distribution.nulo || 0) / res.n) * 100, color: "#0284C7" },
        { label: "Bajo", count: res.distribution.bajo || 0, pct: ((res.distribution.bajo || 0) / res.n) * 100, color: "#15803D" },
        { label: "Medio", count: res.distribution.medio || 0, pct: ((res.distribution.medio || 0) / res.n) * 100, color: "#CA8A04" },
        { label: "Alto", count: res.distribution.alto || 0, pct: ((res.distribution.alto || 0) / res.n) * 100, color: "#EA580C" },
        { label: "Muy alto", count: res.distribution.muy_alto || 0, pct: ((res.distribution.muy_alto || 0) / res.n) * 100, color: "#DC2626" }
      ]);
      if (distPng) {
        media.push({ relId: "rId11", relTarget: "media/chart_nom035_dist.png", bytes: distPng.bytes });
        parts.push(imgXml("rId11", 5600000, Math.round(5600000 * (distPng.h / distPng.w)), "Distribución 5 niveles NOM-035", 2));
      }
    }

    if (res.domains && res.domains.length) {
      var sortedD = res.domains.slice().sort(function (a, b) {
        return isGroup ? (b.highRiskPct - a.highRiskPct || b.mean - a.mean) : ((b.score / Math.max(1, b.max)) - (a.score / Math.max(1, a.max)));
      });
      var chartPng = renderHorizBarsPng("NOM-035-STPS-2018 · Dominios Priorizados (mayor a menor riesgo)", sortedD.map(function (d) {
        var maxV = d.max || 40;
        return {
          label: d.name,
          value: isGroup ? d.mean : d.score,
          max: maxV,
          color: d.color || "#142B47",
          badge: fmtNum(isGroup ? d.mean : d.score, isGroup ? 1 : 0) + " · " + d.levelLabel + (isGroup ? (" (" + Math.round(d.highRiskPct) + "% A/MA)") : "")
        };
      }));
      if (chartPng) {
        media.push({ relId: "rId10", relTarget: "media/chart_nom035.png", bytes: chartPng.bytes });
        parts.push(imgXml("rId10", 5600000, Math.round(5600000 * (chartPng.h / chartPng.w)), "Gráfico de dominios NOM-035", 1));
      }

      if (isGroup && sortedD[0] && sortedD[0].dist) {
        var stkPng = render100PctStackedPng(
          "Distribución Porcentual al 100 % por Dominio (Nulo / Bajo / Medio / Alto / Muy alto)",
          sortedD.map(function (d) {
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
          [{ label: "Nulo", color: "#0284C7" }, { label: "Bajo", color: "#15803D" }, { label: "Medio", color: "#CA8A04" }, { label: "Alto", color: "#EA580C" }, { label: "Muy alto", color: "#DC2626" }]
        );
        if (stkPng) {
          media.push({ relId: "rId12", relTarget: "media/chart_nom035_stacked.png", bytes: stkPng.bytes });
          parts.push(imgXml("rId12", 5600000, Math.round(5600000 * (stkPng.h / stkPng.w)), "Distribución 100% por dominio NOM-035", 3));
        }
      }
    }

    if (res.categories && res.categories.length) {
      parts.push(pXml("e.1) Resultados por Categoría", { bold: true, size: 19, keepNext: true, before: 80, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["Categoría NOM-035", "Promedio", "Nivel de riesgo", "% Alto / Muy alto"] : ["Categoría NOM-035", "Puntaje", "Nivel de riesgo"],
        res.categories.map(function (c) {
          var stC = Object.assign({ t: c.levelLabel, align: "center" }, levelCellStyle(c.levelLabel));
          return isGroup
            ? [c.name, { t: fmtNum(c.mean, 2), align: "right" }, stC, { t: fmtNum(c.highRiskPct, 1) + " %", align: "right" }]
            : [c.name, { t: String(c.score), align: "right" }, stC];
        }),
        isGroup ? [4100, 1400, 2160, 1700] : [5000, 1760, 2600]
      ));
    }

    if (res.domains && res.domains.length) {
      parts.push(pXml("e.2) Resultados por Dominio", { bold: true, size: 19, keepNext: true, before: 120, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["Dominio NOM-035", "Promedio", "Nivel de riesgo", "% Alto / Muy alto"] : ["Dominio NOM-035", "Puntaje", "Nivel de riesgo"],
        res.domains.map(function (d) {
          var stD = Object.assign({ t: d.levelLabel, align: "center" }, levelCellStyle(d.levelLabel));
          return isGroup
            ? [d.name, { t: fmtNum(d.mean, 2), align: "right" }, stD, { t: fmtNum(d.highRiskPct, 1) + " %", align: "right" }]
            : [d.name, { t: String(d.score), align: "right" }, stD];
        }),
        isGroup ? [4100, 1400, 2160, 1700] : [5000, 1760, 2600]
      ));
    }

    // e.3) Official 20/25 Dimensions Breakdown
    if (res.dimensions && res.dimensions.length) {
      parts.push(pXml("e.3) Desglose Analítico por las " + res.dimensions.length + " Dimensiones Oficiales DOF", { bold: true, size: 19, keepNext: true, before: 120, after: 40 }));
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
        [3600, 2860, 1500, 1400],
        15
      ));
    }

    // e.4) Area Breakdown + Heatmap Area x Domain
    if (isGroup && res.areas && res.areas.length) {
      parts.push(pXml("e.4) Desglose por Área y Mapa de Calor Área x Dominio (confidencialidad n >= 5 + anti-sustracción)", { bold: true, size: 19, keepNext: true, pageBreak: true, before: 40, after: 50 }));
      parts.push(tblXml(
        ["Área / Departamento", "n", "Promedio C_final", "Nivel", "% Alto / Muy alto"],
        res.areas.map(function (a) {
          if (a.suppressed) return { _suppressedRow: true, name: a.area, maskText: a.note || "Protegido por confidencialidad (n < 5)" };
          return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.mean, 2), align: "right" }, Object.assign({ t: a.levelLabel, align: "center" }, levelCellStyle(a.levelLabel)), { t: fmtNum(a.highRiskPct, 1) + " %", align: "right" }];
        }),
        [3000, 900, 1760, 1900, 1800]
      ));

      if (res.areaDomainMatrix && res.areaDomainMatrix.length) {
        var shortDomHdrs = res.domains.map(function (d) { return d.name.split(" ").slice(0, 2).join(" "); });
        var hmPng = renderHeatmapPng(
          "Mapa de Calor NOM-035 · Promedio por Área x Dominio (áreas n >= 5)",
          shortDomHdrs,
          res.areaDomainMatrix.map(function (row) {
            return {
              area: row.area,
              n: row.n,
              cells: row.domains.map(function (dc) {
                var st = levelCellStyle(dc.levelLabel);
                return { text: fmtNum(dc.mean, 1), bgHex: st.fill || "F8FAFC", fgHex: st.color || "111827" };
              })
            };
          })
        );
        if (hmPng) {
          media.push({ relId: "rId13", relTarget: "media/chart_nom035_heatmap.png", bytes: hmPng.bytes });
          parts.push(imgXml("rId13", 5800000, Math.round(5800000 * (hmPng.h / hmPng.w)), "Mapa de calor Área x Dominio NOM-035", 4));
        }
        // Semantic Word table heatmap (works even in Node / offline / editable!)
        var hmCols = ["Área (n)"].concat(shortDomHdrs);
        var hmColW = [1860].concat(shortDomHdrs.map(function () { return Math.floor(7500 / shortDomHdrs.length); }));
        parts.push(tblXml(
          hmCols,
          res.areaDomainMatrix.map(function (row) {
            return [row.area + " (" + row.n + ")"].concat(row.domains.map(function (dc) {
              return Object.assign({ t: fmtNum(dc.mean, 1), align: "center", sz: 14 }, levelCellStyle(dc.levelLabel));
            }));
          }),
          hmColW,
          14
        ));
      }
    }

    if (res.topItems && res.topItems.length) {
      parts.push(pXml("e.5) Focos operativos: Top 8 reactivos de mayor tensión (agregado 0-PII)", { bold: true, size: 19, keepNext: true, before: 120, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial DOF", "Dominio", "Media", "% Alto"] : ["#", "Reactivo oficial DOF", "Dominio", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.domain, { t: fmtNum(it.meanPts, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right", bold: true }]
            : [String(it.n), it.text, it.domain, { t: String(it.points) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [600, 4460, 1900, 1200, 1200] : [600, 5060, 2400, 1300],
        16
      ));
    }

    // f) Dynamic Analytical Conclusions (tied to real scores, areas & top dimensions!)
    parts.push(h2Xml("f) Conclusiones Analíticas y Diagnóstico Técnico por Dominio", true));
    var critDoms = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
    var topAreaRisk = (isGroup && res.areaDomainMatrix && res.areaDomainMatrix.length)
      ? res.areaDomainMatrix.slice().sort(function (a, b) { return b.mean - a.mean; })[0]
      : null;
    if (critDoms.length) {
      parts.push(pXml("Síntesis diagnóstica: Con una calificación global C_final de " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " puntos (nivel " + (res.levelLabel || "").toUpperCase() + "), se identifican " + critDoms.length + " dominio(s) en nivel Medio, Alto o Muy alto que activan medidas obligatorias del Capítulo 8." + (topAreaRisk ? (" El área con mayor tensión agregada es " + topAreaRisk.area + " (n = " + topAreaRisk.n + ", media C_final = " + fmtNum(topAreaRisk.mean, 1) + ", nivel " + topAreaRisk.levelLabel + ").") : "") + " Nota normativa: la STPS no multa por obtener riesgo alto; la obligación exigible en inspección PEC Cap. 10 es documentar y ejecutar el Programa de Intervención (Numerales 8.4 y 8.5).", { before: 40, after: 80 }));
      critDoms.forEach(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name];
        var metricStr = isGroup ? ("media = " + fmtNum(d.mean, 2) + " pts; " + fmtNum(d.highRiskPct, 1) + " % del personal en Alto/Muy alto") : ("puntaje = " + d.score + "/" + d.max);
        parts.push(pXml("• " + d.name + " [" + d.levelLabel + " · " + metricStr + "]: " + (pb ? pb.interp : "Requiere seguimiento organizacional y revisión de procesos."), { size: 18, color: "1E293B", before: 20, after: 45 }));
      });
    } else {
      parts.push(pXml("Todos los dominios evaluados se ubicaron en nivel Nulo o Bajo (C_final = " + fmtNum(cFinalVal, isGroup ? 2 : 0) + "). Se recomienda sostener la difusión periódica de la Política de Prevención (Guía IV), la operación confidencial del Buzón de Quejas y conservar este expediente a disposición de los trabajadores por 2 años (Numerales 7.8 y 7.9)."));
    }

    // g) Intervention Program (8.4 a-f, 8.5) + Monthly Gantt Schedule (Mes 1 to Mes 12)
    parts.push(h2Xml("g) Programa de Intervención (Numerales 8.4 y 8.5) y Cronograma Gantt 12 Meses", true));
    parts.push(pXml("Criterio oficial DOF (Tablas 4 y 7) para nivel " + (res.levelLabel || "") + ": " + (res.action || ""), { bold: true, size: 18, shade: "F8FAFC", before: 30, after: 80 }));
    var actionDoms = critDoms.length ? critDoms : (res.domains || []).slice(0, 3);
    parts.push(tblXml(
      ["Dominio / Área sujeta (8.4 a)", "Nivel 8.5", "Acciones concretas (8.4 b)", "Indicador KPI y Evidencia PEC (8.4 d)", "Resp. / Recursos"],
      actionDoms.map(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name] || {};
        var isMA = d.level === "muy_alto", isA = d.level === "alto";
        var lvl85 = isMA ? "3er Nivel + 2do + 1ro" : (isA ? "2do Nivel + 1ro" : "1er Nivel");
        var actTxt = isMA
          ? ("1ro: " + (pb.n1 || "") + "\n2do: " + (pb.n2 || "") + "\n3ro: " + (pb.n3 || ""))
          : (isA ? ("1ro: " + (pb.n1 || "") + "\n2do: " + (pb.n2 || "")) : (pb.n1 || "Mantener prácticas preventivas y difusión."));
        return [
          d.name + " (" + d.levelLabel + ")" + (topAreaRisk ? ("\nFoco: " + topAreaRisk.area) : ""),
          lvl85,
          actTxt,
          "KPI: " + (pb.kpi || "Avance >= 90 %") + "\nEvid.: " + (pb.evid || "Listas, minutas y re-evaluación."),
          cleanVal(org.evaluator, "RH / SST") + "\nPresup.: Interno"
        ];
      }),
      [1660, 1100, 3300, 2100, 1200],
      15
    ));

    parts.push(pXml("Cronograma Mensual de Ejecución y Evaluación Posterior (Numeral 8.4 incisos c y e · Mes 1 a Mes 12)", { bold: true, size: 18, keepNext: true, before: 120, after: 40 }));
    var ganttHdr = ["Actividad / Fase", "M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"];
    var ganttW = [3960,450,450,450,450,450,450,450,450,450,450,450,450];
    function mkGanttRow(name, activeMonths, fillHex) {
      var cells = [name];
      for (var m = 1; m <= 12; m++) {
        cells.push(activeMonths.indexOf(m) >= 0 ? { t: "X", fill: fillHex || "CCFBF1", color: "0F766E", bold: true, align: "center", sz: 14 } : { t: "", align: "center", sz: 14 });
      }
      return cells;
    }
    var ganttRows = [
      mkGanttRow("1. Difusión de Resultados (Num. 7.8) y Política Guía IV", [1, 2, 7], "E0F2FE"),
      mkGanttRow("2. Operación y auditoría confidencial del Buzón de Quejas", [1,2,3,4,5,6,7,8,9,10,11,12], "DCFCE7")
    ].concat(actionDoms.slice(0, 5).map(function (d, idx) {
      var isUrg = d.level === "muy_alto" || d.level === "alto";
      var months = isUrg ? [1,2,3,4,5,6] : [3,4,5,6,7,8,9];
      return mkGanttRow((idx + 3) + ". Intervención: " + d.name, months, isUrg ? "FFEDD5" : "FEF9C3");
    })).concat([
      mkGanttRow("Pulso de seguimiento / control de avances (8.4 d)", [6, 9], "E0F2FE"),
      mkGanttRow("Evaluación posterior de eficacia (Numeral 8.4 e)", [11, 12], "DBEAFE")
    ]);
    parts.push(tblXml(ganttHdr, ganttRows, ganttW, 14));

    parts.push(h2Xml("h) Datos del responsable de la evaluación"));
    parts.push(tblXml(
      ["Nombre completo del responsable", "Cédula profesional / Cargo", "Firma"],
      [[cleanVal(org.evaluator, "Por consignar"), cleanVal(org.cedula, "Por consignar"), "\n________________________"]],
      [3400, 3200, 2760]
    ));
    parts.push(pXml("Aviso de rigor normativo: La STPS no certifica empresas ni avala software externo en la NOM-035. El cumplimiento se acredita mediante evidencias documentales, registros y entrevistas (PEC Cap. 10; multas por omisión: 250 a 5.000 UMAs 2026 = $29.327,50 a $586.550,00 MXN). Conservar este informe a disposición de los trabajadores por 2 años (Numerales 7.8 y 7.9).", { size: 16, italic: true, color: "475569", before: 100, after: 40 }));

    // Annex 1: Complete Item-by-Item Frequency Table (72 or 46 items!)
    if (isGroup && res.itemStats && res.itemStats.length) {
      parts.push(h2Xml("Anexo 1. Tabla Completa de Frecuencias y Medias por Reactivo (" + res.itemStats.length + " ítems DOF)", true));
      parts.push(pXml("Distribución porcentual agregada (0 PII) de puntos de riesgo DOF (0 = sin riesgo a 4 = máximo riesgo), media, desviación estándar (DE) y porcentaje en tensión alta (3-4 puntos) para los " + res.itemStats.length + " reactivos oficiales.", { size: 16, color: "475569", before: 0, after: 60 }));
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
        [520, 4440, 1900, 820, 740, 940],
        14
      ));
    }

    // Annex 2: Detachable Diffusion Minute (Numeral 7.8)
    parts.push(h2Xml("Anexo 2. Acta de Difusión de Resultados a los Trabajadores (Numeral 7.8 · Evidencia PEC)", true));
    parts.push(pXml("En " + cleanVal(org.address, "el centro de trabajo") + ", siendo la fecha ____________________, el centro de trabajo " + cleanVal(org.name, "[RAZÓN SOCIAL]") + " hace constar que puso a disposición de las personas trabajadoras los resultados globales y por área (n >= 5) de la evaluación NOM-035-STPS-2018 así como las acciones del Programa de Intervención (Numeral 7.8), sin exponer datos individuales."));
    parts.push(tblXml(
      ["#", "Nombre completo del trabajador", "Área / Puesto", "Fecha", "Firma de conocimiento"],
      Array.from({ length: 12 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [560, 3400, 2200, 1200, 2000],
      16
    ));

    appendAuditBlock(parts, opts.audit);
    return packageDocx(parts, "Informe Maestro NOM-035 Numeral 7.7 - BIVEC Open Lab", media);
  }

  // NOM-035 Guía I (ATS) Consolidated Anonymous Group Report (for companies of 200+ workers!)
  function buildNom035Guia1GroupDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    var popN = Number(org.totalWorkers) || res.n || 1;
    var covPct = Math.min(100, ((res.n || 0) / Math.max(1, popN)) * 100);

    appendOrgLogo(parts, media, org.logo);
    parts.push(coverPageXml({
      kicker: "MÉXICO · NOM-035-STPS-2018 · RESUMEN EJECUTIVO ANÓNIMO GUÍA I (ATS)",
      docCode: "NOM035-G1-COLECTIVO",
      classification: "Estadístico Anónimo · 0 PII",
      validity: "Vigente para expediente STPS",
      title: "Informe Consolidado Anónimo · Guía de Referencia I (ATS)",
      subtitle: "Cobertura y estadísticas agregadas de exposición a Acontecimientos Traumáticos Severos (Numeral 5.5) sin revelar identidad nominal (Nueva LFPDPPP 2025)",
      rows: [
        ["Razón social / Centro de trabajo", cleanVal(org.name, "Por consignar")],
        ["Plantilla total / Evaluados / Cobertura", popN + " trab. / " + (res.n || 0) + " evaluados (" + fmtNum(covPct, 1) + " %)"],
        ["Expuestos en Sección I", (res.exposedCount || 0) + " personas (" + fmtNum(res.exposedPct || 0, 1) + " %)"],
        ["Casos que requieren canalización clínica (Num. 5.5)", Object.assign({ t: (res.referralCount || 0) + " personas (" + fmtNum(res.referralPct || 0, 1) + " %)" }, (res.referralCount > 0) ? { fill: "FEE2E2", color: "991B1B", bold: true } : { fill: "DCFCE7", color: "166534", bold: true })],
        ["Fecha de emisión", dateStr]
      ],
      scopeNotice: "ESTE INFORME ES ESTRICTAMENTE ESTADÍSTICO (0 NOMBRES) PARA CARPETA RH/STPS · LOS DICTÁMENES INDIVIDUALES DE CASOS POSITIVOS SE RESGUARDAN EN BÓVEDA CLÍNICA (NOM-004-SSA3-2012)"
    }));

    parts.push(h2Xml("1. Indicadores Colectivos de Tamizaje Guía I (ATS)", true));
    parts.push(kpiCardsXml([
      { label: "Cobertura Guía I", value: fmtNum(covPct, 1) + " %", sub: (res.n || 0) + " de " + popN + " trab.", accent: BRAND_HEX },
      { label: "Expuestos Secc. I", value: String(res.exposedCount || 0), sub: fmtNum(res.exposedPct || 0, 1) + " % del total", accent: "CA8A04" },
      { label: "Canalización Num. 5.5", value: String(res.referralCount || 0), sub: fmtNum(res.referralPct || 0, 1) + " % positivos", accent: (res.referralCount > 0) ? "DC2626" : TEAL_HEX, valColor: (res.referralCount > 0) ? "DC2626" : TEAL_HEX },
      { label: "Sin canalización", value: String((res.n || 0) - (res.referralCount || 0)), sub: "Seguimiento preventivo", accent: TEAL_HEX }
    ]));
    var stT = res.sectionTriggers || { II: 0, III: 0, IV: 0 };
    parts.push(tblXml(
      ["Sección oficial DOF", "Umbral clínico", "Trabajadores sobre umbral", "% de evaluados"],
      [
        ["Sección I · Evento traumático severo", ">= 1 de 6", String(res.exposedCount || 0), fmtNum(res.exposedPct || 0, 1) + " %"],
        ["Sección II · Recuerdos persistentes", ">= 1 de 2", String(stT.II || 0), fmtNum(((stT.II || 0) / Math.max(1, res.n)) * 100, 1) + " %"],
        ["Sección III · Evitación", ">= 3 de 7", String(stT.III || 0), fmtNum(((stT.III || 0) / Math.max(1, res.n)) * 100, 1) + " %"],
        ["Sección IV · Afectación último mes", ">= 2 de 5 (exacto DOF)", String(stT.IV || 0), fmtNum(((stT.IV || 0) / Math.max(1, res.n)) * 100, 1) + " %"]
      ],
      [3400, 2200, 2100, 1660]
    ));

    if (res.areas && res.areas.length) {
      parts.push(h2Xml("2. Distribución Anónima por Área (confidencialidad n >= 5)"));
      parts.push(tblXml(
        ["Área", "n", "Expuestos Secc. I", "Requieren canalización", "% Canalización"],
        res.areas.map(function (a) {
          if (a.suppressed) return { _suppressedRow: true, name: a.area, maskText: a.note || "Protegido (n < 5)" };
          return [a.area, { t: String(a.n), align: "right" }, { t: String(a.exposedCount), align: "right" }, { t: String(a.referralCount), align: "right", bold: a.referralCount > 0 }, { t: fmtNum(a.referralPct, 1) + " %", align: "right" }];
        }),
        [3200, 900, 1760, 1900, 1600]
      ));
    }

    parts.push(h2Xml("3. Resguardo Legal y Protección de Datos Sensibles (Nueva LFPDPPP 2025)"));
    parts.push(pXml("Conforme a los Numerales 5.5, 5.6 y 5.8 inciso c) de la NOM-035-STPS-2018 y la Nueva LFPDPPP (DOF 20 marzo 2025), la empresa debe conservar exclusivamente el registro de canalización de los trabajadores que sí requirieron atención clínica, bajo custodia cerrada del servicio médico o psicólogo responsable (NOM-004-SSA3-2012). Los casos negativos no deben archivarse en expedientes nominales de RH."));
    appendAuditBlock(parts, opts.audit);
    return packageDocx(parts, "Informe Consolidado Anonimo Guia I ATS NOM-035 - BIVEC", media);
  }

  // NOM-035 Guía I (ATS) Confidencial + Auditoría 20 Ítems + Carta de Canalización Clínica (with real <w:br/>!)
  function buildNom035Guia1Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    appendOrgLogo(parts, media, org.logo);
    parts.push(pXml("CONFIDENCIAL · DATOS SENSIBLES DE SALUD (NUEVA LFPDPPP 2025 / NOM-004-SSA3-2012) · ACCESO CLÍNICO RESTRINGIDO", { bold: true, size: 15, color: "991B1B", shade: "FEE2E2", align: "center", before: 0, after: 80 }));
    parts.push(pXml("Dictamen Clínico de Tamizaje · Guía de Referencia I (ATS)", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 20, after: 40 }));
    parts.push(pXml("NOM-035-STPS-2018 (Numerales 5.5, 5.6 y 8.5) | Centro de trabajo: " + cleanVal(org.name, "Por consignar") + " | Folio: " + cleanVal(org.folio, "IND-ATS") + " | Fecha: " + dateStr, { size: 17, color: "475569", before: 0, after: 100 }));

    parts.push(kpiCardsXml([
      { label: "Folio / Fecha", value: cleanVal(org.folio, "IND-ATS"), sub: dateStr, accent: BRAND_HEX },
      { label: "Exposición Secc. I", value: res.sections.I + " / 6", sub: res.sections.I >= 1 ? "Confirmada (cont. II-IV)" : "Sin exposición", accent: res.sections.I >= 1 ? "DC2626" : TEAL_HEX },
      { label: "Umbrales Activados", value: String((res.triggers && res.triggers.length) || 0), sub: "II>=1 · III>=3 · IV>=2", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX },
      { label: "Dictamen Num. 5.5", value: res.requiresClinicalReferral ? "CANALIZAR" : "SIN CANALIZ.", sub: res.requiresClinicalReferral ? "Valoración clínica" : "Seguimiento preventivo", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX, valColor: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml(res.summary, { size: 18, color: "1E293B", shade: "F8FAFC", before: 60, after: 100 }));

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
      [3300, 1300, 2360, 2400]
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
        [800, 600, 6860, 1100],
        16
      ));
    }

    parts.push(pXml("Nota clínica: La Guía de Referencia I constituye un instrumento oficial de tamizaje preventivo, NO un diagnóstico psiquiátrico de TEPT. El resguardo de este documento corresponde exclusivamente al servicio médico/psicológico bajo secreto profesional (Nueva LFPDPPP 2025 / NOM-004-SSA3-2012).", { size: 16, italic: true, color: "475569", before: 80, after: 40 }));

    parts.push(h2Xml("OFICIO / CARTA DE CANALIZACIÓN CLÍNICA (ACUSE STPS · NUMERAL 5.5)", true));
    parts.push(pXml("Lugar y fecha: " + cleanVal(org.address, "_______________________") + ", a " + dateStr, { align: "right", size: 18, before: 20, after: 80 }));
    parts.push(pXml("A QUIEN CORRESPONDA · SERVICIO MÉDICO / PSICOLÓGICO (IMSS / ISSSTE / INSTITUCIÓN DE SALUD):", { bold: true, size: 18, color: BRAND_HEX, before: 40, after: 60 }));
    parts.push(pXml("En cumplimiento de los Numerales 5.5, 5.6 y 8.5 de la Norma Oficial Mexicana NOM-035-STPS-2018, por medio del presente se canaliza de manera confidencial al trabajador cuyos datos constan abajo, tras haber resultado positivo en el tamizaje oficial de la Guía de Referencia I (folio " + cleanVal(org.folio, "IND-ATS") + "), solicitando su valoración médica y/o psicológica correspondiente."));
    parts.push(tblXml(
      ["Campo confidencial para expediente clínico (resguardo cerrado)", "Registro"],
      [
        ["Razón social del centro de trabajo", cleanVal(org.name, "________________________________________")],
        ["Nombre completo del trabajador", cleanVal(org.workerName, "________________________________________")],
        ["NSS / Número de empleado / Puesto", "________________________________________"],
        ["Institución receptora (UMF IMSS / ISSSTE / Privado)", "________________________________________"],
        ["Criterios activados en tamizaje Guía I", (res.triggers && res.triggers.length) ? res.triggers.join("; ") : "Evaluación preventiva"]
      ],
      [4100, 5260]
    ));
    parts.push(tblXml(
      ["Responsable / Médico / Psicólogo que canaliza", "Acuse de recibido del trabajador (confidencial)"],
      [[cleanVal(org.evaluator, "Nombre, cargo y cédula") + "\n\n\n_____________________________", "Recibí orientación y canalización voluntaria.\nNombre, firma y fecha:\n\n_____________________________"]],
      [4680, 4680]
    ));

    return packageDocx(parts, "Dictamen y Carta Canalizacion Guia I ATS NOM-035 - BIVEC", media, { noTitlePg: true });
  }

  function buildNom035PoliticaDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var name = cleanVal(org.name, "[NOMBRE O RAZÓN SOCIAL DEL CENTRO DE TRABAJO]");
    var buzon = cleanVal(org.buzon, "[correo confidencial / buzón físico en área común / responsable de recepción]");
    var dateStr = opts.dateStr || todayES();
    var parts = [];
    parts.push(pXml("NOM-035-STPS-2018 · GUÍA DE REFERENCIA IV (EJEMPLO OFICIAL ADAPTABLE)", { bold: true, size: 16, color: "475569", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Política de Prevención de Riesgos Psicosociales", { bold: true, serif: true, size: 30, color: BRAND_HEX, before: 20, after: 60 }));
    parts.push(pXml("Centro de trabajo: " + name + " | Fecha de emisión: " + dateStr, { size: 18, color: "475569", before: 0, after: 120 }));
    parts.push(pXml("En " + name + ", en relación con la prevención de los factores de riesgo psicosocial, la prevención de la violencia laboral y la promoción de un entorno organizacional favorable, se asumen los siguientes compromisos:", { before: 40, after: 80 }));
    [
      "1. Favorecer un entorno organizacional favorable en el que se promueva el sentido de pertenencia, la formación adecuada, la definición precisa de responsabilidades y la participación proactiva.",
      "2. Prevenir y erradicar toda forma de violencia laboral (acoso psicológico, hostigamiento y malos tratos) mediante la actuación objetiva, confidencial y sin represalias ante cualquier queja o denuncia.",
      "3. Mantener mecanismos seguros y confidenciales para la recepción de quejas y denuncias por prácticas opuestas al entorno organizacional favorable y violencia laboral a través de: " + buzon + ".",
      "4. Realizar los procesos de sensibilización, difusión e identificación de factores de riesgo psicosocial conforme a la NOM-035-STPS-2018 y aplicar las medidas de intervención necesarias.",
      "5. Respetar los derechos laborales, la igualdad de oportunidades y el equilibrio entre la relación trabajo-familia de todo el personal."
    ].forEach(function (c) { parts.push(pXml(c, { before: 30, after: 60 })); });
    parts.push(pXml("Firma del Representante Legal / Dirección: ____________________________   Fecha: " + dateStr, { bold: true, before: 160, after: 120 }));

    parts.push(h2Xml("Constancia de Difusión y Acuse de Recibo (Evidencia PEC Cap. 10)", true));
    parts.push(pXml("Los abajo firmantes hacemos constar que recibimos y conocemos la Política de Prevención de Riesgos Psicosociales de " + name + ", así como el mecanismo confidencial de Buzón de Quejas y Denuncias (" + buzon + ")."));
    parts.push(tblXml(
      ["#", "Nombre completo del trabajador", "Área / Puesto", "Fecha", "Firma de enterado"],
      Array.from({ length: 12 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [600, 3360, 2200, 1200, 2000]
    ));
    return packageDocx(parts, "Politica Prevencion NOM-035 Guia IV y Acuse - BIVEC", [], { noTitlePg: true });
  }

  function buildNom035Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var NOM = root.BivecNOM035;
    var sheets = [
      {
        name: "Resumen_NOM035",
        colWidths: [34, 52],
        rows: [
          ["Campo", "Valor"],
          ["Norma", "NOM-035-STPS-2018 (DOF 23/10/2018) · Nueva LFPDPPP 2025"],
          ["Instrumento", res.title || res.guide],
          ["Modalidad", isGroup ? "Grupal (n = " + res.n + ")" : "Individual"],
          ["Calificación Final (C_final)", isGroup ? res.cFinalMean : res.cFinal],
          ["Nivel de Riesgo", res.levelLabel],
          ["Fiabilidad (Alfa Cronbach)", res.reliability ? res.reliability.cronbachAlpha : "N/A"],
          ["Criterio Oficial DOF", res.action || ""]
        ]
      },
      {
        name: "Categorias_y_Dominios",
        colWidths: [14, 42, 14, 20, 18],
        rows: [["Tipo", "Nombre", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo", isGroup ? "% Alto/Muy alto" : "Máximo"]]
          .concat((res.categories || []).map(function (c) { return ["Categoría", c.name, isGroup ? c.mean : c.score, c.levelLabel, isGroup ? c.highRiskPct : c.max]; }))
          .concat((res.domains || []).map(function (d) { return ["Dominio", d.name, isGroup ? d.mean : d.score, d.levelLabel, isGroup ? d.highRiskPct : d.max]; }))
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
    // MASKED RAW SPSS MATRIX (ZERO re-identification leak for suppressed areas k < 5!)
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
    return buildXlsx(sheets);
  }

  function buildNom035FormulaTemplateXlsx(guide) {
    var NOM = root.BivecNOM035;
    var isG2 = guide === "g2";
    var items = isG2 ? NOM.GUIA2_ITEMS : NOM.GUIA3_ITEMS;
    var directMap = isG2
      ? { 18:1,19:1,20:1,21:1,22:1,23:1,24:1,25:1,26:1,27:1,28:1,29:1,30:1,31:1,32:1,33:1 }
      : { 1:1,4:1,23:1,24:1,25:1,26:1,27:1,28:1,30:1,31:1,32:1,33:1,34:1,35:1,36:1,37:1,38:1,39:1,40:1,41:1,42:1,43:1,44:1,45:1,46:1,47:1,48:1,49:1,50:1,51:1,52:1,53:1,55:1,56:1,57:1 };

    var calcRows = [["#", "Reactivo oficial NOM-035-STPS-2018", "Tipo escala", "Captura (0=Siempre .. 4=Nunca; vacío si filtro No)", "Puntaje DOF automático"]];
    items.forEach(function (it, idx) {
      var r = idx + 2;
      var isDir = !!directMap[it.n];
      var formula = isDir ? 'IF(ISNUMBER(D' + r + '),D' + r + ',0)' : 'IF(ISNUMBER(D' + r + '),4-D' + r + ',0)';
      calcRows.push([it.n, it.text, isDir ? "Directa (0-4)" : "Inversa (4-0)", "", { f: formula, v: 0 }]);
    });
    var lastRow = items.length + 1;
    var cuts = isG2 ? [20, 45, 70, 90] : [50, 75, 99, 140];
    var levelF = 'IF(B2<' + cuts[0] + ',"Nulo",IF(B2<' + cuts[1] + ',"Bajo",IF(B2<' + cuts[2] + ',"Medio",IF(B2<' + cuts[3] + ',"Alto","Muy alto"))))';
    var summaryRows = [
      ["Indicador NOM-035 (100 % sin macros VBA · Mac y Windows)", "Resultado automático"],
      ["Calificación Final (C_final)", { f: "SUM(Captura_Items!E2:E" + lastRow + ")", v: 0 }],
      ["Nivel de Riesgo Oficial DOF", { f: levelF, v: "Nulo" }],
      ["Instrucciones de captura", "En la hoja 'Captura_Items', escribe en la columna D: 0=Siempre, 1=Casi siempre, 2=Algunas veces, 3=Casi nunca, 4=Nunca. Deja vacía la celda si el filtro de clientes/jefe es No. Las fórmulas calculan automáticamente la inversión oficial DOF sin macros."]
    ];
    return buildXlsx([
      { name: "Resumen_Automatico", colWidths: [48, 42], rows: summaryRows },
      { name: "Captura_Items", colWidths: [6, 62, 16, 22, 20], rows: calcRows }
    ]);
  }

  // -------------------------------------------------------------------------
  // 7. ECUADOR MDT-58 (2026) — 1 Unified Master Word (Informe Técnico + Programa SUT 3 Niveles + 1 Firma Block),
  //    Operational SUT Excel (Masked SPSS + Formula KPIs), & ZIP Bundle
  // -------------------------------------------------------------------------
  function buildMdt58TecnicoDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];

    var nominaN = Number(org.totalWorkers) || (isGroup ? res.n : 1);
    var evalN = isGroup ? res.n : 1;
    var covPct = Math.min(100, (evalN / Math.max(1, nominaN)) * 100);
    var gScore = isGroup ? res.global.avg : res.total;
    var gBand = isGroup ? res.global.band : res.band;
    var pedCount = (res.subdimensionsD8 || []).filter(function (s) { return s.protocolAlert; }).length;

    appendOrgLogo(parts, media, org.logo);
    parts.push(coverPageXml({
      kicker: "REPÚBLICA DEL ECUADOR · SISTEMA ÚNICO DE TRABAJO (SUT 2026 · ANEXO 3)",
      docCode: "SUT-MDT58-MAESTRO-2026",
      classification: "Confidencial · Auditoría MDT / SISAT",
      validity: "12 meses (Renovación anual SUT)",
      title: "Informe Técnico de Riesgo Psicosocial y Programa Anual SUT",
      subtitle: "Documento Maestro Unificado: Diagnóstico Oficial MDT-58 (8 Dimensiones + Bloque PEDVAL), Insumo Matriz IPER (D.E. 255) y Programa de Prevención en 3 Niveles (AM MDT-2024-196)",
      rows: [
        ["Razón social / Institución", cleanVal(org.name, "Por consignar antes de firma")],
        ["RUC / Ciudad y centro de trabajo", cleanVal(org.ruc, "Por consignar") + " · " + cleanVal(org.city, "Por consignar")],
        ["Nómina IESS / Evaluados / Cobertura SUT", nominaN + " trab. / " + evalN + " evaluados (" + fmtNum(covPct, 1) + " %)"],
        ["Resultado Global MDT-58 (58-232)", Object.assign({ t: fmtNum(gScore, isGroup ? 2 : 0) + " pts · " + gBand.label.toUpperCase() }, levelCellStyle(gBand.label))],
        ["Alertas Protocolo PEDVAL (Dimensión 8)", pedCount > 0 ? { t: pedCount + " subdimensión(es) con alerta · Activar PEDVAL", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Sin alertas críticas (seguimiento preventivo)", fill: "DCFCE7", color: "166534", bold: true }],
        ["Especialista / Psicólogo evaluador", cleanVal(org.psychologist, "Por consignar (Registro SENESCYT)")],
        ["Fecha de emisión y vigencia SUT", dateStr + " · Vigencia anual: 12 meses"]
      ],
      scopeNotice: opts.isDemo
        ? "EJEMPLO ILUSTRATIVO CON EMPRESA SIMULADA DE " + evalN + " TRABAJADORES · NO SUBIR AL SUT COMO DIAGNÓSTICO REAL"
        : (!isGroup ? "EVALUACIÓN INDIVIDUAL CONFIDENCIAL (LOPDP / SISAT MSP 00004-2026) · PARA REGISTRO SUT SE REQUIERE DIAGNÓSTICO COLECTIVO ANÓNIMO" : ""),
      scopeColor: opts.isDemo ? "991B1B" : "854D0E",
      scopeShade: opts.isDemo ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(tocPageXml([
      ["1. Introducción, Antecedentes y Objetivos", "Propósito institucional, alcance organizacional, objetivo general y objetivos específicos."],
      ["2. Marco Legal y Normativo Vigente (Ecuador 2026)", "Constitución, Código del Trabajo, CAN 584, D.E. 255, MDT-2024-196, MDT-2025-102/186, CC 99-22-IN/26, SISAT y LOPDP/SPDP."],
      ["3. Metodología, Baremo MDT-58, Fiabilidad y Sociodemográficos", "Escala protectora 4 a 1, control LongString/IRV, alfa de Cronbach, cobertura SUT y perfil de muestra."],
      ["4. Resultado Global MDT-58", "Puntaje global (58-232) y distribución porcentual del personal en Riesgo Alto, Medio y Bajo."],
      ["5. Las 8 Dimensiones Oficiales (Insumo Matriz IPER)", "Gráficos priorizados, distribución 100 % apilada y tabla semáforo para Matriz IPER (D.E. 255)."],
      ["6. Bloque PEDVAL (Dimensión 8) y Top 8 Reactivos", "Subdimensiones de acoso discriminatorio, laboral y sexual (trámite PEDVAL separado en SUT) + reactivos críticos."],
      ["7. Mapa de Calor Área x Dimensión (LOPDP n >= 5)", "Comparativa por departamento con supresión primaria y secundaria anti-sustracción (Res. SPDP 2026)."],
      ["8. Conclusiones, Programa 3 Niveles y Cronograma Mensual SUT", "Diagnóstico analítico, Matriz Primaria/Secundaria/Terciaria, Gantt Mes 1-12 e Indicadores Ejecución/Cobertura."],
      ["9. Firmas Multidisciplinarias y Anexos Auditables", "Bloque único de 5 firmas, Anexo 1 (58 reactivos completos), Anexo 2 (Acta Comité Paritario) y Constancia /v/."]
    ]));

    parts.push(h2Xml("1. Introducción, Antecedentes y Objetivos", true));
    parts.push(pXml("Introducción y antecedentes: El presente Documento Maestro integra el Informe Técnico de Evaluación de Factores de Riesgo Psicosocial y el Programa Anual de Prevención de Riesgos Psicosociales para " + cleanVal(org.name, "la organización evaluada") + " (" + cleanVal(org.city, "Ecuador") + "), mediante el Cuestionario Oficial de 58 ítems del Ministerio del Trabajo (MDT-58). Este documento respalda el registro anual en el Sistema Único de Trabajo (SUT · Art. 19 y Anexo 3 del AM MDT-2024-196) e integra directamente sus resultados en la Matriz IPER exigida por el Decreto Ejecutivo 255."));
    parts.push(pXml("Objetivo general: Identificar, medir y analizar los factores de riesgo psicosocial en las ocho dimensiones oficiales del entorno laboral para ejecutar medidas preventivas primarias, secundarias y terciarias medibles orientadas a proteger la salud mental, seguridad y bienestar de todo el personal.", { before: 40, after: 40 }));
    parts.push(pXml("Objetivos específicos: (1) Aplicar el Cuestionario Oficial MDT-58 bajo anonimato estricto 0-PII conforme a la LOPDP y Resoluciones SPDP 2025-2026; (2) Determinar niveles de riesgo global, por 8 dimensiones, 8 subdimensiones de D8 (alertas PEDVAL) y Mapa de Calor por áreas (n >= 5); y (3) Establecer el Plan de Acción anual con cronograma Mes 1 a Mes 12 e indicadores cuantitativos de Ejecución y Cobertura para reporte en sut.trabajo.gob.ec.", { before: 20, after: 80 }));

    parts.push(h2Xml("2. Marco Legal y Normativo Vigente (Ecuador · 2026)"));
    parts.push(tblXml(
      ["Cuerpo normativo vigente", "Disposición aplicable al diagnóstico y programa psicosocial"],
      [
        ["Constitución del Ecuador (Art. 326 num. 5) y Código del Trabajo (Art. 410)", "Derecho a desarrollar labores en un ambiente adecuado y propicio que garantice salud, integridad y bienestar."],
        ["Decisión 584 de la CAN y Decreto Ejecutivo 255 (2024)", "Reglamento de Seguridad y Salud en el Trabajo: integración obligatoria del riesgo psicosocial en la Matriz IPER."],
        ["Acuerdo Ministerial MDT-2024-196 (Arts. 19 y 28 · Anexo 3 SUT)", "Registro anual obligatorio del Programa de Prevención de Riesgos Psicosociales en 3 niveles e indicadores de Ejecución y Cobertura (>= 10 trab.)."],
        ["Acuerdos MDT-2025-102 y MDT-2025-186 (Derogan MDT-2017-0082)", "Trámite separado en SUT del Protocolo PEDVAL contra discriminación, violencia y acoso laboral (obligatorio >= 10 trab.; 1-9 exentos de registro SUT)."],
        ["Sentencia Corte Constitucional 99-22-IN/26 y AM MSP 00004-2026 (SISAT)", "Un solo acto grave configura acoso laboral; salud mental integrada obligatoriamente a la vigilancia ocupacional SISAT."],
        ["LOPDP + Res. SPDP-SPD-2025-0030-R y SPDP-SPD-2026-0055-R", "Encuestas psicosociales son datos sensibles: prohibido entregar reportes individuales a Talento Humano; exige 0-PII y supresión n < 5."]
      ],
      [3400, 5960],
      16
    ));

    parts.push(h2Xml("3. Metodología, Baremo MDT-58, Fiabilidad y Perfil Sociodemográfico", true));
    parts.push(kpiCardsXml([
      { label: "Cobertura SUT", value: fmtNum(covPct, 1) + " %", sub: evalN + " de " + nominaN + " trab. (Meta 100%)", accent: BRAND_HEX },
      { label: "Puntaje Global MDT-58", value: fmtNum(gScore, isGroup ? 1 : 0) + " / 232", sub: "Escala protectora (mayor = mejor)", accent: TEAL_HEX },
      { label: "Clasificación MDT", value: gBand.label.toUpperCase(), sub: "Vigencia SUT: 12 meses", accent: gBand.color || BRAND_HEX, valColor: gBand.color || BRAND_HEX },
      { label: "Alertas PEDVAL (D8)", value: String(pedCount) + " / 3", sub: pedCount > 0 ? "Activar MDT-2025-102" : "Preventivo", accent: pedCount > 0 ? "DC2626" : TEAL_HEX, valColor: pedCount > 0 ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml("Diseño metodológico: Estudio cuantitativo transversal descriptivo mediante el Cuestionario Oficial MDT-58 (58 reactivos en escala Likert protectora: 4 = Completamente de acuerdo, 3 = Parcialmente de acuerdo, 2 = Poco de acuerdo, 1 = En desacuerdo; a menor puntaje corresponde mayor riesgo). Operado en arquitectura 0-PII (cero nombres, cédulas o correos), control automático LongString/IRV y supresión primaria y secundaria anti-sustracción para áreas menores a 5 personas.", { before: 60, after: 60 }));

    if (isGroup && (res.flaggedCount != null || res.reliability)) {
      var relM = res.reliability ? ("Fiabilidad interna de la muestra (alfa de Cronbach, 58 ítems): alpha = " + fmtNum(res.reliability.cronbachAlpha, 3) + (res.reliability.cronbachAlpha >= 0.8 ? " (consistencia interna alta)." : " (consistencia interna aceptable).")) : "";
      parts.push(pXml("Control de calidad de campo: " + (res.n - (res.flaggedCount || 0)) + " protocolos consistentes; " + (res.flaggedCount || 0) + " marcado(s) para revisión técnica. " + relM, { size: 17, color: "334155", shade: "F8FAFC", before: 20, after: 70 }));
    }

    var MDT = root.BivecMDT58;
    if (MDT && MDT.DIMENSIONS) {
      parts.push(pXml("Baremo oficial de referencia MDT-58 (escala protectora: menor puntaje = mayor riesgo)", { bold: true, size: 18, keepNext: true, before: 40, after: 30 }));
      parts.push(tblXml(
        ["Escala / Dimensión Oficial MDT-58", "Rango", "Riesgo Alto", "Riesgo Medio", "Riesgo Bajo"],
        [["Puntaje Global (58 ítems)", "58-232", { t: "58 a 116", fill: "FEE2E2", color: "991B1B", align: "center", bold: true }, { t: "117 a 174", fill: "FEF9C3", color: "854D0E", align: "center", bold: true }, { t: "175 a 232", fill: "DCFCE7", color: "166534", align: "center", bold: true }]].concat(
          MDT.DIMENSIONS.map(function (d) {
            return [d.code + ". " + d.name, d.items.length + "-" + d.max, { t: d.items.length + " a " + d.altoMax, align: "center" }, { t: (d.altoMax + 1) + " a " + d.medioMax, align: "center" }, { t: (d.medioMax + 1) + " a " + d.max, align: "center" }];
          })
        ),
        [4360, 1100, 1300, 1300, 1300],
        15
      ));
    }

    if (isGroup && res.sociodemSummary) {
      appendSociodemBlock(parts, res.sociodemSummary, "Promedio MDT-58");
    }

    parts.push(h2Xml("4. Resultado global (Cuestionario Oficial MDT-58)", true));
    parts.push(pXml("Puntaje global: " + fmtNum(gScore, isGroup ? 2 : 0) + " / 232 puntos · Clasificación: " + gBand.label.toUpperCase() + (isGroup ? (" (Riesgo Alto: " + fmtNum(res.global.pctAlto, 1) + " % | Riesgo Medio: " + fmtNum(res.global.pctMedio, 1) + " % | Riesgo Bajo: " + fmtNum(res.global.pctBajo, 1) + " %)") : ""), { bold: true, size: 20, color: BRAND_HEX, shade: "F8FAFC", before: 40, after: 80 }));

    if (isGroup) {
      var mDistPng = renderStackedBarPng("Distribución del Personal por Nivel de Riesgo Global (MDT-58 · 3 niveles)", [
        { label: "Riesgo Bajo", count: res.global.countBajo, pct: res.global.pctBajo, color: "#0F766E" },
        { label: "Riesgo Medio", count: res.global.countMedio, pct: res.global.pctMedio, color: "#D97706" },
        { label: "Riesgo Alto", count: res.global.countAlto, pct: res.global.pctAlto, color: "#DC2626" }
      ]);
      if (mDistPng) {
        media.push({ relId: "rId11", relTarget: "media/chart_mdt58_dist.png", bytes: mDistPng.bytes });
        parts.push(imgXml("rId11", 5600000, Math.round(5600000 * (mDistPng.h / mDistPng.w)), "Distribución 3 niveles MDT-58", 2));
      }
    }

    var sortedDims = (res.dimensions || []).slice().sort(function (a, b) {
      return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
    });

    parts.push(h2Xml("5. Resultados por las 8 Dimensiones Oficiales MDT (Insumo Matriz IPER · D.E. 255)"));
    var chartPng = renderHorizBarsPng("MDT-58 Ecuador · 8 Dimensiones Priorizadas (menor puntaje = mayor riesgo)", sortedDims.map(function (d) {
      return {
        label: d.code + ". " + d.name,
        value: isGroup ? d.avg : d.score,
        max: d.max,
        color: d.band.color,
        badge: fmtNum(isGroup ? d.avg : d.score, isGroup ? 1 : 0) + "/" + d.max + " · " + d.band.label + (isGroup ? (" (" + Math.round(d.pctAlto) + "% Alto)") : "")
      };
    }));
    if (chartPng) {
      media.push({ relId: "rId10", relTarget: "media/chart_mdt58.png", bytes: chartPng.bytes });
      parts.push(imgXml("rId10", 5600000, Math.round(5600000 * (chartPng.h / chartPng.w)), "Gráfico 8 dimensiones MDT-58", 1));
    }

    if (isGroup) {
      var mStkPng = render100PctStackedPng(
        "Distribución Porcentual al 100 % por Dimensión MDT-58 (Alto / Medio / Bajo)",
        sortedDims.map(function (d) {
          return {
            label: d.code + ". " + d.name,
            segs: [
              { pct: d.pctAlto, color: "#DC2626" },
              { pct: d.pctMedio, color: "#D97706" },
              { pct: d.pctBajo, color: "#0F766E" }
            ]
          };
        }),
        [{ label: "Riesgo Alto", color: "#DC2626" }, { label: "Riesgo Medio", color: "#D97706" }, { label: "Riesgo Bajo", color: "#0F766E" }]
      );
      if (mStkPng) {
        media.push({ relId: "rId12", relTarget: "media/chart_mdt58_stacked.png", bytes: mStkPng.bytes });
        parts.push(imgXml("rId12", 5600000, Math.round(5600000 * (mStkPng.h / mStkPng.w)), "Distribución 100% por dimensión MDT-58", 3));
      }
    }

    parts.push(tblXml(
      isGroup ? ["Dimensión MDT", "Promedio", "Máx.", "Nivel", "% Alto", "% Medio"] : ["Dimensión MDT", "Puntaje", "Máx.", "Nivel"],
      res.dimensions.map(function (d) {
        var stM = Object.assign({ t: d.band.label, align: "center" }, levelCellStyle(d.band.label));
        return isGroup
          ? [d.code + ". " + d.name, { t: fmtNum(d.avg, 2), align: "right" }, { t: String(d.max), align: "right" }, stM, { t: fmtNum(d.pctAlto, 1) + " %", align: "right" }, { t: fmtNum(d.pctMedio, 1) + " %", align: "right" }]
          : [d.code + ". " + d.name, { t: String(d.score), align: "right" }, { t: String(d.max), align: "right" }, stM];
      }),
      isGroup ? [3560, 1050, 800, 1750, 1100, 1100] : [4960, 1300, 1100, 2000],
      16
    ));

    parts.push(h2Xml("6. Bloque PEDVAL · Subdimensiones de Dimensión 8 y Top Reactivos Críticos", true));
    parts.push(tblXml(
      isGroup ? ["Subdimensión (D8)", "Promedio", "Nivel", "Protocolo PEDVAL (MDT-2025-102/186)"] : ["Subdimensión (D8)", "Puntaje", "Nivel", "Protocolo PEDVAL"],
      res.subdimensionsD8.map(function (sd) {
        var stS = Object.assign({ t: sd.band.label, align: "center" }, levelCellStyle(sd.band.label));
        return [
          sd.name,
          { t: isGroup ? fmtNum(sd.avg, 2) : String(sd.score), align: "right" },
          stS,
          sd.protocolAlert ? { t: "ACTIVAR PROTOCOLO PEDVAL", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Seguimiento preventivo", color: "475569" }
        ];
      }),
      [3460, 1100, 1900, 2900]
    ));
    parts.push(pXml("Aclaración legal SUT 2026: El Protocolo PEDVAL (AM MDT-2025-102 y reforma MDT-2025-186) constituye un trámite separado en el SUT respecto al Programa de Prevención de Riesgos Psicosociales (AM MDT-2024-196). En el trámite PEDVAL aplican los 10 días término de subsanación y los 15 días improrrogables de descarga de la resolución. Según la Sentencia CC 99-22-IN/26, un solo acto grave configura acoso laboral.", { size: 16, italic: true, color: "991B1B", before: 50, after: 80 }));

    if (res.topItems && res.topItems.length) {
      parts.push(pXml("6B. Top 8 reactivos de mayor riesgo (puntajes más bajos en escala protectora 1-4)", { bold: true, size: 19, keepNext: true, before: 80, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial MDT-58", "Dimensión", "Media", "% Desfav."] : ["#", "Reactivo oficial MDT-58", "Dimensión", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.dimName, { t: fmtNum(it.meanScore, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right", bold: true }]
            : [String(it.n), it.text, it.dimName, { t: String(it.score) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [600, 4460, 1900, 1200, 1200] : [600, 5060, 2400, 1300],
        16
      ));
    }

    if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      parts.push(h2Xml("7. Resultados por Área y Mapa de Calor Área x Dimensión para Matriz IPER (LOPDP n >= 5)", true));
      var areaRows = (res.areas || []).map(function (a) {
        return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.avg, 2), align: "right" }, Object.assign({ t: a.band.label, align: "center" }, levelCellStyle(a.band.label)), { t: fmtNum(a.pctAlto, 1) + " %", align: "right" }];
      }).concat((res.suppressedAreas || []).map(function (s) {
        return { _suppressedRow: true, name: s.area, maskText: s.note || "Protegido por LOPDP (n < 5)" };
      }));
      parts.push(tblXml(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], areaRows, [3160, 900, 1600, 2100, 1600]));

      if (res.areaDimMatrix && res.areaDimMatrix.length) {
        var dimCodes = (res.dimensions || []).map(function (d) { return d.code; });
        var mHmPng = renderHeatmapPng(
          "Mapa de Calor IPER Ecuador · Promedio por Área x Dimensión MDT-58 (n >= 5)",
          dimCodes,
          res.areaDimMatrix.map(function (row) {
            return {
              area: row.area,
              n: row.n,
              cells: row.dimensions.map(function (dc) {
                var st = levelCellStyle(dc.band.label);
                return { text: fmtNum(dc.avg, 1), bgHex: st.fill || "F8FAFC", fgHex: st.color || "111827" };
              })
            };
          })
        );
        if (mHmPng) {
          media.push({ relId: "rId13", relTarget: "media/chart_mdt58_heatmap.png", bytes: mHmPng.bytes });
          parts.push(imgXml("rId13", 5800000, Math.round(5800000 * (mHmPng.h / mHmPng.w)), "Mapa de calor Área x Dimensión MDT-58", 4));
        }
        var mHmCols = ["Área (n)"].concat(dimCodes);
        var mHmW = [2160].concat(dimCodes.map(function () { return Math.floor(7200 / dimCodes.length); }));
        parts.push(tblXml(
          mHmCols,
          res.areaDimMatrix.map(function (row) {
            return [row.area + " (" + row.n + ")"].concat(row.dimensions.map(function (dc) {
              return Object.assign({ t: fmtNum(dc.avg, 1), align: "center", sz: 15 }, levelCellStyle(dc.band.label));
            }));
          }),
          mHmW,
          15
        ));
      }
    }

    // 8. Unified Conclusions + 3-Level SUT Prevention Program + Monthly Gantt + SUT KPIs!
    parts.push(h2Xml("8. Conclusiones, Programa de Prevención SUT (3 Niveles) y Cronograma Mensual", true));
    var critMdt = sortedDims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    var topAreaEc = (isGroup && res.areaDimMatrix && res.areaDimMatrix.length)
      ? res.areaDimMatrix.slice().sort(function (a, b) { return a.avg - b.avg; })[0]
      : null;
    parts.push(pXml("Conclusiones técnicas: Con un puntaje global de " + fmtNum(gScore, isGroup ? 2 : 0) + "/232 (" + gBand.label.toUpperCase() + "), " + (critMdt.length ? (critMdt.length + " dimensión(es) presentan exposición en Riesgo Medio o Alto y requieren intervención prioritaria en la Matriz IPER (D.E. 255) y en el Programa Anual de Prevención SUT (Anexo 3 AM MDT-2024-196).") : "la organización mantiene un perfil global en Riesgo Bajo, correspondiendo acciones de sostenimiento preventivo anual.") + (topAreaEc ? (" La unidad operativa con mayor prioridad IPER es " + topAreaEc.area + " (n = " + topAreaEc.n + ", promedio = " + fmtNum(topAreaEc.avg, 1) + ", " + topAreaEc.band.label + ").") : ""), { size: 18, color: "1E293B", before: 30, after: 70 }));

    var planDims = critMdt.length ? critMdt : sortedDims.slice(0, 4);
    parts.push(pXml("8.1 Indicadores Cuantitativos Obligatorios del SUT (AM MDT-2024-196 Art. 19)", { bold: true, size: 18, keepNext: true, before: 40, after: 30 }));
    parts.push(tblXml(
      ["Indicador oficial SUT", "Fórmula oficial", "Meta anual", "Evidencia auditable"],
      [
        ["Indicador de Ejecución (%)", "(Actividades ejecutadas / Actividades planificadas) x 100", ">= 90 %", "Actas, listas de asistencia firmadas, reportes"],
        ["Indicador de Cobertura (%)", "(Trabajadores alcanzados / Total nómina IESS) x 100", "100 % (<= 100 %)", "Nómina IESS + constancias anónimas de participación"]
      ],
      [2300, 3260, 1400, 2400],
      15
    ));

    parts.push(pXml("8.2 Matriz de Intervención en 3 Niveles (Anexo 3 AM MDT-2024-196 + IPER + SISAT)", { bold: true, size: 18, keepNext: true, before: 90, after: 30 }));
    var planRows = planDims.map(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      var isHigh = d.band && d.band.key === "alto";
      var act = isHigh
        ? ("1a (Primaria): " + (pb.p1 || "") + "\n2a (Secundaria): " + (pb.p2 || "") + "\n3a (Terciaria): " + (pb.p3 || ""))
        : ("1a (Primaria): " + (pb.p1 || "") + "\n2a (Secundaria): " + (pb.p2 || ""));
      return [
        d.code + ". " + d.name + " (" + d.band.label + ")",
        isHigh ? "Primaria + Secundaria + Terciaria" : "Primaria + Secundaria",
        act,
        "KPI: " + (pb.kpi || ">= 90 %") + "\nEvid.: " + (pb.evid || "Acta + IPER"),
        isHigh ? "SST / TTHH / Médico\nPresup.: Interno" : "SST / TTHH\nPresup.: Interno"
      ];
    });
    planRows.push([
      "Salud Mental SISAT (AM MSP 00004-2026)",
      "Vigilancia / Terciaria",
      "Integrar vigilancia de estrés crónico/burnout en el Plan Anual de Salud Ocupacional y derivación confidencial bajo sigilo médico.",
      "KPI: 100 % personal crítico en seguimiento\nEvid.: Reporte agregado SISAT",
      "Médico Ocupacional / Psicólogo"
    ]);
    parts.push(tblXml(["Dimensión / Eje", "Nivel Anexo 3", "Acciones preventivas / correctivas", "KPI y Evidencia SUT", "Resp. / Recursos"], planRows, [1660, 1200, 3200, 2100, 1200], 15));

    parts.push(pXml("8.3 Cronograma Mensual de Ejecución del Programa SUT (Mes 1 a Mes 12)", { bold: true, size: 18, keepNext: true, before: 100, after: 30 }));
    var ecGanttHdr = ["Actividad del Programa SUT", "M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12"];
    var ecGanttW = [3960,450,450,450,450,450,450,450,450,450,450,450,450];
    function mkEcGantt(name, months, fillHex) {
      var cells = [name];
      for (var m = 1; m <= 12; m++) {
        cells.push(months.indexOf(m) >= 0 ? { t: "X", fill: fillHex || "CCFBF1", color: "0F766E", bold: true, align: "center", sz: 14 } : { t: "", align: "center", sz: 14 });
      }
      return cells;
    }
    var ecGanttRows = [
      mkEcGantt("1. Socialización de resultados con Comité Paritario y Registro SUT", [1, 2], "E0F2FE"),
      mkEcGantt("2. Actualización Matriz IPER (D.E. 255) con dimensiones críticas", [1, 2, 7], "DCFCE7")
    ].concat(planDims.slice(0, 5).map(function (d, idx) {
      var isH = d.band && d.band.key === "alto";
      return mkEcGantt((idx + 3) + ". Intervención " + d.code + ": " + d.name, isH ? [1,2,3,4,5,6] : [3,4,5,6,7,8,9], isH ? "FEE2E2" : "FEF9C3");
    })).concat([
      mkEcGantt("Seguimiento trimestral de indicadores SUT (Ejecución y Cobertura)", [3, 6, 9, 12], "E0F2FE"),
      mkEcGantt("Re-evaluación anual MDT-58 y cierre de vigencia 12 meses SUT", [11, 12], "DBEAFE")
    ]);
    parts.push(tblXml(ecGanttHdr, ecGanttRows, ecGanttW, 14));

    parts.push(h2Xml("9. Firmas Multidisciplinarias de Responsabilidad (Bloque Único SUT / SISAT 2026)", true));
    parts.push(pXml("Los suscritos aprueban y avalan el presente Documento Maestro (Informe Técnico MDT-58 y Programa Anual de Prevención de Riesgos Psicosociales SUT 2026) para su ejecución, socialización y respaldo ante inspecciones del Ministerio del Trabajo y del Ministerio de Salud Pública.", { size: 17, color: "334155", before: 20, after: 80 }));
    parts.push(tblXml(
      ["Rol reglamentario", "Nombre completo y registro SENESCYT / MSP", "Firma"],
      [
        ["Psicólogo / Especialista evaluador", cleanVal(org.psychologist, "Por consignar"), "\n______________________"],
        ["Médico Ocupacional (SISAT MSP 00004-2026)", cleanVal(org.doctor, "Por consignar"), "\n______________________"],
        ["Técnico / Monitor de SST", cleanVal(org.evaluator, "Por consignar"), "\n______________________"],
        ["Representante Legal / Empleador", cleanVal(org.legalRep, "Por consignar"), "\n______________________"],
        ["Comité Paritario / Delegado SST", cleanVal(org.delegate, "Por consignar"), "\n______________________"]
      ],
      [3200, 3560, 2600]
    ));

    // Annex 1: Full 58-item frequency table
    if (isGroup && res.itemStats && res.itemStats.length) {
      parts.push(h2Xml("Anexo 1. Tabla Completa de Frecuencias y Medias por Reactivo (58 ítems MDT-58)", true));
      parts.push(pXml("Distribución agregada (0 PII) en escala protectora (1 = En desacuerdo a 4 = Completamente de acuerdo), media, desviación estándar (DE) y porcentaje desfavorable (respuestas 1 o 2) para los 58 ítems oficiales.", { size: 16, color: "475569", before: 0, after: 60 }));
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
        [520, 5140, 800, 960, 840, 1100],
        14
      ));
    }

    // Annex 2: Acta de Socialización Comité Paritario
    parts.push(h2Xml("Anexo 2. Acta de Socialización de Resultados con el Comité Paritario / Delegado SST", true));
    parts.push(pXml("En la ciudad de " + cleanVal(org.city, "________________") + ", a ____________________, se reunió la representación del empleador " + cleanVal(org.name, "[RAZÓN SOCIAL]") + " con el Comité Paritario / Delegado de Seguridad y Salud en el Trabajo para socializar los resultados colectivos anónimos (n >= 5) de la evaluación MDT-58 y aprobar el cronograma del Programa de Prevención 2026."));
    parts.push(tblXml(
      ["#", "Nombre completo", "Cargo / Representación (Empleador / Trabajador)", "Cédula", "Firma"],
      Array.from({ length: 8 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [560, 2900, 2700, 1400, 1800],
      16
    ));

    appendAuditBlock(parts, opts.audit);
    return packageDocx(parts, "Documento Maestro MDT-58 y Programa SUT 2026 - BIVEC", media);
  }

  // Optional Separate Quarterly Monitoring Annex (for SST tracking without re-signing the signed Master Report)
  function buildMdt58PlanSutDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [];
    parts.push(pXml("BIVEC OPEN LAB · ANEXO OPERATIVO DE SEGUIMIENTO TRIMESTRAL SUT (AM MDT-2024-196)", { bold: true, size: 15, color: TEAL_HEX, topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Matriz de Control Trimestral de Indicadores SUT (Q1-Q4)", { bold: true, serif: true, size: 26, color: BRAND_HEX, before: 20, after: 40 }));
    parts.push(pXml("Organización: " + cleanVal(org.name, "Por consignar") + " | RUC: " + cleanVal(org.ruc, "Por consignar") + " | Anexo complementario al Documento Maestro MDT-58 (no requiere volver a firmar el diagnóstico congelado) | Emisión: " + dateStr, { size: 16, color: "475569", before: 0, after: 100 }));
    var dims = (res && res.dimensions) || [];
    var prioritized = dims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    var rows = (prioritized.length ? prioritized : dims.slice(0, 4)).map(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      return [d.code + ". " + d.name, pb.p1 || "", pb.kpi || ">= 90 %", "[ ] Q1  [ ] Q2\n[ ] Q3  [ ] Q4", "____ %"];
    });
    parts.push(tblXml(["Dimensión", "Acción principal a reportar en SUT", "KPI / Meta", "Trimestre", "% Ejec."], rows, [1800, 3460, 1700, 1500, 900], 15));
    return packageDocx(parts, "Anexo Seguimiento Trimestral SUT 2026 - BIVEC", [], { noTitlePg: true });
  }

  function buildMdt58Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var MDT = root.BivecMDT58;
    var sheets = [
      {
        name: "Resumen_MDT58_SUT",
        colWidths: [34, 52],
        rows: [
          ["Campo", "Valor"],
          ["Normativa vigente 2026", "D.E. 255 (2024), MDT-2024-196 (Anexo 3 / SUT), MDT-2025-102/186, MSP 00004-2026 (SISAT), LOPDP/SPDP 2026"],
          ["Modalidad", isGroup ? "Grupal (n = " + res.n + ")" : "Individual"],
          ["Puntaje Global (58-232)", isGroup ? res.global.avg : res.total],
          ["Clasificación Global", isGroup ? res.global.band.label : res.band.label],
          ["Fiabilidad (Alfa Cronbach)", res.reliability ? res.reliability.cronbachAlpha : "N/A"]
        ]
      },
      {
        name: "Dimensiones_8",
        colWidths: [10, 32, 12, 10, 16, 48],
        rows: [["Código", "Dimensión", isGroup ? "Promedio" : "Puntaje", "Máximo", "Nivel", "Acción recomendada"]].concat(
          (res.dimensions || []).map(function (d) { return [d.code, d.name, isGroup ? d.avg : d.score, d.max, d.band.label, d.action || ""]; })
        )
      },
      {
        name: "Subdimensiones_D8_PEDVAL",
        colWidths: [32, 12, 10, 16, 28],
        rows: [["Subdimensión", isGroup ? "Promedio" : "Puntaje", "Máximo", "Nivel", "Protocolo MDT-2025-102"]].concat(
          (res.subdimensionsD8 || []).map(function (sd) { return [sd.name, isGroup ? sd.avg : sd.score, sd.max, sd.band.label, sd.protocolAlert ? "ACTIVAR PROTOCOLO PEDVAL" : "Preventivo"]; })
        )
      },
      {
        name: "Indicadores_SUT_Formulas",
        colWidths: [38, 18, 18, 22, 34],
        rows: [
          ["Indicador SUT (AM MDT-2024-196)", "Numerador", "Denominador", "% Automático", "Fórmula oficial SUT"],
          ["Indicador de Ejecución (%)", 0, 8, { f: 'IF(C2>0,ROUND((B2/C2)*100,1),0)', v: 0 }, "(Actividades ejecutadas / Planificadas) x 100"],
          ["Indicador de Cobertura (%)", isGroup ? res.n : 1, isGroup ? res.n : 1, { f: 'IF(C3>0,MIN(100,ROUND((B3/C3)*100,1)),0)', v: 100 }, "(Trabajadores alcanzados / Nómina IESS) x 100"]
        ]
      },
      {
        name: "Plan_SUT_Mensual",
        colWidths: [26, 20, 44, 16, 16, 14],
        rows: [["Dimensión / Eje", "Nivel Anexo 3", "Actividad para copiar en sut.trabajo.gob.ec", "Responsable", "Mes objetivo", "Estado (0/1)"]].concat(
          (res.dimensions || []).filter(function (d) { return d.band && d.band.key !== "bajo"; }).map(function (d) {
            var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
            return [d.code + ". " + d.name, d.band.key === "alto" ? "Primaria/Secundaria/Terciaria" : "Primaria/Secundaria", pb.p1 || d.action, "SST / TTHH", d.band.key === "alto" ? "Q1-Q2" : "Q2-Q3", 0];
          })
        )
      }
    ];
    if (isGroup && res.itemStats && res.itemStats.length) {
      sheets.push({
        name: "Frecuencias_58_Items",
        colWidths: [6, 56, 24, 12, 10, 12],
        rows: [["#", "Reactivo oficial MDT-58", "Dimensión", "Media", "DE", "% Desfav."]].concat(
          res.itemStats.map(function (it) { return [it.n, it.text, it.dimName, it.meanScore, it.sdScore, it.unfavPct]; })
        )
      });
    }
    if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      sheets.push({
        name: "Areas_IPER_k5",
        colWidths: [28, 12, 16, 18, 14],
        rows: [["Área", "n", "Promedio", "Nivel", "% Alto"]]
          .concat((res.areas || []).map(function (a) { return [a.area, a.n, a.avg, a.band.label, a.pctAlto]; }))
          .concat((res.suppressedAreas || []).map(function (s) { return [s.area, "Protegido", s.note || "Suprimido (n < 5)", "-", "-"]; }))
      });
    }
    // MASKED RAW SPSS MATRIX (ZERO re-identification leak for suppressed areas k < 5!)
    if (opts.rawRows && opts.rawRows.length) {
      var hdr = ["ID_Anonimo", "Area_Protegida_k5", "Total_58_232", "Nivel"].concat(Array.from({ length: 58 }, function (_, i) { return "i" + (i + 1); }));
      var supKeys = res.suppressedAreaKeys || null;
      var rData = [hdr].concat(opts.rawRows.map(function (rr, idx) {
        var safeArea = (MDT && MDT.maskRawArea) ? MDT.maskRawArea(rr.area, supKeys) : (rr.area || "General");
        var row = ["P" + (idx + 1), safeArea, rr.total != null ? rr.total : "", rr.bandLabel || ""];
        for (var k = 0; k < 58; k++) row.push(rr.responses && rr.responses[k] != null ? rr.responses[k] : "");
        return row;
      }));
      sheets.push({ name: "Matriz_Cruda_SPSS", rows: rData });
    }
    return buildXlsx(sheets);
  }

  function buildMdt58FormulaTemplateXlsx() {
    var MDT = root.BivecMDT58;
    var itemRows = [["#", "Dimensión", "Reactivo oficial MDT-58 (1=En desacuerdo .. 4=Completamente de acuerdo)", "Captura (1 a 4)"]];
    MDT.ITEMS.forEach(function (it) { itemRows.push([it.n, "D" + it.dim, it.text, ""]); });
    var dimRows = [["Dimensión MDT", "Puntaje automático", "Clasificación oficial"]];
    MDT.DIMENSIONS.forEach(function (d, idx) {
      var r = idx + 2;
      var first = d.items[0] + 1, last = d.items[d.items.length - 1] + 1;
      var sumF = "SUM(Captura_58!D" + first + ":D" + last + ")";
      var clsF = 'IF(B' + r + '=0,"Pendiente",IF(B' + r + '<=' + d.altoMax + ',"Riesgo Alto",IF(B' + r + '<=' + d.medioMax + ',"Riesgo Medio","Riesgo Bajo")))';
      dimRows.push([d.code + ". " + d.name, { f: sumF, v: 0 }, { f: clsF, v: "Pendiente" }]);
    });
    dimRows.push(["PUNTAJE GLOBAL (58-232)", { f: "SUM(B2:B9)", v: 0 }, { f: 'IF(B10=0,"Pendiente",IF(B10<=116,"Riesgo Alto",IF(B10<=174,"Riesgo Medio","Riesgo Bajo")))', v: "Pendiente" }]);
    return buildXlsx([
      { name: "Resultados_Automaticos", colWidths: [38, 22, 24], rows: dimRows },
      { name: "Captura_58", colWidths: [6, 10, 68, 18], rows: itemRows }
    ]);
  }

  // -------------------------------------------------------------------------
  // 8. 1-Click Complete Inspection Folder .zip Bundles (MX & EC)
  // -------------------------------------------------------------------------
  function buildNom035ZipBundle(opts) {
    opts = opts || {};
    var entries = [
      { name: "01_Informe_Maestro_NOM035_Numeral_7_7.docx", content: buildNom035Numeral77Docx(opts) },
      { name: "02_Politica_Guia4_y_Acuse_Difusion.docx", content: buildNom035PoliticaDocx(opts) },
      { name: "03_Matriz_NOM035_y_SPSS_Protegida_k5.xlsx", content: buildNom035Xlsx(opts) },
      { name: "LEEME_Carpeta_STPS.txt", content: "CARPETA DE INSPECCION NOM-035-STPS-2018 (BIVEC OPEN LAB)\r\n========================================================\r\n1) 01_Informe_Maestro_NOM035_Numeral_7_7.docx : Documento maestro editable con Portada, Indice automatico (actualiza campos al abrir en Word), incisos a-h, 25 Dimensiones, Mapa de Calor por Area (n >= 5), Gantt 12 meses, Anexo 1 (todos los reactivos) y Anexo 2 (Acta Numeral 7.8).\r\n2) 02_Politica_Guia4_y_Acuse_Difusion.docx : Politica editable y lista firmable de difusion.\r\n3) 03_Matriz_NOM035_y_SPSS_Protegida_k5.xlsx : Resultados completos y matriz cruda SPSS con areas < 5 enmascaradas.\r\n" }
    ];
    if (opts.pdfBytes) entries.splice(3, 0, { name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
    return buildZip(entries);
  }

  function buildMdt58ZipBundle(opts) {
    opts = opts || {};
    var entries = [
      { name: "01_Documento_Maestro_MDT58_y_Programa_SUT_2026.docx", content: buildMdt58TecnicoDocx(opts) },
      { name: "02_Anexo_Seguimiento_Trimestral_SUT_Q1_Q4.docx", content: buildMdt58PlanSutDocx(opts) },
      { name: "03_Matriz_Operativa_SUT_IPER_y_SPSS_Protegida.xlsx", content: buildMdt58Xlsx(opts) },
      { name: "LEEME_Carpeta_SUT_2026.txt", content: "CARPETA DE INSPECCION SUT ECUADOR 2026 (BIVEC OPEN LAB)\r\n========================================================\r\n1) 01_Documento_Maestro_MDT58_y_Programa_SUT_2026.docx : Documento maestro unificado (Informe Tecnico + Programa 3 Niveles + Mapa de Calor IPER + Cronograma Mensual Mes 1-12 + 1 solo bloque de 5 firmas + Anexo 58 items + Acta Comite Paritario).\r\n2) 02_Anexo_Seguimiento_Trimestral_SUT_Q1_Q4.docx : Anexo editable para registrar avances trimestrales sin volver a firmar el diagnostico.\r\n3) 03_Matriz_Operativa_SUT_IPER_y_SPSS_Protegida.xlsx : Incluye hojas Indicadores_SUT_Formulas y Plan_SUT_Mensual listas para copiar en sut.trabajo.gob.ec, mas matriz SPSS blindada (n < 5 enmascarado).\r\n" }
    ];
    if (opts.pdfBytes) entries.splice(3, 0, { name: "04_Resumen_Ejecutivo_Gerencial.pdf", content: opts.pdfBytes });
    return buildZip(entries);
  }

  // -------------------------------------------------------------------------
  // 9. Deterministic Realistic 60-Worker Demo Dataset Generator (5 Areas, incl. n=3 suppression!)
  // -------------------------------------------------------------------------
  function generateDemoDataset(suite) {
    // 5 realistic areas totaling n = 60: Operaciones (22), Ventas y Atención (16), Administración (12), Logística (7), Dirección (3 -> triggers primary & secondary suppression!)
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
            // Direct items: Siempre(0)=0..Nunca(4)=4 (pts = idx); Inverse items: Siempre(0)=4..Nunca(4)=0 (pts = 4 - idx)
            var isDir = root.BivecNOM035 ? (root.BivecNOM035.itemPoints("g3", q, 0) === 0) : false;
            resp[q] = isDir ? riskPts : (4 - riskPts);
          }
          rows.push({ area: ap.area, responses: resp, filters: { clientes: isCli, jefe: isJef }, sociodem: sociodem });
        } else {
          var arr = [];
          // MDT-58 protective scale 1..4 (lower = higher risk)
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
          return { area: rr.area, responses: rr.responses, cFinal: s.cFinal, levelLabel: s.levelLabel };
        }),
        org: { name: "Industrias Ejemplo México S.A. de C.V. (DEMO n=60)", rfc: "IEM010101AAA", address: "Ciudad de México (Datos simulados)", activity: "Manufactura y servicios comerciales", evaluator: "Lic. Demo Evaluador", cedula: "0000000", totalWorkers: 75 }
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
        org: { name: "Corporación Ejemplo Andina Cía. Ltda. (DEMO n=60)", ruc: "1790000000001", city: "Quito, Ecuador (Datos simulados)", psychologist: "Psic. Demo Evaluador", doctor: "Dr. Demo Ocupacional", evaluator: "Ing. Demo SST", legalRep: "Gerencia General", delegate: "Comité Paritario SST", totalWorkers: 68 }
      };
    }
    return null;
  }

  function buildParticipationReceiptDocx(opts) {
    opts = opts || {};
    var parts = [
      pXml("BIVEC OPEN LAB · COMPROBANTE DE PARTICIPACIÓN ANÓNIMA (0 PII)", { bold: true, size: 16, color: TEAL_HEX, topRule: true, before: 0, after: 40 }),
      pXml("Constancia de Evaluación Completada", { bold: true, serif: true, size: 30, color: BRAND_HEX, before: 20, after: 60 }),
      pXml("Se hace constar que el portador completó satisfactoriamente la evaluación de factores de riesgo psicosocial mediante enlace anónimo. Este comprobante sirve únicamente para acreditar cumplimiento de cobertura ante Talento Humano / SST y NO tiene vínculo alguno con las respuestas emitidas.", { before: 40, after: 100 }),
      tblXml(
        ["Campo de verificación de cobertura", "Registro"],
        [
          ["Instrumento", cleanVal(opts.instrumentLabel, "Evaluación de Riesgo Psicosocial")],
          ["Código de estudio organizacional", cleanVal(opts.studyCode, "Aplicación local")],
          ["Código único de recibo", cleanVal(opts.receiptCode, "BVC-LOCAL")],
          ["Fecha y hora de finalización", opts.dateStr || todayES()],
          ["Nombre del participante (opcional, escribir a mano al entregar)", "________________________________________"]
        ],
        [4200, 5160]
      ),
      pXml("Arquitectura 0-PII (Nueva LFPDPPP 2025 México / LOPDP Ecuador): BIVEC Open Lab no solicita nombres, cédulas, CURP ni correos electrónicos dentro del cuestionario. Entregar este comprobante permite alcanzar el 100 % de cobertura sin revelar ninguna respuesta individual.", { size: 16, italic: true, color: "475569", before: 120, after: 40 })
    ];
    return packageDocx(parts, "Constancia Participacion Anonima - BIVEC Open Lab", [], { noTitlePg: true });
  }

  return {
    version: "5.0.0",
    NOM035_DOMAIN_PLAYBOOK: NOM035_DOMAIN_PLAYBOOK,
    MDT58_DIM_PLAYBOOK: MDT58_DIM_PLAYBOOK,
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
      return triggerDownload(buildNom035Numeral77Docx(opts), "Informe_Maestro_NOM035_Numeral_7_7_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Guia1Docx: function (opts) {
      return triggerDownload(buildNom035Guia1Docx(opts), "Dictamen_Guia1_ATS_NOM035_Confidencial_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Guia1GroupDocx: function (opts) {
      return triggerDownload(buildNom035Guia1GroupDocx(opts), "Informe_Consolidado_Anonimo_Guia1_ATS_NOM035_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035PoliticaDocx: function (opts) {
      return triggerDownload(buildNom035PoliticaDocx(opts), "Politica_Prevencion_NOM035_GuiaIV_y_Acuse_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Xlsx: function (opts) {
      return triggerDownload(buildNom035Xlsx(opts), "Resultados_NOM035_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadNom035FormulaTemplateXlsx: function (guide) {
      return triggerDownload(buildNom035FormulaTemplateXlsx(guide || "g3"), "Plantilla_Autocalificable_NOM035_" + (guide || "g3").toUpperCase() + "_SinMacros_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadNom035ZipBundle: function (opts) {
      return triggerDownload(buildNom035ZipBundle(opts), "Carpeta_Oficial_NOM035_STPS_BIVEC.zip", "application/zip");
    },
    downloadMdt58TecnicoDocx: function (opts) {
      return triggerDownload(buildMdt58TecnicoDocx(opts), "Documento_Maestro_MDT58_Programa_SUT_2026_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58PlanSutDocx: function (opts) {
      return triggerDownload(buildMdt58PlanSutDocx(opts), "Anexo_Seguimiento_Trimestral_SUT_2026_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58Xlsx: function (opts) {
      return triggerDownload(buildMdt58Xlsx(opts), "Resultados_MDT58_SUT_Ecuador_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58FormulaTemplateXlsx: function () {
      return triggerDownload(buildMdt58FormulaTemplateXlsx(), "Plantilla_Autocalificable_MDT58_Ecuador_SinMacros_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58ZipBundle: function (opts) {
      return triggerDownload(buildMdt58ZipBundle(opts), "Carpeta_Oficial_SUT_2026_Ecuador_BIVEC.zip", "application/zip");
    },
    downloadParticipationReceiptDocx: function (opts) {
      return triggerDownload(buildParticipationReceiptDocx(opts), "Constancia_Participacion_Anonima_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    }
  };
});

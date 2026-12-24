/* ==========================================================================
 * BIVEC Open Lab · Generador Editorial de Informes Word (.docx) y Excel (.xlsx) v4.0
 * Suites Psicosociales Oficiales:
 *   1) México: NOM-035-STPS-2018 (DOF 23/10/2018 · Numeral 7.7 · 8.4/8.5 · Guía I · Guía IV)
 *   2) Ecuador: MDT-58 Vigente 2026 (D.E. 255 · MDT-2024-196 · MDT-2025-102/186 · SISAT 00004-2026 · LOPDP)
 * - 100 % local en navegador (0 dependencias externas, ECMA-376 estricto)
 * - Portada formal Página 1, estilos nativos Heading1/Heading2, celdas semáforo pastel y gráficos 300 DPI
 * - Excel nativo (.xlsx) con <cols>, fórmulas reales SIN macros VBA (Mac & Windows) y matriz cruda SPSS
 * - Supresión primaria + secundaria anti-sustracción (n < 5) + Anexo criptográfico /v/
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(root);
  else root.BivecPsicoReports = factory(root);
})(typeof globalThis !== "undefined" ? globalThis : (typeof self !== "undefined" ? self : this), function (root) {
  "use strict";

  var BRAND_HEX = "142B47";
  var TEAL_HEX = "0F766E";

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
  // 2. 300 DPI Canvas PNG Chart Generators (Browser-only, gracefully null in Node)
  // -------------------------------------------------------------------------
  function canvasToPngBytes(cv) {
    var b64 = cv.toDataURL("image/png").split(",")[1];
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function renderHorizBarsPng(title, items) {
    // items: [{ label, value, max, color, badge, cutRatio? }]
    if (typeof document === "undefined" || !items || !items.length) return null;
    try {
      var W = 1480, rowH = 68, padL = 470, padR = 260, padT = 86, padB = 40;
      var H = padT + items.length * rowH + padB;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 26px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 36, 48);
      g.strokeStyle = "#E2E8F0"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(36, 66); g.lineTo(W - 36, 66); g.stroke();
      var cw = W - padL - padR;
      g.strokeStyle = "#F1F5F9"; g.lineWidth = 1.5;
      [0.25, 0.5, 0.75, 1].forEach(function (r) {
        var gx = Math.round(padL + r * cw);
        g.beginPath(); g.moveTo(gx, padT - 4); g.lineTo(gx, H - padB + 4); g.stroke();
      });
      items.forEach(function (it, idx) {
        var y = padT + idx * rowH + 10;
        g.fillStyle = "#0F172A"; g.font = "600 20px Arial, sans-serif"; g.textAlign = "right";
        var lbl = String(it.label || "");
        if (lbl.length > 38) lbl = lbl.slice(0, 37) + "…";
        g.fillText(lbl, padL - 20, y + 28);
        g.fillStyle = "#F1F5F9"; g.fillRect(padL, y, cw, 38);
        var ratio = Math.max(0.015, Math.min(1, (Number(it.value) || 0) / (Number(it.max) || 1)));
        g.fillStyle = it.color || "#142B47";
        g.fillRect(padL, y, Math.max(6, ratio * cw), 38);
        if (it.cutRatio != null && it.cutRatio > 0 && it.cutRatio <= 1) {
          var cx = Math.round(padL + it.cutRatio * cw);
          g.strokeStyle = "#DC2626"; g.lineWidth = 3.5;
          g.beginPath(); g.moveTo(cx, y - 5); g.lineTo(cx, y + 43); g.stroke();
        }
        g.fillStyle = "#0F172A"; g.font = "700 19px Arial, sans-serif"; g.textAlign = "left";
        g.fillText(it.badge || String(it.value), padL + cw + 16, y + 27);
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
  }

  function renderStackedBarPng(title, segments) {
    if (typeof document === "undefined") return null;
    try {
      var W = 1480, H = 215;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var g = cv.getContext("2d");
      if (!g) return null;
      g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47"; g.fillRect(0, 0, W, 7);
      g.fillStyle = "#142B47"; g.font = "700 25px Arial, sans-serif"; g.textAlign = "left";
      g.fillText(title, 36, 46);
      var bx = 36, by = 70, bw = W - 72, bh = 58;
      g.fillStyle = "#E2E8F0"; g.fillRect(bx, by, bw, bh);
      var total = segments.reduce(function (s, x) { return s + (Number(x.pct) || 0); }, 0) || 100;
      var curX = bx;
      segments.forEach(function (seg) {
        var sw = Math.round(((Number(seg.pct) || 0) / total) * bw);
        if (sw > 0) {
          g.fillStyle = seg.color || "#142B47";
          g.fillRect(curX, by, sw, bh);
          if (sw >= 76) {
            g.fillStyle = "#FFFFFF"; g.font = "700 20px Arial, sans-serif"; g.textAlign = "center";
            g.fillText(Math.round(seg.pct) + "%", curX + sw / 2, by + 36);
          }
          curX += sw;
        }
      });
      var lx = 36, ly = 166;
      g.textAlign = "left"; g.font = "600 19px Arial, sans-serif";
      segments.forEach(function (seg) {
        g.fillStyle = seg.color || "#142B47"; g.fillRect(lx, ly - 15, 17, 17);
        g.fillStyle = "#1E293B";
        var txt = seg.label + ": " + (seg.count != null ? (seg.count + " (") : "") + fmtNum(seg.pct, 1) + "%" + (seg.count != null ? ")" : "");
        g.fillText(txt, lx + 23, ly);
        lx += g.measureText(txt).width + 48;
      });
      return { bytes: canvasToPngBytes(cv), w: W, h: H };
    } catch (e) { return null; }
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
    return "<w:tbl>" + tblPr + grid + "<w:tr>" + cells + "</w:tr></w:tbl>";
  }

  var NOM035_DOMAIN_PLAYBOOK = {
    "Condiciones en el ambiente de trabajo": {
      interp: "Refleja percepción de inseguridad física, ruido, iluminación, ergonomía o exposición a peligros en las instalaciones.",
      n1: "Auditar condiciones físicas e higiene industrial (NOM-011/025/036), mantenimiento preventivo y dotación de EPP.",
      n2: "Recorridos conjuntos con la Comisión de Seguridad e Higiene (NOM-019) y mesas de mejora con el área afectada.",
      n3: "Seguimiento médico ocupacional a personal expuesto a condiciones críticas o incidentes previos.",
      evid: "Actas de Comisión de Seguridad e Higiene, bitácora fotográfica de correcciones y órdenes de mantenimiento."
    },
    "Carga de trabajo": {
      interp: "Indica saturación cuantitativa, plazos acelerados, multitarea excesiva, alta exigencia mental o desgaste emocional.",
      n1: "Redistribuir cargas por puesto, eliminar retrabajos, fijar metas realistas y pausas activas programadas.",
      n2: "Talleres de gestión de prioridades, delegación efectiva y estandarización de procesos operativos.",
      n3: "Valoración clínica preventiva de sobrecarga/burnout (p. ej. CBI-19) y ajuste temporal de carga a casos críticos.",
      evid: "Matriz de redistribución de cargas, descriptivos de puesto actualizados y listas de asistencia."
    },
    "Falta de control sobre el trabajo": {
      interp: "Señala poca autonomía en decisiones del ritmo/orden de tareas, baja participación o insuficiente capacitación técnica.",
      n1: "Implementar reuniones breves de participación operativa y actualizar el Plan Anual de Capacitación (DC-2 / DC-3).",
      n2: "Mentoría técnica en el puesto y protocolos de autonomía gradual sobre secuencia de tareas y pausas.",
      n3: "Plan individual de cierre de brechas técnicas para personal con alta tensión por falta de herramientas.",
      evid: "Constancias DC-3, minutas de círculos de mejora y bitácoras de capacitación en el puesto."
    },
    "Jornada de trabajo": {
      interp: "Alerta sobre jornadas extendidas, horas extra habituales (LFT Arts. 66–68), trabajo en descansos o rotación nocturna sin recuperación.",
      n1: "Auditar registros de asistencia/horas extra, establecer política de desconexión digital y rotar turnos en sentido horario.",
      n2: "Revisión de programación de turnos con supervisores para garantizar descansos legales mínimos.",
      n3: "Examen médico ocupacional focalizado en fatiga y sueño para personal en turnos nocturnos o jornadas prolongadas.",
      evid: "Reportes de nómina/asistencia antes y después, política escrita de desconexión y rol de turnos."
    },
    "Interferencia en la relación trabajo-familia": {
      interp: "Evidencia invasión de pendientes laborales en horarios de descanso, fines de semana o conflictos con responsabilidades familiares.",
      n1: "Regular comunicaciones fuera de horario (WhatsApp/correo) y explorar esquemas de flexibilidad o permisos familiares.",
      n2: "Sensibilización a jefaturas sobre respeto a horarios de salida y planificación anticipada de cierres.",
      n3: "Orientación psicosocial o programa de asistencia al empleado (PAE) para casos con agotamiento familiar-laboral.",
      evid: "Circular oficial de desconexión laboral, acuse de difusión y calendario de cierres sin urgencias."
    },
    "Liderazgo": {
      interp: "Muestra deficiencias en claridad de instrucciones, retroalimentación, trato respetuoso o solución de problemas por parte de mandos.",
      n1: "Establecer estándares de liderazgo respetuoso, juntas de alineación semanal y objetivos medibles por área.",
      n2: "Programa obligatorio de formación en liderazgo positivo, comunicación asertiva y retroalimentación constructiva para mandos.",
      n3: "Coaching ejecutivo focalizado y evaluación 360° de seguimiento en jefaturas con incidencias reiteradas.",
      evid: "Evaluaciones de capacitación a mandos, listas de asistencia firmadas y minutas de retroalimentación."
    },
    "Relaciones en el trabajo": {
      interp: "Refleja fricción interpersonal, baja cohesión de equipo, falta de apoyo mutuo o comunicación fragmentada entre áreas.",
      n1: "Clarificar interfaces entre departamentos y establecer acuerdos de nivel de servicio internos.",
      n2: "Facilitación de acuerdos de equipo, mediación de conflictos y dinámicas prácticas de colaboración interáreas.",
      n3: "Intervención de mediación especializada en equipos con conflicto cronificado.",
      evid: "Acuerdos de convivencia firmados, minutas de sesiones de equipo y re-evaluación de clima."
    },
    "Violencia": {
      interp: "Señal prioritaria de hostigamiento, acoso psicológico, malos tratos, humillación o discriminación laboral (Numeral 8.1).",
      n1: "Difundir la Política Guía IV con cero tolerancia y garantizar operación confidencial y sin represalias del Buzón de Quejas.",
      n2: "Sensibilización obligatoria sobre violencia laboral, respeto y protocolo de denuncia para todo el centro y mandos.",
      n3: "Investigación imparcial documentada con folio confidencial, medidas cautelares y canalización psicológica inmediata.",
      evid: "Acuses de difusión de Política, cartel del Buzón, protocolo de investigación y bitácora confidencial de folios."
    },
    "Reconocimiento del desempeño": {
      interp: "Indica percepción de baja retroalimentación positiva, inequidad en evaluaciones o falta de reconocimiento al esfuerzo.",
      n1: "Implantar evaluaciones de desempeño transparentes con criterios objetivos y retroalimentación semestral formal.",
      n2: "Entrenar a jefaturas en reconocimiento oportuno y conversaciones de desarrollo profesional.",
      n3: "Revisión de casos individuales con brechas de equidad o desmotivación severa.",
      evid: "Formato de evaluación de desempeño, registros de sesiones 1 a 1 y programa de reconocimiento."
    },
    "Insuficiente sentido de pertenencia e inestabilidad": {
      interp: "Refleja incertidumbre laboral, baja identificación con la organización o percepción de inestabilidad contractual.",
      n1: "Comunicar con transparencia metas del centro, procesos de onboarding y criterios claros de permanencia y crecimiento.",
      n2: "Sesiones trimestrales de comunicación interna directa con dirección y reconocimiento a antigüedad y logros.",
      n3: "Acompañamiento de transición/desarrollo en áreas sometidas a reestructura operativa.",
      evid: "Minutas de asambleas informativas, manual de inducción y encuesta de seguimiento."
    }
  };

  var MDT58_DIM_PLAYBOOK = {
    D1: {
      iper: "Exposición a sobrecarga cuantitativa, ritmo acelerado o presión de tiempo que incrementa fatiga y error operativo.",
      p1: "Balancear cargas por puesto en Matriz IPER (D.E. 255), eliminar cuellos de botella y programar pausas activas.",
      p2: "Capacitación en organización del trabajo, gestión de tiempos y pausas preventivas por área.",
      p3: "Vigilancia de fatiga y estrés laboral mediante Médico Ocupacional (AM MSP 00004-2026 · SISAT).",
      evid: "Matriz IPER actualizada, cronograma de pausas activas y registros de capacitación firmados."
    },
    D2: {
      iper: "Brecha entre exigencias del cargo y capacitación/herramientas disponibles o falta de desarrollo profesional.",
      p1: "Ejecutar Plan Anual de Capacitación técnica y actualización de perfiles/manuales de puesto.",
      p2: "Inducción reforzada, mentoría interna y talleres de habilidades técnicas críticas.",
      p3: "Plan individual de acompañamiento técnico para puestos con alta curva de error o tensión.",
      evid: "Plan de capacitación ejecutado, evaluaciones de eficacia y registros de inducción."
    },
    D3: {
      iper: "Déficit en dirección clara, trato justo, retroalimentación o apoyo de jefaturas inmediatas.",
      p1: "Definir estándares de liderazgo saludable y canales formales de planificación semanal.",
      p2: "Formación obligatoria a supervisores y gerencias en liderazgo preventivo, comunicación y trato respetuoso.",
      p3: "Coaching directivo correctivo y seguimiento trimestral en áreas con liderazgo en Riesgo Alto.",
      evid: "Listas de asistencia de mandos, evaluaciones de liderazgo y actas de seguimiento."
    },
    D4: {
      iper: "Baja autonomía sobre ritmo/método de trabajo y escasa participación en mejoras del propio puesto.",
      p1: "Habilitar participación del personal en comités operativos y protocolos flexibles de orden de tareas.",
      p2: "Mesas participativas de mejora continua junto al Comité Paritario / Delegado SST.",
      p3: "Revisión ergonómica-organizacional individual en puestos altamente repetitivos o rígidos.",
      evid: "Actas de mesas participativas y resoluciones del Comité Paritario SST."
    },
    D5: {
      iper: "Ambigüedad de roles, duplicidad de órdenes, cambios imprevistos o comunicación interna deficiente.",
      p1: "Documentar organigrama, cadena de mando única, procedimientos operativos y flujos de comunicación.",
      p2: "Talleres de alineación interdepartamental y difusión de manuales de funciones.",
      p3: "Intervención puntual en unidades con conflictos de rol o reestructuración reciente.",
      evid: "Manual de funciones difundido, organigrama firmado y actas de socialización."
    },
    D6: {
      iper: "Insuficiente desconexión, afectación del descanso o dificultad para recuperar energía entre jornadas.",
      p1: "Respetar estrictamente la jornada legal, derecho a la desconexión digital y rotación saludable de turnos.",
      p2: "Sensibilización en higiene del sueño, manejo del estrés y límites trabajo-descanso.",
      p3: "Tamizaje médico ocupacional de agotamiento/insomnio (SISAT MSP 00004-2026) y derivación confidencial.",
      evid: "Política de desconexión difundida, registros de asistencia y reportes médicos agregados."
    },
    D7: {
      iper: "Falta de respaldo entre compañeros, escaso apoyo ante dificultades o clima de aislamiento en el equipo.",
      p1: "Fortalecer mecanismos de respaldo operativo, trabajo colaborativo y comunicación abierta.",
      p2: "Talleres de cohesión, comunicación asertiva y resolución constructiva de conflictos.",
      p3: "Mediación psicológica organizacional en equipos con fractura relacional.",
      evid: "Actas de talleres de integración/mediación y encuestas de pulso de seguimiento."
    },
    D8: {
      iper: "Indicadores transversales de vulnerabilidad, acoso discriminatorio/laboral/sexual, adicciones o condiciones críticas.",
      p1: "Implementar y difundir el Protocolo PEDVAL (AM MDT-2025-102 y reforma MDT-2025-186) y canal confidencial anti-represalias.",
      p2: "Sensibilización obligatoria anual sobre prevención de violencia, acoso, discriminación y salud integral.",
      p3: "Activación inmediata de atención confidencial ante cualquier acto grave (Sentencia CC 99-22-IN/26) y vigilancia SISAT.",
      evid: "Comprobante SUT del PEDVAL (descargado en 15 días), canal confidencial activo y actas de difusión."
    }
  };

  // -------------------------------------------------------------------------
  // 3. Strict ECMA-376 OpenXML .docx Helpers (with DrawingML PNG Support)
  // -------------------------------------------------------------------------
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
    var font = opts.serif ? "Georgia" : "Calibri";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pb = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + pb + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xEsc(text) + '</w:t></w:r></w:p>';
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
    parts.push(pXml("BIVEC OPEN LAB  |  INFRAESTRUCTURA ABIERTA DE EVALUACIÓN PSICOSOCIAL", { bold: true, size: 15, color: TEAL_HEX, topRule: true, before: 40, after: 180 }));
    parts.push(pXml(cfg.kicker || "INFORME TÉCNICO OFICIAL", { bold: true, size: 18, color: "475569", before: 120, after: 40 }));
    parts.push(pXml(cfg.title, { bold: true, serif: true, size: 38, color: BRAND_HEX, before: 20, after: 80 }));
    parts.push(pXml(cfg.subtitle, { size: 20, color: "334155", leftAccent: true, accentColor: TEAL_HEX, before: 20, after: 220 }));
    parts.push(tblXml(
      ["Ficha de identificación institucional", "Datos consignados"],
      cfg.rows || [],
      [3600, 5760]
    ));
    if (cfg.scopeNotice) {
      parts.push(pXml(cfg.scopeNotice, { bold: true, size: 16, color: cfg.scopeColor || "854D0E", shade: cfg.scopeShade || "FEF9C3", align: "center", before: 200, after: 80 }));
    }
    parts.push(pXml("Documento técnico 100 % editable (Microsoft Word / Google Docs / LibreOffice) generado bajo arquitectura de privacidad 0-PII y cálculo determinista verificable en somosbivec.com.", { size: 15, italic: true, color: "64748B", align: "center", before: 180, after: 40 }));
    return parts.join("");
  }

  function h2Xml(text, pageBreak) {
    var pb = pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr><w:pStyle w:val="Heading2"/>'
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

  function tblXml(headers, rows, colWidths) {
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
      + '<w:tblCellMar><w:top w:w="75" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="75" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    function mkCell(txt, w, opts) {
      opts = opts || {};
      var spanXml = opts.span && opts.span > 1 ? '<w:gridSpan w:val="' + opts.span + '"/>' : "";
      var shdXml = opts.diagHatch
        ? '<w:shd w:val="diagStripe" w:color="CBD5E1" w:fill="F8FAFC"/>'
        : (opts.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.fill + '"/>' : "");
      var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + spanXml + shdXml + '</w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="20" w:after="20"/>' + jc + '</w:pPr><w:r>'
        + '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
        + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
        + '<w:color w:val="' + (opts.color || "111827") + '"/><w:sz w:val="' + (opts.sz || 18) + '"/></w:rPr>'
        + '<w:t xml:space="preserve">' + xEsc(txt) + '</w:t></w:r></w:p></w:tc>';
    }

    var trs = [];
    trs.push("<w:tr><w:trPr><w:tblHeader/></w:trPr>" + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F1F5F9", color: BRAND_HEX, sz: 18 });
    }).join("") + "</w:tr>");

    rows.forEach(function (r) {
      if (r && r._suppressedRow) {
        var spanW = widths.slice(1).reduce(function (a, b) { return a + b; }, 0);
        trs.push("<w:tr>"
          + mkCell(r.name, widths[0], { color: "334155" })
          + mkCell(r.maskText, spanW, { span: headers.length - 1, diagHatch: true, italic: true, color: "475569", align: "center", sz: 16 })
          + "</w:tr>");
      } else {
        trs.push("<w:tr>" + r.map(function (val, i) {
          var isObj = val && typeof val === "object";
          return mkCell(isObj ? val.t : val, widths[i], isObj ? val : {});
        }).join("") + "</w:tr>");
      }
    });
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  function packageDocx(parts, title, mediaList) {
    mediaList = mediaList || [];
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

    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      + 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
      + 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      + 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'
      + parts.join("")
      + '<w:sectPr>'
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
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
      + '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
      + '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rIdSty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      + '<Relationship Id="rIdHdr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
      + '<Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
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
      { name: "word/header1.xml", content: hdrXml },
      { name: "word/footer1.xml", content: ftrXml },
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: core }
    ];
    mediaList.forEach(function (m) { entries.push({ name: "word/" + m.relTarget, content: m.bytes }); });
    return buildZip(entries);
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
  // 4. Native OpenXML .xlsx Builder (with <cols> widths + REAL Excel Formulas!)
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
    // Each cell can be string, number, or { f: "SUM(B2:B5)", v: 0 } for live Excel formulas!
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
            return '<c r="' + ref + '"' + styleAttr + '><f>' + xEsc(val.f) + '</f>' + (val.v != null ? '<v>' + xEsc(val.v) + '</v>' : '') + '</c>';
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

  function appendOrgLogo(parts, media, logoDataUrl) {
    var b = dataUrlToPngBytes(logoDataUrl);
    if (!b) return;
    media.push({ relId: "rId9", relTarget: "media/org_logo.png", bytes: b });
    parts.push(imgXml("rId9", 1600000, 560000, "Logotipo organizacional", 9));
  }

  // -------------------------------------------------------------------------
  // 5. NOM-035-STPS-2018 (México) — Numeral 7.7 (.docx), Guía I (.docx), Guía IV Política (.docx), Excel (.xlsx)
  // -------------------------------------------------------------------------
  function buildNom035Numeral77Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var guide = (res && res.guide) || opts.guide || "g2";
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
      title: "Informe de Identificación y Análisis de Factores de Riesgo Psicosocial",
      subtitle: "Instrumento aplicado: " + (res.title || ("Guía de Referencia " + guide.toUpperCase())) + " · Diagnóstico determinista DOF y Programa de Intervención (Capítulo 8)",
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
        ? "EJEMPLO ILUSTRATIVO CON DATOS SIMULADOS · NO USAR COMO INFORME REAL ANTE STPS"
        : (!isGroup ? "REPORTE INDIVIDUAL CONFIDENCIAL (AUTOEVALUACIÓN / VIGILANCIA CLÍNICA 3ER NIVEL · NUM. 5.6) · NO SUSTITUYE EL INFORME COLECTIVO NUMERAL 7.7" : ""),
      scopeColor: opts.isDemo ? "991B1B" : "854D0E",
      scopeShade: opts.isDemo ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(h2Xml("Resumen Ejecutivo e Indicadores Clave del Diagnóstico", true));
    parts.push(kpiCardsXml([
      { label: "Evaluados / Cobertura", value: evalN + " / " + popN, sub: fmtNum((evalN / Math.max(1, popN)) * 100, 1) + "% · Mín. Ec.1: " + reqSample.n, accent: BRAND_HEX },
      { label: "Calificación C_final", value: fmtNum(cFinalVal, isGroup ? 1 : 0), sub: "Máximo " + (guide === "g2" ? "184" : "288") + " pts DOF", accent: TEAL_HEX },
      { label: "Nivel de Riesgo DOF", value: (res.levelLabel || "-").toUpperCase(), sub: "Vigencia legal: 2 años", accent: res.color || BRAND_HEX, valColor: res.color || BRAND_HEX },
      { label: "Dominios en Alto/M.Alto", value: String(highDomCount) + " / " + (res.domains ? res.domains.length : 0), sub: "Entrevistas PEC: " + pecN + " trab.", accent: highDomCount > 0 ? "DC2626" : TEAL_HEX, valColor: highDomCount > 0 ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml("Introducción y Marco Legal: El presente informe técnico documenta los resultados de la identificación y análisis de factores de riesgo psicosocial" + (guide === "g3" ? " y evaluación del entorno organizacional" : "") + " en " + cleanVal(org.name, "el centro de trabajo evaluado") + ", en cumplimiento de la Ley Federal del Trabajo (Arts. 132 y 994 fracc. V), el Reglamento Federal de Seguridad y Salud en el Trabajo (RFSST) y la Norma Oficial Mexicana NOM-035-STPS-2018 (DOF, 23 de octubre de 2018), bajo estricta confidencialidad de datos (LFPDPPP).", { before: 80, after: 80 }));

    parts.push(h2Xml("a) Datos del centro de trabajo"));
    parts.push(tblXml(
      ["Campo obligatorio (Numeral 7.7)", "Información registrada"],
      [
        ["Nombre, denominación o razón social", cleanVal(org.name, "Por consignar antes de firma")],
        ["RFC (opcional en archivo interno)", cleanVal(org.rfc, "Opcional")],
        ["Domicilio del centro de trabajo", cleanVal(org.address, "Por consignar antes de firma")],
        ["Actividad económica principal", cleanVal(org.activity, "Por consignar antes de firma")],
        ["Plantilla total (N) / Muestra Ecuación 1 / Evaluados (n)", popN + " trab. / Mínimo exigido: " + reqSample.n + " / Evaluados: " + evalN + " (" + fmtNum((evalN / Math.max(1, popN)) * 100, 1) + " %)"],
        ["Referencia de entrevistas en inspección STPS (PEC Cap. 10 Tabla 1)", pecN + " trabajador(es) entrevistables aleatoriamente"]
      ],
      [3800, 5560]
    ));

    parts.push(h2Xml("b) Objetivo"));
    parts.push(pXml("Identificar y analizar los factores de riesgo psicosocial" + (guide === "g3" ? " y evaluar el entorno organizacional" : "") + " en el centro de trabajo conforme a la NOM-035-STPS-2018 (DOF, 23 de octubre de 2018), determinando niveles de riesgo por calificación final, categoría, dominio y área para fundamentar el Programa de Intervención (Capítulo 8)."));

    parts.push(h2Xml("c) Principales actividades realizadas en el centro de trabajo"));
    parts.push(pXml(cleanVal(org.activitiesDesc, "Actividades operativas, administrativas, técnicas y de atención conforme al giro económico declarado por el centro de trabajo.")));

    parts.push(h2Xml("d) Método utilizado (Numerales 7.2, 7.4 y 7.5)"));
    var sampleTxt = guide === "g3"
      ? "Aplicación de la Guía de Referencia III (72 reactivos, 5 categorías y 10 dominios) con verificación muestral mediante Ecuación 1 (numeral 7.2: N = " + popN + " → muestra mínima n = " + reqSample.n + ", 95 % confianza y 5 % margen de error)."
      : "Aplicación censal (100 % de la plantilla) de la Guía de Referencia II (46 reactivos, 4 categorías y 8 dominios) conforme al numeral 7.1 inciso a).";
    parts.push(pXml(sampleTxt + " Calificación determinista oficial DOF (inversión exacta de reactivos positivos/negativos y filtros condicionales de atención a clientes y jefatura), captura anónima (0 PII) y protección estadística por área (supresión primaria y secundaria anti-sustracción para n < 5)."));
    if (isGroup && res.flaggedCount != null) {
      parts.push(pXml("Control de calidad de respuestas (LongString / IRV): " + (res.n - res.flaggedCount) + " protocolos sin alertas de respuesta uniforme; " + res.flaggedCount + " marcado(s) para revisión técnica.", { size: 17, color: "475569" }));
    }

    parts.push(h2Xml("e) Resultados obtenidos"));
    parts.push(pXml("Calificación final del cuestionario (C_final): " + fmtNum(cFinalVal, isGroup ? 2 : 0) + " puntos — Nivel de riesgo: " + (res.levelLabel || "").toUpperCase(), { bold: true, size: 22, color: BRAND_HEX, shade: "F8FAFC", before: 60, after: 100 }));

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
        var dcx = 5600000, dcy = Math.round(dcx * (distPng.h / distPng.w));
        parts.push(imgXml("rId11", dcx, dcy, "Distribución 5 niveles NOM-035", 2));
      }
    }
    if (res.domains && res.domains.length) {
      var specD = (root.BivecNOM035 && (guide === "g2" ? root.BivecNOM035.G2_SPEC : root.BivecNOM035.G3_SPEC)) || null;
      var sortedD = res.domains.slice().sort(function (a, b) {
        return isGroup ? (b.highRiskPct - a.highRiskPct || b.mean - a.mean) : ((b.score / Math.max(1, b.max)) - (a.score / Math.max(1, a.max)));
      });
      var chartPng = renderHorizBarsPng("NOM-035-STPS-2018 · Dominios Priorizados (mayor a menor riesgo)", sortedD.map(function (d) {
        var sp = specD && specD.domains ? specD.domains.find(function (x) { return x.id === d.id; }) : null;
        var maxV = d.max || (sp ? sp.items.length * 4 : 40);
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
        var cx = 5600000, cy = Math.round(cx * (chartPng.h / chartPng.w));
        parts.push(imgXml("rId10", cx, cy, "Gráfico de dominios NOM-035-STPS-2018", 1));
      }
    }

    if (res.categories && res.categories.length) {
      parts.push(pXml("Resultados por Categoría", { bold: true, size: 20, before: 80, after: 40 }));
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
      parts.push(pXml("Resultados por Dominio", { bold: true, size: 20, before: 120, after: 40 }));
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

    if (isGroup && res.areas && res.areas.length) {
      parts.push(pXml("Desglose por Área (confidencialidad n >= 5 y supresión anti-sustracción)", { bold: true, size: 20, before: 120, after: 40 }));
      parts.push(tblXml(
        ["Área / Departamento", "n", "Promedio C_final", "Nivel", "% Alto / Muy alto"],
        res.areas.map(function (a) {
          if (a.suppressed) {
            return { _suppressedRow: true, name: a.area, maskText: a.note || "Protegido por confidencialidad (n < 5)" };
          }
          return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.mean, 2), align: "right" }, Object.assign({ t: a.levelLabel, align: "center" }, levelCellStyle(a.levelLabel)), { t: fmtNum(a.highRiskPct, 1) + " %", align: "right" }];
        }),
        [3000, 900, 1760, 1900, 1800]
      ));
    }

    if (isGroup && res.distribution) {
      parts.push(pXml("Distribución porcentual del personal por nivel de riesgo global (5 niveles STPS)", { bold: true, size: 20, before: 80, after: 40 }));
      var distRows = [
        ["Nulo o despreciable", String(res.distribution.nulo || 0), fmtNum(((res.distribution.nulo || 0) / res.n) * 100, 1) + " %"],
        ["Bajo", String(res.distribution.bajo || 0), fmtNum(((res.distribution.bajo || 0) / res.n) * 100, 1) + " %"],
        ["Medio", String(res.distribution.medio || 0), fmtNum(((res.distribution.medio || 0) / res.n) * 100, 1) + " %"],
        ["Alto", String(res.distribution.alto || 0), fmtNum(((res.distribution.alto || 0) / res.n) * 100, 1) + " %"],
        ["Muy alto", String(res.distribution.muy_alto || 0), fmtNum(((res.distribution.muy_alto || 0) / res.n) * 100, 1) + " %"]
      ];
      parts.push(tblXml(["Nivel de riesgo DOF", "Trabajadores (n)", "Porcentaje (%)"], distRows, [4400, 2460, 2500]));
    }

    if (res.topItems && res.topItems.length) {
      parts.push(pXml("Focos operativos: Top reactivos de mayor tensión (agregado 0-PII)", { bold: true, size: 20, before: 120, after: 40 }));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial DOF", "Dominio", "Promedio", "% Alto"] : ["#", "Reactivo oficial DOF", "Dominio", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.domain, { t: fmtNum(it.meanPts, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right" }]
            : [String(it.n), it.text, it.domain, { t: String(it.points) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [600, 4460, 1900, 1200, 1200] : [600, 5060, 2400, 1300]
      ));
    }

    parts.push(h2Xml("f) Conclusiones y Diagnóstico Técnico por Dominio"));
    var critDoms = (res.domains || []).filter(function (d) { return d.level === "alto" || d.level === "muy_alto" || d.level === "medio"; });
    if (critDoms.length) {
      parts.push(pXml("Se identifican " + critDoms.length + " dominio(s) en nivel Medio, Alto o Muy alto que activan medidas obligatorias del Capítulo 8. Nota normativa: la NOM-035 no impone multas por obtener riesgo alto; la obligación legal es documentar y ejecutar el Programa de Intervención (Numerales 8.4 y 8.5).", { before: 40, after: 60 }));
      critDoms.forEach(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name];
        parts.push(pXml("• " + d.name + " [" + d.levelLabel + "]: " + (pb ? pb.interp : "Requiere seguimiento organizacional y revisión de procesos."), { size: 18, color: "1E293B", before: 20, after: 40 }));
      });
    } else {
      parts.push(pXml("Todos los dominios evaluados se ubicaron en nivel Nulo o Bajo. Mantener la difusión periódica de la Política de Prevención (Guía IV), la operación confidencial del Buzón de Quejas y la evidencia documental vigente por 2 años (Numeral 7.9)."));
    }

    parts.push(h2Xml("g) Recomendaciones y Programa de Intervención (Numerales 8.4 y 8.5 · Tablas 4 y 7 DOF)", true));
    parts.push(pXml("Criterio oficial DOF para nivel " + (res.levelLabel || "") + ": " + (res.action || ""), { bold: true, size: 18, shade: "F8FAFC", before: 30, after: 80 }));
    parts.push(tblXml(
      ["Dominio (8.4 a)", "Nivel (8.5)", "Acciones concretas de intervención (8.4 b, e)", "Evidencia PEC Cap. 10 (8.4 d)", "Plazo / Resp."],
      (critDoms.length ? critDoms : (res.domains || []).slice(0, 3)).map(function (d) {
        var pb = NOM035_DOMAIN_PLAYBOOK[d.name] || {};
        var isMA = d.level === "muy_alto", isA = d.level === "alto";
        var lvl85 = isMA ? "3er Nivel (Clínico) + 2do + 1ro" : (isA ? "2do Nivel (Grupal) + 1ro" : "1er Nivel (Organizacional)");
        var actTxt = isMA
          ? ("1ro: " + (pb.n1 || "") + " | 2do: " + (pb.n2 || "") + " | 3ro: " + (pb.n3 || ""))
          : (isA ? ("1ro: " + (pb.n1 || "") + " | 2do: " + (pb.n2 || "")) : (pb.n1 || "Mantener prácticas preventivas y difusión."));
        return [
          d.name + " (" + d.levelLabel + ")",
          lvl85,
          actTxt,
          pb.evid || "Listas de asistencia, minutas y re-evaluación.",
          (isMA ? "0–30 días" : (isA ? "30–60 días" : "60–90 días")) + " · " + cleanVal(org.evaluator, "RH / Dir.")
        ];
      }),
      [1500, 1260, 3300, 2100, 1200]
    ));

    parts.push(h2Xml("h) Datos del responsable de la evaluación"));
    parts.push(tblXml(
      ["Nombre completo del responsable", "Cédula profesional / Cargo", "Firma"],
      [[cleanVal(org.evaluator, "Por consignar"), cleanVal(org.cedula, "Por consignar"), "________________________"]],
      [3400, 3200, 2760]
    ));
    parts.push(pXml("Aviso de rigor normativo: La STPS no certifica empresas ni avala software externo en la NOM-035. El cumplimiento se acredita mediante evidencias documentales, registros y entrevistas (PEC Cap. 10; multas por omisión: 250 a 5.000 UMAs 2026 = $29.327,50 a $586.550,00 MXN). Conservar este informe a disposición de los trabajadores (Numeral 7.8).", { size: 16, italic: true, color: "475569", before: 120, after: 40 }));

    appendAuditBlock(parts, opts.audit);
    return packageDocx(parts, "Informe NOM-035 Numeral 7.7 - BIVEC Open Lab", media);
  }

  // NOM-035 Guía I (ATS) Confidencial + Auditoría 20 Ítems + Carta de Canalización Clínica
  function buildNom035Guia1Docx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [], media = [];
    appendOrgLogo(parts, media, org.logo);
    parts.push(pXml("CONFIDENCIAL · DATOS SENSIBLES DE SALUD (LFPDPPP / NOM-004-SSA3-2012) · ACCESO RESTRINGIDO", { bold: true, size: 15, color: "991B1B", shade: "FEE2E2", align: "center", before: 0, after: 80 }));
    parts.push(pXml("Dictamen Clínico de Tamizaje · Guía de Referencia I (ATS)", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 20, after: 40 }));
    parts.push(pXml("NOM-035-STPS-2018 (Numerales 5.5, 5.6 y 8.5) | Centro de trabajo: " + cleanVal(org.name, "Por consignar") + " | Folio: " + cleanVal(org.folio, "IND-ATS") + " | Fecha: " + dateStr, { size: 17, color: "475569", before: 0, after: 100 }));

    parts.push(kpiCardsXml([
      { label: "Folio / Fecha", value: cleanVal(org.folio, "IND-ATS"), sub: dateStr, accent: BRAND_HEX },
      { label: "Exposición Secc. I", value: res.sections.I + " / 6", sub: res.sections.I >= 1 ? "Confirmada (cont. II–IV)" : "Sin exposición", accent: res.sections.I >= 1 ? "DC2626" : TEAL_HEX },
      { label: "Umbrales Activados", value: String((res.triggers && res.triggers.length) || 0), sub: "II>=1 · III>=3 · IV>=2", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX },
      { label: "Dictamen Num. 5.5", value: res.requiresClinicalReferral ? "CANALIZAR" : "SIN CANALIZ.", sub: res.requiresClinicalReferral ? "Valoración clínica" : "Seguimiento preventivo", accent: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX, valColor: res.requiresClinicalReferral ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml(res.summary, { size: 18, color: "1E293B", shade: "F8FAFC", before: 60, after: 100 }));

    var g1Png = renderHorizBarsPng("Guía I (ATS) · Respuestas 'Sí' vs. Umbral Clínico Oficial DOF (línea roja)", [
      { label: "Sección I · Evento traumático (corte ≥ 1)", value: res.sections.I, max: 6, cutRatio: 1 / 6, color: res.sections.I >= 1 ? "#DC2626" : "#0F766E", badge: res.sections.I + " / 6" },
      { label: "Sección II · Recuerdos persistentes (≥ 1)", value: res.sections.II, max: 2, cutRatio: 1 / 2, color: (!res.stoppedEarly && res.sections.II >= 1) ? "#DC2626" : "#0F766E", badge: res.sections.II + " / 2" },
      { label: "Sección III · Evitación (corte ≥ 3)", value: res.sections.III, max: 7, cutRatio: 3 / 7, color: (!res.stoppedEarly && res.sections.III >= 3) ? "#DC2626" : "#0F766E", badge: res.sections.III + " / 7" },
      { label: "Sección IV · Afectación (DOF exacto ≥ 2)", value: res.sections.IV, max: 5, cutRatio: 2 / 5, color: (!res.stoppedEarly && res.sections.IV >= 2) ? "#DC2626" : "#0F766E", badge: res.sections.IV + " / 5" }
    ]);
    if (g1Png) {
      media.push({ relId: "rId10", relTarget: "media/chart_nom035_g1.png", bytes: g1Png.bytes });
      var g1cx = 5600000, g1cy = Math.round(g1cx * (g1Png.h / g1Png.w));
      parts.push(imgXml("rId10", g1cx, g1cy, "Gráfico de umbrales Guía I ATS", 1));
    }

    parts.push(h2Xml("1. Resumen cuantitativo por Sección Oficial DOF"));
    parts.push(tblXml(
      ["Sección oficial DOF", "Marcados 'Sí'", "Umbral clínico DOF", "Estado"],
      [
        ["I. Acontecimiento traumático severo (6 ítems)", res.sections.I + " / 6", ">= 1 activa Secc. II–IV", { t: res.sections.I >= 1 ? "Exposición confirmada" : "Sin exposición", bold: true }],
        ["II. Recuerdos persistentes (2 ítems)", res.sections.II + " / 2", ">= 1 'Sí'", { t: (!res.stoppedEarly && res.sections.II >= 1) ? "UMBRAL SUPERADO" : "Bajo umbral", bold: (!res.stoppedEarly && res.sections.II >= 1), color: (!res.stoppedEarly && res.sections.II >= 1) ? "991B1B" : "334155" }],
        ["III. Esfuerzo por evitar circunstancias (7 ítems)", res.sections.III + " / 7", ">= 3 'Sí'", { t: (!res.stoppedEarly && res.sections.III >= 3) ? "UMBRAL SUPERADO" : "Bajo umbral", bold: (!res.stoppedEarly && res.sections.III >= 3), color: (!res.stoppedEarly && res.sections.III >= 3) ? "991B1B" : "334155" }],
        ["IV. Afectación último mes (5 ítems)", res.sections.IV + " / 5", ">= 2 'Sí' (exacto DOF)", { t: (!res.stoppedEarly && res.sections.IV >= 2) ? "UMBRAL SUPERADO" : "Bajo umbral", bold: (!res.stoppedEarly && res.sections.IV >= 2), color: (!res.stoppedEarly && res.sections.IV >= 2) ? "991B1B" : "334155" }]
      ],
      [3300, 1300, 2360, 2400]
    ));

    if (res.itemized && res.itemized.length) {
      parts.push(h2Xml("2. Auditoría completa de los 20 reactivos oficiales (uso médico/psicológico)"));
      parts.push(tblXml(
        ["Secc.", "#", "Reactivo oficial NOM-035 Guía I", "Resp."],
        res.itemized.map(function (it) {
          return [
            it.section,
            String(it.n),
            it.text,
            { t: it.yes ? "SÍ" : "No", bold: it.yes, color: it.yes ? "991B1B" : "64748B", align: "center" }
          ];
        }),
        [800, 600, 6860, 1100]
      ));
    }

    parts.push(pXml("Nota clínica: La Guía de Referencia I constituye un instrumento oficial de tamizaje preventivo, NO un diagnóstico psiquiátrico de TEPT. El resguardo de este documento corresponde exclusivamente al servicio médico/psicológico o responsable designado bajo secreto profesional (LFPDPPP).", { size: 16, italic: true, color: "475569", before: 80, after: 40 }));

    // Detachable Official Referral Letter (Page Break)
    parts.push(h2Xml("OFICIO / CARTA DE CANALIZACIÓN CLÍNICA (ACUSE STPS · NUMERAL 5.5)", true));
    parts.push(pXml("Lugar y fecha: " + cleanVal(org.address, "_______________________") + ", a " + dateStr, { align: "right", size: 18, before: 20, after: 80 }));
    parts.push(pXml("A QUIEN CORRESPONDA · SERVICIO MÉDICO / PSICOLÓGICO (IMSS / ISSSTE / INSTITUCIÓN DE SALUD):", { bold: true, size: 18, color: BRAND_HEX, before: 40, after: 60 }));
    parts.push(pXml("En cumplimiento de los Numerales 5.5, 5.6 y 8.5 de la Norma Oficial Mexicana NOM-035-STPS-2018 (Factores de riesgo psicosocial en el trabajo), por medio del presente se canaliza de manera confidencial al trabajador cuyos datos constan abajo, tras haber resultado positivo en el tamizaje oficial de la Guía de Referencia I (Acontecimiento Traumático Severo, folio " + cleanVal(org.folio, "IND-ATS") + "), solicitando su valoración médica y/o psicológica correspondiente."));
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
      ["Responsable / Médico / RH que canaliza", "Acuse de recibido del trabajador (confidencial)"],
      [[cleanVal(org.evaluator, "Nombre, cargo y firma") + "\n\n_____________________________", "Recibí orientación y canalización voluntaria.\nNombre, firma y fecha:\n\n_____________________________"]],
      [4680, 4680]
    ));

    return packageDocx(parts, "Dictamen y Carta Canalizacion Guia I ATS NOM-035 - BIVEC", media);
  }

  // NOM-035 Guía IV Política de Prevención + Acuse de Difusión + Protocolo Buzón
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
    var clauses = [
      "1. Favorecer un entorno organizacional favorable en el que se promueva el sentido de pertenencia, la formación adecuada, la definición precisa de responsabilidades y la participación proactiva.",
      "2. Prevenir y erradicar toda forma de violencia laboral (acoso psicológico, hostigamiento y malos tratos) mediante la actuación objetiva, confidencial y sin represalias ante cualquier queja o denuncia.",
      "3. Mantener mecanismos seguros y confidenciales para la recepción de quejas y denuncias por prácticas opuestas al entorno organizacional favorable y violencia laboral a través de: " + buzon + ".",
      "4. Realizar los procesos de sensibilización, difusión e identificación de factores de riesgo psicosocial conforme a la NOM-035-STPS-2018 y aplicar las medidas de intervención necesarias.",
      "5. Respetar los derechos laborales, la igualdad de oportunidades y el equilibrio entre la relación trabajo-familia de todo el personal."
    ];
    clauses.forEach(function (c) { parts.push(pXml(c, { before: 30, after: 60 })); });
    parts.push(pXml("Firma del Representante Legal / Dirección: ____________________________   Fecha: " + dateStr, { bold: true, before: 160, after: 120 }));

    parts.push(h2Xml("Constancia de Difusión y Acuse de Recibo (Evidencia PEC Cap. 10)", true));
    parts.push(pXml("Los abajo firmantes hacemos constar que recibimos y conocemos la Política de Prevención de Riesgos Psicosociales de " + name + ", así como el mecanismo confidencial de Buzón de Quejas y Denuncias (" + buzon + ")."));
    parts.push(tblXml(
      ["#", "Nombre completo del trabajador", "Área / Puesto", "Fecha", "Firma de enterado"],
      Array.from({ length: 12 }, function (_, i) { return [String(i + 1), "", "", "", ""]; }),
      [600, 3360, 2200, 1200, 2000]
    ));
    return packageDocx(parts, "Politica Prevencion NOM-035 Guia IV y Acuse - BIVEC", []);
  }

  function buildNom035Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.cFinalMean != null);
    var sheets = [
      {
        name: "Resumen_NOM035",
        colWidths: [34, 52],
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
        colWidths: [14, 42, 14, 20, 18],
        rows: [["Tipo", "Nombre", isGroup ? "Promedio" : "Puntaje", "Nivel de riesgo", isGroup ? "% Alto/Muy alto" : "Máximo"]]
          .concat((res.categories || []).map(function (c) { return ["Categoría", c.name, isGroup ? c.mean : c.score, c.levelLabel, isGroup ? c.highRiskPct : c.max]; }))
          .concat((res.domains || []).map(function (d) { return ["Dominio", d.name, isGroup ? d.mean : d.score, d.levelLabel, isGroup ? d.highRiskPct : d.max]; }))
      }
    ];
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
    if (opts.rawRows && opts.rawRows.length) {
      var len = res.guide === "g2" ? 46 : 72;
      var hdr = ["ID_Anonimo", "Area", "C_final", "Nivel"].concat(Array.from({ length: len }, function (_, i) { return "q" + (i + 1); }));
      var rData = [hdr].concat(opts.rawRows.map(function (rr, idx) {
        var row = ["P" + (idx + 1), rr.area || "General", rr.cFinal != null ? rr.cFinal : "", rr.levelLabel || ""];
        for (var k = 1; k <= len; k++) row.push(rr.responses && rr.responses[k] != null ? rr.responses[k] : "");
        return row;
      }));
      sheets.push({ name: "Matriz_Cruda_SPSS", rows: rData });
    }
    return buildXlsx(sheets);
  }

  // REAL Macro-Free Formula-Driven Excel Template for NOM-035 (Guía II or III)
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
      var formula = isDir
        ? 'IF(ISNUMBER(D' + r + '),D' + r + ',0)'
        : 'IF(ISNUMBER(D' + r + '),4-D' + r + ',0)';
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
  // 6. MDT-58 (Ecuador · 2026) — Informe Técnico (.docx), Plan SUT 3 Niveles (.docx), Excel (.xlsx)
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
      kicker: "REPÚBLICA DEL ECUADOR · SISTEMA DE GESTIÓN DE SEGURIDAD Y SALUD EN EL TRABAJO (SUT 2026)",
      title: "Informe Técnico de Evaluación de Factores de Riesgo Psicosocial",
      subtitle: "Aplicación del Cuestionario Oficial del Ministerio del Trabajo (MDT-58 · 8 Dimensiones) conforme al Decreto Ejecutivo 255, AM MDT-2024-196 (Anexo 3), AM MDT-2025-102/186 y AM MSP 00004-2026 (SISAT)",
      rows: [
        ["Razón social / Institución", cleanVal(org.name, "Por consignar antes de firma")],
        ["RUC / Ciudad y centro de trabajo", cleanVal(org.ruc, "Por consignar") + " · " + cleanVal(org.city, "Por consignar")],
        ["Nómina IESS / Evaluados / Cobertura SUT", nominaN + " trab. / " + evalN + " evaluados (" + fmtNum(covPct, 1) + " %)"],
        ["Resultado Global MDT-58 (58–232)", Object.assign({ t: fmtNum(gScore, isGroup ? 2 : 0) + " pts · " + gBand.label.toUpperCase() }, levelCellStyle(gBand.label))],
        ["Alertas Protocolo PEDVAL (Dimensión 8)", pedCount > 0 ? { t: pedCount + " subdimensión(es) con alerta · Activar PEDVAL", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Sin alertas críticas (seguimiento preventivo)", fill: "DCFCE7", color: "166534", bold: true }],
        ["Especialista / Psicólogo evaluador", cleanVal(org.psychologist, "Por consignar (Registro SENESCYT)")],
        ["Fecha de emisión y vigencia SUT", dateStr + " · Vigencia anual: 12 meses"]
      ],
      scopeNotice: opts.isDemo
        ? "EJEMPLO ILUSTRATIVO CON DATOS SIMULADOS · NO SUBIR AL SUT COMO DIAGNÓSTICO REAL"
        : (!isGroup ? "EVALUACIÓN INDIVIDUAL CONFIDENCIAL (LOPDP / SISAT MSP 00004-2026) · PARA REGISTRO SUT SE REQUIERE DIAGNÓSTICO COLECTIVO ANÓNIMO" : ""),
      scopeColor: opts.isDemo ? "991B1B" : "854D0E",
      scopeShade: opts.isDemo ? "FEE2E2" : "FEF9C3"
    }));

    parts.push(h2Xml("1. Introducción, Antecedentes y Objetivos", true));
    parts.push(pXml("Introducción y antecedentes: El presente informe técnico expone los resultados de la evaluación de factores de riesgo psicosocial aplicada en " + cleanVal(org.name, "la organización evaluada") + " (" + cleanVal(org.city, "Ecuador") + "), mediante el Cuestionario Oficial de 58 ítems del Ministerio del Trabajo del Ecuador (MDT-58), con el propósito de diagnosticar el nivel de exposición laboral, alimentar la Matriz de Identificación de Peligros y Evaluación de Riesgos (IPER · D.E. 255) y fundamentar el Programa de Prevención de Riesgos Psicosociales para su registro anual en el Sistema Único de Trabajo (SUT)."));
    parts.push(pXml("Objetivo general: Identificar, medir y analizar los factores de riesgo psicosocial en las ocho dimensiones oficiales del entorno laboral para diseñar medidas preventivas primarias, secundarias y terciarias orientadas a proteger la salud mental, seguridad y bienestar del personal.", { before: 40, after: 40 }));
    parts.push(pXml("Objetivos específicos: (1) Aplicar el Cuestionario Oficial MDT-58 garantizando anonimato absoluto y protección de datos sensibles conforme a la LOPDP; (2) Clasificar el nivel de riesgo global, por dimensiones, subdimensiones de Dimensión 8 (acoso discriminatorio, laboral y sexual) y áreas con n >= 5; y (3) Establecer un Plan de Acción anual verificable alineado al Anexo 3 del AM MDT-2024-196 y al Protocolo PEDVAL.", { before: 20, after: 80 }));

    parts.push(h2Xml("2. Marco Legal y Normativo Vigente (Ecuador · 2026)"));
    parts.push(tblXml(
      ["Cuerpo normativo vigente", "Disposición aplicable al diagnóstico psicosocial"],
      [
        ["Constitución del Ecuador (Art. 326 num. 5) y Código del Trabajo (Art. 410)", "Derecho a desarrollar labores en un ambiente adecuado y propicio que garantice salud, integridad y bienestar."],
        ["Decisión 584 de la CAN (Instrumento Andino SST) y Decreto Ejecutivo 255 (2024)", "Reglamento de Seguridad y Salud en el Trabajo: integración obligatoria del riesgo psicosocial en la Matriz IPER."],
        ["Acuerdo Ministerial MDT-2024-196 (Art. 19 y Anexo 3 · SUT)", "Registro anual obligatorio del Programa de Prevención de Riesgos Psicosociales en 3 niveles e indicadores de Ejecución y Cobertura."],
        ["Acuerdos MDT-2025-102 y MDT-2025-186 (Derogan expresamente MDT-2017-0082)", "Protocolo PEDVAL contra discriminación, violencia y acoso laboral (obligatorio en SUT desde 10 trab.; controles desde 31 jul 2026)."],
        ["Sentencia Corte Constitucional 99-22-IN/26 y AM MSP 00004-2026 (SISAT)", "Un solo acto grave configura acoso laboral; salud mental integrada obligatoriamente a la vigilancia ocupacional SISAT."],
        ["LOPDP y Resoluciones SPDP-SPD-2026-0055-R / 0040-R", "Encuestas psicosociales son datos sensibles: aplicación 0-PII sin nombres/cédulas y supresión estadística para áreas con n < 5."]
      ],
      [3400, 5960]
    ));

    parts.push(h2Xml("3. Metodología, Datos Organizacionales e Indicadores SUT", true));
    parts.push(kpiCardsXml([
      { label: "Cobertura SUT", value: fmtNum(covPct, 1) + " %", sub: evalN + " de " + nominaN + " trab. (Meta 100%)", accent: BRAND_HEX },
      { label: "Puntaje Global MDT-58", value: fmtNum(gScore, isGroup ? 1 : 0) + " / 232", sub: "Escala protectora (mayor = mejor)", accent: TEAL_HEX },
      { label: "Clasificación MDT", value: gBand.label.toUpperCase(), sub: "Vigencia SUT: 12 meses", accent: gBand.color || BRAND_HEX, valColor: gBand.color || BRAND_HEX },
      { label: "Alertas PEDVAL (D8)", value: String(pedCount) + " / 3", sub: pedCount > 0 ? "Activar MDT-2025-102" : "Preventivo", accent: pedCount > 0 ? "DC2626" : TEAL_HEX, valColor: pedCount > 0 ? "DC2626" : TEAL_HEX }
    ]));
    parts.push(pXml("Diseño metodológico: Estudio cuantitativo transversal de alcance descriptivo aplicado mediante el Cuestionario Oficial MDT-58 (58 ítems en escala Likert protectora de 4 puntos: 4 = Completamente de acuerdo, 3 = Parcialmente de acuerdo, 2 = Poco de acuerdo, 1 = En desacuerdo). Se aseguró la confidencialidad mediante arquitectura 0-PII (cero nombres, cédulas o correos), control automático de consistencia (LongString / IRV) y supresión primaria y secundaria anti-sustracción para áreas menores a 5 personas.", { before: 60, after: 80 }));

    parts.push(tblXml(
      ["Campo obligatorio SUT / IESS", "Información registrada"],
      [
        ["Razón social / Institución", cleanVal(org.name, "Por consignar antes de firma")],
        ["RUC", cleanVal(org.ruc, "Por consignar")],
        ["Ciudad / Centro de trabajo", cleanVal(org.city, "Por consignar")],
        ["Nómina declarada / Evaluados (n)", nominaN + " trabajadores / " + evalN + " evaluados"],
        ["Indicador SUT · Cobertura (%)", fmtNum(covPct, 1) + " % (Meta MDT: 100 % del centro de trabajo; vigencia: 12 meses)"],
        ["Privacidad y datos sensibles (LOPDP)", "Arquitectura 0-PII (sin nombres, cédulas ni correos) + supresión por área (n < 5) y anti-sustracción"]
      ],
      [3600, 5760]
    ));

    parts.push(h2Xml("4. Resultado global (Cuestionario Oficial MDT-58)"));
    parts.push(pXml("Puntaje global: " + fmtNum(gScore, isGroup ? 2 : 0) + " / 232 puntos — Clasificación: " + gBand.label.toUpperCase() + (isGroup ? (" (Alto: " + fmtNum(res.global.pctAlto, 1) + " % | Medio: " + fmtNum(res.global.pctMedio, 1) + " % | Bajo: " + fmtNum(res.global.pctBajo, 1) + " %)") : ""), { bold: true, size: 21, color: BRAND_HEX, shade: "F8FAFC", before: 60, after: 80 }));
    parts.push(pXml("Escala oficial protectora MDT (4 = Completamente de acuerdo → menor riesgo; 1 = En desacuerdo → mayor riesgo): Riesgo Alto (58–116), Riesgo Medio (117–174), Riesgo Bajo (175–232).", { size: 17, color: "475569" }));
    if (isGroup && res.flaggedCount != null) {
      parts.push(pXml("Control de calidad de respuesta (LongString / IRV): " + (res.n - res.flaggedCount) + " protocolos sin alertas de uniformidad; " + res.flaggedCount + " marcado(s) para revisión técnica.", { size: 17, color: "475569" }));
    }

    if (isGroup) {
      var mDistPng = renderStackedBarPng("Distribución del Personal por Nivel de Riesgo Global (MDT-58 · 3 niveles)", [
        { label: "Riesgo Bajo", pct: res.global.pctBajo, color: "#0F766E" },
        { label: "Riesgo Medio", pct: res.global.pctMedio, color: "#D97706" },
        { label: "Riesgo Alto", pct: res.global.pctAlto, color: "#DC2626" }
      ]);
      if (mDistPng) {
        media.push({ relId: "rId11", relTarget: "media/chart_mdt58_dist.png", bytes: mDistPng.bytes });
        var mdcx = 5600000, mdcy = Math.round(mdcx * (mDistPng.h / mDistPng.w));
        parts.push(imgXml("rId11", mdcx, mdcy, "Distribución 3 niveles MDT-58", 2));
      }
    }
    var sortedDims = (res.dimensions || []).slice().sort(function (a, b) {
      return isGroup ? (b.pctAlto - a.pctAlto || (a.avg / a.max) - (b.avg / b.max)) : ((a.score / a.max) - (b.score / b.max));
    });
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
      var cx = 5600000, cy = Math.round(cx * (chartPng.h / chartPng.w));
      parts.push(imgXml("rId10", cx, cy, "Gráfico 8 dimensiones MDT-58 Ecuador", 1));
    }

    parts.push(h2Xml("5. Resultados por las 8 Dimensiones Oficiales MDT (Insumo Matriz IPER · D.E. 255)"));
    parts.push(tblXml(
      isGroup ? ["Dimensión MDT", "Promedio", "Máx.", "Nivel", "% Alto"] : ["Dimensión MDT", "Puntaje", "Máx.", "Nivel"],
      res.dimensions.map(function (d) {
        var stM = Object.assign({ t: d.band.label, align: "center" }, levelCellStyle(d.band.label));
        return isGroup
          ? [d.code + ". " + d.name, { t: fmtNum(d.avg, 2), align: "right" }, { t: String(d.max), align: "right" }, stM, { t: fmtNum(d.pctAlto, 1) + " %", align: "right" }]
          : [d.code + ". " + d.name, { t: String(d.score), align: "right" }, { t: String(d.max), align: "right" }, stM];
      }),
      isGroup ? [3960, 1200, 900, 1900, 1400] : [4960, 1300, 1100, 2000]
    ));

    parts.push(h2Xml("6. Bloque PEDVAL · Subdimensiones de Dimensión 8 (AM MDT-2025-102 / MDT-2025-186)"));
    parts.push(tblXml(
      isGroup ? ["Subdimensión (D8)", "Promedio", "Nivel", "Protocolo PEDVAL"] : ["Subdimensión (D8)", "Puntaje", "Nivel", "Protocolo PEDVAL"],
      res.subdimensionsD8.map(function (sd) {
        var stS = Object.assign({ t: sd.band.label, align: "center" }, levelCellStyle(sd.band.label));
        return [
          sd.name,
          { t: isGroup ? fmtNum(sd.avg, 2) : String(sd.score), align: "right" },
          stS,
          sd.protocolAlert ? { t: "ACTIVAR PROTOCOLO PEDVAL", fill: "FEE2E2", color: "991B1B", bold: true } : { t: "Seguimiento preventivo", color: "475569" }
        ];
      }),
      [3560, 1200, 1900, 2700]
    ));

    parts.push(pXml("Nota jurídica 2026 (Sentencia Corte Constitucional 99-22-IN/26 y AM MDT-2025-102): Un solo acto grave de acoso o discriminación activa la obligación de atención inmediata mediante el Protocolo PEDVAL.", { size: 16, italic: true, color: "991B1B", before: 40, after: 80 }));

    if (res.topItems && res.topItems.length) {
      parts.push(h2Xml("6B. Top reactivos de mayor riesgo (puntajes más bajos en escala protectora 1–4)"));
      parts.push(tblXml(
        isGroup ? ["#", "Reactivo oficial MDT-58", "Dimensión", "Promedio", "% Desfav."] : ["#", "Reactivo oficial MDT-58", "Dimensión", "Puntaje"],
        res.topItems.map(function (it) {
          return isGroup
            ? [String(it.n), it.text, it.dimName, { t: fmtNum(it.meanScore, 2), align: "right" }, { t: fmtNum(it.unfavPct, 1) + " %", align: "right" }]
            : [String(it.n), it.text, it.dimName, { t: String(it.score) + " / 4", align: "right", bold: true }];
        }),
        isGroup ? [600, 4460, 1900, 1200, 1200] : [600, 5060, 2400, 1300]
      ));
    }

    if (isGroup && ((res.areas && res.areas.length) || (res.suppressedAreas && res.suppressedAreas.length))) {
      parts.push(h2Xml("7. Resultados por Área para Matriz IPER (Confidencialidad LOPDP n >= 5)"));
      var areaRows = (res.areas || []).map(function (a) {
        return [a.area, { t: String(a.n), align: "right" }, { t: fmtNum(a.avg, 2), align: "right" }, Object.assign({ t: a.band.label, align: "center" }, levelCellStyle(a.band.label)), { t: fmtNum(a.pctAlto, 1) + " %", align: "right" }];
      }).concat((res.suppressedAreas || []).map(function (s) {
        return { _suppressedRow: true, name: s.area, maskText: s.note || "Protegido por LOPDP (n < 5)" };
      }));
      parts.push(tblXml(["Área / Unidad", "n", "Promedio", "Nivel", "% Alto"], areaRows, [3160, 900, 1600, 2100, 1600]));
    }

    parts.push(h2Xml("8. Conclusiones, Diagnóstico IPER (D.E. 255) y Plan de Acción por Dimensión"));
    var critMdt = sortedDims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    parts.push(pXml(critMdt.length
      ? ("Del análisis cuantitativo de las ocho dimensiones oficiales se concluye que " + critMdt.length + " dimensión(es) requieren intervención prioritaria (Riesgo Medio o Alto) dentro de la Matriz IPER (D.E. 255) y del Programa Anual de Prevención en 3 niveles (Anexo 3 AM MDT-2024-196). A continuación se detalla el diagnóstico técnico y las medidas recomendadas:")
      : "Del análisis cuantitativo de las ocho dimensiones oficiales se concluye que la organización mantiene un nivel protector favorable (Riesgo Bajo). Se recomienda sostener las buenas prácticas actuales, ejecutar la difusión anual del Protocolo PEDVAL y renovar el diagnóstico en el plazo reglamentario de 12 meses en el SUT.", { size: 18, color: "1E293B", before: 30, after: 60 }));
    (critMdt.length ? critMdt : sortedDims.slice(0, 3)).forEach(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      parts.push(pXml("• " + d.code + ". " + d.name + " [" + d.band.label + "]: " + (pb.iper || "") + " → Acción recomendada: " + (d.band.key === "alto" ? (pb.p1 + " | " + pb.p2 + " | " + pb.p3) : (pb.p1 + " | " + pb.p2)), { size: 18, color: "1E293B", before: 25, after: 45 }));
    });

    parts.push(h2Xml("9. Firmas Multidisciplinarias de Responsabilidad (Respaldo SUT / SISAT 2026)", true));
    parts.push(tblXml(
      ["Rol reglamentario", "Nombre completo y registro SENESCYT/MSP", "Firma"],
      [
        ["Psicólogo / Especialista evaluador", cleanVal(org.psychologist, "Por consignar"), "______________________"],
        ["Médico Ocupacional (SISAT MSP 00004-2026)", cleanVal(org.doctor, "Por consignar"), "______________________"],
        ["Técnico / Monitor de SST", cleanVal(org.evaluator, "Por consignar"), "______________________"],
        ["Representante Legal / Empleador", cleanVal(org.legalRep, "Por consignar"), "______________________"],
        ["Comité Paritario / Delegado SST (Socialización)", cleanVal(org.delegate, "Por consignar"), "______________________"]
      ],
      [3200, 3560, 2600]
    ));

    appendAuditBlock(parts, opts.audit);
    return packageDocx(parts, "Informe Tecnico MDT-58 Ecuador 2026 - BIVEC Open Lab", media);
  }

  function buildMdt58PlanSutDocx(opts) {
    opts = opts || {};
    var org = opts.org || {};
    var res = opts.result;
    var dateStr = opts.dateStr || todayES();
    var parts = [];

    parts.push(pXml("BIVEC OPEN LAB · PROGRAMA DE PREVENCIÓN DE RIESGOS PSICOSOCIALES Y PLAN ANUAL SUT (2026)", { bold: true, size: 16, color: "475569", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Programa de Prevención y Plan de Acción en 3 Niveles (SUT 2026)", { bold: true, serif: true, size: 28, color: BRAND_HEX, before: 20, after: 40 }));
    parts.push(pXml("Organización: " + cleanVal(org.name, "Por consignar") + " | RUC: " + cleanVal(org.ruc, "Por consignar") + " | Marco legal: D.E. 255 (2024), AM MDT-2024-196 (Anexo 3), AM MDT-2025-102/186 (deroga MDT-2017-0082) y AM MSP 00004-2026 (SISAT) | Emisión: " + dateStr, { size: 17, color: "475569", before: 0, after: 120 }));

    parts.push(h2Xml("1. Indicadores Cuantitativos Obligatorios del SUT (AM MDT-2024-196)"));
    parts.push(tblXml(
      ["Indicador oficial SUT", "Fórmula oficial", "Meta anual", "Evidencia auditable"],
      [
        ["Indicador de Ejecución (%)", "(Actividades ejecutadas / Actividades planificadas) × 100", ">= 90 %", "Actas, listas de asistencia firmadas, informes"],
        ["Indicador de Cobertura (%)", "(Trabajadores alcanzados / Total nómina del centro) × 100", "100 % (<= 100 %)", "Nómina IESS/SUT + constancias de participación"],
        ["Protocolo PEDVAL (MDT-2025-102/186)", "Obligatorio >= 10 trabajadores (1–9 exentos de registro SUT por MDT-2025-186)", "100 % difundido", "Comprobante SUT descargado dentro de 15 días"]
      ],
      [2200, 3200, 1460, 2500]
    ));

    parts.push(h2Xml("2. Matriz de Intervención en 3 Niveles (Anexo 3 MDT-2024-196 + Matriz IPER · Cronograma Q1–Q4)"));
    var dims = (res && res.dimensions) || [];
    var prioritized = dims.filter(function (d) { return d.band && (d.band.key === "alto" || d.band.key === "medio"); });
    var planRows = (prioritized.length ? prioritized : dims.slice(0, 4)).map(function (d) {
      var pb = MDT58_DIM_PLAYBOOK[d.code] || {};
      var isHigh = d.band && d.band.key === "alto";
      var niv = isHigh ? "Primaria + Secundaria + Terciaria" : "Primaria + Secundaria";
      var act = isHigh
        ? ("1ª: " + (pb.p1 || "") + " | 2ª: " + (pb.p2 || "") + " | 3ª: " + (pb.p3 || ""))
        : ("1ª: " + (pb.p1 || "") + " | 2ª: " + (pb.p2 || ""));
      return [
        d.code + ". " + d.name + " (" + (d.band ? d.band.label : "Preventivo") + ")",
        niv,
        act,
        isHigh ? "SST / TTHH / Médico" : "SST / TTHH",
        isHigh ? "Q1 (0–90 d)" : "Q2–Q3",
        pb.evid || "Acta + Lista asistencia + Matriz IPER"
      ];
    });
    planRows.push([
      "Protocolo PEDVAL (MDT-2025-102/186)",
      "4 Ejes obligatorios",
      "Prevención, Identificación, Atención (canal confidencial anti-represalias) y Seguimiento de discriminación, acoso laboral y violencia.",
      "TTHH / Comité Paritario",
      "Permanente (Anual)",
      "PDF firmado + Comprobante SUT"
    ]);
    planRows.push([
      "Salud Mental SISAT (MSP 00004-2026)",
      "Terciaria / Vigilancia",
      "Integrar vigilancia de estrés crónico/burnout al Plan Anual de Salud Ocupacional y derivación confidencial oportuna.",
      "Médico Ocupacional / Psicólogo",
      "Semestral / Anual",
      "Registro vigilancia médica confidencial"
    ]);
    parts.push(tblXml(
      ["Dimensión / Eje", "Nivel Anexo 3", "Acción preventiva / correctiva", "Responsable", "Plazo", "Evidencia SUT"],
      planRows,
      [1700, 1200, 2960, 1200, 1000, 1300]
    ));

    parts.push(h2Xml("3. Recordatorio operativo SUT (plazos críticos)"));
    parts.push(pXml("1) Vigencia anual: 12 meses contados desde el último registro aprobado en sut.trabajo.gob.ec. 2) En trámites observados por el MDT existe un plazo de 10 días término para subsanar. 3) Tras la aprobación del protocolo/comprobante, descargar el archivo dentro de los 15 días improrrogables antes del borrado automático del sistema. Multas vigentes 2026 por incumplimiento: 3 a 20 SBU ($1.446 a $9.640 USD)."));

    parts.push(h2Xml("4. Firmas de aprobación y socialización anual (SUT 2026)", true));
    parts.push(tblXml(
      ["Rol reglamentario", "Nombre y registro profesional", "Firma"],
      [
        ["Psicólogo / Especialista evaluador", cleanVal(org.psychologist, "Por consignar"), "______________________"],
        ["Médico Ocupacional (SISAT)", cleanVal(org.doctor, "Por consignar"), "______________________"],
        ["Técnico / Monitor SST", cleanVal(org.evaluator, "Por consignar"), "______________________"],
        ["Representante Legal / Empleador", cleanVal(org.legalRep, "Por consignar"), "______________________"],
        ["Comité Paritario / Delegado SST", cleanVal(org.delegate, "Por consignar"), "______________________"]
      ],
      [3200, 3560, 2600]
    ));

    return packageDocx(parts, "Programa Prevencion Riesgos Psicosociales SUT 2026 - BIVEC", []);
  }

  function buildMdt58Xlsx(opts) {
    opts = opts || {};
    var res = opts.result;
    var isGroup = !!(res && res.n != null && res.global);
    var sheets = [
      {
        name: "Resumen_MDT58_SUT",
        colWidths: [34, 52],
        rows: [
          ["Campo", "Valor"],
          ["Normativa vigente 2026", "D.E. 255 (2024), MDT-2024-196 (Anexo 3 / SUT), MDT-2025-102/186, MSP 00004-2026 (SISAT)"],
          ["Modalidad", isGroup ? "Grupal (n = " + res.n + ")" : "Individual"],
          ["Puntaje Global (58-232)", isGroup ? res.global.avg : res.total],
          ["Clasificación Global", isGroup ? res.global.band.label : res.band.label]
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
      }
    ];
    if (res.topItems && res.topItems.length) {
      sheets.push({
        name: "Top_Reactivos",
        colWidths: [8, 52, 26, 14, 14],
        rows: (isGroup ? [["#", "Reactivo MDT-58", "Dimensión", "Promedio", "% Desfav."]] : [["#", "Reactivo MDT-58", "Dimensión", "Puntaje", "Máximo"]]).concat(
          res.topItems.map(function (it) {
            return isGroup ? [it.n, it.text, it.dimName, it.meanScore, it.unfavPct] : [it.n, it.text, it.dimName, it.score, 4];
          })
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
    if (opts.rawRows && opts.rawRows.length) {
      var hdr = ["ID_Anonimo", "Area", "Total_58_232", "Nivel"].concat(Array.from({ length: 58 }, function (_, i) { return "i" + (i + 1); }));
      var rData = [hdr].concat(opts.rawRows.map(function (rr, idx) {
        var row = ["P" + (idx + 1), rr.area || "General", rr.total != null ? rr.total : "", rr.bandLabel || ""];
        for (var k = 0; k < 58; k++) row.push(rr.responses && rr.responses[k] != null ? rr.responses[k] : "");
        return row;
      }));
      sheets.push({ name: "Matriz_Cruda_SPSS", rows: rData });
    }
    return buildXlsx(sheets);
  }

  // REAL Macro-Free Formula-Driven Excel Template for MDT-58 Ecuador
  function buildMdt58FormulaTemplateXlsx() {
    var MDT = root.BivecMDT58;
    var itemRows = [["#", "Dimensión", "Reactivo oficial MDT-58 (1=En desacuerdo .. 4=Completamente de acuerdo)", "Captura (1 a 4)"]];
    MDT.ITEMS.forEach(function (it) {
      itemRows.push([it.n, "D" + it.dim, it.text, ""]);
    });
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
  // 7. Constancia Descargable de Participación Anónima (0-PII Coverage Proof)
  // -------------------------------------------------------------------------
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
      pXml("Arquitectura 0-PII (LFPDPPP México / LOPDP Ecuador): BIVEC Open Lab no solicita nombres, cédulas, CURP ni correos electrónicos dentro del cuestionario. Entregar este comprobante permite alcanzar el 100 % de cobertura sin revelar ninguna respuesta individual.", { size: 16, italic: true, color: "475569", before: 120, after: 40 })
    ];
    return packageDocx(parts, "Constancia Participacion Anonima - BIVEC Open Lab", []);
  }

  return {
    version: "4.0.0",
    NOM035_DOMAIN_PLAYBOOK: NOM035_DOMAIN_PLAYBOOK,
    MDT58_DIM_PLAYBOOK: MDT58_DIM_PLAYBOOK,
    buildNom035Numeral77Docx: buildNom035Numeral77Docx,
    buildNom035Guia1Docx: buildNom035Guia1Docx,
    buildNom035PoliticaDocx: buildNom035PoliticaDocx,
    buildNom035Xlsx: buildNom035Xlsx,
    buildNom035FormulaTemplateXlsx: buildNom035FormulaTemplateXlsx,
    buildMdt58TecnicoDocx: buildMdt58TecnicoDocx,
    buildMdt58PlanSutDocx: buildMdt58PlanSutDocx,
    buildMdt58Xlsx: buildMdt58Xlsx,
    buildMdt58FormulaTemplateXlsx: buildMdt58FormulaTemplateXlsx,
    buildParticipationReceiptDocx: buildParticipationReceiptDocx,
    downloadNom035Docx: function (opts) {
      return triggerDownload(buildNom035Numeral77Docx(opts), "Informe_NOM035_Numeral_7_7_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadNom035Guia1Docx: function (opts) {
      return triggerDownload(buildNom035Guia1Docx(opts), "Dictamen_Guia1_ATS_NOM035_Confidencial_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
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
    downloadMdt58TecnicoDocx: function (opts) {
      return triggerDownload(buildMdt58TecnicoDocx(opts), "Informe_Tecnico_MDT58_Ecuador_2026_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58PlanSutDocx: function (opts) {
      return triggerDownload(buildMdt58PlanSutDocx(opts), "Programa_Prevencion_Plan_SUT_2026_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    },
    downloadMdt58Xlsx: function (opts) {
      return triggerDownload(buildMdt58Xlsx(opts), "Resultados_MDT58_Ecuador_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadMdt58FormulaTemplateXlsx: function () {
      return triggerDownload(buildMdt58FormulaTemplateXlsx(), "Plantilla_Autocalificable_MDT58_Ecuador_SinMacros_BIVEC.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    },
    downloadParticipationReceiptDocx: function (opts) {
      return triggerDownload(buildParticipationReceiptDocx(opts), "Constancia_Participacion_Anonima_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    }
  };
});

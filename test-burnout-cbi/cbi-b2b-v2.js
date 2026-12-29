/* ==========================================================================
 * BIVEC Open Lab · Burnout CBI-19 Suite v2.0 (Phase 2A)
 * - 3 Spanish linguistic registers (Usted / Tú / Vos) with ITC (2018) metadata
 * - 6 JD-R Causal Organizational Drivers (Bakker & Demerouti, 2023; Sonnentag 2007)
 * - Client-side 0-PII SGIC SHA-256 + 5 Leave-One-Out hashes (exact + unique LOO)
 * - Strict k >= 10 Primary + Secondary Anti-Subtraction Privacy Guard (cohort,
 *   area, rollup, subscale PB/WB/CB, JD-R, and longitudinal T1->T2)
 * - Vector SVG + 300 DPI Canvas PNG Charts (Pareto JD-R, T1->T2 Dumbbell)
 * - Pure Client-Side Strict ECMA-376 OpenXML .docx Builder (Individual + B2B)
 * License: CC BY 4.0 · https://somosbivec.com/burnout-laboral/
 * ========================================================================== */
(function (global) {
  "use strict";

  // =========================================================================
  // 1. THREE SPANISH REGISTERS (Molinero Ruiz 2013 canonical + Usted + Vos)
  // =========================================================================
  var REGISTERS = {
    tu: {
      code: "tu",
      label: "Tú · Estándar validado (Molinero Ruiz et al., 2013)",
      itcNote: "Redacción canónica validada en España (Molinero Ruiz et al., 2013; n = 377) y ampliamente empleada en México, Chile y Perú. Recomendada por defecto para tesis.",
      items: {
        pb1: "¿Con qué frecuencia te sientes cansado/a?",
        pb2: "¿Con qué frecuencia estás físicamente agotado/a?",
        pb3: "¿Con qué frecuencia estás psicológicamente agotado/a?",
        pb4: "¿Con qué frecuencia piensas «no puedo más»?",
        pb5: "¿Con qué frecuencia te sientes agotado/a?",
        pb6: "¿Con qué frecuencia te sientes débil y susceptible de enfermar?",
        wb1: "¿Tu trabajo es emocionalmente agotador?",
        wb2: "¿Te sientes quemado/a o desgastado/a por tu trabajo?",
        wb3: "¿Te sientes frustrado/a por tu trabajo?",
        wb4: "¿Te sientes agotado/a al final de tu jornada laboral?",
        wb5: "¿Por la mañana te agota pensar en otro día de trabajo?",
        wb6: "¿Sientes que cada hora de trabajo es agotadora?",
        wb7: "¿Tienes suficiente energía para la familia y los amigos durante el tiempo libre?",
        cb1: "¿Es duro trabajar con {N}?",
        cb2: "¿Trabajar con {N} consume tu energía?",
        cb3: "¿Es frustrante trabajar con {N}?",
        cb4: "¿Sientes que das más de lo que recibes cuando trabajas con {N}?",
        cb5: "¿Estás cansado/a de trabajar con {N}?",
        cb6: "¿A veces te preguntas cuánto tiempo podrás continuar trabajando con {N}?"
      }
    },
    usted: {
      code: "usted",
      label: "Usted · Formal / Andino y Centroamérica (equivalencia lingüística)",
      itcNote: "Variante de registro pronominal formal (usted) para entornos corporativos, sector público, Colombia, Ecuador y Centroamérica. Conserva los anclajes originales; invarianza métrica frente a 'tú' pendiente de verificación multigrupo (ITC, 2018).",
      items: {
        pb1: "¿Con qué frecuencia se siente cansado/a?",
        pb2: "¿Con qué frecuencia está físicamente agotado/a?",
        pb3: "¿Con qué frecuencia está psicológicamente agotado/a?",
        pb4: "¿Con qué frecuencia piensa «no puedo más»?",
        pb5: "¿Con qué frecuencia se siente agotado/a?",
        pb6: "¿Con qué frecuencia se siente débil y susceptible de enfermar?",
        wb1: "¿Su trabajo es emocionalmente agotador?",
        wb2: "¿Se siente quemado/a o desgastado/a por su trabajo?",
        wb3: "¿Se siente frustrado/a por su trabajo?",
        wb4: "¿Se siente agotado/a al final de su jornada laboral?",
        wb5: "¿Por la mañana le agota pensar en otro día de trabajo?",
        wb6: "¿Siente que cada hora de trabajo es agotadora?",
        wb7: "¿Tiene suficiente energía para la familia y los amigos durante su tiempo libre?",
        cb1: "¿Es duro trabajar con {N}?",
        cb2: "¿Trabajar con {N} consume su energía?",
        cb3: "¿Le resulta frustrante trabajar con {N}?",
        cb4: "¿Siente que da más de lo que recibe cuando trabaja con {N}?",
        cb5: "¿Está cansado/a de trabajar con {N}?",
        cb6: "¿A veces se pregunta cuánto tiempo podrá continuar trabajando con {N}?"
      }
    },
    vos: {
      code: "vos",
      label: "Vos · Rioplatense / Cono Sur (equivalencia lingüística)",
      itcNote: "Variante pronominal de voseo para Argentina, Uruguay y Paraguay. Conserva la estructura de anclajes y la inversión de wb7; se sugiere verificar invarianza escalar con el script R/lavaan incluido (ITC, 2018).",
      items: {
        pb1: "¿Con qué frecuencia te sentís cansado/a?",
        pb2: "¿Con qué frecuencia estás físicamente agotado/a?",
        pb3: "¿Con qué frecuencia estás psicológicamente agotado/a?",
        pb4: "¿Con qué frecuencia pensás «no puedo más»?",
        pb5: "¿Con qué frecuencia te sentís agotado/a?",
        pb6: "¿Con qué frecuencia te sentís débil y susceptible de enfermar?",
        wb1: "¿Tu trabajo es emocionalmente agotador?",
        wb2: "¿Te sentís quemado/a o desgastado/a por tu trabajo?",
        wb3: "¿Te sentís frustrado/a por tu trabajo?",
        wb4: "¿Te sentís agotado/a al final de tu jornada laboral?",
        wb5: "¿Por la mañana te agota pensar en otro día de trabajo?",
        wb6: "¿Sentís que cada hora de trabajo es agotadora?",
        wb7: "¿Tenés suficiente energía para la familia y los amigos durante tu tiempo libre?",
        cb1: "¿Es duro trabajar con {N}?",
        cb2: "¿Trabajar con {N} te consume la energía?",
        cb3: "¿Te resulta frustrante trabajar con {N}?",
        cb4: "¿Sentís que das más de lo que recibís cuando trabajás con {N}?",
        cb5: "¿Estás cansado/a de trabajar con {N}?",
        cb6: "¿A veces te preguntás cuánto tiempo podrás continuar trabajando con {N}?"
      }
    }
  };

  // =========================================================================
  // 2. SIX JD-R ORGANIZATIONAL CAUSAL DRIVERS (Single-Item Diagnostic Indicators)
  // =========================================================================
  var JDR_DRIVERS = [
    {
      id: "jdr1",
      shortLabel: "Carga sostenible y plazos",
      construct: "Demanda cuantitativa (JD-R)",
      text: "Mi volumen de trabajo habitual es manejable dentro de mi jornada ordinaria sin sacrificar la calidad.",
      plan30: "Auditoría inmediata de cuellos de botella, horas extra invisibles y tareas duplicadas en las 2 unidades más cargadas.",
      plan60: "Redistribuir capacidad por carga real (no por cuota histórica) y fijar acuerdos de nivel de servicio (SLA) alcanzables.",
      plan90: "Revisar dotación y carga con pulso T2; meta de reducir exposición desfavorable ≥ 15 pp.",
      owner: "Dirección de Operaciones + Líderes de área",
      kpi: "% equipo con carga manejable ≥ 70 % y horas extra −20 %"
    },
    {
      id: "jdr2",
      shortLabel: "Autonomía y control de tarea",
      construct: "Recurso de control laboral (JD-R)",
      text: "Tengo suficiente margen para organizar cómo y en qué orden realizo mis tareas diarias.",
      plan30: "Eliminar micro-aprobaciones redundantes en procesos rutinarios de bajo riesgo.",
      plan60: "Definir matriz RACI por rol otorgando autonomía de decisión operativa a equipos de primera línea.",
      plan90: "Evaluar autonomía percibida en T2 y auditar reducción de tiempos de espera por aprobación.",
      owner: "Gerencias de área + Talento Humano",
      kpi: "Tiempo de aprobación −30 % y favorabilidad autonomía ≥ 75 %"
    },
    {
      id: "jdr3",
      shortLabel: "Claridad de rol y prioridades",
      construct: "Recurso estructural (ISO 45003)",
      text: "Tengo claras mis prioridades semanales y sé exactamente qué se espera de mi puesto.",
      plan30: "Instaurar ritual breve semanal (15 min) de priorización explícita (máximo 3 objetivos críticos por persona).",
      plan60: "Publicar acuerdos de alcance inter-áreas para frenar solicitudes urgentes contradictorias.",
      plan90: "Verificar reducción de retrabajo y mejora de claridad de rol en pulso T2.",
      owner: "Líderes directos + PMO / Procesos",
      kpi: "Favorabilidad claridad de rol ≥ 80 % y retrabajo −25 %"
    },
    {
      id: "jdr4",
      shortLabel: "Desconexión digital y recup.",
      construct: "Recuperación psicológica (Sonnentag & Fritz, 2007)",
      text: "Puedo desconectarme del trabajo fuera de mi horario sin presión de responder mensajes o correos.",
      plan30: "Activar regla explícita de desconexión digital fuera de jornada (envío programado obligatorio salvo guardias pagadas).",
      plan60: "Establecer ventanas de trabajo profundo sin reuniones y protocolo de relevo en descansos/vacaciones.",
      plan90: "Medir mensajes enviados fuera de horario y recuperación percibida en pulso T2.",
      owner: "Dirección General + TI + Talento Humano",
      kpi: "Mensajería fuera de horario −60 % y recuperación ≥ 75 %"
    },
    {
      id: "jdr5",
      shortLabel: "Apoyo práctico de jefatura",
      construct: "Recurso social-liderazgo (JD-R)",
      text: "Cuando enfrento sobrecarga o un problema difícil, recibo apoyo práctico oportuno de mi jefatura directa.",
      plan30: "Entrenamiento práctico (2 h) a jefaturas en conversaciones preventivas 1:1 y eliminación de bloqueos.",
      plan60: "Incorporar indicadores de salud de equipo (sin identificar personas) en la revisión trimestral de liderazgo.",
      plan90: "Re-medir apoyo percibido en T2 y acompañar focalizadamente a jefaturas con baja puntuación.",
      owner: "Talento Humano + Comité de Liderazgo",
      kpi: "100 % jefaturas con 1:1 quincenales y apoyo práctico ≥ 75 %"
    },
    {
      id: "jdr6",
      shortLabel: "Justicia y reconocimiento",
      construct: "Equilibrio esfuerzo-recompensa (Siegrist)",
      text: "El reparto de cargas, el reconocimiento y las oportunidades en mi equipo se perciben como justos.",
      plan30: "Transparentar criterios de asignación de turnos, guardias, proyectos visibles y recompensas.",
      plan60: "Alinear reconocimiento no económico y revisiones salariales/promociones a criterios objetivos documentados.",
      plan90: "Auditar brecha de equidad percibida entre áreas y turnos en pulso T2.",
      owner: "Talento Humano + Dirección Ejecutiva",
      kpi: "Percepción de equidad ≥ 70 % y rotación voluntaria −15 %"
    }
  ];

  // =========================================================================
  // 3. VERIFIED 4-COUNTRY REGULATORY BRIDGES (Zero False Substitution Claims)
  // =========================================================================
  var REGULATORY_BRIDGES = {
    MX: {
      country: "México",
      law: "NOM-035-STPS-2018 (Factores de riesgo psicosocial en el trabajo)",
      clause: "El CBI-19 es un indicador complementario de desgaste ocupacional y seguimiento longitudinal de medidas de control (NOM-035-STPS-2018, numerales 7 y 8). NO sustituye las Guías de Referencia oficiales I, II y III exigidas por la STPS para cumplimiento legal ante inspección."
    },
    CO: {
      country: "Colombia",
      law: "Resolución 2646 de 2008 y Resolución 2764 de 2022 (MinTrabajo)",
      clause: "Indicador complementario para programas de vigilancia epidemiológica del desgaste laboral y seguimiento del plan de intervención. NO sustituye la Batería de Instrumentos para la Evaluación de Factores de Riesgo Psicosocial (MinTrabajo / Pontificia Universidad Javeriana) ni exime la custodia clínica por psicólogo especialista con licencia en SST."
    },
    EC: {
      country: "Ecuador",
      law: "Decreto Ejecutivo 255/2024, AM MDT-2024-196 (Anexo 3 / SUT), AM MDT-2025-102/186 (deroga MDT-2017-0082) y AM MSP 00004-2026 (SISAT)",
      clause: "Herramienta complementaria de seguimiento del agotamiento ocupacional para enriquecer el Programa de Prevención de Riesgos Psicosociales (D.E. 255/2024; Acuerdos MDT-2024-196, MDT-2025-102/186 y Reglamento SISAT MSP 00004-2026). NO reemplaza el Cuestionario Oficial de Evaluación de Riesgo Psicosocial MDT-58 ni el registro anual obligatorio en el SUT."
    },
    ES: {
      country: "España",
      law: "Ley 31/1995 de PRL, RD 39/1997 y Criterio Técnico 104/2021 de la ITSS",
      clause: "Indicador complementario de vigilancia del desgaste profesional en el marco de la Ley 31/1995 y el Criterio Técnico 104/2021 de la ITSS. NO sustituye la evaluación oficial de riesgos psicosociales ejecutada por Técnico Superior en PRL (especialidad Ergonomía y Psicosociología Aplicada) mediante F-PSICO o CoPsoQ-ISTAS21."
    },
    INT: {
      country: "Iberoamérica / Estándar ISO 45003:2021",
      law: "ISO 45003:2021 (Gestión de riesgos psicosociales en el trabajo) y CIE-11 QD85",
      clause: "El CBI-19 (BIVEC Open Lab) es un indicador psicométrico abierto de monitoreo y tamizaje del desgaste ocupacional alineado con la jerarquía de controles de ISO 45003:2021. NO sustituye instrumentos gubernamentales obligatorios ni constituye un diagnóstico clínico individual."
    }
  };

  // =========================================================================
  // 4. CLIENT-SIDE 0-PII SGIC SHA-256 HASHING (Schnell 2010; Audette 2020)
  // Generates H_full + 5 leave-one-out hashes so T1->T2 matches ~81% with 0 PII
  // =========================================================================
  function normToken(s, maxLen) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, maxLen || 2) || "XX";
  }

  async function sha256Hex16(str) {
    if (global.crypto && global.crypto.subtle && typeof TextEncoder !== "undefined") {
      var data = new TextEncoder().encode(str);
      var buf = await global.crypto.subtle.digest("SHA-256", data);
      var bytes = new Uint8Array(buf);
      var hex = "";
      for (var i = 0; i < 8; i++) hex += ("0" + bytes[i].toString(16)).slice(-2);
      return hex;
    }
    var h1 = 0x811c9dc5, h2 = 0x811c9dc5;
    for (var j = 0; j < str.length; j++) {
      var c = str.charCodeAt(j);
      h1 ^= c; h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + j); h2 = Math.imul(h2, 0x01000193);
    }
    return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0"));
  }

  async function buildSgicHashes(parts, orgSalt) {
    var salt = normToken(orgSalt || "BIVEC2026", 24);
    var p = [
      normToken(parts.birthMonth, 2).padStart(2, "0"),
      normToken(parts.birthDay, 2).padStart(2, "0"),
      normToken(parts.mother2, 2),
      normToken(parts.olderSibs, 1),
      normToken(parts.city2, 2)
    ];
    var hFull = await sha256Hex16(salt + "|FULL|" + p.join("|"));
    var loo = [];
    for (var drop = 0; drop < 5; drop++) {
      var sub = p.map(function (v, idx) { return idx === drop ? "_" : v; }).join("|");
      loo.push(await sha256Hex16(salt + "|LOO" + drop + "|" + sub));
    }
    return { sgic_hash: hFull, sgic_loo: loo };
  }

  // =========================================================================
  // 5. DETERMINISTIC MATH, RFC-4180 CSV, STRICT k>=10 PRIVACY GUARD & T1->T2
  // =========================================================================
  function rhu1(v) { return Math.floor(v * 10 + 0.5 + 1e-12) / 10; }
  function fmt1(v) { return (v === null || v === undefined || !Number.isFinite(v)) ? "NA" : v.toFixed(1).replace(".", ","); }
  function fmtPct(v) { return (v === null || v === undefined || !Number.isFinite(v)) ? "NA" : (v.toFixed(1).replace(".", ",") + " %"); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function mean(arr) {
    if (!arr.length) return null;
    var s = 0; for (var i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }
  function sdSample(arr) {
    if (arr.length < 2) return null;
    var m = mean(arr), s = 0;
    for (var i = 0; i < arr.length; i++) s += (arr[i] - m) * (arr[i] - m);
    return Math.sqrt(s / (arr.length - 1));
  }
  function pearsonR(xs, ys) {
    if (xs.length < 5 || xs.length !== ys.length) return null;
    var mx = mean(xs), my = mean(ys), num = 0, dx = 0, dy = 0;
    for (var i = 0; i < xs.length; i++) {
      var a = xs[i] - mx, b = ys[i] - my;
      num += a * b; dx += a * a; dy += b * b;
    }
    return (dx > 1e-9 && dy > 1e-9) ? (num / Math.sqrt(dx * dy)) : null;
  }

  // RFC-4180 quote-aware CSV row splitter (handles embedded commas and "" escapes)
  function splitCsvRow(line, sep) {
    var out = [], cur = "", inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (inQ) {
        if (ch === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') { cur += '"'; i++; }
          else { inQ = false; }
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') { inQ = true; }
        else if (ch === sep) { out.push(cur.trim()); cur = ""; }
        else { cur += ch; }
      }
    }
    out.push(cur.trim());
    return out;
  }

  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (s.indexOf(",") >= 0 || s.indexOf('"') >= 0 || s.indexOf("\n") >= 0) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function parseLooField(raw) {
    if (Array.isArray(raw)) return raw.map(function (x) { return String(x || "").trim(); }).filter(Boolean);
    if (typeof raw === "string" && raw.trim()) {
      return raw.split(/[|;]/).map(function (x) { return x.trim(); }).filter(Boolean);
    }
    return [];
  }

  function scoreRowObj(rawRow) {
    var PB = ["pb1", "pb2", "pb3", "pb4", "pb5", "pb6"];
    var WB = ["wb1", "wb2", "wb3", "wb4", "wb5", "wb6", "wb7"];
    var CB = ["cb1", "cb2", "cb3", "cb4", "cb5", "cb6"];
    var allNums = [];
    PB.concat(WB, CB).forEach(function (k) {
      var v = rawRow[k];
      if (v !== "" && v !== null && v !== undefined) {
        var n = Number(v);
        if (Number.isFinite(n)) allNums.push(n);
      }
    });
    var cnt25 = allNums.filter(function (n) { return n === 25 || n === 50 || n === 75 || n === 100; }).length;
    var cnt04 = allNums.filter(function (n) { return n === 1 || n === 2 || n === 3 || n === 4; }).length;
    var mode100 = cnt25 > cnt04;

    var validRaw = [];
    function sub(keys, minK) {
      var vs = [];
      keys.forEach(function (k) {
        var raw = rawRow[k];
        if (raw === "" || raw === null || raw === undefined) return;
        var n = Number(raw);
        if (!Number.isFinite(n)) return;
        var v = mode100
          ? ((n === 0 || n === 25 || n === 50 || n === 75 || n === 100) ? (k === "wb7" ? 100 - n : n) : null)
          : ((n >= 0 && n <= 4 && Number.isInteger(n)) ? (k === "wb7" ? (4 - n) * 25 : n * 25) : null);
        if (v !== null) { vs.push(v); validRaw.push(n); }
      });
      if (vs.length < minK) return null;
      return rhu1(mean(vs));
    }

    var pb = sub(PB, 3), wb = sub(WB, 4), cb = sub(CB, 3);
    var uniq = validRaw.filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
    var straight = validRaw.length >= 10 && uniq <= 1;

    var jdr = {};
    JDR_DRIVERS.forEach(function (d) {
      var raw = rawRow[d.id];
      var n = (raw !== "" && raw !== null && raw !== undefined) ? Number(raw) : NaN;
      jdr[d.id] = (Number.isFinite(n) && n >= 1 && n <= 5) ? n : null;
    });

    return {
      sgic: String(rawRow.sgic_hash || rawRow.id || "").trim(),
      sgic_loo: parseLooField(rawRow.sgic_loo),
      wave: String(rawRow.oleada || rawRow.wave || "T1").trim().toUpperCase(),
      area: String(rawRow.area || rawRow.departamento || "Sin asignar").trim() || "Sin asignar",
      sede: String(rawRow.sede || "").trim(),
      antiguedad: String(rawRow.antiguedad || "").trim(),
      pb: pb, wb: wb, cb: cb,
      jdr: jdr,
      straightlining: straight,
      valid: !straight && (pb !== null || wb !== null)
    };
  }

  function parseTeamCsv(csvText, defaultWave) {
    var clean = String(csvText || "").replace(/^\uFEFF/, "").trim();
    var lines = clean.split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
    if (lines.length < 2) return [];
    var sep = (lines[0].indexOf(";") >= 0 && lines[0].indexOf(",") < 0) ? ";" : ",";
    var hdrs = splitCsvRow(lines[0], sep).map(function (s) { return s.toLowerCase(); });
    var rows = [];
    for (var i = 1; i < lines.length; i++) {
      var cols = splitCsvRow(lines[i], sep);
      var obj = { oleada: defaultWave || "T1" };
      hdrs.forEach(function (h, idx) { obj[h] = cols[idx] !== undefined ? cols[idx] : ""; });
      if (!obj.oleada) obj.oleada = defaultWave || "T1";
      rows.push(scoreRowObj(obj));
    }
    return rows;
  }

  function maskSubscale(st, prefix, reason) {
    st[prefix + "Mean"] = null;
    st[prefix + "Sd"] = null;
    st[prefix + "Ge50"] = null;
    if (prefix !== "cb") st[prefix + "Ge75"] = null;
    st[prefix + "Suppressed"] = true;
    st[prefix + "SuppressionReason"] = reason || "primary";
    if (prefix === "pb" || prefix === "wb") st.attributionGap = null;
  }

  function attributionLabel(gap) {
    if (gap === null || gap === undefined || !Number.isFinite(gap)) return "No comparable";
    if (gap > 2.0) return "Predominio laboral (WB > PB)";
    if (gap < -2.0) return "Predominio personal (PB > WB)";
    return "Balance personal/laboral";
  }

  function priorityTier(a) {
    var vals = [a.pbMean, a.wbMean, a.cbMean].filter(function (v) { return v !== null && v !== undefined && Number.isFinite(v); });
    if (!vals.length) return { label: "Protegido", high: false, mod: false };
    var mx = Math.max.apply(null, vals);
    if (mx >= 75) return { label: "● Alta", high: true, mod: true };
    if (mx >= 50) return { label: "◐ Moderada", high: false, mod: true };
    return { label: "○ Contención", high: false, mod: false };
  }

  /**
   * Analyze cohort + optional longitudinal comparison with STRICT k >= 10
   * Cell-level, Cohort-level, JD-R-level, and Primary+Secondary Anti-Subtraction Suppression
   */
  function analyzeTeamCohort(allRows, kThreshold) {
    var K = Math.max(10, Number(kThreshold) || 10);
    var waves = {};
    allRows.forEach(function (r) {
      var w = r.wave || "T1";
      if (!waves[w]) waves[w] = [];
      waves[w].push(r);
    });
    var waveKeys = Object.keys(waves).sort(function (a, b) {
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
    });
    var primaryWave = waveKeys.length ? waveKeys[waveKeys.length - 1] : "T1";
    var baseWave = waveKeys.length >= 2 ? waveKeys[waveKeys.length - 2] : null;

    var curAll = waves[primaryWave] || [];
    var curValid = curAll.filter(function (r) { return r.valid; });
    var excludedCount = curAll.length - curValid.length;

    function summarize(list) {
      var pbs = list.map(function (r) { return r.pb; }).filter(function (v) { return v !== null; });
      var wbs = list.map(function (r) { return r.wb; }).filter(function (v) { return v !== null; });
      var cbs = list.map(function (r) { return r.cb; }).filter(function (v) { return v !== null; });

      var pbSup = pbs.length > 0 && pbs.length < K;
      var wbSup = wbs.length > 0 && wbs.length < K;
      var cbSup = cbs.length > 0 && cbs.length < K;

      var pbM = (!pbSup && pbs.length >= K) ? rhu1(mean(pbs)) : null;
      var wbM = (!wbSup && wbs.length >= K) ? rhu1(mean(wbs)) : null;
      var cbM = (!cbSup && cbs.length >= K) ? rhu1(mean(cbs)) : null;

      return {
        n: list.length,
        pbN: pbs.length, pbSuppressed: pbSup, pbSuppressionReason: pbSup ? "primary" : null,
        pbMean: pbM, pbSd: (pbM !== null && pbs.length > 1) ? rhu1(sdSample(pbs)) : null,
        pbGe50: pbM !== null ? rhu1((pbs.filter(function (x) { return x >= 50; }).length / pbs.length) * 100) : null,
        pbGe75: pbM !== null ? rhu1((pbs.filter(function (x) { return x >= 75; }).length / pbs.length) * 100) : null,

        wbN: wbs.length, wbSuppressed: wbSup, wbSuppressionReason: wbSup ? "primary" : null,
        wbMean: wbM, wbSd: (wbM !== null && wbs.length > 1) ? rhu1(sdSample(wbs)) : null,
        wbGe50: wbM !== null ? rhu1((wbs.filter(function (x) { return x >= 50; }).length / wbs.length) * 100) : null,
        wbGe75: wbM !== null ? rhu1((wbs.filter(function (x) { return x >= 75; }).length / wbs.length) * 100) : null,

        cbN: cbs.length, cbSuppressed: cbSup, cbSuppressionReason: cbSup ? "primary" : null,
        cbMean: cbM, cbSd: (cbM !== null && cbs.length > 1) ? rhu1(sdSample(cbs)) : null,
        cbGe50: cbM !== null ? rhu1((cbs.filter(function (x) { return x >= 50; }).length / cbs.length) * 100) : null,

        attributionGap: (wbM !== null && pbM !== null) ? rhu1(wbM - pbM) : null
      };
    }

    var overall = summarize(curValid);
    overall.totalReceived = curAll.length;
    overall.excludedQuality = excludedCount;
    overall.waveLabel = primaryWave;
    overall.suppressed = overall.n < K;
    if (overall.suppressed) {
      if (overall.pbN > 0) maskSubscale(overall, "pb", "cohort_below_k");
      if (overall.wbN > 0) maskSubscale(overall, "wb", "cohort_below_k");
      if (overall.cbN > 0) maskSubscale(overall, "cb", "cohort_below_k");
      overall.dutyOfCareTrigger = false;
    } else {
      overall.dutyOfCareTrigger = (overall.pbGe75 !== null && overall.pbGe75 >= 15.0);
    }

    // Group by Area & apply STRICT k >= 10 Primary + Secondary Anti-Subtraction Suppression
    var byArea = {};
    curValid.forEach(function (r) {
      if (!byArea[r.area]) byArea[r.area] = [];
      byArea[r.area].push(r);
    });
    var areas = Object.keys(byArea).map(function (name) {
      var st = summarize(byArea[name]);
      st.name = name;
      st.suppressed = overall.suppressed || st.n < K;
      st.suppressionReason = st.suppressed ? (overall.suppressed ? "cohort_below_k" : "primary") : null;
      st.lowPrecision = (!st.suppressed && st.n < 25);
      if (st.suppressed) {
        maskSubscale(st, "pb", st.suppressionReason);
        maskSubscale(st, "wb", st.suppressionReason);
        maskSubscale(st, "cb", st.suppressionReason);
      }
      return st;
    });

    // Optional rollup row for suppressed units ONLY if overall not suppressed & combined n >= K
    // Built BEFORE subscale secondary anti-subtraction so visPool accounts for published rollup!
    var suppressedRollup = null;
    if (!overall.suppressed) {
      var suppressedList = areas.filter(function (a) { return a.suppressed; });
      var visibleSorted = areas.filter(function (a) { return !a.suppressed; }).sort(function (a, b) { return a.n - b.n; });
      var supSum = suppressedList.reduce(function (acc, a) { return acc + a.n; }, 0);
      if (suppressedList.length > 0 && (suppressedList.length === 1 || supSum < K) && visibleSorted.length > 0) {
        var nextSmall = visibleSorted[0];
        nextSmall.suppressed = true;
        nextSmall.suppressionReason = "secondary";
        nextSmall.lowPrecision = false;
        maskSubscale(nextSmall, "pb", "secondary");
        maskSubscale(nextSmall, "wb", "secondary");
        maskSubscale(nextSmall, "cb", "secondary");
        suppressedList.push(nextSmall);
        supSum += nextSmall.n;
      }

      if (suppressedList.length >= 2 && supSum >= K) {
        var supRows = [];
        suppressedList.forEach(function (a) { supRows = supRows.concat(byArea[a.name] || []); });
        suppressedRollup = summarize(supRows);
        suppressedRollup.name = "Resto de áreas agrupadas (" + suppressedList.length + " unidades)";
        suppressedRollup.isRollup = true;
      }

      // Subscale-level Secondary Anti-Subtraction Guard over ALL published rows (visible areas + rollup!)
      ["pb", "wb", "cb"].forEach(function (dim) {
        var totN = overall[dim + "N"];
        if (totN < K) return;
        var visPool = areas.filter(function (a) {
          return !a.suppressed && !a[dim + "Suppressed"] && a[dim + "N"] >= K;
        });
        if (suppressedRollup && !suppressedRollup[dim + "Suppressed"] && suppressedRollup[dim + "N"] >= K) {
          visPool.push(suppressedRollup);
        }
        var visSum = visPool.reduce(function (acc, a) { return acc + a[dim + "N"]; }, 0);
        var hiddenSum = totN - visSum;
        if (hiddenSum > 0 && hiddenSum < K && visPool.length > 0) {
          visPool.sort(function (a, b) { return a[dim + "N"] - b[dim + "N"]; });
          maskSubscale(visPool[0], dim, "secondary");
        }
      });
    }

    areas.sort(function (a, b) {
      if (a.suppressed !== b.suppressed) return a.suppressed ? 1 : -1;
      return (b.wbMean || 0) - (a.wbMean || 0);
    });

    // JD-R 6-Driver Pareto (strictly gated by overall not suppressed AND d.n >= K)
    var jdrAnyPresent = curValid.some(function (r) {
      return r.jdr && JDR_DRIVERS.some(function (d) { return r.jdr[d.id] !== null && r.jdr[d.id] !== undefined; });
    });
    var jdrStats = [];
    if (!overall.suppressed) {
      jdrStats = JDR_DRIVERS.map(function (d) {
        var pairsX = [], pairsY = [], vals = [];
        curValid.forEach(function (r) {
          var jv = r.jdr ? r.jdr[d.id] : null;
          if (jv !== null && jv !== undefined) {
            vals.push(jv);
            if (r.wb !== null) { pairsX.push(jv); pairsY.push(r.wb); }
          }
        });
        if (vals.length < K) return null;
        var unfavPct = rhu1((vals.filter(function (v) { return v <= 2; }).length / vals.length) * 100);
        var favPct = rhu1((vals.filter(function (v) { return v >= 4; }).length / vals.length) * 100);
        var rWb = pearsonR(pairsX, pairsY);
        return {
          id: d.id, shortLabel: d.shortLabel, construct: d.construct, text: d.text,
          n: vals.length,
          mean: rhu1(mean(vals)),
          unfavPct: unfavPct,
          favPct: favPct,
          rWithWB: rWb !== null ? Number(rWb.toFixed(2)) : null,
          plan30: d.plan30, plan60: d.plan60, plan90: d.plan90, owner: d.owner, kpi: d.kpi
        };
      }).filter(Boolean).sort(function (a, b) {
        return (b.unfavPct || 0) - (a.unfavPct || 0);
      });
    }

    // Longitudinal Base -> Primary Wave Analysis (ANY 2 waves, STRICT k >= 10, Exact + Unique LOO SGIC)
    var longitudinal = null;
    if (baseWave && waves[baseWave] && waves[primaryWave]) {
      var t1Valid = waves[baseWave].filter(function (r) { return r.valid; });
      var t2Valid = waves[primaryWave].filter(function (r) { return r.valid; });
      if (t1Valid.length >= K && t2Valid.length >= K) {
        var t1Sum = summarize(t1Valid);
        var t2Sum = summarize(t2Valid);

        // Step 1: Exact 1-to-1 sgic_hash matching (preventing T1 & T2 duplicate double-counting)
        var t1ByHash = {};
        t1Valid.forEach(function (r, idx) {
          if (r.sgic && t1ByHash[r.sgic] === undefined) t1ByHash[r.sgic] = idx;
        });
        var usedT1 = {};
        var usedT2 = {};
        var paired = [];
        var exactCount = 0;
        var fuzzyCount = 0;

        t2Valid.forEach(function (r2, idx2) {
          if (r2.sgic && t1ByHash[r2.sgic] !== undefined) {
            var idx1 = t1ByHash[r2.sgic];
            if (!usedT1[idx1]) {
              usedT1[idx1] = true;
              usedT2[idx2] = true;
              paired.push({ t1: t1Valid[idx1], t2: r2, matchType: "exact" });
              exactCount++;
            }
          }
        });

        // Step 2: Unique Leave-One-Out (sgic_loo) fuzzy matching (4 of 5 components identical)
        var looIndex = {};
        t1Valid.forEach(function (r1, idx1) {
          if (usedT1[idx1] || !r1.sgic_loo || !r1.sgic_loo.length) return;
          r1.sgic_loo.forEach(function (h) {
            if (!h) return;
            if (!looIndex[h]) looIndex[h] = [];
            looIndex[h].push(idx1);
          });
        });

        t2Valid.forEach(function (r2, idx2) {
          if (usedT2[idx2] || !r2.sgic_loo || !r2.sgic_loo.length) return;
          var candidates = {};
          r2.sgic_loo.forEach(function (h) {
            var list = looIndex[h];
            if (list && list.length === 1 && !usedT1[list[0]]) {
              candidates[list[0]] = true;
            }
          });
          var candIds = Object.keys(candidates);
          if (candIds.length === 1) {
            var cIdx = Number(candIds[0]);
            usedT1[cIdx] = true;
            usedT2[idx2] = true;
            paired.push({ t1: t1Valid[cIdx], t2: r2, matchType: "loo" });
            fuzzyCount++;
          }
        });

        function rciTrack(pairs, key, rciCut) {
          var diffs = [], imp = 0, unc = 0, det = 0;
          pairs.forEach(function (p) {
            if (p.t1[key] !== null && p.t2[key] !== null) {
              var d = p.t2[key] - p.t1[key];
              diffs.push(d);
              if (d <= -rciCut) imp++;
              else if (d >= rciCut) det++;
              else unc++;
            }
          });
          if (diffs.length < K) {
            return { nPairs: diffs.length, suppressed: diffs.length > 0, deltaMean: null, dz: null, improved: null, unchanged: null, worsened: null };
          }
          var mDiff = rhu1(mean(diffs));
          var sDiff = diffs.length > 1 ? sdSample(diffs) : null;
          var dz = (mDiff !== null && sDiff && sDiff > 1e-9) ? Number((mDiff / sDiff).toFixed(2)) : null;
          return { nPairs: diffs.length, suppressed: false, deltaMean: mDiff, dz: dz, improved: imp, unchanged: unc, worsened: det };
        }

        longitudinal = {
          suppressed: false,
          baseWaveLabel: baseWave,
          primaryWaveLabel: primaryWave,
          t1: t1Sum,
          t2: t2Sum,
          deltaPB: (t2Sum.pbMean !== null && t1Sum.pbMean !== null) ? rhu1(t2Sum.pbMean - t1Sum.pbMean) : null,
          deltaWB: (t2Sum.wbMean !== null && t1Sum.wbMean !== null) ? rhu1(t2Sum.wbMean - t1Sum.wbMean) : null,
          deltaCB: (t2Sum.cbMean !== null && t1Sum.cbMean !== null) ? rhu1(t2Sum.cbMean - t1Sum.cbMean) : null,
          pairedCount: paired.length,
          pairedExactCount: exactCount,
          pairedFuzzyCount: fuzzyCount,
          rciPB: rciTrack(paired, "pb", 16.3),
          rciWB: rciTrack(paired, "wb", 19.5)
        };
      } else {
        longitudinal = {
          suppressed: true,
          baseWaveLabel: baseWave,
          primaryWaveLabel: primaryWave,
          t1N: t1Valid.length,
          t2N: t2Valid.length
        };
      }
    }

    return {
      kThreshold: K,
      overall: overall,
      areas: areas,
      suppressedRollup: suppressedRollup,
      jdrAnyPresent: jdrAnyPresent,
      jdrStats: jdrStats,
      longitudinal: longitudinal
    };
  }

  // =========================================================================
  // 6. SINGLE-SOURCE DETERMINISTIC DEMO DATASET (N=148 T1 + N=136 T2)
  // =========================================================================
  function generateDemoRawRows() {
    var seed = 20261222;
    function rng() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    function clamp04(x) { return Math.max(0, Math.min(4, Math.round(x))); }
    function clamp15(x) { return Math.max(1, Math.min(5, Math.round(x))); }

    var depts = [
      { name: "Operaciones y Logística", n1: 42, n2: 39, basePB: 2.6, baseWB: 2.9, hasCB: true, baseCB: 2.1, dWB: -0.35, jdrBias: [1.8, 2.5, 2.7, 1.9, 2.9, 2.6] },
      { name: "Atención al Cliente",     n1: 38, n2: 35, basePB: 2.4, baseWB: 2.6, hasCB: true, baseCB: 2.8, dWB: -0.25, jdrBias: [2.1, 2.4, 2.9, 2.2, 3.1, 2.5] },
      { name: "Tecnología e Ingeniería", n1: 31, n2: 29, basePB: 1.9, baseWB: 2.0, hasCB: false, baseCB: 0,  dWB: -0.15, jdrBias: [2.9, 3.8, 3.6, 2.3, 3.5, 3.4] },
      { name: "Finanzas y Control",      n1: 22, n2: 20, basePB: 1.7, baseWB: 1.9, hasCB: false, baseCB: 0,  dWB: -0.10, jdrBias: [2.7, 3.2, 3.4, 3.0, 3.7, 3.2] },
      { name: "Legal y Cumplimiento",    n1: 8,  n2: 7,  basePB: 2.1, baseWB: 2.2, hasCB: false, baseCB: 0,  dWB: -0.10, jdrBias: [2.6, 3.4, 3.3, 2.7, 3.6, 3.3] },
      { name: "Dirección Ejecutiva",     n1: 7,  n2: 6,  basePB: 2.2, baseWB: 2.4, hasCB: false, baseCB: 0,  dWB: -0.15, jdrBias: [2.2, 4.1, 3.8, 2.0, 3.9, 3.9] }
    ];

    var rawRows = [];
    var uid = 1;
    depts.forEach(function (dp, dIdx) {
      for (var i = 0; i < dp.n1; i++) {
        var curUid = uid++;
        var sgic = "sgic_" + ("000" + curUid).slice(-4) + "_bvc";
        var loo = ["loo0_" + curUid, "loo1_" + curUid, "loo2_" + curUid, "loo3_" + curUid, "loo4_" + curUid];
        var personNoise = (rng() - 0.5) * 1.4;
        // Inject 3 explicit straightlining protocols across the 3 largest areas
        var isBad = (i === 0 && dIdx < 3);
        function mkWave(w, shift, simulateTypo) {
          var row = {
            sgic_hash: simulateTypo ? ("sgic_typo_" + curUid) : sgic,
            sgic_loo: simulateTypo ? ["loo0_" + curUid, "alt1_" + curUid, "alt2_" + curUid, "alt3_" + curUid, "alt4_" + curUid] : loo,
            oleada: w, area: dp.name,
            sede: i % 3 === 0 ? "Remoto" : "Matriz",
            antiguedad: i % 2 === 0 ? "1_3" : "3_5"
          };
          for (var p = 1; p <= 6; p++) row["pb" + p] = isBad ? 2 : clamp04(dp.basePB + shift * 0.7 + personNoise + (rng() - 0.5) * 1.1);
          for (var wb = 1; wb <= 6; wb++) row["wb" + wb] = isBad ? 2 : clamp04(dp.baseWB + shift + personNoise + (rng() - 0.5) * 1.1);
          row.wb7 = isBad ? 2 : clamp04(4 - (dp.baseWB + shift + personNoise + (rng() - 0.5) * 1.2));
          for (var c = 1; c <= 6; c++) row["cb" + c] = dp.hasCB ? (isBad ? 2 : clamp04(dp.baseCB + shift * 0.6 + personNoise + (rng() - 0.5) * 1.2)) : "";
          for (var j = 0; j < 6; j++) {
            row["jdr" + (j + 1)] = clamp15(dp.jdrBias[j] - (personNoise * 0.65) - (shift * 0.8) + (rng() - 0.5) * 1.2);
          }
          return row;
        }
        rawRows.push(mkWave("T1", 0, false));
        // Demonstrate 4 fuzzy LOO matches in T2 (1 of 5 SGIC components mistyped)
        if (i < dp.n2) rawRows.push(mkWave("T2", dp.dWB, (i === 2 && dIdx < 4)));
      }
    });
    return rawRows;
  }

  function generateDemoRows() {
    return generateDemoRawRows().map(scoreRowObj);
  }

  // =========================================================================
  // 7. VECTOR SVG + 300 DPI PNG CHARTS (Zero Clipping + Colorblind-Safe)
  // =========================================================================
  function renderParetoSvg(jdrStats) {
    if (!jdrStats || !jdrStats.length) return '<p style="font-size:.84rem;color:#64748B;margin:0;">Sin ítems JD-R con al menos 10 protocolos válidos en la base cargada (opcionales en pulsos v2.0).</p>';
    var W = 740, rowH = 38, padL = 236, padR = 136, padT = 22, padB = 30;
    var H = padT + jdrStats.length * rowH + padB;
    var cw = W - padL - padR;
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;min-width:520px;height:auto;display:block;font-family:Inter,Arial,sans-serif;" role="img" aria-label="Pareto de drivers causales JD-R">'];
    out.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    [0, 25, 50, 75, 100].forEach(function (t) {
      var x = padL + (t / 100) * cw;
      var dash = t === 50 ? ' stroke-dasharray="4 3" stroke="#9A3412" stroke-width="1.2"' : ' stroke="#E5E7EB" stroke-width="0.8"';
      out.push('<line x1="' + x.toFixed(1) + '" y1="' + (padT - 4) + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '"' + dash + '/>');
      out.push('<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10.5" fill="#64748B">' + t + ' %</text>');
    });
    jdrStats.forEach(function (d, idx) {
      var y = padT + idx * rowH + 6;
      var fill = idx < 3 ? "#142B47" : "#64748B";
      var bw = Math.max(2, ((d.unfavPct || 0) / 100) * cw);
      out.push('<text x="' + (padL - 12) + '" y="' + (y + 15) + '" text-anchor="end" font-size="11.2" font-weight="' + (idx < 3 ? '700' : '500') + '" fill="#0F172A">' + esc(d.shortLabel) + '</text>');
      out.push('<rect x="' + padL + '" y="' + y + '" width="' + cw + '" height="22" rx="3" fill="#F1F5F9"/>');
      out.push('<rect x="' + padL + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="22" rx="3" fill="' + fill + '"/>');
      var rTxt = d.rWithWB !== null ? (" · r=" + d.rWithWB.toFixed(2).replace(".", ",")) : "";
      out.push('<text x="' + (padL + cw + 8) + '" y="' + (y + 15) + '" font-size="11" font-weight="700" fill="#0F172A">' + fmtPct(d.unfavPct) + '<tspan font-weight="400" fill="#475569">' + rTxt + '</tspan></text>');
    });
    out.push('</svg>');
    return out.join("");
  }

  function renderDumbbellSvg(longit) {
    if (!longit || longit.suppressed) return "";
    var W = 720, H = 165, padL = 170, padR = 120, padT = 26, padB = 28;
    var cw = W - padL - padR;
    var rows = [
      { lbl: "PB · Personal", v1: longit.t1.pbMean, v2: longit.t2.pbMean, d: longit.deltaPB },
      { lbl: "WB · Laboral",  v1: longit.t1.wbMean, v2: longit.t2.wbMean, d: longit.deltaWB },
      { lbl: "CB · Clientes", v1: longit.t1.cbMean, v2: longit.t2.cbMean, d: longit.deltaCB }
    ];
    var out = ['<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;min-width:500px;height:auto;display:block;font-family:Inter,Arial,sans-serif;" role="img" aria-label="Evolución longitudinal entre oleadas">'];
    out.push('<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    [0, 25, 50, 75, 100].forEach(function (t) {
      var x = padL + (t / 100) * cw;
      var col = t === 75 ? "#991B1B" : (t === 50 ? "#9A3412" : "#E5E7EB");
      var dash = (t === 50 || t === 75) ? ' stroke-dasharray="4 3" stroke-width="1.2"' : ' stroke-width="0.8"';
      out.push('<line x1="' + x.toFixed(1) + '" y1="' + (padT - 6) + '" x2="' + x.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + col + '"' + dash + '/>');
      out.push('<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="#64748B">' + t + '</text>');
    });
    rows.forEach(function (r, idx) {
      var y = padT + idx * 38 + 14;
      out.push('<text x="' + (padL - 12) + '" y="' + (y + 4) + '" text-anchor="end" font-size="12" font-weight="700" fill="#0F172A">' + r.lbl + '</text>');
      if (r.v1 !== null && r.v2 !== null) {
        var x1 = padL + (r.v1 / 100) * cw;
        var x2 = padL + (r.v2 / 100) * cw;
        var col = r.d <= -5 ? "#0F766E" : (r.d >= 5 ? "#991B1B" : "#64748B");
        out.push('<line x1="' + x1.toFixed(1) + '" y1="' + y + '" x2="' + x2.toFixed(1) + '" y2="' + y + '" stroke="' + col + '" stroke-width="3"/>');
        out.push('<circle cx="' + x1.toFixed(1) + '" cy="' + y + '" r="6" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>');
        out.push('<circle cx="' + x2.toFixed(1) + '" cy="' + y + '" r="6.5" fill="#142B47"/>');
        var sign = r.d > 0 ? "+" : "";
        out.push('<text x="' + (padL + cw + 10) + '" y="' + (y + 4) + '" font-size="11.5" font-weight="700" fill="' + col + '">Δ ' + sign + fmt1(r.d) + ' pts</text>');
      } else {
        out.push('<text x="' + (padL + cw + 10) + '" y="' + (y + 4) + '" font-size="10.5" fill="#64748B">N/A o &lt; 10</text>');
      }
    });
    out.push('<circle cx="' + (padL + 10) + '" cy="11" r="4.5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/><text x="' + (padL + 20) + '" y="14.5" font-size="10" fill="#475569">Pulso ' + esc(longit.baseWaveLabel || "T1") + '</text>');
    out.push('<circle cx="' + (padL + 105) + '" cy="11" r="4.5" fill="#142B47"/><text x="' + (padL + 115) + '" y="14.5" font-size="10" fill="#0F172A">Pulso ' + esc(longit.primaryWaveLabel || "T2") + '</text>');
    out.push('</svg>');
    return out.join("");
  }

  function canvasToPngBytes(cv) {
    var b64 = cv.toDataURL("image/png").split(",")[1];
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function renderParetoPngBytes(jdrStats) {
    if (!jdrStats || !jdrStats.length || typeof document === "undefined") return null;
    var W = 1420, rowH = 74, padL = 470, padR = 250, padT = 44, padB = 56;
    var H = padT + jdrStats.length * rowH + padB;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
    var cw = W - padL - padR;
    [0, 25, 50, 75, 100].forEach(function (t) {
      var x = padL + (t / 100) * cw;
      g.save(); g.beginPath();
      if (t === 50) g.setLineDash([8, 6]);
      g.strokeStyle = t === 50 ? "#9A3412" : "#E5E7EB";
      g.lineWidth = t === 50 ? 2.4 : 1.4;
      g.moveTo(x, padT - 8); g.lineTo(x, H - padB); g.stroke(); g.restore();
      g.fillStyle = "#52525B"; g.font = "600 20px Arial, sans-serif"; g.textAlign = "center";
      g.fillText(t + " %", x, H - 18);
    });
    jdrStats.forEach(function (d, idx) {
      var y = padT + idx * rowH + 12;
      g.fillStyle = "#111827"; g.font = (idx < 3 ? "700" : "500") + " 21px Arial, sans-serif"; g.textAlign = "right";
      g.fillText(d.shortLabel, padL - 20, y + 30);
      g.fillStyle = "#F1F5F9"; g.fillRect(padL, y, cw, 42);
      g.fillStyle = idx < 3 ? "#142B47" : "#64748B";
      g.fillRect(padL, y, Math.max(4, ((d.unfavPct || 0) / 100) * cw), 42);
      g.fillStyle = "#111827"; g.font = "700 20px Arial, sans-serif"; g.textAlign = "left";
      var rTxt = d.rWithWB !== null ? (" (r=" + d.rWithWB.toFixed(2).replace(".", ",") + ")") : "";
      g.fillText(fmtPct(d.unfavPct) + rTxt, padL + cw + 14, y + 30);
    });
    return { bytes: canvasToPngBytes(cv), w: W, h: H };
  }

  function renderDumbbellPngBytes(longit) {
    if (!longit || longit.suppressed || typeof document === "undefined") return null;
    var W = 1360, H = 330, padL = 310, padR = 230, padT = 56, padB = 56;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
    var cw = W - padL - padR;
    [0, 25, 50, 75, 100].forEach(function (t) {
      var x = padL + (t / 100) * cw;
      g.save(); g.beginPath();
      if (t === 50 || t === 75) g.setLineDash([8, 6]);
      g.strokeStyle = t === 75 ? "#991B1B" : (t === 50 ? "#9A3412" : "#E5E7EB");
      g.lineWidth = (t === 50 || t === 75) ? 2.4 : 1.4;
      g.moveTo(x, padT - 8); g.lineTo(x, H - padB); g.stroke(); g.restore();
      g.fillStyle = "#52525B"; g.font = "600 20px Arial, sans-serif"; g.textAlign = "center";
      g.fillText(String(t), x, H - 18);
    });
    var rows = [
      { lbl: "PB · Personal", v1: longit.t1.pbMean, v2: longit.t2.pbMean, d: longit.deltaPB },
      { lbl: "WB · Laboral",  v1: longit.t1.wbMean, v2: longit.t2.wbMean, d: longit.deltaWB },
      { lbl: "CB · Clientes", v1: longit.t1.cbMean, v2: longit.t2.cbMean, d: longit.deltaCB }
    ];
    rows.forEach(function (r, idx) {
      var y = padT + idx * 72 + 30;
      g.fillStyle = "#111827"; g.font = "700 23px Arial, sans-serif"; g.textAlign = "right";
      g.fillText(r.lbl, padL - 22, y + 8);
      if (r.v1 !== null && r.v2 !== null) {
        var x1 = padL + (r.v1 / 100) * cw, x2 = padL + (r.v2 / 100) * cw;
        var col = r.d <= -5 ? "#0F766E" : (r.d >= 5 ? "#991B1B" : "#64748B");
        g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
        g.fillStyle = "#FFFFFF"; g.strokeStyle = "#64748B"; g.lineWidth = 4; g.beginPath(); g.arc(x1, y, 12, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#142B47"; g.beginPath(); g.arc(x2, y, 13, 0, Math.PI * 2); g.fill();
        g.fillStyle = col; g.font = "700 22px Arial, sans-serif"; g.textAlign = "left";
        g.fillText("Δ " + (r.d > 0 ? "+" : "") + fmt1(r.d) + " pts", padL + cw + 18, y + 8);
      } else {
        g.fillStyle = "#64748B"; g.font = "500 20px Arial, sans-serif"; g.textAlign = "left";
        g.fillText("N/A o < 10", padL + cw + 18, y + 8);
      }
    });
    g.fillStyle = "#FFFFFF"; g.strokeStyle = "#64748B"; g.lineWidth = 3; g.beginPath(); g.arc(padL + 16, 22, 8, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#52525B"; g.font = "600 19px Arial, sans-serif"; g.textAlign = "left"; g.fillText("Pulso " + (longit.baseWaveLabel || "T1"), padL + 32, 28);
    g.fillStyle = "#142B47"; g.beginPath(); g.arc(padL + 190, 22, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#111827"; g.fillText("Pulso " + (longit.primaryWaveLabel || "T2"), padL + 206, 28);
    return { bytes: canvasToPngBytes(cv), w: W, h: H };
  }

  // =========================================================================
  // 8. PURE CLIENT-SIDE STRICT ECMA-376 MONOCHROME OPENXML .DOCX BUILDER
  // =========================================================================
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
  function strBytes(s) { return new TextEncoder().encode(String(s)); }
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
    var total = off + cSize + 22;
    var out = new Uint8Array(total), pos = 0;
    locals.concat(centrals, [eocd]).forEach(function (part) { out.set(part, pos); pos += part.length; });
    return out;
  }

  // Strip illegal XML 1.0 control chars before escaping
  function xEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Strict ECMA-376 CT_PPrBase element order: pBdr -> shd -> spacing -> jc
  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 20;
    var col = opts.color || "111827";
    var sb = opts.before != null ? opts.before : 40;
    var sa = opts.after != null ? opts.after : 80;
    var pBdr = opts.leftAccent
      ? '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="111827"/></w:pBdr>'
      : (opts.topRule ? '<w:pBdr><w:top w:val="single" w:sz="12" w:space="6" w:color="111827"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var font = opts.serif ? "Times New Roman" : "Calibri";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var pb = opts.pageBreak ? '<w:r><w:br w:type="page"/></w:r>' : "";
    return '<w:p><w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="264" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + pb + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xEsc(text) + '</w:t></w:r></w:p>';
  }

  // Strict unique DrawingML IDs (docPr vs pic:cNvPr never collide)
  function imgXml(relId, cxEmu, cyEmu, alt, idNum) {
    var picId = idNum + 100;
    return '<w:p><w:pPr><w:spacing w:before="80" w:after="120"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing>'
      + '<wp:inline distT="0" distB="0" distL="0" distR="0">'
      + '<wp:extent cx="' + cxEmu + '" cy="' + cyEmu + '"/>'
      + '<wp:effectExtent l="0" t="0" r="0" b="0"/>'
      + '<wp:docPr id="' + idNum + '" name="GraficoCBI' + idNum + '" descr="' + xEsc(alt) + '"/>'
      + '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
      + '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
      + '<pic:pic><pic:nvPicPr><pic:cNvPr id="' + picId + '" name="img' + idNum + '.png"/><pic:cNvPicPr/></pic:nvPicPr>'
      + '<pic:blipFill><a:blip r:embed="' + relId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
      + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cxEmu + '" cy="' + cyEmu + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
      + '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }

  // Strict ECMA-376 CT_TblCellMar order: top -> left -> bottom -> right
  function tblXml(headers, rows, colWidths) {
    var totalW = 9360;
    var widths = colWidths || headers.map(function () { return Math.floor(totalW / headers.length); });
    var grid = "<w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>";
    var tblPr = '<w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>'
      + '<w:tblBorders>'
      + '<w:top w:val="single" w:sz="8" w:space="0" w:color="111827"/>'
      + '<w:left w:val="none"/>'
      + '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="111827"/>'
      + '<w:right w:val="none"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>'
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
        + '<w:color w:val="' + (opts.color || "111827") + '"/><w:sz w:val="' + (opts.sz || 17) + '"/></w:rPr>'
        + '<w:t xml:space="preserve">' + xEsc(txt) + '</w:t></w:r></w:p></w:tc>';
    }

    var trs = [];
    trs.push("<w:tr><w:trPr><w:tblHeader/></w:trPr>" + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F8F9FA", color: "111827", sz: 17 });
    }).join("") + "</w:tr>");

    rows.forEach(function (r) {
      if (r && r._suppressedRow) {
        var spanW = widths.slice(2).reduce(function (a, b) { return a + b; }, 0);
        trs.push("<w:tr>"
          + mkCell(r.name, widths[0], { color: "374151" })
          + mkCell(r.nLabel, widths[1], { color: "52525B", align: "right" })
          + mkCell(r.maskText, spanW, { span: headers.length - 2, diagHatch: true, italic: true, color: "52525B", align: "center", sz: 16 })
          + "</w:tr>");
      } else {
        trs.push("<w:tr>" + r.map(function (val, i) {
          var isObj = (val && typeof val === "object");
          return mkCell(isObj ? val.t : val, widths[i], isObj ? val : {});
        }).join("") + "</w:tr>");
      }
    });
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  // Strict ECMA-376 CT_PageMar (includes required header, footer, gutter attributes)
  function packageDocx(parts, title, mediaList) {
    mediaList = mediaList || [];
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      + 'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
      + 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      + 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'
      + parts.join("")
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1247" w:bottom="1134" w:left="1247" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'
      + '</w:body></w:document>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
    var docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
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
      { name: "word/_rels/document.xml.rels", content: docRels },
      { name: "docProps/core.xml", content: core }
    ];
    mediaList.forEach(function (m) { entries.push({ name: "word/" + m.relTarget, content: m.bytes }); });
    return buildZip(entries);
  }

  function triggerDownload(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime });
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, filename);
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  // Individual Editable .docx Report
  function downloadIndividualCbiDocx(opts) {
    var r = opts.res;
    var center = (opts.center || "BIVEC Open Lab").trim();
    var evalr = (opts.evaluator || "Evaluación anónima (0 PII)").trim();
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    var parts = [];
    var media = [];
    var sec = 1;

    parts.push(pXml(center.toUpperCase() + " · INFORME INDIVIDUAL DE DESGASTE OCUPACIONAL (CBI-19 v2.0)", { bold: true, size: 16, color: "52525B", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Informe Psicométrico de Burnout Laboral (CBI-19)", { bold: true, serif: true, size: 32, color: "111827", before: 20, after: 60 }));
    var metaLine = "Referencia: " + evalr + " | Fecha: " + dateStr + " | Registro lingüístico: " + (opts.registerLabel || "Tú (Molinero Ruiz, 2013)") + " | Manual BIVEC-MT-04 v2.0";
    if (opts.sgicHash) metaLine += " | Token SGIC 0-PII: " + opts.sgicHash;
    parts.push(pXml(metaLine, { size: 17, color: "52525B", before: 0, after: 100 }));
    if (opts.orgContext && (opts.orgContext.area || opts.orgContext.sede || opts.orgContext.tenure)) {
      parts.push(pXml("Contexto laboral declarado (0 PII): Área: " + (opts.orgContext.area || "Sin especificar") + " | Modalidad: " + (opts.orgContext.sede || "Sin especificar") + " | Antigüedad: " + (opts.orgContext.tenure || "Sin especificar"), { size: 16, color: "374151", before: 0, after: 100 }));
    }

    if (r.qualityFlags && r.qualityFlags.length) {
      parts.push(pXml("AVISO DE CALIDAD DEL PROTOCOLO (PARADATA): " + r.qualityFlags.join(" | ") + ". Interpretar con cautela o reaplicar leyendo con pausa.", { bold: true, size: 17, color: "111827", shade: "F8F9FA", leftAccent: true, before: 40, after: 120 }));
    }

    parts.push(pXml((sec++) + ". Puntuaciones por Subescala Independiente (0 a 100 · sin suma global)", { bold: true, size: 22, color: "111827", before: 80, after: 60 }));
    parts.push(tblXml(
      ["Subescala CBI-19", "Válidos", "Media (0-100)", "Nivel (Borritz / Creedy)"],
      [
        ["PB · Desgaste Personal", r.PB.answered + " / 6", fmt1(r.PB.score), r.PB.band.lbl],
        ["WB · Desgaste Laboral (wb7 inv.)", r.WB.answered + " / 7", fmt1(r.WB.score), r.WB.band.lbl],
        ["CB · Desgaste Clientes (" + (opts.targetNoun || "clientes") + ")", r.CB.omitted ? "Omitida" : (r.CB.answered + " / 6"), r.CB.omitted ? "N/A" : fmt1(r.CB.score), r.CB.band.lbl]
      ],
      [3500, 1200, 1500, 3160]
    ));

    if (opts.chartCanvas) {
      var pngBytes = canvasToPngBytes(opts.chartCanvas);
      media.push({ relId: "rIdImg1", relTarget: "media/cbi_ind.png", bytes: pngBytes });
      parts.push(pXml((sec++) + ". Perfil Gráfico por Subescala", { bold: true, size: 22, color: "111827", before: 140, after: 40 }));
      parts.push(imgXml("rIdImg1", 5832000, 1782000, "Perfil de subescalas CBI-19", 1));
    }

    if (opts.jdrAnswers && Object.keys(opts.jdrAnswers).length) {
      parts.push(pXml((sec++) + ". Factores Causales JD-R (Indicadores de 1 ítem para entrevista y acción)", { bold: true, size: 22, color: "111827", before: 120, after: 40 }));
      parts.push(pXml("Nota metodológica: los 6 drivers JD-R son indicadores diagnósticos operativos de 1 ítem (escala 1 a 5), no subescalas psicométricas multi-ítem.", { italic: true, size: 16, color: "52525B", before: 0, after: 60 }));
      var jRows = JDR_DRIVERS.map(function (d) {
        var v = opts.jdrAnswers[d.id];
        var st = v == null ? "Omitido" : (v <= 2 ? "Prioridad de ajuste" : (v === 3 ? "Intermedio" : "Factor protector"));
        return [d.shortLabel, v == null ? "NA" : (v + " / 5"), st];
      });
      parts.push(tblXml(["Factor JD-R", "Puntuación", "Lectura operativa"], jRows, [4600, 1400, 3360]));
    }

    if (r.alertPB75) {
      var hl = opts.helpline;
      var hlLine = hl
        ? ("Línea gratuita en " + hl.c + ": " + hl.n + " · Tel. " + hl.p + " · Emergencias: " + hl.e + " (" + hl.s + ").")
        : "Directorio gratuito internacional: https://findahelpline.com/ · Emergencias locales: 911 / 112.";
      parts.push(pXml("AVISO PREVENTIVO DE CUIDADO EMOCIONAL (PB ≥ 75): El desgaste personal alto converge con síntomas de depresión/ansiedad. Se recomienda valoración profesional voluntaria y tamizaje PHQ-9/GAD-7 (somosbivec.com/test-phq-gad-es/). " + hlLine, { bold: true, size: 17, color: "111827", shade: "F8F9FA", leftAccent: true, before: 120, after: 100 }));
    }

    parts.push(pXml("Referencias: Kristensen et al. (2005, Work & Stress); Borritz et al. (2006b, Occup Environ Med); Molinero Ruiz et al. (2013, Rev. Esp. Salud Pública); Manual Técnico BIVEC-MT-04 v2.0 (somosbivec.com/burnout-laboral/).", { italic: true, size: 16, color: "52525B", before: 140, after: 20 }));

    var bytes = packageDocx(parts, "Informe Burnout CBI-19: " + center, media);
    triggerDownload(bytes, "Informe_Burnout_CBI19_Editable_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  // Flagship B2B Executive Team Report (.docx) strictly matching Visual QA Rubric §3.1
  function buildExecutiveTeamDocxBytes(analysis, opts) {
    opts = opts || {};
    var orgName = (opts.orgName || "Organización Evaluada").trim();
    var waveTitle = (opts.waveTitle || ("Pulso " + analysis.overall.waveLabel)).trim();
    var regCode = opts.regCountry || "INT";
    var reg = REGULATORY_BRIDGES[regCode] || REGULATORY_BRIDGES.INT;
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

    var parts = [];
    var media = [];
    var ov = analysis.overall;
    var sec = 1;

    // PAGE 1: MONOCHROME EDITORIAL EXECUTIVE COVER
    parts.push(pXml("BIVEC OPEN LAB · INFORME EJECUTIVO DE DESGASTE OCUPACIONAL (CBI-19 · v2.0)", { bold: true, size: 16, color: "52525B", topRule: true, before: 0, after: 140 }));
    parts.push(pXml("Diagnóstico Organizacional de Burnout y Factores JD-R", { bold: true, serif: true, size: 42, color: "111827", before: 80, after: 100 }));
    parts.push(pXml(orgName + " · " + waveTitle + " · " + dateStr, { italic: true, serif: true, size: 22, color: "374151", before: 20, after: 200 }));

    parts.push(tblXml(
      ["Ficha técnica del diagnóstico", "Especificación verificada"],
      [
        ["Organización y oleada", orgName + " (" + waveTitle + ")"],
        ["Instrumento base", "Copenhagen Burnout Inventory (CBI-19 · 3 subescalas independientes) + 6 Drivers Causales JD-R"],
        ["Cobertura y control de calidad", (ov.suppressed ? ("< " + analysis.kThreshold + " protocolos válidos (cohorte protegida)") : (ov.n + " protocolos válidos de " + ov.totalReceived + " recibidos (" + ov.excludedQuality + " filtrados por control de calidad)"))],
        ["Privacidad y anti-reidentificación", "Arquitectura 0 PII · Umbral estricto k ≥ " + analysis.kThreshold + " por cohorte, área y subescala con supresión primaria y secundaria (anti-resta)"],
        ["Referencias interpretativas", "Umbrales Borritz et al. (2006b, ≥ 50) y Creedy et al. (2017, ≥ 75); MID grupal ≥ 5,0 pts; CIE-11 código QD85"],
        ["Marco regulatorio aplicable", reg.country + " · " + reg.law + " (uso preventivo complementario)"]
      ],
      [3400, 5960]
    ));

    parts.push(pXml("CLÁUSULA DE ALCANCE LEGAL: " + reg.clause, { size: 16, color: "374151", shade: "F8F9FA", leftAccent: true, before: 180, after: 60 }));

    if (ov.suppressed) {
      parts.push(pXml("PROTECCIÓN DE PRIVACIDAD ACTIVA (k ≥ " + analysis.kThreshold + ")", { bold: true, size: 24, color: "111827", pageBreak: true, before: 0, after: 80 }));
      parts.push(pXml("La base cargada contiene menos de " + analysis.kThreshold + " protocolos válidos en la oleada principal. Conforme a la política estricta 0-PII de BIVEC Open Lab, todas las medias, porcentajes por área, indicadores JD-R y comparativas longitudinales permanecen suprimidos para impedir cualquier reidentificación individual. Recolecta al menos " + analysis.kThreshold + " protocolos válidos antes de emitir el informe ejecutivo.", { size: 18, color: "111827", shade: "F8F9FA", leftAccent: true, before: 40, after: 120 }));
      return packageDocx(parts, "Informe Ejecutivo Protegido CBI-19: " + orgName, media);
    }

    // PAGE 2: EXECUTIVE KPI STRIP + DEPARTMENT HEATMAP (k >= 10 DIAGSTRIPE)
    parts.push(pXml((sec++) + ". Indicadores Ejecutivos Globales (Métrica 0 a 100)", { bold: true, size: 24, color: "111827", pageBreak: true, before: 0, after: 80 }));
    var cbValStr = ov.cbSuppressed ? ("Protegido (< " + analysis.kThreshold + ")") : (ov.cbMean !== null ? (fmt1(ov.cbMean) + " pts") : "N/A");
    var cbSubStr = ov.cbSuppressed ? "Privacidad 0 PII activa" : (ov.cbN >= analysis.kThreshold ? ("n = " + ov.cbN + " · ≥ 50: " + fmtPct(ov.cbGe50)) : "Sin puestos con atención directa");
    var pbValStr = ov.pbSuppressed ? ("Protegido (< " + analysis.kThreshold + ")") : (fmt1(ov.pbMean) + " pts");
    var wbValStr = ov.wbSuppressed ? ("Protegido (< " + analysis.kThreshold + ")") : (fmt1(ov.wbMean) + " pts");
    parts.push(tblXml(
      ["PB · Desgaste Personal", "WB · Desgaste Laboral", "CB · Clientes / Usuarios", "Brecha Atribución (WB − PB)"],
      [
        [
          { t: pbValStr, bold: true, sz: 20 },
          { t: wbValStr, bold: true, sz: 20 },
          { t: cbValStr, bold: true, sz: 20 },
          { t: ov.attributionGap !== null ? ((ov.attributionGap > 0 ? "+" : "") + fmt1(ov.attributionGap) + " pts") : "NA", bold: true, sz: 20 }
        ],
        [
          ov.pbSuppressed ? "Privacidad 0 PII" : ("≥ 50: " + fmtPct(ov.pbGe50) + " | ≥ 75: " + fmtPct(ov.pbGe75)),
          ov.wbSuppressed ? "Privacidad 0 PII" : ("≥ 50: " + fmtPct(ov.wbGe50) + " | ≥ 75: " + fmtPct(ov.wbGe75)),
          cbSubStr,
          attributionLabel(ov.attributionGap)
        ]
      ],
      [2340, 2340, 2340, 2340]
    ));

    if (ov.dutyOfCareTrigger) {
      parts.push(pXml("PROTOCOLO DUTY-OF-CARE ACTIVADO (PB ≥ 75 supera el 15 % global: " + fmtPct(ov.pbGe75) + "): Se recomienda activar comunicación confidencial universal de canales gratuitos de apoyo emocional (sin identificar individuos) y revisar de inmediato las cargas en unidades con mayor desgaste.", { bold: true, size: 17, color: "111827", shade: "F8F9FA", leftAccent: true, before: 100, after: 80 }));
    }

    parts.push(pXml((sec++) + ". Mapa de Calor por Área (Supresión Primaria y Secundaria k ≥ " + analysis.kThreshold + ")", { bold: true, size: 22, color: "111827", before: 140, after: 60 }));
    function riskCell(val, suppressed) {
      if (suppressed) return { t: "Protegido", italic: true, color: "52525B", diagHatch: true, align: "center", sz: 15 };
      if (val === null || val === undefined) return { t: "N/A", color: "52525B", align: "right" };
      var prefix = val >= 75 ? "● " : (val >= 50 ? "◐ " : "○ ");
      var fill = val >= 75 ? "E5E7EB" : (val >= 50 ? "F3F4F6" : "FFFFFF");
      return { t: prefix + fmt1(val), bold: val >= 50, fill: fill, align: "right" };
    }
    var hmRows = analysis.areas.map(function (a) {
      if (a.suppressed) {
        var isSec = a.suppressionReason === "secondary";
        var reasonTxt = isSec
          ? "Suprimido por protección anti-resta (supresión secundaria · 0 PII)"
          : "Suprimido (n < " + analysis.kThreshold + " · Privacidad 0 PII)";
        return { _suppressedRow: true, name: a.name, nLabel: isSec ? "Proteg." : ("< " + analysis.kThreshold), maskText: reasonTxt };
      }
      var pr = priorityTier(a);
      var nm = a.name + (a.lowPrecision ? " *" : "");
      return [
        { t: nm, bold: true },
        { t: String(a.n), align: "right" },
        riskCell(a.pbMean, a.pbSuppressed),
        riskCell(a.wbMean, a.wbSuppressed),
        riskCell(a.cbMean, a.cbSuppressed),
        a.wbSuppressed ? { t: "Proteg.", italic: true, color: "52525B", align: "center" } : { t: fmtPct(a.wbGe50), align: "right" },
        { t: pr.label, bold: pr.mod }
      ];
    });
    if (analysis.suppressedRollup) {
      var sr = analysis.suppressedRollup;
      hmRows.push([
        { t: sr.name, italic: true },
        { t: String(sr.n), align: "right" },
        riskCell(sr.pbMean, sr.pbSuppressed),
        riskCell(sr.wbMean, sr.wbSuppressed),
        riskCell(sr.cbMean, sr.cbSuppressed),
        sr.wbSuppressed ? { t: "Proteg.", italic: true, color: "52525B", align: "center" } : { t: fmtPct(sr.wbGe50), align: "right" },
        { t: "Agregado seguro", italic: true, color: "52525B" }
      ]);
    }
    parts.push(tblXml(
      ["Área / Unidad", "n", "PB", "WB", "CB", "% WB ≥ 50", "Prioridad"],
      hmRows,
      [2740, 740, 1120, 1120, 1120, 1220, 1300]
    ));
    parts.push(pXml("Nota. Doble codificación apta para impresión B/N: ○ Bajo (< 50,0) · ◐ Moderado (50,0-74,9) · ● Alto (≥ 75,0). * Unidades con 10 ≤ n < 25 presentan precisión estadística moderada (criterio CoPsoQ/ISTAS-21). Las celdas marcadas como 'Protegido' corresponden a subescalas o unidades con n < " + analysis.kThreshold + " o supresión secundaria anti-resta.", { italic: true, size: 15, color: "52525B", before: 40, after: 100 }));

    // SECTION: JD-R 6-DRIVER PARETO
    var imgCounter = 1;
    if (analysis.jdrStats && analysis.jdrStats.length) {
      parts.push(pXml((sec++) + ". Diagnóstico Causal: Pareto de 6 Factores JD-R (Bakker & Demerouti, 2023)", { bold: true, size: 22, color: "111827", before: 140, after: 40 }));
      parts.push(pXml("Porcentaje del equipo en exposición desfavorable (puntuación 1 o 2 en escala 1-5) y correlación empírica r con Desgaste Laboral (WB). Nota: indicadores diagnósticos internos de 1 ítem (no subescalas psicométricas multi-ítem).", { size: 16, color: "374151", before: 0, after: 60 }));
      var pPng = renderParetoPngBytes(analysis.jdrStats);
      if (pPng) {
        media.push({ relId: "rIdImgPareto", relTarget: "media/jdr_pareto.png", bytes: pPng.bytes });
        var cy = Math.round(5832000 * (pPng.h / pPng.w));
        parts.push(imgXml("rIdImgPareto", 5832000, cy, "Gráfico Pareto de 6 drivers JD-R", imgCounter++));
      }
    }

    // SECTION: LONGITUDINAL
    if (analysis.longitudinal && !analysis.longitudinal.suppressed) {
      var lg = analysis.longitudinal;
      var w1 = lg.baseWaveLabel || "T1", w2 = lg.primaryWaveLabel || "T2";
      parts.push(pXml((sec++) + ". Evolución Longitudinal " + w1 + " → " + w2 + " (Código Anónimo SGIC 0-PII)", { bold: true, size: 22, color: "111827", before: 140, after: 40 }));
      var dPng = renderDumbbellPngBytes(lg);
      if (dPng) {
        media.push({ relId: "rIdImgDumb", relTarget: "media/t1_t2.png", bytes: dPng.bytes });
        parts.push(imgXml("rIdImgDumb", 5832000, Math.round(5832000 * (dPng.h / dPng.w)), "Evolución longitudinal CBI-19", imgCounter++));
      }
      function midLabel(d) {
        if (d === null) return "N/A o < " + analysis.kThreshold;
        if (d <= -5.0) return "Mejoría grupal relevante (MID ≤ −5,0)";
        if (d >= 5.0) return "Deterioro grupal relevante (MID ≥ +5,0)";
        return "Dentro de estabilidad (|Δ| < 5,0)";
      }
      function mSdCell(m, sd, sup) {
        if (sup) return "Protegido (< " + analysis.kThreshold + ")";
        return m !== null ? (fmt1(m) + " ± " + fmt1(sd)) : "N/A";
      }
      parts.push(tblXml(
        ["Subescala", w1 + " (M ± DE)", w2 + " (M ± DE)", "Δ (" + w2 + " − " + w1 + ")", "Lectura grupal MID (≥ 5,0 pts)"],
        [
          ["PB · Personal", mSdCell(lg.t1.pbMean, lg.t1.pbSd, lg.t1.pbSuppressed), mSdCell(lg.t2.pbMean, lg.t2.pbSd, lg.t2.pbSuppressed), lg.deltaPB !== null ? ((lg.deltaPB > 0 ? "+" : "") + fmt1(lg.deltaPB)) : "N/A", midLabel(lg.deltaPB)],
          ["WB · Laboral",  mSdCell(lg.t1.wbMean, lg.t1.wbSd, lg.t1.wbSuppressed), mSdCell(lg.t2.wbMean, lg.t2.wbSd, lg.t2.wbSuppressed), lg.deltaWB !== null ? ((lg.deltaWB > 0 ? "+" : "") + fmt1(lg.deltaWB)) : "N/A", midLabel(lg.deltaWB)],
          ["CB · Clientes", mSdCell(lg.t1.cbMean, lg.t1.cbSd, lg.t1.cbSuppressed), mSdCell(lg.t2.cbMean, lg.t2.cbSd, lg.t2.cbSuppressed), lg.deltaCB !== null ? ((lg.deltaCB > 0 ? "+" : "") + fmt1(lg.deltaCB)) : "N/A", midLabel(lg.deltaCB)]
        ],
        [1700, 1750, 1750, 1260, 2900]
      ));
      var rciMsgs = [];
      if (lg.rciPB && !lg.rciPB.suppressed && lg.rciPB.nPairs >= analysis.kThreshold) {
        rciMsgs.push("PB (±16,3 pts; n = " + lg.rciPB.nPairs + "): " + lg.rciPB.improved + " mejoría fiable, " + lg.rciPB.unchanged + " estables, " + lg.rciPB.worsened + " deterioro fiable (dz = " + (lg.rciPB.dz != null ? String(lg.rciPB.dz).replace(".", ",") : "NA") + ")");
      }
      if (lg.rciWB && !lg.rciWB.suppressed && lg.rciWB.nPairs >= analysis.kThreshold) {
        rciMsgs.push("WB (±19,5 pts; n = " + lg.rciWB.nPairs + "): " + lg.rciWB.improved + " mejoría fiable, " + lg.rciWB.unchanged + " estables, " + lg.rciWB.worsened + " deterioro fiable (dz = " + (lg.rciWB.dz != null ? String(lg.rciWB.dz).replace(".", ",") : "NA") + ")");
      }
      if (rciMsgs.length) {
        parts.push(pXml("Seguimiento pareado SGIC 0-PII (" + lg.pairedCount + " pares: " + lg.pairedExactCount + " exactos + " + lg.pairedFuzzyCount + " LOO) con RCI 95 % (Jacobson & Truax, 1991): " + rciMsgs.join(" | ") + ".", { size: 16, color: "374151", before: 60, after: 80 }));
      }
    }

    // SECTION: 30-60-90 ACTION PLAN (ISO 45003:2021)
    var hasEmpiricalJdr = Boolean(analysis.jdrStats && analysis.jdrStats.length);
    var topDrivers = hasEmpiricalJdr ? analysis.jdrStats.slice(0, 3) : JDR_DRIVERS.slice(0, 3);
    parts.push(pXml((sec++) + ". Matriz de Acción Organizacional 30-60-90 Días (Jerarquía de Controles ISO 45003:2021)", { bold: true, size: 22, color: "111827", before: 140, after: 60 }));
    if (!hasEmpiricalJdr) {
      parts.push(pXml("Nota: La base cargada no incluyó indicadores JD-R válidos (o n < " + analysis.kThreshold + "); se presentan los 3 dominios organizacionales base recomendados por ISO 45003:2021 como guía inicial.", { italic: true, size: 15, color: "52525B", before: 0, after: 60 }));
    }
    var actRows = [];
    topDrivers.forEach(function (d, idx) {
      actRows.push(["0-30 días (Contención)", "#" + (idx + 1) + " " + d.shortLabel, d.plan30, d.owner, d.kpi]);
      actRows.push(["31-60 días (Rediseño)", "#" + (idx + 1) + " " + d.shortLabel, d.plan60, d.owner, d.kpi]);
    });
    actRows.push(["61-90 días (Re-pulso)", "Seguimiento integral", "Aplicar pulso longitudinal con emparejamiento SGIC 0-PII y verificar MID (≥ 5,0 pts) y RCI individual.", "Talento Humano / SST", "Tasa de respuesta ≥ 70 % y ΔWB ≤ −5,0 pts"]);
    parts.push(tblXml(
      ["Horizonte", "Driver Pareto", "Intervención estructural (organizacional)", "Responsable", "KPI verificable"],
      actRows,
      [1500, 1560, 3100, 1450, 1750]
    ));

    parts.push(pXml("Referencias científicas: Kristensen et al. (2005, Work & Stress); Borritz et al. (2006b, Occup Environ Med); Molinero Ruiz et al. (2013, Rev. Esp. Salud Pública); Bakker, Demerouti & Sanz-Vergel (2023, Annu Rev Organ Psychol); Sonnentag & Fritz (2007, J Occup Health Psychol); Audette et al. (2020, Educ Psychol Meas); Jacobson & Truax (1991, J Consult Clin Psychol). Generado localmente en somosbivec.com (0 PII).", { italic: true, size: 15, color: "52525B", before: 120, after: 20 }));

    return packageDocx(parts, "Informe Ejecutivo Burnout CBI-19: " + orgName, media);
  }

  /** El mismo análisis en el informe común de BIVEC. Conserva las reglas de privacidad: nada con menos de k personas. */
  function modeloEquipo(an, o) {
    o = o || {}; var ov = an.overall, k = an.kThreshold, reg = REGULATORY_BRIDGES[o.regCountry] || REGULATORY_BRIDGES.INT, S = [], T = function (pide, x, lista) { return { t: "texto", pide: pide, x: x || "", lista: lista ? 1 : 0 }; };
    var pr = "Protegido", v = function (m, s) { return s ? pr : m == null ? "No aplica" : fmt1(m); }, tono = function (m, s) { return s || m == null ? "E9EDF2" : m >= 75 ? "F9CFCB" : m >= 50 ? "FBE9B7" : "D5EFE0"; };
    var svgb = function (h, alt) { var w = h.match(/viewBox="0 0 (\d+) (\d+)"/); return { t: "svg", w: +w[1], h: +w[2], alt: alt, s: h.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" width="' + w[1] + '" height="' + w[2] + '" ').replace(/style="[^"]*"/, 'font-family="Arial, Helvetica, sans-serif"') }; };
    S.push({ h: "Motivo y alcance", b: [T("quién pidió el estudio y qué áreas incluye"), { t: "fijo", x: reg.clause }, { t: "nota", x: "Marco de referencia: " + reg.law + "." }] });
    S.push({ h: "Instrumento y procedimiento", b: [{ t: "fijo", x: "Se aplicó el Copenhagen Burnout Inventory en español (CBI-19). Cada escala va de 0 a 100: menos de 50 es bajo, de 50 a 74 moderado y desde 75 alto. " + ov.totalReceived + " personas respondieron y se usaron " + ov.n + " protocolos válidos." }, { t: "fijo", n: "Privacidad:", x: "las áreas o escalas con menos de " + k + " respuestas aparecen como protegidas, para que no se pueda reconocer a nadie." }] });
    var esc3 = [["Desgaste personal", ov.pbMean, ov.pbSuppressed, ov.pbGe50, ov.pbGe75], ["Desgaste por el trabajo", ov.wbMean, ov.wbSuppressed, ov.wbGe50, ov.wbGe75], ["Trato con personas", ov.cbMean, ov.cbSuppressed, ov.cbGe50, ov.cbGe75]];
    S.push({ h: "Resultado general", junto: 95, b: [{ t: "niveles", alt: "Promedio de cada escala", filas: esc3.map(function (x) { var no = x[2] || x[1] == null; return { n: x[0], v: no ? null : x[1], max: 100, txt: no ? v(x[1], x[2]) : fmt1(x[1]) + (x[1] >= 75 ? " · Alto" : x[1] >= 50 ? " · Moderado" : " · Bajo"), corte: 50, tramos: [[50, "BFE3CF"], [75, "FBE3A1"], [100, "F2A7A0"]], sub: no ? "" : "Personas en 50 o más: " + fmtPct(x[3]) + (x[4] != null ? ". En 75 o más: " + fmtPct(x[4]) : "") }; }) }].concat(ov.dutyOfCareTrigger ? [{ t: "fijo", n: "Atención prioritaria:", x: fmtPct(ov.pbGe75) + " del equipo tiene desgaste personal alto. Conviene comunicar a todo el personal los canales gratuitos de apoyo, sin señalar a nadie, y revisar las cargas de las áreas con más desgaste." }] : [], ov.attributionGap != null ? [{ t: "fijo", x: ov.attributionGap > 2 ? "El cansancio se atribuye sobre todo al trabajo." : ov.attributionGap < -2 ? "El cansancio personal es mayor que el atribuido al trabajo." : "El cansancio personal y el atribuido al trabajo están equilibrados." }] : []) });
    var F = [], C = [];
    an.areas.forEach(function (a) { if (a.suppressed) { F.push([a.name, a.suppressionReason === "secondary" ? pr : "< " + k, pr, pr, pr, pr, "—"]); C.push([, , "E9EDF2", "E9EDF2", "E9EDF2", "E9EDF2"]); return; } F.push([a.name + (a.lowPrecision ? " *" : ""), String(a.n), v(a.pbMean, a.pbSuppressed), v(a.wbMean, a.wbSuppressed), v(a.cbMean, a.cbSuppressed), a.wbSuppressed ? pr : fmtPct(a.wbGe50), priorityTier(a).label.replace(/^[^A-Za-zÁ-ú]+/, "").replace("Contención", "Mantener")]); C.push([, , tono(a.pbMean, a.pbSuppressed), tono(a.wbMean, a.wbSuppressed), tono(a.cbMean, a.cbSuppressed)]); });
    if (an.suppressedRollup) { var sr = an.suppressedRollup; F.push([sr.name, String(sr.n), v(sr.pbMean, sr.pbSuppressed), v(sr.wbMean, sr.wbSuppressed), v(sr.cbMean, sr.cbSuppressed), sr.wbSuppressed ? pr : fmtPct(sr.wbGe50), "—"]); C.push([, , tono(sr.pbMean, sr.pbSuppressed), tono(sr.wbMean, sr.wbSuppressed), tono(sr.cbMean, sr.cbSuppressed)]); }
    S.push({ h: "Resultado por área", b: [{ t: "tabla", cab: ["Área", "Personas", "Personal", "Trabajo", "Trato con personas", "Trabajo en 50 o más", "Prioridad"], an: [27, 12, 12, 12, 13, 13, 11], filas: F, tono: C, neg: [0] }, { t: "nota", x: "Verde: bajo. Amarillo: moderado. Rojo: alto. Gris: protegido o no aplica. Con asterisco: área de menos de 25 personas, el promedio es menos preciso." }] });
    if (an.jdrStats && an.jdrStats.length) S.push({ h: "Condiciones de trabajo que más pesan", junto: 90, b: [svgb(renderParetoSvg(an.jdrStats), "Condiciones de trabajo desfavorables"), { t: "nota", x: "Porcentaje del equipo que calificó cada condición con 1 o 2 sobre 5. La r indica cuánto se asocia con el desgaste por el trabajo; una asociación no prueba que sea la causa. Cada condición se mide con una sola pregunta." }] });
    var lg = an.longitudinal;
    if (lg && !lg.suppressed) {
      var w1 = lg.baseWaveLabel || "T1", w2 = lg.primaryWaveLabel || "T2", md = function (m, sd, s) { return s ? pr : m == null ? "—" : fmt1(m) + " ± " + fmt1(sd); }, dl = function (d) { return d == null ? ["—", "No comparable"] : [(d > 0 ? "+" : "") + fmt1(d), d <= -5 ? "Mejoría relevante" : d >= 5 ? "Deterioro relevante" : "Sin cambio relevante"]; }, rc = [];
      [["desgaste personal", lg.rciPB], ["desgaste por el trabajo", lg.rciWB]].forEach(function (x) { if (x[1] && !x[1].suppressed && x[1].nPairs >= k) rc.push("En " + x[0] + ", de " + x[1].nPairs + " personas comparadas, " + x[1].improved + " mejoraron, " + x[1].unchanged + " siguen igual y " + x[1].worsened + " empeoraron."); });
      S.push({ h: "Cambio entre " + w1 + " y " + w2, junto: 80, b: [svgb(renderDumbbellSvg(lg).replace("PB · Personal", "Personal").replace("WB · Laboral", "Trabajo").replace("CB · Clientes", "Trato con personas"), "Cambio entre oleadas"), { t: "tabla", cab: ["Escala", w1, w2, "Diferencia", "Lectura"], an: [30, 18, 18, 14, 24], filas: [["Desgaste personal", md(lg.t1.pbMean, lg.t1.pbSd, lg.t1.pbSuppressed), md(lg.t2.pbMean, lg.t2.pbSd, lg.t2.pbSuppressed)].concat(dl(lg.deltaPB)), ["Desgaste por el trabajo", md(lg.t1.wbMean, lg.t1.wbSd, lg.t1.wbSuppressed), md(lg.t2.wbMean, lg.t2.wbSd, lg.t2.wbSuppressed)].concat(dl(lg.deltaWB)), ["Trato con personas", md(lg.t1.cbMean, lg.t1.cbSd, lg.t1.cbSuppressed), md(lg.t2.cbMean, lg.t2.cbSd, lg.t2.cbSuppressed)].concat(dl(lg.deltaCB))], neg: [0] }, { t: "nota", x: "Promedio ± desviación estándar. En un equipo, el cambio es relevante desde 5 puntos." }].concat(rc.length ? [{ t: "fijo", x: rc.join(" ") }] : []) });
    }
    var hay = an.jdrStats && an.jdrStats.length, D = (hay ? an.jdrStats : JDR_DRIVERS).slice(0, 3), A = [];
    D.forEach(function (d) { A.push(["0 a 30 días", d.shortLabel, d.plan30, d.owner, d.kpi], ["31 a 60 días", d.shortLabel, d.plan60, d.owner, d.kpi]); });
    A.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }); A.push(["61 a 90 días", "Seguimiento", "Repetir la medición y comparar con esta.", "Talento Humano y seguridad laboral", "Responde al menos el 70 %. Baja de 5 puntos o más en desgaste por el trabajo."]);
    S.push({ h: "Conclusiones", b: [T("qué se concluye del equipo y qué áreas van primero")] });
    S.push({ h: "Plan de acción a 90 días", b: [{ t: "tabla", z: 8.5, cab: ["Plazo", "Condición", "Qué hacer", "Responsable", "Cómo se comprueba"], an: [12, 17, 34, 17, 20], filas: A, neg: [0] }].concat(hay ? [] : [{ t: "nota", x: "No hubo datos suficientes sobre condiciones de trabajo. Se proponen tres temas generales de la norma ISO 45003 como punto de partida." }], [T("acuerdos, presupuesto y ajustes al plan")]) });
    S.push({ h: "Alcance y confidencialidad", b: [{ t: "fijo", x: "El burnout es un fenómeno ocupacional (CIE-11, QD85) y no un diagnóstico. Los resultados describen al equipo; no deben usarse para identificar, evaluar o sancionar a una persona." }, { t: "nota", x: "Referencias: Kristensen et al. (2005), Work & Stress. Borritz et al. (2006), Occupational and Environmental Medicine. Molinero Ruiz et al. (2013), Revista Española de Salud Pública. Creedy et al. (2017). Bakker, Demerouti y Sanz-Vergel (2023), Annual Review of Organizational Psychology. ISO 45003:2021. Manual BIVEC-MT-04 v2.0." }] });
    return { test: "gcbi", corto: "Informe de burnout del equipo", titulo: "Informe de desgaste ocupacional del equipo", sub: "Copenhagen Burnout Inventory (CBI-19) y condiciones de trabajo", cabeza: "BIVEC Open Lab · Test de burnout CBI-19", pie: "BIVEC Open Lab · somosbivec.com/burnout-laboral · Manual BIVEC-MT-04 v2.0", archivo: "Informe_Burnout_Equipo_" + (String(o.orgName || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32) || "Equipo"), evaluador: "", centro: "", pais: o.regCountry,
      ficha: [["Organización", o.orgName || ""], ["Medición", o.waveTitle || ""], ["Fecha", new Date().toLocaleDateString("es-EC")], ["Protocolos válidos", ov.n + " de " + ov.totalReceived], ["País", reg.country], ["Solicitado por", ""]], secciones: S };
  }

  function downloadExecutiveTeamDocx(analysis, opts) {
    if (global.BivecInforme && !analysis.overall.suppressed) return global.BivecInforme.abrir(modeloEquipo(analysis, opts), { pro: Boolean(opts && opts.pro), wordLibre: true, alPagar: opts && opts.alPagar, aviso: opts && opts.aviso });
    var bytes = buildExecutiveTeamDocxBytes(analysis, opts);
    var orgName = (opts && opts.orgName ? opts.orgName : "Organización Evaluada").trim();
    var safeOrg = orgName.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 32) || "Equipo";
    triggerDownload(bytes, "Informe_Ejecutivo_Burnout_CBI19_" + safeOrg + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  // Export clean sample CSV derived from the EXACT SAME generateDemoRawRows() source!
  function downloadDemoCsv() {
    var hdr = ["sgic_hash", "sgic_loo", "oleada", "area", "sede", "antiguedad", "pb1", "pb2", "pb3", "pb4", "pb5", "pb6", "wb1", "wb2", "wb3", "wb4", "wb5", "wb6", "wb7", "cb1", "cb2", "cb3", "cb4", "cb5", "cb6", "jdr1", "jdr2", "jdr3", "jdr4", "jdr5", "jdr6"];
    var rawRows = generateDemoRawRows();
    var out = [hdr.join(",")];
    rawRows.forEach(function (r) {
      var cols = hdr.map(function (k) {
        if (k === "sgic_loo") return csvCell((r.sgic_loo || []).join("|"));
        return csvCell(r[k]);
      });
      out.push(cols.join(","));
    });
    triggerDownload(strBytes("\uFEFF" + out.join("\r\n")), "BIVEC_Demo_Pulso_Burnout_CBI19_T1_T2.csv", "text/csv;charset=utf-8");
  }

  global.BivecCbiV2 = {
    REGISTERS: REGISTERS,
    JDR_DRIVERS: JDR_DRIVERS,
    REGULATORY_BRIDGES: REGULATORY_BRIDGES,
    buildSgicHashes: buildSgicHashes,
    splitCsvRow: splitCsvRow,
    scoreRowObj: scoreRowObj,
    parseTeamCsv: parseTeamCsv,
    analyzeTeamCohort: analyzeTeamCohort,
    generateDemoRawRows: generateDemoRawRows,
    generateDemoRows: generateDemoRows,
    renderParetoSvg: renderParetoSvg,
    renderDumbbellSvg: renderDumbbellSvg,
    downloadIndividualCbiDocx: downloadIndividualCbiDocx,
    buildExecutiveTeamDocxBytes: buildExecutiveTeamDocxBytes,
    modeloEquipo: modeloEquipo,
    downloadExecutiveTeamDocx: downloadExecutiveTeamDocx,
    downloadDemoCsv: downloadDemoCsv,
    attributionLabel: attributionLabel,
    priorityTier: priorityTier,
    fmt1: fmt1,
    fmtPct: fmtPct,
    esc: esc
  };
})(window);

/* ==========================================================================
 * BIVEC Open Lab · Motor Determinista Oficial MDT-58 (Ecuador · 2026)
 * Normativa vigente: Decreto Ejecutivo 255 (2024), MDT-2024-196 (Anexo 3 / SUT),
 * MDT-2025-102 y reforma MDT-2025-186 (deroga MDT-2017-0082).
 * Cuestionario Oficial del Ministerio del Trabajo del Ecuador (58 ítems, 1-4).
 * 100 % determinista, 0 dependencias, paridad exacta con tabla oficial MDT.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BivecMDT58 = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LIKERT = [
    { v: 4, label: "Completamente de acuerdo", short: "Comp. de acuerdo" },
    { v: 3, label: "Parcialmente de acuerdo", short: "Parc. de acuerdo" },
    { v: 2, label: "Poco de acuerdo", short: "Poco de acuerdo" },
    { v: 1, label: "En desacuerdo", short: "En desacuerdo" }
  ];

  var DIMENSIONS = [
    { id: 1, code: "D1", name: "Carga y ritmo de trabajo", items: [1, 2, 3, 4], altoMax: 7, medioMax: 12, max: 16,
      actionAlto: "Redistribuir cargas laborales urgentes, auditar horas extra y establecer plazos realistas por puesto.",
      actionMedio: "Revisar picos de demanda mensual y fortalecer la planificación semanal de tareas." },
    { id: 2, code: "D2", name: "Desarrollo de competencias", items: [5, 6, 7, 8], altoMax: 7, medioMax: 12, max: 16,
      actionAlto: "Implementar plan formal de capacitación técnica, inducción por puesto y evaluación objetiva de desempeño.",
      actionMedio: "Documentar rutas de formación anual y espacios de retroalimentación semestral." },
    { id: 3, code: "D3", name: "Liderazgo", items: [9, 10, 11, 12, 13, 14], altoMax: 11, medioMax: 17, max: 24,
      actionAlto: "Programa obligatorio de liderazgo saludable para mandos medios, definición clara de metas y seguimiento participativo.",
      actionMedio: "Fortalecer reconocimiento al desempeño y sesiones periódicas de retroalimentación con jefaturas." },
    { id: 4, code: "D4", name: "Margen de acción y control", items: [15, 16, 17, 18], altoMax: 7, medioMax: 12, max: 16,
      actionAlto: "Abrir canales formales de participación antes de cambios de funciones y otorgar autonomía operativa por rol.",
      actionMedio: "Fomentar mesas de mejora continua y colaboración interáreas." },
    { id: 5, code: "D5", name: "Organización del trabajo", items: [19, 20, 21, 22, 23, 24], altoMax: 11, medioMax: 17, max: 24,
      actionAlto: "Reestructurar canales de comunicación interna, clarificar metas por cargo y garantizar ajustes razonables para personas con discapacidad.",
      actionMedio: "Estandarizar reuniones efectivas y difundir periódicamente los resultados de gestión." },
    { id: 6, code: "D6", name: "Recuperación", items: [25, 26, 27, 28, 29], altoMax: 9, medioMax: 15, max: 20,
      actionAlto: "Garantizar pausas activas obligatorias, respetar el derecho a la desconexión digital y ajustar turnos/jornadas.",
      actionMedio: "Promover pausas breves de recuperación y control de horarios fuera de jornada." },
    { id: 7, code: "D7", name: "Soporte y apoyo", items: [30, 31, 32, 33, 34], altoMax: 9, medioMax: 15, max: 20,
      actionAlto: "Activar protocolo de apoyo médico/psicológico y soporte a trabajadores sustitutos o con discapacidad; reforzar asistencia técnica.",
      actionMedio: "Consolidar redes de compañerismo y difundir canales de atención psicosocial y ocupacional." },
    { id: 8, code: "D8", name: "Otros puntos importantes", items: [35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58], altoMax: 48, medioMax: 72, max: 96,
      actionAlto: "Activar de inmediato el Protocolo Interno MDT-2025-102 (discriminación, acoso laboral y sexual), vigilancia médica ocupacional y plan de equilibrio vida-trabajo.",
      actionMedio: "Reforzar campañas preventivas de respeto, igualdad, salud ocupacional y conciliación laboral-familiar." }
  ];

  var SUBDIMENSIONS_D8 = [
    { id: "acoso_disc", name: "Acoso discriminatorio", items: [35, 38, 53, 56], altoMax: 7, medioMax: 12, max: 16, protocolAlert: true },
    { id: "acoso_lab", name: "Acoso laboral (mobbing)", items: [41, 50], altoMax: 3, medioMax: 6, max: 8, protocolAlert: true },
    { id: "acoso_sex", name: "Acoso sexual", items: [43, 48], altoMax: 3, medioMax: 6, max: 8, protocolAlert: true },
    { id: "adiccion", name: "Adicción al trabajo", items: [36, 45, 51, 55, 57], altoMax: 9, medioMax: 15, max: 20, protocolAlert: false },
    { id: "condiciones", name: "Condiciones del trabajo", items: [40, 47], altoMax: 3, medioMax: 6, max: 8, protocolAlert: false },
    { id: "doble_presencia", name: "Doble presencia (laboral-familiar)", items: [46, 49], altoMax: 3, medioMax: 6, max: 8, protocolAlert: false },
    { id: "estabilidad", name: "Estabilidad laboral y emocional", items: [37, 39, 42, 52, 54], altoMax: 9, medioMax: 15, max: 20, protocolAlert: false },
    { id: "salud", name: "Salud autopercibida", items: [44, 58], altoMax: 3, medioMax: 6, max: 8, protocolAlert: false }
  ];

  var ITEMS = [
    { n: 1, dim: 1, text: "Considero que son aceptables las solicitudes y requerimientos que me piden otras personas (compañeros de trabajo, usuarios, clientes)." },
    { n: 2, dim: 1, text: "Decido el ritmo de trabajo en mis actividades." },
    { n: 3, dim: 1, text: "Las actividades y/o responsabilidades que me fueron asignadas no me causan estrés." },
    { n: 4, dim: 1, text: "Tengo suficiente tiempo para realizar todas las actividades que me han sido encomendadas dentro de mi jornada laboral." },
    { n: 5, dim: 2, text: "Considero que tengo los suficientes conocimientos, habilidades y destrezas para desarrollar el trabajo para el cual fui contratado." },
    { n: 6, dim: 2, text: "En mi trabajo aprendo y adquiero nuevos conocimientos, habilidades y destrezas de mis compañeros de trabajo." },
    { n: 7, dim: 2, text: "En mi trabajo se cuenta con un plan de carrera, capacitación y/o entrenamiento para el desarrollo de mis conocimientos, habilidades y destrezas." },
    { n: 8, dim: 2, text: "En mi trabajo se evalúa objetiva y periódicamente las actividades que realizo." },
    { n: 9, dim: 3, text: "En mi trabajo se reconoce y se da crédito a la persona que realiza un buen trabajo o logran sus objetivos." },
    { n: 10, dim: 3, text: "Mi jefe inmediato está dispuesto a escuchar propuestas de cambio e iniciativas de trabajo." },
    { n: 11, dim: 3, text: "Mi jefe inmediato establece metas, plazos claros y factibles para el cumplimiento de mis funciones o actividades." },
    { n: 12, dim: 3, text: "Mi jefe inmediato interviene, brinda apoyo, soporte y se preocupa cuando tengo demasiado trabajo que realizar." },
    { n: 13, dim: 3, text: "Mi jefe inmediato me brinda suficientes lineamientos y retroalimentación para el desempeño de mi trabajo." },
    { n: 14, dim: 3, text: "Mi jefe inmediato pone en consideración del equipo de trabajo, las decisiones que pueden afectar a todos." },
    { n: 15, dim: 4, text: "En mi trabajo existen espacios de discusión para debatir abiertamente los problemas comunes y diferencias de opinión." },
    { n: 16, dim: 4, text: "Me es permitido realizar el trabajo con colaboración de mis compañeros de trabajo y/u otras áreas." },
    { n: 17, dim: 4, text: "Mi opinión es tomada en cuenta con respecto a fechas límites en el cumplimiento de mis actividades o cuando exista cambio en mis funciones." },
    { n: 18, dim: 4, text: "Se me permite aportar con ideas para mejorar las actividades y la organización del trabajo." },
    { n: 19, dim: 5, text: "Considero que las formas de comunicación en mi trabajo son adecuados, accesibles y de fácil comprensión." },
    { n: 20, dim: 5, text: "En mi trabajo se informa regularmente de la gestión y logros de la empresa o institución a todos los trabajadores y servidores." },
    { n: 21, dim: 5, text: "En mi trabajo se respeta y se toma en consideración las limitaciones de las personas con discapacidad para la asignación de roles y tareas." },
    { n: 22, dim: 5, text: "En mi trabajo tenemos reuniones suficientes y significantes para el cumplimiento de los objetivos." },
    { n: 23, dim: 5, text: "Las metas y objetivos en mi trabajo son claros y alcanzables." },
    { n: 24, dim: 5, text: "Siempre dispongo de tareas y actividades a realizar en mi jornada y lugar de trabajo." },
    { n: 25, dim: 6, text: "Después del trabajo tengo la suficiente energía como para realizar otras actividades." },
    { n: 26, dim: 6, text: "En mi trabajo se me permite realizar pausas de periodo corto para renovar y recuperar la energía." },
    { n: 27, dim: 6, text: "En mi trabajo tengo tiempo para dedicarme a reflexionar sobre mi desempeño en el trabajo." },
    { n: 28, dim: 6, text: "Tengo un horario y jornada de trabajo que se ajusta a mis expectativas y exigencias laborales." },
    { n: 29, dim: 6, text: "Todos los días siento que he descansado lo suficiente y que tengo la energía para iniciar mi trabajo." },
    { n: 30, dim: 7, text: "El trabajo está organizado de tal manera que fomenta la colaboración de equipo y el diálogo con otras personas." },
    { n: 31, dim: 7, text: "En mi trabajo percibo un sentimiento de compañerismo y bienestar con mis colegas." },
    { n: 32, dim: 7, text: "En mi trabajo se brinda el apoyo necesario a los trabajadores sustitutos o trabajadores con algún grado de discapacidad y enfermedad." },
    { n: 33, dim: 7, text: "En mi trabajo se me brinda ayuda técnica y administrativa cuando lo requiero." },
    { n: 34, dim: 7, text: "En mi trabajo tengo acceso a la atención de un médico, psicólogo, trabajadora social, consejero, etc. en situaciones de crisis y/o rehabilitación." },
    { n: 35, dim: 8, text: "En mi trabajo tratan por igual a todos, indistintamente la edad que tengan." },
    { n: 36, dim: 8, text: "Las directrices y metas que me autoimpongo, las cumplo dentro de mi jornada y horario de trabajo." },
    { n: 37, dim: 8, text: "En mi trabajo existe un buen ambiente laboral." },
    { n: 38, dim: 8, text: "Tengo un trabajo donde los hombres y mujeres tienen las mismas oportunidades." },
    { n: 39, dim: 8, text: "En mi trabajo me siento aceptado y valorado." },
    { n: 40, dim: 8, text: "Los espacios y ambientes físicos en mi trabajo brindan las facilidades para el acceso de las personas con discapacidad." },
    { n: 41, dim: 8, text: "Considero que mi trabajo está libre de amenazas, humillaciones, ridiculizaciones, burlas, calumnias o difamaciones reiteradas con el fin de causarme daño." },
    { n: 42, dim: 8, text: "Me siento estable a pesar de cambios que se presentan en mi trabajo." },
    { n: 43, dim: 8, text: "En mi trabajo estoy libre de conductas sexuales que afecten mi integridad física, psicológica y moral." },
    { n: 44, dim: 8, text: "Considero que el trabajo que realizo no me causa efectos negativos a mi salud física y mental." },
    { n: 45, dim: 8, text: "Me resulta fácil relajarme cuando no estoy trabajando." },
    { n: 46, dim: 8, text: "Siento que mis problemas familiares o personales no influyen en el desempeño de las actividades en el trabajo." },
    { n: 47, dim: 8, text: "Las instalaciones, ambientes, equipos, maquinaria y herramientas que utilizo para realizar el trabajo son las adecuadas para no sufrir accidentes de trabajo y enfermedades profesionales." },
    { n: 48, dim: 8, text: "Mi trabajo está libre de acoso sexual." },
    { n: 49, dim: 8, text: "En mi trabajo se me permite solucionar mis problemas familiares y personales." },
    { n: 50, dim: 8, text: "Tengo un trabajo libre de conflictos estresantes, rumores maliciosos o calumniosos sobre mi persona." },
    { n: 51, dim: 8, text: "Tengo un equilibrio y separo bien el trabajo de mi vida personal." },
    { n: 52, dim: 8, text: "Estoy orgulloso de trabajar en mi empresa o institución." },
    { n: 53, dim: 8, text: "En mi trabajo se respeta mi ideología, opinión política, religiosa, nacionalidad y orientación sexual." },
    { n: 54, dim: 8, text: "Mi trabajo y los aportes que realizo son valorados y me generan motivación." },
    { n: 55, dim: 8, text: "Me siento libre de culpa cuando no estoy trabajando en algo." },
    { n: 56, dim: 8, text: "En mi trabajo no existen espacios de uso exclusivo de un grupo determinado de personas ligados a un privilegio, por ejemplo, cafetería exclusiva, baños exclusivos, etc., mismo que causa malestar y perjudica mi ambiente laboral." },
    { n: 57, dim: 8, text: "Puedo dejar de pensar en el trabajo durante mi tiempo libre (pasatiempos, actividades de recreación, otros)." },
    { n: 58, dim: 8, text: "Considero que me encuentro física y mentalmente saludable." }
  ];

  var PEDVAL_LEVELS = {
    critical:   { key: "critical",   label: "ACTIVAR PROTOCOLO PEDVAL",     short: "Crítico · Activar PEDVAL", color: "#991B1B", bg: "#FEE2E2", hexColor: "991B1B", hexFill: "FEE2E2" },
    preventive: { key: "preventive", label: "Alerta preventiva (revisión)", short: "Alerta preventiva",        color: "#854D0E", bg: "#FEF9C3", hexColor: "854D0E", hexFill: "FEF9C3" },
    monitoring: { key: "monitoring", label: "Seguimiento preventivo",       short: "Seguimiento preventivo",   color: "#166534", bg: "#DCFCE7", hexColor: "166534", hexFill: "DCFCE7" },
    none:       { key: "none",       label: "Gestión IPER / SISAT",         short: "Gestión IPER / SISAT",     color: "#475569", bg: "#F8FAFC", hexColor: "475569", hexFill: "F8FAFC" }
  };

  function resolvePedvalLevel(isPedval, bandKey, unfavCount) {
    if (!isPedval) return "none";
    if (bandKey === "alto" || unfavCount > 0) return "critical"; // Rojo: Riesgo Alto O cualquier respuesta 1 o 2 (CC 99-22-IN/26)
    if (bandKey === "medio") return "preventive";                 // Ámbar: Riesgo Medio con 0% desfavorable (ej. todo "3")
    return "monitoring";                                          // Verde: Riesgo Bajo con 0% desfavorable
  }

  function classify(score, altoMax, medioMax) {
    if (score <= altoMax) return { key: "alto", label: "Riesgo Alto", color: "#B91C1C", bg: "#FEF2F2", priority: 3 };
    if (score <= medioMax) return { key: "medio", label: "Riesgo Medio", color: "#B45309", bg: "#FFFBEB", priority: 2 };
    return { key: "bajo", label: "Riesgo Bajo", color: "#0F766E", bg: "#ECFDF5", priority: 1 };
  }

  function calcValidity(arr) {
    var maxRun = 1, run = 1;
    for (var i = 1; i < arr.length; i++) {
      if (arr[i] === arr[i - 1]) { run++; if (run > maxRun) maxRun = run; }
      else run = 1;
    }
    var mean = arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
    var denom = arr.length > 1 ? (arr.length - 1) : 1;
    var variance = arr.reduce(function (a, b) { return a + Math.pow(b - mean, 2); }, 0) / denom;
    var irv = Math.sqrt(variance);
    var flags = [];
    if (maxRun >= 18) flags.push("LongString (" + maxRun + " respuestas idénticas seguidas)");
    if (irv < 0.25) flags.push("Variabilidad muy baja (IRV = " + irv.toFixed(2) + ")");
    return { longString: maxRun, irv: Number(irv.toFixed(3)), flags: flags, ok: flags.length === 0 };
  }

  function scoreIndividual(responses) {
    if (!Array.isArray(responses) || responses.length !== 58) {
      throw new Error("MDT-58 requiere exactamente 58 respuestas (valores 1 a 4).");
    }
    var clean = responses.map(function (v, idx) {
      var n = Number(v);
      if (!Number.isInteger(n) || n < 1 || n > 4) {
        throw new Error("Ítem " + (idx + 1) + " inválido (se espera entero 1 a 4).");
      }
      return n;
    });

    var total = clean.reduce(function (a, b) { return a + b; }, 0);
    var globalBand = classify(total, 116, 174);

    var dims = DIMENSIONS.map(function (d) {
      var sum = d.items.reduce(function (acc, itemNo) { return acc + clean[itemNo - 1]; }, 0);
      var band = classify(sum, d.altoMax, d.medioMax);
      var pct = Math.round(((sum - d.items.length) / (d.max - d.items.length)) * 1000) / 10;
      return {
        id: d.id, code: d.code, name: d.name, count: d.items.length,
        score: sum, min: d.items.length, max: d.max, favorablePct: pct,
        band: band,
        action: band.key === "alto" ? d.actionAlto : (band.key === "medio" ? d.actionMedio : "Mantener buenas prácticas y seguimiento anual en el SUT.")
      };
    });

    var subdims = SUBDIMENSIONS_D8.map(function (sd) {
      var sum = 0, unfavCount = 0;
      sd.items.forEach(function (itemNo) {
        var v = clean[itemNo - 1];
        sum += v;
        if (v <= 2) unfavCount++;
      });
      var band = classify(sum, sd.altoMax, sd.medioMax);
      var isPedval = Boolean(sd.protocolAlert);
      var pedvalLevel = resolvePedvalLevel(isPedval, band.key, unfavCount);
      var pm = PEDVAL_LEVELS[pedvalLevel];
      return {
        id: sd.id, name: sd.name, count: sd.items.length,
        score: sum, min: sd.items.length, max: sd.max,
        unfavCount: unfavCount,
        band: band,
        isPedval: isPedval,
        pedvalLevel: pedvalLevel,
        pedvalLabel: pm.label, pedvalColor: pm.color, pedvalBg: pm.bg,
        protocolAlert: pedvalLevel === "critical",
        protocolPreventive: pedvalLevel === "preventive"
      };
    });

    var protocolAlerts = subdims.filter(function (s) { return s.pedvalLevel === "critical"; });
    var preventivePedvalAlerts = subdims.filter(function (s) { return s.pedvalLevel === "preventive"; });
    var dimNameById = {};
    DIMENSIONS.forEach(function (d) { dimNameById[d.id] = d.code + ". " + d.name; });
    var topItems = ITEMS.map(function (it) {
      return { n: it.n, text: it.text, dimName: dimNameById[it.dim] || "", score: clean[it.n - 1] };
    }).filter(function (x) { return x.score <= 2; }).sort(function (a, b) { return a.score - b.score || a.n - b.n; }).slice(0, 8);

    return {
      instrument: "mdt-rps-58-ec-1.0",
      total: total,
      min: 58,
      max: 232,
      band: globalBand,
      dimensions: dims,
      subdimensionsD8: subdims,
      protocolAlerts: protocolAlerts,
      preventivePedvalAlerts: preventivePedvalAlerts,
      responses: clean,
      topItems: topItems,
      validity: calcValidity(clean)
    };
  }

  function normalizeAreaKey(raw) {
    var s = String(raw || "General").trim().replace(/\s+/g, " ").replace(/[.,;:\-]+$/, "");
    if (!s) return { key: "general", label: "General" };
    var key = s.toLowerCase().normalize ? s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : s.toLowerCase();
    return { key: key || "general", label: s };
  }

  function computeCronbachAlpha(matrix) {
    var n = matrix.length;
    if (n < 10 || !matrix[0] || matrix[0].length < 2) return null;
    var k = matrix[0].length;
    var sumItemVar = 0;
    var totals = new Array(n).fill(0);
    for (var j = 0; j < k; j++) {
      var m = 0;
      for (var i = 0; i < n; i++) { m += matrix[i][j]; totals[i] += matrix[i][j]; }
      m /= n;
      var v = 0;
      for (var i2 = 0; i2 < n; i2++) { var d = matrix[i2][j] - m; v += d * d; }
      sumItemVar += v / (n - 1);
    }
    var mt = totals.reduce(function (a, b) { return a + b; }, 0) / n;
    var vt = totals.reduce(function (a, x) { var d = x - mt; return a + d * d; }, 0) / (n - 1);
    if (vt <= 0) return null;
    var alpha = (k / (k - 1)) * (1 - (sumItemVar / vt));
    // Preserve true negative Cronbach's alpha (never clamp to 0) so inverted/corrupted responses are surfaced honestly
    return Number(Math.min(1, alpha).toFixed(3));
  }

  function summarizeSociodem(scoredList, kMin) {
    if (!scoredList || scoredList.length < kMin) return null;
    var fields = [
      { key: "sexo", label: "Sexo / Género" },
      { key: "edad_rango", label: "Rango de edad" },
      { key: "antiguedad", label: "Antigüedad laboral" },
      { key: "turno", label: "Jornada / turno" },
      { key: "puesto", label: "Nivel / tipo de puesto" }
    ];
    var out = {}, any = false;
    fields.forEach(function (f) {
      var buckets = {};
      scoredList.forEach(function (x) {
        var val = x.sociodem && x.sociodem[f.key] ? String(x.sociodem[f.key]).trim() : "";
        if (!val) return;
        if (!buckets[val]) buckets[val] = [];
        buckets[val].push(x);
      });
      var keys = Object.keys(buckets);
      if (!keys.length) return;
      any = true;
      var raw = keys.sort().map(function (lbl) {
        var arr = buckets[lbl];
        var mean = arr.reduce(function (a, r) { return a + r.res.total; }, 0) / arr.length;
        return { label: lbl, n: arr.length, pct: Number(((arr.length / scoredList.length) * 100).toFixed(1)), mean: Number(mean.toFixed(2)), band: classify(mean, 116, 174), suppressed: arr.length < kMin, secondarySuppressed: false };
      });
      if (raw.filter(function (b) { return b.suppressed; }).length === 1 && raw.length >= 2) {
        var vis = raw.filter(function (b) { return !b.suppressed; }).sort(function (a, b) { return a.n - b.n; });
        if (vis.length) { vis[0].suppressed = true; vis[0].secondarySuppressed = true; }
      }
      out[f.key] = { label: f.label, categories: raw };
    });
    return any ? out : null;
  }

  function scoreGroup(records, opts) {
    opts = opts || {};
    var minAreaN = Number(opts.minAreaN || 5);
    var areaCanonical = {};
    var scored = records.map(function (r) {
      var res = scoreIndividual(r.responses || r);
      var ak = normalizeAreaKey(r.area);
      if (!areaCanonical[ak.key]) areaCanonical[ak.key] = ak.label;
      return { res: res, areaKey: ak.key, area: areaCanonical[ak.key], sociodem: r.sociodem || null };
    });
    var n = scored.length;
    if (!n) return { n: 0, global: null, dimensions: [], subdimensionsD8: [], areas: [], suppressedAreas: [], areaDimMatrix: [], itemStats: [], sociodemSummary: null, reliability: null };

    var gSum = 0, gAlto = 0, gMedio = 0, gBajo = 0;
    scored.forEach(function (s) {
      gSum += s.res.total;
      if (s.res.band.key === "alto") gAlto++;
      else if (s.res.band.key === "medio") gMedio++;
      else gBajo++;
    });
    var gAvg = Math.round((gSum / n) * 100) / 100;
    var gBand = classify(gAvg, 116, 174);

    var dimAgg = DIMENSIONS.map(function (d, di) {
      var sum = 0, a = 0, m = 0, b = 0;
      scored.forEach(function (s) {
        var r = s.res.dimensions[di];
        sum += r.score;
        if (r.band.key === "alto") a++;
        else if (r.band.key === "medio") m++;
        else b++;
      });
      var avg = Math.round((sum / n) * 100) / 100;
      var band = classify(avg, d.altoMax, d.medioMax);
      return {
        id: d.id, code: d.code, name: d.name, avg: avg, max: d.max, band: band,
        countAlto: a, countMedio: m, countBajo: b,
        pctAlto: Math.round((a / n) * 1000) / 10,
        pctMedio: Math.round((m / n) * 1000) / 10,
        pctBajo: Math.round((b / n) * 1000) / 10,
        action: band.key === "alto" ? d.actionAlto : (band.key === "medio" ? d.actionMedio : "Mantener seguimiento preventivo anual en el SUT.")
      };
    });

    var subAgg = SUBDIMENSIONS_D8.map(function (sd, si) {
      var sum = 0, a = 0, m = 0, b = 0, unfavCount = 0, unfavRespondents = 0;
      scored.forEach(function (s) {
        var r = s.res.subdimensionsD8[si];
        sum += r.score;
        unfavCount += r.unfavCount;
        if (r.unfavCount > 0) unfavRespondents++;
        if (r.band.key === "alto") a++;
        else if (r.band.key === "medio") m++;
        else b++;
      });
      var avg = Math.round((sum / n) * 100) / 100;
      var band = classify(avg, sd.altoMax, sd.medioMax);
      var isPedval = Boolean(sd.protocolAlert);
      var unfavRespPct = Math.round((unfavRespondents / n) * 1000) / 10;
      var pedvalLevel = resolvePedvalLevel(isPedval, band.key, unfavCount + a);
      var pm = PEDVAL_LEVELS[pedvalLevel];
      // Distinguish isolated case (< 10% and non-alto band) vs collective/systemic risk while honoring CC 99-22-IN/26
      var pedvalScope = "none";
      var pedvalLabel = pm.label;
      if (isPedval && pedvalLevel === "critical") {
        if (band.key === "alto" || unfavRespPct >= 10) {
          pedvalScope = "collective";
          pedvalLabel = "Riesgo colectivo (" + unfavRespondents + "/" + n + " · " + unfavRespPct + " %) · Activar Protocolo PEDVAL";
        } else {
          pedvalScope = "isolated";
          pedvalLabel = "Caso(s) aislado(s) (" + unfavRespondents + "/" + n + " · " + unfavRespPct + " %) · Difundir canal confidencial PEDVAL (CC 99-22-IN/26)";
        }
      }
      return {
        id: sd.id, name: sd.name, avg: avg, max: sd.max, band: band,
        countAlto: a, countMedio: m, countBajo: b,
        pctAlto: Math.round((a / n) * 1000) / 10,
        pctMedio: Math.round((m / n) * 1000) / 10,
        pctBajo: Math.round((b / n) * 1000) / 10,
        unfavCount: unfavCount,
        unfavRespondents: unfavRespondents,
        unfavRespPct: unfavRespPct,
        isPedval: isPedval,
        pedvalLevel: pedvalLevel,
        pedvalScope: pedvalScope,
        pedvalLabel: pedvalLabel, pedvalColor: pm.color, pedvalBg: pm.bg,
        protocolAlert: pedvalLevel === "critical",
        protocolPreventive: pedvalLevel === "preventive"
      };
    });
    var groupProtocolAlerts = subAgg.filter(function (s) { return s.pedvalLevel === "critical"; });
    var groupPreventiveAlerts = subAgg.filter(function (s) { return s.pedvalLevel === "preventive"; });

    var areaMap = {};
    scored.forEach(function (s) {
      if (!areaMap[s.area]) areaMap[s.area] = [];
      areaMap[s.area].push(s.res);
    });
    var rawAreas = Object.keys(areaMap).sort().map(function (areaName) {
      var list = areaMap[areaName];
      var sTot = 0, aC = 0, mC = 0, bC = 0;
      list.forEach(function (r) {
        sTot += r.total;
        if (r.band.key === "alto") aC++;
        else if (r.band.key === "medio") mC++;
        else bC++;
      });
      var avg = Math.round((sTot / list.length) * 100) / 100;
      var dimCells = DIMENSIONS.map(function (d, di) {
        var dAvg = list.reduce(function (a, r) { return a + r.dimensions[di].score; }, 0) / list.length;
        var db = classify(dAvg, d.altoMax, d.medioMax);
        return { code: d.code, name: d.name, avg: Number(dAvg.toFixed(1)), max: d.max, band: db };
      });
      return {
        area: areaName, n: list.length, suppressed: list.length < minAreaN, secondarySuppressed: false,
        avg: avg, band: classify(avg, 116, 174),
        pctAlto: Math.round((aC / list.length) * 1000) / 10,
        pctMedio: Math.round((mC / list.length) * 1000) / 10,
        pctBajo: Math.round((bC / list.length) * 1000) / 10,
        dimensions: dimCells
      };
    });
    var primSup = rawAreas.filter(function (a) { return a.suppressed; });
    if (primSup.length === 1 && rawAreas.length >= 2) {
      var visSorted = rawAreas.filter(function (a) { return !a.suppressed; }).sort(function (a, b) { return a.n - b.n; });
      if (visSorted.length) {
        visSorted[0].suppressed = true;
        visSorted[0].secondarySuppressed = true;
      }
    }
    var areas = [], suppressedAreas = [], suppressedAreaKeys = {};
    rawAreas.forEach(function (a) {
      if (a.suppressed) {
        suppressedAreaKeys[normalizeAreaKey(a.area).key] = true;
        suppressedAreas.push({
          area: a.area,
          secondarySuppressed: a.secondarySuppressed,
          note: a.secondarySuppressed ? "Protegido (supresión secundaria anti-sustracción)" : "Protegido por LOPDP (n < " + minAreaN + ")"
        });
      } else {
        areas.push(a);
      }
    });
    var areaDimMatrix = areas.map(function (a) {
      return { area: a.area, n: a.n, avg: a.avg, band: a.band, dimensions: a.dimensions };
    });

    var flaggedCount = scored.filter(function (s) { return !s.res.validity.ok; }).length;
    var gDimNameById = {};
    DIMENSIONS.forEach(function (d) { gDimNameById[d.id] = d.code + ". " + d.name; });
    var itemStats = ITEMS.map(function (it) {
      var sumV = 0, unfav = 0, vals = [];
      var freq = [0, 0, 0, 0]; // index 0 = 1 (En desacuerdo) .. index 3 = 4 (Comp. acuerdo)
      scored.forEach(function (s) {
        var v = s.res.responses ? s.res.responses[it.n - 1] : 3;
        sumV += v; vals.push(v);
        if (v >= 1 && v <= 4) freq[v - 1]++;
        if (v <= 2) unfav++;
      });
      var meanV = sumV / n;
      var sdV = n > 1 ? Math.sqrt(vals.reduce(function (a, x) { return a + Math.pow(x - meanV, 2); }, 0) / (n - 1)) : 0;
      return {
        n: it.n, text: it.text, dimName: gDimNameById[it.dim] || "",
        meanScore: Number(meanV.toFixed(2)), sdScore: Number(sdV.toFixed(2)),
        unfavPct: Number(((unfav / n) * 100).toFixed(1)),
        freqPct: freq.map(function (c) { return Number(((c / n) * 100).toFixed(1)); })
      };
    });
    var topItems = itemStats
      .filter(function (it) { return it.unfavPct > 0 || it.meanScore < 2.50; })
      .sort(function (a, b) { return a.meanScore - b.meanScore || b.unfavPct - a.unfavPct || a.n - b.n; })
      .slice(0, 8);
    var alphaVal = computeCronbachAlpha(scored.map(function (s) { return s.res.responses; }));
    var sociodemSummary = summarizeSociodem(scored, minAreaN);

    return {
      n: n,
      minAreaN: minAreaN,
      globalSuppressed: n < minAreaN,
      flaggedCount: flaggedCount,
      global: {
        avg: gAvg, band: gBand,
        countAlto: gAlto, countMedio: gMedio, countBajo: gBajo,
        pctAlto: Math.round((gAlto / n) * 1000) / 10,
        pctMedio: Math.round((gMedio / n) * 1000) / 10,
        pctBajo: Math.round((gBajo / n) * 1000) / 10
      },
      dimensions: dimAgg,
      subdimensionsD8: subAgg,
      protocolAlerts: groupProtocolAlerts,
      preventivePedvalAlerts: groupPreventiveAlerts,
      itemStats: itemStats,
      topItems: topItems,
      areas: areas,
      suppressedAreas: suppressedAreas,
      suppressedAreaKeys: suppressedAreaKeys,
      areaDimMatrix: areaDimMatrix,
      sociodemSummary: sociodemSummary,
      reliability: alphaVal != null ? { cronbachAlpha: alphaVal, negativeAlphaWarning: alphaVal < 0, items: 58, n: n } : null
    };
  }

  function maskRawArea(areaName, suppressedAreaKeys, minAreaN) {
    if (!suppressedAreaKeys) return normalizeAreaKey(areaName).label;
    var ak = normalizeAreaKey(areaName);
    var kMin = Number(minAreaN) || 5;
    return suppressedAreaKeys[ak.key] ? ("Otras áreas (protegido n<" + kMin + ")") : ak.label;
  }

  function decodeCompactRow(compactStr, scoresJsonRaw) {
    var meta = {};
    try { meta = typeof scoresJsonRaw === "string" ? JSON.parse(scoresJsonRaw) : (scoresJsonRaw || {}); } catch (e) {}
    var s = String(compactStr || meta.compact || "");
    var arr = s.split("").slice(0, 58).map(function (c) { return Number(c); });
    if (arr.length !== 58 || !arr.every(function (v) { return v >= 1 && v <= 4; })) return null;
    return { area: meta.area || "General", responses: arr, sociodem: meta.sociodem || null };
  }

  return {
    VERSION: "2.1.0",
    INSTRUMENT_ID: "mdt-rps-58-ec-1.0",
    LEGAL_BASIS: "Decreto Ejecutivo 255 (2024), Acuerdo Ministerial MDT-2024-196 (Arts. 19-20 y Anexo 3 Art. 28 / SUT), AM MDT-2025-102 y reforma MDT-2025-186 (deroga MDT-2017-0082), Sentencia Corte Constitucional 99-22-IN/26, AM MSP 00004-2026 (SISAT) y LOPDP / Res. SPDP-SPD-2025-0030-R y SPDP-SPD-2026-0055-R.",
    LIKERT: LIKERT,
    PEDVAL_LEVELS: PEDVAL_LEVELS,
    DIMENSIONS: DIMENSIONS,
    SUBDIMENSIONS_D8: SUBDIMENSIONS_D8,
    ITEMS: ITEMS,
    classify: classify,
    resolvePedvalLevel: resolvePedvalLevel,
    normalizeAreaKey: normalizeAreaKey,
    maskRawArea: maskRawArea,
    decodeCompactRow: decodeCompactRow,
    scoreIndividual: scoreIndividual,
    scoreGroup: scoreGroup
  };
});

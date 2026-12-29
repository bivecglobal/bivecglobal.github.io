/* ==========================================================================
 * BIVEC Open Lab · Orientación Vocacional v2.0 Engine (Phase 2C)
 * - Dual-Mode Item Bank support: O*NET® Mini-IP 30 (CC BY-ND 4.0 / Dev License)
 *   vs. BIVEC-IP-30 v2.0-beta (CC BY 4.0 / CC0 1.0 · Calibration Beta)
 * - Embedded Optional BF-ES-20 (20 CC0 items) + 4 Work Values + 4 CDDQ/FOBO items
 * - Transparent Open-Formula Integrated Fit: Fit_Total = 100*(0.60*S_RIASEC + 0.25*S_VAL + 0.15*S_B5)
 * - Holland Structural Metrics (D, D_Iachan, Cons) + DECE Rojo/Amarillo/Verde Triage
 * - Dual University + Técnico Superior/FP tracks + 3-Tier AI Complementarity (ILO WP 140)
 * - Strict ECMA-376 Monochrome .docx Builders:
 *     (A) 1-Page Parent Summary Sheet (anti-conflict, never leaks family pressure item!)
 *     (B) 15-Minute Holland + Savickas DECE Counselor Interview Script
 * - Longitudinal T1 -> T2 0-PII Stability & 3x3 Triage Migration Tracker
 * License: CC BY 4.0 · https://somosbivec.com/orientacion-vocacional/
 * ========================================================================== */
(function (global) {
  "use strict";

  var RIASEC_ORDER = ["R", "I", "A", "S", "E", "C"];
  var RIASEC_NAMES = {
    R: "Realista", I: "Investigativo", A: "Artístico",
    S: "Social", E: "Empresarial", C: "Convencional"
  };
  var ARCHETYPE_ES = {
    R: "Constructor Técnico y Práctico",
    I: "Explorador Analítico y Científico",
    A: "Creador Visual y Expresivo",
    S: "Acompañante Humano y Educador",
    E: "Impulsor Estratégico y Líder",
    C: "Organizador Metódico y de Precisión"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function r1(v) { return Math.floor(v * 10 + 0.5 + 1e-12) / 10; }
  function clamp01(x) { return Math.max(0, Math.min(1, Number(x) || 0)); }

  // =========================================================================
  // 1. BF-ES-20 BRIEF MODULE SCORING (CC0-1.0 · ZERO FABRICATED NORMS)
  // =========================================================================
  function scoreBfEs20(answersMap, extData) {
    if (!extData || !extData.bf_es_20 || !answersMap) return null;
    var sums = { O: 0, C: 0, E: 0, A: 0, N: 0 };
    var cnts = { O: 0, C: 0, E: 0, A: 0, N: 0 };
    extData.bf_es_20.items.forEach(function (it) {
      var raw = Number(answersMap[it.bf_id]);
      if (Number.isFinite(raw) && raw >= 1 && raw <= 5) {
        var val = it.rev ? (6 - raw) : raw;
        sums[it.dom] += val;
        cnts[it.dom] += 1;
      }
    });
    var doms = ["O", "C", "E", "A", "N"];
    var complete = doms.every(function (d) { return cnts[d] >= 3; });
    if (!complete) return null;

    var means = {}, norm = {}, pct = {};
    doms.forEach(function (d) {
      var m = sums[d] / cnts[d];
      means[d] = Number(m.toFixed(2));
      norm[d] = Number(((m - 1) / 4).toFixed(4)); // exact [0, 1]
      pct[d] = Math.round(((m - 1) / 4) * 100);
    });
    return {
      source: "bf20",
      means: means,
      norm: norm,
      pct: pct,
      answeredCount: doms.reduce(function (a, d) { return a + cnts[d]; }, 0)
    };
  }

  // Convert full BF-ES-120 T-scores (20..80) to normalized [0, 1] for unified Fit_Total math
  function big5TToNorm(big5T) {
    if (!big5T) return null;
    var out = {};
    ["O", "C", "E", "A", "N"].forEach(function (d) {
      var t = Number(big5T[d]);
      out[d] = clamp01(((Number.isFinite(t) ? t : 50) - 20) / 60);
    });
    return out;
  }

  // =========================================================================
  // 2. TRANSPARENT OPEN-FORMULA INTEGRATED FIT (RIASEC + VALUES + BIG FIVE)
  // =========================================================================
  function computeValuesScore(userW, clusterV) {
    if (!userW || !clusterV || clusterV.length !== 4) return null;
    var keys = ["est", "aut", "imp", "inn"];
    var wSum = 0, penSum = 0;
    for (var i = 0; i < 4; i++) {
      var raw = Number(userW[keys[i]]);
      if (!Number.isFinite(raw) || raw < 1 || raw > 5) return null;
      var w = (raw - 1) / 4; // [0, 1]
      var v = clamp01(clusterV[i]);
      wSum += w;
      penSum += w * Math.max(0, w - v);
    }
    if (wSum <= 0.001) return 1.0;
    return clamp01(1 - (penSum / wSum));
  }

  function computeB5FitScore(b5Norm, cMeta) {
    if (!b5Norm || !cMeta || !cMeta.b5_profile || !cMeta.b5_weights) return null;
    var u = {
      O: clamp01(b5Norm.O),
      C: clamp01(b5Norm.C),
      E: clamp01(b5Norm.E),
      A: clamp01(b5Norm.A),
      ES: clamp01(1 - clamp01(b5Norm.N)) // Emotional Stability = 1 - Neuroticism
    };
    var dims = ["O", "C", "E", "A", "ES"];
    var wTot = 0, distSum = 0;
    dims.forEach(function (d) {
      var lam = Number(cMeta.b5_weights[d] || 0);
      var p = clamp01(cMeta.b5_profile[d]);
      wTot += lam;
      distSum += lam * Math.abs(u[d] - p);
    });
    if (wTot <= 1e-6) return 0.5;
    return clamp01(1 - (distSum / wTot));
  }

  function computeIntegratedMatches(baseMatches, extData, opts) {
    opts = opts || {};
    var flatProfile = Boolean(opts.flatProfile);
    var hasValues = Boolean(opts.valuesMap && ["est", "aut", "imp", "inn"].every(function (k) {
      var n = Number(opts.valuesMap[k]);
      return Number.isFinite(n) && n >= 1 && n <= 5;
    }));
    var b5Norm = opts.b5Norm || null;
    var hasB5 = Boolean(b5Norm && ["O", "C", "E", "A", "N"].every(function (d) { return Number.isFinite(Number(b5Norm[d])); }));

    var wR = 1.0, wV = 0.0, wB = 0.0, formulaLabel = "100 % RIASEC puro";
    if (hasValues && hasB5) {
      wR = 0.60; wV = 0.25; wB = 0.15;
      formulaLabel = "0,60·RIASEC + 0,25·Valores + 0,15·Big Five";
    } else if (hasValues) {
      wR = 0.72; wV = 0.28; wB = 0.0;
      formulaLabel = "0,72·RIASEC + 0,28·Valores";
    } else if (hasB5) {
      wR = 0.80; wV = 0.0; wB = 0.20;
      formulaLabel = "0,80·RIASEC + 0,20·Big Five";
    }

    var metaMap = (extData && extData.cluster_v2_meta) || {};
    var aiTiers = (extData && extData.ai_tiers) || {};

    var enriched = (baseMatches || []).map(function (m) {
      var cm = metaMap[m.cluster_id] || null;
      var sRiasec = flatProfile ? 0.50 : clamp01((Number(m.pearson_r || 0) + 1) / 2);
      var sVal = (hasValues && cm) ? computeValuesScore(opts.valuesMap, cm.values_vec) : null;
      var sB5 = (hasB5 && cm) ? computeB5FitScore(b5Norm, cm) : null;

      var effVR = wR, effVV = (sVal !== null ? wV : 0), effVB = (sB5 !== null ? wB : 0);
      var effSum = effVR + effVV + effVB;
      var composite = (effVR * sRiasec + effVV * (sVal || 0) + effVB * (sB5 || 0)) / (effSum || 1);
      var fitTotalPct = Math.max(0, Math.min(99, Math.round(composite * 100)));
      var fitRiasecPct = flatProfile ? 50 : Math.max(0, Math.min(99, Math.round(sRiasec * 100)));

      var aiObj = (cm && cm.ai_tier && aiTiers[cm.ai_tier]) ? aiTiers[cm.ai_tier] : null;

      return Object.assign({}, m, {
        s_riasec: Number(sRiasec.toFixed(4)),
        s_val: sVal !== null ? Number(sVal.toFixed(4)) : null,
        s_b5: sB5 !== null ? Number(sB5.toFixed(4)) : null,
        fit_riasec_pct: fitRiasecPct,
        fit_total_pct: fitTotalPct,
        formula_label: formulaLabel,
        has_integrated: hasValues || hasB5,
        ai_tier: cm ? cm.ai_tier : null,
        ai_tier_obj: aiObj,
        ai_note_es: cm ? cm.ai_note_es : "",
        university_tracks: (cm && cm.university_tracks) || [],
        fp_technical_tracks: (cm && cm.fp_technical_tracks) || []
      });
    });

    enriched.sort(function (a, b) {
      if (b.fit_total_pct !== a.fit_total_pct) return b.fit_total_pct - a.fit_total_pct;
      return b.pearson_r - a.pearson_r;
    });
    return enriched;
  }

  // =========================================================================
  // 3. HOLLAND STRUCTURAL METRICS & DECE ROJO / AMARILLO / VERDE TRIAGE
  // =========================================================================
  function computeLongString(ansArr) {
    if (!Array.isArray(ansArr) || !ansArr.length) return 0;
    var best = 1, cur = 1;
    for (var i = 1; i < ansArr.length; i++) {
      if (ansArr[i] !== null && ansArr[i] === ansArr[i - 1]) {
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 1;
      }
    }
    return best;
  }

  function computeHollandStructure(scores, rankedCodes) {
    var vals = RIASEC_ORDER.map(function (k) { return Number(scores[k] || 0); });
    var sortedDesc = vals.slice().sort(function (a, b) { return b - a; });
    var D = sortedDesc[0] - sortedDesc[5];
    var dIachan = Number((0.5 * (sortedDesc[0] - (sortedDesc[1] + sortedDesc[3]) / 2)).toFixed(2));
    var meanElev = Number((vals.reduce(function (a, b) { return a + b; }, 0) / 6).toFixed(1));

    var c1 = rankedCodes && rankedCodes[0] ? rankedCodes[0] : "R";
    var c2 = rankedCodes && rankedCodes[1] ? rankedCodes[1] : "I";
    var i1 = RIASEC_ORDER.indexOf(c1);
    var i2 = RIASEC_ORDER.indexOf(c2);
    var rawDist = Math.abs(i1 - i2);
    var hexDist = Math.min(rawDist, 6 - rawDist); // 1 = adjacent, 2 = alternate, 3 = opposite
    var cons = hexDist === 1 ? 3 : (hexDist === 2 ? 2 : 1);
    var consLabel = cons === 3 ? "Alta (adyacente en el hexágono)" : (cons === 2 ? "Media (alterna en el hexágono)" : "Baja (opuesta · perfil híbrido)");

    return {
      differentiation: D,
      iachan_d: dIachan,
      elevation_mean: meanElev,
      consistency: cons,
      consistency_label: consLabel,
      flat_strict: D <= 2,
      moderate_diff: D >= 3 && D <= 5,
      sharp_diff: D >= 7
    };
  }

  function computeDeceTriage(params) {
    params = params || {};
    var struct = params.structure || computeHollandStructure(params.scores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }, params.rankedCodes || RIASEC_ORDER);
    var ind = params.indecision || null; // { ind1, ind2, ind3, ind4 } (1..5; partial allowed!)
    function valid15(v) { var n = Number(v); return (v !== null && v !== undefined && v !== "" && Number.isFinite(n) && n >= 1 && n <= 5) ? n : null; }
    var v1 = ind ? valid15(ind.ind1) : null;
    var v2 = ind ? valid15(ind.ind2) : null;
    var v3 = ind ? valid15(ind.ind3) : null;
    var v4 = ind ? valid15(ind.ind4) : null;
    var indFilled = (v1 !== null && v2 !== null && v3 !== null && v4 !== null);
    var iSum = indFilled ? (v1 + v2 + v3 + v4) : null;
    var iMean = iSum !== null ? Number((iSum / 4).toFixed(2)) : null;
    var ind2Fobo = v2;
    var ind3Fam = v3;

    // Value-Interest Conflict Delta_VI on Top-1 pure RIASEC match
    var topPure = null;
    if (Array.isArray(params.matches) && params.matches.length) {
      topPure = params.matches.slice().sort(function (a, b) { return b.pearson_r - a.pearson_r; })[0];
    }
    var deltaVI = (topPure && topPure.s_val !== null && topPure.s_val !== undefined)
      ? Number((topPure.s_riasec - topPure.s_val).toFixed(3))
      : null;

    var longStr = params.longString != null ? Number(params.longString) : computeLongString(params.answers || []);
    var hasDurParam = params.durationSec !== undefined && params.durationSec !== null;
    var durSec = hasDurParam ? Number(params.durationSec) : 120;
    var speedInvalid = hasDurParam && (!Number.isFinite(durSec) || durSec < 45);
    var quarantined = Boolean(params.quarantined);
    var invalidProto = quarantined || longStr >= 18 || speedInvalid;

    // Big Five vulnerability / executive habits checks (consistent precedence: full BF-ES-120 > BF-ES-20!)
    var highN = false;
    var lowC = false;
    if (params.big5Enabled && params.big5T) {
      highN = Number(params.big5T.N) >= 63;
      lowC = Number(params.big5T.C) < 43;
    } else if (params.bf20 && params.bf20.means) {
      highN = params.bf20.means.N >= 4.0;
      lowC = params.bf20.means.C <= 2.4;
    }
    var top2 = {};
    if (params.rankedCodes && params.rankedCodes.length >= 2) {
      top2[params.rankedCodes[0]] = true;
      top2[params.rankedCodes[1]] = true;
    }
    var lowCOnIcr = lowC && Boolean(top2.I || top2.C || top2.R);

    var redReasons = [];
    if (invalidProto) {
      if (longStr >= 18) redReasons.push("Posible aquiescencia/patrón repetitivo (LongString = " + longStr + " ≥ 18)");
      else if (speedInvalid) redReasons.push("Tiempo acelerado o inválido (" + (Number.isFinite(durSec) ? (durSec + " s") : "ND") + " < 45 s; requiere reaplicación supervisada)");
      else if (quarantined) redReasons.push("Protocolo marcado en revisión de calidad (cuarentena automática; requiere verificación en entrevista)");
    }
    if (struct.differentiation <= 2 && ((iSum !== null && iSum >= 13) || (ind2Fobo !== null && ind2Fobo >= 4))) {
      redReasons.push("Perfil plano (D = " + struct.differentiation + " ≤ 2) combinado con alta indecisión o parálisis FOBO");
    }
    if (ind3Fam === 5 || (ind3Fam !== null && ind3Fam >= 4 && iSum !== null && iSum >= 14)) {
      redReasons.push("Conflicto o presión externa elevada respecto a la elección de carrera");
    }
    if (iSum !== null && iSum >= 15) {
      redReasons.push("Indecisión vocacional muy elevada (I_ind = " + iSum + "/20 ≥ 15): requiere acompañamiento estructurado");
    } else if (ind2Fobo === 5 && iSum !== null && iSum >= 13) {
      redReasons.push("Parálisis máxima por exceso de opciones (FOBO = 5/5) con indecisión elevada (I_ind = " + iSum + "/20)");
    }
    if (highN && iSum !== null && iSum >= 13) {
      redReasons.push("Alta reactividad emocional combinada con indecisión vocacional elevada (I_ind = " + iSum + "/20)");
    }

    var yellowReasons = [];
    if (struct.differentiation <= 2 && !redReasons.some(function (r) { return r.indexOf("Perfil plano") !== -1; })) {
      yellowReasons.push("Perfil indiferenciado (D = " + struct.differentiation + " ≤ 2): requiere talleres exploratorios prácticos");
    }
    if (struct.consistency === 1) {
      yellowReasons.push("Consistencia hexagonal baja (tipos opuestos): explorar carreras híbridas o interdisciplinarias");
    }
    if (deltaVI !== null && deltaVI >= 0.30) {
      yellowReasons.push("Tensión entre interés vocacional y valores laborales prioritarios (Δ_VI = " + deltaVI.toFixed(2).replace(".", ",") + ")");
    }
    if ((iSum !== null && iSum >= 10 && iSum < 15) || (struct.differentiation >= 3 && struct.differentiation <= 5)) {
      yellowReasons.push("Indecisión moderada/alta o diferenciación intermedia (D = " + struct.differentiation + (iSum !== null ? (", I_ind = " + iSum + "/20") : "") + ")");
    }
    if (ind2Fobo !== null && ind2Fobo >= 4 && !redReasons.some(function (r) { return r.indexOf("FOBO") !== -1; })) {
      yellowReasons.push("Bloqueo por temor a elegir mal / FOBO (" + ind2Fobo + "/5): acotar a 2 rutas contrastables");
    }
    if (ind3Fam === 4 && !redReasons.some(function (r) { return r.indexOf("presión externa") !== -1; })) {
      yellowReasons.push("Señal moderada-alta de presión externa respecto a la elección (explorar en privacidad)");
    }
    if (lowCOnIcr) {
      yellowReasons.push("Interés I/C/R combinado con baja Responsabilidad: reforzar hábitos de organización y estudio");
    }

    var level = "VERDE";
    var badge = "○ Verde · Exploración Guiada";
    var action = "Exploración autónoma con portales oficiales y verificación de 1 carrera universitaria + 1 técnica.";
    var reasons = [];
    if (redReasons.length) {
      level = "ROJO";
      badge = "● Rojo · Prioridad Alta (< 15 días)";
      action = "Agendar entrevista individual prioritaria con orientación/DECE (< 15 días) usando el guion de 15 minutos.";
      reasons = redReasons.concat(yellowReasons);
    } else if (yellowReasons.length) {
      level = "AMARILLO";
      badge = "◐ Amarillo · Prioridad Media";
      action = "Incluir en taller focalizado o sesión breve de contraste entre intereses, valores y rutas técnicas/universitarias.";
      reasons = yellowReasons;
    } else {
      reasons = ["Perfil diferenciado (D = " + struct.differentiation + "), consistencia " + (struct.consistency === 3 ? "alta" : "media") + " y sin alertas de bloqueo."];
    }

    return {
      level: level,
      badge: badge,
      action: action,
      reasons: reasons,
      structure: struct,
      indecision_sum: iSum,
      indecision_mean: iMean,
      indecision_items: (v1 !== null || v2 !== null || v3 !== null || v4 !== null) ? {
        ind1: v1, ind2: v2, ind3: v3, ind4: v4
      } : null,
      family_pressure_confidential_flag: Boolean(ind3Fam !== null && ind3Fam >= 4),
      delta_vi: deltaVI,
      invalid_protocol: invalidProto,
      long_string: longStr,
      duration_sec: Number.isFinite(durSec) ? durSec : 0
    };
  }

  // =========================================================================
  // 4. LONGITUDINAL T1 -> T2 0-PII STABILITY & 3x3 TRIAGE MIGRATION TRACKER
  // =========================================================================
  function pearsonVec(a, b) {
    if (!a || !b || a.length !== b.length || a.length < 3) return null;
    var ma = a.reduce(function (s, v) { return s + v; }, 0) / a.length;
    var mb = b.reduce(function (s, v) { return s + v; }, 0) / b.length;
    var num = 0, da = 0, db = 0;
    for (var i = 0; i < a.length; i++) {
      var x = a[i] - ma, y = b[i] - mb;
      num += x * y; da += x * x; db += y * y;
    }
    return (da > 1e-9 && db > 1e-9) ? Number((num / Math.sqrt(da * db)).toFixed(3)) : null;
  }

  function computeLongitudinalT1T2(records) {
    var byAlias = {};
    (records || []).forEach(function (rec, idx) {
      var key = String(rec.alias || "").trim().toUpperCase();
      if (!key) return;
      if (!byAlias[key]) byAlias[key] = [];
      byAlias[key].push(Object.assign({ _order: idx }, rec));
    });

    var pairs = [];
    var matrix = {
      ROJO: { ROJO: 0, AMARILLO: 0, VERDE: 0 },
      AMARILLO: { ROJO: 0, AMARILLO: 0, VERDE: 0 },
      VERDE: { ROJO: 0, AMARILLO: 0, VERDE: 0 }
    };

    Object.keys(byAlias).forEach(function (alias) {
      var list = byAlias[alias];
      if (list.length < 2) return;
      list.sort(function (a, b) {
        var wa = String(a.wave || "").toUpperCase() === "T1" ? 0 : (String(a.wave || "").toUpperCase() === "T2" ? 2 : 1);
        var wb = String(b.wave || "").toUpperCase() === "T1" ? 0 : (String(b.wave || "").toUpperCase() === "T2" ? 2 : 1);
        if (wa !== wb) return wa - wb;
        var ta = (a.ts_epoch != null && a.ts_epoch !== "" && Number.isFinite(Number(a.ts_epoch))) ? Number(a.ts_epoch) : (a.ts ? Date.parse(a.ts) : NaN);
        var tb = (b.ts_epoch != null && b.ts_epoch !== "" && Number.isFinite(Number(b.ts_epoch))) ? Number(b.ts_epoch) : (b.ts ? Date.parse(b.ts) : NaN);
        if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
        var ida = (a.id != null && a.id !== "") ? Number(a.id) : NaN;
        var idb = (b.id != null && b.id !== "") ? Number(b.id) : NaN;
        if (Number.isFinite(ida) && Number.isFinite(idb) && ida !== idb) return ida - idb;
        return a._order - b._order;
      });
      var r1Rec = list[0], r2Rec = list[list.length - 1];
      if (!r1Rec.result || !r2Rec.result || !r1Rec.result.scores || !r2Rec.result.scores) return;

      var v1 = RIASEC_ORDER.map(function (k) { return Number(r1Rec.result.scores[k] || 0); });
      var v2 = RIASEC_ORDER.map(function (k) { return Number(r2Rec.result.scores[k] || 0); });
      var rProf = pearsonVec(v1, v2);
      var d1 = r1Rec.result.differentiation_spread != null ? r1Rec.result.differentiation_spread : (Math.max.apply(null, v1) - Math.min.apply(null, v1));
      var d2 = r2Rec.result.differentiation_spread != null ? r2Rec.result.differentiation_spread : (Math.max.apply(null, v2) - Math.min.apply(null, v2));
      var deltaD = d2 - d1;
      var i1 = (r1Rec.triage && r1Rec.triage.indecision_sum != null) ? r1Rec.triage.indecision_sum : null;
      var i2 = (r2Rec.triage && r2Rec.triage.indecision_sum != null) ? r2Rec.triage.indecision_sum : null;
      var deltaInd = (i1 !== null && i2 !== null) ? (i2 - i1) : null;

      var t1Lvl = (r1Rec.triage && r1Rec.triage.level) ? r1Rec.triage.level : "VERDE";
      var t2Lvl = (r2Rec.triage && r2Rec.triage.level) ? r2Rec.triage.level : "VERDE";
      if (matrix[t1Lvl] && matrix[t1Lvl][t2Lvl] !== undefined) matrix[t1Lvl][t2Lvl]++;

      var p1 = r1Rec.result.primary_area || "";
      var p2 = r2Rec.result.primary_area || "";
      pairs.push({
        alias: alias,
        codeT1: r1Rec.result.holland_code_3 || "",
        codeT2: r2Rec.result.holland_code_3 || "",
        firstLetterStable: Boolean(p1 && p1 === p2),
        r_t1_t2: rProf,
        dT1: d1, dT2: d2, deltaD: deltaD,
        flatResolved: (d1 <= 2 && d2 >= 3),
        iT1: i1, iT2: i2, deltaInd: deltaInd,
        triageT1: t1Lvl, triageT2: t2Lvl
      });
    });

    var rVals = pairs.map(function (p) { return p.r_t1_t2; }).filter(function (v) { return v !== null; });
    var indDeltas = pairs.map(function (p) { return p.deltaInd; }).filter(function (v) { return v !== null; });
    var flatAtT1 = pairs.filter(function (p) { return p.dT1 <= 2; });
    var flatResolvedCnt = flatAtT1.filter(function (p) { return p.flatResolved; }).length;
    var stableFirst = pairs.filter(function (p) { return p.firstLetterStable; }).length;

    return {
      nPairs: pairs.length,
      meanR: rVals.length ? Number((rVals.reduce(function (a, b) { return a + b; }, 0) / rVals.length).toFixed(3)) : null,
      firstLetterStablePct: pairs.length ? r1((stableFirst / pairs.length) * 100) : null,
      meanDeltaD: pairs.length ? r1(pairs.reduce(function (a, b) { return a + b.deltaD; }, 0) / pairs.length) : null,
      meanDeltaInd: indDeltas.length ? r1(indDeltas.reduce(function (a, b) { return a + b; }, 0) / indDeltas.length) : null,
      flatT1Count: flatAtT1.length,
      flatResolvedCount: flatResolvedCnt,
      flatResolvedPct: flatAtT1.length ? r1((flatResolvedCnt / flatAtT1.length) * 100) : null,
      migrationMatrix: matrix,
      pairs: pairs
    };
  }

  // =========================================================================
  // 5. PURE CLIENT-SIDE STRICT ECMA-376 MONOCHROME .DOCX ENGINE (ARTIFACTS A & B)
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
    var now = new Date();
    var dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    entries.forEach(function (e) {
      var nm = strBytes(e.name);
      var dt = (e.content instanceof Uint8Array) ? e.content : strBytes(e.content);
      var crc = crc32(dt);
      var lh = new Uint8Array(30 + nm.length);
      var dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true); dv.setUint16(8, 0, true);
      dv.setUint16(10, dosTime, true); dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, dt.length, true); dv.setUint32(22, dt.length, true);
      dv.setUint16(26, nm.length, true); lh.set(nm, 30);
      locals.push(lh, dt);

      var ch = new Uint8Array(46 + nm.length);
      var cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true); cdv.setUint16(4, 20, true); cdv.setUint16(6, 20, true); cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(12, dosTime, true); cdv.setUint16(14, dosDate, true);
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

  function xEsc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function pXml(text, opts) {
    opts = opts || {};
    var sz = opts.size || 19;
    var col = opts.color || "111827";
    var sb = opts.before != null ? opts.before : 30;
    var sa = opts.after != null ? opts.after : 60;
    var line = opts.line || 245;
    var pBdr = opts.leftAccent
      ? '<w:pBdr><w:left w:val="single" w:sz="16" w:space="8" w:color="111827"/></w:pBdr>'
      : (opts.topRule ? '<w:pBdr><w:top w:val="single" w:sz="12" w:space="5" w:color="111827"/></w:pBdr>' : "");
    var shd = opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shade + '"/>' : "";
    var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
    var font = opts.serif ? "Georgia" : "IBM Plex Sans";
    var rPr = '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>'
      + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
      + '<w:color w:val="' + col + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr>';
    var lines = String(text == null ? "" : text).split(/\r?\n/);
    var runsXml = lines.map(function (ln, idx) {
      return (idx > 0 ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + xEsc(ln) + '</w:t>';
    }).join("");
    return '<w:p><w:pPr>' + pBdr + shd + '<w:spacing w:before="' + sb + '" w:after="' + sa + '" w:line="' + line + '" w:lineRule="auto"/>' + jc + '</w:pPr>'
      + '<w:r>' + rPr + runsXml + '</w:r></w:p>';
  }

  // Strict ECMA-376 CT_TblCellMar order: top -> left -> bottom -> right
  function tblXml(headers, rows, colWidths, szCell) {
    var totalW = 9600; // cleanly inside A4 printable width (11906 - 2*1134 = 9638 dxa)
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
      + '<w:tblCellMar><w:top w:w="55" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="55" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    function mkCell(txt, w, opts) {
      opts = opts || {};
      var shdXml = opts.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + opts.fill + '"/>' : "";
      var jc = opts.align ? '<w:jc w:val="' + opts.align + '"/>' : "";
      var cSz = opts.sz || szCell || 16;
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + shdXml + '</w:tcPr>'
        + '<w:p><w:pPr><w:spacing w:before="15" w:after="15" w:line="230" w:lineRule="auto"/>' + jc + '</w:pPr><w:r>'
        + '<w:rPr><w:rFonts w:ascii="IBM Plex Sans" w:hAnsi="IBM Plex Sans"/>'
        + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "")
        + '<w:color w:val="' + (opts.color || "111827") + '"/><w:sz w:val="' + cSz + '"/><w:szCs w:val="' + cSz + '"/></w:rPr>'
        + '<w:t xml:space="preserve">' + xEsc(txt) + '</w:t></w:r></w:p></w:tc>';
    }

    var trs = ["<w:tr><w:trPr><w:tblHeader/></w:trPr>" + headers.map(function (h, i) {
      return mkCell(h, widths[i], { bold: true, fill: "F8F9FA", color: "111827", sz: (szCell || 16) });
    }).join("") + "</w:tr>"];

    rows.forEach(function (r) {
      trs.push("<w:tr>" + r.map(function (v, i) {
        var isO = v && typeof v === "object";
        return mkCell(isO ? v.t : v, widths[i], isO ? v : {});
      }).join("") + "</w:tr>");
    });
    return "<w:tbl>" + tblPr + grid + trs.join("") + "</w:tbl>";
  }

  function packageDocx(parts, title, compactMargins) {
    var nowIso = new Date().toISOString().slice(0, 10) + "T12:00:00Z";
    var mar = compactMargins
      ? '<w:pgMar w:top="850" w:right="1134" w:bottom="850" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/>'
      : '<w:pgMar w:top="1080" w:right="1134" w:bottom="1080" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>';
    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
      + parts.join("")
      + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' + mar + '</w:sectPr>'
      + '</w:body></w:document>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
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

  function triggerDownload(bytes, filename, mime) {
    var blob = new Blob([bytes], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  // ARTIFACT A: STRICTLY 1-PAGE MONOCHROME PARENT SUMMARY SHEET
  // ETHICAL GUARD: NEVER reveals raw score or existence of student's "presión familiar" answer!
  function buildParentSummaryDocxBytes(opts) {
    opts = opts || {};
    var res = opts.result;
    var alias = (opts.alias || "Estudiante (0 PII)").trim();
    var org = (opts.orgName || "Departamento de Orientación / BIVEC Open Lab").trim();
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    var top3 = (res && res.ranked_areas ? res.ranked_areas.slice(0, 3) : []);
    var pCode = res && res.primary_area ? res.primary_area : "I";
    var arch = ARCHETYPE_ES[pCode] || "Explorador Vocacional";
    var matches = (opts.enrichedMatches || (res && res.top_career_matches) || []).slice(0, 3);
    var portals = (opts.portals || []).filter(function (p) {
      return !(opts.itemMode === "bivec_beta" && /O\*NET|miproximopaso/i.test(String(p.name || "") + String(p.url || "")));
    }).slice(0, 2);
    var isBeta = opts.itemMode === "bivec_beta";

    var parts = [];
    parts.push(pXml(org.toUpperCase() + " · RESUMEN PARA FAMILIAS (1 PÁGINA · 0 PII)", { bold: true, size: 15, color: "52525B", topRule: true, before: 0, after: 30, line: 220 }));
    parts.push(pXml("Guía de Acompañamiento Vocacional en Casa", { bold: true, serif: true, size: 28, color: "111827", before: 10, after: 35, line: 240 }));
    parts.push(pXml("Referencia: " + alias + " | Fecha: " + dateStr + " | Código Holland: " + (res.holland_code_3 || "---") + " (" + arch + ")" + (isBeta ? " | BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS]" : ""), { size: 16, color: "374151", before: 0, after: 70, line: 225 }));

    parts.push(pXml("1. Qué significa (y qué NO significa) este resultado", { bold: true, size: 18, color: "111827", before: 40, after: 30, line: 225 }));
    parts.push(pXml("• NO es una prueba de inteligencia ni una sentencia definitiva: refleja las actividades que hoy despiertan mayor curiosidad e interés.\n• Las rutas universitarias y las carreras técnicas superiores (FP / Tecnólogos de 2 a 3 años) son caminos igual de valiosos y complementarios.\n• El mejor acompañamiento familiar abre preguntas y contrasta datos reales de empleo, sin imponer una única opción.", { size: 16, color: "111827", shade: "F8F9FA", leftAccent: true, before: 0, after: 75, line: 230 }));

    parts.push(pXml("2. Sus 3 áreas de mayor interés y dos rutas reales para explorar juntos", { bold: true, size: 18, color: "111827", before: 30, after: 35, line: 225 }));
    var areaLine = top3.map(function (a, i) { return (i + 1) + ". " + a.name_es + " (" + a.code + ": " + a.score + "/20)"; }).join("   ·   ");
    parts.push(pXml(areaLine, { bold: true, size: 16, color: "111827", before: 0, after: 55, line: 220 }));

    var routeRows = matches.map(function (m, idx) {
      var uTxt = (m.university_tracks && m.university_tracks.length) ? m.university_tracks.slice(0, 2).join(" · ") : m.name_es;
      var fpTxt = (m.fp_technical_tracks && m.fp_technical_tracks.length) ? m.fp_technical_tracks.slice(0, 2).join(" · ") : "Consultar oferta técnica oficial";
      var aiTxt = m.ai_tier_obj ? m.ai_tier_obj.short : "Ver panorama laboral";
      return [
        { t: "#" + (idx + 1) + " " + m.name_es + " (" + (m.fit_total_pct != null ? m.fit_total_pct : m.fit_pct) + " %)", bold: true },
        uTxt,
        fpTxt,
        aiTxt
      ];
    });
    parts.push(tblXml(
      ["Familia afinidad", "Ruta Universitaria", "Ruta Técnico Superior / FP (2-3 años)", "Horizonte IA (OIT)"],
      routeRows,
      [2500, 2500, 2700, 1900],
      15
    ));

    // ZERO-SIDE-CHANNEL ETHICAL GUARD: 100% unconditional identical text regardless of student's ind3 answer!
    var valTopTxt = "Sin valores priorizados registrados";
    if (opts.valuesMap && opts.extData && opts.extData.work_values_4) {
      var vSorted = opts.extData.work_values_4.slice().sort(function (a, b) {
        return Number(opts.valuesMap[b.id] || 0) - Number(opts.valuesMap[a.id] || 0);
      });
      var answeredVals = vSorted.filter(function (v) { return Number(opts.valuesMap[v.id]) >= 1; });
      if (answeredVals.length) {
        valTopTxt = answeredVals.slice(0, 2).map(function (v) { return v.label + " (" + opts.valuesMap[v.id] + "/5)"; }).join(" · ");
      }
    }
    var universalTip = "Cómo acompañar sin imponer: escuchar primero las opciones que más entusiasman al estudiante, validar que explorar o ajustar ideas es parte saludable de la madurez vocacional y comparar juntos datos oficiales de empleo fortalece su compromiso académico.";
    parts.push(pXml("3. Prioridades laborales y acompañamiento saludable", { bold: true, size: 18, color: "111827", before: 70, after: 30, line: 225 }));
    parts.push(pXml("Valores laborales prioritarios: " + valTopTxt + ". " + universalTip, { size: 16, color: "374151", before: 0, after: 65, line: 230 }));

    parts.push(pXml("4. Tres conversaciones útiles en casa esta semana", { bold: true, size: 18, color: "111827", before: 30, after: 30, line: 225 }));
    var fallbackPortal = isBeta
      ? "OIT · Informe IA Generativa y Empleo WP 140 (https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure)"
      : "Mi Próximo Paso (https://www.miproximopaso.org/)";
    var pLinks = portals.length ? portals.map(function (p) { return p.name + " (" + p.url + ")"; }).join(" | ") : fallbackPortal;
    parts.push(pXml("1) \"¿Cuál de estas tres áreas te sorprendió más y cuál describe mejor lo que disfrutas hacer?\"\n2) \"Revisemos juntos 1 opción universitaria y 1 opción técnica en el portal público oficial: " + pLinks + ".\"\n3) \"¿A qué persona conocida podríamos pedirle una charla de 15 minutos sobre cómo es su trabajo real día a día?\"", { size: 16, color: "111827", shade: "F8F9FA", leftAccent: true, before: 0, after: 65, line: 230 }));

    var foot = isBeta
      ? "Nota: BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] (obra abierta CC BY 4.0 / CC0 1.0, sin aval ni relación con USDOL/ETA). Sin datos personales (0 PII) · somosbivec.com/orientacion-vocacional/"
      : "Atribución: Incluye información de O*NET® Career Exploration Tools (USDOL/ETA · O*NET Tools Developer License). Sin datos personales (0 PII) · somosbivec.com/orientacion-vocacional/";
    parts.push(pXml(foot, { italic: true, size: 14, color: "52525B", before: 30, after: 0, line: 210 }));

    return packageDocx(parts, "Resumen Familias 1 Página: " + alias, true);
  }

  // Los dos salen en el informe común de BIVEC (shared/bivec-informe.js), con vista previa editable.
  function _T(pide, x, lista) { return { t: "texto", pide: pide, x: x || "", lista: lista ? 1 : 0 }; }
  function _atrib(o) { return o.itemMode === "bivec_beta" ? "BIVEC-IP-30 v2.0-beta: banco exploratorio en fase de calibración, sin baremos propios (CC BY 4.0). Sin aval ni relación con USDOL/ETA." : ((o.result && o.result.usdol_attribution) || "Incluye información de las O*NET® Career Exploration Tools (USDOL/ETA), usada bajo la O*NET Tools Developer License."); }
  function _alias(o) { return /^(|estudiante \(0 pii\))$/i.test(String(o.alias || "").trim()) ? "" : String(o.alias).trim(); }
  function _base(o, x) { var a = _alias(o); return Object.assign({ cabeza: "BIVEC Open Lab · Orientación vocacional", pie: "BIVEC Open Lab · somosbivec.com/orientacion-vocacional", centro: o.orgName || "", evaluador: o.counselorName || "", pais: o.country, ficha: [["Estudiante", a || "Anónimo"], ["Fecha", new Date().toLocaleDateString("es-EC")]] }, x, { archivo: x.archivo + (a ? "_" + a.replace(/[^A-Za-z0-9]+/g, "_") : "") }); }
  /** Resumen para la familia. Regla ética: nunca menciona la respuesta sobre presión familiar. */
  function modeloFamilia(o) {
    var r = o.result, M = (o.enrichedMatches || r.top_career_matches || []).slice(0, 3), W = "";
    if (o.valuesMap && o.extData && o.extData.work_values_4) W = o.extData.work_values_4.filter(function (v) { return Number(o.valuesMap[v.id]) >= 1; }).sort(function (a, b) { return Number(o.valuesMap[b.id]) - Number(o.valuesMap[a.id]); }).slice(0, 2).map(function (v) { return v.label.toLowerCase(); }).join(" y ");
    var P = (o.portals || []).filter(function (p) { return !(o.itemMode === "bivec_beta" && /O\*NET|miproximopaso/i.test(String(p.name || "") + String(p.url || ""))); }).slice(0, 2).map(function (p) { return p.name + " (" + p.url + ")"; }).join(", ");
    return _base(o, { corto: "Resumen para la familia", titulo: "Resumen vocacional para la familia", sub: "Para conversar en casa", archivo: "Resumen_Familia", firma: false, secciones: [
      { h: "Qué significa este resultado", b: [{ t: "fijo", x: "Muestra las actividades que hoy más le interesan. No mide inteligencia ni decide su carrera. Una carrera universitaria y una técnica son caminos igual de valiosos." }] },
      { h: "Lo que más le interesa", b: [{ t: "fijo", x: r.flat_profile ? "Sus intereses están muy parejos. Es normal: conviene probar actividades antes de elegir." : r.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + " de 20)"; }).join(", ") + "." }].concat(W ? [{ t: "fijo", x: "En un trabajo le importa sobre todo: " + W + "." }] : []) },
      { h: "Tres opciones para investigar", b: [{ t: "tabla", cab: ["Carreras", "Ruta universitaria", "Ruta técnica"], an: [32, 34, 34], neg: [0], filas: M.map(function (m) { return [m.name_es, (m.university_tracks || []).slice(0, 2).join(", ") || "—", (m.fp_technical_tracks || []).slice(0, 2).join(", ") || "—"]; }) }] },
      { h: "Tres conversaciones para esta semana", b: [_T("ideas para conversar en casa", "¿Cuál de estas áreas te sorprendió y cuál te describe mejor?\n¿Buscamos juntos una carrera universitaria y una técnica" + (P ? " en los portales oficiales? " + P + "." : "?") + "\n¿A quién conocido podemos pedirle 15 minutos para que nos cuente cómo es su trabajo?", 1)] },
      { h: "Cómo acompañar", b: [_T("mensaje del orientador para la familia", "Escuchen primero lo que le entusiasma. Cambiar de idea es parte normal del proceso."), { t: "nota", x: _atrib(o) }] }
    ] });
  }
  /** Guion de entrevista de 15 minutos: uso interno del orientador. */
  function modeloGuion(o) {
    var r = o.result, t = o.triage, st = t ? t.structure : computeHollandStructure(r.scores, r.ranked_areas.map(function (a) { return a.code; })), m = (o.enrichedMatches || r.top_career_matches || [])[0], plano = st.differentiation <= 3, bajo = plano && st.elevation_mean < 7, n = function (v) { return String(v).replace(".", ","); };
    return _base(o, { corto: "Guion de entrevista", titulo: "Guion de entrevista vocacional", sub: "Quince minutos. Uso interno del orientador", archivo: "Guion_Entrevista", firma: false, secciones: [
      { h: "Antes de empezar", b: [{ t: "tabla", cab: ["Qué mirar", "Resultado", "Cómo usarlo"], an: [24, 28, 48], neg: [0], filas: [
        ["Código de Holland", r.flat_profile ? "Sin preferencia clara" : r.holland_code_3, r.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + ")"; }).join(", ")],
        ["Diferencia entre áreas", st.differentiation + " puntos", plano ? (bajo ? "Todo salió bajo y parejo: puede haber desánimo o cansancio, no solo dudas." : "Todo salió parejo: le interesan muchas cosas.") : "Hay preferencias claras."],
        ["Consistencia", String(st.consistency_label || "").replace(/\s*\(.*\)/, ""), st.consistency === 1 ? "Intereses poco comunes juntos: buscar carreras que los combinen." : "Sus intereses principales se llevan bien."],
        ["Prioridad de atención", t ? t.badge.replace(/^[^A-Za-zÁ-ú]+/, "") : "Seguimiento habitual", t ? t.reasons.join(" ") : "—"]] }] },
      { h: "Minutos 0 a 2: apertura", b: [_T("pregunta de apertura", "¿En qué te gustaría que te ayude esta conversación?\nRespondió en " + (t ? t.duration_sec : r.duration_sec) + " segundos. Si parece apurado, proponle repetirlo, sin reproche.", 1)] },
      { h: "Minutos 2 a 6: sus resultados", b: [_T("preguntas sobre el resultado", "De tus tres áreas, ¿cuál te da más energía? Cuéntame un ejemplo.\n¿Cómo se podrían juntar tus dos primeros intereses en un trabajo?" + (t && t.delta_vi != null && t.delta_vi >= .3 ? "\nLo que valora y lo que le interesa no coinciden del todo. ¿Qué pesa más hoy: estabilidad, autonomía, ayudar o innovar?" : "") + (bajo ? "\nExplora cómo está de ánimo, de sueño y de carga escolar. Si hace falta, deriva." : ""), 1)].concat(t && t.family_pressure_confidential_flag ? [{ t: "fijo", n: "Confidencial:", x: "señaló presión familiar alta. Conversarlo a solas y no contarlo a la familia sin su permiso." }] : []) },
      { h: "Minutos 6 a 11: su historia", b: [_T("preguntas narrativas", "¿A quién admirabas de niño o niña? Dime tres palabras que lo describan.\n¿Qué videos, temas o actividades buscas por gusto, sin que nadie te lo pida?\n¿Qué consejo te repites cuando tienes que decidir algo difícil?", 1)] },
      { h: "Minutos 11 a 15: próximos pasos", b: (m ? [{ t: "fijo", n: "Para contrastar:", x: m.name_es + ". Universidad: " + ((m.university_tracks || []).slice(0, 2).join(", ") || "—") + ". Técnica: " + ((m.fp_technical_tracks || []).slice(0, 2).join(", ") || "—") + "." }] : []).concat([_T("acuerdos con fecha", "Revisar el plan de estudios, la duración y los costos en el portal oficial.\nConversar 15 minutos con alguien que estudie o trabaje en eso.\nVolver a vernos en 4 a 12 semanas.", 1)]) },
      { h: "Notas de la entrevista", b: [_T("lo más importante que dijo y tu impresión")] },
      { h: "Reserva", b: [{ t: "fijo", x: "Documento de uso interno. No se entrega a la familia ni se archiva con las calificaciones." }, { t: "nota", x: "Basado en Holland (1997), Gati, Krausz y Osipow (1996) y la entrevista de construcción de carrera de Savickas (2012, 2019). " + _atrib(o) }] }
    ] });
  }

  function downloadParentSummaryDocx(opts) {
    if (global.BivecInforme) return global.BivecInforme.abrir(modeloFamilia(opts), { pro: opts.pro, wordLibre: true, alPagar: opts.alPagar, aviso: opts.aviso });
    var bytes = buildParentSummaryDocxBytes(opts);
    var safe = String((opts && opts.alias) || "Estudiante").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 24) || "Estudiante";
    triggerDownload(bytes, "Resumen_Familias_1Pag_" + safe + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  // ARTIFACT B: 15-MINUTE HOLLAND + SAVICKAS DECE COUNSELOR INTERVIEW SCRIPT
  function buildDeceInterviewScriptDocxBytes(opts) {
    opts = opts || {};
    var res = opts.result;
    var tri = opts.triage;
    var alias = (opts.alias || "Estudiante (0 PII)").trim();
    var org = (opts.orgName || "Departamento de Orientación / DECE").trim();
    var counselor = (opts.counselorName || "Orientador/a vocacional").trim();
    var dateStr = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });
    var matches = (opts.enrichedMatches || (res && res.top_career_matches) || []).slice(0, 3);
    var st = tri ? tri.structure : computeHollandStructure(res.scores, res.ranked_areas.map(function (a) { return a.code; }));
    var isBeta = opts.itemMode === "bivec_beta";

    var parts = [];
    parts.push(pXml(org.toUpperCase() + " · GUION DE ENTREVISTA VOCACIONAL DECE (15 MINUTOS · 0 PII)", { bold: true, size: 15, color: "52525B", topRule: true, before: 0, after: 40 }));
    parts.push(pXml("Guion Estructurado de Entrevista (Holland + Savickas)", { bold: true, serif: true, size: 30, color: "111827", before: 15, after: 50 }));
    parts.push(pXml("Código estudiante: " + alias + " | Orientador/a: " + counselor + " | Fecha: " + dateStr + " | Triaje DECE: " + (tri ? tri.badge : "Estándar") + (isBeta ? " | BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS]" : ""), { size: 16, color: "374151", before: 0, after: 90 }));

    // Snapshot Table
    parts.push(tblXml(
      ["Indicador estructural", "Valor observado", "Lectura para la entrevista"],
      [
        ["Código Holland (3 letras)", res.holland_code_3 || "---", "Áreas: " + res.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + ")"; }).join(" · ")],
        ["Diferenciación (D / D_Iachan)", "D = " + st.differentiation + " (Iachan = " + String(st.iachan_d).replace(".", ",") + ")", st.differentiation <= 3 ? "Perfil plano: verificar si es interés amplio (elevación alta) o desmotivación/ánimo bajo (elevación baja)." : "Perfil con intereses diferenciados."],
        ["Consistencia hexagonal", st.consistency_label, st.consistency === 1 ? "Validar carreras híbridas/interdisciplinarias en lugar de verlo como contradicción." : "Alineación interna coherente entre los dos polos dominantes."],
        ["Triaje DECE e Indecisión", (tri ? tri.badge : "Estándar") + (tri && tri.indecision_sum != null ? (" · I_ind = " + tri.indecision_sum + "/20") : ""), tri ? tri.reasons.join(" | ") : "Seguimiento estándar."]
      ],
      [2500, 2400, 4700],
      16
    ));

    parts.push(pXml("Bloque 1 (Min 0-2) · Encuadre, validez y pregunta de apertura", { bold: true, size: 19, color: "111827", before: 110, after: 35 }));
    parts.push(pXml("• Verificar tiempo de respuesta (" + (tri ? tri.duration_sec : res.duration_sec) + " s) y LongString (" + (tri ? tri.long_string : "OK") + "). Si hubo prisa, encuadrar sin reproche y proponer re-aplicación.\n• Pregunta de apertura (Savickas, 2019): \"¿En qué te gustaría que te sea más útil esta conversación de 15 minutos hoy?\"", { size: 17, color: "111827", before: 0, after: 70 }));

    parts.push(pXml("Bloque 2 (Min 2-6) · Las 3 llaves de Holland (Diferenciación, Consistencia y Congruencia)", { bold: true, size: 19, color: "111827", before: 40, after: 35 }));
    var b2Lines = [
      "• Diferenciación (D = " + st.differentiation + ", elevación media = " + String(st.elevation_mean).replace(".", ",") + "/20): " + (st.differentiation <= 3 && st.elevation_mean < 7 ? "Elevación baja: explorar sobrecarga escolar o ánimo bajo (considerar tamizaje opcional PHQ-9/GAD-7 en somosbivec.com/test-phq-gad-es/)." : "Pedir al estudiante que ordene con sus palabras cuál de las 3 áreas le energiza más."),
      "• Consistencia (" + st.consistency_label + "): Explorar cómo combinar sus dos intereses principales en proyectos reales.",
      "• Congruencia (Intereses × Valores × Personalidad): " + (tri && tri.delta_vi != null && tri.delta_vi >= 0.30 ? ("Se detecta tensión interés-valores (Δ_VI = " + tri.delta_vi.toFixed(2).replace(".", ",") + "): conversar qué valor (estabilidad, autonomía, impacto o innovación) pesa más hoy.") : "Revisar si los valores laborales y hábitos de estudio respaldan sus primeras opciones.")
    ];
    if (tri && tri.family_pressure_confidential_flag) {
      b2Lines.push("• Nota confidencial para orientador/a (NO exponer al padre/madre sin consentimiento): el estudiante señaló presión familiar elevada. Explorar expectativas del hogar en privacidad y ofrecer herramientas de diálogo constructivo.");
    }
    parts.push(pXml(b2Lines.join("\n"), { size: 17, color: "111827", before: 0, after: 70 }));

    parts.push(pXml("Bloque 3 (Min 6-11) · Micro-entrevista narrativa de Savickas (3 preguntas clave)", { bold: true, size: 19, color: "111827", before: 40, after: 35 }));
    parts.push(pXml("1. Modelos de rol (Actor): \"¿A qué persona real o personaje admirabas de niño/a? Dime 3 adjetivos que lo describan.\"\n2. Medios e intereses manifiestos: \"¿Qué canales, podcasts, temas o actividades buscas por gusto propio sin que nadie te lo pida?\"\n3. Lema de agencia: \"¿Cuál es un consejo o frase personal que te repites cuando enfrentas una decisión difícil?\"", { size: 17, color: "111827", shade: "F8F9FA", leftAccent: true, before: 0, after: 80 }));

    parts.push(pXml("Bloque 4 (Min 11-15) · Contraste de realidad (Universidad + FP/Técnico + IA) y plan 14 días", { bold: true, size: 19, color: "111827", before: 40, after: 35 }));
    var topM = matches[0];
    var mTxt = topM
      ? ("Opción #1 para contrastar: " + topM.name_es + " | Univ.: " + ((topM.university_tracks || []).slice(0, 2).join(", ") || topM.name_es) + " | Técnico/FP: " + ((topM.fp_technical_tracks || []).slice(0, 2).join(", ") || "Ver oferta técnica") + " | Horizonte IA: " + (topM.ai_tier_obj ? topM.ai_tier_obj.short : "N/A") + ".")
      : "Revisar juntas las 2 primeras opciones de la ficha.";
    parts.push(pXml(mTxt + "\nCompromisos concretos antes del re-pulso T2 (4 a 12 semanas):\n[  ] Revisar malla curricular, duración y salarios reales en el portal oficial del país.\n[  ] Realizar 1 entrevista informativa de 15 minutos con un estudiante avanzado o profesional del área.\n[  ] Registrar seguimiento T2 con el mismo alias (" + alias + ") para medir reducción de indecisión y evolución del perfil.", { size: 17, color: "111827", before: 0, after: 80 }));

    var deceFoot = isBeta
      ? "Licencia: BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] (CC BY 4.0 / CC0 1.0, sin aval de USDOL/ETA). Referencias: Holland (1997); Gati, Krausz y Osipow (1996); Savickas (2012, J Couns Dev, doi:10.1111/j.1556-6676.2012.00002.x; 2019, APA); Gmyrek et al. (2025, ILO WP 140). Generado 100 % local (0 PII) en somosbivec.com."
      : "Referencias: Holland (1997, Making Vocational Choices); Gati, Krausz y Osipow (1996, J Couns Psychol); Savickas (2012, J Couns Dev, doi:10.1111/j.1556-6676.2012.00002.x; 2019, APA); Gmyrek et al. (2025, ILO WP 140). Generado 100 % local (0 PII) en somosbivec.com.";
    parts.push(pXml(deceFoot, { italic: true, size: 14, color: "52525B", before: 40, after: 0 }));

    return packageDocx(parts, "Guion Entrevista DECE 15 min: " + alias, false);
  }

  function downloadDeceInterviewScriptDocx(opts) {
    if (global.BivecInforme) return global.BivecInforme.abrir(modeloGuion(opts), { pro: opts.pro, wordLibre: true, alPagar: opts.alPagar, aviso: opts.aviso });
    var bytes = buildDeceInterviewScriptDocxBytes(opts);
    var safe = String((opts && opts.alias) || "Estudiante").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 24) || "Estudiante";
    triggerDownload(bytes, "Guion_Entrevista_DECE_15min_" + safe + "_BIVEC.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }

  global.BivecVocV2 = {
    modeloFamilia: modeloFamilia,
    modeloGuion: modeloGuion,
    ARCHETYPE_ES: ARCHETYPE_ES,
    scoreBfEs20: scoreBfEs20,
    big5TToNorm: big5TToNorm,
    computeValuesScore: computeValuesScore,
    computeB5FitScore: computeB5FitScore,
    computeIntegratedMatches: computeIntegratedMatches,
    computeLongString: computeLongString,
    computeHollandStructure: computeHollandStructure,
    computeDeceTriage: computeDeceTriage,
    computeLongitudinalT1T2: computeLongitudinalT1T2,
    buildParentSummaryDocxBytes: buildParentSummaryDocxBytes,
    downloadParentSummaryDocx: downloadParentSummaryDocx,
    buildDeceInterviewScriptDocxBytes: buildDeceInterviewScriptDocxBytes,
    downloadDeceInterviewScriptDocx: downloadDeceInterviewScriptDocx,
    esc: esc
  };
})(window);

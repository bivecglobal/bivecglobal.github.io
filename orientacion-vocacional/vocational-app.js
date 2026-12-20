/* BIVEC Open Lab — Interactive Vocational Engine (O*NET® Mini-IP 30 items + Big Five Cross-Matrix + 6-Country Open Labor + 0-PII Classroom Mode)
 * Ergonomic single-card mobile flow (zero eye-bouncing), 100% client-side scoring, optional adult >=18 open-science contribution.
 */
(function () {
  "use strict";

  var API_SUBMIT = "https://api.somosbivec.com/api/submit";
  var RIASEC_ORDER = ["R", "I", "A", "S", "E", "C"];
  var CLASSROOM_STORAGE_KEY = "bivec:voc_classroom_v1";

  var state = {
    ipData: null,
    cwData: null,
    mode: "individual", // individual | classroom | adult
    viewStyle: "single", // single | list
    country: "MX",
    curIdx: 0,
    answers: new Array(30).fill(null),
    startedAt: 0,
    itemShownAt: 0,
    paradata: [], // {pos, rt_first_ms, rt_commit_ms, revisions, first_val, blur_count}
    blurCounts: new Array(30).fill(0),
    big5Enabled: false,
    big5T: { N: 50, E: 50, O: 50, A: 50, C: 50 },
    lastResult: null,
    classroomRecords: [],
    courseCode: "3BGU-2026",
    adultSubmitted: false
  };

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadClassroomStorage() {
    try {
      var raw = localStorage.getItem(CLASSROOM_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed.records)) state.classroomRecords = parsed.records;
        if (parsed.courseCode) state.courseCode = parsed.courseCode;
      }
    } catch (e) {}
  }

  function saveClassroomStorage() {
    try {
      localStorage.setItem(CLASSROOM_STORAGE_KEY, JSON.stringify({
        courseCode: state.courseCode,
        records: state.classroomRecords
      }));
    } catch (e) {}
  }

  function tryImportLocalBigFive() {
    try {
      var candidates = ["bivec:bfes_last_result", "bfes_last_t", "bivec:last_bfes"];
      for (var i = 0; i < candidates.length; i++) {
        var raw = localStorage.getItem(candidates[i]);
        if (!raw) continue;
        var obj = JSON.parse(raw);
        var src = obj && (obj.t || obj.domains || obj);
        if (src && Number.isFinite(Number(src.C || (src.C && src.C.t_score)))) {
          state.big5T = {
            N: Math.round(Number(src.N && src.N.t_score != null ? src.N.t_score : (src.N || 50))),
            E: Math.round(Number(src.E && src.E.t_score != null ? src.E.t_score : (src.E || 50))),
            O: Math.round(Number(src.O && src.O.t_score != null ? src.O.t_score : (src.O || 50))),
            A: Math.round(Number(src.A && src.A.t_score != null ? src.A.t_score : (src.A || 50))),
            C: Math.round(Number(src.C && src.C.t_score != null ? src.C.t_score : (src.C || 50)))
          };
          state.big5Enabled = true;
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function standardizeSix(vec) {
    var mean = vec.reduce(function (a, b) { return a + b; }, 0) / 6.0;
    var variance = vec.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / 6.0;
    var sd = Math.sqrt(variance);
    return sd > 1e-9 ? vec.map(function (v) { return (v - mean) / sd; }) : [0, 0, 0, 0, 0, 0];
  }

  function buildBigFiveDiagnostics(rankedCodes, b5) {
    if (!state.big5Enabled || !b5) return [];
    var top2 = {};
    top2[rankedCodes[0]] = true;
    top2[rankedCodes[1]] = true;
    var out = [];
    if (b5.C < 45 && (top2.I || top2.C || top2.R)) {
      out.push({
        type: "watch",
        pair: "Interés Analítico/Técnico (I/C/R) × Baja Responsabilidad (T = " + b5.C + ")",
        message: "Mayor riesgo de postergación o abandono en carreras de alta carga estructurada (ingenierías, software, medicina, auditoría). Reforzar hábitos de estudio antes de elegir carreras largas."
      });
    }
    if (b5.C >= 55) {
      out.push({
        type: "strength",
        pair: "Alta Responsabilidad (T = " + b5.C + ") × Persistencia Académica",
        message: "Factor protector principal frente a la deserción universitaria (independiente de los intereses, r ≈ 0,00 en Rounds et al., 2016)."
      });
    }
    if (b5.N >= 58 && (top2.S || top2.E)) {
      out.push({
        type: "watch",
        pair: "Interés Social/Empresarial (S/E) × Alta Reactividad Emocional (T = " + b5.N + ")",
        message: "En salud, psicología, docencia o dirección comercial, cuidar límites y manejo del estrés previene desgaste emocional temprano."
      });
    }
    if (b5.O >= 55 && (top2.A || top2.I)) {
      out.push({
        type: "strength",
        pair: "Alta Apertura (T = " + b5.O + ") × Interés Artístico/Investigativo (A/I)",
        message: "Fuerte convergencia empírica (r = 0,35 con Artístico): potencia diseño UX, arquitectura, investigación científica y ciencia de datos."
      });
    }
    if (b5.E >= 55 && (top2.E || top2.S)) {
      out.push({
        type: "strength",
        pair: "Alta Extraversión (T = " + b5.E + ") × Interés Empresarial/Social (E/S)",
        message: "Sinergia empírica comprobada (r = 0,28–0,34): favorece liderazgo, negociación, ventas consultivas, derecho y docencia."
      });
    }
    if (b5.E < 42 && top2.E) {
      out.push({
        type: "watch",
        pair: "Interés Empresarial (E) × Baja Extraversión (T = " + b5.E + ")",
        message: "Conviene dirigir el perfil de gestión hacia estrategia, finanzas, analítica de negocios o dirección de producto más que a ventas en frío intensivas."
      });
    }
    if (b5.A >= 55 && top2.S) {
      out.push({
        type: "strength",
        pair: "Alta Amabilidad (T = " + b5.A + ") × Interés Social (S)",
        message: "Correlación más alta entre personalidad e intereses (r = 0,40 en Rounds et al., 2016): alta afinidad con salud, psicoterapia, educación y trabajo comunitario."
      });
    }
    return out;
  }

  function scoreCurrentProtocol() {
    var scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    state.ipData.scales.forEach(function (sc) {
      var sum = 0;
      sc.items.forEach(function (idx) {
        sum += Number(state.answers[idx - 1] || 0);
      });
      scores[sc.code] = sum;
    });

    var vec = RIASEC_ORDER.map(function (k) { return scores[k]; });
    var spread = Math.max.apply(null, vec) - Math.min.apply(null, vec);
    var flatProfile = spread <= 2;

    var primary = RIASEC_ORDER.slice().sort(function (a, b) {
      return scores[b] - scores[a] || RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b);
    })[0];
    var tb = state.ipData.scoring_rule.tie_break_order[primary] || RIASEC_ORDER;
    var ranked = [primary].concat(
      RIASEC_ORDER.filter(function (k) { return k !== primary; }).sort(function (a, b) {
        return scores[b] - scores[a] || tb.indexOf(a) - tb.indexOf(b);
      })
    );
    var zUser = standardizeSix(vec);

    var rankedAreas = ranked.map(function (code, idx) {
      var meta = state.ipData.scales.find(function (s) { return s.code === code; });
      return {
        rank: idx + 1,
        code: code,
        name_es: meta.name_es,
        subtitle_es: meta.subtitle_es,
        involves_es: meta.involves_es,
        score: scores[code],
        max_score: 20,
        pct: Math.round((scores[code] / 20) * 100)
      };
    });

    var matches = state.cwData.career_clusters.map(function (cl) {
      var r = flatProfile ? 0 : cl.factors.reduce(function (acc, f, i) { return acc + f * zUser[i]; }, 0) / 6.0;
      var fitPct = flatProfile ? 50 : Math.max(0, Math.min(99, Math.round(((r + 1) / 2) * 100)));
      var fitBand = flatProfile
        ? "Exploración abierta"
        : (r >= 0.72 ? "Afinidad muy alta" : (r >= 0.45 ? "Afinidad alta" : (r >= 0.15 ? "Afinidad moderada" : "Afinidad baja")));
      return {
        cluster_id: cl.id,
        name_es: cl.name_es,
        riasec_primary: cl.riasec_primary,
        pearson_r: Number(r.toFixed(3)),
        fit_pct: fitPct,
        fit_band: fitBand,
        cine_f_2013: cl.cine_f_2013,
        isco08_codes: cl.isco08_codes,
        job_zone_range: cl.job_zone_range,
        big5_synergy: cl.big5_synergy,
        big5_watch: cl.big5_watch,
        onet_anchors: cl.onet_anchors,
        labor_markets: cl.labor
      };
    }).sort(function (a, b) { return b.pearson_r - a.pearson_r; });

    var occMatches = (state.cwData.onet_occupations_es || []).map(function (o) {
      var r = flatProfile ? 0 : o.f.reduce(function (acc, f, i) { return acc + f * zUser[i]; }, 0) / 6.0;
      return { code: o.c, title: o.t, zone: o.z, high: o.h, isco: o.isco, r: r, fitPct: Math.max(0, Math.min(99, Math.round(((r + 1) / 2) * 100))) };
    }).sort(function (a, b) { return b.r - a.r; }).slice(0, 12);

    var durationSec = state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 1000)) : 90;

    return {
      instrument_id: state.ipData.instrument_id,
      scores: scores,
      ranked_areas: rankedAreas,
      holland_code_3: flatProfile ? "INDIFERENCIADO" : ranked.slice(0, 3).join(""),
      primary_area: primary,
      differentiation_spread: spread,
      flat_profile: flatProfile,
      duration_sec: durationSec,
      big5_friction_diagnostics: buildBigFiveDiagnostics(ranked, state.big5T),
      top_career_matches: matches,
      top_occupations: occMatches,
      usdol_attribution: state.ipData.license.required_attribution_es,
      usdol_license_url: state.ipData.license.url
    };
  }

  function recordItemTiming(idx, val) {
    var now = Date.now();
    var elapsed = state.itemShownAt ? Math.max(50, Math.min(180000, now - state.itemShownAt)) : 1800;
    var existing = state.paradata[idx];
    if (!existing) {
      state.paradata[idx] = {
        pos: idx + 1,
        rt_first_ms: elapsed,
        rt_commit_ms: elapsed,
        revisions: 0,
        first_val: val,
        blur_count: state.blurCounts[idx] || 0
      };
    } else {
      existing.revisions = Math.min(15, existing.revisions + 1);
      existing.rt_commit_ms = Math.min(180000, existing.rt_commit_ms + elapsed);
      existing.blur_count = state.blurCounts[idx] || 0;
    }
  }

  function countAnswered() {
    var c = 0;
    for (var i = 0; i < 30; i++) if (state.answers[i] !== null) c++;
    return c;
  }

  function renderQuestionStage() {
    var container = el("vocQuestionStage");
    if (!container || !state.ipData) return;

    var answered = countAnswered();
    var pct = Math.round((answered / 30) * 100);
    var fill = el("vocProgFill");
    var lbl = el("vocProgLabel");
    if (fill) fill.style.width = pct + "%";
    if (lbl) lbl.textContent = answered + " de 30 respondidas (" + pct + "%)";

    if (state.viewStyle === "list") {
      var html = '<div class="voc-list-wrap">';
      state.ipData.items.forEach(function (it, idx) {
        var cur = state.answers[idx];
        html += '<div class="voc-list-row" data-idx="' + idx + '">'
          + '<div class="voc-list-q"><span class="voc-qnum">' + it.index + '.</span> ' + esc(it.text_es) + '</div>'
          + '<div class="voc-likert-mini" role="radiogroup" aria-label="Pregunta ' + it.index + '">';
        state.ipData.likert_anchors.forEach(function (anc) {
          var sel = cur === anc.value ? " is-sel" : "";
          html += '<button type="button" class="voc-opt-mini' + sel + '" data-q="' + idx + '" data-v="' + anc.value + '" title="' + esc(anc.label_es) + '">' + anc.value + '<span>' + esc(anc.label_es.replace("Me disgusta mucho", "Nada").replace("Me disgusta", "Poco").replace("No estoy seguro", "Duda").replace("Me gusta mucho", "Mucho").replace("Me gusta", "Sí")) + '</span></button>';
        });
        html += '</div></div>';
      });
      html += '</div>';
      html += '<div class="voc-stage-foot">'
        + '<button type="button" class="bvc-btn-sec" id="vocSwitchSingle">Cambiar a 1 pregunta por pantalla (recomendado en celular)</button>'
        + '<button type="button" class="bvc-btn-pri" id="vocFinishListBtn"' + (answered < 30 ? ' disabled' : '') + '>' + (answered < 30 ? ('Faltan ' + (30 - answered) + ' preguntas') : 'Ver mi perfil y salarios oficiales →') + '</button>'
        + '</div>';
      container.innerHTML = html;
      container.querySelectorAll(".voc-opt-mini").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var q = Number(btn.getAttribute("data-q"));
          var v = Number(btn.getAttribute("data-v"));
          recordItemTiming(q, v);
          state.answers[q] = v;
          renderQuestionStage();
        });
      });
      var sw = el("vocSwitchSingle");
      if (sw) sw.addEventListener("click", function () { state.viewStyle = "single"; renderQuestionStage(); });
      var fin = el("vocFinishListBtn");
      if (fin) fin.addEventListener("click", finishAssessment);
      return;
    }

    // Ergonomic single-card view (zero up/down eye bouncing on mobile!)
    var item = state.ipData.items[state.curIdx];
    var curVal = state.answers[state.curIdx];
    state.itemShownAt = Date.now();

    var optsHtml = state.ipData.likert_anchors.map(function (anc) {
      var active = curVal === anc.value ? " is-sel" : "";
      return '<button type="button" class="voc-opt-btn' + active + '" data-v="' + anc.value + '" aria-pressed="' + (curVal === anc.value ? "true" : "false") + '">'
        + '<span class="voc-opt-num">' + anc.value + '</span>'
        + '<span class="voc-opt-lbl">' + esc(anc.label_es) + '</span>'
        + '</button>';
    }).join("");

    container.innerHTML =
      '<div class="voc-card-single">'
      + '<div class="voc-card-meta">'
      + '<span>Pregunta <strong>' + item.index + '</strong> de 30</span>'
      + '<button type="button" class="voc-link-btn" id="vocSwitchList">Ver lista completa</button>'
      + '</div>'
      + '<p class="voc-prompt-lead">¿Cuánto te gustaría realizar esta actividad laboral?</p>'
      + '<h3 class="voc-q-text">' + esc(item.text_es) + '</h3>'
      + '<div class="voc-opts-stack" role="radiogroup" aria-label="Opciones de respuesta">' + optsHtml + '</div>'
      + '<div class="voc-nav-row">'
      + '<button type="button" class="bvc-btn-sec" id="vocPrevBtn"' + (state.curIdx === 0 ? ' disabled' : '') + '>← Anterior</button>'
      + (answered === 30
          ? '<button type="button" class="bvc-btn-pri" id="vocFinishBtn">Ver mi perfil y carreras →</button>'
          : '<button type="button" class="bvc-btn-sec" id="vocNextBtn"' + (curVal === null || state.curIdx >= 29 ? ' disabled' : '') + '>Siguiente →</button>')
      + '</div>'
      + '</div>';

    container.querySelectorAll(".voc-opt-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = Number(btn.getAttribute("data-v"));
        recordItemTiming(state.curIdx, v);
        state.answers[state.curIdx] = v;
        if (state.curIdx < 29) {
          state.curIdx++;
          renderQuestionStage();
        } else if (countAnswered() === 30) {
          finishAssessment();
        } else {
          // Jump to first unanswered
          for (var k = 0; k < 30; k++) {
            if (state.answers[k] === null) { state.curIdx = k; break; }
          }
          renderQuestionStage();
        }
      });
    });

    var prev = el("vocPrevBtn");
    if (prev) prev.addEventListener("click", function () {
      if (state.curIdx > 0) { state.curIdx--; renderQuestionStage(); }
    });
    var next = el("vocNextBtn");
    if (next) next.addEventListener("click", function () {
      if (state.curIdx < 29) { state.curIdx++; renderQuestionStage(); }
    });
    var swL = el("vocSwitchList");
    if (swL) swL.addEventListener("click", function () { state.viewStyle = "list"; renderQuestionStage(); });
    var finB = el("vocFinishBtn");
    if (finB) finB.addEventListener("click", finishAssessment);
  }

  function renderHexagonSvg(scores) {
    // Clean geometric Holland hexagon (R-I-A-S-E-C clockwise starting top-left)
    var cx = 140, cy = 132, rMax = 88;
    var angles = [-150, -90, -30, 30, 90, 150]; // R, I, A, S, E, C
    var labels = ["R · Realista", "I · Investigativo", "A · Artístico", "S · Social", "E · Empresarial", "C · Convencional"];
    function pt(deg, frac) {
      var rad = (deg * Math.PI) / 180;
      return [cx + rMax * frac * Math.cos(rad), cy + rMax * frac * Math.sin(rad)];
    }
    var rings = [0.25, 0.5, 0.75, 1.0].map(function (f) {
      var pts = angles.map(function (a) { var p = pt(a, f); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      return '<polygon points="' + pts + '" fill="none" stroke="#CBD5E1" stroke-width="1"/>';
    }).join("");
    var axes = angles.map(function (a) {
      var p = pt(a, 1.0);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#E2E8F0" stroke-width="1"/>';
    }).join("");
    var dataPts = RIASEC_ORDER.map(function (k, idx) {
      var frac = Math.max(0.08, (scores[k] || 0) / 20);
      var p = pt(angles[idx], frac);
      return p[0].toFixed(1) + "," + p[1].toFixed(1);
    }).join(" ");
    var dots = RIASEC_ORDER.map(function (k, idx) {
      var frac = Math.max(0.08, (scores[k] || 0) / 20);
      var p = pt(angles[idx], frac);
      var lp = pt(angles[idx], 1.24);
      var anchor = idx === 1 || idx === 4 ? "middle" : (lp[0] < cx ? "end" : "start");
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#142B47"/>'
        + '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="' + anchor + '" font-size="10.5" font-weight="600" fill="#0F172A">' + labels[idx] + ' (' + scores[k] + ')</text>';
    }).join("");

    return '<svg viewBox="0 0 280 264" width="280" height="264" role="img" aria-label="Hexágono de intereses vocacionales de Holland" style="max-width:100%;height:auto;display:block;margin:0 auto;">'
      + rings + axes
      + '<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.22)" stroke="#0F766E" stroke-width="2.2"/>'
      + dots + '</svg>';
  }

  function renderResults() {
    var sec = el("vocResultsSection");
    if (!sec || !state.lastResult) return;
    var res = state.lastResult;
    var srcMeta = state.cwData.labor_sources[state.country];

    sec.hidden = false;
    var quizWrap = el("vocQuizWrap");
    if (quizWrap) quizWrap.hidden = true;

    // 1. Hero summary
    el("vocResCode").textContent = res.holland_code_3;
    el("vocResSub").textContent = res.flat_profile
      ? "Perfil indiferenciado (diferencia ≤ 2 puntos entre áreas): te conviene explorar experiencias prácticas y entrevistas antes de elegir carrera."
      : ("Tus 3 motores principales son " + res.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + "/20)"; }).join(", ") + ".");
    el("vocHexSlot").innerHTML = renderHexagonSvg(res.scores);

    // 2. Bars
    el("vocBarsSlot").innerHTML = res.ranked_areas.map(function (a) {
      return '<div class="voc-bar-item">'
        + '<div class="voc-bar-top"><strong>' + a.rank + '. ' + esc(a.name_es) + ' (' + a.code + ')</strong><span>' + a.score + ' / 20</span></div>'
        + '<div class="voc-bar-track"><div class="voc-bar-fill" style="width:' + a.pct + '%"></div></div>'
        + '<p class="voc-bar-desc">' + esc(a.subtitle_es) + '</p>'
        + '</div>';
    }).join("");

    // 3. Big Five Cross-Matrix diagnostics
    var b5Box = el("vocBig5DiagSlot");
    if (b5Box) {
      if (!state.big5Enabled) {
        b5Box.innerHTML = '<div class="voc-note-box">Activa arriba tus puntajes <strong>Big Five (BF-ES)</strong> (o haz el <a href="/test-big-five-es/">Test Big Five gratis</a>) para ver alertas de persistencia académica y desgaste según tu personalidad.</div>';
      } else if (res.big5_friction_diagnostics.length === 0) {
        b5Box.innerHTML = '<div class="voc-note-box">Tus puntajes Big Five actuales (N=' + state.big5T.N + ', E=' + state.big5T.E + ', O=' + state.big5T.O + ', A=' + state.big5T.A + ', C=' + state.big5T.C + ') muestran un perfil equilibrado sin alertas de fricción crítica con tu código ' + esc(res.holland_code_3) + '.</div>';
      } else {
        b5Box.innerHTML = res.big5_friction_diagnostics.map(function (d) {
          var cls = d.type === "watch" ? "voc-diag-watch" : "voc-diag-ok";
          var tag = d.type === "watch" ? "Punto de cuidado" : "Fortaleza de persistencia";
          return '<div class="voc-diag-card ' + cls + '"><span class="voc-diag-tag">' + tag + '</span><strong>' + esc(d.pair) + '</strong><p>' + esc(d.message) + '</p></div>';
        }).join("");
      }
    }

    // 4. Top 6 career clusters with selected country's official open data
    var ncBanner = (state.country === "CL")
      ? '<div class="voc-nc-pill">Aviso licencia Chile: Datos de MINEDUC SIES / MiFuturo.cl bajo CC BY-NC mostrados exclusivamente en esta consulta gratuita (se omiten automáticamente en reportes comerciales).</div>'
      : '';
    var srcBar = srcMeta
      ? '<div class="voc-src-bar"><strong>Fuente oficial (' + esc(srcMeta.country) + '):</strong> ' + esc(srcMeta.source_name) + ' (' + esc(srcMeta.reference_year) + ') · <em>' + esc(srcMeta.caveat) + '</em> <a href="' + esc(srcMeta.source_url) + '" target="_blank" rel="noopener noreferrer">Ver portal oficial ↗</a></div>'
      : '';
    el("vocLaborMeta").innerHTML = ncBanner + srcBar;

    el("vocCareersGrid").innerHTML = res.top_career_matches.slice(0, 6).map(function (m, idx) {
      var lm = m.labor_markets[state.country] || {};
      var anchors = (m.onet_anchors || []).slice(0, 3).map(function (a) { return a.title_es; }).join(" · ");
      return '<article class="voc-career-card">'
        + '<div class="voc-career-head">'
        + '<span class="voc-rank-pill">#' + (idx + 1) + ' · ' + m.fit_pct + '% afinidad</span>'
        + '<span class="voc-code-pill">' + esc(m.riasec_primary) + ' · CINE-F ' + esc(m.cine_f_2013) + '</span>'
        + '</div>'
        + '<h4>' + esc(m.name_es) + '</h4>'
        + '<div class="voc-labor-kpi">'
        + '<div><small>Referencia salarial (' + esc(state.country) + ')</small><strong>' + esc(lm.salary_display || "Ver fuente oficial") + '</strong></div>'
        + '<div><small>Empleabilidad / demanda</small><strong>' + esc(lm.employability || "—") + '</strong></div>'
        + '</div>'
        + '<p class="voc-career-sub"><strong>Roles afines (O*NET®):</strong> ' + esc(anchors) + ' · <em>' + esc(m.job_zone_range) + '</em></p>'
        + '<p class="voc-career-b5"><strong>Clave Big Five:</strong> ' + esc(m.big5_synergy) + ' <span class="voc-watch-txt">' + esc(m.big5_watch) + '</span></p>'
        + '</article>';
    }).join("");

    // 5. Classroom panel sync if classroom mode
    var classSaveBox = el("vocClassroomSaveBox");
    if (classSaveBox) {
      classSaveBox.hidden = (state.mode !== "classroom");
    }

    // 6. Adult >=18 optional open-science opt-in panel (HIDDEN in classroom mode!)
    var adultBox = el("vocAdultOpenScienceBox");
    if (adultBox) {
      adultBox.hidden = (state.mode === "classroom");
    }

    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function finishAssessment() {
    if (countAnswered() < 30) return;
    state.lastResult = scoreCurrentProtocol();
    renderResults();
  }

  function renderClassroomTable() {
    var box = el("vocClassroomList");
    var countEl = el("vocClassCount");
    var zipBtn = el("vocClassZipBtn");
    if (countEl) countEl.textContent = String(state.classroomRecords.length);
    if (zipBtn) zipBtn.disabled = state.classroomRecords.length === 0;
    if (!box) return;

    if (!state.classroomRecords.length) {
      box.innerHTML = '<p class="voc-muted-sm">Aún no hay alumnos guardados en este curso local. Al finalizar un test en <strong>Modo Aula 0-PII</strong>, pulsa "Guardar en cohorte local" para acumular el salón y descargar todos los informes Word (.docx) + Excel en 1 solo ZIP.</p>';
      return;
    }

    var areaCounts = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    state.classroomRecords.forEach(function (r) {
      if (r.result && r.result.primary_area) areaCounts[r.result.primary_area]++;
    });
    var summary = '<div class="voc-class-pills">' + RIASEC_ORDER.map(function (k) {
      return '<span><strong>' + k + ':</strong> ' + areaCounts[k] + '</span>';
    }).join("") + '</div>';

    var rows = state.classroomRecords.map(function (r, idx) {
      var top1 = (r.result.top_career_matches && r.result.top_career_matches[0]) ? r.result.top_career_matches[0].name_es : "—";
      return '<tr><td><strong>' + esc(r.alias) + '</strong></td><td>' + esc(r.result.holland_code_3) + '</td><td>' + esc(top1) + '</td><td><button type="button" class="voc-del-row" data-i="' + idx + '" aria-label="Eliminar">✕</button></td></tr>';
    }).join("");

    box.innerHTML = summary + '<div class="voc-tbl-wrap"><table class="voc-tbl"><thead><tr><th>Alias 0-PII</th><th>Código</th><th>Carrera #1</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    box.querySelectorAll(".voc-del-row").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-i"));
        state.classroomRecords.splice(i, 1);
        saveClassroomStorage();
        renderClassroomTable();
      });
    });
  }

  function submitAdultOpenScience() {
    var statusEl = el("vocAdultSubmitStatus");
    var ageVal = Number(el("vocAdultAge")?.value || 0);
    var sexVal = el("vocAdultSex")?.value || "N";
    var stageVal = el("vocAdultStage")?.value || "career_switcher";
    var normOk = Boolean(el("vocAdultNormConsent")?.checked);
    var hfOk = Boolean(el("vocAdultHfConsent")?.checked);

    if (!Number.isInteger(ageVal) || ageVal < 18 || ageVal > 99) {
      if (statusEl) statusEl.textContent = "Este aporte científico abierto es estrictamente para personas adultas (≥ 18 años). Para menores, usa el Modo Aula 0-PII local.";
      return;
    }
    if (!normOk) {
      if (statusEl) statusEl.textContent = "Marca primero la casilla de consentimiento anónimo para baremos hispanos.";
      return;
    }

    var btn = el("vocAdultSubmitBtn");
    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = "Enviando protocolo anónimo (0 PII)...";

    var validPd = state.paradata.filter(Boolean);
    var rts = validPd.map(function (p) { return p.rt_first_ms; }).sort(function (a, b) { return a - b; });
    var rtMed = rts.length ? rts[Math.floor(rts.length / 2)] : 2500;
    var fastCnt = rts.filter(function (v) { return v < 1000; }).length;
    var payload = {
      instrument_version: "onet-mini-ip-es-1.0",
      responses_30: state.answers.join(""),
      classroom_mode: 0,
      age_yr: ageVal,
      adult_attested: true,
      sex_code: sexVal,
      country_iso: state.country,
      career_stage: stageVal,
      duration_sec: state.lastResult.duration_sec,
      rt_median_ms: rtMed,
      rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
      norm_consent: true,
      consent_hf: hfOk,
      consent_accepted: true,
      consent_ts: Math.floor(Date.now() / 1000),
      paradata_v1: {
        items: validPd,
        meta: { career_stage: stageVal, country_source: "self_reported", device_type: window.innerWidth <= 720 ? "mobile" : "desktop" }
      }
    };

    fetch(API_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) {
        state.adultSubmitted = true;
        if (statusEl) statusEl.textContent = "✓ Aporte anónimo registrado (" + (d.receipt_code || "0 PII") + "). Gracias por construir baremos vocacionales abiertos en español.";
      } else {
        if (btn) btn.disabled = false;
        if (statusEl) statusEl.textContent = (d && d.error) ? d.error : "No se pudo registrar el aporte en este momento.";
      }
    }).catch(function () {
      if (btn) btn.disabled = false;
      if (statusEl) statusEl.textContent = "Sin conexión al servidor en este momento; tu perfil local y descargas Word siguen funcionando al 100 %.";
    });
  }

  function wireControls() {
    // Track blur/tab switches for paradata hesitation index (adults only)
    window.addEventListener("blur", function () {
      if (state.startedAt && !state.lastResult && state.curIdx >= 0 && state.curIdx < 30) {
        state.blurCounts[state.curIdx] = Math.min(15, (state.blurCounts[state.curIdx] || 0) + 1);
      }
    });

    // Mode tabs
    document.querySelectorAll("[data-voc-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.mode = btn.getAttribute("data-voc-mode");
        document.querySelectorAll("[data-voc-mode]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        var classBar = el("vocClassroomBanner");
        if (classBar) classBar.hidden = (state.mode !== "classroom");
        var classPanel = el("vocClassroomPanel");
        if (classPanel) classPanel.hidden = (state.mode !== "classroom");
        if (state.lastResult) renderResults();
      });
    });

    // Country selector (both header & results)
    function setCountry(iso) {
      state.country = iso;
      document.querySelectorAll(".voc-country-sel").forEach(function (s) { s.value = iso; });
      if (state.lastResult) renderResults();
    }
    document.querySelectorAll(".voc-country-sel").forEach(function (sel) {
      sel.addEventListener("change", function () { setCountry(sel.value); });
    });

    // Big Five toggle & sliders
    var b5Toggle = el("vocB5Toggle");
    var b5Sliders = el("vocB5Sliders");
    if (b5Toggle) {
      b5Toggle.checked = state.big5Enabled;
      if (b5Sliders) b5Sliders.hidden = !state.big5Enabled;
      b5Toggle.addEventListener("change", function () {
        state.big5Enabled = b5Toggle.checked;
        if (b5Sliders) b5Sliders.hidden = !state.big5Enabled;
        if (state.lastResult) {
          state.lastResult = scoreCurrentProtocol();
          renderResults();
        }
      });
    }
    ["N", "E", "O", "A", "C"].forEach(function (dom) {
      var sl = el("vocB5_" + dom);
      var out = el("vocB5Val_" + dom);
      if (sl) {
        sl.value = state.big5T[dom];
        if (out) out.textContent = String(state.big5T[dom]);
        sl.addEventListener("input", function () {
          state.big5T[dom] = Number(sl.value);
          if (out) out.textContent = String(sl.value);
          if (state.lastResult && state.big5Enabled) {
            state.lastResult = scoreCurrentProtocol();
            renderResults();
          }
        });
      }
    });

    // Editable Word .docx export button
    var docxBtn = el("vocDownloadDocxBtn");
    if (docxBtn) {
      docxBtn.addEventListener("click", function () {
        if (!state.lastResult || !window.BivecVocationalExport) return;
        window.BivecVocationalExport.downloadVocationalReportDocx({
          result: state.lastResult,
          country: state.country,
          commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
          orgName: el("vocOrgNameInp")?.value || "",
          counselorName: el("vocCounselorInp")?.value || "",
          participantAlias: el("vocAliasInp")?.value || "",
          sourceMeta: state.cwData.labor_sources[state.country]
        });
      });
    }

    // Print / Save PDF button
    var printBtn = el("vocPrintBtn");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    // Retake button
    var retakeBtn = el("vocRetakeBtn");
    if (retakeBtn) {
      retakeBtn.addEventListener("click", function () {
        state.answers = new Array(30).fill(null);
        state.paradata = [];
        state.blurCounts = new Array(30).fill(0);
        state.curIdx = 0;
        state.lastResult = null;
        state.startedAt = Date.now();
        el("vocResultsSection").hidden = true;
        el("vocQuizWrap").hidden = false;
        renderQuestionStage();
        el("vocQuizWrap").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Classroom save student to local cohort
    var saveClassBtn = el("vocSaveToClassBtn");
    if (saveClassBtn) {
      saveClassBtn.addEventListener("click", function () {
        if (!state.lastResult) return;
        var nextNum = state.classroomRecords.length + 1;
        var defaultAlias = "EST-" + (nextNum < 10 ? "00" + nextNum : (nextNum < 100 ? "0" + nextNum : String(nextNum)));
        var alias = (el("vocClassAliasInp")?.value || "").trim() || defaultAlias;
        state.courseCode = (el("vocCourseCodeInp")?.value || "3BGU-2026").trim();
        state.classroomRecords.push({
          alias: alias,
          ts: new Date().toISOString().slice(0, 16) + "Z",
          responses: state.answers.slice(),
          result: state.lastResult
        });
        saveClassroomStorage();
        renderClassroomTable();
        if (el("vocClassAliasInp")) el("vocClassAliasInp").value = "";
        var msg = el("vocClassSavedMsg");
        if (msg) msg.textContent = "✓ Guardado localmente como " + alias + " (0 PII). Pulsa 'Evaluar siguiente alumno' para continuar.";
      });
    }

    var nextStudentBtn = el("vocNextStudentBtn");
    if (nextStudentBtn) {
      nextStudentBtn.addEventListener("click", function () {
        state.answers = new Array(30).fill(null);
        state.paradata = [];
        state.curIdx = 0;
        state.lastResult = null;
        state.startedAt = Date.now();
        el("vocResultsSection").hidden = true;
        el("vocQuizWrap").hidden = false;
        renderQuestionStage();
      });
    }

    var zipBtn = el("vocClassZipBtn");
    if (zipBtn) {
      zipBtn.addEventListener("click", function () {
        if (!window.BivecVocationalExport || !state.classroomRecords.length) return;
        window.BivecVocationalExport.downloadClassroomBulkZip({
          records: state.classroomRecords,
          courseCode: (el("vocCourseCodeInp")?.value || state.courseCode),
          country: state.country,
          commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
          orgName: el("vocOrgNameInp")?.value || "",
          counselorName: el("vocCounselorInp")?.value || "",
          sourceMeta: state.cwData.labor_sources[state.country]
        });
      });
    }

    var consentBtn = el("vocMinorConsentBtn");
    if (consentBtn) {
      consentBtn.addEventListener("click", function () {
        if (!window.BivecVocationalExport) return;
        window.BivecVocationalExport.downloadMinorConsentDocx({
          country: state.country,
          orgName: el("vocOrgNameInp")?.value || ""
        });
      });
    }

    var clearClassBtn = el("vocClearClassBtn");
    if (clearClassBtn) {
      clearClassBtn.addEventListener("click", function () {
        state.classroomRecords = [];
        saveClassroomStorage();
        renderClassroomTable();
      });
    }

    var adultSubBtn = el("vocAdultSubmitBtn");
    if (adultSubBtn) adultSubBtn.addEventListener("click", submitAdultOpenScience);

    // Quick query-param mode detection (?modo=aula or ?modo=adultos or ?pais=ES)
    try {
      var sp = new URLSearchParams(location.search);
      var m = (sp.get("modo") || "").toLowerCase();
      if (m === "aula" || m === "colegios") {
        var b = document.querySelector('[data-voc-mode="classroom"]');
        if (b) b.click();
      } else if (m === "adultos") {
        var ba = document.querySelector('[data-voc-mode="adult"]');
        if (ba) ba.click();
      }
      var p = (sp.get("pais") || "").toUpperCase();
      if (["MX", "ES", "PE", "CO", "EC", "CL"].indexOf(p) !== -1) {
        setCountry(p);
      }
    } catch (e) {}
  }

  function init() {
    loadClassroomStorage();
    tryImportLocalBigFive();
    var cInp = el("vocCourseCodeInp");
    if (cInp) cInp.value = state.courseCode;

    Promise.all([
      fetch("/orientacion-vocacional/data/onet_mini_ip_es_v1.json").then(function (r) { return r.json(); }),
      fetch("/orientacion-vocacional/data/hispanic_career_crosswalk_v1.json").then(function (r) { return r.json(); })
    ]).then(function (arr) {
      state.ipData = arr[0];
      state.cwData = arr[1];
      state.startedAt = Date.now();
      wireControls();
      renderClassroomTable();
      renderQuestionStage();
    }).catch(function () {
      var st = el("vocQuestionStage");
      if (st) st.innerHTML = '<div class="voc-note-box">No se pudo cargar el banco oficial de ítems. Recarga la página para reintentar.</div>';
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* BIVEC Open Lab — Unified Vocational Engine & Suite Controller (O*NET® Mini-IP 30 items + Connected Big Five + 22 Countries + ?estudio= + ?panel=)
 * 100% client-side scoring, real embedded charts in Word (.docx), full BIVEC Account (/app/) integration, 2-test battery chaining & 0-PII Classroom Mode.
 */
(function () {
  "use strict";

  var API_BASE = "https://api.somosbivec.com";
  var API_SUBMIT = API_BASE + "/api/submit";
  var RIASEC_ORDER = ["R", "I", "A", "S", "E", "C"];
  var CLASSROOM_STORAGE_KEY = "bivec:voc_classroom_v1";
  var GUEST_STUDIES_KEY = "bivec:voc_guest_studies_v1";
  var SESS_KEY = "bivec:session";

  var COUNTRIES_22 = [
    { iso: "MX", label: "México (INEGI ENOE / STPS)" },
    { iso: "ES", label: "España (SIIU / QEDU)" },
    { iso: "US", label: "Estados Unidos (U.S. BLS / O*NET)" },
    { iso: "CO", label: "Colombia (MEN OLE / PILA)" },
    { iso: "PE", label: "Perú (MTPE Mi Carrera)" },
    { iso: "AR", label: "Argentina (INDEC / SIPA)" },
    { iso: "CL", label: "Chile (MiFuturo · ruta gratuita)" },
    { iso: "EC", label: "Ecuador (INEC ENEMDU)" },
    { iso: "UY", label: "Uruguay (INE / MTSS)" },
    { iso: "CR", label: "Costa Rica (CONARE OLAP / INEC)" },
    { iso: "PA", label: "Panamá (INEC / MITRADEL)" },
    { iso: "PR", label: "Puerto Rico (U.S. BLS OEWS)" },
    { iso: "DO", label: "República Dominicana (ENCFT / TSS)" },
    { iso: "GT", label: "Guatemala (INE / OIT)" },
    { iso: "SV", label: "El Salvador (ONEC / OIT)" },
    { iso: "HN", label: "Honduras (INE / OIT)" },
    { iso: "PY", label: "Paraguay (INE / MTESS)" },
    { iso: "BO", label: "Bolivia (INE / OIT)" },
    { iso: "NI", label: "Nicaragua (CEPAL / OIT)" },
    { iso: "VE", label: "Venezuela (Ref. privado / OIT)" },
    { iso: "CU", label: "Cuba (Tramo CINE-F)" },
    { iso: "INT", label: "Internacional (Comparativo global)" }
  ];
  var VALID_COUNTRY_ISOS = new Set(COUNTRIES_22.map(function (c) { return c.iso; }));

  var spInit = new URLSearchParams(location.search);
  var STUDY_CODE = (spInit.get("estudio") || "").trim().toUpperCase();
  var PANEL_CODE = (spInit.get("panel") || "").trim().toUpperCase();
  var URL_PID = (spInit.get("pid") || "").trim();
  var URL_PROTO = Number(spInit.get("proto") || 0);
  var DIRECT_MODE = spInit.get("directo") === "1" || spInit.get("applyHere") === "1";
  var HASH_KEY = ((location.hash || "").match(/key=([^&]+)/i) || [])[1] || "";
  if (HASH_KEY) {
    try { HASH_KEY = decodeURIComponent(HASH_KEY); } catch (e) {}
  }

  var state = {
    ipData: null,
    cwData: null,
    mode: "self", // self | one | group | classroom
    viewStyle: "single", // single | list
    country: "MX",
    countryTouched: false,
    curIdx: 0,
    answers: new Array(30).fill(null),
    startedAt: 0,
    itemShownAt: 0,
    paradata: [], // {pos, rt_first_ms, rt_commit_ms, revisions, first_val, blur_count}
    blurCounts: new Array(30).fill(0),
    inputMode: (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ? "touch" : "mouse",
    big5Enabled: false,
    big5Source: "", // "local" | "battery" | "manual" | ""
    big5T: { N: 50, E: 50, O: 50, A: 50, C: 50 },
    lastResult: null,
    classroomRecords: [],
    courseCode: "CURSO-2026",
    adultSubmitted: false,
    adultEdu: "",
    adultPgi: null,
    adultCtx: [],
    submissionId: "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
    studyMeta: null,
    consentTs: 0,
    consentVer: "",
    panelKey: "",
    panelData: null,
    viewingPanelProto: false,
    savedSelfCode: ""
  };

  function el(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSessionToken() {
    try { return localStorage.getItem(SESS_KEY) || ""; } catch (e) { return ""; }
  }

  function getGuestStudies() {
    try {
      var arr = JSON.parse(localStorage.getItem(GUEST_STUDIES_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveGuestStudy(code, adminKey, title, isInd) {
    if (!code || !adminKey) return;
    try {
      sessionStorage.setItem("voc_key_" + code, adminKey);
      var list = getGuestStudies().filter(function (x) { return x.code !== code; });
      list.unshift({ code: code, adminKey: adminKey, title: title || code, isInd: Boolean(isInd), ts: Date.now() });
      localStorage.setItem(GUEST_STUDIES_KEY, JSON.stringify(list.slice(0, 15)));
      localStorage.setItem("bfes_last_study_v1", JSON.stringify({ code: code, adminKey: adminKey }));
    } catch (e) {}
  }

  function resolveAdminHeaders(code) {
    var tok = getSessionToken();
    var gKey = HASH_KEY;
    if (!gKey) {
      try { gKey = sessionStorage.getItem("voc_key_" + code) || sessionStorage.getItem("bfes_key_" + code) || ""; } catch (e) {}
    }
    if (!gKey) {
      var hit = getGuestStudies().find(function (x) { return x.code === code; });
      if (hit && hit.adminKey) gKey = hit.adminKey;
    }
    state.panelKey = gKey;
    var bearer = gKey || tok;
    return bearer ? { "Authorization": "Bearer " + bearer } : {};
  }

  function detectInitialCountry() {
    try {
      var sp = new URLSearchParams(location.search);
      var p = (sp.get("pais") || "").toUpperCase();
      if (VALID_COUNTRY_ISOS.has(p)) return p;
      var saved = (localStorage.getItem("bivec:jurisdiction") || "").toUpperCase();
      if (VALID_COUNTRY_ISOS.has(saved)) return saved;
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
      var tzMap = [
        ["mexico", "MX"], ["monterrey", "MX"], ["tijuana", "MX"], ["cancun", "MX"], ["merida", "MX"], ["chihuahua", "MX"],
        ["madrid", "ES"], ["canary", "ES"], ["ceuta", "ES"],
        ["bogota", "CO"], ["lima", "PE"], ["guayaquil", "EC"], ["galapagos", "EC"],
        ["santiago", "CL"], ["buenos_aires", "AR"], ["cordoba", "AR"], ["mendoza", "AR"],
        ["montevideo", "UY"], ["costa_rica", "CR"], ["panama", "PA"], ["puerto_rico", "PR"],
        ["santo_domingo", "DO"], ["guatemala", "GT"], ["el_salvador", "SV"], ["tegucigalpa", "HN"],
        ["asuncion", "PY"], ["la_paz", "BO"], ["managua", "NI"], ["caracas", "VE"], ["havana", "CU"],
        ["new_york", "US"], ["chicago", "US"], ["denver", "US"], ["los_angeles", "US"], ["phoenix", "US"], ["detroit", "US"]
      ];
      for (var i = 0; i < tzMap.length; i++) {
        if (tz.indexOf(tzMap[i][0]) !== -1) return tzMap[i][1];
      }
      var lang = (navigator.language || "").toUpperCase();
      var parts = lang.split("-");
      if (parts[1] && VALID_COUNTRY_ISOS.has(parts[1])) return parts[1];
    } catch (e) {}
    return "MX";
  }

  function populateCountrySelects() {
    var optsHtml = COUNTRIES_22.map(function (c) {
      return '<option value="' + c.iso + '">' + esc(c.label) + '</option>';
    }).join("");
    document.querySelectorAll(".voc-country-sel").forEach(function (sel) {
      sel.innerHTML = optsHtml;
      sel.value = state.country;
    });
  }

  function setCountry(iso, userTouched) {
    if (!VALID_COUNTRY_ISOS.has(iso)) return;
    state.country = iso;
    if (userTouched) {
      state.countryTouched = true;
      try { localStorage.setItem("bivec:jurisdiction", iso); } catch (e) {}
    }
    document.querySelectorAll(".voc-country-sel").forEach(function (s) { s.value = iso; });
    if (state.lastResult) renderResults(true);
  }

  function loadClassroomStorage() {
    try {
      var raw = localStorage.getItem(CLASSROOM_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed.records)) state.classroomRecords = parsed.records;
        if (parsed.courseCode && parsed.courseCode !== "3BGU-2026") state.courseCode = parsed.courseCode;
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
          state.big5Source = "local";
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

  function buildBigFiveDiagnostics(rankedCodes, b5, enabled) {
    if (!enabled || !b5) return [];
    var top2 = {};
    top2[rankedCodes[0]] = true;
    top2[rankedCodes[1]] = true;
    var out = [];
    if (b5.C < 45 && (top2.I || top2.C || top2.R)) {
      out.push({
        type: "watch",
        pair: "Interés Analítico/Técnico (I/C/R) × Baja Responsabilidad (T = " + b5.C + ")",
        message: "Mayor riesgo de postergación o abandono en carreras de alta carga estructurada (ingenierías, software, medicina, auditoría). Reforzar hábitos de organización antes de elegir carreras largas."
      });
    }
    if (b5.C >= 55) {
      out.push({
        type: "strength",
        pair: "Alta Responsabilidad (T = " + b5.C + ") × Persistencia Académica",
        message: "Factor protector principal frente a la deserción universitaria y en metas a largo plazo (independiente de los intereses, Rounds et al., 2016)."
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
        message: "Sinergia comprobada (r = 0,28–0,34): favorece liderazgo, negociación, ventas consultivas, derecho y docencia."
      });
    }
    if (b5.E < 42 && top2.E) {
      out.push({
        type: "watch",
        pair: "Interés Empresarial (E) × Baja Extraversión (T = " + b5.E + ")",
        message: "Conviene orientar el perfil de gestión hacia estrategia, finanzas, analítica de negocios o dirección de producto más que a ventas intensivas."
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

  function scoreAnswersArray(ansArr, durationSec, optBig5T, optBig5Enabled) {
    var scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    state.ipData.scales.forEach(function (sc) {
      var sum = 0;
      sc.items.forEach(function (idx) {
        sum += Number(ansArr[idx - 1] || 0);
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

    var useB5On = optBig5Enabled != null ? optBig5Enabled : state.big5Enabled;
    var useB5T = optBig5T || state.big5T;

    return {
      instrument_id: state.ipData.instrument_id,
      scores: scores,
      ranked_areas: rankedAreas,
      holland_code_3: flatProfile ? "INDIFERENCIADO" : ranked.slice(0, 3).join(""),
      primary_area: primary,
      differentiation_spread: spread,
      flat_profile: flatProfile,
      duration_sec: durationSec || 90,
      big5_friction_diagnostics: buildBigFiveDiagnostics(ranked, useB5T, useB5On),
      top_career_matches: matches,
      usdol_attribution: state.ipData.license.required_attribution_es,
      usdol_license_url: state.ipData.license.url
    };
  }

  function scoreCurrentProtocol() {
    var durationSec = state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 1000)) : 90;
    return scoreAnswersArray(state.answers, durationSec, state.big5T, state.big5Enabled);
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

  function buildParadataV1Payload(extraObj) {
    extraObj = extraObj || {};
    var items = [];
    for (var i = 0; i < 30; i++) {
      var p = state.paradata[i];
      if (p) {
        items.push([
          Math.max(0, Math.min(12000, Math.round(p.rt_first_ms / 50))),
          Math.max(0, Math.min(12000, Math.round(p.rt_commit_ms / 50))),
          p.revisions || 0,
          p.first_val != null ? p.first_val : (state.answers[i] || 0),
          i + 1,
          p.blur_count || 0,
          0
        ]);
      }
    }
    return {
      unit: "q50",
      items: items,
      pgi_s: extraObj.pgi_s || null,
      context_tags: extraObj.context_tags || [],
      meta: {
        hour_local: new Date().getHours(),
        device_type: window.innerWidth <= 640 ? "mobile" : (window.innerWidth <= 1024 ? "tablet" : "desktop"),
        input_mode: state.inputMode,
        country_source: state.countryTouched ? "self_reported" : "ip_geo",
        education_level: extraObj.education_level || undefined,
        career_stage: extraObj.career_stage || undefined
      }
    };
  }

  function countAnswered() {
    var c = 0;
    for (var i = 0; i < 30; i++) if (state.answers[i] !== null) c++;
    return c;
  }

  function checkStudyConsentBeforeQuiz() {
    if (!STUDY_CODE) return true;
    var chk = el("vocStudyConsentChk");
    var row = el("vocStudyConsentRow");
    if (chk && !chk.checked) {
      if (row) {
        row.classList.add("need");
        row.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return false;
    }
    return true;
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
        + '<button type="button" class="bvc-btn-sec" id="vocSwitchSingle">1 pregunta por pantalla (recomendado en celular)</button>'
        + '<button type="button" class="bvc-btn-pri" id="vocFinishListBtn"' + (answered < 30 ? ' disabled' : '') + '>' + (answered < 30 ? ('Faltan ' + (30 - answered) + ' preguntas') : (STUDY_CODE ? 'Enviar mis respuestas →' : 'Ver mi perfil y carreras →')) + '</button>'
        + '</div>';
      container.innerHTML = html;
      container.querySelectorAll(".voc-opt-mini").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!checkStudyConsentBeforeQuiz()) return;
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
          ? '<button type="button" class="bvc-btn-pri" id="vocFinishBtn">' + (STUDY_CODE ? 'Enviar mis respuestas →' : 'Ver mi perfil y carreras →') + '</button>'
          : '<button type="button" class="bvc-btn-sec" id="vocNextBtn"' + (curVal === null || state.curIdx >= 29 ? ' disabled' : '') + '>Siguiente →</button>')
      + '</div>'
      + '</div>';

    container.querySelectorAll(".voc-opt-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!checkStudyConsentBeforeQuiz()) return;
        var v = Number(btn.getAttribute("data-v"));
        recordItemTiming(state.curIdx, v);
        state.answers[state.curIdx] = v;
        if (state.curIdx < 29) {
          state.curIdx++;
          renderQuestionStage();
        } else if (countAnswered() === 30) {
          finishAssessment();
        } else {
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
    var cx = 148, cy = 136, rMax = 88;
    var angles = [-150, -90, -30, 30, 90, 150];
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

    return '<svg viewBox="0 0 296 272" width="296" height="272" role="img" aria-label="Hexágono de intereses vocacionales de Holland" style="max-width:100%;height:auto;display:block;margin:0 auto;">'
      + rings + axes
      + '<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.22)" stroke="#0F766E" stroke-width="2.2"/>'
      + dots + '</svg>';
  }

  function buildBatteryNextUrlVoc(pidLabel) {
    if (!STUDY_CODE || !state.studyMeta || !state.studyMeta.next_study_code) return "";
    var nextCode = state.studyMeta.next_study_code;
    var nextInst = state.studyMeta.next_instrument_id || "bf-es-1.3";
    var cleanPid = (pidLabel && pidLabel !== "Anónimo") ? pidLabel : URL_PID;
    var q = ["estudio=" + encodeURIComponent(nextCode)];
    if (cleanPid) q.push("pid=" + encodeURIComponent(cleanPid));
    if (nextInst === "bf-es-1.3") {
      if (DIRECT_MODE) q.push("directo=1");
      return "/test-big-five-es/?" + q.join("&");
    }
    var mMap = { "phq9-es-1.0": "phq9", "gad7-es-1.0": "gad7", "phq8-gad7-es-1.0": "phq8", "phq-gad-es-1.0": "combined" };
    q.push("mode=" + (mMap[nextInst] || "combined"));
    if (DIRECT_MODE) q.push("applyHere=1");
    return "/test-phq-gad-es/?" + q.join("&");
  }

  function renderResults(skipScroll) {
    var sec = el("vocResultsSection");
    if (!sec || !state.lastResult) return;
    var res = state.lastResult;
    var srcMeta = state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT;

    sec.hidden = false;
    var quizWrap = el("vocQuizWrap");
    if (quizWrap) quizWrap.hidden = true;

    // Top bar customization (Panel vs Self vs Study)
    var saveAcctBtn = el("vocSaveToAccountBtn");
    var retakeBtn = el("vocRetakeBtn");
    var backPanelBtn = el("vocBackToPanelBtn");
    if (state.viewingPanelProto) {
      if (saveAcctBtn) saveAcctBtn.hidden = true;
      if (retakeBtn) retakeBtn.hidden = true;
      if (backPanelBtn) {
        var isIndPanel = /^IND-/i.test(PANEL_CODE);
        backPanelBtn.hidden = false;
        backPanelBtn.textContent = isIndPanel ? "← Mis evaluaciones" : "← Volver al panel grupal";
      }
    } else {
      if (backPanelBtn) backPanelBtn.hidden = true;
      if (retakeBtn) retakeBtn.hidden = Boolean(STUDY_CODE);
      if (saveAcctBtn) saveAcctBtn.hidden = Boolean(STUDY_CODE || state.mode === "classroom");
    }

    // 1. Hero summary
    el("vocResCode").textContent = res.holland_code_3;
    el("vocResSub").textContent = res.flat_profile
      ? "Perfil indiferenciado (diferencia ≤ 2 puntos entre áreas): conviene explorar experiencias prácticas y entrevistas antes de elegir carrera."
      : ("Tus 3 áreas dominantes son " + res.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + "/20)"; }).join(", ") + ".");
    el("vocHexSlot").innerHTML = renderHexagonSvg(res.scores);

    // 2. Bars
    el("vocBarsSlot").innerHTML = res.ranked_areas.map(function (a) {
      return '<div class="voc-bar-item">'
        + '<div class="voc-bar-top"><strong>' + a.rank + '. ' + esc(a.name_es) + ' (' + a.code + ')</strong><span>' + a.score + ' / 20 (' + a.pct + '%)</span></div>'
        + '<div class="voc-bar-track"><div class="voc-bar-fill" style="width:' + a.pct + '%"></div></div>'
        + '<p class="voc-bar-desc">' + esc(a.subtitle_es) + '</p>'
        + '</div>';
    }).join("");

    // 3. Connected Big Five section
    var b5Badge = el("vocB5StatusBadge");
    var b5Connect = el("vocB5ConnectActions");
    var b5Box = el("vocBig5DiagSlot");
    if (b5Badge) {
      if (state.big5Enabled) {
        b5Badge.hidden = false;
        b5Badge.textContent = state.big5Source === "battery"
          ? "✓ Big Five vinculado automáticamente desde esta evaluación"
          : (state.big5Source === "local" ? "✓ Big Five importado automáticamente de tu dispositivo" : "✓ Big Five activo (puntajes T)");
      } else {
        b5Badge.hidden = true;
      }
    }
    if (b5Connect) {
      b5Connect.hidden = state.big5Enabled;
    }
    if (b5Box) {
      if (!state.big5Enabled) {
        b5Box.innerHTML = "";
      } else if (res.big5_friction_diagnostics.length === 0) {
        b5Box.innerHTML = '<div class="voc-note-box" style="margin-top:0.65rem;">Puntajes Big Five vinculados (Responsabilidad C=' + state.big5T.C + ', Neuroticismo N=' + state.big5T.N + ', Apertura O=' + state.big5T.O + ', Extraversión E=' + state.big5T.E + ', Amabilidad A=' + state.big5T.A + '): perfil equilibrado sin alertas de fricción crítica con el código <strong>' + esc(res.holland_code_3) + '</strong>.</div>';
      } else {
        b5Box.innerHTML = res.big5_friction_diagnostics.map(function (d) {
          var cls = d.type === "watch" ? "voc-diag-watch" : "voc-diag-ok";
          var tag = d.type === "watch" ? "Punto de cuidado" : "Fortaleza de persistencia";
          return '<div class="voc-diag-card ' + cls + '"><span class="voc-diag-tag">' + tag + '</span><strong>' + esc(d.pair) + '</strong><p>' + esc(d.message) + '</p></div>';
        }).join("");
      }
    }

    // 4. Top 6 career clusters with selected country's open data (22 countries!)
    var ncBanner = (state.country === "CL")
      ? '<div class="voc-nc-pill">Aviso licencia Chile: Datos de MINEDUC SIES / MiFuturo.cl bajo CC BY-NC mostrados exclusivamente en esta consulta gratuita (se omiten automáticamente en reportes comerciales).</div>'
      : '';
    var srcBar = srcMeta
      ? '<div class="voc-src-bar"><strong>Fuente laboral (' + esc(srcMeta.country) + '):</strong> ' + esc(srcMeta.source_name) + ' (' + esc(srcMeta.reference_year) + ') · <em>' + esc(srcMeta.caveat) + '</em> <a href="' + esc(srcMeta.source_url) + '" target="_blank" rel="noopener noreferrer">Ver fuente ↗</a></div>'
      : '';
    el("vocLaborMeta").innerHTML = ncBanner + srcBar;

    el("vocCareersGrid").innerHTML = res.top_career_matches.slice(0, 6).map(function (m, idx) {
      var lm = (m.labor_markets && (m.labor_markets[state.country] || m.labor_markets.INT)) || {};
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

    // 5. Classroom panel sync
    var classSaveBox = el("vocClassroomSaveBox");
    if (classSaveBox) classSaveBox.hidden = (state.mode !== "classroom" || Boolean(STUDY_CODE) || state.viewingPanelProto);

    // 6. Adult >=18 optional open-science opt-in panel (HIDDEN in classroom, study or panel mode!)
    var adultBox = el("vocAdultOpenScienceBox");
    if (adultBox) adultBox.hidden = (state.mode === "classroom" || Boolean(STUDY_CODE) || state.viewingPanelProto);

    if (!skipScroll) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submitStudyParticipantProtocol() {
    var pidRaw = (el("vocStudyPidInp")?.value || URL_PID || "").trim();
    if (!pidRaw && state.studyMeta && state.studyMeta.next_study_code) {
      pidRaw = "P-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    }
    var label = pidRaw || "Anónimo";
    var validPd = state.paradata.filter(Boolean);
    var rts = validPd.map(function (p) { return p.rt_first_ms; }).sort(function (a, b) { return a - b; });
    var rtMed = rts.length ? rts[Math.floor(rts.length / 2)] : 2200;
    var fastCnt = rts.filter(function (v) { return v < 1000; }).length;
    var jur = (state.studyMeta && state.studyMeta.jurisdiction) || state.country || "INT";

    var payload = {
      instrument_version: "onet-mini-ip-es-1.0",
      responses_30: state.answers.join(""),
      study_code: STUDY_CODE,
      submission_id: state.submissionId,
      participant_code: label === "Anónimo" ? "" : label.slice(0, 32),
      country_iso: state.country,
      duration_sec: state.lastResult.duration_sec,
      rt_median_ms: rtMed,
      rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
      consent_accepted: true,
      consent_ver: state.consentVer || ("2.0-" + jur),
      consent_ts: state.consentTs || Math.floor(Date.now() / 1000),
      norm_consent: false,
      consent_hf: false,
      paradata_v1: buildParadataV1Payload({})
    };

    var recSec = el("vocReceiptSection");
    var quizWrap = el("vocQuizWrap");
    if (quizWrap) quizWrap.hidden = true;
    if (recSec) {
      recSec.hidden = false;
      recSec.innerHTML = '<div class="voc-panel"><p style="margin:0;color:#475569;">Registrando tus respuestas de forma segura...</p></div>';
    }

    fetch(API_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().then(function (d) { return { okHttp: r.ok, data: d }; }); })
      .then(function (resObj) {
        var d = resObj.data || {};
        if (!resObj.okHttp || !d.ok) {
          if (recSec) {
            recSec.innerHTML = '<div class="voc-panel" style="border-left:4px solid #991B1B;">'
              + '<h3>No se pudo completar el envío</h3>'
              + '<p class="voc-muted-sm">' + esc(d.error || "Verifica tu conexión a internet. Tus 30 respuestas siguen guardadas en pantalla.") + '</p>'
              + '<button type="button" class="bvc-btn-pri" id="vocRetryStudyBtn">Reintentar envío</button>'
              + '</div>';
            var rb = el("vocRetryStudyBtn");
            if (rb) rb.addEventListener("click", submitStudyParticipantProtocol);
          }
          return;
        }

        var nextUrl = buildBatteryNextUrlVoc(label);
        if (nextUrl && state.studyMeta && state.studyMeta.next_study_code) {
          try {
            sessionStorage.setItem("bivec:bat_cons_" + state.studyMeta.next_study_code, JSON.stringify({
              ver: payload.consent_ver,
              ts: payload.consent_ts,
              at: Date.now()
            }));
          } catch (e) {}
        }
        var nextName = (state.studyMeta && state.studyMeta.next_instrument_id === "bf-es-1.3")
          ? "Test de Personalidad Big Five (8–12 min)"
          : "Segundo cuestionario vinculado (2–3 min)";

        var showRes = Boolean(state.studyMeta && state.studyMeta.show_results);
        var hasDirectOwner = DIRECT_MODE && !nextUrl && Boolean(getSessionToken() || state.panelKey);
        var directPanelHref = "/orientacion-vocacional/?panel=" + encodeURIComponent(STUDY_CODE) + (state.panelKey && !getSessionToken() ? ("#key=" + encodeURIComponent(state.panelKey)) : "");

        if (!showRes) {
          if (recSec) {
            var rCode = d.receipt_code || "VC-OK";
            var copyTxt = "Comprobante Orientación Vocacional BIVEC\nEstudio: " + (state.studyMeta?.title || STUDY_CODE) + " (" + STUDY_CODE + ")\nParticipante: " + label + "\nComprobante: " + rCode;
            recSec.innerHTML =
              '<div class="voc-panel" style="max-width:640px;margin:0 auto;">'
              + '<span class="voc-kicker">Evaluación registrada</span>'
              + '<h2 style="margin:0 0 0.4rem;color:#142B47;">¡Gracias por completar la evaluación!</h2>'
              + '<p class="voc-muted-sm">Tus respuestas fueron enviadas de forma confidencial para <strong>' + esc(state.studyMeta?.title || STUDY_CODE) + '</strong>.</p>'
              + '<div class="voc-note-box" style="margin:0.85rem 0;display:flex;align-items:center;justify-content:space-between;gap:0.6rem;flex-wrap:wrap;">'
              + '<span><strong>Código de comprobante:</strong> <code style="font-weight:700;color:#142B47;">' + esc(rCode) + '</code> · Código: <strong>' + esc(label) + '</strong></span>'
              + '<button type="button" class="bvc-btn-sec" id="vocCopyReceiptBtn">Copiar comprobante</button>'
              + '</div>'
              + (nextUrl
                  ? '<div class="voc-ready-link-box"><strong>Parte 1 de 2 completada:</strong> continúa ahora al segundo cuestionario (<strong>' + esc(nextName) + '</strong>) manteniendo el mismo código.<div class="voc-cta-row"><a class="bvc-btn-pri" href="' + esc(nextUrl) + '">Continuar a la Parte 2 →</a></div></div>'
                  : '')
              + (hasDirectOwner
                  ? '<div class="voc-cta-row"><a class="bvc-btn-pri" href="' + esc(directPanelHref) + '">Abrir informe completo y Word (.docx) →</a><a class="bvc-btn-sec" href="/app/">Volver a Mi cuenta</a></div>'
                  : '')
              + '</div>';
            var cb = el("vocCopyReceiptBtn");
            if (cb) cb.addEventListener("click", function () {
              if (window.BivecCopy) window.BivecCopy(copyTxt, cb, "✓ Copiado");
            });
          }
          return;
        }

        // Study allows participant to view results!
        if (recSec) {
          recSec.innerHTML =
            '<div class="voc-minor-banner" style="margin-bottom:1rem;">'
            + '✓ Respuestas registradas en <strong>' + esc(state.studyMeta?.title || STUDY_CODE) + '</strong> · Comprobante: <strong>' + esc(d.receipt_code || "OK") + '</strong>'
            + (nextUrl ? ('<div style="margin-top:0.6rem;"><a class="bvc-btn-pri" href="' + esc(nextUrl) + '">Continuar a la Parte 2 (' + esc(nextName) + ') →</a></div>') : '')
            + '</div>';
        }
        if (el("vocAliasInp")) el("vocAliasInp").value = label;
        renderResults(false);
      })
      .catch(function () {
        if (recSec) {
          recSec.innerHTML = '<div class="voc-panel" style="border-left:4px solid #991B1B;">'
            + '<h3>Sin conexión con el servidor</h3>'
            + '<p class="voc-muted-sm">Revisa tu conexión e intenta nuevamente. Tus 30 respuestas siguen guardadas.</p>'
            + '<button type="button" class="bvc-btn-pri" id="vocRetryStudyBtn2">Reintentar envío</button>'
            + '</div>';
          var rb2 = el("vocRetryStudyBtn2");
          if (rb2) rb2.addEventListener("click", submitStudyParticipantProtocol);
        }
      });
  }

  function finishAssessment() {
    if (countAnswered() < 30) return;
    if (!checkStudyConsentBeforeQuiz()) return;
    state.lastResult = scoreCurrentProtocol();
    if (STUDY_CODE) {
      submitStudyParticipantProtocol();
      return;
    }
    renderResults(false);
  }

  function renderClassroomTable() {
    var box = el("vocClassroomList");
    var countEl = el("vocClassCount");
    var zipBtn = el("vocClassZipBtn");
    if (countEl) countEl.textContent = String(state.classroomRecords.length);
    if (zipBtn) zipBtn.disabled = state.classroomRecords.length === 0;
    if (!box) return;

    if (!state.classroomRecords.length) {
      box.innerHTML = '<p class="voc-muted-sm">Aún no hay alumnos guardados en este curso local. Al finalizar un test en <strong>Modo Aula 0-PII</strong>, pulsa "Guardar en cohorte local" para acumular el grupo y descargar el Informe Grupal + todos los informes Word (.docx) con gráficos + Excel en 1 solo ZIP.</p>';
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

  function renderGuestPanelsBox() {
    var box = el("vocGuestPanelsBox");
    if (!box || STUDY_CODE || PANEL_CODE || getSessionToken()) {
      if (box) box.hidden = true;
      return;
    }
    var list = getGuestStudies();
    if (!list.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.innerHTML = '<div style="font-size:0.82rem;font-weight:700;color:#142B47;margin-bottom:0.45rem;">Evaluaciones recientes creadas en este dispositivo:</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;">'
      + list.slice(0, 5).map(function (g) {
          var href = "/orientacion-vocacional/?panel=" + encodeURIComponent(g.code) + "#key=" + encodeURIComponent(g.adminKey);
          return '<a class="bvc-btn-sec" style="min-height:34px;font-size:0.79rem;padding:0 0.75rem;" href="' + esc(href) + '">' + esc(g.title || g.code) + ' →</a>';
        }).join("")
      + '</div>';
  }

  function createQuickStudy(isOne) {
    var errEl = el(isOne ? "vocOneErr" : "vocGroupErr");
    var slotEl = el(isOne ? "vocOneReadySlot" : "vocGroupReadySlot");
    var btn = el(isOne ? "vocCreateOneBtn" : "vocCreateGroupBtn");
    if (errEl) errEl.textContent = "";

    var rawName = (el(isOne ? "vocOneAliasInp" : "vocGroupNameInp")?.value || "").trim();
    var minLen = isOne ? 2 : 3;
    if (rawName.length < minLen) {
      if (errEl) errEl.textContent = "Escribe un código o nombre de al menos " + minLen + " caracteres.";
      return;
    }
    var org = (el(isOne ? "vocOneOrgInp" : "vocGroupOrgInp")?.value || "").trim();
    var withBf = isOne && Boolean(el("vocOneWithBfChk")?.checked);
    var cleanSlug = rawName.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-|-$/g, "").slice(0, 22).toUpperCase() || "VOC";
    var codeCandidate = isOne ? ("IND-" + cleanSlug) : cleanSlug;
    var purpose = isOne ? "educacion" : (el("vocGroupPurposeSel")?.value || "educacion");
    var showRes = isOne ? false : Boolean(el("vocGroupShowResChk")?.checked);

    var tok = getSessionToken();
    var headers = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = "Bearer " + tok;

    if (btn) { btn.disabled = true; btn.textContent = "Creando enlace..."; }

    var p1Payload = {
      code: codeCandidate,
      title: isOne ? ("Vocacional " + rawName) : rawName,
      institution: org,
      purpose: purpose,
      show_results: showRes,
      instrument_id: "onet-mini-ip-es-1.0",
      jurisdiction: state.country
    };
    if (withBf) {
      p1Payload.next_study_code = codeCandidate + "-P2";
      p1Payload.next_instrument_id = "bf-es-1.3";
    }

    fetch(API_BASE + "/api/studies", { method: "POST", headers: headers, body: JSON.stringify(p1Payload) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res1) {
        if (!res1.ok || !res1.data.code) throw new Error(res1.data.error || "No se pudo crear la evaluación.");
        var d1 = res1.data;
        saveGuestStudy(d1.code, d1.admin_key, d1.title, isOne);
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}

        if (!withBf) return { d1: d1, d2: null };

        var p2Headers = { "Content-Type": "application/json" };
        if (tok) p2Headers["Authorization"] = "Bearer " + tok;
        else if (d1.admin_key) p2Headers["Authorization"] = "Bearer " + d1.admin_key;

        return fetch(API_BASE + "/api/studies", {
          method: "POST",
          headers: p2Headers,
          body: JSON.stringify({
            code: d1.code.slice(0, 26) + "-P2",
            title: (d1.title || rawName) + " (Parte 2 · Big Five)",
            institution: org,
            purpose: purpose,
            show_results: showRes,
            instrument_id: "bf-es-1.3",
            stage1_code: d1.code,
            jurisdiction: state.country
          })
        }).then(function (r2) { return r2.json(); }).then(function (d2) {
          if (d2 && d2.code && d2.admin_key) saveGuestStudy(d2.code, d2.admin_key, d2.title, isOne);
          return { d1: d1, d2: d2 };
        });
      })
      .then(function (bundle) {
        var d1 = bundle.d1;
        var pidParam = isOne ? ("&pid=" + encodeURIComponent(d1.code.replace(/^IND-/i, ""))) : "";
        var partUrl = location.origin + "/orientacion-vocacional/?estudio=" + encodeURIComponent(d1.code) + pidParam;
        var directUrl = partUrl + "&directo=1";
        var panelUrl = location.origin + "/orientacion-vocacional/?panel=" + encodeURIComponent(d1.code) + (!tok && d1.admin_key ? ("#key=" + encodeURIComponent(d1.admin_key)) : "");
        var waTxt = "Hola, te comparto el enlace para completar la evaluación de Orientación Vocacional" + (withBf ? " + Personalidad Big Five" : " (3–4 min)") + ": " + partUrl;
        var waUrl = "https://wa.me/?text=" + encodeURIComponent(waTxt);

        if (slotEl) {
          slotEl.hidden = false;
          slotEl.innerHTML =
            '<div class="voc-ready-link-box">'
            + '<div style="font-size:0.84rem;font-weight:700;color:#134E4A;margin-bottom:0.35rem;">✓ Enlace creado' + (tok ? ' y guardado en tu cuenta BIVEC' : ' (guarda tu panel privado)') + (withBf ? ' · Incluye Orientación Vocacional + Big Five' : '') + '</div>'
            + '<input type="text" class="voc-input" readonly value="' + esc(partUrl) + '" style="width:100%;margin-bottom:0.55rem;font-size:0.8rem;" onclick="this.select()" />'
            + '<div class="voc-cta-row" style="margin-top:0;">'
            + '<button type="button" class="bvc-btn-pri" data-cp="' + esc(partUrl) + '" id="vocCpCreated_' + (isOne ? "1" : "g") + '">Copiar enlace para enviar</button>'
            + '<a class="bvc-btn-teal" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>'
            + (isOne ? '<a class="bvc-btn-sec" href="' + esc(directUrl) + '">Aplicar aquí en persona</a>' : '')
            + '<a class="bvc-btn-sec" href="' + esc(panelUrl) + '">Abrir panel de resultados →</a>'
            + '</div>'
            + '</div>';
          var cpBtn = el("vocCpCreated_" + (isOne ? "1" : "g"));
          if (cpBtn) cpBtn.addEventListener("click", function () {
            if (window.BivecCopy) window.BivecCopy(partUrl, cpBtn, "✓ Enlace copiado");
          });
        }
        renderGuestPanelsBox();
      })
      .catch(function (e) {
        if (errEl) errEl.textContent = e.message || "Error al crear enlace.";
      })
      .finally(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = isOne ? "Generar enlace para 1 persona" : "Crear estudio grupal y generar enlaces";
        }
      });
  }

  function saveSelfResultToAccount(btn) {
    if (state.savedSelfCode) {
      location.href = "/orientacion-vocacional/?panel=" + encodeURIComponent(state.savedSelfCode);
      return;
    }
    var tok = getSessionToken();
    if (!tok) {
      location.href = "/app/?mode=register";
      return;
    }
    if (!state.lastResult || countAnswered() < 30) return;
    if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }

    var alias = (el("vocAliasInp")?.value || "").trim() || "Mi Perfil Vocacional";
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    var code = "IND-VOC-" + rnd;

    fetch(API_BASE + "/api/studies", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
      body: JSON.stringify({
        code: code,
        title: alias,
        institution: (el("vocOrgNameInp")?.value || "").trim(),
        purpose: "educacion",
        show_results: true,
        instrument_id: "onet-mini-ip-es-1.0",
        jurisdiction: state.country
      })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (stRes) {
        if (!stRes.ok || !stRes.d.code) throw new Error(stRes.d.error || "No se pudo crear registro.");
        var stCode = stRes.d.code;
        return fetch(API_SUBMIT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instrument_version: "onet-mini-ip-es-1.0",
            responses_30: state.answers.join(""),
            study_code: stCode,
            submission_id: "self_" + Date.now() + "_" + rnd,
            participant_code: alias.slice(0, 32),
            country_iso: state.country,
            duration_sec: state.lastResult.duration_sec,
            consent_accepted: true,
            consent_ts: Math.floor(Date.now() / 1000),
            norm_consent: false,
            paradata_v1: buildParadataV1Payload({})
          })
        }).then(function (sr) {
          if (!sr.ok) throw new Error("No se pudieron guardar las respuestas.");
          state.savedSelfCode = stCode;
          try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}
          if (btn) {
            btn.disabled = false;
            btn.textContent = "✓ Guardado en Mi cuenta (Abrir)";
          }
        });
      })
      .catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = "Guardar en mi cuenta"; }
        alert(err.message || "No se pudo guardar en tu cuenta.");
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
      if (statusEl) statusEl.textContent = "Marca primero la casilla de consentimiento anónimo para baremos abiertos.";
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
      submission_id: state.submissionId,
      age_yr: ageVal,
      adult_attested: true,
      sex_code: sexVal,
      country_iso: state.country,
      career_stage: stageVal,
      education_level: state.adultEdu || undefined,
      duration_sec: state.lastResult.duration_sec,
      rt_median_ms: rtMed,
      rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
      norm_consent: true,
      consent_hf: hfOk,
      consent_accepted: true,
      consent_ts: Math.floor(Date.now() / 1000),
      paradata_v1: buildParadataV1Payload({
        pgi_s: state.adultPgi,
        context_tags: state.adultCtx,
        education_level: state.adultEdu || undefined,
        career_stage: stageVal
      })
    };

    fetch(API_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) {
        state.adultSubmitted = true;
        if (statusEl) statusEl.textContent = "✓ Aporte anónimo registrado (" + (d.receipt_code || "0 PII") + "). Gracias por ayudar a construir baremos vocacionales abiertos.";
      } else {
        if (btn) btn.disabled = false;
        if (statusEl) statusEl.textContent = (d && d.error) ? d.error : "No se pudo registrar el aporte en este momento.";
      }
    }).catch(function () {
      if (btn) btn.disabled = false;
      if (statusEl) statusEl.textContent = "Sin conexión al servidor en este momento; tu perfil local y descargas Word siguen funcionando al 100 %.";
    });
  }

  // =========================================================================
  // EVALUATOR PANEL MODE (?panel=CODE) — FULL 1-ON-1 & GROUP SUITE DASHBOARD
  // =========================================================================
  function partnerBaseFor(instId) {
    if (instId === "bf-es-1.3") return "/test-big-five-es/";
    if (instId === "onet-mini-ip-es-1.0") return "/orientacion-vocacional/";
    return "/test-phq-gad-es/";
  }
  function partnerLabelFor(instId) {
    if (instId === "bf-es-1.3") return "Big Five (Personalidad)";
    if (instId === "onet-mini-ip-es-1.0") return "Orientación Vocacional";
    return "PHQ-9 / GAD-7";
  }

  function loadEvaluatorPanel() {
    var panelSec = el("vocPanelSection");
    var panelBody = el("vocPanelBody");
    if (!panelSec || !panelBody) return;

    if (el("vocHeroSec")) el("vocHeroSec").hidden = true;
    if (el("vocToolbar")) el("vocToolbar").hidden = true;
    if (el("vocQuizWrap")) el("vocQuizWrap").hidden = true;
    panelSec.hidden = false;
    panelBody.innerHTML = '<div class="voc-panel"><p style="margin:0;color:#475569;">Cargando panel del evaluador...</p></div>';

    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/summary", { headers: headers })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d.ok) {
          panelBody.innerHTML =
            '<div class="voc-panel" style="border-left:4px solid #991B1B;">'
            + '<h3>Acceso restringido a este panel</h3>'
            + '<p class="voc-muted-sm">' + esc(res.d?.error || "Inicia sesión en tu cuenta BIVEC o abre el enlace con tu llave privada de respaldo (#key=...).") + '</p>'
            + '<div class="voc-cta-row"><a class="bvc-btn-pri" href="/app/">Iniciar sesión en Mi cuenta →</a><a class="bvc-btn-sec" href="/orientacion-vocacional/">Volver al test público</a></div>'
            + '</div>';
          return;
        }
        state.panelData = res.d;
        var st = res.d.study || {};
        if (st.jurisdiction && VALID_COUNTRY_ISOS.has(st.jurisdiction)) {
          setCountry(st.jurisdiction, false);
        }
        var wsDef = res.d.workspace_defaults || {};
        if (el("vocOrgNameInp") && (st.institution || wsDef.clinic)) el("vocOrgNameInp").value = st.institution || wsDef.clinic || "";
        if (el("vocCounselorInp") && (st.report_evaluator || wsDef.evaluator)) el("vocCounselorInp").value = st.report_evaluator || wsDef.evaluator || "";

        var isInd = /^IND-/i.test(st.code);
        var recent = res.d.recent || [];
        if (URL_PROTO > 0 && recent.some(function (r) { return Number(r.id) === URL_PROTO; })) {
          openPanelProtocol(URL_PROTO);
          return;
        }
        if (isInd && recent.length > 0) {
          openPanelProtocol(recent[0].id);
          return;
        }
        renderGroupOrPendingPanel();
      })
      .catch(function () {
        panelBody.innerHTML = '<div class="voc-panel"><h3>Sin conexión</h3><p class="voc-muted-sm">No se pudo conectar con api.somosbivec.com. Intenta recargar la página.</p></div>';
      });
  }

  function renderGroupOrPendingPanel() {
    var panelBody = el("vocPanelBody");
    var d = state.panelData;
    if (!panelBody || !d) return;
    state.viewingPanelProto = false;
    if (el("vocResultsSection")) el("vocResultsSection").hidden = true;

    var st = d.study || {};
    var kpi = d.kpi || {};
    var bat = d.battery || null;
    var isInd = /^IND-/i.test(st.code);
    var hasTok = Boolean(getSessionToken());
    var pid = isInd ? st.code.replace(/^IND-/i, "") : "";
    var partUrl = location.origin + "/orientacion-vocacional/?estudio=" + encodeURIComponent(st.code) + (pid ? ("&pid=" + encodeURIComponent(pid)) : "");
    var directUrl = partUrl + "&directo=1";
    var waUrl = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace para completar la evaluación de Orientación Vocacional (3–4 min): " + partUrl);

    var topNav =
      '<div class="voc-res-topbar">'
      + (hasTok
          ? '<a class="bvc-btn-sec" style="min-height:36px;" href="/app/">← Mis evaluaciones</a>'
          : '<a class="bvc-btn-pri" style="min-height:36px;" href="/app/?mode=register&claim=' + encodeURIComponent(st.code) + (state.panelKey ? ('#key=' + encodeURIComponent(state.panelKey)) : '') + '">Guardar este panel en Mi cuenta</a>')
      + '<div style="display:flex;gap:0.45rem;flex-wrap:wrap;">'
      + '<button type="button" class="bvc-btn-sec" style="min-height:36px;" id="vocToggleOpenBtn">' + (st.is_open ? '● Enlace activo (Cerrar)' : '○ Enlace cerrado (Reabrir)') + '</button>'
      + '<button type="button" class="bvc-btn-sec" style="min-height:36px;" id="vocRefreshPanelBtn">Actualizar ↻</button>'
      + '</div></div>';

    var batBar = "";
    if (bat && bat.partner_code) {
      var pBase = partnerBaseFor(bat.partner_instrument_id);
      var pLbl = partnerLabelFor(bat.partner_instrument_id);
      var pHref = pBase + "?panel=" + encodeURIComponent(bat.partner_code);
      batBar =
        '<div class="voc-bat-bar">'
        + '<span class="voc-bat-pill active">' + (bat.role === "stage2" ? "2" : "1") + '. Orientación Vocacional (' + (kpi.total_n || 0) + ')</span>'
        + '<a class="voc-bat-pill" href="' + esc(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + esc(pLbl) + ' (' + (bat.partner_total_n || 0) + ') →</a>'
        + '</div>';
    }

    if (isInd) {
      panelBody.innerHTML =
        topNav + batBar
        + '<div class="voc-panel">'
        + '<span class="voc-kicker">Evaluación individual · Esperando respuesta</span>'
        + '<h2 style="margin:0 0 0.35rem;color:#142B47;">' + esc(st.title || st.code) + '</h2>'
        + '<p class="voc-muted-sm">En cuanto la persona responda las 30 preguntas, aquí verás su perfil hexagonal, carreras en 22 países y podrás descargar su <strong>Informe Word (.docx) editable con gráficos</strong>.</p>'
        + '<div class="voc-cta-row">'
        + '<a class="bvc-btn-pri" href="' + esc(directUrl) + '">Aplicar aquí ahora →</a>'
        + '<a class="bvc-btn-teal" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>'
        + '<button type="button" class="bvc-btn-sec" id="vocPanelCopyLinkBtn">Copiar enlace</button>'
        + (!bat ? '<button type="button" class="bvc-btn-sec" id="vocAttachBfIndBtn">+ Agregar Big Five en el mismo enlace (Gratis)</button>' : '')
        + '</div>'
        + '</div>';
      wirePanelCommonButtons(partUrl, st);
      return;
    }

    // GROUP DASHBOARD
    var means = kpi.means_riasec || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var areaNames = { R: "Realista", I: "Investigativo", A: "Artístico", S: "Social", E: "Empresarial", C: "Convencional" };
    var groupBarsHtml = (kpi.valid_n > 0)
      ? '<div class="voc-panel" style="margin-bottom:1.1rem;"><h3>Promedio grupal por área de Holland (0 a 20 puntos · n = ' + (kpi.valid_n || 0) + ')</h3>'
        + '<div class="voc-grid-2">'
        + RIASEC_ORDER.map(function (k) {
            var mv = Number(means[k] || 0);
            var pct = Math.round((mv / 20) * 100);
            return '<div class="voc-bar-item" style="margin-bottom:0.45rem;">'
              + '<div class="voc-bar-top"><strong>' + k + ' · ' + areaNames[k] + '</strong><span>' + mv.toFixed(1) + ' / 20</span></div>'
              + '<div class="voc-bar-track"><div class="voc-bar-fill" style="width:' + pct + '%"></div></div>'
              + '</div>';
          }).join("")
        + '</div></div>'
      : '';

    var recent = d.recent || [];
    var batMatches = (bat && bat.matches) ? bat.matches : {};
    var rowsHtml = !recent.length
      ? '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:#475569;">Aún no hay respuestas registradas. Comparte el enlace del grupo para empezar.</td></tr>'
      : recent.map(function (r) {
          var scoresRow = { R: Number(r.t_n || 0), I: Number(r.t_e || 0), A: Number(r.t_o || 0), S: Number(r.t_a || 0), E: Number(r.t_c || 0), C: Number(r.irv_x100 || 0) };
          var sorted = RIASEC_ORDER.slice().sort(function (a, b) { return scoresRow[b] - scoresRow[a]; });
          var spread = scoresRow[sorted[0]] - scoresRow[sorted[5]];
          var code3 = spread <= 2 ? "INDIF." : sorted.slice(0, 3).join("");
          var ok = r.normative_tier !== "quarantine";
          var pidTxt = (r.participant_code || "").trim() || "Anónimo";
          var pHit = (bat && bat.partner_code && pidTxt !== "Anónimo") ? batMatches[pidTxt.toLowerCase()] : null;
          var batPill = (bat && bat.partner_code)
            ? (pHit
                ? ' <a class="voc-rank-pill" style="text-decoration:none;" href="' + esc(partnerBaseFor(bat.partner_instrument_id) + '?panel=' + encodeURIComponent(bat.partner_code) + '&proto=' + encodeURIComponent(pHit.id)) + '">Big Five ✓</a>'
                : ' <span style="font-size:0.73rem;color:#64748B;">· Pend. 2.°</span>')
            : '';
          var dt = r.created_at ? new Date(r.created_at * 1000).toLocaleDateString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
          return '<tr>'
            + '<td><strong>' + esc(pidTxt) + '</strong>' + batPill + '</td>'
            + '<td><strong>' + esc(code3) + '</strong> <span style="color:#64748B;font-size:0.76rem;">(' + scoresRow.R + '-' + scoresRow.I + '-' + scoresRow.A + '-' + scoresRow.S + '-' + scoresRow.E + '-' + scoresRow.C + ')</span></td>'
            + '<td>' + (r.duration_sec || 0) + ' s</td>'
            + '<td>' + (ok ? '<span style="color:#0F766E;font-weight:700;">Válido</span>' : ('<span style="color:#B45309;font-weight:700;">Revisar</span> <small>(' + esc((r.reasons || []).join(", ")) + ')</small>')) + '</td>'
            + '<td>' + esc(dt) + '</td>'
            + '<td style="text-align:right;"><button type="button" class="bvc-btn-sec voc-open-proto-btn" style="min-height:32px;padding:0 0.7rem;font-size:0.78rem;" data-proto="' + r.id + '">Informe y Word ›</button></td>'
            + '</tr>';
        }).join("");

    panelBody.innerHTML =
      topNav + batBar
      + '<div class="voc-panel" style="margin-bottom:1.1rem;">'
      + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">'
      + '<div><span class="voc-kicker">Panel grupal · ' + esc(st.code) + '</span><h2 style="margin:0;color:#142B47;">' + esc(st.title || st.code) + '</h2></div>'
      + '<div style="display:flex;gap:0.45rem;flex-wrap:wrap;">'
      + '<button type="button" class="bvc-btn-sec" style="min-height:38px;" id="vocPanelCopyLinkBtn">Copiar enlace del grupo</button>'
      + '<a class="bvc-btn-teal" style="min-height:38px;" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">Compartir WhatsApp</a>'
      + '</div></div>'
      + '<div class="voc-kpi-grid">'
      + '<div class="voc-kpi-card"><small>Respuestas totales</small><strong>' + (kpi.total_n || 0) + '</strong></div>'
      + '<div class="voc-kpi-card"><small>Protocolos válidos</small><strong style="color:#0F766E;">' + (kpi.valid_n || 0) + '</strong></div>'
      + '<div class="voc-kpi-card"><small>Alertas de validez</small><strong style="color:#B45309;">' + (kpi.flagged_n || 0) + '</strong></div>'
      + '<div class="voc-kpi-card"><small>Cupo habilitado</small><strong>' + (st.max_export_rows || 200) + '</strong></div>'
      + '</div>'
      + '<div class="voc-cta-row" style="margin-top:0.4rem;">'
      + '<button type="button" class="bvc-btn-pri" id="vocDlGroupZipBtn"' + ((kpi.total_n || 0) === 0 ? ' disabled' : '') + '>Descargar Paquete ZIP (Informe Grupal + Todos los Word + Excel/SPSS)</button>'
      + '<button type="button" class="bvc-btn-sec" id="vocDlGroupExecDocxBtn"' + ((kpi.total_n || 0) === 0 ? ' disabled' : '') + '>Solo Informe Grupal Word (.docx)</button>'
      + '<button type="button" class="bvc-btn-sec" id="vocPanelApaBtn">Nota metodológica y cita APA 7</button>'
      + '<button type="button" class="bvc-btn-sec" id="vocPanelConsentBtn">Consentimiento (Anexo)</button>'
      + ((kpi.total_n || 0) > 0 ? '<button type="button" class="bvc-btn-sec" id="vocPanelCertBtn">Certificado QR (Anexo)</button>' : '')
      + '</div>'
      + '</div>'
      + groupBarsHtml
      + '<div class="voc-tbl-wrap"><table class="voc-tbl"><thead><tr><th>Participante</th><th>Código Holland</th><th>Duración</th><th>Validez</th><th>Fecha</th><th></th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';

    wirePanelCommonButtons(partUrl, st);

    panelBody.querySelectorAll(".voc-open-proto-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        openPanelProtocol(Number(b.getAttribute("data-proto")));
      });
    });

    var zipB = el("vocDlGroupZipBtn");
    if (zipB) zipB.addEventListener("click", function () { exportGroupFromServer(zipB, true); });
    var execB = el("vocDlGroupExecDocxBtn");
    if (execB) execB.addEventListener("click", function () { exportGroupFromServer(execB, false); });
    var apaB = el("vocPanelApaBtn");
    if (apaB) apaB.addEventListener("click", function () {
      if (window.BivecApaCitation) {
        window.BivecApaCitation.openDrawer("vocacional", {
          totalN: kpi.total_n || 0,
          validN: kpi.valid_n || 0,
          flaggedK: kpi.flagged_n || 0,
          startTs: d.consent_audit?.first_response_ts,
          endTs: d.consent_audit?.last_response_ts
        });
      }
    });
    var consB = el("vocPanelConsentBtn");
    if (consB) consB.addEventListener("click", function () {
      if (window.BivecConsent && window.BivecConsent.openAnexoModal) {
        window.BivecConsent.openAnexoModal({
          study: st,
          consentAudit: d.consent_audit || {},
          kpi: kpi,
          battery: bat,
          clinic: st.institution || "",
          evaluator: st.report_evaluator || "",
          totalN: kpi.total_n || 0,
          validN: kpi.valid_n || 0
        });
      }
    });
    var certB = el("vocPanelCertBtn");
    if (certB) certB.addEventListener("click", function () {
      if (window.BivecConsent && window.BivecConsent.openVerificationAnnexModal) {
        window.BivecConsent.openVerificationAnnexModal({
          study: st,
          consentAudit: d.consent_audit || {},
          kpi: kpi,
          battery: bat,
          clinic: st.institution || "",
          evaluator: st.report_evaluator || "",
          totalN: kpi.total_n || 0,
          validN: kpi.valid_n || 0
        });
      }
    });
  }

  function wirePanelCommonButtons(partUrl, st) {
    var cp = el("vocPanelCopyLinkBtn");
    if (cp) cp.addEventListener("click", function () {
      if (window.BivecCopy) window.BivecCopy(partUrl, cp, "✓ Copiado");
    });
    var rf = el("vocRefreshPanelBtn");
    if (rf) rf.addEventListener("click", loadEvaluatorPanel);
    var tg = el("vocToggleOpenBtn");
    if (tg) tg.addEventListener("click", function () {
      tg.disabled = true;
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(st.code), {
        method: "PATCH",
        headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(st.code)),
        body: JSON.stringify({ is_open: !st.is_open })
      }).then(function () { loadEvaluatorPanel(); });
    });
    var att = el("vocAttachBfIndBtn");
    if (att) att.addEventListener("click", function () {
      att.disabled = true;
      att.textContent = "Vinculando Big Five...";
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(st.code) + "/attach-next", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(st.code)),
        body: JSON.stringify({ next_instrument_id: "bf-es-1.3" })
      }).then(function () { loadEvaluatorPanel(); });
    });
  }

  function openPanelProtocol(protoId) {
    var panelBody = el("vocPanelBody");
    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/protocols/" + encodeURIComponent(protoId), { headers: headers })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.protocol) return;
        var p = d.protocol;
        var respStr = String(p.responses_120 || "");
        if (respStr.length !== 30) return;
        state.answers = respStr.split("").map(Number);

        // Auto-populate Big Five T-scores if paired with Big Five in 2-test battery!
        var bat = d.battery || null;
        if (bat && bat.partner_bf_t) {
          state.big5T = {
            N: Math.round(bat.partner_bf_t.N),
            E: Math.round(bat.partner_bf_t.E),
            O: Math.round(bat.partner_bf_t.O),
            A: Math.round(bat.partner_bf_t.A),
            C: Math.round(bat.partner_bf_t.C)
          };
          state.big5Enabled = true;
          state.big5Source = "battery";
          ["N", "E", "O", "A", "C"].forEach(function (dom) {
            var sl = el("vocB5_" + dom);
            var out = el("vocB5Val_" + dom);
            if (sl) sl.value = state.big5T[dom];
            if (out) out.textContent = String(state.big5T[dom]);
          });
        }
        if (p.country_iso && VALID_COUNTRY_ISOS.has(p.country_iso)) {
          setCountry(p.country_iso, false);
        }
        var pidTxt = (p.participant_code || "").trim() || ("ID-" + p.id);
        if (el("vocAliasInp")) el("vocAliasInp").value = pidTxt;

        state.viewingPanelProto = true;
        state.lastResult = scoreAnswersArray(state.answers, p.duration_sec || 90, state.big5T, state.big5Enabled);

        if (panelBody) {
          var batHeader = "";
          if (bat && bat.partner_code) {
            var pBase = partnerBaseFor(bat.partner_instrument_id);
            var pLbl = partnerLabelFor(bat.partner_instrument_id);
            var pHref = pBase + "?panel=" + encodeURIComponent(bat.partner_code) + (bat.partner_protocol_id ? ("&proto=" + encodeURIComponent(bat.partner_protocol_id)) : "");
            batHeader =
              '<div class="voc-bat-bar">'
              + '<span class="voc-bat-pill active">' + (bat.role === "stage2" ? "2" : "1") + '. Orientación Vocacional · ' + esc(pidTxt) + '</span>'
              + '<a class="voc-bat-pill" href="' + esc(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + esc(pLbl) + (bat.partner_protocol_id ? ' · Ver informe →' : ' · Pendiente ›') + '</a>'
              + '</div>';
          }
          panelBody.innerHTML = batHeader;
        }
        renderResults(false);
      });
  }

  function exportGroupFromServer(btn, asFullZip) {
    if (!PANEL_CODE) return;
    var origTxt = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Generando informes Word con gráficos...";
    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/export?include_partner=1", { headers: headers })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !Array.isArray(d.rows) || !d.rows.length) {
          alert("Aún no hay protocolos para exportar.");
          return;
        }
        var partnerBfMap = {};
        if (d.partner && d.partner.study && d.partner.study.instrument_id === "bf-es-1.3" && Array.isArray(d.partner.rows)) {
          d.partner.rows.forEach(function (pr) {
            var k = String(pr.participant_code || "").trim().toLowerCase();
            if (k && pr.t_n != null) {
              partnerBfMap[k] = {
                N: Math.round(pr.t_n / 10),
                E: Math.round(pr.t_e / 10),
                O: Math.round(pr.t_o / 10),
                A: Math.round(pr.t_a / 10),
                C: Math.round(pr.t_c / 10)
              };
            }
          });
        }

        var recs = [];
        d.rows.forEach(function (row, idx) {
          var s30 = String(row.responses_120 || "");
          if (s30.length !== 30) return;
          var arr = s30.split("").map(Number);
          var pid = (row.participant_code || "").trim() || ("P-" + (idx + 1));
          var bfMatch = partnerBfMap[pid.toLowerCase()] || null;
          var scored = scoreAnswersArray(arr, row.duration_sec || 90, bfMatch, Boolean(bfMatch));
          recs.push({
            alias: pid,
            ts: row.created_at ? new Date(row.created_at * 1000).toISOString().slice(0, 16) + "Z" : "",
            duration_sec: row.duration_sec || 0,
            quarantine: row.normative_tier === "quarantine",
            responses: arr,
            big5T: bfMatch,
            result: scored
          });
        });

        var st = d.study || {};
        var wsDef = d.workspace_defaults || {};
        var exportOpts = {
          records: recs,
          courseCode: st.code || PANEL_CODE,
          groupTitle: st.title || st.code || PANEL_CODE,
          country: state.country,
          commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
          orgName: st.institution || wsDef.clinic || el("vocOrgNameInp")?.value || "",
          counselorName: st.report_evaluator || wsDef.evaluator || el("vocCounselorInp")?.value || "",
          sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
        };

        if (asFullZip) {
          window.BivecVocationalExport.downloadClassroomBulkZip(exportOpts);
        } else {
          window.BivecVocationalExport.downloadGroupExecutiveDocx(exportOpts);
        }
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = origTxt;
      });
  }

  // =========================================================================
  // STUDY PARTICIPANT INVITE INIT (?estudio=CODE)
  // =========================================================================
  function initStudyParticipantMode() {
    var box = el("vocStudyInviteBox");
    if (!box) return;
    if (el("vocToolbar")) el("vocToolbar").hidden = true;
    box.hidden = false;

    if (URL_PID) {
      var pidInp = el("vocStudyPidInp");
      var pidBadge = el("vocStudyPidBadge");
      if (pidInp) pidInp.value = URL_PID;
      if (/^IND-/i.test(STUDY_CODE) && pidInp && pidBadge) {
        pidInp.hidden = true;
        pidBadge.hidden = false;
        pidBadge.textContent = "Código asignado: " + URL_PID;
      }
    }

    // Inherit consent from Stage 1 if arriving as Stage 2 of a 2-test battery!
    try {
      var batCons = JSON.parse(sessionStorage.getItem("bivec:bat_cons_" + STUDY_CODE) || "null");
      if (batCons && batCons.ts) {
        var chk = el("vocStudyConsentChk");
        if (chk) chk.checked = true;
        state.consentTs = batCons.ts;
        state.consentVer = batCons.ver || "";
      }
    } catch (e) {}

    if (DIRECT_MODE) {
      var chkD = el("vocStudyConsentChk");
      if (chkD) chkD.checked = true;
      state.consentTs = Math.floor(Date.now() / 1000);
    }

    resolveAdminHeaders(STUDY_CODE);

    fetch(API_BASE + "/api/studies/" + encodeURIComponent(STUDY_CODE) + "/meta")
      .then(function (r) { return r.json(); })
      .then(function (m) {
        if (!m || !m.found) {
          box.innerHTML = '<h3 style="margin:0 0 0.3rem;color:#991B1B;">Enlace de evaluación no encontrado</h3><p class="voc-muted-sm">Verifica con la persona responsable que el código <strong>' + esc(STUDY_CODE) + '</strong> esté bien escrito.</p>';
          if (el("vocQuizWrap")) el("vocQuizWrap").hidden = true;
          return;
        }
        state.studyMeta = m;
        if (m.jurisdiction && VALID_COUNTRY_ISOS.has(m.jurisdiction)) {
          setCountry(m.jurisdiction, false);
        }
        if (!m.is_open) {
          box.innerHTML = '<h3 style="margin:0 0 0.3rem;color:#142B47;">' + esc(m.title || STUDY_CODE) + '</h3><p class="voc-muted-sm">Esta evaluación ya cerró la recepción de respuestas.</p>';
          if (el("vocQuizWrap")) el("vocQuizWrap").hidden = true;
          return;
        }
        if (el("vocStudyTitle")) el("vocStudyTitle").textContent = m.title || ("Evaluación " + STUDY_CODE);
        if (el("vocStudySub")) {
          el("vocStudySub").textContent = (m.institution ? (m.institution + " · ") : "")
            + "30 preguntas (3 a 4 minutos) · Sin datos personales identificables."
            + (m.next_study_code ? " Parte 1 de 2 cuestionarios breves." : "");
        }
      })
      .catch(function () {});
  }

  function wireControls() {
    window.addEventListener("blur", function () {
      if (state.startedAt && !state.lastResult && state.curIdx >= 0 && state.curIdx < 30) {
        state.blurCounts[state.curIdx] = Math.min(15, (state.blurCounts[state.curIdx] || 0) + 1);
      }
    });
    window.addEventListener("keydown", function () { state.inputMode = "keyboard"; }, { once: true });

    // Mode tabs: self | one | group | classroom
    function switchVocMode(m) {
      state.mode = m;
      document.querySelectorAll("[data-voc-mode]").forEach(function (b) {
        var on = b.getAttribute("data-voc-mode") === m;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (el("vocOneCreator")) el("vocOneCreator").hidden = (m !== "one");
      if (el("vocGroupCreator")) el("vocGroupCreator").hidden = (m !== "group");
      if (el("vocClassroomBanner")) el("vocClassroomBanner").hidden = (m !== "classroom");
      if (el("vocClassroomPanel")) el("vocClassroomPanel").hidden = (m !== "classroom");
      if (state.lastResult) renderResults(true);
    }
    document.querySelectorAll("[data-voc-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchVocMode(btn.getAttribute("data-voc-mode")); });
    });

    var linkCreateCombined = el("vocOpenCombinedCreatorBtn");
    if (linkCreateCombined) {
      linkCreateCombined.addEventListener("click", function () {
        switchVocMode("one");
        var chk = el("vocOneWithBfChk");
        if (chk) chk.checked = true;
        el("vocOneCreator")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    var cOneBtn = el("vocCreateOneBtn");
    if (cOneBtn) cOneBtn.addEventListener("click", function () { createQuickStudy(true); });
    var cGrpBtn = el("vocCreateGroupBtn");
    if (cGrpBtn) cGrpBtn.addEventListener("click", function () { createQuickStudy(false); });

    // Study consent checkbox & full sheet
    var sChk = el("vocStudyConsentChk");
    if (sChk) {
      sChk.addEventListener("change", function () {
        el("vocStudyConsentRow")?.classList.remove("need");
        if (sChk.checked) {
          state.consentTs = Math.floor(Date.now() / 1000);
          var jur = (state.studyMeta && state.studyMeta.jurisdiction) || state.country || "INT";
          state.consentVer = "2.0-" + jur;
        }
      });
    }
    var sSheetBtn = el("vocOpenConsentSheetBtn");
    if (sSheetBtn) {
      sSheetBtn.addEventListener("click", function () {
        if (window.BivecConsent && window.BivecConsent.openFullSheet) {
          var st = state.studyMeta || {};
          window.BivecConsent.openFullSheet({
            title: st.title || "Consentimiento informado · Orientación Vocacional (Holland)",
            institution: st.institution || "",
            purpose: st.purpose || "educacion",
            jurisdiction: st.jurisdiction || state.country || "INT",
            instrument_id: "onet-mini-ip-es-1.0",
            partner_instrument_id: st.next_instrument_id || "",
            ceish_ref: st.ceish_ref || "",
            ethics_contact: st.ethics_contact || "",
            is_clinical: /phq|gad/i.test(String(st.next_instrument_id || ""))
          });
        }
      });
    }

    // Country selectors (22 countries!)
    document.querySelectorAll(".voc-country-sel").forEach(function (sel) {
      sel.addEventListener("change", function () { setCountry(sel.value, true); });
    });

    // Connected Big Five manual sliders (professional override inside <details>)
    var b5ApplyManualBtn = el("vocApplyManualB5Btn");
    if (b5ApplyManualBtn) {
      b5ApplyManualBtn.addEventListener("click", function () {
        state.big5Enabled = true;
        state.big5Source = "manual";
        if (state.lastResult) {
          state.lastResult = scoreAnswersArray(state.answers, state.lastResult.duration_sec, state.big5T, true);
          renderResults(true);
        }
      });
    }
    var b5ClearBtn = el("vocClearManualB5Btn");
    if (b5ClearBtn) {
      b5ClearBtn.addEventListener("click", function () {
        state.big5Enabled = false;
        state.big5Source = "";
        if (state.lastResult) {
          state.lastResult = scoreAnswersArray(state.answers, state.lastResult.duration_sec, state.big5T, false);
          renderResults(true);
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
          state.big5Enabled = true;
          if (!state.big5Source) state.big5Source = "manual";
          if (state.lastResult) {
            state.lastResult = scoreAnswersArray(state.answers, state.lastResult.duration_sec, state.big5T, true);
            renderResults(true);
          }
        });
      }
    });

    // Word .docx download (both top shortcut and customizer button!)
    function triggerIndividualDocx() {
      if (!state.lastResult || !window.BivecVocationalExport) return;
      window.BivecVocationalExport.downloadVocationalReportDocx({
        result: state.lastResult,
        big5T: state.big5Enabled ? state.big5T : null,
        country: state.country,
        commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
        orgName: el("vocOrgNameInp")?.value || "",
        counselorName: el("vocCounselorInp")?.value || "",
        participantAlias: el("vocAliasInp")?.value || "",
        sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
      });
    }
    var docxBtn = el("vocDownloadDocxBtn");
    if (docxBtn) docxBtn.addEventListener("click", triggerIndividualDocx);
    var topDocxBtn = el("vocTopDocxBtn");
    if (topDocxBtn) topDocxBtn.addEventListener("click", triggerIndividualDocx);

    var saveAcctBtn = el("vocSaveToAccountBtn");
    if (saveAcctBtn) saveAcctBtn.addEventListener("click", function () { saveSelfResultToAccount(saveAcctBtn); });

    var backPanelBtn = el("vocBackToPanelBtn");
    if (backPanelBtn) {
      backPanelBtn.addEventListener("click", function () {
        if (/^IND-/i.test(PANEL_CODE)) {
          location.href = "/app/";
        } else {
          renderGroupOrPendingPanel();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    }

    var printBtn = el("vocPrintBtn");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    var retakeBtn = el("vocRetakeBtn");
    if (retakeBtn) {
      retakeBtn.addEventListener("click", function () {
        state.answers = new Array(30).fill(null);
        state.paradata = [];
        state.blurCounts = new Array(30).fill(0);
        state.curIdx = 0;
        state.lastResult = null;
        state.savedSelfCode = "";
        state.submissionId = "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
        state.startedAt = Date.now();
        el("vocResultsSection").hidden = true;
        el("vocQuizWrap").hidden = false;
        renderQuestionStage();
        el("vocQuizWrap").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    // Classroom local cohort controls
    var saveClassBtn = el("vocSaveToClassBtn");
    if (saveClassBtn) {
      saveClassBtn.addEventListener("click", function () {
        if (!state.lastResult) return;
        var nextNum = state.classroomRecords.length + 1;
        var defaultAlias = "EST-" + (nextNum < 10 ? "00" + nextNum : (nextNum < 100 ? "0" + nextNum : String(nextNum)));
        var alias = (el("vocClassAliasInp")?.value || "").trim() || defaultAlias;
        state.courseCode = (el("vocCourseCodeInp")?.value || "CURSO-2026").trim();
        state.classroomRecords.push({
          alias: alias,
          ts: new Date().toISOString().slice(0, 16) + "Z",
          responses: state.answers.slice(),
          big5T: state.big5Enabled ? Object.assign({}, state.big5T) : null,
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
          sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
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

    // Harmonized Adult >=18 Open-Science pills (Education, PGI 1-5, Context tags)
    document.querySelectorAll("#vocAdultEduPills .voc-pill-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = b.getAttribute("data-val");
        state.adultEdu = (state.adultEdu === val) ? "" : val;
        document.querySelectorAll("#vocAdultEduPills .voc-pill-btn").forEach(function (x) {
          x.classList.toggle("is-sel", x.getAttribute("data-val") === state.adultEdu);
        });
      });
    });
    document.querySelectorAll("#vocAdultPgiPills .voc-pill-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = Number(b.getAttribute("data-val"));
        state.adultPgi = (state.adultPgi === val) ? null : val;
        document.querySelectorAll("#vocAdultPgiPills .voc-pill-btn").forEach(function (x) {
          x.classList.toggle("is-sel", Number(x.getAttribute("data-val")) === state.adultPgi);
        });
      });
    });
    document.querySelectorAll("#vocAdultCtxPills .voc-pill-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = b.getAttribute("data-val");
        var idx = state.adultCtx.indexOf(val);
        if (idx !== -1) state.adultCtx.splice(idx, 1);
        else if (state.adultCtx.length < 3) state.adultCtx.push(val);
        document.querySelectorAll("#vocAdultCtxPills .voc-pill-btn").forEach(function (x) {
          x.classList.toggle("is-sel", state.adultCtx.indexOf(x.getAttribute("data-val")) !== -1);
        });
      });
    });

    var adultSubBtn = el("vocAdultSubmitBtn");
    if (adultSubBtn) adultSubBtn.addEventListener("click", submitAdultOpenScience);

    // APA 7 Citation Buttons
    var cpApa = el("vocCopyApaQuickBtn");
    if (cpApa) {
      cpApa.addEventListener("click", function () {
        var refTxt = "Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (O*NET® Mini-IP, 30 ítems), Matriz Personalidad Big Five y Crosswalk Laboral en 22 Países (Manual Técnico BIVEC-MT-03, Versión 1.0) [Manual técnico y aplicación web]. BIVEC Open Lab. https://somosbivec.com/orientacion-vocacional/";
        if (window.BivecCopy) window.BivecCopy(refTxt, cpApa, "✓ Cita APA 7 copiada");
      });
    }
    var drwApa = el("vocOpenApaDrawerBtn");
    if (drwApa) {
      drwApa.addEventListener("click", function () {
        if (window.BivecApaCitation) window.BivecApaCitation.openDrawer("vocacional", {}, "references");
      });
    }

    // URL query param mode shortcuts (?modo=aula | ?modo=grupo | ?modo=1a1)
    try {
      var m = (spInit.get("modo") || "").toLowerCase();
      if (m === "aula" || m === "colegios") switchVocMode("classroom");
      else if (m === "grupo" || m === "tesis") switchVocMode("group");
      else if (m === "1a1" || m === "uno") switchVocMode("one");
    } catch (e) {}
  }

  function init() {
    state.country = detectInitialCountry();
    populateCountrySelects();
    loadClassroomStorage();
    if (el("vocCourseCodeInp")) el("vocCourseCodeInp").value = state.courseCode;
    tryImportLocalBigFive();

    // Silent geo refinement if user hasn't explicitly stored a country
    try {
      if (!localStorage.getItem("bivec:jurisdiction") && !spInit.get("pais")) {
        fetch(API_BASE + "/api/geo").then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
          var iso = String(g && g.country_iso || "").toUpperCase();
          if (iso && VALID_COUNTRY_ISOS.has(iso) && !state.countryTouched) setCountry(iso, false);
        }).catch(function () {});
      }
    } catch (e) {}

    Promise.all([
      fetch("/orientacion-vocacional/data/onet_mini_ip_30_es.json").then(function (r) { return r.json(); }),
      fetch("/orientacion-vocacional/data/hispanic_career_crosswalk_v1.json").then(function (r) { return r.json(); })
    ]).then(function (arr) {
      state.ipData = arr[0];
      state.cwData = arr[1];
      state.startedAt = Date.now();
      wireControls();
      renderClassroomTable();
      renderGuestPanelsBox();

      if (PANEL_CODE) {
        loadEvaluatorPanel();
        return;
      }
      if (STUDY_CODE) {
        initStudyParticipantMode();
      }
      renderQuestionStage();
    }).catch(function () {
      var stg = el("vocQuestionStage");
      if (stg) stg.innerHTML = '<div class="voc-note-box">No se pudieron cargar los reactivos vocacionales. Recarga la página para reintentar.</div>';
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

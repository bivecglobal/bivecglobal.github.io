/* BIVEC Open Lab: Standalone Vocational Module Controller (/test-orientacion-vocacional/)
 * 100% visual & functional parity with /test-big-five-es/ and /test-phq-gad-es/,
 * connected to Mi cuenta (/app/), 1-to-1 IND- panels, Group panels, 2-test Big Five batteries,
 * 22-country career crosswalk, Word (.docx) with embedded PNG charts, and 0-PII Classroom Mode.
 */
(function () {
  "use strict";

  var API_BASE = "https://api.somosbivec.com";
  var API_SUBMIT = API_BASE + "/api/submit";
  var RIASEC_ORDER = ["R", "I", "A", "S", "E", "C"];
  var OPEN_ANS_KEY = "bivec:voc_open_answers_v1";
  var CLASSROOM_STORAGE_KEY = "bivec:voc_classroom_v1";
  var GUEST_STUDIES_KEY = "bivec:voc_guest_studies_v1";
  var SESS_KEY = "bivec:session";

  var COUNTRIES_22 = [
    { iso: "EC", label: "Ecuador (INEC ENEMDU)" },
    { iso: "MX", label: "México (INEGI ENOE / STPS)" },
    { iso: "CO", label: "Colombia (MEN OLE / PILA)" },
    { iso: "PE", label: "Perú (MTPE Mi Carrera)" },
    { iso: "ES", label: "España (SIIU / QEDU)" },
    { iso: "US", label: "Estados Unidos (U.S. BLS / O*NET)" },
    { iso: "AR", label: "Argentina (INDEC / SIPA)" },
    { iso: "CL", label: "Chile (MiFuturo · ruta gratuita)" },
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
  var VALID_ISOS = new Set(COUNTRIES_22.map(function (c) { return c.iso; }));

  var sp = new URLSearchParams(location.search);
  var STUDY_CODE = (sp.get("estudio") || "").trim().toUpperCase();
  var PANEL_CODE = (sp.get("panel") || "").trim().toUpperCase();
  var URL_PID = (sp.get("pid") || "").trim();
  var URL_PROTO = Number(sp.get("proto") || 0);
  var DIRECT_MODE = sp.get("directo") === "1" || sp.get("applyHere") === "1";
  var HASH_KEY = ((location.hash || "").match(/key=([^&]+)/i) || [])[1] || "";
  if (HASH_KEY) {
    try { HASH_KEY = decodeURIComponent(HASH_KEY); } catch (e) {}
  }

  var state = {
    ipData: null,
    cwData: null,
    country: "INT",
    countryTouched: false,
    classroomMode: false,
    curIdx: 0,
    answers: new Array(30).fill(null),
    startedAt: 0,
    itemShownAt: 0,
    paradata: [],
    blurCounts: new Array(30).fill(0),
    inputMode: (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ? "touch" : "mouse",
    cooling: false,
    fastStreak: 0,
    speedNudgeCount: 0,
    speedLastNudgeIdx: -15,
    speedModalOpen: false,
    pendingAdvanceAfterSpeed: false,
    speedBtnTimer: null,
    big5Enabled: false,
    big5Source: "",
    big5T: { N: 50, E: 50, O: 50, A: 50, C: 50 },
    lastResult: null,
    classroomRecords: [],
    courseCode: "CURSO-2026",
    adultEdu: "",
    adultPgi: null,
    submissionId: "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
    studyMeta: null,
    consentTs: 0,
    consentVer: "",
    panelKey: "",
    panelData: null,
    viewingPanelProto: false,
    savedSelfCode: "",
    groupPurpose: "educacion"
  };

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg, isErr) {
    var t = el("bivecToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.toggle("err", Boolean(isErr));
    t.classList.add("show");
    clearTimeout(showToast._tm);
    showToast._tm = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  function smoothRevealPanel(panelEl, focusSelector) {
    if (!panelEl) return;
    setTimeout(function () {
      var rect = panelEl.getBoundingClientRect();
      var topY = rect.top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, topY), behavior: "smooth" });
      if (focusSelector) {
        var inp = panelEl.querySelector(focusSelector);
        if (inp) {
          setTimeout(function () {
            try { inp.focus({ preventScroll: true }); } catch (e) {}
          }, 220);
        }
      }
    }, 35);
  }

  function getSessionToken() {
    try { return localStorage.getItem(SESS_KEY) || ""; } catch (e) { return ""; }
  }

  function getBivecBatterySid() {
    try {
      var raw = JSON.parse(localStorage.getItem("bivec:battery_sid_v1") || "null");
      if (raw && raw.id && (Date.now() - Number(raw.ts || 0)) < 86400000) return raw.id;
      var id = "bs_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("bivec:battery_sid_v1", JSON.stringify({ id: id, ts: Date.now() }));
      return id;
    } catch (e) { return null; }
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
      var list = getGuestStudies().filter(function (x) { return x && x.code !== code; });
      list.unshift({ code: code, adminKey: adminKey, title: title || code, isInd: Boolean(isInd), ts: Date.now() });
      localStorage.setItem(GUEST_STUDIES_KEY, JSON.stringify(list.slice(0, 15)));
    } catch (e) {}
  }

  function resolveAdminHeaders(code) {
    var tok = getSessionToken();
    var gKey = HASH_KEY;
    if (!gKey) {
      try { gKey = sessionStorage.getItem("voc_key_" + code) || sessionStorage.getItem("bfes_key_" + code) || ""; } catch (e) {}
    }
    if (!gKey) {
      var hit = getGuestStudies().find(function (x) { return x && x.code === code; });
      if (hit && hit.adminKey) gKey = hit.adminKey;
    }
    state.panelKey = gKey;
    var bearer = gKey || tok;
    return bearer ? { "Authorization": "Bearer " + bearer } : {};
  }

  function detectInitialCountry() {
    try {
      var p = (sp.get("pais") || "").toUpperCase();
      if (VALID_ISOS.has(p)) return p;
      var saved = (localStorage.getItem("bivec:jurisdiction") || "").toUpperCase();
      if (VALID_ISOS.has(saved)) return saved;
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
      var tzMap = [
        ["guayaquil", "EC"], ["galapagos", "EC"],
        ["mexico", "MX"], ["monterrey", "MX"], ["tijuana", "MX"], ["cancun", "MX"], ["merida", "MX"],
        ["madrid", "ES"], ["canary", "ES"],
        ["bogota", "CO"], ["lima", "PE"], ["santiago", "CL"],
        ["buenos_aires", "AR"], ["cordoba", "AR"], ["mendoza", "AR"],
        ["montevideo", "UY"], ["costa_rica", "CR"], ["panama", "PA"], ["puerto_rico", "PR"],
        ["santo_domingo", "DO"], ["guatemala", "GT"], ["el_salvador", "SV"], ["tegucigalpa", "HN"],
        ["asuncion", "PY"], ["la_paz", "BO"], ["managua", "NI"], ["caracas", "VE"], ["havana", "CU"],
        ["new_york", "US"], ["chicago", "US"], ["denver", "US"], ["los_angeles", "US"]
      ];
      for (var i = 0; i < tzMap.length; i++) {
        if (tz.indexOf(tzMap[i][0]) !== -1) return tzMap[i][1];
      }
      var lang = (navigator.language || "").toUpperCase();
      var parts = lang.split("-");
      if (parts[1] && VALID_ISOS.has(parts[1])) return parts[1];
    } catch (e) {}
    return "INT";
  }

  function populateCountrySelects() {
    var html = COUNTRIES_22.map(function (c) {
      return '<option value="' + c.iso + '">' + esc(c.label) + '</option>';
    }).join("");
    document.querySelectorAll(".voc-country-sel").forEach(function (sel) {
      sel.innerHTML = html;
      sel.value = state.country;
      sel.onchange = function () { setCountry(sel.value, true); };
    });
  }

  function setCountry(iso, userTouched) {
    if (!VALID_ISOS.has(iso)) return;
    state.country = iso;
    if (userTouched) {
      state.countryTouched = true;
      try { localStorage.setItem("bivec:jurisdiction", iso); } catch (e) {}
    }
    document.querySelectorAll(".voc-country-sel").forEach(function (s) { s.value = iso; });
    if (state.lastResult && el("view-report").style.display !== "none") renderReportView(true);
  }

  function tryImportLocalBigFive() {
    try {
      var keys = ["bivec:bfes_last_result", "bfes_last_t", "bivec:last_bfes"];
      for (var i = 0; i < keys.length; i++) {
        var raw = localStorage.getItem(keys[i]);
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

  function loadOpenProgress() {
    if (STUDY_CODE || PANEL_CODE) return;
    try {
      var saved = JSON.parse(localStorage.getItem(OPEN_ANS_KEY) || "null");
      if (Array.isArray(saved) && saved.length === 30) {
        state.answers = saved.map(function (v) { return (v >= 0 && v <= 4) ? Number(v) : null; });
      }
    } catch (e) {}
  }

  function saveOpenProgress() {
    if (STUDY_CODE || PANEL_CODE) return;
    try { localStorage.setItem(OPEN_ANS_KEY, JSON.stringify(state.answers)); } catch (e) {}
  }

  function countAnswered() {
    var n = 0;
    for (var i = 0; i < 30; i++) if (state.answers[i] !== null) n++;
    return n;
  }

  function syncStartScreenState() {
    if (STUDY_CODE || PANEL_CODE) return;
    var n = countAnswered();
    var lbl = el("btnStartLbl");
    var rst = el("btnReset");
    var hint = el("startSavedHint");
    if (n > 0 && n < 30) {
      if (lbl) lbl.textContent = "Continuar (" + n + " de 30)";
      if (rst) rst.style.display = "inline-flex";
      if (hint) {
        hint.style.display = "block";
        hint.textContent = "Progreso guardado automáticamente en este dispositivo (" + n + " de 30).";
      }
    } else {
      if (lbl) lbl.textContent = state.classroomMode ? "Iniciar evaluación de alumno" : "Aplicar para mí";
      if (rst) rst.style.display = "none";
      if (hint) {
        if (getSessionToken()) {
          hint.style.display = "block";
          hint.innerHTML = '● Sesión activa · Las evaluaciones a 1 persona o grupos se guardan directo en <a href="../app/" style="text-decoration:underline;">Mi cuenta</a>.';
        } else {
          hint.style.display = "none";
        }
      }
    }
  }

  function showView(viewId) {
    ["view-start", "view-quiz", "view-receipt", "view-report", "view-panel"].forEach(function (id) {
      var node = el(id);
      if (node) node.style.display = (id === viewId) ? "block" : "none";
    });
    document.body.classList.remove("boot-hide");
    document.body.classList.toggle("quiz-mode", viewId === "view-quiz");
    document.body.classList.toggle("report-mode", viewId === "view-report");
    document.body.classList.toggle("panel-mode", viewId === "view-panel");
    if (viewId !== "view-quiz") {
      if (el("headerCounter")) el("headerCounter").textContent = "";
      if (el("topBar")) el("topBar").style.width = viewId === "view-report" ? "100%" : "0%";
    }
  }

  function toggleQuizTheme() {
    var night = !document.body.classList.contains("quiz-night");
    document.body.classList.toggle("quiz-night", night);
    var btn = el("quizThemeBtn");
    if (btn) btn.setAttribute("aria-pressed", night ? "true" : "false");
    try { localStorage.setItem("bivec:quiz_night", night ? "1" : "0"); } catch (e) {}
  }

  function onConsentChange(chk) {
    el("consentBox")?.classList.remove("need");
    if (chk && chk.checked) {
      state.consentTs = Math.floor(Date.now() / 1000);
      var jur = (state.studyMeta && state.studyMeta.jurisdiction) || state.country || "INT";
      state.consentVer = "2.0-" + jur;
    }
  }

  function openConsentSheet() {
    if (window.BivecConsent && window.BivecConsent.openFullSheet) {
      var st = state.studyMeta || {};
      window.BivecConsent.openFullSheet({
        title: st.title || "Consentimiento informado · Orientación Vocacional (Holland)",
        institution: st.institution || "",
        purpose: st.purpose || "educacion",
        jurisdiction: st.jurisdiction || state.country || "INT",
        instrument_id: "onet-mini-ip-es-1.0",
        partner_instrument_id: st.next_instrument_id || "",
        is_clinical: /phq|gad/i.test(String(st.next_instrument_id || ""))
      });
    }
  }

  function toggleClassroomMode(forceOn) {
    state.classroomMode = (typeof forceOn === "boolean") ? forceOn : !state.classroomMode;
    el("aulaToggleChip")?.classList.toggle("active", state.classroomMode);
    el("aulaBanner")?.classList.toggle("open", state.classroomMode);
    var card = el("classroomCohortCard");
    if (card) card.style.display = (state.classroomMode || state.classroomRecords.length > 0) ? "block" : "none";
    if (state.classroomMode) {
      var chk = el("chkConsent");
      if (chk) chk.checked = true;
    }
    syncStartScreenState();
    renderClassroomCohortList();
  }

  function toggleModePanel(kind) {
    var one = el("onePanel");
    var grp = el("groupPanel");
    if (!one || !grp) return;
    if (kind === "one") {
      grp.classList.remove("open");
      one.classList.toggle("open");
      if (one.classList.contains("open")) smoothRevealPanel(one, "#oneAliasInput");
    } else {
      one.classList.remove("open");
      grp.classList.toggle("open");
      if (grp.classList.contains("open")) smoothRevealPanel(grp, "#groupCodeInput");
    }
  }

  function pickPurpose(btn) {
    document.querySelectorAll("#purposePills .pill-btn").forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    state.groupPurpose = btn.getAttribute("data-val") || "educacion";
  }

  function startQuiz() {
    if (!state.ipData) return;
    var chk = el("chkConsent");
    if (chk && !chk.checked) {
      var box = el("consentBox");
      if (box) {
        box.classList.add("need");
        smoothRevealPanel(box);
      }
      showToast("Marca la casilla de participación voluntaria para iniciar.");
      return;
    }
    if (!state.startedAt) state.startedAt = Date.now();
    var firstNull = state.answers.findIndex(function (v) { return v === null; });
    state.curIdx = firstNull >= 0 ? firstNull : 0;
    showView("view-quiz");
    renderCurrentQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pauseQuiz() {
    showView("view-start");
    syncStartScreenState();
  }

  function resetQuiz() {
    state.answers = new Array(30).fill(null);
    state.paradata = [];
    state.blurCounts = new Array(30).fill(0);
    state.fastStreak = 0;
    state.speedNudgeCount = 0;
    state.speedLastNudgeIdx = -15;
    state.speedModalOpen = false;
    state.pendingAdvanceAfterSpeed = false;
    state.curIdx = 0;
    state.lastResult = null;
    state.savedSelfCode = "";
    state.startedAt = 0;
    state.submissionId = "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
    try { localStorage.removeItem(OPEN_ANS_KEY); } catch (e) {}
    showView("view-start");
    syncStartScreenState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentQuestion() {
    if (!state.ipData) return;
    var item = state.ipData.items[state.curIdx];
    var curScore = state.answers[state.curIdx]; // 0..4 or null
    var curBtnVal = (curScore === null) ? null : (curScore + 1); // 1..5
    var answered = countAnswered();
    var pct = Math.round((answered / 30) * 100);

    if (el("topBar")) el("topBar").style.width = Math.max(3, pct) + "%";
    if (el("headerCounter")) el("headerCounter").textContent = (state.curIdx + 1) + " / 30";
    if (el("qCounter")) el("qCounter").textContent = "Pregunta " + (state.curIdx + 1) + " de 30";
    if (el("qText")) el("qText").textContent = item.text_es;
    if (el("btnBack")) el("btnBack").disabled = (state.curIdx === 0);

    document.querySelectorAll("#scaleRow .scale-opt").forEach(function (btn) {
      var v = Number(btn.getAttribute("data-v"));
      var picked = (curBtnVal === v);
      btn.classList.toggle("is-picked", picked);
      btn.setAttribute("aria-checked", picked ? "true" : "false");
    });
    state.itemShownAt = Date.now();
  }

  function recordTiming(idx, val0to4) {
    var elapsed = state.itemShownAt ? Math.max(50, Math.min(180000, Date.now() - state.itemShownAt)) : 1600;
    var ex = state.paradata[idx];
    if (!ex) {
      state.paradata[idx] = { pos: idx + 1, rt_first_ms: elapsed, rt_commit_ms: elapsed, revisions: 0, first_val: val0to4, blur_count: state.blurCounts[idx] || 0 };
    } else {
      ex.revisions = Math.min(15, ex.revisions + 1);
      ex.rt_commit_ms = Math.min(180000, ex.rt_commit_ms + elapsed);
      ex.blur_count = state.blurCounts[idx] || 0;
    }
    return elapsed;
  }

  function advanceAfterAnswer() {
    if (state.curIdx < 29) {
      state.curIdx++;
      renderCurrentQuestion();
    } else {
      var missing = state.answers.findIndex(function (v) { return v === null; });
      if (missing >= 0) {
        state.curIdx = missing;
        renderCurrentQuestion();
      } else {
        completeQuiz();
      }
    }
  }

  function openSpeedModal() {
    state.speedModalOpen = true;
    state.speedNudgeCount++;
    state.speedLastNudgeIdx = state.curIdx;
    state.fastStreak = 0;
    state.pendingAdvanceAfterSpeed = true;
    var modal = el("speedModal");
    var btn = el("speedModalBtn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Espera un momento...";
    }
    if (modal) modal.classList.add("open");
    clearTimeout(state.speedBtnTimer);
    state.speedBtnTimer = setTimeout(function () {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Continuar con calma";
      }
    }, 2500);
  }

  function closeSpeedModal() {
    var btn = el("speedModalBtn");
    if (btn && btn.disabled) return;
    state.speedModalOpen = false;
    var modal = el("speedModal");
    if (modal) modal.classList.remove("open");
    if (state.pendingAdvanceAfterSpeed) {
      state.pendingAdvanceAfterSpeed = false;
      advanceAfterAnswer();
    }
  }

  function answer(btnVal1to5) {
    if (state.cooling || state.speedModalOpen || !state.ipData) return;
    var val0to4 = Math.max(0, Math.min(4, Number(btnVal1to5) - 1));
    var elapsed = recordTiming(state.curIdx, val0to4);
    state.answers[state.curIdx] = val0to4;
    saveOpenProgress();

    document.querySelectorAll("#scaleRow .scale-opt").forEach(function (btn) {
      var v = Number(btn.getAttribute("data-v"));
      btn.classList.toggle("is-picked", v === btnVal1to5);
    });

    if (elapsed < 900) {
      state.fastStreak++;
      if (state.fastStreak >= 4 && state.speedNudgeCount < 2 && (state.curIdx - state.speedLastNudgeIdx) >= 10 && state.curIdx < 28) {
        openSpeedModal();
        return;
      }
    } else {
      state.fastStreak = 0;
    }

    state.cooling = true;
    var row = el("scaleRow");
    if (row) row.classList.add("cooling");

    setTimeout(function () {
      state.cooling = false;
      if (row) row.classList.remove("cooling");
      advanceAfterAnswer();
    }, 125);
  }

  function goBack() {
    if (state.curIdx > 0 && !state.cooling) {
      state.curIdx--;
      renderCurrentQuestion();
    }
  }

  // =========================================================================
  // DETERMINISTIC SCORING ENGINE (O*NET Mini-IP 30 + Big Five + 22 Countries)
  // =========================================================================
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
      out.push({ type: "watch", pair: "Interés Analítico o Técnico × Baja Responsabilidad (T = " + b5.C + ")", message: "Mayor riesgo de postergación en carreras con alta carga estructurada (ingenierías, software, medicina, auditoría). Reforzar hábitos de planificación semanal." });
    }
    if (b5.C >= 55) {
      out.push({ type: "strength", pair: "Alta Responsabilidad (T = " + b5.C + ") × Persistencia Académica", message: "Factor protector principal frente a la deserción universitaria y en metas profesionales de largo plazo (Rounds et al., 2016)." });
    }
    if (b5.N >= 58 && (top2.S || top2.E)) {
      out.push({ type: "watch", pair: "Interés Social o Empresarial × Alta Reactividad Emocional (T = " + b5.N + ")", message: "En salud, psicología, docencia o dirección comercial conviene trabajar límites y regulación del estrés para prevenir desgaste temprano." });
    }
    if (b5.O >= 55 && (top2.A || top2.I)) {
      out.push({ type: "strength", pair: "Alta Apertura (T = " + b5.O + ") × Interés Artístico o Investigativo", message: "Convergencia empírica sólida (r = 0,35): potencia arquitectura, diseño UX, investigación científica y ciencia de datos." });
    }
    if (b5.E >= 55 && (top2.E || top2.S)) {
      out.push({ type: "strength", pair: "Alta Extraversión (T = " + b5.E + ") × Interés Empresarial o Social", message: "Sinergia comprobada (r = 0,28 a 0,34): favorece liderazgo, negociación, derecho, gestión de equipos y docencia." });
    }
    if (b5.A >= 55 && top2.S) {
      out.push({ type: "strength", pair: "Alta Amabilidad (T = " + b5.A + ") × Interés Social", message: "Correlación más alta entre personalidad e intereses (r = 0,40): alta afinidad con salud, psicoterapia, educación e impacto comunitario." });
    }
    return out;
  }

  function scoreAnswersArray(ansArr, durationSec, optBig5T, optBig5Enabled) {
    var scores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    state.ipData.scales.forEach(function (sc) {
      var sum = 0;
      sc.items.forEach(function (idx) { sum += Number(ansArr[idx - 1] || 0); });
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
        nudge_count: state.speedNudgeCount || 0,
        education_level: extraObj.education_level || undefined,
        career_stage: extraObj.career_stage || undefined
      }
    };
  }

  function completeQuiz() {
    var dur = state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 1000)) : 90;
    state.lastResult = scoreAnswersArray(state.answers, dur, state.big5T, state.big5Enabled);
    if (!STUDY_CODE) {
      try { localStorage.removeItem(OPEN_ANS_KEY); } catch (e) {}
    }
    if (STUDY_CODE) {
      submitStudyParticipantProtocol();
      return;
    }
    renderReportView(false);
  }

  function renderHexagonSvg(scores) {
    var cx = 148, cy = 136, rMax = 88;
    var angles = [-150, -90, -30, 30, 90, 150];
    var labels = ["R · Realista", "I · Investig.", "A · Artístico", "S · Social", "E · Empres.", "C · Convenc."];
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

  function renderReportView(skipScroll) {
    if (!state.lastResult) return;
    showView("view-report");
    var res = state.lastResult;
    var srcMeta = state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT;

    var saveBtn = el("btnSaveSelfAcct");
    var retakeBtn = el("btnRetakeReport");
    var backBtn = el("repBackPanelBtn");

    if (state.viewingPanelProto) {
      if (saveBtn) saveBtn.style.display = "none";
      if (retakeBtn) retakeBtn.style.display = "none";
      if (backBtn) {
        backBtn.style.display = "inline-flex";
        var isInd = /^IND-/i.test(PANEL_CODE);
        backBtn.textContent = isInd ? "← Mis evaluaciones" : "← Volver al panel grupal";
        backBtn.onclick = function (e) {
          if (!isInd) {
            e.preventDefault();
            state.viewingPanelProto = false;
            renderPanelDashboard();
          }
        };
      }
    } else {
      if (backBtn) backBtn.style.display = "none";
      if (retakeBtn) retakeBtn.style.display = STUDY_CODE ? "none" : "inline-flex";
      if (saveBtn) saveBtn.style.display = (STUDY_CODE || state.classroomMode) ? "none" : "inline-flex";
    }

    el("vocResCode").textContent = res.holland_code_3;
    el("vocResSub").textContent = res.flat_profile
      ? "Perfil indiferenciado (diferencia menor o igual a 2 puntos entre áreas): conviene explorar talleres prácticos y entrevistas antes de elegir carrera."
      : ("Tus 3 áreas principales son " + res.ranked_areas.slice(0, 3).map(function (a) { return a.name_es + " (" + a.score + "/20)"; }).join(", ") + ".");
    el("vocHexSlot").innerHTML = renderHexagonSvg(res.scores);

    el("vocBarsSlot").innerHTML = res.ranked_areas.map(function (a) {
      return '<div class="dom-row" style="margin-bottom:0.85rem;">'
        + '<div class="dom-head"><span class="dom-name">' + a.rank + '. ' + esc(a.name_es) + ' (' + a.code + ')</span><span class="dom-nums"><strong>' + a.score + ' / 20</strong> (' + a.pct + '%)</span></div>'
        + '<div class="bar-bg"><div class="bar-fg" style="width:' + a.pct + '%"></div></div>'
        + '<div style="font-size:0.76rem;color:var(--muted);margin-top:0.22rem;">' + esc(a.subtitle_es) + '</div>'
        + '</div>';
    }).join("");

    // Big Five connection UI
    var b5Badge = el("vocB5StatusBadge");
    var b5Connect = el("vocB5ConnectActions");
    var b5Diag = el("vocBig5DiagSlot");
    if (b5Badge) {
      b5Badge.textContent = state.big5Enabled
        ? (state.big5Source === "battery" ? "✓ Big Five vinculado desde esta batería" : (state.big5Source === "local" ? "✓ Big Five importado de tu dispositivo" : "✓ Big Five activo"))
        : "";
    }
    if (b5Connect) b5Connect.style.display = state.big5Enabled ? "none" : "flex";
    if (b5Diag) {
      if (!state.big5Enabled) {
        b5Diag.innerHTML = "";
      } else if (!res.big5_friction_diagnostics.length) {
        b5Diag.innerHTML = '<div class="voc-diag-item ok">Puntuaciones Big Five vinculadas (C=' + state.big5T.C + ', N=' + state.big5T.N + ', O=' + state.big5T.O + ', E=' + state.big5T.E + ', A=' + state.big5T.A + '): perfil armónico sin alertas de fricción con el código <strong>' + esc(res.holland_code_3) + '</strong>.</div>';
      } else {
        b5Diag.innerHTML = res.big5_friction_diagnostics.map(function (d) {
          var cls = d.type === "watch" ? "watch" : "ok";
          var tag = d.type === "watch" ? "Punto de atención: " : "Fortaleza de persistencia: ";
          return '<div class="voc-diag-item ' + cls + '"><strong>' + tag + esc(d.pair) + '</strong><div style="margin-top:0.18rem;">' + esc(d.message) + '</div></div>';
        }).join("");
      }
    }

    // Careers & Labor Meta across 22 Countries
    var ncHtml = state.country === "CL"
      ? '<div class="voc-nc-banner">Aviso licencia Chile: Datos de MINEDUC SIES / MiFuturo.cl bajo CC BY-NC mostrados únicamente en esta consulta gratuita (se omiten automáticamente en reportes comerciales).</div>'
      : '';
    var srcHtml = srcMeta
      ? '<div class="voc-src-banner"><strong>Fuente laboral (' + esc(srcMeta.country) + '):</strong> ' + esc(srcMeta.source_name) + ' (' + esc(srcMeta.reference_year) + '). ' + esc(srcMeta.caveat) + ' <a href="' + esc(srcMeta.source_url) + '" target="_blank" rel="noopener noreferrer">Ver fuente oficial ↗</a></div>'
      : '';
    el("vocLaborMeta").innerHTML = ncHtml + srcHtml;

    el("vocCareersGrid").innerHTML = res.top_career_matches.slice(0, 6).map(function (m, idx) {
      var lm = (m.labor_markets && (m.labor_markets[state.country] || m.labor_markets.INT)) || {};
      var roles = (m.onet_anchors || []).slice(0, 3).map(function (a) { return a.title_es; }).join(", ");
      return '<article class="voc-c-card">'
        + '<div class="voc-c-head"><span class="voc-c-rank">#' + (idx + 1) + ' · ' + m.fit_pct + '% afinidad</span><span class="voc-c-code">' + esc(m.riasec_primary) + ' · CINE-F ' + esc(m.cine_f_2013) + '</span></div>'
        + '<h4>' + esc(m.name_es) + '</h4>'
        + '<div class="voc-c-kpis">'
        + '<div><small>Referencia salarial (' + esc(state.country) + ')</small><strong>' + esc(lm.salary_display || "Ver fuente oficial") + '</strong></div>'
        + '<div><small>Empleabilidad / demanda</small><strong>' + esc(lm.employability || "Demanda formal") + '</strong></div>'
        + '</div>'
        + '<p class="voc-c-sub"><strong>Roles O*NET®:</strong> ' + esc(roles) + ' (' + esc(m.job_zone_range) + ')</p>'
        + '<p class="voc-c-sub"><strong>Clave Big Five:</strong> ' + esc(m.big5_synergy) + '</p>'
        + '</article>';
    }).join("");

    var classBox = el("vocClassroomSaveBox");
    if (classBox) classBox.style.display = (state.classroomMode && !STUDY_CODE && !state.viewingPanelProto) ? "block" : "none";

    var adultBox = el("vocAdultOpenScienceBox");
    if (adultBox) adultBox.style.display = (state.classroomMode || STUDY_CODE || state.viewingPanelProto) ? "none" : "block";

    if (!skipScroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyManualB5(enable) {
    state.big5Enabled = Boolean(enable);
    state.big5Source = enable ? "manual" : "";
    ["N", "E", "O", "A", "C"].forEach(function (dom) {
      var sl = el("vocB5_" + dom);
      if (sl) state.big5T[dom] = Number(sl.value);
    });
    if (state.lastResult) {
      state.lastResult = scoreAnswersArray(state.answers, state.lastResult.duration_sec, state.big5T, state.big5Enabled);
      renderReportView(true);
    }
  }

  function jumpToCombinedCreator() {
    showView("view-start");
    var one = el("onePanel");
    if (one) {
      one.classList.add("open");
      var chk = el("oneWithBfChk");
      if (chk) chk.checked = true;
      smoothRevealPanel(one, "#oneAliasInput");
    }
  }

  function downloadIndividualDocx() {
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

  // =========================================================================
  // SAVE TO ACCOUNT (Works BOTH when signed in AND when signing up right after!)
  // =========================================================================
  function saveSelfToSuite(btn) {
    if (state.savedSelfCode) {
      location.href = "?panel=" + encodeURIComponent(state.savedSelfCode);
      return;
    }
    if (!state.lastResult || countAnswered() < 30) return;

    var tok = getSessionToken();
    if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }

    var alias = (el("vocAliasInp")?.value || "").trim() || "Autoevaluación vocacional";
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    var code = "IND-VOC-" + rnd;
    var headers = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = "Bearer " + tok;

    fetch(API_BASE + "/api/studies", {
      method: "POST",
      headers: headers,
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
        if (!stRes.ok || !stRes.d.code) throw new Error(stRes.d.error || "No se pudo preparar el guardado.");
        var stCode = stRes.d.code;
        var adminKey = stRes.d.admin_key || "";
        if (!tok && adminKey) saveGuestStudy(stCode, adminKey, alias, true);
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
            edu_isced: state.adultEdu || undefined,
            battery_session_id: getBivecBatterySid() || undefined,
            duration_sec: state.lastResult.duration_sec,
            consent_accepted: true,
            consent_ts: Math.floor(Date.now() / 1000),
            norm_consent: false,
            paradata_v1: buildParadataV1Payload({})
          })
        }).then(function (sr) {
          if (!sr.ok) throw new Error("No se pudieron subir las respuestas.");
          state.savedSelfCode = stCode;
          try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}
          if (!tok && adminKey) {
            location.href = "../app/?mode=register&claim=" + encodeURIComponent(stCode) + "#key=" + encodeURIComponent(adminKey);
            return;
          }
          if (btn) {
            btn.disabled = false;
            btn.classList.add("saved");
            btn.textContent = "✓ En tu cuenta";
          }
          showToast("Guardado en Mi cuenta");
        });
      })
      .catch(function (err) {
        if (btn) { btn.disabled = false; btn.textContent = "Guardar en mi cuenta"; }
        showToast(err.message || "No se pudo guardar en tu cuenta.", true);
      });
  }

  // =========================================================================
  // 1-TO-1 & GROUP LINK CREATOR (Identical #shareOut & #guestStudiesBox to Big Five)
  // =========================================================================
  function createQuickStudy(isOne) {
    var errEl = el(isOne ? "oneErr" : "groupErr");
    var btn = el(isOne ? "btnCreateOne" : "btnCreateStudy");
    if (errEl) errEl.textContent = "";

    var rawName = (el(isOne ? "oneAliasInput" : "groupCodeInput")?.value || "").trim();
    var minLen = isOne ? 2 : 3;
    if (rawName.length < minLen) {
      if (errEl) errEl.textContent = isOne ? "Escribe un código o iniciales (ej. EST-01)." : "Escribe un nombre o código de al menos 3 caracteres.";
      return;
    }
    var org = (el(isOne ? "oneClinicInput" : "groupInstInput")?.value || "").trim();
    var withBf = isOne && Boolean(el("oneWithBfChk")?.checked);
    var cleanSlug = rawName.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-|-$/g, "").slice(0, 22).toUpperCase() || "VOC";
    var codeCandidate = isOne ? ("IND-" + cleanSlug) : cleanSlug;
    var purpose = isOne ? "educacion" : (state.groupPurpose || "educacion");
    var showRes = isOne ? false : Boolean(el("chkGroupShowRes")?.checked);

    var tok = getSessionToken();
    var headers = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = "Bearer " + tok;

    if (btn) { btn.disabled = true; btn.textContent = "Generando enlace..."; }

    var p1Payload = {
      code: codeCandidate,
      title: isOne ? ("Evaluación " + rawName) : rawName,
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
        if (!res1.ok || !res1.data.code) throw new Error(res1.data.error || "No se pudo generar el enlace.");
        var d1 = res1.data;
        if (!tok && d1.admin_key) saveGuestStudy(d1.code, d1.admin_key, d1.title, isOne);
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}

        if (!withBf) return { d1: d1 };

        var p2Headers = { "Content-Type": "application/json" };
        if (tok) p2Headers["Authorization"] = "Bearer " + tok;
        else if (d1.admin_key) p2Headers["Authorization"] = "Bearer " + d1.admin_key;

        return fetch(API_BASE + "/api/studies", {
          method: "POST",
          headers: p2Headers,
          body: JSON.stringify({
            code: d1.code.slice(0, 26) + "-P2",
            title: (d1.title || rawName) + " (Parte 2: Big Five)",
            institution: org,
            purpose: purpose,
            show_results: showRes,
            instrument_id: "bf-es-1.3",
            stage1_code: d1.code,
            jurisdiction: state.country
          })
        }).then(function (r2) { return r2.json(); }).then(function (d2) {
          if (!tok && d2 && d2.code && d2.admin_key) saveGuestStudy(d2.code, d2.admin_key, d2.title, isOne);
          return { d1: d1, d2: d2 };
        });
      })
      .then(function (bundle) {
        var d1 = bundle.d1;
        var base = location.origin + "/test-orientacion-vocacional/";
        var pidParam = isOne ? ("&pid=" + encodeURIComponent(rawName.slice(0, 24))) : "";
        var partUrl = base + "?estudio=" + encodeURIComponent(d1.code) + pidParam;
        var directUrl = partUrl + "&directo=1";
        var panelUrl = base + "?panel=" + encodeURIComponent(d1.code) + (!tok && d1.admin_key ? ("#key=" + encodeURIComponent(d1.admin_key)) : "");
        var waTxt = "Hola, te comparto el enlace para responder la evaluación de Orientación Vocacional" + (withBf ? " + Personalidad Big Five" : " (3 a 4 min)") + ": " + partUrl;

        el("onePanel")?.classList.remove("open");
        el("groupPanel")?.classList.remove("open");

        var out = el("shareOut");
        if (out) {
          out.style.display = "block";
          el("sharePublicTitle").textContent = isOne
            ? ("1. Enlace para esta persona" + (withBf ? " (Vocacional + Big Five):" : ":"))
            : "1. Enlace público para compartir con tu grupo:";
          el("shareUrlText").textContent = partUrl;
          var dirBtn = el("openDirectLink");
          if (dirBtn) {
            dirBtn.style.display = isOne ? "inline-flex" : "none";
            dirBtn.href = directUrl;
          }
          el("waPartLink").href = "https://wa.me/?text=" + encodeURIComponent(waTxt);
          el("openPanelLink").href = panelUrl;
          el("panelUrlText").textContent = panelUrl;

          var claimBtn = el("claimSuiteLink");
          var noteEl = el("shareSuiteNote");
          var bkEl = el("guestKeyBackup");
          if (tok) {
            if (claimBtn) { claimBtn.href = "../app/"; claimBtn.textContent = "✓ Ver en Mi cuenta"; }
            if (noteEl) noteEl.textContent = "Esta evaluación ya quedó guardada automáticamente en tu cuenta BIVEC.";
            if (bkEl) bkEl.style.display = "none";
          } else {
            if (claimBtn) {
              claimBtn.href = "../app/?mode=register&claim=" + encodeURIComponent(d1.code) + (d1.admin_key ? ("#key=" + encodeURIComponent(d1.admin_key)) : "");
              claimBtn.textContent = "Guardar en mi cuenta";
            }
            if (bkEl) bkEl.style.display = "block";
          }
          smoothRevealPanel(out);
        }
        renderGuestStudiesBox();
      })
      .catch(function (e) {
        if (errEl) errEl.textContent = e.message || "Error al crear enlace.";
      })
      .finally(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = isOne ? "Generar enlace para esta persona" : "Crear estudio grupal y generar enlaces";
        }
      });
  }

  function renderGuestStudiesBox() {
    var box = el("guestStudiesBox");
    if (!box || STUDY_CODE || PANEL_CODE || getSessionToken()) {
      if (box) box.style.display = "none";
      return;
    }
    var list = getGuestStudies();
    if (!list.length) {
      box.style.display = "none";
      return;
    }
    box.style.display = "block";
    box.innerHTML = '<div style="font-weight:600;color:var(--ink);margin-bottom:0.4rem;">Evaluaciones recientes en este dispositivo:</div>'
      + list.slice(0, 5).map(function (g) {
          var href = "/test-orientacion-vocacional/?panel=" + encodeURIComponent(g.code) + "#key=" + encodeURIComponent(g.adminKey);
          return '<div class="guest-row"><span><strong>' + esc(g.title || g.code) + '</strong> <small style="color:var(--muted);">(' + esc(g.code) + ')</small></span><a class="btn btn-ghost btn-sm" href="' + esc(href) + '">Abrir panel →</a></div>';
        }).join("");
  }

  // =========================================================================
  // ?estudio=CODE PARTICIPANT & DIRECT IN-PERSON FLOW
  // =========================================================================
  function buildBatteryNextUrl(pidLabel) {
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

  function initStudyInviteMode() {
    if (el("studyBadge")) {
      el("studyBadge").style.display = "inline-flex";
      el("studyBadge").textContent = STUDY_CODE;
    }
    if (el("vocTopConfigRow")) el("vocTopConfigRow").style.display = "none";
    if (el("btnOneToggle")) el("btnOneToggle").style.display = "none";
    if (el("btnGroupToggle")) el("btnGroupToggle").style.display = "none";
    if (el("startFoot")) el("startFoot").style.display = "none";
    if (el("inviteEyebrow")) {
      el("inviteEyebrow").style.display = "inline-flex";
      el("inviteEyebrow").textContent = "Evaluación confidencial · 0 datos personales";
    }
    if (el("btnStartLbl")) el("btnStartLbl").textContent = "Comenzar evaluación";

    var pidWrap = el("invitePidWrap");
    var pidInp = el("invitePidInput");
    var pidBadge = el("invitePidFixedBadge");
    if (pidWrap) pidWrap.style.display = "block";
    if (URL_PID && pidInp) {
      pidInp.value = URL_PID;
      if (/^IND-/i.test(STUDY_CODE) && pidBadge) {
        pidInp.style.display = "none";
        pidBadge.style.display = "block";
        pidBadge.textContent = "Identificador asignado: " + URL_PID;
      }
    }

    var inheritedConsent = false;
    try {
      var batCons = JSON.parse(sessionStorage.getItem("bivec:bat_cons_" + STUDY_CODE) || "null");
      if (batCons && batCons.ts) {
        if (el("chkConsent")) el("chkConsent").checked = true;
        state.consentTs = batCons.ts;
        state.consentVer = batCons.ver || "";
        inheritedConsent = true;
      }
    } catch (e) {}

    if (DIRECT_MODE) {
      if (el("chkConsent")) el("chkConsent").checked = true;
      state.consentTs = Math.floor(Date.now() / 1000);
    }

    resolveAdminHeaders(STUDY_CODE);

    fetch(API_BASE + "/api/studies/" + encodeURIComponent(STUDY_CODE) + "/meta")
      .then(function (r) { return r.json(); })
      .then(function (m) {
        if (!m || !m.found) {
          showView("view-start");
          el("startTitle").textContent = "Enlace no encontrado";
          el("startSub").textContent = "Verifica con la persona responsable que el código " + STUDY_CODE + " sea correcto.";
          el("btnStart").style.display = "none";
          return;
        }
        state.studyMeta = m;
        if (m.jurisdiction && VALID_ISOS.has(m.jurisdiction)) setCountry(m.jurisdiction, false);
        if (!m.is_open) {
          showView("view-start");
          el("startTitle").textContent = m.title || STUDY_CODE;
          el("startSub").textContent = "Esta evaluación ya cerró la recepción de respuestas.";
          el("btnStart").style.display = "none";
          return;
        }
        el("startTitle").textContent = m.title || ("Evaluación " + STUDY_CODE);
        el("startSub").textContent = (m.institution ? (m.institution + " · ") : "")
          + "30 actividades breves sobre intereses laborales (3 a 4 minutos)."
          + (m.next_study_code ? " Parte 1 de 2 cuestionarios." : "");

        if (DIRECT_MODE || inheritedConsent) {
          startQuiz();
        } else {
          showView("view-start");
        }
      })
      .catch(function () {
        showView("view-start");
      });
  }

  function submitStudyParticipantProtocol() {
    var pidRaw = (el("invitePidInput")?.value || URL_PID || "").trim();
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
      battery_session_id: getBivecBatterySid() || undefined,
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

    var recSec = el("view-receipt");
    showView("view-receipt");
    recSec.innerHTML = '<div class="rep-card"><p style="margin:0;color:var(--muted);">Registrando tus respuestas de forma segura...</p></div>';

    fetch(API_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().then(function (d) { return { okHttp: r.ok, data: d }; }); })
      .then(function (resObj) {
        var d = resObj.data || {};
        if (!resObj.okHttp || !d.ok) {
          recSec.innerHTML = '<div class="rep-card" style="border-left:4px solid #991B1B;">'
            + '<h3 style="margin:0 0 0.4rem;">No se pudo completar el envío</h3>'
            + '<p style="font-size:0.86rem;color:var(--muted);">' + esc(d.error || "Revisa tu conexión a internet. Tus 30 respuestas siguen en memoria.") + '</p>'
            + '<button type="button" class="btn btn-sm" id="vocRetrySubBtn">Reintentar envío</button></div>';
          el("vocRetrySubBtn")?.addEventListener("click", submitStudyParticipantProtocol);
          return;
        }

        var nextUrl = buildBatteryNextUrl(label);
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
          ? "Test de Personalidad Big Five (8 a 12 min)"
          : "Segundo cuestionario vinculado (2 a 3 min)";

        var showRes = Boolean(state.studyMeta && state.studyMeta.show_results);
        var hasDirectOwner = DIRECT_MODE && !nextUrl && Boolean(getSessionToken() || state.panelKey);
        var directPanelHref = "/test-orientacion-vocacional/?panel=" + encodeURIComponent(STUDY_CODE) + (state.panelKey && !getSessionToken() ? ("#key=" + encodeURIComponent(state.panelKey)) : "");

        if (showRes && !nextUrl) {
          if (el("vocAliasInp")) el("vocAliasInp").value = label;
          renderReportView(false);
          showToast("Respuestas registradas (" + (d.receipt_code || "OK") + ")");
          return;
        }

        var rCode = d.receipt_code || "VC-OK";
        var copyTxt = "Comprobante Orientación Vocacional BIVEC\nEstudio: " + (state.studyMeta?.title || STUDY_CODE) + " (" + STUDY_CODE + ")\nParticipante: " + label + "\nComprobante: " + rCode;
        recSec.innerHTML =
          '<div class="receipt-card">'
          + '<div style="font-size:0.78rem;font-weight:700;color:#0F766E;text-transform:uppercase;letter-spacing:0.04em;">Evaluación registrada</div>'
          + '<h2 style="margin:0.25rem 0 0.45rem;font-size:1.35rem;color:var(--ink);">¡Gracias por completar el cuestionario!</h2>'
          + '<p style="margin:0 0 0.7rem;font-size:0.88rem;color:var(--muted);">Tus respuestas fueron enviadas de forma confidencial para <strong>' + esc(state.studyMeta?.title || STUDY_CODE) + '</strong>.</p>'
          + '<div class="receipt-code">' + esc(rCode) + '</div>'
          + '<div style="font-size:0.82rem;color:var(--muted);margin-bottom:1rem;">Identificador: <strong>' + esc(label) + '</strong></div>'
          + (nextUrl
              ? '<div style="padding:0.95rem;background:#ECFDF5;border:1px solid #99F6E4;border-radius:10px;margin-bottom:0.9rem;"><strong style="display:block;color:#134E4A;margin-bottom:0.35rem;">Parte 1 de 2 completada: continúa ahora al ' + esc(nextName) + '</strong><a class="btn btn-sm" href="' + esc(nextUrl) + '">Continuar a la Parte 2 →</a></div>'
              : '')
          + '<div class="btn-row">'
          + '<button type="button" class="btn btn-soft btn-sm" id="vocCopyRecBtn">Copiar comprobante</button>'
          + (hasDirectOwner ? '<a class="btn btn-sm" href="' + esc(directPanelHref) + '">Abrir informe y Word (.docx) →</a><a class="btn btn-ghost btn-sm" href="../app/">Volver a Mi cuenta</a>' : '')
          + (showRes ? '<button type="button" class="btn btn-ghost btn-sm" id="vocViewAllowedResBtn">Ver mi perfil vocacional →</button>' : '')
          + '</div></div>';

        el("vocCopyRecBtn")?.addEventListener("click", function () {
          var b = el("vocCopyRecBtn");
          if (window.BivecCopy) window.BivecCopy(copyTxt, b, "✓ Copiado");
          else navigator.clipboard.writeText(copyTxt);
        });
        el("vocViewAllowedResBtn")?.addEventListener("click", function () {
          renderReportView(false);
        });
      })
      .catch(function () {
        recSec.innerHTML = '<div class="rep-card" style="border-left:4px solid #991B1B;"><h3>Sin conexión</h3><p style="font-size:0.85rem;color:var(--muted);">Verifica tu conexión e intenta nuevamente.</p><button type="button" class="btn btn-sm" id="vocRetrySubBtn2">Reintentar envío</button></div>';
        el("vocRetrySubBtn2")?.addEventListener("click", submitStudyParticipantProtocol);
      });
  }

  // =========================================================================
  // ?panel=CODE EVALUATOR PANEL (1-ON-1 & GROUP, CONNECTED TO /app/)
  // =========================================================================
  function partnerBaseFor(instId) {
    if (instId === "bf-es-1.3") return "/test-big-five-es/";
    if (instId === "onet-mini-ip-es-1.0") return "/test-orientacion-vocacional/";
    return "/test-phq-gad-es/";
  }
  function partnerLabelFor(instId) {
    if (instId === "bf-es-1.3") return "Big Five (Personalidad)";
    if (instId === "onet-mini-ip-es-1.0") return "Orientación Vocacional";
    return "PHQ-9 / GAD-7";
  }

  function loadEvaluatorPanel() {
    if (el("studyBadge")) {
      el("studyBadge").style.display = "inline-flex";
      el("studyBadge").textContent = PANEL_CODE;
    }
    var panelSec = el("view-panel");
    showView("view-panel");
    panelSec.innerHTML = '<div class="rep-card"><p style="margin:0;color:var(--muted);">Cargando panel del evaluador...</p></div>';

    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/summary", { headers: headers })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d.ok) {
          panelSec.innerHTML = '<div class="rep-card" style="border-left:4px solid #991B1B;">'
            + '<h3 style="margin:0 0 0.4rem;">Acceso restringido a este panel</h3>'
            + '<p style="font-size:0.86rem;color:var(--muted);margin:0 0 0.9rem;">' + esc(res.d?.error || "Inicia sesión en Mi cuenta o abre el enlace privado con tu llave (#key=...).") + '</p>'
            + '<div class="btn-row"><a class="btn btn-sm" href="../app/">Iniciar sesión en Mi cuenta →</a><a class="btn btn-ghost btn-sm" href="./">Ir al test público</a></div></div>';
          return;
        }
        state.panelData = res.d;
        var st = res.d.study || {};
        if (st.jurisdiction && VALID_ISOS.has(st.jurisdiction)) setCountry(st.jurisdiction, false);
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
        renderPanelDashboard();
      })
      .catch(function () {
        panelSec.innerHTML = '<div class="rep-card"><h3>Sin conexión</h3><p style="font-size:0.85rem;color:var(--muted);">No se pudo conectar con api.somosbivec.com. Recarga la página.</p></div>';
      });
  }

  function renderPanelDashboard() {
    var panelSec = el("view-panel");
    var d = state.panelData;
    if (!panelSec || !d) return;
    showView("view-panel");

    var st = d.study || {};
    var kpi = d.kpi || {};
    var bat = d.battery || null;
    var isInd = /^IND-/i.test(st.code);
    var hasTok = Boolean(getSessionToken());
    var pid = isInd ? st.code.replace(/^IND-/i, "") : "";
    var base = location.origin + "/test-orientacion-vocacional/";
    var partUrl = base + "?estudio=" + encodeURIComponent(st.code) + (pid ? ("&pid=" + encodeURIComponent(pid)) : "");
    var directUrl = partUrl + "&directo=1";
    var waUrl = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace para completar la evaluación de Orientación Vocacional (3 a 4 min): " + partUrl);

    var topBar =
      '<div class="panel-top-bar">'
      + (hasTok
          ? '<a class="panel-back-link" href="../app/">← Mis evaluaciones</a>'
          : '<a class="btn btn-sm" href="../app/?mode=register&claim=' + encodeURIComponent(st.code) + (state.panelKey ? ('#key=' + encodeURIComponent(state.panelKey)) : '') + '">Guardar este panel en Mi cuenta</a>')
      + '<div class="panel-top-icons">'
      + '<button type="button" class="status-switch' + (st.is_open ? ' is-open' : '') + '" id="vocToggleOpenBtn"><span class="ss-dot"></span><span>' + (st.is_open ? 'Abierto' : 'Cerrado') + '</span><span class="ss-track"><span class="ss-thumb"></span></span></button>'
      + '<button type="button" class="icon-sq-btn" id="vocRefreshPanelBtn" title="Actualizar">↻</button>'
      + '</div></div>';

    var batBar = "";
    if (bat && bat.partner_code) {
      var pHref = partnerBaseFor(bat.partner_instrument_id) + "?panel=" + encodeURIComponent(bat.partner_code);
      batBar = '<div class="bat-stage-bar">'
        + '<span class="bat-stage-btn active">' + (bat.role === "stage2" ? "2" : "1") + '. Orientación Vocacional <span class="bat-stage-tag">' + (kpi.total_n || 0) + '</span></span>'
        + '<a class="bat-stage-btn" href="' + esc(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + esc(partnerLabelFor(bat.partner_instrument_id)) + ' <span class="bat-stage-tag">' + (bat.partner_total_n || 0) + '</span> →</a>'
        + '</div>';
    }

    if (isInd) {
      panelSec.innerHTML = topBar + batBar
        + '<div class="rep-card">'
        + '<span class="inst-meta-pill" style="margin-bottom:0.55rem;">Evaluación individual · Esperando respuesta</span>'
        + '<h2 style="margin:0 0 0.35rem;font-size:1.3rem;">' + esc(st.title || st.code) + '</h2>'
        + '<p style="margin:0 0 1rem;font-size:0.86rem;color:var(--muted);line-height:1.55;">Cuando la persona complete las 30 actividades, aquí se abrirá automáticamente su perfil hexagonal, las carreras en 22 países y su <strong>Informe Word (.docx) editable con gráficos</strong>.</p>'
        + '<div class="link-strip"><div class="link-strip-txt">Enlace para el evaluado<span class="link-strip-sub">' + esc(partUrl) + '</span></div>'
        + '<div class="link-strip-acts"><button type="button" class="btn btn-soft btn-sm" id="vocPanelCopyBtn">Copiar enlace</button><a class="btn btn-sm" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div>'
        + '<div class="btn-row">'
        + '<a class="btn btn-sm" href="' + esc(directUrl) + '">Aplicar aquí ahora →</a>'
        + (!bat ? '<button type="button" class="btn btn-soft btn-sm" id="vocAttachBfBtn">+ Agregar Big Five en el mismo enlace (Gratis)</button>' : '')
        + '</div></div>';
      wirePanelButtons(partUrl, st);
      return;
    }

    var means = kpi.means_riasec || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var areaNames = { R: "Realista", I: "Investigativo", A: "Artístico", S: "Social", E: "Empresarial", C: "Convencional" };
    var groupBars = (kpi.valid_n > 0)
      ? '<div class="rep-card"><div class="card-kicker"><strong>Promedio grupal por área de Holland</strong><span>n válido = ' + (kpi.valid_n || 0) + ' (escala 0 a 20)</span></div>'
        + RIASEC_ORDER.map(function (k) {
            var mv = Number(means[k] || 0);
            var pct = Math.round((mv / 20) * 100);
            return '<div class="dom-row" style="margin-bottom:0.65rem;"><div class="dom-head"><span class="dom-name">' + k + ' · ' + areaNames[k] + '</span><span class="dom-nums"><strong>' + mv.toFixed(1) + ' / 20</strong></span></div><div class="bar-bg"><div class="bar-fg" style="width:' + pct + '%"></div></div></div>';
          }).join("")
        + '</div>'
      : '';

    var recent = d.recent || [];
    var batMatches = (bat && bat.matches) ? bat.matches : {};
    var mobCards = !recent.length
      ? '<div class="rep-card" style="text-align:center;color:var(--muted);font-size:0.86rem;">Aún no hay respuestas registradas. Comparte el enlace del grupo para empezar.</div>'
      : recent.map(function (r) {
          var sc = { R: Number(r.t_n || 0), I: Number(r.t_e || 0), A: Number(r.t_o || 0), S: Number(r.t_a || 0), E: Number(r.t_c || 0), C: Number(r.irv_x100 || 0) };
          var sorted = RIASEC_ORDER.slice().sort(function (a, b) { return sc[b] - sc[a]; });
          var code3 = (sc[sorted[0]] - sc[sorted[5]]) <= 2 ? "INDIF." : sorted.slice(0, 3).join("");
          var ok = r.normative_tier !== "quarantine";
          var pidTxt = (r.participant_code || "").trim() || "Anónimo";
          return '<button type="button" class="resp-card-tap voc-open-proto" data-proto="' + r.id + '">'
            + '<div><strong style="font-size:0.9rem;color:var(--ink);">' + esc(pidTxt) + '</strong><div style="font-size:0.78rem;color:var(--muted);margin-top:2px;">Código Holland: <strong>' + esc(code3) + '</strong> · ' + (r.duration_sec || 0) + ' s</div></div>'
            + '<span class="' + (ok ? 'badge-done' : 'badge-rev') + '">' + (ok ? 'Ver informe ›' : 'Revisar ›') + '</span>'
            + '</button>';
        }).join("");

    var tblRows = !recent.length
      ? '<tr><td colspan="6" style="text-align:center;padding:1.4rem;color:var(--muted);">Aún no hay respuestas registradas. Comparte el enlace del grupo para comenzar.</td></tr>'
      : recent.map(function (r) {
          var sc = { R: Number(r.t_n || 0), I: Number(r.t_e || 0), A: Number(r.t_o || 0), S: Number(r.t_a || 0), E: Number(r.t_c || 0), C: Number(r.irv_x100 || 0) };
          var sorted = RIASEC_ORDER.slice().sort(function (a, b) { return sc[b] - sc[a]; });
          var code3 = (sc[sorted[0]] - sc[sorted[5]]) <= 2 ? "INDIF." : sorted.slice(0, 3).join("");
          var ok = r.normative_tier !== "quarantine";
          var pidTxt = (r.participant_code || "").trim() || "Anónimo";
          var pHit = (bat && bat.partner_code && pidTxt !== "Anónimo") ? batMatches[pidTxt.toLowerCase()] : null;
          var batChip = (bat && bat.partner_code)
            ? (pHit ? ' <a class="resp-bat-pill" href="' + esc(partnerBaseFor(bat.partner_instrument_id) + '?panel=' + encodeURIComponent(bat.partner_code) + '&proto=' + encodeURIComponent(pHit.id)) + '">2.° test ✓</a>' : '')
            : '';
          var dt = r.created_at ? new Date(r.created_at * 1000).toLocaleDateString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
          return '<tr><td><strong>' + esc(pidTxt) + '</strong>' + batChip + '</td>'
            + '<td><strong>' + esc(code3) + '</strong> <span style="color:var(--muted);font-size:0.76rem;">(' + sc.R + '-' + sc.I + '-' + sc.A + '-' + sc.S + '-' + sc.E + '-' + sc.C + ')</span></td>'
            + '<td>' + (r.duration_sec || 0) + ' s</td>'
            + '<td><span class="' + (ok ? 'badge-done' : 'badge-rev') + '">' + (ok ? 'Válido' : 'Revisar') + '</span></td>'
            + '<td>' + esc(dt) + '</td>'
            + '<td style="text-align:right;"><button type="button" class="btn btn-ghost btn-sm voc-open-proto" data-proto="' + r.id + '">Informe y Word ›</button></td></tr>';
        }).join("");

    panelSec.innerHTML = topBar + batBar
      + '<div class="rep-card">'
      + '<span class="inst-meta-pill" style="margin-bottom:0.45rem;">Estudio grupal · ' + esc(st.code) + '</span>'
      + '<h2 style="margin:0 0 0.5rem;font-size:1.32rem;">' + esc(st.title || st.code) + '</h2>'
      + '<div class="hero-kpi-line"><span class="hero-kpi-num">' + (kpi.total_n || 0) + '</span><span class="hero-kpi-cap">respuestas (' + (kpi.valid_n || 0) + ' válidas · cupo ' + (st.max_export_rows || 200) + ')</span></div>'
      + '<div class="link-strip" style="margin-top:0.75rem;"><div class="link-strip-txt">Enlace público del grupo<span class="link-strip-sub">' + esc(partUrl) + '</span></div>'
      + '<div class="link-strip-acts"><button type="button" class="btn btn-soft btn-sm" id="vocPanelCopyBtn">Copiar enlace</button><a class="btn btn-sm" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div>'
      + '<div class="btn-row">'
      + '<button type="button" class="btn btn-sm" id="vocDlZipBtn"' + ((kpi.total_n || 0) === 0 ? ' disabled' : '') + '>Descargar Paquete ZIP (Informe Grupal + Todos los Word + Excel/SPSS)</button>'
      + '<button type="button" class="btn btn-soft btn-sm" id="vocDlExecBtn"' + ((kpi.total_n || 0) === 0 ? ' disabled' : '') + '>Solo Informe Grupal Word (.docx)</button>'
      + '<button type="button" class="btn btn-ghost btn-sm" id="vocPanelApaBtn">Nota metodológica y cita APA 7</button>'
      + '<button type="button" class="btn btn-ghost btn-sm" id="vocPanelConsentBtn">Consentimiento (Anexo)</button>'
      + ((kpi.total_n || 0) > 0 ? '<button type="button" class="btn btn-ghost btn-sm" id="vocPanelCertBtn">Certificado QR (Anexo)</button>' : '')
      + '</div></div>'
      + groupBars
      + '<div class="mob-resp-list">' + mobCards + '</div>'
      + '<div class="tbl-wrap panel-tbl-wrap"><table><thead><tr><th>Participante</th><th>Código Holland</th><th>Duración</th><th>Validez</th><th>Fecha</th><th></th></tr></thead><tbody>' + tblRows + '</tbody></table></div>';

    wirePanelButtons(partUrl, st);
    panelSec.querySelectorAll(".voc-open-proto").forEach(function (b) {
      b.addEventListener("click", function () { openPanelProtocol(Number(b.getAttribute("data-proto"))); });
    });
    el("vocDlZipBtn")?.addEventListener("click", function () { exportGroupFromServer(el("vocDlZipBtn"), true); });
    el("vocDlExecBtn")?.addEventListener("click", function () { exportGroupFromServer(el("vocDlExecBtn"), false); });
    el("vocPanelApaBtn")?.addEventListener("click", function () {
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
    el("vocPanelConsentBtn")?.addEventListener("click", function () {
      if (window.BivecConsent && window.BivecConsent.openAnexoModal) {
        window.BivecConsent.openAnexoModal({
          study: st, consentAudit: d.consent_audit || {}, kpi: kpi, battery: bat,
          clinic: st.institution || "", evaluator: st.report_evaluator || "",
          totalN: kpi.total_n || 0, validN: kpi.valid_n || 0
        });
      }
    });
    el("vocPanelCertBtn")?.addEventListener("click", function () {
      if (window.BivecConsent && window.BivecConsent.openVerificationAnnexModal) {
        window.BivecConsent.openVerificationAnnexModal({
          study: st, consentAudit: d.consent_audit || {}, kpi: kpi, battery: bat,
          clinic: st.institution || "", evaluator: st.report_evaluator || "",
          totalN: kpi.total_n || 0, validN: kpi.valid_n || 0
        });
      }
    });
  }

  function wirePanelButtons(partUrl, st) {
    el("vocPanelCopyBtn")?.addEventListener("click", function () {
      var b = el("vocPanelCopyBtn");
      if (window.BivecCopy) window.BivecCopy(partUrl, b, "✓ Copiado");
      else { navigator.clipboard.writeText(partUrl); showToast("Enlace copiado"); }
    });
    el("vocRefreshPanelBtn")?.addEventListener("click", loadEvaluatorPanel);
    el("vocToggleOpenBtn")?.addEventListener("click", function () {
      var b = el("vocToggleOpenBtn");
      if (b) b.disabled = true;
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(st.code), {
        method: "PATCH",
        headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(st.code)),
        body: JSON.stringify({ is_open: !st.is_open })
      }).then(function () { loadEvaluatorPanel(); });
    });
    el("vocAttachBfBtn")?.addEventListener("click", function () {
      var b = el("vocAttachBfBtn");
      if (b) { b.disabled = true; b.textContent = "Vinculando Big Five..."; }
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(st.code) + "/attach-next", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(st.code)),
        body: JSON.stringify({ next_instrument_id: "bf-es-1.3" })
      }).then(function () { loadEvaluatorPanel(); });
    });
  }

  function openPanelProtocol(protoId) {
    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/protocols/" + encodeURIComponent(protoId), { headers: headers })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.protocol) return;
        var p = d.protocol;
        var respStr = String(p.responses_120 || "");
        if (respStr.length !== 30) return;
        state.answers = respStr.split("").map(Number);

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
            if (el("vocB5_" + dom)) el("vocB5_" + dom).value = state.big5T[dom];
            if (el("vocB5Val_" + dom)) el("vocB5Val_" + dom).textContent = String(state.big5T[dom]);
          });
        }
        if (p.country_iso && VALID_ISOS.has(p.country_iso)) setCountry(p.country_iso, false);
        var pidTxt = (p.participant_code || "").trim() || ("ID-" + p.id);
        if (el("vocAliasInp")) el("vocAliasInp").value = pidTxt;
        if (el("repTitle")) el("repTitle").textContent = "Informe Vocacional · " + pidTxt;

        var batSlot = el("repBatterySlot");
        if (batSlot) {
          if (bat && bat.partner_code) {
            var pHref = partnerBaseFor(bat.partner_instrument_id) + "?panel=" + encodeURIComponent(bat.partner_code) + (bat.partner_protocol_id ? ("&proto=" + encodeURIComponent(bat.partner_protocol_id)) : "");
            batSlot.innerHTML = '<div class="bat-stage-bar no-print">'
              + '<span class="bat-stage-btn active">' + (bat.role === "stage2" ? "2" : "1") + '. Orientación Vocacional · ' + esc(pidTxt) + '</span>'
              + '<a class="bat-stage-btn" href="' + esc(pHref) + '">' + (bat.role === "stage2" ? "1" : "2") + '. ' + esc(partnerLabelFor(bat.partner_instrument_id)) + (bat.partner_protocol_id ? ' · Ver informe →' : ' · Pendiente ›') + '</a>'
              + '</div>';
          } else {
            batSlot.innerHTML = "";
          }
        }

        state.viewingPanelProto = true;
        state.lastResult = scoreAnswersArray(state.answers, p.duration_sec || 90, state.big5T, state.big5Enabled);
        renderReportView(false);
      });
  }

  function exportGroupFromServer(btn, asFullZip) {
    if (!PANEL_CODE || !btn) return;
    var orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Generando informes Word con gráficos...";
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/export?include_partner=1", { headers: resolveAdminHeaders(PANEL_CODE) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !Array.isArray(d.rows) || !d.rows.length) {
          showToast("Aún no hay respuestas para exportar.", true);
          return;
        }
        var partnerBfMap = {};
        if (d.partner && d.partner.study && d.partner.study.instrument_id === "bf-es-1.3" && Array.isArray(d.partner.rows)) {
          d.partner.rows.forEach(function (pr) {
            var k = String(pr.participant_code || "").trim().toLowerCase();
            if (k && pr.t_n != null) {
              partnerBfMap[k] = {
                N: Math.round(pr.t_n / 10), E: Math.round(pr.t_e / 10), O: Math.round(pr.t_o / 10),
                A: Math.round(pr.t_a / 10), C: Math.round(pr.t_c / 10)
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
          recs.push({
            alias: pid,
            ts: row.created_at ? new Date(row.created_at * 1000).toISOString().slice(0, 16) + "Z" : "",
            duration_sec: row.duration_sec || 0,
            quarantine: row.normative_tier === "quarantine",
            responses: arr,
            big5T: bfMatch,
            result: scoreAnswersArray(arr, row.duration_sec || 90, bfMatch, Boolean(bfMatch))
          });
        });
        var st = d.study || {};
        var wsDef = d.workspace_defaults || {};
        var opts = {
          records: recs,
          courseCode: st.code || PANEL_CODE,
          groupTitle: st.title || st.code || PANEL_CODE,
          country: state.country,
          commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
          orgName: st.institution || wsDef.clinic || el("vocOrgNameInp")?.value || "",
          counselorName: st.report_evaluator || wsDef.evaluator || el("vocCounselorInp")?.value || "",
          sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
        };
        if (asFullZip) window.BivecVocationalExport.downloadClassroomBulkZip(opts);
        else window.BivecVocationalExport.downloadGroupExecutiveDocx(opts);
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = orig;
      });
  }

  // =========================================================================
  // CLASSROOM 0-PII LOCAL COHORT (<18) & ADULT OPEN-SCIENCE OPT-IN
  // =========================================================================
  function loadClassroomStorage() {
    try {
      var raw = localStorage.getItem(CLASSROOM_STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (Array.isArray(p.records)) state.classroomRecords = p.records;
        if (p.courseCode) state.courseCode = p.courseCode;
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

  function renderClassroomCohortList() {
    var cnt = el("vocClassCount");
    var zipB = el("vocClassZipBtn");
    var box = el("vocClassroomList");
    var card = el("classroomCohortCard");
    if (cnt) cnt.textContent = String(state.classroomRecords.length);
    if (zipB) zipB.disabled = state.classroomRecords.length === 0;
    if (card && !STUDY_CODE && !PANEL_CODE) {
      card.style.display = (state.classroomMode || state.classroomRecords.length > 0) ? "block" : "none";
    }
    if (!box) return;
    if (!state.classroomRecords.length) {
      box.innerHTML = '<div style="font-size:0.79rem;color:var(--muted);">Aún no hay alumnos guardados en este dispositivo.</div>';
      return;
    }
    box.innerHTML = state.classroomRecords.map(function (r) {
      var top1 = (r.result?.top_career_matches && r.result.top_career_matches[0]) ? r.result.top_career_matches[0].name_es : "";
      return '<div class="guest-row"><span><strong>' + esc(r.alias) + '</strong> · ' + esc(r.result?.holland_code_3 || "") + ' <small style="color:var(--muted);">(' + esc(top1) + ')</small></span></div>';
    }).join("");
  }

  function saveCurrentToClassroom() {
    if (!state.lastResult) return;
    var n = state.classroomRecords.length + 1;
    var defAlias = "EST-" + (n < 10 ? "00" + n : (n < 100 ? "0" + n : String(n)));
    var alias = (el("vocClassAliasInp")?.value || "").trim() || defAlias;
    state.courseCode = (el("vocCourseCodeInp")?.value || "CURSO-2026").trim();
    state.classroomRecords.push({
      alias: alias,
      ts: new Date().toISOString().slice(0, 16) + "Z",
      responses: state.answers.slice(),
      big5T: state.big5Enabled ? Object.assign({}, state.big5T) : null,
      result: state.lastResult
    });
    saveClassroomStorage();
    renderClassroomCohortList();
    if (el("vocClassAliasInp")) el("vocClassAliasInp").value = "";
    if (el("vocClassSavedMsg")) el("vocClassSavedMsg").textContent = "✓ Guardado localmente como " + alias + " (0 PII).";
    showToast("Guardado en cohorte local: " + alias);
  }

  function nextClassroomStudent() {
    state.answers = new Array(30).fill(null);
    state.paradata = [];
    state.blurCounts = new Array(30).fill(0);
    state.fastStreak = 0;
    state.speedNudgeCount = 0;
    state.speedLastNudgeIdx = -15;
    state.speedModalOpen = false;
    state.pendingAdvanceAfterSpeed = false;
    state.curIdx = 0;
    state.lastResult = null;
    state.startedAt = Date.now();
    if (el("vocClassSavedMsg")) el("vocClassSavedMsg").textContent = "";
    showView("view-quiz");
    renderCurrentQuestion();
  }

  function downloadClassroomZip() {
    if (!window.BivecVocationalExport || !state.classroomRecords.length) return;
    window.BivecVocationalExport.downloadClassroomBulkZip({
      records: state.classroomRecords,
      courseCode: el("vocCourseCodeInp")?.value || state.courseCode,
      country: state.country,
      commercialMode: Boolean(el("vocCommercialExportChk")?.checked),
      orgName: el("vocOrgNameInp")?.value || "",
      counselorName: el("vocCounselorInp")?.value || "",
      sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
    });
  }

  function downloadParentalDocx() {
    if (!window.BivecVocationalExport) return;
    window.BivecVocationalExport.downloadMinorConsentDocx({
      country: state.country,
      orgName: el("vocOrgNameInp")?.value || ""
    });
  }

  function clearClassroomCohort() {
    state.classroomRecords = [];
    saveClassroomStorage();
    renderClassroomCohortList();
  }

  function submitAdultOpenScience() {
    var stEl = el("vocAdultSubmitStatus");
    var ageVal = Number(el("vocAdultAge")?.value || 0);
    var normOk = Boolean(el("vocAdultNormConsent")?.checked);
    if (!Number.isInteger(ageVal) || ageVal < 18 || ageVal > 99) {
      if (stEl) stEl.textContent = "Este aporte científico es exclusivamente para adultos mayores de 18 años.";
      return;
    }
    if (!normOk) {
      if (stEl) stEl.textContent = "Marca primero la casilla de autorización anónima.";
      return;
    }
    var btn = el("vocAdultSubmitBtn");
    if (btn) btn.disabled = true;
    if (stEl) stEl.textContent = "Enviando registro anónimo (0 PII)...";

    var validPd = state.paradata.filter(Boolean);
    var rts = validPd.map(function (p) { return p.rt_first_ms; }).sort(function (a, b) { return a - b; });
    var rtMed = rts.length ? rts[Math.floor(rts.length / 2)] : 2400;
    var fastCnt = rts.filter(function (v) { return v < 1000; }).length;
    var stageVal = el("vocAdultStage")?.value || "university_student";

    fetch(API_SUBMIT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instrument_version: "onet-mini-ip-es-1.0",
        responses_30: state.answers.join(""),
        classroom_mode: 0,
        submission_id: state.submissionId,
        age_yr: ageVal,
        adult_attested: true,
        sex_code: el("vocAdultSex")?.value || "N",
        country_iso: state.country,
        career_stage: stageVal,
        edu_isced: state.adultEdu || undefined,
        education_level: state.adultEdu || undefined,
        battery_session_id: getBivecBatterySid() || undefined,
        duration_sec: state.lastResult.duration_sec,
        rt_median_ms: rtMed,
        rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
        norm_consent: true,
        consent_hf: Boolean(el("vocAdultHfConsent")?.checked),
        consent_accepted: true,
        consent_ts: Math.floor(Date.now() / 1000),
        paradata_v1: buildParadataV1Payload({
          pgi_s: state.adultPgi,
          education_level: state.adultEdu || undefined,
          career_stage: stageVal
        })
      })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) {
        if (stEl) stEl.textContent = "✓ Aporte anónimo registrado (" + (d.receipt_code || "0 PII") + "). ¡Muchas gracias!";
      } else {
        if (btn) btn.disabled = false;
        if (stEl) stEl.textContent = (d && d.error) || "No se pudo registrar en este momento.";
      }
    }).catch(function () {
      if (btn) btn.disabled = false;
      if (stEl) stEl.textContent = "Sin conexión en este momento; tus informes descargables siguen operativos.";
    });
  }

  function copyElemText(elemId, btn) {
    var txt = el(elemId)?.textContent || "";
    if (!txt) return;
    if (window.BivecCopy) window.BivecCopy(txt, btn, "✓ Copiado");
    else {
      navigator.clipboard.writeText(txt).then(function () { showToast("Enlace copiado"); });
    }
  }

  function init() {
    // WebView detection
    try {
      var ua = navigator.userAgent || "";
      if (/FBAN|FBAV|Instagram|WhatsApp/i.test(ua) && el("webviewBar")) {
        el("webviewBar").style.display = "block";
      }
      if (localStorage.getItem("bivec:quiz_night") === "1") {
        document.body.classList.add("quiz-night");
        el("quizThemeBtn")?.setAttribute("aria-pressed", "true");
      }
    } catch (e) {}

    state.country = detectInitialCountry();
    populateCountrySelects();
    loadClassroomStorage();
    loadOpenProgress();
    tryImportLocalBigFive();

    // Wire sliders & adult pills
    ["N", "E", "O", "A", "C"].forEach(function (dom) {
      var sl = el("vocB5_" + dom);
      var out = el("vocB5Val_" + dom);
      if (sl) {
        sl.value = state.big5T[dom];
        if (out) out.textContent = String(state.big5T[dom]);
        sl.addEventListener("input", function () {
          if (out) out.textContent = String(sl.value);
        });
      }
    });

    document.querySelectorAll("#vocAdultEduPills .pill-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = b.getAttribute("data-val");
        state.adultEdu = (state.adultEdu === val) ? "" : val;
        document.querySelectorAll("#vocAdultEduPills .pill-btn").forEach(function (x) {
          x.classList.toggle("active", x.getAttribute("data-val") === state.adultEdu);
        });
      });
    });
    document.querySelectorAll("#vocAdultPgiPills .pill-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = Number(b.getAttribute("data-val"));
        state.adultPgi = (state.adultPgi === val) ? null : val;
        document.querySelectorAll("#vocAdultPgiPills .pill-btn").forEach(function (x) {
          x.classList.toggle("active", Number(x.getAttribute("data-val")) === state.adultPgi);
        });
      });
    });

    // Keyboard shortcuts 1..5 in quiz-mode
    window.addEventListener("keydown", function (e) {
      state.inputMode = "keyboard";
      if (!document.body.classList.contains("quiz-mode") || state.speedModalOpen) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key >= "1" && e.key <= "5") { e.preventDefault(); answer(Number(e.key)); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goBack(); }
    });
    window.addEventListener("blur", function () {
      if (document.body.classList.contains("quiz-mode") && state.curIdx >= 0 && state.curIdx < 30) {
        state.blurCounts[state.curIdx] = Math.min(15, (state.blurCounts[state.curIdx] || 0) + 1);
      }
    });

    // Silent geo refinement (auto-selects visitor country or INT Global if outside the 22 countries)
    try {
      if (!localStorage.getItem("bivec:jurisdiction") && !sp.get("pais")) {
        fetch(API_BASE + "/api/geo").then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
          var iso = String(g && g.country_iso || "").toUpperCase();
          if (!state.countryTouched) {
            if (iso && VALID_ISOS.has(iso)) setCountry(iso, false);
            else setCountry("INT", false);
          }
        }).catch(function () {});
      }
    } catch (e) {}

    Promise.all([
      fetch("../orientacion-vocacional/data/onet_mini_ip_es_v1.json").then(function (r) { return r.json(); }),
      fetch("../orientacion-vocacional/data/hispanic_career_crosswalk_v1.json").then(function (r) { return r.json(); })
    ]).then(function (arr) {
      state.ipData = arr[0];
      state.cwData = arr[1];

      if (PANEL_CODE) {
        loadEvaluatorPanel();
        return;
      }
      if (STUDY_CODE) {
        initStudyInviteMode();
        return;
      }

      showView("view-start");
      renderGuestStudiesBox();
      renderClassroomCohortList();
      syncStartScreenState();

      var modo = (sp.get("modo") || "").toLowerCase();
      if (modo === "aula" || modo === "colegios") toggleClassroomMode(true);
      else if (modo === "1a1" || modo === "uno") toggleModePanel("one");
      else if (modo === "grupo" || modo === "tesis") toggleModePanel("group");
    }).catch(function () {
      showView("view-start");
      showToast("No se pudieron cargar los reactivos. Recarga la página.", true);
    });
  }

  // =========================================================================
  // SPOTIFY-STYLE SHAREABLE VISUAL CARD (9:16, 4:5, 1:1 PNG · 0 PII)
  // =========================================================================
  var vocCardState = { format: "9x16", theme: "dark" };
  var lastVocShareCanvas = null;

  function renderVocShareCanvas(res, format, theme) {
    var dims = format === "9x16" ? { W: 1080, H: 1920 } : (format === "1x1" ? { W: 1080, H: 1080 } : { W: 1080, H: 1350 });
    var W = dims.W, H = dims.H;
    var dark = theme === "dark";
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");

    if (dark) {
      var grad = g.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#0B172A");
      grad.addColorStop(0.55, "#142B47");
      grad.addColorStop(1, "#0E2238");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(20, 184, 166, 0.11)";
      g.beginPath(); g.arc(W - 110, 190, 300, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(59, 130, 246, 0.08)";
      g.beginPath(); g.arc(140, H - 240, 260, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#142B47";
      g.fillRect(0, 0, W, 16);
    }

    var ink = dark ? "#F8FAFC" : "#0F172A";
    var muted = dark ? "#94A3B8" : "#64748B";
    var cardBg = dark ? "rgba(255,255,255,0.06)" : "#F8FAFC";
    var cardBd = dark ? "rgba(255,255,255,0.13)" : "#E2E8F0";
    var pillBg = dark ? "rgba(20,184,166,0.16)" : "#E6F4F1";
    var pillFg = dark ? "#5EEAD4" : "#0F766E";
    var trackBg = dark ? "rgba(255,255,255,0.14)" : "#E2E8F0";
    var accent = dark ? "#2DD4BF" : "#0F766E";

    var isSq = format === "1x1";
    var isStory = format === "9x16";
    var padX = 72;
    var y = isStory ? 160 : (isSq ? 62 : 82);

    // Header
    g.fillStyle = ink; g.font = "700 32px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("BIVEC", padX, y);
    g.fillStyle = muted; g.font = "400 32px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("Open Lab", padX + 112, y);

    var bTxt = "HOLLAND RIASEC · O*NET";
    g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
    var bw = g.measureText(bTxt).width + 38;
    g.fillStyle = pillBg;
    g.beginPath(); g.roundRect(W - padX - bw, y - 30, bw, 40, 20); g.fill();
    g.fillStyle = pillFg;
    g.fillText(bTxt, W - padX - bw + 19, y - 3);

    // Code hero
    y += isStory ? 108 : (isSq ? 66 : 84);
    g.fillStyle = pillFg; g.font = "600 21px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("MI CÓDIGO VOCACIONAL DE HOLLAND", padX, y);

    var top3 = res.ranked_areas.slice(0, 3);
    var codeDisp = res.flat_profile ? "EXPLORACIÓN AMPLIA" : top3.map(function (a) { return a.code; }).join(" · ");
    y += isSq ? 74 : 92;
    g.fillStyle = ink; g.font = "800 " + (res.flat_profile ? (isSq ? 48 : 56) : (isSq ? 76 : 92)) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText(codeDisp, padX, y);

    y += isSq ? 38 : 46;
    var subDesc = top3.map(function (a) { return a.name_es; }).join(" · ");
    g.fillStyle = muted; g.font = "500 " + (isSq ? 24 : 27) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText(subDesc, padX, y);

    // Hexagon Radar + Top 3 Bars Card
    y += isStory ? 60 : (isSq ? 28 : 40);
    var boxH = isStory ? 600 : (isSq ? 370 : 480);
    g.fillStyle = cardBg;
    g.beginPath(); g.roundRect(padX, y, W - padX * 2, boxH, 24); g.fill();
    g.strokeStyle = cardBd; g.lineWidth = 2; g.stroke();

    // Draw Hexagon on left/top
    var hexCx = isStory ? W / 2 : (padX + (isSq ? 205 : 230));
    var hexCy = isStory ? (y + 215) : (y + boxH / 2);
    var hexR = isStory ? 148 : (isSq ? 112 : 134);
    var angles = [-150, -90, -30, 30, 90, 150];
    var hLabels = ["R", "I", "A", "S", "E", "C"];
    function hPt(deg, frac) {
      var rad = (deg * Math.PI) / 180;
      return { x: hexCx + Math.cos(rad) * hexR * frac, y: hexCy + Math.sin(rad) * hexR * frac };
    }
    [0.33, 0.66, 1.0].forEach(function (f) {
      g.beginPath();
      angles.forEach(function (a, i) {
        var p = hPt(a, f);
        if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
      });
      g.closePath();
      g.strokeStyle = dark ? "rgba(148,163,184,0.28)" : "#CBD5E1";
      g.lineWidth = 2; g.stroke();
    });
    // Data polygon
    g.beginPath();
    RIASEC_ORDER.forEach(function (code, i) {
      var frac = Math.max(0.12, (res.scores[code] || 0) / 20);
      var p = hPt(angles[i], frac);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    });
    g.closePath();
    g.fillStyle = dark ? "rgba(45,212,191,0.26)" : "rgba(15,118,110,0.20)";
    g.fill();
    g.strokeStyle = accent; g.lineWidth = 4; g.stroke();

    g.font = "700 24px Inter, Segoe UI, Arial, sans-serif";
    g.textAlign = "center";
    angles.forEach(function (a, i) {
      var p = hPt(a, 1.24);
      g.fillStyle = top3.some(function (t) { return t.code === hLabels[i]; }) ? pillFg : muted;
      g.fillText(hLabels[i], p.x, p.y + 8);
    });
    g.textAlign = "left";

    // Top 3 Area Bars
    var barX = isStory ? (padX + 42) : (padX + (isSq ? 410 : 460));
    var barW = isStory ? (W - padX * 2 - 84) : (W - padX - 42 - barX);
    var barY = isStory ? (y + 408) : (y + (isSq ? 58 : 88));
    var barStep = isStory ? 60 : (isSq ? 96 : 114);
    var barCols = dark ? ["#2DD4BF", "#60A5FA", "#F59E0B"] : ["#0F766E", "#1D4ED8", "#B45309"];
    top3.forEach(function (a, idx) {
      g.fillStyle = ink; g.font = "700 " + (isSq ? 23 : 26) + "px Inter, Segoe UI, Arial, sans-serif";
      g.fillText((idx + 1) + ". " + a.name_es + " (" + a.code + ")", barX, barY);
      var pctTxt = a.pct + " %";
      g.fillStyle = barCols[idx];
      var pw = g.measureText(pctTxt).width;
      g.fillText(pctTxt, barX + barW - pw, barY);
      var ty = barY + 14;
      g.fillStyle = trackBg; g.beginPath(); g.roundRect(barX, ty, barW, 16, 8); g.fill();
      g.fillStyle = barCols[idx]; g.beginPath(); g.roundRect(barX, ty, Math.max(24, barW * (a.pct / 100)), 16, 8); g.fill();
      barY += barStep;
    });

    // Top 3 Matched Careers
    y += boxH + (isStory ? 54 : (isSq ? 26 : 36));
    g.fillStyle = pillFg; g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("ÁREAS PROFESIONALES MÁS AFINES", padX, y);
    y += 24;
    var matches = (res.matches || []).slice(0, 3);
    var cH = isStory ? 118 : (isSq ? 66 : 82);
    var cGap = isStory ? 18 : 12;
    matches.forEach(function (m, i) {
      g.fillStyle = cardBg;
      g.beginPath(); g.roundRect(padX, y, W - padX * 2, cH, 16); g.fill();
      g.strokeStyle = cardBd; g.lineWidth = 2; g.stroke();
      g.fillStyle = ink; g.font = "700 " + (isSq ? 22 : 26) + "px Inter, Segoe UI, Arial, sans-serif";
      var nm = m.name_es.length > 44 ? (m.name_es.slice(0, 42) + "…") : m.name_es;
      g.fillText((i + 1) + ". " + nm, padX + 26, y + (isSq ? 42 : (isStory ? 56 : 48)));
      var fTxt = m.fit_pct + " % afinidad";
      g.fillStyle = pillFg; g.font = "700 " + (isSq ? 21 : 24) + "px Inter, Segoe UI, Arial, sans-serif";
      var fw = g.measureText(fTxt).width;
      g.fillText(fTxt, W - padX - 26 - fw, y + (isSq ? 42 : (isStory ? 56 : 48)));
      if (isStory) {
        g.fillStyle = muted; g.font = "500 20px Inter, Segoe UI, Arial, sans-serif";
        g.fillText("Código " + m.riasec_primary + " · " + m.fit_band, padX + 26, y + 92);
      }
      y += cH + cGap;
    });

    // Footer
    var fy = H - (isStory ? 165 : (isSq ? 74 : 98));
    g.strokeStyle = cardBd; g.lineWidth = 2;
    g.beginPath(); g.moveTo(padX, fy - 30); g.lineTo(W - padX, fy - 30); g.stroke();
    g.fillStyle = ink; g.font = "700 " + (isSq ? 24 : 28) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("Descubre tu código en somosbivec.com/orientacion-vocacional/", padX, fy + 8);
    g.fillStyle = muted; g.font = "400 " + (isSq ? 18 : 20) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("Test de Holland (30 ítems) · Salarios en 22 países · Gratis y sin datos personales", padX, fy + 40);
    return cv;
  }

  function ensureVocShareModal() {
    if (el("vocCardModal")) return;
    var st = document.createElement("style");
    st.textContent =
      "#vocCardModal{position:fixed;inset:0;z-index:210;background:rgba(15,23,42,0.55);display:none;align-items:center;justify-content:center;padding:1rem;}" +
      "#vocCardModal.open{display:flex;}" +
      ".vc-box{background:#fff;width:min(460px,100%);max-height:92dvh;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.28);}" +
      ".vc-head{display:flex;align-items:center;justify-content:space-between;padding:0.9rem 1.1rem;border-bottom:1px solid #E2E8F0;}" +
      ".vc-head h3{margin:0;font-size:0.98rem;font-weight:600;color:#0F172A;}" +
      ".vc-x{width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;color:#475569;cursor:pointer;font-size:1rem;}" +
      ".vc-ctrl{display:flex;flex-wrap:wrap;gap:0.4rem;padding:0.75rem 1.1rem 0.55rem;background:#F8FAFC;border-bottom:1px solid #E2E8F0;justify-content:space-between;align-items:center;}" +
      ".vc-pills{display:inline-flex;gap:0.3rem;flex-wrap:wrap;}" +
      ".vc-pill{height:30px;padding:0 0.68rem;border-radius:999px;border:1px solid #CBD5E1;background:#fff;color:#475569;font:inherit;font-size:0.76rem;font-weight:600;cursor:pointer;}" +
      ".vc-pill.active{background:#142B47;border-color:#142B47;color:#fff;}" +
      ".vc-prev{flex:1;min-height:0;overflow:auto;background:#E2E8F0;padding:0.9rem;display:flex;align-items:center;justify-content:center;}" +
      ".vc-prev img{max-width:100%;max-height:54dvh;width:auto;height:auto;border-radius:12px;box-shadow:0 10px 28px rgba(15,23,42,0.22);display:block;}" +
      ".vc-foot{padding:0.85rem 1.1rem;border-top:1px solid #E2E8F0;display:flex;gap:0.55rem;flex-wrap:wrap;}" +
      ".vc-foot button{flex:1 1 140px;}";
    document.head.appendChild(st);

    var m = document.createElement("div");
    m.id = "vocCardModal";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML =
      '<div class="vc-box">' +
        '<div class="vc-head"><h3>Tarjeta vocacional para compartir</h3><button type="button" class="vc-x" id="vcClose" aria-label="Cerrar">✕</button></div>' +
        '<div class="vc-ctrl">' +
          '<div class="vc-pills" role="group" aria-label="Formato">' +
            '<button type="button" class="vc-pill active" data-vfmt="9x16">Story 9:16</button>' +
            '<button type="button" class="vc-pill" data-vfmt="4x5">Post 4:5</button>' +
            '<button type="button" class="vc-pill" data-vfmt="1x1">Cuadrada 1:1</button>' +
          '</div>' +
          '<div class="vc-pills" role="group" aria-label="Estilo">' +
            '<button type="button" class="vc-pill active" data-vthm="dark">Noche</button>' +
            '<button type="button" class="vc-pill" data-vthm="light">Claro</button>' +
          '</div>' +
        '</div>' +
        '<div class="vc-prev"><img id="vcPreviewImg" alt="Vista previa de tarjeta vocacional Holland" /></div>' +
        '<div class="vc-foot">' +
          '<button type="button" id="vcShareBtn" class="btn">Compartir ahora</button>' +
          '<button type="button" id="vcDlBtn" class="btn btn-soft">Descargar PNG</button>' +
        '</div>' +
      '</div>';
    m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("open"); });
    document.body.appendChild(m);
    m.querySelector("#vcClose").onclick = function () { m.classList.remove("open"); };
    m.querySelectorAll("[data-vfmt]").forEach(function (b) {
      b.onclick = function () { vocCardState.format = b.getAttribute("data-vfmt"); refreshVocSharePreview(); };
    });
    m.querySelectorAll("[data-vthm]").forEach(function (b) {
      b.onclick = function () { vocCardState.theme = b.getAttribute("data-vthm"); refreshVocSharePreview(); };
    });
    m.querySelector("#vcShareBtn").onclick = function () { exportVocShareCard(true); };
    m.querySelector("#vcDlBtn").onclick = function () { exportVocShareCard(false); };
  }

  function refreshVocSharePreview() {
    var res = state.lastResult;
    var m = el("vocCardModal");
    if (!res || !m) return;
    m.querySelectorAll("[data-vfmt]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-vfmt") === vocCardState.format); });
    m.querySelectorAll("[data-vthm]").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-vthm") === vocCardState.theme); });
    lastVocShareCanvas = renderVocShareCanvas(res, vocCardState.format, vocCardState.theme);
    el("vcPreviewImg").src = lastVocShareCanvas.toDataURL("image/png");
  }

  function exportVocShareCard(useShare) {
    var cv = lastVocShareCanvas || renderVocShareCanvas(state.lastResult, vocCardState.format, vocCardState.theme);
    cv.toBlob(function (blob) {
      if (!blob) return;
      var fname = "BIVEC_Vocacional_Holland_" + vocCardState.format + ".png";
      if (useShare && navigator.share && navigator.canShare) {
        var file = new File([blob], fname, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({
            title: "Mi código vocacional de Holland · BIVEC Open Lab",
            text: "Mi código vocacional de Holland (" + (state.lastResult?.holland_code_3 || "RIASEC") + ") en BIVEC Open Lab · somosbivec.com/orientacion-vocacional/",
            files: [file]
          }).catch(function () {});
          return;
        }
      }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      showToast("Tarjeta PNG descargada (" + vocCardState.format.replace("x", ":") + ")");
    }, "image/png");
  }

  function openShareCard() {
    if (!state.lastResult) return;
    ensureVocShareModal();
    refreshVocSharePreview();
    el("vocCardModal").classList.add("open");
  }

  window.VocApp = {
    startQuiz: startQuiz,
    pauseQuiz: pauseQuiz,
    resetQuiz: resetQuiz,
    answer: answer,
    closeSpeedModal: closeSpeedModal,
    goBack: goBack,
    toggleQuizTheme: toggleQuizTheme,
    onConsentChange: onConsentChange,
    openConsentSheet: openConsentSheet,
    toggleClassroomMode: toggleClassroomMode,
    toggleModePanel: toggleModePanel,
    pickPurpose: pickPurpose,
    createQuickStudy: createQuickStudy,
    copyElemText: copyElemText,
    downloadIndividualDocx: downloadIndividualDocx,
    openShareCard: openShareCard,
    saveSelfToSuite: saveSelfToSuite,
    applyManualB5: applyManualB5,
    jumpToCombinedCreator: jumpToCombinedCreator,
    saveCurrentToClassroom: saveCurrentToClassroom,
    nextClassroomStudent: nextClassroomStudent,
    downloadClassroomZip: downloadClassroomZip,
    downloadParentalDocx: downloadParentalDocx,
    clearClassroomCohort: clearClassroomCohort,
    submitAdultOpenScience: submitAdultOpenScience
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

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
    { iso: "GQ", label: "Guinea Ecuatorial (Ref. OIT)" },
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
    extData: null,
    itemMode: "onet",
    trackFilter: "both",
    valuesMap: { est: null, aut: null, imp: null, inn: null },
    indecisionMap: { ind1: null, ind2: null, ind3: null, ind4: null },
    bf20Answers: {},
    bf20Result: null,
    enrichedMatches: null,
    lastTriage: null,
    classroomTriageFilter: "ALL",
    panelTriageFilter: "ALL",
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
    courseCode: "MI-CURSO",
    adultEdu: "",
    adultPgi: null,
    submissionId: "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
    studyMeta: null,
    consentTs: 0,
    consentVer: "",
    panelKey: "",
    panelData: null,
    panelMainTab: "summary",
    panelSearch: "",
    currentProtoId: 0,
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

  function getOpenAnsKey() {
    if (STUDY_CODE) return OPEN_ANS_KEY + "_study_" + STUDY_CODE;
    return OPEN_ANS_KEY + (state.itemMode === "bivec_beta" ? "_beta" : "");
  }

  function getActiveItems() {
    if (state.itemMode === "bivec_beta") {
      if (state.extData && state.extData.bivec_ip_30_beta && Array.isArray(state.extData.bivec_ip_30_beta.items)) {
        return state.extData.bivec_ip_30_beta.items;
      }
      return [];
    }
    return state.ipData ? state.ipData.items : [];
  }

  function setItemMode(mode) {
    var next = (mode === "bivec_beta") ? "bivec_beta" : "onet";
    if (next === "bivec_beta" && (!state.extData || !state.extData.bivec_ip_30_beta || !Array.isArray(state.extData.bivec_ip_30_beta.items))) {
      showToast("No se pudo cargar el banco BIVEC-IP-30 beta; manteniendo O*NET® Mini-IP.", true);
      next = "onet";
    }
    if (next === state.itemMode && el("vocModeBtnOnet")) {
      el("vocModeBtnOnet").classList.toggle("active", next === "onet");
      el("vocModeBtnOnet").setAttribute("aria-checked", next === "onet" ? "true" : "false");
      el("vocModeBtnBeta")?.classList.toggle("active", next === "bivec_beta");
      el("vocModeBtnBeta")?.setAttribute("aria-checked", next === "bivec_beta" ? "true" : "false");
      el("vocBetaBanner")?.classList.toggle("open", next === "bivec_beta");
      return;
    }
    state.itemMode = next;
    state.answers = new Array(30).fill(null);
    state.curIdx = 0;
    state.paradata = [];
    state.blurCounts = new Array(30).fill(0);
    loadOpenProgress();
    el("vocModeBtnOnet")?.classList.toggle("active", next === "onet");
    el("vocModeBtnOnet")?.setAttribute("aria-checked", next === "onet" ? "true" : "false");
    el("vocModeBtnBeta")?.classList.toggle("active", next === "bivec_beta");
    el("vocModeBtnBeta")?.setAttribute("aria-checked", next === "bivec_beta" ? "true" : "false");
    el("vocBetaBanner")?.classList.toggle("open", next === "bivec_beta");
    syncStartScreenState();
  }

  var LAST_REPORT_KEY = "bivec:voc_last_report_v1";

  function loadOpenProgress() {
    if (PANEL_CODE) return;
    try {
      var raw = JSON.parse(localStorage.getItem(getOpenAnsKey()) || sessionStorage.getItem(getOpenAnsKey()) || "null");
      if (raw && !Array.isArray(raw) && Array.isArray(raw.answers) && raw.answers.length === 30) {
        if (raw.ts && (Date.now() - Number(raw.ts)) >= 86400000) {
          localStorage.removeItem(getOpenAnsKey());
          sessionStorage.removeItem(getOpenAnsKey());
          return;
        }
        state.answers = raw.answers.map(function (v) { return (v >= 0 && v <= 4) ? Number(v) : null; });
        if (raw.subId) state.submissionId = String(raw.subId);
        if (raw.startedAt && Number.isFinite(Number(raw.startedAt))) state.startedAt = Number(raw.startedAt);
        if (Array.isArray(raw.paradata)) state.paradata = raw.paradata;
      } else if (Array.isArray(raw) && raw.length === 30) {
        state.answers = raw.map(function (v) { return (v >= 0 && v <= 4) ? Number(v) : null; });
      }
    } catch (e) {}
  }

  function saveOpenProgress() {
    if (PANEL_CODE) return;
    try {
      localStorage.setItem(getOpenAnsKey(), JSON.stringify({
        answers: state.answers,
        subId: state.submissionId,
        startedAt: state.startedAt || Date.now(),
        paradata: state.paradata || [],
        ts: Date.now()
      }));
    } catch (e) {}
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
      if (lbl) lbl.textContent = state.classroomMode ? "Iniciar evaluación de alumno" : "Empezar el test";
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
    syncThemeColorMeta();
  }

  var K_QTHEME = "bivec:quiz_theme";
  function syncThemeColorMeta() {
    var m = el("metaThemeColor");
    if (!m) return;
    if (!document.body.classList.contains("quiz-mode")) { m.content = "#142B47"; return; }
    m.content = document.body.classList.contains("quiz-night") ? "#12161F" : "#FFFFFF";
  }
  function applyQuizTheme(isNight) {
    document.body.classList.toggle("quiz-night", Boolean(isNight));
    var btn = el("quizThemeBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", isNight ? "true" : "false");
      btn.setAttribute("aria-label", isNight ? "Cambiar a modo papel cálido" : "Activar modo descanso visual nocturno");
      btn.title = isNight ? "Modo papel cálido" : "Modo noche / descanso visual";
    }
    syncThemeColorMeta();
  }
  function initQuizTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(K_QTHEME);
      if (!saved) {
        var leg = localStorage.getItem("bivec:quiz_night");
        if (leg === "1") saved = "night";
        else if (leg === "0") saved = "day";
      }
    } catch (e) {}
    var preferDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyQuizTheme(saved ? (saved === "night") : preferDark);
  }
  function toggleQuizTheme() {
    var night = !document.body.classList.contains("quiz-night");
    applyQuizTheme(night);
    try { localStorage.setItem(K_QTHEME, night ? "night" : "day"); localStorage.removeItem("bivec:quiz_night"); } catch (e) {}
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
      var isBeta = state.itemMode === "bivec_beta";
      window.BivecConsent.openFullSheet({
        title: st.title || (isBeta ? "Consentimiento informado · Orientación Vocacional (BIVEC-IP-30 v2.0-beta)" : "Consentimiento informado · Orientación Vocacional (Holland)"),
        institution: st.institution || "",
        purpose: st.purpose || "educacion",
        jurisdiction: st.jurisdiction || state.country || "INT",
        instrument_id: isBeta ? "bivec-ip30-beta-2.0" : "onet-mini-ip-es-1.0",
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
    // Consentimiento siempre explícito por el usuario/orientador (nunca auto-marcado)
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

  var vocQuizHistPushed = false;
  var vocReportHistPushed = false;
  var vocModalHistPushed = false;
  var vocHistIgn = false;

  function startQuiz() {
    if (!state.ipData) return;
    if (!getActiveItems().length) {
      showToast("No se cargaron los reactivos del banco seleccionado. Recarga la página.", true);
      return;
    }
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
    if (!vocQuizHistPushed) {
      try { history.pushState({ bvcVocQuiz: 1 }, ""); vocQuizHistPushed = true; } catch (e) {}
    }
    showView("view-quiz");
    renderCurrentQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pauseQuiz(fromPopState) {
    saveOpenProgress();
    if (vocQuizHistPushed) {
      vocQuizHistPushed = false;
      if (!fromPopState && history.state && history.state.bvcVocQuiz) {
        vocHistIgn = true;
        try { history.back(); } catch (e) { vocHistIgn = false; }
      }
    }
    showView("view-start");
    syncStartScreenState();
    if (!fromPopState) showToast("Avance guardado en este dispositivo");
  }

  function resetQuiz(skipConfirm) {
    if (!skipConfirm && (countAnswered() > 0 || state.lastResult)) {
      if (!window.confirm("¿Reiniciar la evaluación y borrar las respuestas actuales en pantalla?")) return;
    }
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
    state.valuesMap = { est: null, aut: null, imp: null, inn: null };
    state.indecisionMap = { ind1: null, ind2: null, ind3: null, ind4: null };
    state.bf20Answers = {};
    state.bf20Result = null;
    state.enrichedMatches = null;
    state.lastTriage = null;
    state.submissionId = "voc_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
    try {
      sessionStorage.removeItem(getOpenAnsKey());
      sessionStorage.removeItem(LAST_REPORT_KEY);
      localStorage.removeItem(getOpenAnsKey());
    } catch (e) {}
    showView("view-start");
    syncStartScreenState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentQuestion() {
    var items = getActiveItems();
    if (!items || !items.length) return;
    var item = items[state.curIdx];
    var curScore = state.answers[state.curIdx]; // 0..4 or null
    var curBtnVal = (curScore === null) ? null : (curScore + 1); // 1..5
    var answered = countAnswered();
    var pct = Math.round((answered / 30) * 100);

    if (el("topBar")) el("topBar").style.width = Math.max(3, pct) + "%";
    var _remV = Math.max(1, Math.ceil(((30 - state.curIdx - 1) * 5) / 60));
    if (el("headerCounter")) el("headerCounter").textContent = (state.curIdx + 1) + " / 30 · ~" + _remV + " min";
    if (el("qCounter")) el("qCounter").textContent = "Pregunta " + (state.curIdx + 1) + " de 30";
    if (el("qText")) el("qText").textContent = item.text_es;
    if (window.BivecAlto) window.BivecAlto(items.map(function (x) { return x.text_es; }));
    if (el("btnBack")) el("btnBack").disabled = (state.curIdx === 0);
    var smh = el("scaleMidHint");
    if (smh) smh.style.display = state.curIdx >= 3 ? "none" : "";
    var sh = el("swipeHint");
    if (sh) sh.style.opacity = state.curIdx > 0 ? "1" : "0";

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
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    var val0to4 = Math.max(0, Math.min(4, Number(btnVal1to5) - 1));
    var elapsed = recordTiming(state.curIdx, val0to4);
    state.answers[state.curIdx] = val0to4;

    document.querySelectorAll("#scaleRow .scale-opt").forEach(function (btn) {
      var v = Number(btn.getAttribute("data-v"));
      btn.classList.toggle("is-picked", v === btnVal1to5);
    });

    if (elapsed < 900) {
      state.fastStreak++;
      if (state.fastStreak >= 4 && state.speedNudgeCount < 2 && (state.curIdx - state.speedLastNudgeIdx) >= 10 && state.curIdx < 28) {
        setTimeout(saveOpenProgress, 0);
        openSpeedModal();
        return;
      }
    } else {
      state.fastStreak = 0;
    }

    state.cooling = true;
    var row = el("scaleRow");
    var qt = el("qText");
    if (row) row.classList.add("cooling");
    if (qt) qt.classList.add("fading");

    setTimeout(saveOpenProgress, 0);
    setTimeout(function () {
      advanceAfterAnswer();
      if (qt) qt.classList.remove("fading");
      setTimeout(function () {
        state.cooling = false;
        if (row) row.classList.remove("cooling");
      }, 240);
    }, 180);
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
    var isBeta = state.itemMode === "bivec_beta";

    return {
      instrument_id: isBeta ? "bivec-ip30-beta-2.0" : state.ipData.instrument_id,
      item_mode: state.itemMode,
      scores: scores,
      ranked_areas: rankedAreas,
      holland_code_3: flatProfile ? "INDIFERENCIADO" : ranked.slice(0, 3).join(""),
      primary_area: primary,
      differentiation_spread: spread,
      flat_profile: flatProfile,
      duration_sec: durationSec || 90,
      big5_friction_diagnostics: buildBigFiveDiagnostics(ranked, useB5T, useB5On),
      top_career_matches: matches,
      usdol_attribution: isBeta ? "" : state.ipData.license.required_attribution_es,
      usdol_license_url: isBeta ? "https://creativecommons.org/licenses/by/4.0/" : state.ipData.license.url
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
      try {
        sessionStorage.removeItem(getOpenAnsKey());
        localStorage.removeItem(getOpenAnsKey());
        sessionStorage.setItem(LAST_REPORT_KEY, JSON.stringify({
          answers: state.answers.slice(),
          duration_sec: dur,
          itemMode: state.itemMode,
          country: state.country,
          ts: Date.now()
        }));
      } catch (e) {}
    }
    if (STUDY_CODE) {
      submitStudyParticipantProtocol();
      return;
    }
    renderReportView(false);
  }

  function renderHexagonSvg(scores) {
    var cx = 190, cy = 148, rMax = 82;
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

    return '<svg viewBox="0 0 380 296" width="380" height="296" role="img" aria-label="Hexágono de intereses vocacionales de Holland" style="max-width:100%;height:auto;display:block;margin:0 auto;">'
      + rings + axes
      + '<polygon points="' + dataPts + '" fill="rgba(15,118,110,0.22)" stroke="#0F766E" stroke-width="2.2"/>'
      + dots + '</svg>';
  }

  function renderReportView(skipScroll) {
    if (!state.lastResult) return;
    showView("view-report");
    tab(skipScroll ? (state.vtab || "r") : "r");
    var res = state.lastResult;
    var srcMeta = state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT;

    var saveBtn = el("btnSaveSelfAcct");
    var retakeBtn = el("btnRetakeReport");
    var backBtn = el("repBackPanelBtn");
    var repTopBar = el("vocRepTopBar");
    var repIndAttach = el("vocRepIndAttachRow");

    if (state.viewingPanelProto) {
      if (saveBtn) saveBtn.style.display = "none";
      if (retakeBtn) retakeBtn.style.display = "none";
      if (repTopBar) repTopBar.style.display = "flex";
      var isInd = /^IND-/i.test(PANEL_CODE);
      if (backBtn) {
        backBtn.style.display = "inline-flex";
        backBtn.textContent = isInd ? "← Mis evaluaciones" : "← Volver al panel grupal";
        backBtn.href = isInd ? "../app/" : "#";
        backBtn.onclick = function (e) {
          if (!isInd) {
            e.preventDefault();
            state.viewingPanelProto = false;
            renderPanelDashboard();
          }
        };
      }
      if (repIndAttach) {
        var hasPartnerBat = Boolean(state.panelData && state.panelData.battery && state.panelData.battery.partner_code);
        repIndAttach.style.display = (isInd && !hasPartnerBat) ? "flex" : "none";
      }
    } else {
      if (repTopBar) repTopBar.style.display = "none";
      if (repIndAttach) repIndAttach.style.display = "none";
      if (backBtn) backBtn.style.display = "none";
      if (retakeBtn) retakeBtn.style.display = STUDY_CODE ? "none" : "inline-flex";
      if (saveBtn) saveBtn.style.display = (STUDY_CODE || state.classroomMode || res.item_mode === "bivec_beta") ? "none" : "inline-flex";
    }

    el("vocResCode").textContent = res.flat_profile ? "Sin preferencia clara" : res.holland_code_3;
    el("vocResCode").style.cssText = res.flat_profile ? "font-size:1.35rem;letter-spacing:-.01em;line-height:1.25" : "";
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
        : (state.bf20Result ? "✓ Módulo breve BF-ES-20 activo" : "");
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

    // Strict Dual-Mode isolation on Report Header, Banner & Footer
    var isBeta = res.item_mode === "bivec_beta";
    el("vocReportBetaBanner")?.classList.toggle("open", isBeta);
    if (el("repMetaLine")) {
      el("repMetaLine").textContent = isBeta
        ? "BIVEC-IP-30 v2.0-beta (30 actividades 2026 · FASE DE CALIBRACIÓN · CC BY 4.0)"
        : "O*NET® Mini Interest Profiler (30 actividades)";
    }
    if (el("vocRepFoot")) {
      el("vocRepFoot").innerHTML = isBeta
        ? '<strong>Nota técnica y licencia abierta (BIVEC-IP-30 v2.0-beta):</strong> Banco exploratorio original de BIVEC Open Lab bajo licencia <strong>CC BY 4.0 / CC0 1.0</strong>. <strong>[FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS]</strong>. No hereda propiedades psicométricas ni atribución de O*NET® Mini-IP. Los puntajes (0 a 20 por área) son orientativos y deben integrarse con entrevista vocacional.'
        : '<strong>Nota técnica y atribución oficial:</strong> Incluye información de las <em>O*NET® Career Exploration Tools</em> (USDOL/ETA) bajo O*NET Tools Developer License (ítems en español bajo CC BY-ND 4.0). Las extensiones v2.0 (Valores, Indecisión, BF-ES-20 CC0, rutas duales Universidad/FP y Horizonte IA OIT) son desarrollos abiertos de BIVEC Open Lab no avalados por USDOL/ETA. Cita APA 7: Imbaquingo Castro, J. A. (2026). <em>Manual Técnico BIVEC-MT-03</em>. BIVEC Open Lab.';
    }

    // Recompute v2.0 Enrichment (Integrated Fit + DECE Triage) & render interactive enricher + dual careers
    recomputeV2Enrichment();
    renderV2EnricherControls();
    renderTriageAndCareers(srcMeta);

    var classBox = el("vocClassroomSaveBox");
    if (classBox) classBox.style.display = (state.classroomMode && !STUDY_CODE && !state.viewingPanelProto) ? "block" : "none";

    var adultBox = el("vocAdultOpenScienceBox");
    if (adultBox) adultBox.style.display = (state.classroomMode || STUDY_CODE || state.viewingPanelProto || isBeta) ? "none" : "block";

    var vocCmpAnchor = el("vocBarsSlot");
    if (window.BivecProfileCompare && vocCmpAnchor && !STUDY_CODE && !state.viewingPanelProto && !state.classroomMode) {
      var vocCmpSlot = el("vocProfileCmpSlot");
      if (!vocCmpSlot) {
        vocCmpSlot = document.createElement("div");
        vocCmpSlot.id = "vocProfileCmpSlot";
        vocCmpAnchor.parentNode.insertBefore(vocCmpSlot, vocCmpAnchor.nextSibling);
      }
      var rMap = {};
      (res.ranked_areas || []).forEach(function (a) { rMap[a.code] = a; });
      var rOrd = ["R", "I", "A", "S", "E", "C"];
      window.BivecProfileCompare.mountResultWidget(vocCmpSlot, {
        testKey: "riasec",
        lang: "es",
        title: "Orientación Vocacional Holland (RIASEC)",
        primaryMetric: res.flat_profile ? "Exploración amplia" : ("Código " + res.holland_code_3),
        normNote: "O*NET Mini Interest Profiler (30 actividades) · BIVEC Open Lab",
        scores: rOrd.map(function (c) { return Math.round(((rMap[c] ? rMap[c].score : 0) / 20) * 100); }),
        labels: rOrd.map(function (c) { return rMap[c] ? rMap[c].name_es : c; })
      });
    }

    if (!skipScroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function recomputeV2Enrichment() {
    if (!state.lastResult || !window.BivecVocV2) return;
    var res = state.lastResult;
    state.bf20Result = window.BivecVocV2.scoreBfEs20(state.bf20Answers, state.extData);
    var b5Norm = null;
    if (state.big5Enabled) b5Norm = window.BivecVocV2.big5TToNorm(state.big5T);
    else if (state.bf20Result) b5Norm = state.bf20Result.norm;

    state.enrichedMatches = window.BivecVocV2.computeIntegratedMatches(
      res.top_career_matches,
      state.extData,
      { flatProfile: res.flat_profile, valuesMap: state.valuesMap, b5Norm: b5Norm }
    );
    state.lastTriage = window.BivecVocV2.computeDeceTriage({
      scores: res.scores,
      rankedCodes: res.ranked_areas.map(function (a) { return a.code; }),
      indecision: state.indecisionMap,
      matches: state.enrichedMatches,
      answers: state.answers,
      durationSec: res.duration_sec,
      bf20: state.bf20Result,
      big5T: state.big5T,
      big5Enabled: state.big5Enabled
    });
  }

  function renderV2EnricherControls() {
    if (!state.extData) return;
    var vSlot = el("vocValuesSlot");
    if (vSlot && Array.isArray(state.extData.work_values_4)) {
      vSlot.innerHTML = state.extData.work_values_4.map(function (v) {
        var cur = state.valuesMap[v.id];
        var dots = [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" class="voc-v2-dot' + (cur === n ? ' active' : '') + '" onclick="window.VocApp&&window.VocApp.setV2Value(\'' + v.id + '\',' + n + ')" aria-label="' + esc(v.label) + ' ' + n + '">' + n + '</button>';
        }).join("");
        return '<div class="voc-v2-likert-row"><div class="voc-v2-likert-txt"><strong>' + esc(v.label) + '</strong><small>' + esc(v.desc || v.question_es || "") + '</small></div><div class="voc-v2-scale">' + dots + '</div></div>';
      }).join("");
    }
    var iSlot = el("vocIndecisionSlot");
    var indList = state.extData.indecision_cddq_4 || state.extData.indecision_4;
    if (iSlot && Array.isArray(indList)) {
      iSlot.innerHTML = indList.map(function (q) {
        var cur = state.indecisionMap[q.id];
        var dots = [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" class="voc-v2-dot' + (cur === n ? ' active' : '') + '" onclick="window.VocApp&&window.VocApp.setV2Indecision(\'' + q.id + '\',' + n + ')" aria-label="' + esc(q.label || q.tag || q.id) + ' ' + n + '">' + n + '</button>';
        }).join("");
        return '<div class="voc-v2-likert-row"><div class="voc-v2-likert-txt"><strong>' + esc(q.label || q.tag || q.id) + '</strong><small>' + esc(q.text_es) + '</small></div><div class="voc-v2-scale">' + dots + '</div></div>';
      }).join("");
    }
    var bfSlot = el("vocBf20Slot");
    if (bfSlot && state.extData.bf_es_20 && Array.isArray(state.extData.bf_es_20.items)) {
      var ansCnt = Object.keys(state.bf20Answers).length;
      if (el("vocBf20CountLbl")) el("vocBf20CountLbl").textContent = ansCnt + " / 20";
      bfSlot.innerHTML = state.extData.bf_es_20.items.map(function (it, idx) {
        var cur = state.bf20Answers[it.bf_id];
        var dots = [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" class="voc-v2-dot' + (cur === n ? ' active' : '') + '" onclick="window.VocApp&&window.VocApp.setV2Bf20(\'' + it.bf_id + '\',' + n + ')">' + n + '</button>';
        }).join("");
        return '<div class="voc-v2-likert-row"><div class="voc-v2-likert-txt">' + (idx + 1) + '. ' + esc(it.text_es) + '</div><div class="voc-v2-scale">' + dots + '</div></div>';
      }).join("");
      var sumEl = el("vocBf20Summary");
      if (sumEl) {
        if (state.bf20Result) {
          var m = state.bf20Result.means;
          sumEl.textContent = "✓ BF-ES-20 integrado (escala directa 1–5): O=" + m.O + " · C=" + m.C + " · E=" + m.E + " · A=" + m.A + " · N=" + m.N + (state.big5Enabled ? " (se prioriza BF-ES-120 completo vinculado)" : "");
        } else {
          sumEl.textContent = ansCnt > 0 ? ("Responde al menos 3 ítems por dominio para activar el ajuste Big Five (" + ansCnt + " de 20 completados).") : "";
        }
      }
    }
  }

  function renderTriageAndCareers(srcMeta) {
    if (!state.lastResult) return;
    var res = state.lastResult;
    var matches = state.enrichedMatches || res.top_career_matches || [];
    var tri = state.lastTriage;
    srcMeta = srcMeta || (state.cwData && (state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT));

    // 1. DECE Triage Card
    var tCard = el("vocDeceTriageCard");
    if (tCard && tri) {
      tCard.className = "rep-card voc-triage-card tri-" + tri.level;
      var tBadge = el("vocTriageBadge");
      if (tBadge) {
        tBadge.className = "voc-triage-pill " + tri.level;
        tBadge.textContent = tri.badge;
      }
      var st = tri.structure;
      var strip = el("vocStructStrip");
      if (strip) {
        strip.innerHTML =
          '<div class="voc-struct-cell"><small>Diferenciación (D)</small><strong>' + st.differentiation + ' pts <span style="font-weight:400;font-size:0.75rem;color:var(--muted);">(Iachan ' + String(st.iachan_d).replace(".", ",") + ')</span></strong></div>'
          + '<div class="voc-struct-cell"><small>Consistencia hexagonal</small><strong>' + (st.consistency === 3 ? "Alta (3/3)" : (st.consistency === 2 ? "Media (2/3)" : "Baja (1/3)")) + '</strong></div>'
          + '<div class="voc-struct-cell"><small>Elevación media</small><strong>' + String(st.elevation_mean).replace(".", ",") + ' / 20</strong></div>'
          + '<div class="voc-struct-cell"><small>Indecisión / Tensión</small><strong>' + (tri.indecision_sum != null ? ("I_ind " + tri.indecision_sum + "/20") : "Opcional") + (tri.delta_vi != null ? (" · Δ_VI " + tri.delta_vi.toFixed(2).replace(".", ",")) : "") + '</strong></div>';
      }
      if (el("vocTriageReasons")) {
        el("vocTriageReasons").innerHTML = tri.reasons.map(function (r) { return '<div>• ' + esc(r) + '</div>'; }).join("");
      }
      if (el("vocTriageAction")) {
        el("vocTriageAction").innerHTML = '<strong>Siguiente paso recomendado:</strong> ' + esc(tri.action);
      }
    }

    // 2. Formula Transparency Banner
    var fLbl = (matches[0] && matches[0].formula_label) ? matches[0].formula_label : "100 % RIASEC puro";
    if (el("vocV2FormulaChip")) el("vocV2FormulaChip").textContent = fLbl;
    if (el("vocFitFormulaBanner")) {
      el("vocFitFormulaBanner").innerHTML = (matches[0] && matches[0].has_integrated)
        ? '<strong>Fórmula abierta activa:</strong> <code>' + esc(fLbl) + '</code>. Cada tarjeta muestra lado a lado el <strong>Ajuste Integral v2.0</strong> y el <strong>Ajuste Puro RIASEC</strong> para transparencia total.'
        : '<strong>Fórmula abierta activa:</strong> <code>100 % RIASEC puro</code>. Completa opcionalmente los 4 Valores Laborales o el módulo BF-ES-20 arriba para activar el ajuste compuesto <code>0,60·RIASEC + 0,25·Valores + 0,15·Big Five</code>.';
    }

    // 3. Labor Source & Verified Live Official Country Portals
    var ncHtml = state.country === "CL"
      ? '<div class="voc-nc-banner">Aviso licencia Chile: Datos de MINEDUC SIES / MiFuturo.cl bajo CC BY-NC mostrados únicamente en esta consulta gratuita (se omiten automáticamente en reportes comerciales).</div>'
      : '';
    var srcHtml = srcMeta
      ? '<div class="voc-src-banner"><strong>Fuente laboral (' + esc(srcMeta.country) + '):</strong> ' + esc((srcMeta.coverage_badge_es ? (srcMeta.coverage_badge_es + " · ") : "") + srcMeta.source_name) + ' (' + esc(srcMeta.reference_year) + '). ' + esc(srcMeta.caveat) + ' <a href="' + esc(srcMeta.source_url) + '" target="_blank" rel="noopener noreferrer">Ver fuente oficial ↗</a></div>'
      : '';
    if (el("vocLaborMeta")) el("vocLaborMeta").innerHTML = ncHtml + srcHtml;

    var portBox = el("vocOfficialPortalsBox");
    if (portBox && state.extData && state.extData.official_portals) {
      var isBetaRep = res.item_mode === "bivec_beta";
      var rawPlist = state.extData.official_portals[state.country] || state.extData.official_portals.INT || [];
      var plist = isBetaRep
        ? rawPlist.filter(function (p) { return !/o\*net|miproximopaso\.org/i.test((p.name || "") + " " + (p.url || "")); })
        : rawPlist;
      portBox.innerHTML = plist.length
        ? '<div style="margin-top:0.6rem;font-size:0.78rem;color:var(--muted);"><strong>Portales públicos oficiales verificados (' + esc(state.country) + '):</strong><div class="voc-portal-chips">'
          + plist.map(function (p) {
              return '<a class="voc-portal-chip" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.name) + ' ↗</a>';
            }).join("")
          + '</div></div>'
        : "";
    }

    // 4. Dual University + Técnico Superior / FP Career Cards + 3-Tier AI Complementarity
    var showUniv = state.trackFilter === "both" || state.trackFilter === "univ";
    var showFp = state.trackFilter === "both" || state.trackFilter === "fp";

    if (el("vocCareersGrid")) {
      el("vocCareersGrid").innerHTML = matches.slice(0, 6).map(function (m, idx) {
        var lm = (m.labor_markets && (m.labor_markets[state.country] || m.labor_markets.INT)) || {};
        var isBeta = res.item_mode === "bivec_beta";
        var roles = (m.onet_anchors || []).slice(0, 3).map(function (a) { return a.title_es; }).join(", ");
        var fitHtml = m.has_integrated
          ? '<div class="voc-fit-badges"><span class="voc-c-rank">#' + (idx + 1) + ' · Integral ' + m.fit_total_pct + ' %</span><span class="voc-fit-pure">RIASEC puro ' + m.fit_riasec_pct + ' %</span></div>'
          : '<span class="voc-c-rank">#' + (idx + 1) + ' · ' + m.fit_pct + ' % afinidad</span>';

        var univHtml = (showUniv && m.university_tracks && m.university_tracks.length)
          ? '<div class="voc-route-block"><strong>Ruta Universitaria (4–6 años)</strong>' + esc(m.university_tracks.join(" · ")) + '</div>'
          : "";
        var fpHtml = (showFp && m.fp_technical_tracks && m.fp_technical_tracks.length)
          ? '<div class="voc-route-block fp"><strong>Ruta Técnico Superior / FP (2–3 años)</strong>' + esc(m.fp_technical_tracks.join(" · ")) + '</div>'
          : "";
        var aiHtml = (m.ai_tier_obj)
          ? '<div style="margin-top:0.15rem;"><span class="voc-ai-pill ' + esc(m.ai_tier) + '">' + esc(m.ai_tier_obj.badge || m.ai_tier_obj.short) + '</span>'
            + '<p class="voc-c-sub" style="margin-top:0.28rem;">' + esc(m.ai_note_es || m.ai_tier_obj.detail || "") + '</p></div>'
          : "";

        return '<article class="voc-c-card">'
          + '<div class="voc-c-head">' + fitHtml + '<span class="voc-c-code">' + esc(m.riasec_primary) + ' · CINE-F ' + esc(m.cine_f_2013) + '</span></div>'
          + '<h4>' + esc(m.name_es) + '</h4>'
          + univHtml + fpHtml + aiHtml
          + '<div class="voc-c-kpis">'
          + '<div><small>Referencia salarial (' + esc(state.country) + ')</small><strong>' + esc(lm.salary_display || "Ver fuente oficial") + '</strong></div>'
          + '<div><small>Empleabilidad / demanda</small><strong>' + esc(lm.employability || "Demanda formal") + '</strong></div>'
          + '</div>'
          + (!isBeta && roles ? '<p class="voc-c-sub"><strong>Roles O*NET®:</strong> ' + esc(roles) + ' (' + esc(m.job_zone_range) + ')</p>' : '')
          + '<p class="voc-c-sub"><strong>Clave Big Five:</strong> ' + esc(m.big5_synergy) + '</p>'
          + '</article>';
      }).join("");
    }
  }

  function setV2Value(key, val) {
    state.valuesMap[key] = (state.valuesMap[key] === val) ? null : val;
    recomputeV2Enrichment();
    renderV2EnricherControls();
    renderTriageAndCareers();
  }

  function setV2Indecision(key, val) {
    state.indecisionMap[key] = (state.indecisionMap[key] === val) ? null : val;
    recomputeV2Enrichment();
    renderV2EnricherControls();
    renderTriageAndCareers();
  }

  function setV2Bf20(bfId, val) {
    if (state.bf20Answers[bfId] === val) delete state.bf20Answers[bfId];
    else state.bf20Answers[bfId] = val;
    recomputeV2Enrichment();
    renderV2EnricherControls();
    renderTriageAndCareers();
  }

  function setTrackFilter(mode, btn) {
    state.trackFilter = mode || "both";
    document.querySelectorAll("#vocTrackFilterRow .pill-btn").forEach(function (b) {
      b.classList.toggle("active", b === btn || b.getAttribute("data-track") === state.trackFilter);
    });
    renderTriageAndCareers();
  }

  function downloadParentSummary(recIdx) {
    if (!window.BivecVocV2) return;
    var rec = (typeof recIdx === "number" && state.classroomRecords[recIdx]) ? state.classroomRecords[recIdx] : null;
    var res = rec ? rec.result : state.lastResult;
    if (!res) return;
    var portals = (state.extData && state.extData.official_portals && (state.extData.official_portals[state.country] || state.extData.official_portals.INT)) || [];
    window.BivecVocV2.downloadParentSummaryDocx({
      pro: isCurrentAccountPaid, alPagar: function () { openVocPaywall("report_edit"); }, aviso: showToast, country: state.country,
      result: res,
      enrichedMatches: rec ? (rec.enrichedMatches || res.top_career_matches) : (state.enrichedMatches || res.top_career_matches),
      triage: rec ? rec.triage : state.lastTriage,
      valuesMap: rec ? rec.valuesMap : state.valuesMap,
      extData: state.extData,
      portals: portals,
      itemMode: rec ? (rec.itemMode || res.item_mode || "onet") : (res.item_mode || state.itemMode),
      alias: rec ? rec.alias : (el("vocAliasInp")?.value || "Estudiante (0 PII)"),
      orgName: el("vocOrgNameInp")?.value || ""
    });
  }

  function downloadDeceScript(recIdx) {
    if (!window.BivecVocV2) return;
    var rec = (typeof recIdx === "number" && state.classroomRecords[recIdx]) ? state.classroomRecords[recIdx] : null;
    var res = rec ? rec.result : state.lastResult;
    if (!res) return;
    window.BivecVocV2.downloadDeceInterviewScriptDocx({
      pro: isCurrentAccountPaid, alPagar: function () { openVocPaywall("report_edit"); }, aviso: showToast, country: state.country,
      result: res,
      enrichedMatches: rec ? (rec.enrichedMatches || res.top_career_matches) : (state.enrichedMatches || res.top_career_matches),
      triage: rec ? rec.triage : state.lastTriage,
      itemMode: rec ? (rec.itemMode || res.item_mode || "onet") : (res.item_mode || state.itemMode),
      alias: rec ? rec.alias : (el("vocAliasInp")?.value || "Estudiante (0 PII)"),
      orgName: el("vocOrgNameInp")?.value || "",
      counselorName: el("vocCounselorInp")?.value || ""
    });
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

  function isCurrentAccountPaid() {
    try {
      var st = (state.panelData && state.panelData.study) || {};
      var ws = (state.panelData && state.panelData.workspace_defaults) || {};
      var ent = (state.panelData && state.panelData.entitlements) || {};
      if (ent.zip_bulk || st.tier === "pro" || st.tier === "study_pass" || ws.plan === "pro") return true;
      var rd = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}");
      return rd && rd.plan === "pro";
    } catch (e) { return false; }
  }

  // PDF y Word: el informe común de BIVEC (shared/bivec-informe.js), con la línea del Big Five.
  function modeloInforme() {
    var r = state.lastResult, src = (state.cwData && (state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT)) || {}, pro = isCurrentAccountPaid();
    var L = (state.enrichedMatches && state.enrichedMatches.length ? state.enrichedMatches : r.top_career_matches || []).slice(0, 6);
    return window.BivecInforme.modelos.voc({
      areas: r.ranked_areas, holland: r.holland_code_3, plano: r.flat_profile, beta: (r.item_mode || state.itemMode) === "bivec_beta", atrib: r.usdol_attribution,
      carreras: L.map(function (m) {
        var lm = (m.labor_markets && (m.labor_markets[state.country] || m.labor_markets.INT)) || {}, no = lm.license_nc && pro;
        return { n: m.name_es, af: m.has_integrated ? m.fit_total_pct : m.fit_pct, uni: (m.university_tracks || []).slice(0, 3).join(", "), tec: (m.fp_technical_tracks || []).slice(0, 2).join(", "), sal: no ? "Consultar mifuturo.cl" : (lm.salary_display || "—") };
      }),
      fuente: src.source_name ? "Referencia salarial: " + src.source_name + " (" + src.reference_year + ")." : "",
      nombre: el("vocAliasInp")?.value || "", evaluador: el("vocCounselorInp")?.value || "", centro: el("vocOrgNameInp")?.value || "", fecha: new Date().toLocaleDateString("es-EC"), pais: state.country
    });
  }
  async function descargarExcel(b) {
    if (!state.lastResult || !window.BivecInforme) return; b.disabled = true;
    try { var m = modeloInforme(), it = getActiveItems() || [];
      if (it.length === 30 && state.answers.every(function (v) { return v != null; })) m.respuestas = [["Ítem", "Actividad", "Respuesta (1 a 5)"]].concat(it.map(function (x, i) { return [i + 1, x.text_es, state.answers[i] + 1]; }));
      await window.BivecInforme.excel(m); showToast("Excel descargado."); } catch (e) { showToast("No se pudo generar el Excel. Revisa tu conexión.", true); }
    b.disabled = false;
  }
  function downloadIndividualDocx() {
    if (!state.lastResult || !window.BivecInforme) return;
    window.BivecInforme.abrir(modeloInforme(), { directo: 1, pro: isCurrentAccountPaid, alPagar: function () { openVocPaywall("report_edit"); }, aviso: showToast });
  }
  async function downloadPdf(btn) {
    if (!state.lastResult || !window.BivecInforme) return;
    var t = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = "Preparando..."; }
    try { if (await window.BivecInforme.pdf(modeloInforme(), { pro: isCurrentAccountPaid(), alPagar: function () { openVocPaywall("report_edit"); } })) showToast("PDF descargado."); } catch (e) { showToast(e.message || "No se pudo generar el PDF.", true); }
    if (btn) { btn.disabled = false; btn.textContent = t; }
  }
  /** Las tres partes del informe en pantalla: resumen, carreras y profundizar. */
  function tab(k) {
    state.vtab = k;
    document.querySelectorAll("#view-report [data-vt]").forEach(function (x) { x.classList.toggle("inf-no", x.dataset.vt !== k); });
    document.querySelectorAll("#view-report [data-vtab]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.vtab === k)); });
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
            consent_accepted: Boolean(el("chkConsent") && el("chkConsent").checked),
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
          btn.textContent = isOne ? "Crear enlace" : "Crear grupo y enlace";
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
    if (nextInst === "cbi-19-es-1.0") {
      if (DIRECT_MODE) q.push("directo=1");
      return "/test-burnout-cbi/?" + q.join("&");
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
    if (el("vocBankSelectorBox")) el("vocBankSelectorBox").style.display = "none";
    if (el("vocBetaBanner")) el("vocBetaBanner").classList.remove("open");
    state.itemMode = "onet";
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
    var demoWrap = el("inviteDemoWrap");
    if (demoWrap) demoWrap.style.display = "block";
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
      if (batCons && batCons.ts && (!batCons.at || (Date.now() - Number(batCons.at)) < 3600000)) {
        if (el("chkConsent")) el("chkConsent").checked = true;
        state.consentTs = batCons.ts;
        state.consentVer = batCons.ver || "";
        inheritedConsent = true;
      }
    } catch (e) {}

    // DIRECT_MODE muestra la pantalla inicial con la casilla de consentimiento desmarcada por cumplimiento RGPD/LOPDP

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

        if (inheritedConsent) {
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

    var invAgeRaw = parseInt(el("inviteAgeInp")?.value || "", 10);
    var invAge = (Number.isInteger(invAgeRaw) && invAgeRaw >= 12 && invAgeRaw <= 99) ? invAgeRaw : undefined;
    var invSex = el("inviteSexSel")?.value || "N";
    var invEdu = el("inviteEduSel")?.value || undefined;
    var hasValsMap = Object.values(state.valuesMap || {}).some(function (v) { return v != null; });
    var hasIndMap = Object.values(state.indecisionMap || {}).some(function (v) { return v != null; });
    var hasBf20Means = Boolean(state.bf20Result && state.bf20Result.means);

    var payload = {
      instrument_version: "onet-mini-ip-es-1.0",
      responses_30: state.answers.join(""),
      study_code: STUDY_CODE,
      submission_id: state.submissionId,
      participant_code: label === "Anónimo" ? "" : label.slice(0, 32),
      country_iso: state.country,
      age_yr: invAge,
      adult_attested: invAge != null ? (invAge >= 18) : undefined,
      sex_code: invSex,
      edu_isced: invEdu,
      education_level: invEdu,
      item_mode: state.itemMode || "onet",
      values_map: hasValsMap ? state.valuesMap : undefined,
      indecision_map: hasIndMap ? state.indecisionMap : undefined,
      bf20_means: hasBf20Means ? state.bf20Result.means : undefined,
      battery_session_id: getBivecBatterySid() || undefined,
      duration_sec: state.lastResult.duration_sec,
      rt_median_ms: rtMed,
      rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
      consent_accepted: Boolean(el("chkConsent") && el("chkConsent").checked),
      consent_ver: state.consentVer || ("2.0-" + jur),
      consent_ts: state.consentTs || Math.floor(Date.now() / 1000),
      norm_consent: false,
      consent_hf: false,
      paradata_v1: buildParadataV1Payload({
        education_level: invEdu,
        item_mode: state.itemMode || "onet"
      })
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
          : ((state.studyMeta && state.studyMeta.next_instrument_id === "cbi-19-es-1.0")
              ? "Test de Burnout Laboral CBI-19 (3 min)"
              : "Segundo cuestionario vinculado (2 a 3 min)");
        try { localStorage.removeItem(getOpenAnsKey()); } catch (e) {}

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
        var isAcadVoc = !hasDirectOwner && !nextUrl && /^(investigaci|tesis|educaci|academ|docenc)/i.test(String((state.studyMeta && state.studyMeta.purpose) || ""));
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
          + '</div>'
          + (isAcadVoc ? '<p style="margin:0.95rem 0 0;padding-top:0.75rem;border-top:1px solid var(--line);font-size:0.78rem;color:var(--muted);text-align:center;">¿Harás tu tesis pronto? Aplica tests validados gratis y baja tablas Word APA 7 en <a href="../tesis/" style="color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;">somosbivec.com/tesis →</a></p>' : '')
          + '</div>';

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
  // ?panel=CODE EVALUATOR PANEL (1:1 PARITY WITH BIG FIVE & PHQ/GAD)
  // =========================================================================
  function partnerBaseFor(instId) {
    if (window.BivecPanelPartner) return window.BivecPanelPartner.meta(instId).base;
    if (instId === "bf-es-1.3") return "/test-big-five-es/";
    if (instId === "onet-mini-ip-es-1.0") return "/test-orientacion-vocacional/";
    if (instId === "cbi-19-es-1.0") return "/test-burnout-cbi/";
    return "/test-phq-gad-es/";
  }
  function partnerLabelFor(instId) {
    if (window.BivecPanelPartner) return window.BivecPanelPartner.meta(instId).short;
    if (instId === "bf-es-1.3") return "Big Five";
    if (instId === "onet-mini-ip-es-1.0") return "Orientación Vocacional";
    if (instId === "cbi-19-es-1.0") return "Burnout CBI-19";
    return "Depresión / Ansiedad";
  }
  function partnerTagFor(instId) {
    if (window.BivecPanelPartner) return window.BivecPanelPartner.meta(instId).tag;
    if (instId === "bf-es-1.3") return "BF-ES";
    if (instId === "cbi-19-es-1.0") return "CBI-19";
    return "PHQ/GAD";
  }
  function isVocPanelPro(data) {
    var d = data || state.panelData || {};
    var st = d.study || {};
    var ws = d.workspace_defaults || {};
    var ent = d.entitlements || {};
    return Boolean(ent.custom_logo || ent.zip_bulk || st.tier === "pro" || st.tier === "study_pass" || ws.plan === "pro");
  }
  function openVocPaywall(trigger) {
    if (!window.BivecPaywall || typeof window.BivecPaywall.open !== "function") {
      showToast("Cargando opciones de ampliación...", true);
      return;
    }
    var d = state.panelData || {};
    var st = d.study || {};
    var k = d.kpi || {};
    var ws = d.workspace_defaults || {};
    var bc = d.billing_context || {};
    var tok = state.panelKey || getSessionToken() || "";
    window.BivecPaywall.open({
      trigger: trigger || "study_cap",
      studyCode: PANEL_CODE || st.code || "",
      studyTitle: st.title || "",
      totalN: Number(k.total_n || 0),
      maxRows: Number(st.max_export_rows || 200),
      workspaceId: bc.workspace_id || st.workspace_id || "",
      workspaceName: bc.workspace_name || ws.clinic || "Mi espacio",
      workspacePlan: ws.plan || (isVocPanelPro(d) ? "pro" : "free"),
      userEmail: bc.email || bc.user_email || "",
      authToken: tok,
      onUnlocked: function () {
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}
        loadEvaluatorPanel({ silent: true, userTriggered: true });
      }
    });
  }
  function openAttachPartner() {
    if (!PANEL_CODE || !window.BivecPanelPartner) return;
    var d = state.panelData || {};
    var k = d.kpi || {};
    var tok = state.panelKey || getSessionToken() || "";
    var isIndNow = /^IND-/i.test(PANEL_CODE);
    var pid = (el("vocAliasInp")?.value || "").trim() || PANEL_CODE.replace(/^IND-/i, "");
    window.BivecPanelPartner.openAttachModal({
      currentInstrumentId: "onet-mini-ip-es-1.0",
      studyCode: PANEL_CODE,
      authToken: tok,
      apiBase: API_BASE,
      isCompleted: Boolean(isIndNow && (state.viewingPanelProto || (k.total_n || 0) > 0)),
      isGroup: !isIndNow,
      isPro: isVocPanelPro(d),
      onProRequired: function () { openVocPaywall("study_cap"); },
      participantCode: pid,
      onToast: showToast,
      onAttached: function () {
        loadEvaluatorPanel({ silent: true });
        if (state.viewingPanelProto && state.currentProtoId) openPanelProtocol(state.currentProtoId);
      }
    });
  }
  function openConsentAnexo() {
    var d = state.panelData || {};
    var st = d.study || {};
    var kpi = d.kpi || {};
    if (window.BivecConsent && window.BivecConsent.openAnexoModal) {
      window.BivecConsent.openAnexoModal({
        study: st, consentAudit: d.consent_audit || {}, kpi: kpi, battery: d.battery || null,
        clinic: st.institution || "", evaluator: st.report_evaluator || "",
        totalN: kpi.total_n || 0, validN: kpi.valid_n || 0
      });
    }
  }
  function refreshCurrentReport(btn) {
    if (!state.currentProtoId) return;
    if (btn) btn.classList.add("spinning");
    openPanelProtocol(state.currentProtoId);
    showToast("Informe actualizado");
    if (btn) setTimeout(function () { btn.classList.remove("spinning"); }, 560);
  }
  function renderVocPanelSkeleton() {
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.9rem;">'
      + '<div class="skel" style="width:130px;height:22px;"></div>'
      + '<div style="display:flex;gap:0.4rem;"><div class="skel" style="width:38px;height:38px;"></div><div class="skel" style="width:38px;height:38px;"></div></div></div>'
      + '<div class="rep-banner"><div style="width:100%;"><div class="skel" style="width:62%;height:26px;margin-bottom:0.6rem;"></div>'
      + '<div class="skel" style="width:42%;height:22px;margin-bottom:0.85rem;"></div>'
      + '<div style="display:flex;gap:0.5rem;"><div class="skel" style="flex:1;height:44px;"></div><div class="skel" style="flex:1;height:44px;"></div></div></div></div>';
  }

  function loadEvaluatorPanel(opts) {
    opts = opts || {};
    if (el("studyBadge")) el("studyBadge").style.display = "none";
    var hBrand = el("headerBrandLink");
    var hasTok = Boolean(getSessionToken());
    if (hBrand) hBrand.href = hasTok ? "../app/" : "../";
    var panelSec = el("view-panel");
    if (!opts.silent) {
      showView("view-panel");
      panelSec.innerHTML = renderVocPanelSkeleton();
    }

    var headers = resolveAdminHeaders(PANEL_CODE);
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/summary", { headers: headers, cache: "no-store" })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d.ok) {
          showView("view-panel");
          panelSec.innerHTML = '<div class="rep-banner"><div style="width:100%;">'
            + '<h2 class="rep-h1">Acceso restringido a este panel</h2>'
            + '<p class="rep-sub">' + esc(res.d?.error || "Inicia sesión en Mi cuenta o abre el enlace privado con tu llave (#key=...).") + '</p>'
            + '<div class="btn-row"><a class="btn btn-sm" href="../app/">Iniciar sesión en Mi cuenta →</a><a class="btn btn-ghost btn-sm" href="./">Ir al test público</a></div></div></div>';
          return;
        }
        state.panelData = res.d;
        var st = res.d.study || {};
        if (st.jurisdiction && VALID_ISOS.has(st.jurisdiction)) setCountry(st.jurisdiction, false);
        var wsDef = res.d.workspace_defaults || {};
        if (el("vocOrgNameInp") && (st.institution || wsDef.clinic)) el("vocOrgNameInp").value = st.institution || wsDef.clinic || "";
        if (el("vocCounselorInp") && (st.report_evaluator || wsDef.evaluator)) el("vocCounselorInp").value = st.report_evaluator || wsDef.evaluator || "";

        if (opts.userTriggered) showToast("Actualizado");
        var isInd = /^IND-/i.test(st.code);
        var recent = res.d.recent || [];
        if (URL_PROTO > 0 && !state._urlProtoOpened && recent.some(function (r) { return Number(r.id) === URL_PROTO; })) {
          state._urlProtoOpened = true;
          openPanelProtocol(URL_PROTO);
          return;
        }
        if (isInd && recent.length > 0 && !opts.silent && !state._indAutoOpened) {
          state._indAutoOpened = true;
          openPanelProtocol(recent[0].id);
          return;
        }
        if (!(opts.silent && state.viewingPanelProto)) renderPanelDashboard();
      })
      .catch(function () {
        if (!opts.silent) {
          showView("view-panel");
          panelSec.innerHTML = '<div class="rep-banner"><div><h2 class="rep-h1">Sin conexión</h2><p class="rep-sub">No se pudo conectar con api.somosbivec.com. Recarga la página.</p></div></div>';
        }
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
    var isPro = isVocPanelPro(d);
    var pid = isInd ? st.code.replace(/^IND-/i, "") : "";
    var shareCode = (bat && bat.role === "stage2" && bat.partner_code) ? bat.partner_code : st.code;
    var shareBase = (bat && bat.role === "stage2" && bat.partner_instrument_id)
      ? (location.origin + partnerBaseFor(bat.partner_instrument_id))
      : (location.origin + "/test-orientacion-vocacional/");
    var partUrl = shareBase + "?estudio=" + encodeURIComponent(shareCode) + (pid ? ("&pid=" + encodeURIComponent(pid)) : "");
    var directUrl = partUrl + "&directo=1";
    var waUrl = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto el enlace para completar la evaluación " + (bat && bat.partner_code ? ("Orientación Vocacional + " + partnerLabelFor(bat.partner_instrument_id)) : "de Orientación Vocacional (Holland · 3 a 4 min)") + ": " + partUrl);

    var refreshSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
    var gearSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
    var iPlaySvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
    var iSendSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
    var iCopySvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    var iDocSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
    var iXlsSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>';
    var iLockSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    var topBar =
      '<div class="panel-top-bar">'
      + (hasTok
          ? '<a class="panel-back-link" href="../app/">← Mis evaluaciones</a>'
          : '<a class="btn btn-sm" style="min-height:36px;" href="../app/?mode=register&claim=' + encodeURIComponent(st.code) + (state.panelKey ? ('#key=' + encodeURIComponent(state.panelKey)) : '') + '">Guardar en mi cuenta</a>')
      + '<div class="panel-top-icons">'
      + '<button type="button" class="icon-sq-btn" id="vocRefreshPanelBtn" title="Actualizar respuestas" aria-label="Actualizar respuestas">' + refreshSvg + '</button>'
      + '<button type="button" class="icon-sq-btn" id="vocPanelSettingsBtn" title="Ajustes de evaluación" aria-label="Ajustes de evaluación">' + gearSvg + '</button>'
      + '</div></div>';

    var statusPillHtml =
      '<button type="button" class="status-switch' + (st.is_open ? ' is-open' : '') + '" id="vocToggleOpenBtn" role="switch" aria-checked="' + (st.is_open ? 'true' : 'false') + '">'
      + '<span class="ss-dot"></span><span class="ss-lbl">' + (st.is_open ? 'Enlace activo' : 'Enlace cerrado') + '</span>'
      + '<span class="ss-track" aria-hidden="true"><span class="ss-thumb"></span></span></button>';

    var batBar = "";
    if (bat && bat.partner_code) {
      var pHref = partnerBaseFor(bat.partner_instrument_id) + "?panel=" + encodeURIComponent(bat.partner_code);
      batBar = '<div class="bat-stage-bar">'
        + '<span class="bat-stage-btn active"><span>' + (bat.role === "stage2" ? "2" : "1") + '. Orientación Vocacional</span><span class="bat-stage-tag">' + (kpi.total_n || 0) + '</span></span>'
        + '<a class="bat-stage-btn" href="' + esc(pHref) + '"><span>' + (bat.role === "stage2" ? "1" : "2") + '. ' + esc(partnerLabelFor(bat.partner_instrument_id)) + '</span><span class="bat-stage-tag">' + (bat.partner_total_n || 0) + '</span></a>'
        + '</div>';
    }

    var recent = d.recent || [];
    var firstProtoId = recent.length ? recent[0].id : null;
    var totalN = Number(kpi.total_n || 0);
    var validN = Number(kpi.valid_n || 0);
    var flaggedN = Number(kpi.flagged_n || 0);

    // 1. VISTA DEDICADA PARA EVALUACIÓN INDIVIDUAL (IDÉNTICA 1:1 A BIG FIVE)
    if (isInd) {
      var indMetaTxt = (bat && bat.partner_code)
        ? ('2 tests unidos · HOLLAND + ' + partnerTagFor(bat.partner_instrument_id))
        : 'Orientación Vocacional · Holland';
      panelSec.innerHTML = topBar + batBar
        + '<div class="rep-banner">'
        + '<div style="width:100%;">'
        + '<h2 class="rep-h1">' + esc(st.title || st.code) + '</h2>'
        + '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">'
        + '<span class="inst-meta-pill">' + esc(indMetaTxt) + '</span>'
        + statusPillHtml
        + '<span style="font-size:0.8rem;color:' + (totalN > 0 ? 'var(--ok)' : 'var(--muted)') + ';font-weight:600;">' + (totalN > 0 ? '● Completada' : 'Pendiente') + '</span>'
        + '</div></div>'
        + '<div class="panel-actions">'
        + (totalN > 0 && firstProtoId
            ? '<button type="button" class="btn btn-primary-act" id="vocOpenIndRepBtn">' + iDocSvg + '<span>Abrir informe (Word y carreras)</span></button>'
            : '<a class="btn btn-primary-act" href="' + esc(directUrl) + '">' + iPlaySvg + '<span>Aplicar aquí</span></a>'
              + '<a class="btn btn-soft btn-sec-act" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">' + iSendSvg + '<span>WhatsApp</span></a>'
              + '<button type="button" class="btn btn-ghost btn-sec-act" id="vocPanelCopyBtn">' + iCopySvg + '<span>Copiar enlace</span></button>')
        + '</div>'
        + (!bat
            ? '<div style="margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;width:100%;">'
              + '<span style="font-size:0.78rem;color:var(--muted);">¿Aplicar también <strong>otro instrumento</strong> (Big Five, PHQ/GAD o Burnout) a esta persona?</span>'
              + '<button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.76rem;" id="vocAttachPartnerBtn">+ Agregar otro test (Gratis)</button>'
              + '</div>'
            : '')
        + '</div>'
        + '<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:13px;padding:1rem 1.15rem;font-size:0.83rem;color:var(--muted);line-height:1.5;box-shadow:0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -2px rgba(15,23,42,0.03);">'
        + (totalN > 0
            ? '<strong style="color:var(--ink);">Respuestas listas.</strong> Abre el informe para ver el perfil hexagonal, las carreras en 22 países y descargar el Word editable con gráficos.'
            : (bat && bat.partner_code
                ? ('Este enlace ya une ambos tests seguidos: al terminar, la persona pasa directo a ' + esc(partnerLabelFor(bat.partner_instrument_id)) + ' con el mismo código.')
                : 'El perfil hexagonal, las carreras en 22 países y el informe Word (.docx) se activan automáticamente en cuanto la persona termine.'))
        + '</div>';
      wirePanelButtons(partUrl, st);
      el("vocOpenIndRepBtn")?.addEventListener("click", function () { openPanelProtocol(firstProtoId); });
      return;
    }

    // 2. VISTA GRUPAL MINIMALISTA (IDÉNTICA 1:1 A BIG FIVE)
    var means = kpi.means_riasec || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    var areaNames = { R: "Realista", I: "Investigativo", A: "Artístico", S: "Social", E: "Empresarial", C: "Convencional" };
    var batMatches = (bat && bat.matches) ? bat.matches : {};

    function rankCodesWithTieBreak(sc) {
      var primary = RIASEC_ORDER.slice().sort(function (a, b) {
        return sc[b] - sc[a] || RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b);
      })[0];
      var tbMap = (state.ipData && state.ipData.scoring_rule && state.ipData.scoring_rule.tie_break_order) || {
        R:["C","I","E","A","S"], I:["R","A","C","S","E"], A:["I","S","R","E","C"],
        S:["A","E","I","C","R"], E:["S","C","A","R","I"], C:["E","R","S","I","A"]
      };
      var tb = tbMap[primary] || RIASEC_ORDER;
      return [primary].concat(
        RIASEC_ORDER.filter(function (k) { return k !== primary; }).sort(function (a, b) {
          return sc[b] - sc[a] || tb.indexOf(a) - tb.indexOf(b);
        })
      );
    }
    function computeCode3WithTieBreak(sc) {
      var vals = RIASEC_ORDER.map(function (k) { return sc[k]; });
      var spread = Math.max.apply(null, vals) - Math.min.apply(null, vals);
      if (spread <= 2) return "INDIF.";
      return rankCodesWithTieBreak(sc).slice(0, 3).join("");
    }

    var panelEnrichedRows = recent.map(function (r) {
      var sj = null;
      if (r.scores_json) { try { sj = typeof r.scores_json === "string" ? JSON.parse(r.scores_json) : r.scores_json; } catch (e) {} }
      var cVal = (sj && sj.C != null) ? Number(sj.C) : ((sj && sj.c != null) ? Number(sj.c) : Number(r.irv_x100 || 0));
      var sc = {
        R: (sj && sj.R != null) ? Number(sj.R) : Number(r.t_n || 0),
        I: (sj && sj.I != null) ? Number(sj.I) : Number(r.t_e || 0),
        A: (sj && sj.A != null) ? Number(sj.A) : Number(r.t_o || 0),
        S: (sj && sj.S != null) ? Number(sj.S) : Number(r.t_a || 0),
        E: (sj && sj.E != null) ? Number(sj.E) : Number(r.t_c || 0),
        C: cVal
      };
      var rankedCodes = rankCodesWithTieBreak(sc);
      var code3 = computeCode3WithTieBreak(sc);
      var tri = window.BivecVocV2
        ? window.BivecVocV2.computeDeceTriage({ scores: sc, rankedCodes: rankedCodes, durationSec: r.duration_sec != null ? Number(r.duration_sec) : 90, quarantined: r.normative_tier === "quarantine" })
        : { level: "VERDE", badge: "○ Verde", structure: { differentiation: Math.max.apply(null, RIASEC_ORDER.map(function (k) { return sc[k]; })) - Math.min.apply(null, RIASEC_ORDER.map(function (k) { return sc[k]; })) } };
      return { raw: r, sc: sc, code3: code3, rankedCodes: rankedCodes, tri: tri };
    });

    var triCounts = { ALL: panelEnrichedRows.length, ROJO: 0, AMARILLO: 0, VERDE: 0 };
    panelEnrichedRows.forEach(function (x) { if (triCounts[x.tri.level] != null) triCounts[x.tri.level]++; });
    var qNorm = (state.panelSearch || "").trim().toLowerCase();
    var filteredPanelRows = panelEnrichedRows.filter(function (x) {
      var okTri = state.panelTriageFilter === "ALL" || x.tri.level === state.panelTriageFilter;
      if (!okTri) return false;
      if (!qNorm) return true;
      var pidTxt = (x.raw.participant_code || "anónimo").toLowerCase();
      var rNm = (window.BivecLocalRoster ? window.BivecLocalRoster.getName(x.raw.participant_code || "") : "").toLowerCase();
      return (pidTxt + " " + rNm + " " + x.code3.toLowerCase()).indexOf(qNorm) !== -1;
    });

    var snapHtml = totalN > 0
      ? '<div class="snap-card">'
        + '<div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.85rem;">'
        + '<strong style="font-size:0.9rem;color:var(--ink);">Perfil del grupo (6 áreas de Holland)</strong>'
        + '<span style="font-size:0.75rem;color:var(--muted);">n válido = ' + validN + ' · escala 0 a 20</span></div>'
        + RIASEC_ORDER.map(function (k) {
            var mv = Number(means[k] || 0);
            var pct = Math.max(2, Math.min(100, Math.round((mv / 20) * 100)));
            return '<div class="snap-row">'
              + '<div class="snap-head"><strong>' + k + ' · ' + areaNames[k] + '</strong><span style="font-variant-numeric:tabular-nums;"><strong style="color:var(--accent);">' + mv.toFixed(1).replace(".", ",") + '</strong> <span style="color:var(--muted);">/ 20</span></span></div>'
              + '<div class="bar-bg"><div class="bar-fg" style="width:' + pct + '%;"></div></div></div>';
          }).join("")
        + '</div>'
      : '<div class="snap-card" style="text-align:center;color:var(--muted);padding:1.6rem 1rem;font-size:0.85rem;">Cuando llegue la primera respuesta, verás aquí el perfil gráfico del grupo y podrás descargar el informe Word y Excel.</div>';

    var panelLongHtml = "";
    if (window.BivecVocV2 && panelEnrichedRows.length >= 2) {
      var longInput = panelEnrichedRows.slice().reverse().filter(function (x) { return (x.raw.participant_code || "").trim(); }).map(function (x) {
        var epochMs = x.raw.created_at ? Number(x.raw.created_at) * 1000 : NaN;
        return {
          alias: x.raw.participant_code, id: Number(x.raw.id), ts_epoch: epochMs,
          ts: Number.isFinite(epochMs) ? new Date(epochMs).toISOString() : "",
          triage: x.tri,
          result: { scores: x.sc, holland_code_3: x.code3, primary_area: x.rankedCodes[0], differentiation_spread: x.tri.structure.differentiation }
        };
      });
      var longRes = window.BivecVocV2.computeLongitudinalT1T2(longInput);
      if (longRes.nPairs > 0) panelLongHtml = renderLongitudinalCardHtml(longRes, "Seguimiento longitudinal T1 → T2 detectado en este grupo");
    }

    var mobCards = !filteredPanelRows.length
      ? '<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:12px;text-align:center;color:var(--muted);padding:1.4rem;font-size:0.84rem;">' + (recent.length ? "Ningún participante coincide con este filtro." : "Aún no hay respuestas. Envía el enlace para comenzar.") + '</div>'
      : filteredPanelRows.map(function (item) {
          var r = item.raw, code3 = item.code3, tri = item.tri;
          var ok = r.normative_tier !== "quarantine";
          var pidTxt = (r.participant_code || "").trim() || "Anónimo";
          var dispPid = (window.BivecLocalRoster && pidTxt !== "Anónimo") ? window.BivecLocalRoster.formatDisplay(pidTxt) : pidTxt;
          return '<button type="button" class="resp-card-tap voc-open-proto" data-proto="' + r.id + '">'
            + '<div style="min-width:0;flex:1;"><div style="display:flex;align-items:center;gap:0.42rem;flex-wrap:wrap;margin-bottom:0.18rem;">'
            + '<strong style="font-size:0.92rem;color:var(--ink);">' + esc(dispPid) + '</strong>'
            + '<span class="voc-triage-pill ' + tri.level + '" style="font-size:0.68rem;padding:0.1rem 0.45rem;">' + tri.level + '</span>'
            + (ok ? '' : '<span class="badge-rev">Revisar</span>')
            + '</div><div style="font-size:0.77rem;color:var(--muted);">Holland: <strong>' + esc(code3) + '</strong> · D=' + tri.structure.differentiation + ' · ' + (r.duration_sec || 0) + ' s</div></div>'
            + '<span style="color:#94a3b8;font-size:1.25rem;line-height:1;flex-shrink:0;">›</span></button>';
        }).join("");

    var tblRows = !filteredPanelRows.length
      ? '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--muted);">' + (recent.length ? "Ningún participante coincide con este filtro." : "Aún no hay respuestas. Envía el enlace para comenzar.") + '</td></tr>'
      : filteredPanelRows.map(function (item) {
          var r = item.raw, sc = item.sc, code3 = item.code3, tri = item.tri;
          var ok = r.normative_tier !== "quarantine";
          var pidTxt = (r.participant_code || "").trim() || "Anónimo";
          var dispPid = (window.BivecLocalRoster && pidTxt !== "Anónimo") ? window.BivecLocalRoster.formatDisplay(pidTxt) : pidTxt;
          var pHit = (bat && bat.partner_code && pidTxt !== "Anónimo") ? batMatches[pidTxt.toLowerCase()] : null;
          var batChip = (bat && bat.partner_code)
            ? (pHit ? ' <a class="resp-bat-pill" href="' + esc(partnerBaseFor(bat.partner_instrument_id) + '?panel=' + encodeURIComponent(bat.partner_code) + '&proto=' + encodeURIComponent(pHit.id)) + '">2.° test ✓</a>' : '')
            : '';
          var dt = r.created_at ? new Date(r.created_at * 1000).toLocaleDateString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
          return '<tr><td><strong>' + esc(dispPid) + '</strong>' + batChip + '</td>'
            + '<td><strong>' + esc(code3) + '</strong> <span style="color:var(--muted);font-size:0.75rem;">(' + sc.R + '-' + sc.I + '-' + sc.A + '-' + sc.S + '-' + sc.E + '-' + sc.C + ')</span></td>'
            + '<td><span class="voc-triage-pill ' + tri.level + '" style="font-size:0.69rem;padding:0.12rem 0.48rem;">' + tri.level + '</span></td>'
            + '<td style="color:var(--muted);white-space:nowrap;">' + esc(dt) + '</td>'
            + '<td><span class="' + (ok ? 'badge-done' : 'badge-rev') + '">' + (ok ? 'Completa' : 'Revisar') + '</span></td>'
            + '<td style="text-align:right;"><button type="button" class="btn btn-ghost btn-sm voc-open-proto" style="min-height:32px;padding:0 0.65rem;font-size:0.78rem;" data-proto="' + r.id + '">Informe ›</button></td></tr>';
        }).join("");

    var validPct = totalN ? ((validN / totalN) * 100).toFixed(1) : "0,0";
    var consortTxt = "Se recolectaron N = " + totalN + " protocolos mediante Orientación Vocacional de Holland (O*NET Mini-IP, 30 ítems en español; Rounds et al., 2016; Manual BIVEC-MT-03 v2.0, Imbaquingo Castro, 2026). Tras los controles automáticos de calidad, se conformó una muestra analítica válida de n = " + validN + " (" + validPct + " %).";
    var capN = st.max_export_rows || 200;

    panelSec.innerHTML = topBar + batBar
      + '<div class="rep-banner">'
      + '<div style="width:100%;">'
      + '<h2 class="rep-h1">' + esc(st.title || st.code) + '</h2>'
      + '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">'
      + '<span class="inst-meta-pill">Orientación Vocacional · Holland</span>'
      + statusPillHtml
      + '</div>'
      + '<div class="hero-kpi-line">'
      + '<span class="hero-kpi-num">' + totalN + '</span>'
      + '<span class="hero-kpi-cap">' + (totalN === 1 ? 'respuesta' : 'respuestas') + ' de ' + capN + ' personas</span>'
      + ((!isPro && capN <= 200) ? '<button type="button" class="hero-upgrade-chip" id="vocUpgradeCapBtn">+ Ampliar a 500</button>' : '')
      + (triCounts.ROJO > 0 ? '<button type="button" class="hero-flag-chip" style="background:#fef2f2;color:#991b1b;border-color:#fecaca;" id="vocJumpRojoBtn">' + triCounts.ROJO + ' prioridad roja ›</button>' : '')
      + (flaggedN > 0 ? '<button type="button" class="hero-flag-chip" id="vocJumpFlagBtn">' + flaggedN + ' por revisar ›</button>' : '')
      + '</div></div>'
      + '<div class="panel-actions ' + (totalN > 0 ? 'grp-bar' : 'pair-equal') + '">'
      + (totalN > 0
          ? '<button type="button" class="btn btn-primary-act" id="vocDlExecBtn">' + iDocSvg + '<span>Ver informe del grupo (PDF)</span></button>'
            + '<button type="button" class="btn btn-soft btn-sec-act" id="vocDlExcelBtn">' + iXlsSvg + '<span>Excel del grupo</span></button>'
          : '<a class="btn btn-primary-act" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">' + iSendSvg + '<span>WhatsApp</span></a>'
            + '<button type="button" class="btn btn-soft btn-sec-act" id="vocPanelCopyBtn">' + iCopySvg + '<span>Copiar enlace</span></button>'
            + '<div class="locked-acts-row">'
            + '<button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">' + iLockSvg + '<span>Ver informe del grupo (PDF)</span></button>'
            + '<button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">' + iLockSvg + '<span>Excel del grupo</span></button>'
            + '</div>'
            + '<p class="locked-hint">El informe del grupo (PDF / Word) y el Excel se habilitan automáticamente al recibir la primera respuesta.</p>')
      + '</div>'
      + (totalN >= 2
          ? '<div style="margin-top:0.65rem;width:100%;"><button type="button" class="' + (isPro || totalN <= 5 || (bat && bat.partner_code) ? 'btn btn-soft btn-sm' : 'btn-pro-zip') + '" style="width:100%;min-height:42px;" id="vocDlZipBtn">'
            + '<span style="display:inline-flex;align-items:center;gap:0.45rem;">' + (isPro || totalN <= 5 || (bat && bat.partner_code) ? iDocSvg : iLockSvg) + '<span style="white-space:normal">' + (bat && bat.partner_code ? ('Descargar todos los informes de ambos tests (' + totalN + ' · .zip)') : ('Todos los informes en Word (' + totalN + ')')) + '</span></span>'
            + (!isPro && totalN > 5 && !(bat && bat.partner_code) ? '<span style="font-size:0.71rem;font-weight:700;padding:0.16rem 0.5rem;border-radius:999px;background:#E2E8F0;color:#1E293B;white-space:nowrap;">$29</span>' : '')
            + '</button>'
            + (!isPro && totalN > 5 && !(bat && bat.partner_code) ? '<button type="button" class="btn btn-ghost btn-sm" style="width:100%;margin-top:0.4rem;" id="vocDlZipSampleBtn">Probar muestra gratis (5 informes Word .zip)</button>' : '')
            + '</div>'
          : '')
      + '</div>'
      + (totalN > 0
          ? '<div id="panelLinkStrip" class="link-strip" style="display:' + (st.is_open ? 'flex' : 'none') + ';">'
            + '<div class="link-strip-txt">Enlace del test<span class="link-strip-sub">' + (hasTok ? 'Guardado en tu cuenta' : 'Sin cuenta · activo 12 meses') + '</span></div>'
            + '<div class="link-strip-acts">'
            + '<button type="button" class="btn btn-ghost" id="vocPanelCopyBtn">' + iCopySvg + '<span>Copiar</span></button>'
            + '<a class="btn btn-soft" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">' + iSendSvg + '<span>WhatsApp</span></a>'
            + '</div></div>'
          : '')
      + '<div class="panel-seg-tabs" role="tablist">'
      + '<button type="button" class="panel-seg-btn' + (state.panelMainTab === "summary" ? " active" : "") + '" data-vtab="summary">Resumen</button>'
      + '<button type="button" class="panel-seg-btn' + (state.panelMainTab === "responses" ? " active" : "") + '" data-vtab="responses">Respuestas (' + totalN + ')</button>'
      + '</div>'
      + '<div id="vocPanelTabSummary" style="display:' + (state.panelMainTab === "summary" ? "block" : "none") + ';">'
      + (totalN > 0 ? '<div class="funnel-strip"><span>Enlace enviado</span><span>→</span><span><strong>' + totalN + '</strong> completaron</span><span>·</span><span><strong>' + validN + '</strong> válidas (' + validPct + ' %)</span></div>' : '')
      + snapHtml
      + panelLongHtml
      + '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem;">'
      + '<button type="button" class="btn btn-soft btn-sm" id="vocPanelConsentBtn">Consentimiento informado</button>'
      + '<button type="button" class="btn btn-soft btn-sm" id="vocPanelCertBtn"' + (totalN === 0 ? ' disabled style="opacity:0.5;cursor:not-allowed;" title="Disponible al recibir la primera respuesta"' : '') + '>Certificado de aplicación</button>'
      + (window.BivecLocalRoster ? '<button type="button" class="btn btn-soft btn-sm" id="vocRosterBtn">' + (window.BivecLocalRoster.count() ? ('Lista de nombres (' + window.BivecLocalRoster.count() + ' cargados)') : 'Lista de nombres (privada)') + '</button>' : '')
      + '<button type="button" class="btn btn-ghost btn-sm" id="vocPanelApaBtn">Cita APA 7 para tesis</button>'
      + (!bat ? '<button type="button" class="btn btn-ghost btn-sm" id="vocAttachPartnerBtn">+ Agregar otro test</button>' : '')
      + '</div>'
      + '<details class="adv-disc" style="margin-top:0.65rem;padding:0.7rem 0.9rem;"><summary>Texto para tesis y descargas extra</summary>'
      + '<div style="margin-top:0.65rem;color:var(--ink);font-size:0.81rem;line-height:1.55;">'
      + (totalN > 0 ? '<div id="vocConsortTxt" style="margin-bottom:0.6rem;">' + esc(consortTxt) + '</div><button type="button" class="btn btn-ghost btn-sm" id="vocCopyConsortBtn" style="margin-bottom:0.6rem;">Copiar resumen</button>' : '')
      + '<div style="color:var(--muted);font-size:0.77rem;">Los informes PDF/Word, el certificado verificable con QR y el Excel incluyen constancia de consentimiento informado (' + esc(d.consent_audit?.legal_framework || "Marco ético internacional") + ') y cero nombres ni documentos de identidad en servidor.</div>'
      + '</div></details>'
      + '</div>'
      + '<div id="vocPanelTabResponses" style="display:' + (state.panelMainTab === "responses" ? "block" : "none") + ';">'
      + (recent.length
          ? '<div class="resp-toolbar">'
            + '<div class="resp-tabs" role="tablist" aria-label="Filtrar por triaje DECE">'
            + '<button type="button" class="resp-tab voc-ptri-btn' + (state.panelTriageFilter === "ALL" ? " active" : "") + '" data-tri="ALL">Todas (' + triCounts.ALL + ')</button>'
            + '<button type="button" class="resp-tab voc-ptri-btn' + (state.panelTriageFilter === "ROJO" ? " active" : "") + '" data-tri="ROJO">Rojo (' + triCounts.ROJO + ')</button>'
            + '<button type="button" class="resp-tab voc-ptri-btn' + (state.panelTriageFilter === "AMARILLO" ? " active" : "") + '" data-tri="AMARILLO">Amarillo (' + triCounts.AMARILLO + ')</button>'
            + '<button type="button" class="resp-tab voc-ptri-btn' + (state.panelTriageFilter === "VERDE" ? " active" : "") + '" data-tri="VERDE">Verde (' + triCounts.VERDE + ')</button>'
            + '</div>'
            + '<input id="vocRespSearchInp" class="resp-search" type="search" value="' + esc(state.panelSearch || "") + '" placeholder="Buscar código o Holland...">'
            + '</div>'
          : '')
      + '<div class="tbl-wrap panel-tbl-wrap"><table><thead><tr><th>Participante</th><th>Código Holland</th><th>Triaje</th><th>Fecha</th><th>Calidad</th><th style="text-align:right;">Informe</th></tr></thead><tbody>' + tblRows + '</tbody></table></div>'
      + '<div class="mob-resp-list">' + mobCards + '</div>'
      + '</div>';

    wirePanelButtons(partUrl, st);
    panelSec.querySelectorAll("[data-vtab]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.panelMainTab = b.getAttribute("data-vtab") === "responses" ? "responses" : "summary";
        renderPanelDashboard();
      });
    });
    el("vocUpgradeCapBtn")?.addEventListener("click", function () { openVocPaywall("study_cap"); });
    el("vocJumpRojoBtn")?.addEventListener("click", function () { state.panelMainTab = "responses"; state.panelTriageFilter = "ROJO"; renderPanelDashboard(); });
    el("vocJumpFlagBtn")?.addEventListener("click", function () { state.panelMainTab = "responses"; state.panelTriageFilter = "ALL"; renderPanelDashboard(); });
    el("vocCopyConsortBtn")?.addEventListener("click", function () {
      var t = el("vocConsortTxt")?.textContent || "";
      if (window.BivecCopy) window.BivecCopy(t, el("vocCopyConsortBtn"), "✓ Copiado");
      else { navigator.clipboard?.writeText(t); showToast("Resumen copiado"); }
    });
    el("vocRespSearchInp")?.addEventListener("input", function (ev) {
      state.panelSearch = ev.target.value || "";
      renderPanelDashboard();
      var inp = el("vocRespSearchInp");
      if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} }
    });
    panelSec.querySelectorAll(".voc-ptri-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        state.panelTriageFilter = b.getAttribute("data-tri") || "ALL";
        renderPanelDashboard();
      });
    });
    panelSec.querySelectorAll(".voc-open-proto").forEach(function (b) {
      b.addEventListener("click", function () { openPanelProtocol(Number(b.getAttribute("data-proto"))); });
    });
    el("vocDlZipBtn")?.addEventListener("click", function () {
      if (bat && bat.partner_code) {
        ensureVocBatteryZipLib().then(function () {
          var hdr = resolveAdminHeaders(PANEL_CODE);
          var tok = String(hdr.Authorization || "").replace(/^Bearer\s+/i, "");
          window.BivecBatteryZip.openBatteryZipModal({
            apiBase: API_BASE,
            studyCode: PANEL_CODE,
            authToken: tok,
            inst1Id: st.instrument_id || "onet-mini-ip-es-1.0",
            inst2Id: bat.partner_instrument_id || "bf-es-1.3",
            isPro: isPro,
            totalN: totalN,
            onUpgrade: function () { openVocPaywall("study_zip"); },
            onToast: function (m, isErr) { showToast(m, isErr); }
          });
        }).catch(function () { showToast("No se pudo abrir el generador ZIP.", true); });
        return;
      }
      if (!isPro && totalN > 5) { openVocPaywall("study_zip"); return; }
      exportGroupFromServer(el("vocDlZipBtn"), true, 0);
    });
    el("vocDlZipSampleBtn")?.addEventListener("click", function () {
      exportGroupFromServer(el("vocDlZipSampleBtn"), true, 5);
    });
    el("vocDlExecBtn")?.addEventListener("click", function () { exportGroupFromServer(el("vocDlExecBtn"), false); });
    el("vocDlExcelBtn")?.addEventListener("click", function () { exportGroupExcelFromServer(el("vocDlExcelBtn")); });
    el("vocRosterBtn")?.addEventListener("click", function () {
      if (window.BivecLocalRoster && window.BivecLocalRoster.openLoadModal) {
        window.BivecLocalRoster.openLoadModal({
          studyCode: st.code, studyUrl: partUrl,
          onLoaded: function () { renderPanelDashboard(); }
        });
      }
    });
    el("vocPanelApaBtn")?.addEventListener("click", function () {
      if (window.BivecApaCitation) {
        window.BivecApaCitation.openDrawer("vocacional", {
          totalN: totalN, validN: validN, flaggedK: flaggedN,
          startTs: d.consent_audit?.first_response_ts, endTs: d.consent_audit?.last_response_ts
        });
      }
    });
    el("vocPanelConsentBtn")?.addEventListener("click", openConsentAnexo);
    el("vocPanelCertBtn")?.addEventListener("click", function () {
      if (window.BivecConsent && window.BivecConsent.openVerificationAnnexModal) {
        window.BivecConsent.openVerificationAnnexModal({
          study: st, consentAudit: d.consent_audit || {}, kpi: kpi, battery: bat,
          clinic: st.institution || "", evaluator: st.report_evaluator || "",
          totalN: totalN, validN: validN
        });
      }
    });
  }

  function wirePanelButtons(partUrl, st) {
    el("vocPanelCopyBtn")?.addEventListener("click", function () {
      var b = el("vocPanelCopyBtn");
      if (window.BivecCopy) window.BivecCopy(partUrl, b, "✓ Copiado");
      else { navigator.clipboard?.writeText(partUrl); showToast("Enlace copiado"); }
    });
    el("vocRefreshPanelBtn")?.addEventListener("click", function () {
      var b = el("vocRefreshPanelBtn");
      if (b) b.classList.add("spinning");
      loadEvaluatorPanel({ silent: true, userTriggered: true });
      if (b) setTimeout(function () { b.classList.remove("spinning"); }, 560);
    });
    el("vocPanelSettingsBtn")?.addEventListener("click", openPanelSettings);
    el("vocToggleOpenBtn")?.addEventListener("click", function () {
      var b = el("vocToggleOpenBtn");
      if (!b || b.dataset.busy === "1") return;
      var prev = Boolean(st.is_open);
      var next = !prev;
      b.dataset.busy = "1";
      st.is_open = next ? 1 : 0;
      b.classList.toggle("is-open", next);
      b.setAttribute("aria-checked", String(next));
      var lbl = b.querySelector(".ss-lbl");
      if (lbl) lbl.textContent = next ? "Enlace activo" : "Enlace cerrado";
      var strip = el("panelLinkStrip");
      if (strip) strip.style.display = next ? "flex" : "none";
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(st.code), {
        method: "PATCH",
        headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(st.code)),
        body: JSON.stringify({ is_open: next })
      }).then(function (r) {
        if (!r.ok) throw new Error();
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}
        showToast(next ? "Enlace activo" : "Enlace cerrado");
      }).catch(function () {
        st.is_open = prev ? 1 : 0;
        b.classList.toggle("is-open", prev);
        if (lbl) lbl.textContent = prev ? "Enlace activo" : "Enlace cerrado";
        if (strip) strip.style.display = prev ? "flex" : "none";
        showToast("No se pudo cambiar el estado", true);
      }).finally(function () { b.dataset.busy = "0"; });
    });
    el("vocAttachPartnerBtn")?.addEventListener("click", openAttachPartner);
  }

  function deleteStudy() {
    if (!PANEL_CODE) return;
    if (!confirm("¿Eliminar permanentemente esta evaluación y todas sus respuestas?")) return;
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE), {
      method: "DELETE",
      headers: resolveAdminHeaders(PANEL_CODE)
    }).then(function (r) {
      if (!r.ok) throw new Error();
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}
      showToast("Evaluación eliminada");
      setTimeout(function () { location.href = getSessionToken() ? "../app/" : "./"; }, 450);
    }).catch(function () { showToast("No se pudo eliminar la evaluación.", true); });
  }

  function openPanelSettings() {
    var d = state.panelData;
    var st = (d && d.study) || {};
    if (el("vocSetName")) el("vocSetName").value = st.title || "";
    if (el("vocSetInst")) el("vocSetInst").value = st.institution || "";
    if (el("vocSetEval")) el("vocSetEval").value = st.report_evaluator || "";
    if (el("vocSetShowRes")) el("vocSetShowRes").checked = Boolean(st.show_results);
    if (el("vocSetStatus")) el("vocSetStatus").textContent = "";
    el("panelSettingsModal")?.classList.add("open");
  }

  function savePanelSettings() {
    if (!PANEL_CODE) return;
    var btn = el("vocSetSaveBtn");
    var stEl = el("vocSetStatus");
    if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }
    fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE), {
      method: "PATCH",
      headers: Object.assign({ "Content-Type": "application/json" }, resolveAdminHeaders(PANEL_CODE)),
      body: JSON.stringify({
        title: (el("vocSetName")?.value || "").trim().slice(0, 120),
        institution: (el("vocSetInst")?.value || "").trim().slice(0, 120),
        report_evaluator: (el("vocSetEval")?.value || "").trim().slice(0, 100),
        show_results: Boolean(el("vocSetShowRes")?.checked)
      })
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d.ok) {
          if (stEl) stEl.textContent = (res.d && res.d.error) || "No se pudieron guardar los cambios.";
          return;
        }
        el("panelSettingsModal")?.classList.remove("open");
        showToast("Configuración guardada");
        loadEvaluatorPanel();
      })
      .catch(function () { if (stEl) stEl.textContent = "Sin conexión."; })
      .finally(function () { if (btn) { btn.disabled = false; btn.textContent = "Guardar cambios"; } });
  }

  function safeExcelCell(v) {
    if (typeof v !== "string") return v;
    return /^[=+\-@\t\r]/.test(v) ? ("'" + v) : v;
  }

  function exportGroupExcelFromServer(btn) {
    if (!PANEL_CODE || !btn) return;
    var orig = btn.innerHTML;
    btn.disabled = true; btn.textContent = "Generando Excel...";
    var loadExcelJs = function () {
      if (typeof window.ExcelJS !== "undefined") return Promise.resolve();
      return new Promise(function (resolve, reject) {
        var s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js"; s.integrity = "sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz"; s.crossOrigin = "anonymous";
        s.onload = resolve; s.onerror = reject;
        document.head.appendChild(s);
      });
    };
    var hasBatExp = Boolean(state.panelData && state.panelData.battery && state.panelData.battery.partner_code);
    Promise.all([
      loadExcelJs(),
      hasBatExp ? ensureVocBatteryZipLib().catch(function () {}) : Promise.resolve(),
      fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/export" + (hasBatExp ? "?include_partner=1" : ""), { headers: resolveAdminHeaders(PANEL_CODE) }).then(function (r) { return r.json(); })
    ]).then(function (arr) {
      var d = arr[2];
      if (!d || !d.ok || !Array.isArray(d.rows) || !d.rows.length) { showToast("No hay filas para exportar.", true); return; }
      var wb = new window.ExcelJS.Workbook();
      wb.creator = "BIVEC Open Lab";
      var ws = wb.addWorksheet("Base_Vocacional_RIASEC", { views: [{ state: "frozen", ySplit: 1 }] });
      var hdrs = ["ID", "Codigo", "Nombre_Local", "Pais", "Edad", "Sexo", "Escolaridad", "Holland_3", "R", "I", "A", "S", "E", "C", "Calidad", "Duracion_s"];
      for (var q = 1; q <= 30; q++) hdrs.push("ip" + q);
      var hR = ws.addRow(hdrs);
      hR.height = 22;
      hR.eachCell(function (c) { c.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF142B47" } }; c.alignment = { vertical: "middle", horizontal: "center", wrapText: true }; });
      d.rows.forEach(function (row, idx) {
        var sj = {};
        if (row.scores_json) { try { sj = typeof row.scores_json === "string" ? JSON.parse(row.scores_json) : row.scores_json; } catch (e) {} }
        var pCode = (row.participant_code || "").trim();
        var locNm = (window.BivecLocalRoster && pCode) ? window.BivecLocalRoster.getName(pCode) : "";
        var s30 = String(row.responses_120 || "");
        var itVals = [];
        for (var j = 0; j < 30; j++) itVals.push(s30[j] >= "0" && s30[j] <= "4" ? Number(s30[j]) : "");
        var dr = ws.addRow([
          row.id, safeExcelCell(pCode), safeExcelCell(locNm), safeExcelCell(row.country_iso || ""), row.age_yr || "", safeExcelCell(row.sex_code || ""), safeExcelCell(row.edu_isced || ""),
          safeExcelCell(sj.code3 || ""), sj.R ?? row.t_n ?? "", sj.I ?? row.t_e ?? "", sj.A ?? row.t_o ?? "", sj.S ?? row.t_a ?? "", sj.E ?? row.t_c ?? "", sj.C ?? "",
          safeExcelCell(row.normative_tier || ""), row.duration_sec || 0
        ].concat(itVals));
        if (idx % 2 === 1) dr.eachCell(function (c) { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F7FA" } }; });
      });
      var vocWidths = [9, 18, 26, 8, 8, 8, 14, 16, 7, 7, 7, 7, 7, 7, 14, 12];
      ws.columns.forEach(function (c, i) { c.width = i < vocWidths.length ? vocWidths[i] : 6; });
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: hdrs.length } };
      if ((d.partner || d.partner_export) && window.BivecBatteryZip && typeof window.BivecBatteryZip.appendCombinedSpssSheet === "function") {
        window.BivecBatteryZip.appendCombinedSpssSheet(wb, d, { hasRoster: Boolean(window.BivecLocalRoster && window.BivecLocalRoster.count() > 0) });
      }
      var wsNota = wb.addWorksheet("Nota_APA7");
      wsNota.addRow(["Referencia metodológica y cita APA 7 (BIVEC Open Lab)"]).getCell(1).font = { bold: true, size: 12 };
      wsNota.addRow(["Estudio", safeExcelCell(PANEL_CODE)]);
      wsNota.addRow(["Instrumento", "O*NET Mini Interest Profiler (30 ítems en español · Rounds et al., 2016) · Manual BIVEC-MT-03 v2.0"]);
      wsNota.addRow(["Registros exportados", d.rows.length]);
      wsNota.addRow(["Privacidad", "Arquitectura 0 PII (sin nombres ni correos en servidor). Nombres locales añadidos únicamente en el navegador del evaluador."]);
      wsNota.addRow(["Cita APA 7", "Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (O*NET Mini-IP, 30 ítems) y Pasarela Laboral en 22 Países (Manual Técnico BIVEC-MT-03, v2.0). BIVEC Open Lab. https://somosbivec.com/test-orientacion-vocacional/recursos"]);
      wsNota.getColumn(1).width = 24; wsNota.getColumn(2).width = 88;
      return wb.xlsx.writeBuffer().then(function (buf) {
        var blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        var fname = "BIVEC_Vocacional_RIASEC_" + PANEL_CODE + ".xlsx";
        if (window.BivecDownload && window.BivecDownload.smartDownload) window.BivecDownload.smartDownload(blob, fname);
        else {
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        }
        showToast("Excel (.xlsx) descargado");
      });
    }).catch(function () { showToast("No se pudo generar el Excel.", true); })
      .finally(function () { btn.disabled = false; btn.innerHTML = orig; });
  }

  function ensureVocBatteryZipLib() {
    if (window.BivecBatteryZip) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "../shared/bivec-battery-zip.js?v=20261231v455";
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function downloadCombinedSinglePdfVoc(btn, pidTxt) {
    var orig = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.textContent = "Uniendo PDF..."; }
    var restore = function () { if (btn) { btn.disabled = false; btn.innerHTML = orig; } };
    ensureVocBatteryZipLib().then(function () {
      var hdr = resolveAdminHeaders(PANEL_CODE);
      var tok = String(hdr.Authorization || "").replace(/^Bearer\s+/i, "");
      return window.BivecBatteryZip.downloadSingleCombinedPdf({
        apiBase: API_BASE,
        studyCode: PANEL_CODE,
        authToken: tok,
        participantCode: pidTxt || "",
        onReady: restore,
        onToast: function (m, isErr) { showToast(m, isErr); }
      });
    }).catch(function (e) {
      showToast((e && e.message) || "No se pudo generar el PDF unido.", true);
    }).finally(restore);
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
              + (bat.partner_protocol_id ? '<button type="button" class="btn btn-soft btn-sm" id="vocCombPdfBtn" style="margin-left:auto;min-height:34px;font-size:0.76rem;">Descargar ambos en 1 PDF</button>' : '')
              + '</div>';
            var cBtn = el("vocCombPdfBtn");
            if (cBtn) cBtn.addEventListener("click", function () { downloadCombinedSinglePdfVoc(cBtn, pidTxt); });
          } else {
            batSlot.innerHTML = "";
          }
        }

        state.currentProtoId = Number(protoId);
        state.viewingPanelProto = true;
        state.lastResult = scoreAnswersArray(state.answers, p.duration_sec || 90, state.big5T, state.big5Enabled);
        renderReportView(false);
      });
  }

  function exportGroupFromServer(btn, asFullZip, maxSampleN) {
    if (!PANEL_CODE || !btn) return;
    var orig = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = maxSampleN ? ("Generando muestra de " + maxSampleN + " informes Word...") : "Generando informes Word con gráficos...";
    return fetch(API_BASE + "/api/studies/" + encodeURIComponent(PANEL_CODE) + "/export?include_partner=1", { headers: resolveAdminHeaders(PANEL_CODE) })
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
          var durVal = row.duration_sec != null ? Number(row.duration_sec) : 90;
          var scored = scoreAnswersArray(arr, durVal, bfMatch, Boolean(bfMatch));
          var b5Norm = (bfMatch && window.BivecVocV2) ? window.BivecVocV2.big5TToNorm(bfMatch) : null;
          var enrM = window.BivecVocV2
            ? window.BivecVocV2.computeIntegratedMatches(scored.top_career_matches, state.extData, { flatProfile: scored.flat_profile, b5Norm: b5Norm })
            : scored.top_career_matches;
          var tri = window.BivecVocV2
            ? window.BivecVocV2.computeDeceTriage({
                scores: scored.scores,
                rankedCodes: scored.ranked_areas.map(function (a) { return a.code; }),
                matches: enrM,
                answers: arr,
                durationSec: durVal,
                quarantined: row.normative_tier === "quarantine",
                big5T: bfMatch,
                big5Enabled: Boolean(bfMatch)
              })
            : null;
          recs.push({
            alias: pid,
            ts: row.created_at ? new Date(row.created_at * 1000).toISOString().slice(0, 16) + "Z" : "",
            duration_sec: durVal,
            quarantine: row.normative_tier === "quarantine",
            responses: arr,
            big5T: bfMatch,
            enrichedMatches: enrM,
            triage: tri,
            result: scored
          });
        });
        var st = d.study || {};
        var wsDef = d.workspace_defaults || {};
        var ent = d.entitlements || {};
        var isPaid = Boolean(ent.zip_bulk || st.tier === "pro" || st.tier === "study_pass" || wsDef.plan === "pro");
        var wantComm = Boolean(el("vocCommercialExportChk")?.checked);
        var sampleCap = (!isPaid && asFullZip && maxSampleN > 0) ? Math.min(maxSampleN, recs.length) : 0;
        if (sampleCap > 0) {
          recs = recs.slice(0, sampleCap);
        } else if ((asFullZip && recs.length > 5 || wantComm) && !isPaid) {
          if (!window.BivecPaywall) {
            showToast("No se pudo cargar el módulo de verificación de plan. Recarga la página.", true);
            return;
          }
          var pTok = "";
          try { pTok = state.panelKey || sessionStorage.getItem("voc_key_" + PANEL_CODE) || localStorage.getItem("bivec:session") || ""; } catch (e) {}
          window.BivecPaywall.open({
            trigger: "voc_school_zip",
            preferredPlan: "study_pass",
            authToken: pTok,
            studyCode: st.code || PANEL_CODE || "",
            studyTitle: st.title || st.code || "Orientación Vocacional",
            totalN: recs.length,
            workspacePlan: wsDef.plan || "free",
            onUnlocked: function () { exportGroupFromServer(btn, asFullZip, 0); }
          });
          return;
        }
        var opts = {
          pro: isPaid, aviso: showToast, alPagar: function () { openVocPaywall("report_logo"); },
          avance: function (i, n) { btn.textContent = "Informe " + i + " de " + n + "..."; },
          records: recs,
          courseCode: st.code || PANEL_CODE,
          groupTitle: st.title || st.code || PANEL_CODE,
          country: state.country,
          commercialMode: Boolean(wantComm && isPaid) || Boolean(isPaid && state.country === "CL"),
          omitNonCommercialLabor: Boolean(isPaid || wantComm),
          orgName: st.institution || wsDef.clinic || el("vocOrgNameInp")?.value || "",
          counselorName: st.report_evaluator || wsDef.evaluator || el("vocCounselorInp")?.value || "",
          sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
        };
        if (asFullZip) return window.BivecVocationalExport.downloadClassroomBulkZip(opts);
        window.BivecVocationalExport.downloadGroupExecutiveDocx(opts);
      })
      .catch(function () { showToast("No se pudo generar la descarga. Inténtalo otra vez.", true); })
      .finally(function () {
        btn.disabled = false;
        btn.innerHTML = orig;
      });
  }

  // =========================================================================
  // CLASSROOM 0-PII LOCAL COHORT (<18) & ADULT OPEN-SCIENCE OPT-IN
  // Stored in sessionStorage (shared school PC privacy: wiped when tab closes)
  // =========================================================================
  function loadClassroomStorage() {
    try {
      var raw = sessionStorage.getItem(CLASSROOM_STORAGE_KEY);
      if (!raw) {
        var leg = localStorage.getItem(CLASSROOM_STORAGE_KEY);
        if (leg) {
          raw = leg;
          sessionStorage.setItem(CLASSROOM_STORAGE_KEY, leg);
          localStorage.removeItem(CLASSROOM_STORAGE_KEY);
        }
      }
      if (raw) {
        var p = JSON.parse(raw);
        if (Array.isArray(p.records)) state.classroomRecords = p.records;
        if (p.courseCode) state.courseCode = p.courseCode;
      }
    } catch (e) {}
  }

  function saveClassroomStorage() {
    try {
      sessionStorage.setItem(CLASSROOM_STORAGE_KEY, JSON.stringify({
        courseCode: state.courseCode,
        records: state.classroomRecords
      }));
      localStorage.removeItem(CLASSROOM_STORAGE_KEY);
    } catch (e) {}
  }

  function renderLongitudinalCardHtml(longRes, heading) {
    if (!longRes || !longRes.nPairs) return "";
    var m = longRes.migrationMatrix;
    return '<div class="voc-t1t2-box">'
      + '<strong style="font-size:0.86rem;color:var(--accent);display:block;margin-bottom:0.45rem;">' + esc(heading || "Seguimiento Longitudinal T1 → T2 (0 PII)") + '</strong>'
      + '<div class="voc-struct-strip" style="margin:0.45rem 0 0.65rem;">'
      + '<div class="voc-struct-cell"><small>Pares T1 → T2</small><strong>' + longRes.nPairs + '</strong></div>'
      + '<div class="voc-struct-cell"><small>Estabilidad r (T1-T2)</small><strong>' + (longRes.meanR != null ? String(longRes.meanR).replace(".", ",") : "ND") + '</strong></div>'
      + '<div class="voc-struct-cell"><small>1.ª letra estable</small><strong>' + (longRes.firstLetterStablePct != null ? (String(longRes.firstLetterStablePct).replace(".", ",") + " %") : "ND") + '</strong></div>'
      + '<div class="voc-struct-cell"><small>Δ Diferenciación (D)</small><strong>' + (longRes.meanDeltaD != null ? ((longRes.meanDeltaD >= 0 ? "+" : "") + String(longRes.meanDeltaD).replace(".", ",")) : "ND") + '</strong></div>'
      + '</div>'
      + '<div style="font-size:0.75rem;color:var(--muted);margin-bottom:0.25rem;"><strong>Matriz de migración de Triaje DECE (3×3 · Filas = T1 · Columnas = T2):</strong>'
      + (longRes.flatT1Count > 0 ? (' · Perfiles planos resueltos: ' + longRes.flatResolvedCount + '/' + longRes.flatT1Count + ' (' + String(longRes.flatResolvedPct).replace(".", ",") + ' %)') : '')
      + '</div>'
      + '<div class="tbl-wrap" style="margin-bottom:0;"><table class="voc-mig-tbl"><thead><tr><th>T1 ↓ / T2 →</th><th>● Rojo</th><th>◐ Amarillo</th><th>○ Verde</th></tr></thead><tbody>'
      + '<tr><th>● Rojo T1</th><td>' + m.ROJO.ROJO + '</td><td>' + m.ROJO.AMARILLO + '</td><td><strong>' + m.ROJO.VERDE + '</strong></td></tr>'
      + '<tr><th>◐ Amarillo T1</th><td>' + m.AMARILLO.ROJO + '</td><td>' + m.AMARILLO.AMARILLO + '</td><td><strong>' + m.AMARILLO.VERDE + '</strong></td></tr>'
      + '<tr><th>○ Verde T1</th><td>' + m.VERDE.ROJO + '</td><td>' + m.VERDE.AMARILLO + '</td><td>' + m.VERDE.VERDE + '</td></tr>'
      + '</tbody></table></div></div>';
  }

  function renderClassroomCohortList() {
    var cnt = el("vocClassCount");
    var zipB = el("vocClassZipBtn");
    var box = el("vocClassroomList");
    var triBar = el("vocClassroomTriageBar");
    var longBox = el("vocClassroomLongitudinal");
    var card = el("classroomCohortCard");
    if (cnt) cnt.textContent = String(state.classroomRecords.length);
    if (zipB) zipB.disabled = state.classroomRecords.length === 0;
    if (card && !STUDY_CODE && !PANEL_CODE) {
      card.style.display = (state.classroomMode || state.classroomRecords.length > 0) ? "block" : "none";
    }
    if (!box) return;
    if (!state.classroomRecords.length) {
      if (triBar) triBar.innerHTML = "";
      if (longBox) longBox.innerHTML = "";
      box.innerHTML = '<div style="font-size:0.79rem;color:var(--muted);">Aún no hay alumnos guardados en este dispositivo. Activa Modo Aula, evalúa a cada alumno (T1 y luego T2 con el mismo alias anónimo) para ver el Triaje DECE y la matriz longitudinal 3×3.</div>';
      return;
    }

    // Ensure every legacy record has computed triage
    var counts = { ALL: state.classroomRecords.length, ROJO: 0, AMARILLO: 0, VERDE: 0 };
    state.classroomRecords.forEach(function (r) {
      if (!r.triage && window.BivecVocV2 && r.result) {
        r.triage = window.BivecVocV2.computeDeceTriage({
          scores: r.result.scores,
          rankedCodes: (r.result.ranked_areas || []).map(function (a) { return a.code; }),
          answers: r.responses || [],
          durationSec: r.result.duration_sec || 90
        });
      }
      var lv = (r.triage && r.triage.level) ? r.triage.level : "VERDE";
      if (counts[lv] != null) counts[lv]++;
    });

    if (triBar) {
      triBar.innerHTML = '<div class="pill-group" style="margin-bottom:0.6rem;">'
        + '<button type="button" class="pill-btn' + (state.classroomTriageFilter === "ALL" ? " active" : "") + '" onclick="window.VocApp&&window.VocApp.setClassroomTriageFilter(\'ALL\')">Todos (' + counts.ALL + ')</button>'
        + '<button type="button" class="pill-btn' + (state.classroomTriageFilter === "ROJO" ? " active" : "") + '" onclick="window.VocApp&&window.VocApp.setClassroomTriageFilter(\'ROJO\')">● Rojo (' + counts.ROJO + ')</button>'
        + '<button type="button" class="pill-btn' + (state.classroomTriageFilter === "AMARILLO" ? " active" : "") + '" onclick="window.VocApp&&window.VocApp.setClassroomTriageFilter(\'AMARILLO\')">◐ Amarillo (' + counts.AMARILLO + ')</button>'
        + '<button type="button" class="pill-btn' + (state.classroomTriageFilter === "VERDE" ? " active" : "") + '" onclick="window.VocApp&&window.VocApp.setClassroomTriageFilter(\'VERDE\')">○ Verde (' + counts.VERDE + ')</button>'
        + '</div>';
    }

    var rowsHtml = [];
    var ALLOWED_TRIAGE = { ROJO: "ROJO", AMARILLO: "AMARILLO", VERDE: "VERDE" };
    state.classroomRecords.forEach(function (r, idx) {
      var rawLv = (r.triage && r.triage.level) ? String(r.triage.level).toUpperCase() : "VERDE";
      var lv = ALLOWED_TRIAGE[rawLv] || "VERDE";
      if (state.classroomTriageFilter !== "ALL" && lv !== state.classroomTriageFilter) return;
      var top1 = (r.enrichedMatches && r.enrichedMatches[0]) ? r.enrichedMatches[0].name_es : ((r.result?.top_career_matches && r.result.top_career_matches[0]) ? r.result.top_career_matches[0].name_es : "");
      var wTag = r.wave || "T1";
      var dRaw = (r.triage && r.triage.structure) ? r.triage.structure.differentiation : (r.result ? r.result.differentiation_spread : "-");
      var dVal = Number.isFinite(Number(dRaw)) ? String(Number(dRaw)) : "-";
      rowsHtml.push(
        '<div class="guest-row" style="gap:0.45rem;flex-wrap:wrap;">'
        + '<span><strong>' + esc(r.alias) + '</strong> <small style="color:var(--muted);">[' + esc(wTag) + ']</small> · ' + esc(r.result?.holland_code_3 || "") + ' <span class="voc-triage-pill ' + lv + '" style="font-size:0.68rem;padding:0.08rem 0.42rem;">' + lv + ' (D=' + esc(dVal) + ')</span> <small style="color:var(--muted);">(' + esc(top1) + ')</small></span>'
        + '<span style="display:inline-flex;gap:0.3rem;flex-wrap:wrap;">'
        + '<button type="button" class="btn btn-ghost btn-sm" style="height:28px;font-size:0.73rem;padding:0 0.55rem;" onclick="window.VocApp&&window.VocApp.downloadParentSummary(' + idx + ')">Familias .docx</button>'
        + '<button type="button" class="btn btn-ghost btn-sm" style="height:28px;font-size:0.73rem;padding:0 0.55rem;" onclick="window.VocApp&&window.VocApp.downloadDeceScript(' + idx + ')">Guion 15m .docx</button>'
        + '</span></div>'
      );
    });
    box.innerHTML = rowsHtml.length ? rowsHtml.join("") : '<div style="font-size:0.79rem;color:var(--muted);">Sin alumnos en este nivel de triaje.</div>';

    if (longBox && window.BivecVocV2) {
      var lRes = window.BivecVocV2.computeLongitudinalT1T2(state.classroomRecords);
      longBox.innerHTML = lRes.nPairs > 0 ? renderLongitudinalCardHtml(lRes, "Seguimiento Longitudinal T1 → T2 de esta cohorte local") : "";
    }
  }

  function setClassroomTriageFilter(lvl) {
    state.classroomTriageFilter = lvl || "ALL";
    renderClassroomCohortList();
  }

  function exportClassroomJson() {
    if (!state.classroomRecords.length) { showToast("No hay registros locales para respaldar.", true); return; }
    var fname = "BIVEC_Cohorte_ModoAula_" + (state.courseCode || "0PII").replace(/[^A-Za-z0-9_-]/g, "_") + ".json";
    var blob = new Blob([JSON.stringify({ version: "2.0", courseCode: state.courseCode, exportedAt: new Date().toISOString(), records: state.classroomRecords }, null, 2)], { type: "application/json" });
    if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
      window.BivecDownload.smartDownload(blob, fname);
    } else {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = fname;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1200);
    }
    showToast("Respaldo JSON 0-PII descargado");
  }

  function importClassroomJson(input) {
    var file = input && input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || "{}"));
        var recs = Array.isArray(parsed.records) ? parsed.records : (Array.isArray(parsed) ? parsed : null);
        if (!recs) throw new Error("Formato JSON inválido.");
        var SAFE_LV = { ROJO: "ROJO", AMARILLO: "AMARILLO", VERDE: "VERDE" };
        var cleanRecs = recs.slice(0, 500).filter(function (rec) {
          return rec && typeof rec === "object" && rec.result && typeof rec.result === "object" && rec.result.scores;
        }).map(function (rec) {
          var copy = Object.assign({}, rec);
          copy.alias = String(rec.alias || "EST").replace(/[<>]/g, "").slice(0, 48);
          copy.wave = String(rec.wave || "T1").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 8) || "T1";
          if (copy.triage && typeof copy.triage === "object") {
            copy.triage = Object.assign({}, copy.triage, {
              level: SAFE_LV[String(copy.triage.level || "").toUpperCase()] || "VERDE"
            });
          }
          return copy;
        });
        if (!cleanRecs.length) throw new Error("Sin registros vocacionales válidos en el JSON.");
        state.classroomRecords = cleanRecs;
        if (parsed.courseCode) state.courseCode = String(parsed.courseCode).replace(/[<>]/g, "").slice(0, 48);
        saveClassroomStorage();
        renderClassroomCohortList();
        showToast("Cohorte cargada (" + cleanRecs.length + " registros 0-PII)");
      } catch (e) {
        showToast("No se pudo leer el archivo JSON de cohorte.", true);
      }
      if (input) input.value = "";
    };
    reader.readAsText(file);
  }

  function saveCurrentToClassroom() {
    if (!state.lastResult) return;
    var n = state.classroomRecords.length + 1;
    var defAlias = "EST-" + (n < 10 ? "00" + n : (n < 100 ? "0" + n : String(n)));
    var alias = (el("vocClassAliasInp")?.value || "").trim() || defAlias;
    var wave = (el("vocClassWaveSel")?.value || "T1").toUpperCase();
    state.courseCode = (el("vocCourseCodeInp")?.value || "MI-CURSO").trim();
    state.classroomRecords.push({
      alias: alias,
      wave: wave,
      itemMode: state.lastResult.item_mode || state.itemMode,
      ts: new Date().toISOString().slice(0, 16) + "Z",
      responses: state.answers.slice(),
      big5T: state.big5Enabled ? Object.assign({}, state.big5T) : null,
      valuesMap: Object.assign({}, state.valuesMap),
      indecisionMap: Object.assign({}, state.indecisionMap),
      bf20Result: state.bf20Result ? Object.assign({}, state.bf20Result) : null,
      enrichedMatches: state.enrichedMatches ? state.enrichedMatches.slice(0, 6) : null,
      triage: state.lastTriage ? Object.assign({}, state.lastTriage) : null,
      result: state.lastResult
    });
    saveClassroomStorage();
    renderClassroomCohortList();
    if (el("vocClassAliasInp")) el("vocClassAliasInp").value = "";
    if (el("vocClassSavedMsg")) el("vocClassSavedMsg").textContent = "✓ Guardado localmente como " + alias + " [" + wave + "] (0 PII).";
    showToast("Guardado en cohorte local: " + alias + " (" + wave + ")");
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
    state.valuesMap = { est: null, aut: null, imp: null, inn: null };
    state.indecisionMap = { ind1: null, ind2: null, ind3: null, ind4: null };
    state.bf20Answers = {};
    state.bf20Result = null;
    state.enrichedMatches = null;
    state.lastTriage = null;
    state.startedAt = Date.now();
    if (el("vocClassSavedMsg")) el("vocClassSavedMsg").textContent = "";
    showView("view-quiz");
    renderCurrentQuestion();
  }

  async function checkLocalProPlanAsync(cohortFingerprint) {
    var sess = "";
    try { sess = localStorage.getItem("bivec:session") || ""; } catch (e) {}
    if (!sess) return false;
    try {
      var r = await fetch(API_BASE + "/api/billing/consume-credit", {
        method: "POST",
        headers: { "Authorization": "Bearer " + sess, "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "voc_aula", fingerprint: String(cohortFingerprint || "aula").slice(0, 64) }),
        cache: "no-store"
      });
      var d = await r.json().catch(function () { return {}; });
      return Boolean(r.ok && d.ok && d.unlocked);
    } catch (e) { return false; }
  }

  async function downloadClassroomZip() {
    if (!window.BivecVocationalExport || !state.classroomRecords.length) return;
    var wantComm = Boolean(el("vocCommercialExportChk")?.checked);
    var needsPaid = (state.classroomRecords.length > 30 || wantComm);
    var fp = (el("vocCourseCodeInp")?.value || state.courseCode || "CURSO") + "|" + state.classroomRecords.length + "|" + (state.classroomRecords[0]?.alias || "");
    var isPaid = needsPaid ? await checkLocalProPlanAsync(fp) : false;
    if (needsPaid && !isPaid) {
      if (!window.BivecPaywall) {
        showToast("No se pudo cargar el módulo de verificación de plan. Recarga la página.", true);
        return;
      }
      var lTok = "";
      try { lTok = localStorage.getItem("bivec:session") || ""; } catch (e) {}
      window.BivecPaywall.open({
        trigger: "voc_school_zip",
        preferredPlan: "study_pass",
        authToken: lTok,
        studyTitle: el("vocCourseCodeInp")?.value || state.courseCode || "Modo Aula Vocacional",
        totalN: state.classroomRecords.length,
        workspacePlan: "free",
        onUnlocked: function () { downloadClassroomZip(); }
      });
      return;
    }
    showToast("Generando los informes...");
    await window.BivecVocationalExport.downloadClassroomBulkZip({
      pro: isPaid,
      records: state.classroomRecords,
      itemMode: state.itemMode,
      courseCode: el("vocCourseCodeInp")?.value || state.courseCode,
      country: state.country,
      commercialMode: Boolean(wantComm && isPaid) || Boolean(isPaid && state.country === "CL"),
      omitNonCommercialLabor: Boolean(isPaid || wantComm),
      orgName: el("vocOrgNameInp")?.value || "",
      counselorName: el("vocCounselorInp")?.value || "",
      sourceMeta: state.cwData.labor_sources[state.country] || state.cwData.labor_sources.INT
    });
  }

  function downloadParentalDocx() {
    if (!window.BivecVocationalExport) return;
    window.BivecVocationalExport.downloadMinorConsentDocx({
      country: state.country,
      orgName: el("vocOrgNameInp")?.value || "",
      itemMode: state.itemMode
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
        item_mode: state.itemMode || "onet",
        values_map: Object.values(state.valuesMap || {}).some(function (v) { return v != null; }) ? state.valuesMap : undefined,
        indecision_map: Object.values(state.indecisionMap || {}).some(function (v) { return v != null; }) ? state.indecisionMap : undefined,
        bf20_means: (state.bf20Result && state.bf20Result.means) ? state.bf20Result.means : undefined,
        battery_session_id: getBivecBatterySid() || undefined,
        duration_sec: state.lastResult.duration_sec,
        rt_median_ms: rtMed,
        rt_fast_pct: rts.length ? Math.round((fastCnt / rts.length) * 100) : 0,
        norm_consent: true,
        consent_hf: false,
        consent_accepted: Boolean(el("chkConsent") && el("chkConsent").checked),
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
    try {
      initQuizTheme();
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
      fetch("../orientacion-vocacional/data/hispanic_career_crosswalk_v1.json").then(function (r) { return r.json(); }),
      fetch("../orientacion-vocacional/data/vocacional_v2_extensions.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (arr) {
      state.ipData = arr[0];
      state.cwData = arr[1];
      state.extData = arr[2];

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
      else {
        // Restore last completed self-report on accidental page reload (sessionStorage only)
        try {
          var prevRep = JSON.parse(sessionStorage.getItem(LAST_REPORT_KEY) || "null");
          if (prevRep && Array.isArray(prevRep.answers) && prevRep.answers.length === 30 && prevRep.answers.every(function (v) { return v >= 0 && v <= 4; }) && (Date.now() - Number(prevRep.ts || 0)) < 7200000) {
            state.answers = prevRep.answers;
            if (prevRep.itemMode === "bivec_beta") setItemMode("bivec_beta");
            state.lastResult = scoreAnswersArray(state.answers, prevRep.duration_sec || 90, state.big5T, state.big5Enabled);
            renderReportView(true);
          }
        } catch (e) {}
      }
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

  function drawRoundRect(g, x, y, w, h, r) {
    if (typeof g.roundRect === "function") { g.beginPath(); g.roundRect(x, y, w, h, r); return; }
    var rad = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }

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

    var bTxt = (res.item_mode === "bivec_beta") ? "BIVEC-IP-30 BETA · SIN BAREMOS" : "HOLLAND RIASEC · O*NET";
    g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
    var bw = g.measureText(bTxt).width + 38;
    g.fillStyle = pillBg;
    drawRoundRect(g, W - padX - bw, y - 30, bw, 40, 20); g.fill();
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
    drawRoundRect(g, padX, y, W - padX * 2, boxH, 24); g.fill();
    g.strokeStyle = cardBd; g.lineWidth = 2; g.stroke();

    // Draw Hexagon on left/top
    var hexCx = isStory ? W / 2 : (padX + (isSq ? 205 : 230));
    var hexCy = isStory ? (y + 188) : (y + boxH / 2);
    var hexR = isStory ? 128 : (isSq ? 110 : 130);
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
    var barY = isStory ? (y + 412) : (y + (isSq ? 58 : 88));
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
      g.fillStyle = trackBg; drawRoundRect(g, barX, ty, barW, 16, 8); g.fill();
      g.fillStyle = barCols[idx]; drawRoundRect(g, barX, ty, Math.max(24, barW * (a.pct / 100)), 16, 8); g.fill();
      barY += barStep;
    });

    // Top 3 Matched Careers
    y += boxH + (isStory ? 54 : (isSq ? 26 : 36));
    g.fillStyle = pillFg; g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("ÁREAS PROFESIONALES MÁS AFINES", padX, y);
    y += 24;
    var matches = (state.enrichedMatches || res.top_career_matches || res.matches || []).slice(0, 3);
    var cH = isStory ? 118 : (isSq ? 66 : 82);
    var cGap = isStory ? 18 : 12;
    matches.forEach(function (m, i) {
      g.fillStyle = cardBg;
      drawRoundRect(g, padX, y, W - padX * 2, cH, 16); g.fill();
      g.strokeStyle = cardBd; g.lineWidth = 2; g.stroke();
      g.fillStyle = ink; g.font = "700 " + (isSq ? 22 : 26) + "px Inter, Segoe UI, Arial, sans-serif";
      var nm = m.name_es.length > 44 ? (m.name_es.slice(0, 42) + "…") : m.name_es;
      g.fillText((i + 1) + ". " + nm, padX + 26, y + (isSq ? 42 : (isStory ? 56 : 48)));
      var fPct = (m.fit_total_pct != null) ? m.fit_total_pct : m.fit_pct;
      var fTxt = fPct + " % " + (m.has_integrated ? "integral" : "afinidad");
      g.fillStyle = pillFg; g.font = "700 " + (isSq ? 21 : 24) + "px Inter, Segoe UI, Arial, sans-serif";
      var fw = g.measureText(fTxt).width;
      g.fillText(fTxt, W - padX - 26 - fw, y + (isSq ? 42 : (isStory ? 56 : 48)));
      if (isStory) {
        g.fillStyle = muted; g.font = "500 20px Inter, Segoe UI, Arial, sans-serif";
        g.fillText("Código " + m.riasec_primary + " · " + (m.has_integrated ? ("RIASEC " + m.fit_riasec_pct + " % · " + m.fit_band) : m.fit_band), padX + 26, y + 92);
      }
      y += cH + cGap;
    });

    // Footer
    var fy = H - (isStory ? 165 : (isSq ? 74 : 98));
    g.strokeStyle = cardBd; g.lineWidth = 2;
    g.beginPath(); g.moveTo(padX, fy - 30); g.lineTo(W - padX, fy - 30); g.stroke();
    g.fillStyle = ink; g.font = "700 " + (isSq ? 24 : 28) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText("Descubre tu código en somosbivec.com/orientacion-vocacional/", padX, fy + 8);
    g.fillStyle = muted; g.font = "400 " + (isSq ? 16 : 18) + "px Inter, Segoe UI, Arial, sans-serif";
    g.fillText(res.item_mode === "bivec_beta" ? "BIVEC-IP-30 v2.0-beta [FASE DE CALIBRACIÓN · SIN BAREMOS EMPÍRICOS PROPIOS] · 0 PII" : "Test de Holland (30 ítems) · Pasarela CINE-F (22 jurisdicciones) · Salarios oficiales (6 mercados) · Gratis y sin datos personales", padX, fy + 40);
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
    m.addEventListener("click", function (e) { if (e.target === m) closeVocModal("vocCardModal", false); });
    document.body.appendChild(m);
    m.querySelector("#vcClose").onclick = function () { closeVocModal("vocCardModal", false); };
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
      var isBetaCard = state.lastResult && state.lastResult.item_mode === "bivec_beta";
      var fname = (isBetaCard ? "BIVEC_IP30_Beta_" : "BIVEC_Vocacional_Holland_") + vocCardState.format + ".png";
      if (useShare && navigator.share && navigator.canShare) {
        var file = new File([blob], fname, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          navigator.share({
            title: isBetaCard ? "Mi perfil exploratorio BIVEC-IP-30 beta · BIVEC Open Lab" : "Mi código vocacional de Holland · BIVEC Open Lab",
            text: (isBetaCard ? "Mi perfil exploratorio BIVEC-IP-30 v2.0-beta (" : "Mi código vocacional de Holland (") + (state.lastResult?.holland_code_3 || "RIASEC") + ") en BIVEC Open Lab · somosbivec.com/orientacion-vocacional/",
            files: [file]
          }).catch(function () {});
          return;
        }
      }
      if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
        window.BivecDownload.smartDownload(blob, fname);
      } else {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }
      showToast("Tarjeta PNG lista (" + vocCardState.format.replace("x", ":") + ")");
    }, "image/png");
  }

  function closeVocModal(id, fromPopState) {
    var m = el(id);
    if (!m || !m.classList.contains("open")) return;
    m.classList.remove("open");
    if (vocModalHistPushed) {
      vocModalHistPushed = false;
      if (!fromPopState && history.state && history.state.bvcVocModal) {
        vocHistIgn = true;
        try { history.back(); } catch (e) { vocHistIgn = false; }
      }
    }
  }

  function openShareCard() {
    if (!state.lastResult) return;
    ensureVocShareModal();
    refreshVocSharePreview();
    el("vocCardModal").classList.add("open");
    if (!vocModalHistPushed) {
      try { history.pushState({ bvcVocModal: 1 }, ""); vocModalHistPushed = true; } catch (e) {}
    }
  }

  // Swipe-right back (mobile single-touch + 28px edge guard + touchcancel) & popstate/beforeunload guards
  (function bindMobileNavGuards(){
    var sx = 0, sy = 0, st = 0, tracking = false;
    document.addEventListener("touchstart", function(e){
      var x0 = (e.touches && e.touches.length === 1) ? e.touches[0].clientX : -1;
      if (e.touches && e.touches.length === 1 && x0 >= 28 && x0 <= window.innerWidth - 28) {
        tracking = true; sx = x0; sy = e.touches[0].clientY; st = Date.now();
      } else { tracking = false; }
    }, {passive:true});
    document.addEventListener("touchcancel", function(){ tracking = false; }, {passive:true});
    document.addEventListener("touchend", function(e){
      if (!tracking) return;
      tracking = false;
      var vq = el("view-quiz");
      if(!vq || vq.style.display === "none" || !e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = Math.abs(e.changedTouches[0].clientY - sy);
      if(dx > 65 && dy < 55 && (Date.now() - st) < 550 && state.curIdx > 0) goBack();
    }, {passive:true});
    window.addEventListener("beforeunload", function(e){
      var vq = el("view-quiz");
      if (vq && vq.style.display !== "none" && countAnswered() > 0 && countAnswered() < 30) {
        saveOpenProgress();
        e.preventDefault();
        e.returnValue = "";
      }
    });
    window.addEventListener("popstate", function(ev){
      if (window.BivecPaywall && typeof window.BivecPaywall.isOpen === "function" && window.BivecPaywall.isOpen()) {
        window.BivecPaywall.close(true);
        return;
      }
      if (vocHistIgn) { vocHistIgn = false; ev.stopImmediatePropagation(); return; }
      var closedM = false;
      ["fichaModal","vocCardModal"].forEach(function(id){
        var m = el(id); if(m && m.classList.contains("open")) { closeVocModal(id, true); closedM = true; }
      });
      if (closedM) return;
      var vq = el("view-quiz");
      if (vq && vq.style.display !== "none") {
        if (state.curIdx > 0) {
          goBack();
          try { history.pushState({ bvcVocQuiz: 1 }, ""); vocQuizHistPushed = true; } catch (e) {}
        } else {
          pauseQuiz(true);
        }
        return;
      }
      var vr = el("view-report");
      if (vr && vr.style.display !== "none" && state.viewingPanelProto && PANEL_CODE) {
        state.viewingPanelProto = false;
        renderPanelDashboard();
      }
    });
  })();

  window.VocApp = {
    descargarExcel: descargarExcel,
    downloadPdf: downloadPdf,
    tab: tab,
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
    submitAdultOpenScience: submitAdultOpenScience,
    setItemMode: setItemMode,
    setV2Value: setV2Value,
    setV2Indecision: setV2Indecision,
    setV2Bf20: setV2Bf20,
    setTrackFilter: setTrackFilter,
    downloadParentSummary: downloadParentSummary,
    downloadDeceScript: downloadDeceScript,
    setClassroomTriageFilter: setClassroomTriageFilter,
    exportClassroomJson: exportClassroomJson,
    importClassroomJson: importClassroomJson,
    openPanelSettings: openPanelSettings,
    savePanelSettings: savePanelSettings,
    deleteStudy: deleteStudy,
    openAttachPartner: openAttachPartner,
    openConsentAnexo: openConsentAnexo,
    refreshCurrentReport: refreshCurrentReport
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

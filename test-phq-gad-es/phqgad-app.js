const API_BASE = "https://api.somosbivec.com";
const LS_SAVE = "bivec_phqgad_progress_v1";

const PHQ_ITEMS = [
  { n:1, code:"PHQ1", text:"Poco interés o placer en hacer cosas", short:"Anhedonia / poco interés" },
  { n:2, code:"PHQ2", text:"Se ha sentido decaído(a), deprimido(a) o sin esperanzas", short:"Estado de ánimo deprimido" },
  { n:3, code:"PHQ3", text:"Dificultad para quedarse o permanecer dormido(a), o ha dormido demasiado", short:"Alteraciones del sueño" },
  { n:4, code:"PHQ4", text:"Se ha sentido cansado(a) o con poca energía", short:"Fatiga o poca energía" },
  { n:5, code:"PHQ5", text:"Poco apetito o comer en exceso", short:"Cambios de apetito" },
  { n:6, code:"PHQ6", text:"Se ha sentido mal con usted mismo(a), o que es un fracaso o que ha quedado mal con usted mismo(a) o con su familia", short:"Autoestima / culpa" },
  { n:7, code:"PHQ7", text:"Ha tenido dificultad para concentrarse en cosas tales como leer el periódico o ver televisión", short:"Dificultad de concentración" },
  { n:8, code:"PHQ8", text:"¿Se ha estado moviendo o hablando tan lento que otras personas podrían notarlo?, o por el contrario, ha estado tan inquieto(a) o agitado(a) que se ha estado moviendo mucho más de lo normal", short:"Alteración psicomotora" },
  { n:9, code:"PHQ9", text:"Ha pensado que estaría mejor muerto(a) o se le ha ocurrido lastimarse de alguna manera", short:"Ideación de muerte o autolesión" }
];
const GAD_ITEMS = [
  { n:1, code:"GAD1", text:"Se ha sentido nervioso(a), ansioso(a) o con los nervios de punta", short:"Nerviosismo o tensión" },
  { n:2, code:"GAD2", text:"No ha sido capaz de parar o controlar su preocupación", short:"Preocupación incontrolable" },
  { n:3, code:"GAD3", text:"Se ha preocupado demasiado por motivos diferentes", short:"Preocupación excesiva" },
  { n:4, code:"GAD4", text:"Ha tenido dificultad para relajarse", short:"Dificultad para relajarse" },
  { n:5, code:"GAD5", text:"Se ha sentido tan inquieto(a) que no ha podido quedarse quieto(a)", short:"Inquietud motora" },
  { n:6, code:"GAD6", text:"Se ha molestado o irritado fácilmente", short:"Irritabilidad fácil" },
  { n:7, code:"GAD7", text:"Ha tenido miedo de que algo terrible fuera a pasar", short:"Miedo anticipatorio" }
];
const OPT_LABELS = ["Ningún día", "Varios días", "Más de la mitad de los días", "Casi todos los días"];

// Single Source of Truth: open_norms_es.csv (N = 275.908 · 0,0 pp drift vs Worker & PyPI)
// [raw, pctGen (ENDES_PE_2025 / NHIS_US_ES), pctUni (CALI_UNIV_selfreport), promisT (PROSetta), promisSE]
const PHQ_CW = [[0,25.3,1.9,37.4,6.4],[1,54.9,6.0,42.7,5.3],[2,63.0,11.6,45.9,4.8],[3,70.1,18.4,48.3,4.7],[4,76.1,25.3,50.5,4.3],[5,80.8,32.1,52.5,4.0],[6,84.6,38.7,54.2,3.8],[7,87.6,44.9,55.8,3.7],[8,90.1,50.7,57.2,3.6],[9,92.2,56.8,58.6,3.5],[10,93.7,62.1,59.9,3.4],[11,94.9,66.3,61.1,3.3],[12,95.7,70.6,62.3,3.3],[13,96.4,75.0,63.5,3.2],[14,96.9,78.8,64.7,3.2],[15,97.5,82.0,65.8,3.2],[16,98.0,85.2,66.9,3.2],[17,98.3,87.7,68.0,3.1],[18,98.6,89.7,69.2,3.2],[19,98.8,91.5,70.3,3.2],[20,99.0,93.2,71.5,3.2],[21,99.3,94.6,72.7,3.3],[22,99.4,95.8,74.0,3.4],[23,99.5,97.0,75.3,3.5],[24,99.6,98.0,76.7,3.6],[25,99.7,98.8,78.3,3.7],[26,99.8,99.3,80.0,3.8],[27,99.9,99.7,82.3,3.8]];
const PHQ8_CW = [[0,25.4,2.0,37.4,6.4],[1,55.1,6.0,42.7,5.3],[2,63.3,11.6,45.9,4.8],[3,70.4,18.7,48.3,4.7],[4,76.6,25.8,50.5,4.3],[5,81.4,32.5,52.5,4.0],[6,85.1,39.3,54.2,3.8],[7,88.4,46.0,55.8,3.7],[8,90.9,52.5,57.2,3.6],[9,92.7,59.0,58.6,3.5],[10,94.1,64.1,59.9,3.4],[11,95.2,68.4,61.1,3.3],[12,96.1,73.2,62.3,3.3],[13,96.8,77.7,63.5,3.2],[14,97.3,81.4,64.7,3.2],[15,97.8,84.7,65.8,3.2],[16,98.3,87.8,66.9,3.2],[17,98.6,90.2,68.0,3.1],[18,98.9,92.1,69.2,3.2],[19,99.1,93.8,70.3,3.2],[20,99.3,95.4,71.5,3.2],[21,99.5,96.8,72.7,3.3],[22,99.6,98.0,74.0,3.4],[23,99.7,98.9,75.3,3.5],[24,99.9,99.6,76.7,3.6]];
const GAD_CW = [[0,32.7,1.8,38.5,6.1],[1,70.6,5.6,44.5,4.6],[2,78.8,10.5,47.9,4.0],[3,84.2,16.7,50.4,3.7],[4,88.2,23.7,52.6,3.5],[5,91.2,31.8,54.6,3.4],[6,93.6,40.5,56.3,3.3],[7,95.1,50.0,57.9,3.3],[8,95.9,58.5,59.4,3.3],[9,96.6,64.8,60.9,3.2],[10,97.3,70.1,62.3,3.2],[11,97.7,74.9,63.7,3.2],[12,98.1,79.3,65.0,3.1],[13,98.5,83.3,66.4,3.1],[14,98.7,86.8,67.7,3.1],[15,98.8,89.8,69.0,3.1],[16,99.0,92.4,70.4,3.2],[17,99.0,94.3,71.9,3.3],[18,99.2,96.1,73.5,3.4],[19,99.3,97.6,75.3,3.6],[20,99.3,98.6,77.2,3.7],[21,99.7,99.5,80.1,4.1]];

// IRT-EAP (theta, SE) exact parity with Cloudflare Worker & PyPI bivec-psychometrics
const EAP_PHQ9_PE25 = {
  0:[-0.7331,0.6745],1:[0.0590,0.4064],2:[0.3636,0.3449],3:[0.5403,0.3416],
  4:[0.7159,0.2947],5:[0.8559,0.2738],6:[0.9764,0.2619],7:[1.0851,0.2526],
  8:[1.1852,0.2455],9:[1.2789,0.2398],10:[1.3677,0.2351],11:[1.4526,0.2312],
  12:[1.5345,0.2281],13:[1.6142,0.2257],14:[1.6923,0.2241],15:[1.7695,0.2234],
  16:[1.8465,0.2236],17:[1.9239,0.2249],18:[2.0026,0.2274],19:[2.0833,0.2312],
  20:[2.1673,0.2367],21:[2.2556,0.2442],22:[2.3509,0.2548],23:[2.4527,0.2668],
  24:[2.5694,0.2870],25:[2.7079,0.3122],26:[2.8185,0.3203],27:[3.1159,0.4035]
};
const EAP_GAD7_NHIS = {
  0:[-0.5253,0.7302],1:[0.3911,0.4239],2:[0.7324,0.3346],3:[0.9044,0.3418],
  4:[1.0906,0.2763],5:[1.2312,0.2542],6:[1.3499,0.2435],7:[1.4569,0.2354],
  8:[1.5562,0.2294],9:[1.6499,0.2247],10:[1.7396,0.2210],11:[1.8268,0.2180],
  12:[1.9123,0.2164],13:[1.9970,0.2163],14:[2.0829,0.2180],15:[2.1709,0.2225],
  16:[2.2633,0.2299],17:[2.3652,0.2425],18:[2.4718,0.2582],19:[2.6175,0.2911],
  20:[2.7268,0.3014],21:[3.0184,0.3923]
};
function roundHalfUpFloat(x, dec) {
  const s = x < 0 ? -1 : 1, f = Math.pow(10, dec);
  return (s * Math.floor(Math.abs(x) * f + 0.5 + 1e-12)) / f;
}
function calcIrtRci(t1, t2, scale) {
  const num1 = Number(t1), num2 = Number(t2);
  if (!Number.isFinite(num1) || !Number.isFinite(num2)) return null;
  const maxS = scale === "gad7" ? 21 : (scale === "phq8" ? 24 : 27);
  const n1 = Math.max(0, Math.min(maxS, Math.round(num1)));
  const n2 = Math.max(0, Math.min(maxS, Math.round(num2)));
  const map = scale === "gad7" ? EAP_GAD7_NHIS : EAP_PHQ9_PE25;
  const pair1 = map[n1], pair2 = map[n2];
  if (!pair1 || !pair2) return null;
  const [th1, se1] = pair1;
  const [th2, se2] = pair2;
  const z = roundHalfUpFloat((th2 - th1) / Math.sqrt(se1 * se1 + se2 * se2), 3);
  const pct = n1 > 0 ? roundHalfUpFloat((100 * (n1 - n2)) / n1, 1) : null;
  return {
    delta: n2 - n1,
    pctReduction: pct,
    zRciIrt: z,
    improved: z <= -1.96,
    deteriorated: z >= 1.96,
    mcid20: Boolean(pct !== null && pct >= 20.0),
    remission: Boolean(n1 >= 10 && n2 < 10),
    phq8Approx: scale === "phq8"
  };
}

// Líneas de crisis: fuente única en shared/crisis-lines.json (ver tools/build_crisis_lines.js).

const STATE = {
  mode: "combined",
  questions: [],
  answers: {},
  rts: {},
  paradata: {},
  itemActiveMs: 0,
  curItemBlurs: 0,
  qIdx: 0,
  qShownAt: 0,
  startedAt: 0,
  fastStreak: 0,
  speedWarned: false,
  studyCode: null,
  studyMeta: null,
  panelCode: null,
  panelKey: null,
  panelData: null,
  applyHere: false,
  normStratum: "gen",
  countryIso: "",
  submissionId: "phq_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8),
  lastReport: null,
  isCreatingStudy: false,
  isAdvancing: false,
  advanceTimer: null,
  cooldownTimer: null,
  fadeTimer: null
};

// WebView detection handled centrally by bivec-download.js (no duplicate override)

function esc(s) { return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function fmtEs(n, d=0) { return Number(n).toFixed(d).replace(".", ","); }
let _toastT = null;
function showToast(msg, isErr) {
  const el = document.getElementById("bivecToast");
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.toggle("err", Boolean(isErr));
  el.classList.add("show");
  clearTimeout(_toastT);
  _toastT = setTimeout(() => el.classList.remove("show"), 2600);
}

function buildQuestions(mode) {
  if (mode === "phq9") return PHQ_ITEMS.map(x => ({ ...x, scale:"PHQ-9" }));
  if (mode === "gad7") return GAD_ITEMS.map(x => ({ ...x, scale:"GAD-7" }));
  if (mode === "phq8") return [...PHQ_ITEMS.slice(0,8).map(x => ({ ...x, scale:"PHQ-8" })), ...GAD_ITEMS.map(x => ({ ...x, scale:"GAD-7" }))];
  return [...PHQ_ITEMS.map(x => ({ ...x, scale:"PHQ-9" })), ...GAD_ITEMS.map(x => ({ ...x, scale:"GAD-7" }))];
}

function modeToInstrumentId(mode) {
  if (mode === "phq9") return "phq9-es-1.0";
  if (mode === "gad7") return "gad7-es-1.0";
  if (mode === "phq8") return "phq8-gad7-es-1.0";
  return "phq-gad-es-1.0";
}
function instrumentIdToMode(id) {
  if (id === "phq9-es-1.0") return "phq9";
  if (id === "gad7-es-1.0") return "gad7";
  if (id === "phq8-gad7-es-1.0") return "phq8";
  return "combined";
}

function selectMode(mode) {
  STATE.mode = mode;
  document.querySelectorAll("#modeSelectorWrap .mp-btn").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  const chk = document.getElementById("chkSelfPhq8");
  if (chk) chk.checked = (mode === "phq8");
  const qs = buildQuestions(mode);
  document.getElementById("metaQCount").textContent = `${qs.length} preguntas`;
  document.getElementById("metaQTime").textContent = qs.length <= 9 ? "1–2 minutos" : "2–3 minutos";
}
function toggleSelfPhq8(on) { selectMode(on ? "phq8" : "combined"); }

function showStage(id) {
  ["view-start","view-quiz","view-finish","view-report","view-panel"].forEach(v => {
    const el = document.getElementById(v);
    if (el) el.style.display = (v === id) ? "block" : "none";
  });
  document.body.classList.toggle("quiz-mode", id === "view-quiz");
  document.body.classList.toggle("report-mode", id === "view-report");
  if (typeof syncThemeColorMeta === "function") syncThemeColorMeta();
  document.getElementById("bootLoader").style.display = "none";
  document.body.classList.remove("boot-hide");
  window.scrollTo({ top:0, behavior:"smooth" });
}
window.addEventListener("beforeunload", function (e) {
  const qv = document.getElementById("view-quiz");
  if (qv && qv.style.display === "block" && Object.keys(STATE.answers || {}).length > 0) {
    e.preventDefault();
    e.returnValue = "";
  }
});

function onConsentChange(el) {
  const box = document.getElementById("consentBox");
  if (box && el.checked) {
    box.classList.remove("err", "need");
    STATE.consentTs = Math.floor(Date.now() / 1000);
    const jur = STATE.studyMeta?.jurisdiction || STATE.countryIso || "INT";
    STATE.consentVer = window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : `2.0-${jur}`;
    const cbNorm = document.getElementById("fAnonNorms");
    const isMinorStudy = Boolean(STATE.studyMeta && /educa/i.test(STATE.studyMeta.purpose || ""));
    if (cbNorm && !cbNorm.dataset.userTouched) {
      // Autoevaluación individual: estrictamente opt-in (desmarcado por defecto) para cumplir "nunca salen de tu dispositivo".
      cbNorm.checked = !isMinorStudy && Boolean(STATE.studyCode && STATE.studyMeta && STATE.studyMeta.norm_opt_in);
    }
  }
}

function openStudyConsentSheet() {
  if (window.BivecConsent) {
    const st = STATE.studyMeta || {};
    window.BivecConsent.openFullSheet({
      title: st.title || "Consentimiento informado · PHQ-9 y GAD-7",
      institution: st.institution || "",
      purpose: st.purpose || "clinica",
      jurisdiction: st.jurisdiction || STATE.countryIso || "INT",
      instrument_id: st.instrument_id || modeToInstrumentId(STATE.mode),
      partner_instrument_id: st.next_instrument_id || "",
      ceish_ref: st.ceish_ref || "",
      ethics_contact: st.ethics_contact || "",
      is_clinical: true
    });
    return;
  }
  document.getElementById("ethicModal")?.classList.add("open");
  _pushModalHist();
}

function toggleModePanel(kind) {
  const one = document.getElementById("onePanel");
  const grp = document.getElementById("groupPanel");
  if (kind === "one") {
    grp.classList.remove("open");
    one.classList.toggle("open");
    if (one.classList.contains("open")) {
      setTimeout(() => {
        const y = one.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        try { document.getElementById("oneAliasInput")?.focus({ preventScroll: true }); } catch(e) {}
      }, 35);
    }
  } else {
    one.classList.remove("open");
    grp.classList.toggle("open");
    if (grp.classList.contains("open")) {
      setTimeout(() => {
        const y = grp.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        try { document.getElementById("groupCodeInput")?.focus({ preventScroll: true }); } catch(e) {}
      }, 35);
    }
  }
}

function pickPurpose(btn) {
  document.querySelectorAll("#purposePills .pill-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}
function pickPill(groupId, btn) {
  document.querySelectorAll(`#${groupId} .pill-btn`).forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}
function getPillVal(groupId, fallback) {
  const a = document.querySelector(`#${groupId} .pill-btn.active`);
  return a ? a.dataset.val : fallback;
}

function toggleOptPill(groupId, btn) {
  const wasActive = btn.classList.contains("active");
  document.querySelectorAll(`#${groupId} .pill-btn`).forEach(b => b.classList.remove("active"));
  if (!wasActive) btn.classList.add("active");
}
function toggleCtxTag(btn) {
  const val = btn.dataset.val;
  if (val === "ninguno") {
    const was = btn.classList.contains("active");
    document.querySelectorAll("#ctxTagsPills .pill-btn").forEach(b => b.classList.remove("active"));
    if (!was) btn.classList.add("active");
    return;
  }
  const ningBtn = document.querySelector("#ctxTagsPills .pill-btn[data-val='ninguno']");
  if (ningBtn) ningBtn.classList.remove("active");
  if (btn.classList.contains("active")) {
    btn.classList.remove("active");
  } else {
    const actives = document.querySelectorAll("#ctxTagsPills .pill-btn.active");
    if (actives.length >= 3) { showToast("Puedes elegir hasta 3 etiquetas de contexto."); return; }
    btn.classList.add("active");
  }
}
function getSelectedCtxTags() {
  return [...document.querySelectorAll("#ctxTagsPills .pill-btn.active")].map(b => b.dataset.val).filter(Boolean).slice(0, 3);
}
function detectDeviceClass() {
  const w = window.innerWidth || 1024;
  if (w <= 640) return "mobile";
  if (w <= 1024) return "tablet";
  return "desktop";
}

const SS_LAST_REPORT = "bivec:phqgad_last_report_v1";

function _progressStore() {
  return localStorage;
}
function _progressKey() {
  return STATE.studyCode ? `${LS_SAVE}_${STATE.studyCode}_${STATE.mode}` : `${LS_SAVE}_${STATE.mode}`;
}
function _loadProgressTTL() {
  try {
    const store = _progressStore();
    let raw = JSON.parse(store.getItem(_progressKey()) || (!STATE.studyCode ? (localStorage.getItem(LS_SAVE) || "null") : "null"));
    if (!raw || !raw.answers) return null;
    if (raw.savedAt && (Date.now() - Number(raw.savedAt)) > 86400000) {
      clearLocalProgress();
      return null;
    }
    return raw;
  } catch(e) { return null; }
}
function saveLocalProgress() {
  try {
    _progressStore().setItem(_progressKey(), JSON.stringify({ mode:STATE.mode, answers:STATE.answers, rts:STATE.rts, paradata:STATE.paradata || {}, nudgeCount:STATE.nudgeCount || 0, qIdx:STATE.qIdx, startedAt:STATE.startedAt, subId:STATE.submissionId, savedAt:Date.now() }));
  } catch(e) {
    console.warn("[BIVEC PHQ/GAD] Could not persist progress:", e);
    if (e && e.name === "QuotaExceededError" && !saveLocalProgress._warned && typeof showToast === "function") {
      saveLocalProgress._warned = true;
      showToast("Almacenamiento local lleno: evita cerrar esta pestaña hasta finalizar el cuestionario.", true);
    }
  }
}
function clearLocalProgress() {
  try { localStorage.removeItem(_progressKey()); } catch(e) {}
  try { sessionStorage.removeItem(_progressKey()); } catch(e) {}
}

function updateStartHint() {
  const sh = document.getElementById("startSavedHint");
  const rst = document.getElementById("btnReset");
  const bLbl = document.getElementById("btnStartLbl");
  if (!sh || STATE.studyCode || STATE.panelCode) return;
  const saved = _loadProgressTTL();
  const cnt = saved && saved.answers ? Object.keys(saved.answers).length : 0;
  if (cnt > 0) {
    const tot = buildQuestions(saved.mode || "combined").length;
    sh.style.display = "block";
    sh.textContent = `Progreso guardado automáticamente en este dispositivo (${cnt}/${tot}).`;
    if (rst) rst.style.display = "";
    if (bLbl) bLbl.textContent = "Continuar evaluación";
  } else if (localStorage.getItem("bivec:session")) {
    sh.style.display = "block";
    sh.innerHTML = '● Sesión activa · Las evaluaciones a 1 persona o grupos se guardarán directo en <a href="../app/" style="text-decoration:underline;" rel="nofollow">Mi cuenta</a>.';
    if (rst) rst.style.display = "none";
    if (bLbl) bLbl.textContent = "Empezar el test";
  } else {
    sh.style.display = "none";
    if (rst) rst.style.display = "none";
    if (bLbl) bLbl.textContent = "Empezar el test";
  }
}

function startQuiz() {
  const chk = document.getElementById("chkConsent");
  if (!chk.checked) {
    const box = document.getElementById("consentBox");
    if (box) {
      box.classList.add("err", "need");
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    chk.focus();
    showToast("Marca la casilla de consentimiento informado para empezar.", true);
    return;
  }
  if (!STATE.consentTs) {
    STATE.consentTs = Math.floor(Date.now() / 1000);
    const jur = STATE.studyMeta?.jurisdiction || STATE.countryIso || "INT";
    STATE.consentVer = window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : `2.0-${jur}`;
  }
  if (chk && chk.checked) onConsentChange(chk);
  try {
    const saved = _loadProgressTTL();
    if (saved && saved.answers && Object.keys(saved.answers).length > 0) {
      STATE.mode = STATE.studyCode ? STATE.mode : (saved.mode || STATE.mode);
      STATE.answers = saved.answers || {};
      STATE.rts = saved.rts || {};
      STATE.paradata = saved.paradata && typeof saved.paradata === "object" ? saved.paradata : {};
      STATE.nudgeCount = Number(saved.nudgeCount || 0);
      STATE.qIdx = saved.qIdx || 0;
      STATE.startedAt = saved.startedAt || Date.now();
      if (saved.subId && STATE.studyCode) STATE.submissionId = String(saved.subId);
    } else {
      STATE.answers = {}; STATE.rts = {}; STATE.paradata = {}; STATE.nudgeCount = 0; STATE.qIdx = 0; STATE.startedAt = Date.now();
    }
  } catch(e) { STATE.answers = {}; STATE.rts = {}; STATE.paradata = {}; STATE.nudgeCount = 0; STATE.qIdx = 0; STATE.startedAt = Date.now(); }
  STATE.questions = buildQuestions(STATE.mode);
  if (STATE.qIdx >= STATE.questions.length) STATE.qIdx = STATE.questions.length - 1;
  STATE.fastStreak = 0;
  if (!_quizHistPushed) {
    try { history.pushState({ phqQuiz: true }, ""); _quizHistPushed = true; } catch(e) {}
  }
  showStage("view-quiz");
  renderQuestion();
}

const K_QTHEME = "bivec:quiz_theme";
function syncThemeColorMeta() {
  const m = document.getElementById("metaThemeColor");
  if (!m) return;
  if (!document.body.classList.contains("quiz-mode")) { m.content = "#142B47"; return; }
  m.content = document.body.classList.contains("quiz-night") ? "#12161F" : "#FFFFFF";
}
function applyQuizTheme(isNight) {
  document.body.classList.toggle("quiz-night", Boolean(isNight));
  const btn = document.getElementById("quizThemeBtn");
  if (btn) {
    btn.setAttribute("aria-pressed", isNight ? "true" : "false");
    btn.setAttribute("aria-label", isNight ? "Cambiar a modo papel cálido" : "Activar modo descanso visual nocturno");
    btn.title = isNight ? "Modo papel cálido" : "Modo noche / descanso visual";
  }
  syncThemeColorMeta();
}
function initQuizTheme() {
  let saved = null;
  try { saved = localStorage.getItem(K_QTHEME); } catch(e) {}
  const preferDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyQuizTheme(saved ? (saved === "night") : preferDark);
}
function toggleQuizTheme() {
  const next = !document.body.classList.contains("quiz-night");
  applyQuizTheme(next);
  try { localStorage.setItem(K_QTHEME, next ? "night" : "day"); } catch(e) {}
}
function clearQuizTimers() {
  clearTimeout(STATE.advanceTimer);
  clearTimeout(STATE.cooldownTimer);
  clearTimeout(STATE.fadeTimer);
  STATE.isAdvancing = false;
  const sr = document.getElementById("scaleRow");
  if (sr) sr.classList.remove("cooling");
  const qt = document.getElementById("qText");
  if (qt) qt.classList.remove("fading");
}
initQuizTheme();

// Gesto táctil móvil: deslizar a la derecha para volver a la pregunta anterior (respetando borde nativo)
(function bindQuizSwipe() {
  const el = document.getElementById("view-quiz");
  if (!el) return;
  let sx = 0, sy = 0, tracking = false;
  el.addEventListener("touchstart", e => {
    const x0 = e.touches.length === 1 ? e.touches[0].clientX : -1;
    if (e.touches.length === 1 && x0 >= 28 && x0 <= window.innerWidth - 28) {
      tracking = true; sx = x0; sy = e.touches[0].clientY;
    } else { tracking = false; }
  }, { passive: true });
  el.addEventListener("touchcancel", () => { tracking = false; }, { passive: true });
  el.addEventListener("touchend", e => {
    if (!tracking || e.changedTouches.length !== 1) { tracking = false; return; }
    tracking = false;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = Math.abs(e.changedTouches[0].clientY - sy);
    if (dx > 65 && dy < 55 && STATE.qIdx > 0) goBack();
  }, { passive: true });
})();

function renderQuestion() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const q = STATE.questions[STATE.qIdx];
  const tot = STATE.questions.length;
  const pct = STATE.qIdx <= 0 ? 0 : Math.min(100, Math.round((0.12 + 0.88 * Math.pow(STATE.qIdx / tot, 0.78)) * 100));
  document.getElementById("topBar").style.width = pct + "%";
  document.getElementById("headerCounter").textContent = `${q.scale} · ${STATE.qIdx + 1} / ${tot}`;
  document.getElementById("qCounter").textContent = `${q.scale} · Pregunta ${STATE.qIdx + 1} de ${tot}`;
  document.getElementById("qText").textContent = q.text; if (window.BivecAlto) window.BivecAlto(STATE.questions.map(x => x.text));
  const sw = document.getElementById("swipeHint");
  if (sw) sw.classList.toggle("is-hidden", STATE.qIdx === 0 || STATE.qIdx >= 4);
  const cur = STATE.answers[q.code];
  document.querySelectorAll("#scaleRow .phq-opt").forEach(b => {
    const isSel = cur !== undefined && Number(b.dataset.v) === cur;
    b.classList.toggle("selected", isSel);
    b.setAttribute("aria-checked", isSel ? "true" : "false");
    b.blur();
  });
  document.getElementById("btnBack").style.visibility = STATE.qIdx === 0 ? "hidden" : "visible";
  syncImmediateItem9Help();
  STATE.qShownAt = performance.now();
  STATE.itemActiveMs = 0;
  STATE.curItemBlurs = 0;
}

if (!window.__bivecPhqVisBound) {
  window.__bivecPhqVisBound = true;
  document.addEventListener("visibilitychange", () => {
    const qv = document.getElementById("view-quiz");
    if (!qv || qv.style.display === "none" || getComputedStyle(qv).display === "none") return;
    if (document.hidden) {
      if (STATE.qShownAt) {
        STATE.itemActiveMs = Math.min(60000, (STATE.itemActiveMs || 0) + Math.max(0, performance.now() - STATE.qShownAt));
        STATE.qShownAt = 0;
      }
      STATE.curItemBlurs = Math.min(15, (STATE.curItemBlurs || 0) + 1);
    } else {
      STATE.qShownAt = performance.now();
    }
  });
}

function answer(val) {
  if (STATE.isAdvancing) return;
  const q = STATE.questions[STATE.qIdx];
  if (!q) return;
  STATE.isAdvancing = true;
  clearTimeout(STATE.advanceTimer);
  clearTimeout(STATE.cooldownTimer);
  clearTimeout(STATE.fadeTimer);
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  if (navigator.vibrate) { try { navigator.vibrate(8); } catch(e) {} }
  const segMs = (STATE.itemActiveMs || 0) + (STATE.qShownAt ? Math.max(0, performance.now() - STATE.qShownAt) : 0);
  const dt = Math.max(50, Math.min(60000, Math.round(segMs)));
  STATE.itemActiveMs = 0;
  const prevAns = STATE.answers[q.code];
  STATE.answers[q.code] = val;
  if (q.code === "PHQ9") {
    if (val >= 1) STATE.quizCrisisMinimized = false;
    syncImmediateItem9Help();
  }
  STATE.rts[q.code] = STATE.rts[q.code] ? Math.min(60000, STATE.rts[q.code] + dt) : dt;
  const rtTick = Math.max(1, Math.min(12000, Math.round((STATE.rts[q.code] || dt) / 50)));
  const idleFlag = segMs >= 30000 ? 1 : 0;
  if (!STATE.paradata[q.code]) {
    STATE.paradata[q.code] = { rf: rtTick, rc: rtTick, rev: 0, fv: val, pos: STATE.qIdx + 1, blur: STATE.curItemBlurs || 0, idle: idleFlag };
  } else {
    if (prevAns !== undefined && prevAns !== val) STATE.paradata[q.code].rev = Math.min(15, (STATE.paradata[q.code].rev || 0) + 1);
    STATE.paradata[q.code].rc = Math.max(STATE.paradata[q.code].rf, rtTick);
    STATE.paradata[q.code].blur = Math.min(15, (STATE.paradata[q.code].blur || 0) + (STATE.curItemBlurs || 0));
    if (idleFlag) STATE.paradata[q.code].idle = 1;
  }
  STATE.curItemBlurs = 0;
  saveLocalProgress();

  // Resalta la opción seleccionada durante el cooldown anti-doble-toque (protege Ítem 9 sin parpadeo)
  document.querySelectorAll("#scaleRow .phq-opt").forEach(b => {
    const isSel = Number(b.dataset.v) === val;
    b.classList.toggle("selected", isSel);
    b.setAttribute("aria-checked", isSel ? "true" : "false");
  });

  // Control anti-rapidez sin sesgo asintomático: nunca dispara sobre respuestas "0 · Ningún día" y detiene el avance mientras el aviso esté abierto
  let openedSpeedModal = false;
  if (dt < 850 && val > 0) {
    STATE.fastStreak++;
    if (STATE.fastStreak >= 4 && !STATE.speedWarned && STATE.qIdx < STATE.questions.length - 2) {
      STATE.speedWarned = true;
      STATE.fastStreak = 0;
      STATE.nudgeCount = (STATE.nudgeCount || 0) + 1;
      STATE.pendingAdvanceAfterSpeed = true;
      STATE.isAdvancing = false;
      openedSpeedModal = true;
      document.getElementById("speedModal").classList.add("open");
    }
  } else {
    STATE.fastStreak = 0;
  }
  if (openedSpeedModal) return;

  const qt = document.getElementById("qText");
  const sr = document.getElementById("scaleRow");
  if (sr) sr.classList.add("cooling");

  if (STATE.qIdx + 1 < STATE.questions.length) {
    STATE.fadeTimer = setTimeout(() => { if (qt) qt.classList.add("fading"); }, 40);
    STATE.advanceTimer = setTimeout(() => {
      STATE.qIdx++;
      renderQuestion();
      if (qt) qt.classList.remove("fading");
      STATE.cooldownTimer = setTimeout(() => {
        STATE.isAdvancing = false;
        if (sr) sr.classList.remove("cooling");
      }, 170);
    }, 155);
  } else {
    clearQuizTimers();
    document.getElementById("topBar").style.width = "100%";
    document.getElementById("headerCounter").textContent = "";
    openFinishStep();
  }
}

function closeSpeedModal() {
  document.getElementById("speedModal").classList.remove("open");
  if (STATE.pendingAdvanceAfterSpeed) {
    STATE.pendingAdvanceAfterSpeed = false;
    if (STATE.qIdx + 1 < STATE.questions.length) {
      STATE.qIdx++;
      renderQuestion();
    } else {
      openFinishStep();
    }
    return;
  }
  STATE.qShownAt = performance.now();
}

function goBack() {
  clearQuizTimers();
  if (STATE.qIdx > 0) { STATE.qIdx--; renderQuestion(); }
}

function pauseQuiz(fromPopState) {
  clearQuizTimers();
  saveLocalProgress();
  if (_quizHistPushed) {
    _quizHistPushed = false;
    if (!fromPopState && history.state && history.state.phqQuiz) {
      _modalHistIgnore = true;
      try { history.back(); } catch(e) { _modalHistIgnore = false; }
    }
  }
  document.getElementById("headerCounter").textContent = "";
  updateStartHint();
  renderGuestPanels();
  showStage("view-start");
  showToast("Avance guardado en este dispositivo");
}

function resetQuiz(skipConfirm) {
  if (!skipConfirm && (Object.keys(STATE.answers || {}).length > 0 || STATE.lastReport)) {
    if (!window.confirm("¿Reiniciar el tamizaje y borrar las respuestas actuales en pantalla?")) return;
  }
  clearLocalProgress();
  try { sessionStorage.removeItem(SS_LAST_REPORT); } catch(_) {}
  STATE.answers = {}; STATE.rts = {}; STATE.paradata = {}; STATE.nudgeCount = 0; STATE.pendingAdvanceAfterSpeed = false; STATE.qIdx = 0; STATE.speedWarned = false; STATE.lastReport = null; STATE.quizCrisisMinimized = false;
  syncImmediateItem9Help();
  document.getElementById("topBar").style.width = "0%";
  document.getElementById("headerCounter").textContent = "";
  updateStartHint();
  renderGuestPanels();
  showStage("view-start");
}

function backToLastQuestion() {
  STATE.qIdx = STATE.questions.length - 1;
  showStage("view-quiz");
  renderQuestion();
}

function getReportDefaults() {
  try { return JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}"); } catch(e) { return {}; }
}

function syncHfConsentVisibility() {
  const cb = document.getElementById("fAnonNorms");
  const w = document.getElementById("hfConsentWrap");
  const hf = document.getElementById("fConsentHf");
  if (!w) return;
  const show = Boolean(cb && cb.checked);
  w.style.display = show ? "flex" : "none";
  if (!show && hf) hf.checked = false;
}
(function wireInputModalityClin() {
  let sawKey = false, sawPtr = "";
  const update = () => {
    if (sawKey && sawPtr) STATE.inputMode = "mixed";
    else if (sawKey) STATE.inputMode = "keyboard";
    else if (sawPtr) STATE.inputMode = sawPtr;
  };
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("view-quiz")?.style.display !== "none" && /^[0-3]$/.test(e.key)) { sawKey = true; update(); }
  }, { passive: true });
  document.addEventListener("pointerdown", (e) => {
    if (document.getElementById("view-quiz")?.style.display !== "none") {
      sawPtr = (e.pointerType === "touch" || e.pointerType === "pen") ? "touch" : "mouse";
      update();
    }
  }, { passive: true });
})();

function openFinishStep() {
  const tot = STATE.questions.length;
  document.getElementById("finishTitle").textContent = `${tot} de ${tot} preguntas respondidas`;
  syncImmediateItem9Help();
  const rDef = getReportDefaults();
  document.getElementById("fEvaluator").value = rDef.evaluator || "";
  document.getElementById("fClinic").value = rDef.clinic || "";
  document.getElementById("fIncludeSig").checked = typeof rDef.includeSig === "boolean" ? rDef.includeSig : true;
  document.getElementById("openWebFields").style.display = STATE.studyCode ? "none" : "block";
  const anonWrap = document.getElementById("anonNormsWrap");
  if (anonWrap) {
    const showAnon = !STATE.studyCode || Boolean(STATE.studyMeta && STATE.studyMeta.norm_opt_in);
    anonWrap.style.display = showAnon ? "flex" : "none";
  }
  syncHfConsentVisibility();
  // Show standard PHQ-10 functional impairment item (LOINC 69722-7) when any PHQ or GAD symptom > 0
  const phq10El = document.getElementById("phq10Wrap");
  if (phq10El) {
    const anySym = Object.values(STATE.answers || {}).some(v => Number(v) > 0);
    phq10El.style.display = anySym ? "block" : "none";
  }
  const cSel = document.getElementById("fCountry");
  if (cSel && !STATE.countryTouched && STATE.countryIso) {
    const opt = cSel.querySelector(`option[value="${STATE.countryIso}"]`);
    if (opt) { cSel.value = STATE.countryIso; STATE.countrySource = "ip_geo"; }
  }
  if (STATE.studyCode) {
    document.getElementById("btnGenerateReport").textContent = "Finalizar y enviar respuestas →";
  } else {
    document.getElementById("btnGenerateReport").textContent = "Ver resultados e informe PDF →";
  }
  showStage("view-finish");
}

function phqBand(s) { return s <= 4 ? "Mínima o ausente" : (s <= 9 ? "Leve" : (s <= 14 ? "Moderada" : (s <= 19 ? "Moderadamente severa" : "Severa"))); }
function gadBand(s) { return s <= 4 ? "Mínima" : (s <= 9 ? "Leve" : (s <= 14 ? "Moderada" : "Severa")); }
function adsBand(s) { return s <= 9 ? "Mínimo" : (s <= 19 ? "Leve" : (s <= 29 ? "Moderado" : "Severo")); }

function computeScores(ans, rts, mode, elapsedSec) {
  const phqVals = PHQ_ITEMS.map(x => ans[x.code]).filter(v => v !== undefined);
  const phq8Vals = PHQ_ITEMS.slice(0,8).map(x => ans[x.code]).filter(v => v !== undefined);
  const gadVals = GAD_ITEMS.map(x => ans[x.code]).filter(v => v !== undefined);
  const hasPhq9 = mode !== "gad7" && mode !== "phq8" && phqVals.length === 9;
  const hasPhq8 = mode === "phq8" && phq8Vals.length === 8;
  const hasGad7 = mode !== "phq9" && gadVals.length === 7;
  const phq9 = hasPhq9 ? phqVals.reduce((a,b)=>a+b,0) : null;
  const phq8 = (hasPhq8 || hasPhq9) ? phq8Vals.reduce((a,b)=>a+b,0) : null;
  const gad7 = hasGad7 ? gadVals.reduce((a,b)=>a+b,0) : null;
  const ads16 = (phq9 !== null && gad7 !== null) ? phq9 + gad7 : null;
  const ads15 = (mode === "phq8" && phq8 !== null && gad7 !== null) ? phq8 + gad7 : null;
  const i9 = ans["PHQ9"] !== undefined ? ans["PHQ9"] : null;

  const allVals = Object.values(ans);
  let maxRun = 1, cur = 1, maxNzRun = 0, curNz = 0, prevNz = null;
  for (let i=0;i<allVals.length;i++) {
    const v = allVals[i];
    if (i > 0) { if (v===allVals[i-1]) { cur++; if (cur>maxRun) maxRun=cur; } else cur=1; }
    if (v > 0 && v === prevNz) curNz++;
    else if (v > 0) curNz = 1;
    else curNz = 0;
    if (curNz > maxNzRun) maxNzRun = curNz;
    prevNz = v;
  }
  const isAsymptomatic = allVals.length > 0 && allVals.every(v => v === 0);
  const mean = allVals.length ? allVals.reduce((a,b)=>a+b,0)/allVals.length : 0;
  const irv = allVals.length > 1 ? Math.sqrt(allVals.reduce((a,b)=>a+Math.pow(b-mean,2),0)/(allVals.length-1)) : 0;
  const rtArr = Object.values(rts || {});
  const fastPct = rtArr.length ? Math.round(100 * rtArr.filter(x => x < 900).length / rtArr.length) : 0;

  return {
    mode, phq9, phq8, gad7, ads16, ads15, item9: i9,
    item9Alert: i9 !== null && i9 >= 1,
    phq9_band: phq9 !== null ? phqBand(phq9) : null,
    phq8_band: phq8 !== null ? phqBand(phq8) : null,
    gad7_band: gad7 !== null ? gadBand(gad7) : null,
    ads16_band: ads16 !== null ? adsBand(ads16) : null,
    ads15_band: ads15 !== null ? adsBand(ads15) : null,
    maxRun, maxNzRun, isAsymptomatic, irv, fastPct, elapsedSec: Math.max(1, Math.round(elapsedSec || 60)),
    nItems: allVals.length
  };
}

function genBatteryPidToken() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "P-";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
function buildBatteryNextUrl(label) {
  if (STATE.takeNum >= 2) return "";
  const m = STATE.studyMeta;
  if (!m || !m.next_study_code) return "";
  const nextInst = m.next_instrument_id || "bf-es-1.3";
  const base = nextInst === "bf-es-1.3"
    ? "../test-big-five-es/"
    : (nextInst === "onet-mini-ip-es-1.0"
        ? "../test-orientacion-vocacional/"
        : (nextInst === "cbi-19-es-1.0" ? "../test-burnout-cbi/" : "./"));
  const q = [`estudio=${encodeURIComponent(m.next_study_code)}`];
  if (label && label !== "Anónimo") q.push(`pid=${encodeURIComponent(label)}`);
  if (STATE.applyHere) q.push((nextInst === "bf-es-1.3" || nextInst === "onet-mini-ip-es-1.0" || nextInst === "cbi-19-es-1.0") ? "directo=1" : "applyHere=1");
  return `${base}?${q.join("&")}`;
}
function renderBatteryNextBox(containerId, label) {
  const box = document.getElementById(containerId);
  if (!box) return;
  const url = buildBatteryNextUrl(label);
  if (!url) { box.style.display = "none"; box.innerHTML = ""; return; }
  const n2Inst = STATE.studyMeta?.next_instrument_id || "bf-es-1.3";
  const n2Name = n2Inst === "bf-es-1.3"
    ? "Personalidad (Big Five · 15–20 min)"
    : (n2Inst === "onet-mini-ip-es-1.0"
        ? "Orientación Vocacional (Holland · 3–4 min)"
        : (n2Inst === "cbi-19-es-1.0" ? "Burnout Laboral (CBI-19 · 3 min)" : "Cuestionario complementario"));
  box.style.display = "block";
  box.innerHTML = `
    <div style="border:1.5px solid #0F766E;background:#F0FDFA;border-radius:12px;padding:1rem 1.15rem;">
      <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#0F766E;margin-bottom:0.25rem;">Parte 1 de 2 lista</div>
      <div style="font-size:0.88rem;color:#0F172A;line-height:1.48;margin-bottom:0.7rem;">Tus respuestas se guardaron. Falta el segundo cuestionario: <strong>${esc(n2Name)}</strong>.</div>
      <a class="btn" style="width:100%;min-height:44px;" href="${esc(url)}">Continuar a la parte 2 →</a>
    </div>`;
}

async function finalizeAndShowReport() {
  const rtValsActive = Object.values(STATE.rts || {}).filter(x => typeof x === "number" && x > 0);
  const activeSecSum = rtValsActive.length ? Math.round(rtValsActive.reduce((s, ms) => s + Math.min(ms, 30000), 0) / 1000) : 0;
  const elapsedSec = activeSecSum > 0 ? activeSecSum : (STATE.startedAt ? (Date.now() - STATE.startedAt) / 1000 : 90);
  const res = computeScores(STATE.answers, STATE.rts, STATE.mode, elapsedSec);

  const age = document.getElementById("fAge").value ? Number(document.getElementById("fAge").value) : null;
  const sex = getPillVal("sexPills", "N");
  const pickedCountry = (document.getElementById("fCountry")?.value || "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(pickedCountry)) STATE.countryIso = pickedCountry;
  const pgiRaw = Number(getPillVal("pgiPills", "0"));
  const pgiVal = (Number.isInteger(pgiRaw) && pgiRaw >= 1 && pgiRaw <= 5) ? pgiRaw : null;
  const ctxTags = getSelectedCtxTags();
  let rawPid = (document.getElementById("fName").value || document.getElementById("invitePidInput").value || "").trim();
  if (!rawPid && STATE.studyCode && STATE.studyMeta && STATE.studyMeta.next_study_code) {
    rawPid = genBatteryPidToken();
  }
  const label = rawPid || "Anónimo";
  const rDefNow = getReportDefaults();
  const evaluator = (document.getElementById("fEvaluator").value || "").trim() || (STATE.studyCode ? (rDefNow.evaluator || "Autoadministrado") : "Autoadministrado");
  const clinic = (document.getElementById("fClinic").value || "").trim() || (STATE.studyCode ? (rDefNow.clinic || "") : "");
  const includeSig = STATE.studyCode && !STATE.applyHere
    ? (typeof rDefNow.includeSig === "boolean" ? rDefNow.includeSig : true)
    : Boolean(document.getElementById("fIncludeSig").checked);
  const normKey = document.getElementById("fNorm").value || "gen";
  const scope = document.getElementById("fScope").value || "Autoevaluación / Orientación";
  STATE.normStratum = normKey;

  let receiptCode = "";
  let submitOk = true;
  let submitErrMsg = "";
  const pStrAll = PHQ_ITEMS.map(x => (STATE.answers[x.code] !== undefined ? String(STATE.answers[x.code]) : "-")).join("");
  const gStrAll = GAD_ITEMS.map(x => (STATE.answers[x.code] !== undefined ? String(STATE.answers[x.code]) : "-")).join("");
  const impSel = document.querySelector("#impPills .pill-btn.active");
  const impChar = (impSel && /^[0-3]$/.test(impSel.dataset.val || "")) ? impSel.dataset.val : "-";
  const resp17All = pStrAll + gStrAll + impChar;
  const rtArrAll = Object.values(STATE.rts || {}).sort((a,b)=>a-b);
  const medRtAll = rtArrAll.length ? rtArrAll[Math.floor(rtArrAll.length / 2)] : 0;
  const isMinorPhq = (age !== null && age < 18) || Boolean(STATE.studyMeta && /educa/i.test(STATE.studyMeta.purpose || ""));
  const anonConsent = !isMinorPhq && Boolean(document.getElementById("fAnonNorms")?.checked);
  const hfConsent = false;
  const effectiveCountry = pickedCountry === "NA" ? "NA" : (pickedCountry || (STATE.countryTouched ? "NA" : (STATE.countryIso || "NA")));
  const effectiveCountrySrc = pickedCountry === "NA" ? "declined" : (STATE.countrySource || (pickedCountry ? "self_reported" : "declined"));

  const getBivecBatterySid = () => {
    try {
      const raw = JSON.parse(localStorage.getItem("bivec:battery_sid_v1") || "null");
      if (raw && raw.id && (Date.now() - Number(raw.ts || 0)) < 86400000) return raw.id;
      const id = "bs_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("bivec:battery_sid_v1", JSON.stringify({ id, ts: Date.now() }));
      return id;
    } catch (e) { return null; }
  };
  const bivecBatSid = getBivecBatterySid();
  const eduLevel = getPillVal("eduPills", "");
  const clinPd = (() => {
    const qs = STATE.questions || [];
    const hasItems = qs.length && Object.keys(STATE.paradata || {}).length > 0;
    if (!hasItems && pgiVal === null && !ctxTags.length && !eduLevel) return undefined;
    return {
      unit: "q50",
      items: hasItems ? qs.map((q, i) => {
        const p = STATE.paradata[q.code];
        if (p) return [p.rf, p.rc, p.rev, p.fv, p.pos, p.blur, p.idle];
        const t = Math.max(0, Math.min(12000, Math.round((STATE.rts[q.code] || 0) / 50)));
        return [t, t, 0, STATE.answers[q.code] ?? 0, i + 1, 0, 0];
      }) : [],
      pgi_s: pgiVal,
      context_tags: ctxTags,
      meta: {
        hour_local: new Date().getHours(),
        device_type: detectDeviceClass(),
        input_mode: STATE.inputMode || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches ? "touch" : "mouse"),
        country_source: effectiveCountrySrc,
        education_level: eduLevel || undefined,
        nudge_count: STATE.nudgeCount || 0
      }
    };
  })();

  if (STATE.studyCode) {
    const genBtn = document.getElementById("btnGenerateReport");
    const genOrig = genBtn ? genBtn.textContent : "";
    if (genBtn) { genBtn.disabled = true; genBtn.textContent = "Enviando..."; }
    try {
      const jurVer = STATE.consentVer || (window.BivecConsent ? window.BivecConsent.getConsentVersion(STATE.studyMeta?.jurisdiction || STATE.countryIso || "INT") : "2.0-INT");
      const payload = {
        instrument_version: modeToInstrumentId(STATE.mode),
        responses_17: resp17All,
        study_code: STATE.studyCode,
        submission_id: STATE.submissionId,
        participant_code: label === "Anónimo" ? "" : label.slice(0, 32),
        country_iso: effectiveCountry,
        age_yr: age,
        sex_code: sex,
        edu_isced: eduLevel || undefined,
        battery_session_id: bivecBatSid || undefined,
        duration_sec: res.elapsedSec,
        rt_median_ms: medRtAll,
        rt_fast_pct: res.fastPct,
        consent_accepted: true,
        consent_ver: jurVer,
        consent_ts: STATE.consentTs || Math.floor(Date.now() / 1000),
        norm_consent: Boolean(STATE.studyMeta && STATE.studyMeta.norm_opt_in && anonConsent),
        consent_hf: Boolean(STATE.studyMeta && STATE.studyMeta.norm_opt_in && hfConsent),
        adult_attested: hfConsent,
        paradata_v1: clinPd
      };
      const r = await fetch(`${API_BASE}/api/submit`, {
        method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify(payload)
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) {
        submitOk = false;
        submitErrMsg = d.error || "No se pudieron enviar tus respuestas.";
      } else {
        if (d.receipt_code) receiptCode = d.receipt_code;
        if (d.country_iso) STATE.countryIso = d.country_iso;
        if (STATE.studyMeta && STATE.studyMeta.next_study_code) {
          try {
            sessionStorage.setItem("bivec:bat_cons_" + STATE.studyMeta.next_study_code, JSON.stringify({
              ver: jurVer,
              ts: STATE.consentTs || Math.floor(Date.now() / 1000),
              at: Date.now()
            }));
          } catch (e) {}
        }
        clearLocalProgress();
        showToast("Evaluación enviada correctamente");
      }
    } catch(e) {
      submitOk = false;
      submitErrMsg = "Sin conexión con el servidor. Verifica tu internet e intenta reenviar.";
    } finally {
      if (genBtn) { genBtn.disabled = false; genBtn.textContent = genOrig; }
    }
  } else {
    clearLocalProgress();
    if (anonConsent) {
      fetch(`${API_BASE}/api/submit`, {
        method: "POST", headers: { "Content-Type":"application/json" },
        body: JSON.stringify({
          instrument_version: modeToInstrumentId(STATE.mode),
          responses_17: resp17All,
          study_code: null,
          submission_id: STATE.submissionId,
          participant_code: "",
          country_iso: effectiveCountry,
          age_yr: age,
          sex_code: sex,
          edu_isced: eduLevel || undefined,
          battery_session_id: bivecBatSid || undefined,
          duration_sec: res.elapsedSec,
          rt_median_ms: medRtAll,
          rt_fast_pct: res.fastPct,
          consent_accepted: true,
          consent_ver: STATE.consentVer || "2.0-INT",
          consent_ts: STATE.consentTs || Math.floor(Date.now() / 1000),
          norm_consent: 1,
          consent_hf: hfConsent,
          adult_attested: hfConsent,
          paradata_v1: clinPd
        })
      }).then(r => r.json()).then(d => { if (d && d.country_iso) STATE.countryIso = d.country_iso; }).catch(() => {});
    }
  }

  if (window.BivecLatamContext) {
    window.BivecLatamContext.renderPersonalNote("bivecLatamPersonalNote");
    if (anonConsent && !isMinorPhq) {
      window.BivecLatamContext.submit({
        instrument: STATE.mode === "phq9" ? "phq9" : (STATE.mode === "gad7" ? "gad7" : "phq-gad"),
        primaryScore: res.phqTotal ?? null,
        secondaryScore: res.gadTotal ?? null,
        severityBand: (res.phqBand || res.gadBand || "na"),
        item9Positive: Boolean(res.item9Alert),
        countryIso: effectiveCountry,
        ageYr: age,
        sexCode: sex,
        isMinor: isMinorPhq,
        consent: anonConsent
      });
    }
  }

  const fecha = new Date().toLocaleDateString("es-ES");
  STATE.lastReport = { res, answers: { ...STATE.answers }, questions: [...STATE.questions], label, evaluator, clinic, includeSig, normKey, scope, fecha, age, sex, medRtAll, clinPd, impChar };
  if (!STATE.studyCode && !STATE.panelCode) {
    try { sessionStorage.setItem(SS_LAST_REPORT, JSON.stringify({ ...STATE.lastReport, savedTs: Date.now() })); } catch(_) {}
  }

  // Crisis card SIEMPRE visible si Pregunta 9 >= 1 (incluso si solo comprobante)
  const cc = document.getElementById("crisisCard");
  if (res.item9Alert) {
    cc.style.display = "block";
    populateCrisisSelect();
  } else {
    cc.style.display = "none";
  }

  const hideResults = Boolean(STATE.studyCode && STATE.studyMeta && !STATE.studyMeta.show_results);
  document.getElementById("receiptOnlyCard").style.display = hideResults ? "block" : "none";
  document.getElementById("fullReportWrap").style.display = hideResults ? "none" : "block";
  if (hideResults) {
    const rTag = document.getElementById("receiptTag");
    const rTit = document.getElementById("receiptTitle");
    const rSub = document.getElementById("receiptSub");
    const rCodeBox = document.getElementById("receiptCodeBox");
    const rRetry = document.getElementById("receiptRetryWrap");
    if (!submitOk) {
      if (rTag) rTag.textContent = "Pendiente de envío";
      if (rTit) rTit.textContent = "No pudimos enviar tus respuestas";
      if (rSub) rSub.textContent = submitErrMsg;
      if (rCodeBox) rCodeBox.style.display = "none";
      if (rRetry) {
        rRetry.style.display = "block";
        rRetry.innerHTML = `<button type="button" class="btn btn-sm" onclick="finalizeAndShowReport()">Reintentar envío</button>`;
      }
      document.getElementById("batteryNextWrap").style.display = "none";
    } else {
      if (rTag) rTag.textContent = "Respuestas registradas";
      if (rTit) rTit.textContent = "¡Gracias por completar la evaluación!";
      if (rSub) rSub.textContent = "Tus respuestas fueron enviadas de forma segura al profesional o equipo responsable de este estudio.";
      if (rCodeBox) rCodeBox.style.display = "block";
      if (rRetry) rRetry.style.display = "none";
      document.getElementById("receiptCodeTxt").textContent = receiptCode || "REGISTRADO";
      renderBatteryNextBox("batteryNextWrap", label);
      const hasNextBat = Boolean(buildBatteryNextUrl(label));
      let hasSessRec = false; try { hasSessRec = Boolean(localStorage.getItem("bivec:session")); } catch(e) {}
      if (STATE.applyHere && !hasNextBat && hasSessRec && rRetry) {
        rRetry.style.display = "block";
        rRetry.innerHTML = `<div style="margin-top:0.4rem;padding-top:0.75rem;border-top:1px dashed var(--line);display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;"><span style="font-size:0.78rem;color:var(--muted);">Modo consultorio</span><a class="btn btn-soft btn-sm" href="${cleanBasePath()}?panel=${encodeURIComponent(STATE.studyCode)}">Abrir informe (solo evaluador) →</a></div>`;
      } else if (!STATE.applyHere && !hasNextBat && cc && cc.style.display === "none" && /^(investigaci|tesis|educaci|academ|docenc)/i.test(String((STATE.studyMeta && STATE.studyMeta.purpose) || "")) && rRetry) {
        rRetry.style.display = "block";
        rRetry.innerHTML = `<p style="margin:0.85rem 0 0;padding-top:0.75rem;border-top:1px solid var(--line);font-size:0.78rem;color:var(--muted);text-align:center;">¿Harás tu tesis pronto? Aplica tests validados gratis y baja tablas Word APA 7 en <a href="../tesis/" style="color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;">somosbivec.com/tesis →</a></p>`;
      }
    }
  } else {
    const hasSess = Boolean(localStorage.getItem("bivec:session"));
    const isInvOnly = Boolean(STATE.studyCode && !STATE.panelCode);
    document.getElementById("reportBackBar").style.display = "none";
    document.getElementById("repProtoTabsWrap").style.display = "none";
    renderBatteryNextBox("repBatteryNextWrap", label);
    document.getElementById("backToSuiteLink").style.display = (hasSess || STATE.applyHere) && !isInvOnly ? "" : "none";
    const newBtn = document.getElementById("btnNewSelfEval");
    const manLnk = document.getElementById("repManualFooterLink");
    if (newBtn) newBtn.style.display = isInvOnly ? "none" : "";
    if (manLnk) manLnk.style.display = isInvOnly ? "none" : "";
    const svBtn = document.getElementById("btnSaveSelfCloud");
    if (svBtn) {
      svBtn.style.display = !STATE.studyCode ? "" : "none";
      svBtn.disabled = false;
      svBtn.textContent = hasSess ? "Guardar en mi cuenta" : "Guardar gratis";
    }
    const bridge = document.getElementById("soloSuiteBridge");
    if (bridge) bridge.style.display = (!STATE.studyCode && !STATE.panelCode && !(STATE.lastReport && STATE.lastReport.res.item9Alert)) ? "block" : "none";
    renderReportView();
  }
  showStage("view-report");
}

async function saveSelfToAccount(btn) {
  if (!STATE.lastReport) return;
  let tok = ""; try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
  btn.disabled = true; btn.textContent = "Guardando...";
  try {
    const { res, answers, label, clinic, age, sex, medRtAll, clinPd } = STATE.lastReport;
    const rawLbl = (label && label !== "Anónimo") ? label : `AUTO-${new Date().toISOString().slice(2,10).replace(/-/g,"")}`;
    const code = `IND-${rawLbl.replace(/[^a-zA-Z0-9\-_]/g,"-").slice(0,20)}`;
    const stHdr = { "Content-Type":"application/json" };
    if (tok) stHdr["Authorization"] = `Bearer ${tok}`;
    const stRes = await fetch(`${API_BASE}/api/studies`, {
      method:"POST", headers: stHdr,
      body: JSON.stringify({ code, title:`Evaluación ${rawLbl}`, institution: clinic || "", purpose:"clinica", instrument_id: modeToInstrumentId(res.mode || STATE.mode), show_results:false, jurisdiction: window.BivecConsent ? window.BivecConsent.resolveDefaultJurisdiction(STATE.countryIso) : "INT" })
    });
    const stData = await stRes.json().catch(() => ({}));
    if (!stRes.ok || !stData.code) throw new Error(stData.error || "No se pudo crear el registro.");
    const pStr = PHQ_ITEMS.map(x => (answers[x.code] !== undefined ? String(answers[x.code]) : "-")).join("");
    const gStr = GAD_ITEMS.map(x => (answers[x.code] !== undefined ? String(answers[x.code]) : "-")).join("");
    const subRes = await fetch(`${API_BASE}/api/submit`, {
      method:"POST", headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({
        instrument_version: modeToInstrumentId(res.mode || STATE.mode),
        responses_17: pStr + gStr + (STATE.lastReport?.impChar || "-"),
        study_code: stData.code,
        submission_id: "self_" + Date.now().toString(36),
        participant_code: rawLbl.slice(0,32),
        country_iso: STATE.countryIso || undefined,
        age_yr: age || null,
        sex_code: sex || "N",
        edu_isced: getPillVal("eduPills", "") || undefined,
        battery_session_id: (() => { try { const r = JSON.parse(localStorage.getItem("bivec:battery_sid_v1") || "null"); return (r && r.id) ? r.id : undefined; } catch(e) { return undefined; } })(),
        duration_sec: res.elapsedSec || 60,
        rt_median_ms: medRtAll || 0,
        rt_fast_pct: res.fastPct || 0,
        consent_accepted: true,
        consent_ver: STATE.consentVer || "2.0-INT",
        consent_ts: STATE.consentTs || Math.floor(Date.now() / 1000),
        norm_consent: 0,
        paradata_v1: clinPd
      })
    });
    if (!subRes.ok) throw new Error("No se pudieron guardar las respuestas.");
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    if (!tok && stData.admin_key) { try { const gl = JSON.parse(localStorage.getItem("bivec_phq_guest_studies_v1") || "[]"); gl.unshift({ code: stData.code, adminKey: stData.admin_key, title: `Evaluación ${rawLbl}` }); localStorage.setItem("bivec_phq_guest_studies_v1", JSON.stringify(gl.slice(0, 15))); } catch(e){} location.href = `../app/?mode=register&claim=${encodeURIComponent(stData.code)}#key=${encodeURIComponent(stData.admin_key)}`; return; }
    btn.textContent = "Guardado en Mi cuenta ✓";
    showToast("Evaluación guardada en tu cuenta");
  } catch(e) {
    btn.disabled = false; btn.textContent = "Guardar en mi cuenta";
    showToast(e.message || "Error al guardar en tu cuenta", true);
  }
}

function getCrisisTargets() {
  return [
    { sel: "crisisCountrySel", tel: "crisisTelLink", det: "crisisDetails" },
    { sel: "quizCrisisCountrySel", tel: "quizCrisisTelLink", det: "quizCrisisDetails" },
    { sel: "finishCrisisCountrySel", tel: "finishCrisisTelLink", det: "finishCrisisDetails" }
  ];
}

function populateCrisisSelect(preferredIso) {
  // "NA" = no indicó país: se usa el país detectado por la conexión.
  const stated = STATE.countryIso && STATE.countryIso !== "NA" ? STATE.countryIso : "";
  const known = String(STATE.studyMeta?.jurisdiction || stated || STATE.geoIso || "").toUpperCase();
  const prefIso = preferredIso || (window.BivecConsent
    ? window.BivecConsent.resolveDefaultJurisdiction(known)
    : (known || "INT"));
  const crisis = window.BivecCrisis;
  // País detectado pero fuera del directorio: mostrar el directorio internacional, no adivinar por el idioma.
  const outside = !preferredIso && Boolean(crisis && known && !crisis.list().some(c => c.iso === known));
  const iso = crisis ? crisis.resolve(outside ? "INT" : prefIso).iso : "INT";

  getCrisisTargets().forEach(t => {
    const sel = document.getElementById(t.sel);
    if (!sel) return;
    if (!sel.options.length) {
      const entries = crisis ? crisis.list() : [{ iso: "INT", country: "Otro país" }];
      entries.forEach(c => {
        const o = document.createElement("option");
        o.value = c.iso;
        o.textContent = c.country;
        sel.appendChild(o);
      });
    }
    sel.value = iso;
  });
  renderCrisisCountry(iso);
}

function renderCrisisCountry(iso) {
  STATE.crisisCountryIso = iso;
  // Fuera de horario, o sin certeza, el botón principal lleva a emergencias y no a una línea cerrada.
  const r = window.BivecCrisis ? window.BivecCrisis.resolve(iso, new Date()) : {
    text: "Buscar ayuda en mi país (findahelpline.com)", href: "https://findahelpline.com/", external: true,
    details: "Si hay peligro inmediato, llama al número de emergencias de tu país."
  };
  const text = r.text, href = r.href, external = r.external, details = r.details;

  getCrisisTargets().forEach(t => {
    const sel = document.getElementById(t.sel);
    if (sel && sel.value !== iso && Array.from(sel.options).some(o => o.value === iso)) sel.value = iso;
    const a = document.getElementById(t.tel);
    if (a) {
      a.textContent = text;
      a.href = href;
      if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      } else {
        a.removeAttribute("target");
        a.removeAttribute("rel");
      }
    }
    const det = document.getElementById(t.det);
    if (det) det.textContent = details;
  });
}

function syncImmediateItem9Help() {
  const i9 = STATE.answers && STATE.answers.PHQ9 !== undefined ? Number(STATE.answers.PHQ9) : null;
  const active = i9 !== null && Number.isFinite(i9) && i9 >= 1;
  const qCard = document.getElementById("quizCrisisCard");
  const qMini = document.getElementById("quizCrisisMini");
  const fCard = document.getElementById("finishCrisisCard");
  if (active) {
    populateCrisisSelect(STATE.crisisCountryIso || "");
  }
  if (qCard) qCard.style.display = (active && !STATE.quizCrisisMinimized) ? "block" : "none";
  if (qMini) qMini.style.display = (active && STATE.quizCrisisMinimized) ? "block" : "none";
  if (fCard) fCard.style.display = active ? "block" : "none";
}

function toggleQuizCrisisCard(minimized) {
  STATE.quizCrisisMinimized = Boolean(minimized);
  syncImmediateItem9Help();
}

function bandClass(v, c1, c2) { return v < c1 ? "ok" : (v < c2 ? "warn" : "err"); }

function renderSegBar(val, mx, cutVal) {
  const pct = Math.min(100, Math.max(0, (val / mx) * 100));
  const cutPct = Math.min(100, Math.max(0, (cutVal / mx) * 100));
  const w1 = cutPct * 0.5, w2 = cutPct * 0.5, w3 = (100 - cutPct) * 0.45, w4 = (100 - cutPct) * 0.55;
  return `<div style="position:relative;margin:0.6rem 0 0.45rem;width:100%;">
    <div style="position:relative;height:20px;display:flex;align-items:center;" role="img" aria-label="Puntaje ${fmtEs(val,1)} de ${mx}">
      <div style="display:flex;width:100%;height:8px;border-radius:999px;overflow:hidden;">
        <span style="width:${w1}%;background:#99F6E4;"></span>
        <span style="width:${w2}%;background:#FDE68A;"></span>
        <span style="width:${w3}%;background:#FDBA74;"></span>
        <span style="width:${w4}%;background:#FCA5A5;"></span>
      </div>
      <span style="position:absolute;left:${cutPct}%;top:2px;bottom:2px;border-left:1.5px dashed #475569;pointer-events:none;"></span>
      <span style="position:absolute;left:calc(${pct}% - 6px);width:12px;height:12px;border-radius:999px;background:#142B47;border:2px solid #fff;box-shadow:0 1px 4px rgba(15,23,42,0.3);pointer-events:none;"></span>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:0.69rem;color:var(--muted);margin-top:1px;">
      <span>0</span><span>Corte ≥ ${cutVal}</span><span>${mx}</span>
    </div>
  </div>`;
}

function setNormStratum(st) {
  STATE.normStratum = st;
  if (STATE.lastReport) STATE.lastReport.normKey = st;
  document.getElementById("tabNormGen").classList.toggle("active", st === "gen");
  document.getElementById("tabNormUni").classList.toggle("active", st === "uni");
  renderReportView();
}

function renderReportView() {
  if (!STATE.lastReport) return;
  const { res, label, evaluator, clinic, fecha, normKey } = STATE.lastReport;
  const idxPct = normKey === "uni" ? 2 : 1;
  const strLbl = normKey === "uni" ? "Universitarios" : "Adultos general";
  document.getElementById("tabNormGen").classList.toggle("active", normKey === "gen");
  document.getElementById("tabNormUni").classList.toggle("active", normKey === "uni");
  document.getElementById("repNombre").textContent = label || "Anónimo";
  document.getElementById("repModeBadge").textContent = `${[(res.phq9 !== null ? "PHQ-9" : (res.phq8 !== null ? "PHQ-8" : "")), (res.gad7 !== null ? "GAD-7" : "")].filter(Boolean).join(" y ")}, ${fecha}`;
  document.getElementById("repMetaLine").textContent = STATE.panelCode || STATE.studyCode ? `Evaluador/a: ${evaluator}${clinic ? " · " + clinic : ""}` : "";

  const cards = [];
  if (res.phq9 !== null || res.phq8 !== null) {
    const is8 = res.mode === "phq8" || res.phq9 === null;
    const val = is8 ? res.phq8 : res.phq9;
    const mx = is8 ? 24 : 27;
    const band = is8 ? res.phq8_band : res.phq9_band;
    const tbl = is8 ? PHQ8_CW : PHQ_CW;
    const cw = tbl[Math.min(mx, Math.max(0, Math.round(val)))] || [0,0,0,50,0];
    cards.push(`<div class="kpi-card">
      <div class="kpi-lbl">${is8 ? "Depresión (PHQ-8)" : "Depresión (PHQ-9)"}</div>
      <div class="kpi-val">${val} <span style="font-size:0.9rem;font-weight:500;color:var(--muted);">/ ${mx}</span></div>
      <span class="kpi-band ${bandClass(val,10,15)}">${band}</span>
      ${renderSegBar(val, mx, 10)}
      <div class="kpi-sub">Percentil empírico: <strong>P${fmtEs(cw[idxPct],1)}</strong> (${strLbl})<br>${is8 ? "Escala PHQ-8 (sin ítem 9)" : `PROMIS T: <strong>${fmtEs(cw[3],1)}</strong> (±${fmtEs(cw[4],1)})`}</div>
    </div>`);
  }
  if (res.gad7 !== null) {
    const cw = GAD_CW[Math.min(21, Math.max(0, Math.round(res.gad7)))] || [0,0,0,50,0];
    cards.push(`<div class="kpi-card">
      <div class="kpi-lbl">Ansiedad (GAD-7)</div>
      <div class="kpi-val" style="color:#0F766E;">${res.gad7} <span style="font-size:0.9rem;font-weight:500;color:var(--muted);">/ 21</span></div>
      <span class="kpi-band ${bandClass(res.gad7,10,15)}">${res.gad7_band}</span>
      ${renderSegBar(res.gad7, 21, 10)}
      <div class="kpi-sub">Percentil empírico: <strong>P${fmtEs(cw[idxPct],1)}</strong> (${strLbl})<br>PROMIS T: <strong>${fmtEs(cw[3],1)}</strong> (±${fmtEs(cw[4],1)})</div>
    </div>`);
  }
  if (res.ads16 !== null || res.ads15 !== null) {
    const is16 = res.ads16 !== null;
    const val = is16 ? res.ads16 : res.ads15;
    const mx = is16 ? 48 : 45;
    const band = is16 ? res.ads16_band : res.ads15_band;
    cards.push(`<div class="kpi-card">
      <div class="kpi-lbl">${is16 ? "Malestar combinado (PHQ-ADS-16)" : "Malestar combinado (PHQ-ADS-15)"}</div>
      <div class="kpi-val">${val} <span style="font-size:0.9rem;font-weight:500;color:var(--muted);">/ ${mx}</span></div>
      <span class="kpi-band ${bandClass(val,20,30)}">${band}</span>
      ${renderSegBar(val, mx, 20)}
      <div class="kpi-sub">Índice conjunto de malestar emocional.<br>Umbral combinado: ≥ 20 pts.</div>
    </div>`);
  }
  document.getElementById("kpiGrid").innerHTML = cards.join("");

  // Orientación serena anti-nocebo (nunca alarmista ni diagnóstica)
  const highAny = (res.phq9 !== null && res.phq9 >= 10) || (res.phq8 !== null && res.phq8 >= 10) || (res.gad7 !== null && res.gad7 >= 10);
  document.getElementById("calmGuidanceBox").innerHTML = highAny
    ? `<strong>Lectura serena y próximos pasos:</strong> Tus respuestas reflejan síntomas frecuentes durante las últimas dos semanas por encima del umbral orientativo (≥ 10). Esto <strong>no constituye un diagnóstico</strong>, pero es una señal valiosa para descargar este informe PDF y conversarlo con un profesional de psicología o medicina.`
    : `<strong>Lectura serena y próximos pasos:</strong> Tus respuestas se ubican dentro del rango mínimo o leve para las últimas dos semanas. Puedes guardar el informe PDF como línea base para comparar más adelante si cambian tus niveles de estrés o descanso.`;

  // Validez e ítems
  const mins = Math.floor(res.elapsedSec / 60), secs = res.elapsedSec % 60;
  document.getElementById("validitySummaryBox").innerHTML = `<strong>Calidad del protocolo:</strong> ${res.nItems} reactivos completados · Tiempo activo: ${mins} min ${secs} s · Racha máxima idéntica: ${res.maxRun} · Variabilidad (IRV): ${fmtEs(res.irv, 2)}`;
  document.getElementById("itemDetailBody").innerHTML = STATE.lastReport.questions.map(q => {
    const v = STATE.lastReport.answers[q.code];
    return `<tr><td><strong>${q.code}</strong></td><td>${esc(q.text)}</td><td>${v !== undefined ? OPT_LABELS[v] : "--"}</td><td><strong>${v !== undefined ? v : "--"}</strong></td></tr>`;
  }).join("");

  document.getElementById("rciPhqWrap").style.display = (res.phq9 !== null || res.phq8 !== null) ? "" : "none";
  document.getElementById("rciGadWrap").style.display = res.gad7 !== null ? "" : "none";
  renderClinicalLongitudinalCard();
  renderSelfLongitudinalTracker();
  updateRciComparison();
}

function modeloPhq() {
  const d = STATE.lastReport, st = (STATE.panelData && STATE.panelData.study) || {};
  return window.BivecInforme.modelos.phq({ res: d.res, preguntas: d.questions, respuestas: d.answers, opciones: OPT_LABELS, nombre: d.label, evaluador: d.evaluator, centro: d.clinic, fecha: d.fecha, ambito: d.scope, edad: d.age, sexo: d.sex, pais: st.jurisdiction || (STATE.countryIso !== "NA" && STATE.countryIso) || STATE.geoIso });
}
async function descargarExcel(b) {
  if (!STATE.lastReport || !window.BivecInforme) return; b.disabled = true;
  try { await window.BivecInforme.excel(modeloPhq()); showToast("Excel descargado."); } catch (e) { showToast("No se pudo generar el Excel. Revisa tu conexión.", true); }
  b.disabled = false;
}
/** Vista previa editable y Word con los apartados de un informe clínico. */
function abrirInformeEditable() {
  if (!STATE.lastReport || !window.BivecInforme) return;
  window.BivecInforme.abrir(modeloPhq(), {
    directo: 1, pro: () => canEvaluatorLogo(), alPagar: () => openStudyPaywall("report_edit", async () => {}), aviso: (t, mal) => showToast(t, mal)
  });
}

async function ensureBatteryZipLib() {
  if (!window.BivecBatteryZip) {
    await loadScript("../shared/bivec-battery-zip.js?v=20261231v455");
  }
}

function buildClinicalEvolSvg(points, isPhq8) {
  const maxY = isPhq8 ? 24 : 27;
  const w = 540, h = 154, padL = 32, padR = 20, padT = 16, padB = 28;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = points.length;
  const xAt = i => n === 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW;
  const yAt = v => padT + plotH - (Math.min(maxY, Math.max(0, v)) / maxY) * plotH;
  const yCut = yAt(10).toFixed(1);

  const phqPts = points.map((p, i) => p.phq !== null ? { x: xAt(i), y: yAt(p.phq), v: p.phq, alert: p.item9_alert } : null).filter(Boolean);
  const gadPts = points.map((p, i) => p.gad !== null ? { x: xAt(i), y: yAt(p.gad), v: p.gad } : null).filter(Boolean);
  const poly = arr => arr.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  let svg = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:560px;height:auto;display:block;margin:0.55rem 0 0.3rem;" role="img" aria-label="Curva de evolución longitudinal PHQ y GAD">`;
  [0, 5, 10, 15, 20, maxY].forEach(val => {
    const yy = yAt(val).toFixed(1);
    svg += `<line x1="${padL}" y1="${yy}" x2="${w - padR}" y2="${yy}" stroke="${val === 10 ? "#B45309" : "#E2E8F0"}" stroke-width="${val === 10 ? "1.2" : "0.8"}" ${val === 10 ? 'stroke-dasharray="4 3"' : ""}/>`;
    svg += `<text x="${padL - 6}" y="${Number(yy) + 3}" text-anchor="end" font-size="9.5" fill="#64748B">${val}</text>`;
  });
  if (phqPts.length >= 2) svg += `<polyline fill="none" stroke="#142B47" stroke-width="2.4" stroke-linejoin="round" points="${poly(phqPts)}"/>`;
  if (gadPts.length >= 2) svg += `<polyline fill="none" stroke="#0F766E" stroke-width="2.2" stroke-linejoin="round" points="${poly(gadPts)}"/>`;
  phqPts.forEach(p => {
    if (p.alert) svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7.2" fill="none" stroke="#DC2626" stroke-width="1.6"/>`;
    svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.1" fill="#142B47" stroke="#fff" stroke-width="1.4"/>`;
    svg += `<text x="${p.x.toFixed(1)}" y="${(p.y - 7).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#142B47">${fmtEs(p.v, p.v % 1 ? 1 : 0)}</text>`;
  });
  gadPts.forEach(p => {
    svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.9" fill="#0F766E" stroke="#fff" stroke-width="1.4"/>`;
    svg += `<text x="${p.x.toFixed(1)}" y="${(p.y + 13).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F766E">${fmtEs(p.v, p.v % 1 ? 1 : 0)}</text>`;
  });
  points.forEach((p, i) => {
    const dtStr = p.created_at ? new Date(p.created_at * 1000).toLocaleDateString("es-EC", { day: "2-digit", month: "2-digit" }) : "";
    svg += `<text x="${xAt(i).toFixed(1)}" y="${h - 7}" text-anchor="middle" font-size="9.5" fill="#475569">T${p.t_index}${dtStr ? " (" + dtStr + ")" : ""}</text>`;
  });
  svg += `</svg>`;
  return svg;
}

function renderClinicalLongitudinalCard() {
  const box = document.getElementById("clinicalLongitudinalCard");
  if (!box) return;
  const lr = STATE.lastReport;
  const lg = lr && lr.longitudinal;
  if (!STATE.panelCode || !lg || !Array.isArray(lg.points) || !lg.points.length) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  const pts = lg.points;
  const isInd = /^IND-/i.test(STATE.panelCode || "");
  const curId = lr._protoId;
  const isPhq8 = lg.instrument_id === "phq8-gad7-es-1.0";
  const pro = isPanelPro(STATE.panelData);
  const usedTrials = parseInt(localStorage.getItem("bivec:evol_pdf_trials_v1") || "0", 10) || 0;
  const remTrials = Math.max(0, 2 - usedTrials);

  if (pts.length === 1) {
    box.style.display = "block";
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;">
        <div style="min-width:0;flex:1 1 220px;">
          <div style="font-size:0.84rem;font-weight:700;color:var(--ink);">Seguimiento longitudinal · Toma base (T1) registrada</div>
          <div style="font-size:0.77rem;color:var(--muted);line-height:1.45;margin-top:0.15rem;">Cuando vuelvas a evaluar a esta persona (en 14 o 28 días), BIVEC graficará automáticamente su curva T1 → T2 y calculará el cambio fiable (RCI 95 % y MCID ≥ 20 %).</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm" style="min-height:38px;" data-pid="${esc(lr.label || "")}" onclick="startFollowupTakePhq(this, this.dataset.pid)">+ Nueva medición (T2)</button>
      </div>`;
    return;
  }

  const chg = lg.change_baseline || {};
  const pillColor = (sc) => sc === "recovered" || sc === "improved"
    ? "background:#ECFDF5;color:#065F46;border:1px solid #A7F3D0;"
    : (sc === "deteriorated"
        ? "background:#FEF2F2;color:#991B1B;border:1px solid #FECACA;"
        : (sc === "mcid" ? "background:#EEF3F9;color:#1E3A8A;border:1px solid #BFDBFE;" : "background:#F8FAFC;color:#334155;border:1px solid #E2E8F0;"));

  const badges = [];
  if (chg.phq) {
    const c = chg.phq;
    badges.push(`<div style="padding:0.45rem 0.65rem;border-radius:9px;font-size:0.78rem;line-height:1.4;${pillColor(c.status_code)}">
      <strong>${isPhq8 ? "PHQ-8" : "PHQ-9"} (T1 → T${pts.length}):</strong> ${c.t1} → ${c.t2} (${c.delta_raw > 0 ? "+" : ""}${c.delta_raw} pts${c.pct_reduction !== null ? ` · ${fmtEs(c.pct_reduction, 0)} %` : ""}${c.z_rci_irt !== null ? ` · RCI z = ${fmtEs(c.z_rci_irt, 2)}` : ""})<br>
      <span>${esc(c.verdict_es)}</span>
    </div>`);
  }
  if (chg.gad) {
    const c = chg.gad;
    badges.push(`<div style="padding:0.45rem 0.65rem;border-radius:9px;font-size:0.78rem;line-height:1.4;${pillColor(c.status_code)}">
      <strong>GAD-7 (T1 → T${pts.length}):</strong> ${c.t1} → ${c.t2} (${c.delta_raw > 0 ? "+" : ""}${c.delta_raw} pts${c.pct_reduction !== null ? ` · ${fmtEs(c.pct_reduction, 0)} %` : ""}${c.z_rci_irt !== null ? ` · RCI z = ${fmtEs(c.z_rci_irt, 2)}` : ""})<br>
      <span>${esc(c.verdict_es)}</span>
    </div>`);
  }

  const takeTabs = pts.map(p => {
    const active = Number(p.id) === Number(curId);
    const dtS = p.created_at ? new Date(p.created_at * 1000).toLocaleDateString("es-EC", { day: "2-digit", month: "2-digit" }) : "";
    const alertIco = p.item9_alert ? ' <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.16em;color:#991B1B;" aria-label="Alerta Ítem 9"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>' : "";
    return `<button type="button" onclick="openPanelRow(${p.id}, ${isInd ? "true" : "false"})" style="min-height:30px;padding:0 0.6rem;border-radius:999px;font:inherit;font-size:0.74rem;font-weight:600;cursor:pointer;border:1px solid ${active ? "#142B47" : "#CBD5E1"};background:${active ? "#142B47" : "#fff"};color:${active ? "#fff" : "#334155"};">T${p.t_index}${dtS ? " · " + dtS : ""}${alertIco}</button>`;
  }).join("");

  const pdfHint = pro
    ? "Incluido en tu plan (con tu logo)"
    : (remTrials > 0 ? `${remTrials} de 2 pruebas gratis · Ilimitado sin marca en Pro` : "Disponible en BIVEC Pro ($149/año)");

  box.style.display = "block";
  box.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.5rem;">
      <div>
        <strong style="font-size:0.95rem;color:var(--ink);">Evolución longitudinal (T1 → T${pts.length})</strong>
        <span style="font-size:0.75rem;color:var(--muted);margin-left:0.45rem;">${chg.days_between ?? 0} días entre T1 y T${pts.length}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${takeTabs}</div>
    </div>
    ${buildClinicalEvolSvg(pts, isPhq8)}
    <div style="font-size:0.73rem;color:var(--muted);margin-bottom:0.65rem;">
      <span style="color:#142B47;font-weight:700;">● ${isPhq8 ? "PHQ-8" : "PHQ-9"}</span> &nbsp;·&nbsp;
      <span style="color:#0F766E;font-weight:700;">● GAD-7</span> &nbsp;·&nbsp;
      <span style="color:#B45309;">--- Corte clínico (10)</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0.5rem;margin-bottom:0.65rem;">${badges.join("")}</div>
    ${chg.shrout_warning ? `<div style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;border-radius:8px;padding:0.45rem 0.65rem;font-size:0.75rem;margin-bottom:0.65rem;line-height:1.45;"><strong>Nota metodológica:</strong> pasaron ≤ 7 días entre mediciones; descensos rápidos iniciales pueden reflejar habituación al cuestionario (efecto Shrout).</div>` : ""}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;padding-top:0.55rem;border-top:1px solid var(--line);">
      <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
        <button type="button" class="btn btn-sm" style="min-height:38px;" onclick="downloadEvolutionPdfPhq(this)">${pro || remTrials > 0 ? "PDF de Evolución (1 pág.)" : `${LOCK_ICON_SVG}<span>PDF de Evolución (Pro)</span>`}</button>
        <button type="button" class="btn btn-soft btn-sm" style="min-height:38px;" data-pid="${esc(lr.label || "")}" onclick="startFollowupTakePhq(this, this.dataset.pid)">+ Nueva medición (T${pts.length + 1})</button>
      </div>
      <span style="font-size:0.72rem;color:var(--muted);">${pdfHint}</span>
    </div>`;
}

async function downloadEvolutionPdfPhq(btn) {
  const lr = STATE.lastReport;
  if (!lr || !lr.longitudinal || lr.longitudinal.points.length < 2) return;
  const pro = isPanelPro(STATE.panelData);
  const usedTrials = parseInt(localStorage.getItem("bivec:evol_pdf_trials_v1") || "0", 10) || 0;
  if (!pro && usedTrials >= 2) {
    openStudyPaywall("evolution_pdf", () => downloadEvolutionPdfPhq(btn));
    return;
  }
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Generando PDF..."; }
  try {
    await ensureBatteryZipLib();
    const wsDef = (STATE.panelData && STATE.panelData.workspace_defaults) || getReportDefaults();
    let logoUrl = "";
    if (pro) {
      try { logoUrl = (wsDef && wsDef.logo) || getReportDefaults().logo || localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e) {}
    }
    await window.BivecBatteryZip.generateEvolutionPdf({
      study: STATE.panelData?.study || {},
      longitudinal: lr.longitudinal,
      evaluator: lr.evaluator,
      clinic: lr.clinic,
      includeSig: lr.includeSig,
      isPro: pro,
      logoUrl,
      label: lr.label,
      previewCb: async (doc, fname, titleTxt) => {
        await ensurePdfLibs(true);
        openPdfPreviewModal(doc, fname, titleTxt);
      }
    });
    if (!pro) {
      try { localStorage.setItem("bivec:evol_pdf_trials_v1", String(usedTrials + 1)); } catch(e) {}
      renderClinicalLongitudinalCard();
    }
  } catch (e) {
    showToast(e.message || "No se pudo generar el PDF de evolución.", true);
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

async function startFollowupTakePhq(btn, participantCode) {
  if (!STATE.panelCode) return;
  const tok = getPanelToken();
  if (!tok) return;
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Preparando..."; }
  try {
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/followup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${tok}` },
      body: JSON.stringify({ participant_code: participantCode || "" })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo preparar la medición.");
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    const baseClean = cleanBasePath();
    const tNum = d.next_t || 2;
    const pid = d.participant_code || participantCode || STATE.panelCode.replace(/^IND-/i, "");
    const partUrl = `${baseClean}?estudio=${encodeURIComponent(STATE.panelCode)}&pid=${encodeURIComponent(pid)}&t=${tNum}`;
    const directUrl = `${partUrl}&applyHere=1`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`Hola, te comparto tu enlace de seguimiento (Medición T${tNum} · Depresión y Ansiedad PHQ-9 / GAD-7, 2–3 min): ${partUrl}`)}`;
    const body = document.getElementById("panelSettingsBody");
    if (body) {
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
          <strong style="font-size:1rem;color:var(--ink);">Medición T${tNum} lista</strong>
          <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" onclick="closePanelSettings()">×</button>
        </div>
        <p style="font-size:0.84rem;color:var(--muted);line-height:1.5;margin:0 0 0.9rem;">El enlace se reabrió para <strong>${esc(pid)}</strong>. Cuando complete T${tNum}, verás automáticamente la curva T1 → T${tNum} y el cambio clínico fiable (RCI / MCID).</p>
        <div style="display:flex;flex-direction:column;gap:0.5rem;">
          <a class="btn" style="width:100%;min-height:44px;" href="${directUrl}">Aplicar T${tNum} aquí ahora</a>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
            <a class="btn btn-soft" style="min-height:42px;" href="${waUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <button type="button" class="btn btn-ghost" style="min-height:42px;" onclick="copySafe('${esc(partUrl)}', this, 'Enlace T${tNum} copiado')">Copiar enlace T${tNum}</button>
          </div>
        </div>`;
      document.getElementById("panelSettingsModal")?.classList.add("open");
      _pushModalHist();
    }
    await loadPanelView({ silent: true });
  } catch (e) {
    showToast(e.message || "No se pudo iniciar la medición.", true);
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

async function attachBigFiveToIndividualPhq(btn) {
  if (!STATE.panelCode) return;
  const tok = getPanelToken();
  if (!tok) return;
  const pid = (STATE.lastReport?.label && STATE.lastReport.label !== "Anónimo")
    ? STATE.lastReport.label
    : STATE.panelCode.replace(/^IND-/i, "");
  const stage1Done = Boolean(STATE.lastReport || (STATE.panelData?.kpi?.total_n || 0) > 0);
  const curInst = (STATE.panelData && STATE.panelData.study && STATE.panelData.study.instrument_id) || "phq-gad-es-1.0";
  if (window.BivecPanelPartner && typeof window.BivecPanelPartner.openAttachModal === "function") {
    window.BivecPanelPartner.openAttachModal({
      currentInstrumentId: curInst,
      studyCode: STATE.panelCode,
      authToken: tok,
      apiBase: API_BASE,
      isCompleted: stage1Done,
      participantCode: pid,
      onToast: (m, isErr) => showToast(m, isErr),
      onAttached: async () => {
        await loadPanelView({ silent: true });
        if (stage1Done && STATE.lastReport?._protoId) {
          openPanelRow(STATE.lastReport._protoId, /^IND-/i.test(STATE.panelCode));
        }
      }
    });
    return;
  }
  showToast("No se pudo abrir el selector de tests. Recarga la página.", true);
}

async function downloadCombinedSinglePdfPhq(btn) {
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Uniendo PDF..."; }
  const restore = () => { if (btn) { btn.disabled = false; btn.innerHTML = orig; } };
  try {
    await ensureBatteryZipLib();
    await window.BivecBatteryZip.downloadSingleCombinedPdf({
      apiBase: API_BASE,
      studyCode: STATE.panelCode,
      authToken: getPanelToken(),
      participantCode: STATE.lastReport?.label || "",
      onReady: restore,
      onToast: (m, isErr) => showToast(m, isErr)
    });
  } catch (e) {
    showToast(e.message || "No se pudo generar el PDF unido.", true);
  } finally {
    restore();
  }
}

// ============================================================================
// SEGUIMIENTO LONGITUDINAL EN DISPOSITIVO (T1 -> T2 -> T3 + .ics ANTI-SAFARI)
// Estricto 0 PII · Solo autoaplicación personal (nunca mezcla pacientes ni grupos)
// ============================================================================
const SELF_HIST_KEY = "bivec:phqgad:self_history_v1";

function loadSelfHistory() {
  let list = [];
  try {
    const raw = localStorage.getItem(SELF_HIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed.filter(x => x && typeof x.date === "string");
    }
  } catch (_) {}
  // Rehidratar T1 desde fragmento #prev=YYYY-MM-DD:phq:gad (nunca viaja a servidores HTTP; mantiene compatibilidad con ?prev= legacy)
  try {
    const hashPrev = (window.location.hash.match(/prev=([^&]+)/) || [])[1] || "";
    const prevParam = decodeURIComponent(hashPrev) || new URLSearchParams(window.location.search).get("prev");
    if (prevParam && /^\d{4}-\d{2}-\d{2}:[\d\-]+:[\d\-]+$/.test(prevParam)) {
      const [dStr, pStr, gStr] = prevParam.split(":");
      const pNum = pStr === "-" ? null : Math.min(27, Math.max(0, Number(pStr)));
      const gNum = gStr === "-" ? null : Math.min(21, Math.max(0, Number(gStr)));
      const exists = list.some(x => x.date === dStr && x.phq === pNum && x.gad === gNum);
      if (!exists && (pNum !== null || gNum !== null)) {
        list.unshift({ ts: Date.parse(dStr) || (Date.now() - 14 * 86400000), date: dStr, phq: pNum, gad: gNum, restored: true });
        list = list.slice(-12);
        localStorage.setItem(SELF_HIST_KEY, JSON.stringify(list));
      }
      try { if (window.location.search.includes("prev=")) history.replaceState(null, "", window.location.pathname); } catch(_) {}
    }
  } catch (_) {}
  return list;
}

function saveSelfSnapshot(res) {
  const list = loadSelfHistory();
  const phqVal = res.phq9 !== null ? res.phq9 : (res.phq8 !== null ? res.phq8 : null);
  const gadVal = res.gad7 !== null ? res.gad7 : null;
  if (phqVal === null && gadVal === null) return list;
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const snap = { ts: now.getTime(), date: dateStr, phq: phqVal, gad: gadVal };
  list.push(snap);
  const trimmed = list.slice(-12);
  try { localStorage.setItem(SELF_HIST_KEY, JSON.stringify(trimmed)); } catch (_) {}
  return trimmed;
}

function buildSelfEvolutionSvg(history) {
  const w = 520, h = 148, padL = 32, padR = 18, padT = 16, padB = 26;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const n = history.length;
  const xAt = i => n === 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW;
  const yAt = v => padT + plotH - (Math.min(27, Math.max(0, v)) / 27) * plotH;
  const yCut = yAt(10).toFixed(1);

  const phqPts = history.map((d, i) => d.phq !== null ? `${xAt(i).toFixed(1)},${yAt(d.phq).toFixed(1)}` : null).filter(Boolean);
  const gadPts = history.map((d, i) => d.gad !== null ? `${xAt(i).toFixed(1)},${yAt(d.gad).toFixed(1)}` : null).filter(Boolean);

  const phqDots = history.map((d, i) => d.phq !== null
    ? `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(d.phq).toFixed(1)}" r="4" fill="#1E3A8A"/><text x="${xAt(i).toFixed(1)}" y="${(yAt(d.phq) - 7).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="#1E3A8A">${d.phq}</text>`
    : "").join("");
  const gadDots = history.map((d, i) => d.gad !== null
    ? `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(d.gad).toFixed(1)}" r="4" fill="#0F766E"/><text x="${xAt(i).toFixed(1)}" y="${(yAt(d.gad) + 14).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="600" fill="#0F766E">${d.gad}</text>`
    : "").join("");
  const xLabels = history.map((d, i) =>
    `<text x="${xAt(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="10" fill="#64748B">T${i + 1} (${d.date.slice(5)})</text>`
  ).join("");

  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:520px;height:auto;display:block;margin:0.55rem 0;" role="img" aria-label="Gráfica de evolución personal T1 a T${n}">
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#E2E8F0"/>
    <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#E2E8F0"/>
    <line x1="${padL}" y1="${yCut}" x2="${w - padR}" y2="${yCut}" stroke="#F59E0B" stroke-dasharray="4 4" stroke-width="1.2"/>
    <text x="${padL - 5}" y="${Number(yCut) + 3}" text-anchor="end" font-size="9.5" fill="#B45309">10</text>
    <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="#94A3B8">27</text>
    <text x="${padL - 5}" y="${padT + plotH + 3}" text-anchor="end" font-size="9.5" fill="#94A3B8">0</text>
    ${phqPts.length >= 2 ? `<polyline fill="none" stroke="#1E3A8A" stroke-width="2.2" points="${phqPts.join(" ")}"/>` : ""}
    ${gadPts.length >= 2 ? `<polyline fill="none" stroke="#0F766E" stroke-width="2.2" points="${gadPts.join(" ")}"/>` : ""}
    ${phqDots}${gadDots}${xLabels}
  </svg>`;
}

function downloadFollowUpIcs() {
  if (!STATE.lastReport) return;
  const r = STATE.lastReport.res;
  const phqVal = r.phq9 !== null ? r.phq9 : (r.phq8 !== null ? r.phq8 : "-");
  const gadVal = r.gad7 !== null ? r.gad7 : "-";
  const todayStr = new Date().toISOString().slice(0, 10);
  const target = new Date(Date.now() + 14 * 86400000);
  const fmtIcsDate = d => d.toISOString().slice(0, 10).replace(/-/g, "");
  const dtStart = fmtIcsDate(target);
  const dtEnd = fmtIcsDate(new Date(target.getTime() + 86400000));
  // Usa fragmento #prev= (nunca se envía a servidores HTTP ni logs)
  const link = `https://somosbivec.com/test-phq-gad-es/#prev=${todayStr}:${phqVal}:${gadVal}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BIVEC Open Lab//Seguimiento PHQ-GAD//ES",
    "BEGIN:VEVENT",
    `UID:bivec-followup-${Date.now()}@somosbivec.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    "SUMMARY:Seguimiento personal PHQ-9 / GAD-7 (BIVEC Open Lab)",
    `DESCRIPTION:Han pasado 14 días desde tu evaluación anterior. Abre este enlace para comparar tu evolución (0 PII): ${link}`,
    `URL:${link}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `BIVEC_Recordatorio_14dias_${dtStart}.ics`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  showToast("Recordatorio de calendario (.ics) descargado");
}

function clearSelfHistory() {
  try { localStorage.removeItem(SELF_HIST_KEY); } catch (_) {}
  const box = document.getElementById("selfLongitudinalCard");
  if (box) box.style.display = "none";
  showToast("Historial personal borrado de este dispositivo");
}

function renderSelfLongitudinalTracker() {
  const box = document.getElementById("selfLongitudinalCard");
  if (!box || !STATE.lastReport) return;
  const isSelfOnly = !STATE.studyCode && !STATE.applyHere && !STATE.panelCode && STATE.lastReport.scope === "Autoevaluación / Orientación";
  if (!isSelfOnly) {
    box.style.display = "none";
    return;
  }
  const history = STATE.lastReport._histSaved ? loadSelfHistory() : saveSelfSnapshot(STATE.lastReport.res);
  STATE.lastReport._histSaved = true;

  if (!history.length) {
    box.style.display = "none";
    return;
  }

  let html = `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.45rem;">
    <strong style="font-size:0.94rem;color:var(--ink);">Tu historial privado en este dispositivo</strong>
    <span style="font-size:0.74rem;color:var(--muted);background:var(--subtle);padding:0.18rem 0.55rem;border-radius:999px;">${history.length} ${history.length === 1 ? "registro (T1)" : "registros (T1 → T" + history.length + ")"}</span>
  </div>`;

  if (history.length === 1) {
    html += `<p style="font-size:0.83rem;color:var(--muted);margin:0 0 0.75rem;line-height:1.55;">Guardamos tu puntuación base (<strong>T1</strong>) solo en este navegador (nunca se envía a servidores). Repite el tamizaje en <strong>14 días</strong> para ver tu curva de evolución y si existe un cambio clínicamente fiable (RCI).</p>`;
  } else {
    const prev = history[history.length - 2];
    const curr = history[history.length - 1];
    // Pre-llenar comparador RCI automáticamente con la sesión previa
    if (prev.phq !== null && document.getElementById("rciPrevPhq")) {
      document.getElementById("rciPrevPhq").value = String(prev.phq);
    }
    if (prev.gad !== null && document.getElementById("rciPrevGad")) {
      document.getElementById("rciPrevGad").value = String(prev.gad);
    }
    const badges = [];
    if (prev.phq !== null && curr.phq !== null) {
      const rci = calcIrtRci(prev.phq, curr.phq, "phq9");
      const d = rci.delta;
      const lbl = rci.improved
        ? (rci.remission ? "Recuperación fiable (IRT-RCI)" : "Mejoría fiable (IRT-RCI)")
        : (rci.deteriorated ? "Incremento fiable (IRT-RCI)" : (rci.mcid20 ? "Descenso ≥ 20 % (MCID)" : "Estable (margen de medida)"));
      badges.push(`<span style="display:inline-block;padding:0.2rem 0.55rem;border-radius:6px;background:#EEF3F9;color:#1E3A8A;font-size:0.78rem;font-weight:600;">PHQ: ${prev.phq} → ${curr.phq} (${d > 0 ? "+" + d : d} pts · z = ${fmtEs(rci.zRciIrt,2)} · ${lbl})</span>`);
    }
    if (prev.gad !== null && curr.gad !== null) {
      const rci = calcIrtRci(prev.gad, curr.gad, "gad7");
      const d = rci.delta;
      const lbl = rci.improved
        ? (rci.remission ? "Recuperación fiable (IRT-RCI)" : "Mejoría fiable (IRT-RCI)")
        : (rci.deteriorated ? "Incremento fiable (IRT-RCI)" : (rci.mcid20 ? "Descenso ≥ 20 % (MCID)" : "Estable (margen de medida)"));
      badges.push(`<span style="display:inline-block;padding:0.2rem 0.55rem;border-radius:6px;background:#F0FDFA;color:#0F766E;font-size:0.78rem;font-weight:600;">GAD-7: ${prev.gad} → ${curr.gad} (${d > 0 ? "+" + d : d} pts · z = ${fmtEs(rci.zRciIrt,2)} · ${lbl})</span>`);
    }
    const daysGap = (prev.ts && curr.ts) ? Math.max(0, Math.round((curr.ts - prev.ts) / 86400000)) : null;
    if (daysGap !== null && daysGap <= 7) {
      html += `<div style="background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;border-radius:8px;padding:0.45rem 0.65rem;font-size:0.76rem;margin-bottom:0.5rem;line-height:1.45;"><strong>Nota metodológica (${daysGap} d):</strong> pasaron ≤ 7 días entre mediciones; variaciones rápidas iniciales pueden reflejar habituación al cuestionario (efecto Shrout).</div>`;
    }
    html += `<div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.35rem;">${badges.join("")}</div>`;
    html += buildSelfEvolutionSvg(history);
    html += `<div style="font-size:0.75rem;color:var(--muted);margin-bottom:0.65rem;"><span style="color:#1E3A8A;font-weight:600;">● PHQ-9/8</span> &nbsp;·&nbsp; <span style="color:#0F766E;font-weight:600;">● GAD-7</span> &nbsp;·&nbsp; <span style="color:#B45309;">--- Umbral orientativo (10)</span></div>`;
  }

  html += `<div class="btn-row" style="margin:0;gap:0.5rem;">
    <button type="button" class="btn btn-soft btn-sm" onclick="downloadFollowUpIcs()">Recordarme en 14 días</button>
    <button type="button" class="btn btn-ghost btn-sm" onclick="clearSelfHistory()">Borrar historial</button>
  </div>`;

  box.innerHTML = html;
  box.style.display = "block";
}

function updateRciComparison() {
  if (!STATE.lastReport) return;
  const r = STATE.lastReport.res;
  const out = [];
  const pPrev = document.getElementById("rciPrevPhq").value;
  if (pPrev !== "" && (r.phq9 !== null || r.phq8 !== null)) {
    const cur = r.phq9 !== null ? r.phq9 : r.phq8;
    const rci = calcIrtRci(Number(pPrev), cur, "phq9");
    const d = rci.delta;
    const st = rci.improved
      ? (rci.remission ? "Recuperación fiable (IRT-RCI 95 % + bajo umbral)" : "Mejoría clínicamente fiable (IRT-RCI 95 %)")
      : (rci.deteriorated ? "Incremento fiable (IRT-RCI 95 %): revisar en consulta" : (rci.mcid20 ? "Descenso ≥ 20 % (MCID), sin alcanzar umbral IRT-RCI 95 %" : "Sin cambio fiable (dentro del error condicional IRT)"));
    out.push(`<div><strong>Depresión (T1=${pPrev} → T2=${cur}):</strong> Δ = ${d > 0 ? "+"+d : d} pts · z_RCI(IRT) = ${fmtEs(rci.zRciIrt,3)} · ${st}</div>`);
  }
  const gPrev = document.getElementById("rciPrevGad").value;
  if (gPrev !== "" && r.gad7 !== null) {
    const rci = calcIrtRci(Number(gPrev), r.gad7, "gad7");
    const d = rci.delta;
    const st = rci.improved
      ? (rci.remission ? "Recuperación fiable (IRT-RCI 95 % + bajo umbral)" : "Mejoría clínicamente fiable (IRT-RCI 95 %)")
      : (rci.deteriorated ? "Incremento fiable (IRT-RCI 95 %): revisar en consulta" : (rci.mcid20 ? "Descenso ≥ 20 % (MCID), sin alcanzar umbral IRT-RCI 95 %" : "Sin cambio fiable (dentro del error condicional IRT)"));
    out.push(`<div><strong>Ansiedad (T1=${gPrev} → T2=${r.gad7}):</strong> Δ = ${d > 0 ? "+"+d : d} pts · z_RCI(IRT) = ${fmtEs(rci.zRciIrt,3)} · ${st}</div>`);
  }
  document.getElementById("rciOutput").innerHTML = out.join("");
}

const LOCK_ICON_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

function isPanelPro(data) {
  const d = data || STATE.panelData || {};
  const st = d.study || {};
  const ws = d.workspace_defaults || {};
  const ent = d.entitlements || {};
  return Boolean(ent.zip_bulk || st.tier === "pro" || st.tier === "study_pass" || ws.plan === "pro");
}
function canEvaluatorLogo() {
  const d = STATE.panelData || {};
  const rDef = getReportDefaults();
  return isPanelPro(d) || rDef.plan === "pro";
}
function openStudyPaywall(trigger, afterCb) {
  const d = STATE.panelData || {};
  const st = d.study || {};
  const k = d.kpi || {};
  const bc = d.billing_context || {};
  const sessEmail = bc.user_email || bc.email || "";
  if (!window.BivecPaywall) { showToast("Cargando opciones de pago..."); return; }
  window.BivecPaywall.open({
    trigger,
    studyCode: STATE.panelCode || "",
    studyTitle: st.title || STATE.panelCode || "",
    totalN: Number(k.total_n || 0),
    maxRows: Number(st.max_export_rows || 200),
    workspaceId: bc.workspace_id || st.workspace_id || "",
    workspaceName: bc.workspace_name || (d.workspace_defaults && d.workspace_defaults.clinic) || "Mi espacio",
    workspacePlan: (d.workspace_defaults && d.workspace_defaults.plan) || (getReportDefaults().plan) || "free",
    userEmail: sessEmail,
    authToken: STATE.panelCode ? getPanelToken() : (localStorage.getItem("bivec:session") || ""),
    onSampleZip: trigger === "study_zip" ? () => downloadGroupIndividualZip(document.getElementById("grpZipBtn")) : null,
    onUnlocked: async (res) => {
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      document.getElementById("zipProUpgradeBanner")?.remove();
      if (STATE.panelCode) {
        await loadPanelView({ silent: true });
      } else {
        const sTok = localStorage.getItem("bivec:session") || "";
        if (sTok) {
          try {
            const mr = await fetch(`${API_BASE}/api/me`, { headers: { "Authorization": `Bearer ${sTok}` }, cache: "no-store" });
            const mj = await mr.json().catch(() => null);
            const _aw = mj && mj.ok && (mj.active_workspace || (mj.workspaces && mj.workspaces[0]));
            if (_aw) {
              const _rd = _aw.report_defaults || {};
              localStorage.setItem("bivec:report_defaults", JSON.stringify({
                plan: _aw.plan || "free",
                logo: _aw.report_logo || _rd.logo || "",
                evaluator: _rd.evaluator || "",
                clinic: _rd.clinic || "",
                includeSig: Boolean(_rd.includeSig)
              }));
            }
          } catch(e) {}
        }
      }
      if (typeof afterCb === "function") await afterCb(res);
      else if (trigger === "study_zip") {
        const b = document.getElementById("grpZipBtn");
        if (b) downloadGroupIndividualZip(b);
      }
      showToast("¡Activado correctamente!");
    }
  });
}
function buildInlineLogoRowHtml(triggerSource) {
  const canLogo = canEvaluatorLogo();
  const wsDef = (STATE.panelData && STATE.panelData.workspace_defaults) || getReportDefaults();
  let curLogo = (wsDef && wsDef.logo) || "";
  if (!curLogo) { try { curLogo = localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e) {} }
  const sessTok = localStorage.getItem("bivec:session") || "";
  const canSaveCloud = Boolean(sessTok);
  if (canLogo && canSaveCloud) {
    return `
      <div class="logo-set-row" style="border-style:solid;background:#F8FAFC;">
        <input id="inlineLogoFile" type="file" accept="image/png,image/jpeg,image/webp" onchange="handleInlineLogoUpload(this)" style="display:none;">
        <button type="button" onclick="document.getElementById('inlineLogoFile')?.click()" style="width:44px;height:44px;border-radius:50%;border:1.5px dashed #142B47;background:#fff;padding:3px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          ${curLogo ? `<img src="${esc(curLogo)}" alt="Logo" style="width:100%;height:100%;border-radius:50%;object-fit:contain;">` : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`}
        </button>
        <div style="min-width:0;flex:1;">
          <div style="font-size:0.81rem;font-weight:700;color:var(--ink);">Tu logo en cada PDF <span style="font-size:0.68rem;font-weight:700;color:#0F766E;background:#ECFDF5;padding:0.08rem 0.4rem;border-radius:4px;margin-left:0.25rem;">Activo</span></div>
          <div style="font-size:0.74rem;color:var(--muted);">Toca el círculo para cambiar tu logo (PNG o JPG).</div>
          ${curLogo ? `<button type="button" class="link-btn" style="font-size:0.73rem;color:#991B1B;font-weight:600;margin-top:0.2rem;" onclick="clearInlineLogo()">Quitar logo</button>` : ""}
        </div>
      </div>`;
  }
  return `
    <div class="logo-set-row" style="justify-content:space-between;flex-wrap:wrap;">
      <div style="display:flex;align-items:center;gap:0.65rem;min-width:0;flex:1 1 180px;">
        <span style="width:36px;height:36px;border-radius:50%;background:#fff;border:1px dashed #CBD5E1;display:inline-flex;align-items:center;justify-content:center;color:#475569;flex-shrink:0;">${LOCK_ICON_SVG}</span>
        <div style="min-width:0;">
          <div style="font-size:0.81rem;font-weight:700;color:var(--ink);">Tu logo en cada PDF</div>
          <div style="font-size:0.74rem;color:var(--muted);">Sin marca BIVEC · Se ajusta solo</div>
        </div>
      </div>
      <button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.76rem;" onclick="const fromPanel=Boolean(document.getElementById('panelSettingsModal')?.classList.contains('open'));closeReportSettings(true);closePanelSettings(true);openStudyPaywall('${triggerSource}', () => fromPanel ? openPanelSettings() : openReportSettings())">Ver opciones</button>
    </div>`;
}
async function handleInlineLogoUpload(inp) {
  const file = inp && inp.files && inp.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const maxH = 64, maxW = 220;
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      const cw = Math.max(1, Math.round(img.width * scale));
      const ch = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement("canvas"); c.width = cw; c.height = ch;
      c.getContext("2d").drawImage(img, 0, 0, cw, ch);
      const dataUrl = c.toDataURL("image/png");
      if (dataUrl.length > 30000) { showToast("Logo muy pesado, usa un PNG o JPG más simple.", true); return; }
      try {
        localStorage.setItem("bivec:report_logo_dataurl", dataUrl);
        const rd = getReportDefaults();
        rd.logo = dataUrl;
        localStorage.setItem("bivec:report_defaults", JSON.stringify(rd));
      } catch(e) {
        console.warn("[BIVEC PHQ/GAD] Local logo storage failed:", e);
        showToast("Espacio local lleno en tu navegador: el logo se usará en esta sesión pero puede no guardarse localmente.", true);
      }
      if (STATE.panelData && STATE.panelData.workspace_defaults) STATE.panelData.workspace_defaults.logo = dataUrl;
      const tok = localStorage.getItem("bivec:session") || "";
      let cloudOk = true;
      if (tok) {
        try {
          const pr = await fetch(`${API_BASE}/api/account/report-defaults`, {
            method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
            body: JSON.stringify({ report_logo: dataUrl })
          });
          if (!pr.ok) cloudOk = false;
        } catch(e) { cloudOk = false; }
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      }
      showToast(cloudOk ? "Logo guardado en tus informes" : "Logo guardado localmente (reintenta sincronizar)", !cloudOk);
      if (document.getElementById("reportSettingsModal")?.classList.contains("open")) openReportSettings();
      if (document.getElementById("panelSettingsModal")?.classList.contains("open")) openPanelSettings();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
async function clearInlineLogo() {
  try {
    localStorage.removeItem("bivec:report_logo_dataurl");
    const rd = getReportDefaults();
    rd.logo = "";
    localStorage.setItem("bivec:report_defaults", JSON.stringify(rd));
  } catch(e) {}
  if (STATE.panelData && STATE.panelData.workspace_defaults) STATE.panelData.workspace_defaults.logo = "";
  const tok = localStorage.getItem("bivec:session") || "";
  let cloudOk = true;
  if (tok) {
    try {
      const pr = await fetch(`${API_BASE}/api/account/report-defaults`, {
        method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
        body: JSON.stringify({ report_logo: "" })
      });
      if (!pr.ok) cloudOk = false;
    } catch(e) { cloudOk = false; }
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
  }
  showToast(cloudOk ? "Logo eliminado" : "Logo eliminado localmente (error al sincronizar)", !cloudOk);
  if (document.getElementById("reportSettingsModal")?.classList.contains("open")) openReportSettings();
  if (document.getElementById("panelSettingsModal")?.classList.contains("open")) openPanelSettings();
}

// MODAL DE AJUSTES DEL INFORME Y FIRMA (IDÉNTICO A BIG FIVE)
function openReportSettings() {
  if (!STATE.lastReport) return;
  const { label, evaluator, clinic, includeSig, normKey } = STATE.lastReport;
  const isEvalContext = Boolean(STATE.panelCode || localStorage.getItem("bivec:session")) && !(STATE.studyCode && !STATE.panelCode);
  const isIndPanel = Boolean(STATE.panelCode && /^IND-/i.test(STATE.panelCode));
  document.getElementById("reportSettingsBody").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
      <strong style="font-size:1rem;color:var(--ink);">Encabezado y firma del PDF</strong>
      <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" onclick="closeReportSettings()">×</button>
    </div>
    <div class="qe-grid" style="margin-top:0;margin-bottom:0.75rem;">
      <div><label>Evaluado/a</label><input id="qeName" value="${esc(label==="Anónimo"?"":label)}" placeholder="Código o nombre"></div>
      <div><label>Tu nombre en el PDF</label><input id="qeEval" value="${esc(evaluator==="Autoadministrado"?"":evaluator)}" placeholder="Ej. Psic. Ana Gómez"></div>
      <div><label>Centro o empresa (opcional)</label><input id="qeClinic" value="${esc(clinic||"")}" placeholder="Ej. Clínica Norte"></div>
      <div><label>Baremo</label>
        <select id="qeNorm" style="width:100%;height:38px;border:1px solid #cbd5e1;border-radius:7px;padding:0 0.6rem;font:inherit;font-size:0.85rem;">
          <option value="gen" ${normKey==="gen"?"selected":""}>Adultos general (v1.0)</option>
          <option value="uni" ${normKey==="uni"?"selected":""}>Universitarios (v1.0)</option>
        </select>
      </div>
    </div>
    ${isEvalContext ? buildInlineLogoRowHtml("report_logo") : ""}
    <label class="chk-inline" style="margin:0 0 0.45rem;width:100%;font-size:0.82rem;"><input type="checkbox" id="qeSig" ${includeSig?"checked":""}> Agregar espacio para tu firma y fecha al final del PDF</label>
    ${isEvalContext ? `<label class="chk-inline" style="margin:0 0 0.9rem;width:100%;font-size:0.78rem;color:var(--muted);"><input type="checkbox" id="qeSaveDef"> Guardar como predeterminado en mi cuenta</label>` : ""}
    <button type="button" id="qeSaveBtn" class="btn" style="width:100%;min-height:44px;" onclick="saveQuickEdit()">Guardar ajustes</button>
    ${isIndPanel ? `<div style="margin-top:0.65rem;text-align:center;"><button type="button" class="link-btn" style="font-size:0.8rem;color:var(--muted);text-decoration:underline;" onclick="closeReportSettings(true);openPanelSettings();">Ajustes de la evaluación ›</button></div>` : ""}
  `;
  document.getElementById("reportSettingsModal").classList.add("open");
  _pushModalHist();
}
function closeReportSettings(fromPopState) {
  const m = document.getElementById("reportSettingsModal");
  if (!m.classList.contains("open")) return;
  m.classList.remove("open");
  _popModalHist(fromPopState);
}
async function saveQuickEdit() {
  if (!STATE.lastReport) return;
  const label = (document.getElementById("qeName").value || "").trim() || "Anónimo";
  const evaluatorRaw = (document.getElementById("qeEval").value || "").trim();
  const evaluator = evaluatorRaw || "Autoadministrado";
  const clinic = (document.getElementById("qeClinic").value || "").trim();
  const includeSig = Boolean(document.getElementById("qeSig").checked);
  const normKey = document.getElementById("qeNorm").value || "gen";
  const saveDef = Boolean(document.getElementById("qeSaveDef")?.checked);
  const btn = document.getElementById("qeSaveBtn");
  if (btn) { btn.disabled = true; btn.textContent = "Guardando..."; }

  STATE.lastReport = { ...STATE.lastReport, label, evaluator, clinic, includeSig, normKey };
  STATE.normStratum = normKey;

  try {
    if (saveDef) {
      const prevDef = getReportDefaults();
      const defObj = { ...prevDef, evaluator: evaluatorRaw, clinic, includeSig, customized: true };
      try { localStorage.setItem("bivec:report_defaults", JSON.stringify(defObj)); } catch(e) {}
      if (STATE.panelData) STATE.panelData.workspace_defaults = { ...(STATE.panelData.workspace_defaults || {}), ...defObj };
      let sessTok = ""; try { sessTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      if (sessTok) {
        await fetch(`${API_BASE}/api/account/report-defaults`, {
          method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${sessTok}` },
          body: JSON.stringify({ evaluator: evaluatorRaw, clinic, includeSig })
        }).catch(() => {});
        try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      }
    }
    if (STATE.panelCode) {
      const tok = getPanelToken();
      if (tok) {
        if (/^IND-/i.test(STATE.panelCode)) {
          await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}`, {
            method: "PATCH",
            headers: { "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
            body: JSON.stringify({
              institution: clinic,
              report_evaluator: evaluatorRaw,
              report_include_sig: includeSig
            })
          }).catch(() => {});
          if (STATE.panelData && STATE.panelData.study) {
            STATE.panelData.study.institution = clinic;
            STATE.panelData.study.report_clinic_set = true;
            STATE.panelData.study.report_evaluator = evaluatorRaw;
            STATE.panelData.study.report_include_sig = includeSig;
          }
          try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
        }
        if (STATE.lastReport._protoId && label !== "Anónimo") {
          const pRes = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/protocols/${STATE.lastReport._protoId}`, {
            method: "PATCH",
            headers: { "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
            body: JSON.stringify({ participant_code: label })
          }).catch(() => null);
          if (pRes && pRes.ok && STATE.panelData && Array.isArray(STATE.panelData.recent)) {
            const hit = STATE.panelData.recent.find(x => Number(x.id) === Number(STATE.lastReport._protoId));
            if (hit) hit.participant_code = label;
            STATE._panelDirty = true;
          }
        }
      }
    }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Guardar ajustes"; }
  }
  closeReportSettings();
  renderReportView();
  showToast("Cambios guardados");
}

// CARGA BAJO DEMANDA DE jsPDF + autoTable + pdf.js (IDÉNTICO A BIG FIVE)
const _loadedScripts = {};
function loadScript(src) {
  if (_loadedScripts[src]) return _loadedScripts[src];
  _loadedScripts[src] = new Promise((res, rej) => {
    let settled = false;
    const s = document.createElement("script");
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { s.remove(); } catch(_) {}
      delete _loadedScripts[src];
      rej(new Error("Tiempo de espera agotado al cargar módulo externo (15 s). Reintenta."));
    }, 15000);
    const _sri = {"https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js":"sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz","https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js":"sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3","https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js":"sha384-voAWf+DQNBx+Eya8tGEw2DHSo8aPM0bTyJhi+ZbLLfV6HzrvPV/UqIvc3+ULj7bS","https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js":"sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG","https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js":"sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y","https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js":"sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"};
    s.src = src; if (_sri[src]) { s.integrity = _sri[src]; s.crossOrigin = "anonymous"; } s.async = true;
    s.onload = () => { if (settled) return; settled = true; clearTimeout(timer); res(); };
    s.onerror = () => { if (settled) return; settled = true; clearTimeout(timer); try { s.remove(); } catch(e){} delete _loadedScripts[src]; rej(new Error("No se pudo cargar " + src)); };
    document.head.appendChild(s);
  });
  return _loadedScripts[src];
}
async function ensurePdfLibs(needPreview) {
  await loadScript("https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js");
  await loadScript("https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js");
  if (needPreview) { await loadScript("/shared/bivec-pdfjs.js?v=20261230v449"); await window.BivecLoadPdfJs(); }
}
function closePdfPreview(fromPopState) {
  const m = document.getElementById("pdfModal");
  if (!m.classList.contains("open")) return;
  m.classList.remove("open");
  document.body.style.overflow = "";
  document.getElementById("pdfCanvasWrap").innerHTML = "";
  _popModalHist(fromPopState);
}

// INFORME PDF A4 EDITORIAL DE 2 PÁGINAS (NIVEL BIG FIVE · BARRAS VECTORIALES A COLOR + MEMBRETE + FIRMA)
async function downloadPDF(previewOnly) {
  if (!STATE.lastReport) return;
  try { await ensurePdfLibs(previewOnly === true); } catch(e) { showToast("No se pudo cargar el generador PDF.", true); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit:"mm", format:"a4" });
  const { res, answers, questions, label, evaluator, clinic, includeSig, normKey, scope, fecha } = STATE.lastReport;
  const idxPct = normKey === "uni" ? 2 : 1;
  const strLbl = normKey === "uni" ? "Universitarios" : "Adultos general";
  const NAVY=[20,43,71], INK=[15,23,42], MUTED=[92,104,120], SOFT=[248,250,252], LINE=[220,226,234];

  function drawPdfHeaderLogo(d, dataUrl) {
    try {
      const fmt = /^data:image\/jpe?g/i.test(dataUrl) ? "JPEG" : (/^data:image\/webp/i.test(dataUrl) ? "WEBP" : "PNG");
      const props = d.getImageProperties(dataUrl);
      const ratio = (props && props.width && props.height) ? (props.width / props.height) : 2.5;
      const maxW = 24, maxH = 6.5;
      let w = maxH * ratio, h = maxH;
      if (w > maxW) { w = maxW; h = maxW / ratio; }
      const yTop = 4.2 + (maxH - h) / 2;
      d.addImage(dataUrl, fmt, 14, yTop, w, h, undefined, "FAST");
      return 14 + w + 3;
    } catch(e) { return 14; }
  }

  let _isProPdf = false, _proLogoUrl = "";
  try {
    const wsDef = STATE.panelData && STATE.panelData.workspace_defaults;
    _isProPdf = isPanelPro(STATE.panelData) || Boolean(wsDef && wsDef.plan === "pro") || (!STATE.studyCode && getReportDefaults().plan === "pro");
    if (_isProPdf) _proLogoUrl = (wsDef && wsDef.logo) || getReportDefaults().logo || localStorage.getItem("bivec:report_logo_dataurl") || "";
  } catch(e) {}

  function drawHF(p, tot) {
    doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
    if (_proLogoUrl) {
      const tx = drawPdfHeaderLogo(doc, _proLogoUrl);
      doc.text(clinic ? clinic.toUpperCase() : "INFORME DE EVALUACIÓN INICIAL · PHQ-9 Y GAD-7", tx, 9.5);
    } else {
      doc.text(clinic ? clinic.toUpperCase() : (_isProPdf ? "INFORME DE EVALUACIÓN INICIAL · PHQ-9 Y GAD-7" : "PROTOCOLO ESTANDARIZADO · PHQ-9 Y GAD-7 EN ESPAÑOL (BIVEC-MT-02 v1.0)"), 14, 10);
    }
    doc.text(`Página ${p} de ${tot}`, 196, 10, { align:"right" });
    doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(14, 12, 196, 12);
    doc.line(14, 283, 196, 283);
    doc.setFontSize(7.1);
    doc.text(_isProPdf ? (clinic || "Informe de evaluación inicial PHQ-9 y GAD-7 · Uso profesional") : "BIVEC Open Lab · somosbivec.com/phq-gad/ · Manual Técnico BIVEC-MT-02 v1.0 · Evaluación inicial (no diagnóstica)", 14, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC", 196, 287.5, { align:"right" });
  }

  // PÁGINA 1
  drawHF(1, 2);
  let y = 19;
  doc.setFont("helvetica","bold"); doc.setFontSize(13.5); doc.setTextColor(...NAVY);
  doc.text("INFORME DE EVALUACIÓN INICIAL Y SEGUIMIENTO · PHQ-9 Y GAD-7", 14, y);
  y += 5;
  doc.setFont("helvetica","normal"); doc.setFontSize(8.6); doc.setTextColor(...MUTED);
  doc.text("Escalas de Depresión y Ansiedad en Español · Baremos Hispanos Estratificados (N = 275.908)", 14, y);
  y += 4.5;

  // Caja de filiación
  const fit1 = (t, w) => (doc.splitTextToSize(String(t||""), w)[0] || "");
  doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
  doc.roundedRect(14, y, 182, 18, 1.8, 1.8, "FD");
  doc.setFontSize(8.3); doc.setTextColor(...INK);
  doc.setFont("helvetica","bold"); doc.text("Evaluado/a:", 18, y+6);
  doc.setFont("helvetica","normal"); doc.text(fit1(label, 64), 39, y+6);
  doc.setFont("helvetica","bold"); doc.text("Evaluador/a:", 108, y+6);
  doc.setFont("helvetica","normal"); doc.text(fit1(evaluator, 62), 130, y+6);
  doc.setFont("helvetica","bold"); doc.text("Ámbito:", 18, y+12.5);
  doc.setFont("helvetica","normal"); doc.text(fit1(scope, 64), 39, y+12.5);
  doc.setFont("helvetica","bold"); doc.text("Fecha / Baremo:", 108, y+12.5);
  doc.setFont("helvetica","normal"); doc.text(fit1(`${fecha} · ${strLbl}`, 58), 134, y+12.5);
  y += 24;

  // SECCIÓN I: VALIDEZ
  doc.setFont("helvetica","bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  doc.text("I. INDICADORES DE CONSISTENCIA Y CALIDAD DEL PROTOCOLO", 14, y);
  y += 2.5;
  const mins = Math.floor(res.elapsedSec/60), secs = res.elapsedSec%60;
  const pdfBaseMinSec = questions.length >= 15 ? 25 : (questions.length >= 9 ? 14 : 11);
  const pdfEffMinSec = res.isAsymptomatic ? Math.round(pdfBaseMinSec * 0.5) : pdfBaseMinSec;
  const nzRunVal = typeof res.maxNzRun === "number" ? res.maxNzRun : (res.isAsymptomatic ? 0 : res.maxRun);
  const nzLim = questions.length >= 15 ? 14 : questions.length;
  const timeStatus = res.elapsedSec >= pdfEffMinSec ? "Conforme" : "Revisar ritmo";
  const lsStatus = res.isAsymptomatic ? "Conforme (asintomático)" : (nzRunVal < nzLim ? "Conforme" : "Revisar patrón");
  const irvStatus = res.isAsymptomatic ? "Conforme (asintomático)" : (res.irv > 0 ? "Conforme" : "Revisar");
  doc.autoTable({
    startY: y, margin: { left:14, right:14 }, theme: "grid",
    styles: { font:"helvetica", fontSize:8, cellPadding:2.2, textColor:INK, lineColor:LINE, lineWidth:0.25 },
    headStyles: { fillColor:NAVY, textColor:[255,255,255], fontStyle:"bold" },
    alternateRowStyles: { fillColor:SOFT },
    head: [["Indicador psicométrico", "Valor", "Criterio normativo", "Estado"]],
    body: [
      ["Ítems completados", `${res.nItems} / ${questions.length}`, "Protocolo completo", "Conforme"],
      ["Tiempo activo de respuesta", `${mins} min ${secs} s`, `>= ${pdfEffMinSec} segundos`, timeStatus],
      ["Cadena repetitiva no-cero", String(nzRunVal), `< ${nzLim} ítems (cero es válido)`, lsStatus],
      ["Variabilidad intra-sujeto (IRV)", fmtEs(res.irv, 2), "Asintomático (0) válido; > 0 en síntomas", irvStatus]
    ]
  });
  y = doc.lastAutoTable.finalY + 8;

  // SECCIÓN II: PERFIL GRÁFICO CON BARRAS SEGMENTADAS A COLOR
  doc.setFont("helvetica","bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  doc.text("II. PERFIL GRÁFICO DE SINTOMATOLOGÍA (ÚLTIMAS 2 SEMANAS)", 14, y);
  y += 5;

  function drawPdfBar(title, score, mx, band, cut, extraTxt) {
    doc.setFillColor(255,255,255); doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
    doc.roundedRect(14, y, 182, 22, 2, 2, "FD");
    doc.setFont("helvetica","bold"); doc.setFontSize(9); doc.setTextColor(...INK);
    doc.text(title, 18, y + 6.5);
    doc.setFont("helvetica","bold"); doc.setFontSize(8.8); doc.setTextColor(...NAVY);
    doc.text(`${score} / ${mx}  ·  ${band}`, 192, y + 6.5, { align:"right" });

    // Segmented calm palette bar
    const bx = 18, by = y + 10.2, bw = 174, bh = 3.8;
    const cPct = cut / mx;
    doc.setFillColor(187,247,208); doc.rect(bx, by, bw*(cPct*0.5), bh, "F");
    doc.setFillColor(253,230,138); doc.rect(bx + bw*(cPct*0.5), by, bw*(cPct*0.5), bh, "F");
    doc.setFillColor(253,186,116); doc.rect(bx + bw*cPct, by, bw*(1-cPct)*0.45, bh, "F");
    doc.setFillColor(252,165,165); doc.rect(bx + bw*(cPct + (1-cPct)*0.45), by, bw*(1-cPct)*0.55, bh, "F");
    // Clinical cutoff line
    doc.setDrawColor(71,85,105); doc.setLineWidth(0.35);
    doc.line(bx + bw*cPct, by - 1.2, bx + bw*cPct, by + bh + 1.2);
    // Score marker pin
    const px = bx + Math.min(1, Math.max(0, score/mx)) * bw;
    doc.setFillColor(...NAVY); doc.setDrawColor(255,255,255); doc.setLineWidth(0.6);
    doc.circle(px, by + bh/2, 2.3, "FD");

    doc.setFont("helvetica","normal"); doc.setFontSize(7.6); doc.setTextColor(...MUTED);
    doc.text(extraTxt, 18, y + 19.2);
    doc.text(`Corte orientativo >= ${cut}`, 192, y + 19.2, { align:"right" });
    y += 25;
  }

  if (res.phq9 !== null || res.phq8 !== null) {
    const is8 = res.mode === "phq8" || res.phq9 === null;
    const v = is8 ? res.phq8 : res.phq9;
    const mx = is8 ? 24 : 27;
    const cw = (is8 ? PHQ8_CW : PHQ_CW)[Math.min(mx, Math.round(v))] || [0,0,0,50,0];
    drawPdfBar(is8 ? "PHQ-8 · Sintomatología depresiva" : "PHQ-9 · Sintomatología depresiva", v, mx, is8?res.phq8_band:res.phq9_band, 10, `Percentil (${strLbl}): P${fmtEs(cw[idxPct],1)}${is8 ? "  ·  Escala PHQ-8" : `  ·  PROMIS T: ${fmtEs(cw[3],1)} (±${fmtEs(cw[4],1)})`}`);
  }
  if (res.gad7 !== null) {
    const cw = GAD_CW[Math.min(21, Math.round(res.gad7))] || [0,0,0,50,0];
    drawPdfBar("GAD-7 · Sintomatología ansiosa", res.gad7, 21, res.gad7_band, 10, `Percentil (${strLbl}): P${fmtEs(cw[idxPct],1)}  ·  PROMIS T: ${fmtEs(cw[3],1)} (±${fmtEs(cw[4],1)})`);
  }
  if (res.ads16 !== null || res.ads15 !== null) {
    const is16 = res.ads16 !== null;
    drawPdfBar(is16 ? "PHQ-ADS-16 · Carga emocional combinada" : "PHQ-ADS-15 · Carga emocional combinada", is16?res.ads16:res.ads15, is16?48:45, is16?res.ads16_band:res.ads15_band, 20, "Índice combinado de sintomatología depresiva y ansiosa (modelo Bifactor S-1).");
  }

  // Aviso Ítem 9 si aplica (sereno y profesional)
  if (res.item9Alert) {
    doc.setFillColor(255,247,237); doc.setDrawColor(194,65,12); doc.setLineWidth(0.4);
    doc.roundedRect(14, y, 182, 18, 2, 2, "FD");
    doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.setTextColor(124,45,18);
    doc.text(`PRIORIDAD CLÍNICA: Ítem 9 marcado (${res.item9} / 3)`, 18, y + 6);
    doc.setFont("helvetica","normal"); doc.setFontSize(7.9);
    doc.text("Se requiere valoración directa de seguridad y acompañamiento. Peligro inmediato: emergencias. 24 horas: Argentina 0800-999-0091, España 024, México 800 911 2000, Perú 113 opc. 5, Colombia 106, Chile *4141, EE. UU. 988. Ecuador: 171 opc. 6 (07:00-20:00; fuera de horario, 911).", 18, y + 11.2, { maxWidth: 174 });
    y += 22;
  }

  // Orientación serena + Seguimiento RCI
  doc.setFont("helvetica","bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
  doc.text("III. ORIENTACIÓN CLÍNICA Y SEGUIMIENTO LONGITUDINAL (IRT-RCI)", 14, y + 3);
  y += 6.5;
  doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
  doc.roundedRect(14, y, 182, 26, 1.8, 1.8, "FD");
  doc.setFont("helvetica","normal"); doc.setFontSize(8.1); doc.setTextColor(...INK);
  doc.text([
    "• Este protocolo es una herramienta de evaluación inicial y seguimiento sintomático; no sustituye una entrevista diagnóstica profesional.",
    "• Cambio fiable entre sesiones (IRT-EAP RCI al 95 %): |z_RCI| >= 1,96 usando error condicional de medida (o reducción >= 20 % MCID).",
    "• En puntuación >= 10 se recomienda contrastar duración, impacto funcional y descartar episodios previos de hipomanía/manía."
  ], 18, y + 6.5, { maxWidth: 174, lineHeightFactor: 1.45 });

  // PÁGINA 2: DESGLOSE DE ÍTEMS + FIRMA + ATRIBUCIÓN LEGAL
  doc.addPage();
  drawHF(2, 2);
  let y2 = 19;
  doc.setFont("helvetica","bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  doc.text("IV. DESGLOSE DE RESPUESTAS POR REACTIVO (ÚLTIMAS 2 SEMANAS)", 14, y2);
  y2 += 3;
  doc.autoTable({
    startY: y2, margin: { left:14, right:14 }, theme: "grid",
    styles: { font:"helvetica", fontSize:7.8, cellPadding:2.0, textColor:INK, lineColor:LINE, lineWidth:0.22 },
    headStyles: { fillColor:NAVY, textColor:[255,255,255], fontStyle:"bold" },
    alternateRowStyles: { fillColor:SOFT },
    columnStyles: { 0: { cellWidth:16, fontStyle:"bold" }, 1: { cellWidth:106 }, 2: { cellWidth:44 }, 3: { cellWidth:16, halign:"center", fontStyle:"bold" } },
    head: [["Código", "Síntoma evaluado", "Respuesta", "Pts"]],
    body: questions.map(q => [q.code, q.text, answers[q.code] !== undefined ? OPT_LABELS[answers[q.code]] : "--", answers[q.code] !== undefined ? String(answers[q.code]) : "--"])
  });
  y2 = doc.lastAutoTable.finalY + 10;

  if (includeSig && y2 < 245) {
    doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
    doc.line(22, y2 + 16, 88, y2 + 16);
    doc.line(120, y2 + 16, 186, y2 + 16);
    doc.setFont("helvetica","normal"); doc.setFontSize(8); doc.setTextColor(...MUTED);
    doc.text(fit1(evaluator, 66), 55, y2 + 20.5, { align:"center" });
    doc.text("Profesional responsable / Firma", 55, y2 + 24.5, { align:"center" });
    doc.text(fecha, 153, y2 + 20.5, { align:"center" });
    doc.text("Fecha y registro", 153, y2 + 24.5, { align:"center" });
    y2 += 32;
  }

  doc.setFont("helvetica","normal"); doc.setFontSize(7.2); doc.setTextColor(...MUTED);
  const attribTxt = _isProPdf
    ? "Atribución oficial: Copyright © Pfizer Inc. All rights reserved. Developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute."
    : "Atribución oficial: Copyright © Pfizer Inc. All rights reserved. Developed by Drs. Robert L. Spitzer, Janet B.W. Williams, Kurt Kroenke and colleagues, with an educational grant from Pfizer Inc. No permission required to reproduce, translate, display or distribute. Cita técnica: Imbaquingo Castro, J. A. (2026). Manual Técnico BIVEC-MT-02 v1.0. BIVEC Open Lab. https://somosbivec.com/phq-gad/";
  doc.text(attribTxt, 14, Math.min(266, y2 + 4), { maxWidth: 182, lineHeightFactor: 1.4 });

  const safeId = (label || "PART-001").replace(/[^a-zA-Z0-9\-_]/g, "_");
  const fileName = _isProPdf ? `Informe_PHQ9_GAD7_${safeId}.pdf` : `Informe_PHQ9_GAD7_${safeId}_BIVEC.pdf`;
  if (previewOnly === "arraybuffer") {
    return { fileName, buffer: doc.output("arraybuffer") };
  }
  if (previewOnly === "share") {
    await sharePdfDoc(doc, fileName, _isProPdf ? "Informe de evaluación inicial PHQ-9 y GAD-7" : "Informe de evaluación inicial PHQ-9 y GAD-7 · BIVEC Open Lab", _isProPdf);
  } else if (previewOnly && window.pdfjsLib) {
    await openPdfPreviewModal(doc, fileName, "Vista previa del PDF (2 páginas)");
  } else {
    if ((window.BivecDownload && window.BivecDownload.smartDownload ? await window.BivecDownload.smartDownload(doc.output("blob"), fileName) : (doc.save(fileName), true))) showToast("PDF descargado");
  }
}

let _modalHistoryPushed = false;
let _modalHistIgnore = false;
let _quizHistPushed = false;
function _pushModalHist() {
  if (!_modalHistoryPushed) {
    try { history.pushState({ bivecModal: true }, ""); _modalHistoryPushed = true; } catch(e) {}
  }
}
function _popModalHist(fromPopState) {
  if (!fromPopState && _modalHistoryPushed) {
    _modalHistoryPushed = false;
    _modalHistIgnore = true;
    try { history.back(); } catch(e) { _modalHistIgnore = false; }
  } else {
    _modalHistoryPushed = false;
  }
}
function closeAnyOpenModal(fromPopState) {
  const pdfM = document.getElementById("pdfModal");
  if (pdfM && pdfM.classList.contains("open")) { closePdfPreview(fromPopState); return true; }
  const rsM = document.getElementById("reportSettingsModal");
  if (rsM && rsM.classList.contains("open")) { closeReportSettings(fromPopState); return true; }
  const psM = document.getElementById("panelSettingsModal");
  if (psM && psM.classList.contains("open")) { closePanelSettings(fromPopState); return true; }
  const cfM = document.getElementById("confirmModal");
  if (cfM && cfM.classList.contains("open")) { resolveConfirm(false, fromPopState); return true; }
  const fiM = document.getElementById("fichaModal");
  if (fiM && fiM.classList.contains("open")) { fiM.classList.remove("open"); _popModalHist(fromPopState); return true; }
  const etM = document.getElementById("ethicModal");
  if (etM && etM.classList.contains("open")) { etM.classList.remove("open"); _popModalHist(fromPopState); return true; }
  const spM = document.getElementById("speedModal");
  if (spM && spM.classList.contains("open")) { if (typeof closeSpeedModal === "function") closeSpeedModal(); else spM.classList.remove("open"); _popModalHist(fromPopState); return true; }
  return false;
}
window.addEventListener("popstate", (ev) => {
  if (window.BivecPaywall && typeof window.BivecPaywall.isOpen === "function" && window.BivecPaywall.isOpen()) {
    window.BivecPaywall.close(true);
    return;
  }
  if (_modalHistIgnore) { _modalHistIgnore = false; ev.stopImmediatePropagation(); return; }
  if (history.state && history.state.bivecModal) return;
  if (closeAnyOpenModal(true)) return;
  const qv = document.getElementById("view-quiz");
  if (qv && qv.style.display === "block") {
    if (STATE.qIdx > 0) {
      goBack();
      try { history.pushState({ phqQuiz: true }, ""); } catch(e) {}
    } else {
      pauseQuiz(true);
    }
    return;
  }
  const fv = document.getElementById("view-finish");
  if (fv && fv.style.display === "block") {
    backToLastQuestion();
    try { history.pushState({ phqQuiz: true }, ""); _quizHistPushed = true; } catch(e) {}
    return;
  }
  const rv = document.getElementById("view-report");
  if (rv && rv.style.display === "block" && STATE.panelCode) {
    showStage("view-panel");
  }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (window.BivecPaywall && typeof window.BivecPaywall.isOpen === "function" && window.BivecPaywall.isOpen()) {
      window.BivecPaywall.close(false);
      return;
    }
    closeAnyOpenModal(false);
  }
});

async function sharePdfDoc(doc, fileName, titleTxt, isWhiteLabel) {
  try {
    const blob = doc.output("blob");
    const file = new File([blob], fileName, { type: "application/pdf" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: titleTxt || fileName, text: isWhiteLabel ? (titleTxt || "Informe PDF") : "Informe PDF generado en BIVEC Open Lab · somosbivec.com" });
      return;
    }
    doc.save(fileName);
    showToast("Informe PDF descargado para compartir");
  } catch(e) {
    if (e && e.name === "AbortError") return;
    doc.save(fileName);
    showToast("Informe PDF descargado");
  }
}

window._lastPreviewPdfDoc = null;
window._lastPreviewPdfName = "Informe_BIVEC.pdf";
async function openPdfPreviewModal(doc, fileName, titleTxt) {
  window._lastPreviewPdfDoc = doc;
  window._lastPreviewPdfName = fileName;
  if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
    try {
      await window.BivecDownload.smartDownload(doc.output("blob"), fileName || "Informe_BIVEC.pdf");
      return;
    } catch (e) {}
  }
  const tEl = document.getElementById("pdfModalTitle");
  if (tEl) tEl.textContent = titleTxt || "Vista previa del Informe PDF A4";
  const shBtn = document.getElementById("pdfModalShareBtn");
  if (shBtn && typeof navigator.share === "function") shBtn.style.display = "inline-flex";
  const proBar = document.getElementById("pdfModalProBar");
  if (proBar) {
    const isEv = Boolean(STATE.panelCode || localStorage.getItem("bivec:session")) && !(STATE.studyCode && !STATE.panelCode);
    proBar.style.display = (isEv && !canEvaluatorLogo()) ? "flex" : "none";
  }
  const wrap = document.getElementById("pdfCanvasWrap");
  wrap.innerHTML = "";
  document.getElementById("pdfModal").classList.add("open");
  document.body.style.overflow = "hidden";
  _pushModalHist();
  try {
    const ab = doc.output("arraybuffer");
    if (typeof window.BivecLoadPdfJs === "function") await window.BivecLoadPdfJs();
    const pdf = await window.pdfjsLib.getDocument({ data: ab }).promise;
    for (let p=1; p<=pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const vp = page.getViewport({ scale: 1.45 });
      const cv = document.createElement("canvas");
      cv.width = vp.width; cv.height = vp.height;
      cv.style.cssText = "width:100%;max-width:740px;height:auto;background:#fff;box-shadow:0 2px 10px rgba(15,23,42,0.14);border-radius:4px;";
      await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
      wrap.appendChild(cv);
    }
  } catch (e) {
    wrap.innerHTML = '<div style="padding:2rem;color:#5c6878;font-size:0.88rem;">Pulsa <strong>Descargar PDF</strong> para abrir el informe en tu dispositivo.</div>';
  }
}
function downloadCurrentPreviewPdf() {
  if (window._lastPreviewPdfDoc) {
    const fn = window._lastPreviewPdfName || "Informe_BIVEC.pdf";
    if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
      window.BivecDownload.smartDownload(window._lastPreviewPdfDoc.output("blob"), fn, { directo: true }).then(ok => {
        if (ok) showToast("PDF descargado");
      });
    } else {
      window._lastPreviewPdfDoc.save(fn);
      showToast("PDF descargado");
    }
  } else {
    downloadPDF(false);
  }
}
function shareCurrentPreviewPdf() {
  if (window._lastPreviewPdfDoc) {
    sharePdfDoc(window._lastPreviewPdfDoc, window._lastPreviewPdfName || "Informe_BIVEC.pdf", document.getElementById("pdfModalTitle")?.textContent);
  }
}
if (typeof navigator.share === "function") {
  const rsb = document.getElementById("repSharePdfBtn");
  if (rsb) rsb.style.display = "inline-flex";
}

function csvSafeCell(v) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportSingleCsv() {
  if (!STATE.lastReport) return;
  const { res, answers, label, fecha } = STATE.lastReport;
  const hdr = ["ID","Fecha","Modo","PHQ9","PHQ8","GAD7","PHQ_ADS","Item9_Alerta", ...PHQ_ITEMS.map(x=>x.code), ...GAD_ITEMS.map(x=>x.code)];
  const row = [label, fecha, res.mode, res.phq9??"", res.phq8??"", res.gad7??"", (res.ads16??res.ads15??""), res.item9Alert?1:0, ...PHQ_ITEMS.map(x=>answers[x.code]??""), ...GAD_ITEMS.map(x=>answers[x.code]??"")].map(csvSafeCell);
  const blob = new Blob(["\uFEFF" + hdr.join(",") + "\n" + row.join(",")], { type:"text/csv;charset=utf-8;" });
  const fname = `PHQ9_GAD7_${label.replace(/[^a-zA-Z0-9_-]/g,"_")}.csv`;
  if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
    window.BivecDownload.smartDownload(blob, fname);
  } else {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname; a.click();
  }
}

// CREACIÓN RÁPIDA DE ESTUDIOS INDIVIDUALES Y GRUPALES CONECTADOS A BIVEC SUITE (IDÉNTICO A BIG FIVE)
function cleanBasePath() { return location.origin + location.pathname; }

const K_GUEST_PHQ = "bivec_phq_guest_studies_v1";
function saveGuestPanel(entry) {
  try {
    const list = JSON.parse(localStorage.getItem(K_GUEST_PHQ) || "[]").filter(x => x && x.code !== entry.code);
    list.unshift({ ...entry, ts: Date.now() });
    localStorage.setItem(K_GUEST_PHQ, JSON.stringify(list.slice(0, 6)));
  } catch(e) {}
}
function renderGuestPanels() {
  const box = document.getElementById("guestPanelsBox");
  if (!box || STATE.studyCode || STATE.panelCode || localStorage.getItem("bivec:session")) { if (box) box.style.display = "none"; return; }
  let list = []; try { list = JSON.parse(localStorage.getItem(K_GUEST_PHQ) || "[]"); } catch(e) {}
  if (!list.length) { box.style.display = "none"; return; }
  box.style.display = "block";
  box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.45rem;flex-wrap:wrap;"><span style="font-size:0.76rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Evaluaciones creadas en este dispositivo</span><a href="../app/?mode=register" style="font-size:0.76rem;font-weight:600;color:var(--accent);text-decoration:underline;" rel="nofollow">Guardar en mi cuenta →</a></div>` +
    list.map(s => `<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.42rem 0;border-top:1px solid var(--line);font-size:0.83rem;">
      <span style="font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s.title || s.code)}</span>
      <a class="btn btn-soft btn-sm" style="min-height:30px;padding:0 0.65rem;font-size:0.76rem;" href="${esc(s.panelUrl)}">Abrir panel →</a>
    </div>`).join("");
}

async function createQuickSingle() {
  if (STATE.isCreatingStudy) return;
  const alias = document.getElementById("oneAliasInput").value.trim().replace(/[^a-zA-Z0-9\-_. ]/g, "").slice(0, 24);
  const clinic = document.getElementById("oneClinicInput").value.trim();
  const errEl = document.getElementById("oneErr");
  const btn = document.getElementById("btnCreateOne");
  errEl.textContent = "";
  if (alias.length < 2) { errEl.textContent = "Escribe un código o iniciales (ej. PAC-01)."; return; }
  STATE.isCreatingStudy = true; btn.disabled = true; btn.textContent = "Generando enlace...";
  try {
    let tok = ""; try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
    const headers = { "Content-Type":"application/json" };
    if (tok) headers["Authorization"] = `Bearer ${tok}`;
    const res = await fetch(`${API_BASE}/api/studies`, {
      method:"POST", headers,
      body: JSON.stringify({
        code: `IND-${alias.replace(/\s+/g,"-")}`,
        title: `Evaluación ${alias}`,
        institution: clinic,
        purpose: "clinica",
        instrument_id: modeToInstrumentId(STATE.mode),
        show_results: false,
        jurisdiction: window.BivecConsent ? window.BivecConsent.resolveDefaultJurisdiction(STATE.countryIso) : "INT",
        website_url: document.getElementById("hpField").value
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo generar el enlace.");
    const base = cleanBasePath();
    const panelUrl = tok ? `${base}?panel=${encodeURIComponent(data.code)}` : `${base}?panel=${encodeURIComponent(data.code)}#key=${encodeURIComponent(data.admin_key)}`;
    if (!tok) saveGuestPanel({ code: data.code, title: `Evaluación ${alias}`, adminKey: data.admin_key, panelUrl });
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    location.href = panelUrl;
  } catch(e) { errEl.textContent = e.message || "Error de conexión."; }
  finally { STATE.isCreatingStudy = false; btn.disabled = false; btn.textContent = "Crear enlace"; }
}

async function createRealStudy() {
  if (STATE.isCreatingStudy) return;
  const raw = document.getElementById("groupCodeInput").value.trim();
  const inst = document.getElementById("groupInstInput").value.trim();
  const purpose = getPillVal("purposePills", "investigacion");
  const show_results = Boolean(document.getElementById("chkGroupShowRes").checked);
  const usePhq8 = Boolean(document.getElementById("chkGroupPhq8").checked);
  const errEl = document.getElementById("groupErr");
  const btn = document.getElementById("btnCreateStudy");
  errEl.textContent = "";
  if (raw.length < 3) { errEl.textContent = "Escribe un nombre o código de al menos 3 caracteres."; return; }
  STATE.isCreatingStudy = true; btn.disabled = true; btn.textContent = "Creando estudio...";
  try {
    let tok = ""; try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
    const headers = { "Content-Type":"application/json" };
    if (tok) headers["Authorization"] = `Bearer ${tok}`;
    const instId = usePhq8 ? "phq8-gad7-es-1.0" : modeToInstrumentId(STATE.mode);
    const res = await fetch(`${API_BASE}/api/studies`, {
      method:"POST", headers,
      body: JSON.stringify({ code: raw, title: raw, institution: inst, purpose, instrument_id: instId, show_results, jurisdiction: window.BivecConsent ? window.BivecConsent.resolveDefaultJurisdiction(STATE.countryIso) : "INT", website_url: document.getElementById("hpField").value })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo crear el estudio.");
    const base = cleanBasePath();
    const panelUrl = tok ? `${base}?panel=${encodeURIComponent(data.code)}` : `${base}?panel=${encodeURIComponent(data.code)}#key=${encodeURIComponent(data.admin_key)}`;
    if (!tok) saveGuestPanel({ code: data.code, title: raw, adminKey: data.admin_key, panelUrl });
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    location.href = panelUrl;
  } catch(e) { errEl.textContent = e.message || "Error de conexión."; }
  finally { STATE.isCreatingStudy = false; btn.disabled = false; btn.textContent = "Crear grupo y enlace"; }
}

// ============================================================================
// PANEL DE ESTUDIO (?panel=CODE#key=...): PARIDAD 1:1 CON BIG FIVE SUITE
// ============================================================================
const SUITE_URL_BASE = "../app/";
let _panelMainTab = "summary";
let _confirmResolver = null;

function phqConfirm({ title, message, okText = "Confirmar", danger = false }) {
  document.getElementById("confirmTitle").textContent = title || "Confirmar";
  document.getElementById("confirmMsg").textContent = message || "";
  const okBtn = document.getElementById("confirmOkBtn");
  okBtn.textContent = okText;
  okBtn.style.background = danger ? "#991b1b" : "";
  okBtn.style.borderColor = danger ? "#991b1b" : "";
  document.getElementById("confirmModal").classList.add("open");
  _pushModalHist();
  return new Promise(res => { _confirmResolver = res; });
}
function resolveConfirm(val, fromPopState) {
  const m = document.getElementById("confirmModal");
  if (m && m.classList.contains("open")) { m.classList.remove("open"); _popModalHist(fromPopState); }
  if (_confirmResolver) { const fn = _confirmResolver; _confirmResolver = null; fn(Boolean(val)); }
}

function copySafe(text, btn, toastMsg) {
  if (window.BivecCopy) {
    window.BivecCopy(text, btn, "✓ Copiado", (ok) => {
      if (ok) showToast(toastMsg || "Copiado");
      else showToast("No se pudo copiar automáticamente; selecciona el texto");
    });
    return;
  }
  const fb = () => {
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-9999px;opacity:0;";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch(e) {} ta.remove();
    showToast(ok ? (toastMsg || "Copiado") : "Selecciona y copia manualmente");
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast(toastMsg || "Copiado")).catch(fb);
  else fb();
}
function copyTextValue(elId, btn) {
  const t = document.getElementById(elId)?.innerText || "";
  copySafe(t, btn, "Párrafo APA copiado");
}
function fmtDateTime(ts) {
  if (!ts) return "--";
  const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
  if (isNaN(d.getTime())) return String(ts).slice(0,10);
  return d.toLocaleDateString("es-ES", { day:"2-digit", month:"short" }) + " " + d.toLocaleTimeString("es-ES", { hour:"2-digit", minute:"2-digit" });
}
function fmtDur(sec) {
  const s = Math.max(0, Number(sec || 0));
  if (!s) return "--";
  const m = Math.floor(s / 60), r = s % 60;
  return m ? `${m}m ${r}s` : `${r}s`;
}
function instHumanLabel(id) {
  if (id === "phq9-es-1.0") return "Depresión · PHQ-9";
  if (id === "gad7-es-1.0") return "Ansiedad · GAD-7";
  if (id === "phq8-gad7-es-1.0") return "Investigación · PHQ-8 + GAD-7";
  return "Depresión y Ansiedad · PHQ-9 + GAD-7";
}
function instDurHint(id) {
  return (id === "phq9-es-1.0" || id === "gad7-es-1.0") ? "1–2 min" : "2–3 min";
}
function buildWaInviteUrl(instId, partUrl) {
  const txt = `Hola, te comparto el enlace para completar la evaluación de ${instHumanLabel(instId)} (${instDurHint(instId)}, confidencial y anónima): ${partUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(txt)}`;
}
function getPanelToken() {
  let sess = ""; try { sess = localStorage.getItem("bivec:session") || ""; } catch(e) {}
  let savedKey = "";
  if (!STATE.panelKey && STATE.panelCode) {
    try { savedKey = sessionStorage.getItem("phq_key_" + STATE.panelCode) || ""; } catch(e) {}
  }
  return STATE.panelKey || savedKey || sess || "";
}

function setPanelMainTab(tab, respFilter) {
  _panelMainTab = tab;
  document.querySelectorAll(".panel-seg-btn").forEach(b => b.classList.toggle("active", b.dataset.ptab === tab));
  const tSum = document.getElementById("panelTabSummary");
  const tRes = document.getElementById("panelTabResponses");
  if (tSum) tSum.style.display = tab === "summary" ? "block" : "none";
  if (tRes) tRes.style.display = tab === "responses" ? "block" : "none";
  if (respFilter) setPanelRespFilter(respFilter);
}

function setPanelRespFilter(mode) {
  window._panelRespFilter = mode;
  document.querySelectorAll(".resp-tab").forEach(b => b.classList.toggle("active", b.dataset.rf === mode));
  applyPanelRespFilters();
}
function toggleRespSortDrop(ev) {
  ev.stopPropagation();
  const el = document.getElementById("respSortDrop");
  if (!el) return;
  const isOpen = el.classList.toggle("open");
  el.querySelector(".csort-btn")?.setAttribute("aria-expanded", String(isOpen));
}
function pickRespSort(val, lbl) {
  window._panelRespSort = val;
  const inp = document.getElementById("respSortSelect"); if (inp) inp.value = val;
  const lb = document.getElementById("respSortLbl"); if (lb) lb.textContent = lbl;
  document.getElementById("respSortDrop")?.classList.remove("open");
  sortPanelRespDOM(val);
}
function sortPanelRespDOM(val) {
  const cmp = (a, b) => {
    if (val === "oldest") return Number(a.dataset.ts||0) - Number(b.dataset.ts||0);
    if (val === "pid") return (a.dataset.pid||"").localeCompare(b.dataset.pid||"");
    if (val === "fastest") return Number(a.dataset.dur||0) - Number(b.dataset.dur||0);
    return Number(b.dataset.ts||0) - Number(a.dataset.ts||0);
  };
  const tb = document.getElementById("panelRespTbody");
  if (tb) { const arr = [...tb.querySelectorAll(".resp-item-row")].sort(cmp); arr.forEach(n => tb.appendChild(n)); }
  const mb = document.getElementById("panelRespMob");
  if (mb) { const arr = [...mb.querySelectorAll(".resp-item-card")].sort(cmp); arr.forEach(n => mb.appendChild(n)); }
}
function applyPanelRespFilters() {
  const mode = window._panelRespFilter || "all";
  const q = (document.getElementById("respSearchInput")?.value || "").trim().toLowerCase();
  const rows = document.querySelectorAll(".resp-item-row");
  const cards = document.querySelectorAll(".resp-item-card");
  if (!rows.length && !cards.length) return;
  let visibleCount = 0;
  const match = el => {
    const isV = el.dataset.valid === "1";
    const isI9 = el.dataset.i9 === "1";
    const okTab = mode === "all" || (mode === "valid" && isV) || (mode === "flagged" && (!isV || isI9));
    const okQ = !q || (el.dataset.q || "").includes(q);
    return okTab && okQ;
  };
  rows.forEach(tr => { const ok = match(tr); tr.style.display = ok ? "" : "none"; if (ok) visibleCount++; });
  cards.forEach(cd => { cd.style.display = match(cd) ? "" : "none"; });
  const emp = document.getElementById("respEmptyFilter");
  if (emp) emp.style.display = visibleCount === 0 ? "block" : "none";
}

function closePanelSettings(fromPopState) {
  const m = document.getElementById("panelSettingsModal");
  if (!m || !m.classList.contains("open")) return;
  m.classList.remove("open");
  _popModalHist(fromPopState);
}
function openPanelSettings() {
  if (!STATE.panelData) return;
  const st = STATE.panelData.study || {};
  const isIndividual = /^IND-/i.test(st.code || "");
  let hasSuite = false; try { hasSuite = Boolean(localStorage.getItem("bivec:session")); } catch(e) {}
  const rDef = STATE.panelData.workspace_defaults || getReportDefaults();
  const grpEvalVal = st.report_evaluator ?? rDef.evaluator ?? "";
  const grpInstVal = st.institution ?? rDef.clinic ?? "";
  const grpSigVal = st.report_include_sig !== null && st.report_include_sig !== undefined ? Boolean(st.report_include_sig) : (rDef.includeSig !== false);
  const guestPrivateUrl = `${cleanBasePath()}?panel=${encodeURIComponent(st.code)}#key=${encodeURIComponent(STATE.panelKey || "")}`;
  const body = document.getElementById("panelSettingsBody");
  body.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
      <strong style="font-size:1rem;color:var(--ink);">Ajustes de la evaluación</strong>
      <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" aria-label="Cerrar" onclick="closePanelSettings()">×</button>
    </div>
    <div style="margin-bottom:0.9rem;">
      <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--muted);margin-bottom:0.3rem;">Nombre</label>
      <div style="display:flex;gap:0.45rem;">
        <input id="editStudyTitle" type="text" maxlength="100" value="${esc(st.title || st.code)}" style="flex:1;height:40px;padding:0 0.7rem;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;font-family:inherit;">
        <button type="button" class="btn btn-sm" style="min-height:40px;" onclick="saveStudyTitle()">Guardar</button>
      </div>
    </div>
    ${!isIndividual ? `
    <div style="margin-bottom:0.9rem;padding:0.85rem;background:var(--subtle);border:1px solid var(--line);border-radius:10px;">
      <div style="font-weight:600;font-size:0.82rem;color:var(--accent);margin-bottom:0.5rem;">Encabezado y firma del PDF</div>
      <div class="qe-grid" style="margin-top:0;">
        <div><label>Tu nombre en los PDFs</label><input id="grpRepEval" value="${esc(grpEvalVal)}" placeholder="Ej. Psic. Ana Gómez"></div>
        <div><label>Centro o empresa (opcional)</label><input id="grpRepClinic" value="${esc(grpInstVal)}" placeholder="Ej. Clínica Norte"></div>
      </div>
      ${hasSuite ? buildInlineLogoRowHtml("report_logo") : ""}
      <label class="chk-inline" style="margin:0.65rem 0 0.65rem;background:#fff;font-size:0.8rem;width:100%;">
        <input type="checkbox" id="grpRepSig" ${grpSigVal ? "checked" : ""}>
        Agregar espacio para tu firma y fecha al final del PDF
      </label>
      <button type="button" class="btn btn-sm" style="width:100%;min-height:40px;" onclick="saveGroupReportProfile()">Guardar encabezado</button>
    </div>` : ""}
    <div style="margin-bottom:0.9rem;padding:0.85rem;background:#fff;border:1px solid var(--line);border-radius:10px;">
      <div style="font-weight:600;font-size:0.82rem;color:var(--accent);margin-bottom:0.45rem;">País y marco legal del consentimiento</div>
      <select id="editStudyJur" style="width:100%;height:38px;padding:0 0.6rem;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font:inherit;font-size:0.82rem;margin-bottom:0.45rem;"></select>
      <div class="qe-grid" style="margin-top:0;margin-bottom:0.55rem;">
        <div><label>Código comité de ética (opcional)</label><input id="editStudyCeish" value="${esc(st.ceish_ref || "")}" placeholder="Ej. CEI-2026-014"></div>
        <div><label>Correo / contacto ético (opcional)</label><input id="editStudyContact" value="${esc(st.ethics_contact || "")}" placeholder="contacto@institucion.edu"></div>
      </div>
      <button type="button" class="btn btn-soft btn-sm" style="width:100%;min-height:36px;" onclick="saveStudyLegalProfile()">Guardar país y marco legal</button>
    </div>
    <div style="margin-bottom:0.9rem;padding:0.8rem 0.9rem;background:#fff;border:1px solid var(--line);border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
      <div>
        <div style="font-size:0.84rem;font-weight:600;color:var(--ink);">¿Ven sus resultados al terminar?</div>
        <div style="font-size:0.75rem;color:var(--muted);">${st.show_results ? "Sí · Ven sus puntajes" : "No · Solo ven \"Enviado\" (recomendado)"}</div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" style="min-height:36px;" onclick="updateStudyField({ show_results: ${st.show_results ? "false" : "true"} }, 'Visibilidad actualizada');closePanelSettings();">${st.show_results ? "Ocultar" : "Mostrar"}</button>
    </div>
    ${!hasSuite && STATE.panelKey ? `
    <div style="margin-bottom:0.9rem;padding:0.7rem 0.8rem;background:#fffbeb;border:1px solid #fde68a;border-radius:9px;font-size:0.78rem;color:#92400e;">
      <strong>Tu enlace privado (no lo compartas):</strong>
      <button type="button" class="link-btn" style="text-decoration:underline;color:#92400e;font-weight:600;margin-left:0.25rem;" onclick="copySafe('${esc(guestPrivateUrl)}', this, 'Enlace privado copiado')">Copiar</button>
    </div>` : ""}
    <div style="padding-top:0.75rem;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:0.6rem;">
      <span style="font-size:0.74rem;color:var(--muted);">Código: ${esc(st.code)}</span>
      <button type="button" class="btn btn-ghost btn-sm" style="color:#991b1b;border-color:#fecaca;min-height:38px;" onclick="closePanelSettings();deleteStudy();">Eliminar evaluación</button>
    </div>
  `;
  const jSel = document.getElementById("editStudyJur");
  if (jSel && window.BivecConsent) window.BivecConsent.populateJurisdictionSelect(jSel, st.jurisdiction || "INT", { includeLaw: true });
  document.getElementById("panelSettingsModal").classList.add("open");
  _pushModalHist();
}
async function saveStudyLegalProfile() {
  const jurisdiction = document.getElementById("editStudyJur")?.value || "INT";
  const ceish_ref = (document.getElementById("editStudyCeish")?.value || "").trim();
  const ethics_contact = (document.getElementById("editStudyContact")?.value || "").trim();
  await updateStudyField({ jurisdiction, ceish_ref, ethics_contact }, "País y marco legal actualizados");
  closePanelSettings();
}

async function updateStudyField(payload, okMsg) {
  const tok = getPanelToken();
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}`, {
      method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error();
    if (STATE.panelData && STATE.panelData.study) Object.assign(STATE.panelData.study, payload);
    const partnerCode = STATE.panelData?.battery?.partner_code;
    if (partnerCode && (payload.title || typeof payload.is_open === "boolean" || typeof payload.show_results === "boolean")) {
      let partnerTok = "";
      try { partnerTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      partnerTok = partnerTok || tok;
      const p2 = { ...payload };
      if (p2.title) {
        const cleanBase = String(p2.title).replace(/\s*\(Parte\s*2\)\s*$/i, "").trim();
        p2.title = STATE.panelData?.battery?.role === "stage1" ? `${cleanBase} (Parte 2)` : cleanBase;
      }
      await fetch(`${API_BASE}/api/studies/${encodeURIComponent(partnerCode)}`, {
        method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${partnerTok}` },
        body: JSON.stringify(p2)
      }).catch(() => {});
    }
    try {
      sessionStorage.removeItem("bivec:me_cache_v1");
      if (payload.title && typeof K_GUEST_PHQ === "string") {
        const gl = JSON.parse(localStorage.getItem(K_GUEST_PHQ) || "[]");
        if (Array.isArray(gl)) {
          let chg = false;
          gl.forEach(x => { if (x && x.code === STATE.panelCode) { x.title = payload.title; chg = true; } });
          if (chg) localStorage.setItem(K_GUEST_PHQ, JSON.stringify(gl));
        }
      }
    } catch(e) {}
    await loadPanelView({ silent:true });
    if (okMsg) showToast(okMsg);
  } catch(e) { showToast("No se pudo actualizar", true); }
}
async function saveStudyTitle() {
  const t = (document.getElementById("editStudyTitle")?.value || "").trim();
  if (t.length < 2) { showToast("Escribe al menos 2 caracteres.", true); return; }
  await updateStudyField({ title: t }, "Nombre actualizado");
  closePanelSettings();
}
async function saveGroupReportProfile() {
  const evaluator = (document.getElementById("grpRepEval")?.value || "").trim();
  const clinic = (document.getElementById("grpRepClinic")?.value || "").trim();
  const includeSig = Boolean(document.getElementById("grpRepSig")?.checked);
  await updateStudyField({ institution: clinic, report_evaluator: evaluator, report_include_sig: includeSig }, "Encabezado guardado");
  closePanelSettings();
}
async function deleteStudy() {
  const ok = await phqConfirm({
    title:"Eliminar evaluación",
    message:`Se eliminará la evaluación ${STATE.panelCode} y sus respuestas del panel. Esta acción no se puede deshacer.`,
    okText:"Eliminar", danger:true
  });
  if (!ok) return;
  const tok = getPanelToken();
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}`, {
      method:"DELETE", headers:{ "Authorization":`Bearer ${tok}` }
    });
    if (res.ok) {
      const partnerCode = STATE.panelData?.battery?.partner_code;
      if (partnerCode) {
        let partnerTok = "";
        try { partnerTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
        partnerTok = partnerTok || tok;
        await fetch(`${API_BASE}/api/studies/${encodeURIComponent(partnerCode)}`, {
          method:"DELETE", headers:{ "Authorization":`Bearer ${partnerTok}` }
        }).catch(() => {});
      }
      let hasSuite = false;
      try {
        hasSuite = Boolean(localStorage.getItem("bivec:session"));
        sessionStorage.removeItem("bivec:me_cache_v1");
        if (typeof K_GUEST_PHQ === "string") {
          const gl = JSON.parse(localStorage.getItem(K_GUEST_PHQ) || "[]");
          if (Array.isArray(gl)) localStorage.setItem(K_GUEST_PHQ, JSON.stringify(gl.filter(x => x && x.code !== STATE.panelCode)));
        }
      } catch(e) {}
      location.href = hasSuite ? SUITE_URL_BASE : "./";
    } else throw new Error();
  } catch(e) { showToast("No se pudo eliminar", true); }
}

async function toggleStudyOpenPill(btn) {
  if (!STATE.panelData || btn.dataset.busy === "1") return;
  const st = STATE.panelData.study;
  const prevOpen = Boolean(st.is_open);
  const nextOpen = !prevOpen;
  btn.dataset.busy = "1";
  st.is_open = nextOpen ? 1 : 0;
  btn.classList.toggle("is-open", nextOpen);
  btn.setAttribute("aria-checked", String(nextOpen));
  const lbl = btn.querySelector(".ss-lbl"); if (lbl) lbl.textContent = nextOpen ? "Enlace activo" : "Enlace cerrado";
  const strip = document.getElementById("panelLinkStrip"); if (strip) strip.style.display = nextOpen ? "flex" : "none";
  try {
    const tok = getPanelToken();
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}`, {
      method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${tok}` },
      body: JSON.stringify({ is_open: nextOpen })
    });
    if (!res.ok) throw new Error();
    const partnerCode = STATE.panelData?.battery?.partner_code;
    if (partnerCode) {
      let partnerTok = "";
      try { partnerTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      partnerTok = partnerTok || tok;
      await fetch(`${API_BASE}/api/studies/${encodeURIComponent(partnerCode)}`, {
        method:"PATCH", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${partnerTok}` },
        body: JSON.stringify({ is_open: nextOpen })
      }).catch(() => {});
    }
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    showToast(nextOpen ? "Enlace activo" : "Enlace cerrado");
  } catch(e) {
    st.is_open = prevOpen ? 1 : 0;
    btn.classList.toggle("is-open", prevOpen);
    btn.setAttribute("aria-checked", String(prevOpen));
    if (lbl) lbl.textContent = prevOpen ? "Enlace activo" : "Enlace cerrado";
    if (strip) strip.style.display = prevOpen ? "flex" : "none";
    showToast("No se pudo cambiar el estado", true);
  } finally { btn.dataset.busy = "0"; }
}

async function manualRefreshPanel(btn) {
  if (btn) btn.classList.add("spinning");
  await loadPanelView({ silent:true, userTriggered:true });
  if (btn) setTimeout(() => btn.classList.remove("spinning"), 560);
}

function returnToPanel() {
  STATE.lastReport = null;
  showStage("view-panel");
  if (STATE._panelDirty) {
    STATE._panelDirty = false;
    loadPanelView({ silent: true });
  }
}

async function loadPanelView(opts) {
  opts = opts || {};
  const el = document.getElementById("view-panel");
  const tok = getPanelToken();
  if (!tok) {
    showStage("view-panel");
    el.innerHTML = `
      <div class="rep-banner"><div><h2 class="rep-h1">Panel de evaluación: ${esc(STATE.panelCode)}</h2><p class="rep-sub">Introduce tu código de acceso o inicia sesión en Mi cuenta para acceder a los resultados.</p></div></div>
      <div class="field" style="max-width:460px;">
        <label for="manualKeyInput">Código de acceso del panel</label>
        <input id="manualKeyInput" type="password" placeholder="Pega aquí tu código de acceso">
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-sm" onclick="STATE.panelKey=document.getElementById('manualKeyInput').value.trim();loadPanelView();">Entrar al panel</button>
        <a class="btn btn-ghost btn-sm" href="${SUITE_URL_BASE}">Iniciar sesión en Mi cuenta</a>
      </div>`;
    return;
  }

  if (!opts.silent) {
    showStage("view-panel");
    el.innerHTML = `<div style="padding:2rem 0;text-align:center;color:var(--muted);font-size:0.9rem;">Cargando panel de evaluación...</div>`;
  }

  const prevSearch = document.getElementById("respSearchInput")?.value || "";
  const prevFilter = window._panelRespFilter || "all";
  const wasInReport = document.getElementById("view-report")?.style.display === "block";

  try {
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/summary`, {
      headers: { "Authorization": `Bearer ${tok}` },
      cache: "no-store"
    });
    const data = await r.json();
    if (!r.ok || !data.ok) throw new Error(data.error || "Acceso no autorizado");
    STATE.panelData = data;
    if (data.workspace_defaults) {
      try { localStorage.setItem("bivec:report_defaults", JSON.stringify(data.workspace_defaults)); } catch(e) {}
    }

    const st = data.study || {};
    const rows = data.recent || [];
    const k = data.kpi || { total_n: rows.length, valid_n: rows.length, flagged_n: 0 };
    const isIndividual = /^IND-/i.test(st.code || STATE.panelCode);
    const indPid = isIndividual ? (st.code || STATE.panelCode).replace(/^IND-/i, "") : "";
    const baseClean = cleanBasePath();
    const _batShare = data.battery || null;
    const _shareCode = (_batShare && _batShare.role === "stage2" && _batShare.partner_code) ? _batShare.partner_code : (st.code || STATE.panelCode);
    const _shareBase = (_batShare && _batShare.role === "stage2" && _batShare.partner_instrument_id)
      ? (window.BivecPanelPartner
          ? `${location.origin}${window.BivecPanelPartner.meta(_batShare.partner_instrument_id).base}`
          : (_batShare.partner_instrument_id === "bf-es-1.3" ? `${location.origin}/test-big-five-es/` : (_batShare.partner_instrument_id === "onet-mini-ip-es-1.0" ? `${location.origin}/test-orientacion-vocacional/` : (_batShare.partner_instrument_id === "cbi-19-es-1.0" ? `${location.origin}/test-burnout-cbi/` : baseClean))))
      : baseClean;
    const partUrl = isIndividual
      ? `${_shareBase}?estudio=${encodeURIComponent(_shareCode)}&pid=${encodeURIComponent(indPid)}`
      : `${_shareBase}?estudio=${encodeURIComponent(_shareCode)}`;
    let hasSuite = false; try { hasSuite = Boolean(localStorage.getItem("bivec:session")); } catch(e) {}

    const hBrand = document.getElementById("headerBrandLink");
    if (hBrand) hBrand.href = hasSuite ? SUITE_URL_BASE : "../";
    const hsb = document.getElementById("headerSuiteBtn");
    if (hsb) { if (hasSuite) hsb.style.display = "none"; else { hsb.style.display = "inline-flex"; hsb.href = SUITE_URL_BASE; } }

    const refreshSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
    const gearSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
    const topBarHtml = `
      <div class="panel-top-bar">
        ${hasSuite
          ? `<a class="panel-back-link" href="${SUITE_URL_BASE}">← Mis evaluaciones</a>`
          : `<a class="btn btn-sm" style="min-height:36px;" href="${SUITE_URL_BASE}?claim=${encodeURIComponent(st.code || STATE.panelCode)}#key=${encodeURIComponent(STATE.panelKey || "")}">Guardar en mi cuenta</a>`
        }
        <div class="panel-top-icons">
          <button type="button" class="icon-sq-btn" title="Actualizar respuestas" aria-label="Actualizar respuestas" onclick="manualRefreshPanel(this)">${refreshSvg}</button>
          <button type="button" class="icon-sq-btn" title="Ajustes de evaluación" aria-label="Ajustes de evaluación" onclick="openPanelSettings()">${gearSvg}</button>
        </div>
      </div>`;

    const statusPillHtml = `
      <button type="button" class="status-switch ${st.is_open ? "is-open" : ""}" role="switch" aria-checked="${st.is_open ? "true" : "false"}" onclick="toggleStudyOpenPill(this)">
        <span class="ss-dot"></span>
        <span class="ss-lbl">${st.is_open ? "Enlace activo" : "Enlace cerrado"}</span>
        <span class="ss-track" aria-hidden="true"><span class="ss-thumb"></span></span>
      </button>`;

    const bat = data.battery || null;
    const urlParamsNow = new URLSearchParams(location.search);
    const deepTab = urlParamsNow.get("tab");
    if (deepTab === "responses" && !opts.silent) _panelMainTab = "responses";
    const _pMeta = (bat && bat.partner_instrument_id && window.BivecPanelPartner) ? window.BivecPanelPartner.meta(bat.partner_instrument_id) : null;
    const partnerBase = _pMeta
      ? (".." + _pMeta.base)
      : ((bat && bat.partner_instrument_id === "bf-es-1.3") ? "../test-big-five-es/" : ((bat && bat.partner_instrument_id === "onet-mini-ip-es-1.0") ? "../test-orientacion-vocacional/" : ((bat && bat.partner_instrument_id === "cbi-19-es-1.0") ? "../test-burnout-cbi/" : "./")));
    const partnerLbl = _pMeta
      ? _pMeta.short
      : ((bat && bat.partner_instrument_id === "bf-es-1.3") ? "Big Five" : ((bat && bat.partner_instrument_id === "onet-mini-ip-es-1.0") ? "Orientación Vocacional" : ((bat && bat.partner_instrument_id === "cbi-19-es-1.0") ? "Burnout CBI-19" : "PHQ-9 / GAD-7")));
    const batSwitchHtml = bat ? (
      bat.role === "stage1"
        ? `<div class="bat-stage-bar">
             <span class="bat-stage-pill active">● Parte 1: PHQ-9 / GAD-7 (${k.total_n})</span>
             <a class="bat-stage-pill" href="${partnerBase}?panel=${encodeURIComponent(bat.partner_code)}">Parte 2: ${esc(partnerLbl)} (${bat.partner_total_n || 0})</a>
           </div>`
        : `<div class="bat-stage-bar">
             <a class="bat-stage-pill" href="${partnerBase}?panel=${encodeURIComponent(bat.partner_code)}">Parte 1: ${esc(partnerLbl)} (${bat.partner_total_n || 0})</a>
             <span class="bat-stage-pill active">● Parte 2: PHQ-9 / GAD-7 (${k.total_n})</span>
           </div>`
    ) : "";
    const deepProto = Number(urlParamsNow.get("proto") || 0);
    if (deepProto > 0 && !window._phqDeepProtoOpened) {
      window._phqDeepProtoOpened = true;
      try {
        urlParamsNow.delete("proto");
        const cleanQ = urlParamsNow.toString();
        history.replaceState(null, "", location.pathname + (cleanQ ? "?" + cleanQ : "") + (location.hash || ""));
      } catch(e) {}
      await openPanelRow(deepProto, isIndividual);
      return;
    }

    const instLbl = instHumanLabel(st.instrument_id);
    const firstProtoId = rows.length ? rows[0].id : null;
    if (opts.userTriggered) showToast("Actualizado");

    const iPlaySvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
    const iSendSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
    const iCopySvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
    const iDocSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    const iXlsSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`;
    const iLockSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

    // 1. VISTA DEDICADA PARA EVALUACIÓN INDIVIDUAL (1 PERSONA: IDÉNTICA A BIG FIVE)
    if (isIndividual) {
      if (k.total_n > 0 && firstProtoId && !window._indAutoOpened && !opts.silent) {
        window._indAutoOpened = true;
        await openPanelRow(firstProtoId, true);
        return;
      }
      const waIndUrl = buildWaInviteUrl(st.instrument_id, partUrl);
      const directIndUrl = `${partUrl}&applyHere=1`;
      el.innerHTML = `
        ${topBarHtml}
        ${batSwitchHtml}
        <div class="rep-banner">
          <div style="width:100%;">
            <h2 class="rep-h1">${esc(st.title || STATE.panelCode)}</h2>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">
              <span class="inst-meta-pill">${esc(instLbl)}</span>
              ${statusPillHtml}
              <span style="font-size:0.8rem;color:${k.total_n > 0 ? "var(--ok)" : "var(--muted)"};font-weight:600;">${k.total_n >= 2 ? `● ${k.total_n} mediciones (T1–T${k.total_n})` : (k.total_n > 0 ? "● Completada (T1)" : "Pendiente")}</span>
            </div>
          </div>
          <div class="panel-actions">
            ${k.total_n > 0 && firstProtoId
              ? `<button type="button" class="btn btn-primary-act" onclick="openPanelRow(${firstProtoId}, true)">${iDocSvg}<span>Abrir informe (PDF y evolución)</span></button>
                 <button type="button" class="btn btn-soft btn-sec-act" data-pid="${esc(indPid)}" onclick="startFollowupTakePhq(this, this.dataset.pid)"><span>+ Nueva medición (T${k.total_n + 1})</span></button>`
              : `<a class="btn btn-primary-act" href="${directIndUrl}">${iPlaySvg}<span>Aplicar aquí</span></a>
                 <a class="btn btn-soft btn-sec-act" href="${waIndUrl}" target="_blank" rel="noopener noreferrer">${iSendSvg}<span>WhatsApp</span></a>
                 <button type="button" class="btn btn-ghost btn-sec-act" data-copy-url="${esc(partUrl)}" onclick="copySafe(this.dataset.copyUrl, this, 'Enlace copiado')">${iCopySvg}<span>Copiar enlace</span></button>`
            }
          </div>
          ${!bat ? `
          <div style="margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;width:100%;">
            <span style="font-size:0.78rem;color:var(--muted);">¿Aplicar un segundo test seguido a esta persona (Big Five, Vocacional o Burnout)?</span>
            <button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.76rem;" onclick="attachBigFiveToIndividualPhq(this)">+ Agregar otro test (Gratis)</button>
          </div>` : ""}
        </div>
        <div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:13px;padding:1rem 1.15rem;font-size:0.83rem;color:var(--muted);line-height:1.5;box-shadow:0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -2px rgba(15,23,42,0.03);">
          ${k.total_n > 0
            ? `<strong style="color:var(--ink);">Evaluación lista.</strong> Abre el informe para ver puntajes, seguimiento T1 → Tn y descargar el PDF o Excel.`
            : (bat ? `Este enlace ya une ambos tests seguidos con el mismo código anónimo.` : `El informe PDF y el Excel se activan automáticamente en cuanto la persona termine.`)
          }
        </div>`;
      if (!(opts.silent && wasInReport)) showStage("view-panel");
      return;
    }

    // 2. VISTA GRUPAL MINIMALISTA ESTILO GOOGLE FORMS (IDÉNTICA A BIG FIVE)
    const i9Count = (typeof k.item9_alert_n === "number") ? k.item9_alert_n : rows.filter(x => Boolean(x.validity_flags & 16)).length;
    let rowsHtml = "", mobRespHtml = "";
    if (!rows.length) {
      rowsHtml = `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:1.6rem;">Aún no hay respuestas. Envía el enlace para comenzar.</td></tr>`;
      mobRespHtml = `<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:12px;text-align:center;color:var(--muted);padding:1.4rem;font-size:0.84rem;">Aún no hay respuestas. Envía el enlace para comenzar.</div>`;
    } else {
      rows.forEach(row => {
        const pVal = (typeof row.t_n === "number" && row.t_n >= 0) ? (row.t_n / 10) : null;
        const gVal = (typeof row.t_e === "number" && row.t_e >= 0) ? (row.t_e / 10) : null;
        const aVal = (typeof row.t_o === "number" && row.t_o >= 0) ? (row.t_o / 10) : null;
        const hasI9 = Boolean(row.validity_flags & 16);
        const ok = row.normative_tier !== "quarantine";
        const dt = fmtDateTime(row.created_at);
        const durTxt = fmtDur(row.duration_sec);
        const rawPid = row.participant_code || ("ID-" + row.id);
        const rosterNm = window.BivecLocalRoster ? window.BivecLocalRoster.getName(rawPid) : "";
        const pLabel = rosterNm ? `${esc(rosterNm)} <span style="font-weight:500;color:var(--muted);font-size:0.78rem;">(${esc(rawPid)})</span>` : esc(rawPid);
        const qSearch = esc((`${rosterNm} ${row.participant_code || "anónimo"} ${hasI9 ? "alerta item9" : ""}`).toLowerCase());
        const pidSort = esc((row.participant_code || "zzzz").toLowerCase());
        const statusBadge = hasI9
          ? `<span class="kpi-band err" style="margin:0;">Alerta Ítem 9</span>`
          : (ok ? `<span class="badge-done">Completa</span>` : `<span class="badge-rev">Revisar</span>`);
        const normP = String(row.participant_code || "").trim().toLowerCase();
        const repCnt = (data.repeat_participants && normP) ? (data.repeat_participants[normP] || 0) : 0;
        const repPill = repCnt >= 2 ? ` <span style="display:inline-block;font-size:0.68rem;font-weight:700;padding:0.06rem 0.38rem;border-radius:999px;background:#EEF3F9;color:#1E3A8A;border:1px solid #BFDBFE;margin-left:0.2rem;">T1–T${repCnt}</span>` : "";
        const partnerMatch = (bat && bat.matches && normP) ? bat.matches[normP] : null;
        const partnerBtn = bat ? (
          partnerMatch
            ? `<a class="btn btn-soft btn-sm" style="min-height:32px;padding:0 0.58rem;font-size:0.75rem;margin-left:0.35rem;" href="${partnerBase}?panel=${encodeURIComponent(bat.partner_code)}&proto=${partnerMatch.id}">${esc(partnerLbl)} ›</a>`
            : `<span style="font-size:0.72rem;color:var(--muted);margin-left:0.35rem;">${esc(partnerLbl)} pend.</span>`
        ) : "";
        rowsHtml += `
          <tr class="resp-item-row" data-valid="${ok?"1":"0"}" data-i9="${hasI9?"1":"0"}" data-q="${qSearch}" data-ts="${row.created_at||0}" data-pid="${pidSort}" data-dur="${row.duration_sec||0}">
            <td><strong>${pLabel}</strong>${repPill}</td>
            <td style="white-space:nowrap;color:var(--muted);">${dt}</td>
            <td style="font-variant-numeric:tabular-nums;">${pVal!==null?fmtEs(pVal,pVal%1?1:0):"--"}</td>
            <td style="font-variant-numeric:tabular-nums;">${gVal!==null?fmtEs(gVal,gVal%1?1:0):"--"}</td>
            <td>${statusBadge}</td>
            <td style="text-align:right;white-space:nowrap;"><button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;padding:0 0.65rem;font-size:0.78rem;" onclick="openPanelRow(${row.id}, false)">Informe ›</button>${partnerBtn}</td>
          </tr>`;
        mobRespHtml += `
          <button type="button" class="resp-card-tap resp-item-card" data-valid="${ok?"1":"0"}" data-i9="${hasI9?"1":"0"}" data-q="${qSearch}" data-ts="${row.created_at||0}" data-pid="${pidSort}" data-dur="${row.duration_sec||0}" onclick="openPanelRow(${row.id}, false)">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:0.45rem;margin-bottom:0.2rem;flex-wrap:wrap;">
                <strong style="font-size:0.92rem;color:var(--ink);">${pLabel}</strong>
                ${hasI9 ? `<span class="kpi-band err" style="margin:0;font-size:0.7rem;">Alerta Ítem 9</span>` : (ok ? "" : `<span class="badge-rev">Revisar</span>`)}
                ${bat ? `<span style="font-size:0.7rem;font-weight:600;color:${partnerMatch ? "#0F766E" : "#64748B"};">${partnerMatch ? "✓ Ambas partes" : "Solo " + (bat.role === "stage1" ? "Parte 1" : "Parte 2")}</span>` : ""}
              </div>
              <div style="font-size:0.77rem;color:var(--muted);">${dt} · ${durTxt} · PHQ ${pVal!==null?fmtEs(pVal,0):"--"} · GAD ${gVal!==null?fmtEs(gVal,0):"--"}${aVal!==null?" · ADS "+fmtEs(aVal,0):""}</div>
            </div>
            <span style="color:#94a3b8;font-size:1.25rem;line-height:1;flex-shrink:0;">›</span>
          </button>`;
      });
    }

    // Perfil gráfico promedio del grupo (barras segmentadas a color)
    let snapHtml = "";
    if (k.total_n > 0 && rows.length) {
      const pVals = rows.map(x => (typeof x.t_n === "number" && x.t_n >= 0) ? x.t_n/10 : null).filter(v => v !== null);
      const gVals = rows.map(x => (typeof x.t_e === "number" && x.t_e >= 0) ? x.t_e/10 : null).filter(v => v !== null);
      const aVals = rows.map(x => (typeof x.t_o === "number" && x.t_o >= 0) ? x.t_o/10 : null).filter(v => v !== null);
      const avg = arr => arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : null;
      const pctGe = (arr, cut) => arr.length ? Math.round(100 * arr.filter(v => v >= cut).length / arr.length) : 0;
      const bars = [];
      const isPhq8Study = st.instrument_id === "phq8-gad7-es-1.0";
      const phqMax = isPhq8Study ? 24 : 27;
      const adsMax = isPhq8Study ? 45 : 48;
      if (pVals.length) {
        const m = avg(pVals);
        bars.push(`<div class="snap-row"><div class="snap-head"><strong>${isPhq8Study ? "Depresión · PHQ-8" : "Depresión · PHQ-9"} (Media del grupo)</strong><span><strong style="color:var(--accent);">${fmtEs(m,1)} / ${phqMax}</strong> <span style="color:var(--muted);">· ${pctGe(pVals,10)} % ≥ 10</span></span></div>${renderSegBar(m, phqMax, 10)}</div>`);
      }
      if (gVals.length) {
        const m = avg(gVals);
        bars.push(`<div class="snap-row"><div class="snap-head"><strong>Ansiedad · GAD-7 (Media del grupo)</strong><span><strong style="color:#0F766E;">${fmtEs(m,1)} / 21</strong> <span style="color:var(--muted);">· ${pctGe(gVals,10)} % ≥ 10</span></span></div>${renderSegBar(m, 21, 10)}</div>`);
      }
      if (aVals.length) {
        const m = avg(aVals);
        bars.push(`<div class="snap-row"><div class="snap-head"><strong>Carga combinada · PHQ-ADS (Media)</strong><span><strong style="color:var(--accent);">${fmtEs(m,1)} / ${adsMax}</strong> <span style="color:var(--muted);">· ${pctGe(aVals,20)} % ≥ 20</span></span></div>${renderSegBar(m, adsMax, 20)}</div>`);
      }
      snapHtml = `
        <div class="snap-card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.85rem;">
            <strong style="font-size:0.9rem;color:var(--ink);">Perfil del grupo (promedios y corte clínico)</strong>
            <span style="font-size:0.75rem;color:var(--muted);">${rows.length} ${rows.length === 1 ? "respuesta" : "respuestas"}${i9Count ? " · " + i9Count + " alerta(s) Ítem 9" : ""}</span>
          </div>
          ${bars.join("")}
        </div>`;
    } else {
      snapHtml = `<div class="snap-card" style="text-align:center;color:var(--muted);padding:1.6rem 1rem;font-size:0.85rem;">Cuando llegue la primera respuesta, verás aquí el perfil gráfico del grupo y podrás descargar el PDF grupal y el Excel (.xlsx).</div>`;
    }

    const validPct = k.total_n ? ((k.valid_n / k.total_n) * 100).toFixed(1) : "0.0";
    const consortTxt = `Se recolectaron N = ${k.total_n} protocolos mediante ${instLbl} (reactivos de uso libre de Pfizer Inc., 2010; baremos y calificación BIVEC-MT-02 v1.0, Imbaquingo Castro, 2026). Tras aplicar los controles automáticos de calidad (duración, rachas idénticas y variabilidad), la muestra analítica válida quedó conformada por n = ${k.valid_n} protocolos (${validPct} %).${i9Count ? ` Se detectaron ${i9Count} protocolos con marca positiva en el Ítem 9 (ideación autolítica), activando el protocolo de acompañamiento inmediato.` : ""}`;
    const waGrpUrl = buildWaInviteUrl(st.instrument_id, partUrl);
    const showFilters = (k.flagged_n > 0 || i9Count > 0) && k.total_n > 1;
    const showSearch = k.total_n > 3;

    const proActive = isPanelPro(data);
    const batFunnelHtml = bat ? `
      <div class="bat-funnel-strip">
        <span><strong>2 tests seguidos:</strong> ${bat.role === "stage1" ? `${k.total_n} completaron Parte 1 · ${bat.partner_total_n || 0} completaron Parte 2` : `${bat.partner_total_n || 0} en Parte 1 → ${k.total_n} completaron Parte 2`}</span>
        <a href="${partnerBase}?panel=${encodeURIComponent(bat.partner_code)}" style="color:var(--accent);font-weight:700;text-decoration:underline;font-size:0.79rem;">Ver ${esc(partnerLbl)} →</a>
      </div>` : "";

    el.innerHTML = `
      ${topBarHtml}
      <div class="rep-banner">
        <div style="width:100%;">
          <h2 class="rep-h1">${esc(st.title || STATE.panelCode)}</h2>
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">
            <span class="inst-meta-pill">${esc(instLbl)}</span>
            ${statusPillHtml}
          </div>
          ${batSwitchHtml}
          <div class="hero-kpi-line">
            <span class="hero-kpi-num">${k.total_n}</span>
            <span class="hero-kpi-cap">de ${st.max_export_rows || 200} personas</span>
            ${!proActive ? `<button type="button" class="hero-flag-chip" style="background:#EEF2F7;color:#142B47;border-color:#CBD5E1;" onclick="openStudyPaywall('study_cap')">+ Ampliar a 500</button>` : ""}
            ${i9Count > 0 ? `<button type="button" class="hero-flag-chip" style="background:#fef2f2;color:#991b1b;border-color:#fecaca;" onclick="setPanelMainTab('responses','flagged')">${i9Count} alerta Ítem 9 ›</button>` : ""}
            ${k.flagged_n > 0 ? `<button type="button" class="hero-flag-chip" onclick="setPanelMainTab('responses','flagged')">${k.flagged_n} por revisar ›</button>` : ""}
          </div>
        </div>
        <div class="panel-actions ${k.total_n > 0 ? "grp-bar" : "pair-equal"}">
          ${k.total_n > 0
            ? `<button id="grpPdfBtn" type="button" class="btn btn-primary-act" onclick="downloadGroupPDF(this, 'preview')">${iDocSvg}<span>Resumen del grupo (PDF)</span></button>
               <button id="grpXlsBtn" type="button" class="btn btn-soft btn-sec-act" onclick="downloadGroupExcel(this, false)">${iXlsSvg}<span>Excel del grupo</span></button>
               <button type="button" class="btn btn-ghost btn-icon" title="Compartir Excel del grupo" aria-label="Compartir Excel del grupo" onclick="downloadGroupExcel(document.getElementById('grpXlsBtn'), true)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></button>`
            : `<a class="btn btn-primary-act" href="${waGrpUrl}" target="_blank" rel="noopener noreferrer">${iSendSvg}<span>WhatsApp</span></a>
               <button type="button" class="btn btn-soft btn-sec-act" onclick="copySafe('${esc(partUrl)}', this, 'Enlace copiado')">${iCopySvg}<span>Copiar enlace</span></button>
               <div class="locked-acts-row">
                 <button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">${iLockSvg}<span>Resumen del grupo (PDF)</span></button>
                 <button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">${iLockSvg}<span>Excel del grupo</span></button>
               </div>
               <p class="locked-hint">El resumen PDF y el Excel se habilitan automáticamente al recibir la primera respuesta.</p>`
          }
        </div>
        ${k.total_n >= 2 ? (proActive
          ? `<div style="margin-top:0.65rem;width:100%;">
               <button id="grpZipBtn" type="button" class="btn btn-soft btn-sm" style="width:100%;min-height:40px;" onclick="downloadGroupIndividualZip(this)">${iDocSvg}<span>${bat ? `Descargar PDFs de ambos tests (.zip · ${k.total_n})` : `Descargar ${k.total_n} PDFs individuales (.zip)`}</span></button>
             </div>`
          : `<div style="margin-top:0.65rem;width:100%;">
               <button id="grpZipBtn" type="button" onclick="openStudyPaywall('study_zip')" style="width:100%;min-height:40px;display:flex;align-items:center;justify-content:space-between;gap:0.5rem;padding:0.45rem 0.85rem;border-radius:10px;border:1px dashed #CBD5E1;background:#F8FAFC;color:#475569;font:inherit;font-size:0.81rem;font-weight:500;cursor:pointer;">
                 <span style="display:inline-flex;align-items:center;gap:0.45rem;">${iLockSvg}<span>${bat ? `PDFs unidos de ambos tests (${k.total_n} · .zip)` : `1 PDF individual por persona (${k.total_n} en .zip)`}</span></span>
                 <span style="font-size:0.69rem;font-weight:700;padding:0.12rem 0.42rem;border-radius:5px;background:#E2E8F0;color:#334155;white-space:nowrap;">Pro · $29</span>
               </button>
               ${k.total_n > 5 ? `<div style="display:flex;justify-content:flex-end;margin-top:0.32rem;">
                 <button type="button" class="link-btn" style="font-size:0.75rem;text-decoration:underline;color:var(--muted);" onclick="downloadGroupIndividualZip(this)">Probar con 5 PDFs gratis</button>
               </div>` : ""}
             </div>`
        ) : ""}
      </div>

      ${k.total_n > 0 ? `
      <div id="panelLinkStrip" class="link-strip" style="display:${st.is_open ? "flex" : "none"};">
        <div class="link-strip-txt">Enlace del test<span class="link-strip-sub">${hasSuite ? "Guardado en tu cuenta" : "Sin cuenta · activo 12 meses"}</span></div>
        <div class="link-strip-acts">
          <button type="button" class="btn btn-ghost" data-copy-url="${esc(partUrl)}" onclick="copySafe(this.dataset.copyUrl, this, 'Enlace copiado')">${iCopySvg}<span>Copiar</span></button>
          <a class="btn btn-soft" href="${waGrpUrl}" target="_blank" rel="noopener noreferrer">${iSendSvg}<span>WhatsApp</span></a>
        </div>
      </div>` : ""}

      <div class="panel-seg-tabs" role="tablist">
        <button type="button" class="panel-seg-btn ${_panelMainTab === "summary" ? "active" : ""}" data-ptab="summary" onclick="setPanelMainTab('summary')">Resumen</button>
        <button type="button" class="panel-seg-btn ${_panelMainTab === "responses" ? "active" : ""}" data-ptab="responses" onclick="setPanelMainTab('responses')">Respuestas (${k.total_n})</button>
      </div>

      <div id="panelTabSummary" style="display:${_panelMainTab === "summary" ? "block" : "none"};">
        ${batFunnelHtml}
        ${snapHtml}
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem;">
          <button type="button" class="btn btn-soft btn-sm" onclick="openPanelConsentAnexo()">Consentimiento informado</button>
          <button type="button" class="btn btn-soft btn-sm" ${k.total_n === 0 ? `disabled style="opacity:0.5;cursor:not-allowed;" title="Disponible al recibir la primera respuesta"` : `onclick="openPanelVerificationAnexo()"`}>Certificado de aplicación</button>
          <button type="button" class="btn btn-soft btn-sm" onclick="openPanelLocalRoster()">${window.BivecLocalRoster && window.BivecLocalRoster.count() > 0 ? `Lista de nombres (${window.BivecLocalRoster.count()} cargados)` : "Lista de nombres (privada)"}</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="openPanelApaDrawer()">Cita APA 7 para tesis</button>
        </div>
        ${(!/^IND-/i.test(STATE.panelCode || "") && window.BivecGroupNetwork) ? window.BivecGroupNetwork.renderCardHtml({
          containerId: "phqGroupNetCard",
          totalN: k.total_n,
          title: "Red de Síntomas Puente PHQ-9 / GAD-7 (Estándar BIVEC-PSY)",
          subtitle: "Detecta qué síntoma específico conecta ansiedad y depresión en este grupo (EBICglasso, Bridge Strength y simulación −1 DE) sin enviar datos extra."
        }) : ""}
        <details class="adv-disc" style="margin-top:0.65rem;padding:0.7rem 0.9rem;">
          <summary>Texto para tesis y descargas extra</summary>
          <div style="margin-top:0.65rem;color:var(--ink);font-size:0.81rem;line-height:1.55;">
            ${k.total_n > 0 ? `<div id="consortText" style="margin-bottom:0.6rem;">${consortTxt}</div>` : ""}
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;">
              ${k.total_n > 0 ? `<button type="button" class="btn btn-ghost btn-sm" onclick="copyTextValue('consortText', this)">Copiar resumen</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="exportStudyCsv()">Exportar CSV (SPSS)</button>` : ""}
            </div>
            <div style="color:var(--muted);font-size:0.77rem;">El PDF grupal, el Anexo verificable con QR y el Excel incluyen trazabilidad de consentimiento informado (${esc(data.consent_audit?.legal_framework || "Marco ético internacional")}) y cero nombres o documentos de identidad en servidor.</div>
          </div>
        </details>
      </div>

      <div id="panelTabResponses" style="display:${_panelMainTab === "responses" ? "block" : "none"};">
        ${(showFilters || showSearch) ? `<div class="resp-toolbar">
          ${showFilters ? `<div class="resp-tabs" role="tablist" aria-label="Filtrar respuestas">
            <button type="button" class="resp-tab active" data-rf="all" onclick="setPanelRespFilter('all')">Todas (${k.total_n})</button>
            <button type="button" class="resp-tab" data-rf="valid" onclick="setPanelRespFilter('valid')">Completas (${k.valid_n})</button>
            <button type="button" class="resp-tab" data-rf="flagged" onclick="setPanelRespFilter('flagged')">Alertas / Revisar (${Math.max(k.flagged_n || 0, i9Count)})</button>
          </div>` : ""}
          ${showSearch ? `<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;flex:1 1 auto;justify-content:flex-end;">
            <input type="hidden" id="respSortSelect" value="${window._panelRespSort || "newest"}">
            <div id="respSortDrop" class="csort">
              <button type="button" class="csort-btn" aria-haspopup="listbox" aria-expanded="false" onclick="toggleRespSortDrop(event)">
                <span id="respSortLbl">${({ newest:"Más recientes", oldest:"Más antiguas", pid:"Código A–Z", fastest:"Menor duración" })[window._panelRespSort || "newest"]}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="csort-menu" role="listbox">
                <button type="button" class="csort-opt" onclick="pickRespSort('newest','Más recientes')"><span>Más recientes</span></button>
                <button type="button" class="csort-opt" onclick="pickRespSort('oldest','Más antiguas')"><span>Más antiguas</span></button>
                <button type="button" class="csort-opt" onclick="pickRespSort('pid','Código A–Z')"><span>Código A–Z</span></button>
                <button type="button" class="csort-opt" onclick="pickRespSort('fastest','Menor duración')"><span>Menor duración</span></button>
              </div>
            </div>
            <input id="respSearchInput" class="resp-search" type="search" placeholder="Buscar código..." oninput="applyPanelRespFilters()">
          </div>` : ""}
        </div>` : ""}
        <div class="tbl-wrap panel-tbl-wrap">
          <table>
            <thead><tr><th>Participante</th><th>Fecha</th><th>PHQ</th><th>GAD</th><th>Estado / Seguridad</th><th style="text-align:right;">Informe</th></tr></thead>
            <tbody id="panelRespTbody">${rowsHtml}</tbody>
          </table>
        </div>
        <div id="panelRespMob" class="mob-resp-list">${mobRespHtml}</div>
        <div id="respEmptyFilter" class="resp-empty-filter">No hay respuestas que coincidan con este filtro.</div>
      </div>
    `;
    window._panelRespFilter = opts.silent ? prevFilter : "all";
    const sInp = document.getElementById("respSearchInput");
    if (opts.silent && sInp && prevSearch) sInp.value = prevSearch;
    document.querySelectorAll("#view-panel .resp-tab").forEach(t => t.classList.toggle("active", t.dataset.rf === window._panelRespFilter));
    if (typeof sortPanelRespDOM === "function") sortPanelRespDOM(window._panelRespSort || "newest");
    applyPanelRespFilters();
    if (!/^IND-/i.test(STATE.panelCode || "") && window.BivecGroupNetwork) {
      const _gnTok = getPanelToken();
      window.BivecGroupNetwork.wireCard("phqGroupNetCard", {
        family: "phq-gad",
        exportUrl: `${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/export`,
        headers: _gnTok ? { "Authorization": `Bearer ${_gnTok}` } : {},
        meta: { mode: instrumentIdToMode(st.instrument_id || "phq-gad-es-1.0"), instrumentId: st.instrument_id || "phq-gad-es-1.0" }
      });
    }
    if (!(opts.silent && wasInReport)) showStage("view-panel");
  } catch(e) {
    if (!opts.silent) {
      showStage("view-panel");
      el.innerHTML = `<div class="rep-banner"><div><h2 class="rep-h1">No se pudo abrir el panel</h2><p class="rep-sub">${esc(e.message || "Verifica tu sesión o enlace privado.")}</p></div></div><a class="btn btn-ghost btn-sm" href="${SUITE_URL_BASE}">Volver a Mi cuenta</a>`;
    }
  }
}

async function openPanelRow(protoId, fromIndividual) {
  const tok = getPanelToken();
  try {
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/protocols/${protoId}`, {
      headers: tok ? { "Authorization": `Bearer ${tok}` } : {}
    });
    const d = await r.json().catch(() => ({}));
    if (!d.ok || !d.protocol) { showToast("No se pudo abrir el protocolo", true); return; }
    const resp17 = String(d.protocol.responses_120 || "-----------------");
    const iv = (d.study && d.study.instrument_id) || (STATE.panelData && STATE.panelData.study && STATE.panelData.study.instrument_id) || "phq-gad-es-1.0";
    const mode = instrumentIdToMode(iv);
    const ans = {};
    for (let i=0; i<9; i++) if (resp17[i] >= "0" && resp17[i] <= "3") ans["PHQ"+(i+1)] = Number(resp17[i]);
    for (let i=0; i<7; i++) if (resp17[9+i] >= "0" && resp17[9+i] <= "3") ans["GAD"+(i+1)] = Number(resp17[9+i]);
    const qs = buildQuestions(mode);
    const st = d.study || {};
    if (STATE.panelData) {
      if (d.workspace_defaults) STATE.panelData.workspace_defaults = d.workspace_defaults;
      if (d.study) STATE.panelData.study = { ...(STATE.panelData.study || {}), ...d.study };
      if (d.entitlements) STATE.panelData.entitlements = d.entitlements;
    }
    const rDef = d.workspace_defaults || (STATE.panelData && STATE.panelData.workspace_defaults) || getReportDefaults();
    const hasCloudSig = st.report_include_sig !== null && st.report_include_sig !== undefined;
    const includeSig = hasCloudSig ? Boolean(st.report_include_sig) : (typeof rDef.includeSig === "boolean" ? rDef.includeSig : true);
    const clinic = st.report_clinic_set ? (st.institution || "") : ((st.institution || "").trim() || rDef.clinic || "");
    const evaluator = (st.report_evaluator !== null && st.report_evaluator !== undefined)
      ? (st.report_evaluator || "Autoadministrado")
      : (rDef.evaluator || "Evaluador/a");
    const phqScopeMap = { clinica: "Clínico / Evaluación Psicológica", investigacion: "Académico / Investigación", tesis: "Académico / Investigación", organizaciones: "Organizacional / Bienestar", rrhh: "Organizacional / Bienestar", educacion: "Educativo / Docencia", educativo: "Educativo / Docencia", general: "Evaluación Psicológica" };
    const dt = d.protocol.created_at ? (typeof d.protocol.created_at === "number" ? new Date(d.protocol.created_at * 1000).toLocaleDateString("es-ES") : String(d.protocol.created_at).slice(0,10)) : new Date().toLocaleDateString("es-ES");
    STATE.lastReport = {
      res: computeScores(ans, {}, mode, d.protocol.duration_sec || 90),
      answers: ans, questions: qs,
      label: d.protocol.participant_code || ("ID-" + protoId),
      evaluator, clinic, includeSig,
      normKey: "gen", scope: phqScopeMap[st.purpose] || "Evaluación Psicológica", fecha: dt,
      _protoId: protoId,
      longitudinal: d.longitudinal || null,
      battery: d.battery || null
    };
    document.getElementById("crisisCard").style.display = STATE.lastReport.res.item9Alert ? "block" : "none";
    if (STATE.lastReport.res.item9Alert) populateCrisisSelect();
    document.getElementById("receiptOnlyCard").style.display = "none";
    document.getElementById("fullReportWrap").style.display = "block";
    document.getElementById("repBatteryNextWrap").style.display = "none";
    document.getElementById("soloSuiteBridge").style.display = "none";
    document.getElementById("reportBackBar").style.display = fromIndividual ? "none" : "block";
    document.getElementById("btnSaveSelfCloud").style.display = "none";
    document.getElementById("backToSuiteLink").style.display = "";

    // 2-test tab switcher when viewing a battery participant report (or free + Agregar Big Five on 1-person)
    const protoTabs = document.getElementById("repProtoTabsWrap");
    if (protoTabs && d.battery) {
      const b = d.battery;
      const _pbMeta = (b.partner_instrument_id && window.BivecPanelPartner) ? window.BivecPanelPartner.meta(b.partner_instrument_id) : null;
      const pBase = _pbMeta
        ? (".." + _pbMeta.base)
        : (b.partner_instrument_id === "bf-es-1.3" ? "../test-big-five-es/" : (b.partner_instrument_id === "onet-mini-ip-es-1.0" ? "../test-orientacion-vocacional/" : (b.partner_instrument_id === "cbi-19-es-1.0" ? "../test-burnout-cbi/" : "./")));
      const pLbl = _pbMeta
        ? _pbMeta.short
        : (b.partner_instrument_id === "bf-es-1.3" ? "Big Five" : (b.partner_instrument_id === "onet-mini-ip-es-1.0" ? "Orientación Vocacional" : (b.partner_instrument_id === "cbi-19-es-1.0" ? "Burnout CBI-19" : "PHQ-9 / GAD-7")));
      const curLbl = "PHQ-9 / GAD-7";
      const partnerTab = b.partner_protocol_id
        ? `<a class="bat-stage-pill" href="${pBase}?panel=${encodeURIComponent(b.partner_code)}&proto=${b.partner_protocol_id}">${esc(pLbl)} · Ver informe →</a>`
        : `<a class="bat-stage-pill" href="${pBase}?panel=${encodeURIComponent(b.partner_code)}">${esc(pLbl)} · Pendiente (abrir) ›</a>`;
      const combBtn = b.partner_protocol_id
        ? `<button type="button" class="btn btn-soft btn-sm" style="margin-left:auto;min-height:32px;font-size:0.75rem;" onclick="downloadCombinedSinglePdfPhq(this)">Descargar ambos en 1 PDF</button>`
        : "";
      const indConsBtn = fromIndividual ? `<button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;font-size:0.75rem;" onclick="openPanelConsentAnexo()">Consentimiento</button>` : "";
      protoTabs.style.display = "block";
      protoTabs.innerHTML = `<div class="bat-stage-bar" style="margin-top:0;">${
        b.role === "stage1"
          ? `<span class="bat-stage-pill active">● ${curLbl}</span>${partnerTab}`
          : `${partnerTab}<span class="bat-stage-pill active">● ${curLbl}</span>`
      }${combBtn}${indConsBtn}</div>`;
    } else if (protoTabs && fromIndividual) {
      protoTabs.style.display = "block";
      protoTabs.innerHTML = `<div style="padding:0.6rem 0.85rem;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;">
        <span style="font-size:0.78rem;color:var(--muted);">¿Quieres complementar esta ficha con <strong>otro test</strong> (Big Five, Vocacional o Burnout)?</span>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" style="min-height:32px;font-size:0.75rem;" onclick="openPanelConsentAnexo()">Consentimiento informado</button>
          <button type="button" class="btn btn-soft btn-sm" style="min-height:32px;font-size:0.75rem;" onclick="attachBigFiveToIndividualPhq(this)">+ Agregar otro test (Gratis)</button>
        </div>
      </div>`;
    } else if (protoTabs) {
      protoTabs.style.display = "none";
      protoTabs.innerHTML = "";
    }

    renderReportView();
    showStage("view-report");
  } catch(e) { showToast("Error de conexión al abrir protocolo.", true); }
}

async function downloadGroupPDF(btn, mode) {
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = mode === "preview" ? "Generando vista..." : "Generando PDF..."; }
  try {
    await ensurePdfLibs(mode === "preview");
    const tok = getPanelToken();
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/export`, {
      headers: { "Authorization": `Bearer ${tok}` }
    });
    const d = await r.json().catch(() => ({}));
    const rows = d.rows || [];
    if (!d.ok || !rows.length) { showToast("Aún no hay respuestas para generar el PDF grupal.", true); return; }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit:"mm", format:"a4" });
    const st = d.study || (STATE.panelData && STATE.panelData.study) || {};
    const wsDefG = d.workspace_defaults || (STATE.panelData && STATE.panelData.workspace_defaults) || {};
    const isProGrp = isPanelPro(d);
    let _grpLogoUrl = "";
    if (isProGrp) {
      try { _grpLogoUrl = wsDefG.logo || localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e) {}
    }
    const NAVY=[20,43,71], INK=[15,23,42], MUTED=[92,104,120], SOFT=[248,250,252], LINE=[220,226,234];
    const fecha = new Date().toLocaleDateString("es-ES");
    const instLbl = instHumanLabel(st.instrument_id);

    doc.setFont("helvetica","normal"); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
    if (_grpLogoUrl) {
      let tx = 14;
      try {
        const fmt = /^data:image\/jpe?g/i.test(_grpLogoUrl) ? "JPEG" : (/^data:image\/webp/i.test(_grpLogoUrl) ? "WEBP" : "PNG");
        const props = doc.getImageProperties(_grpLogoUrl);
        const ratio = (props && props.width && props.height) ? (props.width / props.height) : 2.5;
        let w = 6.5 * ratio, h = 6.5;
        if (w > 24) { w = 24; h = 24 / ratio; }
        doc.addImage(_grpLogoUrl, fmt, 14, 4.2 + (6.5 - h) / 2, w, h, undefined, "FAST");
        tx = 14 + w + 3;
      } catch(e) {}
      const hTxt = doc.splitTextToSize(st.institution ? st.institution.toUpperCase() : "INFORME TÉCNICO GRUPAL · PHQ-9 Y GAD-7", Math.max(40, 162 - tx))[0] || "";
      doc.text(hTxt, tx, 9.5);
    } else {
      const hTxt = doc.splitTextToSize(st.institution ? st.institution.toUpperCase() : (isProGrp ? "INFORME TÉCNICO GRUPAL · PHQ-9 Y GAD-7" : "INFORME TÉCNICO GRUPAL · BIVEC OPEN LAB (BIVEC-MT-02 v1.0)"), 148)[0] || "";
      doc.text(hTxt, 14, 10);
    }
    doc.text("Página 1 de 1", 196, 10, { align:"right" });
    doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(14, 12, 196, 12);

    let y = 19;
    doc.setFont("helvetica","bold"); doc.setFontSize(13.5); doc.setTextColor(...NAVY);
    const titleLines = doc.splitTextToSize(`INFORME GRUPAL · ${(st.title || STATE.panelCode).toUpperCase()}`, 182);
    titleLines.forEach(tl => { doc.text(tl, 14, y); y += 5.5; });
    doc.setFont("helvetica","normal"); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
    doc.text(`${instLbl} · Código: ${STATE.panelCode} · N = ${rows.length} protocolos · Fecha: ${fecha}`, 14, y);
    y += 7;

    const pVals = rows.map(x => x.t_n >= 0 ? x.t_n/10 : null).filter(v => v !== null);
    const gVals = rows.map(x => x.t_e >= 0 ? x.t_e/10 : null).filter(v => v !== null);
    const aVals = rows.map(x => x.t_o >= 0 ? x.t_o/10 : null).filter(v => v !== null);
    const i9N = rows.filter(x => Boolean(x.validity_flags & 16)).length;
    const validN = rows.filter(x => x.normative_tier !== "quarantine").length;
    const statRow = (name, arr, cut) => {
      if (!arr.length) return null;
      const m = arr.reduce((a,b)=>a+b,0)/arr.length;
      const sd = arr.length > 1 ? Math.sqrt(arr.reduce((a,b)=>a+(b-m)**2,0)/(arr.length-1)) : 0;
      const ge = arr.filter(v => v >= cut).length;
      return [name, String(arr.length), fmtEs(m,2), fmtEs(sd,2), `${fmtEs(Math.min(...arr),0)} – ${fmtEs(Math.max(...arr),0)}`, `${ge} (${Math.round(100*ge/arr.length)} %)`];
    };
    const bodyStats = [
      statRow("Depresión (PHQ-9 / PHQ-8)", pVals, 10),
      statRow("Ansiedad (GAD-7)", gVals, 10),
      statRow("Carga Combinada (PHQ-ADS)", aVals, 20)
    ].filter(Boolean);

    doc.autoTable({
      startY: y, margin:{ left:14, right:14 }, theme:"grid",
      styles:{ font:"helvetica", fontSize:8.2, cellPadding:2.5, textColor:INK, lineColor:LINE, lineWidth:0.25 },
      headStyles:{ fillColor:NAVY, textColor:[255,255,255], fontStyle:"bold" },
      alternateRowStyles:{ fillColor:SOFT },
      head:[["Escala", "n", "Media", "DE", "Mín – Máx", "Sobre corte clínico"]],
      body: bodyStats
    });
    y = doc.lastAutoTable.finalY + 8;

    doc.setFont("helvetica","bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("RESUMEN DE CALIDAD, SEGURIDAD CLÍNICA Y CONSENTIMIENTO", 14, y);
    y += 4;
    const caPdf = d.consent_audit || STATE.panelData?.consent_audit || {};
    const consCov = `${caPdf.consented_n ?? rows.length}/${rows.length}`;
    const sealBit = caPdf.verify_seal ? ` · Sello: ${caPdf.verify_seal}` : "";
    doc.setFont("helvetica","normal"); doc.setFontSize(8.1);
    const bulletItems = [
      `- Protocolos recibidos: N = ${rows.length} | Válidos según criterios de calidad: n = ${validN} (${Math.round(100*validN/rows.length)} %).`,
      `- Alertas prioritarias de seguridad (Ítem 9 >= 1): ${i9N} protocolo(s) requieren valoración directa.`,
      `- Trazabilidad ética (0 PII): consentimiento informado electrónico previo al Ítem 1 en ${consCov} protocolos (${caPdf.legal_framework || "Helsinki / CIOMS"}${sealBit}).`,
      isProGrp
        ? `- Instrumentos: PHQ-9 (Kroenke et al., 2001) y GAD-7 (Spitzer et al., 2006) · Dominio público Pfizer Inc.`
        : `- Cita sugerida (APA 7): Imbaquingo Castro, J. A. (2026). Manual Técnico BIVEC-MT-02 v1.0. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35444722`
    ];
    const wrappedBullets = bulletItems.flatMap(it => doc.splitTextToSize(it, 174));
    const boxH = Math.max(30, wrappedBullets.length * 4.2 + 8.5);
    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.roundedRect(14, y, 182, boxH, 1.8, 1.8, "FD");
    doc.setTextColor(...INK);
    let by = y + 6;
    wrappedBullets.forEach(ln => { doc.text(ln, 18, by); by += 4.2; });

    doc.setDrawColor(...LINE); doc.line(14, 283, 196, 283);
    doc.setFontSize(7.1); doc.setTextColor(...MUTED);
    doc.text(isProGrp ? (st.institution || "Informe grupal PHQ-9 y GAD-7 · Uso profesional") : "BIVEC Open Lab · somosbivec.com/phq-gad/ · Reactivos de uso libre Pfizer Inc. (2010)", 14, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC", 196, 287.5, { align:"right" });

    const fname = isProGrp ? `Informe_Grupal_${STATE.panelCode}_PHQ9_GAD7.pdf` : `Informe_Grupal_${STATE.panelCode}_PHQ9_GAD7_BIVEC.pdf`;
    if (mode === "share") {
      await sharePdfDoc(doc, fname, `Informe Grupal · ${st.title || STATE.panelCode}`, isProGrp);
    } else if (mode === "preview") {
      await openPdfPreviewModal(doc, fname, "Vista previa del Resumen del Grupo (PDF)");
    } else {
      if ((window.BivecDownload && window.BivecDownload.smartDownload ? await window.BivecDownload.smartDownload(doc.output("blob"), fname) : (doc.save(fname), true))) showToast("Resumen grupal PDF descargado");
    }
  } catch(e) { showToast(e.message || "No se pudo generar el PDF grupal", true); }
  finally { if (btn) { btn.disabled = false; btn.innerHTML = orig; } }
}

async function downloadGroupIndividualZip(btn) {
  if (STATE.panelData?.battery?.partner_code) {
    try {
      await ensureBatteryZipLib();
      window.BivecBatteryZip.openBatteryZipModal({
        apiBase: API_BASE,
        studyCode: STATE.panelCode,
        authToken: getPanelToken(),
        inst1Id: STATE.panelData?.study?.instrument_id || "phq-gad-es-1.0",
        inst2Id: STATE.panelData?.battery?.partner_instrument_id || "bf-es-1.3",
        isPro: isPanelPro(STATE.panelData),
        totalN: Number(STATE.panelData?.kpi?.total_n || 0),
        onUpgrade: () => openStudyPaywall("study_zip"),
        onToast: (m, isErr) => showToast(m, isErr)
      });
    } catch (e) {
      showToast(e.message || "No se pudo abrir el generador ZIP.", true);
    }
    return;
  }
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Preparando ZIP..."; }
  const prevLastReport = STATE.lastReport;
  try {
    await Promise.all([
      loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"),
      ensurePdfLibs(false)
    ]);
    if (!window.JSZip) throw new Error("No se pudo cargar el compresor ZIP.");
    const tok = getPanelToken();
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/export`, {
      headers: { "Authorization": `Bearer ${tok}` },
      cache: "no-store"
    });
    const d = await r.json().catch(() => ({}));
    const rows = d.rows || [];
    if (!d.ok || !rows.length) { showToast("Aún no hay respuestas para exportar.", true); return; }

    const isPro = isPanelPro(d);
    const limit = isPro ? rows.length : Math.min(5, rows.length);
    const subset = rows.slice(0, limit);
    const zip = new window.JSZip();
    const stExp = d.study || (STATE.panelData && STATE.panelData.study) || {};
    const iv = stExp.instrument_id || "phq-gad-es-1.0";
    const mode = instrumentIdToMode(iv);
    const qs = buildQuestions(mode);
    const rDef = (d.workspace_defaults || (STATE.panelData && STATE.panelData.workspace_defaults) || getReportDefaults());
    if (STATE.panelData && d.workspace_defaults) STATE.panelData.workspace_defaults = d.workspace_defaults;
    if (STATE.panelData && d.study) STATE.panelData.study = { ...(STATE.panelData.study || {}), ...d.study };
    const hasCloudSigZ = stExp.report_include_sig !== null && stExp.report_include_sig !== undefined;
    const includeSigZ = hasCloudSigZ ? Boolean(stExp.report_include_sig) : (typeof rDef.includeSig === "boolean" ? rDef.includeSig : true);
    const clinicZ = stExp.report_clinic_set ? (stExp.institution || "") : ((stExp.institution || "").trim() || rDef.clinic || "");
    const evalZ = (stExp.report_evaluator !== null && stExp.report_evaluator !== undefined)
      ? (stExp.report_evaluator || "Autoadministrado")
      : (rDef.evaluator || "Evaluador/a");
    const usedNames = new Map();
    const hasRosterZ = Boolean(window.BivecLocalRoster && window.BivecLocalRoster.count() > 0);
    const csvRows = [[...(hasRosterZ ? ["Nombre_Local"] : []), "Codigo_Participante","Fecha","PHQ_Total","GAD7_Total","PHQ_ADS","ALERTA_ITEM9","Calidad","Archivo_PDF"].join(",")];

    for (let idx = 0; idx < subset.length; idx++) {
      if (btn) btn.textContent = `PDF ${idx + 1}/${subset.length}...`;
      const row = subset[idx];
      const resp17 = String(row.responses_120 || "-----------------");
      const ans = {};
      for (let i = 0; i < 9; i++) if (resp17[i] >= "0" && resp17[i] <= "3") ans["PHQ" + (i + 1)] = Number(resp17[i]);
      for (let i = 0; i < 7; i++) if (resp17[9 + i] >= "0" && resp17[9 + i] <= "3") ans["GAD" + (i + 1)] = Number(resp17[9 + i]);
      const dt = row.created_at ? (typeof row.created_at === "number" ? new Date(row.created_at * 1000).toLocaleDateString("es-ES") : String(row.created_at).slice(0, 10)) : new Date().toLocaleDateString("es-ES");
      const scObj = computeScores(ans, {}, mode, row.duration_sec || 90);
      const rawPidZ = row.participant_code || ("ID-" + row.id);
      const realNmZ = hasRosterZ ? window.BivecLocalRoster.getName(rawPidZ) : "";
      STATE.lastReport = {
        res: scObj,
        answers: ans,
        questions: qs,
        label: realNmZ ? `${realNmZ} (${rawPidZ})` : rawPidZ,
        evaluator: evalZ,
        clinic: clinicZ,
        includeSig: includeSigZ,
        normKey: "gen",
        scope: ({ clinica: "Clínico / Evaluación Psicológica", investigacion: "Académico / Investigación", tesis: "Académico / Investigación", organizaciones: "Organizacional / Bienestar", rrhh: "Organizacional / Bienestar", educacion: "Educativo / Docencia", educativo: "Educativo / Docencia", general: "Evaluación Psicológica" })[stExp.purpose] || "Evaluación Psicológica",
        fecha: dt
      };
      const out = await downloadPDF("arraybuffer");
      let zipName = "";
      if (out && out.buffer) {
        const baseFn = realNmZ && window.BivecLocalRoster ? window.BivecLocalRoster.formatPdfFilename(rawPidZ, "PHQ_GAD") : out.fileName;
        const cnt = (usedNames.get(baseFn) || 0) + 1;
        usedNames.set(baseFn, cnt);
        zipName = cnt > 1 ? baseFn.replace(/\.pdf$/i, `_${row.id}.pdf`) : baseFn;
        zip.file(zipName, out.buffer);
      }
      const isoD = row.created_at ? new Date(row.created_at * 1000).toISOString().slice(0, 10) : "";
      const cEsc = v => csvSafeCell(v);
      csvRows.push([
        ...(hasRosterZ ? [realNmZ || ""] : []),
        rawPidZ,
        isoD,
        row.t_n >= 0 ? row.t_n / 10 : "",
        row.t_e >= 0 ? row.t_e / 10 : "",
        row.t_o >= 0 ? row.t_o / 10 : "",
        (row.validity_flags & 16) ? "SI" : "NO",
        row.normative_tier === "quarantine" ? "Revisar" : "Conforme",
        zipName
      ].map(cEsc).join(","));
    }
    zip.file("00_Resumen_Grupo.csv", "\uFEFF" + csvRows.join("\r\n"));

    if (!isPro && rows.length > 5) {
      const upUrl = `https://somosbivec.com/instituciones/?plan=evento_pro&estudio=${encodeURIComponent(STATE.panelCode)}#planes`;
      zip.file("LEEME_AMPLIAR_CUPO_PRO.txt",
        `BIVEC Open Lab: Muestra gratuita de PDFs individuales\r\n` +
        `Estudio: ${STATE.panelCode}\r\n` +
        `Este archivo ZIP incluye los primeros 5 informes PDF individuales de ${rows.length} respuestas totales.\r\n` +
        `Para habilitar la descarga masiva ZIP completa (y ampliar el cupo hasta 500 respuestas) con Pase de Estudio ($29 pago único):\r\n` +
        `${upUrl}\r\n`
      );
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const zFname = `Informes_Individuales_${STATE.panelCode}_PHQ_GAD_BIVEC.zip`;
    if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
      await window.BivecDownload.smartDownload(blob, zFname);
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = zFname;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    }

    if (!isPro && rows.length > 5) {
      showToast(`5 PDFs de prueba descargados · Bajar los ${rows.length} ($29)`);
      let ban = document.getElementById("zipProUpgradeBanner");
      if (!ban) {
        ban = document.createElement("div");
        ban.id = "zipProUpgradeBanner";
        ban.style.cssText = "background:#EEF3F9;border:1px solid #bfdbfe;color:#1e3a8a;border-radius:10px;padding:0.75rem 0.95rem;margin-bottom:0.85rem;font-size:0.82rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;";
        const linkStrip = document.getElementById("panelLinkStrip") || document.querySelector(".rep-banner");
        if (linkStrip && linkStrip.parentNode) linkStrip.parentNode.insertBefore(ban, linkStrip.nextSibling);
      }
      ban.innerHTML = `<span>Descargaste <strong>5 de ${rows.length} PDFs individuales</strong>.</span><button type="button" class="btn btn-sm" onclick="openStudyPaywall('study_zip')">Bajar los ${rows.length} en 1 clic ($29)</button>`;
    } else {
      showToast(`ZIP descargado (${subset.length} informes PDF)`);
    }
  } catch (e) {
    showToast(e.message || "No se pudo generar el ZIP de informes.", true);
  } finally {
    STATE.lastReport = prevLastReport;
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

async function downloadGroupExcel(btn, shareMode) {
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Generando Excel..."; }
  try {
    await loadScript("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js");
    const tok = getPanelToken();
    const hasBatExp = Boolean(STATE.panelData?.battery?.partner_code);
    if (hasBatExp) { try { await ensureBatteryZipLib(); } catch (e) {} }
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/export${hasBatExp ? "?include_partner=1" : ""}`, {
      headers: { "Authorization": `Bearer ${tok}` }
    });
    const d = await r.json().catch(() => ({}));
    const rows = d.rows || [];
    if (!d.ok || !rows.length) { showToast("Aún no hay respuestas para exportar.", true); return; }
    const safeExcelCell = v => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? ("'" + s) : s; };
    const hasRosterX = Boolean(window.BivecLocalRoster && window.BivecLocalRoster.count() > 0);
    const dataRows = rows.map(x => {
      const s = String(x.responses_120 || "-----------------");
      const out = {
        ID: x.id,
        ...(hasRosterX ? { Nombre_Local: safeExcelCell(window.BivecLocalRoster.getName(x.participant_code || "") || "") } : {}),
        Codigo: safeExcelCell(x.participant_code || ""), Fecha: x.created_at ? new Date(x.created_at*1000).toISOString().slice(0,10) : "",
        Edad: x.age_yr ?? "", Sexo: x.sex_code || "", Pais: x.country_iso || "", Escolaridad: x.edu_isced || "",
        PHQ_Total: x.t_n >= 0 ? x.t_n/10 : "", GAD7_Total: x.t_e >= 0 ? x.t_e/10 : "",
        PHQ_ADS: x.t_o >= 0 ? x.t_o/10 : "", Alerta_Item9: (x.validity_flags & 16) ? 1 : 0,
        Validez: x.normative_tier || "ok",
        Consentimiento_Ver: x.consent_ver || "2.0",
        Consentimiento_UTC: (x.consent_ts || x.created_at) ? new Date((x.consent_ts || x.created_at)*1000).toISOString() : ""
      };
      for (let i=0;i<9;i++) out["PHQ"+(i+1)] = (s[i]>="0"&&s[i]<="3") ? Number(s[i]) : "";
      for (let i=0;i<7;i++) out["GAD"+(i+1)] = (s[9+i]>="0"&&s[9+i]<="3") ? Number(s[9+i]) : "";
      return out;
    });
    const wb = new window.ExcelJS.Workbook();
    wb.creator = "BIVEC Open Lab (somosbivec.com)";
    wb.created = new Date();
    const addSpssSheet = (name, headers, rowArrays, widths) => {
      const ws = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
      const hR = ws.addRow(headers);
      hR.height = 22;
      hR.eachCell(c => {
        c.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF142B47" } };
        c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
      });
      rowArrays.forEach((arr, ri) => {
        const dr = ws.addRow(arr);
        dr.eachCell(c => {
          c.font = { name: "Calibri", size: 10, color: { argb: "FF0F172A" } };
          if (ri % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F7FA" } };
        });
      });
      headers.forEach((h, i) => {
        ws.getColumn(i + 1).width = (widths && widths[i]) ? widths[i] : (/^(PHQ|GAD)\d+$/.test(h) ? 7 : Math.min(28, Math.max(11, String(h).length + 4)));
      });
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
      return ws;
    };
    const addStyledSheet = (name, titleTxt, headers, rowArrays, widths) => {
      const ws = wb.addWorksheet(name);
      ws.views = [{ state: "frozen", ySplit: 2 }];
      const tR = ws.addRow([titleTxt]);
      ws.mergeCells(1, 1, 1, Math.max(1, headers.length));
      tR.height = 25;
      tR.getCell(1).font = { name: "Calibri", size: 12, bold: true, color: { argb: "FFFFFFFF" } };
      tR.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF142B47" } };
      tR.getCell(1).alignment = { vertical: "middle", horizontal: "left", indent: 1 };
      const hR = ws.addRow(headers);
      hR.height = 21;
      hR.eachCell(c => {
        c.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
        c.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
      });
      rowArrays.forEach((arr, ri) => {
        const dr = ws.addRow(arr);
        dr.eachCell(c => {
          c.font = { name: "Calibri", size: 10, color: { argb: "FF0F172A" } };
          if (ri % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF4F7FA" } };
          c.border = { bottom: { style: "thin", color: { argb: "FFE2E8F0" } } };
        });
      });
      const fR = ws.addRow(["Generado con BIVEC Open Lab · somosbivec.com/phq-gad/ · Arquitectura 0 PII · Manual BIVEC-MT-02"]);
      ws.mergeCells(fR.number, 1, fR.number, Math.max(1, headers.length));
      fR.getCell(1).font = { name: "Calibri", size: 8.5, italic: true, color: { argb: "FF64748B" } };
      headers.forEach((h, i) => {
        ws.getColumn(i + 1).width = (widths && widths[i]) ? widths[i] : Math.min(28, Math.max(10, String(h).length + 4));
      });
    };
    const h1 = Object.keys(dataRows[0]);
    addSpssSheet("Base_PHQ_GAD_SPSS", h1, dataRows.map(o => h1.map(k => o[k])));
    const partnerExport = d.partner || d.partner_export;
    if (partnerExport && Array.isArray(partnerExport.rows) && partnerExport.rows.length) {
      if (window.BivecBatteryZip && typeof window.BivecBatteryZip.appendCombinedSpssSheet === "function") {
        window.BivecBatteryZip.appendCombinedSpssSheet(wb, d, { hasRoster: hasRosterX });
      } else {
        const pMap = new Map();
        partnerExport.rows.forEach(pr => {
          const kPid = String(pr.participant_code || "").trim().toLowerCase();
          if (kPid && !pMap.has(kPid)) pMap.set(kPid, pr);
        });
        const combRows = rows.map(x => {
          const kPid = String(x.participant_code || "").trim().toLowerCase();
          const pr = kPid ? pMap.get(kPid) : null;
          return {
            Codigo: safeExcelCell(x.participant_code || `ID-${x.id}`),
            ...(hasRosterX ? { Nombre_Local: safeExcelCell(window.BivecLocalRoster.getName(x.participant_code || "") || "") } : {}),
            Fecha_PHQ_GAD: x.created_at ? new Date(x.created_at * 1000).toISOString().slice(0, 10) : "",
            PHQ_Total: x.t_n >= 0 ? x.t_n / 10 : "",
            GAD7_Total: x.t_e >= 0 ? x.t_e / 10 : "",
            PHQ_ADS: x.t_o >= 0 ? x.t_o / 10 : "",
            Alerta_Item9: (x.validity_flags & 16) ? 1 : 0,
            Validez_PHQ_GAD: x.normative_tier === "quarantine" ? "REVISAR" : "VALIDO",
            Emparejado_Test2: pr ? "SI" : "PENDIENTE",
            Validez_Test2: pr ? (pr.normative_tier === "quarantine" ? "REVISAR" : "VALIDO") : ""
          };
        });
        const hc = Object.keys(combRows[0]);
        addSpssSheet("Base_Combinada_SPSS", hc, combRows.map(o => hc.map(k => o[k])));
      }
    }
    const validRows = rows.filter(x => x.normative_tier !== "quarantine");
    const pVals = validRows.map(x => x.t_n >= 0 ? x.t_n/10 : null).filter(v => v !== null);
    const gVals = validRows.map(x => x.t_e >= 0 ? x.t_e/10 : null).filter(v => v !== null);
    const avg = a => a.length ? Number((a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)) : "";
    const caXls = d.consent_audit || STATE.panelData?.consent_audit || {};
    addStyledSheet("Resumen_Grupo", `Resumen psicométrico y auditoría ética · ${STATE.panelCode}`, ["Indicador", "Valor"], [
      ["Estudio", STATE.panelCode],
      ["Protocolos recibidos (N)", rows.length],
      ["Protocolos válidos (n)", validRows.length],
      ["Media PHQ-9 / PHQ-8 (válidos)", avg(pVals)],
      ["Media GAD-7 (válidos)", avg(gVals)],
      ["Alertas Ítem 9 (>=1)", rows.filter(x => Boolean(x.validity_flags & 16)).length],
      ["Marco legal de consentimiento", caXls.legal_framework || "Helsinki / CIOMS"],
      ["Consentimientos registrados", `${caXls.consented_n ?? rows.length} / ${rows.length}`],
      ["Sello de verificación (0 PII)", caXls.verify_seal || "--"],
      ["URL de verificación pública", caXls.verify_url || ""],
      ["Verificación perpetua offline (ES256)", caXls.offline_verify_url || "https://somosbivec.com/v/"]
    ], [36, 56]);
    if (window.BivecApaCitation) {
      const tsList = rows.map(x => Number(x.created_at || 0)).filter(Boolean);
      const flaggedK = rows.filter(x => x.normative_tier === "quarantine").length;
      const apaRows = window.BivecApaCitation.buildExcelRows(
        (STATE.panelData && STATE.panelData.study && STATE.panelData.study.instrument_id) || STATE.mode || "phq-gad",
        {
          totalN: rows.length,
          flaggedK: flaggedK,
          validN: rows.length - flaggedK,
          startTs: tsList.length ? Math.min.apply(null, tsList) : null,
          endTs: tsList.length ? Math.max.apply(null, tsList) : null
        }
      );
      addStyledSheet("Nota_APA7", "Nota metodológica y citas APA 7 (BIVEC Open Lab)", ["Sección", "Detalle"], apaRows, [36, 92]);
    }
    const xFname = `BIVEC_${STATE.panelCode}_PHQ9_GAD7.xlsx`;
    const xBuf = await wb.xlsx.writeBuffer();
    if (shareMode && navigator.share && navigator.canShare) {
      const xFile = new File([xBuf], xFname, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      if (navigator.canShare({ files: [xFile] })) {
        await navigator.share({ files: [xFile], title: `Excel grupal · ${STATE.panelCode}` });
        showToast("Excel compartido");
        return;
      }
    }
    const blob = new Blob([xBuf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = xFname;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    showToast("Excel profesional descargado (paleta BIVEC + Nota APA 7)");
  } catch(e) { showToast("No se pudo generar el Excel.", true); }
  finally { if (btn) { btn.disabled = false; btn.innerHTML = orig; } }
}

function openPanelConsentAnexo() {
  if (!window.BivecConsent) { showToast("Cargando módulo de consentimiento...", true); return; }
  const d = STATE.panelData || {};
  const st = d.study || {};
  const wsDef = d.workspace_defaults || {};
  loadScript("https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js").catch((err) => {
    console.warn("[BIVEC PHQ/GAD] jsPDF load failed:", err);
    showToast("No se pudo precargar el motor PDF. Comprueba tu conexión antes de descargar el anexo.", true);
  }).finally(() => {
    window.BivecConsent.openAnexoModal({
      study: st,
      consentAudit: d.consent_audit || {},
      kpi: d.kpi || {},
      battery: d.battery || null,
      clinic: st.institution || wsDef.clinic || "",
      evaluator: st.report_evaluator || wsDef.evaluator || "",
      totalN: Number(d.kpi?.total_n || 0)
    });
  });
}

function openPanelVerificationAnexo() {
  if (!window.BivecConsent || !window.BivecConsent.openVerificationAnnexModal) { showToast("Cargando módulo de verificación...", true); return; }
  const d = STATE.panelData || {};
  const st = d.study || {};
  const wsDef = d.workspace_defaults || {};
  loadScript("https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js").catch((err) => {
    console.warn("[BIVEC PHQ/GAD] jsPDF load failed:", err);
    showToast("No se pudo precargar el motor PDF. Comprueba tu conexión antes de descargar el certificado.", true);
  }).finally(() => {
    window.BivecConsent.openVerificationAnnexModal({
      study: st,
      consentAudit: d.consent_audit || {},
      kpi: d.kpi || {},
      battery: d.battery || null,
      clinic: st.institution || wsDef.clinic || "",
      evaluator: st.report_evaluator || wsDef.evaluator || "",
      totalN: Number(d.kpi?.total_n || 0),
      validN: Number(d.kpi?.valid_n || 0)
    });
  });
}

function openPanelLocalRoster() {
  if (!window.BivecLocalRoster) { showToast("Cargando lista de nombres...", true); return; }
  const st = STATE.panelData?.study || {};
  const modeParam = `&mode=${encodeURIComponent(instrumentIdToMode(st.instrument_id || "phq-gad-es-1.0"))}`;
  loadScript("/shared/vendor/xlsx-0.20.3.full.min.js?v=20261227v293").catch(() => {}).finally(() => {
    const fn = window.BivecLocalRoster.count() > 0 ? window.BivecLocalRoster.openLoadModal : window.BivecLocalRoster.openPrepModal;
    fn({
      studyCode: STATE.panelCode,
      studyTitle: st.title || STATE.panelCode,
      baseUrl: `${location.origin}${location.pathname}`,
      modeParam,
      onLoaded: () => {
        showToast(window.BivecLocalRoster.count() > 0 ? `Lista activa (${window.BivecLocalRoster.count()} nombres en esta pestaña)` : "Lista de nombres quitada");
        loadPanelView({ silent: true });
      }
    });
  });
}

function openPanelApaDrawer() {
  if (!window.BivecApaCitation) { showToast("Cargando módulo de citas...", true); return; }
  const d = STATE.panelData || {};
  const st = d.study || {};
  const k = d.kpi || {};
  const ca = d.consent_audit || {};
  const rec = d.recent || [];
  const tsList = rec.map(x => Number(x.created_at || 0)).filter(Boolean);
  window.BivecApaCitation.openDrawer(st.instrument_id || STATE.mode || "phq-gad", {
    totalN: Number(k.total_n || 0),
    flaggedK: Number(k.flagged_n || 0),
    validN: Number(k.valid_n !== undefined ? k.valid_n : Math.max(0, (k.total_n || 0) - (k.flagged_n || 0))),
    startTs: ca.first_response_ts || (tsList.length ? Math.min.apply(null, tsList) : (st.created_at || null)),
    endTs: ca.last_response_ts || (tsList.length ? Math.max.apply(null, tsList) : null)
  });
}

async function exportStudyCsv() {
  const tok = getPanelToken();
  try {
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.panelCode)}/export`, {
      headers: tok ? { "Authorization": `Bearer ${tok}` } : {}
    });
    const d = await r.json().catch(() => ({}));
    const rows = d.rows || [];
    if (!d.ok || !rows.length) { showToast("Aún no hay respuestas para exportar.", true); return; }
    const hdr = ["ID","Codigo","Fecha","Edad","Sexo","Pais","PHQ_Total","GAD7_Total","PHQ_ADS","Alerta_Item9", ...PHQ_ITEMS.map(x=>x.code), ...GAD_ITEMS.map(x=>x.code)];
    const lines = [hdr.join(",")];
    rows.forEach(x => {
      const s = String(x.responses_120 || "-----------------");
      const phqCols = Array.from({length:9}, (_,i) => (s[i]>="0"&&s[i]<="3") ? s[i] : "");
      const gadCols = Array.from({length:7}, (_,i) => (s[9+i]>="0"&&s[9+i]<="3") ? s[9+i] : "");
      const dt = x.created_at ? new Date(x.created_at * 1000).toISOString().slice(0,10) : "";
      const csvCellSafe = (v) => {
        let s = String(v == null ? "" : v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      lines.push([x.id, x.participant_code||"", dt, x.age_yr??"", x.sex_code||"", x.country_iso||"", x.t_n>=0?x.t_n/10:"", x.t_e>=0?x.t_e/10:"", x.t_o>=0?x.t_o/10:"", (x.validity_flags&16)?1:0, ...phqCols, ...gadCols].map(csvCellSafe).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type:"text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `BIVEC_${STATE.panelCode}_PHQ9_GAD7_SPSS.csv`; a.click();
  } catch(e) { showToast("No se pudo exportar la base.", true); }
}

document.addEventListener("click", e => {
  document.querySelectorAll("details.more-drop[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; });
  document.querySelectorAll(".csort.open").forEach(c => { if (!c.contains(e.target)) c.classList.remove("open"); });
});

// RESETEAR PANELES AL VOLVER ATRÁS (EVITA CREACIONES DUPLICADAS)
window.addEventListener("pageshow", () => {
  if (!STATE.studyCode && !STATE.panelCode) {
    document.getElementById("onePanel")?.classList.remove("open");
    document.getElementById("groupPanel")?.classList.remove("open");
    updateStartHint();
    renderGuestPanels();
  }
});

// TECLADO 0-3 EN CUESTIONARIO
document.addEventListener("keydown", e => {
  if (document.getElementById("view-quiz").style.display !== "block") return;
  if (document.getElementById("speedModal").classList.contains("open")) return;
  if (["0","1","2","3"].includes(e.key)) answer(Number(e.key));
  else if (e.key === "Backspace" || e.key === "ArrowLeft") goBack();
});

// BOOT
(async function boot() {
  fetch(`${API_BASE}/api/geo`).then(r => r.json()).then(d => { if (d && d.country_iso) { STATE.countryIso = d.country_iso; STATE.geoIso = d.country_iso; } }).catch(() => {});
  const p = new URLSearchParams(location.search);
  const hashKey = (location.hash.match(/key=([^&]+)/) || [])[1] || "";
  if (p.get("mode") && ["combined","phq9","gad7","phq8"].includes(p.get("mode"))) selectMode(p.get("mode"));
  if (p.get("panel")) {
    STATE.panelCode = p.get("panel");
    const rawKey = hashKey || p.get("key") || "";
    if (rawKey) {
      STATE.panelKey = decodeURIComponent(rawKey);
      try { sessionStorage.setItem("phq_key_" + STATE.panelCode, STATE.panelKey); } catch(e) {}
    } else {
      try { STATE.panelKey = sessionStorage.getItem("phq_key_" + STATE.panelCode) || ""; } catch(e) {}
    }
    if (location.hash && /key=/.test(location.hash)) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch(e) {}
    }
    await loadPanelView();
    return;
  }
  if (p.get("estudio")) {
    STATE.studyCode = p.get("estudio");
    STATE.applyHere = p.get("applyHere") === "1" || p.get("directo") === "1";
    STATE.takeNum = parseInt(p.get("t") || "0", 10) || 0;
    const prevSaved = _loadProgressTTL();
    if (prevSaved && prevSaved.subId) {
      STATE.submissionId = String(prevSaved.subId);
    } else if (STATE.takeNum >= 2) {
      STATE.submissionId = `phq_${STATE.studyCode}_T${STATE.takeNum}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    } else {
      STATE.submissionId = `phq_${STATE.studyCode}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    }
    const hb = document.getElementById("headerBrandLink");
    if (hb) {
      hb.removeAttribute("href");
      hb.innerHTML = '<span>PHQ-9 · GAD-7</span><span class="b-sub">Evaluación asignada</span>';
    }
    const sf = document.getElementById("startFoot");
    if (sf) sf.style.display = "none";
    document.getElementById("modeSelectorWrap").style.display = "none";
    document.getElementById("researchOptBox").style.display = "none";
    document.getElementById("btnOneToggle").style.display = "none";
    document.getElementById("btnGroupToggle").style.display = "none";
    document.getElementById("phqSeoGuide").style.display = "none";
    document.getElementById("invitePidWrap").style.display = "block";
    if (p.get("pid")) {
      const pidVal = p.get("pid");
      const pidInp = document.getElementById("invitePidInput");
      if (pidInp) { pidInp.value = pidVal; pidInp.style.display = "none"; }
      const pidLbl = document.querySelector("#invitePidWrap label");
      if (pidLbl) pidLbl.style.display = "none";
      const pidBadge = document.getElementById("invitePidFixedBadge");
      if (pidBadge) { pidBadge.style.display = "block"; pidBadge.textContent = `Código vinculado: ${pidVal}`; }
    }
    let isOpen = true;
    try {
      const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STATE.studyCode)}/meta`);
      const m = await r.json();
      if (m && (m.found || m.ok)) {
        const st = m.study || m;
        STATE.studyMeta = st;
        selectMode(instrumentIdToMode(st.instrument_id || "phq-gad-es-1.0"));
        document.getElementById("inviteEyebrow").style.display = "inline-flex";
        document.getElementById("inviteEyebrow").textContent = STATE.takeNum >= 2
          ? `Medición de seguimiento (T${STATE.takeNum})${st.institution ? " · " + st.institution : ""}`
          : (st.institution || "Evaluación asignada");
        document.getElementById("startTitle").textContent = st.title || "Test de Depresión y Ansiedad";
        const sSub = document.getElementById("startSub");
        if (sSub) sSub.textContent = `Te invitamos a completar esta breve evaluación${st.institution ? " (" + st.institution + ")" : ""}. Responde con tranquilidad pensando en las últimas dos semanas; tus respuestas son confidenciales y sin datos personales.`;
        const bLblInv = document.getElementById("btnStartLbl");
        if (bLblInv) bLblInv.textContent = "Iniciar evaluación";
        const clt = document.getElementById("consentLegalTxt");
        if (clt && window.BivecConsent) {
          clt.textContent = window.BivecConsent.buildShortSummary({
            jurisdiction: st.jurisdiction || STATE.countryIso || "INT",
            purpose: st.purpose || "clinica",
            institution: st.institution || ""
          });
        }
        if (st.is_open === false || st.is_open === 0) {
          isOpen = false;
          document.getElementById("btnStart").disabled = true;
          document.getElementById("btnStartLbl").textContent = "Enlace cerrado";
        }
      }
    } catch(e) {}
    let carriedConsent = null;
    try {
      const rawC = sessionStorage.getItem("bivec:bat_cons_" + STATE.studyCode);
      if (rawC) {
        const pc = JSON.parse(rawC);
        if (pc && pc.ts && (Date.now() - Number(pc.at || 0)) < 3600000) carriedConsent = pc;
      }
    } catch (e) {}
    if (carriedConsent && isOpen) {
      document.getElementById("chkConsent").checked = true;
      STATE.consentVer = carriedConsent.ver || (window.BivecConsent ? window.BivecConsent.getConsentVersion(STATE.studyMeta?.jurisdiction || "INT") : "2.0-INT");
      STATE.consentTs = carriedConsent.ts;
      const cltC = document.getElementById("consentLegalTxt");
      if (cltC) cltC.textContent = "Consentimiento ya aceptado en la Parte 1 de esta evaluación (se mantiene vigente en esta sesión).";
    }
    if (STATE.applyHere && isOpen) {
      showStage("view-start");
      if (carriedConsent) {
        startQuiz();
        return;
      }
      if (window.BivecConsent) {
        const st = STATE.studyMeta || {};
        const gate = await window.BivecConsent.requireConsentGate({
          title: st.title || "Test de Depresión y Ansiedad (PHQ-9 y GAD-7)",
          institution: st.institution || "",
          purpose: st.purpose || "clinica",
          jurisdiction: st.jurisdiction || STATE.countryIso || "INT",
          instrument_id: st.instrument_id || modeToInstrumentId(STATE.mode),
          partner_instrument_id: st.next_instrument_id || "",
          ceish_ref: st.ceish_ref || "",
          ethics_contact: st.ethics_contact || "",
          is_clinical: true
        });
        if (gate && gate.accepted) {
          document.getElementById("chkConsent").checked = true;
          STATE.consentVer = gate.consent_ver;
          STATE.consentTs = gate.consent_ts;
          startQuiz();
        }
      }
      return;
    }
    showStage("view-start");
    return;
  }
  // Silent cloud report-defaults sync if signed in without visiting /app/
  try {
    const sessTok = localStorage.getItem("bivec:session") || "";
    if (sessTok) {
      fetch(`${API_BASE}/api/me`, { headers: { "Authorization": `Bearer ${sessTok}` } })
        .then(r => r.ok ? r.json() : null)
        .then(me => {
          const ws = me && me.active_workspace;
          if (!ws) return;
          const uName = (me.user?.name || "").trim();
          const wsBrand = (ws.brand_name || "").trim();
          const defObj = {
            evaluator: (ws.default_evaluator || "").trim() || uName,
            clinic: ws.brand_customized ? wsBrand : ((wsBrand && wsBrand.toLowerCase() !== uName.toLowerCase()) ? wsBrand : ""),
            includeSig: ws.include_sig !== 0 && ws.include_sig !== false,
            customized: Boolean(ws.brand_customized),
            plan: ws.plan || "free"
          };
          localStorage.setItem("bivec:report_defaults", JSON.stringify(defObj));
          if (ws.report_logo) localStorage.setItem("bivec:report_logo_dataurl", ws.report_logo);
          else localStorage.removeItem("bivec:report_logo_dataurl");
        }).catch(() => {});
    }
  } catch(e) {}
  updateStartHint();
  renderGuestPanels();
  try {
    const prevR = JSON.parse(sessionStorage.getItem(SS_LAST_REPORT) || "null");
    if (prevR && prevR.res && prevR.savedTs && (Date.now() - Number(prevR.savedTs)) < 7200000) {
      STATE.lastReport = prevR;
      STATE.answers = prevR.answers || {};
      STATE.questions = prevR.questions || [];
      STATE.normStratum = prevR.normKey || "gen";
      if (prevR.res.item9Alert) {
        const cc = document.getElementById("crisisCard");
        if (cc) cc.style.display = "block";
        initCrisisSelector(STATE.countryIso || "ES");
      }
      renderReportView();
      showStage("view-report");
      return;
    }
  } catch(_) {}
  showStage("view-start");
})();

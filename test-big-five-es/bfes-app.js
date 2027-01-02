const ITEMS = [
  "Me preocupo por las cosas.","Hago amigos con facilidad.","Tengo una imaginación vívida.","Confío en los demás.","Completo las tareas con éxito.",
  "Me enojo con facilidad.","Me encantan las fiestas grandes.","Creo en la importancia del arte.","Utilizo a los demás para mis propios fines.","Me gusta ordenar y mantener las cosas en su lugar.",
  "A menudo me siento triste o desanimado.","Tomo las riendas de la situación.","Experimento mis emociones intensamente.","Me encanta ayudar a los demás.","Cumplo las promesas que hago.",
  "Me resulta difícil acercarme a los demás.","Siempre estoy ocupado.","Prefiero la variedad antes que la rutina.","Me gusta una buena discusión o confrontación.","Trabajo duro.",
  "Suelo excederme en mis impulsos o consumos.","Me encanta la emoción y la adrenalina.","Me encanta leer textos intelectualmente desafiantes.","Creo que soy mejor que los demás.","Siempre estoy preparado.",
  "Entro en pánico con facilidad.","Irradio alegría.","Tiendo a apoyar posturas o candidatos políticos progresistas/liberales.","Siento compasión por las personas sin hogar.","Me lanzo a hacer cosas sin pensar.",
  "Temo que suceda lo peor.","Me siento cómodo rodeado de personas.","Disfruto dejándome llevar por la fantasía.","Creo que los demás tienen buenas intenciones.","Sobresalgo en lo que hago.",
  "Me irrito con facilidad.","Converso con muchas personas diferentes en las reuniones.","Veo belleza en cosas que otros quizás no notan.","Hago trampa para salir adelante.","A menudo olvido devolver las cosas a su sitio.",
  "Me siento a disgusto conmigo mismo.","Intento liderar o guiar a los demás.","Siento las preocupaciones y emociones de los demás.","Me preocupo genuinamente por los demás.","Digo la verdad.",
  "Temo llamar la atención sobre mí.","Siempre estoy activo y en movimiento.","Prefiero apegarme a lo que ya conozco.","Le grito a la gente.","Hago más de lo que se espera de mí.",
  "Rara vez caigo en excesos.","Busco aventuras.","Evito las discusiones filosóficas.","Tengo un concepto exageradamente alto de mí mismo.","Llevo a cabo mis planes hasta concluirlos.",
  "Me siento abrumado por los acontecimientos.","Me divierto mucho.","Creo que no existe un bien o un mal absoluto.","Siento compasión por quienes están en peor situación que yo.","Tomo decisiones apresuradas.",
  "Tengo miedo a muchas cosas.","Evito el contacto con otras personas.","Me encanta soñar despierto.","Confío en lo que dice la gente.","Manejo las tareas con soltura.",
  "Pierdo los estribos con facilidad.","Prefiero estar solo.","No me gusta la poesía.","Me aprovecho de los demás.","Dejo mi habitación en desorden.",
  "Con frecuencia me siento abatido o decaído.","Tomo el control de las cosas.","Rara vez presto atención a mis reacciones emocionales.","Soy indiferente a los sentimientos de los demás.","Rompo las reglas.",
  "Solo me siento cómodo cuando estoy con amigos.","Hago muchas actividades en mi tiempo libre.","Me desagradan los cambios.","Insulto a las personas.","Hago solo el esfuerzo mínimo para salir del paso.",
  "Resisto con facilidad las tentaciones.","Disfruto correr riesgos sin medir demasiado las consecuencias.","Tengo dificultad para comprender ideas abstractas.","Me considero por encima de la mayoría.","Pierdo el tiempo con facilidad.",
  "Siento que soy incapaz de manejar las situaciones.","Amo la vida.","Tiendo a apoyar posturas o candidatos políticos conservadores.","No me interesan los problemas de los demás.","Me precipito al actuar.",
  "Me estreso con facilidad.","Mantengo a los demás a distancia.","Me gusta perderme en mis pensamientos.","Desconfío de las personas.","Sé cómo lograr que las cosas se hagan.",
  "No me molesto con facilidad.","Evito las multitudes.","No disfruto ir a museos de arte.","Obstaculizo los planes de los demás.","Dejo mis pertenencias dispersas por cualquier lado.",
  "Me siento cómodo conmigo mismo.","Espero a que otros marquen el camino.","No comprendo a las personas que se ponen muy emocionales.","No dedico tiempo a los demás.","Incumplo mis promesas.",
  "No me incomodan las situaciones sociales difíciles.","Me gusta tomarme las cosas con calma.","Estoy apegado a las formas convencionales.","Busco vengarme cuando alguien me hace daño.","Dedico poco tiempo y esfuerzo a mi trabajo.",
  "Soy capaz de controlar mis antojos e impulsos.","Me comporto de manera desenfrenada y alocada.","No me interesan los debates teóricos o abstractos.","Alardeo de mis virtudes y logros.","Tengo dificultad para comenzar las tareas.",
  "Mantengo la calma bajo presión.","Veo el lado positivo de la vida.","Creo que se deben aplicar castigos severos contra el crimen.","Intento no pensar en las personas necesitadas.","Actúo sin pensar en las consecuencias."
];

const SCALE_LABELS = {
  1: "1 · Para nada (equiv. Muy inexacto)",
  2: "2 · Muy poco (equiv. Moderadamente inexacto)",
  3: "3 · Neutral (equiv. Ni exacto ni inexacto)",
  4: "4 · Bastante (equiv. Moderadamente exacto)",
  5: "5 · Totalmente (equiv. Muy exacto)"
};

const NEG_ITEMS = new Set([
  9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75,
  78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102,
  103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120
]);

const NORMS = {
  general: { label: "General Hispanohablante (Estándar · N = 2.518)", N:[64.27,14.42], E:[83.42,13.09], O:[86.62,11.17], A:[87.25,11.65], C:[88.23,13.73] },
  varones: { label: "Referencia Varones (n = 1.356)", N:[61.91,13.79], E:[83.07,13.08], O:[85.55,11.24], A:[85.37,11.57], C:[87.77,13.84] },
  mujeres: { label: "Referencia Mujeres (n = 1.162)", N:[67.03,14.67], E:[83.82,13.10], O:[87.87,10.96], A:[89.44,11.35], C:[88.77,13.58] }
};

const DOMAINS = [
  { code:"N", name:"Neuroticismo", bfq:"Estabilidad Emocional (inv.)", poleLo:"Estabilidad / Calma", poleHi:"Reactividad / Tensión", sem:5.02,
    hi:"Reactividad emocional superior al promedio normativo; mayor sensibilidad ante estresores, preocupación anticipatoria o tensión.",
    mid:"Equilibrio emocional dentro del rango esperado; responde a los desafíos cotidianos con recuperación habitual.",
    lo:"Alta estabilidad emocional, serenidad frente a la presión y baja reactividad ante contratiempos.",
    facets:[
      { c:"N1", n:"Ansiedad", items:[1,31,61,91], m:12.02, sd:3.57 }, { c:"N2", n:"Enojo", items:[6,36,66,96], m:10.99, sd:4.23 },
      { c:"N3", n:"Depresión", items:[11,41,71,101], m:8.74, sd:3.38 }, { c:"N4", n:"Autoconsciencia", items:[16,46,76,106], m:11.31, sd:3.30 },
      { c:"N5", n:"Inmoderación*", items:[21,51,81,111], m:11.49, sd:2.85 }, { c:"N6", n:"Vulnerabilidad", items:[26,56,86,116], m:9.72, sd:3.34 }
    ]},
  { code:"E", name:"Extraversión", bfq:"Energía / Dinamismo", poleLo:"Reserva / Autonomía", poleHi:"Sociabilidad / Energía", sem:4.76,
    hi:"Alta orientación interpersonal, sociabilidad, asertividad, vigor conductual y búsqueda de estimulación.",
    mid:"Balance funcional entre sociabilidad y autonomía; se adapta tanto a dinámicas grupales como a trabajo independiente.",
    lo:"Estilo reservado, reflexivo e independiente; prefiere entornos tranquilos e interacciones selectivas.",
    facets:[
      { c:"E1", n:"Cordialidad", items:[2,32,62,92], m:14.81, sd:3.54 }, { c:"E2", n:"Gregarismo", items:[7,37,67,97], m:12.71, sd:3.76 },
      { c:"E3", n:"Asertividad", items:[12,42,72,102], m:14.87, sd:3.14 }, { c:"E4", n:"Nivel de Actividad*", items:[17,47,77,107], m:12.72, sd:2.84 },
      { c:"E5", n:"Búsqueda de Emociones", items:[22,52,82,112], m:12.48, sd:3.15 }, { c:"E6", n:"Alegría", items:[27,57,87,117], m:15.83, sd:3.11 }
    ]},
  { code:"O", name:"Apertura a la Experiencia", bfq:"Apertura Mental", poleLo:"Práctico / Concreto", poleHi:"Curioso / Exploratorio", sem:5.20,
    hi:"Alta permeabilidad cognitiva, curiosidad intelectual, sensibilidad estética, creatividad y flexibilidad ante ideas nuevas.",
    mid:"Equilibrio entre pensamiento práctico e interés selectivo por la novedad y la exploración intelectual.",
    lo:"Enfoque práctico, concreto y orientado a lo conocido, con preferencia por métodos probados y estables.",
    facets:[
      { c:"O1", n:"Imaginación", items:[3,33,63,93], m:14.90, sd:3.41 }, { c:"O2", n:"Intereses Artísticos", items:[8,38,68,98], m:15.08, sd:3.38 },
      { c:"O3", n:"Emocionalidad", items:[13,43,73,103], m:15.25, sd:2.89 }, { c:"O4", n:"Aventura", items:[18,48,78,108], m:13.59, sd:3.09 },
      { c:"O5", n:"Intelecto", items:[23,53,83,113], m:15.25, sd:3.26 }, { c:"O6", n:"Liberalismo*", items:[28,58,88,118], m:12.55, sd:3.00 }
    ]},
  { code:"A", name:"Amabilidad", bfq:"Afabilidad / Cooperación", poleLo:"Directo / Escéptico", poleHi:"Cooperativo / Empático", sem:4.74,
    hi:"Elevada disposición prosocial, empatía, confianza, cooperación y orientación a relaciones armoniosas.",
    mid:"Disposición interpersonal equilibrada; combina cooperación y empatía con criterios firmes de autoprotección.",
    lo:"Estilo directo, analítico o escéptico; prioriza la objetividad y el criterio propio sobre el consenso.",
    facets:[
      { c:"A1", n:"Confianza", items:[4,34,64,94], m:13.72, sd:3.49 }, { c:"A2", n:"Moralidad", items:[9,39,69,99], m:16.24, sd:3.04 },
      { c:"A3", n:"Altruismo", items:[14,44,74,104], m:16.28, sd:2.75 }, { c:"A4", n:"Cooperación*", items:[19,49,79,109], m:15.13, sd:3.10 },
      { c:"A5", n:"Modestia", items:[24,54,84,114], m:11.22, sd:3.31 }, { c:"A6", n:"Empatía", items:[29,59,89,119], m:14.68, sd:3.01 }
    ]},
  { code:"C", name:"Responsabilidad", bfq:"Tesón / Escrupulosidad", poleLo:"Espontáneo / Flexible", poleHi:"Metódico / Disciplinado", sem:4.59,
    hi:"Elevada autorregulación ejecutiva, planificación metódica, sentido del deber, orientación al logro y cautela al decidir.",
    mid:"Cumplimiento funcional con flexibilidad razonable entre estructura, orden y espontaneidad.",
    lo:"Estilo espontáneo y flexible; suele operar mejor con metas cortas o estructuras externas de apoyo.",
    facets:[
      { c:"C1", n:"Autoeficacia", items:[5,35,65,95], m:15.75, sd:2.36 }, { c:"C2", n:"Orden", items:[10,40,70,100], m:13.19, sd:4.11 },
      { c:"C3", n:"Sentido del Deber", items:[15,45,75,105], m:15.98, sd:2.69 }, { c:"C4", n:"Orientación al Logro", items:[20,50,80,110], m:15.55, sd:3.24 },
      { c:"C5", n:"Autodisciplina", items:[25,55,85,115], m:14.23, sd:3.13 }, { c:"C6", n:"Cautela", items:[30,60,90,120], m:13.53, sd:3.92 }
    ]}
];

function esc(s) {
  return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}

let _toastT = null;
function showToast(msg, isErr, undoCb) {
  const el = document.getElementById("bivecToast");
  if (!el || !msg) return;
  el.innerHTML = `<span>${esc(msg)}</span>${typeof undoCb === "function" ? `<button type="button" class="toast-undo" id="bivecToastUndo">Deshacer</button>` : ""}`;
  el.classList.toggle("err", Boolean(isErr));
  el.classList.toggle("has-act", typeof undoCb === "function");
  if (typeof undoCb === "function") {
    const ub = document.getElementById("bivecToastUndo");
    if (ub) ub.onclick = () => { el.classList.remove("show", "has-act"); clearTimeout(_toastT); undoCb(); };
  }
  el.classList.add("show");
  clearTimeout(_toastT);
  _toastT = setTimeout(() => el.classList.remove("show", "has-act"), typeof undoCb === "function" ? 4500 : 2700);
}

let _bfConfResolver = null;
function bfConfirm(opts) {
  opts = opts || {};
  const m = document.getElementById("bfConfirmModal");
  if (!m) return Promise.resolve(confirm(opts.message || "¿Confirmar?"));
  document.getElementById("bfConfTitle").textContent = opts.title || "Confirmar acción";
  document.getElementById("bfConfMsg").textContent = opts.message || "";
  const okBtn = document.getElementById("bfConfOk");
  okBtn.textContent = opts.okText || "Confirmar";
  okBtn.style.background = opts.danger ? "#991b1b" : "var(--accent)";
  okBtn.style.borderColor = opts.danger ? "#991b1b" : "var(--accent)";
  m.classList.add("open");
  return new Promise(res => { _bfConfResolver = res; });
}
function resolveBfConfirm(val) {
  document.getElementById("bfConfirmModal")?.classList.remove("open");
  if (_bfConfResolver) { const r = _bfConfResolver; _bfConfResolver = null; r(Boolean(val)); }
}

function copySafe(txt, btn, okLabel = "Copiado") {
  const done = () => {
    showToast(okLabel || "Copiado");
    if (!btn) return;
    if (!btn.dataset.orig) btn.dataset.orig = btn.innerHTML;
    btn.textContent = okLabel;
    clearTimeout(btn._ct);
    btn._ct = setTimeout(() => { btn.innerHTML = btn.dataset.orig; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done).catch(() => fallbackCopy(txt, done));
  } else {
    fallbackCopy(txt, done);
  }
}

function fallbackCopy(txt, cb) {
  try {
    const ta = document.createElement("textarea");
    ta.value = txt; ta.style.position = "fixed"; ta.style.left = "-9999px";
    document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
    if (cb) cb();
  } catch(e) {}
}

// WebView detection handled centrally by bivec-download.js (no duplicate override)

function pickPill(groupId, btn) {
  document.querySelectorAll(`#${groupId} .pill-btn`).forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}
function pickPurpose(btn) {
  pickPill("purposePills", btn);
}
function syncGrpAdvLabel() {
  const chk = document.getElementById("chkGroupShowRes");
  const sum = document.getElementById("grpAdvSum");
  const note = document.getElementById("grpShowResNote");
  const on = Boolean(chk && chk.checked);
  if (sum) sum.textContent = on ? "Opciones avanzadas (participantes verán resultados)" : "Opciones avanzadas";
  if (note) note.style.color = on ? "#92400e" : "var(--muted)";
}
function pickVisibility(btn) {
  pickPill("showResPills", btn);
  const box = document.getElementById("visPreviewBox");
  if (!box) return;
  if (btn.dataset.val === "0") {
    box.innerHTML = "<strong>Lo que verá al terminar:</strong> ✓ Evaluación completada. Tus respuestas fueron enviadas a tu evaluador (sin mostrar puntajes).";
  } else {
    box.innerHTML = "<strong>Lo que verá al terminar:</strong> Su perfil de 5 factores, 30 facetas y opción de descargar su informe orientativo.";
  }
}
function getPillVal(groupId, fallback) {
  const a = document.querySelector(`#${groupId} .pill-btn.active`);
  return a ? a.dataset.val : fallback;
}

const API_BASE = "https://api.somosbivec.com";
const URL_PARAMS = new URLSearchParams(window.location.search);
const STUDY_CODE = (URL_PARAMS.get("estudio") || "").trim().toUpperCase();
const PANEL_CODE = (URL_PARAMS.get("panel") || "").trim().toUpperCase();
const URL_PID = (URL_PARAMS.get("pid") || "").trim().slice(0, 28);
const URL_TAB = (URL_PARAMS.get("tab") || "").trim().toLowerCase();
const URL_PROTO = parseInt(URL_PARAMS.get("proto") || "0", 10) || 0;
const _loadedScripts = {};
function loadScriptOnce(url) {
  if (_loadedScripts[url]) return _loadedScripts[url];
  _loadedScripts[url] = new Promise((resolve, reject) => {
    let settled = false;
    const s = document.createElement("script");
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { s.remove(); } catch(_) {}
      delete _loadedScripts[url];
      reject(new Error("Tiempo de espera agotado al cargar módulo externo (15 s). Reintenta."));
    }, 15000);
    const _sri = {"https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js":"sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz","https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js":"sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3","https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js":"sha384-voAWf+DQNBx+Eya8tGEw2DHSo8aPM0bTyJhi+ZbLLfV6HzrvPV/UqIvc3+ULj7bS","https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js":"sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG","https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js":"sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y","https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js":"sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"};
    s.src = url; if (_sri[url]) { s.integrity = _sri[url]; s.crossOrigin = "anonymous"; } s.async = true;
    s.onload = () => { if (settled) return; settled = true; clearTimeout(timer); resolve(); };
    s.onerror = () => { if (settled) return; settled = true; clearTimeout(timer); try { s.remove(); } catch(_) {} delete _loadedScripts[url]; reject(new Error("No se pudo cargar un módulo externo. Verifica tu conexión.")); };
    document.head.appendChild(s);
  });
  return _loadedScripts[url];
}
async function ensurePdfLibs(needViewer) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    await loadScriptOnce("https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js");
  }
  if (!window.jspdf?.jsPDF?.API?.autoTable) {
    await loadScriptOnce("https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.2/dist/jspdf.plugin.autotable.min.js");
  }
  if (needViewer && typeof pdfjsLib === "undefined") {
    await loadScriptOnce("/shared/bivec-pdfjs.js?v=20261231v467"); await window.BivecLoadPdfJs();
  }
}
async function ensureBatteryZipLib() {
  if (!window.BivecBatteryZip) {
    await loadScriptOnce("../shared/bivec-battery-zip.js?v=20261231v455");
  }
}
async function ensureExcelLib() {
  if (typeof ExcelJS === "undefined") {
    await loadScriptOnce("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js");
  }
}
function cleanBasePath() {
  return window.location.origin + window.location.pathname.replace(/index\.html$/i, "");
}
function fmtDur(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  if (!s) return "--";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60), r = s % 60;
  return `${m}m ${String(r).padStart(2, "0")}s`;
}
function fmtDateTime(unixSec) {
  if (!unixSec) return "";
  const d = new Date(unixSec * 1000);
  if (isNaN(d.getTime())) return "";
  const hm = d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", hour12: false });
  const dm = d.toLocaleDateString("es", { day: "2-digit", month: "short" });
  return `${dm} · ${hm}`;
}

const DIRECT_MODE = URL_PARAMS.get("directo") === "1";
const QUIZ_STORE = localStorage;
const K_TTL_TS = STUDY_CODE ? `bfes_ttl_${STUDY_CODE}` : "bfes_ttl_open";
let STUDY_META = { found: false, title: STUDY_CODE, institution: "", purpose: "tesis", show_results: false, is_open: true };
const K_DONE = STUDY_CODE ? `bfes_done_${STUDY_CODE}` : "";
let SAVED_DONE = null;
if (K_DONE) {
  try { localStorage.removeItem(K_DONE); } catch(e) {}
  try { SAVED_DONE = JSON.parse(sessionStorage.getItem(K_DONE) || "null"); } catch(e) {}
}

let PANEL_KEY = "";
if (!STUDY_CODE) {
  try {
    const _st = localStorage.getItem("bivec:session") || "";
    if (_st) {
      fetch(`${API_BASE}/api/me`, { headers: { "Authorization": `Bearer ${_st}` } })
        .then(r => r.ok ? r.json() : null)
        .then(me => {
          const _aw = me && me.ok && (me.active_workspace || (me.workspaces && me.workspaces[0]));
          if (_aw) {
            const _rd = _aw.report_defaults || {};
            try {
              localStorage.setItem("bivec:report_defaults", JSON.stringify({
                plan: _aw.plan || "free",
                logo: _aw.report_logo || _rd.logo || "",
                evaluator: _rd.evaluator || "",
                clinic: _rd.clinic || "",
                includeSig: Boolean(_rd.includeSig)
              }));
            } catch(e) {}
          }
        }).catch(() => {});
    }
  } catch(e) {}
}

if (PANEL_CODE) {
  const hashMatch = (window.location.hash || "").match(/key=([^&]+)/);
  if (hashMatch && hashMatch[1]) {
    PANEL_KEY = decodeURIComponent(hashMatch[1]);
    try { sessionStorage.setItem(`bfes_key_${PANEL_CODE}`, PANEL_KEY); } catch(e) {}
    try { history.replaceState(null, "", `${window.location.pathname}?panel=${encodeURIComponent(PANEL_CODE)}`); } catch(e) {}
  } else {
    try { PANEL_KEY = sessionStorage.getItem(`bfes_key_${PANEL_CODE}`) || localStorage.getItem("bivec:session") || ""; } catch(e) {}
  }
}

if (STUDY_CODE) {
  // Modo túnel para participante invitado (limpio, sin controles de evaluador ni códigos técnicos)
  const isIndStudy = /^IND-/i.test(STUDY_CODE);
  const hsb = document.getElementById("headerSuiteBtn");
  if (hsb) hsb.style.display = "none";
  const hml = document.getElementById("headerManualLink");
  if (hml) hml.style.display = "none";
  const hbl = document.getElementById("headerBrandLink");
  if (hbl) {
    hbl.removeAttribute("href");
    hbl.style.pointerEvents = "none";
    hbl.innerHTML = `Big Five<span class="b-sub">· BF-ES</span>`;
  }
  document.querySelectorAll(".h-pub-link").forEach(a => a.style.display = "none");
  const b = document.getElementById("studyBadge");
  if (b) b.style.display = "none";
  const oneBtn = document.getElementById("btnOneToggle");
  if (oneBtn) oneBtn.style.display = "none";
  const grpBtn = document.getElementById("btnGroupToggle");
  if (grpBtn) grpBtn.style.display = "none";
  const sFoot = document.getElementById("startFoot");
  if (sFoot) sFoot.style.display = "none";
  const eye = document.getElementById("inviteEyebrow");
  if (eye) { eye.textContent = "Evaluación Big Five (BF-ES)"; eye.style.display = "inline-block"; }
  document.getElementById("startTitle").textContent = "Te invitamos a participar";
  document.getElementById("startSub").textContent = `Tómate unos segundos para leer cada frase con calma; no hay respuestas correctas ni incorrectas.`;
  const pidWrap = document.getElementById("invitePidWrap");
  const pidInputEl = document.getElementById("invitePidInput");
  const pidFixedEl = document.getElementById("invitePidFixedBadge");
  if (isIndStudy) {
    if (pidWrap) pidWrap.style.display = "none";
    if (pidInputEl && URL_PID) pidInputEl.value = URL_PID;
  } else if (URL_PID) {
    if (pidWrap) pidWrap.style.display = "block";
    if (pidInputEl) { pidInputEl.value = URL_PID; pidInputEl.style.display = "none"; }
    const pidLbl = pidWrap ? pidWrap.querySelector("label") : null;
    if (pidLbl) pidLbl.style.display = "none";
    if (pidFixedEl) { pidFixedEl.style.display = "block"; pidFixedEl.innerHTML = `Tu código para esta evaluación: <strong>${esc(URL_PID)}</strong>`; }
  } else {
    if (pidWrap) pidWrap.style.display = "block";
  }
  const owFields = document.getElementById("openWebFields");
  if (owFields) owFields.style.display = "none";
  const pw = document.getElementById("practiceWrap");
  if (pw) pw.style.display = "none";
  document.getElementById("btnFinishPrimary").textContent = "Finalizar y enviar respuestas";
  const skipBtn = document.getElementById("btnFinishSkip");
  if (skipBtn) skipBtn.style.display = "none";
  syncCustomSel("fScope", "Académico / Investigación");

  const revealInvite = () => {
    if (!DIRECT_MODE && !SAVED_DONE && document.body.classList.contains("boot-hide")) {
      document.body.classList.remove("boot-hide");
      const bl = document.getElementById("bootLoader"); if (bl) bl.style.display = "none";
    }
  };
  const inviteTimer = setTimeout(revealInvite, 500);

  fetch(`${API_BASE}/api/studies/${encodeURIComponent(STUDY_CODE)}/meta`)
    .then(r => r.ok ? r.json() : null)
    .then(meta => {
      if (meta && meta.found) {
        STUDY_META = meta;
        const pwNow = document.getElementById("practiceWrap");
        if (pwNow) pwNow.style.display = meta.norm_opt_in ? "flex" : "none";
        document.getElementById("startTitle").textContent = meta.title || STUDY_CODE;
        document.getElementById("startSub").textContent =
          `Te invitamos a participar en esta evaluación${meta.institution ? " (" + meta.institution + ")" : ""}. Tómate unos segundos para leer cada afirmación con honestidad; tus respuestas son anónimas y no hay respuestas correctas ni incorrectas.`;
        const clt = document.getElementById("consentLegalTxt");
        if (clt && window.BivecConsent) {
          clt.textContent = window.BivecConsent.buildShortSummary({
            jurisdiction: meta.jurisdiction || "INT",
            purpose: meta.purpose || "investigacion",
            institution: meta.institution || ""
          });
        }
        try {
          const rawC = sessionStorage.getItem("bivec:bat_cons_" + STUDY_CODE);
          if (rawC) {
            const pc = JSON.parse(rawC);
            if (pc && pc.ts && (Date.now() - Number(pc.at || 0)) < 3600000) {
              const chk = document.getElementById("chkConsent");
              if (chk) chk.checked = true;
              consentVer = pc.ver || (window.BivecConsent ? window.BivecConsent.getConsentVersion(meta.jurisdiction || "INT") : "2.0-INT");
              consentTs = pc.ts;
              if (clt) clt.textContent = "Consentimiento ya aceptado en la Parte 1 de esta evaluación (se mantiene vigente en esta sesión).";
            }
          }
        } catch (e) {}
        if (!meta.is_open && !SAVED_DONE) {
          const box = document.getElementById("studyMetaBanner");
          box.style.display = "block";
          box.style.background = "#fffbeb"; box.style.color = "#92400e";
          box.innerHTML = `<strong>Este estudio ya cerró su recolección (${esc(meta.code)}).</strong> Si crees que es un error, contacta a quien te envió el enlace.`;
          document.getElementById("btnStart").disabled = true;
        }
      }
      clearTimeout(inviteTimer);
      revealInvite();
    }).catch(() => { clearTimeout(inviteTimer); revealInvite(); });
} else {
  const _cb = document.getElementById("consentBox");
  if (_cb) _cb.style.display = "flex";
  const _opn = document.getElementById("openPrivNote");
  if (_opn) _opn.style.display = "none";
}

const K_ANS = `bfes_answers_v15_${STUDY_CODE || "open"}`;
const K_SEC = `bfes_elapsed_v15_${STUDY_CODE || "open"}`;
const K_RTS = `bfes_rts_v15_${STUDY_CODE || "open"}`;
const K_PD  = `bfes_pd_v15_${STUDY_CODE || "open"}`;
const K_SUB = `bfes_subid_v15_${STUDY_CODE || "open"}`;
const K_CON = `bfes_consent_v15_${STUDY_CODE || "open"}`;
let bfGeoCountry = "";
let bfCountryTouched = false;
let bfCountrySource = "declined";
let bfInputMode = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ? "touch" : "mouse";
let pendingAdvanceAfterSpeed = false;
function syncBfHfConsent() {
  const cb = document.getElementById("fAnonNorms");
  const w = document.getElementById("bfHfConsentWrap");
  const hf = document.getElementById("fConsentHf");
  if (!w) return;
  const show = Boolean(cb && cb.checked);
  w.style.display = show ? "flex" : "none";
  if (!show && hf) hf.checked = false;
}
(function wireInputModalityBf() {
  let sawKey = false, sawPtr = "";
  const upd = () => {
    if (sawKey && sawPtr) bfInputMode = "mixed";
    else if (sawKey) bfInputMode = "keyboard";
    else if (sawPtr) bfInputMode = sawPtr;
  };
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("view-quiz")?.style.display !== "none" && /^[1-5]$/.test(e.key)) { sawKey = true; upd(); }
  }, { passive: true });
  document.addEventListener("pointerdown", (e) => {
    if (document.getElementById("view-quiz")?.style.display !== "none") {
      sawPtr = (e.pointerType === "touch" || e.pointerType === "pen") ? "touch" : "mouse";
      upd();
    }
  }, { passive: true });
})();
fetch(`${API_BASE}/api/geo`).then(r => r.ok ? r.json() : null).then(d => {
  let savedJur = "";
  try { savedJur = (localStorage.getItem("bivec:jurisdiction") || "").trim().toUpperCase(); } catch(e) {}
  if (savedJur && /^[A-Z]{2}$/.test(savedJur)) {
    bfGeoCountry = savedJur;
    const cs0 = document.getElementById("fCountry");
    if (cs0 && !bfCountryTouched && cs0.querySelector(`option[value="${savedJur}"]`)) {
      cs0.value = savedJur;
      bfCountrySource = "saved_pref";
      return;
    }
  }
  if (d && d.country_iso && /^[A-Z]{2}$/.test(d.country_iso)) {
    bfGeoCountry = d.country_iso;
    const cs = document.getElementById("fCountry");
    if (cs && !bfCountryTouched && cs.querySelector(`option[value="${bfGeoCountry}"]`)) {
      cs.value = bfGeoCountry;
      bfCountrySource = "ip_geo";
    }
  }
}).catch(() => {});
function toggleOptPillBf(groupId, btn) {
  const was = btn.classList.contains("active");
  document.querySelectorAll(`#${groupId} .pill-btn`).forEach(b => b.classList.remove("active"));
  if (!was) btn.classList.add("active");
}
function toggleCtxTagBf(btn) {
  const val = btn.dataset.val;
  if (val === "ninguno") {
    const was = btn.classList.contains("active");
    document.querySelectorAll("#ctxTagsPills .pill-btn").forEach(b => b.classList.remove("active"));
    if (!was) btn.classList.add("active");
    return;
  }
  const ning = document.querySelector("#ctxTagsPills .pill-btn[data-val='ninguno']");
  if (ning) ning.classList.remove("active");
  if (btn.classList.contains("active")) btn.classList.remove("active");
  else {
    if (document.querySelectorAll("#ctxTagsPills .pill-btn.active").length >= 3) { showToast("Puedes elegir hasta 3 etiquetas de contexto."); return; }
    btn.classList.add("active");
  }
}
function getBivecBatterySid() {
  try {
    const raw = JSON.parse(localStorage.getItem("bivec:battery_sid_v1") || "null");
    if (raw && raw.id && (Date.now() - Number(raw.ts || 0)) < 86400000) return raw.id;
    const id = "bs_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem("bivec:battery_sid_v1", JSON.stringify({ id, ts: Date.now() }));
    return id;
  } catch (e) { return null; }
}
function buildBfParadataPayload(useStd) {
  const pgiRaw = Number(getPillVal("pgiPills", "0"));
  const pgiS = (Number.isInteger(pgiRaw) && pgiRaw >= 1 && pgiRaw <= 5) ? pgiRaw : null;
  const eduLevel = getPillVal("eduPills", "");
  const ctxTags = [...document.querySelectorAll("#ctxTagsPills .pill-btn.active")].map(b => b.dataset.val).filter(Boolean).slice(0, 3);
  const hasItems = itemPd.some(Boolean);
  if (!hasItems && pgiS === null && !ctxTags.length && !eduLevel) return undefined;
  const w = window.innerWidth || 1024;
  return {
    unit: "q50",
    items: hasItems ? itemPd.map((p, i) => p
      ? [p.rf, p.rc, p.rev, p.fv, p.pos, p.blur, p.idle]
      : [Math.max(0, Math.min(12000, Math.round((itemRts[i] || 0) / 50))), Math.max(0, Math.min(12000, Math.round((itemRts[i] || 0) / 50))), 0, answers[i] || 0, i + 1, 0, 0]) : [],
    pgi_s: pgiS,
    context_tags: ctxTags,
    meta: {
      hour_local: new Date().getHours(),
      device_type: w <= 640 ? "mobile" : (w <= 1024 ? "tablet" : "desktop"),
      input_mode: bfInputMode,
      country_source: bfCountrySource,
      education_level: eduLevel || undefined,
      nudge_count: speedNudgeCount || 0
    }
  };
}
let consentTs = null;
let consentVer = "";

function onConsentChange(el) {
  document.getElementById("consentBox").classList.remove("need");
  if (el.checked) {
    consentTs = Math.floor(Date.now() / 1000);
    const jur = (STUDY_META && STUDY_META.jurisdiction) || "INT";
    consentVer = window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : `2.0-${jur}`;
    const cbNorm = document.getElementById("fAnonNorms");
    const isMinorStudy = Boolean(STUDY_META && /educa/i.test(STUDY_META.purpose || ""));
    if (cbNorm && !cbNorm.dataset.userTouched) {
      // Autoevaluación individual: estrictamente opt-in (desmarcado por defecto).
      cbNorm.checked = !isMinorStudy && Boolean(STUDY_CODE && STUDY_META && STUDY_META.norm_opt_in);
    }
  }
}
function openStudyConsentSheet() {
  if (window.BivecConsent) {
    const st = STUDY_META || {};
    window.BivecConsent.openFullSheet({
      title: st.title || "Consentimiento informado · Test Big Five (BF-ES)",
      institution: st.institution || "",
      purpose: st.purpose || "investigacion",
      jurisdiction: st.jurisdiction || "INT",
      instrument_id: "bf-es-1.3",
      partner_instrument_id: st.next_instrument_id || "",
      ceish_ref: st.ceish_ref || "",
      ethics_contact: st.ethics_contact || "",
      is_clinical: /phq|gad/i.test(String(st.next_instrument_id || ""))
    });
    return;
  }
  document.getElementById("ethicModal")?.classList.add("open");
}
// Shared-PC safety: never persist consent across distinct participants; clear any legacy cached flag
try { localStorage.removeItem(K_CON); } catch(e) {}
let answers = new Array(120).fill(null);
let itemRts = new Array(120).fill(null);
let itemPd = new Array(120).fill(null); // Day-1 silent 0-PII 50ms-quantized paradata
let curItemBlurs = 0;
let itemActiveMs = 0;
let hydratedRtStats = null;
let elapsedSec = 0, startTs = null, qShownAt = null, idx = 0, advanceTimer = null, isAdvancing = false;
let lastReportData = null;
let currentProtoId = null;
let viewingFromPanel = false;
let submittedSignature = null;
let lastCreatedStudy = null;
let submissionId = "";
let isCreatingStudy = false;

try {
  if (K_TTL_TS) {
    const savedAt = parseInt(localStorage.getItem(K_TTL_TS) || "0", 10) || 0;
    if (savedAt && (Date.now() - savedAt) > 86400000) {
      try { localStorage.removeItem(K_ANS); localStorage.removeItem(K_RTS); localStorage.removeItem(K_SEC); localStorage.removeItem(K_PD); localStorage.removeItem(K_SUB); localStorage.removeItem(K_TTL_TS); } catch(_) {}
    } else if (savedAt) {
      try { localStorage.setItem(K_TTL_TS, String(Date.now())); } catch(_) {}
    }
  }
  const s = JSON.parse(QUIZ_STORE.getItem(K_ANS) || "null");
  if (Array.isArray(s) && s.length === 120) answers = s;
  const sr = JSON.parse(QUIZ_STORE.getItem(K_RTS) || "null");
  if (Array.isArray(sr) && sr.length === 120) itemRts = sr;
  const spd = JSON.parse(QUIZ_STORE.getItem(K_PD) || "null");
  if (Array.isArray(spd) && spd.length === 120) itemPd = spd;
  elapsedSec = parseInt(QUIZ_STORE.getItem(K_SEC) || "0", 10) || 0;
  submissionId = QUIZ_STORE.getItem(K_SUB) || "";
  if (!submissionId) {
    submissionId = (crypto.randomUUID ? crypto.randomUUID() : `sub-${Date.now()}-${Math.random().toString(36).slice(2,9)}`);
    QUIZ_STORE.setItem(K_SUB, submissionId);
  }
} catch(e) {}

function pauseActiveTiming() {
  saveClock();
  if (qShownAt) {
    const seg = Math.max(0, Date.now() - qShownAt);
    itemActiveMs = Math.min(60000, itemActiveMs + seg);
    if (document.hidden && document.getElementById("view-quiz")?.style.display === "block") {
      curItemBlurs = Math.min(15, curItemBlurs + 1);
    }
    qShownAt = null;
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { pauseActiveTiming(); }
  else if (document.getElementById("view-quiz").style.display === "block") { startTs = Date.now(); qShownAt = Date.now(); }
});
window.addEventListener("pagehide", () => { pauseActiveTiming(); });
document.addEventListener("click", e => {
  if (!e.target.closest(".help-wrap")) document.querySelectorAll(".help-wrap.open").forEach(x => x.classList.remove("open"));
});

function computeRtStats() {
  if (hydratedRtStats) return hydratedRtStats;
  const valid = itemRts.filter(x => typeof x === "number" && x > 0);
  if (!valid.length) return { activeSec: elapsedSec || 0, medianMs: 0, fastPct: 0, fastStreak: 0 };
  const activeSec = Math.round(valid.reduce((s, ms) => s + Math.min(ms, 30000), 0) / 1000);
  const sorted = [...valid].sort((a, b) => a - b);
  const medianMs = sorted[Math.floor(sorted.length / 2)];
  const FAST_MS = 1200;
  const fastPct = Math.round((valid.filter(x => x < FAST_MS).length / valid.length) * 100);
  let fastStreak = 0, cur = 0;
  for (const ms of itemRts) {
    if (typeof ms === "number" && ms > 0 && ms < FAST_MS) { cur++; if (cur > fastStreak) fastStreak = cur; }
    else cur = 0;
  }
  return { activeSec, medianMs, fastPct, fastStreak };
}

// Protección contra recarga accidental o botón Atrás de Android a mitad del test
window.addEventListener("beforeunload", e => {
  const answered = answers.filter(v => v !== null).length;
  if (document.getElementById("view-quiz").style.display === "block" && answered > 0 && answered < 120) {
    saveClock();
    e.preventDefault();
    e.returnValue = "";
  }
});

let quizHistoryPushed = false;
let pdfModalHistoryPushed = false;
let bfOverlayHistActive = false;
let bfOverlayHistIgnore = false;
function _bfHasNonPdfModal() {
  return ["bfConfirmModal","speedModal","reportSettingsModal","panelSettingsModal","samplePdfModal","ethicModal","fichaModal"]
    .some(id => document.getElementById(id)?.classList.contains("open"));
}
(function initBfModalBackGuard(){
  const ids = ["bfConfirmModal","speedModal","reportSettingsModal","panelSettingsModal","samplePdfModal","ethicModal","fichaModal"];
  const obs = new MutationObserver(() => {
    const anyOpen = _bfHasNonPdfModal();
    if (anyOpen && !bfOverlayHistActive) {
      try { history.pushState({ bfesOverlay: true }, ""); bfOverlayHistActive = true; } catch(e) {}
    } else if (!anyOpen && bfOverlayHistActive) {
      bfOverlayHistActive = false;
      if (history.state && history.state.bfesOverlay) {
        bfOverlayHistIgnore = true;
        try { history.back(); } catch(e) { bfOverlayHistIgnore = false; }
      }
    }
  });
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) obs.observe(el, { attributes: true, attributeFilter: ["class"] });
  });
})();
window.addEventListener("popstate", (ev) => {
  if (window.BivecPaywall && typeof window.BivecPaywall.isOpen === "function" && window.BivecPaywall.isOpen()) {
    window.BivecPaywall.close(true);
    return;
  }
  if (bfOverlayHistIgnore) { bfOverlayHistIgnore = false; ev.stopImmediatePropagation(); return; }
  if (document.getElementById("pdfModal").classList.contains("open")) {
    if (history.state && history.state.pdfModal) return;
    closePdfPreview(true);
    return;
  }
  const modalOrder = ["bfConfirmModal","speedModal","reportSettingsModal","panelSettingsModal","samplePdfModal","ethicModal","fichaModal"];
  for (const id of modalOrder) {
    const el = document.getElementById(id);
    if (el && el.classList.contains("open")) {
      bfOverlayHistActive = false;
      el.classList.remove("open");
      if (id === "bfConfirmModal" && typeof _bfConfResolver === "function") {
        const r = _bfConfResolver; _bfConfResolver = null; r(false);
      }
      if (_bfHasNonPdfModal()) {
        try { history.pushState({ bfesOverlay: true }, ""); bfOverlayHistActive = true; } catch(e) {}
      }
      return;
    }
  }
  if (document.getElementById("view-quiz").style.display === "block") {
    if (idx > 0) {
      goBack();
      try { history.pushState({ bfesQuiz: true }, ""); } catch(e) {}
    } else {
      pauseQuiz(true);
    }
    return;
  }
  if (document.getElementById("view-finish")?.style.display === "block") {
    idx = 119;
    show("view-quiz");
    renderQuestion();
    try { history.pushState({ bfesQuiz: true }, ""); } catch(e) {}
    return;
  }
  if (document.getElementById("view-report")?.style.display === "block" && viewingFromPanel && PANEL_CODE) {
    viewingFromPanel = false;
    show("view-panel");
  }
});

// Navegación con gesto táctil en celular (deslizar a la derecha = pregunta anterior, protegido contra multi-touch)
let touchStartX = 0, touchStartY = 0, touchTracking = false;
const quizSectionEl = document.getElementById("view-quiz");
if (quizSectionEl) {
  quizSectionEl.addEventListener("touchstart", e => {
    const x0 = e.touches.length === 1 ? e.touches[0].clientX : -1;
    // Ignore edge touches (<28px from screen edges) so iOS/Android native Back swipe is never hijacked
    if (e.touches.length === 1 && x0 >= 28 && x0 <= window.innerWidth - 28) {
      touchTracking = true; touchStartX = x0; touchStartY = e.touches[0].clientY;
    } else { touchTracking = false; }
  }, { passive: true });
  quizSectionEl.addEventListener("touchcancel", () => { touchTracking = false; }, { passive: true });
  quizSectionEl.addEventListener("touchend", e => {
    if (!touchTracking || e.changedTouches.length !== 1) { touchTracking = false; return; }
    touchTracking = false;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
    if (dx > 65 && dy < 55 && idx > 0) goBack();
  }, { passive: true });
}

function getReportDefaultsLocal() {
  try { return JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch(e) { return {}; }
}

function hydrateFinishDefaults() {
  if (STUDY_CODE || viewingFromPanel) return;
  const rd = getReportDefaultsLocal();
  const ev = document.getElementById("fEvaluator");
  const cl = document.getElementById("fClinic");
  const sg = document.getElementById("fIncludeSig");
  if (ev && !ev.value.trim() && rd.evaluator) ev.value = rd.evaluator;
  if (cl && !cl.value.trim() && rd.clinic) cl.value = rd.clinic;
  if (sg && typeof rd.includeSig === "boolean") sg.checked = rd.includeSig;
}

function show(id) {
  document.body.classList.remove("boot-hide");
  document.body.classList.toggle("report-mode", id === "view-report");
  document.body.classList.toggle("quiz-mode", id === "view-quiz");
  const bl = document.getElementById("bootLoader");
  if (bl) bl.style.display = "none";
  ["view-start","view-quiz","view-finish","view-thanks","view-report","view-panel"].forEach(v => {
    const el = document.getElementById(v);
    if (el) el.style.display = (v === id) ? "block" : "none";
  });
  if (id === "view-finish") hydrateFinishDefaults();
  if (id === "view-quiz" && !quizHistoryPushed) {
    try { history.pushState({ bfesQuiz: true }, ""); quizHistoryPushed = true; } catch(e) {}
  }
  if (id !== "view-quiz") document.getElementById("headerCounter").textContent = "";
  if (typeof syncThemeColorMeta === "function") syncThemeColorMeta();
}

function toggleGroupPanel() {
  document.getElementById("groupPanel").classList.toggle("open");
}

const K_LAST_STUDY = "bfes_last_study_v1";
const K_GUEST_LIST = "bfes_guest_studies_v1";
const SUITE_URL_BASE = `${location.origin}/app/`;

function getGuestStudies() {
  try {
    const arr = JSON.parse(localStorage.getItem(K_GUEST_LIST) || "[]");
    const list = Array.isArray(arr) ? arr : [];
    const leg = JSON.parse(localStorage.getItem(K_LAST_STUDY) || "null");
    if (leg && leg.code && leg.adminKey && !list.some(x => x.code === leg.code)) {
      list.unshift(leg);
      localStorage.setItem(K_GUEST_LIST, JSON.stringify(list.slice(0, 20)));
      localStorage.removeItem(K_LAST_STUDY);
    }
    return list;
  } catch(e) { return []; }
}
function saveGuestStudy(studyObj) {
  try {
    const list = getGuestStudies().filter(x => x.code !== studyObj.code);
    list.unshift(studyObj);
    localStorage.setItem(K_GUEST_LIST, JSON.stringify(list.slice(0, 20)));
  } catch(e) {}
}
function renderGuestStudiesBox() {
  const box = document.getElementById("guestStudiesBox");
  if (!box || STUDY_CODE || PANEL_CODE) return;
  let hasSess = false;
  try { hasSess = Boolean(localStorage.getItem("bivec:session")); } catch(e) {}
  if (hasSess) {
    box.style.display = "none";
    const so = document.getElementById("shareOut");
    if (so && !lastCreatedStudy) so.style.display = "none";
    try { localStorage.removeItem(K_LAST_STUDY); } catch(e) {}
    return;
  }
  const list = getGuestStudies();
  if (!list.length) { box.style.display = "none"; return; }
  box.style.display = "block";
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
      <strong style="color:var(--accent);">Evaluaciones guardadas solo en este navegador</strong>
      <a class="btn btn-sm" style="min-height:36px;padding:0 0.75rem;font-size:0.78rem;" href="${SUITE_URL_BASE}?mode=register">Guardar en mi cuenta</a>
    </div>
    ${list.slice(0, 6).map(s => `
      <div class="guest-row">
        <div><strong>${esc(s.title || s.code)}</strong></div>
        <div class="btn-row">
          <a class="btn btn-ghost btn-sm" style="min-height:36px;padding:0 0.7rem;font-size:0.78rem;" href="${esc(/^(\/|https:\/\/somosbivec\.com\/)/i.test(String(s.panelUrl || "")) ? s.panelUrl : "/app/")}">Abrir panel</a>
          <button class="btn btn-ghost btn-sm" style="min-height:36px;padding:0 0.7rem;font-size:0.78rem;" title="Copia el enlace público para responder" onclick="copySafe('${esc(s.partUrl)}', this, 'Enlace copiado')">Copiar enlace</button>
        </div>
      </div>`).join("")}
  `;
}
function resetQuickCreatePanels() {
  const one = document.getElementById("onePanel");
  const grp = document.getElementById("groupPanel");
  const out = document.getElementById("shareOut");
  if (one) one.classList.remove("open");
  if (grp) grp.classList.remove("open");
  if (out) out.style.display = "none";
  ["oneAliasInput", "oneClinicInput", "groupCodeInput", "groupInstInput"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  ["oneErr", "groupErr"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  const b1 = document.getElementById("btnCreateOne");
  if (b1) { b1.disabled = false; b1.textContent = "Crear enlace"; }
  const b2 = document.getElementById("btnCreateStudy");
  if (b2) { b2.disabled = false; b2.textContent = "Crear grupo y enlace"; }
  isCreatingStudy = false;
}

window.addEventListener("pageshow", (e) => {
  if (!STUDY_CODE && !PANEL_CODE) {
    resetQuickCreatePanels();
    syncStartUI();
  }
});

function renderCreatedStudy(s, isLogged) {
  lastCreatedStudy = s;
  document.getElementById("shareUrlText").textContent = s.partUrl;
  document.getElementById("panelUrlText").textContent = s.panelUrl;
  document.getElementById("openPanelLink").href = s.panelUrl;
  const isInd = /^IND-/i.test(s.code);
  const pubTitle = document.getElementById("sharePublicTitle");
  if (pubTitle) pubTitle.textContent = isInd
    ? "1. Enlace público del test (enviar a la persona evaluada):"
    : "1. Enlace público del test (compartir con el grupo):";
  const directEl = document.getElementById("openDirectLink");
  if (directEl) {
    directEl.style.display = isInd ? "inline-flex" : "none";
    directEl.href = `${s.partUrl}&directo=1`;
  }
  document.getElementById("waPartLink").href = `https://wa.me/?text=${encodeURIComponent(`Hola, te comparto el enlace para completar el Test Big Five (BF-ES · ${s.code}): ${s.partUrl}`)}`;
  document.getElementById("waKeyLink").href = `https://wa.me/?text=${encodeURIComponent(`[AVISO PRIVADO — NO REENVIAR A PARTICIPANTES]\nPanel privado BIVEC BF-ES (${s.code}):\n${s.panelUrl}`)}`;
  const claimEl = document.getElementById("claimSuiteLink");
  const backupEl = document.getElementById("guestKeyBackup");
  const noteEl = document.getElementById("shareSuiteNote");
  if (isLogged) {
    if (claimEl) { claimEl.href = SUITE_URL_BASE; claimEl.textContent = "Ver en Mi cuenta"; }
    if (backupEl) backupEl.style.display = "none";
    if (noteEl) noteEl.textContent = "Guardada automáticamente en tu cuenta. Puedes abrir el panel ahora o verla desde cualquier dispositivo.";
  } else {
    if (claimEl) { claimEl.href = `${SUITE_URL_BASE}?claim=${encodeURIComponent(s.code)}#key=${encodeURIComponent(s.adminKey || "")}`; claimEl.textContent = "Guardar en mi cuenta (gratis)"; }
    if (backupEl) backupEl.style.display = "block";
    if (noteEl) noteEl.textContent = "Guarda esta evaluación en tu cuenta (gratis) para acceder desde cualquier dispositivo sin preocuparte por enlaces largos.";
  }
  document.getElementById("shareOut").style.display = "block";
  renderGuestStudiesBox();
}
function clearSavedStudy() {
  lastCreatedStudy = null;
  document.getElementById("shareOut").style.display = "none";
  document.getElementById("groupCodeInput").value = "";
  document.getElementById("groupInstInput").value = "";
}

function toggleModePanel(mode) {
  const one = document.getElementById("onePanel");
  const grp = document.getElementById("groupPanel");
  if (mode === "one") {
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

async function createQuickSingle() {
  if (isCreatingStudy) return;
  const alias = document.getElementById("oneAliasInput").value.trim().replace(/[^a-zA-Z0-9\-_. ]/g, "").slice(0, 24);
  const clinic = document.getElementById("oneClinicInput").value.trim();
  const hp = document.getElementById("hpField").value;
  const errEl = document.getElementById("oneErr");
  const btn = document.getElementById("btnCreateOne");
  errEl.textContent = "";
  if (alias.length < 2) { errEl.textContent = "Escribe un código o iniciales (ej. PAC-01)."; return; }

  isCreatingStudy = true;
  btn.disabled = true; btn.textContent = "Generando enlace...";
  try {
    let tok = ""; try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
    const headers = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = `Bearer ${tok}`;
    const codeSeed = `IND-${alias.replace(/\s+/g, "-")}`;
    const res = await fetch(`${API_BASE}/api/studies`, {
      method: "POST",
      headers,
      body: JSON.stringify({ code: codeSeed, title: `Evaluación ${alias}`, institution: clinic, purpose: "clinica", show_results: false, jurisdiction: window.BivecConsent ? window.BivecConsent.resolveDefaultJurisdiction() : "INT", website_url: hp })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo generar el enlace.");

    const base = cleanBasePath();
    const partUrl = `${base}?estudio=${encodeURIComponent(data.code)}&pid=${encodeURIComponent(alias)}`;
    const panelUrl = tok ? `${base}?panel=${encodeURIComponent(data.code)}` : `${base}?panel=${encodeURIComponent(data.code)}#key=${encodeURIComponent(data.admin_key)}`;
    const studyObj = { code: data.code, title: data.title, institution: data.institution, partUrl, panelUrl, adminKey: data.admin_key };
    if (!tok) saveGuestStudy(studyObj);
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    resetQuickCreatePanels();
    renderGuestStudiesBox();
    window.location.href = panelUrl;
    return;
  } catch (e) {
    errEl.textContent = e.message || "Error de conexión. Intenta nuevamente.";
  } finally {
    isCreatingStudy = false;
    btn.disabled = false; btn.textContent = "Crear enlace";
  }
}

async function createRealStudy() {
  if (isCreatingStudy) return;
  const raw = document.getElementById("groupCodeInput").value.trim();
  const inst = document.getElementById("groupInstInput").value.trim();
  const purpose = getPillVal("purposePills", "investigacion");
  const show_results = Boolean(document.getElementById("chkGroupShowRes")?.checked);
  const hp = document.getElementById("hpField").value;
  const errEl = document.getElementById("groupErr");
  const btn = document.getElementById("btnCreateStudy");
  errEl.textContent = "";
  if (raw.length < 3) { errEl.textContent = "Escribe un nombre o código de al menos 3 caracteres (ej. Tesis-2026-01)."; return; }

  isCreatingStudy = true;
  btn.disabled = true; btn.textContent = "Creando estudio...";
  try {
    let tok = ""; try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
    const headers = { "Content-Type": "application/json" };
    if (tok) headers["Authorization"] = `Bearer ${tok}`;
    const res = await fetch(`${API_BASE}/api/studies`, {
      method: "POST",
      headers,
      body: JSON.stringify({ code: raw, title: raw, institution: inst, purpose, show_results, jurisdiction: window.BivecConsent ? window.BivecConsent.resolveDefaultJurisdiction() : "INT", website_url: hp })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo crear el estudio.");

    const base = cleanBasePath();
    const partUrl = `${base}?estudio=${encodeURIComponent(data.code)}`;
    const panelUrl = tok ? `${base}?panel=${encodeURIComponent(data.code)}` : `${base}?panel=${encodeURIComponent(data.code)}#key=${encodeURIComponent(data.admin_key)}`;
    const studyObj = { code: data.code, title: data.title, institution: data.institution, partUrl, panelUrl, adminKey: data.admin_key };
    if (!tok) saveGuestStudy(studyObj);
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    resetQuickCreatePanels();
    renderGuestStudiesBox();
    window.location.href = panelUrl;
    return;
  } catch (e) {
    errEl.textContent = e.message || "Error de conexión al crear el estudio. Intenta nuevamente.";
  } finally {
    isCreatingStudy = false;
    btn.disabled = false; btn.textContent = "Crear grupo y enlace";
  }
}

function copyTextValue(elId, btn) {
  copySafe(document.getElementById(elId).textContent, btn, "Copiado");
}

function downloadKeyTxt() {
  if (!lastCreatedStudy) return;
  const s = lastCreatedStudy;
  const txt = [
    "BIVEC OPEN LAB: ACCESO PRIVADO DE ESTUDIO (BF-ES v1.3.0)",
    "========================================================",
    `Código de estudio: ${s.code}`,
    `Título: ${s.title}`,
    s.institution ? `Institución: ${s.institution}` : "",
    "",
    "1. ENLACE PÚBLICO PARA PARTICIPANTES (compartir):",
    s.partUrl,
    "",
    "2. ENLACE PRIVADO DEL PANEL DE RESULTADOS (GUARDAR EN LUGAR SEGURO):",
    s.panelUrl,
    "",
    "Nota de privacidad: Por seguridad (cero PII), BIVEC Open Lab no almacena",
    "tu correo ni puede recuperar esta llave si se extravía."
  ].filter(Boolean).join("\n");
  const blob = new Blob([txt], { type: "text/plain;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `BF-ES_${s.code}_LLAVE_PRIVADA.txt`;
  a.click();
}

function syncStartUI() {
  const n = answers.filter(v => v !== null).length;
  const b1 = document.getElementById("btnStart");
  const b2 = document.getElementById("btnReset");
  const playIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  if (n > 0 && n < 120) { b1.innerHTML = `${playIcon}<span>Continuar (${n} de 120)</span>`; b2.style.display = "inline-flex"; }
  else if (n === 120) { b1.innerHTML = `${playIcon}<span>${STUDY_CODE ? "Finalizar y enviar" : "Ver informe"}</span>`; b2.style.display = "inline-flex"; }
  else { b1.innerHTML = `${playIcon}<span>${STUDY_CODE ? "Iniciar evaluación" : "Empezar el test"}</span>`; b2.style.display = "none"; }
  document.getElementById("topBar").style.width = `${Math.round((n / 120) * 100)}%`;
  const hasSuite = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
  const hsb = document.getElementById("headerSuiteBtn");
  if (hsb && !STUDY_CODE) {
    hsb.href = SUITE_URL_BASE;
    hsb.classList.toggle("signed", hasSuite);
    hsb.innerHTML = hasSuite
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg><span>Mi cuenta</span>`
      : `Iniciar sesión`;
  }
  const sh = document.getElementById("startSavedHint");
  if (sh) {
    if (n > 0) {
      sh.style.display = "block";
      sh.textContent = `Progreso guardado automáticamente en este dispositivo (${n} de 120).`;
    } else if (hasSuite && !STUDY_CODE) {
      sh.style.display = "block";
      sh.innerHTML = `● Sesión activa · Las evaluaciones a 1 persona o grupos se guardarán directo en <a href="${SUITE_URL_BASE}" style="text-decoration:underline;">Mi cuenta</a>.`;
    } else {
      sh.style.display = "none";
      sh.textContent = "";
    }
  }
  renderGuestStudiesBox();
}

function saveClock() {
  if (startTs) {
    elapsedSec += Math.round((Date.now() - startTs) / 1000);
    startTs = null;
    try { QUIZ_STORE.setItem(K_SEC, String(elapsedSec)); } catch(e) {}
  }
}

function startQuiz() {
  const n = answers.filter(v => v !== null).length;
  const chk = document.getElementById("chkConsent");
  if (n === 0 && chk && !chk.checked) {
    const box = document.getElementById("consentBox");
    if (box) { box.classList.add("need"); box.scrollIntoView({ behavior: "smooth", block: "center" }); }
    chk.focus();
    showToast("Marca la casilla de consentimiento informado para empezar.", true);
    return;
  }
  if (!consentTs) {
    consentTs = Math.floor(Date.now() / 1000);
    const jur = (STUDY_META && STUDY_META.jurisdiction) || "INT";
    consentVer = window.BivecConsent ? window.BivecConsent.getConsentVersion(jur) : `2.0-${jur}`;
  }
  if (chk && chk.checked) onConsentChange(chk);
  const nextEmpty = answers.findIndex(v => v === null);
  if (nextEmpty === -1) { show("view-finish"); return; }
  idx = nextEmpty;
  startTs = Date.now();
  show("view-quiz");
  renderQuestion();
}

let cooldownTimer = null;
let fadeTimer = null;
function clearQuizTimers() {
  clearTimeout(advanceTimer);
  clearTimeout(cooldownTimer);
  clearTimeout(fadeTimer);
  isAdvancing = false;
  const sr = document.getElementById("scaleRow");
  if (sr) sr.classList.remove("cooling");
  const qt = document.getElementById("qText");
  if (qt) qt.classList.remove("fading");
}

function pauseQuiz(fromPopState) {
  if (quizHistoryPushed) {
    quizHistoryPushed = false;
    if (!fromPopState && history.state && history.state.bfesQuiz) {
      bfOverlayHistIgnore = true;
      try { history.back(); } catch(e) { bfOverlayHistIgnore = false; }
    }
  }
  clearQuizTimers();
  saveClock(); syncStartUI(); show("view-start");
}

let speedNudgeCount = 0;
let speedLastNudgeIdx = -25;
let speedModalOpen = false;
let speedBtnTimer = null;

async function resetQuiz() {
  const ok = await bfConfirm({
    title: "Empezar de nuevo",
    message: "Se borrarán las respuestas guardadas en este dispositivo para iniciar desde la pregunta 1.",
    okText: "Reiniciar",
    danger: true
  });
  if (!ok) return;
  window._savedSelfStudyCode = null;
  answers = new Array(120).fill(null);
  itemRts = new Array(120).fill(null);
  itemPd = new Array(120).fill(null);
  curItemBlurs = 0; pendingAdvanceAfterSpeed = false;
  itemActiveMs = 0; hydratedRtStats = null;
  speedNudgeCount = 0; speedLastNudgeIdx = -25; speedModalOpen = false;
  elapsedSec = 0; startTs = null; isAdvancing = false; submittedSignature = null;
  consentTs = null; consentVer = "";
  const _chkRst = document.getElementById("chkConsent"); if (_chkRst) _chkRst.checked = false;
  try {
    QUIZ_STORE.removeItem(K_ANS); QUIZ_STORE.removeItem(K_SEC); QUIZ_STORE.removeItem(K_RTS); QUIZ_STORE.removeItem(K_PD); localStorage.removeItem(K_CON);
    submissionId = (crypto.randomUUID ? crypto.randomUUID() : `sub-${Date.now()}-${Math.random().toString(36).slice(2,9)}`);
    QUIZ_STORE.setItem(K_SUB, submissionId);
  } catch(e) {}
  syncStartUI(); show("view-start");
}

function shouldShowSpeedBump(curIdx) {
  if (speedNudgeCount >= 2 || (curIdx - speedLastNudgeIdx) < 20 || curIdx < 5 || curIdx >= 118) return false;
  // 1) 6 ítems seguidos < 950 ms (piso empírico Wood et al., 2017; Conrad et al., 2017)
  let fast6 = true;
  for (let i = curIdx - 5; i <= curIdx; i++) {
    if (typeof itemRts[i] !== "number" || itemRts[i] >= 950) { fast6 = false; break; }
  }
  if (fast6) return true;
  // 2) Straightlining acoplado a velocidad (10 idénticas con mediana < 1600 ms)
  if (curIdx >= 9) {
    const v0 = answers[curIdx];
    let same10 = v0 !== null;
    const rts10 = [];
    for (let i = curIdx - 9; i <= curIdx; i++) {
      if (answers[i] !== v0) { same10 = false; break; }
      if (typeof itemRts[i] === "number") rts10.push(itemRts[i]);
    }
    if (same10 && rts10.length >= 8) {
      rts10.sort((a, b) => a - b);
      const med = rts10[Math.floor(rts10.length / 2)];
      if (med < 1600) return true;
    }
  }
  // 3) Straightlining extremo (14 respuestas idénticas seguidas)
  if (curIdx >= 13) {
    const v0 = answers[curIdx];
    let same14 = v0 !== null;
    for (let i = curIdx - 13; i <= curIdx; i++) {
      if (answers[i] !== v0) { same14 = false; break; }
    }
    if (same14) return true;
  }
  return false;
}

function openSpeedModal() {
  speedModalOpen = true;
  speedNudgeCount++;
  speedLastNudgeIdx = idx;
  saveClock();
  qShownAt = null;
  const body = document.getElementById("speedModalBody");
  const isBlindGroup = Boolean(STUDY_CODE && !(STUDY_META && STUDY_META.show_results));
  if (body) {
    body.textContent = isBlindGroup
      ? "Estás avanzando muy rápido. Leer cada enunciado con calma ayuda a que las respuestas reflejen con precisión cómo eres habitualmente."
      : "Estás avanzando muy rápido. Leer cada enunciado con calma ayuda a que tu perfil refleje mejor cómo eres habitualmente.";
  }
  const btn = document.getElementById("speedModalBtn");
  if (btn) btn.disabled = true;
  document.getElementById("speedModal").classList.add("open");
  clearTimeout(speedBtnTimer);
  speedBtnTimer = setTimeout(() => { if (btn) btn.disabled = false; }, 900);
}

function closeSpeedModal() {
  clearTimeout(speedBtnTimer);
  speedModalOpen = false;
  document.getElementById("speedModal").classList.remove("open");
  startTs = Date.now();
  itemActiveMs = 0;
  isAdvancing = false;
  const sr = document.getElementById("scaleRow");
  if (sr) sr.classList.remove("cooling");
  const qt = document.getElementById("qText");
  if (qt) qt.classList.remove("fading");
  if (pendingAdvanceAfterSpeed) {
    pendingAdvanceAfterSpeed = false;
    if (idx < 119) {
      idx++;
      renderQuestion();
      return;
    } else {
      clearQuizTimers();
      saveClock();
      show("view-finish");
      return;
    }
  }
  qShownAt = Date.now();
}

const K_QTHEME = "bivec:quiz_theme";
let quizGuideDismissed = false;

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
function dismissQuizGuide() {
  quizGuideDismissed = true;
  const g = document.getElementById("qGuide");
  if (g) g.classList.add("is-collapsed");
}
initQuizTheme();

function renderQuestion() {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const answered = answers.filter(v => v !== null).length;
  const blockNum = Math.floor(idx / 30) + 1;
  const inBlock = (idx % 30) + 1;
  document.getElementById("qCounter").textContent = `Bloque ${blockNum} de 4 · Pregunta ${inBlock} de 30`;
  const _remMin = Math.max(1, Math.ceil(((120 - idx - 1) * 7.5) / 60));
  document.getElementById("headerCounter").textContent = `Bloque ${blockNum}/4 · ${inBlock} de 30 · ~${_remMin} min`;
  document.getElementById("qText").textContent = ITEMS[idx]; if (window.BivecAlto) window.BivecAlto(ITEMS);
  const endowedPct = answered <= 0 ? 0 : Math.min(100, Math.round((0.12 + 0.88 * Math.pow(answered / 120, 0.78)) * 100));
  document.getElementById("topBar").style.width = `${endowedPct}%`;
  document.getElementById("btnBack").disabled = (idx === 0);
  const guide = document.getElementById("qGuide");
  if (guide) {
    const gSpan = guide.querySelector("span");
    const isBlockStart = (idx === 30 || idx === 60 || idx === 90);
    if (gSpan) {
      if (idx === 30) gSpan.innerHTML = "<strong>¡Bloque 1 completado!</strong> Ya llevas 1 de 4 bloques. Sigue con tu primera impresión.";
      else if (idx === 60) gSpan.innerHTML = "<strong>¡Mitad del camino!</strong> Ya completaste 2 de 4 bloques, vas muy bien.";
      else if (idx === 90) gSpan.innerHTML = "<strong>¡Último bloque (4 de 4)!</strong> Ya estás en la recta final para ver tu informe.";
      else gSpan.innerHTML = "<strong>Responde según cómo eres habitualmente</strong>, no como te gustaría ser · tu primera impresión suele ser la más precisa.";
    }
    guide.classList.toggle("is-collapsed", quizGuideDismissed); // si se escondiera sola, todo subiría de golpe
  }
  const midHint = document.getElementById("scaleMidHint");
  if (midHint) midHint.classList.toggle("is-hidden", idx >= 3);
  const swHint = document.getElementById("swipeHint");
  if (swHint) swHint.classList.toggle("is-hidden", idx === 0 || idx >= 5);
  document.querySelectorAll(".scale-opt").forEach(opt => {
    const isSel = Number(opt.dataset.v) === answers[idx];
    opt.classList.toggle("is-picked", isSel);
    opt.setAttribute("aria-checked", isSel ? "true" : "false");
    const btn = opt.querySelector(".circle-btn");
    if (btn) btn.classList.toggle("selected", isSel);
    opt.blur();
  });
  itemActiveMs = 0;
  qShownAt = Date.now();
  curItemBlurs = 0;
}

function answer(val) {
  if (isAdvancing || speedModalOpen) return;
  isAdvancing = true;
  clearTimeout(advanceTimer);
  clearTimeout(cooldownTimer);
  clearTimeout(fadeTimer);
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  if (navigator.vibrate) { try { navigator.vibrate(8); } catch(e) {} }
  const delta = qShownAt ? Math.max(0, Date.now() - qShownAt) : 0;
  const segMs = itemActiveMs + delta;
  if (delta > 0 || itemActiveMs > 0) {
    const rt = Math.max(50, Math.min(60000, segMs));
    // Al editar hacia atrás preservamos tiempo previo leído para no falsear ítem rápido
    itemRts[idx] = itemRts[idx] ? Math.min(60000, itemRts[idx] + rt) : rt;
    itemActiveMs = 0;
    try { QUIZ_STORE.setItem(K_RTS, JSON.stringify(itemRts)); } catch(e) {}
  }
  const rtTick = Math.max(1, Math.min(12000, Math.round((itemRts[idx] || segMs || 50) / 50)));
  const idleFlag = segMs >= 30000 ? 1 : 0;
  if (!itemPd[idx]) {
    itemPd[idx] = { rf: rtTick, rc: rtTick, rev: 0, fv: val, pos: idx + 1, blur: curItemBlurs, idle: idleFlag };
  } else {
    if (answers[idx] !== null && answers[idx] !== val) itemPd[idx].rev = Math.min(15, (itemPd[idx].rev || 0) + 1);
    itemPd[idx].rc = Math.max(itemPd[idx].rf, rtTick);
    itemPd[idx].blur = Math.min(15, (itemPd[idx].blur || 0) + curItemBlurs);
    if (idleFlag) itemPd[idx].idle = 1;
  }
  curItemBlurs = 0;
  answers[idx] = val;
  try {
    QUIZ_STORE.setItem(K_ANS, JSON.stringify(answers));
    QUIZ_STORE.setItem(K_PD, JSON.stringify(itemPd));
    if (K_TTL_TS) QUIZ_STORE.setItem(K_TTL_TS, String(Date.now()));
  } catch(e) {}
  document.querySelectorAll(".scale-opt").forEach(opt => {
    const isSel = Number(opt.dataset.v) === val;
    opt.classList.toggle("is-picked", isSel);
    opt.setAttribute("aria-checked", isSel ? "true" : "false");
    const btn = opt.querySelector(".circle-btn");
    if (btn) btn.classList.toggle("selected", isSel);
  });
  const answered = answers.filter(v => v !== null).length;
  const endowedAnsPct = answered <= 0 ? 0 : Math.min(100, Math.round((0.12 + 0.88 * Math.pow(answered / 120, 0.78)) * 100));
  document.getElementById("topBar").style.width = `${endowedAnsPct}%`;

  const triggerSpeed = shouldShowSpeedBump(idx);
  if (triggerSpeed && idx < 119) {
    pendingAdvanceAfterSpeed = true;
    openSpeedModal();
    return;
  }

  // Confirmación táctil limpia sin parpadeo global (300 ms total anti-doble-toque)
  const qt = document.getElementById("qText");
  const sr = document.getElementById("scaleRow");
  if (sr) sr.classList.add("cooling");
  fadeTimer = setTimeout(() => { if (qt) qt.classList.add("fading"); }, 40);

  advanceTimer = setTimeout(() => {
    if (idx < 119) {
      idx++;
      renderQuestion();
      if (qt) qt.classList.remove("fading");
      cooldownTimer = setTimeout(() => {
        isAdvancing = false;
        if (sr) sr.classList.remove("cooling");
      }, 150);
    } else {
      clearQuizTimers();
      saveClock();
      show("view-finish");
    }
  }, 150);
}

function goBack() {
  if (typeof speedModalOpen !== "undefined" && speedModalOpen) return;
  clearQuizTimers();
  if (idx > 0) { idx--; renderQuestion(); }
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closePdfPreview();
    closePanelSettings();
    closeReportSettings();
    resolveBfConfirm(false);
    document.querySelectorAll("details.more-drop[open]").forEach(d => d.open = false);
    document.getElementById("ethicModal").classList.remove("open");
    return;
  }
  if (document.getElementById("view-quiz").style.display !== "block") return;
  if (/^[1-5]$/.test(e.key)) { e.preventDefault(); answer(Number(e.key)); }
  if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); goBack(); }
});

function computeRPers(proc) {
  const odd = [], even = [];
  DOMAINS.forEach(d => d.facets.forEach(f => {
    odd.push(proc[f.items[0] - 1] + proc[f.items[2] - 1]);
    even.push(proc[f.items[1] - 1] + proc[f.items[3] - 1]);
  }));
  const n = odd.length, m1 = odd.reduce((a,b)=>a+b,0)/n, m2 = even.reduce((a,b)=>a+b,0)/n;
  let num = 0, d1 = 0, d2 = 0;
  for (let i = 0; i < n; i++) { const a = odd[i]-m1, b = even[i]-m2; num += a*b; d1 += a*a; d2 += b*b; }
  if (!d1 || !d2) return 0;
  const r = num / Math.sqrt(d1 * d2);
  return (2 * r) / (1 + Math.abs(r));
}

function bandByT(t) {
  if (t < 37.2) return "Muy Bajo";
  if (t < 44.8) return "Bajo";
  if (t <= 55.2) return "Promedio";
  if (t <= 62.8) return "Alto";
  return "Muy Alto";
}

function buildCombinedStyles(domains) {
  const map = Object.fromEntries(domains.map(d => [d.code, d.t]));
  const styles = [];
  if (map.N > 55.2 && map.C > 55.2) styles.push("Estilo de autoexigencia elevada (N↑ × C↑): alto sentido del deber acompañado de sensibilidad tensional; conviene monitorear la sobrecarga.");
  if (map.N < 44.8 && map.C > 55.2) styles.push("Estilo ejecutivo sereno (N↓ × C↑): planificación constante acompañada de estabilidad emocional frente a imprevistos.");
  if (map.E > 55.2 && map.O > 55.2) styles.push("Estilo expresivo-exploratorio (E↑ × O↑): iniciativa social combinada con curiosidad intelectual e interés por experiencias nuevas.");
  if (map.A > 55.2 && map.C > 55.2) styles.push("Estilo colaborativo-estructurado (A↑ × C↑): orientación prosocial sostenida por cumplimiento confiable y constancia.");
  if (map.E < 44.8 && map.O > 55.2) styles.push("Estilo reflexivo-analítico (E↓ × O↑): preferencia por la autonomía y la exploración profunda de ideas desde entornos tranquilos.");
  if (!styles.length) {
    const highs = domains.filter(d => d.t > 55.2).map(d => `${d.name} (${d.band})`);
    const lows = domains.filter(d => d.t < 44.8).map(d => `${d.name} (${d.band})`);
    if (highs.length || lows.length) {
      const parts = [];
      if (highs.length) parts.push(`elevación relativa en ${highs.join(", ")}`);
      if (lows.length) parts.push(`puntuaciones por debajo del promedio normativo en ${lows.join(", ")}`);
      styles.push(`Perfil con diferenciación dimensional: se observa ${parts.join(" y ")}, lo cual debe interpretarse en función del contexto vital, educativo o laboral de la persona evaluada.`);
    } else {
      styles.push("Perfil dimensional balanceado: los cinco factores se ubican dentro del rango promedio normativo, sugiriendo flexibilidad adaptativa según las demandas del entorno.");
    }
  }
  return styles.join(" ");
}

const BAND_TEXT = {
  N: {
    "Muy Alto": "Muy elevada reactividad emocional y sensibilidad al estrés; tendencia marcada a la preocupación anticipatoria o sobrecarga tensional.",
    "Alto": "Reactividad emocional por encima del promedio; mayor sensibilidad ante presiones, exigencias o incertidumbre.",
    "Promedio": "Equilibrio emocional dentro del rango normativo; responde a los desafíos cotidianos con recuperación habitual.",
    "Bajo": "Buena estabilidad emocional, tolerancia al estrés y serenidad frente a situaciones demandantes.",
    "Muy Bajo": "Muy alta estabilidad emocional y calma sostenida; mínima reactividad ante presiones o contratiempos."
  },
  E: {
    "Muy Alto": "Muy marcada energía social, expresividad, búsqueda activa de interacción, liderazgo e intensidad vital.",
    "Alto": "Alta orientación interpersonal, sociabilidad, asertividad y dinamismo en entornos grupales.",
    "Promedio": "Balance funcional entre sociabilidad y autonomía; se adapta a dinámicas grupales e individuales.",
    "Bajo": "Estilo reservado, selectivo y reflexivo; prefiere entornos tranquilos y vínculos profundos sobre multitudes.",
    "Muy Bajo": "Muy alta orientación introspectiva e independiente; recarga energía en espacios solitarios y de baja estimulación."
  },
  O: {
    "Muy Alto": "Muy elevada curiosidad intelectual, imaginación, sensibilidad estética y apertura a ideas o cambios profundos.",
    "Alto": "Alta permeabilidad cognitiva, creatividad y disposición activa a explorar perspectivas nuevas.",
    "Promedio": "Equilibrio entre pensamiento práctico e interés selectivo por la novedad y la exploración intelectual.",
    "Bajo": "Enfoque práctico, concreto y realista; preferencia por métodos probados y rutinas claras.",
    "Muy Bajo": "Marcada orientación pragmática y convencional; prioriza lo tangible, predecible y estructurado sobre lo abstracto."
  },
  A: {
    "Muy Alto": "Muy alta disposición prosocial, empatía, confianza interpersonal, altruismo y orientación a la armonía.",
    "Alto": "Elevada cooperación, trato cordial, consideración por los demás y facilidad para consensuar.",
    "Promedio": "Disposición interpersonal equilibrada; combina cooperación y empatía con límites firmes.",
    "Bajo": "Estilo directo, analítico y competitivo; prioriza la objetividad y el criterio propio sobre el consenso.",
    "Muy Bajo": "Muy marcado escepticismo interpersonal y franqueza directa; prioriza la autonomía y el análisis crítico sobre la complacencia."
  },
  C: {
    "Muy Alto": "Muy elevada autorregulación ejecutiva, meticulosidad, sentido del deber, disciplina y orientación sostenida al logro.",
    "Alto": "Alta organización, planificación confiable, constancia y cautela al tomar decisiones.",
    "Promedio": "Cumplimiento funcional con flexibilidad razonable entre estructura, orden y espontaneidad.",
    "Bajo": "Estilo espontáneo y flexible; suele rendir mejor en tareas dinámicas o con apoyos externos de estructura.",
    "Muy Bajo": "Muy alta espontaneidad y preferencia por la improvisación; baja afinidad por normas rígidas o planificación extensa."
  }
};

function buildDomainNarrative(d, band, facets) {
  const base = (BAND_TEXT[d.code] && BAND_TEXT[d.code][band]) || d.mid;
  const sorted = [...facets].sort((a, b) => b.t - a.t);
  const top = sorted[0], bot = sorted[sorted.length - 1];
  const extras = [];
  if (top.t > 55.2) extras.push(`destacando al alza en ${top.name} (${top.pd}/20)`);
  if (bot.t < 44.8) extras.push(`con perfil más bajo en ${bot.name} (${bot.pd}/20)`);
  return extras.length ? `${base} Internamente se aprecia ${extras.join(" y ")}.` : base;
}

function score(nums, normKey) {
  let maxRun = 1, cur = 1;
  for (let i = 1; i < 120; i++) { if (nums[i] === nums[i-1]) { cur++; if (cur > maxRun) maxRun = cur; } else cur = 1; }
  const mean = nums.reduce((a,b)=>a+b,0)/120;
  const irv = Math.sqrt(nums.reduce((a,b)=>a+Math.pow(b-mean,2),0)/119);
  const proc = nums.map((v, i) => NEG_ITEMS.has(i + 1) ? 6 - v : v);
  const rPers = computeRPers(proc);
  const norm = NORMS[normKey] || NORMS.general;

  const domains = DOMAINS.map(d => {
    const facets = d.facets.map(f => {
      const pd = f.items.reduce((s, it) => s + proc[it - 1], 0);
      const ft = 50 + 10 * ((pd - f.m) / f.sd);
      return { code: f.c, name: f.n, pd, t: ft, band: bandByT(ft) };
    });
    const pd = facets.reduce((s, f) => s + f.pd, 0);
    const [m, sd] = norm[d.code];
    const pomp = ((pd - 24) / 96) * 100;
    const t = 50 + 10 * ((pd - m) / sd);
    const icLow = Math.max(24, pd - 1.96 * d.sem);
    const icHigh = Math.min(120, pd + 1.96 * d.sem);
    const band = bandByT(t);
    const desc = buildDomainNarrative(d, band, facets);
    return { ...d, pd, pomp, t, icLow, icHigh, band, desc, facets };
  });
  const rtSt = computeRtStats();
  const effSec = rtSt.activeSec || elapsedSec || 0;
  const speeding = (effSec > 0 && effSec < 180) || rtSt.fastPct >= 25 || rtSt.fastStreak >= 20;
  const valid = maxRun < 12 && irv >= 0.45 && irv <= 1.95 && rPers >= 0.30 && !speeding;
  return { maxRun, irv, rPers, speeding, effSec, rtFastPct: rtSt.fastPct, rtMedianMs: rtSt.medianMs, valid, normLabel: norm.label, domains, combined: buildCombinedStyles(domains) };
}

function renderReport(useStd, opts = {}) {
  const rDefLoc = (useStd && !STUDY_CODE && !viewingFromPanel) ? getReportDefaultsLocal() : {};
  const normKey = opts.doneMeta?.normKey || (useStd ? "general" : document.getElementById("fNorm").value);
  const pidInvite = document.getElementById("invitePidInput") ? document.getElementById("invitePidInput").value.trim() : "";
  const label = opts.doneMeta?.label || (STUDY_CODE && !viewingFromPanel ? (pidInvite || "Anónimo") : (useStd ? "" : document.getElementById("fName").value.trim()));
  const evaluator = useStd ? (rDefLoc.evaluator || "") : document.getElementById("fEvaluator").value.trim();
  const clinic = useStd ? (rDefLoc.clinic || "") : document.getElementById("fClinic").value.trim();
  const includeSig = useStd ? (typeof rDefLoc.includeSig === "boolean" ? rDefLoc.includeSig : true) : document.getElementById("fIncludeSig").checked;
  const scope = useStd ? (STUDY_CODE ? "Académico / Investigación" : "Autoconocimiento / Orientación") : document.getElementById("fScope").value;
  const ageRaw = !useStd && document.getElementById("fAge") ? parseInt(document.getElementById("fAge").value, 10) : NaN;
  const ageYr = opts.ageYr ?? ((!isNaN(ageRaw) && ageRaw >= 14 && ageRaw <= 99) ? ageRaw : null);
  const pillSex = !useStd ? getPillVal("sexPills", "N") : "N";
  const sexCode = opts.sexCode || (pillSex !== "N" ? pillSex : (normKey === "varones" ? "M" : (normKey === "mujeres" ? "F" : "N")));
  const res = score(answers, normKey);
  if (!viewingFromPanel && res && res.domains) {
    try {
      const tMap = {};
      res.domains.forEach(d => { tMap[d.code] = Math.round(d.t); });
      localStorage.setItem("bivec:bfes_last_result", JSON.stringify({ t: tMap, ts: Date.now() }));
    } catch (e) {}
  }
  const fecha = opts.fecha || new Date().toLocaleDateString("es-EC");
  const dur = res.effSec ? fmtDur(res.effSec) : "No registrada";
  lastReportData = { res, normKey, label: label || "Anónimo", evaluator: evaluator || "Autoadministrado", clinic, includeSig, scope, fecha, dur, ageYr, sexCode };

  const _hasSuite = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
  const _isIndPanel = Boolean(PANEL_CODE && /^IND-/i.test(PANEL_CODE));
  const _hsbRep = document.getElementById("headerSuiteBtn");
  if (_hsbRep && (viewingFromPanel || _hasSuite)) _hsbRep.style.display = "none";

  const _refreshSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
  const _gearSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
  const _shareSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;

  const repBackLeft = viewingFromPanel
    ? (_isIndPanel
        ? (_hasSuite
            ? `<a class="panel-back-link" href="${SUITE_URL_BASE}">← Mis evaluaciones</a>`
            : `<a class="btn btn-sm" style="min-height:36px;" href="${SUITE_URL_BASE}?mode=register&claim=${encodeURIComponent(PANEL_CODE)}#key=${encodeURIComponent(PANEL_KEY)}">Guardar en mi cuenta</a>`)
        : `<button type="button" class="panel-back-link" style="border:none;background:none;font:inherit;cursor:pointer;" onclick="returnToGroupPanel()">← Volver al panel grupal</button>`)
    : (_hasSuite
        ? `<a class="panel-back-link" href="${SUITE_URL_BASE}">← Mi cuenta</a>`
        : `<a class="panel-back-link" href="./">← Inicio</a>`);

  const _cloudSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`;
  const _showSaveAcct = Boolean(!STUDY_CODE && !viewingFromPanel);
  const saveAcctHtml = _showSaveAcct
    ? (window._savedSelfStudyCode
        ? `<a class="save-acct-btn saved" href="?panel=${encodeURIComponent(window._savedSelfStudyCode)}" title="Ver esta evaluación guardada en tu cuenta">✓ En tu cuenta</a>`
        : `<button type="button" id="btnSaveSelfAcct" class="save-acct-btn" title="Guardar este informe en tu cuenta BIVEC gratis" onclick="saveSelfToSuite(this)">${_cloudSvg}<span>Guardar en mi cuenta</span></button>`)
    : "";

  const _pdfSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
  const _xlsSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`;

  const fastRowHtml = res.rtFastPct > 0
    ? `<tr><td>Respuestas aceleradas (&lt; 1,2 s)</td><td>${res.rtFastPct} %</td><td>&lt; 25 %</td><td class="${res.rtFastPct < 25 ? 'badge-ok' : 'badge-warn'}">${res.rtFastPct < 25 ? 'Conforme' : 'Revisar'}</td></tr>`
    : "";
  const heroTitleTxt = label || "Autoevaluación personal";
  const statusRepHtml = res.valid
    ? `<span class="badge-done">● Protocolo consistente</span>`
    : `<button type="button" class="hero-flag-chip" onclick="setReportMainTab('validity')">○ Revisar consistencia ›</button>`;

  window._lastReportRes = res;
  const _cardSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
  const snapRowsHtml = res.domains.map(d => {
    const leftPct = Math.max(4, Math.min(96, ((d.t - 20) / 60) * 100));
    return `
      <div class="snap-row">
        <div class="snap-head">
          <strong>${d.name} <span style="font-weight:400;color:var(--muted);font-size:0.78rem;">(${d.code})</span></strong>
          <span style="font-variant-numeric:tabular-nums;"><strong style="color:var(--accent);">${d.band}</strong> <span style="color:var(--muted);">· T ${d.t.toFixed(0)}</span></span>
        </div>
        <div class="snap-track" title="Banda promedio T 45–55 · Puntuación T = ${d.t.toFixed(1)}"><div class="snap-band"></div><div class="snap-mid"></div><div class="snap-dot" style="left:${leftPct.toFixed(1)}%;"></div></div>
        <div class="snap-poles"><span>${d.poleLo}</span><span>${d.poleHi}</span></div>
      </div>`;
  }).join("");

  const synthRowsHtml = res.domains.map(d => `
    <div class="rep-synth-item">
      <div class="rep-synth-head">
        <strong>${d.name} (${d.code})</strong>
        <span class="rep-band-pill">${d.band} · T ${d.t.toFixed(1)}</span>
      </div>
      <p>${d.desc}</p>
    </div>`).join("");

  let facetsHtml = "";
  res.domains.forEach(d => {
    facetsHtml += `<div class="f-group"><h3>${d.name} (${d.code})</h3>`;
    d.facets.forEach(f => {
      const hi = f.band !== "Promedio" ? "highlight" : "";
      facetsHtml += `<div class="f-line ${hi}"><span>${f.code} ${f.name}</span><span>${f.pd}/20 · ${f.band}</span></div>`;
    });
    facetsHtml += `</div>`;
  });

  const numRowsHtml = res.domains.map(d => `
    <tr>
      <td><strong>${d.name} (${d.code})</strong></td>
      <td style="font-variant-numeric:tabular-nums;">${d.pd} [${d.icLow.toFixed(0)}–${d.icHigh.toFixed(0)}]</td>
      <td style="font-variant-numeric:tabular-nums;">${d.pomp.toFixed(1)} %</td>
      <td style="font-variant-numeric:tabular-nums;"><strong>${d.t.toFixed(1)}</strong></td>
      <td>${d.band}</td>
    </tr>`).join("");

  let html = `
    <div id="syncStatusSlot" class="no-print">${opts.doneMeta?.receipt_code ? `<div class="sync-pill">Respuesta ya registrada en <strong>${esc(STUDY_CODE)}</strong> · Comprobante: <strong>${esc(opts.doneMeta.receipt_code)}</strong></div>` : ""}</div>
    ${(viewingFromPanel && window._bfesProtoBattery && (window._bfesProtoBattery.partner_code || window._bfesProtoBattery.partner_study_code)) ? (() => {
      const bat = window._bfesProtoBattery;
      const pCode = bat.partner_code || bat.partner_study_code;
      const isStage2 = bat.role === "stage2";
      const pMeta = window.BivecPanelPartner ? window.BivecPanelPartner.meta(bat.partner_instrument_id) : null;
      const isPartnerClinical = Boolean(!pMeta || pMeta.family === "phq-gad");
      const pBaseDir = pMeta ? (".." + pMeta.base) : (bat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "../test-orientacion-vocacional/" : (bat.partner_instrument_id === "cbi-19-es-1.0" ? "../test-burnout-cbi/" : "../test-phq-gad-es/"));
      const pTitleLbl = pMeta ? pMeta.short : (bat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "Orientación Vocacional" : (bat.partner_instrument_id === "cbi-19-es-1.0" ? "Burnout CBI-19" : "Depresión / Ansiedad"));
      const partnerUrl = bat.partner_protocol_id
        ? `${pBaseDir}?panel=${encodeURIComponent(pCode)}&proto=${encodeURIComponent(bat.partner_protocol_id)}&tab=responses`
        : `${pBaseDir}?panel=${encodeURIComponent(pCode)}&tab=responses`;
      const hasAlert = isPartnerClinical && Boolean(bat.partner_item9_alert || Number(bat.partner_alert_n || 0) > 0);
      return `
      <div id="repProtoTabsWrap" class="bat-stage-bar no-print">
        <span class="bat-stage-btn active"><span>${isStage2 ? "2" : "1"}. Big Five</span><span class="bat-stage-tag">Viendo</span></span>
        <a class="bat-stage-btn" href="${partnerUrl}"><span>${isStage2 ? "1" : "2"}. ${pTitleLbl}</span>${hasAlert ? `<span class="bat-alert-tag"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.16em;margin-right:4px;" aria-hidden="true"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>Alerta Preg. 9</span>` : `<span class="bat-stage-tag">${bat.partner_protocol_id ? (isStage2 ? "Ver parte 1 ›" : "Ver parte 2 ›") : (/^IND-/i.test(PANEL_CODE || "") ? "Pendiente · Abrir ›" : "Abrir grupo ›")}</span>`}</a>
        ${bat.partner_protocol_id ? `<button type="button" class="btn btn-soft btn-sm" style="margin-left:auto;min-height:34px;font-size:0.76rem;" onclick="downloadCombinedSinglePdfBf(this)">Descargar ambos en 1 PDF</button>` : ""}
        ${/^IND-/i.test(PANEL_CODE || "") ? `<button type="button" class="btn btn-ghost btn-sm" style="min-height:34px;font-size:0.76rem;" onclick="openPanelConsentAnexo()">Consentimiento</button>` : ""}
      </div>`;
    })() : ""}
    ${(STUDY_CODE && !viewingFromPanel && buildBatteryNextUrl(label)) ? `
    <div class="no-print" style="background:#EEF3F9;border:1px solid #bfdbfe;border-radius:12px;padding:0.95rem 1.1rem;margin-bottom:0.95rem;display:flex;justify-content:space-between;align-items:center;gap:0.85rem;flex-wrap:wrap;">
      <div style="flex:1 1 260px;">
        <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#1e3a8a;margin-bottom:0.2rem;">Parte 1 de 2 lista · Continúa al segundo test</div>
        <div style="font-size:0.84rem;color:#1e293b;">Tu primer cuestionario quedó guardado. Ahora responde la segunda parte (1–3 min) con el mismo código.</div>
      </div>
      <a class="btn btn-sm" href="${buildBatteryNextUrl(label)}">Continuar a la parte 2 →</a>
    </div>` : ""}
    <div class="panel-top-bar no-print">
      ${repBackLeft}
      <div class="panel-top-icons">
        ${saveAcctHtml}
        ${viewingFromPanel && currentProtoId ? `<button type="button" class="icon-sq-btn" title="Recargar informe" aria-label="Recargar informe" onclick="refreshParticipantReport(this)">${_refreshSvg}</button>` : ""}
        <button type="button" class="icon-sq-btn" title="Ajustes de informe, firma y baremo" aria-label="Ajustes de informe" onclick="openReportSettings()">${_gearSvg}</button>
      </div>
    </div>

    <div class="rep-card rep-hero">
      <div style="width:100%;">
        <h2 class="rep-h1"><span id="metaEvaluado">${esc(heroTitleTxt)}</span></h2>
        <div class="rep-status-row">
          ${statusRepHtml}
          <span style="font-size:0.77rem;color:var(--muted);">Test Big Five (BF-ES) · ${fecha}</span>
        </div>
        <div class="rep-meta-line">
          Valores de referencia: <strong>${res.normLabel}</strong>${viewingFromPanel || STUDY_CODE ? "" : "<span hidden>"} · Evaluador/a: <strong id="metaEvaluador">${esc(evaluator || "Autoadministrado")}</strong>${viewingFromPanel || STUDY_CODE ? "" : "</span>"}${clinic ? `<span id="metaClinicWrap"> · <strong id="metaClinic">${esc(clinic)}</strong></span>` : `<span id="metaClinicWrap" style="display:none;"> · <strong id="metaClinic"></strong></span>`}
        </div>
        <p style="margin:0.4rem 0 0;font-size:0.75rem;color:var(--muted);line-height:1.45;">Referencia estadística de muestra en línea de conveniencia (N = 2.518 en 15 países hispanohablantes, predominio México y España); no sustituye un baremo probabilístico nacional.</p>
      </div>
      <div class="inf-bar inf-uno no-print">
<button type="button" class="btn btn-primary-act" onclick="abrirInformeEditable()"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg><span>Ver informe</span></button>
<details class="inf-mas"><summary class="btn btn-ghost">Más opciones</summary><div><button type="button" class="btn btn-ghost" onclick="downloadPDF(false)">Hoja técnica (PDF)</button><button type="button" class="btn btn-ghost" onclick="downloadPDF('share')">Compartir PDF</button><button type="button" class="btn btn-ghost" onclick="downloadExcel()">Excel (.xlsx)</button>${(!STUDY_CODE && !viewingFromPanel) ? `<button type="button" class="btn btn-ghost btn-card-share" onclick="shareVisualCard(this)">Compartir tarjeta</button>` : ""}</div></details>
</div>
<p class="inf-pista no-print">El PDF es gratis. Si quieres, lo editas con tu marca.</p>
      ${(viewingFromPanel && _isIndPanel && !(window._bfesProtoBattery && (window._bfesProtoBattery.partner_code || window._bfesProtoBattery.partner_study_code))) ? `
      <div class="no-print" style="margin-top:0.75rem;padding-top:0.75rem;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:0.65rem;flex-wrap:wrap;">
        <span style="font-size:0.78rem;color:var(--muted);"><strong>¿Otro test para esta persona?</strong> Crea un segundo enlace; los dos informes quedan juntos en tu panel.</span>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" style="min-height:34px;font-size:0.77rem;" onclick="openPanelConsentAnexo()">Consentimiento informado</button>
          <button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.77rem;" onclick="attachPhqToIndividualBf(this)">Agregar otro test, gratis</button>
        </div>
      </div>` : ""}
    </div>

    ${(!STUDY_CODE && !viewingFromPanel) ? `<bivec-otros></bivec-otros>` : ""}

    <div class="panel-seg-tabs cols-3 no-print" role="tablist">
      <button type="button" class="panel-seg-btn active" data-rtab="summary" onclick="setReportMainTab('summary')">Resumen</button>
      <button type="button" class="panel-seg-btn" data-rtab="facets" onclick="setReportMainTab('facets')">30 Facetas</button>
      <button type="button" class="panel-seg-btn" data-rtab="validity" onclick="setReportMainTab('validity')">Validez y datos${!res.valid ? '<span class="seg-dot-warn" aria-hidden="true"></span>' : ''}</button>
    </div>

    <div id="repTabSummary">
      <div class="snap-card">
        <div class="card-kicker">
          <strong>Perfil de los 5 factores</strong>
          <span>Banda normativa promedio: T 45–55</span>
        </div>
        ${snapRowsHtml}
      </div>
      ${(!viewingFromPanel && window.BivecLatamContext) ? `<div id="bivecLatamPersonalNote">${window.BivecLatamContext.buildPersonalNoteHtml()}</div>` : ""}

      <div class="rep-card">
        <div class="card-kicker">
          <strong>Síntesis psicométrica integrada</strong>
          <span>Lectura dimensional</span>
        </div>
        ${synthRowsHtml}
        <div class="rep-combined-box">
          <strong>Estilos combinados</strong>
          ${res.combined}
        </div>
      </div>
    </div>

    <div id="repTabFacets" style="display:none;">
      <div class="rep-card">
        <div class="card-kicker">
          <strong>30 facetas primarias (PD 4–20)</strong>
          <span>Filas resaltadas = rasgos distintivos</span>
        </div>
        <div class="facets-cols">${facetsHtml}</div>
      </div>
    </div>

    <div id="repTabValidity" style="display:none;">
      <div class="rep-card">
        <div class="card-kicker">
          <strong>Consistencia y validez de respuesta</strong>
          <span>Estándar AERA / APA / NCME</span>
        </div>
        <div class="tbl-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>Indicador</th><th>Valor</th><th>Criterio</th><th>Estado</th></tr></thead>
            <tbody>
              <tr><td>Tasa de omisión</td><td>0 / 120</td><td>≤ 10 omisiones</td><td class="badge-ok">Conforme</td></tr>
              <tr><td>Racha máxima idéntica (LongString)</td><td>${res.maxRun}</td><td>&lt; 12 seguidas</td><td class="${res.maxRun<12?'badge-ok':'badge-warn'}">${res.maxRun<12?'Conforme':'Revisar'}</td></tr>
              <tr><td>Varianza intra-sujeto (IRV)</td><td>${res.irv.toFixed(2)}</td><td>0,45 a 1,95</td><td class="${res.irv>=0.45&&res.irv<=1.95?'badge-ok':'badge-warn'}">${res.irv>=0.45&&res.irv<=1.95?'Conforme':'Revisar'}</td></tr>
              <tr><td>Consistencia intra-sujeto (r_pers)</td><td>${res.rPers.toFixed(2)}</td><td>≥ 0,30</td><td class="${res.rPers>=0.30?'badge-ok':'badge-warn'}">${res.rPers>=0.30?'Conforme':'Revisar'}</td></tr>
              <tr><td>Tiempo activo de respuesta</td><td>${dur}</td><td>≥ 3 min</td><td class="${!res.speeding?'badge-ok':'badge-warn'}">${!res.speeding?'Conforme':'Revisar'}</td></tr>
              ${fastRowHtml}
            </tbody>
          </table>
        </div>
      </div>

      <div class="rep-card">
        <div class="card-kicker">
          <strong>Puntuaciones normativas por dominio</strong>
          <span>${res.normLabel} · Ámbito: ${esc(scope)}</span>
        </div>
        <div class="tbl-wrap" style="margin-bottom:0;">
          <table>
            <thead><tr><th>Macrodominio</th><th>PD [IC 95 %]</th><th>POMP</th><th>T</th><th>Nivel</th></tr></thead>
            <tbody>${numRowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div class="rep-foot" style="margin-top:0.5rem;">
        <strong>Alcance psicométrico (AERA / APA / NCME e ITC):</strong> Este informe describe rasgos dimensionales de personalidad mediante el protocolo estandarizado BF-ES (IPIP-NEO-120). En contextos clínicos, educativos u organizacionales, sus resultados deben interpretarse integrados a la entrevista y al criterio profesional correspondiente.<br>
        <strong>Referencia oficial:</strong> Imbaquingo Castro, J. A. (2026). <em>Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120). Edición Hispanohablante</em> (Version 1.3.0). BIVEC Open Lab. https://doi.org/10.5281/zenodo.25072172
      </div>
    </div>

    ${(!STUDY_CODE && !viewingFromPanel) ? `<div class="solo-suite-card no-print" style="margin-top:0.9rem;">
      <div style="flex:1 1 240px;">
        <strong style="font-size:0.86rem;color:var(--ink);">¿Quieres completar tu perfil en 3 minutos?</strong>
        <p>Cruza automáticamente tu perfil Big Five con intereses vocacionales (Holland + referencias salariales oficiales en 6 mercados clave y pasarela educativa en 22 jurisdicciones) o bienestar emocional (PHQ-9 / GAD-7) con total anonimato.</p>
      </div>
      <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
        <a class="btn btn-sm" href="../test-orientacion-vocacional/">Cruzar con Test Vocacional →</a>
        <a class="btn btn-soft btn-sm" href="../test-phq-gad-es/">Tamizaje PHQ-9 / GAD-7</a>
      </div>
    </div>` : ""}

    <div class="btn-row no-print" style="margin-top:1rem;">
      ${(!STUDY_CODE && !viewingFromPanel) ? `<button class="btn btn-ghost btn-sm" onclick="resetQuiz()">Nueva aplicación</button>` : ""}
      ${(!STUDY_CODE || viewingFromPanel) ? `<a class="btn btn-ghost btn-sm" href="../big-five/">Guía del test</a>` : ""}
      ${(!STUDY_CODE || viewingFromPanel) ? `<a class="btn btn-ghost btn-sm" href="./recursos">Documentación técnica y baremos</a>` : ""}
    </div>`;

  document.getElementById("view-report").innerHTML = html;
  if (window.BivecProfileCompare && !STUDY_CODE && !viewingFromPanel && res && res.domains) {
    const repSum = document.getElementById("repTabSummary");
    if (repSum) {
      const slot = document.createElement("div");
      slot.id = "bfesProfileCmpSlot";
      repSum.insertBefore(slot, repSum.children[1] || null);
      const byC = {};
      res.domains.forEach(d => { byC[d.code] = d; });
      const pctP = d => d ? Math.max(0, Math.min(100, Math.round(d.pomp))) : 50;
      window.BivecProfileCompare.mountResultWidget(slot, {
        testKey: "bf120",
        lang: "es",
        title: "Test de Personalidad Big Five (BF-ES)",
        normNote: "IPIP-NEO-120 · Muestra hispanohablante de referencia (N = 2.518) · BIVEC Open Lab",
        scores: [pctP(byC.O), pctP(byC.C), pctP(byC.E), pctP(byC.A), 100 - pctP(byC.N)],
        labels: ["Apertura", "Responsabilidad", "Extraversión", "Amabilidad", "Estabilidad Emocional"],
        bands: [byC.O ? byC.O.band : "", byC.C ? byC.C.band : "", byC.E ? byC.E.band : "", byC.A ? byC.A.band : "", ""]
      });
    }
  }
  show("view-report");
  window.scrollTo({ top: 0 });
  const shouldSubmitOpen = !STUDY_CODE && Boolean(document.getElementById("fAnonNorms")?.checked);
  if (!viewingFromPanel && !opts.skipSubmit && (STUDY_CODE || shouldSubmitOpen)) {
    submitProtocolToDB(normKey, label, useStd);
  }
}

function setReportMainTab(tab) {
  const active = (tab === "facets" || tab === "validity") ? tab : "summary";
  const m = { summary: "repTabSummary", facets: "repTabFacets", validity: "repTabValidity" };
  Object.entries(m).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (el) el.style.display = (k === active) ? "block" : "none";
  });
  document.querySelectorAll("#view-report .panel-seg-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.rtab === active);
  });
}

const _CARD_STATE = { format: "9x16", theme: "dark" };

function _computeCardProfile(res) {
  const byCode = {};
  (res.domains || []).forEach(d => { byCode[d.code] = d; });
  const nDom = byCode["N"];
  const eeT = nDom ? Math.max(20, Math.min(80, 100 - nDom.t)) : 50;
  const eeBand = eeT < 35 ? "Muy reactivo" : eeT < 45 ? "Sensible" : eeT <= 55 ? "Equilibrado" : eeT <= 65 ? "Sereno" : "Muy sereno";
  const rows = [
    { code: "O", name: "Apertura", t: byCode["O"] ? byCode["O"].t : 50, band: byCode["O"] ? byCode["O"].band : "Promedio", lo: "Práctico", hi: "Explorador", col: "#3B82F6", colL: "#142B47" },
    { code: "C", name: "Responsabilidad", t: byCode["C"] ? byCode["C"].t : 50, band: byCode["C"] ? byCode["C"].band : "Promedio", lo: "Flexible", hi: "Metódico", col: "#14B8A6", colL: "#0F766E" },
    { code: "E", name: "Extraversión", t: byCode["E"] ? byCode["E"].t : 50, band: byCode["E"] ? byCode["E"].band : "Promedio", lo: "Reflexivo", hi: "Expresivo", col: "#60A5FA", colL: "#1D4ED8" },
    { code: "A", name: "Amabilidad", t: byCode["A"] ? byCode["A"].t : 50, band: byCode["A"] ? byCode["A"].band : "Promedio", lo: "Directo", hi: "Cooperativo", col: "#F59E0B", colL: "#B45309" },
    { code: "EE", name: "Estabilidad Emocional", t: eeT, band: eeBand, lo: "Alta sensibilidad", hi: "Alta serenidad", col: "#94A3B8", colL: "#475569" }
  ];
  const sorted = rows.slice().sort((a, b) => b.t - a.t);
  const top1 = sorted[0], top2 = sorted[1];
  const nouns = { O: "Explorador", C: "Constructor", E: "Catalizador", A: "Mediador", EE: "Estratega" };
  const adjsHi = { O: "Creativo", C: "Metódico", E: "Expresivo", A: "Empático", EE: "Sereno" };
  const adjsLo = { O: "Práctico", C: "Flexible", E: "Reflexivo", A: "Directo", EE: "Sensible" };
  const title = top1.t <= 55
    ? "Perfil Dimensional Equilibrado"
    : ("Perfil " + nouns[top1.code] + " " + (top2.t >= 48 ? adjsHi[top2.code] : adjsLo[top2.code]));
  const sig = rows.map(r => r.code + " " + r.t.toFixed(0)).join(" · ");

  // Top 3 real facets from non-N domains (strengths-oriented VIA style)
  const candFacets = [];
  (res.domains || []).forEach(d => {
    if (d.code === "N") return;
    (d.facets || []).forEach(f => candFacets.push({ name: f.name, pd: f.pd }));
  });
  candFacets.sort((a, b) => b.pd - a.pd);
  const topFacets = candFacets.slice(0, 3).map(f => f.name);
  return { rows, title, sig, topFacets };
}

function _renderShareCanvas(res, format, theme) {
  const dims = format === "9x16" ? { W: 1080, H: 1920 } : (format === "1x1" ? { W: 1080, H: 1080 } : { W: 1080, H: 1350 });
  const W = dims.W, H = dims.H;
  const dark = theme === "dark";
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const prof = _computeCardProfile(res);

  // Background
  if (dark) {
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0B172A");
    grad.addColorStop(0.55, "#142B47");
    grad.addColorStop(1, "#0E2238");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(20, 184, 166, 0.10)";
    g.beginPath(); g.arc(W - 110, 180, 290, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#142B47";
    g.fillRect(0, 0, W, 16);
  }

  const ink = dark ? "#F8FAFC" : "#0F172A";
  const muted = dark ? "#94A3B8" : "#64748B";
  const cardBg = dark ? "rgba(255,255,255,0.06)" : "#F8FAFC";
  const cardBd = dark ? "rgba(255,255,255,0.12)" : "#E2E8F0";
  const pillBg = dark ? "rgba(20,184,166,0.16)" : "#E6F4F1";
  const pillFg = dark ? "#5EEAD4" : "#0F766E";
  const trackBg = dark ? "rgba(255,255,255,0.14)" : "#E2E8F0";
  const avgBand = dark ? "rgba(94,234,212,0.22)" : "#CCFBF1";

  const isSq = format === "1x1";
  const isStory = format === "9x16";
  const padX = 72;
  let y = isStory ? 170 : (isSq ? 62 : 84);

  // Brand header
  g.fillStyle = ink; g.font = "700 32px Inter, Segoe UI, Arial, sans-serif";
  g.fillText("BIVEC", padX, y);
  g.fillStyle = muted; g.font = "400 32px Inter, Segoe UI, Arial, sans-serif";
  g.fillText("Open Lab", padX + 112, y);

  // Right badge
  const bTxt = "IPIP-NEO-120 · 30 facetas";
  g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
  const bw = g.measureText(bTxt).width + 38;
  g.fillStyle = pillBg;
  g.beginPath(); g.roundRect(W - padX - bw, y - 30, bw, 40, 20); g.fill();
  g.fillStyle = pillFg;
  g.fillText(bTxt, W - padX - bw + 19, y - 3);

  // Profile Title + Signature
  y += isStory ? 115 : (isSq ? 74 : 92);
  g.fillStyle = pillFg; g.font = "600 21px Inter, Segoe UI, Arial, sans-serif";
  g.fillText("PERFIL DIMENSIONAL BIG FIVE", padX, y);

  y += isSq ? 58 : 66;
  g.fillStyle = ink; g.font = `700 ${isSq ? 46 : 54}px Inter, Segoe UI, Arial, sans-serif`;
  g.fillText(prof.title, padX, y);

  y += isSq ? 38 : 44;
  g.fillStyle = muted; g.font = "500 23px ui-monospace, Menlo, Consolas, monospace";
  g.fillText(prof.sig, padX, y);

  // 5 Trait Bars
  y += isStory ? 72 : (isSq ? 38 : 50);
  const rowH = isStory ? 156 : (isSq ? 104 : 126);
  const rowGap = isStory ? 24 : (isSq ? 14 : 18);
  prof.rows.forEach(d => {
    g.fillStyle = cardBg;
    g.beginPath(); g.roundRect(padX, y, W - padX * 2, rowH, 18); g.fill();
    g.strokeStyle = cardBd; g.lineWidth = 2; g.stroke();

    const col = dark ? d.col : d.colL;
    g.fillStyle = ink; g.font = `700 ${isSq ? 24 : 27}px Inter, Segoe UI, Arial, sans-serif`;
    g.fillText(d.name, padX + 28, y + (isSq ? 36 : 44));

    const valTxt = d.band + " · T " + d.t.toFixed(0);
    g.fillStyle = col; g.font = `700 ${isSq ? 23 : 26}px Inter, Segoe UI, Arial, sans-serif`;
    const tw = g.measureText(valTxt).width;
    g.fillText(valTxt, W - padX - 28 - tw, y + (isSq ? 36 : 44));

    const tx = padX + 28, ty = y + (isSq ? 54 : (isStory ? 74 : 66)), twBar = W - (padX + 28) * 2, thBar = isSq ? 14 : 18;
    g.fillStyle = trackBg; g.beginPath(); g.roundRect(tx, ty, twBar, thBar, thBar / 2); g.fill();
    g.fillStyle = avgBand; g.fillRect(tx + twBar * (25 / 60), ty, twBar * (10 / 60), thBar);
    const pct = Math.max(0.05, Math.min(0.96, (d.t - 20) / 60));
    g.fillStyle = col; g.beginPath(); g.roundRect(tx, ty, twBar * pct, thBar, thBar / 2); g.fill();

    g.fillStyle = muted; g.font = `500 ${isSq ? 17 : 19}px Inter, Segoe UI, Arial, sans-serif`;
    const poleY = y + rowH - (isSq ? 14 : (isStory ? 22 : 16));
    g.fillText(d.lo, tx, poleY);
    const hiW = g.measureText(d.hi).width;
    g.fillText(d.hi, tx + twBar - hiW, poleY);

    y += rowH + rowGap;
  });

  // Top 3 Facets pills
  y += isStory ? 34 : (isSq ? 12 : 18);
  g.fillStyle = muted; g.font = "600 20px Inter, Segoe UI, Arial, sans-serif";
  g.fillText("FACETAS MÁS DESTACADAS", padX, y);
  y += 18;
  let px = padX;
  g.font = "600 22px Inter, Segoe UI, Arial, sans-serif";
  prof.topFacets.forEach(fn => {
    const lbl = "# " + fn;
    const w = g.measureText(lbl).width + 36;
    if (px + w > W - padX) { px = padX; y += 52; }
    g.fillStyle = pillBg;
    g.beginPath(); g.roundRect(px, y, w, 42, 21); g.fill();
    g.fillStyle = pillFg;
    g.fillText(lbl, px + 18, y + 29);
    px += w + 14;
  });

  // Footer
  const fy = H - (isStory ? 185 : (isSq ? 86 : 112));
  g.strokeStyle = cardBd; g.lineWidth = 2;
  g.beginPath(); g.moveTo(padX, fy - 34); g.lineTo(W - padX, fy - 34); g.stroke();
  g.fillStyle = ink; g.font = `700 ${isSq ? 24 : 28}px Inter, Segoe UI, Arial, sans-serif`;
  g.fillText("Haz el test gratis en somosbivec.com/big-five/", padX, fy + 8);
  g.fillStyle = muted; g.font = `400 ${isSq ? 19 : 21}px Inter, Segoe UI, Arial, sans-serif`;
  g.fillText("Baremos hispanos (15 países) · Informe PDF · Sin registro ni datos personales", padX, fy + 44);
  return cv;
}

function _ensureShareCardModal() {
  if (document.getElementById("bivecCardModal")) return;
  const st = document.createElement("style");
  st.textContent =
    "#bivecCardModal{position:fixed;inset:0;z-index:210;background:rgba(15,23,42,0.55);display:none;align-items:center;justify-content:center;padding:1rem;}" +
    "#bivecCardModal.open{display:flex;}" +
    ".bc-box{background:#fff;width:min(460px,100%);max-height:92dvh;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.28);}" +
    ".bc-head{display:flex;align-items:center;justify-content:space-between;padding:0.9rem 1.1rem;border-bottom:1px solid #E2E8F0;}" +
    ".bc-head h3{margin:0;font-size:0.98rem;font-weight:600;color:#0F172A;}" +
    ".bc-x{width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;color:#475569;cursor:pointer;font-size:1rem;}" +
    ".bc-ctrl{display:flex;flex-wrap:wrap;gap:0.4rem;padding:0.75rem 1.1rem 0.55rem;background:#F8FAFC;border-bottom:1px solid #E2E8F0;justify-content:space-between;align-items:center;}" +
    ".bc-pills{display:inline-flex;gap:0.3rem;flex-wrap:wrap;}" +
    ".bc-pill{height:30px;padding:0 0.68rem;border-radius:999px;border:1px solid #CBD5E1;background:#fff;color:#475569;font:inherit;font-size:0.76rem;font-weight:600;cursor:pointer;}" +
    ".bc-pill.active{background:#142B47;border-color:#142B47;color:#fff;}" +
    ".bc-prev{flex:1;min-height:0;overflow:auto;background:#E2E8F0;padding:0.9rem;display:flex;align-items:center;justify-content:center;}" +
    ".bc-prev img{max-width:100%;max-height:54dvh;width:auto;height:auto;border-radius:12px;box-shadow:0 10px 28px rgba(15,23,42,0.22);display:block;}" +
    ".bc-foot{padding:0.85rem 1.1rem;border-top:1px solid #E2E8F0;display:flex;gap:0.55rem;flex-wrap:wrap;}" +
    ".bc-foot button{flex:1 1 140px;}";
  document.head.appendChild(st);

  const m = document.createElement("div");
  m.id = "bivecCardModal";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.innerHTML =
    '<div class="bc-box">' +
      '<div class="bc-head"><h3>Tarjeta visual para compartir</h3><button type="button" class="bc-x" id="bcClose" aria-label="Cerrar">✕</button></div>' +
      '<div class="bc-ctrl">' +
        '<div class="bc-pills" role="group" aria-label="Formato">' +
          '<button type="button" class="bc-pill active" data-bfmt="9x16">Story 9:16</button>' +
          '<button type="button" class="bc-pill" data-bfmt="4x5">Post 4:5</button>' +
          '<button type="button" class="bc-pill" data-bfmt="1x1">Cuadrada 1:1</button>' +
        '</div>' +
        '<div class="bc-pills" role="group" aria-label="Estilo">' +
          '<button type="button" class="bc-pill active" data-bthm="dark">Noche</button>' +
          '<button type="button" class="bc-pill" data-bthm="light">Claro</button>' +
        '</div>' +
      '</div>' +
      '<div class="bc-prev"><img id="bcPreviewImg" alt="Vista previa de tarjeta Big Five" /></div>' +
      '<div class="bc-foot">' +
        '<button type="button" id="bcShareBtn" class="btn">Compartir ahora</button>' +
        '<button type="button" id="bcDlBtn" class="btn btn-soft">Descargar PNG</button>' +
      '</div>' +
    '</div>';
  m.addEventListener("click", e => { if (e.target === m) m.classList.remove("open"); });
  document.body.appendChild(m);
  m.querySelector("#bcClose").onclick = () => m.classList.remove("open");
  m.querySelectorAll("[data-bfmt]").forEach(b => b.onclick = () => {
    _CARD_STATE.format = b.getAttribute("data-bfmt");
    _refreshShareCardPreview();
  });
  m.querySelectorAll("[data-bthm]").forEach(b => b.onclick = () => {
    _CARD_STATE.theme = b.getAttribute("data-bthm");
    _refreshShareCardPreview();
  });
  m.querySelector("#bcShareBtn").onclick = () => _exportShareCard(true);
  m.querySelector("#bcDlBtn").onclick = () => _exportShareCard(false);
}

function _refreshShareCardPreview() {
  const res = window._lastReportRes;
  const m = document.getElementById("bivecCardModal");
  if (!res || !m) return;
  m.querySelectorAll("[data-bfmt]").forEach(b => b.classList.toggle("active", b.getAttribute("data-bfmt") === _CARD_STATE.format));
  m.querySelectorAll("[data-bthm]").forEach(b => b.classList.toggle("active", b.getAttribute("data-bthm") === _CARD_STATE.theme));
  const cv = _renderShareCanvas(res, _CARD_STATE.format, _CARD_STATE.theme);
  window._lastShareCanvas = cv;
  document.getElementById("bcPreviewImg").src = cv.toDataURL("image/png");
}

async function _exportShareCard(useShare) {
  const cv = window._lastShareCanvas || _renderShareCanvas(window._lastReportRes, _CARD_STATE.format, _CARD_STATE.theme);
  const blob = await new Promise(r => cv.toBlob(r, "image/png"));
  if (!blob) return;
  const fname = `BIVEC_BigFive_${_CARD_STATE.format}.png`;
  if (useShare && navigator.share && navigator.canShare) {
    const file = new File([blob], fname, { type: "image/png" });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: "Mi perfil Big Five · BIVEC Open Lab",
          text: "Mi perfil de los Cinco Grandes (IPIP-NEO-120 · 30 facetas) en BIVEC Open Lab · somosbivec.com/big-five/",
          files: [file]
        });
        return;
      } catch (e) { if (e && e.name === "AbortError") return; }
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  if (typeof showToast === "function") showToast("Tarjeta PNG descargada (" + _CARD_STATE.format.replace("x", ":") + ")");
}

async function shareVisualCard() {
  if (!window._lastReportRes || !window._lastReportRes.domains) return;
  _ensureShareCardModal();
  _refreshShareCardPreview();
  document.getElementById("bivecCardModal").classList.add("open");
}

function buildBatteryNextUrl(labelTxt) {
  const nextCode = typeof STUDY_META !== "undefined" && STUDY_META && STUDY_META.next_study_code;
  if (!nextCode) return "";
  const nextInst = String(STUDY_META.next_instrument_id || "phq-gad-es-1.0");
  const pidClean = (labelTxt && labelTxt !== "Anónimo") ? labelTxt : (typeof URL_PID !== "undefined" ? URL_PID : "");
  const pidParam = pidClean ? `&pid=${encodeURIComponent(pidClean)}` : "";
  if (nextInst === "onet-mini-ip-es-1.0") {
    const dirVoc = (typeof DIRECT_MODE !== "undefined" && DIRECT_MODE) ? "&directo=1" : "";
    return `../test-orientacion-vocacional/?estudio=${encodeURIComponent(nextCode)}${pidParam}${dirVoc}`;
  }
  if (nextInst === "cbi-19-es-1.0") {
    const dirCbi = (typeof DIRECT_MODE !== "undefined" && DIRECT_MODE) ? "&directo=1" : "";
    return `../test-burnout-cbi/?estudio=${encodeURIComponent(nextCode)}${pidParam}${dirCbi}`;
  }
  const modeMap = {
    "phq9-es-1.0": "phq9",
    "gad7-es-1.0": "gad7",
    "phq8-gad7-es-1.0": "phq8",
    "phq-gad-es-1.0": "combined"
  };
  const m = modeMap[nextInst] || "combined";
  const dirParam = (typeof DIRECT_MODE !== "undefined" && DIRECT_MODE) ? "&directo=1&applyHere=1" : "";
  return `../test-phq-gad-es/?estudio=${encodeURIComponent(nextCode)}&mode=${m}${pidParam}${dirParam}`;
}

function renderThanksReceipt(done) {
  const el = document.getElementById("view-thanks");
  const code = done.receipt_code || "OK";
  const nowTxt = new Date(done.submitted_at || Date.now()).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });
  const titleTxt = done.title || STUDY_META.title || STUDY_CODE;
  const instTxt = done.institution || STUDY_META.institution || "";
  const labelTxt = done.label || "Anónimo";
  const copyTxt = `Comprobante de participación BF-ES\nEstudio: ${titleTxt} (${STUDY_CODE})\nCódigo de confirmación: ${code}\nParticipante: ${labelTxt}\nFecha: ${nowTxt}`;
  const _hasSuiteNow = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
  const _guestMatch = getGuestStudies().find(x => x.code === STUDY_CODE);
  const _guestKey = _guestMatch?.adminKey || (() => { try { return sessionStorage.getItem(`bfes_key_${STUDY_CODE}`) || ""; } catch(e) { return ""; } })();
  const _batNextUrl = buildBatteryNextUrl(labelTxt);
  if (_batNextUrl && STUDY_META && STUDY_META.next_study_code) {
    try {
      sessionStorage.setItem("bivec:bat_cons_" + STUDY_META.next_study_code, JSON.stringify({
        ver: consentVer || (window.BivecConsent ? window.BivecConsent.getConsentVersion(STUDY_META.jurisdiction || "INT") : "2.0-INT"),
        ts: consentTs || Math.floor(Date.now() / 1000),
        at: Date.now()
      }));
    } catch (e) {}
  }
  const _canOpenDirect = DIRECT_MODE && !_batNextUrl && (_hasSuiteNow || Boolean(_guestKey));
  const _directPanelUrl = _hasSuiteNow
    ? `${window.location.pathname}?panel=${encodeURIComponent(STUDY_CODE)}`
    : `${window.location.pathname}?panel=${encodeURIComponent(STUDY_CODE)}#key=${encodeURIComponent(_guestKey)}`;
  el.innerHTML = `
    <div class="receipt-card">
      <div style="font-size:0.78rem;font-weight:600;color:#0F766E;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.35rem;">Evaluación enviada</div>
      <h2 style="font-size:1.5rem;margin:0 0 0.45rem;color:var(--ink);">¡Gracias por participar!</h2>
      <p style="color:var(--muted);font-size:0.9rem;margin:0 0 1rem;">Tus respuestas fueron registradas correctamente de forma anónima para <strong>${esc(titleTxt)}</strong>${instTxt ? " · " + esc(instTxt) : ""}. Quien coordina esta evaluación recibirá tu protocolo directamente en su panel.</p>
      <div style="font-size:0.78rem;color:var(--muted);">Código verificable de confirmación (sin puntajes: puedes enviar captura si te lo piden):</div>
      <div class="receipt-code">${esc(code)}</div>
      <div style="font-size:0.8rem;color:var(--muted);margin-bottom:1.1rem;">Estudio: <strong>${esc(STUDY_CODE)}</strong> · Participante: <strong>${esc(labelTxt)}</strong> · ${esc(nowTxt)}</div>
      ${buildBatteryNextUrl(labelTxt) ? `
      <div style="background:#EEF3F9;border:1px solid #bfdbfe;border-radius:10px;padding:0.9rem 1rem;margin:0.85rem 0 1rem;text-align:left;">
        <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#1e3a8a;margin-bottom:0.25rem;">Parte 1 de 2 lista · Continúa al segundo test</div>
        <div style="font-size:0.84rem;color:#1e293b;margin-bottom:0.7rem;">Tu primer cuestionario quedó guardado. Ahora responde la segunda parte (1–3 min) con el mismo código.</div>
        <a class="btn btn-sm" href="${buildBatteryNextUrl(labelTxt)}">Continuar a la parte 2 →</a>
      </div>` : ""}
      <div class="btn-row">
        ${_canOpenDirect ? `<a class="btn btn-sm" href="${_directPanelUrl}">Abrir informe completo (PDF y Excel)</a>` : ""}
        ${(_canOpenDirect && _hasSuiteNow) ? `<a class="btn btn-ghost btn-sm" href="${SUITE_URL_BASE}">← Volver a Mi cuenta</a>` : ""}
        <button id="btnCopyReceipt" class="btn ${_canOpenDirect ? 'btn-ghost' : ''} btn-sm">Copiar comprobante</button>
      </div>
    </div>
    <p style="text-align:center;margin:1.25rem 0 0;font-size:0.78rem;color:var(--muted);">
      ${/^(investigaci|tesis|educaci|academ|docenc)/i.test(String((STUDY_META && STUDY_META.purpose) || "")) && !_canOpenDirect
        ? `¿Harás tu tesis pronto? Aplica tests validados gratis y baja tablas Word APA 7 en <a href="../tesis/" style="color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;">somosbivec.com/tesis →</a>`
        : `Evaluación aplicada con <strong>BIVEC Open Lab</strong> · <a href="../evaluacion/" style="color:var(--accent);text-decoration:underline;text-underline-offset:2px;">Conoce nuestros instrumentos abiertos</a>`}
    </p>
  `;
  const copyBtn = document.getElementById("btnCopyReceipt");
  if (copyBtn) copyBtn.onclick = () => copySafe(copyTxt, copyBtn, "Comprobante copiado");
  show("view-thanks");
  window.scrollTo({ top: 0 });
}

async function finishAssessment(useStd) {
  const normKey = useStd ? "general" : document.getElementById("fNorm").value;
  let pidInvite = document.getElementById("invitePidInput") ? document.getElementById("invitePidInput").value.trim() : "";
  if (STUDY_CODE && STUDY_META && STUDY_META.next_study_code && !pidInvite) {
    pidInvite = `P-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const pidEl = document.getElementById("invitePidInput");
    if (pidEl) pidEl.value = pidInvite;
  }
  const label = STUDY_CODE ? (pidInvite || "Anónimo") : (useStd ? "" : document.getElementById("fName").value.trim());

  // Si es estudio en Modo Ciego (show_results = false), esperar confirmación real del servidor antes de limpiar respuestas
  if (STUDY_CODE && !STUDY_META.show_results) {
    const el = document.getElementById("view-thanks");
    el.innerHTML = `<div class="receipt-card"><p style="color:var(--muted);margin:0;">Registrando tus respuestas de forma anónima...</p></div>`;
    show("view-thanks");
    window.scrollTo({ top: 0 });
    const resp = await submitProtocolToDB(normKey, label, useStd);
    if (!resp || !resp.ok) {
      el.innerHTML = `
        <div class="receipt-card" style="border-left:4px solid #991b1b;">
          <div style="font-size:0.78rem;font-weight:600;color:#991b1b;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.35rem;">Envío pendiente</div>
          <h2 style="font-size:1.35rem;margin:0 0 0.45rem;color:var(--ink);">No se pudo completar el envío</h2>
          <p style="color:var(--muted);font-size:0.88rem;margin:0 0 1rem;">${esc(resp?.error || "Parece que hubo un corte de internet.")} <strong>Tus 120 respuestas siguen guardadas en este dispositivo.</strong></p>
          <div class="btn-row">
            <button class="btn btn-sm" onclick="finishAssessment(${Boolean(useStd)})">Reintentar envío</button>
          </div>
        </div>`;
      return;
    }
    const doneObj = {
      receipt_code: resp.receipt_code || "OK",
      submitted_at: Date.now(),
      label,
      title: STUDY_META.title || STUDY_CODE,
      institution: STUDY_META.institution || "",
      show_results: false
    };
    SAVED_DONE = doneObj;
    try {
      if (K_DONE) { try { sessionStorage.setItem(K_DONE, JSON.stringify(doneObj)); } catch(e) {} }
      QUIZ_STORE.removeItem(K_ANS); QUIZ_STORE.removeItem(K_SEC); QUIZ_STORE.removeItem(K_RTS); QUIZ_STORE.removeItem(K_PD); if (K_TTL_TS) QUIZ_STORE.removeItem(K_TTL_TS);
    } catch(e) {}
    renderThanksReceipt(doneObj);
    return;
  }

  renderReport(useStd);
}

async function submitProtocolToDB(normKey, label, useStd) {
  const resp120 = answers.map(v => (v >= 1 && v <= 5) ? String(v) : "").join("");
  if (resp120.length !== 120) return null;
  const sig = `${resp120}|${STUDY_CODE || "OPEN"}|${submissionId}`;
  if (submittedSignature === sig) return null;

  const rtSt = computeRtStats();
  const ageRaw = !useStd && document.getElementById("fAge") ? parseInt(document.getElementById("fAge").value, 10) : NaN;
  const ageYr = (!isNaN(ageRaw) && ageRaw >= 14 && ageRaw <= 99) ? ageRaw : null;
  const pillSex = !useStd ? getPillVal("sexPills", "N") : "N";
  const sexCode = pillSex !== "N" ? pillSex : (normKey === "varones" ? "M" : (normKey === "mujeres" ? "F" : "N"));
  const isMinorCtx = (ageYr !== null && ageYr < 18) || Boolean(STUDY_META && /educa/i.test(STUDY_META.purpose || ""));
  const anonOptIn = !isMinorCtx && Boolean(document.getElementById("fAnonNorms")?.checked);
  if (!STUDY_CODE && !anonOptIn) return null;

  try {
    const effJur = (STUDY_META && STUDY_META.jurisdiction) || "INT";
    const effConsentVer = consentVer || (window.BivecConsent ? window.BivecConsent.getConsentVersion(effJur) : `2.0-${effJur}`);
    const effNormConsent = isMinorCtx ? 0 : (STUDY_CODE ? (STUDY_META && STUDY_META.norm_opt_in && anonOptIn ? 1 : 0) : (anonOptIn ? 1 : 0));
    const hfOptIn = false;
    const selCountryVal = (document.getElementById("fCountry")?.value || "NA").trim().toUpperCase();
    const pickedCountry = selCountryVal === "NA" ? "NA" : (selCountryVal || (bfCountryTouched ? "NA" : (bfGeoCountry || "NA")));
    const bfParadata = buildBfParadataPayload(useStd);
    const res = await fetch(`${API_BASE}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        responses_120: resp120,
        duration_sec: rtSt.activeSec || elapsedSec || 0,
        rt_median_ms: rtSt.medianMs,
        rt_fast_pct: rtSt.fastPct,
        rt_fast_streak: rtSt.fastStreak,
        consent_accepted: true,
        consent_ver: effConsentVer,
        consent_ts: consentTs || Math.floor(Date.now() / 1000),
        norm_consent: effNormConsent,
        consent_hf: hfOptIn,
        adult_attested: Boolean(effNormConsent === 1 && !isMinorCtx),
        intent_flag: STUDY_CODE ? "study" : "self",
        country_iso: pickedCountry,
        age_yr: ageYr,
        sex_code: sexCode,
        edu_isced: getPillVal("eduPills", "") || undefined,
        battery_session_id: getBivecBatterySid() || undefined,
        study_code: STUDY_CODE || null,
        participant_code: STUDY_CODE ? (label || "Anónimo").slice(0, 32) : "",
        submission_id: submissionId || "",
        paradata_v1: bfParadata
      })
    });
    const data = await res.json().catch(() => null);
    if (window.BivecLatamContext && anonOptIn && !isMinorCtx) {
      const _bfDoms = (lastReportData && lastReportData.res && Array.isArray(lastReportData.res.domains)) ? lastReportData.res.domains : [];
      const _bfN = _bfDoms.find(d => d.code === "N");
      const _bfE = _bfDoms.find(d => d.code === "E");
      window.BivecLatamContext.submit({
        instrument: "bf-es",
        primaryScore: _bfN && Number.isFinite(_bfN.t) ? Number(_bfN.t.toFixed(1)) : null,
        secondaryScore: _bfE && Number.isFinite(_bfE.t) ? Number(_bfE.t.toFixed(1)) : null,
        severityBand: _bfN ? (_bfN.t >= 60 ? "high" : (_bfN.t >= 55 ? "moderate" : "low")) : "na",
        item9Positive: false,
        countryIso: pickedCountry,
        ageYr: ageYr,
        sexCode: sexCode,
        isMinor: isMinorCtx,
        consent: anonOptIn
      });
    }
    if (res.ok && data?.ok) {
      submittedSignature = sig;
      if (STUDY_CODE && STUDY_META && STUDY_META.next_study_code) {
        try {
          sessionStorage.setItem("bivec:bat_cons_" + STUDY_META.next_study_code, JSON.stringify({
            ver: effConsentVer,
            ts: consentTs || Math.floor(Date.now() / 1000),
            at: Date.now()
          }));
        } catch (e) {}
      }
      if (STUDY_CODE && STUDY_META.show_results && K_DONE) {
        const doneObj = {
          receipt_code: data.receipt_code || "OK",
          submitted_at: Date.now(),
          label,
          title: STUDY_META.title || STUDY_CODE,
          institution: STUDY_META.institution || "",
          show_results: true,
          resp120,
          normKey,
          elapsedSec: rtSt.activeSec || elapsedSec || 0,
          rtStats: rtSt
        };
        SAVED_DONE = doneObj;
        try {
          try { sessionStorage.setItem(K_DONE, JSON.stringify(doneObj)); } catch(e) {}
          QUIZ_STORE.removeItem(K_ANS); QUIZ_STORE.removeItem(K_SEC); QUIZ_STORE.removeItem(K_RTS); QUIZ_STORE.removeItem(K_PD); if (K_TTL_TS) QUIZ_STORE.removeItem(K_TTL_TS);
        } catch(e) {}
      }
    }
    const slot = document.getElementById("syncStatusSlot");
    if (slot && STUDY_CODE) {
      if (res.ok && data?.ok) {
        slot.innerHTML = `<div class="sync-pill">Respuesta registrada en el estudio <strong>${esc(STUDY_CODE)}</strong> · Comprobante: <strong>${esc(data.receipt_code || "OK")}</strong></div>`;
      } else {
        window._bfRetrySubmit = { normKey, label, useStd: Boolean(useStd) };
        slot.innerHTML = `<div class="sync-pill warn">No se pudo registrar en el estudio (${esc(data?.error || "sin conexión")}). <button type="button" class="link-btn" style="text-decoration:underline;margin-left:0.35rem;" onclick="const r=window._bfRetrySubmit;if(r)submitProtocolToDB(r.normKey,r.label,r.useStd);">Reintentar</button></div>`;
      }
    }
    return res.ok ? data : (data || { ok: false, error: `Error ${res.status}` });
  } catch (e) {
    return { ok: false, error: "Sin conexión con el servidor." };
  }
}

async function saveSelfToSuite(btn) {
  if (window._savedSelfStudyCode) { location.href = `?panel=${encodeURIComponent(window._savedSelfStudyCode)}`; return; }
  let tok = "";
  try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
  const resp120 = answers.map(v => (v >= 1 && v <= 5) ? String(v) : "").join("");
  if (resp120.length !== 120) { showToast("No se encontraron las 120 respuestas.", true); return; }
  if (btn) { btn.disabled = true; btn.innerHTML = "<span>Guardando...</span>"; }
  try {
    const rawLbl = (lastReportData?.label && lastReportData.label !== "Anónimo") ? lastReportData.label.trim() : "Autoevaluación personal";
    const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    const slug = rawLbl.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18).toUpperCase() || "AUTO";
    const code = `IND-${slug}-${rnd}`;
    const stHeaders = { "Content-Type": "application/json" };
    if (tok) stHeaders["Authorization"] = `Bearer ${tok}`;
    const stRes = await fetch(`${API_BASE}/api/studies`, {
      method: "POST",
      headers: stHeaders,
      body: JSON.stringify({ code, title: rawLbl, institution: (lastReportData?.clinic || "").trim(), purpose: "clinica", show_results: true })
    });
    const stData = await stRes.json().catch(() => ({}));
    if (!stRes.ok || !stData.code) throw new Error(stData.error || "No se pudo crear el registro en tu cuenta.");
    const rtSt = computeRtStats();
    const subRes = await fetch(`${API_BASE}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        responses_120: resp120,
        duration_sec: rtSt.activeSec || elapsedSec || 0,
        rt_median_ms: rtSt.medianMs,
        rt_fast_pct: rtSt.fastPct,
        rt_fast_streak: rtSt.fastStreak,
        age_yr: lastReportData?.ageYr ?? null,
        sex_code: lastReportData?.sexCode || "N",
        edu_isced: getPillVal("eduPills", "") || undefined,
        battery_session_id: getBivecBatterySid() || undefined,
        study_code: stData.code,
        participant_code: rawLbl.slice(0, 32),
        consent_accepted: true,
        consent_ver: consentVer || "2.0-INT",
        consent_ts: consentTs || Math.floor(Date.now() / 1000),
        norm_consent: 0,
        skip_norm_rollup: true,
        intent_flag: "study",
        country_iso: (document.getElementById("fCountry")?.value || bfGeoCountry || undefined),
        submission_id: `self_${Date.now()}_${rnd}`,
        norm_key: lastReportData?.normKey || "general",
        paradata_v1: buildBfParadataPayload(false)
      })
    });
    if (!subRes.ok) throw new Error("Se creó el registro pero no se pudieron subir las respuestas.");
    window._savedSelfStudyCode = stData.code;
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    if (!tok && stData.admin_key) { saveGuestStudy({ code: stData.code, title: rawLbl, adminKey: stData.admin_key }); location.href = `${SUITE_URL_BASE}?mode=register&claim=${encodeURIComponent(stData.code)}#key=${encodeURIComponent(stData.admin_key)}`; return; }
    if (btn) {
      const a = document.createElement("a");
      a.className = "save-acct-btn saved";
      a.href = `?panel=${encodeURIComponent(stData.code)}`;
      a.title = "Ver esta evaluación guardada en tu cuenta";
      a.textContent = "✓ En tu cuenta";
      btn.replaceWith(a);
    }
    showToast("Guardado en Mi cuenta");
  } catch (e) {
    if (btn) { btn.disabled = false; btn.innerHTML = "<span>Guardar en cuenta</span>"; }
    showToast(e.message || "No se pudo guardar en tu cuenta.", true);
  }
}

function closeReportSettings() {
  document.getElementById("reportSettingsModal")?.classList.remove("open");
}

function _pdfImgFmt(url) {
  if (!url || typeof url !== "string") return "PNG";
  if (/^data:image\/jpe?g/i.test(url) || /\.jpe?g(\?|$)/i.test(url)) return "JPEG";
  if (/^data:image\/webp/i.test(url) || /\.webp(\?|$)/i.test(url)) return "WEBP";
  return "PNG";
}

function isPanelPro(data) {
  const d = data || _panelLastData || {};
  const st = d.study || {};
  const ws = d.workspace_defaults || window._bfesPanelWsDefaults || {};
  const ent = d.entitlements || window._bfesPanelEntitlements || {};
  const loc = getReportDefaultsLocal();
  const tier = st.tier || window._bfesPanelStudyTier || "free";
  return Boolean(ent.custom_logo || ent.zip_bulk || tier === "pro" || tier === "study_pass" || ws.plan === "pro" || (!STUDY_CODE && !PANEL_CODE && loc.plan === "pro"));
}

function drawPdfHeaderLogo(doc, dataUrl) {
  try {
    const fmt = _pdfImgFmt(dataUrl);
    const props = doc.getImageProperties(dataUrl);
    const ratio = (props && props.width && props.height) ? (props.width / props.height) : 2.5;
    const maxW = 24, maxH = 6.5;
    let w = maxH * ratio, h = maxH;
    if (w > maxW) { w = maxW; h = maxW / ratio; }
    const yTop = 4.2 + (maxH - h) / 2;
    doc.addImage(dataUrl, fmt, 14, yTop, w, h, undefined, "FAST");
    return 14 + w + 3;
  } catch(e) { return 14; }
}

function returnToGroupPanel() {
  viewingFromPanel = false;
  show("view-panel");
  window.scrollTo({ top: 0 });
  if (window._bfPanelDirty) {
    window._bfPanelDirty = false;
    loadEvaluatorPanel({ silent: true });
  }
}

function openStudyPaywall(trigger, esGrupo) {
  if (!window.BivecPaywall || typeof window.BivecPaywall.open !== "function") {
    showToast("Cargando opciones de ampliación...", true);
    return;
  }
  const d = _panelLastData || {};
  const st = d.study || {};
  const k = d.kpi || {};
  const ws = d.workspace_defaults || window._bfesPanelWsDefaults || {};
  const bc = d.billing_context || {};
  let tok = PANEL_CODE ? PANEL_KEY : "";
  if (!tok) { try { tok = localStorage.getItem("bivec:session") || ""; } catch(e) {} }
  window.BivecPaywall.open({
    trigger: trigger || "study_zip",
    esGrupo: Boolean(esGrupo),
    studyCode: PANEL_CODE || st.code || "",
    studyTitle: st.title || "",
    totalN: Number(k.total_n || 0),
    maxRows: Number(st.max_export_rows || 200),
    workspaceId: bc.workspace_id || st.workspace_id || "",
    workspaceName: bc.workspace_name || ws.clinic || "Mi espacio",
    workspacePlan: ws.plan || (isPanelPro(d) ? "pro" : "free"),
    userEmail: bc.email || bc.user_email || "",
    authToken: tok,
    onSampleZip: (trigger === "study_zip" && Number(k.total_n || 0) > 5)
      ? () => downloadGroupIndividualZip(document.getElementById("grpZipBtn"))
      : null,
    onUnlocked: async () => {
      try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
      if (PANEL_CODE) {
        await loadEvaluatorPanel({ silent: true, userTriggered: true });
      } else {
        let sessTok = "";
        try { sessTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
        if (sessTok) {
          try {
            const mr = await fetch(`${API_BASE}/api/me`, { headers: { "Authorization": `Bearer ${sessTok}` }, cache: "no-store" });
            const md = await mr.json().catch(() => ({}));
            if (mr.ok && md.ok) {
              const activeWs = md.active_workspace || (md.workspaces || [])[0] || {};
              const wsRd = activeWs.report_defaults || {};
              const cur = getReportDefaultsLocal();
              const nextDef = {
                ...cur,
                plan: activeWs.plan || (md.user?.plan) || "pro",
                logo: activeWs.report_logo || wsRd.logo || cur.logo || "",
                evaluator: wsRd.evaluator ?? cur.evaluator ?? "",
                clinic: wsRd.clinic ?? cur.clinic ?? ""
              };
              localStorage.setItem("bivec:report_defaults", JSON.stringify(nextDef));
              if (nextDef.logo) localStorage.setItem("bivec:report_logo_dataurl", nextDef.logo);
            }
          } catch(e) {}
        }
      }
      const reopen = window._bfReopenAfterPaywall;
      window._bfReopenAfterPaywall = "";
      if (reopen === "report") openReportSettings();
      else if (reopen === "panel") openPanelSettings();
    }
  });
}

function buildInlineLogoRowHtml(triggerKey) {
  const pro = isPanelPro();
  const ws = window._bfesPanelWsDefaults || {};
  const loc = getReportDefaultsLocal();
  let lsLogo = "";
  try { lsLogo = localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e) {}
  const curLogo = ws.logo || loc.logo || lsLogo || "";
  if (!pro) {
    return `
      <div class="logo-set-row">
        <div style="flex:1 1 180px;">
          <div style="font-size:0.81rem;font-weight:600;color:var(--ink);">Tu logo en cada PDF</div>
          <div style="font-size:0.74rem;color:var(--muted);">Reemplaza la marca BIVEC por el logo de tu centro.</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm" onclick="window._bfReopenAfterPaywall=document.getElementById('reportSettingsModal')?.classList.contains('open')?'report':(document.getElementById('panelSettingsModal')?.classList.contains('open')?'panel':'');bfOverlayHistActive=false;closeReportSettings();closePanelSettings();openStudyPaywall('${triggerKey || "report_logo"}');">Activar con Pase o Pro ›</button>
      </div>`;
  }
  return `
    <div class="logo-set-row">
      <div style="display:flex;align-items:center;gap:0.65rem;flex:1 1 180px;">
        ${curLogo ? `<img src="${esc(curLogo)}" alt="Logo" class="logo-thumb">` : ""}
        <div>
          <div style="font-size:0.81rem;font-weight:600;color:var(--ink);">Logo en el encabezado del PDF</div>
          <div style="font-size:0.73rem;color:var(--muted);">${curLogo ? "Logo activo en tus PDFs" : "PNG, JPG o WebP (máx. 400 KB)"}</div>
        </div>
      </div>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
        <label class="btn btn-soft btn-sm" style="cursor:pointer;">
          <input type="file" accept="image/png,image/jpeg,image/webp" style="display:none;" onchange="handleInlineLogoPick(this)">
          <span>${curLogo ? "Cambiar logo" : "Subir logo"}</span>
        </label>
        ${curLogo ? `<button type="button" class="btn btn-ghost btn-sm" onclick="removeInlineLogo()">Quitar</button>` : ""}
      </div>
    </div>`;
}

async function handleInlineLogoPick(inp) {
  const file = inp?.files?.[0];
  if (!file) return;
  const sessTok = (() => { try { return localStorage.getItem("bivec:session") || ""; } catch(e) { return ""; } })();
  if (!sessTok) { showToast("Inicia sesión en Mi cuenta para guardar tu logo.", true); return; }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      try {
        const maxH = 64, maxW = 220;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const cw = Math.max(1, Math.round(img.width * scale));
        const ch = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(img, 0, 0, cw, ch);
        const dataUrl = cv.toDataURL("image/png");
        if (dataUrl.length > 32000) throw new Error("El logo es muy complejo; usa una imagen más sencilla.");
        const res = await fetch(`${API_BASE}/api/account/report-defaults`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${sessTok}` },
          body: JSON.stringify({ report_logo: dataUrl })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(out.error || "No se pudo guardar el logo.");
        const cur = getReportDefaultsLocal();
        cur.logo = dataUrl;
        try {
          localStorage.setItem("bivec:report_defaults", JSON.stringify(cur));
          localStorage.setItem("bivec:report_logo_dataurl", dataUrl);
          sessionStorage.removeItem("bivec:me_cache_v1");
        } catch(e) {}
        if (window._bfesPanelWsDefaults) window._bfesPanelWsDefaults.logo = dataUrl;
        if (_panelLastData?.workspace_defaults) _panelLastData.workspace_defaults.logo = dataUrl;
        showToast("Logo actualizado para tus PDFs");
        if (document.getElementById("reportSettingsModal")?.classList.contains("open")) openReportSettings();
        if (document.getElementById("panelSettingsModal")?.classList.contains("open")) openPanelSettings();
      } catch (e) {
        showToast(e.message || "Error al subir el logo.", true);
      }
    };
    img.onerror = () => showToast("Imagen no válida.", true);
    img.src = String(reader.result || "");
  };
  reader.readAsDataURL(file);
}

async function removeInlineLogo() {
  const sessTok = (() => { try { return localStorage.getItem("bivec:session") || ""; } catch(e) { return ""; } })();
  if (!sessTok) return;
  try {
    const res = await fetch(`${API_BASE}/api/account/report-defaults`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${sessTok}` },
      body: JSON.stringify({ report_logo: "" })
    });
    if (!res.ok) throw new Error();
    const cur = getReportDefaultsLocal();
    cur.logo = "";
    try {
      localStorage.setItem("bivec:report_defaults", JSON.stringify(cur));
      localStorage.removeItem("bivec:report_logo_dataurl");
      sessionStorage.removeItem("bivec:me_cache_v1");
    } catch(e) {}
    if (window._bfesPanelWsDefaults) window._bfesPanelWsDefaults.logo = "";
    if (_panelLastData?.workspace_defaults) _panelLastData.workspace_defaults.logo = "";
    showToast("Logo quitado");
    if (document.getElementById("reportSettingsModal")?.classList.contains("open")) openReportSettings();
    if (document.getElementById("panelSettingsModal")?.classList.contains("open")) openPanelSettings();
  } catch (e) { showToast("No se pudo quitar el logo.", true); }
}

function openReportSettings() {
  if (!lastReportData) return;
  const { normKey, label, evaluator, clinic, includeSig } = lastReportData;
  const _isIndPanel = Boolean(viewingFromPanel && PANEL_CODE && /^IND-/i.test(PANEL_CODE));
  const _hasSess = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
  const _canShowLogo = Boolean(viewingFromPanel || (!STUDY_CODE && _hasSess));
  const body = document.getElementById("reportSettingsBody");
  if (!body) return;
  body.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
      <strong style="font-size:1rem;color:var(--ink);">Ajustes del informe y firma</strong>
      <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" aria-label="Cerrar" onclick="closeReportSettings()">×</button>
    </div>
    <div class="qe-grid" style="margin-top:0;margin-bottom:0.85rem;">
      <div><label>Evaluado/a</label><input id="qeName" value="${esc(label === "Anónimo" ? "" : (label || ""))}" placeholder="Código o nombre"></div>
      <div><label>Evaluador/a</label><input id="qeEval" value="${esc(evaluator === "Autoadministrado" ? "" : (evaluator || ""))}" placeholder="Ej. Psic. Ana Gómez"></div>
      <div><label>Centro o empresa (opcional)</label><input id="qeClinic" value="${esc(clinic || "")}" placeholder="Vacío = sin institución"></div>
      <div><label>Baremo</label>
        <input type="hidden" id="qeNorm" value="${esc(normKey || 'general')}">
        <div id="qeNormDrop" class="csort csort-block">
          <button type="button" class="csort-btn" aria-haspopup="listbox" aria-expanded="false" onclick="toggleCustomSel('qeNorm', event)">
            <span id="qeNormLbl">${({ general:"General (N = 2.518)", varones:"Varones (n = 1.356)", mujeres:"Mujeres (n = 1.162)" })[normKey || "general"] || "General (N = 2.518)"}</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div class="csort-menu" role="listbox">
            <button type="button" class="csort-opt ${(normKey||'general')==='general'?'active':''}" data-val="general" onclick="pickCustomSel('qeNorm','general','General (N = 2.518)')"><span>General (N = 2.518)</span>${(normKey||'general')==='general'?'<span>✓</span>':''}</button>
            <button type="button" class="csort-opt ${normKey==='varones'?'active':''}" data-val="varones" onclick="pickCustomSel('qeNorm','varones','Varones (n = 1.356)')"><span>Varones (n = 1.356)</span>${normKey==='varones'?'<span>✓</span>':''}</button>
            <button type="button" class="csort-opt ${normKey==='mujeres'?'active':''}" data-val="mujeres" onclick="pickCustomSel('qeNorm','mujeres','Mujeres (n = 1.162)')"><span>Mujeres (n = 1.162)</span>${normKey==='mujeres'?'<span>✓</span>':''}</button>
          </div>
        </div>
      </div>
    </div>
    ${_canShowLogo ? buildInlineLogoRowHtml("report_logo") : ""}
    <label class="chk-inline" style="margin:0 0 0.45rem;width:100%;font-size:0.82rem;">
      <input type="checkbox" id="qeSig" ${includeSig ? 'checked' : ''}>
      Incluir espacio para firma y fecha al final del PDF
    </label>
    <label class="chk-inline" style="margin:0 0 0.9rem;width:100%;font-size:0.78rem;color:var(--muted);">
      <input type="checkbox" id="qeSaveDef">
      Usar estos datos en todos mis próximos informes
    </label>
    <button type="button" class="btn" style="width:100%;min-height:44px;" onclick="saveQuickEdit()">Guardar ajustes</button>
    <div style="margin-top:0.85rem;padding-top:0.75rem;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
      <button type="button" class="btn btn-ghost btn-sm" style="min-height:38px;" onclick="applyQuickEdit(false);closeReportSettings();downloadPDF(false);">Descargar PDF directo</button>
      ${_isIndPanel ? `<button type="button" class="btn btn-ghost btn-sm" style="min-height:38px;" onclick="bfOverlayHistActive=false;closeReportSettings();openPanelSettings();">Ajustes de la evaluación ›</button>` : ""}
    </div>
  `;
  document.getElementById("reportSettingsModal").classList.add("open");
}

async function refreshParticipantReport(btn) {
  if (!currentProtoId) return;
  if (btn) btn.classList.add("spinning");
  await openParticipantReport(currentProtoId, { textContent: "", disabled: false });
  showToast("Informe actualizado");
  if (btn) setTimeout(() => btn.classList.remove("spinning"), 560);
}

function applyQuickEdit(recomputeNorm) {
  if (!lastReportData) return;
  const newName = (document.getElementById("qeName")?.value || "").trim() || "Anónimo";
  const newEval = (document.getElementById("qeEval")?.value || "").trim() || "Autoadministrado";
  const newClinic = (document.getElementById("qeClinic")?.value || "").trim();
  const newSig = Boolean(document.getElementById("qeSig")?.checked);
  const newNorm = document.getElementById("qeNorm")?.value || lastReportData.normKey;
  const normChanged = newNorm !== lastReportData.normKey;
  document.getElementById("fName").value = newName === "Anónimo" ? "" : newName;
  document.getElementById("fEvaluator").value = newEval === "Autoadministrado" ? "" : newEval;
  document.getElementById("fClinic").value = newClinic;
  document.getElementById("fIncludeSig").checked = newSig;
  syncCustomSel("fNorm", newNorm);
  if (recomputeNorm || normChanged) {
    renderReport(false, { fecha: lastReportData.fecha, ageYr: lastReportData.ageYr, sexCode: lastReportData.sexCode, skipSubmit: true });
    return;
  }
  lastReportData.label = newName;
  lastReportData.evaluator = newEval;
  lastReportData.clinic = newClinic;
  lastReportData.includeSig = newSig;
  const me = document.getElementById("metaEvaluado"); if (me) me.textContent = newName;
  const mv = document.getElementById("metaEvaluador"); if (mv) mv.textContent = newEval;
  const mc = document.getElementById("metaClinic");
  const mcw = document.getElementById("metaClinicWrap");
  if (mc && mcw) { mc.textContent = newClinic; mcw.style.display = newClinic ? "" : "none"; }
}

async function saveQuickEdit() {
  const ov = {
    label: (document.getElementById("qeName")?.value || "").trim(),
    evaluator: (document.getElementById("qeEval")?.value || "").trim(),
    clinic: (document.getElementById("qeClinic")?.value || "").trim(),
    normKey: document.getElementById("qeNorm")?.value || "general",
    includeSig: Boolean(document.getElementById("qeSig")?.checked)
  };
  applyQuickEdit(false);
  const ovKey = `bfes_rep_ov_${PANEL_CODE || "open"}_${currentProtoId || "self"}`;
  try { localStorage.setItem(ovKey, JSON.stringify(ov)); } catch(e) {}
  const saveAsDef = Boolean(document.getElementById("qeSaveDef")?.checked);
  if (saveAsDef) {
    try {
      const prevDef = getReportDefaultsLocal();
      const nextDef = { ...prevDef, evaluator: ov.evaluator, clinic: ov.clinic, includeSig: ov.includeSig, customized: true };
      localStorage.setItem("bivec:report_defaults", JSON.stringify(nextDef));
      sessionStorage.removeItem("bivec:me_cache_v1");
      if (window._bfesPanelWsDefaults) Object.assign(window._bfesPanelWsDefaults, nextDef);
      if (_panelLastData?.workspace_defaults) Object.assign(_panelLastData.workspace_defaults, nextDef);
    } catch(e) {}
  }
  closeReportSettings();
  const tasks = [];
  if (PANEL_CODE && PANEL_KEY) {
    if (currentProtoId && ov.label) {
      tasks.push(fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/protocols/${encodeURIComponent(currentProtoId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
        body: JSON.stringify({ participant_code: ov.label })
      }).then(r => {
        if (r && r.ok) {
          const hit = (_panelLastData?.recent || []).find(x => String(x.id) === String(currentProtoId));
          if (hit) hit.participant_code = ov.label;
          window._bfPanelDirty = true;
        }
      }).catch(() => {}));
    }
    if (/^IND-/i.test(PANEL_CODE)) {
      const indBody = { institution: ov.clinic, report_evaluator: ov.evaluator, report_include_sig: ov.includeSig };
      tasks.push(fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
        body: JSON.stringify(indBody)
      }).then(r => {
        if (r && r.ok) {
          try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
        }
      }).catch(() => {}));
      if (_panelLastData?.study) {
        _panelLastData.study.institution = ov.clinic;
        _panelLastData.study.report_evaluator = ov.evaluator;
        _panelLastData.study.report_clinic_set = true;
        _panelLastData.study.report_include_sig = ov.includeSig;
      }
    }
  }
  if (saveAsDef) {
    let sessTok = "";
    try { sessTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
    if (sessTok) {
      tasks.push(fetch(`${API_BASE}/api/account/report-defaults`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${sessTok}` },
        body: JSON.stringify({ evaluator: ov.evaluator, clinic: ov.clinic, includeSig: ov.includeSig })
      }).catch(() => {}));
    }
  }
  if (tasks.length) await Promise.all(tasks);
  const txt = ov.clinic ? "Ajustes guardados y sincronizados" : "Guardado · Encabezado limpio";
  showToast(txt);
}

function closePdfPreview(fromPopState) {
  const modal = document.getElementById("pdfModal");
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  document.body.style.overflow = "";
  document.getElementById("pdfCanvasWrap").innerHTML = "";
  if (!fromPopState && pdfModalHistoryPushed) {
    pdfModalHistoryPushed = false;
    bfOverlayHistIgnore = true;
    try { history.back(); } catch(e) { bfOverlayHistIgnore = false; }
  } else {
    pdfModalHistoryPushed = false;
  }
}

/** Vista previa editable y Word: misma línea del PDF, con los apartados que pide un informe profesional. */
function modeloBf() {
  const d = lastReportData, st = (_panelLastData && _panelLastData.study) || {};
  return window.BivecInforme.modelos.bf({ res: d.res, nombre: d.label, evaluador: d.evaluator, centro: d.clinic, fecha: d.fecha, dur: d.dur, ambito: d.scope, edad: d.ageYr, sexo: d.sexCode, pais: st.jurisdiction });
}
function abrirInformeEditable() {
  if (!lastReportData || !window.BivecInforme) return;
  const d = lastReportData, st = (_panelLastData && _panelLastData.study) || {};
  window.BivecInforme.abrir(modeloBf(), {
    directo: 1, pro: () => isPanelPro(), alPagar: () => openStudyPaywall("report_edit"), aviso: (t, mal) => showToast(t, mal)
  });
}

/** Informe del grupo: PDF gratis a la vista y versión editable, con la misma ventana del informe individual. */
async function abrirInformeGrupo(btn) {
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Preparando informe..."; }
  try {
    if (!window.BivecInforme || !window.BivecInforme.modelos.grupoBf) throw new Error("No se pudo cargar el informe. Recarga la página.");
    const r = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/export`, { headers: { "Authorization": `Bearer ${PANEL_KEY}` } });
    const x = await r.json().catch(() => ({}));
    if (!r.ok || !x.ok) throw new Error(x.error || "No se pudo cargar el grupo.");
    const rows = x.rows || [];
    if (!rows.length) { showToast("Aún no hay respuestas para el informe.", true); return; }
    const val = rows.filter(q => q.normative_tier !== "quarantine"), pool = val.length ? val : rows, n = pool.length;
    const media = v => v.reduce((a, b) => a + b, 0) / v.length;
    const desv = v => { const m = media(v); return v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)) : 0; };
    const items = pool.filter(q => /^[1-5]{120}$/.test(String(q.responses_120 || ""))).map(q => [...q.responses_120].map((ch, i) => NEG_ITEMS.has(i + 1) ? 6 - Number(ch) : Number(ch)));
    const conAlfa = items.length >= 30;
    const alfa = its => { const k = its.length, vt = desv(items.map(p => its.reduce((s, i) => s + p[i - 1], 0))) ** 2; return vt > 0 ? k / (k - 1) * (1 - its.reduce((s, i) => s + desv(items.map(p => p[i - 1])) ** 2, 0) / vt) : null; };
    const dom = DOMAINS.map(d => {
      const v = pool.map(q => { const t = Number(q[`t_${d.code.toLowerCase()}`]); return (Number.isFinite(t) ? t : 500) / 10; }), pc = f => v.filter(f).length / n * 100;
      return { c: d.code, n: d.name, izq: d.poleLo, der: d.poleHi, m: media(v), de: desv(v), min: Math.min(...v), max: Math.max(...v), lo: pc(t => t < 44.8), mid: pc(t => t >= 44.8 && t <= 55.2), hi: pc(t => t > 55.2), a: conAlfa ? alfa(d.facets.flatMap(f => f.items)) : null };
    });
    let fac = [];
    if (items.length >= 3) fac = DOMAINS.flatMap(d => d.facets.map(f => [f.n, media(items.map(p => 50 + 10 * ((f.items.reduce((s, i) => s + p[i - 1], 0) - f.m) / f.sd)))])).sort((a, b) => b[1] - a[1]);
    const st = x.study || {}, ws = x.workspace_defaults || (_panelLastData && _panelLastData.workspace_defaults) || {}, f = t => new Date(t * 1000).toLocaleDateString("es-EC"), ts = rows.map(q => Number(q.created_at)).filter(Boolean).sort((a, b) => a - b);
    const sx = [["Mujeres", "F"], ["Hombres", "M"]].map(([l, c]) => [l, rows.filter(q => q.sex_code === c).length]).filter(q => q[1] >= 5).map(([l, c]) => [l, String(c), (c / rows.length * 100).toFixed(1).replace(".", ",") + " %"]);
    const ed = rows.map(q => Number(q.age_yr)).filter(a => a >= 10 && a <= 100), au = (_panelLastData && _panelLastData.consent_audit) || {};
    const ambitos = { investigacion: "Académico / Investigación", tesis: "Académico / Investigación", clinica: "Clínico", organizaciones: "Organizacional", org: "Organizacional", rrhh: "Organizacional", educacion: "Educativo", docencia: "Educativo", educativo: "Educativo" };
    window.BivecInforme.abrir(window.BivecInforme.modelos.grupoBf({
      titulo: st.title, codigo: st.code || PANEL_CODE, centro: st.institution || ws.clinic || "", evaluador: st.report_evaluator || ws.evaluator || "", ambito: ambitos[st.purpose] || "", pais: st.jurisdiction,
      desde: ts.length ? f(ts[0]) : "", hasta: ts.length ? f(ts[ts.length - 1]) : "", est: { total: rows.length, validas: val.length, usa: n }, dom, alfa: conAlfa, altas: fac.slice(0, 5), bajas: fac.slice(-5).reverse(), sexo: sx,
      consent: au.consented_n != null ? Number(au.consented_n) : null,
      edad: ed.length >= 5 ? `Edad: promedio ${media(ed).toFixed(1).replace(".", ",")} años (DE ${desv(ed).toFixed(1).replace(".", ",")}), entre ${Math.min(...ed)} y ${Math.max(...ed)}, con ${ed.length} personas que la indicaron.` : ""
    }), { directo: 1, pro: () => isPanelPro(), alPagar: () => openStudyPaywall("report_edit", true), aviso: (t, mal) => showToast(t, mal) });
  } catch (e) { showToast(e.message || "No se pudo abrir el informe del grupo.", true); }
  finally { if (btn) { btn.disabled = false; btn.innerHTML = orig; } }
}

async function downloadPDF(previewOnly) {
  if (!lastReportData) return;
  try { await ensurePdfLibs(previewOnly === true); } catch(e) { showToast(e.message || "No se pudo cargar el generador PDF.", true); return; }
  if (!window.jspdf || !window.jspdf.jsPDF) { window.print(); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const { res, label, evaluator, clinic, includeSig, scope, fecha, dur } = lastReportData;
  const safeId = (label || "PART-001").replace(/[^a-zA-Z0-9\-_]/g, "_");
  const NAVY = [30, 58, 95], INK = [27, 36, 48], MUTED = [92, 104, 120], SOFT = [244, 247, 250], LINE = [218, 225, 234];

  let _proLogoUrl = "", _isProPdf = false;
  try {
    const wsDef = window._bfesPanelWsDefaults || null;
    const locDef = (!STUDY_CODE && !PANEL_CODE) ? getReportDefaultsLocal() : {};
    _isProPdf = isPanelPro();
    if (_isProPdf) _proLogoUrl = (wsDef && wsDef.logo) || locDef.logo || getReportDefaultsLocal().logo || localStorage.getItem("bivec:report_logo_dataurl") || "";
  } catch(e) {}

  function drawHeaderFooter(pageNum, totalPages) {
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
    if (_proLogoUrl) {
      const tx = drawPdfHeaderLogo(doc, _proLogoUrl);
      doc.text(clinic ? clinic.toUpperCase() : "INFORME DE PERSONALIDAD · BIG FIVE (BF-ES)", tx, 9.5);
    } else {
      doc.text(clinic ? clinic.toUpperCase() : (_isProPdf ? "INFORME DE PERSONALIDAD · BIG FIVE (BF-ES)" : "PROTOCOLO ESTANDARIZADO · TEST BIG FIVE (BF-ES · IPIP-NEO-120 · v1.3.0)"), 14, 10);
    }
    doc.text(`Página ${pageNum} de ${totalPages}`, 196, 10, { align: "right" });
    doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(14, 12, 196, 12);

    doc.line(14, 283, 196, 283);
    doc.setFontSize(7.2); doc.setTextColor(...MUTED);
    doc.text(_isProPdf ? (clinic || "Informe psicométrico Big Five (BF-ES) · Uso profesional") : "BIVEC Open Lab · somosbivec.com · BF-ES v1.3.0 (IPIP-NEO-120) · DOI: 10.5281/zenodo.25072172", 14, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC", 196, 287.5, { align: "right" });
  }

  // ==================== PÁGINA 1 ====================
  let y = 19;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
  doc.text("INFORME PSICOMÉTRICO Y HOJA DE PERFIL", 14, y);
  y += 5.2;
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.8); doc.setTextColor(...MUTED);
  doc.text("Test de Personalidad Big Five (BF-ES · 5 Macrodominios y 30 Facetas) · Estándar AERA / APA / NCME e ITC", 14, y);
  y += 4;

  // Caja de filiación (con recorte limpio para evitar solapamiento en nombres largos)
  const fit1 = (txt, w) => (doc.splitTextToSize(String(txt || ""), w)[0] || "");
  doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
  doc.roundedRect(14, y, 182, 18, 1.5, 1.5, "FD");
  doc.setFontSize(8.3); doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold"); doc.text("Evaluado/a:", 18, y + 6);
  doc.setFont("helvetica", "normal"); doc.text(fit1(label, 64), 39, y + 6);
  doc.setFont("helvetica", "bold"); doc.text("Evaluador/a:", 108, y + 6);
  doc.setFont("helvetica", "normal"); doc.text(fit1(evaluator, 62), 130, y + 6);
  doc.setFont("helvetica", "bold"); doc.text("Ámbito:", 18, y + 12.5);
  doc.setFont("helvetica", "normal"); doc.text(fit1(scope + (STUDY_CODE ? ` (${STUDY_CODE})` : ""), 64), 39, y + 12.5);
  doc.setFont("helvetica", "bold"); doc.text("Fecha / Baremo:", 108, y + 12.5);
  doc.setFont("helvetica", "normal"); doc.text(fit1(`${fecha} · ${res.normLabel.split("(")[0].trim()}`, 58), 134, y + 12.5);
  y += 25;

  // SECCIÓN I: VALIDEZ (AutoTable)
  doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  doc.text("I. INDICADORES DE CONSISTENCIA Y VALIDEZ DEL PROTOCOLO", 14, y);
  y += 2.5;
  doc.autoTable({
    startY: y,
    margin: { left: 14, right: 14 },
    theme: "grid",
    styles: { font: "helvetica", fontSize: 8, cellPadding: 2.2, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
    headStyles: { fillColor: NAVY, textColor: [255,255,255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: SOFT },
    head: [["Indicador psicométrico", "Valor", "Criterio normativo", "Estado"]],
    body: [
      ["Tasa de omisión (reactivos en blanco)", "0 / 120", "<= 10 omisiones", "Conforme"],
      ["Racha máxima idéntica (LongString)", String(res.maxRun), "< 12 seguidas", res.maxRun < 12 ? "Conforme" : "Revisar"],
      ["Varianza intra-sujeto (IRV)", res.irv.toFixed(2), "0,45 a 1,95", (res.irv >= 0.45 && res.irv <= 1.95) ? "Conforme" : "Revisar"],
      ["Consistencia intra-sujeto (r_pers)", res.rPers.toFixed(2), ">= 0,30", res.rPers >= 0.30 ? "Conforme" : "Revisar"],
      ["Tiempo activo de respuesta", dur, ">= 3 minutos", !res.speeding ? "Conforme" : "Revisar"]
    ]
  });
  y = doc.lastAutoTable.finalY + 9;

  // SECCIÓN II: GRÁFICO DE PERFIL CLÍNICO (ESTILO NEO-PI-3 / TEA: BANDA T=45–55 + PUNTOS CONECTADOS + ANCLAS BIPOLARES)
  doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
  doc.text("II. PERFIL PSICOMÉTRICO DE LOS CINCO GRANDES FACTORES", 14, y);
  y += 5.5;

  const plotX = 56, plotW = 94, rowH = 12, plotH = rowH * 5;
  const xForT = tv => plotX + ((Math.max(20, Math.min(80, tv)) - 20) / 60) * plotW;

  // Banda normativa promedio sombreada (T = 45 a 55)
  const b45 = xForT(45), b55 = xForT(55);
  doc.setFillColor(232, 238, 246);
  doc.rect(b45, y + 3, b55 - b45, plotH, "F");

  // Líneas verticales de cuadrícula (T=30, 40, 50, 60, 70)
  doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...MUTED);
  [30, 40, 50, 60, 70].forEach(tv => {
    const gx = xForT(tv);
    doc.text(String(tv), gx, y + 1.5, { align: "center" });
    doc.setDrawColor(tv === 50 ? 120 : 215, tv === 50 ? 132 : 222, tv === 50 ? 148 : 230);
    doc.setLineWidth(tv === 50 ? 0.35 : 0.2);
    doc.line(gx, y + 3, gx, y + 3 + plotH);
  });
  doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
  doc.rect(plotX, y + 3, plotW, plotH, "S");

  // Puntos y polilínea conectora
  const pts = res.domains.map((d, i) => ({ x: xForT(d.t), y: y + 3 + rowH * i + rowH / 2, d }));
  doc.setDrawColor(...NAVY); doc.setLineWidth(0.65);
  for (let i = 0; i < pts.length - 1; i++) doc.line(pts[i].x, pts[i].y, pts[i+1].x, pts[i+1].y);

  pts.forEach((p, i) => {
    const ry = y + 3 + rowH * i;
    if (i > 0) { doc.setDrawColor(235, 239, 244); doc.setLineWidth(0.2); doc.line(plotX, ry, plotX + plotW, ry); }
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(...INK);
    doc.text(`${p.d.name} (${p.d.code})`, 14, p.y - 0.8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(6.9); doc.setTextColor(...MUTED);
    doc.text(p.d.poleLo, 14, p.y + 3);
    doc.text(p.d.poleHi, 153, p.y - 0.8);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(...NAVY);
    doc.text(`T = ${p.d.t.toFixed(1)} · ${p.d.band}`, 153, p.y + 3);
    doc.setFillColor(...NAVY); doc.circle(p.x, p.y, 1.8, "F");
  });
  y += plotH + 7;
  doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...MUTED);
  doc.text("Banda sombreada: rango promedio normativo (T = 45–55; M = 50, DE = 10).", 14, y);
  y += 5;

  // Tabla numérica resumida de dominios
  doc.autoTable({
    startY: y,
    margin: { left: 14, right: 14 },
    theme: "grid",
    styles: { font: "helvetica", fontSize: 8, cellPadding: 2.2, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
    headStyles: { fillColor: NAVY, textColor: [255,255,255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: SOFT },
    head: [["Macrodominio", "Equivalencia BFQ", "PD (24–120)", "IC 95 %", "POMP %", "Puntaje T", "Nivel"]],
    body: res.domains.map(d => [
      `${d.name} (${d.code})`, d.bfq, String(d.pd),
      `[${d.icLow.toFixed(0)} – ${d.icHigh.toFixed(0)}]`,
      `${d.pomp.toFixed(1)} %`, d.t.toFixed(1), d.band
    ])
  });

  // ==================== PÁGINA 2: 30 FACETAS AIREADAS ====================
  doc.addPage();
  y = 20;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...NAVY);
  doc.text("III. PERFIL ANALÍTICO DE LAS TREINTA FACETAS PRIMARIAS (PD 4–20)", 14, y);
  y += 4.5;
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text("Las filas sombreadas resaltan las facetas que se apartan del rango promedio normativo (Bajo, Muy Bajo, Alto o Muy Alto).", 14, y);
  y += 5;

  const leftRows = [], rightRows = [];
  res.domains.forEach((d, di) => {
    d.facets.forEach(f => {
      const row = [`${f.code} ${f.name}`, `${f.pd} / 20`, f.t.toFixed(1), f.band];
      if (di < 3) leftRows.push(row); else rightRows.push(row);
    });
  });

  const facetTableOpts = (rows, leftM, rightM) => ({
    startY: y,
    margin: { left: leftM, right: rightM },
    theme: "grid",
    styles: { font: "helvetica", fontSize: 8.2, cellPadding: 2.6, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
    headStyles: { fillColor: NAVY, textColor: [255,255,255], fontStyle: "bold" },
    head: [["Faceta", "PD", "T", "Nivel"]],
    body: rows,
    didParseCell: (data) => {
      if (data.section === "body" && data.row.raw[3] !== "Promedio") {
        data.cell.styles.fillColor = [238, 243, 248];
        if (data.column.index === 3) data.cell.styles.fontStyle = "bold";
      }
    }
  });
  doc.autoTable(facetTableOpts(leftRows, 14, 108));
  doc.autoTable(facetTableOpts(rightRows, 108, 14));

  // ==================== PÁGINA 3: SÍNTESIS INTEGRADA + ALCANCE + FIRMA ====================
  doc.addPage();
  y = 20;
  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...NAVY);
  doc.text("IV. SÍNTESIS PSICOMÉTRICA INTEGRADA Y ESTILOS COMBINADOS", 14, y);
  y += 7;
  const synthLines = [
    ...res.domains.map((d, i) => `${i+1}. ${d.name} (${d.band}, T = ${d.t.toFixed(1)}): ${d.desc}`),
    `6. Integración de estilos combinados: ${res.combined}`
  ];
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...INK);
  synthLines.forEach(txt => {
    const wrapped = doc.splitTextToSize(txt, 178);
    doc.text(wrapped, 16, y);
    y += wrapped.length * 4.8 + 3.5;
  });

  // Guía rápida de lectura de bandas T
  y += 4;
  doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...NAVY);
  doc.text("Guía de lectura normativa (Puntuación T · M = 50, DE = 10)", 14, y);
  y += 4.5;
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...MUTED);
  doc.text("Muy Bajo (< 37,2)   ·   Bajo (37,2 – 44,7)   ·   Promedio (44,8 – 55,2)   ·   Alto (55,3 – 62,8)   ·   Muy Alto (> 62,8)", 14, y);
  y += 9;

  // Alcance psicométrico profesional (AERA / APA / NCME · ITC · Helsinki / CIOMS)
  doc.setFillColor(...SOFT); doc.setDrawColor(...LINE);
  doc.roundedRect(14, y, 182, 18, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...MUTED);
  const ethicTxt = doc.splitTextToSize("Alcance psicométrico (AERA / APA / NCME e ITC · Declaración de Helsinki): Este informe documenta rasgos dimensionales de personalidad mediante el protocolo estandarizado BF-ES (IPIP-NEO-120). En contextos profesionales, sus resultados deben interpretarse integrados a la entrevista, la historia personal y el criterio profesional correspondiente.", 174);
  doc.text(ethicTxt, 18, y + 6);
  y += 40;

  // BLOQUE DE FIRMA RESPONSABLE Y FECHA (OPCIONAL SEGÚN CHECKBOX)
  if (includeSig && y < 262) {
    doc.setDrawColor(...MUTED); doc.setLineWidth(0.35);
    doc.line(68, y, 142, y);
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(...INK);
    doc.text(evaluator, 105, y + 5, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...MUTED);
    doc.text("Firma responsable", 105, y + 9.2, { align: "center" });
    doc.text(`Fecha: ${fecha}`, 105, y + 13.4, { align: "center" });
  }

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawHeaderFooter(p, totalPages);
  }
  const fname = `BF-ES_Informe_${safeId}.pdf`;
  if (previewOnly === "arraybuffer") {
    return { fileName: fname, buffer: doc.output("arraybuffer") };
  }
  if (previewOnly === "share") {
    shareOrSavePdfDoc(doc, fname, "Informe Big Five (BF-ES)");
    return;
  }
  if (previewOnly) {
    openPdfDocInModal(doc, fname, "Vista previa del Informe Individual (3 páginas)");
  } else {
    (window.BivecDownload && window.BivecDownload.smartDownload ? await window.BivecDownload.smartDownload(doc.output("blob"), fname) : (doc.save(fname), true));
  }
}

let activeModalPdfDoc = null, activeModalPdfName = "BF-ES.pdf";
function shareOrSavePdfDoc(doc, fname, title) {
  try {
    const blob = doc.output("blob");
    const file = new File([blob], fname, { type: "application/pdf" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: title || fname }).catch(e => {
        if (!e || e.name !== "AbortError") doc.save(fname);
      });
      return;
    }
  } catch (e) {}
  doc.save(fname);
}
function pdfModalAction(act) {
  if (!activeModalPdfDoc) return;
  if (act === "share") shareOrSavePdfDoc(activeModalPdfDoc, activeModalPdfName, activeModalPdfName);
  else activeModalPdfDoc.save(activeModalPdfName);
}
function openPdfDocInModal(doc, fname, titleTxt) {
  activeModalPdfDoc = doc;
  activeModalPdfName = fname;
  const tEl = document.getElementById("pdfModalTitle");
  if (tEl) tEl.textContent = titleTxt || "Vista previa del Informe PDF";
  const proBar = document.getElementById("pdfModalProBar");
  if (proBar) {
    let _hasSessNow = false;
    try { _hasSessNow = Boolean(localStorage.getItem("bivec:session")); } catch(e) {}
    const showEvalBar = Boolean(viewingFromPanel || (PANEL_CODE && !STUDY_CODE) || (!STUDY_CODE && _hasSessNow));
    if (showEvalBar && !isPanelPro()) {
      proBar.style.display = "flex";
      proBar.innerHTML = `<span><strong>Personaliza tus PDFs:</strong> pon tu logo y quita la marca BIVEC en este informe.</span><button type="button" class="btn btn-soft btn-sm" onclick="openStudyPaywall('report_edit');">Poner tu logo (desde $3) ›</button>`;
    } else {
      proBar.style.display = "none";
      proBar.innerHTML = "";
    }
  }
  const wrap = document.getElementById("pdfCanvasWrap");
  wrap.innerHTML = '<div style="padding:2rem;color:#5c6878;font-size:0.88rem;">Generando vista previa...</div>';
  document.getElementById("pdfModal").classList.add("open");
  document.body.style.overflow = "hidden";
  if (!pdfModalHistoryPushed) {
    try { history.pushState({ pdfModal: true }, ""); pdfModalHistoryPushed = true; } catch(e) {}
  }
  if (typeof pdfjsLib !== "undefined") {
    /* workerSrc already configured with SHA-384 blob by BivecLoadPdfJs in ensurePdfLibs */
    const data = doc.output("arraybuffer");
    pdfjsLib.getDocument({ data }).promise.then(async pdf => {
      wrap.innerHTML = "";
      const containerW = Math.max(300, wrap.clientWidth - 20);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const baseVp = page.getViewport({ scale: 1 });
        const scale = Math.min(2.35, Math.max(1.4, containerW / baseVp.width) * dpr);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        wrap.appendChild(canvas);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
      }
    }).catch(() => {
      wrap.innerHTML = '<div style="padding:2rem;color:#5c6878;font-size:0.88rem;">Pulsa <strong>Descargar PDF</strong> para abrir el informe en tu dispositivo.</div>';
    });
  } else if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
    closePdfModal();
    window.BivecDownload.smartDownload(doc.output("blob"), fileName || "Informe_BigFive.pdf");
  } else {
    wrap.innerHTML = '<div style="padding:2rem;color:#5c6878;font-size:0.88rem;">Pulsa <strong>Descargar PDF</strong> para abrir el informe en tu dispositivo.</div>';
  }
}

async function downloadExcel() {
  if (!lastReportData) return;
  try {
    await ensureExcelLib();
  } catch (e) {
    console.warn("[BIVEC BF-ES] ExcelJS load failed, using CSV fallback:", e);
    if (typeof showToast === "function") showToast("Motor Excel no disponible sin conexión; se exportará en formato CSV.", true);
  }
  const { res, normKey, label, evaluator, clinic, scope, fecha } = lastReportData;
  const safeId = (label || "PART-001").replace(/[^a-zA-Z0-9\-_]/g, "_");

  if (typeof ExcelJS !== "undefined") {
    const wb = new ExcelJS.Workbook();
    wb.creator = "BIVEC Open Lab";
    wb.created = new Date();

    const navyFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3A5F" } };
    const softFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF3F8" } };
    const altFill  = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF7F9FC" } };
    const thinBorder = { top:{style:"thin",color:{argb:"FFD5DCE6"}}, left:{style:"thin",color:{argb:"FFD5DCE6"}}, bottom:{style:"thin",color:{argb:"FFD5DCE6"}}, right:{style:"thin",color:{argb:"FFD5DCE6"}} };

    // HOJA 1: INFORME DOMINIOS (CON COLORES, BORDES, CELDAS COMBINADAS Y WRAP TEXT)
    const ws1 = wb.addWorksheet("Informe_Dominios");
    ws1.columns = [{width:28},{width:14},{width:11},{width:14},{width:12},{width:12},{width:13},{width:58}];
    ws1.mergeCells("A1:H1");
    ws1.getCell("A1").value = clinic ? `${clinic.toUpperCase()}: INFORME BIG FIVE (BF-ES)` : "INFORME PSICOMÉTRICO: TEST BIG FIVE (BF-ES · IPIP-NEO-120)";
    ws1.getCell("A1").font = { name:"Calibri", size:13, bold:true, color:{argb:"FFFFFFFF"} };
    ws1.getCell("A1").fill = navyFill;
    ws1.getCell("A1").alignment = { vertical:"middle", horizontal:"left", indent:1 };
    ws1.getRow(1).height = 28;

    const safeXls = (v) => (typeof v === "string" && /^[=+\-@\t\r]/.test(v)) ? ("'" + v) : v;
    const metaRows = [
      ["Evaluado/a", safeXls(label), "Evaluador/a", safeXls(evaluator), "Fecha", safeXls(fecha), "Estudio", safeXls(STUDY_CODE || "Individual")],
      ["Ámbito", safeXls(scope), "Baremo", safeXls(res.normLabel), "Validez", res.valid ? "Protocolo Válido" : "Revisar", "LongString / IRV / r_pers", `${res.maxRun} / ${res.irv.toFixed(2)} / ${res.rPers.toFixed(2)}`]
    ];
    metaRows.forEach((mr, idx) => {
      const r = ws1.addRow(mr);
      r.eachCell((cell, col) => {
        cell.font = { name:"Calibri", size:10, bold: col % 2 === 1, color:{argb: col % 2 === 1 ? "FF1E3A5F" : "FF1B2430"} };
        cell.fill = altFill; cell.border = thinBorder;
        cell.alignment = { vertical:"middle", wrapText:true };
      });
      r.height = 22;
    });
    ws1.addRow([]);

    const h1 = ws1.addRow(["Macrodominio", "Código", "PD (24–120)", "IC 95 %", "POMP %", "Puntaje T", "Nivel", "Síntesis Psicométrica"]);
    h1.height = 24;
    h1.eachCell(c => { c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.alignment = { vertical:"middle", horizontal:"center" }; c.border = thinBorder; });

    res.domains.forEach((d, i) => {
      const r = ws1.addRow([d.name, d.code, d.pd, `[${d.icLow.toFixed(0)} – ${d.icHigh.toFixed(0)}]`, Number(d.pomp.toFixed(1)), Number(d.t.toFixed(1)), d.band, d.desc]);
      r.height = 34;
      r.eachCell((c, col) => {
        c.font = { name:"Calibri", size:10, bold: col === 1 || col === 7 };
        if (i % 2 === 1) c.fill = altFill;
        if (col === 7 && d.band !== "Promedio") c.fill = softFill;
        c.alignment = { vertical:"middle", horizontal: (col >= 2 && col <= 7) ? "center" : "left", wrapText:true };
        c.border = thinBorder;
      });
    });

    ws1.addRow([]);
    const combRow = ws1.addRow(["Estilos combinados", res.combined]);
    ws1.mergeCells(`B${combRow.number}:H${combRow.number}`);
    combRow.height = 36;
    combRow.getCell(1).font = { name:"Calibri", size:10, bold:true, color:{argb:"FF1E3A5F"} };
    combRow.getCell(2).font = { name:"Calibri", size:10 };
    combRow.eachCell(c => { c.fill = softFill; c.border = thinBorder; c.alignment = { vertical:"middle", wrapText:true }; });

    const citeRow = ws1.addRow(["Referencia oficial", "Imbaquingo Castro, J. A. (2026). Test de Personalidad Big Five (BF-ES v1.3.0). BIVEC Open Lab. https://doi.org/10.5281/zenodo.25072172"]);
    ws1.mergeCells(`B${citeRow.number}:H${citeRow.number}`);
    citeRow.getCell(1).font = { name:"Calibri", size:9, bold:true, color:{argb:"FF5C6878"} };
    citeRow.getCell(2).font = { name:"Calibri", size:9, italic:true, color:{argb:"FF5C6878"} };

    // HOJA 2: 30 FACETAS ESTILIZADAS
    const ws2 = wb.addWorksheet("30_Facetas");
    ws2.columns = [{width:26},{width:10},{width:24},{width:12},{width:14},{width:14}];
    const h2 = ws2.addRow(["Dominio", "Código", "Faceta Primaria", "PD (4–20)", "Puntaje T", "Nivel"]);
    h2.height = 24;
    h2.eachCell(c => { c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.alignment = { vertical:"middle", horizontal:"center" }; c.border = thinBorder; });
    res.domains.forEach(d => d.facets.forEach(f => {
      const r = ws2.addRow([d.name, f.code, f.name, f.pd, Number(f.t.toFixed(1)), f.band]);
      r.height = 20;
      r.eachCell((c, col) => {
        c.font = { name:"Calibri", size:10, bold: col === 6 && f.band !== "Promedio" };
        if (f.band !== "Promedio") c.fill = softFill;
        c.alignment = { vertical:"middle", horizontal: (col >= 2 && col !== 3) ? "center" : "left" };
        c.border = thinBorder;
      });
    }));

    // HOJA 3: BASE ESTADÍSTICA HORIZONTAL (1 FILA = 1 PERSONA PARA SPSS / JAMOVI / R)
    const ws3 = wb.addWorksheet("Base_SPSS_Jamovi");
    const spssHeader = ["ID","Estudio","Baremo","Duracion_Seg","LongString","IRV","r_pers","Valido",
      ...res.domains.flatMap(d => [`PD_${d.code}`,`T_${d.code}`,`POMP_${d.code}`]),
      ...res.domains.flatMap(d => d.facets.map(f => f.code)),
      ...Array.from({length:120}, (_,i) => `i${i+1}`)
    ];
    const spssRow = [safeXls(label), safeXls(STUDY_CODE || ""), safeXls(normKey), elapsedSec || "", res.maxRun, Number(res.irv.toFixed(3)), Number(res.rPers.toFixed(3)), res.valid ? "Valido" : "Revisar",
      ...res.domains.flatMap(d => [d.pd, Number(d.t.toFixed(2)), Number(d.pomp.toFixed(2))]),
      ...res.domains.flatMap(d => d.facets.map(f => f.pd)),
      ...answers
    ];
    const h3 = ws3.addRow(spssHeader);
    h3.eachCell(c => { c.font = { name:"Calibri", size:9, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; });
    ws3.addRow(spssRow);

    // HOJA 4: código para comprobar los puntajes, el mismo sistema del QR del PDF
    const cmp = window.BivecInforme ? await window.BivecInforme.comprobar(modeloBf()).catch(() => null) : null, wsC = wb.addWorksheet("Comprobar");
    wsC.columns = [{ width: 12 }, { width: 70 }];
    if (cmp) { wsC.addRow(["Código", cmp.codigo]); wsC.addRow(["Enlace", { text: cmp.url, hyperlink: cmp.url }]); wsC.addRow(["", "Abre el enlace y compara los puntajes con los de este archivo."]); }
    else wsC.addRow(["", "No se pudo crear el código. Descarga el archivo otra vez con conexión a internet."]);

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const xFname = `BF-ES_Informe_${safeId}.xlsx`;
    if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
      await window.BivecDownload.smartDownload(blob, xFname);
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = xFname;
      a.click();
    }
  } else {
    const csvSafeCell = v => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const h = ["ID","Estudio","Baremo","LongString","IRV","r_pers",
      ...res.domains.flatMap(d => [`PD_${d.code}`,`T_${d.code}`]),
      ...Array.from({length:120}, (_,i) => `i${i+1}`)
    ];
    const row = [label, STUDY_CODE || "", normKey, res.maxRun, res.irv.toFixed(3), res.rPers.toFixed(3),
      ...res.domains.flatMap(d => [d.pd, d.t.toFixed(2)]),
      ...answers
    ].map(csvSafeCell);
    const blob = new Blob(["\uFEFF" + h.join(",") + "\n" + row.join(",")], { type: "text/csv;charset=utf-8;" });
    const cFname = `BF-ES_${safeId}.csv`;
    if (window.BivecDownload && typeof window.BivecDownload.smartDownload === "function") {
      await window.BivecDownload.smartDownload(blob, cFname);
    } else {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = cFname; a.click();
    }
  }
}

let _panelLastData = null;
let _panelMainTab = "summary";
let _panelLastFetchTs = 0;

function humanReason(reasons, durSec) {
  if (!reasons || !reasons.length) return "";
  const joined = reasons.join(" ").toLowerCase();
  const out = [];
  if (/r[aá]pid|duraci[oó]n|speed|\btiempo\b|\d\s?ms\b/.test(joined)) out.push(durSec ? `Respondió muy rápido (${fmtDur(durSec)})` : "Respondió muy rápido");
  if (/racha|longstring|id[eé]ntic|varianza|irv|uniform/.test(joined)) out.push("Respuestas repetitivas");
  if (/consisten|r_pers|contradic/.test(joined)) out.push("Patrón inconsistente");
  return out.length ? out.slice(0, 2).join(" · ") : "Revisar respuestas";
}

function renderPanelSkeleton() {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.9rem;">
      <div class="skel" style="width:130px;height:22px;"></div>
      <div style="display:flex;gap:0.4rem;"><div class="skel" style="width:38px;height:38px;"></div><div class="skel" style="width:38px;height:38px;"></div></div>
    </div>
    <div class="rep-banner">
      <div style="width:100%;">
        <div class="skel" style="width:65%;height:26px;margin-bottom:0.6rem;"></div>
        <div class="skel" style="width:42%;height:22px;margin-bottom:0.85rem;"></div>
        <div style="display:flex;gap:0.5rem;"><div class="skel" style="flex:1;height:44px;"></div><div class="skel" style="flex:1;height:44px;"></div></div>
      </div>
    </div>
    <div class="snap-card">
      <div class="skel" style="width:48%;height:18px;margin-bottom:0.9rem;"></div>
      <div class="skel" style="width:100%;height:14px;margin-bottom:0.7rem;"></div>
      <div class="skel" style="width:100%;height:14px;margin-bottom:0.7rem;"></div>
      <div class="skel" style="width:100%;height:14px;margin-bottom:0.7rem;"></div>
      <div class="skel" style="width:100%;height:14px;"></div>
    </div>`;
}

function setPanelMainTab(tab, filterOverride) {
  _panelMainTab = tab === "responses" ? "responses" : "summary";
  const sEl = document.getElementById("panelTabSummary");
  const rEl = document.getElementById("panelTabResponses");
  if (sEl) sEl.style.display = _panelMainTab === "summary" ? "block" : "none";
  if (rEl) rEl.style.display = _panelMainTab === "responses" ? "block" : "none";
  document.querySelectorAll("#view-panel .panel-seg-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.ptab === _panelMainTab);
  });
  if (filterOverride) setPanelRespFilter(filterOverride);
}

function closePanelSettings() {
  const m = document.getElementById("panelSettingsModal");
  if (m) m.classList.remove("open");
}

function openPanelSettings() {
  if (!_panelLastData) return;
  const st = _panelLastData.study;
  const isIndividual = /^IND-/i.test(st.code);
  const hasSuite = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
  const guestPrivateUrl = `${cleanBasePath()}?panel=${encodeURIComponent(st.code)}#key=${encodeURIComponent(PANEL_KEY)}`;
  const wsDef = _panelLastData.workspace_defaults || null;
  let gProf = null, gDef = {};
  if (!wsDef) {
    try { gProf = JSON.parse(localStorage.getItem(`bfes_study_rep_${st.code}`) || "null"); } catch(e) {}
    try { gDef = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch(e) {}
  } else {
    gDef = wsDef;
  }
  const grpEvalVal = (st.report_evaluator !== null && st.report_evaluator !== undefined)
    ? st.report_evaluator
    : ((gProf && gProf.evaluator !== undefined) ? gProf.evaluator : (gDef.evaluator || ""));
  const grpInstVal = st.report_clinic_set
    ? (st.institution || "")
    : ((gProf && gProf.clinic !== undefined) ? gProf.clinic : (st.institution || (gDef.customized ? (gDef.clinic || "") : "")));
  const grpSigVal = (st.report_include_sig !== null && st.report_include_sig !== undefined)
    ? Boolean(st.report_include_sig)
    : ((gProf && gProf.includeSig !== undefined) ? Boolean(gProf.includeSig) : (gDef.includeSig !== false));

  const body = document.getElementById("panelSettingsBody");
  if (!body) return;
  body.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
      <strong style="font-size:1rem;color:var(--ink);">Ajustes de la evaluación</strong>
      <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" aria-label="Cerrar" onclick="closePanelSettings()">×</button>
    </div>
    <div style="margin-bottom:0.9rem;">
      <label style="display:block;font-size:0.78rem;font-weight:600;color:var(--muted);margin-bottom:0.3rem;">Nombre</label>
      <div style="display:flex;gap:0.45rem;">
        <input id="editStudyTitle" type="text" maxlength="100" value="${esc(st.title)}" style="flex:1;height:40px;padding:0 0.7rem;border:1px solid #cbd5e1;border-radius:8px;font-size:0.86rem;font-family:inherit;">
        <button class="btn btn-sm" style="min-height:40px;" onclick="saveStudyTitle()">Guardar</button>
      </div>
    </div>
    ${!isIndividual ? `
    <div style="margin-bottom:0.9rem;padding:0.85rem;background:var(--subtle);border:1px solid var(--line);border-radius:10px;">
      <div style="font-weight:600;font-size:0.82rem;color:var(--accent);margin-bottom:0.5rem;">Encabezado y firma de informes</div>
      <div class="qe-grid" style="margin-top:0;">
        <div><label>Evaluador/a</label><input id="grpRepEval" value="${esc(grpEvalVal)}" placeholder="Ej. Psic. Ana Gómez"></div>
        <div><label>Centro o empresa (opcional)</label><input id="grpRepClinic" value="${esc(grpInstVal)}" placeholder="Vacío = sin institución"></div>
      </div>
      ${buildInlineLogoRowHtml("report_logo")}
      <label class="chk-inline" style="margin:0.65rem 0 0.65rem;background:#fff;font-size:0.8rem;width:100%;">
        <input type="checkbox" id="grpRepSig" ${grpSigVal ? "checked" : ""}>
        Incluir espacio para firma y fecha en cada PDF
      </label>
      <button type="button" class="btn btn-sm" style="width:100%;min-height:40px;" onclick="saveGroupReportProfile()">Guardar encabezado y firma</button>
    </div>` : buildInlineLogoRowHtml("report_logo")}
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
        <div style="font-size:0.75rem;color:var(--muted);">${st.show_results ? "Sí, ven sus resultados" : "No, solo confirmación (recomendado)"}</div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" style="min-height:36px;" onclick="updateStudyField({ show_results: ${st.show_results ? "false" : "true"} }, 'Visibilidad actualizada');closePanelSettings();">${st.show_results ? "Ocultar" : "Mostrar"}</button>
    </div>
    ${!hasSuite ? `
    <div style="margin-bottom:0.9rem;padding:0.7rem 0.8rem;background:#fffbeb;border:1px solid #fde68a;border-radius:9px;font-size:0.78rem;color:#92400e;">
      <strong>Enlace privado (no compartir):</strong>
      <button type="button" class="link-btn" style="text-decoration:underline;color:#92400e;font-weight:600;margin-left:0.25rem;" onclick="copySafe('${esc(guestPrivateUrl)}', this, 'Enlace privado copiado')">Copiar enlace</button>
    </div>` : ""}
    <div style="padding-top:0.75rem;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:0.6rem;">
      <span style="font-size:0.74rem;color:var(--muted);">Código: ${esc(st.code)}</span>
      <button type="button" class="btn btn-ghost btn-sm" style="color:#991b1b;border-color:#fecaca;min-height:38px;" onclick="closePanelSettings();deleteStudy();">Eliminar evaluación</button>
    </div>
  `;
  const jSel = document.getElementById("editStudyJur");
  if (jSel && window.BivecConsent) window.BivecConsent.populateJurisdictionSelect(jSel, st.jurisdiction || "INT", { includeLaw: true });
  document.getElementById("panelSettingsModal").classList.add("open");
}
async function saveStudyLegalProfile() {
  const jurisdiction = document.getElementById("editStudyJur")?.value || "INT";
  const ceish_ref = (document.getElementById("editStudyCeish")?.value || "").trim();
  const ethics_contact = (document.getElementById("editStudyContact")?.value || "").trim();
  const ok = await updateStudyField({ jurisdiction, ceish_ref, ethics_contact }, "País y marco legal actualizados");
  if (ok) closePanelSettings();
}

async function toggleStudyOpenPill(btn) {
  if (!_panelLastData || btn.dataset.busy === "1") return;
  const st = _panelLastData.study;
  const prevOpen = Boolean(st.is_open);
  const nextOpen = !prevOpen;
  btn.dataset.busy = "1";
  // Actualización optimista inmediata
  st.is_open = nextOpen ? 1 : 0;
  btn.classList.toggle("is-open", nextOpen);
  btn.setAttribute("aria-checked", String(nextOpen));
  const lbl = btn.querySelector(".ss-lbl");
  if (lbl) lbl.textContent = nextOpen ? "Enlace activo" : "Enlace cerrado";
  const strip = document.getElementById("panelLinkStrip");
  if (strip) strip.style.display = nextOpen ? "flex" : "none";

  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
      body: JSON.stringify({ is_open: nextOpen })
    });
    if (!res.ok) throw new Error();
    const pCode = _panelLastData?.battery?.partner_code || _panelLastData?.battery?.partner_study_code;
    if (pCode) {
      let sTok = "";
      try { sTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      if (sTok) {
        fetch(`${API_BASE}/api/studies/${encodeURIComponent(pCode)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${sTok}` },
          body: JSON.stringify({ is_open: nextOpen })
        }).catch(() => {});
      }
    }
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    showToast(
      nextOpen ? "Enlace activo" : "Enlace cerrado",
      false,
      () => updateStudyField({ is_open: prevOpen }, prevOpen ? "Enlace activo" : "Enlace cerrado")
    );
  } catch (e) {
    st.is_open = prevOpen ? 1 : 0;
    btn.classList.toggle("is-open", prevOpen);
    btn.setAttribute("aria-checked", String(prevOpen));
    if (lbl) lbl.textContent = prevOpen ? "Enlace activo" : "Enlace cerrado";
    if (strip) strip.style.display = prevOpen ? "flex" : "none";
    showToast("No se pudo cambiar el estado", true);
  } finally {
    btn.dataset.busy = "0";
  }
}

async function manualRefreshPanel(btn) {
  if (btn) btn.classList.add("spinning");
  await loadEvaluatorPanel({ silent: true, userTriggered: true });
  if (btn) setTimeout(() => btn.classList.remove("spinning"), 560);
}

async function loadEvaluatorPanel(opts) {
  opts = opts || {};
  const el = document.getElementById("view-panel");
  const isIndRoute = /^IND-/i.test(PANEL_CODE || "");
  if (!PANEL_KEY) {
    show("view-panel");
    el.innerHTML = `
      <div class="rep-banner"><div><h2 class="rep-h1">Panel de evaluación: ${esc(PANEL_CODE)}</h2><p class="rep-sub">Introduce tu código de acceso o inicia sesión en Mi cuenta para ver los resultados.</p></div></div>
      <div class="field" style="max-width:460px;">
        <label for="manualKeyInput">Código de acceso</label>
        <input id="manualKeyInput" type="password" placeholder="Pega aquí tu código de acceso">
      </div>
      <div class="btn-row">
        <button class="btn btn-sm" onclick="PANEL_KEY=document.getElementById('manualKeyInput').value.trim();try{sessionStorage.setItem('bfes_key_'+PANEL_CODE,PANEL_KEY);}catch(e){}loadEvaluatorPanel();">Entrar al panel</button>
        <a class="btn btn-ghost btn-sm" href="${SUITE_URL_BASE}">Iniciar sesión en Mi cuenta</a>
      </div>
    `;
    return;
  }

  if (!opts.silent) {
    if (!isIndRoute) {
      show("view-panel");
      el.innerHTML = renderPanelSkeleton();
    } else {
      const bl = document.getElementById("bootLoader");
      if (bl) { bl.style.cssText = "display:block;padding:1rem 0;text-align:left"; bl.innerHTML = '<p role="status" style="text-align:center;margin:0 0 1rem;font-size:1rem">Abriendo el informe…</p>' + renderPanelSkeleton(); }
    }
  }
  const wasInReport = document.getElementById("view-report")?.style.display === "block";
  const prevSearch = document.getElementById("respSearchInput")?.value || "";
  const prevFilter = window._panelRespFilter || "all";
  try {
    const prevTotal = _panelLastData && _panelLastData.kpi ? _panelLastData.kpi.total_n : null;
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/summary`, {
      headers: { "Authorization": `Bearer ${PANEL_KEY}` },
      cache: "no-store"
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No autorizado");
    _panelLastFetchTs = Date.now();
    _panelLastData = data;
    window._bfesPanelWsDefaults = data.workspace_defaults || null;
    window._bfesPanelStudyTier = (data.study && data.study.tier) || "free";
    window._bfesPanelEntitlements = data.entitlements || null;
    if (data.workspace_defaults) {
      try {
        localStorage.setItem("bivec:report_defaults", JSON.stringify(data.workspace_defaults));
        if (data.workspace_defaults.logo) localStorage.setItem("bivec:report_logo_dataurl", data.workspace_defaults.logo);
        else localStorage.removeItem("bivec:report_logo_dataurl");
      } catch(e) {}
    }
    if (!window._urlPanelTabApplied) {
      window._urlPanelTabApplied = true;
      if (URL_TAB === "responses") _panelMainTab = "responses";
    }

    const st = data.study, k = data.kpi;
    const isIndividual = /^IND-/i.test(st.code);
    const indPid = isIndividual ? st.code.replace(/^IND-/i, "") : "";
    const baseClean = cleanBasePath();
    const _batShare = data.battery || null;
    const _shareCode = (_batShare && _batShare.role === "stage2" && (_batShare.partner_code || _batShare.partner_study_code)) ? (_batShare.partner_code || _batShare.partner_study_code) : st.code;
    const _sharePM = (_batShare && _batShare.role === "stage2" && window.BivecPanelPartner) ? window.BivecPanelPartner.meta(_batShare.partner_instrument_id) : null;
    const _shareBase = _sharePM ? `${location.origin}${_sharePM.base}` : ((_batShare && _batShare.role === "stage2" && /phq|gad/i.test(String(_batShare.partner_instrument_id || ""))) ? `${location.origin}/test-phq-gad-es/` : baseClean);
    const partUrl = isIndividual
      ? `${_shareBase}?estudio=${encodeURIComponent(_shareCode)}&pid=${encodeURIComponent(indPid)}`
      : `${_shareBase}?estudio=${encodeURIComponent(_shareCode)}`;
    const hasSuite = Boolean((() => { try { return localStorage.getItem("bivec:session"); } catch(e) { return ""; } })());
    const hBrand = document.getElementById("headerBrandLink");
    if (hBrand) {
      hBrand.innerHTML = `<svg style="vertical-align:-7px;margin-right:.5rem;flex:none" viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#142B47"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg><span style="font-weight:500">BIVEC</span><span class="b-sub">Open Lab</span>`;
      hBrand.href = hasSuite ? SUITE_URL_BASE : "../";
    }
    const hsb = document.getElementById("headerSuiteBtn");
    if (hsb) {
      if (hasSuite) {
        hsb.style.display = "none";
      } else {
        hsb.style.display = "inline-flex";
        hsb.href = SUITE_URL_BASE;
        hsb.textContent = "Iniciar sesión";
      }
    }

    const refreshSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`;
    const gearSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
    const topBarHtml = `
      <div class="panel-top-bar">
        ${hasSuite
          ? `<a class="panel-back-link" href="${SUITE_URL_BASE}">← Mis evaluaciones</a>`
          : `<a class="btn btn-sm" style="min-height:36px;" href="${SUITE_URL_BASE}?mode=register&claim=${encodeURIComponent(st.code)}#key=${encodeURIComponent(PANEL_KEY)}">Guardar en mi cuenta</a>`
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

    const firstProtoId = data.recent.length ? data.recent[0].id : null;

    if (opts.silent && prevTotal !== null && k.total_n > prevTotal) {
      const diff = k.total_n - prevTotal;
      showToast(diff === 1 ? "1 nueva respuesta recibida" : `${diff} nuevas respuestas recibidas`);
    } else if (opts.userTriggered) {
      showToast("Actualizado");
    }

    // VISTA DEDICADA PARA EVALUACIÓN INDIVIDUAL (1 PERSONA)
    if (isIndividual) {
      if (k.total_n > 0 && firstProtoId && !window._indAutoOpened && !opts.silent) {
        window._indAutoOpened = true;
        if (await openParticipantReport(firstProtoId, { textContent: "", disabled: false })) return;
      }
      const indBat = data.battery || null;
      const indPartnerCode = indBat ? (indBat.partner_code || indBat.partner_study_code || "") : "";
      const indPMeta = (indBat && window.BivecPanelPartner) ? window.BivecPanelPartner.meta(indBat.partner_instrument_id) : null;
      const indPBase = indPMeta ? (".." + indPMeta.base) : (indBat && indBat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "../test-orientacion-vocacional/" : (indBat && indBat.partner_instrument_id === "cbi-19-es-1.0" ? "../test-burnout-cbi/" : "../test-phq-gad-es/"));
      const indPLbl = indPMeta ? indPMeta.short : (indBat && indBat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "Orientación Vocacional" : (indBat && indBat.partner_instrument_id === "cbi-19-es-1.0" ? "Burnout CBI-19" : "Depresión y Ansiedad"));
      const indPTag = indPMeta ? indPMeta.tag : (indBat && indBat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "HOLLAND" : (indBat && indBat.partner_instrument_id === "cbi-19-es-1.0" ? "CBI-19" : "PHQ/GAD"));
      const waIndUrl = `https://wa.me/?text=${encodeURIComponent(`Hola, te comparto tu enlace para completar la evaluación ${indPartnerCode ? `Big Five + ${indPLbl}` : "Big Five (BF-ES)"}: ${partUrl}`)}`;
      const directIndUrl = `${partUrl}&directo=1`;
      const iPlaySvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
      const iSendSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
      const iCopySvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
      const iDocSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
      el.innerHTML = `
        ${topBarHtml}
        ${indPartnerCode ? `<div class="bat-stage-bar"><span class="bat-stage-btn active"><span>${indBat.role === "stage2" ? "2" : "1"}. Big Five</span><span class="bat-stage-tag">${k.total_n}</span></span><a class="bat-stage-btn" href="${indPBase}?panel=${encodeURIComponent(indPartnerCode)}"><span>${indBat.role === "stage2" ? "1" : "2"}. ${indPLbl}</span><span class="bat-stage-tag">${Number(indBat.partner_total_n || 0)}</span></a></div>` : ""}
        <div class="rep-banner">
          <div style="width:100%;">
            <h2 class="rep-h1">${esc(st.title)}</h2>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">
              <span class="inst-meta-pill">${indPartnerCode ? `2 tests unidos · BF-ES + ${indPTag}` : "Big Five · BF-ES"}</span>
              ${statusPillHtml}
              <span style="font-size:0.8rem;color:${k.total_n > 0 ? "var(--ok)" : "var(--muted)"};font-weight:600;">${k.total_n > 0 ? "● Completada" : "Pendiente"}</span>
            </div>
          </div>
          <div class="panel-actions">
            ${k.total_n > 0 && firstProtoId
              ? `<button class="btn btn-primary-act" onclick="openParticipantReport(${firstProtoId}, this)">${iDocSvg}<span>Abrir informe (PDF y Excel)</span></button>`
              : `<a class="btn btn-primary-act" href="${directIndUrl}">${iPlaySvg}<span>Aplicar aquí</span></a>
                 <a class="btn btn-soft btn-sec-act" href="${waIndUrl}" target="_blank" rel="noopener noreferrer">${iSendSvg}<span>WhatsApp</span></a>
                 <button class="btn btn-ghost btn-sec-act" onclick="copySafe('${esc(partUrl)}', this, 'Enlace copiado')">${iCopySvg}<span>Copiar enlace</span></button>`
            }
          </div>
          ${!indPartnerCode ? `
          <div style="margin-top:0.7rem;padding-top:0.7rem;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:0.55rem;flex-wrap:wrap;width:100%;">
            <span style="font-size:0.78rem;color:var(--muted);">¿Aplicar también <strong>otro instrumento</strong> (Vocacional, PHQ/GAD o Burnout) a esta persona?</span>
            <button type="button" class="btn btn-soft btn-sm" style="min-height:34px;font-size:0.76rem;" onclick="attachPhqToIndividualBf(this)">Agregar otro test, gratis</button>
          </div>` : ""}
        </div>
        <div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:13px;padding:1rem 1.15rem;font-size:0.83rem;color:var(--muted);line-height:1.5;box-shadow:0 1px 2px rgba(15,23,42,0.03), 0 4px 12px -2px rgba(15,23,42,0.03);">
          ${k.total_n > 0
            ? `<strong style="color:var(--ink);">Respuestas listas.</strong> Abre el informe para ver el PDF de 3 páginas, descargar el Excel o editar encabezado y firma.`
            : (indPartnerCode ? `Este enlace ya une ambos tests seguidos: al terminar Big Five, la persona pasa directo a ${esc(indPLbl)} con el mismo código.` : `El informe PDF y el Excel se activan automáticamente en cuanto la persona termine.`)
          }
        </div>
      `;
      if (!(opts.silent && wasInReport)) show("view-panel");
      return;
    }

    if (URL_PROTO && !window._urlProtoOpened && data.recent.some(r => Number(r.id) === URL_PROTO)) {
      window._urlProtoOpened = true;
      if (await openParticipantReport(URL_PROTO, { textContent: "", disabled: false })) return;
    }

    // VISTA GRUPAL MINIMALISTA ESTILO GOOGLE FORMS
    const bat = data.battery || null;
    const batPartnerCode = bat ? (bat.partner_code || bat.partner_study_code || "") : "";
    const batMatches = (bat && bat.matches && typeof bat.matches === "object") ? bat.matches : {};
    const batPartnerTotal = bat ? Number(bat.partner_total_n ?? bat.partner_n ?? 0) : 0;
    const batIsStage2 = bat?.role === "stage2";
    const batPMeta = (bat && window.BivecPanelPartner) ? window.BivecPanelPartner.meta(bat.partner_instrument_id) : null;
    const batIsClinical = Boolean(!batPMeta || batPMeta.family === "phq-gad");
    const batPBase = batPMeta ? (".." + batPMeta.base) : (bat && bat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "../test-orientacion-vocacional/" : (bat && bat.partner_instrument_id === "cbi-19-es-1.0" ? "../test-burnout-cbi/" : "../test-phq-gad-es/"));
    const batPLbl = batPMeta ? batPMeta.short : (bat && bat.partner_instrument_id === "onet-mini-ip-es-1.0" ? "Orientación Vocacional" : (bat && bat.partner_instrument_id === "cbi-19-es-1.0" ? "Burnout CBI-19" : "Depresión / Ansiedad"));
    const batSwitcherHtml = batPartnerCode
      ? `<div class="bat-stage-bar">
           <span class="bat-stage-btn active"><span>${batIsStage2 ? "2" : "1"}. Big Five</span><span class="bat-stage-tag">${k.total_n}</span></span>
           <a class="bat-stage-btn" href="${batPBase}?panel=${encodeURIComponent(batPartnerCode)}"><span>${batIsStage2 ? "1" : "2"}. ${batPLbl}</span><span class="bat-stage-tag">${batPartnerTotal}</span>${(batIsClinical && Number(bat.partner_alert_n || 0) > 0) ? `<span class="bat-alert-tag">⚠ ${bat.partner_alert_n} alerta Preg. 9</span>` : ""}</a>
         </div>`
      : "";
    const isProPanel = isPanelPro(data);
    let rowsHtml = "";
    let mobRespHtml = "";
    if (!data.recent.length) {
      rowsHtml = `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:1.6rem;">Aún no hay respuestas. Envía el enlace para comenzar.</td></tr>`;
      mobRespHtml = `<div style="background:#fff;border:1px solid rgba(15,23,42,0.08);border-radius:12px;text-align:center;color:var(--muted);padding:1.4rem;font-size:0.84rem;">Aún no hay respuestas. Envía el enlace para comenzar.</div>`;
    } else {
      data.recent.forEach(r => {
        const dt = fmtDateTime(r.created_at);
        const dtTitle = r.created_at ? new Date(r.created_at * 1000).toLocaleString("es") : "";
        const durTxt = fmtDur(r.duration_sec);
        const ok = r.normative_tier !== "quarantine";
        const hReason = ok ? "" : humanReason(r.reasons, r.duration_sec);
        const techTitle = `LongString: ${r.longstring} · Consistencia: ${(r.r_pers_x100/100).toFixed(2)}`;
        const rawPid = (r.participant_code || "").trim();
        const rosterNm = window.BivecLocalRoster ? window.BivecLocalRoster.getName(rawPid) : "";
        const pLabel = rosterNm ? `${esc(rosterNm)} <span style="font-weight:500;color:var(--muted);font-size:0.78rem;">(${esc(rawPid)})</span>` : esc(rawPid || "Anónimo");
        const normPid = rawPid.toLowerCase();
        const partnerMatch = (batPartnerCode && normPid && normPid !== "anónimo") ? (batMatches[normPid] || null) : null;
        const batDone = Boolean(partnerMatch);
        const batBadge = batPartnerCode
          ? (batDone
              ? ` <a class="resp-bat-pill" style="text-decoration:none;" href="${batPBase}?panel=${encodeURIComponent(batPartnerCode)}&proto=${encodeURIComponent(partnerMatch.id)}&tab=responses" onclick="event.stopPropagation()">${batIsStage2 ? "Parte 1 ✓" : "Parte 2 ✓"}${(batIsClinical && partnerMatch.item9) ? " · ⚠" : ""}</a>`
              : ` <span style="font-size:0.71rem;color:var(--muted);">· ${batIsStage2 ? "Falta parte 1" : "Falta parte 2"}</span>`)
          : "";
        const qSearch = esc((`${rosterNm} ${r.participant_code || "Anónimo"} ${hReason}`).toLowerCase());
        const pidSort = esc((r.participant_code || "zzzz").toLowerCase());
        rowsHtml += `
          <tr class="resp-item-row" data-valid="${ok ? "1" : "0"}" data-q="${qSearch}" data-ts="${r.created_at || 0}" data-pid="${pidSort}" data-dur="${r.duration_sec || 0}">
            <td><strong>${pLabel}</strong>${batBadge}</td>
            <td style="white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--muted);" title="${esc(dtTitle)}">${dt}</td>
            <td style="white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--muted);">${durTxt}</td>
            <td title="${esc(techTitle)}">${ok ? `<span class="badge-done">Completa</span>` : `<span class="badge-rev">Revisar</span> <span style="font-size:0.76rem;color:var(--muted);margin-left:0.3rem;">${esc(hReason)}</span>`}</td>
            <td style="text-align:right;"><button class="btn btn-ghost btn-sm" style="min-height:32px;padding:0 0.65rem;font-size:0.78rem;" onclick="openParticipantReport(${r.id}, this)">Informe ›</button></td>
          </tr>`;
        mobRespHtml += `
          <button type="button" class="resp-card-tap resp-item-card" data-valid="${ok ? "1" : "0"}" data-q="${qSearch}" data-ts="${r.created_at || 0}" data-pid="${pidSort}" data-dur="${r.duration_sec || 0}" onclick="openParticipantReport(${r.id}, this)">
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;gap:0.45rem;margin-bottom:0.2rem;flex-wrap:wrap;">
                <strong style="font-size:0.92rem;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${pLabel}</strong>${batBadge}
                ${ok ? "" : `<span class="badge-rev">Revisar</span>`}
              </div>
              <div style="font-size:0.77rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${dt} · ${durTxt}${hReason ? ` · ${esc(hReason)}` : ""}</div>
            </div>
            <span style="color:#94a3b8;font-size:1.25rem;line-height:1;flex-shrink:0;">›</span>
          </button>`;
      });
    }

    // Vista rápida de los 5 factores del grupo (lectura humana primero + T discreto)
    let snapHtml = "";
    if (k.total_n > 0 && data.recent.length) {
      const validPool = data.recent.filter(r => r.normative_tier !== "quarantine");
      const snapPool = validPool.length ? validPool : data.recent;
      const snapNote = validPool.length && k.flagged_n > 0
        ? `Promedio de ${validPool.length} respuestas consistentes`
        : (!validPool.length ? `Vista preliminar (${snapPool.length})` : `${validPool.length} respuestas`);
      const srvMeans = (k && k.means_t && typeof k.means_t === "object") ? k.means_t : null;
      const snapRows = DOMAINS.map(d => {
        const key = `t_${d.code.toLowerCase()}`;
        const srvVal = srvMeans ? Number(srvMeans[d.code]) : NaN;
        const meanT = (Number.isFinite(srvVal) && srvVal > 0) ? srvVal : (snapPool.reduce((acc, r) => acc + ((r[key] || 500) / 10), 0) / snapPool.length);
        const leftPct = Math.max(4, Math.min(96, ((meanT - 20) / 60) * 100));
        const lvl = meanT < 44.8 ? "Bajo" : (meanT > 55.2 ? "Alto" : "Promedio");
        return `
          <div class="snap-row">
            <div class="snap-head">
              <strong>${d.name}</strong>
              <span style="font-variant-numeric:tabular-nums;"><strong style="color:var(--accent);">${lvl}</strong> <span style="color:var(--muted);">· T ${meanT.toFixed(0)}</span></span>
            </div>
            <div class="snap-track"><div class="snap-band"></div><div class="snap-mid"></div><div class="snap-dot" style="left:${leftPct.toFixed(1)}%;"></div></div>
          </div>`;
      }).join("");
      snapHtml = `
        <div class="snap-card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.85rem;">
            <strong style="font-size:0.9rem;color:var(--ink);">Perfil del grupo (5 factores)</strong>
            <span style="font-size:0.75rem;color:var(--muted);">${snapNote}</span>
          </div>
          ${snapRows}
        </div>`;
    } else {
      snapHtml = `<div class="snap-card" style="text-align:center;color:var(--muted);padding:1.6rem 1rem;font-size:0.85rem;">Cuando llegue la primera respuesta, verás aquí el perfil gráfico del grupo y podrás descargar el PDF y Excel.</div>`;
    }

    const validPct = k.total_n ? ((k.valid_n / k.total_n) * 100).toFixed(1) : "0.0";
    const flagPct = k.total_n ? ((k.flagged_n / k.total_n) * 100).toFixed(1) : "0.0";
    const consortTxt = `Se recolectaron N = ${k.total_n} protocolos mediante el Test Big Five (BF-ES · IPIP-NEO-120; Imbaquingo Castro, 2026). Aplicando criterios automáticos de validez de respuesta (duración, consistencia intra-sujeto y rachas idénticas), se marcaron n = ${k.flagged_n} protocolos (${flagPct} %) para revisión, conformando una muestra analítica válida de n = ${k.valid_n} (${validPct} %).`;
    const waGrpUrl = `https://wa.me/?text=${encodeURIComponent(`Hola, te comparto el enlace para completar la evaluación Big Five (BF-ES): ${partUrl}`)}`;
    const showFilters = k.flagged_n > 0 && k.total_n > 3;
    const showSearch = k.total_n > 3;

    const gPdfSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
    const gXlsSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`;
    const gCopySvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
    const gSendSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
    const gLockSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

    el.innerHTML = `
      ${topBarHtml}
      ${batSwitcherHtml}
      <div class="rep-banner">
        <div style="width:100%;">
          <h2 class="rep-h1">${esc(st.title)}</h2>
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-top:0.45rem;">
            <span class="inst-meta-pill">Big Five · BF-ES</span>
            ${statusPillHtml}
          </div>
          <div class="hero-kpi-line">
            <span class="hero-kpi-num">${k.total_n}</span>
            <span class="hero-kpi-cap">${k.total_n === 1 ? "respuesta" : "respuestas"} de ${st.max_export_rows || 200} personas</span>
            ${(!isProPanel && (st.max_export_rows || 200) <= 200) ? `<button type="button" class="hero-upgrade-chip" onclick="openStudyPaywall('study_cap')">+ Ampliar a 500</button>` : ""}
            ${k.flagged_n > 0 ? `<button type="button" class="hero-flag-chip" onclick="setPanelMainTab('responses','flagged')">${k.flagged_n} por revisar ›</button>` : ""}
          </div>
        </div>
        <div class="panel-actions ${k.total_n > 0 ? "grp-bar" : "pair-equal"}">
          ${k.total_n > 0
            ? `<button id="grpPdfBtn" class="btn btn-primary-act" onclick="abrirInformeGrupo(this)">${gPdfSvg}<span>Ver informe del grupo</span></button>
               <button id="grpXlsBtn" class="btn btn-soft btn-sec-act" onclick="downloadGroupExcel(this, false)">${gXlsSvg}<span>Excel del grupo</span></button>
               <button type="button" class="btn btn-ghost btn-icon" title="Compartir Excel del grupo" aria-label="Compartir Excel del grupo" onclick="downloadGroupExcel(document.getElementById('grpXlsBtn'), true)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></button>`
            : `<a class="btn btn-primary-act" href="${waGrpUrl}" target="_blank" rel="noopener noreferrer">${gSendSvg}<span>WhatsApp</span></a>
               <button class="btn btn-soft btn-sec-act" onclick="copySafe('${esc(partUrl)}', this, 'Enlace copiado')">${gCopySvg}<span>Copiar enlace</span></button>
               <div class="locked-acts-row">
                 <button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">${gLockSvg}<span>Resumen del grupo (PDF)</span></button>
                 <button type="button" class="btn btn-ghost btn-locked" disabled title="Disponible al recibir la primera respuesta">${gLockSvg}<span>Excel del grupo</span></button>
               </div>
               <p class="locked-hint">El resumen PDF y el Excel se habilitan automáticamente al recibir la primera respuesta.</p>`
          }
        </div>
        ${k.total_n >= 2 ? (isProPanel
          ? `<div style="margin-top:0.65rem;width:100%;">
               <button id="grpZipBtn" type="button" class="btn btn-soft btn-sm" style="width:100%;min-height:42px;" onclick="downloadGroupIndividualZip(this)">${gPdfSvg}<span>${batPartnerCode ? `Descargar PDFs de ambos tests (.zip · ${k.total_n})` : `1 PDF por persona en 1 clic (${k.total_n} · .zip)`}</span></button>
             </div>`
          : `<div style="margin-top:0.65rem;width:100%;">
               <button id="grpZipBtn" type="button" class="btn-pro-zip" onclick="openStudyPaywall('study_zip')">
                 <span style="display:inline-flex;align-items:center;gap:0.45rem;">${gLockSvg}<span>${batPartnerCode ? `PDFs unidos de ambos tests (${k.total_n} · .zip)` : `1 PDF por persona en 1 clic (${k.total_n} archivos .zip)`}</span></span>
                 <span style="font-size:0.71rem;font-weight:700;padding:0.16rem 0.5rem;border-radius:999px;background:#E2E8F0;color:#1E293B;white-space:nowrap;">$29</span>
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
          <button type="button" class="btn btn-ghost" data-copy-url="${esc(partUrl)}" onclick="copySafe(this.dataset.copyUrl, this, 'Enlace copiado')">${gCopySvg}<span>Copiar</span></button>
          <a class="btn btn-soft" href="${waGrpUrl}" target="_blank" rel="noopener noreferrer">${gSendSvg}<span>WhatsApp</span></a>
        </div>
      </div>` : ""}

      <div class="panel-seg-tabs" role="tablist">
        <button type="button" class="panel-seg-btn ${_panelMainTab === "summary" ? "active" : ""}" data-ptab="summary" onclick="setPanelMainTab('summary')">Resumen</button>
        <button type="button" class="panel-seg-btn ${_panelMainTab === "responses" ? "active" : ""}" data-ptab="responses" onclick="setPanelMainTab('responses')">Respuestas (${k.total_n})</button>
      </div>

      <div id="panelTabSummary" style="display:${_panelMainTab === "summary" ? "block" : "none"};">
        ${k.total_n > 0 ? `<div class="funnel-strip"><span>Enlace enviado</span><span>→</span><span><strong>${k.total_n}</strong> completaron</span><span>·</span><span><strong>${k.valid_n}</strong> válidas (${validPct} %)</span></div>` : ""}
        ${snapHtml}
        <p style="margin:1rem 0 0;font-size:0.92rem;color:var(--muted);">Anexos gratis para tu tesis o tu informe</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.5rem;">
          <button type="button" class="btn btn-soft btn-sm" onclick="openPanelConsentAnexo()">Consentimiento informado</button>
          <button type="button" class="btn btn-soft btn-sm" ${k.total_n === 0 ? `disabled style="opacity:0.5;cursor:not-allowed;" title="Disponible al recibir la primera respuesta"` : `onclick="openPanelVerificationAnexo()"`}>Certificado de aplicación</button>
          <button type="button" class="btn btn-soft btn-sm" onclick="openPanelLocalRoster()">${window.BivecLocalRoster && window.BivecLocalRoster.count() > 0 ? `Lista de nombres (${window.BivecLocalRoster.count()} cargados)` : "Lista de nombres (privada)"}</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="openPanelApaDrawer()">Cita APA 7 para tesis</button>
        </div>
        ${(!isIndRoute && window.BivecGroupNetwork) ? window.BivecGroupNetwork.renderCardHtml({
          containerId: "bfGroupNetCard",
          totalN: k.total_n,
          title: "Red de Facetas Puente Big Five (Estándar BIVEC-PSY)",
          subtitle: "Estima la red de correlaciones parciales EBICglasso entre las facetas de N, E, O, A y C de este grupo (10 facetas núcleo con N < 80; 30 facetas desde N ≥ 80)."
        }) : ""}
        <details class="adv-disc" style="margin-top:0.65rem;padding:0.7rem 0.9rem;">
          <summary>Texto para tesis y descargas extra</summary>
          <div style="margin-top:0.65rem;color:var(--ink);font-size:0.81rem;line-height:1.55;">
            ${k.total_n > 0 ? `<div id="consortText" style="margin-bottom:0.6rem;">${consortTxt}</div>` : ""}
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;">
              ${k.total_n > 0 ? `<button type="button" class="btn btn-ghost btn-sm" onclick="copyTextValue('consortText', this)">Copiar resumen</button>
              <button type="button" class="btn btn-ghost btn-sm" onclick="downloadGroupPDF(this, 'preview')">Hoja técnica (PDF)</button>
              ${k.valid_n > 0 && k.flagged_n > 0 ? `<button type="button" class="btn btn-ghost btn-sm" onclick="downloadGroupExcel(document.getElementById('grpXlsBtn'), false, true)">Excel solo consistentes (${k.valid_n})</button>` : ""}` : ""}
            </div>
            <div style="color:var(--muted);font-size:0.77rem;">El PDF grupal, el Anexo verificable con QR y el Excel incluyen constancia de consentimiento informado (${esc(data.consent_audit?.legal_framework || "Marco ético internacional")}) y cero nombres ni documentos de identidad en servidor.</div>
          </div>
        </details>
      </div>

      <div id="panelTabResponses" style="display:${_panelMainTab === "responses" ? "block" : "none"};">
        ${k.total_n > data.recent.length ? `<div style="font-size:0.78rem;color:var(--muted);margin-bottom:0.65rem;">Mostrando las ${data.recent.length} más recientes; descarga <strong>Excel (.xlsx)</strong> para ver las ${k.total_n}.</div>` : ""}
        ${(showFilters || showSearch) ? `<div class="resp-toolbar">
          ${showFilters ? `<div class="resp-tabs" role="tablist" aria-label="Filtrar respuestas">
            <button type="button" class="resp-tab active" data-rf="all" onclick="setPanelRespFilter('all')">Todas (${k.total_n})</button>
            <button type="button" class="resp-tab" data-rf="valid" onclick="setPanelRespFilter('valid')">Completas (${k.valid_n})</button>
            <button type="button" class="resp-tab" data-rf="flagged" onclick="setPanelRespFilter('flagged')">Revisar (${k.flagged_n})</button>
          </div>` : ""}
          ${showSearch ? `<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;flex:1 1 auto;justify-content:flex-end;">
            <input type="hidden" id="respSortSelect" value="${window._panelRespSort || "newest"}">
            <div id="respSortDrop" class="csort">
              <button type="button" class="csort-btn" aria-haspopup="listbox" aria-expanded="false" onclick="toggleRespSortDrop(event)">
                <span id="respSortLbl">${({ newest:"Más recientes", oldest:"Más antiguas", pid:"Código A–Z", fastest:"Menor duración" })[window._panelRespSort || "newest"]}</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div class="csort-menu" role="listbox">
                <button type="button" class="csort-opt ${(window._panelRespSort||"newest")==="newest"?"active":""}" onclick="pickRespSort('newest','Más recientes')"><span>Más recientes</span>${(window._panelRespSort||"newest")==="newest"?"<span>✓</span>":""}</button>
                <button type="button" class="csort-opt ${window._panelRespSort==="oldest"?"active":""}" onclick="pickRespSort('oldest','Más antiguas')"><span>Más antiguas</span>${window._panelRespSort==="oldest"?"<span>✓</span>":""}</button>
                <button type="button" class="csort-opt ${window._panelRespSort==="pid"?"active":""}" onclick="pickRespSort('pid','Código A–Z')"><span>Código A–Z</span>${window._panelRespSort==="pid"?"<span>✓</span>":""}</button>
                <button type="button" class="csort-opt ${window._panelRespSort==="fastest"?"active":""}" onclick="pickRespSort('fastest','Menor duración')"><span>Menor duración</span>${window._panelRespSort==="fastest"?"<span>✓</span>":""}</button>
              </div>
            </div>
            <input id="respSearchInput" class="resp-search" type="search" placeholder="Buscar código..." oninput="applyPanelRespFilters()">
          </div>` : ""}
        </div>` : ""}
        <div class="tbl-wrap panel-tbl-wrap">
          <table>
            <thead><tr><th>Participante</th><th>Fecha</th><th>Duración</th><th>Calidad</th><th style="text-align:right;">Informe</th></tr></thead>
            <tbody id="panelRespTbody">${rowsHtml}</tbody>
          </table>
        </div>
        <div id="panelRespMob" class="mob-resp-list">${mobRespHtml}</div>
        <div id="respEmptyFilter" class="resp-empty-filter">No hay respuestas que coincidan con este filtro.</div>
      </div>
    `;
    window._panelRespFilter = opts.silent ? prevFilter : "all";
    document.querySelectorAll(".resp-tab").forEach(b => b.classList.toggle("active", b.dataset.rf === window._panelRespFilter));
    const sInp = document.getElementById("respSearchInput");
    if (sInp && opts.silent && prevSearch) sInp.value = prevSearch;
    applyPanelRespFilters();
    if (!isIndRoute && window.BivecGroupNetwork) {
      window.BivecGroupNetwork.wireCard("bfGroupNetCard", {
        family: "bf-es",
        exportUrl: `${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/export`,
        headers: PANEL_KEY ? { "Authorization": `Bearer ${PANEL_KEY}` } : {}
      });
    }
    if (!(opts.silent && wasInReport)) show("view-panel");
  } catch (e) {
    if (!opts.silent) {
      show("view-panel");
      el.innerHTML = `<h2 class="rep-h1">No se pudo abrir la evaluación</h2><p>${esc(e.message || "Revisa tu conexión e inténtalo de nuevo.")}</p><button type="button" class="btn btn-sm" onclick="loadEvaluatorPanel()">Reintentar</button> <a class="btn btn-ghost btn-sm" href="./">Volver al inicio</a>`;
    }
  }
}

document.addEventListener("click", e => {
  document.querySelectorAll("details.more-drop[open]").forEach(d => {
    if (!d.contains(e.target)) d.open = false;
  });
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && PANEL_CODE && PANEL_KEY && document.getElementById("view-panel")?.style.display === "block") {
    if (Date.now() - _panelLastFetchTs > 20000) loadEvaluatorPanel({ silent: true });
  }
});

function toggleCustomSel(id, ev) {
  ev.stopPropagation();
  const el = document.getElementById(id + "Drop");
  if (!el) return;
  document.querySelectorAll(".csort.open").forEach(other => {
    if (other !== el) {
      other.classList.remove("open");
      const ob = other.querySelector(".csort-btn");
      if (ob) ob.setAttribute("aria-expanded", "false");
    }
  });
  const on = el.classList.toggle("open");
  const btn = el.querySelector(".csort-btn");
  if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
}
function syncCustomSel(id, val) {
  const hid = document.getElementById(id);
  if (hid) hid.value = val;
  const el = document.getElementById(id + "Drop");
  if (!el) return;
  let matchedLbl = null;
  el.querySelectorAll(".csort-opt").forEach(b => {
    const active = b.dataset.val === val;
    b.classList.toggle("active", active);
    const spans = b.querySelectorAll("span");
    if (active) {
      if (spans[0]) matchedLbl = spans[0].textContent;
      if (spans.length === 1) b.insertAdjacentHTML("beforeend", "<span>✓</span>");
    } else if (spans.length > 1) {
      spans[1].remove();
    }
  });
  const lblEl = document.getElementById(id + "Lbl");
  if (lblEl && matchedLbl) lblEl.textContent = matchedLbl;
}
function pickCustomSel(id, val, lbl) {
  syncCustomSel(id, val);
  const lblEl = document.getElementById(id + "Lbl");
  if (lblEl && lbl) lblEl.textContent = lbl;
  const el = document.getElementById(id + "Drop");
  if (el) {
    el.classList.remove("open");
    const btn = el.querySelector(".csort-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }
}

function toggleRespSortDrop(ev) {
  ev.stopPropagation();
  const el = document.getElementById("respSortDrop");
  if (!el) return;
  document.querySelectorAll(".csort.open").forEach(other => {
    if (other !== el) {
      other.classList.remove("open");
      const ob = other.querySelector(".csort-btn");
      if (ob) ob.setAttribute("aria-expanded", "false");
    }
  });
  const on = el.classList.toggle("open");
  const btn = el.querySelector(".csort-btn");
  if (btn) btn.setAttribute("aria-expanded", on ? "true" : "false");
}
function pickRespSort(val, lbl) {
  window._panelRespSort = val;
  const hid = document.getElementById("respSortSelect");
  if (hid) hid.value = val;
  const lblEl = document.getElementById("respSortLbl");
  if (lblEl) lblEl.textContent = lbl;
  const el = document.getElementById("respSortDrop");
  if (el) {
    el.classList.remove("open");
    el.querySelectorAll(".csort-opt").forEach(b => {
      const active = b.getAttribute("onclick")?.includes(`'${val}'`);
      b.classList.toggle("active", Boolean(active));
      const spans = b.querySelectorAll("span");
      if (active && spans.length === 1) b.insertAdjacentHTML("beforeend", "<span>✓</span>");
      if (!active && spans.length > 1) spans[1].remove();
    });
  }
  applyPanelRespFilters();
}
document.addEventListener("click", (e) => {
  document.querySelectorAll(".csort.open").forEach(rd => {
    if (!rd.contains(e.target)) {
      rd.classList.remove("open");
      const btn = rd.querySelector(".csort-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
});

function setPanelRespFilter(mode) {
  window._panelRespFilter = mode || "all";
  document.querySelectorAll(".resp-tab").forEach(b => b.classList.toggle("active", b.dataset.rf === window._panelRespFilter));
  applyPanelRespFilters();
}

function applyPanelRespFilters() {
  const mode = window._panelRespFilter || "all";
  const q = (document.getElementById("respSearchInput")?.value || "").trim().toLowerCase();
  const sortMode = document.getElementById("respSortSelect")?.value || "newest";
  const cmp = (a, b) => {
    if (sortMode === "oldest") return (Number(a.dataset.ts) || 0) - (Number(b.dataset.ts) || 0);
    if (sortMode === "pid") return (a.dataset.pid || "").localeCompare(b.dataset.pid || "", "es");
    if (sortMode === "fastest") return (Number(a.dataset.dur) || 0) - (Number(b.dataset.dur) || 0);
    return (Number(b.dataset.ts) || 0) - (Number(a.dataset.ts) || 0);
  };
  const tbody = document.getElementById("panelRespTbody");
  const mob = document.getElementById("panelRespMob");
  if (tbody) {
    const trs = [...tbody.querySelectorAll(".resp-item-row")];
    trs.sort(cmp).forEach(el => tbody.appendChild(el));
  }
  if (mob) {
    const cds = [...mob.querySelectorAll(".resp-item-card")];
    cds.sort(cmp).forEach(el => mob.appendChild(el));
  }
  const rows = document.querySelectorAll(".resp-item-row");
  const cards = document.querySelectorAll(".resp-item-card");
  if (!rows.length && !cards.length) return;
  let visibleCount = 0;
  const match = el => {
    const isV = el.dataset.valid === "1";
    const okTab = mode === "all" || (mode === "valid" && isV) || (mode === "flagged" && !isV);
    const okQ = !q || (el.dataset.q || "").includes(q);
    return okTab && okQ;
  };
  rows.forEach(tr => {
    const showIt = match(tr);
    tr.style.display = showIt ? "" : "none";
    if (showIt) visibleCount++;
  });
  cards.forEach(cd => {
    cd.style.display = match(cd) ? "" : "none";
  });
  const emptyEl = document.getElementById("respEmptyFilter");
  if (emptyEl) emptyEl.style.display = visibleCount === 0 ? "block" : "none";
}

function copyCodedLink(baseUrl, btn) {
  const pid = (document.getElementById("pidGenInput")?.value || "").trim().replace(/[^a-zA-Z0-9\-_.]/g, "").slice(0, 24);
  if (!pid) { alert("Escribe primero un código corto (ej. PAC-01)."); return; }
  copySafe(`${baseUrl}&pid=${encodeURIComponent(pid)}`, btn, `Copiado (${pid})`);
}

async function downloadGroupPDF(btn, mode) {
  const orig = btn.innerHTML;
  btn.disabled = true; btn.textContent = mode === "preview" ? "Generando vista..." : "Generando PDF...";
  try {
    await ensurePdfLibs(mode === "preview");
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("No se pudo cargar el motor PDF.");
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/export`, {
      headers: { "Authorization": `Bearer ${PANEL_KEY}` }
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo cargar el estudio.");
    const rows = data.rows || [];
    if (!rows.length) { showToast("Aún no hay respuestas para generar el informe grupal.", true); return; }

    const validRows = rows.filter(r => r.normative_tier !== "quarantine");
    const flagRows = rows.length - validRows.length;
    const pool = validRows.length ? validRows : rows;
    const usingFallback = validRows.length === 0;
    const isSingle = pool.length === 1;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const NAVY = [30, 58, 95], INK = [27, 36, 48], MUTED = [92, 104, 120], SOFT = [244, 247, 250], LINE = [218, 225, 234];
    const wsDef = data.workspace_defaults || null;
    let rDef = wsDef || {}, gProf = null;
    if (!wsDef) {
      try { rDef = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch(e) {}
      try { gProf = JSON.parse(localStorage.getItem(`bfes_study_rep_${data.study.code}`) || "null"); } catch(e) {}
    }
    const stInfo = data.study || {};
    const defEval = (stInfo.report_evaluator || rDef.evaluator || "").trim().toLowerCase();
    const rawOrg = stInfo.report_clinic_set
      ? (stInfo.institution || "").trim()
      : ((gProf && gProf.clinic !== undefined)
          ? gProf.clinic.trim()
          : (rDef.customized ? (rDef.clinic || "").trim() : ((stInfo.institution || rDef.clinic || "").trim())));
    const headerOrg = (rawOrg && rawOrg.toLowerCase() !== defEval) ? rawOrg : "";
    const kickerTxt = headerOrg ? `${headerOrg.toUpperCase()} · BF-ES (BIG FIVE 120)` : "INFORME TÉCNICO GRUPAL · BF-ES (BIG FIVE 120)";
    const scopeMap = {
      investigacion: "Investigación", tesis: "Investigación",
      clinica: "Clínica",
      organizaciones: "Organizaciones", org: "Organizaciones", rrhh: "Organizaciones",
      educacion: "Educación", docencia: "Educación", educativo: "Educación",
      general: "Evaluación grupal", otro: "Evaluación grupal"
    };
    const scopeLbl = scopeMap[data.study.purpose] || "Evaluación grupal";
    const fecha = new Date().toLocaleDateString("es-EC");

    // Estadísticos de los 5 factores sobre la muestra válida
    const domStats = DOMAINS.map(d => {
      const k = `t_${d.code.toLowerCase()}`;
      const vals = pool.map(r => (r[k] || 500) / 10);
      const n = vals.length;
      const mean = vals.reduce((a, b) => a + b, 0) / n;
      const sd = n > 1 ? Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) : 0;
      const min = Math.min(...vals), max = Math.max(...vals);
      const pLo = Math.round((vals.filter(v => v < 44.8).length / n) * 100);
      const pMid = Math.round((vals.filter(v => v >= 44.8 && v <= 55.2).length / n) * 100);
      const pHi = Math.max(0, 100 - pLo - pMid);
      return { ...d, mean, sd, min, max, pLo, pMid, pHi };
    });

    // Estadísticos de las 30 facetas (para Top 5 más altas y Top 5 más bajas cuando n >= 3)
    let topFacets = [], lowFacets = [];
    if (pool.length >= 3) {
      const allFacs = [];
      DOMAINS.forEach(d => d.facets.forEach(f => allFacs.push({ code: f.c, name: f.n, dom: d.code, items: f.items, m: f.m, sd: f.sd, vals: [] })));
      pool.forEach(r => {
        if (!r.responses_120 || r.responses_120.length !== 120) return;
        const proc = r.responses_120.split("").map((ch, i) => { const v = Number(ch); return NEG_ITEMS.has(i + 1) ? 6 - v : v; });
        allFacs.forEach(f => {
          const pd = f.items.reduce((s, it) => s + proc[it - 1], 0);
          f.vals.push(50 + 10 * ((pd - f.m) / f.sd));
        });
      });
      const facStats = allFacs.filter(f => f.vals.length >= 3).map(f => {
        const n = f.vals.length;
        const mean = f.vals.reduce((a, b) => a + b, 0) / n;
        const sd = Math.sqrt(f.vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
        return { label: `${f.code} ${f.name} (${f.dom})`, mean, sd };
      }).sort((a, b) => b.mean - a.mean);
      topFacets = facStats.slice(0, 5);
      lowFacets = facStats.slice(-5).reverse();
    }

    // PÁGINA 1: RESUMEN PSICOMÉTRICO GRUPAL (TIPOGRAFÍA INSTITUCIONAL UNIFICADA CON INFORME INDIVIDUAL)
    let y = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
    doc.text("RESUMEN PSICOMÉTRICO GRUPAL", 14, y);
    y += 5.2;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
    const metaLines = doc.splitTextToSize(`Estudio: ${data.study.title} (${data.study.code}) · Ámbito: ${scopeLbl} · Emitido: ${fecha}`, 182);
    doc.text(metaLines, 14, y);
    y += metaLines.length * 4.2 + 2.2;

    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE);
    doc.roundedRect(14, y, 182, 16.5, 1.5, 1.5, "FD");
    doc.setFontSize(8.4); doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold"); doc.text(`Recibidas: ${rows.length}`, 20, y + 6.5);
    doc.text(`Válidas: ${validRows.length} (${((validRows.length/rows.length)*100).toFixed(1)} %)`, 70, y + 6.5);
    doc.text(`Revisión opcional: ${flagRows} (${((flagRows/rows.length)*100).toFixed(1)} %)`, 124, y + 6.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
    const kpiNote = usingFallback
      ? "Nota preliminar: sin respuestas válidas aún; se muestran cifras orientativas sobre el total recibido."
      : (flagRows > 0
          ? `Control psicométrico (APA JARS): los promedios excluyen ${flagRows} respuesta(s) marcada(s) por rapidez extrema o patrón uniforme.`
          : "El 100 % de las respuestas cumplieron los criterios psicométricos de consistencia y validez.");
    doc.text(kpiNote, 20, y + 12.6);
    y += 22.5;

    // Gráfico grupal Media ± 1 DE
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
    doc.text(isSingle ? "I. PERFIL PRELIMINAR DE LOS CINCO GRANDES FACTORES (n = 1)" : "I. PERFIL GRUPAL DE LOS CINCO GRANDES FACTORES (MEDIA T ± 1 DE)", 14, y);
    if (isSingle) {
      y += 4;
      doc.setFont("helvetica", "italic"); doc.setFontSize(7.6); doc.setTextColor(...MUTED);
      doc.text("Muestra preliminar n = 1: los valores representan un caso único y no dispersión grupal.", 14, y);
    } else if (pool.length < 5) {
      y += 4;
      doc.setFont("helvetica", "italic"); doc.setFontSize(7.6); doc.setTextColor(...MUTED);
      doc.text(`Muestra reducida (n = ${pool.length}): estadísticos descriptivos preliminares; interpretar dispersión con cautela.`, 14, y);
    }
    y += 5.5;
    const plotX = 56, plotW = 94, rowH = 12, plotH = rowH * 5;
    const xForT = tv => plotX + ((Math.max(20, Math.min(80, tv)) - 20) / 60) * plotW;
    doc.setFillColor(232, 238, 246);
    doc.rect(xForT(45), y + 3, xForT(55) - xForT(45), plotH, "F");
    doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...MUTED);
    [30, 40, 50, 60, 70].forEach(tv => {
      const gx = xForT(tv);
      doc.text(String(tv), gx, y + 1.5, { align: "center" });
      doc.setDrawColor(tv === 50 ? 120 : 215, tv === 50 ? 132 : 222, tv === 50 ? 148 : 230);
      doc.setLineWidth(tv === 50 ? 0.35 : 0.2);
      doc.line(gx, y + 3, gx, y + 3 + plotH);
    });
    doc.setDrawColor(...LINE); doc.rect(plotX, y + 3, plotW, plotH, "S");

    domStats.forEach((d, i) => {
      const cy = y + 3 + rowH * i + rowH / 2;
      const mx = xForT(d.mean), loX = xForT(d.mean - d.sd), hiX = xForT(d.mean + d.sd);
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(...INK);
      doc.text(`${d.name} (${d.code})`, 14, cy - 0.8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.9); doc.setTextColor(...MUTED);
      doc.text(d.poleLo, 14, cy + 3);
      doc.text(d.poleHi, 153, cy - 0.8);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(...NAVY);
      doc.text(isSingle ? `T = ${d.mean.toFixed(1)}` : `M = ${d.mean.toFixed(1)} (±${d.sd.toFixed(1)})`, 153, cy + 3);
      if (!isSingle) {
        doc.setDrawColor(...NAVY); doc.setLineWidth(0.9);
        doc.line(loX, cy, hiX, cy);
        doc.line(loX, cy - 1.8, loX, cy + 1.8);
        doc.line(hiX, cy - 1.8, hiX, cy + 1.8);
      }
      doc.setFillColor(...NAVY); doc.circle(mx, cy, 1.9, "F");
    });
    y += plotH + 10;

    // Tabla de distribución porcentual grupal
    doc.autoTable({
      startY: y,
      margin: { left: 14, right: 14 },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8, cellPadding: 2.3, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
      headStyles: { fillColor: NAVY, textColor: [255,255,255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      head: [["Macrodominio", "Media T", "DE", "Rango (Mín–Máx)", "% Bajo (<45)", "% Prom. (45–55)", "% Alto (>55)"]],
      body: domStats.map(d => [
        `${d.name} (${d.code})`, d.mean.toFixed(1), isSingle ? "--" : d.sd.toFixed(1),
        isSingle ? "--" : `${d.min.toFixed(0)} – ${d.max.toFixed(0)}`, `${d.pLo} %`, `${d.pMid} %`, `${d.pHi} %`
      ])
    });

    // PÁGINA 2: FACETAS DISTINTIVAS (si n>=3) + DEMOGRAFÍA + SÍNTESIS + CERTIFICADO ÉTICO + ALCANCE
    doc.addPage();
    y = 18;
    if (topFacets.length === 5 && lowFacets.length === 5) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
      doc.text("II. FACETAS DISTINTIVAS DEL GRUPO (TOP 5 MÁS ALTAS Y TOP 5 MÁS BAJAS DE 30)", 14, y);
      y += 4;
      doc.autoTable({
        startY: y, margin: { left: 14, right: 108 }, theme: "grid",
        styles: { font: "helvetica", fontSize: 7.6, cellPadding: 1.9, textColor: INK, lineColor: LINE },
        headStyles: { fillColor: NAVY, textColor: [255,255,255] },
        head: [["5 Facetas con Mayor Promedio", "Media T", "DE"]],
        body: topFacets.map(f => [f.label, f.mean.toFixed(1), f.sd.toFixed(1)])
      });
      const yFac1 = doc.lastAutoTable.finalY;
      doc.autoTable({
        startY: y, margin: { left: 108, right: 14 }, theme: "grid",
        styles: { font: "helvetica", fontSize: 7.6, cellPadding: 1.9, textColor: INK, lineColor: LINE },
        headStyles: { fillColor: [92, 104, 120], textColor: [255,255,255] },
        head: [["5 Facetas con Menor Promedio", "Media T", "DE"]],
        body: lowFacets.map(f => [f.label, f.mean.toFixed(1), f.sd.toFixed(1)])
      });
      y = Math.max(yFac1, doc.lastAutoTable.finalY) + 7;
    }

    const secDemNum = (topFacets.length === 5) ? "III" : "II";
    const secSynNum = (topFacets.length === 5) ? "IV" : "III";
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
    doc.text(`${secDemNum}. COMPOSICIÓN DEMOGRÁFICA DE LA MUESTRA`, 14, y);
    y += 4;

    const sexCounts = { F:0, M:0, O:0, N:0 };
    const ageBands = { "< 18":0, "18–24":0, "25–34":0, "35–44":0, "45+":0, "No registrada":0 };
    pool.forEach(r => {
      sexCounts[r.sex_code || "N"] = (sexCounts[r.sex_code || "N"] || 0) + 1;
      const a = r.age_yr;
      if (!a) ageBands["No registrada"]++;
      else if (a < 18) ageBands["< 18"]++;
      else if (a <= 24) ageBands["18–24"]++;
      else if (a <= 34) ageBands["25–34"]++;
      else if (a <= 44) ageBands["35–44"]++;
      else ageBands["45+"]++;
    });

    doc.autoTable({
      startY: y, margin: { left: 14, right: 108 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.9, cellPadding: 2, textColor: INK, lineColor: LINE },
      headStyles: { fillColor: NAVY, textColor: [255,255,255] },
      head: [["Sexo reportado", "n", "%"]],
      body: [
        ["Mujer", String(sexCounts.F), `${((sexCounts.F/pool.length)*100).toFixed(1)} %`],
        ["Hombre", String(sexCounts.M), `${((sexCounts.M/pool.length)*100).toFixed(1)} %`],
        ["Otro", String(sexCounts.O), `${((sexCounts.O/pool.length)*100).toFixed(1)} %`],
        ["No especificado", String(sexCounts.N), `${((sexCounts.N/pool.length)*100).toFixed(1)} %`]
      ]
    });
    const yDem1 = doc.lastAutoTable.finalY;
    doc.autoTable({
      startY: y, margin: { left: 108, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.9, cellPadding: 2, textColor: INK, lineColor: LINE },
      headStyles: { fillColor: NAVY, textColor: [255,255,255] },
      head: [["Rango de edad", "n", "%"]],
      body: Object.entries(ageBands).map(([lbl, n]) => [lbl, String(n), `${((n/pool.length)*100).toFixed(1)} %`])
    });
    y = Math.max(yDem1, doc.lastAutoTable.finalY) + 7;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
    doc.text(`${secSynNum}. SÍNTESIS DESCRIPTIVA Y CONTROL DE CALIDAD`, 14, y);
    y += 4.5;
    const sortedDom = [...domStats].sort((a, b) => b.mean - a.mean);
    const topD = sortedDom[0], lowD = sortedDom[sortedDom.length - 1];
    const maxSdD = [...domStats].sort((a, b) => b.sd - a.sd)[0];
    const interpGrp = isSingle
      ? `Lectura preliminar (n = 1): El perfil registrado presenta su puntuación más elevada en ${topD.name} (T = ${topD.mean.toFixed(1)}) y la más baja en ${lowD.name} (T = ${lowD.mean.toFixed(1)}). Al tratarse de un único protocolo, los indicadores de dispersión grupal estarán disponibles a partir de 2 o más respuestas.`
      : `Lectura descriptiva del grupo (n = ${pool.length}): La tendencia central más alta se observa en ${topD.name} (Media T = ${topD.mean.toFixed(1)}, ${topD.pHi} % en rango alto) y la más baja en ${lowD.name} (Media T = ${lowD.mean.toFixed(1)}, ${lowD.pLo} % en rango bajo). La mayor amplitud entre integrantes aparece en ${maxSdD.name} (DE = ${maxSdD.sd.toFixed(1)}).`;
    const summaryText = `Control de calidad (APA JARS / CONSORT): Se recolectaron N = ${rows.length} respuestas mediante el Test Big Five (BF-ES · IPIP-NEO-120; Imbaquingo Castro, 2026). Aplicando criterios automáticos de validez de respuesta, se marcaron n = ${flagRows} (${((flagRows/rows.length)*100).toFixed(1)} %) para revisión, conformando una muestra válida de n = ${validRows.length} (${((validRows.length/rows.length)*100).toFixed(1)} %).`;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(...INK);
    const w1 = doc.splitTextToSize(interpGrp, 182);
    doc.text(w1, 14, y);
    y += w1.length * 4.1 + 3;
    const w2 = doc.splitTextToSize(summaryText, 182);
    doc.text(w2, 14, y);
    y += w2.length * 4.1 + 6;

    // CERTIFICADO FORMAL DE TRAZABILIDAD ÉTICA Y CONSENTIMIENTO INFORMADO (2 COLUMNAS)
    const tsList = rows.map(r => r.created_at || 0).filter(Boolean).sort((a, b) => a - b);
    const firstUtc = tsList.length ? new Date(tsList[0] * 1000).toISOString().slice(0, 10) : fecha;
    const lastUtc = tsList.length ? new Date(tsList[tsList.length - 1] * 1000).toISOString().slice(0, 10) : fecha;
    const isProGrp = isPanelPro(data);
    const caGrpPdf = data.consent_audit || _panelLastData?.consent_audit || {};
    const verifyCode = caGrpPdf.verify_seal || "VERIFICACION-EN-LINEA";
    const consPdfCount = Number(caGrpPdf.consented_n ?? rows.length);
    const consPdfPct = rows.length ? Math.round((consPdfCount / rows.length) * 100) : 100;

    const certH = 34;
    doc.setFillColor(255, 255, 255); doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.35);
    doc.roundedRect(14, y, 182, certH, 1.8, 1.8, "FD");
    doc.setFillColor(248, 250, 252);
    doc.rect(14.3, y + 0.3, 181.4, 7.5, "F");
    doc.setFillColor(22, 101, 52);
    doc.rect(14, y, 2.2, certH, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(...NAVY);
    doc.text("ANEXO DE TRAZABILIDAD ÉTICA · CONSENTIMIENTO INFORMADO DIGITAL", 19, y + 5.2);
    doc.setTextColor(22, 101, 52);
    doc.text(`COBERTURA: ${consPdfPct} % (${consPdfCount}/${rows.length})`, 193, y + 5.2, { align: "right" });
    doc.setDrawColor(...LINE); doc.line(16.2, y + 7.8, 196, y + 7.8);
    doc.line(114, y + 9.5, 114, y + certH - 2);

    doc.setFont("helvetica", "normal"); doc.setFontSize(7.3); doc.setTextColor(...INK);
    const certLeft = doc.splitTextToSize(`Protocolo: Aceptación obligatoria previa al ítem 1.\nMarco legal: ${caGrpPdf.legal_framework || "Declaración de Helsinki (AMM) y Pautas CIOMS / OMS"} (sin nombres completos ni documento de identidad en servidor).\nVerificación: somosbivec.com/v/?c=${data.study.code}`, 92);
    doc.text(certLeft, 19, y + 12.2);

    doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(...MUTED);
    doc.text("ID de estudio:", 118, y + 12.2);
    doc.text("Ventana (UTC):", 118, y + 17);
    doc.text("Consentimientos:", 118, y + 21.8);
    doc.text("Sello oficial:", 118, y + 26.6);
    doc.setFont("helvetica", "normal"); doc.setTextColor(...INK);
    doc.text(String(data.study.code), 144, y + 12.2);
    doc.text(`${firstUtc} a ${lastUtc}`, 144, y + 17);
    doc.text(`${consPdfCount} de ${rows.length} (${consPdfPct} %)`, 144, y + 21.8);
    doc.setFont("courier", "bold"); doc.setTextColor(...NAVY);
    doc.text(verifyCode, 144, y + 26.6);
    y += certH + 5;

    // ALCANCE TÉCNICO E INTERPRETACIÓN PROFESIONAL (ATEMPORAL Y UNIVERSAL)
    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
    doc.roundedRect(14, y, 182, 22, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(...NAVY);
    doc.text("ALCANCE TÉCNICO E INTERPRETACIÓN PROFESIONAL (AERA / APA / NCME · ITC)", 18, y + 5.2);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...MUTED);
    const disc = doc.splitTextToSize("Este informe presenta puntuaciones normativas agregadas del modelo de cinco factores (BF-ES · 120 ítems · 30 facetas) obtenidas mediante autoinforme estandarizado. Sus resultados constituyen un insumo técnico para la investigación académica, la orientación educativa, la gestión del talento y la formulación profesional integral. Toda decisión aplicada debe integrarse con entrevistas, indicadores contextuales y el criterio del profesional o investigador responsable.", 174);
    doc.text(disc, 18, y + 9.8);

    const totalPages = doc.internal.getNumberOfPages();
    let _lsGrpLogo = "";
    try { _lsGrpLogo = localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch(e) {}
    const _grpLogoUrl = isProGrp ? ((wsDef && wsDef.logo) || getReportDefaultsLocal().logo || _lsGrpLogo || "") : "";
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...MUTED);
      if (_grpLogoUrl) {
        const tx = drawPdfHeaderLogo(doc, _grpLogoUrl);
        doc.text(kickerTxt, tx, 9.5);
      } else {
        doc.text(kickerTxt, 14, 10);
      }
      doc.text(`Página ${p} de ${totalPages}`, 196, 10, { align: "right" });
      doc.setDrawColor(...LINE); doc.line(14, 12, 196, 12);
      doc.line(14, 283, 196, 283);
      doc.setFontSize(7.2);
      doc.text(isProGrp ? (headerOrg || "Resumen grupal Big Five (BF-ES) · Uso profesional") : "BIVEC Open Lab · somosbivec.com · BF-ES v1.3.0 (IPIP-NEO-120) · DOI: 10.5281/zenodo.25072172", 14, 287.5);
      doc.text("Estándar AERA / APA / NCME · ITC", 196, 287.5, { align: "right" });
    }
    const gFname = `BF-ES_Resumen_Grupal_${data.study.code}.pdf`;
    if (mode === "preview") {
      openPdfDocInModal(doc, gFname, `Vista previa del Resumen Grupal (${totalPages} páginas)`);
    } else if (mode === "share") {
      shareOrSavePdfDoc(doc, gFname, `Resumen Grupal BF-ES · ${data.study.code}`);
    } else {
      (window.BivecDownload && window.BivecDownload.smartDownload ? await window.BivecDownload.smartDownload(doc.output("blob"), gFname) : (doc.save(gFname), true));
    }
  } catch (e) {
    showToast(e.message || "Error al generar el resumen grupal PDF.", true);
  } finally {
    btn.disabled = false; btn.innerHTML = orig;
  }
}

async function attachPhqToIndividualBf(btn) {
  if (!PANEL_CODE || !PANEL_KEY) return;
  if (window.BivecPanelPartner) {
    const pid = (lastReportData?.label && lastReportData.label !== "Anónimo")
      ? lastReportData.label
      : PANEL_CODE.replace(/^IND-/i, "");
    const stage1Done = Boolean(viewingFromPanel || (_panelLastData?.kpi?.total_n || 0) > 0);
    window.BivecPanelPartner.openAttachModal({
      currentInstrumentId: "bf-es-1.3",
      studyCode: PANEL_CODE,
      authToken: PANEL_KEY,
      apiBase: API_BASE,
      isCompleted: stage1Done,
      participantCode: pid,
      onToast: (m, isErr) => showToast(m, isErr),
      onAttached: async (d) => {
        await loadEvaluatorPanel({ silent: true });
        if (window._bfesProtoBattery === null && viewingFromPanel) {
          window._bfesProtoBattery = { role: "stage1", partner_code: d.next_study_code, partner_instrument_id: d.next_instrument_id, partner_protocol_id: null };
        }
        if (viewingFromPanel && currentProtoId) openParticipantReport(currentProtoId);
      }
    });
    return;
  }
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Vinculando PHQ-9 / GAD-7..."; }
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/attach-next`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
      body: JSON.stringify({ next_instrument_id: "phq-gad-es-1.0" })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) throw new Error(d.error || "No se pudo agregar el segundo test.");
    try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch(e) {}
    const pid = (lastReportData?.label && lastReportData.label !== "Anónimo")
      ? lastReportData.label
      : PANEL_CODE.replace(/^IND-/i, "");
    const stage1Done = Boolean(viewingFromPanel || (_panelLastData?.kpi?.total_n || 0) > 0);
    const basePhq = `${location.origin}/test-phq-gad-es/`;
    const part2Url = `${basePhq}?estudio=${encodeURIComponent(d.next_study_code)}&pid=${encodeURIComponent(pid)}&mode=combined`;
    const direct2Url = `${part2Url}&applyHere=1`;
    const wa2Url = `https://wa.me/?text=${encodeURIComponent(`Hola, te comparto la segunda parte de tu evaluación (Depresión y Ansiedad PHQ-9 / GAD-7, 2–3 min, confidencial): ${part2Url}`)}`;
    await loadEvaluatorPanel({ silent: true });
    if (window._bfesProtoBattery === null && viewingFromPanel) {
      window._bfesProtoBattery = { role: "stage1", partner_code: d.next_study_code, partner_instrument_id: d.next_instrument_id, partner_protocol_id: null };
    }
    if (stage1Done) {
      const body = document.getElementById("panelSettingsBody");
      if (body) {
        body.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
            <strong style="font-size:1rem;color:var(--ink);">Depresión y Ansiedad agregado (Gratis)</strong>
            <button type="button" class="icon-sq-btn" style="width:32px;height:32px;font-size:1.1rem;" onclick="closePanelSettings()">×</button>
          </div>
          <p style="font-size:0.84rem;color:var(--muted);line-height:1.5;margin:0 0 0.9rem;">Como el Big Five ya está respondido, comparte o aplica este enlace directo de la <strong>Parte 2 (PHQ-9 / GAD-7)</strong>. Ambos informes quedarán unidos bajo el mismo código.</p>
          <div style="display:flex;flex-direction:column;gap:0.5rem;">
            <a class="btn" style="width:100%;min-height:44px;" href="${direct2Url}">Aplicar PHQ-9 / GAD-7 aquí ahora</a>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
              <a class="btn btn-soft" style="min-height:42px;" href="${wa2Url}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <button type="button" class="btn btn-ghost" style="min-height:42px;" onclick="copySafe('${esc(part2Url)}', this, 'Enlace copiado')">Copiar enlace</button>
            </div>
          </div>`;
        document.getElementById("panelSettingsModal")?.classList.add("open");
      }
      if (viewingFromPanel && currentProtoId) openParticipantReport(currentProtoId);
    } else {
      showToast("¡Listo! Tu enlace original ya incluye Big Five + PHQ-9 / GAD-7 seguidos");
    }
  } catch (e) {
    showToast(e.message || "No se pudo agregar el segundo test.", true);
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

async function downloadCombinedSinglePdfBf(btn) {
  const orig = btn ? btn.innerHTML : "";
  if (btn) { btn.disabled = true; btn.textContent = "Uniendo PDF..."; }
  const restore = () => { if (btn) { btn.disabled = false; btn.innerHTML = orig; } };
  try {
    await ensureBatteryZipLib();
    await window.BivecBatteryZip.downloadSingleCombinedPdf({
      apiBase: API_BASE,
      studyCode: PANEL_CODE,
      authToken: PANEL_KEY,
      participantCode: lastReportData?.label || "",
      onReady: restore,
      onToast: (m, isErr) => showToast(m, isErr)
    });
  } catch (e) {
    showToast(e.message || "No se pudo generar el PDF unido.", true);
  } finally {
    restore();
  }
}

async function downloadGroupIndividualZip(btn) {
  const batPartner = _panelLastData?.battery?.partner_code || _panelLastData?.battery?.partner_study_code || "";
  if (batPartner) {
    try {
      await ensureBatteryZipLib();
      window.BivecBatteryZip.openBatteryZipModal({
        apiBase: API_BASE,
        studyCode: PANEL_CODE,
        authToken: PANEL_KEY,
        inst1Id: _panelLastData?.study?.instrument_id || "bf-es-1.3",
        inst2Id: _panelLastData?.battery?.partner_instrument_id || "phq-gad-es-1.0",
        isPro: isPanelPro(_panelLastData),
        totalN: Number(_panelLastData?.kpi?.total_n || 0),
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
  const prevAnswers = answers;
  const prevElapsed = elapsedSec;
  const prevRt = hydratedRtStats;
  const prevLastReport = lastReportData;
  try {
    await Promise.all([
      loadScriptOnce("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"),
      ensurePdfLibs(false)
    ]);
    if (!window.JSZip) throw new Error("No se pudo cargar el compresor ZIP.");
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/export`, {
      headers: { "Authorization": `Bearer ${PANEL_KEY}` },
      cache: "no-store"
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo cargar el estudio.");
    const rows = data.rows || [];
    if (!rows.length) { showToast("Aún no hay respuestas para exportar.", true); return; }

    const st = data.study || {};
    const wsDef = data.workspace_defaults || null;
    window._bfesPanelWsDefaults = wsDef;
    window._bfesPanelStudyTier = st.tier || "free";
    window._bfesPanelEntitlements = data.entitlements || null;
    const isPro = isPanelPro(data);
    const limit = isPro ? rows.length : Math.min(5, rows.length);
    const subset = rows.slice(0, limit);
    const zip = new window.JSZip();
    let rDef = wsDef || {}, gProf = null;
    if (!wsDef) {
      try { rDef = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch(e) {}
      try { gProf = JSON.parse(localStorage.getItem(`bfes_study_rep_${PANEL_CODE}`) || "null"); } catch(e) {}
    }
    const hasCloudEval = st.report_evaluator !== null && st.report_evaluator !== undefined;
    const hasCloudSig = st.report_include_sig !== null && st.report_include_sig !== undefined;
    const defEval = hasCloudEval
      ? st.report_evaluator.trim()
      : ((gProf && gProf.evaluator !== undefined) ? gProf.evaluator.trim() : (rDef.evaluator || "").trim());
    const defClinic = st.report_clinic_set
      ? (st.institution || "").trim()
      : ((gProf && gProf.clinic !== undefined) ? gProf.clinic.trim() : (rDef.clinic || "").trim());
    const defSig = hasCloudSig
      ? Boolean(st.report_include_sig)
      : ((gProf && gProf.includeSig !== undefined) ? Boolean(gProf.includeSig) : (rDef.includeSig !== false));
    const scopeMap = {
      investigacion: "Académico / Investigación", tesis: "Académico / Investigación",
      clinica: "Clínico / Evaluación Psicológica",
      organizaciones: "Organizacional / Desarrollo", org: "Organizacional / Desarrollo", rrhh: "Organizacional / Desarrollo",
      educacion: "Educativo / Docencia", docencia: "Educativo / Docencia", educativo: "Educativo / Docencia",
      general: "Evaluación Psicológica", otro: "Evaluación Psicológica"
    };
    const usedNames = new Map();
    const hasRosterZ = Boolean(window.BivecLocalRoster && window.BivecLocalRoster.count() > 0);
    const csvRows = [[...(hasRosterZ ? ["Nombre_Local"] : []), "Codigo_Participante","Fecha","Validez","T_Neuroticismo","T_Extraversion","T_Apertura","T_Amabilidad","T_Responsabilidad","Archivo_PDF"].join(",")];

    for (let idx = 0; idx < subset.length; idx++) {
      if (btn) btn.textContent = `PDF ${idx + 1}/${subset.length}...`;
      const p = subset[idx];
      answers = String(p.responses_120 || "").split("").map(Number);
      elapsedSec = p.duration_sec || 0;
      hydratedRtStats = {
        activeSec: p.duration_sec || 0,
        medianMs: p.rt_median_ms || 0,
        fastPct: p.rt_fast_pct || 0,
        fastStreak: 0
      };
      const normKey = p.sex_code === "M" ? "varones" : (p.sex_code === "F" ? "mujeres" : "general");
      const scRes = score(answers, normKey);
      const fecha = p.created_at ? new Date(p.created_at * 1000).toLocaleDateString("es-EC") : new Date().toLocaleDateString("es-EC");
      const rawPidZ = p.participant_code || (`P-${p.id}`);
      const realNmZ = hasRosterZ ? window.BivecLocalRoster.getName(rawPidZ) : "";
      lastReportData = {
        res: scRes,
        normKey,
        label: realNmZ ? `${realNmZ} (${rawPidZ})` : rawPidZ,
        evaluator: defEval || "Autoadministrado",
        clinic: defClinic || "",
        includeSig: defSig,
        scope: scopeMap[st.purpose] || "Clínico / Evaluación Psicológica",
        fecha,
        dur: scRes.effSec ? fmtDur(scRes.effSec) : "No registrada"
      };
      const out = await downloadPDF("arraybuffer");
      let zipName = "";
      if (out && out.buffer) {
        const baseFn = realNmZ && window.BivecLocalRoster ? window.BivecLocalRoster.formatPdfFilename(rawPidZ, "BigFive") : out.fileName;
        const cnt = (usedNames.get(baseFn) || 0) + 1;
        usedNames.set(baseFn, cnt);
        zipName = cnt > 1 ? baseFn.replace(/\.pdf$/i, `_${p.id}.pdf`) : baseFn;
        zip.file(zipName, out.buffer);
      }
      const dMap = Object.fromEntries(scRes.domains.map(x => [x.code, Math.round(x.t)]));
      const isoD = p.created_at ? new Date(p.created_at * 1000).toISOString().slice(0, 10) : "";
      const cEsc = v => {
        let s = String(v ?? "");
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      csvRows.push([...(hasRosterZ ? [realNmZ || ""] : []), rawPidZ, isoD, scRes.valid ? "Conforme" : "Revisar", dMap.N, dMap.E, dMap.O, dMap.A, dMap.C, zipName].map(cEsc).join(","));
    }
    zip.file("00_Resumen_Grupo.csv", "\uFEFF" + csvRows.join("\r\n"));

    if (!isPro && rows.length > 5) {
      const upUrl = `https://somosbivec.com/instituciones/?plan=evento_pro&estudio=${encodeURIComponent(PANEL_CODE)}#planes`;
      zip.file("LEEME_AMPLIAR_CUPO_PRO.txt",
        `BIVEC Open Lab: Muestra gratuita de PDFs individuales BF-ES\r\n` +
        `Estudio: ${PANEL_CODE}\r\n` +
        `Este archivo ZIP incluye los primeros 5 informes PDF individuales de ${rows.length} respuestas totales.\r\n` +
        `Para habilitar la descarga masiva ZIP completa (y ampliar el cupo hasta 500 respuestas) con Pase de Estudio ($29 pago único):\r\n` +
        `${upUrl}\r\n`
      );
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const zFname = `BF-ES_Informes_Individuales_${PANEL_CODE}.zip`;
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
      showToast(`ZIP con 5 PDFs gratis descargado. Desbloquea los ${rows.length} con Pase Estudio ($29).`);
      let ban = document.getElementById("zipProUpgradeBanner");
      if (!ban) {
        ban = document.createElement("div");
        ban.id = "zipProUpgradeBanner";
        ban.style.cssText = "background:#EEF3F9;border:1px solid #bfdbfe;color:#1e3a8a;border-radius:10px;padding:0.75rem 0.95rem;margin-bottom:0.85rem;font-size:0.82rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;";
        const linkStrip = document.getElementById("panelLinkStrip") || document.querySelector(".rep-banner");
        if (linkStrip && linkStrip.parentNode) linkStrip.parentNode.insertBefore(ban, linkStrip.nextSibling);
      }
      ban.innerHTML = `<span>Se descargó la muestra gratuita de <strong>5 PDFs individuales</strong> (de ${rows.length}). Desbloquea los <strong>${rows.length} PDFs completos</strong> y quita la marca BIVEC con un pago único.</span><button type="button" class="btn btn-sm" onclick="openStudyPaywall('study_zip')">Desbloquear ZIP ($29)</button>`;
    } else {
      showToast(`ZIP descargado (${subset.length} informes PDF)`);
    }
  } catch (e) {
    showToast(e.message || "Error al generar el ZIP de informes.", true);
  } finally {
    answers = prevAnswers;
    elapsedSec = prevElapsed;
    hydratedRtStats = prevRt;
    lastReportData = prevLastReport;
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}

async function openParticipantReport(protoId, btn) {
  const isCard = Boolean(btn && btn.classList && btn.classList.contains("resp-card-tap"));
  const orig = btn ? btn.textContent : "";
  if (btn) {
    btn.disabled = true;
    if (isCard) btn.style.opacity = "0.6";
    else btn.textContent = "Cargando...";
  }
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/protocols/${protoId}`, {
      headers: { "Authorization": `Bearer ${PANEL_KEY}` }
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo cargar el protocolo.");
    const p = data.protocol, st = data.study;
    // Cargar protocolo en el motor individual editable (permite editar evaluado, evaluador, consultorio, baremo y firma!)
    answers = p.responses_120.split("").map(Number);
    elapsedSec = p.duration_sec || 0;
    hydratedRtStats = {
      activeSec: p.duration_sec || 0,
      medianMs: p.rt_median_ms || 0,
      fastPct: p.rt_fast_pct || 0,
      fastStreak: 0
    };
    submittedSignature = `${p.responses_120}|${STUDY_CODE || "OPEN"}|${submissionId}`;
    currentProtoId = protoId;
    const normKey = p.sex_code === "M" ? "varones" : (p.sex_code === "F" ? "mujeres" : "general");
    const scopeMap = {
      investigacion: "Académico / Investigación", tesis: "Académico / Investigación",
      clinica: "Clínico / Evaluación Psicológica",
      organizaciones: "Organizacional / Desarrollo", org: "Organizacional / Desarrollo", rrhh: "Organizacional / Desarrollo",
      educacion: "Educativo / Docencia", docencia: "Educativo / Docencia", educativo: "Educativo / Docencia",
      general: "Evaluación Psicológica", otro: "Evaluación Psicológica"
    };
    const wsDef = data.workspace_defaults || null;
    window._bfesPanelWsDefaults = wsDef;
    window._bfesPanelStudyTier = st.tier || "free";
    window._bfesPanelEntitlements = data.entitlements || null;
    window._bfesProtoBattery = data.battery || null;
    if (wsDef) {
      try { localStorage.setItem("bivec:report_defaults", JSON.stringify(wsDef)); } catch(e) {}
    }
    let rDef = wsDef || {}, gProf = null, ov = null;
    if (!wsDef) {
      try { rDef = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch(e) {}
      try { gProf = JSON.parse(localStorage.getItem(`bfes_study_rep_${PANEL_CODE}`) || "null"); } catch(e) {}
    }
    try { ov = JSON.parse(localStorage.getItem(`bfes_rep_ov_${PANEL_CODE || "open"}_${protoId}`) || "null"); } catch(e) {}
    const hasCloudEval = st.report_evaluator !== null && st.report_evaluator !== undefined;
    const hasCloudSig = st.report_include_sig !== null && st.report_include_sig !== undefined;
    const defEval = hasCloudEval
      ? st.report_evaluator.trim()
      : ((gProf && gProf.evaluator !== undefined) ? gProf.evaluator.trim() : (rDef.evaluator || "").trim());
    const defClinic = st.report_clinic_set
      ? (st.institution || "").trim()
      : ((gProf && gProf.clinic !== undefined)
          ? gProf.clinic.trim()
          : (rDef.customized
              ? (rDef.clinic || "").trim()
              : ((st.institution || rDef.clinic || "").trim().toLowerCase() === defEval.toLowerCase() ? "" : (st.institution || rDef.clinic || "").trim())));
    const defSig = hasCloudSig
      ? Boolean(st.report_include_sig)
      : ((gProf && gProf.includeSig !== undefined) ? Boolean(gProf.includeSig) : (rDef.includeSig !== false));
    document.getElementById("fName").value = p.participant_code || (ov && ov.label) || `P-${p.id}`;
    document.getElementById("fEvaluator").value = (ov && ov.evaluator !== undefined) ? ov.evaluator : defEval;
    document.getElementById("fClinic").value = (ov && ov.clinic !== undefined) ? ov.clinic : defClinic;
    syncCustomSel("fNorm", (ov && ov.normKey) ? ov.normKey : normKey);
    syncCustomSel("fScope", scopeMap[st.purpose] || "Clínico / Evaluación Psicológica");
    document.getElementById("fIncludeSig").checked = (ov && ov.includeSig !== undefined && !hasCloudSig) ? Boolean(ov.includeSig) : defSig;
    const protoFecha = p.created_at ? new Date(p.created_at * 1000).toLocaleDateString("es-EC") : new Date().toLocaleDateString("es-EC");
    viewingFromPanel = true;
    renderReport(false, { fecha: protoFecha, ageYr: p.age_yr ?? null, sexCode: p.sex_code || "N", skipSubmit: true });
    return true;
  } catch (e) {
    showToast(e.message || "Error al abrir el informe individual.", true);
    return false;
  } finally {
    if (btn) {
      btn.disabled = false;
      if (isCard) btn.style.opacity = "";
      else btn.textContent = orig;
    }
  }
}

async function saveGroupReportProfile() {
  const evaluator = (document.getElementById("grpRepEval")?.value || "").trim();
  const clinic = (document.getElementById("grpRepClinic")?.value || "").trim();
  const includeSig = Boolean(document.getElementById("grpRepSig")?.checked);
  try { localStorage.setItem(`bfes_study_rep_${PANEL_CODE}`, JSON.stringify({ evaluator, clinic, includeSig })); } catch(e) {}
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
      body: JSON.stringify({ institution: clinic, report_evaluator: evaluator, report_include_sig: includeSig })
    });
    if (!res.ok) throw new Error();
    if (_panelLastData && _panelLastData.study) {
      _panelLastData.study.institution = clinic;
      _panelLastData.study.report_evaluator = evaluator;
      _panelLastData.study.report_include_sig = includeSig;
      _panelLastData.study.report_clinic_set = true;
    }
    try {
      sessionStorage.removeItem("bivec:me_cache_v1");
      const ovPref = `bfes_rep_ov_${PANEL_CODE}_`;
      const keysToDrop = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(ovPref)) keysToDrop.push(k);
      }
      keysToDrop.forEach(k => localStorage.removeItem(k));
    } catch(e) {}
  } catch(e) { showToast("No se pudo guardar en el servidor", true); return; }
  const txt = clinic ? "Guardado y sincronizado para este grupo" : "Guardado · Encabezado limpio";
  closePanelSettings();
  showToast(txt);
}

async function saveStudyTitle() {
  const inp = document.getElementById("editStudyTitle");
  const title = (inp?.value || "").trim();
  if (title.length < 2) { showToast("Escribe al menos 2 caracteres", true); return; }
  const ok = await updateStudyField({ title }, "Nombre actualizado");
  if (ok) closePanelSettings();
}

async function updateStudyField(payload, okMsg) {
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PANEL_KEY}` },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error();
    if (_panelLastData && _panelLastData.study) Object.assign(_panelLastData.study, payload);
    const pCode = _panelLastData?.battery?.partner_code || _panelLastData?.battery?.partner_study_code;
    if (pCode && (payload.title || typeof payload.is_open === "boolean" || typeof payload.show_results === "boolean")) {
      let sTok = "";
      try { sTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      if (sTok) {
        const p2 = { ...payload };
        if (p2.title) {
          const cleanBase = String(p2.title).replace(/\s*\(Parte\s*2\)\s*$/i, "").trim();
          p2.title = _panelLastData?.battery?.role === "stage2" ? cleanBase : `${cleanBase} (Parte 2)`;
        }
        await fetch(`${API_BASE}/api/studies/${encodeURIComponent(pCode)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${sTok}` },
          body: JSON.stringify(p2)
        }).catch(() => {});
      }
    }
    try {
      sessionStorage.removeItem("bivec:me_cache_v1");
      if (payload.title) {
        const curLast = JSON.parse(localStorage.getItem(K_LAST_STUDY) || "null");
        if (curLast && curLast.code === PANEL_CODE) {
          curLast.title = payload.title;
          localStorage.setItem(K_LAST_STUDY, JSON.stringify(curLast));
        }
        const gList = getGuestStudies();
        let chg = false;
        gList.forEach(x => { if (x && x.code === PANEL_CODE) { x.title = payload.title; chg = true; } });
        if (chg) localStorage.setItem(K_GUEST_LIST, JSON.stringify(gList));
      }
    } catch(e) {}
    await loadEvaluatorPanel({ silent: true });
    if (okMsg) showToast(okMsg);
    return true;
  } catch (e) { showToast("No se pudo actualizar", true); return false; }
}

async function deleteStudy() {
  const ok = await bfConfirm({
    title: "Eliminar evaluación",
    message: `Se eliminará la evaluación ${PANEL_CODE} y sus respuestas del panel. Esta acción no se puede deshacer.`,
    okText: "Eliminar",
    danger: true
  });
  if (!ok) return;
  try {
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${PANEL_KEY}` }
    });
    if (res.ok) {
      const pCode = _panelLastData?.battery?.partner_code || _panelLastData?.battery?.partner_study_code;
      let sTok = "";
      try { sTok = localStorage.getItem("bivec:session") || ""; } catch(e) {}
      if (pCode && sTok) {
        await fetch(`${API_BASE}/api/studies/${encodeURIComponent(pCode)}`, {
          method: "DELETE",
          headers: { "Authorization": `Bearer ${sTok}` }
        }).catch((err) => { console.warn("[BIVEC BF-ES] Partner study delete failed:", pCode, err); });
      }
      let hasSuite = false;
      try {
        hasSuite = Boolean(sTok);
        sessionStorage.removeItem("bivec:me_cache_v1");
        sessionStorage.removeItem(`bfes_key_${PANEL_CODE}`);
        const curLast = JSON.parse(localStorage.getItem(K_LAST_STUDY) || "null");
        if (curLast && curLast.code === PANEL_CODE) localStorage.removeItem(K_LAST_STUDY);
        const gList = getGuestStudies().filter(x => x.code !== PANEL_CODE);
        localStorage.setItem(K_GUEST_LIST, JSON.stringify(gList));
      } catch(e) { console.warn("[BIVEC BF-ES] Local cache cleanup warning:", e); }
      showToast("Evaluación eliminada");
      setTimeout(() => { window.location.href = hasSuite ? SUITE_URL_BASE : "./"; }, 450);
    } else {
      showToast("No se pudo eliminar", true);
    }
  } catch (e) { showToast("Error de conexión", true); }
}

function openPanelConsentAnexo() {
  if (!window.BivecConsent) { showToast("Cargando módulo de consentimiento...", true); return; }
  const d = _panelLastData || {};
  const st = d.study || {};
  const wsDef = d.workspace_defaults || {};
  ensurePdfLibs().catch((err) => {
    console.warn("[BIVEC BF-ES] jsPDF preload failed:", err);
    showToast("No se pudo precargar el motor PDF. Comprueba tu conexión para descargar el anexo.", true);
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
  const d = _panelLastData || {};
  const st = d.study || {};
  const wsDef = d.workspace_defaults || {};
  ensurePdfLibs().catch((err) => {
    console.warn("[BIVEC BF-ES] jsPDF preload failed:", err);
    showToast("No se pudo precargar el motor PDF. Comprueba tu conexión para descargar el certificado.", true);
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
  const st = _panelLastData?.study || {};
  const runModal = () => {
    const fn = window.BivecLocalRoster.count() > 0 ? window.BivecLocalRoster.openLoadModal : window.BivecLocalRoster.openPrepModal;
    fn({
      studyCode: PANEL_CODE,
      studyTitle: st.title || PANEL_CODE,
      baseUrl: `${location.origin}${location.pathname}`,
      modeParam: "",
      onLoaded: () => {
        showToast(window.BivecLocalRoster.count() > 0 ? `Lista activa (${window.BivecLocalRoster.count()} nombres en esta pestaña)` : "Lista de nombres quitada");
        loadEvaluatorPanel({ silent: true });
      }
    });
  };
  if (typeof window.XLSX !== "undefined") { runModal(); return; }
  const s = document.createElement("script");
  s.src = "/shared/vendor/xlsx-0.20.3.full.min.js?v=20261227v293";
  s.onload = runModal;
  s.onerror = runModal;
  document.head.appendChild(s);
}

function openPanelApaDrawer() {
  if (!window.BivecApaCitation) { showToast("Cargando módulo de citas...", true); return; }
  const d = _panelLastData || {};
  const st = d.study || {};
  const k = d.kpi || {};
  const ca = d.consent_audit || {};
  const rec = d.recent || [];
  const tsList = rec.map(x => Number(x.created_at || 0)).filter(Boolean);
  window.BivecApaCitation.openDrawer("bf-es", {
    totalN: Number(k.total_n || 0),
    flaggedK: Number(k.flagged_n || 0),
    validN: Number(k.valid_n !== undefined ? k.valid_n : Math.max(0, (k.total_n || 0) - (k.flagged_n || 0))),
    startTs: ca.first_response_ts || (tsList.length ? Math.min.apply(null, tsList) : (st.created_at || null)),
    endTs: ca.last_response_ts || (tsList.length ? Math.max.apply(null, tsList) : null)
  });
}

async function downloadGroupExcel(btn, shareMode, onlyValid) {
  const orig = btn.innerHTML;
  btn.disabled = true; if (!shareMode) btn.textContent = "Generando Excel...";
  try {
    await ensureExcelLib();
    if (typeof ExcelJS === "undefined") throw new Error("No se pudo cargar el módulo de Excel.");
    const hasBatExp = Boolean(_panelLastData?.battery?.partner_code || _panelLastData?.battery?.partner_study_code);
    if (hasBatExp) { try { await ensureBatteryZipLib(); } catch (e) {} }
    const res = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(PANEL_CODE)}/export${hasBatExp ? "?include_partner=1" : ""}`, {
      headers: { "Authorization": `Bearer ${PANEL_KEY}` }
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo exportar");
    if (!data.rows.length) { showToast("Aún no hay respuestas para exportar.", true); return; }
    const exportRows = onlyValid ? data.rows.filter(r => r.normative_tier !== "quarantine") : data.rows;
    if (!exportRows.length) { showToast("Aún no hay respuestas válidas para exportar con este filtro.", true); return; }

    const wb = new ExcelJS.Workbook();
    wb.creator = "BIVEC Open Lab";
    const navyFill = { type:"pattern", pattern:"solid", fgColor:{argb:"FF1E3A5F"} };
    const softFill = { type:"pattern", pattern:"solid", fgColor:{argb:"FFEEF3F8"} };
    const warnFill = { type:"pattern", pattern:"solid", fgColor:{argb:"FFFFFBEB"} };
    const thinBorder = { top:{style:"thin",color:{argb:"FFD5DCE6"}}, left:{style:"thin",color:{argb:"FFD5DCE6"}}, bottom:{style:"thin",color:{argb:"FFD5DCE6"}}, right:{style:"thin",color:{argb:"FFD5DCE6"}} };

    // HOJA 1: RESUMEN DEL GRUPO (CON LÍNEA BLANCA DE LA INSTITUCIÓN DEL EVALUADOR)
    const ws1 = wb.addWorksheet("Resumen_Grupo", { views: [{ state: "frozen", ySplit: 2 }] });
    ws1.columns = [{width:26},{width:18},{width:14},{width:14},{width:14},{width:14},{width:14},{width:14},{width:36}];
    ws1.mergeCells("A1:I1");
    const headerOrg = (data.study.institution || "").trim() || "BIVEC Open Lab";
    ws1.getCell("A1").value = `${headerOrg.toUpperCase()}: BASE GRUPAL TEST BIG FIVE (BF-ES · ${data.study.code}${onlyValid ? " · SOLO VÁLIDAS" : ""})`;
    ws1.getCell("A1").font = { name:"Calibri", size:13, bold:true, color:{argb:"FFFFFFFF"} };
    ws1.getCell("A1").fill = navyFill;
    ws1.getRow(1).height = 28;

    const h1 = ws1.addRow(["Participante","Fecha_UTC","Duracion_Seg","T_N","T_E","T_O","T_A","T_C","Estado_CONSORT"]);
    h1.height = 24;
    h1.eachCell(c => { c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.alignment = { vertical:"middle", horizontal:"center" }; c.border = thinBorder; });

    const safeExcelCell = v => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? ("'" + s) : s; };
    const hasRosterX = Boolean(window.BivecLocalRoster && window.BivecLocalRoster.count() > 0);
    exportRows.forEach(r => {
      const ok = r.normative_tier !== "quarantine";
      const status = ok ? "Valido" : `Revisar (${(r.reasons||[]).join("; ")})`;
      const pidX = r.participant_code || `P-${r.id}`;
      const dispX = hasRosterX && window.BivecLocalRoster.getName(pidX) ? `${window.BivecLocalRoster.getName(pidX)} (${pidX})` : pidX;
      const row = ws1.addRow([
        safeExcelCell(dispX),
        new Date(r.created_at * 1000).toISOString().slice(0,19).replace("T"," "),
        r.duration_sec,
        Number((r.t_n/10).toFixed(1)), Number((r.t_e/10).toFixed(1)), Number((r.t_o/10).toFixed(1)), Number((r.t_a/10).toFixed(1)), Number((r.t_c/10).toFixed(1)),
        status
      ]);
      row.eachCell((c, col) => {
        c.font = { name:"Calibri", size:10 };
        c.border = thinBorder;
        if (!ok) c.fill = warnFill;
        c.alignment = { vertical:"middle", horizontal: (col >= 3 && col <= 8) ? "center" : "left" };
      });
    });

    // HOJA 2: BASE SPSS / JAMOVI / R (FILA 1 = ENCABEZADOS PUROS, 5 DOMINIOS + 30 FACETAS + 120 ÍTEMS)
    const ws2 = wb.addWorksheet("Base_SPSS_Jamovi", { views: [{ state: "frozen", ySplit: 1 }] });
    const spssHeader = [
      "ID_Registro","Pseudonimo","Estudio","Pais","Edad","Sexo","Duracion_Seg","RT_Mediana_ms","RT_Rapidas_Pct","LongString","IRV","r_pers","Incluir_Analisis","Estado_Validez","Motivo_Revision",
      ...DOMAINS.flatMap(d => [`PD_${d.code}`,`T_${d.code}`]),
      ...DOMAINS.flatMap(d => d.facets.map(f => f.c)),
      ...Array.from({length:120}, (_,i) => `i${i+1}`)
    ];
    const h2 = ws2.addRow(spssHeader);
    h2.height = 22;
    h2.eachCell(c => { c.font = { name:"Calibri", size:9, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.alignment = { vertical:"middle", horizontal:"center" }; });
    ws2.columns = [
      {width:11},{width:22},{width:14},{width:7},{width:7},{width:7},{width:13},{width:14},{width:14},{width:11},{width:8},{width:8},{width:15},{width:14},{width:28},
      ...Array(10).fill({width:8}),
      ...Array(30).fill({width:7}),
      ...Array(120).fill({width:5.5})
    ];
    ws2.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: spssHeader.length } };

    exportRows.forEach(r => {
      const raw120 = String(r.responses_120 || "");
      const nums = raw120.length === 120 ? raw120.split("").map(Number) : Array(120).fill(0);
      const proc = nums.map((v, i) => v ? (NEG_ITEMS.has(i + 1) ? 6 - v : v) : 0);
      const domVals = [], facVals = [];
      DOMAINS.forEach(d => {
        let dpd = 0;
        d.facets.forEach(f => {
          const fpd = f.items.reduce((s, it) => s + proc[it - 1], 0);
          facVals.push(fpd); dpd += fpd;
        });
        const [m, sd] = NORMS.general[d.code];
        const t = 50 + 10 * ((dpd - m) / sd);
        domVals.push(dpd, Number(t.toFixed(2)));
      });
      const isOk = r.normative_tier !== "quarantine";
      ws2.addRow([
        r.id, safeExcelCell(r.participant_code || `P-${r.id}`), data.study.code, r.country_iso || "", r.age_yr || "", r.sex_code || "",
        r.duration_sec, r.rt_median_ms || 0, r.rt_fast_pct || 0, r.longstring, Number((r.irv_x100/100).toFixed(2)), Number((r.r_pers_x100/100).toFixed(2)),
        isOk ? 1 : 0, isOk ? "VALIDO" : "REVISAR", (r.reasons || []).join("; "),
        ...domVals, ...facVals, ...nums
      ]);
    });

    // HOJA 2B (SI BATERÍA 2 TESTS): BASE COMBINADA EMPAREJADA PARA SPSS / JAMOVI / R (TODOS LOS INSTRUMENTOS)
    const partnerData = data.partner || data.partner_export;
    if (partnerData && Array.isArray(partnerData.rows) && partnerData.rows.length) {
      if (window.BivecBatteryZip && typeof window.BivecBatteryZip.appendCombinedSpssSheet === "function") {
        window.BivecBatteryZip.appendCombinedSpssSheet(wb, data, { onlyValid, hasRoster: hasRosterX });
      } else {
        const wsComb = wb.addWorksheet("Base_Combinada_SPSS", { views: [{ state: "frozen", ySplit: 1 }] });
        const combHdr = [
          "Codigo_Participante", ...(hasRosterX ? ["Nombre_Local"] : []),
          "BF_T_N","BF_T_E","BF_T_O","BF_T_A","BF_T_C","Validez_BigFive",
          "Emparejado_Test2","Test2_T1","Test2_T2","Test2_T3","Validez_Test2"
        ];
        const hc = wsComb.addRow(combHdr);
        hc.eachCell(c => { c.font = { name:"Calibri", size:9, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; });
        const pMap = new Map();
        partnerData.rows.forEach(pr => {
          const kp = String(pr.participant_code || "").trim().toLowerCase();
          if (kp && !pMap.has(kp)) pMap.set(kp, pr);
        });
        exportRows.forEach(r => {
          const pidX = r.participant_code || `P-${r.id}`;
          const kp = String(r.participant_code || "").trim().toLowerCase();
          const pr = kp ? pMap.get(kp) : null;
          wsComb.addRow([
            safeExcelCell(pidX),
            ...(hasRosterX ? [safeExcelCell(window.BivecLocalRoster.getName(pidX) || "")] : []),
            Number((r.t_n / 10).toFixed(1)), Number((r.t_e / 10).toFixed(1)), Number((r.t_o / 10).toFixed(1)), Number((r.t_a / 10).toFixed(1)), Number((r.t_c / 10).toFixed(1)),
            r.normative_tier === "quarantine" ? "REVISAR" : "VALIDO",
            pr ? "SI" : "PENDIENTE",
            pr && pr.t_n >= 0 ? pr.t_n / 10 : "",
            pr && pr.t_e >= 0 ? pr.t_e / 10 : "",
            pr && pr.t_o >= 0 ? pr.t_o / 10 : "",
            pr ? (pr.normative_tier === "quarantine" ? "REVISAR" : "VALIDO") : ""
          ]);
        });
        wsComb.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: combHdr.length } };
      }
    }

    // HOJA 3: ANEXO DE TRAZABILIDAD ÉTICA (CEISH / IRB / CONSORT)
    const ws3 = wb.addWorksheet("Anexo_Trazabilidad_Etica");
    ws3.columns = [{width:34},{width:64}];
    const validCount = data.rows.filter(r => r.normative_tier !== "quarantine").length;
    const flagCount = data.rows.length - validCount;
    const caXls = data.consent_audit || _panelLastData?.consent_audit || {};
    const ethicsRows = [
      ["Instrumento aplicado", "Test de Personalidad Big Five (BF-ES · IPIP-NEO-120 · v1.3.0)"],
      ["Referencia oficial (DOI)", "Imbaquingo Castro, J. A. (2026). Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120). Edición Hispanohablante (Versión 1.3.0, pp. 1–39). BIVEC Open Lab. https://doi.org/10.5281/zenodo.25072172"],
      ["Código de estudio", data.study.code],
      ["Institución", data.study.institution || "No especificada"],
      ["Marco ético y legal aplicado", caXls.legal_framework || "Declaración de Helsinki · Pautas CIOMS / OMS · Anonimización por diseño (0 PII)"],
      ["Código comité de ética (CEISH/IRB)", caXls.ceish_ref || data.study.ceish_ref || "No especificado"],
      ["Cobertura de consentimiento", `${caXls.consented_n ?? data.rows.length} / ${data.rows.length} protocolos con aceptación electrónica previa al Ítem 1`],
      ["Sello criptográfico verificable", caXls.verify_seal || "--"],
      ["Enlace público de verificación (0 PII)", caXls.verify_url || ""],
      ["Verificación perpetua offline (ES256)", caXls.offline_verify_url || "https://somosbivec.com/v/"],
      ["Total de protocolos recibidos", data.rows.length],
      ["Protocolos psicométricamente válidos", validCount],
      ["Protocolos marcados para revisión (CONSORT)", flagCount],
      ["Filtro de esta exportación", onlyValid ? `Solo respuestas válidas (n = ${exportRows.length})` : `Base completa auditada (N = ${exportRows.length}; columna Incluir_Analisis = 1/0)`],
      ["Fecha de exportación (UTC)", new Date().toISOString()]
    ];
    const h3 = ws3.addRow(["Parámetro de auditoría ética", "Registro verificable"]);
    h3.eachCell(c => { c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.border = thinBorder; });
    ethicsRows.forEach(er => {
      const row = ws3.addRow(er);
      row.getCell(1).font = { name:"Calibri", size:10, bold:true, color:{argb:"FF1E3A5F"} };
      row.getCell(2).font = { name:"Calibri", size:10 };
      row.eachCell(c => { c.fill = softFill; c.border = thinBorder; c.alignment = { vertical:"middle", wrapText:true }; });
    });

    // HOJA 4: NOTA METODOLÓGICA Y REFERENCIAS APA 7 (LISTA PARA COPIAR A WORD)
    if (window.BivecApaCitation) {
      const ws4 = wb.addWorksheet("Nota_APA7");
      ws4.columns = [{width:34},{width:96}];
      const tsList = data.rows.map(r => Number(r.created_at || 0)).filter(Boolean);
      const apaRows = window.BivecApaCitation.buildExcelRows("bf-es", {
        totalN: data.rows.length,
        flaggedK: flagCount,
        validN: validCount,
        startTs: tsList.length ? Math.min.apply(null, tsList) : null,
        endTs: tsList.length ? Math.max.apply(null, tsList) : null
      });
      apaRows.forEach((ar, idx) => {
        const row = ws4.addRow(ar);
        if (idx === 0) {
          row.eachCell(c => { c.font = { name:"Calibri", size:10, bold:true, color:{argb:"FFFFFFFF"} }; c.fill = navyFill; c.border = thinBorder; });
        } else {
          row.getCell(1).font = { name:"Calibri", size:10, bold:true, color:{argb:"FF1E3A5F"} };
          row.getCell(2).font = { name:"Calibri", size:10 };
          row.eachCell(c => { c.fill = softFill; c.border = thinBorder; c.alignment = { vertical:"top", wrapText:true }; });
        }
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    const fname = onlyValid ? `BF-ES_Grupo_${data.study.code}_Validas.xlsx` : `BF-ES_Grupo_${data.study.code}.xlsx`;
    const mime = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const blob = new Blob([buf], { type: mime });
    if (shareMode && navigator.canShare) {
      try {
        const file = new File([blob], fname, { type: mime });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `Base grupal BF-ES · ${data.study.code}` });
          return;
        }
      } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fname;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast("Excel descargado (incluye hoja Nota_APA7 con cita y depuración)");
  } catch (e) {
    showToast(e.message || "Error al exportar el Excel grupal.", true);
  } finally {
    btn.disabled = false; btn.innerHTML = orig;
  }
}

if (PANEL_CODE) {
  loadEvaluatorPanel();
} else if (STUDY_CODE && SAVED_DONE) {
  if (SAVED_DONE.show_results && SAVED_DONE.resp120 && SAVED_DONE.resp120.length === 120) {
    answers = SAVED_DONE.resp120.split("").map(Number);
    elapsedSec = SAVED_DONE.elapsedSec || 0;
    hydratedRtStats = SAVED_DONE.rtStats || null;
    renderReport(false, { skipSubmit: true, doneMeta: SAVED_DONE });
  } else {
    renderThanksReceipt(SAVED_DONE);
  }
} else if (STUDY_CODE && DIRECT_MODE) {
  syncStartUI();
  (async function runDirectConsentGate() {
    try {
      const mr = await fetch(`${API_BASE}/api/studies/${encodeURIComponent(STUDY_CODE)}/meta`);
      const md = await mr.json().catch(() => null);
      if (md && md.found) STUDY_META = md;
    } catch (e) {}
    document.body.classList.remove("boot-hide");
    const bl = document.getElementById("bootLoader"); if (bl) bl.style.display = "none";
    const st = STUDY_META || {};
    if (st.is_open === false || st.is_open === 0) {
      const b1 = document.getElementById("btnStart");
      if (b1) { b1.disabled = true; b1.innerHTML = "<span>Enlace cerrado</span>"; }
      showToast("Este enlace ya está cerrado y no recibe más respuestas.", true);
      return;
    }
    try {
      const rawC = sessionStorage.getItem("bivec:bat_cons_" + STUDY_CODE);
      if (rawC) {
        const pc = JSON.parse(rawC);
        if (pc && pc.ts && (Date.now() - Number(pc.at || 0)) < 3600000) {
          const chk = document.getElementById("chkConsent");
          if (chk) chk.checked = true;
          consentVer = pc.ver || (window.BivecConsent ? window.BivecConsent.getConsentVersion(st.jurisdiction || "INT") : "2.0-INT");
          consentTs = pc.ts;
          startQuiz();
          return;
        }
      }
    } catch (e) {}
    if (window.BivecConsent) {
      const gate = await window.BivecConsent.requireConsentGate({
        title: st.title || "Test de Personalidad Big Five (BF-ES)",
        institution: st.institution || "",
        purpose: st.purpose || "investigacion",
        jurisdiction: st.jurisdiction || "INT",
        instrument_id: "bf-es-1.3",
        partner_instrument_id: st.next_instrument_id || "",
        ceish_ref: st.ceish_ref || "",
        ethics_contact: st.ethics_contact || "",
        is_clinical: /phq|gad/i.test(String(st.next_instrument_id || ""))
      });
      if (gate && gate.accepted) {
        const chk = document.getElementById("chkConsent");
        if (chk) chk.checked = true;
        consentVer = gate.consent_ver;
        consentTs = gate.consent_ts;
        startQuiz();
      }
    }
  })();
} else {
  syncStartUI();
}

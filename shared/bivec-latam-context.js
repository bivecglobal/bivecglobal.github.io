/* ==========================================================================
   BIVEC Open Lab — LATAM Support Network & AI Context Module v30.3 (MIT · 0-PII)
   Mounted seamlessly as the closing context step in the 4 free psychometric scales:
     1) PHQ-9 / GAD-7  (test-phq-gad-es)
     2) Burnout CBI-19 (test-burnout-cbi)
     3) Big Five BF-ES (test-big-five-es)
     4) Rosenberg RSES (escala-rosenberg)
   Never modifies official psychometric scoring. Never blocks results or crisis help.
   Never submits for minors (< 18). Zero PII, zero free text; persists structured
   enums to D1 `latam_context_signals` via POST /api/ops/context-signal.
   ========================================================================== */
(function (global) {
  "use strict";

  const QUESTIONS = [
    {
      key: "support_first",
      label: "1. Cuando te sientes desbordado/a o sin poder dormir, ¿a quién acudes primero?",
      opts: [
        ["nadie", "Me lo guardo"],
        ["pares", "Amigo/a o pareja"],
        ["familia", "Familia"],
        ["profesional", "Profesional"],
        ["ia", "Una IA / chatbot"],
        ["comunidad", "Comunidad online"]
      ]
    },
    {
      key: "network_size",
      label: "2. ¿Cuántas personas reales te escucharían hoy si la estás pasando mal?",
      opts: [
        ["0", "Ninguna (0)"],
        ["1", "1 persona"],
        ["2_3", "2 a 3 personas"],
        ["4_plus", "4 o más"]
      ]
    },
    {
      key: "caregiver_load",
      label: "3. En tu entorno (trabajo, estudio o casa), ¿las mismas 1–2 personas cargan con los problemas de todos?",
      opts: [
        ["1", "1 · Nunca"],
        ["2", "2 · Poco"],
        ["3", "3 · A veces"],
        ["4", "4 · Casi siempre"],
        ["5", "5 · Siempre (incluso yo)"]
      ]
    },
    {
      key: "ai_emo_use",
      label: "4. En el último mes, ¿has usado una IA (ChatGPT, Gemini, etc.) para desahogarte o pedir consejo emocional?",
      opts: [
        ["never", "Nunca"],
        ["rare", "1–2 veces"],
        ["weekly", "Varias veces"],
        ["daily", "Casi diario / madrugada"]
      ]
    },
    {
      key: "access_barrier",
      label: "5. Si hoy quisieras hablar con un profesional de salud mental, ¿qué te lo impide más?",
      opts: [
        ["none", "Nada / ya tengo"],
        ["cost", "Costo / dinero"],
        ["wait", "Turnos / espera"],
        ["stigma", "Privacidad / qué dirán"],
        ["distrust", "No sé dónde"]
      ]
    }
  ];

  const COUNTRIES = [
    ["INT", "País (sin indicar)"],
    ["AR", "Argentina"], ["BO", "Bolivia"], ["CL", "Chile"], ["CO", "Colombia"],
    ["CR", "Costa Rica"], ["CU", "Cuba"], ["DO", "Rep. Dominicana"], ["EC", "Ecuador"],
    ["ES", "España"], ["GT", "Guatemala"], ["HN", "Honduras"], ["MX", "México"],
    ["NI", "Nicaragua"], ["PA", "Panamá"], ["PE", "Perú"], ["PR", "Puerto Rico"],
    ["PY", "Paraguay"], ["SV", "El Salvador"], ["US", "EE. UU. (Hispano)"],
    ["UY", "Uruguay"], ["VE", "Venezuela"]
  ];

  const state = {
    answers: {},
    country: "INT",
    ageBand: "na",
    adultCheck: true,
    sentSig: ""
  };

  function injectStyles() {
    if (document.getElementById("bvcLatamCtxCss")) return;
    const st = document.createElement("style");
    st.id = "bvcLatamCtxCss";
    st.textContent = `
      .bvc-ctx-card { margin: 0 0 1.05rem; padding: 1rem 1.05rem; border: 1px solid #CBD5E1; border-radius: 13px; background: #F8FAFC; }
      .bvc-ctx-hd { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.45rem; margin-bottom: 0.35rem; }
      .bvc-ctx-title { margin: 0; font-size: 0.94rem; font-weight: 700; color: #142B47; }
      .bvc-ctx-prog { font-size: 0.82rem; font-weight: 700; padding: 0.16rem 0.6rem; border-radius: 999px; background: #E2E8F0; color: #1E293B; }
      .bvc-ctx-prog.is-done { background: #DCFCE7; color: #166534; }
      .bvc-ctx-sub { margin: 0 0 0.8rem; font-size: 0.84rem; color: #475569; line-height: 1.45; }
      .bvc-ctx-q { margin-bottom: 0.72rem; }
      .bvc-ctx-q:last-of-type { margin-bottom: 0.2rem; }
      .bvc-ctx-qlbl { display: block; font-size: 0.86rem; font-weight: 600; color: #0F172A; margin-bottom: 0.38rem; line-height: 1.38; }
      .bvc-ctx-pills { display: flex; flex-wrap: wrap; gap: 0.38rem; }
      .bvc-ctx-pill { min-height: 36px; padding: 0.35rem 0.68rem; border: 1px solid #CBD5E1; border-radius: 999px; background: #FFFFFF; color: #1E293B; font: 600 0.82rem/1.25 "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; cursor: pointer; transition: background 0.12s, border-color 0.12s, color 0.12s; }
      .bvc-ctx-pill:hover { border-color: #142B47; background: #F1F5F9; }
      .bvc-ctx-pill.sel { background: #142B47; border-color: #142B47; color: #FFFFFF; }
      .bvc-ctx-inline { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.55rem; margin-top: 0.75rem; padding-top: 0.7rem; border-top: 1px solid #E2E8F0; }
      .bvc-ctx-sel { width: 100%; min-height: 38px; padding: 0.38rem 0.6rem; border: 1px solid #CBD5E1; border-radius: 8px; background: #FFFFFF; color: #0F172A; font-size: 0.84rem; }
      .bvc-ctx-note { margin: 0.75rem 0; padding: 0.85rem 1rem; border: 1px solid #CBD5E1; border-left: 4px solid #0F766E; border-radius: 10px; background: #F8FAFC; font-size: 0.86rem; color: #1E293B; line-height: 1.5; }
      .bvc-ctx-note strong { color: #142B47; }
      @media (max-width: 640px) { .bvc-ctx-inline { grid-template-columns: 1fr; } }
    `;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function ageToBand(ageYr) {
    const n = Number(ageYr);
    if (!Number.isFinite(n) || n < 18) return "na";
    if (n <= 24) return "18-24";
    if (n <= 34) return "25-34";
    if (n <= 49) return "35-49";
    return "50+";
  }

  function countAnswered() {
    return QUESTIONS.reduce((acc, q) => acc + (state.answers[q.key] ? 1 : 0), 0);
  }

  function mount(containerId, opts) {
    opts = opts || {};
    const el = document.getElementById(containerId || "bivecLatamContextMount");
    if (!el) return;
    injectStyles();

    const includeDemo = Boolean(opts.includeQuickDemo);
    const demoHtml = includeDemo
      ? `<div class="bvc-ctx-inline">
          <select id="bvcCtxCountry" class="bvc-ctx-sel" aria-label="País de residencia">
            ${COUNTRIES.map(([c, l]) => `<option value="${c}">${esc(l)}</option>`).join("")}
          </select>
          <select id="bvcCtxAgeBand" class="bvc-ctx-sel" aria-label="Franja de edad (mayores de 18)">
            <option value="na">Edad (≥ 18 años)</option>
            <option value="18-24">18 a 24 años</option>
            <option value="25-34">25 a 34 años</option>
            <option value="35-49">35 a 49 años</option>
            <option value="50+">50 años o más</option>
          </select>
        </div>`
      : "";

    el.innerHTML = `
      <div class="bvc-ctx-card" role="region" aria-label="Contexto de apoyo y bienestar">
        <div class="bvc-ctx-hd">
          <p class="bvc-ctx-title">Último paso · Tu red de apoyo y contexto (5 toques · 10 s)</p>
          <span id="bvcCtxProg" class="bvc-ctx-prog">0 / 5</span>
        </div>
        <p class="bvc-ctx-sub">Complementa tu informe con una lectura de tu red de apoyo y suma de forma anónima a investigación abierta en Latinoamérica (no modifica tu puntaje oficial).</p>
        ${QUESTIONS.map(q => `
          <div class="bvc-ctx-q">
            <span class="bvc-ctx-qlbl">${esc(q.label)}</span>
            <div class="bvc-ctx-pills" data-ctx-key="${q.key}">
              ${q.opts.map(([val, txt]) => `<button type="button" class="bvc-ctx-pill" data-ctx-val="${val}" aria-pressed="false">${esc(txt)}</button>`).join("")}
            </div>
          </div>
        `).join("")}
        ${demoHtml}
      </div>`;

    el.querySelectorAll(".bvc-ctx-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        const group = btn.closest(".bvc-ctx-pills");
        if (!group) return;
        const key = group.dataset.ctxKey;
        const val = btn.dataset.ctxVal;
        const already = state.answers[key] === val;
        if (already) {
          delete state.answers[key];
          btn.classList.remove("sel");
          btn.setAttribute("aria-pressed", "false");
        } else {
          state.answers[key] = val;
          group.querySelectorAll(".bvc-ctx-pill").forEach(b => {
            const active = b === btn;
            b.classList.toggle("sel", active);
            b.setAttribute("aria-pressed", active ? "true" : "false");
          });
        }
        const cnt = countAnswered();
        const prog = document.getElementById("bvcCtxProg");
        if (prog) {
          prog.textContent = cnt === 5 ? "5 / 5 listo" : `${cnt} / 5`;
          prog.classList.toggle("is-done", cnt === 5);
        }
      });
    });

    const cSel = document.getElementById("bvcCtxCountry");
    if (cSel) cSel.addEventListener("change", () => { state.country = cSel.value || "INT"; });
    const aSel = document.getElementById("bvcCtxAgeBand");
    if (aSel) aSel.addEventListener("change", () => { state.ageBand = aSel.value || "na"; });
  }

  function getAnswers() {
    return Object.assign({}, state.answers);
  }

  function buildPersonalNoteHtml() {
    const a = state.answers;
    if (!countAnswered()) return "";
    const notes = [];
    if (a.network_size === "0" || a.network_size === "1") {
      notes.push("Reportas una red cercana de apoyo muy reducida (" + (a.network_size === "0" ? "0 personas" : "1 persona") + "); fortalecer incluso un vínculo de confianza o un recurso profesional es un factor protector clave.");
    }
    if (a.support_first === "ia" || a.ai_emo_use === "weekly" || a.ai_emo_use === "daily") {
      notes.push("Indicas uso frecuente de IA para desahogo emocional: una IA puede ordenar ideas, pero no sustituye contención humana ni criterio clínico en momentos de crisis.");
    }
    if (a.caregiver_load === "4" || a.caregiver_load === "5") {
      notes.push("Percibes una concentración alta del cuidado emocional en 1–2 personas de tu entorno, un patrón asociado a desgaste acumulativo en equipos y comunidades.");
    }
    if (a.access_barrier && a.access_barrier !== "none") {
      const mapB = { cost: "el costo", wait: "los tiempos de espera", stigma: "la privacidad o estigma", distrust: "no saber dónde acudir" };
      notes.push("Señalas " + (mapB[a.access_barrier] || "una barrera") + " como freno para acudir a un profesional; en el directorio de BIVEC tienes líneas gratuitas de orientación en 22 países.");
    }
    if (!notes.length) {
      notes.push("Tu perfil contextual muestra presencia de red de apoyo humana y sin señales inmediatas de sobrecarga de cuidado reportada.");
    }
    return `<div class="bvc-ctx-note"><strong>Lectura de tu red de apoyo y contexto:</strong> ${esc(notes.join(" "))}</div>`;
  }

  function renderPersonalNote(targetElOrId) {
    const el = typeof targetElOrId === "string" ? document.getElementById(targetElOrId) : targetElOrId;
    if (!el) return;
    el.innerHTML = buildPersonalNoteHtml();
  }

  function submit(meta) {
    meta = meta || {};
    if (countAnswered() === 0) return false;
    if (meta.consent === false) return false;
    if (meta.isMinor === true) return false;
    if (meta.ageYr !== undefined && meta.ageYr !== null && Number(meta.ageYr) > 0 && Number(meta.ageYr) < 18) return false;
    try {
      if (localStorage.getItem("bivec:ignore_telemetry") === "1") return false;
    } catch (_e) {}

    const a = state.answers;
    const country = (meta.countryIso && meta.countryIso !== "NA") ? String(meta.countryIso).toUpperCase() : (state.country || "INT");
    const ageBand = meta.ageBand || (meta.ageYr ? ageToBand(meta.ageYr) : state.ageBand) || "na";
    const sexRaw = String(meta.sexCode || "na").toUpperCase();
    const sexCode = (sexRaw === "F" || sexRaw === "M" || sexRaw === "O") ? sexRaw : "na";

    const payload = {
      instrument: String(meta.instrument || ""),
      primary_score: Number.isFinite(Number(meta.primaryScore)) ? Number(meta.primaryScore) : null,
      secondary_score: Number.isFinite(Number(meta.secondaryScore)) ? Number(meta.secondaryScore) : null,
      severity_band: String(meta.severityBand || "na"),
      item9_positive: Boolean(meta.item9Positive),
      country_iso: country,
      age_band: ageBand,
      age_yr: meta.ageYr || null,
      sex_code: sexCode,
      hour_local: new Date().getHours(),
      support_first: a.support_first || "na",
      network_size: a.network_size || "na",
      caregiver_load: a.caregiver_load ? Number(a.caregiver_load) : null,
      ai_emo_use: a.ai_emo_use || "na",
      access_barrier: a.access_barrier || "na"
    };

    const sig = JSON.stringify(payload);
    if (sig === state.sentSig) return false;
    state.sentSig = sig;

    try {
      fetch("/api/ops/context-signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: sig,
        keepalive: true
      }).catch(function () {});
    } catch (_e) {}
    return true;
  }

  global.BivecLatamContext = {
    QUESTIONS,
    mount,
    getAnswers,
    buildPersonalNoteHtml,
    renderPersonalNote,
    submit,
    ageToBand
  };

  function autoMount() {
    const el = document.getElementById("bivecLatamContextMount");
    if (el) mount("bivecLatamContextMount", { includeQuickDemo: el.dataset.quickDemo === "1" });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMount);
  } else {
    autoMount();
  }
})(typeof window !== "undefined" ? window : globalThis);

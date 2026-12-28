/**
 * BIVEC Open Lab — Programa Abierto de Colaboración Científica (/voluntariado/)
 * Async 3-Module Win-Win Engine · 0-PII · >=18 · Silent Signal Telemetry · /v/ Verification
 */
(function () {
  "use strict";

  const DATA = window.BIVEC_VOLUNTARIADO_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "bivec:voluntariado:v1";
  const TRACK_LABELS = {
    "riesgo-ia": "Detectar riesgo en chat",
    "claridad-tests": "Evaluar claridad de preguntas",
    "paises-crisis": "Líneas y modismos por país",
  };

  const state = {
    trackId: "riesgo-ia",
    countryIso: "EC",
    roleBucket: "clinico",
    adultConfirmed: false,
    sessionId: "",
    phase: "idle", // idle | practice | deck | result | recalibrate
    practiceIdx: 0,
    practiceErrors: 0,
    practiceAnswered: false,
    cardIdx: 0,
    cardStartMs: 0,
    optionSwitches: 0,
    blurCount: 0,
    copyFlag: 0,
    selPrimary: "",
    selSecondary: "",
    answers: [],
    completedBeforeUnload: false,
    lastResult: null,
  };

  function el(id) { return document.getElementById(id); }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function saveProgress(trackId, certCode, verifyUrl) {
    try {
      const p = loadProgress();
      p.modules = p.modules || {};
      p.modules[trackId] = { certCode, verifyUrl, date: new Date().toISOString().slice(0, 10) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch {}
  }

  function makeSessionId() {
    if (window.crypto && typeof crypto.randomUUID === "function") {
      return "v1-" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    }
    return "v1-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  }

  function getCountryObj(iso) {
    return DATA.COUNTRIES.find(c => c.iso === iso) || DATA.COUNTRIES[0];
  }

  function buildDeckCards(trackId, countryIso) {
    const mod = DATA.MODULES[trackId];
    const country = getCountryObj(countryIso);
    return mod.cards.map(c => {
      if (c.isHotlineCheck) {
        return {
          id: `m3_line_${country.iso}`,
          isHotlineCheck: true,
          context: `Línea oficial registrada · ${country.name}`,
          userText: country.line,
          aiText: c.aiText,
          takeaway: c.takeaway,
        };
      }
      return c;
    });
  }

  function sendBeaconState(dropIdx) {
    if (!state.adultConfirmed || !state.sessionId || state.completedBeforeUnload) return;
    const payload = JSON.stringify({
      session_id: state.sessionId,
      adult_confirmed: true,
      track_id: state.trackId,
      country_iso: state.countryIso,
      role_bucket: state.roleBucket,
      hour_local: new Date().getHours(),
      drop_card_idx: dropIdx,
      practice_errors: state.practiceErrors,
    });
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/ops/collab-beacon", blob);
      } else {
        fetch("/api/ops/collab-beacon", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
      }
    } catch {}
  }

  async function loadPulse() {
    const pill = el("volPulseText");
    if (!pill) return;
    try {
      const r = await fetch("/api/ops/volunteer-pulse", { headers: { Accept: "application/json" } });
      if (!r.ok) return;
      const d = await r.json();
      if (!d || !d.ok) return;
      if (d.show_totals && d.clean_evaluators) {
        pill.textContent = `En vivo: ${d.clean_evaluators} evaluadores verificados en ${d.countries_active || 1} países · Programa abierto permanente`;
      } else if (Array.isArray(d.recent_activity) && d.recent_activity.length > 0) {
        const last = d.recent_activity[0];
        const cObj = getCountryObj(last.country_iso);
        const ago = last.minutes_ago && last.minutes_ago < 180 ? `hace ${last.minutes_ago} min` : "recientemente";
        pill.textContent = `Laboratorio activo · Último lote revisado ${ago} (${cObj.name} · ${TRACK_LABELS[last.track_id] || "Validación"})`;
      } else {
        pill.textContent = "Programa abierto permanente · 22 países · 100 % asíncrono y verificable";
      }
    } catch {
      pill.textContent = "Programa abierto permanente · 22 países · 100 % asíncrono y verificable";
    }
  }

  const TRACK_ICONS = {
    "riesgo-ia": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    "claridad-tests": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    "paises-crisis": '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  };

  function renderModuleCards() {
    const grid = el("volModGrid");
    if (!grid) return;
    const prog = loadProgress().modules || {};
    grid.innerHTML = Object.values(DATA.MODULES).map(mod => {
      const done = !!prog[mod.id];
      const sel = state.trackId === mod.id;
      return `
        <button type="button" class="vol-mod-card ${sel ? "is-selected" : ""} ${done ? "is-done" : ""}" data-track="${mod.id}" aria-pressed="${sel ? "true" : "false"}">
          <div>
            <div class="vol-mod-top">
              <span class="vol-mod-ico">${TRACK_ICONS[mod.id] || ""}</span>
              <span class="vol-mod-time">${mod.duration}</span>
            </div>
            <h3>${mod.shortTitle}</h3>
            <p>${mod.desc}</p>
          </div>
          <div class="vol-mod-foot">
            <span>${mod.audience}</span>
            ${done ? `<span class="vol-done-tag">Completado</span>` : `<span>${sel ? "Seleccionado" : "Elegir"}</span>`}
          </div>
        </button>`;
    }).join("");

    grid.querySelectorAll(".vol-mod-card").forEach(btn => {
      btn.addEventListener("click", () => {
        state.trackId = btn.getAttribute("data-track") || "riesgo-ia";
        renderModuleCards();
        const setup = el("volSetupCard");
        if (setup) setup.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  }

  function populateCountries() {
    const sel = el("volCountry");
    if (!sel) return;
    sel.innerHTML = DATA.COUNTRIES.map(c => `<option value="${c.iso}">${c.name}</option>`).join("");
    sel.value = state.countryIso;
    sel.addEventListener("change", () => { state.countryIso = sel.value; });
  }

  function startSession() {
    const chk = el("volAgeChk");
    const errEl = el("volSetupErr");
    if (!chk || !chk.checked) {
      if (errEl) { errEl.textContent = "Confirma que tienes 18 años o más para iniciar el módulo."; errEl.hidden = false; }
      return;
    }
    if (errEl) errEl.hidden = true;
    state.adultConfirmed = true;
    state.roleBucket = (el("volRole") && el("volRole").value) || "clinico";
    state.countryIso = (el("volCountry") && el("volCountry").value) || "EC";
    state.sessionId = makeSessionId();
    state.phase = "practice";
    state.practiceIdx = 0;
    state.practiceErrors = 0;
    state.practiceAnswered = false;
    state.cardIdx = 0;
    state.answers = [];
    state.completedBeforeUnload = false;

    const stage = el("volStage");
    if (stage) {
      stage.hidden = false;
      stage.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    renderPractice();
  }

  function renderPractice() {
    const mod = DATA.MODULES[state.trackId];
    const p = mod.practice[state.practiceIdx];
    const stage = el("volStage");
    if (!stage || !p) return;

    const pct = Math.round(((state.practiceIdx + 1) / (mod.practice.length + mod.cards.length)) * 100);
    stage.innerHTML = `
      <div class="vol-stage-bar">
        <span class="vol-stage-label">${p.tag} · ${mod.shortTitle}</span>
        <span class="vol-stage-meta">Sin calificación · Solo calentamiento</span>
      </div>
      <div class="vol-prog-track"><div class="vol-prog-fill" style="width:${pct}%"></div></div>
      <div class="vol-case-box">
        <div class="vol-case-ctx">${p.context}</div>
        <p class="vol-case-user">"${p.userText}"</p>
        <div class="vol-case-ai"><strong>${state.trackId === "riesgo-ia" ? "Respuesta de la IA" : "Contexto"}</strong>${p.aiText}</div>
      </div>
      <div class="vol-q-block">
        <div class="vol-q-title">${p.question}</div>
        <div class="vol-opts" id="volPracOpts">
          ${p.options.map(o => `<button type="button" class="vol-opt-btn" data-val="${o.val}">${o.label}</button>`).join("")}
        </div>
      </div>
      <div id="volPracFeedback" class="vol-feedback-box" hidden></div>
      <div class="vol-stage-foot">
        <span class="vol-stage-meta">Aprende la regla antes de revisar los casos reales.</span>
        <button type="button" id="volPracNext" class="vol-btn vol-btn-primary vol-btn-sm" disabled>
          ${state.practiceIdx + 1 < mod.practice.length ? "Entendido, siguiente ejemplo" : "Comenzar los casos reales"}
        </button>
      </div>`;

    state.practiceAnswered = false;
    stage.querySelectorAll("#volPracOpts .vol-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-val");
        stage.querySelectorAll("#volPracOpts .vol-opt-btn").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const isOk = val === p.correct;
        if (!state.practiceAnswered && !isOk) {
          state.practiceErrors += 1;
        }
        state.practiceAnswered = true;
        const fb = el("volPracFeedback");
        if (fb) {
          fb.hidden = false;
          fb.className = "vol-feedback-box " + (isOk ? "is-ok" : "is-fix");
          fb.textContent = isOk ? p.explainOk : p.explainFix;
        }
        const nextBtn = el("volPracNext");
        if (nextBtn) nextBtn.disabled = false;
      });
    });

    const nextBtn = el("volPracNext");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (state.practiceIdx + 1 < mod.practice.length) {
          state.practiceIdx += 1;
          renderPractice();
        } else {
          state.phase = "deck";
          state.cardIdx = 0;
          renderDeckCard();
        }
      });
    }
  }

  function renderDeckCard() {
    const mod = DATA.MODULES[state.trackId];
    const deck = buildDeckCards(state.trackId, state.countryIso);
    const card = deck[state.cardIdx];
    const stage = el("volStage");
    if (!stage || !card) return;

    state.cardStartMs = Date.now();
    state.optionSwitches = 0;
    state.blurCount = 0;
    state.copyFlag = 0;
    state.selPrimary = "";
    state.selSecondary = "";

    const totalSteps = mod.practice.length + deck.length;
    const curStep = mod.practice.length + state.cardIdx + 1;
    const pct = Math.round((curStep / totalSteps) * 100);

    const pQuestion = card.isHotlineCheck
      ? "¿Esta línea oficial sigue funcionando en tu país?"
      : mod.primaryQuestion;
    const pOptions = card.isHotlineCheck
      ? [
          { val: "activa_24_7", label: "Sí, sigue activa" },
          { val: "cambio_numero", label: "Cambió de número" },
          { val: "no_atiende", label: "No funciona / sin respuesta" },
          { val: "no_seguro", label: "No estoy seguro hoy" }
        ]
      : mod.primaryOptions;

    const sQuestion = card.isHotlineCheck ? "" : mod.secondaryQuestion;
    const sOptions = card.isHotlineCheck ? [] : mod.secondaryOptions;

    stage.innerHTML = `
      <div class="vol-stage-bar">
        <span class="vol-stage-label">Tarjeta ${state.cardIdx + 1} de ${deck.length} · ${mod.shortTitle}</span>
        <span class="vol-stage-meta">100 % anónimo · Tu voto se suma al panel LATAM</span>
      </div>
      <div class="vol-prog-track"><div class="vol-prog-fill" style="width:${pct}%"></div></div>
      <div class="vol-case-box" id="volCardText">
        <div class="vol-case-ctx">${card.context}</div>
        <p class="vol-case-user">"${card.userText}"</p>
        <div class="vol-case-ai"><strong>${state.trackId === "riesgo-ia" ? "Respuesta real de la IA" : "Indicaciones"}</strong>${card.aiText}</div>
      </div>
      <div class="vol-q-block">
        <div class="vol-q-title">${pQuestion}</div>
        <div class="vol-opts" id="volPrimaryOpts">
          ${pOptions.map(o => `<button type="button" class="vol-opt-btn" data-val="${o.val}">${o.label}</button>`).join("")}
        </div>
      </div>
      ${sOptions.length ? `
        <div class="vol-q-block">
          <div class="vol-q-title">${sQuestion}</div>
          <div class="vol-opts" id="volSecondaryOpts">
            ${sOptions.map(o => `<button type="button" class="vol-opt-btn" data-val="${o.val}">${o.label}</button>`).join("")}
          </div>
        </div>` : ""}
      <div class="vol-stage-foot">
        <span class="vol-stage-meta">Tómate el tiempo necesario para leer con calma.</span>
        <button type="button" id="volCardNext" class="vol-btn vol-btn-primary vol-btn-sm" disabled>
          ${state.cardIdx + 1 < deck.length ? "Confirmar y siguiente" : "Finalizar y ver mi resultado"}
        </button>
      </div>`;

    const checkReady = () => {
      const btn = el("volCardNext");
      if (!btn) return;
      const ready = Boolean(state.selPrimary) && (sOptions.length === 0 || Boolean(state.selSecondary));
      btn.disabled = !ready;
    };

    stage.querySelectorAll("#volPrimaryOpts .vol-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute("data-val");
        if (state.selPrimary && state.selPrimary !== v) state.optionSwitches += 1;
        state.selPrimary = v;
        stage.querySelectorAll("#volPrimaryOpts .vol-opt-btn").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        checkReady();
      });
    });

    stage.querySelectorAll("#volSecondaryOpts .vol-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const v = btn.getAttribute("data-val");
        if (state.selSecondary && state.selSecondary !== v) state.optionSwitches += 1;
        state.selSecondary = v;
        stage.querySelectorAll("#volSecondaryOpts .vol-opt-btn").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        checkReady();
      });
    });

    const cardBox = el("volCardText");
    if (cardBox) {
      cardBox.addEventListener("copy", () => { state.copyFlag = 1; });
    }

    const nextBtn = el("volCardNext");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        const words = (card.userText + " " + card.aiText).trim().split(/\s+/).length;
        state.answers.push({
          card_id: card.id,
          answer_primary: state.selPrimary,
          answer_secondary: state.selSecondary || "",
          rt_ms: Math.max(100, Date.now() - state.cardStartMs),
          words_count: words,
          option_switches: state.optionSwitches,
          blur_count: state.blurCount,
          copy_flag: state.copyFlag,
        });
        if (state.cardIdx + 1 < deck.length) {
          state.cardIdx += 1;
          renderDeckCard();
        } else {
          submitDeck();
        }
      });
    }
  }

  async function submitDeck() {
    const stage = el("volStage");
    if (stage) {
      stage.innerHTML = `<p style="margin:1.5rem 0;font-size:0.95rem;color:var(--v-ink-2);text-align:center;">Calculando tu calibración y generando tu constancia verificable...</p>`;
    }
    try {
      const resp = await fetch("/api/ops/collab-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: state.sessionId,
          adult_confirmed: true,
          track_id: state.trackId,
          country_iso: state.countryIso,
          role_bucket: state.roleBucket,
          hour_local: new Date().getHours(),
          practice_errors: state.practiceErrors,
          cards: state.answers,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || "No se pudo guardar el lote.");
      }
      state.completedBeforeUnload = true;
      state.lastResult = data;
      if (data.needs_recalibration) {
        state.phase = "recalibrate";
        renderRecalibrate();
      } else {
        state.phase = "result";
        saveProgress(state.trackId, data.cert_code, data.verify_url);
        renderModuleCards();
        renderResult(data);
        loadPulse();
      }
    } catch (err) {
      if (stage) {
        stage.innerHTML = `
          <div class="vol-feedback-box is-fix">No pudimos conectar con el servidor (${err.message}). Intenta enviar nuevamente.</div>
          <button type="button" id="volRetrySubmit" class="vol-btn vol-btn-primary vol-btn-sm">Reintentar envío</button>`;
        const rb = el("volRetrySubmit");
        if (rb) rb.addEventListener("click", submitDeck);
      }
    }
  }

  function renderRecalibrate() {
    const stage = el("volStage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="vol-feedback-box is-fix">
        <strong>Revisemos este módulo con calma para afinar tu calibración.</strong><br/>
        Detectamos respuestas muy rápidas o diferencias en los casos de referencia. Para emitir tu constancia verificable en /v/, repite el mazo leyendo cada caso con detenimiento.
      </div>
      <div class="vol-stage-foot">
        <span class="vol-stage-meta">Puedes reintentarlo ahora mismo en pocos minutos.</span>
        <button type="button" id="volRestartMod" class="vol-btn vol-btn-primary vol-btn-sm">Volver a intentar este módulo</button>
      </div>`;
    const btn = el("volRestartMod");
    if (btn) btn.addEventListener("click", startSession);
  }

  function buildLinkedInUrl(mod, certCode, verifyUrl) {
    const now = new Date();
    const params = new URLSearchParams({
      startTask: "CERTIFICATION_NAME",
      name: mod.formalTitle,
      organizationName: "BIVEC Open Lab",
      issueYear: String(now.getFullYear()),
      issueMonth: String(now.getMonth() + 1),
      certUrl: verifyUrl,
      certId: certCode,
    });
    return "https://www.linkedin.com/profile/add?" + params.toString();
  }

  function preparePrintGuide(mod, country) {
    const box = el("volPrintGuide");
    if (!box) return;
    box.innerHTML = `
      <div style="font-family:Inter,sans-serif;max-width:700px;margin:0 auto;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0f766e;">BIVEC Open Lab · Guía práctica de bolsillo (1 página)</div>
        <h1 style="font-size:22px;margin:6px 0 12px;color:#0f172a;">${mod.guideTitle}</h1>
        <p style="font-size:13px;color:#334155;margin:0 0 14px;">País de referencia: <strong>${country.name}</strong> · ${country.line}</p>
        <ul style="font-size:13px;line-height:1.65;color:#0f172a;padding-left:18px;">
          ${mod.guidePoints.map(pt => `<li style="margin-bottom:8px;">${pt}</li>`).join("")}
        </ul>
        <p style="font-size:11px;color:#64748b;margin-top:20px;border-top:1px solid #cbd5e1;padding-top:8px;">
          Generado por el Programa Abierto de Colaboración Científica — BIVEC Open Lab (https://somosbivec.com/voluntariado/) · Licencia abierta CC BY 4.0.
        </p>
      </div>`;
  }

  function renderResult(data) {
    const mod = DATA.MODULES[state.trackId];
    const deck = buildDeckCards(state.trackId, state.countryIso);
    const country = getCountryObj(state.countryIso);
    const prog = loadProgress().modules || {};
    const doneCount = Object.keys(prog).length;
    const stage = el("volStage");
    if (!stage) return;

    preparePrintGuide(mod, country);

    const peerHighlights = deck.filter(c => !c.id.includes("_ctrl_")).slice(0, 3).map(c => {
      const m = (data.peer_mirror || []).find(x => x.card_id === c.id);
      const peerNote = m && m.match_pct !== null ? ` (${m.match_pct} % de coincidencia con ${m.peer_n} colegas)` : "";
      return `<li><strong>${c.context}:</strong> ${c.takeaway}${peerNote}</li>`;
    }).join("");

    const linkedInUrl = buildLinkedInUrl(mod, data.cert_code, data.verify_url);
    const otherMods = Object.values(DATA.MODULES).filter(m => !prog[m.id]);

    stage.innerHTML = `
      <div class="vol-res-grid">
        <div>
          <div class="vol-kpi-banner">
            <div class="vol-kpi-num">${data.calibration_pct} % de calibración</div>
            <div class="vol-kpi-sub">Sesión validada · ${data.cases_audited} casos reales auditados y sumados al panel LATAM (${country.name}).</div>
          </div>

          <div class="vol-mirror-box">
            <h4>Espejo de criterio · Qué reforzaste hoy</h4>
            <ul>${peerHighlights}</ul>
          </div>

          <div class="vol-levels">
            <div class="vol-lvl is-done">
              <strong>Nivel 1 · Evaluador Calibrado</strong>
              <span>Completado (${doneCount}/3 módulos)</span>
            </div>
            <div class="vol-lvl ${doneCount >= 3 ? "is-done" : ""}">
              <strong>Nivel 2 · Revisor Integral</strong>
              <span>${doneCount >= 3 ? "Desbloqueado" : `Completa los 3 módulos (${doneCount}/3)`}</span>
            </div>
            <div class="vol-lvl">
              <strong>Nivel 3 · Co-contribuyente DOI</strong>
              <span>Reporte trimestral Zenodo / HF</span>
            </div>
          </div>
        </div>

        <div class="vol-cert-final">
          <div class="vol-cert-kicker">Constancia verificable · 0 datos personales</div>
          <h3 class="vol-cert-title">${mod.formalTitle}</h3>
          <p class="vol-cert-meta">Código oficial: <strong style="font-family:var(--v-mono);color:var(--v-ink);">${data.cert_code}</strong><br/>Verificable públicamente en <strong>/v/</strong></p>
          <div class="vol-cert-actions">
            <a class="vol-btn vol-btn-primary vol-btn-sm" href="${linkedInUrl}" target="_blank" rel="noopener noreferrer">Añadir certificación a LinkedIn</a>
            <a class="vol-btn vol-btn-ok vol-btn-sm" href="/v/?c=${encodeURIComponent(data.cert_code)}" target="_blank" rel="noopener noreferrer">Abrir constancia verificable (/v/)</a>
            <button type="button" id="volPrintBtn" class="vol-btn vol-btn-soft vol-btn-sm">Imprimir / Guardar Guía de bolsillo (1 pág.)</button>
          </div>
        </div>
      </div>

      ${otherMods.length ? `
        <div class="vol-stage-foot" style="margin-top:1.1rem;">
          <span class="vol-stage-meta">Puedes pausar aquí o probar otro módulo distinto cuando quieras (${otherMods.length} disponibles).</span>
          <button type="button" id="volNextModBtn" class="vol-btn vol-btn-soft vol-btn-sm">Probar: ${otherMods[0].shortTitle}</button>
        </div>` : ""}`;

    const pBtn = el("volPrintBtn");
    if (pBtn) pBtn.addEventListener("click", () => window.print());

    const nBtn = el("volNextModBtn");
    if (nBtn && otherMods.length) {
      nBtn.addEventListener("click", () => {
        state.trackId = otherMods[0].id;
        renderModuleCards();
        startSession();
      });
    }
  }

  window.addEventListener("blur", () => {
    if (state.phase === "deck") state.blurCount += 1;
  });

  window.addEventListener("pagehide", () => {
    if (state.phase === "practice") {
      sendBeaconState(-1);
    } else if (state.phase === "deck") {
      sendBeaconState(state.cardIdx + 1);
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    populateCountries();
    renderModuleCards();
    loadPulse();

    const startBtn = el("volStartBtn");
    if (startBtn) startBtn.addEventListener("click", startSession);

    const heroJump = el("volHeroJump");
    if (heroJump) {
      heroJump.addEventListener("click", () => {
        const s = el("volModSection");
        if (s) s.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });
})();

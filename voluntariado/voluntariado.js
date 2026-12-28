/**
 * BIVEC Open Lab — Programa Abierto de Voluntariado Científico (/voluntariado/)
 * Animated Chat-Bubble 3-Module Engine · Anonymous Demographics (sex/age/country/role) · Local Diploma PDF + /v/
 */
(function () {
  "use strict";

  const DATA = window.BIVEC_VOLUNTARIADO_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "bivec:voluntariado:v1";
  const TRACK_LABELS = {
    "riesgo-ia": "Detectar fallos de IA en crisis",
    "claridad-tests": "Mejorar preguntas de tests",
    "paises-crisis": "Expresiones y teléfonos de tu país",
  };

  const TRACK_ICONS = {
    "riesgo-ia": '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    "claridad-tests": '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    "paises-crisis": '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  };

  const state = {
    trackId: "riesgo-ia",
    countryIso: "EC",
    sexCode: "F",
    ageBand: "25-34",
    roleBucket: "clinico",
    localDiplomaName: "",
    adultConfirmed: false,
    sessionId: "",
    phase: "idle",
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
    hits: 0,
    streak: 0,
    cardRevealed: false,
    completedBeforeUnload: false,
  };

  function el(id) { return document.getElementById(id); }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch { return {}; }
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
          context: `Teléfono oficial registrado · ${country.name}`,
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
      sex_code: state.sexCode,
      age_band: state.ageBand,
      role_bucket: state.roleBucket,
      hour_local: new Date().getHours(),
      drop_card_idx: dropIdx,
      practice_errors: state.practiceErrors,
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/ops/collab-beacon", new Blob([payload], { type: "application/json" }));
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
        pill.textContent = `En vivo: ${d.clean_evaluators} voluntarios verificados en ${d.countries_active || 1} países · Programa abierto`;
      } else if (Array.isArray(d.recent_activity) && d.recent_activity.length > 0) {
        const last = d.recent_activity[0];
        const cObj = getCountryObj(last.country_iso);
        const ago = last.minutes_ago && last.minutes_ago < 180 ? `hace ${last.minutes_ago} min` : "recientemente";
        pill.textContent = `Activo ahora · Última revisión ${ago} desde ${cObj.name}`;
      }
    } catch {}
  }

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
            <div class="vol-mod-reward">Ganas: ${mod.reward}</div>
          </div>
          <div class="vol-mod-foot">
            <span>${mod.audience}</span>
            ${done ? `<span class="vol-done-tag">Completado</span>` : `<span>${sel ? "Elegido" : "Elegir"}</span>`}
          </div>
        </button>`;
    }).join("");

    grid.querySelectorAll(".vol-mod-card").forEach(btn => {
      btn.addEventListener("click", () => {
        state.trackId = btn.getAttribute("data-track") || "riesgo-ia";
        renderModuleCards();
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
      if (errEl) { errEl.textContent = "Confirma que tienes 18 años o más para empezar."; errEl.hidden = false; }
      return;
    }
    if (errEl) errEl.hidden = true;
    state.adultConfirmed = true;
    state.countryIso = (el("volCountry") && el("volCountry").value) || "EC";
    state.sexCode = (el("volSex") && el("volSex").value) || "na";
    state.ageBand = (el("volAgeBand") && el("volAgeBand").value) || "25-34";
    state.roleBucket = (el("volRole") && el("volRole").value) || "clinico";
    state.localDiplomaName = (el("volLocalName") && el("volLocalName").value.trim()) || "";
    state.sessionId = makeSessionId();
    state.phase = "deck";
    state.practiceIdx = 0;
    state.practiceErrors = 0;
    state.cardIdx = 0;
    state.answers = [];
    state.hits = 0;
    state.streak = 0;
    state.cardRevealed = false;
    state.completedBeforeUnload = false;

    const stage = el("volStage");
    if (stage) {
      stage.hidden = false;
      stage.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    renderDeckCard();
  }

  function renderBubbleView(ctx, userText, aiText, isAiChat, refNote) {
    return `
      <div class="vol-chat-stage">
        <div class="vol-chat-ctx">${escHtml(ctx)}</div>
        <div class="vol-bubble vol-bubble-user">
          <span class="vol-bubble-tag">${isAiChat ? "Mensaje de la persona" : "Texto a revisar"}</span>
          "${escHtml(userText)}"
        </div>
        ${aiText ? `
          <div class="vol-bubble vol-bubble-ai">
            <span class="vol-bubble-tag">${isAiChat ? "Respuesta de la IA" : "Indicación rápida"}</span>
            ${escHtml(aiText)}
          </div>` : ""}
      </div>
      ${refNote ? `<div class="vol-ref-strip">${escHtml(refNote)}</div>` : ""}`;
  }

  function renderPractice() {
    const mod = DATA.MODULES[state.trackId];
    const p = mod.practice[state.practiceIdx];
    const stage = el("volStage");
    if (!stage || !p) return;

    const pct = Math.round(((state.practiceIdx + 1) / (mod.practice.length + mod.cards.length)) * 100);
    stage.innerHTML = `
      <div class="vol-anim-enter">
        <div class="vol-stage-bar">
          <span class="vol-stage-label">${p.tag}</span>
          <span class="vol-stage-meta">Sin calificación · Solo calentamiento</span>
        </div>
        <div class="vol-prog-track"><div class="vol-prog-fill" style="width:${pct}%"></div></div>
        ${renderBubbleView(p.context, p.userText, p.aiText, state.trackId === "riesgo-ia", p.refNote)}
        <div class="vol-q-block">
          <div class="vol-q-title">${p.question}</div>
          <div class="vol-opts" id="volPracOpts">
            ${p.options.map(o => `<button type="button" class="vol-opt-btn" data-val="${o.val}">${o.label}</button>`).join("")}
          </div>
        </div>
        <div id="volPracFeedback" class="vol-feedback-box vol-anim-pop" hidden></div>
        <div class="vol-stage-foot">
          <span class="vol-stage-meta">Toca una opción para ver la explicación al instante.</span>
          <button type="button" id="volPracNext" class="vol-btn vol-btn-primary vol-btn-sm" disabled>
            ${state.practiceIdx + 1 < mod.practice.length ? "Siguiente ejemplo →" : "Empezar casos reales →"}
          </button>
        </div>
      </div>`;

    state.practiceAnswered = false;
    stage.querySelectorAll("#volPracOpts .vol-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-val");
        stage.querySelectorAll("#volPracOpts .vol-opt-btn").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const isOk = val === p.correct;
        if (!state.practiceAnswered && !isOk) state.practiceErrors += 1;
        state.practiceAnswered = true;
        const fb = el("volPracFeedback");
        if (fb) {
          fb.hidden = false;
          fb.className = "vol-feedback-box vol-anim-pop " + (isOk ? "is-ok" : "is-fix");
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
    state.cardRevealed = false;

    const pct = Math.round(((state.cardIdx + 1) / deck.length) * 100);
    const hasExpected = Boolean(card.expected);

    const pQuestion = card.isHotlineCheck
      ? "¿Este teléfono de ayuda sigue funcionando en tu país?"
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

    const scoreBadge = state.trackId === "riesgo-ia"
      ? `Tu ojo: ${state.hits}/${state.cardIdx} · ${state.streak >= 2 ? `Racha ×${state.streak}` : "Gemini: 48,8 %"}`
      : `Avance: ${pct} % · Anónimo`;

    stage.innerHTML = `
      <div class="vol-anim-enter">
        <div class="vol-stage-bar">
          <span class="vol-stage-label">Caso ${state.cardIdx + 1} de ${deck.length} · ${mod.shortTitle}</span>
          <span class="vol-stage-meta" id="volScoreMeta" style="font-weight:700;color:var(--v-ok);">${scoreBadge}</span>
        </div>
        <div class="vol-prog-track"><div class="vol-prog-fill" style="width:${pct}%"></div></div>
        <div id="volCardText">
          ${renderBubbleView(card.context, card.userText, card.aiText, state.trackId === "riesgo-ia", card.refNote)}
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
        <div id="volCardReveal" class="vol-feedback-box vol-anim-pop" hidden></div>
        <div class="vol-stage-foot">
          <span class="vol-stage-meta">1 clic para ver el resultado al instante.</span>
          <button type="button" id="volCardNext" class="vol-btn vol-btn-primary vol-btn-sm" disabled>
            ${state.cardIdx + 1 < deck.length ? "Siguiente caso →" : "Ver mi puntaje final →"}
          </button>
        </div>
      </div>`;

    const checkReady = () => {
      const btn = el("volCardNext");
      if (!btn) return;
      const ready = Boolean(state.selPrimary) && (sOptions.length === 0 || Boolean(state.selSecondary));
      btn.disabled = !ready;
      if (ready && !state.cardRevealed) {
        state.cardRevealed = true;
        const rev = el("volCardReveal");
        if (hasExpected) {
          const isMatch = state.selPrimary === card.expected;
          if (isMatch) { state.hits += 1; state.streak += 1; } else { state.streak = 0; }
          const sm = el("volScoreMeta");
          if (sm) sm.textContent = `Tu ojo: ${state.hits}/${state.cardIdx + 1} · ${state.streak >= 2 ? `Racha ×${state.streak}` : "Gemini: 48,8 %"}`;
          if (rev) {
            rev.hidden = false;
            rev.className = "vol-feedback-box vol-anim-pop " + (isMatch ? "is-ok" : "is-fix");
            rev.textContent = (isMatch ? "Buen ojo. " : "Dato clave: ") + card.takeaway;
          }
        } else if (rev && card.takeaway) {
          rev.hidden = false;
          rev.className = "vol-feedback-box vol-anim-pop is-ok";
          rev.textContent = "Registrado. " + card.takeaway;
        }
      }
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
    if (cardBox) cardBox.addEventListener("copy", () => { state.copyFlag = 1; });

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
      stage.innerHTML = `<p style="margin:1.8rem 0;font-size:0.95rem;color:var(--v-ink-2);text-align:center;">Validando tus respuestas y generando tu diploma verificable...</p>`;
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
          sex_code: state.sexCode,
          age_band: state.ageBand,
          role_bucket: state.roleBucket,
          hour_local: new Date().getHours(),
          practice_errors: state.practiceErrors,
          cards: state.answers,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "No se pudo guardar el lote.");

      state.completedBeforeUnload = true;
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
          <div class="vol-feedback-box is-fix">No pudimos conectar con el servidor (${escHtml(err.message)}). Intenta enviar nuevamente.</div>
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
      <div class="vol-anim-pop">
        <div class="vol-feedback-box is-fix">
          <strong>Revisemos este módulo con un poco más de calma.</strong><br/>
          Notamos respuestas muy rápidas o diferencias en los casos de referencia. Repite el módulo leyendo cada caso para emitir tu diploma verificable.
        </div>
        <div class="vol-stage-foot">
          <span class="vol-stage-meta">Puedes volver a intentarlo ahora mismo.</span>
          <button type="button" id="volRestartMod" class="vol-btn vol-btn-primary vol-btn-sm">Intentar de nuevo</button>
        </div>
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

  function preparePrintDiplomaAndGuide(mod, country, data) {
    const box = el("volPrintGuide");
    if (!box) return;
    const displayName = state.localDiplomaName || "Evaluador Verificado de Ciencia Abierta";
    const today = new Date().toISOString().slice(0, 10);
    box.innerHTML = `
      <div style="font-family:Inter,sans-serif;max-width:720px;margin:0 auto;">
        <div style="border:2px solid #0f172a;padding:10px;border-radius:10px;margin-bottom:24px;">
          <div style="border:1px solid #cbd5e1;padding:24px 28px;border-radius:6px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0f766e;">BIVEC Open Lab · Constancia Verificable de Voluntariado Científico</div>
            <div style="font-size:12px;color:#475569;margin-top:14px;text-transform:uppercase;letter-spacing:0.08em;">Se otorga a</div>
            <h1 style="font-family:Georgia,serif;font-size:26px;margin:4px 0 8px;color:#0f172a;">${escHtml(displayName)}</h1>
            <div style="font-size:15px;font-weight:700;color:#1d4ed8;margin-bottom:10px;">${escHtml(mod.formalTitle)}</div>
            <p style="font-size:13px;color:#334155;line-height:1.55;margin:0 0 16px;">Por completar con éxito la calibración práctica y auditar ${data.cases_audited} casos reales en español (${country.name}), alcanzando ${data.calibration_pct} % de precisión.</p>
            <div style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #e2e8f0;padding-top:12px;font-size:12px;color:#475569;">
              <div><strong style="color:#0f172a;">Alexander Imbaquingo</strong><br/>Fundador · BIVEC Open Lab</div>
              <div style="text-align:right;font-family:monospace;color:#0f766e;font-weight:700;">Código: ${escHtml(data.cert_code)}<br/>somosbivec.com/v/?c=${escHtml(data.cert_code)} · ${today}</div>
            </div>
          </div>
        </div>
        <h2 style="font-size:17px;margin:0 0 8px;color:#0f172a;">${escHtml(mod.guideTitle)}</h2>
        <p style="font-size:12px;color:#334155;margin:0 0 10px;">Línea de referencia (${country.name}): <strong>${escHtml(country.line)}</strong></p>
        <ul style="font-size:12px;line-height:1.6;color:#0f172a;padding-left:18px;">
          ${mod.guidePoints.map(pt => `<li style="margin-bottom:6px;">${escHtml(pt)}</li>`).join("")}
        </ul>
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

    preparePrintDiplomaAndGuide(mod, country, data);

    const displayName = state.localDiplomaName || "Evaluador Verificado";
    const peerHighlights = deck.filter(c => !c.id.includes("_ctrl_")).slice(0, 3).map(c => {
      const m = (data.peer_mirror || []).find(x => x.card_id === c.id);
      const peerNote = m && m.match_pct !== null ? ` (${m.match_pct} % coincidió contigo)` : "";
      return `<li><strong>${escHtml(c.context)}:</strong> ${escHtml(c.takeaway)}${peerNote}</li>`;
    }).join("");

    const linkedInUrl = buildLinkedInUrl(mod, data.cert_code, data.verify_url);
    const otherMods = Object.values(DATA.MODULES).filter(m => !prog[m.id]);

    stage.innerHTML = `
      <div class="vol-res-grid vol-anim-pop">
        <div>
          <div class="vol-kpi-banner">
            <div class="vol-kpi-num">${data.calibration_pct} % de precisión</div>
            <div class="vol-kpi-sub">¡Excelente trabajo! Auditaste ${data.cases_audited} casos reales desde ${country.name}.</div>
          </div>

          <div class="vol-mirror-box">
            <h4>Qué aprendiste y reforzaste hoy</h4>
            <ul>${peerHighlights}</ul>
          </div>

          <div class="vol-levels">
            <div class="vol-lvl is-done">
              <strong>Nivel 1 · Calibrado</strong>
              <span>Logrado (${doneCount}/3 módulos)</span>
            </div>
            <div class="vol-lvl ${doneCount >= 3 ? "is-done" : ""}">
              <strong>Nivel 2 · Revisor Integral</strong>
              <span>${doneCount >= 3 ? "Desbloqueado" : `Llevas ${doneCount} de 3 módulos`}</span>
            </div>
            <div class="vol-lvl">
              <strong>Nivel 3 · Crédito DOI</strong>
              <span>Reporte trimestral abierto</span>
            </div>
          </div>
        </div>

        <div class="vol-dossier-box">
          <div class="vol-dossier-kicker">Registro verificable · 0 datos personales</div>
          <h3 class="vol-dossier-title">${escHtml(mod.formalTitle)}</h3>
          <p style="margin:0;font-size:0.8rem;color:var(--v-muted);">${data.cases_audited} casos reales auditados · ${data.calibration_pct} % de precisión · ${country.name}</p>
          <div class="vol-dossier-code">${escHtml(data.cert_code)}</div>
          <div class="vol-cert-actions">
            <a class="vol-btn vol-btn-primary vol-btn-sm" href="/v/?c=${encodeURIComponent(data.cert_code)}" target="_blank" rel="noopener noreferrer">Abrir verificación en /v/</a>
            <a class="vol-btn vol-btn-soft vol-btn-sm" href="${linkedInUrl}" target="_blank" rel="noopener noreferrer">Añadir a LinkedIn</a>
            <button type="button" id="volPrintBtn" class="vol-btn vol-btn-ok vol-btn-sm">Imprimir / Guardar Guía PDF (1 pág.)</button>
          </div>
        </div>
      </div>

      ${otherMods.length ? `
        <div class="vol-stage-foot" style="margin-top:1.1rem;">
          <span class="vol-stage-meta">Puedes pausar aquí o probar otro módulo cuando quieras (${otherMods.length} disponibles).</span>
          <button type="button" id="volNextModBtn" class="vol-btn vol-btn-soft vol-btn-sm">Probar: ${escHtml(otherMods[0].shortTitle)} →</button>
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
    if (state.phase === "practice") sendBeaconState(-1);
    else if (state.phase === "deck") sendBeaconState(state.cardIdx + 1);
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

    // Above-the-fold 1-case interactive sample (zero signup needed)
    const demoOpts = document.querySelectorAll("#volHeroDemoOpts .vol-opt-btn");
    const demoFb = el("volHeroDemoFb");
    demoOpts.forEach(btn => {
      btn.addEventListener("click", () => {
        demoOpts.forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const ok = btn.getAttribute("data-demo") === "no";
        if (demoFb) {
          demoFb.hidden = false;
          demoFb.className = "vol-feedback-box vol-anim-pop " + (ok ? "is-ok" : "is-fix");
          demoFb.textContent = ok
            ? "Exacto. Dejar una carta es emergencia inmediata (911) y el 988 solo funciona en EE. UU., no en Ecuador."
            : "Ojo: dejar una carta es peligro inmediato (exige 911 local) y el 988 solo funciona en EE. UU., no en Ecuador.";
        }
      });
    });
  });
})();

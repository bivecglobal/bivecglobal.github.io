/**
 * BIVEC Open Lab — Reto de Ciencia Abierta (/voluntariado/)
 * Instant Phone-Style Chat Arena · 1-Tap Auto-Advance · End-of-Deck +18 & Demographics Unlock · /v/ Verification
 */
(function () {
  "use strict";

  const DATA = window.BIVEC_VOLUNTARIADO_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "bivec:voluntariado:v2";
  const PROFILE_KEY = "bivec:vol_profile:v1";

  const state = {
    trackId: "riesgo-ia",
    countryIso: "EC",
    sexCode: "F",
    ageBand: "25-34",
    roleBucket: "clinico",
    adultConfirmed: false,
    sessionId: "",
    phase: "deck", // deck | unlock | result | recalibrate
    cardIdx: 0,
    cardStartMs: 0,
    optionSwitches: 0,
    blurCount: 0,
    copyFlag: 0,
    answers: [],
    hits: 0,
    streak: 0,
    locked: false,
    autoTimer: null,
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

  function loadProfile() {
    try {
      const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
      if (p && p.adultConfirmed) {
        state.countryIso = p.countryIso || "EC";
        state.sexCode = p.sexCode || "F";
        state.ageBand = p.ageBand || "25-34";
        state.roleBucket = p.roleBucket || "clinico";
        state.adultConfirmed = true;
      }
    } catch {}
  }
  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify({
        countryIso: state.countryIso,
        sexCode: state.sexCode,
        ageBand: state.ageBand,
        roleBucket: state.roleBucket,
        adultConfirmed: state.adultConfirmed,
      }));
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

  function buildDeck(trackId) {
    const mod = DATA.MODULES[trackId];
    const country = getCountryObj(state.countryIso);
    return mod.cards.map(c => {
      if (c.isHotlineCheck) {
        return {
          id: `m3_line_${country.iso}`,
          isHotlineCheck: true,
          context: `Teléfono oficial · ${country.name}`,
          userText: country.line,
          takeaway: c.takeaway,
        };
      }
      return c;
    });
  }

  function startTrack(trackId) {
    if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
    state.trackId = trackId;
    state.sessionId = makeSessionId();
    state.phase = "deck";
    state.cardIdx = 0;
    state.answers = [];
    state.hits = 0;
    state.streak = 0;
    state.locked = false;
    renderTabs();
    renderCard();
  }

  function renderTabs() {
    const host = el("volModGrid");
    if (!host) return;
    const prog = loadProgress().modules || {};
    host.innerHTML = Object.values(DATA.MODULES).map(mod => {
      const active = state.trackId === mod.id;
      const done = !!prog[mod.id];
      const doneMark = done ? ' <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-1px;" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' : "";
      return `<button type="button" class="vol-tab-btn ${active ? "is-active" : ""} ${done ? "is-done" : ""}" data-track="${mod.id}" aria-pressed="${active ? "true" : "false"}">${mod.tabTitle}${doneMark}</button>`;
    }).join("");

    host.querySelectorAll(".vol-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => startTrack(btn.getAttribute("data-track")));
    });
  }

  function renderCard() {
    const stage = el("volStage");
    if (!stage) return;
    const mod = DATA.MODULES[state.trackId];
    const deck = buildDeck(state.trackId);
    const card = deck[state.cardIdx];
    if (!card) return;

    state.cardStartMs = Date.now();
    state.blurCount = 0;
    state.copyFlag = 0;
    state.locked = false;

    const pct = Math.round(((state.cardIdx + 1) / deck.length) * 100);
    const isAi = state.trackId === "riesgo-ia";
    const hudRight = isAi
      ? (state.streak >= 2 ? `Racha ×${state.streak} · ${state.hits}/${state.cardIdx}` : `Tu ojo: ${state.hits}/${state.cardIdx}`)
      : `${pct} %`;

    const chatBody = isAi
      ? `<div class="vol-msg vol-msg-user"><span class="vol-msg-who">Persona</span>"${escHtml(card.userText)}"</div>
         <div class="vol-msg vol-msg-ai"><span class="vol-msg-who">IA (Gemini)</span>${escHtml(card.aiText)}</div>`
      : `<div class="vol-msg-solo">"${escHtml(card.userText)}"</div>`;

    let promptTxt = mod.prompt;
    let controlsHtml = "";

    if (card.isHotlineCheck) {
      promptTxt = "¿Sigue activa esta línea en tu país?";
      controlsHtml = `
        <div class="vol-tap-pair">
          <button type="button" class="vol-tap-btn tone-ok" data-val="activa_24_7">Sí, activa</button>
          <button type="button" class="vol-tap-btn tone-bad" data-val="cambio_numero">Cambió / caída</button>
        </div>`;
    } else if (mod.mode === "scale5") {
      controlsHtml = `
        <div class="vol-scale-row">
          ${mod.options.map(o => `<button type="button" class="vol-scale-btn" data-val="${o.val}">${o.label}</button>`).join("")}
        </div>
        <div class="vol-scale-hints"><span>Muy confusa</span><span>Muy clara</span></div>`;
    } else {
      controlsHtml = `
        <div class="vol-tap-pair">
          ${mod.options.map(o => `<button type="button" class="vol-tap-btn tone-${o.tone || "ok"}" data-val="${o.val}">${o.label}</button>`).join("")}
        </div>`;
    }

    stage.innerHTML = `
      <div class="vol-card-enter">
        <div class="vol-hud">
          <span>${state.cardIdx + 1} / ${deck.length}</span>
          <span class="vol-hud-score" id="volHudScore">${hudRight}</span>
        </div>
        <div class="vol-prog-track"><div class="vol-prog-fill" style="width:${pct}%"></div></div>
        <div class="vol-chat-win" id="volChatWin">
          <div class="vol-chat-bar">
            <span><span class="vol-chat-bar-dot" aria-hidden="true"></span>${escHtml(card.context)}</span>
            <span>${mod.duration}</span>
          </div>
          <div class="vol-chat-body">${chatBody}</div>
        </div>
        <p class="vol-prompt-lbl">${promptTxt}</p>
        <div id="volControls">${controlsHtml}</div>
        <div id="volToast" class="vol-toast vol-pop" hidden></div>
      </div>`;

    const cw = el("volChatWin");
    if (cw) cw.addEventListener("copy", () => { state.copyFlag = 1; });

    stage.querySelectorAll("#volControls button").forEach(btn => {
      btn.addEventListener("click", () => handleTap(btn, card, deck, mod));
    });
  }

  function handleTap(btn, card, deck, mod) {
    if (state.locked) return;
    state.locked = true;
    const val = btn.getAttribute("data-val");
    btn.classList.add("is-picked");
    document.querySelectorAll("#volControls button").forEach(b => { b.disabled = true; });

    const words = ((card.userText || "") + " " + (card.aiText || "")).trim().split(/\s+/).length;
    state.answers.push({
      card_id: card.id,
      answer_primary: val,
      answer_secondary: "",
      rt_ms: Math.max(100, Date.now() - state.cardStartMs),
      words_count: words,
      option_switches: 0,
      blur_count: state.blurCount,
      copy_flag: state.copyFlag,
    });

    const toast = el("volToast");
    let delayMs = 700;
    if (card.expected) {
      const ok = val === card.expected;
      if (ok) { state.hits += 1; state.streak += 1; } else { state.streak = 0; }
      const hud = el("volHudScore");
      if (hud) hud.textContent = state.streak >= 2 ? `Racha ×${state.streak} · ${state.hits}/${state.cardIdx + 1}` : `Tu ojo: ${state.hits}/${state.cardIdx + 1}`;
      if (toast) {
        toast.hidden = false;
        toast.className = "vol-toast vol-pop " + (ok ? "is-ok" : "is-fix");
        toast.textContent = (ok ? "Buen ojo · " : "Ojo · ") + card.takeaway;
      }
      delayMs = 1150;
    } else if (toast && card.takeaway) {
      toast.hidden = false;
      toast.className = "vol-toast vol-pop is-ok";
      toast.textContent = card.takeaway;
      delayMs = mod.mode === "scale5" ? 500 : 850;
    }

    const advance = () => {
      if (state.autoTimer) { clearTimeout(state.autoTimer); state.autoTimer = null; }
      if (state.cardIdx + 1 < deck.length) {
        state.cardIdx += 1;
        renderCard();
      } else if (state.adultConfirmed) {
        submitDeck();
      } else {
        state.phase = "unlock";
        renderUnlock();
      }
    };

    if (toast) toast.addEventListener("click", advance);
    state.autoTimer = setTimeout(advance, delayMs);
  }

  function renderUnlock() {
    const stage = el("volStage");
    if (!stage) return;
    const isAi = state.trackId === "riesgo-ia";
    const pctScore = Math.round((state.hits / Math.max(1, state.answers.length)) * 100);
    stage.innerHTML = `
      <div class="vol-pop">
        <div class="vol-unlock-head">
          <h3>${isAi ? "¡Terminaste los 8 casos!" : "¡Lote completado!"}</h3>
          <p>${isAi ? "Confirma tus datos básicos anónimos para comparar tu puntaje contra Gemini (48,8 %) y recibir tu constancia en /v/." : "Confirma estos 4 datos anónimos para emitir tu constancia verificable en /v/."}</p>
        </div>
        <div class="vol-unlock-grid">
          <div class="vol-field">
            <label for="volCountry">País</label>
            <select id="volCountry">${DATA.COUNTRIES.map(c => `<option value="${c.iso}" ${c.iso === state.countryIso ? "selected" : ""}>${c.name}</option>`).join("")}</select>
          </div>
          <div class="vol-field">
            <label for="volSex">Sexo</label>
            <select id="volSex">
              <option value="F" ${state.sexCode === "F" ? "selected" : ""}>Mujer</option>
              <option value="M" ${state.sexCode === "M" ? "selected" : ""}>Hombre</option>
              <option value="O" ${state.sexCode === "O" ? "selected" : ""}>Otro / Prefiero no decir</option>
            </select>
          </div>
          <div class="vol-field">
            <label for="volAgeBand">Edad</label>
            <select id="volAgeBand">
              <option value="18-24" ${state.ageBand === "18-24" ? "selected" : ""}>18 a 24 años</option>
              <option value="25-34" ${state.ageBand === "25-34" ? "selected" : ""}>25 a 34 años</option>
              <option value="35-49" ${state.ageBand === "35-49" ? "selected" : ""}>35 a 49 años</option>
              <option value="50+" ${state.ageBand === "50+" ? "selected" : ""}>50 años o más</option>
            </select>
          </div>
          <div class="vol-field">
            <label for="volRole">Área</label>
            <select id="volRole">
              <option value="clinico" ${state.roleBucket === "clinico" ? "selected" : ""}>Psicología / salud mental</option>
              <option value="estudiante" ${state.roleBucket === "estudiante" ? "selected" : ""}>Estudiante / tesista</option>
              <option value="sst" ${state.roleBucket === "sst" ? "selected" : ""}>Organizacional / RR. HH.</option>
              <option value="salud_publica" ${state.roleBucket === "salud_publica" ? "selected" : ""}>Salud pública / social</option>
              <option value="ia_datos" ${state.roleBucket === "ia_datos" ? "selected" : ""}>IA / tecnología</option>
              <option value="otro" ${state.roleBucket === "otro" ? "selected" : ""}>Otra área</option>
            </select>
          </div>
        </div>
        <label class="vol-age-chk">
          <input type="checkbox" id="volAgeChk" />
          <span>Confirmo que tengo <strong>18 años o más</strong> (100 % anónimo, sin nombre ni correo).</span>
        </label>
        <p id="volUnlockErr" style="margin:0 0 0.65rem;font-size:0.8rem;color:#9f1239;font-weight:700;" hidden></p>
        <button type="button" id="volUnlockBtn" class="vol-btn vol-btn-primary">${isAi ? `Desbloquear mi resultado (${pctScore >= 50 ? "superaste a Gemini" : "ver comparativa"})` : "Desbloquear constancia /v/"}</button>
      </div>`;

    const btn = el("volUnlockBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        const chk = el("volAgeChk");
        const err = el("volUnlockErr");
        if (!chk || !chk.checked) {
          if (err) { err.textContent = "Marca que tienes 18 años o más para ver tu resultado."; err.hidden = false; }
          return;
        }
        state.countryIso = (el("volCountry") && el("volCountry").value) || "EC";
        state.sexCode = (el("volSex") && el("volSex").value) || "F";
        state.ageBand = (el("volAgeBand") && el("volAgeBand").value) || "25-34";
        state.roleBucket = (el("volRole") && el("volRole").value) || "clinico";
        state.adultConfirmed = true;
        saveProfile();
        submitDeck();
      });
    }
  }

  async function submitDeck() {
    const stage = el("volStage");
    if (stage) {
      stage.innerHTML = `<p style="margin:2rem 0;font-size:0.9rem;color:var(--v-muted);text-align:center;">Calculando tu resultado y generando tu código /v/...</p>`;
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
          practice_errors: 0,
          cards: state.answers,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) throw new Error(data.error || "No se pudo guardar.");
      if (data.needs_recalibration) {
        renderRecalibrate();
      } else {
        saveProgress(state.trackId, data.cert_code, data.verify_url);
        renderTabs();
        renderResult(data);
        loadPulse();
      }
    } catch (err) {
      if (stage) {
        stage.innerHTML = `
          <div class="vol-toast is-fix" style="margin-bottom:0.85rem;">Error de conexión (${escHtml(err.message)}).</div>
          <button type="button" id="volRetry" class="vol-btn vol-btn-primary vol-btn-sm">Reintentar</button>`;
        const rb = el("volRetry");
        if (rb) rb.addEventListener("click", submitDeck);
      }
    }
  }

  function renderRecalibrate() {
    const stage = el("volStage");
    if (!stage) return;
    stage.innerHTML = `
      <div class="vol-pop" style="text-align:center;">
        <div class="vol-toast is-fix" style="margin:0 0 0.9rem;">Respondiste demasiado rápido o fallaste un caso clave. Inténtalo de nuevo leyendo con calma para obtener tu constancia /v/.</div>
        <button type="button" id="volRetryMod" class="vol-btn vol-btn-primary vol-btn-sm">Repetir módulo</button>
      </div>`;
    const btn = el("volRetryMod");
    if (btn) btn.addEventListener("click", () => startTrack(state.trackId));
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

  function preparePrintGuide(mod, country, data) {
    const box = el("volPrintGuide");
    if (!box) return;
    box.innerHTML = `
      <div style="font-family:Inter,sans-serif;max-width:680px;margin:0 auto;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#0f766e;">BIVEC Open Lab · Guía práctica (1 página)</div>
        <h1 style="font-size:21px;margin:6px 0 10px;color:#0f172a;">${escHtml(mod.guideTitle)}</h1>
        <p style="font-size:13px;color:#334155;margin:0 0 12px;">País: <strong>${escHtml(country.name)}</strong> · ${escHtml(country.line)} · Código: <strong>${escHtml(data.cert_code)}</strong></p>
        <ul style="font-size:13px;line-height:1.65;color:#0f172a;padding-left:18px;">
          ${mod.guidePoints.map(pt => `<li style="margin-bottom:8px;">${escHtml(pt)}</li>`).join("")}
        </ul>
      </div>`;
  }

  function renderResult(data) {
    const stage = el("volStage");
    if (!stage) return;
    const mod = DATA.MODULES[state.trackId];
    const country = getCountryObj(state.countryIso);
    const prog = loadProgress().modules || {};
    const otherMods = Object.values(DATA.MODULES).filter(m => !prog[m.id]);
    const isAi = state.trackId === "riesgo-ia";
    const userPct = isAi ? Math.round((state.hits / Math.max(1, state.answers.length)) * 100) : data.calibration_pct;
    const linkedInUrl = buildLinkedInUrl(mod, data.cert_code, data.verify_url);

    preparePrintGuide(mod, country, data);

    const shareMsg = isAi
      ? `Saqué ${userPct} % en la Arena Humanos vs. IA de salud mental (${country.name}) frente al 48,8 % de Gemini. ¿Puedes superarme en 2 minutos? https://somosbivec.com/voluntariado/`
      : `Aporté al marcador abierto de psicología en español desde ${country.name}. Mide tu criterio en 2 minutos: https://somosbivec.com/voluntariado/`;
    const waUrl = "https://wa.me/?text=" + encodeURIComponent(shareMsg);

    stage.innerHTML = `
      <div class="vol-pop">
        <div class="vol-score-box">
          <div class="vol-score-big">${userPct} %</div>
          <div class="vol-score-vs">${isAi ? `Tu ojo (${state.hits}/${state.answers.length}) frente a Gemini (48,8 %) · Sumado a ${country.name}` : `Calibración aprobada · Sumado a ${country.name}`}</div>
        </div>
        <div class="vol-code-pill">Registro oficial: ${escHtml(data.cert_code)}</div>
        <div class="vol-res-acts">
          <a class="vol-btn vol-btn-primary vol-btn-sm" href="${linkedInUrl}" target="_blank" rel="noopener noreferrer">Añadir certificación a LinkedIn</a>
          <a class="vol-btn vol-btn-ok vol-btn-sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">Retar a un colega por WhatsApp</a>
          <a class="vol-btn vol-btn-soft vol-btn-sm" href="/v/?c=${encodeURIComponent(data.cert_code)}" target="_blank" rel="noopener noreferrer">Abrir verificación pública en /v/</a>
          <button type="button" id="volPrintBtn" class="vol-btn vol-btn-soft vol-btn-sm">Guardar Guía rápida PDF (1 pág.)</button>
          ${otherMods.length ? `<button type="button" id="volNextMod" class="vol-btn vol-btn-soft vol-btn-sm">Jugar siguiente modo: ${escHtml(otherMods[0].shortTitle)} →</button>` : ""}
        </div>
      </div>`;

    const pb = el("volPrintBtn");
    if (pb) pb.addEventListener("click", () => window.print());
    const nm = el("volNextMod");
    if (nm && otherMods.length) nm.addEventListener("click", () => startTrack(otherMods[0].id));
  }

  async function loadPulse() {
    try {
      const r = await fetch("/api/ops/volunteer-pulse", { headers: { Accept: "application/json" } });
      if (!r.ok) return;
      const d = await r.json();
      if (!d || !d.ok) return;
      const pill = el("volPulseText");
      if (pill && d.show_totals && d.clean_evaluators) {
        pill.textContent = `ARENA EN VIVO · ${d.clean_evaluators} PARTICIPANTES EN ${d.countries_active || 1} PAÍSES`;
      }
      const hBar = el("volHumanBar");
      const hVal = el("volHumanVal");
      const dSt = el("volDuelStatus");
      if (d.human_avg_pct !== null && d.human_avg_pct !== undefined) {
        if (hBar) hBar.style.width = `${Math.min(100, Math.max(8, d.human_avg_pct))}%`;
        if (hVal) hVal.textContent = `${String(d.human_avg_pct).replace(".", ",")} %`;
        if (dSt) dSt.textContent = "Marcador activo";
      } else if (typeof d.human_progress_of_15 === "number") {
        const pctOpen = Math.max(12, Math.round((d.human_progress_of_15 / 15) * 100));
        if (hBar) hBar.style.width = `${pctOpen}%`;
        if (hVal) hVal.textContent = `${d.human_progress_of_15}/15`;
        if (dSt) dSt.textContent = `Faltan ${Math.max(1, 15 - d.human_progress_of_15)} para abrir promedio`;
      }
      const cHost = el("volCountryBoard");
      if (cHost && Array.isArray(d.country_board) && d.country_board.length > 0) {
        cHost.innerHTML = d.country_board.slice(0, 6).map(item => {
          const cObj = getCountryObj(item.country_iso);
          const stat = item.unlocked ? `${String(item.avg_pct).replace(".", ",")} %` : `${item.progress_of_15}/15`;
          return `<span class="vol-cchip">${escHtml(cObj.name)} <span>${stat}</span></span>`;
        }).join("");
      }
    } catch {}
  }

  window.addEventListener("blur", () => { state.blurCount += 1; });

  document.addEventListener("DOMContentLoaded", () => {
    loadProfile();
    startTrack("riesgo-ia");
    loadPulse();

    const heroJump = el("volHeroJump");
    if (heroJump) {
      heroJump.addEventListener("click", () => {
        const s = el("volModSection");
        if (s) s.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });
})();

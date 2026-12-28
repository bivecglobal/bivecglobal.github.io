/* ==========================================================================
   BIVEC Open Lab — Solo-Founder Ops, Feedback & Privacy-Safe Telemetry (MIT)
   - Official Cloudflare Web Analytics (zero cookies, production host only)
   - Zero-PII usage & JS error reporter -> /api/ops/telemetry (D1 bfes-db)
   - Discreet 5-language feedback button -> /api/ops/feedback (D1 bfes-db)
   ========================================================================== */
(function (global) {
  "use strict";
  if (global.__bivecOpsLoaded) return;
  global.__bivecOpsLoaded = true;

  const CF_BEACON_TOKEN = "4462eeec26344f389a80dddbd38ec49a";
  const OPS_BASE = "/api/ops";

  function detectLang() {
    const htmlLang = (document.documentElement.getAttribute("lang") || "").slice(0, 2).toLowerCase();
    if (["es", "pt", "en", "fr", "de"].includes(htmlLang)) return htmlLang;
    const p = location.pathname || "/";
    if (p.startsWith("/pt/")) return "pt";
    if (p.startsWith("/en/")) return "en";
    if (p.startsWith("/fr/")) return "fr";
    if (p.startsWith("/de/")) return "de";
    return "es";
  }

  const OPS_SVG = {
    chat: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L4 21l1.5-4.5A8.5 8.5 0 1 1 21 12z"/></svg>',
    bug: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="6" width="8" height="12" rx="4"/><path d="M12 6V3M5 10h3M16 10h3M5 14h3M16 14h3M6 18l2-2M18 18l-2-2"/></svg>',
    idea: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    help: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.1-2.5 3.6"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/></svg>',
    ok: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.16em;margin-right:5px;"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8"/></svg>',
    err: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.16em;margin-right:5px;"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  const COPY = {
    es: {
      fab: "Sugerencias",
      fabAria: "Sugerencias: reportar un fallo, duda o mejora",
      title: "¿Algo falló o tienes una sugerencia?",
      sub: "Tu mensaje llega directo al equipo fundador de BIVEC (sin subir archivos ni datos privados).",
      bug: "Fallo / Error",
      idea: "Mejora / Nuevo test",
      question: "Duda",
      ph: "Cuéntanos qué pasó o qué herramienta te gustaría mejorar...",
      emailPh: "Tu correo (opcional, solo si quieres respuesta)",
      send: "Enviar mensaje",
      sending: "Enviando...",
      ok: "Gracias. Recibimos tu mensaje en la base de BIVEC.",
      err: "No se pudo enviar ahora. Intenta de nuevo en unos segundos.",
      minErr: "Escribe al menos 4 caracteres."
    },
    pt: {
      fab: "Sugestões",
      fabAria: "Sugestões: relatar erro, dúvida ou melhoria",
      title: "Algo falhou ou tem uma sugestão?",
      sub: "Sua mensagem vai direto para o fundador da BIVEC (sem enviar arquivos nem dados privados).",
      bug: "Erro / Bug",
      idea: "Melhoria / Novo teste",
      question: "Dúvida",
      ph: "Conte o que aconteceu ou qual ferramenta gostaria de melhorar...",
      emailPh: "Seu e-mail (opcional, apenas se quiser resposta)",
      send: "Enviar mensagem",
      sending: "Enviando...",
      ok: "Obrigado. Recebemos sua mensagem.",
      err: "Não foi possível enviar agora. Tente novamente.",
      minErr: "Escreva pelo menos 4 caracteres."
    },
    en: {
      fab: "Feedback",
      fabAria: "Feedback: report a bug, question, or feature request",
      title: "Spot a bug or have a suggestion?",
      sub: "Sent directly to the BIVEC founder inbox (zero private files or PII attached).",
      bug: "Bug / Issue",
      idea: "Feature / Test idea",
      question: "Question",
      ph: "Tell us what happened or what you'd like improved...",
      emailPh: "Email (optional, only if you want a reply)",
      send: "Send feedback",
      sending: "Sending...",
      ok: "Thank you. Your feedback was saved.",
      err: "Could not send right now. Please try again.",
      minErr: "Please enter at least 4 characters."
    },
    fr: {
      fab: "Avis / Bug",
      fabAria: "Avis / Bug : signaler un problème ou suggérer une amélioration",
      title: "Un bug ou une suggestion ?",
      sub: "Envoyé directement au fondateur de BIVEC (aucune donnée privée transmise).",
      bug: "Bug / Erreur",
      idea: "Amélioration",
      question: "Question",
      ph: "Décrivez le problème ou l'amélioration souhaitée...",
      emailPh: "E-mail (optionnel, pour une réponse)",
      send: "Envoyer",
      sending: "Envoi...",
      ok: "Merci. Message enregistré.",
      err: "Envoi impossible pour le moment.",
      minErr: "Veuillez saisir au moins 4 caractères."
    },
    de: {
      fab: "Feedback",
      fabAria: "Feedback: Fehler melden oder Verbesserung vorschlagen",
      title: "Fehler entdeckt oder Idee?",
      sub: "Geht direkt an das BIVEC-Team (keine privaten Dateien oder Daten).",
      bug: "Fehler / Bug",
      idea: "Verbesserung",
      question: "Frage",
      ph: "Beschreiben Sie kurz das Problem oder Ihren Wunsch...",
      emailPh: "E-Mail (optional, für eine Antwort)",
      send: "Absenden",
      sending: "Senden...",
      ok: "Danke. Ihr Feedback wurde gespeichert.",
      err: "Senden derzeit nicht möglich.",
      minErr: "Bitte mindestens 4 Zeichen eingeben."
    }
  };

  function viewportTag() {
    return `${window.innerWidth || 0}x${window.innerHeight || 0}`;
  }

  function cleanSlug() {
    return (location.pathname || "/").replace(/\/index\.html$/i, "").replace(/^\/+|\/+$/g, "") || "home";
  }

  const IGNORE_KEY = "bivec:ignore_telemetry";
  try {
    const qs = new URLSearchParams(location.search || "");
    if (qs.get("notrack") === "1") localStorage.setItem(IGNORE_KEY, "1");
    else if (qs.get("notrack") === "0") localStorage.setItem(IGNORE_KEY, "0");
  } catch {}

  function isTelemetryIgnored() {
    try {
      if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return true;
      if (localStorage.getItem(IGNORE_KEY) === "1") return true;
      const uRaw = localStorage.getItem("bivec:user") || "";
      if (/alex\.imba95@gmail\.com|lab@somosbivec\.com/i.test(uRaw) && localStorage.getItem(IGNORE_KEY) !== "0") {
        localStorage.setItem(IGNORE_KEY, "1");
        return true;
      }
    } catch {}
    return false;
  }

  function sendTelemetry(payload) {
    if (isTelemetryIgnored()) return;
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        navigator.sendBeacon(OPS_BASE + "/telemetry", blob);
      } else {
        fetch(OPS_BASE + "/telemetry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true
        }).catch(() => {});
      }
    } catch {}
  }

  function trackOnce(eventName, slug) {
    const ev = String(eventName || "tool_run").trim();
    const sl = String(slug || cleanSlug()).trim();
    const key = `bvc_ops_ev_${ev}_${sl}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    sendTelemetry({ event: ev, slug: sl, page_path: location.pathname || "/", lang: detectLang() });
  }

  // 1. Official Cloudflare Web Analytics Beacon (zero cookies, prod only, skipped when founder excluded)
  function mountCloudflareAnalytics() {
    if (isTelemetryIgnored()) return;
    if (location.hostname !== "somosbivec.com" && location.hostname !== "www.somosbivec.com") return;
    if (document.querySelector('script[src*="cloudflareinsights.com/beacon"]')) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_BEACON_TOKEN }));
    document.head.appendChild(s);
  }

  // 2. Silent Zero-PII JS Error Reporter (max 3 per session)
  let errCount = 0;
  function reportError(msg) {
    if (isTelemetryIgnored() || errCount >= 3) return;
    const txt = String(msg || "").slice(0, 280);
    if (!txt || /ResizeObserver loop/i.test(txt)) return;
    errCount++;
    sendTelemetry({
      event: "js_error",
      page_path: location.pathname || "/",
      lang: detectLang(),
      error_msg: txt,
      viewport: viewportTag()
    });
  }
  window.addEventListener("error", e => {
    if (e && e.message) reportError(`${e.message} @ ${(e.filename || "").split("/").pop()}:${e.lineno || 0}`);
  });
  window.addEventListener("unhandledrejection", e => {
    const r = e && e.reason;
    reportError("PromiseRejection: " + (r && r.message ? r.message : String(r || "unknown")));
  });

  // 3. Deduplicated page_view + Zero-PII test & export funnel observer (never reads answers or PII)
  function trackInitialPage() {
    const p = location.pathname || "/";
    if (p.startsWith("/app/")) return;
    trackOnce("page_view", cleanSlug());
  }

  function mountFunnelObserver() {
    const slug = cleanSlug();
    const isTestPage = /^test-|^escala-rosenberg$/.test(slug);
    const isVisible = (el) => {
      if (!el) return false;
      const st = getComputedStyle(el);
      return st.display !== "none" && st.visibility !== "hidden" && !el.hidden;
    };

    if (isTestPage) {
      const scanStages = () => {
        const b = document.body;
        if (b && b.classList.contains("quiz-mode")) trackOnce("test_start", slug);
        if (isVisible(document.getElementById("view-quiz")) || isVisible(document.getElementById("scrRun"))) {
          trackOnce("test_start", slug);
        }
        if (isVisible(document.getElementById("view-finish")) || isVisible(document.getElementById("scrFinish")) || isVisible(document.getElementById("scrReceipt"))) {
          trackOnce("test_complete", slug);
        }
        if (isVisible(document.getElementById("view-report")) || isVisible(document.getElementById("scrResult")) || isVisible(document.getElementById("rsesRes"))) {
          trackOnce("test_complete", slug);
          trackOnce("result_viewed", slug);
        }
      };
      const obs = new MutationObserver(scanStages);
      obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["style", "class", "hidden"] });
      scanStages();
      if (slug === "escala-rosenberg") {
        const rl = document.getElementById("rsesList");
        if (rl) rl.addEventListener("change", () => trackOnce("test_start", slug), { once: true });
      }
    }

    // Track download/export clicks across tests, calculators & Studio (zero PII)
    document.addEventListener("click", (e) => {
      const el = e.target && e.target.closest ? e.target.closest("a[download], button[onclick]") : null;
      if (!el) return;
      if (el.hasAttribute("download")) {
        trackOnce("export_download", slug);
        return;
      }
      const oc = el.getAttribute("onclick") || "";
      if (/(?:downloadPDF|downloadExcel|exportSingleCsv|downloadIndividual|dlRsesDocx|dl[A-Z]\w*(?:Docx|Zip|Pdf|Csv|Excel|Summary)|exportWord|exportDocx)/i.test(oc)) {
        trackOnce("export_download", slug);
      }
    }, true);
  }

  // 4. Discreet Global Feedback Button + Modal (1.75px monochrome vectors, zero OS emojis)
  function mountFeedbackWidget() {
    if (document.getElementById("bvcOpsFab")) return;
    const lang = detectLang();
    const t = COPY[lang] || COPY.es;

    const style = document.createElement("style");
    style.textContent = `
      body.quiz-mode .bvc-ops-fab{display:none!important;}
      .bvc-ops-fab{position:fixed;left:14px;bottom:14px;z-index:880;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1px solid #CBD5E1;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);color:#142B47;font:600 13px/1 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.10);cursor:pointer;transition:transform .14s,border-color .14s,box-shadow .14s;}
      .bvc-ops-fab:hover{border-color:#0F766E;color:#0F766E;transform:translateY(-1px);box-shadow:0 6px 18px rgba(15,23,42,.15);}
      .bvc-ops-bg{position:fixed;inset:0;z-index:1200;background:rgba(15,23,42,.48);display:none;align-items:center;justify-content:center;padding:16px;}
      .bvc-ops-bg.open{display:flex;}
      .bvc-ops-card{width:100%;max-width:440px;background:#FFF;border-radius:14px;border:1px solid #E2E8F0;padding:18px;box-shadow:0 20px 50px rgba(15,23,42,.24);font-family:Inter,system-ui,sans-serif;color:#0F172A;}
      .bvc-ops-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;}
      .bvc-ops-head h3{margin:0;font-size:16px;font-weight:700;color:#0F172A;}
      .bvc-ops-x{display:inline-flex;align-items:center;justify-content:center;border:none;background:#F1F5F9;color:#475569;width:30px;height:30px;border-radius:8px;cursor:pointer;flex-shrink:0;}
      .bvc-ops-sub{margin:0 0 12px;font-size:13px;color:#475569;line-height:1.45;}
      .bvc-ops-kinds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;}
      .bvc-ops-k{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 6px;border-radius:8px;border:1.5px solid #E2E8F0;background:#FFF;color:#334155;font:600 13px/1.2 inherit;cursor:pointer;text-align:center;}
      .bvc-ops-k.active{border-color:#0F766E;background:#F0FDFA;color:#0F766E;}
      .bvc-ops-ta,.bvc-ops-in{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;border:1px solid #CBD5E1;font:400 13.5px/1.45 inherit;color:#0F172A;background:#F8FAFC;margin-bottom:9px;}
      .bvc-ops-ta:focus,.bvc-ops-in:focus{outline:none;border-color:#0F766E;background:#FFF;}
      .bvc-ops-btn{width:100%;padding:10px 14px;border-radius:9px;border:none;background:#142B47;color:#FFF;font:700 13.5px/1 inherit;cursor:pointer;}
      .bvc-ops-btn:disabled{opacity:.6;cursor:wait;}
      .bvc-ops-msg{margin-top:9px;font-size:13px;font-weight:600;min-height:18px;}
      @media (max-width:720px){.bvc-ops-fab{position:static!important;left:auto!important;bottom:auto!important;margin:1rem auto 1.25rem;display:flex;width:fit-content;padding:8px 14px;font-size:13px;box-shadow:none;}.bvc-ops-kinds{grid-template-columns:1fr;}}
    `;
    document.head.appendChild(style);

    const fab = document.createElement("button");
    fab.id = "bvcOpsFab";
    fab.type = "button";
    fab.className = "bvc-ops-fab";
    fab.setAttribute("aria-label", t.fabAria);
    fab.innerHTML = `${OPS_SVG.chat}<span>${t.fab}</span>`;

    const bg = document.createElement("div");
    bg.id = "bvcOpsModal";
    bg.className = "bvc-ops-bg";
    bg.setAttribute("role", "dialog");
    bg.setAttribute("aria-modal", "true");
    bg.innerHTML = `
      <div class="bvc-ops-card">
        <div class="bvc-ops-head">
          <h3>${t.title}</h3>
          <button type="button" class="bvc-ops-x" id="bvcOpsClose" aria-label="Cerrar">${OPS_SVG.close}</button>
        </div>
        <p class="bvc-ops-sub">${t.sub}</p>
        <div class="bvc-ops-kinds" id="bvcOpsKinds">
          <button type="button" class="bvc-ops-k" data-k="bug">${OPS_SVG.bug}<span>${t.bug}</span></button>
          <button type="button" class="bvc-ops-k active" data-k="idea">${OPS_SVG.idea}<span>${t.idea}</span></button>
          <button type="button" class="bvc-ops-k" data-k="question">${OPS_SVG.help}<span>${t.question}</span></button>
        </div>
        <textarea id="bvcOpsTa" class="bvc-ops-ta" rows="4" maxlength="1500" placeholder="${t.ph}"></textarea>
        <input id="bvcOpsEmail" class="bvc-ops-in" type="email" maxlength="120" placeholder="${t.emailPh}" />
        <input id="bvcOpsHp" type="text" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0;" />
        <button type="button" id="bvcOpsSend" class="bvc-ops-btn">${t.send}</button>
        <div id="bvcOpsMsg" class="bvc-ops-msg" aria-live="polite"></div>
      </div>
    `;

    const ftr = document.querySelector("footer.bvc-ftr, footer");
    if (ftr && ftr.parentNode) ftr.parentNode.insertBefore(fab, ftr);
    else document.body.appendChild(fab);
    document.body.appendChild(bg);

    let kind = "idea";
    const close = () => { bg.classList.remove("open"); };
    fab.addEventListener("click", () => {
      bg.classList.add("open");
      const ta = bg.querySelector("#bvcOpsTa");
      if (ta) setTimeout(() => ta.focus(), 40);
    });
    bg.querySelector("#bvcOpsClose").addEventListener("click", close);
    bg.addEventListener("click", e => { if (e.target === bg) close(); });
    bg.querySelector("#bvcOpsKinds").addEventListener("click", e => {
      const b = e.target.closest(".bvc-ops-k");
      if (!b) return;
      kind = b.dataset.k;
      bg.querySelectorAll(".bvc-ops-k").forEach(x => x.classList.toggle("active", x === b));
    });

    bg.querySelector("#bvcOpsSend").addEventListener("click", async () => {
      const ta = bg.querySelector("#bvcOpsTa");
      const em = bg.querySelector("#bvcOpsEmail");
      const hp = bg.querySelector("#bvcOpsHp");
      const msgEl = bg.querySelector("#bvcOpsMsg");
      const btn = bg.querySelector("#bvcOpsSend");
      const txt = (ta.value || "").trim();
      if (txt.length < 4) {
        msgEl.style.color = "#991B1B";
        msgEl.textContent = t.minErr;
        return;
      }
      btn.disabled = true;
      btn.textContent = t.sending;
      msgEl.textContent = "";
      try {
        const resp = await fetch(OPS_BASE + "/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            message: txt,
            email: (em.value || "").trim(),
            website: hp.value || "",
            page_path: location.pathname || "/",
            lang,
            viewport: viewportTag()
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.ok) {
          msgEl.style.color = "#0F766E";
          msgEl.innerHTML = `${OPS_SVG.ok}<span>${t.ok}</span>`;
          ta.value = "";
          setTimeout(close, 1600);
        } else {
          throw new Error(data.error || "failed");
        }
      } catch {
        msgEl.style.color = "#991B1B";
        msgEl.innerHTML = `${OPS_SVG.err}<span>${t.err}</span>`;
      } finally {
        btn.disabled = false;
        btn.textContent = t.send;
      }
    });
  }

  function init() {
    mountCloudflareAnalytics();
    trackInitialPage();
    mountFunnelObserver();
    if ("requestIdleCallback" in window) {
      requestIdleCallback(mountFeedbackWidget, { timeout: 1500 });
    } else {
      setTimeout(mountFeedbackWidget, 250);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.BivecOps = {
    track(eventName, slug) {
      sendTelemetry({
        event: eventName || "tool_run",
        slug: slug || cleanSlug(),
        page_path: location.pathname || "/",
        lang: detectLang()
      });
    },
    trackOnce,
    isIgnored: isTelemetryIgnored,
    setIgnoreTelemetry(flag) {
      try { localStorage.setItem(IGNORE_KEY, flag ? "1" : "0"); } catch {}
    },
    openFeedback() {
      mountFeedbackWidget();
      const m = document.getElementById("bvcOpsModal");
      if (m) m.classList.add("open");
    }
  };
})(typeof window !== "undefined" ? window : globalThis);

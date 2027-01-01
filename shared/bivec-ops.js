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
    if (["es", "pt", "en", "fr"].includes(htmlLang)) return htmlLang;
    const p = location.pathname || "/";
    if (p.startsWith("/pt/")) return "pt";
    if (p.startsWith("/en/")) return "en";
    if (p.startsWith("/fr/")) return "fr";
    return "es";
  }

  const OPS_SVG = {
    chat: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L4 21l1.5-4.5A8.5 8.5 0 1 1 21 12z"/></svg>',
    ok: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.16em;margin-right:5px;"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8"/></svg>',
    err: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-0.16em;margin-right:5px;"><polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/></svg>',
    close: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  const COPY = {
    es: {
      fab: "Sugerencias",
      fabAria: "Sugerencias: reportar un fallo, duda o mejora",
      send: "Enviar mensaje",
      sending: "Enviando...",
      err: "No se pudo enviar ahora. Intenta de nuevo en unos segundos.",
      minErr: "Escribe al menos 4 caracteres.",
      title: "¿Te sirvió esta página?",
      sub: "Un toque basta. Le llega a BIVEC junto con la página en la que estás.",
      opts: ["Sí, me sirvió", "Algo no funciona", "No encontré lo que buscaba", "Tengo una duda"],
      ph: ["¿Qué intentabas hacer y qué pasó?", "¿Qué buscabas?", "Escribe tu duda"],
      emailPh: "Tu correo, si quieres respuesta (opcional)",
      priv: "No escribas datos personales ni de salud.",
      ok: "Gracias, nos ayuda a mejorar.",
      more: "Gracias. Ya quedó anotado. Si quieres, cuéntanos más:",
      close: "Cerrar"
    },
    pt: {
      fab: "Sugestões",
      fabAria: "Sugestões: relatar erro, dúvida ou melhoria",
      send: "Enviar mensagem",
      sending: "Enviando...",
      err: "Não foi possível enviar agora. Tente novamente.",
      minErr: "Escreva pelo menos 4 caracteres.",
      title: "Esta página foi útil?",
      sub: "Basta um toque. Chega à BIVEC com a página em que você está.",
      opts: ["Sim, foi útil", "Algo não funciona", "Não encontrei o que buscava", "Tenho uma dúvida"],
      ph: ["O que você tentava fazer e o que aconteceu?", "O que você buscava?", "Escreva sua dúvida"],
      emailPh: "Seu e-mail, se quiser resposta (opcional)",
      priv: "Não escreva dados pessoais nem de saúde.",
      ok: "Obrigado, isso nos ajuda a melhorar.",
      more: "Obrigado. Já ficou registrado. Se quiser, conte mais:",
      close: "Fechar"
    },
    en: {
      fab: "Feedback",
      fabAria: "Feedback: report a bug, question, or feature request",
      send: "Send feedback",
      sending: "Sending...",
      err: "Could not send right now. Please try again.",
      minErr: "Please enter at least 4 characters.",
      title: "Was this page useful?",
      sub: "One tap is enough. It reaches BIVEC with the page you are on.",
      opts: ["Yes, it was", "Something is broken", "I didn't find what I needed", "I have a question"],
      ph: ["What were you trying to do, and what happened?", "What were you looking for?", "Write your question"],
      emailPh: "Your email, if you want a reply (optional)",
      priv: "Please don't include personal or health details.",
      ok: "Thank you, this helps us improve.",
      more: "Thank you, noted. If you like, tell us more:",
      close: "Close"
    },
    fr: {
      fab: "Avis / Bug",
      fabAria: "Avis / Bug : signaler un problème ou suggérer une amélioration",
      send: "Envoyer",
      sending: "Envoi...",
      err: "Envoi impossible pour le moment.",
      minErr: "Veuillez saisir au moins 4 caractères.",
      title: "Cette page vous a-t-elle été utile ?",
      sub: "Un clic suffit. BIVEC le reçoit avec la page où vous êtes.",
      opts: ["Oui, utile", "Quelque chose ne marche pas", "Je n'ai pas trouvé", "J'ai une question"],
      ph: ["Que vouliez-vous faire et que s'est-il passé ?", "Que cherchiez-vous ?", "Écrivez votre question"],
      emailPh: "Votre e-mail, pour une réponse (facultatif)",
      priv: "N'écrivez pas de données personnelles ou de santé.",
      ok: "Merci, cela nous aide.",
      more: "Merci, c'est noté. Dites-nous en plus si vous voulez :",
      close: "Fermer"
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
      if (navigator.webdriver === true) return true;
      if (/bot|crawl|spider|slurp|yandex|googlebot|bingbot|claude-agent|headless|bivec-?audit|bivec-seo-auditor/i.test(navigator.userAgent || "")) return true;
      if (localStorage.getItem(IGNORE_KEY) === "1") return true;
      const uRaw = localStorage.getItem("bivec:user") || "";
      if (/lab@somosbivec\.com/i.test(uRaw) && localStorage.getItem(IGNORE_KEY) !== "0") {
        localStorage.setItem(IGNORE_KEY, "1");
        return true;
      }
    } catch {}
    return false;
  }

  function sendTelemetry(payload) {
    if (isTelemetryIgnored()) return;
    if (document.prerendering) {
      document.addEventListener("prerenderingchange", () => sendTelemetry(payload), { once: true });
      return;
    }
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
    const rawSl = (typeof slug === "string") ? slug.trim() : "";
    const sl = (rawSl && !/^\[object\s/i.test(rawSl)) ? rawSl : cleanSlug();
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
    if (document.prerendering) {
      document.addEventListener("prerenderingchange", mountCloudflareAnalytics, { once: true });
      return;
    }
    if (location.hostname !== "somosbivec.com" && location.hostname !== "www.somosbivec.com") return;
    if (document.querySelector('script[src*="cloudflareinsights.com/beacon"]')) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_BEACON_TOKEN }));
    document.head.appendChild(s);
  }

  // 2. Silent Zero-PII JS Error Reporter (max 3 per session; strips URLs/emails/tokens before send)
  let errCount = 0;
  function scrubError(msg) {
    return String(msg || "")
      .replace(/https?:\/\/[^\s"'<>]+/gi, "[url]")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .replace(/([?#])[^\s"'<>]+/g, "$1[redacted]")
      .slice(0, 280);
  }
  function reportError(msg) {
    if (isTelemetryIgnored() || errCount >= 3) return;
    const txt = scrubError(msg);
    // Avisos del navegador al cambiar de página o de tamaño: no son fallos del sitio.
    if (!txt || /ResizeObserver loop|Transition was (aborted|skipped)|ViewTransition/i.test(txt)) return;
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
    const isTestPage = /^(?:(?:en|pt|fr)\/)?(?:test-|teste-|escala-|echelle-|indice-|phq-|gad-|big-five|burnout-|orientac|holland-|rosenberg-|dass-|pcl-|gds-|who-|satisfaction-)/.test(slug);
    const isVisible = (el) => {
      if (!el) return false;
      const st = getComputedStyle(el);
      return st.display !== "none" && st.visibility !== "hidden" && !el.hidden;
    };

    if (isTestPage) {
      const markSelfDone = () => {
        try { localStorage.setItem("bivec:last_self_test", JSON.stringify({ slug, path: location.pathname || "/", ts: Date.now() })); } catch {}
      };
      // Ver un ejemplo no es terminar un test: solo cuenta como terminado si antes se respondió.
      const empezo = () => { try { return !!sessionStorage.getItem(`bvc_ops_ev_test_start_${slug}`); } catch { return true; } };
      let obs = null;
      const termina = () => {
        if (empezo()) {
          trackOnce("test_complete", slug);
          trackOnce("result_viewed", slug);
          markSelfDone();
          if (obs) { try { obs.disconnect(); } catch {} obs = null; }
        } else {
          trackOnce("ejemplo_visto", slug);
        }
      };
      const scanStages = () => {
        const b = document.body;
        if (b && b.classList.contains("quiz-mode")) trackOnce("test_start", slug);
        if (isVisible(document.getElementById("view-quiz")) || isVisible(document.getElementById("scrRun")) || !!document.querySelector("#bptTestRoot .bpt-opt.sel, #bevRoot .bev-opt-btn[aria-pressed=\"true\"]")) {
          trackOnce("test_start", slug);
        }
        if (isVisible(document.getElementById("view-finish")) || isVisible(document.getElementById("scrFinish")) || isVisible(document.getElementById("scrReceipt"))) {
          if (empezo()) { trackOnce("test_complete", slug); markSelfDone(); }
        }
        if (isVisible(document.getElementById("view-report")) || isVisible(document.getElementById("scrResult")) || isVisible(document.getElementById("rsesRes")) || isVisible(document.getElementById("bptOpenReport")) || isVisible(document.querySelector("#bevRoot .bev-kpis, #bevRes .bev-kpis"))) {
          termina();
        }
      };
      obs = new MutationObserver(scanStages);
      obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["style", "class", "hidden"] });
      scanStages();
      if (slug === "escala-rosenberg") {
        const rl = document.getElementById("rsesList");
        if (rl) rl.addEventListener("change", () => trackOnce("test_start", slug), { once: true });
      }
    }

    // Track download/export clicks across tests, calculators & Studio (zero PII)
    document.addEventListener("click", (e) => {
      const el = e.target && e.target.closest ? e.target.closest("a[download], button[onclick], .bvf button") : null;
      if (!el) return;
      if (el.hasAttribute("download")) {
        trackOnce("export_download", slug);
        return;
      }
      const oc = el.getAttribute("onclick") || "";
      if (el.closest(".bvf") ? /pdf|word|excel|csv|spss|png|zip|descargar|download|baixar|t[ée]l[ée]charger/i.test(el.textContent) : /(?:downloadPDF|downloadExcel|exportSingleCsv|downloadIndividual|dlRsesDocx|dl[A-Z]\w*(?:Docx|Zip|Pdf|Csv|Excel|Summary)|exportWord|exportDocx)/i.test(oc)) {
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
      .bvc-ops-fab{position:fixed;left:14px;bottom:14px;z-index:880;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 15px;border-radius:999px;border:1px solid #CBD5E1;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);color:#142B47;font:600 13px/1 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,.10);cursor:pointer;transition:transform .14s,border-color .14s,box-shadow .14s;}
      .bvc-ops-fab:hover{border-color:#0F766E;color:#0F766E;transform:translateY(-1px);box-shadow:0 6px 18px rgba(15,23,42,.15);}
      .bvc-ops-bg{position:fixed;inset:0;z-index:1200;background:rgba(15,23,42,.48);display:none;align-items:center;justify-content:center;padding:16px;}
      .bvc-ops-bg.open{display:flex;}
      .bvc-ops-card{width:100%;max-width:440px;background:#FFF;border-radius:14px;border:1px solid #E2E8F0;padding:18px;box-shadow:0 20px 50px rgba(15,23,42,.24);font-family:Inter,system-ui,sans-serif;color:#0F172A;}
      .bvc-ops-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;}
      .bvc-ops-head h3{margin:0;font-size:16px;font-weight:700;color:#0F172A;}
      .bvc-ops-x{display:inline-flex;align-items:center;justify-content:center;border:none;background:#F1F5F9;color:#475569;width:40px;height:40px;border-radius:8px;cursor:pointer;flex-shrink:0;}
      .bvc-ops-sub{margin:0 0 12px;font-size:13px;color:#475569;line-height:1.45;}
      .bvc-ops-kinds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px;}
      .bvc-ops-k{min-height:52px;padding:8px 10px;border-radius:10px;border:1.5px solid #CBD5E1;background:#FFF;color:#0F172A;font:600 14px/1.25 Inter,system-ui,sans-serif;cursor:pointer;text-align:center;}
      .bvc-ops-k:hover,.bvc-ops-k.active{border-color:#0F766E;background:#F0FDFA;color:#0F766E;}
      .bvc-ops-fab:focus-visible,.bvc-ops-card button:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px;}
      .bvc-ops-priv{margin:0 0 9px;font-size:13px;color:#475569;}
      .bvc-ops-ta,.bvc-ops-in{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid #CBD5E1;font:400 16px/1.45 Inter,system-ui,sans-serif;color:#0F172A;background:#F8FAFC;margin-bottom:9px;}
      .bvc-ops-ta:focus,.bvc-ops-in:focus{outline:none;border-color:#0F766E;background:#FFF;}
      .bvc-ops-btn{width:100%;min-height:46px;padding:10px 14px;border-radius:9px;border:none;background:#142B47;color:#FFF;font:700 15px/1 Inter,system-ui,sans-serif;cursor:pointer;}
      .bvc-ops-btn:disabled{opacity:.6;cursor:wait;}
      .bvc-ops-msg{margin-top:9px;font-size:13px;font-weight:600;min-height:18px;}
      @media (max-width:720px){.bvc-ops-fab{position:static!important;left:auto!important;bottom:auto!important;margin:1rem auto 5rem;display:flex;width:fit-content;padding:8px 14px;font-size:13px;box-shadow:none;}}
      /* Entre 721 y 1399 px flotaría encima del texto: va sobre el pie de página. */
      @media (min-width:721px) and (max-width:1399px){.bvc-ops-fab{position:static;margin:1rem auto 1.25rem;display:flex;width:fit-content;box-shadow:none;}}
      @media (max-width:360px){.bvc-ops-kinds{grid-template-columns:1fr;}}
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
    bg.setAttribute("aria-labelledby", "bvcOpsTitle");
    bg.innerHTML = `
      <div class="bvc-ops-card">
        <div class="bvc-ops-head">
          <h3 id="bvcOpsTitle">${t.title}</h3>
          <button type="button" class="bvc-ops-x" id="bvcOpsClose" aria-label="${t.close}">${OPS_SVG.close}</button>
        </div>
        <p class="bvc-ops-sub">${t.sub}</p>
        <div class="bvc-ops-kinds" id="bvcOpsKinds">
          ${["si", "bug", "idea", "question"].map((k, i) => `<button type="button" class="bvc-ops-k" data-k="${k}">${t.opts[i]}</button>`).join("")}
        </div>
        <div id="bvcOpsMore" hidden>
          <textarea id="bvcOpsTa" class="bvc-ops-ta" rows="3" maxlength="1500"></textarea>
          <input id="bvcOpsEmail" class="bvc-ops-in" type="email" maxlength="120" autocomplete="email" aria-label="${t.emailPh}" placeholder="${t.emailPh}" />
          <input id="bvcOpsHp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;" />
          <p class="bvc-ops-priv">${t.priv}</p>
          <button type="button" id="bvcOpsSend" class="bvc-ops-btn">${t.send}</button>
        </div>
        <div id="bvcOpsMsg" class="bvc-ops-msg" aria-live="polite"></div>
      </div>
    `;

    const ftr = document.querySelector("footer.bvc-ftr, footer");
    if (ftr && ftr.parentNode) ftr.parentNode.insertBefore(fab, ftr);
    else document.body.appendChild(fab);
    document.body.appendChild(bg);

    let kind = "idea";
    const more = bg.querySelector("#bvcOpsMore"), note = bg.querySelector("#bvcOpsMsg");
    const say = (txt, ok) => { note.style.color = ok ? "#0F766E" : "#991B1B"; note.innerHTML = ok ? OPS_SVG.ok : OPS_SVG.err; const sp = document.createElement("span"); sp.textContent = String(txt || ""); note.appendChild(sp); };
    const close = () => { if (!bg.classList.contains("open")) return; bg.classList.remove("open"); fab.focus({ preventScroll: true }); };
    const open = () => {
      more.hidden = true; note.textContent = "";
      bg.querySelectorAll(".bvc-ops-k").forEach(x => x.classList.remove("active"));
      bg.classList.add("open");
      trackOnce("feedback_abierto");
      setTimeout(() => bg.querySelector(".bvc-ops-k").focus(), 40);
    };
    fab.addEventListener("click", open);
    bg.querySelector("#bvcOpsClose").addEventListener("click", close);
    bg.addEventListener("click", e => { if (e.target === bg) close(); });
    bg.addEventListener("keydown", e => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const f = [...bg.querySelectorAll("button,textarea,input:not([tabindex])")].filter(x => x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    // El toque ya cuenta como respuesta; escribir es opcional.
    bg.querySelector("#bvcOpsKinds").addEventListener("click", e => {
      const b = e.target.closest(".bvc-ops-k");
      if (!b) return;
      kind = b.dataset.k;
      trackOnce("feedback_" + kind);
      bg.querySelectorAll(".bvc-ops-k").forEach(x => x.classList.toggle("active", x === b));
      more.hidden = kind === "si";
      if (kind === "si") { say(t.ok, true); setTimeout(close, 1500); return; }
      const ta = bg.querySelector("#bvcOpsTa"), i = ["bug", "idea", "question"].indexOf(kind);
      ta.placeholder = t.ph[i]; ta.setAttribute("aria-label", t.ph[i]);
      say(t.more, true); more.before(note); ta.focus();
    });

    bg.querySelector("#bvcOpsSend").addEventListener("click", async () => {
      const ta = bg.querySelector("#bvcOpsTa");
      const em = bg.querySelector("#bvcOpsEmail");
      const hp = bg.querySelector("#bvcOpsHp");
      const btn = bg.querySelector("#bvcOpsSend");
      const txt = (ta.value || "").trim();
      if (txt.length < 4) {
        say(t.minErr, false);
        return;
      }
      btn.disabled = true;
      btn.textContent = t.sending;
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
          say(t.ok, true);
          ta.value = "";
          setTimeout(close, 1600);
        } else {
          throw new Error(data.error || "failed");
        }
      } catch {
        say(t.err, false);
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
      document.getElementById("bvcOpsFab")?.click();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);

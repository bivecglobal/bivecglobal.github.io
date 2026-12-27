/* BIVEC Open Lab - Universal Companion-Test Chooser & Canonical Panel Helpers (4-Test Parity) */
(function () {
  if (window.BivecPanelPartner) return;

  var CATALOG = [
    {
      id: "bf-es-1.3",
      family: "bf-es",
      name: "Big Five (Personalidad)",
      short: "Big Five",
      tag: "BF-ES",
      dur: "8–12 min",
      desc: "5 factores y 30 facetas · Baremos en 15 países",
      base: "/test-big-five-es/",
      modeParam: "",
      directParam: "directo=1"
    },
    {
      id: "phq-gad-es-1.0",
      family: "phq-gad",
      name: "Depresión y Ansiedad (PHQ-9 / GAD-7)",
      short: "Depresión / Ansiedad",
      tag: "PHQ/GAD",
      dur: "2–3 min",
      desc: "Tamizaje clínico combinado · Seguimiento RCI",
      base: "/test-phq-gad-es/",
      modeParam: "&mode=combined",
      directParam: "applyHere=1"
    },
    {
      id: "onet-mini-ip-es-1.0",
      family: "vocacional",
      name: "Orientación Vocacional (Holland)",
      short: "Orientación Vocacional",
      tag: "HOLLAND",
      dur: "3–4 min",
      desc: "30 actividades RIASEC · 22 países · Word con gráficos",
      base: "/test-orientacion-vocacional/",
      modeParam: "",
      directParam: "directo=1"
    },
    {
      id: "cbi-19-es-1.0",
      family: "burnout",
      name: "Burnout Laboral (CBI-19)",
      short: "Burnout CBI-19",
      tag: "CBI-19",
      dur: "3 min",
      desc: "Desgaste Personal, Laboral y con Clientes (0 a 100)",
      base: "/test-burnout-cbi/",
      modeParam: "",
      directParam: "directo=1"
    }
  ];

  var ICONS = {
    refresh: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    gear: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    doc: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    xls: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function meta(instId) {
    var id = String(instId || "").toLowerCase();
    if (id.indexOf("bf-es") !== -1) return CATALOG[0];
    if (id.indexOf("onet") !== -1 || id.indexOf("voc") !== -1) return CATALOG[2];
    if (id.indexOf("cbi") !== -1 || id.indexOf("burnout") !== -1) return CATALOG[3];
    return CATALOG[1];
  }

  function ensureModalDom() {
    var existing = document.getElementById("bivecAttachPartnerModal");
    if (existing) return existing;

    var st = document.createElement("style");
    st.id = "bivecAttachPartnerStyle";
    st.textContent =
      "#bivecAttachPartnerModal{position:fixed;inset:0;z-index:240;background:rgba(15,23,42,0.48);display:flex;align-items:center;justify-content:center;padding:1rem;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s ease,visibility .18s ease;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}" +
      "#bivecAttachPartnerModal.open{opacity:1;visibility:visible;pointer-events:auto;}" +
      ".bap-card{background:#fff;max-width:460px;width:100%;border-radius:16px;padding:1.35rem 1.35rem 1.25rem;border:1px solid #E2E8F0;box-shadow:0 22px 52px rgba(15,23,42,0.24);max-height:88dvh;overflow-y:auto;transform:translateY(14px) scale(0.985);transition:transform .22s cubic-bezier(.22,1,.36,1);}" +
      "#bivecAttachPartnerModal.open .bap-card{transform:translateY(0) scale(1);}" +
      ".bap-head{display:flex;justify-content:space-between;align-items:center;gap:.65rem;margin-bottom:.55rem;}" +
      ".bap-head h3{margin:0;font-size:1.02rem;font-weight:700;color:#0F172A;}" +
      ".bap-x{width:34px;height:34px;border-radius:9px;border:1px solid #E2E8F0;background:#fff;color:#475569;font-size:1.1rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}" +
      ".bap-x:hover{background:#F8FAFC;color:#142B47;border-color:#CBD5E1;}" +
      ".bap-sub{margin:0 0 .9rem;font-size:.83rem;color:#475569;line-height:1.5;}" +
      ".bap-list{display:flex;flex-direction:column;gap:.55rem;}" +
      ".bap-opt{width:100%;text-align:left;padding:.78rem .9rem;border-radius:11px;border:1px solid #CBD5E1;background:#fff;cursor:pointer;font:inherit;display:flex;align-items:center;justify-content:space-between;gap:.65rem;transition:border-color .14s,background .14s;}" +
      ".bap-opt:hover:not(:disabled){border-color:#142B47;background:#F8FAFC;}" +
      ".bap-opt:disabled{opacity:.55;cursor:wait;}" +
      ".bap-opt strong{display:block;font-size:.88rem;color:#0F172A;}" +
      ".bap-opt span{display:block;font-size:.76rem;color:#475569;margin-top:2px;}" +
      ".bap-pill{font-size:.7rem;font-weight:700;padding:.16rem .5rem;border-radius:999px;background:#ECFDF5;color:#0F766E;white-space:nowrap;flex-shrink:0;}" +
      ".bap-err{color:#991B1B;font-size:.8rem;margin-top:.65rem;min-height:1rem;}" +
      "@media(max-width:640px){#bivecAttachPartnerModal{align-items:flex-end;padding:0;}.bap-card{max-width:100%;border-radius:18px 18px 0 0;padding:1.1rem 1rem calc(1.1rem + env(safe-area-inset-bottom));}}";
    document.head.appendChild(st);

    var m = document.createElement("div");
    m.id = "bivecAttachPartnerModal";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="bap-card"><div id="bapBody"></div></div>';
    m.addEventListener("click", function (ev) {
      if (ev.target === m) closeModal();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && m.classList.contains("open")) closeModal();
    });
    document.body.appendChild(m);
    return m;
  }

  function closeModal() {
    var m = document.getElementById("bivecAttachPartnerModal");
    if (m) m.classList.remove("open");
  }

  function copySafeLocal(txt, btn, onToast) {
    var ok = function () {
      if (typeof onToast === "function") onToast("Enlace copiado", false);
      if (btn) {
        var orig = btn.dataset.origHtml || btn.innerHTML;
        btn.dataset.origHtml = orig;
        btn.textContent = "✓ Copiado";
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { btn.innerHTML = orig; }, 1600);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok).catch(function () {
        try {
          var ta = document.createElement("textarea");
          ta.value = txt; ta.style.cssText = "position:fixed;left:-9999px;";
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); ok();
        } catch (e) {}
      });
    }
  }

  function openAttachModal(opts) {
    opts = opts || {};
    var curMeta = meta(opts.currentInstrumentId || "");
    var candidates = CATALOG.filter(function (c) { return c.family !== curMeta.family; });
    var m = ensureModalDom();
    var body = m.querySelector("#bapBody");
    var isDone = Boolean(opts.isCompleted);
    var isPaidGate = Boolean(opts.isGroup && !opts.isPro);
    var badgeTxt = isPaidGate ? "Pro · $29 ›" : "Gratis ›";

    body.innerHTML =
      '<div class="bap-head">'
      + '<h3>' + (isPaidGate ? 'Unir un segundo test a este grupo' : 'Agregar otro test a esta evaluación (Gratis)') + '</h3>'
      + '<button type="button" class="bap-x" aria-label="Cerrar" id="bapCloseBtn"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
      + '</div>'
      + '<p class="bap-sub">'
      + (isDone
          ? 'Elige el segundo cuestionario que quieres aplicar. Te daremos el enlace directo de la <strong>Parte 2</strong> vinculado al mismo código anónimo.'
          : (isPaidGate
              ? 'Unir dos tests seguidos en un grupo requiere <strong>Pase de Estudio ($29)</strong> o <strong>BIVEC Pro</strong>. Elige el segundo cuestionario que deseas agregar:'
              : 'Elige qué segundo cuestionario se abrirá automáticamente al terminar <strong>' + esc(curMeta.short) + '</strong>, manteniendo el mismo enlace y código.'))
      + '</p>'
      + '<div class="bap-list">'
      + candidates.map(function (c) {
          return '<button type="button" class="bap-opt" data-inst="' + esc(c.id) + '">'
            + '<div><strong>' + esc(c.name) + '</strong><span>' + esc(c.desc) + ' · ' + esc(c.dur) + '</span></div>'
            + '<span class="bap-pill">' + badgeTxt + '</span>'
            + '</button>';
        }).join("")
      + '</div>'
      + '<div id="bapErr" class="bap-err"></div>';

    body.querySelector("#bapCloseBtn").onclick = closeModal;
    body.querySelectorAll(".bap-opt").forEach(function (btn) {
      btn.onclick = function () {
        if (isPaidGate && typeof opts.onProRequired === "function") {
          closeModal();
          opts.onProRequired();
          return;
        }
        var nextId = btn.getAttribute("data-inst");
        var nextMeta = meta(nextId);
        var errEl = body.querySelector("#bapErr");
        if (errEl) errEl.textContent = "";
        body.querySelectorAll(".bap-opt").forEach(function (b) { b.disabled = true; });
        var pill = btn.querySelector(".bap-pill");
        if (pill) pill.textContent = "Vinculando...";

        var apiBase = opts.apiBase || "https://api.somosbivec.com";
        var headers = { "Content-Type": "application/json" };
        if (opts.authToken) headers["Authorization"] = "Bearer " + opts.authToken;

        fetch(apiBase + "/api/studies/" + encodeURIComponent(opts.studyCode) + "/attach-next", {
          method: "POST",
          headers: headers,
          body: JSON.stringify({ next_instrument_id: nextId })
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
        }).then(function (res) {
          if (!res.ok || !res.d.ok) {
            if (res.d && res.d.code === "PRO_REQUIRED" && typeof opts.onProRequired === "function") {
              closeModal();
              opts.onProRequired();
              return;
            }
            throw new Error((res.d && res.d.error) || "No se pudo vincular el segundo test.");
          }
          try { sessionStorage.removeItem("bivec:me_cache_v1"); } catch (e) {}

          if (typeof opts.onAttached === "function") {
            try { opts.onAttached(res.d, nextMeta); } catch (e) {}
          }

          if (!isDone) {
            closeModal();
            if (typeof opts.onToast === "function") {
              opts.onToast("Listo: tu enlace original ya une " + curMeta.short + " + " + nextMeta.short, false);
            }
            return;
          }

          var pid = (opts.participantCode && opts.participantCode !== "Anónimo")
            ? opts.participantCode
            : String(opts.studyCode || "").replace(/^IND-/i, "");
          var part2Url = location.origin + nextMeta.base + "?estudio=" + encodeURIComponent(res.d.next_study_code)
            + (pid ? ("&pid=" + encodeURIComponent(pid)) : "") + nextMeta.modeParam;
          var direct2Url = part2Url + "&" + nextMeta.directParam;
          var wa2Url = "https://wa.me/?text=" + encodeURIComponent("Hola, te comparto la segunda parte de tu evaluación (" + nextMeta.name + ", " + nextMeta.dur + ", confidencial): " + part2Url);

          body.innerHTML =
            '<div class="bap-head">'
            + '<h3>' + esc(nextMeta.short) + ' agregado (Gratis)</h3>'
            + '<button type="button" class="bap-x" aria-label="Cerrar" id="bapCloseBtn2"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
            + '</div>'
            + '<p class="bap-sub">Como la Parte 1 ya está respondida, aplica aquí o envía este enlace directo de la <strong>Parte 2 (' + esc(nextMeta.name) + ')</strong>. Ambos informes quedarán unidos bajo el mismo código.</p>'
            + '<div style="display:flex;flex-direction:column;gap:.5rem;">'
            + '<a class="btn" style="width:100%;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;" href="' + esc(direct2Url) + '">' + ICONS.play + '<span>Aplicar ' + esc(nextMeta.short) + ' aquí</span></a>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;">'
            + '<a class="btn btn-soft" style="min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:.38rem;" href="' + esc(wa2Url) + '" target="_blank" rel="noopener noreferrer">' + ICONS.send + '<span>WhatsApp</span></a>'
            + '<button type="button" class="btn btn-ghost" style="min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:.38rem;" id="bapCopy2Btn">' + ICONS.copy + '<span>Copiar enlace</span></button>'
            + '</div></div>';
          body.querySelector("#bapCloseBtn2").onclick = closeModal;
          body.querySelector("#bapCopy2Btn").onclick = function () {
            copySafeLocal(part2Url, this, opts.onToast);
          };
        }).catch(function (err) {
          body.querySelectorAll(".bap-opt").forEach(function (b) { b.disabled = false; });
          if (pill) pill.textContent = badgeTxt;
          if (errEl) errEl.textContent = err.message || "No se pudo agregar el segundo test.";
        });
      };
    });

    m.classList.add("open");
  }

  window.BivecPanelPartner = {
    CATALOG: CATALOG,
    ICONS: ICONS,
    meta: meta,
    openAttachModal: openAttachModal,
    close: closeModal
  };
})();

/* BIVEC Open Lab: Single-Source Header, Mobile Drawer, Footer, Auth CTA & Back-Button Controller */
(function () {
  if (window.__bivecChromeInit) return;
  window.__bivecChromeInit = true;

  var isEn = /^en\b/i.test(document.documentElement.lang || "") || /^\/en(\/|$)/.test(location.pathname);

  function normPath(p) {
    var s = String(p || "/").split("#")[0].split("?")[0];
    if (!s.endsWith("/") && !/\.[a-z0-9]+$/i.test(s)) s += "/";
    return s;
  }
  var curPath = normPath(location.pathname);

  // 1. Canonical Two-Door Spanish Dropdowns & Mobile Drawer (Human-first, 16 header links; Devs/AI in /developers/)
  if (!isEn) {
    var ddTests = document.getElementById("bvcDdTests");
    if (ddTests) {
      ddTests.className = "bvc-dd bvc-dd-narrow";
      ddTests.innerHTML =
        '<a class="bvc-dd-a" href="/evaluacion/"><strong>Ver los 4 tests gratis</strong><span>Comparativa, modalidades y manuales</span></a>'
        + '<a class="bvc-dd-a" href="/big-five/"><strong>Big Five (Personalidad)</strong><span>120 preguntas · 30 facetas · IPIP-NEO-120</span></a>'
        + '<a class="bvc-dd-a" href="/phq-gad/"><strong>Depresión y Ansiedad (PHQ-9 / GAD-7)</strong><span>Tamizaje clínico · 16 preguntas · baremos</span></a>'
        + '<a class="bvc-dd-a" href="/orientacion-vocacional/"><strong>Orientación Vocacional (Holland)</strong><span>30 actividades · carreras y salarios</span></a>'
        + '<a class="bvc-dd-a" href="/burnout-laboral/"><strong>Burnout Laboral (CBI-19)</strong><span>Desgaste personal, laboral y con clientes</span></a>';
    }

    var ddTools = document.getElementById("bvcDdTools");
    if (ddTools) {
      ddTools.className = "bvc-dd bvc-dd-narrow";
      ddTools.innerHTML =
        '<a class="bvc-dd-a" href="/herramientas/alfa-cronbach-omega/"><strong>Alfa de Cronbach y Omega (ω)</strong><span>Fiabilidad Likert + tabla Word APA 7</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/v-de-aiken/"><strong>V de Aiken (juicio de expertos)</strong><span>Validez de contenido con IC 95 %</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/correlacion-spearman-apa7/"><strong>Correlación Spearman y Pearson</strong><span>Tabla APA 7 lista para tesis</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/prueba-normalidad-shapiro-wilk/"><strong>Normalidad (Shapiro-Wilk y K-S)</strong><span>Decide prueba paramétrica o no paramétrica</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/consentimiento-informado-tesis/"><strong>Consentimiento informado (22 países)</strong><span>Plantilla editable en Word (.docx)</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/" style="border-top:1px solid #E2E8F0;margin-top:0.25rem;padding-top:0.55rem;"><strong>Ver las 17 calculadoras gratis →</strong><span>Muestra, KR-20, Mann-Whitney, Chi², baremos y RCI</span></a>';
    }

    var ddComm = document.getElementById("bvcDdComm");
    if (ddComm) {
      ddComm.className = "bvc-dd bvc-dd-narrow";
      ddComm.innerHTML =
        '<a class="bvc-dd-a" href="/colaborar/"><strong>Auditar mi Excel y colaborar</strong><span>Valida tu base en el navegador</span></a>'
        + '<a class="bvc-dd-a" href="/v/"><strong>Verificar constancia (QR)</strong><span>Comprueba códigos y sellos de estudio</span></a>'
        + '<a class="bvc-dd-a" href="/nosotros/"><strong>Acerca del proyecto y ética</strong><span>Autoría, fuentes primarias y revisión abierta</span></a>'
        + '<a class="bvc-dd-a" href="/privacidad/"><strong>Privacidad y anonimato</strong><span>Sin nombres ni correos en los tests</span></a>';
    }

    var mobNav = document.querySelector("#bvcMobDrawer .bvc-mob-list");
    if (mobNav) {
      var chev = '<svg class="bvc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
      mobNav.innerHTML =
        '<details class="bvc-mob-acc"><summary>Tests ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/evaluacion/">Ver los 4 tests gratis</a>'
        + '<a class="bvc-mob-a" href="/big-five/">Big Five (Personalidad)</a>'
        + '<a class="bvc-mob-a" href="/phq-gad/">Depresión y Ansiedad (PHQ-9 / GAD-7)</a>'
        + '<a class="bvc-mob-a" href="/orientacion-vocacional/">Orientación Vocacional (Holland)</a>'
        + '<a class="bvc-mob-a" href="/burnout-laboral/">Burnout Laboral (CBI-19)</a>'
        + '</div></details>'
        + '<details class="bvc-mob-acc"><summary>Calculadoras APA 7 ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/herramientas/">Ver las 17 calculadoras gratis</a>'
        + '<a class="bvc-mob-a" href="/herramientas/alfa-cronbach-omega/">Alfa de Cronbach y Omega (ω)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/v-de-aiken/">V de Aiken (juicio de expertos)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/correlacion-spearman-apa7/">Correlación Spearman y Pearson</a>'
        + '<a class="bvc-mob-a" href="/herramientas/prueba-normalidad-shapiro-wilk/">Normalidad (Shapiro-Wilk y K-S)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/consentimiento-informado-tesis/">Consentimiento informado (22 países)</a>'
        + '</div></details>'
        + '<a class="bvc-mob-a" href="/tesis/">Para tesis</a>'
        + '<a class="bvc-mob-a" href="/instituciones/#planes">Planes</a>'
        + '<details class="bvc-mob-acc"><summary>Más ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/colaborar/">Auditar mi Excel</a>'
        + '<a class="bvc-mob-a" href="/v/">Verificar constancia (QR)</a>'
        + '<a class="bvc-mob-a" href="/nosotros/">Acerca del proyecto y ética</a>'
        + '<a class="bvc-mob-a" href="/privacidad/">Privacidad y anonimato</a>'
        + '<a class="bvc-mob-a" href="/developers/">Desarrolladores, API e IA</a>'
        + '</div></details>';
    }
  }

  // Highlight active links cleanly
  try {
    document.querySelectorAll(".bvc-nav a[href], .bvc-mob-drw a[href]").forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (!href.startsWith("/")) return;
      var np = normPath(href);
      if (np === curPath) {
        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");
        var parentDd = a.closest(".bvc-nav-item[data-dd]");
        if (parentDd) {
          var trig = parentDd.querySelector(".bvc-nav-trigger");
          if (trig) trig.classList.add("is-active");
        }
      }
    });
  } catch (e) {}

  // 2. Zero-flicker Account CTA sync (toggles html.bvc-signed + fallback for legacy pages)
  var USER_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
  function syncAuthCta() {
    try {
      var signed = Boolean(localStorage.getItem("bivec:session"));
      document.documentElement.classList.toggle("bvc-signed", signed);
      var b = document.getElementById("navAccountBtn");
      if (b) {
        b.classList.toggle("signed", signed);
        if (!b.querySelector(".bvc-acct-in")) {
          if (signed) {
            b.innerHTML = USER_SVG + "<span>" + (isEn ? "My account" : "Mi cuenta") + "</span>";
          } else {
            b.textContent = isEn ? "Portal" : "Iniciar sesión";
          }
        }
      }
    } catch (e) {}
  }
  syncAuthCta();
  window.addEventListener("storage", function (ev) {
    if (!ev || ev.key === "bivec:session" || ev.key === null) syncAuthCta();
  });

  // 3. Desktop accessible dropdowns (pointerType==='mouse' hover + 1st-click guard, zero double-click toggle bug)
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".bvc-nav-item[data-dd]"));
  var closeTimer = null;
  function closeAllDd(except) {
    navItems.forEach(function (it) {
      if (it === except) return;
      it.classList.remove("is-open");
      it._hoverOpened = false;
      var tr = it.querySelector(".bvc-nav-trigger");
      if (tr) tr.setAttribute("aria-expanded", "false");
    });
  }
  navItems.forEach(function (it) {
    var tr = it.querySelector(".bvc-nav-trigger");
    if (!tr) return;
    tr.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (it.classList.contains("is-open") && it._hoverOpened) {
        it._hoverOpened = false;
        return;
      }
      var willOpen = !it.classList.contains("is-open");
      closeAllDd(willOpen ? it : null);
      it.classList.toggle("is-open", willOpen);
      it._hoverOpened = false;
      tr.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    it.addEventListener("pointerenter", function (ev) {
      if (ev.pointerType !== "mouse") return;
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      closeAllDd(it);
      it.classList.add("is-open");
      it._hoverOpened = true;
      tr.setAttribute("aria-expanded", "true");
    });
    it.addEventListener("pointerleave", function (ev) {
      if (ev.pointerType !== "mouse") return;
      closeTimer = setTimeout(function () {
        it.classList.remove("is-open");
        it._hoverOpened = false;
        tr.setAttribute("aria-expanded", "false");
      }, 160);
    });
  });
  document.addEventListener("click", function (ev) {
    if (!ev.target || !ev.target.closest || !ev.target.closest(".bvc-nav-item[data-dd]")) {
      closeAllDd(null);
    }
  });

  // 4. Mobile drawer with history-back, anchor-link close, bfcache reset & Escape handling
  var btn = document.getElementById("mobMenuBtn") || document.getElementById("bvcMobBtn");
  var drw = document.getElementById("bvcMobDrawer");
  var bg = document.getElementById("bvcMobBackdrop") || document.getElementById("bvcMobBg");
  var clsBtn = document.getElementById("bvcMobClose");
  if (btn && drw && bg) {
    var drwHist = false;
    var drwIgn = false;
    function setOpen(on, fromPop) {
      btn.setAttribute("aria-expanded", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? (isEn ? "Close menu" : "Cerrar menú") : (isEn ? "Open menu" : "Abrir menú"));
      drw.hidden = !on;
      bg.hidden = !on;
      document.body.style.overflow = on ? "hidden" : "";
      if (on && !drwHist) {
        try { history.pushState({ bvcMobMenu: true }, ""); drwHist = true; } catch (e) {}
      } else if (!on && drwHist) {
        drwHist = false;
        if (!fromPop && history.state && history.state.bvcMobMenu) {
          drwIgn = true;
          try { history.back(); } catch (e) { drwIgn = false; }
        }
      }
    }
    window.addEventListener("popstate", function (ev) {
      if (drwIgn) { drwIgn = false; ev.stopImmediatePropagation(); return; }
      if (!drw.hidden) { setOpen(false, true); ev.stopImmediatePropagation(); }
    });
    window.addEventListener("pageshow", function () {
      syncAuthCta();
      if (!drw.hidden) setOpen(false, true);
      else document.body.style.overflow = "";
    });
    btn.addEventListener("click", function () { setOpen(drw.hidden); });
    bg.addEventListener("click", function () { setOpen(false); });
    if (clsBtn) clsBtn.addEventListener("click", function () { setOpen(false); });
    drw.addEventListener("click", function (ev) {
      var link = ev.target && ev.target.closest && ev.target.closest("a[href]");
      if (!link) return;
      var href = link.getAttribute("href") || "";
      var isSamePageHash = href.charAt(0) === "#" || (href.indexOf("#") > 0 && href.split("#")[0] === location.pathname);
      setOpen(false, !isSamePageHash);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeAllDd(null);
        if (!drw.hidden) setOpen(false);
      }
    });
    var mobAccs = Array.prototype.slice.call(drw.querySelectorAll(".bvc-mob-acc"));
    mobAccs.forEach(function (acc) {
      acc.addEventListener("toggle", function () {
        if (!acc.open) return;
        mobAccs.forEach(function (o) { if (o !== acc && o.open) o.open = false; });
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && !drw.hidden) setOpen(false);
    });
  }

  // 5. Universal clipboard copy (Clipboard API + hardened execCommand fallback for mobile WebViews)
  window.BivecCopy = function (text, btn, okLabel, onDone) {
    var payload = String(text == null ? "" : text);
    if (!payload) return Promise.resolve(false);

    function finish(ok) {
      if (btn && btn.nodeType === 1) {
        if (!btn.dataset.bvcOrigText) btn.dataset.bvcOrigText = btn.textContent;
        if (!btn.dataset.bvcOrigW) {
          var rect = btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
          if (rect && rect.width > 40) btn.style.minWidth = Math.ceil(rect.width) + "px";
          btn.dataset.bvcOrigW = "1";
        }
        if (btn.__bvcCopyTimer) clearTimeout(btn.__bvcCopyTimer);
        btn.textContent = ok
          ? (okLabel || (isEn ? "✓ Copied" : "✓ Copiado"))
          : (isEn ? "Copy manually" : "Copia manual (Ctrl+C)");
        btn.classList.toggle("bvc-copied", Boolean(ok));
        btn.__bvcCopyTimer = setTimeout(function () {
          btn.textContent = btn.dataset.bvcOrigText || btn.textContent;
          btn.classList.remove("bvc-copied");
          btn.__bvcCopyTimer = null;
        }, 1800);
      }
      if (typeof onDone === "function") {
        try { onDone(Boolean(ok)); } catch (e) {}
      }
      return Boolean(ok);
    }

    function legacyFallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = payload;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        ta.style.left = "-9999px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, payload.length);
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return finish(ok);
      } catch (e) {
        return finish(false);
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(payload).then(
        function () { return finish(true); },
        function () { return legacyFallback(); }
      );
    }
    return Promise.resolve(legacyFallback());
  };

  // 6. Universal clipboard paste helper for thesis calculators
  window.bvcPasteTo = function (id, calcFn, msgFn) {
    var el = document.getElementById(id);
    if (!el) return;
    if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
      navigator.clipboard.readText().then(function (txt) {
        if (txt && txt.trim()) {
          el.value = txt;
          if (typeof calcFn === "function") calcFn();
          if (typeof msgFn === "function") msgFn("✓ Datos pegados desde tu portapapeles");
        } else {
          el.focus();
          if (typeof msgFn === "function") msgFn("Copia tus columnas en Excel primero (Ctrl+C).");
        }
      }).catch(function () {
        el.focus();
        try { el.select(); } catch (e) {}
        if (typeof msgFn === "function") msgFn("Pulsa Ctrl+V (o Mantener → Pegar) en el cuadro.");
      });
    } else {
      el.focus();
      if (typeof msgFn === "function") msgFn("Pulsa Ctrl+V (o Mantener → Pegar) en el cuadro.");
    }
  };

  // 7. Universal zero-PII download telemetry for all direct asset links across the portal
  var BVC_DL_FILE_MAP = {
    "BF-ES_Manual_Tecnico_Completo_v1.3.pdf": "bf-es-manual-pdf",
    "BF-ES_Test-Big-Five-ES-Automatizado-Excel_v1.3.xlsx": "bf-es-excel-auto",
    "BF-ES_Tablas_Baremos_y_Calificador_v1.3.xlsx": "bf-es-baremos-xlsx",
    "BF-ES_Calificador_SPSS.sps": "bf-es-spss-sps",
    "BF-ES_Calificador_R.R": "bf-es-r-script",
    "BF-ES_Calificador_Python.py": "bf-es-python-script",
    "BF-ES_Anexo1_Cuadernillo_y_Respuestas.pdf": "bf-es-anexo1-cuadernillo",
    "BF-ES_Anexo2_Hoja_de_Perfil_y_Baremos.pdf": "bf-es-anexo2-baremos",
    "BF-ES_Anexo3_Consentimiento_Informado_CEISH.pdf": "bf-es-anexo3-consentimiento",
    "clave_correccion.json": "bf-es-clave-json",
    "bf_es_norm_summary.csv": "bf-es-open-norms-csv",
    "BIVEC_REDCap_BF_ES_120_v1.3.csv": "bf-es-redcap-csv",
    "Manual_Tecnico_PHQ9_GAD7_PHQADS_ES_v1.0.pdf": "phq-gad-manual-pdf",
    "BIVEC_PHQ9_GAD7_Automatizado_v1.0.xlsx": "phq-gad-excel-auto",
    "BIVEC_PHQ9_GAD7_Baremos_y_RCI_v1.0.xlsx": "phq-gad-baremos-xlsx",
    "sintaxis_PHQ9_GAD7_PHQADS.sps": "phq-gad-spss-sps",
    "score_phq_gad.R": "phq-gad-r-script",
    "scorer.py": "phq-gad-python-script",
    "Anexo1_Cuadernillo_Imprimible_1Pagina_PHQ9_GAD7_ES.pdf": "phq-gad-anexo1-cuadernillo",
    "Anexo1B_Tarjeta_Showcard_18pt_ContrasteAlto.pdf": "phq-gad-anexo1b-showcard",
    "Anexo2_Hoja_Perfil_Clinico_y_Seguimiento_RCI_MCID.pdf": "phq-gad-anexo2-baremos",
    "Anexo3_Dossier_CEISH_Guiones_y_Lineas_Crisis.pdf": "phq-gad-anexo3-consentimiento",
    "clave_puntuacion_PHQ9_GAD7.json": "phq-gad-clave-json",
    "open_norms_es.csv": "phq-gad-open-norms-csv",
    "BIVEC_REDCap_PHQ9_GAD7_ES_v1.0.csv": "phq-gad-redcap-csv",
    "BIVEC_Plantilla_Consentimiento_Informado_CEISH_Tesis.docx": "herramienta-consentimiento-docx",
    "BIVEC_Ficha_Juicio_Expertos_V_Aiken_APA7.docx": "herramienta-v-aiken-docx",
    "Manual_Tecnico_Orientacion_Vocacional_Holland_BigFive_ES_v1.0.pdf": "voc-holland-manual-pdf",
    "Test_de_Holland_RIASEC_Auto_Calificable_BIVEC.xlsx": "voc-holland-excel-auto",
    "Test_de_Holland_RIASEC_30_Items_BIVEC_A4.pdf": "voc-holland-cuadernillo-pdf",
    "Modelo_Informe_Orientacion_Vocacional_Editable_BIVEC.docx": "voc-informe-orientacion-docx",
    "Consentimiento_Parental_Orientacion_Vocacional_Menores_BIVEC.docx": "voc-consentimiento-menores-docx",
    "BIVEC_Sintaxis_Holland_RIASEC_SPSS.sps": "voc-holland-spss-sps",
    "Guia_Comparativa_Holland_vs_CHASIDE_BIVEC.pdf": "voc-chaside-guia-pdf",
    "hispanic_career_crosswalk_v1.csv": "voc-career-crosswalk-csv",
    "onet_mini_ip_30_clave.json": "voc-clave-json",
    "Manual_Tecnico_Burnout_CBI19_ES_v1.0.pdf": "cbi19-manual-pdf",
    "Cuadernillo_Burnout_CBI19_BIVEC_A4.pdf": "cbi19-cuadernillo-pdf",
    "CBI19_Test_Automatizado_Excel_v1.0.xlsx": "cbi19-excel-auto",
    "Consentimiento_Informado_Burnout_CBI19_BIVEC.docx": "cbi19-consentimiento-docx",
    "CBI19_Calificador_SPSS.sps": "cbi19-spss-sps",
    "CBI19_Calificador_R.R": "cbi19-r-script",
    "CBI19_Calificador_Python.py": "cbi19-python-script",
    "CBI19_Clave_Correccion_v1.0.json": "cbi19-clave-json",
    "BIVEC_n8n_Pulso_Burnout_CBI19.json": "cbi19-n8n-json",
    "BIVEC_Make_Pulso_Burnout_CBI19.json": "cbi19-make-json",
    "Meta_Analisis_REGEMA_CBI19_Espanol_BIVEC_v1.5.pdf": "cbi19-regema-pdf",
    "BIVEC_CBI19_MetaAnalisis_REGEMA_ES_v1.5.csv": "cbi19-regema-csv",
    "BIVEC_CBI19_REGEMA_metafor_v1.5.R": "cbi19-regema-r-script",
    "CBI19_CFA_Invarianza_lavaan_v2.R": "cbi19-cfa-invarianza-r",
    "BIVEC_CBI19_Plantilla_Pulso_B2B_T1_T2.csv": "cbi19-pulso-b2b-csv"
  };

  window.BivecTrackDownload = function (slugOrFile) {
    if (!slugOrFile) return;
    var key = String(slugOrFile).split("?")[0].split("#")[0].split("/").pop();
    var slug = BVC_DL_FILE_MAP[key] || ( /^[a-z0-9-]+$/.test(slugOrFile) ? slugOrFile : "" );
    if (!slug) return;
    try {
      var payload = JSON.stringify({ file: slug });
      var url = "https://api.somosbivec.com/api/track/download";
      var sent = false;
      if (navigator.sendBeacon) {
        sent = navigator.sendBeacon(url, new Blob([payload], { type: "text/plain" }));
      }
      if (!sent && typeof fetch === "function") {
        fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: payload, credentials: "omit", keepalive: true }).catch(function () {});
      }
    } catch (e) {}
  };

  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var oc = a.getAttribute("onclick") || "";
    if (oc.indexOf("directDownload") >= 0 || oc.indexOf("BivecTrackDownload") >= 0 || a.getAttribute("data-bvc-tracked") === "1") return;
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || href.indexOf("javascript:") === 0) return;
    var fname = href.split("?")[0].split("#")[0].split("/").pop();
    if (fname && BVC_DL_FILE_MAP[fname]) {
      window.BivecTrackDownload(BVC_DL_FILE_MAP[fname]);
    }
  }, true);

  // 8. Universal Single-Click Zoom Lightbox (Pointer Events + clampPan + Wheel-Pan + Global API)
  function initUniversalLightbox() {
    if (document.getElementById("bvcAutoLb")) return;
    var hasVizLb = Boolean(document.getElementById("vizLb"));
    var items = [];
    if (!hasVizLb) {
      var figs = Array.prototype.slice.call(document.querySelectorAll("main figure"));
      figs.forEach(function (fig) {
        if (fig.closest("a")) return;
        var img = fig.querySelector("img");
        if (!img || !img.getAttribute("src")) return;
        var stage = fig.querySelector(".fig-stage");
        var host = stage;
        if (!host) {
          if (img.parentNode && img.parentNode.classList && img.parentNode.classList.contains("bvc-zoom-wrap")) {
            host = img.parentNode;
          } else {
            var wrap = document.createElement("span");
            wrap.className = "bvc-zoom-wrap";
            img.parentNode.insertBefore(wrap, img);
            wrap.appendChild(img);
            host = wrap;
          }
        }
        if (!host.querySelector(".zoom-pill, .bvc-zoom-pill")) {
          var pill = document.createElement("span");
          pill.className = "bvc-zoom-pill no-print";
          pill.setAttribute("aria-hidden", "true");
          pill.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
          host.appendChild(pill);
        }
        var capEl = fig.querySelector("figcaption");
        var idx = items.length;
        items.push({
          img: img,
          src: img.currentSrc || img.src,
          alt: img.alt || "",
          cap: capEl ? capEl.textContent.trim() : (img.alt || "")
        });
        host.setAttribute("role", "button");
        host.setAttribute("tabindex", "0");
        host.setAttribute("aria-label", (isEn ? "Expand image: " : "Ampliar imagen: ") + (img.alt || ("Figura " + (idx + 1))));
        host.addEventListener("click", function (ev) {
          if (ev.target && ev.target.closest && ev.target.closest("a, button")) return;
          openLb(idx);
        });
        host.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            openLb(idx);
          }
        });
      });
    }

    var lb = document.createElement("div");
    lb.id = "bvcAutoLb";
    lb.className = "bvc-lb no-print";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", isEn ? "Image viewer" : "Visor de imagen ampliada");
    lb.innerHTML =
      '<div class="bvc-lb-top">'
      + '<span id="bvcLbCount">1 / 1</span>'
      + '<div class="bvc-lb-acts">'
      + '<button type="button" class="bvc-lb-btn" id="bvcLbZoomBtn">2×</button>'
      + '<a class="bvc-lb-btn" id="bvcLbDlBtn" href="#" download>' + (isEn ? 'Download' : 'Descargar') + '</a>'
      + '<button type="button" class="bvc-lb-btn" id="bvcLbCloseBtn" aria-label="Cerrar">✕</button>'
      + '</div></div>'
      + '<div class="bvc-lb-vp" id="bvcLbVp">'
      + '<button type="button" class="bvc-lb-nav bvc-lb-prev" id="bvcLbPrev" aria-label="Anterior">‹</button>'
      + '<img id="bvcLbImg" src="" alt="" />'
      + '<button type="button" class="bvc-lb-nav bvc-lb-next" id="bvcLbNext" aria-label="Siguiente">›</button>'
      + '</div>'
      + '<div class="bvc-lb-foot" id="bvcLbCap"></div>';
    document.body.appendChild(lb);

    var vp = document.getElementById("bvcLbVp");
    var lbImg = document.getElementById("bvcLbImg");
    var cntEl = document.getElementById("bvcLbCount");
    var capOut = document.getElementById("bvcLbCap");
    var dlBtn = document.getElementById("bvcLbDlBtn");
    var zmBtn = document.getElementById("bvcLbZoomBtn");
    var prevB = document.getElementById("bvcLbPrev");
    var nextB = document.getElementById("bvcLbNext");

    var cur = 0, scale = 1, tx = 0, ty = 0;
    var ptrDown = false, ptrId = null, startX = 0, startY = 0, baseTx = 0, baseTy = 0, dragMoved = false, suppressClick = false;
    var swX = 0, swY = 0, swActive = false, pinchDist = 0, pinchScale = 1, lbHist = false, lbIgn = false;

    function clampPan() {
      var vr = vp.getBoundingClientRect();
      var bw = lbImg.offsetWidth || vr.width;
      var bh = lbImg.offsetHeight || vr.height;
      var maxX = Math.max(0, (bw * scale - vr.width) / 2 + 24);
      var maxY = Math.max(0, (bh * scale - vr.height) / 2 + 24);
      if (tx > maxX) tx = maxX;
      if (tx < -maxX) tx = -maxX;
      if (ty > maxY) ty = maxY;
      if (ty < -maxY) ty = -maxY;
    }
    function applyTx() {
      if (scale <= 1.01) { scale = 1; tx = 0; ty = 0; }
      else { clampPan(); }
      lbImg.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
      vp.classList.toggle("zoomed", scale > 1.02);
      zmBtn.textContent = scale > 1.02 ? "1×" : "2×";
    }
    function toggleZoom() {
      scale = scale > 1.05 ? 1 : 2.2;
      tx = 0; ty = 0; applyTx();
    }
    function showSingle(src, cap) {
      lbImg.src = src;
      lbImg.alt = cap || "";
      dlBtn.href = src;
      dlBtn.setAttribute("download", (src.split("/").pop() || "muestra-bivec.webp").split("?")[0]);
      cntEl.textContent = "1 / 1";
      capOut.textContent = cap || "";
      prevB.style.display = "none";
      nextB.style.display = "none";
      scale = 1; tx = 0; ty = 0; applyTx();
    }
    function showIdx(i) {
      if (!items.length) return;
      cur = (i + items.length) % items.length;
      var it = items[cur];
      var src = (it.img && (it.img.currentSrc || it.img.src)) || it.src;
      lbImg.src = src;
      lbImg.alt = it.alt;
      dlBtn.href = src;
      dlBtn.setAttribute("download", (src.split("/").pop() || "grafico-bivec.webp").split("?")[0]);
      cntEl.textContent = (cur + 1) + " / " + items.length;
      capOut.textContent = it.cap;
      prevB.style.display = items.length > 1 ? "inline-flex" : "none";
      nextB.style.display = items.length > 1 ? "inline-flex" : "none";
      scale = 1; tx = 0; ty = 0; applyTx();
    }
    function openLb(i) {
      showIdx(i);
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
      if (!lbHist) {
        try { history.pushState({ bvcLb: true }, ""); lbHist = true; } catch (e) {}
      }
    }
    window.BivecOpenLightbox = function (src, cap) {
      showSingle(src, cap);
      lb.classList.add("open");
      document.body.style.overflow = "hidden";
      if (!lbHist) {
        try { history.pushState({ bvcLb: true }, ""); lbHist = true; } catch (e) {}
      }
    };
    function closeLb(fromPop) {
      if (!lb.classList.contains("open")) return;
      lb.classList.remove("open");
      document.body.style.overflow = "";
      if (lbHist) {
        lbHist = false;
        if (!fromPop && history.state && history.state.bvcLb) {
          lbIgn = true;
          try { history.back(); } catch (e) { lbIgn = false; }
        }
      }
    }

    document.getElementById("bvcLbCloseBtn").addEventListener("click", function () { closeLb(false); });
    zmBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleZoom(); });
    prevB.addEventListener("click", function (e) { e.stopPropagation(); showIdx(cur - 1); });
    nextB.addEventListener("click", function (e) { e.stopPropagation(); showIdx(cur + 1); });
    vp.addEventListener("click", function (e) {
      if (suppressClick) { suppressClick = false; return; }
      if (e.target === vp) closeLb(false);
    });

    // Pointer Events for desktop mouse: 1 single click toggles 1x <-> 2.2x; drag pans without closing!
    lbImg.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      if (e.button !== 0) return;
      e.preventDefault();
      ptrDown = true; ptrId = e.pointerId;
      startX = e.clientX; startY = e.clientY;
      baseTx = tx; baseTy = ty; dragMoved = false;
      try { lbImg.setPointerCapture(e.pointerId); } catch (err) {}
    });
    lbImg.addEventListener("pointermove", function (e) {
      if (!ptrDown || e.pointerId !== ptrId) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) {
        dragMoved = true;
        if (scale > 1.02) {
          vp.classList.add("dragging");
          tx = baseTx + dx; ty = baseTy + dy;
          applyTx();
        }
      }
    });
    function finishPtr(e) {
      if (!ptrDown || (ptrId !== null && e.pointerId !== ptrId)) return;
      ptrDown = false; ptrId = null;
      vp.classList.remove("dragging");
      try { lbImg.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!dragMoved) {
        toggleZoom();
      } else {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 40);
      }
    }
    lbImg.addEventListener("pointerup", finishPtr);
    lbImg.addEventListener("pointercancel", function () { ptrDown = false; ptrId = null; vp.classList.remove("dragging"); });

    // Wheel: Ctrl+wheel zooms; normal wheel while zoomed pans vertically/horizontally to read tall PDFs!
    vp.addEventListener("wheel", function (e) {
      if (!lb.classList.contains("open")) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        scale = Math.max(1, Math.min(4, scale * Math.exp(-e.deltaY * 0.008)));
        applyTx();
      } else if (scale > 1.02) {
        tx -= e.deltaX;
        ty -= e.deltaY;
        applyTx();
      }
    }, { passive: false });

    var tDrag = false, tSx = 0, tSy = 0;
    vp.addEventListener("touchstart", function (e) {
      if (e.touches.length === 2) {
        swActive = false; tDrag = false;
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDist = Math.hypot(dx, dy);
        pinchScale = scale;
      } else if (e.touches.length === 1 && scale > 1.02) {
        swActive = false; tDrag = true;
        tSx = e.touches[0].clientX - tx;
        tSy = e.touches[0].clientY - ty;
        vp.classList.add("dragging");
      } else if (e.touches.length === 1 && scale <= 1.02 && items.length > 1) {
        swActive = true;
        swX = e.touches[0].clientX;
        swY = e.touches[0].clientY;
      }
    }, { passive: true });
    vp.addEventListener("touchmove", function (e) {
      if (e.touches.length === 2 && pinchDist > 0) {
        e.preventDefault();
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        scale = Math.max(1, Math.min(4, pinchScale * (Math.hypot(dx, dy) / pinchDist)));
        applyTx();
      } else if (e.touches.length === 1 && tDrag && scale > 1.02) {
        e.preventDefault();
        tx = e.touches[0].clientX - tSx;
        ty = e.touches[0].clientY - tSy;
        applyTx();
      }
    }, { passive: false });
    vp.addEventListener("touchend", function (e) {
      if (swActive && scale <= 1.02 && items.length > 1 && e.changedTouches && e.changedTouches.length === 1) {
        var ddx = e.changedTouches[0].clientX - swX;
        var ddy = Math.abs(e.changedTouches[0].clientY - swY);
        if (Math.abs(ddx) > 48 && Math.abs(ddx) > ddy * 1.2) {
          showIdx(ddx < 0 ? cur + 1 : cur - 1);
        }
      }
      swActive = false; tDrag = false; pinchDist = 0; vp.classList.remove("dragging");
    }, { passive: true });
    vp.addEventListener("touchcancel", function () {
      swActive = false; tDrag = false; pinchDist = 0; vp.classList.remove("dragging");
    }, { passive: true });

    window.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb(false);
      else if (e.key === "ArrowLeft" && items.length > 1) showIdx(cur - 1);
      else if (e.key === "ArrowRight" && items.length > 1) showIdx(cur + 1);
    });
    window.addEventListener("popstate", function (ev) {
      if (lbIgn) { lbIgn = false; ev.stopImmediatePropagation(); return; }
      if (lb.classList.contains("open")) { closeLb(true); ev.stopImmediatePropagation(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initUniversalLightbox);
  else initUniversalLightbox();

  // 9. Canonical Global Scroll-to-Top Button across all chrome-enabled pages
  function initGlobalScrollTop() {
    if (document.body.getAttribute("data-bvc-no-top") === "1") return;
    if (document.querySelector(".mob-sticky")) document.body.classList.add("bvc-has-sticky");
    var topBtn = document.getElementById("bivecTopBtn");
    if (!topBtn) {
      topBtn = document.createElement("button");
      topBtn.id = "bivecTopBtn";
      topBtn.type = "button";
      topBtn.className = "bivec-top-btn no-print";
      topBtn.setAttribute("aria-label", isEn ? "Back to top" : "Volver arriba");
      topBtn.setAttribute("title", isEn ? "Back to top" : "Volver arriba");
      topBtn.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      document.body.appendChild(topBtn);
    }
    var syncTop = function () {
      var inQuiz = document.body.classList.contains("quiz-mode");
      topBtn.classList.toggle("show", !inQuiz && window.scrollY > 420);
    };
    window.addEventListener("scroll", syncTop, { passive: true });
    syncTop();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initGlobalScrollTop);
  else initGlobalScrollTop();

  // Universal Zero-PII Country Auto-Detection via Cloudflare Edge (/api/geo)
  // Auto-selects visitor's country across all country dropdowns, or Global (INT / Otro país) if outside the 22 Hispanic jurisdictions.
  var _geoPromise = null;
  var ISO_TO_NAME = {
    AR: "Argentina", BO: "Bolivia", CL: "Chile", CO: "Colombia", CR: "Costa Rica",
    CU: "Cuba", DO: "República Dominicana", EC: "Ecuador", ES: "España", GT: "Guatemala",
    HN: "Honduras", MX: "México", NI: "Nicaragua", PA: "Panamá", PE: "Perú",
    PR: "Puerto Rico", PY: "Paraguay", SV: "El Salvador", US: "Estados Unidos",
    UY: "Uruguay", VE: "Venezuela"
  };
  window.BivecGeo = {
    resolve: function () {
      try {
        var saved = (localStorage.getItem("bivec:jurisdiction") || "").trim().toUpperCase();
        if (/^[A-Z]{2,3}$/.test(saved)) return Promise.resolve(saved);
        var cached = (sessionStorage.getItem("bivec:geo_iso") || "").trim().toUpperCase();
        if (cached) return Promise.resolve(cached === "NONE" ? null : cached);
      } catch (e) {}
      if (_geoPromise) return _geoPromise;
      _geoPromise = fetch("https://api.somosbivec.com/api/geo")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var iso = String(d && d.country_iso || "").trim().toUpperCase();
          var clean = /^[A-Z]{2}$/.test(iso) ? iso : null;
          try { sessionStorage.setItem("bivec:geo_iso", clean || "NONE"); } catch (e) {}
          return clean;
        })
        .catch(function () { return null; });
      return _geoPromise;
    },
    pickForSelect: function (sel, iso, fallbackVal) {
      if (!sel) return false;
      var opts = Array.prototype.slice.call(sel.options || []);
      if (iso) {
        var direct = opts.find(function (o) { return String(o.value || "").toUpperCase() === iso; });
        if (direct) { sel.value = direct.value; return true; }
        var nm = ISO_TO_NAME[iso];
        if (nm) {
          var byName = opts.find(function (o) { return String(o.value || "").toLowerCase() === nm.toLowerCase(); });
          if (byName) { sel.value = byName.value; return true; }
        }
      }
      if (fallbackVal != null) {
        var fb = opts.find(function (o) { return o.value === fallbackVal; });
        if (fb) { sel.value = fb.value; return true; }
      }
      return false;
    },
    hydrateSelect: function (sel, opts) {
      if (!sel) return;
      opts = opts || {};
      var touched = false;
      sel.addEventListener("change", function () {
        touched = true;
        var v = String(sel.value || "").trim().toUpperCase();
        if (/^[A-Z]{2,3}$/.test(v)) {
          try { localStorage.setItem("bivec:jurisdiction", v); } catch (e) {}
        }
      });
      if (opts.skipIfQuery) return;
      window.BivecGeo.resolve().then(function (iso) {
        if (touched) return;
        var prev = sel.value;
        var ok = window.BivecGeo.pickForSelect(sel, iso, opts.fallback || "INT");
        if (ok && sel.value !== prev && typeof opts.onUpdate === "function") opts.onUpdate(sel.value);
      });
    }
  };

})();
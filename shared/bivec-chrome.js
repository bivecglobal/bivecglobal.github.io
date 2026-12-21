/* BIVEC Open Lab — Single-Source Header, Mobile Drawer, Footer, Auth CTA & Back-Button Controller */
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

  // 1. Canonical Spanish Dropdowns, Mobile Drawer & Footer hydration (preserves /en/* untouched)
  if (!isEn) {
    var ddTests = document.getElementById("bvcDdTests");
    if (ddTests && !ddTests.querySelector('a[href="/orientacion-vocacional/"]')) {
      var firstCol = ddTests.querySelector(".bvc-dd-col");
      if (firstCol) {
        var vocA = document.createElement("a");
        vocA.className = "bvc-dd-a";
        vocA.href = "/orientacion-vocacional/";
        vocA.innerHTML = '<strong>Orientación vocacional (Holland)</strong><span>30 ítems gratis · 22 países (LATAM, España y EE. UU.) · Word con gráficos</span>';
        var catLink = firstCol.querySelector('a[href="/evaluacion/"]');
        if (catLink && catLink.nextSibling) firstCol.insertBefore(vocA, catLink.nextSibling);
        else firstCol.appendChild(vocA);
      }
      var colsT = ddTests.querySelectorAll(".bvc-dd-col");
      if (colsT.length >= 2 && !colsT[1].querySelector('a[href="/orientacion-vocacional/test-de-holland-pdf-excel/"]')) {
        var vocManA = document.createElement("a");
        vocManA.className = "bvc-dd-a";
        vocManA.href = "/orientacion-vocacional/test-de-holland-pdf-excel/";
        vocManA.innerHTML = '<strong>Manual y Excel Vocacional</strong><span>PDF A4, Excel sin macros, Word y SPSS</span>';
        var manLbl = colsT[1].querySelector(".bvc-dd-label");
        if (manLbl && manLbl.nextSibling) colsT[1].insertBefore(vocManA, manLbl.nextSibling);
        else colsT[1].appendChild(vocManA);
      }
    }

    var ddTools = document.getElementById("bvcDdTools");
    if (ddTools) {
      ddTools.className = "bvc-dd bvc-dd-wide";
      ddTools.innerHTML =
        '<div class="bvc-dd-col">'
        + '<div class="bvc-dd-label">Calculadoras APA 7 gratis</div>'
        + '<a class="bvc-dd-a" href="/herramientas/alfa-cronbach-omega/"><strong>Alfa de Cronbach, Omega y KR-20</strong><span>Confiabilidad + detección de ítems inversos</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/tamano-muestral-tesis/"><strong>Tamaño muestral (Cochran)</strong><span>Población finita/infinita + párrafo APA 7</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/v-de-aiken/"><strong>V de Aiken (IC 95 %)</strong><span>Validez por juicio de expertos + Word</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/prueba-normalidad-shapiro-wilk/"><strong>Normalidad (Shapiro-Wilk / K-S)</strong><span>Semáforo paramétrica vs. no paramétrica</span></a>'
        + '</div>'
        + '<div class="bvc-dd-col">'
        + '<div class="bvc-dd-label">Análisis, ética y verificación</div>'
        + '<a class="bvc-dd-a" href="/herramientas/contraste-hipotesis-apa7/"><strong>Contraste de hipótesis APA 7</strong><span>Spearman, Pearson, Chi², Mann-Whitney, Wilcoxon</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/generador-baremos-percentiles/"><strong>Generador de baremos y percentiles</strong><span>Terciles, estanones, puntos T y tabla Word</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/consentimiento-informado-tesis/"><strong>Consentimiento informado (22 países)</strong><span>Editable .docx y PDF según normativa local</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/calculadora-rci-cambio-clinico/"><strong>Cambio clínico fiable (RCI / ICF)</strong><span>Seguimiento T1 → T2 en consulta clínica</span></a>'
        + '<a class="bvc-dd-a" href="/herramientas/"><strong>Ver todas las herramientas →</strong><span>8 calculadoras + auditor Excel + verificador</span></a>'
        + '</div>';
    }

    var ddComm = document.getElementById("bvcDdComm");
    if (ddComm) {
      ddComm.innerHTML =
        '<a class="bvc-dd-a" href="/v/"><strong>Verificador de constancias (QR)</strong><span>Comprueba códigos de estudio y sellos 0 PII</span></a>'
        + '<a class="bvc-dd-a" href="/colaborar/"><strong>Auditar Excel y colaborar</strong><span>Valida tus bases y aporta a baremos abiertos</span></a>'
        + '<a class="bvc-dd-a" href="/impacto/"><strong>Impacto abierto</strong><span>Métricas en vivo y registro público de tesis</span></a>'
        + '<a class="bvc-dd-a" href="/permanencia/"><strong>Pacto de permanencia</strong><span>Zenodo, llave pública y preservación abierta</span></a>'
        + '<a class="bvc-dd-a" href="/nosotros/"><strong>Acerca de nosotros</strong><span>Equipo, gobernanza y contacto</span></a>'
        + '<a class="bvc-dd-a" href="/privacidad/"><strong>Privacidad y 0 PII</strong><span>Seguridad y marco legal en 22 jurisdicciones</span></a>';
    }

    var mobNav = document.querySelector("#bvcMobDrawer .bvc-mob-list");
    if (mobNav) {
      var chev = '<svg class="bvc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
      mobNav.innerHTML =
        '<details class="bvc-mob-acc"><summary>Tests ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/evaluacion/">Catálogo de tests</a>'
        + '<a class="bvc-mob-a" href="/orientacion-vocacional/">Orientación vocacional (Holland · gratis)</a>'
        + '<a class="bvc-mob-a" href="/big-five/">Big Five (Personalidad · BF-ES)</a>'
        + '<a class="bvc-mob-a" href="/phq-gad/">PHQ-9 y GAD-7 (Depresión y ansiedad)</a>'
        + '<a class="bvc-mob-a" href="/phq-9/">Solo PHQ-9 (Depresión)</a>'
        + '<a class="bvc-mob-a" href="/gad-7/">Solo GAD-7 (Ansiedad)</a>'
        + '</div></details>'
        + '<details class="bvc-mob-acc"><summary>Herramientas gratis ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/herramientas/">Ver las 8 calculadoras gratis</a>'
        + '<a class="bvc-mob-a" href="/herramientas/alfa-cronbach-omega/">Alfa de Cronbach, Omega y KR-20</a>'
        + '<a class="bvc-mob-a" href="/herramientas/tamano-muestral-tesis/">Tamaño muestral (Cochran)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/v-de-aiken/">V de Aiken (juicio de expertos)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/prueba-normalidad-shapiro-wilk/">Normalidad (Shapiro-Wilk / K-S)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/contraste-hipotesis-apa7/">Contraste de hipótesis APA 7</a>'
        + '<a class="bvc-mob-a" href="/herramientas/generador-baremos-percentiles/">Generador de baremos y percentiles</a>'
        + '<a class="bvc-mob-a" href="/herramientas/consentimiento-informado-tesis/">Consentimiento informado (22 países)</a>'
        + '<a class="bvc-mob-a" href="/herramientas/calculadora-rci-cambio-clinico/">Cambio clínico fiable (RCI)</a>'
        + '</div></details>'
        + '<a class="bvc-mob-a" href="/tesis/">Para tesis</a>'
        + '<a class="bvc-mob-a" href="/instituciones/#planes">Planes y precios</a>'
        + '<details class="bvc-mob-acc"><summary>Comunidad ' + chev + '</summary><div class="bvc-mob-acc-body">'
        + '<a class="bvc-mob-a" href="/v/">Verificador de constancias (QR)</a>'
        + '<a class="bvc-mob-a" href="/colaborar/">Auditar Excel y colaborar</a>'
        + '<a class="bvc-mob-a" href="/impacto/">Impacto abierto</a>'
        + '<a class="bvc-mob-a" href="/permanencia/">Pacto de permanencia</a>'
        + '<a class="bvc-mob-a" href="/nosotros/">Acerca de nosotros</a>'
        + '<a class="bvc-mob-a" href="/privacidad/">Privacidad</a>'
        + '</div></details>';
    }

    // Ensure footer includes /orientacion-vocacional/, /v/ and /permanencia/ on every Spanish page
    var ftrCols = document.querySelectorAll("footer.bvc-ftr .bvc-ftr-col");
    if (ftrCols.length >= 1) {
      var testCol = ftrCols[0];
      if (testCol && !testCol.querySelector('a[href="/orientacion-vocacional/"]')) {
        var vocF = document.createElement("a");
        vocF.href = "/orientacion-vocacional/";
        vocF.textContent = "Orientación vocacional (Holland)";
        var catF = testCol.querySelector('a[href="/evaluacion/"]');
        if (catF && catF.nextSibling) testCol.insertBefore(vocF, catF.nextSibling);
        else testCol.appendChild(vocF);
      }
    }
    if (ftrCols.length >= 3) {
      var platCol = ftrCols.length >= 4 ? ftrCols[2] : ftrCols[1];
      if (platCol && !platCol.querySelector('a[href="/v/"]')) {
        var va = document.createElement("a");
        va.href = "/v/";
        va.textContent = "Verificador de constancias";
        platCol.appendChild(va);
      }
      var labCol = ftrCols[ftrCols.length - 1];
      if (labCol && !labCol.querySelector('a[href="/permanencia/"]')) {
        var pa = document.createElement("a");
        pa.href = "/permanencia/";
        pa.textContent = "Pacto de permanencia";
        var privA = labCol.querySelector('a[href="/privacidad/"]');
        if (privA && privA.nextSibling) labCol.insertBefore(pa, privA.nextSibling);
        else labCol.appendChild(pa);
      }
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

  // 2. Sync Account CTA (respecting ES / EN + live cross-tab logout)
  var USER_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
  function syncAuthCta() {
    try {
      var signed = Boolean(localStorage.getItem("bivec:session"));
      var b = document.getElementById("navAccountBtn");
      if (b) {
        if (signed) {
          b.classList.add("signed");
          b.innerHTML = USER_SVG + "<span>" + (isEn ? "My account" : "Mi cuenta") + "</span>";
        } else {
          b.classList.remove("signed");
          b.textContent = isEn ? "Portal" : "Iniciar sesión";
        }
      }
      var mb = document.getElementById("bvcMobAcctBtn");
      if (mb) mb.textContent = signed ? (isEn ? "My account" : "Ir a Mi cuenta") : (isEn ? "Sign in" : "Iniciar sesión");
    } catch (e) {}
  }
  syncAuthCta();
  window.addEventListener("storage", function (ev) {
    if (!ev || ev.key === "bivec:session" || ev.key === null) syncAuthCta();
  });

  // 3. Desktop accessible dropdowns (hover on pointer:fine + click + keyboard)
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".bvc-nav-item[data-dd]"));
  var closeTimer = null;
  function closeAllDd(except) {
    navItems.forEach(function (it) {
      if (it === except) return;
      it.classList.remove("is-open");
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
      var willOpen = !it.classList.contains("is-open");
      closeAllDd(willOpen ? it : null);
      it.classList.toggle("is-open", willOpen);
      tr.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    it.addEventListener("mouseenter", function () {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      closeAllDd(it);
      it.classList.add("is-open");
      tr.setAttribute("aria-expanded", "true");
    });
    it.addEventListener("mouseleave", function () {
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      closeTimer = setTimeout(function () {
        it.classList.remove("is-open");
        tr.setAttribute("aria-expanded", "false");
      }, 140);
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
      if (!drw.hidden) setOpen(false, true);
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
      if (link) setOpen(false, true);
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
    "Guia_Comparativa_Holland_vs_CHASIDE_BIVEC.pdf": "voc-chaside-guia-pdf"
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
    if (oc.indexOf("directDownload") >= 0 || a.getAttribute("data-bvc-tracked") === "1") return;
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || href.indexOf("javascript:") === 0) return;
    var fname = href.split("?")[0].split("#")[0].split("/").pop();
    if (fname && BVC_DL_FILE_MAP[fname]) {
      window.BivecTrackDownload(BVC_DL_FILE_MAP[fname]);
    }
  }, true);
})();

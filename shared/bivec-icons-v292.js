/*!
 * BIVEC Open Lab & Studio — Sistema de Identidad Vectorial v29.2 (MIT)
 * Retícula única 24x24 px · Trazo óptico constante 1.75 px · Cero emojis OS.
 * 1. Activa el isotipo geométrico .bvc-mark (26x26 px) en cada cabecera a.bvc-brand.
 * 2. Viste las 33 tarjetas de /herramientas/ con los 8 emblemas científicos de familia.
 * 3. Decora los 106+ botones de acción/exportación con máscaras CSS ::before inmunes a BivecCopy.
 * 4. Converge stroke-width a 1.75 px y reemplaza botones crudos ✕ por vectores limpios.
 */
(function (global) {
  "use strict";
  if (global.__bivecIconsV292) return;
  global.__bivecIconsV292 = true;

  var BRAND_MARK_SVG =
    '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true">' +
      '<rect width="32" height="32" rx="7" fill="#142B47"/>' +
      '<path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/>' +
      '<rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/>' +
    "</svg>";

  // Strict 24x24 grid · 1.75px continuous optical stroke
  var PATHS = {
    // 8 Scientific Family Emblems
    reliability: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    validity: '<path d="M12 2l8 4v6c0 5.2-3.4 9.8-8 11-4.6-1.2-8-5.8-8-11V6l8-4z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
    inference: '<path d="M3 19h18"/><path d="M4 19c3 0 4.5-12 8-12s5 12 8 12"/><line x1="12" y1="5" x2="12" y2="19" stroke-dasharray="2 2"/>',
    correlation: '<path d="M3 3v18h18"/><line x1="6" y1="17" x2="19" y2="5"/><circle cx="8" cy="14" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="16" cy="7" r="1.2" fill="currentColor" stroke="none"/>',
    norms: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 16v-4M11 16V8M15 16v-6M19 16v-2"/>',
    ethics: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 14.5l2 2 4-4"/>',
    biostats: '<path d="M3 3v18h18"/><path d="M6 15h4v-5h4V6h5"/>',
    sst: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h4"/><path d="M8 2v4M16 2v4"/>',

    // Action, UI & Clinical Vectors
    archive: '<path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"/><rect x="1" y="3" width="22" height="5" rx="1"/><path d="M10 12h4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="M21 16l-5-5L5 20"/>',
    vector: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="1.5"/>',
    docx: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8M8 17h5"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h6M12 12v6"/>',
    sheet: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16M15 10v10"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    quote: '<path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.2-4 5"/><path d="M20 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4.2-4 5"/>',
    paste: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    clean: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    sample: '<path d="M9 3h6M10 3v6l-4.8 8.3A2 2 0 0 0 6.9 20h10.2a2 2 0 0 0 1.7-2.7L14 9V3"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z"/><path d="M8 7h8M8 11h6"/>',
    chat: '<path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L4 21l1.5-4.5A8.5 8.5 0 1 1 21 12z"/>',
    bug: '<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M12 6V3M5 10h3M16 10h3M5 14h3M16 14h3M6 18l2-2M18 18l-2-2"/>',
    idea: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.1-2.5 3.6"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/>',
    clinicalAlert: '<polygon points="7.9 2 16.1 2 22 7.9 22 16.1 16.1 22 7.9 22 2 16.1 2 7.9 7.9 2"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.85" fill="currentColor" stroke="none"/>',
    sliders: '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="10" cy="18" r="2"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>'
  };

  function svgMarkup(name, size, cls) {
    var inner = PATHS[name] || PATHS.docx;
    var sz = size || 16;
    var c = cls ? ' class="' + cls + '"' : "";
    return '<svg' + c + ' width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }

  function svgDataUrl(name) {
    var inner = (PATHS[name] || PATHS.docx).replace(/currentColor/g, "#000");
    var raw = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>";
    return 'url("data:image/svg+xml,' + encodeURIComponent(raw) + '")';
  }

  function injectStyles() {
    if (document.getElementById("bvcIconsV292Style")) return;
    var maskIcons = ["archive", "image", "vector", "docx", "pdf", "sheet", "copy", "quote", "paste", "upload", "download", "clean", "sample", "check", "zoom"];
    var rules = [
      /* Active Brand Isotipo (.bvc-mark) */
      ".bvc-brand{display:inline-flex!important;align-items:center!important;gap:9px!important;}",
      ".bvc-mark{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;flex:0 0 26px;border-radius:6px;line-height:0;box-shadow:0 1px 2px rgba(20,43,71,.16);}",
      ".bvc-mark svg{width:26px;height:26px;display:block;}",

      /* Scientific Family Emblem inside /herramientas/ cards */
      ".bvc-fam-ico{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:0 0 30px;border-radius:8px;background:#EEF3F9;border:1px solid #CBD5E1;color:#142B47;transition:background .14s,border-color .14s,color .14s;}",
      ".bvc-fam-ico svg{width:17px;height:17px;display:block;}",
      ".tool-card:hover .bvc-fam-ico{background:#142B47;border-color:#142B47;color:#FFFFFF;}",
      ".tool-card .tool-top{display:flex;align-items:center;gap:8px;margin-bottom:.48rem;}",
      ".bvc-inline-ico{display:inline-flex;align-items:center;vertical-align:-0.18em;margin-right:5px;flex-shrink:0;}",

      /* Non-destructive CSS ::before vector mask icons (100% immune to BivecCopy textContent swaps) */
      "[data-bvc-ico]{display:inline-flex;align-items:center;justify-content:center;gap:6px;}",
      ".st-dl-menu button[data-bvc-ico]{display:flex!important;justify-content:flex-start!important;text-align:left!important;gap:8px!important;}",
      "[data-bvc-ico]::before{content:'';display:inline-block;width:15px;height:15px;flex:0 0 15px;background-color:currentColor;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain;}",
      "[data-bvc-ico][data-bvc-copied='1']::before{-webkit-mask-image:" + svgDataUrl("check") + "!important;mask-image:" + svgDataUrl("check") + "!important;}"
    ];
    for (var i = 0; i < maskIcons.length; i++) {
      var k = maskIcons[i];
      var u = svgDataUrl(k);
      rules.push("[data-bvc-ico='" + k + "']::before{-webkit-mask-image:" + u + ";mask-image:" + u + ";}");
    }
    var st = document.createElement("style");
    st.id = "bvcIconsV292Style";
    st.textContent = rules.join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function activateHeaderIsotipo() {
    var brands = document.querySelectorAll("a.bvc-brand");
    for (var i = 0; i < brands.length; i++) {
      var a = brands[i];
      if (a.querySelector(".bvc-mark")) continue;
      var span = document.createElement("span");
      span.className = "bvc-mark";
      span.setAttribute("aria-hidden", "true");
      span.innerHTML = BRAND_MARK_SVG;
      a.insertBefore(span, a.firstChild);
    }
  }

  function convergeChromeStrokes() {
    var svgs = document.querySelectorAll("header.bvc-hdr svg[stroke-width], .bvc-chev[stroke-width]");
    for (var i = 0; i < svgs.length; i++) {
      svgs[i].setAttribute("stroke-width", "1.75");
    }
  }

  function familyForCard(href, cat) {
    var h = (href || "").toLowerCase();
    if (/alfa-cronbach|kr20|ave-fiabilidad|kmo-bartlett/.test(h)) return "reliability";
    if (/v-de-aiken|lawshe|kappa/.test(h)) return "validity";
    if (/consentimiento|juicio-expertos/.test(h)) return "ethics";
    if (/limpiar-encuestas|normalidad|baremos|rci-cambio/.test(h)) return "norms";
    if (/spearman|regresion|tamano-efecto|conversor-tamano|potencia-estadistica|tamano-muestral|descriptivos/.test(h)) return "correlation";
    if (/t-de-student|anova|mann-whitney|wilcoxon|kruskal|chi-cuadrado|contraste-hipotesis/.test(h)) return "inference";
    if (/tabla-1|bioplot|roc|kaplan|bland-altman|iramuteq|machine-learning|studio/.test(h)) return "biostats";
    if (/nom-035|riesgo-psicosocial|ceal|fpsico|sst/.test(h) || cat === "sst") return "sst";
    if (cat === "validez") return "reliability";
    if (cat === "baremos") return "norms";
    if (cat === "inicio") return "ethics";
    return "inference";
  }

  function decorateToolCatalogCards() {
    var cards = document.querySelectorAll("a.tool-card");
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector(".bvc-fam-ico")) continue;
      var top = card.querySelector(".tool-top");
      if (!top) continue;
      var fam = familyForCard(card.getAttribute("href"), card.getAttribute("data-cat"));
      var badge = document.createElement("span");
      badge.className = "bvc-fam-ico";
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML = svgMarkup(fam, 17);
      top.insertBefore(badge, top.firstChild);
    }
  }

  function iconKindForButton(btn) {
    if (btn.id === "bvcCiteSelfBtn") return "quote";
    var txt = (btn.textContent || "").trim();
    if (!txt || btn.querySelector("svg")) return "";
    if (/pegar|paste|colar|coller|einfügen/i.test(txt)) return "paste";
    if (/(^|\s)(subir|cargar|upload|enviar|carregar|importer|hochladen)\b/i.test(txt)) return "upload";
    if (/cita\s+apa|citar\s+bivec|cite/i.test(txt)) return "quote";
    if (/\.zip\b|paquete|pacote|bundle|paket|kit\b/i.test(txt)) return "archive";
    if (/\b(png|tiff|jpg|jpeg)\b/i.test(txt)) return "image";
    if (/\bsvg\b/i.test(txt)) return "vector";
    if (/\bword\b|\.docx/i.test(txt)) return "docx";
    if (/\bpdf\b/i.test(txt)) return "pdf";
    if (/\b(excel|csv|tsv|xlsx|spss|\.sav|plantilla)\b/i.test(txt)) return "sheet";
    if (/copiar|copy|copier|kopieren/i.test(txt)) return "copy";
    if (/descargar|exportar|download|baixar|télécharger|herunterladen/i.test(txt)) return "download";
    if (/limpiar|borrar|clear|limpar|effacer|leeren/i.test(txt)) return "clean";
    if (/ejemplo|sample|demo|amostra|exemple|beispiel/i.test(txt)) return "sample";
    if (/zoom|ampliar|agrandir|vergrößern/i.test(txt)) return "zoom";
    return "";
  }

  function watchCopyState(btn) {
    if (btn.__bvcCopyWatched || typeof MutationObserver === "undefined") return;
    btn.__bvcCopyWatched = true;
    var obs = new MutationObserver(function () {
      var t = (btn.textContent || "").trim();
      var isCopied = /^✓|copiad|copied|copié|kopiert/i.test(t);
      if (isCopied) btn.setAttribute("data-bvc-copied", "1");
      else btn.removeAttribute("data-bvc-copied");
    });
    obs.observe(btn, { childList: true, characterData: true, subtree: true });
  }

  function decorateActionButtons(root) {
    var scope = root || document;
    var btns = scope.querySelectorAll(".bvf button, .btn-row button, .btn-row a.btn, .btn-row label.btn, .st-export-actions button, .st-dl-dd > summary, .st-dl-menu button, .bvc-st-bar button, .bvc-st-bar label.st-btn, .bvc-st-bar label.bvc-st-btn, .ml-svg-bar button, button.st-zoom-btn");
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (btn.getAttribute("data-bvc-ico") || btn.hasAttribute("data-bvf-pega") || btn.querySelector("svg")) continue;
      var kind = iconKindForButton(btn);
      if (!kind) continue;
      btn.setAttribute("data-bvc-ico", kind);
      // Clean raw leading/trailing keyboard arrows (↓, ⬇) on plain text nodes without touching nested <input type="file">
      for (var n = 0; n < btn.childNodes.length; n++) {
        var ch = btn.childNodes[n];
        if (ch.nodeType === 3 && /[↓⬇]/.test(ch.nodeValue || "")) {
          ch.nodeValue = ch.nodeValue.replace(/^\s*[↓⬇]\s*/, "").replace(/\s*[↓⬇]\s*$/, "");
        }
      }
      if (kind === "copy" || kind === "quote" || (btn.getAttribute("onclick") && /BivecCopy|copy/i.test(btn.getAttribute("onclick")))) {
        watchCopyState(btn);
      }
    }
  }

  function upgradeCloseGlyphs(root) {
    var scope = root || document;
    var closeBtns = scope.querySelectorAll("button.bvc-ops-x, button#stDismissGuideBtn, button.modal-close, button[aria-label='Cerrar'], button[aria-label='Close']");
    for (var i = 0; i < closeBtns.length; i++) {
      var b = closeBtns[i];
      if (b.querySelector("svg")) continue;
      var t = (b.textContent || "").trim();
      if (t === "✕" || t === "×" || t === "X") {
        b.innerHTML = svgMarkup("close", 15);
      }
    }
  }

  function runAll(root) {
    injectStyles();
    activateHeaderIsotipo();
    convergeChromeStrokes();
    decorateToolCatalogCards();
    decorateActionButtons(root);
    upgradeCloseGlyphs(root);
  }

  global.BivecIcons = {
    version: "29.2.0",
    svg: svgMarkup,
    dataUrl: svgDataUrl,
    refresh: runAll,
    BRAND_MARK_SVG: BRAND_MARK_SVG
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { runAll(document); });
    } else {
      runAll(document);
    }
    // Re-decorate buttons injected dynamically by Studio, ML Studio, or APA citation enhancer
    var moTimer = null;
    if (typeof MutationObserver !== "undefined" && document.documentElement) {
      var bodyObs = new MutationObserver(function () {
        if (moTimer) return;
        moTimer = setTimeout(function () {
          moTimer = null;
          decorateActionButtons(document);
          upgradeCloseGlyphs(document);
        }, 120);
      });
      bodyObs.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
})(typeof window !== "undefined" ? window : globalThis);

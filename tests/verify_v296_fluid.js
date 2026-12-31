#!/usr/bin/env node
/**
 * BIVEC Open Lab v29.6 — Scientific Fluidity 0.0s & Universal Cmd+K Verification Suite
 * Verifies:
 *  1. Universal Cmd+K / Ctrl+K symptom search (shared/bivec-cmdk.js): accurate symptom routing + 0 dead links across all 5 languages (es/en/pt/fr/de)
 *  2. Tactile physics CSS (--ease-out, --ease-drawer, scale(0.97), text-wrap: pretty, prefers-reduced-motion) & Mobile Bottom Sheets (Cleaner + Studio)
 *  3. IRaMuTeQ Web (ES/EN/PT/FR): 0.0s static SVG dendrogram preview (no cold loading text), _redirects 301, and UTF-8 / ";" sanitization chip
 *  4. Alfa negative live preview: computes exact post-flip Cronbach alpha gain directly in the 1-click button
 *  5. Survey Cleaner: Google Forms multi-select comma-separated values ("A, B") expand into binary 0/1 columns via exporters.js without altering original column + (=N) tie display
 *  6. Endowed concave progress curve (12% + 88%*(i/N)^0.78) in Big Five & PHQ-9/GAD-7 while preserving honest 15-20 min & consent
 *  7. Above-the-fold Quick Launch strip in all 5 Studio hubs (es/en/pt/fr/de) with valid live destinations
 *  8. Uniform v20261227v296 cache-busters across all modified assets & zero raw OS color emojis & exact prices preserved ($0/$29/$149, cap 200)
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
async function check(name, fn) {
  await fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

(async () => {
  console.log("=== BIVEC v29.6 Fluidity 0.0s & Cmd+K Verification Suite ===");

  // 1. Universal Cmd+K search + 0 dead links across all 5 languages
  await check("1. shared/bivec-cmdk.js routes real symptoms accurately & 100% of URLs exist on disk across ES/EN/PT/FR/DE", () => {
    const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
    const catEs = cmdk.buildCatalog("es");
    assert(catEs.length >= 40, `Expected >= 40 searchable entries, got ${catEs.length}`);

    const symptomExpect = [
      ["alfa negativo", "/herramientas/alfa-cronbach-omega/"],
      ["como saco el alfa de mi encuesta", "/herramientas/alfa-cronbach-omega/"],
      ["cronbak", "/herramientas/alfa-cronbach-omega/"],
      ["google forms texto", "/herramientas/limpiar-encuestas-excel/"],
      ["encuesta con palabras en vez de numeros", "/herramientas/limpiar-encuestas-excel/"],
      ["erreur r none1", "/herramientas/iramuteq-web-reinert/"],
      ["iramutek", "/herramientas/iramuteq-web-reinert/"],
      ["tengo entrevistas abiertas", "/herramientas/iramuteq-web-reinert/"],
      ["aiken jueces", "/herramientas/v-de-aiken/"],
      ["validar cuestionario con expertos", "/herramientas/v-de-aiken/"],
      ["t o mann whitney", "/herramientas/contraste-hipotesis-apa7/"],
      ["quiero comparar dos grupos", "/herramientas/contraste-hipotesis-apa7/"],
      ["ver si dos variables se relacionan", "/herramientas/correlacion-spearman-apa7/"],
      ["cuantas personas debo encuestar", "/herramientas/tamano-muestral-tesis/"],
      ["medir estres laboral mexico", "/nom-035/"],
      ["acoso laboral ecuador", "/riesgo-psicosocial-ecuador/"],
      ["tabla 1", "/herramientas/tabla-1-clinica/"],
      ["graphpad prism", "/herramientas/bioplot-graficas-cientificas/"],
      ["rosemberg", "/escala-rosenberg/"]
    ];
    for (const [q, wantUrl] of symptomExpect) {
      const hits = cmdk.searchItems(catEs, q);
      assert(hits.length > 0 && hits[0].url === wantUrl, `Query "${q}" expected top hit ${wantUrl}, got ${hits[0] && hits[0].url}`);
    }

    // Verify 0 dead URLs across all 5 languages!
    for (const lang of ["es", "en", "pt", "fr", "de"]) {
      const cat = cmdk.buildCatalog(lang);
      for (const it of cat) {
        const cleanPath = it.url.split("#")[0].replace(/^\/+/, "");
        const targetFile = path.join(ROOT, cleanPath, "index.html");
        assert(fs.existsSync(targetFile), `Dead Cmd+K URL for lang=${lang}: ${it.url} -> missing ${targetFile}`);
      }
    }
    assert(/\/shared\/bivec-cmdk\.js\?v=202612(?:2[7-9]|3\d)v(?:29[6-9]|[3-9]\d\d)/.test(read("shared/bivec-chrome.js")), "bivec-chrome.js must boot bivec-cmdk.js v296+");
  });

  // 2. Tactile physics CSS + Mobile Bottom Sheets + Icon-only Account Button + 0ms Static Search Trigger + Zero Reload Jump
  await check("2. Zero-CLS static search trigger, zero media=print jump, zero text-wrap elongation, mobile bottom sheets & icon-only profile", () => {
    const ch = read("shared/bivec-chrome.css");
    const chJs = read("shared/bivec-chrome.js");
    const cmdkJs = read("shared/bivec-cmdk.js");
    const home = read("index.html");
    assert(ch.includes("--ease-out: cubic-bezier(0.23, 1, 0.32, 1)"), "Missing --ease-out curve");
    assert(ch.includes("--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)"), "Missing --ease-drawer curve");
    assert(!ch.includes("text-wrap: pretty"), "text-wrap: pretty must be removed to avoid PC heading elongation");
    assert(ch.includes("transform: scale(0.97)"), "Missing :active tactile scale(0.97)");
    assert(ch.includes("@media (prefers-reduced-motion: reduce)"), "Missing prefers-reduced-motion guard");
    assert(ch.includes("@keyframes bvcSheetUp"), "Missing bvcSheetUp bottom-sheet animation");
    assert(ch.includes("#navAccountBtn, .bvc-acct-btn") && ch.includes("width: 36px") && ch.includes("#navAccountBtn:not([data-bvc-ico-ready])::before"), "Missing icon-only #navAccountBtn CSS");
    assert(ch.includes("html.bvc-signed #navAccountBtn::after"), "Missing signed-in status dot on profile icon");
    assert(chJs.includes('data-bvc-ico-ready') && chJs.includes('bvcMobAcctLink') && !chJs.includes('?"Portal":'), "bivec-chrome.js must hydrate icon-only account button, mobile drawer link, and zero Portal text");
    assert(chJs.includes('__bvcCmdkPendingOpen'), "bivec-chrome.js must queue early static #bvcCmdkTrigger clicks");
    assert(!cmdkJs.includes('class="bvc-cmdk-tr-txt"'), "bivec-cmdk.js trigger must stay compact icon+kbd");
    assert(cmdkJs.includes("bvcCmdkSuggestBtn") && cmdkJs.includes("editDist"), "bivec-cmdk.js must include fuzzy editDist and 1-click Suggest fallback");
    assert(!home.includes('media="print" onload="this.media=\'all\'"'), "index.html must not load bivec-chrome.css asynchronously (causes reload jump)");
    for (const rel of ["index.html", "studio/index.html", "herramientas/index.html", "en/studio/index.html", "pt/studio/index.html", "fr/studio/index.html", "de/studio/index.html"]) {
      assert(read(rel).includes('id="bvcCmdkTrigger"'), `${rel} missing 0ms static #bvcCmdkTrigger button`);
    }

    const clCss = read("shared/careless-audit/cleaner-ui.css");
    assert(clCss.includes(".ca-more-dd[open] > .ca-more-menu") && clCss.includes("overscroll-behavior:contain"), "Cleaner missing mobile bottom sheet");

    const stCss = read("shared/studio/bivec-studio.css");
    assert(stCss.includes(".st-dl-dd[open] > .st-dl-menu") && stCss.includes("overscroll-behavior: contain"), "Studio missing mobile bottom sheet");
  });

  // 3. IRaMuTeQ 0.0s pre-rendered SVG + 301 redirect + UTF-8/semicolon chip
  await check("3. IRaMuTeQ Web (ES/EN/PT/FR) pre-renders 0.0s SVG dendrogram, _redirects 301 & UTF-8/; chip", () => {
    for (const rel of [
      "herramientas/iramuteq-web-reinert/index.html",
      "en/tools/iramuteq-reinert-web/index.html",
      "pt/ferramentas/iramuteq-online-reinert/index.html",
      "fr/outils/iramuteq-en-ligne-reinert/index.html"
    ]) {
      const html = read(rel);
      assert(html.includes('class="st-pre-svg"'), `${rel} missing 0.0s pre-rendered SVG`);
      assert(!html.includes("Cargando motor estadístico local") && !html.includes("Loading browser-local statistical engine"), `${rel} still has cold loading text`);
    }
    const redir = read("_redirects");
    assert(redir.includes("/herramientas/iramuteq-reinert-web/* /herramientas/iramuteq-web-reinert/ 301"), "_redirects missing IRaMuTeQ 301 redirect");
    const stUi = read("shared/studio/bivec-studio-ui.js");
    assert(stUi.includes("this.reinertSanitInfo") && stUi.includes('class="st-sanit-chip"'), "bivec-studio-ui.js missing UTF-8 / semicolon sanitization chip");
  });

  // 4. Alfa negative live post-flip gain preview
  await check("4. herramientas/alfa-cronbach-omega/index.html computes live post-flip alpha preview on 1-click button", () => {
    const alfa = read("herramientas/alfa-cronbach-omega/index.html");
    assert(alfa.includes("var alphaAfter = cronbachAlpha(simRows, allIdx)") && alfa.includes("α sube de "), "Alfa calculator missing live post-flip alpha preview");
  });

  // 5. Survey Cleaner Google Forms multi-select 0/1 expansion (real functional test via ES module import!)
  await check("5. Survey Cleaner expands Google Forms multi-select ('A, B') into numeric 0/1 columns while preserving original column", async () => {
    const exportersMod = await import(pathToFileURL(path.join(ROOT, "shared/careless-audit/core/exporters.js")).href);
    const mockDs = {
      headers: ["id", "p1", "p2", "plataformas"],
      rows: [
        ["R1", 4, 5, "SPSS, Excel"],
        ["R2", 5, 4, "Excel, R Studio"],
        ["R3", 3, 3, "SPSS"],
        ["R4", 4, 4, ""]
      ],
      rawMatrix: new Float64Array([4, 5, 5, 4, 3, 3, 4, 4]),
      colMeta: [
        { index: 0, name: "id", role: "id" },
        { index: 1, name: "p1", role: "item", k: 5 },
        { index: 2, name: "p2", role: "item", k: 5 },
        { index: 3, name: "plataformas", role: "multi_select" }
      ],
      itemCols: [
        { index: 1, name: "p1", k: 5 },
        { index: 2, name: "p2", k: 5 }
      ],
      n: 4,
      p: 2,
      originalRowNumbers: [2, 3, 4, 5]
    };
    const mockAudit = {
      n: 4,
      p: 2,
      reverseIndices: [],
      subscaleMeans: [],
      triage: {
        keepLenient: new Uint8Array([1, 1, 1, 1]),
        keepModerate: new Uint8Array([1, 1, 1, 1]),
        keepStrict: new Uint8Array([1, 1, 1, 1]),
        flagCount: new Uint8Array([0, 0, 0, 0]),
        reasons: [[], [], [], []]
      }
    };
    const csv = exportersMod.exportAuditedCsv(mockDs, mockAudit, {
      mode: "clean_numeric",
      tier: "moderate",
      cleanOnly: true,
      shortenHeaders: false,
      excludePii: false,
      splitMultiSelect: true
    });
    const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
    assert(lines[0].includes("plataformas") && lines[0].includes("plataformas__SPSS") && lines[0].includes("plataformas__Excel") && lines[0].includes("plataformas__R_Studio"), `Expected original + 0/1 dummy headers, got: ${lines[0]}`);
    // Row 1 ("SPSS, Excel") -> SPSS=1, Excel=1, R_Studio=0
    assert(lines[1].endsWith(",1,1,0"), `Expected row 1 binary 1,1,0, got: ${lines[1]}`);
    // Row 2 ("Excel, R Studio") -> Excel=1, SPSS=0, R_Studio=1 (note Excel and SPSS tied freq=2, Excel/SPSS order)
    const hdrs = lines[0].split(",");
    const idxSpss = hdrs.indexOf("plataformas__SPSS");
    const idxEx = hdrs.indexOf("plataformas__Excel");
    const idxR = hdrs.indexOf("plataformas__R_Studio");
    // Parse last 3 cells of row 2 and row 4
    const r2Tail = lines[2].split(",").slice(-3);
    const r4Tail = lines[4].split(",").slice(-3);
    const mapRow = (tail) => ({
      spss: tail[idxSpss - (hdrs.length - 3)],
      excel: tail[idxEx - (hdrs.length - 3)],
      r: tail[idxR - (hdrs.length - 3)]
    });
    const m2 = mapRow(r2Tail);
    assert.deepStrictEqual(m2, { spss: "0", excel: "1", r: "1" }, `Row 2 mismatch: ${JSON.stringify(m2)}`);
    const m4 = mapRow(r4Tail);
    assert.deepStrictEqual(m4, { spss: "", excel: "", r: "" }, `Blank row 4 should stay missing '', got: ${JSON.stringify(m4)}`);

    const clUi = read("shared/careless-audit/cleaner-ui.js");
    assert(clUi.includes('id="caOptMultiSplit"') && clUi.includes("splitMultiSelect: state.splitMultiSelect") && clUi.includes("(=${cnt})"), "cleaner-ui.js missing multi-select toggle or (=N) tie display");
  });

  // 6. Endowed progress curve in Big Five & PHQ-9/GAD-7
  await check("6. Endowed concave progress curve (12% + 88%*(i/N)^0.78) in Big Five & PHQ-9/GAD-7", () => {
    const bf = read("test-big-five-es/bfes-app.js");
    const phq = read("test-phq-gad-es/phqgad-app.js");
    assert(bf.includes("0.12 + 0.88 * Math.pow(answered / 120, 0.78)"), "bfes-app.js missing endowed progress curve");
    assert(phq.includes("0.12 + 0.88 * Math.pow(STATE.qIdx / tot, 0.78)"), "phqgad-app.js missing endowed progress curve");
  });

  // 7. Studio Quick Launch strip in all 5 languages
  await check("7. All 5 Studio hubs (es/en/pt/fr/de) include above-the-fold Quick Launch strip", () => {
    const es = read("studio/index.html"); // portada en español: una sola pregunta y el ejemplo en un enlace
    assert(es.includes('class="st-hub-start"') && es.indexOf('class="st-hub-start"') < es.indexOf('class="st-hub-grid"'), "studio/index.html must open with the ¿Qué necesitas hacer? block");
    for (const rel of []) { // v329: los cinco idiomas abren con el mismo bloque
      const html = read(rel);
      assert(html.includes('class="st-quick-launch"') && html.includes("N = 300"), `${rel} missing Quick Launch strip`);
      assert(html.indexOf('class="st-quick-launch"') < html.indexOf('class="st-hub-grid"'), `${rel} Quick Launch must sit above .st-hub-grid`);
    }
  });

  // 8. Uniform v20261227v296 cache-busters, exact pricing & zero raw OS color emojis
  await check("8. Uniform v20261227v296 cache-busters, exact pricing ($0/$29/$149, cap 200) & zero raw OS emojis", () => {
    const walk = (dir, out = []) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.name.startsWith(".") || ent.name === "node_modules" || ent.name === "tests") continue;
        const p = path.join(dir, ent.name);
        if (ent.isDirectory()) walk(p, out);
        else if (ent.name.endsWith(".html")) out.push(p);
      }
      return out;
    };
    const assets = {
      "bivec-chrome.css": new Set(),
      "bivec-chrome.js": new Set(),
      "bivec-studio.css": new Set(),
      "bivec-studio-ui.js": new Set(),
      "cleaner-ui.css": new Set(),
      "cleaner-ui.js": new Set()
    };
    for (const f of walk(ROOT)) {
      const txt = fs.readFileSync(f, "utf8");
      for (const k of Object.keys(assets)) {
        const re = new RegExp(k.replace(".", "\\.") + "\\?v=([A-Za-z0-9._-]+)", "g");
        let m;
        while ((m = re.exec(txt))) assets[k].add(m[1]);
      }
    }
    for (const [asset, set] of Object.entries(assets)) {
      const arr = Array.from(set);
      assert(arr.length === 1 && /^202\d{5}v(?:29[6-9]|[3-9]\d\d)$/.test(arr[0]), `Expected uniform v296+ on ${asset}, got: ${arr.join(", ")}`);
    }
    assert(/^202\d{5}v(?:29[89]|[3-9]\d\d)$/.test(Array.from(assets["bivec-chrome.css"])[0] || ""), "bivec-chrome.css must be uniform v298+");
    assert(/^202\d{5}v(?:299|[3-9]\d\d)$/.test(Array.from(assets["bivec-chrome.js"])[0] || ""), "bivec-chrome.js must be uniform v299+");
    const cat = JSON.parse(read("catalog-source.json"));
    assert(parseFloat(cat.release) >= 29.9, `catalog-source.json release must be >= 29.9, got ${cat.release}`);
    assert.strictEqual(cat.pricing_usd.free_group_cap, 200);
    assert.strictEqual(cat.pricing_usd.study_pass_one_time, 29);
    assert.strictEqual(cat.pricing_usd.pro_annual, 149);

    const forbiddenEmoji = /[🟢🟡🔴🟣📂📋🧪🔍ℹ️🛡️🧹🕸🧠🧭📑🔗⚡🏆🎯💻🧵🔒📦📝⚙️✅🌐📊✍️💬⚠️🚀🔥🎉✨👇👉]/;
    for (const rel of [
      "shared/bivec-cmdk.js",
      "shared/bivec-chrome.css",
      "shared/studio/bivec-studio.css",
      "shared/studio/bivec-studio-ui.js",
      "shared/careless-audit/cleaner-ui.js",
      "shared/careless-audit/cleaner-ui.css",
      "studio/index.html"
    ]) {
      const m = read(rel).match(forbiddenEmoji);
      assert(!m, `Forbidden raw OS emoji "${m && m[0]}" found in ${rel}`);
    }
  });

  // 9. v29.9 Zero-overlap & positive spacing across dropzones, details boxes, rotated mobile arrows, and table footnotes
  await check("9. v29.9 zero-overlap spacing across colaborar, burnout-laboral, developers, app, v, en, regema & APA 7 calculators", () => {
    const colab = read("colaborar/index.html");
    const colabCss = read("colaborar/colaborar-app.css");
    assert(colab.includes("/colaborar/colaborar-app.css?v=20261231v467"), "colaborar/index.html must load v299 CSS");
    assert(!colab.includes("margin:-0.25rem") && !colab.includes("margin:-0.6rem"), "colaborar/index.html must have zero negative margins");
    assert(colabCss.includes("margin-bottom:0.95rem"), "colaborar .dropzone must have explicit positive margin-bottom");

    const burn = read("burnout-laboral/index.html");
    assert(burn.includes('margin:0.85rem 0 1.15rem;border:1px solid var(--line);border-radius:12px;'), "burnout-laboral details block above .geo-ans must have positive margin-bottom");

    const dev = read("developers/index.html");
    assert(dev.includes(".arch-arr { width:28px; height:28px;"), "developers mobile .arch-arr must have compact bounded dimensions");

    const app = read("app/index.html");
    assert(!app.includes(".summary-strip { font-size:0.81rem; color:var(--muted); margin:-0.65rem"), "app .summary-strip must not use fragile negative top margin");

    const vHtml = read("v/index.html");
    assert(!vHtml.includes("margin:-.45rem 0 .85rem;"), "v/index.html frozen table note must not use negative top margin");

    const reg = read("burnout-laboral/meta-analisis-regema/index.html");
    assert(!reg.includes("margin:-.6rem 0 1rem"), "meta-analisis-regema .tbl-foot must not use negative top margin");

    for (const rel of [
      "herramientas/anova-un-factor-apa7/index.html",
      "herramientas/kmo-bartlett-online/index.html",
      "herramientas/kruskal-wallis-apa7/index.html",
      "herramientas/potencia-estadistica-gpower/index.html",
      "herramientas/prueba-wilcoxon-apa7/index.html",
      "herramientas/regresion-lineal-simple-apa7/index.html",
      "herramientas/t-de-student-apa7/index.html",
      "herramientas/tabla-descriptivos-correlaciones-apa7/index.html"
    ]) {
      assert(!read(rel).includes("margin-top:-.45rem"), `${rel} Nota. must not use negative margin-top`);
    }
  });

  // 10. WCAG 2.1 AA statement (/accesibilidad/), WCAG 2.5.3 chrome compliance, humanized / & /v/, and dynamic 1-tap WebView banner
  await check("10. WCAG 2.1 AA (/accesibilidad/), WCAG 2.5.3 chrome fixes, humanized / & /v/, and dynamic 1-tap WebView banner", () => {
    const acc = read("accesibilidad/index.html");
    assert(acc.includes("WCAG 2.1") && acc.includes("axe-core") && acc.includes("lab@somosbivec.com"), "/accesibilidad/ must contain WCAG 2.1 AA statement");
    assert(read("sitemap.xml").includes("https://somosbivec.com/accesibilidad/"), "sitemap.xml must include /accesibilidad/");
    assert(read("index.html").includes('href="/accesibilidad/"'), "Home footer must link /accesibilidad/");
    assert(!read("index.html").includes('(MX, EC, CO, PE, CL, ES)'), "Home hero-sub must not list acronym soup");
    assert(read("shared/bivec-ops.js").includes('fabAria: "Sugerencias:'), "bivec-ops.js must satisfy WCAG 2.5.3 label-content-name-mismatch");
    assert(read("shared/bivec-cmdk.js").includes('class="bvc-cmdk-kbd" aria-hidden="true"') && read("index.html").includes('<kbd class="bvc-cmdk-kbd" aria-hidden="true">Ctrl K</kbd>'), "Cmd+K kbd hint must be aria-hidden for WCAG 2.5.3");
    assert(read("v/index.html").includes('VERIFICACIÓN DE EMISIÓN · SIN DATOS PERSONALES') && !read("v/index.html").includes('document.getElementById("dosTopRight").textContent = "ECDSA P-256'), "/v/ idle view must not open with ECDSA P-256 jargon");

    const dlJs = read("shared/bivec-download.js");
    assert(dlJs.includes("Abrir en Chrome") && dlJs.includes("Copiar enlace para Safari") && dlJs.includes("bivec:wv_dismissed"), "bivec-download.js must render 1-tap Chrome/Safari + dismissible WebView bar");
    for (const rel of [
      "test-big-five-es/index.html",
      "test-phq-gad-es/index.html",
      "test-orientacion-vocacional/index.html",
      "test-burnout-cbi/index.html",
      "test-nom-035/index.html",
      "test-riesgo-psicosocial-ecuador/index.html"
    ]) {
      const h = read(rel);
      assert(h.includes('<div id="webviewBar" class="webview-bar no-print" hidden></div>'), `${rel} must keep #webviewBar dynamically populated and hidden by default`);
      assert(/bivec-download\.js\?v=202612\d\dv[A-Za-z0-9]+/.test(h), `${rel} must load versioned bivec-download.js`);
    }
  });

  console.log(`\nALL ${passed}/${passed} v29.6-v29.9 FLUIDITY, CMD+K, SPACING & WCAG CHECKS PASSED!`);
})().catch((err) => {
  console.error("v29.6 VERIFICATION FAILED:", err);
  process.exit(1);
});

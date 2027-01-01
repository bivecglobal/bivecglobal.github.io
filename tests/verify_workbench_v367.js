#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log("  PASS:", name);
  } catch (e) {
    console.error("  FAIL:", name, "\n   ->", e.message);
    process.exitCode = 1;
  }
}

function listHtml(dir) {
  const out = [];
  if (!exists(dir)) return out;
  for (const d of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, d, "index.html");
    if (exists(rel)) out.push(rel);
  }
  return out.sort();
}

const esTools = listHtml("herramientas");
const i18nTools = [
  ...listHtml("en/tools"),
  ...listHtml("pt/ferramentas"),
  ...listHtml("fr/outils"),
  ...listHtml("de/tools"),
  "en/survey-data-cleaner/index.html",
  "pt/limpeza-dados-questionario/index.html",
].filter(exists);

check("1. Calm Workbench CSS & data-bvc-workbench=1 wired on all 41 ES + 126 i18n tools", () => {
  assert.strictEqual(esTools.length, 41, `Expected 41 ES tools, got ${esTools.length}`);
  assert.strictEqual(i18nTools.length, 126, `Expected 126 i18n tools, got ${i18nTools.length}`);
  assert(exists("shared/bivec-workbench.css"), "Missing shared/bivec-workbench.css");
  const wbCss = read("shared/bivec-workbench.css");
  assert(wbCss.includes('body[data-bvc-workbench="1"]'), "bivec-workbench.css missing workbench scope");
  assert(wbCss.includes("order: -10 !important"), "bivec-workbench.css missing Verdict-First flexbox ordering");
  assert(!wbCss.includes("#mobMenuBtn"), "v447: las calculadoras muestran el menú de arriba como el resto del sitio");
  for (const rel of [...esTools, ...i18nTools]) {
    const h = read(rel);
    assert(h.includes('data-bvc-workbench="1"'), `${rel} missing data-bvc-workbench="1"`);
    assert(h.includes('/shared/bivec-workbench.css?v=20261231v472'), `${rel} missing v367 bivec-workbench.css`);
    assert(!/<details\b[^>]*\bopen\b(?![^>]*(?:st-ctrl|ca-opts|ca-more|bvc-st-idioma))/.test(h), `${rel} still has open FAQ <details open>`);
  }
});

check("2. All 32 standalone ES calculators load bivec-smart-input.js, have clean next-strip, and 0 duplicate .bvc-autoria", () => {
  assert(exists("shared/bivec-smart-input.js"), "Missing shared/bivec-smart-input.js");
  const siJs = read("shared/bivec-smart-input.js");
  assert(siJs.includes("detectLikertText") && siJs.includes("convertLikertText") && siJs.includes("GROUP_SLUGS"), "bivec-smart-input.js missing Likert rescue or Long->Wide pivot");
  assert(siJs.includes("enhanceChiSquareQuickGrid") && siJs.includes("enhanceGPowerPresets") && siJs.includes("scrollToResultsMobile"), "bivec-smart-input.js missing mobile hybrids or auto-scroll");
  let calcCount = 0;
  for (const rel of esTools) {
    const h = read(rel);
    const isCleaner = h.includes("cleaner-ui.js");
    const isStudio = !isCleaner && /bivec-studio-(?:ui|ml|net)/.test(h);
    if (!isCleaner && !isStudio) {
      calcCount++;
      assert(h.includes("/shared/bivec-smart-input.js?v=20261229v367"), `${rel} missing bivec-smart-input.js`);
      assert(!h.includes('aria-label="Tests validados y suite gratuita de BIVEC Open Lab"'), `${rel} still has off-intent 4-test personality card dump`);
      assert(!(h.includes("bvc-fresh-meta") && h.includes('<div class="bvc-autoria">')), `${rel} still has duplicate author byline`);
    }
  }
  assert.strictEqual(calcCount, 32, `Expected 32 standalone ES calculators, got ${calcCount}`);
});

check("3. Mobile WhatsApp nags removed from bivec-chrome.js & cleaner-ui.js; Cleaner SEO folded in ES/EN/PT", () => {
  assert(!read("shared/bivec-chrome.js").includes("bvcMobPcTip"), "bivec-chrome.js still injects #bvcMobPcTip WhatsApp nag");
  assert(!read("shared/careless-audit/cleaner-ui.js").includes('<div class="ca-mob-bridge">'), "cleaner-ui.js still renders duplicate .ca-mob-bridge WhatsApp stack");
  assert(read("shared/bivec-movil.js").includes('getAttribute("data-bvc-workbench") === "1"'), "bivec-movil.js must protect workbench cards from sinCajas box stripping");
  for (const rel of ["herramientas/limpiar-encuestas-excel/index.html", "en/survey-data-cleaner/index.html", "pt/limpeza-dados-questionario/index.html"]) {
    const h = read(rel);
    assert(h.includes('<details class="wb-seo-fold">') && h.includes('<article class="ca-seo">'), `${rel} must fold .ca-seo inside .wb-seo-fold while preserving full SEO content`);
  }
});

check("4. Studio Core, ML & Psychometric Networks: honest demo banner, free primary CTA, Layer-1 verdicts, folded PhD controls, unified sessionStorage grid", () => {
  const stUi = read("shared/studio/bivec-studio-ui.js");
  assert(stUi.includes('class="wb-demo-pill"') && stUi.includes('id="stPrimaryFreeBtn"') && stUi.includes("BivecFinal.html(") && stUi.includes('id="stDlZipPro"'), "bivec-studio-ui.js missing demo pill or honest 3-tier export bar");

  const mlUi = read("shared/studio/bivec-studio-ml-ui.js");
  assert(mlUi.includes("Array.isArray(parsed.grid)") && mlUi.includes("grid, meta:"), "bivec-studio-ml-ui.js must read and write unified compact grid schema in sessionStorage");
  assert(mlUi.includes('id="mlDemoBanner"') && mlUi.includes('id="mlVerdictBox"') && mlUi.includes('id="mlAdvFold"'), "bivec-studio-ml-ui.js missing demo banner, Layer-1 verdict, or folded neural settings");

  const netUi = read("shared/studio/bivec-studio-net-ui.js");
  assert(!netUi.includes("state.selectedCols"), "bivec-studio-net-ui.js still has undefined state.selectedCols bug");
  assert(netUi.includes("tryRestoreSessionFile") && netUi.includes("saveUserFileToSession"), "bivec-studio-net-ui.js missing sessionStorage handoff");
  assert(netUi.includes('class="wb-demo-pill"') && netUi.includes('class="wb-verdict"') && netUi.includes('id="netAdvFold"'), "bivec-studio-net-ui.js missing demo pill, Layer-1 verdict, or folded EBICglasso settings");

  // Dead BivecStudioMLBoot removed from all 5 network pages + Limpiar added to ES Studio nav + studio JSON-LD item 8
  for (const rel of [
    "herramientas/psicometria-redes/index.html",
    "en/tools/psychometric-network-analysis/index.html",
    "pt/ferramentas/psicometria-redes/index.html",
    "fr/outils/psychometrie-reseaux/index.html",
    "de/tools/psychometrische-netzwerkanalyse/index.html",
  ]) {
    assert(!read(rel).includes("BivecStudioMLBoot"), `${rel} still contains dead BivecStudioMLBoot call`);
    assert(read(rel).includes("bivec-studio-net.js?v=20261228v302"), `${rel} must preserve bivec-studio-net.js?v=20261228v302`);
  }
  for (const rel of esTools) {
    const h = read(rel);
    if (h.includes('class="st-mod-nav"')) {
      const nav = (h.match(/<nav class="st-mod-nav"[\s\S]*?<\/nav>/) || [""])[0];
      assert(nav.includes('/herramientas/limpiar-encuestas-excel/'), `${rel} .st-mod-nav missing Limpiar link`);
    }
  }
  assert(read("studio/index.html").includes('"https://somosbivec.com/herramientas/psicometria-redes/"'), "studio/index.html JSON-LD ItemList missing position 8 psicometria-redes");
});

check("5. Zero raw OS color emojis in all v367 new/modified UI files & uniform v367 cache-busters", () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
  for (const rel of [
    "shared/bivec-workbench.css",
    "shared/bivec-smart-input.js",
    "shared/studio/bivec-studio-net-ui.js",
  ]) {
    const cleaned = read(rel).replace(/[✓✕]/g, "");
    const m = cleaned.match(emojiRe);
    assert(!m, `Forbidden raw emoji "${m && m[0]}" found in ${rel}`);
  }
  const assets = {
    "bivec-chrome.js": { set: new Set(), want: "20261231v472" },
    "bivec-movil.js": { set: new Set(), want: "20261231v472" },
    "bivec-studio-ui.js": { set: new Set(), want: "20261231v472" },
    "bivec-studio-ml-ui.js": { set: new Set(), want: "20261231v472" },
    "bivec-studio-net-ui.js": { set: new Set(), want: "20261231v472" },
    "cleaner-ui.js": { set: new Set(), want: "20261231v472" },
    "bivec-workbench.css": { set: new Set(), want: "20261231v472" },
    "bivec-smart-input.js": { set: new Set(), want: "20261229v367" },
  };
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === ".git" || ent.name === "node_modules" || ent.name === "tests") continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(html|js)$/.test(ent.name)) {
        const txt = fs.readFileSync(full, "utf8");
        for (const k of Object.keys(assets)) {
          const re = new RegExp("(?<!i18n/(?:en|pt|fr)/)" + k.replace(".", "\\.") + "\\?v=([A-Za-z0-9._-]+)", "g");
          let m;
          while ((m = re.exec(txt))) assets[k].set.add(m[1]);
        }
      }
    }
  })(ROOT);
  for (const [k, info] of Object.entries(assets)) {
    assert.strictEqual(info.set.size, 1, `Cache-buster drift on ${k}: ${Array.from(info.set).join(", ")}`);
    const got = Array.from(info.set)[0];
    assert.ok(got >= info.want, `${k} version regression: expected >= ${info.want}, got ${got}`);
  }
});

if (!process.exitCode) {
  console.log(`\nALL ${passed}/5 CHECKS PASSED: verify_workbench_v367`);
}

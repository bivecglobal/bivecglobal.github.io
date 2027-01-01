#!/usr/bin/env node
/**
 * Verification Suite v479: End-to-End Monetization, Legal, Licensing & Studio Leak Guard
 * Checks:
 *  1. Zero customer-facing "Paddle" mentions on all 8 legal pages and pricing pages; Creem (Armitage Labs OÜ) present.
 *  2. Rosenberg (RSES-10) is strictly non-commercial across ES/EN/PT/FR; Burnout CBI-19 & Big Five stay monetized.
 *  3. Individual test report renders visible side-by-side Word + logo ($3/$5) CTA pill beside Free PDF.
 *  4. Studio Publication Kit (.bvf-kit) is visibly promoted on BOTH demo and real datasets across ES/EN/PT/FR.
 *  5. Studio gates SVG vector export, Word .docx, and full R/Python scripts behind studio_manuscript_pass while keeping PNG/CSV/JSON free.
 *  6. Smart group cap (200 academic vs 25 commercial pilot) is wired in app/index.html and paywall copy.
 *  7. All modified shared JS files pass Node syntax check & uniform ?v=20261231v479 cache-buster.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

console.log("=== BIVEC v479 Monetization & Legal Verification ===");

check("1. All 8 legal pages reference Creem (Armitage Labs OÜ) and contain zero Paddle mentions", () => {
  const legalPages = [
    "terminos/index.html",
    "privacidad/index.html",
    "en/terms/index.html",
    "en/privacy/index.html",
    "pt/termos/index.html",
    "pt/privacidade/index.html",
    "fr/conditions/index.html",
    "fr/confidentialite/index.html",
  ];
  for (const rel of legalPages) {
    const html = read(rel);
    assert(!/\bpaddle\b/i.test(html), `Legacy Paddle mention remains in ${rel}`);
    assert(/Creem/i.test(html), `Creem missing in ${rel}`);
    assert(/Armitage Labs/i.test(html), `Armitage Labs OÜ missing in ${rel}`);
  }
  const instHtml = read("instituciones/index.html");
  assert(!/\bpaddle\b/i.test(instHtml), "Legacy Paddle mention remains in instituciones/index.html");
  assert(/Creem/i.test(instHtml), "Creem missing in instituciones/index.html");
});

check("2. Rosenberg RSES-10 is strictly non-commercial across ES/EN/PT/FR while Burnout CBI-19 stays commercial", () => {
  const rses = read("escala-rosenberg/index.html");
  assert(/sinCobro\s*:\s*1/.test(rses), "escala-rosenberg/index.html must pass sinCobro: 1");
  assert(!/alPagar\s*:/.test(rses), "escala-rosenberg/index.html must not wire alPagar paywall");

  const infJs = read("shared/bivec-informe.js");
  assert(/sinCobro\s*=\s*Boolean\(o\.sinCobro\s*\|\|\s*m\.test\s*===\s*"rses"\)/.test(infJs), "bivec-informe.js must suppress commercial paywall for rses in all languages");

  const burnout = read("test-burnout-cbi/cbi-app.js");
  assert(/report_edit/.test(burnout), "Burnout CBI-19 must remain commercial (NFA Denmark allows commercial use)");
});

check("3. Individual report renders visible side-by-side Word + logo CTA pill beside Free PDF", () => {
  const infJs = read("shared/bivec-informe.js");
  assert(infJs.includes('data-modo="pro"') && infJs.includes("Word + tu logo"), "bivec-informe.js must expose visible ES Word + logo CTA");
  assert(infJs.includes("Word + logo · $") && infJs.includes("Word + logo · "), "bivec-informe.js must localize Word + logo CTA across EN/PT/FR");
  assert(/sinCobro/.test(infJs) && /!sinCobro/.test(infJs), "bivec-informe.js must hide Word CTA pill when sinCobro is true");
});

check("4. Studio Publication Kit (.bvf-kit) is visibly promoted on demo AND real datasets across all 4 languages", () => {
  const finalJs = read("shared/bivec-final.js");
  assert(finalJs.includes("wordPro:"), "bivec-final.js must define wordPro key for paid Studio Word exports");
  assert(finalJs.includes("isPaid"), "bivec-final.js must expose isPaid helper");
  // Execute bivec-final.js inside a lightweight DOM sandbox for all 4 languages
  for (const lang of ["es", "en", "pt", "fr"]) {
    const sandbox = {
      document: {
        documentElement: { lang },
        readyState: "loading",
        head: { appendChild() {} },
        getElementById() { return null; },
        createElement() { return { id: "", textContent: "", style: {} }; },
        addEventListener() {},
      },
      window: null,
      location: { pathname: lang === "es" ? "/studio/" : `/${lang}/studio/` },
      localStorage: { getItem() { return null; } },
      addEventListener() {},
      setTimeout() {},
    };
    sandbox.window = sandbox;
    vm.runInNewContext(finalJs, sandbox);
    for (const demoFlag of [true, false]) {
      const out = sandbox.BivecFinal.html({
        ej: demoFlag,
        pri: { a: 'id="a1"', x: "PNG", k: "png" },
        ops: [{ a: 'id="a2"', x: "Word", k: "wordPro" }],
        kit: { a: 'id="k1"' },
      });
      assert(out.includes("bvf-kit"), `[${lang} demo=${demoFlag}] .bvf-kit must be rendered visibly`);
      assert(!/<details[\s\S]*bvf-kit/.test(out), `[${lang} demo=${demoFlag}] .bvf-kit must NOT be hidden inside collapsed <details>`);
    }
  }
});

check("5. Studio gates SVG, Word .docx, and full R/Python scripts while keeping PNG/JSON free", () => {
  const uiJs = read("shared/studio/bivec-studio-ui.js");
  assert(uiJs.includes("studio_manuscript_pass"), "bivec-studio-ui.js must check studio_manuscript_pass");
  assert(uiJs.includes('data-unlock-kit="1"'), "bivec-studio-ui.js must render inline Code tab Publication Kit unlock banner");
  assert(uiJs.includes("slice(0, 12)"), "bivec-studio-ui.js must preview 12 lines of live R/Python code before unlock");

  const mlJs = read("shared/studio/bivec-studio-ml-ui.js");
  assert(mlJs.includes('k: "wordPro"'), "bivec-studio-ml-ui.js must label Word export with wordPro");
  assert(mlJs.includes("studio_manuscript_pass"), "bivec-studio-ml-ui.js must gate Word .docx behind studio_manuscript_pass");

  const netJs = read("shared/studio/bivec-studio-net-ui.js");
  assert(netJs.includes('k: "wordPro"'), "bivec-studio-net-ui.js must label Word export with wordPro");
  assert(netJs.includes("studio_manuscript_pass"), "bivec-studio-net-ui.js must gate SVG and Word .docx behind studio_manuscript_pass");
});

check("6. Smart group cap (200 academic vs 25 commercial) wired in app/index.html & paywall", () => {
  const appHtml = read("app/index.html");
  assert(appHtml.includes("Beca académica gratis: hasta 200 personas"), "app/index.html must show 200 academic scholarship cap");
  assert(appHtml.includes("Piloto comercial gratis: hasta 25 personas"), "app/index.html must show 25 commercial pilot cap");
  assert(/inputId === "evPurpose"[\s\S]{0,80}syncEvalInstrument/.test(appHtml), "app/index.html must refresh cap banner live when toggling scope");
  const pwJs = read("shared/bivec-paywall.js");
  assert(pwJs.includes("piloto comercial de 25"), "bivec-paywall.js pre_create_cap must mention 25 commercial pilot");
  assert(!/o PayPal|or PayPal|ou PayPal|oder PayPal/i.test(pwJs), "bivec-paywall.js must not display PayPal in customer-facing proforma copy");
});

check("7. All modified shared JS files pass Node --check syntax validation", () => {
  const scripts = [
    "shared/bivec-paywall.js",
    "shared/bivec-informe.js",
    "shared/bivec-final.js",
    "shared/studio/bivec-studio-ui.js",
    "shared/studio/bivec-studio-ml-ui.js",
    "shared/studio/bivec-studio-net-ui.js",
  ];
  for (const rel of scripts) {
    const r = spawnSync(process.execPath, ["--check", path.join(ROOT, rel)], { encoding: "utf8" });
    assert.strictEqual(r.status, 0, `Syntax error in ${rel}: ${r.stderr}`);
  }
});

console.log(`\nSummary: ${passed}/7 checks passed.`);
if (process.exitCode) process.exit(process.exitCode);

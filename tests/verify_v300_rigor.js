#!/usr/bin/env node
/**
 * BIVEC Open Lab — v30.0 Clinical, Legal, Security & Rigor Verification Suite
 * Guards against regressions in LOINC codes, immediate Item 9 support,
 * admin email hygiene, HIPAA non-overclaiming, Big Five reference-values wording,
 * PHQ/GAD 5-country consistency, privacy disclosures, and mobile PDF button layout.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function walkFiles(dir, exts, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, exts, out);
    else if (exts.some(ext => ent.name.endsWith(ext))) out.push(full);
  }
  return out;
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${passed}. ${name}`);
}

check("LOINC codes for PHQ-9 (44261-6/44249-1), GAD-7 (70274-6/69737-5) and PHQ-8 (94328-2) are accurate", () => {
  const en = read("en/index.html");
  assert(en.includes("PHQ-9 total score <code>44261-6</code> / panel <code>44249-1</code>"), "en/index.html PHQ-9 LOINC must not be inverted");
  assert(en.includes("GAD-7 total score <code>70274-6</code> / panel <code>69737-5</code>"), "en/index.html GAD-7 LOINC must not be inverted");
  assert(en.includes("PHQ-8 total score <code>94328-2</code>"), "en/index.html 94328-2 must be labeled PHQ-8");

  const pg = read("phq-gad/index.html");
  assert(pg.includes("puntaje total PHQ-9 <code>44261-6</code> / panel <code>44249-1</code>"), "phq-gad/index.html PHQ-9 LOINC must not be inverted");
  assert(pg.includes("puntaje total GAD-7 <code>70274-6</code> / panel <code>69737-5</code>"), "phq-gad/index.html GAD-7 LOINC must not be inverted");
  assert(pg.includes("puntaje total PHQ-8 <code>94328-2</code>"), "phq-gad/index.html 94328-2 must be labeled PHQ-8");

  const cal = read("phq-gad/calificar-excel-spss-r/index.html");
  assert(cal.includes('"codeValue": "44249-1"') && cal.includes('"codeValue": "69737-5"') && cal.includes("PHQ-8"), "phq-gad/calificar JSON-LD must map PHQ-9, GAD-7, and PHQ-8");
});

check("Homepage does not attach the PHQ sample size to Big Five", () => {
  const home = read("index.html");
  assert(!home.includes("<span>N = 275.908 · Baremos en español</span>"), "Old N = 275.908 Big Five hero pill must not exist");
});

check("PHQ Item 9 shows immediate non-blocking crisis support without third-party confidentiality promise", () => {
  const html = read("test-phq-gad-es/index.html");
  const js = read("test-phq-gad-es/phqgad-app.js");
  assert(html.includes('id="quizCrisisCard"'), "test-phq-gad-es/index.html must include #quizCrisisCard");
  assert(html.includes('id="finishCrisisCard"'), "test-phq-gad-es/index.html must include #finishCrisisCard");
  assert(!/confidencialidad/i.test(html), "Crisis copy must not promise confidentiality for third-party hotlines");
  assert(html.includes("puedes hablar gratis ahora con una persona preparada para escucharte."), "Approved Item 9 support copy must be present");
  assert(js.includes("function syncImmediateItem9Help()") && js.includes('if (q.code === "PHQ9")'), "phqgad-app.js must trigger immediate Item 9 support on PHQ9 answer");
});

check("Typo admin email alex.imab95@gmail.com removed & /api/ops/* has origin + rate-limit guards", () => {
  const ops = read("functions/api/ops/[[path]].js");
  const app = read("app/index.html");
  assert(!ops.includes("alex.imab95@gmail.com"), "functions/api/ops/[[path]].js must not include typo admin email");
  assert(!app.includes("alex.imab95@gmail.com"), "app/index.html must not include typo admin email");
  assert(ops.includes("checkRateLimit") && ops.includes("isAllowedOrigin") && ops.includes("MAX_BODY_BYTES"), "ops API must enforce rate limits, origin check, and payload cap");
});

check("PHQ mobile report bar gives full width to Descargar PDF (2 págs.) at <= 640px", () => {
  const css = read("test-phq-gad-es/phqgad-app.css");
  assert(/\.panel-actions\.rep-bar \.btn-primary-act\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/.test(css), "PHQ mobile .rep-bar .btn-primary-act must span full width (grid-column: 1 / -1)");
});

check("Zero HIPAA compliance/safe overclaims across HTML & shared JS", () => {
  const allowed = new Set([
    path.join(ROOT, "shared/bivec-consent-legal.js"),
    path.join(ROOT, "en/index.html"),
    path.join(ROOT, "privacidad/index.html"),
    path.join(ROOT, "instituciones/index.html"),
    path.join(ROOT, "phq-gad/index.html")
  ]);
  for (const f of [...walkFiles(ROOT, [".html"]), ...walkFiles(path.join(ROOT, "shared"), [".js"])]) {
    if (allowed.has(f)) continue;
    const txt = fs.readFileSync(f, "utf8");
    assert(!/\bHIPAA\b/i.test(txt), `Unexpected HIPAA claim in ${path.relative(ROOT, f)}`);
  }
  const priv = read("privacidad/index.html");
  assert(priv.includes("sin certificación HIPAA ni acuerdos BAA"), "privacidad/index.html must clarify no HIPAA certification/BAA");
});

check("Licenses, 5-country PHQ/GAD count, Big Five reference values, and privacy disclosures are aligned", () => {
  const home = read("index.html");
  assert(home.includes("instrumentos de uso libre (bajo las condiciones de cada licencia original)"), "Footer must use accurate free-use license wording");
  for (const rel of ["index.html", "phq-gad/index.html", "phq-9/pdf/index.html", "tesis/index.html", "test-phq-gad-es/index.html", "test-phq-gad-es/recursos.html"]) {
    assert(!/4 pa[ií]ses/i.test(read(rel)), `${rel} must not contain stale '4 países' PHQ/GAD reference`);
  }
  const bf = read("test-big-five-es/bfes-app.js");
  assert(bf.includes("Valores de referencia:") && bf.includes("muestra en línea de conveniencia"), "Big Five report must label N=2.518 as convenience reference values");
  const priv = read("privacidad/index.html");
  assert(priv.includes("/api/ops/telemetry") && priv.includes("/api/ops/feedback") && priv.includes("errores de JavaScript"), "privacidad/index.html must disclose telemetry, JS error reports, and feedback email");
});

check("Zero ?v= cache-buster drift across all CSS and JS assets site-wide", () => {
  const versions = new Map();
  for (const f of walkFiles(ROOT, [".html"])) {
    const txt = fs.readFileSync(f, "utf8");
    const re = /((?:i18n\/(?:en|pt|fr)\/)?[a-zA-Z0-9._-]+\.(?:js|css))\?v=([a-zA-Z0-9._-]+)/g;
    let m;
    while ((m = re.exec(txt))) {
      if (!versions.has(m[1])) versions.set(m[1], new Set());
      versions.get(m[1]).add(m[2]);
    }
  }
  for (const [asset, set] of versions.entries()) {
    assert.strictEqual(set.size, 1, `Cache-buster drift on ${asset}: ${Array.from(set).join(", ")}`);
  }
});

check("10 main guides and /estandar/ render all sections open (no closed .bvc-sec-acc walls)", () => {
  for (const rel of [
    "big-five/index.html", "nom-035/index.html", "burnout-laboral/index.html",
    "orientacion-vocacional/index.html", "riesgo-psicosocial-ecuador/index.html",
    "phq-gad/index.html", "burnout-laboral/meta-analisis-regema/index.html",
    "phq-9/index.html", "tesis/index.html", "gad-7/index.html", "estandar/index.html"
  ]) {
    assert(!read(rel).includes('class="bvc-sec-acc"'), `${rel} must not fold main guide sections into .bvc-sec-acc`);
  }
});

check("Zero-PII funnel telemetry (test_start/complete/result_viewed/export_download) & founder self-exclusion wired on all test apps", () => {
  const ops = read("shared/bivec-ops.js");
  assert(ops.includes("isTelemetryIgnored") && ops.includes("bivec:ignore_telemetry"), "bivec-ops.js must support founder self-exclusion");
  for (const ev of ["test_start", "test_complete", "result_viewed", "export_download"]) {
    assert(ops.includes(`"${ev}"`), `bivec-ops.js must track ${ev}`);
  }
  for (const rel of [
    "test-big-five-es/index.html", "test-phq-gad-es/index.html",
    "test-orientacion-vocacional/index.html", "test-burnout-cbi/index.html",
    "test-nom-035/index.html", "test-riesgo-psicosocial-ecuador/index.html"
  ]) {
    assert(read(rel).includes("bivec-ops.js"), `${rel} must load shared/bivec-ops.js`);
  }
});

check("ML Studio a11y (contrast + 24px touch target) and zero Carpeta Oficial overclaims", () => {
  const mlCss = read("shared/studio/bivec-studio-ml.css");
  const rmBlock = (mlCss.match(/\.ml-layer-rm\s*\{[^}]+\}/) || [""])[0];
  const rmW = Number((rmBlock.match(/min-width:\s*(\d+)px/) || [])[1] || 0);
  const rmH = Number((rmBlock.match(/min-height:\s*(\d+)px/) || [])[1] || 0);
  assert(rmW >= 24 && rmH >= 24, `ML layer remove button must be >= 24x24px (got ${rmW}x${rmH})`);
  assert(!mlCss.includes("color: #64748B;"), "ML Studio CSS must not use low-contrast #64748B text");
  for (const f of walkFiles(ROOT, [".html"])) {
    const body = fs.readFileSync(f, "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    assert(!/Carpeta Oficial/i.test(body), `Unexpected 'Carpeta Oficial' overclaim in ${path.relative(ROOT, f)}`);
  }
});

console.log(`\nALL ${passed}/${passed} v30.0–v30.1 RIGOR, CLINICAL, A11Y & TELEMETRY CHECKS PASSED!`);

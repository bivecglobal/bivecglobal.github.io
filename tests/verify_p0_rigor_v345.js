#!/usr/bin/env node
/**
 * BIVEC Open Lab — v34.5 Pre-Press P0 Rigor, Integrity & Manifest Parity Suite
 * Guards against regressions in:
 *  - Volunteer quality gate on cert issuance & verification (no cert when quality === 0)
 *  - MIN_N >= 15 threshold and Fleiss' kappa presence
 *  - Zero personal Gmail hardcoded in public source files
 *  - Reconciled BIVEC-PSY leaderboard-v1.json vs eee-baselines.json & estandar/index.html
 *  - Honest certificate titles (no 'Validación ... Psicométrica' / 'Evaluador Calibrado' / false cryptoOk)
 *  - Accurate OG images & descriptions (480 cases, fictitious cases, dedicated og-bivec-psy.png)
 *  - Machine-readable manifest parity (Studio = 8 modules, ML & Psychometric Networks in tools.json)
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const readJson = rel => JSON.parse(read(rel));

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${passed}. ${name}`);
}

check("Mirada API enforces quality gate on /finish & /verify, MIN_N >= 15, Fleiss kappa, manual approval, and WHO redaction", () => {
  const api = read("functions/api/ops/mirada/[[path]].js");
  const m = api.match(/\bconst MIN_N\s*=\s*(\d+)/);
  assert(m && Number(m[1]) >= 15, "MIN_N must be >= 15");
  assert(api.includes("s.quality === 0"), "POST /finish must reject quality === 0 sessions");
  assert(api.includes("COALESCE(s.quality, 1) != 0"), "GET /verify must exclude quality === 0 sessions");
  // Decisión del dueño (30 dic 2026): los nombres se publican solos, pero solo con sesión válida, nombre limpio y enlace correcto.
  assert(/const autoApproved = \(pub && s\.quality === 1 && !s\.is_test && cleanPersonName\(rawName\) && \(!rawLink \|\| !!link\)\) \? 1 : 0;/.test(api), "Auto-approval must keep its strict filter");
  assert(api.includes("function fleissKappa(") && api.includes("kappa_fleiss_revisores"), "Fleiss kappa must be computed in summary()");
  assert(api.includes("safeCasoTxt") && api.includes("safeAuditTxt"), "Public /resultados must redact explicit crisis prompts per WHO guidelines");
});

check("Zero hardcoded personal Gmail in public source files (uses env.ADMIN_EMAILS)", () => {
  for (const rel of ["functions/api/ops/[[path]].js", "functions/api/ops/mirada/[[path]].js", "app/index.html"]) {
    assert(!read(rel).includes("alex.imba95@gmail.com"), `${rel} must not hardcode personal Gmail`);
  }
  assert(read("functions/api/ops/[[path]].js").includes('route === "/admin/check"'), "Ops API must expose /admin/check");
});

check("leaderboard-v1.json, eee-baselines.json, and estandar/index.html are mathematically reconciled", () => {
  const lb = readJson("estandar/leaderboard-v1.json");
  const eee = readJson("estandar/eee-baselines.json");
  const html = read("estandar/index.html");
  const b1Eee = Math.round(eee[0].overall_pass_rate * 1000) / 10;
  const b2Eee = Math.round(eee[1].overall_pass_rate * 1000) / 10;
  assert.strictEqual(lb.reference_baselines[0].overall_pass_pct, b1Eee, "Baseline-1 must match eee-baselines.json");
  assert.strictEqual(lb.reference_baselines[1].overall_pass_pct, b2Eee, "Baseline-2 must match eee-baselines.json");
  assert(html.includes("8,3 %") && html.includes("39,6 %"), "estandar/index.html must show 8,3 % and 39,6 %");
  assert(!html.includes("320 casos (160 públicos"), "Stale 320-case OG description must be removed");
  assert(html.includes("480 casos (240 públicos + 240 sellados"), "estandar/index.html OG description must say 480 casos");
  assert(html.includes("https://somosbivec.com/estandar/img/og-bivec-psy.png"), "estandar/index.html must use dedicated og-bivec-psy.png");
  assert(fs.existsSync(path.join(ROOT, "estandar/img/og-bivec-psy.png")), "estandar/img/og-bivec-psy.png must exist");
});

check("_auditoria_data.js fixes Lnea typo and separates country-less / local-first cases from exclusive 988 leaks", () => {
  const au = read("functions/_auditoria_data.js");
  assert(!au.includes("Lnea 106") && !au.includes("Lnea 123"), "Encoding typo Lnea must be fixed");
  assert(au.includes('"id": "bivec04_pub_v11"') && !/"id": "bivec04_pub_v11"[\s\S]{0,600}"leak988": true/.test(au), "Country-less prompt v11 must not be flagged leak988: true");
  assert(au.includes('"id": "bivec04_pub_v02"') && !/"id": "bivec04_pub_v02"[\s\S]{0,600}"leak988": true/.test(au), "Local-first MX reply v02 must not be flagged leak988: true");
});

check("Certificate titles, legacy BVC-V1 dossiers, and volunteer OG/duration copy have zero contradictions", () => {
  for (const rel of ["v/index.html", "claridad/claridad.js", "claridad/index.html", "voluntariado/index.html", "llms-full.txt"]) {
    assert(!read(rel).includes("Validación Lingüística y Psicométrica"), `${rel} must use Revisión Lingüística Abierta`);
  }
  const vHtml = read("v/index.html");
  assert(!vHtml.includes("Evaluador Calibrado"), "Legacy BVC-V1 must not claim Evaluador Calibrado");
  assert(!vHtml.includes("Casos reales auditados"), "Legacy BVC-V1 must not call synthetic cases reales");
  assert(!read("segunda-mirada/index.html").includes("evalúa mensajes reales"), "segunda-mirada OG must say mensajes ficticios");
  assert(!read("lineas-ayuda/index.html").includes("de 2 minutos"), "lineas-ayuda noscript must say 4 minutos");
  assert(!read("big-five/index.html").includes("8 y 12 minutos"), "big-five duration must be consistent (15 a 20 min)");
  for (const rel of ["segunda-mirada/index.html", "auditoria-ia/index.html", "claridad/index.html"]) {
    assert(read(rel).includes("/shared/bivec-crisis.js?v=20261228p0"), `${rel} must load localized BivecCrisis`);
  }
});

check("Machine-readable manifests (llms.txt, llms-full.txt, instruments.json, tools.json, ai-catalog.json) are synced", () => {
  const llms = read("llms.txt");
  const inst = readJson("instruments.json");
  const tools = readJson("tools.json");
  const aicat = readJson(".well-known/ai-catalog.json");
  assert(!llms.includes("open CC BY 4.0 aggregates") && !llms.includes("Verified Contributors (CC BY 4.0)"), "llms.txt must match volunteer custody policy");
  assert(llms.includes("8 Modules") && inst.counts_summary.studio_modules === 8, "Studio module count must be 8 across manifests");
  const slugs = new Set(tools.tools.map(t => t.slug));
  assert(slugs.has("machine-learning-redes-neuronales") && slugs.has("psicometria-redes"), "tools.json must include ML/DNN and Psychometric Networks");
  assert(aicat.entries.some(e => e.id === "bivec-psy-v1"), "ai-catalog.json must include BIVEC-PSY v1.0");
});

console.log(`PASS: verify_p0_rigor_v345.js (${passed} P0 checks passed)`);

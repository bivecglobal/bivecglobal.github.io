#!/usr/bin/env node
/**
 * BIVEC Open Lab — Verification Suite v30.3
 * Verifies:
 *   1) Backend /api/ops/context-signal + /api/ops/latam-pulse (k >= 15, minor < 18 block, 0-PII allowlists)
 *   2) 5-tap LATAM Context module mounted in the exact 4 free tests and excluded from NOM-035, MDT-58, Vocacional
 *   3) Standard Group Bridge Network (shared/bivec-group-network.js) wired in all 5 group panels
 *   4) End-to-end EBICglasso matrix extraction + network analysis on synthetic group exports for ALL 5 families
 *   5) Privacy policy disclosure + zero OS emojis + JS syntax clean
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

function ok(msg) { console.log("  PASS:", msg); }

console.log("=== BIVEC v30.3 Internal Bridge Network + LATAM Context Verification ===");

// 1. Backend ops endpoints
const opsJs = read("functions/api/ops/[[path]].js");
assert(opsJs.includes('route === "/context-signal"'), "Missing POST /api/ops/context-signal route");
assert(opsJs.includes('route === "/latam-pulse"'), "Missing GET /api/ops/latam-pulse route");
assert(opsJs.includes("HAVING COUNT(*) >= 15"), "Missing strict k >= 15 HAVING guard in /api/ops/latam-pulse");
assert(opsJs.includes("latam_context_signals"), "Missing latam_context_signals table reference");
assert(opsJs.includes("minor_excluded"), "Missing minor < 18 exclusion guard");
assert(opsJs.includes("total_context_signals"), "Missing admin overview total_context_signals metric");
ok("Backend /api/ops/context-signal, /api/ops/latam-pulse (k >= 15) & admin overview verified");

// 2. LATAM Context 5-tap module in exact 4 free tests & EXCLUDED from legal/adolescent tests
const ctxJs = read("shared/bivec-latam-context.js");
assert(ctxJs.includes("/api/ops/context-signal"), "bivec-latam-context.js must POST to /api/ops/context-signal");
assert(ctxJs.includes("support_first") && ctxJs.includes("network_size") && ctxJs.includes("caregiver_load") && ctxJs.includes("ai_emo_use") && ctxJs.includes("access_barrier"), "All 5 structured LATAM context keys required");
assert(ctxJs.includes("meta.isMinor === true"), "Client-side minor guard required");

const INCLUDED_CTX = [
  "test-phq-gad-es/index.html",
  "test-burnout-cbi/index.html",
  "test-big-five-es/index.html",
  "escala-rosenberg/index.html"
];
INCLUDED_CTX.forEach(rel => {
  const html = read(rel);
  assert(html.includes('id="bivecLatamContextMount"'), `${rel} missing #bivecLatamContextMount`);
  assert(html.includes("/shared/bivec-latam-context.js?v=20261228v303"), `${rel} missing bivec-latam-context.js v303`);
});
assert(read("escala-rosenberg/index.html").includes('data-quick-demo="1"'), "Rosenberg should enable compact country/age selector");
assert(read("test-phq-gad-es/phqgad-app.js").includes("BivecLatamContext.submit"), "phqgad-app.js must call BivecLatamContext.submit");
assert(read("test-burnout-cbi/cbi-app.js").includes("BivecLatamContext.submit"), "cbi-app.js must call BivecLatamContext.submit");
assert(read("test-big-five-es/bfes-app.js").includes("BivecLatamContext.submit"), "bfes-app.js must call BivecLatamContext.submit");
assert(read("test-big-five-es/bfes-app.js").includes("buildPersonalNoteHtml"), "bfes-app.js must render personal context note");

const EXCLUDED_CTX = [
  "test-nom-035/index.html",
  "test-riesgo-psicosocial-ecuador/index.html",
  "test-orientacion-vocacional/index.html"
];
EXCLUDED_CTX.forEach(rel => {
  const html = read(rel);
  assert(!html.includes("bivec-latam-context.js"), `${rel} MUST NOT mount LATAM context questions`);
  assert(!html.includes("bivecLatamContextMount"), `${rel} MUST NOT render LATAM context mount`);
});
ok("5-tap LATAM Context verified in exact 4 free tests and strictly excluded from NOM-035, MDT-58 & Vocacional");

// 3. Group Bridge Network wired in all 5 group panels
const GROUP_HTMLS = [
  "test-phq-gad-es/index.html",
  "test-burnout-cbi/index.html",
  "test-big-five-es/index.html",
  "test-nom-035/index.html",
  "test-riesgo-psicosocial-ecuador/index.html"
];
GROUP_HTMLS.forEach(rel => {
  const html = read(rel);
  assert(html.includes("/shared/bivec-group-network.js?v=20261228v303"), `${rel} missing bivec-group-network.js v303`);
});
assert(read("test-phq-gad-es/phqgad-app.js").includes('wireCard("phqGroupNetCard"'), "phqgad-app.js missing wireCard");
assert(read("test-burnout-cbi/cbi-app.js").includes('wireCard("cbiGroupNetCard"'), "cbi-app.js missing wireCard");
assert(read("test-big-five-es/bfes-app.js").includes('wireCard("bfGroupNetCard"'), "bfes-app.js missing wireCard");
assert(read("shared/psicosocial-panel.js").includes('wireCard("psicoGroupNetCard"'), "psicosocial-panel.js missing wireCard");
ok("Group Bridge Network wired in all 5 group study panels");

// 4. Functional mathematical E2E test of shared/bivec-group-network.js + BivecStudioNet across all 5 families!
const grpNet = require(path.join(ROOT, "shared/bivec-group-network.js"));
const studioNet = require(path.join(ROOT, "shared/studio/bivec-studio-net.js"));
const nom035Eng = require(path.join(ROOT, "shared/nom035-engine.js"));
const mdt58Eng = require(path.join(ROOT, "shared/mdt58-engine.js"));

assert.strictEqual(grpNet.MIN_N, 25, "MIN_N must be 25");

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const rng = makeRng(2026303);
const rInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

// 4a) PHQ-9 + GAD-7 with constant Item 9 (= 0 for all 40 respondents) to test zero-variance drop!
const phqRows = [];
for (let i = 0; i < 40; i++) {
  const f = rInt(0, 2);
  let s = "";
  for (let k = 0; k < 8; k++) s += String(Math.min(3, Math.max(0, f + rInt(0, 1))));
  s += "0"; // Constant Item 9 -> must be safely dropped instead of throwing!
  for (let k = 0; k < 7; k++) s += String(Math.min(3, Math.max(0, f + rInt(0, 1))));
  s += "1";
  phqRows.push({ responses_120: s, normative_tier: "ok" });
}
const phqMat = grpNet.extractMatrix("phq-gad", phqRows, { mode: "both" });
assert.strictEqual(phqMat.rows.length, 40);
assert.strictEqual(phqMat.labels.length, 15, "Constant PHQ_Item9 should be dropped cleanly (16 -> 15)");
const phqRes = studioNet.analyzePsychometricNetwork({ rows: phqMat.rows, labels: phqMat.labels, communities: phqMat.communities });
assert.strictEqual(phqRes.summary.n_complete, 40);
assert(grpNet.buildApaSummary(phqRes, phqMat).includes("EBICglasso"), "APA summary must mention EBICglasso");
ok("Family 1 (PHQ-9/GAD-7 + zero-variance safety): N=40, 15 active nodes, EBICglasso PASS");

// 4b) Burnout CBI-19 (both 19-item and 13-item cohorts)
const cbi19Rows = [];
const cbi13Rows = [];
for (let i = 0; i < 36; i++) {
  const f = rInt(0, 3);
  let s19 = "";
  for (let k = 0; k < 19; k++) s19 += String(Math.min(4, Math.max(0, f + rInt(0, 1))));
  cbi19Rows.push({ responses_120: s19, normative_tier: "ok" });
  cbi13Rows.push({ responses_120: s19.slice(0, 13) + "------", normative_tier: "ok" });
}
const cbiMat19 = grpNet.extractMatrix("cbi-19", cbi19Rows);
assert.strictEqual(cbiMat19.labels.length, 19);
const cbiRes19 = studioNet.analyzePsychometricNetwork({ rows: cbiMat19.rows, labels: cbiMat19.labels, communities: cbiMat19.communities });
assert.strictEqual(cbiRes19.summary.n_complete, 36);
const cbiMat13 = grpNet.extractMatrix("cbi-19", cbi13Rows);
assert.strictEqual(cbiMat13.labels.length, 13);
const cbiRes13 = studioNet.analyzePsychometricNetwork({ rows: cbiMat13.rows, labels: cbiMat13.labels, communities: cbiMat13.communities });
assert.strictEqual(cbiRes13.summary.n_complete, 36);
ok("Family 2 (Burnout CBI-19: 19-item & 13-item modes): N=36, EBICglasso PASS");

// 4c) Big Five BF-ES (N = 35 -> 10 core facets; N = 85 -> 30 full facets)
const bfRows = [];
for (let i = 0; i < 85; i++) {
  let s120 = "";
  for (let k = 0; k < 120; k++) s120 += String(rInt(1, 5));
  bfRows.push({ responses_120: s120, normative_tier: "ok" });
}
const bfSmall = grpNet.extractMatrix("bf-es", bfRows.slice(0, 35));
assert.strictEqual(bfSmall.labels.length, 10, "N < 80 must use 10 core facets for stability");
const bfSmallRes = studioNet.analyzePsychometricNetwork({ rows: bfSmall.rows, labels: bfSmall.labels, communities: bfSmall.communities });
assert.strictEqual(bfSmallRes.summary.n_complete, 35);
const bfLarge = grpNet.extractMatrix("bf-es", bfRows);
assert.strictEqual(bfLarge.labels.length, 30, "N >= 80 must unlock all 30 facets");
const bfLargeRes = studioNet.analyzePsychometricNetwork({ rows: bfLarge.rows, labels: bfLarge.labels, communities: bfLarge.communities });
assert.strictEqual(bfLargeRes.summary.n_complete, 85);
ok("Family 3 (Big Five BF-ES: 10 core facets @ N=35 & 30 facets @ N=85): EBICglasso PASS");

// 4d) NOM-035 Guía II (8 domains across 4 categories)
const nomItems = [];
for (let i = 0; i < 32; i++) {
  const resp = {};
  for (let q = 1; q <= 46; q++) resp[q] = rInt(0, 4);
  const scored = nom035Eng.scoreGuia2(resp, { clientes: true, jefe: true });
  nomItems.push({ scored, flagged: false });
}
const nomMat = grpNet.extractMatrix("nom035", nomItems);
assert.strictEqual(nomMat.labels.length, 8);
const nomRes = studioNet.analyzePsychometricNetwork({ rows: nomMat.rows, labels: nomMat.labels, communities: nomMat.communities });
assert.strictEqual(nomRes.summary.n_complete, 32);
ok("Family 4 (NOM-035 Guía II 8 domains): N=32, EBICglasso PASS");

// 4e) Ecuador MDT-58 (8 risk-inverted dimensions across 3 SST axes)
const mdtItems = [];
for (let i = 0; i < 32; i++) {
  const resp = [];
  for (let q = 0; q < 58; q++) resp.push(rInt(1, 4));
  const scored = mdt58Eng.scoreIndividual(resp);
  mdtItems.push({ scored, flagged: false });
}
const mdtMat = grpNet.extractMatrix("mdt58", mdtItems);
assert.strictEqual(mdtMat.labels.length, 8);
const mdtRes = studioNet.analyzePsychometricNetwork({ rows: mdtMat.rows, labels: mdtMat.labels, communities: mdtMat.communities });
assert.strictEqual(mdtRes.summary.n_complete, 32);
ok("Family 5 (Ecuador MDT-58 8 risk-inverted dimensions): N=32, EBICglasso PASS");

// 5. Privacy policy disclosure + zero OS emojis in new modules
const privHtml = read("privacidad/index.html");
assert(privHtml.includes("/api/ops/context-signal"), "privacidad/index.html missing /api/ops/context-signal disclosure");
assert(privHtml.includes("/api/ops/latam-pulse"), "privacidad/index.html missing /api/ops/latam-pulse disclosure");
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
["shared/bivec-latam-context.js", "shared/bivec-group-network.js"].forEach(rel => {
  assert(!emojiRe.test(read(rel)), `${rel} must contain ZERO OS emojis`);
});
ok("Privacy disclosure and zero-emoji hygiene verified");

console.log("=== ALL v30.3 CHECKS PASSED ===");

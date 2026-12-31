#!/usr/bin/env node
/**
 * BIVEC Open Lab — Security Hardening Regression Suite (v451)
 * Locks OWASP Top 10:2025 / OWASP API 2023 / OWASP LLM01 defenses across
 * Pages Functions, admin panel, and GitHub Actions CI.
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${passed}. ${name}`);
}

console.log("=== BIVEC Security Hardening Verification (v451) ===");

check("H1: mirada Workers AI enforces D1 global/IP daily caps, prompt-injection pre-filter, XML delimiter, and strict JSON parse", () => {
  const api = read("functions/api/ops/mirada/[[path]].js");
  assert(api.includes("AI_DAILY_GLOBAL_CAP") && api.includes("AI_DAILY_IP_CAP"), "Missing D1 AI quota constants");
  assert(api.includes("consumeD1Quota(db, `ai_global:${day}`") && api.includes("consumeD1Quota(db, `ai_ip:${day}:${ipHash}`"), "Missing D1 AI quota enforcement");
  assert(api.includes("hasPromptInjection") && api.includes("<frase_usuario>"), "Missing prompt injection pre-filter or XML data delimiter");
  assert(api.includes("function parseStrictVerdict(") && !api.includes('raw.match(/"v"\\s*:\\s*([012])/)'), "Must use strict JSON verdict parsing instead of regex extraction");
});

check("H2: mirada /finish enforces D1 daily cert cap and manual approval (autoApproved = 0)", () => {
  const api = read("functions/api/ops/mirada/[[path]].js");
  assert(api.includes("CERT_DAILY_IP_CAP") && api.includes("consumeD1Quota(db, `cert_ip:${day}:${ipH}`"), "Missing D1 per-IP daily certificate quota");
  assert(/const autoApproved = 0;/.test(api), "Unauthenticated /finish must not auto-publish public names/ORCID/LinkedIn");
});

check("L1/M4: functions/api/mi/logos.js enforces magic-byte validation, rate limits, and prod-only origins", () => {
  const logos = read("functions/api/mi/logos.js");
  assert(logos.includes("validImageMagic") && logos.includes("0x89") && logos.includes("0xFF") && logos.includes("0x57"), "Missing PNG/JPEG/WebP decoded magic-byte checks");
  assert(logos.includes("rateLimited(request"), "Missing rate limiter on /api/mi/logos");
  assert(logos.includes('reqHost === "localhost" || reqHost === "127.0.0.1"'), "localhost origin must only be permitted on local dev hosts");
});

check("M4: functions/api/ops/[[path]].js hardens PATCH /admin/feedback and prod-only origins", () => {
  const ops = read("functions/api/ops/[[path]].js");
  assert(ops.includes("PROD_ORIGINS") && ops.includes('reqHost === "localhost" || reqHost === "127.0.0.1"'), "ops API must gate localhost origins to local host");
  const idx = ops.indexOf('route === "/admin/feedback" && method === "PATCH"');
  assert(idx > 0, "Missing PATCH /admin/feedback route");
  const block = ops.slice(idx, idx + 700);
  assert(block.includes("isAllowedOrigin(request)"), "PATCH /admin/feedback must enforce isAllowedOrigin");
  assert(block.includes("readJsonCapped(request)") && !block.includes("request.json()"), "PATCH /admin/feedback must use readJsonCapped");
});

check("L5: segunda-mirada/panel/index.html sanitizes leading slashes in pg() to block // open redirects", () => {
  const panel = read("segunda-mirada/panel/index.html");
  assert(panel.includes('.replace(/^\\/+|\\/+$/g,"")'), "panel pg() must strip leading/trailing slashes to prevent protocol-relative URLs");
});

check("L2: .github/workflows/health-check.yml pins Actions to commit SHAs and declares read-only permissions", () => {
  const wf = read(".github/workflows/health-check.yml");
  assert(/permissions:\s*\n\s*contents:\s*read/.test(wf), "Workflow must declare explicit permissions: contents: read");
  assert(!/uses:\s*actions\/checkout@v4\b/.test(wf) && /actions\/checkout@[a-f0-9]{40}/.test(wf), "actions/checkout must be pinned to a full 40-char SHA");
  assert(!/uses:\s*actions\/setup-node@v4\b/.test(wf) && /actions\/setup-node@[a-f0-9]{40}/.test(wf), "actions/setup-node must be pinned to a full 40-char SHA");
});

console.log(`ALL ${passed}/${passed} security hardening checks PASSED.`);

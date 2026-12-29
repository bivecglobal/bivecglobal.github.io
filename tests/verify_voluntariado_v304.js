#!/usr/bin/env node
/**
 * Verification suite for v304 Open Volunteer & Calibration Infrastructure (/voluntariado/).
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

// 1. Files exist and contain zero OS emojis
const files = [
  "voluntariado/index.html",
  "voluntariado/voluntariado.css",
  "voluntariado/img/preguntas.svg",
  "segunda-mirada/index.html",
  "segunda-mirada/app.js",
  "segunda-mirada/resultados/index.html",
  "claridad/index.html",
  "claridad/claridad.js",
];
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
for (const f of files) {
  const txt = read(f);
  assert(txt.length > 500, `File too small: ${f}`);
  assert(!emojiRe.test(txt), `OS emoji found in ${f}`);
}

// 2. HTML structure & zero anti-cheat jargon exposed to users
const html = read("voluntariado/index.html");
assert(html.includes("https://somosbivec.com/voluntariado/"), "Canonical missing");
assert(html.includes('id="voluntariados"'), "Volunteer list missing");
assert(html.includes('href="/segunda-mirada/?de=voluntariado"'), "Start link #1 missing");
assert(html.includes('href="/claridad/?de=voluntariado"'), "Start link #2 (/claridad/) missing");
assert(read("segunda-mirada/app.js").includes('id="ok18"'), "Adult >=18 confirmation missing in segunda-mirada");
assert(read("claridad/claridad.js").includes('id="ok18"'), "Adult >=18 confirmation missing in claridad");
assert(read("claridad/claridad.js").includes('organizationId: "71159362"'), "BIVEC LinkedIn organizationId missing in claridad");
assert(!/SQI|trampas ocultas/i.test(html), "Must not expose internal anti-cheat jargon in UI");

// 3. Backend endpoints & security guardrails
const api = read("functions/api/ops/[[path]].js");
for (const route of ["/collab-beacon", "/collab-submit", "/volunteer-pulse", "/collab-verify", "/admin/collab-brief"]) {
  assert(api.includes(`route === "${route}"`), `Missing route ${route}`);
}
assert(api.includes("adult_confirmed !== true"), "Missing strict >=18 guard");
assert(api.includes("m1_ctrl_01") && api.includes("m2_ctrl_02") && api.includes("m3_ctrl_02"), "Missing server-side control validation");
assert(api.includes("cleanSessions >= 30"), "Missing empty-restaurant guard (show_totals >= 30)");
assert(api.includes("HAVING COUNT(*) >= 15"), "Missing k >= 15 guard");

const miradaApi = read("functions/api/ops/mirada/[[path]].js");
assert(miradaApi.includes("function normLink("), "Missing LinkedIn/ORCID URL normalizer");
assert(miradaApi.includes("CACHE_TTL"), "Missing isolate cache for /deck and /resultados");
assert(miradaApi.includes('route === "deck-claridad"'), "Missing /deck-claridad route");
assert(miradaApi.includes("BVC-CL-"), "Missing BVC-CL- certificate prefix");
assert(miradaApi.includes("v_aiken"), "Missing v_aiken metric in resultados");

// 4. Ecosystem wiring (/v/, /colaborar/, /estandar/, sitemap.xml)
const vHtml = read("v/index.html");
assert(vHtml.includes("/api/ops/mirada/verify?code="), "Missing /v/ live verification hook for BVC-SM");
assert(vHtml.includes("BVC-CL-"), "Missing /v/ live verification hook for BVC-CL");
assert(read("colaborar/index.html").includes('href="/voluntariado/"'), "Missing /colaborar/ tab link");
assert(read("estandar/index.html").includes("/api/ops/mirada/resultados"), "Missing /estandar/ live mirada results hook");
assert(read("sitemap.xml").includes("https://somosbivec.com/voluntariado/"), "Missing /voluntariado/ in sitemap.xml");
assert(read("sitemap.xml").includes("https://somosbivec.com/claridad/"), "Missing /claridad/ in sitemap.xml");
assert(read("sitemap.xml").includes("https://somosbivec.com/segunda-mirada/resultados/"), "Missing /segunda-mirada/resultados/ in sitemap.xml");

console.log("PASS: verify_voluntariado_v304.js (all assertions passed)");

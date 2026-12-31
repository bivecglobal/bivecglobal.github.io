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
  "voluntariado/img/elvira.svg",
  "voluntariado/img/mascaras.svg",
  "voluntariado/img/faro.svg",
  "segunda-mirada/index.html",
  "segunda-mirada/app.js",
  "segunda-mirada/resultados/index.html",
  "claridad/index.html",
  "claridad/claridad.js",
  "voluntariado/juego.css",
  "voluntariado/musica.js",
  "auditoria-ia/index.html",
  "auditoria-ia/auditoria-ia.js",
  "lineas-ayuda/index.html",
  "lineas-ayuda/lineas-ayuda.js",
  "functions/_auditoria_data.js",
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
assert(html.includes('href="/auditoria-ia/?de=voluntariado"'), "Start link #3 (/auditoria-ia/) missing");
assert(html.includes('href="/lineas-ayuda/?de=voluntariado"'), "Start link #4 (/lineas-ayuda/) missing");
for (const js of ["segunda-mirada/app.js", "claridad/claridad.js", "auditoria-ia/auditoria-ia.js", "lineas-ayuda/lineas-ayuda.js"]) {
  const src = read(js);
  assert(src.includes('id="ok18"'), `Adult >=18 confirmation missing in ${js}`);
  assert(src.includes('organizationId: "71159362"'), `BIVEC LinkedIn organizationId missing in ${js}`);
}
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
for (const r of ["deck-claridad", "deck-auditoria", "deck-lineas"]) {
  assert(miradaApi.includes(`route === "${r}"`), `Missing /${r} route`);
}
for (const pfx of ["BVC-SM-", "BVC-CL-", "BVC-AI-", "BVC-LN-"]) {
  assert(miradaApi.includes(pfx), `Missing certificate prefix ${pfx}`);
}
assert(miradaApi.includes("v_aiken"), "Missing v_aiken metric in resultados");

// 4. Ecosystem wiring (/v/, /colaborar/, /estandar/, sitemap.xml)
const vHtml = read("v/index.html");
assert(vHtml.includes("/api/ops/mirada/verify?code="), "Missing /v/ live verification hook for BVC-SM");
assert(vHtml.includes("BVC-(SM|CL|AI|LN)-"), "Missing /v/ live verification regex for all 4 prefixes");
assert(read("colaborar/index.html").includes('href="/voluntariado/"'), "Missing /colaborar/ tab link");
assert(read("estandar/index.html").includes("/api/ops/mirada/resultados"), "Missing /estandar/ live mirada results hook");
const sm = read("sitemap.xml");
for (const u of ["/voluntariado/", "/segunda-mirada/resultados/"]) {
  assert(sm.includes(`https://somosbivec.com${u}`), `Missing ${u} in sitemap.xml`);
}
for (const [f, u] of [["segunda-mirada/index.html", "/segunda-mirada/"], ["claridad/index.html", "/claridad/"], ["auditoria-ia/index.html", "/auditoria-ia/"], ["lineas-ayuda/index.html", "/lineas-ayuda/"]]) {
  assert(/name="robots"\s+content="noindex,\s*follow"/i.test(read(f)), `${f} must be noindex, follow`);
  assert(!sm.includes(`<loc>https://somosbivec.com${u}</loc>`), `Thin interactive game ${u} must not be in sitemap.xml`);
}

console.log("PASS: verify_voluntariado_v304.js (all 4 volunteer tracks passed)");

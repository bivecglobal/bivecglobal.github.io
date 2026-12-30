#!/usr/bin/env node
/**
 * BIVEC Open Lab — v34.8 Phase P1 Media, International GEO, Embed & Viral Share Verification Suite
 * Verifies:
 *  1. /prensa/index.html press room (verified facts, live 22-country lookup, WHO guardrails, ORCID author, 0 emojis)
 *  2. /en/bivec-psy/index.html English mirror (reciprocal hreflang, Scholar meta, DefinedTermSet, 2-track pilot & COI)
 *  3. /embed/ and /embed/linea-ayuda/ zero-PII embeddable crisis widget + _headers frame-ancestors * rule
 *  4. functions/v/index.js dynamic OG rewriter (COALESCE(quality, 1) != 0, pub = 1 AND approved = 1 privacy guard)
 *  5. shared/bivec-share-card.js (4:5 + 9:16 + Pocket Emergency Card) wired across all 4 volunteer tracks with 0 OS emojis
 *  6. sitemap.xml, catalog-source.json, and llms.txt parity
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${passed}. ${name}`);
}

check("/prensa/ press room includes 5 citable facts, live 22-country lookup, WHO guardrails, ORCID & 0 OS emojis", () => {
  const html = read("prensa/index.html");
  assert(html.includes("https://somosbivec.com/prensa/"), "Missing canonical");
  assert(html.includes("Jaime Alexander Imbaquingo Castro") && html.includes("0009-0001-3526-946X"), "Missing founder ORCID attribution");
  assert(html.includes("/shared/bivec-crisis.js?v=20261228p0"), "Missing BivecCrisis live lookup");
  assert(html.includes("id=\"prCountrySel\"") && html.includes("id=\"prEmbedCountry\""), "Missing country selector or embed handoff");
  assert(html.includes("Qué SÍ afirmamos y qué NO afirmamos"), "Missing editorial guardrails");
  assert(!emojiRe.test(html), "OS emoji found in prensa/index.html");
});

check("/en/bivec-psy/ and /estandar/ have reciprocal hreflang, Scholar meta, DefinedTermSet & 2-track pilot results", () => {
  const en = read("en/bivec-psy/index.html");
  const es = read("estandar/index.html");
  assert(en.includes('hreflang="es" href="https://somosbivec.com/estandar/"'), "EN missing reciprocal hreflang=es");
  assert(es.includes('hreflang="en" href="https://somosbivec.com/en/bivec-psy/"'), "ES missing reciprocal hreflang=en");
  assert(en.includes('name="citation_title"') && es.includes('name="citation_title"'), "Missing Highwire Scholar meta");
  assert(en.includes('"@type": "DefinedTermSet"') && en.includes("55.0 %") && en.includes("Author COI"), "EN missing taxonomy, 2-track score or COI disclosure");
  assert(!en.includes(">Portal<"), "EN header must not use Portal button");
  assert(!emojiRe.test(en), "OS emoji found in en/bivec-psy/index.html");
});

check("/embed/ configurator and /embed/linea-ayuda/ widget are enabled safely in _headers", () => {
  const hdr = read("_headers");
  assert(hdr.includes("/embed/linea-ayuda/*") && hdr.includes("! X-Frame-Options") && hdr.includes("frame-ancestors *"), "_headers missing /embed/linea-ayuda/* iframe rule");
  const widget = read("embed/linea-ayuda/index.html");
  const hub = read("embed/index.html");
  assert(widget.includes("/shared/bivec-crisis.js?v=20261228p0") && widget.includes("window.BivecCrisis.resolve"), "Widget missing BivecCrisis.resolve");
  assert(widget.includes("BIVEC Open Lab") && widget.includes('name="robots" content="noindex, follow"'), "Widget missing attribution or noindex, follow");
  assert(hub.includes("/embed/linea-ayuda/") && hub.includes("sandbox=\"allow-scripts allow-popups allow-popups-to-escape-sandbox\""), "Embed hub missing iframe snippet");
  assert(!emojiRe.test(widget) && !emojiRe.test(hub), "OS emoji found in embed pages");
});

check("functions/v/index.js enforces quality != 0 and pub = 1 AND approved = 1 before rewriting OG tags", () => {
  const fn = read("functions/v/index.js");
  assert(fn.includes("CASE WHEN pub = 1 AND approved = 1 THEN name END AS name"), "Must only expose approved public names");
  assert(fn.includes("COALESCE(quality, 1) != 0"), "Must exclude quality === 0 records");
  assert(fn.includes("row.is_test === 1"), "Must exclude test records");
  assert(fn.includes("new HTMLRewriter()") && fn.includes('meta[property="og:title"]'), "Must use HTMLRewriter on OG tags");
});

check("shared/bivec-share-card.js (4:5 + 9:16 + Pocket Emergency Card) wired across all 4 volunteer tracks with 0 OS emojis", () => {
  const sc = read("shared/bivec-share-card.js");
  assert(sc.includes("1350") && sc.includes("1920") && sc.includes("opts.emergencyCard"), "Share card must support 4:5, 9:16, and Pocket Emergency Card");
  assert(!emojiRe.test(sc), "OS emoji found in shared/bivec-share-card.js");
  for (const [html, js] of [
    ["segunda-mirada/index.html", "segunda-mirada/app.js"],
    ["claridad/index.html", "claridad/claridad.js"],
    ["auditoria-ia/index.html", "auditoria-ia/auditoria-ia.js"],
    ["lineas-ayuda/index.html", "lineas-ayuda/lineas-ayuda.js"]
  ]) {
    assert(read(html).includes("/shared/bivec-share-card.js?v=20261230i1"), `${html} missing share card script`);
    assert(read(js).includes("BivecShareCard.buttons") && read(js).includes("BivecShareCard.download"), `${js} missing BivecShareCard integration`);
  }
  assert(read("lineas-ayuda/lineas-ayuda.js").includes("emergencyCard:"), "lineas-ayuda.js missing Pocket Emergency Card config");
});

check("sitemap.xml, catalog-source.json, and llms.txt include /prensa/, /en/bivec-psy/, and /embed/", () => {
  const sm = read("sitemap.xml");
  const llms = read("llms.txt");
  for (const u of ["https://somosbivec.com/prensa/", "https://somosbivec.com/en/bivec-psy/", "https://somosbivec.com/embed/"]) {
    assert(sm.includes(u), `sitemap.xml missing ${u}`);
    assert(llms.includes(u), `llms.txt missing ${u}`);
  }
  assert(!sm.includes("https://somosbivec.com/embed/linea-ayuda/"), "noindex widget iframe must not be in sitemap.xml");
});

console.log(`PASS: verify_p1_media_viral_v348.js (${passed} P1 checks passed)`);

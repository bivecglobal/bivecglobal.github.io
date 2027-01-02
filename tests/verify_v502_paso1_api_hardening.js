#!/usr/bin/env node
/**
 * v502 verification suite:
 * 1. Paso 1 volunteering UX/UI/legal polish across 4 languages (Microvoluntariado H1, #como-funciona ghost button,
 *    plain-language metadata bar without 0 PII jargon, .vp-acad box, clean non-commercial conditions, single CTA per card,
 *    non-destructive .vp-edif-st pills, &nuevo=1 repeat link, visual-only .bvs-e tiles, satin @keyframes lustre sheen,
 *    zero duplicate optBoxHtml on fin, LinkedIn feed-share disambiguation).
 * 2. Optional coarse demographics (age_band, sex_code, edu_isced) in /api/ops/respuestas and EN/PT/FR test runners.
 * 3. .well-known AI/MCP manifests synced to v1.2.5 with honest crisis-line audit status (no blanket "verified 24/7").
 */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const R = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(R, rel), "utf8");

// --- BLOCK 1: 4-language hubs (v502 UX/copy/legal) ---
{
  const hubs = [
    { rel: "voluntariado/index.html", h1: /Microvoluntariado cient[ií]fico/i, ghost: "Cómo funciona", acad: "/colaborar/" },
    { rel: "en/volunteering/index.html", h1: /Online Scientific Micro-Volunteering/i, ghost: "How it works", acad: "/en/studio/" },
    { rel: "pt/voluntariado/index.html", h1: /Microvoluntariado cient[ií]fico/i, ghost: "Como funciona", acad: "/pt/studio/" },
    { rel: "fr/benevolat/index.html", h1: /Micro-b[eé]n[eé]volat scientifique/i, ghost: "Comment ça marche", acad: "/fr/studio/" },
  ];
  for (const h of hubs) {
    const html = read(h.rel);
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "";
    assert(h.h1.test(h1), `${h.rel}: H1 missing Microvoluntariado científico framing`);
    assert(html.includes('class="vp-hero-acts"') && html.includes('class="vp-btn-ghost"') && html.includes('href="#como-funciona"') && html.includes(h.ghost), `${h.rel}: missing #como-funciona ghost CTA`);
    assert(html.includes('id="como-funciona"'), `${h.rel}: missing id="como-funciona" anchor section`);
    const bar = (html.match(/<div class="vp-bar"[\s\S]*?<\/div>/i) || [])[0] || "";
    assert(!/0[\s-]?PII/i.test(bar), `${h.rel}: .vp-bar must not contain 0 PII jargon`);
    assert(html.includes('class="vp-acad"') && html.includes(h.acad), `${h.rel}: missing .vp-acad box linking ${h.acad}`);
    assert(html.includes("voluntariado.css?v=20270102v502"), `${h.rel}: voluntariado.css not v502`);
    assert(html.includes("siguiente.js?v=20270102v502"), `${h.rel}: siguiente.js not v502`);
  }

  // Zero "unpaid" / "non rémunérée" phrasing in EN/FR hubs and conditions
  assert(!/\bunpaid\b/i.test(read("en/volunteering/index.html")), "en/volunteering/index.html still contains 'unpaid'");
  assert(!/\bunpaid\b/i.test(read("en/volunteering/crisis-chat/conditions/index.html")), "EN conditions still contains 'unpaid'");
  assert(!/non r[eé]mun[eé]r[eé]e/i.test(read("fr/benevolat/soutien-en-crise/conditions/index.html")), "FR conditions still contains 'non rémunérée'");

  // CSS & JS fixes
  const css = read("voluntariado/voluntariado.css");
  for (const cls of [".vp-hero-acts", ".vp-btn-ghost", ".vp-edif-st", ".vp-edif-cur", ".vp-acad"]) {
    assert(css.includes(cls), `voluntariado.css missing ${cls}`);
  }
  const sig = read("voluntariado/siguiente.js");
  assert(sig.includes("const conNuevo") && sig.includes("nuevo=1"), "siguiente.js missing conNuevo() repeat fix");
  assert(sig.includes("vp-edif-st") && !sig.includes("sp.textContent ="), "siguiente.js must use non-destructive .vp-edif-st pill");
  assert(!sig.includes("vp-res-link"), "siguiente.js must not inject duplicate .vp-res-link CTA in card foot");
  assert(sig.includes(".bvs-e span") && !sig.includes(".bvs-e a{"), "siguiente.js .bvs-e tiles must be non-clickable spans");

  // Satin sheen harmonized across Track 1 (4 langs) & Tracks 2-4
  for (const rel of [
    "segunda-mirada/index.html",
    "en/volunteering/crisis-chat/index.html",
    "pt/voluntariado/apoio-em-crise/index.html",
    "fr/benevolat/soutien-en-crise/index.html",
  ]) {
    const html = read(rel);
    assert(html.includes("@keyframes lustre") && html.includes(".cred::after") && html.includes("pointer-events:none"), `${rel}: missing refined @keyframes lustre satin sheen`);
    assert(html.includes(".opt-box h3,.opt-box h4"), `${rel}: missing .opt-box h3 CSS selector`);
    assert(html.includes("bivec-share-card.js?v=20270102v502"), `${rel}: share-card not v502`);
  }
  const jcss = read("voluntariado/juego.css");
  assert(jcss.includes(".cred::after") && jcss.includes("pointer-events:none") && jcss.includes("4.5s"), "juego.css satin sheen not harmonized");
  assert(read("claridad/index.html").includes("bivec-share-card.js?v=20270102v502") && read("claridad/index.html").includes("siguiente.js?v=20270102v502"), "claridad cache-busters not v502");
  assert(read("auditoria-ia/index.html").includes("juego.css?v=20270102v502") && read("auditoria-ia/index.html").includes("siguiente.js?v=20270102v502"), "auditoria-ia cache-busters not v502");
  assert(read("lineas-ayuda/index.html").includes("juego.css?v=20270102v502") && read("lineas-ayuda/index.html").includes("siguiente.js?v=20270102v502"), "lineas-ayuda cache-busters not v502");

  // No duplicate optBoxHtml on fin screen; kept once on hecho
  for (const rel of ["segunda-mirada/app.js", "segunda-mirada/idiomas.js"]) {
    const js = read(rel);
    const calls = (js.match(/\$\{optBoxHtml\(\)\}/g) || []).length;
    assert.strictEqual(calls, 1, `${rel}: expected exactly 1 \${optBoxHtml()} render (on hecho only), found ${calls}`);
  }

  // LinkedIn feed-share disambiguation in share card
  const sc = read("shared/bivec-share-card.js");
  assert(sc.includes("LI_POST") && sc.includes("Publier") && sc.includes("Publicar") && sc.includes("Post"), "bivec-share-card.js missing localized LI_POST labels");
}

// --- BLOCK 2: Optional demographics in /api/ops/respuestas & EN/PT/FR test runners ---
{
  const respApi = read("functions/api/ops/respuestas.js");
  for (const col of ["age_band", "sex_code", "edu_isced", "2027-01-02"]) {
    assert(respApi.includes(col), `functions/api/ops/respuestas.js missing ${col}`);
  }
  for (const rel of ["shared/i18n/en/bivec-testes.js", "shared/bivec-testes-pt.js", "shared/i18n/fr/bivec-testes.js"]) {
    const js = read(rel);
    for (const tok of ["bptDonaDemo", "bptAgeBand", "bptSexCode", "bptEduIsced", "age_band", "sex_code", "edu_isced"]) {
      assert(js.includes(tok), `${rel}: missing ${tok}`);
    }
  }
  // Sample EN/PT/FR pages must load v502 cache-buster
  for (const rel of ["en/big-five-personality-test/index.html", "pt/big-five/index.html", "fr/test-big-five/index.html"]) {
    assert(read(rel).includes("v=20270102v502"), `${rel}: test runner cache-buster not bumped to v502`);
  }
}

// --- BLOCK 3: .well-known AI/MCP manifests synced to v1.2.5 with honest crisis-line status ---
{
  const versioned = [
    ".well-known/mcp.json",
    ".well-known/mcp-metadata.json",
    ".well-known/mcp/server-card.json",
    ".well-known/agent-card.json",
  ];
  for (const rel of versioned) {
    const raw = read(rel);
    JSON.parse(raw); // must be valid JSON
    assert(raw.includes("1.2.5"), `${rel}: version not bumped to 1.2.5`);
    assert(!/verified 24\/7 crisis|24\/7 verified crisis|22 verified 24\/7/i.test(raw), `${rel}: still contains blanket verified 24/7 crisis claim`);
  }
  const aip = read(".well-known/ai-plugin.json");
  JSON.parse(aip);
  assert(aip.includes("source-audited") && !/verified 24\/7 crisis|24\/7 verified crisis/i.test(aip), ".well-known/ai-plugin.json: missing honest source-audited crisis phrasing");
}

console.log("PASS verify_v502_paso1_api_hardening: Paso 1 4-lang UX/sheen/buttons/legal, optional D1 demographics & v1.2.5 .well-known manifests verified.");

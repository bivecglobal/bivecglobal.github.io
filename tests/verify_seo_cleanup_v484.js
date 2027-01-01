#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  try {
    const info = fn();
    passed++;
    console.log(`PASS: ${name}${info ? " — " + info : ""}`);
  } catch (err) {
    console.error(`FAIL: ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
}

check("1. robots.txt declares 5 disjoint Sitemap directives with 0 duplicate URLs", () => {
  const robots = read("robots.txt");
  const directives = robots.split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^Sitemap:/i.test(l))
    .map((l) => l.replace(/^Sitemap:\s*/i, "").trim());
  assert.deepStrictEqual(
    directives,
    [
      "https://somosbivec.com/sitemap-es.xml",
      "https://somosbivec.com/sitemap-en.xml",
      "https://somosbivec.com/sitemap-pt.xml",
      "https://somosbivec.com/sitemap-fr.xml",
      "https://somosbivec.com/sitemap-docs.xml",
    ],
    `Unexpected Sitemap directives: ${JSON.stringify(directives)}`
  );
  const seen = new Set();
  const dups = [];
  for (const url of directives) {
    const fname = url.replace("https://somosbivec.com/", "");
    const xml = read(fname);
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      if (seen.has(m[1])) dups.push(m[1]);
      seen.add(m[1]);
    }
  }
  assert.strictEqual(dups.length, 0, `Duplicate URLs across robots.txt sitemaps: ${dups.slice(0, 5).join(", ")}`);
  return `${directives.length} disjoint sitemaps, ${seen.size} unique URLs, 0 duplicates`;
});

check("2. All 4 non-commercial Rosenberg pages load zero bivec-paywall.js and PT makes no PDF/Word claim", () => {
  const pages = [
    "escala-rosenberg/index.html",
    "en/rosenberg-self-esteem-scale/index.html",
    "pt/escala-rosenberg/index.html",
    "fr/echelle-estime-de-soi-rosenberg/index.html",
  ];
  for (const p of pages) {
    const html = read(p);
    assert(!html.includes("bivec-paywall.js"), `${p} still loads bivec-paywall.js`);
  }
  const ptHtml = read("pt/escala-rosenberg/index.html");
  assert(!/PDF\/Word/i.test(ptHtml), "pt/escala-rosenberg/index.html still claims PDF/Word");
  return "4/4 Rosenberg pages paywall-free + PT metadata clean";
});

check("3. PHQ/GAD, Big Five, Vocational de-cannibalized + SISAT 2026 CTR upgraded within length limits", () => {
  const getMeta = (rel) => {
    const h = read(rel);
    const t = (h.match(/<title>([^<]+)<\/title>/i) || [, ""])[1].trim();
    const d = (h.match(/<meta\s+name="description"\s+content="([^"]+)"/i) || [, ""])[1].trim();
    assert(t.length > 0 && t.length <= 60, `${rel} title length ${t.length} > 60: ${t}`);
    assert(d.length > 0 && d.length <= 160, `${rel} desc length ${d.length} > 160: ${d}`);
    return { t, d };
  };

  const phq9 = getMeta("phq-9/index.html");
  const gad7 = getMeta("gad-7/index.html");
  const phqGad = getMeta("phq-gad/index.html");
  const testPhq = getMeta("test-phq-gad-es/index.html");
  assert(!/test online|test gratis/i.test(phq9.d), "phq-9 desc still competes for test online");
  assert(!/test online|test gratis/i.test(gad7.d), "gad-7 desc still competes for test gratis");
  assert(!/test online/i.test(phqGad.d), "phq-gad desc still competes for test online");
  assert(/haz gratis el test/i.test(testPhq.d), "test-phq-gad-es desc should own online test intent");

  const bfGuide = getMeta("big-five/index.html");
  assert(!/test online/i.test(bfGuide.d), "big-five guide desc still competes for test online");

  const vocGuide = getMeta("orientacion-vocacional/index.html");
  const vocTest = getMeta("test-orientacion-vocacional/index.html");
  assert(!/^Haz el Test/i.test(vocGuide.d), "orientacion-vocacional guide desc still starts with Haz el Test");
  assert(/Holland RIASEC/i.test(vocTest.t) && /sin registrarte/i.test(vocTest.d), "test-orientacion-vocacional missing high-CTR target terms");

  const sisat = getMeta("riesgo-psicosocial-ecuador/reglamento-sisat-00004-2026/index.html");
  assert(/00004-2026/i.test(sisat.t) && /SISAT Ecuador/i.test(sisat.t), "SISAT title missing 00004-2026 / SISAT Ecuador");

  return "8 pages verified (distinct intents + <=60/160 limits)";
});

console.log(`\nverify_seo_cleanup_v484: ${passed}/3 checks passed.`);

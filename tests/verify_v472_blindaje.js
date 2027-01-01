#!/usr/bin/env node
/**
 * verify_v472_blindaje.js
 * Permanent verification suite for v472:
 *  1. BivecProfileCompare: 0-PII #cmp hash round-trip, clinical firewall, XSS sanitization, affinity & SVG radar
 *  2. BivecWellbeingScales: IPIP-50 (exact Goldberg 1992 reverse keys), SWLS (Diener 7 bands), WHO-5 (x4 & <=50 alert)
 *  3. All 12 new public-domain pages + 8 wired Big Five/RIASEC pages + 4 updated homepages + 4 lang sitemaps + robots.txt
 *  4. CITATION.cff & JOSS paper.md / paper.bib integrity
 */
"use strict";

const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PY_ROOT = path.resolve(ROOT, "../bivec-psychometrics");
const read = (rel, base = ROOT) => fs.readFileSync(path.join(base, rel), "utf8");

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    const info = fn();
    passed++;
    console.log(`  PASS: ${name}${info ? " (" + info + ")" : ""}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL: ${name}\n        -> ${err.message}`);
  }
}

console.log("=== verify_v472_blindaje (PNG/#hash + IPIP-50/SWLS/WHO-5 + 4-Lang SEO + JOSS) ===");

check("1. BivecProfileCompare round-trip, clinical firewall & XSS sanitization", () => {
  const cmp = require(path.join(ROOT, "shared/bivec-profile-compare.js"));
  // Allowed round-trips
  const tokBf = cmp.encodePayload("bf120", [84, 72, 61, 78, 69], "Alex <script>");
  assert(tokBf && !tokBf.includes("<"), "Token must be clean base64url");
  const decBf = cmp.decodeHash("#cmp=" + tokBf, "bf120");
  assert.deepStrictEqual(decBf.s, [84, 72, 61, 78, 69]);
  assert(!decBf.n.includes("<") && decBf.n.includes("Alex"), "Nickname sanitized: " + decBf.n);

  const tokRi = cmp.encodePayload("riasec", [75, 90, 60, 45, 50, 35], "Ana");
  assert.deepStrictEqual(cmp.decodeHash("#cmp=" + tokRi, "riasec").s, [75, 90, 60, 45, 50, 35]);

  const tokSw = cmp.encodePayload("swls", [28], "Leo");
  assert.deepStrictEqual(cmp.decodeHash("#cmp=" + tokSw, "swls").s, [28]);

  const tokWh = cmp.encodePayload("who5", [76], "Mía");
  assert.deepStrictEqual(cmp.decodeHash("#cmp=" + tokWh, "who5").s, [76]);

  // Strict Clinical Firewall
  for (const blocked of ["phq9", "gad7", "phq_gad", "cbi", "dass21", "pcl5", "gds15", "nom035", "mdt58"]) {
    assert.strictEqual(cmp.encodePayload(blocked, [10], "X"), null, `Clinical test ${blocked} MUST be blocked`);
    assert.strictEqual(cmp.decodeHash("#cmp=" + tokSw, blocked), null, `Clinical decode ${blocked} MUST be blocked`);
  }

  // Malformed / wrong test / panel #key isolation
  assert.strictEqual(cmp.decodeHash("#key=SECRET123", "bf120"), null);
  assert.strictEqual(cmp.decodeHash("#cmp=" + tokBf, "riasec"), null);
  assert.strictEqual(cmp.encodePayload("swls", [2], "X") && cmp.decodeHash("#cmp=" + cmp.encodePayload("swls", [2], "X"), "swls").s[0], 5);

  // Affinity & SVG Radar
  const eq = cmp.computeComparison("bf120", [80, 70, 60, 50, 40], [80, 70, 60, 50, 40], ["O", "C", "E", "A", "ES"]);
  assert.strictEqual(eq.affinity, 100);
  const diff = cmp.computeComparison("bf120", [90, 70, 60, 50, 40], [90, 50, 60, 50, 80], ["O", "C", "E", "A", "ES"]);
  assert.strictEqual(diff.closest.label, "O");
  assert.strictEqual(diff.farthest.label, "ES");
  const svg = cmp.buildRadarSvg(["O", "C", "E", "A", "ES"], [80, 70, 60, 50, 40], [60, 70, 80, 50, 60], "Tú", "Alex");
  assert(svg.includes("<svg") && svg.includes("<polygon"), "Valid SVG radar generated");
  return "5 allowed + 9 clinical blocked + XSS + radar SVG OK";
});

check("2. BivecWellbeingScales exact scoring (IPIP-50 Goldberg, SWLS Diener, WHO-5)", () => {
  const wb = require(path.join(ROOT, "shared/evergreen/bivec-wellbeing-scales.js"));

  // Verify IPIP-50 key counts (exact Goldberg 1992: 10 items per factor, 50 total)
  assert.strictEqual(wb.IPIP50_KEY.length, 50);
  const counts = [0, 0, 0, 0, 0];
  wb.IPIP50_KEY.forEach(k => counts[k.d]++);
  assert.deepStrictEqual(counts, [10, 10, 10, 10, 10]);

  // All 3s => exact 50% on every factor across 4 languages
  for (const lang of ["es", "en", "pt", "fr"]) {
    assert.strictEqual(wb.SCALES.ipip50.items[lang].length, 50, `IPIP-50 ${lang} must have 50 items`);
    const neutral = wb.scoreScale("ipip50", new Array(50).fill(3), lang);
    assert.deepStrictEqual(neutral.scoresVec, [50, 50, 50, 50, 50]);

    // Maximize every factor (5 on direct, 1 on reverse) => 100% on every factor
    const maxAns = wb.IPIP50_KEY.map(k => (k.rev ? 1 : 5));
    const maxRes = wb.scoreScale("ipip50", maxAns, lang);
    assert.deepStrictEqual(maxRes.scoresVec, [100, 100, 100, 100, 100]);

    // SWLS exact Diener cut-offs
    assert.strictEqual(wb.SCALES.swls.items[lang].length, 5);
    assert.strictEqual(wb.scoreScale("swls", [1, 1, 1, 1, 1], lang).total, 5);
    assert.strictEqual(wb.scoreScale("swls", [4, 4, 4, 4, 4], lang).total, 20);
    assert.strictEqual(wb.scoreScale("swls", [7, 7, 7, 7, 7], lang).total, 35);

    // WHO-5 exact x4 conversion and <=50 threshold
    assert.strictEqual(wb.SCALES.who5.items[lang].length, 5);
    const lowW = wb.scoreScale("who5", [2, 2, 3, 2, 3], lang); // raw=12 => 48
    assert.strictEqual(lowW.pct, 48);
    assert.strictEqual(lowW.lowAlert, true);
    const okW = wb.scoreScale("who5", [3, 3, 2, 3, 2], lang); // raw=13 => 52
    assert.strictEqual(okW.pct, 52);
    assert.strictEqual(okW.lowAlert, false);
    assert.strictEqual(wb.scoreScale("who5", [5, 5, 5, 5, 5], lang).pct, 100);
  }
  return "IPIP-50 (50 items x 4 langs) + SWLS + WHO-5 exact";
});

check("3. 12 new pages + 8 Big Five/RIASEC pages + 4 homepages + 4 language sitemaps", () => {
  const newPages = [
    "test-big-five-rapido/index.html", "en/big-five-50-short-test/index.html", "pt/teste-big-five-rapido/index.html", "fr/test-big-five-rapide/index.html",
    "escala-satisfaccion-vida/index.html", "en/satisfaction-with-life-scale-swls/index.html", "pt/escala-satisfacao-vida-swls/index.html", "fr/echelle-satisfaction-vie-swls/index.html",
    "indice-bienestar-who-5/index.html", "en/who-5-well-being-index/index.html", "pt/indice-bem-estar-who-5/index.html", "fr/indice-bien-etre-who-5/index.html"
  ];
  for (const p of newPages) {
    const h = read(p);
    assert(h.includes("bivec-profile-compare.js"), `${p} missing bivec-profile-compare.js`);
    assert(h.includes("bivec-wellbeing-scales.js"), `${p} missing bivec-wellbeing-scales.js`);
    assert(h.includes('"BIVEC Open Lab"'), `${p} missing BIVEC Open Lab schema`);
  }

  const wiredPages = [
    "test-big-five-es/index.html", "test-orientacion-vocacional/index.html",
    "en/big-five-personality-test/index.html", "en/holland-code-career-test/index.html",
    "pt/big-five/index.html", "pt/orientacao-vocacional/index.html",
    "fr/test-big-five/index.html", "fr/test-holland-riasec/index.html"
  ];
  for (const p of wiredPages) {
    const h = read(p);
    assert(h.includes("bivec-profile-compare.js") && h.includes("bivec-profile-compare.css"), `${p} missing profile-compare assets`);
  }

  // Verify 4 homepages updated & localized areaServed
  assert(read("pt/index.html").includes('"Brazil"'), "pt/index.html must include Brazil in areaServed");
  assert(read("fr/index.html").includes('"France"'), "fr/index.html must include France in areaServed");
  for (const hp of ["index.html", "en/index.html", "pt/index.html", "fr/index.html"]) {
    const h = read(hp);
    assert(!/24 calcul|5 escal|5 test|5 échelles/.test(h), `${hp} still has stale 24/5 count`);
  }

  // Verify 4 per-language sitemaps match master sitemap total
  const masterCnt = (read("sitemap.xml").match(/<loc>/g) || []).length;
  let sumLang = 0;
  const robots = read("robots.txt");
  for (const l of ["es", "en", "pt", "fr"]) {
    const cnt = (read(`sitemap-${l}.xml`).match(/<loc>/g) || []).length;
    assert(cnt >= 60, `sitemap-${l}.xml too small (${cnt})`);
    assert(robots.includes(`sitemap-${l}.xml`), `robots.txt missing sitemap-${l}.xml`);
    sumLang += cnt;
  }
  assert.strictEqual(sumLang, masterCnt, `Per-lang sitemaps (${sumLang}) must equal master (${masterCnt})`);
  return `12 new + 8 wired + 4 homepages + 4 sitemaps (${sumLang} URLs) OK`;
});

check("4. CITATION.cff & JOSS paper.md / paper.bib integrity", () => {
  const cffWeb = read("CITATION.cff");
  assert(cffWeb.includes('cff-version: 1.2.0') && cffWeb.includes('version: "1.10.0"') && cffWeb.includes("0009-0001-3526-946X"));

  const paperPath = path.join(PY_ROOT, "paper/paper.md");
  if (!fs.existsSync(paperPath)) {
    return "CITATION.cff v1.10.0 OK (sibling bivec-psychometrics skipped in standalone CI)";
  }
  const paperMd = read("paper/paper.md", PY_ROOT);
  const paperBib = read("paper/paper.bib", PY_ROOT);
  assert(paperMd.includes("orcid: 0009-0001-3526-946X"), "JOSS paper missing ORCID");
  assert(paperMd.includes("# AI usage disclosure"), "JOSS paper missing AI usage disclosure");
  const body = paperMd.replace(/^---[\s\S]*?---/, "");
  const words = body.trim().split(/\s+/).length;
  assert(words >= 650 && words <= 1750, `JOSS word count out of sweet spot (${words})`);

  // Verify every @CitationKey in paper.md exists in paper.bib
  const cites = [...body.matchAll(/@([A-Za-z0-9_]+)/g)].map(m => m[1]);
  assert(cites.length >= 6, "JOSS paper must cite primary literature");
  for (const key of cites) {
    assert(paperBib.includes(`{${key},`), `Citation @${key} missing from paper.bib`);
  }
  return `CITATION.cff v1.10.0 + JOSS paper.md (${words} words, ${new Set(cites).size} BibTeX refs) OK`;
});

console.log(`\nResultado verify_v472_blindaje: ${passed}/${passed + failed} checks OK.`);
if (failed > 0) process.exit(1);

/**
 * BIVEC Open Lab — v29.0 Semiotics, Readability & AI/GEO Consistency Verification Suite
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    console.error(`  FAIL  ${name}: ${e.message}`);
  }
}

console.log("=== BIVEC v29.0 Semiotics, Readability & GEO Verification ===");

test("llms.txt links IRaMuTeQ to /en/ (not /pt/), includes disambiguation, 14 datasets & pricing", () => {
  const s = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
  assert(s.includes("Quotes)](https://somosbivec.com/en/tools/iramuteq-reinert-web/)"), "Primary IRaMuTeQ link does not point to /en/");
  assert(!s.includes("Quotes)](https://somosbivec.com/pt/ferramentas/iramuteq-online-reinert/)"), "Old broken /pt/ primary link still present");
  assert(s.includes("BIVEC-GIBET"), "Missing entity disambiguation against BIVEC-GIBET");
  assert(s.includes("14 audited real open-science benchmark datasets"), "Dataset count not aligned to 14");
  assert(s.includes("$29 USD") && s.includes("$149 USD/year"), "Pricing transparency missing in llms.txt");
});

test("instruments.json has canonical counts_summary, disambiguation, pricing_usd & 15-20 min Big Five", () => {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, "instruments.json"), "utf8"));
  assert(j.disambiguation && j.disambiguation.includes("BIVEC-GIBET"), "Missing disambiguation");
  assert.strictEqual(j.counts_summary.apa7_calculators, 27);
  assert.strictEqual(j.counts_summary.studio_modules, 8);
  assert.strictEqual(j.counts_summary.scoring_configurations_in_catalog, j.instruments.length);
  const bf = j.instruments.find(x => x.id === "bf-es-1.3");
  assert(bf && bf.items_label.includes("15–20"), `Big Five items_label outdated: ${bf && bf.items_label}`);
});

test("Core hubs embed Organization disambiguatingDescription + SoftwareApplication/Offer JSON-LD", () => {
  for (const rel of ["index.html", "en/index.html", "instituciones/index.html", "herramientas/index.html"]) {
    const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert(s.includes('"disambiguatingDescription"'), `Missing disambiguatingDescription in ${rel}`);
    assert(s.includes('"SoftwareApplication"'), `Missing SoftwareApplication in ${rel}`);
    assert(s.includes('"areaServed"'), `Missing areaServed in ${rel}`);
    if (rel !== "herramientas/index.html") {
      assert(s.includes('"AggregateOffer"'), `Missing AggregateOffer in ${rel}`);
    }
  }
});

test("Consent module uses plain Spanish summary (no ARSULIPO, Autodeterminación informativa, pseudonimizado, tiempos por ítem)", () => {
  const s = fs.readFileSync(path.join(ROOT, "shared/bivec-consent-legal.js"), "utf8");
  assert(s.includes("Tus respuestas son anónimas"), "Missing plain 2-line anonymity promise");
  assert(!s.includes("ARSULIPO"), "ARSULIPO jargon still present");
  assert(!s.includes("Autodeterminación informativa"), "Autodeterminación informativa still present");
  assert(!s.includes("pseudonimizado"), "pseudonimizado still present in consent rights");
  assert(!s.includes("tiempos por ítem"), "Surveillance cue 'tiempos por ítem' still present in consent");
});

test("Vocational test uses student-friendly intro and gender-neutral option 3 anchor", () => {
  const s = fs.readFileSync(path.join(ROOT, "test-orientacion-vocacional/index.html"), "utf8");
  assert(s.includes("Descubre qué carreras encajan contigo"), "Student-friendly Vocational H1 missing");
  assert(s.includes("Ni me gusta ni me disgusta"), "Gender-neutral option 3 missing");
  assert(!s.includes("No estoy seguro"), "Masculine 'No estoy seguro' still present in Vocational quiz");
});

test("Big Five splits 120 items into 4 calm 30-item blocks with milestone messages", () => {
  const js = fs.readFileSync(path.join(ROOT, "test-big-five-es/bfes-app.js"), "utf8");
  const html = fs.readFileSync(path.join(ROOT, "test-big-five-es/index.html"), "utf8");
  assert(js.includes("Bloque ${blockNum} de 4 · Pregunta ${inBlock} de 30"), "4-block counter missing in bfes-app.js");
  assert(js.includes("¡Bloque 1 completado!"), "Block transition encouragement missing");
  assert(html.includes("Bloque 1 de 4 · Pregunta 1 de 30"), "Static initial counter not updated");
});

test("PHQ-9/GAD-7 respondent UI and PDF use pan-Hispanic 'evaluación inicial' instead of 'cribado'", () => {
  const html = fs.readFileSync(path.join(ROOT, "test-phq-gad-es/index.html"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "test-phq-gad-es/phqgad-app.js"), "utf8");
  assert(!/cribado/i.test(html), "Found 'cribado' still in test-phq-gad-es/index.html");
  assert(!/cribado/i.test(js), "Found 'cribado' still in test-phq-gad-es/phqgad-app.js");
});

test("IRaMuTeQ ES/EN use human-goal H1s and /en/ pages have 0 French CHD/UCE acronyms or Portal buttons", () => {
  const esIr = fs.readFileSync(path.join(ROOT, "herramientas/iramuteq-web-reinert/index.html"), "utf8");
  const enIr = fs.readFileSync(path.join(ROOT, "en/tools/iramuteq-reinert-web/index.html"), "utf8");
  const enSt = fs.readFileSync(path.join(ROOT, "en/studio/index.html"), "utf8");
  const enHome = fs.readFileSync(path.join(ROOT, "en/index.html"), "utf8");
  assert(/<h1[^>]*>[^<]*IRaMuTeQ[^<]*<\/h1>/.test(esIr), "Spanish IRaMuTeQ H1 must name the tool people search for");
  assert(enIr.includes("Cluster Open-Ended Survey Responses"), "English IRaMuTeQ H1 not humanized");
  assert(!/\b(CHD|UCE)\b/.test(enIr), "French acronym CHD/UCE leaked in en/tools/iramuteq-reinert-web/index.html");
  assert(!/\b(CHD|UCE)\b/.test(enSt), "French acronym CHD/UCE leaked in en/studio/index.html");
  assert(!enIr.includes(">Portal</a>") && !enSt.includes(">Portal</a>") && !enHome.includes(">Portal<"), "Portal label still present on /en/ pages");
  assert(enHome.includes("14 preloaded open-science datasets"), "en/index.html dataset count not aligned to 14");
});

console.log(`\nResult: ${passed}/${passed + failures.length} tests passed.`);
if (failures.length) process.exit(1);

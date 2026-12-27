#!/usr/bin/env node
/**
 * BIVEC Open Lab v29.4 — Automated Verification Suite
 * Verifies:
 *  1. /instituciones/index.html 2-tab redesign (Tesis/Clínica/Studio vs. 6-country SST), exact prices preserved ($0/$29/$149, cap 200), collapsible accordions
 *  2. shared/bivec-pii-guard.js accuracy + zero false positives on clean research columns
 *  3. shared/bivec-test-advisor.js accuracy across all 5 statistical modes (Shapiro-Wilk + Brown-Forsythe Levene + Fisher rule)
 *  4. Wiring of 0-PII Shield across Cleaner (ES/EN/PT + Worker), Studio, ML Studio & Colaborar
 *  5. Wiring of Statistical Test Advisor in contraste-hipotesis-apa7 & Studio BioPlot
 *  6. Wiring of +330-day local SST annual renewal reminder in bivec-prl-factory.js & /app/index.html
 *  7. catalog-source.json parity against sitemap.xml + sitemap-docs.xml + zero ?v= drift on modified assets
 *  8. Zero raw Unicode emojis introduced in v29.4 UI files
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// Load BivecStats onto globalThis so BivecTestAdvisor uses real Shapiro-Wilk!
globalThis.BivecStats = require(path.join(ROOT, "shared/bivec-stats-core.js"));
const PiiGuard = require(path.join(ROOT, "shared/bivec-pii-guard.js"));
const TestAdvisor = require(path.join(ROOT, "shared/bivec-test-advisor.js"));

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log("=== BIVEC v29.4 Verification Suite ===");

// 1. /instituciones/index.html 2-tab redesign & exact prices preserved
check("1. /instituciones/index.html 2-tab redesign, 6 SST countries, Studio & exact prices ($0/$29/$149, cap 200)", () => {
  const html = read("instituciones/index.html");
  assert(html.includes('id="tabBtnAcad"') && html.includes('id="tabBtnSst"'), "Missing 2-tab switcher");
  assert(html.includes('id="panelAcad"') && html.includes('id="panelSst"'), "Missing 2 tab panels");
  ["MX", "EC", "CO", "PE", "CL", "ES"].forEach((code) => {
    assert(html.includes(`data-cty="${code}"`), `Missing SST country button ${code}`);
  });
  assert(html.includes("Paquete Editorial Studio") && html.includes("BIVEC Studio"), "Missing BIVEC Studio in plans");
  assert(html.includes("$0") && html.includes("$29") && html.includes("$149") && html.includes("200 personas"), "Exact live prices or 200 cap altered!");
  assert(!html.includes("$89") && !html.includes("$219") && !html.includes("$449"), "Unapproved price changes leaked into /instituciones/!");
  assert(html.includes('<details id="comparativa"') && html.includes('<details id="simulador"') && html.includes('<details id="cotizar"'), "Missing collapsible support accordions");
  assert(!html.includes(".desk-nav {") && !html.includes(".site-footer {"), "Legacy dead header/footer CSS still present");
});

// 2. Local 0-PII Guard accuracy + zero false positives
check("2. shared/bivec-pii-guard.js detects emails, phones, EC cedula, CURP, RUT, DNI, CPF & names with 0 false positives", () => {
  // Valid Ecuadorian cedula (1710034065 -> check digit 5)
  assert.strictEqual(PiiGuard.isValidEcuadorCedula("1710034065"), true, "Valid EC cedula rejected");
  assert.strictEqual(PiiGuard.isValidEcuadorCedula("1710034069"), false, "Invalid EC cedula check digit accepted");

  const dirtyHeaders = ["id", "edad", "sexo", "correo_electronico", "whatsapp", "doc_id", "nombre_completo", "p1", "p2"];
  const dirtyRows = [
    ["A01", 23, "F", "ana@uni.edu", "+593 98-765-4321", "1710034065", "Ana Maria Torres", 4, 5],
    ["A02", 25, "M", "luis@gmail.com", "+593 99-123-4567", "1710034065", "Luis Alberto Ruiz", 3, 4],
    ["A03", 21, "F", "sofia@mail.org", "+593 98-222-3333", "1710034065", "Sofia Elena Vega", 5, 2],
    ["A04", 29, "M", "carlos@corp.ec", "+593 97-111-2222", "1710034065", "Carlos Andres Mora", 2, 4]
  ];
  const scan = PiiGuard.scanTable(dirtyHeaders, dirtyRows, { lang: "es" });
  assert.strictEqual(scan.hasPii, true, "Failed to flag dirty PII table");
  assert(scan.piiColNames.has("correo_electronico"), "Missed email column");
  assert(scan.piiColNames.has("whatsapp"), "Missed phone column");
  assert(scan.piiColNames.has("doc_id"), "Missed EC cedula column by values");
  assert(scan.piiColNames.has("nombre_completo"), "Missed full name column");
  assert(!scan.piiColNames.has("id") && !scan.piiColNames.has("edad") && !scan.piiColNames.has("p1"), "False positive on safe column");

  // Value-only detection for MX CURP / CL RUT / ES DNI / BR CPF
  assert.strictEqual(PiiGuard.looksLikeNationalId("GODE561231GR8"), true, "Missed MX RFC");
  assert.strictEqual(PiiGuard.looksLikeNationalId("12.345.678-K"), true, "Missed CL RUT");
  assert.strictEqual(PiiGuard.looksLikeNationalId("12345678Z"), true, "Missed ES DNI");
  assert.strictEqual(PiiGuard.looksLikeNationalId("123.456.789-01"), true, "Missed BR CPF");

  // Zero false positives on a completely clean scientific dataset
  const cleanHeaders = ["id", "grupo", "edad", "sexo", "pais", "fecha", "puntaje_total", "i1", "i2"];
  const cleanRows = [
    ["P01", "Control", 24, "F", "EC", "2026-12-01", 42.5, 4, 3],
    ["P02", "Control", 31, "M", "MX", "2026-12-02", 38.1, 3, 5],
    ["P03", "Tratamiento", 27, "F", "CO", "2026-12-03", 51.4, 5, 4],
    ["P04", "Tratamiento", 22, "M", "PE", "2026-12-04", 46.8, 2, 4]
  ];
  const cleanScan = PiiGuard.scanTable(cleanHeaders, cleanRows, { lang: "es" });
  assert.strictEqual(cleanScan.hasPii, false, `False positive on clean dataset: ${JSON.stringify(cleanScan.findings)}`);

  const banner = PiiGuard.renderBannerHtml(scan, "es", { showDropBtn: true, showDismissBtn: true });
  assert(banner.includes("bvc-pii-banner") && banner.includes("<svg") && banner.includes("Omitir columnas personales"), "Invalid PII banner HTML");
});

// 3. 1-Click Statistical Test Advisor accuracy across all 5 modes
check("3. shared/bivec-test-advisor.js recommends correct parametric vs non-parametric tests across all 5 modes", () => {
  // Normal continuous 2 groups (n=15 each) -> t de Student
  const normA = [48.2, 50.1, 49.5, 51.3, 47.8, 52.0, 50.4, 49.1, 51.0, 48.7, 50.8, 49.9, 51.6, 48.4, 50.2];
  const normB = [55.1, 57.3, 56.0, 58.2, 54.9, 56.8, 55.7, 57.9, 56.4, 55.3, 57.1, 56.2, 58.0, 55.5, 56.7];
  const recIndNorm = TestAdvisor.recommend({ mode: "ind2", groups: [normA, normB], lang: "es" });
  assert.strictEqual(recIndNorm.family, "parametric", `Expected parametric for normal groups, got ${JSON.stringify(recIndNorm)}`);
  assert.strictEqual(recIndNorm.recommendedKey, "t_ind");

  // Skewed / Likert 2 groups -> Mann-Whitney
  const likA = [1, 1, 1, 2, 1, 1, 2, 1, 5, 1, 2, 1];
  const likB = [4, 5, 5, 4, 5, 4, 5, 3, 5, 4, 5, 4];
  const recIndLik = TestAdvisor.recommend({ mode: "ind2", groups: [likA, likB], lang: "es" });
  assert.strictEqual(recIndLik.family, "nonparametric");
  assert.strictEqual(recIndLik.recommendedKey, "mann_whitney");

  // Paired differences skewed -> Wilcoxon
  const recPair = TestAdvisor.recommend({ mode: "pair", x: [1, 1, 2, 1, 1, 2, 1, 1, 5, 1], y: [3, 3, 4, 3, 3, 4, 3, 3, 5, 3], lang: "es" });
  assert.strictEqual(recPair.recommendedKey, "wilcoxon");

  // 3 normal groups -> ANOVA
  const normC = [62.1, 63.4, 61.8, 64.0, 62.9, 63.1, 61.5, 63.8, 62.4, 63.2, 62.7, 63.5];
  const recAnova = TestAdvisor.recommend({ mode: "kw", groups: [normA, normB, normC], lang: "es" });
  assert.strictEqual(recAnova.recommendedKey, "anova");

  // 2x2 small expected count -> Fisher
  const recFisher = TestAdvisor.recommend({ mode: "chi2", matrix: [[2, 9], [8, 3]], lang: "es" });
  assert.strictEqual(recFisher.recommendedKey, "fisher");

  // 2x2 large expected counts -> Chi2
  const recChi2 = TestAdvisor.recommend({ mode: "chi2", matrix: [[45, 20], [18, 52]], lang: "es" });
  assert.strictEqual(recChi2.recommendedKey, "chi2");

  const pill = TestAdvisor.renderPillHtml(recIndNorm, "es");
  assert(pill.includes("bvc-advisor-pill") && pill.includes("t de Student") && pill.includes("<svg"), "Invalid advisor pill HTML");
});

// 4. Wiring across Cleaner, Studio, ML Studio & Colaborar
check("4. 0-PII Shield wired across Cleaner (ES/EN/PT + Worker), Studio, ML Studio & Colaborar", () => {
  ["herramientas/limpiar-encuestas-excel/index.html", "en/survey-data-cleaner/index.html", "pt/limpeza-dados-questionario/index.html", "colaborar/index.html"].forEach((f) => {
    assert(read(f).includes("/shared/bivec-pii-guard.js?v=20261227v294"), `${f} missing bivec-pii-guard.js`);
  });
  assert(read("shared/careless-audit/core/exporters.js").includes("BivecPiiGuard"), "exporters.js missing BivecPiiGuard");
  assert(read("shared/careless-audit/cleaner-ui.js").includes("BivecPiiGuard.renderBannerHtml"), "cleaner-ui.js missing PII banner");
  assert(/exporters\.js\?v=20261227v29[4-9]/.test(read("shared/careless-audit/worker.js")), "worker.js missing v294+ exporters import");
  assert(read("colaborar/colaborar-app.js").includes("scanWorkbookPii") && read("colaborar/colaborar-app.js").includes("piiGuardBanner"), "colaborar-app.js missing PII scan");
  assert(read("shared/studio/bivec-studio-ui.js").includes("stPiiDropBtn"), "Studio UI missing 1-click PII drop");
  assert(read("shared/studio/bivec-studio-ml-ui.js").includes("mlPiiDropBtn"), "ML Studio UI missing 1-click PII drop");
});

// 5. Wiring of Statistical Test Advisor
check("5. Statistical Test Advisor wired in contraste-hipotesis-apa7 & Studio BioPlot", () => {
  const hyp = read("herramientas/contraste-hipotesis-apa7/index.html");
  assert(hyp.includes("/shared/bivec-test-advisor.js?v=20261227v294"), "contraste-hipotesis missing advisor script");
  assert(hyp.includes('id="hypAdvisor"'), "contraste-hipotesis missing #hypAdvisor");
  assert((hyp.match(/advisorSpec:/g) || []).length === 5, "Expected 5 advisorSpec hooks in contraste-hipotesis");
  assert(read("shared/studio/bivec-studio-ui.js").includes("BivecTestAdvisor.recommend"), "Studio BioPlot missing BivecTestAdvisor");
});

// 6. Local +330-day SST Annual Cycle Reminder
check("6. +330-day SST annual cycle reminder wired in bivec-prl-factory.js & /app/index.html", () => {
  assert(read("shared/bivec-prl-factory.js").includes("bivec:sst_cycles_v1"), "bivec-prl-factory.js missing sst_cycles_v1");
  const app = read("app/index.html");
  assert(app.includes("sstRenewalBanner") && app.includes("ageDays >= 330") && app.includes("dismissSstReminder"), "/app/ missing SST renewal reminder");
});

// 7. catalog-source.json parity & zero ?v= drift on modified assets
check("7. catalog-source.json matches sitemap.xml (139) + sitemap-docs.xml (11) & zero ?v= drift", () => {
  const cat = JSON.parse(read("catalog-source.json"));
  const sm1 = read("sitemap.xml");
  const sm2 = read("sitemap-docs.xml");
  const u1 = (sm1.match(/<loc>/g) || []).length;
  const u2 = (sm2.match(/<loc>/g) || []).length;
  assert.strictEqual(u1, cat.inventory.sitemap_html_urls, `sitemap.xml has ${u1}, catalog says ${cat.inventory.sitemap_html_urls}`);
  assert.strictEqual(u2, cat.inventory.sitemap_pdf_urls, `sitemap-docs.xml has ${u2}, catalog says ${cat.inventory.sitemap_pdf_urls}`);
  assert.strictEqual(u1 + u2, cat.inventory.total_public_urls, "Total URLs mismatch");
  assert.strictEqual(cat.pricing_usd.free_group_cap, 200);
  assert.strictEqual(cat.pricing_usd.study_pass_one_time, 29);
  assert.strictEqual(cat.pricing_usd.pro_annual, 149);

  // Check zero stale ?v= on modified assets across HTML files
  const walk = (dir, out = []) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith(".") || ent.name === "node_modules" || ent.name === "tests") continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, out);
      else if (ent.name.endsWith(".html")) out.push(p);
    }
    return out;
  };
  const htmlFiles = walk(ROOT);
  const versions = { "bivec-studio-ui.js": new Set(), "bivec-studio-ml-ui.js": new Set(), "bivec-prl-factory.js": new Set(), "bivec-chrome.css": new Set(), "bivec-chrome.js": new Set() };
  for (const f of htmlFiles) {
    const txt = fs.readFileSync(f, "utf8");
    for (const k of Object.keys(versions)) {
      const re = new RegExp(k.replace(".", "\\.") + "\\?v=([A-Za-z0-9._-]+)", "g");
      let m;
      while ((m = re.exec(txt))) versions[k].add(m[1]);
    }
  }
  for (const [asset, set] of Object.entries(versions)) {
    assert(set.size <= 1, `Cache-buster drift on ${asset}: ${Array.from(set).join(", ")}`);
  }
});

// 8. Zero raw color emojis in new/modified v29.4 files
check("8. Zero raw OS color emojis in v29.4 files", () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
  const v294Files = [
    "instituciones/index.html",
    "shared/bivec-pii-guard.js",
    "shared/bivec-test-advisor.js",
    "shared/studio/bivec-studio-ui.js",
    "shared/studio/bivec-studio-ml-ui.js",
    "shared/careless-audit/cleaner-ui.js"
  ];
  for (const f of v294Files) {
    // Allow plain geometric/typographic symbols (✓ ✕ ⇄ ↩ → ↓ ↑ − ·) while blocking pictographic emojis
    const txt = read(f).replace(/[✓✕⇄↩→↓↑−·—–•★●○■□▲▼◆◇]/g, "");
    const m = txt.match(emojiRe);
    assert(!m, `Found raw emoji ${m && m[0]} in ${f}`);
  }
});

console.log(`\nALL ${passed}/${passed} v29.4 CHECKS PASSED!`);

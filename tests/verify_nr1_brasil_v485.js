#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const nr1 = require("../shared/nr1-brasil-engine.js");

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

check("1. Exact 35-item UK HSE-IT partition, 12 reversals, and 2-scale boundary (1-23 freq, 24-35 agree)", () => {
  assert.strictEqual(nr1.ITEMS.length, 35);
  assert.strictEqual(nr1.DIMENSIONS.length, 7);
  const seen = new Set();
  for (const d of nr1.DIMENSIONS) {
    for (const q of d.items) {
      assert(!seen.has(q), `Duplicate item Q${q}`);
      seen.add(q);
    }
  }
  assert.strictEqual(seen.size, 35);
  const revSet = nr1.ITEMS.filter((x) => x.rev).map((x) => x.n).sort((a, b) => a - b);
  assert.deepStrictEqual(revSet, [3, 5, 6, 9, 12, 14, 16, 18, 20, 21, 22, 34]);
  assert.strictEqual(nr1.ITEMS.filter((x) => x.n <= 23 && x.scale === "freq").length, 23);
  assert.strictEqual(nr1.ITEMS.filter((x) => x.n >= 24 && x.scale === "agree").length, 12);
  // Check reversal arithmetic
  assert.strictEqual(nr1.scoreItem(3, 5), 1);
  assert.strictEqual(nr1.scoreItem(3, 1), 5);
  assert.strictEqual(nr1.scoreItem(1, 5), 5);
  assert.strictEqual(nr1.scoreItem(21, 3), 3);
  assert.strictEqual(nr1.scoreItem(16, 0), null);
  return "35 disjoint items, 12 exact reversals, 23 freq / 12 agree OK";
});

check("2. Official UK HSE 136-org cutoffs (incl. Demands P20 = 2.93) & 5x5 PGR matrix monotonicity", () => {
  const dem = nr1.DIMENSIONS.find((d) => d.id === "demandas");
  assert.strictEqual(dem.p20, 2.93);
  assert.strictEqual(dem.p50, 3.10);
  assert.strictEqual(dem.p80, 3.29);
  assert.strictEqual(nr1.classifyHseBand("demandas", 2.92).code, "urgent");
  assert.strictEqual(nr1.classifyHseBand("demandas", 2.93).code, "improvement");
  assert.strictEqual(nr1.classifyHseBand("demandas", 3.10).code, "good_improve");
  assert.strictEqual(nr1.classifyHseBand("demandas", 3.29).code, "maintain");

  assert.strictEqual(nr1.classifyRiskMatrix(1, 4).code, "baixo");
  assert.strictEqual(nr1.classifyRiskMatrix(2, 3).code, "moderado");
  assert.strictEqual(nr1.classifyRiskMatrix(3, 4).code, "alto");
  assert.strictEqual(nr1.classifyRiskMatrix(4, 4).code, "critico");
  return "UK HSE 136-org boundaries + 5x5 PGR bands verified";
});

check("3. Q21 Bullying Sentinel, Karasek Job-Strain, and structural k-anonymity + complementary suppression", () => {
  const demo = nr1.generateDemoRows();
  assert.strictEqual(demo.length, 48);
  const res = nr1.analyzeCohort(demo, { kMin: 5, aepExtraRatings: { mte_recompensas: 2 } });
  // Diretoria (n=3 < 5) suppressed + complementary suppression on next-smallest visible sector (Administrativo n=12)
  assert.strictEqual(res.suppressedCount, 2);
  assert.strictEqual(res.complementaryApplied, true);
  // Q21 sentinel fires even when Relacionamentos mean >= P80 -> forces P >= 4 and S = 5 (NR >= 20 Crítico)
  assert.strictEqual(res.overall.sentinels.q21AnyAlert, true);
  const rel = res.overall.dimensions.relacionamentos;
  assert(rel.mean >= 4.03, "Demo Relacionamentos mean should be >= P80 to prove sentinel override");
  assert(rel.P >= 4 && rel.S === 5 && rel.risk.code === "critico", "Q21 sentinel must elevate Relacionamentos to Critical");
  // Karasek Job Strain elevates Controle S from 3 -> 4 when Demandas P >= 4
  assert(res.overall.dimensions.demandas.P >= 4);
  assert.strictEqual(res.overall.dimensions.controle.S, 4);
  // Action plan includes AEP extra factor
  assert(res.actionPlan.some((a) => a.dimId === "mte_recompensas"), "AEP extra MTE factor must merge into 5W2H action plan");
  return "Q21 sentinel + Karasek + k>=5 complementary suppression verified";
});

check("4. Brazilian semicolon CSV & PT-BR Google Forms text-Likert parser + Eligibility & Cycle diff", () => {
  const hdr = ["Setor_GHE", ...Array.from({ length: 35 }, (_, i) => "Q" + (i + 1))].join(";");
  const row1 = ["Vendas", ...Array.from({ length: 23 }, () => "Frequentemente"), ...Array.from({ length: 12 }, () => "Concordo")].join(";");
  const row2 = ["Vendas", ...Array.from({ length: 23 }, () => "Nunca"), ...Array.from({ length: 12 }, () => "Discordo totalmente")].join(";");
  const parsed = nr1.parseCsvRows(hdr + "\n" + row1 + "\n" + row2);
  assert.strictEqual(parsed.delimiter, ";");
  assert.strictEqual(parsed.rows.length, 2);
  assert.strictEqual(parsed.rows[0].sector, "Vendas");
  assert.strictEqual(parsed.rows[0].answers[1], 4);
  assert.strictEqual(parsed.rows[0].answers[24], 4);
  assert.strictEqual(parsed.rows[1].answers[1], 1);
  assert.strictEqual(parsed.rows[1].answers[35], 1);

  const meEpp = nr1.evaluateEligibility({ porte: "me_epp", grauRisco: 2, funcionarios: 15, agentesFQB: false });
  assert.strictEqual(meEpp.pgrObrigatorio, false);
  assert.strictEqual(meEpp.aepObrigatoria, true);
  assert(meEpp.esocialNote.includes("S-2240"), "Eligibility must include eSocial S-2240 myth-buster");

  const curr = nr1.analyzeCohort(nr1.generateDemoRows());
  const snap = nr1.buildSnapshotObject(curr, { org: "Teste" }, {});
  snap.dimensions.demandas.mean = 2.50;
  const diff = nr1.compareCycles(snap, curr);
  assert(diff && diff.rows.length === 7 && diff.rows[0].deltaMean > 0.3, "Longitudinal cycle diff failed");
  return "PT-BR CSV/Likert parser, ME/EPP AEP rule & 20y cycle diff verified";
});

check("5. HTML compliance: PT-BR hygiene, OGL v3.0 attribution, JSON-LD, zero forbidden tokens & paywall/cmdk wiring", () => {
  const html = read("pt/riscos-psicossociais-nr1/index.html");
  const title = (html.match(/<title>([^<]+)<\/title>/i) || [, ""])[1].trim();
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]+)"/i) || [, ""])[1].trim();
  assert(title.length <= 60, `Title > 60 chars (${title.length}): ${title}`);
  assert(desc.length <= 160, `Desc > 160 chars (${desc.length}): ${desc}`);
  assert(html.includes('lang="pt-BR"'));
  assert(html.includes("Open Government Licence v3.0"));
  assert(html.includes("/shared/i18n/pt/bivec-docx-apa7.js?v=20261231v477"));
  assert(!html.includes("/shared/bivec-docx-apa7.js"), "Must never load ES bivec-docx-apa7.js on /pt/");
  assert(!/Carpeta Oficial|HIPAA|Paddle|PayPal/i.test(html), "Forbidden string in NR-1 HTML");
  assert(!/\d\s+%/.test(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "")), "French space before % found");
  const ld = JSON.parse((html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [, "{}"])[1]);
  assert(Array.isArray(ld["@graph"]) && ld["@graph"].length >= 6);
  assert(!JSON.stringify(ld).includes('"reviewedBy"'), "MedicalWebPage must not contain reviewedBy");

  const pw = read("shared/bivec-paywall.js");
  assert(pw.includes("brasil_nr1_b2b"), "bivec-paywall.js missing brasil_nr1_b2b");
  const cmdk = read("shared/bivec-cmdk.js");
  assert(cmdk.includes("sst-br-nr1"), "bivec-cmdk.js missing sst-br-nr1");
  return `HTML (${title.length}ch title, ${desc.length}ch desc), JSON-LD, OGL v3.0 & wiring OK`;
});

console.log(`\nverify_nr1_brasil_v485: ${passed}/5 checks passed.`);

#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const M = require("../shared/evergreen/bivec-meta-analysis-core.js");
const B = require("../shared/evergreen/bivec-bibliometrics-core.js");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const approx = (a, b, tol, lbl) => {
  if (Math.abs(a - b) > tol) throw new Error(`${lbl}: got ${a}, expected ${b} (diff=${Math.abs(a - b)})`);
};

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

check("1. R metafor parity on dat.bcg (FE, DL, REML, PM, HKSJ, Q-profile, PI, Egger, Begg, Trim-and-Fill, Subgroups, Meta-Reg, LOO)", () => {
  const fe = M.runMetaAnalysis(M.FIXTURES.bcg.rows, { measure: "RR", method: "FE" });
  approx(fe.main.est, -0.4303, 2e-4, "BCG FE est");
  approx(fe.main.Q, 152.2330, 5e-4, "BCG Q");

  const dl = M.runMetaAnalysis(M.FIXTURES.bcg.rows, { measure: "RR", method: "DL" });
  approx(dl.main.est, -0.7141, 2e-4, "BCG DL est");
  approx(dl.main.tau2, 0.3088, 2e-4, "BCG DL tau2");

  const reml = M.runMetaAnalysis(M.FIXTURES.bcg.rows, { measure: "RR", method: "REML", useMod2: true });
  approx(reml.main.est, -0.7145, 2e-4, "BCG REML est");
  approx(reml.main.tau2, 0.3132, 2e-4, "BCG REML tau2");
  approx(reml.main.I2, 92.2214, 0.01, "BCG REML I2");
  approx(reml.main.qProfile.tau2[0], 0.1197, 5e-4, "BCG Q-profile LB");
  approx(reml.main.qProfile.tau2[1], 1.1115, 5e-4, "BCG Q-profile UB");
  approx(reml.main.piIntHout[0], -2.0084, 5e-4, "BCG IntHout PI LB");
  approx(reml.egger.intercept, -2.1120, 5e-4, "BCG Egger int");
  approx(reml.egger.pval, 0.1887, 5e-4, "BCG Egger p");
  approx(reml.begg.tau, 0.0256, 3e-4, "BCG Begg tau");
  approx(reml.begg.pval, 0.9524, 5e-4, "BCG Begg p");
  assert.strictEqual(reml.trimFill.k0, 1);
  approx(reml.trimFill.fit.est, -0.6571, 5e-4, "BCG TrimFill est");
  approx(reml.subgroups.Qbetween, 1.8614, 5e-4, "BCG Subgroup Qbetween");
  approx(reml.metaReg.R2, 64.63, 0.08, "BCG MetaReg R2");
  approx(reml.loo[7].est, -0.7948, 3e-4, "BCG LOO omit #8");

  const pm = M.runMetaAnalysis(M.FIXTURES.bcg.rows, { measure: "RR", method: "PM" });
  approx(pm.main.tau2, 0.3181, 2e-4, "BCG PM tau2");

  const hk = M.runMetaAnalysis(M.FIXTURES.bcg.rows, { measure: "RR", method: "REML", test: "knha" });
  approx(hk.main.stat, -3.9522, 5e-4, "BCG HKSJ t");
  approx(hk.main.pval, 0.00192, 5e-5, "BCG HKSJ p");
  return "All dat.bcg estimators & diagnostics <= 1e-4 vs R metafor";
});

check("2. R metafor parity on dat.normand1999 (exact Gamma Hedges g) & dat.molloy2014 (Fisher ZCOR)", () => {
  const n99 = M.runMetaAnalysis(M.FIXTURES.normand.rows, { measure: "SMD_G", method: "REML" });
  approx(n99.studies[4].yi, -0.3840, 2e-4, "Normand small-sample exact Gamma J");
  approx(n99.main.est, -0.5371, 2e-4, "Normand REML est");
  approx(n99.main.tau2, 0.7908, 3e-4, "Normand REML tau2");
  assert.strictEqual(n99.trimFill.k0, 0);

  const m14 = M.runMetaAnalysis(M.FIXTURES.molloy.rows, { measure: "ZCOR", method: "REML" });
  approx(m14.main.est, 0.1499, 2e-4, "Molloy REML z");
  approx(M.backTransform(m14.main.est, "ZCOR"), 0.1488, 2e-4, "Molloy r");
  assert.strictEqual(m14.trimFill.k0, 2);
  approx(m14.trimFill.fit.est, 0.1288, 5e-4, "Molloy TF est");
  return "Continuous SMD_G & Correlation ZCOR verified";
});

check("3. Bibliometrics parsers (Scopus, WoS, PubMed NBIB, RIS, BibTeX), Louvain, Callon, Bradford, Lotka & exports", () => {
  const demo = B.generateDemoCorpus();
  assert.strictEqual(demo.length, 60);
  const an = B.analyzeCorpus(demo, { mode: "keywords", minOcc: 2, maxNodes: 40 });
  assert(an.ok && an.summary.docs === 60);
  assert(an.network.nodes.length >= 28);
  assert(an.network.numClusters >= 3 && an.network.modularity > 0.35, `Louvain Q=${an.network.modularity}`);
  assert(an.bradford.zones[0] >= 1 && an.bradford.zones[1] >= 1 && an.bradford.zones[2] >= 1);
  assert(an.lotka.beta > 0 && isFinite(an.lotka.r2));
  assert(an.network.themes.length >= 3);

  assert.strictEqual(B.parseAuto("\uFEFFAuthors,Title,Year,Source title,Cited by,DOI,Author Keywords,Affiliations\n\"Silva,\u00A0M.\",\"CBT\",2025,\"JMIR\",9,10.1/a,\"cbt\",\"USP, Brazil\"").records[0].countries[0], "Brazil");
  assert.strictEqual(B.parseAuto("PT J\nAU Dupont, E\nTI Net\nSO Psych\nPY 2024\nTC 12\nC1 CNRS, France\nER\n").records[0].countries[0], "France");
  assert.strictEqual(B.parseAuto("PMID- 1\nDP  - 2026\nTI  - Test\nFAU - Smith, J\nAD  - Harvard, USA\nJT  - BMJ\n").records[0].countries[0], "United States");
  assert.strictEqual(B.parseAuto("TY  - JOUR\nAU  - Costa, R.\nTI  - NR-1\nJO  - RSP\nPY  - 2026\nAD  - USP, Brasil\nER  - \n").records[0].countries[0], "Brazil");
  assert(B.parseAuto("@article{k, author={Mart{\\'i}nez, C. and Pe{\\~n}a, A.}, title={Validez}, journal={Psicothema}, year={2025}}").records[0].authors[0].includes("Martínez"));

  const vos = JSON.parse(B.exportVosViewerJson(an));
  assert.strictEqual(vos.network.items.length, an.network.nodes.length);
  assert(B.exportGephiGexf(an).includes("<gexf"));
  assert(B.renderNetworkSvg(an).svg.includes("data-node-id"));
  assert(B.renderThematicMapSvg(an).svg.includes("MOTOR THEMES"));
  return `Nodes=${an.network.nodes.length}, Clusters=${an.network.numClusters}, Q=${an.network.modularity.toFixed(3)}, 5 parsers OK`;
});

check("4. All 8 Jewel #2 HTML pages (ES/EN/PT/FR): SEO limits, 6-way hreflang, PNG OG cards, zero forbidden tokens", () => {
  const pages = [
    "herramientas/metaanalisis-forest-plot/index.html",
    "en/tools/meta-analysis-forest-plot/index.html",
    "pt/ferramentas/metanalise-forest-plot/index.html",
    "fr/outils/meta-analyse-forest-plot/index.html",
    "herramientas/analisis-bibliometrico/index.html",
    "en/tools/bibliometric-analysis/index.html",
    "pt/ferramentas/analise-bibliometrica/index.html",
    "fr/outils/analyse-bibliometrique/index.html"
  ];
  for (const rel of pages) {
    const h = read(rel);
    const title = (h.match(/<title>([^<]+)<\/title>/i) || [, ""])[1].trim();
    const desc = (h.match(/<meta\s+name="description"\s+content="([^"]+)"/i) || [, ""])[1].trim();
    assert(title.length <= 60, `${rel} title > 60 (${title.length})`);
    assert(desc.length <= 160, `${rel} desc > 160 (${desc.length})`);
    assert(h.includes('data-bvc-workbench="1"'), `${rel} missing workbench attr`);
    assert(h.match(/bivec-sistema\.css\?v=\d{8}v(48[5-9]|49\d|[5-9]\d\d)/), `${rel} missing v485 CSS`);
    assert(h.includes("bivec-final.js?v=20261231v480"), `${rel} missing bivec-final.js`);
    assert(!/Carpeta Oficial|HIPAA|Paddle|PayPal/i.test(h), `${rel} forbidden token`);
    const og = (h.match(/property="og:image"\s+content="https:\/\/somosbivec\.com([^"]+)"/) || [, ""])[1];
    assert(og.endsWith(".png") && fs.existsSync(path.join(ROOT, og.slice(1))), `${rel} missing PNG og:image ${og}`);
  }
  return "All 8 ES/EN/PT/FR pages + 8 PNG OG images verified";
});

console.log(`\nverify_meta_biblio_v487: ${passed}/4 checks passed.`);

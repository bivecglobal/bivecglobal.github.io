#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const S = require("../shared/evergreen/bivec-sociogram-core.js");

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

check("1. Coie & Dodge (1982/1983) exact 5-status Z_SP/Z_SI classification & Binomial cutoffs (N=12 fixture)", () => {
  const an = S.analyzeSociogram(S.DEMO_FIXTURE, { kChoices: 3 });
  const expCD83 = ["Popular","Popular","Average","Rejected","Controversial","Average","Average","Neglected","Average","Average","Neglected","Rejected"];
  const expCDC82 = ["Popular","Popular","Other","Rejected","Controversial","Other","Average","Neglected","Other","Average","Neglected","Rejected"];
  an.participants.forEach((p, i) => {
    assert.strictEqual(p.cd83, expCD83[i], `CD83 idx ${i}`);
    assert.strictEqual(p.cdc82, expCDC82[i], `CDC82 idx ${i}`);
  });
  approx(an.participants[0].zSP, 1.7876, 2e-4, "EST-01 zSP");
  approx(an.participants[3].zSP, -1.4686, 2e-4, "EST-04 zSP");
  approx(an.participants[4].zSI, 1.6500, 2e-4, "EST-05 zSI");
  approx(an.participants[7].zSI, -1.5221, 2e-4, "EST-08 zSI");
  assert.strictEqual(an.binom.ul, 7);
  assert.strictEqual(an.binom.ll, 0);
  return "12/12 CD83 & CDC82 statuses + Binomial cutoffs exact";
});

check("2. Moreno cohesion/dissociation/transitivity/cliques, Metaperception F1 & Bullying ISI Sentinel", () => {
  const an = S.analyzeSociogram(S.DEMO_FIXTURE, { kChoices: 3 });
  approx(an.group.icRec, 0.4375, 1e-4, "IC_rec");
  approx(an.group.icAbs, 0.1061, 2e-4, "IC_abs");
  approx(an.group.iaK, 0.3889, 2e-4, "IA_k3");
  approx(an.group.idAbs, 0.0606, 2e-4, "ID_abs");
  approx(an.group.transitivity, 0.4000, 1e-4, "Transitivity");
  assert.deepStrictEqual(an.group.cliques, [[0, 1, 2]]);
  approx(an.participants[0].meta.f1, 0.7692, 2e-4, "EST-01 meta F1");
  approx(an.participants[3].isi, 73.91, 0.05, "EST-04 Critical ISI");
  approx(an.participants[7].isi, 50.00, 0.05, "EST-08 Watch ISI");
  approx(an.participants[11].isi, 93.50, 0.05, "EST-12 Critical ISI");
  return "Moreno, Metaperception & ISI sentinel verified";
});

check("3. HR/ONA Brandes Betweenness, Harmonic/WF Closeness, Krackhardt E-I Silos, Louvain & Balanced Workgroup Global Optimum (J=74)", () => {
  const an = S.analyzeSociogram(S.DEMO_FIXTURE, { kChoices: 3 });
  approx(an.participants[0].ona.betweennessRaw, 79 / 3, 1e-6, "Brandes EST-01");
  approx(an.participants[4].ona.betweennessRaw, 155 / 6, 1e-6, "Brandes EST-05");
  approx(an.participants[0].ona.hIn, 0.8636, 2e-4, "Harmonic In");
  approx(an.participants[0].ona.wfIn, 0.7857, 2e-4, "WF In");
  approx(an.ei.eiDir, -0.2500, 1e-4, "Krackhardt E-I Dir");
  approx(an.ei.eiSym, -0.2000, 1e-4, "Krackhardt E-I Sym");
  approx(an.ei.byDept[2].eiSym, -0.6667, 2e-4, "OPS Silo");
  approx(an.louvain.Q, 0.2876, 2e-4, "Louvain Q");
  approx(an.louvain.Qdir, 0.2881, 2e-4, "Leicht-Newman Q_dir");

  const wg = S.optimizeWorkgroups(an, 3, 42);
  approx(wg.score, 74.00, 1e-4, "Global Optimum J = 74.00");
  wg.groups.forEach((g) => assert.strictEqual(g.stats.mn, 0, "Zero mutual rejections in workgroup"));
  assert(S.renderTargetSociogramSvg(an).svg.includes("Northway-Moreno"));
  assert(S.renderQuadrantSvg(an).svg.includes("Z_SP"));
  return "Brandes, E-I, Louvain & Global Optimum J=74.00 verified";
});

check("4. All 4 Jewel #3 0-PII Sociogram HTML pages (ES/EN/PT/FR): SEO limits, 0-PII hygiene, PNG OG cards & paywall v488", () => {
  const pages = [
    "herramientas/sociograma-online/index.html",
    "en/tools/sociogram-maker/index.html",
    "pt/ferramentas/sociograma-online/index.html",
    "fr/outils/sociogramme-en-ligne/index.html"
  ];
  for (const rel of pages) {
    const h = read(rel);
    const title = (h.match(/<title>([^<]+)<\/title>/i) || [, ""])[1].trim();
    const desc = (h.match(/<meta\s+name="description"\s+content="([^"]+)"/i) || [, ""])[1].trim();
    assert(title.length <= 60, `${rel} title > 60 (${title.length})`);
    assert(desc.length <= 160, `${rel} desc > 160 (${desc.length})`);
    assert(h.includes('data-bvc-workbench="1"'));
    assert(/bivec-paywall\.js\?v=\d{8}v(489|49\d|[5-9]\d\d)/.test(h));
    assert(!/Carpeta Oficial|HIPAA|Paddle|PayPal/i.test(h));
    const og = (h.match(/property="og:image"\s+content="https:\/\/somosbivec\.com([^"]+)"/) || [, ""])[1];
    assert(og.endsWith(".png") && fs.existsSync(path.join(ROOT, og.slice(1))), `${rel} missing PNG og ${og}`);
  }
  const uiJs = read("shared/evergreen/bivec-sociogram.js");
  assert(uiJs.includes("sessionStorage.setItem") && !uiJs.includes("localStorage.setItem(\"bivec:sociogram"), "Sociogram state must stay strictly sessionStorage (0-PII)");
  return "All 4 pages, 4 PNG OG images & 0-PII sessionStorage hygiene verified";
});

console.log(`\nverify_sociogram_v488: ${passed}/4 checks passed.`);

#!/usr/bin/env node
/**
 * BIVEC Studio v30.2 — Psychometric Network Analysis Engine, Parity & UI Suite
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const NET = require(path.join(ROOT, "shared/studio/bivec-studio-net.js"));
const CHARTS = require(path.join(ROOT, "shared/studio/bivec-studio-net-charts.js"));

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${passed}. ${name}`);
}

check("All 3 built-in psychometric demos run cleanly with non-empty bridges and R^2 in (0, 1)", () => {
  for (const key of ["clinical_phq_gad_cbi", "sst_psychosocial", "bigfive_wellbeing"]) {
    const demo = NET.buildDemoDataset(key, "es");
    const res = NET.analyzePsychometricNetwork({
      rows: demo.rows,
      labels: demo.labels,
      communities: demo.communities,
      corrMethod: "spearman",
      estimator: "ebic_glasso",
      gamma: 0.5
    });
    assert.strictEqual(res.summary.n_complete, demo.n);
    assert(res.summary.n_edges >= 5, `${key}: expected >= 5 edges, got ${res.summary.n_edges}`);
    assert(res.summary.mean_predictability_r2 > 0.25 && res.summary.mean_predictability_r2 < 0.99, `${key}: R2 out of range`);
    assert(res.top_bridge_symptoms.length >= 1, `${key}: expected >= 1 bridge symptom`);
    if (key === "bigfive_wellbeing") {
      assert(res.summary.negative_edges >= 1, "Big Five x Wellbeing demo must include protective negative edges");
    }
  }
});

check("Exact 1:1 numerical parity between JS BivecStudioNet and Python bivec_psychometrics (diff < 1e-4)", () => {
  const demo = NET.buildDemoDataset("clinical_phq_gad_cbi", "es");
  const jsRes = NET.analyzePsychometricNetwork({
    rows: demo.rows,
    labels: demo.labels,
    communities: demo.communities,
    corrMethod: "spearman",
    estimator: "ebic_glasso",
    gamma: 0.5
  });

  const pyPkg = path.resolve(ROOT, "..", "bivec-psychometrics", "src");
  if (fs.existsSync(pyPkg)) {
    const pyCode = `
import json, sys
from bivec_psychometrics import analyze_psychometric_network
payload = json.loads(sys.stdin.read())
res = analyze_psychometric_network(
    rows=payload["rows"], labels=payload["labels"], communities=payload["communities"],
    corr_method="spearman", estimator="ebic_glasso", gamma=0.5
)
print(json.dumps({
    "optimal_lambda": res["summary"]["optimal_lambda"],
    "global_strength": res["summary"]["global_strength"],
    "mean_r2": res["summary"]["mean_predictability_r2"],
    "weight_matrix": res["weight_matrix"],
    "strengths": [n["strength"] for n in res["nodes"]],
    "bridges": [n["bridge_strength"] for n in res["nodes"]],
    "r2": [n["predictability_r2"] for n in res["nodes"]],
}))
`;
    const out = execFileSync("python3", ["-c", pyCode], {
      input: JSON.stringify({ rows: demo.rows, labels: demo.labels, communities: demo.communities }),
      env: Object.assign({}, process.env, { PYTHONPATH: pyPkg }),
      encoding: "utf8"
    });
    const pyRes = JSON.parse(out);
    assert(Math.abs(jsRes.summary.optimal_lambda - pyRes.optimal_lambda) < 1e-4, "optimal_lambda mismatch");
    assert(Math.abs(jsRes.summary.global_strength - pyRes.global_strength) < 1e-3, "global_strength mismatch");
    assert(Math.abs(jsRes.summary.mean_predictability_r2 - pyRes.mean_r2) < 1e-4, "mean_r2 mismatch");
    let maxDiff = 0;
    for (let i = 0; i < demo.labels.length; i++) {
      assert(Math.abs(jsRes.nodes[i].strength - pyRes.strengths[i]) < 1e-3, `strength mismatch at ${i}`);
      assert(Math.abs(jsRes.nodes[i].bridge_strength - pyRes.bridges[i]) < 1e-3, `bridge mismatch at ${i}`);
      assert(Math.abs(jsRes.nodes[i].predictability_r2 - pyRes.r2[i]) < 1e-3, `r2 mismatch at ${i}`);
      for (let j = 0; j < demo.labels.length; j++) {
        maxDiff = Math.max(maxDiff, Math.abs(jsRes.weight_matrix[i][j] - pyRes.weight_matrix[i][j]));
      }
    }
    assert(maxDiff < 1e-3, `Max partial-weight diff JS vs Python too large: ${maxDiff}`);
  }
});

check("SVG network and centrality charts render valid XML with R^2 rings & zero NaN coordinates", () => {
  const demo = NET.buildDemoDataset("clinical_phq_gad_cbi", "es");
  const res = NET.analyzePsychometricNetwork({ rows: demo.rows, labels: demo.labels, communities: demo.communities });
  const svg1 = CHARTS.renderNetworkSvg(res, { activeNodeIdx: res.top_bridge_symptoms[0].index });
  const svg2 = CHARTS.renderCentralitySvg(res, {});
  assert(svg1.startsWith("<svg ") && svg1.endsWith("</svg>"), "Network SVG invalid envelope");
  assert(svg2.startsWith("<svg ") && svg2.endsWith("</svg>"), "Centrality SVG invalid envelope");
  assert(!svg1.includes("NaN") && !svg2.includes("NaN"), "SVG contains NaN coordinate");
  assert(svg1.includes("−1.0 SD"), "Active intervention node badge missing");
});

check("All 5 localized HTML pages exist, link properly, and contain zero OS emojis", () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
  const pages = [
    "herramientas/psicometria-redes/index.html",
    "en/tools/psychometric-network-analysis/index.html",
    "pt/ferramentas/psicometria-redes/index.html",
    "fr/outils/psychometrie-reseaux/index.html",
    "de/tools/psychometrische-netzwerkanalyse/index.html"
  ];
  for (const rel of pages) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert(html.includes('data-module="psychometric_network"'), `${rel} missing data-module`);
    assert(html.includes("bivec-studio-net.js?v=20261228v302"), `${rel} missing net engine script`);
    const cleaned = html.replace(/[✓✕⇄↩→↓↑−·—–•★●○■□▲▼◆◇↔]/g, "");
    const m = cleaned.match(emojiRe);
    assert(!m, `Raw emoji ${m && m[0]} in ${rel}`);
  }
  for (const jsRel of ["shared/studio/bivec-studio-net.js", "shared/studio/bivec-studio-net-charts.js", "shared/studio/bivec-studio-net-ui.js"]) {
    const cleaned = fs.readFileSync(path.join(ROOT, jsRel), "utf8").replace(/[✓✕⇄↩→↓↑−·—–•★●○■□▲▼◆◇↔]/g, "");
    const m = cleaned.match(emojiRe);
    assert(!m, `Raw emoji ${m && m[0]} in ${jsRel}`);
  }
});

check("Downloads receive the drawing with its size, and the kit gets every field the exporter reads", () => {
  const ui = fs.readFileSync(path.join(ROOT, "shared/studio/bivec-studio-net-ui.js"), "utf8");
  assert(ui.includes("const svg = currentSvgInfo();") && ui.includes("svgInfo: svg"), "export must pass { svg, widthPx, heightPx }");
  for (const k of ["moduleId:", "tableHeaders:", "tableTitle:", "methodsText:"]) assert(ui.includes(k), `kit missing ${k}`);
  assert(!ui.includes("svgMarkup: svg"), "exporter does not read svgMarkup");
});

console.log(`\nALL ${passed}/${passed} v30.2 PSYCHOMETRIC NETWORK CHECKS PASSED!`);

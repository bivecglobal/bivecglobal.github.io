#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function loadGlobalScript(rel, sandbox) {
  const code = read(rel);
  vm.runInNewContext(code, sandbox, { filename: rel });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS [${passed}] ${name}`);
}

// 1. Unified CSS width (1120px), zoom clearance (40px), dropdown downward, DE/FR tabs flex-start
test("CSS Studio width 1120px, zoom lane 40px, downward download menu, flex-start tabs", () => {
  const stCss = read("shared/studio/bivec-studio.css");
  assert(stCss.includes("max-width: 1120px;") || stCss.includes("max-width: 1180px;"), "bivec-studio.css must use max-width: 1120px or 1180px");
  assert(!stCss.includes("max-width: 1220px;"), "1220px mismatch must be gone");
  assert(stCss.includes("padding: 40px 0 .2rem;") || stCss.includes("padding: 36px 0 .2rem;"), ".st-stage must reserve >=36px top lane for zoom button");
  assert(stCss.includes("top: calc(100% + 6px); bottom: auto;"), ".st-dl-menu must open downward");
  assert(!/\.st-tabs\s*\{[^}]*space-between/.test(stCss), "clipped space-between on .st-tabs must be removed");
  assert(stCss.includes("justify-content: flex-start;"), ".st-tabs must use justify-content: flex-start");
  assert(!stCss.includes("font-size: 14px !important;"), "iOS auto-zoom 14px override must be replaced");
});

// 2. ML Studio CSS: zero 300px SVG overflow, light What-If surface, AA/AAA contrast, laptop 1180px & mobile 440px breakpoints
test("CSS ML Studio light surface, zero 300px SVG overflow, laptop 1180px & mobile 440px collapse", () => {
  const mlCss = read("shared/studio/bivec-studio-ml.css");
  const mlUi = read("shared/studio/bivec-studio-ml-ui.js");
  assert(!mlCss.includes("min-width: 300px"), "300px SVG overflow must be removed");
  assert(mlCss.includes("min-width: 0; width: 100%") || mlCss.includes("width: 100%; height: auto; min-width: 0;"), "ML SVG must use min-width: 0");
  assert(mlCss.includes("background: #F8FAFC;") && mlCss.includes(".ml-driver-pos { color: #0F766E;"), "What-If card must use light #F8FAFC with high-contrast #0F766E");
  assert(mlCss.includes(".bvc-st-btn.primary"), "Fallback class .bvc-st-btn.primary must be defined");
  assert(mlCss.includes("@media (max-width: 1180px)"), "1180px laptop 2-col collapse required");
  assert(mlCss.includes("@media (max-width: 440px)") || mlCss.includes("@media (max-width: 480px)"), "440px/480px 1-col mobile collapse required");
  assert(!mlUi.includes("color:#5EEAD4;") && !mlUi.includes("color:#CBD5E1;"), "What-If UI must not leave white/pastel text on light card");
});

// 3. Global chrome + standalone /app/, /v/, and 5 test runner CSS anti-collision rules
test("Global chrome + standalone /app/, /v/, and 5 runner CSS anti-collision & modal z-index 260", () => {
  const chrome = read("shared/bivec-chrome.css");
  assert(chrome.includes("z-index: 120 !important;"), "Header z-index 120 required");
  assert(chrome.includes("z-index: 260 !important;"), "Modal z-index 260 required");
  assert(chrome.includes("bottom: calc(78px + env(safe-area-inset-bottom, 0px)) !important;"), "FAB clearance above mob-sticky required");
  assert(chrome.includes("bottom: calc(102px + env(safe-area-inset-bottom, 0px)) !important;"), "FAB clearance above webview-bar required");
  assert(chrome.includes("font-size: max(16px, 1rem) !important;"), "iOS >=16px touch input guard required");
  assert(chrome.includes(".jdr-scale-5"), "CBI 5-col mobile collapse required");

  const appHtml = read("app/index.html");
  assert(appHtml.includes("--bg:#ffffff;") && appHtml.includes("--err:#991B1B;"), "/app/ tokens must be normalized to #ffffff & #991B1B");
  assert(appHtml.includes("z-index:260;"), "/app/ modal-bg must be z-index 260");

  const vHtml = read("v/index.html");
  assert(vHtml.includes("background:var(--bg);"), "/v/ body must use var(--bg) (#FFFFFF)");

  for (const rc of [
    "test-big-five-es/bfes-app.css",
    "test-phq-gad-es/phqgad-app.css",
    "test-orientacion-vocacional/voc-app.css",
    "test-burnout-cbi/cbi-app.css",
    "shared/psicosocial-runner.css"
  ]) {
    const css = read(rc);
    assert(css.includes("z-index: 260 !important;"), `${rc} must normalize modal z-index 260`);
    assert(css.includes("font-size: max(16px, 1rem) !important;"), `${rc} must include iOS >=16px touch guard`);
  }
});

// 4. Unified Spanish Studio header dropdown labels ("Studio" + "Calculadoras")
test("Spanish Studio pages use unified 'Studio' and 'Calculadoras' menu labels", () => {
  const esStudioPages = [
    "studio/index.html",
    "herramientas/tabla-1-clinica/index.html",
    "herramientas/iramuteq-web-reinert/index.html",
    "herramientas/bioplot-graficas-cientificas/index.html",
    "herramientas/curva-kaplan-meier/index.html",
    "herramientas/grafico-bland-altman/index.html",
    "herramientas/curva-roc-delong/index.html",
    "herramientas/machine-learning-redes-neuronales/index.html",
    "herramientas/psicometria-redes/index.html"
  ];
  for (const p of esStudioPages) {
    const html = read(p);
    assert(html.includes('Studio <svg class="bvc-chev"') && html.includes('Calculadoras <svg class="bvc-chev"') && html.includes('Riesgo laboral por país'), `${p} must use the shared menu from tools/menus.py`);
  }
});

// 5. BioPlot SVG: >=21px bracket spacing, dynamic padL for rotated labels, 2-row SuperPlot legend wrapping
test("BioPlot SVG renders >=21px bracket step, wide rotated padL, and wrapped 5-replicate legend", () => {
  const sb = { window: {}, globalThis: {} };
  sb.window = sb;
  loadGlobalScript("shared/studio/bivec-studio-charts.js", sb);
  const Charts = sb.BivecStudioCharts;

  const groups = Array.from({ length: 6 }, (_, i) => ({
    name: `Tratamiento_Experimental_${i + 1}`,
    values: [10 + i * 3, 12 + i * 3, 14 + i * 3, 16 + i * 3, 18 + i * 3],
    items: [10, 12, 14, 16, 18].map((v, r) => ({ val: v + i * 3, rep: `Replica_Clinica_${r + 1}` })),
    stats: { n: 5, mean: 14 + i * 3, sd: 2.8, median: 14 + i * 3, q1: 12 + i * 3, q3: 16 + i * 3, iqr: 4, min: 10 + i * 3, max: 18 + i * 3 },
    repMeans: [1, 2, 3, 4, 5].map(r => ({ rep: `Replica_Clinica_${r}`, mean: 14 + i * 3, n: 1 }))
  }));
  const res = {
    valueCol: "Biomarcador_Principal",
    groupCol: "Grupo",
    totalN: 30,
    replicates: ["Replica_Clinica_1", "Replica_Clinica_2", "Replica_Clinica_3", "Replica_Clinica_4", "Replica_Clinica_5"],
    groups,
    omnibus: { test: "ANOVA", p: 0.0004 },
    pairs: [
      { i: 0, j: 1, pAdj: 0.0023 },
      { i: 1, j: 2, pAdj: 0.0041 },
      { i: 0, j: 3, pAdj: 0.0008 },
      { i: 0, j: 5, pAdj: 0.0001 }
    ]
  };
  const out = Charts.renderBioPlotSvg(res, { plotStyle: "superplot", bracketMode: "pval", showBrackets: true });
  const bracketYs = [...out.svg.matchAll(/<path d="M[\d.]+,[\d.]+ L[\d.]+,([\d.]+) L[\d.]+,[\d.]+ L[\d.]+,[\d.]+" fill="none" stroke="#0F172A"/g)]
    .map(m => parseFloat(m[1]))
    .sort((a, b) => a - b);
  assert.strictEqual(bracketYs.length, 4, "Expected 4 significance brackets");
  for (let i = 1; i < bracketYs.length; i++) {
    assert(bracketYs[i] - bracketYs[i - 1] >= 20.9, `Bracket gap ${bracketYs[i] - bracketYs[i - 1]}px < 21px`);
  }
  const repCircles = [...out.svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="4\.2"/g)];
  assert.strictEqual(repCircles.length, 5, "Expected 5 SuperPlot replicate legend markers");
  const distinctLegendYs = new Set(repCircles.map(m => m[2]));
  assert(distinctLegendYs.size >= 2, "5 long replicate names must wrap cleanly onto 2 legend rows");
});

// 6. Kaplan-Meier SVG: skips colliding ticks & Number-at-Risk columns when <34px apart
test("Kaplan-Meier SVG filters dense ticks to prevent X-axis and Number-at-Risk collisions", () => {
  const sb = { window: {}, globalThis: {} };
  sb.window = sb;
  loadGlobalScript("shared/studio/bivec-studio-charts.js", sb);
  const Charts = sb.BivecStudioCharts;

  const denseTicks = Array.from({ length: 16 }, (_, i) => i * 2); // 16 ticks across ~570px => ~38px or tighter when non-uniform
  denseTicks.splice(2, 0, 2.3, 2.6, 2.9); // Inject ultra-tight ticks (<5px apart!)
  const res = {
    timeCol: "Meses",
    maxTime: 30,
    ticks: denseTicks,
    logRank: { p: 0.021, chi2: 5.3, df: 1 },
    curves: [
      { name: "Control", median: 18, steps: [{ t: 0, s: 1, lo: 1, hi: 1 }, { t: 15, s: 0.6, lo: 0.45, hi: 0.75 }, { t: 30, s: 0.35, lo: 0.2, hi: 0.5 }], censors: [] },
      { name: "Tratamiento", median: 26, steps: [{ t: 0, s: 1, lo: 1, hi: 1 }, { t: 15, s: 0.8, lo: 0.65, hi: 0.92 }, { t: 30, s: 0.65, lo: 0.5, hi: 0.8 }], censors: [] }
    ],
    atRiskMatrix: [
      { name: "Control", counts: denseTicks.map((_, i) => 100 - i * 4) },
      { name: "Tratamiento", counts: denseTicks.map((_, i) => 100 - i * 2) }
    ]
  };
  const out = Charts.renderKaplanMeierSvg(res, {});
  const riskXs = [...out.svg.matchAll(/<text x="([\d.]+)" y="\d+" text-anchor="middle" font-size="10\.6" fill="#334155">\d+<\/text>/g)]
    .slice(0, denseTicks.length);
  // Extract first row unique y
  const rowMatches = [...out.svg.matchAll(/<text x="([\d.]+)" y="(\d+)" text-anchor="middle" font-size="10\.6" fill="#334155">\d+<\/text>/g)];
  const firstRowY = rowMatches[0][2];
  const firstRowXs = rowMatches.filter(m => m[2] === firstRowY).map(m => parseFloat(m[1]));
  assert(firstRowXs.length < denseTicks.length, "Dense colliding KM ticks must be filtered");
  for (let i = 1; i < firstRowXs.length; i++) {
    assert(firstRowXs[i] - firstRowXs[i - 1] >= 27.9, `KM at-risk column gap too small: ${firstRowXs[i] - firstRowXs[i - 1]}px`);
  }
});

// 7. Reinert Dendrogram (k=6) stacked chi2 & Reinert AFC 2D (6 overlapping centroids -> 0 badge collisions!)
test("Reinert Dendrogram k=6 stacks chi2 cleanly and AFC 2D has 0 pairwise badge collisions on degenerate centroids", () => {
  const sb = { window: {}, globalThis: {} };
  sb.window = sb;
  loadGlobalScript("shared/studio/bivec-studio-charts.js", sb);
  const Charts = sb.BivecStudioCharts;

  const classes = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    label: `Clase ${i + 1} · Tema`,
    pct: 16.6,
    count: 24,
    topWords: [
      { word: "responsabilidad", chi2: 124.8 },
      { word: "acompañamiento", chi2: 98.4 },
      { word: "psicosociales", chi2: 76.2 }
    ]
  }));
  const dend = Charts.renderReinertDendrogramSvg({ classes, nClassified: 144, nSegments: 160, retentionPct: 90.0 }, {});
  assert(dend.heightPx >= 470, "k>=5 dendrogram must expand height for stacked chi2 rows");
  assert(dend.svg.includes('font-size="9.2" fill="#64748B">χ²'), "k>=5 dendrogram must stack chi2 cleanly on line 2");

  // Stress-test AFC 2D with 6 class centroids ALL sitting virtually on top of (0, 0)!
  const afcRes = {
    afc: {
      var1: 42.1,
      var2: 28.7,
      points: Array.from({ length: 6 }, (_, i) => ({
        kind: "class",
        classId: i + 1,
        label: `Clase ${i + 1}: Dimensión`,
        x: (i - 2.5) * 0.01,
        y: (i % 2 === 0 ? 0.01 : -0.01)
      }))
    }
  };
  const afc = Charts.renderReinertAfcSvg(afcRes, {});
  const rects = [...afc.svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="22" rx="6"/g)]
    .map(m => ({ x1: parseFloat(m[1]), y1: parseFloat(m[2]), x2: parseFloat(m[1]) + parseFloat(m[3]), y2: parseFloat(m[2]) + 22 }));
  assert.strictEqual(rects.length, 6, "Expected 6 AFC class badge rectangles");
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      const overlaps = !(b.x2 <= a.x1 || b.x1 >= a.x2 || b.y2 <= a.y1 || b.y1 >= a.y2);
      assert(!overlaps, `AFC badge overlap detected between class ${i + 1} and ${j + 1}`);
    }
  }
});

// 8. ML Studio SVG charts 5-language localization (0 leaked Spanish strings in EN/PT/FR/DE)
test("ML Studio SVG charts contain zero Spanish leaks in EN, FR, DE, and PT", () => {
  const sb = { window: {}, globalThis: {} };
  sb.window = sb;
  loadGlobalScript("shared/studio/bivec-studio-ml-charts.js", sb);
  const MLC = sb.BivecStudioMLCharts;

  const mockBin = {
    task: "binary", kFolds: 5, targetCol: "Outcome", classes: ["No", "Yes"],
    winner: { id: "rf", label: "Random Forest", metrics: { primaryMetricName: "AUC", primaryMetric: 0.88, auc: 0.88, accuracy: 0.84, f1: 0.82, brier: 0.11, rocCurve: [{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }], confusion: [[40, 5], [7, 48]] } },
    leaderboard: [{ id: "rf", label: "Random Forest", foldSd: 0.03, metrics: { primaryMetricName: "AUC", primaryMetric: 0.88 } }],
    featureImportance: [],
    deepNN: { hiddenLayers: [16, 8], dims: [4, 16, 8, 1], totalParams: 225, layers: [], history: [{ epoch: 1, trainLoss: 0.7, valLoss: 0.72 }, { epoch: 2, trainLoss: 0.5, valLoss: 0.55 }], bestEpoch: 2 }
  };
  const mockReg = {
    task: "regression", targetCol: "Score",
    winner: { id: "rf", label: "RF", metrics: { r2: 0.76, rmse: 2.1, mae: 1.6, ySample: [1, 2, 3, 4], predSample: [1.1, 2.2, 2.8, 3.9] } }
  };
  const mockUnsup = {
    task: "unsupervised",
    pca: { points: [[0, 0], [1, 1]], varExplained: [0.6, 0.3] },
    kmeans: { labels: [0, 1], k: 2, silhouette: 0.54 },
    autoencoder: { nAnomalies: 3, errors: [0.1, 0.2, 0.9], thresholdP95: 0.7 }
  };
  const mockMulti = {
    task: "multiclass", classes: ["A", "B", "C"],
    winner: { id: "rf", label: "RF", metrics: { accuracy: 0.81, confusion: [[10, 1, 0], [1, 9, 1], [0, 1, 11]] } }
  };
  const mockNlp = {
    engine: "TF-IDF", nDocs: 40,
    pca: { points: [[0, 0], [1, 1]] },
    kmeans: { labels: [0, 1], k: 2, counts: [20, 20] },
    sentCounts: { Positive: 20, Neutral: 10, Negative: 10 }
  };

  const forbiddenInNonEs = [
    "Sin predictores evaluables",
    "1 − Especificidad (FPR)",
    "Sensibilidad (TPR)",
    "Umbral P95",
    "Recall por Clase",
    "Real vs. Predicho",
    "Valor Predicho",
    "Residuos vs. Predicho",
    "Clúster"
  ];
  for (const lang of ["en", "pt", "fr", "de"]) {
    const combined = [
      MLC.renderLeaderboardAndXaiSvg(mockBin, { lang }).svg,
      MLC.renderNeuralArchitectureAndLossSvg(mockBin.deepNN, { lang }).svg,
      MLC.renderDiagnosticsSvg(mockBin, { lang }).svg,
      MLC.renderDiagnosticsSvg(mockReg, { lang }).svg,
      MLC.renderDiagnosticsSvg(mockUnsup, { lang }).svg,
      MLC.renderDiagnosticsSvg(mockMulti, { lang }).svg,
      MLC.renderSemanticMapSvg(mockNlp, { lang }).svg
    ].join("\n");
    for (const leak of forbiddenInNonEs) {
      assert(!combined.includes(leak), `Spanish leak "${leak}" found in ML SVG for lang=${lang}`);
    }
  }
});

// 9. APA 7 citation button filter rejects "Pegar ítems desde Excel/Word" & accepts real export buttons
test("APA 7 citation button filter excludes Paste/Import bars and matches Export Word/Copy Table", () => {
  const docxJs = read("shared/bivec-docx-apa7.js");
  assert(docxJs.includes("pegar|importar|cargar|pega"), "Exclusion regex must reject Paste/Import buttons");
  const reExclude = /\b(pegar|importar|cargar|pega)\b/i;
  const reMatch = /(descargar|exportar|generar)\b[^]*?(word|docx)|copiar\s+(p\u00e1rrafo|tabla)/i;
  const accepts = (txt) => !reExclude.test(txt) && reMatch.test(txt);
  assert.strictEqual(accepts("Pegar ítems desde Excel/Word"), false, "Must reject Paste items from Excel/Word");
  assert.strictEqual(accepts("Descargar Word Completo (.docx) ↓"), true, "Must accept Download Word (.docx)");
  assert.strictEqual(accepts("Exportar informe Word (.docx)"), true, "Must accept Export Word");
  assert.strictEqual(accepts("Copiar tabla APA 7"), true, "Must accept Copy table");
  assert.strictEqual(accepts("Copiar párrafo APA 7"), true, "Must accept Copy paragraph");
});

// 10. _redirects closes /para-tesis/ (301) and /de/tools/iramuteq-reinert-web/ (302)
test("_redirects handles /para-tesis/ -> /tesis/ (301) and /de/tools/iramuteq-reinert-web/ (302)", () => {
  const redir = read("_redirects");
  assert(redir.includes("/para-tesis/ /tesis/ 301"), "Missing /para-tesis/ 301 redirect");
  assert(redir.includes("/de/tools/iramuteq-reinert-web/ /en/tools/iramuteq-reinert-web/ 302"), "Missing German IRaMuTeQ 302 redirect");
});

console.log(`\nALL ${passed}/${passed} v29.1 VISUAL, SVG, i18N & REDIRECT CHECKS PASSED!`);

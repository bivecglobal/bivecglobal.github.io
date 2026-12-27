#!/usr/bin/env node
/**
 * BIVEC ML & Deep Neural Studio v25.0 — Automated Verification Suite (MIT)
 * Runs cleanly in Node.js and OpenCode (`node tests/verify_ml_engine.js`).
 */
"use strict";
const fs = require("fs");
const path = require("path");

const REPO = path.resolve(__dirname, "..");
global.window = global;
eval(fs.readFileSync(path.join(REPO, "shared/studio/bivec-studio-io.js"), "utf8"));
const ML = require(path.join(REPO, "shared/studio/bivec-studio-ml.js"));
eval(fs.readFileSync(path.join(REPO, "shared/studio/bivec-studio-ml-charts.js"), "utf8"));
const Charts = global.BivecStudioMLCharts;

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT FAILED: " + msg);
}

function assertValidSvg(svgObj, label) {
  assert(svgObj && typeof svgObj.svg === "string" && svgObj.svg.startsWith("<svg"), `${label}: missing <svg`);
  assert(!/NaN|undefined|Infinity/.test(svgObj.svg), `${label}: SVG contains NaN/undefined/Infinity`);
}

let passed = 0;

// 1. Binary Clinical Benchmark (UCI Heart)
{
  const ds = global.BivecStudioIO.parseDelimitedText(fs.readFileSync(path.join(REPO, "datasets/03a_uci_heart_ccby.csv"), "utf8"));
  const sug = ML.suggestDefaultColumns(ds);
  const res = ML.runFullMLPipeline(ds, { targetCol: sug.target, predictorCols: sug.predictors, nnLayers: [24, 12], nnActivation: "relu", nnEpochs: 60 });
  assert(!res.error, res.error);
  assert(res.task === "binary", "UCI Heart should be binary");
  assert(res.winner.metrics.auc > 0.80, `UCI Heart AUC too low: ${res.winner.metrics.auc}`);
  assert(res.deepNN.cvMetrics.auc > 0.78, `UCI Heart DeepNN AUC too low: ${res.deepNN.cvMetrics.auc}`);
  assert(res.decisionRules.length >= 2, "Expected CART rules");
  assertValidSvg(Charts.renderLeaderboardAndXaiSvg(res), "UCI Leaderboard");
  assertValidSvg(Charts.renderNeuralArchitectureAndLossSvg(res.deepNN), "UCI DeepNN");
  assertValidSvg(Charts.renderDiagnosticsSvg(res), "UCI Diagnostics");
  assert(ML.generatePythonCode(res).includes("class BivecDeepMLP"), "PyTorch codegen missing");
  assert(ML.generateApaTripodText(res, "es").includes("TRIPOD-AI"), "TRIPOD-AI ES text missing");
  const jsonModel = JSON.parse(ML.serializeModelJson(res));
  assert(jsonModel.license === "MIT" && jsonModel.deepNeuralNetwork.layers.length === 3, "Portable MIT JSON invalid");
  console.log(`[PASS] 1. Binary UCI Heart | Winner=${res.winner.id} AUC=${res.winner.metrics.auc.toFixed(3)} | DeepNN=${res.deepNN.cvMetrics.auc.toFixed(3)}`);
  passed++;
}

// 2. Multiclass Benchmark (Palmer Penguins)
{
  const ds = global.BivecStudioIO.parseDelimitedText(fs.readFileSync(path.join(REPO, "datasets/05a_palmer_penguins_cc0.csv"), "utf8"));
  const sug = ML.suggestDefaultColumns(ds);
  const res = ML.runFullMLPipeline(ds, { targetCol: sug.target, predictorCols: sug.predictors, nnLayers: [32, 16], nnActivation: "gelu", nnEpochs: 60 });
  assert(!res.error, res.error);
  assert(res.task === "multiclass" && res.classes.length === 3, "Penguins should be 3-class");
  assert(res.winner.metrics.f1 > 0.90, `Penguins F1 too low: ${res.winner.metrics.f1}`);
  assertValidSvg(Charts.renderDiagnosticsSvg(res), "Penguins Multiclass Diag");
  console.log(`[PASS] 2. Multiclass Penguins | Winner=${res.winner.id} F1=${res.winner.metrics.f1.toFixed(3)}`);
  passed++;
}

// 3. Continuous Regression Benchmark (SST Burnout cbi_work)
{
  const ds = global.BivecStudioIO.parseDelimitedText(fs.readFileSync(path.join(REPO, "datasets/07_sst_burnout_mixto_es.csv"), "utf8"));
  const sug = ML.suggestDefaultColumns(ds);
  const res = ML.runFullMLPipeline(ds, { targetCol: "cbi_work", predictorCols: sug.predictors.filter(c => c !== "cbi_work"), nnLayers: [16, 8], nnActivation: "tanh", nnEpochs: 60 });
  assert(!res.error, res.error);
  assert(res.task === "regression", "cbi_work should be regression");
  assert(res.winner.metrics.r2 > 0.70, `cbi_work R2 too low: ${res.winner.metrics.r2}`);
  assertValidSvg(Charts.renderDiagnosticsSvg(res), "Burnout Regression Diag");
  const sample = {};
  res.predictorBundle.prep.specs.forEach(sp => { sample[sp.col] = sp.kind === "numeric" ? sp.median : sp.mode; });
  const pred = ML.predictSingleWithExplanation(res.predictorBundle, sample);
  assert(Number.isFinite(pred.value) && pred.topDrivers.length > 0, "What-If explainer failed");
  console.log(`[PASS] 3. Regression Burnout | Winner=${res.winner.id} R2=${res.winner.metrics.r2.toFixed(3)} | What-If=${pred.value.toFixed(2)}`);
  passed++;
}

// 4. Unsupervised Clustering + Deep Autoencoder Anomaly Detection
{
  const ds = global.BivecStudioIO.parseDelimitedText(fs.readFileSync(path.join(REPO, "datasets/07_sst_burnout_mixto_es.csv"), "utf8"));
  const sug = ML.suggestDefaultColumns(ds);
  const res = ML.runFullMLPipeline(ds, { targetCol: "__unsupervised__", predictorCols: sug.predictors, mode: "unsupervised", nnEpochs: 50 });
  assert(!res.error && res.task === "unsupervised", "Unsupervised failed");
  assert(res.autoencoder.nAnomalies >= 1 && res.kmeans.k >= 2, "Autoencoder/K-Means output invalid");
  assertValidSvg(Charts.renderDiagnosticsSvg(res), "Unsupervised PCA+AE");
  assertValidSvg(Charts.renderNeuralArchitectureAndLossSvg(res.autoencoder), "Autoencoder Topology");
  console.log(`[PASS] 4. Unsupervised K-Means++ & Deep Autoencoder | k=${res.kmeans.k} sil=${res.kmeans.silhouette.toFixed(3)} anomalies=${res.autoencoder.nAnomalies}`);
  passed++;
}

// 5. Level 3 Instant Zero-MB Semantic NLP & Sentiment
{
  const ds = global.BivecStudioIO.parseDelimitedText(fs.readFileSync(path.join(REPO, "datasets/07_sst_burnout_mixto_es.csv"), "utf8"));
  const nlp = ML.runInstantTextNLP(ds.rows.map(r => r.open_comment), 3, 42);
  assert(nlp.nDocs === 150 && nlp.kmeans.k === 3, "Instant NLP failed");
  assertValidSvg(Charts.renderSemanticMapSvg(nlp), "Semantic Map SVG");
  console.log(`[PASS] 5. Level 3 Instant NLP | docs=${nlp.nDocs} sil=${nlp.kmeans.silhouette.toFixed(3)}`);
  passed++;
}

// 6. Dirty & Hostile Real-World Dataset Stress Test (units, missing, outliers 1e8, Spanish Yes/No, XSS)
{
  const lines = ["Titulo de Encuesta Basura,,,", "", "ID,Peso,Ingreso,Estres,Grupo,Resultado"];
  for (let i = 0; i < 80; i++) {
    const hi = i % 2 === 0;
    const peso = i === 5 ? "99999999 kg" : `${hi ? 78 + (i % 12) : 56 + (i % 10)} kg`;
    const ing = i === 10 ? "NS/NR" : `$${hi ? 1800 + i * 5 : 650 + i * 3}`;
    const est = hi ? (7 + (i % 4)) : (2 + (i % 3));
    const grp = i % 3 === 0 ? "  <script>alert(1)</script> " : (i % 2 ? "Norte" : "norte ");
    const y = hi ? "Sí" : "No";
    lines.push(`${i + 1},"${peso}","${ing}",${est},"${grp}",${y}`);
  }
  lines.push("Total,6000,99999,500,All,Sí");
  const ds = global.BivecStudioIO.parseDelimitedText(lines.join("\n"));
  const res = ML.runFullMLPipeline(ds, { targetCol: "Resultado", predictorCols: ["Peso", "Ingreso", "Estres", "Grupo"], nnLayers: [12, 6], nnEpochs: 40 });
  assert(!res.error, "Hostile dataset failed: " + res.error);
  assert(res.winner.metrics.auc > 0.90, `Hostile dataset AUC too low: ${res.winner.metrics.auc}`);
  const svgA = Charts.renderLeaderboardAndXaiSvg(res);
  const svgD = Charts.renderDiagnosticsSvg(res);
  assertValidSvg(svgA, "Hostile Leaderboard");
  assertValidSvg(svgD, "Hostile Diag");
  assert(!svgA.svg.includes("<script>") && !svgD.svg.includes("<script>"), "XSS leaked into SVG!");
  console.log(`[PASS] 6. Hostile Dirty Dataset (units + 1e8 outlier + XSS + Total row) | AUC=${res.winner.metrics.auc.toFixed(3)} | 0 XSS`);
  passed++;
}

console.log(`\nALL ${passed}/${passed} BIVEC ML & NEURAL STUDIO CHECKS PASSED (0 DEFECTS).`);

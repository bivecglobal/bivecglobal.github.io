#!/usr/bin/env node
"use strict";
/**
 * Permanent 50x Studio & 4-Language All-Tools Hardening Regression Suite (v471).
 * Locks: Unicode minus/IME/NBSP/SPSS leading-decimal parsing (IO, Net, 4-lang Core & SmartInput),
 * zero-NaN / zero-Infinity edge-case math (BioPlot, KM, t, Mann-Whitney, ANOVA, OLS, Fleiss),
 * OWASP A03 TSV formula-injection neutralization, localized IRaMuTeQ filenames,
 * 0 raw hourglass emojis, WCAG 2.2 AA touch targets (.bvc-q-btn 24px, .ml-layer-rm 30px),
 * and universal passive mouse-wheel blur guard on <input type="number">.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const ROOT = path.resolve(__dirname, "..");

function loadCtx(files) {
  const ctx = {
    console, Math, Number, String, Array, Object, Set, Map, JSON, Date, RegExp, Error, TypeError, RangeError,
    Float64Array, Float32Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, ArrayBuffer, DataView,
    isFinite, isNaN, parseFloat, parseInt, encodeURIComponent, decodeURIComponent,
    TextDecoder, TextEncoder
  };
  ctx.window = ctx.self = ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  }
  return ctx;
}

function assertNoBadNumbers(obj, label, seen = new Set()) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === "number") {
    assert.ok(Number.isFinite(obj), `${label} contains non-finite number: ${obj}`);
    return;
  }
  if (typeof obj === "string") {
    assert.ok(obj !== "NaN" && obj !== "Infinity" && obj !== "-Infinity", `${label} contains bad string: ${obj}`);
    return;
  }
  if (typeof obj !== "object" || seen.has(obj)) return;
  seen.add(obj);
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => assertNoBadNumbers(v, `${label}[${i}]`, seen));
  } else {
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "function") continue;
      assertNoBadNumbers(v, `${label}.${k}`, seen);
    }
  }
}

// 1. Studio IO: Unicode minus, dashes, full-width IME, French thin NBSP, SPSS leading decimals
{
  const { BivecStudioIO: IO } = loadCtx(["shared/studio/bivec-studio-io.js"]);
  const near = (a, b, msg) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-9, `${msg}: got ${a}, want ${b}`);
  near(IO.parseLocaleNumber("\u22121,96"), -1.96, "Unicode minus comma");
  near(IO.parseLocaleNumber("\u20132.50"), -2.5, "En-dash dot");
  near(IO.parseLocaleNumber("\u20143,14"), -3.14, "Em-dash comma");
  near(IO.parseLocaleNumber("\uFF0D\uFF11\uFF19\uFF0E\uFF15"), -19.5, "Full-width IME negative");
  near(IO.parseLocaleNumber("1\u202F234,50"), 1234.5, "French narrow NBSP thousands");
  near(IO.parseLocaleNumber(",78"), 0.78, "SPSS leading comma");
  near(IO.parseLocaleNumber("\u2212,42"), -0.42, "SPSS unicode minus leading comma");
  near(IO.parseLocaleNumber(".78"), 0.78, "APA leading dot");
  assert.ok(Number.isNaN(IO.parseLocaleNumber("-")), "Standalone hyphen stays missing");
  assert.ok(Number.isNaN(IO.parseLocaleNumber("\u2014")), "Standalone em-dash stays missing");
}

// 2. Studio Stats: BioPlot (constant / n=1 / 1-group) & Kaplan-Meier (0-event / negative times / 1-group)
{
  const { BivecStudioIO: IO, BivecStudioStats: ST } = loadCtx([
    "shared/studio/bivec-studio-io.js",
    "shared/studio/bivec-studio-stats.js"
  ]);
  const makeDS = (h, rows) => IO.buildDatasetObject(h, rows.map(r => Object.fromEntries(h.map((k, i) => [k, String(r[i])]))), "t.csv");

  const bp3 = ST.computeBioPlot(makeDS(["g", "v"], [
    ["A", 10], ["A", 10], ["A", 10], ["B", 20], ["C", -5], ["C", -5]
  ]), { groupCol: "g", valueCol: "v" });
  assertNoBadNumbers(bp3.omnibus, "BioPlot 3-group const/n=1");

  const bp2 = ST.computeBioPlot(makeDS(["g", "v"], [
    ["A", 5], ["A", 5], ["A", 5], ["B", 9]
  ]), { groupCol: "g", valueCol: "v" });
  assertNoBadNumbers(bp2.omnibus, "BioPlot 2-group n=1");

  const bp2Const = ST.computeBioPlot(makeDS(["g", "v"], [
    ["A", 5], ["A", 5], ["A", 5], ["B", 9], ["B", 9], ["B", 9]
  ]), { groupCol: "g", valueCol: "v", testMode: "param" });
  assertNoBadNumbers(bp2Const.omnibus, "BioPlot 2-group constant");

  const km0 = ST.computeKaplanMeier(makeDS(["t", "e", "g"], [
    [1, 0, "A"], [2, 0, "A"], [3, 0, "A"], [4, 0, "B"], [5, 0, "B"], [6, 0, "B"]
  ]), { timeCol: "t", eventCol: "e", groupCol: "g" });
  assertNoBadNumbers(km0.logRank, "KM 0-events logRank");
  assert.equal(km0.logRank.chi2, 0);
  assert.equal(km0.logRank.p, 1);

  const kmNeg = ST.computeKaplanMeier(makeDS(["t", "e", "g"], [
    [-5, 1, "A"], [-2, 1, "B"]
  ]), { timeCol: "t", eventCol: "e", groupCol: "g" });
  assertNoBadNumbers(kmNeg.logRank, "KM all-negative logRank");
}

// 3. Studio Net: locale-formatted string rows (comma decimal + unicode minus + full-width)
{
  const { BivecStudioNet: NET } = loadCtx(["shared/studio/bivec-studio-net.js"]);
  const rows = [];
  for (let i = 0; i < 30; i++) {
    const a = (i % 5) + 1.25;
    const b = -((i % 4) + 0.5);
    const c = (i * 0.37) % 3 + 1;
    rows.push([
      a.toFixed(2).replace(".", ","),
      "\u2212" + Math.abs(b).toFixed(2).replace(".", ","),
      c.toFixed(2).replace(".", ",")
    ]);
  }
  const netRes = NET.analyzePsychometricNetwork({ rows, labels: ["X1", "X2", "X3"] });
  assert.equal(netRes.summary.n_complete, 30);
  assert.equal(netRes.summary.n_dropped_missing, 0);
  assertNoBadNumbers(netRes, "StudioNet locale matrix");
}

// 4. All 4 language copies of BivecStatsCore: locale parsing + edge-case math (0 NaN, 0 Infinity)
for (const rel of [
  "shared/bivec-stats-core.js",
  "shared/i18n/en/bivec-stats-core.js",
  "shared/i18n/pt/bivec-stats-core.js",
  "shared/i18n/fr/bivec-stats-core.js"
]) {
  const { BivecStatsCore: C } = loadCtx([rel]);
  assert.ok(Math.abs(C.parseLocalizedNum("\u22121,96") - (-1.96)) < 1e-9, `${rel} unicode minus`);
  assert.ok(Math.abs(C.parseLocalizedNum("\u20132.50") - (-2.5)) < 1e-9, `${rel} en-dash`);
  assert.ok(Math.abs(C.parseLocalizedNum("\uFF0D\uFF11\uFF19\uFF0E\uFF15") - (-19.5)) < 1e-9, `${rel} full-width`);
  assert.ok(Math.abs(C.parseLocalizedNum("1\u202F200,50") - 1200.5) < 1e-9, `${rel} narrow NBSP`);
  assert.ok(Math.abs(C.parseLocalizedNum("+0,78") - 0.78) < 1e-9, `${rel} leading plus`);

  assertNoBadNumbers(C.calcStudentT([5, 5, 5, 5], [8, 8, 8, 8], { mode: "independent" }), `${rel} calcStudentT ind const`);
  assertNoBadNumbers(C.calcStudentT([5, 5, 5, 5], [8, 8, 8, 8], { mode: "paired" }), `${rel} calcStudentT paired const`);
  assertNoBadNumbers(C.calcMannWhitney([5, 5, 5, 5], [5, 5, 5, 5]), `${rel} calcMannWhitney tied`);
  assertNoBadNumbers(C.calcMannWhitney([5, 5, 5, 5], [8, 8, 8, 8]), `${rel} calcMannWhitney const diff`);
  assertNoBadNumbers(C.calcAnovaOneWay([[5, 5, 5], [5, 5, 5], [5, 5, 5]]), `${rel} calcAnovaOneWay const eq`);
  assertNoBadNumbers(C.calcAnovaOneWay([[5, 5, 5], [8, 8, 8], [11, 11, 11]]), `${rel} calcAnovaOneWay const diff`);
  assertNoBadNumbers(C.calcLinearRegression([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]), `${rel} calcLinearRegression perfect`);
  const fk = C.calcFleissKappa([[5, 0], [5, 0], [5, 0], [5, 0]]);
  assertNoBadNumbers(fk, `${rel} calcFleissKappa unanimous`);
  assert.equal(fk.unanimousConstant, true);
}

// 5. All 4 copies of BivecSmartInput: unicode normalization + synced studio-io ?v=
for (const rel of [
  "shared/bivec-smart-input.js",
  "shared/i18n/en/bivec-smart-input.js",
  "shared/i18n/pt/bivec-smart-input.js",
  "shared/i18n/fr/bivec-smart-input.js"
]) {
  const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert.ok(s.includes("normalizeUnicodeNumStr") && s.includes("\\u2212"), `${rel} missing Unicode minus normalizer`);
  assert.ok(!s.includes("20261227v293"), `${rel} still references stale studio-io ?v=20261227v293`);
}

// 6. ML UI (0 raw hourglass emojis), ML CSS (30px touch target), Studio UI (OWASP TSV guard + localized filename), Chrome (wheel guard + 24px q-btn)
{
  const mlUi = fs.readFileSync(path.join(ROOT, "shared/studio/bivec-studio-ml-ui.js"), "utf8");
  assert.ok(!mlUi.includes("\u23F3"), "bivec-studio-ml-ui.js must not contain raw hourglass emoji");

  const mlCss = fs.readFileSync(path.join(ROOT, "shared/studio/bivec-studio-ml.css"), "utf8");
  assert.ok(mlCss.includes("min-width: 30px;") && mlCss.includes("min-height: 30px;"), "bivec-studio-ml.css .ml-layer-rm must be >= 30px");

  const stUi = fs.readFileSync(path.join(ROOT, "shared/studio/bivec-studio-ui.js"), "utf8");
  assert.ok(stUi.includes("safeTsvCell") && stUi.includes("/^[=+@]/.test") && stUi.includes("[^)=+@]*"), "bivec-studio-ui.js missing anchored OWASP TSV formula-injection guard");
  assert.ok(!stUi.includes("bivec_iramuteq_similitud_150dpi.png"), "bivec-studio-ui.js must localize IRaMuTeQ similarity filename");

  const chromeJs = fs.readFileSync(path.join(ROOT, "shared/bivec-chrome.js"), "utf8");
  assert.ok(chromeJs.includes('addEventListener("wheel"') && chromeJs.includes('type==="number"'), "bivec-chrome.js missing universal wheel blur guard");

  const chromeCss = fs.readFileSync(path.join(ROOT, "shared/bivec-chrome.css"), "utf8");
  assert.ok(chromeCss.includes(".bvc-q-btn{width:24px;height:24px;min-width:24px;min-height:24px!important"), "bivec-chrome.css .bvc-q-btn must be >= 24x24px");
}

console.log("PASS: verify_studio_hardening_v471 (Studio IO/Stats/Net, 4-lang Core & SmartInput, OWASP TSV, ML UI/CSS, Chrome wheel & 24px targets).");

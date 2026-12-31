#!/usr/bin/env node
"use strict";
/**
 * Permanent numerical parity, dirty-file chaos, SPSS binary bounds,
 * API adversarial resilience, WCAG AA accessible-name & mobile crisis guard (v463).
 * Zero external dependencies — runs in <1s in CI and locally.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");

const ROOT = path.resolve(__dirname, "..");

function loadBrowserCtx(files) {
  const ctx = {
    console, Math, Number, String, Array, Object, Set, Map, JSON, Date, RegExp, Error, TypeError, RangeError,
    Float64Array, Float32Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, ArrayBuffer, DataView,
    isFinite, isNaN, parseFloat, parseInt, encodeURIComponent, decodeURIComponent,
    TextDecoder, TextEncoder,
    DecompressionStream: globalThis.DecompressionStream,
    Response: globalThis.Response
  };
  ctx.window = ctx.self = ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of files) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  }
  return ctx;
}

function near(label, got, exp, tol = 0.0005) {
  assert.ok(Number.isFinite(got) && Math.abs(got - exp) <= tol, `${label}: got ${got}, expected ${exp} (tol=${tol})`);
}

async function main() {
  const ctx = loadBrowserCtx([
    "shared/bivec-stats-core.js",
    "shared/studio/bivec-studio-io.js",
    "shared/studio/bivec-studio-stats.js",
    "shared/studio/bivec-studio-reinert.js"
  ]);
  const Core = ctx.BivecStatsCore;
  const IO = ctx.BivecStudioIO;
  const St = ctx.BivecStudioStats;
  const Reinert = ctx.BivecStudioReinert;
  const makeDS = (h, rows) => IO.buildDatasetObject(h, rows.map(r => Object.fromEntries(h.map((k, i) => [k, String(r[i])]))), "test.csv");

  // 1. Exact R / SciPy Numerical Parity (14 ground-truth benchmarks)
  const sw = St.shapiroWilk([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  near("Shapiro W", sw.W, 0.9701646, 0.0005);
  near("Shapiro p", sw.p, 0.8923673, 0.005);

  const wt = St.welchTTest([10, 12, 14, 16, 18], [20, 25, 30, 35, 40], false);
  near("Welch stat", wt.stat, -4.20180585, 0.0001);
  near("Welch df", wt.df, 5.24804992, 0.0001);
  near("Welch p", wt.p, 0.0076238, 0.0002);

  const stT = Core.calcStudentT([10, 12, 14, 16, 18], [20, 25, 30, 35, 40], { paired: false });
  near("Student tPool", stT.tPool, -4.20180585, 0.0001);
  near("Student pPool", stT.pPool, 0.0029891, 0.0002);

  const an = St.oneWayAnova([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
  near("ANOVA F", an.F, 27.0, 0.0001);
  near("ANOVA p", an.p, 0.001, 0.0001);

  const kw = St.kruskalWallis([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
  near("Kruskal H", kw.H, 7.2, 0.0001);
  near("Kruskal p", kw.p, 0.0273237, 0.0001);

  const mw = St.mannWhitneyU([1, 2, 3, 4], [5, 6, 7, 8], false);
  near("Mann-Whitney U", mw.U, 0, 0.0001);
  near("Mann-Whitney p", mw.p, 0.020921, 0.0005);

  const fe = St.chiSquareOrFisher([[1, 4], [5, 1]]);
  assert.equal(fe.method, "fisher_exact");
  near("Fisher 2x2 p", fe.p, 0.08008658, 0.0001);
  near("Core.fisherExact2x2", Core.fisherExact2x2(1, 9, 11, 3), 0.002759456, 0.0001);

  const sp = Core.calcSpearmanPearson([1, 2, 3, 4, 5, 6], [2, 4, 5, 4, 5, 8]);
  near("Pearson rP", sp.rP, 0.869856, 0.0005);
  near("Spearman rho", sp.rho, 0.85331, 0.0005);

  const lr = Core.calcLinearRegression([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]);
  near("LinReg b1", lr.b1, 0.6, 0.0001);
  near("LinReg b0", lr.b0, 2.2, 0.0001);
  near("LinReg r2", lr.r2, 0.6, 0.0001);

  const roc = St.computeROC(makeDS(["y", "s"], [
    [1, 0.9], [1, 0.8], [1, 0.6], [1, 0.4], [0, 0.7], [0, 0.5], [0, 0.3], [0, 0.1]
  ]), { outcomeCol: "y", markers: ["s"] });
  near("ROC DeLong AUC", roc.curves[0].auc, 0.8125, 0.00001);

  const km = St.computeKaplanMeier(makeDS(["t", "e", "g"], [
    [1, 0, "A"], [2, 1, "A"], [3, 1, "A"], [4, 1, "A"],
    [5, 1, "B"], [6, 1, "B"], [7, 1, "B"], [8, 1, "B"]
  ]), { timeCol: "t", eventCol: "e", groupCol: "g" });
  near("KM A median", km.curves.find(c => c.name === "A").median, 3.0, 0.0001);
  near("KM B median", km.curves.find(c => c.name === "B").median, 6.5, 0.0001);

  const ba = St.computeBlandAltman(makeDS(["A", "B"], [[10, 11], [20, 19], [30, 31], [40, 39], [50, 50]]), { methodA: "A", methodB: "B" });
  near("BA bias", ba.bias, 0.0, 0.0001);
  near("BA CCC", ba.ccc, 0.998, 0.0005);

  const es = Core.calcEffectSizeD(10, 2, 20, 8, 2, 20);
  near("Cohen d", es.d, 1.0, 0.0001);
  near("Hedges g", es.g, 0.980132, 0.0005);
  near("normCdf", St.normCdf(1.9599639845), 0.975, 0.00001);

  // 2. Bland-Altman v463 regression locks (constant non-zero bias & r=0 orthogonal singularity)
  const baConst = St.computeBlandAltman(makeDS(["A", "B"], [[15, 10], [25, 20], [35, 30], [45, 40], [55, 50]]), { methodA: "A", methodB: "B" });
  assert.equal(baConst.bias, 5);
  assert.equal(baConst.pBias, 0, "Constant non-zero systematic bias must yield pBias === 0");
  const baZero = St.computeBlandAltman(makeDS(["A", "B"], [[10, 10], [20, 20], [30, 30], [40, 40]]), { methodA: "A", methodB: "B" });
  assert.equal(baZero.pBias, 1, "Zero difference must yield pBias === 1");
  const baOrth = St.computeBlandAltman(makeDS(["A", "B"], [[1, 2], [2, -1], [3, -2], [4, -1], [5, 2]]), { methodA: "A", methodB: "B" });
  assert.ok(Number.isFinite(baOrth.cb), "Orthogonal r=0 must still produce finite Cb");
  assert.ok(Number.isFinite(baOrth.cccCI[0]) && Number.isFinite(baOrth.cccCI[1]), `Orthogonal r=0 must produce finite cccCI, got ${JSON.stringify(baOrth.cccCI)}`);

  // 3. Dirty CSV & Corrupt Binary (.sav / .xlsx) chaos checks (0 RangeError / 0 infinite loops)
  const dirtyCsvs = [
    "", "   \n", "a,b\n", "\uFEFFg;x\nA;1,5\nA;2,5\nB;3,5\nB;4,5\n",
    "g,x\nA,=CMD|calc\nB,+1+1\nA,N/A\nB,10\n",
    "g,x\nA,\"unclosed quote,10\nB,ok,20\n",
    "<img src=x onerror=alert(1)>,score\n<script>1</script>,10\nok,20\nok,30\n"
  ];
  for (const csv of dirtyCsvs) {
    const parsed = IO.parseDelimitedText(csv, "dirty.csv");
    if (parsed && parsed.headers && parsed.rows && parsed.rows.length >= 2 && parsed.headers.length >= 2) {
      const ds = IO.buildDatasetObject(parsed.headers, parsed.rows, "dirty.csv");
      St.computeTable1(ds, { groupCol: ds.columns[0].name, vars: ds.columns.slice(1).map(c => c.name) });
    }
  }
  // Truncated $FL2 .sav + negative lLen infinite-loop DoS probe
  const truncSav = new TextEncoder().encode("$FL2@(#) SPSS DATA FILE truncated").buffer;
  await assert.rejects(() => IO.parseSpssSavBuffer(truncSav), (err) => !(err instanceof RangeError) && !(err instanceof TypeError));
  const negLenSav = new Uint8Array(240);
  negLenSav.set(new TextEncoder().encode("$FL2"), 0);
  const ndv = new DataView(negLenSav.buffer);
  ndv.setInt32(64, 2, true); // layout=2 (littleEndian)
  ndv.setInt32(176, 2, true); // recType=2 (variable)
  ndv.setInt32(180, 0, true); // numeric
  ndv.setInt32(184, 1, true); // hasVarLabel=1
  ndv.setInt32(188, 0, true); // nMissing=0
  ndv.setInt32(208, -100, true); // negative lLen attack!
  await assert.rejects(() => IO.parseSpssSavBuffer(negLenSav.buffer), (err) => /Corrupt|Truncated/i.test(err.message));

  // Reinert dirty empty corpus
  const rParsed = Reinert.parseCorpusInput("", "es");
  assert.ok(rParsed != null);

  // 4. Local Pages Functions adversarial payload check (0 HTTP 500, 0 prototype pollution)
  const mockStmt = { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true, meta: { changes: 1 } }; } };
  const mockDb = { prepare() { return mockStmt; }, async batch() { return []; } };
  const mockEnv = { DB: mockDb, DB_EN: mockDb, DB_PT: mockDb, DB_FR: mockDb, KV: { async get() { return null; }, async put() {}, async delete() {} }, JWT_SECRET: "test-secret-key-min-32-chars-0000" };
  const badBodies = ["", "{bad", "null", "[]", "{\"__proto__\":{\"polluted\":true}}", JSON.stringify({ lang: "es", test: "big_five", r: [1, null, "x"] })];
  for (const [rel, expName, url] of [
    ["functions/api/ops/respuestas.js", "onRequestPost", "https://somosbivec.com/api/ops/respuestas"],
    ["functions/api/ops/[[path]].js", "onRequest", "https://somosbivec.com/api/ops/telemetry"],
    ["functions/api/mi/logos.js", "onRequest", "https://somosbivec.com/api/mi/logos"]
  ]) {
    const mod = await import(pathToFileURL(path.join(ROOT, rel)).href);
    const handler = mod[expName] || mod.onRequest || mod.onRequestPost;
    assert.equal(typeof handler, "function", `${rel} missing handler`);
    for (const body of badBodies) {
      const req = new Request(url, { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0 Chrome/131" }, body });
      const res = await handler({ request: req, env: mockEnv, params: { path: ["telemetry"] }, waitUntil() {} });
      assert.ok(res.status < 500, `${rel} returned HTTP ${res.status} on ${body}`);
      assert.notEqual(({}).polluted, true, "Prototype pollution detected!");
    }
  }

  // 5. WCAG AA accessible-name & touch-target + EN/PT/FR PHQ-9 crisis tel: regression locks
  const chrome = fs.readFileSync(path.join(ROOT, "shared/bivec-chrome.js"), "utf8");
  assert.ok(chrome.includes('L.toUpperCase()+" — "+T+'), "Language switcher summary aria-label must start with visible 2-letter code (WCAG 2.5.3)");
  assert.ok(chrome.includes('lShort+" — "+lOut'), "#navAccountBtn aria-label must include visible lShort text (WCAG 2.5.3)");

  const appHtml = fs.readFileSync(path.join(ROOT, "app/index.html"), "utf8");
  assert.ok(appHtml.includes("min-width:28px;min-height:28px"), "/app/ compact language switcher must enforce >= 24x24px WCAG 2.2 touch targets");

  for (const [f, tel] of [
    ["shared/bivec-testes-pt.js", 'href="tel:188"'],
    ["shared/i18n/en/bivec-testes.js", 'href="tel:988"'],
    ["shared/i18n/fr/bivec-testes.js", 'href="tel:3114"']
  ]) {
    const s = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.ok(s.includes('class="bpt-crisis" role="alert"'), `${f} missing role="alert" on crisis box`);
    assert.ok(s.includes(tel), `${f} missing clickable mobile ${tel}`);
    assert.ok(s.includes('id="bptLiveCrisis"'), `${f} missing immediate Item-9 #bptLiveCrisis banner during quiz`);
  }

  // 6. NIST StRD 500-digit benchmark + 4-lang DOCX XML sanitization + Wycheproof 64-byte ECDSA + funding.json / agent-skills SHA-256
  const numAcc4 = [100000000.2, ...Array.from({ length: 500 }, () => [100000000.1, 100000000.3]).flat()];
  near("NIST NumAcc4 Core mean", Core.mean(numAcc4), 100000000.2, 1e-5);
  near("NIST NumAcc4 Core sd", Math.sqrt(Core.variance(numAcc4)), 0.1, 1e-6);
  near("NIST NumAcc4 Studio sd", St.sd(numAcc4), 0.1, 1e-6);
  const norrisX = [0.2,337.4,118.2,884.6,10.1,226.5,666.3,996.3,448.6,777.0,558.2,0.4,0.6,775.5,666.9,338.0,447.5,11.6,556.0,228.1,995.8,887.6,120.2,0.3,0.3,556.8,339.1,887.2,999.0,779.0,11.1,118.3,229.2,669.1,448.9,0.5];
  const norrisY = [0.1,338.8,118.1,888.0,9.2,228.1,668.5,998.5,449.1,778.9,559.2,0.3,0.1,778.1,668.8,339.3,448.9,10.8,557.7,228.3,998.0,888.8,119.6,0.3,0.6,557.6,339.3,888.0,998.5,778.9,10.2,117.6,228.9,668.4,449.2,0.2];
  const nr = Core.calcLinearRegression(norrisX, norrisY);
  near("NIST Norris b0", nr.b0, -0.262323073774029, 1e-9);
  near("NIST Norris b1", nr.b1, 1.00211681802045, 1e-10);
  near("NIST Norris r2", nr.r2, 0.999993745883712, 1e-11);

  for (const df of [
    "shared/bivec-docx-apa7.js",
    "shared/i18n/en/bivec-docx-apa7.js",
    "shared/i18n/pt/bivec-docx-apa7.js",
    "shared/i18n/fr/bivec-docx-apa7.js",
    "shared/bivec-informe.js"
  ]) {
    const s = fs.readFileSync(path.join(ROOT, df), "utf8");
    assert.ok(s.includes("\\uFFFE\\uFFFF") && s.includes("\\uD800-\\uDBFF"), `${df} missing ISO 29500 U+FFFE/lone-surrogate XML sanitizer`);
  }

  const vHtml = fs.readFileSync(path.join(ROOT, "v/index.html"), "utf8");
  assert.ok(vHtml.includes("sigBytes.length !== 64"), "v/index.html missing explicit 64-byte P-256 signature length guard");

  const funding = JSON.parse(fs.readFileSync(path.join(ROOT, "funding.json"), "utf8"));
  assert.equal(funding.version, "v1.0.0");
  assert.ok(fs.readFileSync(path.join(ROOT, ".well-known/funding-manifest-urls"), "utf8").includes("https://somosbivec.com/funding.json"));

  const crypto = require("node:crypto");
  const skillIdx = JSON.parse(fs.readFileSync(path.join(ROOT, ".well-known/agent-skills/index.json"), "utf8"));
  const skillBuf = fs.readFileSync(path.join(ROOT, ".well-known/agent-skills/bivec-psychometrics/SKILL.md"));
  const wantDigest = "sha256:" + crypto.createHash("sha256").update(skillBuf).digest("hex");
  assert.equal(skillIdx.skills[0].digest, wantDigest, "agent-skills/index.json SHA-256 digest mismatch with SKILL.md");

  console.log("PASS: verify_fuzz_chaos_v463 (14 R-parity, NIST StRD, 4-lang DOCX ISO 29500, Wycheproof ECDSA, funding.json, agent-skills SHA-256, WCAG AA & crisis tel:).");
}

main().catch((e) => {
  console.error("FAIL:", e.stack || e.message);
  process.exit(1);
});

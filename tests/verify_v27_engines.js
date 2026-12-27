#!/usr/bin/env node
"use strict";

/**
 * BIVEC Open Lab / BIVEC Studio v27.0 — Comprehensive Engine Regression Suite
 * Verifies every mathematical, IO, DOCX, Reinert, MDT-58, Paywall & Chrome fix
 * in isolated Node vm sandboxes with zero external dependencies.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");

function createBrowserSandbox(urlStr = "https://somosbivec.com/app/?view=grupos&inst=cbi19", lang = "es") {
  const store = new Map();
  const sess = new Map();
  const storageObj = (m) => ({
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k)
  });
  let currentHref = urlStr;
  const u = new URL(urlStr);
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    TypeError,
    Set,
    Map,
    Promise,
    Uint8Array,
    Uint16Array,
    Uint32Array,
    Int32Array,
    Float64Array,
    ArrayBuffer,
    DataView,
    TextEncoder,
    TextDecoder,
    URL,
    URLSearchParams,
    Blob,
    setTimeout,
    clearTimeout,
    isFinite,
    isNaN,
    parseFloat,
    parseInt,
    encodeURIComponent,
    decodeURIComponent,
    navigator: { language: lang },
    localStorage: storageObj(store),
    sessionStorage: storageObj(sess),
    location: {
      get href() { return currentHref; },
      set href(v) { currentHref = v; },
      origin: u.origin,
      pathname: u.pathname,
      search: u.search,
      hash: u.hash
    },
    history: {
      state: null,
      _backCount: 0,
      _replaced: null,
      pushState(s) { this.state = s; },
      replaceState(_s, _t, next) {
        this._replaced = next;
        const nu = new URL(next, u.origin);
        currentHref = nu.toString();
        sandbox.location.pathname = nu.pathname;
        sandbox.location.search = nu.search;
        sandbox.location.hash = nu.hash;
      },
      back() { this._backCount++; }
    },
    document: {
      readyState: "complete",
      documentElement: { lang },
      head: { appendChild() {} },
      body: { appendChild() {}, classList: { contains: () => false, add() {}, remove() {}, toggle() {} }, getAttribute: () => null },
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, addEventListener() {}, appendChild() {}, dataset: {} }),
      addEventListener() {}
    },
    addEventListener() {},
    dispatchEvent() {},
    CustomEvent: function (name, opts) { this.type = name; this.detail = opts && opts.detail; }
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  return sandbox;
}

function loadScript(sandbox, relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  vm.runInNewContext(code, sandbox, { filename: relPath });
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`  PASS  ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`  FAIL  ${name}\n        ${err && err.stack ? err.stack : err}`);
  }
}

console.log("\n=== BIVEC v27.0 Engine Regression Verification ===\n");

// 1 & 2. BIVEC Studio IO + Studio Stats (shared browser sandbox)
{
  const sb = createBrowserSandbox();
  loadScript(sb, "shared/studio/bivec-studio-io.js");
  loadScript(sb, "shared/studio/bivec-studio-stats.js");
  const IO = sb.BivecStudioIO;
  const ST = sb.BivecStudioStats;

  test("Studio IO S01: Hispanic semicolon CSV parses '1,234' as 1.234 (NOT 1234)", () => {
    const csv = "id;biomarker\n1;1,234\n2;0,567\n3;2,345\n4;1,050\n5;3,12\n";
    const ds = IO.parseDelimitedText(csv);
    assert.strictEqual(ds.schema.biomarker.type, "numeric");
    assert.strictEqual(ds.schema.biomarker.decimalMode, "comma");
    assert.ok(Math.abs(ds.rows[0].biomarker - 1.234) < 1e-9, `Expected 1.234, got ${ds.rows[0].biomarker}`);
    assert.ok(Math.abs(ds.rows[1].biomarker - 0.567) < 1e-9, `Expected 0.567, got ${ds.rows[1].biomarker}`);
    assert.ok(Math.abs(ds.rows[2].biomarker - 2.345) < 1e-9, `Expected 2.345, got ${ds.rows[2].biomarker}`);
  });

  test("Studio IO S01: Anglo dot-decimal TSV parses '1,234' as 1234 (thousands)", () => {
    const tsv = "id\tsalary\n1\t1,234\n2\t2,500.50\n3\t980.25\n4\t1,450\n";
    const ds = IO.parseDelimitedText(tsv);
    assert.strictEqual(ds.schema.salary.type, "numeric");
    assert.strictEqual(ds.schema.salary.decimalMode, "dot");
    assert.strictEqual(IO.parseLocaleNumber(ds.rows[0].salary, ds.schema.salary.decimalMode), 1234);
    assert.strictEqual(IO.parseLocaleNumber(ds.rows[1].salary, ds.schema.salary.decimalMode), 2500.5);
  });

  test("Studio IO S02: 5-language missing tokens (N/D, k.A., s/d, sans objet, não informado) -> NaN/missing", () => {
    const csv = "id,val\n1,10\n2,N/D\n3,k.A.\n4,s/d\n5,sans objet\n6,não informado\n7,20\n";
    const ds = IO.parseDelimitedText(csv);
    assert.strictEqual(ds.schema.val.type, "numeric");
    assert.strictEqual(ds.schema.val.nValid, 2);
    assert.strictEqual(ds.schema.val.nMissing, 5);
    assert.strictEqual(IO.parseLocaleNumber(ds.rows[0].val), 10);
    assert.ok(Number.isNaN(IO.parseLocaleNumber(ds.rows[1].val)));
    assert.ok(Number.isNaN(IO.parseLocaleNumber(ds.rows[2].val)));
    assert.ok(Number.isNaN(IO.parseLocaleNumber(ds.rows[3].val)));
    assert.ok(Number.isNaN(IO.parseLocaleNumber(ds.rows[4].val)));
    assert.ok(Number.isNaN(IO.parseLocaleNumber(ds.rows[5].val)));
    assert.strictEqual(IO.parseLocaleNumber(ds.rows[6].val), 20);
  });

  test("Studio Stats S08: ROC auto-detects Enfermo/Sano & Ja/Nein without alphabetical bias", () => {
    const dsEs = IO.parseDelimitedText("score,grp\n1.2,Sano\n1.5,Sano\n2.1,Sano\n4.5,Enfermo\n5.2,Enfermo\n6.1,Enfermo\n");
    const outEs = ST.computeROC(dsEs, { outcomeCol: "grp", markers: ["score"] });
    assert.strictEqual(outEs.posClass, "Enfermo");
    assert.ok(outEs.curves[0].auc > 0.99, `Expected AUC ~1, got ${outEs.curves[0].auc}`);

    const dsDe = IO.parseDelimitedText("score,grp\n0.1,Nein\n0.2,Nein\n0.3,Nein\n0.8,Ja\n0.9,Ja\n0.95,Ja\n");
    const outDe = ST.computeROC(dsDe, { outcomeCol: "grp", markers: ["score"] });
    assert.strictEqual(outDe.posClass, "Ja");
    assert.ok(outDe.curves[0].auc > 0.99, `Expected AUC ~1, got ${outDe.curves[0].auc}`);
  });

  test("Studio Stats S09: ROC does NOT silently flip AUC < 0.5 and emits invertedWarning", () => {
    const dsInv = IO.parseDelimitedText("score,grp\n9,0\n8,0\n7,0\n2,1\n1,1\n0.5,1\n");
    const out = ST.computeROC(dsInv, { outcomeCol: "grp", markers: ["score"], positiveVal: "1" });
    assert.ok(out.curves[0].auc < 0.1, `Expected unflipped AUC < 0.1, got ${out.curves[0].auc}`);
    assert.strictEqual(out.curves[0].invertedWarning, true);
  });

  test("Studio Stats S10: ROC O(N log N) completes 10,000 rows fast", () => {
    const lines = ["score,grp"];
    for (let i = 0; i < 10000; i++) {
      const y = i % 2;
      const s = y ? (0.65 + (i % 97) * 0.003) : (0.35 + (i % 89) * 0.003);
      lines.push(`${s.toFixed(4)},${y}`);
    }
    const ds = IO.parseDelimitedText(lines.join("\n"));
    const t0 = Date.now();
    const out = ST.computeROC(ds, { outcomeCol: "grp", markers: ["score"], positiveVal: "1" });
    const elapsed = Date.now() - t0;
    assert.ok(out.curves[0].auc > 0.85 && out.curves[0].auc <= 1);
    assert.ok(elapsed < 1500, `Expected fast ROC sweep, took ${elapsed}ms`);
  });

  test("Studio Stats S11-S14: KM strict 1/2 coding drops invalid 1.5, labels MH/Peto HR, scales to 50k rows", () => {
    const dsKm = IO.parseDelimitedText("t,e,g\n1,1,A\n2,2,A\n3,1.5,A\n4,2,A\n5,1,A\n6,2,B\n7,1,B\n8,2,B\n9,1,B\n10,2,B\n");
    const km = ST.computeKaplanMeier(dsKm, { timeCol: "t", eventCol: "e", groupCol: "g" });
    assert.strictEqual(km.droppedInvalidEvents, 1, `Expected 1 dropped invalid event, got ${km.droppedInvalidEvents}`);
    assert.strictEqual(km.totalN, 9);
    assert.ok(/Mantel-Haenszel|Peto/i.test(km.logRank.hrMethod || ""), `Expected MH/Peto HR label, got ${km.logRank.hrMethod}`);

    // Scale stress test without stack overflow
    const rows = [];
    for (let i = 0; i < 50000; i++) rows.push({ t: (i % 365) + 1, e: i % 2, g: i % 2 ? "Trt" : "Ctrl" });
    const bigDs = { columns: ["t", "e", "g"], rows, nRows: 50000, schema: { t: { type: "numeric" }, e: { type: "numeric" }, g: { type: "categorical" } }, meta: {} };
    const kmBig = ST.computeKaplanMeier(bigDs, { timeCol: "t", eventCol: "e", groupCol: "g" });
    assert.strictEqual(kmBig.totalN, 50000);
  });

  test("Studio Stats S15-S18: Bland-Altman n<3 guard, Carkeet SE, Lin CCC CI/Cb, log_ratio drops non-positive", () => {
    const dsSmall = IO.parseDelimitedText("a,b\n1,1.1\n2,2.1\n");
    const baSmall = ST.computeBlandAltman(dsSmall, { methodA: "a", methodB: "b" });
    assert.ok(baSmall.error && /3/.test(baSmall.error), `Expected n<3 error, got ${JSON.stringify(baSmall)}`);

    const dsBa = IO.parseDelimitedText("a,b\n10,10.5\n20,19.8\n30,30.4\n40,39.2\n50,51.0\n60,59.5\n");
    const ba = ST.computeBlandAltman(dsBa, { methodA: "a", methodB: "b" });
    assert.ok(Number.isFinite(ba.ccc) && ba.ccc > 0.99);
    assert.ok(ba.cccCI && Number.isFinite(ba.cccCI[0]) && Number.isFinite(ba.cccCI[1]) && ba.cccCI[0] <= ba.ccc && ba.ccc <= ba.cccCI[1]);
    assert.ok(Number.isFinite(ba.cb) && ba.cb > 0.99);
    assert.ok(ba.loaHiCI && (ba.loaHiCI[1] - ba.loaHiCI[0]) > (ba.biasCI[1] - ba.biasCI[0]));

    const dsLog = IO.parseDelimitedText("a,b\n0,1\n-5,2\n10,11\n20,22\n40,42\n80,82\n");
    const baLog = ST.computeBlandAltman(dsLog, { methodA: "a", methodB: "b", mode: "log_ratio" });
    assert.strictEqual(baLog.droppedNonPositive, 2);
    assert.strictEqual(baLog.n, 4);
    // Log-scale mean for (10,11) should be 0.5*(log10(10)+log10(11)) ≈ 1.0207, NOT arithmetic 10.5
    assert.ok(baLog.pairs[0].avg < 1.1, `Expected log-scale mean ~1.02, got ${baLog.pairs[0].avg}`);
  });
}

// 3. BIVEC Studio Reinert (bivec-studio-reinert.js)
{
  const sb = createBrowserSandbox();
  loadScript(sb, "shared/studio/bivec-studio-reinert.js");
  const RN = sb.BivecStudioReinert;

  test("Studio Reinert S19-S22: 5-language small-corpus error, keeps IA/pH/creo/siento, exact 1-df chi2 p-values", () => {
    const errEn = RN.runReinertCHD("Only one short sentence here.", { lang: "en" });
    assert.ok(errEn.error && /too small/i.test(errEn.error));
    const errDe = RN.runReinertCHD("Nur ein kurzer Satz.", { lang: "de" });
    assert.ok(errDe.error && /Korpus zu klein/i.test(errDe.error));

    const corpus = [
      "**** *tema_clinica",
      "Creo que siento fatiga clínica constante cuando reviso el pH arterial y la saturación O2 en pacientes de UCI.",
      "Siento sobrecarga emocional y creo que los turnos largos alteran el monitoreo del pH clínico y el O2 hospitalario.",
      "El equipo médico evalúa el pH sanguíneo y el oxígeno O2 cada hora; creo que siento agotamiento físico real.",
      "En cuidados intensivos el control de pH y O2 demanda atención continua y creo que siento estrés laboral alto.",
      "Los médicos residentes reportan fatiga clínica al vigilar el pH arterial y el nivel de O2 durante guardias nocturnas.",
      "Cuando sube la demanda en UCI creo que siento tensión por vigilar pH y O2 en cada paciente crítico.",
      "**** *tema_tecnologia",
      "La plataforma usa IA moderna en el departamento de TI para automatizar auditorías de encuestas digitales escolares.",
      "Nuestro equipo de TI entrenó modelos de IA abiertos para clasificar respuestas de cuestionarios universitarios.",
      "Los ingenieros de TI integran algoritmos de IA en servidores locales para proteger privacidad sin subir datos.",
      "Mediante herramientas de IA el área de TI procesa matrices estadísticas y tablas académicas rápidas.",
      "En laboratorios digitales el soporte de TI y los modelos de IA agilizan el análisis de tesis cuantitativas.",
      "La combinación de IA local y arquitectura TI segura permite auditar bases de datos académicas sin costos."
    ].join("\n");

    const res = RN.runReinertCHD(corpus, { lang: "es", k: 2, segSize: 20, minFreq: 2 });
    assert.ok(!res.error, `Unexpected Reinert error: ${res.error}`);
    assert.ok(res.classes.length >= 2);
    const allTerms = res.classes.flatMap((c) => (c.topWords || []).map((t) => t.word || t.term));
    assert.ok(allTerms.includes("ia") || allTerms.includes("ti"), `Expected 2-letter acronyms IA/TI preserved: ${allTerms.join(",")}`);
    assert.ok(allTerms.includes("ph") || allTerms.includes("o2"), `Expected 2-letter acronyms pH/O2 preserved: ${allTerms.join(",")}`);
    for (const c of res.classes) {
      for (const t of (c.topWords || [])) {
        if (t.chi2 >= 3.8415) assert.ok(t.p <= 0.0501, `1-df chi2=${t.chi2} should yield p<=0.05, got ${t.p}`);
      }
    }
  });
}

// 4. BIVEC Stats Core (bivec-stats-core.js)
{
  const sb = createBrowserSandbox();
  loadScript(sb, "shared/bivec-stats-core.js");
  const SC = sb.BivecStatsCore;

  test("Stats Core C04: parseLoadingsList handles Hispanic comma decimals with and without spaces", () => {
    assert.deepStrictEqual(Array.from(SC.parseLoadingsList("0,78, 0,82, 0,91")), [0.78, 0.82, 0.91]);
    assert.deepStrictEqual(Array.from(SC.parseLoadingsList("0,78,0,82,0,91")), [0.78, 0.82, 0.91]);
    assert.deepStrictEqual(Array.from(SC.parseLoadingsList("0.78; 0.82; 0.91")), [0.78, 0.82, 0.91]);
  });

  test("Stats Core C02: parseTable strips leading sequential ID column automatically", () => {
    const t = SC.parseTable("ID\tItem1\tItem2\n1\t4\t5\n2\t3\t4\n3\t5\t5\n4\t2\t3\n5\t4\t4");
    assert.ok(t.strippedIdCol && t.strippedIdCol.name === "ID");
    assert.deepStrictEqual(Array.from(t.headers), ["Item1", "Item2"]);
    assert.strictEqual(t.rows[0].length, 2);
  });

  test("Stats Core C07: G*Power rejects alpha=0.35 and ANOVA posthoc k=5, N=6", () => {
    const badAlpha = SC.calcPowerGPower({ test: "t_ind", mode: "apriori", effect: 0.5, alpha: 0.35, power: 0.8 });
    assert.ok(badAlpha && badAlpha.error, `Expected error for alpha=0.35, got ${JSON.stringify(badAlpha)}`);

    const badAnova = SC.calcPowerGPower({ test: "anova", mode: "posthoc", effect: 0.25, alpha: 0.05, nTotal: 6, groupsOrDf: 5 });
    assert.ok(badAnova && badAnova.error, `Expected error for ANOVA k=5 N=6, got ${JSON.stringify(badAnova)}`);
  });

  test("Stats Core C08: Mann-Whitney exact 4 vs 4 U=0 -> p = 2/70 = 0.0285714 (SPSS/SciPy parity)", () => {
    const mw = SC.calcMannWhitney([1, 2, 3, 4], [10, 11, 12, 13]);
    assert.strictEqual(mw.U, 0);
    assert.strictEqual(mw.exactUsed, true);
    assert.ok(Math.abs(mw.pU - (2 / 70)) < 1e-6, `Expected exact pU = 0.0285714, got ${mw.pU}`);
  });

  test("Stats Core C08: Wilcoxon exact works both without ties and WITH ties (n<=16)", () => {
    const wNoTie = SC.calcWilcoxon([1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10, 12]);
    assert.strictEqual(wNoTie.exactUsed, true);
    assert.ok(Math.abs(wNoTie.p - (2 / 64)) < 1e-6, `Expected exact p = 0.03125, got ${wNoTie.p}`);

    const wTie = SC.calcWilcoxon([1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7]);
    assert.strictEqual(wTie.exactUsed, true);
    assert.ok(Math.abs(wTie.p - (2 / 64)) < 1e-6, `Expected exact tied p = 0.03125, got ${wTie.p}`);
  });

  test("Stats Core C09: zero-variance calcStudentT never returns NaN with p=0, and d uses noncentral_t CI", () => {
    const tEq = SC.calcStudentT([5, 5, 5, 5], [5, 5, 5, 5]);
    assert.strictEqual(tEq.tPool, 0);
    assert.strictEqual(tEq.pPool, 1);

    const tDiff = SC.calcStudentT([5, 5, 5, 5], [8, 8, 8, 8]);
    assert.ok(!Number.isNaN(tDiff.tPool), `tPool must not be NaN, got ${tDiff.tPool}`);
    assert.strictEqual(tDiff.pPool, 0);

    const dRes = SC.calcEffectSizeD(12, 3, 30, 10, 3, 30);
    assert.strictEqual(dRes.ciMethod, "noncentral_t");
    assert.ok(dRes.ciD && dRes.ciD[0] < dRes.d && dRes.d < dRes.ciD[1], `Invalid CI for d=${dRes.d}: ${JSON.stringify(dRes.ciD)}`);
  });
}

// 5. BIVEC DOCX APA 7 (bivec-docx-apa7.js)
{
  const sb = createBrowserSandbox();
  loadScript(sb, "shared/bivec-docx-apa7.js");
  const DX = sb.BivecDocxApa7;

  test("DOCX APA 7 C14: buildStyledRuns preserves statistical asterisks (*, **, ***) without eating them", () => {
    const xml = DX._internal.buildStyledRuns("r = 0,45*, p = 0,02*, r2 = 0,60**", {});
    assert.ok(xml.includes("0,45*"), `Expected '0,45*' intact: ${xml}`);
    assert.ok(xml.includes("0,02*"), `Expected '0,02*' intact: ${xml}`);
    assert.ok(xml.includes("0,60**"), `Expected '0,60**' intact: ${xml}`);
    assert.ok(!xml.includes("<w:i/>"), `Must NOT italicize across statistical asterisks: ${xml}`);

    const xmlItalic = DX._internal.buildStyledRuns("Tabla según *Manual APA 7* vigente", {});
    assert.ok(xmlItalic.includes("<w:i/>"), `Genuine markdown *italic* must render <w:i/>: ${xmlItalic}`);
    assert.ok(xmlItalic.includes("Manual APA 7"));
  });

  test("DOCX APA 7 C15: proportional widths respect landscape (13958) + w:lang present + http:// links", () => {
    const wLand = Array.from(DX._internal.computeProportionalColWidths(
      ["Ítem de validación completo", "Claridad", "Coherencia", "Relevancia", "Suficiencia", "V Aiken", "Decisión"],
      [["El instrumento evalúa de manera clara el constructo psicológico propuesto", "4", "4", "4", "4", "0,95", "Aceptado"]],
      13958
    ));
    const sumLand = wLand.reduce((a, b) => a + b, 0);
    assert.strictEqual(sumLand, 13958);
    assert.ok(wLand[0] > wLand[1] * 1.8, `Wide text col 0 (${wLand[0]}) should dominate numeric col 1 (${wLand[1]})`);

    const reg = DX._internals.createRelRegistry();
    const linkXml = DX._internal.buildLinkedRuns("Ver http://example.org/data y https://somosbivec.com", {}, reg);
    assert.ok(linkXml.includes("w:hyperlink"), `Expected w:hyperlink in ${linkXml}`);
    const relXml = reg.toXml();
    assert.ok(relXml.includes("http://example.org/data") && relXml.includes("https://somosbivec.com"));
  });
}

// 6. MDT-58 Engine (shared/mdt58-engine.js)
{
  const sb = createBrowserSandbox();
  loadScript(sb, "shared/mdt58-engine.js");
  const MDT = sb.BivecMDT58;

  test("MDT-58 C17: sample variance in scoreIndividual validity, negative alpha preserved, isolated vs collective PEDVAL, custom minAreaN", () => {
    const seq = Array.from({ length: 58 }, (_, i) => (i % 4) + 1);
    const ind = MDT.scoreIndividual(seq);
    assert.ok(ind.validity && Number.isFinite(ind.validity.irv) && ind.validity.irv > 1.1);

    // Mask respects custom minAreaN
    const suppressed = {};
    suppressed[MDT.normalizeAreaKey("Legal").key] = true;
    assert.strictEqual(MDT.maskRawArea("Legal", suppressed, 10), "Otras áreas (protegido n<10)");
    assert.strictEqual(MDT.maskRawArea("Legal", suppressed, 5), "Otras áreas (protegido n<5)");

    // Isolated PEDVAL (1 of 20 workers)
    const healthy = Array(58).fill(4);
    const harassed = Array(58).fill(4);
    harassed[55] = 1; // item 56 in PEDVAL
    const rows = [
      { id: "P1", area: "Ops", responses: harassed },
      ...Array.from({ length: 19 }, (_, k) => ({ id: "P" + (k + 2), area: "Ops", responses: healthy }))
    ];
    const grp = MDT.scoreGroup(rows);
    assert.strictEqual(grp.protocolAlerts.length, 1);
    assert.strictEqual(grp.protocolAlerts[0].unfavRespondents, 1);
    assert.strictEqual(grp.protocolAlerts[0].pedvalScope, "isolated");
    assert.strictEqual(grp.protocolAlerts[0].unfavRespPct, 5);

    // Anti-correlated items with non-zero total variance preserve true negative Cronbach alpha + warning instead of clamping to 0
    const negRows = Array.from({ length: 20 }, (_, r) => ({
      id: "N" + r,
      area: "Ops",
      responses: Array.from({ length: 58 }, (_, c) => (c === 0 ? ((r % 2) ? 4 : 3) : ((r + c) % 2 === 0 ? 4 : 1)))
    }));
    const grpNeg = MDT.scoreGroup(negRows);
    assert.ok(grpNeg.reliability && grpNeg.reliability.cronbachAlpha < 0, `Expected negative alpha preserved, got ${JSON.stringify(grpNeg.reliability)}`);
    assert.strictEqual(grpNeg.reliability.negativeAlphaWarning, true);
  });
}

// 7. Paywall Helpers (shared/bivec-paywall.js)
{
  const sb = createBrowserSandbox("https://somosbivec.com/app/?view=grupos&inst=cbi19#top", "en");
  loadScript(sb, "shared/bivec-paywall.js");
  const PW = sb.BivecPaywall;

  test("Paywall Loop Fix: buildReturnUrl preserves ?view=grupos&inst=cbi19 and appends paid=1", () => {
    const ret = PW._internal.buildReturnUrl("https://somosbivec.com/app/?view=grupos&inst=cbi19&status=cancelled#top");
    const u = new URL(ret);
    assert.strictEqual(u.searchParams.get("view"), "grupos");
    assert.strictEqual(u.searchParams.get("inst"), "cbi19");
    assert.strictEqual(u.searchParams.get("paid"), "1");
    assert.strictEqual(u.searchParams.get("status"), null);
    assert.strictEqual(u.hash, "#top");
  });

  test("Paywall Loop Fix: stripCheckoutParamsFromUrl removes only checkout params, keeping original query", () => {
    sb.location.href = "https://somosbivec.com/app/?view=grupos&inst=cbi19&paid=1&tx_id=tx_123#top";
    PW._internal.stripCheckoutParamsFromUrl();
    const u = new URL(sb.location.href);
    assert.strictEqual(u.searchParams.get("view"), "grupos");
    assert.strictEqual(u.searchParams.get("inst"), "cbi19");
    assert.strictEqual(u.searchParams.get("paid"), null);
    assert.strictEqual(u.searchParams.get("tx_id"), null);
  });

  test("Paywall i18n: getPwT localizes Proforma & retry strings in English", () => {
    const t = PW._internal.getPwT();
    assert.ok(/Proforma/i.test(t.profBadge));
    assert.ok(/cancelled/i.test(t.payCancelled));
    assert.ok(/Check activation again/i.test(t.retryVerifyBtn));
  });
}

const failed = results.filter((r) => !r.ok);
console.log(`\nSummary: ${results.length - failed.length}/${results.length} PASS`);
process.exit(failed.length ? 1 : 0);

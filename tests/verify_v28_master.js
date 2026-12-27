/**
 * BIVEC Open Lab — v28.0 Master Protocol Verification Suite
 * Verifies:
 *  1. Single-step human consent (0 em-dashes, no duplicate HF checkboxes, userTouched opt-out guards)
 *  2. Honest Big Five duration (15-20 min) & WhatsApp localStorage persistence (PHQ/GAD, NOM-035, MDT-58)
 *  3. P1: Universal textual Likert auto-recoder + anti-ID guard in BivecStatsCore
 *  4. P2: Pure-JS FIPS 180-4 SHA-256, Word /v/#audit= capsule, tamper detection, statcheck & CarelessAudit docx
 *  5. P3: /colaborar/ non-cannibalizing C/IER reward + Word annex
 *  6. P4: Envelope AES-256-GCM (PBKDF2 600k + 256-bit HKDF Recovery Key) in BivecLocalRoster
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
let passed = 0;
const failures = [];

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e });
    console.error(`  FAIL  ${name}: ${e.message}`);
  }
}

function loadGlobalScript(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const sandbox = {
    window: null,
    globalThis: null,
    console,
    Math,
    Date,
    JSON,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint32Array,
    Int32Array,
    DataView,
    ArrayBuffer,
    Map,
    Set,
    Promise,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    crypto: globalThis.crypto,
    ...extraGlobals
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox;
}

(async () => {
  console.log("=== BIVEC v28.0 Master Protocol Verification ===");

  // 1. Humanized single-step consent & no em-dashes
  await test("Consent copy in bivec-consent-legal.js has 0 em-dashes and natural single-step clause", () => {
    const src = fs.readFileSync(path.join(ROOT, "shared/bivec-consent-legal.js"), "utf8");
    const m = src.match(/Al aceptar este consentimiento y realizar la evaluación[^"']+/);
    assert(m, "Single-step consent sentence not found in bivec-consent-legal.js");
    assert(!m[0].includes("—"), "Found AI-like em-dash (—) in consent clause!");
    assert(!src.includes("marcas libremente la casilla opcional"), "Old double-click clause still present");
  });

  await test("Duplicate HF checkboxes removed and opt-out userTouched guards added across 4 tests", () => {
    const bf = fs.readFileSync(path.join(ROOT, "test-big-five-es/index.html"), "utf8");
    const phq = fs.readFileSync(path.join(ROOT, "test-phq-gad-es/index.html"), "utf8");
    const cbi = fs.readFileSync(path.join(ROOT, "test-burnout-cbi/index.html"), "utf8");
    const voc = fs.readFileSync(path.join(ROOT, "test-orientacion-vocacional/index.html"), "utf8");
    assert(!bf.includes('id="bfHfConsentWrap"'), "bfHfConsentWrap still in Big Five HTML");
    assert(!phq.includes('id="hfConsentWrap"'), "hfConsentWrap still in PHQ-GAD HTML");
    assert(!cbi.includes('id="chkHfConsentWrap"'), "chkHfConsentWrap still in CBI-19 HTML");
    assert(!voc.includes('id="vocAdultHfConsent"'), "vocAdultHfConsent still in Holland HTML");
    assert(bf.includes("onchange=\"this.dataset.userTouched='1'\""), "Missing userTouched guard on Big Five");
    assert(phq.includes("onchange=\"this.dataset.userTouched='1'\""), "Missing userTouched guard on PHQ-GAD");
    assert(cbi.includes("onchange=\"this.dataset.userTouched='1'\""), "Missing userTouched guard on CBI-19");
  });

  // 2. Honest Big Five duration & WhatsApp localStorage persistence
  await test("Honest Big Five duration (15-20 min) across key pages and WhatsApp localStorage persistence", () => {
    for (const rel of ["index.html", "tesis/index.html", "evaluacion/index.html", "big-five/index.html", "app/index.html", "test-big-five-es/index.html", "test-big-five-es/recursos.html", "test-phq-gad-es/phqgad-app.js"]) {
      const s = fs.readFileSync(path.join(ROOT, rel), "utf8");
      assert(!/8–12|8-12|8 a 12/.test(s), `Found outdated 8-12 min Big Five time in ${rel}`);
    }
    const phqJs = fs.readFileSync(path.join(ROOT, "test-phq-gad-es/phqgad-app.js"), "utf8");
    const nomHtml = fs.readFileSync(path.join(ROOT, "test-nom-035/index.html"), "utf8");
    const mdtHtml = fs.readFileSync(path.join(ROOT, "test-riesgo-psicosocial-ecuador/index.html"), "utf8");
    assert(!phqJs.includes("STATE.studyCode ? sessionStorage"), "PHQ-GAD still uses volatile sessionStorage for group drafts");
    assert(!nomHtml.includes("ST.studyCode ? sessionStorage"), "NOM-035 still uses volatile sessionStorage for group drafts");
    assert(!mdtHtml.includes("ST.studyCode ? sessionStorage"), "MDT-58 still uses volatile sessionStorage for group drafts");
  });

  // 3. P1: BivecStatsCore Likert recoder + anti-ID guard
  const statsCtx = loadGlobalScript("shared/bivec-stats-core.js");
  const S = statsCtx.BivecStatsCore;

  await test("P1: recodeLikertCell decodes ES/EN/PT textual Likert & numeric prefixes without touching categorical labels", () => {
    assert.strictEqual(S.recodeLikertCell("Totalmente de acuerdo"), 5);
    assert.strictEqual(S.recodeLikertCell("En desacuerdo"), 2);
    assert.strictEqual(S.recodeLikertCell("5 - Totalmente de acuerdo"), 5);
    assert.strictEqual(S.recodeLikertCell("Strongly disagree"), 1);
    assert.strictEqual(S.recodeLikertCell("Concordo totalmente"), 5);
    assert.strictEqual(S.recodeLikertCell("Casi siempre"), 4);
    assert(Number.isNaN(S.recodeLikertCell("Control")), "Control should not be recoded");
    assert(Number.isNaN(S.recodeLikertCell("Tratamiento")), "Tratamiento should not be recoded");
  });

  await test("P1: parseTable auto-strips ID column AND recodes Likert text while preserving categorical groups", () => {
    const raw = [
      "Participante\tGrupo\tItem1\tItem2",
      "1\tControl\tTotalmente de acuerdo\tDe acuerdo",
      "2\tControl\tDe acuerdo\tNi de acuerdo ni en desacuerdo",
      "3\tTratamiento\tEn desacuerdo\tTotalmente en desacuerdo",
      "4\tTratamiento\t5 - Totalmente de acuerdo\t4 - De acuerdo"
    ].join("\n");
    const tbl = S.parseTable(raw);
    assert(tbl.strippedIdCol && tbl.strippedIdCol.name === "Participante", `ID column not stripped: ${JSON.stringify(tbl.strippedIdCol)}`);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(tbl.headers)), ["Grupo", "Item1", "Item2"]);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(tbl.rows[0])), ["Control", "5", "4"]);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(tbl.rows[1])), ["Control", "4", "3"]);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(tbl.rows[2])), ["Tratamiento", "2", "1"]);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(tbl.rows[3])), ["Tratamiento", "5", "4"]);
    assert(Array.isArray(tbl.recodedLikertCols) && tbl.recodedLikertCols.length === 2, `Expected 2 recoded Likert cols, got ${JSON.stringify(tbl.recodedLikertCols)}`);
  });

  // 4. P2: FIPS 180-4 SHA-256, Word #audit= capsule, /v/ statcheck & CarelessAudit docx
  const docxCtx = loadGlobalScript("shared/bivec-docx-apa7.js");
  const D = docxCtx.BivecDocxApa7;

  await test("P2: Pure-JS sha256HexSync matches Node crypto.createHash('sha256') byte-for-byte", () => {
    for (const sample of ["", "abc", "BIVEC Open Lab · Análisis APA 7 (α = 0,89)", "x".repeat(200)]) {
      const expected = crypto.createHash("sha256").update(sample, "utf8").digest("hex");
      const actual = D._internal.sha256HexSync(sample);
      assert.strictEqual(actual, expected, `SHA-256 mismatch for "${sample.slice(0, 20)}"`);
    }
  });

  await test("P2: buildAuditCapsule produces valid /v/#audit= {p,s,f} URL <= 1750 chars and detects tampering", () => {
    const cap = D.buildAuditCapsule({
      toolSlug: "t-de-student-apa7",
      lang: "es",
      tableTitle: "Comparación de puntajes entre grupos",
      headers: ["Grupo", "n", "M", "DE", "t(58)", "p"],
      rows: [["Control", "30", "14,20", "3,10", "2,45", "0,017"]],
      paragraphs: ["Se halló una diferencia significativa, t(58) = 2,45, p = 0,017."]
    });
    assert(cap.url.startsWith("https://somosbivec.com/v/#audit="), "Invalid audit URL prefix");
    assert(cap.token.length <= 1750, `Audit token too long: ${cap.token.length}`);
    let s = cap.token.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const env = JSON.parse(Buffer.from(s, "base64").toString("utf8"));
    assert(env.p && env.s && env.f, "Envelope missing {p,s,f}");
    const recomputed = crypto.createHash("sha256").update(JSON.stringify(env.p), "utf8").digest("hex").slice(0, 24);
    assert.strictEqual(env.s, recomputed, "Capsule SHA-256 self-check failed against Node crypto");
    // Tamper 1 digit
    env.p.r[0][5] = "0,001";
    const tampered = crypto.createHash("sha256").update(JSON.stringify(env.p), "utf8").digest("hex").slice(0, 24);
    assert.notStrictEqual(env.s, tampered, "Tampered table should not match original SHA-256");
  });

  await test("P2: /v/index.html statcheck flags consistent vs inconsistent APA p-values accurately", () => {
    const vHtml = fs.readFileSync(path.join(ROOT, "v/index.html"), "utf8");
    const m = vHtml.match(/function parseDecNum\(s\)[\s\S]*?function runApaStatcheck\(text\) \{[\s\S]*?return findings;\n  \}/);
    assert(m, "runApaStatcheck not found in v/index.html");
    const runFn = new Function("window", `${m[0]}; return runApaStatcheck;`)(statsCtx);
    const okChecks = runFn("t(58) = 2,45, p = 0,017; F(2, 87) = 6,12, p = 0,003; z = 1,96, p = 0,050");
    assert.strictEqual(okChecks.length, 3, `Expected 3 checks, got ${okChecks.length}`);
    assert(okChecks.every(c => c.ok), `Expected all consistent: ${JSON.stringify(okChecks)}`);

    const badChecks = runFn("t(58) = 2,45, p = 0,850; χ²(1) = 9,20, p = 0,450");
    assert.strictEqual(badChecks.length, 2, `Expected 2 checks, got ${badChecks.length}`);
    assert(badChecks.every(c => !c.ok), `Expected all inconsistent: ${JSON.stringify(badChecks)}`);
  });

  await test("P2/P3: CarelessAudit docx-report.js embeds 0% AI statement & verifiable /v/#audit= {p,s,f} capsule", async () => {
    const mod = await import(pathToFileURL(path.join(ROOT, "shared/careless-audit/docx-report.js")).href);
    const bytes = mod.buildApa7SensitivityDocx({
      locale: "es",
      tier: "moderate",
      tableTitle: "Sensibilidad antes y después",
      tableHeaders: ["Escenario", "n", "α", "ω"],
      tableRows: [["Bruto", "120", "0,79", "0,80"], ["Limpio", "108", "0,86", "0,87"]],
      methodsText: "Se excluyeron 12 casos mediante criterios C/IER (LongString e IRV).",
      noteText: "Nota. Cálculo local.",
      sha256: "abc1234567890"
    });
    assert(bytes instanceof Uint8Array && bytes.length > 500, "Invalid docx bytes");
    assert.strictEqual(bytes[0], 0x50); assert.strictEqual(bytes[1], 0x4b);
    const rawStr = Buffer.from(bytes).toString("utf8");
    assert(rawStr.includes("0 % IA Generativa"), "Missing 0% Generative AI statement in CarelessAudit docx");
    const urlM = rawStr.match(/https:\/\/somosbivec\.com\/v\/#audit=([A-Za-z0-9_-]+)/);
    assert(urlM, "Missing /v/#audit= capsule URL in CarelessAudit docx");
    let b64 = urlM[1].replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    const env = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
    const expectedS = crypto.createHash("sha256").update(JSON.stringify(env.p), "utf8").digest("hex").slice(0, 24);
    assert.strictEqual(env.s, expectedS, "CarelessAudit #audit= envelope failed /v/ SHA-256 verification!");
  });

  // 5. P3: /colaborar/ non-cannibalizing reward & Word annex
  await test("P3: /colaborar/ removes $29 study-pass giveaway and exposes Word C/IER annex export", () => {
    const colJs = fs.readFileSync(path.join(ROOT, "colaborar/colaborar-app.js"), "utf8");
    const colHtml = fs.readFileSync(path.join(ROOT, "colaborar/index.html"), "utf8");
    assert(!colJs.includes("$29 · cupo 500"), "$29 study pass giveaway still present in colaborar-app.js");
    assert(colJs.includes("async function downloadAuditWordAnnex"), "downloadAuditWordAnnex missing");
    assert(colHtml.includes("downloadAuditWordAnnex(this)"), "Word C/IER annex button missing in colaborar/index.html");
  });

  // 6. P4: Envelope AES-256-GCM + 600k PBKDF2 + 256-bit Recovery Key in BivecLocalRoster
  const rosterCtx = loadGlobalScript("shared/bivec-local-roster.js");
  const R = rosterCtx.BivecLocalRoster;

  await test("P4: BivecLocalRoster Envelope AES-256-GCM round-trips via PBKDF2-600k passphrase AND 256-bit Recovery Key", async () => {
    const sampleEntries = [
      ["EST-001", "María Fernanda Pérez"],
      ["EST-002", "Juan Carlos López"],
      ["EST-003", "Ana Lucía Morales"]
    ];
    const t0 = Date.now();
    const { vault, recoveryKey } = await R.encryptRosterEnvelope(sampleEntries, "TEST28", "ClaveClinica#2026!");
    const dt = Date.now() - t0;
    assert.strictEqual(vault.format, "bivec-roster-envelope-v1");
    assert.strictEqual(vault.cipher, "AES-256-GCM");
    assert.strictEqual(vault.slots.passphrase.iterations, 600000);
    assert(/^[0-9A-F]{8}(-[0-9A-F]{8}){7}$/.test(recoveryKey), `Invalid 256-bit recovery key format: ${recoveryKey}`);
    const serialized = JSON.stringify(vault);
    assert(!serialized.includes("María") && !serialized.includes("López"), "Plaintext PII leaked into encrypted vault!");

    const decPass = await R.decryptRosterEnvelope(vault, "ClaveClinica#2026!");
    assert.deepStrictEqual(decPass.entries, sampleEntries);

    const decRec = await R.decryptRosterEnvelope(vault, recoveryKey.toLowerCase());
    assert.deepStrictEqual(decRec.entries, sampleEntries);

    let rejected = false;
    try { await R.decryptRosterEnvelope(vault, "ClaveIncorrecta999"); } catch (e) { rejected = true; }
    assert(rejected, "Wrong passphrase should have been rejected by AES-GCM auth tag");

    const badVault = JSON.parse(serialized);
    badVault.data.ct = (badVault.data.ct[0] === "A" ? "B" : "A") + badVault.data.ct.slice(1);
    let tamperRejected = false;
    try { await R.decryptRosterEnvelope(badVault, recoveryKey); } catch (e) { tamperRejected = true; }
    assert(tamperRejected, "Tampered ciphertext should have failed GCM integrity check");
    console.log(`        (PBKDF2 600k + AES-256-GCM encrypt took ${dt} ms)`);
  });

  console.log(`\nResult: ${passed}/${passed + failures.length} tests passed.`);
  if (failures.length) process.exit(1);
})();

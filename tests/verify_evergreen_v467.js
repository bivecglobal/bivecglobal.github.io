/**
 * verify_evergreen_v467.js
 * Permanent zero-dependency test suite for the 9 evergreen multilingual pillars (36 HTML pages + 8 JS engines):
 *  1. OOXML ZIP/.xlsx/.docx ISO 29500 integrity + XML 1.0 escaping + embedded PNG
 *  2. Binary SPSS .sav round-trip + descriptives
 *  3. PRISMA 2020 SVG & exclusion reason parser across 4 languages
 *  4. Statistical Tables (Z, t, chi2, F) numerical parity vs R
 *  5. Psychometric Bell Curve 7-scale conversions
 *  6. Clinical Scales exact scoring (DASS-21 x2, PCL-5 Clusters B-E, GDS-15 reverse items 1,5,7,11,13)
 *  7. McGoldrick Genogram SVG generation across 4 languages
 *  8. Word (.docx) Templates (APA 7 / ABNT 3cm-2cm / ISO 690 / SOAP / CBT-7 / Intake / Safety)
 *  9. All 36 HTML pages: canonical, 6-way hreflang, JSON-LD, zero emojis, hubs, Cmd+K, sitemap & catalog parity
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const SITE = "https://somosbivec.com";

let passed = 0;
let failed = 0;

async function check(title, fn) {
  try {
    const info = await fn();
    passed++;
    console.log(`  PASS: ${title}${info ? " (" + info + ")" : ""}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL: ${title}\n       -> ${err.message}`);
  }
}

function loadGlobalScript(rel, ctx) {
  vm.runInContext(read(rel), ctx);
}

const EVERGREEN_PATHS = [
  ["/herramientas/convertir-sav-spss-a-excel/", "/en/tools/spss-sav-to-excel-viewer/", "/pt/ferramentas/converter-sav-spss-para-excel/", "/fr/outils/convertir-sav-spss-en-excel/"],
  ["/herramientas/diagrama-prisma-2020/", "/en/tools/prisma-2020-flow-diagram-generator/", "/pt/ferramentas/fluxograma-prisma-2020/", "/fr/outils/diagramme-flux-prisma-2020/"],
  ["/herramientas/tablas-estadisticas-z-t-chi-f/", "/en/tools/statistical-tables-z-t-chi-f/", "/pt/ferramentas/tabelas-estatisticas-z-t-qui-f/", "/fr/outils/tables-statistiques-z-t-khi-f/"],
  ["/herramientas/campana-psicometrica-percentiles-ci/", "/en/tools/psychometric-bell-curve-converter/", "/pt/ferramentas/curva-normal-psicometrica-qi/", "/fr/outils/courbe-normale-psychometrique-qi/"],
  ["/test-dass-21/", "/en/dass-21-test/", "/pt/teste-dass-21/", "/fr/test-dass-21/"],
  ["/test-pcl-5/", "/en/pcl-5-ptsd-test/", "/pt/teste-pcl-5/", "/fr/test-pcl-5/"],
  ["/test-gds-15/", "/en/gds-15-geriatric-depression-scale/", "/pt/teste-gds-15/", "/fr/test-gds-15/"],
  ["/herramientas/generador-genograma-familiar/", "/en/tools/family-genogram-maker/", "/pt/ferramentas/gerador-genograma-familiar/", "/fr/outils/generateur-genogramme-familial/"],
  ["/herramientas/plantillas-word-tesis-clinica/", "/en/tools/free-apa7-word-clinical-templates/", "/pt/ferramentas/modelos-word-tcc-abnt-clinica/", "/fr/outils/modeles-word-memoire-clinique/"]
];

(async () => {
  console.log("=== verify_evergreen_v467 (9 pillars x 4 languages = 36 pages) ===");

  const ctx = {
    window: {},
    globalThis: {},
    Blob,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Int32Array,
    Float64Array,
    DataView,
    ArrayBuffer,
    Math,
    Number,
    Date,
    console
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  loadGlobalScript("shared/bivec-stats-core.js", ctx);
  loadGlobalScript("shared/studio/bivec-studio-io.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-ooxml-kit.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-sav-converter.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-prisma-2020.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-stat-tables.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-bell-curve.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-clinical-scales.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-genogram.js", ctx);
  loadGlobalScript("shared/evergreen/bivec-word-templates.js", ctx);

  await check("1. BivecOoxmlKit builds valid multi-sheet .xlsx and image-embedded .docx ZIP binaries", () => {
    const K = ctx.BivecOoxmlKit;
    assert.strictEqual(K.xmlEsc('A&B <C> "D"\x00'), "A&amp;B &lt;C&gt; &quot;D&quot;");
    const xlsx = K.buildXlsxBytes([
      { name: "Very Long Sheet Name [1]*?/\\ ABCDEFGHIJKLMNOPQRSTUVWXYZ", rows: [["ID", "Score"], [1, 14.5], [2, 18]] },
      { name: "Very Long Sheet Name [1]*?/\\ ABCDEFGHIJKLMNOPQRSTUVWXYZ", rows: [["Var", "Label"], ["Score", "PHQ-9 & GAD-7"]] }
    ]);
    assert(xlsx instanceof Uint8Array && xlsx.length > 500, "xlsx too small");
    assert.strictEqual(xlsx[0], 0x50);
    assert.strictEqual(xlsx[1], 0x4b);
    const xlsxTxt = Buffer.from(xlsx).toString("latin1");
    assert(xlsxTxt.includes("xl/workbook.xml") && xlsxTxt.includes("xl/worksheets/sheet1.xml") && xlsxTxt.includes("xl/worksheets/sheet2.xml"), "Missing expected xlsx entries");
    const sNames = [...xlsxTxt.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]);
    assert.strictEqual(new Set(sNames).size, 2, `Duplicate sheet name collision: ${JSON.stringify(sNames)}`);

    // OWASP A03 CSV Formula Injection shield (neutralizes direct & leading-space formulas while preserving negative numbers)
    const csvSafe = K.toCsvString(["A", "B", "C", "D"], [["=CMD|' /C calc'!A0", " =HYPERLINK(\"x\",\"y\")", " -1+1", "-3.14"]]);
    assert(csvSafe.includes("'=CMD") && csvSafe.includes("' =HYPERLINK") && csvSafe.includes("' -1+1") && csvSafe.includes(",-3.14"), `CSV formula shield failed: ${csvSafe}`);

    // International locale number parser (ES/PT/FR commas, unicode minus, full-width IME, EU/US/FR thousands)
    assert.strictEqual(K.parseLocaleNumber("1,96"), 1.96);
    assert.strictEqual(K.parseLocaleNumber("\u22121,96"), -1.96);
    assert.strictEqual(K.parseLocaleNumber("1.234,56"), 1234.56);
    assert.strictEqual(K.parseLocaleNumber("1,234.56"), 1234.56);
    assert.strictEqual(K.parseLocaleNumber("1\u00A0234,50"), 1234.5);
    assert.strictEqual(K.parseLocaleNumber("－１９２．９３"), -192.93);
    assert(Number.isNaN(K.parseLocaleNumber("-")));

    const tinyPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const docx = K.buildDocxBytes({
      title: "Test APA 7 & ABNT",
      subtitle: "Verification",
      blocks: [
        { type: "h2", text: "Results" },
        { type: "p", text: "Sample paragraph <1> & safe." },
        { type: "table", headers: ["Scale", "Value"], rows: [["Z", "1.96"]] },
        { type: "image", pngBytes: tinyPng, width: 800, height: 400, alt: "Chart" },
        { type: "note", text: "Note. Local generation." }
      ]
    });
    assert(docx instanceof Uint8Array && docx.length > 800, "docx too small");
    assert.strictEqual(docx[0], 0x50);
    assert.strictEqual(docx[1], 0x4b);
    const docxTxt = Buffer.from(docx).toString("latin1");
    assert(docxTxt.includes("word/document.xml") && docxTxt.includes("word/media/image1.png"), "Missing expected docx entries");
    return `xlsx ${xlsx.length} B, docx ${docx.length} B + locale parser OK`;
  });

  await check("2. Binary SPSS .sav round-trip + descriptives + dictionary stats calculation", async () => {
    const IO = ctx.BivecStudioIO;
    const cols = ["id", "arm", "age", "phq9"];
    const rows = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, arm: i % 2 === 0 ? "Control" : "Interv", age: 20 + (i % 15), phq9: 4 + (i % 12) }));
    const ds = IO.buildDatasetObject(cols, rows, { fileName: "unit_test.sav", source: "sav" });
    const blob = IO.exportSavBlob(ds);
    const buf = await blob.arrayBuffer();
    const parsed = await IO.parseSpssSavBuffer(buf);
    assert.strictEqual(parsed.rows.length, 30, `Expected 30 rows, got ${parsed.rows.length}`);
    assert(parsed.columns.includes("phq9"), "Missing phq9 column after .sav round-trip");
    const desc = ctx.BivecSavConverter.computeDescriptives(parsed);
    assert(desc.length >= 3, "Expected at least 3 numeric descriptives");
    const dStats = ctx.BivecSavConverter.computeDictStats({ columns: ["x"], rows: [{ x: "1,5" }, { x: "" }, { x: "2,5" }] });
    assert.strictEqual(dStats[0].valid, 2);
    assert.strictEqual(dStats[0].miss, 1);
    return `round-trip ${parsed.rows.length} rows x ${parsed.columns.length} cols`;
  });

  await check("3. PRISMA 2020 SVG & diverse exclusion reason syntaxes across 4 languages", () => {
    const P = ctx.BivecPrisma2020;
    const reasons = P.parseReasons("Wrong population: 14\nNo control group (n = 9)\nAbstract only (5)\nLanguage [n=3]\nDuplicate 2");
    assert.strictEqual(reasons.list.length, 5);
    assert.strictEqual(reasons.total, 33);
    const sample = {
      mode: "full",
      db: 840, reg: 60, dup: 210, auto: 30, remOther: 10,
      exclTitle: 540, notRet: 12,
      exclReasons: "Wrong outcome: 42\nProtocol only (n=20)\nNon-target design (14)",
      incStudies: 22, incReports: 24,
      otherWeb: 18, otherOrg: 12, otherCit: 15, otherNotRet: 5,
      otherExcl: "Duplicate of database (32)\nOut of scope: 6"
    };
    for (const l of ["es", "en", "pt", "fr"]) {
      const out = P.buildSvg(sample, l);
      assert(out.svg.startsWith("<svg") && out.svg.endsWith("</svg>"), `Invalid PRISMA SVG for ${l}`);
      assert(out.svg.includes("840") && out.svg.includes("22"), `Missing counts in PRISMA SVG for ${l}`);
    }
    return "4 languages SVG + 5 student syntaxes OK";
  });

  await check("4. Statistical Tables (Z, t, chi2, F) R-parity checks", () => {
    const S = ctx.BivecStatsCore;
    assert(Math.abs(S.normCdf(1.96) - 0.9750) < 0.0002, `normCdf(1.96)=${S.normCdf(1.96)}`);
    assert(Math.abs(S.invT(0.05, 10) - 2.2281) < 0.001, `invT(0.05,10)=${S.invT(0.05, 10)}`);
    assert(Math.abs(S.invChi2(0.05, 1) - 3.8415) < 0.002, `invChi2(0.05,1)=${S.invChi2(0.05, 1)}`);
    assert(Math.abs(S.invF(0.05, 2, 30) - 3.3158) < 0.005, `invF(0.05,2,30)=${S.invF(0.05, 2, 30)}`);
    const T = ctx.BivecStatTables;
    const zt = T.buildZTable();
    const tt = T.buildTTable();
    const ct = T.buildChiTable();
    const ft = T.buildFTable(0.05);
    assert(zt.rows.length >= 30);
    // Verify table cells match R directly: t(df=10, alpha2=0.05)=2.228, chi2(df=1, p=0.05)=3.841, F(df1=2, df2=30, p=0.05)=3.32
    assert.strictEqual(tt.rows[9][3], "2.228", `t table df=10 alpha=0.05 got ${tt.rows[9][3]}`);
    assert.strictEqual(ct.rows[0][2], "3.841", `chi2 table df=1 p=0.05 got ${ct.rows[0][2]}`);
    const rowDf30 = ft.rows.find((r) => r[0] === "30");
    assert.strictEqual(rowDf30[2], "3.32", `F table df1=2 df2=30 p=0.05 got ${rowDf30[2]}`);
    return "Z/t/chi2/F cells match R to 3 decimals";
  });

  await check("5. Psychometric Bell Curve 7-scale exact conversions", () => {
    const B = ctx.BivecBellCurve;
    const c0 = B.convertFromZ(0);
    assert.strictEqual(Math.round(c0.t), 50);
    assert.strictEqual(Math.round(c0.iq15), 100);
    assert.strictEqual(Math.round(c0.iq16), 100);
    assert.strictEqual(Math.round(c0.sc), 10);
    assert.strictEqual(c0.stanine, 5);
    assert(Math.abs(c0.p - 50.0) < 0.01);

    const c1 = B.convertFromZ(1);
    assert.strictEqual(Math.round(c1.t), 60);
    assert.strictEqual(Math.round(c1.iq15), 115);
    assert.strictEqual(Math.round(c1.iq16), 116);
    assert.strictEqual(Math.round(c1.sc), 13);
    assert.strictEqual(c1.stanine, 7);
    assert(Math.abs(c1.p - 84.13) < 0.05);
    return "Z=0 & Z=+1 exact across 7 scales";
  });

  await check("6. Clinical Scales exact scoring (DASS-21 x2, PCL-5 Clusters B-E, GDS-15 reverse items)", () => {
    const C = ctx.BivecClinicalScales;
    // DASS-21
    const dZero = C.scoreDass21(new Array(21).fill(0));
    assert.deepStrictEqual([dZero.d, dZero.a, dZero.s], [0, 0, 0]);
    const dMax = C.scoreDass21(new Array(21).fill(3));
    assert.deepStrictEqual([dMax.d, dMax.a, dMax.s], [42, 42, 42]);
    // PCL-5
    const pZero = C.scorePcl5(new Array(20).fill(0));
    assert.strictEqual(pZero.total, 0);
    assert.strictEqual(pZero.dsmMet, false);
    const pMid = C.scorePcl5(new Array(20).fill(2));
    assert.strictEqual(pMid.total, 40);
    assert.strictEqual(pMid.dsmMet, true);
    assert.strictEqual(pMid.positive, true);
    // GDS-15 reverse items (1-based 1, 5, 7, 11, 13 -> 0-based 0, 4, 6, 10, 12)
    const revSet = new Set([0, 4, 6, 10, 12]);
    const allYes = C.scoreGds15(new Array(15).fill(1));
    assert.strictEqual(allYes.total, 10, `All-Yes GDS-15 must equal 10, got ${allYes.total}`);
    const gMax = C.scoreGds15(Array.from({ length: 15 }, (_, i) => (revSet.has(i) ? 0 : 1)));
    assert.strictEqual(gMax.total, 15, `Max GDS-15 must equal 15, got ${gMax.total}`);
    const gMin = C.scoreGds15(Array.from({ length: 15 }, (_, i) => (revSet.has(i) ? 1 : 0)));
    assert.strictEqual(gMin.total, 0, `Min GDS-15 must equal 0, got ${gMin.total}`);
    return "DASS-21, PCL-5 & GDS-15 edge cases exact";
  });

  await check("7. McGoldrick Family Genogram SVG generation across 4 languages", () => {
    const G = ctx.BivecGenogram;
    const data = {
      members: [
        { id: 1, name: "GF", age: "74", sex: "M", gen: 0, isIndex: false, deceased: true, note: "" },
        { id: 2, name: "GM", age: "71", sex: "F", gen: 0, isIndex: false, deceased: false, note: "" },
        { id: 3, name: "IP", age: "28", sex: "F", gen: 1, isIndex: true, deceased: false, note: "Anxiety" }
      ],
      rels: [{ from: 1, to: 2, type: "couple" }, { from: 2, to: 3, type: "close" }]
    };
    for (const l of ["es", "en", "pt", "fr"]) {
      const out = G.buildSvg(data, l);
      assert(out.svg.startsWith("<svg") && out.svg.includes("IP"), `Invalid genogram SVG for ${l}`);
    }
    return "4 languages SVG OK";
  });

  await check("8. Word (.docx) Templates (APA 7 / ABNT 3cm-2cm / ISO 690 / SOAP / CBT-7 / Intake / Safety)", () => {
    const W = ctx.BivecWordTemplates;
    const K = ctx.BivecOoxmlKit;
    const ids = ["thesis", "soap", "cbt", "intake", "safety"];
    let built = 0;
    for (const lang of ["es", "en", "pt", "fr"]) {
      for (const id of ids) {
        const spec = W.buildTemplateSpec(id, lang, { title: "Sample", author: "Author", inst: "University", date: "2026-12-31" });
        const bytes = K.buildDocxBytes(spec);
        assert.strictEqual(bytes[0], 0x50);
        assert.strictEqual(bytes[1], 0x4b);
        if (lang === "pt" && id === "thesis") {
          assert(spec.marginTop === 1701 && spec.marginLeft === 1701 && spec.marginRight === 1134, "PT thesis must use ABNT 3cm/2cm margins");
        }
        built++;
      }
    }
    return `${built} localized .docx templates verified`;
  });

  await check("9. All 36 HTML pages + hubs + Cmd+K + sitemap.xml + catalog-source.json integrity", () => {
    const emojiRe = /[\u{1F300}-\u{1FAFF}]/u;
    const sm = read("sitemap.xml");
    const cat = JSON.parse(read("catalog-source.json"));
    const langCodes = ["es", "en", "pt-BR", "fr"];
    let checked = 0;
    for (const cluster of EVERGREEN_PATHS) {
      for (let i = 0; i < 4; i++) {
        const u = cluster[i];
        const rel = u.slice(1) + "index.html";
        assert(fs.existsSync(path.join(ROOT, rel)), `Missing page ${rel}`);
        const html = read(rel);
        assert(html.includes(`<html lang="${langCodes[i]}">`), `${rel}: wrong html lang`);
        assert(html.includes(`<link rel="canonical" href="${SITE}${u}" />`), `${rel}: wrong canonical`);
        for (let j = 0; j < 4; j++) {
          const hl = j === 2 ? "pt-BR" : ["es", "en", "pt-BR", "fr"][j];
          assert(html.includes(`hreflang="${hl}" href="${SITE}${cluster[j]}"`), `${rel}: missing hreflang ${hl}`);
        }
        assert(html.includes(`hreflang="pt" href="${SITE}${cluster[2]}"`), `${rel}: missing hreflang pt`);
        assert(html.includes(`hreflang="x-default" href="${SITE}${cluster[0]}"`), `${rel}: missing x-default`);
        assert(!emojiRe.test(html), `${rel}: raw OS color emoji detected`);
        // El DASS-21 solo se ofrece en PDF: sus autores no permiten el test abierto al público.
        if (/dass-21/.test(rel)) assert(!/bevRoot|bivec-clinical-scales/.test(html) && /DASS-21[^"]*\.pdf/.test(html), `${rel}: DASS-21 must stay PDF-only`);
        else assert(html.includes('id="bevRoot"'), `${rel}: missing #bevRoot mount`);
        assert(sm.includes(`<loc>${SITE}${u}</loc>`), `${u} missing from sitemap.xml`);
        const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
        assert(ldBlocks.length >= 3, `${rel}: expected 3 JSON-LD blocks`);
        for (const b of ldBlocks) JSON.parse(b[1]);
        checked++;
      }
    }
    const smLocs = (sm.match(/<loc>/g) || []).length;
    assert.strictEqual(smLocs, cat.inventory.sitemap_html_urls, `sitemap (${smLocs}) != catalog (${cat.inventory.sitemap_html_urls})`);
    assert(smLocs >= 315, `Expected at least 315 HTML URLs in sitemap.xml, got ${smLocs}`);

    // Verify Cmd+K finds our new tools in all 4 languages with strict language isolation
    const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
    for (const l of ["es", "en", "pt", "fr"]) {
      const c = cmdk.buildCatalog(l);
      assert(cmdk.searchItems(c, "prisma 2020")[0].id === "ev-prisma", `Cmd+K [${l}] prisma top hit mismatch`);
      assert(cmdk.searchItems(c, "dass 21")[0].id === "ev-dass21", `Cmd+K [${l}] dass21 top hit mismatch`);
      assert(cmdk.searchItems(c, "genogram")[0].id === "ev-genogram", `Cmd+K [${l}] genogram top hit mismatch`);
      if (l !== "es") {
        for (const it of c) assert(it.url.startsWith(`/${l}/`), `Cmd+K [${l}] leak: ${it.url}`);
      }
    }
    return `${checked} pages + ${smLocs} sitemap URLs + 4-lang Cmd+K OK`;
  });

  console.log(`\nResultado verify_evergreen_v467: ${passed}/${passed + failed} checks OK.`);
  if (failed > 0) process.exit(1);
})();

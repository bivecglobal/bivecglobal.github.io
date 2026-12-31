#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log("  PASS:", name);
  } catch (e) {
    console.error("  FAIL:", name, "\n   ->", e.message);
    process.exitCode = 1;
  }
}

check("1. BivecVisor.enLinea supports zero-width guard, ResizeObserver/resize, pinch-to-zoom, wider zoom, crisp re-render, and reajusta()", () => {
  const src = read("shared/bivec-visor.js");
  assert(src.includes("ResizeObserver"), "Missing ResizeObserver in BivecVisor.enLinea");
  assert(src.includes("caja.reajusta = reajusta"), "Missing caja.reajusta hook");
  assert(src.includes("touchmove") && src.includes("nitidoEnLinea"), "Missing pinch zoom or crisp re-render in enLinea");
  assert(src.includes("if (base <= 0) return 0"), "Missing zero-width guard in enLinea");
  assert(src.includes("Math.max(.5, Math.min(3.5"), "Missing wider 0.5..3.5 zoom range in enLinea");
});

check("2. BivecInforme fixes pintaLibre tab-switch blank race, running header maxWidth, subtitle wrap, and Excel formula injection", () => {
  const src = read("shared/bivec-informe.js");
  assert(src.includes("if (!el.classList.contains(\"libre\") || c.clientWidth <= 0)"), "Missing hidden/0px guard in pintaLibre");
  assert(src.includes("if (c.reajusta) c.reajusta()"), "Missing reajusta() call on returning to free PDF tab");
  assert(src.includes("Math.max(40, 162 - x0)"), "Missing running header maxWidth guard");
  assert(src.includes("Math.max(20, 84 - w)"), "Missing ficha width guard");
  assert(src.includes("doc.splitTextToSize(lat(m.sub), 182).slice(0, 2)"), "Missing 2-line subtitle wrap");
  assert(src.includes("return /^[=+\\-@\\t\\r]/.test(s) ? \"'\" + s : s"), "Missing formula-injection sanitizer in BivecInforme.excel()");
});

check("3. Consent & Verification PDFs route through BivecDownload.smartDownload preview", () => {
  const src = read("shared/bivec-consent-legal.js");
  assert(!src.includes("doc.save(`Consentimiento_Informado_"), "Consent PDF must not bypass preview with direct doc.save");
  assert(!src.includes("doc.save(`Constancia_Aplicacion_"), "Verification PDF must not bypass preview with direct doc.save");
  assert(src.includes("global.BivecDownload.smartDownload(doc.output(\"blob\"), consentFname)"), "Consent PDF must call smartDownload");
  assert(src.includes("global.BivecDownload.smartDownload(doc.output(\"blob\"), certFname)"), "Verification PDF must call smartDownload");
});

check("4. BivecBatteryZip: WinAnsi-safe Evolution PDF (0 raw bullets/arrows/ge), dynamic PHQ Item 9 box, dynamic ZIP modal labels & inline pill", () => {
  const src = read("shared/bivec-battery-zip.js");
  assert(!/doc\.text\([^\n]*[●→≥≤]/.test(src), "Raw non-WinAnsi bullet/arrow/ge found inside doc.text() in bivec-battery-zip.js");
  assert(src.includes("doc.setLineDashPattern") && src.includes("doc.circle(lx + 1.5"), "Evolution PDF legend must use vector circle + dashed line");
  assert(src.includes("const boxH = Math.max(18, 9.5 + alertLines.length * 3.6 + 3.2)"), "PHQ Item 9 alert box must size dynamically");
  assert(src.includes("if (y2 > 235) { doc.addPage(); y2 = 19; }"), "PHQ Section II must avoid forced empty page break");
  assert(src.includes(".bbz-opt .bbz-tag{display:inline-block;width:auto;"), "Recomendado badge must be inline pill, not full-width block");
  assert(src.includes("01_${escHtml(lbl1.slug)}/") && src.includes("02_${escHtml(lbl2.slug)}/"), "ZIP modal folders must be dynamic per instrument pair");
  assert(src.includes("if (typeof onReady === \"function\")"), "downloadSingleCombinedPdf must invoke onReady before smartDownload");
});

check("5. Runtime test: BivecBatteryZip.appendCombinedSpssSheet produces clean Row-1 SPSS sheets for all 6 instrument pairs & sanitizes formulas", () => {
  const src = read("shared/bivec-battery-zip.js");
  const w = { addEventListener() {} };
  vm.runInNewContext(src, {
    window: w, document: { addEventListener() {}, getElementById() { return null; } },
    Date, String, Object, Array, Map, Set, Number, Math, JSON, Boolean, isNaN, Promise, Error
  });
  const B = w.BivecBatteryZip;
  assert(typeof B.appendCombinedSpssSheet === "function", "appendCombinedSpssSheet not exported");
  assert.strictEqual(B.pdfClean("● T1 → T2 · ≥ 20 %"), " T1 -> T2 · >= 20 %");

  function makeMockWb() {
    const sheets = [];
    return {
      sheets,
      addWorksheet(name, opts) {
        const ws = {
          name, opts, rows: [], columns: [], autoFilter: null, merged: [],
          addRow(arr) {
            const cells = arr.map((v) => ({ value: v }));
            const row = {
              values: arr, height: 0,
              eachCell(fn) { cells.forEach((c, i) => fn(c, i + 1)); }
            };
            ws.rows.push(row);
            return row;
          },
          getRow(n) { return ws.rows[n - 1]; },
          mergeCells() { ws.merged.push(arguments); }
        };
        sheets.push(ws);
        return ws;
      }
    };
  }

  const fixtures = {
    "bf-es-1.3": { id: 1, participant_code: "=CMD|P01", created_at: 1767000000, normative_tier: "ok", responses_120: "3".repeat(120), duration_sec: 420 },
    "phq-gad-es-1.0": { id: 2, participant_code: "=CMD|P01", created_at: 1767000100, normative_tier: "ok", responses_120: "2121121112121121", t_n: 120, t_e: 100, t_o: 220, validity_flags: 16 },
    "onet-mini-ip-es-1.0": { id: 3, participant_code: "=CMD|P01", created_at: 1767000200, normative_tier: "ok", responses_120: "43210".repeat(6), scores_json: JSON.stringify({ R: 18, I: 15, A: 12, S: 10, E: 8, C: 5, code3: "RIA" }) },
    "cbi-19-es-1.0": { id: 4, participant_code: "=CMD|P01", created_at: 1767000300, normative_tier: "ok", responses_120: "3".repeat(19), scores_json: JSON.stringify({ PB: 79, WB: 68, CB: 54 }) }
  };
  const ids = Object.keys(fixtures);
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const wb = makeMockWb();
      const ws = B.appendCombinedSpssSheet(wb, {
        study: { instrument_id: ids[i] },
        rows: [fixtures[ids[i]]],
        partner: { study: { instrument_id: ids[j] }, rows: [fixtures[ids[j]]] }
      }, { hasRoster: false });
      assert(ws, `Failed to build Base_Combinada_SPSS for ${ids[i]} + ${ids[j]}`);
      assert.strictEqual(ws.opts.views[0].ySplit, 1, "SPSS sheet must freeze row 1");
      assert.strictEqual(ws.merged.length, 0, "SPSS sheet must have 0 merged banner/footer rows");
      assert(ws.autoFilter && ws.autoFilter.from.row === 1, "SPSS sheet must have Row-1 autoFilter");
      assert.strictEqual(ws.rows[0].values[0], "Codigo_Participante", "Row 1 must start directly with variable names");
      assert.strictEqual(ws.rows[1].values[0], "'=CMD|P01", "Formula injection must be neutralized on participant code");
      assert.strictEqual(ws.rows[1].values[1], "Completa", `Expected Completa pairing for ${ids[i]} + ${ids[j]}`);
    }
  }
});

check("6. All 4 test panels: 2-test combined 1-PDF universal, Row-1 SPSS Excel pure, PDF-first group reports, and Burnout bulk ZIP", () => {
  const bf = read("test-big-five-es/bfes-app.js");
  assert(!bf.includes("bat.partner_protocol_id && isPartnerClinical"), "Big Five must allow combined 1-PDF for ALL partners");
  assert(!bf.includes("<iframe src=\"${url}\""), "Big Five must not use legacy blob iframe fallback");
  assert(bf.includes("data.partner || data.partner_export") && bf.includes("appendCombinedSpssSheet"), "Big Five Excel must read data.partner and use appendCombinedSpssSheet");
  assert(bf.includes('addWorksheet("Base_SPSS_Jamovi", { views: [{ state: "frozen", ySplit: 1 }] })'), "Big Five Base_SPSS_Jamovi must freeze row 1");

  const phq = read("test-phq-gad-es/phqgad-app.js");
  assert(!phq.includes('b.partner_protocol_id && b.partner_instrument_id === "bf-es-1.3"'), "PHQ/GAD must allow combined 1-PDF for ALL partners");
  assert(phq.includes('addSpssSheet("Base_PHQ_GAD_SPSS"') && phq.includes("appendCombinedSpssSheet"), "PHQ/GAD Excel must use pure Row-1 addSpssSheet and universal appendCombinedSpssSheet");
  assert(phq.includes("window.BivecDownload.smartDownload(doc.output(\"blob\")"), "PHQ/GAD preview must delegate to zoomable BivecVisor via smartDownload");

  const vocExp = read("orientacion-vocacional/vocational-export.js");
  assert(vocExp.includes("BivecInforme.abrir(modeloGrupo(opts), { directo: 1"), "Vocacional group report must open PDF-first (directo: 1)");
  const voc = read("test-orientacion-vocacional/vocational-standalone.js");
  assert(voc.includes('addWorksheet("Base_Vocacional_RIASEC", { views: [{ state: "frozen", ySplit: 1 }] })'), "Vocacional Excel must use Row-1 pure SPSS headers");
  assert(!voc.includes("ws.mergeCells(1, 1, 1, hdrs.length)"), "Vocacional Base_Vocacional_RIASEC must not have merged Row-1 banner");
  assert(voc.includes("vocCombPdfBtn") && voc.includes("openBatteryZipModal") && voc.includes("appendCombinedSpssSheet"), "Vocacional must wire combined 1-PDF, 2-test ZIP modal, and Base_Combinada_SPSS");

  const cbiB2b = read("test-burnout-cbi/cbi-b2b-v2.js");
  assert(cbiB2b.includes("BivecInforme.abrir(modeloEquipo(analysis, opts), { directo: 1"), "Burnout group report must open PDF-first (directo: 1)");
  const cbi = read("test-burnout-cbi/cbi-app.js");
  assert(cbi.includes('addWorksheet("Base_CBI19", { views: [{ state: "frozen", ySplit: 1 }] })'), "Burnout Excel must use Row-1 pure SPSS headers");
  assert(!cbi.includes("ws.mergeCells(1, 1, 1, hdrs.length)"), "Burnout Base_CBI19 must not have merged Row-1 banner");
  assert(cbi.includes("downloadCbiGroupZip") && cbi.includes("downloadCombinedSinglePdfCbi") && cbi.includes("appendCombinedSpssSheet"), "Burnout must wire bulk ZIP, combined 1-PDF, and Base_Combinada_SPSS");
});

check("7. EN / PT / FR test CSV exports real respostas (not empty demo state.ans) and localized headers", () => {
  const pt = read("shared/bivec-testes-pt.js");
  const en = read("shared/i18n/en/bivec-testes.js");
  const fr = read("shared/i18n/fr/bivec-testes.js");
  for (const [name, src] of [["pt", pt], ["en", en], ["fr", fr]]) {
    assert(src.includes("return respostas[it.id];"), `${name} CSV must read respostas[it.id] instead of cleared state.ans`);
  }
  assert(en.includes('"instrument", "date", "setting", "seconds", "median_ms", "pct_under_1200ms", "max_identical_run"'), "EN CSV must use English headers");
  assert(!en.includes('"sequencia_igual"'), "EN CSV must not leak Portuguese headers");
  assert(fr.includes('"instrument", "date", "contexte", "secondes", "mediane_ms", "pct_moins_1200ms", "suite_identique"'), "FR CSV must use French headers");
  assert(!fr.includes('"sequencia_igual"'), "FR CSV must not leak Portuguese headers");
});

if (!process.exitCode) {
  console.log(`\nALL ${passed}/7 CHECKS PASSED: verify_informes_v455`);
}

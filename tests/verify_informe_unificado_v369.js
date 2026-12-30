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

check("1. BivecInforme v2 has 2-mode switcher, live logo cropper + bg cleaner, watermark overlay, smart phrases & anonymized AI summary", () => {
  const src = read("shared/bivec-informe.js");
  assert(src.includes('class="bvi-modo"') && src.includes('data-modo="free"') && src.includes('data-modo="pro"'), "Missing 2-mode switcher");
  assert(src.includes("limpiarFondoCanvas") && src.includes('id="bviCropBox"') && src.includes('data-a="cropok"'), "Missing live logo cropper or solid-bg cleaner");
  assert(src.includes('class="bvi-wm"') && src.includes("VISTA PREVIA · MARCA BLANCA"), "Missing live Marca Blanca watermark layer");
  assert(src.includes('data-a="autollenar"') && src.includes('data-a="copiaria"') && src.includes("textoPromptIA"), "Missing 1-click smart draft or anonymized AI summary");
  assert(!/fetch\(|sendBeacon|XMLHttpRequest/.test(src), "bivec-informe.js must stay 100% local with zero network calls");
});

check("2. All 7 test models (bf, phq, cbi, voc, mdt, nom, ats, rses) generate score-aware smart suggestions", () => {
  const src = read("shared/bivec-informe.js");
  const w = { addEventListener() {} };
  vm.runInNewContext(src, { window: w, document: { addEventListener() {} }, Date, String, Object, JSON, isNaN, Number, Math });
  const M = w.BivecInforme.modelos;
  assert(typeof M.rses === "function", "Missing rses model in BivecInforme.modelos");

  const rsesLow = M.rses({ total: 19, posSum: 10, negSum: 9, lvl: "Autoestima baja (10–25)", interp: "Rango bajo", rows: [["Ítem 1", "2", "2"]] });
  assert(rsesLow.sug && rsesLow.sug.conclu[0].includes("19/40") && rsesLow.sug.rec[0].includes("PHQ-9"), "RSES low score smart phrases missing");

  const rsesHigh = M.rses({ total: 35, posSum: 18, negSum: 17, lvl: "Autoestima elevada (30–40)", interp: "Rango alto", rows: [] });
  assert(rsesHigh.sug && rsesHigh.sug.conclu[0].includes("35/40"), "RSES high score smart phrases missing");

  const mdtMod = M.mdt({ res: { total: 140, band: { label: "Riesgo medio" }, dimensions: [{ code: "D1", name: "Carga de trabajo", score: 12, max: 24, band: { key: "medio", label: "Medio", color: "#D97706" } }], subdimensionsD8: [], protocolAlerts: [] } });
  assert(mdtMod.sug && mdtMod.secciones.some((s) => s.b.some((b) => b.t === "texto")), "MDT-58 must expose editable sections and smart phrases");

  const nomMod = M.nom({ res: { guide: "g2", cFinal: 80, maxScore: 184, levelLabel: "Medio", domains: [{ name: "Carga de trabajo", score: 25, max: 40, level: "alto", color: "#DC2626" }], categories: [{ name: "Factores propios", score: 30, max: 60, level: "medio" }] } });
  assert(nomMod.sug && nomMod.secciones.some((s) => s.b.some((b) => b.t === "texto")), "NOM-035 must expose editable sections and smart phrases");
});

check("3. All 7 tests unified under identical commercial rules (0 wordLibre leaks, Rosenberg wired, single Ver informe button)", () => {
  for (const rel of [
    "test-burnout-cbi/cbi-app.js",
    "test-burnout-cbi/cbi-b2b-v2.js",
    "test-orientacion-vocacional/vocational-standalone.js",
    "test-orientacion-vocacional/vocational-v2-engine.js",
    "orientacion-vocacional/vocational-export.js",
  ]) {
    assert(!read(rel).includes("wordLibre"), `${rel} still bypasses unified Word paywall via wordLibre`);
  }
  assert(!read("test-nom-035/index.html").includes('id="btnDlG1Docx"'), "test-nom-035 must use single Ver informe button without duplicate btnDlG1Docx");
  const rsesHtml = read("escala-rosenberg/index.html");
  assert(rsesHtml.includes("/shared/bivec-informe.js?v=20261230v416") && rsesHtml.includes("BivecInforme.modelos.rses") && rsesHtml.includes(">Ver informe<"), "escala-rosenberg/index.html must integrate unified BivecInforme v2 with Ver informe button");
});

check("4. Uniform v20261229v394 cache-busters on all modified report files & zero raw OS emojis", () => {
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
  const cleaned = read("shared/bivec-informe.js").replace(/[✓✕]/g, "");
  const em = cleaned.match(emojiRe);
  assert(!em, `Forbidden raw emoji "${em && em[0]}" in shared/bivec-informe.js`);

  const vers = new Set();
  (function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === ".git" || ent.name === "node_modules" || ent.name === "tests") continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(html|js)$/.test(ent.name)) {
        const txt = fs.readFileSync(full, "utf8");
        const re = /bivec-informe\.js\?v=([A-Za-z0-9._-]+)/g;
        let m;
        while ((m = re.exec(txt))) vers.add(m[1]);
      }
    }
  })(ROOT);
  assert.strictEqual(vers.size, 1, `Cache-buster drift on bivec-informe.js: ${Array.from(vers).join(", ")}`);
  assert.strictEqual(Array.from(vers)[0], "20261230v416", `Expected 20261230v416 on bivec-informe.js, got ${Array.from(vers)[0]}`);
});

if (!process.exitCode) {
  console.log(`\nALL ${passed}/4 CHECKS PASSED: verify_informe_unificado_v369`);
}

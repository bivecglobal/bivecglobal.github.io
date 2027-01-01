#!/usr/bin/env node
/**
 * BIVEC v483 — 30-Day Browser-Local Saved/Paid Report Reopen + Paid Checkout Banners Verification
 * Verifies:
 *  1. shared/bivec-informe.js saves, lists, reopens (paid & draft), expires (>30d), and deletes reports in localStorage.
 *  2. All 4 languages (ES, PT, EN, FR) contain localized saved-report card UI strings and updated 30-day toast copy.
 *  3. app/index.html and shared/bivec-cuenta-i18n.js mount saved reports lazily and clear them on explicit logout.
 *  4. All 4 localized Creem paid checkout PNG banners exist in img/creem/ with valid PNG signature and non-empty bytes.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  try {
    fn();
    console.log("  PASS:", name);
    passed++;
  } catch (e) {
    console.error("  FAIL:", name, "\n   ->", e.message);
    process.exitCode = 1;
  }
}

console.log("BIVEC v483 Saved Reports & Checkout Banners Verification");

check("1. ES/PT/EN/FR saved-report UI strings present in bivec-informe.js & bivec-informe-i18n.js", () => {
  const inf = read("shared/bivec-informe.js");
  const i18n = read("shared/bivec-informe-i18n.js");
  for (const key of ["svTitPag", "svTitBor", "svTitCta", "svBadgePag", "svBadgeBor", "svNota", "svAbrir", "svAbrirBor", "svQuitar"]) {
    assert(inf.includes(key + ":"), `shared/bivec-informe.js missing ${key}`);
    assert(i18n.includes(key + ":"), `shared/bivec-informe-i18n.js missing ${key}`);
  }
  assert(inf.includes("Tu informe pagado sigue guardado aquí (30 días)"), "Missing ES paid saved title");
  assert(inf.includes("Seu relatório pago segue salvo aqui (30 dias)"), "Missing PT paid saved title");
  assert(i18n.includes("Your paid report is saved here (30 days)"), "Missing EN paid saved title");
  assert(i18n.includes("Votre rapport payé reste enregistré ici (30 jours)"), "Missing FR paid saved title");
});

check("2. Runtime save/list/reopen/expire/delete simulation in isolated VM", () => {
  const lsMap = new Map();
  const ssMap = new Map();
  const makeStore = (m) => ({
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(String(k), String(v)),
    removeItem: (k) => m.delete(String(k)),
    clear: () => m.clear(),
  });
  const localStorage = makeStore(lsMap);
  const sessionStorage = makeStore(ssMap);

  const listeners = {};
  const hostEl = { innerHTML: "", hidden: true, addEventListener: () => {} };
  const fakeDoc = {
    documentElement: { lang: "es", style: {}, classList: { add() {} } },
    head: { appendChild() {} },
    body: { appendChild() {} },
    readyState: "complete",
    getElementById: () => null,
    querySelector: () => null,
    createElement: () => ({ id: "", textContent: "", style: {}, setAttribute() {}, addEventListener() {} }),
    addEventListener: () => {},
  };
  const win = {
    localStorage,
    sessionStorage,
    location: { pathname: "/test-phq-gad-es/", search: "", href: "https://somosbivec.com/test-phq-gad-es/" },
    document: fakeDoc,
    history: { pushState() {}, state: null },
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
  };
  win.window = win;
  const ctx = vm.createContext(Object.assign({}, win, { console, Date, JSON, Math, Array, Object, String, Number, Boolean, RegExp, Error, Promise }));
  vm.runInContext(read("shared/bivec-informe.js"), ctx);

  const BI = ctx.window.BivecInforme;
  assert(BI && typeof BI.montarGuardados === "function" && typeof BI.listarGuardados === "function" && typeof BI.borrarGuardado === "function", "Missing saved-report exports");

  const sampleModel = { test: "phq", corto: "Informe PHQ-9 y GAD-7", titulo: "Tamizaje", archivo: "Informe_PHQ9", ficha: [["Persona evaluada", "Anónimo"], ["Fecha de evaluación", "1/1/2027"]], secciones: [{ h: "Motivo", b: [{ t: "texto", pide: "Motivo", x: "" }] }] };
  const kb = "bivec:informe_borrador:Informe_PHQ9:abc123";

  // Save draft -> list -> render card
  assert(BI._.guardaSnapshot(sampleModel, kb, { ficha: ["Paciente Prueba", "1/1/2027"] }, false) === true, "guardaSnapshot should return true");
  assert.strictEqual(BI.listarGuardados().length, 1, "Expected 1 saved report");
  assert.strictEqual(BI.listarGuardados()[0].paid, false, "Expected draft paid=false");

  // Simulate $3 report_pass unlock upgrading draft to paid
  sessionStorage.setItem("bivec:pending_report_pass", JSON.stringify({ m: sampleModel, kb, directo: 1, ts: Date.now() }));
  (listeners["bivec:entitlement-unlocked"] || []).forEach((fn) => fn({ detail: { activated: true, plan: "report_pass", checkout_id: "ch_test123" } }));
  const afterPay = BI.listarGuardados();
  assert.strictEqual(afterPay.length, 1, "Should deduplicate by kb");
  assert.strictEqual(afterPay[0].paid, true, "Unlocked report must be marked paid=true");

  // Mount card on matching test page
  BI.montarGuardados(hostEl, {});
  assert.strictEqual(hostEl.hidden, false, "Saved card must become visible");
  assert(hostEl.innerHTML.includes("Tu informe pagado sigue guardado aquí (30 días)"), "Card missing paid header");
  assert(hostEl.innerHTML.includes("Seguir editando / Word y PDF"), "Card missing reopen CTA");

  // Expired (>30 days) entry gets pruned automatically
  const arr = JSON.parse(localStorage.getItem("bivec:saved_reports_v1"));
  arr.push({ kb: "bivec:informe_borrador:old", path: "/test-phq-gad-es/", corto: "Viejo", ts: Date.now() - 35 * 86400000, m: sampleModel });
  localStorage.setItem("bivec:saved_reports_v1", JSON.stringify(arr));
  assert.strictEqual(BI.listarGuardados().length, 1, "Expired >30d report should be pruned");

  // Delete removes snapshot + draft cleanly
  BI.borrarGuardado(kb);
  assert.strictEqual(BI.listarGuardados().length, 0, "Expected 0 reports after delete");
  assert.strictEqual(hostEl.hidden, true, "Host should hide when empty");
});

check("3. Mi cuenta (ES + EN/PT/FR) wires lazy saved-reports slot and clears on explicit logout", () => {
  const app = read("app/index.html");
  const cta = read("shared/bivec-cuenta-i18n.js");
  const auth = read("shared/bivec-auth.js");
  assert(app.includes('id="bviSavedAccountSlot"') && app.includes('id="bviSavedAuthSlot"') && app.includes("bivec:saved_reports_v1"), "app/index.html missing saved report slots or logout cleanup");
  assert(cta.includes("mountSavedReports") && cta.includes("bivec:saved_reports_v1"), "shared/bivec-cuenta-i18n.js missing mountSavedReports");
  assert(auth.includes("bivec:saved_reports_v1"), "shared/bivec-auth.js missing sign-out cleanup for saved_reports_v1");
});

check("4. All 4 localized Creem paid checkout PNG banners exist and are valid PNGs", () => {
  for (const lang of ["es", "en", "pt", "fr"]) {
    const fp = path.join(ROOT, "img", "creem", `bivec-checkout-${lang}.png`);
    assert(fs.existsSync(fp), `Missing ${fp}`);
    const buf = fs.readFileSync(fp);
    assert(buf.length > 50000, `${fp} unexpectedly small (${buf.length} bytes)`);
    assert.strictEqual(buf.slice(0, 8).toString("hex"), "89504e470d0a1a0a", `${fp} is not a valid PNG`);
  }
});

if (!process.exitCode) console.log(`ALL ${passed}/4 v483 CHECKS PASSED`);

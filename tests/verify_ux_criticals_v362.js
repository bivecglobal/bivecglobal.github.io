#!/usr/bin/env node
/**
 * BIVEC Open Lab — Regression suite v362 (6 Critical UX Shocks Fixed)
 * Locks in:
 *  1. Zero undefined pwLang() crash in shared/bivec-paywall.js guest_auth checkout
 *  2. Zero 404 routes in mobile bottom tabs (.bvm-tabs) across es/en/pt/fr/de + _redirects
 *  3. Cmd+K search fixes (no trailing \b stem breakage; crisis, account, tests, converter, EN queries)
 *  4. Strictly opt-in #fAnonNorms for personal self-assessments in PHQ-9/GAD-7 and Big Five
 *  5. BivecInforme <-> BivecPaywall popstate & Escape coordination + toast z-index >= 10100 + PDF mobile modal
 *  6. Home "Evaluar mi empresa" -> /instituciones/, scoped button:active, and pricing tiers excluded from carousel
 */
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("  PASS:", name);
}

console.log("=== verify_ux_criticals_v362 ===");

check("1. bivec-paywall.js has zero undefined pwLang() calls and resets _bpwHistIgnore safely", () => {
  const pw = read("shared/bivec-paywall.js");
  assert(!/\bpwLang\s*\(/.test(pw), "Undefined pwLang() call found in bivec-paywall.js");
  assert(pw.includes("const _pwLang = getPwLang();"), "Missing _pwLang declaration");
  assert(pw.includes("global.__bpwClosing = true;"), "Missing __bpwClosing popstate guard");
  assert(/setTimeout\(function\s*\(\)\s*\{\s*_bpwHistIgnore\s*=\s*false/.test(pw), "Missing _bpwHistIgnore timeout fallback");
});

check("2. Mobile bottom tabs (.bvm-tabs) have 0 dead 404 routes across all 5 languages + _redirects + pricing intact", () => {
  const mjs = read("shared/bivec-movil.js");
  const barra = ["index.html", "tools/espejo/plantilla/en.html", "tools/espejo/plantilla/pt.html", "tools/espejo/plantilla/fr.html"].map((f) => (read(f).match(/<nav class="bvm-tabs[\s\S]*?<\/nav>/) || [""])[0]).join("");
  const routes = Array.from(barra.matchAll(/href="(\/[^"#]*)"/g)).map((x) => x[1]);
  assert(routes.length >= 10, "Unexpectedly few routes in .bvm-tabs");
  for (const r of routes) {
    const rel = r === "/" ? "index.html" : r.replace(/^\/+/, "") + "index.html";
    assert(exists(rel), `Dead 404 route in .bvm-tabs: ${r} (missing ${rel})`);
  }
  assert(mjs.includes(".tiers-grid,.tier-card"), "bivec-movil.js NO selector must exclude .tiers-grid,.tier-card");
  const redir = read("_redirects");
  for (const pfx of ["/en/tools/", "/pt/ferramentas/", "/fr/outils/", "/de/tools/"]) {
    assert(redir.includes(pfx), `_redirects missing 301 fallback for ${pfx}`);
  }
});

check("3. Cmd+K routes crisis, account, tests catalog, converter & EN queries accurately", () => {
  const cmdkJs = read("shared/bivec-cmdk.js");
  assert(!/\\b\([^)]*suicid[^)]*\)\\b/.test(cmdkJs), "Trailing \\b bug still breaks suicidio");
  const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
  const es = cmdk.buildCatalog("es");
  const en = cmdk.buildCatalog("en");
  const mustTop = [
    [es, "suicidio", "/embed/"],
    [es, "mi cuenta", "/app/"],
    [es, "iniciar sesion", "/app/"],
    [es, "login", "/app/"],
    [es, "todos los tests", "/evaluacion/"],
    [es, "hacer un test", "/evaluacion/"],
    [es, "conversor", "/herramientas/conversor-tamano-efecto/"],
    [es, "segunda mirada", "/segunda-mirada/"],
    [es, "terminos", "/terminos/"],
    [es, "doi", "/permanencia/"],
    [en, "sign in", "/en/account/"],
    [en, "datasets", "/en/datasets/"],
  ];
  for (const [cat, q, want] of mustTop) {
    const hits = cmdk.searchItems(cat, q);
    assert(hits.length > 0 && hits[0].url === want, `Query "${q}" expected ${want}, got ${hits[0] && hits[0].url}`);
  }
  assert(cmdk.searchItems(en, "anxiety").length > 0, '[en] "anxiety" must return results');
  assert(cmdk.searchItems(en, "pricing").length > 0, '[en] "pricing" must return results');
});

check("4. Personal PHQ-9/GAD-7 & Big Five self-assessments keep #fAnonNorms opt-in (unchecked by default)", () => {
  const phq = read("test-phq-gad-es/phqgad-app.js");
  const bf = read("test-big-five-es/bfes-app.js");
  assert(!phq.includes("(!STATE.studyCode || Boolean(STATE.studyMeta"), "phqgad-app.js still auto-checks #fAnonNorms for personal self-tests");
  assert(phq.includes("Boolean(STATE.studyCode && STATE.studyMeta && STATE.studyMeta.norm_opt_in)"), "phqgad-app.js missing study-only opt-in guard");
  assert(!bf.includes("(!STUDY_CODE || Boolean(STUDY_META"), "bfes-app.js still auto-checks #fAnonNorms for personal self-tests");
  assert(bf.includes("Boolean(STUDY_CODE && STUDY_META && STUDY_META.norm_opt_in)"), "bfes-app.js missing study-only opt-in guard");
});

check("5. BivecInforme coordinates popstate/Escape with Paywall & all toasts render above z-index 10100", () => {
  const inf = read("shared/bivec-informe.js");
  assert(inf.includes("paywallActivo()") && inf.includes("e.state.bviInforme"), "bivec-informe.js missing Paywall/history.state popstate guard");
  assert(inf.includes("history.state && history.state.bviInforme"), "bivec-informe.js cierra() must check history.state.bviInforme");
  for (const rel of [
    "test-big-five-es/bfes-app.css",
    "test-phq-gad-es/phqgad-app.css",
    "test-burnout-cbi/cbi-app.css",
    "test-orientacion-vocacional/voc-app.css",
    "shared/psicosocial-runner.css",
    "app/index.html"
  ]) {
    const css = read(rel);
    const m = css.match(/\.toast-pill\s*\{[^}]*z-index\s*:\s*(\d+)/);
    assert(m && Number(m[1]) >= 10100, `${rel} .toast-pill z-index must be >= 10100 (got ${m && m[1]})`);
  }
  const auth = read("shared/bivec-auth.js");
  assert(auth.includes("z-index:10130"), "bivec-auth.js .bva-toast must be z-index >= 10100");
  const phqCss = read("test-phq-gad-es/phqgad-app.css");
  assert(phqCss.includes(".modal-bg:not(#pdfModal) { padding:1rem !important; }"), "phqgad-app.css must not force 1rem padding on #pdfModal");
});

check("6. Home 'Evaluar mi empresa' routes to /instituciones/ & button:active excludes positioned buttons", () => {
  const home = read("index.html");
  assert(!/<a\s+href="\/riesgo-psicosocial-ecuador\/"[\s\S]{0,4000}Evaluar mi empresa/.test(home), "Home 'Evaluar mi empresa' still hardcoded to Ecuador");
  assert(/<a\s+href="\/instituciones\/(#sst)?"[\s\S]{0,4000}Evaluar mi empresa/.test(home), "Home 'Evaluar mi empresa' must link to /instituciones/ or /instituciones/#sst");
  const chr = read("shared/bivec-chrome.css");
  assert(chr.includes("button:not(.bva-eye):not(.bvc-lb-nav):not(.bvi-falta):not(#bvcMobCompass):active"), "bivec-chrome.css button:active must exclude positioned transform buttons");
});

console.log(`ALL ${passed}/6 CHECKS PASSED: verify_ux_criticals_v362`);

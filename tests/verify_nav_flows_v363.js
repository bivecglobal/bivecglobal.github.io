#!/usr/bin/env node
/**
 * BIVEC Open Lab — Regression suite v363 (Navigation Bars & Subpage Flow Architecture)
 * Locks in all winning interventions from the 2,000,000-trajectory CRN tournament & 4 blind auditors:
 *  1. Mobile bottom dock Opción 1 Híbrida (ES: Tests | Studio | Calc. | Buscar | Menú/Mi panel; localized EN/PT/FR/DE)
 *  2. PC header promotion of Studio dropdown (all 8 modules), Calculadoras rename, compact ES search, >=1080px Entrar/Mi cuenta label, zero duplicate Studio link in EN/PT/FR/DE
 *  3. Studio bridges: 27/27 standalone APA 7 calculators + /tesis/ + /herramientas/ searchable Studio hits & 8/8 modules + /studio/ 8/8 guide without duplicate guides
 *  4. B2B SST routing: Home -> /instituciones/#sst, all 6 SST hubs -> /instituciones/?tab=sst&pais=<ISO>#planes, NOM-035 primary B2B CTA, planes canonical & _redirects deduplicated
 *  5. All 4 international Psychometric Network Analysis footers link to true Network Analysis URLs (zero machine-learning-* hreflang leakage)
 *  6. /app/ auto-register for group/inst links + Studio sidebar, standardized &inst= group CTAs, honest test-phq-gad-es CTA, scoring guide runner CTA, tesis ?mode=phq9/gad7
 *  7. Crisis & trust loops: /lineas-ayuda/ immediate 22-country /embed/ bar, /voluntariado/ links /estandar/ + /v/ + /embed/, /estandar/ 22-country directory parity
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

console.log("=== verify_nav_flows_v363 ===");

check("1. Mobile bottom dock implements Opción 1 Híbrida (Tests|Studio|Calc.|Buscar|Menú/Mi panel) + accurate Studio/Calc highlighting", () => {
  const mjs = read("shared/bivec-movil.js");
  assert(mjs.includes('es: ["/evaluacion/", "/studio/", "/herramientas/"]'), "ES dock must be Tests | Studio | Calc.");
  assert(mjs.includes('en: ["/en/studio/", "/en/survey-data-cleaner/", "/en/datasets/"]'), "EN dock must be Studio | Cleaner | Datasets");
  assert(mjs.includes('pt: ["/pt/studio/", "/pt/limpeza-dados-questionario/"]'), "PT dock must be Studio | Limpeza");
  assert(mjs.includes("data-slot5") && mjs.includes("data-menu") && mjs.includes("data-cuenta"), "Slot #5 must dynamically swap Menú <-> Mi panel");
  assert(mjs.includes('addEventListener("bivec:auth-change", syncSlot5)'), "Slot #5 must react live to bivec:auth-change");
  assert(mjs.includes("stMod.test(P)"), "Active tab must distinguish Studio modules from standalone calculators");
  const mcss = read("shared/bivec-movil.css");
  assert(mcss.includes(".bvm-tabs a[data-cuenta]::after"), "Signed-in Mi panel tab must show teal dot");
  // Pre-rendered static .bvm-tabs HTML matches Opción 1 Híbrida (0ms paint, 0 CLS)
  const stDock = (read("studio/index.html").match(/<nav class="bvm-tabs\b[\s\S]*?<\/nav>/) || [""])[0];
  assert(stDock.includes('href="/studio/" aria-current="page"') && stDock.includes('data-slot5') && stDock.includes('data-menu'), "studio/index.html static .bvm-tabs must highlight Studio and include data-slot5/data-menu");
  const hrDock = (read("herramientas/index.html").match(/<nav class="bvm-tabs\b[\s\S]*?<\/nav>/) || [""])[0];
  assert(hrDock.includes('href="/herramientas/" aria-current="page"') && hrDock.includes('href="/studio/"'), "herramientas/index.html static .bvm-tabs must highlight Calc. and link Studio");
  const enDock = (read("en/studio/index.html").match(/<nav class="bvm-tabs\b[\s\S]*?<\/nav>/) || [""])[0];
  assert(enDock.includes('href="/en/datasets/"') && enDock.includes('aria-label="Mobile main navigation"'), "en/studio/index.html static .bvm-tabs must link Datasets with localized aria-label");
});

check("2. PC header promotes Studio (8/8 modules), renames Calculadoras, compacts ES search, restores >=1080px Entrar/Mi cuenta label, removes i18n duplicate Studio link", () => {
  const home = read("index.html");
  assert(home.includes('data-dd="studio"') && home.includes("bvcDdStudio") && home.includes("Psicometría de Redes"), "ES header missing promoted Studio dropdown with Psicometría de Redes");
  assert(home.includes('Calculadoras <svg class="bvc-chev"'), "ES header must label calculator dropdown Calculadoras");
  assert(!home.includes('<a class="bvc-dd-a" href="/privacidad/">'), "ES header Más dropdown should be pruned of footer-only Privacidad link");
  for (const rel of ["en/studio/index.html", "pt/studio/index.html", "fr/studio/index.html", "de/studio/index.html"]) {
    const h = read(rel);
    const nav = (h.match(/<nav class="bvc-nav"[\s\S]*?<\/nav>/) || [""])[0];
    assert(nav.includes('data-dd="studio"'), `${rel} missing Studio dropdown`);
    assert(!nav.includes('<a class="bvc-nav-link" href="/' + rel.slice(0, 2) + '/studio/">BIVEC Studio</a>'), `${rel} still has duplicate static BIVEC Studio link`);
  }
  const cjs = read("shared/bivec-chrome.js");
  assert(cjs.includes('if(dd==="studio")') && cjs.includes('class="bvc-acct-lbl"'), "bivec-chrome.js missing studio hover-click and desktop account label");
  const ccss = read("shared/bivec-chrome.css");
  assert(ccss.includes("width:clamp(140px,15vw,210px)") && ccss.includes("@media(min-width:1080px)") && ccss.includes(".bvc-acct-lbl"), "bivec-chrome.css missing compact search or >=1080px account label");
});

check("3. Studio bridges cover 27/27 standalone calculators, /tesis/, /herramientas/ Studio search + 8/8 modules, and /studio/ 8/8 guide", () => {
  const calcDir = path.join(ROOT, "herramientas");
  const slugs = fs.readdirSync(calcDir).filter((d) => exists(`herramientas/${d}/index.html`));
  let missingStudio = [];
  for (const sl of slugs) {
    const html = read(`herramientas/${sl}/index.html`);
    const main = (html.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
    if (!main.includes("/studio/")) missingStudio.push(sl);
  }
  assert.strictEqual(missingStudio.length, 0, "Calculators missing /studio/ bridge in <main>: " + missingStudio.join(", "));
  const herr = read("herramientas/index.html");
  assert(herr.includes('id="studioSearchHits"') && herr.includes("_STUDIO_MODS") && herr.includes("/herramientas/psicometria-redes/"), "herramientas/index.html missing Studio search hits or 8th module Psicometría de Redes");
  const tesis = read("tesis/index.html");
  assert(tesis.includes('href="/studio/"') && tesis.includes('href="../test-phq-gad-es/?mode=phq9"') && tesis.includes('href="../test-phq-gad-es/?mode=gad7"'), "tesis/index.html missing Studio bridge or ?mode=phq9/gad7 links");
  const st = read("studio/index.html");
  assert(st.includes("/herramientas/psicometria-redes/") && st.includes("/herramientas/machine-learning-redes-neuronales/"), "studio/index.html decision guide missing ML or Psicometría de Redes");
  assert(!st.includes("<!-- BIVEC:GUIDES:LINK -->"), "studio/index.html still has duplicated guides block");
});

check("4. B2B SST funnels route cleanly across Home, all 6 country hubs, planes canonical, and _redirects", () => {
  assert(/<a\s+href="\/instituciones\/#sst"[\s\S]{0,4000}Evaluar mi empresa/.test(read("index.html")), "Home Evaluar mi empresa must link to /instituciones/#sst");
  const sstHubs = [
    ["nom-035/index.html", "MX"],
    ["riesgo-psicosocial-ecuador/index.html", "EC"],
    ["riesgo-psicosocial-colombia/index.html", "CO"],
    ["riesgo-psicosocial-peru/index.html", "PE"],
    ["riesgo-psicosocial-chile/index.html", "CL"],
    ["riesgo-psicosocial-espana/index.html", "ES"],
  ];
  for (const [rel, iso] of sstHubs) {
    const main = (read(rel).match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
    assert(main.includes(`/instituciones/?tab=sst&amp;pais=${iso}#planes`), `${rel} missing B2B pricing/proforma CTA for ${iso}`);
  }
  const nom = read("nom-035/index.html");
  assert(/<div class="cta-row">\s*<a href="\/app\/\?view=grupos&amp;inst=nom035&amp;mode=register" class="btn"/.test(nom), "nom-035 primary CTA must be Evaluar mi empresa matching H1");
  const pl = read("planes/index.html");
  assert(pl.includes('rel="canonical" href="https://somosbivec.com/instituciones/"'), "planes/index.html canonical must not contain #planes fragment");
  const redir = read("_redirects");
  assert(exists("en/tools/index.html") && (redir.match(/^\/de\/tools\/ \/de\/studio\/ 301$/gm) || []).length === 1, "_redirects missing /de/tools/ rule or /en/tools/ hub missing");
});

check("5. All 4 international Psychometric Network Analysis footers point to Network Analysis (0 machine-learning-* hreflang leaks)", () => {
  const files = [
    "en/tools/psychometric-network-analysis/index.html",
    "pt/ferramentas/psicometria-redes/index.html",
    "fr/outils/psychometrie-reseaux/index.html",
    "de/tools/psychometrische-netzwerkanalyse/index.html",
  ];
  for (const rel of files) {
    const ftr = (read(rel).match(/<footer\b[\s\S]*?<\/footer>/) || [""])[0];
    assert(!/href="[^"]*machine-learning[^"]*"\s+hreflang=/.test(ftr), `${rel} footer hreflang still leaks to machine-learning`);
    assert(/href="\/herramientas\/psicometria-redes\/"\s+hreflang="es"/.test(ftr), `${rel} footer missing ES psicometria-redes hreflang`);
  }
});

check("6. /app/ auto-registers on group/inst intent + links Studio; Big Five/PHQ-GAD/scoring guide/test runner CTAs are clean", () => {
  const app = read("app/index.html");
  assert(app.includes('href="../studio/"') && app.includes("isGroupIntent") && app.includes("Boolean(qInst)"), "app/index.html missing Studio sidebar link or generalized auto-register");
  for (const [rel, inst] of [["big-five/index.html", "bf-es"], ["phq-gad/index.html", "phq-gad"], ["phq-9/index.html", "phq-gad"], ["gad-7/index.html", "phq-gad"]]) {
    assert(read(rel).includes(`view=grupos&amp;inst=${inst}`), `${rel} missing standardized inst=${inst} group CTA`);
  }
  const tpg = read("test-phq-gad-es/index.html");
  assert(!tpg.includes("Probar aquí primero") && tpg.includes("view=grupos&amp;inst=phq-gad"), "test-phq-gad-es still has deceptive Probar aquí primero button");
  const guide = read("phq-gad/calificar-excel-spss-r/index.html");
  assert(guide.includes('href="/test-phq-gad-es/"') && guide.includes('href="/test-phq-gad-es/recursos"'), "phq-gad scoring guide missing /test-phq-gad-es/ CTA");
});

check("7. Crisis safety & trust loops (/lineas-ayuda/ -> /embed/, /voluntariado/ -> /estandar/ + /v/, /estandar/ 22 countries)", () => {
  assert(read("lineas-ayuda/index.html").includes('href="/embed/"'), "lineas-ayuda/index.html missing immediate /embed/ emergency link");
  assert(read("lineas-ayuda/lineas-ayuda.js").includes('href="/embed/"'), "lineas-ayuda.js missing /embed/ directory link in pintaBarra");
  const volMain = (read("voluntariado/index.html").match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  assert(volMain.includes('href="/estandar/"') && volMain.includes('href="/v/"') && volMain.includes('href="/embed/"'), "voluntariado <main> missing /estandar/, /v/, or /embed/");
  assert(read("estandar/index.html").includes("Directorio vigente de 22 países hispanohablantes"), "estandar/index.html missing 22-country crisis directory parity");
});

console.log(`ALL ${passed}/7 CHECKS PASSED: verify_nav_flows_v363`);

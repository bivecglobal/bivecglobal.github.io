#!/usr/bin/env node
/**
 * BIVEC Open Lab — Full 80-Page International Identity, Isolation, Search & SEO Verifier (v374)
 */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert");

const ROOT = process.cwd();
let passed = 0;

function check(name, fn) {
  fn();
  passed++;
  console.log("  PASS:", name);
}

function walkHtml(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, acc);
    else if (p.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const i18nFiles = ["pt", "en", "fr", "de"].flatMap((l) => walkHtml(path.join(ROOT, l))).sort();
const allHtmlFiles = walkHtml(ROOT).sort();

console.log(`=== verify_i18n_identity_v374 (${i18nFiles.length} i18n / ${allHtmlFiles.length} total HTML) ===`);

check("1. All 80 international pages share exact canonical header, Studio 2-col dropdown, Ctrl+K, dual theme, drawer, backdrop & dock", () => {
  assert.strictEqual(i18nFiles.length, 132, `Expected 132 i18n pages, found ${i18nFiles.length}`);
  const required = [
    'id="siteHeader"',
    'class="bvc-hdr"',
    'data-dd="studio"',
    'id="bvcDdStudio"',
    'id="bvcCmdkTrigger"',
    'class="bvc-tema"',
    'class="t-luna"',
    'class="t-sol"',
    'id="mobMenuBtn"',
    'class="bvc-menu-lines"',
    'id="bvcMobDrawer"',
    'class="bvc-mob-drw"',
    'id="bvcMobBackdrop"',
    'class="bvc-mob-bg"',
    'class="bvm-tabs no-print"',
    'data-busca',
    'data-slot5'
  ];
  for (const f of i18nFiles) {
    const html = fs.readFileSync(f, "utf8");
    const rel = path.relative(ROOT, f);
    for (const token of required) {
      assert(html.includes(token), `${rel} missing canonical token: ${token}`);
    }
  }
});

check("2. Zero Spanish /app/ account leaks or Spanish psychological tests in header/drawer/dock across all 80 i18n pages", () => {
  const esTestsRe = /href="\/(?:big-five|phq-gad|phq-9|gad-7|burnout-laboral|orientacion-vocacional|escala-rosenberg|evaluacion|nom-035|riesgo-psicosocial)/;
  for (const f of i18nFiles) {
    const html = fs.readFileSync(f, "utf8");
    const rel = path.relative(ROOT, f);
    const hdr = (html.match(/<header\s+id="siteHeader"[\s\S]*?<\/header>/) || [""])[0];
    const drw = (html.match(/<div\s+id="bvcMobDrawer"[\s\S]*?<\/div>/) || [""])[0];
    const dock = (html.match(/<nav\s+class="bvm-tabs[\s\S]*?<\/nav>/) || [""])[0];
    assert(!html.includes('id="navAccountBtn"'), `${rel} still contains #navAccountBtn`);
    assert(!/href="\/app\//.test(hdr + drw + dock), `${rel} links to Spanish /app/ inside nav chrome`);
    assert(!esTestsRe.test(hdr + drw + dock), `${rel} leaks Spanish test links inside nav chrome`);
    assert(!html.includes("Edición en Español (ES)") && !html.includes("Estudio Español (ES)"), `${rel} has Spanish label leftover`);
  }
});

check("3. Runtime scripts guard against Spanish /app/ injection and localize aria-labels & BivecCopy", () => {
  const ch = fs.readFileSync(path.join(ROOT, "shared/bivec-chrome.js"), "utf8");
  assert(ch.includes("if(ml&&!b&&!pt&&!fr&&!de)"), "bivec-chrome.js must skip bvcMobAcctLink on non-ES pages");
  assert(ch.includes("_bvcScrollLbl"), "bivec-chrome.js must localize scrollable table/code aria-labels");
  assert(ch.includes("Copie manualmente (Ctrl+C)"), "bivec-chrome.js must localize PT BivecCopy fallback");
  assert(ch.includes("/shared/bivec-cmdk.js?v=20261227v374"), "bivec-chrome.js must load v374 cmdk");
  const mv = fs.readFileSync(path.join(ROOT, "shared/bivec-movil.js"), "utf8");
  assert(mv.includes('if (signed && L === "es")'), "bivec-movil.js must keep Slot 5 as Menu on non-ES pages");
  const idm = fs.readFileSync(path.join(ROOT, "shared/studio/bivec-idioma.js"), "utf8");
  assert(idm.includes('hreflang^="'), "bivec-idioma.js must support pt-BR prefix match");
});

check("4. Ctrl+K default top-8 results are 100% native-language across PT/EN/FR/DE & route queries natively", () => {
  const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
  for (const lang of ["pt", "en", "fr", "de"]) {
    const cat = cmdk.buildCatalog(lang);
    const top8 = cat.slice(0, 8);
    for (const it of top8) {
      assert(it.url.startsWith("/" + lang + "/"), `Ctrl+K default top-8 for lang=${lang} leaked non-native URL: ${it.url}`);
    }
  }
  const cases = [
    ["pt", "alfa", "/pt/ferramentas/alfa-cronbach-omega/"],
    ["pt", "phq", "/pt/phq-gad/"],
    ["pt", "big five", "/pt/big-five/"],
    ["pt", "rosenberg", "/pt/escala-rosenberg/"],
    ["pt", "shapiro", "/pt/ferramentas/teste-normalidade-shapiro-wilk/"],
    ["en", "cronbach", "/en/tools/cronbach-alpha-mcdonald-omega/"],
    ["en", "shapiro", "/en/tools/shapiro-wilk-normality-test/"],
    ["en", "aiken", "/en/tools/aikens-v-content-validity/"],
    ["en", "rci", "/en/tools/reliable-change-index-rci/"],
    ["fr", "cronbach", "/fr/outils/alpha-cronbach-omega-mcdonald/"],
    ["fr", "shapiro", "/fr/outils/test-normalite-shapiro-wilk/"],
    ["fr", "aiken", "/fr/outils/v-aiken-validite-contenu/"],
    ["fr", "rci", "/fr/outils/indice-changement-fiable-rci/"]
  ];
  for (const [lang, q, want] of cases) {
    const cat = cmdk.buildCatalog(lang);
    const hits = cmdk.searchItems(cat, q);
    assert(hits.length > 0 && hits[0].url === want, `Ctrl+K [${lang}] "${q}" expected ${want}, got ${hits[0] && hits[0].url}`);
  }
});

check("5. PT-BR paywall copy, ?modo=aplicar external participant link, and zero-PII telemetry wired", () => {
  const pw = fs.readFileSync(path.join(ROOT, "shared/bivec-paywall.js"), "utf8");
  assert(pw.includes('c.trigger === "informe_pt"') && pw.includes("Marca Branca (CRP)"), "bivec-paywall.js missing informe_pt PT-BR copy");
  assert(pw.includes("Seu espaço tem o BIVEC Pro ativo"), "bivec-paywall.js missing localized pro_active PT-BR view");
  const ptJs = fs.readFileSync(path.join(ROOT, "shared/bivec-testes-pt.js"), "utf8");
  assert(ptJs.includes('get("modo") === "aplicar"') && ptJs.includes("bptApplyBar") && ptJs.includes("quiz-mode"), "bivec-testes-pt.js missing ?modo=aplicar clean mode");
  assert(ptJs.includes('trigger: "informe_pt"') && !ptJs.includes('location.href = "/instituciones/#planes"'), "bivec-testes-pt.js must open PT paywall inline");
  assert(ptJs.includes("trackOps("), "bivec-testes-pt.js missing zero-PII telemetry hooks");
  const css = fs.readFileSync(path.join(ROOT, "shared/bivec-i18n-pages.css"), "utf8");
  assert(css.includes("--bpt-bg:#FFFFFF") && css.includes("--bpt-soft:#F8FAFC"), "bivec-i18n-pages.css must use canonical #FFFFFF/#F8FAFC palette");
});

check("6. Zero duplicate <title> or <link rel='canonical'> across all indexable HTML pages & 0 broken internal links in 80 i18n pages", () => {
  const titles = new Map();
  const canons = new Map();
  for (const f of allHtmlFiles) {
    const html = fs.readFileSync(f, "utf8");
    const rel = path.relative(ROOT, f);
    if (/noindex/i.test((html.match(/<meta\s+name="robots"[^>]*>/i) || [""])[0])) continue;
    const t = (html.match(/<title>([^<]+)<\/title>/i) || [])[1];
    const c = (html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i) || [])[1];
    if (t) {
      const k = t.trim();
      assert(!titles.has(k), `Duplicate <title> "${k}" in ${rel} and ${titles.get(k)}`);
      titles.set(k, rel);
    }
    if (c) {
      const k = c.trim();
      assert(!canons.has(k), `Duplicate canonical "${k}" in ${rel} and ${canons.get(k)}`);
      canons.set(k, rel);
    }
  }
  const urlToFile = (raw) => {
    const clean = raw.split("#")[0].split("?")[0];
    if (!clean || !clean.startsWith("/") || clean.startsWith("//") || clean.startsWith("/api/")) return null;
    if (/\.[a-z0-9]+$/i.test(clean)) return path.join(ROOT, clean.replace(/^\/+/, ""));
    const rel = clean.replace(/^\/+|\/+$/g, "");
    const idx = path.join(ROOT, rel, "index.html");
    if (fs.existsSync(idx)) return idx;
    const htmlFile = path.join(ROOT, rel + ".html");
    if (fs.existsSync(htmlFile)) return htmlFile;
    return idx;
  };
  for (const f of i18nFiles) {
    const html = fs.readFileSync(f, "utf8");
    const rel = path.relative(ROOT, f);
    for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const fp = urlToFile(m[1]);
      if (fp) assert(fs.existsSync(fp), `Broken local path in ${rel}: ${m[1]} -> ${fp}`);
    }
  }
  console.log(`     (${titles.size} unique titles, ${canons.size} unique canonicals checked)`);
});

console.log(`\nALL ${passed}/${passed} v374 INTERNATIONAL IDENTITY, ISOLATION & SEO CHECKS PASSED!`);

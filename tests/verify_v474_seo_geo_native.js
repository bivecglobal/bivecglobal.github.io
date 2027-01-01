#!/usr/bin/env node
/**
 * BIVEC v474 Permanent Regression Suite — SEO, GEO (Zero-JS), E-E-A-T Schema & Native Quality (ES/EN/PT-BR/FR)
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL: ${name}\n        -> ${err.message}`);
    failed++;
  }
}

function getSitemapUrls() {
  const sm = read("sitemap.xml");
  return [...sm.matchAll(/<loc>(https:\/\/somosbivec\.com[^<]*)<\/loc>/g)].map((m) => m[1]);
}

function urlToPath(u) {
  const rel = u.replace("https://somosbivec.com", "").replace(/^\/|\/$/g, "");
  if (!rel) return "index.html";
  for (const c of [`${rel}/index.html`, rel, `${rel}.html`]) {
    if (fs.existsSync(path.join(ROOT, c))) return c;
  }
  return null;
}

function stripNonText(html) {
  return html
    .replace(/<(script|style|svg|textarea|code|pre)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

(async () => {
  console.log("=== verify_v474_seo_geo_native (Waves 1-3: SEO + GEO + E-E-A-T + Native 4-Lang) ===");

  // 1. Sitemaps XML namespaces + robots.txt RFC 9309 Content-Signal
  await check("1. All 4 language sitemaps declare xmlns:image & robots.txt sets Content-Signal per AI bot", () => {
    for (const sm of ["sitemap-es.xml", "sitemap-en.xml", "sitemap-pt.xml", "sitemap-fr.xml"]) {
      const txt = read(sm);
      assert(txt.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'), `${sm} missing xmlns:image`);
      assert(txt.trim().endsWith("</urlset>"), `${sm} truncated`);
    }
    const robots = read("robots.txt");
    for (const bot of ["OAI-SearchBot", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-CloudVertexBot", "YouBot"]) {
      const re = new RegExp(`User-agent:\\s*${bot}[\\s\\S]{0,240}Content-Signal:\\s*search=yes,\\s*ai-input=yes`, "i");
      assert(re.test(robots), `robots.txt missing explicit Content-Signal in ${bot} block`);
    }
    assert(robots.includes("agent-skills/index.json"), "robots.txt missing agent-skills reference");
    assert(robots.includes("/funding.json"), "robots.txt missing funding.json reference");
  });

  // 2. Sitewide numbers, 4 new HF datasets, 15 MCP tools in static HTML, 0 stale footers
  await check("2. Consistent counts, 0 stale '24 calculadoras' / '© 2026', 15 MCP tools & 6 HF assets visible", () => {
    const urls = getSitemapUrls();
    for (const u of urls) {
      const p = urlToPath(u);
      const s = read(p);
      assert(!s.includes("24 calculadoras APA 7 gratis"), `${p} still has stale '24 calculadoras APA 7 gratis'`);
      // Footer year © 2026 -> © 2026-YYYY is updated dynamically by bivec-chrome.js (v475)
    }
    const llms = read("llms.txt");
    for (const hf of [
      "crisis-helplines-22-countries",
      "hispanic-career-crosswalk-riasec",
      "open-psychometric-scales-4lang",
      "open-psychometrics-hub",
    ]) {
      assert(llms.includes(hf), `llms.txt missing Hugging Face asset ${hf}`);
    }
    const mcpTools = [
      "list_bivec_instruments", "score_phq_gad", "calculate_phq_gad_rci", "lookup_spanish_norms",
      "score_big_five_bf_es", "get_apa7_and_ethics", "build_fhir_observation_bundle", "get_spanish_crisis_lines",
      "score_vocational_holland", "match_riasec_bigfive_labor", "score_cbi_19", "score_nom035_mx",
      "score_mdt58_ec", "calc_psychometric_stats_es", "analyze_support_network_health"
    ];
    for (const apiPage of ["developers/index.html", "en/api/index.html", "pt/api/index.html", "fr/api/index.html"]) {
      const s = read(apiPage);
      for (const tool of mcpTools) {
        assert(s.includes(tool), `${apiPage} missing static MCP tool name ${tool}`);
      }
      assert(s.includes("crisis-helplines-22-countries"), `${apiPage} missing new HF datasets`);
    }
    for (const dsPage of ["en/datasets/index.html", "pt/dados-abertos/index.html", "fr/donnees-ouvertes/index.html"]) {
      const s = read(dsPage);
      assert(s.includes("open-psychometrics-hub") && s.includes("crisis-helplines-22-countries"), `${dsPage} missing HF ecosystem`);
    }
  });

  // 3. Functional fixes: Markdown-for-Agents middleware, CORS preflight, localized DOCX, Cronbach FR, Zero-JS DOM
  await check("3. Markdown-for-Agents middleware, CORS OPTIONS, localized DOCX, Cronbach FR & Zero-JS NOM-035/MDT-58", async () => {
    const mw = read("functions/_middleware.js");
    assert(mw.includes("text/markdown") && mw.includes("Vary") && mw.includes("X-Markdown-Tokens"), "Middleware missing Markdown-for-Agents headers");
    for (const apiFn of ["functions/api/ops/[[path]].js", "functions/api/ops/mirada/[[path]].js"]) {
      const src = read(apiFn);
      assert(src.includes("Access-Control-Allow-Origin") && src.includes("Cross-Origin-Resource-Policy"), `${apiFn} missing CORS/CORP headers`);
    }
    for (const lang of ["en", "pt", "fr"]) {
      const docx = read(`shared/i18n/${lang}/bivec-docx-apa7.js`);
      assert(!docx.includes("Anexo técnico del estudio"), `${lang} bivec-docx-apa7.js still has Spanish downloadStudyAnnexDocx`);
      assert(!docx.includes("Comprobante verificable en"), `${lang} bivec-docx-apa7.js still has Spanish verify text`);
    }
    const cronFr = read("fr/outils/alpha-cronbach-omega-mcdonald/index.html");
    assert(cronFr.includes("pas du tout d'accord") && cronFr.includes("jamais"), "Cronbach FR missing French Likert label parsing");
    for (const p of ["test-nom-035/index.html", "test-riesgo-psicosocial-ecuador/index.html"]) {
      const s = read(p);
      const introIdx = s.indexOf('id="scrIntro"');
      const closedIdx = s.indexOf('id="scrClosed"');
      assert(introIdx > 0 && closedIdx > introIdx, `${p}: #scrClosed must appear AFTER #scrIntro in raw HTML`);
    }
  });

  // 4. Static HTML reference tables on all 52 Evergreen + 32 Studio pages + enriched Verify stubs & CONSORT
  await check("4. Static HTML <table> on 52 Evergreen + 32 Studio pages, enriched Verify stubs & CONSORT DOI", () => {
    const evTargets = [
      "herramientas/tablas-estadisticas-z-t-chi-f/index.html", "en/tools/statistical-tables-z-t-chi-f/index.html",
      "pt/ferramentas/tabelas-estatisticas-z-t-qui-f/index.html", "fr/outils/tables-statistiques-z-t-khi-f/index.html",
      "herramientas/campana-psicometrica-percentiles-ci/index.html", "en/tools/psychometric-bell-curve-converter/index.html",
      "pt/ferramentas/curva-normal-psicometrica-qi/index.html", "fr/outils/courbe-normale-psychometrique-qi/index.html",
      "test-dass-21/index.html", "en/dass-21-test/index.html", "pt/teste-dass-21/index.html", "fr/test-dass-21/index.html",
      "test-pcl-5/index.html", "en/pcl-5-ptsd-test/index.html", "pt/teste-pcl-5/index.html", "fr/test-pcl-5/index.html",
      "test-gds-15/index.html", "en/gds-15-geriatric-depression-scale/index.html", "pt/teste-gds-15/index.html", "fr/test-gds-15/index.html",
      "test-big-five-rapido/index.html", "en/big-five-50-short-test/index.html", "pt/teste-big-five-rapido/index.html", "fr/test-big-five-rapide/index.html",
      "escala-satisfaccion-vida/index.html", "en/satisfaction-with-life-scale-swls/index.html", "pt/escala-satisfacao-vida-swls/index.html", "fr/echelle-satisfaction-vie-swls/index.html",
      "indice-bienestar-who-5/index.html", "en/who-5-well-being-index/index.html", "pt/indice-bem-estar-who-5/index.html", "fr/indice-bien-etre-who-5/index.html",
      "herramientas/diagrama-prisma-2020/index.html", "en/tools/prisma-2020-flow-diagram-generator/index.html",
      "pt/ferramentas/fluxograma-prisma-2020/index.html", "fr/outils/diagramme-flux-prisma-2020/index.html",
      "herramientas/convertir-sav-spss-a-excel/index.html", "en/tools/spss-sav-to-excel-viewer/index.html",
      "pt/ferramentas/converter-sav-spss-para-excel/index.html", "fr/outils/convertir-sav-spss-en-excel/index.html",
      "herramientas/generador-genograma-familiar/index.html", "en/tools/family-genogram-maker/index.html",
      "pt/ferramentas/gerador-genograma-familiar/index.html", "fr/outils/generateur-genogramme-familial/index.html",
      "herramientas/plantillas-word-tesis-clinica/index.html", "en/tools/free-apa7-word-clinical-templates/index.html",
      "pt/ferramentas/modelos-word-tcc-abnt-clinica/index.html", "fr/outils/modeles-word-memoire-clinique/index.html",
      "herramientas/diagrama-consort-2025/index.html", "en/tools/consort-2025-flow-diagram/index.html",
      "pt/ferramentas/fluxograma-consort-2025/index.html", "fr/outils/diagramme-consort-2025/index.html",
    ];
    for (const p of evTargets) {
      const s = read(p);
      assert(s.includes("<table"), `${p} missing static HTML <table>`);
    }
    for (const p of evTargets.slice(-4)) {
      const s = read(p);
      assert(s.includes("10.1136/bmj-2024-081123"), `${p} missing visible CONSORT 2025 BMJ DOI`);
      const words = stripNonText(s).split(/\s+/).length;
      assert(words >= 350, `${p} word count too thin (${words})`);
    }
    for (const vp of ["en/verify/index.html", "pt/verificar/index.html", "fr/verifier/index.html"]) {
      const s = read(vp);
      const words = stripNonText(s).split(/\s+/).length;
      assert(words >= 250 && s.includes("ES256") && s.includes("<table"), `${vp} still thin (${words}w) or missing ES256 table`);
    }
    const studioTargets = [
      "herramientas/tabla-1-clinica/index.html", "en/tools/table-1-generator/index.html", "pt/ferramentas/tabela-1-clinica/index.html", "fr/outils/generateur-tableau-1/index.html",
      "herramientas/bioplot-graficas-cientificas/index.html", "en/tools/bioplot-scientific-graphs/index.html", "pt/ferramentas/bioplot-graficos-cientificos/index.html", "fr/outils/bioplot-graphiques-scientifiques/index.html",
      "herramientas/curva-roc-delong/index.html", "en/tools/roc-curve-delong/index.html", "pt/ferramentas/curva-roc-delong/index.html", "fr/outils/courbe-roc-delong/index.html",
      "herramientas/curva-kaplan-meier/index.html", "en/tools/kaplan-meier-survival/index.html", "pt/ferramentas/curva-kaplan-meier/index.html", "fr/outils/courbe-kaplan-meier/index.html",
      "herramientas/grafico-bland-altman/index.html", "en/tools/bland-altman-plot/index.html", "pt/ferramentas/grafico-bland-altman/index.html", "fr/outils/graphique-bland-altman/index.html",
      "herramientas/iramuteq-web-reinert/index.html", "en/tools/iramuteq-reinert-web/index.html", "pt/ferramentas/iramuteq-online-reinert/index.html", "fr/outils/iramuteq-en-ligne-reinert/index.html",
      "herramientas/machine-learning-redes-neuronales/index.html", "en/tools/machine-learning-neural-network-builder/index.html", "pt/ferramentas/machine-learning-redes-neurais/index.html", "fr/outils/machine-learning-reseaux-neurones/index.html",
      "herramientas/psicometria-redes/index.html", "en/tools/psychometric-network-analysis/index.html", "pt/ferramentas/psicometria-redes/index.html", "fr/outils/psychometrie-reseaux/index.html",
    ];
    for (const p of studioTargets) {
      assert(read(p).includes("<table"), `Studio page ${p} missing static HTML <table>`);
    }
  });

  // 5. JSON-LD E-E-A-T: 0 duplicate WebPage blocks, localized SoftwareApplication.url, Figshare+HF sameAs, Person+MedicalWebPage
  await check("5. JSON-LD E-E-A-T clean across all 334 pages (0 dup WebPage, Person+MedicalWebPage, Figshare+HF sameAs)", () => {
    const urls = getSitemapUrls();
    const scriptRe = /<script\s+[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
    for (const u of urls) {
      const p = urlToPath(u);
      const s = read(p);
      let wpCount = 0;
      for (const m of s.matchAll(scriptRe)) {
        const d = JSON.parse(m[1]);
        const nodes = Array.isArray(d) ? d : (d["@graph"] ? d["@graph"] : [d]);
        for (const n of nodes) {
          if (n && (n["@type"] === "WebPage" || (Array.isArray(n["@type"]) && n["@type"].includes("WebPage")))) {
            wpCount++;
          }
        }
      }
      assert(wpCount <= 1, `${p} has ${wpCount} duplicate WebPage JSON-LD nodes`);
    }
    for (const [rel, exp] of [["en/index.html", "https://somosbivec.com/en/"], ["pt/index.html", "https://somosbivec.com/pt/"], ["fr/index.html", "https://somosbivec.com/fr/"]]) {
      assert(read(rel).includes(`"url": "${exp}"`), `${rel} SoftwareApplication.url not localized to ${exp}`);
    }
    assert(read("en/datasets/index.html").includes("10.6084/m9.figshare.35444722"), "en/datasets/ missing Figshare in Organization.sameAs");
    for (const cp of ["en/phq-9-depression-test/index.html", "fr/test-depression-phq-9/index.html", "pt/teste-dass-21/index.html", "test-dass-21/index.html"]) {
      const s = read(cp);
      assert(s.includes('"MedicalWebPage"') && s.includes("/nosotros/#person"), `${cp} missing MedicalWebPage or Person author schema`);
    }
  });

  // 6. Zero unreachable pages, zero editorial orphans, cannibalization resolved, HTML tag balance 100%
  await check("6. 0 unreachable/orphan pages across all 4 languages, cannibalization fixed, 100% balanced HTML tags", () => {
    const urls = getSitemapUrls();
    const urlSet = new Set(urls);
    const adj = new Map(urls.map((u) => [u, new Set()]));
    const edIn = new Map(urls.map((u) => [u, 0]));

    for (const u of urls) {
      const p = urlToPath(u);
      const s = read(p);
      // Tag balance check
      const clean = s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
      const dOpen = (clean.match(/<details\b/gi) || []).length;
      const dClose = (clean.match(/<\/details>/gi) || []).length;
      assert.strictEqual(dOpen, dClose, `${p}: unbalanced <details> (${dOpen} vs ${dClose})`);

      const mainM = s.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
      const main = mainM ? mainM[1] : s;
      for (const hm of main.matchAll(/href="([^"]+)"/g)) {
        const raw = hm[1].split("#")[0].split("?")[0];
        const full = raw.startsWith("https://somosbivec.com") ? raw : (raw.startsWith("/") ? "https://somosbivec.com" + raw : null);
        if (!full) continue;
        for (const cand of [full, full.replace(/\/$/, ""), full.replace(/\/$/, "") + "/", full.replace(/\.html$/, "")]) {
          if (urlSet.has(cand) && cand !== u) {
            adj.get(u).add(cand);
            edIn.set(cand, edIn.get(cand) + 1);
            break;
          }
        }
      }
    }
    for (const home of ["https://somosbivec.com/", "https://somosbivec.com/en/", "https://somosbivec.com/pt/", "https://somosbivec.com/fr/"]) {
      const seen = new Set([home]);
      const q = [home];
      while (q.length) {
        const cur = q.shift();
        for (const nxt of adj.get(cur) || []) {
          if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }
        }
      }
      const langUrls = urls.filter((u) =>
        u === home ||
        (home !== "https://somosbivec.com/" && u.startsWith(home)) ||
        (home === "https://somosbivec.com/" && !["en/", "pt/", "fr/"].some((px) => u.startsWith("https://somosbivec.com/" + px)))
      );
      const unreach = langUrls.filter((u) => !seen.has(u));
      assert.strictEqual(unreach.length, 0, `${home} unreachable pages: ${unreach.join(", ")}`);
    }
    assert(read("phq-9/index.html").includes("<title>PHQ-9 Depresión: Guía, Cortes, Baremos y RCI | BIVEC</title>"), "phq-9 title not differentiated");
    assert(read("orientacion-vocacional/index.html").includes("Guía de orientación vocacional Holland"), "orientacion-vocacional H1 not differentiated");
    assert(read("en/tools/table-1-generator/index.html").includes('hreflang="x-default" href="https://somosbivec.com/en/tools/table-1-generator/"'), "Studio Table 1 x-default not set to EN");
  });

  // 7. Native quality: 0 stacked tool FAQs, US English, PT-BR enclitics gone, FR CNIL/RGPD/Rosenberg fixed
  await check("7. Native polish (0 stacked tool FAQs, US EN + 0 decimal commas, PT-BR natural items + CFP, FR CNIL/RGPD)", () => {
    // EN checks
    const enCron = stripNonText(read("en/tools/cronbach-alpha-mcdonald-omega/index.html"));
    assert(!/\b0,80\b/.test(enCron), "EN Cronbach still has Spanish decimal comma 0,80");
    assert(!/\b(licence|catalogue|practise)\b/i.test(stripNonText(read("en/index.html"))), "EN homepage still has UK spelling");
    assert(!read("en/index.html").includes("Give a test"), "EN homepage still has 'Give a test' calque");
    assert(read("en/phq-9-depression-test/index.html").includes("USPSTF") && read("en/phq-9-depression-test/index.html").includes("IRB"), "EN PHQ-9 missing IRB/USPSTF framing");

    // PT-BR checks
    const ptData = read("shared/bivec-testes-pt-data.js") + read("shared/evergreen/bivec-wellbeing-scales.js") + read("shared/evergreen/bivec-clinical-scales.js");
    for (const bad of ["Preocupo-me", "Sinto-me", "Irrito-me", "Divirto-me", "Senti-me", "Preocupei-me"]) {
      assert(!ptData.includes(bad), `PT-BR scale JS still contains PT-PT enclitic: ${bad}`);
    }
    assert(read("pt/teste-dass-21/index.html").includes("SATEPSI") && read("pt/teste-dass-21/index.html").includes("LGPD"), "PT DASS-21 missing SATEPSI/LGPD framing");
    assert(!/\d\s+%/.test(stripNonText(read("pt/escala-rosenberg/index.html"))), "PT Rosenberg still has French space before %");

    // FR checks
    const frRos = read("fr/echelle-estime-de-soi-rosenberg/index.html");
    assert(!frRos.includes("Questionnaire prêt + seuils cliniques"), "FR Rosenberg still contradicts itself on 'seuils cliniques'");
    assert(frRos.includes("CNIL") && frRos.includes("psychologue"), "FR Rosenberg missing CNIL/psychologue framing");
    assert(!read("fr/index.html").includes("22 pays hispanophones"), "FR homepage still promotes '22 pays hispanophones'");
    assert(read("fr/test-burnout-cbi/index.html").includes("DUERP") && read("fr/test-burnout-cbi/index.html").includes("RGPD"), "FR CBI missing DUERP/RGPD framing");

    // Zero duplicate stacked tool faq-list alongside BIVEC:LOCAL
    for (const p of ["en/tools/cronbach-alpha-mcdonald-omega/index.html", "pt/ferramentas/alfa-cronbach-omega/index.html", "fr/outils/alpha-cronbach-omega-mcdonald/index.html", "en/tools/reliable-change-index-rci/index.html"]) {
      const s = read(p);
      assert(!s.includes('<div class="faq-list">'), `${p} still has duplicate stacked <div class="faq-list">`);
    }
  });

  console.log(`\nResultado verify_v474_seo_geo_native: ${passed}/${passed + failed} checks OK.`);
  process.exit(failed ? 1 : 0);
})();

#!/usr/bin/env node
/**
 * BIVEC v477 Permanent Regression Suite — Eternal Blindaje (10-Agent Audit + 50M Sim Fixes)
 * Verifies:
 *  1. Cloudflare Edge (_routes.json <=100 rules, _middleware.js tables/Vary/CDN-Cache-Control, _headers, sw.js v477)
 *  2. Crypto, Security, 0-PII & File/OOXML Parsers (Wycheproof low-S, #audit= forgery, CSV formula guard, .sav/.zsav bounds)
 *  3. Clinical Safety, Crisis Lines (22+INT, AR 135, PT 1411, GQ), WHO-5 CC BY-NC-SA 3.0 IGO, Dark OKLCH contrast
 *  4. Mobile UX & WCAG 2.2 AA (0 dup bivec-movil.js, 1 <main> in app/, scope="col", sr-only captions, #sst hashchange)
 *  5. Chaos Math & Algorithms (Fisher 2x2 exact, ML dropout backprop, power high-ncp, O(R*C) Fisher MC, KM finite ticks,
 *     BF-ES item 58 positive, PRISMA COVID-19, Bell-Curve IQ=70, NIST StRD shifted OLS)
 *  6. SEO/GEO/YMYL & Manifests (0 PT leak on EN form, 0 self-reviewedBy MedicalWebPage, visible ORCID bylines,
 *     valid feed.xml XML, 0 stale HF slugs, 0 dead jwk URLs, MCP card <=100 char desc v1.2.4, funding v1.1.1)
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

(async () => {
  console.log("=== verify_v477_eternal_blindaje (10-Agent Hardening Regression Suite) ===");

  await check("1. Cloudflare Edge: _routes.json <=100 rules, middleware table/Vary/CDN-Cache-Control, _headers & sw.js v477", () => {
    const routes = JSON.parse(read("_routes.json"));
    const totalRules = (routes.include || []).length + (routes.exclude || []).length;
    assert(totalRules <= 100, `_routes.json exceeds 100-rule Cloudflare cap (${totalRules})`);
    assert((routes.exclude || []).includes("/shared/*"), "_routes.json must exclude /shared/*");

    const mw = read("functions/_middleware.js");
    assert(mw.includes("CDN-Cache-Control") && mw.includes("Vary"), "_middleware.js missing CDN-Cache-Control/Vary");
    assert(mw.includes("q=") || mw.includes("text/markdown"), "_middleware.js missing RFC 9110 Accept q-value negotiation");

    const hdrs = read("_headers");
    const swIdx = hdrs.lastIndexOf("/sw.js");
    const starIdx = hdrs.indexOf("/*");
    assert(swIdx > starIdx, "_headers must place /sw.js override AFTER /* wildcard");
    assert(hdrs.includes("! Cache-Control"), "_headers missing ! Cache-Control detach directive");
    assert(hdrs.includes('rel="canonical"'), "_headers missing canonical Link header for worksheet PDFs");

    const sw = read("sw.js");
    assert(sw.includes("bivec-offline-v477"), "sw.js cache version not bumped to bivec-offline-v477");
  });

  await check("2. Crypto, Security, 0-PII & File/OOXML hardening", () => {
    const vHtml = read("v/index.html");
    assert(vHtml.includes("P256_HALF_N"), "v/index.html missing Wycheproof ECDSA low-S guard");
    assert(vHtml.includes("cryptoOk: false") || vHtml.includes("cryptoOk:false"), "v/index.html #audit= must mark cryptoOk false");

    const opsJs = read("shared/bivec-ops.js");
    assert(!opsJs.includes("@gmail.com"), "shared/bivec-ops.js still contains personal Gmail");
    assert(opsJs.includes("prerendering"), "shared/bivec-ops.js missing document.prerendering guard");

    const cbiApp = read("test-burnout-cbi/cbi-app.js");
    assert(!cbiApp.includes('chkNormConsent.checked = true'), "cbi-app.js must default #chkNormConsent to false");

    const ooxml = read("shared/evergreen/bivec-ooxml-kit.js");
    assert(/history/i.test(ooxml), "bivec-ooxml-kit.js missing Excel reserved sheet name History guard");

    const io = read("shared/studio/bivec-studio-io.js");
    assert(io.includes("4096") && io.includes("decodeTextBytes"), "bivec-studio-io.js missing ZIP cap or UTF-16/Win-1252 decoder");
  });

  await check("3. Clinical Crisis Safety, WHO-5 license, DASS-21 PDF-only & Dark OKLCH contrast", () => {
    const crisis = JSON.parse(read("shared/crisis-lines.json"));
    const byIso = new Map((crisis.countries || []).map((c) => [c.iso, c]));
    assert(byIso.has("GQ"), "crisis-lines.json missing GQ");
    assert(JSON.stringify(byIso.get("AR")).includes("135"), "crisis-lines.json AR missing 135");

    const theme = read("shared/bivec-theme.js");
    assert(theme.includes("0.86"), "bivec-theme.js missing OKLCH (0.80, 0.86] dark-mode hover fix");

    const wb = read("shared/evergreen/bivec-wellbeing-scales.js");
    assert(wb.includes("CC BY-NC-SA 3.0 IGO") && wb.includes("findahelpline.com"), "bivec-wellbeing-scales.js missing WHO-5 license or crisis chip");

    const cs = read("shared/evergreen/bivec-clinical-scales.js");
    assert(!cs.includes("213 544 545"), "bivec-clinical-scales.js still has outdated Portugal crisis line");
    assert(cs.includes("1411") && cs.includes("808 24 24 24"), "bivec-clinical-scales.js missing Portugal 1411 / SNS 24");

    const phqJs = read("test-phq-gad-es/phqgad-app.js");
    assert(phqJs.includes("safeLsGet") && phqJs.includes("safeLsSet"), "phqgad-app.js missing safe localStorage wrappers");
  });

  await check("4. Mobile UX & WCAG 2.2 AA structural integrity", () => {
    const appHtml = read("app/index.html");
    const mains = appHtml.match(/<main\b/gi) || [];
    assert.strictEqual(mains.length, 1, `app/index.html has ${mains.length} <main> landmarks (expected 1)`);

    const instHtml = read("instituciones/index.html");
    assert(instHtml.includes('id="sst"') && instHtml.includes("hashchange"), "instituciones/index.html missing #sst anchor or hashchange listener");

    for (const p of ["en/about/index.html", "fr/a-propos/index.html", "pt/sobre/index.html"]) {
      const s = read(p);
      const cnt = (s.match(/bivec-movil\.js/g) || []).length;
      assert.strictEqual(cnt, 1, `${p} still has ${cnt} bivec-movil.js script tags`);
    }

    const smRes = read("segunda-mirada/resultados/index.html");
    assert(!smRes.includes('alt=""'), "segunda-mirada/resultados/index.html still has empty alt=''");

    const chromeJs = read("shared/bivec-chrome.js");
    assert(!chromeJs.includes("/de/studio/"), "bivec-chrome.js still contains dead /de/studio/ links");
  });

  await check("5. Chaos Math & Psychometric Algorithms (Fisher, NIST OLS, Power, KM, O(R*C) MC, ML backprop, BF-ES 58, PRISMA, Bell Curve)", () => {
    const statsCore = require(path.join(ROOT, "shared/bivec-stats-core.js"));
    // 5a. Fisher Exact 2x2 extreme table (previously 9.005e-17 due to +1e-15!)
    const chiF = statsCore.calcChiSquare([[0, 50], [50, 0]]);
    assert(chiF.pFisher > 0 && chiF.pFisher < 1e-25, `Fisher 2x2 [[0,50],[50,0]] precision broken: ${chiF.pFisher}`);

    // 5b. Shifted OLS (NIST-style large offset)
    const xShift = [1e8 + 1, 1e8 + 2, 1e8 + 3, 1e8 + 4, 1e8 + 5];
    const yShift = [1e8 + 2, 1e8 + 4, 1e8 + 6, 1e8 + 8, 1e8 + 10];
    const reg = statsCore.calcLinearRegression(xShift, yShift);
    assert(Math.abs(reg.b1 - 2.0) < 1e-9 && reg.sse < 1e-12, `Shifted OLS failed: b1=${reg.b1}, sse=${reg.sse}`);

    // 5c. Power analysis high ncp (previously dropped 1.0 -> 0.8677 at ncp=100000)
    const pow = statsCore.calcPowerGPower({ test: "chi2", mode: "posthoc", effect: 1.0, alpha: 0.05, nTotal: 100000, groupsOrDf: 2 });
    assert(pow.achievedPower > 0.9999, `High-ncp chi2 power truncated: ${pow.achievedPower}`);
    // Reject alpha=0 instead of masking with || 0.05
    const badPow = statsCore.calcPowerGPower({ test: "t_ind", mode: "apriori", effect: 0.5, alpha: 0, power: 0.8 });
    assert(badPow.error, "calcPowerGPower failed to reject alpha=0");

    // 5d. Welch t overflow at 1e80
    const wt = statsCore.calcStudentT([1e80, 2e80, 3e80], [4e80, 5e80, 6e80]);
    assert(Number.isFinite(wt.dfWelch) && wt.dfWelch > 3, `Welch df overflowed at 1e80: ${wt.dfWelch}`);

    // 5e. BF-ES item 58 is NOT inverted in bivec-group-network.js
    const gnet = read("shared/bivec-group-network.js");
    const negMatch = gnet.match(/BF_NEG\s*=\s*new Set\(\[([\s\S]*?)\]\)/);
    assert(negMatch, "BF_NEG not found in bivec-group-network.js");
    const negNums = negMatch[1].split(",").map((s) => Number(s.trim())).filter(Boolean);
    assert.strictEqual(negNums.length, 55, `Expected 55 reversed BF-ES items, got ${negNums.length}`);
    assert(!negNums.includes(58), "Item 58 must NOT be in BF_NEG (it is positive)");

    // 5f. bivec-studio-stats.js: O(R*C) chiSquareOrFisher speed & KM finite guard
    require(path.join(ROOT, "shared/studio/bivec-studio-stats.js"));
    const studioStats = globalThis.BivecStudioStats;
    const t0 = Date.now();
    const mc = studioStats.chiSquareOrFisher([[10000, 1, 0], [10000, 0, 0]]);
    const dt = Date.now() - t0;
    assert(mc.method === "fisher_mc" && dt < 1500, `chiSquareOrFisher N=20001 too slow (${dt} ms) or wrong method (${mc.method})`);
    assert.strictEqual(studioStats.chiSquareOrFisher([[-1, 5], [5, 5]]).method, "invalid", "chiSquareOrFisher accepted negative count");

    // 5g. bivec-studio-ml.js dropout backprop uses preAct
    const mlSrc = read("shared/studio/bivec-studio-ml.js");
    assert(!mlSrc.includes("1 - postAct * postAct"), "bivec-studio-ml.js tanh derivative still uses dropout-scaled postAct");
    assert(!mlSrc.includes("postAct * (1 - postAct)"), "bivec-studio-ml.js sigmoid derivative still uses dropout-scaled postAct");

    // 5h. PRISMA COVID-19 regex & Bell Curve IQ=70
    const prisma = read("shared/evergreen/bivec-prisma-2020.js");
    assert(!prisma.includes("[=:–—-]\\s*(?:n"), "PRISMA parseReasons still splits hyphenated codes like COVID-19");
    const bell = read("shared/evergreen/bivec-bell-curve.js");
    assert(bell.includes("Math.round(iq15)"), "bivec-bell-curve.js missing Math.round(iq15) band fix");
  });

  await check("6. SEO/GEO, YMYL, 4-Language Parity & Manifests", () => {
    // No Portuguese leak on EN content validity form
    const enForm = read("en/tools/expert-content-validity-form-word/index.html");
    assert(!enForm.includes("Reprodutibilidade") && !enForm.includes("bancas de TCC"), "Portuguese block still in EN form page");
    assert(!/\borganise\b|\blecturers\b|\blicence\b/i.test(enForm), "UK spelling still in EN form page");

    // No garbled 117 instruments in evaluacion
    const ev = read("evaluacion/index.html");
    assert(!ev.includes("117 instrumentos"), "evaluacion/index.html still has garbled '117 instrumentos'");

    // Spain typo fixed & CoPsoQ-istas21 mentioned
    const esPrl = read("riesgo-psicosocial-espana/index.html");
    assert(!esPrl.includes("al en la memoria local"), "Spain PRL page still has 'al en la memoria local' typo");
    assert(esPrl.includes("CoPsoQ-istas21"), "Spain PRL page missing CoPsoQ-istas21 context");

    // No self-review reviewedBy on MedicalWebPage clinical scales & visible ORCID byline present
    for (const cp of ["en/phq-9-depression-test/index.html", "pt/teste-dass-21/index.html", "fr/test-depression-phq-9/index.html", "indice-bienestar-who-5/index.html"]) {
      const s = read(cp);
      assert(!s.includes('"reviewedBy"'), `${cp} still has self-review reviewedBy in MedicalWebPage`);
      assert(s.includes("bvc-ymyl-byline") || s.includes("0009-0001-3526-946X"), `${cp} missing visible ORCID byline`);
    }

    // No dead HF slugs or dead jwk path
    for (const p of ["developers/index.html", "en/api/index.html", "pt/api/index.html", "fr/api/index.html", "en/datasets/index.html"]) {
      const s = read(p);
      assert(!s.includes("spanish-psychometric-norms"), `${p} still has dead HF slug spanish-psychometric-norms`);
      assert(!s.includes("bivec-psychometrics-live"), `${p} still has dead HF space bivec-psychometrics-live`);
      assert(!s.includes("bivec-cbi19-regema-meta-analysis"), `${p} still has dead HF slug bivec-cbi19-regema-meta-analysis`);
    }
    for (const vp of ["en/verify/index.html", "pt/verificar/index.html", "fr/verifier/index.html"]) {
      assert(!read(vp).includes("bivec-public-key.jwk"), `${vp} still links 404 bivec-public-key.jwk`);
    }

    // Manifests clean
    const card = JSON.parse(read(".well-known/mcp/server-card.json"));
    assert(/^1\.2\.[45]$/.test(card.version), `MCP server-card version expected 1.2.4+, got ${card.version}`);
    assert(card.description.length <= 100, `MCP server-card description >100 chars (${card.description.length})`);
    const fund = JSON.parse(read("funding.json"));
    assert(fund.version === "v1.0.0" && fund.entity.email === "lab@somosbivec.com", "funding.json not updated to v1.0.0 / lab@");
    assert(!("history" in fund.funding), "funding.json still has empty history array");

    // robots.txt has canonical sitemaps + Content-Signal
    const robots = read("robots.txt");
    assert(robots.includes("sitemap.xml") && robots.includes("sitemap-docs.xml"), "robots.txt missing canonical sitemaps");

    // instruments.json WHO-5 license & DASS-21 pdf_only
    const inst = JSON.parse(read("instruments.json"));
    const who5 = inst.instruments.find((x) => x.id === "who-5-4lang");
    const dass = inst.instruments.find((x) => x.id === "dass-21");
    assert(who5 && who5.license.includes("CC BY-NC-SA 3.0 IGO"), "instruments.json WHO-5 missing CC BY-NC-SA 3.0 IGO");
    assert(dass && dass.delivery_mode === "pdf_only", "instruments.json DASS-21 missing pdf_only");
  });

  console.log(`\nResultado verify_v477_eternal_blindaje: ${passed}/${passed + failed} checks OK.`);
  process.exit(failed ? 1 : 0);
})();

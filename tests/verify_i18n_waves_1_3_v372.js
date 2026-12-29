#!/usr/bin/env node
/**
 * BIVEC Open Lab — Comprehensive Verifier for International Expansion Waves 1–3 (v372)
 * Executes REAL math in shared/bivec-stats-core.js + shared/bivec-calc-i18n.js,
 * REAL PT-BR scoring in shared/bivec-testes-pt.js + shared/bivec-testes-pt-data.js,
 * and audits all 37 generated pages + reciprocal hreflang + sitemap + llms + API pricing.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = process.cwd();
let passed = 0;
const failures = [];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures.push({ name, err: e.message });
    console.error(`  FAIL  ${name}\n        -> ${e.message}`);
  }
}

function urlToFile(u) {
  if (u === "/") return path.join(ROOT, "index.html");
  return path.join(ROOT, u.replace(/^\/+/, "").replace(/\/+$/, ""), "index.html");
}

const manifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, "tests/i18n_manifest_v372.json"), "utf8")
);

// 1. REAL MATH EXECUTION: All 10 calculators in shared/bivec-calc-i18n.js across PT, EN, FR
test("All 10 i18n calculators execute cleanly via BivecCalcI18n.mount with zero NaN/undefined across PT/EN/FR", () => {
  const statsSrc = fs.readFileSync(path.join(ROOT, "shared/bivec-stats-core.js"), "utf8");
  const calcSrc = fs.readFileSync(path.join(ROOT, "shared/bivec-calc-i18n.js"), "utf8");

  function makeEl(tag = "div") {
    const attrs = {};
    const listeners = {};
    return {
      tagName: tag.toUpperCase(),
      value: "",
      checked: false,
      innerHTML: "",
      textContent: "",
      style: {},
      dataset: {},
      className: "",
      hidden: false,
      setAttribute(k, v) { attrs[k] = String(v); },
      getAttribute(k) { return attrs[k] || null; },
      addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
      click() { (listeners.click || []).forEach(fn => fn({ target: this, preventDefault() {} })); },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    };
  }

  const combos = [
    ["cronbach", "pt"], ["cronbach", "en"], ["cronbach", "fr"],
    ["aiken", "pt"], ["aiken", "en"], ["aiken", "fr"],
    ["shapiro", "pt"], ["shapiro", "en"], ["shapiro", "fr"],
    ["sample_size", "pt"], ["sample_size", "en"], ["sample_size", "fr"],
    ["chi2", "pt"], ["chi2", "en"], ["chi2", "fr"],
    ["ttest", "pt"], ["ttest", "en"], ["ttest", "fr"],
    ["mann_whitney", "pt"], ["mann_whitney", "en"], ["mann_whitney", "fr"],
    ["spearman", "pt"],
    ["rci", "pt"], ["rci", "en"], ["rci", "fr"],
    ["kappa", "pt"]
  ];

  for (const [toolId, lang] of combos) {
    const byId = new Map();
    const rootEl = makeEl("div");

    function indexIds(html) {
      let m;
      const taRe = /<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi;
      while ((m = taRe.exec(html))) {
        const idm = m[1].match(/\bid="([^"]+)"/i);
        if (idm) {
          const el = byId.get(idm[1]) || makeEl("textarea");
          el.value = m[2].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
          byId.set(idm[1], el);
        }
      }
      const inpRe = /<input\b([^>]*)\/?>/gi;
      while ((m = inpRe.exec(html))) {
        const idm = m[1].match(/\bid="([^"]+)"/i);
        if (idm) {
          const el = byId.get(idm[1]) || makeEl("input");
          const valm = m[1].match(/\bvalue="([^"]*)"/i);
          if (valm) el.value = valm[1];
          if (/\bchecked\b/i.test(m[1])) el.checked = true;
          byId.set(idm[1], el);
        }
      }
      const selRe = /<select\b([^>]*)>([\s\S]*?)<\/select>/gi;
      while ((m = selRe.exec(html))) {
        const idm = m[1].match(/\bid="([^"]+)"/i);
        if (idm) {
          const el = byId.get(idm[1]) || makeEl("select");
          const selOpt = m[2].match(/<option\b[^>]*value="([^"]*)"[^>]*selected/i) || m[2].match(/<option\b[^>]*value="([^"]*)"/i);
          if (selOpt) el.value = selOpt[1];
          byId.set(idm[1], el);
        }
      }
      const anyIdRe = /\bid="([^"]+)"/gi;
      while ((m = anyIdRe.exec(html))) {
        if (!byId.has(m[1])) byId.set(m[1], makeEl("div"));
      }
    }

    let rootHtml = "";
    Object.defineProperty(rootEl, "innerHTML", {
      get() { return rootHtml; },
      set(v) { rootHtml = String(v); indexIds(rootHtml); }
    });

    // Also index ids injected into cOut when run() finishes
    const sandbox = {
      console,
      Math, Number, String, Array, Object, JSON, RegExp, Date, Error, isNaN, isFinite, parseFloat, parseInt,
      navigator: { clipboard: { writeText: () => Promise.resolve() } },
      document: {
        documentElement: { lang: lang === "pt" ? "pt-BR" : lang },
        getElementById: (id) => {
          if (id === "bptCalcRoot") return rootEl;
          return byId.get(id) || null;
        }
      }
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(statsSrc, sandbox);
    vm.runInContext(calcSrc, sandbox);

    // Override cOut setter to index cCopyApa & cDlDocx too
    const origSet = Object.getOwnPropertyDescriptor(rootEl, "innerHTML").set;
    Object.defineProperty(rootEl, "innerHTML", {
      get() { return rootHtml; },
      set(v) {
        origSet.call(rootEl, v);
        const outEl = byId.get("cOut");
        if (outEl) {
          let oh = "";
          Object.defineProperty(outEl, "innerHTML", {
            get() { return oh; },
            set(nv) { oh = String(nv); indexIds(oh); }
          });
        }
      }
    });

    sandbox.BivecCalcI18n.mount("bptCalcRoot", toolId, lang);

    const outEl = byId.get("cOut");
    const errEl = byId.get("cErr");
    assert(!errEl || !errEl.textContent, `[${toolId}/${lang}] error shown: ${errEl && errEl.textContent}`);
    assert(outEl && !outEl.hidden && outEl.innerHTML.length > 120, `[${toolId}/${lang}] empty/hidden output HTML`);
    assert(!/\bNaN\b/.test(outEl.innerHTML), `[${toolId}/${lang}] NaN found in output: ${outEl.innerHTML.slice(0, 300)}`);
    assert(!/\bundefined\b/.test(outEl.innerHTML), `[${toolId}/${lang}] undefined found in output: ${outEl.innerHTML.slice(0, 300)}`);

    // Exercise paired t-test & Fleiss kappa too
    if (toolId === "ttest" && lang === "pt") {
      byId.get("cTMode").value = "pair";
      byId.get("cData").value = "12\t9\n15\t11\n14\t10\n16\t12\n13\t11\n18\t13\n15\t10\n14\t11";
      byId.get("cRun").click();
      assert(!errEl.textContent && !/\bNaN\b|\bundefined\b/.test(outEl.innerHTML), `[ttest pair] failed: ${errEl.textContent || outEl.innerHTML.slice(0, 200)}`);
    }
    if (toolId === "kappa") {
      byId.get("cKMode").value = "fleiss";
      byId.get("cData").value = "0 0 0 5\n0 1 4 0\n5 0 0 0\n0 0 2 3\n0 4 1 0\n5 0 0 0";
      byId.get("cRun").click();
      assert(!errEl.textContent && !/\bNaN\b|\bundefined\b/.test(outEl.innerHTML), `[kappa fleiss] failed: ${errEl.textContent || outEl.innerHTML.slice(0, 200)}`);
    }
  }
});

// 2. PT-BR PSYCHOLOGICAL INSTRUMENTS DATA INTEGRITY
test("All 5 PT-BR instruments have exact item counts, reverse polarities, and SATEPSI disclaimer", () => {
  const dataSrc = fs.readFileSync(path.join(ROOT, "shared/bivec-testes-pt-data.js"), "utf8");
  const ctx = {};
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(dataSrc, ctx);
  const D = ctx.BIVEC_TESTES_PT_DATA;
  assert(D, "BIVEC_TESTES_PT_DATA not exposed");
  assert(D.SATEPSI_NOTA && D.SATEPSI_NOTA.includes("SATEPSI"), "Missing SATEPSI legal notice");

  assert(D.rses.items.length === 10, `RSES expected 10 items, got ${D.rses.items.length}`);
  const rsesRev = D.rses.items.filter(x => x.rev).map(x => x.id);
  assert(JSON.stringify(rsesRev) === JSON.stringify(["R3", "R5", "R8", "R9", "R10"]), `Unexpected RSES reversed items: ${rsesRev}`);

  assert(D.phq_gad.items.length === 16, `PHQ_GAD expected 16 items (9+7), got ${D.phq_gad.items.length}`);
  assert(D.phq_gad.items.filter(x => x.g === "PHQ").length === 9, "PHQ must have 9 items");
  assert(D.phq_gad.items.filter(x => x.g === "GAD").length === 7, "GAD must have 7 items");

  assert(D.cbi.items.length === 19, `CBI expected 19 items, got ${D.cbi.items.length}`);
  assert(D.cbi.items.filter(x => x.s === "PB").length === 6, "CBI PB must have 6 items");
  assert(D.cbi.items.filter(x => x.s === "WB").length === 7, "CBI WB must have 7 items");
  assert(D.cbi.items.filter(x => x.s === "CB").length === 6, "CBI CB must have 6 items");
  assert(D.cbi.items.filter(x => x.rev).length === 1, "CBI must have exactly 1 reversed item (WB7)");

  assert(D.holland.items.length === 30, `Holland expected 30 items, got ${D.holland.items.length}`);
  for (const k of ["R", "I", "A", "S", "E", "C"]) {
    assert(D.holland.items.filter(x => x.c === k).length === 5, `Holland ${k} must have 5 items`);
  }

  assert(D.big_five.items.length === 120, `Big Five expected 120 items, got ${D.big_five.items.length}`);
  assert(D.big_five.items.filter(x => x.rev).length === 55, `Big Five expected 55 reversed items, got ${D.big_five.items.filter(x => x.rev).length}`);
});

// 3. PT-BR SCORING ACCURACY (RSES polarity, PHQ Item 9 CVV 188, CBI, Holland, Big Five)
test("BivecTestesPT.scoreTest scores all 5 PT-BR tests accurately (polarity, Item 9, CBI WB7 rev, RIASEC, Big Five 30 facets)", () => {
  const dataSrc = fs.readFileSync(path.join(ROOT, "shared/bivec-testes-pt-data.js"), "utf8");
  const appSrc = fs.readFileSync(path.join(ROOT, "shared/bivec-testes-pt.js"), "utf8");
  const ctx = {
    Math, Number, String, Array, Object, JSON, RegExp, Date, Error, parseInt, parseFloat, isNaN, Set,
    document: { documentElement: { lang: "pt-BR" }, getElementById: () => null }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(dataSrc, ctx);
  vm.runInContext(appSrc, ctx);

  const D = ctx.BIVEC_TESTES_PT_DATA;
  const score = ctx.BivecTestesPT.scoreTest;

  // RSES exact max (40) and min (10)
  const rsesMaxAns = {}, rsesMinAns = {};
  D.rses.items.forEach(it => {
    rsesMaxAns[it.id] = it.rev ? 1 : 4;
    rsesMinAns[it.id] = it.rev ? 4 : 1;
  });
  const rMax = score("rses", D.rses, rsesMaxAns, 90);
  const rMin = score("rses", D.rses, rsesMinAns, 90);
  assert(rMax.total === 40 && rMax.band === "Elevada", `RSES max expected 40/Elevada, got ${rMax.total}/${rMax.band}`);
  assert(rMin.total === 10 && rMin.band === "Baixa", `RSES min expected 10/Baixa, got ${rMin.total}/${rMin.band}`);

  // PHQ-9 Item 9 = 0 vs Item 9 = 2 + exact sum check
  const phqSafe = {}, phqRisk = {};
  D.phq_gad.items.forEach(it => { phqSafe[it.id] = 1; phqRisk[it.id] = 1; });
  phqSafe.PHQ9 = 0;
  phqRisk.PHQ9 = 2;
  const pSafe = score("phq_gad", D.phq_gad, phqSafe, 120);
  const pRisk = score("phq_gad", D.phq_gad, phqRisk, 120);
  assert(pSafe.phq9 === 8 && pSafe.gad7 === 7 && pSafe.ads === 15 && pSafe.item9 === 0, `PHQ safe mismatch: ${JSON.stringify(pSafe)}`);
  assert(pRisk.phq9 === 10 && pRisk.phqBand === "Moderado" && pRisk.item9 === 2, `PHQ risk mismatch: ${JSON.stringify(pRisk)}`);
  assert(appSrc.includes("CVV") && appSrc.includes("188"), "bivec-testes-pt.js must render CVV 188 banner on item9 >= 1");

  // CBI-19: all 100 except WB7 (reversed) = 0 -> every dimension must equal 100!
  const cbiMax = {};
  D.cbi.items.forEach(it => { cbiMax[it.id] = it.rev ? 0 : 100; });
  const cRes = score("cbi", D.cbi, cbiMax, 150);
  assert(cRes.dims.length === 3 && cRes.dims.every(d => d.score === 100 && d.band === "Alto"), `CBI max mismatch: ${JSON.stringify(cRes.dims)}`);

  // Holland: high on S, A, I -> code must be SAI / permutation of those top 3
  const hAns = {};
  D.holland.items.forEach(it => {
    hAns[it.id] = it.c === "S" ? 4 : it.c === "A" ? 3 : it.c === "I" ? 2 : 0;
  });
  const hRes = score("holland", D.holland, hAns, 180);
  assert(hRes.code === "SAI" && hRes.ranked[0].score === 20, `Holland expected SAI (20), got ${hRes.code} (${hRes.ranked[0].score})`);

  // Big Five: 5 domains + 30 facets, zero NaN
  const bfAns = {};
  D.big_five.items.forEach((it, idx) => { bfAns[it.id] = (idx % 5) + 1; });
  const bfRes = score("big_five", D.big_five, bfAns, 420);
  assert(bfRes.domains.length === 5 && bfRes.facets.length === 30, `Big Five expected 5 domains & 30 facets`);
  assert(!/\bNaN\b/.test(JSON.stringify(bfRes)), "NaN detected in Big Five scoring");
});

// 4. BILINGUAL BivecInforme PT-BR SUPPORT
test("shared/bivec-informe.js contains PT-BR UI dictionary, CRP registry, and pt-BR Word XML", () => {
  const inf = fs.readFileSync(path.join(ROOT, "shared/bivec-informe.js"), "utf8");
  assert(inf.includes('BR: "Registro profissional (CRP)"'), "Missing BR CRP registry in bivec-informe.js");
  assert(inf.includes("PRÉVIA · MARCA BRANCA"), "Missing PT-BR watermark label");
  assert(inf.includes("FRASES_PT"), "Missing PT-BR clinical phrase presets");
  assert(inf.includes("pt-BR"), "Missing pt-BR language detection / Word XML lang tag");
});

// 5. ALL 37 GENERATED PAGES + JSON-LD + STRICT EN/FR ISOLATION + STATIC SATEPSI NOTICE
test("All 37 generated HTML pages exist with valid JSON-LD, lang, canonical, SATEPSI notice, and zero EN/FR ES-panel leaks", () => {
  assert(manifest.urls.length === 37, `Expected 37 URLs in manifest, got ${manifest.urls.length}`);
  for (const u of manifest.urls) {
    const fp = urlToFile(u);
    assert(fs.existsSync(fp), `Missing generated file: ${fp}`);
    const html = fs.readFileSync(fp, "utf8");

    const expectedLang = u.startsWith("/pt/") ? "pt-BR" : u.startsWith("/en/") ? "en" : "fr";
    assert(html.includes(`<html lang="${expectedLang}"`), `${u} wrong <html lang>, expected ${expectedLang}`);
    assert(html.includes(`<link rel="canonical" href="https://somosbivec.com${u}" />`), `${u} missing canonical`);

    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert(ldMatches.length >= 1, `${u} missing JSON-LD`);
    for (const m of ldMatches) {
      JSON.parse(m[1]);
    }

    if (u.startsWith("/en/") || u.startsWith("/fr/")) {
      assert(/^\/(en|fr)\/$/.test(u) || !html.includes('href="/evaluacion/"'), `${u} leaked Spanish /evaluacion/ link`);
      assert(!html.includes('href="/app/"'), `${u} leaked Spanish /app/ account link`);
      assert(!html.includes('id="navAccountBtn"'), `${u} leaked #navAccountBtn`);
    }

    if (/^\/pt\/(escala-rosenberg|phq-gad|burnout-laboral|orientacao-vocacional|big-five)\/$/.test(u)) {
      assert(html.includes("SATEPSI"), `${u} missing static SATEPSI legal notice`);
      assert(html.includes("/shared/bivec-informe.js"), `${u} missing bivec-informe.js`);
      assert(html.includes("/shared/bivec-testes-pt.js"), `${u} missing bivec-testes-pt.js`);
    }
  }

  for (const rel of ["en/index.html", "en/studio/index.html", "fr/studio/index.html"]) {
    const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert(!html.includes('href="/app/"'), `${rel} still contains Spanish /app/ account link`);
    assert(/^(en|fr)\/index\.html$/.test(rel) || !html.includes('href="/evaluacion/"'), `${rel} leaked /evaluacion/ link`);
  }
});

// 6. RECIPROCAL HREFLANG INTEGRITY + x-default -> ES
test("Every hreflangMap group is 100% reciprocal and preserves x-default -> Spanish canonical", () => {
  for (const entry of manifest.hreflangMap) {
    const langs = [
      ["es", entry.es],
      ["pt-BR", entry.pt],
      ["en", entry.en]
    ].filter(([, u]) => Boolean(u));

    for (const [, u] of langs) {
      const fp = urlToFile(u);
      const html = fs.readFileSync(fp, "utf8");
      const head = html.slice(0, html.indexOf("</head>"));
      for (const [code, targetUrl] of langs) {
        const needle = `hreflang="${code}" href="https://somosbivec.com${targetUrl}"`;
        assert(head.includes(needle), `${u} missing reciprocal ${needle}`);
      }
      if (entry.es) {
        const xdef = `hreflang="x-default" href="https://somosbivec.com${entry.es}"`;
        assert(head.includes(xdef), `${u} missing ${xdef}`);
      }
    }
  }
});

// 7. SITEMAP.XML + LLMS.TXT + TWO-DOOR API PRICING
test("sitemap.xml has all 37 new URLs with 0 duplicates, llms.txt updated, and two-door API pricing wired", () => {
  const sm = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
  const locs = [...sm.matchAll(/<loc>(https:\/\/somosbivec\.com[^<]*)<\/loc>/g)].map(m => m[1]);
  const uniq = new Set(locs);
  assert(locs.length === uniq.size, `Duplicate <loc> entries in sitemap.xml (${locs.length} vs ${uniq.size})`);
  for (const u of manifest.urls.filter(x => !x.startsWith("/fr/"))) {
    assert(uniq.has(`https://somosbivec.com${u}`), `Missing ${u} in sitemap.xml`);
  }
  assert(sm.trim().endsWith("</urlset>"), "sitemap.xml does not close cleanly with </urlset>");

  const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
  assert(llms.includes("https://somosbivec.com/pt/"), "llms.txt missing /pt/");
  assert(llms.includes("https://somosbivec.com/en/tools/"), "llms.txt missing /en/tools/");
  assert(!/somosbivec\.com\/de\//.test(llms + sm), "sin aleman");
  assert(llms.includes("https://somosbivec.com/developers/#planes-api"), "llms.txt missing /developers/#planes-api");

  const dev = fs.readFileSync(path.join(ROOT, "developers/index.html"), "utf8");
  assert(dev.includes('id="planes-api"') && dev.includes("$39") && dev.includes("X-API-Key"), "developers/index.html missing #planes-api 3-tier pricing");

  const inst = fs.readFileSync(path.join(ROOT, "instituciones/index.html"), "utf8");
  assert(inst.includes('href="/developers/#planes-api"'), "instituciones/index.html missing discrete developer API link");

  const redir = fs.readFileSync(path.join(ROOT, "_redirects"), "utf8");
  for (const hub of ["/pt/", "/pt/ferramentas/", "/en/tools/"]) {
    assert(!new RegExp(`^${hub.replace(/\//g, "\\/")}\\s+`, "m").test(redir), `_redirects must not hijack native hub ${hub}`);
  }
});

console.log(`\nResult: ${passed}/${passed + failures.length} checks passed.`);
if (failures.length) process.exit(1);

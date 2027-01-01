#!/usr/bin/env node
/**
 * verify_v473_10x.js
 * Permanent verification suite for Operación 10x–20x (v473):
 *  1. CONSORT 2025 engine (2-arm & 3-arm SVG + live arithmetic check across ES/EN/PT/FR)
 *  2. 6 new pages (4 CONSORT 2025 + 2 Table 1 Guides) + 4-way Table 1 hreflang + sitemaps + Cmd+K
 *  3. 56 direct printable PDFs in sitemap-docs.xml (0 docx/xlsx) + competitor PDF removed
 *  4. Crawl/SEO/Speed/Header/OG/PWA zero-regression guardrails (0 titles >60, 0 descs >160, 0 .webp OG, 0 zombies)
 *  5. Viral 9:16 Story PNG + un-hidden #cmp= panel + localStorage diagram drafts + localized i18n tool keywords + Proforma PDF on EN/PT/FR plans
 */
"use strict";

const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://somosbivec.com";
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    const info = fn();
    passed++;
    console.log(`  PASS: ${name}${info ? " (" + info + ")" : ""}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL: ${name}\n        -> ${err.message}`);
  }
}

function unescHtml(s) {
  return String(s).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
}

console.log("=== verify_v473_10x (Operación 10x–20x: Crawl + 48 PDFs + CONSORT 2025 + Table 1 + OG + PWA + UX) ===");

check("1. CONSORT 2025 engine generates valid 2-arm & 3-arm SVG + arithmetic checks in 4 languages", () => {
  const C = require(path.join(ROOT, "shared/evergreen/bivec-consort-2025.js"));
  const st2 = {
    armsMode: 2, assessed: 180, exCrit: 34, exDec: 12, exOth: 6,
    arms: [
      { name: "Arm A", alloc: 64, recv: 62, notRecvReason: "Withdrew", lost: 4, lostReason: "Moved", disc: 2, discReason: "", anal: 64, exclAnal: 0, exclAnalReason: "" },
      { name: "Arm B", alloc: 64, recv: 63, notRecvReason: "Withdrew", lost: 5, lostReason: "Moved", disc: 1, discReason: "", anal: 63, exclAnal: 1, exclAnalReason: "Missing" },
      { name: "Arm C", alloc: 60, recv: 58, notRecvReason: "", lost: 3, lostReason: "", disc: 0, discReason: "", anal: 60, exclAnal: 0, exclAnalReason: "" }
    ]
  };
  for (const l of ["es", "en", "pt", "fr"]) {
    const r2 = C.buildSvg(st2, l);
    assert(r2.svg.startsWith("<svg") && r2.svg.includes("CONSORT 2025"), `Invalid 2-arm SVG for ${l}`);
    assert.strictEqual(r2.randomized, 128);
    assert.strictEqual(r2.warnings.length, 0, `Unexpected warning for balanced 2-arm ${l}`);
    const st3 = Object.assign({}, st2, { armsMode: 3, assessed: 240 });
    const r3 = C.buildSvg(st3, l);
    assert(r3.svg.includes("Arm C") && r3.warnings.length === 0, `Invalid 3-arm SVG for ${l}`);
    const bad = Object.assign({}, st2, { assessed: 200 });
    assert(C.buildSvg(bad, l).warnings.length >= 1, `Expected arithmetic warning for unbalanced ${l}`);
  }
  return "4 languages x 2-arm/3-arm + arithmetic checks OK";
});

check("2. 4 CONSORT 2025 pages + 2 Table 1 Guides (EN/FR) + 4-way Table 1 hreflang + sitemaps + Cmd+K", () => {
  const newPages = [
    "herramientas/diagrama-consort-2025/index.html",
    "en/tools/consort-2025-flow-diagram/index.html",
    "pt/ferramentas/fluxograma-consort-2025/index.html",
    "fr/outils/diagramme-consort-2025/index.html",
    "en/guides/how-to-make-table-1-clinical-paper-word/index.html",
    "fr/guides/comment-faire-tableau-1-article-scientifique-word/index.html"
  ];
  for (const p of newPages) {
    assert(exists(p), `Missing new page ${p}`);
    const h = read(p);
    assert(h.includes('"BIVEC Open Lab"') && h.includes("BreadcrumbList"), `${p} missing schema`);
  }
  // 4-way reciprocal hreflang on Table 1 guides
  const t1Urls = [
    "/guias/como-hacer-tabla-1-clinica-sociodemografica-word/",
    "/en/guides/how-to-make-table-1-clinical-paper-word/",
    "/pt/guias/como-fazer-tabela-1-artigo-cientifico-word-p-valor/",
    "/fr/guides/comment-faire-tableau-1-article-scientifique-word/"
  ];
  for (const u of t1Urls) {
    const h = read(u.slice(1) + "index.html");
    for (const target of t1Urls) {
      assert(h.includes(`href="${SITE}${target}"`), `${u} missing reciprocal hreflang to ${target}`);
    }
  }
  const smCount = (read("sitemap.xml").match(/<loc>/g) || []).length;
  assert(smCount >= 334, `Expected >= 334 URLs in sitemap.xml, got ${smCount}`);
  const cat = JSON.parse(read("catalog-source.json"));
  assert.strictEqual(cat.inventory.sitemap_html_urls, smCount);
  const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
  for (const l of ["es", "en", "pt", "fr"]) {
    const hits = cmdk.searchItems(cmdk.buildCatalog(l), "consort 2025");
    assert(hits.length > 0 && hits[0].id === "ev-consort", `Cmd+K [${l}] missing ev-consort top hit`);
  }
  return `6 new pages + 4-way Table 1 hreflang + ${smCount} sitemap URLs + 4-lang Cmd+K OK`;
});

check("3. 56 direct printable PDFs in sitemap-docs.xml (0 docx/xlsx) + irbms.com removed", () => {
  const sdoc = read("sitemap-docs.xml");
  assert(!/\.docx|\.xlsx/i.test(sdoc), "sitemap-docs.xml must not contain unindexable .docx/.xlsx files");
  const pdfUrls = [...sdoc.matchAll(/<loc>https:\/\/somosbivec\.com\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.strictEqual(pdfUrls.length, 56, `Expected 56 PDFs in sitemap-docs.xml, got ${pdfUrls.length}`);
  for (const rel of pdfUrls) {
    const full = path.join(ROOT, rel);
    assert(fs.existsSync(full), `Missing PDF on disk: ${rel}`);
    const buf = fs.readFileSync(full);
    assert(buf.length > 12000 && buf.slice(0, 5).toString("ascii") === "%PDF-", `Invalid PDF file: ${rel}`);
  }
  assert(!read("fr/echelle-estime-de-soi-rosenberg/index.html").includes("irbms.com"), "Competitor irbms.com PDF link still present in FR Rosenberg");
  return `56 verified %PDF- instruments/manuals across 4 languages`;
});

check("4. Zero crawl/SEO/header/OG/PWA regressions (0 zombies, 0 >60 titles, 0 >160 descs, 0 .webp OG)", () => {
  assert(!exists("de/studio/index.html") && !exists("planes/index.html") && !exists("orientacion-vocacional/archivos/index.html"), "Zombie files shadowing _redirects still exist");
  const redir = read("_redirects");
  assert(redir.indexOf("/acerca-de/estandar-sistemas-humanos /estandar/ 301") < redir.indexOf("/acerca-de/* /nosotros/ 301"), "_redirects legacy estandar rule must precede /acerca-de/*");
  const hc = read(".github/workflows/health-check.yml");
  assert(!hc.includes("timedelta(days=5)"), "health-check.yml still contains 5-day IndexNow flood loop");
  const hdrLines = read("_headers").split(/\r?\n/).filter((l) => l && !l.startsWith("#") && !l.startsWith(" "));
  assert(hdrLines.length <= 65, `_headers has ${hdrLines.length} rules (expected <= 65)`);
  assert(read("_headers").includes("! Link"), "_headers must strip Link header on static assets");

  const smUrls = [...read("sitemap.xml").matchAll(/<loc>https:\/\/somosbivec\.com\/([^<]*)<\/loc>/g)].map((m) => m[1]);
  let overT = [], overD = [], noBc = [], noRob = [], webpOg = [], stale24 = [];
  for (const rel of smUrls) {
    const f = (rel === "" || rel.endsWith("/")) ? rel + "index.html" : (exists(rel) ? rel : rel + ".html");
    const h = read(f);
    const mt = h.match(/<title>([^<]+)<\/title>/i);
    if (mt && unescHtml(mt[1].trim()).length > 60) overT.push(`${f} (${unescHtml(mt[1].trim()).length})`);
    const md = h.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    if (md && unescHtml(md[1].trim()).length > 160) overD.push(`${f} (${unescHtml(md[1].trim()).length})`);
    if (!["", "en/", "pt/", "fr/"].includes(rel) && !h.includes("BreadcrumbList")) noBc.push(f);
    if (!/<meta\s+name="robots"/i.test(h)) noRob.push(f);
    const mog = h.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    if (mog && mog[1].endsWith(".webp")) webpOg.push(f);
    if (h.includes("Ver las 24 calculadoras")) stale24.push(f);
  }
  assert.strictEqual(overT.length, 0, "Titles >60: " + overT.slice(0, 5).join(", "));
  assert.strictEqual(overD.length, 0, "Descs >160: " + overD.slice(0, 5).join(", "));
  assert.strictEqual(noBc.length, 0, "Missing BreadcrumbList: " + noBc.join(", "));
  assert.strictEqual(noRob.length, 0, "Missing meta robots: " + noRob.slice(0, 5).join(", "));
  assert.strictEqual(webpOg.length, 0, "Remaining .webp og:image: " + webpOg.slice(0, 5).join(", "));
  assert.strictEqual(stale24.length, 0, "Stale 'Ver las 24 calculadoras': " + stale24.slice(0, 5).join(", "));
  assert(!read("evaluacion/index.html").includes("En preparación"), "Contradictory PCL-5 'En preparación' still in evaluacion/index.html");

  // PWA assets
  for (const pwaF of ["manifest.webmanifest", "sw.js", "icon-192.png", "icon-512.png"]) {
    assert(exists(pwaF), `Missing PWA file ${pwaF}`);
  }
  JSON.parse(read("manifest.webmanifest"));
  return `${smUrls.length} sitemap pages verified (0 overlong titles/descs, 0 .webp OG, ${hdrLines.length}/100 _headers rules, PWA OK)`;
});

check("5. Viral 9:16 Story + un-hidden #cmp=, localStorage diagrams, localized i18n keywords & Proforma PDF", () => {
  const bpc = read("shared/bivec-profile-compare.js");
  assert(bpc.includes("renderStoryPngCanvas") && bpc.includes('data-bpc="story-png"'), "Missing 9:16 Story PNG export");
  assert(!bpc.includes('data-bpc-panel hidden'), "#cmp= panel must be visible by default (not hidden)");
  const kit = read("shared/evergreen/bivec-ooxml-kit.js");
  assert(kit.includes("localStorage") && kit.includes("prisma|consort|genogram"), "Diagram drafts must persist in localStorage");
  for (const hub of ["en/tools/index.html", "pt/ferramentas/index.html", "fr/outils/index.html"]) {
    const h = read(hub);
    assert(!/data-keywords="[^"]*\b(?:muestra|juicio de expertos|normalidad)\b/.test(h), `Spanish data-keywords leak in ${hub}`);
  }
  for (const pl of ["en/plans/index.html", "pt/planos/index.html", "fr/tarifs/index.html"]) {
    const h = read(pl);
    assert(h.includes('id="proforma"') && h.includes("downloadProformaPdf"), `${pl} missing Instant Proforma PDF section`);
  }
  const ch = read("shared/bivec-chrome.js");
  assert(ch.includes("serviceWorker.register") && ch.includes("bvcMobLangs"), "bivec-chrome.js missing SW registration or mobile lang switcher");
  return "Story 9:16 + #cmp= open + localStorage + 51 keywords + 3-lang Proforma + PWA SW OK";
});

console.log(`\nResultado verify_v473_10x: ${passed}/${passed + failed} checks OK.`);
if (failed > 0) process.exit(1);

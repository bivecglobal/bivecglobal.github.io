#!/usr/bin/env node
/**
 * BIVEC Open Lab v29.5 — Mobile Zero-Friction UX Verification Suite
 * Verifies:
 *  1. Survey Cleaner workspace morphing (body.ca-active-results collapses promo hero when active; non-pill steps)
 *  2. Survey Cleaner causal order (tiers + collapsible export options ABOVE 1 King CTA + More Formats dropdown)
 *  3. Survey Cleaner numeric KPI 4 (no raw '✓'), compact validity seal strip, and .ca-rchip reason chips
 *  4. Survey Cleaner responsive mobile card inspector (<= 680px keeps Mantener/Excluir always visible)
 *  5. Global feedback button (#bvcOpsFab) switches to static above footer on mobile (<= 720px) — zero occlusion
 *  6. Tools Hub (/herramientas/) strips repetitive trailing '→' in .tool-cta and uses 1-row scrollable quick strip
 *  7. Sticky header scroll-padding-top raised to 84px desktop / 78px mobile in bivec-chrome.css
 *  8. Uniform v20261227v295 cache-busters across all HTML/JS references & zero raw OS color emojis
 */
"use strict";

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

console.log("=== BIVEC v29.5 Mobile UX Verification Suite ===");

// 1. Cleaner Workspace Morphing & non-pill step tags
check("1. Survey Cleaner workspace morphing (ca-active-results) & non-pill .ca-step", () => {
  const js = read("shared/careless-audit/cleaner-ui.js");
  const css = read("shared/careless-audit/cleaner-ui.css");
  assert(js.includes("document.body.classList.toggle('ca-active-results', state.screen >= 1)"), "Missing body.ca-active-results toggle in cleaner-ui.js");
  assert(css.includes("body.ca-active-results .ca-hero"), "Missing body.ca-active-results .ca-hero collapse rule in cleaner-ui.css");
  assert(/\.ca-step\s*\{[^}]*border-radius:\s*6px/.test(css), ".ca-step must use 6px non-pill radius");
});

// 2. Cleaner Causal Order & 1 King Primary CTA + More Formats Menu
check("2. Survey Cleaner causal order (tiers + options above download) & 1 King CTA + More Formats menu", () => {
  const js = read("shared/careless-audit/cleaner-ui.js");
  const css = read("shared/careless-audit/cleaner-ui.css");
  const idxTiers = js.indexOf('<div class="ca-tiers"');
  const idxOpts = js.indexOf('<details class="ca-opts-dd">');
  const idxKing = js.indexOf('id="caDlXlsxBtn"');
  const idxMore = js.indexOf('<details class="ca-more-dd">');
  assert(idxTiers > 0 && idxOpts > 0 && idxKing > 0 && idxMore > 0, "Missing causal export blocks");
  assert(idxTiers < idxOpts && idxOpts < idxKing && idxKing < idxMore, "Causal order violated: tiers -> options -> king button -> more formats");
  assert(js.includes('class="ca-btn ca-btn-king" id="caDlXlsxBtn"'), "Primary CTA must use ca-btn-king");
  for (const id of ["caDlCsvBtn", "caDlWordBtn", "caQuickCopyBtn", "caOpenStudioBtn"]) {
    assert(js.includes(`id="${id}"`), `Missing secondary action ${id} inside More Formats menu`);
  }
  assert(css.includes(".ca-dl-split") && css.includes(".ca-more-menu") && css.includes(".ca-opts-dd"), "Missing CSS rules for split download & collapsible options");
});

// 3. Cleaner Numeric KPI 4, Compact Validity Strip & Reason Chips
check("3. Survey Cleaner numeric kpi4Val (no raw check), compact seal strip & .ca-rchip chips", () => {
  const js = read("shared/careless-audit/cleaner-ui.js");
  assert(!/kpi4Val\s*=\s*['"]✓['"]/.test(js), "kpi4Val must be numeric, not raw checkmark");
  assert(js.includes('class="ca-verdict ca-verdict-compact"'), "Missing compact validity strip");
  assert(js.includes("${sealShieldSvg}${escHtml(sealLbl)}"), "Validity seal shield SVG must remain intact");
  assert(js.includes('class="ca-rchips"') && js.includes('class="ca-rchip"'), "Inspector reasons must render as short .ca-rchip badges");
});

// 4. Cleaner Responsive Mobile Card Inspector (<= 680px)
check("4. Survey Cleaner responsive mobile card inspector (<= 680px keeps Keep/Exclude visible)", () => {
  const js = read("shared/careless-audit/cleaner-ui.js");
  const css = read("shared/careless-audit/cleaner-ui.css");
  for (const cls of ["ca-inspector-tbl", "ca-c-row", "ca-c-st", "ca-c-rsn", "ca-c-smp", "ca-c-act"]) {
    assert(js.includes(cls), `cleaner-ui.js missing cell class .${cls}`);
    assert(css.includes(`.${cls}`), `cleaner-ui.css missing mobile grid style .${cls}`);
  }
  assert(/@media\s*\(max-width:\s*680px\)/.test(css), "cleaner-ui.css missing <=680px mobile card media query");
});

// 5. Non-Occluding Mobile FAB in bivec-ops.js
check("5. Global #bvcOpsFab becomes static above footer on mobile (<= 720px)", () => {
  const ops = read("shared/bivec-ops.js");
  assert(ops.includes("@media (max-width:720px){.bvc-ops-fab{position:static!important;"), "bivec-ops.js must switch FAB to position:static!important on <=720px");
  assert(ops.includes('document.querySelector("footer.bvc-ftr, footer")') && ops.includes("insertBefore(fab, ftr)"), "bivec-ops.js must mount FAB before footer.bvc-ftr");
});

// 6. Tools Hub Declutter (0 trailing arrows in .tool-cta + 1-row horizontal quick strip)
check("6. /herramientas/index.html has 0 trailing '→' in .tool-cta & 1-row scrollable quick strip", () => {
  const html = read("herramientas/index.html");
  const ctaMatches = html.match(/<span class="tool-cta">[^<]*<\/span>/g) || [];
  assert(ctaMatches.length >= 25, `Expected >= 25 .tool-cta spans, found ${ctaMatches.length}`);
  const withArrow = ctaMatches.filter((m) => m.includes("→"));
  assert.strictEqual(withArrow.length, 0, `Found ${withArrow.length} .tool-cta spans still carrying trailing '→'`);
  assert(/class="bvc-quick-strip"[^>]*flex-wrap:\s*nowrap;[^"]*overflow-x:\s*auto;/.test(html), ".bvc-quick-strip must be 1-row horizontally scrollable");
});

// 7. Sticky Header Anchor Clearance (84px desktop / 78px mobile)
check("7. shared/bivec-chrome.css sets scroll-padding-top 84px desktop / 78px mobile", () => {
  const css = read("shared/bivec-chrome.css");
  assert(css.includes("scroll-padding-top:84px") || css.includes("scroll-padding-top: 84px"), "Desktop scroll-padding-top must be 84px");
  assert(css.includes("scroll-padding-top:78px") || css.includes("scroll-padding-top: 78px"), "Mobile scroll-padding-top must be 78px");
});

// 8. Uniform v20261227v295 Cache-Busters & Zero Raw OS Emojis
check("8. Uniform v20261227v295 cache-busters across repo & zero raw color emojis", () => {
  const walk = (dir, out = []) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith(".") || ent.name === "node_modules" || ent.name === "tests") continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, out);
      else if (ent.name.endsWith(".html")) out.push(p);
    }
    return out;
  };
  const assets = {
    "bivec-chrome.css": new Set(),
    "bivec-chrome.js": new Set(),
    "cleaner-ui.css": new Set(),
    "cleaner-ui.js": new Set()
  };
  for (const f of walk(ROOT)) {
    const txt = fs.readFileSync(f, "utf8");
    for (const k of Object.keys(assets)) {
      const re = new RegExp(k.replace(".", "\\.") + "\\?v=([A-Za-z0-9._-]+)", "g");
      let m;
      while ((m = re.exec(txt))) assets[k].add(m[1]);
    }
  }
  for (const [asset, set] of Object.entries(assets)) {
    const arr = Array.from(set);
    assert(arr.length === 1 && /^20261227v(?:29[5-9]|3\d\d)$/.test(arr[0]), `Expected uniform v295+ on ${asset}, got: ${arr.join(", ")}`);
  }
  assert(/bivec-ops\.js\?v=20261227v(?:29[5-9]|3\d\d)/.test(read("shared/bivec-chrome.js")), "bivec-chrome.js must load bivec-ops.js v295+");
  assert(parseFloat(JSON.parse(read("catalog-source.json")).release) >= 29.5, "catalog-source.json release must be >= 29.5");

  const forbiddenEmoji = /[🟢🟡🔴🟣📂📋🧪🔍ℹ️🛡️🧹🕸🧠🧭📑🔗⚡🏆🎯💻🧵🔒📦📝⚙️✅🌐📊✍️💬⚠️🚀🔥🎉✨👇👉]/;
  for (const rel of [
    "shared/careless-audit/cleaner-ui.js",
    "shared/careless-audit/cleaner-ui.css",
    "shared/bivec-ops.js",
    "shared/bivec-chrome.css",
    "herramientas/index.html"
  ]) {
    const m = read(rel).match(forbiddenEmoji);
    assert(!m, `Forbidden raw OS emoji "${m && m[0]}" found in ${rel}`);
  }
});

console.log(`\nALL ${passed}/${passed} v29.5 MOBILE UX CHECKS PASSED!`);

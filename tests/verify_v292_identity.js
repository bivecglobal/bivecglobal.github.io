#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`PASS [${passed}] ${name}`);
}

// 1. Binary /favicon.ico exists with valid 2-image (16x16 + 32x32) ICO header
test("Binary /favicon.ico is valid 2-frame ICO (16x16 + 32x32)", () => {
  const buf = fs.readFileSync(path.join(ROOT, "favicon.ico"));
  assert(buf.length > 300, "favicon.ico too small");
  assert.strictEqual(buf.readUInt16LE(0), 0, "ICO reserved must be 0");
  assert.strictEqual(buf.readUInt16LE(2), 1, "ICO type must be 1");
  assert.strictEqual(buf.readUInt16LE(4), 2, "ICO must contain 2 sizes (16x16 and 32x32)");
  assert.strictEqual(buf[6], 16, "Frame 1 must be 16x16");
  assert.strictEqual(buf[22], 32, "Frame 2 must be 32x32");
});

// 2. /burnout-cbi/ -> /burnout-laboral/ 301 redirect in _redirects
test("_redirects maps /burnout-cbi/ -> /burnout-laboral/ (301)", () => {
  const redir = read("_redirects");
  assert(redir.includes("/burnout-cbi/ /burnout-laboral/ 301"), "Missing /burnout-cbi/ 301 redirect");
});

// 3. shared/bivec-icons-v292.js exposes 1.75px vectors, brand mark, and all 8 scientific family emblems
test("bivec-icons-v292.js defines brand isotipo, 8 scientific emblems, and CSS mask icons at 1.75px", () => {
  const code = read("shared/bivec-icons-v292.js");
  const sb = { window: {}, globalThis: {} };
  sb.window = sb;
  vm.runInNewContext(code, sb, { filename: "shared/bivec-icons-v292.js" });
  const Ico = sb.BivecIcons;
  assert(Ico && Ico.version === "29.2.0", "BivecIcons 29.2.0 must export");
  assert(Ico.BRAND_MARK_SVG.includes("#142B47") && Ico.BRAND_MARK_SVG.includes("#14B8A6"), "Brand isotipo colors missing");
  for (const fam of ["reliability", "validity", "inference", "correlation", "norms", "ethics", "biostats", "sst"]) {
    const svg = Ico.svg(fam, 17);
    assert(svg.includes('stroke-width="1.75"') && svg.includes('viewBox="0 0 24 24"'), `Family icon ${fam} must use 1.75px on 24x24 grid`);
  }
  assert(Ico.dataUrl("docx").startsWith('url("data:image/svg+xml,'), "CSS mask dataUrl must generate valid SVG mask");
});

// 4. Global wiring: bivec-chrome.js + /app/ + all 6 /test-* runners load bivec-icons-v292.js
test("bivec-icons-v292.js is wired across bivec-chrome.js, /app/, and all 6 /test-* runners", () => {
  assert(read("shared/bivec-chrome.js").includes("bivec-icons-v292.js"), "bivec-chrome.js must boot bivec-icons-v292.js");
  for (const f of [
    "app/index.html",
    "test-big-five-es/index.html",
    "test-phq-gad-es/index.html",
    "test-orientacion-vocacional/index.html",
    "test-burnout-cbi/index.html",
    "test-nom-035/index.html",
    "test-riesgo-psicosocial-ecuador/index.html"
  ]) {
    assert(read(f).includes("bivec-icons-v292.js"), `${f} must load bivec-icons-v292.js`);
  }
});

// 5. Zero OS emojis in bivec-ops.js, bfes-app.js (L882 & Item 9), phqgad-app.js (Item 9), psicosocial-panel.js (⚙)
test("Zero OS emojis in bivec-ops.js, clinical Item 9 alerts, WhatsApp share, and SST KPI cards", () => {
  const ops = read("shared/bivec-ops.js");
  assert(!/[💬🐛💡❓✅⚠]/.test(ops), "bivec-ops.js must contain zero OS emojis");
  assert(ops.includes('stroke-width="1.75"'), "bivec-ops.js must render 1.75px monochrome SVGs");

  const bfes = read("test-big-five-es/bfes-app.js");
  assert(bfes.includes("[AVISO PRIVADO — NO REENVIAR A PARTICIPANTES]"), "bfes-app.js WhatsApp notice must be plain bracketed text");
  assert(!bfes.includes("⚠️ SOLO PARA TI"), "Old warning emoji in bfes WhatsApp share must be removed");
  assert(!bfes.includes(">⚠ Alerta Preg. 9<"), "Raw ⚠ in bfes Item 9 alert must be replaced by clinical octagon SVG");

  const phq = read("test-phq-gad-es/phqgad-app.js");
  assert(!phq.includes('p.item9_alert ? " ⚠"'), "Raw ⚠ in phqgad Item 9 pill must be replaced by clinical octagon SVG");

  const pp = read("shared/psicosocial-panel.js");
  assert(!pp.includes("(⚙)"), "Raw gear emoji (⚙) in SST KPI cards must be replaced by sliders SVG");
});

// 6. Zero 🔒 / 📚 / OS emojis in Studio HTML pages, bivec-studio-ui.js, and bivec-studio-ml-ui.js
test("Zero lock/book/OS emojis in Studio hubs, modules, and Studio/ML UI JS", () => {
  const studioHub = read("studio/index.html");
  assert(!/[🔒📚]/.test(studioHub), "studio/index.html must replace lock/book emojis with SVGs");
  assert(studioHub.includes("bvc-inline-ico"), "studio/index.html must include inline 1.75px SVGs");

  const stUi = read("shared/studio/bivec-studio-ui.js");
  const mlUi = read("shared/studio/bivec-studio-ml-ui.js");
  const forbidden = /[🟢🟡🔴🟣📂📋🧪🔍ℹ️⚠️🛡️🧹🕸🧠🧭📑🔗⚡🏆🎯💻🧵🔒📦📝⚙️✅🌐📊✍️💬]/;
  assert(!forbidden.test(stUi), "bivec-studio-ui.js must have 0 decorative OS emojis");
  assert(!forbidden.test(mlUi), "bivec-studio-ml-ui.js must have 0 decorative OS emojis");
});

// 7. Visual declutter: Studio/ML top pricing banners removed + 34 Studio guides & 25 calc guides folded into SEO-safe <details>
test("Declutter: Studio/ML top pricing banner removed, herramientas streamlined, 59 guides folded into <details>", () => {
  assert(!read("shared/studio/bivec-studio-ui.js").includes("pricingNotice"), "Studio top pricing banner must be removed");
  assert(!read("shared/studio/bivec-studio-ml-ui.js").includes("pricingNote"), "ML top pricing banner must be removed");

  const toolsIdx = read("herramientas/index.html");
  assert((toolsIdx.match(/class="tool-card"/g) || []).length >= 39, "herramientas/index.html must list >= 39 tools");
  assert(toolsIdx.includes('<details id="secMirror"'), "SPSS verification table must be folded into <details>");
  assert(!toolsIdx.includes("¿No sabes qué prueba elegir? Elige tu objetivo en 1 clic:"), "Duplicate 6-box section above cards must be replaced");

  const t1 = read("herramientas/tabla-1-clinica/index.html");
  assert(t1.includes('<details class="st-guide st-guide-fold">'), "Studio guides must be folded into <details>");
  assert(t1.includes("id=\"stGuideTitle\""), "Studio guide SEO heading must stay intact inside <details>");

  const alpha = read("herramientas/alfa-cronbach-omega/index.html");
  assert(alpha.includes('<details class="info-sec bvc-info-fold">'), "Calculator info-sec guides must be folded into <details>");
  assert(alpha.includes("Omega de McDonald"), "Calculator SEO guide content must stay intact inside <details>");
});

console.log(`\nALL ${passed}/${passed} v29.2 VECTOR IDENTITY & DECLUTTER CHECKS PASSED!`);

// 8. v29.3 Micro-details: Inter font on body & paywall, PNG/SVG/ZIP icons, flush-left .st-dl-menu (z-index 920), 0 ⬇ arrows, 0 cleaner emojis
test("v29.3 micro-polish: Inter on body/paywall, PNG/SVG/ZIP icons, left-aligned dropdown z-index 920, 0 ⬇ & 0 cleaner emojis", () => {
  assert(/body\s*\{\s*font-family:\s*Inter/m.test(read("shared/bivec-chrome.css")), "bivec-chrome.css must set Inter on body");
  assert(read("shared/studio/bivec-studio.css").includes("z-index: 920;") && read("shared/studio/bivec-studio.css").includes("justify-content: flex-start;"), "Studio dropdown must sit at z-index 920 and left-align items");
  const pw = read("shared/bivec-paywall.js");
  assert(pw.includes('.bpw-card{') && pw.includes('font-family:Inter,InterFallback'), "Paywall modal must force Inter sans-serif");
  assert(!pw.includes(">&times;</button>"), "Paywall close button must use 1.75px SVG");
  assert(!pw.includes('stroke-width="2.2"') && !pw.includes('stroke-width="2.4"'), "Paywall SVGs must converge to 1.75px");
  const ico = read("shared/bivec-icons-v292.js");
  assert(ico.includes("image:") && ico.includes("vector:") && ico.includes("archive:"), "bivec-icons-v292.js must define image, vector, and archive icons");
  assert(ico.includes(".st-dl-menu button[data-bvc-ico]{display:flex!important;justify-content:flex-start!important;"), "Dropdown items must stay flush-left");
  assert(ico.includes(".st-dl-dd > summary"), "Free download summary must receive vector download icon");
  assert(!read("shared/studio/bivec-studio-ui.js").includes("⬇ "), "Studio UI must have zero raw ⬇ arrows");
  assert(!read("shared/studio/bivec-studio-ml-ui.js").includes("⬇ "), "ML UI must have zero raw ⬇ arrows");
  const cl = read("shared/careless-audit/cleaner-ui.js");
  assert(!/[⚠🛡📊]/.test(cl), "cleaner-ui.js must have zero OS emojis");
  assert(cl.includes("${sealShieldSvg}${escHtml(sealLbl)}"), "cleaner-ui.js shield SVG must stay outside escHtml");
});

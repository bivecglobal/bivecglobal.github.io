/**
 * BIVEC v358 Verification — Unified Button Visual Identity across all pages, modals & apps
 *  - Action buttons: 10px desktop / 12px mobile, font-weight: 600, #142B47 primary, #EEF3F8 soft secondary
 *  - Filter chips ONLY use pill 999px radius (.f-btn, .tool-tab, .bvt-elige button)
 *  - Segmented controls use unified #EEF3F8 track (12px) + white active tab (9px)
 *  - Mobile bottom nav (.bvm-tabs) sits below hamburger drawer (.bvc-mob-drw z-index: 59)
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const ROOT = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("  OK:", name);
}

check("1. shared/bivec-chrome.css defines canonical button radius & soft secondary tokens", () => {
  const css = read("shared/bivec-chrome.css");
  assert(css.includes("--bvc-btn-r: 10px;"), "Missing --bvc-btn-r: 10px");
  assert(css.includes("--bvc-btn-r-mob: 12px;"), "Missing --bvc-btn-r-mob: 12px");
  assert(css.includes("--bvc-soft-btn: #EEF3F8;"), "Missing --bvc-soft-btn: #EEF3F8");
});

check("2. shared/bivec-movil.css unifies all mobile action buttons to 12px (no 99px/14px mismatch) and fixes .bvm-tabs z-index", () => {
  const css = read("shared/bivec-movil.css");
  assert(css.includes(".bvm-tabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:57;"), ".bvm-tabs must have z-index: 57 (< 58 backdrop / 59 drawer)");
  assert(css.includes(".inst-card .btn-row .btn-primary") && /btn-primary\{[^}]*border-radius:12px!important/.test(css), "Catalog primary CTA must use 12px radius");
  assert(/\.ini-tests \.ini-b\.chico\{[^}]*border-radius:12px!important/.test(css), "Home test CTA must use 12px radius");
  assert(/html\.bvm-con \.mob-sticky[^{]*\{display:none!important\}/.test(css), "v359: el botón flotante ya no aparece en el celular; solo queda la barra de abajo");
  assert(/\.bvp-cta>\*\{[^}]*border-radius:12px!important/.test(css), "Hero CTAs must use 12px radius");
  assert(/\.f-btn,html\.bvm-js main \.tool-tab\{[^}]*border-radius:999px!important/.test(css), "Filter chips must remain 999px pills");
});

check("3. Shared modals (Auth, Paywall, Informe) share 10px/12px action buttons and #EEF3F8 segmented tracks", () => {
  const au = read("shared/bivec-auth.js");
  const pw = read("shared/bivec-paywall.js");
  const infJs = read("shared/bivec-informe.js");
  const infCss = read("shared/bivec-informe.css");
  assert(au.includes(".bva-tabs{") && au.includes("background:#EEF3F8;padding:3px;border-radius:12px"), "Auth tabs must use #EEF3F8 12px track");
  assert(au.includes(".bva-btn{") && au.includes("border-radius:10px") && au.includes(".bva-btn{min-height:48px;border-radius:12px"), "Auth buttons must use 10px PC / 12px mobile");
  assert(pw.includes("background:#EEF3F8;padding:3px;border-radius:12px") && pw.includes(".bpw-btn{min-height:48px;border-radius:12px"), "Paywall buttons/tabs must match unified tokens");
  assert(infJs.includes("border-radius:10px;border:1px solid #D7E2EE;background:#EEF3F8") && infJs.includes("border-radius:12px!important"), "Informe buttons must match unified tokens");
  assert(infCss.includes("background:#EEF3F8;padding:3px;border-radius:12px"), "Informe tabs must use #EEF3F8 12px track");
});

check("4. Home, Evaluacion, Studio, /app/ and all 5 test CSS suites share 10px radius and font-weight: 600", () => {
  const hm = read("index.html");
  const ev = read("evaluacion/index.html");
  const st = read("shared/studio/bivec-studio.css");
  const ap = read("app/index.html");
  assert(hm.includes("border-radius: 10px;") && hm.includes("background: #EEF3F8; color: var(--brand);"), "Home .ini-b must match 10px & #EEF3F8 secondary");
  assert(ev.includes("background: var(--brand); color: #fff; border: 1px solid var(--brand); font-size: 0.86rem; font-weight: 600;"), "Evaluacion desktop .btn-primary must be solid brand navy");
  assert(st.includes("border-radius: 10px;") && st.includes("border-radius: 12px;"), "Studio .st-btn must use 10px PC / 12px mobile");
  assert(ap.includes("border-radius:10px; font-size:0.86rem; font-weight:600") && ap.includes("background:#EEF3F8; color:var(--accent);"), "/app/ .btn must use 10px, 600 weight and #EEF3F8 soft");
  for (const rel of [
    "test-big-five-es/bfes-app.css",
    "test-phq-gad-es/phqgad-app.css",
    "test-orientacion-vocacional/voc-app.css",
    "test-burnout-cbi/cbi-app.css",
    "shared/psicosocial-runner.css"
  ]) {
    const c = read(rel);
    assert(c.includes("border-radius: 10px;") && c.includes("font-weight: 600;") && c.includes("background: #EEF3F8;"), rel + " buttons must match 10px / 600 / #EEF3F8");
  }
});

console.log(`\nPASS: verify_buttons_v358 (${passed} checks)`);

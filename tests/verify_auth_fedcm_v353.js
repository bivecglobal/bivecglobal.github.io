/**
 * BIVEC v353 Verification — Inline Auth Sheet + Google FedCM Active Mode + One Tap + Paywall Google
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log("  OK:", name);
}

check("1. shared/bivec-auth.js parses, boots in VM and exposes full API with FedCM Active Mode", () => {
  const src = read("shared/bivec-auth.js");
  assert(src.includes("use_fedcm_for_button: true"), "Missing use_fedcm_for_button: true");
  assert(src.includes("button_auto_select: true"), "Missing button_auto_select: true");
  assert(src.includes("itp_support: true"), "Missing itp_support: true");
  assert(src.includes("disableAutoSelect"), "Missing disableAutoSelect logout guard");
  assert(src.includes("/api/auth/google"), "Missing /api/auth/google exchange");
  assert(src.includes("bivec:auth-change"), "Missing live bivec:auth-change event");
  const forbiddenEmoji = /[🟢🟡🔴🟣📂📋🧪🔍ℹ️🛡️🧹🕸🧠🧭📑🔗⚡🏆🎯💻🧵🔒📦📝⚙️✅🌐📊✍️💬⚠️🚀🔥🎉✨👇👉]/;
  assert(!forbiddenEmoji.test(src), "Forbidden raw OS emoji found in shared/bivec-auth.js");

  const w = {
    location: { pathname: "/", search: "" },
    addEventListener() {},
    dispatchEvent() {},
    CustomEvent: function (t, o) { this.type = t; this.detail = o && o.detail; },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  };
  const doc = {
    documentElement: { lang: "es", classList: { toggle() {} }, getAttribute: () => null },
    body: { style: {}, appendChild() {} },
    head: { appendChild() {} },
    getElementById: () => null,
    querySelector: () => null,
    createElement: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, addEventListener() {}, appendChild() {} }),
    addEventListener() {}
  };
  vm.runInNewContext(src, {
    window: w, document: doc, location: w.location, localStorage: w.localStorage, sessionStorage: w.sessionStorage,
    CustomEvent: w.CustomEvent, setTimeout, clearTimeout, Promise, Object, Array, String, Math, JSON, Error, RegExp
  });
  assert(w.BivecAuth && typeof w.BivecAuth.open === "function" && typeof w.BivecAuth.mountGoogleButton === "function" && typeof w.BivecAuth.tryOneTap === "function" && typeof w.BivecAuth.logout === "function", "BivecAuth public API incomplete");
});

check("2. _headers whitelists accounts.google.com globally while keeping /embed/linea-ayuda/* 0-third-party", () => {
  const hdr = read("_headers");
  const globalCsp = hdr.match(/^\/\*[\s\S]*?Content-Security-Policy:\s*(.+)$/m);
  assert(globalCsp, "Global CSP not found");
  const line = globalCsp[1];
  assert(line.includes("script-src") && line.includes("https://accounts.google.com"), "Global CSP must allow accounts.google.com");
  const embedBlock = hdr.slice(hdr.indexOf("/embed/linea-ayuda/*"));
  assert(!embedBlock.includes("accounts.google.com"), "/embed/linea-ayuda/* must remain strictly 0-third-party");
});

check("3. app/index.html enables FedCM Active Mode, button_auto_select, itp_support, One Tap and disableAutoSelect on logout", () => {
  const app = read("app/index.html");
  assert(app.includes("use_fedcm_for_button: true"), "app/index.html missing use_fedcm_for_button");
  assert(app.includes("button_auto_select: true"), "app/index.html missing button_auto_select");
  assert(app.includes("itp_support: true"), "app/index.html missing itp_support");
  assert(app.includes("window.google.accounts.id.prompt()"), "app/index.html missing One Tap prompt()");
  assert(app.includes("disableAutoSelect"), "app/index.html logout missing disableAutoSelect()");
});

check("4. shared/bivec-chrome.js intercepts Account triggers inline and lazy-loads bivec-auth.js", () => {
  const ch = read("shared/bivec-chrome.js");
  assert(ch.includes("BivecChromeSyncAuth=Y"), "chrome.js missing BivecChromeSyncAuth export");
  assert(/\/shared\/bivec-auth\.js\?v=202612\d\dv\d+/.test(ch), "chrome.js missing lazy loader for bivec-auth.js");
  assert(ch.includes("#navAccountBtn,#bvcMobAcctLink,.bvm-tabs a[data-cuenta]"), "chrome.js missing Account click delegation");
  assert(ch.includes('hasSess=!!localStorage.getItem("bivec:session")') && ch.includes("if(hasSess)return;"), "chrome.js must let signed-in users navigate straight to /app/");
});

check("5. shared/bivec-paywall.js mounts Google FedCM button inside guest_auth modal", () => {
  const pw = read("shared/bivec-paywall.js");
  assert(pw.includes("bpwGoogleSlot") && pw.includes("_mountPaywallGoogle") && pw.includes("_finishGoogleAuth"), "bivec-paywall.js missing Google FedCM integration");
});

check("6. Zero HTML pages outside /app/ eagerly load accounts.google.com/gsi/client (0-PII & PageSpeed preserved)", () => {
  const walk = (d, out = []) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, out);
      else if (e.name.endsWith(".html")) out.push(p);
    }
    return out;
  };
  const eager = walk(ROOT).filter((f) => {
    const rel = path.relative(ROOT, f);
    if (rel === "app/index.html") return false;
    return fs.readFileSync(f, "utf8").includes("accounts.google.com/gsi/client");
  });
  assert.strictEqual(eager.length, 0, "Unexpected eager gsi/client in: " + eager.join(", "));
});

console.log(`\nPASS: verify_auth_fedcm_v353 (${passed} checks)`);

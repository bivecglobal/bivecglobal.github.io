/**
 * Verification v499 — Voluntariado viral share, multi-track routing, 422 dead-end fix,
 * localized OG previews, LCP hero fix, reduced upfront friction, and post-test bridge.
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

(async () => {
  // 1. 1-click LinkedIn feed share in bivec-share-card.js
  const sc = read("shared/bivec-share-card.js");
  assert(sc.includes("function buttons(wa, liUrl)"), "buttons(wa, liUrl) signature missing");
  assert(sc.includes("https://www.linkedin.com/sharing/share-offsite/?url="), "LinkedIn feed share URL missing");
  assert(sc.includes("grid-template-columns:repeat(5,1fr)"), "5-column mobile icon grid missing");
  assert((sc.match(/TX\[\d\]/g) || []).length === 10, "TX[0..9] count must remain exactly 10");

  // 2. Runtime tests for functions/voluntariado/index.js
  const router = await import(pathToFileURL(path.join(ROOT, "functions/voluntariado/index.js")).href);
  const runRoute = async url => {
    let passed = false;
    const res = await router.onRequest({
      request: new Request(url, { method: "GET" }),
      next: async () => { passed = true; return new Response("OK", { status: 200 }); },
    });
    return { status: res.status, loc: res.headers.get("Location"), passed };
  };

  let r = await runRoute("https://somosbivec.com/voluntariado/?track=claridad&de=li_co_psico&pais=co");
  assert.strictEqual(r.status, 302);
  assert.strictEqual(r.loc, "https://somosbivec.com/claridad/?de=li_co_psico&pais=CO");

  r = await runRoute("https://somosbivec.com/voluntariado/?track=auditoria");
  assert.strictEqual(r.status, 302);
  assert.strictEqual(r.loc, "https://somosbivec.com/auditoria-ia/");

  r = await runRoute("https://somosbivec.com/voluntariado/?track=lineas&pais=PE&test=1");
  assert.strictEqual(r.status, 302);
  assert.strictEqual(r.loc, "https://somosbivec.com/lineas-ayuda/?pais=PE&test=1");

  r = await runRoute("https://somosbivec.com/voluntariado/?utm_source=linkedin&pais=mx");
  assert.strictEqual(r.status, 302);
  assert.strictEqual(r.loc, "https://somosbivec.com/segunda-mirada/?de=linkedin&pais=MX");

  r = await runRoute("https://somosbivec.com/en/volunteering/?de=li_us_psy");
  assert.strictEqual(r.status, 302);
  assert.strictEqual(r.loc, "https://somosbivec.com/en/volunteering/crisis-chat/?de=li_us_psy");

  r = await runRoute("https://somosbivec.com/voluntariado/?de=resultados");
  assert.strictEqual(r.passed, true, "Non-LinkedIn ?de=resultados must render the 4-card hub");

  r = await runRoute("https://somosbivec.com/voluntariado/");
  assert.strictEqual(r.passed, true, "Bare /voluntariado/ must render the 4-card hub");

  // 3. Localized OG images + hero LCP fix across all 4 hubs
  for (const [html, img] of [
    ["en/volunteering/index.html", "/voluntariado/og-en.png"],
    ["pt/voluntariado/index.html", "/voluntariado/og-pt.png"],
    ["fr/benevolat/index.html", "/voluntariado/og-fr.png"],
  ]) {
    const h = read(html);
    assert(h.includes(`property="og:image" content="https://somosbivec.com${img}"`), `${html} og:image not localized`);
    assert(h.includes(`name="twitter:image" content="https://somosbivec.com${img}"`), `${html} twitter:image not localized`);
    assert(!h.includes("Cuatro historias ilustradas"), `${html} still has Spanish OG alt text`);
  }
  for (const hub of ["voluntariado/index.html", "en/volunteering/index.html", "pt/voluntariado/index.html", "fr/benevolat/index.html"]) {
    assert(!/fetchpriority="high"[^>]*loading="lazy"/.test(read(hub)), `${hub} still has loading=lazy on fetchpriority=high`);
  }

  // 4. Backend calidad returned on all 4 tracks & autoApproved = 0 preserved
  const api = read("functions/api/ops/mirada/[[path]].js");
  assert((api.match(/\bcalidad\s*=/g) || []).length >= 5, "calidad must be assigned across all 5 branches in POST /save");
  assert(api.includes("const autoApproved = 0;"), "autoApproved = 0 security invariant must remain intact");

  // 5. All 5 volunteer scripts: li_xx_* regex, vu passed to buttons(), clear pub copy
  for (const f of ["segunda-mirada/app.js", "segunda-mirada/idiomas.js", "claridad/claridad.js", "auditoria-ia/auditoria-ia.js", "lineas-ayuda/lineas-ayuda.js"]) {
    const code = read(f);
    assert(code.includes("^li_([a-z]{2})(?:[_-]|$)"), `${f} missing extended li_xx_* regex`);
    assert(/BivecShareCard\.buttons\(.+?,\s*(?:vu|url\(vp\))\)/.test(code), `${f} must pass verifiable URL to BivecShareCard.buttons`);
  }
  const sm = read("segunda-mirada/app.js");
  assert(sm.indexOf('<div id="sig"></div>') < sm.indexOf('<div class="avi" id="avi">'), "app.js must show #sig above #avi");

  // 6. Tracks 2, 3, 4: optional age/sex, lento retry screen, 422 fallback, aviso email, /api/geo country_iso
  for (const f of ["claridad/claridad.js", "auditoria-ia/auditoria-ia.js", "lineas-ayuda/lineas-ayuda.js"]) {
    const code = read(f);
    assert(!code.includes("s.country && s.age && s.sex"), `${f} still requires mandatory age/sex`);
    assert(code.includes("Edad (opcional)") && code.includes("Sexo (opcional)"), `${f} missing optional age/sex labels`);
    assert(code.includes('s.v === "lento"') && code.includes('data-do="repite"'), `${f} missing graceful lento/repite recovery`);
    assert(code.includes("st === 422") && code.includes('id="errAct"'), `${f} missing 422 fallback button on firma`);
    assert(code.includes('data-do="aviso"') && code.includes('API + "aviso"'), `${f} missing post-cert email aviso capture`);
    assert(code.includes("country_iso"), `${f} missing /api/geo country_iso lookup`);
  }

  // 7. Post-test volunteer bridge in shared/bivec-otros.js
  const otros = read("shared/bivec-otros.js");
  assert(otros.includes("/voluntariado/?de=resultados"), "bivec-otros.js missing volunteer invite link");
  assert(otros.includes("otros_vol"), "bivec-otros.js missing otros_vol telemetry");
  assert(otros.includes(".bvo div a{") && otros.includes(".bvo .bvo-vol a{"), "bivec-otros.js button CSS must be scoped to .bvo div a");

  console.log("PASS verify_voluntariado_v499 (all 7 groups verified)");
})().catch(e => { console.error("FAIL:", e); process.exit(1); });

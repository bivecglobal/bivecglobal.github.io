#!/usr/bin/env node
/**
 * BIVEC Open Lab — Escudo Permanente i18n (Guardrail bloqueante pre-deploy, R1–R10)
 * 0 dependencias externas · 0 conteos fijos de páginas (escala a 500–1000+ páginas) · exit code 1 ante cualquier fuga.
 * Uso: node tests/verify_i18n_guardrail.js
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://somosbivec.com";
const ACTIVE_I18N = ["en", "pt", "fr"];

let passed = 0;
let failed = 0;

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function walk(dir, ext, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const full = path.join(dir, e.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, "/");
    if (e.isDirectory()) {
      if (rel === "de" || rel.startsWith("de/") || rel === "tests" || rel === "tools") continue;
      walk(full, ext, acc);
    } else if (full.endsWith(ext)) {
      acc.push(rel);
    }
  }
  return acc;
}

function walkAllJs(baseRel, acc = []) {
  const dir = path.join(ROOT, baseRel);
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkAllJs(path.relative(ROOT, full), acc);
    else if (full.endsWith(".js")) acc.push(path.relative(ROOT, full).replace(/\\/g, "/"));
  }
  return acc;
}

function relToUrl(rel) {
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel.replace(/\.html$/, "");
}

function urlExistsOnDisk(u) {
  const clean = u.replace(SITE, "").split("#")[0].split("?")[0];
  if (!clean.startsWith("/")) return false;
  if (clean === "/") return fs.existsSync(path.join(ROOT, "index.html"));
  const trimmed = clean.replace(/^\/+|\/+$/g, "");
  return (
    fs.existsSync(path.join(ROOT, trimmed, "index.html")) ||
    fs.existsSync(path.join(ROOT, trimmed + ".html")) ||
    fs.existsSync(path.join(ROOT, trimmed))
  );
}

function isNoindex(html) {
  const m = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  return !!(m && /noindex/i.test(m[1]));
}

function parseHreflangs(html) {
  const out = [];
  for (const m of html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/?>/gi)) {
    out.push({ lang: m[1], href: m[2] });
  }
  return out;
}

function check(id, title, fn) {
  try {
    const info = fn();
    passed++;
    console.log(`  PASS [${id}] ${title}${info ? " (" + info + ")" : ""}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL [${id}] ${title}\n       -> ${err.message}`);
  }
}

const allHtml = walk(ROOT, ".html").sort();
const i18nHtml = allHtml.filter((r) => /^(en|pt|fr)\//.test(r));
const sharedJs = walkAllJs("shared").sort();
const fnJs = walkAllJs("functions").sort();

console.log(`=== verify_i18n_guardrail (${allHtml.length} HTML activos · ${i18nHtml.length} EN/PT/FR · ${sharedJs.length} shared JS · ${fnJs.length} functions JS) ===`);

// R1: Cero redirecciones forzadas por idioma
check("R1", "Cero redirecciones forzadas por idioma (navigator.language / bivec:idioma + location.replace)", () => {
  const offenders = [];
  const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\])\/\/[^\n]*/g, "$1");
  const checkSource = (label, raw) => {
    const code = stripComments(raw);
    const usesLangProbe = /navigator\.languages?\b|bivec:idioma/.test(code);
    const usesNavRedirect = /location\.(?:replace|assign)\s*\(|location\.href\s*=/.test(code);
    if (usesLangProbe && usesNavRedirect) offenders.push(label);
  };
  for (const f of sharedJs) checkSource(f, read(f));
  for (const f of fnJs) checkSource(f, read(f));
  for (const f of allHtml) {
    const html = read(f);
    for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)) {
      checkSource(f, m[1]);
    }
  }
  assert.strictEqual(offenders.length, 0, "Redirección automática por idioma detectada en: " + offenders.join(", "));
  return `${sharedJs.length + fnJs.length} JS + ${allHtml.length} HTML escaneados`;
});

// R2: Coherencia URL <-> <html lang> <-> canonical
check("R2", "Coherencia URL <-> <html lang> <-> canonical en 100% de páginas", () => {
  const errs = [];
  for (const rel of allHtml) {
    if (rel === "404.html") continue;
    const html = read(rel);
    const langM = html.match(/<html[^>]*\blang="([^"]+)"/i);
    const lang = langM ? langM[1] : "";
    if (rel.startsWith("en/") && lang !== "en") errs.push(`${rel}: esperado lang="en", tiene "${lang}"`);
    else if (rel.startsWith("pt/") && lang !== "pt-BR") errs.push(`${rel}: esperado lang="pt-BR", tiene "${lang}"`);
    else if (rel.startsWith("fr/") && lang !== "fr") errs.push(`${rel}: esperado lang="fr", tiene "${lang}"`);
    else if (!/^(en|pt|fr)\//.test(rel) && !/^es(?:-[A-Z]{2})?$/.test(lang)) errs.push(`${rel}: esperado lang="es*", tiene "${lang}"`);

    if (!isNoindex(html)) {
      const canM = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
      const want = SITE + relToUrl(rel);
      if (!canM) errs.push(`${rel}: falta canonical`);
      else if (canM[1] !== want) errs.push(`${rel}: canonical="${canM[1]}" != "${want}"`);
    }
  }
  assert.strictEqual(errs.length, 0, errs.slice(0, 10).join(" | "));
  return `${allHtml.length} páginas verificadas`;
});

// R3: Grafo hreflang 100% sano y recíproco en HTML y sitemap.xml
check("R3", "Grafo hreflang recíproco, x-default, pt+pt-BR y sitemap.xml sin huecos", () => {
  const errs = [];
  const htmlAlts = new Map();

  for (const rel of allHtml) {
    if (rel === "404.html") continue;
    const html = read(rel);
    if (isNoindex(html)) continue;
    const url = SITE + relToUrl(rel);
    const alts = parseHreflangs(html);
    if (/^(en|pt|fr)\//.test(rel) && alts.length === 0) {
      errs.push(`${rel}: página i18n indexable sin hreflang`);
      continue;
    }
    if (alts.length === 0) continue;
    htmlAlts.set(url, alts);

    const hasSelf = alts.some((a) => a.href === url && a.lang !== "x-default");
    if (!hasSelf) errs.push(`${rel}: falta hreflang autorreferenciado`);
    if (!alts.some((a) => a.lang === "x-default")) errs.push(`${rel}: falta hreflang="x-default"`);

    const ptBr = alts.find((a) => a.lang === "pt-BR");
    const ptGen = alts.find((a) => a.lang === "pt");
    if (ptBr && (!ptGen || ptGen.href !== ptBr.href)) {
      errs.push(`${rel}: tiene hreflang="pt-BR" pero falta hreflang="pt" hacia ${ptBr.href}`);
    }
    for (const a of alts) {
      if (!urlExistsOnDisk(a.href)) errs.push(`${rel}: hreflang "${a.lang}" apunta a destino inexistente ${a.href}`);
    }
  }

  for (const [srcUrl, alts] of htmlAlts.entries()) {
    for (const a of alts) {
      if (a.lang === "x-default") continue;
      const targetAlts = htmlAlts.get(a.href);
      if (!targetAlts) {
        errs.push(`Reciprocidad rota: ${srcUrl} -> ${a.href} (destino sin bloque hreflang indexable)`);
      } else if (!targetAlts.some((t) => t.href === srcUrl)) {
        errs.push(`Reciprocidad rota: ${srcUrl} -> ${a.href} no devuelve enlace`);
      }
    }
  }

  // Sitemap XML reciprocity & homepage check
  const sm = read("sitemap.xml");
  const smBlocks = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  const smAlts = new Map();
  for (const b of smBlocks) {
    const loc = (b[1].match(/<loc>([^<]+)<\/loc>/) || [])[1];
    if (!loc) continue;
    const links = [...b[1].matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/>/g)].map((m) => ({ lang: m[1], href: m[2] }));
    smAlts.set(loc, links);
    if (links.length > 0) {
      if (!links.some((x) => x.lang === "x-default")) errs.push(`sitemap.xml ${loc}: falta x-default`);
      const ptBr = links.find((x) => x.lang === "pt-BR");
      if (ptBr && !links.some((x) => x.lang === "pt" && x.href === ptBr.href)) {
        errs.push(`sitemap.xml ${loc}: falta hreflang="pt" junto a pt-BR`);
      }
    }
  }
  // Homepage MUST have xhtml:link
  const homeLinks = smAlts.get(SITE + "/") || [];
  if (homeLinks.length < 5) errs.push(`sitemap.xml ${SITE}/ debe tener sus xhtml:link (encontrados: ${homeLinks.length})`);

  for (const [loc, links] of smAlts.entries()) {
    for (const l of links) {
      if (l.lang === "x-default") continue;
      const rev = smAlts.get(l.href) || [];
      if (!rev.some((r) => r.href === loc)) {
        errs.push(`sitemap.xml reciprocidad rota: ${loc} -> ${l.href}`);
      }
    }
  }

  // La vista previa del PDF: importar un módulo desde blob: exige script-src blob:, que la política de la web no permite.
  if (/import\(\s*\w*[bB]lob/.test(read("shared/bivec-pdfjs.js")) && !/script-src[^;]*blob:/.test(read("_headers"))) errs.push("bivec-pdfjs.js importa un blob: bloqueado por la CSP; la vista previa del informe quedaría vacía");

  // Verificar grafo de entidad consistente (FLACSO, UNEMI, ORCID, Scholar, Portafolio) en Nosotros/About 4 idiomas
  const aboutPages = ["nosotros/index.html", "en/about/index.html", "pt/sobre/index.html", "fr/a-propos/index.html"];
  for (const ap of aboutPages) {
    const html = read(ap);
    for (const token of ["FLACSO", "UNEMI", "0009-0001-3526-946X", "mNEt-mgAAAAJ", "alexandericastro.github.io"]) {
      if (!html.includes(token)) errs.push(`${ap}: falta ${token}`);
    }
    // Decisión del creador (30-dic-2026): FLACSO solo como estudios en curso; ni calibración, ni respaldo, ni enlace al estudio de Discord.
    if (/flacso-discord|216[.,\s\u00A0\u202F]?206|calibra[^.<]{0,80}FLACSO|02rz0r794/i.test(html)) errs.push(`${ap}: FLACSO solo puede aparecer como estudios en curso`);
    if (ap === "nosotros/index.html" && html.includes('data-bvc="ref"')) {
      errs.push("nosotros/index.html: contiene data-bvc=\"ref\" duplicado que trunca #person");
    }
  }

  assert.strictEqual(errs.length, 0, errs.slice(0, 10).join(" | "));
  return `${htmlAlts.size} clústeres HTML + ${smBlocks.length} URLs sitemap`;
});

// R4: Cero fugas de /app/ o tests ES en chrome/dock/paywall de i18n
check("R4", "Cero /app/, #forgot español o links a tests ES en chrome/drawer/dock/paywall i18n", () => {
  const errs = [];
  const esTestRe = /href="\/(?:big-five|phq-gad|phq-9|gad-7|burnout-laboral|orientacion-vocacional|escala-rosenberg|evaluacion|nom-035|riesgo-psicosocial)\//;
  for (const rel of i18nHtml) {
    const html = read(rel);
    const hdr = (html.match(/<header\s+id="siteHeader"[\s\S]*?<\/header>/) || [""])[0];
    const drw = (html.match(/<div\s+id="bvcMobDrawer"[\s\S]*?<\/div>/) || [""])[0];
    const dock = (html.match(/<nav\s+class="bvm-tabs[\s\S]*?<\/nav>/) || [""])[0];
    const chrome = hdr + drw + dock;
    if (/href="\/app\//.test(chrome)) errs.push(`${rel}: href="/app/" en chrome/dock`);
    if (esTestRe.test(chrome)) errs.push(`${rel}: enlace a test ES en chrome/dock`);
  }
  const mv = read("shared/bivec-movil.js");
  if (mv.includes('<a href="/app/"')) errs.push("shared/bivec-movil.js: syncSlot5 hardcodea href=\"/app/\"");
  const pw = read("shared/bivec-paywall.js");
  if (pw.includes('href="/app/#forgot"')) errs.push("shared/bivec-paywall.js: hardcodea href=\"/app/#forgot\"");
  const ch = read("shared/bivec-chrome.js");
  if (ch.includes('if(dd==="tests"){location.href=b?"/en/":')) errs.push("shared/bivec-chrome.js: hover-click data-dd=tests manda a /en/ en vez de /en/tests/");
  assert.strictEqual(errs.length, 0, errs.slice(0, 10).join(" | "));
  return `${i18nHtml.length} páginas i18n + chrome/movil/paywall`;
});

// R5: Cero enlaces en <main>/<footer>/<script> inline de EN/PT/FR hacia una ruta ES cuando ya existe equivalente nativo
check("R5", "Cero enlaces fugados en <main>/<footer>/<script> hacia otro idioma cuando existe equivalente nativo", () => {
  const rutas = JSON.parse(read("tools/espejo/rutas.json"));
  const esToNative = { en: new Map(), pt: new Map(), fr: new Map() };
  for (const [es, entry] of Object.entries(rutas)) {
    for (const l of ACTIVE_I18N) {
      if (entry[l]) esToNative[l].set(es, entry[l]);
    }
  }
  esToNative.en.set("/app/", "/en/account/");
  esToNative.pt.set("/app/", "/pt/conta/");
  esToNative.fr.set("/app/", "/fr/compte/");
  esToNative.en.set("/en/survey-data-cleaner/", "/en/survey-data-cleaner/");

  const errs = [];
  for (const rel of i18nHtml) {
    const lang = rel.slice(0, 2);
    const html = read(rel);
    const cleaned = html
      .replace(/<head[\s\S]*?<\/head>/i, "")
      .replace(/<div class="bvc-ftr-col">\s*<p class="bvc-ftr-h">(?:Languages|Idiomas|Langues)<\/p>[\s\S]*?<\/div>/g, "")
      .replace(/<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi, "")
      .replace(/<a\b[^>]*\bhreflang="es"[^>]*>[\s\S]*?<\/a>/gi, "");

    // Static hrefs
    for (const m of cleaned.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const target = m[1].endsWith("/") ? m[1] : m[1] + "/";
      if (esToNative[lang].has(target) && esToNative[lang].get(target) !== target) {
        errs.push(`${rel}: href="${m[1]}" debería ser "${esToNative[lang].get(target)}"`);
      }
    }
    // Inline JS string paths
    for (const sm of cleaned.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/gi)) {
      for (const m of sm[1].matchAll(/(["'])(\/(?:studio|herramientas|evaluacion|app|instituciones)\/[^"'#?]*)(?:[?#][^"']*)?\1/g)) {
        const target = m[2].endsWith("/") ? m[2] : m[2] + "/";
        if (esToNative[lang].has(target) && esToNative[lang].get(target) !== target) {
          errs.push(`${rel} (inline JS): "${m[2]}" debería ser "${esToNative[lang].get(target)}"`);
        }
      }
    }
  }
  assert.strictEqual(errs.length, 0, errs.slice(0, 12).join(" | "));
  return `${i18nHtml.length} páginas EN/PT/FR verificadas`;
});

// R6: Cero scripts ES sin localizar cargados por páginas i18n ni URLs ES quemadas en i18n/*.js
check("R6", "Cero scripts ES sin localizar en páginas EN/PT/FR ni rutas ES quemadas en shared/i18n/*", () => {
  const errs = [];
  for (const rel of i18nHtml) {
    const html = read(rel);
    if (/src="\/shared\/bivec-docx-apa7\.js/.test(html)) errs.push(`${rel}: carga /shared/bivec-docx-apa7.js en español`);
    if (/src="\/shared\/bivec-accion\.js/.test(html)) errs.push(`${rel}: carga /shared/bivec-accion.js en español`);
    if (/src="\/shared\/studio\/bivec-idioma\.js/.test(html)) errs.push(`${rel}: carga bivec-idioma.js bloqueante inerte`);
  }
  for (const l of ACTIVE_I18N) {
    const dx = read(`shared/i18n/${l}/bivec-docx-apa7.js`);
    if (dx.includes('"https://somosbivec.com/herramientas/"')) errs.push(`shared/i18n/${l}/bivec-docx-apa7.js: SOFTWARE_URL apunta a /herramientas/`);
    if (dx.includes('href: "/herramientas/consentimiento-informado-tesis/"')) errs.push(`shared/i18n/${l}/bivec-docx-apa7.js: NEXT_STEP_FLOW fuga a /herramientas/consentimiento-informado-tesis/`);
  }
  const sui = read("shared/studio/bivec-studio-ui.js");
  if (!sui.includes("/fr/nettoyer-enquete-excel/")) errs.push("shared/studio/bivec-studio-ui.js: falta ruta FR /fr/nettoyer-enquete-excel/");
  const si18 = read("shared/studio/bivec-studio-i18n.js");
  if (!si18.includes('guardCleanHref: "/fr/nettoyer-enquete-excel/"')) errs.push("shared/studio/bivec-studio-i18n.js: fr.guardCleanHref no apunta a /fr/nettoyer-enquete-excel/");
  assert.strictEqual(errs.length, 0, errs.slice(0, 10).join(" | "));
  return "0 scripts ES mal cargados";
});

// R7: Cero fugas de texto español inequívoco en páginas i18n y salidas runtime
check("R7", "Cero marcadores de texto español fugados en páginas i18n y shared/i18n/*", () => {
  const errs = [];
  const badInI18nHtml = [
    "Edición en Español (ES)",
    "Estudio Español (ES)",
    "Word (.docx) descargado",
    "Ver los 7 instrumentos",
    "Subir Excel o CSV",
    "Compártelo con tu asesor"
  ];
  for (const rel of i18nHtml) {
    const html = read(rel);
    for (const tok of badInI18nHtml) {
      if (html.includes(tok)) errs.push(`${rel}: texto español "${tok}"`);
    }
  }
  for (const l of ACTIVE_I18N) {
    const dx = read(`shared/i18n/${l}/bivec-docx-apa7.js`);
    if (dx.includes("Word (.docx) descargado") || dx.includes("Ver los 7 instrumentos")) {
      errs.push(`shared/i18n/${l}/bivec-docx-apa7.js: toast en español`);
    }
    const ac = read(`shared/i18n/${l}/bivec-accion.js`);
    if (ac.includes("Subir Excel o CSV")) errs.push(`shared/i18n/${l}/bivec-accion.js: botón móvil en español`);
    const sc = read(`shared/i18n/${l}/bivec-stats-core.js`);
    if (sc.includes("Los conteos de jueces deben ser") || sc.includes("La razón n2/n1 debe ser")) {
      errs.push(`shared/i18n/${l}/bivec-stats-core.js: mensaje de error de validación fugado en español`);
    }
  }
  const ch = read("shared/bivec-chrome.js");
  if (!ch.includes("Data pasted from your clipboard") || !ch.includes("Dados colados") || !ch.includes("coll\\u00e9es")) {
    errs.push("shared/bivec-chrome.js: bvcPasteTo sin traducciones EN/PT/FR");
  }
  const pw = read("shared/bivec-paywall.js");
  if (pw.includes('locale: "es",')) errs.push("shared/bivec-paywall.js: Paddle locale hardcodeado a es");
  if (pw.includes('btn.textContent = mode === "register" ? "Creando cuenta..."')) errs.push("shared/bivec-paywall.js: texto guest auth hardcodeado en español");
  assert.strictEqual(errs.length, 0, errs.slice(0, 10).join(" | "));
  return "0 fugas de texto español";
});

// R8: Prueba runtime en Node/VM de BivecI18n, Cmd+K, Paywall y Crisis en los 4 idiomas
check("R8", "Pruebas runtime de BivecI18n, Cmd+K, Paywall ($3/$29/$149 en EN/PT/FR) y Crisis", () => {
  // 8a. BivecI18n
  const i18n = require(path.join(ROOT, "shared/bivec-i18n.js"));
  assert.strictEqual(i18n.getLang("/en/studio/", "es"), "en", "URL debe ganar sobre html.lang");
  assert.strictEqual(i18n.getLang("/pt/big-five/", "en"), "pt");
  assert.strictEqual(i18n.getLang("/fr/tests/", "es"), "fr");
  assert.strictEqual(i18n.getLang("/studio/", "es"), "es");
  assert.strictEqual(i18n.accountUrl("en"), "/en/account/");
  assert.strictEqual(i18n.accountUrl("pt"), "/pt/conta/");
  assert.strictEqual(i18n.accountUrl("fr"), "/fr/compte/");
  assert.strictEqual(i18n.forgotUrl("pt"), "/pt/conta/#forgot");
  assert.strictEqual(i18n.route("cleaner", "fr"), "/fr/nettoyer-enquete-excel/");

  // 8b. Cmd+K full catalog isolation + no "Tests (ES)" + crisis intents 188/cvv/3114
  const cmdk = require(path.join(ROOT, "shared/bivec-cmdk.js"));
  const cmdkSrc = read("shared/bivec-cmdk.js");
  assert(!/groups:\s*\{[^}]*test:\s*"Tests \(ES\)"[^}]*\},\s*\n\s*\},\s*\n\s*pt:/m.test(cmdkSrc), "EN Cmd+K aún tiene Tests (ES)");
  for (const l of ACTIVE_I18N) {
    const cat = cmdk.buildCatalog(l);
    assert(cat.length >= 50, `Cmd+K [${l}] catálogo demasiado pequeño (${cat.length})`);
    for (const it of cat) {
      assert(it.url.startsWith(`/${l}/`), `Cmd+K [${l}] ítem "${it.id}" fuga fuera de /${l}/: ${it.url}`);
    }
  }
  assert(cmdk.searchItems(cmdk.buildCatalog("pt"), "188").length > 0, "Cmd+K PT debe responder a '188'");
  assert(cmdk.searchItems(cmdk.buildCatalog("pt"), "cvv").length > 0, "Cmd+K PT debe responder a 'cvv'");
  assert(cmdk.searchItems(cmdk.buildCatalog("fr"), "3114").length > 0, "Cmd+K FR debe responder a '3114'");

  // 8c. Paywall runtime VM test across EN/PT/FR for report_edit ($3 -> $29 -> $149)
  const pwCode = read("shared/bivec-paywall.js");
  const i18nCode = read("shared/bivec-i18n.js");
  const testUrls = { en: "/en/big-five-personality-test/", pt: "/pt/big-five/", fr: "/fr/test-big-five/" };
  const htmlLangs = { en: "en", pt: "pt-BR", fr: "fr" };
  for (const l of ACTIVE_I18N) {
    const cardEl = { innerHTML: "", querySelector: () => null };
    const modalEl = { id: "bivecPaywallModal", classList: { add() {}, remove() {} }, querySelector: (sel) => (sel === ".bpw-card" ? cardEl : null) };
    const sandbox = {
      console,
      URL,
      URLSearchParams,
      CustomEvent: function () {},
      setTimeout: () => 0,
      clearTimeout: () => {},
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      location: { pathname: testUrls[l], href: SITE + testUrls[l], search: "", hash: "" },
      history: { replaceState() {} },
      dispatchEvent() {},
      addEventListener() {},
      fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ enabled: false }) }),
      document: {
        documentElement: { lang: htmlLangs[l], classList: { toggle() {} } },
        head: { appendChild() {} },
        body: { appendChild() {} },
        getElementById: (id) => (id === "bivecPaywallModal" ? modalEl : id === "bivecPaywallCard" ? cardEl : null),
        createElement: () => ({ id: "", textContent: "", setAttribute() {}, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {} } }),
        createTreeWalker: () => ({ nextNode: () => null }),
        addEventListener() {}
      }
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(i18nCode, sandbox);
    vm.runInContext(pwCode, sandbox);
    sandbox.BivecPaywall.open({ trigger: "report_edit", source: `informe_${l}` });
    for (const plan of ["report_pass", "study_pass", "pro_annual"]) {
      sandbox.BivecPaywall._switchPlan(plan);
      const htmlOut = cardEl.innerHTML;
      assert(htmlOut.length > 100, `Paywall [${l}/${plan}] no renderizó`);
      if (plan === "report_pass") {
        const noAcct = { en: "No account needed", pt: "Sem criar conta", fr: "Sans créer de compte" }[l];
        assert(htmlOut.includes(noAcct), `Paywall [${l}/report_pass] debe indicar pago sin crear cuenta ("${noAcct}")`);
      }
      for (const bad of ["Pase de Estudio", "Ampliar este grupo", "Elegir plan", "/app/#forgot", "Probar muestra de 5 PDFs gratis"]) {
        assert(!htmlOut.includes(bad), `Paywall [${l}/${plan}] fugó texto/ruta española: "${bad}"`);
      }
    }
  }
  assert(!/needsSession\s*=\s*_ctx\.activePlan\s*!==\s*"study_pass"/.test(pwCode), "bivec-paywall.js no debe exigir cuenta/contraseña para report_pass ($3/$5)");

  // 8c-studio. Paywall Studio ($29 único para los 8 módulos, sin pestañas ni $149 ni proforma abajo) en ES/EN/PT/FR
  const studioUrls = {
    es: "/herramientas/kaplan-meier-supervivencia/",
    en: "/en/tools/kaplan-meier-survival/",
    pt: "/pt/ferramentas/sobrevivencia-kaplan-meier/",
    fr: "/fr/outils/survie-kaplan-meier/"
  };
  const studioHtmlLangs = { es: "es", en: "en", pt: "pt-BR", fr: "fr" };
  const studioExpected = {
    es: { scope: "BIVEC Studio · los 8 módulos", price: "$29 USD" },
    en: { scope: "BIVEC Studio · all 8 modules", price: "$29 USD" },
    pt: { scope: "BIVEC Studio · os 8 módulos", price: "$29 USD" },
    fr: { scope: "BIVEC Studio · les 8 modules", price: "29\u00a0$ USD" }
  };
  for (const l of ["es", "en", "pt", "fr"]) {
    const cardEl = { innerHTML: "", querySelector: () => null };
    const modalEl = { id: "bivecPaywallModal", classList: { add() {}, remove() {} }, querySelector: (sel) => (sel === ".bpw-card" ? cardEl : null) };
    const sandbox = {
      console,
      URL,
      URLSearchParams,
      CustomEvent: function () {},
      setTimeout: () => 0,
      clearTimeout: () => {},
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      location: { pathname: studioUrls[l], href: SITE + studioUrls[l], search: "", hash: "" },
      history: { replaceState() {}, pushState() {} },
      dispatchEvent() {},
      addEventListener() {},
      fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ enabled: false }) }),
      document: {
        documentElement: { lang: studioHtmlLangs[l], classList: { toggle() {} } },
        head: { appendChild() {} },
        body: { appendChild() {} },
        getElementById: (id) => (id === "bivecPaywallModal" ? modalEl : id === "bivecPaywallCard" ? cardEl : null),
        createElement: () => ({ id: "", textContent: "", setAttribute() {}, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {} } }),
        createTreeWalker: () => ({ nextNode: () => null }),
        addEventListener() {}
      }
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(i18nCode, sandbox);
    vm.runInContext(pwCode, sandbox);
    sandbox.BivecPaywall.open({ trigger: "studio_manuscript_pass", studyTitle: "BIVEC Studio · Kaplan-Meier" });
    const htmlOut = cardEl.innerHTML;
    assert(htmlOut.includes(studioExpected[l].scope), `Studio paywall [${l}] debe indicar alcance "${studioExpected[l].scope}"`);
    assert(htmlOut.includes(studioExpected[l].price), `Studio paywall [${l}] debe mostrar precio "${studioExpected[l].price}"`);
    assert(!htmlOut.includes("bpw-tabs"), `Studio paywall [${l}] no debe mostrar pestañas de planes`);
    assert(!htmlOut.includes("149"), `Studio paywall [${l}] no debe mencionar $149`);
    assert(!htmlOut.includes("_openProformaForm"), `Studio paywall [${l}] no debe mostrar enlace extra de proforma debajo del botón`);
    assert(!htmlOut.includes("Kaplan-Meier"), `Studio paywall [${l}] no debe hacer parecer que $29 aplica solo a Kaplan-Meier`);
  }

  // 8d. Crisis multilingual runtime
  const crisis = require(path.join(ROOT, "shared/bivec-crisis.js"));
  assert(crisis.resolve("BR", null, "pt").text.includes("188"), "Crisis BR/pt debe mostrar 188");
  assert(crisis.resolve("FR", null, "fr").text.includes("3114"), "Crisis FR/fr debe mostrar 3114");
  assert(crisis.resolve("GB", null, "en").text.includes("116 123"), "Crisis GB/en debe mostrar 116 123");
  assert(crisis.resolve("US", null, "en").text.includes("988"), "Crisis US/en debe mostrar 988");

  // 8e. Citas académicas multilingües (Studio + .docx EN/PT/FR sin fugas ES, ABNT en PT, ISO 690 en FR, .ris)
  const cgSb = { window: {}, globalThis: {}, location: { origin: SITE, pathname: "/en/studio/" } };
  cgSb.window = cgSb; cgSb.globalThis = cgSb;
  vm.createContext(cgSb);
  vm.runInContext(read("shared/studio/bivec-studio-codegen.js"), cgSb);
  const cEs = cgSb.BivecStudioCodegen.generateCitations("es");
  const cEn = cgSb.BivecStudioCodegen.generateCitations("en");
  const cPt = cgSb.BivecStudioCodegen.generateCitations("pt");
  const cFr = cgSb.BivecStudioCodegen.generateCitations("fr");
  assert(cEs.apa.includes("Versión 1.9.0") && cEs.apa.includes("[Software web]"), "Studio ES debe citar Versión 1.9.0 [Software web]");
  assert(cEn.apa.includes("Version 1.9.0") && cEn.apa.includes("[Computer software]"), "Studio EN debe citar Version 1.9.0 [Computer software]");
  assert(cPt.abnt.includes("IMBAQUINGO CASTRO, J. A.") && cPt.abnt.includes("Disponível em:"), "Studio PT debe incluir ABNT NBR 6023");
  assert(cFr.apa.includes("[Logiciel]") && cFr.iso690.includes("[logiciel]"), "Studio FR debe incluir [Logiciel] e ISO 690");
  assert(cEn.ris.includes("TY  - COMP") && cEn.ris.includes("ER  - "), "Studio debe generar registro .ris válido");
  for (const l of ACTIVE_I18N) {
    const docxI18n = read(`shared/i18n/${l}/bivec-docx-apa7.js`);
    assert(!docxI18n.includes("Infraestructura abierta de psicometría"), `shared/i18n/${l}/bivec-docx-apa7.js fugó SOFTWARE_CITATION en español`);
    assert(docxI18n.includes("1.9.0"), `shared/i18n/${l}/bivec-docx-apa7.js debe declarar versión 1.9.0`);
  }
  assert(read("shared/i18n/pt/bivec-docx-apa7.js").includes('"defaultFmt": "abnt"'), "Calculadoras PT deben priorizar ABNT por defecto");
  assert(read("shared/i18n/fr/bivec-docx-apa7.js").includes('"iso690"'), "Calculadoras FR deben incluir ISO 690");
  for (const aboutPath of ["en/about/index.html", "pt/sobre/index.html", "fr/a-propos/index.html"]) {
    const ab = read(aboutPath);
    assert(ab.includes("10.5281/zenodo.25072172") && ab.includes("CITATION.cff"), `${aboutPath} debe enlazar DOIs y CITATION.cff`);
  }
  return "BivecI18n + Cmd+K + Paywall (13 vistas) + Crisis + Citas 4 idiomas OK";
});

// R9: Unicidad de ?v= en assets compartidos + generadores sin conflicto
check("R9", "Unicidad de ?v= en assets compartidos (caché immutable) y generadores sin conflicto", () => {
  const errs = [];
  const coreAssets = [
    "bivec-chrome.js",
    "bivec-movil.js",
    "bivec-paywall.js",
    "bivec-informe.js",
    "bivec-informe-i18n.js",
    "bivec-crisis.js",
    "bivec-studio-ui.js",
    "bivec-studio-i18n.js"
  ];
  const versions = new Map();
  for (const rel of allHtml) {
    if (/^(portada|planes|orientacion-vocacional\/archivos)\//.test(rel)) continue;
    const html = read(rel);
    for (const asset of coreAssets) {
      for (const m of html.matchAll(new RegExp(`/shared/(?:studio/)?${asset.replace(/\./g, "\\.")}\\?v=([\\w.]+)`, "g"))) {
        if (!versions.has(asset)) versions.set(asset, new Map());
        const map = versions.get(asset);
        if (!map.has(m[1])) map.set(m[1], []);
        map.get(m[1]).push(rel);
      }
    }
  }
  for (const [asset, vmap] of versions.entries()) {
    if (vmap.size > 1) {
      const summary = [...vmap.entries()].map(([v, fs0]) => `${v} (${fs0.length}x ej. ${fs0[0]})`).join(" vs ");
      errs.push(`${asset} tiene múltiples ?v= activos: ${summary}`);
    }
  }
  const menusPy = read("tools/menus.py");
  if (!/if rel\[0\] in \("en", "pt", "fr", "de"\): continue/.test(menusPy)) {
    errs.push("tools/menus.py debe saltar en/pt/fr/de");
  }
  const marcaPy = read("tools/marca.py");
  if (!marcaPy.includes('id="mobMenuBtn"')) {
    errs.push("tools/marca.py debe tener ancla fallback #mobMenuBtn para .bvc-tema");
  }
  const movilJs = read("shared/bivec-movil.js");
  if (!movilJs.includes("BivecI18n")) {
    errs.push("shared/bivec-movil.js debe leer window.BivecI18n");
  }
  assert.strictEqual(errs.length, 0, errs.join(" | "));
  return `${versions.size} assets con ?v= único`;
});

// R10: Sintaxis total (node --check) en shared/**/*.js y functions/**/*.js + _redirects limpio
check("R10", "Sintaxis JS total en shared/ y functions/ + _redirects sin secuestros", () => {
  const allRuntimeJs = [...sharedJs, ...fnJs];
  for (const rel of allRuntimeJs) {
    execFileSync(process.execPath, ["--check", path.join(ROOT, rel)], { stdio: "pipe" });
  }
  const red = read("_redirects");
  const allowLegacyRedirect = new Set(["/planes", "/planes/", "/orientacion-vocacional/archivos", "/orientacion-vocacional/archivos/"]);
  const errs = [];
  for (const line of red.split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) continue;
    const parts = clean.split(/\s+/);
    const src = parts[0], dst = parts[1] || "";
    if (!src.startsWith("/") || src.includes("*") || src.startsWith("/de/") || allowLegacyRedirect.has(src)) continue;
    if (src + "/" === dst) continue; // normalización de barra final
    const idx = path.join(ROOT, src.replace(/^\/+|\/+$/g, ""), "index.html");
    if (fs.existsSync(idx)) {
      errs.push(`_redirects secuestra ruta existente en disco: ${src} -> ${dst}`);
    }
  }
  const logosFn = read("functions/api/mi/logos.js");
  if (!logosFn.includes("badOrigin")) errs.push("functions/api/mi/logos.js debe validar badOrigin en mutaciones");
  const vFn = read("functions/v/index.js");
  if (!vFn.includes("CDN-Cache-Control")) errs.push("functions/v/index.js debe sobrescribir CDN-Cache-Control");
  const swCtx = { window: {}, globalThis: {}, Math, Number, Float64Array, Array, Object, isFinite, isNaN };
  swCtx.window = swCtx; swCtx.globalThis = swCtx;
  vm.runInNewContext(read("shared/studio/bivec-studio-stats.js"), swCtx);
  const swRes = swCtx.BivecStudioStats.shapiroWilk([1,2,3,4,5,6,7,8,9,10]);
  if (!(swRes && swRes.p > 0.89 && swRes.p < 0.90)) {
    errs.push(`BivecStudioStats.shapiroWilk(1..10) fuera de paridad R: p=${swRes && swRes.p}`);
  }
  assert.strictEqual(errs.length, 0, errs.join(" | "));
  return `${allRuntimeJs.length} archivos JS válidos`;
});

console.log(`\nResultado verify_i18n_guardrail: ${passed}/${passed + failed} reglas OK.`);
if (failed > 0) process.exit(1);

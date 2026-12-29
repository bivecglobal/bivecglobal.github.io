#!/usr/bin/env node
/**
 * BIVEC Open Lab — Unify Canonical Chrome, Mobile Drawer & Dock Across All 43 Pre-Existing i18n Pages (v374)
 * Removes Spanish #navAccountBtn (/app/) leaks, standardizes Studio 2-col dropdown, Ctrl+K trigger,
 * dual sun/moon theme button, mobile drawer/backdrop, and mobile bottom dock across PT, EN, FR, DE.
 */
import fs from "node:fs";
import path from "node:path";
import { renderI18nChrome } from "./i18n_chrome_templates.mjs";

const ROOT = process.cwd();

function walkHtml(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, acc);
    else if (p.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const STUDIO_MODULES_RE = /\/(?:tabela-1-clinica|bioplot-graficos-cientificos|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-online-reinert|machine-learning-redes-neurais|psicometria-redes|table-1-generator|bioplot-scientific-graphs|roc-curve-delong|kaplan-meier-survival|bland-altman-plot|iramuteq-reinert-web|machine-learning-neural-network-builder|psychometric-network-analysis|generateur-tableau-1|bioplot-graphiques-scientifiques|courbe-roc-delong|courbe-kaplan-meier|graphique-bland-altman|iramuteq-en-ligne-reinert|machine-learning-reseaux-neurones|psychometrie-reseaux|tabelle-1-generator|bioplot-wissenschaftliche-grafiken|roc-kurve-delong|kaplan-meier-kurve|bland-altman-diagramm|machine-learning-neuronale-netze|psychometrische-netzwerkanalyse)\/index\.html$/;

let updated = 0;
let skipped = 0;

for (const lang of ["pt", "en", "fr", "de"]) {
  const dir = path.join(ROOT, lang);
  if (!fs.existsSync(dir)) continue;
  for (const absPath of walkHtml(dir).sort()) {
    const rel = path.relative(ROOT, absPath).replace(/\\/g, "/");
    let html = fs.readFileSync(absPath, "utf8");
    if (html.includes('class="bpt-page"')) {
      skipped++;
      continue;
    }

    const isStudio = /\/studio\/index\.html$/.test(rel) || STUDIO_MODULES_RE.test("/" + rel);
    const isIramuteq = /iramuteq/i.test(rel) && !/\/guides?\//.test(rel);
    let active = "";
    if (isStudio) active = "studio";
    else if (rel.includes("limpeza-dados-questionario") || rel.includes("survey-data-cleaner")) active = "cleaner";
    else if (rel.includes("en/datasets/")) active = "datasets";
    else if (rel.includes("fr/guides/")) active = "guide";
    else if (rel === "en/index.html" || rel === "en/bivec-psy/index.html") active = "home";

    const { headerHtml, dockHtml } = renderI18nChrome(lang, active, { isStudio, isIramuteq });

    // Replace <header id="siteHeader"> ... <div id="bvcMobBackdrop" ...></div>
    const hdrRe = /<header\s+id="siteHeader"[\s\S]*?<div\s+id="bvcMobBackdrop"[^>]*><\/div>/;
    if (!hdrRe.test(html)) {
      throw new Error(`Missing canonical header/backdrop markers in ${rel}`);
    }
    html = html.replace(hdrRe, headerHtml);

    // Replace existing .bvm-tabs dock or insert right after header/END comment
    const dockRe = /<nav\s+class="bvm-tabs\b[\s\S]*?<\/nav>/;
    if (dockRe.test(html)) {
      html = html.replace(dockRe, dockHtml);
    } else if (html.includes("<!-- BIVEC:HEADER:END -->")) {
      html = html.replace("<!-- BIVEC:HEADER:END -->", `<!-- BIVEC:HEADER:END -->\n${dockHtml}`);
    } else {
      html = html.replace('<div id="bvcMobBackdrop" class="bvc-mob-bg" hidden></div>', `<div id="bvcMobBackdrop" class="bvc-mob-bg" hidden></div>\n${dockHtml}`);
    }

    // Clean Spanish footer label leftovers on all non-ES pages
    const esLbl = lang === "pt" ? "Edição em Espanhol (ES)" : lang === "fr" ? "Édition en espagnol (ES)" : lang === "de" ? "Spanische Ausgabe (ES)" : "Spanish Edition (ES)";
    html = html
      .replace(/Edición en Español \(ES\)/g, esLbl)
      .replace(/Estudio Español \(ES\)/g, "BIVEC Studio (ES)");

    fs.writeFileSync(absPath, html, "utf8");
    updated++;
  }
}

console.log(`UNIFIED ${updated} pre-existing i18n pages (skipped ${skipped} bpt-page files built by generator).`);

#!/usr/bin/env node
/**
 * BIVEC Open Lab — Reciprocal hreflang, sitemap.xml & llms.txt wiring for Waves 1–3 (v372)
 * Idempotent: safe to re-run without duplicating tags or sitemap entries.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ORIGIN = "https://somosbivec.com";
const manifest = JSON.parse(
  fs.readFileSync(path.join(ROOT, "tests/i18n_manifest_v372.json"), "utf8")
);

function urlToFile(u) {
  if (u === "/") return path.join(ROOT, "index.html");
  const clean = u.replace(/^\/+/, "").replace(/\/+$/, "");
  return path.join(ROOT, clean, "index.html");
}

function buildHreflangBlock(entry, indent = "  ") {
  const lines = [];
  if (entry.es) lines.push(`${indent}<link rel="alternate" hreflang="es" href="${ORIGIN}${entry.es}" />`);
  if (entry.pt) lines.push(`${indent}<link rel="alternate" hreflang="pt-BR" href="${ORIGIN}${entry.pt}" />`);
  if (entry.en) lines.push(`${indent}<link rel="alternate" hreflang="en" href="${ORIGIN}${entry.en}" />`);
  if (entry.fr) lines.push(`${indent}<link rel="alternate" hreflang="fr" href="${ORIGIN}${entry.fr}" />`);
  if (entry.es) lines.push(`${indent}<link rel="alternate" hreflang="x-default" href="${ORIGIN}${entry.es}" />`);
  return lines.join("\n");
}

function buildSitemapAlternates(entry) {
  const lines = [];
  if (entry.es) lines.push(`    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}${entry.es}"/>`);
  if (entry.pt) lines.push(`    <xhtml:link rel="alternate" hreflang="pt-BR" href="${ORIGIN}${entry.pt}"/>`);
  if (entry.en) lines.push(`    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${entry.en}"/>`);
  if (entry.fr) lines.push(`    <xhtml:link rel="alternate" hreflang="fr" href="${ORIGIN}${entry.fr}"/>`);
  if (entry.es) lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${entry.es}"/>`);
  return lines.join("\n");
}

// 1. Wire reciprocal hreflang on all mapped HTML pages (ES, PT, EN, FR)
let htmlUpdated = 0;
for (const entry of manifest.hreflangMap) {
  const targets = [entry.es, entry.pt, entry.en, entry.fr].filter(Boolean);
  for (const u of targets) {
    const fp = urlToFile(u);
    if (!fs.existsSync(fp)) {
      console.warn("WARN missing file for hreflang:", u, fp);
      continue;
    }
    const orig = fs.readFileSync(fp, "utf8");
    const block = buildHreflangBlock(entry, "  ");
    // Remove all existing <link rel="alternate" hreflang=... /> lines inside <head>
    const headEnd = orig.indexOf("</head>");
    if (headEnd === -1) continue;
    let head = orig.slice(0, headEnd);
    const tail = orig.slice(headEnd);
    // Strip existing hreflang lines cleanly
    head = head.replace(/[ \t]*<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\s*\/?>\r?\n?/gi, "");
    // Insert right after <link rel="canonical" ... />
    const canonRe = /([ \t]*<link\s+rel="canonical"\s+href="[^"]+"\s*\/?>)/i;
    if (canonRe.test(head)) {
      head = head.replace(canonRe, `$1\n${block}`);
    } else {
      head = head + `\n${block}\n`;
    }
    const next = head + tail;
    if (next !== orig) {
      fs.writeFileSync(fp, next, "utf8");
      htmlUpdated++;
    }
  }
}
console.log(`Updated reciprocal hreflang in ${htmlUpdated} HTML files.`);

// 2. Wire sitemap.xml (update existing mapped entries' xhtml:link & append all new URLs)
const smPath = path.join(ROOT, "sitemap.xml");
let sm = fs.readFileSync(smPath, "utf8");

// Map every URL to its hreflang entry
const urlToEntry = new Map();
for (const entry of manifest.hreflangMap) {
  for (const u of [entry.es, entry.pt, entry.en, entry.fr].filter(Boolean)) {
    urlToEntry.set(u, entry);
  }
}

// Update root "/" alternates in sitemap.xml
const rootEntry = urlToEntry.get("/");
if (rootEntry) {
  sm = sm.replace(
    /(<url>\s*<loc>https:\/\/somosbivec\.com\/<\/loc>[\s\S]*?)(?:\s*<xhtml:link[^\n]+\n?)+(\s*<\/url>)/,
    (_, before, after) => `${before}\n${buildSitemapAlternates(rootEntry)}${after}`
  );
}

// Find existing <loc> URLs in sitemap.xml
const existingLocs = new Set();
for (const m of sm.matchAll(/<loc>(https:\/\/somosbivec\.com[^<]*)<\/loc>/g)) {
  existingLocs.add(m[1]);
}

function priorityFor(u) {
  if (["/pt/", "/fr/", "/pt/avaliacao/", "/pt/ferramentas/", "/en/tools/", "/fr/outils/"].includes(u)) {
    return "0.92";
  }
  if (/^\/pt\/(escala-rosenberg|phq-gad|burnout-laboral|orientacao-vocacional|big-five)\/$/.test(u)) {
    return "0.90";
  }
  return "0.85";
}

const newBlocks = [];
for (const u of manifest.urls) {
  const full = `${ORIGIN}${u}`;
  if (existingLocs.has(full)) continue;
  const entry = urlToEntry.get(u);
  const altXml = entry ? `\n${buildSitemapAlternates(entry)}` : "";
  newBlocks.push(
`  <url>
    <loc>${full}</loc>
    <lastmod>2026-12-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priorityFor(u)}</priority>${altXml}
  </url>`
  );
  existingLocs.add(full);
}

if (newBlocks.length > 0) {
  sm = sm.replace(/<\/urlset>\s*$/, `\n${newBlocks.join("\n")}\n</urlset>\n`);
  fs.writeFileSync(smPath, sm, "utf8");
}
console.log(`Added ${newBlocks.length} new URLs to sitemap.xml (total <loc> count: ${existingLocs.size}).`);

// 3. Update llms.txt cleanly (idempotent marker block)
const llmsPath = path.join(ROOT, "llms.txt");
let llms = fs.readFileSync(llmsPath, "utf8");

const I18N_START = "## International Editions (Português do Brasil · English · Français)";
const i18nSection = `${I18N_START}

- [Portal Brasil — BIVEC Open Lab em Português (PT-BR · 100% no navegador · zero upload)](https://somosbivec.com/pt/): 5 testes psicológicos de domínio público com referências brasileiras (nota transparente CFP/SATEPSI), relatório PDF/Word marca branca em português com campo CRP, e 10 calculadoras APA 7 em português.
- [Catálogo de Testes Psicológicos PT-BR (5 instrumentos)](https://somosbivec.com/pt/avaliacao/): [Escala de Autoestima de Rosenberg RSES-10](https://somosbivec.com/pt/escala-rosenberg/) · [PHQ-9 e GAD-7 com alerta CVV 188](https://somosbivec.com/pt/phq-gad/) · [Burnout Laboral CBI-19](https://somosbivec.com/pt/burnout-laboral/) · [Orientação Vocacional Holland RIASEC](https://somosbivec.com/pt/orientacao-vocacional/) · [Personalidade Big Five IPIP-NEO-120](https://somosbivec.com/pt/big-five/).
- [Calculadoras Estatísticas APA 7 em Português (10 ferramentas com Word .docx)](https://somosbivec.com/pt/ferramentas/): [Alfa de Cronbach e Ômega](https://somosbivec.com/pt/ferramentas/alfa-cronbach-omega/) · [V de Aiken](https://somosbivec.com/pt/ferramentas/v-de-aiken/) · [Shapiro-Wilk](https://somosbivec.com/pt/ferramentas/teste-normalidade-shapiro-wilk/) · [Tamanho Amostral TCC](https://somosbivec.com/pt/ferramentas/tamanho-amostral-tcc/) · [Qui-Quadrado APA 7](https://somosbivec.com/pt/ferramentas/qui-quadrado-apa7/) · [Teste t de Student/Welch](https://somosbivec.com/pt/ferramentas/teste-t-student-apa7/) · [U de Mann-Whitney](https://somosbivec.com/pt/ferramentas/u-mann-whitney-apa7/) · [Índice de Mudança Confiável RCI](https://somosbivec.com/pt/ferramentas/indice-mudanca-confiavel-rci/) · [Correlação Spearman/Pearson](https://somosbivec.com/pt/ferramentas/correlacao-spearman-pearson-apa7/) · [Kappa de Cohen/Fleiss](https://somosbivec.com/pt/ferramentas/kappa-cohen-fleiss/).
- [English APA 7 Statistical & Psychometric Calculators (8 native EN tools + Word .docx)](https://somosbivec.com/en/tools/): [Cronbach's α & McDonald's ω](https://somosbivec.com/en/tools/cronbach-alpha-mcdonald-omega/) · [Aiken's V](https://somosbivec.com/en/tools/aikens-v-content-validity/) · [Shapiro-Wilk](https://somosbivec.com/en/tools/shapiro-wilk-normality-test/) · [Sample Size](https://somosbivec.com/en/tools/sample-size-calculator/) · [Chi-Square APA 7](https://somosbivec.com/en/tools/chi-square-apa7-calculator/) · [Student/Welch t-Test](https://somosbivec.com/en/tools/student-t-test-apa7/) · [Mann-Whitney U](https://somosbivec.com/en/tools/mann-whitney-u-apa7/) · [Reliable Change Index RCI](https://somosbivec.com/en/tools/reliable-change-index-rci/).
- [Portail Français & Calculateurs Statistiques APA 7 (8 outils natifs FR + Word .docx)](https://somosbivec.com/fr/): Hub [Outils APA 7](https://somosbivec.com/fr/outils/) · [Alpha de Cronbach & Oméga](https://somosbivec.com/fr/outils/alpha-cronbach-omega-mcdonald/) · [V d'Aiken](https://somosbivec.com/fr/outils/v-aiken-validite-contenu/) · [Shapiro-Wilk](https://somosbivec.com/fr/outils/test-normalite-shapiro-wilk/) · [Taille d'échantillon](https://somosbivec.com/fr/outils/calculateur-taille-echantillon/) · [Test du Khi-deux](https://somosbivec.com/fr/outils/test-khi-deux-apa7/) · [Test t de Student](https://somosbivec.com/fr/outils/test-t-student-apa7/) · [Test U de Mann-Whitney](https://somosbivec.com/fr/outils/test-u-mann-whitney-apa7/) · [Indice de changement fiable RCI](https://somosbivec.com/fr/outils/indice-changement-fiable-rci/).

`;

if (llms.includes(I18N_START)) {
  llms = llms.replace(
    new RegExp(`${I18N_START.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\s\\S]*?(?=## Developer, Python SDK & MCP Endpoints)`),
    i18nSection
  );
} else {
  llms = llms.replace(
    "## Developer, Python SDK & MCP Endpoints",
    `${i18nSection}## Developer, Python SDK & MCP Endpoints`
  );
}

if (!llms.includes("/developers/#planes-api")) {
  llms = llms.replace(
    "- Developers Hub (ES): https://somosbivec.com/developers/",
    "- Developers Hub (ES): https://somosbivec.com/developers/\n- Commercial API Plans (Sandbox $0 · API Pro $39/mo · Enterprise SLA): https://somosbivec.com/developers/#planes-api"
  );
}

fs.writeFileSync(llmsPath, llms, "utf8");
console.log("Updated llms.txt cleanly.");

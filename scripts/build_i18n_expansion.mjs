#!/usr/bin/env node
/**
 * BIVEC Open Lab — Waves 1–3 Multilingual Expansion Generator (v372)
 * Generates 36 SEO-native HTML pages with zero code duplication:
 *  - PT-BR (17): /pt/, /pt/avaliacao/, 5 psychological tests, /pt/ferramentas/, 10 APA 7 calculators
 *  - EN (9):     /en/tools/, 8 differentiated APA 7 calculators (strictly isolated nav: no ES tests/account)
 *  - FR (10):    /fr/, /fr/outils/, 8 differentiated APA 7 calculators (strictly isolated nav: no ES tests/account)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BASE = "https://somosbivec.com";
const V = "20261229v372";
const V_NEW = "20261229v373";

const LOGO_SVG = `<svg class="bvc-mark" viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#142B47"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg>`;
function moonBtn(lang) {
  const lbl = lang === "en" ? "Toggle dark mode" : lang === "fr" ? "Changer de thème" : "Alternar tema";
  return `<button type="button" class="bvc-icon-btn" data-bvc-tema aria-label="${lbl}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>`;
}
const MENU_BTN = `<button type="button" class="bvc-icon-btn bvc-mob-toggle" data-menu aria-label="Menu" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></button>`;

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function writePage(relUrl, html) {
  const relDir = relUrl.replace(/^\/|\/$/g, "");
  const outDir = path.join(ROOT, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
}

function buildNav(lang, active) {
  if (lang === "pt") {
    return {
      skip: "Pular para o conteúdo principal",
      header: `<header id="siteHeader" class="bvc-hdr"><div class="bvc-hdr-in">
        <a class="bvc-brand" href="/pt/" aria-label="BIVEC Open Lab Brasil">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Brasil</span></span></a>
        <nav class="bvc-nav" aria-label="Navegação principal">
          <a class="bvc-nav-link"${active === "tests" ? ' aria-current="page"' : ""} href="/pt/avaliacao/">Testes</a>
          <a class="bvc-nav-link"${active === "calcs" ? ' aria-current="page"' : ""} href="/pt/ferramentas/">Calculadoras</a>
          <a class="bvc-nav-link"${active === "studio" ? ' aria-current="page"' : ""} href="/pt/studio/">Studio</a>
          <a class="bvc-nav-link" href="/pt/limpeza-dados-questionario/">Limpeza</a>
          <a class="bvc-nav-link" href="/">Español</a>
        </nav>
        <div class="bvc-hdr-actions">${moonBtn("pt")}${MENU_BTN}</div>
      </div></header>
      <div id="bvcMobDrawer" class="bvc-mob-drawer" hidden><nav class="bvc-mob-list" aria-label="Menu móvel">
        <a class="bvc-mob-a" href="/pt/">Início Brasil</a>
        <a class="bvc-mob-a" href="/pt/avaliacao/">Testes Psicológicos (5)</a>
        <a class="bvc-mob-a" href="/pt/ferramentas/">Calculadoras APA 7</a>
        <a class="bvc-mob-a" href="/pt/studio/">BIVEC Studio</a>
        <a class="bvc-mob-a" href="/pt/limpeza-dados-questionario/">Limpeza de Questionário</a>
        <a class="bvc-mob-a" href="/">Versión en Español</a>
      </nav></div>
      <nav class="bvm-tabs no-print" aria-label="Navegação móvel">
        <a href="/pt/avaliacao/"${active === "tests" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 12l2 2 4-4"/></svg><span>Testes</span></a>
        <a href="/pt/studio/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/></svg><span>Studio</span></a>
        <a href="/pt/ferramentas/"${active === "calcs" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg><span>Calc.</span></a>
        <a href="/pt/limpeza-dados-questionario/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M7 12h10M10 18h4"/></svg><span>Limpeza</span></a>
        <span data-slot5 style="display:contents"><button type="button" data-menu aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg><span>Menu</span></button></span>
      </nav>`,
      footer: `<footer class="bvc-ftr"><div class="bvc-ftr-in"><div class="bvc-ftr-grid">
        <div class="bvc-ftr-about"><a class="bvc-brand" href="/pt/">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Brasil</span></span></a><p>Laboratório independente de psicometria aberta e bioestatística 100 % local no navegador (0 bytes enviados · LGPD · licença aberta).</p><a class="bvc-ftr-mail" href="mailto:lab@somosbivec.com">lab@somosbivec.com</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">Testes Gratuitos (PT-BR)</p><a href="/pt/escala-rosenberg/">Autoestima de Rosenberg (RSES)</a><a href="/pt/phq-gad/">PHQ-9 e GAD-7</a><a href="/pt/burnout-laboral/">Burnout CBI-19</a><a href="/pt/orientacao-vocacional/">Orientação Vocacional (Holland)</a><a href="/pt/big-five/">Personalidade Big Five</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">TCC, Studio e Calculadoras</p><a href="/pt/ferramentas/">Calculadoras APA 7 (PT-BR)</a><a href="/pt/studio/">BIVEC Studio 600 DPI</a><a href="/pt/ferramentas/iramuteq-online-reinert/">IRaMuTeQ Online</a><a href="/pt/limpeza-dados-questionario/">Limpeza de Questionário</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">Idiomas e API</p><a href="/">Español (ES)</a><a href="/en/">English (EN)</a><a href="/fr/">Français (FR)</a><a href="/developers/#planes-api">API REST e MCP</a></div>
      </div><div class="bvc-ftr-bot"><span>© 2026 BIVEC Open Lab · Ciência aberta em Português</span><span>0 bytes enviados · LGPD · Fontes primárias citadas</span></div></div></footer>`
    };
  }
  if (lang === "en") {
    return {
      skip: "Skip to main content",
      header: `<header id="siteHeader" class="bvc-hdr"><div class="bvc-hdr-in">
        <a class="bvc-brand" href="/en/" aria-label="BIVEC Open Lab English">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Open Lab</span></span></a>
        <nav class="bvc-nav" aria-label="Main navigation">
          <a class="bvc-nav-link" href="/en/studio/">Studio</a>
          <a class="bvc-nav-link"${active === "calcs" ? ' aria-current="page"' : ""} href="/en/tools/">Calculators</a>
          <a class="bvc-nav-link" href="/en/survey-data-cleaner/">Cleaner</a>
          <a class="bvc-nav-link" href="/en/datasets/">Datasets</a>
          <a class="bvc-nav-link" href="/developers/#planes-api">API</a>
          <a class="bvc-nav-link" href="/">Español</a>
        </nav>
        <div class="bvc-hdr-actions">${moonBtn("en")}${MENU_BTN}</div>
      </div></header>
      <div id="bvcMobDrawer" class="bvc-mob-drawer" hidden><nav class="bvc-mob-list" aria-label="Mobile navigation">
        <a class="bvc-mob-a" href="/en/">Home (EN)</a>
        <a class="bvc-mob-a" href="/en/studio/">BIVEC Studio</a>
        <a class="bvc-mob-a" href="/en/tools/">APA 7 Calculators</a>
        <a class="bvc-mob-a" href="/en/survey-data-cleaner/">Survey Data Cleaner</a>
        <a class="bvc-mob-a" href="/en/datasets/">Open Datasets</a>
        <a class="bvc-mob-a" href="/developers/#planes-api">API &amp; MCP</a>
        <a class="bvc-mob-a" href="/pt/">Português (BR)</a>
        <a class="bvc-mob-a" href="/">Español</a>
      </nav></div>
      <nav class="bvm-tabs no-print" aria-label="Mobile navigation">
        <a href="/en/studio/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/></svg><span>Studio</span></a>
        <a href="/en/tools/"${active === "calcs" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg><span>Calc.</span></a>
        <a href="/en/survey-data-cleaner/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M7 12h10M10 18h4"/></svg><span>Cleaner</span></a>
        <a href="/en/datasets/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/></svg><span>Data</span></a>
        <span data-slot5 style="display:contents"><button type="button" data-menu aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg><span>Menu</span></button></span>
      </nav>`,
      footer: `<footer class="bvc-ftr"><div class="bvc-ftr-in"><div class="bvc-ftr-grid">
        <div class="bvc-ftr-about"><a class="bvc-brand" href="/en/">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Open Lab</span></span></a><p>Independent open-science biostatistics, APA 7 calculators, and 600 DPI scientific figures running 100% locally in your browser (0 bytes uploaded).</p><a class="bvc-ftr-mail" href="mailto:lab@somosbivec.com">lab@somosbivec.com</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">APA 7 Calculators</p><a href="/en/tools/cronbach-alpha-mcdonald-omega/">Cronbach's Alpha &amp; Omega</a><a href="/en/tools/aikens-v-content-validity/">Aiken's V Content Validity</a><a href="/en/tools/shapiro-wilk-normality-test/">Shapiro-Wilk Normality</a><a href="/en/tools/reliable-change-index-rci/">Clinical RCI</a><a href="/en/tools/">All EN Calculators →</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">BIVEC Studio &amp; Data</p><a href="/en/studio/">BIVEC Studio Hub</a><a href="/en/tools/iramuteq-reinert-web/">IRaMuTeQ Web</a><a href="/en/survey-data-cleaner/">Survey Data Cleaner</a><a href="/en/datasets/">Open Datasets</a><a href="/en/bivec-psy/">BIVEC-PSY AI Safety</a></div>
        <div class="bvc-ftr-col"><p class="bvc-ftr-h">API &amp; Editions</p><a href="/developers/#planes-api">REST API &amp; MCP Plans</a><a href="/pt/">Português (Brasil)</a><a href="/fr/">Français (FR)</a><a href="/">Español (ES)</a></div>
      </div><div class="bvc-ftr-bot"><span>© 2026 BIVEC Open Lab · Open Science</span><span>0 bytes uploaded · Local browser engine · MIT License</span></div></div></footer>`
    };
  }
  return {
    skip: "Aller au contenu principal",
    header: `<header id="siteHeader" class="bvc-hdr"><div class="bvc-hdr-in">
      <a class="bvc-brand" href="/fr/" aria-label="BIVEC Open Lab Français">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Français</span></span></a>
      <nav class="bvc-nav" aria-label="Navigation principale">
        <a class="bvc-nav-link" href="/fr/studio/">Studio</a>
        <a class="bvc-nav-link"${active === "calcs" ? ' aria-current="page"' : ""} href="/fr/outils/">Calculatrices</a>
        <a class="bvc-nav-link" href="/fr/outils/iramuteq-en-ligne-reinert/">IRaMuTeQ</a>
        <a class="bvc-nav-link" href="/fr/guides/iramuteq-erreur-r-none1-mac-alternative-en-ligne/">Guide</a>
        <a class="bvc-nav-link" href="/">Español</a>
      </nav>
      <div class="bvc-hdr-actions">${moonBtn("fr")}${MENU_BTN}</div>
    </div></header>
    <div id="bvcMobDrawer" class="bvc-mob-drawer" hidden><nav class="bvc-mob-list" aria-label="Menu mobile">
      <a class="bvc-mob-a" href="/fr/">Accueil (FR)</a>
      <a class="bvc-mob-a" href="/fr/studio/">BIVEC Studio</a>
      <a class="bvc-mob-a" href="/fr/outils/">Calculatrices APA 7</a>
      <a class="bvc-mob-a" href="/fr/outils/iramuteq-en-ligne-reinert/">IRaMuTeQ en ligne</a>
      <a class="bvc-mob-a" href="/en/">English (EN)</a>
      <a class="bvc-mob-a" href="/pt/">Português (BR)</a>
      <a class="bvc-mob-a" href="/">Español</a>
    </nav></div>
    <nav class="bvm-tabs no-print" aria-label="Navigation mobile">
      <a href="/fr/studio/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/></svg><span>Studio</span></a>
      <a href="/fr/outils/"${active === "calcs" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg><span>Calc.</span></a>
      <a href="/fr/outils/iramuteq-en-ligne-reinert/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h10M4 18h14"/></svg><span>IRaMuTeQ</span></a>
      <span data-slot5 style="display:contents"><button type="button" data-menu aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg><span>Menu</span></button></span>
    </nav>`,
    footer: `<footer class="bvc-ftr"><div class="bvc-ftr-in"><div class="bvc-ftr-grid">
      <div class="bvc-ftr-about"><a class="bvc-brand" href="/fr/">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">Français</span></span></a><p>Laboratoire indépendant de biostatistique, IRaMuTeQ en ligne et calculatrices APA 7 100 % locales dans votre navigateur (0 donnée envoyée · RGPD).</p><a class="bvc-ftr-mail" href="mailto:lab@somosbivec.com">lab@somosbivec.com</a></div>
      <div class="bvc-ftr-col"><p class="bvc-ftr-h">Calculatrices APA 7</p><a href="/fr/outils/alpha-cronbach-omega-mcdonald/">Alpha de Cronbach &amp; Oméga</a><a href="/fr/outils/v-aiken-validite-contenu/">V d'Aiken</a><a href="/fr/outils/test-normalite-shapiro-wilk/">Shapiro-Wilk</a><a href="/fr/outils/indice-changement-fiable-rci/">RCI Clinique</a><a href="/fr/outils/">Toutes les calculatrices →</a></div>
      <div class="bvc-ftr-col"><p class="bvc-ftr-h">BIVEC Studio (FR)</p><a href="/fr/studio/">Accueil Studio</a><a href="/fr/outils/iramuteq-en-ligne-reinert/">IRaMuTeQ en ligne</a><a href="/fr/outils/generateur-tableau-1/">Tableau 1 Clinique</a><a href="/fr/outils/psychometrie-reseaux/">Analyse de réseaux</a></div>
      <div class="bvc-ftr-col"><p class="bvc-ftr-h">Autres éditions</p><a href="/en/">English (EN)</a><a href="/pt/">Português (BR)</a><a href="/">Español (ES)</a><a href="/developers/#planes-api">API REST &amp; MCP</a></div>
    </div><div class="bvc-ftr-bot"><span>© 2026 BIVEC Open Lab · Science ouverte</span><span>0 octet envoyé · Exécution 100 % locale · Licence MIT</span></div></div></footer>`
  };
}

function renderShell({ lang, htmlLang, url, title, desc, active, alternates, jsonLd, headExtra = "", bodyHtml, scripts = "", workbench = false }) {
  const nav = buildNav(lang, active);
  const altLinks = Object.entries(alternates || {})
    .map(([hl, u]) => `  <link rel="alternate" hreflang="${hl}" href="${BASE}${u}" />`)
    .join("\n");
  const wbCss = workbench ? `\n  <link rel="stylesheet" href="/shared/bivec-workbench.css?v=20261229v367" />` : "";
  const wbAttr = workbench ? ' data-bvc-workbench="1"' : "";
  return `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${BASE}${url}" />
${altLinks}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${BASE}${url}" />
  <meta property="og:image" content="${BASE}/og-bivec.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${BASE}/og-bivec.png" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <link rel="preload" as="font" type="font/woff2" href="/shared/fonts/inter-var-latin.woff2" crossorigin />
  <style>@font-face{font-family:'Inter';font-style:normal;font-weight:400 800;font-display:swap;src:url(/shared/fonts/inter-var-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF;}@font-face{font-family:'Inter';font-style:normal;font-weight:400 800;font-display:swap;src:url(/shared/fonts/inter-var-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}</style>
  <link rel="stylesheet" href="/shared/bivec-chrome.css?v=20261227v365" />
  <link rel="stylesheet" href="/shared/bivec-movil.css?v=20261229v372" />${wbCss}
  <link rel="stylesheet" href="/shared/bivec-i18n-pages.css?v=${V_NEW}" />
  <script src="/shared/bivec-chrome.js?v=20261227v367" defer></script>
  <script src="/shared/bivec-movil.js?v=20261229v372" defer></script>
  <script>(function(d,u){var h=d.documentElement,t=null;try{t=localStorage.getItem("bivec:theme")}catch(e){}if(t==="dark"){h.setAttribute("data-theme","dark");d.write('<script src="'+u+'"><\\/script>')}d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-bvc-tema]");if(!b)return;var o=h.getAttribute("data-theme")!=="dark";try{localStorage.setItem("bivec:theme",o?"dark":"light")}catch(x){}if(o){h.setAttribute("data-theme","dark");if(window.BivecTema)BivecTema.on();else{var s=d.createElement("script");s.src=u;d.head.appendChild(s)}}else{h.removeAttribute("data-theme");window.BivecTema&&BivecTema.off()}})})(document,"/shared/bivec-theme.js?v=20261229v364")</script>
${headExtra}
</head>
<body class="bpt-page"${wbAttr}>
<a class="bvc-skip-link" href="#main-content">${esc(nav.skip)}</a>
${nav.header}
<main id="main-content" class="bpt-wrap">
${bodyHtml}
</main>
${nav.footer}
${scripts}
</body>
</html>`;
}

// =====================================================================
// 1. BRAZIL (PT-BR): 5 PSYCHOLOGICAL TESTS + /pt/ + /pt/avaliacao/
// =====================================================================
const PT_TESTS = [
  {
    id: "rses",
    url: "/pt/escala-rosenberg/",
    esUrl: "/escala-rosenberg/",
    title: "Escala de Autoestima de Rosenberg Online Grátis (RSES-10) | BIVEC Brasil",
    h1: "Escala de Autoestima de Rosenberg (RSES-10)",
    desc: "Faça a Escala de Autoestima de Rosenberg validada no Brasil (Hutz & Zanon, 2011) grátis, anônima e com relatório PDF/Word e CSV para SPSS.",
    eyebrow: "Autoestima · 10 itens · 2 min",
    lead: "Versão brasileira de domínio público (Hutz & Zanon, 2011 · UFRGS, N = 1.151). Pontuação automática de 10 a 40 com inversão dos 5 itens negativos, relatório PDF grátis e Word editável.",
    badges: ["100 % local no navegador (0 PII)", "Hutz & Zanon (2011)", "PDF Grátis + Word Pro", "Exportação CSV / SPSS"],
    faqs: [
      ["Como é calculada a Escala de Rosenberg no Brasil?", "São 10 afirmações em escala Likert de 1 a 4. Os 5 itens negativos (3, 5, 8, 9 e 10) são invertidos automaticamente, gerando pontuação total de 10 a 40."],
      ["Este teste substitui instrumentos privativos do SATEPSI/CFP?", "Não. É uma escala aberta de uso livre para rastreio, pesquisa acadêmica (TCC), ensino e autoconhecimento."]
    ]
  },
  {
    id: "phq_gad",
    url: "/pt/phq-gad/",
    esUrl: "/phq-gad/",
    title: "Teste PHQ-9 e GAD-7 Online Grátis (Depressão e Ansiedade) | BIVEC Brasil",
    h1: "PHQ-9 e GAD-7 — Rastreio de Depressão e Ansiedade",
    desc: "Aplique o PHQ-9 e o GAD-7 em português do Brasil (Santos et al., 2013; Moreno et al., 2016), domínio público Pfizer, com relatório PDF/Word e alerta CVV 188.",
    eyebrow: "Rastreio Clínico · 16 itens · 2–3 min",
    lead: "Escalas internacionais de domínio público (Pfizer) validadas no Brasil (Santos et al., 2013, USP/Pelotas; Moreno et al., 2016). Calcula PHQ-9, GAD-7 e PHQ-ADS com alerta imediato de apoio (CVV Ligue 188).",
    badges: ["Domínio público Pfizer", "Santos et al. (2013) · N = 4.475", "Alerta CVV 188", "Relatório PDF + Word Pro"],
    faqs: [
      ["PHQ-9 e GAD-7 fazem diagnóstico de depressão ou ansiedade?", "Não. São escalas de rastreio que medem a frequência dos sintomas nas últimas duas semanas. Pontuações >= 10 indicam necessidade de avaliação clínica profissional."],
      ["Meus dados ficam salvos em algum servidor?", "Não. Todo o cálculo e o relatório ocorrem 100 % localmente no seu navegador, em conformidade com a LGPD."]
    ]
  },
  {
    id: "cbi",
    url: "/pt/burnout-laboral/",
    esUrl: "/burnout-laboral/",
    title: "Teste de Burnout no Trabalho Online Grátis (CBI-19 Brasil) | BIVEC Brasil",
    h1: "Teste de Burnout no Trabalho (CBI-19)",
    desc: "Avalie burnout pessoal, no trabalho e com clientes usando o Copenhagen Burnout Inventory validado no Brasil (Campos, Carlotto & Marôco, 2013), com relatório PDF/Word.",
    eyebrow: "Saúde Ocupacional · 19 itens · 3 min · Contexto NR-1",
    lead: "Copenhagen Burnout Inventory adaptado ao Brasil (Campos, Carlotto & Marôco, 2013). Três dimensões independentes de 0 a 100 com ponto de atenção em 50 e relatório pronto para devolutiva.",
    badges: ["Campos, Carlotto & Marôco (2013)", "3 dimensões (0–100)", "CID-11 QD85 · NR-1", "PDF Grátis + Word Pro"],
    faqs: [
      ["Qual a diferença do CBI-19 para outros testes de burnout?", "O CBI é de domínio público (NFA Dinamarca), tem validação brasileira publicada e separa claramente o desgaste pessoal, o desgaste pelo trabalho e o desgaste no atendimento ao público."],
      ["Este teste serve para cumprir a NR-1 de Riscos Psicossociais?", "O CBI-19 é um excelente rastreio de esgotamento, mas o PGR coletivo exigido pela NR-1 (Portaria MTE nº 1.419/2024) requer diagnóstico organizacional anônimo abrangendo fatores psicossociais do trabalho."]
    ]
  },
  {
    id: "holland",
    url: "/pt/orientacao-vocacional/",
    esUrl: "/orientacion-vocacional/",
    title: "Teste de Orientação Vocacional Online Grátis (Holland RIASEC) | BIVEC Brasil",
    h1: "Teste de Orientação Vocacional (Holland RIASEC)",
    desc: "Descubra seu código de Holland (RIASEC) em 3 minutos com 30 atividades baseadas no O*NET Mini-IP, sugestões de graduação (Sisu/Enem) e técnico (SENAI/IFs) + relatório PDF/Word.",
    eyebrow: "Orientação Profissional · 30 atividades · 3–4 min",
    lead: "Inventário baseado no O*NET® Mini Interest Profiler (USDOL/ETA) adaptado ao Brasil. Gera seu Código de Holland de 3 letras, Hexágono RIASEC e trilhas de graduação e cursos técnicos.",
    badges: ["Modelo Holland RIASEC", "O*NET® Mini-IP", "Trilhas Brasil (Sisu / SENAI)", "Hexágono no PDF / Word"],
    faqs: [
      ["O que significa o Código de Holland de 3 letras?", "Representa suas três maiores áreas de interesse entre Realista (R), Investigativo (I), Artístico (A), Social (S), Empreendedor (E) e Convencional (C)."],
      ["O relatório inclui o gráfico do Hexágono de Holland?", "Sim. Ao clicar em Ver relatório você visualiza e baixa o PDF grátis ou o Word editável com o Hexágono RIASEC e sugestões de formação no Brasil."]
    ]
  },
  {
    id: "big_five",
    url: "/pt/big-five/",
    esUrl: "/big-five/",
    title: "Teste de Personalidade Big Five Grátis (IPIP-NEO-120 · 30 Facetas) | BIVEC Brasil",
    h1: "Teste de Personalidade Big Five (IPIP-NEO-120)",
    desc: "Avalie os 5 Grandes Fatores e 30 facetas da personalidade com o IPIP-NEO-120 em português do Brasil, controle de qualidade automático e relatório PDF/Word.",
    eyebrow: "Personalidade · 120 itens · 5 Fatores e 30 Facetas",
    lead: "Inventário de domínio público IPIP-NEO-120 (Goldberg et al., 2006; Johnson, 2014) adaptado ao português do Brasil, com controle automático de consistência, tabela das 30 facetas e relatório PDF/Word.",
    badges: ["120 itens · 30 facetas", "Domínio público IPIP", "Controle de validade (IRV)", "PDF Grátis + Word Pro"],
    faqs: [
      ["O IPIP-NEO-120 é aprovado pelo SATEPSI?", "Não. O IPIP-NEO-120 é um inventário científico internacional de domínio público voltado a pesquisa acadêmica (TCC), ensino e autoconhecimento, não substituindo testes privativos do SATEPSI/CFP."],
      ["Posso exportar as 120 respostas para SPSS ou Jamovi?", "Sim. Ao finalizar o teste, clique em Baixar CSV para obter a matriz pronta para Excel, SPSS, Jamovi ou BIVEC Studio."]
    ]
  }
];

// =====================================================================
// 2. MULTILINGUAL CALCULATORS (10 in PT-BR, 8 in EN, 8 in FR)
// =====================================================================
const CALCS = [
  {
    id: "cronbach", es: "/herramientas/alfa-cronbach-omega/",
    pt: { url: "/pt/ferramentas/alfa-cronbach-omega/", title: "Calculadora de Alfa de Cronbach e Ômega de McDonald Online (APA 7) | BIVEC", h1: "Calculadora de Alfa de Cronbach e Ômega de McDonald", desc: "Calcule Alfa de Cronbach, Ômega de McDonald e tabela se item excluído direto do Excel/CSV no navegador, com tabela Word APA 7 pronta para TCC." },
    en: { url: "/en/tools/cronbach-alpha-mcdonald-omega/", title: "Cronbach's Alpha & McDonald's Omega Calculator (APA 7 Word) | BIVEC", h1: "Cronbach's Alpha & McDonald's Omega Calculator", desc: "Free browser-local Cronbach's alpha and McDonald's omega calculator with item-if-deleted stats and 1-click APA 7 Word (.docx) table export." },
    fr: { url: "/fr/outils/alpha-cronbach-omega-mcdonald/", title: "Calculateur Alpha de Cronbach et Oméga de McDonald (APA 7) | BIVEC", h1: "Calculateur Alpha de Cronbach & Oméga de McDonald", desc: "Calculez l'alpha de Cronbach et l'oméga de McDonald gratuitement dans votre navigateur avec export tableau Word APA 7 pour mémoire et thèse." }
  },
  {
    id: "aiken", es: "/herramientas/v-de-aiken/",
    pt: { url: "/pt/ferramentas/v-de-aiken/", title: "Calculadora de V de Aiken Online (Validade de Conteúdo · IC 95%) | BIVEC", h1: "Calculadora de V de Aiken (Validade de Conteúdo)", desc: "Calcule o coeficiente V de Aiken com intervalo de confiança de 95% (Penfield & Giacobbi) para avaliação por juízes no TCC e baixe tabela Word APA 7." },
    en: { url: "/en/tools/aikens-v-content-validity/", title: "Aiken's V Content Validity Calculator (95% CI & APA 7 Word) | BIVEC", h1: "Aiken's V Content Validity Calculator", desc: "Compute Aiken's V with Penfield & Giacobbi 95% confidence intervals from expert panel ratings locally in your browser and export an APA 7 Word table." },
    fr: { url: "/fr/outils/v-aiken-validite-contenu/", title: "Calculateur V d'Aiken en ligne (Validité de contenu · IC 95%) | BIVEC", h1: "Calculateur V d'Aiken (Validité de contenu)", desc: "Calculez le coefficient V d'Aiken et son IC 95 % à partir d'un jury d'experts localement dans votre navigateur avec export Word APA 7." }
  },
  {
    id: "shapiro", es: "/herramientas/prueba-normalidad-shapiro-wilk/",
    pt: { url: "/pt/ferramentas/teste-normalidade-shapiro-wilk/", title: "Calculadora de Normalidade Shapiro-Wilk Online (APA 7) | BIVEC", h1: "Teste de Normalidade Shapiro-Wilk Online", desc: "Calcule W de Shapiro-Wilk, p-valor, assimetria e curtose localmente no navegador com recomendação paramétrico vs não paramétrico e Word APA 7." },
    en: { url: "/en/tools/shapiro-wilk-normality-test/", title: "Shapiro-Wilk Normality Test Calculator (APA 7 Word) | BIVEC", h1: "Shapiro-Wilk Normality Test Calculator", desc: "Exact Royston Shapiro-Wilk W and p-value calculator with skewness, kurtosis, parametric test guidance, and APA 7 Word (.docx) table export." },
    fr: { url: "/fr/outils/test-normalite-shapiro-wilk/", title: "Test de Normalité Shapiro-Wilk en ligne (Tableau APA 7) | BIVEC", h1: "Test de Normalité de Shapiro-Wilk en ligne", desc: "Calculez le W de Shapiro-Wilk, la p-valeur, l'asymétrie et l'aplatissement sans serveur avec export Word APA 7 prêt pour votre thèse." }
  },
  {
    id: "sample_size", es: "/herramientas/tamano-muestral-tesis/",
    pt: { url: "/pt/ferramentas/tamanho-amostral-tcc/", title: "Calculadora de Tamanho Amostral para TCC e Pesquisa (Cochran) | BIVEC", h1: "Calculadora de Tamanho Amostral (TCC e Pesquisa)", desc: "Estime o tamanho mínimo da amostra para população finita ou infinita com ajuste de perdas e baixe o resumo metodológico em Word APA 7." },
    en: { url: "/en/tools/sample-size-calculator/", title: "Sample Size Calculator (Finite/Infinite + Attrition · APA 7) | BIVEC", h1: "Sample Size Calculator (Cochran + Attrition)", desc: "Calculate minimum sample size for finite or infinite populations with dropout buffer and export an APA 7 Word methodology table." },
    fr: { url: "/fr/outils/calculateur-taille-echantillon/", title: "Calculateur de Taille d'Échantillon en ligne (Cochran · APA 7) | BIVEC", h1: "Calculateur de Taille d'Échantillon (Mémoire & Thèse)", desc: "Estimez la taille minimale d'échantillon (population finie ou infinie) avec marge de perte et export Word APA 7 gratuit." }
  },
  {
    id: "chi2", es: "/herramientas/chi-cuadrado-apa7/",
    pt: { url: "/pt/ferramentas/qui-quadrado-apa7/", title: "Calculadora de Qui-Quadrado e Fisher Online (V de Cramér · APA 7) | BIVEC", h1: "Calculadora de Qui-Quadrado (χ²) e Exato de Fisher", desc: "Calcule Qui-Quadrado, teste exato de Fisher 2×2 e V de Cramér direto no navegador com tabela e redação APA 7 em Word (.docx)." },
    en: { url: "/en/tools/chi-square-apa7-calculator/", title: "Chi-Square & Fisher Exact Calculator (Cramér's V · APA 7 Word) | BIVEC", h1: "Chi-Square (χ²) & Fisher's Exact Calculator", desc: "Compute Pearson chi-square, 2×2 Fisher's exact p-value, and Cramér's V locally in your browser with instant APA 7 Word (.docx) table export." },
    fr: { url: "/fr/outils/test-khi-deux-apa7/", title: "Calculateur Test du Khi-Deux et Fisher en ligne (V de Cramér · APA 7) | BIVEC", h1: "Calculateur Test du Khi-Deux (χ²) & Fisher", desc: "Calculez le Khi-deux d'indépendance, le test exact de Fisher et le V de Cramér localement avec tableau Word APA 7." }
  },
  {
    id: "ttest", es: "/herramientas/t-de-student-apa7/",
    pt: { url: "/pt/ferramentas/teste-t-student-apa7/", title: "Calculadora de Teste t de Student e Welch Online (d de Cohen · APA 7) | BIVEC", h1: "Calculadora de Teste t de Student e Welch", desc: "Compare médias independentes ou pareadas com d de Cohen e tabela APA 7 em Word (.docx), 100 % grátis e local no navegador." },
    en: { url: "/en/tools/student-t-test-apa7/", title: "Student's & Welch's t-Test Calculator (Cohen's d · APA 7 Word) | BIVEC", h1: "Student's & Welch's t-Test Calculator", desc: "Run independent or paired t-tests with Cohen's d effect size locally in your browser and export ready-to-paste APA 7 Word tables." },
    fr: { url: "/fr/outils/test-t-student-apa7/", title: "Calculateur Test t de Student et Welch en ligne (d de Cohen · APA 7) | BIVEC", h1: "Calculateur Test t de Student & Welch", desc: "Comparez deux moyennes (indépendantes ou appariées) avec d de Cohen et tableau Word APA 7 gratuit sans envoi de données." }
  },
  {
    id: "mann_whitney", es: "/herramientas/u-de-mann-whitney-apa7/",
    pt: { url: "/pt/ferramentas/u-mann-whitney-apa7/", title: "Calculadora de Teste U de Mann-Whitney Online (APA 7) | BIVEC", h1: "Calculadora de Teste U de Mann-Whitney", desc: "Calcule U de Mann-Whitney, Z, p-valor, mediana, IIQ e tamanho de efeito r bisserial com exportação Word APA 7." },
    en: { url: "/en/tools/mann-whitney-u-apa7/", title: "Mann-Whitney U Test Calculator (Rank-Biserial r · APA 7 Word) | BIVEC", h1: "Mann-Whitney U Test Calculator", desc: "Non-parametric Mann-Whitney U calculator with medians, IQR, rank-biserial r, and 1-click APA 7 Word (.docx) table download." },
    fr: { url: "/fr/outils/test-u-mann-whitney-apa7/", title: "Calculateur Test U de Mann-Whitney en ligne (APA 7) | BIVEC", h1: "Calculateur Test U de Mann-Whitney", desc: "Test non paramétrique U de Mann-Whitney gratuit avec médianes, EIQ, taille d'effet r et export Word APA 7." }
  },
  {
    id: "rci", es: "/herramientas/calculadora-rci-cambio-clinico/",
    pt: { url: "/pt/ferramentas/indice-mudanca-confiavel-rci/", title: "Calculadora de Índice de Mudança Confiável (RCI · Jacobson-Truax) | BIVEC", h1: "Calculadora de Índice de Mudança Confiável (RCI)", desc: "Avalie se a evolução clínica pré/pós terapia é estatisticamente confiável (Jacobson & Truax, 1991) com relatório APA 7 em Word." },
    en: { url: "/en/tools/reliable-change-index-rci/", title: "Reliable Change Index (RCI) Calculator — Jacobson & Truax (APA 7) | BIVEC", h1: "Reliable Change Index (RCI) Calculator", desc: "Compute Jacobson & Truax (1991) RCI, SE_diff, and clinical recovery status locally in your browser with APA 7 Word export." },
    fr: { url: "/fr/outils/indice-changement-fiable-rci/", title: "Calculateur d'Indice de Changement Fiable (RCI · Jacobson-Truax) | BIVEC", h1: "Calculateur d'Indice de Changement Fiable (RCI)", desc: "Évaluez le changement clinique fiable pré/post thérapie (Jacobson & Truax, 1991) avec export Word APA 7 gratuit." }
  },
  {
    id: "spearman", es: "/herramientas/correlacion-spearman-apa7/",
    pt: { url: "/pt/ferramentas/correlacao-spearman-pearson-apa7/", title: "Calculadora de Correlação de Spearman e Pearson Online (APA 7) | BIVEC", h1: "Calculadora de Correlação de Spearman e Pearson", desc: "Calcule ρ de Spearman, r de Pearson, p-valor e R² localmente do Excel/CSV com tabela Word APA 7 pronta para TCC." }
  },
  {
    id: "kappa", es: "/herramientas/kappa-cohen-fleiss/",
    pt: { url: "/pt/ferramentas/kappa-cohen-fleiss/", title: "Calculadora de Kappa de Cohen e Fleiss Online (Landis & Koch · APA 7) | BIVEC", h1: "Calculadora de Kappa de Cohen e Fleiss", desc: "Avalie concordância entre 2 ou mais avaliadores com Kappa de Cohen e Fleiss, erro padrão, p-valor e tabela Word APA 7." }
  }
];

const generatedUrls = [];
const hreflangMap = []; // { es, pt, en, fr }

// Build 5 PT-BR Test Pages
for (const t of PT_TESTS) {
  const alts = { es: t.esUrl, "pt-BR": t.url, "x-default": t.esUrl };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: t.h1, url: BASE + t.url, inLanguage: "pt-BR", applicationCategory: "HealthApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      { "@type": "FAQPage", mainEntity: t.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "BIVEC Brasil", item: BASE + "/pt/" },
        { "@type": "ListItem", position: 2, name: "Testes Gratuitos", item: BASE + "/pt/avaliacao/" },
        { "@type": "ListItem", position: 3, name: t.h1, item: BASE + t.url }
      ] }
    ]
  };
  const bodyHtml = `
  <nav class="bpt-crumb" aria-label="Breadcrumb"><a href="/pt/">BIVEC Brasil</a><span>›</span><a href="/pt/avaliacao/">Testes Psicológicos</a><span>›</span><span>${esc(t.h1)}</span></nav>
  <section class="bpt-hero">
    <span class="bpt-eyebrow">${esc(t.eyebrow)}</span>
    <h1>${esc(t.h1)}</h1>
    <p class="lead">${esc(t.lead)}</p>
    <div class="bpt-badges">${t.badges.map(b => `<span>${esc(b)}</span>`).join("")}</div>
  </section>
  <div id="bptTestRoot"></div>
  <p class="bpt-satepsi"><strong>Transparência SATEPSI / CFP (Brasil):</strong> instrumento científico de domínio público / uso livre destinado a rastreio, pesquisa acadêmica (TCC), ensino e autoconhecimento. Não substitui testes psicológicos privativos avaliados pelo SATEPSI nem diagnóstico clínico. Em emergência emocional no Brasil, ligue grátis para o <strong>CVV (188)</strong>.</p>
  <section class="bpt-faq" aria-label="Perguntas frequentes">
    <h2 class="bpt-sec-h">Perguntas frequentes</h2>
    ${t.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
  </section>`;
  const scripts = `
  <link rel="stylesheet" href="/shared/bivec-informe.css?v=20261229v367" />
  <script src="/shared/bivec-paywall.js?v=20261229v374" defer></script>
  <script src="/shared/bivec-informe.js?v=${V}" defer></script>
  <script src="/shared/bivec-testes-pt-data.js?v=${V}" defer></script>
  <script src="/shared/bivec-testes-pt.js?v=${V}" defer></script>
  <script>document.addEventListener("DOMContentLoaded",function(){if(window.BivecTestesPT)BivecTestesPT.mount("bptTestRoot","${t.id}");});</script>`;
  writePage(t.url, renderShell({ lang: "pt", htmlLang: "pt-BR", url: t.url, title: t.title, desc: t.desc, active: "tests", alternates: alts, jsonLd, bodyHtml, scripts }));
  generatedUrls.push(t.url);
  hreflangMap.push({ es: t.esUrl, pt: t.url });
}

// Build /pt/avaliacao/ (Brazil Tests Hub)
{
  const url = "/pt/avaliacao/";
  const alts = { es: "/evaluacion/", "pt-BR": url, "x-default": "/evaluacion/" };
  const bodyHtml = `
  <nav class="bpt-crumb" aria-label="Breadcrumb"><a href="/pt/">BIVEC Brasil</a><span>›</span><span>Testes Psicológicos Gratuitos</span></nav>
  <section class="bpt-hero">
    <span class="bpt-eyebrow">Psicometria Aberta · Brasil · 0 PII</span>
    <h1>Testes Psicológicos Gratuitos em Português (Brasil)</h1>
    <p class="lead">Cinco instrumentos universais de domínio público com versões brasileiras citadas, cálculo 100 % local no navegador, exportação CSV (SPSS/Excel) e relatório em PDF grátis ou Word editável com seu logo.</p>
    <div class="bpt-badges"><span>Sem cadastro obrigatório</span><span>LGPD · 0 bytes enviados</span><span>PDF Grátis + Word Pro</span></div>
  </section>
  <div class="bpt-grid">
    ${PT_TESTS.map(t => `<a class="bpt-tile" href="${t.url}"><span class="bpt-eyebrow" style="margin:0">${esc(t.eyebrow)}</span><h3>${esc(t.h1)}</h3><p>${esc(t.lead)}</p><span class="bpt-go">Abrir teste gratuito →</span></a>`).join("")}
  </div>
  <p class="bpt-satepsi"><strong>Transparência SATEPSI / CFP (Brasil):</strong> todos os testes desta página são escalas científicas internacionais de domínio público ou uso livre destinadas a rastreio, pesquisa acadêmica (TCC), ensino e autoconhecimento. Não substituem testes privativos avaliados pelo SATEPSI nem diagnóstico clínico.</p>`;
  writePage(url, renderShell({ lang: "pt", htmlLang: "pt-BR", url, title: "Testes Psicológicos Online Grátis em Português (Brasil) | BIVEC Open Lab", desc: "Aplique grátis PHQ-9, GAD-7, Autoestima de Rosenberg, Burnout CBI-19, Orientação Vocacional Holland e Big Five (IPIP-NEO-120) com relatório PDF/Word e CSV.", active: "tests", alternates: alts, jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Testes Psicológicos Gratuitos em Português", url: BASE + url, inLanguage: "pt-BR" }, bodyHtml }));
  generatedUrls.push(url);
  hreflangMap.push({ es: "/evaluacion/", pt: url });
}

// Build /pt/ (Brazil Full Home Portal)
{
  const url = "/pt/";
  const alts = { es: "/", "pt-BR": "/pt/", en: "/en/", fr: "/fr/", "x-default": "/" };
  const ptCalcs = CALCS.filter(c => c.pt);
  const bodyHtml = `
  <section class="bpt-hero">
    <span class="bpt-eyebrow">BIVEC Open Lab · Edição Brasil (PT-BR)</span>
    <h1>Testes Psicológicos, Calculadoras APA 7 e BIVEC Studio em Português</h1>
    <p class="lead">Plataforma independente de psicometria aberta e bioestatística 100 % local no seu navegador — grátis, sem cadastro obrigatório e sem enviar dados pessoais (LGPD).</p>
    <div class="bpt-actions">
      <a class="bpt-btn pri" href="/pt/avaliacao/">Ver 5 testes gratuitos →</a>
      <a class="bpt-btn teal" href="/pt/ferramentas/">Calculadoras APA 7</a>
      <a class="bpt-btn sec" href="/pt/studio/">Abrir BIVEC Studio</a>
    </div>
  </section>
  <h2 class="bpt-sec-h">1. Testes Psicológicos Gratuitos (PT-BR)</h2>
  <p class="bpt-sec-sub">Versões brasileiras publicadas de domínio público com relatório PDF grátis, Word editável com sua marca e CSV para SPSS/Jamovi.</p>
  <div class="bpt-grid">
    ${PT_TESTS.map(t => `<a class="bpt-tile" href="${t.url}"><h3>${esc(t.h1)}</h3><p>${esc(t.eyebrow)}</p><span class="bpt-go">Aplicar agora →</span></a>`).join("")}
  </div>
  <h2 class="bpt-sec-h">2. Calculadoras Estatísticas APA 7 para TCC e Artigos</h2>
  <p class="bpt-sec-sub">Cole sua planilha do Excel e baixe tabelas prontas em Word (.docx) com paridade matemática frente a R e Python.</p>
  <div class="bpt-grid">
    ${ptCalcs.slice(0, 6).map(c => `<a class="bpt-tile" href="${c.pt.url}"><h3>${esc(c.pt.h1)}</h3><p>${esc(c.pt.desc)}</p><span class="bpt-go">Abrir calculadora →</span></a>`).join("")}
  </div>
  <p><a class="bpt-btn sec" href="/pt/ferramentas/">Ver todas as 10 calculadoras APA 7 em Português →</a></p>
  <h2 class="bpt-sec-h">3. BIVEC Studio 600 DPI e IRaMuTeQ Online</h2>
  <p class="bpt-sec-sub">Gráficos científicos 600 DPI, Tabela 1 clínica, Curva ROC, Kaplan-Meier, IRaMuTeQ Web (sem instalar R) e Limpeza de Questionários Likert.</p>
  <div class="bpt-grid">
    <a class="bpt-tile" href="/pt/studio/"><h3>BIVEC Studio (Hub Completo)</h3><p>BioPlot, Tabela 1, ROC DeLong, Kaplan-Meier, Bland-Altman, Redes Psicométricas e ML.</p><span class="bpt-go">Abrir Studio →</span></a>
    <a class="bpt-tile" href="/pt/ferramentas/iramuteq-online-reinert/"><h3>IRaMuTeQ Online (Método Reinert)</h3><p>Classificação Hierárquica Descendente (CHD) e AFC 2D direto no navegador em português.</p><span class="bpt-go">Abrir IRaMuTeQ Web →</span></a>
    <a class="bpt-tile" href="/pt/limpeza-dados-questionario/"><h3>Limpeza de Questionário Google Forms</h3><p>Converte texto Likert em números e detecta respostas descuidadas antes do SPSS.</p><span class="bpt-go">Limpar planilha →</span></a>
  </div>`;
  writePage(url, renderShell({ lang: "pt", htmlLang: "pt-BR", url, title: "BIVEC Open Lab Brasil | Testes Psicológicos, Calculadoras APA 7 e Studio", desc: "Testes psicológicos gratuitos em português (Big Five, PHQ-9, GAD-7, Rosenberg, Burnout, Holland), calculadoras APA 7 para TCC e BIVEC Studio 100 % local.", active: "home", alternates: alts, jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: "BIVEC Open Lab Brasil", url: BASE + url, inLanguage: "pt-BR" }, bodyHtml }));
  generatedUrls.push(url);
  hreflangMap.push({ es: "/", pt: "/pt/", en: "/en/", fr: "/fr/" });
}

// =====================================================================
// 3. CALCULATOR PAGES + CATALOGS FOR PT-BR (10), EN (8), FR (8)
// =====================================================================
const LANG_META = {
  pt: { htmlLang: "pt-BR", hubUrl: "/pt/ferramentas/", homeUrl: "/pt/", homeLbl: "BIVEC Brasil", hubLbl: "Calculadoras APA 7", eyebrow: "Calculadora APA 7 · 100 % Local · Word .docx", studioUrl: "/pt/studio/", studioLbl: "BIVEC Studio (600 DPI e IRaMuTeQ)", badges: ["100 % local (0 bytes enviados)", "Paridade R / Python", "Tabela Word (.docx) APA 7", "Grátis · Sem cadastro"] },
  en: { htmlLang: "en",    hubUrl: "/en/tools/",       homeUrl: "/en/", homeLbl: "BIVEC Open Lab", hubLbl: "APA 7 Calculators", eyebrow: "APA 7 Calculator · 100% Browser-Local · Word .docx", studioUrl: "/en/studio/", studioLbl: "BIVEC Studio (600 DPI & IRaMuTeQ)", badges: ["100% local (0 bytes uploaded)", "Exact R / Python parity", "APA 7 Word (.docx) table", "Free · No account"] },
  fr: { htmlLang: "fr",    hubUrl: "/fr/outils/",      homeUrl: "/fr/", homeLbl: "BIVEC Français", hubLbl: "Calculatrices APA 7", eyebrow: "Calculatrice APA 7 · 100 % Locale · Word .docx", studioUrl: "/fr/studio/", studioLbl: "BIVEC Studio (600 DPI & IRaMuTeQ)", badges: ["100 % local (0 octet envoyé)", "Parité R / Python", "Tableau Word (.docx) APA 7", "Gratuit · Sans compte"] }
};

for (const c of CALCS) {
  const alts = { es: c.es, "x-default": c.es };
  if (c.pt) alts["pt-BR"] = c.pt.url;
  if (c.en) alts.en = c.en.url;
  if (c.fr) alts.fr = c.fr.url;
  hreflangMap.push({ es: c.es, pt: c.pt?.url, en: c.en?.url, fr: c.fr?.url });

  for (const lang of ["pt", "en", "fr"]) {
    const spec = c[lang];
    if (!spec) continue;
    const M = LANG_META[lang];
    const siblings = CALCS.filter(x => x[lang] && x.id !== c.id).slice(0, 4);
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "SoftwareApplication", name: spec.h1, url: BASE + spec.url, inLanguage: M.htmlLang, applicationCategory: "EducationalApplication", operatingSystem: "Web", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: M.homeLbl, item: BASE + M.homeUrl },
          { "@type": "ListItem", position: 2, name: M.hubLbl, item: BASE + M.hubUrl },
          { "@type": "ListItem", position: 3, name: spec.h1, item: BASE + spec.url }
        ] }
      ]
    };
    const relTitle = lang === "pt" ? "Outras calculadoras APA 7" : lang === "fr" ? "Autres calculatrices APA 7" : "More APA 7 calculators";
    const bodyHtml = `
    <nav class="bpt-crumb" aria-label="Breadcrumb"><a href="${M.homeUrl}">${esc(M.homeLbl)}</a><span>›</span><a href="${M.hubUrl}">${esc(M.hubLbl)}</a><span>›</span><span>${esc(spec.h1)}</span></nav>
    <section class="bpt-hero">
      <span class="bpt-eyebrow">${esc(M.eyebrow)}</span>
      <h1>${esc(spec.h1)}</h1>
      <p class="lead">${esc(spec.desc)}</p>
      <div class="bpt-badges">${M.badges.map(b => `<span>${esc(b)}</span>`).join("")}</div>
    </section>
    <div id="bptCalcRoot"></div>
    <h2 class="bpt-sec-h">${esc(relTitle)}</h2>
    <div class="bpt-grid">
      ${siblings.map(s => `<a class="bpt-tile" href="${s[lang].url}"><h3>${esc(s[lang].h1)}</h3><p>${esc(s[lang].desc)}</p><span class="bpt-go">→</span></a>`).join("")}
    </div>`;
    const scripts = `
    <script src="/shared/bivec-stats-core.js?v=20261227v293" defer></script>
    <script src="/shared/bivec-docx-apa7.js?v=20261227v293" defer></script>
    <script src="/shared/bivec-calc-i18n.js?v=${V_NEW}" defer></script>
    <script>document.addEventListener("DOMContentLoaded",function(){if(window.BivecCalcI18n)BivecCalcI18n.mount("bptCalcRoot","${c.id}","${lang}");});</script>`;
    writePage(spec.url, renderShell({ lang, htmlLang: M.htmlLang, url: spec.url, title: spec.title, desc: spec.desc, active: "calcs", alternates: alts, jsonLd, bodyHtml, scripts, workbench: true }));
    generatedUrls.push(spec.url);
  }
}

// Build Calculator Catalogs (/pt/ferramentas/, /en/tools/, /fr/outils/) + /fr/ Home
const HUB_SPECS = [
  {
    lang: "pt", url: "/pt/ferramentas/", title: "Calculadoras Estatísticas APA 7 Online Grátis (TCC e Artigos) | BIVEC Brasil",
    h1: "Calculadoras Estatísticas APA 7 em Português",
    desc: "10 calculadoras estatísticas gratuitas com exportação de tabela Word (.docx) APA 7: Alfa de Cronbach, Ômega, V de Aiken, Shapiro-Wilk, Tamanho Amostral, Qui-Quadrado, Teste t, Mann-Whitney, Spearman, RCI e Kappa.",
    studioCards: [
      ["/pt/ferramentas/tabela-1-clinica/", "Tabela 1 Clínica"],
      ["/pt/ferramentas/bioplot-graficos-cientificos/", "BioPlot 600 DPI"],
      ["/pt/ferramentas/iramuteq-online-reinert/", "IRaMuTeQ Online"],
      ["/pt/ferramentas/psicometria-redes/", "Psicometria de Redes"]
    ]
  },
  {
    lang: "en", url: "/en/tools/", title: "Free APA 7 Statistical Calculators (Browser-Local Word .docx) | BIVEC Open Lab",
    h1: "Free APA 7 Statistical Calculators",
    desc: "Browser-local psychometric and biostatistical calculators with instant APA 7 Word (.docx) tables: Cronbach's Alpha & Omega, Aiken's V, Shapiro-Wilk, Sample Size, Chi-Square, Student's t, Mann-Whitney U, and Clinical RCI.",
    studioCards: [
      ["/en/tools/table-1-generator/", "Table 1 Generator"],
      ["/en/tools/bioplot-scientific-graphs/", "BioPlot 600 DPI"],
      ["/en/tools/iramuteq-reinert-web/", "IRaMuTeQ Web"],
      ["/en/tools/psychometric-network-analysis/", "Psychometric Networks"]
    ]
  },
  {
    lang: "fr", url: "/fr/outils/", title: "Calculatrices Statistiques APA 7 Gratuites en ligne (Word .docx) | BIVEC Français",
    h1: "Calculatrices Statistiques APA 7 en Français",
    desc: "Calculatrices psychométriques et biostatistiques 100 % locales avec tableaux Word (.docx) APA 7 : Alpha de Cronbach & Oméga, V d'Aiken, Shapiro-Wilk, Taille d'échantillon, Khi-deux, Test t, Mann-Whitney et RCI.",
    studioCards: [
      ["/fr/outils/generateur-tableau-1/", "Tableau 1 Clinique"],
      ["/fr/outils/bioplot-graphiques-scientifiques/", "BioPlot 600 DPI"],
      ["/fr/outils/iramuteq-en-ligne-reinert/", "IRaMuTeQ en ligne"],
      ["/fr/outils/psychometrie-reseaux/", "Analyse de réseaux"]
    ]
  }
];

const HUB_ALTS = { es: "/herramientas/", "pt-BR": "/pt/ferramentas/", en: "/en/tools/", fr: "/fr/outils/", "x-default": "/herramientas/" };
hreflangMap.push({ es: "/herramientas/", pt: "/pt/ferramentas/", en: "/en/tools/", fr: "/fr/outils/" });

for (const h of HUB_SPECS) {
  const M = LANG_META[h.lang];
  const list = CALCS.filter(c => c[h.lang]);
  const stHeading = h.lang === "pt" ? "Módulos Avançados do BIVEC Studio" : h.lang === "fr" ? "Modules avancés BIVEC Studio" : "Advanced BIVEC Studio Modules";
  const bodyHtml = `
  <nav class="bpt-crumb" aria-label="Breadcrumb"><a href="${M.homeUrl}">${esc(M.homeLbl)}</a><span>›</span><span>${esc(M.hubLbl)}</span></nav>
  <section class="bpt-hero">
    <span class="bpt-eyebrow">${esc(M.eyebrow)}</span>
    <h1>${esc(h.h1)}</h1>
    <p class="lead">${esc(h.desc)}</p>
    <div class="bpt-badges">${M.badges.map(b => `<span>${esc(b)}</span>`).join("")}</div>
  </section>
  <div class="bpt-grid">
    ${list.map(c => `<a class="bpt-tile" href="${c[h.lang].url}"><h3>${esc(c[h.lang].h1)}</h3><p>${esc(c[h.lang].desc)}</p><span class="bpt-go">→</span></a>`).join("")}
  </div>
  <h2 class="bpt-sec-h">${esc(stHeading)}</h2>
  <div class="bpt-grid">
    ${h.studioCards.map(([u, l]) => `<a class="bpt-tile" href="${u}"><h3>${esc(l)}</h3><span class="bpt-go">${esc(M.studioLbl)} →</span></a>`).join("")}
  </div>`;
  writePage(h.url, renderShell({ lang: h.lang, htmlLang: M.htmlLang, url: h.url, title: h.title, desc: h.desc, active: "calcs", alternates: HUB_ALTS, jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: h.h1, url: BASE + h.url, inLanguage: M.htmlLang }, bodyHtml }));
  generatedUrls.push(h.url);
}

// Build /fr/ Home Portal (Isolated: Studio + Calculators + IRaMuTeQ — ZERO Spanish Tests/Account)
{
  const url = "/fr/";
  const alts = { es: "/", "pt-BR": "/pt/", en: "/en/", fr: "/fr/", "x-default": "/" };
  const frCalcs = CALCS.filter(c => c.fr);
  const bodyHtml = `
  <section class="bpt-hero">
    <span class="bpt-eyebrow">BIVEC Open Lab · Édition Française</span>
    <h1>Biostatistique, IRaMuTeQ en ligne et Calculatrices APA 7 — 100 % local</h1>
    <p class="lead">Outils scientifiques gratuits exécutés localement dans votre navigateur (0 octet envoyé, conforme RGPD) : analyse textuelle Reinert/IRaMuTeQ sans installer R, graphiques 600 DPI et tableaux Word APA 7.</p>
    <div class="bpt-actions">
      <a class="bpt-btn pri" href="/fr/studio/">Ouvrir BIVEC Studio →</a>
      <a class="bpt-btn teal" href="/fr/outils/">8 Calculatrices APA 7</a>
      <a class="bpt-btn sec" href="/fr/outils/iramuteq-en-ligne-reinert/">IRaMuTeQ en ligne</a>
    </div>
  </section>
  <h2 class="bpt-sec-h">1. BIVEC Studio (600 DPI &amp; IRaMuTeQ Web)</h2>
  <div class="bpt-grid">
    <a class="bpt-tile" href="/fr/outils/iramuteq-en-ligne-reinert/"><h3>IRaMuTeQ en ligne (Méthode Reinert)</h3><p>Classification Hiérarchique Descendante (CHD) et AFC 2D directement dans le navigateur sans erreur R.</p><span class="bpt-go">Ouvrir →</span></a>
    <a class="bpt-tile" href="/fr/outils/generateur-tableau-1/"><h3>Générateur Tableau 1 Clinique</h3><p>Tableau descriptif baseline avec p-valeurs et SMD prêt pour Word (.docx).</p><span class="bpt-go">Ouvrir →</span></a>
    <a class="bpt-tile" href="/fr/outils/bioplot-graphiques-scientifiques/"><h3>BioPlot 600 DPI</h3><p>Graphiques de publication sans code avec export TIFF/PNG 600 DPI et SVG.</p><span class="bpt-go">Ouvrir →</span></a>
    <a class="bpt-tile" href="/fr/outils/psychometrie-reseaux/"><h3>Psychométrie de Réseaux (EBICglasso)</h3><p>Modèles de réseaux psychométriques et indices de centralité en un clic.</p><span class="bpt-go">Ouvrir →</span></a>
  </div>
  <h2 class="bpt-sec-h">2. Calculatrices Statistiques APA 7 (Word .docx)</h2>
  <div class="bpt-grid">
    ${frCalcs.map(c => `<a class="bpt-tile" href="${c.fr.url}"><h3>${esc(c.fr.h1)}</h3><p>${esc(c.fr.desc)}</p><span class="bpt-go">Ouvrir →</span></a>`).join("")}
  </div>`;
  writePage(url, renderShell({ lang: "fr", htmlLang: "fr", url, title: "BIVEC Open Lab Français | IRaMuTeQ en ligne, BIVEC Studio et Calculatrices APA 7", desc: "Outils gratuits 100 % locaux dans le navigateur : IRaMuTeQ en ligne sans R, BIVEC Studio 600 DPI et calculatrices statistiques APA 7 avec export Word .docx.", active: "home", alternates: alts, jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: "BIVEC Open Lab Français", url: BASE + url, inLanguage: "fr" }, bodyHtml }));
  generatedUrls.push(url);
}

fs.writeFileSync(path.join(ROOT, "tests/i18n_manifest_v372.json"), JSON.stringify({ version: V, count: generatedUrls.length, urls: generatedUrls, hreflangMap }, null, 2));
console.log(`GENERATED ${generatedUrls.length} i18n pages cleanly.`);

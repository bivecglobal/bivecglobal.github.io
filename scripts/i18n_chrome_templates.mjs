/**
 * Canonical BIVEC Open Lab header, Studio 2-column dropdown, mobile drawer,
 * backdrop, and bottom dock templates for PT-BR, EN, FR, and DE (v374).
 * Single source of truth shared by build_i18n_expansion.mjs and unify_all_i18n_chrome_v374.mjs.
 */
export const LOGO_SVG = `<svg class="bvc-mark" viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#142B47"/><path d="M10.2 6.8H17.3C20.2 6.8 22.0 8.3 22.0 10.6C22.0 12.2 21.0 13.4 19.4 13.9C21.5 14.5 22.7 15.9 22.7 18.0C22.7 20.6 20.6 22.3 17.5 22.3H10.2V6.8ZM13.8 12.9H16.9C18.0 12.9 18.7 12.2 18.7 11.1C18.7 10.1 18.0 9.5 16.9 9.5H13.8V12.9ZM13.8 19.6H17.2C18.5 19.6 19.2 18.9 19.2 17.6C19.2 16.4 18.5 15.7 17.2 15.7H13.8V19.6Z" fill="#FAF9F6"/><rect x="8.2" y="25.2" width="15.6" height="2.4" rx="1.2" fill="#14B8A6"/></svg>`;

const CHEV_SM = `<svg class="bvc-chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
const CHEV_MD = `<svg class="bvc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
const SEARCH_ICO = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const THEME_SVGS = `<svg class="t-luna" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg><svg class="t-sol" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>`;

const ICO = {
  tests: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/></svg>`,
  studio: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/></svg>`,
  calcs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>`,
  cleaner: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M7 12h10M10 18h4"/></svg>`,
  data: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  text: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h14"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`
};

const CONFIG = {
  pt: {
    brandHref: "/pt/",
    brandAria: "BIVEC Open Lab Brasil",
    brandSub: "Brasil",
    studioBrandSub: "Studio",
    navAria: "Navegação principal",
    mobNavAria: "Navegação móvel",
    dockAria: "Navegação principal do celular",
    searchAria: "Buscar ferramenta ou dúvida — Ctrl K",
    themeAria: "Alternar entre modo claro e escuro",
    menuAria: "Abrir menu",
    menuLbl: "Menu",
    ddAria: "Módulos do BIVEC Studio",
    col1Lbl: "Gráficos e tabelas",
    col1: [
      ["/pt/ferramentas/tabela-1-clinica/", "Tabela 1", "Descreva sua amostra"],
      ["/pt/ferramentas/bioplot-graficos-cientificos/", "BioPlot", "Compare grupos em um gráfico"],
      ["/pt/ferramentas/curva-roc-delong/", "Curva ROC", "Quão preciso é um teste?"],
      ["/pt/ferramentas/curva-kaplan-meier/", "Kaplan-Meier", "Tempo até um evento"],
      ["/pt/ferramentas/grafico-bland-altman/", "Bland-Altman", "Dois métodos concordam?"]
    ],
    col2Lbl: "Texto e modelos",
    col2: [
      ["/pt/ferramentas/iramuteq-online-reinert/", "IRaMuTeQ Online", "Entrevistas e texto livre"],
      ["/pt/ferramentas/machine-learning-redes-neurais/", "Machine learning", "Treine modelos preditivos"],
      ["/pt/ferramentas/psicometria-redes/", "Análise de redes", "Como os sintomas se conectam"]
    ],
    hubCta: ["/pt/studio/", "Abrir BIVEC Studio →"],
    links: [
      { key: "tests", href: "/pt/avaliacao/", label: "Testes", mobLabel: "Testes Psicológicos (5)" },
      { key: "calcs", href: "/pt/ferramentas/", label: "Calculadoras", mobLabel: "Calculadoras APA 7 (10)" },
      { key: "cleaner", href: "/pt/limpeza-dados-questionario/", label: "Limpeza", mobLabel: "Limpeza de Questionário" },
      { key: "es", href: "/", label: "Español", mobLabel: "Español" }
    ],
    mobPrefix: [{ key: "home", href: "/pt/", mobLabel: "Início (Brasil)" }],
    dock: [
      { key: "tests", href: "/pt/avaliacao/", icon: "tests", label: "Testes" },
      { key: "studio", href: "/pt/studio/", icon: "studio", label: "Studio" },
      { key: "calcs", href: "/pt/ferramentas/", icon: "calcs", label: "Calc." },
      { key: "home", href: "/pt/", icon: "home", label: "Início" }
    ]
  },
  en: {
    brandHref: "/en/",
    brandAria: "BIVEC Open Lab — English home",
    brandSub: "Open Lab",
    studioBrandSub: "Studio",
    navAria: "Main navigation",
    mobNavAria: "Mobile navigation",
    dockAria: "Mobile main navigation",
    searchAria: "Search tool or calculator — Ctrl K",
    themeAria: "Switch between light and dark mode",
    menuAria: "Open menu",
    menuLbl: "Menu",
    ddAria: "BIVEC Studio modules",
    col1Lbl: "Charts and tables",
    col1: [
      ["/en/tools/table-1-generator/", "Table 1", "Describe your sample"],
      ["/en/tools/bioplot-scientific-graphs/", "BioPlot", "Compare groups in a chart"],
      ["/en/tools/roc-curve-delong/", "ROC curve", "How accurate is a test?"],
      ["/en/tools/kaplan-meier-survival/", "Kaplan-Meier", "Time until an event"],
      ["/en/tools/bland-altman-plot/", "Bland-Altman", "Do two methods agree?"]
    ],
    col2Lbl: "Text and models",
    col2: [
      ["/en/tools/iramuteq-reinert-web/", "IRaMuTeQ Web", "Interviews and open text"],
      ["/en/tools/machine-learning-neural-network-builder/", "Machine learning", "Train predictive models"],
      ["/en/tools/psychometric-network-analysis/", "Network analysis", "How symptoms connect"]
    ],
    hubCta: ["/en/studio/", "Open BIVEC Studio Hub →"],
    links: [
      { key: "calcs", href: "/en/tools/", label: "Calculators", mobLabel: "APA 7 Calculators (8)" },
      { key: "cleaner", href: "/en/survey-data-cleaner/", label: "Survey cleaner", mobLabel: "Survey Data Cleaner" },
      { key: "datasets", href: "/en/datasets/", label: "Datasets", mobLabel: "Open Datasets" },
      { key: "api", href: "/developers/#planes-api", label: "API", mobLabel: "REST API & MCP" },
      { key: "es", href: "/", label: "Español", mobLabel: "Español" }
    ],
    mobPrefix: [{ key: "home", href: "/en/", mobLabel: "Home (EN)" }],
    dock: [
      { key: "studio", href: "/en/studio/", icon: "studio", label: "Studio" },
      { key: "calcs", href: "/en/tools/", icon: "calcs", label: "Calc." },
      { key: "cleaner", href: "/en/survey-data-cleaner/", icon: "cleaner", label: "Cleaner" },
      { key: "datasets", href: "/en/datasets/", icon: "data", label: "Datasets" }
    ]
  },
  fr: {
    brandHref: "/fr/",
    brandAria: "BIVEC Open Lab Français",
    brandSub: "Français",
    studioBrandSub: "Studio",
    navAria: "Navigation principale",
    mobNavAria: "Navigation mobile",
    dockAria: "Navigation principale mobile",
    searchAria: "Rechercher un outil ou une question — Ctrl K",
    themeAria: "Basculer entre mode clair et sombre",
    menuAria: "Ouvrir le menu",
    menuLbl: "Menu",
    ddAria: "Modules BIVEC Studio",
    col1Lbl: "Graphiques et tableaux",
    col1: [
      ["/fr/outils/generateur-tableau-1/", "Tableau 1", "Décrire votre échantillon"],
      ["/fr/outils/bioplot-graphiques-scientifiques/", "BioPlot", "Comparer des groupes"],
      ["/fr/outils/courbe-roc-delong/", "Courbe ROC", "Un test est-il précis ?"],
      ["/fr/outils/courbe-kaplan-meier/", "Kaplan-Meier", "Temps avant un événement"],
      ["/fr/outils/graphique-bland-altman/", "Bland-Altman", "Deux méthodes concordent-elles ?"]
    ],
    col2Lbl: "Texte et modèles",
    col2: [
      ["/fr/outils/iramuteq-en-ligne-reinert/", "IRaMuTeQ en ligne", "Entretiens et texte libre"],
      ["/fr/outils/machine-learning-reseaux-neurones/", "Machine learning", "Entraîner des modèles"],
      ["/fr/outils/psychometrie-reseaux/", "Analyse de réseaux", "Comment les symptômes se relient"]
    ],
    hubCta: ["/fr/studio/", "Ouvrir BIVEC Studio →"],
    links: [
      { key: "calcs", href: "/fr/outils/", label: "Calculatrices", mobLabel: "Calculatrices APA 7 (8)" },
      { key: "guide", href: "/fr/guides/iramuteq-erreur-r-none1-mac-alternative-en-ligne/", label: "Guide IRaMuTeQ", mobLabel: "Guide IRaMuTeQ" },
      { key: "home", href: "/fr/", label: "Accueil", mobLabel: "Accueil (FR)" },
      { key: "es", href: "/", label: "Español", mobLabel: "Español" }
    ],
    mobPrefix: [],
    dock: [
      { key: "studio", href: "/fr/studio/", icon: "studio", label: "Studio" },
      { key: "calcs", href: "/fr/outils/", icon: "calcs", label: "Calc." },
      { key: "iramuteq", href: "/fr/outils/iramuteq-en-ligne-reinert/", icon: "text", label: "IRaMuTeQ" },
      { key: "home", href: "/fr/", icon: "home", label: "Accueil" }
    ]
  },
  de: {
    brandHref: "/de/studio/",
    brandAria: "BIVEC Studio auf Deutsch",
    brandSub: "Studio",
    studioBrandSub: "Studio",
    navAria: "Hauptnavigation",
    mobNavAria: "Mobile Navigation",
    dockAria: "Mobile Hauptnavigation",
    searchAria: "Tool oder Frage suchen — Ctrl K",
    themeAria: "Zwischen hellem und dunklem Modus wechseln",
    menuAria: "Menü öffnen",
    menuLbl: "Menü",
    ddAria: "BIVEC Studio-Module",
    col1Lbl: "Diagramme und Tabellen",
    col1: [
      ["/de/tools/tabelle-1-generator/", "Tabelle 1", "Stichprobe beschreiben"],
      ["/de/tools/bioplot-wissenschaftliche-grafiken/", "BioPlot", "Gruppen vergleichen"],
      ["/de/tools/roc-kurve-delong/", "ROC-Kurve", "Wie genau ist ein Test?"],
      ["/de/tools/kaplan-meier-kurve/", "Kaplan-Meier", "Zeit bis zu einem Ereignis"],
      ["/de/tools/bland-altman-diagramm/", "Bland-Altman", "Stimmen zwei Methoden überein?"]
    ],
    col2Lbl: "Modelle",
    col2: [
      ["/de/tools/machine-learning-neuronale-netze/", "Machine Learning", "Modelle trainieren"],
      ["/de/tools/psychometrische-netzwerkanalyse/", "Netzwerkanalyse", "Wie Symptome zusammenhängen"]
    ],
    hubCta: ["/de/studio/", "BIVEC Studio öffnen →"],
    links: [
      { key: "es", href: "/", label: "Español", mobLabel: "Español" }
    ],
    mobPrefix: [],
    dock: [
      { key: "studio", href: "/de/studio/", icon: "studio", label: "Studio" },
      { key: "search", button: true, icon: "search", label: "Suche" }
    ]
  }
};

export function renderI18nChrome(lang, active, opts = {}) {
  const c = CONFIG[lang];
  if (!c) throw new Error(`Unsupported chrome lang: ${lang}`);
  const isStudio = opts.isStudio || active === "studio";
  const brandHref = isStudio && lang !== "de" ? `/${lang}/studio/` : c.brandHref;
  const brandSub = isStudio ? c.studioBrandSub : c.brandSub;
  const brandAria = isStudio && lang !== "de" ? `BIVEC Studio (${lang.toUpperCase()})` : c.brandAria;

  const ddCol = (items, extra = "") => items.map(([h, t, s]) =>
    `<a class="bvc-dd-a" href="${h}"><strong>${t}</strong><span>${s}</span></a>`
  ).join("") + extra;

  const studioDd = `<div class="bvc-nav-item" data-dd="studio">
        <button type="button" class="bvc-nav-trigger${active === "studio" ? " is-active" : ""}" aria-expanded="false" aria-controls="bvcDdStudio">Studio ${CHEV_SM}</button>
        <div id="bvcDdStudio" class="bvc-dd bvc-dd-wide" role="region" aria-label="${c.ddAria}">
          <div class="bvc-dd-col">
            <div class="bvc-dd-label">${c.col1Lbl}</div>
            ${ddCol(c.col1)}
          </div>
          <div class="bvc-dd-col">
            <div class="bvc-dd-label">${c.col2Lbl}</div>
            ${ddCol(c.col2, `<a class="bvc-dd-a bvc-dd-todo" href="${c.hubCta[0]}"><strong>${c.hubCta[1]}</strong></a>`)}
          </div>
        </div>
      </div>`;

  const navLinks = c.links.map(l => {
    const cur = active === l.key ? ` aria-current="page"` : "";
    return `<a class="bvc-nav-link"${cur} href="${l.href}">${l.label}</a>`;
  }).join("\n      ");

  const mobStudioLinks = (items) => items.map(([h, t]) => `<a class="bvc-mob-a" href="${h}">${t}</a>`).join("");
  const mobAcc = `<details class="bvc-mob-acc"><summary>Studio ${CHEV_MD}</summary><div class="bvc-mob-acc-body"><div class="bvc-dd-label">${c.col1Lbl}</div>${mobStudioLinks(c.col1)}<div class="bvc-dd-label">${c.col2Lbl}</div>${mobStudioLinks(c.col2)}<a class="bvc-mob-a bvc-dd-todo" href="${c.hubCta[0]}">${c.hubCta[1]}</a></div></details>`;
  const mobPrefixHtml = c.mobPrefix.map(l => `<a class="bvc-mob-a" href="${l.href}">${l.mobLabel}</a>`).join("");
  const mobLinksHtml = c.links.map(l => `<a class="bvc-mob-a" href="${l.href}">${l.mobLabel}</a>`).join("");

  const headerHtml = `<header id="siteHeader" class="bvc-hdr">
  <div class="bvc-hdr-in">
    <a class="bvc-brand" href="${brandHref}" aria-label="${brandAria}">${LOGO_SVG}<span class="bvc-brand-p">BIVEC <span class="bvc-brand-a">${brandSub}</span></span></a>
    <nav class="bvc-nav" aria-label="${c.navAria}">
      ${studioDd}
      ${navLinks}
    </nav>
    <div class="bvc-actions">
      <button id="bvcCmdkTrigger" type="button" class="bvc-cmdk-trigger" aria-label="${c.searchAria}" title="${c.searchAria}">${SEARCH_ICO}<kbd class="bvc-cmdk-kbd" aria-hidden="true">Ctrl K</kbd></button>
      <button type="button" class="bvc-tema" data-bvc-tema aria-label="${c.themeAria}" title="${c.themeAria}">${THEME_SVGS}</button>
      <button type="button" id="mobMenuBtn" class="bvc-menu-btn" aria-label="${c.menuAria}" aria-expanded="false" aria-controls="bvcMobDrawer">
        <span class="bvc-menu-lines" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </div>
</header>
<div id="bvcMobDrawer" class="bvc-mob-drw" hidden>
  <nav class="bvc-mob-list" aria-label="${c.mobNavAria}">${mobPrefixHtml}${mobAcc}${mobLinksHtml}</nav>
</div>
<div id="bvcMobBackdrop" class="bvc-mob-bg" hidden></div>`;

  const dockItems = c.dock.map(d => {
    if (d.button) {
      return `<button type="button" data-busca>${ICO[d.icon]}<span>${d.label}</span></button>`;
    }
    const cur = active === d.key || (d.key === "iramuteq" && opts.isIramuteq) ? ` aria-current="page"` : "";
    return `<a href="${d.href}"${cur}>${ICO[d.icon]}<span>${d.label}</span></a>`;
  }).join("");

  const dockHtml = `<nav class="bvm-tabs no-print" aria-label="${c.dockAria}">${dockItems}<span data-slot5 style="display:contents"><button type="button" data-menu aria-label="${c.menuLbl}">${ICO.menu}<span>${c.menuLbl}</span></button></span></nav>`;

  return { headerHtml, dockHtml, combined: `${headerHtml}\n${dockHtml}` };
}

/* BIVEC Open Lab · Única fuente de verdad para idioma activo y rutas canónicas (Browser + Node).
   REGLA ABSOLUTA: la URL manda siempre. Prohibido redirigir por navigator.language o localStorage. */
(function (global) {
  "use strict";
  var LANGS = ["es", "pt", "en", "fr"];

  function getLang(pathname, htmlLang) {
    var p = pathname != null
      ? String(pathname)
      : (typeof location !== "undefined" && location.pathname ? location.pathname : "/");
    var m = p.match(/^\/(en|pt|fr)(?:\/|$)/);
    if (m) return m[1];
    var h = (htmlLang != null
      ? String(htmlLang)
      : (typeof document !== "undefined" && document.documentElement ? document.documentElement.lang : "")
    ).slice(0, 2).toLowerCase();
    return LANGS.indexOf(h) >= 0 ? h : "es";
  }

  var ROUTES = {
    home:         { es: "/",                             pt: "/pt/",                                    en: "/en/",                                    fr: "/fr/" },
    studio:       { es: "/studio/",                      pt: "/pt/studio/",                             en: "/en/studio/",                             fr: "/fr/studio/" },
    calcs:        { es: "/herramientas/",                pt: "/pt/ferramentas/",                        en: "/en/tools/",                              fr: "/fr/outils/" },
    tests:        { es: "/evaluacion/",                  pt: "/pt/avaliacao/",                          en: "/en/tests/",                              fr: "/fr/tests/" },
    cleaner:      { es: "/herramientas/limpiar-encuestas-excel/", pt: "/pt/limpeza-dados-questionario/", en: "/en/survey-data-cleaner/",               fr: "/fr/nettoyer-enquete-excel/" },
    datasets:     { es: null,                            pt: "/pt/dados-abertos/",                      en: "/en/datasets/",                           fr: "/fr/donnees-ouvertes/" },
    account:      { es: "/app/",                         pt: "/pt/conta/",                              en: "/en/account/",                            fr: "/fr/compte/" },
    forgot:       { es: "/app/#forgot",                  pt: "/pt/conta/#forgot",                       en: "/en/account/#forgot",                     fr: "/fr/compte/#forgot" },
    pricing:      { es: "/instituciones/#planes",        pt: "/pt/planos/",                             en: "/en/plans/",                              fr: "/fr/tarifs/" },
    plansBase:    { es: "/instituciones/",               pt: "/pt/planos/",                             en: "/en/plans/",                              fr: "/fr/tarifs/" },
    volunteer:    { es: "/voluntariado/",                pt: "/pt/voluntariado/",                       en: "/en/volunteering/",                       fr: "/fr/benevolat/" },
    crisisChat:   { es: "/segunda-mirada/",              pt: "/pt/voluntariado/apoio-em-crise/",        en: "/en/volunteering/crisis-chat/",           fr: "/fr/benevolat/soutien-en-crise/" },
    privacy:      { es: "/privacidad/",                  pt: "/pt/privacidade/",                        en: "/en/privacy/",                            fr: "/fr/confidentialite/" },
    terms:        { es: "/terminos/",                    pt: "/pt/termos/",                             en: "/en/terms/",                              fr: "/fr/conditions/" },
    about:        { es: "/nosotros/",                    pt: "/pt/sobre/",                              en: "/en/about/",                              fr: "/fr/a-propos/" },
    verify:       { es: "/v/",                           pt: "/pt/verificar/",                          en: "/en/verify/",                             fr: "/fr/verifier/" },
    api:          { es: "/developers/",                  pt: "/pt/api/",                                en: "/en/api/",                                fr: "/fr/api/" },
    hypTest:      { es: "/herramientas/contraste-hipotesis-apa7/", pt: "/pt/ferramentas/qual-teste-estatistico-usar/", en: "/en/tools/which-statistical-test-selector/", fr: "/fr/outils/quel-test-statistique-choisir/" },
    shapiro:      { es: "/herramientas/prueba-normalidad-shapiro-wilk/", pt: "/pt/ferramentas/teste-normalidade-shapiro-wilk/", en: "/en/tools/shapiro-wilk-normality-test/", fr: "/fr/outils/test-normalite-shapiro-wilk/" },
    table1:       { es: "/herramientas/tabla-1-clinica/",            pt: "/pt/ferramentas/tabela-1-clinica/",              en: "/en/tools/table-1-generator/",                   fr: "/fr/outils/generateur-tableau-1/" },
    bioplot:      { es: "/herramientas/bioplot-graficas-cientificas/", pt: "/pt/ferramentas/bioplot-graficos-cientificos/", en: "/en/tools/bioplot-scientific-graphs/",          fr: "/fr/outils/bioplot-graphiques-scientifiques/" },
    roc:          { es: "/herramientas/curva-roc-delong/",           pt: "/pt/ferramentas/curva-roc-delong/",              en: "/en/tools/roc-curve-delong/",                    fr: "/fr/outils/courbe-roc-delong/" },
    km:           { es: "/herramientas/curva-kaplan-meier/",         pt: "/pt/ferramentas/curva-kaplan-meier/",            en: "/en/tools/kaplan-meier-survival/",               fr: "/fr/outils/courbe-kaplan-meier/" },
    bland_altman: { es: "/herramientas/grafico-bland-altman/",       pt: "/pt/ferramentas/grafico-bland-altman/",          en: "/en/tools/bland-altman-plot/",                   fr: "/fr/outils/graphique-bland-altman/" },
    iramuteq:     { es: "/herramientas/iramuteq-web-reinert/",       pt: "/pt/ferramentas/iramuteq-online-reinert/",       en: "/en/tools/iramuteq-reinert-web/",                fr: "/fr/outils/iramuteq-en-ligne-reinert/" },
    ml:           { es: "/herramientas/machine-learning-redes-neuronales/", pt: "/pt/ferramentas/machine-learning-redes-neurais/", en: "/en/tools/machine-learning-neural-network-builder/", fr: "/fr/outils/machine-learning-reseaux-neurones/" },
    psychNet:     { es: "/herramientas/psicometria-redes/",          pt: "/pt/ferramentas/psicometria-redes/",             en: "/en/tools/psychometric-network-analysis/",       fr: "/fr/outils/psychometrie-reseaux/" }
  };

  function route(key, lang, opts) {
    var L = lang || getLang();
    var entry = ROUTES[key];
    if (!entry) return null;
    if (entry[L]) return entry[L];
    return (opts && opts.allowEsFallback) ? (entry.es || null) : null;
  }

  var DOCK = {
    es: [
      { key: "tests", route: "tests", icon: "tests", label: "Tests" },
      { key: "studio", route: "studio", icon: "studio", label: "Studio" },
      { key: "calcs", route: "calcs", icon: "calc", label: "Calc." }
    ],
    pt: [
      { key: "tests", route: "tests", icon: "tests", label: "Testes" },
      { key: "studio", route: "studio", icon: "studio", label: "Studio" },
      { key: "calcs", route: "calcs", icon: "calc", label: "Calc." }
    ],
    en: [
      { key: "tests", route: "tests", icon: "tests", label: "Tests" },
      { key: "studio", route: "studio", icon: "studio", label: "Studio" },
      { key: "calcs", route: "calcs", icon: "calc", label: "Calc." }
    ],
    fr: [
      { key: "tests", route: "tests", icon: "tests", label: "Tests" },
      { key: "studio", route: "studio", icon: "studio", label: "Studio" },
      { key: "calcs", route: "calcs", icon: "calc", label: "Calc." }
    ]
  };

  var api = {
    LANGS: LANGS,
    ROUTES: ROUTES,
    DOCK: DOCK,
    getLang: getLang,
    route: route,
    hasNative: function (key, lang) { return Boolean(route(key, lang)); },
    accountUrl: function (lang) { return route("account", lang) || "/app/"; },
    forgotUrl: function (lang) { return route("forgot", lang) || "/app/#forgot"; },
    plansUrl: function (lang) { return route("pricing", lang) || "/instituciones/#planes"; }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.BivecI18n = api;
})(typeof window !== "undefined" ? window : globalThis);

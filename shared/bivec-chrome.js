/* BIVEC:I18N:EMBED */
if(typeof window!=='undefined'&&!window.BivecI18n){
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
    pricing:      { es: "/planes/",        pt: "/pt/planos/",                             en: "/en/plans/",                              fr: "/fr/tarifs/" },
    plansBase:    { es: "/planes/",               pt: "/pt/planos/",                             en: "/en/plans/",                              fr: "/fr/tarifs/" },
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
    plansUrl: function (lang) { return route("pricing", lang) || "/planes/"; }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.BivecI18n = api;
})(typeof window !== "undefined" ? window : globalThis);
}
/* /BIVEC:I18N:EMBED */
(function(){if(window.__bivecChromeInit)return;window.__bivecChromeInit=!0;var b=/^en\b/i.test(document.documentElement.lang||"")||/^\/en(\/|$)/.test(location.pathname),pt=/^pt\b/i.test(document.documentElement.lang||"")||/^\/pt(\/|$)/.test(location.pathname),fr=/^fr\b/i.test(document.documentElement.lang||"")||/^\/fr(\/|$)/.test(location.pathname),de=/^de\b/i.test(document.documentElement.lang||"")||/^\/de(\/|$)/.test(location.pathname);function $(t){var e=String(t||"/").split("#")[0].split("?")[0];return!e.endsWith("/")&&!/\.[a-z0-9]+$/i.test(e)&&(e+="/"),e}var me=$(location.pathname);if(!b&&!pt&&!fr&&!de){var K=document.querySelector("#bvcMobDrawer .bvc-mob-list");if(K)K.innerHTML=/*MENU*/"<details class=\"bvc-mob-acc\"><summary>Tests <svg class=\"bvc-chev\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polyline points=\"6 9 12 15 18 9\"/></svg></summary><div class=\"bvc-mob-acc-body\"><div class=\"bvc-dd-label\">Psicológicos</div><a class=\"bvc-mob-a\" href=\"/big-five/\">Personalidad (Big Five)</a><a class=\"bvc-mob-a\" href=\"/phq-gad/\">Depresión y ansiedad (PHQ-9 / GAD-7)</a><a class=\"bvc-mob-a\" href=\"/orientacion-vocacional/\">Orientación vocacional (Holland)</a><a class=\"bvc-mob-a\" href=\"/burnout-laboral/\">Burnout (CBI-19)</a><a class=\"bvc-mob-a\" href=\"/test-big-five-rapido/\">Big Five Corto (IPIP-50 · 4 min)</a><a class=\"bvc-mob-a\" href=\"/test-dass-21/\">DASS-21 en PDF</a><a class=\"bvc-mob-a\" href=\"/escala-rosenberg/\">Autoestima (Rosenberg)</a><a class=\"bvc-mob-a bvc-dd-todo\" href=\"/evaluacion/\">Ver los 12 tests →</a><div class=\"bvc-dd-label\">Riesgo laboral por país</div><a class=\"bvc-mob-a\" href=\"/riesgo-psicosocial-ecuador/\">Ecuador</a><a class=\"bvc-mob-a\" href=\"/nom-035/\">México</a><a class=\"bvc-mob-a\" href=\"/instituciones/#sst\">Más países (CO · PE · CL · ES)</a></div></details><details class=\"bvc-mob-acc\"><summary>Studio <svg class=\"bvc-chev\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polyline points=\"6 9 12 15 18 9\"/></svg></summary><div class=\"bvc-mob-acc-body\"><div class=\"bvc-dd-label\">Tablas y gráficas 600 DPI</div><a class=\"bvc-mob-a\" href=\"/herramientas/tabla-1-clinica/\">Tabla 1 Clínica</a><a class=\"bvc-mob-a\" href=\"/herramientas/bioplot-graficas-cientificas/\">BioPlot 600 DPI</a><a class=\"bvc-mob-a\" href=\"/herramientas/curva-roc-delong/\">Curva ROC + DeLong</a><a class=\"bvc-mob-a\" href=\"/herramientas/curva-kaplan-meier/\">Kaplan-Meier</a><a class=\"bvc-mob-a\" href=\"/herramientas/grafico-bland-altman/\">Bland-Altman</a><div class=\"bvc-dd-label\">Texto, redes y modelos</div><a class=\"bvc-mob-a\" href=\"/herramientas/iramuteq-web-reinert/\">IRaMuTeQ Web</a><a class=\"bvc-mob-a\" href=\"/herramientas/psicometria-redes/\">Psicometría de Redes</a><a class=\"bvc-mob-a\" href=\"/herramientas/machine-learning-redes-neuronales/\">Machine Learning</a><a class=\"bvc-mob-a bvc-dd-todo\" href=\"/studio/\">Abrir BIVEC Studio →</a></div></details><details class=\"bvc-mob-acc\"><summary>Calculadoras <svg class=\"bvc-chev\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polyline points=\"6 9 12 15 18 9\"/></svg></summary><div class=\"bvc-mob-acc-body\"><div class=\"bvc-dd-label\">Tesis y encuestas</div><a class=\"bvc-mob-a\" href=\"/herramientas/limpiar-encuestas-excel/\">Limpiar una encuesta</a><a class=\"bvc-mob-a\" href=\"/herramientas/contraste-hipotesis-apa7/\">Saber qué prueba usar</a><a class=\"bvc-mob-a\" href=\"/tesis/\">Guía para tesis</a><div class=\"bvc-dd-label\">Calculadoras APA 7</div><a class=\"bvc-mob-a\" href=\"/herramientas/alfa-cronbach-omega/\">Alfa de Cronbach y Omega</a><a class=\"bvc-mob-a\" href=\"/herramientas/tamano-muestral-tesis/\">Tamaño de muestra</a><a class=\"bvc-mob-a\" href=\"/herramientas/convertir-sav-spss-a-excel/\">Convertir .sav SPSS a Excel</a><a class=\"bvc-mob-a\" href=\"/herramientas/diagrama-prisma-2020/\">Diagrama PRISMA 2020</a><a class=\"bvc-mob-a\" href=\"/herramientas/diagrama-consort-2025/\">Diagrama CONSORT 2025</a><a class=\"bvc-mob-a bvc-dd-todo\" href=\"/herramientas/\">Ver las 30+ calculadoras →</a></div></details><a class=\"bvc-mob-a\" href=\"/planes/\">Planes</a><details class=\"bvc-mob-acc\"><summary>Más <svg class=\"bvc-chev\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polyline points=\"6 9 12 15 18 9\"/></svg></summary><div class=\"bvc-mob-acc-body\"><div class=\"bvc-dd-label\">Participa</div><a class=\"bvc-mob-a\" href=\"/voluntariado/\">Voluntariado en línea</a><a class=\"bvc-mob-a\" href=\"/v/\">Verificar una constancia</a><div class=\"bvc-dd-label\">El proyecto</div><a class=\"bvc-mob-a\" href=\"/nosotros/\">Acerca de BIVEC</a></div></details>"/*FIN*/}else{var K2=document.querySelector("#bvcMobDrawer .bvc-mob-list"),nv=document.querySelector("header .bvc-nav");if(K2&&nv&&!K2.children.length){var _ch='<svg class="bvc-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',_mh="";Array.prototype.forEach.call(nv.children,function(el){if(el.tagName==="A"){_mh+='<a class="bvc-mob-a" href="'+el.getAttribute("href")+'">'+el.textContent.trim()+"</a>"}else if(el.classList.contains("bvc-nav-item")){var tr=el.querySelector(".bvc-nav-trigger"),dd=el.querySelector(".bvc-dd");if(!tr||!dd)return;var bd="";Array.prototype.forEach.call(dd.querySelectorAll(".bvc-dd-label,a.bvc-dd-a"),function(it){if(it.classList.contains("bvc-dd-label")){bd+='<div class="bvc-dd-label">'+it.textContent.trim()+"</div>"}else{var st=it.querySelector("strong"),lb=st?st.textContent.trim():it.textContent.trim(),td=it.classList.contains("bvc-dd-todo")?" bvc-dd-todo":"";bd+='<a class="bvc-mob-a'+td+'" href="'+it.getAttribute("href")+'">'+lb+"</a>"}});_mh+='<details class="bvc-mob-acc"><summary>'+tr.textContent.trim()+" "+_ch+'</summary><div class="bvc-mob-acc-body">'+bd+"</div></details>"}});K2.innerHTML=_mh}}try{document.querySelectorAll(".bvc-nav a[href], .bvc-mob-drw a[href]").forEach(function(t){var e=t.getAttribute("href")||"";if(e.startsWith("/")){var o=$(e);if(o===me){t.classList.add("is-active"),t.setAttribute("aria-current","page");var n=t.closest(".bvc-nav-item[data-dd]");if(n){var i=n.querySelector(".bvc-nav-trigger");i&&i.classList.add("is-active")}}}});if(!document.querySelector(".bvc-nav .is-active")){var _i18nSt=/^\/(?:herramientas\/(?:tabla-1-clinica|bioplot-graficas-cientificas|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-web-reinert|machine-learning-redes-neuronales|psicometria-redes)|pt\/ferramentas\/(?:tabela-1-clinica|bioplot-graficos-cientificos|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-online-reinert|machine-learning-redes-neurais|psicometria-redes)|en\/tools\/(?:table-1-generator|bioplot-scientific-graphs|roc-curve-delong|kaplan-meier-survival|bland-altman-plot|iramuteq-reinert-web|machine-learning-neural-network-builder|psychometric-network-analysis)|fr\/outils\/(?:generateur-tableau-1|bioplot-graphiques-scientifiques|courbe-roc-delong|courbe-kaplan-meier|graphique-bland-altman|iramuteq-en-ligne-reinert|machine-learning-reseaux-neurones|psychometrie-reseaux)|(?:en|pt|fr)?\/?studio)(\/|$)/;if(_i18nSt.test(me)){var _tr=document.querySelector('.bvc-nav-item[data-dd="studio"] .bvc-nav-trigger');_tr&&_tr.classList.add("is-active")}else if(/^\/pt\/(?:big-five|phq-gad|phq-9|gad-7|burnout-laboral|orientacao-vocacional|escala-rosenberg)(\/|$)/.test(me)){var _ptA=document.querySelector('.bvc-nav a[href="/pt/avaliacao/"]');_ptA&&_ptA.classList.add("is-active")}else if(/^\/pt\/ferramentas\//.test(me)){var _ptC=document.querySelector('.bvc-nav a[href="/pt/ferramentas/"]');_ptC&&_ptC.classList.add("is-active")}else if(/^\/en\/tools\//.test(me)){var _enC=document.querySelector('.bvc-nav a[href="/en/tools/"]');_enC&&_enC.classList.add("is-active")}else if(/^\/fr\/outils\//.test(me)){var _frC=document.querySelector('.bvc-nav a[href="/fr/outils/"]');_frC&&_frC.classList.add("is-active")}else{var _dd=/^\/(?:herramientas|tesis)(\/|$)/.test(me)?"herramientas":/^\/(?:evaluacion|test-|big-five|phq-|gad-7|burnout|orientacion|escala-|nom-035|riesgo-psicosocial)/.test(me)?"tests":"";if(_dd){var _tr2=document.querySelector('.bvc-nav-item[data-dd="'+_dd+'"] .bvc-nav-trigger');_tr2&&_tr2.classList.add("is-active")}}}}catch{}var he='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';function Y(){try{var t=!!localStorage.getItem("bivec:session");document.documentElement.classList.toggle("bvc-signed",t);var lIn=b?"My account":pt?"Minha conta":fr?"Mon compte":de?"Mein Konto":"Mi cuenta",lOut=b?"Sign in":pt?"Entrar":fr?"Se connecter":de?"Anmelden":"Iniciar sesi\xF3n",lShort=b?"Sign in":pt?"Entrar":fr?"Connexion":de?"Anmelden":"Entrar",lMob=t?lIn:(b?"Sign in / My account":pt?"Entrar / Minha conta":fr?"Connexion / Mon compte":de?"Anmelden / Mein Konto":"Iniciar sesi\xF3n / Mi cuenta"),lbl=t?lIn:lOut;var e=document.getElementById("navAccountBtn");e&&(e.classList.toggle("signed",t),e.setAttribute("data-bvc-ico-ready","1"),e.setAttribute("aria-label",t?lIn:(lShort.toLowerCase()===lOut.toLowerCase()?lOut:lShort+" — "+lOut)),e.setAttribute("title",lbl),e.innerHTML=he+'<span class="bvc-acct-lbl">'+(t?lIn:lShort)+"</span>");var ml=document.querySelector("#bvcMobDrawer .bvc-mob-list");if(ml){var ma=document.getElementById("bvcMobAcctLink");ma||(ma=document.createElement("a"),ma.id="bvcMobAcctLink",ma.className="bvc-mob-a bvc-mob-acct",ma.href=(window.BivecI18n&&window.BivecI18n.accountUrl)?window.BivecI18n.accountUrl():(b?"/en/account/":pt?"/pt/conta/":fr?"/fr/compte/":"/app/"),ma.setAttribute("rel","nofollow"),ml.appendChild(ma));ma.innerHTML='<span class="bvc-mob-acct-in">'+he+"<span>"+lMob+"</span></span>"}}catch{}}window.BivecChromeSyncAuth=Y,Y(),window.addEventListener("storage",function(t){(!t||t.key==="bivec:session"||t.key===null)&&Y()}),window.addEventListener("bivec:auth-change",Y);var J=Array.prototype.slice.call(document.querySelectorAll(".bvc-nav-item[data-dd]")),E=null;function k(t){J.forEach(function(e){if(e!==t){e.classList.remove("is-open"),e._hoverOpened=!1;var o=e.querySelector(".bvc-nav-trigger");o&&o.setAttribute("aria-expanded","false")}})}J.forEach(function(t){var e=t.querySelector(".bvc-nav-trigger");e&&(e.addEventListener("click",function(o){if(o.preventDefault(),o.stopPropagation(),E&&(clearTimeout(E),E=null),t.classList.contains("is-open")&&t._hoverOpened){var dd=t.getAttribute("data-dd");if(dd==="tests"){location.href=b?"/en/tests/":pt?"/pt/avaliacao/":fr?"/fr/tests/":de?"/en/tests/":"/evaluacion/";return}if(dd==="studio"){location.href=b?"/en/studio/":pt?"/pt/studio/":fr?"/fr/studio/":de?"/en/studio/":"/studio/";return}if(dd==="herramientas"){location.href=b?"/en/tools/":pt?"/pt/ferramentas/":fr?"/fr/outils/":de?"/en/tools/":"/herramientas/";return}}if(t._hoverOpened){t._hoverOpened=!1;return}var n=!t.classList.contains("is-open");k(n?t:null),t.classList.toggle("is-open",n),t._hoverOpened=!1,e.setAttribute("aria-expanded",n?"true":"false")}),t.addEventListener("pointerenter",function(o){o.pointerType==="mouse"&&(E&&(clearTimeout(E),E=null),k(t),t.classList.add("is-open"),t._hoverOpened=!0,e.setAttribute("aria-expanded","true"))}),t.addEventListener("pointerleave",function(o){o.pointerType==="mouse"&&(E=setTimeout(function(){t.classList.remove("is-open"),t._hoverOpened=!1,e.setAttribute("aria-expanded","false")},160))}))}),document.addEventListener("click",function(t){(!t.target||!t.target.closest||!t.target.closest(".bvc-nav-item[data-dd]"))&&k(null)});var T=document.getElementById("mobMenuBtn")||document.getElementById("bvcMobBtn"),m=document.getElementById("bvcMobDrawer"),F=document.getElementById("bvcMobBackdrop")||document.getElementById("bvcMobBg"),ee=document.getElementById("bvcMobClose");if(T&&m&&F){let t=function(e,o){if(T.setAttribute("aria-expanded",e?"true":"false"),T.setAttribute("aria-label",e?b?"Close menu":pt?"Fechar menu":fr?"Fermer le menu":de?"Men\xFC schlie\xDFen":"Cerrar men\xFA":b?"Open menu":pt?"Abrir menu":fr?"Ouvrir le menu":de?"Men\xFC \xF6ffnen":"Abrir men\xFA"),m.hidden=!e,F.hidden=!e,document.body.style.overflow=e?"hidden":"",e&&ee&&ee.focus&&setTimeout(function(){try{ee.focus()}catch{}},30),!e&&T&&T.focus&&!o&&document.activeElement&&m.contains(document.activeElement)&&T.focus(),e&&!M)try{history.pushState({bvcMobMenu:!0},""),M=!0}catch{}else if(!e&&M&&(M=!1,!o&&history.state&&history.state.bvcMobMenu)){D=!0;clearTimeout(Dt);Dt=setTimeout(function(){D=!1},350);try{history.back()}catch{D=!1}}};var Ce=t,M=!1,D=!1,Dt=null;window.__bvcCloseDrawerNoPop=function(){m&&!m.hidden&&t(!1,!0)};window.addEventListener("popstate",function(e){if(D){D=!1,clearTimeout(Dt),e.stopImmediatePropagation();return}m.hidden||(t(!1,!0),e.stopImmediatePropagation())}),window.addEventListener("pageshow",function(){Y(),m.hidden?document.body.style.overflow="":t(!1,!0)}),T.addEventListener("click",function(){t(m.hidden)}),F.addEventListener("click",function(){t(!1)}),ee&&ee.addEventListener("click",function(){t(!1)}),m.addEventListener("click",function(e){var o=e.target&&e.target.closest&&e.target.closest("a[href]");if(o){var n=o.getAttribute("href")||"",i=n.charAt(0)==="#"||n.indexOf("#")>0&&n.split("#")[0]===location.pathname;t(!1,!i)}}),document.addEventListener("keydown",function(e){e.key==="Escape"&&(k(null),m.hidden||t(!1))});var te=Array.prototype.slice.call(m.querySelectorAll(".bvc-mob-acc"));te.forEach(function(e){e.addEventListener("toggle",function(){e.open&&te.forEach(function(o){o!==e&&o.open&&(o.open=!1)})})}),window.addEventListener("resize",function(){window.innerWidth>900&&!m.hidden&&t(!1)})}window.BivecCopy=function(t,e,o,n){var i=String(t??"");if(!i)return Promise.resolve(!1);function s(c){if(e&&e.nodeType===1){if(e.dataset.bvcOrigText||(e.dataset.bvcOrigText=e.textContent),!e.dataset.bvcOrigW){var d=e.getBoundingClientRect?e.getBoundingClientRect():null;d&&d.width>40&&(e.style.minWidth=Math.ceil(d.width)+"px"),e.dataset.bvcOrigW="1"}e.__bvcCopyTimer&&clearTimeout(e.__bvcCopyTimer),e.textContent=c?o||(b?"\u2713 Copied":fr?"\u2713 Copi\xE9":de?"\u2713 Kopiert":"\u2713 Copiado"):b?"Copy manually":pt?"Copie manualmente (Ctrl+C)":fr?"Copier manuellement (Ctrl+C)":de?"Manuell kopieren (Ctrl+C)":"Copia manual (Ctrl+C)",e.classList.toggle("bvc-copied",!!c),e.__bvcCopyTimer=setTimeout(function(){e.textContent=e.dataset.bvcOrigText||e.textContent,e.classList.remove("bvc-copied"),e.__bvcCopyTimer=null},1800)}if(typeof n=="function")try{n(!!c)}catch{}return!!c}function h(){try{var c=document.createElement("textarea");c.value=i,c.setAttribute("readonly",""),c.style.position="fixed",c.style.top="-9999px",c.style.left="-9999px",c.style.opacity="0",document.body.appendChild(c),c.focus(),c.select(),c.setSelectionRange(0,i.length);var d=!1;try{d=document.execCommand("copy")}catch{d=!1}return document.body.removeChild(c),s(d)}catch{return s(!1)}}return navigator.clipboard&&typeof navigator.clipboard.writeText=="function"&&window.isSecureContext!==!1?navigator.clipboard.writeText(i).then(function(){return s(!0)},function(){return h()}):Promise.resolve(h())},window.bvcPasteTo=function(t,e,o){var n=document.getElementById(t);if(!n)return;var pm=b?["\u2713 Data pasted from your clipboard","Copy your columns from Excel first (Ctrl+C).","Press Ctrl+V (or Long-press \u2192 Paste) inside the box."]:pt?["\u2713 Dados colados da sua \u00e1rea de transfer\u00eancia","Copie suas colunas no Excel primeiro (Ctrl+C).","Pressione Ctrl+V (ou Segurar \u2192 Colar) na caixa."]:fr?["\u2713 Donn\u00e9es coll\u00e9es depuis votre presse-papiers","Copiez d\u2019abord vos colonnes dans Excel (Ctrl+C).","Appuyez sur Ctrl+V (ou Appui long \u2192 Coller) dans la zone."]:["\u2713 Datos pegados desde tu portapapeles","Copia tus columnas en Excel primero (Ctrl+C).","Pulsa Ctrl+V (o Mantener \u2192 Pegar) en el cuadro."];navigator.clipboard&&typeof navigator.clipboard.readText=="function"?navigator.clipboard.readText().then(function(i){i&&i.trim()?(n.value=i,typeof e=="function"&&e(),typeof o=="function"&&o(pm[0])):(n.focus(),typeof o=="function"&&o(pm[1]))}).catch(function(){n.focus();try{n.select()}catch{}typeof o=="function"&&o(pm[2])}):(n.focus(),typeof o=="function"&&o(pm[2]))};var X={"BF-ES_Manual_Tecnico_Completo_v1.3.pdf":"bf-es-manual-pdf","BF-ES_Test-Big-Five-ES-Automatizado-Excel_v1.3.xlsx":"bf-es-excel-auto","BF-ES_Tablas_Baremos_y_Calificador_v1.3.xlsx":"bf-es-baremos-xlsx","BF-ES_Calificador_SPSS.sps":"bf-es-spss-sps","BF-ES_Calificador_R.R":"bf-es-r-script","BF-ES_Calificador_Python.py":"bf-es-python-script","BF-ES_Anexo1_Cuadernillo_y_Respuestas.pdf":"bf-es-anexo1-cuadernillo","BF-ES_Anexo2_Hoja_de_Perfil_y_Baremos.pdf":"bf-es-anexo2-baremos","BF-ES_Anexo3_Consentimiento_Informado_CEISH.pdf":"bf-es-anexo3-consentimiento","clave_correccion.json":"bf-es-clave-json","bf_es_norm_summary.csv":"bf-es-open-norms-csv","BIVEC_REDCap_BF_ES_120_v1.3.csv":"bf-es-redcap-csv","Manual_Tecnico_PHQ9_GAD7_PHQADS_ES_v1.0.pdf":"phq-gad-manual-pdf","BIVEC_PHQ9_GAD7_Automatizado_v1.0.xlsx":"phq-gad-excel-auto","BIVEC_PHQ9_GAD7_Baremos_y_RCI_v1.0.xlsx":"phq-gad-baremos-xlsx","sintaxis_PHQ9_GAD7_PHQADS.sps":"phq-gad-spss-sps","score_phq_gad.R":"phq-gad-r-script","scorer.py":"phq-gad-python-script","Anexo1_Cuadernillo_Imprimible_1Pagina_PHQ9_GAD7_ES.pdf":"phq-gad-anexo1-cuadernillo","Anexo1B_Tarjeta_Showcard_18pt_ContrasteAlto.pdf":"phq-gad-anexo1b-showcard","Anexo2_Hoja_Perfil_Clinico_y_Seguimiento_RCI_MCID.pdf":"phq-gad-anexo2-baremos","Anexo3_Dossier_CEISH_Guiones_y_Lineas_Crisis.pdf":"phq-gad-anexo3-consentimiento","clave_puntuacion_PHQ9_GAD7.json":"phq-gad-clave-json","open_norms_es.csv":"phq-gad-open-norms-csv","BIVEC_REDCap_PHQ9_GAD7_ES_v1.0.csv":"phq-gad-redcap-csv","BIVEC_Plantilla_Consentimiento_Informado_CEISH_Tesis.docx":"herramienta-consentimiento-docx","BIVEC_Ficha_Juicio_Expertos_V_Aiken_APA7.docx":"herramienta-v-aiken-docx","Manual_Tecnico_Orientacion_Vocacional_Holland_BigFive_ES_v1.0.pdf":"voc-holland-manual-pdf","Test_de_Holland_RIASEC_Auto_Calificable_BIVEC.xlsx":"voc-holland-excel-auto","Test_de_Holland_RIASEC_30_Items_BIVEC_A4.pdf":"voc-holland-cuadernillo-pdf","Modelo_Informe_Orientacion_Vocacional_Editable_BIVEC.docx":"voc-informe-orientacion-docx","Consentimiento_Parental_Orientacion_Vocacional_Menores_BIVEC.docx":"voc-consentimiento-menores-docx","BIVEC_Sintaxis_Holland_RIASEC_SPSS.sps":"voc-holland-spss-sps","Guia_Comparativa_Holland_vs_CHASIDE_BIVEC.pdf":"voc-chaside-guia-pdf","hispanic_career_crosswalk_v1.csv":"voc-career-crosswalk-csv","onet_mini_ip_30_clave.json":"voc-clave-json","Manual_Tecnico_Burnout_CBI19_ES_v1.0.pdf":"cbi19-manual-pdf","Cuadernillo_Burnout_CBI19_BIVEC_A4.pdf":"cbi19-cuadernillo-pdf","CBI19_Test_Automatizado_Excel_v1.0.xlsx":"cbi19-excel-auto","Consentimiento_Informado_Burnout_CBI19_BIVEC.docx":"cbi19-consentimiento-docx","CBI19_Calificador_SPSS.sps":"cbi19-spss-sps","CBI19_Calificador_R.R":"cbi19-r-script","CBI19_Calificador_Python.py":"cbi19-python-script","CBI19_Clave_Correccion_v1.0.json":"cbi19-clave-json","BIVEC_n8n_Pulso_Burnout_CBI19.json":"cbi19-n8n-json","BIVEC_Make_Pulso_Burnout_CBI19.json":"cbi19-make-json","Meta_Analisis_REGEMA_CBI19_Espanol_BIVEC_v1.5.pdf":"cbi19-regema-pdf","BIVEC_CBI19_MetaAnalisis_REGEMA_ES_v1.5.csv":"cbi19-regema-csv","BIVEC_CBI19_REGEMA_metafor_v1.5.R":"cbi19-regema-r-script","CBI19_CFA_Invarianza_lavaan_v2.R":"cbi19-cfa-invarianza-r","BIVEC_CBI19_Plantilla_Pulso_B2B_T1_T2.csv":"cbi19-pulso-b2b-csv","Ejemplo_Informe_Maestro_NOM035_60_Empleados_BIVEC.docx":"nom035-ejemplo-docx","Plantilla_Autocalificable_NOM035_Guia2_SinMacros_BIVEC.xlsx":"nom035-excel-g2","Plantilla_Autocalificable_NOM035_Guia3_SinMacros_BIVEC.xlsx":"nom035-excel-g3","Politica_Prevencion_NOM035_GuiaIV_y_Acuse_BIVEC.docx":"nom035-politica-docx","Cuadernillos_NOM035_Guias_I_II_III_BIVEC.pdf":"nom035-cuadernillos-pdf","Ejemplo_Documento_Maestro_MDT58_SUT_60_Empleados_BIVEC.docx":"mdt58-ejemplo-docx","Plantilla_Autocalificable_MDT58_Ecuador_SinMacros_BIVEC.xlsx":"mdt58-excel-auto","Anexo_Seguimiento_Trimestral_SUT_BIVEC.docx":"mdt58-anexo-sut-docx","Cuadernillo_Oficial_MDT58_Ecuador_BIVEC.pdf":"mdt58-cuadernillo-pdf"};window.BivecTrackDownload=function(t){if(t){var e=String(t).split("?")[0].split("#")[0].split("/").pop(),o=X[e]||(/^[a-z0-9-]+$/.test(t)?t:"");if(o)try{var n=JSON.stringify({file:o}),i="https://api.somosbivec.com/api/track/download",s=!1;navigator.sendBeacon&&(s=navigator.sendBeacon(i,new Blob([n],{type:"text/plain"}))),!s&&typeof fetch=="function"&&fetch(i,{method:"POST",headers:{"Content-Type":"text/plain"},body:n,credentials:"omit",keepalive:!0}).catch(function(){})}catch{}}},document.addEventListener("click",function(t){var e=t.target&&t.target.closest?t.target.closest("a[href]"):null;if(e){var o=e.getAttribute("onclick")||"";if(!(o.indexOf("directDownload")>=0||o.indexOf("BivecTrackDownload")>=0||e.getAttribute("data-bvc-tracked")==="1")){var n=e.getAttribute("href")||"";if(!(!n||n.charAt(0)==="#"||n.indexOf("javascript:")===0)){var i=n.split("?")[0].split("#")[0].split("/").pop();i&&X[i]&&window.BivecTrackDownload(X[i])}}}},!0);function ne(){if(document.body.getAttribute("data-bvc-no-top")!=="1"){document.querySelector(".mob-sticky")&&document.body.classList.add("bvc-has-sticky");var t=document.getElementById("bivecTopBtn");t||(t=document.createElement("button"),t.id="bivecTopBtn",t.type="button",t.className="bivec-top-btn no-print",t.setAttribute("aria-label",b?"Back to top":pt?"Voltar ao topo":fr?"Haut de page":de?"Nach oben":"Volver arriba"),t.setAttribute("title",b?"Back to top":pt?"Voltar ao topo":fr?"Haut de page":de?"Nach oben":"Volver arriba"),t.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>',t.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})}),document.body.appendChild(t));var e=function(){var o=document.body.classList.contains("quiz-mode");t.classList.toggle("show",!o&&window.scrollY>420)};window.addEventListener("scroll",e,{passive:!0}),typeof requestAnimationFrame=="function"?requestAnimationFrame(e):setTimeout(e,0)}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ne):ne();var V=null,ge={AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"Rep\xFAblica Dominicana",EC:"Ecuador",ES:"Espa\xF1a",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"M\xE9xico",NI:"Nicaragua",PA:"Panam\xE1",PE:"Per\xFA",PR:"Puerto Rico",PY:"Paraguay",SV:"El Salvador",US:"Estados Unidos",UY:"Uruguay",VE:"Venezuela"};window.BivecGeo={resolve:function(){try{var t=(localStorage.getItem("bivec:jurisdiction")||"").trim().toUpperCase();if(/^[A-Z]{2,3}$/.test(t))return Promise.resolve(t);var e=(sessionStorage.getItem("bivec:geo_iso")||"").trim().toUpperCase();if(e)return Promise.resolve(e==="NONE"?null:e)}catch{}return V||(V=fetch("https://api.somosbivec.com/api/geo").then(function(o){return o.ok?o.json():null}).then(function(o){var n=String(o&&o.country_iso||"").trim().toUpperCase(),i=/^[A-Z]{2}$/.test(n)?n:null;try{sessionStorage.setItem("bivec:geo_iso",i||"NONE")}catch{}return i}).catch(function(){return null}),V)},pickForSelect:function(t,e,o){if(!t)return!1;var n=Array.prototype.slice.call(t.options||[]);if(e){var i=n.find(function(d){return String(d.value||"").toUpperCase()===e});if(i)return t.value=i.value,!0;var s=ge[e];if(s){var h=n.find(function(d){return String(d.value||"").toLowerCase()===s.toLowerCase()});if(h)return t.value=h.value,!0}}if(o!=null){var c=n.find(function(d){return d.value===o});if(c)return t.value=c.value,!0}return!1},hydrateSelect:function(t,e){if(t){e=e||{};var o=!1;t.addEventListener("change",function(){o=!0;var n=String(t.value||"").trim().toUpperCase();if(/^[A-Z]{2,3}$/.test(n))try{localStorage.setItem("bivec:jurisdiction",n)}catch{}}),!e.skipIfQuery&&window.BivecGeo.resolve().then(function(n){if(!o){var i=t.value,s=window.BivecGeo.pickForSelect(t,n,e.fallback||"INT");s&&t.value!==i&&typeof e.onUpdate=="function"&&e.onUpdate(t.value)}})}}};try{if(!document.getElementById("bvcSpecRules")&&typeof HTMLScriptElement!=="undefined"&&HTMLScriptElement.supports&&HTMLScriptElement.supports("speculationrules")){var sr=document.createElement("script");sr.id="bvcSpecRules";sr.type="speculationrules";sr.textContent=JSON.stringify({prerender:[{where:{and:[{href_matches:"/*"},{not:{href_matches:"/app/*"}},{not:{href_matches:"/api/*"}},{not:{href_matches:"*.pdf"}},{not:{href_matches:"*.xlsx"}},{not:{href_matches:"*.docx"}},{not:{href_matches:"*.csv"}},{not:{href_matches:"*.sps"}},{not:{href_matches:"*.R"}},{not:{href_matches:"*.py"}},{not:{href_matches:"*.json"}},{not:{selector_matches:"[download],[rel~=nofollow]"}}]},eagerness:"moderate"}]});document.head.appendChild(sr)}}catch{};(function(){var pop=null,cur=null;function hideTip(){if(pop){pop.classList.remove("open")}if(cur){cur.setAttribute("aria-expanded","false");cur=null}}function showTip(btn){var txt=btn.getAttribute("data-bvc-tip");if(!txt)return;if(cur===btn){hideTip();return}hideTip();if(!pop){pop=document.createElement("div");pop.id="bvcTipPop";pop.setAttribute("role","tooltip");document.body.appendChild(pop)}pop.textContent=txt;pop.classList.add("open");btn.setAttribute("aria-expanded","true");cur=btn;if(window.innerWidth>680){var r=btn.getBoundingClientRect(),pw=pop.offsetWidth||300,ph=pop.offsetHeight||80;var lx=Math.min(Math.max(12,r.left+r.width/2-pw/2),window.innerWidth-pw-12);var ty=r.bottom+8;if(ty+ph>window.innerHeight-12)ty=Math.max(12,r.top-ph-8);pop.style.left=Math.round(lx)+"px";pop.style.top=Math.round(ty)+"px";pop.style.bottom="auto"}}document.addEventListener("click",function(ev){var btn=ev.target&&ev.target.closest?ev.target.closest(".bvc-q-btn[data-bvc-tip]"):null;if(btn){ev.preventDefault();ev.stopPropagation();showTip(btn);return}if(pop&&pop.classList.contains("open")&&(!ev.target||!ev.target.closest||!ev.target.closest("#bvcTipPop")))hideTip()});document.addEventListener("keydown",function(ev){if(ev.key==="Escape")hideTip()});function addMobPcTip(){/* v367: WhatsApp mobile nag removed — calculators support direct Excel/CSV upload & touch mini-grid */}function syncHreflangFooter(){try{var altMap={};document.querySelectorAll("link[rel=alternate][hreflang][href]").forEach(function(lk){var hl=(lk.getAttribute("hreflang")||"").toLowerCase().slice(0,2);var hr=lk.getAttribute("href")||"";if(hl&&hl!=="x-"&&hr){try{var u=new URL(hr,location.origin);altMap[hl]=u.pathname;}catch{}}});var keys=Object.keys(altMap);if(!keys.length)return;document.querySelectorAll("footer a[href]").forEach(function(a){var hl=(a.getAttribute("hreflang")||"").toLowerCase().slice(0,2);var hr=a.getAttribute("href")||"";if(!hl){if(!/^(español|english|português|portugues|français|francais)/i.test((a.textContent||"").trim()))return;if(hr==="/"||hr==="/studio/")hl="es";else if(hr==="/en/"||hr==="/en/studio/")hl="en";else if(hr==="/pt/"||hr==="/pt/studio/")hl="pt";else if(hr==="/fr/"||hr==="/fr/studio/")hl="fr";}if(hl&&altMap[hl]&&(/^\/(?:en|pt|fr)?\/?(?:studio\/)?$/.test(hr)||a.hasAttribute("hreflang"))){a.setAttribute("href",altMap[hl]);}});}catch{}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",function(){addMobPcTip();syncHreflangFooter();}):(addMobPcTip(),syncHreflangFooter())})()})();

;(function(){if(window.__bvcOpsBoot)return;window.__bvcOpsBoot=1;var tr=document.getElementById("bvcCmdkTrigger");tr&&tr.addEventListener("click",function(){window.BivecCmdk?window.BivecCmdk.open():(window.__bvcCmdkPendingOpen=1)});var s=document.createElement("script");s.src="/shared/bivec-ops.js?v=20261231v477";s.defer=true;(document.head||document.documentElement).appendChild(s);var ic=document.createElement("script");ic.src="/shared/bivec-icons-v292.js?v=20261231v467";ic.defer=true;(document.head||document.documentElement).appendChild(ic);var ck=document.createElement("script");ck.src="/shared/bivec-cmdk.js?v=20261231v479";ck.defer=true;(document.head||document.documentElement).appendChild(ck);
var _bvcAuthLoad=0;function openInlineAuth(opts){if(window.BivecAuth){window.BivecAuth.open(opts||{});return}window.__bvcAuthPendingOpen=opts||{};if(!_bvcAuthLoad){_bvcAuthLoad=1;var au=document.createElement("script");au.src="/shared/bivec-auth.js?v=20261230v425";au.defer=true;(document.head||document.documentElement).appendChild(au)}}window.BivecOpenAuth=openInlineAuth;
document.addEventListener("click",function(ev){if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;if(/^\/(app|en\/account|pt\/conta|fr\/compte)(\/|$)/.test(location.pathname))return;var a=ev.target&&ev.target.closest?ev.target.closest("#navAccountBtn,#bvcMobAcctLink,.bvm-tabs a[data-cuenta]"):null;if(!a)return;var hasSess=false;try{hasSess=!!localStorage.getItem("bivec:session")}catch(e){}if(hasSess)return;ev.preventDefault();ev.stopPropagation();if(typeof window.__bvcCloseDrawerNoPop==="function")window.__bvcCloseDrawerNoPop();openInlineAuth();},true);
function openTargetAcc(hash){if(!hash||hash.length<2)return;try{var el=document.getElementById(decodeURIComponent(hash.slice(1)));if(!el)return;var d=el.matches&&el.matches("details")?el:(el.querySelector("details.bvc-sec-acc")||el.closest("details"));if(d){d.open=true;}}catch(e){}}
function _bvcScrollLbl(isPre){var l=(document.documentElement.lang||"es").slice(0,2).toLowerCase();return isPre?(l==="en"?"Scrollable code block":l==="pt"?"Bloco de c\xF3digo rol\xE1vel":l==="fr"?"Bloc de code d\xE9filant":l==="de"?"Scrollbarer Codeblock":"Bloque de c\xF3digo desplazable"):(l==="en"?"Scrollable data table":l==="pt"?"Tabela de dados rol\xE1vel":l==="fr"?"Tableau de donn\xE9es d\xE9filant":l==="de"?"Scrollbare Datentabelle":"Tabla de datos desplazable");}
function enhanceA11y(){openTargetAcc(location.hash);document.querySelectorAll(".tbl-wrap,.bvc-tbl-scroll,.bf-cmp-wrap,.ml-table-wrap,.ml-tbl-wrap,pre,#regema-resumen-estatico,#cPreview,#pvBox").forEach(function(el){if(!el.hasAttribute("tabindex")){el.setAttribute("tabindex","0");}if(!el.hasAttribute("role")&&el.tagName!=="PRE"){el.setAttribute("role","group");}if(!el.hasAttribute("aria-label")&&!el.hasAttribute("aria-labelledby")){el.setAttribute("aria-label",_bvcScrollLbl(el.tagName==="PRE"));}});document.querySelectorAll("a[href^='#']").forEach(function(a){a.addEventListener("click",function(){openTargetAcc(a.getAttribute("href"));});});}
window.addEventListener("hashchange",function(){openTargetAcc(location.hash);});
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",enhanceA11y);}else{enhanceA11y();}
/* BIVEC v344 — Mobile-First Ergonomics: Section Compass + Auto Table Swipe Cues + Horizontal Strip Fades */
function initMobUx(){
  if(window.__bvcMobUxInit)return;window.__bvcMobUxInit=1;
  var lng=(document.documentElement.lang||"es").slice(0,2).toLowerCase();
  var swipeLbl=lng==="en"?"Swipe \u2194":lng==="pt"?"Deslize \u2194":lng==="fr"?"Glisser \u2194":lng==="de"?"Wischen \u2194":"Desliza \u2194";
  var secLbl=lng==="en"?"Sections":lng==="pt"?"Se\xE7\xF5es":lng==="fr"?"Sections":lng==="de"?"Abschnitte":"Secciones";
  var inPageLbl=lng==="en"?"On this page":lng==="pt"?"Nesta p\xE1gina":lng==="fr"?"Sur cette page":lng==="de"?"Auf dieser Seite":"En esta p\xE1gina";
  var closeLbl=lng==="en"?"Close":lng==="pt"?"Fechar":lng==="fr"?"Fermer":lng==="de"?"Schlie\xDFen":"Cerrar";
  /* 1. Auto-wrap bare main tables & mark overflowing tables with swipe cue */
  var tblSel=".tbl-wrap,.bvc-tbl-scroll,.guide-tbl-wrap,.cmp-wrap,.ml-table-wrap,.ml-tbl-wrap,.ca-tbl-wrap";
  function syncTables(){
    document.querySelectorAll("main table").forEach(function(tb){
      if(tb.closest(tblSel+",.bvc-infobox,.st-tbl-wrap,.spec-apa,.ca-inspector-tbl"))return;
      var wr=document.createElement("div");wr.className="bvc-tbl-scroll";wr.setAttribute("tabindex","0");wr.setAttribute("role","group");wr.setAttribute("aria-label",_bvcScrollLbl(false));
      tb.parentNode.insertBefore(wr,tb);wr.appendChild(tb);
    });
    document.querySelectorAll(tblSel).forEach(function(wr){
      var ov=wr.scrollWidth>wr.clientWidth+6;
      wr.classList.toggle("bvc-tbl-can-scroll",ov);
      if(ov){
        wr.setAttribute("data-bvc-swipe",swipeLbl);
        if(!wr.__bvcTblBound){
          wr.__bvcTblBound=1;
          wr.addEventListener("scroll",function(){
            if(wr.scrollLeft>14)wr.classList.add("bvc-tbl-scrolled");
            wr.classList.toggle("bvc-tbl-at-end",wr.scrollLeft+wr.clientWidth>=wr.scrollWidth-6);
          },{passive:true});
        }
        wr.classList.toggle("bvc-tbl-at-end",wr.scrollLeft+wr.clientWidth>=wr.scrollWidth-6);
      }else{
        wr.classList.remove("bvc-tbl-scrolled","bvc-tbl-at-end");
      }
    });
  }
  /* 2. Horizontal fade masks on swipeable nav/filter strips */
  var stripSel=".st-mod-nav,.ml-tabs,.filter-bar,.tool-tabs,.toc-pills,.tabs";
  function syncStrips(){
    document.querySelectorAll(stripSel).forEach(function(el){
      function upd(){
        var ov=el.scrollWidth>el.clientWidth+6;
        el.classList.toggle("bvc-hfade-r",ov&&el.scrollLeft+el.clientWidth<el.scrollWidth-6);
        el.classList.toggle("bvc-hfade-l",ov&&el.scrollLeft>8);
      }
      upd();
      if(!el.__bvcFadeBound){el.__bvcFadeBound=1;el.addEventListener("scroll",upd,{passive:true});}
    });
  }
  syncTables();syncStrips();
  var rT=null;
  window.addEventListener("resize",function(){clearTimeout(rT);rT=setTimeout(function(){syncTables();syncStrips();},150);},{passive:true});
  var stRoot=document.getElementById("bivecStudioRoot")||document.getElementById("mlStudioRoot");
  if(stRoot&&typeof MutationObserver!=="undefined"){
    var mT=null;
    new MutationObserver(function(){clearTimeout(mT);mT=setTimeout(function(){syncTables();syncStrips();},160);}).observe(stRoot,{childList:true,subtree:true});
  }
  /* 3. Mobile Section Compass for long editorial/guide pages (>=4 h2 headings, >2600px tall, non-Studio/non-app) */
  if(document.getElementById("bivecStudioRoot")||document.getElementById("mlStudioRoot")||document.body.getAttribute("data-bvc-no-top")==="1"||/^\/(?:app|test-|segunda-mirada|claridad|auditoria-ia|lineas-ayuda)(\/|$)/.test(location.pathname))return;
  var mainEl=document.querySelector("main");if(!mainEl)return;
  var heads=Array.prototype.slice.call(mainEl.querySelectorAll("h2")).filter(function(h){
    if(h.closest("details:not([open]),.bvc-calc-bridge,.ca-drop,.st-hub-card"))return false;
    var tx=(h.textContent||"").trim();
    return tx.length>=4&&tx.length<=110&&h.offsetParent!==null;
  });
  if(heads.length<4||document.documentElement.scrollHeight<2600)return;
  heads.forEach(function(h,i){if(!h.id){var p=h.closest("section[id]");if(!p)h.id="bvc-sec-"+(i+1);}});
  var bar=document.createElement("button");bar.id="bvcMobCompass";bar.type="button";bar.className="no-print";bar.setAttribute("aria-expanded","false");bar.setAttribute("aria-controls","bvcMobCompassSheet");
  bar.innerHTML='<span class="bvc-cp-left"><span class="bvc-cp-idx" id="bvcCpIdx">1/'+heads.length+'</span><span class="bvc-cp-lbl" id="bvcCpLbl"></span></span><span class="bvc-cp-btn">'+secLbl+' <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></span><span class="bvc-cp-bar" id="bvcCpBar"></span>';
  var bg=document.createElement("div");bg.id="bvcMobCompassBg";bg.className="no-print";bg.hidden=true;
  var sh=document.createElement("div");sh.id="bvcMobCompassSheet";sh.className="no-print";sh.hidden=true;sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");sh.setAttribute("aria-label",inPageLbl);
  sh.innerHTML='<div class="bvc-cp-grip" aria-hidden="true"></div><div class="bvc-cp-head"><strong>'+inPageLbl+' ('+heads.length+')</strong><button type="button" class="bvc-cp-close" id="bvcCpClose" aria-label="'+closeLbl+'">\u2715</button></div><div class="bvc-cp-list" id="bvcCpList"></div>';
  document.body.appendChild(bar);document.body.appendChild(bg);document.body.appendChild(sh);
  var listEl=document.getElementById("bvcCpList"),idxEl=document.getElementById("bvcCpIdx"),lblEl=document.getElementById("bvcCpLbl"),progEl=document.getElementById("bvcCpBar");
  var items=[];
  heads.forEach(function(h,i){
    var b2=document.createElement("button");b2.type="button";b2.className="bvc-cp-item";
    var cleanTxt=(h.textContent||"").replace(/\s+/g," ").trim();
    b2.innerHTML='<span class="bvc-cp-num">'+(i+1)+'</span><span></span>';
    b2.lastChild.textContent=cleanTxt;
    b2.addEventListener("click",function(){
      setSheet(false,false);
      var target=h.id?h:(h.closest("section[id]")||h);
      var y=target.getBoundingClientRect().top+window.scrollY-102;
      window.scrollTo({top:Math.max(0,y),behavior:"smooth"});
    });
    listEl.appendChild(b2);items.push({el:h,btn:b2,txt:cleanTxt});
  });
  var cpHist=false,cpIgn=false,cpIgnT=null;
  function setSheet(on,fromPop){
    var open=sh.classList.contains("open");
    if(on===open)return;
    sh.hidden=!on;bg.hidden=!on;
    sh.classList.toggle("open",on);bg.classList.toggle("open",on);
    bar.setAttribute("aria-expanded",on?"true":"false");
    document.body.style.overflow=on?"hidden":"";
    if(on){var cb=document.getElementById("bvcCpClose");if(cb&&cb.focus)setTimeout(function(){try{cb.focus()}catch{}},30);}
    else if(!fromPop&&document.activeElement&&sh.contains(document.activeElement)&&bar.focus){try{bar.focus()}catch{}}
    if(on&&!cpHist){try{history.pushState({bvcCompass:true},"");cpHist=true;}catch(e){}}
    else if(!on&&cpHist){
      cpHist=false;
      if(!fromPop&&history.state&&history.state.bvcCompass){
        cpIgn=true;clearTimeout(cpIgnT);cpIgnT=setTimeout(function(){cpIgn=false;},350);
        try{history.back();}catch(e){cpIgn=false;}
      }
    }
  }
  bar.addEventListener("click",function(){setSheet(!sh.classList.contains("open"),false);});
  bg.addEventListener("click",function(){setSheet(false,false);});
  document.getElementById("bvcCpClose").addEventListener("click",function(){setSheet(false,false);});
  window.addEventListener("popstate",function(e){
    if(cpIgn){cpIgn=false;clearTimeout(cpIgnT);if(e.stopImmediatePropagation)e.stopImmediatePropagation();return;}
    if(sh.classList.contains("open")){setSheet(false,true);if(e.stopImmediatePropagation)e.stopImmediatePropagation();}
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sh.classList.contains("open"))setSheet(false,false);});
  function updateCompass(){
    var mob=window.innerWidth<=900&&!document.body.classList.contains("quiz-mode");
    var sy=window.scrollY||0;
    var vis=mob&&sy>360;
    bar.classList.toggle("is-vis",vis);
    document.documentElement.classList.toggle("bvc-compass-on",vis);
    if(!mob)return;
    var maxS=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    progEl.style.width=Math.min(100,Math.max(0,(sy/maxS)*100)).toFixed(1)+"%";
    var cur=0;
    for(var i=0;i<items.length;i++){
      if(items[i].el.getBoundingClientRect().top<=130)cur=i;else break;
    }
    idxEl.textContent=(cur+1)+"/"+items.length;
    lblEl.textContent=items[cur].txt;
    items.forEach(function(it,k){it.btn.classList.toggle("is-cur",k===cur);});
  }
  var cTick=false;
  window.addEventListener("scroll",function(){if(!cTick){cTick=true;requestAnimationFrame(function(){cTick=false;updateCompass();});}},{passive:true});
  window.addEventListener("resize",updateCompass,{passive:true});
  updateCompass();
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initMobUx);}else{initMobUx();}
})();
/* Modo oscuro listo de antemano: se prepara con la página en reposo, y al tocar el botón solo se enciende. */
;(function(d,w){var u="/shared/bivec-theme.js?v=20261231v477",y;function trae(){if(y||w.BivecTema)return;y=1;var s=d.createElement("script");s.src=u;s.onload=function(){w.BivecTema&&BivecTema.prepara&&BivecTema.prepara()};d.head.appendChild(s)}
["pointerover","touchstart","focusin"].forEach(function(e){d.addEventListener(e,function(x){x.target.closest&&x.target.closest("[data-bvc-tema]")&&trae()},{passive:true})});
if(matchMedia("(min-width:901px)").matches&&d.querySelector("[data-bvc-tema]")){var f=function(){setTimeout(function(){(w.requestIdleCallback||setTimeout)(trae)},900)};d.readyState==="complete"?f():w.addEventListener("load",f)}})(document,window);
/* Idiomas: lleva a la misma página en otro idioma; si aún no existe, a la portada de ese idioma */
;(function(){var N={es:"Español",en:"English",pt:"Português",fr:"Français"},L=(window.BivecI18n&&window.BivecI18n.getLang)?window.BivecI18n.getLang():(document.documentElement.lang||"es").slice(0,2).toLowerCase(),T={es:"Idioma",en:"Language",pt:"Idioma",fr:"Langue"}[L]||"Idioma",U=/^\/instituciones\/?$/.test(location.pathname)?{es:"/instituciones/",en:"/en/plans/",pt:"/pt/planos/",fr:"/fr/tarifs/"}:{es:"/",en:"/en/",pt:"/pt/",fr:"/fr/"};
document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function(a){var k=(a.getAttribute("hreflang")||"").slice(0,2);if(N[k]&&a.getAttribute("hreflang")!=="x-default")try{U[k]=new URL(a.href).pathname}catch(e){}});
function lista(c){return Object.keys(N).map(function(k){return'<a class="'+c+'" href="'+U[k]+'" lang="'+k+'" hreflang="'+k+'"'+(k===L?' aria-current="true"':"")+">"+N[k]+"</a>"}).join("")}
var g='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9s1.3-6.5 3.9-9z"/></svg>';
var A=document.querySelector("#siteHeader .bvc-actions");
if(A&&!A.querySelector(".bvc-lang")){var d=document.createElement("details");d.className="bvc-lang";d.innerHTML='<summary aria-label="'+L.toUpperCase()+" — "+T+": "+(N[L]||"")+'" title="'+T+'">'+g+"<span>"+L.toUpperCase()+'</span></summary><div class="bvc-lang-l">'+lista("bvc-lang-a")+"</div>";A.insertBefore(d,A.querySelector(".bvc-tema"));document.addEventListener("click",function(e){if(d.open&&!d.contains(e.target))d.open=false});d.addEventListener("keydown",function(e){if(e.key==="Escape"){d.open=false;d.firstChild.focus()}})}
var M=document.querySelector("#bvcMobDrawer .bvc-mob-list");
if(M&&!M.querySelector(".bvc-mob-lang")){var m=document.createElement("div");m.id="bvcMobLangs";m.className="bvc-mob-lang";m.setAttribute("role","group");m.setAttribute("aria-label",T);m.innerHTML=lista("");M.appendChild(m)}
})();
/* Protege campos numéricos contra cambios accidentales al deslizar la rueda del ratón en todo el sitio */
;(function(){document.addEventListener("wheel",function(){var a=document.activeElement;if(a&&a.tagName==="INPUT"&&a.type==="number")a.blur();},{passive:true});})();


;(function(){if("serviceWorker"in navigator&&location.protocol==="https:"){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});}})();
/* Pie de página: "© 2026" pasa solo a "© 2026–año actual". No hay que cambiarlo cada enero. */
(function(){var y=new Date().getFullYear();if(y<=2026)return;var f=function(){document.querySelectorAll(".bvc-ftr-bot span").forEach(function(s){s.textContent=s.textContent.replace(/© 2026(?!–)/,"© 2026–"+y)})};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f()})();

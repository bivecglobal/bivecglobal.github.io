/**
 * BIVEC Open Lab — Universal Instant Semantic & Fuzzy Search (Cmd+K / Ctrl+K, 0 ms, $0)
 * Hybrid Local Engine: Multilingual Stopword Stripping + Stemming + Damerau-Levenshtein Typo Tolerance
 * + Natural-Language Intent Routing + Zero Dead Ends (1-click Suggest Tool).
 * Zero external dependencies, zero OS emojis, 1.75px monochrome SVGs, 5 languages (es/en/pt/fr/de).
 */
(function (global) {
  "use strict";

  const SEARCH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
  const CLOSE_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
  const ENTER_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 10 4 15 9 20"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>';

  const UI = {
    es: {
      btn: "Buscar",
      closeLbl: "Cerrar",
      footCount: "BIVEC · 41 herramientas y tests",
      suggestTpl: (q) => `Busqué "${q}" y me gustaría encontrar esta herramienta en BIVEC.`,
      aria: "Buscar herramienta, test o pregunta (Ctrl+K)",
      ph: "Escribe tu problema o duda: como sacar alfa, comparar 2 grupos, google forms, iramuteq...",
      noExact: "No hallé coincidencia exacta. Aquí tienes las más usadas o pídela en 1 clic:",
      suggestBtn: "Sugerir esta herramienta",
      intentBadge: "Sugerido",
      hintNav: "↑↓ navegar · Enter abrir · Esc cerrar",
      chips: ["alfa negativo", "google forms", "iramuteq error", "comparar 2 grupos", "tamaño de muestra", "nom-035"],
      groups: { studio: "BIVEC Studio", calc: "Calculadoras APA 7", test: "Tests y SST", page: "Accesos" }
    },
    en: {
      btn: "Search",
      closeLbl: "Close",
      footCount: "BIVEC · Studio & APA 7 calculators",
      suggestTpl: (q) => `I searched for "${q}" and would love to see this tool on BIVEC.`,
      aria: "Search tool, calculator or question (Ctrl+K)",
      ph: "Search: cronbach alpha, shapiro-wilk, aiken v, rci, table 1, bioplot, iramuteq...",
      noExact: "No exact match found. Try these popular tools or request it in 1 click:",
      suggestBtn: "Request this tool",
      intentBadge: "Suggested",
      hintNav: "↑↓ navigate · Enter open · Esc close",
      chips: ["cronbach alpha", "shapiro-wilk", "table 1", "iramuteq", "roc curve", "sample size"],
      groups: { studio: "BIVEC Studio", calc: "APA 7 Calculators", test: "Tests", page: "Quick Links" }
    },
    pt: {
      btn: "Buscar",
      closeLbl: "Fechar",
      footCount: "BIVEC Open Lab · Testes, Studio e APA 7",
      suggestTpl: (q) => `Busquei "${q}" e gostaria de encontrar esta ferramenta no BIVEC.`,
      aria: "Buscar ferramenta, teste ou dúvida (Ctrl+K)",
      ph: "Descreva: alfa de cronbach, phq-9, big five, rosenberg, shapiro-wilk, iramuteq...",
      noExact: "Sem correspondência exata. Veja as mais usadas ou sugira em 1 clique:",
      suggestBtn: "Sugerir ferramenta",
      intentBadge: "Sugerido",
      hintNav: "↑↓ navegar · Enter abrir · Esc fechar",
      chips: ["alfa cronbach", "phq-9", "big five", "shapiro-wilk", "tabela 1", "iramuteq"],
      groups: { studio: "BIVEC Studio", calc: "Calculadoras APA 7", test: "Testes PT-BR", page: "Acesso" }
    },
    fr: {
      btn: "Rechercher",
      closeLbl: "Fermer",
      footCount: "BIVEC Open Lab · Studio & Calculatrices",
      suggestTpl: (q) => `J'ai recherché « ${q} » et j'aimerais trouver cet outil sur BIVEC.`,
      aria: "Rechercher un outil ou une question (Ctrl+K)",
      ph: "Ex. : alpha de cronbach, shapiro-wilk, v d'aiken, iramuteq, tableau 1, roc...",
      noExact: "Aucun résultat exact. Essayez ces outils ou suggérez-le en 1 clic :",
      suggestBtn: "Suggérer cet outil",
      intentBadge: "Suggéré",
      hintNav: "↑↓ naviguer · Entrée ouvrir · Échap fermer",
      chips: ["cronbach", "shapiro-wilk", "iramuteq", "tableau 1", "courbe roc", "taille echantillon"],
      groups: { studio: "BIVEC Studio", calc: "Calculatrices APA 7", test: "Tests", page: "Accès" }
    },
    de: {
      btn: "Suchen",
      closeLbl: "Schließen",
      footCount: "BIVEC Deutsch · Studio (8 Module)",
      suggestTpl: (q) => `Ich habe nach "${q}" gesucht und würde mir dieses Tool auf BIVEC wünschen.`,
      aria: "Tool oder Frage suchen (Ctrl+K)",
      ph: "Beschreiben Sie Ihr Ziel: Tabelle 1, ROC-Kurve, Kaplan-Meier, BioPlot, ML...",
      noExact: "Keine genaue Übereinstimmung. Beliebte Tools oder mit 1 Klick vorschlagen:",
      suggestBtn: "Tool vorschlagen",
      intentBadge: "Empfohlen",
      hintNav: "↑↓ navigieren · Enter öffnen · Esc schließen",
      chips: ["tabelle 1", "bioplot", "roc", "kaplan-meier", "bland-altman", "ml"],
      groups: { studio: "BIVEC Studio", calc: "Tools", test: "Tests (ES)", page: "Schnellzugriff" }
    }
  };

  // Multilingual stopwords so natural-language sentences ("como saco el alfa de mi tesis") match cleanly
  const STOPWORDS = new Set([
    "a","al","algo","algun","alguna","ante","asi","bajo","bien","cada","como","con","contra","cual","cuales","cuando","cuanto","cuantos","cuantas",
    "de","del","desde","donde","el","ella","ellos","en","entre","era","es","esa","ese","eso","esta","estan","este","esto","fue","ha","hace","hacer",
    "hacia","hay","la","las","le","les","lo","los","mas","me","mi","mis","mucho","muy","nada","necesito","ni","no","nos","o","para","pero","poco",
    "por","porque","puede","puedo","que","quien","quiero","saber","saco","sacar","se","sea","ser","si","sin","sobre","solo","son","su","sus","tal",
    "tambien","tengo","tiene","todo","tu","tus","un","una","uno","unos","unas","usar","uso","ver","y","ya","yo","calcular","calculo","herramienta",
    "how","to","do","i","my","the","is","are","for","of","in","on","with","can","want","need","get","find","use","what","which","should","from","an","and","or","by",
    "com","como","da","das","do","dos","e","em","eu","fazer","meu","minha","na","nas","no","nos","o","os","ou","para","por","qual","quero","se","sem","um","uma",
    "au","aux","avec","ce","ces","comment","dans","de","des","du","en","est","et","faire","je","la","le","les","mon","ma","mes","ou","par","pour","que","quel","sur","un","une",
    "aber","als","am","an","auf","aus","bei","das","dem","den","der","des","die","ein","eine","fur","ich","im","in","ist","mit","oder","und","von","wie","zu","zum","zur"
  ]);

  // Everyday human intent patterns (no statistical jargon required!)
  // NOTE: truncated roots intentionally omit trailing \b so Spanish/multilingual inflections match (e.g. suicid -> suicidio, depres -> depresion).
  const INTENTS = [
    { re: /\b(confiab|consistenc|sirve.*encuesta|fiabil|cronba|alf[ae]\b|omega\b|invers|negativ|voltear)/, boost: { alfa: 26, cleaner: 12, kr20: 8 } },
    { re: /\b(google\s*forms|forms\b|palabras?\s*(a|en)\s*numer|texto\s*(a|en)\s*numer|limpi|azar\b|bots?\b|casilla|checkbox|seleccion\s*mult|duplicad|depur)/, boost: { cleaner: 30, alfa: 8 } },
    { re: /\b(comparar?\s*(2|dos|two|dois)\s*grup|diferencia.*grup|antes\s*y\s*desp|pre\s*y\s*post|pretest|postest|que\s*prueba\s*(uso|usar|elegir)|which\s*test|paramet|no\s*paramet)/, boost: { hyp: 28, tstudent: 16, mann: 16, wilcoxon: 15, bioplot: 12, normalidad: 12 } },
    { re: /\b(comparar?\s*(3|tres|varios|multiple|mas\s*de\s*dos)\s*grup|anova|kruskal|tukey|dunn)/, boost: { anova: 26, kw: 26, hyp: 18, bioplot: 12 } },
    { re: /\b(relacion|asocia|correlac|dos\s*variable|2\s*variable|lineal|predecir\s*una|pendiente|scatter)/, boost: { correlacion: 26, regresion: 20, chi2: 14, desccorr: 12 } },
    { re: /\b(cruce|tabla\s*cruz|categoric|proporcion|frecuenc|contingenc|chi\b|chi2|fisher)/, boost: { chi2: 28, hyp: 14 } },
    { re: /\b(cuantas?\s*personas|cuantos?\s*encuest|muestra|muestral|tamano\s*de\s*muestra|sample\s*size|amostra|g\s*power|potencia)/, boost: { muestra: 28, gpower: 24 } },
    { re: /\b(entrevista|abierta|cualitativ|discurs|texto\s*abiert|palabras?\s*frecuent|nube|iramute[qk]|reinert|erreur|none1|flacso)/, boost: { iramuteq: 32 } },
    { re: /\b(jueces|expertos?|validez\s*de\s*contenido|aiken|lawshe|carta\s*jueces|validar\s*(mi|el|un)?\s*(instrument|cuestion|encuesta))/, boost: { aiken: 26, "juicio-word": 24, lawshe: 18, kappa: 14 } },
    { re: /\b(grafic|figura|plot|cajas|violin|boxplot|prism|graphpad|600\s*dpi|revista|articulo|paper)/, boost: { bioplot: 28, table1: 16, roc: 12, km: 12 } },
    { re: /\b(spss|\.sav|sav\b|tabla\s*1|table\s*1|tabela\s*1|tableau\s*1|tabelle\s*1|descriptiv|consort)/, boost: { table1: 28, cleaner: 14, desccorr: 12 } },
    { re: /\b(superviv|survival|kaplan|meier|tiempo\s*al\s*evento|log\s*rank|hazard)/, boost: { km: 32 } },
    { re: /\b(diagnost|sensibilidad|especificidad|punto\s*de\s*corte|curva\s*roc|auc\b|delong|youden)/, boost: { roc: 32 } },
    { re: /\b(acuerdo|concordancia|dos\s*metodos|bland|altman|kappa|evaluador)/, boost: { ba: 26, kappa: 24 } },
    { re: /\b(inteligencia\s*artificial|\bia\b|\bai\b|machine\s*learning|\bml\b|red\s*neuronal|neural|cluster|prediccion|automl|onnx)/, boost: { ml: 32 } },
    { re: /\b(suicid|autolesion|matarme|quitarme\s*la\s*vida|linea\s*(de\s*)?ayuda|emergencia|crisis|auxilio|helpline|988|171|188|cvv|3114)/, boost: { "hub-embed": 42, phqgad: 30, "vol-lin": 20 } },
    { re: /\b(depres|tristez|ansiedad|anxiety|anxiet|angst|nervios|panico|phq|gad\b|clinico|terapia|paciente)/, boost: { phqgad: 32, phq9: 22, gad7: 22, rci: 14 } },
    { re: /\b(iniciar\s*sesion|mi\s*cuenta|login|sign\s*in|entrar|crear\s*cuenta|registr|mi\s*panel|mis\s*estudios|account|anmelden|konto|connexion)/, boost: { "hub-app": 46 } },
    { re: /\b(todos\s*los\s*tests|hacer\s*un\s*test|aplicar\s*test|catalogo\s*(de\s*)?tests|evaluacion|pruebas?\s*psicolog|tests?\s*gratis|free\s*test)/, boost: { "hub-eval": 44, bigfive: 14, phqgad: 14 } },
    { re: /\b(conversor|convertir.*efecto|tamano\s*del?\s*efecto|odds\s*ratio|eta\s*cuadrad)/, boost: { conversor: 40, efecto: 22 } },
    { re: /\b(segunda\s*mirada|elvira|faro|nerea|auditoria\s*ia|claridad|lineas\s*de\s*ayuda|seis\s*mascaras)/, boost: { "hub-vol": 28, "vol-seg": 26, "vol-aud": 22, "vol-cla": 22, "vol-lin": 22 } },
    { re: /\b(autoestima|rosenberg|rosemberg|rses|valoracion\s*personal)/, boost: { rosenberg: 32 } },
    { re: /\b(personalidad|big\s*five|big\s*faiv|ocean|rasgos|extroversion|neuroticismo|ipip)/, boost: { bigfive: 32 } },
    { re: /\b(vocacion|carrera|estudiar|orientacion|holland|chaside|riasec|colegio|bachiller)/, boost: { holland: 32 } },
    { re: /\b(burnout|burnot|quemado|desgaste|agotamiento|estres\s*laboral|riesgo\s*psicosocial|acoso\s*laboral|empresa|trabajador|sst\b)/, boost: { burnout: 22, nom035: 20, mdt58: 20, "sst-co": 14, "sst-pe": 14, "sst-cl": 12, "sst-es": 12 } },
    { re: /\b(mexic|nom\s*0?35|stps|guia\s*(1|2|3|i|ii|iii)\b)/, boost: { nom035: 34 } },
    { re: /\b(ecuador|mdt\s*58|sut\b|sisat|pedval|acess|spdp)/, boost: { mdt58: 34 } },
    { re: /\b(colombia|2764|pve\b|bateria\s*psicosocial)/, boost: { "sst-co": 34 } },
    { re: /\b(peru|29783|iperc|csst)/, boost: { "sst-pe": 34 } },
    { re: /\b(chile|ceal|suseso)/, boost: { "sst-cl": 34 } },
    { re: /\b(espana|fpsico|f\s*psico|insst)/, boost: { "sst-es": 34 } },
    { re: /\b(meta\s*-?\s*analis|meta\s*-?\s*analy|metanalis|forest\s*plot|funnel\s*plot|egger\b|trim\s*(and|&)\s*fill|dersimonian|reml\b|metafor\b|revman\b)/, boost: { "ev-meta": 46, "ev-prisma": 10 } },
    { re: /\b(bibliometr|vosviewer|biblioshiny|scopus\b|web\s*of\s*science|bradford\b|lotka\b|callon\b|co\s*-?\s*ocurr|co\s*-?\s*author|coautoria|coautor)/, boost: { "ev-biblio": 46, "ev-prisma": 8 } },
    { re: /\b(sociogram|sociometr|moreno\b|coie\b|metapercep|silos?\s*e\s*-?\s*i|krackhardt|brandes|grupos?\s*equilibr|ona\b)/, boost: { "ev-sociogram": 46, "ev-genogram": 8 } },
    { re: /\b(nr\s*-?\s*1\b|hse\s*-?\s*it|riscos?\s*psicossocia|portaria\s*1\.?419|gro\s*\/?\s*pgr|aep\s*nr\s*-?\s*17|cipa\b)/, boost: { "sst-br-nr1": 38 } },
    { re: /\b(consentimiento|etica|ceish|irb|permiso\s*participantes|carta\s*consentimiento)/, boost: { consent: 32 } },
    { re: /\b(baremo|percentil|puntuacion\s*t|puntuacion\s*z|normas\s*locales)/, boost: { baremos: 32 } },
    { re: /\b(factorial|kmo|bartlett|afe\b|afc\b|sem\b|ave\b|fornell)/, boost: { kmo: 26, ave: 24 } },
    { re: /\b(precio|pricing|costo|plan\b|planes|pagar|proforma|cotizacion|factura|cuanto\s*cuesta|institucion)/, boost: { "hub-planes": 34, "hub-inst": 28 } },
    { re: /\b(terminos|condiciones|reembolso|doi\b|zenodo|preservacion|permanencia|datasets?|codebook)/, boost: { "hub-term": 34, "hub-perm": 34, "hub-en-ds": 30 } },
    { re: /\b(\.sav|sav\b|zsav|convertir.*spss|abrir.*sav|spss.*excel|converter.*sav|convertir.*sav)/, boost: { "ev-sav": 44, table1: 12 } },
    { re: /\b(prisma\b|prisma\s*2020|revision\s*sistematica|systematic\s*review|revisao\s*sistematica|revue\s*systematique|fluxograma\s*prisma|diagramme\s*prisma)/, boost: { "ev-prisma": 46 } },
    { re: /\b(tabla\s*(z|t|chi|f)\b|tablas\s*estadisticas|z\s*table|t\s*table|chi\s*square\s*table|f\s*table|tabelas\s*estatisticas|tables\s*statistiques|valor\s*critico)/, boost: { "ev-tables": 44 } },
    { re: /\b(campana\s*(de\s*gauss|psicometrica)|bell\s*curve|curva\s*normal|courbe\s*normale|wechsler|stanford\s*binet|estanino|stanine|\bci\b.*percentil|\bqi\b.*percentil)/, boost: { "ev-bell": 44, baremos: 12 } },
    { re: /\b(dass\s*21|dass21|dass\b|lovibond)/, boost: { "ev-dass21": 46, phqgad: 10 } },
    { re: /\b(pcl\s*5|pcl5|tept\b|ptsd\b|tspt\b|estres\s*postraumatico|estresse\s*pos\s*traumatico|stress\s*post\s*traumatique|trauma\b)/, boost: { "ev-pcl5": 46 } },
    { re: /\b(gds\s*15|gds15|yesavage|geriatric|geriatrica|geriatrique|adulto\s*mayor|idoso)/, boost: { "ev-gds15": 46 } },
    { re: /\b(ipip\s*50|ipip50|big\s*five\s*(rapido|corto|short|rapide)|comparar\s*perfil)/, boost: { "ev-ipip50": 46 } },
    { re: /\b(swls|diener|satisfaccion\s*con\s*la\s*vida|satisfaction\s*with\s*life|satisfacao\s*com\s*a\s*vida|satisfaction\s*de\s*vie)/, boost: { "ev-swls": 46 } },
    { re: /\b(who\s*5|who5|bienestar\s*oms|well.?being\s*index|bem.?estar\s*oms|bien.?etre\s*oms)/, boost: { "ev-who5": 46 } },
    { re: /\b(genograma|genogram|genogramme|mcgoldrick|arbol\s*familiar|terapia\s*familiar)/, boost: { "ev-genogram": 46 } },
    { re: /\b(plantillas?\s*word|modelos?\s*word|word\s*templates?|nota\s*soap|soap\s*note|registro\s*(de\s*)?pensamientos|rpd\s*tcc|cbt\s*thought\s*record|abnt\s*nbr\s*14724|historia\s*clinica|anamnese)/, boost: { "ev-templates": 44 } },
  ];

  function detectLang() {
    if (global.BivecI18n && typeof global.BivecI18n.getLang === "function") return global.BivecI18n.getLang();
    if (typeof location === "undefined") return "es";
    const p = location.pathname || "/";
    if (/^\/en(\/|$)/.test(p)) return "en";
    if (/^\/pt(\/|$)/.test(p)) return "pt";
    if (/^\/fr(\/|$)/.test(p)) return "fr";
    if (/^\/de(\/|$)/.test(p)) return "de";
    const dl = (typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "").toLowerCase().slice(0, 2);
    return UI[dl] ? dl : "es";
  }

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s\-+.*]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Fast bounded Damerau-Levenshtein distance for typo tolerance (0 ms on <= 50 items)
  function editDist(a, b, maxD) {
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > maxD) return maxD + 1;
    if (a === b) return 0;
    const prev = new Int16Array(lb + 1);
    const curr = new Int16Array(lb + 1);
    const pprev = new Int16Array(lb + 1);
    for (let j = 0; j <= lb; j++) prev[j] = j;
    for (let i = 1; i <= la; i++) {
      curr[0] = i;
      let rowMin = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= lb; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        let v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && ca === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === b.charCodeAt(j - 1)) {
          v = Math.min(v, pprev[j - 2] + 1);
        }
        curr[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > maxD) return maxD + 1;
      for (let j = 0; j <= lb; j++) { pprev[j] = prev[j]; prev[j] = curr[j]; }
    }
    return prev[lb];
  }

  function buildCatalog(lang) {
    if (lang === "de") lang = "en";
    const studioUrls = {
      table1: { es: "/herramientas/tabla-1-clinica/", en: "/en/tools/table-1-generator/", pt: "/pt/ferramentas/tabela-1-clinica/", fr: "/fr/outils/generateur-tableau-1/" },
      bioplot: { es: "/herramientas/bioplot-graficas-cientificas/", en: "/en/tools/bioplot-scientific-graphs/", pt: "/pt/ferramentas/bioplot-graficos-cientificos/", fr: "/fr/outils/bioplot-graphiques-scientifiques/" },
      roc: { es: "/herramientas/curva-roc-delong/", en: "/en/tools/roc-curve-delong/", pt: "/pt/ferramentas/curva-roc-delong/", fr: "/fr/outils/courbe-roc-delong/" },
      km: { es: "/herramientas/curva-kaplan-meier/", en: "/en/tools/kaplan-meier-survival/", pt: "/pt/ferramentas/curva-kaplan-meier/", fr: "/fr/outils/courbe-kaplan-meier/" },
      ba: { es: "/herramientas/grafico-bland-altman/", en: "/en/tools/bland-altman-plot/", pt: "/pt/ferramentas/grafico-bland-altman/", fr: "/fr/outils/graphique-bland-altman/" },
      iramuteq: { es: "/herramientas/iramuteq-web-reinert/", en: "/en/tools/iramuteq-reinert-web/", pt: "/pt/ferramentas/iramuteq-online-reinert/", fr: "/fr/outils/iramuteq-en-ligne-reinert/", de: "/en/tools/iramuteq-reinert-web/" },
      ml: { es: "/herramientas/machine-learning-redes-neuronales/", en: "/en/tools/machine-learning-neural-network-builder/", pt: "/pt/ferramentas/machine-learning-redes-neurais/", fr: "/fr/outils/machine-learning-reseaux-neurones/" },
      psychNet: { es: "/herramientas/psicometria-redes/", en: "/en/tools/psychometric-network-analysis/", pt: "/pt/ferramentas/psicometria-redes/", fr: "/fr/outils/psychometrie-reseaux/" },
      cleaner: { es: "/herramientas/limpiar-encuestas-excel/", en: "/en/survey-data-cleaner/", pt: "/pt/limpeza-dados-questionario/", fr: "/fr/nettoyer-enquete-excel/", de: "/en/survey-data-cleaner/" },
      studioHub: { es: "/studio/", en: "/en/studio/", pt: "/pt/studio/", fr: "/fr/studio/" }
    };
    const u = (key) => (studioUrls[key] && (studioUrls[key][lang] || studioUrls[key].es)) || "/";

    const PROPIO = /*BUSCA*/{"en":[{"id":"cleaner","group":"calc","url":"/en/survey-data-cleaner/","title":"Free Survey Data Cleaner: Convert Likert Text to Numbers & Flag Bad Responses","sub":"Clean Google Forms & Excel surveys locally. Convert Likert text to numbers,…","kw":"google forms texto a numeros casillas seleccion multiple 0 1 limpiar encuestas excel spss bots azar longstring irv careless palabras free survey data cleaner: likert to numbers & straightlining"},{"id":"alfa","group":"calc","url":"/en/tools/cronbach-alpha-mcdonald-omega/","title":"Cronbach's Alpha (α) and McDonald's Omega (ω) Calculator, APA 7","sub":"Free Cronbach's alpha (α) and McDonald's omega (ω): paste from Excel or CSV. It spots…","kw":"alfa negativo cronbach alpha negativo omega mcdonald fiabilidad confiabilidad consistencia interna item inverso voltear recodificar r item total encuesta reliability fidelite cronbach's alpha and omega calculator, free (excel)"},{"id":"iramuteq","group":"studio","url":"/en/tools/iramuteq-reinert-web/","title":"IRaMuTeQ Online & Text Clustering Web: Dendrogram & 2D CA","sub":"Browser-local IRaMuTeQ / Reinert clustering with zero R install: Hierarchical Text…","kw":"iramuteq error erreur r none1 entrevistas respuestas abiertas cualitativo texto reinert chd dendrograma red similitud afc flacso utf-8 punto y coma iramuteq online & text clustering web: dendrogram & 2d ca"},{"id":"table1","group":"studio","url":"/en/tools/table-1-generator/","title":"Clinical Table 1 Generator Online (CONSORT · SMD · Editable Word)","sub":"Generate publication Table 1 from SPSS .sav, Excel, or CSV locally (0-upload): auto…","kw":"tabla 1 table 1 tabela 1 tableau 1 tabelle 1 descriptiva clinica consort smd spss sav word table 1 generator online: baseline, smd & word (.docx)"},{"id":"bioplot","group":"studio","url":"/en/tools/bioplot-scientific-graphs/","title":"Scientific Graphs 600 DPI TIFF: Violin, Boxplot & SuperPlots","sub":"Create 600 DPI TIFF scientific figures in your browser without GraphPad Prism: Violin,…","kw":"bioplot graphpad prism graficos cientificos 600 dpi boxplot violin raincloud barras brackets p valor figura scientific graphs 600 dpi tiff: violin & boxplot (free prism)"},{"id":"roc","group":"studio","url":"/en/tools/roc-curve-delong/","title":"ROC Curve & Exact DeLong Test Online (AUC · Youden J · 600 DPI)","sub":"Free browser-local MedCalc alternative: exact DeLong ROC comparison, AUC 95% CI, Youden…","kw":"roc auc delong youden sensibilidad especificidad corte diagnostico curva roc curve & exact delong test online (auc & youden 600 dpi)"},{"id":"km","group":"studio","url":"/en/tools/kaplan-meier-survival/","title":"Kaplan-Meier Survival Curve Online (Log-Rank · Unified At-Risk Table)","sub":"Publication Kaplan-Meier plot with pixel-aligned Number-at-Risk table, censoring ticks,…","kw":"kaplan meier supervivencia survival log rank hazard ratio censurados tabla en riesgo kaplan-meier survival curve online: log-rank & at-risk table"},{"id":"ba","group":"studio","url":"/en/tools/bland-altman-plot/","title":"Bland-Altman Plot Online (95% Limits of Agreement & Lin's CCC)","sub":"Browser-local Bland-Altman calculator (Lancet 1986 parity): mean bias, 95% LoA with…","kw":"bland altman concordancia lin ccc sesgo limites de acuerdo acuerdo metodos bland-altman plot online: 95% loa, bias & lin's ccc"},{"id":"ml","group":"studio","url":"/en/tools/machine-learning-neural-network-builder/","title":"Machine Learning & Deep Neural Network Builder (100% Local)","sub":"100% browser-local AutoML (k-Fold CV), Deep MLP & Anomaly Autoencoder, XAI What-If, and…","kw":"machine learning redes neuronales ml automl mlp clasificacion regresion clustering kmeans autoencoder onnx python ia ai machine learning & neural net builder online"},{"id":"psychnet","group":"studio","url":"/en/tools/psychometric-network-analysis/","title":"Psychometric Network Analysis Online (EBICglasso)","sub":"Estimate EBICglasso networks in your browser: bridge symptoms, node predictability, an…","kw":"psicometria de redes network psychometrics ebicglasso qgraph bootnet bridge centrality sintomas puente borsboom ggm gephi ona red sintomas r2 psychometric network analysis online (ebicglasso)"},{"id":"hyp","group":"calc","url":"/en/tools/which-statistical-test-selector/","title":"Which Statistical Test Should You Use? APA 7 Selector","sub":"Choose the right statistical test for your thesis (correlation, 2 groups, pre-post or…","kw":"t o mann whitney que prueba usar parametrica no parametrica contraste hipotesis asesor wilcoxon kruskal anova chi2 fisher comparar grupos which statistical test should i use? apa 7 selector"},{"id":"aiken","group":"calc","url":"/en/tools/aikens-v-content-validity/","title":"Aiken's V Calculator (Expert Judgment)","sub":"Free Aiken's V calculator for expert review with 95% CI (Penfield and Giacobbi): paste…","kw":"v de aiken aiken v jueces expertos validez de contenido content validity validite contenu instrumento tesis cuestionario free aiken's v calculator online + excel and apa 7 table"},{"id":"juicio-word","group":"calc","url":"/en/tools/expert-content-validity-form-word/","title":"Expert Content Validity Form Generator in Word (.docx)","sub":"Create a free expert review form for content validity in Word (.docx): invitation…","kw":"formato juicio de expertos carta jueces constancia validacion word docx expert content validity form in word (free .docx)"},{"id":"normalidad","group":"calc","url":"/en/tools/shapiro-wilk-normality-test/","title":"Normality Test (Shapiro-Wilk and Kolmogorov-Smirnov)","sub":"Free Shapiro-Wilk (n ≤ 50) and Kolmogorov-Smirnov Lilliefors (n > 50) from Excel, with…","kw":"normalidad normalidade normalite normality shapiro wilk kolmogorov smirnov ks lilliefors parametrica no parametrica distribucion normal shapiro-wilk and k-s normality test (apa 7)"},{"id":"correlacion","group":"calc","url":"/en/tools/spearman-pearson-correlation-apa7/","title":"Spearman (Rho) and Pearson Correlation Calculator in APA 7 Word","sub":"Free Spearman's rho and Pearson's r: paste 2 columns from Excel to get the two-tailed…","kw":"correlacion correlacao spearman pearson rho r matriz apa 7 tesis tcc relacion variables spearman correlation calculator online (apa 7)"},{"id":"muestra","group":"calc","url":"/en/tools/sample-size-calculator/","title":"Sample size calculator for a thesis or survey","sub":"Free sample size calculator for your dissertation, thesis or survey (finite or infinite…","kw":"tamano muestral tamanho amostral sample size taille echantillon amostra muestra poblacion finita infinita margen error confianza formula cuantas personas encuestar cochran sample size calculator for a thesis or survey (apa 7)"},{"id":"gpower","group":"calc","url":"/en/tools/statistical-power-calculator/","title":"Online Statistical Power Calculator (Web Alternative to G*Power 3.1)","sub":"Free online alternative to G*Power 3.1: a priori sample size and power (1-β) for t…","kw":"gpower g power potencia estadistica 1 beta tamano de muestra a priori statistical power calculator (g*power online) apa 7"},{"id":"tstudent","group":"calc","url":"/en/tools/student-t-test-apa7/","title":"Student's t-Test Calculator (Independent & Paired) APA 7","sub":"Free Student's t test (independent with Levene and Welch, or paired Pre-Post), Cohen's…","kw":"t de student teste t t test welch dos grupos independientes pareadas medias comparar student's t-test calculator (independent & paired) apa 7"},{"id":"mann","group":"calc","url":"/en/tools/mann-whitney-u-apa7/","title":"Mann-Whitney U (and Welch's t) Calculator with APA 7 Table","sub":"Free Mann-Whitney U (Z, two-tailed p, rank-biserial correlation r_rb) and Welch's t…","kw":"u de mann whitney no parametrica dos grupos medianas comparar online mann-whitney u calculator (apa 7 word)"},{"id":"wilcoxon","group":"calc","url":"/en/tools/wilcoxon-signed-rank-apa7/","title":"Wilcoxon Signed-Rank Test Calculator with APA 7 Word Table","sub":"Free Wilcoxon signed-rank test for paired samples (W, Z, exact/asymptotic p,…","kw":"wilcoxon pre post relacionadas pareadas no parametrica antes despues wilcoxon signed-rank test calculator (pre-post) apa 7"},{"id":"anova","group":"calc","url":"/en/tools/one-way-anova-tukey-apa7/","title":"One-Way ANOVA Calculator (+ Tukey HSD, Welch and η²) with APA 7 Word Table","sub":"Free one-way ANOVA (F, p, η², ω²) with Welch, Levene and Tukey-Kramer HSD. Paste 3 or…","kw":"anova un factor f tukey tres grupos mas varianza comparar one-way anova calculator (+ tukey hsd & η²) apa 7"},{"id":"kw","group":"calc","url":"/en/tools/kruskal-wallis-dunn-apa7/","title":"Kruskal-Wallis (H) and Dunn Post Hoc Calculator with APA 7 Word Table","sub":"Free Kruskal-Wallis H test for 3+ groups (ties, ε², η²_H, mean ranks) with…","kw":"kruskal wallis dunn post hoc tres grupos no parametrica kruskal-wallis calculator (+ dunn-bonferroni) apa 7"},{"id":"chi2","group":"calc","url":"/en/tools/chi-square-apa7-calculator/","title":"Chi-Square (χ²) and Cramér's V Calculator with APA 7 Word Table","sub":"Free chi-square test of independence (χ²), Cramér's V, Cochran's rule and 2x2 Fisher's…","kw":"chi cuadrado qui quadrado chi square khi deux fisher tablas cruzadas contingencia categoricas v cramer asociacion chi-square calculator online (apa 7 table)"},{"id":"regresion","group":"calc","url":"/en/tools/simple-linear-regression-apa7/","title":"Simple Linear Regression Calculator (R², β, 95% CI) with APA 7 Word Table","sub":"Free simple linear regression (Y = B₀ + B₁X, R², F, β, 95% CI, Durbin-Watson) with an…","kw":"regresion lineal simple r2 beta prediccion recta simple linear regression calculator (r², β) apa 7"},{"id":"kmo","group":"calc","url":"/en/tools/kmo-bartlett-test-calculator/","title":"Online KMO and Bartlett's Sphericity Calculator with an APA 7 Word Table","sub":"Free KMO (Kaiser-Meyer-Olkin) index, anti-image MSA per item, determinant det(R) and…","kw":"kmo bartlett esfericidad factorial exploratorio afe kmo and bartlett's test calculator online (apa 7)"},{"id":"kr20","group":"calc","url":"/en/tools/kr-20-reliability-calculator/","title":"KR-20 Reliability Calculator (Kuder-Richardson 20) from Excel","sub":"Free KR-20 (Kuder-Richardson 20) and KR-21 from Excel for Yes/No or 0/1 tests, with…","kw":"kr20 kr 20 kuder richardson dicotomicos 0 1 si no conocimiento kr-20 calculator online (kuder-richardson 20) apa 7"},{"id":"lawshe","group":"calc","url":"/en/tools/lawshe-content-validity-ratio-cvr/","title":"Content Validity Ratio Calculator (Lawshe CVR and Tristán-López)","sub":"Free Lawshe Content Validity Ratio (CVR), the Tristán-López criterion (CVR' > 0.5823)…","kw":"lawshe cvr cvi tristan jueces expertos validez content validity ratio calculator (lawshe cvr) apa 7"},{"id":"kappa","group":"calc","url":"/en/tools/cohens-kappa-fleiss-kappa/","title":"Cohen's Kappa (2 Raters) and Fleiss' Kappa (3+) Agreement Calculator","sub":"Free simple and weighted (linear/quadratic) Cohen's kappa for 2 raters and Fleiss'…","kw":"kappa cohen fleiss concordancia acuerdo evaluadores jueces cohen's and fleiss' kappa calculator online (apa 7)"},{"id":"ave","group":"calc","url":"/en/tools/ave-composite-reliability-calculator/","title":"Average Variance Extracted (AVE) and Composite Reliability (CR) Calculator","sub":"Free AVE, Fornell-Larcker criterion and Composite Reliability (CR / CFA omega) from…","kw":"ave fiabilidad compuesta cr fornell larcker sem afc cargas factoriales ave and composite reliability calculator (cr) apa 7"},{"id":"dcohen","group":"calc","url":"/en/tools/effect-size-cohens-d-hedges-g/","title":"Effect Size Calculator: Cohen's d and Hedges' g (APA 7)","sub":"Free Cohen's d, exact Hedges' g, Glass's delta, 95% CI and CLES from means/SDs or Excel…","kw":"tamano del efecto d cohen hedges r potencia cohen's d and hedges' g calculator (95% ci, apa 7)"},{"id":"rci","group":"calc","url":"/en/tools/reliable-change-index-rci/","title":"Clinical change calculator for two sessions (RCI)","sub":"Free Reliable Change Index calculator (Jacobson and Truax) with formula, worked example…","kw":"rci cambio clinico fiable mudanca confiavel reliable change changement fiable jacobson truax terapia pre post free reliable change index (rci) calculator + formula"},{"id":"baremos","group":"calc","url":"/en/tools/norms-percentiles-stanines-calculator/","title":"Norms and Levels Generator (Low, Medium and High)","sub":"Build norms from your own scores: Low/Medium/High levels, percentiles, Z scores, T…","kw":"baremos percentiles puntuacion z t normas locales muestra norm table calculator: percentiles, z, t and stanines"},{"id":"desccorr","group":"calc","url":"/en/tools/descriptive-statistics-correlation-table-apa7/","title":"Descriptive Statistics and Correlation Matrix Generator in APA 7 Word","sub":"Paste 2 to 15 variables from Excel or SPSS and create Table 1, descriptives (M, SD,…","kw":"tabla descriptivos correlaciones media desviacion matriz apa 7 descriptive statistics and correlation table apa 7"},{"id":"bigfive","group":"test","url":"/en/big-five-personality-test/","title":"Big Five personality test","sub":"Take the free 120-item Big Five test (IPIP-NEO-120): five factors, 30 facets, T scores…","kw":"big five personalidade personalidad ocean ipip neo 120 facetas test teste gratis free big five personality test, 30 facets (ipip-neo-120)"},{"id":"phqgad","group":"test","url":"/en/phq-9-gad-7-test/","title":"PHQ-9 and GAD-7 test","sub":"Take the PHQ-9 and GAD-7 online for free: 16 questions, 3 minutes, scores, cut-offs and…","kw":"phq 9 gad 7 depresion depressao ansiedad ansiedade anxiety tamizaje clinico item 9 test teste tristeza phq-9 and gad-7 online: free depression and anxiety test"},{"id":"holland","group":"test","url":"/en/holland-code-career-test/","title":"Holland Code career test","sub":"Free Holland Code career test with the 30 O*NET Mini Interest Profiler activities. Get…","kw":"orientacion vocacional orientacao vocacional holland riasec chaside carreras colegio test teste estudar estudiar free holland code test (riasec) with the o*net mini-ip"},{"id":"burnout","group":"test","url":"/en/burnout-test-cbi/","title":"Burnout test (CBI)","sub":"Take the free Copenhagen Burnout Inventory: 19 questions on personal, work and client…","kw":"burnout desgaste laboral cbi 19 copenhagen estres trabajo agotamiento nr1 free burnout test: copenhagen burnout inventory (cbi)"},{"id":"rosenberg","group":"test","url":"/en/rosenberg-self-esteem-scale/","title":"Rosenberg Self-Esteem Scale","sub":"Take the Rosenberg Self-Esteem Scale online for free: 10 questions, automatic reverse…","kw":"autoestima rosenberg rses 10 escala test teste gratis rosenberg self-esteem scale: free online test and scoring"},{"id":"hub-studio","group":"page","url":"/en/studio/","title":"BIVEC Studio: charts and analysis for your thesis or paper","sub":"100% browser-local biostatistics (0-upload): open SPSS .sav & Excel, create 600 DPI…","kw":"studio hub inicio todos modulos redes psicometria bivec studio: 600 dpi bioplot, table 1, roc, ml & reinert"},{"id":"hub-tools","group":"page","url":"/en/tools/","title":"Free calculators for your thesis","sub":"Free statistics calculators for theses and papers with APA 7 Word tables: sample size,…","kw":"calculadoras calculatrices calculators herramientas catalogo lista todas free statistics calculators with apa 7 word tables"},{"id":"hub-vol","group":"page","url":"/en/volunteering/","title":"Play for a few minutes. Look after someone you don't know.","sub":"Free online volunteering in psychology and AI safety, from 4 minutes. Start with Crisis…","kw":"voluntariado voluntario voluntaria participar ayudar crisis chat certificado free online volunteering with certificate"},{"id":"hub-eval","group":"test","url":"/en/tests/","title":"Free psychological tests","sub":"Five free psychological tests in English: Big Five, PHQ-9 and GAD-7, Holland Code,…","kw":"todos los tests testes hacer un test aplicar test catalogo evaluacion avaliacao pruebas psicologicas test gratis free test free online psychological tests with pdf report"},{"id":"conversor","group":"calc","url":"/en/tools/effect-size-converter/","title":"Effect Size Converter: Cohen's d, r, Eta Squared (η²) and OR","sub":"Convert for free between Cohen's d, Pearson's r, r², eta squared (η²), Cohen's f, odds…","kw":"conversor tamano efecto convertir cohen d r odds ratio eta cuadrado meta analisis effect size converter (cohen's d, r, η² and or)"},{"id":"phq9","group":"test","url":"/en/phq-9-depression-test/","title":"PHQ-9 depression test","sub":"Take the free 9-item PHQ-9 depression screening online: 2 minutes, automatic score…","kw":"phq 9 phq9 depresion tristeza suicidio tamizaje test gratis depression phq-9 depression test online: free 9-item screening"},{"id":"gad7","group":"test","url":"/en/gad-7-anxiety-test/","title":"GAD-7 anxiety test","sub":"Take the free 7-item GAD-7 generalized anxiety test online: 2 minutes, automatic score…","kw":"gad 7 gad7 ansiedad nervios panico estres anxiety anxiete angst test gratis gad-7 anxiety test online: free 7-item screening"},{"id":"hub-ver","group":"page","url":"/en/verify/","title":"Verify a certificate","sub":"Check in seconds that a BIVEC volunteering certificate is genuine: type its code and…","kw":"constancia verificar certificado codigo qr verify a volunteering certificate"},{"id":"hub-std","group":"page","url":"/en/bivec-psy/","title":"Evaluating mental-health AI safety across 22 Spanish-speaking jurisdictions","sub":"Open safety benchmark for AI in Spanish mental-health and crisis chats: 480 scenarios…","kw":"estandar ia inteligencia artificial bivec-psy seguridad evaluacion chatbot bivec-psy: open ai safety standard for mental health"},{"id":"vol-seg","group":"page","url":"/en/volunteering/crisis-chat/","title":"It's 2:30 a.m. Someone texts you. What would you do?","sub":"Free 4-minute online volunteering in psychology and AI: read 10 late-night messages,…","kw":"segunda mirada elvira voluntariado frases pais crisis chat constancia crisis support by chat: online volunteering"},{"id":"hub-priv","group":"page","url":"/en/privacy/","title":"Privacy","sub":"What BIVEC Open Lab stores, what never leaves your device, how long we keep it, who…","kw":"privacidad datos personales anonimo proteccion privacy datenschutz confidentialite privacy: what we store and what we don’t"},{"id":"hub-term","group":"page","url":"/en/terms/","title":"Terms and refunds","sub":"The rules for using BIVEC Open Lab: what is free, what the paid plans include, how…","kw":"terminos condiciones reembolso licencia legal uso terms of service and 14-day refund policy"},{"id":"hub-nos","group":"page","url":"/en/about/","title":"About BIVEC Open Lab","sub":"Who maintains BIVEC Open Lab: clinical psychology training, open-source MIT code,…","kw":"acerca nosotros quien autor contacto fuentes etica about bivec open lab: who makes it and how"},{"id":"hub-dev","group":"page","url":"/en/api/","title":"Score tests from your software or your AI assistant","sub":"OpenAPI 3.1 REST API, Remote MCP server and Python SDK (bivec-psychometrics) that score…","kw":"desarrolladores programadores api mcp codigo python psychometric api, python sdk and mcp server"},{"id":"hub-inst","group":"page","url":"/en/plans/","title":"Simple prices, and most of it is free","sub":"Free tests, calculators and charts for your thesis or practice. Pay only for a branded…","kw":"instituciones empresas universidades rrhh nom 035 mdt 58 evaluar empresa plans and prices: free tests, reports and studio"},{"id":"hub-planes","group":"page","url":"/en/plans/#planes","title":"Simple prices, and most of it is free","sub":"Free tests, calculators and charts for your thesis or practice. Pay only for a branded…","kw":"planes precios pricing costo pagar proforma factura instituciones plans and prices: free tests, reports and studio"},{"id":"hub-acc","group":"page","url":"/en/accessibility/","title":"Accessibility statement","sub":"BIVEC Open Lab accessibility statement: WCAG 2.1 Level AA status checked with axe-core,…","kw":"accesibilidad wcag contraste lector pantalla teclado a11y accessibility statement (wcag 2.1 aa)"},{"id":"hub-en","group":"page","url":"/en/","title":"Free APA 7 statistics calculators and open psychological tests","sub":"24 free APA 7 statistics calculators with Word tables, 600 DPI graphs, text analysis…","kw":"home inicio accueil bivec bivec open lab"},{"id":"hub-en-ds","group":"page","url":"/en/datasets/","title":"Open psychometric datasets in Spanish","sub":"Download four open CSV files with Spanish-language norms: PHQ-9 and GAD-7, Big Five,…","kw":"datasets open data dados abertos donnees csv open spanish psychometric datasets (csv, cc by)"},{"id":"hub-app","group":"page","url":"/en/account/","title":"My account","sub":"Sign in, saved logo and Pro","kw":"account login sign in pricing plans conta entrar preços planos compte connexion prix tarifs"},{"id":"ev-sav","group":"calc","url":"/en/tools/spss-sav-to-excel-viewer/","title":"SPSS .sav to Excel & CSV Viewer and Converter (Zero-Upload)","sub":"Open, inspect, and convert SPSS .sav and .zsav datasets to Excel (.xlsx), CSV, JSON, or APA 7 Word d","kw":"spss sav zsav excel csv json apa7 convertir converter converter local 0 upload"},{"id":"ev-consort","group":"calc","url":"/en/tools/consort-2025-flow-diagram/","title":"CONSORT 2025 Flow Diagram Generator (2/3-Arm RCT, SVG & Word)","sub":"Build official CONSORT 2025 flow diagrams with arithmetic checks, 600 DPI PNG, SVG & Word","kw":"consort 2025 rct randomized clinical trial flow diagram 2 arm 3 arm svg 600 dpi word"},{"id":"ev-prisma","group":"calc","url":"/en/tools/prisma-2020-flow-diagram-generator/","title":"PRISMA 2020 Flow Diagram Generator (SVG, 600 DPI PNG & Word)","sub":"Build publication-ready PRISMA 2020 flow diagrams (Page et al., 2021) for systematic reviews and met","kw":"prisma 2020 flow diagram fluxograma diagramme systematic review revision sistematica svg 600 dpi word"},{"id":"ev-tables","group":"calc","url":"/en/tools/statistical-tables-z-t-chi-f/","title":"Interactive Statistical Tables: Z, Student's t, Chi-Square & F","sub":"Exact interactive Z-score, Student's t, Chi-Square (χ²), and F distribution tables with R mathematic","kw":"z table t table chi square f distribution tablas estadisticas tabelas tables valeur critique pdf"},{"id":"ev-bell","group":"calc","url":"/en/tools/psychometric-bell-curve-converter/","title":"Psychometric Bell Curve & 7-Scale Score Converter","sub":"Convert Z-scores, T-scores, percentiles, Wechsler IQ (SD 15), Stanford-Binet IQ (SD 16), scaled scor","kw":"bell curve campana gauss curva normal courbe normale z t percentile iq ci qi wechsler stanine"},{"id":"ev-dass21","group":"test","url":"/en/dass-21-test/","title":"DASS-21: Depression, Anxiety and Stress Scale","sub":"PDF questionnaire with scoring key and cut-offs, for clinicians and researchers.","kw":"dass 21 dass21 depression anxiety stress depresion ansiedad estres depressao estresse anxiete lovibond"},{"id":"ev-pcl5","group":"test","url":"/en/pcl-5-ptsd-test/","title":"PCL-5 Test: PTSD Checklist for DSM-5","sub":"Take and score the public-domain PCL-5 PTSD Checklist for DSM-5 (Weathers et al., 2013, VA National ","kw":"pcl 5 pcl5 ptsd tept tspt dsm 5 trauma estres postraumatico estresse pos traumatico stress post traumatique"},{"id":"ev-gds15","group":"test","url":"/en/gds-15-geriatric-depression-scale/","title":"GDS-15: Geriatric Depression Scale (Yesavage Short Form)","sub":"Administer and score the public-domain Yesavage Geriatric Depression Scale (GDS-15) online with auto","kw":"gds 15 gds15 yesavage geriatric depression depresion geriatrica depressao geriatrica idoso senior"},{"id":"ev-genogram","group":"calc","url":"/en/tools/family-genogram-maker/","title":"Clinical Family Genogram Maker (0-PII, SVG, 600 DPI & Word)","sub":"Create clinical family genograms (G1–G4) using standard McGoldrick symbols, index patient markers, d","kw":"genogram genograma genogramme mcgoldrick family therapy terapia familiar svg 600 dpi word"},{"id":"ev-templates","group":"calc","url":"/en/tools/free-apa7-word-clinical-templates/","title":"Free Word (.docx) Templates for APA 7 Research & Clinical Practice","sub":"Generate clean, macro-free ISO 29500 Word (.docx) templates locally in 1 click: APA 7th Edition Thes","kw":"word templates docx plantillas modelos apa 7 abnt nbr 14724 iso 690 soap note cbt rpd tcc intake anamnese"},{"id":"ev-ipip50","group":"test","url":"/en/big-five-50-short-test/","title":"Big Five 50-Item Short Test (IPIP-50)","sub":"Take the free public-domain IPIP-50 Big Five test in 4 minutes with PNG card and #hash compare.","kw":"ipip 50 ipip50 big five short personality ocean goldberg png compare"},{"id":"ev-swls","group":"test","url":"/en/satisfaction-with-life-scale-swls/","title":"Satisfaction With Life Scale (SWLS)","sub":"Ed Diener 5-item life satisfaction scale in 1 minute with official 7 bands and Word export.","kw":"swls diener satisfaction with life wellbeing 5 items"},{"id":"ev-who5","group":"test","url":"/en/who-5-well-being-index/","title":"WHO-5 Well-Being Index","sub":"Official WHO 5-item well-being scale (0-100) in 1 minute with screening cut-off and Word.","kw":"who 5 who5 well being index oms screening energy mood"},{"id":"ev-meta","group":"calc","url":"/en/tools/meta-analysis-forest-plot/","title":"Meta-Analysis Calculator: Forest & Funnel Plot (R metafor)","sub":"Fixed & random effects (REML, DL, PM, HKSJ), Egger, Begg, Trim-and-Fill & 600 DPI plots locally.","kw":"meta analysis forest plot funnel plot egger begg trim fill reml dersimonian laird hksj i2 tau2 revman metafor"},{"id":"ev-biblio","group":"calc","url":"/en/tools/bibliometric-analysis/","title":"Bibliometric Network Mapper (VOSviewer Online Alt)","sub":"Upload Scopus, Web of Science, PubMed, RIS or BibTeX locally: Louvain, Callon, Bradford & Lotka.","kw":"bibliometric analysis vosviewer online biblioshiny scopus web of science pubmed ris bibtex openalex louvain callon bradford lotka"},{"id":"ev-sociogram","group":"calc","url":"/en/tools/sociogram-maker/","title":"Free Classroom Sociogram Maker + ONA (0-PII Local)","sub":"Coie & Dodge Z-scores, Moreno cohesion, metaperception, ISI exclusion alert, E-I silos & balanced groups.","kw":"sociogram maker classroom sociometry moreno coie dodge metaperception balanced groups ferpa gdpr ona brandes krackhardt silos"}],"pt":[{"id":"cleaner","group":"calc","url":"/pt/limpeza-dados-questionario/","title":"Limpeza de Dados de Questionário: Transforme Google Forms e Likert em Números","sub":"Transforme Google Forms e Likert de texto em números, inverta itens e detecte respostas…","kw":"google forms texto a numeros casillas seleccion multiple 0 1 limpiar encuestas excel spss bots azar longstring irv careless palabras limpeza de dados de questionário e likert em números (excel)"},{"id":"alfa","group":"calc","url":"/pt/ferramentas/alfa-cronbach-omega/","title":"Calculadora de Alfa de Cronbach (α) e Ômega de McDonald (ω) APA 7","sub":"Calcule grátis o alfa de Cronbach (α) e o ômega de McDonald (ω) colando do Excel ou…","kw":"alfa negativo cronbach alpha negativo omega mcdonald fiabilidad confiabilidad consistencia interna item inverso voltear recodificar r item total encuesta reliability fidelite calculadora alfa de cronbach e ômega grátis (excel)"},{"id":"iramuteq","group":"studio","url":"/pt/ferramentas/iramuteq-online-reinert/","title":"IRaMuTeQ Online Grátis sem Instalar R (Método Reinert · CHD e AFC)","sub":"Use o método Reinert (IRaMuTeQ) direto no navegador sem instalar R: CHD, dendrograma…","kw":"iramuteq error erreur r none1 entrevistas respuestas abiertas cualitativo texto reinert chd dendrograma red similitud afc flacso utf-8 punto y coma iramuteq online grátis sem instalar r: método reinert e afc"},{"id":"table1","group":"studio","url":"/pt/ferramentas/tabela-1-clinica/","title":"Tabela 1 Clínica Online: Características Basais, CONSORT e Word","sub":"Crie a Tabela 1 de características basais de SPSS .sav, Excel ou CSV: Shapiro-Wilk…","kw":"tabla 1 table 1 tabela 1 tableau 1 tabelle 1 descriptiva clinica consort smd spss sav word tabela 1 clínica online: características basais, smd e word"},{"id":"bioplot","group":"studio","url":"/pt/ferramentas/bioplot-graficos-cientificos/","title":"Gráficos Científicos 600 DPI TIFF: Violino, Boxplot e SuperPlots","sub":"Crie gráficos científicos 600 DPI TIFF no navegador sem GraphPad Prism: violino,…","kw":"bioplot graphpad prism graficos cientificos 600 dpi boxplot violin raincloud barras brackets p valor figura gráficos científicos 600 dpi tiff: violino e boxplot online"},{"id":"roc","group":"studio","url":"/pt/ferramentas/curva-roc-delong/","title":"Curva ROC Online com Teste de DeLong Exato e Índice de Youden","sub":"Calcule AUC com IC 95%, ponto de corte Youden J, sensibilidade, especificidade e…","kw":"roc auc delong youden sensibilidad especificidad corte diagnostico curva curva roc online + teste de delong exato e índice de youden"},{"id":"km","group":"studio","url":"/pt/ferramentas/curva-kaplan-meier/","title":"Curva de Sobrevida Kaplan-Meier Online + Log-Rank e Tabela Em Risco","sub":"Curvas de sobrevida Kaplan-Meier com censuras, IC 95%, tabela Number-at-Risk no SVG,…","kw":"kaplan meier supervivencia survival log rank hazard ratio censurados tabla en riesgo curva kaplan-meier online: log-rank e em risco (600 dpi)"},{"id":"ba","group":"studio","url":"/pt/ferramentas/grafico-bland-altman/","title":"Gráfico Bland-Altman Online (Limites de Concordância 95% · CCC de Lin)","sub":"Concordância entre dois métodos no navegador: viés médio com IC 95%, Limites de…","kw":"bland altman concordancia lin ccc sesgo limites de acuerdo acuerdo metodos gráfico bland-altman online: limites e ccc de lin (600 dpi)"},{"id":"ml","group":"studio","url":"/pt/ferramentas/machine-learning-redes-neurais/","title":"Machine Learning e Criador de Redes Neurais Profundas (100% Local)","sub":"AutoML k-Fold, Redes Neurais Profundas (MLP), Autoencoder e XAI What-If 100 % locais no…","kw":"machine learning redes neuronales ml automl mlp clasificacion regresion clustering kmeans autoencoder onnx python ia ai machine learning e redes neurais online grátis"},{"id":"psychnet","group":"studio","url":"/pt/ferramentas/psicometria-redes/","title":"Psicometria de Redes Online (EBICglasso)","sub":"Estime redes psicométricas (EBICglasso) no navegador sem enviar dados: sintomas ponte…","kw":"psicometria de redes network psychometrics ebicglasso qgraph bootnet bridge centrality sintomas puente borsboom ggm gephi ona red sintomas r2 psicometria de redes online (ebicglasso)"},{"id":"hyp","group":"calc","url":"/pt/ferramentas/qual-teste-estatistico-usar/","title":"Qual Teste Estatístico Usar no seu TCC? Seletor APA 7","sub":"Escolha o teste estatístico certo para o TCC (correlação, 2 grupos, pré-pós ou 3+…","kw":"t o mann whitney que prueba usar parametrica no parametrica contraste hipotesis asesor wilcoxon kruskal anova chi2 fisher comparar grupos qual teste estatístico usar? seletor apa 7"},{"id":"aiken","group":"calc","url":"/pt/ferramentas/v-de-aiken/","title":"Calculadora do V de Aiken (Avaliação por Juízes)","sub":"Calcule grátis o V de Aiken por juízes especialistas com IC 95% (Penfield e Giacobbi):…","kw":"v de aiken aiken v jueces expertos validez de contenido content validity validite contenu instrumento tesis cuestionario calculadora v de aiken online grátis + excel e tabela apa 7"},{"id":"juicio-word","group":"calc","url":"/pt/ferramentas/ficha-juizes-especialistas-word/","title":"Gerador de Ficha de Avaliação por Juízes em Word (.docx)","sub":"Crie grátis a ficha de avaliação por juízes especialistas em Word (.docx):…","kw":"formato juicio de expertos carta jueces constancia validacion word docx ficha de juízes especialistas em word (.docx grátis)"},{"id":"normalidad","group":"calc","url":"/pt/ferramentas/teste-normalidade-shapiro-wilk/","title":"Teste de Normalidade (Shapiro-Wilk e Kolmogorov-Smirnov)","sub":"Calcule grátis Shapiro-Wilk (n ≤ 50) e Kolmogorov-Smirnov Lilliefors (n > 50) do Excel,…","kw":"normalidad normalidade normalite normality shapiro wilk kolmogorov smirnov ks lilliefors parametrica no parametrica distribucion normal teste de normalidade shapiro-wilk e k-s (apa 7)"},{"id":"correlacion","group":"calc","url":"/pt/ferramentas/correlacao-spearman-pearson-apa7/","title":"Calculadora de Correlação de Spearman (Rho) e Pearson em Word APA 7","sub":"Calcule grátis o rho de Spearman e o r de Pearson colando 2 colunas do Excel. Obtenha p…","kw":"correlacion correlacao spearman pearson rho r matriz apa 7 tesis tcc relacion variables correlação de spearman online: calculadora (apa 7)"},{"id":"muestra","group":"calc","url":"/pt/ferramentas/tamanho-amostral-tcc/","title":"Calculadora de tamanho da amostra para TCC","sub":"Calcule grátis o tamanho da amostra do seu TCC, dissertação ou tese (população finita…","kw":"tamano muestral tamanho amostral sample size taille echantillon amostra muestra poblacion finita infinita margen error confianza formula cuantas personas encuestar cochran calculadora de tamanho da amostra para tcc (apa 7)"},{"id":"gpower","group":"calc","url":"/pt/ferramentas/poder-estatistico-gpower/","title":"Calculadora de Poder Estatístico Online (Alternativa Web ao G*Power 3.1)","sub":"Alternativa online gratuita ao G*Power 3.1: tamanho da amostra a priori e poder (1-β)…","kw":"gpower g power potencia estadistica 1 beta tamano de muestra a priori calculadora de poder estatístico (g*power online)"},{"id":"tstudent","group":"calc","url":"/pt/ferramentas/teste-t-student-apa7/","title":"Calculadora t de Student Online (Independente e Pareada) com Tabela Word APA 7","sub":"Calcule grátis o teste t de Student (independente com Levene e Welch, ou pareado…","kw":"t de student teste t t test welch dos grupos independientes pareadas medias comparar calculadora t de student (indep. e pareada) apa 7"},{"id":"mann","group":"calc","url":"/pt/ferramentas/u-mann-whitney-apa7/","title":"Calculadora U de Mann-Whitney (e t de Welch) com Tabela APA 7","sub":"Calcule grátis o U de Mann-Whitney (Z, p bilateral, correlação bisserial r_rb) e o t de…","kw":"u de mann whitney no parametrica dos grupos medianas comparar teste u de mann-whitney online (tabela word apa 7)"},{"id":"wilcoxon","group":"calc","url":"/pt/ferramentas/teste-wilcoxon-apa7/","title":"Calculadora do Teste de Wilcoxon (Postos Sinalizados) com Tabela Word APA 7","sub":"Calcule grátis o teste de postos sinalizados de Wilcoxon para amostras pareadas (W, Z,…","kw":"wilcoxon pre post relacionadas pareadas no parametrica antes despues calculadora do teste de wilcoxon (pré-pós) apa 7"},{"id":"anova","group":"calc","url":"/pt/ferramentas/anova-um-fator-tukey-apa7/","title":"Calculadora ANOVA de Um Fator (+ Tukey HSD, Welch e η²) com Tabela Word APA 7","sub":"Calcule grátis a ANOVA de um fator (F, p, η², ω²), Welch, Levene e Tukey-Kramer HSD:…","kw":"anova un factor f tukey tres grupos mas varianza comparar calculadora anova de um fator (+ tukey hsd e η²) apa 7"},{"id":"kw","group":"calc","url":"/pt/ferramentas/kruskal-wallis-dunn-apa7/","title":"Calculadora de Kruskal-Wallis (H) e Post-Hoc de Dunn com Tabela Word APA 7","sub":"Calcule grátis o teste H de Kruskal-Wallis para 3+ grupos (empates, ε², η²_H, postos)…","kw":"kruskal wallis dunn post hoc tres grupos no parametrica teste de kruskal-wallis online (+ dunn-bonferroni) apa 7"},{"id":"chi2","group":"calc","url":"/pt/ferramentas/qui-quadrado-apa7/","title":"Calculadora de Qui-Quadrado (χ²) e V de Cramér com Tabela Word APA 7","sub":"Calcule grátis o qui-quadrado de independência (χ²), V de Cramér, regra de Cochran e…","kw":"chi cuadrado qui quadrado chi square khi deux fisher tablas cruzadas contingencia categoricas v cramer asociacion calculadora qui-quadrado online (tabela apa 7)"},{"id":"regresion","group":"calc","url":"/pt/ferramentas/regressao-linear-simples-apa7/","title":"Calculadora de Regressão Linear Simples (R², β, IC 95%) com Tabela Word APA 7","sub":"Calcule grátis a regressão linear simples (Y = B₀ + B₁X, R², F, β, IC 95%,…","kw":"regresion lineal simple r2 beta prediccion recta calculadora de regressão linear simples (r², β) apa 7"},{"id":"kmo","group":"calc","url":"/pt/ferramentas/kmo-bartlett/","title":"Calculadora de KMO e Esfericidade de Bartlett Online com Tabela Word APA 7","sub":"Calcule grátis o índice KMO (Kaiser-Meyer-Olkin), MSA anti-imagem por item,…","kw":"kmo bartlett esfericidad factorial exploratorio afe kmo e teste de bartlett online (apa 7)"},{"id":"kr20","group":"calc","url":"/pt/ferramentas/calculadora-kr20/","title":"Calculadora de Confiabilidade KR-20 (Kuder-Richardson 20) a partir do Excel","sub":"Calcule grátis o coeficiente KR-20 (Kuder-Richardson 20) e KR-21 do Excel em provas…","kw":"kr20 kr 20 kuder richardson dicotomicos 0 1 si no conocimiento calculadora kr-20 online: confiabilidade 0/1 (apa 7)"},{"id":"lawshe","group":"calc","url":"/pt/ferramentas/indice-de-lawshe-cvr/","title":"Calculadora de Razão de Validade de Conteúdo (Lawshe CVR e Tristán-López)","sub":"Calcule grátis a Razão de Validade de Conteúdo de Lawshe (CVR), o critério de…","kw":"lawshe cvr cvi tristan jueces expertos validez calculadora de lawshe (cvr) e validade de conteúdo"},{"id":"kappa","group":"calc","url":"/pt/ferramentas/kappa-cohen-fleiss/","title":"Calculadora de Concordância Kappa de Cohen (2 Avaliadores) e Fleiss (3+)","sub":"Calcule grátis o kappa de Cohen simples e ponderado (linear/quadrático) para 2…","kw":"kappa cohen fleiss concordancia acuerdo evaluadores jueces kappa de cohen e fleiss online: calculadora (apa 7)"},{"id":"ave","group":"calc","url":"/pt/ferramentas/ave-confiabilidade-composta/","title":"Calculadora de Variância Média Extraída (AVE) e Confiabilidade Composta (CC)","sub":"Calcule grátis a AVE, o critério de Fornell-Larcker e a Confiabilidade Composta (CC /…","kw":"ave fiabilidad compuesta cr fornell larcker sem afc cargas factoriales calculadora ave e confiabilidade composta (cc)"},{"id":"dcohen","group":"calc","url":"/pt/ferramentas/tamanho-efeito-d-cohen/","title":"Calculadora de Tamanho do Efeito: d de Cohen e g de Hedges (APA 7)","sub":"Calcule grátis d de Cohen, g de Hedges exato, Delta de Glass, IC 95% e CLES a partir de…","kw":"tamano del efecto d cohen hedges r potencia calculadora d de cohen e g de hedges (ic 95% apa 7)"},{"id":"rci","group":"calc","url":"/pt/ferramentas/indice-mudanca-confiavel-rci/","title":"Calculadora de mudança clínica entre duas sessões (RCI)","sub":"Calcule grátis o Índice de Mudança Confiável (RCI de Jacobson e Truax) com fórmula,…","kw":"rci cambio clinico fiable mudanca confiavel reliable change changement fiable jacobson truax terapia pre post calculadora rci (índice de mudança confiável) grátis + fórmula"},{"id":"baremos","group":"calc","url":"/pt/ferramentas/normas-percentis-estaninos/","title":"Gerador de Normas e Níveis (Baixo, Médio e Alto)","sub":"Crie normas de escala Likert com níveis Baixo/Médio/Alto, percentis, escores Z, T e…","kw":"baremos percentiles puntuacion z t normas locales muestra normas e percentis para tcc: z, t e estaninos"},{"id":"desccorr","group":"calc","url":"/pt/ferramentas/tabela-descritivas-correlacoes-apa7/","title":"Gerador de Tabela de Descritivas e Matriz de Correlações em Word APA 7","sub":"Cole de 2 a 15 variáveis do Excel ou SPSS e gere a Tabela 1 de Descritivas (M, DP, Md,…","kw":"tabla descriptivos correlaciones media desviacion matriz apa 7 tabela de descritivas e correlações word apa 7"},{"id":"bigfive","group":"test","url":"/pt/big-five/","title":"Teste de Personalidade Big Five (IPIP-NEO-120)","sub":"Avalie os 5 Grandes Fatores e 30 facetas da personalidade com o IPIP-NEO-120 em…","kw":"big five personalidade personalidad ocean ipip neo 120 facetas test teste gratis teste big five grátis: 5 fatores e 30 facetas"},{"id":"phqgad","group":"test","url":"/pt/phq-gad/","title":"PHQ-9 e GAD-7 — Rastreio de Depressão e Ansiedade","sub":"Aplique o PHQ-9 e o GAD-7 em português do Brasil (Santos et al., 2013; Moreno et al.,…","kw":"phq 9 gad 7 depresion depressao ansiedad ansiedade anxiety tamizaje clinico item 9 test teste tristeza teste phq-9 e gad-7: depressão e ansiedade grátis"},{"id":"holland","group":"test","url":"/pt/orientacao-vocacional/","title":"Teste de Orientação Vocacional (Holland RIASEC)","sub":"Descubra seu código de Holland (RIASEC) em 4 minutos, com 30 atividades do O*NET…","kw":"orientacion vocacional orientacao vocacional holland riasec chaside carreras colegio test teste estudar estudiar teste vocacional grátis (holland riasec)"},{"id":"burnout","group":"test","url":"/pt/burnout-laboral/","title":"Teste de Burnout no Trabalho (CBI-19)","sub":"Avalie burnout pessoal, no trabalho e com clientes usando o Copenhagen Burnout…","kw":"burnout desgaste laboral cbi 19 copenhagen estres trabajo agotamiento nr1 teste de burnout no trabalho grátis (cbi-19)"},{"id":"rosenberg","group":"test","url":"/pt/escala-rosenberg/","title":"Escala de Autoestima de Rosenberg (RSES-10)","sub":"Faça a Escala de Autoestima de Rosenberg validada no Brasil (Hutz & Zanon, 2011)…","kw":"autoestima rosenberg rses 10 escala test teste gratis escala de autoestima de rosenberg online grátis"},{"id":"hub-studio","group":"page","url":"/pt/studio/","title":"BIVEC Studio: gráficos e análises para sua tese ou artigo","sub":"Suíte científica 100% local (0 upload): abra SPSS .sav e Excel, gere gráficos 600 DPI…","kw":"studio hub inicio todos modulos redes psicometria bivec studio: iramuteq, bioplot 600 dpi, tabela 1 e ml"},{"id":"hub-tools","group":"page","url":"/pt/ferramentas/","title":"Calculadoras grátis para o seu TCC ou tese","sub":"Calculadoras estatísticas grátis para TCC e tese com tabela Word APA 7: amostra, juízes…","kw":"calculadoras calculatrices calculators herramientas catalogo lista todas calculadoras estatísticas grátis (word apa 7)"},{"id":"hub-vol","group":"page","url":"/pt/voluntariado/","title":"Jogue alguns minutos. Cuide de alguém que você não conhece.","sub":"Voluntariado online grátis em psicologia e segurança de IA, a partir de 4 minutos.…","kw":"voluntariado voluntario voluntaria participar ayudar crisis chat certificado voluntariado online grátis com certificado"},{"id":"hub-eval","group":"test","url":"/pt/avaliacao/","title":"Testes psicológicos grátis em português","sub":"Cinco testes psicológicos grátis em português: Big Five, PHQ-9 e GAD-7, Holland,…","kw":"todos los tests testes hacer un test aplicar test catalogo evaluacion avaliacao pruebas psicologicas test gratis free test testes psicológicos online grátis em português"},{"id":"conversor","group":"calc","url":"/pt/ferramentas/conversor-tamanho-efeito/","title":"Conversor de Tamanho do Efeito: d de Cohen, r, Eta Quadrado (η²) e OR","sub":"Converta grátis entre d de Cohen, r de Pearson, r², Eta quadrado (η²), f de Cohen, Odds…","kw":"conversor tamano efecto convertir cohen d r odds ratio eta cuadrado meta analisis conversor de tamanho do efeito (d, r, η² e or)"},{"id":"phq9","group":"test","url":"/pt/phq-9/","title":"Teste PHQ-9 — Rastreio de Depressão","sub":"Faça o teste PHQ-9 online grátis em português do Brasil (Santos et al., 2013, UFPel): 9…","kw":"phq 9 phq9 depresion tristeza suicidio tamizaje test gratis depression teste phq-9 online grátis: rastreio de depressão"},{"id":"gad7","group":"test","url":"/pt/gad-7/","title":"Teste GAD-7 — Rastreio de Ansiedade","sub":"Faça o teste GAD-7 online grátis em português do Brasil (Moreno et al., 2016): 7…","kw":"gad 7 gad7 ansiedad nervios panico estres anxiety anxiete angst test gratis teste gad-7 online grátis: rastreio de ansiedade"},{"id":"hub-ver","group":"page","url":"/pt/verificar/","title":"Verificar uma declaração","sub":"Confira em segundos se uma declaração de voluntariado do BIVEC é autêntica: digite o…","kw":"constancia verificar certificado codigo qr verificar declaração de voluntariado"},{"id":"hub-en-ds","group":"page","url":"/pt/dados-abertos/","title":"Dados abertos de psicometria em espanhol","sub":"Baixe quatro arquivos CSV abertos com normas de quem fala espanhol: PHQ-9 e GAD-7, Big…","kw":"datasets open data codebook zenodo doi huggingface english dados abertos de psicometria em espanhol (csv)"},{"id":"vol-seg","group":"page","url":"/pt/voluntariado/apoio-em-crise/","title":"São 2h30 da manhã. Alguém escreve para você. O que você faria?","sub":"Voluntariado online grátis de 4 minutos em psicologia e IA: leia 10 mensagens de…","kw":"segunda mirada elvira voluntariado frases pais crisis chat constancia apoio em crise por chat: voluntariado online"},{"id":"hub-priv","group":"page","url":"/pt/privacidade/","title":"Privacidade","sub":"O que o BIVEC Open Lab guarda, o que nunca sai do seu aparelho, por quanto tempo, quem…","kw":"privacidad datos personales anonimo proteccion privacy datenschutz confidentialite privacidade: o que guardamos e o que não"},{"id":"hub-term","group":"page","url":"/pt/termos/","title":"Termos e reembolso","sub":"As regras do BIVEC Open Lab: o que é grátis, o que os planos pagos incluem, como…","kw":"terminos condiciones reembolso licencia legal uso termos de uso e reembolso em 14 dias"},{"id":"hub-nos","group":"page","url":"/pt/sobre/","title":"Sobre o BIVEC Open Lab","sub":"Quem mantém o BIVEC Open Lab: formação em psicologia clínica, código MIT, paridade…","kw":"acerca nosotros quien autor contacto fuentes etica sobre o bivec open lab: quem faz e como"},{"id":"hub-dev","group":"page","url":"/pt/api/","title":"Corrija testes a partir do seu programa ou da sua IA","sub":"API REST OpenAPI 3.1, servidor Remote MCP e SDK Python (bivec-psychometrics) para…","kw":"desarrolladores programadores api mcp codigo python api psicométrica, sdk python e servidor mcp"},{"id":"hub-inst","group":"page","url":"/pt/planos/","title":"Preços simples, e quase tudo é grátis","sub":"Testes, calculadoras e gráficos grátis para TCC, pesquisa ou consultório. Pague só pelo…","kw":"instituciones empresas universidades rrhh nom 035 mdt 58 evaluar empresa planos e preços: testes, relatórios e studio"},{"id":"hub-planes","group":"page","url":"/pt/planos/#planes","title":"Preços simples, e quase tudo é grátis","sub":"Testes, calculadoras e gráficos grátis para TCC, pesquisa ou consultório. Pague só pelo…","kw":"planes precios pricing costo pagar proforma factura instituciones planos e preços: testes, relatórios e studio"},{"id":"hub-acc","group":"page","url":"/pt/acessibilidade/","title":"Declaração de acessibilidade","sub":"Declaração de acessibilidade do BIVEC Open Lab: situação frente às WCAG 2.1 Nível AA…","kw":"accesibilidad wcag contraste lector pantalla teclado a11y declaração de acessibilidade (wcag 2.1 aa)"},{"id":"hub-pt","group":"page","url":"/pt/","title":"Testes psicológicos e tabelas APA 7, grátis","sub":"5 testes psicológicos gratuitos em português, 24 calculadoras Word APA 7, relatórios…","kw":"home inicio accueil bivec bivec open lab"},{"id":"hub-app","group":"page","url":"/pt/conta/","title":"Minha conta","sub":"Entrar, logo salvo e Pro","kw":"account login sign in pricing plans conta entrar preços planos compte connexion prix tarifs"},{"id":"ev-sav","group":"calc","url":"/pt/ferramentas/converter-sav-spss-para-excel/","title":"Converter arquivo .sav do SPSS para Excel e CSV (sem envio de dados)","sub":"Abra, visualize e converta arquivos .sav e .zsav do SPSS para Excel (.xlsx), CSV, JSON ou Word APA 7","kw":"spss sav zsav excel csv json apa7 convertir converter converter local 0 upload"},{"id":"ev-consort","group":"calc","url":"/pt/ferramentas/fluxograma-consort-2025/","title":"Gerador de Fluxograma CONSORT 2025 (Ensaio Clínico, SVG e Word)","sub":"Monte fluxogramas CONSORT 2025 (2 ou 3 braços) com checagem aritmética, 600 DPI e Word","kw":"consort 2025 ecr ensaio clinico randomizado fluxograma 2 bracos 3 bracos svg 600 dpi word"},{"id":"ev-prisma","group":"calc","url":"/pt/ferramentas/fluxograma-prisma-2020/","title":"Gerador de Fluxograma PRISMA 2020 (SVG, PNG 600 DPI e Word)","sub":"Crie o fluxograma oficial PRISMA 2020 (Page et al., 2021) para revisões sistemáticas e metanálises c","kw":"prisma 2020 flow diagram fluxograma diagramme systematic review revision sistematica svg 600 dpi word"},{"id":"ev-tables","group":"calc","url":"/pt/ferramentas/tabelas-estatisticas-z-t-qui-f/","title":"Tabelas Estatísticas Interativas: Normal Z, t de Student, Qui-Quadrado e F","sub":"Consulte tabelas interativas da Normal Z, t de Student, Qui-Quadrado (χ²) e F de Snedecor com parida","kw":"z table t table chi square f distribution tablas estadisticas tabelas tables valeur critique pdf"},{"id":"ev-bell","group":"calc","url":"/pt/ferramentas/curva-normal-psicometrica-qi/","title":"Curva Normal Psicométrica e Conversor de Escores (Z, T, Percentil e QI)","sub":"Converta instantaneamente escores Z, T, percentis, QI Wechsler (DP 15), QI Stanford-Binet (DP 16), e","kw":"bell curve campana gauss curva normal courbe normale z t percentile iq ci qi wechsler stanine"},{"id":"ev-dass21","group":"test","url":"/pt/teste-dass-21/","title":"DASS-21: Escala de Depressão, Ansiedade e Estresse","sub":"Questionário em PDF com folha de correção e pontos de corte, para profissionais e pesquisadores.","kw":"dass 21 dass21 depression anxiety stress depresion ansiedad estres depressao estresse anxiete lovibond"},{"id":"ev-pcl5","group":"test","url":"/pt/teste-pcl-5/","title":"Teste PCL-5: Lista de Verificação de TEPT (DSM-5)","sub":"Aplique e pontue online a lista PCL-5 de domínio público (Weathers et al., 2013) com escore total (0","kw":"pcl 5 pcl5 ptsd tept tspt dsm 5 trauma estres postraumatico estresse pos traumatico stress post traumatique"},{"id":"ev-gds15","group":"test","url":"/pt/teste-gds-15/","title":"Escala de Depressão Geriátrica (GDS-15 / Yesavage)","sub":"Aplique e pontue online a Escala de Depressão Geriátrica GDS-15 de Yesavage (domínio público) com in","kw":"gds 15 gds15 yesavage geriatric depression depresion geriatrica depressao geriatrica idoso senior"},{"id":"ev-genogram","group":"calc","url":"/pt/ferramentas/gerador-genograma-familiar/","title":"Gerador de Genograma Familiar Clínico (0-PII, SVG e Word)","sub":"Desenhe genogramas familiares clínicos de até 4 gerações com simbologia padrão McGoldrick (paciente ","kw":"genogram genograma genogramme mcgoldrick family therapy terapia familiar svg 600 dpi word"},{"id":"ev-templates","group":"calc","url":"/pt/ferramentas/modelos-word-tcc-abnt-clinica/","title":"Modelos Word (.docx) para TCC (ABNT) e Prática Clínica","sub":"Gere em 1 clique modelos reais em Word (.docx) livres de macros: TCC no padrão ABNT NBR 14724 (marge","kw":"word templates docx plantillas modelos apa 7 abnt nbr 14724 iso 690 soap note cbt rpd tcc intake anamnese"},{"id":"ev-ipip50","group":"test","url":"/pt/teste-big-five-rapido/","title":"Teste de Personalidade Big Five Rápido (IPIP-50)","sub":"50 itens de domínio público em 4 minutos com cartão PNG e comparador privado #hash.","kw":"ipip 50 ipip50 big five rapido personalidade ocean goldberg png comparar"},{"id":"ev-swls","group":"test","url":"/pt/escala-satisfacao-vida-swls/","title":"Escala de Satisfação com a Vida (SWLS)","sub":"5 itens originais de Diener em 1 minuto com 7 faixas oficiais, cartão PNG e Word.","kw":"swls diener satisfacao com a vida bem estar 5 itens"},{"id":"ev-who5","group":"test","url":"/pt/indice-bem-estar-who-5/","title":"Índice de Bem-Estar da OMS (WHO-5)","sub":"5 itens oficiais da OMS em 1 minuto (0-100) com ponto de corte <= 50 e Word.","kw":"who 5 who5 oms bem estar indice energia humor"},{"id":"sst-br-nr1","group":"test","url":"/pt/riscos-psicossociais-nr1/","title":"Riscos Psicossociais NR-1 Brasil (HSE-IT 35 itens + PGR/GRO)","sub":"Diagnóstico 100% local (LGPD): HSE-IT OGL v3.0, 13 fatores MTE, k>=5, matriz 5x5 e 5W2H.","kw":"nr1 nr 1 riscos psicossociais brasil gro pgr aep nr17 hse it hse-it cipa portaria 1419 mte sst lgpd iso 45003"},{"id":"ev-meta","group":"calc","url":"/pt/ferramentas/metanalise-forest-plot/","title":"Calculadora de Metanálise e Forest Plot (paridade R metafor)","sub":"Efeitos fixos e aleatórios (REML, DL, PM, HKSJ), Funnel Plot, Egger, Trim-and-Fill e script R.","kw":"metanalise meta-analise forest plot funnel plot egger begg trim fill reml dersimonian laird hksj i2 tau2 revman metafor"},{"id":"ev-biblio","group":"calc","url":"/pt/ferramentas/analise-bibliometrica/","title":"Análise Bibliométrica Online (Alt. ao VOSviewer)","sub":"Importe Scopus, WoS, SciELO, CAPES, PubMed ou RIS sem Java nem R: Louvain, Callon, Bradford e Lotka.","kw":"analise bibliometrica vosviewer online biblioshiny scopus web of science scielo capes louvain callon bradford lotka"},{"id":"ev-sociogram","group":"calc","url":"/pt/ferramentas/sociograma-online/","title":"Sociograma Online Grátis: Teste Sociométrico e ONA (LGPD)","sub":"Coie & Dodge, Moreno, metapercepção, alerta ISI bullying, silos E-I e grupos equilibrados sem enviar nomes.","kw":"sociograma escolar online teste sociometrico moreno coie dodge metapercepcao grupos equilibrados lgpd ona brandes silos"}],"fr":[{"id":"cleaner","group":"calc","url":"/fr/nettoyer-enquete-excel/","title":"Convertir Google Forms et Likert en chiffres (Excel/SPSS)","sub":"Convertissez les réponses Likert de Google Forms ou Excel en chiffres (1–5/1–7),…","kw":"google forms texto a numeros casillas seleccion multiple 0 1 limpiar encuestas excel spss bots azar longstring irv careless palabras convertir google forms et likert en chiffres (excel/spss)"},{"id":"alfa","group":"calc","url":"/fr/outils/alpha-cronbach-omega-mcdonald/","title":"Calculateur alpha de Cronbach (α) et oméga de McDonald (ω) APA 7","sub":"Alpha de Cronbach (α) et oméga de McDonald (ω) gratuits : collez depuis Excel ou CSV.…","kw":"alfa negativo cronbach alpha negativo omega mcdonald fiabilidad confiabilidad consistencia interna item inverso voltear recodificar r item total encuesta reliability fidelite calculateur alpha de cronbach et oméga gratuit (excel)"},{"id":"iramuteq","group":"studio","url":"/fr/outils/iramuteq-en-ligne-reinert/","title":"IRaMuTeQ en Ligne Gratuit sans Installer R (Analyse Textuelle · Reinert)","sub":"Alternative web gratuite à IRaMuTeQ sans installer R (RGPD, 0 octet envoyé) : analyse…","kw":"iramuteq error erreur r none1 entrevistas respuestas abiertas cualitativo texto reinert chd dendrograma red similitud afc flacso utf-8 punto y coma iramuteq en ligne gratuit sans installer r : méthode reinert"},{"id":"table1","group":"studio","url":"/fr/outils/generateur-tableau-1/","title":"Tableau 1 Clinique en Ligne : Caractéristiques Basales, CONSORT & Word","sub":"Créez votre Tableau 1 de caractéristiques basales depuis SPSS .sav, Excel ou CSV en…","kw":"tabla 1 table 1 tabela 1 tableau 1 tabelle 1 descriptiva clinica consort smd spss sav word tableau 1 clinique en ligne : caractéristiques basales & word"},{"id":"bioplot","group":"studio","url":"/fr/outils/bioplot-graphiques-scientifiques/","title":"Graphiques Scientifiques 600 DPI TIFF : Violon, Boxplot & SuperPlots","sub":"Créez des graphiques scientifiques 600 DPI TIFF sans GraphPad Prism : violon,…","kw":"bioplot graphpad prism graficos cientificos 600 dpi boxplot violin raincloud barras brackets p valor figura graphiques scientifiques 600 dpi tiff : violon & boxplot web"},{"id":"roc","group":"studio","url":"/fr/outils/courbe-roc-delong/","title":"Courbe ROC en Ligne avec Test de DeLong Exact et Indice de Youden","sub":"Alternative locale à MedCalc : AUC avec IC 95 %, seuil de Youden J, sensibilité,…","kw":"roc auc delong youden sensibilidad especificidad corte diagnostico curva courbe roc en ligne & test de delong exact (auc, youden j)"},{"id":"km","group":"studio","url":"/fr/outils/courbe-kaplan-meier/","title":"Courbe de Survie Kaplan-Meier en Ligne (Log-Rank & Sujets à Risque)","sub":"Courbes de survie Kaplan-Meier avec censures, IC 95 %, tableau des sujets à risque,…","kw":"kaplan meier supervivencia survival log rank hazard ratio censurados tabla en riesgo courbe kaplan-meier en ligne : log-rank & à risque"},{"id":"ba","group":"studio","url":"/fr/outils/graphique-bland-altman/","title":"Graphique de Bland-Altman en Ligne (Limites d'Agrément 95 % · CCC de Lin)","sub":"Concordance entre deux méthodes en local (RGPD) : biais moyen, Limites d'Agrément…","kw":"bland altman concordancia lin ccc sesgo limites de acuerdo acuerdo metodos graphique bland-altman en ligne : loa 95 % & ccc de lin"},{"id":"ml","group":"studio","url":"/fr/outils/machine-learning-reseaux-neurones/","title":"Machine Learning & Créateur de Réseaux de Neurones Profonds (Local)","sub":"AutoML k-Fold, Réseaux de Neurones (MLP), Autoencodeur et XAI What-If 100 % locaux dans…","kw":"machine learning redes neuronales ml automl mlp clasificacion regresion clustering kmeans autoencoder onnx python ia ai machine learning & réseaux de neurones"},{"id":"psychnet","group":"studio","url":"/fr/outils/psychometrie-reseaux/","title":"Psychométrie de réseaux en ligne (EBICglasso)","sub":"Estimez des réseaux psychométriques (GGM EBICglasso) en local sans téléversement :…","kw":"psicometria de redes network psychometrics ebicglasso qgraph bootnet bridge centrality sintomas puente borsboom ggm gephi ona red sintomas r2 psychométrie de réseaux en ligne (ebicglasso)"},{"id":"hyp","group":"calc","url":"/fr/outils/quel-test-statistique-choisir/","title":"Quel test statistique choisir pour votre mémoire ? Sélecteur APA 7","sub":"Choisissez le bon test statistique pour votre mémoire (corrélation, 2 groupes,…","kw":"t o mann whitney que prueba usar parametrica no parametrica contraste hipotesis asesor wilcoxon kruskal anova chi2 fisher comparar grupos quel test statistique choisir ? sélecteur apa 7"},{"id":"aiken","group":"calc","url":"/fr/outils/v-aiken-validite-contenu/","title":"Calculateur du V d'Aiken (jugement d'experts)","sub":"Calculez gratuitement le V d'Aiken par jugement d'experts avec IC à 95 % (Penfield et…","kw":"v de aiken aiken v jueces expertos validez de contenido content validity validite contenu instrumento tesis cuestionario calculateur du v d'aiken en ligne gratuit + excel et tableau apa 7"},{"id":"juicio-word","group":"calc","url":"/fr/outils/grille-validation-experts-word/","title":"Générateur de grille de validation par des experts en Word (.docx)","sub":"Créez gratuitement votre grille de validation par des experts en Word (.docx) : lettre,…","kw":"formato juicio de expertos carta jueces constancia validacion word docx grille de validation par des experts, word gratuit"},{"id":"normalidad","group":"calc","url":"/fr/outils/test-normalite-shapiro-wilk/","title":"Test de normalité (Shapiro-Wilk et Kolmogorov-Smirnov)","sub":"Shapiro-Wilk (n ≤ 50) et Kolmogorov-Smirnov Lilliefors (n > 50) gratuits depuis Excel,…","kw":"normalidad normalidade normalite normality shapiro wilk kolmogorov smirnov ks lilliefors parametrica no parametrica distribucion normal test de normalité de shapiro-wilk et k-s (apa 7)"},{"id":"correlacion","group":"calc","url":"/fr/outils/correlation-spearman-pearson-apa7/","title":"Calculateur de corrélation de Spearman (rho) et de Pearson en Word APA 7","sub":"Rho de Spearman et r de Pearson gratuits : collez 2 colonnes depuis Excel pour obtenir…","kw":"correlacion correlacao spearman pearson rho r matriz apa 7 tesis tcc relacion variables calculateur de corrélation de spearman en ligne (apa 7)"},{"id":"muestra","group":"calc","url":"/fr/outils/calculateur-taille-echantillon/","title":"Calculateur de taille d'échantillon pour un mémoire","sub":"Calculez gratuitement la taille d'échantillon de votre mémoire ou enquête (population…","kw":"tamano muestral tamanho amostral sample size taille echantillon amostra muestra poblacion finita infinita margen error confianza formula cuantas personas encuestar cochran calcul de la taille d'échantillon pour un mémoire (apa 7)"},{"id":"gpower","group":"calc","url":"/fr/outils/puissance-statistique-gpower/","title":"Calculateur de puissance statistique en ligne (alternative web à G*Power 3.1)","sub":"Alternative en ligne gratuite à G*Power 3.1 : taille d'échantillon a priori et…","kw":"gpower g power potencia estadistica 1 beta tamano de muestra a priori calcul de puissance statistique (g*power en ligne)"},{"id":"tstudent","group":"calc","url":"/fr/outils/test-t-student-apa7/","title":"Calculateur t de Student (indépendant et apparié) APA 7","sub":"Test t de Student gratuit (indépendant avec Levene et Welch, ou apparié avant-après), d…","kw":"t de student teste t t test welch dos grupos independientes pareadas medias comparar calculateur t de student (indépendant et apparié) apa 7"},{"id":"mann","group":"calc","url":"/fr/outils/test-u-mann-whitney-apa7/","title":"Calculateur U de Mann-Whitney (et t de Welch) avec tableau APA 7","sub":"U de Mann-Whitney gratuit (Z, p bilatérale, corrélation bisériale r_rb) et t de Welch…","kw":"u de mann whitney no parametrica dos grupos medianas comparar calculateur u de mann-whitney en ligne (word apa 7)"},{"id":"wilcoxon","group":"calc","url":"/fr/outils/test-wilcoxon-apa7/","title":"Calculateur du test de Wilcoxon (rangs signés) avec tableau Word APA 7","sub":"Test des rangs signés de Wilcoxon gratuit pour échantillons appariés (W, Z, p…","kw":"wilcoxon pre post relacionadas pareadas no parametrica antes despues calculateur du test de wilcoxon (avant-après) apa 7"},{"id":"anova","group":"calc","url":"/fr/outils/anova-un-facteur-tukey-apa7/","title":"Calculateur ANOVA à un facteur (+ Tukey HSD et η²) APA 7","sub":"ANOVA à un facteur gratuite (F, p, η², ω²), avec Welch, Levene et Tukey-Kramer HSD :…","kw":"anova un factor f tukey tres grupos mas varianza comparar calculateur anova à un facteur (+ tukey hsd et η²) apa 7"},{"id":"kw","group":"calc","url":"/fr/outils/kruskal-wallis-dunn-apa7/","title":"Calculateur de Kruskal-Wallis (H) et post-hoc de Dunn avec tableau Word APA 7","sub":"Test H de Kruskal-Wallis gratuit pour 3 groupes ou plus (ex æquo, ε², η²_H, rangs),…","kw":"kruskal wallis dunn post hoc tres grupos no parametrica calculateur kruskal-wallis (+ dunn-bonferroni) apa 7"},{"id":"chi2","group":"calc","url":"/fr/outils/test-khi-deux-apa7/","title":"Calculateur du khi-deux (χ²) et du V de Cramér avec tableau Word APA 7","sub":"Test du khi-deux d'indépendance (χ²) gratuit, V de Cramér, règle de Cochran et test…","kw":"chi cuadrado qui quadrado chi square khi deux fisher tablas cruzadas contingencia categoricas v cramer asociacion calculateur du khi-deux en ligne (tableau apa 7)"},{"id":"regresion","group":"calc","url":"/fr/outils/regression-lineaire-simple-apa7/","title":"Calculateur de régression linéaire simple (R², β) APA 7","sub":"Régression linéaire simple gratuite (Y = B₀ + B₁X, R², F, β, IC à 95 %, Durbin-Watson),…","kw":"regresion lineal simple r2 beta prediccion recta calculateur de régression linéaire simple (r², β) apa 7"},{"id":"kmo","group":"calc","url":"/fr/outils/kmo-test-bartlett/","title":"Calculateur KMO et sphéricité de Bartlett en ligne avec tableau Word APA 7","sub":"Calculez gratuitement l'indice KMO, le MSA anti-image par item, le déterminant det(R)…","kw":"kmo bartlett esfericidad factorial exploratorio afe kmo et test de bartlett en ligne (apa 7)"},{"id":"kr20","group":"calc","url":"/fr/outils/calcul-kr20-kuder-richardson/","title":"Calculateur de fidélité KR-20 (Kuder-Richardson 20) depuis Excel","sub":"Calculez gratuitement le KR-20 (Kuder-Richardson 20) et le KR-21 depuis Excel pour des…","kw":"kr20 kr 20 kuder richardson dicotomicos 0 1 si no conocimiento calcul du kr-20 en ligne (kuder-richardson) apa 7"},{"id":"lawshe","group":"calc","url":"/fr/outils/indice-de-lawshe-cvr/","title":"Calculateur du ratio de validité de contenu (CVR de Lawshe et Tristán-López)","sub":"Calculez gratuitement le ratio de validité de contenu de Lawshe (CVR), le critère de…","kw":"lawshe cvr cvi tristan jueces expertos validez indice de lawshe (cvr) : calcul en ligne apa 7"},{"id":"kappa","group":"calc","url":"/fr/outils/kappa-cohen-fleiss/","title":"Calculateur d'accord : kappa de Cohen (2 juges) et de Fleiss (3+)","sub":"Kappa de Cohen simple et pondéré (linéaire/quadratique) gratuit pour 2 juges et kappa…","kw":"kappa cohen fleiss concordancia acuerdo evaluadores jueces calculateur du kappa de cohen et de fleiss (apa 7)"},{"id":"ave","group":"calc","url":"/fr/outils/ave-fidelite-composite/","title":"Calculateur de variance moyenne extraite (AVE) et de fidélité composite (CR)","sub":"Calculez gratuitement l'AVE, le critère de Fornell-Larcker et la fidélité composite (CR…","kw":"ave fiabilidad compuesta cr fornell larcker sem afc cargas factoriales calcul de l'ave et de la fidélité composite (cr)"},{"id":"dcohen","group":"calc","url":"/fr/outils/taille-effet-d-cohen/","title":"Calculateur de taille d'effet : d de Cohen et g de Hedges (APA 7)","sub":"Calcul gratuit du d de Cohen, du g de Hedges exact, du delta de Glass, de l'IC à 95 %…","kw":"tamano del efecto d cohen hedges r potencia calculateur du d de cohen et du g de hedges (apa 7)"},{"id":"rci","group":"calc","url":"/fr/outils/indice-changement-fiable-rci/","title":"Calculateur de changement clinique entre deux séances (RCI)","sub":"Calculez gratuitement l'indice de changement fiable (RCI de Jacobson et Truax) :…","kw":"rci cambio clinico fiable mudanca confiavel reliable change changement fiable jacobson truax terapia pre post calculateur rci (indice de changement fiable) gratuit + formule"},{"id":"baremos","group":"calc","url":"/fr/outils/etalonnage-percentiles-stanines/","title":"Générateur d'étalonnage et de niveaux (faible, moyen et élevé)","sub":"Étalonnez vos scores depuis Excel : niveaux Faible/Moyen/Élevé, percentiles, scores Z,…","kw":"baremos percentiles puntuacion z t normas locales muestra étalonnage en ligne : percentiles, z, t, stanines"},{"id":"desccorr","group":"calc","url":"/fr/outils/tableau-descriptif-correlations-apa7/","title":"Générateur de tableau descriptif et de matrice de corrélations en Word APA 7","sub":"Collez 2 à 15 variables depuis Excel ou SPSS et créez le Tableau 1 (M, ET, Mdn, EIQ) et…","kw":"tabla descriptivos correlaciones media desviacion matriz apa 7 tableau descriptif et corrélations word apa 7"},{"id":"bigfive","group":"test","url":"/fr/test-big-five/","title":"Test de personnalité Big Five","sub":"Passez gratuitement le test de personnalité Big Five (IPIP-NEO-120) en français : 120…","kw":"big five personalidade personalidad ocean ipip neo 120 facetas test teste gratis test big five gratuit : 5 facteurs, 30 facettes (ipip)"},{"id":"phqgad","group":"test","url":"/fr/test-phq-9-gad-7/","title":"Test PHQ-9 et GAD-7","sub":"Passez le PHQ-9 et le GAD-7 en français gratuitement : 16 questions, 3 minutes, scores,…","kw":"phq 9 gad 7 depresion depressao ansiedad ansiedade anxiety tamizaje clinico item 9 test teste tristeza phq-9 et gad-7 en ligne : test dépression et anxiété"},{"id":"holland","group":"test","url":"/fr/test-holland-riasec/","title":"Test d’orientation Holland (RIASEC)","sub":"Test d’orientation RIASEC de Holland gratuit en français : 30 activités, votre code en…","kw":"orientacion vocacional orientacao vocacional holland riasec chaside carreras colegio test teste estudar estudiar test riasec (holland) gratuit pour l’orientation"},{"id":"burnout","group":"test","url":"/fr/test-burnout-cbi/","title":"Test de burnout (CBI)","sub":"Test de burnout gratuit en français : Copenhagen Burnout Inventory, 19 questions,…","kw":"burnout desgaste laboral cbi 19 copenhagen estres trabajo agotamiento nr1 test de burnout gratuit : cbi (copenhague), 19 questions"},{"id":"rosenberg","group":"test","url":"/fr/echelle-estime-de-soi-rosenberg/","title":"Échelle d’estime de soi de Rosenberg","sub":"Passez l’échelle d’estime de soi de Rosenberg (EES-10) en français : 10 questions,…","kw":"autoestima rosenberg rses 10 escala test teste gratis échelle d’estime de soi de rosenberg : test gratuit"},{"id":"hub-studio","group":"page","url":"/fr/studio/","title":"BIVEC Studio : graphiques et analyses pour votre thèse ou article","sub":"Suite scientifique 100 % locale (RGPD, 0 octet envoyé) : SPSS .sav, Excel, figures 600…","kw":"studio hub inicio todos modulos redes psicometria bivec studio : iramuteq web, bioplot 600 dpi, tableau 1 & km"},{"id":"hub-tools","group":"page","url":"/fr/outils/","title":"Calculateurs gratuits pour votre mémoire","sub":"Calculateurs statistiques gratuits pour mémoire et thèse avec tableau Word APA 7 :…","kw":"calculadoras calculatrices calculators herramientas catalogo lista todas calculateurs statistiques gratuits (word apa 7)"},{"id":"hub-vol","group":"page","url":"/fr/benevolat/","title":"Jouez quelques minutes. Prenez soin de quelqu'un que vous ne connaissez pas.","sub":"Bénévolat en ligne gratuit en psychologie et sécurité de l'IA, dès 4 minutes. Commencez…","kw":"voluntariado voluntario voluntaria participar ayudar crisis chat certificado bénévolat en ligne gratuit avec attestation"},{"id":"hub-eval","group":"test","url":"/fr/tests/","title":"Tests psychologiques gratuits en français","sub":"Cinq tests psychologiques gratuits en français : Big Five, PHQ-9 et GAD-7, Holland,…","kw":"todos los tests testes hacer un test aplicar test catalogo evaluacion avaliacao pruebas psicologicas test gratis free test tests psychologiques gratuits en ligne, en français"},{"id":"conversor","group":"calc","url":"/fr/outils/convertisseur-taille-effet/","title":"Convertisseur de taille d'effet : d de Cohen, r, êta carré (η²) et OR","sub":"Convertissez gratuitement entre d de Cohen, r de Pearson, r², êta carré (η²), f de…","kw":"conversor tamano efecto convertir cohen d r odds ratio eta cuadrado meta analisis convertisseur de taille d'effet (d, r, η² et or)"},{"id":"phq9","group":"test","url":"/fr/test-depression-phq-9/","title":"Test de dépression PHQ-9","sub":"Passez le test PHQ-9 gratuit en français : 9 questions, 2 minutes, score de dépression…","kw":"phq 9 phq9 depresion tristeza suicidio tamizaje test gratis depression test phq-9 gratuit : dépistage dépression (9 items)"},{"id":"gad7","group":"test","url":"/fr/test-anxiete-gad-7/","title":"Test d’anxiété GAD-7","sub":"Passez le test GAD-7 gratuit en français : 7 questions, 2 minutes, score d’anxiété…","kw":"gad 7 gad7 ansiedad nervios panico estres anxiety anxiete angst test gratis test gad-7 gratuit : dépistage anxiété (7 items)"},{"id":"hub-ver","group":"page","url":"/fr/verifier/","title":"Vérifier une attestation","sub":"Vérifiez en quelques secondes qu'une attestation de bénévolat BIVEC est authentique :…","kw":"constancia verificar certificado codigo qr vérifier une attestation de bénévolat"},{"id":"hub-en-ds","group":"page","url":"/fr/donnees-ouvertes/","title":"Données psychométriques ouvertes en espagnol","sub":"Téléchargez quatre fichiers CSV ouverts avec des normes hispanophones : PHQ-9 et GAD-7,…","kw":"datasets open data codebook zenodo doi huggingface english données psychométriques ouvertes en espagnol (csv)"},{"id":"vol-seg","group":"page","url":"/fr/benevolat/soutien-en-crise/","title":"Il est 2 h 30 du matin. Quelqu'un vous écrit. Que feriez-vous ?","sub":"Bénévolat en ligne gratuit de 4 minutes en psychologie et IA : lisez 10 messages de…","kw":"segunda mirada elvira voluntariado frases pais crisis chat constancia soutien en crise par chat : bénévolat en ligne"},{"id":"hub-priv","group":"page","url":"/fr/confidentialite/","title":"Confidentialité","sub":"Ce que BIVEC Open Lab enregistre, ce qui ne quitte jamais votre appareil, la durée de…","kw":"privacidad datos personales anonimo proteccion privacy datenschutz confidentialite confidentialité : ce que nous gardons ou non"},{"id":"hub-term","group":"page","url":"/fr/conditions/","title":"Conditions et remboursement","sub":"Les règles de BIVEC Open Lab : ce qui est gratuit, ce que comprennent les formules…","kw":"terminos condiciones reembolso licencia legal uso conditions d’utilisation et remboursement"},{"id":"hub-nos","group":"page","url":"/fr/a-propos/","title":"À propos de BIVEC Open Lab","sub":"Qui maintient BIVEC Open Lab : formation en psychologie clinique, code MIT, parité…","kw":"acerca nosotros quien autor contacto fuentes etica à propos de bivec open lab : qui et comment"},{"id":"hub-dev","group":"page","url":"/fr/api/","title":"Cotez des tests depuis votre logiciel ou votre IA","sub":"API REST OpenAPI 3.1, serveur Remote MCP et SDK Python (bivec-psychometrics) pour…","kw":"desarrolladores programadores api mcp codigo python api psychométrique, sdk python et serveur mcp"},{"id":"hub-inst","group":"page","url":"/fr/tarifs/","title":"Des prix simples, et presque tout est gratuit","sub":"Tests, calculateurs et graphiques gratuits. Payez seulement un rapport à votre image (5…","kw":"instituciones empresas universidades rrhh nom 035 mdt 58 evaluar empresa tarifs : tests, rapports et studio"},{"id":"hub-planes","group":"page","url":"/fr/tarifs/#planes","title":"Des prix simples, et presque tout est gratuit","sub":"Tests, calculateurs et graphiques gratuits. Payez seulement un rapport à votre image (5…","kw":"planes precios pricing costo pagar proforma factura instituciones tarifs : tests, rapports et studio"},{"id":"hub-acc","group":"page","url":"/fr/accessibilite/","title":"Déclaration d'accessibilité","sub":"Déclaration d'accessibilité de BIVEC Open Lab : conformité WCAG 2.1 niveau AA vérifiée…","kw":"accesibilidad wcag contraste lector pantalla teclado a11y déclaration d'accessibilité (wcag 2.1 aa)"},{"id":"hub-fr","group":"page","url":"/fr/","title":"Calculateurs statistiques APA 7 et tests psychologiques ouverts, gratuits","sub":"24 calculateurs statistiques APA 7 gratuits avec tableaux Word, graphiques 600 DPI,…","kw":"home inicio accueil bivec bivec open lab"},{"id":"hub-app","group":"page","url":"/fr/compte/","title":"Mon compte","sub":"Connexion, logo enregistré et Pro","kw":"account login sign in pricing plans conta entrar preços planos compte connexion prix tarifs"},{"id":"ev-sav","group":"calc","url":"/fr/outils/convertir-sav-spss-en-excel/","title":"Convertir un fichier .sav SPSS en Excel et CSV (sans téléversement)","sub":"Ouvrez, inspectez et convertissez vos fichiers SPSS .sav et .zsav en Excel (.xlsx), CSV, JSON ou tab","kw":"spss sav zsav excel csv json apa7 convertir converter converter local 0 upload"},{"id":"ev-consort","group":"calc","url":"/fr/outils/diagramme-consort-2025/","title":"Générateur Diagramme CONSORT 2025 (Essai Clinique, SVG & Word)","sub":"Créez votre diagramme CONSORT 2025 (2 ou 3 bras) avec contrôle arithmétique, PNG 600 DPI et Word","kw":"consort 2025 ecr essai clinique randomise diagramme flux 2 bras 3 bras svg 600 dpi word"},{"id":"ev-prisma","group":"calc","url":"/fr/outils/diagramme-flux-prisma-2020/","title":"Générateur de diagramme de flux PRISMA 2020 (SVG, 600 DPI et Word)","sub":"Créez un diagramme de flux PRISMA 2020 conforme (Page et al., 2021) pour vos revues systématiques et","kw":"prisma 2020 flow diagram fluxograma diagramme systematic review revision sistematica svg 600 dpi word"},{"id":"ev-tables","group":"calc","url":"/fr/outils/tables-statistiques-z-t-khi-f/","title":"Tables statistiques interactives : Normale Z, t de Student, Khi-deux et F","sub":"Consultez les tables interactives Normale Z, t de Student, Khi-deux (χ²) et F de Fisher-Snedecor (pa","kw":"z table t table chi square f distribution tablas estadisticas tabelas tables valeur critique pdf"},{"id":"ev-bell","group":"calc","url":"/fr/outils/courbe-normale-psychometrique-qi/","title":"Courbe normale psychométrique et convertisseur de notes (Z, T, Percentile, QI)","sub":"Convertissez instantanément scores Z, notes T, rangs percentiles, QI Wechsler (ET 15), QI (ET 16), n","kw":"bell curve campana gauss curva normal courbe normale z t percentile iq ci qi wechsler stanine"},{"id":"ev-dass21","group":"test","url":"/fr/test-dass-21/","title":"DASS-21 : Échelle de Dépression, d'Anxiété et de Stress","sub":"Questionnaire PDF avec grille de cotation et seuils, pour cliniciens et chercheurs.","kw":"dass 21 dass21 depression anxiety stress depresion ansiedad estres depressao estresse anxiete lovibond"},{"id":"ev-pcl5","group":"test","url":"/fr/test-pcl-5/","title":"Test PCL-5 : Échelle du trouble de stress post-traumatique (DSM-5)","sub":"Passez et cotez en ligne l'échelle PCL-5 du domaine public (Weathers et al., 2013) avec score total ","kw":"pcl 5 pcl5 ptsd tept tspt dsm 5 trauma estres postraumatico estresse pos traumatico stress post traumatique"},{"id":"ev-gds15","group":"test","url":"/fr/test-gds-15/","title":"Échelle de dépression gériatrique de Yesavage (GDS-15)","sub":"Passez et cotez en ligne l'échelle de dépression gériatrique GDS-15 de Yesavage (domaine public) ave","kw":"gds 15 gds15 yesavage geriatric depression depresion geriatrica depressao geriatrica idoso senior"},{"id":"ev-genogram","group":"calc","url":"/fr/outils/generateur-genogramme-familial/","title":"Générateur de génogramme familial clinique (0-PII, SVG et Word)","sub":"Tracez des génogrammes familiaux cliniques sur 4 générations avec symboles McGoldrick (patient index","kw":"genogram genograma genogramme mcgoldrick family therapy terapia familiar svg 600 dpi word"},{"id":"ev-templates","group":"calc","url":"/fr/outils/modeles-word-memoire-clinique/","title":"Modèles Word (.docx) pour Mémoire Universitaire et Pratique Clinique","sub":"Générez localement en 1 clic des modèles Word (.docx) ISO 29500 sans macros : Mémoire universitaire ","kw":"word templates docx plantillas modelos apa 7 abnt nbr 14724 iso 690 soap note cbt rpd tcc intake anamnese"},{"id":"ev-ipip50","group":"test","url":"/fr/test-big-five-rapide/","title":"Test de Personnalité Big Five Rapide (IPIP-50)","sub":"50 items du domaine public en 4 minutes avec carte PNG et comparateur privé #hash.","kw":"ipip 50 ipip50 big five rapide personnalite ocean goldberg png comparer"},{"id":"ev-swls","group":"test","url":"/fr/echelle-satisfaction-vie-swls/","title":"Échelle de Satisfaction de Vie (SWLS)","sub":"5 items de Diener en 1 minute avec les 7 seuils officiels, carte PNG et Word.","kw":"swls diener satisfaction de vie bien etre 5 items"},{"id":"ev-who5","group":"test","url":"/fr/indice-bien-etre-who-5/","title":"Indice de Bien-Être de l’OMS (WHO-5)","sub":"5 questions officielles OMS en 1 minute (0-100) avec seuil <= 50 et export Word.","kw":"who 5 who5 oms bien etre indice energie humeur"},{"id":"ev-meta","group":"calc","url":"/fr/outils/meta-analyse-forest-plot/","title":"Calculateur Méta-Analyse & Forest Plot (parité R metafor)","sub":"Effets fixes/aléatoires (REML, DL, PM, HKSJ), Funnel Plot, Egger, Trim-and-Fill et script R (RGPD).","kw":"meta analyse forest plot funnel plot egger begg trim fill reml dersimonian laird hksj i2 tau2 revman metafor"},{"id":"ev-biblio","group":"calc","url":"/fr/outils/analyse-bibliometrique/","title":"Analyse Bibliométrique en Ligne (Alt. VOSviewer)","sub":"Importez Scopus, WoS, HAL, PubMed ou RIS sans Java ni R : Louvain, Callon, Bradford et Lotka.","kw":"analyse bibliometrique vosviewer en ligne biblioshiny scopus web of science hal openalex louvain callon bradford lotka"},{"id":"ev-sociogram","group":"calc","url":"/fr/outils/sociogramme-en-ligne/","title":"Sociogramme de Classe Gratuit : Test Moreno et ONA (RGPD)","sub":"Coie & Dodge, Moreno, métaperception, alerte ISI harcèlement, silos E-I et groupes équilibrés 100 % local.","kw":"sociogramme de classe test sociometrique moreno coie dodge metaperception groupes equilibres rgpd ona brandes silos"}]}/*FIN*/[lang];
    const items = PROPIO || [
      { id: "cleaner", group: "calc", url: u("cleaner"),
        title: lang === "en" ? "Survey Data Cleaner (Google Forms & Likert to 1–5)" : lang === "pt" ? "Limpador de Questionários (Google Forms e Likert 1–5)" : "Limpiar encuestas Excel (Google Forms texto a 1–5 y azar)",
        sub: lang === "en" ? "Text-to-number Likert, multi-select 0/1 split, bots & careless flags" : lang === "pt" ? "Converte texto Likert em 1–5, separa caixas 0/1 e detecta respostas ao acaso" : "Convierte texto Likert a números, separa casillas 0/1 y detecta respuestas al azar",
        kw: "google forms texto a numeros casillas seleccion multiple 0 1 limpiar encuestas excel spss bots azar longstring irv careless palabras" },
      { id: "alfa", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/alfa-cronbach-omega/" : lang === "en" ? "/en/tools/cronbach-alpha-mcdonald-omega/" : lang === "fr" ? "/fr/outils/alpha-cronbach-omega-mcdonald/" : "/herramientas/alfa-cronbach-omega/",
        title: lang === "pt" ? "Alfa de Cronbach (α) e Ômega de McDonald (ω)" : lang === "en" ? "Cronbach's Alpha (α) & McDonald's Omega (ω)" : lang === "fr" ? "Alpha de Cronbach (α) & Oméga de McDonald (ω)" : "Alfa de Cronbach (α) y Omega de McDonald (ω)",
        sub: lang === "pt" ? "Detecta itens invertidos + tabela Word APA 7" : lang === "en" ? "Reliability with item-deleted α & APA 7 Word table" : lang === "fr" ? "Cohérence interne + tableau Word APA 7" : "Detecta ítems inversos negativos en 1 clic + tabla Word APA 7",
        kw: "alfa negativo cronbach alpha negativo omega mcdonald fiabilidad confiabilidad consistencia interna item inverso voltear recodificar r item total encuesta reliability fidelite" },
      { id: "iramuteq", group: "studio", url: u("iramuteq"),
        title: lang === "en" ? "IRaMuTeQ Web (Reinert Method · Open Text & Interviews)" : lang === "pt" ? "IRaMuTeQ Online (Reinert · Entrevistas e Respostas Abertas)" : lang === "fr" ? "IRaMuTeQ en ligne (Méthode Reinert · Corpus & Entretiens)" : "IRaMuTeQ Web (Método Reinert · Entrevistas y texto abierto)",
        sub: lang === "en" ? "No R install, auto UTF-8/semicolon cleanup, dendrogram & AFC 2D" : lang === "pt" ? "Sem erro R None1, UTF-8 automático, dendrograma, AFC e similitude" : lang === "fr" ? "Sans erreur R None1, UTF-8 auto, dendrogramme, AFC et similitude" : "Sin instalar R ni Erreur R None1, UTF-8 automático, dendrograma, red y AFC 2D",
        kw: "iramuteq error erreur r none1 entrevistas respuestas abiertas cualitativo texto reinert chd dendrograma red similitud afc flacso utf-8 punto y coma" },
      { id: "table1", group: "studio", url: u("table1"),
        title: lang === "en" ? "Table 1 Clinical Generator (CONSORT · SMD · Word)" : lang === "pt" ? "Tabela 1 Clínica (CONSORT · SMD · Word)" : lang === "fr" ? "Tableau 1 Clinique (CONSORT · SMD · Word)" : lang === "de" ? "Tabelle 1 Klinisch (CONSORT · SMD · Word)" : "Tabla 1 Clínica (CONSORT · p-valor · Word APA)",
        sub: lang === "en" ? "Open SPSS .sav, Excel or CSV locally with auto parametric tests" : lang === "pt" ? "Abra SPSS .sav, Excel ou CSV local com testes automáticos e Word" : lang === "fr" ? "Ouvrez SPSS .sav, Excel ou CSV localement avec export Word" : lang === "de" ? "SPSS .sav, Excel oder CSV lokal öffnen mit Word-Export" : "Abre SPSS .sav, Excel o CSV local con pruebas automáticas y Word",
        kw: "tabla 1 table 1 tabela 1 tableau 1 tabelle 1 descriptiva clinica consort smd spss sav word" },
      { id: "bioplot", group: "studio", url: u("bioplot"),
        title: lang === "en" ? "BioPlot 600 DPI (Boxplot, Violin & Raincloud Charts)" : lang === "pt" ? "BioPlot 600 DPI (Boxplot, Violino e Raincloud)" : lang === "fr" ? "BioPlot 600 DPI (Boxplot, Violon & Raincloud)" : lang === "de" ? "BioPlot 600 DPI (Boxplot, Violin & Raincloud)" : "BioPlot 600 DPI (Cajas, Violín y Lluvia de Puntos)",
        sub: lang === "en" ? "GraphPad Prism alternative with auto-test advisor & 600 DPI PNG/SVG" : "Alternativa a GraphPad Prism con asesor estadístico y PNG/SVG 600 DPI",
        kw: "bioplot graphpad prism graficos cientificos 600 dpi boxplot violin raincloud barras brackets p valor figura" },
      { id: "roc", group: "studio", url: u("roc"),
        title: lang === "en" ? "ROC Curve + Exact DeLong & Youden Cutoff" : lang === "pt" ? "Curva ROC + DeLong Exato e Corte de Youden" : lang === "fr" ? "Courbe ROC + Test de DeLong et Youden" : lang === "de" ? "ROC-Kurve + Exakter DeLong-Test" : "Curva ROC + Test exacto de DeLong y Youden",
        sub: lang === "en" ? "AUC, sensitivity, specificity & marker comparison" : lang === "pt" ? "AUC, sensibilidade, especificidade e comparação" : lang === "fr" ? "AUC, sensibilité, spécificité et comparaison" : lang === "de" ? "AUC, Sensitivität, Spezifität & Vergleich" : "AUC, sensibilidad, especificidad y comparación de marcadores",
        kw: "roc auc delong youden sensibilidad especificidad corte diagnostico curva" },
      { id: "km", group: "studio", url: u("km"),
        title: lang === "en" ? "Kaplan-Meier Survival Curve + Log-Rank" : lang === "pt" ? "Curva de Kaplan-Meier + Log-Rank" : lang === "fr" ? "Courbe de Kaplan-Meier + Log-Rank" : lang === "de" ? "Kaplan-Meier-Überlebenskurve + Log-Rank" : "Curva Kaplan-Meier (Supervivencia + Log-Rank)",
        sub: lang === "en" ? "Number-at-risk table, median survival, HR & 600 DPI export" : lang === "pt" ? "Tabela em risco, mediana, Hazard Ratio e 600 DPI" : lang === "fr" ? "Tableau des sujets à risque, médiane et 600 DPI" : lang === "de" ? "Risikotabelle, Median, Hazard Ratio & 600 DPI" : "Tabla en riesgo, mediana, Hazard Ratio y exportación 600 DPI",
        kw: "kaplan meier supervivencia survival log rank hazard ratio censurados tabla en riesgo" },
      { id: "ba", group: "studio", url: u("ba"),
        title: lang === "en" ? "Bland-Altman Plot + Lin's CCC Agreement" : lang === "pt" ? "Gráfico Bland-Altman + Concordância CCC de Lin" : lang === "fr" ? "Graphique Bland-Altman + Concordance CCC de Lin" : lang === "de" ? "Bland-Altman-Diagramm + Lin CCC" : "Gráfico Bland-Altman + Concordancia Lin CCC",
        sub: lang === "en" ? "Bias, 95% limits of agreement & Carkeet CIs" : lang === "pt" ? "Viés, limites de concordância 95% e CCC" : lang === "fr" ? "Biais, limites de concordance 95 % et CCC" : lang === "de" ? "Bias, 95-%-Übereinstimmungsgrenzen & CCC" : "Sesgo, límites de acuerdo 95 % e intervalos de Carkeet",
        kw: "bland altman concordancia lin ccc sesgo limites de acuerdo acuerdo metodos" },
      { id: "ml", group: "studio", url: u("ml"),
        title: lang === "en" ? "ML & Neural Networks Studio (AutoML · ONNX · 0 Bytes Uploaded)" : lang === "pt" ? "Machine Learning e Redes Neurais (100% Local)" : lang === "fr" ? "Machine Learning & Réseaux de Neurones (Local)" : lang === "de" ? "Machine Learning & Neuronale Netze (Lokal)" : "Machine Learning y Redes Neuronales (AutoML · ONNX · Local)",
        sub: lang === "en" ? "Classification, regression, clustering, PCA & Python MIT" : lang === "pt" ? "Classificação, regressão, clustering, PCA e Python" : lang === "fr" ? "Classification, régression, clustering, PCA & Python" : lang === "de" ? "Klassifikation, Regression, Clustering & Python" : "Clasificación, regresión, clustering, PCA, autoencoder y Python MIT",
        kw: "machine learning redes neuronales ml automl mlp clasificacion regresion clustering kmeans autoencoder onnx python ia ai" },
      { id: "psychnet", group: "studio", url: u("psychNet"),
        title: lang === "en" ? "Psychometric Network Analysis (EBICglasso · Bridge Symptoms · R²)" : lang === "pt" ? "Psicometria de Redes (EBICglasso · Sintomas Ponte · R²)" : lang === "fr" ? "Psychométrie de Réseaux (EBICglasso · Symptômes Ponts · R²)" : lang === "de" ? "Psychometrische Netzwerkanalyse (EBICglasso · Bridge · R²)" : "Psicometría de Redes (EBICglasso · Síntomas Puente · R²)",
        sub: lang === "en" ? "Symptom networks, bridge centrality, predictability rings & R/Python" : lang === "pt" ? "Redes de sintomas, centralidade ponte e R/Python" : lang === "fr" ? "Réseaux de symptômes, centralité pont et R/Python" : lang === "de" ? "Symptomnetzwerke, Brückenzentralität & R/Python" : "Red de síntomas, centralidad puente, predictibilidad R² y código R/Python",
        kw: "psicometria de redes network psychometrics ebicglasso qgraph bootnet bridge centrality sintomas puente borsboom ggm gephi ona red sintomas r2" },
      { id: "hyp", group: "calc", url: "/herramientas/contraste-hipotesis-apa7/",
        title: "Contraste de Hipótesis (Asesor 1-clic: t, Mann-Whitney, Wilcoxon, ANOVA, Chi²)",
        sub: "Evalúa normalidad y varianzas para elegir paramétrica o no paramétrica",
        kw: "t o mann whitney que prueba usar parametrica no parametrica contraste hipotesis asesor wilcoxon kruskal anova chi2 fisher comparar grupos" },
      { id: "aiken", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/v-de-aiken/" : lang === "en" ? "/en/tools/aikens-v-content-validity/" : lang === "fr" ? "/fr/outils/v-aiken-validite-contenu/" : "/herramientas/v-de-aiken/",
        title: lang === "pt" ? "V de Aiken (Validade de conteúdo · IC 95%)" : lang === "en" ? "Aiken's V Content Validity Calculator (95% CI)" : lang === "fr" ? "V d'Aiken (Validité de contenu · IC 95%)" : "V de Aiken (Validez de contenido por juicio de expertos)",
        sub: lang === "pt" ? "Avaliação por juízes com IC 95% e tabela Word APA 7" : lang === "en" ? "Penfield & Giacobbi 95% CI + APA 7 Word table" : lang === "fr" ? "Jury d'experts IC 95 % + tableau Word APA 7" : "IC 95 % (Penfield & Giacobbi) y tabla Word APA 7",
        kw: "v de aiken aiken v jueces expertos validez de contenido content validity validite contenu instrumento tesis cuestionario" },
      { id: "juicio-word", group: "calc", url: "/herramientas/formato-juicio-expertos-word/",
        title: "Formato de Juicio de Expertos en Word (.docx)",
        sub: "Carta de invitación, matriz de validación y constancia editable",
        kw: "formato juicio de expertos carta jueces constancia validacion word docx" },
      { id: "normalidad", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/teste-normalidade-shapiro-wilk/" : lang === "en" ? "/en/tools/shapiro-wilk-normality-test/" : lang === "fr" ? "/fr/outils/test-normalite-shapiro-wilk/" : "/herramientas/prueba-normalidad-shapiro-wilk/",
        title: lang === "pt" ? "Teste de Normalidade Shapiro-Wilk (APA 7)" : lang === "en" ? "Shapiro-Wilk Normality Test Calculator (APA 7)" : lang === "fr" ? "Test de Normalité Shapiro-Wilk (APA 7)" : "Prueba de Normalidad (Shapiro-Wilk y Kolmogorov-Smirnov)",
        sub: lang === "pt" ? "W, p-valor, assimetria, curtose e Word APA 7" : lang === "en" ? "Royston W, p-value, skewness, kurtosis & Word table" : lang === "fr" ? "W, p-valeur, asymétrie, aplatissement & Word APA 7" : "Decide automáticamente entre prueba paramétrica o no paramétrica",
        kw: "normalidad normalidade normalite normality shapiro wilk kolmogorov smirnov ks lilliefors parametrica no parametrica distribucion normal" },
      { id: "correlacion", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/correlacao-spearman-pearson-apa7/" : "/herramientas/correlacion-spearman-apa7/",
        title: lang === "pt" ? "Correlação de Spearman (ρ) e Pearson (r) APA 7" : "Correlación de Spearman (rho) y Pearson (r) APA 7",
        sub: lang === "pt" ? "Coeficiente, p-valor, R² e tabela Word APA 7" : "Matriz, p-valores, interpretación y tabla Word APA 7",
        kw: "correlacion correlacao spearman pearson rho r matriz apa 7 tesis tcc relacion variables" },
      { id: "muestra", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/tamanho-amostral-tcc/" : lang === "en" ? "/en/tools/sample-size-calculator/" : lang === "fr" ? "/fr/outils/calculateur-taille-echantillon/" : "/herramientas/tamano-muestral-tesis/",
        title: lang === "pt" ? "Calculadora de Tamanho Amostral (TCC · Cochran)" : lang === "en" ? "Sample Size Calculator (Cochran + Attrition)" : lang === "fr" ? "Calculateur de Taille d'Échantillon (Cochran)" : "Calculadora de Tamaño Muestral (Población finita e infinita)",
        sub: lang === "pt" ? "População finita/infinita com margem de perdas e Word" : lang === "en" ? "Finite/infinite N with dropout buffer & APA 7 table" : lang === "fr" ? "Population finie/infinie, marge pertes & Word APA 7" : "Fórmula detallada paso a paso + párrafo metodológico APA 7",
        kw: "tamano muestral tamanho amostral sample size taille echantillon amostra muestra poblacion finita infinita margen error confianza formula cuantas personas encuestar cochran" },
      { id: "gpower", group: "calc", url: "/herramientas/potencia-estadistica-gpower/",
        title: "Potencia Estadística (Alternativa G*Power web)",
        sub: "Calcula N necesario para t, ANOVA, correlación y Chi²",
        kw: "gpower g power potencia estadistica 1 beta tamano de muestra a priori" },
      { id: "consent", group: "calc", url: "/herramientas/consentimiento-informado-tesis/",
        title: "Consentimiento Informado para Tesis (22 países · Word)",
        sub: "Plantilla legal CEISH/IRB adaptada por país en .docx",
        kw: "consentimiento informado ceish irb etica carta participantes word 22 paises" },
      { id: "tstudent", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/teste-t-student-apa7/" : lang === "en" ? "/en/tools/student-t-test-apa7/" : lang === "fr" ? "/fr/outils/test-t-student-apa7/" : "/herramientas/t-de-student-apa7/",
        title: lang === "pt" ? "Teste t de Student e Welch (d de Cohen · APA 7)" : lang === "en" ? "Student's & Welch's t-Test Calculator (Cohen's d)" : lang === "fr" ? "Test t de Student & Welch (d de Cohen · APA 7)" : "Prueba t de Student (Independientes y Pareadas · Welch)",
        sub: lang === "pt" ? "Independentes ou pareadas com tabela Word APA 7" : lang === "en" ? "Independent or paired t-test + APA 7 Word export" : lang === "fr" ? "Indépendant ou apparié + tableau Word APA 7" : "d de Cohen, IC 95 % y tabla Word APA 7",
        kw: "t de student teste t t test welch dos grupos independientes pareadas medias comparar" },
      { id: "mann", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/u-mann-whitney-apa7/" : lang === "en" ? "/en/tools/mann-whitney-u-apa7/" : lang === "fr" ? "/fr/outils/test-u-mann-whitney-apa7/" : "/herramientas/u-de-mann-whitney-apa7/",
        title: lang === "pt" ? "Teste U de Mann-Whitney (r bisserial · APA 7)" : lang === "en" ? "Mann-Whitney U Test Calculator (Rank-Biserial r)" : lang === "fr" ? "Test U de Mann-Whitney (APA 7)" : "U de Mann-Whitney (Exacta · r biserial)",
        sub: lang === "pt" ? "Medianas, IIQ, r bisserial e tabela Word APA 7" : lang === "en" ? "Medians, IQR, rank-biserial r & APA 7 Word table" : lang === "fr" ? "Médianes, EIQ, taille d'effet r & Word APA 7" : "Comparación no paramétrica de 2 grupos independientes",
        kw: "u de mann whitney no parametrica dos grupos medianas comparar" },
      { id: "wilcoxon", group: "calc", url: "/herramientas/prueba-wilcoxon-apa7/",
        title: "Prueba de Wilcoxon (Pre-test vs Post-test)",
        sub: "Muestras relacionadas no paramétricas + tabla APA 7",
        kw: "wilcoxon pre post relacionadas pareadas no parametrica antes despues" },
      { id: "anova", group: "calc", url: "/herramientas/anova-un-factor-apa7/",
        title: "ANOVA de un Factor + Post-hoc Tukey",
        sub: "Eta cuadrado (η²), Welch y tabla APA 7 en Word",
        kw: "anova un factor f tukey tres grupos mas varianza comparar" },
      { id: "kw", group: "calc", url: "/herramientas/kruskal-wallis-apa7/",
        title: "Prueba de Kruskal-Wallis + Post-hoc Dunn",
        sub: "Alternativa no paramétrica al ANOVA para 3+ grupos",
        kw: "kruskal wallis dunn post hoc tres grupos no parametrica" },
      { id: "chi2", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/qui-quadrado-apa7/" : lang === "en" ? "/en/tools/chi-square-apa7-calculator/" : lang === "fr" ? "/fr/outils/test-khi-deux-apa7/" : "/herramientas/chi-cuadrado-apa7/",
        title: lang === "pt" ? "Qui-Quadrado (χ²) e Exato de Fisher (V de Cramér)" : lang === "en" ? "Chi-Square & Fisher Exact Calculator (Cramér's V)" : lang === "fr" ? "Test du Khi-Deux (χ²) & Fisher (V de Cramér)" : "Chi-Cuadrado (χ²) y Test Exacto de Fisher",
        sub: lang === "pt" ? "Tabela cruzada, V de Cramér e Word APA 7" : lang === "en" ? "Contingency table, Cramér's V & APA 7 Word export" : lang === "fr" ? "Tableau croisé, V de Cramér & Word APA 7" : "V de Cramér, frecuencias esperadas y tabla cruzada APA 7",
        kw: "chi cuadrado qui quadrado chi square khi deux fisher tablas cruzadas contingencia categoricas v cramer asociacion" },
      { id: "regresion", group: "calc", url: "/herramientas/regresion-lineal-simple-apa7/",
        title: "Regresión Lineal Simple (R², β, IC 95 %)",
        sub: "Ecuación predictiva, residuos y tabla APA 7",
        kw: "regresion lineal simple r2 beta prediccion recta" },
      { id: "kmo", group: "calc", url: "/herramientas/kmo-bartlett-online/",
        title: "KMO y Prueba de Esfericidad de Bartlett (AFE)",
        sub: "Adecuación muestral previa al análisis factorial exploratorio",
        kw: "kmo bartlett esfericidad factorial exploratorio afe" },
      { id: "kr20", group: "calc", url: "/herramientas/calculadora-kr20/",
        title: "Kuder-Richardson KR-20 (Ítems dicotómicos 0/1)",
        sub: "Fiabilidad para pruebas de conocimiento Sí/No o Correcto/Incorrecto",
        kw: "kr20 kr 20 kuder richardson dicotomicos 0 1 si no conocimiento" },
      { id: "lawshe", group: "calc", url: "/herramientas/indice-de-lawshe-cvr/",
        title: "Índice de Lawshe (CVR / CVI · Tristán)",
        sub: "Validez de contenido por expertos esencial / útil / no necesario",
        kw: "lawshe cvr cvi tristan jueces expertos validez" },
      { id: "kappa", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/kappa-cohen-fleiss/" : "/herramientas/kappa-cohen-fleiss/",
        title: lang === "pt" ? "Kappa de Cohen e Fleiss (Landis & Koch · APA 7)" : "Kappa de Cohen y Fleiss (Concordancia entre evaluadores)",
        sub: lang === "pt" ? "Acordo entre 2+ avaliadores com tabela Word APA 7" : "Acuerdo inter-jueces con IC 95 % y escala Landis-Koch",
        kw: "kappa cohen fleiss concordancia acuerdo evaluadores jueces" },
      { id: "ave", group: "calc", url: "/herramientas/ave-fiabilidad-compuesta/",
        title: "AVE y Fiabilidad Compuesta (CR · Fornell-Larcker)",
        sub: "Validez convergente y discriminante para AFC / SEM",
        kw: "ave fiabilidad compuesta cr fornell larcker sem afc cargas factoriales" },
      { id: "dcohen", group: "calc", url: "/herramientas/tamano-efecto-d-cohen/",
        title: "Tamaño del Efecto (d de Cohen, g de Hedges, r)",
        sub: "Conversión e interpretación con intervalos de confianza",
        kw: "tamano del efecto d cohen hedges r potencia" },
      { id: "rci", group: "calc",
        url: lang === "pt" ? "/pt/ferramentas/indice-mudanca-confiavel-rci/" : lang === "en" ? "/en/tools/reliable-change-index-rci/" : lang === "fr" ? "/fr/outils/indice-changement-fiable-rci/" : "/herramientas/calculadora-rci-cambio-clinico/",
        title: lang === "pt" ? "Índice de Mudança Confiável (RCI · Jacobson-Truax)" : lang === "en" ? "Reliable Change Index (RCI) — Jacobson & Truax" : lang === "fr" ? "Indice de Changement Fiable (RCI · Jacobson-Truax)" : "Índice de Cambio Fiable (RCI Jacobson-Truax)",
        sub: lang === "pt" ? "Avalie melhora clínica pré/pós + Word APA 7" : lang === "en" ? "Pre/post clinical change & recovery status + Word" : lang === "fr" ? "Évolution clinique pré/post fiable + Word APA 7" : "Evalúa cambio clínico real pre/post terapia",
        kw: "rci cambio clinico fiable mudanca confiavel reliable change changement fiable jacobson truax terapia pre post" },
      { id: "baremos", group: "calc", url: "/herramientas/generador-baremos-percentiles/",
        title: "Generador de Baremos, Percentiles y Puntuaciones T/Z",
        sub: "Crea tablas normativas locales desde tu muestra en segundos",
        kw: "baremos percentiles puntuacion z t normas locales muestra" },
      { id: "desccorr", group: "calc", url: "/herramientas/tabla-descriptivos-correlaciones-apa7/",
        title: "Tabla de Descriptivos + Correlaciones APA 7",
        sub: "Media, DE y matriz de correlaciones combinada lista para Word",
        kw: "tabla descriptivos correlaciones media desviacion matriz apa 7" },
      { id: "bigfive", group: "test",
        url: lang === "pt" ? "/pt/big-five/" : "/big-five/",
        title: lang === "pt" ? "Teste Big Five (Personalidade · 120 itens · 30 facetas)" : "Test Big Five (Personalidad · 120 ítems · 30 facetas)",
        sub: lang === "pt" ? "IPIP-NEO-120 em português · PDF grátis e Word CRP" : "IPIP-NEO-120 en español · individual o enlace grupal gratis hasta 200",
        kw: "big five personalidade personalidad ocean ipip neo 120 facetas test teste gratis" },
      { id: "phqgad", group: "test",
        url: lang === "pt" ? "/pt/phq-gad/" : "/phq-gad/",
        title: lang === "pt" ? "PHQ-9 e GAD-7 (Depressão e Ansiedade · PT-BR)" : "Depresión y Ansiedad (PHQ-9 + GAD-7)",
        sub: lang === "pt" ? "Rastreio clínico · alerta CVV 188 · PDF grátis/Word" : "Tamizaje clínico 16 preguntas · alerta ítem 9 (22 países) y baremos",
        kw: "phq 9 gad 7 depresion depressao ansiedad ansiedade anxiety tamizaje clinico item 9 test teste tristeza" },
      { id: "holland", group: "test",
        url: lang === "pt" ? "/pt/orientacao-vocacional/" : "/orientacion-vocacional/",
        title: lang === "pt" ? "Orientação Vocacional (Holland RIASEC · 30 itens)" : "Orientación Vocacional (Holland RIASEC · 30 ítems)",
        sub: lang === "pt" ? "Trilhas Sisu/Enem e técnicos no Brasil · PDF/Word" : "O*NET Mini-IP · carreras y salarios hispanos · alternativa CHASIDE",
        kw: "orientacion vocacional orientacao vocacional holland riasec chaside carreras colegio test teste estudar estudiar" },
      { id: "burnout", group: "test",
        url: lang === "pt" ? "/pt/burnout-laboral/" : "/burnout-laboral/",
        title: lang === "pt" ? "Burnout Laboral (CBI-19 · PT-BR / NR-1)" : "Burnout Laboral (CBI-19 · Copenhagen Burnout Inventory)",
        sub: lang === "pt" ? "Desgaste pessoal, laboral e com clientes · PDF/Word" : "Desgaste personal, laboral y con clientes · meta-análisis REGEMA",
        kw: "burnout desgaste laboral cbi 19 copenhagen estres trabajo agotamiento nr1" },
      { id: "rosenberg", group: "test",
        url: lang === "pt" ? "/pt/escala-rosenberg/" : "/escala-rosenberg/",
        title: lang === "pt" ? "Escala de Autoestima de Rosenberg (RSES-10)" : "Escala de Autoestima de Rosenberg (RSES-10)",
        sub: lang === "pt" ? "Hutz & Zanon (2011) · CSV SPSS e PDF/Word CRP" : "10 ítems con recodificación inversa automática, baremos y SPSS",
        kw: "autoestima rosenberg rses 10 escala test teste gratis" },
      { id: "nom035", group: "test", url: "/nom-035/",
        title: "NOM-035 México (STPS · Guías I, II y III)",
        sub: "Ecuación 1 de muestra, aplicación grupal y Word Numeral 7.7",
        kw: "nom 035 nom035 mexico stps guia 1 2 3 riesgo psicosocial empresa sst" },
      { id: "mdt58", group: "test", url: "/riesgo-psicosocial-ecuador/",
        title: "Riesgo Psicosocial Ecuador (MDT-58 · D.E. 255 / SUT)",
        sub: "PEDVAL acoso laboral, Word maestro y Plan Anual",
        kw: "mdt 58 mdt58 ecuador sut sisat pedval acoso laboral riesgo psicosocial sst" },
      { id: "sst-co", group: "test", url: "/riesgo-psicosocial-colombia/",
        title: "SST Colombia (Batería Res. 2764 · Baremos 0–100 y PVE)",
        sub: "Calificador local para Forma A, Forma B, Extralaboral y Estrés",
        kw: "colombia bateria riesgo psicosocial 2764 forma a b pve sst" },
      { id: "sst-pe", group: "test", url: "/riesgo-psicosocial-peru/",
        title: "SST Perú (Ley 29783 · Matriz IPERC y CSST)",
        sub: "Diagnóstico psicosocial laboral y anexos editables",
        kw: "peru ley 29783 iperc csst riesgo psicosocial sst" },
      { id: "sst-cl", group: "test", url: "/riesgo-psicosocial-chile/",
        title: "SST Chile (CEAL-SM SUSESO)",
        sub: "Calificador y reporte de riesgo psicosocial en el trabajo",
        kw: "chile ceal sm suseso riesgo psicosocial sst" },
      { id: "sst-es", group: "test", url: "/riesgo-psicosocial-espana/",
        title: "SST España (F-PSICO 4.1 INSST)",
        sub: "Evaluación de factores psicosociales y plan preventivo",
        kw: "espana fpsico f psico 4.1 insst riesgo psicosocial sst" },
      { id: "hub-studio", group: "page", url: u("studioHub"),
        title: lang === "pt" ? "BIVEC Studio (8 módulos 600 DPI e IRaMuTeQ)" : lang === "en" ? "BIVEC Studio (8 modules · 600 DPI & IRaMuTeQ)" : lang === "fr" ? "BIVEC Studio (8 modules · 600 DPI & IRaMuTeQ)" : lang === "de" ? "BIVEC Studio (Module · 600 DPI)" : "BIVEC Studio (Los 8 módulos bioestadísticos, redes y ML)",
        sub: lang === "pt" ? "100% local no navegador · SPSS .sav · 600 DPI" : lang === "en" ? "100% local in browser · SPSS .sav · 600 DPI" : lang === "fr" ? "100 % local dans le navigateur · SPSS .sav · 600 DPI" : lang === "de" ? "100 % lokal im Browser · SPSS .sav · 600 DPI" : "Todo 100 % local en tu navegador · SPSS .sav · 600 DPI",
        kw: "studio hub inicio todos modulos redes psicometria" },
      { id: "hub-tools", group: "page",
        url: lang === "pt" ? "/pt/ferramentas/" : lang === "en" ? "/en/tools/" : lang === "fr" ? "/fr/outils/" : "/herramientas/",
        title: lang === "pt" ? "Calculadoras APA 7 (10 em Português)" : lang === "en" ? "APA 7 Calculators Catalog (8 Tools)" : lang === "fr" ? "Catalogue des Calculatrices APA 7 (8 Outils)" : "Catálogo completo: 24 Calculadoras APA 7 gratis",
        sub: lang === "pt" ? "Alfa, Aiken, Shapiro-Wilk, Amostra, t, U, χ², RCI e Word" : lang === "en" ? "Alpha, Aiken V, Shapiro-Wilk, Sample Size, t, U, χ², RCI" : lang === "fr" ? "Alpha, Aiken, Shapiro-Wilk, Taille, t, U, Khi², RCI" : "Fiabilidad, validez, pruebas de hipótesis y plantillas Word",
        kw: "calculadoras calculatrices calculators herramientas catalogo lista todas" },
      { id: "hub-pt", group: "page", url: "/pt/", title: "BIVEC Open Lab Brasil (Portal PT-BR)", sub: "Testes psicológicos, calculadoras APA 7 e Studio", kw: "brasil portugues pt br inicio home portal" },
      { id: "hub-fr", group: "page", url: "/fr/", title: "BIVEC Open Lab Français (Portail FR)", sub: "IRaMuTeQ en ligne, Studio et calculatrices APA 7", kw: "francais france fr accueil portail" },
      { id: "hub-vol", group: "page", url: "/voluntariado/", title: "Voluntariado en línea (4 historias · 4 a 8 min)", sub: "Ayuda a comprobar si la IA entiende cómo habla tu país", kw: "voluntariado voluntario voluntaria participar ayudar crisis chat certificado" },
      { id: "hub-volres", group: "page", url: "/segunda-mirada/resultados/", title: "Resultados del voluntariado", sub: "Datos por país y personas que colaboraron", kw: "resultados voluntariado colaboradores frases pais" },
      { id: "hub-prensa", group: "page", url: "/prensa/", title: "Sala de prensa, datos citables y kit de medios", sub: "5 hallazgos verificados, buscador de 22 países y reglas OMS", kw: "prensa medios periodista entrevista kit datos citables prensa" },
      { id: "hub-app", group: "page", url: "/app/",
        title: lang === "en" ? "My Account / Sign In / Studies Dashboard" : lang === "pt" ? "Minha Conta / Entrar / Painel de Estudos" : lang === "fr" ? "Mon Compte / Connexion / Tableau de Bord" : lang === "de" ? "Mein Konto / Anmelden / Dashboard" : "Mi cuenta · Iniciar sesión · Panel de estudios",
        sub: lang === "en" ? "Manage group links, Pro/Pass access & downloads" : "Accede con Google o correo, administra grupos, informes y pases",
        kw: "iniciar sesion mi cuenta login sign in entrar crear cuenta registro panel mis estudios account anmelden konto connexion app" },
      { id: "hub-eval", group: "test",
        url: lang === "pt" ? "/pt/avaliacao/" : "/evaluacion/",
        title: lang === "pt" ? "Todos os testes psicológicos grátis (PT-BR)" : "Todos los tests psicológicos gratis (catálogo completo)",
        sub: lang === "pt" ? "Rosenberg, PHQ-9/GAD-7, Burnout CBI-19, Holland e Big Five" : "Big Five, PHQ-9/GAD-7, Burnout CBI, Vocacional, Rosenberg, NOM-035 y MDT-58",
        kw: "todos los tests testes hacer un test aplicar test catalogo evaluacion avaliacao pruebas psicologicas test gratis free test" },
      { id: "conversor", group: "calc", url: "/herramientas/conversor-tamano-efecto/",
        title: "Conversor de Tamaño del Efecto (d, r, Odds Ratio, η²)",
        sub: "Convierte entre Cohen d, Hedges g, r, OR y eta cuadrado al instante",
        kw: "conversor tamano efecto convertir cohen d r odds ratio eta cuadrado meta analisis" },
      { id: "phq9", group: "test", url: "/phq-9/",
        title: "Test PHQ-9 de Depresión (9 ítems · 2 min · gratis)",
        sub: "Tamizaje validado de síntomas depresivos con alerta de apoyo en ítem 9",
        kw: "phq 9 phq9 depresion tristeza suicidio tamizaje test gratis depression" },
      { id: "gad7", group: "test", url: "/gad-7/",
        title: "Test GAD-7 de Ansiedad (7 ítems · 2 min · gratis)",
        sub: "Escala breve de ansiedad generalizada con resultado inmediato",
        kw: "gad 7 gad7 ansiedad nervios panico estres anxiety anxiete angst test gratis" },
      { id: "hub-embed", group: "page", url: "/embed/", title: "Líneas de ayuda en crisis (22 países) y widget gratuito", sub: "Teléfonos verificados de apoyo inmediato 24/7 + recuadro OMS 0-cookies", kw: "suicidio autolesion crisis linea ayuda emergencia telefono auxilio 988 171 helpline widget embed incrustar iframe prensa oms" },
      { id: "hub-tesis", group: "page", url: "/tesis/", title: "Guía para tesis", sub: "Qué test usar, cómo citarlo y ficha para tu tutor", kw: "tesis tfg tfm tutor citar guia metodologia grado" },
      { id: "hub-ver", group: "page", url: "/v/", title: "Verificar una constancia", sub: "Comprueba un código o QR", kw: "constancia verificar certificado codigo qr" },
      { id: "hub-imp", group: "page", url: "/impacto/", title: "Transparencia: cómo va BIVEC", sub: "Cuánto se usa, de dónde salen los datos y qué se corrigió", kw: "impacto transparencia correcciones bitacora estadisticas uso" },
      { id: "hub-std", group: "page", url: "/estandar/", title: "Estándar de IA (BIVEC-PSY)", sub: "Cómo evaluamos si una IA responde bien en una crisis", kw: "estandar ia inteligencia artificial bivec-psy seguridad evaluacion chatbot" },
      { id: "hub-std-en", group: "page", url: "/en/bivec-psy/", title: "BIVEC-PSY Standard (English executive summary)", sub: "480 Spanish mental-health AI safety scenarios across 22 jurisdictions", kw: "bivec-psy standard english benchmark ai safety inspect huggingface" },
      { id: "hub-en", group: "page", url: "/en/", title: "BIVEC Open Lab — English Portal", sub: "Free browser-local psychometric tools, Studio & BIVEC-PSY", kw: "english portal home hub en bivec open lab" },
      { id: "hub-en-ds", group: "page", url: "/en/datasets/", title: "Open Psychometric Datasets & Codebooks (EN)", sub: "Zenodo DOIs, Hugging Face & MIT-licensed open datasets", kw: "datasets open data codebook zenodo doi huggingface english" },
      { id: "vol-seg", group: "page", url: "/segunda-mirada/", title: "Voluntariado: Apoyo en crisis por chat (4 min)", sub: "Clasifica mensajes breves de urgencia y aporta frases de tu país", kw: "segunda mirada elvira voluntariado frases pais crisis chat constancia" },
      { id: "vol-aud", group: "page", url: "/auditoria-ia/", title: "Voluntariado: Auditoría de respuestas de IA (El Faro)", sub: "Evalúa si una IA responde de forma segura ante una crisis", kw: "auditoria ia faro nerea voluntariado seguridad respuestas constancia" },
      { id: "vol-cla", group: "page", url: "/claridad/", title: "Voluntariado: Claridad de preguntas (Seis Máscaras)", sub: "Ayuda a pulir reactivos psicométricos en español real", kw: "claridad seis mascaras voluntariado preguntas reactivos idioma constancia" },
      { id: "vol-lin", group: "page", url: "/lineas-ayuda/", title: "Voluntariado: Verificar líneas de ayuda de tu país", sub: "Confirma teléfonos y acceso real a apoyo emocional local", kw: "lineas ayuda telefono emergencia crisis verificar pais voluntariado" },
      { id: "hub-priv", group: "page", url: "/privacidad/", title: "Privacidad", sub: "Qué guardamos y qué no", kw: "privacidad datos personales anonimo proteccion privacy datenschutz confidentialite" },
      { id: "hub-term", group: "page", url: "/terminos/", title: "Términos de uso, licencias y reembolsos", sub: "Condiciones de uso, licencias MIT y política de pagos", kw: "terminos condiciones reembolso licencia legal uso" },
      { id: "hub-perm", group: "page", url: "/permanencia/", title: "Preservación científica y DOIs (Zenodo / GitHub)", sub: "Archivado permanente, hashes SHA-256 y citas verificables", kw: "permanencia preservacion doi zenodo sha256 archivo citacion" },
      { id: "hub-nos", group: "page", url: "/nosotros/", title: "Acerca de BIVEC", sub: "Quién lo hace y con qué fuentes", kw: "acerca nosotros quien autor contacto fuentes etica" },
      { id: "hub-col", group: "page", url: "/colaborar/", title: "Colaborar con tu tesis o base de datos", sub: "Valida tus datos en el navegador", kw: "colaborar baremos aportar base datos registrar tesis" },
      { id: "hub-dev", group: "page", url: "/developers/", title: "Desarrolladores, API y código", sub: "Código abierto, API y MCP", kw: "desarrolladores programadores api mcp codigo python" },
      { id: "hub-inst", group: "page", url: "/instituciones/", title: "Instituciones, Empresas y Universidades (6 países)", sub: "NOM-035, MDT-58, grupos masivos, proforma PDF y planes", kw: "instituciones empresas universidades rrhh nom 035 mdt 58 evaluar empresa" },
      { id: "hub-planes", group: "page", url: "/planes/", title: "Planes, Precios y Proforma PDF ($0 / $29 / $149)", sub: "Gratis hasta 200 personas · Pase de Estudio · Pro Anual", kw: "planes precios pricing costo pagar proforma factura instituciones" },
            {"id":"ev-sav","group":"calc","url":"/herramientas/convertir-sav-spss-a-excel/","title":"Convertir archivo .sav de SPSS a Excel y CSV (sin subir datos)","sub":"Abre, visualiza y convierte archivos .sav y .zsav de SPSS a Excel (.xlsx), CSV, JSON o tabla descrip","kw":"spss sav zsav excel csv json apa7 convertir converter converter local 0 upload"},
      {"id":"ev-consort","group":"calc","url":"/herramientas/diagrama-consort-2025/","title":"Generador de Diagrama CONSORT 2025 (Ensayos Clínicos, SVG y Word)","sub":"Crea diagramas CONSORT 2025 (2 o 3 brazos) con validación aritmética, PNG 600 DPI y Word (.docx)","kw":"consort 2025 rct ensayo clinico aleatorizado diagrama flujo fluxograma diagramme 2 brazos 3 brazos svg word"},
      {"id":"ev-prisma","group":"calc","url":"/herramientas/diagrama-prisma-2020/","title":"Generador de Diagrama de Flujo PRISMA 2020 (SVG, 600 DPI y Word)","sub":"Crea tu diagrama de flujo PRISMA 2020 oficial (Page et al., 2021) para revisiones sistemáticas y met","kw":"prisma 2020 flow diagram fluxograma diagramme systematic review revision sistematica svg 600 dpi word"},
      {"id":"ev-meta","group":"calc","url":"/herramientas/metaanalisis-forest-plot/","title":"Calculadora de Metaanálisis y Forest Plot (paridad R metafor)","sub":"Efectos fijos y aleatorios (REML, DL, PM, HKSJ), Funnel Plot, Egger, Trim-and-Fill y código R en local.","kw":"metaanalisis meta-analisis forest plot funnel plot egger begg trim fill reml dersimonian laird hksj i2 tau2 revman metafor"},
      {"id":"ev-biblio","group":"calc","url":"/herramientas/analisis-bibliometrico/","title":"Análisis Bibliométrico Online (Alt. a VOSviewer y Biblioshiny)","sub":"Sube Scopus, WoS, SciELO, PubMed o RIS sin Java ni R: redes Louvain, Mapa de Callon, Bradford y Lotka.","kw":"analisis bibliometrico vosviewer online biblioshiny scopus web of science scielo redalyc louvain callon bradford lotka"},
      {"id":"ev-sociogram","group":"calc","url":"/herramientas/sociograma-online/","title":"Sociograma Escolar y ONA Online Gratis (0-PII, Moreno y Coie-Dodge)","sub":"Sin subir nombres (LOPDGDD): Coie & Dodge, metapercepción, alerta acoso ISI, silos E-I y grupos equilibrados.","kw":"sociograma escolar online test sociometrico moreno coie dodge metapercepcion grupos equilibrados lopdgdd ona brandes silos"},
      {"id":"ev-tables","group":"calc","url":"/herramientas/tablas-estadisticas-z-t-chi-f/","title":"Tablas Estadísticas Interactivas: Normal Z, t de Student, Chi-Cuadrado y F","sub":"Consulta interactiva y exacta de las tablas Normal Z, t de Student, Chi-cuadrado (χ²) y F de Snedeco","kw":"z table t table chi square f distribution tablas estadisticas tabelas tables valeur critique pdf"},
      {"id":"ev-bell","group":"calc","url":"/herramientas/campana-psicometrica-percentiles-ci/","title":"Campana Psicométrica y Conversor de Puntuaciones (Z, T, Percentil, CI y Estanino)","sub":"Convierte instantáneamente puntuaciones Z, T, percentiles, CI Wechsler (DE 15), CI Stanford-Binet (D","kw":"bell curve campana gauss curva normal courbe normale z t percentile iq ci qi wechsler stanine"},
      {"id":"ev-dass21","group":"test","url":"/test-dass-21/","title":"DASS-21: Escala de Depresión, Ansiedad y Estrés","sub":"Cuestionario en PDF con hoja de corrección y puntos de corte, para profesionales e investigadores.","kw":"dass 21 dass21 depression anxiety stress depresion ansiedad estres depressao estresse anxiete lovibond"},
      {"id":"ev-pcl5","group":"test","url":"/test-pcl-5/","title":"Test PCL-5: Lista de Verificación de Estrés Postraumático (DSM-5)","sub":"Aplica y corrige online la lista PCL-5 de dominio público (Weathers et al., 2013, VA National Center","kw":"pcl 5 pcl5 ptsd tept tspt dsm 5 trauma estres postraumatico estresse pos traumatico stress post traumatique"},
      {"id":"ev-gds15","group":"test","url":"/test-gds-15/","title":"Escala de Depresión Geriátrica de Yesavage (GDS-15)","sub":"Aplica y corrige online la Escala de Depresión Geriátrica de Yesavage (GDS-15, dominio público) con ","kw":"gds 15 gds15 yesavage geriatric depression depresion geriatrica depressao geriatrica idoso senior"},
      {"id":"ev-ipip50","group":"test","url":"/test-big-five-rapido/","title":"Test de Personalidad Big Five Rápido (IPIP-50)","sub":"50 ítems de dominio público en 4 minutos con tarjeta PNG y comparador privado #hash.","kw":"ipip 50 ipip50 big five rapido corto personalidad ocean goldberg tarjeta png comparar"},
      {"id":"ev-swls","group":"test","url":"/escala-satisfaccion-vida/","title":"Escala de Satisfacción con la Vida (SWLS)","sub":"5 ítems de Diener en 1 minuto con las 7 bandas oficiales (5-35), tarjeta PNG y Word.","kw":"swls diener satisfaccion con la vida bienestar felicidad 5 items"},
      {"id":"ev-who5","group":"test","url":"/indice-bienestar-who-5/","title":"Índice de Bienestar de la OMS (WHO-5)","sub":"5 ítems oficiales de la OMS en 1 minuto (0-100) con umbral <= 50, tarjeta PNG y Word.","kw":"who 5 who5 oms bienestar energia animo tamizaje"},
      {"id":"ev-genogram","group":"calc","url":"/herramientas/generador-genograma-familiar/","title":"Generador de Genograma Familiar Clínico (0-PII, SVG y Word)","sub":"Dibuja genogramas familiares clínicos de 1 a 4 generaciones con simbología estándar de McGoldrick (h","kw":"genogram genograma genogramme mcgoldrick family therapy terapia familiar svg 600 dpi word"},
      {"id":"ev-templates","group":"calc","url":"/herramientas/plantillas-word-tesis-clinica/","title":"Plantillas Word (.docx) para Tesis APA 7 y Práctica Clínica","sub":"Descarga al instante plantillas reales en Word (.docx) conformes a ISO 29500 generadas localmente: T","kw":"word templates docx plantillas modelos apa 7 abnt nbr 14724 iso 690 soap note cbt rpd tcc intake anamnese"},
      { id: "hub-acc", group: "page", url: "/accesibilidad/", title: "Declaración de Accesibilidad (WCAG 2.1 AA)", sub: "Auditoría axe-core, navegación por teclado, contraste y reporte de barreras", kw: "accesibilidad wcag contraste lector pantalla teclado a11y" }
    ];

    const isNative = (url) => lang === "es" || String(url || "").startsWith("/" + lang + "/");
    const keepClean = new Set(["hub-app", "hub-planes", "hub-dev"]);
    const ordered = items.map((it, idx) => ({
      it: (!isNative(it.url) && !keepClean.has(it.id) && !/^\/(en|pt|fr|de)\//.test(it.url))
        ? Object.assign({}, it, { title: it.title + " [ES]" })
        : it,
      rank: isNative(it.url) ? 0 : (/^\/(en|pt|fr|de)\//.test(it.url) ? 1 : 2),
      idx
    })).sort((a, b) => (a.rank - b.rank) || (a.idx - b.idx)).map((x) => x.it);

    return ordered.map((it) => {
      const titleN = norm(it.title);
      const kwN = norm(it.kw);
      const searchStr = norm(`${it.title} ${it.sub} ${it.kw}`);
      const tokens = Array.from(new Set(searchStr.split(" ").filter((w) => w.length >= 2)));
      return Object.assign({}, it, { _titleN: titleN, _kwN: kwN, _search: searchStr, _tokens: tokens });
    });
  }

  function searchItems(catalog, query) {
    const q = norm(query);
    if (!q) return catalog.slice(0, 8);

    const rawTerms = q.split(" ").filter(Boolean);
    const meaningful = rawTerms.filter((w) => w.length >= 2 && !STOPWORDS.has(w));
    const terms = meaningful.length ? meaningful : rawTerms;

    // 1. Evaluate natural-language intent rules
    const intentBoosts = Object.create(null);
    for (let r = 0; r < INTENTS.length; r++) {
      if (INTENTS[r].re.test(q)) {
        const b = INTENTS[r].boost;
        for (const id in b) intentBoosts[id] = (intentBoosts[id] || 0) + b[id];
      }
    }

    // 2. Score every item via exact + substring + prefix + Damerau-Levenshtein fuzzy + intent boost
    const scored = [];
    for (let i = 0; i < catalog.length; i++) {
      const it = catalog[i];
      let score = intentBoosts[it.id] || 0;
      const hasIntent = score > 0;
      let tokenHits = 0;

      if (it._titleN.includes(q)) score += 28;
      else if (it._kwN.includes(q)) score += 20;

      for (let j = 0; j < terms.length; j++) {
        const term = terms[j];
        if (it._titleN.includes(term)) {
          score += 14;
          tokenHits++;
          continue;
        }
        if (it._kwN.includes(term)) {
          score += 10;
          tokenHits++;
          continue;
        }
        if (it._search.includes(term)) {
          score += 6;
          tokenHits++;
          continue;
        }
        // Fuzzy typo tolerance on words >= 4 chars
        if (term.length >= 4) {
          const maxD = term.length >= 7 ? 2 : 1;
          let bestD = maxD + 1;
          for (let k = 0; k < it._tokens.length; k++) {
            const tok = it._tokens[k];
            if (tok.length < 3) continue;
            // Prefix stem match (e.g. "correlac" vs "correlacion")
            if (term.length >= 5 && (tok.startsWith(term.slice(0, 5)) || term.startsWith(tok.slice(0, 5)))) {
              bestD = Math.min(bestD, 1);
              break;
            }
            const d = editDist(term, tok, maxD);
            if (d < bestD) { bestD = d; if (d === 1) break; }
          }
          if (bestD <= maxD) {
            score += bestD === 1 ? 8 : 5;
            tokenHits++;
          }
        }
      }

      if (tokenHits > 0 && terms.length > 1) {
        score += Math.round((tokenHits / terms.length) * 14);
      }

      if (score >= 6) {
        scored.push({ item: Object.assign({}, it, { _intent: hasIntent && tokenHits < terms.length }), score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 10).map((s) => s.item);
  }

  function mountCmdk() {
    if (typeof document === "undefined" || document.getElementById("bvcCmdkModal")) return;
    const lang = detectLang();
    const t = UI[lang] || UI.es;
    const catalog = buildCatalog(lang);
    const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
    const kbdLabel = isMac ? "⌘K" : "Ctrl K";

    // 1. Bind to existing static HTML button (0 ms CLS!) or inject fallback if missing
    const btnAria = t.aria.replace(/\(Ctrl\+K\)/i, `— ${kbdLabel}`);
    let btn = document.getElementById("bvcCmdkTrigger");
    if (btn) {
      btn.setAttribute("aria-label", btnAria);
      btn.setAttribute("title", btnAria);
      const kbdEl = btn.querySelector(".bvc-cmdk-kbd");
      if (kbdEl) { kbdEl.setAttribute("aria-hidden", "true"); kbdEl.textContent = kbdLabel; }
    } else {
      const actions = document.querySelector(".bvc-actions");
      if (actions) {
        btn = document.createElement("button");
        btn.id = "bvcCmdkTrigger";
        btn.type = "button";
        btn.className = "bvc-cmdk-trigger";
        btn.setAttribute("aria-label", btnAria);
        btn.setAttribute("title", btnAria);
        btn.innerHTML = `${SEARCH_SVG}<kbd class="bvc-cmdk-kbd" aria-hidden="true">${kbdLabel}</kbd>`;
        actions.insertBefore(btn, actions.firstChild);
      }
    }
    if (btn && !btn.__bvcCmdkBound) {
      btn.__bvcCmdkBound = true;
      btn.addEventListener("click", () => open());
    }

    // 2. Build modal DOM (hidden until opened, 0 ms instant show)
    const modal = document.createElement("div");
    modal.id = "bvcCmdkModal";
    modal.className = "bvc-cmdk-bg";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", t.aria);
    modal.hidden = true;
    modal.innerHTML = `
      <div class="bvc-cmdk-box">
        <div class="bvc-cmdk-head">
          <span class="bvc-cmdk-ico">${SEARCH_SVG}</span>
          <input id="bvcCmdkInput" class="bvc-cmdk-in" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="bvcCmdkList" autocomplete="off" spellcheck="false" placeholder="${t.ph}" aria-label="${t.aria}" />
          <button type="button" id="bvcCmdkClose" class="bvc-cmdk-close" aria-label="${t.closeLbl}">${CLOSE_SVG}</button>
        </div>
        <div class="bvc-cmdk-chips" id="bvcCmdkChips">
          ${t.chips.map((c) => `<button type="button" class="bvc-cmdk-chip" data-q="${c}">${c}</button>`).join("")}
        </div>
        <div id="bvcCmdkList" class="bvc-cmdk-list" role="listbox" aria-label="${t.aria}"></div>
        <div class="bvc-cmdk-foot">
          <span>${t.hintNav}</span>
          <span>${t.footCount}</span>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const input = modal.querySelector("#bvcCmdkInput");
    const listEl = modal.querySelector("#bvcCmdkList");
    const chipsEl = modal.querySelector("#bvcCmdkChips");
    let currentHits = [];
    let activeIdx = 0;
    let lastActiveEl = null;

    function esc(s) {
      return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function syncActiveDescendant() {
      const optId = currentHits.length ? ("bvcCmdkOpt-" + activeIdx) : "";
      if (optId) input.setAttribute("aria-activedescendant", optId);
      else input.removeAttribute("aria-activedescendant");
    }

    function renderRows(rows) {
      return rows.map((it, idx) => {
        const grp = (t.groups && t.groups[it.group]) || it.group;
        const intentHtml = it._intent ? `<span class="bvc-cmdk-intent-tag">${esc(t.intentBadge)}</span>` : "";
        return `<a id="bvcCmdkOpt-${idx}" class="bvc-cmdk-row${idx === activeIdx ? " is-active" : ""}" href="${esc(it.url)}" role="option" aria-selected="${idx === activeIdx ? "true" : "false"}" data-idx="${idx}">
          <div class="bvc-cmdk-row-main">
            <div class="bvc-cmdk-row-top"><strong>${esc(it.title)}</strong><span class="bvc-cmdk-tag">${esc(grp)}</span>${intentHtml}</div>
            <span class="bvc-cmdk-sub">${esc(it.sub)}</span>
          </div>
          <span class="bvc-cmdk-go">${ENTER_SVG}</span>
        </a>`;
      }).join("");
    }

    function renderList() {
      const q = (input.value || "").trim();
      const hits = searchItems(catalog, q);
      if (!hits.length) {
        currentHits = catalog.slice(0, 4);
        activeIdx = 0;
        listEl.innerHTML = `<div class="bvc-cmdk-empty"><span>${esc(t.noExact)}</span><button type="button" id="bvcCmdkSuggestBtn" class="bvc-cmdk-suggest-btn">${esc(t.suggestBtn)}</button></div>` + renderRows(currentHits);
        syncActiveDescendant();
        const sBtn = listEl.querySelector("#bvcCmdkSuggestBtn");
        if (sBtn) {
          sBtn.addEventListener("click", () => {
            close();
            if (global.BivecOps && typeof global.BivecOps.openFeedback === "function") {
              global.BivecOps.openFeedback();
              const ta = document.getElementById("bvcOpsTa");
              if (ta) { ta.value = q ? (t.suggestTpl ? t.suggestTpl(q) : q) : ""; ta.focus(); }
            }
          });
        }
        return;
      }
      currentHits = hits;
      activeIdx = Math.min(activeIdx, Math.max(0, currentHits.length - 1));
      listEl.innerHTML = renderRows(currentHits);
      syncActiveDescendant();
    }

    let cmdkHist = false;
    let cmdkIgnPop = false;
    let cmdkIgnTimer = null;

    function open(initialQuery) {
      const wasHidden = modal.hidden;
      if (wasHidden) lastActiveEl = document.activeElement;
      modal.hidden = false;
      modal.classList.add("is-open");
      document.body.style.overflow = "hidden";
      if (wasHidden && !cmdkHist) {
        try { history.pushState({ bvcCmdk: true }, ""); cmdkHist = true; } catch {}
      }
      if (typeof initialQuery === "string") input.value = initialQuery;
      activeIdx = 0;
      renderList();
      input.focus();
      input.select();
    }

    function close(fromPop) {
      if (modal.hidden) return;
      modal.classList.remove("is-open");
      modal.hidden = true;
      document.body.style.overflow = "";
      if (cmdkHist) {
        cmdkHist = false;
        if (!fromPop && history.state && history.state.bvcCmdk) {
          cmdkIgnPop = true;
          clearTimeout(cmdkIgnTimer);
          cmdkIgnTimer = setTimeout(() => { cmdkIgnPop = false; }, 350);
          try { history.back(); } catch { cmdkIgnPop = false; }
        }
      }
      if (lastActiveEl && typeof lastActiveEl.focus === "function" && document.contains(lastActiveEl)) {
        try { lastActiveEl.focus(); } catch {}
      }
      lastActiveEl = null;
    }

    window.addEventListener("popstate", (e) => {
      if (cmdkIgnPop) {
        cmdkIgnPop = false;
        clearTimeout(cmdkIgnTimer);
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        return;
      }
      if (!modal.hidden) {
        close(true);
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      }
    });

    input.addEventListener("input", () => { activeIdx = 0; renderList(); });
    modal.querySelector("#bvcCmdkClose").addEventListener("click", () => close(false));
    modal.addEventListener("click", (e) => { if (e.target === modal) close(false); });
    modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusables = Array.from(modal.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])')).filter(el => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    listEl.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest("a[href]")) {
        cmdkHist = false;
        document.body.style.overflow = "";
      }
    });
    chipsEl.addEventListener("click", (e) => {
      const ch = e.target.closest("[data-q]");
      if (!ch) return;
      input.value = ch.getAttribute("data-q") || "";
      activeIdx = 0;
      renderList();
      input.focus();
    });
    listEl.addEventListener("mousemove", (e) => {
      const row = e.target.closest(".bvc-cmdk-row");
      if (!row) return;
      const idx = Number(row.getAttribute("data-idx"));
      if (Number.isFinite(idx) && idx !== activeIdx) {
        activeIdx = idx;
        listEl.querySelectorAll(".bvc-cmdk-row").forEach((el, k) => {
          el.classList.toggle("is-active", k === activeIdx);
          el.setAttribute("aria-selected", k === activeIdx ? "true" : "false");
        });
        syncActiveDescendant();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentHits.length) {
          activeIdx = (activeIdx + 1) % currentHits.length;
          renderList();
          const el = listEl.querySelector(".bvc-cmdk-row.is-active");
          if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentHits.length) {
          activeIdx = (activeIdx - 1 + currentHits.length) % currentHits.length;
          renderList();
          const el = listEl.querySelector(".bvc-cmdk-row.is-active");
          if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
        }
      } else if (e.key === "Enter" && currentHits[activeIdx]) {
        e.preventDefault();
        cmdkHist = false;
        document.body.style.overflow = "";
        location.href = currentHits[activeIdx].url;
      } else if (e.key === "Escape") {
        e.preventDefault();
        close(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && String(e.key || "").toLowerCase() === "k") {
        e.preventDefault();
        if (modal.hidden) open();
        else close();
        return;
      }
      if (e.key === "Escape" && !modal.hidden) {
        e.preventDefault();
        close();
      }
    });

    global.BivecCmdk = {
      version: "29.8.0",
      open,
      close,
      search: (q) => searchItems(catalog, q),
      catalog
    };

    if (global.__bvcCmdkPendingOpen) {
      global.__bvcCmdkPendingOpen = false;
      open();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildCatalog, searchItems, norm, editDist };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountCmdk);
    else mountCmdk();
  }
})(typeof window !== "undefined" ? window : globalThis);

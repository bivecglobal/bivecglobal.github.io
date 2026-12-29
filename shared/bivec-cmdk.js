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
      groups: { studio: "BIVEC Studio", calc: "APA 7 Calculators", test: "Tests (ES)", page: "Quick Links" }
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
      groups: { studio: "BIVEC Studio", calc: "Calculatrices APA 7", test: "Tests (ES)", page: "Accès" }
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
    { re: /\b(suicid|autolesion|matarme|quitarme\s*la\s*vida|linea\s*(de\s*)?ayuda|emergencia|crisis|auxilio|helpline|988|171)/, boost: { "hub-embed": 42, phqgad: 30, "vol-lin": 20 } },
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
    { re: /\b(consentimiento|etica|ceish|irb|permiso\s*participantes|carta\s*consentimiento)/, boost: { consent: 32 } },
    { re: /\b(baremo|percentil|puntuacion\s*t|puntuacion\s*z|normas\s*locales)/, boost: { baremos: 32 } },
    { re: /\b(factorial|kmo|bartlett|afe\b|afc\b|sem\b|ave\b|fornell)/, boost: { kmo: 26, ave: 24 } },
    { re: /\b(precio|pricing|costo|plan\b|planes|pagar|proforma|cotizacion|factura|cuanto\s*cuesta|institucion)/, boost: { "hub-planes": 34, "hub-inst": 28 } },
    { re: /\b(terminos|condiciones|reembolso|doi\b|zenodo|preservacion|permanencia|datasets?|codebook)/, boost: { "hub-term": 34, "hub-perm": 34, "hub-en-ds": 30 } }
  ];

  function detectLang() {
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
    const studioUrls = {
      table1: { es: "/herramientas/tabla-1-clinica/", en: "/en/tools/table-1-generator/", pt: "/pt/ferramentas/tabela-1-clinica/", fr: "/fr/outils/generateur-tableau-1/", de: "/de/tools/tabelle-1-generator/" },
      bioplot: { es: "/herramientas/bioplot-graficas-cientificas/", en: "/en/tools/bioplot-scientific-graphs/", pt: "/pt/ferramentas/bioplot-graficos-cientificos/", fr: "/fr/outils/bioplot-graphiques-scientifiques/", de: "/de/tools/bioplot-wissenschaftliche-grafiken/" },
      roc: { es: "/herramientas/curva-roc-delong/", en: "/en/tools/roc-curve-delong/", pt: "/pt/ferramentas/curva-roc-delong/", fr: "/fr/outils/courbe-roc-delong/", de: "/de/tools/roc-kurve-delong/" },
      km: { es: "/herramientas/curva-kaplan-meier/", en: "/en/tools/kaplan-meier-survival/", pt: "/pt/ferramentas/curva-kaplan-meier/", fr: "/fr/outils/courbe-kaplan-meier/", de: "/de/tools/kaplan-meier-kurve/" },
      ba: { es: "/herramientas/grafico-bland-altman/", en: "/en/tools/bland-altman-plot/", pt: "/pt/ferramentas/grafico-bland-altman/", fr: "/fr/outils/graphique-bland-altman/", de: "/de/tools/bland-altman-diagramm/" },
      iramuteq: { es: "/herramientas/iramuteq-web-reinert/", en: "/en/tools/iramuteq-reinert-web/", pt: "/pt/ferramentas/iramuteq-online-reinert/", fr: "/fr/outils/iramuteq-en-ligne-reinert/", de: "/en/tools/iramuteq-reinert-web/" },
      ml: { es: "/herramientas/machine-learning-redes-neuronales/", en: "/en/tools/machine-learning-neural-network-builder/", pt: "/pt/ferramentas/machine-learning-redes-neurais/", fr: "/fr/outils/machine-learning-reseaux-neurones/", de: "/de/tools/machine-learning-neuronale-netze/" },
      psychNet: { es: "/herramientas/psicometria-redes/", en: "/en/tools/psychometric-network-analysis/", pt: "/pt/ferramentas/psicometria-redes/", fr: "/fr/outils/psychometrie-reseaux/", de: "/de/tools/psychometrische-netzwerkanalyse/" },
      cleaner: { es: "/herramientas/limpiar-encuestas-excel/", en: "/en/survey-data-cleaner/", pt: "/pt/limpeza-dados-questionario/", fr: "/en/survey-data-cleaner/", de: "/en/survey-data-cleaner/" },
      studioHub: { es: "/studio/", en: "/en/studio/", pt: "/pt/studio/", fr: "/fr/studio/", de: "/de/studio/" }
    };
    const u = (key) => (studioUrls[key] && (studioUrls[key][lang] || studioUrls[key].es)) || "/";

    const items = [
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
        sub: "Vigente 2026 · PEDVAL acoso laboral, Word maestro y Plan Anual",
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
        title: lang === "pt" ? "Calculadoras APA 7 (10 em Português)" : lang === "en" ? "APA 7 Calculators Catalog (8 Tools)" : lang === "fr" ? "Catalogue des Calculatrices APA 7 (8 Outils)" : "Catálogo completo: 27 Calculadoras APA 7 gratis",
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
      { id: "vol-seg", group: "page", url: "/segunda-mirada/", title: "Voluntariado: Segunda Mirada (Elvira · 6–8 min)", sub: "Clasifica mensajes breves de urgencia y aporta frases de tu país", kw: "segunda mirada elvira voluntariado frases pais crisis chat constancia" },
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
      { id: "hub-planes", group: "page", url: "/instituciones/#planes", title: "Planes, Precios y Proforma PDF ($0 / $29 / $149)", sub: "Gratis hasta 200 personas · Pase de Estudio · Pro Anual", kw: "planes precios pricing costo pagar proforma factura instituciones" },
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
          <input id="bvcCmdkInput" class="bvc-cmdk-in" type="search" autocomplete="off" spellcheck="false" placeholder="${t.ph}" aria-label="${t.aria}" />
          <button type="button" id="bvcCmdkClose" class="bvc-cmdk-close" aria-label="${t.closeLbl}">${CLOSE_SVG}</button>
        </div>
        <div class="bvc-cmdk-chips" id="bvcCmdkChips">
          ${t.chips.map((c) => `<button type="button" class="bvc-cmdk-chip" data-q="${c}">${c}</button>`).join("")}
        </div>
        <div id="bvcCmdkList" class="bvc-cmdk-list" role="listbox"></div>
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

    function esc(s) {
      return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function renderRows(rows) {
      return rows.map((it, idx) => {
        const grp = (t.groups && t.groups[it.group]) || it.group;
        const intentHtml = it._intent ? `<span class="bvc-cmdk-intent-tag">${esc(t.intentBadge)}</span>` : "";
        return `<a class="bvc-cmdk-row${idx === activeIdx ? " is-active" : ""}" href="${esc(it.url)}" role="option" aria-selected="${idx === activeIdx ? "true" : "false"}" data-idx="${idx}">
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
    }

    let cmdkHist = false;
    let cmdkIgnPop = false;
    let cmdkIgnTimer = null;

    function open(initialQuery) {
      const wasHidden = modal.hidden;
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

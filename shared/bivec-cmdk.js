/**
 * BIVEC Open Lab — Universal Instant Symptom Search (Cmd+K / Ctrl+K, 0 ms)
 * Pattern: pacocoursey/cmdk + vercel-labs/web-interface-guidelines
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
      aria: "Buscar herramienta, test o síntoma (Ctrl+K)",
      ph: "Busca por problema: alfa negativo, google forms, iramuteq error, nom-035, tabla 1...",
      empty: "Sin coincidencias exactas. Prueba: alfa, forms, aiken, normal, nom-035, tabla 1 o big five.",
      hintNav: "↑↓ navegar · Enter abrir · Esc cerrar",
      chips: ["alfa negativo", "google forms", "iramuteq error", "aiken jueces", "t o mann whitney", "nom-035"],
      groups: { studio: "BIVEC Studio", calc: "Calculadoras APA 7", test: "Tests y SST", page: "Accesos" }
    },
    en: {
      btn: "Search",
      aria: "Search tool, test or symptom (Ctrl+K)",
      ph: "Search by task: negative alpha, google forms, iramuteq, table 1, roc, kaplan-meier...",
      empty: "No exact match. Try: cleaner, table 1, bioplot, roc, kaplan-meier, iramuteq, or ml.",
      hintNav: "↑↓ navigate · Enter open · Esc close",
      chips: ["google forms", "table 1", "iramuteq", "roc curve", "kaplan-meier", "bioplot"],
      groups: { studio: "BIVEC Studio", calc: "Calculators & Tools", test: "Psychometric Tests", page: "Quick Links" }
    },
    pt: {
      btn: "Buscar",
      aria: "Buscar ferramenta ou teste (Ctrl+K)",
      ph: "Busque por problema: google forms, iramuteq erro, tabela 1, roc, kaplan-meier...",
      empty: "Sem correspondência exata. Tente: forms, iramuteq, tabela 1, bioplot, roc ou ml.",
      hintNav: "↑↓ navegar · Enter abrir · Esc fechar",
      chips: ["google forms", "iramuteq erro", "tabela 1", "bioplot", "curva roc", "kaplan-meier"],
      groups: { studio: "BIVEC Studio", calc: "Ferramentas", test: "Testes", page: "Acesso" }
    },
    fr: {
      btn: "Rechercher",
      aria: "Rechercher un outil (Ctrl+K)",
      ph: "Rechercher : erreur iramuteq, tableau 1, courbe roc, kaplan-meier, bland-altman...",
      empty: "Aucun résultat exact. Essayez : iramuteq, tableau 1, bioplot, roc, kaplan-meier ou ml.",
      hintNav: "↑↓ naviguer · Entrée ouvrir · Échap fermer",
      chips: ["iramuteq", "tableau 1", "bioplot", "courbe roc", "kaplan-meier", "bland-altman"],
      groups: { studio: "BIVEC Studio", calc: "Outils", test: "Tests", page: "Accès" }
    },
    de: {
      btn: "Suchen",
      aria: "Tool suchen (Ctrl+K)",
      ph: "Suchen: Tabelle 1, ROC-Kurve, Kaplan-Meier, Bland-Altman, BioPlot, ML...",
      empty: "Keine genaue Übereinstimmung. Versuchen Sie: Tabelle 1, BioPlot, ROC, Kaplan-Meier oder ML.",
      hintNav: "↑↓ navigieren · Enter öffnen · Esc schließen",
      chips: ["tabelle 1", "bioplot", "roc", "kaplan-meier", "bland-altman", "ml"],
      groups: { studio: "BIVEC Studio", calc: "Tools", test: "Tests", page: "Schnellzugriff" }
    }
  };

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

  function buildCatalog(lang) {
    const studioUrls = {
      table1: { es: "/herramientas/tabla-1-clinica/", en: "/en/tools/table-1-generator/", pt: "/pt/ferramentas/tabela-1-clinica/", fr: "/fr/outils/generateur-tableau-1/", de: "/de/tools/tabelle-1-generator/" },
      bioplot: { es: "/herramientas/bioplot-graficas-cientificas/", en: "/en/tools/bioplot-scientific-graphs/", pt: "/pt/ferramentas/bioplot-graficos-cientificos/", fr: "/fr/outils/bioplot-graphiques-scientifiques/", de: "/de/tools/bioplot-wissenschaftliche-grafiken/" },
      roc: { es: "/herramientas/curva-roc-delong/", en: "/en/tools/roc-curve-delong/", pt: "/pt/ferramentas/curva-roc-delong/", fr: "/fr/outils/courbe-roc-delong/", de: "/de/tools/roc-kurve-delong/" },
      km: { es: "/herramientas/curva-kaplan-meier/", en: "/en/tools/kaplan-meier-survival/", pt: "/pt/ferramentas/curva-kaplan-meier/", fr: "/fr/outils/courbe-kaplan-meier/", de: "/de/tools/kaplan-meier-kurve/" },
      ba: { es: "/herramientas/grafico-bland-altman/", en: "/en/tools/bland-altman-plot/", pt: "/pt/ferramentas/grafico-bland-altman/", fr: "/fr/outils/graphique-bland-altman/", de: "/de/tools/bland-altman-diagramm/" },
      iramuteq: { es: "/herramientas/iramuteq-web-reinert/", en: "/en/tools/iramuteq-reinert-web/", pt: "/pt/ferramentas/iramuteq-online-reinert/", fr: "/fr/outils/iramuteq-en-ligne-reinert/", de: "/en/tools/iramuteq-reinert-web/" },
      ml: { es: "/herramientas/machine-learning-redes-neuronales/", en: "/en/tools/machine-learning-neural-network-builder/", pt: "/pt/ferramentas/machine-learning-redes-neurais/", fr: "/fr/outils/machine-learning-reseaux-neurones/", de: "/de/tools/machine-learning-neuronale-netze/" },
      cleaner: { es: "/herramientas/limpiar-encuestas-excel/", en: "/en/survey-data-cleaner/", pt: "/pt/limpeza-dados-questionario/", fr: "/en/survey-data-cleaner/", de: "/en/survey-data-cleaner/" },
      studioHub: { es: "/studio/", en: "/en/studio/", pt: "/pt/studio/", fr: "/fr/studio/", de: "/de/studio/" }
    };
    const u = (key) => (studioUrls[key] && (studioUrls[key][lang] || studioUrls[key].es)) || "/";

    const items = [
      // BIVEC Studio (7 modules + Hub)
      { id: "cleaner", group: "calc", url: u("cleaner"),
        title: lang === "en" ? "Survey Data Cleaner (Google Forms & Likert to 1–5)" : lang === "pt" ? "Limpador de Questionários (Google Forms e Likert 1–5)" : "Limpiar encuestas Excel (Google Forms texto a 1–5 y azar)",
        sub: lang === "en" ? "Text-to-number Likert, multi-select 0/1 split, bots & careless flags" : lang === "pt" ? "Converte texto Likert em 1–5, separa caixas 0/1 e detecta respostas ao acaso" : "Convierte texto Likert a números, separa casillas 0/1 y detecta respuestas al azar",
        kw: "google forms texto a numeros casillas seleccion multiple 0 1 limpiar encuestas excel spss bots azar longstring irv careless" },
      { id: "alfa", group: "calc", url: "/herramientas/alfa-cronbach-omega/",
        title: "Alfa de Cronbach (α) y Omega de McDonald (ω)",
        sub: "Detecta ítems inversos negativos en 1 clic + tabla Word APA 7",
        kw: "alfa negativo cronbach negativo omega mcdonald fiabilidad consistencia interna item inverso voltear recodificar r item total" },
      { id: "iramuteq", group: "studio", url: u("iramuteq"),
        title: lang === "en" ? "IRaMuTeQ Web (Reinert Method · Open Text & Interviews)" : lang === "pt" ? "IRaMuTeQ Online (Reinert · Entrevistas e Respostas Abertas)" : lang === "fr" ? "IRaMuTeQ en ligne (Méthode Reinert · Corpus & Entretiens)" : "IRaMuTeQ Web (Método Reinert · Entrevistas y texto abierto)",
        sub: lang === "en" ? "No R install, auto UTF-8/semicolon cleanup, dendrogram & AFC 2D" : lang === "pt" ? "Sem erro R None1, UTF-8 automático, dendrograma, AFC e similitude" : lang === "fr" ? "Sans erreur R None1, UTF-8 auto, dendrogramme, AFC et similitude" : "Sin instalar R ni Erreur R None1, UTF-8 automático, dendrograma, red y AFC 2D",
        kw: "iramuteq error erreur r none1 entrevistas respuestas abiertas cualitativo texto reinert chd dendrograma red similitud afc flacso utf-8 punto y coma" },
      { id: "table1", group: "studio", url: u("table1"),
        title: lang === "en" ? "Table 1 Clinical Generator (CONSORT · SMD · Word)" : lang === "pt" ? "Tabela 1 Clínica (CONSORT · SMD · Word)" : lang === "fr" ? "Tableau 1 Clinique (CONSORT · SMD · Word)" : lang === "de" ? "Tabelle 1 Klinisch (CONSORT · SMD · Word)" : "Tabla 1 Clínica (CONSORT · p-valor · Word APA)",
        sub: lang === "en" ? "Open SPSS .sav, Excel or CSV locally with auto parametric tests" : "Abre SPSS .sav, Excel o CSV local con pruebas automáticas y Word",
        kw: "tabla 1 table 1 tabela 1 tableau 1 tabelle 1 descriptiva clinica consort smd spss sav word" },
      { id: "bioplot", group: "studio", url: u("bioplot"),
        title: lang === "en" ? "BioPlot 600 DPI (Boxplot, Violin & Raincloud Charts)" : "BioPlot 600 DPI (Cajas, Violín y Lluvia de Puntos)",
        sub: lang === "en" ? "GraphPad Prism alternative with auto-test advisor & 600 DPI PNG/SVG" : "Alternativa a GraphPad Prism con asesor estadístico y PNG/SVG 600 DPI",
        kw: "bioplot graphpad prism graficos cientificos 600 dpi boxplot violin raincloud barras brackets p valor" },
      { id: "roc", group: "studio", url: u("roc"),
        title: lang === "en" ? "ROC Curve + Exact DeLong & Youden Cutoff" : lang === "pt" ? "Curva ROC + DeLong Exato e Corte de Youden" : lang === "fr" ? "Courbe ROC + Test de DeLong et Youden" : lang === "de" ? "ROC-Kurve + Exakter DeLong-Test" : "Curva ROC + Test exacto de DeLong y Youden",
        sub: "AUC, sensibilidad, especificidad y comparación de marcadores",
        kw: "roc auc delong youden sensibilidad especificidad corte diagnostico curva" },
      { id: "km", group: "studio", url: u("km"),
        title: lang === "en" ? "Kaplan-Meier Survival Curve + Log-Rank" : lang === "pt" ? "Curva de Kaplan-Meier + Log-Rank" : lang === "fr" ? "Courbe de Kaplan-Meier + Log-Rank" : lang === "de" ? "Kaplan-Meier-Überlebenskurve + Log-Rank" : "Curva Kaplan-Meier (Supervivencia + Log-Rank)",
        sub: "Tabla en riesgo, mediana, Hazard Ratio y exportación 600 DPI",
        kw: "kaplan meier supervivencia survival log rank hazard ratio censurados tabla en riesgo" },
      { id: "ba", group: "studio", url: u("ba"),
        title: lang === "en" ? "Bland-Altman Plot + Lin's CCC Agreement" : "Gráfico Bland-Altman + Concordancia Lin CCC",
        sub: "Sesgo, límites de acuerdo 95 % e intervalos de Carkeet",
        kw: "bland altman concordancia lin ccc sesgo limites de acuerdo acuerdo metodos" },
      { id: "ml", group: "studio", url: u("ml"),
        title: lang === "en" ? "ML & Neural Networks Studio (AutoML · ONNX · 0 Bytes Uploaded)" : "Machine Learning y Redes Neuronales (AutoML · ONNX · Local)",
        sub: "Clasificación, regresión, clustering, PCA, autoencoder y Python MIT",
        kw: "machine learning redes neuronales ml automl mlp clasificacion regresion clustering kmeans autoencoder onnx python" },

      // Core Psychometric & APA 7 Calculators
      { id: "hyp", group: "calc", url: "/herramientas/contraste-hipotesis-apa7/",
        title: "Contraste de Hipótesis (Asesor 1-clic: t, Mann-Whitney, Wilcoxon, ANOVA, Chi²)",
        sub: "Evalúa normalidad y varianzas para elegir paramétrica o no paramétrica",
        kw: "t o mann whitney que prueba usar parametrica no parametrica contraste hipotesis asesor wilcoxon kruskal anova chi2 fisher" },
      { id: "aiken", group: "calc", url: "/herramientas/v-de-aiken/",
        title: "V de Aiken (Validez de contenido por juicio de expertos)",
        sub: "IC 95 % (Penfield & Giacobbi) y tabla Word APA 7",
        kw: "v de aiken jueces expertos validez de contenido instrumento tesis" },
      { id: "juicio-word", group: "calc", url: "/herramientas/formato-juicio-expertos-word/",
        title: "Formato de Juicio de Expertos en Word (.docx)",
        sub: "Carta de invitación, matriz de validación y constancia editable",
        kw: "formato juicio de expertos carta jueces constancia validacion word docx" },
      { id: "normalidad", group: "calc", url: "/herramientas/prueba-normalidad-shapiro-wilk/",
        title: "Prueba de Normalidad (Shapiro-Wilk y Kolmogorov-Smirnov)",
        sub: "Decide automáticamente entre prueba paramétrica o no paramétrica",
        kw: "normalidad shapiro wilk kolmogorov smirnov ks lilliefors parametrica no parametrica" },
      { id: "correlacion", group: "calc", url: "/herramientas/correlacion-spearman-apa7/",
        title: "Correlación de Spearman (rho) y Pearson (r) APA 7",
        sub: "Matriz, p-valores, interpretación y tabla Word APA 7",
        kw: "correlacion spearman pearson rho r matriz apa 7 tesis" },
      { id: "muestra", group: "calc", url: "/herramientas/tamano-muestral-tesis/",
        title: "Calculadora de Tamaño Muestral (Población finita e infinita)",
        sub: "Fórmula detallada paso a paso + párrafo metodológico APA 7",
        kw: "tamano muestral muestra poblacion finita infinita margen error confianza formula" },
      { id: "gpower", group: "calc", url: "/herramientas/potencia-estadistica-gpower/",
        title: "Potencia Estadística (Alternativa G*Power web)",
        sub: "Calcula N necesario para t, ANOVA, correlación y Chi²",
        kw: "gpower g power potencia estadistica 1 beta tamano de muestra a priori" },
      { id: "consent", group: "calc", url: "/herramientas/consentimiento-informado-tesis/",
        title: "Consentimiento Informado para Tesis (22 países · Word)",
        sub: "Plantilla legal CEISH/IRB adaptada por país en .docx",
        kw: "consentimiento informado ceish irb etica carta participantes word 22 paises" },
      { id: "tstudent", group: "calc", url: "/herramientas/t-de-student-apa7/",
        title: "Prueba t de Student (Independientes y Pareadas · Welch)",
        sub: "d de Cohen, IC 95 % y tabla Word APA 7",
        kw: "t de student welch dos grupos independientes pareadas medias" },
      { id: "mann", group: "calc", url: "/herramientas/u-de-mann-whitney-apa7/",
        title: "U de Mann-Whitney (Exacta · r biserial)",
        sub: "Comparación no paramétrica de 2 grupos independientes",
        kw: "u de mann whitney no parametrica dos grupos medianas" },
      { id: "wilcoxon", group: "calc", url: "/herramientas/prueba-wilcoxon-apa7/",
        title: "Prueba de Wilcoxon (Pre-test vs Post-test)",
        sub: "Muestras relacionadas no paramétricas + tabla APA 7",
        kw: "wilcoxon pre post relacionadas pareadas no parametrica" },
      { id: "anova", group: "calc", url: "/herramientas/anova-un-factor-apa7/",
        title: "ANOVA de un Factor + Post-hoc Tukey",
        sub: "Eta cuadrado (η²), Welch y tabla APA 7 en Word",
        kw: "anova un factor f tukey tres grupos mas varianza" },
      { id: "kw", group: "calc", url: "/herramientas/kruskal-wallis-apa7/",
        title: "Prueba de Kruskal-Wallis + Post-hoc Dunn",
        sub: "Alternativa no paramétrica al ANOVA para 3+ grupos",
        kw: "kruskal wallis dunn post hoc tres grupos no parametrica" },
      { id: "chi2", group: "calc", url: "/herramientas/chi-cuadrado-apa7/",
        title: "Chi-Cuadrado (χ²) y Test Exacto de Fisher",
        sub: "V de Cramér, frecuencias esperadas y tabla cruzada APA 7",
        kw: "chi cuadrado fisher tablas cruzadas contingencia categoricas v cramer" },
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
      { id: "kappa", group: "calc", url: "/herramientas/kappa-cohen-fleiss/",
        title: "Kappa de Cohen y Fleiss (Concordancia entre evaluadores)",
        sub: "Acuerdo inter-jueces con IC 95 % y escala Landis-Koch",
        kw: "kappa cohen fleiss concordancia acuerdo evaluadores jueces" },
      { id: "ave", group: "calc", url: "/herramientas/ave-fiabilidad-compuesta/",
        title: "AVE y Fiabilidad Compuesta (CR · Fornell-Larcker)",
        sub: "Validez convergente y discriminante para AFC / SEM",
        kw: "ave fiabilidad compuesta cr fornell larcker sem afc cargas factoriales" },
      { id: "dcohen", group: "calc", url: "/herramientas/tamano-efecto-d-cohen/",
        title: "Tamaño del Efecto (d de Cohen, g de Hedges, r)",
        sub: "Conversión e interpretación con intervalos de confianza",
        kw: "tamano del efecto d cohen hedges r potencia" },
      { id: "rci", group: "calc", url: "/herramientas/calculadora-rci-cambio-clinico/",
        title: "Índice de Cambio Fiable (RCI Jacobson-Truax)",
        sub: "Evalúa cambio clínico real pre/post terapia",
        kw: "rci cambio clinico fiable jacobson truax terapia pre post" },
      { id: "baremos", group: "calc", url: "/herramientas/generador-baremos-percentiles/",
        title: "Generador de Baremos, Percentiles y Puntuaciones T/Z",
        sub: "Crea tablas normativas locales desde tu muestra en segundos",
        kw: "baremos percentiles puntuacion z t normas locales muestra" },
      { id: "desccorr", group: "calc", url: "/herramientas/tabla-descriptivos-correlaciones-apa7/",
        title: "Tabla de Descriptivos + Correlaciones APA 7",
        sub: "Media, DE y matriz de correlaciones combinada lista para Word",
        kw: "tabla descriptivos correlaciones media desviacion matriz apa 7" },

      // Psychometric Tests & SST Regulatory Suites
      { id: "bigfive", group: "test", url: "/big-five/",
        title: "Test Big Five (Personalidad · 120 ítems · 30 facetas)",
        sub: "IPIP-NEO-120 en español · individual o enlace grupal gratis hasta 200",
        kw: "big five personalidad ocean ipip neo 120 facetas test gratis" },
      { id: "phqgad", group: "test", url: "/phq-gad/",
        title: "Depresión y Ansiedad (PHQ-9 + GAD-7)",
        sub: "Tamizaje clínico 16 preguntas · alerta ítem 9 (22 países) y baremos",
        kw: "phq 9 gad 7 depresion ansiedad tamizaje clinico item 9 test" },
      { id: "holland", group: "test", url: "/orientacion-vocacional/",
        title: "Orientación Vocacional (Holland RIASEC · 30 ítems)",
        sub: "O*NET Mini-IP · carreras y salarios hispanos · alternativa CHASIDE",
        kw: "orientacion vocacional holland riasec chaside carreras colegio test" },
      { id: "burnout", group: "test", url: "/burnout-laboral/",
        title: "Burnout Laboral (CBI-19 · Copenhagen Burnout Inventory)",
        sub: "Desgaste personal, laboral y con clientes · meta-análisis REGEMA",
        kw: "burnout desgaste laboral cbi 19 copenhagen estres trabajo" },
      { id: "rosenberg", group: "test", url: "/escala-rosenberg/",
        title: "Escala de Autoestima de Rosenberg (RSES-10)",
        sub: "10 ítems con recodificación inversa automática, baremos y SPSS",
        kw: "autoestima rosenberg rses 10 escala test gratis" },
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

      // Quick hubs
      { id: "hub-studio", group: "page", url: u("studioHub"), title: "BIVEC Studio (Los 7 módulos bioestadísticos y ML)", sub: "Todo 100 % local en tu navegador · SPSS .sav · 600 DPI", kw: "studio hub inicio todos modulos" },
      { id: "hub-tools", group: "page", url: "/herramientas/", title: "Catálogo completo: 27 Calculadoras APA 7 gratis", sub: "Fiabilidad, validez, pruebas de hipótesis y plantillas Word", kw: "calculadoras herramientas catalogo lista todas" },
      { id: "hub-planes", group: "page", url: "/instituciones/#planes", title: "Planes, Precios y Proforma PDF ($0 / $29 / $149)", sub: "Gratis hasta 200 personas · Pase de Estudio · Pro Anual", kw: "planes precios costo pagar proforma factura instituciones" }
    ];

    return items.map((it) => Object.assign({}, it, {
      _search: norm(`${it.title} ${it.sub} ${it.kw}`)
    }));
  }

  function searchItems(catalog, query) {
    const q = norm(query);
    if (!q) return catalog.slice(0, 8);
    const terms = q.split(" ").filter(Boolean);
    const scored = [];
    for (let i = 0; i < catalog.length; i++) {
      const it = catalog[i];
      const titleN = norm(it.title);
      const kwN = norm(it.kw);
      let score = 0;
      let matched = 0;
      for (let j = 0; j < terms.length; j++) {
        const term = terms[j];
        if (titleN.includes(term)) { score += 12; matched++; }
        else if (kwN.includes(term)) { score += 8; matched++; }
        else if (it._search.includes(term)) { score += 4; matched++; }
      }
      if (matched === terms.length) {
        if (titleN.startsWith(q)) score += 15;
        else if (kwN.includes(q)) score += 10;
        scored.push({ item: it, score });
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

    // 1. Inject header trigger button inside .bvc-actions
    const actions = document.querySelector(".bvc-actions");
    if (actions && !document.getElementById("bvcCmdkTrigger")) {
      const btn = document.createElement("button");
      btn.id = "bvcCmdkTrigger";
      btn.type = "button";
      btn.className = "bvc-cmdk-trigger";
      btn.setAttribute("aria-label", t.aria);
      btn.setAttribute("title", t.aria);
      btn.innerHTML = `${SEARCH_SVG}<span class="bvc-cmdk-tr-txt">${t.btn}</span><kbd class="bvc-cmdk-kbd">${kbdLabel}</kbd>`;
      btn.addEventListener("click", open);
      actions.insertBefore(btn, actions.firstChild);
    }

    // 2. Build modal DOM (hidden until opened, 0ms instant show)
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
          <button type="button" id="bvcCmdkClose" class="bvc-cmdk-close" aria-label="Cerrar">${CLOSE_SVG}</button>
        </div>
        <div class="bvc-cmdk-chips" id="bvcCmdkChips">
          ${t.chips.map((c) => `<button type="button" class="bvc-cmdk-chip" data-q="${c}">${c}</button>`).join("")}
        </div>
        <div id="bvcCmdkList" class="bvc-cmdk-list" role="listbox"></div>
        <div class="bvc-cmdk-foot">
          <span>${t.hintNav}</span>
          <span>BIVEC · 41 herramientas y tests</span>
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

    function renderList() {
      const q = input.value || "";
      currentHits = searchItems(catalog, q);
      activeIdx = Math.min(activeIdx, Math.max(0, currentHits.length - 1));
      if (!currentHits.length) {
        listEl.innerHTML = `<div class="bvc-cmdk-empty">${esc(t.empty)}</div>`;
        return;
      }
      listEl.innerHTML = currentHits.map((it, idx) => {
        const grp = (t.groups && t.groups[it.group]) || it.group;
        return `<a class="bvc-cmdk-row${idx === activeIdx ? " is-active" : ""}" href="${esc(it.url)}" role="option" aria-selected="${idx === activeIdx ? "true" : "false"}" data-idx="${idx}">
          <div class="bvc-cmdk-row-main">
            <div class="bvc-cmdk-row-top"><strong>${esc(it.title)}</strong><span class="bvc-cmdk-tag">${esc(grp)}</span></div>
            <span class="bvc-cmdk-sub">${esc(it.sub)}</span>
          </div>
          <span class="bvc-cmdk-go">${ENTER_SVG}</span>
        </a>`;
      }).join("");
    }

    function open(initialQuery) {
      modal.hidden = false;
      modal.classList.add("is-open");
      if (typeof initialQuery === "string") input.value = initialQuery;
      activeIdx = 0;
      renderList();
      input.focus();
      input.select();
    }

    function close() {
      modal.classList.remove("is-open");
      modal.hidden = true;
    }

    input.addEventListener("input", () => { activeIdx = 0; renderList(); });
    modal.querySelector("#bvcCmdkClose").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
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
        location.href = currentHits[activeIdx].url;
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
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
      version: "29.6.0",
      open,
      close,
      search: (q) => searchItems(catalog, q),
      catalog
    };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildCatalog, searchItems, norm };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountCmdk);
    else mountCmdk();
  }
})(typeof window !== "undefined" ? window : globalThis);

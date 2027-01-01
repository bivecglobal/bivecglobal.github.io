/* ==========================================================================
   BIVEC ML & Deep Neural Studio UI v27.0 (MIT License · 5 Languages)
   - Levels 1 & 2: Instant 0-MB local AutoML + Deep Neural Network Builder
   - Level 3: Opt-in Open-Weight Transformers (ONNX / WebGPU via Transformers.js)
   - Full integration with BivecStudioIO (5,000-broken-file armor), Cleaner
     session handoff, and BivecStudioExport (PNG/SVG/Word/600 DPI TIFF .zip)
   ========================================================================== */
(function (global) {
  "use strict";

  const I18N = {
    es: {
      uploadBtn: "Subir Excel / CSV / SPSS (.sav)",
      demoLabel: "Dataset de prueba",
      level1Title: "Nivel 1 · Clínico Simple",
      level1Sub: "Red [8] · Tanh · Alta interpretabilidad",
      level2Title: "Nivel 2 · Profunda Estándar",
      level2Sub: "Red [32 → 16] · ReLU + Dropout 15 %",
      level3Title: "Nivel 3 · Profunda Avanzada",
      level3Sub: "Red [64 → 32 → 16] · GELU + Dropout 25 %",
      level4Title: "Nivel 4 · Autoencoder Anomalías",
      level4Sub: "No supervisado · K-Means++ + PCA + P95",
      targetLbl: "Variable objetivo (qué quieres predecir)",
      unsupervisedOpt: "Modo No Supervisado (Clústeres K-Means++ + Autoencoder Anomalías)",
      predLbl: "Variables predictoras (entradas del modelo)",
      searchPh: "Buscar variable...",
      btnMain: "Principales",
      btnAll: "Todas",
      btnClear: "Limpiar",
      nnBuilderTitle: "Constructor Visual de Red Neuronal Profunda (Nivel 2)",
      addLayer: "+ Añadir capa oculta",
      actLbl: "Activación",
      dropLbl: "Dropout (%)",
      lrLbl: "Learning Rate",
      epLbl: "Épocas máx.",
      foldsLbl: "Validación (k-Fold)",
      trainBtn: "Entrenar AutoML + Red Neuronal (100 % local)",
      training: "Entrenando 6 modelos + Red Neuronal Profunda...",
      tabAuto: "AutoML y XAI",
      tabNN: "Red Neuronal",
      tabDiag: "Diagnóstico y Simulador",
      tabL3: "Nivel 3: IA Preentrenada",
      tabCode: "Código y APA 7",
      kpiWinner: "Modelo Ganador",
      kpiLift: "Mejora vs. azar/media",
      kpiNN: "Tu Red Neuronal",
      kpiMeta: "Muestra y Tiempo",
      rulesTitle: "Reglas de decisión clínicas / interpretables (Árbol CART)",
      simTitle: "Simulador «Qué pasaría si…» (Predicción en tiempo real)",
      simSub: "Modifica cualquier variable para predecir un nuevo caso y ver qué factores empujan el resultado hacia arriba o abajo.",
      simModelLbl: "Modelo activo en simulador",
      simWinner: "Ganador AutoML",
      simNN: "Tu Red Neuronal",
      simPredLbl: "Predicción del caso simulado",
      simDrivers: "Factores que más explican este caso (XAI local)",
      l3Intro: "Analiza columnas de texto abierto (entrevistas, encuestas, comentarios) con IA 100 % local en tu navegador. Por defecto corre en 0 MB (instantáneo en celular); opcionalmente puedes activar modelos neuronales abiertos de Hugging Face (Apache-2.0 / MIT) vía ONNX/WebGPU sin subir un solo dato a servidores.",
      l3TextCol: "Columna de texto abierto a analizar",
      l3NoText: "Este dataset no tiene columnas de texto abierto. Prueba «Burnout SST Mixto» o «UX NPS Churn», o sube un Excel con preguntas abiertas.",
      l3RunInstant: "Analizar texto ahora (0 MB · Instantáneo)",
      l3OptInTitle: "Modelos Preentrenados Abiertos (ONNX / WebGPU · Descarga opcional al navegador)",
      l3Card1Title: "Embeddings Semánticos Transformer (MiniLM-L6-v2)",
      l3Card1Desc: "Vectores neuronales de 384 dimensiones (Apache-2.0, ~23 MB cuantizado). Agrupa respuestas por significado real aunque usen palabras distintas.",
      l3Card2Title: "Sentimiento Multilingüe DistilBERT (5 idiomas)",
      l3Card2Desc: "Transformer multilingüe ES/PT/EN/FR/DE (Apache-2.0, ~68 MB cuantizado). Detecta polaridad positiva, neutral o negativa en comentarios abiertos.",
      l3Activate: "Descargar y ejecutar local",
      codeCopy: "Copiar",
      codeCopied: "✓ Copiado",
      dlModelJson: "Descargar modelo (.json)",
      dlZip: "Kit revista 600 DPI (.zip)",
      dlDocx: "Descargar informe en Word",
      dlPng: "PNG",
      dlSvg: "SVG",
      zoomHint: "Toca el gráfico para ampliar en pantalla completa",
      apaTitle: "Párrafo metodológico TRIPOD-AI / APA 7 listo para tu tesis o artículo",
      pyTitle: "Python reproducible (scikit-learn + PyTorch nn.Module )",
      rTitle: "R reproducible (tidymodels )"
    },
    pt: {
      uploadBtn: "Enviar Excel / CSV / SPSS (.sav)",
      demoLabel: "Dataset de exemplo",
      level1Title: "Nível 1 · Clínico Simples",
      level1Sub: "Rede [8] · Tanh · Alta interpretabilidade",
      level2Title: "Nível 2 · Profunda Padrão",
      level2Sub: "Rede [32 → 16] · ReLU + Dropout 15%",
      level3Title: "Nível 3 · Profunda Avançada",
      level3Sub: "Rede [64 → 32 → 16] · GELU + Dropout 25%",
      level4Title: "Nível 4 · Autoencoder Anomalias",
      level4Sub: "Não supervisionado · K-Means++ + PCA + P95",
      targetLbl: "Variável alvo (o que você quer prever)",
      unsupervisedOpt: "Modo Não Supervisionado (K-Means++ + Autoencoder Anomalias)",
      predLbl: "Variáveis preditoras (entradas do modelo)",
      searchPh: "Buscar variável...",
      btnMain: "Principais",
      btnAll: "Todas",
      btnClear: "Limpar",
      nnBuilderTitle: "Construtor Visual de Rede Neural Profunda (Nível 2)",
      addLayer: "+ Adicionar camada oculta",
      actLbl: "Ativação",
      dropLbl: "Dropout (%)",
      lrLbl: "Learning Rate",
      epLbl: "Épocas máx.",
      foldsLbl: "Validação (k-Fold)",
      trainBtn: "Treinar AutoML + Rede Neural (100% local)",
      training: "Treinando 6 modelos + Rede Neural Profunda...",
      tabAuto: "AutoML e XAI",
      tabNN: "Rede Neural",
      tabDiag: "Diagnóstico e Simulador",
      tabL3: "Nível 3: IA Pré-treinada",
      tabCode: "Código e APA 7",
      kpiWinner: "Modelo Vencedor",
      kpiLift: "Ganho vs. acaso/média",
      kpiNN: "Sua Rede Neural",
      kpiMeta: "Amostra e Tempo",
      rulesTitle: "Regras clínicas / interpretáveis (Árvore CART)",
      simTitle: "Simulador «E se…» (Predição em tempo real)",
      simSub: "Altere qualquer variável para prever um novo caso e ver quais fatores mais influenciam o resultado.",
      simModelLbl: "Modelo ativo no simulador",
      simWinner: "Vencedor AutoML",
      simNN: "Sua Rede Neural",
      simPredLbl: "Predição do caso simulado",
      simDrivers: "Fatores que mais explicam este caso (XAI local)",
      l3Intro: "Analise colunas de texto aberto com IA 100% local no navegador. Por padrão roda em 0 MB; opcionalmente ative modelos abertos Hugging Face (Apache-2.0 / MIT) via ONNX/WebGPU sem enviar dados.",
      l3TextCol: "Coluna de texto aberto",
      l3NoText: "Este dataset não tem colunas de texto aberto. Experimente «Burnout SST» ou «UX NPS Churn», ou envie seu Excel.",
      l3RunInstant: "Analisar texto agora (0 MB · Instantâneo)",
      l3OptInTitle: "Modelos Pré-treinados Abertos (ONNX / WebGPU · Download opcional)",
      l3Card1Title: "Embeddings Semânticos Transformer (MiniLM-L6-v2)",
      l3Card1Desc: "Vetores neurais de 384 dimensões (Apache-2.0, ~23 MB). Agrupa respostas pelo significado real.",
      l3Card2Title: "Sentimento Multilíngue DistilBERT (5 idiomas)",
      l3Card2Desc: "Transformer multilíngue PT/ES/EN/FR/DE (Apache-2.0, ~68 MB). Classifica polaridade positiva, neutra ou negativa.",
      l3Activate: "Baixar e executar local",
      codeCopy: "Copiar",
      codeCopied: "✓ Copiado",
      dlModelJson: "Baixar modelo (.json)",
      dlZip: "Kit revista 600 DPI (.zip)",
      dlDocx: "Baixar relatório em Word",
      dlPng: "PNG",
      dlSvg: "SVG",
      zoomHint: "Toque no gráfico para ampliar em tela cheia",
      apaTitle: "Texto metodológico TRIPOD-AI / APA 7 pronto para artigo",
      pyTitle: "Python reproduzível (scikit-learn + PyTorch )",
      rTitle: "R reproduzível (tidymodels )"
    },
    en: {
      uploadBtn: "Upload Excel / CSV / SPSS (.sav)",
      demoLabel: "Sample dataset",
      level1Title: "Level 1 · Clinical Simple",
      level1Sub: "Net [8] · Tanh · High interpretability",
      level2Title: "Level 2 · Standard Deep",
      level2Sub: "Net [32 → 16] · ReLU + 15% Dropout",
      level3Title: "Level 3 · Advanced Deep",
      level3Sub: "Net [64 → 32 → 16] · GELU + 25% Dropout",
      level4Title: "Level 4 · Anomaly Autoencoder",
      level4Sub: "Unsupervised · K-Means++ + PCA + P95",
      targetLbl: "Target variable (what to predict)",
      unsupervisedOpt: "Unsupervised Mode (K-Means++ Clusters + Anomaly Autoencoder)",
      predLbl: "Predictor features (model inputs)",
      searchPh: "Search feature...",
      btnMain: "Primary",
      btnAll: "All",
      btnClear: "Clear",
      nnBuilderTitle: "Visual Deep Neural Network Builder (Level 2)",
      addLayer: "+ Add hidden layer",
      actLbl: "Activation",
      dropLbl: "Dropout (%)",
      lrLbl: "Learning Rate",
      epLbl: "Max Epochs",
      foldsLbl: "CV Folds",
      trainBtn: "Train AutoML + Neural Net (100% local)",
      training: "Training 6 models + Deep Neural Network...",
      tabAuto: "AutoML & XAI",
      tabNN: "Neural Network",
      tabDiag: "Diagnostics & What-If",
      tabL3: "Level 3: Pretrained AI",
      tabCode: "Code & APA 7",
      kpiWinner: "Winning Model",
      kpiLift: "Lift vs. baseline",
      kpiNN: "Your Neural Net",
      kpiMeta: "Sample & Speed",
      rulesTitle: "Interpretable clinical / IF-THEN decision rules (CART)",
      simTitle: "Live «What-If» Simulator (Single-Case Prediction)",
      simSub: "Adjust any predictor to simulate a new case and inspect the local XAI drivers pushing the prediction.",
      simModelLbl: "Active simulator model",
      simWinner: "AutoML Winner",
      simNN: "Your Neural Net",
      simPredLbl: "Simulated case prediction",
      simDrivers: "Top local drivers explaining this case (XAI)",
      l3Intro: "Analyze open-ended text columns locally in your browser. Instant 0-MB semantic clustering runs on any phone; optionally activate open-weight Hugging Face Transformers (Apache-2.0 / MIT) via ONNX/WebGPU with zero server uploads.",
      l3TextCol: "Open-text column to analyze",
      l3NoText: "This dataset has no open-text column. Try «Burnout SST» or «UX NPS Churn», or upload a survey Excel.",
      l3RunInstant: "Analyze text now (0 MB · Instant)",
      l3OptInTitle: "Open-Weight Pretrained Models (ONNX / WebGPU · Optional browser download)",
      l3Card1Title: "Transformer Semantic Embeddings (MiniLM-L6-v2)",
      l3Card1Desc: "384-D neural vectors (Apache-2.0, ~23 MB quantized). Clusters responses by true semantic meaning.",
      l3Card2Title: "Multilingual Sentiment DistilBERT (5 languages)",
      l3Card2Desc: "Multilingual Transformer EN/ES/PT/FR/DE (Apache-2.0, ~68 MB). Classifies positive, neutral, or negative sentiment.",
      l3Activate: "Download & run locally",
      codeCopy: "Copy",
      codeCopied: "✓ Copied",
      dlModelJson: "Download model (.json)",
      dlZip: "600 DPI Journal Kit (.zip)",
      dlDocx: "Download Word report",
      dlPng: "PNG",
      dlSvg: "SVG",
      zoomHint: "Tap figure to inspect full screen",
      apaTitle: "TRIPOD-AI / APA 7 Methods & Results paragraph",
      pyTitle: "Reproducible Python (scikit-learn + PyTorch nn.Module )",
      rTitle: "Reproducible R (tidymodels )"
    },
    fr: {
      uploadBtn: "Importer Excel / CSV / SPSS (.sav)",
      demoLabel: "Jeu de données d'essai",
      level1Title: "Niveau 1 · Clinique Simple",
      level1Sub: "Réseau [8] · Tanh · Interprétable",
      level2Title: "Niveau 2 · Profond Standard",
      level2Sub: "Réseau [32 → 16] · ReLU + Dropout 15 %",
      level3Title: "Niveau 3 · Profond Avancé",
      level3Sub: "Réseau [64 → 32 → 16] · GELU + Dropout 25 %",
      level4Title: "Niveau 4 · Auto-encodeur Anomalies",
      level4Sub: "Non supervisé · K-Means++ + ACP + P95",
      targetLbl: "Variable cible (à prédire)",
      unsupervisedOpt: "Mode Non Supervisé (K-Means++ + Auto-encodeur Anomalies)",
      predLbl: "Variables prédictives",
      searchPh: "Rechercher une variable...",
      btnMain: "Principales",
      btnAll: "Toutes",
      btnClear: "Effacer",
      nnBuilderTitle: "Constructeur Visuel de Réseau de Neurones (Niveau 2)",
      addLayer: "+ Ajouter une couche cachée",
      actLbl: "Activation",
      dropLbl: "Dropout (%)",
      lrLbl: "Taux d'apprentissage",
      epLbl: "Époques max.",
      foldsLbl: "Validation (k-Fold)",
      trainBtn: "Entraîner AutoML + Réseau Neuronal (100 % local)",
      training: "Entraînement de 6 modèles + Réseau profond...",
      tabAuto: "AutoML & XAI",
      tabNN: "Réseau Neuronal",
      tabDiag: "Diagnostic & Simulateur",
      tabL3: "Niveau 3 : IA Pré-entraînée",
      tabCode: "Code & APA 7",
      kpiWinner: "Modèle Gagnant",
      kpiLift: "Gain vs. hasard/moy.",
      kpiNN: "Votre Réseau",
      kpiMeta: "Échantillon & Temps",
      rulesTitle: "Règles de décision interprétables (Arbre CART)",
      simTitle: "Simulateur « Et si… » (Prédiction en direct)",
      simSub: "Modifiez n'importe quelle variable pour prédire un cas et voir les facteurs explicatifs locaux.",
      simModelLbl: "Modèle actif",
      simWinner: "Gagnant AutoML",
      simNN: "Votre Réseau",
      simPredLbl: "Prédiction simulée",
      simDrivers: "Facteurs locaux principaux (XAI)",
      l3Intro: "Analysez vos réponses ouvertes localement (0 Mo par défaut) ou activez des Transformers ouverts Hugging Face (Apache-2.0) via ONNX/WebGPU sans rien téléverser.",
      l3TextCol: "Colonne texte ouvert",
      l3NoText: "Aucune colonne texte ouvert détectée. Essayez « Burnout SST » ou importez un fichier avec verbatims.",
      l3RunInstant: "Analyser maintenant (0 Mo · Instantané)",
      l3OptInTitle: "Modèles Pré-entraînés Ouverts (ONNX / WebGPU · Optionnel)",
      l3Card1Title: "Embeddings Sémantiques Transformer (MiniLM-L6-v2)",
      l3Card1Desc: "Vecteurs neuronaux 384-D (Apache-2.0, ~23 Mo). Regroupe les verbatims par sens réel.",
      l3Card2Title: "Sentiment Multilingue DistilBERT",
      l3Card2Desc: "Transformer multilingue (Apache-2.0, ~68 Mo). Détecte la polarité positive, neutre ou négative.",
      l3Activate: "Télécharger et exécuter",
      codeCopy: "Copier",
      codeCopied: "✓ Copié",
      dlModelJson: "Modèle (.json)",
      dlZip: "Kit revue 600 DPI (.zip)",
      dlDocx: "Télécharger le rapport Word",
      dlPng: "PNG",
      dlSvg: "SVG",
      zoomHint: "Touchez le graphique pour agrandir",
      apaTitle: "Paragraphe TRIPOD-AI / APA 7 prêt à publier",
      pyTitle: "Python reproductible (scikit-learn + PyTorch )",
      rTitle: "R reproductible (tidymodels )"
    },
    de: {
      uploadBtn: "Excel / CSV / SPSS (.sav) laden",
      demoLabel: "Beispieldatensatz",
      level1Title: "Stufe 1 · Klinisch Einfach",
      level1Sub: "Netz [8] · Tanh · Gut interpretierbar",
      level2Title: "Stufe 2 · Standard Tief",
      level2Sub: "Netz [32 → 16] · ReLU + 15 % Dropout",
      level3Title: "Stufe 3 · Tief Erweitert",
      level3Sub: "Netz [64 → 32 → 16] · GELU + 25 % Dropout",
      level4Title: "Stufe 4 · Anomalie-Autoencoder",
      level4Sub: "Unüberwacht · K-Means++ + PCA + P95",
      targetLbl: "Zielvariable (Vorhersage)",
      unsupervisedOpt: "Unüberwachter Modus (K-Means++ + Anomalie-Autoencoder)",
      predLbl: "Prädiktoren (Eingangsmerkmale)",
      searchPh: "Variable suchen...",
      btnMain: "Wichtigste",
      btnAll: "Alle",
      btnClear: "Leeren",
      nnBuilderTitle: "Visueller Deep-Neural-Network-Builder (Stufe 2)",
      addLayer: "+ Versteckte Schicht hinzufügen",
      actLbl: "Aktivierung",
      dropLbl: "Dropout (%)",
      lrLbl: "Lernrate",
      epLbl: "Max. Epochen",
      foldsLbl: "k-Fold CV",
      trainBtn: "AutoML + Neuronales Netz lokal trainieren",
      training: "Trainiere 6 Modelle + Tiefes Neuronales Netz...",
      tabAuto: "AutoML & XAI",
      tabNN: "Neuronales Netz",
      tabDiag: "Diagnose & Simulator",
      tabL3: "Stufe 3: Vortrainierte KI",
      tabCode: "MIT-Code & APA 7",
      kpiWinner: "Sieger-Modell",
      kpiLift: "Gewinn vs. Baseline",
      kpiNN: "Ihr Neuronales Netz",
      kpiMeta: "Stichprobe & Zeit",
      rulesTitle: "Interpretierbare Entscheidungsregeln (CART)",
      simTitle: "Live-«Was-wäre-wenn»-Simulator",
      simSub: "Ändern Sie beliebige Merkmale für eine Echtzeit-Vorhersage samt lokaler XAI-Erklärung.",
      simModelLbl: "Aktives Modell",
      simWinner: "AutoML-Sieger",
      simNN: "Ihr Neuronales Netz",
      simPredLbl: "Vorhersage des Falls",
      simDrivers: "Wichtigste lokale Treiber (XAI)",
      l3Intro: "Analysieren Sie Freitext-Spalten 100 % lokal (0 MB sofort) oder aktivieren Sie optionale offene Hugging-Face-Transformer (Apache-2.0) via ONNX/WebGPU ohne Upload.",
      l3TextCol: "Freitext-Spalte",
      l3NoText: "Keine Freitext-Spalte gefunden. Testen Sie «Burnout SST» oder laden Sie eine Umfrage hoch.",
      l3RunInstant: "Text jetzt analysieren (0 MB · Sofort)",
      l3OptInTitle: "Offene vortrainierte Modelle (ONNX / WebGPU · Optional)",
      l3Card1Title: "Semantische Transformer-Embeddings (MiniLM-L6-v2)",
      l3Card1Desc: "384-D neuronale Vektoren (Apache-2.0, ~23 MB). Clustert Texte nach echter Bedeutung.",
      l3Card2Title: "Mehrsprachige Sentiment-KI (DistilBERT)",
      l3Card2Desc: "Mehrsprachiger Transformer (Apache-2.0, ~68 MB). Erkennt positive, neutrale und negative Polarität.",
      l3Activate: "Lokal laden & ausführen",
      codeCopy: "Kopieren",
      codeCopied: "✓ Kopiert",
      dlModelJson: "MIT-Modell (.json)",
      dlZip: "Anti-Reviewer-Kit 600 DPI (.zip)",
      dlDocx: "Word-Bericht (.docx)",
      dlPng: "PNG",
      dlSvg: "SVG",
      zoomHint: "Grafik antippen für Vollbild",
      apaTitle: "TRIPOD-AI / APA-7-Methodenabsatz",
      pyTitle: "Reproduzierbares Python (scikit-learn + PyTorch )",
      rTitle: "Reproduzierbares R (tidymodels )"
    }
  };

  const DEMO_DATASETS = [
    { id: "uci_heart", file: "/datasets/03a_uci_heart_ccby.csv", label: { es: "Cardiología UCI Heart (n=303 · Binario)", en: "UCI Heart Cardiology (n=303 · Binary)", pt: "Cardiologia UCI Heart (n=303 · Binário)", fr: "Cardiologie UCI Heart (n=303 · Binaire)", de: "Kardiologie UCI Heart (n=303 · Binär)" } },
    { id: "sst_burnout_mixto", file: "/datasets/07_sst_burnout_mixto_es.csv", label: { es: "Burnout Laboral SST + Texto (n=150 · Mixto)", en: "Occupational Burnout + Open Text (n=150 · Mixed)", pt: "Burnout Ocupacional + Texto (n=150 · Misto)", fr: "Burnout Professionnel + Texte (n=150 · Mixte)", de: "Beruflicher Burnout + Text (n=150 · Gemischt)" } },
    { id: "palmer_penguins", file: "/datasets/05a_palmer_penguins_cc0.csv", label: { es: "Palmer Penguins (n=344 · 3 Clases)", en: "Palmer Penguins (n=344 · 3 Classes)", pt: "Palmer Penguins (n=344 · 3 Classes)", fr: "Palmer Penguins (n=344 · 3 Classes)", de: "Palmer Penguins (n=344 · 3 Klassen)" } },
    { id: "ux_nps_churn", file: "/datasets/10_ux_nps_churn_es.csv", label: { es: "UX Churn & NPS + Reseñas (n=180 · Mixto)", en: "UX Churn & NPS + Reviews (n=180 · Mixed)", pt: "UX Churn & NPS + Avaliações (n=180 · Misto)", fr: "UX Churn & NPS + Avis (n=180 · Mixte)", de: "UX Churn & NPS + Rezensionen (n=180 · Gemischt)" } },
    { id: "edu_student", file: "/datasets/09_edu_uci_student_ccby.csv", label: { es: "Rendimiento Estudiantil UCI (Regresión)", en: "UCI Student Performance (Regression)", pt: "Desempenho Estudantil UCI (Regressão)", fr: "Performance Étudiante UCI (Régression)", de: "UCI Schülerleistung (Regression)" } },
    { id: "policy_lalonde", file: "/datasets/11_policy_lalonde_nsw_pd.csv", label: { es: "Econometría Lalonde NSW (Regresión)", en: "Lalonde NSW Econometrics (Regression)", pt: "Econometria Lalonde NSW (Regressão)", fr: "Économétrie Lalonde NSW (Régression)", de: "Lalonde NSW Ökonometrie (Regression)" } },
    { id: "clinical_trial", file: "/datasets/01a_clinical_trial_cc0.csv", label: { es: "Ensayo Clínico RCT (Tabla/Predicción)", en: "Clinical Trial RCT (Table/Prediction)", pt: "Ensaio Clínico RCT (Tabela/Predição)", fr: "Essai Clinique RCT (Tableau/Prédiction)", de: "Klinische Studie RCT (Tabelle/Vorhersage)" } }
  ];

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  class BivecMLStudioApp {
    constructor(rootEl, lang) {
      this.root = rootEl;
      this.lang = I18N[lang] ? lang : "es";
      this.t = I18N[this.lang];
      this.dataset = null;
      this.datasetName = "";
      this.activeDemoId = "uci_heart";
      this.targetCol = "";
      this.predictorCols = [];
      this.predSearch = "";
      this.activeLevel = 2;
      this.nnLayers = [32, 16];
      this.nnActivation = "relu";
      this.nnDropout = 0.15;
      this.nnLr = 0.01;
      this.nnEpochs = 75;
      this.kFolds = 5;
      this.activeTab = "auto";
      this.lastRes = null;
      this.lastSvgs = {};
      this.simUseNN = false;
      this.simInputs = {};
      this.selectedTextCol = "";
      this.lastNlpRes = null;
      this.transformersMod = null;
      this.isBusy = false;
    }

    tr(es, en, pt, fr, de) {
      return { es, en, pt, fr, de }[this.lang] || en;
    }

    demoLabel(entry) {
      if (!entry) return "";
      if (typeof entry.label === "string") return entry.label;
      return entry.label[this.lang] || entry.label.en || entry.id;
    }

    async boot() {
      this.renderShell();
      this.bindShellEvents();
      this.detectHardware();

      // 1. Check URL ?dataset= deep link
      const params = new URLSearchParams(window.location.search || "");
      const urlDs = params.get("dataset");
      // 2. Check Cleaner / Studio handoff in sessionStorage
      let restored = false;
      if (!urlDs) {
        restored = await this.tryRestoreSessionFile();
      }
      if (!restored) {
        const pick = DEMO_DATASETS.find(d => d.id === urlDs) || DEMO_DATASETS[0];
        this.activeDemoId = pick.id;
        await this.loadDemo(pick.id);
      }
    }

    async tryRestoreSessionFile() {
      try {
        if (typeof sessionStorage === "undefined") return false;
        const raw = sessionStorage.getItem("bivec:studio_user_file");
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.columns) || !parsed.columns.length) return false;
        let rows = null;
        if (Array.isArray(parsed.grid) && parsed.grid.length) {
          const cols = parsed.columns;
          rows = parsed.grid.map(arr => {
            const obj = {};
            for (let i = 0; i < cols.length; i++) obj[cols[i]] = arr[i] == null ? "" : arr[i];
            return obj;
          });
        } else if (Array.isArray(parsed.rows) && parsed.rows.length) {
          rows = parsed.rows;
        }
        if (!rows || !rows.length) return false;
        const ds = global.BivecStudioIO.buildDatasetObject(parsed.columns, rows, parsed.meta || {});
        const fname = (parsed.meta && parsed.meta.fileName) || parsed.fileName || this.tr("Base_Usuario", "User_Dataset", "Base_Usuario", "Base_Utilisateur", "Benutzerdaten");
        this.applyDataset(ds, fname, false);
        return true;
      } catch {
        return false;
      }
    }

    async loadDemo(demoId) {
      const entry = DEMO_DATASETS.find(d => d.id === demoId) || DEMO_DATASETS[0];
      this.activeDemoId = entry.id;
      const sel = this.root.querySelector("#mlDemoSel");
      if (sel) sel.value = entry.id;
      try {
        const resp = await fetch(entry.file);
        const text = await resp.text();
        const ds = global.BivecStudioIO.parseDelimitedText(text);
        if (ds && ds.meta) ds.meta.fileName = entry.id + ".csv";
        this.applyDataset(ds, this.demoLabel(entry), true);
      } catch (e) {
        this.showError(this.tr("Error al cargar dataset: ", "Error loading dataset: ", "Erro ao carregar dataset: ", "Erreur de chargement : ", "Fehler beim Laden des Datensatzes: ") + e.message);
      }
    }

    async handleUserFile(file) {
      if (!file) return;
      try {
        const ds = await global.BivecStudioIO.parseAnyFile(file);
        if (!ds || !ds.rows || !ds.rows.length) {
          this.showError(this.tr("El archivo no contiene filas válidas.", "The file contains no valid rows.", "O arquivo não contém linhas válidas.", "Le fichier ne contient aucune ligne valide.", "Die Datei enthält keine gültigen Zeilen."));
          return;
        }
        this.applyDataset(ds, file.name, false);
        // Save in unified compact grid schema so ALL Studio modules (Core 1-6, ML #7, Networks #8) restore it seamlessly
        try {
          const cols = ds.columns || [];
          const grid = ds.rows.slice(0, 3000).map(r => cols.map(c => (r[c] == null ? "" : r[c])));
          const payload = JSON.stringify({ fileName: file.name, columns: cols, grid, meta: { fileName: file.name, sheetName: ds.meta && ds.meta.sheetName } });
          if (payload.length <= 4200000) sessionStorage.setItem("bivec:studio_user_file", payload);
          else sessionStorage.removeItem("bivec:studio_user_file");
        } catch {}
      } catch (e) {
        this.showError(this.tr("Error leyendo archivo: ", "Error reading file: ", "Erro ao ler arquivo: ", "Erreur de lecture du fichier : ", "Fehler beim Lesen der Datei: ") + e.message);
      }
    }

    applyDataset(ds, label, isDemo) {
      this.dataset = ds;
      this.datasetName = label || "dataset";
      this.isDemoDataset = Boolean(isDemo);
      this.piiDismissed = false;
      const sug = global.BivecStudioML.suggestDefaultColumns(ds);
      this.targetCol = sug.target || "__unsupervised__";
      this.predictorCols = sug.predictors || [];
      this.selectedTextCol = sug.textCol || "";
      this.lastNlpRes = null;
      this.renderDemoBanner();
      this.renderSheetBar();
      this.renderPiiBanner();
      this.renderControls();
      this.runTraining();
    }

    renderDemoBanner() {
      const box = this.root.querySelector("#mlDemoBanner");
      if (!box) return;
      if (!this.isDemoDataset) {
        box.innerHTML = "";
        return;
      }
      const head = this.tr("Estás viendo un ejemplo de prueba.", "You are viewing a sample dataset.", "Você está vendo um exemplo de teste.", "Vous consultez un exemple de démonstration.", "Sie sehen einen Beispieldatensatz.");
      const sub = this.tr("Sube tu propio Excel o SPSS (.sav) para entrenar modelos con tus datos reales.", "Upload your own Excel or SPSS (.sav) file to train models on your real data.", "Envie seu Excel ou SPSS (.sav) para treinar modelos com seus dados reais.", "Importez votre Excel ou SPSS (.sav) pour entraîner vos modèles.", "Laden Sie Ihre eigene Excel- oder SPSS-Datei (.sav) für echte Analysen hoch.");
      const btnLbl = this.tr("Subir mi archivo", "Upload my file", "Enviar meu arquivo", "Importer mon fichier", "Meine Datei laden");
      box.innerHTML = `<div class="wb-demo-pill" role="status"><strong>${esc(head)}</strong></div>`;
      const btn = box.querySelector("#mlDemoUpBtn");
      if (btn) btn.addEventListener("click", () => {
        const fi = this.root.querySelector("#mlFileIn");
        if (fi) fi.click();
      });
    }

    renderPiiBanner() {
      const wrap = this.root.querySelector("#mlPiiWrap");
      if (!wrap) return;
      if (this.isDemoDataset || this.piiDismissed || !this.dataset || !Array.isArray(this.dataset.columns) || !this.dataset.columns.length) {
        wrap.innerHTML = "";
        return;
      }
      if (!global.BivecPiiGuard) {
        if (!document.querySelector('script[data-bvc-pii="1"]')) {
          const s = document.createElement("script");
          s.src = "/shared/bivec-pii-guard.js?v=20261231v467";
          s.async = true;
          s.setAttribute("data-bvc-pii", "1");
          s.onload = () => this.renderPiiBanner();
          document.head.appendChild(s);
        }
        return;
      }
      const scan = global.BivecPiiGuard.scanTable(this.dataset.columns, this.dataset.rows || [], { lang: this.lang });
      if (!scan || !scan.hasPii) {
        wrap.innerHTML = "";
        return;
      }
      wrap.innerHTML = global.BivecPiiGuard.renderBannerHtml(scan, this.lang, {
        showDropBtn: true,
        showDismissBtn: true,
        dropBtnId: "mlPiiDropBtn",
        dismissBtnId: "mlPiiDismissBtn"
      });
      const dropBtn = wrap.querySelector("#mlPiiDropBtn");
      if (dropBtn) {
        dropBtn.addEventListener("click", () => {
          const keptCols = this.dataset.columns.filter(c => !scan.piiColNames.has(c));
          if (!keptCols.length) return;
          const keptRows = (this.dataset.rows || []).map(row => {
            const obj = {};
            keptCols.forEach(c => { obj[c] = row[c]; });
            return obj;
          });
          const nextDs = global.BivecStudioIO.buildDatasetObject(keptCols, keptRows, Object.assign({}, this.dataset.meta || {}));
          this.applyDataset(nextDs, this.datasetName, false);
        });
      }
      const disBtn = wrap.querySelector("#mlPiiDismissBtn");
      if (disBtn) {
        disBtn.addEventListener("click", () => {
          this.piiDismissed = true;
          wrap.innerHTML = "";
        });
      }
    }

    detectHardware() {
      const hasWebGPU = typeof navigator !== "undefined" && "gpu" in navigator;
      const ram = (typeof navigator !== "undefined" && navigator.deviceMemory)
        ? `${navigator.deviceMemory} GB RAM`
        : this.tr("RAM estándar", "Standard RAM", "RAM padrão", "RAM standard", "Standard-RAM");
      const cores = (typeof navigator !== "undefined" && navigator.hardwareConcurrency)
        ? `${navigator.hardwareConcurrency} ${this.tr("hilos CPU", "CPU threads", "threads CPU", "threads CPU", "CPU-Threads")}`
        : this.tr("CPU local", "Local CPU", "CPU local", "CPU local", "Lokale CPU");
      this.hw = { hasWebGPU, ram, cores };
    }

    renderShell() {
      const t = this.t;
      const demoOpts = DEMO_DATASETS.map(d => `<option value="${d.id}">${esc(this.demoLabel(d))}</option>`).join("");
      const isCompact = typeof window !== "undefined" && window.innerWidth <= 960;
      const cfgLbl = this.tr("Configurar modelo y variables", "Configure model & variables", "Configurar modelo e variáveis", "Configurer modèle et variables", "Modell & Variablen konfigurieren");
      const cfgBrief = this.tr("AutoML + Red Neuronal", "AutoML + Neural Net", "AutoML + Rede Neural", "AutoML + Réseau Neuronal", "AutoML + Neuronales Netz");
      const advLbl = this.tr("Ajustes avanzados (arquitectura neuronal, capas y k-Fold)", "Advanced settings (neural architecture, layers & k-Fold)", "Configurações avançadas (arquitetura neural, camadas e k-Fold)", "Paramètres avancés (architecture neuronale, couches et k-Fold)", "Erweiterte Einstellungen (Architektur, Schichten & k-Fold)");
      this.root.innerHTML = `
        <div class="bvc-st-panel" style="margin-bottom:12px;">
          <div class="bvc-st-bar" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:0;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;max-width:100%;">
              <label class="bvc-st-btn primary" style="cursor:pointer;max-width:100%;">
                ${esc(t.uploadBtn)}
                <input id="mlFileIn" type="file" accept=".xlsx,.xls,.csv,.tsv,.sav,.zsav,.txt" style="display:none;" aria-label="${esc(t.uploadBtn)}" />
              </label>
              <span id="mlDsMeta" style="font-size:0.8125rem;color:#475569;font-weight:600;word-break:break-word;"></span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;max-width:100%;flex:1 1 240px;justify-content:flex-end;">
              <label for="mlDemoSel" style="font-size:0.8125rem;color:#64748B;font-weight:600;white-space:nowrap;">${esc(t.demoLabel)}:</label>
              <select id="mlDemoSel" style="padding:8px 10px;border-radius:12px;border:1px solid #CBD5E1;font-size:0.8125rem;background:#FFF;color:#0F172A;min-width:0;max-width:100%;flex:1 1 180px;">${demoOpts}</select>
            </div>
          </div>
          <div id="mlSheetWrap" style="margin-top:8px;display:none;"></div>
          <div id="mlPiiWrap" style="margin-top:8px;"></div>
        </div>

        <div id="mlDemoBanner"></div>

        <div class="bvc-st-panel st-panel-ctrl" style="margin-bottom:12px;">
          <details id="mlCtrlWrap" class="st-ctrl-wrap"${isCompact ? "" : " open"}>
            <summary class="st-ctrl-sum">
              <span>${esc(cfgLbl)}</span>
              <span class="st-ctrl-brief">${esc(cfgBrief)}</span>
            </summary>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;align-items:start;">
              <div>
                <div class="st-field">
                  <label for="mlTargetSel">${esc(t.targetLbl)}</label>
                  <select id="mlTargetSel" style="width:100%;padding:9px 10px;border-radius:12px;border:1px solid #CBD5E1;font-size:0.875rem;background:#FFF;"></select>
                </div>
                <div class="st-field" style="margin-top:10px;">
                  <label for="mlPredSearch">${esc(t.predLbl)} <span id="mlPredCount" style="color:#0F766E;font-weight:700;"></span></label>
                  <div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                    <input id="mlPredSearch" type="search" class="st-col-search" placeholder="${esc(t.searchPh)}" aria-label="${esc(t.searchPh)}" style="flex:1;min-width:120px;" />
                    <button type="button" class="st-mini-btn" id="mlBtnMain">${esc(t.btnMain)}</button>
                    <button type="button" class="st-mini-btn" id="mlBtnAll">${esc(t.btnAll)}</button>
                    <button type="button" class="st-mini-btn" id="mlBtnClear">${esc(t.btnClear)}</button>
                  </div>
                  <div id="mlPredList" class="st-col-list" style="max-height:178px;overflow-y:auto;"></div>
                </div>
              </div>

              <div>
                <details class="wb-adv-fold" id="mlAdvFold">
                  <summary>${esc(advLbl)}</summary>
                  <div class="wb-adv-fold-body">
                    <div class="ml-level-strip" id="mlLevelStrip" style="margin-top:0;">
                      <button type="button" class="ml-level-btn" data-lvl="1"><strong>${esc(t.level1Title)}</strong><span>${esc(t.level1Sub)}</span></button>
                      <button type="button" class="ml-level-btn active" data-lvl="2"><strong>${esc(t.level2Title)}</strong><span>${esc(t.level2Sub)}</span></button>
                      <button type="button" class="ml-level-btn" data-lvl="3"><strong>${esc(t.level3Title)}</strong><span>${esc(t.level3Sub)}</span></button>
                      <button type="button" class="ml-level-btn" data-lvl="4"><strong>${esc(t.level4Title)}</strong><span>${esc(t.level4Sub)}</span></button>
                    </div>
                    <div class="st-field" style="margin-top:10px;">
                      <label>${esc(t.nnBuilderTitle)}</label>
                      <div id="mlLayerBuilder" class="ml-layer-builder"></div>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px;">
                      <div class="st-field">
                        <label for="mlActSel">${esc(t.actLbl)}</label>
                        <select id="mlActSel" style="width:100%;padding:7px 8px;border-radius:12px;border:1px solid #CBD5E1;font-size:0.8125rem;">
                          <option value="relu">ReLU</option>
                          <option value="gelu">GELU (Transformer)</option>
                          <option value="leaky_relu">LeakyReLU</option>
                          <option value="tanh">Tanh</option>
                          <option value="sigmoid">Sigmoid</option>
                        </select>
                      </div>
                      <div class="st-field">
                        <label for="mlDropIn">${esc(t.dropLbl)}: <strong id="mlDropVal">15%</strong></label>
                        <input id="mlDropIn" type="range" min="0" max="45" step="5" value="15" />
                      </div>
                      <div class="st-field">
                        <label for="mlEpIn">${esc(t.epLbl)}: <strong id="mlEpVal">75</strong></label>
                        <input id="mlEpIn" type="range" min="25" max="160" step="5" value="75" />
                      </div>
                      <div class="st-field">
                        <label for="mlFoldsSel">${esc(t.foldsLbl)}</label>
                        <select id="mlFoldsSel" style="width:100%;padding:7px 8px;border-radius:12px;border:1px solid #CBD5E1;font-size:0.8125rem;">
                          <option value="3">${esc(this.tr("3-Fold CV (rápido)", "3-Fold CV (fast)", "3-Fold CV (rápido)", "3-Fold CV (rapide)", "3-Fold CV (schnell)"))}</option>
                          <option value="5" selected>${esc(this.tr("5-Fold CV (estándar)", "5-Fold CV (standard)", "5-Fold CV (padrão)", "5-Fold CV (standard)", "5-Fold CV (Standard)"))}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </details>
                <button type="button" id="mlTrainBtn" class="ml-train-cta">${esc(t.trainBtn)}</button>
              </div>
            </div>
          </details>
        </div>

        <div id="mlErrorBox" style="display:none;padding:12px 14px;border-radius:12px;background:#FEF2F2;border:1px solid #FECACA;color:#991B1B;font-size:0.875rem;margin-bottom:14px;"></div>

        <div id="mlOutputArea" class="bvc-st-panel">
          <div id="mlVerdictBox"></div>
          <div id="mlKpis" class="ml-kpi-grid"></div>
          <div class="ml-tabs" id="mlTabs">
            <button type="button" class="ml-tab active" data-tab="auto">${esc(t.tabAuto)}</button>
            <button type="button" class="ml-tab" data-tab="nn">${esc(t.tabNN)}</button>
            <button type="button" class="ml-tab" data-tab="diag">${esc(t.tabDiag)}</button>
            <button type="button" class="ml-tab" data-tab="l3">${esc(t.tabL3)}</button>
            <button type="button" class="ml-tab" data-tab="code">${esc(t.tabCode)}</button>
          </div>
          <div id="mlTabBody"></div>
        </div>

        <div id="mlZoomModal" class="st-zoom-modal" style="display:none;" role="dialog" aria-modal="true">
          <button type="button" id="mlZoomClose" class="st-zoom-close" aria-label="${esc(this.tr("Cerrar", "Close", "Fechar", "Fermer", "Schließen"))}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          <div id="mlZoomInner" class="st-zoom-inner"></div>
        </div>
      `;
    }

    bindShellEvents() {
      const $ = sel => this.root.querySelector(sel);
      $("#mlFileIn").addEventListener("change", e => {
        if (e.target.files && e.target.files[0]) this.handleUserFile(e.target.files[0]);
      });
      $("#mlDemoSel").addEventListener("change", e => this.loadDemo(e.target.value));

      // 4-Level Presets
      $("#mlLevelStrip").addEventListener("click", e => {
        const btn = e.target.closest(".ml-level-btn");
        if (!btn) return;
        const lvl = Number(btn.dataset.lvl);
        this.activeLevel = lvl;
        this.root.querySelectorAll(".ml-level-btn").forEach(b => b.classList.toggle("active", b === btn));
        if (lvl === 1) {
          this.nnLayers = [8];
          this.nnActivation = "tanh";
          this.nnDropout = 0.05;
          this.nnEpochs = 60;
          if (this.targetCol === "__unsupervised__" && this.dataset) {
            this.targetCol = global.BivecStudioML.suggestDefaultColumns(this.dataset).target;
          }
        } else if (lvl === 2) {
          this.nnLayers = [32, 16];
          this.nnActivation = "relu";
          this.nnDropout = 0.15;
          this.nnEpochs = 75;
          if (this.targetCol === "__unsupervised__" && this.dataset) {
            this.targetCol = global.BivecStudioML.suggestDefaultColumns(this.dataset).target;
          }
        } else if (lvl === 3) {
          this.nnLayers = [64, 32, 16];
          this.nnActivation = "gelu";
          this.nnDropout = 0.25;
          this.nnEpochs = 95;
          if (this.targetCol === "__unsupervised__" && this.dataset) {
            this.targetCol = global.BivecStudioML.suggestDefaultColumns(this.dataset).target;
          }
        } else if (lvl === 4) {
          this.targetCol = "__unsupervised__";
          this.nnActivation = "tanh";
          this.nnEpochs = 70;
        }
        this.renderControls();
        this.runTraining();
      });

      $("#mlTargetSel").addEventListener("change", e => {
        this.targetCol = e.target.value;
        this.predictorCols = this.predictorCols.filter(c => c !== this.targetCol);
        this.renderPredList();
      });

      $("#mlPredSearch").addEventListener("input", e => {
        this.predSearch = e.target.value.toLowerCase();
        this.renderPredList();
      });

      $("#mlBtnMain").addEventListener("click", () => {
        if (!this.dataset) return;
        const sug = global.BivecStudioML.suggestDefaultColumns(this.dataset);
        this.predictorCols = sug.predictors.filter(c => c !== this.targetCol);
        this.renderPredList();
      });
      $("#mlBtnAll").addEventListener("click", () => {
        this.predictorCols = this.getUsableCols().filter(c => c !== this.targetCol).slice(0, 28);
        this.renderPredList();
      });
      $("#mlBtnClear").addEventListener("click", () => {
        this.predictorCols = [];
        this.renderPredList();
      });

      $("#mlActSel").addEventListener("change", e => { this.nnActivation = e.target.value; });
      $("#mlDropIn").addEventListener("input", e => {
        this.nnDropout = Number(e.target.value) / 100;
        $("#mlDropVal").textContent = `${e.target.value}%`;
      });
      $("#mlEpIn").addEventListener("input", e => {
        this.nnEpochs = Number(e.target.value);
        $("#mlEpVal").textContent = e.target.value;
      });
      $("#mlFoldsSel").addEventListener("change", e => { this.kFolds = Number(e.target.value); });
      $("#mlTrainBtn").addEventListener("click", () => this.runTraining());

      $("#mlTabs").addEventListener("click", e => {
        const btn = e.target.closest(".ml-tab");
        if (!btn) return;
        this.activeTab = btn.dataset.tab;
        this.root.querySelectorAll(".ml-tab").forEach(b => b.classList.toggle("active", b === btn));
        this.renderActiveTab();
      });

      // Zoom modal (Back-gesture / popstate + Escape + scroll-lock safe)
      this._zoomHist = false;
      this._zoomIgnPop = false;
      this._zoomIgnTimer = null;
      $("#mlZoomClose").addEventListener("click", () => this.closeZoomModal(false));
      $("#mlZoomModal").addEventListener("click", e => {
        if (e.target === $("#mlZoomModal")) this.closeZoomModal(false);
      });
      document.addEventListener("keydown", e => {
        const m = this.root && this.root.querySelector("#mlZoomModal");
        if (e.key === "Escape" && m && m.style.display === "flex") this.closeZoomModal(false);
      });
      window.addEventListener("popstate", e => {
        if (this._zoomIgnPop) {
          this._zoomIgnPop = false;
          clearTimeout(this._zoomIgnTimer);
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
        const m = this.root && this.root.querySelector("#mlZoomModal");
        if (m && m.style.display === "flex") {
          this.closeZoomModal(true);
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        }
      });
    }

    openZoomModal(svgHtml) {
      const modal = this.root && this.root.querySelector("#mlZoomModal");
      const inner = this.root && this.root.querySelector("#mlZoomInner");
      if (!modal || !inner || !svgHtml) return;
      inner.innerHTML = svgHtml;
      modal.style.display = "flex";
      document.body.style.overflow = "hidden";
      if (!this._zoomHist) {
        try { history.pushState({ mlZoom: true }, ""); this._zoomHist = true; } catch {}
      }
    }

    closeZoomModal(fromPop) {
      const modal = this.root && this.root.querySelector("#mlZoomModal");
      if (!modal || modal.style.display !== "flex") return;
      modal.style.display = "none";
      document.body.style.overflow = "";
      if (this._zoomHist) {
        this._zoomHist = false;
        if (!fromPop && history.state && history.state.mlZoom) {
          this._zoomIgnPop = true;
          clearTimeout(this._zoomIgnTimer);
          this._zoomIgnTimer = setTimeout(() => { this._zoomIgnPop = false; }, 350);
          try { history.back(); } catch { this._zoomIgnPop = false; }
        }
      }
    }

    isTextCol(c, s) {
      if (!s || s.pii || s.type === "numeric" || s.isDate || s.type === "id") return false;
      if (s.type === "text") return true;
      if ((s.avgLen || 0) >= 35 && !s.isLikertText) return true;
      if (/(?:comment|review|open_|_open|texto|comentario|opini[oó]n|observa|verbat|relato|entrevista|feedback|abierta|discurso)/i.test(c) && (s.avgLen || 0) >= 18) return true;
      return false;
    }

    getUsableCols() {
      if (!this.dataset) return [];
      const sch = this.dataset.schema || {};
      return (this.dataset.columns || []).filter(c => {
        const s = sch[c];
        return s && !s.pii && s.type !== "id" && s.type !== "meta" && !s.isDate && !this.isTextCol(c, s) && s.nUnique > 1;
      });
    }

    getTextCols() {
      if (!this.dataset) return [];
      const sch = this.dataset.schema || {};
      return (this.dataset.columns || []).filter(c => this.isTextCol(c, sch[c]));
    }

    renderSheetBar() {
      const wrap = this.root.querySelector("#mlSheetWrap");
      const meta = this.dataset && this.dataset.meta;
      if (!meta || !meta.sheetNames || meta.sheetNames.length <= 1 || !meta.rawBuffer) {
        wrap.style.display = "none";
        return;
      }
      wrap.style.display = "block";
      const opts = meta.sheetNames.map(s => `<option value="${esc(s)}"${s === meta.sheetName ? " selected" : ""}>${esc(s)}</option>`).join("");
      const sheetLbl = this.tr("Hoja Excel:", "Excel sheet:", "Planilha Excel:", "Feuille Excel :", "Excel-Blatt:");
      wrap.innerHTML = `<label for="mlSheetSel" style="font-size:0.8125rem;font-weight:700;color:#334155;margin-right:8px;">${esc(sheetLbl)}</label><select id="mlSheetSel" aria-label="${esc(sheetLbl)}" style="padding:5px 8px;border-radius:6px;border:1px solid #CBD5E1;font-size:0.8125rem;">${opts}</select>`;
      wrap.querySelector("#mlSheetSel").addEventListener("change", async e => {
        const nextDs = await global.BivecStudioIO.parseXlsxBuffer(meta.rawBuffer, { sheetName: e.target.value, fileName: meta.fileName });
        nextDs.meta.rawBuffer = meta.rawBuffer;
        this.applyDataset(nextDs, `${meta.fileName || "Excel"} · ${e.target.value}`);
      });
    }

    renderControls() {
      const $ = sel => this.root.querySelector(sel);
      if (this.dataset) {
        const rowsW = this.tr("filas", "rows", "linhas", "lignes", "Zeilen");
        const colsW = this.tr("cols", "cols", "cols", "cols", "Spalten");
        $("#mlDsMeta").textContent = `${this.datasetName} · ${this.dataset.rows.length} ${rowsW} · ${this.dataset.columns.length} ${colsW}`;
      }
      const usable = this.getUsableCols();
      const tSel = $("#mlTargetSel");
      const opts = [`<option value="__unsupervised__"${this.targetCol === "__unsupervised__" ? " selected" : ""}>${esc(this.t.unsupervisedOpt)}</option>`]
        .concat(usable.map(c => {
          const s = this.dataset.schema[c];
          const tag = s.nUnique === 2
            ? this.tr("Binaria", "Binary", "Binária", "Binaire", "Binär")
            : (s.type === "numeric"
              ? this.tr("Numérica", "Numeric", "Numérica", "Numérique", "Numerisch")
              : `${s.nUnique} ${this.tr("clases", "classes", "classes", "classes", "Klassen")}`);
          return `<option value="${esc(c)}"${c === this.targetCol ? " selected" : ""}>${esc(c)} (${tag})</option>`;
        }));
      tSel.innerHTML = opts.join("");

      $("#mlActSel").value = this.nnActivation;
      $("#mlDropIn").value = Math.round(this.nnDropout * 100);
      $("#mlDropVal").textContent = `${Math.round(this.nnDropout * 100)}%`;
      $("#mlEpIn").value = this.nnEpochs;
      $("#mlEpVal").textContent = String(this.nnEpochs);
      $("#mlFoldsSel").value = String(this.kFolds);

      this.renderPredList();
      this.renderLayerBuilder();
    }

    renderPredList() {
      const box = this.root.querySelector("#mlPredList");
      const prevTop = box.scrollTop;
      const usable = this.getUsableCols().filter(c => c !== this.targetCol);
      const selSet = new Set(this.predictorCols);
      const filtered = this.predSearch ? usable.filter(c => c.toLowerCase().includes(this.predSearch)) : usable;
      this.root.querySelector("#mlPredCount").textContent = `(${selSet.size}/${usable.length})`;

      box.innerHTML = filtered.map(c => {
        const chk = selSet.has(c) ? " checked" : "";
        return `<label class="st-col-chip${chk ? " checked" : ""}"><input type="checkbox" value="${esc(c)}" aria-label="${esc(c)}"${chk}/><span>${esc(c)}</span></label>`;
      }).join("");
      box.scrollTop = prevTop;

      box.querySelectorAll("input[type=checkbox]").forEach(cb => {
        cb.addEventListener("change", () => {
          if (cb.checked) {
            if (!this.predictorCols.includes(cb.value)) this.predictorCols.push(cb.value);
          } else {
            this.predictorCols = this.predictorCols.filter(x => x !== cb.value);
          }
          cb.closest(".st-col-chip").classList.toggle("checked", cb.checked);
          this.root.querySelector("#mlPredCount").textContent = `(${this.predictorCols.length}/${usable.length})`;
        });
      });
    }

    renderLayerBuilder() {
      const box = this.root.querySelector("#mlLayerBuilder");
      const neuronsLbl = this.tr("Neuronas capa", "Layer neurons", "Neurônios camada", "Neurones couche", "Neuronen Schicht");
      const rmLbl = this.tr("Quitar capa", "Remove layer", "Remover camada", "Retirer la couche", "Schicht entfernen");
      const chips = this.nnLayers.map((units, i) => `
        <span class="ml-layer-chip">
          H${i + 1}
          <input type="number" min="4" max="128" step="2" value="${units}" data-idx="${i}" aria-label="${esc(neuronsLbl)} ${i + 1}"/>
          ${this.nnLayers.length > 1 ? `<button type="button" class="ml-layer-rm" data-rm="${i}" title="${esc(rmLbl)}" aria-label="${esc(rmLbl)}">×</button>` : ""}
        </span>
      `).join(`<span style="color:#94A3B8;font-weight:700;">→</span>`);
      const addBtn = this.nnLayers.length < 5
        ? `<button type="button" class="ml-layer-add" id="mlAddLayerBtn">${esc(this.t.addLayer)}</button>`
        : "";
      box.innerHTML = chips + addBtn;

      box.querySelectorAll("input[type=number]").forEach(inp => {
        inp.addEventListener("change", () => {
          const idx = Number(inp.dataset.idx);
          this.nnLayers[idx] = Math.max(4, Math.min(128, Math.round(Number(inp.value) || 16)));
          inp.value = String(this.nnLayers[idx]);
        });
      });
      box.querySelectorAll("[data-rm]").forEach(btn => {
        btn.addEventListener("click", () => {
          this.nnLayers.splice(Number(btn.dataset.rm), 1);
          this.renderLayerBuilder();
        });
      });
      const add = box.querySelector("#mlAddLayerBtn");
      if (add) {
        add.addEventListener("click", () => {
          const prev = this.nnLayers[this.nnLayers.length - 1] || 16;
          this.nnLayers.push(Math.max(4, Math.round(prev / 2)));
          this.renderLayerBuilder();
        });
      }
    }

    showError(msg) {
      const box = this.root.querySelector("#mlErrorBox");
      if (!msg) { box.style.display = "none"; return; }
      box.textContent = "" + msg;
      box.style.display = "block";
    }

    runTraining() {
      if (!this.dataset) return;
      const turno = this.turno = (this.turno || 0) + 1; // si se cambian los datos a mitad, el cálculo anterior se detiene
      this.isBusy = true;
      this.showError("");
      const btn = this.root.querySelector("#mlTrainBtn");
      btn.disabled = true;
      btn.textContent = this.t.training;

      setTimeout(async () => {
        if (turno !== this.turno) return;
        try {
          const res = await global.BivecStudioML.runFullMLPipelineAsync(this.dataset, {
            targetCol: this.targetCol,
            predictorCols: this.predictorCols,
            mode: this.targetCol === "__unsupervised__" ? "unsupervised" : "supervised",
            kFolds: this.kFolds,
            nnLayers: this.nnLayers,
            nnActivation: this.nnActivation,
            nnDropout: this.nnDropout,
            nnLr: this.nnLr,
            nnEpochs: this.nnEpochs,
            seed: 42
          }, () => turno === this.turno);
          if (!res || turno !== this.turno) return;
          if (res.error) {
            this.showError(res.error);
          } else {
            this.lastRes = res;
            this.initSimInputs();
            this.renderKpis();
            this.renderActiveTab();
          }
        } catch (err) {
          if (turno === this.turno) this.showError(this.tr("Error de entrenamiento: ", "Training error: ", "Erro de treinamento: ", "Erreur d'entraînement : ", "Trainingsfehler: ") + (err && err.message ? err.message : String(err)));
        } finally {
          if (turno === this.turno) {
            this.isBusy = false;
            btn.disabled = false;
            btn.textContent = this.t.trainBtn;
          }
        }
      }, 28);
    }

    initSimInputs() {
      this.simInputs = {};
      if (!this.lastRes || !this.lastRes.predictorBundle) return;
      this.lastRes.predictorBundle.prep.specs.forEach(sp => {
        this.simInputs[sp.col] = sp.kind === "numeric" ? Number(sp.median.toFixed(2)) : sp.mode;
      });
    }

    renderKpis() {
      const box = this.root.querySelector("#mlKpis");
      const vBox = this.root.querySelector("#mlVerdictBox");
      const r = this.lastRes;
      if (!r) {
        if (box) box.innerHTML = "";
        if (vBox) vBox.innerHTML = "";
        return;
      }
      const t = this.t;
      if (r.task === "unsupervised") {
        if (vBox) {
          const head = this.tr(
            `Se identificaron ${r.kmeans.k} grupos naturales (Silhouette = ${r.kmeans.silhouette.toFixed(2)}) y ${r.autoencoder.nAnomalies} casos atípicos.`,
            `Identified ${r.kmeans.k} natural clusters (Silhouette = ${r.kmeans.silhouette.toFixed(2)}) and ${r.autoencoder.nAnomalies} anomalous cases.`,
            `Foram identificados ${r.kmeans.k} grupos naturais (Silhouette = ${r.kmeans.silhouette.toFixed(2)}) e ${r.autoencoder.nAnomalies} casos atípicos.`,
            `${r.kmeans.k} groupes naturels identifiés (Silhouette = ${r.kmeans.silhouette.toFixed(2)}) et ${r.autoencoder.nAnomalies} cas atypiques.`,
            `${r.kmeans.k} natürliche Cluster identifiziert (Silhouette = ${r.kmeans.silhouette.toFixed(2)}) und ${r.autoencoder.nAnomalies} Ausreißer.`
          );
          const sub = this.tr(
            `Base analizada: n = ${r.nUsed} filas · Procesado 100 % local en tu dispositivo.`,
            `Analyzed sample: n = ${r.nUsed} rows · Processed 100% locally on your device.`,
            `Base analisada: n = ${r.nUsed} linhas · Processado 100% localmente no seu dispositivo.`,
            `Échantillon analysé : n = ${r.nUsed} lignes · Calcul 100 % local.`,
            `Analysierte Daten: n = ${r.nUsed} Zeilen · 100 % lokal berechnet.`
          );
          vBox.innerHTML = `<div class="wb-verdict" role="status"><strong>${esc(head)}</strong><span>${esc(sub)}</span></div>`;
        }
        box.innerHTML = `
          <div class="ml-kpi accent"><div class="ml-kpi-lbl">${esc(this.tr("K-Means++ Óptimo", "Optimal K-Means++", "K-Means++ Ótimo", "K-Means++ Optimal", "Optimales K-Means++"))}</div><div class="ml-kpi-val">k = ${r.kmeans.k} ${esc(this.tr("clústeres", "clusters", "clusters", "clusters", "Cluster"))}</div><div class="ml-kpi-sub">Silhouette = ${r.kmeans.silhouette.toFixed(3)}</div></div>
          <div class="ml-kpi purple"><div class="ml-kpi-lbl">${esc(this.tr("Autoencoder Profundo", "Deep Autoencoder", "Autoencoder Profundo", "Auto-encodeur Profond", "Tiefer Autoencoder"))}</div><div class="ml-kpi-val">${r.autoencoder.nAnomalies} ${esc(this.tr("anomalías", "anomalies", "anomalias", "anomalies", "Anomalien"))}</div><div class="ml-kpi-sub">${esc(this.tr("Umbral", "Threshold", "Limiar", "Seuil", "Schwelle"))} P95 MSE = ${r.autoencoder.thresholdP95.toFixed(3)}</div></div>
          <div class="ml-kpi"><div class="ml-kpi-lbl">${esc(this.tr("Arquitectura Neural", "Neural Architecture", "Arquitetura Neural", "Architecture Neuronale", "Neuronale Architektur"))}</div><div class="ml-kpi-val">[${r.autoencoder.dims.join("-")}]</div><div class="ml-kpi-sub">${r.autoencoder.totalParams} ${esc(this.tr("parámetros MIT", "MIT parameters", "parâmetros MIT", "paramètres MIT", "MIT-Parameter"))}</div></div>
          <div class="ml-kpi"><div class="ml-kpi-lbl">${esc(t.kpiMeta)}</div><div class="ml-kpi-val">n = ${r.nUsed}</div><div class="ml-kpi-sub">${r.elapsedMs} ms · ${esc(this.tr("0 bytes subidos", "0 bytes uploaded", "0 bytes enviados", "0 octet envoyé", "0 Bytes hochgeladen"))}</div></div>
        `;
        return;
      }
      const w = r.winner;
      const mName = w.metrics.primaryMetricName;
      const nn = r.deepNN;
      if (vBox) {
        const scoreVal = w.metrics.primaryMetric;
        const scorePct = scoreVal <= 1 && scoreVal >= 0 ? `${(scoreVal * 100).toFixed(1)} %` : scoreVal.toFixed(3);
        const top3 = (r.featureImportance || []).slice(0, 3).map(f => f.feature).filter(Boolean);
        const topTxt = top3.length ? top3.join(", ") : this.predictorCols.slice(0, 3).join(", ");
        const winShort = w.label.split("(")[0].trim();
        const head = this.tr(
          `Mejor modelo para predecir "${this.targetCol}": ${winShort} (${mName} = ${scorePct}).`,
          `Best model to predict "${this.targetCol}": ${winShort} (${mName} = ${scorePct}).`,
          `Melhor modelo para prever "${this.targetCol}": ${winShort} (${mName} = ${scorePct}).`,
          `Meilleur modèle pour prédire « ${this.targetCol} » : ${winShort} (${mName} = ${scorePct}).`,
          `Bestes Modell für "${this.targetCol}": ${winShort} (${mName} = ${scorePct}).`
        );
        const sub = topTxt
          ? this.tr(
              `Variables más influyentes: ${topTxt}. Validado en ${r.kFolds} particiones cruzadas (n = ${r.nUsed}).`,
              `Most influential predictors: ${topTxt}. Validated with ${r.kFolds}-fold cross-validation (n = ${r.nUsed}).`,
              `Variáveis mais influentes: ${topTxt}. Validado em ${r.kFolds}-Fold CV (n = ${r.nUsed}).`,
              `Variables les plus influentes : ${topTxt}. Validation croisée ${r.kFolds}-Fold (n = ${r.nUsed}).`,
              `Wichtigste Prädiktoren: ${topTxt}. Validiert per ${r.kFolds}-Fold CV (n = ${r.nUsed}).`
            )
          : this.tr(`Validado en ${r.kFolds} particiones cruzadas (n = ${r.nUsed}).`, `Validated with ${r.kFolds}-fold CV (n = ${r.nUsed}).`, `Validado em ${r.kFolds}-Fold CV (n = ${r.nUsed}).`, `Validation croisée ${r.kFolds}-Fold (n = ${r.nUsed}).`, `Validiert per ${r.kFolds}-Fold CV (n = ${r.nUsed}).`);
        vBox.innerHTML = `<div class="wb-verdict" role="status"><strong>${esc(head)}</strong><span>${esc(sub)}</span></div>`;
      }
      box.innerHTML = `
        <div class="ml-kpi accent"><div class="ml-kpi-lbl">${esc(t.kpiWinner)}</div><div class="ml-kpi-val">${esc(w.label.split("(")[0].trim())}</div><div class="ml-kpi-sub">${mName} = ${w.metrics.primaryMetric.toFixed(3)} ± ${w.foldSd.toFixed(3)}</div></div>
        <div class="ml-kpi"><div class="ml-kpi-lbl">${esc(t.kpiLift)}</div><div class="ml-kpi-val">+${r.liftOverBaseline.toFixed(3)}</div><div class="ml-kpi-sub">${esc(this.tr("Base", "Baseline", "Base", "Base", "Basis"))}: ${r.baseline.metrics.primaryMetric.toFixed(3)} · ${r.kFolds}-Fold CV</div></div>
        <div class="ml-kpi purple"><div class="ml-kpi-lbl">${esc(t.kpiNN)}</div><div class="ml-kpi-val">${mName} = ${nn.cvMetrics.primaryMetric.toFixed(3)}</div><div class="ml-kpi-sub">[${nn.dims.join("-")}] · ${nn.totalParams} params</div></div>
        <div class="ml-kpi"><div class="ml-kpi-lbl">${esc(t.kpiMeta)}</div><div class="ml-kpi-val">n = ${r.nUsed} (${r.task})</div><div class="ml-kpi-sub">${r.elapsedMs} ms · ${esc(this.tr("100 % local", "100% local", "100% local", "100 % local", "100 % lokal"))}</div></div>
      `;
    }

    renderActiveTab() {
      const body = this.root.querySelector("#mlTabBody");
      const r = this.lastRes;
      if (!r && this.activeTab !== "l3") { body.innerHTML = ""; return; }

      if (this.activeTab === "auto") this.renderTabAuto(body, r);
      else if (this.activeTab === "nn") this.renderTabNN(body, r);
      else if (this.activeTab === "diag") this.renderTabDiag(body, r);
      else if (this.activeTab === "l3") this.renderTabLevel3(body);
      else if (this.activeTab === "code") this.renderTabCode(body, r);
      if (r && this.activeTab !== "l3") this.ponFinal(body, r);
    }

    wrapSvgBlock(svgInfo, idKey, baseFileName) {
      this.lastSvgs[idKey] = svgInfo;
      const zoomLbl = this.tr("Ampliar", "Zoom", "Ampliar", "Agrandir", "Vollbild");
      return `
        <div class="ml-svg-card" data-svgkey="${idKey}">
          ${svgInfo.svg}
          <div class="ml-svg-bar">
            <span class="ml-svg-hint">${esc(this.t.zoomHint)}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="st-mini-btn" data-zoom-key="${idKey}">${esc(zoomLbl)}</button>
              <button type="button" class="st-mini-btn" data-dl="png" data-key="${idKey}" data-fn="${baseFileName}.png">${esc(this.t.dlPng)}</button>
              <button type="button" class="st-mini-btn" data-dl="svg" data-key="${idKey}" data-fn="${baseFileName}.svg">${esc(this.t.dlSvg)}</button>
            </div>
          </div>
        </div>
      `;
    }

    wireSvgInteractions(container) {
      const isCoarse = !!(global.matchMedia && global.matchMedia("(pointer: coarse)").matches);
      container.querySelectorAll("[data-zoom-key]").forEach(btn => {
        btn.addEventListener("click", () => {
          const info = this.lastSvgs[btn.dataset.zoomKey];
          if (info && info.svg) this.openZoomModal(info.svg);
        });
      });
      container.querySelectorAll(".ml-svg-card svg").forEach(svgEl => {
        let px = 0, py = 0, moved = false;
        svgEl.addEventListener("pointerdown", e => {
          px = e.clientX; py = e.clientY; moved = false;
        }, { passive: true });
        svgEl.addEventListener("pointermove", e => {
          if (Math.hypot(e.clientX - px, e.clientY - py) > 8) moved = true;
        }, { passive: true });
        svgEl.addEventListener("click", () => {
          if (isCoarse || moved) return;
          this.openZoomModal(svgEl.outerHTML);
        });
      });
      container.querySelectorAll("[data-dl]").forEach(btn => {
        btn.addEventListener("click", () => {
          const info = this.lastSvgs[btn.dataset.key];
          if (!info || !global.BivecStudioExport) return;
          if (btn.dataset.dl === "png") global.BivecStudioExport.downloadFreePng(info, btn.dataset.fn);
          else global.BivecStudioExport.downloadFreeSvg(info, btn.dataset.fn);
        });
      });
    }

    renderTabAuto(body, r) {
      if (r.task === "unsupervised") {
        const diagSvg = global.BivecStudioMLCharts.renderDiagnosticsSvg(r, { lang: this.lang });
        const optW = this.tr("Óptimo", "Optimal", "Ótimo", "Optimal", "Optimal");
        const kRows = r.kScores.map(ks => `<tr><td>k = ${ks.k}</td><td>${ks.silhouette.toFixed(4)}</td><td>${ks.k === r.kmeans.k ? optW : "—"}</td></tr>`).join("");
        body.innerHTML = this.wrapSvgBlock(diagSvg, "unsup", "bivec_kmeans_autoencoder") + `
          <div class="ml-table-wrap" tabindex="0" role="group" aria-label="Results table"><table class="ml-tbl"><thead><tr><th>${esc(this.tr("Clústeres", "Clusters", "Clusters", "Clusters", "Cluster"))}</th><th>Silhouette</th><th>${esc(this.tr("Selección", "Selection", "Seleção", "Sélection", "Auswahl"))}</th></tr></thead><tbody>${kRows}</tbody></table></div>
        `;
        this.wireSvgInteractions(body);
        return;
      }

      const mainSvg = global.BivecStudioMLCharts.renderLeaderboardAndXaiSvg(r, { lang: this.lang });
      const isBin = r.task === "binary";
      const isReg = r.task === "regression";
      const thModel = esc(this.tr("Modelo", "Model", "Modelo", "Modèle", "Modell"));
      const thLvl = esc(this.tr("Nivel", "Level", "Nível", "Niveau", "Stufe"));
      const thAcc = esc(this.tr("Exactitud", "Accuracy", "Acurácia", "Précision", "Genauigkeit"));
      const headCols = isBin
        ? `<th>${thModel}</th><th>${thLvl}</th><th>AUC-ROC (CV)</th><th>${thAcc}</th><th>F1</th><th>Brier</th>`
        : (isReg
          ? `<th>${thModel}</th><th>${thLvl}</th><th>R² (CV)</th><th>RMSE</th><th>MAE</th><th>Pearson r</th>`
          : `<th>${thModel}</th><th>${thLvl}</th><th>F1-Macro (CV)</th><th>${thAcc}</th><th>Log-Loss</th>`);

      const lvlW = this.tr("Nivel", "Level", "Nível", "Niveau", "Stufe");
      const baseW = this.tr("Base", "Baseline", "Base", "Base", "Basis");
      const rowsHtml = r.leaderboard.map(m => {
        const cls = m.id === r.winner.id ? "winner-row" : (m.id === "deep_mlp" ? "nn-row" : "");
        const badge = m.level === 2 ? `${lvlW} 2` : (m.level === 1 ? `${lvlW} 1` : baseW);
        const met = m.metrics;
        const cells = isBin
          ? `<td>${met.auc.toFixed(3)} ± ${m.foldSd.toFixed(3)}</td><td>${(met.accuracy * 100).toFixed(1)}%</td><td>${met.f1.toFixed(3)}</td><td>${met.brier.toFixed(3)}</td>`
          : (isReg
            ? `<td>${met.r2.toFixed(3)} ± ${m.foldSd.toFixed(3)}</td><td>${met.rmse.toFixed(2)}</td><td>${met.mae.toFixed(2)}</td><td>${met.pearsonR.toFixed(3)}</td>`
            : `<td>${met.f1.toFixed(3)} ± ${m.foldSd.toFixed(3)}</td><td>${(met.accuracy * 100).toFixed(1)}%</td><td>${met.logLoss.toFixed(3)}</td>`);
        return `<tr class="${cls}"><td>${esc(m.label)}</td><td>${badge}</td>${cells}</tr>`;
      }).join("");

      const ifW = this.tr("SI", "IF", "SE", "SI", "WENN");
      const andW = this.tr(" Y ", " AND ", " E ", " ET ", " UND ");
      const allW = this.tr("Todos los casos", "All cases", "Todos os casos", "Tous les cas", "Alle Fälle");
      const rulesHtml = (r.decisionRules || []).map(rl => `
        <div class="ml-rule-card">
          <div><strong>${ifW}</strong> ${rl.conditions.length ? esc(rl.conditions.join(andW)) : esc(allW)}</div>
          <span class="ml-rule-out">→ ${esc(rl.outcome)}</span>
        </div>
      `).join("");

      body.innerHTML = this.wrapSvgBlock(mainSvg, "auto", "bivec_automl_xai") + `
        <div class="ml-table-wrap" style="margin-bottom:14px;" tabindex="0">
          <table class="ml-tbl"><thead><tr>${headCols}</tr></thead><tbody>${rowsHtml}</tbody></table>
        </div>
        <h2 style="margin:8px 0 4px;font-size:0.9375rem;color:#0F172A;">${esc(this.t.rulesTitle)}</h2>
        <div class="ml-rules-grid">${rulesHtml}</div>
      `;
      this.wireSvgInteractions(body);
    }

    renderTabNN(body, r) {
      const nnObj = r.task === "unsupervised" ? r.autoencoder : r.deepNN;
      const nnSvg = global.BivecStudioMLCharts.renderNeuralArchitectureAndLossSvg(nnObj, { lang: this.lang });
      const nnImps = (r.nnFeatureImportance || []).slice(0, 8);
      const impRows = nnImps.map((f, idx) => `<tr><td>#${idx + 1}</td><td>${esc(f.feature)}</td><td>+${f.importance.toFixed(4)}</td><td>${f.relPct.toFixed(0)}%</td></tr>`).join("");

      body.innerHTML = this.wrapSvgBlock(nnSvg, "nn", "bivec_deep_neural_network") + `
        <div class="ml-hw-bar">
          <span class="ml-hw-pill ok">${esc(this.tr("Capas", "Layers", "Camadas", "Couches", "Schichten"))}: [${nnObj.dims.join(" → ")}]</span>
          <span class="ml-hw-pill">${esc(this.tr("Parámetros", "Parameters", "Parâmetros", "Paramètres", "Parameter"))}: ${nnObj.totalParams}</span>
          <span class="ml-hw-pill">${esc(this.tr("Épocas", "Epochs", "Épocas", "Époques", "Epochen"))}: ${nnObj.epochsTrained}${nnObj.bestEpoch ? ` (${this.tr("Mejor", "Best", "Melhor", "Meilleure", "Beste")}: #${nnObj.bestEpoch})` : ""}</span>
          <span class="ml-hw-pill">${esc(this.tr("Optimizador", "Optimizer", "Otimizador", "Optimiseur", "Optimierer"))}: Adam + Cosine LR</span>
          <span class="ml-hw-pill">${esc(this.tr("Licencia", "License", "Licença", "Licence", "Lizenz"))}: MIT</span>
        </div>
        ${nnImps.length ? `<div class="ml-table-wrap" tabindex="0" role="group" aria-label="Results table"><table class="ml-tbl"><thead><tr><th>${esc(this.tr("Rango", "Rank", "Posição", "Rang", "Rang"))}</th><th>${esc(this.tr("Variable de entrada", "Input feature", "Variável de entrada", "Variable d'entrée", "Eingangsmerkmal"))}</th><th>${esc(this.tr("Sensibilidad Neural (Δ)", "Neural Sensitivity (Δ)", "Sensibilidade Neural (Δ)", "Sensibilité Neuronale (Δ)", "Neuronale Sensitivität (Δ)"))}</th><th>${esc(this.tr("Peso Relativo", "Relative Weight", "Peso Relativo", "Poids Relatif", "Relatives Gewicht"))}</th></tr></thead><tbody>${impRows}</tbody></table></div>` : ""}
      `;
      this.wireSvgInteractions(body);
    }

    renderTabDiag(body, r) {
      const diagSvg = global.BivecStudioMLCharts.renderDiagnosticsSvg(r, { lang: this.lang });
      if (r.task === "unsupervised") {
        const rowW = this.tr("Fila", "Row", "Linha", "Ligne", "Zeile");
        const clW = this.tr("Clúster", "Cluster", "Cluster", "Cluster", "Cluster");
        const outW = this.tr("Atípico (&gt; P95)", "Outlier (&gt; P95)", "Atípico (&gt; P95)", "Atypique (&gt; P95)", "Ausreißer (&gt; P95)");
        const rows = (r.autoencoder.topAnomalies || []).map(a => `<tr><td>${rowW} #${a.rowIndex}</td><td>${clW} ${a.cluster}</td><td><strong>${a.error.toFixed(4)}</strong></td><td>${outW}</td></tr>`).join("");
        body.innerHTML = this.wrapSvgBlock(diagSvg, "diag", "bivec_ml_diagnostics") + `
          <h2 style="margin:8px 0 8px;font-size:0.9375rem;">${esc(this.tr("Top casos atípicos detectados por el Autoencoder Profundo", "Top anomalous cases detected by Deep Autoencoder", "Principais casos atípicos detectados pelo Autoencoder Profundo", "Principaux cas atypiques détectés par l'Auto-encodeur", "Top-Ausreißer erkannt durch den tiefen Autoencoder"))}</h2>
          <div class="ml-table-wrap" tabindex="0" role="group" aria-label="Results table"><table class="ml-tbl"><thead><tr><th>${esc(this.tr("Caso", "Case", "Caso", "Cas", "Fall"))}</th><th>${clW}</th><th>${esc(this.tr("Error MSE", "MSE Error", "Erro MSE", "Erreur MSE", "MSE-Fehler"))}</th><th>${esc(this.tr("Estado", "Status", "Estado", "Statut", "Status"))}</th></tr></thead><tbody>${rows}</tbody></table></div>
        `;
        this.wireSvgInteractions(body);
        return;
      }

      const prep = r.predictorBundle.prep;
      const topCols = (r.featureImportance || []).slice(0, 9).map(f => f.feature);
      const specsToShow = topCols.length
        ? topCols.map(c => prep.specs.find(s => s.col === c)).filter(Boolean)
        : prep.specs.slice(0, 9);

      const fieldsHtml = specsToShow.map((sp, sIdx) => {
        const cur = this.simInputs[sp.col];
        const fid = `mlSimField_${sIdx}`;
        if (sp.kind === "numeric") {
          const step = (sp.max - sp.min) > 20 ? "1" : "0.1";
          return `<div class="ml-whatif-field"><label for="${fid}" title="${esc(sp.col)}">${esc(sp.col)}</label><input id="${fid}" aria-label="${esc(sp.col)}" type="number" step="${step}" data-simcol="${esc(sp.col)}" value="${cur !== undefined ? cur : sp.median.toFixed(2)}"/></div>`;
        }
        const opts = sp.levels.filter(l => l !== "__other__").map(l => `<option value="${esc(l)}"${String(cur) === l ? " selected" : ""}>${esc(l)}</option>`).join("");
        return `<div class="ml-whatif-field"><label for="${fid}" title="${esc(sp.col)}">${esc(sp.col)}</label><select id="${fid}" aria-label="${esc(sp.col)}" data-simcol="${esc(sp.col)}">${opts}</select></div>`;
      }).join("");

      body.innerHTML = this.wrapSvgBlock(diagSvg, "diag", "bivec_ml_diagnostics") + `
        <div style="border:1.5px solid #CBD5E1;border-radius:12px;padding:14px;background:#F8FAFC;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <h2 style="margin:0;font-size:0.9375rem;color:#0F172A;">${esc(this.t.simTitle)}</h2>
              <p style="margin:3px 0 0;font-size:0.8125rem;color:#475569;">${esc(this.t.simSub)}</p>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="st-mini-btn${!this.simUseNN ? " active" : ""}" id="mlSimUseWin">${esc(this.t.simWinner)}</button>
              <button type="button" class="st-mini-btn${this.simUseNN ? " active" : ""}" id="mlSimUseNN">${esc(this.t.simNN)}</button>
            </div>
          </div>
          <div class="ml-whatif-grid">${fieldsHtml}</div>
          <div id="mlWhatIfResult" class="ml-whatif-result"></div>
        </div>
      `;
      this.wireSvgInteractions(body);

      body.querySelectorAll("[data-simcol]").forEach(el => {
        el.addEventListener("input", () => {
          this.simInputs[el.dataset.simcol] = el.type === "number" ? Number(el.value) : el.value;
          this.updateWhatIfOutput(body);
        });
        el.addEventListener("change", () => {
          this.simInputs[el.dataset.simcol] = el.type === "number" ? Number(el.value) : el.value;
          this.updateWhatIfOutput(body);
        });
      });
      body.querySelector("#mlSimUseWin").addEventListener("click", () => { this.simUseNN = false; this.renderTabDiag(body, r); });
      body.querySelector("#mlSimUseNN").addEventListener("click", () => { this.simUseNN = true; this.renderTabDiag(body, r); });
      this.updateWhatIfOutput(body);
    }

    updateWhatIfOutput(container) {
      const box = container.querySelector("#mlWhatIfResult");
      if (!box || !this.lastRes) return;
      const bundle = this.simUseNN ? this.lastRes.nnPredictorBundle : this.lastRes.predictorBundle;
      const pred = global.BivecStudioML.predictSingleWithExplanation(bundle, this.simInputs);
      const mainDisplay = pred.task === "binary"
        ? `${esc(pred.label)} (${(pred.value * 100).toFixed(1)} %)`
        : (pred.task === "multiclass" ? `${esc(pred.label)} (${(pred.value * 100).toFixed(1)} %)` : `${Number(pred.value).toFixed(2)}`);

      const driversHtml = pred.topDrivers.map(d => {
        const sign = d.delta >= 0 ? "+" : "";
        const cls = d.delta >= 0 ? "ml-driver-pos" : "ml-driver-neg";
        const disp = pred.task === "regression" ? `${sign}${d.delta.toFixed(2)}` : `${sign}${(d.delta * 100).toFixed(1)} pp`;
        return `<div class="ml-driver-row"><span>${esc(d.feature)} = <strong>${esc(d.value)}</strong></span><span class="${cls}">${disp}</span></div>`;
      }).join("");

      box.innerHTML = `
        <div>
          <div style="font-size:0.8125rem;text-transform:uppercase;letter-spacing:.04em;color:#475569;font-weight:700;">${esc(this.t.simPredLbl)} · ${esc(bundle.modelLabel)}</div>
          <div style="font-size:1.55rem;font-weight:700;margin-top:4px;color:#0F766E;">${mainDisplay}</div>
          <div style="font-size:0.8125rem;color:#334155;margin-top:4px;">${esc(this.tr("Objetivo", "Target", "Alvo", "Cible", "Ziel"))}: ${esc(this.lastRes.targetCol)}</div>
        </div>
        <div>
          <div style="font-size:0.8125rem;font-weight:700;color:#334155;margin-bottom:4px;">${esc(this.t.simDrivers)}</div>
          ${driversHtml}
        </div>
      `;
    }

    renderTabLevel3(body) {
      const t = this.t;
      const L = this.lang;
      const tr = (es, en, pt, fr, de) => ({ es, en, pt, fr, de }[L] || en);
      const textCols = this.getTextCols();
      if (!this.selectedTextCol && textCols.length) this.selectedTextCol = textCols[0];

      const hwHtml = `
        <div class="ml-hw-bar">
          <span class="ml-hw-pill ${this.hw.hasWebGPU ? "ok" : ""}">${this.hw.hasWebGPU ? tr("WebGPU disponible (fallback WASM)", "WebGPU available (WASM fallback)", "WebGPU disponível (fallback WASM)", "WebGPU disponible (repli WASM)", "WebGPU verfügbar (WASM-Fallback)") : tr("Modo WASM CPU (Universal)", "WASM CPU Mode (Universal)", "Modo WASM CPU (Universal)", "Mode WASM CPU (Universel)", "WASM-CPU-Modus (Universell)")}</span>
          <span class="ml-hw-pill">${esc(this.hw.ram)}</span>
          <span class="ml-hw-pill">${esc(this.hw.cores)}</span>
          <span class="ml-hw-pill ok">${tr("0 bytes de datos subidos · $0 servidor", "0 data bytes uploaded · $0 server", "0 bytes de dados enviados · $0 servidor", "0 octet de données envoyé · 0 $ serveur", "0 Datenbytes hochgeladen · 0 $ Server")}</span>
        </div>
      `;
      const cdnDisclosure = `<div style="padding:9px 12px;border-radius:12px;background:#F8FAFC;border:1px solid #CBD5E1;color:#334155;font-size:0.8125rem;line-height:1.45;margin-bottom:10px;">${tr(
        "<strong>Transparencia de red (Nivel 3 opcional):</strong> Niveles 1 y 2 son 100 % sin red. Al pulsar <em>Activar</em> abajo, tu navegador descarga el código <code>@huggingface/transformers</code> y los pesos abiertos Apache-2.0 (~23–68 MB) desde <code>cdn.jsdelivr.net</code> / <code>huggingface.co</code> a tu caché local (lote de hasta 300 textos / 512 carac.). <strong>Tus textos jamás salen de tu equipo.</strong>",
        "<strong>Network transparency (opt-in Level 3):</strong> Levels 1 & 2 are 100% offline. Clicking <em>Activate</em> below downloads <code>@huggingface/transformers</code> and Apache-2.0 model weights (~23–68 MB) from <code>cdn.jsdelivr.net</code> / <code>huggingface.co</code> into your browser cache (up to 300 texts / 512 chars). <strong>Your text data never leaves your device.</strong>",
        "<strong>Transparência de rede (Nível 3 opcional):</strong> Níveis 1 e 2 são 100% offline. Ao clicar em <em>Ativar</em> abaixo, o navegador baixa <code>@huggingface/transformers</code> e os pesos Apache-2.0 (~23–68 MB) de <code>cdn.jsdelivr.net</code> / <code>huggingface.co</code> para o cache local (até 300 textos / 512 carac.). <strong>Seus textos nunca saem do seu dispositivo.</strong>",
        "<strong>Transparence réseau (Niveau 3 optionnel) :</strong> Les niveaux 1 et 2 sont 100 % hors ligne. Cliquer sur <em>Activer</em> télécharge <code>@huggingface/transformers</code> et les poids Apache-2.0 (~23–68 Mo) depuis <code>cdn.jsdelivr.net</code> / <code>huggingface.co</code> dans votre cache navigateur (jusqu'à 300 textes / 512 car.). <strong>Vos textes ne quittent jamais votre appareil.</strong>",
        "<strong>Netzwerk-Transparenz (optionales Level 3):</strong> Level 1 & 2 laufen 100 % offline. Ein Klick auf <em>Aktivieren</em> lädt <code>@huggingface/transformers</code> und Apache-2.0-Gewichte (~23–68 MB) von <code>cdn.jsdelivr.net</code> / <code>huggingface.co</code> in Ihren Browser-Cache (bis 300 Texte / 512 Zeichen). <strong>Ihre Texte verlassen niemals Ihr Gerät.</strong>"
      )}</div>`;

      const colPicker = textCols.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;">
             <label for="mlTextColSel" style="font-size:0.8125rem;font-weight:700;color:#334155;">${esc(t.l3TextCol)}:</label>
             <select id="mlTextColSel" aria-label="${esc(t.l3TextCol)}" style="padding:7px 10px;border-radius:12px;border:1px solid #CBD5E1;font-size:0.8125rem;">${textCols.map(c => `<option value="${esc(c)}"${c === this.selectedTextCol ? " selected" : ""}>${esc(c)}</option>`).join("")}</select>
             <button type="button" id="mlRunInstantNlp" class="st-mini-btn" style="background:#0F766E;color:#FFF;border-color:#0F766E;padding:8px 12px;">${esc(t.l3RunInstant)}</button>
           </div>`
        : `<div style="padding:12px;border-radius:12px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;font-size:0.8125rem;margin-bottom:12px;">${esc(t.l3NoText)}</div>`;

      body.innerHTML = `
        <p style="margin:0 0 10px;font-size:0.8125rem;color:#334155;line-height:1.5;">${esc(t.l3Intro)}</p>
        ${hwHtml}
        ${cdnDisclosure}
        ${colPicker}
        <h2 style="margin:6px 0 4px;font-size:0.9375rem;color:#0F172A;">${esc(t.l3OptInTitle)}</h2>
        <div class="ml-model-cards">
          <div class="ml-model-card">
            <span class="ml-badge-mit">Apache-2.0 · ~23 MB · ONNX / ${this.hw.hasWebGPU ? "WebGPU" : "WASM"}</span>
            <h4>${esc(t.l3Card1Title)}</h4>
            <p>${esc(t.l3Card1Desc)}</p>
            <div class="ml-progress" id="mlProgEmb"><div class="ml-progress-bar"></div></div>
            <button type="button" class="st-mini-btn" id="mlBtnHfEmb" ${!textCols.length ? "disabled" : ""}>${esc(t.l3Activate)}</button>
          </div>
          <div class="ml-model-card">
            <span class="ml-badge-mit">Apache-2.0 · ~68 MB · 5 ${tr("Idiomas", "Languages", "Idiomas", "Langues", "Sprachen")}</span>
            <h4>${esc(t.l3Card2Title)}</h4>
            <p>${esc(t.l3Card2Desc)}</p>
            <div class="ml-progress" id="mlProgSent"><div class="ml-progress-bar"></div></div>
            <button type="button" class="st-mini-btn" id="mlBtnHfSent" ${!textCols.length ? "disabled" : ""}>${esc(t.l3Activate)}</button>
          </div>
        </div>
        <div id="mlL3Status" style="font-size:0.8125rem;color:#475569;margin-bottom:10px;"></div>
        <div id="mlL3Output"></div>
      `;

      const sel = body.querySelector("#mlTextColSel");
      if (sel) sel.addEventListener("change", e => { this.selectedTextCol = e.target.value; });

      const runInst = body.querySelector("#mlRunInstantNlp");
      if (runInst) {
        runInst.addEventListener("click", () => {
          const texts = this.dataset.rows.map(r => r[this.selectedTextCol]).filter(Boolean);
          this.lastNlpRes = global.BivecStudioML.runInstantTextNLP(texts, 3, 42);
          this.renderLevel3Output(body);
        });
      }

      const btnEmb = body.querySelector("#mlBtnHfEmb");
      if (btnEmb) btnEmb.addEventListener("click", () => this.runPretrainedTransformer(body, "embeddings"));
      const btnSent = body.querySelector("#mlBtnHfSent");
      if (btnSent) btnSent.addEventListener("click", () => this.runPretrainedTransformer(body, "sentiment"));

      // Auto-run 0-MB instant NLP if dataset has text column
      if (textCols.length && !this.lastNlpRes) {
        const texts = this.dataset.rows.map(r => r[this.selectedTextCol]).filter(Boolean);
        this.lastNlpRes = global.BivecStudioML.runInstantTextNLP(texts, 3, 42);
      }
      if (this.lastNlpRes) this.renderLevel3Output(body);
    }

    async runPretrainedTransformer(body, taskKind) {
      const L = this.lang;
      const tr = (es, en, pt, fr, de) => ({ es, en, pt, fr, de }[L] || en);
      const status = body.querySelector("#mlL3Status");
      const progBox = body.querySelector(taskKind === "embeddings" ? "#mlProgEmb" : "#mlProgSent");
      const progBar = progBox.querySelector(".ml-progress-bar");
      const MAX_L3_TEXTS = 300;
      const MAX_L3_CHARS = 512;
      const allTexts = this.dataset.rows.map(r => String(r[this.selectedTextCol] || "").trim()).filter(Boolean);
      const texts = allTexts.slice(0, MAX_L3_TEXTS);
      if (!texts.length) return;
      const truncatedCount = Math.max(0, allTexts.length - texts.length);
      const truncatedChars = texts.filter(x => x.length > MAX_L3_CHARS).length;

      // Deterministic mulberry32 PRNG for reproducible K-Means++ on Transformer embeddings
      const makeSeededRng = (seed) => {
        let a = seed >>> 0;
        return () => {
          a = (a + 0x6D2B79F5) >>> 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };

      progBox.style.display = "block";
      progBar.style.width = "10%";
      status.textContent = tr(
        "Cargando runtime abierto @huggingface/transformers desde cdn.jsdelivr.net...",
        "Loading open runtime @huggingface/transformers from cdn.jsdelivr.net...",
        "Carregando runtime aberto @huggingface/transformers de cdn.jsdelivr.net...",
        "Chargement du moteur ouvert @huggingface/transformers depuis cdn.jsdelivr.net...",
        "Lade offene Runtime @huggingface/transformers von cdn.jsdelivr.net..."
      );

      try {
        if (!this.transformersMod) {
          this.transformersMod = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0/+esm");
          if (this.transformersMod.env) {
            this.transformersMod.env.allowLocalModels = false;
            this.transformersMod.env.useBrowserCache = true;
          }
        }
        const { pipeline } = this.transformersMod;
        const onProg = p => {
          if (p && typeof p.progress === "number") {
            progBar.style.width = `${Math.max(12, Math.min(96, Math.round(p.progress)))}%`;
            status.textContent = tr(
              `Descargando pesos abiertos a tu caché local (${Math.round(p.progress)}%)...`,
              `Downloading open weights to your browser cache (${Math.round(p.progress)}%)...`,
              `Baixando pesos abertos para o cache local (${Math.round(p.progress)}%)...`,
              `Téléchargement des poids ouverts dans votre cache (${Math.round(p.progress)} %)…`,
              `Lade offene Modellgewichte in den Browser-Cache (${Math.round(p.progress)} %)...`
            );
          }
        };

        // Pass real device: "webgpu" when available, with automatic fallback to "wasm"
        let activeDevice = this.hw.hasWebGPU ? "webgpu" : "wasm";
        const loadPipeWithFallback = async (task, modelId) => {
          if (activeDevice === "webgpu") {
            try {
              return await pipeline(task, modelId, { dtype: "q8", device: "webgpu", progress_callback: onProg });
            } catch (_gpuErr) {
              activeDevice = "wasm";
            }
          }
          return await pipeline(task, modelId, { dtype: "q8", device: "wasm", progress_callback: onProg });
        };

        if (taskKind === "embeddings") {
          const extractor = await loadPipeWithFallback("feature-extraction", "Xenova/all-MiniLM-L6-v2");
          status.textContent = tr(
            `Calculando embeddings neuronales 384-D en ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textos)...`,
            `Computing 384-D neural embeddings on ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} texts)...`,
            `Calculando embeddings neurais 384-D em ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textos)...`,
            `Calcul des embeddings neuronaux 384-D sur ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textes)...`,
            `Berechne neuronale 384-D-Embeddings auf ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} Texte)...`
          );
          const vecs = [];
          for (let i = 0; i < texts.length; i++) {
            const out = await extractor(texts[i].slice(0, MAX_L3_CHARS), { pooling: "mean", normalize: true });
            vecs.push(Array.from(out.data));
          }
          const pca = global.BivecStudioML.computePCA2D(vecs);
          const km = global.BivecStudioML.runKMeansPlusPlus(vecs, 3, makeSeededRng(42));
          const base = global.BivecStudioML.runInstantTextNLP(texts, 3, 42);
          this.lastNlpRes = {
            ...base,
            engine: `Transformers.js · all-MiniLM-L6-v2 (384-D · ${activeDevice.toUpperCase()})`,
            taskMode: "embeddings",
            activeDevice,
            processedCount: texts.length,
            totalCorpusCount: allTexts.length,
            truncatedCount,
            truncatedChars,
            pca,
            kmeans: km,
            samples: texts.slice(0, 12).map((txt, i) => ({
              text: txt.slice(0, 160),
              cluster: km.labels[i] + 1,
              sentiment: null,
              confidence: null
            }))
          };
        } else {
          const clf = await loadPipeWithFallback("sentiment-analysis", "Xenova/distilbert-base-multilingual-cased-sentiments-student");
          status.textContent = tr(
            `Clasificando sentimiento multilingüe en ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textos)...`,
            `Classifying multilingual sentiment on ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} texts)...`,
            `Classificando sentimento multilíngue em ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textos)...`,
            `Classification du sentiment multilingue sur ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} textes)...`,
            `Klassifiziere mehrsprachiges Sentiment auf ${activeDevice.toUpperCase()} (${texts.length}/${allTexts.length} Texte)...`
          );
          const sentCounts = { Positive: 0, Neutral: 0, Negative: 0 };
          const sentiments = [];
          for (let i = 0; i < texts.length; i++) {
            const out = await clf(texts[i].slice(0, MAX_L3_CHARS));
            const rawLbl = String((out && out[0] && out[0].label) || "neutral").toLowerCase();
            const norm = rawLbl.includes("pos") ? "Positive" : (rawLbl.includes("neg") ? "Negative" : "Neutral");
            sentCounts[norm]++;
            sentiments.push({ label: norm, score: (out && out[0] && out[0].score) || 0.7 });
          }
          const base = global.BivecStudioML.runInstantTextNLP(texts, 3, 42);
          this.lastNlpRes = {
            ...base,
            engine: `Transformers.js · DistilBERT (${activeDevice.toUpperCase()})`,
            taskMode: "sentiment",
            activeDevice,
            processedCount: texts.length,
            totalCorpusCount: allTexts.length,
            truncatedCount,
            truncatedChars,
            sentiments,
            sentCounts,
            samples: texts.slice(0, 12).map((txt, i) => ({
              text: txt.slice(0, 160),
              cluster: base.kmeans.labels[i] + 1,
              sentiment: sentiments[i].label,
              confidence: sentiments[i].score
            }))
          };
        }
        progBar.style.width = "100%";
        const capWarn = (truncatedCount > 0 || truncatedChars > 0)
          ? tr(
              ` · Aviso de lote: se analizaron ${texts.length} de ${allTexts.length} textos (máx. ${MAX_L3_CHARS} caracteres/texto).`,
              ` · Batch notice: analyzed ${texts.length} of ${allTexts.length} texts (max ${MAX_L3_CHARS} chars/text).`,
              ` · Aviso de lote: analisados ${texts.length} de ${allTexts.length} textos (máx. ${MAX_L3_CHARS} carac./texto).`,
              ` · Avis de lot : ${texts.length} sur ${allTexts.length} textes analysés (max ${MAX_L3_CHARS} car./texte).`,
              ` · Batch-Hinweis: ${texts.length} von ${allTexts.length} Texten analysiert (max. ${MAX_L3_CHARS} Zeichen/Text).`
            )
          : "";
        status.textContent = tr(
          `Modelo abierto ejecutado localmente en ${activeDevice.toUpperCase()} (0 bytes de tus datos enviados).${capWarn}`,
          `Open model executed locally on ${activeDevice.toUpperCase()} (0 bytes of your data uploaded).${capWarn}`,
          `Modelo aberto executado localmente em ${activeDevice.toUpperCase()} (0 bytes dos seus dados enviados).${capWarn}`,
          `Modèle ouvert exécuté localement sur ${activeDevice.toUpperCase()} (0 octet de vos données envoyé).${capWarn}`,
          `Offenes Modell lokal auf ${activeDevice.toUpperCase()} ausgeführt (0 Bytes Ihrer Daten hochgeladen).${capWarn}`
        );
        this.renderLevel3Output(body);
      } catch (err) {
        status.textContent = tr(
          `No se pudo cargar el modelo ONNX remoto (${err.message}). El motor instantáneo 0-MB sigue activo abajo.`,
          `Could not load remote ONNX model (${err.message}). The 0-MB instant local engine remains active below.`,
          `Não foi possível carregar o modelo ONNX remoto (${err.message}). O motor instantâneo 0-MB segue ativo abaixo.`,
          `Impossible de charger le modèle ONNX distant (${err.message}). Le moteur local instantané 0 Mo reste actif ci-dessous.`,
          `Externes ONNX-Modell konnte nicht geladen werden (${err.message}). Die lokale 0-MB-Engine bleibt unten aktiv.`
        );
      }
    }

    renderLevel3Output(body) {
      const L = this.lang;
      const tr = (es, en, pt, fr, de) => ({ es, en, pt, fr, de }[L] || en);
      const out = body.querySelector("#mlL3Output");
      if (!out || !this.lastNlpRes) return;
      const nlp = this.lastNlpRes;
      const semSvg = global.BivecStudioMLCharts.renderSemanticMapSvg(nlp, { lang: this.lang });
      const cWord = tr("Clúster", "Cluster", "Cluster", "Cluster", "Cluster");
      const termsHtml = (nlp.clusterTerms || []).map((terms, i) => `<span class="ml-hw-pill"><strong>${cWord} ${i + 1}:</strong> ${esc(terms.join(", ") || "—")}</span>`).join("");
      const sentColHead = nlp.taskMode === "embeddings"
        ? tr("Sentimiento (no activado)", "Sentiment (not run)", "Sentimento (não ativado)", "Sentiment (non exécuté)", "Sentiment (nicht aktiv)")
        : (nlp.taskMode === "sentiment"
          ? tr("Sentimiento (DistilBERT)", "Sentiment (DistilBERT)", "Sentimento (DistilBERT)", "Sentiment (DistilBERT)", "Sentiment (DistilBERT)")
          : tr("Sentimiento (léxico 0-MB)", "Sentiment (0-MB lexical)", "Sentimento (léxico 0-MB)", "Sentiment (lexical 0 Mo)", "Sentiment (0-MB-Lexikon)"));
      const sampleRows = (nlp.samples || []).map(s => {
        const sentCell = s.sentiment ? `<strong>${esc(s.sentiment)}</strong> (${Math.round(s.confidence * 100)}%)` : `<span style="color:#64748B;">—</span>`;
        return `<tr><td>${cWord} ${s.cluster}</td><td>${sentCell}</td><td style="white-space:normal;min-width:220px;">${esc(s.text)}</td></tr>`;
      }).join("");

      out.innerHTML = this.wrapSvgBlock(semSvg, "l3", "bivec_semantic_map") + `
        <div class="ml-hw-bar">${termsHtml}</div>
        <div class="ml-table-wrap" tabindex="0" role="group" aria-label="Results table"><table class="ml-tbl"><thead><tr><th>${cWord}</th><th>${sentColHead}</th><th>${tr("Muestra de texto", "Text sample", "Amostra de texto", "Extrait de texte", "Textprobe")}</th></tr></thead><tbody>${sampleRows}</tbody></table></div>
      `;
      this.wireSvgInteractions(out);
    }

    renderTabCode(body, r) {
      const t = this.t;
      const apa = global.BivecStudioML.generateApaTripodText(r, this.lang);
      const py = global.BivecStudioML.generatePythonCode(r);
      const rCode = global.BivecStudioML.generateRCode(r);

      body.innerHTML = `
        <div style="padding:12px 14px;border-radius:12px;background:#F0FDFA;border:1px solid #99F6E4;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="font-size:0.8125rem;color:#0F766E;">${esc(t.apaTitle)}</strong>
            <button type="button" class="st-mini-btn" data-copy="apa">${esc(t.codeCopy)}</button>
          </div>
          <p id="mlApaText" style="margin:0;font-size:0.8125rem;line-height:1.55;color:#0F172A;">${esc(apa)}</p>
        </div>

        <div style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:0.8125rem;color:#0F172A;">${esc(t.pyTitle)}</strong>
            <button type="button" class="st-mini-btn" data-copy="py">${esc(t.codeCopy)}</button>
          </div>
          <pre class="ml-code-box" id="mlPyBox">${esc(py)}</pre>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:0.8125rem;color:#0F172A;">${esc(t.rTitle)}</strong>
            <button type="button" class="st-mini-btn" data-copy="r">${esc(t.codeCopy)}</button>
          </div>
          <pre class="ml-code-box" id="mlRBox">${esc(rCode)}</pre>
        </div>
      `;

      body.querySelectorAll("[data-copy]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const map = { apa, py, r: rCode };
          try {
            await navigator.clipboard.writeText(map[btn.dataset.copy] || "");
            btn.textContent = t.codeCopied;
            setTimeout(() => { btn.textContent = t.codeCopy; }, 1600);
          } catch {}
        });
      });

    }

    // Cierre común (shared/bivec-final.js), visible en todas las pestañas con resultado
    ponFinal(tab, r) {
      if (!global.BivecFinal) return;
      const t = this.t;
      const apa = global.BivecStudioML.generateApaTripodText(r, this.lang);
      const py = global.BivecStudioML.generatePythonCode(r);
      const rCode = global.BivecStudioML.generateRCode(r);
      const body = document.createElement("div");
      body.innerHTML = global.BivecFinal.html({ ej: this.isDemoDataset, pri: { a: 'id="mlDlJson"', x: t.dlModelJson, k: "modelo" }, ops: [{ a: 'id="mlDlDocx"', x: t.dlDocx, k: "wordPro" }], kit: { a: 'id="mlDlZip"' } });
      tab.appendChild(body);
      body.querySelector("#mlDlJson").addEventListener("click", () => {
        const jsonStr = global.BivecStudioML.serializeModelJson(r);
        const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
        global.BivecStudioExport.triggerDownload(blob, "bivec_modelo.bivec-model.json");
      });

      body.querySelector("#mlDlDocx").addEventListener("click", async () => {
        if (!global.BivecStudioExport) return;
        const ok = global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
          ? await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass") : { unlocked: false };
        if (!(ok === true || (ok && ok.unlocked))) {
          const zBtn = body.querySelector("#mlDlZip");
          if (zBtn) zBtn.click();
          return;
        }
        const tblHeaders = r.task === "unsupervised" ? [this.tr("Grupo", "Cluster", "Grupo", "Groupe", "Cluster"), "n"] : [this.tr("Modelo", "Model", "Modelo", "Modèle", "Modell"), this.tr("Métrica", "Metric", "Métrica", "Mesure", "Metrik"), this.tr("Puntaje (validación cruzada)", "Score (cross-validation)", "Pontuação (validação cruzada)", "Score (validation croisée)", "Score (CV)")];
        const tblRows = r.task === "unsupervised"
          ? r.kmeans.counts.map((c, i) => [`Cluster ${i + 1}`, String(c)])
          : r.leaderboard.map(m => [m.label, m.metrics.primaryMetricName, m.metrics.primaryMetric.toFixed(3)]);
        const docxBlob = global.BivecStudioExport.buildManuscriptDocxBytes({
          moduleId: "neural_ml",
          lang: this.lang,
          tableNumber: this.tr("Tabla 1", "Table 1", "Tabela 1", "Tableau 1", "Tabelle 1"),
          title: this.tr("Comparación de modelos de machine learning", "Comparison of machine learning models", "Comparação de modelos de machine learning", "Comparaison de modèles de machine learning", "Vergleich von Modellen") + ` (${this.datasetName})`,
          note: this.tr("Validación cruzada interna, calculada en el navegador", "Internal cross-validation, computed in the browser", "Validação cruzada interna, calculada no navegador", "Validation croisée interne, calculée dans le navigateur", "Interne Kreuzvalidierung im Browser") + ` (n = ${r.nUsed}).`,
          headers: tblHeaders,
          rows: tblRows,
          methodsText: apa
        });
        global.BivecStudioExport.triggerDownload(docxBlob, "BIVEC_ML_Neural_TRIPOD_Report.docx");
      });

      body.querySelector("#mlDlZip").addEventListener("click", async () => {
        if (!global.BivecStudioExport) return;
        const mainSvg = r.task === "unsupervised"
          ? global.BivecStudioMLCharts.renderDiagnosticsSvg(r, { lang: this.lang })
          : global.BivecStudioMLCharts.renderLeaderboardAndXaiSvg(r, { lang: this.lang });
        const nnSvg = global.BivecStudioMLCharts.renderNeuralArchitectureAndLossSvg(r.task === "unsupervised" ? r.autoencoder : r.deepNN, { lang: this.lang });
        const diagSvg = global.BivecStudioMLCharts.renderDiagnosticsSvg(r, { lang: this.lang });
        await global.BivecStudioExport.exportAntiReviewerZip({
          moduleId: "neural_ml",
          baseName: "bivec_ml_neural",
          bundleTitle: `BIVEC ML & Neural Studio — ${this.datasetName}`,
          datasetName: this.datasetName,
          datasetRows: r.nUsed,
          outLang: this.lang,
          svgInfo: mainSvg,
          extraSvgs: [
            { tag: "Neural_Architecture_Loss", svgInfo: nnSvg },
            { tag: "Diagnostics", svgInfo: diagSvg }
          ],
          tableNumber: this.tr("Tabla 1", "Table 1", "Tabela 1", "Tableau 1", "Tabelle 1"),
          tableTitle: this.tr("Comparación de modelos de machine learning", "Comparison of machine learning models", "Comparação de modelos de machine learning", "Comparaison de modèles de machine learning", "Vergleich von Modellen") + ` (${this.datasetName})`,
          tableHeaders: r.task === "unsupervised" ? [this.tr("Grupo", "Cluster", "Grupo", "Groupe", "Cluster"), "n"] : [this.tr("Modelo", "Model", "Modelo", "Modèle", "Modell"), this.tr("Métrica principal", "Primary metric", "Métrica principal", "Mesure principale", "Hauptmetrik")],
          tableRows: r.task === "unsupervised"
            ? r.kmeans.counts.map((c, i) => [`Cluster ${i + 1}`, String(c)])
            : r.leaderboard.map(m => [m.label, m.metrics.primaryMetric.toFixed(3)]),
          tableNote: this.tr("Calculado en el navegador", "Computed in the browser", "Calculado no navegador", "Calculé dans le navigateur", "Im Browser berechnet") + ` (n = ${r.nUsed}, seed = ${r.seed}).`,
          methodsText: apa,
          pyScript: py,
          rScript: rCode
        });
      });
    }
  }

  global.BivecStudioMLBoot = function (selector, lang) {
    const el = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (!el) return;
    const app = new BivecMLStudioApp(el, lang);
    app.boot();
    global.__bivecMLApp = app;
  };
})(typeof window !== "undefined" ? window : globalThis);

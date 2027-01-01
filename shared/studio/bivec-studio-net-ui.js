/* ==========================================================================
   BIVEC Studio — Psychometric Network Analysis UI v30.2 (MIT · 5 Languages)
   Zero OS emojis · >= 13px WCAG AA · 100% browser-local (0 bytes uploaded)
   Integrates: BivecStudioNet + BivecStudioNetCharts + BivecStudioIO +
               BivecStudioExport + BivecPiiGuard (1-click PII drop)
   ========================================================================== */
(function (global) {
  "use strict";

  const I18N = {
    es: {
      secData: "1. Datos (0 bytes subidos)",
      uploadBtn: "Abrir Excel / CSV / SPSS (.sav)",
      demoLbl: "Ejemplo precargado",
      demo1: "Clínico: PHQ-9 + GAD-7 + Burnout CBI-19 (N = 260)",
      demo2: "Laboral SST: Demandas + Control + Desgaste (N = 220)",
      demo3: "Big Five × Bienestar (aristas protectoras, N = 240)",
      secModel: "2. Modelo de Red (GGM)",
      corrLbl: "Correlación base",
      corrSpearman: "Spearman (recomendado Likert)",
      corrPearson: "Pearson (continuas)",
      estLbl: "Estimador",
      estEbic: "EBICglasso (regularizado)",
      estPartial: "Parciales directas",
      gammaLbl: "Severidad EBIC (γ)",
      secVars: "3. Nodos y Dominios (Comunidades)",
      varsHint: "Marca variables numéricas y edita la etiqueta de dominio para calcular síntomas puente:",
      btnRun: "Estimar Red y Síntomas Puente",
      kpiBridge: "Síntoma Puente #1",
      kpiHub: "Nodo Más Central",
      kpiR2: "Predictibilidad media (R̄²)",
      kpiVuln: "Vulnerabilidad Global",
      tabNet: "Red e Intervención",
      tabCent: "Centralidad y Puentes",
      tabEdges: "Aristas y Dominios",
      tabCode: "Código R / Python y APA 7",
      simTitle: "Simulador de intervención (−1 DE sobre un síntoma)",
      simPick: "Toca cualquier nodo en la red o elige uno:",
      simNone: "Sin simulación activa (vista general)",
      simImpact: "Alivio propagado en red",
      simCross: "Alivio entre dominios",
      simShare: "Peso directo del nodo",
      simAffected: "Principales nodos impactados (2 pasos amortiguados):",
      dlPng: "PNG",
      dlSvg: "SVG",
      dlDocx: "Word APA 7 (.docx)",
      dlZip: "Kit 600 DPI (.zip)",
      copyBtn: "Copiar",
      copied: "✓ Copiado",
      colNode: "Nodo (síntoma / ítem)",
      colComm: "Dominio",
      colStr: "Fuerza",
      colEi: "Inf. Esperada",
      colBStr: "Puente (Bridge)",
      colR2: "R²",
      colRole: "Rol",
      colPair: "Conexión (par)",
      colW: "Peso parcial (w)",
      colType: "Tipo",
      bridgeTag: "Puente",
      hubTag: "Central",
      intraTag: "Interna",
      legPos: "+ Positiva",
      legNeg: "− Protectora",
      edgesWord: "aristas",
      ringNote: "Anillo exterior = R² (ámbar = nodo puente)",
      svgTitle: "Red psicométrica (EBICglasso)", ariaCent: "Gráfico de centralidad", ariaAri: "Principales aristas parciales", ariaDom: "Resumen por dominio", ariaTab: "Tabla de centralidad y puentes",
      p1Title: "Fuerza (Strength)",
      p2Title: "Centralidad Puente (Bridge Strength)",
      centFoot: "Ordenado por Bridge Strength (Jones et al., 2021) · Ámbar = principales nodos puente",
      caveat: "Nota metodológica: red psicométrica gaussiana (GGM) no dirigida y transversal (EBICglasso). Identifica asociaciones condicionales, nodos puente y cohesión sintomática del grupo; no prueba causalidad direccional ni sustituye evaluación clínica.",
      apaHead: "Párrafo APA 7 listo para tesis o informe",
      rHead: "Script R reproducible (qgraph + bootnet + networktools)",
      pyHead: "Script Python reproducible (bivec-psychometrics v1.2.0)",
      piiWarn: "Detectamos posibles columnas identificadoras en tu archivo:",
      piiDrop: "Eliminar PII en 1 clic",
      vulnMap: { Alta: "Alta (red densa)", Moderada: "Moderada", Baja: "Baja (red suelta)" },
      noBridge: "Sin dominios múltiples"
    },
    en: {
      secData: "1. Data (0 bytes uploaded)",
      uploadBtn: "Open Excel / CSV / SPSS (.sav)",
      demoLbl: "Preloaded benchmark",
      demo1: "Clinical: PHQ-9 + GAD-7 + Burnout CBI-19 (N = 260)",
      demo2: "Workplace Psychosocial: Demands + Control + Burnout (N = 220)",
      demo3: "Big Five × Wellbeing (protective edges, N = 240)",
      secModel: "2. Network Model (GGM)",
      corrLbl: "Base correlation",
      corrSpearman: "Spearman (recommended for Likert)",
      corrPearson: "Pearson (continuous)",
      estLbl: "Estimator",
      estEbic: "EBICglasso (regularized)",
      estPartial: "Unregularized partials",
      gammaLbl: "EBIC tuning (γ)",
      secVars: "3. Nodes & Domains (Communities)",
      varsHint: "Select numeric items and edit domain tags to compute bridge symptoms:",
      btnRun: "Estimate Network & Bridge Nodes",
      kpiBridge: "Top Bridge Symptom",
      kpiHub: "Most Central Node",
      kpiR2: "Mean Predictability (R̄²)",
      kpiVuln: "Global Vulnerability",
      tabNet: "Network & Intervention",
      tabCent: "Centrality & Bridges",
      tabEdges: "Edges & Domains",
      tabCode: "R / Python & APA 7",
      simTitle: "Intervention simulator (−1 SD stabilization on a node)",
      simPick: "Click any node in the graph or pick one:",
      simNone: "No active simulation (overview)",
      simImpact: "Propagated relief",
      simCross: "Cross-domain relief",
      simShare: "Direct node share",
      simAffected: "Most affected downstream nodes (damped 2-step):",
      dlPng: "PNG",
      dlSvg: "SVG",
      dlDocx: "Word APA 7 (.docx)",
      dlZip: "600 DPI Kit (.zip)",
      copyBtn: "Copy",
      copied: "✓ Copied",
      colNode: "Node (symptom / item)",
      colComm: "Domain",
      colStr: "Strength",
      colEi: "Expected Inf.",
      colBStr: "Bridge Strength",
      colR2: "R²",
      colRole: "Role",
      colPair: "Edge pair",
      colW: "Partial weight (w)",
      colType: "Type",
      bridgeTag: "Bridge",
      hubTag: "Hub",
      intraTag: "Intra",
      legPos: "+ Positive",
      legNeg: "− Protective",
      edgesWord: "edges",
      ringNote: "Outer ring = R² predictability (amber = top bridge)",
      svgTitle: "Psychometric network (EBICglasso)", ariaCent: "Centrality chart", ariaAri: "Main partial edges", ariaDom: "Summary by domain", ariaTab: "Centrality and bridges table",
      p1Title: "Node Strength",
      p2Title: "Bridge Strength (Cross-Domain)",
      centFoot: "Ranked by Bridge Strength (Jones et al., 2021) · Amber = top cross-domain bridges",
      caveat: "Methodological note: undirected cross-sectional Gaussian Graphical Model (EBICglasso). Identifies conditional associations, bridge nodes, and group symptom density; does not establish directional causality or clinical diagnosis.",
      apaHead: "APA 7 results paragraph ready for manuscript",
      rHead: "Reproducible R script (qgraph + bootnet + networktools)",
      pyHead: "Reproducible Python script (bivec-psychometrics v1.2.0)",
      piiWarn: "Possible identifier columns detected in your file:",
      piiDrop: "Drop PII in 1 click",
      vulnMap: { Alta: "High (dense network)", Moderada: "Moderate", Baja: "Low (sparse network)" },
      noBridge: "Single domain"
    },
    pt: {
      secData: "1. Dados (0 bytes enviados)",
      uploadBtn: "Abrir Excel / CSV / SPSS (.sav)",
      demoLbl: "Exemplo pré-carregado",
      demo1: "Clínico: PHQ-9 + GAD-7 + Burnout CBI-19 (N = 260)",
      demo2: "Psicossocial: Demandas + Controle + Desgaste (N = 220)",
      demo3: "Big Five × Bem-estar (arestas protetoras, N = 240)",
      secModel: "2. Modelo de Rede (GGM)",
      corrLbl: "Correlação base",
      corrSpearman: "Spearman (recomendado Likert)",
      corrPearson: "Pearson (contínuas)",
      estLbl: "Estimador",
      estEbic: "EBICglasso (regularizado)",
      estPartial: "Parciais diretas",
      gammaLbl: "Ajuste EBIC (γ)",
      secVars: "3. Nós e Domínios (Comunidades)",
      varsHint: "Selecione variáveis numéricas e edite o domínio para sintomas ponte:",
      btnRun: "Estimar Rede e Nós Ponte",
      kpiBridge: "Sintoma Ponte #1",
      kpiHub: "Nó Mais Central",
      kpiR2: "Previsibilidade média (R̄²)",
      kpiVuln: "Vulnerabilidade Global",
      tabNet: "Rede e Intervenção",
      tabCent: "Centralidade e Pontes",
      tabEdges: "Arestas e Domínios",
      tabCode: "Código R / Python e APA 7",
      simTitle: "Simulador de intervenção (−1 DP em um sintoma)",
      simPick: "Clique em qualquer nó na rede ou escolha um:",
      simNone: "Sem simulação ativa (visão geral)",
      simImpact: "Alívio propagado",
      simCross: "Alívio entre domínios",
      simShare: "Peso direto do nó",
      simAffected: "Principais nós impactados (2 passos amortecidos):",
      dlPng: "PNG",
      dlSvg: "SVG",
      dlDocx: "Word APA 7 (.docx)",
      dlZip: "Kit 600 DPI (.zip)",
      copyBtn: "Copiar",
      copied: "✓ Copiado",
      colNode: "Nó (sintoma / item)",
      colComm: "Domínio",
      colStr: "Força",
      colEi: "Inf. Esperada",
      colBStr: "Ponte (Bridge)",
      colR2: "R²",
      colRole: "Papel",
      colPair: "Conexão (par)",
      colW: "Peso parcial (w)",
      colType: "Tipo",
      bridgeTag: "Ponte",
      hubTag: "Central",
      intraTag: "Interna",
      legPos: "+ Positiva",
      legNeg: "− Protetora",
      edgesWord: "arestas",
      ringNote: "Anel externo = R² (âmbar = nó ponte)",
      svgTitle: "Rede psicométrica (EBICglasso)", ariaCent: "Gráfico de centralidade", ariaAri: "Principais arestas parciais", ariaDom: "Resumo por domínio", ariaTab: "Tabela de centralidade e pontes",
      p1Title: "Força (Strength)",
      p2Title: "Centralidade Ponte (Bridge)",
      centFoot: "Ordenado por Bridge Strength (Jones et al., 2021) · Âmbar = principais nós ponte",
      caveat: "Nota metodológica: modelo gráfico gaussiano (GGM) não direcionado e transversal (EBICglasso). Identifica associações condicionais e nós ponte; não prova causalidade direcional.",
      apaHead: "Parágrafo APA 7 pronto para artigo ou tese",
      rHead: "Script R reproduzível (qgraph + bootnet + networktools)",
      pyHead: "Script Python reproduzível (bivec-psychometrics v1.2.0)",
      piiWarn: "Possíveis colunas identificadoras detectadas:",
      piiDrop: "Remover PII em 1 clique",
      vulnMap: { Alta: "Alta (rede densa)", Moderada: "Moderada", Baja: "Baixa" },
      noBridge: "Domínio único"
    },
    fr: {
      secData: "1. Données (0 octet envoyé)",
      uploadBtn: "Ouvrir Excel / CSV / SPSS (.sav)",
      demoLbl: "Jeu de données exemple",
      demo1: "Clinique : PHQ-9 + GAD-7 + Burnout CBI-19 (N = 260)",
      demo2: "Risques RPS : Charge + Autonomie + Épuisement (N = 220)",
      demo3: "Big Five × Bien-être (liens protecteurs, N = 240)",
      secModel: "2. Modèle de Réseau (GGM)",
      corrLbl: "Corrélation de base",
      corrSpearman: "Spearman (recommandé Likert)",
      corrPearson: "Pearson (continues)",
      estLbl: "Estimateur",
      estEbic: "EBICglasso (régularisé)",
      estPartial: "Partielles directes",
      gammaLbl: "Paramètre EBIC (γ)",
      secVars: "3. Nœuds et Domaines (Communautés)",
      varsHint: "Sélectionnez les variables numériques et ajustez les domaines :",
      btnRun: "Estimer le Réseau et les Ponts",
      kpiBridge: "Symptôme Pont #1",
      kpiHub: "Nœud le Plus Central",
      kpiR2: "Prédictibilité moyenne (R̄²)",
      kpiVuln: "Vulnérabilité Globale",
      tabNet: "Réseau et Intervention",
      tabCent: "Centralité et Ponts",
      tabEdges: "Arêtes et Domaines",
      tabCode: "Code R / Python et APA 7",
      simTitle: "Simulateur d'intervention (−1 ET sur un nœud)",
      simPick: "Cliquez sur un nœud du graphe ou choisissez-en un :",
      simNone: "Aucune simulation active (vue globale)",
      simImpact: "Effet propagé",
      simCross: "Effet inter-domaines",
      simShare: "Part directe du nœud",
      simAffected: "Principaux nœuds impactés (2 pas amortis) :",
      dlPng: "PNG",
      dlSvg: "SVG",
      dlDocx: "Word APA 7 (.docx)",
      dlZip: "Kit 600 DPI (.zip)",
      copyBtn: "Copier",
      copied: "✓ Copié",
      colNode: "Nœud (symptôme / item)",
      colComm: "Domaine",
      colStr: "Force",
      colEi: "Inf. Attendue",
      colBStr: "Force Pont",
      colR2: "R²",
      colRole: "Rôle",
      colPair: "Connexion",
      colW: "Poids partiel (w)",
      colType: "Type",
      bridgeTag: "Pont",
      hubTag: "Central",
      intraTag: "Interne",
      legPos: "+ Positive",
      legNeg: "− Protectrice",
      edgesWord: "arêtes",
      ringNote: "Anneau externe = R² (ambre = nœud pont)",
      svgTitle: "Réseau psychométrique (EBICglasso)", ariaCent: "Graphique de centralité", ariaAri: "Principales arêtes partielles", ariaDom: "Résumé par domaine", ariaTab: "Tableau de centralité et de ponts",
      p1Title: "Force (Strength)",
      p2Title: "Centralité Pont (Bridge)",
      centFoot: "Trié par Bridge Strength (Jones et al., 2021) · Ambre = principaux nœuds ponts",
      caveat: "Note méthodologique : modèle graphique gaussien (GGM) transversal non dirigé (EBICglasso). Identifie des associations conditionnelles et nœuds ponts ; ne prouve pas de causalité.",
      apaHead: "Paragraphe APA 7 prêt pour votre mémoire",
      rHead: "Script R reproductible (qgraph + bootnet + networktools)",
      pyHead: "Script Python reproductible (bivec-psychometrics v1.2.0)",
      piiWarn: "Colonnes potentiellement identifiantes détectées :",
      piiDrop: "Supprimer PII en 1 clic",
      vulnMap: { Alta: "Élevée (réseau dense)", Moderada: "Modérée", Baja: "Faible" },
      noBridge: "Domaine unique"
    },
    de: {
      secData: "1. Daten (0 Bytes hochgeladen)",
      uploadBtn: "Excel / CSV / SPSS (.sav) öffnen",
      demoLbl: "Beispieldatensatz",
      demo1: "Klinisch: PHQ-9 + GAD-7 + Burnout CBI-19 (N = 260)",
      demo2: "Arbeitspsychologie: Belastung + Kontrolle + Burnout (N = 220)",
      demo3: "Big Five × Wohlbefinden (Schutzfaktoren, N = 240)",
      secModel: "2. Netzwerkmodell (GGM)",
      corrLbl: "Korrelation",
      corrSpearman: "Spearman (empfohlen für Likert)",
      corrPearson: "Pearson (metrisch)",
      estLbl: "Schätzer",
      estEbic: "EBICglasso (regularisiert)",
      estPartial: "Direkte Partialkorrelationen",
      gammaLbl: "EBIC-Parameter (γ)",
      secVars: "3. Knoten und Domänen",
      varsHint: "Numerische Variablen wählen und Domänen-Tags bearbeiten:",
      btnRun: "Netzwerk und Brücken berechnen",
      kpiBridge: "Brückensymptom #1",
      kpiHub: "Zentralster Knoten",
      kpiR2: "Mittlere Vorhersagbarkeit (R̄²)",
      kpiVuln: "Globale Vulnerabilität",
      tabNet: "Netzwerk & Intervention",
      tabCent: "Zentralität & Brücken",
      tabEdges: "Kanten & Domänen",
      tabCode: "R / Python & APA 7",
      simTitle: "Interventionssimulator (−1 SD auf einem Knoten)",
      simPick: "Knoten im Graphen anklicken oder auswählen:",
      simNone: "Keine aktive Simulation (Übersicht)",
      simImpact: "Ausbreitende Entlastung",
      simCross: "Domänenübergreifend",
      simShare: "Direkter Knotenanteil",
      simAffected: "Am stärksten beeinflusste Knoten (2 Schritte gedämpft):",
      dlPng: "PNG",
      dlSvg: "SVG",
      dlDocx: "Word APA 7 (.docx)",
      dlZip: "600-DPI-Kit (.zip)",
      copyBtn: "Kopieren",
      copied: "✓ Kopiert",
      colNode: "Knoten (Symptom / Item)",
      colComm: "Domäne",
      colStr: "Stärke",
      colEi: "Erw. Einfluss",
      colBStr: "Brückenstärke",
      colR2: "R²",
      colRole: "Rolle",
      colPair: "Verbindung",
      colW: "Partialgewicht (w)",
      colType: "Typ",
      bridgeTag: "Brücke",
      hubTag: "Zentral",
      intraTag: "Intern",
      legPos: "+ Positiv",
      legNeg: "− Schützend",
      edgesWord: "Kanten",
      ringNote: "Außenring = R² (Bernstein = Brückenknoten)",
      p1Title: "Knotenstärke (Strength)",
      p2Title: "Brückenstärke (Bridge)",
      centFoot: "Sortiert nach Bridge Strength (Jones et al., 2021) · Bernstein = wichtigste Brückenknoten",
      caveat: "Methodenhinweis: ungerichtetes querschnittliches Gaußsches Graphisches Modell (EBICglasso). Zeigt bedingte Zusammenhänge und Brückenknoten, keine bewiesene Kausalität.",
      apaHead: "APA-7-Ergebnisabsatz für Manuskripte",
      rHead: "Reproduzierbares R-Skript (qgraph + bootnet + networktools)",
      pyHead: "Reproduzierbares Python-Skript (bivec-psychometrics v1.2.0)",
      piiWarn: "Mögliche identifizierende Spalten erkannt:",
      piiDrop: "PII mit 1 Klick entfernen",
      vulnMap: { Alta: "Hoch (dichtes Netz)", Moderada: "Mittel", Baja: "Niedrig" },
      noBridge: "Eine Domäne"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function guessCommunity(colName) {
    const parts = String(colName || "").trim().replace(/[-\s]+/g, "_").split("_");
    return parts.length >= 2 && parts[0].length >= 2 ? parts[0].toUpperCase().slice(0, 8) : "DOM1";
  }

  function buildApaParagraph(res, lang) {
    const s = res.summary;
    const hub = res.top_central_symptoms[0];
    const br = res.top_bridge_symptoms[0];
    const r2Pct = (s.mean_predictability_r2 * 100).toFixed(1);
    const densPct = (s.density * 100).toFixed(1);
    if (lang === "en") {
      return `A cross-sectional Gaussian Graphical Model (GGM) was estimated using ${s.estimator === "ebic_glasso" ? `EBICglasso (γ = ${s.gamma}, optimal λ = ${s.optimal_lambda})` : "unregularized partial correlations"} over ${s.corr_method} correlations (N = ${s.n_complete}, ${s.n_nodes} nodes). The resulting network retained ${s.n_edges} of ${s.max_possible_edges} possible edges (density = ${densPct}%, global strength = ${s.global_strength.toFixed(2)}, ${s.positive_edges} positive and ${s.negative_edges} negative), with mean node predictability R² = ${r2Pct}%. The most central node by Strength was ${hub ? `${hub.label} (Strength = ${hub.strength.toFixed(2)}, R² = ${(hub.predictability_r2 * 100).toFixed(1)}%)` : "—"}. ${br ? `Across domains, the primary bridge node was ${br.label} (${br.community}, Bridge Strength = ${br.bridge_strength.toFixed(2)}).` : ""}`;
    }
    if (lang === "pt") {
      return `Estimou-se um modelo gráfico gaussiano (GGM) transversal com ${s.estimator === "ebic_glasso" ? `EBICglasso (γ = ${s.gamma}, λ ótimo = ${s.optimal_lambda})` : "correlações parciais diretas"} sobre a matriz de correlações ${s.corr_method} (N = ${s.n_complete}, ${s.n_nodes} nós). A rede manteve ${s.n_edges} de ${s.max_possible_edges} arestas possíveis (densidade = ${densPct}%, força global = ${s.global_strength.toFixed(2)}, ${s.positive_edges} positivas e ${s.negative_edges} negativas), com previsibilidade média R² = ${r2Pct}%. O nó mais central por força foi ${hub ? `${hub.label} (Força = ${hub.strength.toFixed(2)}, R² = ${(hub.predictability_r2 * 100).toFixed(1)}%)` : "—"}. ${br ? `Entre domínios, o principal sintoma ponte foi ${br.label} (${br.community}, Bridge Strength = ${br.bridge_strength.toFixed(2)}).` : ""}`;
    }
    if (lang === "fr") {
      return `Un modèle graphique gaussien (GGM) transversal a été estimé par ${s.estimator === "ebic_glasso" ? `EBICglasso (γ = ${s.gamma}, λ optimal = ${s.optimal_lambda})` : "corrélations partielles directes"} à partir de la matrice de corrélations ${s.corr_method} (N = ${s.n_complete}, ${s.n_nodes} nœuds). Le réseau a conservé ${s.n_edges} des ${s.max_possible_edges} arêtes possibles (densité = ${densPct} %, force globale = ${s.global_strength.toFixed(2)}, ${s.positive_edges} positives et ${s.negative_edges} négatives), avec une prédictibilité moyenne R² = ${r2Pct} %. Le nœud le plus central selon la force est ${hub ? `${hub.label} (Force = ${hub.strength.toFixed(2)}, R² = ${(hub.predictability_r2 * 100).toFixed(1)} %)` : "—"}. ${br ? `Entre les domaines, le principal symptôme pont est ${br.label} (${br.community}, Bridge Strength = ${br.bridge_strength.toFixed(2)}).` : ""}`;
    }
    return `Se estimó un modelo gráfico gaussiano (GGM) transversal mediante ${s.estimator === "ebic_glasso" ? `EBICglasso (γ = ${s.gamma}, λ óptimo = ${s.optimal_lambda})` : "correlaciones parciales directas"} sobre matriz de ${s.corr_method} (N = ${s.n_complete}, ${s.n_nodes} nodos). La red retuvo ${s.n_edges} de ${s.max_possible_edges} aristas posibles (densidad = ${densPct} %, fuerza global = ${s.global_strength.toFixed(2)}, ${s.positive_edges} positivas y ${s.negative_edges} negativas), con una predictibilidad media R² = ${r2Pct} %. El nodo más central por fuerza fue ${hub ? `${hub.label} (Fuerza = ${hub.strength.toFixed(2)}, R² = ${(hub.predictability_r2 * 100).toFixed(1)} %)` : "—"}. ${br ? `Entre dominios, el principal síntoma puente fue ${br.label} (${br.community}, Bridge Strength = ${br.bridge_strength.toFixed(2)}).` : ""}`;
  }

  function buildRScript(res) {
    const vars = res.nodes.map(n => `"${n.label}"`).join(", ");
    const comms = res.nodes.map(n => `"${n.community}"`).join(", ");
    return `# Reproducible Psychometric Network Analysis (BIVEC Studio -> R)
library(qgraph)
library(bootnet)
library(networktools)

# df <- read.csv("my_clean_matrix.csv")
vars <- c(${vars})
communities <- c(${comms})
mat <- na.omit(df[, vars])

net <- estimateNetwork(
  mat,
  default = "EBICglasso",
  corMethod = "${res.summary.corr_method === "spearman" ? "cor" : "cor"}",
  corArgs = list(method = "${res.summary.corr_method}"),
  tuning = ${res.summary.gamma}
)
plot(net, groups = communities, layout = "spring")
centralityTable(net)
bridge(net$graph, communities = communities)`;
  }

  function buildPyScript(res) {
    const vars = JSON.stringify(res.nodes.map(n => n.label));
    const comms = JSON.stringify(res.nodes.map(n => n.community));
    return `# Reproducible Psychometric Network Analysis (bivec-psychometrics v1.2.0 · MIT)
# pip install bivec-psychometrics
from bivec_psychometrics import analyze_psychometric_network

labels = ${vars}
communities = ${comms}
# rows = [[...], ...]  # Numeric matrix N x ${res.nodes.length}, no personal data

res = analyze_psychometric_network(
    rows=rows,
    labels=labels,
    communities=communities,
    corr_method="${res.summary.corr_method}",
    estimator="${res.summary.estimator}",
    gamma=${res.summary.gamma},
)
print("Top Bridge:", res["top_bridge_symptoms"][0]["label"] if res["top_bridge_symptoms"] else None)
print("Global R2:", res["summary"]["mean_predictability_r2"])`;
  }

  function mount() {
    const root = document.getElementById("bivecStudioRoot");
    if (!root || root.dataset.module !== "psychometric_network") return;
    if (!global.BivecStudioNet || !global.BivecStudioNetCharts) return;

    const lang = I18N[root.dataset.lang] ? root.dataset.lang : "es";
    const T = I18N[lang];
    const NET = global.BivecStudioNet;
    const CHARTS = global.BivecStudioNetCharts;

    const state = {
      demoKey: "clinical_phq_gad_cbi",
      sourceName: "Demo",
      isDemo: true,
      rawColumns: [],
      rawRows: [], // array of objects { col: val }
      selectedVars: [],
      commMap: {},
      corrMethod: "spearman",
      estimator: "ebic_glasso",
      gamma: 0.5,
      activeTab: "net",
      activeNodeIdx: -1,
      piiFindings: [],
      result: null
    };

    function loadDemo(key) {
      const demo = NET.buildDemoDataset(key, lang);
      state.demoKey = key;
      state.sourceName = key;
      state.isDemo = true;
      state.rawColumns = demo.labels.slice();
      state.rawRows = demo.rows.map(r => {
        const obj = {};
        demo.labels.forEach((lbl, idx) => { obj[lbl] = r[idx]; });
        return obj;
      });
      state.selectedVars = demo.labels.slice();
      state.commMap = {};
      demo.labels.forEach((lbl, idx) => { state.commMap[lbl] = demo.communities[idx]; });
      state.piiFindings = [];
      state.activeNodeIdx = -1;
      recompute();
    }

    function saveUserFileToSession(cols, rows, fileName) {
      try {
        if (typeof sessionStorage === "undefined") return;
        const grid = rows.slice(0, 3000).map(r => cols.map(c => (r[c] == null ? "" : r[c])));
        const raw = JSON.stringify({ fileName, columns: cols, grid, meta: { fileName, source: "psychometric_network" } });
        if (raw.length <= 4200000) sessionStorage.setItem("bivec:studio_user_file", raw);
        else sessionStorage.removeItem("bivec:studio_user_file");
      } catch {}
    }

    function applyTabularData(cols, rows, sourceName, skipPii) {
      const numCols = cols.filter(c => {
        let ok = 0, tot = 0;
        for (let i = 0; i < Math.min(rows.length, 250); i++) {
          const v = rows[i][c];
          if (v === null || v === undefined || v === "") continue;
          tot++;
          const num = typeof v === "number" ? v : Number(String(v).replace(",", "."));
          if (Number.isFinite(num)) ok++;
        }
        return tot >= 10 && ok / tot >= 0.7;
      });
      if (numCols.length < 3) return false;
      state.sourceName = sourceName || "User_Dataset";
      state.isDemo = false;
      state.rawColumns = numCols;
      state.rawRows = rows;
      state.selectedVars = numCols.slice(0, 20);
      state.commMap = {};
      numCols.forEach(c => { state.commMap[c] = guessCommunity(c); });
      state.activeNodeIdx = -1;
      if (skipPii) {
        state.piiFindings = [];
        recompute();
        return true;
      }
      ensurePiiGuard(guard => {
        if (guard && typeof guard.scanTable === "function") {
          const sampleRows = rows.slice(0, 120).map(r => cols.map(c => r[c]));
          const scan = guard.scanTable(cols, sampleRows);
          state.piiFindings = (scan && scan.findings) ? scan.findings : [];
        } else {
          state.piiFindings = [];
        }
        recompute();
      });
      return true;
    }

    function tryRestoreSessionFile() {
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
        const fname = (parsed.meta && parsed.meta.fileName) || parsed.fileName || "Studio_File";
        return applyTabularData(parsed.columns, rows, fname, false);
      } catch {
        return false;
      }
    }

    function recompute() {
      const vars = state.selectedVars.filter(v => state.rawColumns.includes(v));
      if (vars.length < 3) {
        state.result = null;
        render();
        return;
      }
      const rows = state.rawRows.map(obj => vars.map(v => {
        const raw = obj[v];
        if (raw === null || raw === undefined || raw === "") return null;
        const num = typeof raw === "number" ? raw : Number(String(raw).replace(",", "."));
        return Number.isFinite(num) ? num : null;
      }));
      const comms = vars.map(v => state.commMap[v] || guessCommunity(v));
      try {
        state.result = NET.analyzePsychometricNetwork({
          rows,
          labels: vars,
          communities: comms,
          corrMethod: state.corrMethod,
          estimator: state.estimator,
          gamma: state.gamma
        });
        if (state.activeNodeIdx >= vars.length) state.activeNodeIdx = -1;
        state.error = null;
      } catch (err) {
        state.result = null;
        state.error = err.message || String(err);
      }
      render();
    }

    function ensurePiiGuard(cb) {
      if (global.BivecPiiGuard) { cb(global.BivecPiiGuard); return; }
      const s = document.createElement("script");
      s.src = "/shared/bivec-pii-guard.js?v=20261231v467";
      s.onload = () => cb(global.BivecPiiGuard);
      s.onerror = () => cb(null);
      document.head.appendChild(s);
    }

    async function handleFileUpload(file) {
      if (!file || !global.BivecStudioIO) return;
      try {
        const parsed = await global.BivecStudioIO.parseAnyFile(file);
        if (!parsed || !parsed.columns || !parsed.rows || !parsed.rows.length) return;
        const cols = parsed.columns.map(c => (typeof c === "string" ? c : c.name));
        saveUserFileToSession(cols, parsed.rows, file.name);
        const ok = applyTabularData(cols, parsed.rows, file.name, false);
        if (!ok) {
          state.error = ({ es: "Se necesitan al menos 3 columnas numéricas (con >=10 filas válidas) para estimar una red.", en: "At least 3 numeric columns (>=10 valid rows) are required to estimate a network.", pt: "São necessárias pelo menos 3 colunas numéricas (>=10 linhas válidas) para estimar a rede.", fr: "Au moins 3 colonnes numériques (>=10 lignes valides) sont requises pour estimer le réseau.", de: "Mindestens 3 numerische Spalten (>=10 gültige Zeilen) sind für das Netzwerk erforderlich." })[lang];
          render();
        }
      } catch (err) {
        state.error = err.message || String(err);
        render();
      }
    }

    function currentSvgMarkup() {
      if (!state.result) return "";
      const uiLabels = {
        legPos: T.legPos, legNeg: T.legNeg, edgesWord: T.edgesWord, ringNote: T.ringNote,
        svgTitle: { en: "Psychometric network (EBICglasso)", pt: "Rede psicométrica (EBICglasso)", fr: "Réseau psychométrique (EBICglasso)" }[lang], centSvgTitle: { en: "Centrality and bridge symptoms", pt: "Centralidade e sintomas ponte", fr: "Centralité et symptômes ponts" }[lang],
        p1Title: T.p1Title, p2Title: T.p2Title, centFoot: T.centFoot
      };
      return state.activeTab === "cent"
        ? CHARTS.renderCentralitySvg(state.result, { uiLabels })
        : CHARTS.renderNetworkSvg(state.result, { activeNodeIdx: state.activeNodeIdx, uiLabels });
    }

    // El exportador necesita el dibujo con sus medidas, no solo el texto del SVG.
    function currentSvgInfo() {
      const svg = currentSvgMarkup(), m = /<svg[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"/.exec(svg);
      const w = m ? Number(m[1]) : 760, h = m ? Number(m[2]) : 560;
      return { svg, widthPx: w, heightPx: h, widthMm: 183, heightMm: Math.round(183 * h / w) };
    }

    const TABLE_1 = { es: "Tabla 1", pt: "Tabela 1", fr: "Tableau 1", de: "Tabelle 1", en: "Table 1" };

    async function doExport(kind) {
      if (!state.result || !global.BivecStudioExport) return;
      const svg = currentSvgInfo();
      const base = { en: "BIVEC_Psychometric_Network", pt: "BIVEC_Rede_Psicometrica", fr: "BIVEC_Reseau_Psychometrique" }[lang] || "BIVEC_Red_Psicometrica";
      if (kind === "png") {
        await global.BivecStudioExport.downloadFreePng(svg, base + ".png");
        return;
      }
      if (kind === "svg") {
        const ok = global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
          ? await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass") : { unlocked: false };
        if (!(ok === true || (ok && ok.unlocked))) return doExport("zip");
        global.BivecStudioExport.downloadFreeSvg(svg, base + ".svg", { module: "psychometric_network", gamma: state.gamma, corr: state.corrMethod });
        return;
      }
      const headers = [T.colNode, T.colComm, T.colStr, T.colEi, T.colBStr, T.colR2];
      const tableRows = state.result.nodes.map(n => [
        n.label, n.community, n.strength.toFixed(3), n.expected_influence.toFixed(3), n.bridge_strength.toFixed(3), (n.predictability_r2 * 100).toFixed(1) + "%"
      ]);
      const apa = buildApaParagraph(state.result, lang);
      if (kind === "docx") {
        const ok = global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
          ? await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass") : { unlocked: false };
        if (!(ok === true || (ok && ok.unlocked))) return doExport("zip");
        const bytes = global.BivecStudioExport.buildManuscriptDocxBytes({
          title: { en: "Psychometric network analysis (EBICglasso)", pt: "Psicometria de redes (EBICglasso)", fr: "Psychométrie de réseaux (EBICglasso)" }[lang] || "Psicometría de redes (EBICglasso)",
          subtitle: `N = ${state.result.summary.n_complete} · ${state.result.summary.n_nodes} · ${state.result.summary.n_edges} ${T.edgesWord}`,
          headers,
          rows: tableRows,
          methodsText: apa,
          lang,
          toolSlug: "psicometria-redes",
          tableNumber: TABLE_1[lang] || "Table 1",
          note: T.caveat
        });
        const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
        global.BivecStudioExport.triggerDownload(blob, base + "_APA7.docx");
        return;
      }
      if (kind === "zip") {
        await global.BivecStudioExport.exportAntiReviewerZip({
          moduleId: "psychometric_network",
          baseName: base,
          bundleTitle: "BIVEC Studio — Psychometric Network Analysis (EBICglasso)",
          outLang: lang,
          svgInfo: svg,
          datasetRows: state.result.summary.n_complete,
          tableNumber: TABLE_1[lang] || "Table 1",
          tableTitle: `EBICglasso · N = ${state.result.summary.n_complete}`,
          tableHeaders: headers,
          tableRows,
          tableNote: T.caveat,
          methodsText: apa,
          rScript: buildRScript(state.result),
          pyScript: buildPyScript(state.result)
        });
      }
    }

    function render() {
      const res = state.result;
      const topBr = res && res.top_bridge_symptoms[0];
      const topHub = res && res.top_central_symptoms[0];
      const vulnTxt = res ? (T.vulnMap[res.summary.vulnerability_level] || res.summary.vulnerability_level) : "—";

      const piiHtml = state.piiFindings.length
        ? `<div class="st-net-pii-banner"><span><strong>${esc(T.piiWarn)}</strong> ${esc(state.piiFindings.map(f => f.column).join(", "))}</span><button type="button" id="netPiiDropBtn" class="st-net-btn-sm">${esc(T.piiDrop)}</button></div>`
        : "";

      const varsHtml = state.rawColumns.map((col, idx) => {
        const checked = state.selectedVars.includes(col) ? "checked" : "";
        const cVal = state.commMap[col] || guessCommunity(col);
        return `<div class="st-net-var-row">
          <input type="checkbox" id="netVar_${idx}" data-var="${esc(col)}" ${checked} />
          <label for="netVar_${idx}" title="${esc(col)}">${esc(col)}</label>
          <input type="text" class="st-net-comm-inp" data-comm-var="${esc(col)}" value="${esc(cVal)}" aria-label="${esc(T.colComm)} ${esc(col)}" />
        </div>`;
      }).join("");

      let tabBody = "";
      if (state.error) {
        tabBody = `<div class="st-net-note" style="border-color:#FCA5A5;background:#FEF2F2;color:#991B1B;">${esc(state.error)}</div>`;
      } else if (res) {
        if (state.activeTab === "net") {
          const svgNet = CHARTS.renderNetworkSvg(res, {
            activeNodeIdx: state.activeNodeIdx,
            uiLabels: { legPos: T.legPos, legNeg: T.legNeg, edgesWord: T.edgesWord, ringNote: T.ringNote, svgTitle: T.svgTitle }
          });
          const simOpts = `<option value="-1">${esc(T.simNone)}</option>` +
            res.nodes.map(n => `<option value="${n.index}" ${state.activeNodeIdx === n.index ? "selected" : ""}>${n.index + 1}. ${esc(n.label)} [${esc(n.community)}]${n.is_top_bridge ? " · " + T.bridgeTag : ""}</option>`).join("");
          let simDetail = "";
          if (state.activeNodeIdx >= 0 && res.intervention_simulation[state.activeNodeIdx]) {
            const sim = res.intervention_simulation[state.activeNodeIdx];
            const chips = sim.top_affected_nodes.map(a =>
              `<span class="st-net-chip ${a.delta_sd < 0 ? "is-relief" : "is-warn"}">${esc(a.node)} [${esc(a.community)}]: ${a.delta_sd > 0 ? "+" : ""}${a.delta_sd.toFixed(2)} SD</span>`
            ).join("");
            simDetail = `<div class="st-net-sim-chips">
              <span class="st-net-chip is-relief">${esc(T.simImpact)}: −${sim.total_downstream_relief_sd.toFixed(2)} SD</span>
              <span class="st-net-chip is-relief">${esc(T.simCross)}: −${sim.cross_community_relief_sd.toFixed(2)} SD</span>
              <span class="st-net-chip">${esc(T.simShare)}: ${(sim.direct_global_strength_share * 100).toFixed(1)} %</span>
            </div>
            <p style="margin:.6rem 0 .25rem;font-size:0.8125rem;font-weight:600;color:#334155;">${esc(T.simAffected)}</p>
            <div class="st-net-sim-chips">${chips || '<span class="st-net-chip">—</span>'}</div>`;
          }
          tabBody = `
            <div class="st-net-svg-box" id="netSvgContainer" tabindex="0" role="group" aria-label="${esc({ en: "Interactive network graph", pt: "Grafo interativo da rede", fr: "Graphe interactif du réseau" }[lang] || "Grafo interactivo de la red")}">${svgNet}</div>
            <div class="st-net-sim">
              <div class="st-net-sim-hd">
                <strong>${esc(T.simTitle)}</strong>
                <select id="netSimSelect" class="st-net-sel" style="max-width:320px;" aria-label="${esc(T.simPick)}">${simOpts}</select>
              </div>
              <p style="margin:0;font-size:0.8125rem;color:#475569;">${esc(T.simPick)}</p>
              ${simDetail}
            </div>`;
        } else if (state.activeTab === "cent") {
          const svgCent = CHARTS.renderCentralitySvg(res, {
            uiLabels: { svgTitle: { en: "Psychometric network (EBICglasso)", pt: "Rede psicométrica (EBICglasso)", fr: "Réseau psychométrique (EBICglasso)" }[lang], centSvgTitle: { en: "Centrality and bridge symptoms", pt: "Centralidade e sintomas ponte", fr: "Centralité et symptômes ponts" }[lang],
        p1Title: T.p1Title, p2Title: T.p2Title, centFoot: T.centFoot }
          });
          const sortedNodes = res.nodes.slice().sort((a, b) => (b.bridge_strength - a.bridge_strength) || (b.strength - a.strength));
          const rowsHtml = sortedNodes.map(n => `<tr>
            <td><strong>${esc(n.label)}</strong></td>
            <td>${esc(n.community)}</td>
            <td>${n.strength.toFixed(3)}</td>
            <td>${n.expected_influence.toFixed(3)}</td>
            <td><strong>${n.bridge_strength.toFixed(3)}</strong></td>
            <td>${(n.predictability_r2 * 100).toFixed(1)} %</td>
            <td>${n.is_top_bridge ? `<span class="st-net-badge bridge">${esc(T.bridgeTag)}</span> ` : ""}${n.is_top_hub ? `<span class="st-net-badge hub">${esc(T.hubTag)}</span>` : ""}</td>
          </tr>`).join("");
          tabBody = `
            <div class="st-net-svg-box" tabindex="0" role="group" aria-label="${esc(T.ariaCent)}">${svgCent}</div>
            <div class="st-net-tbl-wrap" style="margin-top:.9rem;" tabindex="0" role="group" aria-label="${esc(T.ariaTab)}">
              <table class="st-net-tbl">
                <thead><tr><th>${esc(T.colNode)}</th><th>${esc(T.colComm)}</th><th>${esc(T.colStr)}</th><th>${esc(T.colEi)}</th><th>${esc(T.colBStr)}</th><th>${esc(T.colR2)}</th><th>${esc(T.colRole)}</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>`;
        } else if (state.activeTab === "edges") {
          const edgeRows = res.edges.slice(0, 40).map(e => `<tr>
            <td><strong>${esc(e.source_label)}</strong> — <strong>${esc(e.target_label)}</strong></td>
            <td>${esc(e.community_source)} ↔ ${esc(e.community_target)}</td>
            <td style="font-weight:700;color:${e.sign === "positive" ? "#0F766E" : "#BE123C"};">${e.weight > 0 ? "+" : ""}${e.weight.toFixed(3)}</td>
            <td>${e.is_bridge ? `<span class="st-net-badge bridge">${esc(T.bridgeTag)}</span>` : esc(T.intraTag)}</td>
          </tr>`).join("");
          const commRows = res.communities.map(c => `<tr>
            <td><strong>${esc(c.community)}</strong></td>
            <td>${c.n_nodes}</td>
            <td>${(c.mean_predictability_r2 * 100).toFixed(1)} %</td>
            <td>${c.internal_strength.toFixed(3)}</td>
            <td><strong>${c.bridge_load.toFixed(3)}</strong></td>
          </tr>`).join("");
          tabBody = `
            <div class="st-net-tbl-wrap" tabindex="0" role="group" aria-label="${esc(T.ariaDom)}">
              <table class="st-net-tbl">
                <thead><tr><th>${esc(T.colComm)}</th><th>Nodos</th><th>R̄²</th><th>Fuerza interna</th><th>Carga puente</th></tr></thead>
                <tbody>${commRows}</tbody>
              </table>
            </div>
            <div class="st-net-tbl-wrap" style="margin-top:.9rem;" tabindex="0" role="group" aria-label="${esc(T.ariaAri)}">
              <table class="st-net-tbl">
                <thead><tr><th>${esc(T.colPair)}</th><th>${esc(T.colComm)}</th><th>${esc(T.colW)}</th><th>${esc(T.colType)}</th></tr></thead>
                <tbody>${edgeRows}</tbody>
              </table>
            </div>`;
        } else {
          const apa = buildApaParagraph(res, lang);
          const rCode = buildRScript(res);
          const pyCode = buildPyScript(res);
          tabBody = `
            <div style="display:flex;flex-direction:column;gap:1rem;">
              <div>
                <div class="st-net-bar"><strong>${esc(T.apaHead)}</strong><button type="button" class="st-net-btn-sm" data-copy-txt="apa">${esc(T.copyBtn)}</button></div>
                <div class="st-net-note" style="margin-top:0;color:#0F172A;">${esc(apa)}</div>
              </div>
              <div>
                <div class="st-net-bar"><strong>${esc(T.rHead)}</strong><button type="button" class="st-net-btn-sm" data-copy-txt="r">${esc(T.copyBtn)}</button></div>
                <pre class="st-net-code" tabindex="0"><code>${esc(rCode)}</code></pre>
              </div>
              <div>
                <div class="st-net-bar"><strong>${esc(T.pyHead)}</strong><button type="button" class="st-net-btn-sm" data-copy-txt="py">${esc(T.copyBtn)}</button></div>
                <pre class="st-net-code" tabindex="0"><code>${esc(pyCode)}</code></pre>
              </div>
            </div>`;
        }
      }

      const isCompact = typeof window !== "undefined" && window.innerWidth <= 1080;
      const cfgNetTitle = ({ es: "Configurar red y nodos", en: "Configure network & nodes", pt: "Configurar rede e nós", fr: "Configurer réseau et nœuds", de: "Netzwerk & Knoten einstellen" })[lang] || "Configurar red y nodos";
      const cfgNetBrief = res ? `${res.summary.n_nodes || state.selectedVars.length} · ${state.estimator === "ebic_glasso" ? "EBICglasso" : "Partial"}` : "EBICglasso";
      const advNetTitle = ({ es: "Ajustes avanzados (EBICglasso y γ)", en: "Advanced settings (EBICglasso & γ)", pt: "Configurações avançadas (EBICglasso e γ)", fr: "Paramètres avancés (EBICglasso et γ)", de: "Erweiterte Einstellungen (EBICglasso & γ)" })[lang] || "Advanced settings (EBICglasso & γ)";
      const demoNetL = {
        es: ["Estás viendo una red de ejemplo.", "Sube tu archivo Excel o SPSS (.sav) para estimar tu propia red.", "Subir mi archivo"],
        en: ["You are viewing a sample network.", "Upload your Excel or SPSS (.sav) file to estimate your own network.", "Upload my file"],
        pt: ["Você está vendo uma rede de exemplo.", "Envie seu Excel ou SPSS (.sav) para estimar sua própria rede.", "Enviar meu arquivo"],
        fr: ["Vous consultez un réseau d'exemple.", "Importez votre Excel ou SPSS (.sav) pour estimer votre propre réseau.", "Importer mon fichier"],
        de: ["Sie sehen ein Beispielnetzwerk.", "Laden Sie Ihre Excel- oder SPSS-Datei (.sav) für Ihr eigenes Netzwerk hoch.", "Meine Datei laden"]
      }[lang] || ["You are viewing a sample network.", "Upload your Excel or SPSS (.sav) file to estimate your own network.", "Upload my file"];
      const demoBannerHtml = state.isDemo
        ? `<div class="wb-demo-pill" role="status"><div><strong>${esc(demoNetL[0])}</strong></div><button type="button" id="netDemoUpBtn">${esc(demoNetL[2])}</button></div>`
        : "";
      let verdictNetHtml = "";
      if (res && (topBr || topHub)) {
        const vHead = topBr
          ? ({
              es: `Síntoma puente principal: "${topBr.label}" (conecta ${topBr.community} con otros dominios de la red).`,
              en: `Primary bridge node: "${topBr.label}" (links ${topBr.community} with other domains in the network).`,
              pt: `Sintoma ponte principal: "${topBr.label}" (conecta ${topBr.community} a outros domínios da rede).`,
              fr: `Symptôme pont principal : « ${topBr.label} » (relie ${topBr.community} aux autres domaines du réseau).`,
              de: `Zentraler Brückenknoten: "${topBr.label}" (verbindet ${topBr.community} mit anderen Domänen).`
            }[lang])
          : ({
              es: `Nodo más central de la red: "${topHub.label}" (explica el ${(topHub.predictability_r2 * 100).toFixed(0)} % de su varianza).`,
              en: `Most central node: "${topHub.label}" (predictability R² = ${(topHub.predictability_r2 * 100).toFixed(0)}%).`,
              pt: `Nó mais central da rede: "${topHub.label}" (previsibilidade R² = ${(topHub.predictability_r2 * 100).toFixed(0)}%).`,
              fr: `Nœud le plus central : « ${topHub.label} » (prédictibilité R² = ${(topHub.predictability_r2 * 100).toFixed(0)} %).`,
              de: `Zentralster Knoten: "${topHub.label}" (Vorhersagbarkeit R² = ${(topHub.predictability_r2 * 100).toFixed(0)} %).`
            }[lang]);
        const vSub = topHub
          ? ({
              es: `Eje más influyente: ${topHub.label} (R² = ${(topHub.predictability_r2 * 100).toFixed(0)} %) · Red con ${res.summary.n_edges} conexiones activas en N = ${res.summary.n_complete} casos.`,
              en: `Most influential hub: ${topHub.label} (R² = ${(topHub.predictability_r2 * 100).toFixed(0)}%) · ${res.summary.n_edges} active edges across N = ${res.summary.n_complete} complete cases.`,
              pt: `Eixo mais influente: ${topHub.label} (R² = ${(topHub.predictability_r2 * 100).toFixed(0)}%) · ${res.summary.n_edges} arestas ativas em N = ${res.summary.n_complete} casos.`,
              fr: `Nœud le plus influent : ${topHub.label} (R² = ${(topHub.predictability_r2 * 100).toFixed(0)} %) · ${res.summary.n_edges} liens actifs sur N = ${res.summary.n_complete} cas.`,
              de: `Einflussreichster Hub: ${topHub.label} (R² = ${(topHub.predictability_r2 * 100).toFixed(0)} %) · ${res.summary.n_edges} aktive Kanten (N = ${res.summary.n_complete}).`
            }[lang])
          : "";
        verdictNetHtml = `<div class="wb-verdict" role="status"><strong>${esc(vHead)}</strong><span>${esc(vSub)}</span></div>`;
      }
      root.innerHTML = `
        <div class="st-net-shell">
          <aside class="st-net-side" aria-label="${esc({ en: "Network analysis settings", pt: "Configuração da análise de rede", fr: "Réglages de l’analyse de réseau" }[lang] || "Configuración del análisis de red")}">
            <details id="netCtrlWrap" class="st-ctrl-wrap"${isCompact ? "" : " open"}>
              <summary class="st-ctrl-sum">
                <span>${esc(cfgNetTitle)}</span>
                <span class="st-ctrl-brief">${esc(cfgNetBrief)}</span>
              </summary>
              <div style="display:flex;flex-direction:column;gap:.82rem;">
                <div>
                  <h2 class="st-net-sec-h">${esc(T.secData)}</h2>
                  <label class="st-net-upload">
                    <input type="file" id="netFileInput" accept=".xlsx,.xls,.csv,.tsv,.sav,.zsav" hidden />
                    <span>${esc(T.uploadBtn)}</span>
                  </label>
                  <div class="st-net-field" style="margin-top:.65rem;">
                    <label for="netDemoSel">${esc(T.demoLbl)}</label>
                    <select id="netDemoSel" class="st-net-sel">
                      <option value="clinical_phq_gad_cbi" ${state.demoKey === "clinical_phq_gad_cbi" ? "selected" : ""}>${esc(T.demo1)}</option>
                      <option value="sst_psychosocial" ${state.demoKey === "sst_psychosocial" ? "selected" : ""}>${esc(T.demo2)}</option>
                      <option value="bigfive_wellbeing" ${state.demoKey === "bigfive_wellbeing" ? "selected" : ""}>${esc(T.demo3)}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <h2 class="st-net-sec-h">${esc(T.secModel)}</h2>
                  <div class="st-net-field">
                    <label for="netCorrSel">${esc(T.corrLbl)}</label>
                    <select id="netCorrSel" class="st-net-sel">
                      <option value="spearman" ${state.corrMethod === "spearman" ? "selected" : ""}>${esc(T.corrSpearman)}</option>
                      <option value="pearson" ${state.corrMethod === "pearson" ? "selected" : ""}>${esc(T.corrPearson)}</option>
                    </select>
                  </div>
                  <details class="wb-adv-fold" id="netAdvFold" style="margin-top:.6rem;">
                    <summary>${esc(advNetTitle)}</summary>
                    <div class="wb-adv-fold-body">
                      <div class="st-net-field">
                        <label for="netEstSel">${esc(T.estLbl)}</label>
                        <select id="netEstSel" class="st-net-sel">
                          <option value="ebic_glasso" ${state.estimator === "ebic_glasso" ? "selected" : ""}>${esc(T.estEbic)}</option>
                          <option value="partial_corr" ${state.estimator === "partial_corr" ? "selected" : ""}>${esc(T.estPartial)}</option>
                        </select>
                      </div>
                      <div class="st-net-field" style="margin-top:.55rem;">
                        <label for="netGammaSel">${esc(T.gammaLbl)}: <strong>${state.gamma.toFixed(2)}</strong></label>
                        <select id="netGammaSel" class="st-net-sel">
                          <option value="0" ${state.gamma === 0 ? "selected" : ""}>0.00 (${{ en: "more edges / exploratory", pt: "mais arestas / exploratório", fr: "plus d’arêtes / exploratoire" }[lang] || "más aristas / exploratorio"})</option>
                          <option value="0.25" ${state.gamma === 0.25 ? "selected" : ""}>0.25 (${{ en: "balanced", pt: "equilibrado", fr: "équilibré" }[lang] || "equilibrado"})</option>
                          <option value="0.5" ${state.gamma === 0.5 ? "selected" : ""}>0.50 (${{ en: "conservative standard", pt: "padrão conservador", fr: "standard prudent" }[lang] || "estándar conservador"})</option>
                        </select>
                      </div>
                    </div>
                  </details>
                </div>

                <div>
                  <h2 class="st-net-sec-h">${esc(T.secVars)}</h2>
                  <p style="margin:0 0 .45rem;font-size:0.8125rem;color:#475569;">${esc(T.varsHint)}</p>
                  <div class="st-net-vars-box">${varsHtml}</div>
                </div>

                <button type="button" id="netRunBtn" class="st-net-run">${esc(T.btnRun)}</button>
              </div>
            </details>
          </aside>

          <div class="st-net-main">
            ${demoBannerHtml}
            ${piiHtml}
            ${verdictNetHtml}
            <div class="st-net-kpis">
              <div class="st-net-kpi is-bridge">
                <span class="st-net-kpi-lbl">${esc(T.kpiBridge)}</span>
                <span class="st-net-kpi-val">${topBr ? esc(topBr.label) : esc(T.noBridge)}</span>
                <span class="st-net-kpi-sub">${topBr ? `Bridge&nbsp;=&nbsp;${topBr.bridge_strength.toFixed(2)} · ${esc(topBr.community)}` : "—"}</span>
              </div>
              <div class="st-net-kpi">
                <span class="st-net-kpi-lbl">${esc(T.kpiHub)}</span>
                <span class="st-net-kpi-val">${topHub ? esc(topHub.label) : "—"}</span>
                <span class="st-net-kpi-sub">${topHub ? `Strength&nbsp;=&nbsp;${topHub.strength.toFixed(2)} · R²&nbsp;=&nbsp;${(topHub.predictability_r2 * 100).toFixed(0)}&nbsp;%` : "—"}</span>
              </div>
              <div class="st-net-kpi is-teal">
                <span class="st-net-kpi-lbl">${esc(T.kpiR2)}</span>
                <span class="st-net-kpi-val">${res ? (res.summary.mean_predictability_r2 * 100).toFixed(1) + "&nbsp;%" : "—"}</span>
                <span class="st-net-kpi-sub">${res ? `N&nbsp;=&nbsp;${res.summary.n_complete} · ${res.summary.n_edges}&nbsp;${esc(T.edgesWord)}` : "—"}</span>
              </div>
              <div class="st-net-kpi">
                <span class="st-net-kpi-lbl">${esc(T.kpiVuln)}</span>
                <span class="st-net-kpi-val">${esc(vulnTxt)}</span>
                <span class="st-net-kpi-sub">${res ? `S&nbsp;=&nbsp;${res.summary.global_strength.toFixed(2)} · Dens.&nbsp;${(res.summary.density * 100).toFixed(0)}&nbsp;%` : "—"}</span>
              </div>
            </div>

            <div class="st-net-card">
              <div class="st-net-bar">
                <div class="st-net-tabs" role="tablist" style="border:none;padding:0;margin:0;">
                  <button type="button" role="tab" aria-selected="${state.activeTab === "net"}" class="st-net-tab ${state.activeTab === "net" ? "active" : ""}" data-tab="net">${esc(T.tabNet)}</button>
                  <button type="button" role="tab" aria-selected="${state.activeTab === "cent"}" class="st-net-tab ${state.activeTab === "cent" ? "active" : ""}" data-tab="cent">${esc(T.tabCent)}</button>
                  <button type="button" role="tab" aria-selected="${state.activeTab === "edges"}" class="st-net-tab ${state.activeTab === "edges" ? "active" : ""}" data-tab="edges">${esc(T.tabEdges)}</button>
                  <button type="button" role="tab" aria-selected="${state.activeTab === "code"}" class="st-net-tab ${state.activeTab === "code" ? "active" : ""}" data-tab="code">${esc(T.tabCode)}</button>
                </div>
              </div>
              ${tabBody}
              <div class="st-net-note">${esc(T.caveat)}</div>
              ${res && window.BivecFinal ? window.BivecFinal.html({ ej: state.isDemo, pri: { a: 'data-exp="png"', x: { en: "Download preview (PNG 150 DPI)", pt: "Baixar prévia (PNG 150 DPI)", fr: "Télécharger l'aperçu (PNG 150 DPI)" }[lang] || "Descargar vista previa (PNG 150 DPI)", k: "png" }, ops: [{ a: 'data-exp="docx"', x: T.dlDocx, k: "wordPro" }, { a: 'data-exp="svg"', x: T.dlSvg, k: "svg" }], kit: { a: 'data-exp="zip"' } }) : ""}
            </div>
          </div>
        </div>`;

      bindEvents();
    }

    function bindEvents() {
      const fInp = document.getElementById("netFileInput");
      if (fInp) fInp.addEventListener("change", e => { if (e.target.files[0]) handleFileUpload(e.target.files[0]); });

      const dUpBtn = document.getElementById("netDemoUpBtn");
      if (dUpBtn) dUpBtn.addEventListener("click", () => { if (fInp) fInp.click(); });

      const dSel = document.getElementById("netDemoSel");
      if (dSel) dSel.addEventListener("change", e => loadDemo(e.target.value));

      const cSel = document.getElementById("netCorrSel");
      if (cSel) cSel.addEventListener("change", e => { state.corrMethod = e.target.value; recompute(); });

      const eSel = document.getElementById("netEstSel");
      if (eSel) eSel.addEventListener("change", e => { state.estimator = e.target.value; recompute(); });

      const gSel = document.getElementById("netGammaSel");
      if (gSel) gSel.addEventListener("change", e => { state.gamma = Number(e.target.value); recompute(); });

      const rBtn = document.getElementById("netRunBtn");
      if (rBtn) rBtn.addEventListener("click", () => recompute());

      root.querySelectorAll('input[type="checkbox"][data-var]').forEach(cb => {
        cb.addEventListener("change", () => {
          const v = cb.dataset.var;
          if (cb.checked) { if (!state.selectedVars.includes(v)) state.selectedVars.push(v); }
          else state.selectedVars = state.selectedVars.filter(x => x !== v);
        });
      });
      root.querySelectorAll('input[data-comm-var]').forEach(inp => {
        inp.addEventListener("change", () => {
          state.commMap[inp.dataset.commVar] = inp.value.trim() || "DOM1";
        });
      });

      root.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", () => { state.activeTab = btn.dataset.tab; render(); });
      });

      const simSel = document.getElementById("netSimSelect");
      if (simSel) simSel.addEventListener("change", e => { state.activeNodeIdx = Number(e.target.value); render(); });

      root.querySelectorAll(".st-net-node").forEach(g => {
        const activate = () => {
          const idx = Number(g.dataset.nodeIdx);
          state.activeNodeIdx = state.activeNodeIdx === idx ? -1 : idx;
          render();
        };
        g.addEventListener("click", activate);
        g.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activate(); } });
      });

      root.querySelectorAll("[data-exp]").forEach(btn => {
        btn.addEventListener("click", async () => {
          btn.disabled = true;
          try { await doExport(btn.dataset.exp); }
          catch (e) {
            console.error("export", btn.dataset.exp, e);
            const t = btn.textContent;
            btn.textContent = { es: "No se pudo. Reintenta", pt: "Não foi possível. Tente de novo", en: "Failed. Try again", fr: "Échec. Réessayez", de: "Fehler. Erneut versuchen" }[lang] || "Failed. Try again";
            setTimeout(() => { btn.textContent = t; }, 3000);
          } finally { btn.disabled = false; }
        });
      });

      root.querySelectorAll("[data-copy-txt]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (!state.result) return;
          const kind = btn.dataset.copyTxt;
          const txt = kind === "apa" ? buildApaParagraph(state.result, lang) : kind === "r" ? buildRScript(state.result) : buildPyScript(state.result);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => {
              const prev = btn.textContent;
              btn.textContent = T.copied;
              setTimeout(() => { btn.textContent = prev; }, 1600);
            });
          }
        });
      });

      const piiBtn = document.getElementById("netPiiDropBtn");
      if (piiBtn) {
        piiBtn.addEventListener("click", () => {
          const dropSet = new Set(state.piiFindings.map(f => f.column));
          state.rawColumns = state.rawColumns.filter(c => !dropSet.has(c));
          state.selectedVars = state.selectedVars.filter(x => !dropSet.has(x));
          state.piiFindings = [];
          recompute();
        });
      }
    }

    if (!tryRestoreSessionFile()) {
      loadDemo("clinical_phq_gad_cbi");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})(typeof window !== "undefined" ? window : globalThis);

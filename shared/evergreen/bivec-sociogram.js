/* BIVEC Open Lab — 4-Language 0-PII Classroom Sociogram & HR/ONA Workbench (ES / EN / PT / FR)
 * Strictly sessionStorage-scoped (0-PII · GDPR / FERPA / LGPD / LOPDGDD · 0 bytes uploaded).
 * Mounts inside #bevRoot; uses BivecSociogramCore & BivecOoxmlKit.
 */
(function (global) {
  "use strict";

  var S = global.BivecSociogramCore;
  if (!S) return;

  var I18N = {
    es: {
      privBanner: "Privacidad 0-PII (LOPDGDD / RGPD): Ningún nombre de menores ni empleados sale de tu navegador. Los alias reales viven solo en la memoria RAM de esta pestaña y el botón «Seudonimizar» protege instantáneamente mapas, tablas y Word.",
      modeLbl: "Modo de análisis",
      mClass: "Aula / Escolar (Coie & Dodge · Moreno · Grupos)",
      mOna: "Empresa / RRHH ONA (Brandes · Silos E-I · Sobrecarga)",
      pseudoLbl: "Seudonimizar salidas (0-PII seguro para actas/dirección)",
      negLbl: "Mostrar flechas de rechazo",
      demoBtn: "Cargar aula/equipo ejemplo (N = 12)",
      paperBtn: "Ficha A4 imprimible 0-PII (gratis)",
      addBtn: "+ Añadir participante",
      importBtn: "Importar CSV / TSV local",
      runBtn: "Calcular Sociograma",
      tabMap: "1. Sociograma Diana y Mapa Z",
      tabStatus: "2. Coie-Dodge, Metapercepción e ISI",
      tabGroups: "3. Grupos Equilibrados (Optimizador)",
      tabOna: "4. HR / ONA: Puentes y Silos E-I",
      tabCode: "5. Script R (igraph) y Cita",
      kpiCoh: "Cohesión IC (Reciprocidad)",
      kpiRisk: "Alerta Exclusión / Acoso (ISI >= 70)",
      kpiSilo: "Índice Silo E-I (Krackhardt)",
      kpiCli: "Clima Neto / Cliques Mutuos",
      dlSvg: "Descargar SVG (gratis)",
      dlPng: "Descargar PNG 300 DPI (gratis)",
      dlCsv: "Descargar matriz CSV (gratis)",
      optLbl: "Número de grupos cooperativos (G):",
      optBtn: "Optimizar grupos equilibrados",
      copyCite: "Copiar cita APA 7 (gratis)",
      copied: "¡Copiado!",
      colCode: "Código",
      colLocal: "Nombre local (solo RAM)",
      phLocal: "Opcional (RAM)",
      colDept: "Grupo/Depto",
      colPos: "Elecciones + (códigos)",
      colNeg: "Rechazos - (opcional)",
      colMeta: "Metapercepción (quién me eligió)",
      kpiOverload: "Sobrecarga ONA (Z > 2 DE)",
      alertClassPre: "ALERTA CENTINELA DE EXCLUSIÓN / RECHAZO (ISI >= 70):",
      alertClassPost: "Revisar pestaña 3 (Grupos Equilibrados) para integración protegida sin aislamiento.",
      alertOnaPre: "ALERTA CENTINELA DE SOBRECARGA ONA (Z_in > 2,0 DE):",
      alertOnaPost: "Alto riesgo de desgaste (burnout) y cuello de botella único (Cross et al., HBR).",
      st: { Popular: "Popular", Average: "Promedio", Controversial: "Controvertido", Neglected: "Ignorado", Rejected: "Rechazado" },
      fl: { "OVERLOAD>2SD": "SOBRECARGA>2DE", HIGH_LOAD: "CARGA ALTA", BRIDGE: "PUENTE", BOTTLENECK: "CUELLO BOTELLA", PERIPHERAL: "PERIFÉRICO" },
      thGroup: "Grupo", thMeta: "Metapercepción", biasLbl: "Sesgo",
      morSum: ["Resumen Moreno del grupo: Densidad+", "Reciprocidad IC", "Disociación ID", "Transitividad dirigida", "Umbrales binomiales (α=.05): LS"],
      grpLbl: "Grupo", objLbl: "Puntuación objetiva J",
      eiTitle: "Índice de Silos E-I de Krackhardt & Stern (1988) (-1 = Silo cerrado, +1 = Transversal)",
      eiExp: "E-I Esperado", eiLouv: "Modularidad Louvain Q",
      eiCols: ["Depto / Grupo", "n", "Dir E / I", "E-I Dirigido", "Sim E / I", "E-I UCINET"],
      onaTitle: "Puentes de Intermediación Brandes (2001), Cercanía Armónica/WF y Alerta de Sobrecarga",
      onaCols: ["ID", "Depto", "Grado entrada (Z)", "Intermediación", "Cerc. Armón.", "Cerc. WF", "Louvain", "Alertas ONA"],
      packShort: "Dossier Psicopedagógico / ONA (.zip)",
      packTitle: "Dossier Psicopedagógico / ONA Completo (.zip) — Listo para Dirección o RRHH",
      packDesc: "El sociograma interactivo completo, Coie-Dodge, Moreno, Metapercepción, alerta ISI, Silos E-I, optimizador de grupos, ficha A4 y SVG/PNG 300 DPI son 100 % gratis. Genera en 1 clic el dossier completo sin enviar datos:",
      packBullets: [
        "Informe Word (.docx) editable con sello de cumplimiento 0-PII, gráficos 600 DPI (Diana + Cuadrantes Z), alertas de riesgo y propuesta de grupos equilibrados",
        "Figuras en alta resolución 600 DPI (.png) sin marcas de agua + vectores SVG editables",
        "Excel (.xlsx) multi-hoja (Coie-Dodge/Moreno/ISI, Métricas ONA/Brandes, Silos E-I por departamento y Grupos Equilibrados)",
        "Ficha A4 imprimible 0-PII en papel + script reproducible R (igraph)"
      ],
      packBtn: "Descargar Dossier Psicopedagógico / ONA (.zip · $29 USD o Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). Sociograma Escolar y Análisis de Redes Organizacionales (0-PII: Moreno, Coie & Dodge, Brandes, Krackhardt E-I). BIVEC Open Lab. https://somosbivec.com/herramientas/sociograma-online/"
    },
    en: {
      privBanner: "0-PII Privacy Architecture (FERPA / GDPR): Zero student or employee names ever leave your browser. Optional local aliases live only in tab RAM, and the Pseudonymize toggle enforces 0-PII across all charts, tables, and exports.",
      modeLbl: "Analysis mode",
      mClass: "Classroom Sociometry (Coie & Dodge · Moreno · Groups)",
      mOna: "HR / ONA Network (Brandes · E-I Silos · Overload)",
      pseudoLbl: "Pseudonymize outputs (0-PII safe for school boards/HR)",
      negLbl: "Show rejection arrows",
      demoBtn: "Load verified demo (N = 12)",
      paperBtn: "Printable A4 0-PII Survey Sheet (free)",
      addBtn: "+ Add participant",
      importBtn: "Import local CSV / TSV",
      runBtn: "Compute Sociogram",
      tabMap: "1. Target Sociogram & Z-Map",
      tabStatus: "2. Coie-Dodge, Metaperception & ISI",
      tabGroups: "3. Balanced Groups Optimizer",
      tabOna: "4. HR / ONA: Bridges & E-I Silos",
      tabCode: "5. R (igraph) Script & Cite",
      kpiCoh: "Cohesion IC (Reciprocity)",
      kpiRisk: "Exclusion / Bullying Alert (ISI >= 70)",
      kpiSilo: "Krackhardt E-I Silo Index",
      kpiCli: "Net Climate / Mutual Cliques",
      dlSvg: "Download SVG (free)",
      dlPng: "Download 300 DPI PNG (free)",
      dlCsv: "Download CSV matrix (free)",
      optLbl: "Number of balanced groups (G):",
      optBtn: "Optimize balanced groups",
      copyCite: "Copy APA 7 citation (free)",
      copied: "Copied!",
      colCode: "Code",
      colLocal: "Local Name (RAM only)",
      phLocal: "Optional (RAM)",
      colDept: "Group/Dept",
      colPos: "Liked Most (codes)",
      colNeg: "Liked Least (opt.)",
      colMeta: "Metaperception (who chose me)",
      kpiOverload: "ONA Overload (Z > 2 SD)",
      alertClassPre: "EXCLUSION / REJECTION SENTINEL ALERT (ISI >= 70):",
      alertClassPost: "Check Tab 3 (Balanced Groups) for safe, non-isolating peer integration.",
      alertOnaPre: "ONA COLLABORATION OVERLOAD SENTINEL (Z_in > 2.0 SD):",
      alertOnaPost: "High burnout & single-point-of-failure risk (Cross et al., HBR).",
      st: { Popular: "Popular", Average: "Average", Controversial: "Controversial", Neglected: "Neglected", Rejected: "Rejected" },
      fl: { "OVERLOAD>2SD": "OVERLOAD>2SD", HIGH_LOAD: "HIGH LOAD", BRIDGE: "BRIDGE", BOTTLENECK: "BOTTLENECK", PERIPHERAL: "PERIPHERAL" },
      thGroup: "Group", thMeta: "Metaperception", biasLbl: "Bias",
      morSum: ["Moreno Group Summary: Density+", "Reciprocity IC", "Dissociation ID", "Directed Transitivity", "Binomial Rarity Cutoffs (α=.05): UL"],
      grpLbl: "Group", objLbl: "Objective Score J",
      eiTitle: "Krackhardt & Stern (1988) E-I Silo Index (-1 = Silo, +1 = Cross-Functional)",
      eiExp: "Expected E-I", eiLouv: "Louvain Modularity Q",
      eiCols: ["Dept / Group", "n", "Dir E / I", "E-I Directed", "Sym E / I", "E-I UCINET"],
      onaTitle: "Brandes (2001) Betweenness Bridges, Harmonic/WF Closeness & Overload Sentinel",
      onaCols: ["ID", "Dept", "In-Degree (Z)", "Betweenness", "Harm. Close.", "WF Close.", "Louvain", "ONA Flags"],
      packShort: "School / HR Dossier Kit (.zip)",
      packTitle: "School / HR Dossier Kit (.zip) — Counselor & People Analytics Pack",
      packDesc: "The full interactive sociogram, Coie-Dodge status, Moreno cohesion, metaperception, ISI alerts, E-I silos, balanced group optimizer, A4 paper sheet, and 300 DPI PNG/SVG are 100% free. Generate the complete local dossier in 1 click:",
      packBullets: [
        "Editable Word (.docx) Psychopedagogical / ONA Report with 0-PII compliance stamp, 600 DPI Target & Z-Map charts, risk flags, and balanced group rosters",
        "Watermark-free 600 DPI PNGs + editable SVG vectors ready for leadership or parent/counselor reviews",
        "Multi-sheet Excel (.xlsx) workbook (Coie-Dodge/Moreno/ISI, ONA Brandes/Closeness, Dept E-I Silos, Balanced Groups)",
        "Printable offline A4 0-PII survey sheet + reproducible R (igraph) script"
      ],
      packBtn: "Download School / HR Dossier Kit (.zip · $29 USD or Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). 0-PII Classroom Sociogram & HR/ONA Analyzer (Moreno, Coie & Dodge, Brandes, Krackhardt E-I). BIVEC Open Lab. https://somosbivec.com/en/tools/sociogram-maker/"
    },
    pt: {
      privBanner: "Privacidade 0-PII (LGPD Art. 14): Nenhum nome de aluno ou colaborador sai do seu navegador. Nomes opcionais ficam apenas na memória RAM desta aba e o botão «Pseudonimizar» protege mapas, tabelas e relatórios.",
      modeLbl: "Modo de análise",
      mClass: "Sala de Aula (Coie & Dodge · Moreno · Grupos)",
      mOna: "RH / ONA Redes (Brandes · Silos E-I · Sobrecarga)",
      pseudoLbl: "Pseudonimizar saídas (0-PII seguro para gestão/escola)",
      negLbl: "Exibir setas de rejeição",
      demoBtn: "Carregar turma/equipe exemplo (N = 12)",
      paperBtn: "Ficha A4 imprimível 0-PII (grátis)",
      addBtn: "+ Adicionar participante",
      importBtn: "Importar CSV / TSV local",
      runBtn: "Calcular Sociograma",
      tabMap: "1. Sociograma Alvo e Mapa Z",
      tabStatus: "2. Coie-Dodge, Metapercepção e ISI",
      tabGroups: "3. Grupos Equilibrados (Otimizador)",
      tabOna: "4. RH / ONA: Pontes e Silos E-I",
      tabCode: "5. Script R (igraph) e Citação",
      kpiCoh: "Coesão IC (Reciprocidade)",
      kpiRisk: "Alerta Exclusão / Bullying (ISI >= 70)",
      kpiSilo: "Índice Silo E-I (Krackhardt)",
      kpiCli: "Clima Líquido / Cliques Mútuos",
      dlSvg: "Baixar SVG (grátis)",
      dlPng: "Baixar PNG 300 DPI (grátis)",
      dlCsv: "Baixar matriz CSV (grátis)",
      optLbl: "Número de grupos equilibrados (G):",
      optBtn: "Otimizar grupos equilibrados",
      copyCite: "Copiar citação ABNT/APA (grátis)",
      copied: "Copiado!",
      colCode: "Código",
      colLocal: "Nome local (só RAM)",
      phLocal: "Opcional (RAM)",
      colDept: "Grupo/Setor",
      colPos: "Escolhas + (códigos)",
      colNeg: "Rejeições - (opc.)",
      colMeta: "Metapercepção (quem me escolheu)",
      kpiOverload: "Sobrecarga ONA (Z > 2 DP)",
      alertClassPre: "ALERTA SENTINELA DE EXCLUSÃO / REJEIÇÃO (ISI >= 70):",
      alertClassPost: "Consulte a aba 3 (Grupos Equilibrados) para integração protegida sem isolamento.",
      alertOnaPre: "ALERTA SENTINELA DE SOBRECARGA ONA (Z_in > 2,0 DP):",
      alertOnaPost: "Alto risco de burnout e gargalo único de colaboração (Cross et al., HBR).",
      st: { Popular: "Popular", Average: "Médio", Controversial: "Controverso", Neglected: "Negligenciado", Rejected: "Rejeitado" },
      fl: { "OVERLOAD>2SD": "SOBRECARGA>2DP", HIGH_LOAD: "CARGA ALTA", BRIDGE: "PONTE", BOTTLENECK: "GARGALO", PERIPHERAL: "PERIFÉRICO" },
      thGroup: "Grupo", thMeta: "Metapercepção", biasLbl: "Viés",
      morSum: ["Resumo Moreno da turma: Densidade+", "Reciprocidade IC", "Dissociação ID", "Transitividade dirigida", "Limites binomiais (α=.05): LS"],
      grpLbl: "Grupo", objLbl: "Escore Objetivo J",
      eiTitle: "Índice de Silos E-I de Krackhardt & Stern (1988) (-1 = Silo fechado, +1 = Transversal)",
      eiExp: "E-I Esperado", eiLouv: "Modularidade Louvain Q",
      eiCols: ["Setor / Grupo", "n", "Dir E / I", "E-I Dirigido", "Sim E / I", "E-I UCINET"],
      onaTitle: "Pontes de Intermediação Brandes (2001), Proximidade Harmônica/WF e Sobrecarga",
      onaCols: ["ID", "Setor", "Grau entrada (Z)", "Intermediação", "Prox. Harm.", "Prox. WF", "Louvain", "Alertas ONA"],
      packShort: "Dossiê Psicopedagógico / ONA (.zip)",
      packTitle: "Dossiê Psicopedagógico / ONA (.zip) — Pronto para Escola ou RH",
      packDesc: "O sociograma interativo completo, Coie-Dodge, Moreno, Metapercepção, alerta ISI, Silos E-I, otimizador de grupos, ficha A4 e SVG/PNG 300 DPI são 100% gratuitos. Gere o dossiê completo localmente em 1 clique:",
      packBullets: [
        "Relatório Word (.docx) editável com selo LGPD 0-PII, gráficos 600 DPI (Alvo + Quadrantes Z), alertas e lista de grupos equilibrados",
        "Figuras em 600 DPI (.png) sem marca d'água + vetores SVG editáveis",
        "Excel (.xlsx) multi-abas (Coie-Dodge/Moreno/ISI, ONA Brandes, Silos E-I por setor e Grupos Equilibrados)",
        "Ficha A4 imprimível 0-PII em papel + script reproduzível R (igraph)"
      ],
      packBtn: "Baixar Dossiê Psicopedagógico / ONA (.zip · $29 USD ou Pro)",
      citeText: "IMBAQUINGO CASTRO, J. A. Sociograma Escolar e Análise de Redes Organizacionais 0-PII (Moreno, Coie & Dodge, Brandes, Krackhardt E-I). BIVEC Open Lab, 2027. Disponível em: https://somosbivec.com/pt/ferramentas/sociograma-online/."
    },
    fr: {
      privBanner: "Architecture 0-PII (RGPD Art. 8 / Loi 25) : Aucun nom d'élève ou de salarié ne quitte votre navigateur. Les noms optionnels restent uniquement en RAM d'onglet et l'option « Pseudonymiser » sécurise cartes, tableaux et exports.",
      modeLbl: "Mode d'analyse",
      mClass: "Classe / École (Coie & Dodge · Moreno · Groupes)",
      mOna: "RH / ONA Réseaux (Brandes · Silos E-I · Surcharge)",
      pseudoLbl: "Pseudonymiser les sorties (0-PII sûr pour direction/RH)",
      negLbl: "Afficher les flèches de rejet",
      demoBtn: "Charger l'exemple vérifié (N = 12)",
      paperBtn: "Fiche A4 papier 0-PII (gratuit)",
      addBtn: "+ Ajouter un participant",
      importBtn: "Importer CSV / TSV local",
      runBtn: "Calculer le Sociogramme",
      tabMap: "1. Sociogramme Cible & Carte Z",
      tabStatus: "2. Coie-Dodge, Métaperception & ISI",
      tabGroups: "3. Groupes Équilibrés (Optimiseur)",
      tabOna: "4. RH / ONA : Ponts & Silos E-I",
      tabCode: "5. Script R (igraph) & Citation",
      kpiCoh: "Cohésion IC (Réciprocité)",
      kpiRisk: "Alerte Exclusion / Harcèlement (ISI >= 70)",
      kpiSilo: "Indice Silo E-I (Krackhardt)",
      kpiCli: "Climat Net / Cliques Mutuelles",
      dlSvg: "Télécharger SVG (gratuit)",
      dlPng: "Télécharger PNG 300 DPI (gratuit)",
      dlCsv: "Télécharger matrice CSV (gratuit)",
      optLbl: "Nombre de groupes équilibrés (G) :",
      optBtn: "Optimiser les groupes équilibrés",
      copyCite: "Copier la citation APA 7 (gratuit)",
      copied: "Copié !",
      colCode: "Code",
      colLocal: "Nom local (RAM seul)",
      phLocal: "Optionnel (RAM)",
      colDept: "Groupe/Équipe",
      colPos: "Choix + (codes)",
      colNeg: "Rejets - (opt.)",
      colMeta: "Métaperception (qui m'a choisi)",
      kpiOverload: "Surcharge ONA (Z > 2 ET)",
      alertClassPre: "ALERTE SENTINELLE D'EXCLUSION / REJET (ISI >= 70) :",
      alertClassPost: "Consultez l'onglet 3 (Groupes Équilibrés) pour une intégration protégée sans isolement.",
      alertOnaPre: "ALERTE SENTINELLE DE SURCHARGE ONA (Z_in > 2,0 ET) :",
      alertOnaPost: "Risque élevé d'épuisement et de goulot d'étranglement unique (Cross et al., HBR).",
      st: { Popular: "Populaire", Average: "Moyen", Controversial: "Controversé", Neglected: "Négligé", Rejected: "Rejeté" },
      fl: { "OVERLOAD>2SD": "SURCHARGE>2ET", HIGH_LOAD: "CHARGE ÉLEVÉE", BRIDGE: "PONT", BOTTLENECK: "GOULOT", PERIPHERAL: "PÉRIPHÉRIQUE" },
      thGroup: "Groupe", thMeta: "Métaperception", biasLbl: "Biais",
      morSum: ["Synthèse Moreno du groupe : Densité+", "Réciprocité IC", "Dissociation ID", "Transitivité dirigée", "Seuils binomiaux (α=.05) : LS"],
      grpLbl: "Groupe", objLbl: "Score objectif J",
      eiTitle: "Indice de Silos E-I de Krackhardt & Stern (1988) (-1 = Silo fermé, +1 = Transversal)",
      eiExp: "E-I Attendu", eiLouv: "Modularité Louvain Q",
      eiCols: ["Équipe / Groupe", "n", "Dir E / I", "E-I Dirigé", "Sym E / I", "E-I UCINET"],
      onaTitle: "Ponts d'Intermédiarité Brandes (2001), Proximité Harmonique/WF & Surcharge",
      onaCols: ["ID", "Équipe", "Degré entrant (Z)", "Intermédiarité", "Prox. Harm.", "Prox. WF", "Louvain", "Alertes ONA"],
      packShort: "Dossier Psychopédagogique / ONA (.zip)",
      packTitle: "Dossier Psychopédagogique / ONA (.zip) — Prêt pour École ou RH",
      packDesc: "Le sociogramme interactif complet, Coie-Dodge, Moreno, métaperception, alerte ISI, silos E-I, optimiseur de groupes, fiche A4 et SVG/PNG 300 DPI sont 100 % gratuits. Générez le dossier complet en 1 clic localement :",
      packBullets: [
        "Rapport Word (.docx) modifiable avec bandeau RGPD 0-PII, graphiques 600 DPI (Cible + Quadrants Z), alertes et groupes équilibrés",
        "Figures haute résolution 600 DPI (.png) sans filigrane + vecteurs SVG éditables",
        "Classeur Excel (.xlsx) multi-onglets (Coie-Dodge/Moreno/ISI, ONA Brandes, Silos E-I par équipe et Groupes Équilibrés)",
        "Fiche papier A4 0-PII imprimable + script reproductible R (igraph)"
      ],
      packBtn: "Télécharger le Dossier (.zip · 29 $ USD ou Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). Sociogramme de Classe et Analyse de Réseaux Organisationnels 0-PII (Moreno, Coie & Dodge, Brandes, Krackhardt E-I). BIVEC Open Lab. https://somosbivec.com/fr/outils/sociogramme-en-ligne/"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function hasUnlock() {
    try {
      if (global.BivecPaywall && typeof global.BivecPaywall.isPro === "function" && global.BivecPaywall.isPro()) return true;
      if (localStorage.getItem("bivec:unlock:sociogram_dossier_kit") === "1") return true;
      if (localStorage.getItem("bivec:pro") === "1") return true;
    } catch (e) {}
    return false;
  }

  function injectStyles() {
    if (document.getElementById("bvcSocStyle")) return;
    var css = [
      ".bs-priv{background:#F0FDFA;border:1px solid #99F6E4;color:#115E59;border-radius:12px;padding:.8rem 1rem;margin-bottom:1rem;font-size:.86rem;line-height:1.5}",
      ".bs-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:1.15rem;margin-bottom:1.1rem}",
      ".bs-row{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center}",
      ".bs-grid-4{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:.7rem;margin:.85rem 0}",
      ".bs-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:.8rem;margin:.75rem 0}",
      ".bs-kpi{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:.8rem .9rem}",
      ".bs-kpi-v{font-size:1.22rem;font-weight:800;color:#0F172A;line-height:1.2}",
      ".bs-kpi-l{font-size:.76rem;color:#475569;margin-top:.2rem}",
      ".bs-field{display:flex;flex-direction:column;gap:.25rem;min-width:170px;flex:1 1 200px}",
      ".bs-field label{font-size:.79rem;font-weight:600;color:#334155}",
      ".bs-field select,.bs-field input{padding:.48rem .65rem;border:1px solid #CBD5E1;border-radius:8px;font-family:inherit;font-size:.86rem;background:#FFFFFF;color:#0F172A}",
      ".bs-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.52rem .9rem;border-radius:9px;border:1px solid #CBD5E1;background:#FFFFFF;color:#0F172A;font-weight:600;font-size:.83rem;cursor:pointer}",
      ".bs-btn:hover{border-color:#0F766E;color:#0F766E}",
      ".bs-btn-pri{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bs-btn-teal{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      ".bs-tabs{display:flex;flex-wrap:wrap;gap:.45rem;margin:.85rem 0;border-bottom:1px solid #E2E8F0;padding-bottom:.6rem}",
      ".bs-tab{padding:.46rem .78rem;border:1px solid #CBD5E1;border-radius:9px;background:#FFFFFF;color:#334155;font-weight:600;font-size:.82rem;cursor:pointer}",
      ".bs-tab[aria-selected='true']{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bs-panel{display:none}.bs-panel.active{display:block}",
      ".bs-svg-box{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;padding:.5rem;overflow-x:auto;margin:.7rem 0}",
      ".bs-svg-box svg{max-width:100%;height:auto;display:block;margin:0 auto}",
      ".bs-tbl-wrap{overflow-x:auto;margin:.6rem 0}",
      ".bs-tbl{width:100%;border-collapse:collapse;font-size:.82rem}",
      ".bs-tbl th,.bs-tbl td{padding:.42rem .5rem;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:middle}",
      ".bs-tbl th{background:#F8FAFC;font-weight:700;color:#142B47;white-space:nowrap}",
      ".bs-tbl input{width:105px;padding:.26rem .4rem;border:1px solid #CBD5E1;border-radius:6px;font-size:.8rem;background:#FFFFFF;color:#0F172A}",
      ".bs-tbl input.bs-sm{width:76px}",
      ".bs-pill{display:inline-block;padding:.15rem .5rem;border-radius:999px;font-size:.74rem;font-weight:700;white-space:nowrap}",
      ".bs-alert{background:#FEF2F2;border:1px solid #FCA5A5;color:#991B1B;border-radius:10px;padding:.8rem 1rem;margin:.65rem 0;font-size:.85rem;line-height:1.5}",
      ".bs-grp-card{background:#F8FAFC;border:1px solid #CBD5E1;border-radius:10px;padding:.85rem}",
      ".bs-code{background:#0F172A;color:#E2E8F0;padding:.95rem;border-radius:10px;overflow-x:auto;font-size:.79rem;line-height:1.45;font-family:ui-monospace,monospace}",
      ".bs-pack{background:linear-gradient(135deg,#142B47 0%,#0F3A4A 100%);color:#FFFFFF;border-radius:14px;padding:1.3rem;margin-top:1.2rem}",
      ".bs-pack h3{margin:0 0 .45rem;color:#FFFFFF;font-size:1.15rem}",
      ".bs-pack p{color:#E2E8F0;font-size:.88rem;line-height:1.5;margin:0 0 .7rem}",
      ".bs-pack ul{margin:0 0 .9rem;padding-left:1.15rem;color:#F1F5F9;font-size:.85rem;line-height:1.55}",
      "html[data-theme='dark'] .bs-priv{background:#0D2C2B;border-color:#115E59;color:#99F6E4}",
      "html[data-theme='dark'] .bs-card,html[data-theme='dark'] .bs-kpi,html[data-theme='dark'] .bs-grp-card{background:#121E2E;border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bs-kpi-v,html[data-theme='dark'] .bs-field label{color:#F8FAFC}",
      "html[data-theme='dark'] .bs-kpi-l{color:#94A3B8}",
      "html[data-theme='dark'] .bs-field select,html[data-theme='dark'] .bs-field input,html[data-theme='dark'] .bs-btn,html[data-theme='dark'] .bs-tab,html[data-theme='dark'] .bs-tbl input{background:#0B1420;border-color:#334155;color:#F1F5F9}",
      "html[data-theme='dark'] .bs-tab[aria-selected='true'],html[data-theme='dark'] .bs-btn-pri{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      "html[data-theme='dark'] .bs-tbl th{background:#1E293B;color:#E2E8F0}",
      "html[data-theme='dark'] .bs-tbl td{border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bs-alert{background:#3B0D11;border-color:#7F1D1D;color:#FECACA}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "bvcSocStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function makeDemoRows(lang) {
    var prefix = lang === "en" ? "STU-" : (lang === "fr" ? "ELV-" : "EST-");
    var f = S.DEMO_FIXTURE;
    return f.nodes.map(function (_, idx) {
      var k = String(idx + 1);
      var code = prefix + String(idx + 1).padStart(2, "0");
      function mapList(arr) {
        return (arr || []).map(function (n) { return prefix + String(n).padStart(2, "0"); }).join(", ");
      }
      return {
        id: code,
        localName: "",
        dept: f.dept[k] || "Grupo A",
        posStr: mapList(f.pos[k]),
        negStr: mapList(f.neg[k]),
        metaStr: mapList(f.metaPos[k])
      };
    });
  }

  function parseListCodes(str) {
    return String(str || "").split(/[;,\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function mount(rootEl, lang) {
    if (!rootEl) return;
    lang = I18N[lang] ? lang : "en";
    var T = I18N[lang];
    injectStyles();

    var state = {
      mode: "classroom",
      pseudonymize: true,
      showNeg: true,
      numGroups: 3,
      rows: makeDemoRows(lang),
      analysis: null,
      workgroups: null
    };

    rootEl.innerHTML = [
      '<div class="bs-priv">' + esc(T.privBanner) + '</div>',
      '<section class="bs-card" aria-label="Sociogram controls">',
      '  <div class="bs-row" style="gap:.75rem;margin-bottom:.85rem">',
      '    <div class="bs-field"><label for="bsMode">' + esc(T.modeLbl) + '</label><select id="bsMode"><option value="classroom">' + esc(T.mClass) + '</option><option value="ona">' + esc(T.mOna) + '</option></select></div>',
      '    <label style="display:inline-flex;align-items:center;gap:.4rem;font-size:.83rem;font-weight:600;cursor:pointer"><input id="bsPseudo" type="checkbox" checked /> ' + esc(T.pseudoLbl) + '</label>',
      '    <label style="display:inline-flex;align-items:center;gap:.4rem;font-size:.83rem;cursor:pointer"><input id="bsShowNeg" type="checkbox" checked /> ' + esc(T.negLbl) + '</label>',
      '  </div>',
      '  <div class="bs-row" style="margin-bottom:.75rem">',
      '    <button type="button" class="bs-btn bs-btn-pri" id="bsDemoBtn">' + esc(T.demoBtn) + '</button>',
      '    <button type="button" class="bs-btn" id="bsPaperBtn">' + esc(T.paperBtn) + '</button>',
      '    <label class="bs-btn" for="bsCsvIn" style="cursor:pointer">' + esc(T.importBtn) + '</label>',
      '    <input id="bsCsvIn" type="file" accept=".csv,.tsv,.txt" style="display:none" />',
      '    <button type="button" class="bs-btn" id="bsAddBtn">' + esc(T.addBtn) + '</button>',
      '    <button type="button" class="bs-btn bs-btn-teal" id="bsRunBtn">' + esc(T.runBtn) + '</button>',
      '  </div>',
      '  <div class="bs-tbl-wrap" id="bsEditorHost"></div>',
      '</section>',
      '<section class="bs-card" id="bsOutSection" aria-label="Sociogram results">',
      '  <div id="bsAlertHost"></div>',
      '  <div id="bsKpiHost" class="bs-grid-4"></div>',
      '  <div class="bs-tabs" role="tablist">',
      '    <button type="button" class="bs-tab" role="tab" data-tab="map" aria-selected="true">' + esc(T.tabMap) + '</button>',
      '    <button type="button" class="bs-tab" role="tab" data-tab="status" aria-selected="false">' + esc(T.tabStatus) + '</button>',
      '    <button type="button" class="bs-tab" role="tab" data-tab="groups" aria-selected="false">' + esc(T.tabGroups) + '</button>',
      '    <button type="button" class="bs-tab" role="tab" data-tab="ona" aria-selected="false">' + esc(T.tabOna) + '</button>',
      '    <button type="button" class="bs-tab" role="tab" data-tab="code" aria-selected="false">' + esc(T.tabCode) + '</button>',
      '  </div>',
      '  <div id="bsTab_map" class="bs-panel active"></div>',
      '  <div id="bsTab_status" class="bs-panel"></div>',
      '  <div id="bsTab_groups" class="bs-panel"></div>',
      '  <div id="bsTab_ona" class="bs-panel"></div>',
      '  <div id="bsTab_code" class="bs-panel"></div>',
      '  <div class="bs-pack">',
      '    <h3>' + esc(T.packTitle) + '</h3>',
      '    <p>' + esc(T.packDesc) + '</p>',
      '    <ul>' + T.packBullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + '</ul>',
      '    <button type="button" class="bs-btn" id="bsKitBtn" style="background:#14B8A6;border-color:#14B8A6;color:#0F172A;font-weight:700">' + esc(T.packBtn) + '</button>',
      '  </div>',
      '</section>'
    ].join("\n");

    function q(sel) { return rootEl.querySelector(sel); }

    function labelFor(p) {
      if (state.pseudonymize) return p.id;
      var row = state.rows[p.idx];
      return (row && row.localName && row.localName.trim()) ? row.localName.trim() : p.id;
    }

    function renderEditor() {
      var trs = state.rows.map(function (r, idx) {
        return '<tr>'
          + '<td><input class="bs-sm" data-r="' + idx + '" data-k="id" value="' + esc(r.id) + '" /></td>'
          + '<td><input data-r="' + idx + '" data-k="localName" placeholder="' + esc(T.phLocal) + '" value="' + esc(r.localName) + '" /></td>'
          + '<td><input class="bs-sm" data-r="' + idx + '" data-k="dept" value="' + esc(r.dept) + '" /></td>'
          + '<td><input style="width:145px" data-r="' + idx + '" data-k="posStr" value="' + esc(r.posStr) + '" /></td>'
          + '<td><input style="width:125px" data-r="' + idx + '" data-k="negStr" value="' + esc(r.negStr) + '" /></td>'
          + '<td><input style="width:135px" data-r="' + idx + '" data-k="metaStr" value="' + esc(r.metaStr) + '" /></td>'
          + '<td><button type="button" class="bs-btn" data-del="' + idx + '" style="padding:.2rem .45rem">×</button></td>'
          + '</tr>';
      }).join("");
      q("#bsEditorHost").innerHTML = '<table class="bs-tbl"><thead><tr><th>' + esc(T.colCode) + '</th><th>' + esc(T.colLocal) + '</th><th>' + esc(T.colDept) + '</th><th>' + esc(T.colPos) + '</th><th>' + esc(T.colNeg) + '</th><th>' + esc(T.colMeta) + '</th><th></th></tr></thead><tbody>' + trs + '</tbody></table>';
      q("#bsEditorHost").querySelectorAll("input[data-r]").forEach(function (inp) {
        inp.addEventListener("change", function () {
          state.rows[Number(inp.getAttribute("data-r"))][inp.getAttribute("data-k")] = inp.value;
          recompute();
        });
      });
      q("#bsEditorHost").querySelectorAll("button[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (state.rows.length > 3) {
            state.rows.splice(Number(btn.getAttribute("data-del")), 1);
            renderEditor();
            recompute();
          }
        });
      });
    }

    function pillStyle(status) {
      var m = {
        Popular: "background:#DCFCE7;color:#166534",
        Average: "background:#DBEAFE;color:#1E40AF",
        Controversial: "background:#FEF3C7;color:#92400E",
        Neglected: "background:#F1F5F9;color:#475569",
        Rejected: "background:#FEE2E2;color:#991B1B"
      };
      return m[status] || "background:#F1F5F9;color:#334155";
    }

    function locStatus(st) { return (T.st && T.st[st]) || st; }
    function locFlag(f) { return (T.fl && T.fl[f]) || f; }

    function recompute() {
      // Strictly ephemeral sessionStorage (never localStorage!) for 0-PII alias codes only
      try {
        sessionStorage.setItem("bivec:sociogram_state_v1", JSON.stringify(state.rows.map(function (r) {
          return { id: r.id, dept: r.dept, posStr: r.posStr, negStr: r.negStr, metaStr: r.metaStr };
        })));
      } catch (e) {}

      var posMap = {}, negMap = {}, metaMap = {};
      state.rows.forEach(function (r) {
        posMap[r.id] = parseListCodes(r.posStr);
        negMap[r.id] = parseListCodes(r.negStr);
        if (r.metaStr && r.metaStr.trim()) metaMap[r.id] = parseListCodes(r.metaStr);
      });
      var an = S.analyzeSociogram({
        nodes: state.rows.map(function (r) { return { id: r.id, dept: r.dept }; }),
        pos: posMap,
        neg: negMap,
        metaPos: Object.keys(metaMap).length ? metaMap : null
      }, { kChoices: 3 });
      state.analysis = an;
      if (!an.ok) return;

      state.workgroups = S.optimizeWorkgroups(an, state.numGroups, 42);

      var crits = an.participants.filter(function (p) { return p.isiLevel === "critical"; });
      var overloads = an.participants.filter(function (p) { return p.ona.flags.indexOf("OVERLOAD>2SD") >= 0; });

      var alertHtml = "";
      if (state.mode === "classroom" && crits.length) {
        alertHtml = '<div class="bs-alert"><strong>' + esc(T.alertClassPre) + '</strong> '
          + crits.map(function (p) { return esc(labelFor(p)) + ' (ISI=' + p.isi.toFixed(1) + ', LL=' + p.LL + ', LM=' + p.LM + ')'; }).join(" · ")
          + '. ' + esc(T.alertClassPost) + '</div>';
      } else if (state.mode === "ona" && overloads.length) {
        alertHtml = '<div class="bs-alert"><strong>' + esc(T.alertOnaPre) + '</strong> '
          + overloads.map(function (p) { return esc(labelFor(p)) + ' (Z=' + p.ona.zIn.toFixed(2) + ', ' + (p.ona.inShare * 100).toFixed(0) + '%, B=' + p.ona.betweennessNorm.toFixed(3) + ')'; }).join(" · ")
          + '. ' + esc(T.alertOnaPost) + '</div>';
      }
      q("#bsAlertHost").innerHTML = alertHtml;

      var kpi2Val = state.mode === "ona" ? overloads.length : crits.length;
      var kpi2Lbl = state.mode === "ona" ? T.kpiOverload : T.kpiRisk;
      q("#bsKpiHost").innerHTML = [
        '<div class="bs-kpi"><div class="bs-kpi-v">' + (an.group.icRec * 100).toFixed(1) + '%</div><div class="bs-kpi-l">' + esc(T.kpiCoh) + ' · Mp = ' + an.group.Mp + '</div></div>',
        '<div class="bs-kpi"><div class="bs-kpi-v" style="color:' + (kpi2Val ? '#DC2626' : '#15803D') + '">' + kpi2Val + '</div><div class="bs-kpi-l">' + esc(kpi2Lbl) + '</div></div>',
        '<div class="bs-kpi"><div class="bs-kpi-v">' + an.ei.eiSym.toFixed(2) + '</div><div class="bs-kpi-l">' + esc(T.kpiSilo) + ' (Dir ' + an.ei.eiDir.toFixed(2) + ')</div></div>',
        '<div class="bs-kpi"><div class="bs-kpi-v">' + (an.group.climateBalance >= 0 ? '+' : '') + an.group.climateBalance.toFixed(2) + '</div><div class="bs-kpi-l">' + esc(T.kpiCli) + ' · ' + an.group.cliques.length + ' cliques</div></div>'
      ].join("");

      // TAB 1: Target Sociogram + Coie-Dodge Z-Quadrant Map
      var targetSvg = S.renderTargetSociogramSvg(an, { lang: lang, mode: state.mode, showNeg: state.showNeg, labelFn: labelFor, pseudonymized: state.pseudonymize });
      var quadSvg = S.renderQuadrantSvg(an, { lang: lang, labelFn: labelFor });
      q("#bsTab_map").innerHTML = [
        '<div class="bs-svg-box">' + targetSvg.svg + '</div>',
        '<div class="bs-row" style="margin-bottom:.85rem">',
        '  <button type="button" class="bs-btn" id="bsDlSvg">' + esc(T.dlSvg) + '</button>',
        '  <button type="button" class="bs-btn" id="bsDlPng">' + esc(T.dlPng) + '</button>',
        '  <button type="button" class="bs-btn" id="bsDlCsv">' + esc(T.dlCsv) + '</button>',
        '</div>',
        '<div class="bs-svg-box">' + quadSvg.svg + '</div>'
      ].join("");

      q("#bsDlSvg").addEventListener("click", function () {
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(targetSvg.svg), "BIVEC_Target_Sociogram.svg", "image/svg+xml");
      });
      q("#bsDlPng").addEventListener("click", function () {
        global.BivecOoxmlKit.svgToPng(targetSvg.svg, targetSvg.width, targetSvg.height, 2.5).then(function (r) {
          global.BivecOoxmlKit.triggerDownload(r.bytes, "BIVEC_Target_Sociogram_300DPI.png", "image/png");
        });
      });
      q("#bsDlCsv").addEventListener("click", function () {
        var rowsCsv = [["ID", "Dept", "LM", "LL", "Z_SP", "Z_SI", "CoieDodge83", "Rp", "Rn", "ISI", "Meta_F1", "Brandes_Norm"]];
        an.participants.forEach(function (p) {
          rowsCsv.push([labelFor(p), p.dept, p.LM, p.LL, p.zSP.toFixed(4), p.zSI.toFixed(4), p.cd83, p.Rp, p.Rn, p.isi.toFixed(2), p.meta.f1.toFixed(3), p.ona.betweennessNorm.toFixed(4)]);
        });
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(global.BivecOoxmlKit.toCsvString(rowsCsv)), "BIVEC_Sociogram_Metrics.csv", "text/csv;charset=utf-8");
      });

      // TAB 2: Coie-Dodge Status, Metaperception & Bullying Sentinel ISI
      var stRows = an.participants.map(function (p) {
        var isiCol = p.isiLevel === "critical" ? "#DC2626" : (p.isiLevel === "watch" ? "#B45309" : "#15803D");
        return '<tr><td><strong>' + esc(labelFor(p)) + '</strong></td><td>' + esc(p.dept) + '</td><td>' + p.LM + ' / ' + p.LL + '</td><td>' + p.zSP.toFixed(2) + '</td><td>' + p.zSI.toFixed(2) + '</td>'
          + '<td><span class="bs-pill" style="' + pillStyle(p.cd83) + '">' + esc(locStatus(p.cd83)) + '</span></td>'
          + '<td>' + p.Rp + ' / ' + p.Rn + '</td>'
          + '<td>' + (an.hasMeta ? ('F1=' + p.meta.f1.toFixed(2) + ' (' + esc(T.biasLbl) + ' ' + (p.meta.bias >= 0 ? '+' : '') + p.meta.bias.toFixed(2) + ')') : '—') + '</td>'
          + '<td style="font-weight:700;color:' + isiCol + '">' + p.isi.toFixed(1) + '</td></tr>';
      }).join("");
      q("#bsTab_status").innerHTML = '<div class="bs-tbl-wrap"><table class="bs-tbl"><thead><tr><th>ID</th><th>' + esc(T.thGroup) + '</th><th>LM / LL</th><th>Z_SP</th><th>Z_SI</th><th>Coie-Dodge 83</th><th>Rp / Rn</th><th>' + esc(T.thMeta) + '</th><th>ISI (0-100)</th></tr></thead><tbody>' + stRows + '</tbody></table></div>'
        + '<p style="font-size:.82rem;color:#475569;margin:.45rem 0">' + esc(T.morSum[0]) + ' = ' + (an.group.densityPos * 100).toFixed(1) + '% · ' + esc(T.morSum[1]) + ' = ' + (an.group.icRec * 100).toFixed(1) + '% · ' + esc(T.morSum[2]) + ' = ' + (an.group.idAbs * 100).toFixed(1) + '% · ' + esc(T.morSum[3]) + ' = ' + (an.group.transitivity * 100).toFixed(1) + '% · ' + esc(T.morSum[4]) + ' = ' + an.binom.ul + ', LI = ' + an.binom.ll + '.</p>';

      // TAB 3: Balanced Workgroup Optimizer
      var wg = state.workgroups;
      var wgCards = wg.groups.map(function (g) {
        var memHtml = g.members.map(function (p) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:.24rem 0;border-bottom:1px dashed #E2E8F0"><strong>' + esc(labelFor(p)) + '</strong><span class="bs-pill" style="' + pillStyle(p.cd83) + '">' + esc(locStatus(p.cd83)) + '</span></div>';
        }).join("");
        return '<div class="bs-grp-card"><div style="font-weight:800;margin-bottom:.4rem">' + esc(T.grpLbl) + ' ' + g.groupNum + ' <small style="font-weight:600;color:#0F766E">(M+=' + g.stats.mp + ' · U+=' + g.stats.up + ' · M-=' + g.stats.mn + ')</small></div>' + memHtml + '</div>';
      }).join("");
      q("#bsTab_groups").innerHTML = '<div class="bs-row" style="margin-bottom:.75rem"><label for="bsGCount" style="font-size:.84rem;font-weight:600">' + esc(T.optLbl) + '</label>'
        + '<input id="bsGCount" type="number" min="2" max="' + Math.max(2, Math.floor(an.N / 2)) + '" value="' + state.numGroups + '" style="width:72px;padding:.4rem .55rem;border:1px solid #CBD5E1;border-radius:8px" />'
        + '<button type="button" class="bs-btn bs-btn-teal" id="bsOptBtn">' + esc(T.optBtn) + '</button>'
        + '<span style="font-size:.82rem;color:#0F766E;font-weight:700">' + esc(T.objLbl) + ' = ' + wg.score.toFixed(1) + '</span></div>'
        + '<div class="bs-grid-3">' + wgCards + '</div>';
      q("#bsOptBtn").addEventListener("click", function () {
        state.numGroups = Math.max(2, Number(q("#bsGCount").value) || 3);
        recompute();
      });

      // TAB 4: HR / ONA (Brandes, Closeness, Krackhardt E-I Silos, Louvain)
      var eiRows = an.ei.byDept.map(function (d) {
        var siloCol = d.eiSym <= -0.4 ? "#DC2626" : (d.eiSym >= 0 ? "#15803D" : "#B45309");
        return '<tr><td><strong>' + esc(d.dept) + '</strong></td><td>' + d.size + '</td><td>' + d.dirE + ' / ' + d.dirI + '</td><td>' + d.eiDir.toFixed(3) + '</td><td>' + d.symE + ' / ' + d.symI + '</td><td style="font-weight:700;color:' + siloCol + '">' + d.eiSym.toFixed(3) + '</td></tr>';
      }).join("");
      var onaRows = an.participants.map(function (p) {
        return '<tr><td><strong>' + esc(labelFor(p)) + '</strong></td><td>' + esc(p.dept) + '</td><td>' + p.ona.cIn.toFixed(3) + ' (Z=' + p.ona.zIn.toFixed(2) + ')</td><td><strong>' + p.ona.betweennessNorm.toFixed(4) + '</strong></td><td>' + p.ona.hIn.toFixed(3) + '</td><td>' + p.ona.wfIn.toFixed(3) + '</td><td>C' + (p.ona.community + 1) + '</td><td>' + esc(p.ona.flags.map(locFlag).join(", ") || "—") + '</td></tr>';
      }).join("");
      q("#bsTab_ona").innerHTML = '<h4 style="margin:.35rem 0;font-size:.92rem">' + esc(T.eiTitle) + ' · ' + esc(T.eiExp) + ' = ' + an.ei.eiExpected.toFixed(3) + ' · ' + esc(T.eiLouv) + ' = ' + an.louvain.Q.toFixed(3) + '</h4>'
        + '<div class="bs-tbl-wrap"><table class="bs-tbl"><thead><tr>' + T.eiCols.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join("") + '</tr></thead><tbody>' + eiRows + '</tbody></table></div>'
        + '<h4 style="margin:.8rem 0 .35rem;font-size:.92rem">' + esc(T.onaTitle) + '</h4>'
        + '<div class="bs-tbl-wrap"><table class="bs-tbl"><thead><tr>' + T.onaCols.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join("") + '</tr></thead><tbody>' + onaRows + '</tbody></table></div>';

      // TAB 5: R (igraph) & Citation
      var rScript = S.buildRIgraphScript(an);
      q("#bsTab_code").innerHTML = '<div class="bs-row" style="margin-bottom:.6rem"><button type="button" class="bs-btn bs-btn-pri" id="bsCopyCite">' + esc(T.copyCite) + '</button></div>'
        + '<p style="font-size:.84rem;background:#F8FAFC;border:1px solid #E2E8F0;padding:.65rem .8rem;border-radius:8px;color:#334155">' + esc(T.citeText) + '</p>'
        + '<pre class="bs-code">' + esc(rScript) + '</pre>';
      q("#bsCopyCite").addEventListener("click", function () {
        global.BivecOoxmlKit.copyTextWithFeedback(T.citeText, q("#bsCopyCite"), T.copied);
      });
    }

    function generateDossierZip() {
      var an = state.analysis;
      if (!an || !an.ok || !global.BivecOoxmlKit) return;
      var targetSvg = S.renderTargetSociogramSvg(an, { lang: lang, mode: state.mode, showNeg: state.showNeg, labelFn: labelFor, pseudonymized: state.pseudonymize });
      var quadSvg = S.renderQuadrantSvg(an, { lang: lang, labelFn: labelFor });
      var p1 = global.BivecOoxmlKit.svgToPng(targetSvg.svg, targetSvg.width, targetSvg.height, 4).catch(function () { return null; });
      var p2 = global.BivecOoxmlKit.svgToPng(quadSvg.svg, quadSvg.width, quadSvg.height, 4).catch(function () { return null; });

      Promise.all([p1, p2]).then(function (imgs) {
        var stamp = state.pseudonymize ? "0-PII Pseudonymized Report · No Personal Data Exported (GDPR / FERPA / LGPD / LOPDGDD)" : "Local Session Export (0 bytes uploaded)";
        var blocks = [
          { type: "title", text: "Sociometric & Organizational Network Dossier — BIVEC Open Lab" },
          { type: "note", text: stamp + " · N = " + an.N + " · Cohesion IC = " + (an.group.icRec * 100).toFixed(1) + "% · Krackhardt E-I = " + an.ei.eiSym.toFixed(3) },
          { type: "h1", text: "Table 1. Coie & Dodge (1983), Moreno & Bullying Sentinel (ISI)" },
          { type: "table", headers: ["ID", T.thGroup, "LM/LL", "Z_SP", "Z_SI", "Coie-Dodge 83", "ISI"], rows: an.participants.map(function (p) { return [labelFor(p), p.dept, p.LM + "/" + p.LL, p.zSP.toFixed(2), p.zSI.toFixed(2), locStatus(p.cd83), p.isi.toFixed(1)]; }) },
          { type: "h1", text: "Table 2. " + T.tabGroups + " (J = " + state.workgroups.score.toFixed(1) + ")" },
          { type: "table", headers: [T.grpLbl, "IDs", "M+", "M-"], rows: state.workgroups.groups.map(function (g) { return [T.grpLbl + " " + g.groupNum, g.members.map(labelFor).join(", "), g.stats.mp, g.stats.mn]; }) },
          { type: "h1", text: "Table 3. " + T.eiTitle },
          { type: "table", headers: [T.eiCols[0], "n", T.eiCols[3], T.eiCols[5]], rows: an.ei.byDept.map(function (d) { return [d.dept, d.size, d.eiDir.toFixed(3), d.eiSym.toFixed(3)]; }) }
        ];
        if (imgs[0] && imgs[0].bytes) {
          blocks.push({ type: "h1", text: "Figure 1. Concentric Target Sociogram (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: imgs[0].bytes, width: imgs[0].width, height: imgs[0].height, alt: "Target Sociogram" });
        }
        if (imgs[1] && imgs[1].bytes) {
          blocks.push({ type: "h1", text: "Figure 2. Coie & Dodge Social Map (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: imgs[1].bytes, width: imgs[1].width, height: imgs[1].height, alt: "Coie Dodge Map" });
        }
        var docxBytes = global.BivecOoxmlKit.buildDocxBytes({ blocks: blocks });
        var xlsxBytes = global.BivecOoxmlKit.buildXlsxBytes([
          { name: "Coie_Dodge_Moreno", rows: [["ID", "Dept", "LM", "LL", "Z_SP", "Z_SI", "CD83", "Rp", "Rn", "ISI", "Meta_F1"]].concat(an.participants.map(function (p) { return [labelFor(p), p.dept, p.LM, p.LL, p.zSP, p.zSI, p.cd83, p.Rp, p.Rn, p.isi, p.meta.f1]; })) },
          { name: "ONA_Brandes_Closeness", rows: [["ID", "Dept", "C_in", "Z_in", "Brandes_Norm", "Harm_Close", "WF_Close", "Community", "Flags"]].concat(an.participants.map(function (p) { return [labelFor(p), p.dept, p.ona.cIn, p.ona.zIn, p.ona.betweennessNorm, p.ona.hIn, p.ona.wfIn, p.ona.community + 1, p.ona.flags.join("; ")]; })) },
          { name: "Krackhardt_EI_Silos", rows: [["Dept", "n", "Dir_E", "Dir_I", "EI_Dir", "Sym_E", "Sym_I", "EI_UCINET"]].concat(an.ei.byDept.map(function (d) { return [d.dept, d.size, d.dirE, d.dirI, d.eiDir, d.symE, d.symI, d.eiSym]; })) },
          { name: "Balanced_Groups", rows: [["Group", "Members", "Mutual_Pos", "OneWay_Pos", "Mutual_Neg"]].concat(state.workgroups.groups.map(function (g) { return [T.grpLbl + " " + g.groupNum, g.members.map(labelFor).join(", "), g.stats.mp, g.stats.up, g.stats.mn]; })) }
        ]);
        var enc = new TextEncoder();
        var entries = [
          { name: "01_Sociogram_ONA_Dossier_0PII.docx", data: docxBytes },
          { name: "02_Sociometry_ONA_Workbook.xlsx", data: xlsxBytes },
          { name: "03_Target_Sociogram.svg", data: enc.encode(targetSvg.svg) },
          { name: "04_Coie_Dodge_Map.svg", data: enc.encode(quadSvg.svg) },
          { name: "05_Paper_Survey_0PII_A4.html", data: enc.encode(S.buildPaperSurveyHtml(an.ids, lang)) },
          { name: "06_Reproducible_igraph.R", data: enc.encode(S.buildRIgraphScript(an)) }
        ];
        if (imgs[0] && imgs[0].bytes) entries.push({ name: "03_Target_Sociogram_600DPI.png", data: imgs[0].bytes });
        if (imgs[1] && imgs[1].bytes) entries.push({ name: "04_Coie_Dodge_Map_600DPI.png", data: imgs[1].bytes });

        var zipBytes = global.BivecOoxmlKit.buildZip(entries);
        global.BivecOoxmlKit.triggerDownload(zipBytes, "BIVEC_Sociogram_ONA_Dossier_0PII.zip", "application/zip");
      });
    }

    // Wire events
    q("#bsMode").addEventListener("change", function (e) { state.mode = e.target.value; recompute(); });
    q("#bsPseudo").addEventListener("change", function (e) { state.pseudonymize = !!e.target.checked; recompute(); });
    q("#bsShowNeg").addEventListener("change", function (e) { state.showNeg = !!e.target.checked; recompute(); });
    q("#bsDemoBtn").addEventListener("click", function () { state.rows = makeDemoRows(lang); renderEditor(); recompute(); });
    q("#bsAddBtn").addEventListener("click", function () {
      var pref = lang === "en" ? "STU-" : (lang === "fr" ? "ELV-" : "EST-");
      state.rows.push({ id: pref + String(state.rows.length + 1).padStart(2, "0"), localName: "", dept: T.grpLbl + " A", posStr: "", negStr: "", metaStr: "" });
      renderEditor();
      recompute();
    });
    q("#bsRunBtn").addEventListener("click", recompute);
    q("#bsPaperBtn").addEventListener("click", function () {
      var html = S.buildPaperSurveyHtml(state.rows.map(function (r) { return r.id; }), lang);
      var w = window.open("", "_blank");
      if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    });
    q("#bsCsvIn").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var rd = new FileReader();
      rd.onload = function () {
        var lines = String(rd.result || "").replace(/\r\n/g, "\n").split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
        if (lines.length < 4) return;
        var delim = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].indexOf(";") >= 0 ? ";" : ",");
        var parsed = [];
        for (var i = 1; i < lines.length; i++) {
          var cols = lines[i].split(delim).map(function (c) { return c.replace(/^"|"$/g, "").trim(); });
          if (!cols[0]) continue;
          parsed.push({ id: cols[0], localName: "", dept: cols[1] || (T.grpLbl + " A"), posStr: cols[2] || "", negStr: cols[3] || "", metaStr: cols[4] || "" });
        }
        if (parsed.length >= 3) { state.rows = parsed; renderEditor(); recompute(); }
      };
      rd.readAsText(file);
    });

    rootEl.querySelectorAll(".bs-tab").forEach(function (tb) {
      tb.addEventListener("click", function () {
        var id = tb.getAttribute("data-tab");
        rootEl.querySelectorAll(".bs-tab").forEach(function (x) { x.setAttribute("aria-selected", x === tb ? "true" : "false"); });
        rootEl.querySelectorAll(".bs-panel").forEach(function (p) { p.classList.toggle("active", p.id === "bsTab_" + id); });
      });
    });

    q("#bsKitBtn").addEventListener("click", function () {
      if (hasUnlock()) {
        generateDossierZip();
      } else if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        global.BivecPaywall.open({
          trigger: "sociogram_dossier_kit",
          studyTitle: T.packShort,
          onUnlock: function () {
            try { localStorage.setItem("bivec:unlock:sociogram_dossier_kit", "1"); } catch (e) {}
            generateDossierZip();
          }
        });
      } else {
        generateDossierZip();
      }
    });

    renderEditor();
    recompute();
  }

  global.BivecSociogramUI = { mount: mount, I18N: I18N };

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("bevRoot");
    if (root && root.getAttribute("data-tool") === "sociogram") {
      mount(root, root.getAttribute("data-lang") || document.documentElement.lang.slice(0, 2) || "en");
    }
  });
})(typeof window !== "undefined" ? window : globalThis);

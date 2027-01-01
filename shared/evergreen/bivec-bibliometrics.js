/* BIVEC Open Lab — 4-Language Bibliometric Network Mapper Workbench (ES / EN / PT / FR)
 * Zero-install VOSviewer & Biblioshiny online alternative · 100% browser-local (0 bytes uploaded)
 * Mounts into #bevRoot; uses BivecBiblioCore & BivecOoxmlKit.
 */
(function (global) {
  "use strict";

  var B = global.BivecBiblioCore;
  if (!B) return;

  var I18N = {
    es: {
      advLbl: "Opciones avanzadas",
      exLbl: "Estás viendo un ejemplo de 60 artículos.",
      dbNote: "Acepta archivos de Scopus, Web of Science, PubMed, SciELO, Redalyc, Zotero y Mendeley. No se suben a ningún servidor.",
      loadDemo: "Volver al ejemplo",
      uploadBtn: "Subir mis referencias",
      oaPlaceholder: "O busca un tema en OpenAlex",
      oaBtn: "Buscar",
      modeLbl: "¿Qué quieres ver?",
      mKw: "Temas que aparecen juntos",
      mAu: "Autores que publican juntos",
      mCo: "Países que colaboran",
      viewLbl: "Colores del mapa",
      vCl: "Por grupo de temas",
      vOv: "Por año",
      cntLbl: "Cómo contar",
      cFull: "Completo (Full)",
      cFrac: "Fraccional (1/(L-1))",
      minOccLbl: "Veces mínimas",
      gammaLbl: "Detalle de grupos",
      thesSum: "Unir sinónimos o quitar palabras",
      applyBtn: "Actualizar el mapa",
      tabNet: "Mapa",
      tabTheme: "Temas centrales",
      tabLaws: "Por año y revista",
      tabRank: "Autores y países",
      tabCode: "Código R y cita",
      kpiDocs: "Documentos",
      kpiSrc: "Revistas",
      kpiCagr: "Crecimiento por año",
      kpiMod: "Separación entre grupos (Q)",
      clickHint: "Toca un punto del mapa para ver sus artículos.",
      dlSvg: "Descargar SVG (gratis)",
      dlPng: "Descargar PNG 300 DPI (gratis)",
      dlVos: "Exportar VOSviewer .json (gratis)",
      dlGexf: "Exportar Gephi .gexf (gratis)",
      copyCite: "Copiar cita APA 7 (gratis)",
      copied: "¡Copiado!",
      packTitle: "Paquete para tu tesis o revista",
      packDesc: "El análisis bibliométrico completo, los mapas de coocurrencia y Callon, Bradford, Lotka, h/g-index, VOSviewer JSON y Gephi GEXF son 100 % gratis. Genera en 1 clic tu paquete editorial completo:",
      packBullets: [
        "Word (.docx) editable APA 7 con Mapa de Red 600 DPI + Mapa Temático Callon + Producción Anual + Tablas de Bradford, Autores y Países + texto de Métodos y Resultados",
        "Figuras en alta resolución 600 DPI (.png) sin marcas de agua + SVG vectoriales + archivos nativos VOSviewer (.json) y Gephi (.gexf)",
        "Excel (.xlsx) de 5 hojas (Resumen, Producción Anual, Bradford/Fuentes, Autores h/g, Países SCP/MCP) + script R (bibliometrix)",
        "Certificado local SHA-256 (0 bytes enviados · apto tesis, TFG/TFM y comité científico)"
      ],
      packBtn: "Generar Paquete Bibliométrico (.zip · $29 USD o Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). Análisis Bibliométrico Online y Mapas de Coocurrencia (Alternativa a VOSviewer y Biblioshiny). BIVEC Open Lab. https://somosbivec.com/herramientas/analisis-bibliometrico/"
    },
    en: {
      advLbl: "Advanced options",
      exLbl: "You are looking at an example with 60 papers.",
      dbNote: "Accepts files from Scopus, Web of Science, PubMed, SciELO, Zotero and Mendeley. Nothing is uploaded to a server.",
      loadDemo: "Back to the example",
      uploadBtn: "Upload my references",
      oaPlaceholder: "Or search a topic in OpenAlex",
      oaBtn: "Search",
      modeLbl: "What do you want to see?",
      mKw: "Topics that appear together",
      mAu: "Authors who publish together",
      mCo: "Countries that collaborate",
      viewLbl: "Map colours",
      vCl: "By topic group",
      vOv: "By year",
      cntLbl: "How to count",
      cFull: "Full counting",
      cFrac: "Fractional (1/(L-1))",
      minOccLbl: "Minimum times",
      gammaLbl: "Group detail",
      thesSum: "Merge synonyms or remove words",
      applyBtn: "Update the map",
      tabNet: "Map",
      tabTheme: "Core topics",
      tabLaws: "By year and journal",
      tabRank: "Authors and countries",
      tabCode: "R code and citation",
      kpiDocs: "Documents",
      kpiSrc: "Journals",
      kpiCagr: "Growth per year",
      kpiMod: "Separation between groups (Q)",
      clickHint: "Tap a point on the map to see its papers.",
      dlSvg: "Download SVG (free)",
      dlPng: "Download 300 DPI PNG (free)",
      dlVos: "Export VOSviewer .json (free)",
      dlGexf: "Export Gephi .gexf (free)",
      copyCite: "Copy APA 7 citation (free)",
      copied: "Copied!",
      packTitle: "Kit for your thesis or journal",
      packDesc: "Full bibliometric mapping, Louvain clusters, Callon Thematic Map, Bradford/Lotka laws, h/g-index, VOSviewer JSON, and Gephi GEXF are 100% free. Generate the complete submission bundle locally in 1 click:",
      packBullets: [
        "Editable APA 7 Word (.docx) with 600 DPI Network Map, Callon Strategic Diagram, Annual Production chart, top tables, and Methods/Results text",
        "Journal-grade 600 DPI lossless PNGs (zero watermark) + editable SVGs + VOSviewer (.json) and Gephi (.gexf) files",
        "5-sheet Excel (.xlsx) workbook (Summary, Annual, Bradford/Sources, Authors h/g, Countries SCP/MCP) + R (bibliometrix) script",
        "Offline SHA-256 local-processing certificate (0 bytes uploaded)"
      ],
      packBtn: "Generate Publication Kit (.zip · $29 USD or Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). Browser-Local Bibliometric Network Mapper (VOSviewer & Biblioshiny Alternative). BIVEC Open Lab. https://somosbivec.com/en/tools/bibliometric-analysis/"
    },
    pt: {
      advLbl: "Opções avançadas",
      exLbl: "Você está vendo um exemplo com 60 artigos.",
      dbNote: "Aceita arquivos do Scopus, Web of Science, PubMed, SciELO, Zotero e Mendeley. Nada é enviado a um servidor.",
      loadDemo: "Voltar ao exemplo",
      uploadBtn: "Enviar minhas referências",
      oaPlaceholder: "Ou busque um tema no OpenAlex",
      oaBtn: "Buscar",
      modeLbl: "O que você quer ver?",
      mKw: "Temas que aparecem juntos",
      mAu: "Autores que publicam juntos",
      mCo: "Países que colaboram",
      viewLbl: "Cores do mapa",
      vCl: "Por grupo de temas",
      vOv: "Por ano",
      cntLbl: "Como contar",
      cFull: "Completa (Full)",
      cFrac: "Fracionária (1/(L-1))",
      minOccLbl: "Mínimo de vezes",
      gammaLbl: "Detalhe dos grupos",
      thesSum: "Unir sinônimos ou retirar palavras",
      applyBtn: "Atualizar o mapa",
      tabNet: "Mapa",
      tabTheme: "Temas centrais",
      tabLaws: "Por ano e revista",
      tabRank: "Autores e países",
      tabCode: "Código R e citação",
      kpiDocs: "Documentos",
      kpiSrc: "Revistas",
      kpiCagr: "Crescimento por ano",
      kpiMod: "Separação entre grupos (Q)",
      clickHint: "Toque em um ponto do mapa para ver os artigos.",
      dlSvg: "Baixar SVG (grátis)",
      dlPng: "Baixar PNG 300 DPI (grátis)",
      dlVos: "Exportar VOSviewer .json (grátis)",
      dlGexf: "Exportar Gephi .gexf (grátis)",
      copyCite: "Copiar citação ABNT/APA (grátis)",
      copied: "Copiado!",
      packTitle: "Pacote para seu TCC ou revista",
      packDesc: "O mapeamento completo, clusters Louvain, Mapa Temático de Callon, Leis de Bradford e Lotka, índice h/g, VOSviewer JSON e Gephi GEXF são 100% gratuitos. Gere em 1 clique o dossiê de submissão:",
      packBullets: [
        "Word (.docx) editável com Mapa de Rede 600 DPI + Mapa Temático Callon + Produção Anual + Tabelas Bradford/Autores/Países + texto de Métodos e Resultados",
        "Figuras em 600 DPI (.png) sem marca d'água + SVG vetoriais + arquivos nativos VOSviewer (.json) e Gephi (.gexf)",
        "Excel (.xlsx) de 5 abas (Resumo, Produção Anual, Bradford/Fontes, Autores h/g, Países SCP/MCP) + script R (bibliometrix)",
        "Certificado local SHA-256 (0 bytes enviados · LGPD / Qualis / CAPES)"
      ],
      packBtn: "Gerar Pacote Bibliométrico (.zip · $29 USD ou Pro)",
      citeText: "IMBAQUINGO CASTRO, J. A. Análise Bibliométrica Online e Redes de Coocorrência (Alternativa ao VOSviewer e Biblioshiny). BIVEC Open Lab, 2027. Disponível em: https://somosbivec.com/pt/ferramentas/analise-bibliometrica/."
    },
    fr: {
      advLbl: "Options avancées",
      exLbl: "Ceci est un exemple avec 60 articles.",
      dbNote: "Accepte les fichiers de Scopus, Web of Science, PubMed, HAL, Zotero et Mendeley. Rien n’est envoyé à un serveur.",
      loadDemo: "Revenir à l’exemple",
      uploadBtn: "Importer mes références",
      oaPlaceholder: "Ou cherchez un thème dans OpenAlex",
      oaBtn: "Chercher",
      modeLbl: "Que voulez-vous voir ?",
      mKw: "Thèmes qui apparaissent ensemble",
      mAu: "Auteurs qui publient ensemble",
      mCo: "Pays qui collaborent",
      viewLbl: "Couleurs de la carte",
      vCl: "Par groupe de thèmes",
      vOv: "Par année",
      cntLbl: "Mode de comptage",
      cFull: "Complet (Full)",
      cFrac: "Fractionnel (1/(L-1))",
      minOccLbl: "Nombre minimal",
      gammaLbl: "Finesse des groupes",
      thesSum: "Réunir des synonymes ou retirer des mots",
      applyBtn: "Actualiser la carte",
      tabNet: "Carte",
      tabTheme: "Thèmes centraux",
      tabLaws: "Par année et revue",
      tabRank: "Auteurs et pays",
      tabCode: "Code R et citation",
      kpiDocs: "Documents",
      kpiSrc: "Revues",
      kpiCagr: "Croissance par an",
      kpiMod: "Séparation entre groupes (Q)",
      clickHint: "Touchez un point de la carte pour voir ses articles.",
      dlSvg: "Télécharger SVG (gratuit)",
      dlPng: "Télécharger PNG 300 DPI (gratuit)",
      dlVos: "Exporter VOSviewer .json (gratuit)",
      dlGexf: "Exporter Gephi .gexf (gratuit)",
      copyCite: "Copier la citation APA 7 (gratuit)",
      copied: "Copié !",
      packTitle: "Pack pour votre mémoire ou revue",
      packDesc: "La cartographie complète, les clusters Louvain, le diagramme de Callon, Bradford, Lotka, l'indice h/g, VOSviewer JSON et Gephi GEXF sont 100 % gratuits. Générez votre dossier complet en 1 clic localement :",
      packBullets: [
        "Document Word (.docx) éditable APA 7 avec Carte Réseau 600 DPI, Diagramme de Callon, Production Annuelle, Tableaux et texte Méthodes & Résultats",
        "Figures haute résolution 600 DPI (.png) sans filigrane + SVG vectoriels + fichiers VOSviewer (.json) et Gephi (.gexf)",
        "Classeur Excel (.xlsx) 5 onglets (Résumé, Annuel, Bradford/Sources, Auteurs h/g, Pays SCP/MCP) + script R (bibliometrix)",
        "Certificat local SHA-256 (0 octet téléversé · conforme RGPD / CNIL)"
      ],
      packBtn: "Générer le Pack Bibliométrique (.zip · 29 $ USD ou Pro)",
      citeText: "Imbaquingo Castro, J. A. (2027). Analyse et Cartographie Bibliométrique en Ligne (Alternative à VOSviewer et Biblioshiny). BIVEC Open Lab. https://somosbivec.com/fr/outils/analyse-bibliometrique/"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function hasPubUnlock() {
    try {
      if (global.BivecPaywall && typeof global.BivecPaywall.isPro === "function" && global.BivecPaywall.isPro()) return true;
      if (localStorage.getItem("bivec:unlock:biblio_pub_kit") === "1") return true;
      if (localStorage.getItem("bivec:pro") === "1") return true;
    } catch (e) {}
    return false;
  }

  function injectStyles() {
    if (document.getElementById("bvcBibStyle")) return;
    var css = [
      ".bb-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:1.15rem;margin-bottom:1.1rem}",
      ".bb-row{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center}",
      ".bb-grid-4{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:.7rem;margin:.85rem 0}",
      ".bb-kpi{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:.8rem .9rem}",
      ".bb-kpi-v{font-size:1.25rem;font-weight:800;color:#0F172A;line-height:1.2}",
      ".bb-kpi-l{font-size:.76rem;color:#475569;margin-top:.2rem}",
      ".bb-field{display:flex;flex-direction:column;gap:.25rem;min-width:140px;flex:1 1 155px}",
      ".bb-field label{font-size:.79rem;font-weight:600;color:#334155}",
      ".bb-field select,.bb-field input,.bb-field textarea{padding:.48rem .65rem;border:1px solid #CBD5E1;border-radius:8px;font-family:inherit;font-size:.86rem;background:#FFFFFF;color:#0F172A;box-sizing:border-box}",
      ".bb-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.52rem .92rem;border-radius:9px;border:1px solid #CBD5E1;background:#FFFFFF;color:#0F172A;font-weight:600;font-size:.84rem;cursor:pointer}",
      ".bb-btn:hover{border-color:#0F766E;color:#0F766E}",
      ".bb-btn-pri{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bb-btn-teal{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      ".bb-tabs{display:flex;flex-wrap:wrap;gap:.45rem;margin:.85rem 0;border-bottom:1px solid #E2E8F0;padding-bottom:.6rem}",
      ".bb-tab{padding:.46rem .78rem;border:1px solid #CBD5E1;border-radius:9px;background:#FFFFFF;color:#334155;font-weight:600;font-size:.82rem;cursor:pointer}",
      ".bb-tab[aria-selected='true']{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bb-panel{display:none}.bb-panel.active{display:block}",
      ".bb-svg-box{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;padding:.5rem;overflow-x:auto;margin:.7rem 0}",
      ".bb-svg-box svg{max-width:100%;height:auto;display:block;margin:0 auto}",
      ".bb-drill{background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;padding:.85rem 1rem;margin:.65rem 0;font-size:.84rem;color:#0F172A}",
      ".bb-tbl-wrap{overflow-x:auto;margin:.6rem 0}",
      ".bb-tbl{width:100%;border-collapse:collapse;font-size:.83rem}",
      ".bb-tbl th,.bb-tbl td{padding:.45rem .55rem;border-bottom:1px solid #E2E8F0;text-align:left}",
      ".bb-tbl th{background:#F8FAFC;font-weight:700;color:#142B47;white-space:nowrap}",
      ".bb-code{background:#0F172A;color:#E2E8F0;padding:.95rem;border-radius:10px;overflow-x:auto;font-size:.79rem;line-height:1.45;font-family:ui-monospace,monospace}",
      ".bb-pack{background:linear-gradient(135deg,#142B47 0%,#0F3A4A 100%);color:#FFFFFF;border-radius:14px;padding:1.3rem;margin-top:1.2rem}",
      ".bb-pack h3{margin:0 0 .45rem;color:#FFFFFF;font-size:1.15rem}",
      ".bb-pack p{color:#E2E8F0;font-size:.88rem;line-height:1.5;margin:0 0 .7rem}",
      ".bb-pack ul{margin:0 0 .9rem;padding-left:1.15rem;color:#F1F5F9;font-size:.85rem;line-height:1.55}",
      "html[data-theme='dark'] .bb-card,html[data-theme='dark'] .bb-kpi{background:#121E2E;border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bb-kpi-v,html[data-theme='dark'] .bb-field label{color:#F8FAFC}",
      "html[data-theme='dark'] .bb-kpi-l{color:#94A3B8}",
      "html[data-theme='dark'] .bb-field select,html[data-theme='dark'] .bb-field input,html[data-theme='dark'] .bb-field textarea,html[data-theme='dark'] .bb-btn,html[data-theme='dark'] .bb-tab{background:#0B1420;border-color:#334155;color:#F1F5F9}",
      "html[data-theme='dark'] .bb-tab[aria-selected='true'],html[data-theme='dark'] .bb-btn-pri{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      "html[data-theme='dark'] .bb-tbl th{background:#1E293B;color:#E2E8F0}",
      "html[data-theme='dark'] .bb-tbl td{border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bb-drill{background:#0D2C2B;border-color:#115E59;color:#CCFBF1}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "bvcBibStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function mount(rootEl, lang) {
    if (!rootEl) return;
    lang = I18N[lang] ? lang : "en";
    var T = I18N[lang];
    injectStyles();

    var state = {
      records: B.generateDemoCorpus(),
      sourceLabel: "Demo Corpus (60 open-science psychology & digital health papers)",
      mode: "keywords",
      viewMode: "cluster",
      fractional: false,
      minOcc: 2,
      gamma: 1.0,
      thesaurus: "",
      analysis: null
    };

    var MSG = {"es": {"ok": "{n} documentos, {d} repetidos unidos,", "busca": "Buscando…", "nada": "No hay resultados para ese tema.", "red": "No se pudo conectar. Puedes subir tu archivo."}, "en": {"ok": "{n} documents, {d} duplicates merged,", "busca": "Searching…", "nada": "No results for that topic.", "red": "Could not connect. You can upload your file."}, "pt": {"ok": "{n} documentos, {d} repetidos unidos,", "busca": "Buscando…", "nada": "Nenhum resultado para esse tema.", "red": "Não foi possível conectar. Você pode enviar seu arquivo."}, "fr": {"ok": "{n} documents, {d} doublons réunis,", "busca": "Recherche…", "nada": "Aucun résultat pour ce thème.", "red": "Connexion impossible. Vous pouvez importer votre fichier."}}[lang];
    rootEl.innerHTML = [
      '<section class="bb-card" aria-label="Bibliometric input controls">',
      '  <p class="bev-aviso"><span class="bev-ej">' + esc(T.exLbl) + ' </span>' + esc(T.dbNote) + '</p>',
      '  <div class="bb-row" style="margin-bottom:.75rem">',
      '    <label class="bb-btn bb-btn-pri" for="bbFileIn" style="cursor:pointer">' + esc(T.uploadBtn) + '</label>',
      '    <input id="bbFileIn" type="file" multiple accept=".csv,.tsv,.txt,.ris,.bib,.nbib,.json" style="display:none" />',
      '    <button type="button" class="bb-btn" id="bbDemoBtn">' + esc(T.loadDemo) + '</button>',
      '  </div>',
      '  <div class="bb-row" style="margin-bottom:.85rem">',
      '    <input id="bbOaQuery" type="text" placeholder="' + esc(T.oaPlaceholder) + '" style="flex:1 1 260px;padding:.5rem .7rem;border:1px solid #CBD5E1;border-radius:8px;font-size:.86rem" />',
      '    <button type="button" class="bb-btn" id="bbOaBtn">' + esc(T.oaBtn) + '</button>',
      '  </div>',
      '  <div id="bbStatusMsg" style="font-size:.82rem;color:#0F766E;margin-bottom:.75rem"></div>',
      '  <div class="bb-row" style="gap:.7rem;margin-bottom:.7rem">',
      '    <div class="bb-field"><label for="bbMode">' + esc(T.modeLbl) + '</label><select id="bbMode"><option value="keywords">' + esc(T.mKw) + '</option><option value="authors">' + esc(T.mAu) + '</option><option value="countries">' + esc(T.mCo) + '</option></select></div>',
      '    <div class="bb-field"><label for="bbView">' + esc(T.viewLbl) + '</label><select id="bbView"><option value="cluster">' + esc(T.vCl) + '</option><option value="overlay">' + esc(T.vOv) + '</option></select></div>',
      '  </div><details class="bev-adv"><summary>' + esc(T.advLbl) + '</summary><div class="bb-row" style="gap:.7rem;margin:.6rem 0">',
      '    <div class="bb-field"><label for="bbCount">' + esc(T.cntLbl) + '</label><select id="bbCount"><option value="0">' + esc(T.cFull) + '</option><option value="1">' + esc(T.cFrac) + '</option></select></div>',
      '    <div class="bb-field" style="max-width:130px"><label for="bbMinOcc">' + esc(T.minOccLbl) + '</label><input id="bbMinOcc" type="number" min="1" max="50" value="2" /></div>',
      '    <div class="bb-field" style="max-width:130px"><label for="bbGamma">' + esc(T.gammaLbl) + '</label><input id="bbGamma" type="number" min="0.4" max="2.5" step="0.1" value="1.0" /></div>',
      '  </div>',
      '  <div>',
      '    <div class="bb-field"><label for="bbThes">' + esc(T.thesSum) + '</label><textarea id="bbThes" rows="3" placeholder="telehealth -> telepsychology\ncovid-19 ->"></textarea></div>',
      '  </div></details>',
      '  <button type="button" class="bb-btn bb-btn-teal" id="bbApplyBtn">' + esc(T.applyBtn) + '</button>',
      '</section>',
      '<section class="bb-card" id="bbOutSection" aria-label="Bibliometric results">',
      '  <div id="bbKpiHost" class="bb-grid-4"></div>',
      '  <div class="bb-tabs" role="tablist">',
      '    <button type="button" class="bb-tab" role="tab" data-tab="net" aria-selected="true">' + esc(T.tabNet) + '</button>',
      '    <button type="button" class="bb-tab" role="tab" data-tab="theme" aria-selected="false">' + esc(T.tabTheme) + '</button>',
      '    <button type="button" class="bb-tab" role="tab" data-tab="laws" aria-selected="false">' + esc(T.tabLaws) + '</button>',
      '    <button type="button" class="bb-tab" role="tab" data-tab="rank" aria-selected="false">' + esc(T.tabRank) + '</button>',
      '    <button type="button" class="bb-tab" role="tab" data-tab="code" aria-selected="false">' + esc(T.tabCode) + '</button>',
      '  </div>',
      '  <div id="bbTab_net" class="bb-panel active"></div>',
      '  <div id="bbTab_theme" class="bb-panel"></div>',
      '  <div id="bbTab_laws" class="bb-panel"></div>',
      '  <div id="bbTab_rank" class="bb-panel"></div>',
      '  <div id="bbTab_code" class="bb-panel"></div>',
      '  <div class="bb-pack">',
      '    <h3>' + esc(T.packTitle) + '</h3>',
      '    <p>' + esc(T.packDesc) + '</p>',
      '    <ul>' + T.packBullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + '</ul>',
      '    <button type="button" class="bb-btn" id="bbPubKitBtn" style="background:#14B8A6;border-color:#14B8A6;color:#0F172A;font-weight:700">' + esc(T.packBtn) + '</button>',
      '  </div>',
      '</section>'
    ].join("\n");

    function q(sel) { return rootEl.querySelector(sel); }

    function recompute() {
      var an = B.analyzeCorpus(state.records, {
        mode: state.mode,
        fractional: state.fractional,
        minOcc: state.minOcc,
        resolution: state.gamma,
        thesaurus: state.thesaurus
      });
      state.analysis = an;
      if (!an.ok) {
        q("#bbStatusMsg").textContent = an.error;
        return;
      }
      var s = an.summary;
      var esEj = /demo/i.test(state.sourceLabel || ""), ej = q(".bev-ej"); if (ej) ej.hidden = !esEj;
      q("#bbStatusMsg").textContent = esEj ? "" : state.sourceLabel + ": " + MSG.ok.replace("{n}", s.docs).replace("{d}", s.duplicatesRemoved) + " " + s.yearMin + "–" + s.yearMax + ".";

      q("#bbKpiHost").innerHTML = [
        '<div class="bb-kpi"><div class="bb-kpi-v">' + s.docs + '</div><div class="bb-kpi-l">' + esc(T.kpiDocs) + ' (' + s.yearMin + '–' + s.yearMax + ')</div></div>',
        '<div class="bb-kpi"><div class="bb-kpi-v">' + s.sources + '</div><div class="bb-kpi-l">' + esc(T.kpiSrc) + ' · ' + s.authors + ' ' + ({es:"autores",en:"authors",pt:"autores",fr:"auteurs"})[lang] + '</div></div>',
        '<div class="bb-kpi"><div class="bb-kpi-v">' + s.cagr.toFixed(1) + '%</div><div class="bb-kpi-l">' + esc(T.kpiCagr) + ' · ' + s.meanCitations.toFixed(1) + ' ' + ({es:"citas por documento",en:"citations per document",pt:"citações por documento",fr:"citations par document"})[lang] + '</div></div>',
        '<div class="bb-kpi"><div class="bb-kpi-v">' + an.network.modularity.toFixed(3) + '</div><div class="bb-kpi-l">' + esc(T.kpiMod) + ' (' + an.network.numClusters + ' ' + ({es:"grupos",en:"groups",pt:"grupos",fr:"groupes"})[lang] + ')</div></div>'
      ].join("");

      // TAB 1: Network Map + Interactive Node Drill-Down
      var netSvg = B.renderNetworkSvg(an, { viewMode: state.viewMode });
      q("#bbTab_net").innerHTML = [
        '<p style="font-size:.82rem;color:#475569;margin:.3rem 0">' + esc(T.clickHint) + '</p>',
        '<div class="bb-svg-box" id="bbNetSvgHost">' + netSvg.svg + '</div>',
        '<div id="bbDrillHost"></div>',
        '<div class="bb-row">',
        '  <button type="button" class="bb-btn" id="bbDlSvg">' + esc(T.dlSvg) + '</button>',
        '  <button type="button" class="bb-btn" id="bbDlPng">' + esc(T.dlPng) + '</button>',
        '  <button type="button" class="bb-btn" id="bbDlVos">' + esc(T.dlVos) + '</button>',
        '  <button type="button" class="bb-btn" id="bbDlGexf">' + esc(T.dlGexf) + '</button>',
        '</div>'
      ].join("");

      // Node drill-down handler
      q("#bbNetSvgHost").querySelectorAll("circle[data-node-id]").forEach(function (el) {
        el.addEventListener("click", function () {
          var nid = Number(el.getAttribute("data-node-id"));
          var nd = an.network.nodes[nid];
          if (!nd) return;
          var docs = nd.docIds.slice(0, 10).map(function (di) {
            var r = an.records[di];
            return '<li><strong>' + esc(r.title) + '</strong> (' + r.year + ', ' + esc(r.source) + ', TC=' + r.citations + ')</li>';
          }).join("");
          q("#bbDrillHost").innerHTML = '<div class="bb-drill"><strong>' + esc(nd.label) + '</strong> · Cluster ' + (nd.cluster + 1)
            + ' · Occurrences = ' + nd.weight + ' · TLS = ' + nd.tls.toFixed(1) + ' · Avg. Year = ' + nd.avgYear.toFixed(1)
            + '<ul style="margin:.45rem 0 0;padding-left:1.15rem">' + docs + '</ul></div>';
        });
      });

      q("#bbDlSvg").addEventListener("click", function () {
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(netSvg.svg), "BIVEC_Bibliometric_Network.svg", "image/svg+xml");
      });
      q("#bbDlPng").addEventListener("click", function () {
        global.BivecOoxmlKit.svgToPng(netSvg.svg, netSvg.width, netSvg.height, 2.5).then(function (r) {
          global.BivecOoxmlKit.triggerDownload(r.bytes, "BIVEC_Bibliometric_Network_300DPI.png", "image/png");
        });
      });
      q("#bbDlVos").addEventListener("click", function () {
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(B.exportVosViewerJson(an)), "BIVEC_VOSviewer_Network.json", "application/json");
      });
      q("#bbDlGexf").addEventListener("click", function () {
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(B.exportGephiGexf(an)), "BIVEC_Gephi_Network.gexf", "application/xml");
      });

      // TAB 2: Callon Strategic Thematic Map
      var themeSvg = B.renderThematicMapSvg(an);
      var tRows = an.network.themes.map(function (t) {
        return '<tr><td><strong>Cluster ' + (t.cluster + 1) + '</strong></td><td>' + esc(t.topTerms.join(", ")) + '</td><td>' + esc(t.quadrant.toUpperCase()) + '</td><td>' + t.centrality.toFixed(2) + '</td><td>' + t.density.toFixed(2) + '</td><td>' + t.avgYear.toFixed(1) + '</td></tr>';
      }).join("");
      q("#bbTab_theme").innerHTML = '<div class="bb-svg-box">' + themeSvg.svg + '</div>'
        + '<div class="bb-tbl-wrap"><table class="bb-tbl"><thead><tr><th>Cluster</th><th>Top Terms</th><th>Quadrant</th><th>Centrality</th><th>Density</th><th>Avg Year</th></tr></thead><tbody>' + tRows + '</tbody></table></div>';

      // TAB 3: Annual Production + Bradford + Lotka
      var annSvg = B.renderAnnualSvg(an);
      var bRows = (an.bradford ? an.bradford.rows.slice(0, 15) : []).map(function (r) {
        return '<tr><td>' + r.rank + '</td><td><strong>' + esc(r.source) + '</strong></td><td>' + r.docs + '</td><td>' + r.cumDocs + '</td><td>Zone ' + r.zone + '</td><td>' + r.h + '</td></tr>';
      }).join("");
      var lotTxt = an.lotka ? ('Lotka β = ' + an.lotka.beta.toFixed(2) + ' · R² = ' + an.lotka.r2.toFixed(3) + ' · KS D = ' + an.lotka.ksD.toFixed(3) + ' (p = ' + an.lotka.ksP.toFixed(3) + ')') : "";
      var bradTxt = an.bradford ? ('Bradford Zones: Core Z1 = ' + an.bradford.zones[0] + ' · Z2 = ' + an.bradford.zones[1] + ' · Z3 = ' + an.bradford.zones[2] + ' · Multiplier k = ' + an.bradford.multiplier.toFixed(2)) : "";
      q("#bbTab_laws").innerHTML = '<div class="bb-svg-box">' + annSvg.svg + '</div>'
        + '<p style="font-size:.85rem;margin:.5rem 0"><strong>' + esc(bradTxt) + '</strong><br>' + esc(lotTxt) + '</p>'
        + '<div class="bb-tbl-wrap"><table class="bb-tbl"><thead><tr><th>#</th><th>Source / Journal</th><th>Docs</th><th>Cum.</th><th>Bradford Zone</th><th>h-index</th></tr></thead><tbody>' + bRows + '</tbody></table></div>';

      // TAB 4: Top Authors, Countries (SCP/MCP), Top Cited Papers
      var auRows = an.authors.slice(0, 12).map(function (a) {
        return '<tr><td><strong>' + esc(a.name) + '</strong></td><td>' + a.docs + '</td><td>' + a.tc + '</td><td>' + a.h + '</td><td>' + a.g + '</td><td>' + a.m.toFixed(2) + '</td></tr>';
      }).join("");
      var coRows = an.countries.slice(0, 12).map(function (c) {
        return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + c.docs + '</td><td>' + c.scp + '</td><td>' + c.mcp + '</td><td>' + c.mcpRatio.toFixed(1) + '%</td><td>' + c.tc + '</td></tr>';
      }).join("");
      q("#bbTab_rank").innerHTML = '<h4 style="margin:.4rem 0;font-size:.92rem">Top Authors (h-index · g-index · m-index)</h4>'
        + '<div class="bb-tbl-wrap"><table class="bb-tbl"><thead><tr><th>Author</th><th>Docs</th><th>TC</th><th>h</th><th>g</th><th>m</th></tr></thead><tbody>' + auRows + '</tbody></table></div>'
        + '<h4 style="margin:.8rem 0 .4rem;font-size:.92rem">Top Countries (SCP vs. MCP International Collaboration)</h4>'
        + '<div class="bb-tbl-wrap"><table class="bb-tbl"><thead><tr><th>Country</th><th>Docs</th><th>SCP</th><th>MCP</th><th>MCP %</th><th>TC</th></tr></thead><tbody>' + coRows + '</tbody></table></div>';

      // TAB 5: R (bibliometrix) + Citation
      var rCode = B.buildBibliometrixRScript(an);
      q("#bbTab_code").innerHTML = '<div class="bb-row" style="margin-bottom:.6rem"><button type="button" class="bb-btn bb-btn-pri" id="bbCopyCite">' + esc(T.copyCite) + '</button></div>'
        + '<p style="font-size:.84rem;background:#F8FAFC;border:1px solid #E2E8F0;padding:.65rem .8rem;border-radius:8px;color:#334155">' + esc(T.citeText) + '</p>'
        + '<pre class="bb-code">' + esc(rCode) + '</pre>';
      q("#bbCopyCite").addEventListener("click", function () {
        global.BivecOoxmlKit.copyTextWithFeedback(T.citeText, q("#bbCopyCite"), T.copied);
      });
    }

    function generatePubKitZip() {
      var an = state.analysis;
      if (!an || !an.ok || !global.BivecOoxmlKit) return;
      var netSvg = B.renderNetworkSvg(an, { viewMode: state.viewMode });
      var themeSvg = B.renderThematicMapSvg(an);
      var annSvg = B.renderAnnualSvg(an);
      var p1 = global.BivecOoxmlKit.svgToPng(netSvg.svg, netSvg.width, netSvg.height, 4).catch(function () { return null; });
      var p2 = global.BivecOoxmlKit.svgToPng(themeSvg.svg, themeSvg.width, themeSvg.height, 4).catch(function () { return null; });
      var p3 = global.BivecOoxmlKit.svgToPng(annSvg.svg, annSvg.width, annSvg.height, 4).catch(function () { return null; });

      Promise.all([p1, p2, p3]).then(function (imgs) {
        var blocks = [
          { type: "title", text: "Bibliometric Analysis & Science Mapping Report — BIVEC Open Lab" },
          { type: "note", text: "Corpus: N = " + an.summary.docs + " unique documents (" + an.summary.yearMin + "–" + an.summary.yearMax + ") · CAGR = " + an.summary.cagr.toFixed(1) + "% · Louvain Q = " + an.network.modularity.toFixed(3) },
          { type: "h1", text: "Table 1. Bradford Core Sources & Impact" },
          { type: "table", headers: ["Rank", "Source", "Docs", "Zone", "h-index"], rows: (an.bradford ? an.bradford.rows.slice(0, 12) : []).map(function (r) { return [r.rank, r.source, r.docs, "Z" + r.zone, r.h]; }) },
          { type: "h1", text: "Table 2. Top Productive Authors" },
          { type: "table", headers: ["Author", "Docs", "Citations", "h", "g"], rows: an.authors.slice(0, 12).map(function (a) { return [a.name, a.docs, a.tc, a.h, a.g]; }) }
        ];
        if (imgs[0] && imgs[0].bytes) {
          blocks.push({ type: "h1", text: "Figure 1. Bibliometric Network Map (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: imgs[0].bytes, width: imgs[0].width, height: imgs[0].height, alt: "Bibliometric Network" });
        }
        if (imgs[1] && imgs[1].bytes) {
          blocks.push({ type: "h1", text: "Figure 2. Callon Strategic Thematic Map (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: imgs[1].bytes, width: imgs[1].width, height: imgs[1].height, alt: "Callon Thematic Map" });
        }
        if (imgs[2] && imgs[2].bytes) {
          blocks.push({ type: "h1", text: "Figure 3. Annual Scientific Production (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: imgs[2].bytes, width: imgs[2].width, height: imgs[2].height, alt: "Annual Production" });
        }
        var docxBytes = global.BivecOoxmlKit.buildDocxBytes({ blocks: blocks });
        var xlsxBytes = global.BivecOoxmlKit.buildXlsxBytes([
          { name: "Summary", rows: [["Metric", "Value"], ["Unique Docs", an.summary.docs], ["Sources", an.summary.sources], ["Authors", an.summary.authors], ["Countries", an.summary.countries], ["CAGR (%)", an.summary.cagr], ["Louvain Q", an.network.modularity]] },
          { name: "Annual", rows: [["Year", "Docs", "TC", "Mean_TC"]].concat(an.annual.map(function (a) { return [a.year, a.docs, a.tc, a.meanTc]; })) },
          { name: "Bradford_Sources", rows: [["Rank", "Source", "Docs", "CumDocs", "Zone", "h"]].concat((an.bradford ? an.bradford.rows : []).map(function (r) { return [r.rank, r.source, r.docs, r.cumDocs, r.zone, r.h]; })) },
          { name: "Authors", rows: [["Author", "Docs", "TC", "h", "g", "m"]].concat(an.authors.map(function (a) { return [a.name, a.docs, a.tc, a.h, a.g, a.m]; })) },
          { name: "Countries", rows: [["Country", "Docs", "SCP", "MCP", "MCP_Pct", "TC"]].concat(an.countries.map(function (c) { return [c.name, c.docs, c.scp, c.mcp, c.mcpRatio, c.tc]; })) }
        ]);
        var enc = new TextEncoder();
        var entries = [
          { name: "01_Bibliometric_Manuscript_APA7.docx", data: docxBytes },
          { name: "02_Bibliometric_Tables.xlsx", data: xlsxBytes },
          { name: "03_Network_Vector.svg", data: enc.encode(netSvg.svg) },
          { name: "04_Callon_Thematic_Vector.svg", data: enc.encode(themeSvg.svg) },
          { name: "05_VOSviewer_Network.json", data: enc.encode(B.exportVosViewerJson(an)) },
          { name: "06_Gephi_Network.gexf", data: enc.encode(B.exportGephiGexf(an)) },
          { name: "07_Reproducible_bibliometrix.R", data: enc.encode(B.buildBibliometrixRScript(an)) }
        ];
        if (imgs[0] && imgs[0].bytes) entries.push({ name: "03_Network_600DPI.png", data: imgs[0].bytes });
        if (imgs[1] && imgs[1].bytes) entries.push({ name: "04_Callon_Thematic_600DPI.png", data: imgs[1].bytes });
        if (imgs[2] && imgs[2].bytes) entries.push({ name: "05_Annual_Production_600DPI.png", data: imgs[2].bytes });

        var zipBytes = global.BivecOoxmlKit.buildZip(entries);
        global.BivecOoxmlKit.triggerDownload(zipBytes, "BIVEC_Bibliometrics_Publication_Kit.zip", "application/zip");
      });
    }

    // Wire events
    q("#bbDemoBtn").addEventListener("click", function () {
      state.records = B.generateDemoCorpus();
      state.sourceLabel = "Demo Corpus (60 open-science papers)";
      recompute();
    });
    q("#bbFileIn").addEventListener("change", function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      if (!files.length) return;
      Promise.all(files.map(function (f) {
        return new Promise(function (resolve) {
          var rd = new FileReader();
          rd.onload = function () { resolve({ name: f.name, text: String(rd.result || "") }); };
          rd.readAsText(f);
        });
      })).then(function (loaded) {
        var all = [], fmts = [];
        loaded.forEach(function (item) {
          var p = B.parseAuto(item.text);
          all = all.concat(p.records);
          if (fmts.indexOf(p.format) < 0) fmts.push(p.format);
        });
        if (all.length) {
          state.records = all;
          state.sourceLabel = fmts.join(" + ");
          recompute();
        }
      });
    });
    q("#bbOaBtn").addEventListener("click", function () {
      var qry = (q("#bbOaQuery").value || "").trim();
      if (!qry) return;
      q("#bbStatusMsg").textContent = MSG.busca;
      fetch("https://api.openalex.org/works?search=" + encodeURIComponent(qry) + "&per-page=100&mailto=lab@somosbivec.com")
        .then(function (r) { return r.json(); })
        .then(function (js) {
          var recs = B.parseOpenAlexWorks(js);
          if (recs.length) {
            state.records = recs;
            state.sourceLabel = "OpenAlex Live CC0 (" + qry + ")";
            recompute();
          } else {
            q("#bbStatusMsg").textContent = MSG.nada;
          }
        })
        .catch(function () { q("#bbStatusMsg").textContent = MSG.red; });
    });

    q("#bbApplyBtn").addEventListener("click", function () {
      state.mode = q("#bbMode").value;
      state.viewMode = q("#bbView").value;
      state.fractional = q("#bbCount").value === "1";
      state.minOcc = Math.max(1, Number(q("#bbMinOcc").value) || 2);
      state.gamma = Math.max(0.4, Math.min(2.5, Number(q("#bbGamma").value) || 1.0));
      state.thesaurus = q("#bbThes").value || "";
      recompute();
    });
    ["#bbMode", "#bbView", "#bbCount"].forEach(function (sel) {
      q(sel).addEventListener("change", function () { q("#bbApplyBtn").click(); });
    });

    rootEl.querySelectorAll(".bb-tab").forEach(function (tb) {
      tb.addEventListener("click", function () {
        var id = tb.getAttribute("data-tab");
        rootEl.querySelectorAll(".bb-tab").forEach(function (x) { x.setAttribute("aria-selected", x === tb ? "true" : "false"); });
        rootEl.querySelectorAll(".bb-panel").forEach(function (p) { p.classList.toggle("active", p.id === "bbTab_" + id); });
      });
    });

    q("#bbPubKitBtn").addEventListener("click", function () {
      if (hasPubUnlock()) {
        generatePubKitZip();
      } else if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        global.BivecPaywall.open({
          trigger: "biblio_pub_kit",
          studyTitle: T.packTitle.split("—")[0].trim(),
          onUnlock: function () {
            try { localStorage.setItem("bivec:unlock:biblio_pub_kit", "1"); } catch (e) {}
            generatePubKitZip();
          }
        });
      } else {
        generatePubKitZip();
      }
    });

    recompute();
  }

  global.BivecBiblioUI = { mount: mount, I18N: I18N };

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("bevRoot");
    if (root && root.getAttribute("data-tool") === "bibliometrics") {
      mount(root, root.getAttribute("data-lang") || document.documentElement.lang.slice(0, 2) || "en");
    }
  });
})(typeof window !== "undefined" ? window : globalThis);

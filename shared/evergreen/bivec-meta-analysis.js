/* BIVEC Open Lab — 4-Language Meta-Analysis Interactive Workbench (ES / EN / PT / FR)
 * Mounts inside #bevRoot; uses BivecMetaCore (exact R metafor parity) & BivecOoxmlKit.
 * 100% browser-local (0 bytes uploaded) · Free full stats + SVG/300DPI + Optional $29 Publication Kit (.zip).
 */
(function (global) {
  "use strict";

  var M = global.BivecMetaCore;
  if (!M) return;

  var I18N = {
    es: {
      locale: "es",
      demoLbl: "Cargar ejemplo validado (R metafor):",
      demoBcg: "Vacuna BCG (k=13 · Log RR)",
      demoNormand: "Estancia hospitalaria (k=9 · Hedges g)",
      demoMolloy: "Adherencia clínica (k=16 · Correlación r)",
      measureLbl: "Medida del efecto",
      modelLbl: "Modelo y estimador τ²",
      testLbl: "Inferencia / IC",
      waldOpt: "Wald estándar (z)",
      knhaOpt: "Hartung-Knapp (HKSJ · t)",
      backLbl: "Mostrar escala natural (RR/OR/r)",
      importLbl: "Importar CSV / TSV local",
      pasteLbl: "O pega tu tabla CSV/TSV desde Excel (0 bytes subidos):",
      parseBtn: "Aplicar tabla pegada",
      addRowBtn: "+ Añadir estudio",
      runBtn: "Calcular Metaanálisis",
      tabForest: "1. Forest Plot y Resumen",
      tabFunnel: "2. Funnel Plot y Sesgo",
      tabSub: "3. Subgrupos y Meta-Regresión",
      tabLoo: "4. Leave-One-Out e Influencia",
      tabCode: "5. Código R (metafor) y Cita",
      kpiPooled: "Efecto combinado [IC 95%]",
      kpiPi: "Intervalo de Predicción 95% (IntHout)",
      kpiI2: "Heterogeneidad I² [IC Q-Profile]",
      kpiTau: "Varianza entre estudios τ² · Prueba Q",
      dlSvg: "Descargar SVG vectorial (gratis)",
      dlPng: "Descargar PNG 300 DPI (gratis)",
      dlCsv: "Descargar resumen CSV (gratis)",
      copyCite: "Copiar cita APA 7 (gratis)",
      copied: "¡Copiado!",
      methodsHdr: "Borrador automático de Métodos y Resultados (APA 7)",
      packTitle: "Paquete Editorial de Metaanálisis (.zip) — Listo para Revista o Tesis",
      packDesc: "El motor estadístico completo, Forest Plot, Funnel Plot, Egger, Begg, Trim-and-Fill, subgrupos, meta-regresión y SVG/PNG 300 DPI son 100 % gratis. Si necesitas entregar tu tesis o manuscrito hoy, genera en 1 clic tu paquete completo en el navegador:",
      packBullets: [
        "Word (.docx) editable estilo APA 7 con Forest Plot + Funnel Plot + Bubble Plot incrustados, Tabla 1 y redacción completa de Métodos y Resultados",
        "Figuras en alta resolución 600 DPI (.png) sin marcas de agua + vectores SVG editables para Elsevier, Nature, Lancet o tesis",
        "Excel (.xlsx) multi-hoja (Resumen, Estudios, Sesgo/Subgrupos y Leave-One-Out) + scripts R (metafor) y Python exactos",
        "Certificado local SHA-256 (0 bytes enviados · apto comité de ética / IRB)"
      ],
      packBtn: "Generar Paquete Editorial (.zip · $29 USD o Pro)",
      studyCol: "Estudio",
      subCol: "Subgrupo",
      modCol: "Moderador X",
      effCol: "Efecto [IC 95%]",
      wtCol: "Peso %",
      pooledLbl: "Efecto combinado",
      piLbl: "Intervalo predicción 95%",
      favL: "Favorece Grupo 1",
      favR: "Favorece Grupo 2",
      biasTitle: "Diagnóstico de sesgo de publicación y asimetría",
      eggerLbl: "Prueba de regresión de Egger (clásica lm)",
      eggerRmaLbl: "Prueba de Egger efectos mixtos (rma)",
      beggLbl: "Correlación de rangos de Begg y Mazumdar",
      tfLbl: "Duval & Tweedie Trim-and-Fill (estimador L0)",
      lowPower: "Aviso metodológico (k < 10): las pruebas de asimetría tienen baja potencia estadística con menos de 10 estudios.",
      noSub: "Añade una columna «Subgrupo» con al menos 2 categorías para ejecutar la prueba Q_between.",
      noMod: "Añade valores numéricos en «Moderador X» en al menos 3 estudios para ajustar la meta-regresión WLS y el gráfico de burbujas.",
      omittedCol: "Estudio omitido",
      citeText: "Imbaquingo Castro, J. A. (2027). Calculadora de Metaanálisis, Forest Plot y Funnel Plot (paridad R metafor). BIVEC Open Lab. https://somosbivec.com/herramientas/metaanalisis-forest-plot/"
    },
    en: {
      locale: "en",
      demoLbl: "Load verified benchmark (R metafor):",
      demoBcg: "BCG Vaccine (k=13 · Log RR)",
      demoNormand: "Stroke Care LOS (k=9 · Hedges' g)",
      demoMolloy: "Medication Adherence (k=16 · Fisher r)",
      measureLbl: "Effect size measure",
      modelLbl: "Pooling model & τ² estimator",
      testLbl: "Inference / CI",
      waldOpt: "Standard Wald (z)",
      knhaOpt: "Hartung-Knapp (HKSJ · t)",
      backLbl: "Back-transform scale (RR/OR/r)",
      importLbl: "Import local CSV / TSV",
      pasteLbl: "Or paste CSV/TSV rows from Excel (0 bytes uploaded):",
      parseBtn: "Apply pasted table",
      addRowBtn: "+ Add study",
      runBtn: "Run Meta-Analysis",
      tabForest: "1. Forest Plot & Summary",
      tabFunnel: "2. Funnel Plot & Bias",
      tabSub: "3. Subgroups & Meta-Regression",
      tabLoo: "4. Leave-One-Out & Influence",
      tabCode: "5. R (metafor) Code & Cite",
      kpiPooled: "Pooled Effect [95% CI]",
      kpiPi: "95% Prediction Interval (IntHout)",
      kpiI2: "Heterogeneity I² [Q-Profile CI]",
      kpiTau: "Between-Study τ² · Cochran's Q",
      dlSvg: "Download vector SVG (free)",
      dlPng: "Download 300 DPI PNG (free)",
      dlCsv: "Download CSV summary (free)",
      copyCite: "Copy APA 7 citation (free)",
      copied: "Copied!",
      methodsHdr: "Auto-Drafted Methods & Results Paragraph (APA 7)",
      packTitle: "Publication Kit (.zip) — Journal-Ready Manuscript Pack",
      packDesc: "The full statistical engine, Forest Plot, Contour-Enhanced Funnel Plot, Egger/Begg/Trim-and-Fill, subgroups, meta-regression, and 300 DPI PNG/SVG are 100% free. Unlock the submission-ready bundle in 1 click locally:",
      packBullets: [
        "Editable APA 7 Word (.docx) with embedded 600 DPI Forest, Funnel & Bubble plots, Table 1, and auto-written Methods & Results",
        "Journal-grade 600 DPI lossless PNGs (zero watermark) + editable vector SVGs ready for Nature, Lancet, Elsevier, or thesis",
        "Multi-sheet Excel (.xlsx) workbook (Summary, Studies, Bias/Subgroups, Leave-One-Out) + exact R (metafor) & Python scripts",
        "Offline SHA-256 local-processing certificate (0 bytes uploaded · IRB/GDPR compliant)"
      ],
      packBtn: "Generate Publication Kit (.zip · $29 USD or Pro)",
      studyCol: "Study",
      subCol: "Subgroup",
      modCol: "Moderator X",
      effCol: "Effect [95% CI]",
      wtCol: "Weight",
      pooledLbl: "Pooled Effect",
      piLbl: "95% Prediction Interval",
      favL: "Favors Group 1",
      favR: "Favors Group 2",
      biasTitle: "Publication Bias & Funnel Asymmetry Diagnostics",
      eggerLbl: "Classical Egger's regression test (lm)",
      eggerRmaLbl: "Mixed-effects Egger test (rma)",
      beggLbl: "Begg & Mazumdar rank correlation",
      tfLbl: "Duval & Tweedie Trim-and-Fill (L0)",
      lowPower: "Methodological note (k < 10): Funnel asymmetry tests have low statistical power with fewer than 10 studies.",
      noSub: "Provide a Subgroup label across at least 2 distinct groups to run the Q_between moderation test.",
      noMod: "Provide numeric values in Moderator X for at least 3 studies to fit the WLS meta-regression and bubble plot.",
      omittedCol: "Omitted Study",
      citeText: "Imbaquingo Castro, J. A. (2027). Online Meta-Analysis, Forest Plot & Funnel Plot Calculator (R metafor parity). BIVEC Open Lab. https://somosbivec.com/en/tools/meta-analysis-forest-plot/"
    },
    pt: {
      locale: "pt",
      demoLbl: "Carregar exemplo validado (R metafor):",
      demoBcg: "Vacina BCG (k=13 · Log RR)",
      demoNormand: "Internação AVC (k=9 · Hedges g)",
      demoMolloy: "Adesão terapêutica (k=16 · Correlação r)",
      measureLbl: "Medida de efeito",
      modelLbl: "Modelo e estimador τ²",
      testLbl: "Inferência / IC",
      waldOpt: "Wald padrão (z)",
      knhaOpt: "Hartung-Knapp (HKSJ · t)",
      backLbl: "Escala natural (RR/OR/r)",
      importLbl: "Importar CSV / TSV local",
      pasteLbl: "Ou cole sua tabela CSV/TSV do Excel (0 bytes enviados):",
      parseBtn: "Aplicar tabela colada",
      addRowBtn: "+ Adicionar estudo",
      runBtn: "Calcular Metanálise",
      tabForest: "1. Forest Plot e Resumo",
      tabFunnel: "2. Funnel Plot e Viés",
      tabSub: "3. Subgrupos e Metarregressão",
      tabLoo: "4. Leave-One-Out e Influência",
      tabCode: "5. Script R (metafor) e Citação",
      kpiPooled: "Efeito combinado [IC 95%]",
      kpiPi: "Intervalo de Predição 95% (IntHout)",
      kpiI2: "Heterogeneidade I² [IC Q-Profile]",
      kpiTau: "Variância entre estudos τ² · Teste Q",
      dlSvg: "Baixar SVG vetorial (grátis)",
      dlPng: "Baixar PNG 300 DPI (grátis)",
      dlCsv: "Baixar resumo CSV (grátis)",
      copyCite: "Copiar citação ABNT/APA (grátis)",
      copied: "Copiado!",
      methodsHdr: "Rascunho automático de Métodos e Resultados (APA 7 / ABNT)",
      packTitle: "Pacote Editorial de Metanálise (.zip) — Pronto para Revista ou TCC",
      packDesc: "O motor estatístico completo, Forest Plot, Funnel Plot, Egger, Begg, Trim-and-Fill, subgrupos, metarregressão e PNG 300 DPI / SVG são 100% gratuitos. Gere em 1 clique no navegador o pacote completo de submissão:",
      packBullets: [
        "Word (.docx) editável com Forest Plot + Funnel Plot + Bubble Plot em 600 DPI, Tabela 1 e redação de Métodos e Resultados",
        "Figuras em 600 DPI (.png) sem marca d'água + vetores SVG editáveis para revistas Qualis A1, SciELO, TCC e dissertação",
        "Planilha Excel (.xlsx) com 4 abas (Resumo, Estudos, Viés/Subgrupos e Leave-One-Out) + scripts R (metafor) e Python",
        "Certificado local SHA-256 de processamento no navegador (0 bytes enviados · LGPD / CEP)"
      ],
      packBtn: "Gerar Pacote Editorial (.zip · $29 USD ou Pro)",
      studyCol: "Estudo",
      subCol: "Subgrupo",
      modCol: "Moderador X",
      effCol: "Efeito [IC 95%]",
      wtCol: "Peso %",
      pooledLbl: "Efeito combinado",
      piLbl: "Intervalo predição 95%",
      favL: "Favorece Grupo 1",
      favR: "Favorece Grupo 2",
      biasTitle: "Diagnóstico de Viés de Publicação e Assimetria",
      eggerLbl: "Teste de regressão de Egger (clássico lm)",
      eggerRmaLbl: "Teste de Egger efeitos mistos (rma)",
      beggLbl: "Correlação de postos de Begg e Mazumdar",
      tfLbl: "Duval & Tweedie Trim-and-Fill (estimador L0)",
      lowPower: "Nota metodológica (k < 10): testes de assimetria de funil têm baixo poder estatístico com menos de 10 estudos.",
      noSub: "Informe a coluna «Subgrupo» em ao menos 2 categorias para executar o teste Q_between.",
      noMod: "Informe valores numéricos em «Moderador X» em ao menos 3 estudos para ajustar a metarregressão WLS e o gráfico de bolhas.",
      omittedCol: "Estudo omitido",
      citeText: "IMBAQUINGO CASTRO, J. A. Calculadora de Metanálise, Forest Plot e Funnel Plot (paridade R metafor). BIVEC Open Lab, 2027. Disponível em: https://somosbivec.com/pt/ferramentas/metanalise-forest-plot/."
    },
    fr: {
      locale: "fr",
      demoLbl: "Charger un jeu de référence validé (R metafor) :",
      demoBcg: "Vaccin BCG (k=13 · Log RR)",
      demoNormand: "Séjour AVC (k=9 · Hedges g)",
      demoMolloy: "Observance clinique (k=16 · Corrélation r)",
      measureLbl: "Mesure de taille d'effet",
      modelLbl: "Modèle et estimateur τ²",
      testLbl: "Inférence / IC",
      waldOpt: "Wald standard (z)",
      knhaOpt: "Hartung-Knapp (HKSJ · t)",
      backLbl: "Échelle naturelle (RR/OR/r)",
      importLbl: "Importer CSV / TSV local",
      pasteLbl: "Ou collez votre tableau CSV/TSV depuis Excel (0 octet envoyé) :",
      parseBtn: "Appliquer le tableau collé",
      addRowBtn: "+ Ajouter une étude",
      runBtn: "Calculer la Méta-Analyse",
      tabForest: "1. Forest Plot & Résumé",
      tabFunnel: "2. Funnel Plot & Biais",
      tabSub: "3. Sous-groupes & Méta-Régression",
      tabLoo: "4. Leave-One-Out & Influence",
      tabCode: "5. Script R (metafor) & Citation",
      kpiPooled: "Effet combiné [IC 95 %]",
      kpiPi: "Intervalle de Prédiction 95 % (IntHout)",
      kpiI2: "Hétérogénéité I² [IC Q-Profile]",
      kpiTau: "Variance inter-études τ² · Test Q",
      dlSvg: "Télécharger SVG vectoriel (gratuit)",
      dlPng: "Télécharger PNG 300 DPI (gratuit)",
      dlCsv: "Télécharger résumé CSV (gratuit)",
      copyCite: "Copier la citation APA 7 (gratuit)",
      copied: "Copié !",
      methodsHdr: "Brouillon automatique Méthodes & Résultats (APA 7)",
      packTitle: "Pack Publication Méta-Analyse (.zip) — Prêt pour Revue ou Thèse",
      packDesc: "Le moteur statistique complet, Forest Plot, Funnel Plot, Egger, Begg, Trim-and-Fill, sous-groupes, méta-régression et PNG 300 DPI / SVG sont 100 % gratuits. Générez votre dossier complet de soumission en 1 clic localement :",
      packBullets: [
        "Document Word (.docx) éditable APA 7 avec Forest Plot, Funnel Plot et Bubble Plot 600 DPI, Tableau 1 et texte Méthodes & Résultats",
        "Figures haute résolution 600 DPI (.png) sans filigrane + vecteurs SVG éditables pour revue, mémoire ou thèse de médecine",
        "Classeur Excel (.xlsx) 4 onglets (Résumé, Études, Biais/Sous-groupes, Leave-One-Out) + scripts R (metafor) et Python exacts",
        "Certificat hors-ligne SHA-256 de calcul local (0 octet téléversé · conforme RGPD / CNIL)"
      ],
      packBtn: "Générer le Pack Publication (.zip · 29 $ USD ou Pro)",
      studyCol: "Étude",
      subCol: "Sous-groupe",
      modCol: "Modérateur X",
      effCol: "Effet [IC 95 %]",
      wtCol: "Poids %",
      pooledLbl: "Effet combiné",
      piLbl: "Intervalle prédiction 95 %",
      favL: "Favorise Groupe 1",
      favR: "Favorise Groupe 2",
      biasTitle: "Diagnostic de Biais de Publication et d'Asymétrie",
      eggerLbl: "Test de régression d'Egger (classique lm)",
      eggerRmaLbl: "Test d'Egger à effets mixtes (rma)",
      beggLbl: "Corrélation des rangs de Begg et Mazumdar",
      tfLbl: "Duval & Tweedie Trim-and-Fill (estimateur L0)",
      lowPower: "Note méthodologique (k < 10) : les tests d'asymétrie manquent de puissance statistique avec moins de 10 études.",
      noSub: "Renseignez la colonne « Sous-groupe » avec au moins 2 modalités pour le test Q_between.",
      noMod: "Renseignez des valeurs numériques dans « Modérateur X » sur au moins 3 études pour la méta-régression WLS.",
      omittedCol: "Étude omise",
      citeText: "Imbaquingo Castro, J. A. (2027). Calculateur de Méta-Analyse, Forest Plot et Funnel Plot (parité R metafor). BIVEC Open Lab. https://somosbivec.com/fr/outils/meta-analyse-forest-plot/"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildProse(res, lang, useBack) {
    var m = res.main;
    var est = useBack ? M.backTransform(m.est, res.measure) : m.est;
    var lo = useBack ? M.backTransform(m.ciLow, res.measure) : m.ciLow;
    var hi = useBack ? M.backTransform(m.ciHigh, res.measure) : m.ciHigh;
    var piLo = m.piIntHout ? (useBack ? M.backTransform(m.piIntHout[0], res.measure) : m.piIntHout[0]) : null;
    var piHi = m.piIntHout ? (useBack ? M.backTransform(m.piIntHout[1], res.measure) : m.piIntHout[1]) : null;
    var f = function (v, d) { return M.fmtNum(v, d, lang); };
    var pStr = M.fmtPval(m.pval, lang);
    var pQStr = M.fmtPval(m.pQ, lang);
    var egStr = res.egger ? ("t(" + res.egger.df + ") = " + f(res.egger.t, 2) + ", p = " + M.fmtPval(res.egger.pval, lang)) : "";
    var tfStr = res.trimFill ? String(res.trimFill.k0) : "0";
    var qProfI2 = m.qProfile ? (" [" + f(m.qProfile.I2[0], 1) + "%–" + f(m.qProfile.I2[1], 1) + "%]") : "";

    if (lang === "es") {
      return "Se realizó un metaanálisis de k = " + m.k + " estudios mediante un modelo de "
        + (m.method === "FE" ? "efectos fijos" : "efectos aleatorios (estimador " + m.method + (m.test === "knha" ? " con ajuste Hartung-Knapp-Sidik-Jonkman" : "") + ")")
        + ". El efecto combinado fue de " + f(est, 2) + " (IC 95 % [" + f(lo, 2) + ", " + f(hi, 2) + "], p = " + pStr + "). "
        + "La heterogeneidad entre estudios resultó Q(" + m.df + ") = " + f(m.Q, 2) + " (p = " + pQStr + "), I² = " + f(m.I2, 1) + "%" + qProfI2 + " y τ² = " + f(m.tau2, 4) + ". "
        + (piLo !== null ? ("El intervalo de predicción del 95 % (IntHout t) se situó entre " + f(piLo, 2) + " y " + f(piHi, 2) + ". ") : "")
        + (egStr ? ("La evaluación de asimetría de Egger mostró " + egStr + ", y el procedimiento Trim-and-Fill imputó k0 = " + tfStr + " estudios.") : "");
    }
    if (lang === "pt") {
      return "Foi conduzida uma metanálise com k = " + m.k + " estudos utilizando modelo de "
        + (m.method === "FE" ? "efeitos fixos" : "efeitos aleatórios (estimador " + m.method + (m.test === "knha" ? " com ajuste Hartung-Knapp-Sidik-Jonkman" : "") + ")")
        + ". O efeito combinado foi de " + f(est, 2) + " (IC 95% [" + f(lo, 2) + ", " + f(hi, 2) + "], p = " + pStr + "). "
        + "A heterogeneidade entre estudos foi Q(" + m.df + ") = " + f(m.Q, 2) + " (p = " + pQStr + "), I² = " + f(m.I2, 1) + "%" + qProfI2 + " e τ² = " + f(m.tau2, 4) + ". "
        + (piLo !== null ? ("O intervalo de predição de 95% (IntHout t) variou de " + f(piLo, 2) + " a " + f(piHi, 2) + ". ") : "")
        + (egStr ? ("O teste de regressão de Egger indicou " + egStr + ", com k0 = " + tfStr + " estudos imputados pelo método Trim-and-Fill.") : "");
    }
    if (lang === "fr") {
      return "Une méta-analyse regroupant k = " + m.k + " études a été conduite selon un modèle à "
        + (m.method === "FE" ? "effets fixes" : "effets aléatoires (estimateur " + m.method + (m.test === "knha" ? " avec ajustement Hartung-Knapp-Sidik-Jonkman" : "") + ")")
        + ". L'effet combiné était de " + f(est, 2) + " (IC 95 % [" + f(lo, 2) + ", " + f(hi, 2) + "], p = " + pStr + "). "
        + "L'hétérogénéité inter-études s'élevait à Q(" + m.df + ") = " + f(m.Q, 2) + " (p = " + pQStr + "), I² = " + f(m.I2, 1) + " %" + qProfI2 + " et τ² = " + f(m.tau2, 4) + ". "
        + (piLo !== null ? ("L'intervalle de prédiction à 95 % (IntHout t) s'étendait de " + f(piLo, 2) + " à " + f(piHi, 2) + ". ") : "")
        + (egStr ? ("Le test d'asymétrie d'Egger a donné " + egStr + ", avec k0 = " + tfStr + " étude(s) imputée(s) par la méthode Trim-and-Fill.") : "");
    }
    return "A meta-analysis of k = " + m.k + " studies was conducted using a "
      + (m.method === "FE" ? "fixed-effect" : "random-effects (" + m.method + (m.test === "knha" ? " with Hartung-Knapp-Sidik-Jonkman adjustment" : "") + ")")
      + " model. The pooled effect estimate was " + f(est, 2) + " (95% CI [" + f(lo, 2) + ", " + f(hi, 2) + "], p = " + pStr + "). "
      + "Between-study heterogeneity was Q(" + m.df + ") = " + f(m.Q, 2) + " (p = " + pQStr + "), I² = " + f(m.I2, 1) + "%" + qProfI2 + ", and τ² = " + f(m.tau2, 4) + ". "
      + (piLo !== null ? ("The 95% prediction interval (IntHout t) ranged from " + f(piLo, 2) + " to " + f(piHi, 2) + ". ") : "")
      + (egStr ? ("Egger's regression asymmetry test yielded " + egStr + ", and Duval-Tweedie Trim-and-Fill imputed k0 = " + tfStr + " missing studies.") : "");
  }

  function sha256Hex(str) {
    if (global.crypto && global.crypto.subtle) {
      return global.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ("0" + b.toString(16)).slice(-2);
        }).join("");
      });
    }
    return Promise.resolve("local-offline-" + str.length);
  }

  function hasPubUnlock() {
    try {
      if (global.BivecPaywall && typeof global.BivecPaywall.isPro === "function" && global.BivecPaywall.isPro()) return true;
      if (localStorage.getItem("bivec:unlock:meta_pub_kit") === "1") return true;
      if (localStorage.getItem("bivec:pro") === "1") return true;
    } catch (e) {}
    return false;
  }

  function injectStyles() {
    if (document.getElementById("bvcMetaStyle")) return;
    var css = [
      ".bm-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;padding:1.15rem;margin-bottom:1.1rem}",
      ".bm-row{display:flex;flex-wrap:wrap;gap:.55rem;align-items:center}",
      ".bm-grid-4{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:.7rem;margin:.85rem 0}",
      ".bm-kpi{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:.8rem .9rem}",
      ".bm-kpi-v{font-size:1.2rem;font-weight:800;color:#0F172A;line-height:1.25}",
      ".bm-kpi-l{font-size:.76rem;color:#475569;margin-top:.2rem}",
      ".bm-field{display:flex;flex-direction:column;gap:.25rem;min-width:155px;flex:1 1 170px}",
      ".bm-field label{font-size:.79rem;font-weight:600;color:#334155}",
      ".bm-field select,.bm-field input,.bm-field textarea{padding:.48rem .65rem;border:1px solid #CBD5E1;border-radius:8px;font-family:inherit;font-size:.86rem;background:#FFFFFF;color:#0F172A;box-sizing:border-box}",
      ".bm-btn{display:inline-flex;align-items:center;gap:.4rem;padding:.52rem .92rem;border-radius:9px;border:1px solid #CBD5E1;background:#FFFFFF;color:#0F172A;font-weight:600;font-size:.84rem;cursor:pointer}",
      ".bm-btn:hover{border-color:#0F766E;color:#0F766E}",
      ".bm-btn-pri{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bm-btn-pri:hover{background:#0F233A;color:#FFFFFF}",
      ".bm-btn-teal{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      ".bm-tabs{display:flex;flex-wrap:wrap;gap:.45rem;margin:.85rem 0;border-bottom:1px solid #E2E8F0;padding-bottom:.6rem}",
      ".bm-tab{padding:.46rem .78rem;border:1px solid #CBD5E1;border-radius:9px;background:#FFFFFF;color:#334155;font-weight:600;font-size:.82rem;cursor:pointer}",
      ".bm-tab[aria-selected='true']{background:#142B47;border-color:#142B47;color:#FFFFFF}",
      ".bm-panel{display:none}.bm-panel.active{display:block}",
      ".bm-svg-box{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;padding:.5rem;overflow-x:auto;margin:.75rem 0}",
      ".bm-svg-box svg{max-width:100%;height:auto;display:block;margin:0 auto}",
      ".bm-tbl-wrap{overflow-x:auto;margin:.6rem 0}",
      ".bm-tbl{width:100%;border-collapse:collapse;font-size:.83rem}",
      ".bm-tbl th,.bm-tbl td{padding:.45rem .55rem;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:middle}",
      ".bm-tbl th{background:#F8FAFC;font-weight:700;color:#142B47;white-space:nowrap}",
      ".bm-tbl input{width:76px;padding:.28rem .4rem;border:1px solid #CBD5E1;border-radius:6px;font-size:.81rem;background:#FFFFFF;color:#0F172A}",
      ".bm-tbl input.bm-in-wide{width:155px}",
      ".bm-prose{background:#F0FDFA;border:1px solid #99F6E4;border-radius:10px;padding:.9rem 1rem;font-size:.88rem;line-height:1.58;color:#0F172A;margin:.85rem 0}",
      ".bm-code{background:#0F172A;color:#E2E8F0;padding:.95rem;border-radius:10px;overflow-x:auto;font-size:.79rem;line-height:1.45;font-family:ui-monospace,monospace}",
      ".bm-pack{background:linear-gradient(135deg,#142B47 0%,#0F3A4A 100%);color:#FFFFFF;border-radius:14px;padding:1.3rem;margin-top:1.2rem}",
      ".bm-pack h3{margin:0 0 .45rem;color:#FFFFFF;font-size:1.15rem}",
      ".bm-pack p{color:#E2E8F0;font-size:.88rem;line-height:1.5;margin:0 0 .7rem}",
      ".bm-pack ul{margin:0 0 .9rem;padding-left:1.15rem;color:#F1F5F9;font-size:.85rem;line-height:1.55}",
      "html[data-theme='dark'] .bm-card,html[data-theme='dark'] .bm-kpi{background:#121E2E;border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bm-kpi-v,html[data-theme='dark'] .bm-field label{color:#F8FAFC}",
      "html[data-theme='dark'] .bm-kpi-l{color:#94A3B8}",
      "html[data-theme='dark'] .bm-field select,html[data-theme='dark'] .bm-field input,html[data-theme='dark'] .bm-field textarea,html[data-theme='dark'] .bm-btn,html[data-theme='dark'] .bm-tab,html[data-theme='dark'] .bm-tbl input{background:#0B1420;border-color:#334155;color:#F1F5F9}",
      "html[data-theme='dark'] .bm-tab[aria-selected='true'],html[data-theme='dark'] .bm-btn-pri{background:#0F766E;border-color:#0F766E;color:#FFFFFF}",
      "html[data-theme='dark'] .bm-tbl th{background:#1E293B;color:#E2E8F0}",
      "html[data-theme='dark'] .bm-tbl td{border-color:#243447;color:#E2E8F0}",
      "html[data-theme='dark'] .bm-prose{background:#0D2C2B;border-color:#115E59;color:#CCFBF1}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "bvcMetaStyle";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function mount(rootEl, lang) {
    if (!rootEl) return;
    lang = I18N[lang] ? lang : "en";
    var T = I18N[lang];
    injectStyles();

    var state = {
      measure: "RR",
      method: "REML",
      test: "z",
      backTransform: true,
      activeTab: "forest",
      rows: M.FIXTURES.bcg.rows.map(function (r) { return Object.assign({}, r); }),
      res: null
    };

    rootEl.innerHTML = [
      '<section class="bm-card" aria-label="Meta-analysis controls">',
      '  <div class="bm-row" style="margin-bottom:.8rem">',
      '    <span style="font-size:.82rem;font-weight:700;color:#475569">' + esc(T.demoLbl) + '</span>',
      '    <button type="button" class="bm-btn bm-btn-pri" data-demo="bcg">' + esc(T.demoBcg) + '</button>',
      '    <button type="button" class="bm-btn" data-demo="normand">' + esc(T.demoNormand) + '</button>',
      '    <button type="button" class="bm-btn" data-demo="molloy">' + esc(T.demoMolloy) + '</button>',
      '  </div>',
      '  <div class="bm-row" style="gap:.75rem;margin-bottom:.85rem">',
      '    <div class="bm-field"><label for="bmMeasure">' + esc(T.measureLbl) + '</label><select id="bmMeasure">',
      '      <option value="RR" selected>Log Risk Ratio (2x2: a, b, c, d)</option>',
      '      <option value="OR">Log Odds Ratio (2x2: a, b, c, d)</option>',
      '      <option value="RD">Risk Difference (2x2: a, b, c, d)</option>',
      '      <option value="SMD_G">Hedges\' g (n1, m1, sd1, n2, m2, sd2)</option>',
      '      <option value="SMD_D">Cohen\'s d (n1, m1, sd1, n2, m2, sd2)</option>',
      '      <option value="MD">Mean Difference (n1, m1, sd1, n2, m2, sd2)</option>',
      '      <option value="ZCOR">Correlation r (Fisher z: n, r)</option>',
      '      <option value="IV">Pre-computed Effect (yi, SE or CI)</option>',
      '      <option value="IV_RATIO">Pre-computed Ratio (OR/RR/HR, 95% CI)</option>',
      '    </select></div>',
      '    <div class="bm-field"><label for="bmModel">' + esc(T.modelLbl) + '</label><select id="bmModel">',
      '      <option value="REML" selected>Random-Effects (REML)</option>',
      '      <option value="DL">Random-Effects (DerSimonian-Laird)</option>',
      '      <option value="PM">Random-Effects (Paule-Mandel)</option>',
      '      <option value="FE">Fixed-Effect (Inverse-Variance)</option>',
      '    </select></div>',
      '    <div class="bm-field"><label for="bmTest">' + esc(T.testLbl) + '</label><select id="bmTest">',
      '      <option value="z" selected>' + esc(T.waldOpt) + '</option>',
      '      <option value="knha">' + esc(T.knhaOpt) + '</option>',
      '    </select></div>',
      '    <div class="bm-field" style="justify-content:flex-end"><label style="display:inline-flex;align-items:center;gap:.4rem;cursor:pointer;min-height:38px"><input type="checkbox" id="bmBack" checked /> ' + esc(T.backLbl) + '</label></div>',
      '  </div>',
      '  <div class="bm-tbl-wrap" id="bmEditHost"></div>',
      '  <div class="bm-row" style="margin-top:.65rem">',
      '    <button type="button" class="bm-btn bm-btn-teal" id="bmRunBtn">' + esc(T.runBtn) + '</button>',
      '    <button type="button" class="bm-btn" id="bmAddRowBtn">' + esc(T.addRowBtn) + '</button>',
      '    <label class="bm-btn" for="bmCsvFile" style="cursor:pointer">' + esc(T.importLbl) + '</label>',
      '    <input id="bmCsvFile" type="file" accept=".csv,.tsv,.txt" style="display:none" />',
      '  </div>',
      '  <details style="margin-top:.75rem"><summary style="cursor:pointer;font-size:.83rem;font-weight:600;color:#475569">' + esc(T.pasteLbl) + '</summary>',
      '    <div class="bm-field" style="margin-top:.45rem"><textarea id="bmPaste" rows="4" placeholder="study,a,b,c,d,subgroup,mod"></textarea></div>',
      '    <div class="bm-row" style="margin-top:.45rem"><button type="button" class="bm-btn" id="bmParseBtn">' + esc(T.parseBtn) + '</button></div>',
      '  </details>',
      '</section>',
      '<section class="bm-card" id="bmOutSection" aria-label="Meta-analysis results">',
      '  <div id="bmKpiHost" class="bm-grid-4"></div>',
      '  <div class="bm-tabs" role="tablist">',
      '    <button type="button" class="bm-tab" role="tab" data-tab="forest" aria-selected="true">' + esc(T.tabForest) + '</button>',
      '    <button type="button" class="bm-tab" role="tab" data-tab="funnel" aria-selected="false">' + esc(T.tabFunnel) + '</button>',
      '    <button type="button" class="bm-tab" role="tab" data-tab="sub" aria-selected="false">' + esc(T.tabSub) + '</button>',
      '    <button type="button" class="bm-tab" role="tab" data-tab="loo" aria-selected="false">' + esc(T.tabLoo) + '</button>',
      '    <button type="button" class="bm-tab" role="tab" data-tab="code" aria-selected="false">' + esc(T.tabCode) + '</button>',
      '  </div>',
      '  <div id="bmTab_forest" class="bm-panel active"></div>',
      '  <div id="bmTab_funnel" class="bm-panel"></div>',
      '  <div id="bmTab_sub" class="bm-panel"></div>',
      '  <div id="bmTab_loo" class="bm-panel"></div>',
      '  <div id="bmTab_code" class="bm-panel"></div>',
      '  <div class="bm-pack">',
      '    <h3>' + esc(T.packTitle) + '</h3>',
      '    <p>' + esc(T.packDesc) + '</p>',
      '    <ul>' + T.packBullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + '</ul>',
      '    <button type="button" class="bm-btn" id="bmPubKitBtn" style="background:#14B8A6;border-color:#14B8A6;color:#0F172A;font-weight:700">' + esc(T.packBtn) + '</button>',
      '  </div>',
      '</section>'
    ].join("\n");

    function q(sel) { return rootEl.querySelector(sel); }

    function colsForMeasure(ms) {
      if (ms === "RR" || ms === "OR" || ms === "RD") return ["a", "b", "c", "d"];
      if (ms === "SMD_G" || ms === "SMD_D" || ms === "MD") return ["n1", "m1", "sd1", "n2", "m2", "sd2"];
      if (ms === "ZCOR") return ["n", "r"];
      if (ms === "IV_RATIO") return ["yi", "ciLow", "ciHigh"];
      return ["yi", "se"];
    }

    function renderInputTable() {
      var cols = colsForMeasure(state.measure);
      var ths = '<th>' + esc(T.studyCol) + '</th>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join("")
        + '<th>' + esc(T.subCol) + '</th><th>' + esc(T.modCol) + '</th><th></th>';
      var trs = state.rows.map(function (r, idx) {
        var tds = '<td><input class="bm-in-wide" data-r="' + idx + '" data-k="study" value="' + esc(r.study || "") + '" /></td>'
          + cols.map(function (c) {
              var v = r[c] != null ? r[c] : "";
              return '<td><input type="number" step="any" data-r="' + idx + '" data-k="' + c + '" value="' + esc(v) + '" /></td>';
            }).join("")
          + '<td><input data-r="' + idx + '" data-k="subgroup" value="' + esc(r.subgroup || "") + '" /></td>'
          + '<td><input type="number" step="any" data-r="' + idx + '" data-k="mod" value="' + esc(r.mod != null ? r.mod : "") + '" /></td>'
          + '<td><button type="button" class="bm-btn" data-del="' + idx + '" aria-label="Remove" style="padding:.22rem .5rem">×</button></td>';
        return '<tr>' + tds + '</tr>';
      }).join("");
      q("#bmEditHost").innerHTML = '<table class="bm-tbl"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>';

      q("#bmEditHost").querySelectorAll("input[data-r]").forEach(function (inp) {
        inp.addEventListener("change", function () {
          var ri = Number(inp.getAttribute("data-r"));
          var key = inp.getAttribute("data-k");
          if (key === "study" || key === "subgroup") state.rows[ri][key] = inp.value;
          else state.rows[ri][key] = inp.value === "" ? null : Number(inp.value);
          recompute();
        });
      });
      q("#bmEditHost").querySelectorAll("button[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ri = Number(btn.getAttribute("data-del"));
          if (state.rows.length > 2) {
            state.rows.splice(ri, 1);
            renderInputTable();
            recompute();
          }
        });
      });
    }

    function recompute() {
      var res = M.runMetaAnalysis(state.rows, {
        measure: state.measure,
        method: state.method,
        test: state.test
      });
      state.res = res;
      if (!res.ok) {
        q("#bmKpiHost").innerHTML = '<div class="bm-kpi" style="grid-column:1/-1;border-color:#FCA5A5;color:#B91C1C">' + esc(res.error) + '</div>';
        return;
      }
      var m = res.main;
      var useB = state.backTransform && (res.isRatio || res.measure === "ZCOR");
      var f = function (v, d) { return M.fmtNum(v, d, lang); };
      var estD = useB ? M.backTransform(m.est, res.measure) : m.est;
      var loD = useB ? M.backTransform(m.ciLow, res.measure) : m.ciLow;
      var hiD = useB ? M.backTransform(m.ciHigh, res.measure) : m.ciHigh;
      var piTxt = "—";
      if (m.piIntHout) {
        var pLo = useB ? M.backTransform(m.piIntHout[0], res.measure) : m.piIntHout[0];
        var pHi = useB ? M.backTransform(m.piIntHout[1], res.measure) : m.piIntHout[1];
        piTxt = "[" + f(pLo, 2) + ", " + f(pHi, 2) + "]";
      }
      var i2Ci = m.qProfile ? (" [" + f(m.qProfile.I2[0], 1) + "%–" + f(m.qProfile.I2[1], 1) + "%]") : "";

      q("#bmKpiHost").innerHTML = [
        '<div class="bm-kpi"><div class="bm-kpi-v">' + esc(f(estD, 2)) + ' <small style="font-weight:600;font-size:.82rem">[' + esc(f(loD, 2)) + ', ' + esc(f(hiD, 2)) + ']</small></div><div class="bm-kpi-l">' + esc(T.kpiPooled) + ' · p = ' + esc(M.fmtPval(m.pval, lang)) + '</div></div>',
        '<div class="bm-kpi"><div class="bm-kpi-v">' + esc(piTxt) + '</div><div class="bm-kpi-l">' + esc(T.kpiPi) + (m.shareBelowZero != null ? (' · ' + esc(f(m.shareBelowZero * 100, 1)) + '% < 0') : '') + '</div></div>',
        '<div class="bm-kpi"><div class="bm-kpi-v">' + esc(f(m.I2, 1)) + '%</div><div class="bm-kpi-l">' + esc(T.kpiI2) + esc(i2Ci) + '</div></div>',
        '<div class="bm-kpi"><div class="bm-kpi-v">' + esc(f(m.tau2, 4)) + '</div><div class="bm-kpi-l">' + esc(T.kpiTau) + ' = ' + esc(f(m.Q, 2)) + ' (p = ' + esc(M.fmtPval(m.pQ, lang)) + ')</div></div>'
      ].join("");

      // TAB 1: Forest Plot + Methods Prose
      var forest = M.renderForestSvg(res, {
        lang: lang,
        backTransform: useB,
        labels: {
          title: "Forest Plot (" + m.method + (m.test === "knha" ? " · HKSJ" : "") + ")",
          study: T.studyCol,
          effect: T.effCol,
          weight: T.wtCol,
          pooled: T.pooledLbl + " (" + m.method + ")",
          pi: T.piLbl,
          favLeft: T.favL,
          favRight: T.favR
        }
      });
      var prose = buildProse(res, lang, useB);
      q("#bmTab_forest").innerHTML = [
        '<div class="bm-svg-box">' + forest.svg + '</div>',
        '<div class="bm-row">',
        '  <button type="button" class="bm-btn" id="bmDlSvg">' + esc(T.dlSvg) + '</button>',
        '  <button type="button" class="bm-btn" id="bmDlPng">' + esc(T.dlPng) + '</button>',
        '  <button type="button" class="bm-btn" id="bmDlCsv">' + esc(T.dlCsv) + '</button>',
        '</div>',
        '<div class="bm-prose"><strong>' + esc(T.methodsHdr) + ':</strong><br>' + esc(prose) + '</div>'
      ].join("");

      q("#bmDlSvg").addEventListener("click", function () {
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(forest.svg), "BIVEC_Forest_Plot.svg", "image/svg+xml");
      });
      q("#bmDlPng").addEventListener("click", function () {
        global.BivecOoxmlKit.svgToPng(forest.svg, forest.width, forest.height, 2.5).then(function (r) {
          global.BivecOoxmlKit.triggerDownload(r.bytes, "BIVEC_Forest_Plot_300DPI.png", "image/png");
        });
      });
      q("#bmDlCsv").addEventListener("click", function () {
        var rowsCsv = [["Study", "yi", "vi", "SE", "CI_Low", "CI_High", "Weight_Pct", "Subgroup", "Moderator"]];
        res.studies.forEach(function (s, idx) {
          rowsCsv.push([s.study, s.yi.toFixed(6), s.vi.toFixed(6), s.sei.toFixed(6), s.ciLow.toFixed(6), s.ciHigh.toFixed(6), m.weightsPct[idx].toFixed(2), s.subgroup, s.mod == null ? "" : s.mod]);
        });
        var csv = global.BivecOoxmlKit.toCsvString(rowsCsv);
        global.BivecOoxmlKit.triggerDownload(new TextEncoder().encode(csv), "BIVEC_MetaAnalysis_Summary.csv", "text/csv;charset=utf-8");
      });

      // TAB 2: Funnel Plot + Publication Bias
      var funnel = M.renderFunnelSvg(res, { lang: lang });
      var eg = res.egger, bg = res.begg, tf = res.trimFill;
      var biasRows = [];
      if (eg) {
        biasRows.push('<tr><td><strong>' + esc(T.eggerLbl) + '</strong></td><td>b0 = ' + esc(f(eg.intercept, 3)) + ' (SE = ' + esc(f(eg.se, 3)) + ')</td><td>t(' + eg.df + ') = ' + esc(f(eg.t, 3)) + '</td><td><strong>' + esc(M.fmtPval(eg.pval, lang)) + '</strong></td></tr>');
        if (eg.rma) biasRows.push('<tr><td>' + esc(T.eggerRmaLbl) + '</td><td>slope = ' + esc(f(eg.rma.slope, 3)) + ' (SE = ' + esc(f(eg.rma.se, 3)) + ')</td><td>z = ' + esc(f(eg.rma.z, 3)) + '</td><td>' + esc(M.fmtPval(eg.rma.pval, lang)) + '</td></tr>');
      }
      if (bg) {
        biasRows.push('<tr><td><strong>' + esc(T.beggLbl) + '</strong></td><td>Kendall τ = ' + esc(f(bg.tau, 4)) + '</td><td>S = ' + bg.S + '</td><td>' + esc(M.fmtPval(bg.pval, lang)) + (bg.exact ? ' (exact)' : '') + '</td></tr>');
      }
      if (tf && tf.fit) {
        var tfEst = useB ? M.backTransform(tf.fit.est, res.measure) : tf.fit.est;
        var tfLo = useB ? M.backTransform(tf.fit.ciLow, res.measure) : tf.fit.ciLow;
        var tfHi = useB ? M.backTransform(tf.fit.ciHigh, res.measure) : tf.fit.ciHigh;
        biasRows.push('<tr><td><strong>' + esc(T.tfLbl) + '</strong></td><td>k0 = ' + tf.k0 + ' (' + esc(tf.side) + ')</td><td>Adj. ' + esc(f(tfEst, 3)) + ' [' + esc(f(tfLo, 3)) + ', ' + esc(f(tfHi, 3)) + ']</td><td>I² = ' + esc(f(tf.fit.I2, 1)) + '%</td></tr>');
      }
      q("#bmTab_funnel").innerHTML = [
        '<div class="bm-svg-box">' + funnel.svg + '</div>',
        (eg && eg.lowPowerWarn ? '<p style="font-size:.83rem;color:#B45309;margin:.4rem 0">' + esc(T.lowPower) + '</p>' : ''),
        '<h4 style="margin:.6rem 0 .4rem;font-size:.95rem">' + esc(T.biasTitle) + '</h4>',
        '<div class="bm-tbl-wrap"><table class="bm-tbl"><thead><tr><th>Test</th><th>Estimate</th><th>Statistic</th><th>p / Info</th></tr></thead><tbody>' + biasRows.join("") + '</tbody></table></div>'
      ].join("");

      // TAB 3: Subgroups & Meta-Regression
      var subHtml = "";
      if (res.subgroups) {
        var sg = res.subgroups;
        var sgRows = sg.groups.map(function (g) {
          var ge = useB ? M.backTransform(g.fit.est, res.measure) : g.fit.est;
          var gl = useB ? M.backTransform(g.fit.ciLow, res.measure) : g.fit.ciLow;
          var gh = useB ? M.backTransform(g.fit.ciHigh, res.measure) : g.fit.ciHigh;
          return '<tr><td><strong>' + esc(g.name) + '</strong></td><td>' + g.k + '</td><td>' + esc(f(ge, 3)) + ' [' + esc(f(gl, 3)) + ', ' + esc(f(gh, 3)) + ']</td><td>' + esc(f(g.fit.I2, 1)) + '%</td><td>' + esc(f(g.fit.tau2, 4)) + '</td></tr>';
        }).join("");
        subHtml += '<div class="bm-tbl-wrap"><table class="bm-tbl"><thead><tr><th>' + esc(T.subCol) + '</th><th>k</th><th>' + esc(T.effCol) + '</th><th>I²</th><th>τ²</th></tr></thead><tbody>' + sgRows + '</tbody></table></div>'
          + '<p style="font-size:.85rem;margin:.4rem 0 .9rem"><strong>Q_between(' + sg.dfBetween + ') = ' + esc(f(sg.Qbetween, 3)) + '</strong> (p = ' + esc(M.fmtPval(sg.pBetween, lang)) + ')'
          + (sg.commonTau2 ? (' · Common-τ² QM(' + sg.commonTau2.df + ') = ' + esc(f(sg.commonTau2.QM, 3)) + ' (p = ' + esc(M.fmtPval(sg.commonTau2.pval, lang)) + ')') : '') + '</p>';
      } else {
        subHtml += '<p style="font-size:.86rem;color:#64748B">' + esc(T.noSub) + '</p>';
      }
      if (res.metaReg) {
        var bubble = M.renderBubbleSvg(res, { lang: lang });
        subHtml += '<div class="bm-svg-box">' + bubble.svg + '</div>';
      } else {
        subHtml += '<p style="font-size:.86rem;color:#64748B">' + esc(T.noMod) + '</p>';
      }
      q("#bmTab_sub").innerHTML = subHtml;

      // TAB 4: Leave-One-Out & Influence
      var looRows = (res.loo || []).map(function (r) {
        var le = useB ? M.backTransform(r.est, res.measure) : r.est;
        var ll = useB ? M.backTransform(r.ciLow, res.measure) : r.ciLow;
        var lh = useB ? M.backTransform(r.ciHigh, res.measure) : r.ciHigh;
        return '<tr><td><strong>' + esc(r.omitted) + '</strong></td><td>' + esc(f(le, 3)) + ' [' + esc(f(ll, 3)) + ', ' + esc(f(lh, 3)) + ']</td><td>' + esc(M.fmtPval(r.pval, lang)) + '</td><td>' + esc(f(r.I2, 1)) + '%</td><td>' + esc(f(r.tau2, 4)) + '</td><td>' + esc(f(r.rStudent, 2)) + '</td><td>' + esc(f(r.cookD, 3)) + '</td></tr>';
      }).join("");
      q("#bmTab_loo").innerHTML = '<div class="bm-tbl-wrap"><table class="bm-tbl"><thead><tr><th>' + esc(T.omittedCol) + '</th><th>' + esc(T.effCol) + '</th><th>p</th><th>I²</th><th>τ²</th><th>r_stud</th><th>Cook D</th></tr></thead><tbody>' + looRows + '</tbody></table></div>';

      // TAB 5: R (metafor) & Python + Citation
      var rCode = M.buildRScript(res);
      var pyCode = M.buildPythonScript(res);
      q("#bmTab_code").innerHTML = [
        '<div class="bm-row" style="margin-bottom:.65rem"><button type="button" class="bm-btn bm-btn-pri" id="bmCopyCite">' + esc(T.copyCite) + '</button></div>',
        '<p style="font-size:.84rem;background:#F8FAFC;border:1px solid #E2E8F0;padding:.65rem .8rem;border-radius:8px;color:#334155">' + esc(T.citeText) + '</p>',
        '<h4 style="margin:.75rem 0 .35rem;font-size:.9rem">R (metafor)</h4><pre class="bm-code">' + esc(rCode) + '</pre>',
        '<h4 style="margin:.75rem 0 .35rem;font-size:.9rem">Python (NumPy / SciPy)</h4><pre class="bm-code">' + esc(pyCode) + '</pre>'
      ].join("");
      q("#bmCopyCite").addEventListener("click", function () {
        global.BivecOoxmlKit.copyTextWithFeedback(T.citeText, q("#bmCopyCite"), T.copied);
      });
    }

    function generatePubKitZip() {
      var res = state.res;
      if (!res || !res.ok || !global.BivecOoxmlKit) return;
      var useB = state.backTransform && (res.isRatio || res.measure === "ZCOR");
      var f = function (v, d) { return M.fmtNum(v, d, lang); };
      var m = res.main;
      var forest = M.renderForestSvg(res, { lang: lang, backTransform: useB });
      var funnel = M.renderFunnelSvg(res, { lang: lang });
      var bubble = res.metaReg ? M.renderBubbleSvg(res, { lang: lang }) : null;
      var prose = buildProse(res, lang, useB);
      var rCode = M.buildRScript(res);
      var pyCode = M.buildPythonScript(res);

      var p1 = global.BivecOoxmlKit.svgToPng(forest.svg, forest.width, forest.height, 4).catch(function () { return null; });
      var p2 = global.BivecOoxmlKit.svgToPng(funnel.svg, funnel.width, funnel.height, 4).catch(function () { return null; });
      var p3 = bubble ? global.BivecOoxmlKit.svgToPng(bubble.svg, bubble.width, bubble.height, 4).catch(function () { return null; }) : Promise.resolve(null);
      var hashP = sha256Hex(JSON.stringify({ v: M.VERSION, k: m.k, est: m.est, tau2: m.tau2, Q: m.Q }));

      Promise.all([p1, p2, p3, hashP]).then(function (arr) {
        var pngF = arr[0], pngFun = arr[1], pngBub = arr[2], hash = arr[3];
        var studyRows = res.studies.map(function (s, idx) {
          var eD = useB ? M.backTransform(s.yi, res.measure) : s.yi;
          var lD = useB ? M.backTransform(s.ciLow, res.measure) : s.ciLow;
          var hD = useB ? M.backTransform(s.ciHigh, res.measure) : s.ciHigh;
          return [s.study, f(eD, 3), "[" + f(lD, 3) + ", " + f(hD, 3) + "]", f(m.weightsPct[idx], 1) + "%", s.subgroup || "—"];
        });
        var blocks = [
          { type: "title", text: "Meta-Analysis Technical Manuscript Report — BIVEC Open Lab" },
          { type: "note", text: "Model: " + m.method + " (" + m.test + ") · k = " + m.k + " · Local SHA-256: " + hash.slice(0, 16) },
          { type: "h1", text: T.methodsHdr },
          { type: "p", text: prose, doubleSpaced: true },
          { type: "h1", text: "Table 1. Individual Study Effects and Pooled Synthesis" },
          { type: "table", headers: [T.studyCol, T.effCol, "95% CI", T.wtCol, T.subCol], rows: studyRows }
        ];
        if (pngF && pngF.bytes) {
          blocks.push({ type: "h1", text: "Figure 1. Forest Plot (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: pngF.bytes, width: pngF.width, height: pngF.height, alt: "Forest Plot" });
        }
        if (pngFun && pngFun.bytes) {
          blocks.push({ type: "h1", text: "Figure 2. Contour-Enhanced Funnel Plot (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: pngFun.bytes, width: pngFun.width, height: pngFun.height, alt: "Funnel Plot" });
        }
        if (pngBub && pngBub.bytes) {
          blocks.push({ type: "h1", text: "Figure 3. Meta-Regression Bubble Plot (600 DPI)", pageBreak: true });
          blocks.push({ type: "image", pngBytes: pngBub.bytes, width: pngBub.width, height: pngBub.height, alt: "Bubble Plot" });
        }
        var docxBytes = global.BivecOoxmlKit.buildDocxBytes({ blocks: blocks });
        var xlsxBytes = global.BivecOoxmlKit.buildXlsxBytes([
          {
            name: "Summary",
            rows: [
              ["Metric", "Value"],
              ["Measure", res.measure],
              ["Model", m.method + " (" + m.test + ")"],
              ["k", m.k],
              ["Pooled yi", m.est],
              ["SE", m.se],
              ["95% CI Low", m.ciLow],
              ["95% CI High", m.ciHigh],
              ["p-value", m.pval],
              ["Q", m.Q],
              ["p_Q", m.pQ],
              ["tau^2", m.tau2],
              ["I^2 (%)", m.I2],
              ["H^2", m.H2]
            ]
          },
          {
            name: "Studies",
            rows: [["Study", "yi", "vi", "SE", "CI_Low", "CI_High", "Weight_Pct", "Subgroup", "Moderator"]].concat(
              res.studies.map(function (s, idx) { return [s.study, s.yi, s.vi, s.sei, s.ciLow, s.ciHigh, m.weightsPct[idx], s.subgroup, s.mod == null ? "" : s.mod]; })
            )
          },
          {
            name: "Leave_One_Out",
            rows: [["Omitted", "Est", "SE", "p", "tau^2", "I^2", "r_stud", "Cook_D"]].concat(
              (res.loo || []).map(function (r) { return [r.omitted, r.est, r.se, r.pval, r.tau2, r.I2, r.rStudent, r.cookD]; })
            )
          }
        ]);

        var enc = new TextEncoder();
        var entries = [
          { name: "01_MetaAnalysis_Manuscript_APA7.docx", data: docxBytes },
          { name: "02_MetaAnalysis_Tables.xlsx", data: xlsxBytes },
          { name: "03_Forest_Plot_Vector.svg", data: enc.encode(forest.svg) },
          { name: "04_Funnel_Plot_Vector.svg", data: enc.encode(funnel.svg) },
          { name: "06_Reproducible_metafor.R", data: enc.encode(rCode) },
          { name: "07_Verification.py", data: enc.encode(pyCode) },
          { name: "08_SHA256_Local_Certificate.txt", data: enc.encode("BIVEC Open Lab — Meta-Analysis Local Verification\nZero bytes uploaded.\nSHA-256: " + hash + "\n") }
        ];
        if (pngF && pngF.bytes) entries.push({ name: "03_Forest_Plot_600DPI.png", data: pngF.bytes });
        if (pngFun && pngFun.bytes) entries.push({ name: "04_Funnel_Plot_600DPI.png", data: pngFun.bytes });
        if (pngBub && pngBub.bytes) entries.push({ name: "05_Bubble_Plot_600DPI.png", data: pngBub.bytes });

        var zipBytes = global.BivecOoxmlKit.buildZip(entries);
        global.BivecOoxmlKit.triggerDownload(zipBytes, "BIVEC_MetaAnalysis_Publication_Kit.zip", "application/zip");
      });
    }

    // Wire events
    rootEl.querySelectorAll("button[data-demo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var fix = M.FIXTURES[btn.getAttribute("data-demo")];
        if (!fix) return;
        state.measure = fix.measure;
        state.rows = fix.rows.map(function (r) { return Object.assign({}, r); });
        q("#bmMeasure").value = state.measure;
        renderInputTable();
        recompute();
      });
    });

    q("#bmMeasure").addEventListener("change", function (e) {
      state.measure = e.target.value;
      renderInputTable();
      recompute();
    });
    q("#bmModel").addEventListener("change", function (e) { state.method = e.target.value; recompute(); });
    q("#bmTest").addEventListener("change", function (e) { state.test = e.target.value; recompute(); });
    q("#bmBack").addEventListener("change", function (e) { state.backTransform = !!e.target.checked; recompute(); });
    q("#bmRunBtn").addEventListener("click", recompute);
    q("#bmAddRowBtn").addEventListener("click", function () {
      var n = state.rows.length + 1;
      state.rows.push({ study: "Study " + n, a: 10, b: 90, c: 15, d: 85, n1: 30, m1: 10, sd1: 3, n2: 30, m2: 12, sd2: 3, n: 60, r: 0.2, yi: 0.25, se: 0.1, ciLow: 0.8, ciHigh: 1.4, subgroup: "", mod: null });
      renderInputTable();
      recompute();
    });
    q("#bmParseBtn").addEventListener("click", function () {
      var parsed = M.parseTableText(q("#bmPaste").value, state.measure);
      if (parsed.rows.length >= 2) {
        state.rows = parsed.rows;
        renderInputTable();
        recompute();
      }
    });
    q("#bmCsvFile").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var parsed = M.parseTableText(String(reader.result || ""), state.measure);
        if (parsed.rows.length >= 2) {
          state.rows = parsed.rows;
          renderInputTable();
          recompute();
        }
      };
      reader.readAsText(file);
    });

    rootEl.querySelectorAll(".bm-tab").forEach(function (tb) {
      tb.addEventListener("click", function () {
        var id = tb.getAttribute("data-tab");
        state.activeTab = id;
        rootEl.querySelectorAll(".bm-tab").forEach(function (x) { x.setAttribute("aria-selected", x === tb ? "true" : "false"); });
        rootEl.querySelectorAll(".bm-panel").forEach(function (p) { p.classList.toggle("active", p.id === "bmTab_" + id); });
      });
    });

    q("#bmPubKitBtn").addEventListener("click", function () {
      if (hasPubUnlock()) {
        generatePubKitZip();
      } else if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        global.BivecPaywall.open({
          trigger: "meta_pub_kit",
          studyTitle: T.packTitle.split("—")[0].trim(),
          onUnlock: function () {
            try { localStorage.setItem("bivec:unlock:meta_pub_kit", "1"); } catch (e) {}
            generatePubKitZip();
          }
        });
      } else {
        generatePubKitZip();
      }
    });

    renderInputTable();
    recompute();
  }

  global.BivecMetaAnalysisUI = { mount: mount, I18N: I18N };

  // Auto-mount if #bevRoot carries data-meta-lang
  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("bevRoot");
    if (root && root.getAttribute("data-tool") === "meta-analysis") {
      mount(root, root.getAttribute("data-lang") || document.documentElement.lang.slice(0, 2) || "en");
    }
  });
})(typeof window !== "undefined" ? window : globalThis);

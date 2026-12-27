/*!
 * BIVEC Open Lab: Motor Compartido de Cita y Reporte Metodológico APA 7
 * https://somosbivec.com/shared/bivec-apa-citation.js
 * Licencia: MIT · Arquitectura escalable (1 entrada por test -> Drawer + Excel Nota_APA7 + .RIS)
 */
(function (global) {
  "use strict";

  const TEST_CITATIONS = {
    "bf-es": {
      code: "BIVEC-MT-01",
      shortCode: "BF-ES",
      version: "1.3.0",
      year: 2026,
      doi: "10.5281/zenodo.25072172",
      url: "https://somosbivec.com/test-big-five-es/",
      instrumentName: "Test de Personalidad Big Five en Español (BF-ES), adaptación del inventario IPIP-NEO-120",
      instrumentHtml:
        "Para la evaluación de rasgos de personalidad se aplicó el inventario <em>IPIP-NEO-120</em> (Johnson, 2014; Consorcio IPIP, Goldberg et al., 2006), compuesto por 120 reactivos agrupados en 5 macrodominios y 30 facetas con formato de respuesta tipo Likert de 5 puntos (1 a 5). La administración digital, inversión de los 55 ítems negativos, transformación a puntuaciones T y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico <code>BF-ES v1.3.0</code> (Imbaquingo Castro, 2026).",
      instrumentPlain:
        "Para la evaluación de rasgos de personalidad se aplicó el inventario IPIP-NEO-120 (Johnson, 2014; Consorcio IPIP, Goldberg et al., 2006), compuesto por 120 reactivos agrupados en 5 macrodominios y 30 facetas con formato de respuesta tipo Likert de 5 puntos (1 a 5). La administración digital, inversión de los 55 ítems negativos, transformación a puntuaciones T y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico BF-ES v1.3.0 (Imbaquingo Castro, 2026).",
      validityChecksLabel: "control de omisiones, rachas idénticas (LongString), varianza intra-sujeto (IRV), consistencia interna y tiempo de respuesta",
      references: [
        {
          type: "JOUR",
          sortKey: "goldberg",
          authors: ["Goldberg, L. R.", "Johnson, J. A.", "Eber, H. W.", "Hogan, R.", "Ashton, M. C.", "Cloninger, C. R.", "Gough, H. G."],
          year: 2006,
          title: "The international personality item pool and the future of public-domain personality measures",
          journal: "Journal of Research in Personality",
          volume: "40",
          issue: "1",
          pages: "84-96",
          doi: "10.1016/j.jrp.2005.08.007",
          html: "Goldberg, L. R., Johnson, J. A., Eber, H. W., Hogan, R., Ashton, M. C., Cloninger, C. R., &amp; Gough, H. G. (2006). The international personality item pool and the future of public-domain personality measures. <em>Journal of Research in Personality</em>, <em>40</em>(1), 84–96. https://doi.org/10.1016/j.jrp.2005.08.007",
          plain: "Goldberg, L. R., Johnson, J. A., Eber, H. W., Hogan, R., Ashton, M. C., Cloninger, C. R., & Gough, H. G. (2006). The international personality item pool and the future of public-domain personality measures. Journal of Research in Personality, 40(1), 84-96. https://doi.org/10.1016/j.jrp.2005.08.007"
        },
        {
          type: "RPRT",
          sortKey: "imbaquingo",
          authors: ["Imbaquingo Castro, J. A."],
          year: 2026,
          title: "Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120). Edición Hispanohablante (Versión 1.3.0)",
          publisher: "BIVEC Open Lab",
          doi: "10.5281/zenodo.25072172",
          url: "https://somosbivec.com/test-big-five-es/",
          html: "Imbaquingo Castro, J. A. (2026). <em>Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120). Edición Hispanohablante</em> (Versión 1.3.0, pp. 1–39) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.5281/zenodo.25072172 (Aplicación web: https://somosbivec.com/test-big-five-es/)",
          plain: "Imbaquingo Castro, J. A. (2026). Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120). Edición Hispanohablante (Versión 1.3.0, pp. 1-39) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.5281/zenodo.25072172 (Aplicación web: https://somosbivec.com/test-big-five-es/)"
        },
        {
          type: "JOUR",
          sortKey: "johnson",
          authors: ["Johnson, J. A."],
          year: 2014,
          title: "Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120",
          journal: "Journal of Research in Personality",
          volume: "51",
          issue: "",
          pages: "78-89",
          doi: "10.1016/j.jrp.2014.05.003",
          html: "Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. <em>Journal of Research in Personality</em>, <em>51</em>, 78–89. https://doi.org/10.1016/j.jrp.2014.05.003",
          plain: "Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory: Development of the IPIP-NEO-120. Journal of Research in Personality, 51, 78-89. https://doi.org/10.1016/j.jrp.2014.05.003"
        }
      ]
    },

    "phq-gad": {
      code: "BIVEC-MT-02",
      shortCode: "PHQ-9 / GAD-7",
      version: "1.0",
      year: 2026,
      doi: "10.6084/m9.figshare.35444722",
      url: "https://somosbivec.com/phq-gad/",
      instrumentName: "Patient Health Questionnaire-9 (PHQ-9) y Generalized Anxiety Disorder-7 (GAD-7)",
      instrumentHtml:
        "Para la evaluación de sintomatología depresiva y ansiosa se aplicaron el <em>Patient Health Questionnaire-9</em> (PHQ-9; Kroenke et al., 2001) y el <em>Generalized Anxiety Disorder-7</em> (GAD-7; Spitzer et al., 2006), integrados en el índice compuesto PHQ-ADS (Kroenke et al., 2016), con 9 y 7 reactivos respectivamente en formato Likert de 4 puntos (0 = <em>ningún día</em> a 3 = <em>casi todos los días</em>). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico <code>BIVEC-MT-02 v1.0</code> (Imbaquingo Castro, 2026).",
      instrumentPlain:
        "Para la evaluación de sintomatología depresiva y ansiosa se aplicaron el Patient Health Questionnaire-9 (PHQ-9; Kroenke et al., 2001) y el Generalized Anxiety Disorder-7 (GAD-7; Spitzer et al., 2006), integrados en el índice compuesto PHQ-ADS (Kroenke et al., 2016), con 9 y 7 reactivos respectivamente en formato Likert de 4 puntos (0 = ningún día a 3 = casi todos los días). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico BIVEC-MT-02 v1.0 (Imbaquingo Castro, 2026).",
      validityChecksLabel: "control de tiempo mínimo de respuesta, detección de patrones invariantes e inconsistencia interna",
      references: [
        {
          type: "RPRT",
          sortKey: "imbaquingo",
          authors: ["Imbaquingo Castro, J. A."],
          year: 2026,
          title: "Escalas de Depresión y Ansiedad en Español (PHQ-9, PHQ-8, GAD-7 y PHQ-ADS): Manual Técnico, Baremos Hispanos (N = 275.908) y Seguimiento Longitudinal RCI/MCID (BIVEC-MT-02 v1.0)",
          publisher: "BIVEC Open Lab",
          doi: "10.6084/m9.figshare.35444722",
          url: "https://somosbivec.com/phq-gad/",
          html: "Imbaquingo Castro, J. A. (2026). <em>Escalas de Depresión y Ansiedad en Español (PHQ-9, PHQ-8, GAD-7 y PHQ-ADS): Manual Técnico, Baremos Hispanos (N = 275.908) y Seguimiento Longitudinal RCI/MCID</em> (Manual Técnico BIVEC-MT-02, Versión 1.0, pp. 1–37) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35444722 (Aplicación web: https://somosbivec.com/phq-gad/)",
          plain: "Imbaquingo Castro, J. A. (2026). Escalas de Depresión y Ansiedad en Español (PHQ-9, PHQ-8, GAD-7 y PHQ-ADS): Manual Técnico, Baremos Hispanos (N = 275.908) y Seguimiento Longitudinal RCI/MCID (Manual Técnico BIVEC-MT-02, Versión 1.0, pp. 1-37) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35444722 (Aplicación web: https://somosbivec.com/phq-gad/)"
        },
        {
          type: "JOUR",
          sortKey: "kroenke2001",
          authors: ["Kroenke, K.", "Spitzer, R. L.", "Williams, J. B. W."],
          year: 2001,
          title: "The PHQ-9: Validity of a brief depression severity measure",
          journal: "Journal of General Internal Medicine",
          volume: "16",
          issue: "9",
          pages: "606-613",
          doi: "10.1046/j.1525-1497.2001.016009606.x",
          html: "Kroenke, K., Spitzer, R. L., &amp; Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. <em>Journal of General Internal Medicine</em>, <em>16</em>(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x",
          plain: "Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606-613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x"
        },
        {
          type: "JOUR",
          sortKey: "kroenke2016",
          authors: ["Kroenke, K.", "Wu, J.", "Yu, Z.", "Bair, M. J.", "Kean, J.", "Stump, T.", "Monahan, P. O."],
          year: 2016,
          title: "Patient Health Questionnaire Anxiety and Depression Scale: Initial validation in three clinical trials",
          journal: "Psychosomatic Medicine",
          volume: "78",
          issue: "6",
          pages: "716-727",
          doi: "10.1097/PSY.0000000000000322",
          html: "Kroenke, K., Wu, J., Yu, Z., Bair, M. J., Kean, J., Stump, T., &amp; Monahan, P. O. (2016). Patient Health Questionnaire Anxiety and Depression Scale: Initial validation in three clinical trials. <em>Psychosomatic Medicine</em>, <em>78</em>(6), 716–727. https://doi.org/10.1097/PSY.0000000000000322",
          plain: "Kroenke, K., Wu, J., Yu, Z., Bair, M. J., Kean, J., Stump, T., & Monahan, P. O. (2016). Patient Health Questionnaire Anxiety and Depression Scale: Initial validation in three clinical trials. Psychosomatic Medicine, 78(6), 716-727. https://doi.org/10.1097/PSY.0000000000000322"
        },
        {
          type: "JOUR",
          sortKey: "spitzer2006",
          authors: ["Spitzer, R. L.", "Kroenke, K.", "Williams, J. B. W.", "Löwe, B."],
          year: 2006,
          title: "A brief measure for assessing generalized anxiety disorder: The GAD-7",
          journal: "Archives of Internal Medicine",
          volume: "166",
          issue: "10",
          pages: "1092-1097",
          doi: "10.1001/archinte.166.10.1092",
          html: "Spitzer, R. L., Kroenke, K., Williams, J. B. W., &amp; Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. <em>Archives of Internal Medicine</em>, <em>166</em>(10), 1092–1097. https://doi.org/10.1001/archinte.166.10.1092",
          plain: "Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. Archives of Internal Medicine, 166(10), 1092-1097. https://doi.org/10.1001/archinte.166.10.1092"
        }
      ]
    },

    "vocacional": {
      code: "BIVEC-MT-03",
      shortCode: "Holland O*NET Mini-IP",
      version: "2.0",
      year: 2026,
      doi: "10.6084/m9.figshare.35481298",
      url: "https://somosbivec.com/orientacion-vocacional/",
      instrumentName: "Perfil de Intereses Vocacionales de Holland en Español (O*NET® Mini Interest Profiler, 30 ítems)",
      instrumentHtml:
        "Para la evaluación de intereses vocacionales se aplicó el <em>O*NET® Mini Interest Profiler</em> en su versión oficial en español (Rounds et al., 2016), fundamentado en el modelo tipológico hexagonal de Holland (1997; dimensiones Realista, Investigativa, Artística, Social, Empresarial y Convencional), compuesto por 30 reactivos (5 por dimensión) en escala Likert de 5 puntos (0 = <em>me disgusta mucho</em> a 4 = <em>me gusta mucho</em>). La calificación determinística (rango 0–20 por escala), el mapeo ocupacional CINE-F/CIUO-08 y los controles de calidad de respuesta siguieron el protocolo abierto del manual técnico <code>BIVEC-MT-03 v2.0</code> (Imbaquingo Castro, 2026).",
      instrumentPlain:
        "Para la evaluación de intereses vocacionales se aplicó el O*NET Mini Interest Profiler en su versión oficial en español (Rounds et al., 2016), fundamentado en el modelo tipológico hexagonal de Holland (1997; dimensiones Realista, Investigativa, Artística, Social, Empresarial y Convencional), compuesto por 30 reactivos (5 por dimensión) en escala Likert de 5 puntos (0 = me disgusta mucho a 4 = me gusta mucho). La calificación determinística (rango 0-20 por escala), el mapeo ocupacional CINE-F/CIUO-08 y los controles de calidad de respuesta siguieron el protocolo abierto del manual técnico BIVEC-MT-03 v2.0 (Imbaquingo Castro, 2026).",
      validityChecksLabel: "control de tiempo mínimo de respuesta (< 45 s), detección de patrones invariantes (LongString ≥ 18) y diferenciación de perfil (rango ≤ 2 puntos)",
      references: [
        {
          type: "BOOK",
          sortKey: "holland1997",
          authors: ["Holland, J. L."],
          year: 1997,
          title: "Making vocational choices: A theory of vocational personalities and work environments (3rd ed.)",
          publisher: "Psychological Assessment Resources",
          html: "Holland, J. L. (1997). <em>Making vocational choices: A theory of vocational personalities and work environments</em> (3.ª ed.). Psychological Assessment Resources.",
          plain: "Holland, J. L. (1997). Making vocational choices: A theory of vocational personalities and work environments (3rd ed.). Psychological Assessment Resources."
        },
        {
          type: "RPRT",
          sortKey: "imbaquingo2026mt03",
          authors: ["Imbaquingo Castro, J. A."],
          year: 2026,
          title: "Orientación Vocacional de Holland en Español (O*NET Mini-IP, 30 ítems RIASEC), Integración Big Five y Pasarela Ocupacional Hispana (Manual Técnico BIVEC-MT-03 v1.0)",
          publisher: "BIVEC Open Lab",
          doi: "10.6084/m9.figshare.35481298",
          url: "https://somosbivec.com/orientacion-vocacional/",
          html: "Imbaquingo Castro, J. A. (2026). <em>Orientación Vocacional de Holland en Español (O*NET® Mini-IP, 30 ítems RIASEC), Integración Big Five y Pasarela Ocupacional Hispana</em> (Manual Técnico BIVEC-MT-03, Versión 1.0) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35481298 (Aplicación web: https://somosbivec.com/orientacion-vocacional/)",
          plain: "Imbaquingo Castro, J. A. (2026). Orientación Vocacional de Holland en Español (O*NET Mini-IP, 30 ítems RIASEC), Integración Big Five y Pasarela Ocupacional Hispana (Manual Técnico BIVEC-MT-03, Versión 1.0) [Manual técnico y aplicación web]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35481298 (Aplicación web: https://somosbivec.com/orientacion-vocacional/)"
        },
        {
          type: "RPRT",
          sortKey: "rounds2016",
          authors: ["Rounds, J.", "Wee, C. J. M.", "Cao, M.", "Song, Q. C.", "Lewis, P."],
          year: 2016,
          title: "Development of an O*NET Mini Interest Profiler (Mini-IP) for mobile devices: Psychometric characteristics",
          publisher: "National Center for O*NET Development, U.S. Department of Labor (USDOL/ETA)",
          url: "https://www.onetcenter.org/reports/Mini-IP.html",
          html: "Rounds, J., Wee, C. J. M., Cao, M., Song, Q. C., &amp; Lewis, P. (2016). <em>Development of an O*NET® Mini Interest Profiler (Mini-IP) for mobile devices: Psychometric characteristics</em>. National Center for O*NET Development, U.S. Department of Labor. https://www.onetcenter.org/reports/Mini-IP.html",
          plain: "Rounds, J., Wee, C. J. M., Cao, M., Song, Q. C., & Lewis, P. (2016). Development of an O*NET Mini Interest Profiler (Mini-IP) for mobile devices: Psychometric characteristics. National Center for O*NET Development, U.S. Department of Labor. https://www.onetcenter.org/reports/Mini-IP.html"
        }
      ]
    },
    "burnout": {
      code: "BIVEC-MT-04",
      shortCode: "CBI-19",
      version: "2.0",
      year: 2026,
      doi: "10.6084/m9.figshare.35481310",
      url: "https://somosbivec.com/burnout-laboral/",
      manualCode: "BIVEC-MT-04 v2.0",
      portalUrl: "https://somosbivec.com/burnout-laboral/",
      instrumentName: "Copenhagen Burnout Inventory en Español (CBI-19, 19 ítems)",
      validityChecksLabel: "control de tiempo mínimo de respuesta (< 25 s o ≥ 50 % de ítems < 1,2 s), detección de respuestas invariantes (LongString ≥ 12 incluyendo ítem invertido wb7) y alerta preventiva PB ≥ 75",
      instrumentHtml:
        "Para la evaluación del desgaste ocupacional se aplicó el <em>Copenhagen Burnout Inventory</em> en su adaptación al español (CBI-19; Kristensen et al., 2005; Molinero Ruiz et al., 2013), compuesto por 19 reactivos distribuidos en tres subescalas independientes (0 a 100 puntos): Desgaste Personal (PB, 6 ítems), Desgaste Laboral (WB, 7 ítems con inversión única en <code>wb7</code>) y Desgaste por Clientes (CB, 6 ítems opcionales). La aplicación digital sin datos personales, calificación determinística (regla de prorrateo &ge; 50 % y redondeo <code>ROUND_HALF_UP</code>) y control automático de calidad de respuesta siguieron el protocolo abierto <code>BIVEC-MT-04 v2.0</code> y los valores de referencia meta-analíticos sectoriales <code>BIVEC-WP-04 v1.5</code> (Imbaquingo Castro, 2026).",
      instrumentPlain:
        "Para la evaluación del desgaste ocupacional se aplicó el Copenhagen Burnout Inventory en su adaptación al español (CBI-19; Kristensen et al., 2005; Molinero Ruiz et al., 2013), compuesto por 19 reactivos distribuidos en tres subescalas independientes (0 a 100 puntos): Desgaste Personal (PB, 6 ítems), Desgaste Laboral (WB, 7 ítems con inversión única en wb7) y Desgaste por Clientes (CB, 6 ítems opcionales). La aplicación digital sin datos personales, calificación determinística (regla de prorrateo >= 50 % y redondeo ROUND_HALF_UP) y control automático de calidad de respuesta siguieron el protocolo abierto BIVEC-MT-04 v2.0 y los valores de referencia meta-analíticos sectoriales BIVEC-WP-04 v1.5 (Imbaquingo Castro, 2026).",
      references: [
        {
          type: "RPRT",
          sortKey: "imbaquingo_cbi",
          authors: ["Imbaquingo Castro, J. A."],
          year: 2026,
          title: "Copenhagen Burnout Inventory en Español (CBI-19): Manual Técnico, Meta-Análisis REGEMA de Generalización de Fiabilidad (21 Cohortes) y Kit Determinista (BIVEC-MT-04 v1.0)",
          publisher: "BIVEC Open Lab",
          doi: "10.6084/m9.figshare.35481310",
          url: "https://somosbivec.com/burnout-laboral/",
          html: "Imbaquingo Castro, J. A. (2026). <em>Copenhagen Burnout Inventory en Español (CBI-19): Manual Técnico, Meta-Análisis REGEMA de Generalización de Fiabilidad (21 Cohortes) y Kit Determinista</em> (Manual Técnico BIVEC-MT-04, Versión 1.0) [Manual técnico y conjunto de datos]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35481310 (Aplicación web: https://somosbivec.com/burnout-laboral/)",
          plain: "Imbaquingo Castro, J. A. (2026). Copenhagen Burnout Inventory en Español (CBI-19): Manual Técnico, Meta-Análisis REGEMA de Generalización de Fiabilidad (21 Cohortes) y Kit Determinista (Manual Técnico BIVEC-MT-04, Versión 1.0) [Manual técnico y conjunto de datos]. BIVEC Open Lab. https://doi.org/10.6084/m9.figshare.35481310 (Aplicación web: https://somosbivec.com/burnout-laboral/)"
        },
        {
          type: "JOUR",
          sortKey: "kristensen2005",
          authors: ["Kristensen, T. S.", "Borritz, M.", "Villadsen, E.", "Christensen, K. B."],
          year: 2005,
          title: "The Copenhagen Burnout Inventory: A new tool for the assessment of burnout",
          journal: "Work & Stress",
          volume: "19",
          issue: "3",
          pages: "192-207",
          doi: "10.1080/02678370500297720",
          html: "Kristensen, T. S., Borritz, M., Villadsen, E., &amp; Christensen, K. B. (2005). The Copenhagen Burnout Inventory: A new tool for the assessment of burnout. <em>Work &amp; Stress</em>, <em>19</em>(3), 192–207. https://doi.org/10.1080/02678370500297720",
          plain: "Kristensen, T. S., Borritz, M., Villadsen, E., & Christensen, K. B. (2005). The Copenhagen Burnout Inventory: A new tool for the assessment of burnout. Work & Stress, 19(3), 192-207. https://doi.org/10.1080/02678370500297720"
        },
        {
          type: "JOUR",
          sortKey: "molinero2013",
          authors: ["Molinero Ruiz, E.", "Basart Gómez-Quintero, H.", "Moncada Lluis, S."],
          year: 2013,
          title: "Fiabilidad y validez del Copenhagen Burnout Inventory para su uso en España",
          journal: "Revista Española de Salud Pública",
          volume: "87",
          issue: "2",
          pages: "165-179",
          doi: "10.4321/S1135-57272013000200006",
          html: "Molinero Ruiz, E., Basart Gómez-Quintero, H., &amp; Moncada Lluis, S. (2013). Fiabilidad y validez del Copenhagen Burnout Inventory para su uso en España. <em>Revista Española de Salud Pública</em>, <em>87</em>(2), 165–179. https://doi.org/10.4321/S1135-57272013000200006",
          plain: "Molinero Ruiz, E., Basart Gómez-Quintero, H., & Moncada Lluis, S. (2013). Fiabilidad y validez del Copenhagen Burnout Inventory para su uso en España. Revista Española de Salud Pública, 87(2), 165-179. https://doi.org/10.4321/S1135-57272013000200006"
        }
      ]
    }
  };

  // Sub-variants sharing BIVEC-MT-02 metadata cleanly
  TEST_CITATIONS["phq9"] = Object.assign({}, TEST_CITATIONS["phq-gad"], {
    shortCode: "PHQ-9",
    instrumentHtml:
      "Para la evaluación de sintomatología depresiva se aplicó el <em>Patient Health Questionnaire-9</em> (PHQ-9; Kroenke et al., 2001), compuesto por 9 reactivos en formato Likert de 4 puntos (0 = <em>ningún día</em> a 3 = <em>casi todos los días</em>). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico <code>BIVEC-MT-02 v1.0</code> (Imbaquingo Castro, 2026).",
    instrumentPlain:
      "Para la evaluación de sintomatología depresiva se aplicó el Patient Health Questionnaire-9 (PHQ-9; Kroenke et al., 2001), compuesto por 9 reactivos en formato Likert de 4 puntos (0 = ningún día a 3 = casi todos los días). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico BIVEC-MT-02 v1.0 (Imbaquingo Castro, 2026).",
    references: TEST_CITATIONS["phq-gad"].references.filter(function (r) {
      return r.sortKey === "imbaquingo" || r.sortKey === "kroenke2001";
    })
  });

  TEST_CITATIONS["gad7"] = Object.assign({}, TEST_CITATIONS["phq-gad"], {
    shortCode: "GAD-7",
    instrumentHtml:
      "Para la evaluación de sintomatología ansiosa se aplicó el <em>Generalized Anxiety Disorder-7</em> (GAD-7; Spitzer et al., 2006), compuesto por 7 reactivos en formato Likert de 4 puntos (0 = <em>ningún día</em> a 3 = <em>casi todos los días</em>). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico <code>BIVEC-MT-02 v1.0</code> (Imbaquingo Castro, 2026).",
    instrumentPlain:
      "Para la evaluación de sintomatología ansiosa se aplicó el Generalized Anxiety Disorder-7 (GAD-7; Spitzer et al., 2006), compuesto por 7 reactivos en formato Likert de 4 puntos (0 = ningún día a 3 = casi todos los días). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico BIVEC-MT-02 v1.0 (Imbaquingo Castro, 2026).",
    references: TEST_CITATIONS["phq-gad"].references.filter(function (r) {
      return r.sortKey === "imbaquingo" || r.sortKey === "spitzer2006";
    })
  });

  TEST_CITATIONS["phq8"] = Object.assign({}, TEST_CITATIONS["phq-gad"], {
    shortCode: "PHQ-8 + GAD-7",
    instrumentHtml:
      "Para la evaluación poblacional de sintomatología depresiva y ansiosa sin ítem de autolesión se aplicaron el <em>Patient Health Questionnaire-8</em> (PHQ-8; Kroenke et al., 2009) y el <em>Generalized Anxiety Disorder-7</em> (GAD-7; Spitzer et al., 2006), con 8 y 7 reactivos respectivamente en formato Likert de 4 puntos (0 a 3). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico <code>BIVEC-MT-02 v1.0</code> (Imbaquingo Castro, 2026).",
    instrumentPlain:
      "Para la evaluación poblacional de sintomatología depresiva y ansiosa sin ítem de autolesión se aplicaron el Patient Health Questionnaire-8 (PHQ-8; Kroenke et al., 2009) y el Generalized Anxiety Disorder-7 (GAD-7; Spitzer et al., 2006), con 8 y 7 reactivos respectivamente en formato Likert de 4 puntos (0 a 3). La administración digital, puntuación determinística y verificación de calidad de respuesta siguieron el protocolo estandarizado del manual técnico BIVEC-MT-02 v1.0 (Imbaquingo Castro, 2026).",
    references: [
      TEST_CITATIONS["phq-gad"].references[0],
      {
        type: "JOUR",
        sortKey: "kroenke2009",
        authors: ["Kroenke, K.", "Strine, T. W.", "Spitzer, R. L.", "Williams, J. B. W.", "Berry, J. T.", "Mokdad, A. H."],
        year: 2009,
        title: "The PHQ-8 as a measure of current depression in the general population",
        journal: "Journal of Affective Disorders",
        volume: "114",
        issue: "1-3",
        pages: "163-173",
        doi: "10.1016/j.jad.2008.06.026",
        html: "Kroenke, K., Strine, T. W., Spitzer, R. L., Williams, J. B. W., Berry, J. T., &amp; Mokdad, A. H. (2009). The PHQ-8 as a measure of current depression in the general population. <em>Journal of Affective Disorders</em>, <em>114</em>(1–3), 163–173. https://doi.org/10.1016/j.jad.2008.06.026",
        plain: "Kroenke, K., Strine, T. W., Spitzer, R. L., Williams, J. B. W., Berry, J. T., & Mokdad, A. H. (2009). The PHQ-8 as a measure of current depression in the general population. Journal of Affective Disorders, 114(1-3), 163-173. https://doi.org/10.1016/j.jad.2008.06.026"
      },
      TEST_CITATIONS["phq-gad"].references[3]
    ]
  });

  function resolveKey(testId) {
    var k = String(testId || "bf-es").trim().toLowerCase();
    var flat = k.replace(/[\s_-]+/g, "");
    if (k.indexOf("cbi") !== -1 || k.indexOf("burnout") !== -1 || k.indexOf("mt-04") !== -1 || flat.indexOf("mt04") !== -1 || k.indexOf("regema") !== -1) return "burnout";
    if (k.indexOf("voc") !== -1 || k.indexOf("onet") !== -1 || k.indexOf("holland") !== -1 || k.indexOf("riasec") !== -1 || k.indexOf("mt-03") !== -1 || flat.indexOf("mt03") !== -1) return "vocacional";
    if (k.indexOf("bf") !== -1 || k.indexOf("big") !== -1 || k.indexOf("ipip") !== -1) return "bf-es";
    if (flat === "phq8" || k.indexOf("phq8") !== -1 || k.indexOf("phq-8") !== -1) return "phq8";
    if (flat === "phq9" || k === "phq-9" || k.indexOf("phq-9-only") !== -1 || k.indexOf("phq9-es") !== -1) return "phq9";
    if (flat === "gad7" || k === "gad-7" || k.indexOf("gad-7-only") !== -1 || k.indexOf("gad7-es") !== -1) return "gad7";
    return "phq-gad";
  }

  function fmtDateEs(tsSec) {
    if (!tsSec) return "";
    var d = new Date(tsSec * 1000);
    if (isNaN(d.getTime())) return "";
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return d.getDate() + " de " + months[d.getMonth()] + " de " + d.getFullYear();
  }

  function buildInstrumentBlock(testId) {
    var cfg = TEST_CITATIONS[resolveKey(testId)];
    return {
      html: "<p>" + cfg.instrumentHtml + "</p><p style=\"color:#475569;font-size:0.8rem;margin-top:0.5rem;\"><em>[Sugerencia: agrega aquí la consistencia interna (&alpha; o &omega;) obtenida en tu propia muestra tras el análisis estadístico.]</em></p>",
      plain: cfg.instrumentPlain + " [Nota: agrega aquí la consistencia interna (alfa o omega) obtenida en tu propia muestra tras el análisis estadístico.]"
    };
  }

  function buildProcedureBlock(testId, stats) {
    var cfg = TEST_CITATIONS[resolveKey(testId)];
    var s = stats || {};
    var totalN = Math.max(0, Number(s.totalN || 0));
    var flaggedK = Math.max(0, Number(s.flaggedK || 0));
    var validN = s.validN !== undefined && s.validN !== null ? Math.max(0, Number(s.validN)) : Math.max(0, totalN - flaggedK);
    var d1 = fmtDateEs(s.startTs);
    var d2 = fmtDateEs(s.endTs);
    var datePhrase = "";
    if (d1 && d2 && d1 !== d2) datePhrase = " entre el " + d1 + " y el " + d2;
    else if (d1) datePhrase = " el " + d1;

    var pctFlag = totalN > 0 ? ((flaggedK / totalN) * 100).toFixed(1).replace(".", ",") : "0,0";
    var pctValid = totalN > 0 ? ((validN / totalN) * 100).toFixed(1).replace(".", ",") : "100,0";

    var depHtml, depPlain;
    if (flaggedK === 0) {
      depHtml = "Ningún registro presentó alertas automáticas de calidad de respuesta (" + cfg.validityChecksLabel + "), conservándose el total de la muestra (<em>n</em> = <mark class=\"bapa-dyn\">" + validN + "</mark>, 100 %) para el análisis estadístico.";
      depPlain = "Ningún registro presentó alertas automáticas de calidad de respuesta (" + cfg.validityChecksLabel + "), conservándose el total de la muestra (n = " + validN + ", 100 %) para el análisis estadístico.";
    } else {
      depHtml = "Tras aplicar los controles automáticos de calidad de respuesta del protocolo (" + cfg.validityChecksLabel + "), se identificaron <em>k</em> = <mark class=\"bapa-dyn\">" + flaggedK + "</mark> registros con alertas de validez (" + pctFlag + " %), resultando en una muestra depurada de <em>n</em> = <mark class=\"bapa-dyn\">" + validN + "</mark> protocolos válidos (" + pctValid + " %) para el análisis estadístico.";
      depPlain = "Tras aplicar los controles automáticos de calidad de respuesta del protocolo (" + cfg.validityChecksLabel + "), se identificaron k = " + flaggedK + " registros con alertas de validez (" + pctFlag + " %), resultando en una muestra depurada de n = " + validN + " protocolos válidos (" + pctValid + " %) para el análisis estadístico.";
    }

    var p1Html = "La recolección de datos se realizó de forma asincrónica en línea mediante la aplicación web de BIVEC Open Lab, con aceptación previa de consentimiento informado y bajo un esquema anónimo sin registro de datos personales identificables" + datePhrase + ". Se registraron inicialmente <em>N</em> = <mark class=\"bapa-dyn\">" + totalN + "</mark> " + (totalN === 1 ? "participación" : "participaciones") + ". " + depHtml;
    var p1Plain = "La recolección de datos se realizó de forma asincrónica en línea mediante la aplicación web de BIVEC Open Lab, con aceptación previa de consentimiento informado y bajo un esquema anónimo sin registro de datos personales identificables" + datePhrase + ". Se registraron inicialmente N = " + totalN + " " + (totalN === 1 ? "participación" : "participaciones") + ". " + depPlain;

    return {
      html: "<p>" + p1Html + "</p>",
      plain: p1Plain
    };
  }

  function buildReferencesBlock(testId) {
    var cfg = TEST_CITATIONS[resolveKey(testId)];
    var refs = cfg.references.slice().sort(function (a, b) {
      return a.sortKey.localeCompare(b.sortKey);
    });
    var html = refs.map(function (r) {
      var linked = String(r.html || "").replace(/(https:\/\/(?:doi\.org|somosbivec\.com)\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#142B47;text-decoration:underline;">$1</a>');
      return "<p class=\"bapa-ref\" style=\"padding-left:2em;text-indent:-2em;margin:0 0 0.65em;\">" + linked + "</p>";
    }).join("");
    var plain = refs.map(function (r) { return r.plain; }).join("\n\n");
    return { html: html, plain: plain };
  }

  function buildRisFile(testId) {
    var cfg = TEST_CITATIONS[resolveKey(testId)];
    var refs = cfg.references.slice().sort(function (a, b) {
      return a.sortKey.localeCompare(b.sortKey);
    });
    return refs.map(function (r) {
      var lines = ["TY  - " + (r.type || "RPRT")];
      (r.authors || []).forEach(function (a) { lines.push("AU  - " + a); });
      lines.push("PY  - " + r.year);
      lines.push("TI  - " + r.title);
      if (r.journal) {
        lines.push("T2  - " + r.journal);
        lines.push("JO  - " + r.journal);
      }
      if (r.publisher) lines.push("PB  - " + r.publisher);
      if (r.type === "RPRT" && cfg.code) {
        lines.push("M1  - " + cfg.code);
        lines.push("ET  - " + cfg.version);
        lines.push("LA  - es");
      }
      if (r.volume) lines.push("VL  - " + r.volume);
      if (r.issue) lines.push("IS  - " + r.issue);
      if (r.pages) {
        var sp = r.pages.split("-");
        lines.push("SP  - " + sp[0]);
        if (sp[1]) lines.push("EP  - " + sp[1]);
      }
      if (r.doi) lines.push("DO  - " + r.doi);
      if (r.url) lines.push("UR  - " + r.url);
      lines.push("ER  - ");
      return lines.join("\r\n");
    }).join("\r\n\r\n") + "\r\n";
  }

  function braceAcronyms(str) {
    return String(str || "").replace(/\b(BIVEC|BF-ES|IPIP-NEO-120|PHQ-9|PHQ-8|GAD-7|PHQ-ADS|OCEAN|Big Five|Five Factor Model|RIASEC|Holland|CINE-F|ESCO|CBI-19|REGEMA|PRISMA)\b/g, "{$1}");
  }

  function buildBibtexFile(testId) {
    var cfg = TEST_CITATIONS[resolveKey(testId)];
    var refs = cfg.references.slice().sort(function (a, b) {
      return a.sortKey.localeCompare(b.sortKey);
    });
    return refs.map(function (r) {
      var entryType = r.type === "JOUR" ? "article" : (r.type === "BOOK" ? "book" : "techreport");
      var citeKey = (r.sortKey || "ref") + "_" + r.year + (r.type === "RPRT" ? "_" + cfg.code.toLowerCase().replace(/[^a-z0-9]/g, "") : "");
      var fields = [
        "  author  = {" + (r.authors || []).join(" and ") + "}",
        "  year    = {" + r.year + "}",
        "  title   = {" + braceAcronyms(r.title) + "}"
      ];
      if (r.journal) fields.push("  journal = {" + r.journal + "}");
      if (r.type === "BOOK" && r.publisher) {
        fields.push("  publisher = {{" + r.publisher + "}}");
      } else if (r.type === "RPRT") {
        fields.push("  institution = {{" + (r.publisher || "BIVEC Open Lab") + "}}");
        if (cfg.code) fields.push("  number  = {" + cfg.code + "}");
      }
      if (r.volume) fields.push("  volume  = {" + r.volume + "}");
      if (r.issue) fields.push("  number  = {" + r.issue + "}");
      if (r.pages) fields.push("  pages   = {" + r.pages.replace("-", "--") + "}");
      if (r.doi) fields.push("  doi     = {" + r.doi + "}");
      if (r.url) fields.push("  url     = {" + r.url + "}");
      return "@" + entryType + "{" + citeKey + ",\n" + fields.join(",\n") + "\n}";
    }).join("\n\n") + "\n";
  }

  function downloadBibtex(testId) {
    var key = resolveKey(testId);
    var cfg = TEST_CITATIONS[key];
    var bib = buildBibtexFile(key);
    var blob = new Blob([bib], { type: "application/x-bibtex;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "BIVEC_" + cfg.code.replace(/[^A-Za-z0-9_-]/g, "") + "_APA7.bib";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function downloadRis(testId) {
    var key = resolveKey(testId);
    var cfg = TEST_CITATIONS[key];
    var ris = buildRisFile(key);
    var blob = new Blob([ris], { type: "application/x-research-info-systems;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "BIVEC_" + cfg.code.replace(/[^A-Za-z0-9_-]/g, "") + "_APA7.ris";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function buildExcelRows(testId, stats) {
    var key = resolveKey(testId);
    var cfg = TEST_CITATIONS[key];
    var b1 = buildInstrumentBlock(key);
    var b2 = buildProcedureBlock(key, stats);
    var b3 = buildReferencesBlock(key);
    return [
      ["Seccion_Tesis_APA7", "Texto_Base_Listo_Para_Copiar"],
      ["Codigo_Protocolo", cfg.code + " v" + cfg.version + " (" + cfg.shortCode + ")"],
      ["1. Metodo - Instrumentos", b1.plain],
      ["2. Metodo - Procedimiento y depuracion", b2.plain],
      ["3. Referencias (APA 7)", b3.plain],
      ["Aviso_Academico", "Texto base APA 7 generado automaticamente por BIVEC Open Lab. Adapte la redaccion a las normas de su universidad."]
    ];
  }

  async function copyRich(html, plain) {
    try {
      if (navigator.clipboard && global.ClipboardItem) {
        var item = new global.ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" })
        });
        await navigator.clipboard.write([item]);
        return true;
      }
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plain);
        return true;
      }
    } catch (e) {}
    var ta = document.createElement("textarea");
    ta.value = plain;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;left:-9999px;";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return Boolean(ok);
  }

  var _injected = false;
  var _state = { testId: "bf-es", stats: {}, tab: "instrument" };

  function ensureUI() {
    if (_injected) return;
    _injected = true;

    var st = document.createElement("style");
    st.id = "bivecApaStyle";
    st.textContent = [
      "#bivecApaBackdrop{position:fixed;inset:0;background:rgba(15,23,42,0.36);z-index:180;opacity:0;pointer-events:none;transition:opacity .18s ease;}",
      "#bivecApaBackdrop.open{opacity:1;pointer-events:auto;}",
      "#bivecApaDrawer{position:fixed;top:0;right:0;bottom:0;width:min(540px,100vw);background:#fff;z-index:181;display:flex;flex-direction:column;box-shadow:-12px 0 36px rgba(15,23,42,0.16);transform:translateX(100%);transition:transform .22s cubic-bezier(.2,0,0,1);font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0F172A;}",
      "#bivecApaDrawer.open{transform:translateX(0);}",
      ".bapa-head{display:flex;align-items:flex-start;justify-content:space-between;gap:0.75rem;padding:1.15rem 1.25rem 0.9rem;border-bottom:1px solid #E2E8F0;flex-shrink:0;}",
      ".bapa-title{margin:0;font-size:1.02rem;font-weight:600;color:#0F172A;letter-spacing:-0.015em;}",
      ".bapa-sub{margin:0.2rem 0 0;font-size:0.78rem;color:#64748B;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}",
      ".bapa-x{width:34px;height:34px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;color:#475569;font-size:1.05rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}",
      ".bapa-x:hover{background:#F8FAFC;color:#0F172A;}",
      ".bapa-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0.35rem;padding:0.8rem 1.25rem 0.65rem;background:#F8FAFC;border-bottom:1px solid #E2E8F0;flex-shrink:0;}",
      ".bapa-tab{height:36px;padding:0 0.5rem;border-radius:8px;border:1px solid transparent;background:transparent;color:#475569;font:inherit;font-size:0.8rem;font-weight:500;cursor:pointer;transition:all .14s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".bapa-tab.active{background:#fff;border-color:#CBD5E1;color:#142B47;font-weight:600;box-shadow:0 1px 2px rgba(15,23,42,0.06);}",
      ".bapa-body{flex:1;overflow-y:auto;padding:1.1rem 1.25rem;display:flex;flex-direction:column;gap:0.85rem;}",
      ".bapa-box{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:1rem 1.1rem;font-size:0.87rem;line-height:1.68;color:#0F172A;}",
      ".bapa-box p{margin:0 0 0.65rem;}.bapa-box p:last-child{margin-bottom:0;}",
      ".bapa-box code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82em;background:#E9EFF6;color:#142B47;padding:0.08rem 0.35rem;border-radius:4px;}",
      ".bapa-dyn{background:#E6F4F1;color:#0F766E;font-weight:600;padding:0.05rem 0.3rem;border-radius:4px;}",
      ".bapa-note{margin:0;font-size:0.78rem;color:#64748B;line-height:1.5;}",
      ".bapa-foot{padding:0.95rem 1.25rem max(0.95rem,env(safe-area-inset-bottom));border-top:1px solid #E2E8F0;background:#fff;display:flex;flex-wrap:wrap;align-items:center;gap:0.55rem;flex-shrink:0;}",
      ".bapa-btn{display:inline-flex;align-items:center;justify-content:center;gap:0.4rem;height:40px;padding:0 1rem;border-radius:9px;font:inherit;font-size:0.84rem;font-weight:600;cursor:pointer;border:1px solid #142B47;background:#142B47;color:#fff;transition:background .14s;}",
      ".bapa-btn:hover{background:#0F2238;}",
      ".bapa-btn.soft{background:#fff;color:#0F172A;border-color:#CBD5E1;}",
      ".bapa-btn.soft:hover{background:#F8FAFC;border-color:#94A3B8;}",
      ".bapa-ris{margin-left:auto;background:none;border:none;color:#142B47;font:inherit;font-size:0.8rem;font-weight:600;text-decoration:underline;text-underline-offset:2px;cursor:pointer;padding:0.25rem 0.2rem;}",
      "@media(max-width:640px){#bivecApaDrawer{top:auto;left:0;right:0;bottom:0;width:100vw;height:85dvh;border-radius:18px 18px 0 0;transform:translateY(100%);}#bivecApaDrawer.open{transform:translateY(0);}.bapa-btn{flex:1 1 auto;}.bapa-ris{width:100%;margin-left:0;text-align:center;padding-top:0.35rem;}}"
    ].join("");
    document.head.appendChild(st);

    var bg = document.createElement("div");
    bg.id = "bivecApaBackdrop";
    bg.addEventListener("click", function () { closeDrawer(false); });

    var drw = document.createElement("aside");
    drw.id = "bivecApaDrawer";
    drw.setAttribute("role", "dialog");
    drw.setAttribute("aria-modal", "true");
    drw.setAttribute("aria-labelledby", "bapaTitle");
    drw.innerHTML =
      '<div class="bapa-head">' +
        '<div><h3 id="bapaTitle" class="bapa-title">Nota metodológica y cita (APA 7)</h3><p id="bapaSub" class="bapa-sub"></p></div>' +
        '<button type="button" class="bapa-x" id="bapaClose" aria-label="Cerrar"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
      '</div>' +
      '<div class="bapa-tabs" role="tablist">' +
        '<button type="button" class="bapa-tab active" data-btab="instrument" role="tab">Instrumento</button>' +
        '<button type="button" class="bapa-tab" data-btab="procedure" role="tab">Procedimiento</button>' +
        '<button type="button" class="bapa-tab" data-btab="references" role="tab">Referencias</button>' +
      '</div>' +
      '<div class="bapa-body">' +
        '<div id="bapaPreview" class="bapa-box"></div>' +
        '<p class="bapa-note">Texto base APA 7 (copia cursivas y sangría francesa directo a Word o Google Docs). Adapte la redacción al estilo de su universidad.</p>' +
      '</div>' +
      '<div class="bapa-foot">' +
        '<button type="button" id="bapaCopyOne" class="bapa-btn">Copiar esta sección</button>' +
        '<button type="button" id="bapaCopyAll" class="bapa-btn soft">Copiar los 3 bloques</button>' +
        '<button type="button" id="bapaCopyBib" class="bapa-btn soft" style="display:none;">Copiar BibTeX</button>' +
        '<button type="button" id="bapaCopyDoi" class="bapa-btn soft" style="display:none;">Copiar DOI</button>' +
        '<button type="button" id="bapaBibDlBtn" class="bapa-ris" style="display:none;">.BIB</button>' +
        '<button type="button" id="bapaRisBtn" class="bapa-ris" style="display:none;">.RIS (Zotero / Mendeley)</button>' +
      '</div>';

    document.body.appendChild(bg);
    document.body.appendChild(drw);

    drw.querySelector("#bapaClose").addEventListener("click", function () { closeDrawer(false); });
    Array.prototype.forEach.call(drw.querySelectorAll(".bapa-tab"), function (btn) {
      btn.addEventListener("click", function () {
        _state.tab = btn.getAttribute("data-btab");
        renderDrawer();
      });
    });

    drw.querySelector("#bapaCopyOne").addEventListener("click", async function (e) {
      var btn = e.currentTarget;
      var blk = getActiveBlock();
      var ok = await copyRich(blk.html, blk.plain);
      flashBtn(btn, ok ? "Copiado ✓" : "Copia manual (Ctrl+C)");
    });

    drw.querySelector("#bapaCopyAll").addEventListener("click", async function (e) {
      var btn = e.currentTarget;
      var b1 = buildInstrumentBlock(_state.testId);
      var b2 = buildProcedureBlock(_state.testId, _state.stats);
      var b3 = buildReferencesBlock(_state.testId);
      var html = "<h4>Instrumento</h4>" + b1.html + "<h4>Procedimiento</h4>" + b2.html + "<h4>Referencias</h4>" + b3.html;
      var plain = "INSTRUMENTO\n" + b1.plain + "\n\nPROCEDIMIENTO\n" + b2.plain + "\n\nREFERENCIAS (APA 7)\n" + b3.plain;
      var ok = await copyRich(html, plain);
      flashBtn(btn, ok ? "3 bloques copiados ✓" : "Copia manual (Ctrl+C)");
    });

    drw.querySelector("#bapaCopyBib").addEventListener("click", async function (e) {
      var btn = e.currentTarget;
      var bib = buildBibtexFile(_state.testId);
      var ok = await copyRich("<pre>" + bib + "</pre>", bib);
      flashBtn(btn, ok ? "BibTeX copiado ✓" : "Copia manual");
    });

    drw.querySelector("#bapaCopyDoi").addEventListener("click", async function (e) {
      var btn = e.currentTarget;
      var cfg = TEST_CITATIONS[resolveKey(_state.testId)];
      var target = cfg.doi ? ("https://doi.org/" + cfg.doi) : cfg.url;
      var ok = await copyRich(target, target);
      flashBtn(btn, ok ? (cfg.doi ? "DOI copiado ✓" : "URL copiada ✓") : "Copia manual");
    });

    drw.querySelector("#bapaBibDlBtn").addEventListener("click", function () {
      downloadBibtex(_state.testId);
    });

    drw.querySelector("#bapaRisBtn").addEventListener("click", function () {
      downloadRis(_state.testId);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isDrawerOpen()) {
        closeDrawer(false);
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      }
    }, true);
  }

  function flashBtn(btn, msg) {
    if (!btn.dataset.origTxt) btn.dataset.origTxt = btn.textContent;
    btn.textContent = msg;
    clearTimeout(btn._flashTmr);
    btn._flashTmr = setTimeout(function () { btn.textContent = btn.dataset.origTxt || btn.textContent; }, 1800);
  }

  function getActiveBlock() {
    if (_state.tab === "procedure") return buildProcedureBlock(_state.testId, _state.stats);
    if (_state.tab === "references") return buildReferencesBlock(_state.testId);
    return buildInstrumentBlock(_state.testId);
  }

  function renderDrawer() {
    var key = resolveKey(_state.testId);
    var cfg = TEST_CITATIONS[key];
    var drw = document.getElementById("bivecApaDrawer");
    if (!drw) return;
    drw.querySelector("#bapaSub").textContent = cfg.code + " · v" + cfg.version + " · " + cfg.shortCode;
    Array.prototype.forEach.call(drw.querySelectorAll(".bapa-tab"), function (b) {
      var active = b.getAttribute("data-btab") === _state.tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    drw.querySelector("#bapaPreview").innerHTML = getActiveBlock().html;
    var isRefs = _state.tab === "references";
    drw.querySelector("#bapaCopyBib").style.display = isRefs ? "inline-flex" : "none";
    var doiBtn = drw.querySelector("#bapaCopyDoi");
    doiBtn.style.display = isRefs ? "inline-flex" : "none";
    doiBtn.dataset.origTxt = cfg.doi ? "Copiar DOI" : "Copiar URL";
    doiBtn.textContent = cfg.doi ? "Copiar DOI" : "Copiar URL";
    drw.querySelector("#bapaBibDlBtn").style.display = isRefs ? "inline-block" : "none";
    drw.querySelector("#bapaRisBtn").style.display = isRefs ? "inline-block" : "none";
  }

  var _bapaHistPushed = false;
  var _bapaHistIgnore = false;

  function isDrawerOpen() {
    var drw = document.getElementById("bivecApaDrawer");
    return Boolean(drw && drw.classList.contains("open"));
  }

  function openDrawer(testId, stats, initialTab) {
    ensureUI();
    _state.testId = resolveKey(testId);
    _state.stats = stats || {};
    _state.tab = initialTab || ((_state.stats.totalN || 0) > 0 ? "procedure" : "instrument");
    renderDrawer();
    document.getElementById("bivecApaBackdrop").classList.add("open");
    document.getElementById("bivecApaDrawer").classList.add("open");
    if (!_bapaHistPushed) {
      try { history.pushState({ bapaDrawer: true }, ""); _bapaHistPushed = true; } catch (e) {}
    }
  }

  function closeDrawer(fromPopState) {
    var bg = document.getElementById("bivecApaBackdrop");
    var drw = document.getElementById("bivecApaDrawer");
    if (bg) bg.classList.remove("open");
    if (drw) drw.classList.remove("open");
    if (!fromPopState && _bapaHistPushed) {
      _bapaHistPushed = false;
      if (history.state && history.state.bapaDrawer) {
        _bapaHistIgnore = true;
        try { history.back(); } catch (e) { _bapaHistIgnore = false; }
      }
    } else {
      _bapaHistPushed = false;
    }
  }

  if (!global.__bapaBackBound) {
    global.__bapaBackBound = true;
    global.addEventListener("popstate", function (ev) {
      if (_bapaHistIgnore) {
        _bapaHistIgnore = false;
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        return;
      }
      if (isDrawerOpen()) {
        closeDrawer(true);
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      }
    }, true);
  }

  global.BivecApaCitation = {
    registry: TEST_CITATIONS,
    resolveKey: resolveKey,
    buildInstrumentBlock: buildInstrumentBlock,
    buildProcedureBlock: buildProcedureBlock,
    buildReferencesBlock: buildReferencesBlock,
    buildBibtexFile: buildBibtexFile,
    downloadBibtex: downloadBibtex,
    buildRisFile: buildRisFile,
    downloadRis: downloadRis,
    buildExcelRows: buildExcelRows,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer
  };
})(window);

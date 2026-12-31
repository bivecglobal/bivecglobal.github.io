/* BIVEC Open Lab — Eternal Academic (APA 7 / ABNT / ISO 690) & Clinical Word (.docx) Templates Generator (4 languages, 0-Upload) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["Archivos Word (.docx) puros ISO 29500", "Sin registro · Sin suscripción · 0 PII", "Listos para Word, Google Docs y LibreOffice"],
      customTitle: "Personaliza el encabezado antes de descargar (opcional)",
      fTitle: "Título del documento / tesis / consulta",
      fAuthor: "Autor(a) o profesional",
      fInst: "Universidad, facultad o consultorio",
      fDate: "Fecha",
      defTitle: "Título del trabajo de investigación o informe clínico",
      defAuthor: "Nombre del autor / profesional",
      defInst: "Universidad / Institución",
      dlBtn: "Descargar Word (.docx) gratis",
      cards: [
        { id: "thesis", kicker: "Académico · APA 7", title: "Plantilla de Tesis / Artículo APA 7 (.docx)", desc: "Márgenes oficiales 2,54 cm (1 pulg.), interlineado doble, portada, resumen, método, Tabla 1 APA 7 prearmada, discusión y referencias." },
        { id: "soap", kicker: "Clínica · Psicoterapia", title: "Nota de Evolución Clínica SOAP / DAP (.docx)", desc: "Plantilla estructurada de sesión terapéutica (Subjetivo, Objetivo, Evaluación y Plan) con casillas de seguimiento y riesgo." },
        { id: "cbt", kicker: "TCC · Hoja imprimible", title: "Registro de Pensamientos TCC (7 columnas, .docx)", desc: "Ficha editable de reestructuración cognitiva: situación, emoción (0–100 %), pensamiento automático, evidencia a favor/en contra y pensamiento alternativo." },
        { id: "intake", kicker: "Clínica · Entrevista", title: "Historia Clínica Psicológica e Ingreso (.docx)", desc: "Guion limpio de entrevista inicial: motivo de consulta, historia del problema, red de apoyo, examen mental y objetivos terapéuticos." },
        { id: "safety", kicker: "Prevención · CC BY 4.0", title: "Plan Personal de Seguridad y Afrontamiento (.docx)", desc: "Tarjeta práctica de 1 página para construir con el paciente: señales de alerta, estrategias internas, contactos de confianza y líneas gratuitas 24/7." }
      ]
    },
    en: {
      badges: ["Pure ISO 29500 Word (.docx) files", "No sign-up · No paywall · 0-PII", "Ready for Word, Google Docs & LibreOffice"],
      customTitle: "Customize document header before download (optional)",
      fTitle: "Document / manuscript / clinic title",
      fAuthor: "Author or clinician",
      fInst: "University, department or clinic",
      fDate: "Date",
      defTitle: "Research Manuscript or Clinical Document Title",
      defAuthor: "Author / Clinician Name",
      defInst: "University / Practice Name",
      dlBtn: "Download Word (.docx) free",
      cards: [
        { id: "thesis", kicker: "Academic · APA 7", title: "APA 7 Manuscript & Thesis Template (.docx)", desc: "Official 1-inch margins, double spacing, title page, abstract, method, pre-formatted APA 7 Table 1, discussion and references." },
        { id: "soap", kicker: "Clinical · Therapy", title: "SOAP / DAP Progress Note Template (.docx)", desc: "Structured psychotherapy session note (Subjective, Objective, Assessment, Plan) with risk screening and next-session fields." },
        { id: "cbt", kicker: "CBT · Printable Worksheet", title: "7-Column CBT Thought Record (.docx)", desc: "Editable cognitive restructuring worksheet: situation, emotion (0–100%), automatic thought, evidence for/against, balanced thought and re-rating." },
        { id: "intake", kicker: "Clinical · Intake", title: "Clinical Psychological Intake Form (.docx)", desc: "Clean initial assessment outline: presenting problem, history, protective factors, brief mental status exam and treatment goals." },
        { id: "safety", kicker: "Crisis Prevention · CC BY 4.0", title: "Personal Coping & Safety Plan Card (.docx)", desc: "One-page collaborative card: early warning signs, internal coping steps, trusted contacts, 988 / local 24/7 crisis lines and safer environment steps." }
      ]
    },
    pt: {
      badges: ["Arquivos Word (.docx) puros ISO 29500", "Sem cadastro · Sem assinatura · 0 PII", "Prontos para Word, Google Docs e LibreOffice"],
      customTitle: "Personalize o cabeçalho antes de baixar (opcional)",
      fTitle: "Título do TCC, artigo ou documento clínico",
      fAuthor: "Autor(a) ou psicólogo(a)",
      fInst: "Universidade, faculdade ou clínica",
      fDate: "Data",
      defTitle: "Título do Trabalho de Conclusão de Curso ou Relatório",
      defAuthor: "Nome do Autor / Profissional",
      defInst: "Universidade / Consultório",
      dlBtn: "Baixar Word (.docx) grátis",
      cards: [
        { id: "thesis", kicker: "Acadêmico · ABNT NBR 14724", title: "Modelo de TCC / Artigo ABNT (.docx)", desc: "Margens oficiais ABNT (3 cm sup/esq, 2 cm inf/dir), folha de rosto, resumo, método, Tabela 1 formatada, discussão e referências." },
        { id: "soap", kicker: "Clínica · Prontuário", title: "Registro de Sessão Clínica SOAP / DAP (.docx)", desc: "Modelo estruturado de evolução psicológica (Subjetivo, Objetivo, Avaliação e Plano) compatível com registro documental limpo." },
        { id: "cbt", kicker: "TCC · Ficha imprimível", title: "Registro de Pensamentos Disfuncionais — RPD (.docx)", desc: "Tabela editável de 7 colunas para terapia cognitivo-comportamental: situação, emoção, pensamento automático, evidências e pensamento alternativo." },
        { id: "intake", kicker: "Clínica · Anamnese", title: "Roteiro de Anamnese e Entrevista Inicial (.docx)", desc: "Estrutura limpa de acolhimento clínico: queixa principal, histórico, rede de apoio, exame psíquico breve e plano terapêutico." },
        { id: "safety", kicker: "Prevenção · CC BY 4.0", title: "Cartão de Plano de Segurança e Enfrentamento (.docx)", desc: "Folha prática de 1 página para preencher em sessão: sinais de alerta, estratégias próprias, pessoas de confiança e CVV 188 / SAMU 192." }
      ]
    },
    fr: {
      badges: ["Fichiers Word (.docx) conformes ISO 29500", "Sans inscription · Sans abonnement · 0 PII", "Prêts pour Word, Google Docs et LibreOffice"],
      customTitle: "Personnaliser l'en-tête avant téléchargement (optionnel)",
      fTitle: "Titre du mémoire, article ou document clinique",
      fAuthor: "Auteur(e) ou clinicien(ne)",
      fInst: "Université, laboratoire ou cabinet",
      fDate: "Date",
      defTitle: "Titre du mémoire de recherche ou compte rendu clinique",
      defAuthor: "Nom de l'auteur / clinicien",
      defInst: "Université / Cabinet",
      dlBtn: "Télécharger Word (.docx) gratuit",
      cards: [
        { id: "thesis", kicker: "Académique · APA 7 / ISO 690", title: "Modèle de Mémoire & Article Universitaire (.docx)", desc: "Marges propres 2,54 cm, page de titre, résumé, méthode, Tableau 1 formaté, discussion et références APA 7 / ISO 690." },
        { id: "soap", kicker: "Clinique · Suivi", title: "Note de Séance Clinique SOAP / DAP (.docx)", desc: "Trame structurée de suivi psychothérapeutique (Subjectif, Objectif, Analyse, Plan) avec suivi des objectifs et de la sécurité." },
        { id: "cbt", kicker: "TCC · Fiche pratique", title: "Tableau des Pensées Automatiques TCC (7 colonnes, .docx)", desc: "Fiche éditable de restructuration cognitive : situation, émotion (0–100 %), pensée automatique, arguments pour/contre et pensée alternative." },
        { id: "intake", kicker: "Clinique · Bilan", title: "Trame d'Entretien Clinique Initial (.docx)", desc: "Structure claire d'anamnèse : motif de consultation, historique, réseau de soutien, examen clinique bref et axes thérapeutiques." },
        { id: "safety", kicker: "Prévention · CC BY 4.0", title: "Plan Personnel de Sécurité et d'Apaisement (.docx)", desc: "Fiche pratique d'une page : signes précurseurs, stratégies d'apaisement, proches de confiance et lignes gratuites (3114, 143, 988)." }
      ]
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildTemplateSpec(id, lang, meta) {
    var isAbnt = lang === "pt";
    var margins = isAbnt
      ? { marginTop: 1701, marginLeft: 1701, marginBottom: 1134, marginRight: 1134 } // 3cm / 2cm ABNT
      : { marginTop: 1440, marginLeft: 1440, marginBottom: 1440, marginRight: 1440 }; // 1 inch APA 7

    var headerBlock = [
      { type: "title", text: meta.title, align: id === "thesis" ? "center" : "left" },
      { type: "p", text: meta.author + " · " + meta.inst + " · " + meta.date, align: id === "thesis" ? "center" : "left", italic: true }
    ];

    if (id === "thesis") {
      var L = {
        es: ["Resumen", "Escribe aquí un resumen estructurado (150–250 palabras): objetivo, muestra, instrumentos, análisis y hallazgos principales.", "Palabras clave: palabra 1, palabra 2, palabra 3, psicometría, ciencia abierta.", "Introducción", "Presenta el planteamiento del problema, el marco empírico actualizado y los objetivos o hipótesis del estudio.", "Método", "Participantes, diseño, instrumentos (con fiabilidad reportada en la muestra), procedimiento ético y análisis estadístico.", "Resultados", "Tabla 1. Características descriptivas de la muestra (N = [n])", ["Variable", "M / n", "DE / %", "p"], [["Edad (años)", "[00.0]", "[0.0]", "—"], ["Escala principal", "[00.0]", "[0.0]", "[.000]"]], "Discusión", "Interpreta los hallazgos a la luz de la literatura previa, limitaciones metodológicas e implicaciones prácticas.", "Referencias", "Imbaquingo Castro, J. A. (2026). BIVEC Open Lab: Infraestructura abierta de psicometría y estadística computacional. https://somosbivec.com/"],
        en: ["Abstract", "Write a structured abstract (150–250 words): objective, sample, measures, analytical plan and key findings.", "Keywords: keyword 1, keyword 2, keyword 3, psychometrics, open science.", "Introduction", "State the research problem, empirical background and study hypotheses clearly.", "Method", "Participants, design, instruments (with sample reliability), ethics approval and statistical analysis.", "Results", "Table 1. Baseline Sample Characteristics (N = [n])", ["Variable", "M / n", "SD / %", "p"], [["Age (years)", "[00.0]", "[0.0]", "—"], ["Primary outcome", "[00.0]", "[0.0]", "[.000]"]], "Discussion", "Interpret findings relative to prior literature, methodological limitations and clinical/practical implications.", "References", "Imbaquingo Castro, J. A. (2026). BIVEC Open Lab: Open Psychometrics and Statistical Computing Workbench. https://somosbivec.com/"],
        pt: ["Resumo", "Escreva um resumo estruturado (150–250 palavras): objetivo, amostra, instrumentos, análise e principais resultados.", "Palavras-chave: palavra 1; palavra 2; palavra 3; psicometria; ciência aberta.", "1 Introdução", "Apresente a justificativa, a revisão empírica e os objetivos ou hipóteses da pesquisa.", "2 Método", "Participantes, delineamento, instrumentos, aspectos éticos (CEP) e análise estatística.", "3 Resultados", "Tabela 1 — Caracterização descritiva da amostra (N = [n])", ["Variável", "M / n", "DP / %", "p"], [["Idade (anos)", "[00,0]", "[0,0]", "—"], ["Escore principal", "[00,0]", "[0,0]", "[0,000]"]], "4 Discussão", "Interprete os achados frente à literatura, limitações metodológicas e contribuições clínicas ou sociais.", "Referências", "IMBAQUINGO CASTRO, J. A. BIVEC Open Lab: infraestrutura aberta de psicometria e estatística. Disponível em: https://somosbivec.com/. Acesso em: 2026."],
        fr: ["Résumé", "Rédigez un résumé structuré (150–250 mots) : objectif, échantillon, instruments, analyses et résultats majeurs.", "Mots-clés : mot-clé 1, mot-clé 2, mot-clé 3, psychométrie, science ouverte.", "Introduction", "Exposez la problématique, le cadre théorique et empirique ainsi que les hypothèses de recherche.", "Méthode", "Participants, protocole, instruments (avec fidélité observée), cadre éthique et plan d'analyse.", "Résultats", "Tableau 1. Caractéristiques descriptives de l'échantillon (N = [n])", ["Variable", "M / n", "ÉT / %", "p"], [["Âge (ans)", "[00,0]", "[0,0]", "—"], ["Score principal", "[00,0]", "[0,0]", "[0,000]"]], "Discussion", "Discutez les résultats au regard de la littérature, les limites méthodologiques et les perspectives.", "Références", "Imbaquingo Castro, J. A. (2026). BIVEC Open Lab : Infrastructure ouverte de psychométrie et statistique. https://somosbivec.com/"]
      }[lang] || [];
      return Object.assign({}, margins, {
        blocks: headerBlock.concat([
          { type: "h1", text: L[0], pageBreak: true },
          { type: "p", text: L[1], doubleSpaced: true },
          { type: "p", text: L[2], italic: true },
          { type: "h1", text: L[3], pageBreak: true },
          { type: "p", text: L[4], doubleSpaced: true },
          { type: "h1", text: L[5] },
          { type: "p", text: L[6], doubleSpaced: true },
          { type: "h1", text: L[7] },
          { type: "p", text: L[8], bold: true },
          { type: "table", headers: L[9], rows: L[10] },
          { type: "h1", text: L[11] },
          { type: "p", text: L[12], doubleSpaced: true },
          { type: "h1", text: L[13], pageBreak: true },
          { type: "p", text: L[14], doubleSpaced: true }
        ])
      });
    }

    if (id === "soap") {
      var S = {
        es: [["S — Subjetivo", "Relato del paciente, síntomas referidos, eventos de la semana, adherencia a acuerdos:"], ["O — Objetivo", "Observación clínica, apariencia, afecto, puntajes de escalas (ej. PHQ-9 / GAD-7 / DASS-21):"], ["A — Evaluación", "Impresión clínica, evolución respecto a sesión anterior (RCI/MCID), evaluación de riesgo:"], ["P — Plan", "Intervenciones realizadas, tareas entre sesiones, fecha de próxima consulta:"]],
        en: [["S — Subjective", "Client self-report, presenting symptoms, week events, homework review:"], ["O — Objective", "Behavioral observations, affect, validated scale scores (e.g., PHQ-9 / GAD-7 / DASS-21):"], ["A — Assessment", "Clinical formulation, progress since last visit (RCI/MCID), risk screening status:"], ["P — Plan", "Interventions used, between-session action plan, next appointment date:"]],
        pt: [["S — Subjetivo", "Relato do paciente, sintomas percebidos, acontecimentos da semana, tarefas combinadas:"], ["O — Objetivo", "Observação clínica, afeto, escores de escalas aplicadas (ex.: PHQ-9 / GAD-7 / DASS-21):"], ["A — Avaliação", "Síntese clínica, evolução desde a última sessão, avaliação de risco:"], ["P — Plano", "Intervenções realizadas, encaminhamentos, combinação para a próxima sessão:"]],
        fr: [["S — Subjectif", "Propos du patient, symptômes rapportés, événements de la semaine, retour sur les exercices :"], ["O — Objectif", "Observations cliniques, affects, scores d'échelles (ex. PHQ-9 / GAD-7 / DASS-21) :"], ["A — Analyse", "Hypothèses cliniques, évolution depuis la dernière séance, évaluation du risque :"], ["P — Plan", "Interventions menées, objectifs inter-séances, date du prochain rendez-vous :"]]
      }[lang];
      var soapH = { es: ["SOAP", "Registro clínico"], en: ["SOAP", "Clinical notes"], pt: ["SOAP", "Registro clínico"], fr: ["SOAP", "Notes cliniques"] }[lang] || ["SOAP", "Clinical notes"];
      var soapNote = { es: "BIVEC Open Lab · Plantilla editable 0-PII (somosbivec.com)", en: "BIVEC Open Lab · 0-PII Editable Template (somosbivec.com)", pt: "BIVEC Open Lab · Modelo editável 0-PII (somosbivec.com)", fr: "BIVEC Open Lab · Modèle éditable 0-PII (somosbivec.com)" }[lang] || "BIVEC Open Lab (somosbivec.com)";
      return Object.assign({}, margins, {
        blocks: headerBlock.concat([
          { type: "table", headers: soapH, rows: S },
          { type: "note", text: soapNote }
        ])
      });
    }

    if (id === "cbt") {
      var cols = {
        es: ["1. Situación", "2. Emoción (0–100%)", "3. Pensamiento automático", "4. Evidencia a favor", "5. Evidencia en contra", "6. Pensamiento equilibrado", "7. Emoción final (%)"],
        en: ["1. Situation", "2. Emotion (0–100%)", "3. Automatic Thought", "4. Evidence For", "5. Evidence Against", "6. Balanced Thought", "7. Re-rate Emotion (%)"],
        pt: ["1. Situação", "2. Emoção (0–100%)", "3. Pensamento automático", "4. Evidências a favor", "5. Evidências contra", "6. Pensamento alternativo", "7. Emoção final (%)"],
        fr: ["1. Situation", "2. Émotion (0–100%)", "3. Pensée automatique", "4. Arguments pour", "5. Arguments contre", "6. Pensée alternative", "7. Émotion finale (%)"]
      }[lang];
      var cbtNote = { es: "BIVEC Open Lab · Registro de Pensamientos TCC · CC BY 4.0 (somosbivec.com)", en: "BIVEC Open Lab · CBT Worksheet · CC BY 4.0 (somosbivec.com)", pt: "BIVEC Open Lab · Registro de Pensamentos RPD · CC BY 4.0 (somosbivec.com)", fr: "BIVEC Open Lab · Fiche TCC · CC BY 4.0 (somosbivec.com)" }[lang] || "BIVEC Open Lab · CC BY 4.0 (somosbivec.com)";
      var blankRows = [1, 2, 3, 4].map(function () { return ["", "", "", "", "", "", ""]; });
      return Object.assign({}, margins, {
        blocks: headerBlock.concat([
          { type: "table", headers: cols, rows: blankRows },
          { type: "note", text: cbtNote }
        ])
      });
    }

    if (id === "intake") {
      var I = {
        es: ["1. Datos generales (código de ficha, edad, motivo de consulta)", "2. Historia del problema actual (inicio, duración, desencadenantes, impacto funcional)", "3. Antecedentes clínicos, médicos y red de apoyo familiar/social", "4. Examen mental breve y tamizaje (PHQ-9, GAD-7, DASS-21, seguridad)", "5. Objetivos terapéuticos acordados y consentimiento informado"],
        en: ["1. General info (chart code, age, presenting concern)", "2. History of present problem (onset, duration, triggers, functional impact)", "3. Medical/clinical history and social/family support network", "4. Brief mental status exam & screening scores (PHQ-9, GAD-7, safety check)", "5. Collaborative treatment goals & informed consent"],
        pt: ["1. Dados gerais (código do prontuário, idade, queixa principal)", "2. História da queixa atual (início, duração, gatilhos, impacto funcional)", "3. Histórico clínico, médico e rede de apoio familiar/social", "4. Exame do estado mental breve e escalas (PHQ-9, GAD-7, avaliação de risco)", "5. Objetivos terapêuticos acordados e consentimento informado"],
        fr: ["1. Informations générales (code dossier, âge, motif de consultation)", "2. Histoire du trouble actuel (début, durée, facteurs déclenchants, retentissement)", "3. Antécédents cliniques, médicaux et réseau de soutien", "4. Examen clinique bref et échelles (PHQ-9, GAD-7, sécurité)", "5. Objectifs thérapeutiques partagés et consentement éclairé"]
      }[lang];
      return Object.assign({}, margins, {
        blocks: headerBlock.concat(I.reduce(function (acc, h) {
          acc.push({ type: "h2", text: h });
          acc.push({ type: "p", text: "____________________________________________________________________" });
          acc.push({ type: "p", text: "____________________________________________________________________" });
          return acc;
        }, []))
      });
    }

    // Personal safety & coping card (CC BY 4.0 original)
    var SF = {
      es: [["1. Mis señales tempranas de alerta", "Pensamientos, sensaciones físicas o cambios de conducta que me avisan:"], ["2. Estrategias internas que puedo hacer solo(a)", "Respiración, caminar, música, ducha fría, escribir:"], ["3. Personas o lugares que me ayudan a distraerme", "Nombre + teléfono de 2 contactos de confianza:"], ["4. Profesionales y líneas gratuitas 24/7", "Terapeuta / EE. UU. 988 (op. 2) · España 024 · México 800 911 2000 · Ecuador 171 · Colombia 106"], ["5. Cómo hacer mi entorno más seguro hoy", "Pasos concretos para alejar medios de riesgo:"]],
      en: [["1. Early personal warning signs", "Thoughts, body cues or behaviors that signal rising distress:"], ["2. Internal coping strategies (on my own)", "Grounding, breathing, walking, music, cold water:"], ["3. Trusted people or safe places", "Names & numbers of 2 trusted contacts:"], ["4. Clinicians & 24/7 free crisis lines", "Clinician / US & Canada: Call or text 988 · UK: 116 123 · AU: 13 11 14"], ["5. Making my environment safer right now", "Concrete steps to reduce access to lethal means:"]],
      pt: [["1. Meus sinais precoces de alerta", "Pensamentos, sensações físicas ou comportamentos de aviso:"], ["2. Estratégias internas (sozinho/a)", "Respiração, caminhada, música, água fria, anotação:"], ["3. Pessoas ou lugares seguros", "Nome e telefone de 2 contatos de confiança:"], ["4. Profissionais e apoio gratuito 24h", "Psicólogo(a) / Brasil CVV 188 · SAMU 192 · Portugal 213 544 545"], ["5. Tornar meu ambiente mais seguro agora", "Passos concretos para afastar meios de risco:"]],
      fr: [["1. Mes signes d'alerte précoces", "Pensées, sensations physiques ou comportements d'alerte :"], ["2. Stratégies d'apaisement en autonomie", "Respiration, marche, musique, eau fraîche, écriture :"], ["3. Proches ou lieux ressources", "Nom et téléphone de 2 personnes de confiance :"], ["4. Professionnels et lignes gratuites 24h/24", "Praticien / France 3114 · Belgique 0800 32 123 · Suisse 143 · Québec 988"], ["5. Sécuriser mon environnement immédiat", "Étapes concrètes pour éloigner les moyens à risque :"]]
    }[lang];
    var sfH = { es: ["Paso", "Mi plan"], en: ["Step", "My plan"], pt: ["Etapa", "Meu plano"], fr: ["Étape", "Mon plan"] }[lang] || ["Step", "My plan"];
    var sfNote = { es: "BIVEC Open Lab · Tarjeta de Seguridad y Afrontamiento · CC BY 4.0 (somosbivec.com)", en: "BIVEC Open Lab · Personal Safety & Coping Card · CC BY 4.0 (somosbivec.com)", pt: "BIVEC Open Lab · Cartão de Plano de Segurança · CC BY 4.0 (somosbivec.com)", fr: "BIVEC Open Lab · Plan Personnel de Sécurité · CC BY 4.0 (somosbivec.com)" }[lang] || "BIVEC Open Lab · CC BY 4.0 (somosbivec.com)";
    return Object.assign({}, margins, {
      blocks: headerBlock.concat([
        { type: "table", headers: sfH, rows: SF },
        { type: "note", text: sfNote }
      ])
    });
  }

  function previewSections(id, lang) {
    var marginTxt = lang === "pt"
      ? "Margens oficiais ABNT (3 cm sup/esq, 2 cm inf/dir)"
      : lang === "fr" ? "Marges 2,54 cm (APA 7 / ISO 690)" : lang === "en" ? "Official 1-inch (2.54 cm) margins" : "Márgenes oficiales 2,54 cm (1 pulg.)";
    var dummy = buildTemplateSpec(id, lang, { title: "T", author: "A", inst: "I", date: "D" });
    var items = [marginTxt];
    (dummy.blocks || []).forEach(function (b) {
      if (b.type === "h1" || b.type === "h2") items.push(b.text);
      else if (b.type === "table" && b.headers) items.push(b.headers.join(" · "));
    });
    return items.slice(0, 7);
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var today = new Date().toISOString().slice(0, 10);
    var draftKey = "tpl:" + lang;
    var saved = global.BivecOoxmlKit && global.BivecOoxmlKit.loadDraft ? global.BivecOoxmlKit.loadDraft(draftKey) : null;
    var prevLabel = lang === "es" ? "Ver estructura y márgenes incluidos" : lang === "pt" ? "Ver estrutura e margens incluídas" : lang === "fr" ? "Voir la structure et les marges incluses" : "Preview included sections & margins";

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-panel bev-panel--subtle">' +
          '<h2 style="margin:0 0 0.75rem;font-size:1rem;">' + esc(T.customTitle) + '</h2>' +
          '<div class="bev-grid-2">' +
            '<div class="bev-field"><label for="wtTitle">' + esc(T.fTitle) + '</label><input id="wtTitle" class="bev-input" placeholder="' + esc(T.defTitle) + '" value="' + esc((saved && saved.title) || "") + '" /></div>' +
            '<div class="bev-field"><label for="wtAuthor">' + esc(T.fAuthor) + '</label><input id="wtAuthor" class="bev-input" placeholder="' + esc(T.defAuthor) + '" value="' + esc((saved && saved.author) || "") + '" /></div>' +
            '<div class="bev-field"><label for="wtInst">' + esc(T.fInst) + '</label><input id="wtInst" class="bev-input" placeholder="' + esc(T.defInst) + '" value="' + esc((saved && saved.inst) || "") + '" /></div>' +
            '<div class="bev-field"><label for="wtDate">' + esc(T.fDate) + '</label><input id="wtDate" class="bev-input" value="' + esc((saved && saved.date) || today) + '" /></div>' +
          '</div>' +
        '</div>' +
        '<div class="bev-card-grid">' +
          T.cards.map(function (c) {
            var secs = previewSections(c.id, lang);
            return '<article class="bev-card">' +
              '<span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--bev-teal);">' + esc(c.kicker) + '</span>' +
              '<h3>' + esc(c.title) + '</h3>' +
              '<p>' + esc(c.desc) + '</p>' +
              '<details class="bev-preview"><summary>' + esc(prevLabel) + '</summary><ul>' +
                secs.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") +
              '</ul></details>' +
              '<button type="button" class="bev-btn bev-btn--primary" data-tpl="' + esc(c.id) + '" style="margin-top:0.45rem;">' + esc(T.dlBtn) + '</button>' +
            '</article>';
          }).join("") +
        '</div>' +
      '</div>';

    function persistMeta() {
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.saveDraft) {
        global.BivecOoxmlKit.saveDraft(draftKey, {
          title: root.querySelector("#wtTitle").value || "",
          author: root.querySelector("#wtAuthor").value || "",
          inst: root.querySelector("#wtInst").value || "",
          date: root.querySelector("#wtDate").value || today
        });
      }
    }
    ["#wtTitle", "#wtAuthor", "#wtInst", "#wtDate"].forEach(function (sel) {
      var el = root.querySelector(sel);
      if (el) el.addEventListener("input", persistMeta);
    });

    root.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-tpl]");
      if (!btn) return;
      var id = btn.getAttribute("data-tpl");
      var meta = {
        title: (root.querySelector("#wtTitle").value || "").trim() || T.defTitle,
        author: (root.querySelector("#wtAuthor").value || "").trim() || T.defAuthor,
        inst: (root.querySelector("#wtInst").value || "").trim() || T.defInst,
        date: (root.querySelector("#wtDate").value || "").trim() || today
      };
      var spec = buildTemplateSpec(id, lang, meta);
      var bytes = global.BivecOoxmlKit.buildDocxBytes(spec);
      global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_" + id + "_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    });
  }

  global.BivecWordTemplates = { mount: mount, buildTemplateSpec: buildTemplateSpec };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecWordTemplates;
})(typeof window !== "undefined" ? window : globalThis);

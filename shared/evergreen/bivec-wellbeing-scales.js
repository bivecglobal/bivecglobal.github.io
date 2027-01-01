/* BIVEC Open Lab — Eternal Public-Domain Short Personality & Well-Being Scales (IPIP-50, SWLS, WHO-5) in ES, EN, PT-BR, FR (0-PII Local) */
(function (global) {
  "use strict";

  var UI = {
    es: {
      badges: ["Dominio público · Uso libre", "100 % privado en tu navegador (0 PII)", "Tarjeta PNG + Comparador #hash + Word"],
      who5Badge: "OMS · CC BY-NC-SA 3.0 IGO",
      progress: "Respondidas: {a} de {n}",
      pageOf: "Bloque {p} de {t}",
      prevBtn: "Anterior",
      nextBtn: "Siguiente bloque",
      scoreBtn: "Ver mis resultados",
      resetBtn: "Reiniciar respuestas",
      missingMsg: "Faltan {m} preguntas por responder (marcadas en rojo arriba).",
      printBtn: "Imprimir / Guardar PDF",
      docxBtn: "Descargar resumen Word (.docx)",
      csvBtn: "Descargar CSV (SPSS / Excel)",
      copySummary: "Copiar resumen",
      copied: "¡Copiado!",
      disclaimer: "Nota técnica: escala psicométrica abierta de autoinforme para autoconocimiento, investigación y orientación; no sustituye una evaluación clínica presencial.",
      fullBfCta: "¿Quieres el perfil profundo con 30 facetas?",
      fullBfLink: "/test-big-five-es/",
      fullBfBtn: "Abrir Big Five completo (120 ítems) →",
      who5LowTitle: "Tu índice de bienestar está en zona baja (≤ 50 / 100)",
      who5LowBody: "La OMS utiliza el umbral ≤ 50 como señal para valorar con calma el estado de ánimo reciente (por ejemplo, con el tamizaje PHQ-9) o conversar con un profesional. Si necesitas hablar ahora mismo, hay líneas gratuitas 24 h:",
      who5PhqLink: "/phq-gad/",
      who5PhqBtn: "Evaluar ánimo y ansiedad (PHQ-9 / GAD-7)",
      who5HelpLink: "/lineas-ayuda/",
      who5HelpBtn: "Ver líneas gratuitas (22 países)",
      who5CrisisLinks: [
        { label: "España: 024", href: "tel:024" },
        { label: "México: 800 911 2000", href: "tel:8009112000" },
        { label: "EE. UU./PR: 988", href: "tel:988" },
        { label: "Ecuador: 171 (opc. 6)", href: "tel:171" },
        { label: "Directorio mundial", href: "https://findahelpline.com/", ext: true }
      ],
      bands3: ["Bajo", "Moderado", "Alto"],
      swlsBands: [
        { min: 31, label: "Extremadamente satisfecho/a", desc: "Percibes que los principales ámbitos de tu vida marchan muy bien y se alinean con lo que valoras." },
        { min: 26, label: "Satisfecho/a", desc: "Te sientes a gusto con tu vida en general, aunque siempre haya áreas concretas que te gustaría seguir fortaleciendo." },
        { min: 21, label: "Ligeramente satisfecho/a", desc: "Tu balance vital es en general positivo, con algunos aspectos puntuales que podrían mejorar." },
        { min: 20, label: "Neutral", desc: "Te encuentras en un punto intermedio entre satisfacción e insatisfacción general con tu momento actual." },
        { min: 15, label: "Ligeramente insatisfecho/a", desc: "Existen una o varias áreas importantes que hoy generan malestar y merecen atención o cambios graduales." },
        { min: 10, label: "Insatisfecho/a", desc: "Tu percepción actual de bienestar vital es baja en varios frentes; conviene revisar apoyos y prioridades." },
        { min: 5,  label: "Extremadamente insatisfecho/a", desc: "El nivel actual de satisfacción vital es muy bajo; hablar con una persona de confianza o un profesional puede ayudar a reordenar apoyos." }
      ],
      who5Bands: [
        { min: 72, label: "Bienestar alto", desc: "Reportas energía, calma e interés cotidiano consistentes durante las últimas dos semanas." },
        { min: 51, label: "Bienestar moderado", desc: "Tu bienestar subjetivo se mantiene por encima del umbral de alerta de la OMS (> 50), con margen para cuidar descanso y hábitos." },
        { min: 29, label: "Bienestar bajo (umbral OMS ≤ 50)", desc: "Puntuación igual o inferior a 50/100. La OMS recomienda explorar fatiga, estrés o estado de ánimo reciente." },
        { min: 0,  label: "Bienestar muy bajo (≤ 28)", desc: "Puntuación muy reducida en las últimas dos semanas. Se sugiere tamizaje complementario (PHQ-9) o consulta profesional." }
      ],
      docCols: ["Dimensión / Escala", "Puntaje", "Nivel / Interpretación"],
      dimLabels: ["Apertura / Intelecto", "Responsabilidad", "Extraversión", "Amabilidad", "Estabilidad Emocional"],
      dimDesc: [
        { lo: "Enfoque práctico, concreto y orientado a lo comprobado.", mid: "Equilibrio entre curiosidad intelectual y sentido práctico.", hi: "Alta imaginación, curiosidad por ideas abstractas y apertura a experiencias." },
        { lo: "Estilo flexible, espontáneo y menos apegado a rutinas rígidas.", mid: "Equilibrio entre organización y flexibilidad cotidiana.", hi: "Alta disciplina, orden, atención al detalle y cumplimiento de metas." },
        { lo: "Perfil reservado y reflexivo; recargas energía en calma o grupos pequeños.", mid: "Comodidad tanto en interacción social como en espacios individuales.", hi: "Perfil expresivo, sociable y energizado por el contacto con otras personas." },
        { lo: "Trato directo, analítico y centrado en objetivos más que en complacer.", mid: "Balance entre cooperación empática y franqueza directa.", hi: "Alta empatía, calidez interpersonal y disposición a cooperar." },
        { lo: "Mayor sensibilidad emocional y reactividad ante el estrés cotidiano.", mid: "Respuesta emocional equilibrada ante presiones habituales.", hi: "Alta serenidad, estabilidad anímica y calma frente a situaciones tensas." }
      ]
    },
    en: {
      badges: ["Public Domain · Free use", "100% private in browser (0-PII)", "PNG Card + #hash Compare + Word"],
      who5Badge: "WHO · CC BY-NC-SA 3.0 IGO",
      progress: "Answered: {a} of {n}",
      pageOf: "Section {p} of {t}",
      prevBtn: "Previous",
      nextBtn: "Next section",
      scoreBtn: "See my results",
      resetBtn: "Reset answers",
      missingMsg: "{m} questions still unanswered (highlighted in red above).",
      printBtn: "Print / Save PDF",
      docxBtn: "Download Word summary (.docx)",
      csvBtn: "Download CSV (SPSS / Excel)",
      copySummary: "Copy summary",
      copied: "Copied!",
      disclaimer: "Technical note: open self-report psychometric scale for self-knowledge, research, and guidance; it does not replace an in-person clinical evaluation.",
      fullBfCta: "Want the full 30-facet personality profile?",
      fullBfLink: "/en/big-five-personality-test/",
      fullBfBtn: "Open full Big Five (120 items) →",
      who5LowTitle: "Your well-being score is in the low range (≤ 50 / 100)",
      who5LowBody: "The WHO uses ≤ 50 as the screening threshold to check recent mood more closely (for instance with PHQ-9) or speak with a healthcare professional. Free 24/7 confidential support is also available right now:",
      who5PhqLink: "/en/phq-9-gad-7-test/",
      who5PhqBtn: "Check mood & anxiety (PHQ-9 / GAD-7)",
      who5HelpLink: "https://findahelpline.com/",
      who5HelpBtn: "Find a helpline worldwide",
      who5CrisisLinks: [
        { label: "US & Canada: Call 988", href: "tel:988" },
        { label: "UK & Ireland: 116 123", href: "tel:116123" },
        { label: "Australia: 13 11 14", href: "tel:131114" }
      ],
      bands3: ["Low", "Moderate", "High"],
      swlsBands: [
        { min: 31, label: "Extremely satisfied", desc: "You feel that the major areas of your life are going very well and align closely with your values." },
        { min: 26, label: "Satisfied", desc: "You feel generally happy with your life, while still seeing specific areas you want to grow." },
        { min: 21, label: "Slightly satisfied", desc: "Your overall life balance is mildly positive, with a few specific areas that could improve." },
        { min: 20, label: "Neutral", desc: "You sit right around the midpoint between overall satisfaction and dissatisfaction." },
        { min: 15, label: "Slightly dissatisfied", desc: "One or more meaningful areas currently feel strained and may benefit from gradual changes." },
        { min: 10, label: "Dissatisfied", desc: "Your current sense of life satisfaction is low across several fronts; reviewing support and priorities can help." },
        { min: 5,  label: "Extremely dissatisfied", desc: "Current life satisfaction is very low; talking with someone you trust or a qualified professional can help." }
      ],
      who5Bands: [
        { min: 72, label: "High well-being", desc: "You report steady energy, calm, restorative sleep, and daily engagement over the past two weeks." },
        { min: 51, label: "Moderate well-being", desc: "Your subjective well-being stays above the WHO screening cut-off (> 50), with room to protect rest and recovery." },
        { min: 29, label: "Low well-being (WHO cut-off ≤ 50)", desc: "Score at or below 50/100. WHO guidance recommends exploring recent fatigue, stress, or low mood." },
        { min: 0,  label: "Very low well-being (≤ 28)", desc: "Markedly low well-being over the past two weeks. Follow-up screening (PHQ-9) or professional support is recommended." }
      ],
      docCols: ["Dimension / Scale", "Score", "Level / Interpretation"],
      dimLabels: ["Intellect / Openness", "Conscientiousness", "Extraversion", "Agreeableness", "Emotional Stability"],
      dimDesc: [
        { lo: "Practical, grounded approach focused on concrete and proven methods.", mid: "Balanced blend of intellectual curiosity and practical focus.", hi: "High imagination, curiosity for abstract ideas, and openness to new perspectives." },
        { lo: "Flexible, spontaneous style less tied to strict schedules.", mid: "Balanced mix of organization and day-to-day adaptability.", hi: "High discipline, order, attention to detail, and dependable follow-through." },
        { lo: "Reserved, reflective style; recharges best in quiet settings or small groups.", mid: "Comfortable moving between social energy and independent time.", hi: "Expressive, outgoing style energized by meeting and engaging with others." },
        { lo: "Direct, analytical interpersonal style prioritizing candor over pleasing.", mid: "Balance between warm cooperation and straightforward boundaries.", hi: "High empathy, warmth, and natural readiness to support and cooperate." },
        { lo: "Higher emotional sensitivity and stronger reactivity to daily stressors.", mid: "Steady emotional responsiveness to ordinary life pressures.", hi: "High serenity, even mood, and calm composure under stress." }
      ]
    },
    pt: {
      badges: ["Domínio público · Uso livre", "100% privado no navegador (0 PII)", "Cartão PNG + Comparador #hash + Word"],
      who5Badge: "OMS · CC BY-NC-SA 3.0 IGO",
      progress: "Respondidas: {a} de {n}",
      pageOf: "Bloco {p} de {t}",
      prevBtn: "Anterior",
      nextBtn: "Próximo bloco",
      scoreBtn: "Ver meus resultados",
      resetBtn: "Limpar respostas",
      missingMsg: "Faltam {m} perguntas sem resposta (destacadas em vermelho acima).",
      printBtn: "Imprimir / Salvar PDF",
      docxBtn: "Baixar resumo Word (.docx)",
      csvBtn: "Baixar CSV (SPSS / Excel)",
      copySummary: "Copiar resumo",
      copied: "Copiado!",
      disclaimer: "Nota técnica: escala psicométrica aberta de autorrelato para autoconhecimento, pesquisa e orientação; não substitui avaliação clínica presencial.",
      fullBfCta: "Quer o perfil completo com 30 facetas?",
      fullBfLink: "/pt/big-five/",
      fullBfBtn: "Abrir Big Five completo (120 itens) →",
      who5LowTitle: "Seu índice de bem-estar está na faixa baixa (≤ 50 / 100)",
      who5LowBody: "A OMS utiliza o ponto de corte ≤ 50 como sinal para avaliar com calma o humor recente (por exemplo, com o PHQ-9) ou conversar com um profissional. Se precisar de apoio imediato, há atendimento gratuito 24 h:",
      who5PhqLink: "/pt/phq-gad/",
      who5PhqBtn: "Avaliar humor e ansiedade (PHQ-9 / GAD-7)",
      who5HelpLink: "https://findahelpline.com/",
      who5HelpBtn: "Outros países (findahelpline)",
      who5CrisisLinks: [
        { label: "Brasil CVV: Ligue 188", href: "tel:188" },
        { label: "Portugal: 1411", href: "tel:1411" },
        { label: "SNS 24 PT: 808 24 24 24", href: "tel:808242424" }
      ],
      bands3: ["Baixo", "Moderado", "Alto"],
      swlsBands: [
        { min: 31, label: "Extremamente satisfeito(a)", desc: "Você sente que os principais aspectos da sua vida estão indo muito bem e alinhados aos seus valores." },
        { min: 26, label: "Satisfeito(a)", desc: "Você está bem com a sua vida de modo geral, mantendo espaços específicos para evoluir." },
        { min: 21, label: "Ligeiramente satisfeito(a)", desc: "Seu balanço geral de vida é positivo, com alguns pontos concretos que podem melhorar." },
        { min: 20, label: "Neutro", desc: "Você se encontra no ponto intermediário entre satisfação e insatisfação geral." },
        { min: 15, label: "Ligeiramente insatisfeito(a)", desc: "Há uma ou mais áreas importantes gerando incômodo atual que merecem ajustes graduais." },
        { min: 10, label: "Insatisfeito(a)", desc: "Sua percepção atual de satisfação com a vida está baixa; vale revisar prioridades e rede de apoio." },
        { min: 5,  label: "Extremamente insatisfeito(a)", desc: "Nível muito baixo de satisfação vital no momento; conversar com alguém de confiança ou um profissional pode ajudar." }
      ],
      who5Bands: [
        { min: 72, label: "Bem-estar alto", desc: "Você relata disposição, calma, descanso e interesse no dia a dia de forma consistente nas últimas duas semanas." },
        { min: 51, label: "Bem-estar moderado", desc: "Seu bem-estar permanece acima do limiar de rastreio da OMS (> 50), com espaço para cuidar da rotina de descanso." },
        { min: 29, label: "Bem-estar baixo (corte OMS ≤ 50)", desc: "Pontuação igual ou inferior a 50/100. A OMS recomenda observar cansaço, estresse ou humor recente." },
        { min: 0,  label: "Bem-estar muito baixo (≤ 28)", desc: "Pontuação bastante reduzida nas últimas duas semanas. Recomenda-se rastreio complementar (PHQ-9) ou apoio profissional." }
      ],
      docCols: ["Dimensão / Escala", "Pontuação", "Nível / Interpretação"],
      dimLabels: ["Abertura / Intelecto", "Conscienciosidade", "Extroversão", "Amabilidade", "Estabilidade Emocional"],
      dimDesc: [
        { lo: "Abordagem prática, objetiva e voltada ao que já foi comprovado.", mid: "Equilíbrio entre curiosidade intelectual e senso prático.", hi: "Alta imaginação, interesse por ideias abstratas e abertura a novas experiências." },
        { lo: "Estilo flexível, espontâneo e menos preso a rotinas rígidas.", mid: "Equilíbrio entre organização e adaptação no dia a dia.", hi: "Alta disciplina, organização, atenção a detalhes e constância em metas." },
        { lo: "Perfil reservado e reflexivo; recarrega energias em ambientes tranquilos.", mid: "Conforto tanto na interação social quanto em momentos individuais.", hi: "Perfil comunicativo, sociável e energizado pelo contato com pessoas." },
        { lo: "Postura direta e analítica, priorizando objetividade em vez de agradar.", mid: "Equilíbrio entre cooperação empática e franqueza.", hi: "Alta empatia, cordialidade e disposição natural para cooperar." },
        { lo: "Maior sensibilidade emocional e reatividade diante de pressões diárias.", mid: "Resposta emocional equilibrada frente ao estresse cotidiano.", hi: "Alta serenidade, estabilidade de humor e calma sob pressão." }
      ]
    },
    fr: {
      badges: ["Domaine public · Usage libre", "100 % privé dans le navigateur (0 PII)", "Carte PNG + Comparateur #hash + Word"],
      who5Badge: "OMS · CC BY-NC-SA 3.0 IGO",
      progress: "Répondues : {a} sur {n}",
      pageOf: "Bloc {p} sur {t}",
      prevBtn: "Précédent",
      nextBtn: "Bloc suivant",
      scoreBtn: "Voir mes résultats",
      resetBtn: "Réinitialiser",
      missingMsg: "Il manque {m} réponses (signalées en rouge ci-dessus).",
      printBtn: "Imprimer / Enregistrer en PDF",
      docxBtn: "Télécharger résumé Word (.docx)",
      csvBtn: "Télécharger CSV (SPSS / Excel)",
      copySummary: "Copier le résumé",
      copied: "Copié !",
      disclaimer: "Note technique : échelle psychométrique ouverte d'auto-évaluation pour la connaissance de soi, la recherche et l'orientation ; elle ne remplace pas un bilan clinique.",
      fullBfCta: "Besoin du profil complet à 30 facettes ?",
      fullBfLink: "/fr/test-big-five/",
      fullBfBtn: "Ouvrir le Big Five complet (120 items) →",
      who5LowTitle: "Votre indice de bien-être est en zone basse (≤ 50 / 100)",
      who5LowBody: "L'OMS retient le seuil ≤ 50 pour explorer plus finement l'humeur récente (par exemple avec le PHQ-9) ou en parler à un professionnel de santé. Une écoute gratuite et confidentielle 24 h/24 existe aussi :",
      who5PhqLink: "/fr/test-phq-9-gad-7/",
      who5PhqBtn: "Évaluer humeur et anxiété (PHQ-9 / GAD-7)",
      who5HelpLink: "https://findahelpline.com/",
      who5HelpBtn: "Autres pays (findahelpline)",
      who5CrisisLinks: [
        { label: "France : 3114", href: "tel:3114" },
        { label: "Belgique : 0800 32 123", href: "tel:080032123" },
        { label: "Suisse : 143", href: "tel:143" },
        { label: "Canada / Québec : 988", href: "tel:988" }
      ],
      bands3: ["Bas", "Modéré", "Élevé"],
      swlsBands: [
        { min: 31, label: "Extrêmement satisfait(e)", desc: "Vous estimez que les grands domaines de votre vie vont très bien et correspondent à vos valeurs." },
        { min: 26, label: "Satisfait(e)", desc: "Vous êtes globalement satisfait(e) de votre vie, tout en gardant des projets d'amélioration ciblés." },
        { min: 21, label: "Légèrement satisfait(e)", desc: "Votre bilan de vie global est plutôt positif, avec quelques aspects précis à renforcer." },
        { min: 20, label: "Neutre", desc: "Vous vous situez au point d'équilibre entre satisfaction et insatisfaction générale." },
        { min: 15, label: "Légèrement insatisfait(e)", desc: "Un ou plusieurs domaines importants pèsent actuellement et méritent des ajustements progressifs." },
        { min: 10, label: "Insatisfait(e)", desc: "Votre satisfaction de vie actuelle est faible sur plusieurs plans ; faire le point sur vos appuis peut aider." },
        { min: 5,  label: "Extrêmement insatisfait(e)", desc: "La satisfaction actuelle est très basse ; échanger avec un proche de confiance ou un professionnel peut aider." }
      ],
      who5Bands: [
        { min: 72, label: "Bien-être élevé", desc: "Vous rapportez une énergie, un calme, un repos et un intérêt quotidien solides sur les deux dernières semaines." },
        { min: 51, label: "Bien-être modéré", desc: "Votre bien-être reste au-dessus du seuil d'alerte de l'OMS (> 50), avec une marge pour préserver votre récupération." },
        { min: 29, label: "Bien-être faible (seuil OMS ≤ 50)", desc: "Score inférieur ou égal à 50/100. L'OMS recommande d'examiner la fatigue, le stress ou l'humeur récente." },
        { min: 0,  label: "Bien-être très faible (≤ 28)", desc: "Score très bas sur les deux dernières semaines. Un dépistage complémentaire (PHQ-9) ou un avis professionnel est conseillé." }
      ],
      docCols: ["Dimension / Échelle", "Score", "Niveau / Interprétation"],
      dimLabels: ["Ouverture / Intellect", "Conscienciosité", "Extraversion", "Agréabilité", "Stabilité émotionnelle"],
      dimDesc: [
        { lo: "Approche pratique et concrète, attachée aux méthodes éprouvées.", mid: "Équilibre entre curiosité intellectuelle et sens pratique.", hi: "Forte imagination, goût pour les idées abstraites et ouverture à la nouveauté." },
        { lo: "Style souple et spontané, moins attaché aux routines strictes.", mid: "Équilibre entre organisation et capacité d'adaptation.", hi: "Forte discipline, sens de l'ordre, rigueur et constance dans les objectifs." },
        { lo: "Profil réservé et réfléchi ; vous ressourcez votre énergie au calme.", mid: "À l'aise aussi bien dans les échanges sociaux qu'en autonomie.", hi: "Profil expressif et sociable, dynamisé par les rencontres." },
        { lo: "Style relationnel direct et analytique, privilégiant la franchise.", mid: "Équilibre entre coopération bienveillante et affirmation de soi.", hi: "Forte empathie, chaleur relationnelle et sens naturel de la coopération." },
        { lo: "Sensibilité émotionnelle accrue et réactivité plus vive au stress.", mid: "Réponse émotionnelle équilibrée face aux tensions courantes.", hi: "Grande sérénité, humeur stable et sang-froid sous pression." }
      ]
    }
  };

  // Exact Goldberg (1992) IPIP-50 Big-Five Factor Markers:
  // dim: 0=O(Intellect), 1=C(Conscientiousness), 2=E(Extraversion), 3=A(Agreeableness), 4=ES(Emotional Stability)
  // Item order 1..50 matches canonical Goldberg cycling: E, A, C, ES, O
  var IPIP50_KEY = [
    { d: 2, rev: false }, { d: 3, rev: true  }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }, // 1-5
    { d: 2, rev: true  }, { d: 3, rev: false }, { d: 1, rev: true  }, { d: 4, rev: false }, { d: 0, rev: true  }, // 6-10
    { d: 2, rev: false }, { d: 3, rev: true  }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }, // 11-15
    { d: 2, rev: true  }, { d: 3, rev: false }, { d: 1, rev: true  }, { d: 4, rev: false }, { d: 0, rev: true  }, // 16-20
    { d: 2, rev: false }, { d: 3, rev: true  }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }, // 21-25
    { d: 2, rev: true  }, { d: 3, rev: false }, { d: 1, rev: true  }, { d: 4, rev: true  }, { d: 0, rev: true  }, // 26-30
    { d: 2, rev: false }, { d: 3, rev: true  }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }, // 31-35
    { d: 2, rev: true  }, { d: 3, rev: false }, { d: 1, rev: true  }, { d: 4, rev: true  }, { d: 0, rev: false }, // 36-40
    { d: 2, rev: false }, { d: 3, rev: false }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }, // 41-45
    { d: 2, rev: true  }, { d: 3, rev: false }, { d: 1, rev: false }, { d: 4, rev: true  }, { d: 0, rev: false }  // 46-50
  ];

  var SCALES = {
    ipip50: {
      pageSize: 10,
      minVal: 1,
      maxVal: 5,
      title: {
        es: "Test Big Five Rápido (IPIP-50)",
        en: "Big Five 50-Item Short Test (IPIP-50)",
        pt: "Teste Big Five Rápido (IPIP-50)",
        fr: "Test Big Five Rapide (IPIP-50)"
      },
      normNote: {
        es: "Marcadores IPIP-50 de dominio público (Goldberg, 1992/1999) · BIVEC Open Lab",
        en: "Public-domain IPIP-50 Factor Markers (Goldberg, 1992/1999) · BIVEC Open Lab",
        pt: "Marcadores IPIP-50 de domínio público (Goldberg, 1992/1999) · BIVEC Open Lab",
        fr: "Marqueurs IPIP-50 du domaine public (Goldberg, 1992/1999) · BIVEC Open Lab"
      },
      prompt: {
        es: "Indica con qué precisión te describe cada frase tal como eres habitualmente:",
        en: "Describe yourself as you generally are now, not as you wish to be in the future:",
        pt: "Indique com que precisão cada frase descreve como você costuma ser no dia a dia:",
        fr: "Indiquez dans quelle mesure chaque phrase vous décrit tel(le) que vous êtes habituellement :"
      },
      opts: {
        es: ["1 · Muy en desacuerdo", "2 · En desacuerdo", "3 · Neutral", "4 · De acuerdo", "5 · Muy de acuerdo"],
        en: ["1 · Very inaccurate", "2 · Moderately inaccurate", "3 · Neither", "4 · Moderately accurate", "5 · Very accurate"],
        pt: ["1 · Discordo totalmente", "2 · Discordo", "3 · Neutro", "4 · Concordo", "5 · Concordo totalmente"],
        fr: ["1 · Très inexact", "2 · Plutôt inexact", "3 · Neutre", "4 · Plutôt exact", "5 · Très exact"]
      },
      items: {
        en: [
          "Am the life of the party.", "Feel little concern for others.", "Am always prepared.", "Get stressed out easily.", "Have a rich vocabulary.",
          "Don't talk a lot.", "Am interested in people.", "Leave my belongings around.", "Am relaxed most of the time.", "Have difficulty understanding abstract ideas.",
          "Feel comfortable around people.", "Insult people.", "Pay attention to details.", "Worry about things.", "Have a vivid imagination.",
          "Keep in the background.", "Sympathize with others' feelings.", "Make a mess of things.", "Seldom feel blue.", "Am not interested in abstract ideas.",
          "Start conversations.", "Am not interested in other people's problems.", "Get chores done right away.", "Am easily disturbed.", "Have excellent ideas.",
          "Have little to say.", "Have a soft heart.", "Often forget to put things back in their proper place.", "Get upset easily.", "Do not have a good imagination.",
          "Talk to a lot of different people at parties.", "Am not really interested in others.", "Like order.", "Change my mood a lot.", "Am quick to understand things.",
          "Don't like to draw attention to myself.", "Take time out for others.", "Shirk my duties.", "Have frequent mood swings.", "Use difficult words.",
          "Don't mind being the center of attention.", "Feel others' emotions.", "Follow a schedule.", "Get irritated easily.", "Spend time reflecting on things.",
          "Am quiet around strangers.", "Make people feel at ease.", "Am exacting in my work.", "Often feel blue.", "Am full of ideas."
        ],
        es: [
          "Soy el alma de la fiesta.", "Siento poca preocupación por los demás.", "Siempre estoy preparado/a.", "Me estreso con facilidad.", "Tengo un vocabulario rico.",
          "No hablo mucho.", "Me intereso por las personas.", "Dejo mis cosas tiradas por ahí.", "Estoy relajado/a la mayor parte del tiempo.", "Me cuesta entender ideas abstractas.",
          "Me siento cómodo/a rodeado/a de gente.", "Insulto a la gente.", "Presto atención a los detalles.", "Me preocupo por las cosas.", "Tengo una imaginación muy viva.",
          "Prefiero mantenerme en segundo plano.", "Empatizo con los sentimientos de los demás.", "Desordeno o estropeo las cosas.", "Rara vez me siento triste.", "No me interesan las ideas abstractas.",
          "Inicio conversaciones con facilidad.", "No me interesan los problemas de los demás.", "Hago mis tareas enseguida.", "Me altero con facilidad.", "Tengo excelentes ideas.",
          "Tengo poco que decir.", "Tengo un corazón sensible.", "A menudo olvido volver a poner las cosas en su sitio.", "Me molesto o disgusto fácilmente.", "No tengo buena imaginación.",
          "Hablo con muchas personas distintas en las reuniones.", "En realidad no me intereso por los demás.", "Me gusta el orden.", "Cambio mucho de estado de ánimo.", "Entiendo las cosas con rapidez.",
          "No me gusta llamar la atención sobre mí.", "Dedico tiempo a los demás.", "Evado o dejo de lado mis obligaciones.", "Tengo cambios de humor frecuentes.", "Uso palabras complejas o técnicas.",
          "No me importa ser el centro de atención.", "Percibo las emociones de los demás.", "Sigo un horario o plan.", "Me irrito con facilidad.", "Dedico tiempo a reflexionar sobre las cosas.",
          "Soy callado/a con personas desconocidas.", "Hago que la gente se sienta a gusto.", "Soy exigente y meticuloso/a en mi trabajo.", "A menudo me siento decaído/a.", "Estoy lleno/a de ideas."
        ],
        pt: [
          "Sou a alma da festa.", "Sinto pouca preocupação pelos outros.", "Estou sempre preparado(a).", "Fico estressado(a) com facilidade.", "Tenho um vocabulário rico.",
          "Não falo muito.", "Me interesso pelas pessoas.", "Deixo minhas coisas espalhadas por aí.", "Fico relaxado(a) na maior parte do tempo.", "Tenho dificuldade para entender ideias abstratas.",
          "Me sinto à vontade perto das pessoas.", "Insulto as pessoas.", "Presto atenção aos detalhes.", "Me preocupo com as coisas.", "Tenho uma imaginação muito fértil.",
          "Prefiro ficar em segundo plano.", "Me solidarizo com os sentimentos dos outros.", "Faço bagunça nas coisas.", "Raramente me sinto triste.", "Não me interesso por ideias abstratas.",
          "Inicio conversas facilmente.", "Não me interesso pelos problemas dos outros.", "Faço minhas tarefas imediatamente.", "Fico perturbado(a) com facilidade.", "Tenho excelentes ideias.",
          "Tenho pouco a dizer.", "Tenho um coração sensível.", "Muitas vezes esqueço de devolver as coisas ao lugar certo.", "Fico chateado(a) facilmente.", "Não tenho boa imaginação.",
          "Converso com muitas pessoas diferentes em festas.", "Na verdade não me interesso pelos outros.", "Gosto de organização e ordem.", "Mudo muito de humor.", "Entendo as coisas rapidamente.",
          "Não gosto de chamar atenção para mim.", "Reservo tempo para ajudar os outros.", "Fujo das minhas obrigações.", "Tenho mudanças frequentes de humor.", "Uso palavras difíceis ou elaboradas.",
          "Não me importo em ser o centro das atenções.", "Sinto as emoções das outras pessoas.", "Sigo uma rotina ou cronograma.", "Me irrito facilmente.", "Dedico tempo para refletir sobre as coisas.",
          "Fico quieto(a) perto de desconhecidos.", "Faço as pessoas se sentirem à vontade.", "Sou exigente e cuidadoso(a) no meu trabalho.", "Muitas vezes me sinto desanimado(a).", "Sou cheio(a) de ideias."
        ],
        fr: [
          "Je suis l'âme de la fête.", "Je me soucie peu des autres.", "Je suis toujours préparé(e).", "Je stresse facilement.", "J'ai un vocabulaire riche.",
          "Je ne parle pas beaucoup.", "Je m'intéresse aux gens.", "Je laisse traîner mes affaires.", "Je suis détendu(e) la plupart du temps.", "J'ai du mal à comprendre les idées abstraites.",
          "Je me sens à l'aise entouré(e) de monde.", "J'insulte les gens.", "Je fais attention aux détails.", "Je m'inquiète pour des choses.", "J'ai une imagination débordante.",
          "Je reste en retrait.", "Je comprends les sentiments des autres.", "Je mets du désordre dans les choses.", "Je me sens rarement abattu(e).", "Les idées abstraites ne m'intéressent pas.",
          "J'engage facilement la conversation.", "Les problèmes des autres ne m'intéressent pas.", "Je fais mes tâches tout de suite.", "Je suis facilement perturbé(e).", "J'ai d'excellentes idées.",
          "J'ai peu de choses à dire.", "J'ai le cœur tendre.", "J'oublie souvent de remettre les choses à leur place.", "Je suis facilement contrarié(e).", "Je n'ai pas une bonne imagination.",
          "Je parle à beaucoup de personnes différentes en soirée.", "Les autres ne m'intéressent pas vraiment.", "J'aime l'ordre.", "Mon humeur change beaucoup.", "Je comprends vite les choses.",
          "Je n'aime pas attirer l'attention sur moi.", "Je prends du temps pour les autres.", "J'esquive mes obligations.", "J'ai de fréquentes sautes d'humeur.", "J'emploie des mots complexes.",
          "Être au centre de l'attention ne me dérange pas.", "Je ressens les émotions des autres.", "Je suis un emploi du temps.", "Je m'irrite facilement.", "Je prends le temps de réfléchir aux choses.",
          "Je reste discret(e) avec les inconnus.", "Je mets les gens à l'aise.", "Je suis exigeant(e) dans mon travail.", "Je me sens souvent cafardeux(se).", "Je déborde d'idées."
        ]
      }
    },
    swls: {
      pageSize: 5,
      minVal: 1,
      maxVal: 7,
      title: {
        es: "Escala de Satisfacción con la Vida (SWLS)",
        en: "Satisfaction With Life Scale (SWLS)",
        pt: "Escala de Satisfação com a Vida (SWLS)",
        fr: "Échelle de Satisfaction de Vie (SWLS)"
      },
      normNote: {
        es: "Diener, Emmons, Larsen & Griffin (1985) · 5 ítems (5–35) · BIVEC Open Lab",
        en: "Diener, Emmons, Larsen & Griffin (1985) · 5 items (5–35) · BIVEC Open Lab",
        pt: "Diener, Emmons, Larsen & Griffin (1985) · 5 itens (5–35) · BIVEC Open Lab",
        fr: "Diener, Emmons, Larsen & Griffin (1985) · 5 items (5–35) · BIVEC Open Lab"
      },
      prompt: {
        es: "Indica tu grado de acuerdo con cada afirmación sobre tu vida en general (escala de 1 a 7):",
        en: "Indicate how strongly you agree with each statement about your life overall (1 to 7 scale):",
        pt: "Indique o seu grau de concordância com cada frase sobre a sua vida em geral (escala de 1 a 7):",
        fr: "Indiquez votre degré d'accord avec chaque énoncé concernant votre vie en général (échelle de 1 à 7) :"
      },
      opts: {
        es: ["1 · Totalmente en desacuerdo", "2 · En desacuerdo", "3 · Algo en desacuerdo", "4 · Ni acuerdo ni desacuerdo", "5 · Algo de acuerdo", "6 · De acuerdo", "7 · Totalmente de acuerdo"],
        en: ["1 · Strongly disagree", "2 · Disagree", "3 · Slightly disagree", "4 · Neither agree nor disagree", "5 · Slightly agree", "6 · Agree", "7 · Strongly agree"],
        pt: ["1 · Discordo totalmente", "2 · Discordo", "3 · Discordo um pouco", "4 · Nem concordo nem discordo", "5 · Concordo um pouco", "6 · Concordo", "7 · Concordo totalmente"],
        fr: ["1 · Fortement en désaccord", "2 · En désaccord", "3 · Légèrement en désaccord", "4 · Ni en accord ni en désaccord", "5 · Légèrement en accord", "6 · En accord", "7 · Fortement en accord"]
      },
      items: {
        en: [
          "In most ways my life is close to my ideal.",
          "The conditions of my life are excellent.",
          "I am satisfied with my life.",
          "So far I have gotten the important things I want in life.",
          "If I could live my life over, I would change almost nothing."
        ],
        es: [
          "En la mayoría de los aspectos mi vida se acerca a mi ideal.",
          "Las condiciones de mi vida son excelentes.",
          "Estoy satisfecho/a con mi vida.",
          "Hasta ahora he conseguido las cosas importantes que quiero en la vida.",
          "Si pudiera vivir mi vida de nuevo, no cambiaría casi nada."
        ],
        pt: [
          "Na maioria dos aspectos, a minha vida é próxima ao meu ideal.",
          "As condições da minha vida são excelentes.",
          "Estou satisfeito(a) com a minha vida.",
          "Até agora, consegui as coisas importantes que quero na vida.",
          "Se eu pudesse viver a minha vida novamente, não mudaria quase nada."
        ],
        fr: [
          "En général, ma vie correspond de près à mes idéaux.",
          "Mes conditions de vie sont excellentes.",
          "Je suis satisfait(e) de ma vie.",
          "Jusqu'à maintenant, j'ai obtenu les choses importantes que je voulais dans la vie.",
          "Si je pouvais recommencer ma vie, je n'y changerais presque rien."
        ]
      }
    },
    who5: {
      pageSize: 5,
      minVal: 0,
      maxVal: 5,
      title: {
        es: "Índice de Bienestar de la OMS (WHO-5)",
        en: "WHO-5 Well-Being Index",
        pt: "Índice de Bem-Estar da OMS (WHO-5)",
        fr: "Indice de Bien-Être de l'OMS (WHO-5)"
      },
      normNote: {
        es: "OMS (1998) · Topp et al. (2015) · 5 ítems × 4 (0–100) · BIVEC Open Lab",
        en: "WHO (1998) · Topp et al. (2015) · 5 items × 4 (0–100) · BIVEC Open Lab",
        pt: "OMS (1998) · Topp et al. (2015) · 5 itens × 4 (0–100) · BIVEC Open Lab",
        fr: "OMS (1998) · Topp et al. (2015) · 5 items × 4 (0–100) · BIVEC Open Lab"
      },
      prompt: {
        es: "Indica con qué frecuencia te has sentido así durante las últimas dos semanas:",
        en: "Indicate which is closest to how you have been feeling over the last two weeks:",
        pt: "Indique qual opção mais se aproxima de como você se sentiu nas últimas duas semanas:",
        fr: "Indiquez ce qui correspond le mieux à la façon dont vous vous êtes senti(e) au cours des deux dernières semaines :"
      },
      opts: {
        es: ["0 · Nunca", "1 · De vez en cuando", "2 · Menos de la mitad del tiempo", "3 · Más de la mitad del tiempo", "4 · La mayor parte del tiempo", "5 · Todo el tiempo"],
        en: ["0 · At no time", "1 · Some of the time", "2 · Less than half the time", "3 · More than half the time", "4 · Most of the time", "5 · All of the time"],
        pt: ["0 · Em nenhum momento", "1 · Algumas vezes", "2 · Menos da metade do tempo", "3 · Mais da metade do tempo", "4 · A maior parte do tempo", "5 · O tempo todo"],
        fr: ["0 · Jamais", "1 · De temps en temps", "2 · Moins de la moitié du temps", "3 · Plus de la moitié du temps", "4 · La plupart du temps", "5 · Tout le temps"]
      },
      items: {
        en: [
          "I have felt cheerful and in good spirits",
          "I have felt calm and relaxed",
          "I have felt active and vigorous",
          "I woke up feeling fresh and rested",
          "My daily life has been filled with things that interest me"
        ],
        es: [
          "Me he sentido alegre y de buen ánimo",
          "Me he sentido tranquilo/a y relajado/a",
          "Me he sentido activo/a y con energía",
          "Me he despertado fresco/a y descansado/a",
          "Mi vida cotidiana ha estado llena de cosas que me interesan"
        ],
        pt: [
          "Tenho me sentido alegre e de bom humor",
          "Tenho me sentido calmo(a) e tranquilo(a)",
          "Tenho me sentido ativo(a) e vigoroso(a)",
          "Acordei me sentindo disposto(a) e descansado(a)",
          "Meu dia a dia tem sido cheio de coisas que me interessam"
        ],
        fr: [
          "Je me suis senti(e) bien et de bonne humeur",
          "Je me suis senti(e) calme et tranquille",
          "Je me suis senti(e) plein(e) d'énergie et vigoureux(se)",
          "Je me suis réveillé(e) en me sentant frais(che) et dispos(e)",
          "Ma vie quotidienne a été remplie de choses intéressantes"
        ]
      }
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function scoreIpip50(answers, lang) {
    var tx = UI[lang] || UI.es;
    var sums = [0, 0, 0, 0, 0];
    for (var i = 0; i < 50; i++) {
      var raw = Number(answers[i]);
      if (!isFinite(raw) || raw < 1 || raw > 5) return null;
      var k = IPIP50_KEY[i];
      sums[k.d] += k.rev ? (6 - raw) : raw;
    }
    var dims = sums.map(function (sum, idx) {
      var pct = Math.round(((sum - 10) / 40) * 100);
      var mean = Math.round((sum / 10) * 100) / 100;
      var bi = pct < 38 ? 0 : (pct <= 62 ? 1 : 2);
      var descObj = tx.dimDesc[idx];
      var desc = bi === 0 ? descObj.lo : (bi === 1 ? descObj.mid : descObj.hi);
      return { idx: idx, name: tx.dimLabels[idx], sum: sum, mean: mean, pct: pct, band: tx.bands3[bi], desc: desc };
    });
    return { dims: dims, scoresVec: dims.map(function (d) { return d.pct; }) };
  }

  function scoreSwls(answers, lang) {
    var tx = UI[lang] || UI.es;
    var sum = 0;
    for (var i = 0; i < 5; i++) {
      var v = Number(answers[i]);
      if (!isFinite(v) || v < 1 || v > 7) return null;
      sum += v;
    }
    var b = tx.swlsBands[tx.swlsBands.length - 1];
    for (var j = 0; j < tx.swlsBands.length; j++) {
      if (sum >= tx.swlsBands[j].min) { b = tx.swlsBands[j]; break; }
    }
    var pct = Math.round(((sum - 5) / 30) * 100);
    return { total: sum, max: 35, pct: pct, band: b.label, desc: b.desc, scoresVec: [sum] };
  }

  function scoreWho5(answers, lang) {
    var tx = UI[lang] || UI.es;
    var raw = 0;
    for (var i = 0; i < 5; i++) {
      var v = Number(answers[i]);
      if (!isFinite(v) || v < 0 || v > 5) return null;
      raw += v;
    }
    var pct = raw * 4;
    var b = tx.who5Bands[tx.who5Bands.length - 1];
    for (var j = 0; j < tx.who5Bands.length; j++) {
      if (pct >= tx.who5Bands[j].min) { b = tx.who5Bands[j]; break; }
    }
    return { raw: raw, pct: pct, max: 100, band: b.label, desc: b.desc, lowAlert: pct <= 50, scoresVec: [pct] };
  }

  function scoreScale(scaleId, answers, lang) {
    if (scaleId === "ipip50") return scoreIpip50(answers, lang);
    if (scaleId === "swls") return scoreSwls(answers, lang);
    if (scaleId === "who5") return scoreWho5(answers, lang);
    return null;
  }

  function mount(rootId, scaleId, langCode) {
    var root = global.document.getElementById(rootId);
    var sc = SCALES[scaleId];
    if (!root || !sc) return;
    var lang = UI[langCode] ? langCode : "es";
    var tx = UI[lang];
    var items = sc.items[lang] || sc.items.es;
    var opts = sc.opts[lang] || sc.opts.es;
    var N = items.length;
    var pageSize = sc.pageSize || N;
    var totalPages = Math.ceil(N / pageSize);
    var draftKey = "bivec:ev_wb:" + scaleId + ":" + lang;

    var state = { ans: new Array(N).fill(null), page: 0, done: false };
    try {
      var saved = global.sessionStorage && global.sessionStorage.getItem(draftKey);
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.ans) && parsed.ans.length === N) {
          state.ans = parsed.ans;
          state.page = Math.max(0, Math.min(totalPages - 1, Number(parsed.page) || 0));
        }
      }
    } catch (e) {}

    function saveDraft() {
      try {
        if (global.sessionStorage) global.sessionStorage.setItem(draftKey, JSON.stringify({ ans: state.ans, page: state.page }));
      } catch (e) {}
    }

    function answeredCount() {
      var c = 0;
      for (var i = 0; i < N; i++) if (state.ans[i] !== null && state.ans[i] !== undefined) c++;
      return c;
    }

    function render() {
      if (state.done) {
        renderResult();
        return;
      }
      var start = state.page * pageSize;
      var end = Math.min(N, start + pageSize);
      var aCnt = answeredCount();
      var pctDone = Math.round((aCnt / N) * 100);

      var pageBadges = scaleId === "who5" && tx.who5Badge ? [tx.who5Badge].concat(tx.badges.slice(1)) : tx.badges;
      var badgesHtml = '<div class="bev-badges">' + pageBadges.map(function (b) { return '<span class="bev-badge">' + esc(b) + '</span>'; }).join("") + '</div>';
      var progHtml = '<div class="bev-row" style="justify-content:space-between;margin-bottom:.45rem;font-size:.86rem;font-weight:600;color:var(--bev-muted,#334155);" aria-live="polite"><span id="bevProgLbl">' + esc(tx.progress.replace("{a}", aCnt).replace("{n}", N)) + '</span><span id="bevProgPct">' + (totalPages > 1 ? esc(tx.pageOf.replace("{p}", state.page + 1).replace("{t}", totalPages)) + ' · ' : '') + pctDone + '%</span></div><div class="bev-prog-bar"><div class="bev-prog-fill" id="bevProgFill" style="width:' + pctDone + '%"></div></div>';

      var qHtml = '<div class="bev-q-list">';
      for (var i = start; i < end; i++) {
        var cur = state.ans[i];
        var btns = opts.map(function (label, oi) {
          var val = sc.minVal + oi;
          var sel = cur !== null && Number(cur) === val;
          return '<button type="button" class="bev-opt-btn" data-q="' + i + '" data-v="' + val + '" aria-pressed="' + sel + '">' + esc(label) + '</button>';
        }).join("");
        qHtml += '<div class="bev-q-card" id="bevQ_' + i + '" data-qi="' + i + '"><p class="bev-q-txt"><strong>' + (i + 1) + '.</strong> ' + esc(items[i]) + '</p><div class="bev-q-opts">' + btns + '</div></div>';
      }
      qHtml += '</div>';

      var navHtml = '<div class="bev-row" style="margin-top:1.15rem;gap:.6rem;">';
      if (state.page > 0) navHtml += '<button type="button" class="bev-btn" id="bevPrev">' + esc(tx.prevBtn) + '</button>';
      if (state.page < totalPages - 1) {
        navHtml += '<button type="button" class="bev-btn bev-btn--primary" id="bevNext">' + esc(tx.nextBtn) + '</button>';
      } else {
        navHtml += '<button type="button" class="bev-btn bev-btn--teal" id="bevScore">' + esc(tx.scoreBtn) + '</button>';
      }
      if (aCnt > 0) navHtml += '<button type="button" class="bev-btn" id="bevReset">' + esc(tx.resetBtn) + '</button>';
      navHtml += '</div><div id="bevErr" role="alert" style="margin-top:.65rem;"></div>';

      root.innerHTML = '<div class="bev-app">' + badgesHtml + '<div class="bev-panel">' + progHtml + '<p style="font-weight:600;color:var(--bev-ink,#142b47);margin:0 0 1rem;">' + esc(sc.prompt[lang]) + '</p>' + qHtml + navHtml + '</div></div>';

      if (global.BivecProfileCompare) {
        global.BivecProfileCompare.mountIncomingBanner(root, scaleId, lang);
      }

      root.querySelectorAll(".bev-opt-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var qi = Number(btn.dataset.q);
          var val = Number(btn.dataset.v);
          state.ans[qi] = val;
          saveDraft();
          var qBox = global.document.getElementById("bevQ_" + qi);
          if (qBox) {
            qBox.classList.remove("is-missing");
            qBox.querySelectorAll(".bev-opt-btn").forEach(function (b) {
              var on = Number(b.dataset.v) === val;
              b.setAttribute("aria-pressed", String(on));
            });
          }
          var aNow = answeredCount();
          var pNow = Math.round((aNow / N) * 100);
          var pHead = global.document.getElementById("bevProgLbl");
          var pRight = global.document.getElementById("bevProgPct");
          var pFill = global.document.getElementById("bevProgFill");
          if (pHead) pHead.textContent = tx.progress.replace("{a}", aNow).replace("{n}", N);
          if (pRight) pRight.textContent = (totalPages > 1 ? tx.pageOf.replace("{p}", state.page + 1).replace("{t}", totalPages) + " · " : "") + pNow + "%";
          if (pFill) pFill.style.width = pNow + "%";
        });
      });

      function checkRange(a, b) {
        var missing = [];
        for (var idx = a; idx < b; idx++) {
          var qBox = global.document.getElementById("bevQ_" + idx);
          if (state.ans[idx] === null || state.ans[idx] === undefined) {
            missing.push(idx);
            if (qBox) qBox.classList.add("is-missing");
          } else if (qBox) {
            qBox.classList.remove("is-missing");
          }
        }
        return missing;
      }

      var bPrev = global.document.getElementById("bevPrev");
      if (bPrev) bPrev.addEventListener("click", function () { state.page--; saveDraft(); render(); root.scrollIntoView({ behavior: "smooth", block: "start" }); });

      var bNext = global.document.getElementById("bevNext");
      if (bNext) bNext.addEventListener("click", function () {
        var miss = checkRange(start, end);
        if (miss.length) {
          var err = global.document.getElementById("bevErr");
          if (err) err.innerHTML = '<div class="bev-notice bev-notice--err">' + esc(tx.missingMsg.replace("{m}", miss.length)) + '</div>';
          var first = global.document.getElementById("bevQ_" + miss[0]);
          if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        state.page++;
        saveDraft();
        render();
        root.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      var bScore = global.document.getElementById("bevScore");
      if (bScore) bScore.addEventListener("click", function () {
        var miss = checkRange(0, N);
        if (miss.length) {
          var firstPage = Math.floor(miss[0] / pageSize);
          if (firstPage !== state.page) { state.page = firstPage; render(); checkRange(firstPage * pageSize, Math.min(N, (firstPage + 1) * pageSize)); }
          var err = global.document.getElementById("bevErr");
          if (err) err.innerHTML = '<div class="bev-notice bev-notice--err">' + esc(tx.missingMsg.replace("{m}", miss.length)) + '</div>';
          var first = global.document.getElementById("bevQ_" + miss[0]);
          if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        state.done = true;
        renderResult();
        root.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      var bReset = global.document.getElementById("bevReset");
      if (bReset) bReset.addEventListener("click", function () {
        state.ans = new Array(N).fill(null);
        state.page = 0;
        state.done = false;
        try { if (global.sessionStorage) global.sessionStorage.removeItem(draftKey); } catch (e) {}
        render();
      });
    }

    function renderResult() {
      var res = scoreScale(scaleId, state.ans, lang);
      if (!res) { state.done = false; render(); return; }

      var bodyHtml = "";
      var summaryLines = [sc.title[lang] + " — BIVEC Open Lab"];
      var docRows = [];
      var cmpCfg = null;

      if (scaleId === "ipip50") {
        bodyHtml = '<div class="bev-kpis">' + res.dims.map(function (d) {
          summaryLines.push(d.name + ": " + d.pct + "% (" + d.sum + "/50, " + d.band + ")");
          docRows.push([d.name, d.sum + " / 50 (" + d.pct + "%)", d.band + " — " + d.desc]);
          return '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(d.name) + '</span><strong class="bev-kpi-val">' + d.pct + '% · ' + esc(d.band) + '</strong><small>' + d.sum + ' / 50 (' + d.mean.toFixed(2) + ' / 5)</small></div>';
        }).join("") + '</div>'
        + '<div style="display:grid;gap:.85rem;margin:1rem 0;">' + res.dims.map(function (d) {
          return '<div><div style="display:flex;justify-content:space-between;font-size:.9rem;margin-bottom:.25rem;"><strong>' + esc(d.name) + '</strong><span style="color:var(--bev-teal,#0f766e);font-weight:700;">' + d.pct + '% · ' + esc(d.band) + '</span></div>'
            + '<div class="bev-bar-track"><div class="bev-bar-fill" style="width:' + Math.max(4, d.pct) + '%"></div></div>'
            + '<p style="margin:.28rem 0 0;font-size:.84rem;color:var(--bev-muted,#475569);">' + esc(d.desc) + '</p></div>';
        }).join("") + '</div>'
        + '<div class="bev-notice bev-notice--ok" style="margin:1rem 0;display:flex;justify-content:space-between;align-items:center;gap:.8rem;flex-wrap:wrap;"><span><strong>' + esc(tx.fullBfCta) + '</strong></span><a class="bev-btn bev-btn--primary" href="' + tx.fullBfLink + '">' + esc(tx.fullBfBtn) + '</a></div>';

        cmpCfg = {
          testKey: "ipip50", lang: lang, title: sc.title[lang],
          normNote: sc.normNote[lang],
          scores: res.scoresVec,
          labels: res.dims.map(function (d) { return d.name; }),
          bands: res.dims.map(function (d) { return d.band; })
        };
      } else if (scaleId === "swls") {
        summaryLines.push(res.total + " / 35 (" + res.band + ")");
        docRows.push([sc.title[lang], res.total + " / 35", res.band + " — " + res.desc]);
        bodyHtml = '<div class="bev-kpis"><div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(sc.title[lang]) + '</span><strong class="bev-kpi-val" style="color:var(--bev-teal,#0f766e);">' + res.total + ' / 35</strong><small>' + esc(res.band) + '</small></div></div>'
          + '<div class="bev-bar-track" style="margin:.85rem 0;"><div class="bev-bar-fill" style="width:' + Math.max(4, res.pct) + '%"></div></div>'
          + '<p style="margin:.5rem 0 1rem;color:var(--bev-muted,#334155);line-height:1.55;">' + esc(res.desc) + '</p>';

        cmpCfg = {
          testKey: "swls", lang: lang, title: sc.title[lang],
          primaryMetric: res.total + " / 35", primaryBand: res.band,
          subtitle: res.desc, normNote: sc.normNote[lang],
          scores: res.scoresVec, labels: [sc.title[lang]]
        };
      } else if (scaleId === "who5") {
        summaryLines.push(res.pct + " / 100 (raw " + res.raw + "/25 · " + res.band + ")");
        docRows.push([sc.title[lang], res.pct + " / 100 (raw " + res.raw + "/25)", res.band + " — " + res.desc]);
        var crisisBtns = (tx.who5CrisisLinks || []).map(function (lk) {
          return '<a class="bev-btn" style="font-weight:700;" href="' + esc(lk.href) + '"' + (lk.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(lk.label) + '</a>';
        }).join("");
        var helpExt = /^https?:\/\//.test(tx.who5HelpLink) ? ' target="_blank" rel="noopener noreferrer"' : '';
        var alertHtml = res.lowAlert
          ? '<div class="bev-notice bev-notice--warn" role="alert" style="margin:1rem 0;"><strong>' + esc(tx.who5LowTitle) + '</strong><p style="margin:.35rem 0 .7rem;">' + esc(tx.who5LowBody) + '</p><div class="bev-row" style="gap:.5rem;flex-wrap:wrap;margin-bottom:.55rem;">' + crisisBtns + '</div><div class="bev-row" style="gap:.5rem;flex-wrap:wrap;"><a class="bev-btn bev-btn--primary" href="' + tx.who5PhqLink + '">' + esc(tx.who5PhqBtn) + '</a><a class="bev-btn" href="' + tx.who5HelpLink + '"' + helpExt + '>' + esc(tx.who5HelpBtn) + '</a></div></div>'
          : "";
        bodyHtml = '<div class="bev-kpis"><div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(sc.title[lang]) + '</span><strong class="bev-kpi-val" style="color:var(--bev-teal,#0f766e);">' + res.pct + ' / 100</strong><small>' + res.raw + ' / 25 × 4 · ' + esc(res.band) + '</small></div></div>'
          + '<div class="bev-bar-track" style="margin:.85rem 0;"><div class="bev-bar-fill' + (res.lowAlert ? ' bev-bar-fill--warn' : '') + '" style="width:' + Math.max(4, res.pct) + '%"></div></div>'
          + '<p style="margin:.5rem 0 1rem;color:var(--bev-muted,#334155);line-height:1.55;">' + esc(res.desc) + '</p>' + alertHtml;

        cmpCfg = {
          testKey: "who5", lang: lang, title: sc.title[lang],
          primaryMetric: res.pct + " / 100", primaryBand: res.band,
          subtitle: res.desc, normNote: sc.normNote[lang],
          scores: res.scoresVec, labels: [sc.title[lang]]
        };
      }

      var nextMap = {
        es: [
          ["Test Big Five Completo (120 ítems)", "/test-big-five-es/"],
          ["Orientación Vocacional Holland", "/test-orientacion-vocacional/"],
          ["¿Necesitas informes con tu logo o BIVEC Studio?", "/instituciones/#planes"]
        ],
        en: [
          ["Full Big Five Test (120 items)", "/en/big-five-personality-test/"],
          ["Holland Code Career Test", "/en/holland-code-career-test/"],
          ["Need branded Word reports or BIVEC Studio?", "/en/plans/#planes"]
        ],
        pt: [
          ["Teste Big Five Completo (120 itens)", "/pt/big-five/"],
          ["Teste Vocacional Holland (RIASEC)", "/pt/orientacao-vocacional/"],
          ["Precisa de relatórios Word com seu logo ou Studio?", "/pt/planos/#planes"]
        ],
        fr: [
          ["Test Big Five Complet (120 items)", "/fr/test-big-five/"],
          ["Test d'Orientation Holland (RIASEC)", "/fr/test-holland-riasec/"],
          ["Besoin de rapports Word avec votre logo ou Studio ?", "/fr/tarifs/#planes"]
        ]
      };
      var nextLinksHtml = '<div class="bev-next-box" style="margin-top:1.1rem;padding:.85rem 1rem;border-radius:10px;border:1px solid var(--bev-line,#cbd5e1);background:var(--bev-subtle,#f8fafc);display:flex;flex-wrap:wrap;gap:.5rem;">'
        + (nextMap[lang] || nextMap.es).map(function (it) { return '<a class="bev-btn" style="font-size:.82rem;padding:.42rem .75rem;" href="' + it[1] + '">' + esc(it[0]) + ' →</a>'; }).join("")
        + '</div>';

      root.innerHTML = '<div class="bev-app"><div class="bev-panel">'
        + '<h2 style="margin:0 0 .85rem;font-size:1.3rem;">' + esc(sc.title[lang]) + '</h2>'
        + bodyHtml
        + '<div id="bevProfileCmpSlot"></div>'
        + '<div class="bev-row no-print" style="margin-top:1rem;gap:.55rem;">'
        + '<button type="button" class="bev-btn" id="bevPrint">' + esc(tx.printBtn) + '</button>'
        + '<button type="button" class="bev-btn" id="bevDocx">' + esc(tx.docxBtn) + '</button>'
        + '<button type="button" class="bev-btn" id="bevCsv">' + esc(tx.csvBtn) + '</button>'
        + '<button type="button" class="bev-btn" id="bevCopy">' + esc(tx.copySummary) + '</button>'
        + '<button type="button" class="bev-btn" id="bevRedo">' + esc(tx.resetBtn) + '</button>'
        + '</div>'
        + nextLinksHtml
        + '<p style="margin-top:1rem;font-size:.82rem;color:var(--bev-muted,#475569);">' + esc(tx.disclaimer) + '</p>'
        + '</div></div>';

      if (global.BivecProfileCompare && cmpCfg) {
        global.BivecProfileCompare.mountResultWidget(global.document.getElementById("bevProfileCmpSlot"), cmpCfg);
      }

      var bPrint = global.document.getElementById("bevPrint");
      if (bPrint) bPrint.addEventListener("click", function () { global.print(); });

      var bDocx = global.document.getElementById("bevDocx");
      if (bDocx) bDocx.addEventListener("click", function () {
        if (!global.BivecOoxmlKit || !global.BivecOoxmlKit.buildDocxBytes) return;
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: sc.title[lang] + " — BIVEC Open Lab" },
            { type: "table", headers: tx.docCols, rows: docRows },
            { type: "note", text: tx.disclaimer + " (" + sc.normNote[lang] + " · somosbivec.com)" }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_" + scaleId.toUpperCase() + "_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });

      var bCsv = global.document.getElementById("bevCsv");
      if (bCsv) bCsv.addEventListener("click", function () {
        var hdr = ["scale", "lang"].concat(items.map(function (_, idx) { return "item_" + (idx + 1); }));
        var vals = [scaleId, lang].concat(state.ans.map(function (v) { return String(v); }));
        var csv = hdr.join(",") + "\n" + vals.join(",") + "\n";
        var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
        var u = URL.createObjectURL(blob);
        var a = global.document.createElement("a");
        a.href = u; a.download = "bivec-" + scaleId + "-" + lang + ".csv";
        global.document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      });

      var bCopy = global.document.getElementById("bevCopy");
      if (bCopy) bCopy.addEventListener("click", function () {
        var txt = summaryLines.join("\n");
        if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
          global.BivecOoxmlKit.copyTextWithFeedback(bCopy, txt, tx.copied, tx.copySummary);
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { bCopy.textContent = tx.copied; });
        }
      });

      var bRedo = global.document.getElementById("bevRedo");
      if (bRedo) bRedo.addEventListener("click", function () {
        state.ans = new Array(N).fill(null);
        state.page = 0;
        state.done = false;
        try { if (global.sessionStorage) global.sessionStorage.removeItem(draftKey); } catch (e) {}
        render();
      });
    }

    render();
  }

  var API = { mount: mount, scoreScale: scoreScale, IPIP50_KEY: IPIP50_KEY, SCALES: SCALES };
  global.BivecWellbeingScales = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);

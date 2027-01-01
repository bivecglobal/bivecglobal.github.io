/* BIVEC Open Lab — Eternal Public-Domain Clinical Scales Engine (DASS-21, PCL-5, GDS-15) in ES, EN, PT-BR, FR (0-PII Local) */
(function (global) {
  "use strict";

  var UI = {
    es: {
      badges: ["Dominio público · Uso libre", "100 % privado en tu navegador", "Resultado inmediato + PDF / Word"],
      progress: "Respondidas: {a} de {n}",
      scoreBtn: "Calcular resultados",
      resetBtn: "Reiniciar respuestas",
      missingMsg: "Faltan {m} preguntas por responder (marcadas en rojo arriba).",
      printBtn: "Imprimir / Guardar reporte PDF",
      docxBtn: "Descargar resumen Word (.docx)",
      disclaimer: "Orientación clínica: esta escala es un instrumento de tamizaje y seguimiento, no sustituye una evaluación diagnóstica presencial.",
      crisisTitle: "Si estás atravesando un momento difícil o pensamientos de hacerte daño",
      crisisBody: "Hay apoyo gratuito y confidencial disponible ahora mismo:",
      crisisLinks: [
        { label: "EE. UU. / PR: 988 (opción 2)", href: "tel:988" },
        { label: "España: 024", href: "tel:024" },
        { label: "México: 800 911 2000", href: "tel:8009112000" },
        { label: "Ecuador: 171 (opción 6)", href: "tel:171" },
        { label: "Colombia: 106", href: "tel:106" }
      ],
      levels: ["Normal", "Leve", "Moderado", "Severo", "Extremadamente severo"],
      pclPositive: "Tamizaje positivo provisional (puntaje ≥ 33 o criterio de 4 clústeres DSM-5). Se recomienda entrevista clínica especializada.",
      pclBorderline: "Zona limítrofe (31–32). Conviene valoración clínica para confirmar o descartar sintomatología postraumática.",
      pclBelow: "Por debajo del punto de corte provisional de TEPT (< 31). Si existen síntomas molestos, consulta con un profesional.",
      yes: "Sí",
      no: "No",
      docCols: ["Escala / Subescala", "Puntaje", "Nivel / Estado"],
      pclPosShort: "Tamizaje positivo",
      pclBelowShort: "Bajo punto de corte",
      pclGe2Lbl: "Ítems ≥2: ",
      copySummary: "Copiar resumen clínico",
      copied: "¡Copiado!"
    },
    en: {
      badges: ["Public Domain · Free clinical use", "100% private in browser", "Instant score + PDF / Word"],
      progress: "Answered: {a} of {n}",
      scoreBtn: "Calculate scores",
      resetBtn: "Reset answers",
      missingMsg: "{m} questions still unanswered (highlighted above).",
      printBtn: "Print / Save PDF report",
      docxBtn: "Download Word summary (.docx)",
      disclaimer: "Clinical note: this scale is a validated screening and severity-monitoring tool and does not replace a professional diagnosis.",
      crisisTitle: "If you are in distress or having thoughts of self-harm",
      crisisBody: "Free, confidential 24/7 support is available right now:",
      crisisLinks: [
        { label: "US & Canada: Call 988", href: "tel:988" },
        { label: "UK & Ireland: 116 123", href: "tel:116123" },
        { label: "Australia: 13 11 14", href: "tel:131114" }
      ],
      levels: ["Normal", "Mild", "Moderate", "Severe", "Extremely severe"],
      pclPositive: "Provisional positive PTSD screen (score ≥ 33 or DSM-5 4-cluster rule met). A structured clinical interview is recommended.",
      pclBorderline: "Borderline range (31–32). Clinical evaluation is advised to confirm whether symptom criteria are met.",
      pclBelow: "Below provisional PTSD screening cut-off (< 31). Discuss any distressing symptoms with a qualified clinician.",
      yes: "Yes",
      no: "No",
      docCols: ["Scale / Subscale", "Score", "Level / Status"],
      pclPosShort: "Positive screen",
      pclBelowShort: "Below cut-off",
      pclGe2Lbl: "Items ≥2: ",
      copySummary: "Copy clinical summary",
      copied: "Copied!"
    },
    pt: {
      badges: ["Domínio público · Uso clínico livre", "100% privado no navegador", "Resultado imediato + PDF / Word"],
      progress: "Respondidas: {a} de {n}",
      scoreBtn: "Calcular resultados",
      resetBtn: "Limpar respostas",
      missingMsg: "Faltam {m} perguntas sem resposta (destacadas acima).",
      printBtn: "Imprimir / Salvar relatório PDF",
      docxBtn: "Baixar resumo Word (.docx)",
      disclaimer: "Nota clínica: esta escala é um instrumento de rastreio e acompanhamento e não substitui diagnóstico profissional.",
      crisisTitle: "Se você estiver em sofrimento intenso ou com pensamentos de autoagressão",
      crisisBody: "Há apoio gratuito e sigiloso disponível 24 horas:",
      crisisLinks: [
        { label: "Brasil CVV: Ligue 188", href: "tel:188" },
        { label: "Brasil SAMU: 192", href: "tel:192" },
        { label: "Portugal SOS Voz Amiga: 213 544 545", href: "tel:213544545" }
      ],
      levels: ["Normal", "Leve", "Moderado", "Severo", "Extremamente severo"],
      pclPositive: "Rastreio positivo provisório (escore ≥ 33 ou critério dos 4 agrupamentos DSM-5). Recomenda-se entrevista clínica.",
      pclBorderline: "Faixa limítrofe (31–32). Recomenda-se avaliação clínica especializada.",
      pclBelow: "Abaixo do ponto de corte provisório para TEPT (< 31). Converse com um profissional se houver sofrimento.",
      yes: "Sim",
      no: "Não",
      docCols: ["Escala / Subescala", "Escore", "Nível / Situação"],
      pclPosShort: "Rastreio positivo",
      pclBelowShort: "Abaixo do corte",
      pclGe2Lbl: "Itens ≥2: ",
      copySummary: "Copiar resumo clínico",
      copied: "Copiado!"
    },
    fr: {
      badges: ["Domaine public · Usage clinique libre", "100 % privé dans le navigateur", "Score immédiat + PDF / Word"],
      progress: "Répondues : {a} sur {n}",
      scoreBtn: "Calculer les résultats",
      resetBtn: "Réinitialiser",
      missingMsg: "Il manque {m} réponses (signalées en rouge ci-dessus).",
      printBtn: "Imprimer / Enregistrer en PDF",
      docxBtn: "Télécharger résumé Word (.docx)",
      disclaimer: "Note clinique : cet outil de dépistage et de suivi ne remplace pas un diagnostic clinique posé par un professionnel.",
      crisisTitle: "Si vous traversez une détresse aiguë ou des idées suicidaires",
      crisisBody: "Une aide gratuite, confidentielle et disponible 24 h/24 existe :",
      crisisLinks: [
        { label: "France : Appeler le 3114", href: "tel:3114" },
        { label: "Belgique : 0800 32 123", href: "tel:080032123" },
        { label: "Suisse : 143", href: "tel:143" },
        { label: "Canada / Québec : 988", href: "tel:988" }
      ],
      levels: ["Normal", "Léger", "Modéré", "Sévère", "Extrêmement sévère"],
      pclPositive: "Dépistage positif provisoire (score ≥ 33 ou règle des 4 groupes DSM-5). Un entretien clinique est recommandé.",
      pclBorderline: "Zone limite (31–32). Une évaluation clinique est recommandée.",
      pclBelow: "Sous le seuil provisoire de TSPT (< 31). Parlez-en à un professionnel si des symptômes persistent.",
      yes: "Oui",
      no: "Non",
      docCols: ["Échelle / Sous-échelle", "Score", "Niveau / Statut"],
      pclPosShort: "Dépistage positif",
      pclBelowShort: "Sous le seuil",
      pclGe2Lbl: "Items ≥2 : ",
      copySummary: "Copier le résumé clinique",
      copied: "Copié !"
    }
  };

  var SCALES = {
    dass21: {
      opts: {
        es: ["0 · No me aplicó", "1 · Un poco / parte del tiempo", "2 · Bastante / buena parte del tiempo", "3 · Mucho / la mayor parte del tiempo"],
        en: ["0 · Did not apply to me at all", "1 · Applied to some degree", "2 · Applied a considerable degree", "3 · Applied very much / most of the time"],
        pt: ["0 · Não se aplicou de maneira alguma", "1 · Aplicou-se em algum grau", "2 · Aplicou-se em grau considerável", "3 · Aplicou-se muito / na maioria do tempo"],
        fr: ["0 · Ne s'appliquait pas du tout", "1 · S'appliquait un peu", "2 · S'appliquait beaucoup", "3 · S'appliquait entièrement / la plupart du temps"]
      },
      prompt: {
        es: "Indica cuánto te aplicó cada enunciado durante la última semana:",
        en: "Indicate how much each statement applied to you over the past week:",
        pt: "Indique o quanto cada afirmação se aplicou a você durante a última semana:",
        fr: "Indiquez dans quelle mesure chaque énoncé s'est appliqué à vous au cours de la dernière semaine :"
      },
      subLabels: {
        es: { d: "Depresión (DASS-D)", a: "Ansiedad (DASS-A)", s: "Estrés (DASS-E)" },
        en: { d: "Depression (DASS-D)", a: "Anxiety (DASS-A)", s: "Stress (DASS-S)" },
        pt: { d: "Depressão (DASS-D)", a: "Ansiedade (DASS-A)", s: "Estresse (DASS-E)" },
        fr: { d: "Dépression (DASS-D)", a: "Anxiété (DASS-A)", s: "Stress (DASS-S)" }
      },
      items: {
        es: [
          "Me costó mucho relajarme",
          "Me di cuenta de que tenía la boca seca",
          "No podía sentir ningún sentimiento positivo",
          "Se me hizo difícil respirar (respiración agitada o falta de aire sin esfuerzo físico)",
          "Se me hizo difícil tomar la iniciativa para hacer cosas",
          "Reaccioné exageradamente en ciertas situaciones",
          "Sentí que mis manos temblaban",
          "Sentí que tenía muchos nervios",
          "Estaba preocupado por situaciones en las cuales podía tener pánico o hacer el ridículo",
          "Sentí que no tenía nada por qué vivir o esperar con ilusión",
          "Noté que me agitaba",
          "Se me hizo difícil relajarme",
          "Me sentí triste y deprimido",
          "No toleré nada que me impidiera continuar con lo que estaba haciendo",
          "Sentí que estaba al punto de pánico",
          "No me pude entusiasmar por nada",
          "Sentí que valía muy poco como persona",
          "Sentí que estaba muy irritable",
          "Sentí los latidos de mi corazón a pesar de no haber hecho esfuerzo físico",
          "Tuve miedo sin razón",
          "Sentí que la vida no tenía ningún sentido"
        ],
        en: [
          "I found it hard to wind down",
          "I was aware of dryness of my mouth",
          "I couldn't seem to experience any positive feeling at all",
          "I experienced breathing difficulty (e.g., excessively rapid breathing, breathlessness without exertion)",
          "I found it difficult to work up the initiative to do things",
          "I tended to over-react to situations",
          "I experienced trembling (e.g., in the hands)",
          "I felt that I was using a lot of nervous energy",
          "I was worried about situations in which I might panic and make a fool of myself",
          "I felt that I had nothing to look forward to",
          "I found myself getting agitated",
          "I found it difficult to relax",
          "I felt down-hearted and blue",
          "I was intolerant of anything that kept me from getting on with what I was doing",
          "I felt I was close to panic",
          "I was unable to become enthusiastic about anything",
          "I felt I wasn't worth much as a person",
          "I felt that I was rather touchy",
          "I was aware of the action of my heart in the absence of physical exertion",
          "I felt scared without any good reason",
          "I felt that life was meaningless"
        ],
        pt: [
          "Achei difícil me acalmar",
          "Senti minha boca seca",
          "Não consegui vivenciar nenhum sentimento positivo",
          "Tive dificuldade em respirar (ex.: respiração ofegante ou falta de ar sem esforço físico)",
          "Achei difícil ter iniciativa para fazer as coisas",
          "Tive a tendência de reagir de forma exagerada às situações",
          "Senti tremores (ex.: nas mãos)",
          "Senti que estava sempre nervoso(a)",
          "Preocupei-me com situações em que eu pudesse entrar em pânico e parecer ridículo(a)",
          "Senti que não tinha nada a desejar",
          "Senti-me agitado(a)",
          "Achei difícil relaxar",
          "Senti-me depressivo(a) e sem ânimo",
          "Fui intolerante com as coisas que me impediam de continuar o que estava fazendo",
          "Senti que ia entrar em pânico",
          "Não consegui me entusiasmar com nada",
          "Senti que não tinha valor como pessoa",
          "Senti que estava um pouco emotivo(a) ou sensível demais",
          "Sabia que meu coração estava alterado mesmo sem esforço físico",
          "Senti medo sem motivo",
          "Senti que a vida não tinha sentido"
        ],
        fr: [
          "J'ai trouvé difficile de décompresser",
          "J'ai été conscient(e) d'avoir la bouche sèche",
          "J'ai eu l'impression de ne pouvoir ressentir aucun sentiment positif",
          "J'ai eu des difficultés respiratoires (souffle rapide ou court sans effort physique)",
          "J'ai eu du mal à prendre l'initiative de faire des choses",
          "J'ai eu tendance à réagir de façon excessive aux situations",
          "J'ai eu des tremblements (par exemple, des mains)",
          "J'ai eu l'impression de dépenser beaucoup d'énergie nerveuse",
          "Je me suis inquiété(e) de situations où je pourrais paniquer et me couvrir de ridicule",
          "J'ai eu le sentiment de n'avoir rien à attendre de l'avenir",
          "Je me suis senti(e) agité(e)",
          "J'ai trouvé difficile de me détendre",
          "Je me suis senti(e) triste et déprimé(e)",
          "Je me suis montré(e) intolérant(e) envers tout ce qui m'empêchait de poursuivre ce que je faisais",
          "J'ai eu le sentiment d'être près de la panique",
          "Je n'ai réussi à m'enthousiasmer pour rien",
          "J'ai eu le sentiment de ne pas valoir grand-chose en tant que personne",
          "J'ai eu l'impression d'être assez susceptible",
          "J'ai senti les battements de mon cœur en l'absence d'effort physique",
          "J'ai eu peur sans bonne raison",
          "J'ai eu le sentiment que la vie n'avait aucun sens"
        ]
      }
    },

    pcl5: {
      opts: {
        es: ["0 · Nada", "1 · Un poco", "2 · Moderadamente", "3 · Bastante", "4 · Extremadamente"],
        en: ["0 · Not at all", "1 · A little bit", "2 · Moderately", "3 · Quite a bit", "4 · Extremely"],
        pt: ["0 · Nada", "1 · Um pouco", "2 · Moderadamente", "3 · Bastante", "4 · Extremamente"],
        fr: ["0 · Pas du tout", "1 · Un peu", "2 · Modérément", "3 · Beaucoup", "4 · Extrêmement"]
      },
      prompt: {
        es: "Durante el último mes, ¿cuánto te ha molestado cada uno de estos problemas en relación con una experiencia muy estresante?",
        en: "In the past month, how much were you bothered by each problem in relation to a very stressful experience?",
        pt: "No último mês, o quanto você foi incomodado(a) por cada um destes problemas em relação a uma experiência muito estressante?",
        fr: "Au cours du dernier mois, dans quelle mesure avez-vous été gêné(e) par chacun de ces problèmes en lien avec une expérience très stressante ?"
      },
      clusterLabels: {
        es: ["Clúster B · Intrusión (1–5)", "Clúster C · Evitación (6–7)", "Clúster D · Cognición y ánimo (8–14)", "Clúster E · Hiperactivación (15–20)"],
        en: ["Cluster B · Intrusion (1–5)", "Cluster C · Avoidance (6–7)", "Cluster D · Cognition & Mood (8–14)", "Cluster E · Arousal & Reactivity (15–20)"],
        pt: ["Agrupamento B · Intrusão (1–5)", "Agrupamento C · Evitação (6–7)", "Agrupamento D · Cognição e humor (8–14)", "Agrupamento E · Hiperexcitação (15–20)"],
        fr: ["Groupe B · Intrusion (1–5)", "Groupe C · Évitement (6–7)", "Groupe D · Cognitions et humeur (8–14)", "Groupe E · Hyperactivation (15–20)"]
      },
      items: {
        es: [
          "Recuerdos repetidos, perturbadores e indeseados de la experiencia estresante",
          "Sueños repetidos y perturbadores sobre la experiencia estresante",
          "Sentir o actuar de repente como si la experiencia estresante estuviera ocurriendo de nuevo (reviviscencias)",
          "Sentir mucho malestar cuando algo te recuerda la experiencia estresante",
          "Tener reacciones físicas intensas cuando algo te recuerda la experiencia (palpitaciones, dificultad para respirar, sudoración)",
          "Evitar recuerdos, pensamientos o sentimientos relacionados con la experiencia estresante",
          "Evitar recordatorios externos de la experiencia (personas, lugares, conversaciones, actividades, objetos o situaciones)",
          "Dificultad para recordar partes importantes de la experiencia estresante",
          "Tener creencias negativas fuertes sobre ti mismo, otras personas o el mundo",
          "Culparte a ti mismo o a otra persona por la experiencia estresante o lo que ocurrió después",
          "Tener sentimientos negativos intensos como miedo, horror, ira, culpa o vergüenza",
          "Pérdida de interés en actividades que antes disfrutabas",
          "Sentirte distante o desconectado de otras personas",
          "Dificultad para experimentar sentimientos positivos (por ejemplo, felicidad o afecto)",
          "Comportamiento irritable, arranques de ira o actuar de forma agresiva",
          "Correr demasiados riesgos o hacer cosas que podrían causarte daño",
          "Estar «súper alerta», vigilante o en guardia",
          "Sentirte nervioso o sobresaltarte con facilidad",
          "Dificultad para concentrarte",
          "Problemas para conciliar o mantener el sueño"
        ],
        en: [
          "Repeated, disturbing, and unwanted memories of the stressful experience",
          "Repeated, disturbing dreams of the stressful experience",
          "Suddenly feeling or acting as if the stressful experience were actually happening again",
          "Feeling very upset when something reminded you of the stressful experience",
          "Having strong physical reactions when something reminded you of the stressful experience (e.g., heart pounding, trouble breathing, sweating)",
          "Avoiding memories, thoughts, or feelings related to the stressful experience",
          "Avoiding external reminders of the stressful experience (people, places, conversations, activities, objects, or situations)",
          "Trouble remembering important parts of the stressful experience",
          "Having strong negative beliefs about yourself, other people, or the world",
          "Blaming yourself or someone else for the stressful experience or what happened after it",
          "Having strong negative feelings such as fear, horror, anger, guilt, or shame",
          "Loss of interest in activities that you used to enjoy",
          "Feeling distant or cut off from other people",
          "Trouble experiencing positive feelings (for example, being unable to feel happiness or loving feelings)",
          "Irritable behavior, angry outbursts, or acting aggressively",
          "Taking too many risks or doing things that could cause you harm",
          "Being 'superalert' or watchful or on guard",
          "Feeling jumpy or easily startled",
          "Having difficulty concentrating",
          "Trouble falling or staying asleep"
        ],
        pt: [
          "Memórias repetidas, perturbadoras e indesejadas da experiência estressante",
          "Sonhos repetidos e perturbadores sobre a experiência estressante",
          "Sentir ou agir de repente como se a experiência estressante estivesse acontecendo novamente",
          "Sentir-se muito chateado(a) quando algo lembrou a experiência estressante",
          "Ter reações físicas fortes quando algo lembrou a experiência (coração acelerado, falta de ar, suor)",
          "Evitar memórias, pensamentos ou sentimentos ligados à experiência estressante",
          "Evitar lembretes externos da experiência (pessoas, lugares, conversas, atividades, objetos ou situações)",
          "Dificuldade para lembrar partes importantes da experiência estressante",
          "Ter crenças negativas fortes sobre si mesmo(a), outras pessoas ou o mundo",
          "Culpar a si mesmo(a) ou a outra pessoa pela experiência estressante ou pelo que aconteceu depois",
          "Ter sentimentos negativos intensos como medo, horror, raiva, culpa ou vergonha",
          "Perda de interesse em atividades de que antes gostava",
          "Sentir-se distante ou desconectado(a) de outras pessoas",
          "Dificuldade para experimentar sentimentos positivos (como felicidade ou afeto)",
          "Comportamento irritável, explosões de raiva ou agir de forma agressiva",
          "Correr riscos excessivos ou fazer coisas que poderiam lhe causar dano",
          "Estar superalerta, vigilante ou em guarda",
          "Sentir-se sobressaltado(a) ou assustar-se facilmente",
          "Ter dificuldade de concentração",
          "Problemas para pegar no sono ou permanecer dormindo"
        ],
        fr: [
          "Souvenirs répétés, pénibles et involontaires de l'expérience stressante",
          "Rêves répétés et pénibles concernant l'expérience stressante",
          "Se sentir ou agir soudainement comme si l'expérience stressante se reproduisait",
          "Se sentir très bouleversé(e) lorsque quelque chose rappelle l'expérience stressante",
          "Avoir de fortes réactions physiques lorsque quelque chose rappelle l'expérience (cœur qui bat fort, souffle court, sueurs)",
          "Éviter les souvenirs, pensées ou sentiments liés à l'expérience stressante",
          "Éviter les rappels externes de l'expérience (personnes, lieux, conversations, activités, objets ou situations)",
          "Difficulté à se rappeler des parties importantes de l'expérience stressante",
          "Avoir des croyances négatives fortes sur soi-même, les autres ou le monde",
          "Se blâmer soi-même ou quelqu'un d'autre pour l'expérience stressante ou ses conséquences",
          "Éprouver des émotions négatives intenses (peur, horreur, colère, culpabilité ou honte)",
          "Perte d'intérêt pour des activités que vous aimiez auparavant",
          "Se sentir distant(e) ou coupé(e) des autres",
          "Difficulté à ressentir des émotions positives (joie, affection)",
          "Comportement irritable, accès de colère ou agressivité",
          "Prendre trop de risques ou faire des choses susceptibles de vous nuire",
          "Être en état d'hypervigilance ou constamment sur ses gardes",
          "Sursauter facilement ou se sentir sur les nerfs",
          "Avoir des difficultés à se concentrer",
          "Difficultés d'endormissement ou de maintien du sommeil"
        ]
      }
    },

    gds15: {
      reverseIdx: [0, 4, 6, 10, 12], // 0-based indices for items 1, 5, 7, 11, 13 (No = 1 pt)
      prompt: {
        es: "Elige la mejor respuesta sobre cómo te has sentido durante la última semana:",
        en: "Choose the best answer for how you have felt over the past week:",
        pt: "Escolha a melhor resposta sobre como você se sentiu durante a última semana:",
        fr: "Choisissez la meilleure réponse selon votre ressenti au cours de la dernière semaine :"
      },
      items: {
        es: [
          "¿En general, está satisfecho(a) con su vida?",
          "¿Ha abandonado muchas de sus tareas habituales y aficiones?",
          "¿Siente que su vida está vacía?",
          "¿Se siente con frecuencia aburrido(a)?",
          "¿Se encuentra de buen humor la mayor parte del tiempo?",
          "¿Teme que algo malo pueda ocurrirle?",
          "¿Se siente feliz la mayor parte del tiempo?",
          "¿Con frecuencia se siente desamparado(a) o desprotegido(a)?",
          "¿Prefiere quedarse en casa más que salir y hacer cosas nuevas?",
          "¿Cree que tiene más problemas de memoria que la mayoría de la gente?",
          "¿En estos momentos, piensa que es estupendo estar vivo(a)?",
          "¿Actualmente se siente inútil?",
          "¿Se siente lleno(a) de energía?",
          "¿Se siente sin esperanza en este momento?",
          "¿Piensa que la mayoría de la gente está en mejor situación que usted?"
        ],
        en: [
          "Are you basically satisfied with your life?",
          "Have you dropped many of your activities and interests?",
          "Do you feel that your life is empty?",
          "Do you often get bored?",
          "Are you in good spirits most of the time?",
          "Are you afraid that something bad is going to happen to you?",
          "Do you feel happy most of the time?",
          "Do you often feel helpless?",
          "Do you prefer to stay at home, rather than going out and doing new things?",
          "Do you feel you have more problems with memory than most?",
          "Do you think it is wonderful to be alive now?",
          "Do you feel pretty worthless the way you are now?",
          "Do you feel full of energy?",
          "Do you feel that your situation is hopeless?",
          "Do you think that most people are better off than you are?"
        ],
        pt: [
          "Você está basicamente satisfeito(a) com sua vida?",
          "Você deixou muitos de seus interesses e atividades?",
          "Você sente que sua vida está vazia?",
          "Você se aborrece com frequência?",
          "Você se sente de bom humor a maior parte do tempo?",
          "Você tem medo de que algum mal vá lhe acontecer?",
          "Você se sente feliz a maior parte do tempo?",
          "Você sente que sua situação não tem saída ou se sente desamparado(a)?",
          "Você prefere ficar em casa a sair e fazer coisas novas?",
          "Você sente que tem mais problemas de memória do que a maioria?",
          "Você acha maravilhoso estar vivo(a) agora?",
          "Você se sente inútil nas suas condições atuais?",
          "Você se sente cheio(a) de energia?",
          "Você acha que sua situação é sem esperança?",
          "Você sente que a maioria das pessoas está melhor que você?"
        ],
        fr: [
          "Êtes-vous fondamentalement satisfait(e) de votre vie ?",
          "Avez-vous renoncé à un grand nombre de vos activités et centres d'intérêt ?",
          "Avez-vous le sentiment que votre vie est vide ?",
          "Vous ennuyez-vous souvent ?",
          "Êtes-vous de bonne humeur la plupart du temps ?",
          "Craignez-vous qu'un malheur ne vous arrive ?",
          "Vous sentez-vous heureux(se) la plupart du temps ?",
          "Vous sentez-vous souvent démuni(e) ou impuissant(e) ?",
          "Préférez-vous rester chez vous plutôt que de sortir et faire des choses nouvelles ?",
          "Avez-vous l'impression d'avoir plus de problèmes de mémoire que la plupart des gens ?",
          "Pensez-vous qu'il est merveilleux de vivre à notre époque ?",
          "Vous sentez-vous inutile dans votre état actuel ?",
          "Vous sentez-vous plein(e) d'énergie ?",
          "Pensez-vous que votre situation est désespérée ?",
          "Pensez-vous que la plupart des gens sont mieux lotis que vous ?"
        ]
      }
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function scoreDass21(answers) {
    var dIdx = [2, 4, 9, 12, 15, 16, 20];
    var aIdx = [1, 3, 6, 8, 14, 18, 19];
    var sIdx = [0, 5, 7, 10, 11, 13, 17];
    var sum = function (arr) { return arr.reduce(function (acc, i) { return acc + (Number(answers[i]) || 0); }, 0) * 2; };
    var d = sum(dIdx), a = sum(aIdx), s = sum(sIdx);
    var lvl = function (v, cuts) { return v <= cuts[0] ? 0 : v <= cuts[1] ? 1 : v <= cuts[2] ? 2 : v <= cuts[3] ? 3 : 4; };
    return {
      d: d, a: a, s: s,
      dLvl: lvl(d, [9, 13, 20, 27]),
      aLvl: lvl(a, [7, 9, 14, 19]),
      sLvl: lvl(s, [14, 18, 25, 33]),
      severe: d >= 21 || a >= 15 || s >= 26
    };
  }

  function scorePcl5(answers) {
    var sumRange = function (a, b) {
      var s = 0, ge2 = 0;
      for (var i = a; i <= b; i++) {
        var v = Number(answers[i]) || 0;
        s += v;
        if (v >= 2) ge2++;
      }
      return { sum: s, ge2: ge2 };
    };
    var B = sumRange(0, 4), C = sumRange(5, 6), D = sumRange(7, 13), E = sumRange(14, 19);
    var total = B.sum + C.sum + D.sum + E.sum;
    var dsmMet = B.ge2 >= 1 && C.ge2 >= 1 && D.ge2 >= 2 && E.ge2 >= 2;
    return { total: total, B: B, C: C, D: D, E: E, dsmMet: dsmMet, positive: total >= 33 || dsmMet, borderline: total >= 31 && total < 33 && !dsmMet, severe: total >= 45 };
  }

  function scoreGds15(answers) {
    var rev = SCALES.gds15.reverseIdx;
    var total = 0;
    for (var i = 0; i < 15; i++) {
      var isYes = answers[i] === 1;
      if (rev.indexOf(i) !== -1) {
        if (!isYes) total++;
      } else {
        if (isYes) total++;
      }
    }
    var lvl = total <= 4 ? 0 : total <= 8 ? 1 : total <= 11 ? 2 : 3;
    return { total: total, lvl: lvl, severe: total >= 9 };
  }

  function mount(rootId, scaleId, lang) {
    var root = document.getElementById(rootId);
    // DASS-21: solo PDF. Sus autores piden no ofrecerlo en webs abiertas ni mostrar el puntaje a quien responde.
    if (!root || !SCALES[scaleId] || scaleId === "dass21") return;
    var T = UI[lang] || UI.es;
    var S = SCALES[scaleId];
    var items = S.items[lang] || S.items.es;
    var opts = scaleId === "gds15" ? [T.no, T.yes] : (S.opts[lang] || S.opts.es);
    var draftKey = "scale:" + scaleId + ":" + lang;
    var answers = new Array(items.length).fill(null);
    var saved = global.BivecOoxmlKit && global.BivecOoxmlKit.loadDraft ? global.BivecOoxmlKit.loadDraft(draftKey) : null;
    if (Array.isArray(saved) && saved.length === items.length) {
      for (var si = 0; si < items.length; si++) {
        var sv = saved[si];
        if (typeof sv === "number" && sv >= 0 && sv < opts.length) answers[si] = sv;
      }
    }

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges no-print">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-panel no-print">' +
          '<div class="bev-row" style="justify-content:space-between;margin-bottom:0.5rem;">' +
            '<p style="margin:0;font-weight:600;">' + esc(S.prompt[lang] || S.prompt.es) + '</p>' +
            '<span id="csProg" class="bev-badge">' + esc(T.progress.replace("{a}", 0).replace("{n}", items.length)) + '</span>' +
          '</div>' +
          '<div class="bev-prog-bar" aria-hidden="true"><div class="bev-prog-fill" id="csProgFill"></div></div>' +
          '<div class="bev-q-list" id="csList">' +
            items.map(function (txt, idx) {
              return '<div class="bev-q-card" data-qi="' + idx + '">' +
                '<p class="bev-q-txt">' + (idx + 1) + '. ' + esc(txt) + '</p>' +
                '<div class="bev-q-opts" role="group" aria-label="Item ' + (idx + 1) + '">' +
                  opts.map(function (ol, val) {
                    var on = answers[idx] === val;
                    return '<button type="button" class="bev-opt-btn" data-q="' + idx + '" data-v="' + val + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(ol) + '</button>';
                  }).join("") +
                '</div>' +
              '</div>';
            }).join("") +
          '</div>' +
          '<div id="csErr" aria-live="polite"></div>' +
          '<div class="bev-row bev-row--stack-sm" style="margin-top:0.85rem;">' +
            '<button type="button" class="bev-btn bev-btn--primary" id="csScoreBtn">' + esc(T.scoreBtn) + '</button>' +
            '<button type="button" class="bev-btn" id="csResetBtn">' + esc(T.resetBtn) + '</button>' +
          '</div>' +
        '</div>' +
        '<div id="csResult" hidden></div>' +
      '</div>';

    var progEl = root.querySelector("#csProg");
    var progFill = root.querySelector("#csProgFill");
    var errEl = root.querySelector("#csErr");
    var resEl = root.querySelector("#csResult");

    function updateProg(persist) {
      var done = answers.filter(function (v) { return v !== null; }).length;
      progEl.textContent = T.progress.replace("{a}", done).replace("{n}", items.length);
      if (progFill) progFill.style.width = Math.round((done / Math.max(1, items.length)) * 100) + "%";
      if (persist && global.BivecOoxmlKit && global.BivecOoxmlKit.saveDraft) {
        global.BivecOoxmlKit.saveDraft(draftKey, answers);
      }
    }
    updateProg(false);

    root.querySelector("#csList").addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".bev-opt-btn");
      if (!btn) return;
      var qi = parseInt(btn.getAttribute("data-q"), 10);
      var val = parseInt(btn.getAttribute("data-v"), 10);
      answers[qi] = val;
      var card = btn.closest(".bev-q-card");
      card.classList.remove("is-missing");
      card.querySelectorAll(".bev-opt-btn").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      updateProg(true);
    });

    function crisisHtml() {
      return '<div class="bev-notice bev-notice--err" role="alert">' +
        '<strong>' + esc(T.crisisTitle) + '</strong><br/>' + esc(T.crisisBody) +
        '<div class="bev-row" style="margin-top:0.55rem;">' +
          T.crisisLinks.map(function (l) {
            return '<a class="bev-btn bev-btn--danger" href="' + esc(l.href) + '">' + esc(l.label) + '</a>';
          }).join("") +
        '</div></div>';
    }

    root.querySelector("#csScoreBtn").addEventListener("click", function () {
      var missing = [];
      for (var i = 0; i < answers.length; i++) {
        var card = root.querySelector('[data-qi="' + i + '"]');
        if (answers[i] === null) {
          missing.push(i);
          if (card) card.classList.add("is-missing");
        } else if (card) {
          card.classList.remove("is-missing");
        }
      }
      if (missing.length) {
        errEl.innerHTML = '<div class="bev-notice bev-notice--err">' + esc(T.missingMsg.replace("{m}", missing.length)) + '</div>';
        var first = root.querySelector('[data-qi="' + missing[0] + '"]');
        if (first && first.scrollIntoView) first.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      errEl.innerHTML = "";
      var docRows = [];
      var bodyHtml = "";
      var severe = false;

      if (scaleId === "dass21") {
        var r = scoreDass21(answers);
        severe = r.severe;
        var sl = S.subLabels[lang] || S.subLabels.es;
        var blocks = [
          { lbl: sl.d, val: r.d, max: 42, lvl: r.dLvl },
          { lbl: sl.a, val: r.a, max: 42, lvl: r.aLvl },
          { lbl: sl.s, val: r.s, max: 42, lvl: r.sLvl }
        ];
        bodyHtml = '<div class="bev-grid-3">' + blocks.map(function (b) {
          var cls = b.lvl >= 3 ? " bev-bar-fill--err" : b.lvl >= 2 ? " bev-bar-fill--warn" : "";
          docRows.push([b.lbl, b.val + " / 42", T.levels[b.lvl]]);
          return '<div class="bev-kpi">' +
            '<span class="bev-kpi-lbl">' + esc(b.lbl) + '</span>' +
            '<span class="bev-kpi-val">' + b.val + ' <small style="font-size:0.8rem;font-weight:600;">/ 42 · ' + esc(T.levels[b.lvl]) + '</small></span>' +
            '<div class="bev-bar-track"><div class="bev-bar-fill' + cls + '" style="width:' + Math.min(100, Math.round((b.val / 42) * 100)) + '%;"></div></div>' +
          '</div>';
        }).join("") + '</div>';
      } else if (scaleId === "pcl5") {
        var p = scorePcl5(answers);
        severe = p.severe;
        var cl = S.clusterLabels[lang] || S.clusterLabels.es;
        var msg = p.positive ? T.pclPositive : p.borderline ? T.pclBorderline : T.pclBelow;
        var kind = p.positive ? "err" : p.borderline ? "warn" : "ok";
        docRows.push(["PCL-5 Total", p.total + " / 80", p.positive ? T.pclPosShort : T.pclBelowShort]);
        docRows.push([cl[0], p.B.sum + " / 20", T.pclGe2Lbl + p.B.ge2]);
        docRows.push([cl[1], p.C.sum + " / 8", T.pclGe2Lbl + p.C.ge2]);
        docRows.push([cl[2], p.D.sum + " / 28", T.pclGe2Lbl + p.D.ge2]);
        docRows.push([cl[3], p.E.sum + " / 24", T.pclGe2Lbl + p.E.ge2]);
        bodyHtml =
          '<div class="bev-kpis">' +
            '<div class="bev-kpi"><span class="bev-kpi-lbl">PCL-5 Total (0–80)</span><span class="bev-kpi-val">' + p.total + ' / 80</span></div>' +
            '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(cl[0]) + '</span><span class="bev-kpi-val">' + p.B.sum + ' / 20</span></div>' +
            '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(cl[1]) + '</span><span class="bev-kpi-val">' + p.C.sum + ' / 8</span></div>' +
            '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(cl[2]) + '</span><span class="bev-kpi-val">' + p.D.sum + ' / 28</span></div>' +
            '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(cl[3]) + '</span><span class="bev-kpi-val">' + p.E.sum + ' / 24</span></div>' +
          '</div>' +
          '<div class="bev-notice bev-notice--' + kind + '">' + esc(msg) + '</div>';
      } else {
        var g = scoreGds15(answers);
        severe = g.severe;
        var cls2 = g.lvl >= 2 ? " bev-bar-fill--err" : g.lvl >= 1 ? " bev-bar-fill--warn" : "";
        docRows.push(["GDS-15 Total", g.total + " / 15", T.levels[g.lvl]]);
        bodyHtml =
          '<div class="bev-kpi">' +
            '<span class="bev-kpi-lbl">GDS-15 Total (0–15)</span>' +
            '<span class="bev-kpi-val">' + g.total + ' / 15 · ' + esc(T.levels[g.lvl]) + '</span>' +
            '<div class="bev-bar-track"><div class="bev-bar-fill' + cls2 + '" style="width:' + Math.round((g.total / 15) * 100) + '%;"></div></div>' +
          '</div>';
      }

      var scaleLabel = scaleId === "dass21" ? "DASS-21" : scaleId === "pcl5" ? "PCL-5" : "GDS-15";
      var summaryText = scaleLabel + " — BIVEC Open Lab\n" + docRows.map(function (rw) { return rw.join(": "); }).join("\n") + "\n" + T.disclaimer;
      var cNextMap = {
        es: [
          ["Índice de Bienestar OMS (WHO-5)", "/indice-bienestar-who-5/"],
          ["Test PHQ-9 y GAD-7", "/test-phq-gad-es/"],
          ["Informes clínicos con tu logo ($29 / $149)", "/instituciones/#planes"]
        ],
        en: [
          ["WHO-5 Well-Being Index", "/en/who-5-well-being-index/"],
          ["PHQ-9 & GAD-7 Screening", "/en/phq-9-gad-7-test/"],
          ["Branded Word clinical reports ($29 / $149)", "/en/plans/#planes"]
        ],
        pt: [
          ["Índice de Bem-Estar OMS (WHO-5)", "/pt/indice-bem-estar-who-5/"],
          ["Teste PHQ-9 e GAD-7", "/pt/phq-gad/"],
          ["Relatórios clínicos com seu logo ($29 / $149)", "/pt/planos/#planes"]
        ],
        fr: [
          ["Indice de Bien-Être OMS (WHO-5)", "/fr/indice-bien-etre-who-5/"],
          ["Test PHQ-9 & GAD-7", "/fr/test-phq-9-gad-7/"],
          ["Rapports cliniques avec votre logo (29 $ / 149 $)", "/fr/tarifs/#planes"]
        ]
      };
      var cNextHtml = '<div class="bev-next-box" style="margin-top:1rem;padding:.85rem 1rem;border-radius:10px;border:1px solid var(--bev-border,#cbd5e1);background:var(--bev-bg-soft,#f8fafc);display:flex;flex-wrap:wrap;gap:.5rem;">'
        + (cNextMap[lang] || cNextMap.es).map(function (it) { return '<a class="bev-btn" style="font-size:.82rem;padding:.42rem .75rem;" href="' + it[1] + '">' + esc(it[0]) + ' →</a>'; }).join("")
        + '</div>';

      resEl.innerHTML += cNextHtml;
      resEl.hidden = false;
      resEl.innerHTML =
        '<div class="bev-panel">' +
          '<h2 style="margin:0 0 0.75rem;font-size:1.125rem;">' + esc(scaleLabel) + '</h2>' +
          bodyHtml +
          (severe ? crisisHtml() : '') +
          '<p style="margin:0.85rem 0;font-size:0.8125rem;color:var(--bev-muted);">' + esc(T.disclaimer) + '</p>' +
          '<div class="bev-row bev-row--stack-sm no-print">' +
            '<button type="button" class="bev-btn bev-btn--primary" id="csPrintBtn">' + esc(T.printBtn) + '</button>' +
            '<button type="button" class="bev-btn" id="csDocxBtn">' + esc(T.docxBtn) + '</button>' +
            '<button type="button" class="bev-btn" id="csCopyBtn">' + esc(T.copySummary) + '</button>' +
          '</div>' +
        '</div>';

      resEl.querySelector("#csPrintBtn").addEventListener("click", function () { window.print(); });
      var copyBtn = resEl.querySelector("#csCopyBtn");
      copyBtn.addEventListener("click", function () {
        if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
          global.BivecOoxmlKit.copyTextWithFeedback(copyBtn, summaryText, T.copied, T.copySummary);
        }
      });
      resEl.querySelector("#csDocxBtn").addEventListener("click", function () {
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: scaleLabel + " — BIVEC Open Lab" },
            { type: "table", headers: T.docCols, rows: docRows },
            { type: "note", text: T.disclaimer + " (somosbivec.com)" }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_" + scaleLabel + "_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
      resEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    root.querySelector("#csResetBtn").addEventListener("click", function () {
      answers = new Array(items.length).fill(null);
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.clearDraft) global.BivecOoxmlKit.clearDraft(draftKey);
      root.querySelectorAll(".bev-opt-btn").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      root.querySelectorAll(".bev-q-card").forEach(function (c) { c.classList.remove("is-missing"); });
      errEl.innerHTML = "";
      resEl.hidden = true;
      resEl.innerHTML = "";
      updateProg(false);
    });
  }

  global.BivecClinicalScales = { mount: mount, scoreDass21: scoreDass21, scorePcl5: scorePcl5, scoreGds15: scoreGds15 };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecClinicalScales;
})(typeof window !== "undefined" ? window : globalThis);

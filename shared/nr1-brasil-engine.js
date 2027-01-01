/* BIVEC Open Lab — Motor NR-1 Riscos Psicossociais Brasil (HSE-IT OGL v3.0 + GRO/PGR 5x5 + AEP NR-17 + ISO 45003)
 * 100% Client-Side (Zero-PII / LGPD-by-Architecture).
 * Contains public sector information published by the UK Health and Safety Executive (HSE)
 * and licensed under the Open Government Licence v3.0 (https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
 * Tradução própria em português do Brasil elaborada diretamente do original em inglês (UK HSE OGL v3.0).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BivecNr1Brasil = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0-v485";

  var FREQ_LABELS = [
    { v: 1, label: "Nunca" },
    { v: 2, label: "Raramente" },
    { v: 3, label: "Às vezes" },
    { v: 4, label: "Frequentemente" },
    { v: 5, label: "Sempre" }
  ];

  var AGREE_LABELS = [
    { v: 1, label: "Discordo totalmente" },
    { v: 2, label: "Discordo" },
    { v: 3, label: "Neutro" },
    { v: 4, label: "Concordo" },
    { v: 5, label: "Concordo totalmente" }
  ];

  // Exact 35 items partitioned across 7 dimensions (8+6+5+4+4+5+3 = 35).
  // Exact 12 reverse-scored items: {3, 5, 6, 9, 12, 14, 16, 18, 20, 21, 22, 34}.
  // Scale boundary: items 1..23 Frequency; items 24..35 Agreement.
  var ITEMS = [
    { n: 1,  dim: "cargo",           rev: false, scale: "freq",  text: "Tenho clareza sobre o que se espera de mim no trabalho." },
    { n: 2,  dim: "controle",        rev: false, scale: "freq",  text: "Posso decidir quando fazer uma pausa." },
    { n: 3,  dim: "demandas",        rev: true,  scale: "freq",  text: "Diferentes áreas ou pessoas no trabalho me fazem exigências difíceis de conciliar." },
    { n: 4,  dim: "cargo",           rev: false, scale: "freq",  text: "Sei como proceder para realizar meu trabalho." },
    { n: 5,  dim: "relacionamentos", rev: true,  scale: "freq",  sentinel: "harassment", text: "Sofro assédio pessoal na forma de palavras ou comportamentos rudes ou ofensivos." },
    { n: 6,  dim: "demandas",        rev: true,  scale: "freq",  text: "Tenho prazos inatingíveis." },
    { n: 7,  dim: "apoio_colegas",   rev: false, scale: "freq",  text: "Quando o trabalho fica difícil, meus colegas me ajudam." },
    { n: 8,  dim: "apoio_chefia",    rev: false, scale: "freq",  text: "Recebo retorno (feedback) construtivo e de apoio sobre o trabalho que realizo." },
    { n: 9,  dim: "demandas",        rev: true,  scale: "freq",  text: "Preciso trabalhar em ritmo muito intenso." },
    { n: 10, dim: "controle",        rev: false, scale: "freq",  text: "Tenho autonomia para influenciar o meu próprio ritmo de trabalho." },
    { n: 11, dim: "cargo",           rev: false, scale: "freq",  text: "Tenho clareza sobre quais são minhas atribuições e responsabilidades." },
    { n: 12, dim: "demandas",        rev: true,  scale: "freq",  text: "Preciso deixar tarefas de lado porque tenho trabalho demais para fazer." },
    { n: 13, dim: "cargo",           rev: false, scale: "freq",  text: "Tenho clareza sobre as metas e objetivos da minha área ou setor." },
    { n: 14, dim: "relacionamentos", rev: true,  scale: "freq",  text: "Há atritos, hostilidade ou raiva entre colegas de trabalho." },
    { n: 15, dim: "controle",        rev: false, scale: "freq",  text: "Tenho liberdade para escolher como executo meu trabalho." },
    { n: 16, dim: "demandas",        rev: true,  scale: "freq",  text: "Não consigo fazer pausas suficientes durante o trabalho." },
    { n: 17, dim: "cargo",           rev: false, scale: "freq",  text: "Compreendo como o meu trabalho contribui para os objetivos gerais da organização." },
    { n: 18, dim: "demandas",        rev: true,  scale: "freq",  text: "Sofro pressão para trabalhar por longas jornadas." },
    { n: 19, dim: "controle",        rev: false, scale: "freq",  text: "Tenho liberdade para decidir o que fazer no meu trabalho." },
    { n: 20, dim: "demandas",        rev: true,  scale: "freq",  text: "Preciso trabalhar com muita rapidez." },
    { n: 21, dim: "relacionamentos", rev: true,  scale: "freq",  sentinel: "bullying", text: "Sofro intimidação, humilhação ou assédio moral no trabalho." },
    { n: 22, dim: "demandas",        rev: true,  scale: "freq",  text: "Enfrento pressões de tempo irreais." },
    { n: 23, dim: "apoio_chefia",    rev: false, scale: "freq",  text: "Posso contar com minha chefia direta para me ajudar a resolver problemas no trabalho." },
    { n: 24, dim: "apoio_colegas",   rev: false, scale: "agree", text: "Recebo a ajuda e o apoio de que preciso dos meus colegas." },
    { n: 25, dim: "controle",        rev: false, scale: "agree", text: "Tenho voz ativa sobre a maneira como realizo meu trabalho." },
    { n: 26, dim: "mudancas",        rev: false, scale: "agree", text: "Tenho oportunidades suficientes para questionar os gestores sobre mudanças no trabalho." },
    { n: 27, dim: "apoio_colegas",   rev: false, scale: "agree", text: "Recebo dos meus colegas o respeito que mereço no trabalho." },
    { n: 28, dim: "mudancas",        rev: false, scale: "agree", text: "A equipe é sempre consultada sobre mudanças no trabalho." },
    { n: 29, dim: "apoio_chefia",    rev: false, scale: "agree", text: "Posso conversar com minha chefia direta sobre algo no trabalho que me incomodou ou chateou." },
    { n: 30, dim: "controle",        rev: false, scale: "agree", text: "Meu horário de trabalho pode ser flexível." },
    { n: 31, dim: "apoio_colegas",   rev: false, scale: "agree", text: "Meus colegas estão dispostos a ouvir meus problemas relacionados ao trabalho." },
    { n: 32, dim: "mudancas",        rev: false, scale: "agree", text: "Quando ocorrem mudanças no trabalho, fica claro para mim como elas funcionarão na prática." },
    { n: 33, dim: "apoio_chefia",    rev: false, scale: "agree", text: "Recebo apoio ao lidar com situações emocionalmente exigentes no trabalho." },
    { n: 34, dim: "relacionamentos", rev: true,  scale: "agree", text: "Os relacionamentos no trabalho são tensos." },
    { n: 35, dim: "apoio_chefia",    rev: false, scale: "agree", text: "Minha chefia direta me incentiva no trabalho." }
  ];

  // Official UK HSE Management Standards Organisational Data Set (136 UK organizations, Manual v1.4+/2018)
  var DIMENSIONS = [
    {
      id: "demandas",
      name: "Demandas",
      enName: "Demands",
      items: [3, 6, 9, 12, 16, 18, 20, 22],
      p20: 2.93, p50: 3.10, p80: 3.29,
      baseSeverity: 4,
      mteFactor: "Excesso de demandas no trabalho (sobrecarga, ritmo, pausas e jornadas)",
      agravos: "Transtornos mentais (burnout CID-11 QD85, ansiedade F41, depressão F32), DORT e agravos cardiovasculares",
      iso45003: "6.1.2.1 Tabela 1 (Demandas, Carga e Ritmo, Horas de trabalho); 8.1.2.2",
      plan5w2h: {
        what: "Redimensionar carga de trabalho, instituir rito semanal de priorização (capacidade vs. fila) e garantir pausas de recuperação e desconexão digital",
        why: "Eliminar sobrecarga quantitativa, prazos inatingíveis e exigências conflitantes (NR-1 1.5.3.2.1; NR-17; ISO 45003 8.1.2.2)",
        who: "Gestores de área, Diretoria de Operações, SESMT/Ergonomista e acompanhamento CIPA",
        when: "30 dias (mapeamento de capacidade) · 60 dias (pausas e fila única) · 90 dias (revisão de dimensionamento)",
        how: "Mapear horas reais vs. capacidade instalada; criar canal único de priorização; implantar pausas regulares (NR-17) e limite formal de horas extras/mensagens fora do expediente",
        howMuch: "Horas gerenciais + gestão de fluxo/capacidade (baixo custo) + eventual reforço de equipe ou automação",
        kpi: "Queda >= 25% nas horas extras; adesão >= 90% às pausas; média Demandas rumo a >= 3,29 (P80 UK HSE) em 6–12 meses"
      }
    },
    {
      id: "controle",
      name: "Controle (Autonomia)",
      enName: "Control",
      items: [2, 10, 15, 19, 25, 30],
      p20: 3.22, p50: 3.47, p80: 3.72,
      baseSeverity: 3,
      mteFactor: "Baixo controle no trabalho / Falta de autonomia sobre ritmo, método e pausas",
      agravos: "Transtornos mentais (estresse ocupacional, Job Strain com sobrecarga) e DORT",
      iso45003: "6.1.2.1 Tabela 1 (Autonomia/controle); 5.4 (Participação); 8.1.2.2",
      plan5w2h: {
        what: "Ampliar autonomia operacional sobre sequenciamento de tarefas, pausas e flexibilidade pactuada de jornada",
        why: "Reduzir microgerenciamento e risco de alta exigência (Job Strain — Karasek) na organização do trabalho (NR-17; ISO 45003 5.4 e 8.1.2.2)",
        who: "Gestores diretos, RH/Relações Trabalhistas, Engenharia de Processos e representantes dos trabalhadores",
        when: "30 dias (oficinas participativas) · 60–90 dias (piloto de autonomia/flexibilidade) · 180 dias (reavaliação)",
        how: "Migrar de controle rígido de microetapas para gestão por entregas pactuadas; flexibilizar janelas de pausas e horário quando viável; envolver a equipe na melhoria de métodos",
        howMuch: "Baixo custo direto (revisão de procedimentos internos, banco de horas e capacitação de lideranças)",
        kpi: "Redução de respostas desfavoráveis em Q2/Q10/Q15/Q19/Q25/Q30; média Controle rumo a >= 3,72 (P80)"
      }
    },
    {
      id: "apoio_chefia",
      name: "Apoio da Chefia",
      enName: "Managers' Support",
      items: [8, 23, 29, 33, 35],
      p20: 3.27, p50: 3.46, p80: 3.65,
      baseSeverity: 3,
      mteFactor: "Falta de suporte e apoio técnico/emocional da liderança imediata",
      agravos: "Transtornos mentais (esgotamento emocional, ansiedade e efeito Iso-Strain)",
      iso45003: "6.1.2.1 Tabela 2 (Liderança, Supervisão e Apoio); 5.1; 7.2; 8.1.2.3",
      plan5w2h: {
        what: "Instituir ritos periódicos 1:1 com feedback construtivo, capacitar lideranças em prevenção psicossocial e revisar amplitude de controle gerencial",
        why: "Fortalecer o principal fator protetor contra estresse crônico e demandas emocionais no trabalho (ISO 45003 5.1, 7.2 e 8.1.2.3)",
        who: "RH/Desenvolvimento Organizacional, Alta Direção, Gestores de linha e SESMT",
        when: "45 dias (capacitação de líderes) · 60 dias (calendário de 1:1) · 120–180 dias (verificação de eficácia)",
        how: "Treinar lideranças em escuta ativa, feedback objetivo, manejo de situações emocionalmente exigentes e identificação precoce de sobrecarga; equilibrar número de liderados por gestor",
        howMuch: "Programa de capacitação gerencial (interno ou consultoria) e horas protegidas na agenda dos líderes",
        kpi: ">= 85% dos líderes capacitados; realização de 1:1 >= 80%; média Apoio da Chefia rumo a >= 3,65 (P80)"
      }
    },
    {
      id: "apoio_colegas",
      name: "Apoio dos Colegas",
      enName: "Peer Support",
      items: [7, 24, 27, 31],
      p20: 3.62, p50: 3.78, p80: 3.88,
      baseSeverity: 3,
      mteFactor: "Falta de suporte entre pares e trabalho em condições de difícil comunicação",
      agravos: "Transtornos mentais (isolamento laboral, fadiga emocional e queda de coesão)",
      iso45003: "6.1.2.1 Tabela 2 (Apoio, Cortesia e Respeito, Cultura de grupo); 8.1.2.3",
      plan5w2h: {
        what: "Implantar ritos colaborativos de desbloqueio, metas coletivas equilibradas e programa de acolhimento (mentoria/padrinho) entre pares",
        why: "Estimular cooperação horizontal, respeito mútuo e comunicação eficaz, mitigando isolamento em equipes presenciais ou remotas (ISO 45003 8.1.2.3)",
        who: "Gestores de equipe, RH e representantes da CIPA",
        when: "30 dias (ritos de alinhamento) · 60 dias (revisão de metas hipercompetitivas) · 90 dias (mentoria/integração)",
        how: "Substituir rankings individuais predatórios por metas compartilhadas; instituir reuniões curtas de apoio técnico; criar regras claras de comunicação e integração de novos membros",
        howMuch: "Baixo custo (redesenho de metas, ritos operacionais e guias de convivência)",
        kpi: "Redução de respostas desfavoráveis em Q7/Q24/Q27/Q31; média Apoio dos Colegas rumo a >= 3,88 (P80)"
      }
    },
    {
      id: "relacionamentos",
      name: "Relacionamentos",
      enName: "Relationships",
      items: [5, 14, 21, 34],
      p20: 3.61, p50: 3.84, p80: 4.03,
      baseSeverity: 4,
      mteFactor: "Assédio de qualquer natureza (moral/pessoal) e maus relacionamentos no trabalho",
      agravos: "Transtornos mentais graves (ansiedade F41, depressão F32, reação ao estresse grave/TEPT F43) e passivo Lei 14.457/2022",
      iso45003: "6.1.2.1 Tabela 2 (Relações interpessoais, Assédio/bullying); 5.1 e–f; 5.2.2 d; 8.1.2.3; 10.2",
      plan5w2h: {
        what: "Publicar Política de Tolerância Zero ao Assédio, fortalecer canal confidencial com garantia de não retaliação, mediação de conflitos e capacitação anual CIPA+A",
        why: "Prevenir e erradicar assédio moral, intimidação e hostilidade entre colegas, cumprindo NR-1, Lei 14.457/2022 (NR-5) e ISO 45003 5.1/8.1.2.3/10.2",
        who: "Alta Direção, Jurídico/Compliance, RH, CIPA+A e SESMT",
        when: "< 72h (se Sentinela Q21/Q5 disparar: reforço imediato do canal e apuração) · 30 dias (política e fluxos) · Contínuo/Anual (CIPA+A)",
        how: "Assegurar canal anônimo independente com SLA de apuração imparcial e vedação expressa a retaliação; mediar conflitos crônicos; capacitar 100% da equipe e gestores (NR-5 1.4.1.1)",
        howMuch: "Canal de denúncias independente, capacitação anual obrigatória e mediação especializada",
        kpi: "Zero relatos recorrentes em Q21 (assédio moral); 100% das denúncias tratadas no SLA; média Relacionamentos rumo a >= 4,03 (P80)"
      }
    },
    {
      id: "cargo",
      name: "Cargo (Clareza de Papel)",
      enName: "Role",
      items: [1, 4, 11, 13, 17],
      p20: 4.03, p50: 4.18, p80: 4.31,
      baseSeverity: 3,
      mteFactor: "Baixa clareza de papel/função e ambiguidade de atribuições ou metas",
      agravos: "Transtornos mentais (ansiedade ocupacional, conflito de papel e estresse por retrabalho)",
      iso45003: "6.1.2.1 Tabela 1 (Papéis e expectativas); 5.3 (Papéis e responsabilidades); 8.1.2.2",
      plan5w2h: {
        what: "Alinhar trabalho prescrito vs. trabalho real (NR-17), definir matriz RACI nas interfaces entre setores e desdobrar metas claras por cargo",
        why: "Eliminar ambiguidade e conflito de papéis (Q1, Q4, Q11, Q13, Q17), reduzindo retrabalho e ansiedade ocupacional (ISO 45003 5.3 e 8.1.2.2)",
        who: "Gestores de área, RH (Cargos e Salários), Processos/Qualidade e trabalhadores envolvidos",
        when: "45 dias (revisão participativa de escopos/RACI) · 90 dias (desdobramento de metas e onboarding padronizado)",
        how: "Revisar descrições de função com quem executa o trabalho real; formalizar fronteiras de responsabilidade entre áreas (RACI); atualizar POPs e conectar metas individuais ao objetivo da empresa",
        howMuch: "Baixo custo (horas internas de documentação, revisão de processos e comunicação)",
        kpi: "100% das funções do GHE com escopo/RACI revisados; média Cargo rumo a >= 4,31 (P80)"
      }
    },
    {
      id: "mudancas",
      name: "Mudanças",
      enName: "Change",
      items: [26, 28, 32],
      p20: 2.79, p50: 3.04, p80: 3.24,
      baseSeverity: 3,
      mteFactor: "Má gestão de mudanças organizacionais e comunicação insuficiente nas transições",
      agravos: "Transtornos mentais (insegurança crônica, estresse adaptativo) e DORT",
      iso45003: "6.1.2.1 Tabela 1 (Gestão de mudanças); 5.4; 7.4 (Comunicação); 8.1.3",
      plan5w2h: {
        what: "Instituir Protocolo de Gestão de Mudanças com consulta prévia aos trabalhadores, comunicação prática de impactos e reavaliação do PGR após mudanças relevantes",
        why: "Reduzir incerteza e desgaste em reestruturações, trocas de sistemas ou turnos, cumprindo NR-1 1.5.4.4.6 b e ISO 45003 8.1.3",
        who: "Alta Direção, Comunicação Interna, RH, Gestores de Projeto, SESMT e CIPA",
        when: "45 dias (aprovação do protocolo) · Antes de cada mudança relevante (consulta prévia) · 30–60 dias pós-mudança (reavaliação PGR)",
        how: "Exigir avaliação prévia de impacto psicossocial em projetos de mudança; realizar sessões abertas de perguntas com lideranças; detalhar na prática como o trabalho mudará e oferecer treinamento assistido",
        howMuch: "Baixo/médio custo (governança de projetos, comunicação interna e horas de treinamento)",
        kpi: "100% das mudanças relevantes com consulta prévia e revisão do PGR; média Mudanças rumo a >= 3,24 (P80)"
      }
    }
  ];

  // 5 additional factors from MTE Guide (2025, p. 7) not directly measured by HSE-IT's 35 items
  var MTE_EXTRA_FACTORS = [
    {
      id: "mte_recompensas",
      name: "Baixas recompensas e reconhecimento",
      mteRef: "Guia MTE 2025 (p. 7, fator #4)",
      iso45003: "6.1.2.1 Tabela 2 (Reconhecimento e recompensa; Desenvolvimento de carreira)",
      agravos: "Transtorno mental (desequilíbrio esforço-recompensa, desmotivação e burnout)",
      defaultSeverity: 3,
      action: "Revisar critérios transparentes de reconhecimento, planos de carreira e equidade de premiações entre áreas."
    },
    {
      id: "mte_justica",
      name: "Baixa justiça organizacional",
      mteRef: "Guia MTE 2025 (p. 7, fator #7)",
      iso45003: "6.1.2.1 Tabela 2 (Justiça organizacional; Cultura organizacional)",
      agravos: "Transtorno mental (estresse crônico, percepção de arbitrariedade e absenteísmo)",
      defaultSeverity: 3,
      action: "Padronizar critérios objetivos para promoções, escalas, avaliações de desempenho e medidas disciplinares com direito de revisão."
    },
    {
      id: "mte_violencia",
      name: "Eventos violentos ou traumáticos (externos ou internos)",
      mteRef: "Guia MTE 2025 (p. 7, fator #8)",
      iso45003: "6.1.2.1 Tabela 3 (Ambiente de trabalho — violência de terceiros/clientes e incidentes críticos)",
      agravos: "Transtorno mental grave (TEPT F43.1, reação aguda ao estresse F43.0) e lesões físicas",
      defaultSeverity: 5,
      action: "Implantar protocolo de segurança contra violência de terceiros/assaltos, botão de emergência, suporte psicológico pós-incidente e registro de CAT quando cabível."
    },
    {
      id: "mte_subcarga",
      name: "Baixa demanda no trabalho (subcarga / monotonia extrema)",
      mteRef: "Guia MTE 2025 (p. 7, fator #9)",
      iso45003: "6.1.2.1 Tabela 1 (Subutilização de habilidades e monotonia)",
      agravos: "Transtorno mental (estresse por subcarga/boreout, perda de atenção e erro operacional)",
      defaultSeverity: 2,
      action: "Enriquecer tarefas, estruturar rodízio de atividades (NR-17) e alinhar competências reais ao desenho do posto."
    },
    {
      id: "mte_remoto",
      name: "Trabalho remoto e isolado (teletrabalho / trabalho solitário)",
      mteRef: "Guia MTE 2025 (p. 7, fator #13)",
      iso45003: "6.1.2.1 Tabela 1 & 3 (Trabalho remoto/isolado e limites casa-trabalho)",
      agravos: "Transtorno mental, fadiga digital e isolamento social/profissional",
      defaultSeverity: 3,
      action: "Formalizar política de desconexão, ergonomia em teletrabalho (NR-17), ritos síncronos breves de equipe e check-ins de segurança para trabalho solitário."
    }
  ];

  // Official MTE 2025 Guide 13-Factor complete cross-walk for static reference & DOCX
  var MTE_13_FACTORS = [
    { n: 1,  factor: "Assédio de qualquer natureza no trabalho",        source: "HSE-IT (Relacionamentos Q5/Q21 Sentinela)", iso: "6.1.2.1 Tab. 2 / 5.1 / 10.2", agravo: "Transtorno mental" },
    { n: 2,  factor: "Má gestão de mudanças organizacionais",           source: "HSE-IT (Mudanças Q26/Q28/Q32)",              iso: "6.1.2.1 Tab. 1 / 8.1.3",      agravo: "Transtorno mental; DORT" },
    { n: 3,  factor: "Baixa clareza de papel/função",                   source: "HSE-IT (Cargo Q1/Q4/Q11/Q13/Q17)",           iso: "6.1.2.1 Tab. 1 / 5.3",        agravo: "Transtorno mental" },
    { n: 4,  factor: "Baixas recompensas e reconhecimento",             source: "Complemento Qualitativo AEP (BIVEC)",        iso: "6.1.2.1 Tab. 2",              agravo: "Transtorno mental" },
    { n: 5,  factor: "Falta de suporte/apoio no trabalho",              source: "HSE-IT (Chefia + Colegas, 9 itens)",         iso: "6.1.2.1 Tab. 2 / 8.1.2.3",    agravo: "Transtorno mental" },
    { n: 6,  factor: "Baixo controle no trabalho / Falta de autonomia", source: "HSE-IT (Controle, 6 itens)",                 iso: "6.1.2.1 Tab. 1 / 5.4",        agravo: "Transtorno mental; DORT" },
    { n: 7,  factor: "Baixa justiça organizacional",                    source: "Complemento Qualitativo AEP (BIVEC)",        iso: "6.1.2.1 Tab. 2",              agravo: "Transtorno mental" },
    { n: 8,  factor: "Eventos violentos ou traumáticos",                source: "Complemento Qualitativo AEP (BIVEC)",        iso: "6.1.2.1 Tab. 3",              agravo: "Transtorno mental (TEPT)" },
    { n: 9,  factor: "Baixa demanda no trabalho (subcarga)",            source: "Complemento Qualitativo AEP (BIVEC)",        iso: "6.1.2.1 Tab. 1",              agravo: "Transtorno mental" },
    { n: 10, factor: "Excesso de demandas no trabalho (sobrecarga)",    source: "HSE-IT (Demandas, 8 itens)",                 iso: "6.1.2.1 Tab. 1 / 8.1.2.2",    agravo: "Transtorno mental; DORT" },
    { n: 11, factor: "Maus relacionamentos no local de trabalho",       source: "HSE-IT (Relacionamentos Q14/Q34)",           iso: "6.1.2.1 Tab. 2 / 8.1.2.3",    agravo: "Transtorno mental" },
    { n: 12, factor: "Trabalho em condições de difícil comunicação",    source: "HSE-IT (Colegas + Mudanças)",                iso: "6.1.2.1 Tab. 2 / 7.4",        agravo: "Transtorno mental" },
    { n: 13, factor: "Trabalho remoto e isolado",                       source: "Complemento Qualitativo AEP (BIVEC)",        iso: "6.1.2.1 Tab. 1 & 3",          agravo: "Transtorno mental; Fadiga" }
  ];

  var ITEM_BY_NUM = {};
  var DIM_BY_ID = {};
  for (var i = 0; i < ITEMS.length; i++) ITEM_BY_NUM[ITEMS[i].n] = ITEMS[i];
  for (var d = 0; d < DIMENSIONS.length; d++) DIM_BY_ID[DIMENSIONS[d].id] = DIMENSIONS[d];

  function round2(x) {
    return (typeof x === "number" && isFinite(x)) ? Math.round(x * 100) / 100 : null;
  }

  function round1(x) {
    return (typeof x === "number" && isFinite(x)) ? Math.round(x * 10) / 10 : null;
  }

  function fmtPt(x, dec) {
    if (x === null || x === undefined || !isFinite(x)) return "—";
    var d2 = typeof dec === "number" ? dec : 2;
    return Number(x).toFixed(d2).replace(".", ",");
  }

  function scoreItem(itemNum, rawVal) {
    var item = ITEM_BY_NUM[itemNum];
    if (!item) return null;
    var v = Number(rawVal);
    if (!isFinite(v) || v < 1 || v > 5 || Math.floor(v) !== v) return null;
    return item.rev ? (6 - v) : v;
  }

  function classifyHseBand(dimId, mean) {
    var dim = DIM_BY_ID[dimId];
    if (!dim || mean === null || !isFinite(mean)) {
      return { code: "na", label: "Sem dados", short: "—", color: "#64748B", bg: "#F1F5F9", pHSE: 1 };
    }
    if (mean < dim.p20) {
      var severe = (mean < dim.p20 - 0.40) || (mean < 2.50);
      return {
        code: "urgent",
        label: "Ação urgente (< P20)",
        short: "Vermelho (< P20)",
        color: "#DC2626",
        bg: "#FEF2F2",
        pHSE: severe ? 5 : 4
      };
    }
    if (mean < dim.p50) {
      return {
        code: "improvement",
        label: "Necessita melhoria (P20–P50)",
        short: "Amarelo (P20–P50)",
        color: "#B45309",
        bg: "#FFFBEB",
        pHSE: 3
      };
    }
    if (mean < dim.p80) {
      return {
        code: "good_improve",
        label: "Bom, pode melhorar (P50–P80)",
        short: "Azul (P50–P80)",
        color: "#0369A1",
        bg: "#F0F9FF",
        pHSE: 2
      };
    }
    return {
      code: "maintain",
      label: "Muito bom — manter (>= P80)",
      short: "Verde (>= P80)",
      color: "#15803D",
      bg: "#F0FDF4",
      pHSE: 1
    };
  }

  function probFromUnfavPct(pct) {
    if (pct === null || !isFinite(pct)) return 1;
    if (pct >= 50) return 5;
    if (pct >= 35) return 4;
    if (pct >= 20) return 3;
    if (pct >= 10) return 2;
    return 1;
  }

  function classifyRiskMatrix(P, S) {
    var nr = P * S;
    if (nr >= 16) return { nr: nr, code: "critico",  label: "Crítico",  color: "#DC2626", bg: "#FEF2F2", sla: "Intervenção imediata (< 30 dias; < 72h em sentinela de assédio) + reavaliação pós-controle (NR-1 1.5.4.4.6)" };
    if (nr >= 10) return { nr: nr, code: "alto",     label: "Alto",     color: "#EA580C", bg: "#FFF7ED", sla: "Ação corretiva prioritária em 30–90 dias; avaliar AET aprofundada (NR-17 17.3.2); revisão trimestral com CIPA" };
    if (nr >= 5)  return { nr: nr, code: "moderado", label: "Moderado", color: "#B45309", bg: "#FFFBEB", sla: "Plano de ação no PGR em 90–180 dias + grupos focais com trabalhadores para investigar causas raiz" };
    return { nr: nr, code: "baixo", label: "Baixo", color: "#15803D", bg: "#F0FDF4", sla: "Manter controles existentes e monitorar na revisão periódica (NR-1 1.5.4.4.6)" };
  }

  // Approximate interim target per UK HSE Manual Appendix B (interpolate toward P80)
  function computeInterimTarget(dim, mean) {
    if (mean === null || !isFinite(mean)) return null;
    if (mean >= dim.p80) return round2(dim.p80);
    if (mean < dim.p20) return round2(Math.min(dim.p50, dim.p20 + 0.08));
    if (mean < dim.p50) return round2(dim.p50);
    return round2(dim.p80);
  }

  function scoreResponse(answersMap) {
    var scored = {};
    var answeredCount = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      var raw = answersMap ? (answersMap[it.n] !== undefined ? answersMap[it.n] : answersMap["Q" + it.n]) : null;
      var sc = scoreItem(it.n, raw);
      scored[it.n] = sc;
      if (sc !== null) answeredCount++;
    }
    var dims = {};
    for (var d = 0; d < DIMENSIONS.length; d++) {
      var dim = DIMENSIONS[d];
      var sum = 0, cnt = 0, unfav = 0;
      for (var k = 0; k < dim.items.length; k++) {
        var val = scored[dim.items[k]];
        if (val !== null) {
          sum += val;
          cnt++;
          if (val <= 2) unfav++;
        }
      }
      var valid = cnt >= Math.ceil(dim.items.length / 2);
      var mean = valid ? round2(sum / cnt) : null;
      dims[dim.id] = {
        mean: mean,
        answered: cnt,
        totalItems: dim.items.length,
        unfavPct: cnt > 0 ? round1((unfav / cnt) * 100) : null,
        band: classifyHseBand(dim.id, mean)
      };
    }
    return {
      answeredCount: answeredCount,
      complete: answeredCount === 35,
      scored: scored,
      dimensions: dims,
      q21Scored: scored[21],
      q5Scored: scored[5]
    };
  }

  function computeGroupStats(rows, opts) {
    opts = opts || {};
    var n = rows.length;
    var cidFBoost = !!opts.cidFHistory;
    var severityOverrides = opts.severityOverrides || {};
    var dimResults = {};
    var itemStats = {};

    for (var i = 0; i < ITEMS.length; i++) {
      itemStats[ITEMS[i].n] = { n: ITEMS[i].n, dim: ITEMS[i].dim, rev: ITEMS[i].rev, sum: 0, cnt: 0, unfav: 0, le3: 0, eq1: 0 };
    }

    var dimAccum = {};
    for (var d = 0; d < DIMENSIONS.length; d++) {
      dimAccum[DIMENSIONS[d].id] = { sum: 0, cnt: 0, unfav: 0, indRiskCnt: 0, indValidCnt: 0 };
    }

    for (var r = 0; r < n; r++) {
      var sr = scoreResponse(rows[r].answers || rows[r]);
      for (var j = 0; j < ITEMS.length; j++) {
        var num = ITEMS[j].n;
        var sc = sr.scored[num];
        if (sc !== null) {
          var st = itemStats[num];
          st.sum += sc;
          st.cnt++;
          if (sc <= 2) st.unfav++;
          if (sc <= 3) st.le3++;
          if (sc === 1) st.eq1++;
          var da = dimAccum[ITEMS[j].dim];
          da.sum += sc;
          da.cnt++;
          if (sc <= 2) da.unfav++;
        }
      }
      for (var dd = 0; dd < DIMENSIONS.length; dd++) {
        var did = DIMENSIONS[dd].id;
        var dm = sr.dimensions[did].mean;
        if (dm !== null) {
          dimAccum[did].indValidCnt++;
          if (dm < 3.00) dimAccum[did].indRiskCnt++;
        }
      }
    }

    // Sentinels (UK HSE official Q21 bullying rule + Q5 harassment rule)
    var q21 = itemStats[21];
    var q5 = itemStats[5];
    var q21AnyAlert = q21.le3 >= 1; // Always(1), Often(2), or Sometimes(3) after reversal
    var q21SevereAlert = (q21.cnt > 0 && ((q21.unfav / q21.cnt) * 100) >= 10) || q21.eq1 >= 2;
    var q5Alert = q5.cnt > 0 && ((q5.unfav / q5.cnt) * 100) >= 10;

    // First pass: calculate Demandas P so Karasek Job-Strain / Iso-Strain can elevate S on Control/Support
    var rawP = {};
    for (var d1 = 0; d1 < DIMENSIONS.length; d1++) {
      var dim1 = DIMENSIONS[d1];
      var a1 = dimAccum[dim1.id];
      var m1 = a1.cnt > 0 ? round2(a1.sum / a1.cnt) : null;
      var u1 = a1.cnt > 0 ? round1((a1.unfav / a1.cnt) * 100) : null;
      var b1 = classifyHseBand(dim1.id, m1);
      var p1 = Math.max(b1.pHSE, probFromUnfavPct(u1));
      if (dim1.id === "relacionamentos") {
        if (q21SevereAlert) p1 = 5;
        else if (q21AnyAlert || q5Alert) p1 = Math.max(p1, 4);
      }
      rawP[dim1.id] = p1;
    }

    var highDemandStrain = rawP.demandas >= 4;

    var orderedDims = [];
    for (var d2 = 0; d2 < DIMENSIONS.length; d2++) {
      var dim2 = DIMENSIONS[d2];
      var a2 = dimAccum[dim2.id];
      var mean = a2.cnt > 0 ? round2(a2.sum / a2.cnt) : null;
      var unfavPct = a2.cnt > 0 ? round1((a2.unfav / a2.cnt) * 100) : null;
      var indRiskPct = a2.indValidCnt > 0 ? round1((a2.indRiskCnt / a2.indValidCnt) * 100) : null;
      var band = classifyHseBand(dim2.id, mean);
      var P = rawP[dim2.id];

      var S = typeof severityOverrides[dim2.id] === "number" ? severityOverrides[dim2.id] : dim2.baseSeverity;
      var strainNote = null;
      if (dim2.id === "relacionamentos" && (q21AnyAlert || q5Alert)) {
        S = 5;
        strainNote = "Severidade elevada para 5 por disparo da Sentinela Q21/Q5 (assédio/bullying).";
      } else if (highDemandStrain && dim2.id === "controle" && P >= 3) {
        S = Math.max(S, 4);
        strainNote = "Elevação Karasek (Job Strain): Demandas elevadas combinadas com baixo controle.";
      } else if (highDemandStrain && (dim2.id === "apoio_chefia" || dim2.id === "apoio_colegas") && P >= 3) {
        S = Math.max(S, 4);
        strainNote = "Elevação Karasek (Iso-Strain): Demandas elevadas combinadas com baixo apoio social.";
      }
      if (cidFBoost) S = Math.min(5, S + 1);

      var risk = classifyRiskMatrix(P, S);
      var interim = computeInterimTarget(dim2, mean);
      var dimObj = {
        id: dim2.id,
        name: dim2.name,
        enName: dim2.enName,
        mean: mean,
        p20: dim2.p20,
        p50: dim2.p50,
        p80: dim2.p80,
        interimTarget: interim,
        longTermTarget: dim2.p80,
        unfavPct: unfavPct,
        luccaAlert: unfavPct !== null && unfavPct >= 20,
        indRiskPct: indRiskPct,
        band: band,
        P: P,
        S: S,
        risk: risk,
        strainNote: strainNote,
        mteFactor: dim2.mteFactor,
        agravos: dim2.agravos,
        iso45003: dim2.iso45003,
        plan5w2h: dim2.plan5w2h
      };
      dimResults[dim2.id] = dimObj;
      orderedDims.push(dimObj);
    }

    var itemArray = [];
    for (var ii = 0; ii < ITEMS.length; ii++) {
      var st2 = itemStats[ITEMS[ii].n];
      itemArray.push({
        n: ITEMS[ii].n,
        dim: ITEMS[ii].dim,
        rev: ITEMS[ii].rev,
        text: ITEMS[ii].text,
        mean: st2.cnt > 0 ? round2(st2.sum / st2.cnt) : null,
        unfavPct: st2.cnt > 0 ? round1((st2.unfav / st2.cnt) * 100) : null,
        le3Count: st2.le3,
        cnt: st2.cnt
      });
    }

    // Overall risk summary
    var maxNR = 0, critCount = 0, highCount = 0, modCount = 0, lowCount = 0;
    for (var m = 0; m < orderedDims.length; m++) {
      var rObj = orderedDims[m].risk;
      if (rObj.nr > maxNR) maxNR = rObj.nr;
      if (rObj.code === "critico") critCount++;
      else if (rObj.code === "alto") highCount++;
      else if (rObj.code === "moderado") modCount++;
      else lowCount++;
    }

    return {
      n: n,
      dimensions: dimResults,
      orderedDimensions: orderedDims,
      items: itemArray,
      sentinels: {
        q21AnyAlert: q21AnyAlert,
        q21SevereAlert: q21SevereAlert,
        q21Le3Count: q21.le3,
        q21Le3Pct: q21.cnt > 0 ? round1((q21.le3 / q21.cnt) * 100) : 0,
        q5Alert: q5Alert,
        q5UnfavCount: q5.unfav,
        q5UnfavPct: q5.cnt > 0 ? round1((q5.unfav / q5.cnt) * 100) : 0
      },
      summary: {
        maxNR: maxNR,
        overallBand: classifyRiskMatrix(Math.min(5, Math.ceil(maxNR / 5)), Math.min(5, maxNR >= 16 ? 5 : maxNR >= 10 ? 4 : maxNR >= 5 ? 3 : 1)),
        critCount: critCount,
        highCount: highCount,
        modCount: modCount,
        lowCount: lowCount,
        hseBenchmarkEligible: n >= 10
      }
    };
  }

  function analyzeCohort(rows, opts) {
    opts = opts || {};
    var kMin = typeof opts.kMin === "number" && opts.kMin >= 3 ? opts.kMin : 5;
    var cleanRows = Array.isArray(rows) ? rows : [];
    var overall = computeGroupStats(cleanRows, opts);

    // Group by sector / GHE
    var sectorMap = {};
    var sectorOrder = [];
    for (var i = 0; i < cleanRows.length; i++) {
      var sName = String(cleanRows[i].sector || cleanRows[i].ghe || "Geral").trim() || "Geral";
      if (!sectorMap[sName]) {
        sectorMap[sName] = [];
        sectorOrder.push(sName);
      }
      sectorMap[sName].push(cleanRows[i]);
    }

    var sectors = [];
    var primarySuppressed = [];
    var visibleCandidates = [];

    for (var s = 0; s < sectorOrder.length; s++) {
      var name = sectorOrder[s];
      var sRows = sectorMap[name];
      if (sRows.length < kMin) {
        primarySuppressed.push({ name: name, n: sRows.length, reason: "primary_k_anonymity" });
      } else {
        visibleCandidates.push({ name: name, n: sRows.length, rows: sRows });
      }
    }

    // Structural complementary suppression (prevents re-identification by subtraction: Total - Visible = Suppressed)
    var complementarySuppressed = [];
    if (primarySuppressed.length === 1 && visibleCandidates.length >= 2) {
      visibleCandidates.sort(function (a, b) { return a.n - b.n; });
      var smallestVis = visibleCandidates.shift();
      complementarySuppressed.push({
        name: smallestVis.name,
        n: smallestVis.n,
        reason: "complementary_suppression"
      });
    }

    for (var v = 0; v < visibleCandidates.length; v++) {
      var vc = visibleCandidates[v];
      var stats = computeGroupStats(vc.rows, opts);
      sectors.push({
        name: vc.name,
        n: vc.n,
        suppressed: false,
        reason: null,
        stats: stats
      });
    }
    for (var p = 0; p < primarySuppressed.length; p++) {
      sectors.push({
        name: primarySuppressed[p].name,
        n: primarySuppressed[p].n,
        suppressed: true,
        reason: primarySuppressed[p].reason,
        stats: null
      });
    }
    for (var c = 0; c < complementarySuppressed.length; c++) {
      sectors.push({
        name: complementarySuppressed[c].name,
        n: complementarySuppressed[c].n,
        suppressed: true,
        reason: complementarySuppressed[c].reason,
        stats: null
      });
    }

    // Auto-prioritized 5W2H Action Plan sorted by Risk Level x Headcount (NR-1 1.5.5.2.1.1)
    var aepExtras = opts.aepExtraRatings || {}; // { mte_recompensas: 0..3 }
    var actionItems = [];
    for (var d = 0; d < overall.orderedDimensions.length; d++) {
      var dim = overall.orderedDimensions[d];
      if (dim.risk.code === "baixo") continue;
      var priorityScore = dim.risk.nr * Math.max(1, overall.n);
      var affectedSectors = [];
      for (var sv = 0; sv < sectors.length; sv++) {
        if (!sectors[sv].suppressed && sectors[sv].stats) {
          var sd = sectors[sv].stats.dimensions[dim.id];
          if (sd && sd.risk.nr >= 5) affectedSectors.push(sectors[sv].name + " (NR " + sd.risk.nr + ")");
        }
      }
      actionItems.push({
        source: "HSE-IT",
        dimId: dim.id,
        factor: dim.name + " — " + dim.mteFactor,
        riskCode: dim.risk.code,
        riskLabel: dim.risk.label,
        nr: dim.risk.nr,
        P: dim.P,
        S: dim.S,
        exposedCount: overall.n,
        priorityScore: priorityScore,
        where: affectedSectors.length ? affectedSectors.join("; ") : "Organização (agregado geral)",
        what: dim.plan5w2h.what,
        why: dim.plan5w2h.why,
        who: dim.plan5w2h.who,
        when: dim.plan5w2h.when,
        how: dim.plan5w2h.how,
        howMuch: dim.plan5w2h.howMuch,
        kpi: dim.plan5w2h.kpi,
        iso45003: dim.iso45003
      });
    }

    // Merge qualitative AEP 5 additional MTE factors (if rated >= 1)
    for (var e = 0; e < MTE_EXTRA_FACTORS.length; e++) {
      var ef = MTE_EXTRA_FACTORS[e];
      var lvl = Number(aepExtras[ef.id] || 0); // 0=não identificado, 1=baixo(P=2), 2=moderado(P=3), 3=alto/frequente(P=4)
      if (lvl >= 1) {
        var eP = lvl === 3 ? 4 : lvl === 2 ? 3 : 2;
        var eS = ef.defaultSeverity;
        var eRisk = classifyRiskMatrix(eP, eS);
        actionItems.push({
          source: "AEP Qualitativa (MTE)",
          dimId: ef.id,
          factor: ef.name,
          riskCode: eRisk.code,
          riskLabel: eRisk.label,
          nr: eRisk.nr,
          P: eP,
          S: eS,
          exposedCount: overall.n,
          priorityScore: eRisk.nr * Math.max(1, overall.n),
          where: "GHEs avaliados na AEP qualitativa (NR-17)",
          what: ef.action,
          why: ef.mteRef + " · " + ef.agravos,
          who: "Gestão de área, RH, SESMT e CIPA",
          when: eRisk.code === "critico" ? "< 30 dias" : eRisk.code === "alto" ? "30–90 dias" : "90–180 dias",
          how: "Oficina participativa com trabalhadores + redesenho de processo/política interna + registro no PGR",
          howMuch: "Recursos administrativos/organizacionais internos",
          kpi: "Redução qualitativa verificada em oficina de acompanhamento e revisão semestral/anual",
          iso45003: ef.iso45003
        });
      }
    }

    actionItems.sort(function (a, b) {
      if (b.nr !== a.nr) return b.nr - a.nr;
      return b.priorityScore - a.priorityScore;
    });

    return {
      version: VERSION,
      kMin: kMin,
      overall: overall,
      sectors: sectors,
      suppressedCount: primarySuppressed.length + complementarySuppressed.length,
      complementaryApplied: complementarySuppressed.length > 0,
      actionPlan: actionItems
    };
  }

  // Smart parser for Brazilian CSV/TSV/Google Forms exports (supports ; , \t and PT-BR text Likert!)
  function normalizeToken(s) {
    return String(s || "").trim().toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
  }

  var TEXT_LIKERT_MAP = {
    "nunca": 1, "never": 1,
    "raramente": 2, "seldom": 2, "quase nunca": 2,
    "as vezes": 3, "algumas vezes": 3, "sometimes": 3,
    "frequentemente": 4, "com frequencia": 4, "often": 4,
    "sempre": 5, "always": 5,
    "discordo totalmente": 1, "strongly disagree": 1,
    "discordo": 2, "disagree": 2,
    "neutro": 3, "nem concordo nem discordo": 3, "neutral": 3,
    "concordo": 4, "agree": 4,
    "concordo totalmente": 5, "strongly agree": 5
  };

  function parseLikertCell(raw) {
    if (raw === null || raw === undefined) return null;
    var s = String(raw).trim();
    if (!s) return null;
    var num = Number(s.replace(",", "."));
    if (isFinite(num) && num >= 1 && num <= 5 && Math.floor(num) === num) return num;
    // Handle "1 - Nunca" or "4 (Frequentemente)"
    var mLead = s.match(/^([1-5])\s*[-–.)(:]/);
    if (mLead) return Number(mLead[1]);
    var norm = normalizeToken(s);
    if (TEXT_LIKERT_MAP[norm]) return TEXT_LIKERT_MAP[norm];
    return null;
  }

  function splitCsvLine(line, delim) {
    var out = [], cur = "", inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === delim && !inQ) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseCsvRows(text) {
    var rawLines = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n")
      .filter(function (l) { return l.trim().length > 0; });
    if (rawLines.length < 2) return { rows: [], warnings: ["Arquivo ou texto precisa ter cabeçalho e ao menos 1 linha de resposta."] };

    var headerLine = rawLines[0];
    var counts = {
      ";": (headerLine.match(/;/g) || []).length,
      ",": (headerLine.match(/,/g) || []).length,
      "\t": (headerLine.match(/\t/g) || []).length
    };
    var delim = counts["\t"] >= counts[";"] && counts["\t"] >= counts[","] ? "\t" : (counts[";"] >= counts[","] ? ";" : ",");
    var headers = splitCsvLine(headerLine, delim);

    var sectorIdx = -1;
    var qMap = {}; // itemNum 1..35 -> colIndex
    for (var c = 0; c < headers.length; c++) {
      var hNorm = normalizeToken(headers[c]).replace(/[_\/-]+/g, " ").replace(/\s+/g, " ").trim();
      if (sectorIdx === -1 && /\b(setor|ghe|area|departamento|unidade|equipe|sector)\b/.test(hNorm)) {
        sectorIdx = c;
        continue;
      }
      var mq = hNorm.match(/^(?:q|item|questao|pergunta|p|hse)?\s*0*([1-9]|[12][0-9]|3[0-5])(?:\b|[\s.:])/);
      if (mq) {
        var qn = Number(mq[1]);
        if (!qMap[qn]) qMap[qn] = c;
      }
    }

    // Fallback: if 35 consecutive columns aren't explicitly labeled Q1..Q35, map trailing 35 cols
    var mappedCount = Object.keys(qMap).length;
    if (mappedCount < 35) {
      var candidateCols = [];
      for (var c2 = 0; c2 < headers.length; c2++) {
        if (c2 === sectorIdx) continue;
        var hn2 = normalizeToken(headers[c2]).replace(/[_\/-]+/g, " ").replace(/\s+/g, " ").trim();
        if (/^(carimbo|timestamp|data|hora|id|respondente|codigo)\b/.test(hn2)) continue;
        candidateCols.push(c2);
      }
      if (candidateCols.length >= 35) {
        qMap = {};
        for (var q = 1; q <= 35; q++) qMap[q] = candidateCols[q - 1];
        mappedCount = 35;
      }
    }

    var warnings = [];
    if (mappedCount < 35) {
      warnings.push("Foram identificadas " + mappedCount + " de 35 colunas de itens HSE-IT (use cabeçalhos Q1 a Q35 e opcionalmente Setor_GHE).");
    }

    var rows = [];
    for (var r = 1; r < rawLines.length; r++) {
      var cols = splitCsvLine(rawLines[r], delim);
      var ans = {};
      var validItems = 0;
      for (var q2 = 1; q2 <= 35; q2++) {
        var ci = qMap[q2];
        if (ci !== undefined && ci < cols.length) {
          var v = parseLikertCell(cols[ci]);
          if (v !== null) {
            ans[q2] = v;
            validItems++;
          }
        }
      }
      if (validItems >= 5) {
        rows.push({
          sector: (sectorIdx >= 0 && cols[sectorIdx]) ? cols[sectorIdx] : "Geral",
          answers: ans
        });
      }
    }
    return { rows: rows, warnings: warnings, delimiter: delim, mappedItems: mappedCount, hasSector: sectorIdx >= 0 };
  }

  // Verified NR-1 / NR-17 / NR-7 / NR-5 / NR-28 Legal Eligibility Advisor (Jan 2027 verified)
  function evaluateEligibility(cfg) {
    cfg = cfg || {};
    var porte = cfg.porte || "media_grande"; // mei | me_epp | media_grande
    var gr = Number(cfg.grauRisco || 2);
    var func = Math.max(1, Number(cfg.funcionarios || 25));
    var hasFQB = !!cfg.agentesFQB;
    var hasErgo = cfg.riscosErgonomicos !== false;

    var pgrObrigatorio = true;
    var pgrNota = "PGR completo obrigatório (NR-1 1.5.7.1), incluindo 3 documentos formais: Critérios (1.5.4.4.2.2), Inventário de Riscos com 9 alíneas (1.5.7.3.2 a–i) e Plano de Ação 5W2H (1.5.5.2), com guarda por 20 anos (1.5.7.3.3.1).";
    var aepObrigatoria = true;
    var aepNota = "Avaliação Ergonômica Preliminar (AEP — NR-17 17.3.1) obrigatória, contemplando fatores psicossociais e organização do trabalho (NR-1 1.5.3.2.1).";
    var pcmsoObrigatorio = true;
    var pcmsoNota = "PCMSO (NR-7) obrigatório e articulado com o Inventário do PGR (1.5.5.4.1). Exames periódicos NÃO substituem o diagnóstico organizacional (NT SEI 4655/2024/MTE).";

    if (porte === "mei") {
      pgrObrigatorio = false;
      pgrNota = "MEI é dispensado da elaboração formal do PGR (NR-1 1.8.1), utilizando fichas MEI do MTE.";
      aepObrigatoria = false;
      aepNota = "MEI segue orientações simplificadas das fichas MEI (1.8.2); se possuir 1 empregado, aplicar boas práticas preventivas e NR-7.";
      pcmsoObrigatorio = func > 1;
      pcmsoNota = "Para MEI com empregado, cumprir PCMSO/ASO na admissão e periódicos.";
    } else if (porte === "me_epp" && (gr === 1 || gr === 2) && !hasFQB) {
      pgrObrigatorio = false;
      pgrNota = "Dispensada de PGR formal mediante Declaração de Inexistência de Riscos (DIR — NR-1 1.8.4) se comprovada ausência de agentes físicos, químicos e biológicos. ATENÇÃO: segundo o FAQ oficial do MTE (30/04/2026, #1–#2), essa dispensa NÃO dispensa a AEP (NR-17) de riscos ergonômicos e psicossociais!";
      aepObrigatoria = true;
      aepNota = "OBRIGATÓRIA mesmo com DIR! ME/EPP de Graus de Risco 1 e 2 devem realizar e documentar a AEP (NR-17) abrangendo fatores psicossociais (Guia MTE 2025 p. 7 e FAQ MTE 30/04/2026 #1).";
      if (!hasErgo) {
        pcmsoObrigatorio = false;
        pcmsoNota = "Dispensa de PCMSO (NR-1 1.8.6) só vale se não houver agentes físicos, químicos, biológicos NEM riscos ergonômicos identificados na AEP (mantendo ASOs obrigatórios).";
      } else {
        pcmsoObrigatorio = true;
        pcmsoNota = "Como há riscos ergonômicos/psicossociais na AEP, a dispensa de PCMSO (1.8.6) NÃO se aplica — mantenha PCMSO articulado.";
      }
    }

    var cipaNota = func >= 20
      ? "Com " + func + " trabalhadores, verifique o dimensionamento da CIPA (NR-5 Quadro I) e cumpra integralmente a Lei 14.457/2022 (NR-1 1.4.1.1): normas antiassédio, canal de denúncias e capacitação anual."
      : "Com menos de 20 trabalhadores, designar representante da NR-5 (quando aplicável) e manter mecanismo simples de escuta/consulta dos trabalhadores (NR-1 1.5.3.3).";

    var smallGroupNote = func < 10
      ? "Grupo pequeno (< 10 respondentes): o benchmark UK HSE exige n >= 10 e setores com n < 5 quebram o anonimato (LGPD). Priorize a AEP qualitativa (oficinas/diálogo estruturado — FAQ MTE #11) somada ao agregado geral."
      : "Amostra adequada para aplicação anônima do HSE-IT com k-anonimato (k >= 5 por GHE/setor) e supressão complementar.";

    // Accurate NR-28 / Portaria MTE 1.758/2026 & 1.131/2025 reference (per infraction, NOT per employee!)
    var fineBand = func <= 10 ? "R$ 693 a R$ 2.380 por infração (faixa 1–10 trab.)"
      : func <= 25 ? "R$ 1.130 a R$ 3.300 por infração (faixa 11–25 trab.)"
      : func <= 50 ? "R$ 1.660 a R$ 4.300 por infração (faixa 26–50 trab.)"
      : func <= 100 ? "R$ 2.390 a R$ 5.450 por infração (faixa 51–100 trab.)"
      : "R$ 3.300 a R$ 6.935 por infração (faixa > 100 trab., teto Portaria MTE 1.131/2025)";

    return {
      pgrObrigatorio: pgrObrigatorio,
      pgrNota: pgrNota,
      aepObrigatoria: aepObrigatoria,
      aepNota: aepNota,
      pcmsoObrigatorio: pcmsoObrigatorio,
      pcmsoNota: pcmsoNota,
      cipaNota: cipaNota,
      smallGroupNote: smallGroupNote,
      nr28Ref: fineBand + " — multas da NR-28 (Portaria MTE nº 1.758/2026) incidem por infração/subitem autuado (Graus 2 a 4), e não por funcionário individual.",
      stfStatus: "Vigência NR-1 ativa desde 26/05/2026. Por decisão do STF (ADPFs 1.316/1.333/1.340, prorrogação de 17/12/2026), apenas as autuações punitivas nos 5 subitens psicossociais (1.5.3.1.4, 1.5.3.2.1, 1.5.4.4.2.1, 1.5.4.4.2.2 e 1.5.4.4.5.3) estão pausadas até ~22–23/03/2027. Obrigações preventivas, AEP NR-17, fiscalização orientativa, Justiça do Trabalho, NTEP/FAP e ações regressivas do INSS seguem 100% vigentes.",
      esocialNote: "Mito esclarecido: NÃO existe código específico para fatores psicossociais no evento S-2240 / Tabela 24 do eSocial (restrito a agentes nocivos de aposentadoria especial). O registro oficial ocorre no PGR/GRO e na AEP (NR-17)."
    };
  }

  // Deterministic realistic demo cohort (N = 48 across 4 GHEs: 18, 15, 12, and 3 < k=5 to showcase k-anonymity + complementary suppression + Q21 sentinel)
  function generateDemoRows() {
    var seed = 20270101;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function pickFromTarget(targetScore) {
      var val = Math.round(targetScore + (rnd() - 0.5) * 1.6);
      return Math.max(1, Math.min(5, val));
    }

    var profiles = [
      { sector: "Operações / Produção", n: 18, targets: { demandas: 2.75, controle: 3.05, apoio_chefia: 3.35, apoio_colegas: 3.85, relacionamentos: 3.90, cargo: 4.15, mudancas: 2.95 } },
      { sector: "Atendimento ao Cliente", n: 15, targets: { demandas: 2.55, controle: 2.85, apoio_chefia: 3.10, apoio_colegas: 3.60, relacionamentos: 3.45, cargo: 3.90, mudancas: 2.65 } },
      { sector: "Administrativo / TI", n: 12, targets: { demandas: 3.35, controle: 3.85, apoio_chefia: 3.75, apoio_colegas: 4.05, relacionamentos: 4.15, cargo: 4.25, mudancas: 3.30 } },
      { sector: "Diretoria / Jurídico", n: 3, targets: { demandas: 3.15, controle: 4.20, apoio_chefia: 3.90, apoio_colegas: 4.10, relacionamentos: 4.25, cargo: 4.40, mudancas: 3.60 } }
    ];

    var rows = [];
    for (var p = 0; p < profiles.length; p++) {
      var prof = profiles[p];
      for (var k = 0; k < prof.n; k++) {
        var ans = {};
        for (var i = 0; i < ITEMS.length; i++) {
          var it = ITEMS[i];
          var desiredScored = pickFromTarget(prof.targets[it.dim]);
          if (it.n === 21) {
            // Only 2 specific respondents in Atendimento trigger Q21 sentinel (raw 3 = Às vezes, raw 4 = Frequentemente)
            if (prof.sector === "Atendimento ao Cliente" && k === 2) desiredScored = 3;
            else if (prof.sector === "Atendimento ao Cliente" && k === 7) desiredScored = 2;
            else desiredScored = 5;
          }
          ans[it.n] = it.rev ? (6 - desiredScored) : desiredScored;
        }
        rows.push({ sector: prof.sector, answers: ans });
      }
    }
    return rows;
  }

  function compareCycles(prevSnap, currAnalysis) {
    if (!prevSnap || !prevSnap.dimensions || !currAnalysis || !currAnalysis.overall) return null;
    var rows = [];
    for (var i = 0; i < DIMENSIONS.length; i++) {
      var dim = DIMENSIONS[i];
      var oldD = prevSnap.dimensions[dim.id];
      var curD = currAnalysis.overall.dimensions[dim.id];
      if (!oldD || !curD) continue;
      var deltaMean = (curD.mean !== null && oldD.mean !== null) ? round2(curD.mean - oldD.mean) : null;
      var deltaNR = (curD.risk && typeof oldD.nr === "number") ? (curD.risk.nr - oldD.nr) : null;
      rows.push({
        id: dim.id,
        name: dim.name,
        prevMean: oldD.mean,
        currMean: curD.mean,
        deltaMean: deltaMean,
        prevNR: oldD.nr,
        currNR: curD.risk.nr,
        deltaNR: deltaNR,
        status: deltaMean === null ? "—" : deltaMean >= 0.15 ? "Melhoria relevante" : deltaMean <= -0.15 ? "Piora / alerta" : "Estável"
      });
    }
    return {
      prevDate: prevSnap.generated_at || "Ciclo anterior",
      prevN: prevSnap.n || 0,
      currN: currAnalysis.overall.n,
      rows: rows
    };
  }

  function escSvg(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderDimensionSvg(analysis, orgName) {
    var dims = analysis.overall.orderedDimensions;
    var W = 860, H = 430;
    var left = 195, right = 735, top = 74, rowH = 44;
    var span = right - left;
    function xOf(v) { return left + ((Math.max(1, Math.min(5, v)) - 1) / 4) * span; }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Gráfico HSE-IT por dimensão comparado ao benchmark UK HSE">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF" rx="10"/>');
    out.push('<text x="24" y="30" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" fill="#0F172A">Diagnóstico HSE-IT vs. Benchmark UK HSE (136 Organizações)</text>');
    out.push('<text x="24" y="50" font-family="Inter,Arial,sans-serif" font-size="12" fill="#475569">' + escSvg((orgName || "Organização") + " · N = " + analysis.overall.n + " · Escore 1,00 a 5,00 (maior = menor risco) · Traço vertical = P20 e P80") + '</text>');

    // Grid lines 1..5
    for (var g = 1; g <= 5; g++) {
      var gx = xOf(g).toFixed(1);
      out.push('<line x1="' + gx + '" y1="' + (top - 8) + '" x2="' + gx + '" y2="' + (top + dims.length * rowH - 8) + '" stroke="#E2E8F0" stroke-width="1"/>');
      out.push('<text x="' + gx + '" y="' + (top + dims.length * rowH + 12) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" fill="#64748B">' + g + ',0</text>');
    }

    for (var i = 0; i < dims.length; i++) {
      var dm = dims[i];
      var y = top + i * rowH;
      var val = dm.mean !== null ? dm.mean : 1;
      var barW = Math.max(4, xOf(val) - left);
      var p20x = xOf(dm.p20).toFixed(1);
      var p80x = xOf(dm.p80).toFixed(1);

      out.push('<text x="' + (left - 12) + '" y="' + (y + 18) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="12.5" font-weight="600" fill="#0F172A">' + escSvg(dm.name) + '</text>');
      out.push('<rect x="' + left + '" y="' + (y + 4) + '" width="' + span + '" height="22" rx="4" fill="#F1F5F9"/>');
      // P20..P80 benchmark reference band
      out.push('<rect x="' + p20x + '" y="' + (y + 4) + '" width="' + (xOf(dm.p80) - xOf(dm.p20)).toFixed(1) + '" height="22" fill="#E2E8F0" opacity="0.65"/>');
      out.push('<rect x="' + left + '" y="' + (y + 6) + '" width="' + barW.toFixed(1) + '" height="18" rx="4" fill="' + dm.band.color + '"/>');
      // P20 & P80 ticks
      out.push('<line x1="' + p20x + '" y1="' + (y + 1) + '" x2="' + p20x + '" y2="' + (y + 29) + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="2,2"/>');
      out.push('<line x1="' + p80x + '" y1="' + (y + 1) + '" x2="' + p80x + '" y2="' + (y + 29) + '" stroke="#15803D" stroke-width="1.8"/>');

      out.push('<text x="' + (right + 12) + '" y="' + (y + 15) + '" font-family="Inter,Arial,sans-serif" font-size="12.5" font-weight="700" fill="' + dm.band.color + '">' + fmtPt(dm.mean, 2) + '</text>');
      out.push('<text x="' + (right + 12) + '" y="' + (y + 28) + '" font-family="Inter,Arial,sans-serif" font-size="10" fill="#475569">NR ' + dm.risk.nr + ' · ' + escSvg(dm.risk.label) + '</text>');
    }

    // Legend
    var ly = H - 20;
    out.push('<rect x="24" y="' + (ly - 9) + '" width="10" height="10" rx="2" fill="#DC2626"/><text x="39" y="' + ly + '" font-family="Inter,Arial,sans-serif" font-size="11" fill="#334155">&lt; P20 Urgente</text>');
    out.push('<rect x="145" y="' + (ly - 9) + '" width="10" height="10" rx="2" fill="#B45309"/><text x="160" y="' + ly + '" font-family="Inter,Arial,sans-serif" font-size="11" fill="#334155">P20–P50 Melhorar</text>');
    out.push('<rect x="290" y="' + (ly - 9) + '" width="10" height="10" rx="2" fill="#0369A1"/><text x="305" y="' + ly + '" font-family="Inter,Arial,sans-serif" font-size="11" fill="#334155">P50–P80 Bom</text>');
    out.push('<rect x="410" y="' + (ly - 9) + '" width="10" height="10" rx="2" fill="#15803D"/><text x="425" y="' + ly + '" font-family="Inter,Arial,sans-serif" font-size="11" fill="#334155">&gt;= P80 Manter</text>');
    out.push('<text x="' + (W - 20) + '" y="' + ly + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10" fill="#64748B">BIVEC Open Lab · UK HSE OGL v3.0 · NR-1</text>');
    out.push('</svg>');
    return out.join("");
  }

  function renderMatrixSvg(analysis, orgName) {
    var W = 680, H = 430;
    var gx = 120, gy = 70, cw = 96, ch = 56;
    var pLabels = ["1 Rara", "2 Baixa", "3 Média", "4 Alta", "5 Quase certa"];
    var sLabels = ["1 Leve", "2 Mod.-Leve", "3 Moderada", "4 Grave", "5 Crítica"];

    var cellTags = {};
    var dims = analysis.overall.orderedDimensions;
    var shortCodes = { demandas: "DEM", controle: "CTR", apoio_chefia: "CHF", apoio_colegas: "COL", relacionamentos: "REL", cargo: "CAR", mudancas: "MUD" };
    for (var i = 0; i < dims.length; i++) {
      var key = dims[i].P + "_" + dims[i].S;
      if (!cellTags[key]) cellTags[key] = [];
      cellTags[key].push(shortCodes[dims[i].id] || dims[i].id.slice(0, 3).toUpperCase());
    }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Matriz de Risco PGR 5 por 5 Probabilidade versus Severidade">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF" rx="10"/>');
    out.push('<text x="24" y="30" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" fill="#0F172A">Matriz de Risco Psicossocial PGR 5x5 (NR-1 1.5.4.4.2.2)</text>');
    out.push('<text x="24" y="49" font-family="Inter,Arial,sans-serif" font-size="11.5" fill="#475569">' + escSvg((orgName || "Organização") + " · Probabilidade (eixo Y) x Severidade (eixo X) · DEM/CTR/CHF/COL/REL/CAR/MUD") + '</text>');

    for (var p = 5; p >= 1; p--) {
      var row = 5 - p;
      var y = gy + row * ch;
      out.push('<text x="' + (gx - 10) + '" y="' + (y + 32) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#334155">' + pLabels[p - 1] + '</text>');
      for (var s = 1; s <= 5; s++) {
        var x = gx + (s - 1) * cw;
        var rk = classifyRiskMatrix(p, s);
        var fill = rk.code === "critico" ? "#FEE2E2" : rk.code === "alto" ? "#FFEDD5" : rk.code === "moderado" ? "#FEF3C7" : "#DCFCE7";
        var stroke = rk.color;
        out.push('<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (cw - 4) + '" height="' + (ch - 4) + '" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"/>');
        out.push('<text x="' + (x + 10) + '" y="' + (y + 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="' + stroke + '">' + (p * s) + '</text>');
        var tags = cellTags[p + "_" + s];
        if (tags && tags.length) {
          var tagStr = tags.join(tags.length >= 3 ? "·" : " · ");
          var pillFont = tags.length >= 4 ? 7.8 : (tags.length === 3 ? 9 : 10);
          out.push('<rect x="' + (x + 5) + '" y="' + (y + 24) + '" width="' + (cw - 10) + '" height="22" rx="4" fill="#0F172A"/>');
          out.push('<text x="' + (x + cw / 2) + '" y="' + (y + 38.5) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="' + pillFont + '" font-weight="700" fill="#FFFFFF">' + escSvg(tagStr) + '</text>');
        }
      }
    }
    for (var sx = 1; sx <= 5; sx++) {
      var lx = gx + (sx - 1) * cw + cw / 2;
      out.push('<text x="' + lx + '" y="' + (gy + 5 * ch + 20) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#334155">' + sLabels[sx - 1] + '</text>');
    }
    out.push('<text x="' + (W - 20) + '" y="' + (H - 16) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10" fill="#64748B">Baixo (1–4) · Moderado (5–9) · Alto (10–15) · Crítico (16–25) · BIVEC Open Lab</text>');
    out.push('</svg>');
    return out.join("");
  }

  function buildSnapshotObject(analysis, meta, aepExtra) {
    var dimsCompact = {};
    for (var i = 0; i < analysis.overall.orderedDimensions.length; i++) {
      var d = analysis.overall.orderedDimensions[i];
      dimsCompact[d.id] = {
        mean: d.mean,
        unfavPct: d.unfavPct,
        band: d.band.code,
        P: d.P,
        S: d.S,
        nr: d.risk.nr,
        risk: d.risk.code
      };
    }
    return {
      schema: "bivec.nr1.br.snapshot.v1",
      retention_legal_basis: "NR-1 item 1.5.7.3.3.1 (guarda mínima de 20 anos)",
      generated_at: new Date().toISOString().slice(0, 10),
      organization: (meta && meta.org) || "Organização",
      cnpj: (meta && meta.cnpj) || "",
      cnae_gr: (meta && meta.gr) || "",
      cycle_label: (meta && meta.cycle) || "Ciclo 1 (Linha de Base)",
      n: analysis.overall.n,
      k_min: analysis.kMin,
      suppressed_sectors: analysis.suppressedCount,
      q21_sentinel_alert: analysis.overall.sentinels.q21AnyAlert,
      q21_le3_count: analysis.overall.sentinels.q21Le3Count,
      dimensions: dimsCompact,
      aep_extra_ratings: aepExtra || {},
      ogl_v3_attribution: "Contains public sector information published by the UK Health and Safety Executive and licensed under the Open Government Licence v3.0."
    };
  }

  function sha256Hex(str) {
    if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ("00" + b.toString(16)).slice(-2);
        }).join("");
      });
    }
    // Fallback deterministic FNV-1a hex in non-crypto environments
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Promise.resolve(("00000000" + (h >>> 0).toString(16)).slice(-8));
  }

  function buildRScript(meta) {
    return [
      "# BIVEC Open Lab — Script R Reproduzível: HSE-IT (35 itens) + NR-1 Brasil (GRO/PGR 5x5)",
      "# Organização: " + ((meta && meta.org) || "Sua Empresa"),
      "# Licença UK HSE: Open Government Licence v3.0 (https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)",
      "# Uso: salve sua planilha como 'hse_it_respostas.csv' (colunas Setor_GHE, Q1..Q35, valores 1 a 5).",
      "",
      "df <- read.csv('hse_it_respostas.csv', sep = ';', check.names = FALSE)",
      "rev_items <- paste0('Q', c(3, 5, 6, 9, 12, 14, 16, 18, 20, 21, 22, 34))",
      "for (col in rev_items) {",
      "  if (col %in% names(df)) df[[col]] <- ifelse(df[[col]] %in% 1:5, 6 - df[[col]], NA)",
      "}",
      "dims <- list(",
      "  Demandas        = paste0('Q', c(3, 6, 9, 12, 16, 18, 20, 22)),",
      "  Controle        = paste0('Q', c(2, 10, 15, 19, 25, 30)),",
      "  Apoio_Chefia    = paste0('Q', c(8, 23, 29, 33, 35)),",
      "  Apoio_Colegas   = paste0('Q', c(7, 24, 27, 31)),",
      "  Relacionamentos = paste0('Q', c(5, 14, 21, 34)),",
      "  Cargo_Papel     = paste0('Q', c(1, 4, 11, 13, 17)),",
      "  Mudancas        = paste0('Q', c(26, 28, 32))",
      ")",
      "p20 <- c(2.93, 3.22, 3.27, 3.62, 3.61, 4.03, 2.79)",
      "p50 <- c(3.10, 3.47, 3.46, 3.78, 3.84, 4.18, 3.04)",
      "p80 <- c(3.29, 3.72, 3.65, 3.88, 4.03, 4.31, 3.24)",
      "res <- data.frame(Dimensao = names(dims), Media = NA_real_, Unfav_Pct = NA_real_, P20 = p20, P50 = p50, P80 = p80)",
      "for (i in seq_along(dims)) {",
      "  vals <- unlist(df[dims[[i]]]); vals <- vals[!is.na(vals)]",
      "  res$Media[i] <- round(mean(vals), 2)",
      "  res$Unfav_Pct[i] <- round(mean(vals <= 2) * 100, 1)",
      "}",
      "print(res)",
      "# Regra Sentinela UK HSE (Q21 Assédio Moral / Bullying): qualquer escore invertido <= 3",
      "cat('Sentinela Q21 (<= 3):', sum(df$Q21 <= 3, na.rm = TRUE), 'relatos\\n')"
    ].join("\n");
  }

  function buildPythonScript(meta) {
    return [
      "# BIVEC Open Lab — Script Python Reproduzível: HSE-IT (35 itens) + NR-1 Brasil (GRO/PGR)",
      "# Organização: " + ((meta && meta.org) || "Sua Empresa"),
      "# UK HSE Open Government Licence v3.0",
      "import pandas as pd, numpy as np",
      "",
      "df = pd.read_csv('hse_it_respostas.csv', sep=';')",
      "REV = [3, 5, 6, 9, 12, 14, 16, 18, 20, 21, 22, 34]",
      "for q in REV:",
      "    c = f'Q{q}'",
      "    if c in df.columns: df[c] = df[c].where(~df[c].isin([1,2,3,4,5]), 6 - df[c])",
      "DIMS = {",
      "    'Demandas':        ([3,6,9,12,16,18,20,22], 2.93, 3.10, 3.29),",
      "    'Controle':        ([2,10,15,19,25,30],     3.22, 3.47, 3.72),",
      "    'Apoio_Chefia':    ([8,23,29,33,35],        3.27, 3.46, 3.65),",
      "    'Apoio_Colegas':   ([7,24,27,31],           3.62, 3.78, 3.88),",
      "    'Relacionamentos': ([5,14,21,34],           3.61, 3.84, 4.03),",
      "    'Cargo_Papel':     ([1,4,11,13,17],         4.03, 4.18, 4.31),",
      "    'Mudancas':        ([26,28,32],             2.79, 3.04, 3.24),",
      "}",
      "for name, (qs, p20, p50, p80) in DIMS.items():",
      "    vals = df[[f'Q{q}' for q in qs]].to_numpy().ravel()",
      "    vals = vals[~np.isnan(vals)]",
      "    print(f'{name:16s} | Media={vals.mean():.2f} | Desfav={(vals<=2).mean()*100:4.1f}% | P20={p20} P80={p80}')",
      "print('Sentinela Q21 (<=3):', int((df['Q21'] <= 3).sum()))"
    ].join("\n");
  }

  function buildPrintableSurveyHtml(meta) {
    var org = escSvg((meta && meta.org) || "Organização / Empresa");
    var rowsA = [], rowsB = [];
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      var tr = "<tr><td style='text-align:center;font-weight:600'>" + it.n + "</td><td>" + escSvg(it.text) + "</td>"
        + "<td style='text-align:center'>[ ] 1</td><td style='text-align:center'>[ ] 2</td><td style='text-align:center'>[ ] 3</td><td style='text-align:center'>[ ] 4</td><td style='text-align:center'>[ ] 5</td></tr>";
      if (it.n <= 23) rowsA.push(tr); else rowsB.push(tr);
    }
    return "<!DOCTYPE html><html lang='pt-BR'><head><meta charset='UTF-8'><title>Questionário HSE-IT (35 itens) — NR-1 Brasil</title>"
      + "<style>body{font-family:Arial,sans-serif;font-size:11px;color:#0F172A;margin:18px 24px;line-height:1.35}h1{font-size:15px;margin:0 0 4px}h2{font-size:12px;margin:12px 0 4px;background:#EEF3F9;padding:4px 8px}table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1px solid #CBD5E1;padding:3px 5px}th{background:#F8FAFC;font-size:10px}.box{border:1px solid #0F766E;background:#F0FDFA;padding:7px 10px;margin:8px 0;font-size:10.5px}@media print{button{display:none}}</style>"
      + "</head><body>"
      + "<button onclick='window.print()' style='float:right;padding:6px 12px;background:#142B47;color:#fff;border:0;border-radius:6px;cursor:pointer'>Imprimir / Salvar PDF A4</button>"
      + "<h1>Questionário Anônimo de Fatores de Risco Psicossociais — HSE-IT (35 itens · NR-1)</h1>"
      + "<div><strong>Organização:</strong> " + org + " &nbsp;|&nbsp; <strong>Setor / GHE:</strong> _________________________ &nbsp;|&nbsp; <strong>Data:</strong> ____/____/202__</div>"
      + "<div class='box'><strong>Aviso LGPD (Lei nº 13.709/2018) e Anonimato:</strong> NÃO escreva seu nome ou CPF. As respostas são confidenciais e analisadas apenas de forma coletiva (setores com menos de 5 respondentes são agrupados). <strong>Instrução (últimos 6 meses):</strong> Para que possamos comparar a situação atual com situações passadas ou futuras, é importante que suas respostas reflitam o seu trabalho nos últimos seis meses.</div>"
      + "<h2>Parte A — Itens 1 a 23 (Escala de Frequência: 1 = Nunca · 2 = Raramente · 3 = Às vezes · 4 = Frequentemente · 5 = Sempre)</h2>"
      + "<table><thead><tr><th style='width:28px'>#</th><th>Afirmação</th><th style='width:44px'>1</th><th style='width:44px'>2</th><th style='width:44px'>3</th><th style='width:44px'>4</th><th style='width:44px'>5</th></tr></thead><tbody>" + rowsA.join("") + "</tbody></table>"
      + "<h2>Parte B — Itens 24 a 35 (Escala de Concordância: 1 = Discordo totalmente · 2 = Discordo · 3 = Neutro · 4 = Concordo · 5 = Concordo totalmente)</h2>"
      + "<table><thead><tr><th style='width:28px'>#</th><th>Afirmação</th><th style='width:44px'>1</th><th style='width:44px'>2</th><th style='width:44px'>3</th><th style='width:44px'>4</th><th style='width:44px'>5</th></tr></thead><tbody>" + rowsB.join("") + "</tbody></table>"
      + "<p style='font-size:9.5px;color:#475569'>Fonte e licença: Contém informações do setor público publicadas pelo Health and Safety Executive (UK HSE) licenciadas sob a Open Government Licence v3.0 (OGL v3.0). Tradução própria PT-BR — BIVEC Open Lab (somosbivec.com/pt/riscos-psicossociais-nr1/).</p>"
      + "</body></html>";
  }

  // Browser-only exports using existing zero-dependency BivecDocxApa7 & BivecOoxmlKit
  function downloadCollectionTemplateXlsx() {
    if (typeof window === "undefined" || !window.BivecOoxmlKit) return false;
    var hdr = ["Setor_GHE"];
    for (var q = 1; q <= 35; q++) hdr.push("Q" + q);
    var demo = generateDemoRows().slice(0, 6);
    var dataRows = [hdr];
    for (var r = 0; r < demo.length; r++) {
      var line = [demo[r].sector];
      for (var q2 = 1; q2 <= 35; q2++) line.push(demo[r].answers[q2]);
      dataRows.push(line);
    }
    var dictRows = [["Item", "Dimensão", "Invertido?", "Escala", "Afirmação PT-BR (UK HSE OGL v3.0)"]];
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      dictRows.push([
        "Q" + it.n,
        DIM_BY_ID[it.dim].name,
        it.rev ? "Sim (6 - bruto)" : "Não (direto)",
        it.scale === "freq" ? "1=Nunca .. 5=Sempre" : "1=Discordo tot. .. 5=Concordo tot.",
        it.text
      ]);
    }
    var bytes = window.BivecOoxmlKit.buildXlsxBytes([
      { name: "Respostas_HSE_IT", rows: dataRows },
      { name: "Dicionario_35_Itens", rows: dictRows }
    ]);
    window.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_Planilha_Coleta_HSE_IT_NR1_Brasil.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return true;
  }

  function buildDocxBytesPt(opts) {
    var api = typeof window !== "undefined" && window.BivecDocxApa7 && window.BivecDocxApa7._internals;
    if (!api) throw new Error("BivecDocxApa7 indisponível");
    var relReg = api.createRelRegistry();
    var parts = [];
    parts.push(api.buildParagraphXml(opts.title, { bold: true, size: 30, color: "142B47", spaceAfter: 80, wLang: "pt-BR" }, relReg));
    if (opts.subtitle) parts.push(api.buildParagraphXml(opts.subtitle, { italic: true, size: 20, color: "475569", spaceAfter: 160, wLang: "pt-BR" }, relReg));
    for (var p = 0; p < (opts.blocks || []).length; p++) {
      var b = opts.blocks[p];
      if (b.type === "h2") {
        parts.push(api.buildParagraphXml(b.text, { bold: true, size: 24, color: "0F766E", spaceBefore: 200, spaceAfter: 80, wLang: "pt-BR" }, relReg));
      } else if (b.type === "p") {
        parts.push(api.buildParagraphXml(b.text, { size: 20, color: "1E293B", spaceAfter: 100, wLang: "pt-BR" }, relReg));
      } else if (b.type === "table") {
        if (b.tableNumber) parts.push(api.buildParagraphXml(b.tableNumber, { bold: true, size: 20, color: "142B47", spaceBefore: 140, spaceAfter: 40, wLang: "pt-BR" }, relReg));
        if (b.tableTitle) parts.push(api.buildParagraphXml(b.tableTitle, { italic: true, size: 20, color: "334155", spaceAfter: 80, wLang: "pt-BR" }, relReg));
        var aligns = b.alignments || b.headers.map(function (_, idx) { return idx === 0 ? "left" : "left"; });
        parts.push(api.buildApaTableXml(b.headers, b.rows, aligns, relReg, { landscape: !!opts.landscape, wLang: "pt-BR" }));
        if (b.note) parts.push(api.buildParagraphXml("Nota. " + b.note, { italic: true, size: 18, color: "475569", spaceBefore: 60, spaceAfter: 140, wLang: "pt-BR" }, relReg));
      }
    }
    var blob = api.packageAndDownloadDocx({
      bodyParts: parts,
      title: opts.title,
      filename: opts.filename,
      relReg: relReg,
      landscape: !!opts.landscape,
      returnBlob: true
    });
    return blob.arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }

  function buildAuditBundleZip(analysis, meta, aepExtra, prevDiff) {
    if (typeof window === "undefined" || !window.BivecOoxmlKit || !window.BivecDocxApa7) {
      return Promise.reject(new Error("Motores OOXML indisponíveis."));
    }
    var org = (meta && meta.org) || "[Razão Social da Empresa]";
    var cnpj = (meta && meta.cnpj) || "[00.000.000/0001-00]";
    var rt = (meta && meta.rt) || "[Responsável Técnico SST / Registro]";
    var gr = (meta && meta.gr) || "Grau de Risco 2";
    var today = new Date().toISOString().slice(0, 10);
    var snapObj = buildSnapshotObject(analysis, meta, aepExtra);
    var snapJson = JSON.stringify(snapObj, null, 2);

    return sha256Hex(snapJson).then(function (hash) {
      snapObj.sha256_integrity = hash;
      var snapFinal = JSON.stringify(snapObj, null, 2);

      // DOC 1: Critérios do GRO/PGR (NR-1 1.5.4.4.2.2)
      var doc1Promise = buildDocxBytesPt({
        filename: "01_Criterios_GRO_PGR_NR1_1_5_4_4_2_2.docx",
        title: "DOCUMENTO DE CRITÉRIOS DO GRO/PGR — RISCOS PSICOSSOCIAIS (NR-1 1.5.4.4.2.2)",
        subtitle: org + " · CNPJ: " + cnpj + " · Data: " + today + " · Selo SHA-256: " + hash.slice(0, 16),
        blocks: [
          { type: "h2", text: "1. Fundamento Legal e Metodológico" },
          { type: "p", text: "Este documento estabelece, em cumprimento expresso ao subitem 1.5.4.4.2.2 da NR-1 (Portaria MTE nº 1.419/2024 e Manual GRO/PGR MTE 2026), as gradações de probabilidade e severidade, os níveis de risco psicossocial e os critérios objetivos de tomada de decisão adotados pela organização, em consonância com a NR-17 (AEP/AET) e a ABNT NBR ISO 45003:2021." },
          { type: "p", text: "Instrumento quantitativo: HSE-IT (Health and Safety Executive Management Standards Indicator Tool — 35 itens, 7 dimensões, janela de 6 meses, escalas 1–5). Contém informações do setor público publicadas pelo UK HSE sob a Open Government Licence v3.0 (OGL v3.0), traduzidas diretamente do original pelo BIVEC Open Lab. Complemento qualitativo: 5 fatores adicionais do Guia MTE 2025 (p. 7) para cobertura de 100% dos 13 fatores exemplificativos." },
          { type: "h2", text: "2. Gradação de Probabilidade (P = 1 a 5) — NR-1 1.5.4.4.5.3" },
          {
            type: "table",
            tableNumber: "Tabela 1",
            tableTitle: "Critérios Objetivos de Probabilidade de Exposição Psicossocial",
            headers: ["Grau P", "Denominação", "Critério Benchmark UK HSE (136 orgs)", "Critério Co-determinante (% Desfavorável)", "Regra de Enquadramento"],
            rows: [
              ["1", "Muito Baixa", "Verde (>= P80)", "< 10%", "Condição controlada em ambos os critérios"],
              ["2", "Baixa", "Azul (P50 a < P80)", "10% a < 20%", "Desempenho bom, abaixo do padrão P80"],
              ["3", "Média", "Amarelo (P20 a < P50)", "20% a < 35%", "Limiar de alerta brasileiro (>= 20% Lucca & Sobral)"],
              ["4", "Alta", "Vermelho (< P20)", "35% a < 50%", "Ação urgente UK HSE ou disparo Sentinela Q21/Q5"],
              ["5", "Muito Alta", "Vermelho severo (< P20 - 0,40)", ">= 50%", "Maioria exposta ou assédio recorrente (Q21 >= 10%)"]
            ],
            note: "Regra conservadora: P = max(P_HSE, P_prevalencia). Qualquer relato em Q21 (assédio moral <= 3) eleva P(Relacionamentos) para >= 4 e Severidade para 5."
          },
          { type: "h2", text: "3. Gradação de Severidade (S = 1 a 5) e Matriz PGR 5x5 (NR = P x S)" },
          {
            type: "table",
            tableNumber: "Tabela 2",
            tableTitle: "Classificação de Níveis de Risco (NR = P x S) e Regras de Decisão",
            headers: ["Faixa NR", "Nível PGR", "Prazo e Ação Requerida", "Governança NR-1 / NR-17 / CIPA"],
            rows: [
              ["1 a 4", "Baixo", "Manter controles existentes", "Monitorar na revisão periódica (NR-1 1.5.4.4.6)"],
              ["5 a 9", "Moderado", "90–180 dias no Plano de Ação", "Grupos focais participativos e ajustes organizacionais"],
              ["10 a 15", "Alto", "30–90 dias (prioritário)", "Avaliar AET (NR-17 17.3.2); revisão trimestral CIPA/SESMT"],
              ["16 a 25", "Crítico", "< 30 dias (< 72h em Q21/Q5)", "Intervenção imediata + Alta Direção + PCMSO + reavaliação pós-controle"]
            ],
            note: "Elevação Karasek: Controle e Apoio sobem Severidade para 4 quando coexistem com Demandas em P >= 4 (Job Strain / Iso-Strain)."
          },
          { type: "h2", text: "4. Privacidade LGPD, k-Anonimato e Guarda de 20 Anos" },
          { type: "p", text: "Em conformidade com a LGPD (Lei nº 13.709/2018, Arts. 5º II, 11 e 12) e o FAQ oficial do MTE (30/04/2026, #11), toda análise ocorre localmente no navegador sem envio a servidores externos. Setores/GHEs com menos de k = " + analysis.kMin + " respondentes são automaticamente suprimidos (com supressão complementar para impedir reidentificação por subtração). O histórico e o snapshot SHA-256 devem ser preservados por no mínimo 20 anos (NR-1 1.5.7.3.3.1)." }
        ]
      });

      // DOC 2: Inventário de Riscos Psicossociais (NR-1 1.5.7.3.2 alíneas a-i + AEP NR-17)
      var invRows = [];
      for (var d = 0; d < analysis.overall.orderedDimensions.length; d++) {
        var dm = analysis.overall.orderedDimensions[d];
        invRows.push([
          dm.name,
          dm.mteFactor,
          dm.agravos,
          "N = " + analysis.overall.n + " (GHEs)",
          fmtPt(dm.mean, 2) + " (" + dm.band.short + ") · " + fmtPt(dm.unfavPct, 1) + "% desfav.",
          "P=" + dm.P + " x S=" + dm.S + " = " + dm.risk.nr + " (" + dm.risk.label + ")",
          dm.iso45003
        ]);
      }
      for (var e = 0; e < MTE_EXTRA_FACTORS.length; e++) {
        var ef = MTE_EXTRA_FACTORS[e];
        var lvl = Number((aepExtra && aepExtra[ef.id]) || 0);
        var lbl = lvl === 3 ? "Presente — Alto (P=4)" : lvl === 2 ? "Presente — Moderado (P=3)" : lvl === 1 ? "Sinal leve (P=2)" : "Verificado na AEP — Não identificado";
        var eP = lvl === 3 ? 4 : lvl === 2 ? 3 : lvl === 1 ? 2 : 1;
        var eRk = classifyRiskMatrix(eP, ef.defaultSeverity);
        invRows.push([
          ef.name + " [AEP MTE]",
          ef.mteRef,
          ef.agravos,
          "N = " + analysis.overall.n,
          lbl,
          lvl > 0 ? ("P=" + eP + " x S=" + ef.defaultSeverity + " = " + eRk.nr + " (" + eRk.label + ")") : "Baixo / Controlado",
          ef.iso45003
        ]);
      }

      var gheRows = [];
      for (var s = 0; s < analysis.sectors.length; s++) {
        var sec = analysis.sectors[s];
        if (sec.suppressed) {
          gheRows.push([sec.name, String(sec.n), "SUPRIMIDO (LGPD k>=" + analysis.kMin + ")", "—", "—", "—", sec.reason === "complementary_suppression" ? "Supressão complementar anti-subtração" : "Abaixo do limite k-anonimato"]);
        } else {
          var st = sec.stats;
          gheRows.push([
            sec.name,
            String(sec.n),
            fmtPt(st.dimensions.demandas.mean, 2) + " / " + fmtPt(st.dimensions.controle.mean, 2),
            fmtPt(st.dimensions.apoio_chefia.mean, 2) + " / " + fmtPt(st.dimensions.apoio_colegas.mean, 2),
            fmtPt(st.dimensions.relacionamentos.mean, 2) + (st.sentinels.q21AnyAlert ? " [SENTINELA Q21]" : ""),
            fmtPt(st.dimensions.cargo.mean, 2) + " / " + fmtPt(st.dimensions.mudancas.mean, 2),
            "NR máx. " + st.summary.maxNR + " (" + st.summary.critCount + " crít. / " + st.summary.highCount + " altos)"
          ]);
        }
      }

      var doc2Blocks = [
        { type: "h2", text: "Alíneas (a)–(b) Caracterização da Organização, Processos e Atividades" },
        { type: "p", text: "Organização: " + org + " · CNPJ: " + cnpj + " · Enquadramento: " + gr + " · Ciclo: " + ((meta && meta.cycle) || "Ciclo 1") + " · Respondentes válidos: N = " + analysis.overall.n + " · Responsável Técnico SST: " + rt + "." },
        { type: "p", text: "Nota regulatória (Orientação Técnica SIT nº 3/2023 e Nota Técnica SEI nº 4655/2024/MTE): Este inventário integra a AEP (NR-17) ao PGR (NR-1 1.5.7.3.2), devendo ser revisado e assinado pelo Responsável Técnico da organização e compartilhado com o médico coordenador do PCMSO (NR-7 1.5.5.4.1). Não possui caráter de diagnóstico clínico individual." }
      ];
      if (analysis.overall.sentinels.q21AnyAlert || analysis.overall.sentinels.q5Alert) {
        doc2Blocks.push({ type: "h2", text: "ALERTA SENTINELA UK HSE / LEI 14.457/2022 (Q21 Assédio Moral / Q5 Assédio Pessoal)" });
        doc2Blocks.push({ type: "p", text: "Foram registrados " + analysis.overall.sentinels.q21Le3Count + " relatos agregados em Q21 (assédio moral/bullying <= 3; " + fmtPt(analysis.overall.sentinels.q21Le3Pct, 1) + "%) e " + analysis.overall.sentinels.q5UnfavCount + " relatos desfavoráveis em Q5 (" + fmtPt(analysis.overall.sentinels.q5UnfavPct, 1) + "%). Por critério sentinela obrigatório, Relacionamentos foi elevado a P >= 4 e S = 5, requerendo resposta prioritária com CIPA+A, Compliance e garantia formal de não retaliação." });
      }
      doc2Blocks.push({ type: "h2", text: "Alíneas (c)–(i) Inventário Consolidado de Perigos, Exposição e Classificação de Risco (13 Fatores MTE)" });
      doc2Blocks.push({
        type: "table",
        tableNumber: "Inventário 1",
        tableTitle: "Inventário de Riscos Psicossociais — HSE-IT (7 dimensões) + Complemento AEP (5 fatores MTE)",
        headers: ["Dimensão / Fator", "Fonte / Circunstância (c)", "Possíveis Agravos (d)", "Grupo Exposto (e)", "Caracterização da Exposição (g–h)", "Classificação PGR (i)", "ISO 45003:2021"],
        rows: invRows,
        note: "Medidas existentes (alínea f) e revisão bienal (1.5.4.4.6) devem ser detalhadas por GHE pelo Responsável Técnico na validação final."
      });
      doc2Blocks.push({ type: "h2", text: "Estratificação por Setor / GHE com Blindagem LGPD (k >= " + analysis.kMin + ")" });
      doc2Blocks.push({
        type: "table",
        tableNumber: "Tabela GHE",
        tableTitle: "Resumo por Grupo Homogêneo de Exposição (GHE) — Supressão Automática Anti-Reidentificação",
        headers: ["Setor / GHE", "N", "Dem. / Contr.", "Chef. / Col.", "Relacionam.", "Cargo / Mud.", "Resumo PGR"],
        rows: gheRows,
        note: "Setores marcados como SUPRIMIDO compõem o agregado geral, mas não são abertos isoladamente (LGPD Art. 12; FAQ MTE #11)."
      });
      if (prevDiff && prevDiff.rows && prevDiff.rows.length) {
        var diffRows = prevDiff.rows.map(function (dr) {
          return [dr.name, fmtPt(dr.prevMean, 2), fmtPt(dr.currMean, 2), (dr.deltaMean >= 0 ? "+" : "") + fmtPt(dr.deltaMean, 2), String(dr.prevNR), String(dr.currNR), dr.status];
        });
        doc2Blocks.push({ type: "h2", text: "Avaliação Longitudinal de Risco Residual (NR-1 1.5.4.4.6 a)" });
        doc2Blocks.push({
          type: "table",
          tableNumber: "Tabela Longitudinal",
          tableTitle: "Comparação Ciclo Anterior (" + prevDiff.prevDate + ") vs. Ciclo Atual (" + today + ")",
          headers: ["Dimensão", "Média Ant.", "Média Atual", "Delta", "NR Ant.", "NR Atual", "Situação"],
          rows: diffRows
        });
      }
      doc2Blocks.push({ type: "h2", text: "Validação, Ciência e Guarda Obrigatória (NR-1 1.5.7.2 e 1.5.7.3.3.1)" });
      doc2Blocks.push({ type: "p", text: "Assinatura do Responsável pela Organização: ___________________________  |  Responsável Técnico SST: " + rt + "  |  Representante CIPA+A: ___________________________  |  Data: " + today + "  |  Selo SHA-256: " + hash });

      var doc2Promise = buildDocxBytesPt({
        filename: "02_Inventario_Riscos_Psicossociais_PGR_AEP_1_5_7_3_2.docx",
        title: "INVENTÁRIO DE RISCOS PSICOSSOCIAIS — PGR / AEP (NR-1 1.5.7.3.2 & NR-17)",
        subtitle: org + " · CNPJ: " + cnpj + " · Guarda mínima: 20 anos (NR-1 1.5.7.3.3.1)",
        landscape: true,
        blocks: doc2Blocks
      });

      // DOC 3: Plano de Ação 5W2H + Ata CIPA+A + Encaminhamento PCMSO
      var actRows = analysis.actionPlan.length
        ? analysis.actionPlan.map(function (a, idx) {
            return [String(idx + 1), a.factor, "NR " + a.nr + " (" + a.riskLabel + ")", a.where, a.what, a.who, a.when, a.kpi];
          })
        : [["1", "Manutenção Preventiva", "Baixo", "Organização", "Manter controles psicossociais atuais, canal de escuta ativo e ritos de gestão", "RH / SESMT / CIPA", "Revisão anual / bienal (1.5.4.4.6)", "Manter médias >= P80 UK HSE e Q21 = 0%"]];

      var doc3Promise = buildDocxBytesPt({
        filename: "03_Plano_de_Acao_5W2H_e_Ata_CIPA_1_5_5_2.docx",
        title: "PLANO DE AÇÃO 5W2H (NR-1 1.5.5.2), ATA CIPA+A (1.5.3.3) E ENCAMINHAMENTO PCMSO (NR-7)",
        subtitle: org + " · CNPJ: " + cnpj + " · Priorizado por Risco x Expostos (NR-1 1.5.5.2.1.1)",
        landscape: true,
        blocks: [
          { type: "h2", text: "1. Plano de Ação 5W2H Priorizado (Hierarquia de Controles — NR-1 1.5.5.1.2)" },
          { type: "p", text: "Todas as ações priorizam intervenções primárias na organização do trabalho (cargas, autonomia, liderança, papéis e gestão de mudanças) antes de medidas individuais, conforme NR-1 1.5.5.1.2 e Guia MTE 2025 (p. 15)." },
          {
            type: "table",
            tableNumber: "Plano 5W2H",
            tableTitle: "Cronograma de Medidas de Prevenção, Responsáveis e Aferição de Resultados (NR-1 1.5.5.2.2)",
            headers: ["#", "Fator / Dimensão", "Prioridade (NR)", "Onde (GHE)", "O quê / Como (Medida Primária)", "Responsável", "Prazo", "Aferição de Resultados"],
            rows: actRows
          },
          { type: "h2", text: "2. Registro de Consulta e Comunicação aos Trabalhadores / CIPA+A (NR-1 1.5.3.3 e Lei 14.457/2022)" },
          { type: "p", text: "Em ____/____/202__, foram apresentados à CIPA e aos trabalhadores os resultados consolidados (anônimos) do Diagnóstico Psicossocial e o Plano de Ação 5W2H acima, colhendo contribuições sobre a percepção de riscos e validando os canais confidenciais de prevenção ao assédio. Participantes / Assinaturas: ___________________________" },
          { type: "h2", text: "3. Encaminhamento Técnico ao Médico Coordenador do PCMSO (NR-7 / NR-1 1.5.5.4.1)" },
          { type: "p", text: "Encaminha-se o Inventário de Riscos Psicossociais anexo (Selo SHA-256: " + hash.slice(0, 16) + ") para subsidiar a vigilância epidemiológica passiva/ativa de saúde mental no PCMSO (NR-7), em estrita observância à Nota Técnica SEI nº 4655/2024/MTE (sigilo médico preservado)." }
        ]
      });

      // XLSX workbook (5 sheets)
      var s1 = [
        ["Campo", "Valor"],
        ["Organização", org],
        ["CNPJ", cnpj],
        ["Enquadramento", gr],
        ["Data", today],
        ["Respondentes válidos (N)", analysis.overall.n],
        ["Limite k-anonimato (LGPD)", analysis.kMin],
        ["Setores suprimidos", analysis.suppressedCount],
        ["Alerta Sentinela Q21 (Assédio Moral <= 3)", analysis.overall.sentinels.q21AnyAlert ? ("SIM (" + analysis.overall.sentinels.q21Le3Count + " relatos)") : "Não"],
        ["Selo de Integridade SHA-256 (Guarda 20 anos)", hash]
      ];
      var s2 = [["Dimensão", "Média (1–5)", "P20 UK", "P50 UK", "P80 UK", "Faixa UK HSE", "% Desfavorável", "Alerta >=20%", "Meta Interm.", "P", "S", "NR (PxS)", "Nível PGR"]];
      for (var d2 = 0; d2 < analysis.overall.orderedDimensions.length; d2++) {
        var dm2 = analysis.overall.orderedDimensions[d2];
        s2.push([dm2.name, dm2.mean, dm2.p20, dm2.p50, dm2.p80, dm2.band.short, dm2.unfavPct, dm2.luccaAlert ? "SIM" : "Não", dm2.interimTarget, dm2.P, dm2.S, dm2.risk.nr, dm2.risk.label]);
      }
      var s3 = [["Setor / GHE", "N", "Status LGPD", "Demandas", "Controle", "Apoio Chefia", "Apoio Colegas", "Relacionamentos", "Cargo", "Mudanças", "Sentinela Q21", "NR Máx."]];
      for (var sc = 0; sc < analysis.sectors.length; sc++) {
        var g = analysis.sectors[sc];
        if (g.suppressed) {
          s3.push([g.name, g.n, "SUPRIMIDO (" + g.reason + ")", "", "", "", "", "", "", "", "", ""]);
        } else {
          var ds = g.stats.dimensions;
          s3.push([g.name, g.n, "Visível", ds.demandas.mean, ds.controle.mean, ds.apoio_chefia.mean, ds.apoio_colegas.mean, ds.relacionamentos.mean, ds.cargo.mean, ds.mudancas.mean, g.stats.sentinels.q21AnyAlert ? "SIM" : "Não", g.stats.summary.maxNR]);
        }
      }
      var s4 = [["#", "Origem", "Fator / Dimensão", "P", "S", "NR", "Nível", "Onde (GHE)", "O quê", "Responsável", "Prazo", "Aferição de Resultados", "Status (M1–M12)"]];
      for (var a = 0; a < analysis.actionPlan.length; a++) {
        var act = analysis.actionPlan[a];
        s4.push([a + 1, act.source, act.factor, act.P, act.S, act.nr, act.riskLabel, act.where, act.what, act.who, act.when, act.kpi, "Planejado"]);
      }
      var xlsxBytes = window.BivecOoxmlKit.buildXlsxBytes([
        { name: "Resumo_GRO_PGR", rows: s1 },
        { name: "Dimensoes_HSE_IT", rows: s2 },
        { name: "Setores_GHE_k5", rows: s3 },
        { name: "Plano_5W2H_12m", rows: s4 }
      ]);

      // 600 DPI PNGs from SVG (scale 4x -> ~3440px wide, iOS <=15 MP safe)
      var svg1 = renderDimensionSvg(analysis, org);
      var svg2 = renderMatrixSvg(analysis, org);
      var png1Promise = window.BivecOoxmlKit.svgToPng(svg1, 860, 430, 4).catch(function () { return null; });
      var png2Promise = window.BivecOoxmlKit.svgToPng(svg2, 680, 430, 4).catch(function () { return null; });

      return Promise.all([doc1Promise, doc2Promise, doc3Promise, png1Promise, png2Promise]).then(function (res) {
        var enc = new TextEncoder();
        var zipEntries = [
          { name: "01_Criterios_GRO_PGR_NR1_1_5_4_4_2_2.docx", data: res[0] },
          { name: "02_Inventario_Riscos_Psicossociais_PGR_AEP_1_5_7_3_2.docx", data: res[1] },
          { name: "03_Plano_de_Acao_5W2H_e_Ata_CIPA_1_5_5_2.docx", data: res[2] },
          { name: "04_Planilha_HSE_IT_GHE_e_Cronograma_12m.xlsx", data: xlsxBytes },
          { name: "07_Snapshot_Auditoria_20anos_SHA256.json", data: enc.encode(snapFinal) },
          { name: "08_Script_Reproduzivel_HSE_IT.R", data: enc.encode(buildRScript(meta)) },
          { name: "LEIA_ME_NR1_GUARDA_20_ANOS.txt", data: enc.encode("Pacote Técnico NR-1 Riscos Psicossociais — BIVEC Open Lab\nOrganização: " + org + "\nData: " + today + "\nSelo SHA-256: " + hash + "\nGuarde este arquivo ZIP por no mínimo 20 anos (NR-1 item 1.5.7.3.3.1).\nLicença HSE-IT: UK Open Government Licence v3.0.\n") }
        ];
        if (res[3] && res[3].bytes) zipEntries.splice(4, 0, { name: "05_Grafico_HSE_IT_600DPI.png", data: res[3].bytes });
        if (res[4] && res[4].bytes) zipEntries.splice(5, 0, { name: "06_Matriz_PGR_5x5_600DPI.png", data: res[4].bytes });

        var zipBytes = window.BivecOoxmlKit.buildZip(zipEntries);
        var slug = org.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 32) || "empresa";
        window.BivecOoxmlKit.triggerDownload(zipBytes, "BIVEC_Pacote_Tecnico_NR1_PGR_" + slug + "_" + today + ".zip", "application/zip");
        return { hash: hash, filesCount: zipEntries.length };
      });
    });
  }

  return {
    VERSION: VERSION,
    FREQ_LABELS: FREQ_LABELS,
    AGREE_LABELS: AGREE_LABELS,
    ITEMS: ITEMS,
    DIMENSIONS: DIMENSIONS,
    MTE_EXTRA_FACTORS: MTE_EXTRA_FACTORS,
    MTE_13_FACTORS: MTE_13_FACTORS,
    fmtPt: fmtPt,
    scoreItem: scoreItem,
    scoreResponse: scoreResponse,
    classifyHseBand: classifyHseBand,
    classifyRiskMatrix: classifyRiskMatrix,
    analyzeCohort: analyzeCohort,
    parseCsvRows: parseCsvRows,
    evaluateEligibility: evaluateEligibility,
    generateDemoRows: generateDemoRows,
    compareCycles: compareCycles,
    renderDimensionSvg: renderDimensionSvg,
    renderMatrixSvg: renderMatrixSvg,
    buildSnapshotObject: buildSnapshotObject,
    sha256Hex: sha256Hex,
    buildRScript: buildRScript,
    buildPythonScript: buildPythonScript,
    buildPrintableSurveyHtml: buildPrintableSurveyHtml,
    downloadCollectionTemplateXlsx: downloadCollectionTemplateXlsx,
    buildAuditBundleZip: buildAuditBundleZip
  };
});

/* BIVEC Open Lab — Banco de Instrumentos Psicológicos em Português do Brasil (PT-BR)
 * 5 escalas universais de uso livre / domínio público com referências brasileiras publicadas:
 *   1. Escala de Autoestima de Rosenberg (RSES-10 · Hutz & Zanon, 2011)
 *   2. PHQ-9 e GAD-7 (Santos et al., 2013; Moreno et al., 2016 · domínio público Pfizer)
 *   3. Copenhagen Burnout Inventory (CBI-19 · Rocha et al., 2020; Moser et al., 2023)
 *   4. Orientação Vocacional Holland RIASEC (O*NET Mini-IP · 30 itens)
 *   5. Personalidade Big Five (IPIP-NEO-120 · Goldberg et al., 2006; Johnson, 2014)
 * Nota SATEPSI / CFP: Instrumentos abertos para rastreio, pesquisa acadêmica, ensino e autoconhecimento.
 * Não substituem testes psicológicos privativos avaliados pelo SATEPSI/CFP nem diagnóstico clínico.
 */
(function (global) {
  "use strict";

  var SATEPSI_NOTA = "Aviso metodológico (Brasil · CFP/SATEPSI): este é um instrumento de uso livre/domínio público destinado a rastreio, pesquisa acadêmica (TCC, iniciação científica), ensino e autoconhecimento. Não substitui testes psicológicos privativos com parecer favorável no SATEPSI nem diagnóstico clínico.";

  var RSES = {
    id: "rses",
    title: "Escala de Autoestima de Rosenberg (RSES-10)",
    shortTitle: "Autoestima de Rosenberg",
    subtitle: "10 itens · 2 min · Versão brasileira (Hutz & Zanon, 2011 · UFRGS, N = 1.151)",
    ref: "Rosenberg, M. (1965). Society and the adolescent self-image. Adaptação brasileira: Hutz, C. S., & Zanon, C. (2011). Revisão da adaptação, validação e normatização da Escala de Autoestima de Rosenberg. Avaliação Psicológica, 10(1), 41–49.",
    options: [
      { v: 1, l: "Discordo totalmente" },
      { v: 2, l: "Discordo" },
      { v: 3, l: "Concordo" },
      { v: 4, l: "Concordo totalmente" }
    ],
    // 5 itens diretos (R1, R2, R4, R6, R7) e 5 invertidos (R3, R5, R8, R9, R10) → escala 10–40
    items: [
      { id: "R1", rev: false, t: "Eu sinto que sou uma pessoa de valor, no mínimo, tanto quanto as outras pessoas." },
      { id: "R2", rev: false, t: "Eu acho que eu tenho várias boas qualidades." },
      { id: "R3", rev: true,  t: "Levando tudo em conta, eu penso que eu sou um fracasso." },
      { id: "R4", rev: false, t: "Eu acho que sou capaz de fazer as coisas tão bem quanto a maioria das pessoas." },
      { id: "R5", rev: true,  t: "Eu acho que eu não tenho muito do que me orgulhar." },
      { id: "R6", rev: false, t: "Eu tenho uma atitude positiva com relação a mim mesmo(a)." },
      { id: "R7", rev: false, t: "No conjunto, eu estou satisfeito(a) comigo." },
      { id: "R8", rev: true,  t: "Eu gostaria de poder ter mais respeito por mim mesmo(a)." },
      { id: "R9", rev: true,  t: "Às vezes eu me sinto inútil." },
      { id: "R10", rev: true, t: "Às vezes eu acho que não presto para nada." }
    ]
  };

  var PHQ_GAD = {
    id: "phq_gad",
    title: "PHQ-9 e GAD-7 — Depressão e Ansiedade",
    shortTitle: "PHQ-9 e GAD-7",
    subtitle: "16 itens · 2–3 min · Versão brasileira Pfizer (Santos et al., 2013; Moreno et al., 2016)",
    ref: "Kroenke, K., Spitzer, R. L., & Williams, J. B. (2001); Spitzer et al. (2006) — domínio público Pfizer. Validações Brasil: Santos et al. (2013), Cadernos de Saúde Pública, 29(8), 1533–1543 (N = 447, Pelotas/RS); Moreno et al. (2016), Temas em Psicologia, 24(1), 367–376 (n = 206).",
    prompt: "Durante as últimas 2 semanas, com que frequência você foi incomodado(a) por qualquer um dos problemas abaixo?",
    options: [
      { v: 0, l: "Nenhuma vez (0)" },
      { v: 1, l: "Vários dias (1)" },
      { v: 2, l: "Mais da metade dos dias (2)" },
      { v: 3, l: "Quase todos os dias (3)" }
    ],
    items: [
      { id: "PHQ1", g: "PHQ", t: "Pouco interesse ou pouco prazer em fazer as coisas." },
      { id: "PHQ2", g: "PHQ", t: "Se sentir 'para baixo', deprimido(a) ou sem perspectiva." },
      { id: "PHQ3", g: "PHQ", t: "Dificuldade para pegar no sono ou permanecer dormindo, ou dormir mais do que de costume." },
      { id: "PHQ4", g: "PHQ", t: "Se sentir cansado(a) ou com pouca energia." },
      { id: "PHQ5", g: "PHQ", t: "Falta de apetite ou comendo demais." },
      { id: "PHQ6", g: "PHQ", t: "Se sentir mal consigo mesmo(a) — ou achar que você é um fracasso ou que decepcionou sua família ou você mesmo(a)." },
      { id: "PHQ7", g: "PHQ", t: "Dificuldade para se concentrar nas coisas, como ler o jornal ou ver televisão." },
      { id: "PHQ8", g: "PHQ", t: "Lentidão para se movimentar ou falar, a ponto das outras pessoas perceberem; ou o oposto — estar tão agitado(a) ou irrequieto(a) que você fica andando de um lado para o outro muito mais do que de costume." },
      { id: "PHQ9", g: "PHQ", t: "Pensar em se ferir de alguma maneira ou que seria melhor estar morto(a)." },
      { id: "GAD1", g: "GAD", t: "Sentir-se nervoso(a), ansioso(a) ou muito tenso(a)." },
      { id: "GAD2", g: "GAD", t: "Não ser capaz de impedir ou de controlar as preocupações." },
      { id: "GAD3", g: "GAD", t: "Preocupar-se muito com diversas coisas." },
      { id: "GAD4", g: "GAD", t: "Dificuldade para relaxar." },
      { id: "GAD5", g: "GAD", t: "Ficar tão agitado(a) que se torna difícil permanecer sentado(a)." },
      { id: "GAD6", g: "GAD", t: "Ficar facilmente aborrecido(a) ou irritado(a)." },
      { id: "GAD7", g: "GAD", t: "Sentir medo como se algo horrível fosse acontecer." }
    ]
  };

  var CBI = {
    id: "cbi",
    title: "Teste de Burnout no Trabalho (CBI-19)",
    shortTitle: "Burnout CBI-19",
    subtitle: "19 itens · 3 min · Copenhagen Burnout Inventory (Kristensen et al., 2005)",
    ref: "Kristensen, T. S., Borritz, M., Villadsen, E., & Christensen, K. B. (2005). Work & Stress, 19(3), 192–207 (domínio público NFA Dinamarca). Estudos no Brasil: Rocha et al. (2020), Psicologia: Reflexão e Crítica, 33, 11 (n = 676); Moser et al. (2023), Trends in Psychiatry and Psychotherapy, 45, e20210362 (n = 1.054). Redação dos itens em português: BIVEC Open Lab.",
    scales: {
      PB: { name: "Burnout Pessoal", sub: "Fadiga física e psicológica geral" },
      WB: { name: "Burnout Relacionado ao Trabalho", sub: "Desgaste atribuído à rotina profissional" },
      CB: { name: "Burnout Relacionado a Clientes/Público", sub: "Esgotamento ao atender pessoas, alunos ou pacientes" }
    },
    optionsFreq: [
      { v: 100, l: "Sempre" },
      { v: 75,  l: "Frequentemente" },
      { v: 50,  l: "Às vezes" },
      { v: 25,  l: "Raramente" },
      { v: 0,   l: "Nunca / Quase nunca" }
    ],
    optionsDeg: [
      { v: 100, l: "Em grau muito alto" },
      { v: 75,  l: "Em grau alto" },
      { v: 50,  l: "Em certo grau" },
      { v: 25,  l: "Em grau baixo" },
      { v: 0,   l: "Em grau muito baixo" }
    ],
    items: [
      { id: "PB1", s: "PB", kind: "freq", rev: false, t: "Com que frequência você se sente cansado(a)?" },
      { id: "PB2", s: "PB", kind: "freq", rev: false, t: "Com que frequência você se sente fisicamente exausto(a)?" },
      { id: "PB3", s: "PB", kind: "freq", rev: false, t: "Com que frequência você se sente emocionalmente exausto(a)?" },
      { id: "PB4", s: "PB", kind: "freq", rev: false, t: "Com que frequência você pensa: 'Não aguento mais'?" },
      { id: "PB5", s: "PB", kind: "freq", rev: false, t: "Com que frequência você se sente esgotado(a)?" },
      { id: "PB6", s: "PB", kind: "freq", rev: false, t: "Com que frequência você se sente fraco(a) e suscetível a doenças?" },
      { id: "WB1", s: "WB", kind: "deg",  rev: false, t: "Seu trabalho é emocionalmente desgastante?" },
      { id: "WB2", s: "WB", kind: "deg",  rev: false, t: "Você se sente esgotado(a) por causa do seu trabalho?" },
      { id: "WB3", s: "WB", kind: "deg",  rev: false, t: "Seu trabalho deixa você frustrado(a)?" },
      { id: "WB4", s: "WB", kind: "freq", rev: false, t: "Você se sente esgotado(a) ao final do dia de trabalho?" },
      { id: "WB5", s: "WB", kind: "freq", rev: false, t: "Você se sente exausto(a) pela manhã só de pensar em mais um dia de trabalho?" },
      { id: "WB6", s: "WB", kind: "freq", rev: false, t: "Você sente que cada hora de trabalho é cansativa para você?" },
      { id: "WB7", s: "WB", kind: "freq", rev: true,  t: "Você tem energia suficiente para a família e os amigos durante o tempo livre?" },
      { id: "CB1", s: "CB", kind: "deg",  rev: false, t: "Você acha difícil trabalhar com clientes, pacientes, alunos ou público?" },
      { id: "CB2", s: "CB", kind: "deg",  rev: false, t: "Você acha frustrante trabalhar com clientes, pacientes, alunos ou público?" },
      { id: "CB3", s: "CB", kind: "deg",  rev: false, t: "Atender pessoas no trabalho drena a sua energia?" },
      { id: "CB4", s: "CB", kind: "deg",  rev: false, t: "Você sente que dá mais do que recebe quando trabalha com pessoas?" },
      { id: "CB5", s: "CB", kind: "freq", rev: false, t: "Você está cansado(a) de trabalhar com clientes, pacientes, alunos ou público?" },
      { id: "CB6", s: "CB", kind: "freq", rev: false, t: "Você às vezes se pergunta quanto tempo ainda conseguirá continuar trabalhando com pessoas?" }
    ]
  };

  var HOLLAND = {
    id: "holland",
    title: "Teste de Orientação Vocacional (Holland RIASEC)",
    shortTitle: "Orientação Vocacional (Holland)",
    subtitle: "30 atividades · 3–4 min · Modelo RIASEC (O*NET® Mini-IP adaptado ao Brasil)",
    ref: "Holland, J. L. (1997). Making Vocational Choices. O*NET® Mini Interest Profiler (Rounds et al., 2016, USDOL/ETA, O*NET Tools Developer License). Adaptação ao português do Brasil: BIVEC Open Lab.",
    options: [
      { v: 0, l: "Não gostaria nada" },
      { v: 1, l: "Gostaria pouco" },
      { v: 2, l: "Indiferente" },
      { v: 3, l: "Gostaria" },
      { v: 4, l: "Gostaria muito" }
    ],
    areas: {
      R: { name: "Realista", sub: "Prático, técnico, mecânico e trabalho mão na massa", uni: "Engenharia Mecânica, Agronomia, Engenharia Civil, Zootecnia", tec: "Técnico em Mecatrônica, Eletrotécnica, Automação (SENAI/IFs)" },
      I: { name: "Investigativo", sub: "Analítico, científico, pesquisa e solução de problemas complexos", uni: "Ciência de Dados, Medicina, Biologia, Física, Psicologia (Pesquisa)", tec: "Análise e Desenvolvimento de Sistemas, Biotecnologia" },
      A: { name: "Artístico", sub: "Criativo, expressivo, design, escrita e inovação visual", uni: "Design Gráfico, Arquitetura, Cinema, Publicidade, Letras", tec: "Design UX/UI, Produção Audiovisual, Fotografia" },
      S: { name: "Social", sub: "Acolhimento, ensino, saúde, orientação e impacto humano", uni: "Psicologia, Pedagogia, Enfermagem, Serviço Social, Fonoaudiologia", tec: "Técnico em Enfermagem, Mediação Escolar, Gestão Social" },
      E: { name: "Empreendedor", sub: "Liderança, negociação, vendas, gestão e estratégia", uni: "Administração, Direito, Economia, Marketing, Relações Internacionais", tec: "Gestão Comercial, Logística, Empreendedorismo Digital" },
      C: { name: "Convencional", sub: "Organizado, metódico, finanças, auditoria e controle de processos", uni: "Ciências Contábeis, Engenharia de Produção, Estatística, Atuária", tec: "Técnico em Contabilidade, Finanças, Qualidade e Processos" }
    },
    items: [
      { id: "H1",  c: "R", t: "Construir ou montar móveis e estruturas de madeira ou metal." },
      { id: "H2",  c: "I", t: "Estudar a estrutura do corpo humano ou o funcionamento de doenças." },
      { id: "H3",  c: "A", t: "Escrever livros, roteiros, crônicas ou peças teatrais." },
      { id: "H4",  c: "S", t: "Ensinar uma rotina de exercícios ou habilidades a outras pessoas." },
      { id: "H5",  c: "E", t: "Comprar e vender produtos ou negociar contratos comerciais." },
      { id: "H6",  c: "C", t: "Desenvolver uma planilha para calcular impostos e controles financeiros." },
      { id: "H7",  c: "R", t: "Consertar aparelhos eletrônicos, máquinas ou equipamentos elétricos." },
      { id: "H8",  c: "I", t: "Conduzir pesquisas científicas em laboratório ou com dados estatísticos." },
      { id: "H9",  c: "A", t: "Tocar um instrumento musical ou produzir trilhas e áudio." },
      { id: "H10", c: "S", t: "Ajudar pessoas com dificuldades emocionais ou pessoais." },
      { id: "H11", c: "E", t: "Gerenciar uma loja, equipe ou negócio próprio." },
      { id: "H12", c: "C", t: "Revisar documentos e relatórios para localizar erros numéricos ou de cadastro." },
      { id: "H13", c: "R", t: "Trabalhar ao ar livre com plantas, agricultura ou manejo ambiental." },
      { id: "H14", c: "I", t: "Analisar gráficos e estatísticas para descobrir padrões ocultos." },
      { id: "H15", c: "A", t: "Criar logotipos, ilustrações, interfaces ou projetos visuais." },
      { id: "H16", c: "S", t: "Orientar jovens ou adultos sobre carreira, estudos e saúde." },
      { id: "H17", c: "E", t: "Apresentar propostas e convencer clientes ou investidores." },
      { id: "H18", c: "C", t: "Organizar arquivos digitais, cronogramas e inventários de uma empresa." },
      { id: "H19", c: "R", t: "Operar instrumentos técnicos de precisão, drones ou máquinas industriais." },
      { id: "H20", c: "I", t: "Desenvolver um novo método ou software para resolver um problema técnico." },
      { id: "H21", c: "A", t: "Editar vídeos, fotografias ou campanhas criativas para mídia." },
      { id: "H22", c: "S", t: "Ministrar aulas, oficinas ou treinamentos em escolas e universidades." },
      { id: "H23", c: "E", t: "Liderar projetos estratégicos e coordenar metas de uma equipe." },
      { id: "H24", c: "C", t: "Acompanhar pagamentos, notas fiscais, orçamentos e auditorias." },
      { id: "H25", c: "R", t: "Fazer manutenção preventiva de veículos, redes físicas ou instalações." },
      { id: "H26", c: "I", t: "Investigar causas de fenômenos psicológicos, sociais ou biológicos." },
      { id: "H27", c: "A", t: "Projetar ambientes internos, roupas, cenários ou objetos autorais." },
      { id: "H28", c: "S", t: "Participar de ações comunitárias de cuidado, inclusão ou apoio social." },
      { id: "H29", c: "E", t: "Planejar estratégias de marketing e expansão de uma marca." },
      { id: "H30", c: "C", t: "Padronizar fluxos de trabalho e garantir conformidade com normas técnicas." }
    ]
  };

  var BF_ITEMS_PT = [
    "Preocupo-me com as coisas.","Faço amigos com facilidade.","Tenho uma imaginação vívida.","Confio nos outros.","Concluo as tarefas com sucesso.",
    "Fico com raiva facilmente.","Adoro festas grandes.","Acredito na importância da arte.","Uso os outros para os meus próprios fins.","Gosto de arrumar e manter tudo no lugar.",
    "Frequentemente me sinto triste ou desanimado(a).","Assumo a liderança das situações.","Vivencio minhas emoções intensamente.","Adoro ajudar os outros.","Cumpro as promessas que faço.",
    "Acho difícil me aproximar das pessoas.","Estou sempre ocupado(a).","Prefiro variedade em vez de rotina.","Gosto de uma boa discussão ou confronto.","Trabalho duro.",
    "Costumo exagerar nos meus impulsos ou consumos.","Adoro emoção e adrenalina.","Gosto de ler textos intelectualmente desafiadores.","Acho que sou melhor do que os outros.","Estou sempre preparado(a).",
    "Entro em pânico com facilidade.","Irradio alegria.","Tendo a apoiar posições políticas mais progressistas/liberais.","Sinto compaixão por pessoas em situação de rua.","Faço as coisas sem pensar.",
    "Temo que aconteça o pior.","Sinto-me confortável cercado(a) de pessoas.","Gosto de me deixar levar pela fantasia.","Acredito que os outros têm boas intenções.","Destaco-me no que faço.",
    "Irrito-me com facilidade.","Converso com muitas pessoas diferentes em reuniões.","Vejo beleza em coisas que outros talvez não percebam.","Trapaçeio para levar vantagem.","Frequentemente esqueço de devolver as coisas ao lugar.",
    "Sinto-me insatisfeito(a) comigo mesmo(a).","Tento liderar ou guiar os outros.","Sinto as preocupações e emoções das outras pessoas.","Preocupo-me genuinamente com os outros.","Digo a verdade.",
    "Tenho medo de chamar atenção para mim.","Estou sempre ativo(a) e em movimento.","Prefiro me manter no que já conheço.","Grito com as pessoas.","Faço mais do que se espera de mim.",
    "Raramente caio em excessos.","Busco aventuras.","Evito discussões filosóficas.","Tenho uma opinião exageradamente alta sobre mim mesmo(a).","Levo meus planos até o fim.",
    "Sinto-me sobrecarregado(a) pelos acontecimentos.","Divirto-me muito.","Acredito que não existe um certo ou errado absoluto.","Sinto compaixão por quem está em situação pior que a minha.","Tomo decisões precipitadas.",
    "Tenho medo de muitas coisas.","Evito contato com outras pessoas.","Adoro sonhar acordado(a).","Confio no que as pessoas dizem.","Lido com as tarefas com desenvoltura.",
    "Perco a paciência com facilidade.","Prefiro ficar sozinho(a).","Não gosto de poesia.","Aproveito-me dos outros.","Deixo meu quarto ou espaço em desordem.",
    "Com frequência me sinto abatido(a) ou desanimado(a).","Assumo o controle das coisas.","Raramente presto atenção às minhas reações emocionais.","Sou indiferente aos sentimentos dos outros.","Quebro as regras.",
    "Só me sinto confortável quando estou com amigos próximos.","Faço muitas atividades no meu tempo livre.","Não gosto de mudanças.","Insulto as pessoas.","Faço apenas o esforço mínimo para dar conta.",
    "Resisto facilmente às tentações.","Gosto de correr riscos sem medir muito as consequências.","Tenho dificuldade em compreender ideias abstratas.","Considero-me acima da maioria.","Perco tempo com facilidade.",
    "Sinto que sou incapaz de lidar com as situações.","Amo a vida.","Tendo a apoiar posições políticas mais conservadoras.","Não me interesso pelos problemas dos outros.","Precipito-me ao agir.",
    "Estresso-me com facilidade.","Mantenho os outros à distância.","Gosto de me perder nos meus pensamentos.","Desconfio das pessoas.","Sei como fazer as coisas acontecerem.",
    "Não me incomodo facilmente.","Evito multidões.","Não gosto de ir a museus de arte.","Atrapalho os planos dos outros.","Deixo meus pertences espalhados por todo lado.",
    "Sinto-me confortável comigo mesmo(a).","Espero que outros indiquem o caminho.","Não compreendo pessoas que ficam muito emotivas.","Não dedico tempo aos outros.","Descumpro minhas promessas.",
    "Não me incomodo em situações sociais difíceis.","Gosto de levar as coisas com calma.","Sou apegado(a) às formas convencionais.","Busco vingança quando alguém me faz mal.","Dedico pouco tempo e esforço ao meu trabalho.",
    "Sou capaz de controlar meus desejos e impulsos.","Comporto-me de forma desenfreada e impulsiva.","Não me interesso por debates teóricos ou abstratos.","Gabo-me das minhas virtudes e conquistas.","Tenho dificuldade para começar as tarefas.",
    "Mantenho a calma sob pressão.","Vejo o lado positivo da vida.","Acredito que devem ser aplicadas punições severas contra crimes.","Tento não pensar nas pessoas necessitadas.","Ajo sem pensar nas consequências."
  ];

  var BF_NEG = new Set([
    9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75,
    78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102,
    103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120
  ]);

  var BF_DOMAINS = [
    { code: "N", name: "Neuroticismo", poleLo: "Estabilidade emocional", poleHi: "Reatividade emocional", mean: 64.27, sd: 14.42,
      facets: ["Ansiedade", "Raiva / Hostilidade", "Depressão / Desânimo", "Autoconsciência", "Imoderação", "Vulnerabilidade"],
      descHi: "Maior sensibilidade a estressores, preocupações frequentes e variações emocionais intensas.",
      descMid: "Equilíbrio entre sensibilidade emocional e capacidade de recuperação diante de pressões.",
      descLo: "Estabilidade emocional elevada, calma sob pressão e baixa reatividade a imprevistos." },
    { code: "E", name: "Extroversão", poleLo: "Introversão / Reserva", poleHi: "Sociabilidade / Energia", mean: 83.42, sd: 13.09,
      facets: ["Cordialidade", "Gregarismo", "Assertividade", "Nível de Atividade", "Busca de Excitação", "Alegria"],
      descHi: "Orientação ativa para interações sociais, iniciativa, energia e expressão positiva.",
      descMid: "Flexibilidade entre momentos de sociabilidade e períodos de trabalho focado ou reserva.",
      descLo: "Preferência por ambientes tranquilos, vínculos seletivos e reflexão antes da exposição social." },
    { code: "O", name: "Abertura à Experiência", poleLo: "Pragmatismo / Rotina", poleHi: "Curiosidade / Inovação", mean: 86.62, sd: 11.17,
      facets: ["Imaginação", "Interesses Artísticos", "Emotividade", "Aventura / Variedade", "Intelecto", "Liberalismo"],
      descHi: "Forte curiosidade intelectual, sensibilidade estética e abertura a ideias e mudanças.",
      descMid: "Combinação equilibrada entre abertura à novidade e valorização de métodos práticos.",
      descLo: "Estilo objetivo, prático e voltado a procedimentos consolidados e concretos." },
    { code: "A", name: "Amabilidade", poleLo: "Ceticismo / Firmeza", poleHi: "Empatia / Cooperação", mean: 87.25, sd: 11.65,
      facets: ["Confiança", "Moralidade / Franqueza", "Altruísmo", "Cooperação", "Modéstia", "Simpatia"],
      descHi: "Postura empática, cooperativa e voltada à harmonia e ao cuidado interpessoal.",
      descMid: "Equilíbrio entre empatia e firmeza na defesa de critérios próprios.",
      descLo: "Comunicação direta, senso crítico elevado e postura competitiva ou cética." },
    { code: "C", name: "Conscienciosidade", poleLo: "Espontaneidade", poleHi: "Organização / Disciplina", mean: 88.23, sd: 13.73,
      facets: ["Autoeficácia", "Ordem", "Senso de Dever", "Esforço por Realização", "Autodisciplina", "Cautela"],
      descHi: "Elevada organização, persistência em metas, responsabilidade e planejamento cuidadoso.",
      descMid: "Boa gestão de compromissos com flexibilidade para lidar com imprevistos.",
      descLo: "Estilo espontâneo e adaptável, com menor preferência por rotinas rígidas." }
  ];

  var BIG_FIVE = {
    id: "big_five",
    title: "Teste de Personalidade Big Five (IPIP-NEO-120)",
    shortTitle: "Big Five (IPIP-NEO-120)",
    subtitle: "120 itens · 5 grandes fatores e 30 facetas · Itens de domínio público IPIP · tradução BIVEC",
    ref: "Goldberg, L. R., et al. (2006). Journal of Research in Personality, 40(1), 84–96; Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model with a 120-item public domain inventory. Journal of Research in Personality, 51, 78–89. Tradução para o português: BIVEC Open Lab, ainda sem estudo de validação publicado no Brasil. Escores T provisórios: amostra em espanhol (N = 2.518).",
    options: [
      { v: 1, l: "1 · Nada a ver comigo" },
      { v: 2, l: "2 · Pouco a ver" },
      { v: 3, l: "3 · Neutro" },
      { v: 4, l: "4 · Bastante a ver" },
      { v: 5, l: "5 · Tudo a ver comigo" }
    ],
    items: BF_ITEMS_PT.map(function (t, i) {
      var n = i + 1;
      var dIdx = i % 5;
      var fIdx = Math.floor(i / 5) % 6;
      return { id: "BF" + n, n: n, d: dIdx, f: fIdx, rev: BF_NEG.has(n), t: t };
    }),
    domains: BF_DOMAINS
  };

  global.BIVEC_TESTES_PT_DATA = {
    SATEPSI_NOTA: SATEPSI_NOTA,
    rses: RSES,
    phq_gad: PHQ_GAD,
    cbi: CBI,
    holland: HOLLAND,
    big_five: BIG_FIVE
  };
})(window);

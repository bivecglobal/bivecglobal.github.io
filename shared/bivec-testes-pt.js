/* BIVEC Open Lab — Motor Unificado dos Testes Psicológicos em Português (Brasil)
 * 100 % local no navegador (0 PII enviado), integrado a BivecInforme (PDF Grátis + Marca Branca + Word Pro),
 * exportação CSV (SPSS/Excel/Jamovi), alerta imediato CVV 188 e controle de qualidade de resposta.
 */
(function (global) {
  "use strict";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(v, d) { return v == null || isNaN(v) ? "—" : Number(v).toFixed(d == null ? 1 : d).replace(".", ","); }
  function todayBR() { return new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }); }
  function dlCsv(filename, rows) {
    var csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (c) {
        var t = String(c == null ? "" : c);
        if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = "'" + t;
        return '"' + t.replace(/"/g, '""') + '"';
      }).join(",");
    }).join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function isPro() {
    try {
      var d = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}"), n = JSON.parse(localStorage.getItem("bivec:entitlements") || "{}");
      return d.plan === "pro" || d.pro === true || n.plan === "pro" || !!n.pro_active;
    } catch (e) { return false; }
  }
  // Quien ya pagó y tiene la sesión abierta: se trae su plan para no volver a cobrarle.
  function traePlan() {
    try {
      var t = localStorage.getItem("bivec:session"); if (!t) return;
      fetch("https://api.somosbivec.com/api/me", { headers: { Authorization: "Bearer " + t } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (me) {
        var w = me && me.active_workspace; if (!w) return;
        var d = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}"); d.plan = w.plan || "free"; localStorage.setItem("bivec:report_defaults", JSON.stringify(d));
      }).catch(function () {});
    } catch (e) {}
  }
  traePlan(); if (global.addEventListener) global.addEventListener("bivec:entitlement-unlocked", traePlan);
  function openUpgrade() {
    var payload = {
      trigger: "report_edit",
      source: "informe_pt",
      feature: "Relatório Word (.docx) + Marca Branca"
    };
    if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
      global.BivecPaywall.open(payload);
      return;
    }
    var sc = document.createElement("script");
    sc.src = "/shared/bivec-paywall.js?v=20270101v494";
    sc.onload = function () {
      if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        global.BivecPaywall.open(payload);
      }
    };
    document.head.appendChild(sc);
  }
  function trackOps(ev, meta) {
    try {
      if (global.BivecOps && typeof global.BivecOps.trackOnce === "function") {
        global.BivecOps.trackOnce(ev); // la página ya dice el idioma y el test
      }
    } catch (e) {}
  }

  function calcLongstring(vals) {
    var maxR = 1, cur = 1;
    for (var i = 1; i < vals.length; i++) {
      if (vals[i] === vals[i - 1]) { cur++; if (cur > maxR) maxR = cur; } else cur = 1;
    }
    return maxR;
  }
  function calcSD(vals) {
    if (vals.length < 2) return 0;
    var m = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    var v = vals.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (vals.length - 1);
    return Math.sqrt(v);
  }

  var V = "BFE3CF", A = "FBE3A1", N = "F7C08A", R = "F2A7A0", NAVY = "1E3A5F";

  function buildReportModel(testId, spec, state, res) {
    var nombre = state.meta.name || "Anônimo";
    var edad = state.meta.age || "";
    var ambito = state.meta.ambito || "Autoconhecimento / Rastreio";
    var fichaBase = [
      ["Pessoa avaliada", nombre],
      ["Idade", edad ? edad + " anos" : ""],
      ["Data da avaliação", state.meta.fecha || todayBR()],
      ["Âmbito", ambito]
    ];
    var LIM = "Os resultados referem-se ao momento da aplicação. Um questionário de autorrelato não substitui entrevista clínica, diagnóstico profissional nem testes privativos do SATEPSI/CFP.";
    var CONF = "Documento confidencial. Deve ser entregue apenas à pessoa avaliada ou a quem ela autorizar.";

    if (testId === "rses") {
      var tot = res.total, CT = spec.cortes || [25, 29], bajo = tot <= CT[0], medio = !bajo && tot <= CT[1];
      var sug = {
        motivo: ["Rastreio de autoestima global com a Escala de Rosenberg (RSES-10) como apoio clínico, educacional ou de autoconhecimento.", "Avaliação inicial solicitada para identificar recursos de autovalorização."],
        conclu: bajo ? ["A pontuação (" + tot + "/40) situa-se na faixa baixa (<= 25), indicando autocrítica elevada ou vulnerabilidade na autovalorização que merece investigação em entrevista."] : medio ? ["A pontuação (" + tot + "/40) situa-se na faixa média (26–29), indicando autoestima funcional com oportunidades de fortalecimento."] : ["A pontuação (" + tot + "/40) situa-se na faixa elevada (30–40), sugerindo autovalorização positiva e consistente."],
        rec: bajo ? ["Explorar fatores emocionais associados (como PHQ-9 / GAD-7) e rede de apoio em entrevista.", "Estabelecer metas graduadas de autoeficácia e reaplicar a RSES-10 em 4 a 8 semanas."] : ["Manter hábitos e vínculos protetores da autovalorização atual.", "Conversar os resultados em devolutiva considerando o contexto de vida recente."]
      };
      return {
        lang: "pt", test: "rses", corto: "Relatório Autoestima Rosenberg",
        titulo: "Relatório de Avaliação de Autoestima (RSES-10)",
        sub: "Escala de Autoestima de Rosenberg — versão brasileira (Hutz & Zanon, 2011)",
        cabeza: "BIVEC Open Lab · Escala de Rosenberg (RSES-10 · PT-BR)",
        pie: "BIVEC Open Lab · somosbivec.com/pt/escala-rosenberg/ · Hutz & Zanon (2011)",
        archivo: "Relatorio_Autoestima_Rosenberg_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "BR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motivo da avaliação", b: [{ t: "texto", pide: "quem solicita a avaliação e qual objetivo deseja responder" }] },
          { h: "Instrumento e procedimento", b: [{ t: "fijo", x: "Aplicou-se a Escala de Autoestima de Rosenberg em português do Brasil (RSES-10; Hutz & Zanon, 2011; 10 itens, pontuação de 10 a 40; itens 3, 5, 8, 9 e 10 invertidos). Faixas orientativas: 10–25 baixa, 26–29 média, 30–40 elevada." }, { t: "texto", pide: "outras técnicas utilizadas: entrevista, observação, outras escalas" }] },
          { h: "Resultados", junto: 75, b: [{ t: "niveles", alt: "Pontuação RSES-10 de 10 a 40", filas: [{ n: "Autoestima global (RSES-10)", v: tot, max: 40, txt: tot + " de 40 · " + res.band, corte: CT[0], tramos: [[CT[0], R], [CT[1], A], [40, V]], sub: "Itens diretos: " + res.posSum + "/20 · Itens invertidos: " + res.negSum + "/20" }] }, { t: "nota", x: "Vermelho: baixa (<= 25). Amarelo: média (26–29). Verde: elevada (30–40)." }, { t: "fijo", n: "Leitura psicométrica:", x: res.interp }] },
          { h: "Conclusões", b: [{ t: "texto", pide: "conclusão sobre autovalorização e contexto", x: sug.conclu[0] }] },
          { h: "Recomendações", b: [{ t: "texto", pide: "passos e acompanhamento recomendados", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Alcance ético e confidencialidade", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Anexo: respostas por item", b: [{ t: "tabla", cab: ["Item", "Resposta bruta (1–4)", "Pontuação (1–4)"], an: [58, 21, 21], filas: res.rows, neg: [0] }] }
        ]
      };
    }

    if (testId === "phq_gad" || testId === "phq9" || testId === "gad7") {
      var isP = testId === "phq9", isG = testId === "gad7";
      var alto = isP ? (res.phq9 >= 10) : isG ? (res.gad7 >= 10) : (res.phq9 >= 10 || res.gad7 >= 10), item9 = isG ? 0 : res.item9;
      var rec = (item9 > 0 ? ["Avaliar diretamente o risco de autolesão/suicídio nesta consulta e pactuar plano de segurança e rede de apoio (Brasil: CVV Ligue 188, 24h gratuito)."] : []).concat(alto || item9 > 0 ? ["Realizar entrevista clínica estruturada (critérios CID-11 / DSM-5-TR).", "Investigar duração dos sintomas, prejuízo funcional, histórico de hipomania/mania e causas médicas.", "Reaplicar PHQ-9 e GAD-7 em 2 a 4 semanas para acompanhar resposta."] : ["Manter acompanhamento preventivo habitual e reaplicar se surgirem novos sintomas."]);
      var sug = {
        motivo: ["Rastreio emocional inicial para verificar frequência de sintomas depressivos e ansiosos nas últimas duas semanas.", "Acompanhamento clínico periódico de evolução sintomática."],
        conclu: (item9 > 0 ? ["A resposta positiva no item 9 requer avaliação direta imediata de segurança e acolhimento clínico."] : []).concat(alto ? ["A pontuação atinge ou supera o ponto de corte orientativo (>= 10), justificando entrevista clínica aprofundada sem constituir diagnóstico isolado."] : ["As pontuações situam-se abaixo do ponto de corte orientativo (10), indicando baixa frequência de sintomas nas últimas duas semanas."]),
        rec: rec
      };
      var filasNiv = isP
        ? [{ n: "PHQ-9 · Sintomas depressivos", v: res.phq9, max: 27, txt: res.phq9 + " de 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Ponto de corte orientativo: 10" }]
        : isG
        ? [{ n: "GAD-7 · Sintomas de ansiedade", v: res.gad7, max: 21, txt: res.gad7 + " de 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Ponto de corte orientativo: 10" }]
        : [
            { n: "PHQ-9 · Sintomas depressivos", v: res.phq9, max: 27, txt: res.phq9 + " de 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Ponto de corte orientativo: 10" },
            { n: "GAD-7 · Sintomas de ansiedade", v: res.gad7, max: 21, txt: res.gad7 + " de 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Ponto de corte orientativo: 10" },
            { n: "PHQ-ADS · Sofrimento combinado", v: res.ads, max: 48, txt: res.ads + " de 48 · " + res.adsBand, corte: 20, tramos: [[10, V], [20, A], [30, N], [48, R]], sub: "Ponto de corte orientativo: 20" }
          ];
      var resBlocks = [
        { t: "niveles", alt: isP ? "Pontuação PHQ-9" : isG ? "Pontuação GAD-7" : "Pontuações PHQ-9, GAD-7 e PHQ-ADS", filas: filasNiv },
        { t: "nota", x: "Verde: mínimo. Amarelo: leve. Laranja: moderado. Vermelho: moderadamente grave ou grave." }
      ];
      if (!isG) resBlocks.push({ t: "fijo", n: "Item 9 (ideias de morte ou autolesão):", x: spec.options[item9].l + " (" + item9 + " de 3)." + (item9 > 0 ? " Requer avaliação clínica direta." : "") });
      return {
        lang: "pt", test: "phq", corto: isP ? "Relatório PHQ-9" : isG ? "Relatório GAD-7" : "Relatório PHQ-9 e GAD-7",
        titulo: isP ? "Relatório de Rastreio — Depressão (PHQ-9)" : isG ? "Relatório de Rastreio — Ansiedade (GAD-7)" : "Relatório de Rastreio — Depressão e Ansiedade",
        sub: isP ? "PHQ-9 (Santos et al., 2013) · Últimas 2 semanas" : isG ? "GAD-7 (Moreno et al., 2016) · Últimas 2 semanas" : "PHQ-9 (Santos et al., 2013) e GAD-7 (Moreno et al., 2016) · Últimas 2 semanas",
        cabeza: isP ? "BIVEC Open Lab · PHQ-9 (PT-BR)" : isG ? "BIVEC Open Lab · GAD-7 (PT-BR)" : "BIVEC Open Lab · PHQ-9 e GAD-7 (PT-BR)",
        pie: isP ? "BIVEC Open Lab · somosbivec.com/pt/phq-9/ · Rastreio não diagnóstico" : isG ? "BIVEC Open Lab · somosbivec.com/pt/gad-7/ · Rastreio não diagnóstico" : "BIVEC Open Lab · somosbivec.com/pt/phq-gad/ · Rastreio não diagnóstico",
        archivo: (isP ? "Relatorio_PHQ9_" : isG ? "Relatorio_GAD7_" : "Relatorio_PHQ9_GAD7_") + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "BR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motivo da avaliação", b: [{ t: "texto", pide: "motivo da consulta e quem solicita o rastreio" }] },
          { h: "Instrumento e procedimento", b: [{ t: "fijo", x: isP ? "Aplicou-se o PHQ-9 (9 itens; Santos et al., 2013, UFPel), versão brasileira de uso livre gratuito (Pfizer). Avalia a frequência de sintomas depressivos nas últimas duas semanas, de 0 (nenhuma vez) a 3 (quase todos os dias)." : isG ? "Aplicou-se o GAD-7 (7 itens; Moreno et al., 2016), versão brasileira de uso livre gratuito (Pfizer). Avalia a frequência de sintomas de ansiedade nas últimas duas semanas, de 0 (nenhuma vez) a 3 (quase todos os dias)." : "Aplicaram-se o PHQ-9 (9 itens; Santos et al., 2013, UFPel) e o GAD-7 (7 itens; Moreno et al., 2016), versões brasileiras de uso livre gratuito (Pfizer). Avaliam a frequência de sintomas nas últimas duas semanas, de 0 (nenhuma vez) a 3 (quase todos os dias)." }, { t: "texto", pide: "outras técnicas usadas: entrevista clínica, observação, outras escalas" }] },
          { h: "Resultados", junto: 75, b: resBlocks },
          { h: "Análise e integração clínica", b: [{ t: "texto", pide: "integração das pontuações com a entrevista e história clínica", x: sug.conclu[0] }] },
          { h: "Recomendações e encaminhamento", b: [{ t: "texto", pide: "plano, encaminhamento e data de retorno", x: rec.join("\n"), lista: 1 }].concat(item9 > 0 ? [{ t: "fijo", n: "Apoio imediato no Brasil:", x: "CVV — Centro de Valorização da Vida: Ligue 188 (24 horas, gratuito e sigiloso) ou acesse cvv.org.br. Emergência médica: SAMU 192." }] : []) },
          { h: "Alcance ético e confidencialidade", b: [{ t: "fijo", x: "PHQ-9 e GAD-7 são escalas de rastreio de uso livre gratuito (Pfizer) e não substituem diagnóstico médico ou psicológico. " + LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Anexo: respostas por item", b: [{ t: "tabla", cab: ["Código", "Sintoma", "Resposta", "Pontos"], an: [12, 52, 24, 12], filas: res.rows, marca: spec.items.map(function (it) { return it.id === "PHQ9" && item9 > 0; }) }] }
        ]
      };
    }

    if (testId === "cbi") {
      var B = [[50, V], [75, A], [100, R]];
      var altos = res.dims.filter(function (d) { return d.score >= 50; });
      var rec = (res.dims[0].score >= 75 ? ["Oferecer avaliação voluntária de sintomas depressivos e ansiosos (ex.: PHQ-9 / GAD-7) e acolhimento psicológico."] : []).concat(altos.length ? ["Revisar carga de trabalho, pausas, horários e autonomia junto à liderança (alinhado à NR-1 / PGR de Riscos Psicossociais).", "Definir medidas organizacionais concretas com responsáveis e prazos.", "Reaplicar o CBI-19 em 3 a 6 meses para monitorar evolução."] : ["Preservar os fatores protetores atuais e monitorar anualmente ou em mudanças de função."]);
      var sug = {
        motivo: ["Avaliação preventiva de desgaste ocupacional (burnout) no trabalho atual.", "Rastreio solicitado diante de sinais de fadiga laboral ou sobrecarga percebida."],
        conclu: altos.length ? ["Identifica-se desgaste em nível de atenção em " + altos.map(function (x) { return x.name.toLowerCase(); }).join(" e ") + " (>= 50), recomendando ajustes organizacionais e recuperação ativa."] : ["As três dimensões de burnout encontram-se na faixa baixa (< 50)."],
        rec: rec
      };
      return {
        lang: "pt", test: "cbi", corto: "Relatório Burnout CBI-19",
        titulo: "Relatório de Desgaste Ocupacional (Burnout)",
        sub: "Copenhagen Burnout Inventory (Kristensen et al., 2005)",
        cabeza: "BIVEC Open Lab · Burnout CBI-19 (PT-BR)",
        pie: "BIVEC Open Lab · somosbivec.com/pt/burnout-laboral/",
        archivo: "Relatorio_Burnout_CBI19_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "BR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motivo da avaliação", b: [{ t: "texto", pide: "quem solicita e qual situação de trabalho motiva a avaliação" }] },
          { h: "Instrumento e procedimento", b: [{ t: "fijo", x: "Aplicou-se o Copenhagen Burnout Inventory (CBI-19; Kristensen et al., 2005; estudado no Brasil por Rocha et al., 2020, e Moser et al., 2023). Cada dimensão varia de 0 a 100 e é interpretada separadamente." }, { t: "texto", pide: "outras fontes: entrevista, observação do posto de trabalho" }] },
          { h: "Resultados", junto: 90, b: [{ t: "niveles", alt: "Pontuação CBI-19 de 0 a 100", filas: res.dims.map(function (d) { return { n: d.name, v: d.score, max: 100, txt: num(d.score, 1) + " · " + d.band, corte: 50, tramos: B, sub: d.sub }; }) }, { t: "nota", x: "Abaixo de 50: baixo. De 50 a 74: moderado. A partir de 75: alto. Linha tracejada = ponto de atenção (50)." }, { t: "tabla", cab: ["Dimensão", "Pontuação (0–100)", "Nível"], an: [48, 24, 28], filas: res.dims.map(function (d) { return [d.name, num(d.score, 1), d.band]; }), marca: res.dims.map(function (d) { return d.score >= 50; }), neg: [0] }] },
          { h: "Análise e conclusões", b: [{ t: "texto", pide: "conclusão sobre o desgaste e sua relação com as condições de trabalho", x: sug.conclu[0] }] },
          { h: "Recomendações e NR-1", b: [{ t: "texto", pide: "plano de ação e acompanhamento", x: rec.join("\n"), lista: 1 }] },
          { h: "Alcance ético e confidencialidade", b: [{ t: "fijo", x: "O burnout é classificado pela CID-11 (QD85) como fenômeno ocupacional, não como diagnóstico psiquiátrico. Para empresas no Brasil, este rastreio individual complementa — mas não substitui isoladamente — o gerenciamento coletivo de riscos psicossociais do PGR (NR-1 / Portaria MTE nº 1.419/2024). " + LIM }, { t: "fijo", x: CONF }] }
        ]
      };
    }

    if (testId === "holland") {
      var top3 = res.ranked.slice(0, 3);
      var sug = {
        motivo: ["Processo de orientação vocacional para explorar opções de graduação ou formação técnica no Brasil.", "Acompanhamento para confirmar ou redirecionar escolhas de carreira."],
        conclu: ["O perfil evidencia interesses predominantes nas áreas " + top3.map(function (a) { return a.name; }).join(", ") + " (código Holland " + res.code + "), compatíveis com as trilhas de formação sugeridas."],
        rec: ["Comparar matrizes curriculares (Sisu/Enem, graduação e cursos técnicos SENAI/IFs) das 3 áreas principais.", "Conversar com profissionais atuantes nessas áreas antes da escolha definitiva."]
      };
      return {
        lang: "pt", test: "voc", corto: "Relatório Vocacional Holland",
        titulo: "Relatório de Orientação Vocacional (RIASEC)",
        sub: "Interesses profissionais segundo o modelo de Holland (O*NET® Mini-IP · PT-BR)",
        cabeza: "BIVEC Open Lab · Orientação Vocacional (PT-BR)",
        pie: "BIVEC Open Lab · somosbivec.com/pt/orientacao-vocacional/ · O*NET® Mini-IP",
        archivo: "Relatorio_Vocacional_Holland_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "BR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motivo da orientação", b: [{ t: "texto", pide: "momento atual e qual decisão de estudo ou carreira deseja apoiar" }] },
          { h: "Instrumento", b: [{ t: "fijo", x: "Aplicou-se o inventário de 30 atividades baseado no O*NET® Mini Interest Profiler (modelo RIASEC de Holland), adaptado ao português do Brasil. Mede interesses e preferências, não aptidão nem rendimento acadêmico." }] },
          { h: "Resultados: Hexágono de Holland", junto: 95, b: [{ t: "holland", filas: res.ranked.map(function (a) { return { c: a.code, n: a.name, v: a.score }; }) }, { t: "fijo", n: "Código de Holland: " + res.code + ".", x: "As três áreas principais são " + top3.map(function (a) { return a.name + " (" + a.score + " de 20)"; }).join(", ") + "." }, { t: "tabla", cab: ["Área", "Pontuação", "Nível", "Perfil de interesse"], an: [24, 14, 14, 48], filas: res.ranked.map(function (a) { return [a.name + " (" + a.code + ")", a.score + " de 20", a.band, a.sub]; }), marca: res.ranked.map(function (_, i) { return i < 3; }), neg: [0] }] },
          { h: "Trilhas de formação no Brasil para explorar", b: [{ t: "tabla", cab: ["Área", "Graduação (Sisu / Universidades)", "Formação técnica / Tecnólogo"], an: [22, 42, 36], filas: top3.map(function (a) { return [a.name + " (" + a.code + ")", a.uni, a.tec]; }), neg: [0] }] },
          { h: "Conclusões", b: [{ t: "texto", pide: "síntese das opções vocacionais mais promissoras", x: sug.conclu[0] }] },
          { h: "Plano de ação", b: [{ t: "texto", pide: "passos práticos para pesquisar cursos e carreiras", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Alcance ético e créditos", b: [{ t: "fijo", x: "Os interesses evoluem com novas experiências. " + LIM }, { t: "fijo", x: CONF }, { t: "nota", x: "Inclui adaptações das O*NET® Career Exploration Tools (USDOL/ETA) sob a O*NET Tools Developer License." }] }
        ]
      };
    }

    // Big Five PT-BR
    var fuera = res.domains.filter(function (d) { return d.band !== "Médio"; });
    var sugBF = {
      motivo: ["Avaliação exploratória de traços de personalidade (Big Five) para autoconhecimento, pesquisa ou acompanhamento.", "Levantamento de perfil comportamental como apoio complementar à entrevista."],
      conclu: [fuera.length ? ("O perfil destaca variações em " + fuera.slice(0, 3).map(function (x) { return x.name + " (" + x.band.toLowerCase() + ", T " + num(x.t, 1) + ")"; }).join(", ") + ", que devem ser contextualizadas em entrevista.") : "Os cinco fatores situam-se na faixa média normativa (T 45 a 55), sem polarizações extremas."],
      rec: ["Realizar devolutiva valorizando primeiro os recursos pessoais observados no perfil.", "Integrar os traços com exemplos concretos de comportamento e história de vida."]
    };
    return {
      lang: "pt", test: "bf", corto: "Relatório Big Five (IPIP-NEO-120)",
      titulo: "Relatório de Perfil de Personalidade Big Five",
      sub: "Cinco Grandes Fatores e 30 Facetas (IPIP-NEO-120 · PT-BR)",
      cabeza: "BIVEC Open Lab · Big Five (IPIP-NEO-120 · PT-BR)",
      pie: "BIVEC Open Lab · somosbivec.com/pt/big-five/ · Domínio público IPIP",
      archivo: "Relatorio_BigFive_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
      pais: "BR", sug: sugBF, ficha: fichaBase,
      secciones: [
        { h: "Motivo da avaliação", b: [{ t: "texto", pide: "quem solicita a avaliação e qual objetivo deseja responder" }] },
        { h: "Instrumento e qualidade do protocolo", b: [{ t: "fijo", x: "Aplicou-se o inventário público IPIP-NEO-120 em tradução própria para o português do Brasil, ainda sem validação publicada (120 itens, 5 fatores e 30 facetas; Goldberg et al., 2006; Johnson, 2014). Escores T provisórios, calculados com uma amostra em espanhol (N = 2.518): servem de orientação e não de norma brasileira." }, { t: "tabla", cab: ["Indicador", "Valor", "Critério", "Status"], an: [42, 18, 22, 18], filas: [["Itens respondidos", "120 de 120", "Completo", "Conforme"], ["Respostas idênticas seguidas", String(res.maxRun), "Menos de 12", res.maxRun < 12 ? "Conforme" : "Revisar"], ["Variabilidade (IRV)", num(res.irv, 2), "0,45 a 1,95", (res.irv >= 0.45 && res.irv <= 1.95) ? "Conforme" : "Revisar"], ["Duração", res.durStr, "3 min ou mais", res.durSec >= 180 ? "Conforme" : "Rápido"]] }] },
        { h: "Resultados: Cinco Grandes Fatores", junto: 120, b: [{ t: "perfil", alt: "Perfil dos Cinco Grandes Fatores", min: 20, max: 80, centro: 50, banda: [45, 55], marcas: [30, 40, 50, 60, 70], filas: res.domains.map(function (d) { return { n: d.name + " (" + d.code + ")", izq: d.poleLo, der: d.poleHi, v: d.t, txt: "T " + num(d.t, 1) + " · " + d.band }; }) }, { t: "nota", x: "A faixa sombreada representa o intervalo médio (T 45 a 55)." }, { t: "tabla", cab: ["Fator", "Escore bruto (24–120)", "T", "Faixa"], an: [38, 24, 14, 24], filas: res.domains.map(function (d) { return [d.name + " (" + d.code + ")", String(d.raw), num(d.t, 1), d.band]; }), marca: res.domains.map(function (d) { return d.band !== "Médio"; }), neg: [0] }] },
        { h: "Interpretação por fator", b: res.domains.map(function (d) { return { t: "texto", x: d.name + " (" + d.band + ", T " + num(d.t, 1) + "): " + d.desc }; }) },
        { h: "Conclusões", b: [{ t: "texto", pide: "síntese integrativa do perfil", x: sugBF.conclu[0] }] },
        { h: "Recomendações", b: [{ t: "texto", pide: "passos sugeridos para devolutiva", x: sugBF.rec.join("\n"), lista: 1 }] },
        { h: "Alcance ético e confidencialidade", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
        { anexo: 1, h: "Anexo: 30 facetas", b: [{ t: "tabla", cab: ["Faceta", "Fator", "Bruto (4–20)", "Nível"], an: [44, 20, 18, 18], filas: res.facets.map(function (f) { return [f.code + " · " + f.name, f.dom, String(f.raw), f.band]; }), marca: res.facets.map(function (f) { return f.band !== "Médio"; }) }] }
      ]
    };
  }

  function scoreTest(testId, spec, ans, durSec) {
    if (testId === "rses") {
      var posSum = 0, negSum = 0, rows = [];
      spec.items.forEach(function (it) {
        var raw = Number(ans[it.id]);
        var scored = it.rev ? (5 - raw) : raw;
        if (it.rev) negSum += scored; else posSum += scored;
        rows.push([it.id + " · " + it.t, String(raw), String(scored)]);
      });
      var total = posSum + negSum;
      var CT = spec.cortes || [25, 29];
      var band = total <= CT[0] ? "Baixa" : total <= CT[1] ? "Média" : "Elevada";
      var color = total <= CT[0] ? "#B91C1C" : total <= CT[1] ? "#B45309" : "#0F766E";
      var interp = total <= CT[0] ? "Pontuação na faixa baixa (10–25): sugere presença de autocrítica elevada ou fragilidade na autovalorização atual. Recomenda-se acolhimento e investigação em contexto clínico." : total <= CT[1] ? "Pontuação na faixa média (26–29): indica autoestima funcional e estável, com espaço para fortalecer confiança em áreas específicas." : "Pontuação na faixa elevada (30–40): indica autovalorização positiva, respeito próprio e percepção consistente de competência pessoal.";
      return { total: total, posSum: posSum, negSum: negSum, band: band, color: color, interp: interp, rows: rows };
    }
    if (testId === "phq_gad" || testId === "phq9" || testId === "gad7") {
      var phq9 = 0, gad7 = 0, rows = [];
      spec.items.forEach(function (it) {
        var v = Number(ans[it.id]);
        if (it.g === "PHQ") phq9 += v; else gad7 += v;
        rows.push([it.id, it.t, spec.options[v].l, String(v)]);
      });
      var ads = phq9 + gad7, item9 = testId === "gad7" ? 0 : Number(ans.PHQ9 || 0);
      var phqBand = phq9 <= 4 ? "Mínimo" : phq9 <= 9 ? "Leve" : phq9 <= 14 ? "Moderado" : phq9 <= 19 ? "Moderadamente grave" : "Grave";
      var gadBand = gad7 <= 4 ? "Mínimo" : gad7 <= 9 ? "Leve" : gad7 <= 14 ? "Moderado" : "Grave";
      var adsBand = ads <= 9 ? "Mínimo" : ads <= 19 ? "Leve" : ads <= 29 ? "Moderado" : "Grave";
      return { phq9: phq9, gad7: gad7, ads: ads, item9: item9, phqBand: phqBand, gadBand: gadBand, adsBand: adsBand, rows: rows };
    }
    if (testId === "cbi") {
      var buckets = { PB: [], WB: [], CB: [] };
      spec.items.forEach(function (it) {
        var v = Number(ans[it.id]);
        if (it.rev) v = 100 - v;
        buckets[it.s].push(v);
      });
      var dims = ["PB", "WB", "CB"].map(function (k) {
        var arr = buckets[k];
        var sc = arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
        var band = sc < 50 ? "Baixo" : sc < 75 ? "Moderado" : "Alto";
        var color = sc < 50 ? "#0F766E" : sc < 75 ? "#B45309" : "#B91C1C";
        return { code: k, name: spec.scales[k].name, sub: spec.scales[k].sub, score: sc, band: band, color: color };
      });
      return { dims: dims };
    }
    if (testId === "holland") {
      var sums = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
      spec.items.forEach(function (it) { sums[it.c] += Number(ans[it.id]); });
      var ranked = Object.keys(sums).map(function (c) {
        var sc = sums[c], a = spec.areas[c];
        return { code: c, name: a.name, sub: a.sub, uni: a.uni, tec: a.tec, score: sc, band: sc >= 15 ? "Muito alto" : sc >= 11 ? "Alto" : sc >= 6 ? "Moderado" : "Baixo" };
      }).sort(function (a, b) { return b.score - a.score; });
      return { ranked: ranked, code: ranked.slice(0, 3).map(function (x) { return x.code; }).join("") };
    }
    // big_five
    var domSums = [0, 0, 0, 0, 0], facSums = {}, rawArr = [];
    spec.items.forEach(function (it) {
      var raw = Number(ans[it.id]); rawArr.push(raw);
      var sc = it.rev ? (6 - raw) : raw;
      domSums[it.d] += sc;
      var fk = it.d + "_" + it.f; facSums[fk] = (facSums[fk] || 0) + sc;
    });
    var domains = spec.domains.map(function (d, di) {
      var raw = domSums[di];
      var t = Math.round(10 * Math.max(20, Math.min(80, 50 + 10 * ((raw - d.mean) / d.sd)))) / 10;
      var band = t < 45 ? "Baixo" : t <= 55 ? "Médio" : "Alto";
      var desc = t < 45 ? d.descLo : t <= 55 ? d.descMid : d.descHi;
      return { code: d.code, name: d.name, poleLo: d.poleLo, poleHi: d.poleHi, raw: raw, t: t, band: band, desc: desc };
    });
    var facets = [];
    spec.domains.forEach(function (d, di) {
      d.facets.forEach(function (fn, fi) {
        var raw = facSums[di + "_" + fi] || 0;
        var fn2 = d.fn && d.fn[fi], ft = fn2 ? 50 + 10 * (raw - fn2[0]) / fn2[1] : null, band = (ft == null ? raw <= 10 : ft < 45) ? "Baixo" : (ft == null ? raw <= 14 : ft <= 55) ? "Médio" : "Alto";
        facets.push({ code: d.code + (fi + 1), name: fn, dom: d.name, raw: raw, band: band });
      });
    });
    var m = Math.floor(durSec / 60), s = durSec % 60;
    return { domains: domains, facets: facets, maxRun: calcLongstring(rawArr), irv: calcSD(rawArr), durSec: durSec, durStr: m + " min " + s + " s" };
  }

  function mount(rootId, testId) {
    var root = document.getElementById(rootId);
    var DATA = global.BIVEC_TESTES_PT_DATA;
    var baseSpec = DATA && (DATA[testId] || ((testId === "phq9" || testId === "gad7") ? DATA.phq_gad : null));
    if (!root || !baseSpec) return;
    var spec = (testId === "phq9" || testId === "gad7")
      ? Object.assign({}, baseSpec, { shortTitle: testId === "phq9" ? "PHQ-9" : "GAD-7", items: baseSpec.items.filter(function (it) { return it.g === (testId === "phq9" ? "PHQ" : "GAD"); }) })
      : baseSpec;
    var STORE = "bivec:pt_test_v1:" + testId;
    var state = { ans: {}, meta: { name: "", age: "", ambito: "Autoconhecimento / Rastreio" }, page: 0, rts: {}, vista: "inicio", ok: false, dona: false, pais: "", edad: "", done: false };
    try { var saved = JSON.parse(localStorage.getItem(STORE) || "null"); if (saved && !(Date.now() - saved.t < 864e5)) { localStorage.removeItem(STORE); saved = null; } if (saved && saved.ans) { state.ans = saved.ans; if (saved.meta) state.meta = saved.meta; if (saved.rts) state.rts = saved.rts; } } catch (e) {}
    var N = spec.items.length, visto = 0, avisos = 0, ultimoAviso = -25, pausa = false;

    var isApplyMode = false;
    try { isApplyMode = new URLSearchParams(location.search).get("modo") === "aplicar"; } catch (e) {}
    if (isApplyMode) {
      document.body.classList.add("quiz-mode");
      var existingBar = document.getElementById("bptApplyBar");
      if (!existingBar && root.parentNode) {
        var barEl = document.createElement("div");
        barEl.id = "bptApplyBar";
        barEl.className = "bpt-apply-bar";
        barEl.innerHTML = "<strong>" + esc(spec.shortTitle || spec.title || "Avaliação") + "</strong><span>100 % confidencial · Processado no seu navegador</span>";
        root.parentNode.insertBefore(barEl, root);
      }
    }
    // Resultado de otra persona: viaja en el propio enlace, después de #, que el navegador no envía a ningún servidor.
    var recebido = null;
    function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
    function enlaceResultado(c) {
      var a = spec.items.map(function (it) { return optsFor(it).findIndex(function (o) { return o.v === Number(state.ans[it.id]); }); }).join("");
      return location.origin + location.pathname + "#r=" + b64(JSON.stringify({ t: testId, a: a, n: state.meta.name, e: state.meta.age, m: state.meta.ambito, f: new Date().toISOString().slice(0, 10), q: [c.med, c.seg, c.rap, c.run] }));
    }
    function leeResultado() {
      var m = /^#r=([\w-]{20,1200})$/.exec(location.hash); if (!m) return;
      try {
        var d = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))), a = String(d.a || ""); if (d.t !== testId || !/^\d+$/.test(a) || a.length !== N || !/^\d{4}-\d\d-\d\d$/.test(d.f)) return;
        var R = {}; spec.items.forEach(function (it, i) { var o = optsFor(it)[Number(a[i])]; if (!o) throw 0; R[it.id] = o.v; });
        var q = (Array.isArray(d.q) ? d.q : []).map(Number), y = d.f.split("-").map(Number);
        recebido = { med: q[0] || 0, seg: q[1] || 0, rap: q[2] || 0, run: q[3] || 0, hay: q[0] > 0, mal: q[0] > 0 && (q[2] > 40 || q[3] >= (N > 60 ? 14 : N)) };
        state.ans = R; state.rts = {}; state.done = true; state.meta = { name: String(d.n || "").slice(0, 60), age: String(d.e || "").slice(0, 3), ambito: String(d.m || "").slice(0, 60) || "Autoconhecimento / Rastreio", fecha: new Date(y[0], y[1] - 1, y[2]).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }) };
      } catch (e) { recebido = null; }
    }
    function enviaResultado(btnEl, c) {
      var u = enlaceResultado(c), copia = function () { if (global.BivecCopy) global.BivecCopy(u, btnEl, "✓ Link copiado. Cole no chat"); }; trackOps("envia_resultado");
      if (navigator.share) navigator.share({ title: spec.shortTitle, url: u }).catch(function (e) { if (!e || e.name !== "AbortError") copia(); }); else copia();
    }
    function copyApplyLink(btnEl, toastEl) {
      trackOps("otros_uno");
      var cleanUrl = location.origin + location.pathname + "?modo=aplicar";
      var done = function () {
        if (toastEl) toastEl.textContent = "✓ Link copiado. Quando a pessoa terminar, ela devolve o resultado com um botão.";
      };
      if (global.BivecCopy) {
        global.BivecCopy(cleanUrl, btnEl, "✓ Link copiado", function () { done(); });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cleanUrl).then(done);
      } else {
        done();
      }
    }
    function save() { if (recebido) return; try { localStorage.setItem(STORE, JSON.stringify({ t: Date.now(), ans: state.ans, meta: state.meta, rts: state.rts })); } catch (e) {} }
    function answeredCount() { return spec.items.filter(function (it) { return state.ans[it.id] != null; }).length; }

    function optsFor(it) {
      if (testId === "cbi") return it.kind === "deg" ? spec.optionsDeg : spec.optionsFreq;
      return spec.options;
    }

    function sube() { var y = root.getBoundingClientRect().top + scrollY - 84; if (Math.abs(scrollY - y) > 4) scrollTo(0, Math.max(0, y)); }
    function render() {
      var nAns = answeredCount();
      document.body.classList.toggle("bpt-en-test", state.vista === "preg" && !state.done);
      if (state.done && nAns === N) return renderResult();
      return state.vista === "preg" ? renderPregunta() : renderInicio();
    }
    function renderInicio() {
      var nAns = answeredCount();
      root.innerHTML = '<div class="bpt-card bpt-ini bvp-plana">'
        + (isApplyMode ? '<p class="bpt-nota">Ao terminar, um botão envia seu resultado a quem pediu. Você decide se envia.</p>' : '')
        + '<dl class="bpt-datos"><div><dt>' + N + ' perguntas</dt><dd>Uma por tela</dd></div><div><dt>' + (N > 100 ? "15 a 20" : N > 25 ? "4" : N > 12 ? "3" : "2") + ' minutos</dt><dd>Progresso salvo neste aparelho</dd></div><div><dt>Privado</dt><dd>Sem nome nem e-mail</dd></div><div><dt>Relatório</dt><dd>PDF grátis ao terminar</dd></div></dl>'
        + '<details class="bpt-mas"><summary>Dados para o relatório (opcional)</summary><div class="bpt-meta-row">'
        + '<label>Nome ou apelido<input type="text" id="bptName" maxlength="60" placeholder="Anônimo" value="' + esc(state.meta.name) + '"></label>'
        + '<label>Idade<input type="number" id="bptAge" min="12" max="110" placeholder="Ex.: 28" value="' + esc(state.meta.age) + '"></label>'
        + '<label>Âmbito<select id="bptAmb">' + ["Autoconhecimento / Rastreio", "Clínico / Psicoterapia", "Pesquisa / TCC", "Organizacional / RH", "Educacional"].map(function (o) { return '<option' + (state.meta.ambito === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label></div></details>'
        + '<label class="bpt-cons" id="bptConsBox"><input type="checkbox" id="bptCons"' + (state.ok ? " checked" : "") + '><span><strong>Participo por vontade própria e vou ler cada pergunta com atenção.</strong> As respostas ficam só neste aparelho e posso parar quando quiser.</span></label>'
        + '<label class="bpt-cons bpt-dona"><input type="checkbox" id="bptDona"' + (state.dona ? " checked" : "") + '><span>Tenho 18 anos ou mais e quero somar minhas respostas à base em português para pesquisa. É opcional. Guardamos as respostas, o tempo por pergunta, o país e as faixas opcionais abaixo. Nunca seu nome nem seu IP.</span></label>'
        + '<div id="bptDonaDemo" class="bpt-meta-row" style="margin:.4rem 0 .85rem;' + (state.dona ? "" : "display:none") + '">'
        + '<label>Faixa etária (opcional)<select id="bptAgeBand"><option value="">Prefiro não informar</option>' + ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"].map(function (o) { return '<option value="' + o + '"' + (state.ageBand === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label>'
        + '<label>Sexo (opcional)<select id="bptSexCode"><option value="">Prefiro não informar</option><option value="F"' + (state.sexCode === "F" ? ' selected' : '') + '>Feminino</option><option value="M"' + (state.sexCode === "M" ? ' selected' : '') + '>Masculino</option><option value="O"' + (state.sexCode === "O" ? ' selected' : '') + '>Outro</option></select></label>'
        + '<label>Escolaridade (opcional)<select id="bptEduIsced"><option value="">Prefiro não informar</option><option value="sec"' + (state.eduIsced === "sec" ? ' selected' : '') + '>Ensino médio ou menos</option><option value="tec"' + (state.eduIsced === "tec" ? ' selected' : '') + '>Técnico / Tecnólogo</option><option value="uni"' + (state.eduIsced === "uni" ? ' selected' : '') + '>Graduação</option><option value="pos"' + (state.eduIsced === "pos" ? ' selected' : '') + '>Pós-graduação</option></select></label></div>'
        + '<p id="bptErr" class="bpt-err" role="alert"></p>'
        + '<div class="bpt-nav bpt-nav-ini"><button type="button" class="bpt-btn pri" data-act="empezar">' + (nAns ? "Continuar (" + nAns + " de " + N + ")" : "Começar o teste") + '</button>'
        + (!isApplyMode ? '<button type="button" class="bpt-btn sec" id="bptShareTop">Copiar link para outra pessoa</button><button type="button" class="bpt-btn sec" data-act="demo">Ver exemplo de resultado</button>' : '')
        + (nAns ? '<button type="button" class="bpt-link-btn" data-act="cero">Começar de novo</button>' : '') + '</div>'
        + '<p id="bptTopToast" class="bpt-toast" aria-live="polite"></p></div>';
      var shTop = document.getElementById("bptShareTop");
      if (shTop) shTop.addEventListener("click", function () { copyApplyLink(shTop, document.getElementById("bptTopToast")); });
      wireForm();
      if (global.BivecProfileCompare && !isApplyMode && (testId === "big_five" || testId === "holland")) {
        global.BivecProfileCompare.mountIncomingBanner(root, testId === "holland" ? "riasec" : "bf120", "pt");
      }
    }
    var ops = null; // las opciones que están en pantalla
    function htmlOpciones(it, cur) { return optsFor(it).map(function (o) { var sel = cur != null && Number(cur) === o.v; return '<button type="button" class="bpt-opt' + (sel ? ' sel' : '') + '" role="radio" aria-checked="' + sel + '" data-v="' + o.v + '">' + esc(o.l) + '</button>'; }).join(""); }
    function htmlSeguir(cur) { return cur != null ? '<button type="button" class="bpt-btn pri" data-act="next">Seguinte</button>' : ''; }
    /** Alto de la pregunta más larga (hasta 5 líneas): así las respuestas quedan siempre en el mismo sitio. */
    function reservaAlto() {
      var q = document.getElementById("bptQ"); if (!q) return; var c = q.cloneNode(false), m = 0; c.removeAttribute("id"); c.style.cssText = "position:absolute;visibility:hidden;min-height:0;margin:0;left:0;right:0;width:" + q.clientWidth + "px"; q.parentNode.appendChild(c);
      var tope = parseFloat(getComputedStyle(q).lineHeight) * 5 + 2; spec.items.forEach(function (x) { c.textContent = x.t; c.classList.toggle("larga", x.t.length > 110); m = Math.max(m, Math.min(tope, c.offsetHeight)); }); c.remove(); q.style.minHeight = Math.ceil(m) + "px";
    }
    var item9CrisisHtml = '<div class="bpt-crisis" role="alert"><strong>Apoio imediato e gratuito (Item 9 positivo)</strong><p>Você marcou pensamentos de se ferir ou de que seria melhor estar morto(a). Você não precisa passar por isso sozinho(a). No Brasil: ligue <a href="tel:188">188 (CVV — 24h gratuito e sigiloso)</a>, acesse <a href="https://cvv.org.br/" target="_blank" rel="noopener">cvv.org.br</a> ou SAMU <a href="tel:192">192</a>. Em Portugal: <a href="tel:1411">1411</a> ou SNS 24 <a href="tel:808242424">808 24 24 24</a>. Outros países: <a href="https://findahelpline.com/" target="_blank" rel="noopener">findahelpline.com</a>.</p></div>';
    function liveCrisisMarkup() {
      return ((testId === "phq_gad" || testId === "phq9") && Number(state.ans.PHQ9 || 0) > 0) ? item9CrisisHtml : "";
    }
    /** Pasar de pregunta cambia solo el texto, la barra y la marca. No se vuelve a dibujar la pantalla, para que nada salte. */
    function cambiaPregunta(uno, it, cur, pct) {
      uno.querySelector(".bpt-prog-top strong").textContent = state.page + 1; uno.querySelector(".bpt-prog-top>span:last-child").textContent = pct + "%";
      var b = uno.querySelector(".bpt-bar"); b.setAttribute("aria-valuenow", state.page); b.firstElementChild.style.width = pct + "%";
      var lc = document.getElementById("bptLiveCrisis");
      if (lc) { var nextCrisis = liveCrisisMarkup(); if (lc.dataset.cur !== nextCrisis) { lc.innerHTML = nextCrisis; lc.dataset.cur = nextCrisis; } }
      var h = document.getElementById("bptQ"); h.textContent = it.t; h.classList.toggle("larga", it.t.length > 110);
      var c = uno.querySelector(".bpt-opts"), o = optsFor(it);
      if (o !== ops) { c.innerHTML = htmlOpciones(it, cur); ops = o; }
      else c.querySelectorAll(".bpt-opt").forEach(function (x) { var on = cur != null && Number(cur) === Number(x.dataset.v); x.classList.toggle("sel", on); x.setAttribute("aria-checked", String(on)); });
      var n = uno.querySelector("[data-act=next]"); if (n && cur == null) n.remove(); else if (!n && cur != null) uno.querySelector(".bpt-nav").insertAdjacentHTML("beforeend", htmlSeguir(cur));
    }
    function renderPregunta() {
      var it = spec.items[state.page], cur = state.ans[it.id], pct = Math.round(state.page / N * 100);
      var uno = root.querySelector(".bpt-uno"), q;
      if (uno) {
        cambiaPregunta(uno, it, cur, pct); visto = Date.now(); pausa = false; q = document.getElementById("bptQ"); q.focus({ preventScroll: true });
        if (uno.getBoundingClientRect().top < 0 && q.getBoundingClientRect().top < 70) sube(); // solo si la pregunta quedó escondida arriba
        return;
      }
      ops = optsFor(it);
      root.innerHTML = '<div id="bptLiveCrisis">' + liveCrisisMarkup() + '</div>' + '<div class="bpt-card bpt-uno"><div class="bpt-prog"><div class="bpt-prog-top"><span>Pergunta <strong>' + (state.page + 1) + '</strong> de ' + N + '</span><span>' + pct + '%</span></div><div class="bpt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + state.page + '"><i style="width:' + pct + '%"></i></div></div>'
        + (spec.prompt ? '<p class="bpt-prompt">' + esc(spec.prompt) + '</p>' : '')
        + '<h2 class="bpt-qt" id="bptQ" tabindex="-1">' + esc(it.t) + '</h2><div class="bpt-opts" role="radiogroup" aria-labelledby="bptQ">'
        + htmlOpciones(it, cur)
        + '</div><div class="bpt-nav"><button type="button" class="bpt-btn sec" data-act="prev">Voltar</button>' + htmlSeguir(cur) + '</div></div>';
      visto = Date.now(); pausa = false; document.getElementById("bptQ").classList.toggle("larga", it.t.length > 110); reservaAlto(); sube();
      q = document.getElementById("bptQ"); if (q && state.page) q.focus({ preventScroll: true });
      root.querySelector(".bpt-uno").addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b || pausa) return;
        if (b.dataset.v != null) return responde(spec.items[state.page], Number(b.dataset.v), b);
        if (b.dataset.act === "prev") { if (state.page) state.page--; else state.vista = "inicio"; render(); } else if (b.dataset.act === "next") avanza();
      });
    }
    function responde(it, v, b) {
      if (pausa) return; pausa = true;
      trackOps("test_start", { test: testId, modo: isApplyMode ? "aplicar" : "padrao" });
      state.ans[it.id] = v; state.rts[it.id] = (state.rts[it.id] || 0) + Math.min(60000, Date.now() - visto); save();
      root.querySelectorAll(".bpt-opt").forEach(function (x) { var on = x === b; x.classList.toggle("sel", on); x.setAttribute("aria-checked", String(on)); });
      setTimeout(function () { if (vaRapido(state.page)) abreAviso(); else { pausa = false; avanza(); } }, 170);
    }
    function avanza() {
      if (state.page < N - 1) { state.page++; render(); return; }
      var f = spec.items.findIndex(function (x) { return state.ans[x.id] == null; });
      if (f >= 0) { state.page = f; render(); return; }
      state.done = true; dona(); render(); sube();
    }
    // Cada idioma guarda en su propia base: nunca se mezclan. Solo con permiso y sin nombre, edad ni dirección IP.
    var donado = "";
    function dona() {
      if (!state.dona || donado) return; var c = calidad(); donado = "…";
      var ab = state.ageBand || (function (a) { var n = Number(a); return n >= 18 && n <= 24 ? "18-24" : n >= 25 && n <= 34 ? "25-34" : n >= 35 && n <= 44 ? "35-44" : n >= 45 && n <= 54 ? "45-54" : n >= 55 && n <= 64 ? "55-64" : n >= 65 && n <= 110 ? "65+" : ""; })(state.meta.age);
      fetch("/api/ops/respuestas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: "pt", test: testId, r: spec.items.map(function (x) { return Number(state.ans[x.id]); }), ms: spec.items.map(function (x) { return Math.round(state.rts[x.id] || 0); }), avisos: avisos, adulto: true, age_band: ab || undefined, sex_code: state.sexCode || undefined, edu_isced: state.eduIsced || undefined, id: (global.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)) }) })
        .then(function (x) { return x.json(); }).then(function (x) { donado = x.ok ? "Suas respostas foram somadas à base em português. Obrigado." : "Não foi possível somar as respostas à base."; }).catch(function () { donado = "Não foi possível somar as respostas à base."; })
        .then(function () { var t = document.getElementById("bptDonado"); if (t) t.textContent = donado; });
    }
    // Las mismas reglas de los tests en español: 6 respuestas seguidas en menos de 0,95 s, 10 iguales y rápidas, o 14 iguales.
    function vaRapido(k) {
      if (avisos >= 2 || k - ultimoAviso < (N > 60 ? 20 : 6) || k < 5 || k >= N - 2) return false;
      var it = spec.items, rt = function (i) { return state.rts[it[i].id]; }, i, r = true;
      for (i = k - 5; i <= k; i++) if (!(rt(i) < 950)) { r = false; break; }
      if (r) return true;
      var igual = function (n) { if (k < n - 1) return false; for (var a = k - n + 1; a <= k; a++) if (state.ans[it[a].id] !== state.ans[it[k].id]) return false; return true; };
      if (igual(10)) { var m = []; for (i = k - 9; i <= k; i++) m.push(rt(i) || 0); m.sort(function (a, b) { return a - b; }); if (m[5] < 1600) return true; }
      return igual(14);
    }
    function abreAviso() {
      avisos++; ultimoAviso = state.page;
      var d = document.createElement("div"); d.className = "bpt-aviso"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "bptAvT");
      d.innerHTML = '<div><h2 id="bptAvT">Você está indo muito rápido</h2><p>Leia cada frase com calma. Assim o resultado mostra melhor como você é.</p><button type="button" class="bpt-btn pri" disabled>Continuar com calma</button></div>';
      document.body.appendChild(d); var b = d.querySelector("button");
      setTimeout(function () { b.disabled = false; b.focus(); }, 900);
      b.addEventListener("click", function () { d.remove(); pausa = false; avanza(); });
    }
    function calidad() {
      var t = spec.items.map(function (x) { return state.rts[x.id]; }).filter(function (x) { return x > 0; }), o = t.slice().sort(function (a, b) { return a - b; });
      var seg = Math.round(t.reduce(function (a, b) { return a + Math.min(b, 30000); }, 0) / 1000), rap = t.length ? Math.round(t.filter(function (x) { return x < 1200; }).length / t.length * 100) : 0, run = calcLongstring(spec.items.map(function (x) { return state.ans[x.id]; }));
      return { med: t.length ? o[Math.floor(o.length / 2)] : 0, seg: seg, rap: rap, run: run, hay: t.length === N, mal: t.length === N && (rap > 40 || run >= (N > 60 ? 14 : N)) };
    }

    function renderResult() {
      var cal = recebido || calidad(), durSec = cal.seg;
      var res = scoreTest(testId, spec, state.ans, durSec);
      var mod = buildReportModel(testId, spec, state, res);
      if (recebido) trackOps("resultado_recibido"); else if (cal.hay) { trackOps("test_complete"); trackOps("result_viewed"); }
      var envia = isApplyMode && !recebido;
      var cards = "", extra = "";
      var respostas = Object.assign({}, state.ans); // el ejemplo borra las respuestas después de dibujarse
      if (testId === "rses") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Autoestima Global (RSES-10)</span><strong style="color:' + res.color + '">' + res.total + ' / 40 · ' + res.band + '</strong></div><div class="bpt-kpi"><span>Itens diretos / invertidos</span><strong>' + res.posSum + '/20 · ' + res.negSum + '/20</strong></div></div><p class="bpt-interp">' + esc(res.interp) + '</p>';
      } else if (testId === "phq_gad") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Depressão)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div><div class="bpt-kpi"><span>GAD-7 (Ansiedade)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div><div class="bpt-kpi"><span>PHQ-ADS (Combinado)</span><strong>' + res.ads + ' / 48 · ' + res.adsBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "phq9") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Depressão)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "gad7") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>GAD-7 (Ansiedade)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div></div>';
      } else if (testId === "cbi") {
        cards = '<div class="bpt-kpis">' + res.dims.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + '</span><strong style="color:' + d.color + '">' + num(d.score, 1) + ' / 100 · ' + d.band + '</strong></div>'; }).join("") + '</div>';
        if (res.dims[0].score >= 75) extra = '<div class="bpt-crisis" role="alert"><strong>Atenção ao esgotamento elevado</strong><p>Se sentir sobrecarga emocional intensa, considere conversar com um profissional de saúde mental. Apoio emocional gratuito 24h no Brasil: <a href="tel:188">CVV — Ligue 188</a>.</p></div>';
      } else if (testId === "holland") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Seu Código de Holland</span><strong style="color:#0F766E;font-size:1.55rem">' + res.code + '</strong></div>' + res.ranked.slice(0, 3).map(function (a, i) { return '<div class="bpt-kpi"><span>' + (i + 1) + 'º · ' + esc(a.name) + ' (' + a.code + ')</span><strong>' + a.score + ' / 20 · ' + a.band + '</strong></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Área</th><th>Pontos</th><th>Graduação (Brasil)</th><th>Técnico / Tecnólogo</th></tr></thead><tbody>' + res.ranked.slice(0, 3).map(function (a) { return '<tr><td><strong>' + esc(a.name) + ' (' + a.code + ')</strong></td><td>' + a.score + '/20</td><td>' + esc(a.uni) + '</td><td>' + esc(a.tec) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      } else {
        cards = '<div class="bpt-kpis">' + res.domains.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + ' (' + d.code + ')</span><strong>T ' + num(d.t, 1) + ' · ' + d.band + '</strong><small>Bruto ' + d.raw + '/120</small></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Fator</th><th>T</th><th>Faixa</th><th>Síntese interpretativa</th></tr></thead><tbody>' + res.domains.map(function (d) { return '<tr><td><strong>' + esc(d.name) + '</strong></td><td>' + num(d.t, 1) + '</td><td>' + d.band + '</td><td>' + esc(d.desc) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      }

      if (recebido && extra) extra = '<div class="bpt-crisis" role="alert"><strong>' + ((testId === "phq_gad" || testId === "phq9") ? "Converse com esta pessoa hoje" : "Resultado alto de esgotamento") + '</strong><p>' + ((testId === "phq_gad" || testId === "phq9") ? "Ela marcou pensamentos de se ferir ou de morte na pergunta 9. No Brasil, o CVV atende de graça pelo 188, 24 horas." : "Vale a pena conversar com esta pessoa em breve.") + '</p></div>';
      root.innerHTML = '<div class="bpt-card bpt-res">'
        + '<div class="bpt-res-head"><h2>Resultado — ' + esc(spec.shortTitle) + '</h2><p>' + (recebido ? "Resultado que enviaram para você. Respondido em " + esc(state.meta.fecha) + "." : "Processado 100 % localmente no seu navegador (0 bytes enviados).") + '</p></div>'
        + (cal.hay ? '' : '<p class="bpt-cal">Exemplo com respostas inventadas.</p>')
        + extra
        + '<div class="bpt-actions bpt-acc1">'
        + (envia ? '<button type="button" class="bpt-btn pri" id="bptEnvia">Enviar meu resultado</button>' : '')
        + '<button type="button" class="bpt-btn ' + (envia ? "sec" : "pri") + '" id="bptOpenReport">Baixar relatório PDF / Word</button>'
        + '<button type="button" class="bpt-btn sec" id="bptXls">Baixar Excel</button>'
        + '</div>'
        + (envia ? '<p class="bpt-nota">Quem abrir o link vê todas as suas respostas. Envie só para quem pediu.</p>' : '')
        + cards
        + '<div id="bptProfileCmpSlot"></div>'
        + (cal.hay ? '<p class="bpt-cal' + (cal.mal ? ' mal' : '') + '"><strong>' + (cal.mal ? 'Interprete com cautela' : 'Respostas consistentes') + '.</strong> Tempo por pergunta: ' + num(cal.med / 1000, 1) + ' s. Respostas em menos de 1,2 s: ' + cal.rap + '%. Maior sequência igual: ' + cal.run + '.' + (cal.mal ? ' Houve muitas respostas rápidas ou iguais. Vale a pena repetir com calma.' : '') + '</p>' : '')
        + '<details class="bpt-mas"><summary>Mais opções</summary><div class="bpt-actions">'
        + '<button type="button" class="bpt-btn sec" id="bptCsv">Dados para SPSS (.csv)</button>'
        + '<button type="button" class="bpt-btn sec" id="bptReset">Refazer teste</button>'
        + '</div></details>'
        + (isApplyMode || (cal.hay && !recebido && res.item9 > 0) ? '' : '<section class="bpt-otros"><h3>Quer aplicar a outra pessoa?</h3><p>Você envia o link, ela responde no celular e devolve o resultado com um botão. Você abre e vê o relatório completo. Sem conta. Para um grupo, envie o mesmo link a todos e cada pessoa devolve o seu.</p><button type="button" class="bpt-btn sec" id="bptShareRes">Copiar link para enviar</button></section>')
        + (state.dona && cal.hay ? '<p id="bptDonado" class="bpt-toast" aria-live="polite">' + esc(donado) + '</p>' : '')
        + '<p id="bptToast" class="bpt-toast flota" role="status" aria-live="polite"></p>'
        + '<section class="bpt-otros" style="margin-top:1rem;"><h3>Continue sua avaliação</h3><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:.55rem;"><a class="bpt-btn sec" style="text-decoration:none" href="/pt/indice-bem-estar-who-5/">Índice WHO-5 (1 min) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/pt/teste-big-five-rapido/">Big Five Rápido (IPIP-50) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/pt/planos/#planes">Relatórios Word com logo e Studio ($29 / $149) →</a></div></section>'
        + '<p class="bpt-satepsi">' + esc(DATA.SATEPSI_NOTA) + '</p>'
        + '<p class="bpt-ref"><strong>Referência científica:</strong> ' + esc(spec.ref) + '</p>'
        + '</div>';
      if (global.BivecProfileCompare && !isApplyMode && !recebido && (testId === "big_five" || testId === "holland")) {
        var cmpSlot = document.getElementById("bptProfileCmpSlot");
        if (testId === "holland") {
          var hMap = {};
          res.ranked.forEach(function (a) { hMap[a.code] = a; });
          var hOrd = ["R", "I", "A", "S", "E", "C"];
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "riasec", lang: "pt", title: "Teste Vocacional Holland (RIASEC)",
            primaryMetric: "Código " + res.code,
            normNote: "O*NET Mini Interest Profiler (30 atividades) · BIVEC Open Lab",
            scores: hOrd.map(function (c) { return Math.round(((hMap[c] ? hMap[c].score : 0) / 20) * 100); }),
            labels: hOrd.map(function (c) { return hMap[c] ? hMap[c].name : c; }),
            bands: hOrd.map(function (c) { return hMap[c] ? hMap[c].band : ""; })
          });
        } else {
          var dMap = {};
          res.domains.forEach(function (d) { dMap[d.code] = d; });
          var pctRaw = function (d) { return d ? Math.max(0, Math.min(100, Math.round(((d.raw - 24) / 96) * 100))) : 50; };
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "bf120", lang: "pt", title: "Teste Big Five (IPIP-NEO-120)",
            normNote: "IPIP-NEO-120 (Goldberg / Johnson) · BIVEC Open Lab · 100% local",
            scores: [pctRaw(dMap.O), pctRaw(dMap.C), pctRaw(dMap.E), pctRaw(dMap.A), 100 - pctRaw(dMap.N)],
            labels: [dMap.O ? dMap.O.name : "Abertura", dMap.C ? dMap.C.name : "Conscienciosidade", dMap.E ? dMap.E.name : "Extroversão", dMap.A ? dMap.A.name : "Amabilidade", "Estabilidade Emocional"],
            bands: [dMap.O ? dMap.O.band : "", dMap.C ? dMap.C.band : "", dMap.E ? dMap.E.band : "", dMap.A ? dMap.A.band : "", ""]
          });
        }
      }
      // Oculta a prévia estática pré-teste para não roubar foco do botão de PDF/Word após concluir.
      if (cal.hay) { try { document.querySelectorAll(".bvc-ejemplo").forEach(function (el) { el.style.display = "none"; }); } catch (e) {} }

      // El aviso flota sobre la página, esté donde esté el botón, y se va solo.
      (function (t) { var r; new MutationObserver(function () { if (!t.textContent) return; clearTimeout(r); r = setTimeout(function () { t.textContent = ""; }, 4200); }).observe(t, { childList: true, characterData: true, subtree: true }); })(document.getElementById("bptToast"));
      document.getElementById("bptOpenReport").addEventListener("click", function () {
        if (!global.BivecInforme) { document.getElementById("bptToast").textContent = "Carregando módulo de relatório…"; return; }
        global.BivecInforme.abrir(mod, {
          directo: 1,
          pro: isPro,
          alPagar: openUpgrade,
          aviso: function (msg) { var el = document.getElementById("bptToast"); if (el) el.textContent = msg; }
        });
      });
      var bE = document.getElementById("bptEnvia"); if (bE) bE.addEventListener("click", function () { enviaResultado(bE, cal); });
      document.getElementById("bptXls").addEventListener("click", function () {
        var b = this, t = document.getElementById("bptToast"); if (!global.BivecInforme) return; b.disabled = true; t.textContent = "";
        mod.respuestas = [["Item", "Pergunta", "Resposta", "Valor"]].concat(spec.items.map(function (it) { var v = Number(respostas[it.id]), o = optsFor(it).filter(function (x) { return x.v === v; })[0]; return [it.id, it.t, o ? o.l : "", String(v)]; }));
        global.BivecInforme.excel(mod).then(function () { t.textContent = "Excel baixado."; }, function () { t.textContent = "Não foi possível gerar o Excel. Verifique sua conexão."; }).then(function () { b.disabled = false; });
      });
      document.getElementById("bptCsv").addEventListener("click", function () {
        var hdr = ["instrumento", "data", "ambito", "segundos", "mediana_ms", "pct_menos_1200ms", "sequencia_igual"].concat(spec.items.map(function (it) { return it.id; }));
        var vals = [testId, state.meta.fecha || todayBR(), state.meta.ambito, cal.seg, cal.med, cal.rap, cal.run].concat(spec.items.map(function (it) { return respostas[it.id]; }));
        dlCsv("bivec_" + testId + "_ptbr.csv", [hdr, vals]);
        trackOps("export_download", { test: testId, format: "csv" });
        document.getElementById("bptToast").textContent = "CSV baixado pronto para Excel, SPSS e Jamovi.";
      });
      var shRes = document.getElementById("bptShareRes");
      if (shRes) shRes.addEventListener("click", function () { copyApplyLink(shRes, document.getElementById("bptToast")); });
      document.getElementById("bptReset").addEventListener("click", function () {
        if (recebido) { location.href = location.pathname; return; }
        state.ans = {}; state.rts = {}; state.page = 0; state.done = false; state.vista = "inicio"; avisos = 0; ultimoAviso = -25; donado = "";
        try { localStorage.removeItem(STORE); } catch (e) {}
        try { document.querySelectorAll(".bvc-ejemplo").forEach(function (el) { el.style.display = ""; }); } catch (e) {}
        render(); root.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    function wireForm() {
      var nm = document.getElementById("bptName"), ag = document.getElementById("bptAge"), am = document.getElementById("bptAmb");
      if (nm) nm.addEventListener("input", function () { state.meta.name = nm.value.trim(); save(); });
      if (ag) ag.addEventListener("input", function () { state.meta.age = ag.value.trim(); save(); });
      if (am) am.addEventListener("change", function () { state.meta.ambito = am.value; save(); });

      var dn = document.getElementById("bptDona"), dd = document.getElementById("bptDonaDemo"), ab = document.getElementById("bptAgeBand"), sx = document.getElementById("bptSexCode"), ed = document.getElementById("bptEduIsced");
      if (dn) dn.addEventListener("change", function () { state.dona = dn.checked; if (dd) dd.style.display = dn.checked ? "" : "none"; });
      if (ab) ab.addEventListener("change", function () { state.ageBand = ab.value; });
      if (sx) sx.addEventListener("change", function () { state.sexCode = sx.value; });
      if (ed) ed.addEventListener("change", function () { state.eduIsced = ed.value; });
      var ck = document.getElementById("bptCons"); if (ck) ck.addEventListener("change", function () { state.ok = ck.checked; document.getElementById("bptConsBox").classList.remove("falta"); document.getElementById("bptErr").textContent = ""; });
      root.querySelectorAll("[data-act]").forEach(function (b) {
        b.addEventListener("click", function () {
          var act = b.dataset.act;
          if (act === "demo") {
            state.rts = {}; spec.items.forEach(function (it, i) { var o = optsFor(it); state.ans[it.id] = o[(i * 2 + 1) % o.length].v; });
            state.done = true; render(); sube(); state.ans = {}; return;
          }
          if (act === "cero") { state.ans = {}; state.rts = {}; state.page = 0; try { localStorage.removeItem(STORE); } catch (e) {} render(); return; }
          if (!state.ok) { document.getElementById("bptErr").textContent = "Marque a caixa para começar."; document.getElementById("bptConsBox").classList.add("falta"); return; }
          var f = spec.items.findIndex(function (x) { return state.ans[x.id] == null; }); state.page = f < 0 ? N - 1 : f; state.vista = "preg"; render();
        });
      });
    }

    leeResultado(); render();
    if (global.addEventListener) global.addEventListener("resize", reservaAlto);
  }

  global.BivecTestesPT = { mount: mount, scoreTest: scoreTest };
})(window);

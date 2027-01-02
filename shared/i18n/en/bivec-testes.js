/* Generado por tools/espejo/testes.py: no editar aquí. */
(function (global) {
  "use strict";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(v, d) { return v == null || isNaN(v) ? "—" : Number(v).toFixed(d == null ? 1 : d); }
  function todayBR() { return new Date().toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" }); }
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
      source: "informe_en",
      feature: "Word report (.docx) + white label"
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
    var nombre = state.meta.name || "Anonymous";
    var edad = state.meta.age || "";
    var ambito = state.meta.ambito || "Self-knowledge / Screening";
    var fichaBase = [
      ["Person assessed", nombre],
      ["Age", edad ? edad  : ""],
      ["Date of assessment", state.meta.fecha || todayBR()],
      ["Setting", ambito]
    ];
    var LIM = "These results describe the moment when the questionnaire was answered. A self-report questionnaire does not replace a clinical interview or a professional diagnosis.";
    var CONF = "Confidential document. Give it only to the person assessed or to someone they authorise.";

    if (testId === "rses") {
      var tot = res.total, CT = spec.cortes || [25, 29], bajo = tot <= CT[0], medio = !bajo && tot <= CT[1];
      var sug = {
        motivo: ["Global self-esteem screening with the Rosenberg Scale (RSES) to support clinical, educational or personal work.", "Initial assessment to identify personal strengths and resources."],
        conclu: bajo ? ["The score (" + tot + "/40) is in the low range (24 or less), which suggests strong self-criticism that is worth exploring in an interview."] : medio ? ["The score (" + tot + "/40) is in the middle range (25–35), which most adults reach."] : ["The score (" + tot + "/40) is in the high range (36–40), which suggests steady, positive self-regard."],
        rec: bajo ? ["Explore related emotional factors (for example with the PHQ-9 and GAD-7) and the person's support network.", "Set small, graded goals and repeat the scale in 4 to 8 weeks."] : ["Keep the habits and relationships that support current self-regard.", "Discuss the results in the light of recent life events."]
      };
      return {
        lang: "en", test: "rses", corto: "Rosenberg Self-Esteem Report",
        titulo: "Self-Esteem Assessment Report (RSES)",
        sub: "Rosenberg Self-Esteem Scale — original English version (Rosenberg, 1965)",
        cabeza: "BIVEC Open Lab · Rosenberg Self-Esteem Scale",
        pie: "BIVEC Open Lab · somosbivec.com/en/rosenberg-self-esteem-scale/ · Rosenberg (1965)",
        archivo: "Rosenberg_Self_Esteem_Report_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "US", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Reason for assessment", b: [{ t: "texto", pide: "who asked for the assessment and what question it should answer" }] },
          { h: "Instrument and procedure", b: [{ t: "fijo", x: "The Rosenberg Self-Esteem Scale was given in its original English version (Rosenberg, 1965; 10 items, scores from 10 to 40; items 3, 5, 8, 9 and 10 reversed). Rosenberg set no official cut-offs. The bands used here are a common convention: 10–24 low, 25–35 middle, 36–40 high." }, { t: "texto", pide: "other techniques used: interview, observation, other scales" }] },
          { h: "Results", junto: 75, b: [{ t: "niveles", alt: "RSES score from 10 to 40", filas: [{ n: "Global self-esteem (RSES)", v: tot, max: 40, txt: tot + " of 40 · " + res.band, corte: CT[0], tramos: [[CT[0], R], [CT[1], A], [40, V]], sub: "Positive items: " + res.posSum + "/20 · Reversed items: " + res.negSum + "/20" }] }, { t: "nota", x: "Red: low (24 or less). Yellow: middle (25–35). Green: high (36–40)." }, { t: "fijo", n: "Reading the score:", x: res.interp }] },
          { h: "Conclusions", b: [{ t: "texto", pide: "conclusion about self-regard and its context", x: sug.conclu[0] }] },
          { h: "Recommendations", b: [{ t: "texto", pide: "recommended steps and follow-up", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Ethical scope and confidentiality", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Appendix: answers by item", b: [{ t: "tabla", cab: ["Item", "Raw answer (1–4)", "Score (1–4)"], an: [58, 21, 21], filas: res.rows, neg: [0] }] }
        ]
      };
    }

    if (testId === "phq_gad" || testId === "phq9" || testId === "gad7") {
      var isP = testId === "phq9", isG = testId === "gad7";
      var alto = isP ? (res.phq9 >= 10) : isG ? (res.gad7 >= 10) : (res.phq9 >= 10 || res.gad7 >= 10), item9 = isG ? 0 : res.item9;
      var rec = (item9 > 0 ? ["Assess the risk of self-harm or suicide directly in this session and agree on a safety plan and support network (US and Canada: 988, call or text)."] : []).concat(alto || item9 > 0 ? ["Carry out a structured clinical interview (ICD-11 / DSM-5-TR criteria).", "Check how long symptoms have lasted, how they affect daily life, any history of mania or hypomania, and medical causes.", "Repeat the PHQ-9 and GAD-7 in 2 to 4 weeks to follow the response."] : ["Continue usual preventive care and repeat if new symptoms appear."]);
      var sug = {
        motivo: ["Initial screening of how often depressive and anxiety symptoms were present in the last two weeks.", "Regular clinical follow-up of symptoms."],
        conclu: (item9 > 0 ? ["The positive answer to item 9 calls for an immediate, direct safety assessment."] : []).concat(alto ? ["The score reaches the usual cut-off (10 or more), which justifies a fuller clinical interview. It is not a diagnosis on its own."] : ["The scores are below the usual cut-off (10), which points to a low frequency of symptoms in the last two weeks."]),
        rec: rec
      };
      var filasNiv = isP
        ? [{ n: "PHQ-9 · Depressive symptoms", v: res.phq9, max: 27, txt: res.phq9 + " of 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Usual cut-off: 10" }]
        : isG
        ? [{ n: "GAD-7 · Anxiety symptoms", v: res.gad7, max: 21, txt: res.gad7 + " of 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Usual cut-off: 10" }]
        : [
            { n: "PHQ-9 · Depressive symptoms", v: res.phq9, max: 27, txt: res.phq9 + " of 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Usual cut-off: 10" },
            { n: "GAD-7 · Anxiety symptoms", v: res.gad7, max: 21, txt: res.gad7 + " of 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Usual cut-off: 10" },
            { n: "PHQ-ADS · Combined distress", v: res.ads, max: 48, txt: res.ads + " of 48 · " + res.adsBand, corte: 20, tramos: [[10, V], [20, A], [30, N], [48, R]], sub: "Usual cut-off: 20" }
          ];
      var resBlocks = [
        { t: "niveles", alt: isP ? "PHQ-9 score" : isG ? "GAD-7 score" : "PHQ-9, GAD-7 and PHQ-ADS scores", filas: filasNiv },
        { t: "nota", x: "Green: minimal. Yellow: mild. Orange: moderate. Red: moderately severe or severe." }
      ];
      if (!isG) resBlocks.push({ t: "fijo", n: "Item 9 (thoughts of death or self-harm):", x: spec.options[item9].l + " (" + item9 + " of 3)." + (item9 > 0 ? " Needs direct clinical assessment." : "") });
      return {
        lang: "en", test: "phq", corto: isP ? "PHQ-9 Report" : isG ? "GAD-7 Report" : "PHQ-9 and GAD-7 Report",
        titulo: isP ? "Depression Screening Report (PHQ-9)" : isG ? "Anxiety Screening Report (GAD-7)" : "Depression and Anxiety Screening Report",
        sub: isP ? "PHQ-9 (Kroenke et al., 2001) · Last 2 weeks" : isG ? "GAD-7 (Spitzer et al., 2006) · Last 2 weeks" : "PHQ-9 (Kroenke et al., 2001) and GAD-7 (Spitzer et al., 2006) · Last 2 weeks",
        cabeza: isP ? "BIVEC Open Lab · PHQ-9" : isG ? "BIVEC Open Lab · GAD-7" : "BIVEC Open Lab · PHQ-9 and GAD-7",
        pie: isP ? "BIVEC Open Lab · somosbivec.com/en/phq-9-depression-test/ · Screening, not a diagnosis" : isG ? "BIVEC Open Lab · somosbivec.com/en/gad-7-anxiety-test/ · Screening, not a diagnosis" : "BIVEC Open Lab · somosbivec.com/en/phq-9-gad-7-test/ · Screening, not a diagnosis",
        archivo: (isP ? "PHQ9_Report_" : isG ? "GAD7_Report_" : "PHQ9_GAD7_Report_") + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "US", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Reason for assessment", b: [{ t: "texto", pide: "reason for the visit and who asked for the screening" }] },
          { h: "Instrument and procedure", b: [{ t: "fijo", x: isP ? "The PHQ-9 (9 items; Kroenke et al., 2001) was given in English. It is free to use and asks how often depressive symptoms were present in the last two weeks, from 0 (not at all) to 3 (nearly every day)." : isG ? "The GAD-7 (7 items; Spitzer et al., 2006) was given in English. It is free to use and asks how often anxiety symptoms were present in the last two weeks, from 0 (not at all) to 3 (nearly every day)." : "The PHQ-9 (9 items; Kroenke et al., 2001) and the GAD-7 (7 items; Spitzer et al., 2006) were given in English. Both are free to use. They ask how often each symptom was present in the last two weeks, from 0 (not at all) to 3 (nearly every day)." }, { t: "texto", pide: "other techniques used: clinical interview, observation, other scales" }] },
          { h: "Results", junto: 75, b: resBlocks },
          { h: "Clinical analysis", b: [{ t: "texto", pide: "how the scores fit with the interview and clinical history", x: sug.conclu[0] }] },
          { h: "Recommendations and referral", b: [{ t: "texto", pide: "plan, referral and return date", x: rec.join("\n"), lista: 1 }].concat(item9 > 0 ? [{ t: "fijo", n: "Immediate support:", x: "US and Canada: call or text 988. UK and Ireland: Samaritans, 116 123. Elsewhere: findahelpline.com. In an emergency, call your local emergency number." }] : []) },
          { h: "Ethical scope and confidentiality", b: [{ t: "fijo", x: "The PHQ-9 and GAD-7 are free screening tools and do not replace a medical or psychological diagnosis. " + LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Appendix: answers by item", b: [{ t: "tabla", cab: ["Code", "Symptom", "Answer", "Points"], an: [12, 52, 24, 12], filas: res.rows, marca: spec.items.map(function (it) { return it.id === "PHQ9" && item9 > 0; }) }] }
        ]
      };
    }

    if (testId === "cbi") {
      var B = [[50, V], [75, A], [100, R]];
      var altos = res.dims.filter(function (d) { return d.score >= 50; });
      var rec = (res.dims[0].score >= 75 ? ["Offer a voluntary check for depressive and anxiety symptoms (e.g. PHQ-9 and GAD-7) and psychological support."] : []).concat(altos.length ? ["Review workload, breaks, hours and autonomy with management.", "Agree on concrete changes at work, with someone responsible and a deadline.", "Repeat the CBI in 3 to 6 months to follow progress."] : ["Protect what works now and check again once a year or when the job changes."]);
      var sug = {
        motivo: ["Preventive check for burnout in the current job.", "Screening requested because of signs of fatigue or work overload."],
        conclu: altos.length ? ["There are signs of burnout to act on in " + altos.map(function (x) { return x.name.toLowerCase(); }).join(" and ") + " (50 or more). Changes at work and active recovery are recommended."] : ["All three burnout dimensions are in the low range (below 50)."],
        rec: rec
      };
      return {
        lang: "en", test: "cbi", corto: "CBI Burnout Report",
        titulo: "Job Burnout Report",
        sub: "Copenhagen Burnout Inventory (Kristensen et al., 2005)",
        cabeza: "BIVEC Open Lab · Copenhagen Burnout Inventory",
        pie: "BIVEC Open Lab · somosbivec.com/en/burnout-test-cbi/",
        archivo: "CBI_Burnout_Report_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "US", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Reason for assessment", b: [{ t: "texto", pide: "who asked for it and what work situation prompted the assessment" }] },
          { h: "Instrument and procedure", b: [{ t: "fijo", x: "The Copenhagen Burnout Inventory was given in English (CBI, 19 items; Kristensen et al., 2005). Each dimension runs from 0 to 100 and is read separately." }, { t: "texto", pide: "other sources: interview, observation of the workplace" }] },
          { h: "Results", junto: 90, b: [{ t: "niveles", alt: "CBI score from 0 to 100", filas: res.dims.map(function (d) { return { n: d.name, v: d.score, max: 100, txt: num(d.score, 1) + " · " + d.band, corte: 50, tramos: B, sub: d.sub }; }) }, { t: "nota", x: "Below 50: low. 50 to 74: moderate. 75 or more: high. Dashed line = point of attention (50)." }, { t: "tabla", cab: ["Dimension", "Score (0–100)", "Level"], an: [48, 24, 28], filas: res.dims.map(function (d) { return [d.name, num(d.score, 1), d.band]; }), marca: res.dims.map(function (d) { return d.score >= 50; }), neg: [0] }] },
          { h: "Analysis and conclusions", b: [{ t: "texto", pide: "conclusion about burnout and how it relates to working conditions", x: sug.conclu[0] }] },
          { h: "Recommendations", b: [{ t: "texto", pide: "action plan and follow-up", x: rec.join("\n"), lista: 1 }] },
          { h: "Ethical scope and confidentiality", b: [{ t: "fijo", x: "ICD-11 (QD85) classes burnout as an occupational phenomenon, not a medical condition. An individual screening adds to an employer's assessment of risks at work; it does not replace it. " + LIM }, { t: "fijo", x: CONF }] }
        ]
      };
    }

    if (testId === "holland") {
      var top3 = res.ranked.slice(0, 3);
      var sug = {
        motivo: ["Career guidance process to explore study or training options.", "Support to confirm or change a career choice."],
        conclu: ["The strongest interests are in " + top3.map(function (a) { return a.name; }).join(", ") + " (Holland code " + res.code + "), which fit the study paths suggested here."],
        rec: ["Compare course content and entry requirements in the three main areas.", "Talk to people who work in these areas before deciding."]
      };
      return {
        lang: "en", test: "voc", corto: "Holland Career Report",
        titulo: "Career Interests Report (RIASEC)",
        sub: "Career interests in Holland's model (O*NET® Mini-IP)",
        cabeza: "BIVEC Open Lab · Holland Career Interests",
        pie: "BIVEC Open Lab · somosbivec.com/en/holland-code-career-test/ · O*NET® Mini-IP",
        archivo: "Holland_Career_Report_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "US", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Reason for guidance", b: [{ t: "texto", pide: "current situation and which study or career decision this should support" }] },
          { h: "Instrument", b: [{ t: "fijo", x: "The 30 activities of the O*NET® Mini Interest Profiler (Holland's RIASEC model) were given in English. It measures interests, not ability or grades." }] },
          { h: "Results: Holland hexagon", junto: 95, b: [{ t: "holland", filas: res.ranked.map(function (a) { return { c: a.code, n: a.name, v: a.score }; }) }, { t: "fijo", n: "Holland code: " + res.code + ".", x: "The three main areas are " + top3.map(function (a) { return a.name + " (" + a.score + " of 20)"; }).join(", ") + "." }, { t: "tabla", cab: ["Area", "Score", "Level", "Interest profile"], an: [24, 14, 14, 48], filas: res.ranked.map(function (a) { return [a.name + " (" + a.code + ")", a.score + " of 20", a.band, a.sub]; }), marca: res.ranked.map(function (_, i) { return i < 3; }), neg: [0] }] },
          { h: "Study and training paths to explore", b: [{ t: "tabla", cab: ["Area", "University degrees", "Shorter training and trades"], an: [22, 42, 36], filas: top3.map(function (a) { return [a.name + " (" + a.code + ")", a.uni, a.tec]; }), neg: [0] }] },
          { h: "Conclusions", b: [{ t: "texto", pide: "summary of the most promising options", x: sug.conclu[0] }] },
          { h: "Action plan", b: [{ t: "texto", pide: "practical steps to research courses and careers", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Ethical scope and credits", b: [{ t: "fijo", x: "Interests change with new experiences. " + LIM }, { t: "fijo", x: CONF }, { t: "nota", x: "This page includes information from the O*NET® Career Exploration Tools by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the O*NET® Tools Developer License. O*NET® is a trademark of USDOL/ETA. BIVEC Open Lab has modified some of this information; USDOL/ETA has not approved, endorsed or tested these modifications." }] }
        ]
      };
    }

    // Big Five PT-BR
    var fuera = res.domains.filter(function (d) { return d.band !== "Average"; });
    var sugBF = {
      motivo: ["Exploratory assessment of personality traits (Big Five) for self-knowledge, research or follow-up.", "Personality profile to complement an interview."],
      conclu: [fuera.length ? ("The profile stands out in " + fuera.slice(0, 3).map(function (x) { return x.name + " (" + x.band.toLowerCase() + ", T " + num(x.t, 1) + ")"; }).join(", ") + ", to be read in the light of an interview.") : "All five factors are in the average range (T 45 to 55)."],
      rec: ["Start the feedback session with the person's strengths.", "Link each trait to concrete examples from daily life."]
    };
    return {
      lang: "en", test: "bf", corto: "Big Five Report (IPIP-NEO-120)",
      titulo: "Big Five Personality Profile Report",
      sub: "Five factors and 30 facets (IPIP-NEO-120)",
      cabeza: "BIVEC Open Lab · Big Five (IPIP-NEO-120)",
      pie: "BIVEC Open Lab · somosbivec.com/en/big-five-personality-test/ · IPIP public domain",
      archivo: "Big_Five_Report_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
      pais: "US", sug: sugBF, ficha: fichaBase,
      secciones: [
        { h: "Reason for assessment", b: [{ t: "texto", pide: "who asked for the assessment and what question it should answer" }] },
        { h: "Instrument and answer quality", b: [{ t: "fijo", x: "The public-domain IPIP-NEO-120 was given in its original English version (120 items, 5 factors, 30 facets; Johnson, 2014). T scores use the averages of 320,128 adults in the United States who answered online (Kajonius & Johnson, 2019). That sample was not drawn to represent the whole population." }, { t: "tabla", cab: ["Indicator", "Value", "Criterion", "Status"], an: [42, 18, 22, 18], filas: [["Items answered", "120 of 120", "Complete", "OK"], ["Identical answers in a row", String(res.maxRun), "Fewer than 12", res.maxRun < 12 ? "OK" : "Check"], ["Variability (IRV)", num(res.irv, 2), "0.45 to 1.95", (res.irv >= 0.45 && res.irv <= 1.95) ? "OK" : "Check"], ["Time taken", res.durStr, "3 min or more", res.durSec >= 180 ? "OK" : "Fast"]] }] },
        { h: "Results: the five factors", junto: 120, b: [{ t: "perfil", alt: "Big Five profile", min: 20, max: 80, centro: 50, banda: [45, 55], marcas: [30, 40, 50, 60, 70], filas: res.domains.map(function (d) { return { n: d.name + " (" + d.code + ")", izq: d.poleLo, der: d.poleHi, v: d.t, txt: "T " + num(d.t, 1) + " · " + d.band }; }) }, { t: "nota", x: "The shaded band is the average range (T 45 to 55)." }, { t: "tabla", cab: ["Factor", "Raw score (24–120)", "T", "Range"], an: [38, 24, 14, 24], filas: res.domains.map(function (d) { return [d.name + " (" + d.code + ")", String(d.raw), num(d.t, 1), d.band]; }), marca: res.domains.map(function (d) { return d.band !== "Average"; }), neg: [0] }] },
        { h: "Interpretation by factor", b: res.domains.map(function (d) { return { t: "texto", x: d.name + " (" + d.band + ", T " + num(d.t, 1) + "): " + d.desc }; }) },
        { h: "Conclusions", b: [{ t: "texto", pide: "overall summary of the profile", x: sugBF.conclu[0] }] },
        { h: "Recommendations", b: [{ t: "texto", pide: "suggested steps for the feedback session", x: sugBF.rec.join("\n"), lista: 1 }] },
        { h: "Ethical scope and confidentiality", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
        { anexo: 1, h: "Appendix: 30 facets", b: [{ t: "tabla", cab: ["Facet", "Factor", "Raw (4–20)", "Level"], an: [44, 20, 18, 18], filas: res.facets.map(function (f) { return [f.code + " · " + f.name, f.dom, String(f.raw), f.band]; }), marca: res.facets.map(function (f) { return f.band !== "Average"; }) }] }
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
      var band = total <= CT[0] ? "Low" : total <= CT[1] ? "Middle" : "High";
      var color = total <= CT[0] ? "#B91C1C" : total <= CT[1] ? "#B45309" : "#0F766E";
      var interp = total <= CT[0] ? "Low range (10–24): suggests strong self-criticism at the moment. It is worth talking about it with someone you trust or a professional." : total <= CT[1] ? "Middle range (25–35): most adults score here. You see your strengths and also your limits." : "High range (36–40): suggests steady, positive self-regard and trust in your abilities.";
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
      var phqBand = phq9 <= 4 ? "Minimal" : phq9 <= 9 ? "Mild" : phq9 <= 14 ? "Moderate" : phq9 <= 19 ? "Moderately severe" : "Severe";
      var gadBand = gad7 <= 4 ? "Minimal" : gad7 <= 9 ? "Mild" : gad7 <= 14 ? "Moderate" : "Severe";
      var adsBand = ads <= 9 ? "Minimal" : ads <= 19 ? "Mild" : ads <= 29 ? "Moderate" : "Severe";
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
        var band = sc < 50 ? "Low" : sc < 75 ? "Moderate" : "High";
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
        return { code: c, name: a.name, sub: a.sub, uni: a.uni, tec: a.tec, score: sc, band: sc >= 15 ? "Very high" : sc >= 11 ? "High" : sc >= 6 ? "Moderate" : "Low" };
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
      var band = t < 45 ? "Low" : t <= 55 ? "Average" : "High";
      var desc = t < 45 ? d.descLo : t <= 55 ? d.descMid : d.descHi;
      return { code: d.code, name: d.name, poleLo: d.poleLo, poleHi: d.poleHi, raw: raw, t: t, band: band, desc: desc };
    });
    var facets = [];
    spec.domains.forEach(function (d, di) {
      d.facets.forEach(function (fn, fi) {
        var raw = facSums[di + "_" + fi] || 0;
        var fn2 = d.fn && d.fn[fi], ft = fn2 ? 50 + 10 * (raw - fn2[0]) / fn2[1] : null, band = (ft == null ? raw <= 10 : ft < 45) ? "Low" : (ft == null ? raw <= 14 : ft <= 55) ? "Average" : "High";
        facets.push({ code: d.code + (fi + 1), name: fn, dom: d.name, raw: raw, band: band });
      });
    });
    var m = Math.floor(durSec / 60), s = durSec % 60;
    return { domains: domains, facets: facets, maxRun: calcLongstring(rawArr), irv: calcSD(rawArr), durSec: durSec, durStr: m + " min " + s + " s" };
  }

  function mount(rootId, testId) {
    var root = document.getElementById(rootId);
    var DATA = global.BIVEC_TESTES_DATA;
    var baseSpec = DATA && (DATA[testId] || ((testId === "phq9" || testId === "gad7") ? DATA.phq_gad : null));
    if (!root || !baseSpec) return;
    var spec = (testId === "phq9" || testId === "gad7")
      ? Object.assign({}, baseSpec, { shortTitle: testId === "phq9" ? "PHQ-9" : "GAD-7", items: baseSpec.items.filter(function (it) { return it.g === (testId === "phq9" ? "PHQ" : "GAD"); }) })
      : baseSpec;
    var STORE = "bivec:en_test_v1:" + testId;
    var state = { ans: {}, meta: { name: "", age: "", ambito: "Self-knowledge / Screening" }, page: 0, rts: {}, vista: "inicio", ok: false, dona: false, pais: "", edad: "", done: false };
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
        barEl.innerHTML = "<strong>" + esc(spec.shortTitle || spec.title || "Assessment") + "</strong><span>Confidential · Processed in your browser</span>";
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
        state.ans = R; state.rts = {}; state.done = true; state.meta = { name: String(d.n || "").slice(0, 60), age: String(d.e || "").slice(0, 3), ambito: String(d.m || "").slice(0, 60) || "Self-knowledge / Screening", fecha: new Date(y[0], y[1] - 1, y[2]).toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" }) };
      } catch (e) { recebido = null; }
    }
    function enviaResultado(btnEl, c) {
      var u = enlaceResultado(c), copia = function () { if (global.BivecCopy) global.BivecCopy(u, btnEl, "✓ Link copied. Paste it in the chat"); }; trackOps("envia_resultado");
      if (navigator.share) navigator.share({ title: spec.shortTitle, url: u }).catch(function (e) { if (!e || e.name !== "AbortError") copia(); }); else copia();
    }
    function copyApplyLink(btnEl, toastEl) {
      trackOps("otros_uno");
      var cleanUrl = location.origin + location.pathname + "?modo=aplicar";
      var done = function () {
        if (toastEl) toastEl.textContent = "✓ Link copied. When they finish, they send the result back with one button.";
      };
      if (global.BivecCopy) {
        global.BivecCopy(cleanUrl, btnEl, "✓ Link copied", function () { done(); });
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
        + (isApplyMode ? '<p class="bpt-nota">When you finish, a button sends your result to the person who asked. You decide whether to send it.</p>' : '')
        + '<dl class="bpt-datos"><div><dt>' + N + ' questions</dt><dd>One per screen</dd></div><div><dt>' + (N > 100 ? "15 to 20" : N > 25 ? "4" : N > 12 ? "3" : "2") + ' minutes</dt><dd>Progress saved on this device</dd></div><div><dt>Private</dt><dd>No name or email</dd></div><div><dt>Report</dt><dd>Free PDF at the end</dd></div></dl>'
        + '<details class="bpt-mas"><summary>Details for the report (optional)</summary><div class="bpt-meta-row">'
        + '<label>Name or nickname<input type="text" id="bptName" maxlength="60" placeholder="Anonymous" value="' + esc(state.meta.name) + '"></label>'
        + '<label>Age<input type="number" id="bptAge" min="12" max="110" placeholder="e.g. 28" value="' + esc(state.meta.age) + '"></label>'
        + '<label>Setting<select id="bptAmb">' + ["Self-knowledge / Screening", "Clinical / Psychotherapy", "Research / Thesis", "Workplace / HR", "Education"].map(function (o) { return '<option' + (state.meta.ambito === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label></div></details>'
        + '<label class="bpt-cons" id="bptConsBox"><input type="checkbox" id="bptCons"' + (state.ok ? " checked" : "") + '><span><strong>I am taking part freely and will read each question carefully.</strong> My answers stay on this device and I can stop at any time.</span></label>'
        + '<label class="bpt-cons bpt-dona"><input type="checkbox" id="bptDona"' + (state.dona ? " checked" : "") + '><span>I am 18 or older and want to add my answers to the English-language research dataset. This is optional. We store the answers, time per question, country, and any optional demographic band below. Never your name or IP address.</span></label>'
        + '<div id="bptDonaDemo" class="bpt-meta-row" style="margin:.4rem 0 .85rem;' + (state.dona ? "" : "display:none") + '">'
        + '<label>Age group (optional)<select id="bptAgeBand"><option value="">Prefer not to say</option>' + ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"].map(function (o) { return '<option value="' + o + '"' + (state.ageBand === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label>'
        + '<label>Sex (optional)<select id="bptSexCode"><option value="">Prefer not to say</option><option value="F"' + (state.sexCode === "F" ? ' selected' : '') + '>Female</option><option value="M"' + (state.sexCode === "M" ? ' selected' : '') + '>Male</option><option value="O"' + (state.sexCode === "O" ? ' selected' : '') + '>Other</option></select></label>'
        + '<label>Education (optional)<select id="bptEduIsced"><option value="">Prefer not to say</option><option value="sec"' + (state.eduIsced === "sec" ? ' selected' : '') + '>High school or less</option><option value="tec"' + (state.eduIsced === "tec" ? ' selected' : '') + '>Technical / Associate</option><option value="uni"' + (state.eduIsced === "uni" ? ' selected' : '') + '>University / Bachelor</option><option value="pos"' + (state.eduIsced === "pos" ? ' selected' : '') + '>Graduate (Master / PhD)</option></select></label></div>'
        + '<p id="bptErr" class="bpt-err" role="alert"></p>'
        + '<div class="bpt-nav bpt-nav-ini"><button type="button" class="bpt-btn pri" data-act="empezar">' + (nAns ? "Continue (" + nAns + " of " + N + ")" : "Start the test") + '</button>'
        + (!isApplyMode ? '<button type="button" class="bpt-btn sec" id="bptShareTop">Copy link for someone else</button><button type="button" class="bpt-btn sec" data-act="demo">See a sample result</button>' : '')
        + (nAns ? '<button type="button" class="bpt-link-btn" data-act="cero">Start over</button>' : '') + '</div>'
        + '<p id="bptTopToast" class="bpt-toast" aria-live="polite"></p></div>';
      var shTop = document.getElementById("bptShareTop");
      if (shTop) shTop.addEventListener("click", function () { copyApplyLink(shTop, document.getElementById("bptTopToast")); });
      wireForm();
      if (global.BivecProfileCompare && !isApplyMode && (testId === "big_five" || testId === "holland")) {
        global.BivecProfileCompare.mountIncomingBanner(root, testId === "holland" ? "riasec" : "bf120", "en");
      }
    }
    var ops = null; // las opciones que están en pantalla
    function htmlOpciones(it, cur) { return optsFor(it).map(function (o) { var sel = cur != null && Number(cur) === o.v; return '<button type="button" class="bpt-opt' + (sel ? ' sel' : '') + '" role="radio" aria-checked="' + sel + '" data-v="' + o.v + '">' + esc(o.l) + '</button>'; }).join(""); }
    function htmlSeguir(cur) { return cur != null ? '<button type="button" class="bpt-btn pri" data-act="next">Next</button>' : ''; }
    /** Alto de la pregunta más larga (hasta 5 líneas): así las respuestas quedan siempre en el mismo sitio. */
    function reservaAlto() {
      var q = document.getElementById("bptQ"); if (!q) return; var c = q.cloneNode(false), m = 0; c.removeAttribute("id"); c.style.cssText = "position:absolute;visibility:hidden;min-height:0;margin:0;left:0;right:0;width:" + q.clientWidth + "px"; q.parentNode.appendChild(c);
      var tope = parseFloat(getComputedStyle(q).lineHeight) * 5 + 2; spec.items.forEach(function (x) { c.textContent = x.t; c.classList.toggle("larga", x.t.length > 110); m = Math.max(m, Math.min(tope, c.offsetHeight)); }); c.remove(); q.style.minHeight = Math.ceil(m) + "px";
    }
    var item9CrisisHtml = '<div class="bpt-crisis" role="alert"><strong>Free help, right now</strong><p>You marked thoughts of hurting yourself or of being better off dead. You do not have to go through this alone. In the US and Canada, <a href="tel:988">call or text 988</a>. In the UK and Ireland, call the Samaritans on <a href="tel:116123">116 123</a>. In Australia, call Lifeline on <a href="tel:131114">13 11 14</a>. Elsewhere, find a free line at <a href="https://findahelpline.com/" target="_blank" rel="noopener">findahelpline.com</a>. If you are in danger, call your local emergency number.</p></div>';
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
      root.innerHTML = '<div id="bptLiveCrisis">' + liveCrisisMarkup() + '</div>' + '<div class="bpt-card bpt-uno"><div class="bpt-prog"><div class="bpt-prog-top"><span>Question <strong>' + (state.page + 1) + '</strong> of ' + N + '</span><span>' + pct + '%</span></div><div class="bpt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + state.page + '"><i style="width:' + pct + '%"></i></div></div>'
        + (spec.prompt ? '<p class="bpt-prompt">' + esc(spec.prompt) + '</p>' : '')
        + '<h2 class="bpt-qt" id="bptQ" tabindex="-1">' + esc(it.t) + '</h2><div class="bpt-opts" role="radiogroup" aria-labelledby="bptQ">'
        + htmlOpciones(it, cur)
        + '</div><div class="bpt-nav"><button type="button" class="bpt-btn sec" data-act="prev">Back</button>' + htmlSeguir(cur) + '</div></div>';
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
      fetch("/api/ops/respuestas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: "en", test: testId, r: spec.items.map(function (x) { return Number(state.ans[x.id]); }), ms: spec.items.map(function (x) { return Math.round(state.rts[x.id] || 0); }), avisos: avisos, adulto: true, age_band: ab || undefined, sex_code: state.sexCode || undefined, edu_isced: state.eduIsced || undefined, id: (global.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)) }) })
        .then(function (x) { return x.json(); }).then(function (x) { donado = x.ok ? "Your answers were added to the English dataset. Thank you." : "Your answers could not be added to the dataset."; }).catch(function () { donado = "Your answers could not be added to the dataset."; })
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
      d.innerHTML = '<div><h2 id="bptAvT">You are going very fast</h2><p>Take a moment to read each question. Your result will describe you better.</p><button type="button" class="bpt-btn pri" disabled>Continue calmly</button></div>';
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
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Global self-esteem (RSES)</span><strong style="color:' + res.color + '">' + res.total + ' / 40 · ' + res.band + '</strong></div><div class="bpt-kpi"><span>Positive / reversed items</span><strong>' + res.posSum + '/20 · ' + res.negSum + '/20</strong></div></div><p class="bpt-interp">' + esc(res.interp) + '</p>';
      } else if (testId === "phq_gad") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Depression)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div><div class="bpt-kpi"><span>GAD-7 (Anxiety)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div><div class="bpt-kpi"><span>PHQ-ADS (Combined)</span><strong>' + res.ads + ' / 48 · ' + res.adsBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "phq9") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Depression)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "gad7") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>GAD-7 (Anxiety)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div></div>';
      } else if (testId === "cbi") {
        cards = '<div class="bpt-kpis">' + res.dims.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + '</span><strong style="color:' + d.color + '">' + num(d.score, 1) + ' / 100 · ' + d.band + '</strong></div>'; }).join("") + '</div>';
        if (res.dims[0].score >= 75) extra = '<div class="bpt-crisis" role="alert"><strong>Your exhaustion score is high</strong><p>If you feel overwhelmed, consider talking to a health professional. Free emotional support: <a href="tel:988">988</a> in the US and Canada, <a href="tel:116123">116 123</a> in the UK and Ireland.</p></div>';
      } else if (testId === "holland") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Your Holland code</span><strong style="color:#0F766E;font-size:1.55rem">' + res.code + '</strong></div>' + res.ranked.slice(0, 3).map(function (a, i) { return '<div class="bpt-kpi"><span>' + (i + 1) + ' · ' + esc(a.name) + ' (' + a.code + ')</span><strong>' + a.score + ' / 20 · ' + a.band + '</strong></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Area</th><th>Points</th><th>University degrees</th><th>Shorter training and trades</th></tr></thead><tbody>' + res.ranked.slice(0, 3).map(function (a) { return '<tr><td><strong>' + esc(a.name) + ' (' + a.code + ')</strong></td><td>' + a.score + '/20</td><td>' + esc(a.uni) + '</td><td>' + esc(a.tec) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      } else {
        cards = '<div class="bpt-kpis">' + res.domains.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + ' (' + d.code + ')</span><strong>T ' + num(d.t, 1) + ' · ' + d.band + '</strong><small>Raw ' + d.raw + '/120</small></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Factor</th><th>T</th><th>Range</th><th>What it means</th></tr></thead><tbody>' + res.domains.map(function (d) { return '<tr><td><strong>' + esc(d.name) + '</strong></td><td>' + num(d.t, 1) + '</td><td>' + d.band + '</td><td>' + esc(d.desc) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      }

      if (recebido && extra) extra = '<div class="bpt-crisis" role="alert"><strong>' + ((testId === "phq_gad" || testId === "phq9") ? "Talk to this person today" : "High burnout result") + '</strong><p>' + ((testId === "phq_gad" || testId === "phq9") ? "They reported thoughts of death or of hurting themselves in question 9. In the US and Canada, call or text 988, free, 24 hours. In other countries: findahelpline.com." : "It is worth talking to this person soon.") + '</p></div>';
      root.innerHTML = '<div class="bpt-card bpt-res">'
        + '<div class="bpt-res-head"><h2>Result: ' + esc(spec.shortTitle) + '</h2><p>' + (recebido ? "Result sent to you. Answered on " + esc(state.meta.fecha) + "." : "Scored in your browser.") + '</p></div>'
        + (cal.hay ? '' : '<p class="bpt-cal">Sample with made-up answers.</p>')
        + extra
        + '<div class="bpt-actions bpt-acc1">'
        + (envia ? '<button type="button" class="bpt-btn pri" id="bptEnvia">Send my result</button>' : '')
        + '<button type="button" class="bpt-btn ' + (envia ? "sec" : "pri") + '" id="bptOpenReport">Download PDF / Word report</button>'
        + '<button type="button" class="bpt-btn sec" id="bptXls">Download Excel</button>'
        + '</div>'
        + (envia ? '<p class="bpt-nota">Anyone who opens the link sees all your answers. Send it only to the person who asked.</p>' : '')
        + cards
        + '<div id="bptProfileCmpSlot"></div>'
        + (cal.hay ? '<p class="bpt-cal' + (cal.mal ? ' mal' : '') + '"><strong>' + (cal.mal ? 'Read this result with caution' : 'Consistent answers') + '.</strong> Time per question: ' + num(cal.med / 1000, 1) + ' s. Answers under 1.2 s: ' + cal.rap + '%. Longest identical run: ' + cal.run + '.' + (cal.mal ? ' Many answers were very fast or identical. It is worth repeating the test calmly.' : '') + '</p>' : '')
        + '<details class="bpt-mas"><summary>More options</summary><div class="bpt-actions">'
        + '<button type="button" class="bpt-btn sec" id="bptCsv">Data for SPSS (.csv)</button>'
        + '<button type="button" class="bpt-btn sec" id="bptReset">Take it again</button>'
        + '</div></details>'
        + (isApplyMode || (cal.hay && !recebido && res.item9 > 0) ? '' : '<section class="bpt-otros"><h3>Want to give it to someone else?</h3><p>You send the link, they answer on their phone and send the result back with one button. You open it and see the full report. No account needed. For a group, send everyone the same link and each person sends back their own.</p><button type="button" class="bpt-btn sec" id="bptShareRes">Copy link to send</button></section>')
        + (state.dona && cal.hay ? '<p id="bptDonado" class="bpt-toast" aria-live="polite">' + esc(donado) + '</p>' : '')
        + '<p id="bptToast" class="bpt-toast flota" role="status" aria-live="polite"></p>'
        + '<section class="bpt-otros" style="margin-top:1rem;"><h3>Continue your exploration</h3><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:.55rem;"><a class="bpt-btn sec" style="text-decoration:none" href="/en/who-5-well-being-index/">WHO-5 Well-Being (1 min) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/en/big-five-50-short-test/">Big Five Short (IPIP-50) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/en/plans/#planes">Branded Word reports &amp; Studio ($29 / $149) →</a></div></section>'
        + '<p class="bpt-satepsi">' + esc(DATA.SATEPSI_NOTA) + '</p>'
        + '<p class="bpt-ref"><strong>Reference:</strong> ' + esc(spec.ref) + '</p>'
        + '</div>';
      if (global.BivecProfileCompare && !isApplyMode && !recebido && (testId === "big_five" || testId === "holland")) {
        var cmpSlot = document.getElementById("bptProfileCmpSlot");
        if (testId === "holland") {
          var hMap = {};
          res.ranked.forEach(function (a) { hMap[a.code] = a; });
          var hOrd = ["R", "I", "A", "S", "E", "C"];
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "riasec", lang: "en", title: "Holland Code Career Test (RIASEC)",
            primaryMetric: "Code " + res.code,
            normNote: "O*NET Mini Interest Profiler (30 items) · BIVEC Open Lab",
            scores: hOrd.map(function (c) { return Math.round(((hMap[c] ? hMap[c].score : 0) / 20) * 100); }),
            labels: hOrd.map(function (c) { return hMap[c] ? hMap[c].name : c; }),
            bands: hOrd.map(function (c) { return hMap[c] ? hMap[c].band : ""; })
          });
        } else {
          var dMap = {};
          res.domains.forEach(function (d) { dMap[d.code] = d; });
          var pctRaw = function (d) { return d ? Math.max(0, Math.min(100, Math.round(((d.raw - 24) / 96) * 100))) : 50; };
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "bf120", lang: "en", title: "Big Five Personality Test (IPIP-NEO-120)",
            normNote: "IPIP-NEO-120 (Goldberg / Johnson) · BIVEC Open Lab · 100% local",
            scores: [pctRaw(dMap.O), pctRaw(dMap.C), pctRaw(dMap.E), pctRaw(dMap.A), 100 - pctRaw(dMap.N)],
            labels: [dMap.O ? dMap.O.name : "Openness", dMap.C ? dMap.C.name : "Conscientiousness", dMap.E ? dMap.E.name : "Extraversion", dMap.A ? dMap.A.name : "Agreeableness", "Emotional Stability"],
            bands: [dMap.O ? dMap.O.band : "", dMap.C ? dMap.C.band : "", dMap.E ? dMap.E.band : "", dMap.A ? dMap.A.band : "", ""]
          });
        }
      }
      // Oculta a prévia estática pré-teste para não roubar foco do botão de PDF/Word após concluir.
      if (cal.hay) { try { document.querySelectorAll(".bvc-ejemplo").forEach(function (el) { el.style.display = "none"; }); } catch (e) {} }

      // El aviso flota sobre la página, esté donde esté el botón, y se va solo.
      (function (t) { var r; new MutationObserver(function () { if (!t.textContent) return; clearTimeout(r); r = setTimeout(function () { t.textContent = ""; }, 4200); }).observe(t, { childList: true, characterData: true, subtree: true }); })(document.getElementById("bptToast"));
      document.getElementById("bptOpenReport").addEventListener("click", function () {
        if (!global.BivecInforme) { document.getElementById("bptToast").textContent = "Loading the report…"; return; }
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
        mod.respuestas = [["Item", "Question", "Answer", "Value"]].concat(spec.items.map(function (it) { var v = Number(respostas[it.id]), o = optsFor(it).filter(function (x) { return x.v === v; })[0]; return [it.id, it.t, o ? o.l : "", String(v)]; }));
        global.BivecInforme.excel(mod).then(function () { t.textContent = "Excel downloaded."; }, function () { t.textContent = "The Excel file could not be created. Check your connection."; }).then(function () { b.disabled = false; });
      });
      document.getElementById("bptCsv").addEventListener("click", function () {
        var hdr = ["instrument", "date", "setting", "seconds", "median_ms", "pct_under_1200ms", "max_identical_run"].concat(spec.items.map(function (it) { return it.id; }));
        var vals = [testId, state.meta.fecha || todayBR(), state.meta.ambito, cal.seg, cal.med, cal.rap, cal.run].concat(spec.items.map(function (it) { return respostas[it.id]; }));
        dlCsv("bivec_" + testId + "_en.csv", [hdr, vals]);
        trackOps("export_download", { test: testId, format: "csv" });
        document.getElementById("bptToast").textContent = "CSV downloaded, ready for Excel, SPSS and Jamovi.";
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
          if (!state.ok) { document.getElementById("bptErr").textContent = "Tick the box to start."; document.getElementById("bptConsBox").classList.add("falta"); return; }
          var f = spec.items.findIndex(function (x) { return state.ans[x.id] == null; }); state.page = f < 0 ? N - 1 : f; state.vista = "preg"; render();
        });
      });
    }

    leeResultado(); render();
    if (global.addEventListener) global.addEventListener("resize", reservaAlto);
  }

  global.BivecTestes = { mount: mount, scoreTest: scoreTest };
})(window);

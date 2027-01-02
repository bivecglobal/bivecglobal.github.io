/* Generado por tools/espejo/testes.py: no editar aquí. */
(function (global) {
  "use strict";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(v, d) { return v == null || isNaN(v) ? "—" : Number(v).toFixed(d == null ? 1 : d).replace(".", ","); }
  function todayBR() { return new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }); }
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
      source: "informe_fr",
      feature: "Rapport Word (.docx) + marque blanche"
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
    var nombre = state.meta.name || "Anonyme";
    var edad = state.meta.age || "";
    var ambito = state.meta.ambito || "Connaissance de soi / Dépistage";
    var fichaBase = [
      ["Personne évaluée", nombre],
      ["Âge", edad ? edad + " ans" : ""],
      ["Date de l'évaluation", state.meta.fecha || todayBR()],
      ["Contexte", ambito]
    ];
    var LIM = "Les résultats décrivent le moment de la passation. Un questionnaire d'auto-évaluation ne remplace ni un entretien clinique ni un diagnostic professionnel.";
    var CONF = "Document confidentiel. À remettre uniquement à la personne évaluée ou à quelqu'un qu'elle autorise.";

    if (testId === "rses") {
      var tot = res.total, CT = spec.cortes || [25, 29], bajo = tot <= CT[0], medio = !bajo && tot <= CT[1];
      var sug = {
        motivo: ["Dépistage de l'estime de soi globale avec l'échelle de Rosenberg (EES-10), en appui à un travail clinique, éducatif ou personnel.", "Évaluation initiale pour repérer les ressources personnelles."],
        conclu: bajo ? ["Le score (" + tot + "/40) se situe dans la zone basse (30 ou moins), ce qui suggère une forte autocritique à explorer en entretien."] : medio ? ["Le score (" + tot + "/40) se situe dans la zone moyenne (31–34)."] : ["Le score (" + tot + "/40) se situe dans la zone haute (35–40), ce qui suggère un regard positif et stable sur soi."],
        rec: bajo ? ["Explorer les facteurs émotionnels associés (par exemple avec le PHQ-9 et le GAD-7) et le réseau de soutien.", "Fixer de petits objectifs progressifs et refaire l'échelle dans 4 à 8 semaines."] : ["Entretenir les habitudes et les liens qui soutiennent l'estime de soi actuelle.", "Discuter les résultats à la lumière des événements récents."]
      };
      return {
        lang: "fr", test: "rses", corto: "Rapport Estime de soi Rosenberg",
        titulo: "Rapport d'évaluation de l'estime de soi (EES-10)",
        sub: "Échelle d'estime de soi de Rosenberg — version française (Vallières et Vallerand, 1990)",
        cabeza: "BIVEC Open Lab · Échelle de Rosenberg (EES-10)",
        pie: "BIVEC Open Lab · somosbivec.com/fr/echelle-estime-de-soi-rosenberg/ · Vallières et Vallerand (1990)",
        archivo: "Rapport_Estime_de_soi_Rosenberg_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "FR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motif de l'évaluation", b: [{ t: "texto", pide: "qui demande l'évaluation et à quelle question elle doit répondre" }] },
          { h: "Instrument et procédure", b: [{ t: "fijo", x: "L'échelle d'estime de soi de Rosenberg a été proposée dans sa version française (Vallières et Vallerand, 1990 ; 10 items, score de 10 à 40 ; items 3, 5, 8, 9 et 10 inversés). Repères d'usage courant en français : 30 ou moins, bas ; 31–34, moyen ; 35–40, haut." }, { t: "texto", pide: "autres techniques utilisées : entretien, observation, autres échelles" }] },
          { h: "Résultats", junto: 75, b: [{ t: "niveles", alt: "Score EES-10 de 10 à 40", filas: [{ n: "Estime de soi globale (EES-10)", v: tot, max: 40, txt: tot + " sur 40 · " + res.band, corte: CT[0], tramos: [[CT[0], R], [CT[1], A], [40, V]], sub: "Items directs : " + res.posSum + "/20 · Items inversés : " + res.negSum + "/20" }] }, { t: "nota", x: "Rouge : bas (30 ou moins). Jaune : moyen (31–34). Vert : haut (35–40)." }, { t: "fijo", n: "Lecture du score :", x: res.interp }] },
          { h: "Conclusions", b: [{ t: "texto", pide: "conclusion sur l'estime de soi et son contexte", x: sug.conclu[0] }] },
          { h: "Recommandations", b: [{ t: "texto", pide: "étapes et suivi recommandés", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Portée éthique et confidentialité", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Annexe : réponses par item", b: [{ t: "tabla", cab: ["Item", "Réponse brute (1–4)", "Score (1–4)"], an: [58, 21, 21], filas: res.rows, neg: [0] }] }
        ]
      };
    }

    if (testId === "phq_gad" || testId === "phq9" || testId === "gad7") {
      var isP = testId === "phq9", isG = testId === "gad7";
      var alto = isP ? (res.phq9 >= 10) : isG ? (res.gad7 >= 10) : (res.phq9 >= 10 || res.gad7 >= 10), item9 = isG ? 0 : res.item9;
      var rec = (item9 > 0 ? ["Évaluer directement le risque suicidaire pendant cette consultation et convenir d'un plan de sécurité et d'un réseau de soutien (France : 3114, 24 h/24, gratuit)."] : []).concat(alto || item9 > 0 ? ["Mener un entretien clinique structuré (critères CIM-11 / DSM-5-TR).", "Explorer la durée des symptômes, leur retentissement, les antécédents de manie ou d'hypomanie et les causes médicales.", "Refaire le PHQ-9 et le GAD-7 dans 2 à 4 semaines pour suivre l'évolution."] : ["Poursuivre le suivi préventif habituel et refaire le questionnaire si de nouveaux symptômes apparaissent."]);
      var sug = {
        motivo: ["Dépistage initial de la fréquence des symptômes dépressifs et anxieux des deux dernières semaines.", "Suivi clinique régulier des symptômes."],
        conclu: (item9 > 0 ? ["La réponse positive à l'item 9 demande une évaluation directe et immédiate de la sécurité."] : []).concat(alto ? ["Le score atteint le seuil habituel (10 ou plus), ce qui justifie un entretien clinique approfondi. Ce n'est pas un diagnostic à lui seul."] : ["Les scores sont sous le seuil habituel (10), ce qui indique une faible fréquence de symptômes ces deux dernières semaines."]),
        rec: rec
      };
      var filasNiv = isP
        ? [{ n: "PHQ-9 · Symptômes dépressifs", v: res.phq9, max: 27, txt: res.phq9 + " sur 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Seuil habituel : 10" }]
        : isG
        ? [{ n: "GAD-7 · Symptômes anxieux", v: res.gad7, max: 21, txt: res.gad7 + " sur 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Seuil habituel : 10" }]
        : [
            { n: "PHQ-9 · Symptômes dépressifs", v: res.phq9, max: 27, txt: res.phq9 + " sur 27 · " + res.phqBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [27, R]], sub: "Seuil habituel : 10" },
            { n: "GAD-7 · Symptômes anxieux", v: res.gad7, max: 21, txt: res.gad7 + " sur 21 · " + res.gadBand, corte: 10, tramos: [[5, V], [10, A], [15, N], [21, R]], sub: "Seuil habituel : 10" },
            { n: "PHQ-ADS · Détresse combinée", v: res.ads, max: 48, txt: res.ads + " sur 48 · " + res.adsBand, corte: 20, tramos: [[10, V], [20, A], [30, N], [48, R]], sub: "Seuil habituel : 20" }
          ];
      var resBlocks = [
        { t: "niveles", alt: isP ? "Score PHQ-9" : isG ? "Score GAD-7" : "Scores PHQ-9, GAD-7 et PHQ-ADS", filas: filasNiv },
        { t: "nota", x: "Vert : minime. Jaune : léger. Orange : modéré. Rouge : modérément sévère ou sévère." }
      ];
      if (!isG) resBlocks.push({ t: "fijo", n: "Item 9 (idées de mort ou de se blesser) :", x: spec.options[item9].l + " (" + item9 + " sur 3)." + (item9 > 0 ? " Demande une évaluation clinique directe." : "") });
      return {
        lang: "fr", test: "phq", corto: isP ? "Rapport PHQ-9" : isG ? "Rapport GAD-7" : "Rapport PHQ-9 et GAD-7",
        titulo: isP ? "Rapport de dépistage — Dépression (PHQ-9)" : isG ? "Rapport de dépistage — Anxiété (GAD-7)" : "Rapport de dépistage — Dépression et anxiété",
        sub: isP ? "PHQ-9 (Kroenke et al., 2001) · 2 dernières semaines" : isG ? "GAD-7 (Spitzer et al., 2006) · 2 dernières semaines" : "PHQ-9 (Kroenke et al., 2001) et GAD-7 (Spitzer et al., 2006) · 2 dernières semaines",
        cabeza: isP ? "BIVEC Open Lab · PHQ-9" : isG ? "BIVEC Open Lab · GAD-7" : "BIVEC Open Lab · PHQ-9 et GAD-7",
        pie: isP ? "BIVEC Open Lab · somosbivec.com/fr/test-depression-phq-9/ · Dépistage, pas un diagnostic" : isG ? "BIVEC Open Lab · somosbivec.com/fr/test-anxiete-gad-7/ · Dépistage, pas un diagnostic" : "BIVEC Open Lab · somosbivec.com/fr/test-phq-9-gad-7/ · Dépistage, pas un diagnostic",
        archivo: (isP ? "Rapport_PHQ9_" : isG ? "Rapport_GAD7_" : "Rapport_PHQ9_GAD7_") + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "FR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motif de l'évaluation", b: [{ t: "texto", pide: "motif de la consultation et qui demande le dépistage" }] },
          { h: "Instrument et procédure", b: [{ t: "fijo", x: isP ? "Le PHQ-9 (9 items ; Kroenke et al., 2001) a été proposé en français. Son usage est libre. Il demande la fréquence des symptômes dépressifs au cours des deux dernières semaines, de 0 (jamais) à 3 (presque tous les jours)." : isG ? "Le GAD-7 (7 items ; Spitzer et al., 2006) a été proposé en français. Son usage est libre. Il demande la fréquence des symptômes anxieux au cours des deux dernières semaines, de 0 (jamais) à 3 (presque tous les jours)." : "Le PHQ-9 (9 items ; Kroenke et al., 2001) et le GAD-7 (7 items ; Spitzer et al., 2006) ont été proposés en français. Leur usage est libre. Ils demandent la fréquence de chaque symptôme au cours des deux dernières semaines, de 0 (jamais) à 3 (presque tous les jours)." }, { t: "texto", pide: "autres techniques utilisées : entretien clinique, observation, autres échelles" }] },
          { h: "Résultats", junto: 75, b: resBlocks },
          { h: "Analyse clinique", b: [{ t: "texto", pide: "lien entre les scores, l'entretien et l'histoire clinique", x: sug.conclu[0] }] },
          { h: "Recommandations et orientation", b: [{ t: "texto", pide: "plan, orientation et date de retour", x: rec.join("\n"), lista: 1 }].concat(item9 > 0 ? [{ t: "fijo", n: "Aide immédiate :", x: "France : 3114 (24 h/24, gratuit). Canada : 9-8-8. Belgique : 0800 32 123. Suisse : 143. En urgence : 15 ou 112." }] : []) },
          { h: "Portée éthique et confidentialité", b: [{ t: "fijo", x: "Le PHQ-9 et le GAD-7 sont des outils de dépistage d'usage libre et ne remplacent pas un diagnostic médical ou psychologique. " + LIM }, { t: "fijo", x: CONF }] },
          { anexo: 1, h: "Annexe : réponses par item", b: [{ t: "tabla", cab: ["Code", "Symptôme", "Réponse", "Points"], an: [12, 52, 24, 12], filas: res.rows, marca: spec.items.map(function (it) { return it.id === "PHQ9" && item9 > 0; }) }] }
        ]
      };
    }

    if (testId === "cbi") {
      var B = [[50, V], [75, A], [100, R]];
      var altos = res.dims.filter(function (d) { return d.score >= 50; });
      var rec = (res.dims[0].score >= 75 ? ["Proposer un dépistage volontaire des symptômes dépressifs et anxieux (p. ex. PHQ-9 et GAD-7) et un soutien psychologique."] : []).concat(altos.length ? ["Revoir la charge de travail, les pauses, les horaires et l'autonomie avec la hiérarchie.", "Convenir de mesures concrètes au travail, avec un responsable et une échéance.", "Refaire le CBI dans 3 à 6 mois pour suivre l'évolution."] : ["Préserver ce qui fonctionne et refaire le point chaque année ou en cas de changement de poste."]);
      var sug = {
        motivo: ["Évaluation préventive de l'épuisement (burnout) dans le poste actuel.", "Dépistage demandé devant des signes de fatigue ou de surcharge."],
        conclu: altos.length ? ["Des signes d'épuisement à surveiller apparaissent dans : " + altos.map(function (x) { return x.name.toLowerCase(); }).join(" et ") + " (50 ou plus). Des ajustements au travail et une récupération active sont recommandés."] : ["Les trois dimensions de l'épuisement sont dans la zone basse (moins de 50)."],
        rec: rec
      };
      return {
        lang: "fr", test: "cbi", corto: "Rapport Burnout CBI",
        titulo: "Rapport d'épuisement professionnel (burnout)",
        sub: "Copenhagen Burnout Inventory (Kristensen et al., 2005)",
        cabeza: "BIVEC Open Lab · Burnout CBI-19",
        pie: "BIVEC Open Lab · somosbivec.com/fr/test-burnout-cbi/",
        archivo: "Rapport_Burnout_CBI19_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "FR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motif de l'évaluation", b: [{ t: "texto", pide: "qui demande l'évaluation et quelle situation de travail la motive" }] },
          { h: "Instrument et procédure", b: [{ t: "fijo", x: "Le Copenhagen Burnout Inventory a été proposé en français (CBI, 19 items ; Kristensen et al., 2005 ; traduction de BIVEC Open Lab, sans étude de validation publiée). Chaque dimension va de 0 à 100 et se lit séparément." }, { t: "texto", pide: "autres sources : entretien, observation du poste de travail" }] },
          { h: "Résultats", junto: 90, b: [{ t: "niveles", alt: "Score CBI de 0 à 100", filas: res.dims.map(function (d) { return { n: d.name, v: d.score, max: 100, txt: num(d.score, 1) + " · " + d.band, corte: 50, tramos: B, sub: d.sub }; }) }, { t: "nota", x: "Moins de 50 : bas. De 50 à 74 : modéré. 75 ou plus : élevé. Ligne pointillée = point d'attention (50)." }, { t: "tabla", cab: ["Dimension", "Score (0–100)", "Niveau"], an: [48, 24, 28], filas: res.dims.map(function (d) { return [d.name, num(d.score, 1), d.band]; }), marca: res.dims.map(function (d) { return d.score >= 50; }), neg: [0] }] },
          { h: "Analyse et conclusions", b: [{ t: "texto", pide: "conclusion sur l'épuisement et son lien avec les conditions de travail", x: sug.conclu[0] }] },
          { h: "Recommandations", b: [{ t: "texto", pide: "plan d'action et suivi", x: rec.join("\n"), lista: 1 }] },
          { h: "Portée éthique et confidentialité", b: [{ t: "fijo", x: "La CIM-11 (QD85) classe le burnout comme un phénomène lié au travail, pas comme une maladie. Un dépistage individuel complète l'évaluation des risques psychosociaux de l'employeur ; il ne la remplace pas. " + LIM }, { t: "fijo", x: CONF }] }
        ]
      };
    }

    if (testId === "holland") {
      var top3 = res.ranked.slice(0, 3);
      var sug = {
        motivo: ["Démarche d'orientation pour explorer des études ou une formation.", "Accompagnement pour confirmer ou changer un choix d'orientation."],
        conclu: ["Les intérêts dominants concernent " + top3.map(function (a) { return a.name; }).join(", ") + " (code Holland " + res.code + "), en accord avec les pistes de formation proposées."],
        rec: ["Comparer les programmes et les conditions d'admission dans les trois domaines principaux.", "Rencontrer des professionnels de ces domaines avant de décider."]
      };
      return {
        lang: "fr", test: "voc", corto: "Rapport Holland RIASEC",
        titulo: "Rapport d'orientation (RIASEC)",
        sub: "Intérêts professionnels selon le modèle de Holland (O*NET® Mini-IP)",
        cabeza: "BIVEC Open Lab · Orientation (Holland)",
        pie: "BIVEC Open Lab · somosbivec.com/fr/test-holland-riasec/ · O*NET® Mini-IP",
        archivo: "Rapport_Holland_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
        pais: "FR", sug: sug, ficha: fichaBase,
        secciones: [
          { h: "Motif de l'orientation", b: [{ t: "texto", pide: "situation actuelle et décision d'études ou de carrière à éclairer" }] },
          { h: "Instrument", b: [{ t: "fijo", x: "Les 30 activités de l'O*NET® Mini Interest Profiler (modèle RIASEC de Holland) ont été proposées dans une traduction française de BIVEC Open Lab. L'outil mesure des intérêts, pas des aptitudes ni des résultats scolaires." }] },
          { h: "Résultats : hexagone de Holland", junto: 95, b: [{ t: "holland", filas: res.ranked.map(function (a) { return { c: a.code, n: a.name, v: a.score }; }) }, { t: "fijo", n: "Code Holland : " + res.code + ".", x: "Les trois domaines principaux sont " + top3.map(function (a) { return a.name + " (" + a.score + " sur 20)"; }).join(", ") + "." }, { t: "tabla", cab: ["Domaine", "Score", "Niveau", "Profil d'intérêts"], an: [24, 14, 14, 48], filas: res.ranked.map(function (a) { return [a.name + " (" + a.code + ")", a.score + " sur 20", a.band, a.sub]; }), marca: res.ranked.map(function (_, i) { return i < 3; }), neg: [0] }] },
          { h: "Pistes de formation à explorer", b: [{ t: "tabla", cab: ["Domaine", "Études universitaires", "Formations courtes et métiers"], an: [22, 42, 36], filas: top3.map(function (a) { return [a.name + " (" + a.code + ")", a.uni, a.tec]; }), neg: [0] }] },
          { h: "Conclusions", b: [{ t: "texto", pide: "synthèse des options les plus prometteuses", x: sug.conclu[0] }] },
          { h: "Plan d'action", b: [{ t: "texto", pide: "étapes pratiques pour se renseigner sur les formations et les métiers", x: sug.rec.join("\n"), lista: 1 }] },
          { h: "Portée éthique et crédits", b: [{ t: "fijo", x: "Les intérêts évoluent avec l'expérience. " + LIM }, { t: "fijo", x: CONF }, { t: "nota", x: "Contient des informations des O*NET® Career Exploration Tools de l'U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), utilisées sous la licence O*NET® Tools Developer. O*NET® est une marque de l'USDOL/ETA. BIVEC Open Lab a traduit et modifié ces informations ; l'USDOL/ETA n'a ni approuvé ni testé ces modifications." }] }
        ]
      };
    }

    // Big Five PT-BR
    var fuera = res.domains.filter(function (d) { return d.band !== "Moyen"; });
    var sugBF = {
      motivo: ["Évaluation exploratoire des traits de personnalité (Big Five) pour la connaissance de soi, la recherche ou un suivi.", "Profil de personnalité en complément d'un entretien."],
      conclu: [fuera.length ? ("Le profil se distingue par : " + fuera.slice(0, 3).map(function (x) { return x.name + " (" + x.band.toLowerCase() + ", T " + num(x.t, 1) + ")"; }).join(", ") + ", à mettre en contexte lors d'un entretien.") : "Les cinq facteurs se situent dans la moyenne (T de 45 à 55)."],
      rec: ["Commencer la restitution par les points forts de la personne.", "Relier chaque trait à des exemples concrets de la vie quotidienne."]
    };
    return {
      lang: "fr", test: "bf", corto: "Rapport Big Five (IPIP-NEO-120)",
      titulo: "Rapport de profil de personnalité Big Five",
      sub: "Cinq facteurs et 30 facettes (IPIP-NEO-120)",
      cabeza: "BIVEC Open Lab · Big Five (IPIP-NEO-120)",
      pie: "BIVEC Open Lab · somosbivec.com/fr/test-big-five/ · Domaine public IPIP",
      archivo: "Rapport_Big_Five_" + nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "_"),
      pais: "FR", sug: sugBF, ficha: fichaBase,
      secciones: [
        { h: "Motif de l'évaluation", b: [{ t: "texto", pide: "qui demande l'évaluation et à quelle question elle doit répondre" }] },
        { h: "Instrument et qualité des réponses", b: [{ t: "fijo", x: "L'inventaire IPIP-NEO-120, du domaine public, a été proposé en français (120 items, 5 facteurs, 30 facettes ; Johnson, 2014 ; adaptation de Gravel puis de Thiry et Piolti, 2023, avec des retouches de BIVEC). Il n'existe pas de normes françaises publiées pour cette version. Les scores T s'appuient sur 320 128 adultes des États-Unis (Kajonius et Johnson, 2019) : ils orientent, ils ne valent pas comme norme française." }, { t: "tabla", cab: ["Indicateur", "Valeur", "Critère", "Statut"], an: [42, 18, 22, 18], filas: [["Items répondus", "120 sur 120", "Complet", "Conforme"], ["Réponses identiques à la suite", String(res.maxRun), "Moins de 12", res.maxRun < 12 ? "Conforme" : "À vérifier"], ["Variabilité (IRV)", num(res.irv, 2), "0,45 à 1,95", (res.irv >= 0.45 && res.irv <= 1.95) ? "Conforme" : "À vérifier"], ["Durée", res.durStr, "3 min ou plus", res.durSec >= 180 ? "Conforme" : "Rapide"]] }] },
        { h: "Résultats : les cinq facteurs", junto: 120, b: [{ t: "perfil", alt: "Profil des cinq facteurs", min: 20, max: 80, centro: 50, banda: [45, 55], marcas: [30, 40, 50, 60, 70], filas: res.domains.map(function (d) { return { n: d.name + " (" + d.code + ")", izq: d.poleLo, der: d.poleHi, v: d.t, txt: "T " + num(d.t, 1) + " · " + d.band }; }) }, { t: "nota", x: "La bande grisée indique la zone moyenne (T de 45 à 55)." }, { t: "tabla", cab: ["Facteur", "Score brut (24–120)", "T", "Zone"], an: [38, 24, 14, 24], filas: res.domains.map(function (d) { return [d.name + " (" + d.code + ")", String(d.raw), num(d.t, 1), d.band]; }), marca: res.domains.map(function (d) { return d.band !== "Moyen"; }), neg: [0] }] },
        { h: "Interprétation par facteur", b: res.domains.map(function (d) { return { t: "texto", x: d.name + " (" + d.band + ", T " + num(d.t, 1) + "): " + d.desc }; }) },
        { h: "Conclusions", b: [{ t: "texto", pide: "synthèse générale du profil", x: sugBF.conclu[0] }] },
        { h: "Recommandations", b: [{ t: "texto", pide: "étapes proposées pour la restitution", x: sugBF.rec.join("\n"), lista: 1 }] },
        { h: "Portée éthique et confidentialité", b: [{ t: "fijo", x: LIM }, { t: "fijo", x: CONF }] },
        { anexo: 1, h: "Annexe : 30 facettes", b: [{ t: "tabla", cab: ["Facette", "Facteur", "Brut (4–20)", "Niveau"], an: [44, 20, 18, 18], filas: res.facets.map(function (f) { return [f.code + " · " + f.name, f.dom, String(f.raw), f.band]; }), marca: res.facets.map(function (f) { return f.band !== "Moyen"; }) }] }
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
      var band = total <= CT[0] ? "Bas" : total <= CT[1] ? "Moyen" : "Haut";
      var color = total <= CT[0] ? "#B91C1C" : total <= CT[1] ? "#B45309" : "#0F766E";
      var interp = total <= CT[0] ? "Zone basse (30 ou moins) : suggère une forte autocritique en ce moment. Cela vaut la peine d'en parler à une personne de confiance ou à un professionnel." : total <= CT[1] ? "Zone moyenne (31–34) : vous voyez vos qualités et aussi vos limites." : "Zone haute (35–40) : suggère un regard positif et stable sur vous et confiance en vos capacités.";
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
      var phqBand = phq9 <= 4 ? "Minime" : phq9 <= 9 ? "Léger" : phq9 <= 14 ? "Modéré" : phq9 <= 19 ? "Modérément sévère" : "Sévère";
      var gadBand = gad7 <= 4 ? "Minime" : gad7 <= 9 ? "Léger" : gad7 <= 14 ? "Modéré" : "Sévère";
      var adsBand = ads <= 9 ? "Minime" : ads <= 19 ? "Léger" : ads <= 29 ? "Modéré" : "Sévère";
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
        var band = sc < 50 ? "Faible" : sc < 75 ? "Modéré" : "Élevé";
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
        return { code: c, name: a.name, sub: a.sub, uni: a.uni, tec: a.tec, score: sc, band: sc >= 15 ? "Très élevé" : sc >= 11 ? "Élevé" : sc >= 6 ? "Modéré" : "Faible" };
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
      var band = t < 45 ? "Faible" : t <= 55 ? "Moyen" : "Élevé";
      var desc = t < 45 ? d.descLo : t <= 55 ? d.descMid : d.descHi;
      return { code: d.code, name: d.name, poleLo: d.poleLo, poleHi: d.poleHi, raw: raw, t: t, band: band, desc: desc };
    });
    var facets = [];
    spec.domains.forEach(function (d, di) {
      d.facets.forEach(function (fn, fi) {
        var raw = facSums[di + "_" + fi] || 0;
        var fn2 = d.fn && d.fn[fi], ft = fn2 ? 50 + 10 * (raw - fn2[0]) / fn2[1] : null, band = (ft == null ? raw <= 10 : ft < 45) ? "Faible" : (ft == null ? raw <= 14 : ft <= 55) ? "Moyen" : "Élevé";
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
    var STORE = "bivec:fr_test_v1:" + testId;
    var state = { ans: {}, meta: { name: "", age: "", ambito: "Connaissance de soi / Dépistage" }, page: 0, rts: {}, vista: "inicio", ok: false, dona: false, pais: "", edad: "", done: false };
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
        barEl.innerHTML = "<strong>" + esc(spec.shortTitle || spec.title || "Évaluation") + "</strong><span>Confidentiel · Traité dans votre navigateur</span>";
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
        state.ans = R; state.rts = {}; state.done = true; state.meta = { name: String(d.n || "").slice(0, 60), age: String(d.e || "").slice(0, 3), ambito: String(d.m || "").slice(0, 60) || "Connaissance de soi / Dépistage", fecha: new Date(y[0], y[1] - 1, y[2]).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) };
      } catch (e) { recebido = null; }
    }
    function enviaResultado(btnEl, c) {
      var u = enlaceResultado(c), copia = function () { if (global.BivecCopy) global.BivecCopy(u, btnEl, "✓ Lien copié. Collez-le dans la conversation"); }; trackOps("envia_resultado");
      if (navigator.share) navigator.share({ title: spec.shortTitle, url: u }).catch(function (e) { if (!e || e.name !== "AbortError") copia(); }); else copia();
    }
    function copyApplyLink(btnEl, toastEl) {
      trackOps("otros_uno");
      var cleanUrl = location.origin + location.pathname + "?modo=aplicar";
      var done = function () {
        if (toastEl) toastEl.textContent = "✓ Lien copié. À la fin, la personne vous renvoie son résultat avec un bouton.";
      };
      if (global.BivecCopy) {
        global.BivecCopy(cleanUrl, btnEl, "✓ Lien copié", function () { done(); });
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
        + (isApplyMode ? '<p class="bpt-nota">À la fin, un bouton envoie votre résultat à la personne qui vous l’a demandé. C’est vous qui décidez.</p>' : '')
        + '<dl class="bpt-datos"><div><dt>' + N + ' questions</dt><dd>Une par écran</dd></div><div><dt>' + (N > 100 ? "15 à 20" : N > 25 ? "4" : N > 12 ? "3" : "2") + ' minutes</dt><dd>Progression gardée sur cet appareil</dd></div><div><dt>Privé</dt><dd>Sans nom ni e-mail</dd></div><div><dt>Rapport</dt><dd>PDF gratuit à la fin</dd></div></dl>'
        + '<details class="bpt-mas"><summary>Données pour le rapport (facultatif)</summary><div class="bpt-meta-row">'
        + '<label>Nom ou pseudonyme<input type="text" id="bptName" maxlength="60" placeholder="Anonyme" value="' + esc(state.meta.name) + '"></label>'
        + '<label>Âge<input type="number" id="bptAge" min="12" max="110" placeholder="Ex. : 28" value="' + esc(state.meta.age) + '"></label>'
        + '<label>Contexte<select id="bptAmb">' + ["Connaissance de soi / Dépistage", "Clinique / Psychothérapie", "Recherche / Mémoire", "Entreprise / RH", "Éducation"].map(function (o) { return '<option' + (state.meta.ambito === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label></div></details>'
        + '<label class="bpt-cons" id="bptConsBox"><input type="checkbox" id="bptCons"' + (state.ok ? " checked" : "") + '><span><strong>Je participe librement et je lirai chaque question avec attention.</strong> Mes réponses restent sur cet appareil et je peux arrêter à tout moment.</span></label>'
        + '<label class="bpt-cons bpt-dona"><input type="checkbox" id="bptDona"' + (state.dona ? " checked" : "") + '><span>J\'ai 18 ans ou plus et je veux ajouter mes réponses à la base de recherche en français. C\'est facultatif. Nous gardons les réponses, le temps par question, le pays et les tranches facultatives ci-dessous. Jamais votre nom ni votre adresse IP.</span></label>'
        + '<div id="bptDonaDemo" class="bpt-meta-row" style="margin:.4rem 0 .85rem;' + (state.dona ? "" : "display:none") + '">'
        + '<label>Tranche d’âge (facultatif)<select id="bptAgeBand"><option value="">Préfère ne pas répondre</option>' + ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"].map(function (o) { return '<option value="' + o + '"' + (state.ageBand === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") + '</select></label>'
        + '<label>Sexe (facultatif)<select id="bptSexCode"><option value="">Préfère ne pas répondre</option><option value="F"' + (state.sexCode === "F" ? ' selected' : '') + '>Femme</option><option value="M"' + (state.sexCode === "M" ? ' selected' : '') + '>Homme</option><option value="O"' + (state.sexCode === "O" ? ' selected' : '') + '>Autre</option></select></label>'
        + '<label>Études (facultatif)<select id="bptEduIsced"><option value="">Préfère ne pas répondre</option><option value="sec"' + (state.eduIsced === "sec" ? ' selected' : '') + '>Lycée / secondaire ou moins</option><option value="tec"' + (state.eduIsced === "tec" ? ' selected' : '') + '>Technique / BTS / DUT</option><option value="uni"' + (state.eduIsced === "uni" ? ' selected' : '') + '>Licence / Université</option><option value="pos"' + (state.eduIsced === "pos" ? ' selected' : '') + '>Master / Doctorat</option></select></label></div>'
        + '<p id="bptErr" class="bpt-err" role="alert"></p>'
        + '<div class="bpt-nav bpt-nav-ini"><button type="button" class="bpt-btn pri" data-act="empezar">' + (nAns ? "Continuer (" + nAns + " sur " + N + ")" : "Commencer le test") + '</button>'
        + (!isApplyMode ? '<button type="button" class="bpt-btn sec" id="bptShareTop">Copier le lien pour quelqu\'un</button><button type="button" class="bpt-btn sec" data-act="demo">Voir un exemple de résultat</button>' : '')
        + (nAns ? '<button type="button" class="bpt-link-btn" data-act="cero">Recommencer</button>' : '') + '</div>'
        + '<p id="bptTopToast" class="bpt-toast" aria-live="polite"></p></div>';
      var shTop = document.getElementById("bptShareTop");
      if (shTop) shTop.addEventListener("click", function () { copyApplyLink(shTop, document.getElementById("bptTopToast")); });
      wireForm();
      if (global.BivecProfileCompare && !isApplyMode && (testId === "big_five" || testId === "holland")) {
        global.BivecProfileCompare.mountIncomingBanner(root, testId === "holland" ? "riasec" : "bf120", "fr");
      }
    }
    var ops = null; // las opciones que están en pantalla
    function htmlOpciones(it, cur) { return optsFor(it).map(function (o) { var sel = cur != null && Number(cur) === o.v; return '<button type="button" class="bpt-opt' + (sel ? ' sel' : '') + '" role="radio" aria-checked="' + sel + '" data-v="' + o.v + '">' + esc(o.l) + '</button>'; }).join(""); }
    function htmlSeguir(cur) { return cur != null ? '<button type="button" class="bpt-btn pri" data-act="next">Suivant</button>' : ''; }
    /** Alto de la pregunta más larga (hasta 5 líneas): así las respuestas quedan siempre en el mismo sitio. */
    function reservaAlto() {
      var q = document.getElementById("bptQ"); if (!q) return; var c = q.cloneNode(false), m = 0; c.removeAttribute("id"); c.style.cssText = "position:absolute;visibility:hidden;min-height:0;margin:0;left:0;right:0;width:" + q.clientWidth + "px"; q.parentNode.appendChild(c);
      var tope = parseFloat(getComputedStyle(q).lineHeight) * 5 + 2; spec.items.forEach(function (x) { c.textContent = x.t; c.classList.toggle("larga", x.t.length > 110); m = Math.max(m, Math.min(tope, c.offsetHeight)); }); c.remove(); q.style.minHeight = Math.ceil(m) + "px";
    }
    var item9CrisisHtml = '<div class="bpt-crisis" role="alert"><strong>Une aide gratuite, tout de suite</strong><p>Vous avez indiqué des pensées de vous blesser ou qu\'il vaudrait mieux être mort(e). Vous n\'avez pas à traverser cela seul(e). En France, appelez le <a href="tel:3114">3114</a> (24 h/24, gratuit). Au Canada : <a href="tel:988">9-8-8</a>. En Belgique : <a href="tel:080032123">0800 32 123</a>. En Suisse : <a href="tel:143">143</a>. Ailleurs : <a href="https://findahelpline.com/" target="_blank" rel="noopener">findahelpline.com</a>. En cas de danger, appelez le <a href="tel:15">15</a> ou le <a href="tel:112">112</a>.</p></div>';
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
      root.innerHTML = '<div id="bptLiveCrisis">' + liveCrisisMarkup() + '</div>' + '<div class="bpt-card bpt-uno"><div class="bpt-prog"><div class="bpt-prog-top"><span>Question <strong>' + (state.page + 1) + '</strong> sur ' + N + '</span><span>' + pct + '%</span></div><div class="bpt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + state.page + '"><i style="width:' + pct + '%"></i></div></div>'
        + (spec.prompt ? '<p class="bpt-prompt">' + esc(spec.prompt) + '</p>' : '')
        + '<h2 class="bpt-qt" id="bptQ" tabindex="-1">' + esc(it.t) + '</h2><div class="bpt-opts" role="radiogroup" aria-labelledby="bptQ">'
        + htmlOpciones(it, cur)
        + '</div><div class="bpt-nav"><button type="button" class="bpt-btn sec" data-act="prev">Retour</button>' + htmlSeguir(cur) + '</div></div>';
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
      fetch("/api/ops/respuestas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: "fr", test: testId, r: spec.items.map(function (x) { return Number(state.ans[x.id]); }), ms: spec.items.map(function (x) { return Math.round(state.rts[x.id] || 0); }), avisos: avisos, adulto: true, age_band: ab || undefined, sex_code: state.sexCode || undefined, edu_isced: state.eduIsced || undefined, id: (global.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)) }) })
        .then(function (x) { return x.json(); }).then(function (x) { donado = x.ok ? "Vos réponses ont été ajoutées à la base en français. Merci." : "Vos réponses n'ont pas pu être ajoutées à la base."; }).catch(function () { donado = "Vos réponses n'ont pas pu être ajoutées à la base."; })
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
      d.innerHTML = '<div><h2 id="bptAvT">Vous allez très vite</h2><p>Prenez le temps de lire chaque question. Le résultat vous décrira mieux.</p><button type="button" class="bpt-btn pri" disabled>Continuer calmement</button></div>';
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
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Estime de soi globale (EES-10)</span><strong style="color:' + res.color + '">' + res.total + ' / 40 · ' + res.band + '</strong></div><div class="bpt-kpi"><span>Items directs / inversés</span><strong>' + res.posSum + '/20 · ' + res.negSum + '/20</strong></div></div><p class="bpt-interp">' + esc(res.interp) + '</p>';
      } else if (testId === "phq_gad") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Dépression)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div><div class="bpt-kpi"><span>GAD-7 (Anxiété)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div><div class="bpt-kpi"><span>PHQ-ADS (Combiné)</span><strong>' + res.ads + ' / 48 · ' + res.adsBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "phq9") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>PHQ-9 (Dépression)</span><strong>' + res.phq9 + ' / 27 · ' + res.phqBand + '</strong></div></div>';
        if (res.item9 > 0) {
          extra = item9CrisisHtml;
        }
      } else if (testId === "gad7") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>GAD-7 (Anxiété)</span><strong>' + res.gad7 + ' / 21 · ' + res.gadBand + '</strong></div></div>';
      } else if (testId === "cbi") {
        cards = '<div class="bpt-kpis">' + res.dims.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + '</span><strong style="color:' + d.color + '">' + num(d.score, 1) + ' / 100 · ' + d.band + '</strong></div>'; }).join("") + '</div>';
        if (res.dims[0].score >= 75) extra = '<div class="bpt-crisis" role="alert"><strong>Votre score d\'épuisement est élevé</strong><p>Si vous vous sentez débordé(e), parlez-en à votre médecin ou au médecin du travail. En cas de détresse, le <a href="tel:3114">3114</a> répond en France 24 h/24, gratuitement.</p></div>';
      } else if (testId === "holland") {
        cards = '<div class="bpt-kpis"><div class="bpt-kpi"><span>Votre code Holland</span><strong style="color:#0F766E;font-size:1.55rem">' + res.code + '</strong></div>' + res.ranked.slice(0, 3).map(function (a, i) { return '<div class="bpt-kpi"><span>' + (i + 1) + ' · ' + esc(a.name) + ' (' + a.code + ')</span><strong>' + a.score + ' / 20 · ' + a.band + '</strong></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Domaine</th><th>Points</th><th>Études universitaires</th><th>Formations courtes et métiers</th></tr></thead><tbody>' + res.ranked.slice(0, 3).map(function (a) { return '<tr><td><strong>' + esc(a.name) + ' (' + a.code + ')</strong></td><td>' + a.score + '/20</td><td>' + esc(a.uni) + '</td><td>' + esc(a.tec) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      } else {
        cards = '<div class="bpt-kpis">' + res.domains.map(function (d) { return '<div class="bpt-kpi"><span>' + esc(d.name) + ' (' + d.code + ')</span><strong>T ' + num(d.t, 1) + ' · ' + d.band + '</strong><small>Brut ' + d.raw + '/120</small></div>'; }).join("") + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr><th>Facteur</th><th>T</th><th>Zone</th><th>Ce que cela signifie</th></tr></thead><tbody>' + res.domains.map(function (d) { return '<tr><td><strong>' + esc(d.name) + '</strong></td><td>' + num(d.t, 1) + '</td><td>' + d.band + '</td><td>' + esc(d.desc) + '</td></tr>'; }).join("") + '</tbody></table></div>';
      }

      if (recebido && extra) extra = '<div class="bpt-crisis" role="alert"><strong>' + ((testId === "phq_gad" || testId === "phq9") ? "Parlez à cette personne aujourd’hui" : "Résultat élevé d’épuisement") + '</strong><p>' + ((testId === "phq_gad" || testId === "phq9") ? "Elle a indiqué des pensées de mort ou de se blesser à la question 9. En France, le 3114 répond gratuitement, 24 h/24. Ailleurs : findahelpline.com." : "Il vaut la peine d’en parler bientôt avec cette personne.") + '</p></div>';
      root.innerHTML = '<div class="bpt-card bpt-res">'
        + '<div class="bpt-res-head"><h2>Résultat : ' + esc(spec.shortTitle) + '</h2><p>' + (recebido ? "Résultat qui vous a été envoyé. Réponses du " + esc(state.meta.fecha) + "." : "Calculé dans votre navigateur.") + '</p></div>'
        + (cal.hay ? '' : '<p class="bpt-cal">Exemple avec des réponses inventées.</p>')
        + extra
        + '<div class="bpt-actions bpt-acc1">'
        + (envia ? '<button type="button" class="bpt-btn pri" id="bptEnvia">Envoyer mon résultat</button>' : '')
        + '<button type="button" class="bpt-btn ' + (envia ? "sec" : "pri") + '" id="bptOpenReport">Télécharger le rapport PDF / Word</button>'
        + '<button type="button" class="bpt-btn sec" id="bptXls">Télécharger l’Excel</button>'
        + '</div>'
        + (envia ? '<p class="bpt-nota">Toute personne qui ouvre le lien voit vos réponses. Envoyez-le seulement à qui vous l’a demandé.</p>' : '')
        + cards
        + '<div id="bptProfileCmpSlot"></div>'
        + (cal.hay ? '<p class="bpt-cal' + (cal.mal ? ' mal' : '') + '"><strong>' + (cal.mal ? 'À interpréter avec prudence' : 'Réponses cohérentes') + '.</strong> Temps par question : ' + num(cal.med / 1000, 1) + ' s. Réponses en moins de 1,2 s : ' + cal.rap + '%. Plus longue suite identique : ' + cal.run + '.' + (cal.mal ? ' Beaucoup de réponses ont été très rapides ou identiques. Il vaut mieux refaire le test calmement.' : '') + '</p>' : '')
        + '<details class="bpt-mas"><summary>Plus d’options</summary><div class="bpt-actions">'
        + '<button type="button" class="bpt-btn sec" id="bptCsv">Données pour SPSS (.csv)</button>'
        + '<button type="button" class="bpt-btn sec" id="bptReset">Refaire le test</button>'
        + '</div></details>'
        + (isApplyMode || (cal.hay && !recebido && res.item9 > 0) ? '' : '<section class="bpt-otros"><h3>Vous voulez le faire passer à quelqu’un ?</h3><p>Vous envoyez le lien, la personne répond sur son téléphone et vous renvoie le résultat avec un bouton. Vous l’ouvrez et voyez le rapport complet. Sans compte. Pour un groupe, envoyez le même lien à tous et chacun renvoie le sien.</p><button type="button" class="bpt-btn sec" id="bptShareRes">Copier le lien à envoyer</button></section>')
        + (state.dona && cal.hay ? '<p id="bptDonado" class="bpt-toast" aria-live="polite">' + esc(donado) + '</p>' : '')
        + '<p id="bptToast" class="bpt-toast flota" role="status" aria-live="polite"></p>'
        + '<section class="bpt-otros" style="margin-top:1rem;"><h3>Poursuivre votre exploration</h3><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:.55rem;"><a class="bpt-btn sec" style="text-decoration:none" href="/fr/indice-bien-etre-who-5/">Indice WHO-5 (1 min) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/fr/test-big-five-rapide/">Big Five Rapide (IPIP-50) →</a><a class="bpt-btn sec" style="text-decoration:none" href="/fr/tarifs/#planes">Rapports Word avec logo &amp; Studio (29 $ / 149 $) →</a></div></section>'
        + '<p class="bpt-satepsi">' + esc(DATA.SATEPSI_NOTA) + '</p>'
        + '<p class="bpt-ref"><strong>Référence :</strong> ' + esc(spec.ref) + '</p>'
        + '</div>';
      if (global.BivecProfileCompare && !isApplyMode && !recebido && (testId === "big_five" || testId === "holland")) {
        var cmpSlot = document.getElementById("bptProfileCmpSlot");
        if (testId === "holland") {
          var hMap = {};
          res.ranked.forEach(function (a) { hMap[a.code] = a; });
          var hOrd = ["R", "I", "A", "S", "E", "C"];
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "riasec", lang: "fr", title: "Test d’orientation Holland (RIASEC)",
            primaryMetric: "Code " + res.code,
            normNote: "O*NET Mini Interest Profiler (30 activités) · BIVEC Open Lab",
            scores: hOrd.map(function (c) { return Math.round(((hMap[c] ? hMap[c].score : 0) / 20) * 100); }),
            labels: hOrd.map(function (c) { return hMap[c] ? hMap[c].name : c; }),
            bands: hOrd.map(function (c) { return hMap[c] ? hMap[c].band : ""; })
          });
        } else {
          var dMap = {};
          res.domains.forEach(function (d) { dMap[d.code] = d; });
          var pctRaw = function (d) { return d ? Math.max(0, Math.min(100, Math.round(((d.raw - 24) / 96) * 100))) : 50; };
          global.BivecProfileCompare.mountResultWidget(cmpSlot, {
            testKey: "bf120", lang: "fr", title: "Test de personnalité Big Five (IPIP-NEO-120)",
            normNote: "IPIP-NEO-120 (Goldberg / Johnson) · BIVEC Open Lab · 100 % local",
            scores: [pctRaw(dMap.O), pctRaw(dMap.C), pctRaw(dMap.E), pctRaw(dMap.A), 100 - pctRaw(dMap.N)],
            labels: [dMap.O ? dMap.O.name : "Ouverture", dMap.C ? dMap.C.name : "Conscienciosité", dMap.E ? dMap.E.name : "Extraversion", dMap.A ? dMap.A.name : "Agréabilité", "Stabilité émotionnelle"],
            bands: [dMap.O ? dMap.O.band : "", dMap.C ? dMap.C.band : "", dMap.E ? dMap.E.band : "", dMap.A ? dMap.A.band : "", ""]
          });
        }
      }
      // Oculta a prévia estática pré-teste para não roubar foco do botão de PDF/Word após concluir.
      if (cal.hay) { try { document.querySelectorAll(".bvc-ejemplo").forEach(function (el) { el.style.display = "none"; }); } catch (e) {} }

      // El aviso flota sobre la página, esté donde esté el botón, y se va solo.
      (function (t) { var r; new MutationObserver(function () { if (!t.textContent) return; clearTimeout(r); r = setTimeout(function () { t.textContent = ""; }, 4200); }).observe(t, { childList: true, characterData: true, subtree: true }); })(document.getElementById("bptToast"));
      document.getElementById("bptOpenReport").addEventListener("click", function () {
        if (!global.BivecInforme) { document.getElementById("bptToast").textContent = "Chargement du rapport…"; return; }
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
        mod.respuestas = [["Item", "Question", "Réponse", "Valeur"]].concat(spec.items.map(function (it) { var v = Number(respostas[it.id]), o = optsFor(it).filter(function (x) { return x.v === v; })[0]; return [it.id, it.t, o ? o.l : "", String(v)]; }));
        global.BivecInforme.excel(mod).then(function () { t.textContent = "Excel téléchargé."; }, function () { t.textContent = "Le fichier Excel n’a pas pu être créé. Vérifiez votre connexion."; }).then(function () { b.disabled = false; });
      });
      document.getElementById("bptCsv").addEventListener("click", function () {
        var hdr = ["instrument", "date", "contexte", "secondes", "mediane_ms", "pct_moins_1200ms", "suite_identique"].concat(spec.items.map(function (it) { return it.id; }));
        var vals = [testId, state.meta.fecha || todayBR(), state.meta.ambito, cal.seg, cal.med, cal.rap, cal.run].concat(spec.items.map(function (it) { return respostas[it.id]; }));
        dlCsv("bivec_" + testId + "_fr.csv", [hdr, vals]);
        trackOps("export_download", { test: testId, format: "csv" });
        document.getElementById("bptToast").textContent = "CSV téléchargé, prêt pour Excel, SPSS et Jamovi.";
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
          if (!state.ok) { document.getElementById("bptErr").textContent = "Cochez la case pour commencer."; document.getElementById("bptConsBox").classList.add("falta"); return; }
          var f = spec.items.findIndex(function (x) { return state.ans[x.id] == null; }); state.page = f < 0 ? N - 1 : f; state.vista = "preg"; render();
        });
      });
    }

    leeResultado(); render();
    if (global.addEventListener) global.addEventListener("resize", reservaAlto);
  }

  global.BivecTestes = { mount: mount, scoreTest: scoreTest };
})(window);

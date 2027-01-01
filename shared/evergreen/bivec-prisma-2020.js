/* BIVEC Open Lab — PRISMA 2020 Flow Diagram Generator (SVG + 600 DPI PNG + Word .docx, 4 languages) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["Estándar Page et al. (2021) · BMJ", "Exporta PNG 600 DPI · SVG · Word (.docx)", "100 % local en tu navegador"],
      modeStd: "Solo bases de datos y registros",
      modeFull: "Bases de datos + otros métodos",
      secId: "1. Identificación",
      secScr: "2. Cribado y elegibilidad",
      secInc: "3. Inclusión",
      secOther: "4. Otros métodos (web, citas, organizaciones)",
      fDb: "Registros identificados en bases de datos (n)",
      fReg: "Registros identificados en registros (n)",
      fDup: "Duplicados eliminados antes del cribado (n)",
      fAuto: "Marcados como inelegibles por automatización (n)",
      fRemOther: "Eliminados por otras razones (n)",
      fExclTitle: "Excluidos por título y resumen (n)",
      fNotRet: "Informes no recuperados (n)",
      fExclReasons: "Razones de exclusión a texto completo (1 por línea: Razón = n)",
      fIncStudies: "Estudios incluidos en la revisión (n)",
      fIncReports: "Informes de estudios incluidos (n)",
      fOtherWeb: "Sitios web (n)",
      fOtherOrg: "Organizaciones (n)",
      fOtherCit: "Búsqueda de citas (n)",
      fOtherNotRet: "Informes no recuperados — otros métodos (n)",
      fOtherExcl: "Excluidos a texto completo — otros métodos (Razón = n)",
      dlPng: "Descargar PNG 600 DPI",
      dlSvg: "Descargar SVG vectorial",
      dlDocx: "Exportar a Word (.docx)",
      resetBtn: "Restablecer ejemplo",
      copyCite: "Copiar cita PRISMA 2020 (APA 7)",
      copied: "¡Copiado!",
      citeText: "Page, M. J., McKenzie, J. E., Bossuyt, P. M., Boutron, I., Hoffmann, T. C., Mulrow, C. D., Shamseer, L., Tetzlaff, J. M., Akl, E. A., Brennan, S. E., Chou, R., Glanville, J., Grimshaw, J. M., Hróbjartsson, A., Lalu, M. M., Li, T., Loder, E. W., Mayo-Wilson, E., McDonald, S., ... Moher, D. (2021). The PRISMA 2020 statement: An updated guideline for reporting systematic reviews. BMJ, 372, n71. https://doi.org/10.1136/bmj.n71",
      warnMath: "Revisa la aritmética: los informes evaluados ({ass}) menos los excluidos ({exc}) dan {exp}, pero escribiste {inc} estudios incluidos.",
      okMath: "Aritmética PRISMA 2020 verificada y consistente.",
      svg: {
        bannerDb: "Identificación de estudios mediante bases de datos y registros",
        bannerOther: "Identificación mediante otros métodos",
        pId: "IDENTIFICACIÓN",
        pScr: "CRIBADO",
        pInc: "INCLUIDOS",
        idTitle: "Registros identificados de:",
        idDb: "Bases de datos (n = {n})",
        idReg: "Registros (n = {n})",
        remTitle: "Registros eliminados antes del cribado:",
        remDup: "Registros duplicados (n = {n})",
        remAuto: "Inelegibles por automatización (n = {n})",
        remOther: "Otras razones (n = {n})",
        screened: "Registros cribados\n(n = {n})",
        excludedScr: "Registros excluidos\n(n = {n})",
        sought: "Informes buscados para recuperación\n(n = {n})",
        notRet: "Informes no recuperados\n(n = {n})",
        assessed: "Informes evaluados para elegibilidad\n(n = {n})",
        exclFull: "Informes excluidos:",
        included: "Estudios incluidos en la revisión (n = {s})\nInformes de estudios incluidos (n = {r})",
        otherId: "Registros identificados de:",
        oWeb: "Sitios web (n = {n})",
        oOrg: "Organizaciones (n = {n})",
        oCit: "Búsqueda de citas (n = {n})"
      },
      docTitle: "Figura 1. Diagrama de flujo PRISMA 2020",
      docNote: "Nota. Adaptado de Page et al. (2021), BMJ, 372, n71. Generado localmente con BIVEC Open Lab (somosbivec.com)."
    },
    en: {
      badges: ["Page et al. (2021) BMJ standard", "Export 600 DPI PNG · SVG · Word (.docx)", "100% local in your browser"],
      modeStd: "Databases & registers only",
      modeFull: "Databases + other methods",
      secId: "1. Identification",
      secScr: "2. Screening & eligibility",
      secInc: "3. Included",
      secOther: "4. Other methods (websites, citations, orgs)",
      fDb: "Records identified from databases (n)",
      fReg: "Records identified from registers (n)",
      fDup: "Duplicate records removed before screening (n)",
      fAuto: "Marked as ineligible by automation tools (n)",
      fRemOther: "Removed for other reasons (n)",
      fExclTitle: "Records excluded by title/abstract (n)",
      fNotRet: "Reports not retrieved (n)",
      fExclReasons: "Full-text exclusion reasons (1 per line: Reason = n)",
      fIncStudies: "Studies included in review (n)",
      fIncReports: "Reports of included studies (n)",
      fOtherWeb: "Websites (n)",
      fOtherOrg: "Organisations (n)",
      fOtherCit: "Citation searching (n)",
      fOtherNotRet: "Reports not retrieved — other methods (n)",
      fOtherExcl: "Full-text excluded — other methods (Reason = n)",
      dlPng: "Download PNG 600 DPI",
      dlSvg: "Download vector SVG",
      dlDocx: "Export to Word (.docx)",
      resetBtn: "Reset example",
      copyCite: "Copy PRISMA 2020 citation (APA 7)",
      copied: "Copied!",
      citeText: "Page, M. J., McKenzie, J. E., Bossuyt, P. M., Boutron, I., Hoffmann, T. C., Mulrow, C. D., Shamseer, L., Tetzlaff, J. M., Akl, E. A., Brennan, S. E., Chou, R., Glanville, J., Grimshaw, J. M., Hróbjartsson, A., Lalu, M. M., Li, T., Loder, E. W., Mayo-Wilson, E., McDonald, S., ... Moher, D. (2021). The PRISMA 2020 statement: An updated guideline for reporting systematic reviews. BMJ, 372, n71. https://doi.org/10.1136/bmj.n71",
      warnMath: "Check arithmetic: reports assessed ({ass}) minus excluded ({exc}) equals {exp}, while included studies is {inc}.",
      okMath: "PRISMA 2020 arithmetic verified and consistent.",
      svg: {
        bannerDb: "Identification of studies via databases and registers",
        bannerOther: "Identification via other methods",
        pId: "IDENTIFICATION",
        pScr: "SCREENING",
        pInc: "INCLUDED",
        idTitle: "Records identified from:",
        idDb: "Databases (n = {n})",
        idReg: "Registers (n = {n})",
        remTitle: "Records removed before screening:",
        remDup: "Duplicate records removed (n = {n})",
        remAuto: "Ineligible by automation (n = {n})",
        remOther: "Removed for other reasons (n = {n})",
        screened: "Records screened\n(n = {n})",
        excludedScr: "Records excluded\n(n = {n})",
        sought: "Reports sought for retrieval\n(n = {n})",
        notRet: "Reports not retrieved\n(n = {n})",
        assessed: "Reports assessed for eligibility\n(n = {n})",
        exclFull: "Reports excluded:",
        included: "Studies included in review (n = {s})\nReports of included studies (n = {r})",
        otherId: "Records identified from:",
        oWeb: "Websites (n = {n})",
        oOrg: "Organisations (n = {n})",
        oCit: "Citation searching (n = {n})"
      },
      docTitle: "Figure 1. PRISMA 2020 Flow Diagram",
      docNote: "Note. Adapted from Page et al. (2021), BMJ, 372, n71. Generated locally with BIVEC Open Lab (somosbivec.com)."
    },
    pt: {
      badges: ["Padrão Page et al. (2021) · BMJ", "Exporta PNG 600 DPI · SVG · Word (.docx)", "100% local no navegador"],
      modeStd: "Apenas bases de dados e registros",
      modeFull: "Bases de dados + outros métodos",
      secId: "1. Identificação",
      secScr: "2. Triagem e elegibilidade",
      secInc: "3. Inclusão",
      secOther: "4. Outros métodos (sites, citações, organizações)",
      fDb: "Registros identificados em bases de dados (n)",
      fReg: "Registros identificados em registros (n)",
      fDup: "Duplicatas removidas antes da triagem (n)",
      fAuto: "Inelegíveis por automação (n)",
      fRemOther: "Removidos por outros motivos (n)",
      fExclTitle: "Excluídos por título e resumo (n)",
      fNotRet: "Relatórios não recuperados (n)",
      fExclReasons: "Motivos de exclusão no texto completo (1 por linha: Motivo = n)",
      fIncStudies: "Estudos incluídos na revisão (n)",
      fIncReports: "Relatórios de estudos incluídos (n)",
      fOtherWeb: "Sites (n)",
      fOtherOrg: "Organizações (n)",
      fOtherCit: "Busca de citações (n)",
      fOtherNotRet: "Não recuperados — outros métodos (n)",
      fOtherExcl: "Excluídos — outros métodos (Motivo = n)",
      dlPng: "Baixar PNG 600 DPI",
      dlSvg: "Baixar SVG vetorial",
      dlDocx: "Exportar para Word (.docx)",
      resetBtn: "Restaurar exemplo",
      copyCite: "Copiar citação PRISMA 2020 (ABNT)",
      copied: "Copiado!",
      citeText: "PAGE, M. J. et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ, v. 372, n71, 2021. DOI: 10.1136/bmj.n71.",
      warnMath: "Verifique a aritmética: relatórios avaliados ({ass}) menos excluídos ({exc}) = {exp}, mas você informou {inc} estudos incluídos.",
      okMath: "Aritmética PRISMA 2020 verificada e consistente.",
      svg: {
        bannerDb: "Identificação de estudos via bases de dados e registros",
        bannerOther: "Identificação via outros métodos",
        pId: "IDENTIFICAÇÃO",
        pScr: "TRIAGEM",
        pInc: "INCLUÍDOS",
        idTitle: "Registros identificados em:",
        idDb: "Bases de dados (n = {n})",
        idReg: "Registros (n = {n})",
        remTitle: "Registros removidos antes da triagem:",
        remDup: "Registros duplicados (n = {n})",
        remAuto: "Inelegíveis por automação (n = {n})",
        remOther: "Outros motivos (n = {n})",
        screened: "Registros triados\n(n = {n})",
        excludedScr: "Registros excluídos\n(n = {n})",
        sought: "Relatórios buscados para recuperação\n(n = {n})",
        notRet: "Relatórios não recuperados\n(n = {n})",
        assessed: "Relatórios avaliados para elegibilidade\n(n = {n})",
        exclFull: "Relatórios excluídos:",
        included: "Estudos incluídos na revisão (n = {s})\nRelatórios de estudos incluídos (n = {r})",
        otherId: "Registros identificados em:",
        oWeb: "Sites (n = {n})",
        oOrg: "Organizações (n = {n})",
        oCit: "Busca de citações (n = {n})"
      },
      docTitle: "Figura 1. Fluxograma PRISMA 2020",
      docNote: "Fonte: Adaptado de Page et al. (2021), BMJ, 372, n71. Gerado localmente no BIVEC Open Lab (somosbivec.com)."
    },
    fr: {
      badges: ["Norme Page et al. (2021) · BMJ", "Export PNG 600 DPI · SVG · Word (.docx)", "100 % local dans le navigateur"],
      modeStd: "Bases de données et registres",
      modeFull: "Bases de données + autres méthodes",
      secId: "1. Identification",
      secScr: "2. Sélection et éligibilité",
      secInc: "3. Inclusion",
      secOther: "4. Autres méthodes (sites web, citations)",
      fDb: "Notices identifiées dans les bases de données (n)",
      fReg: "Notices identifiées dans les registres (n)",
      fDup: "Doublons supprimés avant la sélection (n)",
      fAuto: "Écartés par outils automatisés (n)",
      fRemOther: "Supprimés pour d'autres raisons (n)",
      fExclTitle: "Notices exclues sur titre/résumé (n)",
      fNotRet: "Rapports non récupérés (n)",
      fExclReasons: "Motifs d'exclusion en texte intégral (1 par ligne : Motif = n)",
      fIncStudies: "Études incluses dans la revue (n)",
      fIncReports: "Rapports d'études incluses (n)",
      fOtherWeb: "Sites web (n)",
      fOtherOrg: "Organisations (n)",
      fOtherCit: "Recherche de citations (n)",
      fOtherNotRet: "Non récupérés — autres méthodes (n)",
      fOtherExcl: "Exclus — autres méthodes (Motif = n)",
      dlPng: "Télécharger PNG 600 DPI",
      dlSvg: "Télécharger SVG vectoriel",
      dlDocx: "Exporter en Word (.docx)",
      resetBtn: "Réinitialiser l'exemple",
      copyCite: "Copier la référence PRISMA 2020",
      copied: "Copié !",
      citeText: "Page, M. J., McKenzie, J. E., Bossuyt, P. M., Boutron, I., Hoffmann, T. C., Mulrow, C. D., ... Moher, D. (2021). The PRISMA 2020 statement: An updated guideline for reporting systematic reviews. BMJ, 372, n71. https://doi.org/10.1136/bmj.n71",
      warnMath: "Vérifiez le calcul : rapports évalués ({ass}) moins exclus ({exc}) = {exp}, contre {inc} études incluses.",
      okMath: "Arithmétique PRISMA 2020 vérifiée et cohérente.",
      svg: {
        bannerDb: "Identification des études via bases de données et registres",
        bannerOther: "Identification via d'autres méthodes",
        pId: "IDENTIFICATION",
        pScr: "SÉLECTION",
        pInc: "INCLUSION",
        idTitle: "Notices identifiées via :",
        idDb: "Bases de données (n = {n})",
        idReg: "Registres (n = {n})",
        remTitle: "Notices supprimées avant sélection :",
        remDup: "Doublons (n = {n})",
        remAuto: "Écartées par automatisation (n = {n})",
        remOther: "Autres raisons (n = {n})",
        screened: "Notices sélectionnées\n(n = {n})",
        excludedScr: "Notices exclues\n(n = {n})",
        sought: "Rapports recherchés\n(n = {n})",
        notRet: "Rapports non récupérés\n(n = {n})",
        assessed: "Rapports évalués pour éligibilité\n(n = {n})",
        exclFull: "Rapports exclus :",
        included: "Études incluses dans la revue (n = {s})\nRapports d'études incluses (n = {r})",
        otherId: "Notices identifiées via :",
        oWeb: "Sites web (n = {n})",
        oOrg: "Organisations (n = {n})",
        oCit: "Citations (n = {n})"
      },
      docTitle: "Figure 1. Diagramme de flux PRISMA 2020",
      docNote: "Note. Adapté de Page et al. (2021), BMJ, 372, n71. Généré localement avec BIVEC Open Lab (somosbivec.com)."
    }
  };

  function defaultReasons(lang) {
    if (lang === "en") return "Wrong population = 42\nNo comparator / design = 31\nInsufficient outcome data = 21";
    if (lang === "pt") return "População fora do critério = 42\nDesenho incompatível = 31\nDados insuficientes = 21";
    if (lang === "fr") return "Population hors critères = 42\nPlan d'étude inadapté = 31\nDonnées insuffisantes = 21";
    return "Población fuera de criterio = 42\nDiseño no elegible = 31\nDatos insuficientes = 21";
  }

  function defaultOtherReasons(lang) {
    if (lang === "en") return "Duplicate of database record = 6\nWrong outcome = 4";
    if (lang === "pt") return "Duplicata da base principal = 6\nDesfecho diferente = 4";
    if (lang === "fr") return "Doublon des bases = 6\nCritère différent = 4";
    return "Duplicado de base principal = 6\nDesenlace distinto = 4";
  }

  function parseReasons(str) {
    var lines = String(str || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var list = [];
    var total = 0;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      // Support real-world academic/student formats:
      // "Reason = 14", "Reason: 14", "Reason - 14", "Reason (n=14)", "Reason (n = 14)", "Reason (14)", "Reason [n = 14]", "Reason, n=14", "Reason   14"
      var m =
        ln.match(/^(.*?)\s*[\(\[]\s*(?:n\s*[=:]\s*)?(\d+)\s*[\)\]]\s*$/i) ||
        ln.match(/^(.*?)[,;]\s*n\s*[=:]\s*(\d+)\s*$/i) ||
        ln.match(/^(.*?)(?:[=:]|\s+[–—-]\s*|\s*[–—-]\s+)(?:n\s*[=:]\s*)?(\d+)\s*$/i) ||
        ln.match(/^(.*\S)\s+(\d+)\s*$/);
      if (m) {
        var n = parseInt(m[2], 10) || 0;
        var cleanLbl = m[1].replace(/[\s,;:–—-]+$/, "").trim() || ln;
        list.push({ label: cleanLbl, n: n });
        total += n;
      } else {
        list.push({ label: ln, n: 0 });
      }
    }
    return { list: list, total: total };
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fitLabel(s, maxLen) {
    var t = String(s == null ? "" : s);
    return t.length > maxLen ? t.slice(0, maxLen - 1) + "…" : t;
  }

  function drawBox(x, y, w, h, lines, opts) {
    opts = opts || {};
    var stroke = opts.stroke || "#142B47";
    var fill = opts.fill || "#FFFFFF";
    var textColor = opts.color || "#0F172A";
    var lh = 16;
    var startY = y + Math.max(20, (h - (lines.length - 1) * lh) / 2 + 4);
    var tspans = lines.map(function (ln, idx) {
      var weight = (idx === 0 && opts.boldFirst) ? ' font-weight="700"' : '';
      return '<text x="' + (opts.align === "left" ? x + 12 : x + w / 2) + '" y="' + (startY + idx * lh) + '" text-anchor="' + (opts.align === "left" ? "start" : "middle") + '" font-family="Inter, Arial, sans-serif" font-size="12.5" fill="' + textColor + '"' + weight + '>' + esc(ln) + '</text>';
    }).join("");
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>' + tspans;
  }

  function drawArrow(x1, y1, x2, y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#334155" stroke-width="1.5" marker-end="url(#prismaArr)"/>';
  }

  function buildSvg(st, T) {
    if (typeof T === "string" || !T) T = COPY[T] || COPY.es;
    var S = T.svg;
    var isFull = st.mode === "full";
    var W = isFull ? 1060 : 760;

    var num = function (v) { var n = Math.floor(Number(v)); return isFinite(n) && n > 0 ? n : 0; };
    var vDb = num(st.db), vReg = num(st.reg), vDup = num(st.dup), vAuto = num(st.auto), vRemO = num(st.remOther);
    var vExT = num(st.exclTitle), vNotR = num(st.notRet), vIncS = num(st.incStudies), vIncR = num(st.incReports);
    var vOWeb = num(st.otherWeb), vOOrg = num(st.otherOrg), vOCit = num(st.otherCit), vONot = num(st.otherNotRet);

    var idTotal = vDb + vReg;
    var remTotal = vDup + vAuto + vRemO;
    var screened = Math.max(0, idTotal - remTotal);
    var sought = Math.max(0, screened - vExT);
    var assessed = Math.max(0, sought - vNotR);
    var parsedExcl = parseReasons(st.exclReasons);

    var otherTotal = vOWeb + vOOrg + vOCit;
    var otherAssessed = Math.max(0, otherTotal - vONot);
    var parsedOtherExcl = parseReasons(st.otherExcl);

    // Dynamically expand Assessed/Excluded box height if > 6 exclusion reasons (up to 12 shown cleanly)
    var visibleReasons = parsedExcl.list.slice(0, 12);
    var extraRows = Math.max(0, visibleReasons.length - 6);
    var assessedH = 156 + extraRows * 18;
    var incY = 404 + assessedH + 18;
    var H = incY + 112;

    var parts = [];
    parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">');
    parts.push('<defs><marker id="prismaArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/></marker></defs>');
    parts.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');

    // Top banners
    parts.push(drawBox(70, 18, 660, 36, [S.bannerDb], { fill: "#142B47", stroke: "#142B47", color: "#FFFFFF", boldFirst: true }));
    if (isFull) {
      parts.push(drawBox(755, 18, 285, 36, [S.bannerOther], { fill: "#0F766E", stroke: "#0F766E", color: "#FFFFFF", boldFirst: true }));
    }

    // Left vertical phase strips
    function phaseBar(y, h, label, fill) {
      var cx = 36, cy = y + h / 2;
      return '<rect x="18" y="' + y + '" width="36" height="' + h + '" rx="8" fill="' + fill + '"/>' +
        '<text x="' + cx + '" y="' + cy + '" transform="rotate(-90 ' + cx + ' ' + cy + ')" text-anchor="middle" dominant-baseline="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="1" fill="#142B47">' + esc(label) + '</text>';
    }
    parts.push(phaseBar(70, 118, S.pId, "#CCFBF1"));
    parts.push(phaseBar(206, (404 + assessedH) - 206, S.pScr, "#E2E8F0"));
    parts.push(phaseBar(incY, 92, S.pInc, "#D1FAE5"));

    // Identification boxes
    parts.push(drawBox(70, 70, 305, 118, [
      S.idTitle,
      S.idDb.replace("{n}", vDb),
      S.idReg.replace("{n}", vReg)
    ], { align: "left", boldFirst: true, stroke: "#0F766E" }));

    parts.push(drawBox(425, 70, 305, 118, [
      S.remTitle,
      S.remDup.replace("{n}", vDup),
      S.remAuto.replace("{n}", vAuto),
      S.remOther.replace("{n}", vRemO)
    ], { align: "left", boldFirst: true, stroke: "#64748B", fill: "#F8FAFC" }));

    parts.push(drawArrow(375, 129, 425, 129));
    parts.push(drawArrow(222, 188, 222, 206));

    // Screening row 1
    parts.push(drawBox(70, 206, 305, 74, S.screened.replace("{n}", screened).split("\n"), { boldFirst: true }));
    parts.push(drawBox(425, 206, 305, 74, S.excludedScr.replace("{n}", vExT).split("\n"), { stroke: "#64748B", fill: "#F8FAFC" }));
    parts.push(drawArrow(375, 243, 425, 243));
    parts.push(drawArrow(222, 280, 222, 304));

    // Sought for retrieval
    parts.push(drawBox(70, 304, 305, 74, S.sought.replace("{n}", sought).split("\n"), { boldFirst: true }));
    parts.push(drawBox(425, 304, 305, 74, S.notRet.replace("{n}", vNotR).split("\n"), { stroke: "#64748B", fill: "#F8FAFC" }));
    parts.push(drawArrow(375, 341, 425, 341));
    parts.push(drawArrow(222, 378, 222, 404));

    // Assessed for eligibility + exclusion reasons
    parts.push(drawBox(70, 404, 305, assessedH, S.assessed.replace("{n}", assessed).split("\n"), { boldFirst: true }));
    var exclLines = [S.exclFull + " (n = " + parsedExcl.total + ")"].concat(
      visibleReasons.map(function (it) { return "• " + fitLabel(it.label, 28) + " (n = " + it.n + ")"; })
    );
    parts.push(drawBox(425, 404, 305, assessedH, exclLines, { align: "left", boldFirst: true, stroke: "#64748B", fill: "#F8FAFC" }));
    parts.push(drawArrow(375, 404 + Math.round(assessedH / 2), 425, 404 + Math.round(assessedH / 2)));
    parts.push(drawArrow(222, 404 + assessedH, 222, incY));

    // Included box
    var incLines = S.included.replace("{s}", vIncS).replace("{r}", vIncR).split("\n");
    parts.push(drawBox(70, incY, 305, 92, incLines, { boldFirst: true, stroke: "#0F766E", fill: "#ECFDF5" }));

    // Optional Other Methods right column
    if (isFull) {
      parts.push(drawBox(755, 70, 285, 118, [
        S.otherId,
        S.oWeb.replace("{n}", vOWeb),
        S.oOrg.replace("{n}", vOOrg),
        S.oCit.replace("{n}", vOCit)
      ], { align: "left", boldFirst: true, stroke: "#0F766E" }));
      parts.push(drawArrow(897, 188, 897, 304));
      parts.push(drawBox(755, 304, 285, 74, S.sought.replace("{n}", otherTotal).split("\n"), { boldFirst: true }));
      parts.push(drawArrow(897, 378, 897, 404));
      var oExclLines = [S.assessed.replace("{n}", otherAssessed).replace("\n", " "), S.notRet.replace("{n}", vONot).replace("\n", " "), S.exclFull + " (n = " + parsedOtherExcl.total + ")"].concat(
        parsedOtherExcl.list.slice(0, 4).map(function (it) { return "• " + fitLabel(it.label, 24) + " (n = " + it.n + ")"; })
      );
      parts.push(drawBox(755, 404, 285, assessedH, oExclLines, { align: "left", boldFirst: true, stroke: "#64748B", fill: "#F8FAFC" }));
      // Connect Other Methods into Included
      parts.push('<path d="M 897 ' + (404 + assessedH) + ' L 897 ' + (incY + 46) + ' L 375 ' + (incY + 46) + '" fill="none" stroke="#334155" stroke-width="1.5" marker-end="url(#prismaArr)"/>');
    }

    parts.push('</svg>');
    var expectedInc = Math.max(0, assessed - parsedExcl.total) + (isFull ? Math.max(0, otherAssessed - parsedOtherExcl.total) : 0);
    return {
      svg: parts.join(""),
      width: W,
      height: H,
      assessed: assessed + (isFull ? otherAssessed : 0),
      excludedFull: parsedExcl.total + (isFull ? parsedOtherExcl.total : 0),
      expectedInc: expectedInc
    };
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var draftKey = "prisma:" + lang;
    var initState = function () {
      return {
        mode: "std",
        db: 1420,
        reg: 0,
        dup: 318,
        auto: 0,
        remOther: 0,
        exclTitle: 984,
        notRet: 0,
        exclReasons: defaultReasons(lang),
        incStudies: 24,
        incReports: 24,
        otherWeb: 12,
        otherOrg: 4,
        otherCit: 8,
        otherNotRet: 2,
        otherExcl: defaultOtherReasons(lang)
      };
    };
    var st = initState();
    var saved = global.BivecOoxmlKit && global.BivecOoxmlKit.loadDraft ? global.BivecOoxmlKit.loadDraft(draftKey) : null;
    if (saved && typeof saved === "object") {
      Object.keys(st).forEach(function (k) {
        if (saved[k] !== undefined && saved[k] !== null) st[k] = saved[k];
      });
    }

    function numField(id, label, val) {
      return '<div class="bev-field"><label for="' + id + '">' + esc(label) + '</label><input type="number" min="0" step="1" id="' + id + '" class="bev-input" value="' + val + '" /></div>';
    }

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-tabs" role="tablist">' +
          '<button type="button" class="bev-tab' + (st.mode !== "full" ? " is-active" : "") + '" role="tab" data-pmode="std" aria-selected="' + (st.mode !== "full" ? "true" : "false") + '">' + esc(T.modeStd) + '</button>' +
          '<button type="button" class="bev-tab' + (st.mode === "full" ? " is-active" : "") + '" role="tab" data-pmode="full" aria-selected="' + (st.mode === "full" ? "true" : "false") + '">' + esc(T.modeFull) + '</button>' +
        '</div>' +
        '<div class="bev-split">' +
          '<div class="bev-panel">' +
            '<h2 style="margin:0 0 0.7rem;font-size:1rem;">' + esc(T.secId) + '</h2>' +
            numField("prDb", T.fDb, st.db) +
            numField("prReg", T.fReg, st.reg) +
            numField("prDup", T.fDup, st.dup) +
            numField("prAuto", T.fAuto, st.auto) +
            numField("prRemO", T.fRemOther, st.remOther) +
            '<h2 style="margin:1rem 0 0.7rem;font-size:1rem;">' + esc(T.secScr) + '</h2>' +
            numField("prExT", T.fExclTitle, st.exclTitle) +
            numField("prNotR", T.fNotRet, st.notRet) +
            '<div class="bev-field"><label for="prReas">' + esc(T.fExclReasons) + '</label><textarea id="prReas" class="bev-textarea">' + esc(st.exclReasons) + '</textarea></div>' +
            '<h2 style="margin:1rem 0 0.7rem;font-size:1rem;">' + esc(T.secInc) + '</h2>' +
            numField("prIncS", T.fIncStudies, st.incStudies) +
            numField("prIncR", T.fIncReports, st.incReports) +
            '<div id="prOtherBox"' + (st.mode === "full" ? '' : ' hidden') + '>' +
              '<h2 style="margin:1rem 0 0.7rem;font-size:1rem;">' + esc(T.secOther) + '</h2>' +
              numField("prOWeb", T.fOtherWeb, st.otherWeb) +
              numField("prOOrg", T.fOtherOrg, st.otherOrg) +
              numField("prOCit", T.fOtherCit, st.otherCit) +
              numField("prONot", T.fOtherNotRet, st.otherNotRet) +
              '<div class="bev-field"><label for="prOExc">' + esc(T.fOtherExcl) + '</label><textarea id="prOExc" class="bev-textarea">' + esc(st.otherExcl) + '</textarea></div>' +
            '</div>' +
            '<button type="button" class="bev-btn" id="prResetBtn" style="width:100%;margin-top:0.4rem;">' + esc(T.resetBtn) + '</button>' +
          '</div>' +
          '<div>' +
            '<div class="bev-panel">' +
              '<div class="bev-row bev-row--stack-sm" style="margin-bottom:0.85rem;">' +
                '<button type="button" class="bev-btn bev-btn--primary" id="prDlPng">' + esc(T.dlPng) + '</button>' +
                '<button type="button" class="bev-btn" id="prDlSvg">' + esc(T.dlSvg) + '</button>' +
                '<button type="button" class="bev-btn bev-btn--teal" id="prDlDocx">' + esc(T.dlDocx) + '</button>' +
              '</div>' +
              '<div id="prCheck" aria-live="polite"></div>' +
              '<div class="bev-svg-stage" id="prStage"></div>' +
              '<div class="bev-row" style="margin-top:0.85rem;justify-content:space-between;">' +
                '<button type="button" class="bev-btn" id="prCopyCite">' + esc(T.copyCite) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (global.BivecOoxmlKit && global.BivecOoxmlKit.guardWheelNumbers) {
      global.BivecOoxmlKit.guardWheelNumbers(root);
    }

    var lastRender = null;
    var stage = root.querySelector("#prStage");
    var checkEl = root.querySelector("#prCheck");
    var otherBox = root.querySelector("#prOtherBox");

    function readInputs() {
      function g(id) { return Math.max(0, parseInt((root.querySelector("#" + id) || {}).value || "0", 10) || 0); }
      st.db = g("prDb"); st.reg = g("prReg"); st.dup = g("prDup"); st.auto = g("prAuto"); st.remOther = g("prRemO");
      st.exclTitle = g("prExT"); st.notRet = g("prNotR");
      st.exclReasons = (root.querySelector("#prReas") || {}).value || "";
      st.incStudies = g("prIncS"); st.incReports = g("prIncR");
      st.otherWeb = g("prOWeb"); st.otherOrg = g("prOOrg"); st.otherCit = g("prOCit"); st.otherNotRet = g("prONot");
      st.otherExcl = (root.querySelector("#prOExc") || {}).value || "";
    }

    function render(persist) {
      readInputs();
      if (persist && global.BivecOoxmlKit && global.BivecOoxmlKit.saveDraft) {
        global.BivecOoxmlKit.saveDraft(draftKey, st);
      }
      otherBox.hidden = st.mode !== "full";
      lastRender = buildSvg(st, T);
      stage.innerHTML = lastRender.svg;
      if (lastRender.expectedInc !== st.incStudies) {
        checkEl.innerHTML = '<div class="bev-notice bev-notice--warn">' +
          esc(T.warnMath.replace("{ass}", lastRender.assessed).replace("{exc}", lastRender.excludedFull).replace("{exp}", lastRender.expectedInc).replace("{inc}", st.incStudies)) +
          '</div>';
      } else {
        checkEl.innerHTML = '<div class="bev-notice bev-notice--ok">' + esc(T.okMath) + '</div>';
      }
    }

    root.querySelectorAll("[data-pmode]").forEach(function (b) {
      b.addEventListener("click", function () {
        st.mode = b.getAttribute("data-pmode");
        root.querySelectorAll("[data-pmode]").forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-selected", on ? "true" : "false");
          x.classList.toggle("is-active", on);
        });
        render(true);
      });
    });

    root.querySelectorAll("input, textarea").forEach(function (el) {
      el.addEventListener("input", function () { render(true); });
    });

    root.querySelector("#prResetBtn").addEventListener("click", function () {
      st = initState();
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.clearDraft) global.BivecOoxmlKit.clearDraft(draftKey);
      var map = { prDb: st.db, prReg: st.reg, prDup: st.dup, prAuto: st.auto, prRemO: st.remOther, prExT: st.exclTitle, prNotR: st.notRet, prReas: st.exclReasons, prIncS: st.incStudies, prIncR: st.incReports, prOWeb: st.otherWeb, prOOrg: st.otherOrg, prOCit: st.otherCit, prONot: st.otherNotRet, prOExc: st.otherExcl };
      Object.keys(map).forEach(function (k) { var el = root.querySelector("#" + k); if (el) el.value = map[k]; });
      root.querySelectorAll("[data-pmode]").forEach(function (x) {
        var on = x.getAttribute("data-pmode") === "std";
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.classList.toggle("is-active", on);
      });
      render(false);
    });

    root.querySelector("#prDlSvg").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.triggerDownload(lastRender.svg, "PRISMA_2020_BIVEC_" + lang + ".svg", "image/svg+xml;charset=utf-8");
    });

    root.querySelector("#prDlPng").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.svgToPng(lastRender.svg, lastRender.width, lastRender.height, 3).then(function (png) {
        global.BivecOoxmlKit.triggerDownload(png.blob, "PRISMA_2020_600DPI_BIVEC_" + lang + ".png", "image/png");
      });
    });

    root.querySelector("#prDlDocx").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.svgToPng(lastRender.svg, lastRender.width, lastRender.height, 3).then(function (png) {
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: T.docTitle },
            { type: "image", pngBytes: png.bytes, width: png.width, height: png.height, alt: T.docTitle },
            { type: "note", text: T.docNote }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "PRISMA_2020_BIVEC_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
    });

    var citeBtn = root.querySelector("#prCopyCite");
    citeBtn.addEventListener("click", function () {
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
        global.BivecOoxmlKit.copyTextWithFeedback(citeBtn, T.citeText, T.copied, T.copyCite);
      }
    });

    render(false);
  }

  global.BivecPrisma2020 = { mount: mount, buildSvg: buildSvg, parseReasons: parseReasons };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecPrisma2020;
})(typeof window !== "undefined" ? window : globalThis);

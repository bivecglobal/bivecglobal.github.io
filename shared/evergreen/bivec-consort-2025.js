/* BIVEC Open Lab — CONSORT 2025 Flow Diagram Generator (2-Arm & 3-Arm RCT, SVG + 600 DPI PNG + Word .docx, 4 languages, 0-PII) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["Estándar CONSORT 2025 (Hopewell et al., BMJ)", "Exporta PNG 600 DPI · SVG · Word (.docx)", "100 % local · 0 PII"],
      mode2: "Ensayo de 2 brazos (ECA estándar)",
      mode3: "Ensayo de 3 brazos",
      secEnr: "1. Reclutamiento (Enrollment)",
      secArm1: "2. Brazo A (Intervención)",
      secArm2: "3. Brazo B (Control)",
      secArm3: "4. Brazo C (Tercer brazo)",
      fAssessed: "Evaluados para elegibilidad (n)",
      fExclCriteria: "No cumplieron criterios de inclusión (n)",
      fExclDeclined: "Rechazaron participar (n)",
      fExclOther: "Otras razones de exclusión (n)",
      fArmName: "Nombre del brazo",
      fAlloc: "Asignados aleatoriamente (n)",
      fRecv: "Recibieron intervención asignada (n)",
      fNotRecvReason: "Motivo si no la recibieron",
      fLost: "Perdidos en el seguimiento (n)",
      fLostReason: "Motivo pérdida de seguimiento",
      fDisc: "Interrumpieron intervención (n)",
      fDiscReason: "Motivo interrupción",
      fAnal: "Analizados en desenlace primario (n)",
      fExclAnal: "Excluidos del análisis (n)",
      fExclAnalReason: "Motivo exclusión del análisis",
      dlPng: "Descargar PNG 600 DPI",
      dlSvg: "Descargar SVG vectorial",
      dlDocx: "Exportar a Word (.docx)",
      resetBtn: "Restablecer ejemplo",
      copyCite: "Copiar cita CONSORT 2025 (APA 7)",
      copied: "¡Copiado!",
      citeText: "Hopewell, S., Chan, A.-W., Collins, G. S., Hróbjartsson, A., Moher, D., Schulz, K. F., Tunn, R., Aggarwal, R., Berkwits, M., Berlin, J. A., Bhandari, N., Butcher, N. J., Campbell, M. K., Chidebe, R. C. W., Elbourne, D., Farmer, A., Fergusson, D. A., Golub, R. M., Goodman, S. N., ... Boutron, I. (2025). CONSORT 2025 statement: Updated guideline for reporting randomised trials. BMJ, 389, e081123. https://doi.org/10.1136/bmj-2024-081123",
      okMath: "Aritmética CONSORT 2025 verificada (reclutamiento, aleatorización y brazos consistentes).",
      warnSum: "Revisa la aritmética: aleatorizados ({rand}) no coincide con la suma de brazos ({sum}).",
      warnAss: "Evaluados ({ass}) es menor que excluidos ({exc}).",
      warnArm: "En «{name}»: recibidos ({r}) supera a asignados ({a}).",
      svg: {
        banner: "Diagrama de flujo CONSORT 2025",
        pEnr: "RECLUTAMIENTO",
        pAll: "ASIGNACIÓN",
        pFol: "SEGUIMIENTO",
        pAna: "ANÁLISIS",
        assessed: "Evaluados para elegibilidad (n = {n})",
        excluded: "Excluidos (n = {n})",
        exCrit: "• No cumplieron criterios (n = {n})",
        exDec: "• Rechazaron participar (n = {n})",
        exOth: "• Otras razones (n = {n})",
        randomized: "Aleatorizados (n = {n})",
        alloc: "Asignados a {name} (n = {n})",
        recv: "• Recibieron intervención (n = {n})",
        notRecv: "• No recibieron intervención (n = {n})",
        lost: "Perdidos en seguimiento (n = {n})",
        disc: "Interrumpieron intervención (n = {n})",
        analyzed: "Analizados (n = {n})",
        exclAnal: "• Excluidos del análisis (n = {n})"
      },
      docTitle: "Figura 1. Diagrama de flujo CONSORT 2025",
      docNote: "Nota. Adaptado de Hopewell et al. (2025), CONSORT 2025 Statement, BMJ, 389, e081123. Generado localmente con BIVEC Open Lab (somosbivec.com).",
      nextTitle: "¿Siguiente paso para tu manuscrito?",
      nextLinks: [
        { label: "Tabla 1 Clínica en Word (p-valor y SMD)", href: "/herramientas/tabla-1-clinica/" },
        { label: "Curva Kaplan-Meier (Log-Rank)", href: "/herramientas/curva-kaplan-meier/" },
        { label: "Diagrama PRISMA 2020", href: "/herramientas/diagrama-prisma-2020/" }
      ]
    },
    en: {
      badges: ["CONSORT 2025 Standard (Hopewell et al., BMJ)", "Export 600 DPI PNG · SVG · Word (.docx)", "100% local · 0-PII"],
      mode2: "2-Arm Trial (Standard RCT)",
      mode3: "3-Arm Trial",
      secEnr: "1. Enrollment",
      secArm1: "2. Arm A (Intervention)",
      secArm2: "3. Arm B (Control)",
      secArm3: "4. Arm C (Third Arm)",
      fAssessed: "Assessed for eligibility (n)",
      fExclCriteria: "Not meeting inclusion criteria (n)",
      fExclDeclined: "Declined to participate (n)",
      fExclOther: "Other exclusion reasons (n)",
      fArmName: "Arm label",
      fAlloc: "Allocated to arm (n)",
      fRecv: "Received allocated intervention (n)",
      fNotRecvReason: "Reason did not receive",
      fLost: "Lost to follow-up (n)",
      fLostReason: "Reason lost to follow-up",
      fDisc: "Discontinued intervention (n)",
      fDiscReason: "Reason discontinued",
      fAnal: "Analyzed for primary outcome (n)",
      fExclAnal: "Excluded from analysis (n)",
      fExclAnalReason: "Reason excluded from analysis",
      dlPng: "Download PNG 600 DPI",
      dlSvg: "Download vector SVG",
      dlDocx: "Export to Word (.docx)",
      resetBtn: "Reset example",
      copyCite: "Copy CONSORT 2025 citation (APA 7)",
      copied: "Copied!",
      citeText: "Hopewell, S., Chan, A.-W., Collins, G. S., Hróbjartsson, A., Moher, D., Schulz, K. F., Tunn, R., ... Boutron, I. (2025). CONSORT 2025 statement: Updated guideline for reporting randomised trials. BMJ, 389, e081123. https://doi.org/10.1136/bmj-2024-081123",
      okMath: "CONSORT 2025 arithmetic verified (enrolment, randomisation, and arms match).",
      warnSum: "Check arithmetic: randomized ({rand}) does not equal sum of arms ({sum}).",
      warnAss: "Assessed ({ass}) is smaller than excluded ({exc}).",
      warnArm: "In \"{name}\": received ({r}) exceeds allocated ({a}).",
      svg: {
        banner: "CONSORT 2025 Flow Diagram",
        pEnr: "ENROLMENT",
        pAll: "ALLOCATION",
        pFol: "FOLLOW-UP",
        pAna: "ANALYSIS",
        assessed: "Assessed for eligibility (n = {n})",
        excluded: "Excluded (n = {n})",
        exCrit: "• Not meeting inclusion criteria (n = {n})",
        exDec: "• Declined to participate (n = {n})",
        exOth: "• Other reasons (n = {n})",
        randomized: "Randomized (n = {n})",
        alloc: "Allocated to {name} (n = {n})",
        recv: "• Received allocated intervention (n = {n})",
        notRecv: "• Did not receive intervention (n = {n})",
        lost: "Lost to follow-up (n = {n})",
        disc: "Discontinued intervention (n = {n})",
        analyzed: "Analyzed (n = {n})",
        exclAnal: "• Excluded from analysis (n = {n})"
      },
      docTitle: "Figure 1. CONSORT 2025 Participant Flow Diagram",
      docNote: "Note. Adapted from Hopewell et al. (2025), CONSORT 2025 Statement, BMJ, 389, e081123. Generated locally with BIVEC Open Lab (somosbivec.com).",
      nextTitle: "Next step for your clinical trial paper?",
      nextLinks: [
        { label: "Clinical Table 1 Generator (Word + SMD)", href: "/en/tools/table-1-generator/" },
        { label: "Kaplan-Meier Survival Curve", href: "/en/tools/kaplan-meier-survival/" },
        { label: "PRISMA 2020 Flow Diagram", href: "/en/tools/prisma-2020-flow-diagram-generator/" }
      ]
    },
    pt: {
      badges: ["Padrão CONSORT 2025 (Hopewell et al., BMJ)", "Exporta PNG 600 DPI · SVG · Word (.docx)", "100% local · 0-PII"],
      mode2: "Ensaio de 2 braços (ECR padrão)",
      mode3: "Ensaio de 3 braços",
      secEnr: "1. Recrutamento (Enrollment)",
      secArm1: "2. Braço A (Intervenção)",
      secArm2: "3. Braço B (Controle)",
      secArm3: "4. Braço C (Terceiro braço)",
      fAssessed: "Avaliados para elegibilidade (n)",
      fExclCriteria: "Não atenderam critérios de inclusão (n)",
      fExclDeclined: "Recusaram participar (n)",
      fExclOther: "Outros motivos de exclusão (n)",
      fArmName: "Nome do braço",
      fAlloc: "Alocados aleatoriamente (n)",
      fRecv: "Receberam a intervenção alocada (n)",
      fNotRecvReason: "Motivo de não receber",
      fLost: "Perdas de seguimento (n)",
      fLostReason: "Motivo da perda",
      fDisc: "Descontinuaram intervenção (n)",
      fDiscReason: "Motivo da descontinuação",
      fAnal: "Analisados no desfecho primário (n)",
      fExclAnal: "Excluídos da análise (n)",
      fExclAnalReason: "Motivo exclusão da análise",
      dlPng: "Baixar PNG 600 DPI",
      dlSvg: "Baixar SVG vetorial",
      dlDocx: "Exportar para Word (.docx)",
      resetBtn: "Restaurar exemplo",
      copyCite: "Copiar citação CONSORT 2025 (ABNT)",
      copied: "Copiado!",
      citeText: "HOPEWELL, S. et al. CONSORT 2025 statement: updated guideline for reporting randomised trials. BMJ, v. 389, e081123, 2025. DOI: 10.1136/bmj-2024-081123.",
      okMath: "Aritmética CONSORT 2025 verificada (recrutamento, randomização e braços consistentes).",
      warnSum: "Verifique a aritmética: randomizados ({rand}) difere da soma dos braços ({sum}).",
      warnAss: "Avaliados ({ass}) é menor que excluídos ({exc}).",
      warnArm: "Em «{name}»: receberam ({r}) excede alocados ({a}).",
      svg: {
        banner: "Fluxograma CONSORT 2025",
        pEnr: "RECRUTAMENTO",
        pAll: "ALOCAÇÃO",
        pFol: "SEGUIMENTO",
        pAna: "ANÁLISE",
        assessed: "Avaliados para elegibilidade (n = {n})",
        excluded: "Excluídos (n = {n})",
        exCrit: "• Não atenderam critérios (n = {n})",
        exDec: "• Recusaram participar (n = {n})",
        exOth: "• Outros motivos (n = {n})",
        randomized: "Randomizados (n = {n})",
        alloc: "Alocados em {name} (n = {n})",
        recv: "• Receberam intervenção (n = {n})",
        notRecv: "• Não receberam intervenção (n = {n})",
        lost: "Perdas de seguimento (n = {n})",
        disc: "Descontinuaram intervenção (n = {n})",
        analyzed: "Analisados (n = {n})",
        exclAnal: "• Excluídos da análise (n = {n})"
      },
      docTitle: "Figura 1. Fluxograma CONSORT 2025",
      docNote: "Fonte: Adaptado de Hopewell et al. (2025), CONSORT 2025 Statement, BMJ, 389, e081123. Gerado localmente no BIVEC Open Lab (somosbivec.com).",
      nextTitle: "Próximo passo para o seu artigo ou TCC?",
      nextLinks: [
        { label: "Gerador de Tabela 1 no Word (p-valor e SMD)", href: "/pt/ferramentas/tabela-1-clinica/" },
        { label: "Curva Kaplan-Meier (Log-Rank)", href: "/pt/ferramentas/curva-kaplan-meier/" },
        { label: "Fluxograma PRISMA 2020", href: "/pt/ferramentas/fluxograma-prisma-2020/" }
      ]
    },
    fr: {
      badges: ["Norme CONSORT 2025 (Hopewell et al., BMJ)", "Export PNG 600 DPI · SVG · Word (.docx)", "100 % local · 0-PII"],
      mode2: "Essai à 2 bras (ECR standard)",
      mode3: "Essai à 3 bras",
      secEnr: "1. Inclusion (Enrollment)",
      secArm1: "2. Bras A (Intervention)",
      secArm2: "3. Bras B (Contrôle)",
      secArm3: "4. Bras C (Troisième bras)",
      fAssessed: "Évalués pour l'éligibilité (n)",
      fExclCriteria: "Ne répondant pas aux critères (n)",
      fExclDeclined: "Ont refusé de participer (n)",
      fExclOther: "Autres motifs d'exclusion (n)",
      fArmName: "Nom du bras",
      fAlloc: "Alloués par randomisation (n)",
      fRecv: "Ont reçu l'intervention allouée (n)",
      fNotRecvReason: "Motif si non reçue",
      fLost: "Perdus de vue (n)",
      fLostReason: "Motif perte de vue",
      fDisc: "Ont arrêté l'intervention (n)",
      fDiscReason: "Motif d'arrêt",
      fAnal: "Analysés pour le critère principal (n)",
      fExclAnal: "Exclus de l'analyse (n)",
      fExclAnalReason: "Motif d'exclusion de l'analyse",
      dlPng: "Télécharger PNG 600 DPI",
      dlSvg: "Télécharger SVG vectoriel",
      dlDocx: "Exporter en Word (.docx)",
      resetBtn: "Réinitialiser l'exemple",
      copyCite: "Copier la référence CONSORT 2025",
      copied: "Copié !",
      citeText: "Hopewell, S., Chan, A.-W., Collins, G. S., Hróbjartsson, A., Moher, D., Schulz, K. F., ... Boutron, I. (2025). CONSORT 2025 statement: Updated guideline for reporting randomised trials. BMJ, 389, e081123. https://doi.org/10.1136/bmj-2024-081123",
      okMath: "Arithmétique CONSORT 2025 vérifiée (inclusion, randomisation et bras cohérents).",
      warnSum: "Vérifiez le calcul : randomisés ({rand}) diffère de la somme des bras ({sum}).",
      warnAss: "Évalués ({ass}) est inférieur aux exclus ({exc}).",
      warnArm: "Dans « {name} » : reçus ({r}) dépasse alloués ({a}).",
      svg: {
        banner: "Diagramme de flux CONSORT 2025",
        pEnr: "INCLUSION",
        pAll: "ALLOCATION",
        pFol: "SUIVI",
        pAna: "ANALYSE",
        assessed: "Évalués pour l'éligibilité (n = {n})",
        excluded: "Exclus (n = {n})",
        exCrit: "• Hors critères d'inclusion (n = {n})",
        exDec: "• Refus de participer (n = {n})",
        exOth: "• Autres motifs (n = {n})",
        randomized: "Randomisés (n = {n})",
        alloc: "Alloués à {name} (n = {n})",
        recv: "• Ont reçu l'intervention (n = {n})",
        notRecv: "• N'ont pas reçu l'intervention (n = {n})",
        lost: "Perdus de vue (n = {n})",
        disc: "Intervention interrompue (n = {n})",
        analyzed: "Analysés (n = {n})",
        exclAnal: "• Exclus de l'analyse (n = {n})"
      },
      docTitle: "Figure 1. Diagramme de flux CONSORT 2025",
      docNote: "Note. Adapté de Hopewell et al. (2025), CONSORT 2025 Statement, BMJ, 389, e081123. Généré localement avec BIVEC Open Lab (somosbivec.com).",
      nextTitle: "Étape suivante pour votre article clinique ?",
      nextLinks: [
        { label: "Générateur de Tableau 1 Word (p et SMD)", href: "/fr/outils/generateur-tableau-1/" },
        { label: "Courbe de survie Kaplan-Meier", href: "/fr/outils/courbe-kaplan-meier/" },
        { label: "Diagramme de flux PRISMA 2020", href: "/fr/outils/diagramme-flux-prisma-2020/" }
      ]
    }
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function defaultArms(lang) {
    var labels = {
      es: ["Intervención (TCC)", "Control activo", "Lista de espera"],
      en: ["Intervention (CBT)", "Active Control", "Waitlist Arm"],
      pt: ["Intervenção (TCC)", "Controle ativo", "Lista de espera"],
      fr: ["Intervention (TCC)", "Contrôle actif", "Liste d'attente"]
    }[lang] || ["Intervention", "Control", "Arm C"];
    var r1 = { es: "Retiro previo", en: "Withdrew consent", pt: "Desistência prévia", fr: "Retrait préalable" }[lang] || "Withdrew";
    var r2 = { es: "Sin contacto", en: "Unable to contact", pt: "Sem contato", fr: "Injoignable" }[lang] || "No contact";
    var r3 = { es: "Datos incompletos", en: "Missing baseline", pt: "Dados ausentes", fr: "Données manquantes" }[lang] || "Missing";
    return [
      { name: labels[0], alloc: 64, recv: 62, notRecvReason: r1, lost: 4, lostReason: r2, disc: 2, discReason: "", anal: 64, exclAnal: 0, exclAnalReason: "" },
      { name: labels[1], alloc: 64, recv: 63, notRecvReason: r1, lost: 5, lostReason: r2, disc: 1, discReason: "", anal: 63, exclAnal: 1, exclAnalReason: r3 },
      { name: labels[2], alloc: 60, recv: 58, notRecvReason: r1, lost: 3, lostReason: r2, disc: 1, discReason: "", anal: 60, exclAnal: 0, exclAnalReason: "" }
    ];
  }

  function wrapLines(text, maxChars) {
    var out = [];
    String(text || "").split("\n").forEach(function (para) {
      var words = para.split(/\s+/);
      var line = "";
      words.forEach(function (w) {
        if (!line) line = w;
        else if ((line + " " + w).length <= maxChars) line += " " + w;
        else { out.push(line); line = w; }
      });
      if (line) out.push(line);
    });
    return out;
  }

  function svgBox(x, y, w, h, lines, opts) {
    opts = opts || {};
    var fill = opts.fill || "#ffffff";
    var stroke = opts.stroke || "#142b47";
    var sw = opts.strokeWidth || 1.4;
    var rx = opts.rx || 6;
    var align = opts.align || "left";
    var fs = opts.fontSize || 11.5;
    var lh = opts.lineHeight || 15.5;
    var tx = align === "center" ? x + w / 2 : x + 10;
    var anchor = align === "center" ? "middle" : "start";
    var totalH = lines.length * lh;
    var startY = opts.valign === "top" ? y + 18 : y + (h - totalH) / 2 + fs;
    var parts = ['<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '" />'];
    lines.forEach(function (ln, idx) {
      var bold = (idx === 0 && opts.boldFirst) ? ' font-weight="700" fill="#142b47"' : ' fill="#0f172a"';
      parts.push('<text x="' + tx + '" y="' + (startY + idx * lh).toFixed(1) + '" text-anchor="' + anchor + '" font-family="Inter,Arial,sans-serif" font-size="' + fs + '"' + bold + '>' + esc(ln) + '</text>');
    });
    return parts.join("");
  }

  function arrow(x1, y1, x2, y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#142b47" stroke-width="1.5" marker-end="url(#csArr)" />';
  }

  function buildSvg(st, lang) {
    var T = COPY[lang] || COPY.es;
    var S = T.svg;
    var num = function (v) { var n = Number(v); return (Number.isFinite(n) && n >= 0) ? Math.round(n) : 0; };
    st = st || {};
    var assessed = num(st.assessed), exCrit = num(st.exCrit), exDec = num(st.exDec), exOth = num(st.exOth);
    var nArms = st.armsMode === 3 ? 3 : 2;
    var rawArms = Array.isArray(st.arms) && st.arms.length ? st.arms : defaultArms(lang);
    var arms = rawArms.slice(0, nArms).map(function (a) {
      a = a || {};
      return {
        name: String(a.name || "Arm"),
        alloc: num(a.alloc), recv: num(a.recv), notRecvReason: String(a.notRecvReason || ""),
        lost: num(a.lost), lostReason: String(a.lostReason || ""),
        disc: num(a.disc), discReason: String(a.discReason || ""),
        anal: num(a.anal), exclAnal: num(a.exclAnal), exclAnalReason: String(a.exclAnalReason || "")
      };
    });
    var excluded = exCrit + exDec + exOth;
    var randomized = Math.max(0, assessed - excluded);
    var sumAlloc = arms.reduce(function (a, b) { return a + b.alloc; }, 0);

    var W = nArms === 3 ? 980 : 780;
    var H = 740;
    var leftRailX = 16;
    var railW = 30;
    var contentX = leftRailX + railW + 18;
    var contentW = W - contentX - 18;

    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(S.banner) + '">',
      '<defs><marker id="csArr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#142b47"/></marker></defs>',
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#ffffff" />',
      // Top banner
      '<rect x="' + contentX + '" y="14" width="' + contentW + '" height="34" rx="7" fill="#142b47" />',
      '<text x="' + (contentX + contentW / 2) + '" y="36" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="13.5" font-weight="700" fill="#ffffff">' + esc(S.banner) + '</text>'
    ];

    function phasePill(y, h, label, bg) {
      var cy = y + h / 2;
      return '<rect x="' + leftRailX + '" y="' + y + '" width="' + railW + '" height="' + h + '" rx="6" fill="' + bg + '" />' +
        '<text x="' + (leftRailX + 19) + '" y="' + cy + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.2" font-weight="700" letter-spacing="0.06em" fill="#142b47" transform="rotate(-90 ' + (leftRailX + 19) + ' ' + cy + ')">' + esc(label) + '</text>';
    }

    // Phase 1: Enrollment (y: 62..268)
    parts.push(phasePill(62, 206, S.pEnr, "#dbeafe"));
    var enrCenterX = contentX + contentW * 0.34;
    var assW = 290, assH = 44;
    var assX = enrCenterX - assW / 2;
    parts.push(svgBox(assX, 68, assW, assH, [S.assessed.replace("{n}", assessed)], { align: "center", boldFirst: true, fill: "#f8fafc" }));

    var exclX = contentX + contentW * 0.56;
    var exclW = contentW - (exclX - contentX);
    var exclLines = [
      S.excluded.replace("{n}", excluded),
      S.exCrit.replace("{n}", exCrit),
      S.exDec.replace("{n}", exDec),
      S.exOth.replace("{n}", exOth)
    ];
    parts.push(svgBox(exclX, 122, exclW, 92, exclLines, { boldFirst: true, fill: "#fff7ed", stroke: "#c2410c", valign: "top", fontSize: 11 }));

    var randW = 270, randH = 42;
    var randX = enrCenterX - randW / 2;
    parts.push(svgBox(randX, 224, randW, randH, [S.randomized.replace("{n}", randomized)], { align: "center", boldFirst: true, fill: "#f0fdfa", stroke: "#0f766e" }));

    // Enrollment arrows
    parts.push(arrow(enrCenterX, 112, enrCenterX, 224));
    parts.push(arrow(enrCenterX, 168, exclX, 168));

    // Phase labels for Allocation, Follow-Up, Analysis
    parts.push(phasePill(292, 134, S.pAll, "#ccfbf1"));
    parts.push(phasePill(448, 128, S.pFol, "#e0f2fe"));
    parts.push(phasePill(598, 118, S.pAna, "#dcfce7"));

    // Arm columns
    var gap = 18;
    var armW = (contentW - gap * (nArms - 1)) / nArms;
    var armCenters = [];
    for (var i = 0; i < nArms; i++) {
      armCenters.push(contentX + i * (armW + gap) + armW / 2);
    }

    // Horizontal split connector from Randomized -> each arm
    var splitY = 278;
    parts.push('<line x1="' + enrCenterX + '" y1="266" x2="' + enrCenterX + '" y2="' + splitY + '" stroke="#142b47" stroke-width="1.5" />');
    parts.push('<line x1="' + armCenters[0] + '" y1="' + splitY + '" x2="' + armCenters[nArms - 1] + '" y2="' + splitY + '" stroke="#142b47" stroke-width="1.5" />');

    var maxChars = nArms === 3 ? 34 : 44;
    arms.forEach(function (arm, idx) {
      var ax = contentX + idx * (armW + gap);
      var cx = armCenters[idx];
      var notRecv = Math.max(0, arm.alloc - arm.recv);

      // Arrow into Allocation box
      parts.push(arrow(cx, splitY, cx, 294));

      // Allocation box (y: 294..424)
      var allLines = wrapLines(S.alloc.replace("{name}", arm.name).replace("{n}", arm.alloc), maxChars);
      allLines = allLines.concat(wrapLines(S.recv.replace("{n}", arm.recv), maxChars));
      var nrLine = S.notRecv.replace("{n}", notRecv) + (notRecv > 0 && arm.notRecvReason ? " (" + arm.notRecvReason + ")" : "");
      allLines = allLines.concat(wrapLines(nrLine, maxChars));
      parts.push(svgBox(ax, 294, armW, 130, allLines.slice(0, 7), { boldFirst: true, valign: "top", fontSize: 10.8, lineHeight: 15 }));

      // Arrow Allocation -> Follow-up
      parts.push(arrow(cx, 424, cx, 450));

      // Follow-up box (y: 450..574)
      var lLine = S.lost.replace("{n}", arm.lost) + (arm.lost > 0 && arm.lostReason ? " — " + arm.lostReason : "");
      var dLine = S.disc.replace("{n}", arm.disc) + (arm.disc > 0 && arm.discReason ? " — " + arm.discReason : "");
      var folLines = wrapLines(lLine, maxChars).concat(wrapLines(dLine, maxChars));
      parts.push(svgBox(ax, 450, armW, 124, folLines.slice(0, 7), { valign: "top", fontSize: 10.8, lineHeight: 15.5, fill: "#f8fafc" }));

      // Arrow Follow-up -> Analysis
      parts.push(arrow(cx, 574, cx, 600));

      // Analysis box (y: 600..714)
      var aLines = [S.analyzed.replace("{n}", arm.anal)];
      var eaLine = S.exclAnal.replace("{n}", arm.exclAnal) + (arm.exclAnal > 0 && arm.exclAnalReason ? " — " + arm.exclAnalReason : "");
      aLines = aLines.concat(wrapLines(eaLine, maxChars));
      parts.push(svgBox(ax, 600, armW, 114, aLines.slice(0, 6), { boldFirst: true, valign: "top", fontSize: 10.8, lineHeight: 15.5, fill: "#f0fdf4", stroke: "#15803d" }));
    });

    parts.push('<text x="' + (W - 18) + '" y="' + (H - 6) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" fill="#64748b">BIVEC Open Lab · CONSORT 2025 (somosbivec.com)</text>');
    parts.push("</svg>");

    var warnings = [];
    if (assessed < excluded) warnings.push(T.warnAss.replace("{ass}", assessed).replace("{exc}", excluded));
    if (randomized !== sumAlloc) warnings.push(T.warnSum.replace("{rand}", randomized).replace("{sum}", sumAlloc));
    arms.forEach(function (arm) {
      if (arm.recv > arm.alloc) warnings.push(T.warnArm.replace("{name}", arm.name).replace("{r}", arm.recv).replace("{a}", arm.alloc));
      if (arm.anal > arm.alloc) warnings.push(T.warnArm.replace("{name}", arm.name + " (analyzed)").replace("{r}", arm.anal).replace("{a}", arm.alloc));
    });

    return { svg: parts.join(""), width: W, height: H, randomized: randomized, excluded: excluded, sumAlloc: sumAlloc, warnings: warnings };
  }

  function mount(root, lang) {
    lang = COPY[lang] ? lang : "es";
    var T = COPY[lang];
    var draftKey = "consort2025_" + lang;

    function initState() {
      return { armsMode: 2, assessed: 180, exCrit: 34, exDec: 12, exOth: 6, arms: defaultArms(lang) };
    }
    var saved = global.BivecOoxmlKit && global.BivecOoxmlKit.loadDraft ? global.BivecOoxmlKit.loadDraft(draftKey) : null;
    var st = saved && saved.arms ? saved : initState();

    function armFieldsHtml(idx, title) {
      var a = st.arms[idx];
      return '<div class="bev-sec-h" style="margin-top:0.9rem;">' + esc(title) + '</div>' +
        '<div class="bev-field"><label for="csName' + idx + '">' + esc(T.fArmName) + '</label><input id="csName' + idx + '" type="text" value="' + esc(a.name) + '"></div>' +
        '<div class="bev-grid-2">' +
          '<div class="bev-field"><label for="csAlloc' + idx + '">' + esc(T.fAlloc) + '</label><input id="csAlloc' + idx + '" type="number" min="0" value="' + a.alloc + '"></div>' +
          '<div class="bev-field"><label for="csRecv' + idx + '">' + esc(T.fRecv) + '</label><input id="csRecv' + idx + '" type="number" min="0" value="' + a.recv + '"></div>' +
        '</div>' +
        '<div class="bev-field"><label for="csNrR' + idx + '">' + esc(T.fNotRecvReason) + '</label><input id="csNrR' + idx + '" type="text" value="' + esc(a.notRecvReason) + '"></div>' +
        '<div class="bev-grid-2">' +
          '<div class="bev-field"><label for="csLost' + idx + '">' + esc(T.fLost) + '</label><input id="csLost' + idx + '" type="number" min="0" value="' + a.lost + '"></div>' +
          '<div class="bev-field"><label for="csDisc' + idx + '">' + esc(T.fDisc) + '</label><input id="csDisc' + idx + '" type="number" min="0" value="' + a.disc + '"></div>' +
        '</div>' +
        '<div class="bev-field"><label for="csLostR' + idx + '">' + esc(T.fLostReason) + '</label><input id="csLostR' + idx + '" type="text" value="' + esc(a.lostReason) + '"></div>' +
        '<div class="bev-grid-2">' +
          '<div class="bev-field"><label for="csAnal' + idx + '">' + esc(T.fAnal) + '</label><input id="csAnal' + idx + '" type="number" min="0" value="' + a.anal + '"></div>' +
          '<div class="bev-field"><label for="csExA' + idx + '">' + esc(T.fExclAnal) + '</label><input id="csExA' + idx + '" type="number" min="0" value="' + a.exclAnal + '"></div>' +
        '</div>' +
        '<div class="bev-field"><label for="csExAR' + idx + '">' + esc(T.fExclAnalReason) + '</label><input id="csExAR' + idx + '" type="text" value="' + esc(a.exclAnalReason) + '"></div>';
    }

    var nextHtml = '<div class="bev-next-box" style="margin-top:1rem;padding:0.85rem 1rem;border-radius:10px;border:1px solid var(--bev-border,#cbd5e1);background:var(--bev-bg-soft,#f8fafc);">' +
      '<strong style="display:block;font-size:0.86rem;margin-bottom:0.45rem;">' + esc(T.nextTitle) + '</strong>' +
      '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
      T.nextLinks.map(function (l) { return '<a class="bev-btn" style="font-size:0.82rem;padding:0.4rem 0.7rem;" href="' + esc(l.href) + '">' + esc(l.label) + ' →</a>'; }).join("") +
      '</div></div>';

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' + T.badges.map(function (b) { return '<span class="bev-badge">' + esc(b) + '</span>'; }).join("") + '</div>' +
        '<div class="bev-tabs" role="tablist">' +
          '<button type="button" class="bev-tab' + (st.armsMode === 2 ? ' is-active' : '') + '" data-cmode="2" role="tab" aria-selected="' + (st.armsMode === 2 ? 'true' : 'false') + '">' + esc(T.mode2) + '</button>' +
          '<button type="button" class="bev-tab' + (st.armsMode === 3 ? ' is-active' : '') + '" data-cmode="3" role="tab" aria-selected="' + (st.armsMode === 3 ? 'true' : 'false') + '">' + esc(T.mode3) + '</button>' +
        '</div>' +
        '<div class="bev-split">' +
          '<div class="bev-panel">' +
            '<div class="bev-sec-h">' + esc(T.secEnr) + '</div>' +
            '<div class="bev-grid-2">' +
              '<div class="bev-field"><label for="csAss">' + esc(T.fAssessed) + '</label><input id="csAss" type="number" min="0" value="' + st.assessed + '"></div>' +
              '<div class="bev-field"><label for="csExC">' + esc(T.fExclCriteria) + '</label><input id="csExC" type="number" min="0" value="' + st.exCrit + '"></div>' +
              '<div class="bev-field"><label for="csExD">' + esc(T.fExclDeclined) + '</label><input id="csExD" type="number" min="0" value="' + st.exDec + '"></div>' +
              '<div class="bev-field"><label for="csExO">' + esc(T.fExclOther) + '</label><input id="csExO" type="number" min="0" value="' + st.exOth + '"></div>' +
            '</div>' +
            armFieldsHtml(0, T.secArm1) +
            armFieldsHtml(1, T.secArm2) +
            '<div id="csArm3Wrap"' + (st.armsMode === 3 ? '' : ' hidden') + '>' + armFieldsHtml(2, T.secArm3) + '</div>' +
            '<div class="bev-row" style="margin-top:1rem;"><button type="button" class="bev-btn" id="csReset">' + esc(T.resetBtn) + '</button></div>' +
          '</div>' +
          '<div class="bev-panel">' +
            '<div class="bev-row bev-row--stack-sm" style="margin-bottom:0.85rem;">' +
              '<button type="button" class="bev-btn bev-btn--primary" id="csDlPng">' + esc(T.dlPng) + '</button>' +
              '<button type="button" class="bev-btn" id="csDlSvg">' + esc(T.dlSvg) + '</button>' +
              '<button type="button" class="bev-btn bev-btn--teal" id="csDlDocx">' + esc(T.dlDocx) + '</button>' +
            '</div>' +
            '<div id="csCheck" aria-live="polite"></div>' +
            '<div class="bev-svg-stage" id="csStage"></div>' +
            '<div class="bev-row" style="margin-top:0.85rem;"><button type="button" class="bev-btn" id="csCopyCite">' + esc(T.copyCite) + '</button></div>' +
            nextHtml +
          '</div>' +
        '</div>' +
      '</div>';

    if (global.BivecOoxmlKit && global.BivecOoxmlKit.guardWheelNumbers) {
      global.BivecOoxmlKit.guardWheelNumbers(root);
    }

    var stage = root.querySelector("#csStage");
    var checkEl = root.querySelector("#csCheck");
    var arm3Wrap = root.querySelector("#csArm3Wrap");
    var lastRender = null;

    function gInt(id) { return Math.max(0, parseInt((root.querySelector("#" + id) || {}).value || "0", 10) || 0); }
    function gStr(id) { return ((root.querySelector("#" + id) || {}).value || "").trim(); }

    function readInputs() {
      st.assessed = gInt("csAss"); st.exCrit = gInt("csExC"); st.exDec = gInt("csExD"); st.exOth = gInt("csExO");
      for (var i = 0; i < 3; i++) {
        st.arms[i] = {
          name: gStr("csName" + i) || ("Arm " + (i + 1)),
          alloc: gInt("csAlloc" + i),
          recv: gInt("csRecv" + i),
          notRecvReason: gStr("csNrR" + i),
          lost: gInt("csLost" + i),
          lostReason: gStr("csLostR" + i),
          disc: gInt("csDisc" + i),
          discReason: "",
          anal: gInt("csAnal" + i),
          exclAnal: gInt("csExA" + i),
          exclAnalReason: gStr("csExAR" + i)
        };
      }
    }

    function render(persist) {
      readInputs();
      if (persist && global.BivecOoxmlKit && global.BivecOoxmlKit.saveDraft) {
        global.BivecOoxmlKit.saveDraft(draftKey, st);
      }
      arm3Wrap.hidden = st.armsMode !== 3;
      lastRender = buildSvg(st, lang);
      stage.innerHTML = lastRender.svg;
      if (lastRender.warnings.length) {
        checkEl.innerHTML = '<div class="bev-notice bev-notice--warn">' + lastRender.warnings.map(esc).join("<br>") + '</div>';
      } else {
        checkEl.innerHTML = '<div class="bev-notice bev-notice--ok">' + esc(T.okMath) + '</div>';
      }
    }

    root.querySelectorAll("[data-cmode]").forEach(function (b) {
      b.addEventListener("click", function () {
        st.armsMode = Number(b.getAttribute("data-cmode")) === 3 ? 3 : 2;
        if (st.armsMode === 3 && st.assessed === 180) {
          root.querySelector("#csAss").value = 240;
        } else if (st.armsMode === 2 && st.assessed === 240) {
          root.querySelector("#csAss").value = 180;
        }
        root.querySelectorAll("[data-cmode]").forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-selected", on ? "true" : "false");
          x.classList.toggle("is-active", on);
        });
        render(true);
      });
    });

    root.querySelectorAll("input").forEach(function (el) {
      el.addEventListener("input", function () { render(true); });
    });

    root.querySelector("#csReset").addEventListener("click", function () {
      st = initState();
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.clearDraft) global.BivecOoxmlKit.clearDraft(draftKey);
      mount(root, lang);
    });

    root.querySelector("#csDlSvg").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.triggerDownload(lastRender.svg, "CONSORT_2025_BIVEC_" + lang + ".svg", "image/svg+xml;charset=utf-8");
    });

    root.querySelector("#csDlPng").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.svgToPng(lastRender.svg, lastRender.width, lastRender.height, 3).then(function (png) {
        global.BivecOoxmlKit.triggerDownload(png.blob, "CONSORT_2025_600DPI_BIVEC_" + lang + ".png", "image/png");
      });
    });

    root.querySelector("#csDlDocx").addEventListener("click", function () {
      if (!lastRender) return;
      global.BivecOoxmlKit.svgToPng(lastRender.svg, lastRender.width, lastRender.height, 3).then(function (png) {
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: T.docTitle },
            { type: "image", pngBytes: png.bytes, width: png.width, height: png.height, alt: T.docTitle },
            { type: "note", text: T.docNote }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "CONSORT_2025_BIVEC_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
    });

    var citeBtn = root.querySelector("#csCopyCite");
    citeBtn.addEventListener("click", function () {
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
        global.BivecOoxmlKit.copyTextWithFeedback(citeBtn, T.citeText, T.copied, T.copyCite);
      }
    });

    render(false);
  }

  var API = { mount: mount, buildSvg: buildSvg, COPY: COPY };
  global.BivecConsort2025 = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);

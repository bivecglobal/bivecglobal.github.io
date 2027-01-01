/* BIVEC Open Lab — Interactive Clinical Family Genogram Maker (McGoldrick Symbols, 0-PII Local SVG + 600 DPI PNG + Word .docx) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["Simbología clínica McGoldrick", "0 bytes subidos · 100 % privado", "Exporta SVG · PNG 600 DPI · Word (.docx)"],
      addTitle: "Añadir integrante",
      nameLbl: "Nombre o iniciales (sin apellidos reales)",
      ageLbl: "Edad / año",
      genLbl: "Generación",
      gens: ["G1 · Abuelos", "G2 · Padres / Tíos", "G3 · Paciente / Hermanos", "G4 · Hijos"],
      sexLbl: "Símbolo",
      sexes: { M: "Cuadrado (Masculino)", F: "Círculo (Femenino)", O: "Rombo (Otro / No binario)" },
      noteLbl: "Nota clínica breve (opcional)",
      indexLbl: "Paciente índice (doble borde)",
      decLbl: "Fallecido(a) (marca X)",
      addBtn: "Añadir al genograma",
      relTitle: "Añadir vínculo / relación",
      fromLbl: "Desde",
      toLbl: "Hacia",
      relTypeLbl: "Tipo de vínculo",
      rels: { couple: "Pareja / Matrimonio", divorced: "Divorcio (//)", parent: "Padre/Madre → Hijo(a)", close: "Vínculo estrecho (==)", conflict: "Conflicto (zigzag)", distant: "Distante / Cortado (---)" },
      addRelBtn: "Añadir vínculo",
      membersTitle: "Integrantes actuales",
      delBtn: "Quitar",
      dlPng: "Descargar PNG 600 DPI",
      dlSvg: "Descargar SVG vectorial",
      dlDocx: "Exportar a Word (.docx)",
      resetBtn: "Cargar ejemplo clínico",
      legend: "Leyenda: □ Masculino · ○ Femenino · ◇ Otro · Doble borde = Paciente índice · X = Fallecido · // = Divorcio · === Estrecho · ~~~ Conflicto",
      docTitle: "Genograma Familiar Clínico (3 Generaciones)",
      docNote: "Nota. Generado localmente sin subir datos personales con BIVEC Open Lab (somosbivec.com)."
    },
    en: {
      badges: ["McGoldrick clinical symbols", "0 bytes uploaded · 100% private", "Export SVG · 600 DPI PNG · Word (.docx)"],
      addTitle: "Add family member",
      nameLbl: "Name or initials (avoid full PHI)",
      ageLbl: "Age / year",
      genLbl: "Generation",
      gens: ["G1 · Grandparents", "G2 · Parents / Aunts & Uncles", "G3 · Index Client / Siblings", "G4 · Children"],
      sexLbl: "Symbol",
      sexes: { M: "Square (Male)", F: "Circle (Female)", O: "Diamond (Non-binary / Other)" },
      noteLbl: "Brief clinical note (optional)",
      indexLbl: "Index client (double border)",
      decLbl: "Deceased (X mark)",
      addBtn: "Add member",
      relTitle: "Add relationship line",
      fromLbl: "From",
      toLbl: "To",
      relTypeLbl: "Relationship type",
      rels: { couple: "Marriage / Partnership", divorced: "Divorce (//)", parent: "Parent → Child", close: "Close bond (==)", conflict: "Conflict (zigzag)", distant: "Distant / Cut-off (---)" },
      addRelBtn: "Add relationship",
      membersTitle: "Current members",
      delBtn: "Remove",
      dlPng: "Download PNG 600 DPI",
      dlSvg: "Download vector SVG",
      dlDocx: "Export to Word (.docx)",
      resetBtn: "Load clinical example",
      legend: "Legend: □ Male · ○ Female · ◇ Other · Double border = Index client · X = Deceased · // = Divorce · === Close · ~~~ Conflict",
      docTitle: "Clinical Family Genogram (3 Generations)",
      docNote: "Note. Generated 100% locally with zero data upload via BIVEC Open Lab (somosbivec.com)."
    },
    pt: {
      badges: ["Simbologia clínica McGoldrick", "0 bytes enviados · 100% privado", "Exporta SVG · PNG 600 DPI · Word (.docx)"],
      addTitle: "Adicionar integrante",
      nameLbl: "Nome ou iniciais (sem dados sensíveis)",
      ageLbl: "Idade / ano",
      genLbl: "Geração",
      gens: ["G1 · Avós", "G2 · Pais / Tios", "G3 · Paciente / Irmãos", "G4 · Filhos"],
      sexLbl: "Símbolo",
      sexes: { M: "Quadrado (Masculino)", F: "Círculo (Feminino)", O: "Losango (Outro / Não binário)" },
      noteLbl: "Nota clínica breve (opcional)",
      indexLbl: "Paciente índice (borda dupla)",
      decLbl: "Falecido(a) (marca X)",
      addBtn: "Adicionar ao genograma",
      relTitle: "Adicionar vínculo / relação",
      fromLbl: "De",
      toLbl: "Para",
      relTypeLbl: "Tipo de vínculo",
      rels: { couple: "Casamento / União", divorced: "Divórcio (//)", parent: "Pai/Mãe → Filho(a)", close: "Vínculo próximo (==)", conflict: "Conflito (zigue-zague)", distant: "Distante / Rompido (---)" },
      addRelBtn: "Adicionar vínculo",
      membersTitle: "Integrantes atuais",
      delBtn: "Remover",
      dlPng: "Baixar PNG 600 DPI",
      dlSvg: "Baixar SVG vetorial",
      dlDocx: "Exportar para Word (.docx)",
      resetBtn: "Carregar exemplo clínico",
      legend: "Legenda: □ Masculino · ○ Feminino · ◇ Outro · Borda dupla = Paciente índice · X = Falecido · // = Divórcio · === Próximo · ~~~ Conflito",
      docTitle: "Genograma Familiar Clínico (3 Gerações)",
      docNote: "Fonte: Gerado localmente sem envio de dados via BIVEC Open Lab (somosbivec.com)."
    },
    fr: {
      badges: ["Symboles cliniques McGoldrick", "0 octet envoyé · 100 % privé", "Export SVG · PNG 600 DPI · Word (.docx)"],
      addTitle: "Ajouter un membre",
      nameLbl: "Prénom ou initiales (sans identité complète)",
      ageLbl: "Âge / année",
      genLbl: "Génération",
      gens: ["G1 · Grands-parents", "G2 · Parents / Oncles & Tantes", "G3 · Patient index / Fratrie", "G4 · Enfants"],
      sexLbl: "Symbole",
      sexes: { M: "Carré (Homme)", F: "Cercle (Femme)", O: "Losange (Autre / Non-binaire)" },
      noteLbl: "Note clinique brève (optionnel)",
      indexLbl: "Patient index (double bordure)",
      decLbl: "Décédé(e) (croix X)",
      addBtn: "Ajouter au génogramme",
      relTitle: "Ajouter un lien relationnel",
      fromLbl: "De",
      toLbl: "Vers",
      relTypeLbl: "Type de lien",
      rels: { couple: "Couple / Mariage", divorced: "Divorce (//)", parent: "Parent → Enfant", close: "Lien fusionnel / proche (==)", conflict: "Conflit (zigzag)", distant: "Distant / Rupture (---)" },
      addRelBtn: "Ajouter le lien",
      membersTitle: "Membres actuels",
      delBtn: "Retirer",
      dlPng: "Télécharger PNG 600 DPI",
      dlSvg: "Télécharger SVG vectoriel",
      dlDocx: "Exporter en Word (.docx)",
      resetBtn: "Charger l'exemple clinique",
      legend: "Légende : □ Homme · ○ Femme · ◇ Autre · Double bordure = Patient index · X = Décédé · // = Divorce · === Proche · ~~~ Conflit",
      docTitle: "Génogramme Familial Clinique (3 Générations)",
      docNote: "Note. Généré localement sans téléversement via BIVEC Open Lab (somosbivec.com)."
    }
  };

  function sampleData(lang) {
    var L = {
      es: ["Abuelo M.", "Abuela M.", "Padre", "Madre", "Paciente (PI)", "Hermana", "HTA", "Ansiedad", "Motivo consulta"],
      en: ["Mat. Gr.Father", "Mat. Gr.Mother", "Father", "Mother", "Client (IP)", "Sister", "HTN", "Anxiety", "Presenting"],
      pt: ["Avô M.", "Avó M.", "Pai", "Mãe", "Paciente (PI)", "Irmã", "HAS", "Ansiedade", "Demanda"],
      fr: ["Grand-père", "Grand-mère", "Père", "Mère", "Patient (PI)", "Sœur", "HTA", "Anxiété", "Motif"]
    }[lang] || ["Abuelo M.", "Abuela M.", "Padre", "Madre", "Paciente (PI)", "Hermana", "HTA", "Ansiedad", "Consulta"];

    return {
      seq: 7,
      members: [
        { id: 1, name: L[0], age: "78", gen: 0, sex: "M", note: L[6], isIndex: false, deceased: true },
        { id: 2, name: L[1], age: "75", gen: 0, sex: "F", note: "", isIndex: false, deceased: false },
        { id: 3, name: L[2], age: "54", gen: 1, sex: "M", note: "", isIndex: false, deceased: false },
        { id: 4, name: L[3], age: "51", gen: 1, sex: "F", note: L[7], isIndex: false, deceased: false },
        { id: 5, name: L[4], age: "26", gen: 2, sex: "F", note: L[8], isIndex: true, deceased: false },
        { id: 6, name: L[5], age: "22", gen: 2, sex: "F", note: "", isIndex: false, deceased: false }
      ],
      rels: [
        { from: 1, to: 2, type: "couple" },
        { from: 2, to: 4, type: "parent" },
        { from: 3, to: 4, type: "divorced" },
        { from: 4, to: 5, type: "parent" },
        { from: 4, to: 6, type: "parent" },
        { from: 4, to: 5, type: "close" },
        { from: 3, to: 5, type: "conflict" }
      ]
    };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildSvg(data, T) {
    if (typeof T === "string" || !T) T = COPY[T] || COPY.es;
    var byGen = [[], [], [], []];
    data.members.forEach(function (m) {
      var g = Math.max(0, Math.min(3, m.gen));
      byGen[g].push(m);
    });
    var maxInGen = Math.max(1, byGen[0].length, byGen[1].length, byGen[2].length, byGen[3].length);
    // Dynamic SVG width prevents horizontal label collisions even with 8-16 members in a single generation
    var W = Math.max(820, maxInGen * 124 + 140);
    var H = 524;
    var rowY = [90, 220, 355, 455];
    var pos = {};
    for (var g = 0; g < 4; g++) {
      var arr = byGen[g];
      var n = arr.length;
      if (!n) continue;
      var step = Math.min(185, (W - 140) / Math.max(1, n));
      var startX = W / 2 - ((n - 1) * step) / 2;
      for (var i = 0; i < n; i++) {
        pos[arr[i].id] = { x: startX + i * step, y: rowY[g] };
      }
    }

    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">',
      '<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>'
    ];

    // Generation labels on far left
    for (var gl = 0; gl < 4; gl++) {
      if (!byGen[gl].length) continue;
      parts.push('<text x="16" y="' + (rowY[gl] + 4) + '" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="700" fill="#94A3B8">G' + (gl + 1) + '</text>');
    }

    // Draw relationships behind nodes
    data.rels.forEach(function (rel) {
      var a = pos[rel.from], b = pos[rel.to];
      if (!a || !b) return;
      if (rel.type === "couple" || rel.type === "divorced") {
        parts.push('<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#142B47" stroke-width="2"/>');
        if (rel.type === "divorced") {
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          parts.push('<line x1="' + (mx - 8) + '" y1="' + (my + 10) + '" x2="' + (mx - 1) + '" y2="' + (my - 10) + '" stroke="#B91C1C" stroke-width="2"/>');
          parts.push('<line x1="' + (mx + 1) + '" y1="' + (my + 10) + '" x2="' + (mx + 8) + '" y2="' + (my - 10) + '" stroke="#B91C1C" stroke-width="2"/>');
        }
      } else if (rel.type === "parent") {
        var midY = (a.y + b.y) / 2;
        parts.push('<path d="M ' + a.x + ' ' + (a.y + 24) + ' L ' + a.x + ' ' + midY + ' L ' + b.x + ' ' + midY + ' L ' + b.x + ' ' + (b.y - 24) + '" fill="none" stroke="#475569" stroke-width="1.6"/>');
      } else if (rel.type === "close") {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        var ox = (-dy / len) * 3.5, oy = (dx / len) * 3.5;
        parts.push('<line x1="' + (a.x + ox) + '" y1="' + (a.y + oy) + '" x2="' + (b.x + ox) + '" y2="' + (b.y + oy) + '" stroke="#0F766E" stroke-width="1.7"/>');
        parts.push('<line x1="' + (a.x - ox) + '" y1="' + (a.y - oy) + '" x2="' + (b.x - ox) + '" y2="' + (b.y - oy) + '" stroke="#0F766E" stroke-width="1.7"/>');
      } else if (rel.type === "conflict") {
        var steps = 10;
        var ddx = (b.x - a.x) / steps, ddy = (b.y - a.y) / steps;
        var llen = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        var nx = -(b.y - a.y) / llen * 6, ny = (b.x - a.x) / llen * 6;
        var pts = [];
        for (var s = 0; s <= steps; s++) {
          var sign = s === 0 || s === steps ? 0 : (s % 2 ? 1 : -1);
          pts.push((a.x + ddx * s + nx * sign).toFixed(1) + "," + (a.y + ddy * s + ny * sign).toFixed(1));
        }
        parts.push('<polyline points="' + pts.join(" ") + '" fill="none" stroke="#DC2626" stroke-width="1.7"/>');
      } else {
        parts.push('<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#64748B" stroke-width="1.6" stroke-dasharray="6 5"/>');
      }
    });

    // Draw member nodes
    data.members.forEach(function (m) {
      var p = pos[m.id];
      if (!p) return;
      var r = 22;
      var fill = m.isIndex ? "#ECFDF5" : "#FFFFFF";
      var stroke = m.isIndex ? "#0F766E" : "#142B47";
      if (m.sex === "M") {
        parts.push('<rect x="' + (p.x - r) + '" y="' + (p.y - r) + '" width="' + (r * 2) + '" height="' + (r * 2) + '" rx="3" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>');
        if (m.isIndex) parts.push('<rect x="' + (p.x - r - 4) + '" y="' + (p.y - r - 4) + '" width="' + (r * 2 + 8) + '" height="' + (r * 2 + 8) + '" rx="5" fill="none" stroke="' + stroke + '" stroke-width="1.4"/>');
      } else if (m.sex === "F") {
        parts.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>');
        if (m.isIndex) parts.push('<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 4.5) + '" fill="none" stroke="' + stroke + '" stroke-width="1.4"/>');
      } else {
        var dp = p.x + "," + (p.y - r - 2) + " " + (p.x + r + 2) + "," + p.y + " " + p.x + "," + (p.y + r + 2) + " " + (p.x - r - 2) + "," + p.y;
        parts.push('<polygon points="' + dp + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>');
        if (m.isIndex) {
          var dp2 = p.x + "," + (p.y - r - 6) + " " + (p.x + r + 6) + "," + p.y + " " + p.x + "," + (p.y + r + 6) + " " + (p.x - r - 6) + "," + p.y;
          parts.push('<polygon points="' + dp2 + '" fill="none" stroke="' + stroke + '" stroke-width="1.4"/>');
        }
      }
      if (m.deceased) {
        parts.push('<line x1="' + (p.x - 16) + '" y1="' + (p.y - 16) + '" x2="' + (p.x + 16) + '" y2="' + (p.y + 16) + '" stroke="#334155" stroke-width="2"/>');
        parts.push('<line x1="' + (p.x + 16) + '" y1="' + (p.y - 16) + '" x2="' + (p.x - 16) + '" y2="' + (p.y + 16) + '" stroke="#334155" stroke-width="2"/>');
      }
      if (m.age) {
        parts.push('<text x="' + p.x + '" y="' + (p.y + 4) + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#0F172A" paint-order="stroke" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round">' + esc(m.age) + '</text>');
      }
      parts.push('<text x="' + p.x + '" y="' + (p.y + r + 18) + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12.5" font-weight="700" fill="#0F172A" paint-order="stroke" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round">' + esc(m.name) + '</text>');
      if (m.note) {
        parts.push('<text x="' + p.x + '" y="' + (p.y + r + 33) + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#0F766E" paint-order="stroke" stroke="#FFFFFF" stroke-width="3.5" stroke-linejoin="round">' + esc(m.note) + '</text>');
      }
    });

    // Two-line legend so long French/Spanish/Portuguese legend text never touches canvas edges
    var legParts = String(T.legend || "").split(" · ");
    var half = Math.ceil(legParts.length / 2);
    var leg1 = legParts.slice(0, half).join(" · ");
    var leg2 = legParts.slice(half).join(" · ");
    parts.push('<text x="' + (W / 2) + '" y="' + (H - 26) + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#64748B">' + esc(leg1) + '</text>');
    if (leg2) {
      parts.push('<text x="' + (W / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#64748B">' + esc(leg2) + '</text>');
    }
    parts.push('</svg>');
    return { svg: parts.join(""), width: W, height: H };
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var draftKey = "genogram:" + lang;
    var relsHeading = lang === "es" ? "Vínculos actuales" : lang === "pt" ? "Vínculos atuais" : lang === "fr" ? "Liens actuels" : "Current relationships";
    var clearLbl = lang === "es" ? "Limpiar lienzo" : lang === "pt" ? "Limpar diagrama" : lang === "fr" ? "Tout effacer" : "Clear canvas";
    var data = sampleData(lang);
    var saved = global.BivecOoxmlKit && global.BivecOoxmlKit.loadDraft ? global.BivecOoxmlKit.loadDraft(draftKey) : null;
    if (saved && Array.isArray(saved.members) && Array.isArray(saved.rels)) {
      data = saved;
    }
    var lastSvg = null;

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-split">' +
          '<div class="bev-panel">' +
            '<h2 style="margin:0 0 0.7rem;font-size:1rem;">' + esc(T.addTitle) + '</h2>' +
            '<div class="bev-field"><label for="gnName">' + esc(T.nameLbl) + '</label><input id="gnName" class="bev-input" maxlength="24" /></div>' +
            '<div class="bev-grid-2">' +
              '<div class="bev-field"><label for="gnAge">' + esc(T.ageLbl) + '</label><input id="gnAge" class="bev-input" maxlength="8" /></div>' +
              '<div class="bev-field"><label for="gnGen">' + esc(T.genLbl) + '</label><select id="gnGen" class="bev-select">' +
                T.gens.map(function (g, i) { return '<option value="' + i + '"' + (i === 2 ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join("") +
              '</select></div>' +
            '</div>' +
            '<div class="bev-field"><label for="gnSex">' + esc(T.sexLbl) + '</label><select id="gnSex" class="bev-select">' +
              Object.keys(T.sexes).map(function (k) { return '<option value="' + k + '">' + esc(T.sexes[k]) + '</option>'; }).join("") +
            '</select></div>' +
            '<div class="bev-field"><label for="gnNote">' + esc(T.noteLbl) + '</label><input id="gnNote" class="bev-input" maxlength="26" /></div>' +
            '<div class="bev-row" style="margin-bottom:0.75rem;font-size:0.8125rem;">' +
              '<label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;"><input type="checkbox" id="gnIdx" /> ' + esc(T.indexLbl) + '</label>' +
              '<label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;"><input type="checkbox" id="gnDec" /> ' + esc(T.decLbl) + '</label>' +
            '</div>' +
            '<button type="button" class="bev-btn bev-btn--primary" id="gnAddBtn" style="width:100%;">' + esc(T.addBtn) + '</button>' +
            '<hr style="border:none;border-top:1px solid var(--bev-line-soft);margin:1rem 0;"/>' +
            '<h2 style="margin:0 0 0.7rem;font-size:1rem;">' + esc(T.relTitle) + '</h2>' +
            '<div class="bev-grid-2">' +
              '<div class="bev-field"><label for="gnFrom">' + esc(T.fromLbl) + '</label><select id="gnFrom" class="bev-select"></select></div>' +
              '<div class="bev-field"><label for="gnTo">' + esc(T.toLbl) + '</label><select id="gnTo" class="bev-select"></select></div>' +
            '</div>' +
            '<div class="bev-field"><label for="gnRType">' + esc(T.relTypeLbl) + '</label><select id="gnRType" class="bev-select">' +
              Object.keys(T.rels).map(function (k) { return '<option value="' + k + '">' + esc(T.rels[k]) + '</option>'; }).join("") +
            '</select></div>' +
            '<button type="button" class="bev-btn" id="gnAddRel" style="width:100%;">' + esc(T.addRelBtn) + '</button>' +
            '<div class="bev-grid-2" style="margin-top:0.55rem;">' +
              '<button type="button" class="bev-btn" id="gnReset">' + esc(T.resetBtn) + '</button>' +
              '<button type="button" class="bev-btn" id="gnClear">' + esc(clearLbl) + '</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="bev-panel">' +
              '<div class="bev-row bev-row--stack-sm" style="margin-bottom:0.85rem;">' +
                '<button type="button" class="bev-btn bev-btn--primary" id="gnDlPng">' + esc(T.dlPng) + '</button>' +
                '<button type="button" class="bev-btn" id="gnDlSvg">' + esc(T.dlSvg) + '</button>' +
                '<button type="button" class="bev-btn bev-btn--teal" id="gnDlDocx">' + esc(T.dlDocx) + '</button>' +
              '</div>' +
              '<div class="bev-svg-stage" id="gnStage"></div>' +
            '</div>' +
            '<div class="bev-panel">' +
              '<h3 style="margin:0 0 0.65rem;font-size:0.95rem;">' + esc(T.membersTitle) + '</h3>' +
              '<div id="gnList" class="bev-row" style="gap:0.45rem;"></div>' +
              '<h3 style="margin:1rem 0 0.6rem;font-size:0.95rem;">' + esc(relsHeading) + '</h3>' +
              '<div id="gnRelList" class="bev-row" style="gap:0.45rem;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var stage = root.querySelector("#gnStage");
    var listEl = root.querySelector("#gnList");
    var relListEl = root.querySelector("#gnRelList");
    var selFrom = root.querySelector("#gnFrom");
    var selTo = root.querySelector("#gnTo");

    function render(persist) {
      if (persist && global.BivecOoxmlKit && global.BivecOoxmlKit.saveDraft) {
        global.BivecOoxmlKit.saveDraft(draftKey, data);
      }
      lastSvg = buildSvg(data, T);
      stage.innerHTML = lastSvg.svg;
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
      var prevF = selFrom.value, prevT = selTo.value;
      var opts = data.members.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + ' (G' + (m.gen + 1) + ')</option>'; }).join("");
      selFrom.innerHTML = opts;
      selTo.innerHTML = opts;
      var idSet = {};
      var nameById = {};
      data.members.forEach(function (m) { idSet[String(m.id)] = true; nameById[m.id] = m.name; });
      if (idSet[prevF]) selFrom.value = prevF;
      if (idSet[prevT]) selTo.value = prevT;
      else if (data.members.length > 1) selTo.value = String(data.members[1].id);

      listEl.innerHTML = data.members.map(function (m) {
        return '<span class="bev-badge bev-badge--pill">' + esc(m.name) + (m.age ? ' (' + esc(m.age) + ')' : '') +
          '<button type="button" class="bev-badge-del" data-del="' + m.id + '" aria-label="' + esc(T.delBtn + ' ' + m.name) + '">×</button></span>';
      }).join("");

      relListEl.innerHTML = data.rels.map(function (r, idx) {
        var aName = nameById[r.from] || ("#" + r.from);
        var bName = nameById[r.to] || ("#" + r.to);
        var rLbl = (T.rels[r.type] || r.type).split("(")[0].trim();
        return '<span class="bev-badge bev-badge--pill">' + esc(aName + " — " + bName + " · " + rLbl) +
          '<button type="button" class="bev-badge-del" data-del-rel="' + idx + '" aria-label="' + esc(T.delBtn + ' ' + aName + ' ' + bName) + '">×</button></span>';
      }).join("");
    }

    listEl.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-del]");
      if (!b) return;
      var id = parseInt(b.getAttribute("data-del"), 10);
      data.members = data.members.filter(function (m) { return m.id !== id; });
      data.rels = data.rels.filter(function (r) { return r.from !== id && r.to !== id; });
      render(true);
    });

    relListEl.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-del-rel]");
      if (!b) return;
      var idx = parseInt(b.getAttribute("data-del-rel"), 10);
      if (idx >= 0 && idx < data.rels.length) {
        data.rels.splice(idx, 1);
        render(true);
      }
    });

    function addMember() {
      var name = (root.querySelector("#gnName").value || "").trim() || ("M" + data.seq);
      data.members.push({
        id: data.seq++,
        name: name,
        age: (root.querySelector("#gnAge").value || "").trim(),
        gen: parseInt(root.querySelector("#gnGen").value, 10) || 0,
        sex: root.querySelector("#gnSex").value || "F",
        note: (root.querySelector("#gnNote").value || "").trim(),
        isIndex: !!root.querySelector("#gnIdx").checked,
        deceased: !!root.querySelector("#gnDec").checked
      });
      root.querySelector("#gnName").value = "";
      root.querySelector("#gnAge").value = "";
      root.querySelector("#gnNote").value = "";
      root.querySelector("#gnIdx").checked = false;
      root.querySelector("#gnDec").checked = false;
      render(true);
    }

    root.querySelector("#gnAddBtn").addEventListener("click", addMember);
    ["#gnName", "#gnAge", "#gnNote"].forEach(function (sel) {
      var inp = root.querySelector(sel);
      if (inp) {
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter" && !e.isComposing) {
            e.preventDefault();
            addMember();
          }
        });
      }
    });

    root.querySelector("#gnAddRel").addEventListener("click", function () {
      var f = parseInt(selFrom.value, 10), t = parseInt(selTo.value, 10);
      if (!f || !t || f === t) return;
      var rtype = root.querySelector("#gnRType").value || "couple";
      data.rels = data.rels.filter(function (r) {
        return !((r.from === f && r.to === t) || (r.from === t && r.to === f));
      });
      data.rels.push({ from: f, to: t, type: rtype });
      render(true);
    });

    root.querySelector("#gnReset").addEventListener("click", function () {
      data = sampleData(lang);
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.clearDraft) global.BivecOoxmlKit.clearDraft(draftKey);
      render(false);
    });
    var clrBtn = root.querySelector("#gnClear");
    if (clrBtn) clrBtn.addEventListener("click", function () { data = { seq: 1, members: [], rels: [] }; render(true); });
    root.querySelector("#gnDlSvg").addEventListener("click", function () {
      if (lastSvg) global.BivecOoxmlKit.triggerDownload(lastSvg.svg, "BIVEC_Genogram_" + lang + ".svg", "image/svg+xml;charset=utf-8");
    });
    root.querySelector("#gnDlPng").addEventListener("click", function () {
      if (!lastSvg) return;
      global.BivecOoxmlKit.svgToPng(lastSvg.svg, lastSvg.width, lastSvg.height, 3).then(function (png) {
        global.BivecOoxmlKit.triggerDownload(png.blob, "BIVEC_Genogram_600DPI_" + lang + ".png", "image/png");
      });
    });
    root.querySelector("#gnDlDocx").addEventListener("click", function () {
      if (!lastSvg) return;
      global.BivecOoxmlKit.svgToPng(lastSvg.svg, lastSvg.width, lastSvg.height, 3).then(function (png) {
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: T.docTitle },
            { type: "image", pngBytes: png.bytes, width: png.width, height: png.height, alt: T.docTitle },
            { type: "note", text: T.docNote }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_Genogram_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
    });

    render(false);
  }

  global.BivecGenogram = { mount: mount, buildSvg: buildSvg };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecGenogram;
})(typeof window !== "undefined" ? window : globalThis);

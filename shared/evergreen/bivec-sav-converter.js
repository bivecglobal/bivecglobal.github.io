/* BIVEC Open Lab — SPSS (.sav / .zsav) <-> Excel (.xlsx) / CSV / JSON / APA 7 Word Converter (0-Upload Local) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["0 bytes subidos · 100 % en navegador", "Abre .sav / .zsav sin tener SPSS", "Convierte también Excel / CSV → .sav"],
      dropTitle: "Arrastra tu archivo .sav, .zsav, .xlsx o .csv aquí",
      dropSub: "O haz clic para seleccionarlo desde tu equipo. Tus datos nunca salen de tu memoria local (compatible con LOPDP / CEISH / RGPD).",
      chooseBtn: "Elegir archivo (.sav / .xlsx / .csv)",
      sampleBtn: "Probar con base .sav de ejemplo (N = 60)",
      loading: "Leyendo archivo binario en memoria local...",
      errRead: "No se pudo leer este archivo. Verifica que sea un .sav/.zsav de SPSS, .xlsx o .csv válido.",
      kpiRows: "Filas (casos)",
      kpiCols: "Variables",
      kpiNum: "Numéricas",
      kpiMiss: "Celdas vacías",
      tabPreview: "Vista previa",
      tabDict: "Diccionario SPSS",
      tabDesc: "Descriptivos rápidos",
      dlXlsx: "Descargar Excel (.xlsx)",
      dlCsv: "Descargar CSV (UTF-8)",
      dlJson: "Descargar JSON",
      dlDocx: "Descriptivos Word APA 7 (.docx)",
      dlSav: "Exportar a SPSS (.sav)",
      studioCta: "Analizar en BIVEC Studio (Tabla 1 y 600 DPI) →",
      studioHref: "/studio/",
      searchPh: "Filtrar filas por texto o valor...",
      showing: "Mostrando {a}–{b} de {n} filas",
      prev: "Anterior",
      next: "Siguiente",
      dictCols: ["#", "Variable", "Etiqueta SPSS", "Tipo", "Válidos", "Perdidos", "Categorías / Ejemplo"],
      descCols: ["Variable", "n", "Media", "DE", "Mediana", "Mín", "Máx"],
      sheetData: "Datos",
      sheetDict: "Diccionario",
      sheetDesc: "Descriptivos",
      docTitle: "Tabla de Estadísticos Descriptivos (APA 7)",
      docNote: "Nota. Generado localmente sin subir datos mediante BIVEC Open Lab (somosbivec.com). DE = desviación estándar.",
      noNum: "No se detectaron columnas numéricas para resumir.",
      loadedMsg: "Archivo «{name}» cargado en memoria local ({rows} filas · {cols} variables).",
      pasteBtn: "Pegar desde Excel / Google Sheets",
      pastePh: "Pega aquí filas copiadas directamente desde Excel, Google Sheets o CSV (primera fila = encabezados)...",
      pasteLoad: "Cargar tabla pegada",
      pasteErr: "Pega al menos una fila de encabezados y una fila de datos."
    },
    en: {
      badges: ["0 bytes uploaded · 100% in browser", "Open .sav / .zsav without SPSS", "Also converts Excel / CSV → .sav"],
      dropTitle: "Drop your .sav, .zsav, .xlsx or .csv file here",
      dropSub: "Or click to browse from your computer. Your data never leaves local RAM (IRB / university ethics / GDPR friendly).",
      chooseBtn: "Choose file (.sav / .xlsx / .csv)",
      sampleBtn: "Try with sample SPSS .sav dataset (N = 60)",
      loading: "Parsing binary file in local memory...",
      errRead: "Could not parse this file. Please verify it is a valid SPSS .sav/.zsav, .xlsx or .csv file.",
      kpiRows: "Rows (cases)",
      kpiCols: "Variables",
      kpiNum: "Numeric",
      kpiMiss: "Missing cells",
      tabPreview: "Data preview",
      tabDict: "SPSS dictionary",
      tabDesc: "Quick descriptives",
      dlXlsx: "Download Excel (.xlsx)",
      dlCsv: "Download CSV (UTF-8)",
      dlJson: "Download JSON",
      dlDocx: "APA 7 Descriptives Word (.docx)",
      dlSav: "Export to SPSS (.sav)",
      studioCta: "Analyze in BIVEC Studio (Table 1 & 600 DPI) →",
      studioHref: "/en/studio/",
      searchPh: "Filter rows by text or value...",
      showing: "Showing {a}–{b} of {n} rows",
      prev: "Previous",
      next: "Next",
      dictCols: ["#", "Variable", "SPSS Label", "Type", "Valid", "Missing", "Categories / Sample"],
      descCols: ["Variable", "n", "Mean", "SD", "Median", "Min", "Max"],
      sheetData: "Data",
      sheetDict: "Dictionary",
      sheetDesc: "Descriptives",
      docTitle: "Descriptive Statistics Table (APA 7)",
      docNote: "Note. Generated locally with zero data upload via BIVEC Open Lab (somosbivec.com). SD = standard deviation.",
      noNum: "No numeric columns detected for descriptive statistics.",
      loadedMsg: "File \"{name}\" loaded locally ({rows} rows · {cols} variables).",
      pasteBtn: "Paste from Excel / Google Sheets",
      pastePh: "Paste rows copied directly from Excel, Google Sheets, or CSV (first row = headers)...",
      pasteLoad: "Load pasted table",
      pasteErr: "Please paste at least one header row and one data row."
    },
    pt: {
      badges: ["0 bytes enviados · 100% no navegador", "Abre .sav / .zsav sem ter SPSS", "Também converte Excel / CSV → .sav"],
      dropTitle: "Arraste seu arquivo .sav, .zsav, .xlsx ou .csv aqui",
      dropSub: "Ou clique para selecionar do computador. Seus dados nunca saem da memória local (compatível com LGPD / CEP).",
      chooseBtn: "Escolher arquivo (.sav / .xlsx / .csv)",
      sampleBtn: "Testar com base .sav de exemplo (N = 60)",
      loading: "Lendo arquivo binário na memória local...",
      errRead: "Não foi possível ler este arquivo. Verifique se é um .sav/.zsav do SPSS, .xlsx ou .csv válido.",
      kpiRows: "Linhas (casos)",
      kpiCols: "Variáveis",
      kpiNum: "Numéricas",
      kpiMiss: "Células vazias",
      tabPreview: "Prévia dos dados",
      tabDict: "Dicionário SPSS",
      tabDesc: "Descritivas rápidas",
      dlXlsx: "Baixar Excel (.xlsx)",
      dlCsv: "Baixar CSV (UTF-8)",
      dlJson: "Baixar JSON",
      dlDocx: "Descritivas Word (.docx)",
      dlSav: "Exportar para SPSS (.sav)",
      studioCta: "Analisar no BIVEC Studio (Tabela 1 e 600 DPI) →",
      studioHref: "/pt/studio/",
      searchPh: "Filtrar linhas por texto ou valor...",
      showing: "Mostrando {a}–{b} de {n} linhas",
      prev: "Anterior",
      next: "Próxima",
      dictCols: ["#", "Variável", "Rótulo SPSS", "Tipo", "Válidos", "Ausentes", "Categorias / Exemplo"],
      descCols: ["Variável", "n", "Média", "DP", "Mediana", "Mín", "Máx"],
      sheetData: "Dados",
      sheetDict: "Dicionario",
      sheetDesc: "Descritivas",
      docTitle: "Tabela de Estatísticas Descritivas",
      docNote: "Nota. Gerado localmente sem envio de dados via BIVEC Open Lab (somosbivec.com). DP = desvio-padrão.",
      noNum: "Nenhuma coluna numérica detectada para resumo.",
      loadedMsg: "Arquivo «{name}» carregado localmente ({rows} linhas · {cols} variáveis).",
      pasteBtn: "Colar do Excel / Google Planilhas",
      pastePh: "Cole aqui linhas copiadas diretamente do Excel, Google Planilhas ou CSV (primeira linha = cabeçalhos)...",
      pasteLoad: "Carregar tabela colada",
      pasteErr: "Cole pelo menos uma linha de cabeçalho e uma linha de dados."
    },
    fr: {
      badges: ["0 octet envoyé · 100 % dans le navigateur", "Ouvre .sav / .zsav sans SPSS", "Convertit aussi Excel / CSV → .sav"],
      dropTitle: "Glissez votre fichier .sav, .zsav, .xlsx ou .csv ici",
      dropSub: "Ou cliquez pour le choisir sur votre appareil. Vos données restent en mémoire locale (conforme RGPD).",
      chooseBtn: "Choisir un fichier (.sav / .xlsx / .csv)",
      sampleBtn: "Tester avec un fichier .sav exemple (N = 60)",
      loading: "Lecture du fichier binaire en mémoire locale...",
      errRead: "Impossible de lire ce fichier. Vérifiez qu'il s'agit d'un .sav/.zsav SPSS, .xlsx ou .csv valide.",
      kpiRows: "Lignes (cas)",
      kpiCols: "Variables",
      kpiNum: "Numériques",
      kpiMiss: "Valeurs manquantes",
      tabPreview: "Aperçu des données",
      tabDict: "Dictionnaire SPSS",
      tabDesc: "Descriptives rapides",
      dlXlsx: "Télécharger Excel (.xlsx)",
      dlCsv: "Télécharger CSV (UTF-8)",
      dlJson: "Télécharger JSON",
      dlDocx: "Descriptives Word (.docx)",
      dlSav: "Exporter en SPSS (.sav)",
      studioCta: "Analyser dans BIVEC Studio (Tableau 1 et 600 DPI) →",
      studioHref: "/fr/studio/",
      searchPh: "Filtrer les lignes par texte ou valeur...",
      showing: "Affichage {a}–{b} sur {n} lignes",
      prev: "Précédent",
      next: "Suivant",
      dictCols: ["#", "Variable", "Libellé SPSS", "Type", "Valides", "Manquants", "Catégories / Exemple"],
      descCols: ["Variable", "n", "Moyenne", "ÉT", "Médiane", "Min", "Max"],
      sheetData: "Donnees",
      sheetDict: "Dictionnaire",
      sheetDesc: "Descriptives",
      docTitle: "Tableau des statistiques descriptives (APA 7)",
      docNote: "Note. Généré localement sans téléversement via BIVEC Open Lab (somosbivec.com). ÉT = écart-type.",
      noNum: "Aucune colonne numérique détectée.",
      loadedMsg: "Fichier « {name} » chargé localement ({rows} lignes · {cols} variables).",
      pasteBtn: "Coller depuis Excel / Google Sheets",
      pastePh: "Collez ici des lignes copiées depuis Excel, Google Sheets ou CSV (1re ligne = en-têtes)...",
      pasteLoad: "Charger le tableau collé",
      pasteErr: "Collez au moins une ligne d'en-tête et une ligne de données."
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function numVal(v) {
    if (v === null || v === undefined || v === "") return NaN;
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    if (global.BivecOoxmlKit && global.BivecOoxmlKit.parseLocaleNumber) {
      return global.BivecOoxmlKit.parseLocaleNumber(v);
    }
    var s = String(v).trim().replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  function computeDescriptives(ds) {
    var out = [];
    var cols = ds.columns || [];
    var rows = ds.rows || [];
    for (var i = 0; i < cols.length; i++) {
      var col = cols[i];
      var vals = [];
      for (var r = 0; r < rows.length; r++) {
        var n = numVal(rows[r][col]);
        if (!isNaN(n)) vals.push(n);
      }
      if (vals.length < 2) continue;
      vals.sort(function (a, b) { return a - b; });
      var sum = 0;
      for (var k = 0; k < vals.length; k++) sum += vals[k];
      var mean = sum / vals.length;
      var ssq = 0;
      for (var k2 = 0; k2 < vals.length; k2++) ssq += Math.pow(vals[k2] - mean, 2);
      var sd = Math.sqrt(ssq / (vals.length - 1));
      var mid = Math.floor(vals.length / 2);
      var med = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
      out.push({
        col: col,
        n: vals.length,
        mean: mean,
        sd: sd,
        med: med,
        min: vals[0],
        max: vals[vals.length - 1]
      });
    }
    return out;
  }

  function computeDictStats(ds) {
    var cols = ds.columns || [];
    var rows = ds.rows || [];
    var vLabels = (ds.meta && ds.meta.variableLabels) || {};
    var valLabels = (ds.meta && ds.meta.valueLabels) || {};
    return cols.map(function (c, idx) {
      var sch = (ds.schema && ds.schema[c]) || {};
      var valid = 0;
      var sampleVals = [];
      for (var r = 0; r < rows.length; r++) {
        var v = rows[r][c];
        if (v !== null && v !== undefined && String(v).trim() !== "") {
          valid++;
          if (sampleVals.length < 3 && sampleVals.indexOf(String(v)) === -1) sampleVals.push(String(v));
        }
      }
      var miss = rows.length - valid;
      var vl = valLabels[c];
      var cats = vl ? Object.keys(vl).slice(0, 4).map(function (k) { return k + "=" + vl[k]; }).join(", ") : sampleVals.join(", ");
      return {
        idx: idx + 1,
        col: c,
        label: vLabels[c] || c,
        type: sch.type || "text",
        valid: valid,
        miss: miss,
        cats: cats
      };
    });
  }

  function makeSampleDataset(lang) {
    var groups = lang === "en" ? ["Control", "Intervention"] : lang === "pt" ? ["Controle", "Intervenção"] : lang === "fr" ? ["Témoin", "Intervention"] : ["Control", "Intervención"];
    var sexes = lang === "en" ? ["Female", "Male"] : lang === "pt" ? ["Feminino", "Masculino"] : lang === "fr" ? ["Femme", "Homme"] : ["Femenino", "Masculino"];
    var cols = ["ID", "Grupo", "Sexo", "Edad", "PHQ9_Pre", "PHQ9_Post", "GAD7_Pre", "GAD7_Post"];
    if (lang === "en") cols = ["ID", "Group", "Sex", "Age", "PHQ9_Pre", "PHQ9_Post", "GAD7_Pre", "GAD7_Post"];
    if (lang === "fr") cols = ["ID", "Groupe", "Sexe", "Age", "PHQ9_Pre", "PHQ9_Post", "GAD7_Pre", "GAD7_Post"];
    var rows = [];
    // Deterministic pseudo-random sample (N = 60)
    var seed = 20261231;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (var i = 1; i <= 60; i++) {
      var g = i <= 30 ? 0 : 1;
      var sx = i % 2;
      var age = Math.round(19 + rnd() * 38);
      var phqPre = Math.round(6 + rnd() * 14);
      var phqPost = Math.max(0, Math.round(phqPre - (g === 1 ? 3 + rnd() * 6 : rnd() * 2)));
      var gadPre = Math.round(5 + rnd() * 12);
      var gadPost = Math.max(0, Math.round(gadPre - (g === 1 ? 2.5 + rnd() * 5 : rnd() * 2)));
      var obj = {};
      obj[cols[0]] = i;
      obj[cols[1]] = groups[g];
      obj[cols[2]] = sexes[sx];
      obj[cols[3]] = age;
      obj[cols[4]] = phqPre;
      obj[cols[5]] = phqPost;
      obj[cols[6]] = gadPre;
      obj[cols[7]] = gadPost;
      rows.push(obj);
    }
    var labels = {};
    labels[cols[0]] = lang === "es" ? "ID del participante" : lang === "pt" ? "ID do participante" : lang === "fr" ? "ID du participant" : "Participant ID";
    labels[cols[1]] = lang === "es" ? "Condición del estudio" : lang === "pt" ? "Condição do estudo" : lang === "fr" ? "Condition de l'étude" : "Study arm";
    labels[cols[3]] = lang === "es" ? "Edad (años)" : lang === "pt" ? "Idade (anos)" : lang === "fr" ? "Âge (ans)" : "Age (years)";
    labels[cols[4]] = lang === "es" ? "PHQ-9 Basal (0–27)" : lang === "pt" ? "PHQ-9 Inicial (0–27)" : lang === "fr" ? "PHQ-9 Initial (0–27)" : "PHQ-9 Baseline (0–27)";
    labels[cols[5]] = lang === "es" ? "PHQ-9 Seguimiento (0–27)" : lang === "pt" ? "PHQ-9 Seguimento (0–27)" : lang === "fr" ? "PHQ-9 Suivi (0–27)" : "PHQ-9 Follow-up (0–27)";
    labels[cols[6]] = lang === "es" ? "GAD-7 Basal (0–21)" : lang === "pt" ? "GAD-7 Inicial (0–21)" : lang === "fr" ? "GAD-7 Initial (0–21)" : "GAD-7 Baseline (0–21)";
    labels[cols[7]] = lang === "es" ? "GAD-7 Seguimiento (0–21)" : lang === "pt" ? "GAD-7 Seguimento (0–21)" : lang === "fr" ? "GAD-7 Suivi (0–21)" : "GAD-7 Follow-up (0–21)";
    return global.BivecStudioIO.buildDatasetObject(cols, rows, {
      fileName: "bivec_sample_clinical_N60.sav",
      source: "sav",
      variableLabels: labels
    });
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var state = { ds: null, tab: "preview", page: 0, pageSize: 20, query: "", desc: [] };

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' +
          T.badges.map(function (b, idx) {
            return '<span class="bev-badge' + (idx === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>';
          }).join("") +
        '</div>' +
        '<div class="bev-panel">' +
          '<div class="bev-dropzone" id="savDrop" role="region" aria-label="' + esc(T.dropTitle) + '">' +
            '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
            '<h2>' + esc(T.dropTitle) + '</h2>' +
            '<p>' + esc(T.dropSub) + '</p>' +
            '<div class="bev-row bev-row--stack-sm" style="justify-content:center;">' +
              '<button type="button" class="bev-btn bev-btn--primary" id="savPickBtn">' + esc(T.chooseBtn) + '</button>' +
              '<button type="button" class="bev-btn" id="savSampleBtn">' + esc(T.sampleBtn) + '</button>' +
              '<button type="button" class="bev-btn" id="savPasteToggle" aria-expanded="false">' + esc(T.pasteBtn) + '</button>' +
            '</div>' +
            '<input type="file" id="savFileInput"' + ((/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches)) ? '' : ' accept=".sav,.zsav,.xlsx,.csv,.tsv,.txt"') + ' hidden />' +
          '</div>' +
          '<div id="savPasteBox" class="bev-paste-box" hidden>' +
            '<textarea id="savPasteArea" class="bev-textarea" rows="4" placeholder="' + esc(T.pastePh) + '" aria-label="' + esc(T.pasteBtn) + '"></textarea>' +
            '<div class="bev-row" style="margin-top:0.55rem;">' +
              '<button type="button" class="bev-btn bev-btn--primary" id="savPasteLoad">' + esc(T.pasteLoad) + '</button>' +
            '</div>' +
          '</div>' +
          '<div id="savStatus" aria-live="polite"></div>' +
        '</div>' +
        '<div id="savWorkspace" hidden>' +
          '<div class="bev-panel">' +
            '<div class="bev-kpis" id="savKpis"></div>' +
            '<div class="bev-row bev-row--stack-sm" style="margin-top:0.85rem;">' +
              '<button type="button" class="bev-btn bev-btn--primary" id="savDlXlsx">' + esc(T.dlXlsx) + '</button>' +
              '<button type="button" class="bev-btn" id="savDlCsv">' + esc(T.dlCsv) + '</button>' +
              '<button type="button" class="bev-btn" id="savDlDocx">' + esc(T.dlDocx) + '</button>' +
              '<button type="button" class="bev-btn" id="savDlJson">' + esc(T.dlJson) + '</button>' +
              '<button type="button" class="bev-btn" id="savDlSav">' + esc(T.dlSav) + '</button>' +
              '<a class="bev-btn bev-btn--teal" href="' + esc(T.studioHref) + '">' + esc(T.studioCta) + '</a>' +
            '</div>' +
          '</div>' +
          '<div class="bev-panel">' +
            '<div class="bev-tabs" role="tablist">' +
              '<button type="button" class="bev-tab" role="tab" data-sav-tab="preview" aria-selected="true">' + esc(T.tabPreview) + '</button>' +
              '<button type="button" class="bev-tab" role="tab" data-sav-tab="dict" aria-selected="false">' + esc(T.tabDict) + '</button>' +
              '<button type="button" class="bev-tab" role="tab" data-sav-tab="desc" aria-selected="false">' + esc(T.tabDesc) + '</button>' +
            '</div>' +
            '<div id="savTabBody"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var drop = root.querySelector("#savDrop");
    var fileInput = root.querySelector("#savFileInput");
    var statusEl = root.querySelector("#savStatus");
    var wsEl = root.querySelector("#savWorkspace");
    var kpisEl = root.querySelector("#savKpis");
    var tabBody = root.querySelector("#savTabBody");
    var pasteToggle = root.querySelector("#savPasteToggle");
    var pasteBox = root.querySelector("#savPasteBox");
    var pasteArea = root.querySelector("#savPasteArea");

    function setStatus(msg, kind) {
      if (!msg) { statusEl.innerHTML = ""; return; }
      statusEl.innerHTML = '<div class="bev-notice ' + (kind ? 'bev-notice--' + kind : '') + '">' + esc(msg) + '</div>';
    }

    function baseName() {
      var n = (state.ds && state.ds.meta && state.ds.meta.fileName) || "bivec_dataset";
      return n.replace(/\.(sav|zsav|xlsx|csv|tsv|txt)$/i, "");
    }

    function renderTab() {
      if (!state.ds) return;
      var ds = state.ds;
      var cols = ds.columns || [];
      var rows = ds.rows || [];

      root.querySelectorAll("[data-sav-tab]").forEach(function (b) {
        var on = b.getAttribute("data-sav-tab") === state.tab;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.classList.toggle("is-active", on);
      });

      if (state.tab === "preview") {
        function renderPreviewTable() {
          var q = state.query.trim().toLowerCase();
          var filtered = q ? rows.filter(function (r) {
            for (var c = 0; c < cols.length; c++) {
              if (String(r[cols[c]] == null ? "" : r[cols[c]]).toLowerCase().indexOf(q) !== -1) return true;
            }
            return false;
          }) : rows;
          var total = filtered.length;
          var maxPage = Math.max(0, Math.ceil(total / state.pageSize) - 1);
          if (state.page > maxPage) state.page = maxPage;
          var start = state.page * state.pageSize;
          var end = Math.min(total, start + state.pageSize);
          var slice = filtered.slice(start, end);

          var pInfo = tabBody.querySelector("#savPageInfo");
          var pPrev = tabBody.querySelector("#savPrev");
          var pNext = tabBody.querySelector("#savNext");
          var tWrap = tabBody.querySelector("#savPreviewBody");
          if (pInfo) pInfo.textContent = T.showing.replace("{a}", total ? start + 1 : 0).replace("{b}", end).replace("{n}", total);
          if (pPrev) pPrev.disabled = state.page <= 0;
          if (pNext) pNext.disabled = state.page >= maxPage;
          if (tWrap) {
            tWrap.innerHTML = '<div class="bev-tbl-scroll" tabindex="0"><table class="bev-tbl"><thead><tr>' +
              cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join("") +
            '</tr></thead><tbody>' +
              slice.map(function (r) {
                return '<tr>' + cols.map(function (c) {
                  var v = r[c];
                  return '<td>' + esc(v == null ? "" : v) + '</td>';
                }).join("") + '</tr>';
              }).join("") +
            '</tbody></table></div>';
          }
        }

        tabBody.innerHTML =
          '<div class="bev-row" style="justify-content:space-between;margin-bottom:0.75rem;">' +
            '<input type="search" id="savSearch" class="bev-input" style="max-width:340px;" value="' + esc(state.query) + '" placeholder="' + esc(T.searchPh) + '" aria-label="' + esc(T.searchPh) + '" />' +
            '<div class="bev-row" style="font-size:0.8125rem;color:var(--bev-muted);">' +
              '<span id="savPageInfo"></span>' +
              '<button type="button" class="bev-btn" id="savPrev">' + esc(T.prev) + '</button>' +
              '<button type="button" class="bev-btn" id="savNext">' + esc(T.next) + '</button>' +
            '</div>' +
          '</div>' +
          '<div id="savPreviewBody"></div>';

        var sIn = tabBody.querySelector("#savSearch");
        if (sIn) sIn.addEventListener("input", function () { state.query = sIn.value; state.page = 0; renderPreviewTable(); });
        var pBtn = tabBody.querySelector("#savPrev");
        if (pBtn) pBtn.addEventListener("click", function () { state.page = Math.max(0, state.page - 1); renderPreviewTable(); });
        var nBtn = tabBody.querySelector("#savNext");
        if (nBtn) nBtn.addEventListener("click", function () { state.page++; renderPreviewTable(); });
        renderPreviewTable();
      } else if (state.tab === "dict") {
        var dStats = computeDictStats(ds);
        var trs = dStats.map(function (d) {
          return '<tr><td>' + d.idx + '</td><td><strong>' + esc(d.col) + '</strong></td><td>' + esc(d.label) + '</td><td>' + esc(d.type) + '</td><td>' + d.valid + '</td><td>' + d.miss + '</td><td>' + esc(d.cats) + '</td></tr>';
        }).join("");
        tabBody.innerHTML = '<div class="bev-tbl-scroll" tabindex="0"><table class="bev-tbl"><thead><tr>' +
          T.dictCols.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join("") +
          '</tr></thead><tbody>' + trs + '</tbody></table></div>';
      } else {
        if (!state.desc.length) {
          tabBody.innerHTML = '<div class="bev-notice">' + esc(T.noNum) + '</div>';
          return;
        }
        var dtrs = state.desc.map(function (d) {
          return '<tr><td><strong>' + esc(d.col) + '</strong></td><td>' + d.n + '</td><td>' + d.mean.toFixed(2) + '</td><td>' + d.sd.toFixed(2) + '</td><td>' + d.med.toFixed(2) + '</td><td>' + d.min.toFixed(2) + '</td><td>' + d.max.toFixed(2) + '</td></tr>';
        }).join("");
        tabBody.innerHTML = '<div class="bev-tbl-scroll" tabindex="0"><table class="bev-tbl"><thead><tr>' +
          T.descCols.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join("") +
          '</tr></thead><tbody>' + dtrs + '</tbody></table></div>';
      }
    }

    function loadDataset(ds) {
      state.ds = ds;
      state.page = 0;
      state.query = "";
      state.desc = computeDescriptives(ds);
      var cols = ds.columns || [];
      var rows = ds.rows || [];
      var miss = 0;
      for (var r = 0; r < rows.length; r++) {
        for (var c = 0; c < cols.length; c++) {
          var v = rows[r][cols[c]];
          if (v === null || v === undefined || String(v).trim() === "") miss++;
        }
      }
      kpisEl.innerHTML =
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.kpiRows) + '</span><span class="bev-kpi-val">' + rows.length + '</span></div>' +
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.kpiCols) + '</span><span class="bev-kpi-val">' + cols.length + '</span></div>' +
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.kpiNum) + '</span><span class="bev-kpi-val">' + state.desc.length + '</span></div>' +
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.kpiMiss) + '</span><span class="bev-kpi-val">' + miss + '</span></div>';

      wsEl.hidden = false;
      setStatus(T.loadedMsg.replace("{name}", (ds.meta && ds.meta.fileName) || "dataset").replace("{rows}", rows.length).replace("{cols}", cols.length), "ok");
      renderTab();
    }

    async function handleFile(file) {
      if (!file) return;
      setStatus(T.loading, "");
      try {
        var ds = await global.BivecStudioIO.parseAnyFile(file);
        if (!ds || !ds.columns || !ds.columns.length) throw new Error("Empty dataset");
        loadDataset(ds);
      } catch (err) {
        setStatus(T.errRead + " (" + (err && err.message ? err.message : "error") + ")", "err");
      }
    }

    root.querySelector("#savPickBtn").addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () { if (fileInput.files && fileInput.files[0]) handleFile(fileInput.files[0]); });

    pasteToggle.addEventListener("click", function () {
      var opening = pasteBox.hidden;
      pasteBox.hidden = !opening;
      pasteToggle.setAttribute("aria-expanded", opening ? "true" : "false");
      if (opening && pasteArea) pasteArea.focus();
    });

    root.querySelector("#savPasteLoad").addEventListener("click", function () {
      var raw = (pasteArea.value || "").trim();
      if (!raw || raw.indexOf("\n") === -1) {
        setStatus(T.pasteErr, "err");
        return;
      }
      try {
        var ds = global.BivecStudioIO.parseDelimitedText(raw);
        if (!ds || !ds.columns || !ds.columns.length || !ds.rows || !ds.rows.length) {
          setStatus(T.pasteErr, "err");
          return;
        }
        ds.meta = ds.meta || {};
        ds.meta.fileName = "pasted_table.tsv";
        pasteBox.hidden = true;
        pasteToggle.setAttribute("aria-expanded", "false");
        loadDataset(ds);
      } catch (err) {
        setStatus(T.pasteErr, "err");
      }
    });

    drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("is-drag"); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("is-drag"); });
    drop.addEventListener("drop", function (e) {
      e.preventDefault();
      drop.classList.remove("is-drag");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    root.querySelector("#savSampleBtn").addEventListener("click", async function () {
      try {
        var sampleDs = makeSampleDataset(lang);
        // Round-trip through real binary SPSS .sav writer & parser so user truly tests .sav parsing!
        var blob = global.BivecStudioIO.exportSavBlob(sampleDs);
        var buf = await blob.arrayBuffer();
        var parsed = await global.BivecStudioIO.parseSpssSavBuffer(buf);
        parsed.meta = parsed.meta || {};
        parsed.meta.fileName = sampleDs.meta.fileName;
        loadDataset(parsed);
      } catch (err) {
        loadDataset(makeSampleDataset(lang));
      }
    });

    root.querySelectorAll("[data-sav-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.tab = b.getAttribute("data-sav-tab");
        renderTab();
      });
    });

    root.querySelector("#savDlXlsx").addEventListener("click", function () {
      if (!state.ds) return;
      var cols = state.ds.columns;
      var dataRows = [cols].concat(state.ds.rows.map(function (r) {
        return cols.map(function (c) {
          var v = r[c];
          var n = numVal(v);
          return (!isNaN(n) && String(v).trim() !== "") ? n : (v == null ? "" : String(v));
        });
      }));
      var dictRows = [T.dictCols].concat(computeDictStats(state.ds).map(function (d) {
        return [d.idx, d.col, d.label, d.type, d.valid, d.miss, d.cats];
      }));
      var descRows = [T.descCols].concat(state.desc.map(function (d) {
        return [d.col, d.n, Number(d.mean.toFixed(3)), Number(d.sd.toFixed(3)), Number(d.med.toFixed(3)), Number(d.min.toFixed(3)), Number(d.max.toFixed(3))];
      }));
      var bytes = global.BivecOoxmlKit.buildXlsxBytes([
        { name: T.sheetData, rows: dataRows },
        { name: T.sheetDict, rows: dictRows },
        { name: T.sheetDesc, rows: descRows }
      ]);
      global.BivecOoxmlKit.triggerDownload(bytes, baseName() + "_bivec.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    });

    root.querySelector("#savDlCsv").addEventListener("click", function () {
      if (!state.ds) return;
      var cols = state.ds.columns;
      var rows = state.ds.rows.map(function (r) { return cols.map(function (c) { return r[c] == null ? "" : r[c]; }); });
      var csv = global.BivecOoxmlKit.toCsvString(cols, rows);
      global.BivecOoxmlKit.triggerDownload(csv, baseName() + "_bivec.csv", "text/csv;charset=utf-8");
    });

    root.querySelector("#savDlJson").addEventListener("click", function () {
      if (!state.ds) return;
      var payload = JSON.stringify({
        fileName: state.ds.meta && state.ds.meta.fileName,
        variableLabels: (state.ds.meta && state.ds.meta.variableLabels) || {},
        valueLabels: (state.ds.meta && state.ds.meta.valueLabels) || {},
        rows: state.ds.rows
      }, null, 2);
      global.BivecOoxmlKit.triggerDownload(payload, baseName() + "_bivec.json", "application/json;charset=utf-8");
    });

    root.querySelector("#savDlDocx").addEventListener("click", function () {
      if (!state.ds) return;
      var rows = state.desc.map(function (d) {
        return [d.col, String(d.n), d.mean.toFixed(2), d.sd.toFixed(2), d.med.toFixed(2), d.min.toFixed(2), d.max.toFixed(2)];
      });
      var bytes = global.BivecOoxmlKit.buildDocxBytes({
        blocks: [
          { type: "title", text: T.docTitle },
          { type: "p", text: ((state.ds.meta && state.ds.meta.fileName) || "Dataset") + " (N = " + state.ds.rows.length + ")" },
          { type: "table", headers: T.descCols, rows: rows.length ? rows : [[T.noNum, "", "", "", "", "", ""]] },
          { type: "note", text: T.docNote }
        ]
      });
      global.BivecOoxmlKit.triggerDownload(bytes, baseName() + "_descriptives_APA7.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    });

    root.querySelector("#savDlSav").addEventListener("click", function () {
      if (!state.ds) return;
      var blob = global.BivecStudioIO.exportSavBlob(state.ds);
      global.BivecOoxmlKit.triggerDownload(blob, baseName() + "_bivec.sav", "application/octet-stream");
    });
  }

  global.BivecSavConverter = { mount: mount, computeDescriptives: computeDescriptives, computeDictStats: computeDictStats };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecSavConverter;
})(typeof window !== "undefined" ? window : globalThis);

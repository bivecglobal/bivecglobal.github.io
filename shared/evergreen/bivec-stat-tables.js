/* BIVEC Open Lab — Interactive Statistical Tables (Z, t, Chi2, F) + Printable Exam PDF + Excel Export (4 languages) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["Precisión exacta verificada vs. R", "Z · t de Student · Chi-cuadrado (χ²) · F", "Imprimible en PDF (1 página) + Excel"],
      tabs: { z: "Tabla Z (Normal)", t: "Tabla t de Student", chi: "Tabla Chi-cuadrado (χ²)", f: "Tabla F de Fisher" },
      calcTitle: "Buscador exacto de valor crítico y p-valor",
      zInput: "Valor Z (ej. 1.96)",
      dfInput: "Grados de libertad (gl / df)",
      df1Input: "gl numerador (df₁)",
      df2Input: "gl denominador (df₂)",
      alphaInput: "Nivel de significancia (α)",
      tailsInput: "Colas",
      twoTail: "Bilateral (2 colas)",
      oneTail: "Unilateral (1 cola)",
      critLbl: "Valor crítico exacto",
      pLbl: "Probabilidad acumulada / p-valor",
      zCumLbl: "Área acumulada P(Z ≤ z)",
      zRightLbl: "Cola derecha P(Z > z)",
      zTwoLbl: "Bilateral 2·P(Z > |z|)",
      printBtn: "Imprimir / Guardar PDF (hoja de examen)",
      xlsxBtn: "Descargar tabla en Excel (.xlsx)",
      fAlpha05: "Tabla F (α = 0.05)",
      fAlpha01: "Tabla F (α = 0.01)",
      copyBtn: "Copiar valor crítico",
      copied: "¡Copiado!",
      tapHint: "Tip: toca cualquier celda de la tabla para seleccionarla arriba."
    },
    en: {
      badges: ["Exact R-parity math", "Z · Student's t · Chi-Square (χ²) · F", "Printable 1-page PDF + Excel"],
      tabs: { z: "Z Table (Normal)", t: "Student's t Table", chi: "Chi-Square (χ²) Table", f: "F-Distribution Table" },
      calcTitle: "Exact Critical Value & p-Value Lookup",
      zInput: "Z-score (e.g. 1.96)",
      dfInput: "Degrees of freedom (df)",
      df1Input: "Numerator df₁",
      df2Input: "Denominator df₂",
      alphaInput: "Significance level (α)",
      tailsInput: "Tails",
      twoTail: "Two-tailed",
      oneTail: "One-tailed",
      critLbl: "Exact critical value",
      pLbl: "Cumulative probability / p-value",
      zCumLbl: "Cumulative area P(Z ≤ z)",
      zRightLbl: "Right tail P(Z > z)",
      zTwoLbl: "Two-tailed 2·P(Z > |z|)",
      printBtn: "Print / Save 1-Page Exam PDF",
      xlsxBtn: "Download table as Excel (.xlsx)",
      fAlpha05: "F Table (α = 0.05)",
      fAlpha01: "F Table (α = 0.01)",
      copyBtn: "Copy critical value",
      copied: "Copied!",
      tapHint: "Tip: click any table cell to inspect its exact value above."
    },
    pt: {
      badges: ["Precisão exata verificada vs. R", "Z · t de Student · Qui-Quadrado (χ²) · F", "PDF imprimível (1 página) + Excel"],
      tabs: { z: "Tabela Z (Normal)", t: "Tabela t de Student", chi: "Tabela Qui-Quadrado (χ²)", f: "Tabela F de Snedecor" },
      calcTitle: "Buscador exato de valor crítico e p-valor",
      zInput: "Valor Z (ex. 1,96)",
      dfInput: "Graus de liberdade (gl)",
      df1Input: "gl numerador (gl₁)",
      df2Input: "gl denominador (gl₂)",
      alphaInput: "Nível de significância (α)",
      tailsInput: "Caudas",
      twoTail: "Bilateral (2 caudas)",
      oneTail: "Unilateral (1 cauda)",
      critLbl: "Valor crítico exato",
      pLbl: "Probabilidade acumulada / p-valor",
      zCumLbl: "Área acumulada P(Z ≤ z)",
      zRightLbl: "Cauda direita P(Z > z)",
      zTwoLbl: "Bilateral 2·P(Z > |z|)",
      printBtn: "Imprimir / Salvar PDF (folha de prova)",
      xlsxBtn: "Baixar tabela em Excel (.xlsx)",
      fAlpha05: "Tabela F (α = 0.05)",
      fAlpha01: "Tabela F (α = 0.01)",
      copyBtn: "Copiar valor crítico",
      copied: "Copiado!",
      tapHint: "Dica: clique em qualquer célula da tabela para selecioná-la acima."
    },
    fr: {
      badges: ["Précision exacte vérifiée vs R", "Z · t de Student · Khi-deux (χ²) · F", "PDF imprimable (1 page) + Excel"],
      tabs: { z: "Table Z (Normale)", t: "Table t de Student", chi: "Table Khi-deux (χ²)", f: "Table F de Fisher" },
      calcTitle: "Calcul exact de valeur critique et valeur p",
      zInput: "Score Z (ex. 1,96)",
      dfInput: "Degrés de liberté (ddl)",
      df1Input: "ddl numérateur (ddl₁)",
      df2Input: "ddl dénominateur (ddl₂)",
      alphaInput: "Seuil de significativité (α)",
      tailsInput: "Test",
      twoTail: "Bilatéral (2 queues)",
      oneTail: "Unilatéral (1 queue)",
      critLbl: "Valeur critique exacte",
      pLbl: "Probabilité cumulée / valeur p",
      zCumLbl: "Aire cumulée P(Z ≤ z)",
      zRightLbl: "Queue droite P(Z > z)",
      zTwoLbl: "Bilatéral 2·P(Z > |z|)",
      printBtn: "Imprimer / Enregistrer en PDF (1 page)",
      xlsxBtn: "Télécharger la table en Excel (.xlsx)",
      fAlpha05: "Table F (α = 0.05)",
      fAlpha01: "Table F (α = 0.01)",
      copyBtn: "Copier la valeur critique",
      copied: "Copié !",
      tapHint: "Astuce : cliquez sur une cellule du tableau pour la sélectionner ci-dessus."
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function stats() {
    return global.BivecStatsCore;
  }

  function parseDec(v) {
    if (global.BivecOoxmlKit && global.BivecOoxmlKit.parseLocaleNumber) {
      return global.BivecOoxmlKit.parseLocaleNumber(v);
    }
    var n = parseFloat(String(v == null ? "" : v).replace(",", "."));
    return isFinite(n) ? n : NaN;
  }

  function buildZTable() {
    var S = stats();
    var headers = ["z"].concat([".00", ".01", ".02", ".03", ".04", ".05", ".06", ".07", ".08", ".09"]);
    var rows = [];
    for (var i = 0; i <= 34; i++) {
      var base = i / 10;
      var row = [base.toFixed(1)];
      for (var j = 0; j < 10; j++) {
        row.push(S.normCdf(base + j / 100).toFixed(4));
      }
      rows.push(row);
    }
    return { headers: headers, rows: rows };
  }

  function buildTTable() {
    var S = stats();
    var alphas = [0.20, 0.10, 0.05, 0.02, 0.01, 0.002, 0.001];
    var headers = ["df"].concat(alphas.map(function (a) { return "α(2)=" + a; }));
    var dfs = [];
    for (var d = 1; d <= 30; d++) dfs.push(d);
    dfs.push(40, 60, 120, 100000);
    var rows = dfs.map(function (df) {
      var lbl = df >= 100000 ? "∞" : String(df);
      return [lbl].concat(alphas.map(function (a) {
        var val = df >= 100000 ? S.invNorm(1 - a / 2) : S.invT(a, df);
        return val.toFixed(3);
      }));
    });
    return { headers: headers, rows: rows, alphas: alphas, dfs: dfs };
  }

  function buildChiTable() {
    var S = stats();
    var alphas = [0.10, 0.05, 0.025, 0.01, 0.005, 0.001];
    var headers = ["df"].concat(alphas.map(function (a) { return "p=" + a; }));
    var dfs = [];
    for (var d = 1; d <= 30; d++) dfs.push(d);
    dfs.push(40, 50, 60, 80, 100);
    var rows = dfs.map(function (df) {
      return [String(df)].concat(alphas.map(function (a) {
        return S.invChi2(a, df).toFixed(3);
      }));
    });
    return { headers: headers, rows: rows, alphas: alphas, dfs: dfs };
  }

  function buildFTable(alpha) {
    var S = stats();
    var df1s = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30];
    var df2s = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 24, 30, 40, 60, 120];
    var headers = ["df₂ \\ df₁"].concat(df1s.map(String));
    var rows = df2s.map(function (df2) {
      return [String(df2)].concat(df1s.map(function (df1) {
        return S.invF(alpha, df1, df2).toFixed(2);
      }));
    });
    return { headers: headers, rows: rows, df1s: df1s, df2s: df2s };
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var st = { tab: "z", z: 1.96, df: 20, df1: 3, df2: 24, alpha: 0.05, tails: 2, fAlpha: 0.05 };
    var currentTable = null;
    var lastCopyText = "";

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges no-print">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-tabs no-print" role="tablist">' +
          ["z", "t", "chi", "f"].map(function (k, idx) {
            return '<button type="button" class="bev-tab' + (idx === 0 ? ' is-active' : '') + '" role="tab" data-sttab="' + k + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' + esc(T.tabs[k]) + '</button>';
          }).join("") +
        '</div>' +
        '<div class="bev-panel no-print">' +
          '<h2 style="margin:0 0 0.75rem;font-size:1rem;">' + esc(T.calcTitle) + '</h2>' +
          '<div id="stCalcControls" class="bev-grid-3"></div>' +
          '<div id="stCalcOut" class="bev-kpis" aria-live="polite"></div>' +
          '<div class="bev-row bev-row--stack-sm" style="margin-top:0.75rem;">' +
            '<button type="button" class="bev-btn bev-btn--primary" id="stPrintBtn">' + esc(T.printBtn) + '</button>' +
            '<button type="button" class="bev-btn" id="stXlsxBtn">' + esc(T.xlsxBtn) + '</button>' +
            '<button type="button" class="bev-btn" id="stCopyBtn">' + esc(T.copyBtn) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="bev-panel">' +
          '<div id="stTableHead" class="bev-row" style="justify-content:space-between;margin-bottom:0.45rem;"></div>' +
          '<p class="no-print" style="margin:0 0 0.65rem;font-size:0.8125rem;color:var(--bev-muted);">' + esc(T.tapHint) + '</p>' +
          '<div id="stTableWrap" class="bev-tbl-scroll" tabindex="0" role="region" aria-label="' + esc(T.tabs.z) + '"></div>' +
        '</div>' +
      '</div>';

    if (global.BivecOoxmlKit && global.BivecOoxmlKit.guardWheelNumbers) {
      global.BivecOoxmlKit.guardWheelNumbers(root);
    }

    var ctrlEl = root.querySelector("#stCalcControls");
    var outEl = root.querySelector("#stCalcOut");
    var headEl = root.querySelector("#stTableHead");
    var wrapEl = root.querySelector("#stTableWrap");
    var copyBtn = root.querySelector("#stCopyBtn");

    function renderCalc() {
      var S = stats();
      if (st.tab === "z") {
        var zv = isFinite(st.z) ? Math.max(-10, Math.min(10, st.z)) : 0;
        var cum = S.normCdf(zv);
        var right = 1 - cum;
        var two = S.normSf2(Math.abs(zv));
        lastCopyText = "Z = " + zv.toFixed(2) + " | P(Z <= z) = " + cum.toFixed(5) + " | P(Z > z) = " + right.toFixed(5) + " | 2-tailed p = " + two.toFixed(5);
        outEl.innerHTML =
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.zCumLbl) + '</span><span class="bev-kpi-val">' + cum.toFixed(5) + '</span></div>' +
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.zRightLbl) + '</span><span class="bev-kpi-val">' + right.toFixed(5) + '</span></div>' +
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.zTwoLbl) + '</span><span class="bev-kpi-val">' + two.toFixed(5) + '</span></div>';
      } else if (st.tab === "t") {
        var dfT = Math.max(1, Math.min(100000, parseInt(st.df, 10) || 1));
        var pTwo = st.tails === 2 ? st.alpha : Math.min(0.9999, st.alpha * 2);
        var tc = S.invT(pTwo, dfT);
        lastCopyText = "t(df=" + dfT + ", alpha=" + st.alpha + ", " + (st.tails === 2 ? "2-tailed" : "1-tailed") + ") = " + (isFinite(tc) ? tc.toFixed(4) : "—");
        outEl.innerHTML =
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.critLbl) + ' (t)</span><span class="bev-kpi-val">' + (isFinite(tc) ? tc.toFixed(4) : "—") + '</span></div>' +
          '<div class="bev-kpi"><span class="bev-kpi-lbl">df / α</span><span class="bev-kpi-val">' + dfT + ' / ' + st.alpha + '</span></div>';
      } else if (st.tab === "chi") {
        var dfC = Math.max(1, Math.min(10000, parseInt(st.df, 10) || 1));
        var xc = S.invChi2(st.alpha, dfC);
        lastCopyText = "chi2(df=" + dfC + ", alpha=" + st.alpha + ") = " + (isFinite(xc) ? xc.toFixed(4) : "—");
        outEl.innerHTML =
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.critLbl) + ' (χ²)</span><span class="bev-kpi-val">' + (isFinite(xc) ? xc.toFixed(4) : "—") + '</span></div>' +
          '<div class="bev-kpi"><span class="bev-kpi-lbl">df / α</span><span class="bev-kpi-val">' + dfC + ' / ' + st.alpha + '</span></div>';
      } else {
        var d1 = Math.max(1, Math.min(1000, parseInt(st.df1, 10) || 1));
        var d2 = Math.max(1, Math.min(10000, parseInt(st.df2, 10) || 1));
        var fc = S.invF(st.fAlpha, d1, d2);
        lastCopyText = "F(df1=" + d1 + ", df2=" + d2 + ", alpha=" + st.fAlpha + ") = " + (isFinite(fc) ? fc.toFixed(4) : "—");
        outEl.innerHTML =
          '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.critLbl) + ' (F)</span><span class="bev-kpi-val">' + (isFinite(fc) ? fc.toFixed(4) : "—") + '</span></div>' +
          '<div class="bev-kpi"><span class="bev-kpi-lbl">df₁, df₂ / α</span><span class="bev-kpi-val">' + d1 + ', ' + d2 + ' / ' + st.fAlpha + '</span></div>';
      }
    }

    function renderTable() {
      var hlRow = -1, hlCol = -1;
      wrapEl.setAttribute("aria-label", T.tabs[st.tab] || T.tabs.z);
      if (st.tab === "z") {
        currentTable = buildZTable();
        var zR = Math.round(Math.abs(isFinite(st.z) ? st.z : 0) * 100);
        if (zR <= 349) {
          hlRow = Math.floor(zR / 10);
          hlCol = (zR % 10) + 1;
        }
        headEl.innerHTML = '<h3 style="margin:0;font-size:1rem;">' + esc(T.tabs.z) + '</h3>';
      } else if (st.tab === "t") {
        currentTable = buildTTable();
        hlRow = currentTable.dfs.indexOf(st.df);
        var a2 = Math.round((st.tails === 2 ? st.alpha : st.alpha * 2) * 10000) / 10000;
        hlCol = currentTable.alphas.indexOf(a2) + 1;
        headEl.innerHTML = '<h3 style="margin:0;font-size:1rem;">' + esc(T.tabs.t) + '</h3>';
      } else if (st.tab === "chi") {
        currentTable = buildChiTable();
        hlRow = currentTable.dfs.indexOf(st.df);
        hlCol = currentTable.alphas.indexOf(st.alpha) + 1;
        headEl.innerHTML = '<h3 style="margin:0;font-size:1rem;">' + esc(T.tabs.chi) + '</h3>';
      } else {
        currentTable = buildFTable(st.fAlpha);
        hlRow = currentTable.df2s.indexOf(st.df2);
        hlCol = currentTable.df1s.indexOf(st.df1) + 1;
        headEl.innerHTML =
          '<h3 style="margin:0;font-size:1rem;">' + esc(st.fAlpha === 0.01 ? T.fAlpha01 : T.fAlpha05) + '</h3>' +
          '<div class="bev-row no-print">' +
            '<button type="button" class="bev-btn' + (st.fAlpha === 0.05 ? ' bev-btn--primary' : '') + '" data-fa="0.05">α = 0.05</button>' +
            '<button type="button" class="bev-btn' + (st.fAlpha === 0.01 ? ' bev-btn--primary' : '') + '" data-fa="0.01">α = 0.01</button>' +
          '</div>';
        headEl.querySelectorAll("[data-fa]").forEach(function (b) {
          b.addEventListener("click", function () {
            st.fAlpha = parseFloat(b.getAttribute("data-fa"));
            renderAll();
          });
        });
      }

      wrapEl.innerHTML = '<table class="bev-tbl"><thead><tr>' +
        currentTable.headers.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join("") +
        '</tr></thead><tbody>' +
        currentTable.rows.map(function (row, rIdx) {
          return '<tr>' + row.map(function (cell, cIdx) {
            var cls = (rIdx === hlRow && cIdx === hlCol) ? ' class="is-hl"' : '';
            return cIdx === 0 ? '<th scope="row">' + esc(cell) + '</th>' : '<td' + cls + ' data-clickable="1" data-r="' + rIdx + '" data-c="' + cIdx + '">' + esc(cell) + '</td>';
          }).join("") + '</tr>';
        }).join("") +
        '</tbody></table>';
    }

    wrapEl.addEventListener("click", function (e) {
      var td = e.target.closest && e.target.closest("td[data-clickable='1']");
      if (!td || !currentTable) return;
      var rIdx = parseInt(td.getAttribute("data-r"), 10);
      var cIdx = parseInt(td.getAttribute("data-c"), 10);
      if (st.tab === "z") {
        st.z = Number(((rIdx / 10) + ((cIdx - 1) / 100)).toFixed(2));
        var zIn = ctrlEl.querySelector("#stZ");
        if (zIn) zIn.value = st.z.toFixed(2);
      } else if (st.tab === "t") {
        st.df = currentTable.dfs[rIdx] || st.df;
        var aVal = currentTable.alphas[cIdx - 1];
        if (aVal) { st.tails = 2; st.alpha = aVal; }
        renderControls();
      } else if (st.tab === "chi") {
        st.df = currentTable.dfs[rIdx] || st.df;
        var cAlpha = currentTable.alphas[cIdx - 1];
        if (cAlpha) st.alpha = cAlpha;
        renderControls();
      } else {
        st.df2 = currentTable.df2s[rIdx] || st.df2;
        st.df1 = currentTable.df1s[cIdx - 1] || st.df1;
        renderControls();
      }
      renderCalc();
      renderTable();
    });

    function renderControls() {
      if (st.tab === "z") {
        ctrlEl.innerHTML =
          '<div class="bev-field"><label for="stZ">' + esc(T.zInput) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="stZ" class="bev-input" value="' + st.z + '" /></div>';
        ctrlEl.querySelector("#stZ").addEventListener("input", function (e) {
          var parsed = parseDec(e.target.value);
          if (!isFinite(parsed)) return;
          st.z = parsed;
          renderCalc();
          renderTable();
        });
      } else if (st.tab === "t") {
        var tAlphas = [0.20, 0.10, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
        ctrlEl.innerHTML =
          '<div class="bev-field"><label for="stDf">' + esc(T.dfInput) + '</label><input type="number" min="1" max="100000" id="stDf" class="bev-input" value="' + st.df + '" /></div>' +
          '<div class="bev-field"><label for="stAlpha">' + esc(T.alphaInput) + '</label><select id="stAlpha" class="bev-select">' +
            tAlphas.map(function (a) { return '<option value="' + a + '"' + (st.alpha === a ? ' selected' : '') + '>' + a + '</option>'; }).join("") +
          '</select></div>' +
          '<div class="bev-field"><label for="stTails">' + esc(T.tailsInput) + '</label><select id="stTails" class="bev-select">' +
            '<option value="2"' + (st.tails === 2 ? ' selected' : '') + '>' + esc(T.twoTail) + '</option>' +
            '<option value="1"' + (st.tails === 1 ? ' selected' : '') + '>' + esc(T.oneTail) + '</option>' +
          '</select></div>';
        ctrlEl.querySelector("#stDf").addEventListener("input", function (e) { st.df = Math.max(1, parseInt(e.target.value, 10) || 1); renderCalc(); renderTable(); });
        ctrlEl.querySelector("#stAlpha").addEventListener("change", function (e) { st.alpha = parseFloat(e.target.value); renderCalc(); renderTable(); });
        ctrlEl.querySelector("#stTails").addEventListener("change", function (e) { st.tails = parseInt(e.target.value, 10); renderCalc(); renderTable(); });
      } else if (st.tab === "chi") {
        ctrlEl.innerHTML =
          '<div class="bev-field"><label for="stDf">' + esc(T.dfInput) + '</label><input type="number" min="1" max="1000" id="stDf" class="bev-input" value="' + st.df + '" /></div>' +
          '<div class="bev-field"><label for="stAlpha">' + esc(T.alphaInput) + '</label><select id="stAlpha" class="bev-select">' +
            [0.10, 0.05, 0.025, 0.01, 0.005, 0.001].map(function (a) { return '<option value="' + a + '"' + (st.alpha === a ? ' selected' : '') + '>' + a + '</option>'; }).join("") +
          '</select></div>';
        ctrlEl.querySelector("#stDf").addEventListener("input", function (e) { st.df = Math.max(1, parseInt(e.target.value, 10) || 1); renderCalc(); renderTable(); });
        ctrlEl.querySelector("#stAlpha").addEventListener("change", function (e) { st.alpha = parseFloat(e.target.value); renderCalc(); renderTable(); });
      } else {
        ctrlEl.innerHTML =
          '<div class="bev-field"><label for="stDf1">' + esc(T.df1Input) + '</label><input type="number" min="1" max="500" id="stDf1" class="bev-input" value="' + st.df1 + '" /></div>' +
          '<div class="bev-field"><label for="stDf2">' + esc(T.df2Input) + '</label><input type="number" min="1" max="500" id="stDf2" class="bev-input" value="' + st.df2 + '" /></div>' +
          '<div class="bev-field"><label for="stFAlpha">' + esc(T.alphaInput) + '</label><select id="stFAlpha" class="bev-select">' +
            '<option value="0.05"' + (st.fAlpha === 0.05 ? ' selected' : '') + '>0.05</option>' +
            '<option value="0.01"' + (st.fAlpha === 0.01 ? ' selected' : '') + '>0.01</option>' +
          '</select></div>';
        ctrlEl.querySelector("#stDf1").addEventListener("input", function (e) { st.df1 = Math.max(1, parseInt(e.target.value, 10) || 1); renderCalc(); renderTable(); });
        ctrlEl.querySelector("#stDf2").addEventListener("input", function (e) { st.df2 = Math.max(1, parseInt(e.target.value, 10) || 1); renderCalc(); renderTable(); });
        ctrlEl.querySelector("#stFAlpha").addEventListener("change", function (e) { st.fAlpha = parseFloat(e.target.value); renderCalc(); renderTable(); });
      }
    }

    function renderAll() {
      renderControls();
      renderCalc();
      renderTable();
    }

    root.querySelectorAll("[data-sttab]").forEach(function (b) {
      b.addEventListener("click", function () {
        st.tab = b.getAttribute("data-sttab");
        root.querySelectorAll("[data-sttab]").forEach(function (x) {
          var on = x === b;
          x.setAttribute("aria-selected", on ? "true" : "false");
          x.classList.toggle("is-active", on);
        });
        renderAll();
      });
    });

    root.querySelector("#stPrintBtn").addEventListener("click", function () { window.print(); });
    root.querySelector("#stXlsxBtn").addEventListener("click", function () {
      if (!currentTable) return;
      var rows = [currentTable.headers].concat(currentTable.rows);
      var bytes = global.BivecOoxmlKit.buildXlsxBytes([{ name: st.tab.toUpperCase() + "_Table", rows: rows }]);
      global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_Table_" + st.tab.toUpperCase() + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    });
    copyBtn.addEventListener("click", function () {
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
        global.BivecOoxmlKit.copyTextWithFeedback(copyBtn, lastCopyText, T.copied, T.copyBtn);
      }
    });

    renderAll();
  }

  global.BivecStatTables = { mount: mount, buildZTable: buildZTable, buildTTable: buildTTable, buildChiTable: buildChiTable, buildFTable: buildFTable };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecStatTables;
})(typeof window !== "undefined" ? window : globalThis);

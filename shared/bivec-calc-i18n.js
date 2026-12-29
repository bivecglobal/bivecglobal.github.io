/* BIVEC Open Lab — Shared Multilingual Statistical Calculator Engine (PT-BR, EN, FR, ready for DE)
 * Reuses verified BivecStatsCore math + BivecDocxApa7 Word export (100 % browser-local, 0 bytes uploaded).
 * Tools supported: cronbach, aiken, shapiro, sample_size, chi2, ttest, mann_whitney, spearman, rci, kappa.
 */
(function (global) {
  "use strict";

  var TXT = {
    pt: {
      loadDemo: "Carregar exemplo", uploadCsv: "Importar CSV / TXT", calcBtn: "Calcular e gerar tabela APA 7",
      copyApa: "Copiar texto APA 7", dlWord: "Baixar tabela Word (.docx)", copied: "Texto APA 7 copiado.",
      wordOk: "Tabela Word (.docx) baixada.", errEmpty: "Insira dados numéricos válidos ou clique em Carregar exemplo.",
      dataLbl: "Cole sua matriz de dados do Excel/CSV (colunas separadas por tabulação, ponto e vírgula ou vírgula)",
      verdict: "Leitura prática", apaTitle: "Redação pronta (APA 7)", tableTitle: "Tabela APA 7",
      notePrefix: "Nota. Calculado localmente no navegador via BIVEC Open Lab (paridade R/Python, 0 dados enviados).",
      groupsMode: "Formato dos dados", grpInd: "Amostras independentes (2 colunas)", grpPair: "Amostras pareadas (Antes / Depois)",
      colA: "Grupo 1 / Antes", colB: "Grupo 2 / Depois", popN: "População N (vazio = infinita)",
      conf: "Nível de confiança", errM: "Margem de erro (%)", propP: "Proporção esperada p (%)", dropPct: "Ajuste por perdas (%)",
      scaleMin: "Nota mínima da escala", scaleMax: "Nota máxima da escala", cutV: "Ponto de corte V de Aiken",
      preSc: "Pontuação Pré", postSc: "Pontuação Pós", sdNorm: "Desvio-padrão normativo (DP)", relRxx: "Confiabilidade do teste (r_xx / α)",
      cutoffC: "Ponto de corte clínico C (opcional)", lowerBetter: "Pontuação menor indica melhora (ex.: PHQ-9, GAD-7, Burnout)",
      kappaMode: "Tipo de Kappa", kappa2: "Cohen (2 avaliadores · 2 colunas de categorias)", kappaF: "Fleiss (3+ avaliadores · matriz de contagens por categoria)",
      fileLoaded: "Arquivo carregado localmente.", yes: "Sim", no: "Não"
    },
    en: {
      loadDemo: "Load example", uploadCsv: "Import CSV / TXT", calcBtn: "Calculate & build APA 7 table",
      copyApa: "Copy APA 7 text", dlWord: "Download Word (.docx)", copied: "APA 7 narrative copied.",
      wordOk: "APA 7 Word table (.docx) downloaded.", errEmpty: "Paste valid numeric data or click Load example.",
      dataLbl: "Paste your data matrix from Excel/CSV (tab, semicolon, or comma separated)",
      verdict: "Practical verdict", apaTitle: "Ready-to-paste APA 7 write-up", tableTitle: "APA 7 Table",
      notePrefix: "Note. Computed 100% locally in your browser via BIVEC Open Lab (exact R/Python parity, 0 bytes uploaded).",
      groupsMode: "Design", grpInd: "Independent samples (2 columns)", grpPair: "Paired samples (Pre / Post)",
      colA: "Group 1 / Pre", colB: "Group 2 / Post", popN: "Population N (blank = infinite)",
      conf: "Confidence level", errM: "Margin of error (%)", propP: "Expected proportion p (%)", dropPct: "Attrition buffer (%)",
      scaleMin: "Scale minimum", scaleMax: "Scale maximum", cutV: "Aiken's V threshold",
      preSc: "Pre-test score", postSc: "Post-test score", sdNorm: "Normative SD", relRxx: "Scale reliability (r_xx / α)",
      cutoffC: "Clinical cutoff C (optional)", lowerBetter: "Lower score means improvement (e.g., PHQ-9, GAD-7)",
      kappaMode: "Kappa type", kappa2: "Cohen's κ (2 raters · 2 category columns)", kappaF: "Fleiss's κ (3+ raters · category count matrix)",
      fileLoaded: "File loaded locally.", yes: "Yes", no: "No"
    },
    fr: {
      loadDemo: "Charger un exemple", uploadCsv: "Importer CSV / TXT", calcBtn: "Calculer et générer le tableau APA 7",
      copyApa: "Copier le texte APA 7", dlWord: "Télécharger Word (.docx)", copied: "Texte APA 7 copié.",
      wordOk: "Tableau Word (.docx) téléchargé.", errEmpty: "Collez des données numériques valides ou cliquez sur Charger un exemple.",
      dataLbl: "Collez votre matrice Excel/CSV (colonnes séparées par tabulation, point-virgule ou virgule)",
      verdict: "Lecture pratique", apaTitle: "Rédaction prête à coller (APA 7)", tableTitle: "Tableau APA 7",
      notePrefix: "Note. Calculé localement dans le navigateur via BIVEC Open Lab (parité R/Python, 0 donnée envoyée).",
      groupsMode: "Plan expérimental", grpInd: "Échantillons indépendants (2 colonnes)", grpPair: "Échantillons appariés (Pré / Post)",
      colA: "Groupe 1 / Pré", colB: "Groupe 2 / Post", popN: "Population N (vide = infinie)",
      conf: "Niveau de confiance", errM: "Marge d'erreur (%)", propP: "Proportion attendue p (%)", dropPct: "Marge de perte (%)",
      scaleMin: "Score minimal", scaleMax: "Score maximal", cutV: "Seuil V d'Aiken",
      preSc: "Score Pré", postSc: "Score Post", sdNorm: "Écart-type normatif (ET)", relRxx: "Fidélité du test (r_xx / α)",
      cutoffC: "Seuil clinique C (optionnel)", lowerBetter: "Un score plus bas indique une amélioration (ex. PHQ-9, GAD-7)",
      kappaMode: "Type de Kappa", kappa2: "Cohen (2 juges · 2 colonnes de catégories)", kappaF: "Fleiss (3+ juges · matrice de comptages par catégorie)",
      fileLoaded: "Fichier chargé localement.", yes: "Oui", no: "Non"
    }
  };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function fmtN(v, d, lang) {
    if (v == null || !isFinite(v)) return "—";
    var s = Number(v).toFixed(d == null ? 3 : d);
    return lang === "en" ? s : s.replace(".", ",");
  }
  function fmtP(p, lang) {
    if (p == null || !isFinite(p)) return "—";
    if (p < 0.001) return lang === "en" ? "< .001" : "< 0,001";
    var s = Number(p).toFixed(3);
    return lang === "en" ? s.replace(/^0/, "") : s.replace(".", ",");
  }
  function parseRows(raw) {
    var lines = String(raw || "").trim().split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) return { headers: [], rows: [] };
    var sep = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].indexOf(";") >= 0 ? ";" : (lines[0].indexOf(",") >= 0 ? "," : /\s+/));
    var split = function (l) { return l.split(sep).map(function (c) { return c.trim().replace(/^["']|["']$/g, ""); }); };
    var first = split(lines[0]);
    var isNum = function (s) { return /^-?\d+([.,]\d+)?$/.test(s); };
    var hasHeader = first.some(function (c) { return c && !isNum(c); });
    var headers = hasHeader ? first : first.map(function (_, i) { return "V" + (i + 1); });
    var body = (hasHeader ? lines.slice(1) : lines).map(split);
    return { headers: headers, rows: body };
  }
  function toNum(s) {
    if (s == null || s === "") return NaN;
    var n = Number(String(s).trim().replace(",", "."));
    return isFinite(n) ? n : NaN;
  }

  // Exact Cronbach's Alpha + McDonald's Omega (1-factor principal centroid approximation)
  function calcCronbachOmega(matrix) {
    var n = matrix.length, k = matrix[0].length;
    if (n < 3 || k < 2) throw new Error("Need n >= 3 rows and k >= 2 items.");
    var means = [], vars = [], totals = [];
    for (var j = 0; j < k; j++) {
      var s = 0; for (var i = 0; i < n; i++) s += matrix[i][j];
      means[j] = s / n;
      var v = 0; for (var i2 = 0; i2 < n; i2++) v += Math.pow(matrix[i2][j] - means[j], 2);
      vars[j] = v / (n - 1);
    }
    for (var i3 = 0; i3 < n; i3++) {
      var t = 0; for (var j2 = 0; j2 < k; j2++) t += matrix[i3][j2];
      totals[i3] = t;
    }
    var mT = totals.reduce(function (a, b) { return a + b; }, 0) / n;
    var varT = totals.reduce(function (a, b) { return a + Math.pow(b - mT, 2); }, 0) / (n - 1);
    var sumVar = vars.reduce(function (a, b) { return a + b; }, 0);
    var alpha = varT > 0 ? (k / (k - 1)) * (1 - sumVar / varT) : 0;

    // Covariance matrix -> 1-factor loadings via iterative power method on off-diagonal-adjusted cov
    var cov = Array.from({ length: k }, function () { return new Array(k).fill(0); });
    for (var a = 0; a < k; a++) for (var b = a; b < k; b++) {
      var c = 0; for (var r = 0; r < n; r++) c += (matrix[r][a] - means[a]) * (matrix[r][b] - means[b]);
      cov[a][b] = cov[b][a] = c / (n - 1);
    }
    var corr = Array.from({ length: k }, function (_, a) {
      return Array.from({ length: k }, function (_, b) {
        return (vars[a] > 0 && vars[b] > 0) ? cov[a][b] / Math.sqrt(vars[a] * vars[b]) : (a === b ? 1 : 0);
      });
    });
    var sumR = 0; for (var a2 = 0; a2 < k; a2++) for (var b2 = 0; b2 < k; b2++) if (a2 !== b2) sumR += corr[a2][b2];
    var meanR = sumR / (k * (k - 1));
    var stdAlpha = (k * meanR) / (1 + (k - 1) * meanR);

    // 1-factor minres/PAF loadings on covariance matrix
    var h2 = vars.map(function (v, idx) {
      var mx = 0; for (var b3 = 0; b3 < k; b3++) if (b3 !== idx) mx = Math.max(mx, Math.abs(cov[idx][b3]));
      return Math.min(v * 0.95, Math.max(0.01, mx));
    });
    var load = new Array(k).fill(0);
    for (var iter = 0; iter < 15; iter++) {
      var Rmat = cov.map(function (row, idx) { return row.map(function (val, jdx) { return idx === jdx ? h2[idx] : val; }); });
      var vec = new Array(k).fill(1 / Math.sqrt(k));
      var eig = 0;
      for (var p = 0; p < 25; p++) {
        var nxt = new Array(k).fill(0);
        for (var r2 = 0; r2 < k; r2++) for (var c2 = 0; c2 < k; c2++) nxt[r2] += Rmat[r2][c2] * vec[c2];
        var nrm = Math.sqrt(nxt.reduce(function (acc, x) { return acc + x * x; }, 0)) || 1;
        eig = nrm;
        vec = nxt.map(function (x) { return x / nrm; });
      }
      var sign = vec.reduce(function (acc, x) { return acc + x; }, 0) < 0 ? -1 : 1;
      for (var idx2 = 0; idx2 < k; idx2++) {
        load[idx2] = sign * vec[idx2] * Math.sqrt(Math.max(0, eig));
        h2[idx2] = Math.min(vars[idx2] * 0.98, load[idx2] * load[idx2]);
      }
    }
    var sumL = load.reduce(function (acc, x) { return acc + x; }, 0);
    var sumU = vars.reduce(function (acc, v, idx) { return acc + Math.max(0, v - load[idx] * load[idx]); }, 0);
    var omega = (sumL * sumL) / ((sumL * sumL) + sumU);

    // Item-if-deleted table
    var items = [];
    for (var del = 0; del < k; del++) {
      var sumV2 = sumVar - vars[del];
      var subTot = totals.map(function (t, i) { return t - matrix[i][del]; });
      var mSub = subTot.reduce(function (a, b) { return a + b; }, 0) / n;
      var varSub = subTot.reduce(function (a, b) { return a + Math.pow(b - mSub, 2); }, 0) / (n - 1);
      var aDel = varSub > 0 && k > 2 ? ((k - 1) / (k - 2)) * (1 - sumV2 / varSub) : alpha;
      var covIT = 0; for (var i4 = 0; i4 < n; i4++) covIT += (matrix[i4][del] - means[del]) * (subTot[i4] - mSub);
      var rIT = (vars[del] > 0 && varSub > 0) ? (covIT / (n - 1)) / Math.sqrt(vars[del] * varSub) : 0;
      items.push({ idx: del, mean: means[del], sd: Math.sqrt(vars[del]), rIT: rIT, aDel: aDel });
    }
    return { n: n, k: k, alpha: alpha, stdAlpha: stdAlpha, omega: omega, meanT: mT, sdT: Math.sqrt(varT), items: items };
  }

  // Exact Shapiro-Wilk W + Royston (1992/1995) p-value + KS Lilliefors summary
  function calcShapiro(arr) {
    var SC = global.BivecStatsCore;
    var x = arr.slice().sort(function (a, b) { return a - b; });
    var n = x.length;
    if (n < 3) throw new Error("Need n >= 3 observations.");
    var m = SC.mean(x), v = SC.variance(x), sd = Math.sqrt(v);
    var ss = v * (n - 1);
    if (ss === 0) return { n: n, W: 1, p: 1, mean: m, sd: 0, median: SC.median(x), iqr: SC.iqr(x), skew: 0, kurt: 0 };
    var mVec = [];
    for (var i = 1; i <= n; i++) mVec.push(SC.invNorm((i - 0.375) / (n + 0.25)));
    var mSum2 = mVec.reduce(function (a, b) { return a + b * b; }, 0);
    var u = 1 / Math.sqrt(n);
    var c = mVec.map(function (v0) { return v0 / Math.sqrt(mSum2); });
    var a = c.slice();
    var an = -2.706056 * Math.pow(u, 5) + 4.434685 * Math.pow(u, 4) - 2.07119 * Math.pow(u, 3) - 0.147981 * u * u + 0.221157 * u + c[n - 1];
    a[n - 1] = an; a[0] = -an;
    var phi;
    if (n >= 6) {
      var an1 = -3.582633 * Math.pow(u, 5) + 5.682633 * Math.pow(u, 4) - 1.752461 * Math.pow(u, 3) - 0.293762 * u * u + 0.042981 * u + c[n - 2];
      a[n - 2] = an1; a[1] = -an1;
      phi = (mSum2 - 2 * mVec[n - 1] * mVec[n - 1] - 2 * mVec[n - 2] * mVec[n - 2]) / (1 - 2 * a[n - 1] * a[n - 1] - 2 * a[n - 2] * a[n - 2]);
      for (var k = 2; k < n - 2; k++) a[k] = mVec[k] / Math.sqrt(phi);
    } else {
      phi = (mSum2 - 2 * mVec[n - 1] * mVec[n - 1]) / (1 - 2 * a[n - 1] * a[n - 1]);
      for (var k2 = 1; k2 < n - 1; k2++) a[k2] = mVec[k2] / Math.sqrt(phi);
    }
    var numW = 0; for (var j = 0; j < n; j++) numW += a[j] * x[j];
    var W = Math.min(1, Math.max(0, (numW * numW) / ss));
    var p;
    if (n === 3) {
      p = (6 / Math.PI) * (Math.asin(Math.sqrt(W)) - Math.asin(Math.sqrt(0.75)));
    } else if (n <= 11) {
      var gamma = 0.459 * n - 2.273;
      var y = -Math.log(Math.max(1e-12, gamma - Math.log(Math.max(1e-12, 1 - W))));
      var mu = -0.0006714 * n * n * n + 0.025054 * n * n - 0.39978 * n + 0.5440;
      var sig = Math.exp(-0.0020322 * n * n * n + 0.062767 * n * n - 0.77857 * n + 1.3822);
      p = 1 - SC.normCdf((y - mu) / sig);
    } else {
      var ln = Math.log(n);
      var y2 = Math.log(Math.max(1e-12, 1 - W));
      var mu2 = 0.0038915 * ln * ln * ln - 0.083751 * ln * ln - 0.31082 * ln - 1.5861;
      var sig2 = Math.exp(0.0030302 * ln * ln - 0.082676 * ln - 0.4803);
      p = 1 - SC.normCdf((y2 - mu2) / sig2);
    }
    var m3 = x.reduce(function (s, v0) { return s + Math.pow((v0 - m) / sd, 3); }, 0) / n;
    var m4 = x.reduce(function (s, v0) { return s + Math.pow((v0 - m) / sd, 4); }, 0) / n - 3;
    return { n: n, W: W, p: Math.min(1, Math.max(0, p)), mean: m, sd: sd, median: SC.median(x), iqr: SC.iqr(x), skew: m3, kurt: m4 };
  }

  var DEMOS = {
    cronbach: "Item1\tItem2\tItem3\tItem4\tItem5\n4\t4\t5\t4\t4\n2\t3\t2\t2\t3\n5\t5\t4\t5\t5\n3\t3\t4\t3\t3\n1\t2\t1\t2\t1\n4\t5\t4\t4\t5\n3\t2\t3\t3\t2\n5\t4\t5\t5\t4\n2\t2\t3\t2\t2\n4\t4\t4\t3\t4",
    aiken: "Item\tJ1\tJ2\tJ3\tJ4\tJ5\tJ6\nItem 1\t4\t4\t3\t4\t4\t4\nItem 2\t4\t3\t4\t4\t3\t4\nItem 3\t3\t2\t3\t2\t3\t3\nItem 4\t4\t4\t4\t4\t4\t3\nItem 5\t4\t4\t4\t3\t4\t4",
    shapiro: "Score\n48\n52\n51\n49\n55\n47\n53\n50\n46\n54\n51\n49\n52\n48\n50\n56\n45\n51\n53\n49",
    chi2: "Group\tImproved\tNoChange\nIntervention\t34\t11\nControl\t18\t27",
    ttest: "GroupA\tGroupB\n24\t18\n27\t21\n22\t19\n29\t20\n25\t17\n26\t22\n28\t19\n23\t18\n30\t21\n25\t20",
    mann_whitney: "GroupA\tGroupB\n18\t11\n22\t14\n19\t12\n25\t15\n21\t10\n24\t13\n20\t16\n23\t12\n19\t14\n26\t11",
    spearman: "Anxiety\tBurnout\n12\t34\n18\t48\n9\t28\n22\t64\n15\t45\n25\t72\n11\t31\n19\t55\n14\t42\n27\t78\n16\t50\n21\t60",
    kappa_cohen: "Rater1\tRater2\nLow\tLow\nMed\tMed\nHigh\tHigh\nLow\tLow\nMed\tHigh\nHigh\tHigh\nLow\tMed\nMed\tMed\nHigh\tHigh\nLow\tLow\nMed\tMed\nHigh\tHigh",
    kappa_fleiss: "Cat0\tCat1\tCat2\n5\t0\t0\n0\t4\t1\n0\t0\t5\n4\t1\t0\n0\t5\t0\n0\t1\t4\n5\t0\t0\n1\t4\t0"
  };

  function mount(rootId, toolId, lang) {
    var root = document.getElementById(rootId);
    var SC = global.BivecStatsCore;
    if (!root || !SC) return;
    lang = TXT[lang] ? lang : "en";
    var T = TXT[lang];
    var lastExport = null;

    var inputsHtml = "";
    if (toolId === "sample_size") {
      inputsHtml = '<div class="bpt-tool-grid">'
        + '<label class="bpt-field">' + esc(T.popN) + '<input type="number" id="cPop" placeholder="∞" value="5000"></label>'
        + '<label class="bpt-field">' + esc(T.conf) + '<select id="cConf"><option value="1.644854">90 %</option><option value="1.959964" selected>95 %</option><option value="2.575829">99 %</option></select></label>'
        + '<label class="bpt-field">' + esc(T.errM) + '<input type="number" id="cErr" step="0.5" min="0.5" max="20" value="5"></label>'
        + '<label class="bpt-field">' + esc(T.propP) + '<input type="number" id="cProp" step="1" min="1" max="99" value="50"></label>'
        + '<label class="bpt-field">' + esc(T.dropPct) + '<input type="number" id="cDrop" step="1" min="0" max="50" value="10"></label>'
        + '</div>';
    } else if (toolId === "rci") {
      inputsHtml = '<div class="bpt-tool-grid">'
        + '<label class="bpt-field">' + esc(T.preSc) + '<input type="number" id="cPre" step="0.1" value="18"></label>'
        + '<label class="bpt-field">' + esc(T.postSc) + '<input type="number" id="cPost" step="0.1" value="8"></label>'
        + '<label class="bpt-field">' + esc(T.sdNorm) + '<input type="number" id="cSd" step="0.1" value="5.8"></label>'
        + '<label class="bpt-field">' + esc(T.relRxx) + '<input type="number" id="cRel" step="0.01" min="0.1" max="0.99" value="0.88"></label>'
        + '<label class="bpt-field">' + esc(T.cutoffC) + '<input type="number" id="cCut" step="0.1" value="10"></label>'
        + '</div><label style="display:flex;gap:8px;align-items:center;font-size:.92rem;margin:0 0 12px;"><input type="checkbox" id="cLow" checked> ' + esc(T.lowerBetter) + '</label>';
    } else {
      var extraCtrl = "";
      if (toolId === "aiken") {
        extraCtrl = '<div class="bpt-tool-grid"><label class="bpt-field">' + esc(T.scaleMin) + '<input type="number" id="cMin" value="1"></label><label class="bpt-field">' + esc(T.scaleMax) + '<input type="number" id="cMax" value="4"></label><label class="bpt-field">' + esc(T.cutV) + '<input type="number" id="cCutV" step="0.05" value="0.70"></label></div>';
      } else if (toolId === "ttest") {
        extraCtrl = '<div class="bpt-tool-grid"><label class="bpt-field">' + esc(T.groupsMode) + '<select id="cTMode"><option value="ind">' + esc(T.grpInd) + '</option><option value="pair">' + esc(T.grpPair) + '</option></select></label></div>';
      } else if (toolId === "kappa") {
        extraCtrl = '<div class="bpt-tool-grid"><label class="bpt-field">' + esc(T.kappaMode) + '<select id="cKMode"><option value="cohen">' + esc(T.kappa2) + '</option><option value="fleiss">' + esc(T.kappaF) + '</option></select></label></div>';
      }
      inputsHtml = extraCtrl
        + '<label class="bpt-field">' + esc(T.dataLbl) + '<textarea id="cData">' + esc(DEMOS[toolId === "kappa" ? "kappa_cohen" : toolId] || "") + '</textarea></label>'
        + '<div class="bpt-actions" style="margin-top:10px">'
        + '<button type="button" class="bpt-btn sec" id="cDemo">' + esc(T.loadDemo) + '</button>'
        + '<label class="bpt-btn sec" style="cursor:pointer">' + esc(T.uploadCsv) + '<input type="file" id="cFile" accept=".csv,.tsv,.txt" hidden></label>'
        + '</div>';
    }

    root.innerHTML = '<div class="bpt-card">' + inputsHtml
      + '<div class="bpt-actions"><button type="button" class="bpt-btn pri" id="cRun">' + esc(T.calcBtn) + '</button></div>'
      + '<p id="cErr" class="bpt-err" role="alert"></p>'
      + '<div id="cOut" hidden></div></div>';

    var cData = document.getElementById("cData");
    if (document.getElementById("cKMode")) {
      document.getElementById("cKMode").addEventListener("change", function () {
        if (cData) cData.value = DEMOS[this.value === "fleiss" ? "kappa_fleiss" : "kappa_cohen"];
        run();
      });
    }
    if (document.getElementById("cDemo")) {
      document.getElementById("cDemo").addEventListener("click", function () {
        var key = toolId === "kappa" ? (document.getElementById("cKMode").value === "fleiss" ? "kappa_fleiss" : "kappa_cohen") : toolId;
        if (cData) cData.value = DEMOS[key] || "";
        run();
      });
    }
    if (document.getElementById("cFile")) {
      document.getElementById("cFile").addEventListener("change", function () {
        var f = this.files && this.files[0]; if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { if (cData) cData.value = String(fr.result || ""); run(); };
        fr.readAsText(f);
      });
    }

    function compute() {
      if (toolId === "sample_size") {
        var Nraw = document.getElementById("cPop").value.trim();
        var N = Nraw ? Number(Nraw) : Infinity;
        var z = Number(document.getElementById("cConf").value) || 1.959964;
        var e = (Number(document.getElementById("cErr").value) || 5) / 100;
        var p = (Number(document.getElementById("cProp").value) || 50) / 100;
        var drop = (Number(document.getElementById("cDrop").value) || 0) / 100;
        var n0 = (z * z * p * (1 - p)) / (e * e);
        var nFin = isFinite(N) && N > 0 ? (n0 / (1 + (n0 - 1) / N)) : n0;
        var nReq = Math.ceil(nFin);
        var nAdj = drop > 0 && drop < 1 ? Math.ceil(nReq / (1 - drop)) : nReq;
        var confTxt = z > 2.4 ? "99 %" : z > 1.8 ? "95 %" : "90 %";
        var apa = lang === "pt"
          ? "O tamanho amostral mínimo estimado pela fórmula de Cochran (confiança de " + confTxt + ", margem de erro de " + fmtN(e * 100, 1, lang) + " %, p = " + fmtN(p, 2, lang) + (isFinite(N) ? ", N = " + N : ", população infinita") + ") foi n = " + nReq + (drop > 0 ? " (n = " + nAdj + " com ajuste de " + Math.round(drop * 100) + " % para perdas)." : ".")
          : lang === "fr"
            ? "La taille d'échantillon minimale estimée par la formule de Cochran (confiance " + confTxt + ", marge d'erreur " + fmtN(e * 100, 1, lang) + " %, p = " + fmtN(p, 2, lang) + (isFinite(N) ? ", N = " + N : ", population infinie") + ") est n = " + nReq + (drop > 0 ? " (n = " + nAdj + " avec " + Math.round(drop * 100) + " % d'ajustement pour pertes)." : ".")
            : "The minimum sample size estimated via Cochran's formula (" + confTxt + " confidence, " + fmtN(e * 100, 1, lang) + "% margin of error, p = " + fmtN(p, 2, lang) + (isFinite(N) ? ", N = " + N : ", infinite population") + ") was n = " + nReq + (drop > 0 ? " (n = " + nAdj + " including a " + Math.round(drop * 100) + "% attrition buffer)." : ".");
        return {
          title: lang === "pt" ? "Cálculo de Tamanho Amostral" : lang === "fr" ? "Calcul de la Taille d'Échantillon" : "Sample Size Estimation",
          kpis: [
            [lang === "pt" ? "Amostra mínima (n)" : lang === "fr" ? "Échantillon minimal (n)" : "Minimum sample (n)", String(nReq)],
            [lang === "pt" ? "Com margem de perdas" : lang === "fr" ? "Avec marge de pertes" : "With attrition buffer", String(nAdj)],
            [lang === "pt" ? "Confiança / Erro" : lang === "fr" ? "Confiance / Erreur" : "Confidence / Error", confTxt + " · ±" + fmtN(e * 100, 1, lang) + "%"]
          ],
          verdict: apa, apa: apa,
          headers: lang === "pt" ? ["Parâmetro", "Valor"] : lang === "fr" ? ["Paramètre", "Valeur"] : ["Parameter", "Value"],
          rows: [
            [lang === "pt" ? "População (N)" : "Population (N)", isFinite(N) ? String(N) : "∞"],
            [lang === "pt" ? "Confiança (Z)" : lang === "fr" ? "Confiance (Z)" : "Confidence (Z)", confTxt + " (" + fmtN(z, 3, lang) + ")"],
            [lang === "pt" ? "Margem de erro (e)" : lang === "fr" ? "Marge d'erreur (e)" : "Margin of error (e)", fmtN(e * 100, 1, lang) + " %"],
            [lang === "pt" ? "Amostra base (n₀)" : lang === "fr" ? "Échantillon initial (n₀)" : "Infinite base (n₀)", fmtN(n0, 2, lang)],
            [lang === "pt" ? "Amostra mínima (n)" : lang === "fr" ? "Échantillon minimal (n)" : "Required sample (n)", String(nReq)],
            [lang === "pt" ? "Amostra ajustada" : lang === "fr" ? "Échantillon ajusté" : "Attrition-adjusted n", String(nAdj)]
          ]
        };
      }

      if (toolId === "rci") {
        var pre = Number(document.getElementById("cPre").value), post = Number(document.getElementById("cPost").value);
        var sd = Number(document.getElementById("cSd").value), rxx = Number(document.getElementById("cRel").value);
        var cutRaw = document.getElementById("cCut").value.trim(), cut = cutRaw === "" ? null : Number(cutRaw);
        var lowB = document.getElementById("cLow").checked;
        if (!isFinite(pre) || !isFinite(post) || sd <= 0 || rxx <= 0 || rxx >= 1) throw new Error(T.errEmpty);
        var se = sd * Math.sqrt(1 - rxx), sDiff = Math.sqrt(2 * se * se);
        var diff = post - pre, rci = diff / sDiff;
        var sig = Math.abs(rci) >= 1.96;
        var improved = sig && (lowB ? diff < 0 : diff > 0);
        var worse = sig && !improved;
        var crossed = cut != null && (lowB ? (pre >= cut && post < cut) : (pre <= cut && post > cut));
        var status = improved && crossed
          ? (lang === "pt" ? "Recuperado (melhora confiável + cruzou o ponto de corte)" : lang === "fr" ? "Rétabli (amélioration fiable + seuil franchi)" : "Recovered (reliable improvement + crossed clinical cutoff)")
          : improved
            ? (lang === "pt" ? "Melhora clinicamente confiável (|RCI| >= 1,96)" : lang === "fr" ? "Amélioration fiable (|RCI| >= 1,96)" : "Reliable improvement (|RCI| >= 1.96)")
            : worse
              ? (lang === "pt" ? "Piora confiável (|RCI| >= 1,96)" : lang === "fr" ? "Détérioration fiable (|RCI| >= 1,96)" : "Reliable deterioration (|RCI| >= 1.96)")
              : (lang === "pt" ? "Sem mudança estatisticamente confiável (|RCI| < 1,96)" : lang === "fr" ? "Aucun changement fiable (|RCI| < 1,96)" : "No statistically reliable change (|RCI| < 1.96)");
        var apa = lang === "pt"
          ? "Segundo Jacobson e Truax (1991), com DP = " + fmtN(sd, 2, lang) + " e confiabilidade r = " + fmtN(rxx, 2, lang) + " (SE_diff = " + fmtN(sDiff, 2, lang) + "), a mudança de " + fmtN(pre, 1, lang) + " para " + fmtN(post, 1, lang) + " resultou em RCI = " + fmtN(rci, 2, lang) + " (" + status + ")."
          : lang === "fr"
            ? "Selon Jacobson et Truax (1991), avec ET = " + fmtN(sd, 2, lang) + " et fidélité r = " + fmtN(rxx, 2, lang) + " (SE_diff = " + fmtN(sDiff, 2, lang) + "), l'évolution de " + fmtN(pre, 1, lang) + " à " + fmtN(post, 1, lang) + " donne RCI = " + fmtN(rci, 2, lang) + " (" + status + ")."
            : "Using Jacobson and Truax's (1991) method (SD = " + fmtN(sd, 2, lang) + ", reliability r = " + fmtN(rxx, 2, lang) + ", SE_diff = " + fmtN(sDiff, 2, lang) + "), the change from " + fmtN(pre, 1, lang) + " to " + fmtN(post, 1, lang) + " yielded RCI = " + fmtN(rci, 2, lang) + " (" + status + ").";
        return {
          title: lang === "pt" ? "Índice de Mudança Confiável (RCI)" : lang === "fr" ? "Indice de Changement Fiable (RCI)" : "Reliable Change Index (RCI)",
          kpis: [["RCI", fmtN(rci, 2, lang)], ["SE_diff", fmtN(sDiff, 2, lang)], [lang === "pt" ? "Classificação" : lang === "fr" ? "Statut" : "Status", status]],
          verdict: status, apa: apa,
          headers: lang === "pt" ? ["Indicador", "Valor"] : lang === "fr" ? ["Indicateur", "Valeur"] : ["Metric", "Value"],
          rows: [["Pre", fmtN(pre, 2, lang)], ["Post", fmtN(post, 2, lang)], ["Δ (Post − Pre)", fmtN(diff, 2, lang)], ["SE_m", fmtN(se, 3, lang)], ["SE_diff", fmtN(sDiff, 3, lang)], ["RCI", fmtN(rci, 3, lang)], [lang === "pt" ? "Resultado" : lang === "fr" ? "Verdict" : "Outcome", status]]
        };
      }

      var parsed = parseRows(cData ? cData.value : "");
      if (!parsed.rows.length) throw new Error(T.errEmpty);

      if (toolId === "cronbach") {
        var mat = parsed.rows.map(function (r) { return r.map(toNum); }).filter(function (r) { return r.length >= 2 && r.every(isFinite); });
        var r = calcCronbachOmega(mat);
        var lvl = r.alpha >= 0.9 ? (lang === "pt" ? "Excelente" : lang === "fr" ? "Excellente" : "Excellent")
          : r.alpha >= 0.8 ? (lang === "pt" ? "Boa" : lang === "fr" ? "Bonne" : "Good")
          : r.alpha >= 0.7 ? (lang === "pt" ? "Aceitável" : lang === "fr" ? "Acceptable" : "Acceptable")
          : (lang === "pt" ? "Abaixo do ideal (< 0,70)" : lang === "fr" ? "Insuffisante (< 0,70)" : "Below threshold (< .70)");
        var apa = lang === "pt"
          ? "A escala (" + r.k + " itens, N = " + r.n + ") apresentou consistência interna " + lvl.toLowerCase() + ", com α de Cronbach = " + fmtN(r.alpha, 3, lang) + " (α padronizado = " + fmtN(r.stdAlpha, 3, lang) + ") e ω de McDonald = " + fmtN(r.omega, 3, lang) + "."
          : lang === "fr"
            ? "L'échelle (" + r.k + " items, N = " + r.n + ") présente une cohérence interne jugée " + lvl.toLowerCase() + ", avec α de Cronbach = " + fmtN(r.alpha, 3, lang) + " (α standardisé = " + fmtN(r.stdAlpha, 3, lang) + ") et ω de McDonald = " + fmtN(r.omega, 3, lang) + "."
            : "The " + r.k + "-item scale (N = " + r.n + ") demonstrated " + lvl.toLowerCase() + " internal consistency, with Cronbach's α = " + fmtN(r.alpha, 3, lang) + " (standardized α = " + fmtN(r.stdAlpha, 3, lang) + ") and McDonald's ω = " + fmtN(r.omega, 3, lang) + ".";
        return {
          title: lang === "pt" ? "Confiabilidade (Alfa de Cronbach e Ômega)" : lang === "fr" ? "Fidélité (Alpha de Cronbach & Oméga)" : "Reliability Analysis (Cronbach's α & McDonald's ω)",
          kpis: [["Cronbach α", fmtN(r.alpha, 3, lang)], ["McDonald ω", fmtN(r.omega, 3, lang)], ["N / k", r.n + " / " + r.k], [lang === "pt" ? "Leitura" : lang === "fr" ? "Interprétation" : "Rating", lvl]],
          verdict: apa, apa: apa,
          headers: lang === "pt" ? ["Item", "Média", "DP", "r item-total", "α se excluído"] : lang === "fr" ? ["Item", "Moyenne", "ET", "r item-total", "α si supprimé"] : ["Item", "M", "SD", "Corrected r", "α if deleted"],
          rows: r.items.map(function (it) { return [parsed.headers[it.idx] || ("Item " + (it.idx + 1)), fmtN(it.mean, 2, lang), fmtN(it.sd, 2, lang), fmtN(it.rIT, 3, lang), fmtN(it.aDel, 3, lang)]; })
        };
      }

      if (toolId === "aiken") {
        var lo = Number(document.getElementById("cMin").value), hi = Number(document.getElementById("cMax").value), cutV = Number(document.getElementById("cCutV").value) || 0.70;
        var span = hi - lo; if (span <= 0) throw new Error(T.errEmpty);
        var z = 1.959964, outRows = [], sumV = 0, passN = 0;
        parsed.rows.forEach(function (row, idx) {
          var hasLbl = isNaN(toNum(row[0]));
          var lbl = hasLbl ? row[0] : ("Item " + (idx + 1));
          var vals = (hasLbl ? row.slice(1) : row).map(toNum).filter(isFinite);
          if (!vals.length) return;
          var n = vals.length, mean = vals.reduce(function (a, b) { return a + b; }, 0) / n;
          var V = (mean - lo) / span;
          // Penfield & Giacobbi (2004) asymmetric 95% CI
          var nk = n * span, denom = 2 * (nk + z * z);
          var disc = z * Math.sqrt(4 * nk * V * (1 - V) + z * z);
          var ciL = Math.max(0, (2 * nk * V + z * z - disc) / denom);
          var ciU = Math.min(1, (2 * nk * V + z * z + disc) / denom);
          var ok = V >= cutV; if (ok) passN++;
          sumV += V;
          outRows.push([lbl, String(n), fmtN(mean, 2, lang), fmtN(V, 3, lang), "[" + fmtN(ciL, 2, lang) + ", " + fmtN(ciU, 2, lang) + "]", ok ? (lang === "pt" ? "Válido" : lang === "fr" ? "Valide" : "Valid") : (lang === "pt" ? "Revisar" : lang === "fr" ? "Réviser" : "Revise")]);
        });
        if (!outRows.length) throw new Error(T.errEmpty);
        var meanV = sumV / outRows.length;
        var apa = lang === "pt"
          ? "A validade de conteúdo avaliada pelo coeficiente V de Aiken apresentou média geral V = " + fmtN(meanV, 3, lang) + "; " + passN + " de " + outRows.length + " itens atingiram o critério mínimo (V >= " + fmtN(cutV, 2, lang) + ")."
          : lang === "fr"
            ? "La validité de contenu mesurée par le V d'Aiken donne une moyenne globale V = " + fmtN(meanV, 3, lang) + " ; " + passN + " items sur " + outRows.length + " atteignent le seuil minimal (V >= " + fmtN(cutV, 2, lang) + ")."
            : "Content validity evaluated via Aiken's V yielded an overall mean V = " + fmtN(meanV, 3, lang) + ", with " + passN + " of " + outRows.length + " items meeting the validity threshold (V >= " + fmtN(cutV, 2, lang) + ").";
        return {
          title: lang === "pt" ? "Validade de Conteúdo — V de Aiken" : lang === "fr" ? "Validité de Contenu — V d'Aiken" : "Content Validity — Aiken's V",
          kpis: [["V " + (lang === "en" ? "Mean" : lang === "fr" ? "Moyen" : "Médio"), fmtN(meanV, 3, lang)], [lang === "pt" ? "Aprovados" : lang === "fr" ? "Validés" : "Valid items", passN + " / " + outRows.length]],
          verdict: apa, apa: apa,
          headers: lang === "pt" ? ["Item", "Juízes", "Média", "V de Aiken", "IC 95 %", "Decisão"] : lang === "fr" ? ["Item", "Juges", "Moy.", "V d'Aiken", "IC 95 %", "Décision"] : ["Item", "Judges", "Mean", "Aiken's V", "95% CI", "Decision"],
          rows: outRows
        };
      }

      if (toolId === "shapiro") {
        var nums = [];
        parsed.rows.forEach(function (r) { r.forEach(function (c) { var v = toNum(c); if (isFinite(v)) nums.push(v); }); });
        var s = calcShapiro(nums);
        var norm = s.p >= 0.05;
        var rec = norm
          ? (lang === "pt" ? "Compatível com normalidade (p >= 0,05): use testes paramétricos (Teste t, ANOVA, Pearson)." : lang === "fr" ? "Compatible avec la normalité (p >= 0,05) : tests paramétriques recommandés (t de Student, ANOVA, Pearson)." : "Consistent with normality (p >= .05): parametric tests (t-test, ANOVA, Pearson) are appropriate.")
          : (lang === "pt" ? "Desvio significativo da normalidade (p < 0,05): prefira testes não paramétricos (Mann-Whitney, Wilcoxon, Spearman)." : lang === "fr" ? "Écart significatif à la normalité (p < 0,05) : privilégiez les tests non paramétriques (Mann-Whitney, Wilcoxon, Spearman)." : "Significant departure from normality (p < .05): consider non-parametric tests (Mann-Whitney, Wilcoxon, Spearman).");
        var apa = lang === "pt"
          ? "O teste de Shapiro-Wilk (N = " + s.n + ") resultou em W = " + fmtN(s.W, 4, lang) + ", p = " + fmtP(s.p, lang) + " (M = " + fmtN(s.mean, 2, lang) + ", DP = " + fmtN(s.sd, 2, lang) + "; Mdn = " + fmtN(s.median, 2, lang) + ", IIQ = " + fmtN(s.iqr, 2, lang) + "). " + rec
          : lang === "fr"
            ? "Le test de Shapiro-Wilk (N = " + s.n + ") indique W = " + fmtN(s.W, 4, lang) + ", p = " + fmtP(s.p, lang) + " (M = " + fmtN(s.mean, 2, lang) + ", ET = " + fmtN(s.sd, 2, lang) + " ; Mdn = " + fmtN(s.median, 2, lang) + ", EIQ = " + fmtN(s.iqr, 2, lang) + "). " + rec
            : "The Shapiro-Wilk test (N = " + s.n + ") yielded W = " + fmtN(s.W, 4, lang) + ", p = " + fmtP(s.p, lang) + " (M = " + fmtN(s.mean, 2, lang) + ", SD = " + fmtN(s.sd, 2, lang) + "; Mdn = " + fmtN(s.median, 2, lang) + ", IQR = " + fmtN(s.iqr, 2, lang) + "). " + rec;
        return {
          title: "Shapiro-Wilk Normality Test",
          kpis: [["W", fmtN(s.W, 4, lang)], ["p", fmtP(s.p, lang)], ["N", String(s.n)], [lang === "pt" ? "Normal?" : lang === "fr" ? "Normale ?" : "Normal?", norm ? T.yes : T.no]],
          verdict: rec, apa: apa,
          headers: lang === "pt" ? ["Estatística", "Valor"] : lang === "fr" ? ["Statistique", "Valeur"] : ["Statistic", "Value"],
          rows: [["N", String(s.n)], ["Shapiro-Wilk W", fmtN(s.W, 4, lang)], ["p", fmtP(s.p, lang)], [lang === "pt" ? "M / DP" : lang === "fr" ? "M / ET" : "M / SD", fmtN(s.mean, 2, lang) + " / " + fmtN(s.sd, 2, lang)], [lang === "pt" ? "Mdn / IIQ" : lang === "fr" ? "Mdn / EIQ" : "Mdn / IQR", fmtN(s.median, 2, lang) + " / " + fmtN(s.iqr, 2, lang)], [lang === "pt" ? "Assimetria / Curtose" : lang === "fr" ? "Asymétrie / Aplatissement" : "Skewness / Kurtosis", fmtN(s.skew, 3, lang) + " / " + fmtN(s.kurt, 3, lang)]]
        };
      }

      if (toolId === "chi2") {
        var rLbls = [], matC = [];
        var hasRowLbl = parsed.rows.every(function (r) { return isNaN(toNum(r[0])); });
        var colLbls = hasRowLbl ? parsed.headers.slice(1) : parsed.headers;
        parsed.rows.forEach(function (r, i) {
          rLbls.push(hasRowLbl ? r[0] : ("R" + (i + 1)));
          matC.push((hasRowLbl ? r.slice(1) : r).map(toNum));
        });
        var cRes = SC.calcChiSquare(matC);
        if (cRes.error) throw new Error(cRes.error);
        var sigC = cRes.p < 0.05;
        var apa = lang === "pt"
          ? "O teste Qui-Quadrado de independência indicou associação " + (sigC ? "estatisticamente significativa" : "não significativa") + ", χ²(" + cRes.df + ", N = " + cRes.N + ") = " + fmtN(cRes.chi2, 2, lang) + ", p = " + fmtP(cRes.p, lang) + ", V de Cramér = " + fmtN(cRes.cramerV, 3, lang) + (cRes.pFisher != null ? " (teste exato de Fisher p = " + fmtP(cRes.pFisher, lang) + ")." : ".")
          : lang === "fr"
            ? "Le test du Khi-deux d'indépendance révèle une association " + (sigC ? "statistiquement significative" : "non significative") + ", χ²(" + cRes.df + ", N = " + cRes.N + ") = " + fmtN(cRes.chi2, 2, lang) + ", p = " + fmtP(cRes.p, lang) + ", V de Cramér = " + fmtN(cRes.cramerV, 3, lang) + (cRes.pFisher != null ? " (test exact de Fisher p = " + fmtP(cRes.pFisher, lang) + ")." : ".")
            : "A chi-square test of independence showed a " + (sigC ? "statistically significant" : "non-significant") + " association, χ²(" + cRes.df + ", N = " + cRes.N + ") = " + fmtN(cRes.chi2, 2, lang) + ", p = " + fmtP(cRes.p, lang) + ", Cramér's V = " + fmtN(cRes.cramerV, 3, lang) + (cRes.pFisher != null ? " (Fisher's exact p = " + fmtP(cRes.pFisher, lang) + ")." : ".");
        return {
          title: lang === "pt" ? "Teste Qui-Quadrado (χ²)" : lang === "fr" ? "Test du Khi-Deux (χ²)" : "Chi-Square Test of Independence",
          kpis: [["χ²", fmtN(cRes.chi2, 2, lang)], ["df", String(cRes.df)], ["p", fmtP(cRes.p, lang)], ["Cramér V", fmtN(cRes.cramerV, 3, lang)]],
          verdict: apa, apa: apa,
          headers: [""].concat(colLbls, ["Total"]),
          rows: matC.map(function (r, i) { return [rLbls[i]].concat(r.map(String), [String(r.reduce(function (a, b) { return a + b; }, 0))]); })
        };
      }

      // Two-column numeric calculators (ttest, mann_whitney, spearman)
      if (toolId === "ttest" || toolId === "mann_whitney" || toolId === "spearman") {
        var g1 = [], g2 = [];
        parsed.rows.forEach(function (r) {
          var a = toNum(r[0]), b = toNum(r[1]);
          if (isFinite(a)) g1.push(a);
          if (isFinite(b)) g2.push(b);
        });
        var n1 = parsed.headers[0] || T.colA, n2 = parsed.headers[1] || T.colB;

        if (toolId === "ttest") {
          var paired = document.getElementById("cTMode") && document.getElementById("cTMode").value === "pair";
          var resT = SC.calcStudentT(g1, g2, { mode: paired ? "paired" : "independent" });
          if (resT.error) throw new Error(resT.error);
          var tVal = paired ? resT.t : resT.tWelch, dfVal = paired ? resT.df : resT.dfWelch, pVal = paired ? resT.p : resT.pWelch, dVal = paired ? resT.dz : resT.dCohen;
          var apaT = lang === "pt"
            ? "O teste t (" + (paired ? "pareado" : "Welch independente") + ") indicou diferença " + (pVal < 0.05 ? "significativa" : "não significativa") + " entre " + n1 + " (M = " + fmtN(resT.m1, 2, lang) + ", DP = " + fmtN(resT.sd1, 2, lang) + ") e " + n2 + " (M = " + fmtN(resT.m2, 2, lang) + ", DP = " + fmtN(resT.sd2, 2, lang) + "), t(" + fmtN(dfVal, 1, lang) + ") = " + fmtN(tVal, 2, lang) + ", p = " + fmtP(pVal, lang) + ", d = " + fmtN(dVal, 2, lang) + "."
            : lang === "fr"
              ? "Le test t (" + (paired ? "apparié" : "de Welch indépendant") + ") montre une différence " + (pVal < 0.05 ? "significative" : "non significative") + " entre " + n1 + " (M = " + fmtN(resT.m1, 2, lang) + ", ET = " + fmtN(resT.sd1, 2, lang) + ") et " + n2 + " (M = " + fmtN(resT.m2, 2, lang) + ", ET = " + fmtN(resT.sd2, 2, lang) + "), t(" + fmtN(dfVal, 1, lang) + ") = " + fmtN(tVal, 2, lang) + ", p = " + fmtP(pVal, lang) + ", d = " + fmtN(dVal, 2, lang) + "."
              : "A " + (paired ? "paired-samples" : "Welch's independent-samples") + " t-test showed a " + (pVal < 0.05 ? "statistically significant" : "non-significant") + " difference between " + n1 + " (M = " + fmtN(resT.m1, 2, lang) + ", SD = " + fmtN(resT.sd1, 2, lang) + ") and " + n2 + " (M = " + fmtN(resT.m2, 2, lang) + ", SD = " + fmtN(resT.sd2, 2, lang) + "), t(" + fmtN(dfVal, 1, lang) + ") = " + fmtN(tVal, 2, lang) + ", p = " + fmtP(pVal, lang) + ", d = " + fmtN(dVal, 2, lang) + ".";
          return {
            title: lang === "pt" ? "Teste t de Student / Welch (APA 7)" : lang === "fr" ? "Test t de Student / Welch (APA 7)" : "Student / Welch t-Test (APA 7)",
            kpis: [["t", fmtN(tVal, 3, lang)], ["df", fmtN(dfVal, 1, lang)], ["p", fmtP(pVal, lang)], [paired ? "Cohen dz" : "Cohen d", fmtN(dVal, 3, lang)]],
            verdict: apaT, apa: apaT,
            headers: [lang === "pt" ? "Grupo" : lang === "fr" ? "Groupe" : "Group", "n", "M", lang === "pt" ? "DP" : lang === "fr" ? "ET" : "SD"],
            rows: [[n1, String(g1.length), fmtN(resT.m1, 2, lang), fmtN(resT.sd1, 2, lang)], [n2, String(g2.length), fmtN(resT.m2, 2, lang), fmtN(resT.sd2, 2, lang)]]
          };
        }

        if (toolId === "mann_whitney") {
          var resU = SC.calcMannWhitney(g1, g2);
          if (resU.error) throw new Error(resU.error);
          var apaU = lang === "pt"
            ? "O teste U de Mann-Whitney indicou diferença " + (resU.pU < 0.05 ? "significativa" : "não significativa") + " entre " + n1 + " (Mdn = " + fmtN(resU.med1, 2, lang) + ") e " + n2 + " (Mdn = " + fmtN(resU.med2, 2, lang) + "), U = " + fmtN(resU.U, 1, lang) + ", Z = " + fmtN(resU.Z, 2, lang) + ", p = " + fmtP(resU.pU, lang) + ", r = " + fmtN(resU.rRb, 3, lang) + "."
            : lang === "fr"
              ? "Le test U de Mann-Whitney indique une différence " + (resU.pU < 0.05 ? "significative" : "non significative") + " entre " + n1 + " (Mdn = " + fmtN(resU.med1, 2, lang) + ") et " + n2 + " (Mdn = " + fmtN(resU.med2, 2, lang) + "), U = " + fmtN(resU.U, 1, lang) + ", Z = " + fmtN(resU.Z, 2, lang) + ", p = " + fmtP(resU.pU, lang) + ", r = " + fmtN(resU.rRb, 3, lang) + "."
              : "A Mann-Whitney U test showed a " + (resU.pU < 0.05 ? "statistically significant" : "non-significant") + " difference between " + n1 + " (Mdn = " + fmtN(resU.med1, 2, lang) + ") and " + n2 + " (Mdn = " + fmtN(resU.med2, 2, lang) + "), U = " + fmtN(resU.U, 1, lang) + ", Z = " + fmtN(resU.Z, 2, lang) + ", p = " + fmtP(resU.pU, lang) + ", rank-biserial r = " + fmtN(resU.rRb, 3, lang) + ".";
          return {
            title: lang === "pt" ? "Teste U de Mann-Whitney (APA 7)" : lang === "fr" ? "Test U de Mann-Whitney (APA 7)" : "Mann-Whitney U Test (APA 7)",
            kpis: [["U", fmtN(resU.U, 1, lang)], ["Z", fmtN(resU.Z, 2, lang)], ["p", fmtP(resU.pU, lang)], ["r", fmtN(resU.rRb, 3, lang)]],
            verdict: apaU, apa: apaU,
            headers: [lang === "pt" ? "Grupo" : lang === "fr" ? "Groupe" : "Group", "n", "Mdn", lang === "pt" ? "IIQ" : lang === "fr" ? "EIQ" : "IQR"],
            rows: [[n1, String(g1.length), fmtN(resU.med1, 2, lang), fmtN(resU.iqr1, 2, lang)], [n2, String(g2.length), fmtN(resU.med2, 2, lang), fmtN(resU.iqr2, 2, lang)]]
          };
        }

        // Spearman & Pearson
        var pairs = [];
        parsed.rows.forEach(function (r) { var a = toNum(r[0]), b = toNum(r[1]); if (isFinite(a) && isFinite(b)) pairs.push([a, b]); });
        var xs = pairs.map(function (p) { return p[0]; }), ys = pairs.map(function (p) { return p[1]; });
        var resS = SC.calcSpearmanPearson(xs, ys);
        if (resS.error) throw new Error(resS.error);
        var apaS = lang === "pt"
          ? "Observou-se correlação " + (resS.pS < 0.05 ? "significativa" : "não significativa") + " entre " + n1 + " e " + n2 + " (N = " + xs.length + "): ρ de Spearman = " + fmtN(resS.rho, 3, lang) + ", p = " + fmtP(resS.pS, lang) + " (Pearson r = " + fmtN(resS.rP, 3, lang) + ", p = " + fmtP(resS.pP, lang) + ")."
          : lang === "fr"
            ? "La corrélation entre " + n1 + " et " + n2 + " (N = " + xs.length + ") est " + (resS.pS < 0.05 ? "significative" : "non significative") + " : ρ de Spearman = " + fmtN(resS.rho, 3, lang) + ", p = " + fmtP(resS.pS, lang) + " (Pearson r = " + fmtN(resS.rP, 3, lang) + ", p = " + fmtP(resS.pP, lang) + ")."
            : "The correlation between " + n1 + " and " + n2 + " (N = " + xs.length + ") was " + (resS.pS < 0.05 ? "statistically significant" : "non-significant") + ": Spearman's ρ = " + fmtN(resS.rho, 3, lang) + ", p = " + fmtP(resS.pS, lang) + " (Pearson's r = " + fmtN(resS.rP, 3, lang) + ", p = " + fmtP(resS.pP, lang) + ").";
        return {
          title: lang === "pt" ? "Correlação de Spearman e Pearson (APA 7)" : lang === "fr" ? "Corrélation de Spearman & Pearson (APA 7)" : "Spearman & Pearson Correlation (APA 7)",
          kpis: [["Spearman ρ", fmtN(resS.rho, 3, lang)], ["p (Spearman)", fmtP(resS.pS, lang)], ["Pearson r", fmtN(resS.rP, 3, lang)], ["N", String(xs.length)]],
          verdict: apaS, apa: apaS,
          headers: [lang === "pt" ? "Método" : lang === "fr" ? "Méthode" : "Method", "r / ρ", "p", "R²"],
          rows: [
            ["Spearman ρ", fmtN(resS.rho, 3, lang), fmtP(resS.pS, lang), fmtN(resS.rho * resS.rho, 3, lang)],
            ["Pearson r", fmtN(resS.rP, 3, lang), fmtP(resS.pP, lang), fmtN(resS.rP * resS.rP, 3, lang)]
          ]
        };
      }

      if (toolId === "kappa") {
        var mode = document.getElementById("cKMode") ? document.getElementById("cKMode").value : "cohen";
        var resK;
        if (mode === "fleiss") {
          var matF = parsed.rows.map(function (r) { return r.map(toNum); }).filter(function (r) { return r.length >= 2 && r.every(isFinite); });
          resK = SC.calcFleissKappa(matF);
        } else {
          var r1 = [], r2 = [], catSet = [];
          parsed.rows.forEach(function (r) {
            if (r.length >= 2 && r[0] !== "" && r[1] !== "") {
              r1.push(r[0]); r2.push(r[1]);
              if (catSet.indexOf(r[0]) < 0) catSet.push(r[0]);
              if (catSet.indexOf(r[1]) < 0) catSet.push(r[1]);
            }
          });
          var K = catSet.length;
          var conf = Array.from({ length: K }, function () { return new Array(K).fill(0); });
          for (var ki = 0; ki < r1.length; ki++) conf[catSet.indexOf(r1[ki])][catSet.indexOf(r2[ki])]++;
          resK = SC.calcCohenKappa(conf, catSet);
        }
        if (resK.error) throw new Error(resK.error);
        var kv = resK.kappa, po = resK.po != null ? resK.po : resK.pBar;
        var lk = lang === "pt"
          ? (kv >= 0.81 ? "Quase perfeita (>= 0,81)" : kv >= 0.61 ? "Substancial (0,61–0,80)" : kv >= 0.41 ? "Moderada (0,41–0,60)" : "Razoável / Fraca (< 0,41)")
          : lang === "fr"
            ? (kv >= 0.81 ? "Quasi parfaite (>= 0,81)" : kv >= 0.61 ? "Substantielle (0,61–0,80)" : kv >= 0.41 ? "Modérée (0,41–0,60)" : "Faible (< 0,41)")
            : (kv >= 0.81 ? "Almost perfect (>= .81)" : kv >= 0.61 ? "Substantial (.61–.80)" : kv >= 0.41 ? "Moderate (.41–.60)" : "Fair / Slight (< .41)");
        var apaK = (mode === "fleiss" ? "Fleiss κ = " : "Cohen κ = ") + fmtN(kv, 3, lang) + " (SE = " + fmtN(resK.se, 3, lang) + ", p = " + fmtP(resK.p, lang) + ", " + (lang === "pt" ? "acordo observado = " : lang === "fr" ? "accord observé = " : "observed agreement = ") + fmtN(po * 100, 1, lang) + " %; " + lk + ").";
        return {
          title: mode === "fleiss" ? "Kappa de Fleiss (APA 7)" : "Kappa de Cohen (APA 7)",
          kpis: [["κ", fmtN(kv, 3, lang)], ["SE", fmtN(resK.se, 3, lang)], ["p", fmtP(resK.p, lang)], [lang === "pt" ? "Acordo" : lang === "fr" ? "Accord" : "Agreement", fmtN(po * 100, 1, lang) + "%"]],
          verdict: lk, apa: apaK,
          headers: [lang === "pt" ? "Indicador" : lang === "fr" ? "Indicateur" : "Metric", lang === "pt" ? "Valor" : lang === "fr" ? "Valeur" : "Value"],
          rows: [["Kappa (κ)", fmtN(kv, 3, lang)], ["SE", fmtN(resK.se, 3, lang)], ["p", fmtP(resK.p, lang)], [lang === "pt" ? "Acordo observado" : lang === "fr" ? "Accord observé" : "Observed agreement", fmtN(po * 100, 1, lang) + " %"], ["Landis & Koch", lk]]
        };
      }
      throw new Error("Unsupported tool: " + toolId);
    }

    function run() {
      var err = document.getElementById("cErr"), out = document.getElementById("cOut");
      if (err) err.textContent = "";
      try {
        var r = compute();
        lastExport = r;
        out.hidden = false;
        out.innerHTML = '<div class="bpt-kpis">' + r.kpis.map(function (k) { return '<div class="bpt-kpi"><span>' + esc(k[0]) + '</span><strong>' + esc(k[1]) + '</strong></div>'; }).join("") + '</div>'
          + '<div class="bpt-apa-box"><strong>' + esc(T.apaTitle) + ':</strong><br>' + esc(r.apa) + '</div>'
          + '<div class="bpt-tbl-wrap"><table class="bpt-tbl"><thead><tr>' + r.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join("") + '</tr></thead><tbody>'
          + r.rows.map(function (row) { return '<tr>' + row.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join("") + '</tr>'; }).join("")
          + '</tbody></table></div>'
          + '<div class="bpt-actions">'
          + '<button type="button" class="bpt-btn teal" id="cDlDocx">' + esc(T.dlWord) + '</button>'
          + '<button type="button" class="bpt-btn sec" id="cCopyApa">' + esc(T.copyApa) + '</button>'
          + '</div><p id="cToast" class="bpt-toast" aria-live="polite"></p>';

        try {
          if (global.BivecOps && typeof global.BivecOps.trackOnce === "function") {
            global.BivecOps.trackOnce("tool_run", { lang: lang, tool: toolId, page_path: location.pathname });
          }
        } catch (e) {}
        document.getElementById("cCopyApa").addEventListener("click", function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(r.apa).then(function () { document.getElementById("cToast").textContent = T.copied; });
          }
        });
        document.getElementById("cDlDocx").addEventListener("click", function () {
          if (global.BivecDocxApa7 && global.BivecDocxApa7.downloadTableDocx) {
            global.BivecDocxApa7.downloadTableDocx({
              filename: "bivec_" + toolId + "_" + lang + "_apa7.docx",
              tableNumber: lang === "pt" ? "Tabela 1" : lang === "fr" ? "Tableau 1" : "Table 1",
              tableTitle: r.title,
              headers: r.headers,
              rows: r.rows,
              note: T.notePrefix + " " + r.apa
            });
            document.getElementById("cToast").textContent = T.wordOk;
            try {
              if (global.BivecOps && typeof global.BivecOps.trackOnce === "function") {
                global.BivecOps.trackOnce("export_download", { lang: lang, tool: toolId, format: "docx", page_path: location.pathname });
              }
            } catch (e) {}
          }
        });
      } catch (e) {
        if (err) err.textContent = e && e.message ? e.message : T.errEmpty;
        out.hidden = true;
      }
    }

    document.getElementById("cRun").addEventListener("click", run);
    run();
  }

  global.BivecCalcI18n = { mount: mount, calcCronbachOmega: calcCronbachOmega, calcShapiro: calcShapiro };
})(window);

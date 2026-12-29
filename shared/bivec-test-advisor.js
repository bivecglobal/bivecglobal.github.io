/**
 * BIVEC Open Lab — 1-Click Statistical Test Advisor (v29.4)
 * Deterministic assumption checker (Shapiro-Wilk normality + Brown-Forsythe
 * Levene variance equality + ordinal Likert check + Fisher expected-count rule)
 * running 100% locally in the browser at $0 server cost.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(root);
  } else {
    root.BivecTestAdvisor = factory(root);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  function cleanNums(arr) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const v = Number(arr[i]);
      if (Number.isFinite(v)) out.push(v);
    }
    return out;
  }

  function mean(a) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i];
    return a.length ? s / a.length : NaN;
  }

  function median(a) {
    if (!a.length) return NaN;
    const s = a.slice().sort((x, y) => x - y);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function logGamma(z) {
    const g = 7;
    const p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = p[0];
    for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function betacf(a, b, x) {
    let qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }

  function betaInc(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }

  function fPval(F, df1, df2) {
    if (!Number.isFinite(F) || F < 0 || df1 <= 0 || df2 <= 0) return 1;
    const x = df2 / (df2 + df1 * F);
    return Math.max(0, Math.min(1, betaInc(df2 / 2, df1 / 2, x)));
  }

  function normCdf(z) {
    // Abramowitz & Stegun 7.1.26
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + sign * y);
  }

  /**
   * Normality check using BivecStats.shapiroWilk when present (or BivecStudioStats),
   * falling back to D'Agostino-style Jarque-Bera approximation for standalone calls.
   */
  function normalityTest(vals) {
    const a = cleanNums(vals);
    const n = a.length;
    if (n < 3) return { ok: false, n, p: NaN, method: "insufficient" };
    const uniq = new Set(a).size;
    if (uniq < 2) return { ok: true, n, p: 0, normal: false, method: "constant" };

    const core = root && (root.BivecStats || root.BivecStudioStats);
    if (core && typeof core.shapiroWilk === "function" && n <= 5000) {
      try {
        const res = core.shapiroWilk(a);
        const p = Number(res && (res.p != null ? res.p : res.pValue));
        if (Number.isFinite(p)) {
          return { ok: true, n, W: res.W, p, normal: p >= 0.05, method: "Shapiro-Wilk" };
        }
      } catch (e) {}
    }

    // Fallback: skewness + excess kurtosis omnibus chi2(2)
    const m = mean(a);
    let m2 = 0, m3 = 0, m4 = 0;
    for (let i = 0; i < n; i++) {
      const d = a[i] - m;
      const d2 = d * d;
      m2 += d2; m3 += d2 * d; m4 += d2 * d2;
    }
    m2 /= n; m3 /= n; m4 /= n;
    if (m2 <= 0) return { ok: true, n, p: 0, normal: false, method: "constant" };
    const skew = m3 / Math.pow(m2, 1.5);
    const exKurt = m4 / (m2 * m2) - 3;
    const jb = (n / 6) * (skew * skew + (exKurt * exKurt) / 4);
    const p = Math.max(0, Math.min(1, Math.exp(-jb / 2)));
    return { ok: true, n, p, normal: p >= 0.05, method: "Jarque-Bera" };
  }

  /**
   * Brown-Forsythe Levene test for equality of variances across k >= 2 groups.
   */
  function brownForsytheLevene(groups) {
    const clean = (groups || []).map(cleanNums).filter(g => g.length >= 2);
    const k = clean.length;
    if (k < 2) return { ok: false, F: NaN, p: NaN };
    const zGroups = clean.map(g => {
      const med = median(g);
      return g.map(v => Math.abs(v - med));
    });
    const allZ = zGroups.flat();
    const N = allZ.length;
    if (N <= k) return { ok: false, F: NaN, p: NaN };
    const grand = mean(allZ);
    let ssBetween = 0, ssWithin = 0;
    zGroups.forEach(zg => {
      const gm = mean(zg);
      ssBetween += zg.length * (gm - grand) * (gm - grand);
      for (let i = 0; i < zg.length; i++) ssWithin += (zg[i] - gm) * (zg[i] - gm);
    });
    if (ssWithin <= 1e-15) return { ok: true, F: 0, p: 1, equalVar: true };
    const df1 = k - 1;
    const df2 = N - k;
    const F = (ssBetween / df1) / (ssWithin / df2);
    const p = fPval(F, df1, df2);
    return { ok: true, F, df1, df2, p, equalVar: p >= 0.05 };
  }

  function looksOrdinalLikert(groups) {
    const all = (groups || []).flat().filter(Number.isFinite);
    if (all.length < 6) return false;
    const allInt = all.every(v => Math.abs(v - Math.round(v)) < 1e-9);
    if (!allInt) return false;
    const uniq = new Set(all);
    const min = Math.min(...all), max = Math.max(...all);
    return uniq.size <= 5 && min >= 0 && max <= 7;
  }

  function fmtP(p, sep) {
    if (!Number.isFinite(p)) return "--";
    if (p < 0.001) return "< 0" + sep + "001";
    return p.toFixed(3).replace(".", sep);
  }

  const I18N = {
    es: {
      badge: "Recomendador automático",
      param: "Paramétrica",
      nonparam: "No paramétrica",
      openCalc: "Abrir calculadora dedicada →",
      reasonNormalOk: (p) => `Tus datos cumplen normalidad (Shapiro-Wilk p = ${p})`,
      reasonNonNormal: (p) => `No cumplen normalidad (Shapiro-Wilk p = ${p})`,
      reasonOrdinal: "Escala ordinal discreta (tipo Likert de pocas categorías)",
      reasonSmallN: (n) => `Muestra pequeña por grupo (n = ${n})`,
      reasonUnequalVar: (p) => `varianzas desiguales (Levene p = ${p}, usar corrección de Welch)`,
      reasonEqualVar: (p) => `varianzas homogéneas (Levene p = ${p})`,
      fisherReason: (minE) => `Hay celdas con frecuencia esperada menor a 5 (mín. = ${minE})`,
      chi2Reason: (minE) => `Todas las frecuencias esperadas son ≥ 5 (mín. = ${minE})`
    },
    en: {
      badge: "Automatic test advisor",
      param: "Parametric",
      nonparam: "Non-parametric",
      openCalc: "Open dedicated calculator →",
      reasonNormalOk: (p) => `Data pass normality (Shapiro-Wilk p = ${p})`,
      reasonNonNormal: (p) => `Deviates from normality (Shapiro-Wilk p = ${p})`,
      reasonOrdinal: "Discrete ordinal scale (few Likert levels)",
      reasonSmallN: (n) => `Small group size (n = ${n})`,
      reasonUnequalVar: (p) => `unequal variances (Levene p = ${p}, use Welch correction)`,
      reasonEqualVar: (p) => `homogeneous variances (Levene p = ${p})`,
      fisherReason: (minE) => `Expected cell count below 5 (min = ${minE})`,
      chi2Reason: (minE) => `All expected cell counts ≥ 5 (min = ${minE})`
    },
    pt: {
      badge: "Recomendador automático",
      param: "Paramétrico",
      nonparam: "Não paramétrico",
      openCalc: "Abrir calculadora dedicada →",
      reasonNormalOk: (p) => `Os dados cumprem normalidade (Shapiro-Wilk p = ${p})`,
      reasonNonNormal: (p) => `Sem normalidade (Shapiro-Wilk p = ${p})`,
      reasonOrdinal: "Escala ordinal discreta (tipo Likert)",
      reasonSmallN: (n) => `Amostra pequena por grupo (n = ${n})`,
      reasonUnequalVar: (p) => `variâncias desiguais (Levene p = ${p}, usar Welch)`,
      reasonEqualVar: (p) => `variâncias homogêneas (Levene p = ${p})`,
      fisherReason: (minE) => `Frequência esperada menor que 5 (mín. = ${minE})`,
      chi2Reason: (minE) => `Todas as frequências esperadas ≥ 5 (mín. = ${minE})`
    },
    fr: {
      badge: "Conseiller statistique automatique",
      param: "Paramétrique",
      nonparam: "Non paramétrique",
      openCalc: "Ouvrir la calculatrice dédiée →",
      reasonNormalOk: (p) => `Normalité respectée (Shapiro-Wilk p = ${p})`,
      reasonNonNormal: (p) => `Écart à la normalité (Shapiro-Wilk p = ${p})`,
      reasonOrdinal: "Échelle ordinale discrète (Likert)",
      reasonSmallN: (n) => `Petit effectif par groupe (n = ${n})`,
      reasonUnequalVar: (p) => `variances inégales (Levene p = ${p}, correction Welch)`,
      reasonEqualVar: (p) => `variances homogènes (Levene p = ${p})`,
      fisherReason: (minE) => `Effectif attendu < 5 (min = ${minE})`,
      chi2Reason: (minE) => `Tous les effectifs attendus ≥ 5 (min = ${minE})`
    }
  };

  const NOMBRES = {"en": {"Correlación r de Pearson": "Pearson's correlation (r)", "Correlación Rho de Spearman": "Spearman's rho", "t de Student (Welch)": "Welch's t test", "t de Student independiente": "Independent-samples t test", "U de Mann-Whitney": "Mann-Whitney U test", "t de Student relacionada (pareada)": "Paired-samples t test", "Prueba de rangos de Wilcoxon": "Wilcoxon signed-rank test", "ANOVA de Welch (post-hoc Games-Howell)": "Welch's ANOVA (Games-Howell post hoc)", "ANOVA de un factor (post-hoc Tukey)": "One-way ANOVA (Tukey post hoc)", "Prueba H de Kruskal-Wallis (post-hoc Dunn)": "Kruskal-Wallis H test (Dunn post hoc)", "Prueba exacta de Fisher (2×2)": "Fisher's exact test (2×2)", "Chi-cuadrado de Pearson (χ²)": "Pearson's chi-square (χ²)"}, "pt": {"Correlación r de Pearson": "Correlação r de Pearson", "Correlación Rho de Spearman": "Correlação Rho de Spearman", "t de Student (Welch)": "t de Student (Welch)", "t de Student independiente": "t de Student independente", "U de Mann-Whitney": "U de Mann-Whitney", "t de Student relacionada (pareada)": "t de Student pareado", "Prueba de rangos de Wilcoxon": "Teste de postos de Wilcoxon", "ANOVA de Welch (post-hoc Games-Howell)": "ANOVA de Welch (post-hoc Games-Howell)", "ANOVA de un factor (post-hoc Tukey)": "ANOVA de um fator (post-hoc Tukey)", "Prueba H de Kruskal-Wallis (post-hoc Dunn)": "Teste H de Kruskal-Wallis (post-hoc Dunn)", "Prueba exacta de Fisher (2×2)": "Teste exato de Fisher (2×2)", "Chi-cuadrado de Pearson (χ²)": "Qui-quadrado de Pearson (χ²)"}, "fr": {"Correlación r de Pearson": "Corrélation r de Pearson", "Correlación Rho de Spearman": "Corrélation rho de Spearman", "t de Student (Welch)": "t de Student (Welch)", "t de Student independiente": "t de Student indépendant", "U de Mann-Whitney": "U de Mann-Whitney", "t de Student relacionada (pareada)": "t de Student apparié", "Prueba de rangos de Wilcoxon": "Test des rangs signés de Wilcoxon", "ANOVA de Welch (post-hoc Games-Howell)": "ANOVA de Welch (post-hoc Games-Howell)", "ANOVA de un factor (post-hoc Tukey)": "ANOVA à un facteur (post-hoc de Tukey)", "Prueba H de Kruskal-Wallis (post-hoc Dunn)": "Test H de Kruskal-Wallis (post-hoc de Dunn)", "Prueba exacta de Fisher (2×2)": "Test exact de Fisher (2×2)", "Chi-cuadrado de Pearson (χ²)": "Khi-deux de Pearson (χ²)"}};
  const RUTAS = {"en": {"/herramientas/correlacion-spearman-apa7/": "/en/tools/spearman-pearson-correlation-apa7/", "/herramientas/t-de-student-apa7/": "/en/tools/student-t-test-apa7/", "/herramientas/u-de-mann-whitney-apa7/": "/en/tools/mann-whitney-u-apa7/", "/herramientas/prueba-wilcoxon-apa7/": "/en/tools/wilcoxon-signed-rank-apa7/", "/herramientas/anova-un-factor-apa7/": "/en/tools/one-way-anova-tukey-apa7/", "/herramientas/kruskal-wallis-apa7/": "/en/tools/kruskal-wallis-dunn-apa7/", "/herramientas/chi-cuadrado-apa7/": "/en/tools/chi-square-apa7-calculator/"}, "pt": {"/herramientas/correlacion-spearman-apa7/": "/pt/ferramentas/correlacao-spearman-pearson-apa7/", "/herramientas/t-de-student-apa7/": "/pt/ferramentas/teste-t-student-apa7/", "/herramientas/u-de-mann-whitney-apa7/": "/pt/ferramentas/u-mann-whitney-apa7/", "/herramientas/prueba-wilcoxon-apa7/": "/pt/ferramentas/teste-wilcoxon-apa7/", "/herramientas/anova-un-factor-apa7/": "/pt/ferramentas/anova-um-fator-tukey-apa7/", "/herramientas/kruskal-wallis-apa7/": "/pt/ferramentas/kruskal-wallis-dunn-apa7/", "/herramientas/chi-cuadrado-apa7/": "/pt/ferramentas/qui-quadrado-apa7/"}, "fr": {"/herramientas/correlacion-spearman-apa7/": "/fr/outils/correlation-spearman-pearson-apa7/", "/herramientas/t-de-student-apa7/": "/fr/outils/test-t-student-apa7/", "/herramientas/u-de-mann-whitney-apa7/": "/fr/outils/test-u-mann-whitney-apa7/", "/herramientas/prueba-wilcoxon-apa7/": "/fr/outils/test-wilcoxon-apa7/", "/herramientas/anova-un-factor-apa7/": "/fr/outils/anova-un-facteur-tukey-apa7/", "/herramientas/kruskal-wallis-apa7/": "/fr/outils/kruskal-wallis-dunn-apa7/", "/herramientas/chi-cuadrado-apa7/": "/fr/outils/test-khi-deux-apa7/"}};
  const UNE = { en: ["and", "in the Pre-Post differences"], pt: ["e", "nas diferenças Pré-Pós"], fr: ["et", "sur les différences avant-après"] };

  // Nombre de la prueba, enlace y conectores en el idioma de la página
  function recommend(spec) {
    const r = recommendBase(spec), lang = String((spec || {}).lang || "es").slice(0, 2).toLowerCase();
    if (!r || !NOMBRES[lang]) return r;
    r.recommendedTest = NOMBRES[lang][r.recommendedTest] || r.recommendedTest;
    r.url = RUTAS[lang][r.url] || r.url;
    r.rationale = r.rationale.replace(") y ", ") " + UNE[lang][0] + " ").replace("en las diferencias Pre-Post", UNE[lang][1]);
    return r;
  }

  function recommendBase(spec) {
    const s = spec || {};
    const lang = String(s.lang || "es").slice(0, 2).toLowerCase();
    const L = I18N[lang] || I18N.es;
    const sep = lang === "en" ? "." : ",";
    const mode = s.mode;

    if (mode === "corr") {
      const x = cleanNums(s.x), y = cleanNums(s.y);
      if (x.length < 4 || y.length < 4) return null;
      const nx = normalityTest(x), ny = normalityTest(y);
      const minP = Math.min(nx.p, ny.p);
      const ordinal = looksOrdinalLikert([x, y]);
      const useParam = nx.normal && ny.normal && !ordinal && x.length >= 10;
      return {
        mode,
        family: useParam ? "parametric" : "nonparametric",
        familyLabel: useParam ? L.param : L.nonparam,
        recommendedTest: useParam ? "Correlación r de Pearson" : "Correlación Rho de Spearman",
        recommendedKey: useParam ? "pearson" : "spearman",
        url: "/herramientas/correlacion-spearman-apa7/",
        normalityMinP: minP,
        ordinal,
        rationale: useParam
          ? `${L.reasonNormalOk(fmtP(minP, sep))} (n = ${x.length}).`
          : `${ordinal ? L.reasonOrdinal : (x.length < 10 ? L.reasonSmallN(x.length) : L.reasonNonNormal(fmtP(minP, sep)))}.`
      };
    }

    if (mode === "ind2") {
      const gs = (s.groups || []).map(cleanNums).filter(g => g.length >= 3);
      if (gs.length < 2) return null;
      const n1 = normalityTest(gs[0]), n2 = normalityTest(gs[1]);
      const minP = Math.min(n1.p, n2.p);
      const minN = Math.min(gs[0].length, gs[1].length);
      const lev = brownForsytheLevene([gs[0], gs[1]]);
      const ordinal = looksOrdinalLikert(gs);
      const useParam = n1.normal && n2.normal && !ordinal && minN >= 8;
      return {
        mode,
        family: useParam ? "parametric" : "nonparametric",
        familyLabel: useParam ? L.param : L.nonparam,
        recommendedTest: useParam
          ? (lev.ok && !lev.equalVar ? "t de Student (Welch)" : "t de Student independiente")
          : "U de Mann-Whitney",
        recommendedKey: useParam ? "t_ind" : "mann_whitney",
        url: useParam ? "/herramientas/t-de-student-apa7/" : "/herramientas/u-de-mann-whitney-apa7/",
        normalityMinP: minP,
        leveneP: lev.p,
        ordinal,
        rationale: useParam
          ? `${L.reasonNormalOk(fmtP(minP, sep))} y ${lev.ok && !lev.equalVar ? L.reasonUnequalVar(fmtP(lev.p, sep)) : L.reasonEqualVar(fmtP(lev.p, sep))}.`
          : `${ordinal ? L.reasonOrdinal : (minN < 8 ? L.reasonSmallN(minN) : L.reasonNonNormal(fmtP(minP, sep)))}.`
      };
    }

    if (mode === "pair") {
      const x = cleanNums(s.x), y = cleanNums(s.y);
      const n = Math.min(x.length, y.length);
      if (n < 4) return null;
      const diffs = [];
      for (let i = 0; i < n; i++) diffs.push(y[i] - x[i]);
      const nd = normalityTest(diffs);
      const ordinal = looksOrdinalLikert([x, y]);
      const useParam = nd.normal && !ordinal && n >= 8;
      return {
        mode,
        family: useParam ? "parametric" : "nonparametric",
        familyLabel: useParam ? L.param : L.nonparam,
        recommendedTest: useParam ? "t de Student relacionada (pareada)" : "Prueba de rangos de Wilcoxon",
        recommendedKey: useParam ? "t_pair" : "wilcoxon",
        url: useParam ? "/herramientas/t-de-student-apa7/" : "/herramientas/prueba-wilcoxon-apa7/",
        normalityMinP: nd.p,
        ordinal,
        rationale: useParam
          ? `${L.reasonNormalOk(fmtP(nd.p, sep))} en las diferencias Pre-Post (n = ${n}).`
          : `${ordinal ? L.reasonOrdinal : (n < 8 ? L.reasonSmallN(n) : L.reasonNonNormal(fmtP(nd.p, sep)))} en las diferencias Pre-Post.`
      };
    }

    if (mode === "kw") {
      const gs = (s.groups || []).map(cleanNums).filter(g => g.length >= 3);
      if (gs.length < 3) return null;
      const norms = gs.map(normalityTest);
      const minP = Math.min(...norms.map(x => x.p));
      const minN = Math.min(...gs.map(g => g.length));
      const allNormal = norms.every(x => x.normal);
      const lev = brownForsytheLevene(gs);
      const ordinal = looksOrdinalLikert(gs);
      const useParam = allNormal && !ordinal && minN >= 6;
      return {
        mode,
        family: useParam ? "parametric" : "nonparametric",
        familyLabel: useParam ? L.param : L.nonparam,
        recommendedTest: useParam
          ? (lev.ok && !lev.equalVar ? "ANOVA de Welch (post-hoc Games-Howell)" : "ANOVA de un factor (post-hoc Tukey)")
          : "Prueba H de Kruskal-Wallis (post-hoc Dunn)",
        recommendedKey: useParam ? "anova" : "kruskal",
        url: useParam ? "/herramientas/anova-un-factor-apa7/" : "/herramientas/kruskal-wallis-apa7/",
        normalityMinP: minP,
        leveneP: lev.p,
        ordinal,
        rationale: useParam
          ? `${L.reasonNormalOk(fmtP(minP, sep))} y ${lev.ok && !lev.equalVar ? L.reasonUnequalVar(fmtP(lev.p, sep)) : L.reasonEqualVar(fmtP(lev.p, sep))}.`
          : `${ordinal ? L.reasonOrdinal : (minN < 6 ? L.reasonSmallN(minN) : L.reasonNonNormal(fmtP(minP, sep)))}.`
      };
    }

    if (mode === "chi2") {
      const mat = s.matrix || [];
      if (mat.length < 2 || !Array.isArray(mat[0]) || mat[0].length < 2) return null;
      const rSums = mat.map(r => r.reduce((a, b) => a + (Number(b) || 0), 0));
      const cSums = mat[0].map((_, j) => mat.reduce((a, r) => a + (Number(r[j]) || 0), 0));
      const grand = rSums.reduce((a, b) => a + b, 0);
      if (grand <= 0) return null;
      let minExp = Infinity;
      let lowCells = 0;
      for (let i = 0; i < mat.length; i++) {
        for (let j = 0; j < mat[0].length; j++) {
          const e = (rSums[i] * cSums[j]) / grand;
          if (e < minExp) minExp = e;
          if (e < 5) lowCells++;
        }
      }
      const is2x2 = mat.length === 2 && mat[0].length === 2;
      const useFisher = is2x2 && (minExp < 5 || grand < 40);
      const minEStr = minExp.toFixed(1).replace(".", sep);
      return {
        mode,
        family: "nonparametric",
        familyLabel: L.nonparam,
        recommendedTest: useFisher ? "Prueba exacta de Fisher (2×2)" : "Chi-cuadrado de Pearson (χ²)",
        recommendedKey: useFisher ? "fisher" : "chi2",
        url: "/herramientas/chi-cuadrado-apa7/",
        minExpected: minExp,
        lowExpectedCells: lowCells,
        rationale: useFisher ? `${L.fisherReason(minEStr)}.` : `${L.chi2Reason(minEStr)}.`
      };
    }

    return null;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderPillHtml(rec, lang, opts) {
    if (!rec) return "";
    const L = I18N[String(lang || "es").slice(0, 2).toLowerCase()] || I18N.es;
    const o = opts || {};
    const iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;color:#0F766E;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>';
    const linkHtml = (o.showLink !== false && rec.url)
      ? ` <a href="${escHtml(rec.url)}" style="color:#142B47;font-weight:600;text-decoration:underline;white-space:nowrap;">${escHtml(L.openCalc)}</a>`
      : "";
    return `<div class="bvc-advisor-pill" role="status" style="margin:10px 0 0;padding:8px 11px;border-radius:9px;border:1px solid #E2E8F0;border-left:3px solid #0F766E;background:#F8FAFC;color:#334155;font-size:.79rem;line-height:1.45;display:flex;align-items:flex-start;gap:8px;">
      ${iconSvg}
      <div style="min-width:0;">
        <strong style="color:#0F172A;">${escHtml(rec.recommendedTest)}</strong> <span style="color:#64748B;">(${escHtml(rec.familyLabel)})</span> — ${escHtml(rec.rationale)}${linkHtml}
      </div>
    </div>`;
  }

  return {
    version: "29.4",
    normalityTest,
    brownForsytheLevene,
    recommend,
    renderPillHtml
  };
});

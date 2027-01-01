/* BIVEC Studio v21 — Dual Reproducible Script Generator (R + Python) & 5-Language Methods/Citation Engine */
(function (global) {
  "use strict";

  function decFmt(v, d, sep) {
    if (!Number.isFinite(v)) return "NA";
    const s = v.toFixed(d == null ? 2 : d);
    return sep === "," ? s.replace(".", ",") : s;
  }

  function pFmt(p, sep) {
    if (!Number.isFinite(p)) return "NA";
    if (p < 0.001) return "< 0" + (sep || ".") + "001";
    const s = p.toFixed(3);
    return sep === "," ? s.replace(".", ",") : s;
  }

  function pExpr(p, sep) {
    const s = pFmt(p, sep);
    return s.startsWith("<") ? `p ${s}` : `p = ${s}`;
  }

  const CTRL_BIDI_RE = /[\x00-\x1f\x7f\u2028\u2029\u202A-\u202E\u2066-\u2069]/g;
  function escR(s) { return String(s || "").replace(CTRL_BIDI_RE, " ").replace(/\\/g, "\\\\").replace(/"/g, '\\"'); }
  function btR(s) {
    const clean = String(s || "").replace(CTRL_BIDI_RE, "").replace(/[`\\]/g, "");
    return /^[A-Za-z.][A-Za-z0-9._]*$/.test(clean) ? clean : "`" + clean + "`";
  }

  // =========================================================================
  // 1. REPRODUCIBLE R SCRIPT GENERATOR
  // =========================================================================
  function generateRScript(moduleId, state, result) {
    const fn = escR((state.dataset && state.dataset.meta && state.dataset.meta.fileName) || "dataset.csv");
    const isSav = fn.toLowerCase().endsWith(".sav") || fn.toLowerCase().endsWith(".zsav");
    const isXlsx = fn.toLowerCase().endsWith(".xlsx");
    const readLine = isSav
      ? `library(haven)\ndf <- read_sav("${fn}") |> mutate(across(where(is.labelled), as_factor))`
      : (isXlsx
        ? `library(readxl)\ndf <- read_excel("${fn}")`
        : `df <- read.csv("${fn}", stringsAsFactors = FALSE, check.names = FALSE)`);

    const hdr = [
      "# ======================================================================",
      "# BIVEC Studio v24.0 — Reproducible R Script",
      "# Generated 100% locally in browser · https://somosbivec.com/",
      "# ======================================================================",
      "library(dplyr)",
      readLine,
      ""
    ].join("\n");

    if (moduleId === "table1") {
      const grp = state.opts.groupCol ? `"${escR(state.opts.groupCol)}"` : "NULL";
      const vars = (state.opts.vars || []).map(v => `"${escR(v)}"`).join(", ");
      return hdr + [
        "library(gtsummary)",
        "library(tableone)",
        `vars <- c(${vars})`,
        `# 1) Publication Table 1 (gtsummary)`,
        `tbl <- df |> select(all_of(c(${state.opts.groupCol ? grp + ", " : ""}vars))) |>`,
        `  tbl_summary(by = ${grp}, missing = "ifany") |>`,
        (state.opts.groupCol ? `  add_p() |> add_overall() |> add_difference()` : `  bold_labels()`),
        "print(tbl)",
        "",
        "# 2) Standardized Mean Differences (tableone · Yang & Dalton 2012)",
        state.opts.groupCol
          ? `t1 <- CreateTableOne(vars = vars, strata = ${grp}, data = df, test = TRUE)\nprint(t1, smd = TRUE, nonnormal = vars)`
          : `t1 <- CreateTableOne(vars = vars, data = df)\nprint(t1)`
      ].join("\n");
    }

    if (moduleId === "bioplot") {
      const g = btR(state.opts.groupCol), y = btR(state.opts.valueCol);
      const gStr = escR(state.opts.groupCol), yStr = escR(state.opts.valueCol);
      const rep = state.opts.replicateCol ? btR(state.opts.replicateCol) : "";
      return hdr + [
        "library(ggplot2)",
        `# Omnibus test (${result.nonParam ? "Non-parametric" : "Parametric"})`,
        result.nonParam
          ? `kruskal.test(${y} ~ ${g}, data = df)`
          : `oneway.test(${y} ~ ${g}, data = df, var.equal = FALSE)`,
        "",
        "# Publication-ready figure (ggplot2)",
        `p <- ggplot(df, aes(x = factor(${g}), y = ${y}, fill = factor(${g}))) +`,
        (state.opts.plotStyle === "violin" ? `  geom_violin(alpha = 0.25, trim = FALSE) +\n  geom_boxplot(width = 0.18, outlier.shape = NA) +` : `  geom_boxplot(alpha = 0.25, outlier.shape = NA) +`),
        (rep ? `  geom_jitter(aes(color = factor(${rep})), width = 0.15, alpha = 0.55) +` : `  geom_jitter(width = 0.15, alpha = 0.6) +`),
        `  theme_classic(base_size = 11) + labs(x = "${gStr}", y = "${yStr}")`,
        `ggsave("bivec_bioplot_600dpi.tiff", p, width = 183, height = 118, units = "mm", dpi = 600, compression = "lzw")`
      ].join("\n");
    }

    if (moduleId === "roc") {
      const out = escR(state.opts.outcomeCol);
      const mk = (state.opts.markers || []).map(escR);
      const lines = [
        "library(pROC)",
        `# Sun & Xu (2014) exact DeLong test (${result.paired ? "paired" : "unpaired"})`
      ];
      mk.forEach((m, i) => {
        lines.push(`roc_${i + 1} <- roc(df[["${out}"]], df[["${m}"]], ci = TRUE, quiet = TRUE)`);
        lines.push(`print(roc_${i + 1}); print(coords(roc_${i + 1}, "best", best.method = "youden"))`);
      });
      if (mk.length >= 2) {
        lines.push(`roc.test(roc_1, roc_2, method = "delong", paired = ${result.paired ? "TRUE" : "FALSE"})`);
      }
      return hdr + lines.join("\n");
    }

    if (moduleId === "km") {
      const t = btR(state.opts.timeCol), e = btR(state.opts.eventCol), g = state.opts.groupCol ? btR(state.opts.groupCol) : "1";
      const ct = escR(state.opts.confType || "log-log");
      return hdr + [
        "library(survival)",
        `fit <- survfit(Surv(${t}, ${e}) ~ ${g}, data = df, conf.type = "${ct}")`,
        "print(fit)",
        state.opts.groupCol ? `survdiff(Surv(${t}, ${e}) ~ ${g}, data = df, rho = 0)  # Mantel-Haenszel Log-Rank` : "",
        state.opts.groupCol ? `survdiff(Surv(${t}, ${e}) ~ ${g}, data = df, rho = 1)  # Peto-Peto / Breslow` : ""
      ].filter(Boolean).join("\n");
    }

    if (moduleId === "bland_altman") {
      const a = escR(state.opts.methodA), b = escR(state.opts.methodB);
      return hdr + [
        `a <- df[["${a}"]]; b <- df[["${b}"]]`,
        "ok <- is.finite(a) & is.finite(b); a <- a[ok]; b <- b[ok]",
        "avg <- (a + b) / 2; diff <- a - b",
        "bias <- mean(diff); sd_d <- sd(diff); n <- length(diff)",
        "loa_lo <- bias - 1.959964 * sd_d; loa_hi <- bias + 1.959964 * sd_d",
        "cat(sprintf('Bias = %.3f, SD = %.3f, LoA = [%.3f, %.3f]\\n', bias, sd_d, loa_lo, loa_hi))",
        "shapiro.test(diff)",
        "summary(lm(diff ~ avg))  # Proportional bias check"
      ].join("\n");
    }

    if (moduleId === "iramuteq") {
      const k = (result && result.classes && result.classes.length) || 4;
      const tCol = escR(state.opts.textCol || "");
      const loadBlock = (!state.corpusText && tCol)
        ? (isXlsx
            ? `library(readxl)\ndf <- read_excel("${fn}")\nraw_txt <- na.omit(as.character(df[["${tCol}"]]))`
            : `df <- read.csv("${fn}", stringsAsFactors = FALSE, check.names = FALSE)\nraw_txt <- na.omit(as.character(df[["${tCol}"]]))`)
        : `raw_txt <- readLines("${fn}", encoding = "UTF-8")`;
      return [
        "# ======================================================================",
        "# BIVEC Studio v24.0 — Reproducible R Reinert / IRaMuTeQ Script (rainette)",
        "# ======================================================================",
        "library(quanteda)",
        "library(rainette)",
        loadBlock,
        "corp <- corpus(raw_txt)",
        `segs <- split_segments(corp, segment_size = ${state.opts.segSize || 40})`,
        `toks <- tokens(segs, remove_punct = TRUE, remove_numbers = TRUE) |> tokens_tolower() |> tokens_remove(stopwords("${state.lang || "es"}"))`,
        "dtm <- dfm(toks) |> dfm_trim(min_termfreq = 3)",
        `res <- rainette(dtm, k = ${k}, min_segment_size = 10)`,
        "rainette_plot(res, dtm, k = " + k + ")"
      ].join("\n");
    }
    return hdr;
  }

  // =========================================================================
  // 2. REPRODUCIBLE PYTHON SCRIPT GENERATOR
  // =========================================================================
  function generatePythonScript(moduleId, state, result) {
    const fn = escR((state.dataset && state.dataset.meta && state.dataset.meta.fileName) || "dataset.csv");
    const isSav = fn.toLowerCase().endsWith(".sav") || fn.toLowerCase().endsWith(".zsav");
    const isXlsx = fn.toLowerCase().endsWith(".xlsx");
    const readLine = isSav
      ? `import pyreadstat\ndf, meta = pyreadstat.read_sav("${fn}", apply_value_formats=True)`
      : (isXlsx
        ? `df = pd.read_excel("${fn}")`
        : `df = pd.read_csv("${fn}")`);

    const hdr = [
      "# ======================================================================",
      "# BIVEC Studio v24.0 — Reproducible Python Script (SciPy / statsmodels)",
      "# Generated 100% locally in browser · https://somosbivec.com/",
      "# ======================================================================",
      "import numpy as np",
      "import pandas as pd",
      "from scipy import stats",
      readLine,
      ""
    ].join("\n");

    if (moduleId === "table1") {
      const grp = state.opts.groupCol ? `"${escR(state.opts.groupCol)}"` : "None";
      const vars = (state.opts.vars || []).map(v => `"${escR(v)}"`).join(", ");
      return hdr + [
        `group_col = ${grp}`,
        `variables = [${vars}]`,
        "for v in variables:",
        "    if pd.api.types.is_numeric_dtype(df[v]):",
        "        s = df[v].dropna()",
        "        w, p_sw = stats.shapiro(s) if 3 <= len(s) <= 5000 else (np.nan, np.nan)",
        "        print(f'{v}: mean={s.mean():.2f}, sd={s.std():.2f}, median={s.median():.2f}, Shapiro p={p_sw:.4f}')",
        "    else:",
        "        print(df[v].value_counts(dropna=False))"
      ].join("\n");
    }

    if (moduleId === "bioplot") {
      const g = escR(state.opts.groupCol), y = escR(state.opts.valueCol);
      return hdr + [
        "import matplotlib.pyplot as plt",
        `groups = [sub["${y}"].dropna().values for _, sub in df.groupby("${g}")]`,
        result.nonParam
          ? "stat, pval = stats.kruskal(*groups)\nprint(f'Kruskal-Wallis H={stat:.3f}, p={pval:.4g}')"
          : "stat, pval = stats.f_oneway(*groups)\nprint(f'One-way ANOVA F={stat:.3f}, p={pval:.4g}')",
        `df.boxplot(column="${y}", by="${g}")`,
        'plt.savefig("bivec_bioplot_600dpi.tiff", dpi=600, bbox_inches="tight")'
      ].join("\n");
    }

    if (moduleId === "roc") {
      const out = escR(state.opts.outcomeCol);
      const mk = (state.opts.markers || []).map(escR);
      return hdr + [
        "from sklearn.metrics import roc_curve, roc_auc_score",
        `y_true = (df["${out}"].astype(str) == "${escR(result.posClass)}").astype(int)`,
        `for col in [${mk.map(m => `"${m}"`).join(", ")}]:`,
        "    valid = df[col].notna()",
        "    auc = roc_auc_score(y_true[valid], df.loc[valid, col])",
        "    if auc < 0.5: auc = 1.0 - auc",
        "    print(f'{col}: AUC = {auc:.4f}')"
      ].join("\n");
    }

    if (moduleId === "km") {
      const t = escR(state.opts.timeCol), e = escR(state.opts.eventCol), g = escR(state.opts.groupCol || "");
      return hdr + [
        "from lifelines import KaplanMeierFitter",
        "from lifelines.statistics import multivariate_logrank_test",
        `kmf = KaplanMeierFitter()`,
        g
          ? `for grp, sub in df.groupby("${g}"):\n    kmf.fit(sub["${t}"], event_observed=sub["${e}"], label=str(grp))\n    print(grp, "median =", kmf.median_survival_time_)\nprint(multivariate_logrank_test(df["${t}"], df["${g}"], df["${e}"]).summary)`
          : `kmf.fit(df["${t}"], event_observed=df["${e}"])\nprint("median =", kmf.median_survival_time_)`
      ].join("\n");
    }

    if (moduleId === "bland_altman") {
      const a = escR(state.opts.methodA), b = escR(state.opts.methodB);
      return hdr + [
        `sub = df[["${a}", "${b}"]].dropna()`,
        `a, b = sub["${a}"].values, sub["${b}"].values`,
        "avg, diff = (a + b) / 2.0, a - b",
        "bias, sd_d = diff.mean(), diff.std(ddof=1)",
        "print(f'Bias = {bias:.3f}, SD = {sd_d:.3f}, LoA = [{bias - 1.96*sd_d:.3f}, {bias + 1.96*sd_d:.3f}]')",
        "print('Shapiro-Wilk:', stats.shapiro(diff))",
        "print('Proportional bias:', stats.linregress(avg, diff))"
      ].join("\n");
    }

    return hdr + [
      "# Reinert Lexical Classification (TF-IDF + SVD / Correspondence Analysis)",
      "from sklearn.feature_extraction.text import CountVectorizer",
      "print('Run the R rainette script for exact Reinert CHD reproduction.')"
    ].join("\n");
  }

  // =========================================================================
  // 3. 5-LANGUAGE METHODS & RESULTS PARAGRAPH + CITATION GENERATOR
  // =========================================================================
  function generateMethodsText(moduleId, outLang, state, result) {
    const lang = outLang || "en";
    const sep = lang === "en" ? "." : ",";
    const ciWord = ({ en: "95% CI", es: "IC 95 %", pt: "IC 95%", fr: "IC 95 %", de: "95-%-KI" })[lang] || "95% CI";
    const toWord = ({ en: "to", es: "a", pt: "a", fr: "à", de: "bis" })[lang] || "to";
    const biasWord = ({ en: "bias", es: "sesgo", pt: "viés", fr: "biais", de: "Bias" })[lang] || "bias";
    const cccWord = ({ en: "Lin's CCC", es: "CCC de Lin", pt: "CCC de Lin", fr: "CCC de Lin", de: "Lin-CCC" })[lang] || "Lin's CCC";
    const toolUrl = (typeof location !== "undefined" ? location.origin + location.pathname : "https://somosbivec.com/en/studio/");

    if (moduleId === "table1") {
      const n = result.totalN;
      const gNames = result.groupNames || [];
      const gStr = gNames.length > 8
        ? `${gNames.length} groups`
        : (gNames.length ? gNames.join(" vs. ") : "overall cohort");
      const map = {
        en: `Baseline characteristics (N = ${n}; ${gStr}) were summarized using BIVEC Studio v1.9.0 (100% browser-local execution, 0 bytes uploaded; ${toolUrl}). Normality of continuous variables was assessed with the Shapiro-Wilk test (Royston AS R94); normally distributed variables are reported as mean ± SD (Welch t-test or one-way ANOVA) and skewed variables as median [IQR] (Mann-Whitney U or Kruskal-Wallis test). Categorical variables are reported as n (%) and compared via Pearson χ² or Fisher exact test. Standardized mean differences (SMD) were computed using pooled unweighted variance and Yang & Dalton (2012) multinomial distance.`,
        es: `Las características basales (N = ${n}; ${gStr}) se resumieron en BIVEC Studio v1.9.0 (ejecución 100 % local en navegador, 0 bytes subidos; ${toolUrl}). La normalidad de variables continuas se evaluó con Shapiro-Wilk (Royston AS R94); las variables normales se presentan como media ± DE (t de Welch o ANOVA) y las asimétricas como mediana [RIC] (U de Mann-Whitney o Kruskal-Wallis). Las categóricas se reportan como n (%) mediante χ² de Pearson o prueba exacta de Fisher, acompañadas de diferencias estandarizadas de medias (SMD; Yang & Dalton, 2012).`,
        pt: `As características basais (N = ${n}; ${gStr}) foram resumidas no BIVEC Studio v1.9.0 (execução 100% local no navegador, 0 bytes enviados; ${toolUrl}). A normalidade das variáveis contínuas foi verificada pelo teste de Shapiro-Wilk (Royston AS R94); variáveis normais são expressas como média ± DP (t de Welch ou ANOVA) e assimétricas como mediana [IIQ] (Mann-Whitney ou Kruskal-Wallis). Variáveis categóricas são apresentadas como n (%) (χ² de Pearson ou teste exato de Fisher) com diferença média padronizada (SMD; Yang & Dalton, 2012).`,
        fr: `Les caractéristiques initiales (N = ${n} ; ${gStr}) ont été synthétisées avec BIVEC Studio v1.9.0 (calcul 100 % local, aucun transfert serveur ; ${toolUrl}). La normalité des variables continues a été évaluée par le test de Shapiro-Wilk (Royston AS R94) ; les variables normales sont exprimées en moyenne ± ET (test t de Welch ou ANOVA) et les asymétriques en médiane [EIQ] (Mann-Whitney ou Kruskal-Wallis). Les variables catégorielles sont décrites en n (%) (χ² ou test exact de Fisher) avec différence moyenne standardisée (SMD).`,
        de: `Die Basischarakteristika (N = ${n}; ${gStr}) wurden lokal in BIVEC Studio v1.9.0 ohne Server-Upload analysiert (${toolUrl}). Die Normalverteilung stetiger Variablen wurde mittels Shapiro-Wilk-Test (Royston AS R94) geprüft; normalverteilte Variablen werden als Mittelwert ± SD (Welch-t-Test bzw. ANOVA), schiefe Variablen als Median [IQR] (Mann-Whitney-U- oder Kruskal-Wallis-Test) angegeben. Kategoriale Merkmale werden als n (%) mittels χ²- oder exaktem Fisher-Test sowie standardisierter Mittelwertdifferenz (SMD) verglichen.`
      };
      return map[lang] || map.en;
    }

    if (moduleId === "bioplot") {
      const pe = pExpr(result.omnibus.p, sep);
      const map = {
        en: `Group distributions of ${result.valueCol} across ${result.groupCol} (N = ${result.totalN}) were compared using ${result.omnibus.test} (${pe}) with pairwise post-hoc comparisons adjusted via ${result.adjMethod} in BIVEC Studio v1.9.0 (${toolUrl}). Publication figures were exported at 600 DPI with colorblind-safe palettes.`,
        es: `Las distribuciones de ${result.valueCol} según ${result.groupCol} (N = ${result.totalN}) se compararon mediante ${result.omnibus.test} (${pe}) con comparaciones post-hoc ajustadas por ${result.adjMethod} en BIVEC Studio v1.9.0 (${toolUrl}), exportando figuras vectoriales y a 600 DPI.`,
        pt: `As distribuições de ${result.valueCol} por ${result.groupCol} (N = ${result.totalN}) foram comparadas por ${result.omnibus.test} (${pe}) com comparações post-hoc ajustadas por ${result.adjMethod} no BIVEC Studio v1.9.0 (${toolUrl}), com figuras a 600 DPI.`,
        fr: `Les distributions de ${result.valueCol} selon ${result.groupCol} (N = ${result.totalN}) ont été comparées par ${result.omnibus.test} (${pe}) avec ajustement post-hoc (${result.adjMethod}) dans BIVEC Studio v1.9.0 (${toolUrl}).`,
        de: `Die Verteilungen von ${result.valueCol} nach ${result.groupCol} (N = ${result.totalN}) wurden mittels ${result.omnibus.test} (${pe}) und Post-hoc-Korrektur (${result.adjMethod}) in BIVEC Studio v1.9.0 (${toolUrl}) verglichen.`
      };
      return map[lang] || map.en;
    }

    if (moduleId === "roc") {
      const c0 = result.curves[0];
      const aucTxt = c0 ? `${c0.marker}: AUC = ${decFmt(c0.auc, 3, sep)} (${ciWord} ${decFmt(c0.ciLo, 3, sep)}–${decFmt(c0.ciHi, 3, sep)})` : "";
      const cmp = result.comparisons[0];
      const cmpLbl = ({ en: "DeLong comparison", es: "Comparación de DeLong", pt: "Comparação de DeLong", fr: "Comparaison de DeLong", de: "DeLong-Vergleich" })[lang] || "DeLong comparison";
      const cmpTxt = cmp ? ` ${cmpLbl} (${cmp.m1} vs. ${cmp.m2}): ΔAUC = ${decFmt(cmp.diff, 3, sep)}, Z = ${decFmt(cmp.z, 2, sep)}, ${pExpr(cmp.p, sep)}.` : "";
      const map = {
        en: `Diagnostic discrimination for ${result.outcomeCol} (${result.posClass}) was evaluated via ROC curves with exact DeLong 95% confidence intervals (Sun & Xu, 2014) and Youden's J optimal cutoffs (Clopper-Pearson exact 95% CI) in BIVEC Studio v1.9.0 (${toolUrl}). ${aucTxt}.${cmpTxt}`,
        es: `La capacidad discriminativa para ${result.outcomeCol} (${result.posClass}) se evaluó mediante curvas ROC con IC 95 % exactos de DeLong (Sun & Xu, 2014) y punto de corte óptimo de Youden (IC 95 % Clopper-Pearson) en BIVEC Studio v1.9.0 (${toolUrl}). ${aucTxt}.${cmpTxt}`,
        pt: `A acurácia diagnóstica para ${result.outcomeCol} (${result.posClass}) foi avaliada por curvas ROC com IC 95% exato de DeLong (Sun & Xu, 2014) e ponto de corte ótimo de Youden (IC Clopper-Pearson) no BIVEC Studio v1.9.0 (${toolUrl}). ${aucTxt}.${cmpTxt}`,
        fr: `La performance diagnostique pour ${result.outcomeCol} (${result.posClass}) a été évaluée par courbes ROC avec IC 95 % exact de DeLong (Sun & Xu, 2014) et seuil optimal de Youden dans BIVEC Studio v1.9.0 (${toolUrl}). ${aucTxt}.${cmpTxt}`,
        de: `Die diagnostische Trennschärfe für ${result.outcomeCol} (${result.posClass}) wurde mittels ROC-Kurven, exakten DeLong-95%-KI (Sun & Xu, 2014) und Youden-Index in BIVEC Studio v1.9.0 (${toolUrl}) bestimmt. ${aucTxt}.${cmpTxt}`
      };
      return map[lang] || map.en;
    }

    if (moduleId === "km") {
      const lr = result.logRank;
      const lrTxt = Number.isFinite(lr.p) ? `Log-Rank χ² = ${decFmt(lr.chi2, 2, sep)}, ${pExpr(lr.p, sep)}` : "";
      const map = {
        en: `Time-to-event curves (N = ${result.totalN}) were estimated via the Kaplan-Meier method with ${result.confType} Greenwood 95% confidence bands and compared using the Mantel-Haenszel Log-Rank test (${lrTxt}) in BIVEC Studio v1.9.0 (${toolUrl}).`,
        es: `Las curvas de supervivencia (N = ${result.totalN}) se estimaron mediante el método de Kaplan-Meier con bandas de confianza al 95 % (${result.confType}) y se compararon con la prueba Log-Rank de Mantel-Haenszel (${lrTxt}) en BIVEC Studio v1.9.0 (${toolUrl}).`,
        pt: `As curvas de sobrevida (N = ${result.totalN}) foram estimadas pelo método de Kaplan-Meier com IC 95% (${result.confType}) e comparadas pelo teste Log-Rank de Mantel-Haenszel (${lrTxt}) no BIVEC Studio v1.9.0 (${toolUrl}).`,
        fr: `Les courbes de survie (N = ${result.totalN}) ont été estimées selon Kaplan-Meier (IC 95 % ${result.confType}) et comparées par test du Log-Rank de Mantel-Haenszel (${lrTxt}) dans BIVEC Studio v1.9.0 (${toolUrl}).`,
        de: `Überlebenskurven (N = ${result.totalN}) wurden nach Kaplan-Meier (${result.confType}-95%-KI) geschätzt und mit dem Mantel-Haenszel-Log-Rank-Test (${lrTxt}) in BIVEC Studio v1.9.0 (${toolUrl}) verglichen.`
      };
      return map[lang] || map.en;
    }

    if (moduleId === "bland_altman") {
      const statsTxt = `${biasWord} = ${decFmt(result.bias, 2, sep)} (${ciWord} ${decFmt(result.biasCI[0], 2, sep)} ${toWord} ${decFmt(result.biasCI[1], 2, sep)}), LoA 95 % = [${decFmt(result.loaLo, 2, sep)}, ${decFmt(result.loaHi, 2, sep)}], ${cccWord} = ${decFmt(result.ccc, 3, sep)}`;
      const pPropTxt = pExpr(result.pProp, sep);
      const map = {
        en: `Agreement between ${result.colA} and ${result.colB} (n = ${result.n}) was evaluated using Bland-Altman analysis (1986) in BIVEC Studio v1.9.0 (${toolUrl}): ${statsTxt}; proportional bias slope ${pPropTxt}.`,
        es: `La concordancia entre ${result.colA} y ${result.colB} (n = ${result.n}) se analizó mediante el método de Bland-Altman (1986) en BIVEC Studio v1.9.0 (${toolUrl}): ${statsTxt}; sesgo proporcional ${pPropTxt}.`,
        pt: `A concordância entre ${result.colA} e ${result.colB} (n = ${result.n}) foi avaliada pelo método de Bland-Altman (1986) no BIVEC Studio v1.9.0 (${toolUrl}): ${statsTxt}; viés proporcional ${pPropTxt}.`,
        fr: `La concordance entre ${result.colA} et ${result.colB} (n = ${result.n}) a été évaluée par analyse de Bland-Altman (1986) dans BIVEC Studio v1.9.0 (${toolUrl}) : ${statsTxt} ; biais proportionnel ${pPropTxt}.`,
        de: `Die Übereinstimmung zwischen ${result.colA} und ${result.colB} (n = ${result.n}) wurde mittels Bland-Altman-Analyse (1986) in BIVEC Studio v1.9.0 (${toolUrl}) geprüft: ${statsTxt}; proportionaler Bias ${pPropTxt}.`
      };
      return map[lang] || map.en;
    }

    if (moduleId === "iramuteq") {
      const k = result.classes.length;
      const ret = decFmt(result.retentionPct, 1, sep);
      const totSeg = result.nSegments ?? result.totalSegments ?? 0;
      const clsSeg = result.nClassified ?? result.classifiedCount ?? 0;
      const map = {
        en: `Textual analysis was performed locally using Reinert's Descending Hierarchical Classification (DHC), Word Co-occurrence Similarity Network, and Correspondence Factor Analysis (CA) in BIVEC IRaMuTeQ Web v1.9.0 (${toolUrl}; 0 bytes uploaded). Of ${totSeg} elementary context units (ECUs), ${clsSeg} (${ret}%) were retained across ${k} lexical classes ranked by chi-square association.`,
        es: `El análisis lexicométrico se realizó localmente mediante Clasificación Jerárquica Descendente (CHD, método de Reinert), Red de Similitud de palabras y Análisis Factorial de Correspondencias (AFC) en BIVEC IRaMuTeQ Web v1.9.0 (${toolUrl}; 0 bytes subidos). Se clasificaron ${clsSeg} de ${totSeg} segmentos textuales (${ret} %) en ${k} clases léxicas ordenadas por asociación chi-cuadrado (χ²).`,
        pt: `A análise textual foi conduzida localmente pela Classificação Hierárquica Descendente (CHD, método de Reinert), Análise de Similitude e Análise Fatorial de Correspondência (AFC) no BIVEC IRaMuTeQ Web v1.9.0 (${toolUrl}; 0 bytes enviados). Foram aproveitados ${clsSeg} de ${totSeg} segmentos de texto (${ret}%) em ${k} classes lexicais ordenadas por associação qui-quadrado (χ²).`,
        fr: `L'analyse textuelle a été réalisée localement par Classification Hiérarchique Descendante (CHD, méthode Reinert), Analyse de similitude et Analyse Factorielle des Correspondances (AFC) dans BIVEC IRaMuTeQ Web v1.9.0 (${toolUrl} ; aucun envoi serveur). ${clsSeg} segments sur ${totSeg} (${ret} %) ont été classés en ${k} classes lexicales selon leur association chi-deux (χ²).`,
        de: `Die lexikalische Textanalyse erfolgte lokal mittels Reinert-CHD, Ähnlichkeitsnetzwerk und Korrespondenzanalyse (CA) in BIVEC IRaMuTeQ Web v1.9.0 (${toolUrl}; 0 Bytes Upload). ${clsSeg} von ${totSeg} Textsegmenten (${ret} %) wurden in ${k} lexikalische Klassen eingeteilt.`
      };
      return map[lang] || map.en;
    }
    return "";
  }

  // Single source of truth aligned with CITATION.cff (plug Zenodo Concept DOI here once minted)
  const STUDIO_VER = "1.9.0";
  const STUDIO_DOI = "";

  function generateCitations(lang) {
    const L = String(lang || "en").slice(0, 2).toLowerCase();
    const fallbackUrl = ({ es: "https://somosbivec.com/studio/", pt: "https://somosbivec.com/pt/studio/", fr: "https://somosbivec.com/fr/studio/", en: "https://somosbivec.com/en/studio/" })[L] || "https://somosbivec.com/en/studio/";
    const url = (typeof location !== "undefined" && location.origin && location.origin !== "null") ? (location.origin + location.pathname) : fallbackUrl;
    const refUrl = STUDIO_DOI ? `https://doi.org/${STUDIO_DOI}` : url;
    const meta = {
      es: {
        title: "BIVEC Studio: Bioestadística local en el navegador, figuras de publicación y análisis textual Reinert",
        verLbl: "Versión", sw: "Software web", avail: "Disponible en:", accessed: "Internet"
      },
      pt: {
        title: "BIVEC Studio: Bioestatística local no navegador, gráficos para publicação e análise textual Reinert",
        verLbl: "Versão", sw: "Software web", avail: "Disponível em:", accessed: "Internet"
      },
      fr: {
        title: "BIVEC Studio : Biostatistique locale dans le navigateur, graphiques de publication et analyse textuelle Reinert",
        verLbl: "Version", sw: "Logiciel", avail: "Disponible sur :", accessed: "Internet"
      },
      de: {
        title: "BIVEC Studio: Lokale Biostatistik im Browser, Publikationsgrafiken und Reinert-Textanalyse",
        verLbl: "Version", sw: "Computersoftware", avail: "Verfügbar unter:", accessed: "Internet"
      },
      en: {
        title: "BIVEC Studio: Zero-upload browser-local biostatistics, publication figures, and Reinert textual analysis",
        verLbl: "Version", sw: "Computer software", avail: "Available from:", accessed: "Internet"
      }
    }[L] || {
      title: "BIVEC Studio: Zero-upload browser-local biostatistics, publication figures, and Reinert textual analysis",
      verLbl: "Version", sw: "Computer software", avail: "Available from:", accessed: "Internet"
    };

    const apa = `Imbaquingo Castro, J. A. (2026). ${meta.title} (${meta.verLbl} ${STUDIO_VER}) [${meta.sw}]. BIVEC Open Lab. ${refUrl}`;
    const abnt = `IMBAQUINGO CASTRO, J. A. ${meta.title}. ${meta.verLbl} ${STUDIO_VER}. BIVEC Open Lab, 2026. Software web. Disponível em: ${refUrl}.`;
    const iso690 = `IMBAQUINGO CASTRO, Jaime Alexander, 2026. ${meta.title} [logiciel]. Version ${STUDIO_VER}. BIVEC Open Lab. Disponible à l\u2019adresse\u00a0: ${refUrl}`;
    const vancouver = `Imbaquingo Castro JA. ${meta.title} [${meta.accessed}]. ${meta.verLbl} ${STUDIO_VER}. BIVEC Open Lab; 2026. ${meta.avail} ${refUrl}`;
    const doiBib = STUDIO_DOI ? `,\n  doi = {${STUDIO_DOI}}` : "";
    const bibtex = `@software{bivec_studio_2026,\n  author = {Imbaquingo Castro, Jaime Alexander},\n  title = {{${meta.title}}},\n  year = {2026},\n  version = {${STUDIO_VER}},\n  publisher = {BIVEC Open Lab},\n  url = {${url}}${doiBib},\n  note = {ORCID: 0009-0001-3526-946X}\n}`;
    const risLines = [
      "TY  - COMP",
      "AU  - Imbaquingo Castro, Jaime Alexander",
      `TI  - ${meta.title}`,
      "PY  - 2026",
      `VL  - ${STUDIO_VER}`,
      "PB  - BIVEC Open Lab",
      `UR  - ${url}`
    ];
    if (STUDIO_DOI) risLines.push(`DO  - ${STUDIO_DOI}`);
    risLines.push("N1  - ORCID: https://orcid.org/0009-0001-3526-946X", "ER  - ");

    return {
      version: STUDIO_VER,
      doi: STUDIO_DOI,
      apa,
      abnt,
      iso690,
      vancouver,
      bibtex,
      ris: risLines.join("\r\n") + "\r\n"
    };
  }

  global.BivecStudioCodegen = {
    generateRScript,
    generatePythonScript,
    generateMethodsText,
    generateCitations
  };
})(typeof window !== "undefined" ? window : globalThis);

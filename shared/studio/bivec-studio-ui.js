/* BIVEC Studio v21 — Reactive Split-Screen Scientific Workspace UI (All 6 Modules · 5 Languages · Guided ↔ Expert · Voyant Reinert) */
(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formatCellPExpr(p, sep) { const s = formatCellP(p, sep); return s.startsWith("<") ? ("p " + s) : ("p = " + s); }

  function formatCellP(p, sep) {
    if (!Number.isFinite(p)) return "—";
    if (p < 0.001) return "< 0" + sep + "001";
    const s = p.toFixed(3);
    return sep === "," ? s.replace(".", ",") : s;
  }

  function formatCellNum(v, d, sep) {
    if (!Number.isFinite(v)) return "—";
    const s = v.toFixed(d == null ? 2 : d);
    return sep === "," ? s.replace(".", ",") : s;
  }

  class BivecStudioApp {
    constructor(rootEl, moduleId, lang) {
      this.root = rootEl;
      this.moduleId = moduleId;
      this.lang = (lang || "es").slice(0, 2).toLowerCase();
      this.t = (global.BivecStudioI18n.I18N[this.lang] || global.BivecStudioI18n.I18N.es);
      this.registry = [];
      this.state = {
        lang: this.lang,
        outLang: this.lang,
        expertMode: false,
        activeTab: moduleId === "table1" ? "table" : "figure",
        activeDatasetId: "",
        dataset: null,
        corpusText: "",
        activeClass: null,
        opts: {
          presetId: "nature_2",
          palette: "okabe",
          colorblind: "normal",
          plotStyle: "violin",
          showBrackets: true,
          bracketMode: "stars",
          showPoints: true,
          testMode: "auto",
          adjMethod: "holm",
          paired: true,
          showCI: true,
          showCensors: true,
          confType: "log-log",
          showPropBias: true,
          baMode: "difference",
          consortMode: false,
          rowOverrides: {},
          k: 4,
          segSize: 38
        }
      };
      this.history = [];
      this.lastResult = null;
      this.lastSvgInfo = null;
      this.lastAfcSvgInfo = null;
      this.statusMsg = "";
      this.init();
    }

    pushUndo() {
      const snap = JSON.stringify({ opts: this.state.opts, activeClass: this.state.activeClass, outLang: this.state.outLang });
      if (this.history.length > 25) this.history.shift();
      this.history.push(snap);
    }

    undo() {
      if (!this.history.length) return;
      try {
        const prev = JSON.parse(this.history.pop());
        this.state.opts = prev.opts;
        this.state.activeClass = prev.activeClass;
        this.state.outLang = prev.outLang;
        this.recomputeAndRender();
      } catch {}
    }

    async init() {
      this.bindShortcuts();
      this.renderShell();
      try {
        const resp = await fetch("/datasets/registry.json");
        const reg = await resp.json();
        this.registry = (reg && reg.datasets) || [];
      } catch {
        this.registry = [];
      }
      // Pick best default real dataset for this module
      const defaultMap = {
        table1: "clinical_trial",
        bioplot: "palmer_penguins",
        roc: "uci_heart",
        km: "ncctg_lung",
        bland_altman: "bland_altman_pefr",
        iramuteq: "nursing_corpus"
      };
      const targetId = defaultMap[this.moduleId] || (this.registry[0] && this.registry[0].id);
      if (targetId) await this.loadRegistryDataset(targetId);

      // Listen for payment return unlock
      window.addEventListener("bivec:entitlement-unlocked", () => {
        try {
          if (sessionStorage.getItem("bivec:pending_studio_zip") === this.moduleId) {
            sessionStorage.removeItem("bivec:pending_studio_zip");
            this.handleAntiReviewerZip();
          }
        } catch {}
      });
    }

    bindShortcuts() {
      document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
          e.preventDefault();
          this.undo();
        }
      });
    }

    compatibleDatasets() {
      return this.registry.filter(d => d.modules && d.modules.includes(this.moduleId));
    }

    async loadRegistryDataset(id) {
      const entry = this.registry.find(d => d.id === id);
      if (!entry) return;
      const url = (entry.fileByLang && entry.fileByLang[this.lang]) || entry.file;
      this.state.activeDatasetId = id;
      this.state.activeClass = null;
      try {
        const resp = await fetch(url);
        const name = url.split("/").pop();
        if (name.endsWith(".sav")) {
          const buf = await resp.arrayBuffer();
          const ds = await global.BivecStudioIO.parseSpssSavBuffer(buf);
          ds.meta.fileName = name;
          ds.meta.rawBuffer = buf;
          ds.meta.registryEntry = entry;
          this.state.dataset = ds;
          this.state.corpusText = "";
        } else if (name.endsWith(".txt")) {
          const txt = await resp.text();
          this.state.corpusText = txt;
          this.state.dataset = { columns: [], rows: [], nRows: entry.n, schema: {}, meta: { source: "txt", fileName: name, registryEntry: entry } };
        } else {
          const txt = await resp.text();
          const ds = global.BivecStudioIO.parseDelimitedText(txt);
          ds.meta.fileName = name;
          ds.meta.registryEntry = entry;
          this.state.dataset = ds;
          this.state.corpusText = "";
        }
        this.applySmartDefaults(entry.defaults && entry.defaults[this.moduleId]);
        this.recomputeAndRender();
      } catch (e) {
        this.statusMsg = "Error loading dataset: " + (e && e.message ? e.message : e);
        this.renderDynamic();
      }
    }

    applySmartDefaults(presetDef) {
      const ds = this.state.dataset;
      const o = this.state.opts;
      o.rowOverrides = {};
      if (!ds || !ds.columns || !ds.columns.length) {
        if (presetDef) Object.assign(o, presetDef);
        return;
      }
      const cols = ds.columns.filter(c => ds.schema[c] && ds.schema[c].type !== "id");
      const numCols = cols.filter(c => ds.schema[c].type === "numeric");
      const catCols = cols.filter(c => ds.schema[c].type === "categorical" || ds.schema[c].type === "binary");
      const binCols = cols.filter(c => ds.schema[c].type === "binary" || ds.schema[c].nUnique === 2);
      const txtCols = cols.filter(c => ds.schema[c].type === "text");

      if (this.moduleId === "table1") {
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (catCols[0] || "");
        o.vars = (presetDef && presetDef.vars) ? presetDef.vars.filter(v => ds.schema[v]) : cols.filter(c => c !== o.groupCol && ds.schema[c].type !== "text").slice(0, 7);
      } else if (this.moduleId === "bioplot") {
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (catCols[0] || cols[0] || "");
        o.valueCol = (presetDef && presetDef.value && ds.schema[presetDef.value]) ? presetDef.value : (numCols[0] || cols[1] || "");
        o.replicateCol = (presetDef && presetDef.replicate && ds.schema[presetDef.replicate]) ? presetDef.replicate : "";
        if (o.replicateCol) o.plotStyle = "superplot";
      } else if (this.moduleId === "roc") {
        o.outcomeCol = (presetDef && presetDef.outcome && ds.schema[presetDef.outcome]) ? presetDef.outcome : (binCols[0] || catCols[0] || "");
        o.markers = (presetDef && presetDef.markers) ? presetDef.markers.filter(m => ds.schema[m]) : numCols.filter(c => c !== o.outcomeCol).slice(0, 3);
      } else if (this.moduleId === "km") {
        o.timeCol = (presetDef && presetDef.time && ds.schema[presetDef.time]) ? presetDef.time : (numCols[0] || "");
        o.eventCol = (presetDef && presetDef.event && ds.schema[presetDef.event]) ? presetDef.event : (binCols[0] || numCols[1] || "");
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (catCols.find(c => c !== o.eventCol) || "");
      } else if (this.moduleId === "bland_altman") {
        o.methodA = (presetDef && presetDef.methodA && ds.schema[presetDef.methodA]) ? presetDef.methodA : (numCols[0] || "");
        o.methodB = (presetDef && presetDef.methodB && ds.schema[presetDef.methodB]) ? presetDef.methodB : (numCols[1] || "");
      } else if (this.moduleId === "iramuteq") {
        o.textCol = (presetDef && presetDef.textCol && ds.schema[presetDef.textCol]) ? presetDef.textCol : (txtCols[0] || cols[cols.length - 1] || "");
        o.metaCols = (presetDef && presetDef.metaCols) ? presetDef.metaCols.filter(c => ds.schema[c]) : catCols.slice(0, 3);
        if (presetDef && presetDef.k) o.k = presetDef.k;
      }
    }

    async handleFileUpload(file) {
      if (!file) return;
      try {
        const parsed = await global.BivecStudioIO.parseAnyFile(file, { preferText: this.moduleId === "iramuteq" });
        if (parsed.isBoomerang && parsed.recipe) {
          Object.assign(this.state.opts, parsed.recipe.opts || {});
          if (parsed.recipe.datasetId) await this.loadRegistryDataset(parsed.recipe.datasetId);
          this.statusMsg = this.t.boomerangRestored;
          this.recomputeAndRender();
          return;
        }
        this.state.activeDatasetId = "";
        this.state.activeClass = null;
        if (parsed.isCorpusText) {
          this.state.corpusText = parsed.text;
          this.state.dataset = { columns: [], rows: [], nRows: 0, schema: {}, meta: parsed.meta };
        } else {
          this.state.dataset = parsed;
          this.state.corpusText = "";
          this.applySmartDefaults(null);
        }
        this.statusMsg = "";
        this.recomputeAndRender();
      } catch (e) {
        this.statusMsg = "⚠ " + (e && e.message ? e.message : String(e));
        this.renderDynamic();
      }
    }

    handlePasteApply(rawText) {
      const txt = String(rawText || "").trim();
      if (!txt) return;
      this.state.activeDatasetId = "";
      this.state.activeClass = null;
      if (this.moduleId === "iramuteq" && !/\t/.test(txt) && (txt.includes("****") || txt.split("\n").length >= 4)) {
        this.state.corpusText = txt;
        this.state.dataset = { columns: [], rows: [], nRows: 0, schema: {}, meta: { source: "paste", fileName: "pasted_corpus.txt" } };
      } else {
        this.state.dataset = global.BivecStudioIO.parseDelimitedText(txt);
        this.state.dataset.meta.fileName = "pasted_excel.csv";
        this.state.corpusText = "";
        this.applySmartDefaults(null);
      }
      this.recomputeAndRender();
    }

    recomputeAndRender() {
      const S = global.BivecStudioStats;
      const C = global.BivecStudioCharts;
      const o = this.state.opts;
      const ds = this.state.dataset;
      const outSep = this.state.outLang === "en" ? "." : ",";
      const apaNoZero = this.state.outLang === "en";
      const chartOpts = {
        presetId: o.presetId,
        palette: o.palette,
        colorblind: o.colorblind,
        decSep: outSep,
        apaNoZero,
        plotStyle: o.plotStyle,
        showBrackets: o.showBrackets,
        bracketMode: o.bracketMode,
        showPoints: o.showPoints,
        showCI: o.showCI,
        showCensors: o.showCensors,
        showPropBias: o.showPropBias,
        atRiskLabel: (global.BivecStudioI18n.I18N[this.state.outLang] || this.t).atRiskLabel,
        activeClass: this.state.activeClass,
        boomerangRecipe: { version: "21.0", moduleId: this.moduleId, datasetId: this.state.activeDatasetId, opts: o }
      };

      this.lastResult = null;
      this.lastSvgInfo = null;
      this.lastAfcSvgInfo = null;

      try {
        if (this.moduleId === "table1" && ds && ds.rows.length) {
          this.lastResult = S.computeTable1(ds, { groupCol: o.groupCol, vars: o.vars, overrides: o.rowOverrides, consortMode: o.consortMode });
          // Also generate quick visual preview for Figure tab using first continuous variable
          const firstCont = this.lastResult.rows.find(r => r.kind === "continuous");
          if (firstCont && o.groupCol) {
            const bp = S.computeBioPlot(ds, { groupCol: o.groupCol, valueCol: firstCont.variable, testMode: firstCont.mode === "nonparam" ? "nonparam" : "param" });
            this.lastSvgInfo = C.renderBioPlotSvg(bp, Object.assign({}, chartOpts, { plotStyle: "violin" }));
          }
        } else if (this.moduleId === "bioplot" && ds && ds.rows.length && o.groupCol && o.valueCol) {
          this.lastResult = S.computeBioPlot(ds, { groupCol: o.groupCol, valueCol: o.valueCol, replicateCol: o.replicateCol, testMode: o.testMode, adjMethod: o.adjMethod });
          this.lastSvgInfo = C.renderBioPlotSvg(this.lastResult, chartOpts);
        } else if (this.moduleId === "roc" && ds && ds.rows.length && o.outcomeCol && o.markers && o.markers.length) {
          this.lastResult = S.computeROC(ds, { outcomeCol: o.outcomeCol, markers: o.markers, paired: o.paired });
          this.lastSvgInfo = C.renderRocSvg(this.lastResult, chartOpts);
        } else if (this.moduleId === "km" && ds && ds.rows.length && o.timeCol && o.eventCol) {
          this.lastResult = S.computeKaplanMeier(ds, { timeCol: o.timeCol, eventCol: o.eventCol, groupCol: o.groupCol, confType: o.confType });
          this.lastSvgInfo = C.renderKaplanMeierSvg(this.lastResult, chartOpts);
        } else if (this.moduleId === "bland_altman" && ds && ds.rows.length && o.methodA && o.methodB) {
          this.lastResult = S.computeBlandAltman(ds, { methodA: o.methodA, methodB: o.methodB, mode: o.baMode });
          this.lastSvgInfo = C.renderBlandAltmanSvg(this.lastResult, chartOpts);
        } else if (this.moduleId === "iramuteq") {
          const src = this.state.corpusText ? this.state.corpusText : ds;
          if (src) {
            this.lastResult = global.BivecStudioReinert.runReinertCHD(src, { lang: this.lang, k: o.k, segSize: o.segSize, textCol: o.textCol, metaCols: o.metaCols });
            if (this.lastResult && this.lastResult.classes && this.lastResult.classes.length) {
              this.lastSvgInfo = C.renderReinertDendrogramSvg(this.lastResult, chartOpts);
              this.lastAfcSvgInfo = C.renderReinertAfcSvg(this.lastResult, chartOpts);
            }
          }
        }
      } catch (e) {
        this.statusMsg = "⚠ " + (e && e.message ? e.message : String(e));
      }
      this.renderDynamic();
    }

    buildTableMatrix() {
      const r = this.lastResult;
      const sep = this.state.outLang === "en" ? "." : ",";
      const L = global.BivecStudioI18n.I18N[this.state.outLang] || this.t;
      if (!r) return { headers: ["Metric", "Value"], rows: [] };

      if (this.moduleId === "table1") {
        const headers = ["Variable", `${L.overallCol} (N=${r.totalN})`];
        r.groupNames.forEach((g, i) => headers.push(`${g} (n=${r.groupSizes[i]})`));
        if (r.groupNames.length >= 2) {
          if (!r.consortMode) headers.push(L.pValCol);
          headers.push("SMD");
          if (!r.consortMode) headers.push(L.testCol);
        }
        const rows = [];
        const fmtCont = (st, mode) => mode === "nonparam"
          ? `${formatCellNum(st.median, 2, sep)} [${formatCellNum(st.q1, 2, sep)}–${formatCellNum(st.q3, 2, sep)}]`
          : `${formatCellNum(st.mean, 2, sep)} ± ${formatCellNum(st.sd, 2, sep)}`;

        for (const item of r.rows) {
          if (item.kind === "continuous") {
            const modeTag = item.mode === "nonparam" ? "Median [IQR]" : "Mean ± SD";
            const row = [`${item.label} (${modeTag})`, fmtCont(item.overall, item.mode)];
            item.groups.forEach(gs => row.push(fmtCont(gs, item.mode)));
            if (r.groupNames.length >= 2) {
              if (!r.consortMode) row.push(formatCellP(item.p, sep));
              row.push(formatCellNum(item.smd, 3, sep));
              if (!r.consortMode) row.push(item.test);
            }
            rows.push({ cells: row, isHead: true, varName: item.variable, mode: item.mode, shapiroP: item.shapiroP, missing: item.missing });
          } else {
            const headRow = [`${item.label}, n (%)`, ""];
            r.groupNames.forEach(() => headRow.push(""));
            if (r.groupNames.length >= 2) {
              if (!r.consortMode) headRow.push(formatCellP(item.p, sep));
              headRow.push(formatCellNum(item.smd, 3, sep));
              if (!r.consortMode) headRow.push(item.test);
            }
            rows.push({ cells: headRow, isHead: true, varName: item.variable, missing: item.missing });
            item.levels.forEach((lv, li) => {
              const ovPct = item.overallN ? (100 * item.overallCounts[li] / item.overallN) : 0;
              const sub = [lv, `${item.overallCounts[li]} (${formatCellNum(ovPct, 1, sep)}%)`];
              item.groupCounts.forEach((gc, gi) => {
                const gn = item.groupNs[gi] || 1;
                sub.push(`${gc[li]} (${formatCellNum(100 * gc[li] / gn, 1, sep)}%)`);
              });
              if (r.groupNames.length >= 2) {
                if (!r.consortMode) sub.push("");
                sub.push("");
                if (!r.consortMode) sub.push("");
              }
              rows.push({ cells: sub, isSub: true });
            });
          }
        }
        return { headers, rows };
      }

      if (this.moduleId === "bioplot") {
        const headers = ["Group", "n", "Mean ± SD", "Median [IQR]", "Shapiro-Wilk p"];
        const rows = r.groups.map(g => ({
          cells: [
            g.name, String(g.stats.n),
            `${formatCellNum(g.stats.mean, 2, sep)} ± ${formatCellNum(g.stats.sd, 2, sep)}`,
            `${formatCellNum(g.stats.median, 2, sep)} [${formatCellNum(g.stats.q1, 2, sep)}–${formatCellNum(g.stats.q3, 2, sep)}]`,
            formatCellP(g.shapiro.p, sep)
          ]
        }));
        const fmtLabeledP = (lbl, p) => { const s = formatCellP(p, sep); return s.startsWith("<") ? `${lbl} ${s}` : `${lbl} = ${s}`; };
        r.pairs.forEach(pr => {
          rows.push({
            isSub: true,
            cells: [`Post-hoc (${pr.method}): ${pr.g1} vs ${pr.g2}`, "—", `stat = ${formatCellNum(pr.stat, 2, sep)}`, fmtLabeledP("p_raw", pr.pRaw), fmtLabeledP("p_adj", pr.pAdj)]
          });
        });
        return { headers, rows };
      }

      if (this.moduleId === "roc") {
        const headers = ["Marker", "AUC (95% CI)", "Youden Cutoff", "Sensitivity (95% CI)", "Specificity (95% CI)", "p vs 0.5"];
        const rows = r.curves.map(c => ({
          cells: [
            `${c.marker} (${c.direction})`,
            `${formatCellNum(c.auc, 3, sep)} (${formatCellNum(c.ciLo, 3, sep)}–${formatCellNum(c.ciHi, 3, sep)})`,
            c.bestCut ? `${formatCellNum(c.bestCut.threshold, 2, sep)} (J=${formatCellNum(c.bestCut.youden, 3, sep)})` : "—",
            c.bestCut ? `${formatCellNum(c.bestCut.se * 100, 1, sep)}% (${formatCellNum(c.bestCut.seCI[0] * 100, 1, sep)}–${formatCellNum(c.bestCut.seCI[1] * 100, 1, sep)})` : "—",
            c.bestCut ? `${formatCellNum(c.bestCut.sp * 100, 1, sep)}% (${formatCellNum(c.bestCut.spCI[0] * 100, 1, sep)}–${formatCellNum(c.bestCut.spCI[1] * 100, 1, sep)})` : "—",
            formatCellP(c.pVsChance, sep)
          ]
        }));
        r.comparisons.forEach(cmp => {
          rows.push({
            isSub: true,
            cells: [`DeLong (${cmp.paired ? "paired" : "unpaired"}): ${cmp.m1} vs ${cmp.m2}`, `ΔAUC = ${formatCellNum(cmp.diff, 4, sep)}`, `95% CI [${formatCellNum(cmp.ciLo, 3, sep)}, ${formatCellNum(cmp.ciHi, 3, sep)}]`, `Z = ${formatCellNum(cmp.z, 3, sep)}`, `${formatCellPExpr(cmp.p, sep)}`, ""]
          });
        });
        return { headers, rows };
      }

      if (this.moduleId === "km") {
        const headers = ["Group", "n", "Events", "Censored", "Median Survival (95% CI)"];
        const rows = r.curves.map(c => ({
          cells: [
            c.name, String(c.n), String(c.events), String(c.censored),
            Number.isFinite(c.median)
              ? `${formatCellNum(c.median, 1, sep)} (${Number.isFinite(c.medianLo) ? formatCellNum(c.medianLo, 1, sep) : "NR"}–${Number.isFinite(c.medianHi) ? formatCellNum(c.medianHi, 1, sep) : "NR"})`
              : "Not Reached (NR)"
          ]
        }));
        if (Number.isFinite(r.logRank.p)) {
          rows.push({ isSub: true, cells: ["Mantel-Haenszel Log-Rank", `df=${r.logRank.df}`, `χ² = ${formatCellNum(r.logRank.chi2, 3, sep)}`, `${formatCellPExpr(r.logRank.p, sep)}`, Number.isFinite(r.logRank.hr) ? `HR = ${formatCellNum(r.logRank.hr, 3, sep)} (${formatCellNum(r.logRank.hrLo, 2, sep)}–${formatCellNum(r.logRank.hrHi, 2, sep)})` : ""] });
          rows.push({ isSub: true, cells: ["Breslow (Generalized Wilcoxon)", `df=${r.breslow.df}`, `χ² = ${formatCellNum(r.breslow.chi2, 3, sep)}`, `${formatCellPExpr(r.breslow.p, sep)}`, `Tarone-Ware ${formatCellPExpr(r.taroneWare.p, sep)}`] });
        }
        return { headers, rows };
      }

      if (this.moduleId === "bland_altman") {
        const headers = ["Agreement Metric", "Estimate", "95% CI / Detail"];
        const rows = [
          { cells: ["Paired observations (n)", String(r.n), `Outside LoA: ${r.outsideCount} (${formatCellNum(r.outsidePct, 1, sep)}%)`] },
          { cells: ["Mean Bias (A − B)", formatCellNum(r.bias, 3, sep), `[${formatCellNum(r.biasCI[0], 2, sep)}, ${formatCellNum(r.biasCI[1], 2, sep)}] (${formatCellPExpr(r.pBias, sep)})`] },
          { cells: ["SD of Differences", formatCellNum(r.sdD, 3, sep), `Shapiro-Wilk ${formatCellPExpr(r.shapiro.p, sep)}`] },
          { cells: ["Upper LoA (+1.96 SD)", formatCellNum(r.loaHi, 2, sep), `95% CI [${formatCellNum(r.loaHiCI[0], 2, sep)}, ${formatCellNum(r.loaHiCI[1], 2, sep)}]`] },
          { cells: ["Lower LoA (−1.96 SD)", formatCellNum(r.loaLo, 2, sep), `95% CI [${formatCellNum(r.loaLoCI[0], 2, sep)}, ${formatCellNum(r.loaLoCI[1], 2, sep)}]`] },
          { cells: ["Lin's Concordance (CCC)", formatCellNum(r.ccc, 3, sep), `Pearson r = ${formatCellNum(r.pearsonR, 3, sep)}`] },
          { cells: ["Proportional Bias Slope", formatCellNum(r.slope, 4, sep), `r = ${formatCellNum(r.rProp, 3, sep)}, ${formatCellPExpr(r.pProp, sep)}`] }
        ];
        return { headers, rows };
      }

      if (this.moduleId === "iramuteq" && r.classes) {
        const headers = ["Class", "Word / Lemma", "Freq (in / total)", "% in Class", "χ²", "p-value"];
        const rows = [];
        const showCls = this.state.activeClass ? r.classes.filter(c => c.id === this.state.activeClass) : r.classes;
        for (const cl of showCls) {
          cl.topWords.slice(0, 10).forEach((w, idx) => {
            rows.push({
              isHead: idx === 0,
              cells: [
                idx === 0 ? `${cl.label} (${cl.pct.toFixed(1)}%)` : "",
                w.word, `${w.freqIn} / ${w.freqTotal}`, `${formatCellNum(w.pctIn, 1, sep)}%`,
                formatCellNum(w.chi2, 2, sep), formatCellP(w.p, sep)
              ]
            });
          });
        }
        return { headers, rows };
      }
      return { headers: ["Metric", "Value"], rows: [] };
    }

    async handleAntiReviewerZip() {
      const mat = this.buildTableMatrix();
      const methodsText = global.BivecStudioCodegen.generateMethodsText(this.moduleId, this.state.outLang, this.state, this.lastResult || {});
      const rScript = global.BivecStudioCodegen.generateRScript(this.moduleId, this.state, this.lastResult || {});
      const pyScript = global.BivecStudioCodegen.generatePythonScript(this.moduleId, this.state, this.lastResult || {});
      const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
      const tblNumMap = { es: "Tabla 1", pt: "Tabela 1", en: "Table 1", fr: "Tableau 1", de: "Tabelle 1" };
      const res = await global.BivecStudioExport.exportAntiReviewerZip({
        moduleId: this.moduleId,
        outLang: this.state.outLang,
        toolUrl: typeof location !== "undefined" ? location.href.split("#")[0].split("?")[0] : undefined,
        baseName: `BIVEC_${this.moduleId}`,
        bundleTitle: `BIVEC Studio · ${this.moduleId.toUpperCase()}`,
        svgInfo: this.lastSvgInfo,
        tableNumber: tblNumMap[this.state.outLang] || "Table 1",
        tableTitle: `${this.moduleId.toUpperCase()} · ${(this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.fileName) || "BIVEC"}`,
        tableHeaders: mat.headers,
        tableRows: mat.rows.map(r => r.cells),
        tableNote: `Computed 100% locally in BIVEC Studio v21 (0 bytes uploaded).`,
        methodsText,
        citationApa: cites.apa,
        citations: cites,
        rScript,
        pyScript,
        datasetName: (this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.fileName) || "dataset",
        datasetRows: (this.state.dataset && this.state.dataset.nRows) || 0,
        rawDataFingerprint: (this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.rawBuffer) || this.state.corpusText || JSON.stringify(mat.rows)
      });
      if (res && !res.blockedByPaywall) {
        this.statusMsg = `✓ Anti-Reviewer #2 .zip downloaded (${(res.sizeBytes / 1024).toFixed(1)} KB · SHA-256: ${res.sha256.slice(0, 12)}…)`;
        this.renderDynamic();
      }
    }

    renderShell() {
      const t = this.t;
      this.root.innerHTML = `
        <div class="bvc-st-bar">
          <div class="bvc-st-bar-left">
            <label class="st-btn st-btn-primary" style="margin:0;">
              📂 ${esc(t.uploadBtn)}
              <input type="file" id="stFileInput" accept=".sav,.zsav,.xlsx,.csv,.tsv,.txt,.docx,.svg" hidden />
            </label>
            <button type="button" class="st-btn" id="stPasteBtn">📋 ${esc(t.pasteBtn)}</button>
            <select class="st-select" id="stDatasetSel" aria-label="${esc(t.loadDataset)}"></select>
            <button type="button" class="st-btn st-btn-sm" id="stExportSavBtn" title="${esc(t.exportSav)}">💾 .sav</button>
            <button type="button" class="st-btn st-btn-sm" id="stUndoBtn" title="Ctrl+Z">↩ ${esc(t.undo)}</button>
          </div>
          <div class="bvc-st-bar-right">
            <div class="st-seg" role="group" aria-label="Mode">
              <button type="button" id="stModeGuided" class="active">🧭 ${esc(t.modeGuided)}</button>
              <button type="button" id="stModeExpert">🔬 ${esc(t.modeExpert)}</button>
            </div>
            <label style="display:inline-flex;align-items:center;gap:.35rem;font-size:.76rem;font-weight:600;color:#475569;">
              🌐 ${esc(t.outLangLabel)}:
              <select class="st-select" id="stOutLangSel" style="min-height:32px;padding:.2rem .45rem;">
                <option value="en"${this.state.outLang==="en"?" selected":""}>English (PubMed)</option>
                <option value="es"${this.state.outLang==="es"?" selected":""}>Español</option>
                <option value="pt"${this.state.outLang==="pt"?" selected":""}>Português</option>
                <option value="fr"${this.state.outLang==="fr"?" selected":""}>Français</option>
                <option value="de"${this.state.outLang==="de"?" selected":""}>Deutsch</option>
              </select>
            </label>
          </div>
        </div>

        <div id="stBanners"></div>

        <div class="bvc-st-grid">
          <aside class="bvc-st-panel" id="stControls"></aside>
          <section class="bvc-st-panel" id="stOutput"></section>
        </div>

        <div class="st-modal-bg" id="stPasteModal" role="dialog" aria-modal="true">
          <div class="st-modal">
            <h3 style="margin:0 0 .35rem;font-size:1rem;color:#142B47;">${esc(t.pasteTitle)}</h3>
            <textarea id="stPasteArea" placeholder="group&#9;score&#10;Control&#9;14.2&#10;Treatment&#9;9.8"></textarea>
            <div style="display:flex;justify-content:flex-end;gap:.5rem;">
              <button type="button" class="st-btn" id="stPasteCancel">${esc(t.cancel)}</button>
              <button type="button" class="st-btn st-btn-primary" id="stPasteApply">${esc(t.pasteApply)}</button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector("#stFileInput").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) this.handleFileUpload(e.target.files[0]);
        e.target.value = "";
      });
      this.root.querySelector("#stPasteBtn").addEventListener("click", () => {
        this.root.querySelector("#stPasteModal").classList.add("open");
        this.root.querySelector("#stPasteArea").focus();
      });
      this.root.querySelector("#stPasteCancel").addEventListener("click", () => {
        this.root.querySelector("#stPasteModal").classList.remove("open");
      });
      this.root.querySelector("#stPasteApply").addEventListener("click", () => {
        const val = this.root.querySelector("#stPasteArea").value;
        this.root.querySelector("#stPasteModal").classList.remove("open");
        this.handlePasteApply(val);
      });
      this.root.querySelector("#stDatasetSel").addEventListener("change", (e) => {
        if (e.target.value) this.loadRegistryDataset(e.target.value);
      });
      this.root.querySelector("#stExportSavBtn").addEventListener("click", () => {
        if (this.state.dataset && this.state.dataset.rows && this.state.dataset.rows.length) {
          const blob = global.BivecStudioIO.exportSavBlob(this.state.dataset);
          global.BivecStudioExport.triggerDownload(blob, `bivec_${this.moduleId}_clean.sav`);
        }
      });
      this.root.querySelector("#stUndoBtn").addEventListener("click", () => this.undo());
      this.root.querySelector("#stModeGuided").addEventListener("click", () => {
        this.state.expertMode = false;
        this.root.querySelector("#stModeGuided").classList.add("active");
        this.root.querySelector("#stModeExpert").classList.remove("active");
        this.renderDynamic();
      });
      this.root.querySelector("#stModeExpert").addEventListener("click", () => {
        this.state.expertMode = true;
        this.root.querySelector("#stModeExpert").classList.add("active");
        this.root.querySelector("#stModeGuided").classList.remove("active");
        this.renderDynamic();
      });
      this.root.querySelector("#stOutLangSel").addEventListener("change", (e) => {
        this.pushUndo();
        this.state.outLang = e.target.value;
        this.recomputeAndRender();
      });
    }

    renderDynamic() {
      const t = this.t;
      // 1. Update dataset selector options
      const sel = this.root.querySelector("#stDatasetSel");
      const compat = this.compatibleDatasets();
      sel.innerHTML = `<option value="">🧪 ${esc(t.loadDataset)} (${compat.length})</option>` + compat.map(d => {
        const info = (d.i18n && d.i18n[this.lang]) || (d.i18n && d.i18n.en) || { name: d.id };
        return `<option value="${esc(d.id)}"${this.state.activeDatasetId === d.id ? " selected" : ""}>${esc(info.name)} [${esc(d.license)}]</option>`;
      }).join("");
      this.root.querySelector("#stUndoBtn").disabled = this.history.length === 0;
      this.root.querySelector("#stExportSavBtn").style.display = (this.state.dataset && this.state.dataset.rows && this.state.dataset.rows.length) ? "" : "none";

      // 2. Render Banners
      const bEl = this.root.querySelector("#stBanners");
      let banners = "";
      const meta = (this.state.dataset && this.state.dataset.meta) || {};
      if (meta.registryEntry) {
        const info = (meta.registryEntry.i18n && meta.registryEntry.i18n[this.lang]) || meta.registryEntry.i18n.en;
        banners += `<div class="bvc-st-banner info"><div><strong>🧪 ${esc(info.name)}</strong> · ${esc(info.desc)}<br><span style="font-size:.75rem;opacity:.88;">${esc(meta.registryEntry.parityNote || "")}</span></div><span class="bvc-st-badge">${esc(meta.registryEntry.license)}</span></div>`;
      }
      if (meta.source === "sav") {
        const imp = meta.missingImpact ? ` · <strong>${esc(meta.missingImpact.label)}</strong>: ${meta.missingImpact.cleanMean} (clean) vs ${meta.missingImpact.uncleanedMean} (uncleaned)` : "";
        banners += `<div class="bvc-st-banner ok"><div>✓ <strong>${esc(t.savBanner)}</strong> (${meta.userMissingExcluded || 0} excluded${imp})</div><span class="bvc-st-badge">SPSS .SAV</span></div>`;
      }
      if (meta.bivecProfile) {
        banners += `<div class="bvc-st-banner ok"><div>🔗 <strong>${esc(t.bivecBridge)}</strong> (${esc(meta.bivecProfile.toUpperCase())})</div></div>`;
      }
      if (this.moduleId === "iramuteq" && this.lastResult && this.lastResult.totalSegments > 0) {
        const warn = this.lastResult.retentionWarning;
        banners += `<div class="bvc-st-banner ${warn ? "warn" : "ok"}"><div>${warn ? "⚠️" : "✓"} <strong>${this.lastResult.retentionPct.toFixed(1)}% UCE</strong> (${this.lastResult.classifiedCount}/${this.lastResult.totalSegments}) — ${esc(warn ? t.retentionWarn : t.retentionOk)}</div></div>`;
      }
      if (this.statusMsg) {
        banners += `<div class="bvc-st-banner info"><div>${esc(this.statusMsg)}</div></div>`;
      }
      bEl.innerHTML = banners;

      // 3. Render Left Controls Panel
      this.renderControls();

      // 4. Render Right Output Canvas (4 Editorial Tabs)
      this.renderOutput();
    }

    renderControls() {
      const el = this.root.querySelector("#stControls");
      const t = this.t;
      const ds = this.state.dataset || { columns: [], schema: {}, nRows: 0 };
      const o = this.state.opts;
      const cols = ds.columns.filter(c => ds.schema[c] && ds.schema[c].type !== "id");
      const numCols = cols.filter(c => ds.schema[c].type === "numeric" || ds.schema[c].type === "binary");
      const catCols = cols.filter(c => ds.schema[c].type === "categorical" || ds.schema[c].type === "binary");

      const makeSelect = (id, label, list, current, allowNone) => `
        <div class="st-field">
          <label for="${id}">${esc(label)}</label>
          <select id="${id}">
            ${allowNone ? `<option value="">—</option>` : ""}
            ${list.map(c => `<option value="${esc(c)}"${current === c ? " selected" : ""}>${esc((ds.schema[c] && ds.schema[c].label) || c)} (${esc(ds.schema[c] ? ds.schema[c].type : "")})</option>`).join("")}
          </select>
        </div>`;

      const makeChipList = (cls, label, list, selectedArr) => `
        <div class="st-field">
          <label>${esc(label)}</label>
          <div class="st-col-list">
            ${list.map(c => {
              const info = ds.schema[c] || { type: "categorical", label: c, spark: [] };
              const chk = (selectedArr || []).includes(c);
              const sparkHtml = info.spark && info.spark.length
                ? `<span class="st-spark">${info.spark.map(h => `<span style="height:${Math.max(2, Math.round(h * 14))}px"></span>`).join("")}</span>`
                : `<span style="font-size:.69rem;color:#64748B;">${info.nUnique || ""}</span>`;
              return `<label class="st-col-chip${chk ? " checked" : ""}">
                <span style="display:inline-flex;align-items:center;gap:.4rem;min-width:0;">
                  <input type="checkbox" class="${cls}" value="${esc(c)}"${chk ? " checked" : ""} />
                  <span class="st-type-dot st-type-${esc(info.type)}"></span>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(info.label)}</span>
                </span>
                ${sparkHtml}
              </label>`;
            }).join("")}
          </div>
        </div>`;

      let html = `<h2><span>${esc((ds.meta && ds.meta.fileName) || "Controls")}</span><span style="font-size:.73rem;color:#64748B;font-weight:500;">N = ${ds.nRows || (this.lastResult && this.lastResult.docsCount) || 0}</span></h2>`;

      if (this.moduleId === "table1") {
        html += makeSelect("ctlGroup", t.colGroup, catCols, o.groupCol, true);
        html += makeChipList("ctlVarChk", t.colVars, cols.filter(c => c !== o.groupCol && ds.schema[c].type !== "text"), o.vars);
        html += `<label class="st-check"><input type="checkbox" id="ctlConsort"${o.consortMode ? " checked" : ""}/><span>${esc(t.consortToggle)}</span></label>`;
      } else if (this.moduleId === "bioplot") {
        html += makeSelect("ctlGroup", t.colGroup, catCols.length ? catCols : cols, o.groupCol, false);
        html += makeSelect("ctlValue", t.colValue, numCols.length ? numCols : cols, o.valueCol, false);
        html += `<div class="st-field"><label for="ctlStyle">${esc(t.styleLabel)}</label><select id="ctlStyle">
          <option value="violin"${o.plotStyle==="violin"?" selected":""}>Violin + Box + Points</option>
          <option value="box"${o.plotStyle==="box"?" selected":""}>Box + Individual Points</option>
          <option value="bar"${o.plotStyle==="bar"?" selected":""}>Bar (Mean ± SD) + Points</option>
          <option value="superplot"${o.plotStyle==="superplot"?" selected":""}>SuperPlot (Replicates)</option>
        </select></div>`;
        html += makeSelect("ctlRep", t.colReplicate, catCols.filter(c => c !== o.groupCol), o.replicateCol, true);
        html += `<label class="st-check"><input type="checkbox" id="ctlBrackets"${o.showBrackets ? " checked" : ""}/><span>${esc(t.bracketsToggle)}</span></label>`;
        html += `<label class="st-check"><input type="checkbox" id="ctlPoints"${o.showPoints ? " checked" : ""}/><span>${esc(t.pointsToggle)}</span></label>`;
        if (this.state.expertMode) {
          html += `<div class="st-field"><label for="ctlTestMode">${esc(t.testModeLabel)}</label><select id="ctlTestMode">
            <option value="auto"${o.testMode==="auto"?" selected":""}>Auto (Shapiro-Wilk)</option>
            <option value="param"${o.testMode==="param"?" selected":""}>Parametric (Welch / ANOVA)</option>
            <option value="nonparam"${o.testMode==="nonparam"?" selected":""}>Non-parametric (Mann-Whitney / Kruskal)</option>
          </select></div>`;
          html += `<div class="st-field"><label for="ctlAdj">${esc(t.adjLabel)}</label><select id="ctlAdj">
            <option value="holm"${o.adjMethod==="holm"?" selected":""}>Holm-Bonferroni</option>
            <option value="bh"${o.adjMethod==="bh"?" selected":""}>Benjamini-Hochberg (FDR)</option>
            <option value="bonferroni"${o.adjMethod==="bonferroni"?" selected":""}>Bonferroni</option>
            <option value="none"${o.adjMethod==="none"?" selected":""}>Unadjusted</option>
          </select></div>`;
          html += `<div class="st-field"><label for="ctlBMode">Bracket label</label><select id="ctlBMode">
            <option value="stars"${o.bracketMode==="stars"?" selected":""}>Stars (* / ** / ***)</option>
            <option value="pval"${o.bracketMode==="pval"?" selected":""}>Exact p-value</option>
          </select></div>`;
        }
      } else if (this.moduleId === "roc") {
        html += makeSelect("ctlOutcome", t.colOutcome, cols, o.outcomeCol, false);
        html += makeChipList("ctlMarkerChk", t.colMarkers, numCols.filter(c => c !== o.outcomeCol), o.markers);
        html += `<label class="st-check"><input type="checkbox" id="ctlPaired"${o.paired ? " checked" : ""}/><span>${esc(t.pairedToggle)}</span></label>`;
      } else if (this.moduleId === "km") {
        html += makeSelect("ctlTime", t.colTime, numCols, o.timeCol, false);
        html += makeSelect("ctlEvent", t.colEvent, cols, o.eventCol, false);
        html += makeSelect("ctlGroup", t.colGroup, catCols, o.groupCol, true);
        html += `<label class="st-check"><input type="checkbox" id="ctlCI"${o.showCI ? " checked" : ""}/><span>${esc(t.ciToggle)}</span></label>`;
        html += `<label class="st-check"><input type="checkbox" id="ctlCens"${o.showCensors ? " checked" : ""}/><span>${esc(t.censorToggle)}</span></label>`;
        if (this.state.expertMode) {
          html += `<div class="st-field"><label for="ctlConfType">${esc(t.confTypeLabel)}</label><select id="ctlConfType">
            <option value="log-log"${o.confType==="log-log"?" selected":""}>log-log (Kalbfleisch-Prentice / NEJM)</option>
            <option value="log"${o.confType==="log"?" selected":""}>log (R survival default)</option>
          </select></div>`;
        }
      } else if (this.moduleId === "bland_altman") {
        html += makeSelect("ctlMethA", t.colMethodA, numCols, o.methodA, false);
        html += makeSelect("ctlMethB", t.colMethodB, numCols, o.methodB, false);
        html += `<label class="st-check"><input type="checkbox" id="ctlPropBias"${o.showPropBias ? " checked" : ""}/><span>${esc(t.propBiasToggle)}</span></label>`;
        if (this.state.expertMode) {
          html += `<div class="st-field"><label for="ctlBaMode">${esc(t.baModeLabel)}</label><select id="ctlBaMode">
            <option value="difference"${o.baMode==="difference"?" selected":""}>Absolute Difference (A − B)</option>
            <option value="percent"${o.baMode==="percent"?" selected":""}>Percent Difference (%)</option>
            <option value="log_ratio"${o.baMode==="log_ratio"?" selected":""}>Log10 Ratio (A / B)</option>
          </select></div>`;
        }
      } else if (this.moduleId === "iramuteq") {
        if (!this.state.corpusText && cols.length) {
          html += makeSelect("ctlTextCol", t.textColLabel, cols, o.textCol, false);
          html += makeChipList("ctlMetaChk", t.metaColsLabel, catCols, o.metaCols);
        }
        html += `<div class="st-field"><label for="ctlK">${esc(t.kClassesLabel)}: <strong>${o.k}</strong></label><input type="range" id="ctlK" min="2" max="6" value="${o.k}" style="width:100%;"/></div>`;
        if (this.state.expertMode) {
          html += `<div class="st-field"><label for="ctlSegSize">${esc(t.segSizeLabel)}</label><input type="number" id="ctlSegSize" min="15" max="80" value="${o.segSize}"/></div>`;
        }
      }

      el.innerHTML = html;

      // Bind reactive handlers (no "Calculate" button!)
      const bindSel = (id, key) => {
        const node = el.querySelector("#" + id);
        if (node) node.addEventListener("change", () => { this.pushUndo(); this.state.opts[key] = node.value; this.recomputeAndRender(); });
      };
      const bindChk = (id, key) => {
        const node = el.querySelector("#" + id);
        if (node) node.addEventListener("change", () => { this.pushUndo(); this.state.opts[key] = node.checked; this.recomputeAndRender(); });
      };
      const bindMulti = (cls, key) => {
        el.querySelectorAll("." + cls).forEach(cb => cb.addEventListener("change", () => {
          this.pushUndo();
          this.state.opts[key] = Array.from(el.querySelectorAll("." + cls + ":checked")).map(x => x.value);
          this.recomputeAndRender();
        }));
      };

      bindSel("ctlGroup", "groupCol");
      bindSel("ctlValue", "valueCol");
      bindSel("ctlRep", "replicateCol");
      bindSel("ctlStyle", "plotStyle");
      bindSel("ctlTestMode", "testMode");
      bindSel("ctlAdj", "adjMethod");
      bindSel("ctlBMode", "bracketMode");
      bindSel("ctlOutcome", "outcomeCol");
      bindSel("ctlTime", "timeCol");
      bindSel("ctlEvent", "eventCol");
      bindSel("ctlConfType", "confType");
      bindSel("ctlMethA", "methodA");
      bindSel("ctlMethB", "methodB");
      bindSel("ctlBaMode", "baMode");
      bindSel("ctlTextCol", "textCol");

      bindChk("ctlConsort", "consortMode");
      bindChk("ctlBrackets", "showBrackets");
      bindChk("ctlPoints", "showPoints");
      bindChk("ctlPaired", "paired");
      bindChk("ctlCI", "showCI");
      bindChk("ctlCens", "showCensors");
      bindChk("ctlPropBias", "showPropBias");

      bindMulti("ctlVarChk", "vars");
      bindMulti("ctlMarkerChk", "markers");
      bindMulti("ctlMetaChk", "metaCols");

      const ctlK = el.querySelector("#ctlK");
      if (ctlK) ctlK.addEventListener("input", () => { this.pushUndo(); this.state.opts.k = Number(ctlK.value); this.state.activeClass = null; this.recomputeAndRender(); });
      const ctlSeg = el.querySelector("#ctlSegSize");
      if (ctlSeg) ctlSeg.addEventListener("change", () => { this.pushUndo(); this.state.opts.segSize = Math.max(15, Math.min(80, Number(ctlSeg.value) || 36)); this.recomputeAndRender(); });
    }

    renderOutput() {
      const el = this.root.querySelector("#stOutput");
      const t = this.t;
      const o = this.state.opts;
      const tab = this.state.activeTab;

      const tabsHtml = `
        <div class="st-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="${tab==="figure"}" class="st-tab${tab==="figure"?" active":""}" data-tab="figure">📊 ${esc(t.tabFigure)}</button>
          <button type="button" role="tab" aria-selected="${tab==="table"}" class="st-tab${tab==="table"?" active":""}" data-tab="table">📋 ${esc(t.tabTable)}</button>
          <button type="button" role="tab" aria-selected="${tab==="methods"}" class="st-tab${tab==="methods"?" active":""}" data-tab="methods">✍️ ${esc(t.tabMethods)}</button>
          <button type="button" role="tab" aria-selected="${tab==="code"}" class="st-tab${tab==="code"?" active":""}" data-tab="code">💻 ${esc(t.tabCode)}</button>
        </div>`;

      let bodyHtml = "";
      if (!this.lastResult || this.lastResult.error) {
        bodyHtml = `<p style="color:#64748B;font-size:.9rem;padding:1.5rem;text-align:center;">${esc((this.lastResult && this.lastResult.error) || t.noData)}</p>`;
      } else if (tab === "figure") {
        if (this.lastSvgInfo) {
          const pf = this.lastSvgInfo.preflight;
          const presets = Object.values(global.BivecStudioCharts.JOURNAL_PRESETS);
          bodyHtml += `<div class="st-stage" id="stMainSvgStage">${this.lastSvgInfo.svg}</div>`;
          // Voyant-style Linked 4-Panel view for IRaMuTeQ / Reinert!
          if (this.moduleId === "iramuteq" && this.lastResult.classes) {
            const cls = this.lastResult.classes;
            const act = this.state.activeClass;
            const selClasses = act ? cls.filter(c => c.id === act) : cls;
            const quotes = [].concat(...selClasses.map(c => c.quotes.slice(0, act ? 8 : 2).map(q => Object.assign({ classLabel: c.label, classId: c.id }, q))));
            bodyHtml += `<div class="st-voyant-grid">
              <div>
                <div class="st-stage" id="stAfcStage">${this.lastAfcSvgInfo ? this.lastAfcSvgInfo.svg : ""}</div>
              </div>
              <div>
                <div class="st-class-pills">
                  <button type="button" class="st-class-pill${!act ? " active" : ""}" data-cls-pick="">${esc(t.allClasses)}</button>
                  ${cls.map(c => `<button type="button" class="st-class-pill${act === c.id ? " active" : ""}" data-cls-pick="${c.id}">${esc(c.label)} (${c.pct.toFixed(0)}%)</button>`).join("")}
                </div>
                <div style="font-size:.76rem;font-weight:700;color:#475569;margin-bottom:.45rem;">${esc(t.quotesTitle)}</div>
                <div style="max-height:300px;overflow-y:auto;">
                  ${quotes.map(q => {
                    let txt = esc(q.text);
                    q.hits.forEach(w => { txt = txt.replace(new RegExp("\\b(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")\\b", "gi"), "<mark>$1</mark>"); });
                    const quoteStr = `[${q.docId}, ${q.classLabel}, χ²=${q.score}] "${q.text}"`;
                    return `<div class="st-quote-card">
                      <div class="st-quote-meta"><span><strong>${esc(q.classLabel)}</strong> · ${esc(q.docId)} ${esc(q.stars.slice(0, 3).join(" "))} · χ²=${q.score}</span><button type="button" class="st-ov-btn" data-copy-q="${esc(quoteStr)}">📋</button></div>
                      <div>${txt}</div>
                    </div>`;
                  }).join("")}
                </div>
              </div>
            </div>`;
          }
          // Pre-Print Scientific Lab Bar
          bodyHtml += `<div class="st-preprint">
            <strong>🔬 ${esc(t.preprintTitle)}:</strong>
            <select class="st-select" id="stPresetSel" style="min-height:30px;padding:.18rem .45rem;font-size:.75rem;">
              ${presets.map(p => `<option value="${p.id}"${o.presetId === p.id ? " selected" : ""}>${esc(p.label)}</option>`).join("")}
            </select>
            <select class="st-select" id="stPalSel" style="min-height:30px;padding:.18rem .45rem;font-size:.75rem;">
              <option value="okabe"${o.palette==="okabe"?" selected":""}>Okabe-Ito (Colorblind-Safe)</option>
              <option value="nature"${o.palette==="nature"?" selected":""}>Nature / Science</option>
              <option value="lancet"${o.palette==="lancet"?" selected":""}>The Lancet</option>
              <option value="viridis"${o.palette==="viridis"?" selected":""}>Viridis</option>
              <option value="bw"${o.palette==="bw"?" selected":""}>Grayscale Print</option>
            </select>
            <select class="st-select" id="stCbSel" style="min-height:30px;padding:.18rem .45rem;font-size:.75rem;" aria-label="${esc(t.cbLabel)}">
              <option value="normal"${o.colorblind==="normal"?" selected":""}>👁 ${esc(t.cbNormal)}</option>
              <option value="deuter"${o.colorblind==="deuter"?" selected":""}>👁 ${esc(t.cbDeuter)}</option>
              <option value="protan"${o.colorblind==="protan"?" selected":""}>👁 ${esc(t.cbProtan)}</option>
              <option value="tritan"${o.colorblind==="tritan"?" selected":""}>👁 ${esc(t.cbTritan)}</option>
              <option value="bw"${o.colorblind==="bw"?" selected":""}>🖨 ${esc(t.cbBw)}</option>
            </select>
            <span class="st-preflight ${pf.ok ? "ok" : "warn"}">${pf.ok ? "✓" : "⚠"} ${pf.effectivePt} pt · ${esc(pf.ok ? t.preflightOk : t.preflightWarn)}</span>
          </div>`;
        } else {
          bodyHtml = `<p style="color:#64748B;font-size:.86rem;">${esc(t.noData)}</p>`;
        }
      } else if (tab === "table") {
        const mat = this.buildTableMatrix();
        bodyHtml = `<div class="st-tbl-wrap"><table class="st-pub-tbl" id="stPubTable">
          <thead><tr>${mat.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>
            ${mat.rows.map(row => {
              const cls = row.isSub ? "st-row-sub" : (row.isHead ? "st-row-head" : "");
              return `<tr class="${cls}">${row.cells.map((c, ci) => {
                let extra = "";
                if (this.moduleId === "table1" && ci === 0 && row.varName && row.mode) {
                  const nextM = row.mode === "param" ? "nonparam" : "param";
                  extra = `<button type="button" class="st-ov-btn" data-ov-var="${esc(row.varName)}" data-ov-next="${nextM}" title="Shapiro-Wilk p=${formatCellP(row.shapiroP, ".")}">${row.mode === "param" ? "→ Med [IQR]" : "→ Mean ± SD"}</button>`;
                }
                return `<td>${esc(c)}${extra}</td>`;
              }).join("")}</tr>`;
            }).join("")}
          </tbody>
        </table></div>`;
      } else if (tab === "methods") {
        const mText = global.BivecStudioCodegen.generateMethodsText(this.moduleId, this.state.outLang, this.state, this.lastResult);
        const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
        bodyHtml = `
          <div class="st-methods-box" id="stMethodsBox">${esc(mText)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:1rem;">
            <button type="button" class="st-btn st-btn-sm" id="stCopyMethodsBtn">📋 ${esc(t.copyMethods)}</button>
            <button type="button" class="st-btn st-btn-sm" id="stCopyApaBtn">📖 ${esc(t.copyApa)}</button>
            <button type="button" class="st-btn st-btn-sm" id="stCopyVanBtn">${esc(t.copyVan)}</button>
            <button type="button" class="st-btn st-btn-sm" id="stCopyBibBtn">${esc(t.copyBib)}</button>
          </div>
          <div style="font-size:.78rem;color:#475569;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;padding:.72rem .85rem;">
            <strong>APA 7:</strong> ${esc(cites.apa)}
          </div>`;
      } else if (tab === "code") {
        const rCode = global.BivecStudioCodegen.generateRScript(this.moduleId, this.state, this.lastResult);
        const pyCode = global.BivecStudioCodegen.generatePythonScript(this.moduleId, this.state, this.lastResult);
        bodyHtml = `<div class="st-code-grid">
          <div class="st-code-card">
            <div class="st-code-hd"><span>R Studio (.R)</span><button type="button" class="st-btn st-btn-sm" id="stCopyRBtn" style="min-height:26px;">📋 ${esc(t.copyR)}</button></div>
            <pre class="st-code-pre" id="stRPre">${esc(rCode)}</pre>
          </div>
          <div class="st-code-card">
            <div class="st-code-hd"><span>Python (.py · SciPy)</span><button type="button" class="st-btn st-btn-sm" id="stCopyPyBtn" style="min-height:26px;">📋 ${esc(t.copyPy)}</button></div>
            <pre class="st-code-pre" id="stPyPre">${esc(pyCode)}</pre>
          </div>
        </div>`;
      }

      // Export action strip + persistent scientific trust footer
      const exportStrip = `
        <div class="st-export-row">
          ${this.lastSvgInfo ? `<button type="button" class="st-btn st-btn-sm" id="stDlPngFree">🖼 ${esc(t.dlPngFree)}</button>` : ""}
          ${this.lastSvgInfo ? `<button type="button" class="st-btn st-btn-sm" id="stDlSvgFree">📐 ${esc(t.dlSvgFree)}</button>` : ""}
          <button type="button" class="st-btn st-btn-sm" id="stCopyTblFree">📋 ${esc(t.copyTable)}</button>
          <button type="button" class="st-btn st-btn-ok" id="stDlZipPro">📦 ${esc(t.dlZipPro)}</button>
          <button type="button" class="st-btn st-btn-sm" id="stProformaBtn">📄 ${esc(t.proformaBtn)}</button>
        </div>
        <div class="st-cite-bar">
          <span>🔒 ${esc(t.zeroUpload)} · ✓ ${esc(t.verifiedParity)}</span>
          <button type="button" class="st-ov-btn" id="stQuickCiteBtn">📖 ${esc(t.copyApa)}</button>
        </div>`;

      el.innerHTML = tabsHtml + bodyHtml + exportStrip;

      // Bind tab switching
      el.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
        this.state.activeTab = b.getAttribute("data-tab");
        this.renderOutput();
      }));

      // Bind Pre-Print selectors
      const bindPre = (id, key) => {
        const n = el.querySelector("#" + id);
        if (n) n.addEventListener("change", () => { this.pushUndo(); this.state.opts[key] = n.value; this.recomputeAndRender(); });
      };
      bindPre("stPresetSel", "presetId");
      bindPre("stPalSel", "palette");
      bindPre("stCbSel", "colorblind");

      // Bind Table 1 per-row param/nonparam override
      el.querySelectorAll("[data-ov-var]").forEach(b => b.addEventListener("click", () => {
        this.pushUndo();
        this.state.opts.rowOverrides[b.getAttribute("data-ov-var")] = b.getAttribute("data-ov-next");
        this.recomputeAndRender();
      }));

      // Bind Voyant-style interactive Reinert class clicks (both SVG branches/dots AND class pills!)
      el.querySelectorAll("[data-class-id], [data-cls-pick]").forEach(n => n.addEventListener("click", () => {
        const raw = n.getAttribute("data-class-id") || n.getAttribute("data-cls-pick");
        const val = raw ? Number(raw) : null;
        this.state.activeClass = (this.state.activeClass === val && n.hasAttribute("data-class-id")) ? null : val;
        this.recomputeAndRender();
      }));

      el.querySelectorAll("[data-copy-q]").forEach(b => b.addEventListener("click", () => {
        if (global.BivecCopy) global.BivecCopy(b.getAttribute("data-copy-q"), b, "✓");
      }));

      // Export handlers
      const btnPng = el.querySelector("#stDlPngFree");
      if (btnPng) btnPng.addEventListener("click", () => global.BivecStudioExport.downloadFreePng(this.lastSvgInfo, `bivec_${this.moduleId}_150dpi.png`));
      const btnSvg = el.querySelector("#stDlSvgFree");
      if (btnSvg) btnSvg.addEventListener("click", () => global.BivecStudioExport.downloadFreeSvg(this.lastSvgInfo, `bivec_${this.moduleId}_boomerang.svg`));
      const btnCopyTbl = el.querySelector("#stCopyTblFree");
      if (btnCopyTbl) btnCopyTbl.addEventListener("click", () => {
        const mat = this.buildTableMatrix();
        const tsv = [mat.headers.join("\t")].concat(mat.rows.map(r => r.cells.join("\t"))).join("\n");
        if (global.BivecCopy) global.BivecCopy(tsv, btnCopyTbl);
      });
      const btnZip = el.querySelector("#stDlZipPro");
      if (btnZip) btnZip.addEventListener("click", () => this.handleAntiReviewerZip());
      const btnProf = el.querySelector("#stProformaBtn");
      if (btnProf) btnProf.addEventListener("click", () => {
        if (global.BivecPaywall && typeof global.BivecPaywall.downloadProformaPdf === "function") {
          global.BivecPaywall.downloadProformaPdf({
            plan: "study_pass",
            suiteName: `BIVEC Studio · Anti-Reviewer #2 Publication Kit (${this.moduleId.toUpperCase()})`,
            country: this.lang.toUpperCase()
          });
        }
      });

      const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
      const bindCopy = (id, text) => {
        const b = el.querySelector("#" + id);
        if (b && global.BivecCopy) b.addEventListener("click", () => global.BivecCopy(text, b));
      };
      bindCopy("stQuickCiteBtn", cites.apa);
      bindCopy("stCopyApaBtn", cites.apa);
      bindCopy("stCopyVanBtn", cites.vancouver);
      bindCopy("stCopyBibBtn", cites.bibtex);
      const mBox = el.querySelector("#stMethodsBox");
      if (mBox) bindCopy("stCopyMethodsBtn", mBox.textContent);
      const rPre = el.querySelector("#stRPre");
      if (rPre) bindCopy("stCopyRBtn", rPre.textContent);
      const pyPre = el.querySelector("#stPyPre");
      if (pyPre) bindCopy("stCopyPyBtn", pyPre.textContent);
    }
  }

  global.BivecStudioBoot = function (selector, moduleId, lang) {
    const el = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (!el) return null;
    const app = new BivecStudioApp(el, moduleId, lang);
    global.__bivecStudioApp = app;
    return app;
  };
})(typeof window !== "undefined" ? window : globalThis);

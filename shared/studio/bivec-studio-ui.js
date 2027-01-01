/* BIVEC Studio v27.0 — Calma Visual Split-Screen Workspace (5 Languages · Zero Leaks · Plain Verdicts · Mobile-First) */
(function (global) {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function tpl(str, vars) {
    return String(str || "").replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ""));
  }

  function formatCellP(p, sep) {
    if (!Number.isFinite(p)) return "—";
    if (p < 0.001) return "< 0" + sep + "001";
    const s = p.toFixed(3);
    return sep === "," ? s.replace(".", ",") : s;
  }

  function formatCellPExpr(p, sep) {
    const s = formatCellP(p, sep);
    return s.startsWith("<") ? ("p " + s) : ("p = " + s);
  }

  function formatCellNum(v, d, sep) {
    if (!Number.isFinite(v)) return "—";
    const s = v.toFixed(d == null ? 2 : d);
    return sep === "," ? s.replace(".", ",") : s;
  }

  const _auxLoaded = {};
  function ensureAuxScript(src, globalKey, onReady) {
    if (global[globalKey]) return true;
    if (typeof document === "undefined") return false;
    if (_auxLoaded[globalKey]) {
      if (typeof onReady === "function") _auxLoaded[globalKey].push(onReady);
      return false;
    }
    _auxLoaded[globalKey] = typeof onReady === "function" ? [onReady] : [];
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = function () {
      const cbs = _auxLoaded[globalKey] || [];
      _auxLoaded[globalKey] = [];
      cbs.forEach(fn => { try { fn(); } catch {} });
    };
    document.head.appendChild(s);
    return false;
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
        activeTab: moduleId === "table1" ? "table" : "figure",
        activeDatasetId: "",
        dataset: null,
        corpusText: "",
        activeClass: null,
        advOpen: false,
        preprintOpen: false,
        opts: {
          presetId: "nature_2",
          palette: "okabe",
          colorblind: "normal",
          fontScale: 1,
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
      this.activeXlsxBuffer = null;
      this.colFilter = {};
      this.colScrollTop = {};
      this.likertFoldOpen = {};
      this.lastResult = null;
      this.lastSvgInfo = null;
      this.lastAfcSvgInfo = null;
      this.lastSimSvgInfo = null;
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
        const actPill = document.querySelector(".st-mod-link.active");
        if (actPill && actPill.scrollIntoView) actPill.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
      } catch {}
      try {
        const resp = await fetch("/datasets/registry.json");
        const reg = await resp.json();
        this.registry = (reg && reg.datasets) || [];
      } catch {
        this.registry = [];
      }
      const defaultMap = {
        table1: "clinical_trial",
        bioplot: "palmer_penguins",
        roc: "uci_heart",
        km: "ncctg_lung",
        bland_altman: "bland_altman_pefr",
        iramuteq: "nursing_corpus"
      };
      this.defaultDatasetId = defaultMap[this.moduleId] || (this.registry[0] && this.registry[0].id);

      let urlDatasetId = "";
      try {
        const qDs = new URLSearchParams(location.search).get("dataset");
        if (qDs && this.compatibleDatasets().some(d => d.id === qDs)) urlDatasetId = qDs;
      } catch {}

      if (urlDatasetId) {
        await this.loadRegistryDataset(urlDatasetId);
      } else if (!this.restoreUserFileFromSession()) {
        if (this.defaultDatasetId) await this.loadRegistryDataset(this.defaultDatasetId);
      }

      window.addEventListener("bivec:entitlement-unlocked", () => {
        try {
          if (sessionStorage.getItem("bivec:pending_studio_zip") === this.moduleId) {
            sessionStorage.removeItem("bivec:pending_studio_zip");
            this.handleAntiReviewerZip();
          }
        } catch {}
      });
    }

    saveUserFileToSession() {
      try {
        if (typeof sessionStorage === "undefined") return;
        let payload = null;
        if (this.state.corpusText) {
          payload = { corpusText: this.state.corpusText, fileName: (this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.fileName) || "corpus.txt" };
        } else if (this.state.dataset && this.state.dataset.columns && this.state.dataset.rows) {
          const cols = this.state.dataset.columns;
          const m = this.state.dataset.meta || {};
          const grid = this.state.dataset.rows.map(r => cols.map(c => (r[c] == null ? "" : r[c])));
          payload = {
            columns: cols,
            grid,
            meta: {
              source: m.source,
              fileName: m.fileName,
              sheetNames: m.sheetNames,
              activeSheet: m.activeSheet,
              variableLabels: m.variableLabels,
              valueLabels: m.valueLabels,
              missingCodes: m.missingCodes,
              measures: m.measures,
              bivecProfile: m.bivecProfile,
              userMissingExcluded: m.userMissingExcluded,
              missingImpact: m.missingImpact
            }
          };
        }
        if (!payload) return;
        const raw = JSON.stringify(payload);
        if (raw.length <= 4200000) {
          sessionStorage.setItem("bivec:studio_user_file", raw);
        } else {
          // Clear stale previous file so switching tabs never resurrects an older dataset!
          this.clearUserFileSession();
        }
      } catch {
        this.clearUserFileSession();
      }
    }

    clearUserFileSession() {
      try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("bivec:studio_user_file"); } catch {}
    }

    restoreUserFileFromSession() {
      try {
        if (typeof sessionStorage === "undefined") return false;
        const raw = sessionStorage.getItem("bivec:studio_user_file");
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.corpusText) {
          if (this.moduleId !== "iramuteq") return false;
          this.history = [];
          this.activeXlsxBuffer = null;
          this.state.activeDatasetId = "";
          this.state.corpusText = parsed.corpusText;
          this.state.dataset = { columns: [], rows: [], nRows: 0, schema: {}, meta: { source: "session", fileName: parsed.fileName || "corpus.txt" } };
          this.recomputeAndRender();
          return true;
        }
        if (parsed && Array.isArray(parsed.columns)) {
          let rows = null;
          if (Array.isArray(parsed.grid) && parsed.grid.length) {
            const cols = parsed.columns;
            rows = parsed.grid.map(arr => {
              const obj = {};
              for (let i = 0; i < cols.length; i++) obj[cols[i]] = arr[i] == null ? "" : arr[i];
              return obj;
            });
          } else if (Array.isArray(parsed.rows) && parsed.rows.length) {
            rows = parsed.rows;
          }
          if (rows && rows.length) {
            this.history = [];
            this.activeXlsxBuffer = null;
            this.state.activeDatasetId = "";
            this.state.corpusText = "";
            const ds = global.BivecStudioIO.buildDatasetObject
              ? global.BivecStudioIO.buildDatasetObject(parsed.columns, rows, parsed.meta || {})
              : null;
            if (!ds) return false;
            this.state.dataset = ds;
            this.applySmartDefaults(null);
            this.recomputeAndRender();
            return true;
          }
        }
      } catch {}
      return false;
    }

    bindShortcuts() {
      this._modalHist = null;
      this._modalIgnPop = false;
      this._modalIgnTimer = null;
      window.addEventListener("popstate", (e) => {
        if (this._modalIgnPop) {
          this._modalIgnPop = false;
          clearTimeout(this._modalIgnTimer);
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
        const zm = this.root && this.root.querySelector("#stZoomModal");
        if (zm && zm.classList.contains("open")) {
          this.closeSvgZoom(true);
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
        const pm = this.root && this.root.querySelector("#stPasteModal");
        if (pm && pm.classList.contains("open")) {
          this.closePasteModal(true);
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          const pm = this.root && this.root.querySelector("#stPasteModal");
          if (pm && pm.classList.contains("open")) { this.closePasteModal(false); return; }
          const zm = this.root && this.root.querySelector("#stZoomModal");
          if (zm && zm.classList.contains("open")) { this.closeSvgZoom(false); return; }
          const fm = this.root && this.root.querySelector("#stFreeMenu");
          if (fm && fm.open) fm.open = false;
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
          e.preventDefault();
          this.undo();
        }
      });
      document.addEventListener("click", (e) => {
        const fm = this.root && this.root.querySelector("#stFreeMenu");
        if (fm && fm.open && !fm.contains(e.target)) fm.open = false;
      });
    }

    compatibleDatasets() {
      return this.registry.filter(d => d.modules && d.modules.includes(this.moduleId));
    }

    async loadRegistryDataset(id) {
      const entry = this.registry.find(d => d.id === id);
      if (!entry) return;
      this.clearUserFileSession();
      this.history = [];
      this.activeXlsxBuffer = null;
      this.colFilter = {};
      this.colScrollTop = {};
      const url = (entry.fileByLang && entry.fileByLang[this.lang]) || entry.file;
      this.state.activeDatasetId = id;
      this.state.activeClass = null;
      this.statusMsg = "";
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
        this.statusMsg = (this.t.errLoadDataset || "Error: ") + (e && e.message ? e.message : e);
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
      const cols = ds.columns.filter(c => ds.schema[c] && ds.schema[c].type !== "id" && ds.schema[c].type !== "meta");
      const numCols = cols.filter(c => ds.schema[c].type === "numeric" && ds.schema[c].nValid >= 3);
      const binCols = cols.filter(c => ds.schema[c].type === "binary" || (ds.schema[c].type === "categorical" && ds.schema[c].nUnique === 2));
      const groupCols = cols
        .filter(c => (ds.schema[c].type === "categorical" || ds.schema[c].type === "binary") && ds.schema[c].nUnique >= 2 && ds.schema[c].nUnique <= 12)
        .sort((a, b) => {
          const sa = ds.schema[a], sb = ds.schema[b];
          const scoreA = (sa.isLikertText ? 100 : 0) + (sa.nUnique <= 5 ? 0 : 20) + sa.nUnique;
          const scoreB = (sb.isLikertText ? 100 : 0) + (sb.nUnique <= 5 ? 0 : 20) + sb.nUnique;
          return scoreA - scoreB;
        });
      const txtCols = cols
        .filter(c => ds.schema[c].type === "text")
        .sort((a, b) => ((ds.schema[b].avgLen || 0) * Math.log((ds.schema[b].nUnique || 1) + 1)) - ((ds.schema[a].avgLen || 0) * Math.log((ds.schema[a].nUnique || 1) + 1)));

      if (this.moduleId === "table1") {
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (groupCols[0] || "");
        const t1Candidates = cols.filter(c => c !== o.groupCol && ds.schema[c].type !== "text");
        const nonLikertFirst = t1Candidates.filter(c => !ds.schema[c].isLikertText).concat(t1Candidates.filter(c => ds.schema[c].isLikertText));
        o.vars = (presetDef && presetDef.vars) ? presetDef.vars.filter(v => ds.schema[v]) : nonLikertFirst.slice(0, 7);
      } else if (this.moduleId === "bioplot") {
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (groupCols[0] || "");
        o.valueCol = (presetDef && presetDef.value && ds.schema[presetDef.value]) ? presetDef.value : (numCols[0] || "");
        o.replicateCol = (presetDef && presetDef.replicate && ds.schema[presetDef.replicate]) ? presetDef.replicate : "";
        if (o.replicateCol) o.plotStyle = "superplot";
      } else if (this.moduleId === "roc") {
        o.outcomeCol = (presetDef && presetDef.outcome && ds.schema[presetDef.outcome]) ? presetDef.outcome : (binCols[0] || "");
        o.markers = (presetDef && presetDef.markers) ? presetDef.markers.filter(m => ds.schema[m]) : numCols.filter(c => c !== o.outcomeCol).slice(0, 3);
      } else if (this.moduleId === "km") {
        const timePref = numCols.find(c => /time|tiempo|dia|day|mes|month|week|semana|ano|year|dur|surv|ttdeath/i.test(c));
        o.timeCol = (presetDef && presetDef.time && ds.schema[presetDef.time]) ? presetDef.time : (timePref || numCols[0] || "");
        const evPref = binCols.find(c => c !== o.timeCol && /event|death|muert|status|estado|fallo|recaid|churn|outcome/i.test(c));
        const kmBin = binCols.filter(c => c !== o.timeCol && ds.schema[c].type === "binary");
        o.eventCol = (presetDef && presetDef.event && ds.schema[presetDef.event]) ? presetDef.event : (evPref || kmBin[0] || "");
        o.groupCol = (presetDef && presetDef.group && ds.schema[presetDef.group]) ? presetDef.group : (groupCols.find(c => c !== o.eventCol) || "");
      } else if (this.moduleId === "bland_altman") {
        o.methodA = (presetDef && presetDef.methodA && ds.schema[presetDef.methodA]) ? presetDef.methodA : (numCols[0] || "");
        o.methodB = (presetDef && presetDef.methodB && ds.schema[presetDef.methodB]) ? presetDef.methodB : (numCols[1] || "");
      } else if (this.moduleId === "iramuteq") {
        o.textCol = (presetDef && presetDef.textCol && ds.schema[presetDef.textCol]) ? presetDef.textCol : (txtCols[0] || "");
        o.metaCols = (presetDef && presetDef.metaCols) ? presetDef.metaCols.filter(c => ds.schema[c]) : groupCols.slice(0, 3);
        if (presetDef && presetDef.k) o.k = presetDef.k;
      }
    }

    async handleFileUpload(file) {
      if (!file) return;
      try {
        const isXlsx = /\.xlsx$/i.test(file.name || "");
        const rawBuf = isXlsx ? await file.arrayBuffer() : null;
        const parsed = isXlsx
          ? await global.BivecStudioIO.parseXlsxBuffer(rawBuf, 0)
          : await global.BivecStudioIO.parseAnyFile(file, { preferText: this.moduleId === "iramuteq" });
        if (isXlsx && parsed && parsed.meta) {
          parsed.meta.fileName = file.name;
          parsed.meta.rawBuffer = rawBuf;
        }
        if (parsed.isBoomerang && parsed.recipe) {
          Object.assign(this.state.opts, parsed.recipe.opts || {});
          if (parsed.recipe.datasetId) await this.loadRegistryDataset(parsed.recipe.datasetId);
          this.statusMsg = this.t.boomerangRestored;
          this.recomputeAndRender();
          return;
        }
        this.history = [];
        this.colFilter = {};
        this.colScrollTop = {};
        this.piiDismissed = false;
        this.activeXlsxBuffer = isXlsx ? rawBuf : null;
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
        this.saveUserFileToSession();
        this.statusMsg = "";
        this.recomputeAndRender();
      } catch (e) {
        this.statusMsg = "" + (e && e.message ? e.message : String(e));
        this.renderDynamic();
      }
    }

    async switchExcelSheet(sheetIdx) {
      if (!this.activeXlsxBuffer) return;
      try {
        const prevName = (this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.fileName) || "archivo.xlsx";
        const parsed = await global.BivecStudioIO.parseXlsxBuffer(this.activeXlsxBuffer, Number(sheetIdx) || 0);
        parsed.meta.fileName = prevName;
        parsed.meta.rawBuffer = this.activeXlsxBuffer;
        this.history = [];
        this.colFilter = {};
        this.colScrollTop = {};
        this.piiDismissed = false;
        this.state.activeClass = null;
        this.state.dataset = parsed;
        this.state.corpusText = "";
        this.applySmartDefaults(null);
        this.saveUserFileToSession();
        this.statusMsg = "";
        this.recomputeAndRender();
      } catch (e) {
        this.statusMsg = "" + (e && e.message ? e.message : String(e));
        this.renderDynamic();
      }
    }

    handlePasteApply(rawText) {
      const txt = String(rawText || "").trim();
      if (!txt) return;
      this.history = [];
      this.activeXlsxBuffer = null;
      this.colFilter = {};
      this.colScrollTop = {};
      this.piiDismissed = false;
      this.state.activeDatasetId = "";
      this.state.activeClass = null;
      if (this.moduleId === "iramuteq" && !/\t/.test(txt) && (txt.includes("****") || txt.split("\n").length >= 4)) {
        this.state.corpusText = txt;
        this.state.dataset = { columns: [], rows: [], nRows: 0, schema: {}, meta: { source: "paste", fileName: "texto_pegado.txt" } };
      } else {
        this.state.dataset = global.BivecStudioIO.parseDelimitedText(txt);
        this.state.dataset.meta.fileName = "datos_pegados.csv";
        this.state.corpusText = "";
        this.applySmartDefaults(null);
      }
      this.saveUserFileToSession();
      this.recomputeAndRender();
    }

    recomputeAndRender() {
      const S = global.BivecStudioStats;
      const C = global.BivecStudioCharts;
      const o = this.state.opts;
      const ds = this.state.dataset;
      const outL = global.BivecStudioI18n.I18N[this.state.outLang] || this.t;
      const outSep = this.state.outLang === "en" ? "." : ",";
      const apaNoZero = this.state.outLang === "en";
      const chartOpts = {
        presetId: o.presetId,
        palette: o.palette,
        colorblind: o.colorblind,
        fontScale: Number(o.fontScale) || 1,
        decSep: outSep,
        apaNoZero,
        plotStyle: o.plotStyle,
        showBrackets: o.showBrackets,
        bracketMode: o.bracketMode,
        showPoints: o.showPoints,
        showCI: o.showCI,
        showCensors: o.showCensors,
        showPropBias: o.showPropBias,
        atRiskLabel: outL.atRiskLabel,
        chartText: outL.chart || {},
        testNames: outL.testNames || {},
        activeClass: this.state.activeClass,
        boomerangRecipe: { version: "24.0", moduleId: this.moduleId, datasetId: this.state.activeDatasetId, opts: o }
      };

      this.lastResult = null;
      this.lastSvgInfo = null;
      this.lastAfcSvgInfo = null;
      this.lastSimSvgInfo = null;

      try {
        if (this.moduleId === "table1" && ds && ds.rows.length && o.vars && o.vars.length) {
          this.lastResult = S.computeTable1(ds, { groupCol: o.groupCol, vars: o.vars, overrides: o.rowOverrides, consortMode: o.consortMode });
          const firstCont = this.lastResult.rows.find(r => r.kind === "continuous");
          if (firstCont && o.groupCol) {
            const bp = S.computeBioPlot(ds, { groupCol: o.groupCol, valueCol: firstCont.variable, testMode: firstCont.mode === "nonparam" ? "nonparam" : "param" });
            this.lastSvgInfo = C.renderBioPlotSvg(bp, Object.assign({}, chartOpts, { plotStyle: "violin" }));
          }
        } else if (this.moduleId === "bioplot" && ds && ds.rows.length && o.groupCol && o.valueCol) {
          const bp = S.computeBioPlot(ds, { groupCol: o.groupCol, valueCol: o.valueCol, replicateCol: o.replicateCol, testMode: o.testMode, adjMethod: o.adjMethod });
          if (bp && bp.groups && bp.groups.some(g => g.values && g.values.length > 0)) {
            this.lastResult = bp;
            this.lastSvgInfo = C.renderBioPlotSvg(this.lastResult, chartOpts);
          }
        } else if (this.moduleId === "roc" && ds && ds.rows.length && o.outcomeCol && o.markers && o.markers.length) {
          const rc = S.computeROC(ds, { outcomeCol: o.outcomeCol, markers: o.markers, paired: o.paired });
          if (rc && rc.curves && rc.curves.length) {
            this.lastResult = rc;
            this.lastSvgInfo = C.renderRocSvg(this.lastResult, chartOpts);
          }
        } else if (this.moduleId === "km" && ds && ds.rows.length && o.timeCol && o.eventCol) {
          const km = S.computeKaplanMeier(ds, { timeCol: o.timeCol, eventCol: o.eventCol, groupCol: o.groupCol, confType: o.confType });
          if (km && km.curves && km.curves.some(c => c.n > 0)) {
            this.lastResult = km;
            this.lastSvgInfo = C.renderKaplanMeierSvg(this.lastResult, chartOpts);
          }
        } else if (this.moduleId === "bland_altman" && ds && ds.rows.length && o.methodA && o.methodB) {
          const ba = S.computeBlandAltman(ds, { methodA: o.methodA, methodB: o.methodB, mode: o.baMode });
          if (ba && ba.n >= 3) {
            this.lastResult = ba;
            this.lastSvgInfo = C.renderBlandAltmanSvg(this.lastResult, chartOpts);
          }
        } else if (this.moduleId === "iramuteq") {
          let src = this.state.corpusText ? this.state.corpusText : (o.textCol ? ds : null);
          this.reinertSanitInfo = null;
          if (typeof src === "string" && src) {
            const hadBom = /^\uFEFF/.test(src);
            const semiMatches = src.match(/;/g);
            const semiCount = semiMatches ? semiMatches.length : 0;
            src = src.replace(/^\uFEFF/, "").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\r\n?/g, "\n").replace(/;/g, ", ");
            this.reinertSanitInfo = { hadBom, semiCount, isText: true };
          } else if (src) {
            this.reinertSanitInfo = { hadBom: false, semiCount: 0, isText: false };
          }
          if (src) {
            this.lastResult = global.BivecStudioReinert.runReinertCHD(src, { lang: this.lang, k: o.k, segSize: o.segSize, textCol: o.textCol, metaCols: o.metaCols });
            if (this.lastResult && this.lastResult.classes && this.lastResult.classes.length) {
              this.lastSvgInfo = C.renderReinertDendrogramSvg(this.lastResult, chartOpts);
              this.lastAfcSvgInfo = C.renderReinertAfcSvg(this.lastResult, chartOpts);
              if (C.renderReinertSimilitudSvg) {
                this.lastSimSvgInfo = C.renderReinertSimilitudSvg(this.lastResult, chartOpts);
              }
            }
          }
        }
      } catch (e) {
        this.statusMsg = "" + (e && e.message ? e.message : String(e));
      }
      this.renderDynamic();
    }

    buildPlainVerdict() {
      const r = this.lastResult;
      const v = this.t.verdict;
      const sep = this.t.decSep || ",";
      const nr = (this.t.tbl && this.t.tbl.nrShort) || "NR";
      if (!r || r.error || !v) return "";

      if (this.moduleId === "table1" && r.rows && r.rows.length) {
        if (r.groupNames.length < 2) return tpl(v.t1NoGroup, { n: r.totalN, v: r.rows.length });
        if (r.consortMode) {
          const imb = r.rows.filter(x => Number.isFinite(x.smd) && x.smd >= 0.1).sort((a, b) => b.smd - a.smd);
          return imb.length
            ? tpl(v.t1ConsortImb, { k: imb.length, v: r.rows.length, topVar: imb[0].label, topSmd: formatCellNum(imb[0].smd, 2, sep) })
            : tpl(v.t1ConsortOk, { v: r.rows.length });
        }
        const sig = r.rows.filter(x => Number.isFinite(x.p) && x.p < 0.05).sort((a, b) => a.p - b.p);
        return sig.length
          ? tpl(v.t1Diff, { k: sig.length, v: r.rows.length, topVar: sig[0].label, topP: formatCellPExpr(sig[0].p, sep) })
          : tpl(v.t1NoDiff, { v: r.rows.length });
      }

      if (this.moduleId === "bioplot" && r.groups && r.groups.length) {
        const val = (this.state.dataset && this.state.dataset.schema[r.valueCol] && this.state.dataset.schema[r.valueCol].label) || r.valueCol;
        if (r.groups.length < 2) {
          const g = r.groups[0];
          return tpl(v.bpSingle, { val, g: g.name, n: g.stats.n, med: formatCellNum(g.stats.median, 2, sep) });
        }
        const metric = (g) => r.nonParam ? g.stats.median : g.stats.mean;
        const sorted = r.groups.slice().sort((a, b) => metric(b) - metric(a));
        const hi = sorted[0], lo = sorted[sorted.length - 1];
        return Number.isFinite(r.omnibus.p) && r.omnibus.p < 0.05
          ? tpl(v.bpDiff, { val, pExpr: formatCellPExpr(r.omnibus.p, sep), hiG: hi.name, hiVal: formatCellNum(metric(hi), 2, sep), loG: lo.name, loVal: formatCellNum(metric(lo), 2, sep) })
          : tpl(v.bpNoDiff, { val, pExpr: formatCellPExpr(r.omnibus.p, sep) });
      }

      if (this.moduleId === "roc" && r.curves && r.curves.length) {
        const sorted = r.curves.slice().sort((a, b) => b.auc - a.auc);
        const best = sorted[0];
        const tier = best.auc >= 0.9 ? v.rocTiers.exc : best.auc >= 0.8 ? v.rocTiers.good : best.auc >= 0.7 ? v.rocTiers.fair : best.auc >= 0.6 ? v.rocTiers.weak : v.rocTiers.poor;
        let cmpStr = "";
        if (sorted.length >= 2) {
          const second = sorted[1];
          const cmp = r.comparisons.find(c => (c.m1 === best.marker && c.m2 === second.marker) || (c.m2 === best.marker && c.m1 === second.marker));
          if (cmp && Number.isFinite(cmp.p)) {
            cmpStr = tpl(cmp.p < 0.05 ? v.rocCmpBetter : v.rocCmpTie, { other: second.label || second.marker, pExpr: formatCellPExpr(cmp.p, sep) });
          }
        }
        return tpl(v.rocMain, {
          tier, marker: best.label || best.marker,
          auc: formatCellNum(best.auc, 2, sep),
          cut: best.bestCut ? formatCellNum(best.bestCut.threshold, 2, sep) : "—",
          se: best.bestCut ? formatCellNum(best.bestCut.se * 100, 0, sep) : "—",
          sp: best.bestCut ? formatCellNum(best.bestCut.sp * 100, 0, sep) : "—",
          cmp: cmpStr
        });
      }

      if (this.moduleId === "km" && r.curves && r.curves.length) {
        const fmtMed = (c) => Number.isFinite(c.median) ? formatCellNum(c.median, 1, sep) : nr;
        if (r.curves.length === 1) {
          const c = r.curves[0];
          return Number.isFinite(c.median)
            ? tpl(v.kmSingleMed, { n: c.n, ev: c.events, med: fmtMed(c) })
            : tpl(v.kmSingleNr, { n: c.n, ev: c.events });
        }
        const rankSurv = (c) => Number.isFinite(c.median) ? c.median : (1e9 - (c.events / Math.max(1, c.n)));
        const sorted = r.curves.slice().sort((a, b) => rankSurv(b) - rankSurv(a));
        if (Number.isFinite(r.logRank.p) && r.logRank.p < 0.05) {
          return tpl(v.kmDiff, {
            bestG: sorted[0].name, worstG: sorted[sorted.length - 1].name,
            bestMed: fmtMed(sorted[0]), worstMed: fmtMed(sorted[sorted.length - 1]),
            pExpr: formatCellPExpr(r.logRank.p, sep)
          });
        }
        return tpl(v.kmNoDiff, {
          pExpr: formatCellPExpr(r.logRank.p, sep),
          meds: r.curves.map(c => `${c.name} ${fmtMed(c)}`).join(" / ")
        });
      }

      if (this.moduleId === "bland_altman" && r.n >= 3) {
        const tier = r.ccc >= 0.9 ? v.baTiers.high : (r.ccc >= 0.75 ? v.baTiers.mod : v.baTiers.low);
        const biasMsg = tpl(r.pBias < 0.05 ? v.baBiasYes : v.baBiasNo, { bias: formatCellNum(r.bias, 2, sep) });
        return tpl(v.baMain, {
          tier, a: r.colA, b: r.colB,
          ccc: formatCellNum(r.ccc, 2, sep),
          biasMsg,
          lo: formatCellNum(r.loaLo, 1, sep),
          hi: formatCellNum(r.loaHi, 1, sep),
          prop: r.pProp < 0.05 ? v.baPropWarn : ""
        });
      }

      if (this.moduleId === "iramuteq" && r.classes && r.classes.length) {
        const top = r.classes.slice().sort((a, b) => b.pct - a.pct)[0];
        const words = top.topWords.slice(0, 3).map(w => w.word).join(", ");
        return tpl(r.retentionWarning ? v.irWarn : v.irOk, {
          k: r.classes.length,
          ret: formatCellNum(r.retentionPct, 1, sep),
          topCls: top.label,
          topPct: formatCellNum(top.pct, 1, sep),
          words
        });
      }
      return "";
    }

    buildTableMatrix() {
      const r = this.lastResult;
      const sep = this.state.outLang === "en" ? "." : ",";
      const L = global.BivecStudioI18n.I18N[this.state.outLang] || this.t;
      const tb = L.tbl || {};
      const tNames = L.testNames || {};
      const mapTest = (name) => tNames[name] || name;
      if (!r) return { headers: [tb.metric || "Metric", tb.value || "Value"], rows: [] };

      if (this.moduleId === "table1") {
        const headers = [tb.variable || "Variable", `${L.overallCol} (N=${r.totalN})`];
        r.groupNames.forEach((g, i) => headers.push(`${g} (n=${r.groupSizes[i]})`));
        if (r.groupNames.length >= 2) {
          if (!r.consortMode) headers.push(L.pValCol);
          headers.push(tb.smd || "SMD");
          if (!r.consortMode) headers.push(L.testCol);
        }
        const rows = [];
        const fmtCont = (st, mode) => mode === "nonparam"
          ? `${formatCellNum(st.median, 2, sep)} [${formatCellNum(st.q1, 2, sep)}–${formatCellNum(st.q3, 2, sep)}]`
          : `${formatCellNum(st.mean, 2, sep)} ± ${formatCellNum(st.sd, 2, sep)}`;

        for (const item of r.rows) {
          if (item.kind === "continuous") {
            const modeTag = item.mode === "nonparam" ? (tb.medIqr || "Median [IQR]") : (tb.meanSd || "Mean ± SD");
            const row = [`${item.label} (${modeTag})`, fmtCont(item.overall, item.mode)];
            item.groups.forEach(gs => row.push(fmtCont(gs, item.mode)));
            if (r.groupNames.length >= 2) {
              if (!r.consortMode) row.push(formatCellP(item.p, sep));
              row.push(formatCellNum(item.smd, 3, sep));
              if (!r.consortMode) row.push(mapTest(item.test));
            }
            rows.push({ cells: row, isHead: true, varName: item.variable, mode: item.mode, shapiroP: item.shapiroP, missing: item.missing });
          } else {
            const headRow = [`${item.label}, n (%)`, ""];
            r.groupNames.forEach(() => headRow.push(""));
            if (r.groupNames.length >= 2) {
              if (!r.consortMode) headRow.push(formatCellP(item.p, sep));
              headRow.push(formatCellNum(item.smd, 3, sep));
              if (!r.consortMode) headRow.push(mapTest(item.test));
            }
            rows.push({ cells: headRow, isHead: true, varName: item.variable, missing: item.missing });
            item.levels.forEach((lv, li) => {
              const ovPct = item.overallN > 0 ? (100 * (item.overallCounts[li] || 0)) / item.overallN : 0;
              const sub = [lv, `${item.overallCounts[li] || 0} (${formatCellNum(ovPct, 1, sep)}%)`];
              (item.groupCounts || []).forEach((gc, gi) => {
                const denom = (item.groupNs && item.groupNs[gi]) || (r.groupSizes && r.groupSizes[gi]) || 0;
                const gPct = denom > 0 ? (100 * (gc[li] || 0)) / denom : 0;
                sub.push(`${gc[li] || 0} (${formatCellNum(gPct, 1, sep)}%)`);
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
        const headers = [tb.group || "Group", "n", tb.meanSd || "Mean ± SD", tb.medIqr || "Median [IQR]", tb.shapiroP || "Shapiro p"];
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
            cells: [
              tpl(tb.postHoc || "Comparison ({method}): {g1} vs. {g2}", { method: mapTest(pr.method), g1: pr.g1, g2: pr.g2 }),
              "—",
              `${tb.stat || "Stat"} = ${formatCellNum(pr.stat, 2, sep)}`,
              fmtLabeledP(tb.pRaw || "p raw", pr.pRaw),
              fmtLabeledP(tb.pAdj || "p adj", pr.pAdj)
            ]
          });
        });
        return { headers, rows };
      }

      if (this.moduleId === "roc") {
        const headers = [tb.marker || "Marker", tb.aucCi || "AUC (95% CI)", tb.youdenCut || "Cutoff", tb.sensCi || "Sensitivity", tb.specCi || "Specificity", tb.pVsHalf || "p vs. 0.5"];
        const rows = r.curves.map(c => ({
          cells: [
            c.label || c.marker,
            `${formatCellNum(c.auc, 3, sep)} (${formatCellNum(c.ciLo, 3, sep)}–${formatCellNum(c.ciHi, 3, sep)})`,
            c.bestCut ? `${formatCellNum(c.bestCut.threshold, 2, sep)} (J=${formatCellNum(c.bestCut.youden, 2, sep)})` : "—",
            c.bestCut ? `${formatCellNum(c.bestCut.se * 100, 1, sep)}%` : "—",
            c.bestCut ? `${formatCellNum(c.bestCut.sp * 100, 1, sep)}%` : "—",
            formatCellP(c.pVsChance != null ? c.pVsChance : c.pVsHalf, sep)
          ]
        }));
        for (const cmp of r.comparisons) {
          rows.push({
            isSub: true,
            cells: [
              tpl(tb.delongCmp || "DeLong ({mode}): {m1} vs. {m2}", { mode: cmp.paired ? (tb.paired || "paired") : (tb.unpaired || "unpaired"), m1: cmp.m1, m2: cmp.m2 }),
              `ΔAUC = ${formatCellNum(cmp.diff, 4, sep)}`,
              `${tb.ci95 || "95% CI"} [${formatCellNum(cmp.ciLo, 3, sep)}, ${formatCellNum(cmp.ciHi, 3, sep)}]`,
              `Z = ${formatCellNum(cmp.z, 3, sep)}`,
              formatCellPExpr(cmp.p, sep), ""
            ]
          });
        }
        return { headers, rows };
      }

      if (this.moduleId === "km") {
        const headers = [tb.group || "Group", "n", tb.events || "Events", tb.censored || "Censored", tb.medSurv || "Median survival (95% CI)"];
        const nr = tb.nrShort || "NR";
        const rows = r.curves.map(c => ({
          cells: [
            c.name, String(c.n), String(c.events), String(c.censored),
            Number.isFinite(c.median)
              ? `${formatCellNum(c.median, 1, sep)} (${Number.isFinite(c.medianLo) ? formatCellNum(c.medianLo, 1, sep) : nr}–${Number.isFinite(c.medianHi) ? formatCellNum(c.medianHi, 1, sep) : nr})`
              : (tb.notReached || "Not reached")
          ]
        }));
        if (Number.isFinite(r.logRank.p)) {
          rows.push({ isSub: true, cells: [tb.logRank || "Log-Rank", `${tb.df || "df"}=${r.logRank.df}`, `χ² = ${formatCellNum(r.logRank.chi2, 3, sep)}`, formatCellPExpr(r.logRank.p, sep), Number.isFinite(r.logRank.hr) ? `HR = ${formatCellNum(r.logRank.hr, 3, sep)} (${formatCellNum(r.logRank.hrLo, 2, sep)}–${formatCellNum(r.logRank.hrHi, 2, sep)})` : ""] });
          rows.push({ isSub: true, cells: [tb.breslow || "Breslow", `${tb.df || "df"}=${r.breslow.df}`, `χ² = ${formatCellNum(r.breslow.chi2, 3, sep)}`, formatCellPExpr(r.breslow.p, sep), `Tarone-Ware ${formatCellPExpr(r.taroneWare.p, sep)}`] });
        }
        return { headers, rows };
      }

      if (this.moduleId === "bland_altman") {
        const headers = [tb.baMetric || "Agreement metric", tb.baEst || "Estimate", tb.baDetail || "95% CI / Detail"];
        const rows = [
          { cells: [tb.baPairs || "Paired readings (n)", String(r.n), tpl(tb.baOutside || "Outside limits: {n} ({pct}%)", { n: r.outsideCount, pct: formatCellNum(r.outsidePct, 1, sep) })] },
          { cells: [tb.baBias || "Mean bias (A − B)", formatCellNum(r.bias, 3, sep), `[${formatCellNum(r.biasCI[0], 2, sep)}, ${formatCellNum(r.biasCI[1], 2, sep)}] (${formatCellPExpr(r.pBias, sep)})`] },
          { cells: [tb.baSdDiff || "SD of differences", formatCellNum(r.sdD, 3, sep), `Shapiro-Wilk ${formatCellPExpr(r.shapiro.p, sep)}`] },
          { cells: [tb.baUpper || "Upper limit (+1.96 SD)", formatCellNum(r.loaHi, 2, sep), `${tb.ci95 || "95% CI"} [${formatCellNum(r.loaHiCI[0], 2, sep)}, ${formatCellNum(r.loaHiCI[1], 2, sep)}]`] },
          { cells: [tb.baLower || "Lower limit (−1.96 SD)", formatCellNum(r.loaLo, 2, sep), `${tb.ci95 || "95% CI"} [${formatCellNum(r.loaLoCI[0], 2, sep)}, ${formatCellNum(r.loaLoCI[1], 2, sep)}]`] },
          { cells: [tb.baCcc || "Lin's concordance (CCC)", formatCellNum(r.ccc, 3, sep), `Pearson r = ${formatCellNum(r.pearsonR, 3, sep)}`] },
          { cells: [tb.baSlope || "Proportional bias", formatCellNum(r.slope, 4, sep), `r = ${formatCellNum(r.rProp, 3, sep)}, ${formatCellPExpr(r.pProp, sep)}`] }
        ];
        return { headers, rows };
      }

      if (this.moduleId === "iramuteq" && r.classes) {
        const headers = [tb.clsCol || "Theme", tb.wordCol || "Key word", tb.freqCol || "Freq", tb.pctCls || "%", "χ²", L.pValCol || "p"];
        const rows = [];
        const showCls = this.state.activeClass ? r.classes.filter(c => c.id === this.state.activeClass) : r.classes;
        for (const cl of showCls) {
          cl.topWords.slice(0, 10).forEach((w, idx) => {
            rows.push({
              isHead: idx === 0,
              cells: [
                idx === 0 ? `${cl.label} (${formatCellNum(cl.pct, 1, sep)}%)` : "",
                w.word, `${w.freqIn} / ${w.freqTotal}`, `${formatCellNum(w.pctIn, 1, sep)}%`,
                formatCellNum(w.chi2, 2, sep), formatCellP(w.p, sep)
              ]
            });
          });
        }
        return { headers, rows };
      }
      return { headers: [tb.metric || "Metric", tb.value || "Value"], rows: [] };
    }

    async handleAntiReviewerZip() {
      const mat = this.buildTableMatrix();
      const methodsText = global.BivecStudioCodegen.generateMethodsText(this.moduleId, this.state.outLang, this.state, this.lastResult || {});
      const rScript = global.BivecStudioCodegen.generateRScript(this.moduleId, this.state, this.lastResult || {});
      const pyScript = global.BivecStudioCodegen.generatePythonScript(this.moduleId, this.state, this.lastResult || {});
      const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
      const outL = global.BivecStudioI18n.I18N[this.state.outLang] || this.t;
      const tblNumMap = { es: "Tabla 1", pt: "Tabela 1", en: "Table 1", fr: "Tableau 1", de: "Tabelle 1" };
      const extraSvgs = [];
      if (this.lastSimSvgInfo && this.lastSimSvgInfo.svg) extraSvgs.push({ tag: "similitud", svgInfo: this.lastSimSvgInfo });
      if (this.lastAfcSvgInfo && this.lastAfcSvgInfo.svg) extraSvgs.push({ tag: "afc_2d", svgInfo: this.lastAfcSvgInfo });
      const res = await global.BivecStudioExport.exportAntiReviewerZip({
        moduleId: this.moduleId,
        outLang: this.state.outLang,
        toolUrl: typeof location !== "undefined" ? location.href.split("#")[0].split("?")[0] : undefined,
        baseName: `BIVEC_${this.moduleId}`,
        bundleTitle: `BIVEC Studio · ${({ table1: "Tabla 1", bioplot: "BioPlot", roc: "ROC + DeLong", km: "Kaplan-Meier", bland_altman: "Bland-Altman", iramuteq: "IRaMuTeQ Web", ml: "ML & Redes" }[this.moduleId] || this.moduleId)}`,
        svgInfo: this.lastSvgInfo,
        extraSvgs,
        tableNumber: tblNumMap[this.state.outLang] || "Table 1",
        tableTitle: `${this.moduleId.toUpperCase()} · ${(this.state.dataset && this.state.dataset.meta && this.state.dataset.meta.fileName) || "BIVEC"}`,
        tableHeaders: mat.headers,
        tableRows: mat.rows.map(r => r.cells),
        tableNote: outL.tableNoteLocal || "Computed 100% locally in BIVEC Studio (0 bytes uploaded).",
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
        this.statusMsg = tpl(this.t.zipDownloaded || "✓ .zip downloaded ({kb} KB · SHA-256: {hash}…)", {
          kb: (res.sizeBytes / 1024).toFixed(1),
          hash: res.sha256.slice(0, 12)
        });
        this.renderDynamic();
      }
    }

    renderShell() {
      const t = this.t;
      const isCompact = typeof window !== "undefined" && window.innerWidth <= 960;
      const acceptAttr = this.moduleId === "iramuteq" ? ".txt,.docx,.xlsx,.csv,.tsv" : ".sav,.zsav,.xlsx,.csv,.tsv,.txt,.docx,.svg";
      this.root.innerHTML = `
        <div class="bvc-st-bar">
          <div class="bvc-st-bar-left">
            <label class="st-btn st-btn-primary" style="margin:0;">
              ${esc(t.uploadBtn)}
              <input type="file" id="stFileInput" accept="${acceptAttr}" aria-label="${esc(t.uploadBtn)}" hidden />
            </label>
            <button type="button" class="st-btn" id="stPasteBtn">${esc(t.pasteBtn)}</button>
          </div>
          <div class="bvc-st-bar-right">
            <select class="st-select" id="stDatasetSel" aria-label="${esc(t.loadDataset)}"></select>
            <button type="button" class="st-btn st-btn-sm" id="stUndoBtn" title="${esc(t.undo)}" aria-label="${esc(t.undo)}" hidden>↩</button>
          </div>
        </div>

        <div id="stBanners"></div>

        <div class="bvc-st-grid" id="stMainGrid">
          <aside class="bvc-st-panel st-panel-ctrl">
            <details id="stCtrlWrap" class="st-ctrl-wrap"${isCompact ? "" : " open"}>
              <summary class="st-ctrl-sum">
                <span>${esc(t.ctrlTitle || t.controlsTitle || "Options")}</span>
                <span class="st-ctrl-brief" id="stCtrlBrief"></span>
              </summary>
              <div id="stControls"></div>
            </details>
          </aside>
          <section class="bvc-st-panel st-panel-out" id="stOutput"></section>
        </div>

        <div class="st-modal-bg" id="stPasteModal" role="dialog" aria-modal="true">
          <div class="st-modal">
            <h3 style="margin:0 0 .35rem;font-size:1rem;color:#142B47;">${esc(t.pasteTitle)}</h3>
            <textarea id="stPasteArea" aria-label="${esc(t.pasteTitle)}" placeholder="${esc(t.pastePlaceholder || "group\tscore\nControl\t14.2\nTreatment\t9.8")}"></textarea>
            <div style="display:flex;justify-content:flex-end;gap:.5rem;">
              <button type="button" class="st-btn" id="stPasteCancel">${esc(t.cancel)}</button>
              <button type="button" class="st-btn st-btn-primary" id="stPasteApply">${esc(t.pasteApply)}</button>
            </div>
          </div>
        </div>

        <div class="st-zoom-modal" id="stZoomModal" role="dialog" aria-modal="true">
          <div class="st-zoom-top">
            <span id="stZoomTitle"></span>
            <button type="button" class="st-btn st-btn-sm" id="stZoomClose">✕ ${esc(t.zoomClose || "Close")}</button>
          </div>
          <div class="st-zoom-body" id="stZoomBody"></div>
        </div>
      `;

      this.root.querySelector("#stFileInput").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) this.handleFileUpload(e.target.files[0]);
        e.target.value = "";
      });
      const pasteModal = this.root.querySelector("#stPasteModal");
      this.root.querySelector("#stPasteBtn").addEventListener("click", () => {
        this.openPasteModal();
      });
      this.root.querySelector("#stPasteCancel").addEventListener("click", () => {
        this.closePasteModal(false);
      });
      pasteModal.addEventListener("click", (e) => {
        if (e.target === pasteModal) this.closePasteModal(false);
      });
      this.root.querySelector("#stPasteApply").addEventListener("click", () => {
        const val = this.root.querySelector("#stPasteArea").value;
        this.closePasteModal(false);
        this.handlePasteApply(val);
      });
      const zoomModal = this.root.querySelector("#stZoomModal");
      this.root.querySelector("#stZoomClose").addEventListener("click", () => {
        this.closeSvgZoom(false);
      });
      zoomModal.addEventListener("click", (e) => {
        if (e.target === zoomModal) this.closeSvgZoom(false);
      });
      this.root.querySelector("#stDatasetSel").addEventListener("change", (e) => {
        if (e.target.value) this.loadRegistryDataset(e.target.value);
      });
      this.root.querySelector("#stUndoBtn").addEventListener("click", () => this.undo());
    }

    openPasteModal() {
      const pm = this.root && this.root.querySelector("#stPasteModal");
      if (!pm) return;
      pm.classList.add("open");
      document.body.style.overflow = "hidden";
      if (!this._modalHist) {
        try { history.pushState({ stModal: "paste" }, ""); this._modalHist = "paste"; } catch {}
      }
      const area = this.root.querySelector("#stPasteArea");
      if (area) area.focus();
    }

    closePasteModal(fromPop) {
      const pm = this.root && this.root.querySelector("#stPasteModal");
      if (!pm || !pm.classList.contains("open")) return;
      pm.classList.remove("open");
      const zm = this.root && this.root.querySelector("#stZoomModal");
      if (!zm || !zm.classList.contains("open")) document.body.style.overflow = "";
      if (this._modalHist === "paste") {
        this._modalHist = null;
        if (!fromPop && history.state && history.state.stModal === "paste") {
          this._modalIgnPop = true;
          clearTimeout(this._modalIgnTimer);
          this._modalIgnTimer = setTimeout(() => { this._modalIgnPop = false; }, 350);
          try { history.back(); } catch { this._modalIgnPop = false; }
        }
      }
    }

    openSvgZoom(svgHtml, title) {
      const zm = this.root.querySelector("#stZoomModal");
      const zb = this.root.querySelector("#stZoomBody");
      const zt = this.root.querySelector("#stZoomTitle");
      if (!zm || !zb || !svgHtml) return;
      if (zt) zt.textContent = title || "BIVEC Studio";
      zb.innerHTML = svgHtml;
      zm.classList.add("open");
      document.body.style.overflow = "hidden";
      if (!this._modalHist) {
        try { history.pushState({ stModal: "zoom" }, ""); this._modalHist = "zoom"; } catch {}
      }
    }

    closeSvgZoom(fromPop) {
      const zm = this.root && this.root.querySelector("#stZoomModal");
      if (!zm || !zm.classList.contains("open")) return;
      zm.classList.remove("open");
      const pm = this.root && this.root.querySelector("#stPasteModal");
      if (!pm || !pm.classList.contains("open")) document.body.style.overflow = "";
      if (this._modalHist === "zoom") {
        this._modalHist = null;
        if (!fromPop && history.state && history.state.stModal === "zoom") {
          this._modalIgnPop = true;
          clearTimeout(this._modalIgnTimer);
          this._modalIgnTimer = setTimeout(() => { this._modalIgnPop = false; }, 350);
          try { history.back(); } catch { this._modalIgnPop = false; }
        }
      }
    }

    buildCtrlBrief() {
      const o = this.state.opts;
      const t = this.t;
      const ds = this.state.dataset || { nRows: 0 };
      const n = ds.nRows || (this.lastResult && this.lastResult.docsCount) || 0;
      const allW = t.allWord || "All";
      const thW = t.themesWord || "themes";
      const vW = t.varsWord || "vars";
      if (this.moduleId === "bioplot" && o.valueCol && o.groupCol) return `${o.valueCol} × ${o.groupCol} (n=${n})`;
      if (this.moduleId === "table1") return `${o.groupCol || allW} · ${(o.vars || []).length} ${vW} (n=${n})`;
      if (this.moduleId === "roc" && o.outcomeCol) return `${o.outcomeCol} · ${(o.markers || []).length} ROC`;
      if (this.moduleId === "km" && o.timeCol) return `${o.timeCol} × ${o.groupCol || allW} (n=${n})`;
      if (this.moduleId === "bland_altman" && o.methodA && o.methodB) return `${o.methodA} vs ${o.methodB}`;
      if (this.moduleId === "iramuteq") return `${o.k} ${thW} · n=${n}`;
      return `n=${n}`;
    }

    renderDynamic() {
      const t = this.t;
      const sep = t.decSep || ",";
      if (typeof document !== "undefined" && document.body) {
        document.body.classList.toggle("st-has-userfile", !this.state.activeDatasetId);
      }

      // 1. Dataset selector
      const sel = this.root.querySelector("#stDatasetSel");
      const compat = this.compatibleDatasets();
      sel.innerHTML = `<option value="">${esc(t.loadDataset)} (${compat.length})</option>` + compat.map(d => {
        const info = (d.i18n && d.i18n[this.lang]) || (d.i18n && d.i18n.en) || { name: d.id };
        return `<option value="${esc(d.id)}"${this.state.activeDatasetId === d.id ? " selected" : ""}>${esc(info.name)}</option>`;
      }).join("");

      const undoBtn = this.root.querySelector("#stUndoBtn");
      if (undoBtn) undoBtn.hidden = this.history.length === 0;

      const briefEl = this.root.querySelector("#stCtrlBrief");
      if (briefEl) briefEl.textContent = this.buildCtrlBrief();

      const gridEl = this.root.querySelector("#stMainGrid");
      if (gridEl) {
        const singleCol = this.moduleId === "iramuteq" && Boolean(this.state.corpusText);
        gridEl.classList.toggle("st-single-col", singleCol);
      }

      // 2. High-value Alerts ONLY (calm workspace — pricing note lives subtly in the export footer)
      const bEl = this.root.querySelector("#stBanners");
      const tr5 = (es, en, pt, fr, de) => ({ es, en, pt, fr, de }[this.lang] || en);
      let banners = "";
      const meta = (this.state.dataset && this.state.dataset.meta) || {};
      if (meta.source === "sav") {
        const imp = meta.missingImpact
          ? ` · <strong>${esc(meta.missingImpact.label)}</strong>: ${formatCellNum(meta.missingImpact.cleanMean, 2, sep)} (${esc(t.savClean || "clean")}) vs ${formatCellNum(meta.missingImpact.uncleanedMean, 2, sep)} (${esc(t.savUncleaned || "uncleaned")})`
          : "";
        banners += `<div class="bvc-st-banner ok"><div>✓ <strong>${esc(t.savBanner)}</strong> (${meta.userMissingExcluded || 0} ${esc(t.savExcluded || "excluded")}${imp})</div><span class="bvc-st-badge">SPSS .SAV</span></div>`;
      }
      if (meta.bivecProfile) {
        banners += `<div class="bvc-st-banner ok"><div><strong>${esc(t.bivecBridge)}</strong> (${esc(meta.bivecProfile.toUpperCase())})</div></div>`;
      }
      if (meta.truncatedRows || meta.truncatedCols) {
        const parts = [];
        if (meta.truncatedRows) parts.push(`${meta.truncatedRows} ${tr5("filas omitidas (límite 100.000)", "rows omitted (100,000 cap)", "linhas omitidas (limite 100.000)", "lignes omises (limite 100 000)", "Zeilen ausgelassen (Limit 100.000)")}`);
        if (meta.truncatedCols) parts.push(`${meta.truncatedCols} ${tr5("columnas omitidas (límite 300)", "columns omitted (300 cap)", "colunas omitidas (limite 300)", "colonnes omises (limite 300)", "Spalten ausgelassen (Limit 300)")}`);
        banners += `<div class="bvc-st-banner warn"><div><strong>${esc(tr5("Archivo recortado por tamaño:", "Large file truncated:", "Arquivo truncado por tamanho:", "Fichier tronqué (taille max) :", "Datei wegen Größe gekürzt:"))}</strong> ${esc(parts.join(" · "))}</div></div>`;
      }
      if (meta.multiSheetWarning) {
        banners += `<div class="bvc-st-banner info"><div>${esc(tr5(`Excel con ${meta.sheetNames.length} hojas — leyendo «${meta.sheetNames[meta.activeSheet] || meta.activeSheet}». Cambia de hoja arriba si tus datos están en otra pestaña.`, `Excel workbook with ${meta.sheetNames.length} sheets — reading "${meta.sheetNames[meta.activeSheet] || meta.activeSheet}". Switch sheet above if needed.`, `Excel com ${meta.sheetNames.length} abas — lendo «${meta.sheetNames[meta.activeSheet] || meta.activeSheet}». Troque de aba acima se necessário.`, `Classeur Excel à ${meta.sheetNames.length} feuilles — lecture de « ${meta.sheetNames[meta.activeSheet] || meta.activeSheet} ». Changez d'onglet ci-dessus si besoin.`, `Excel-Datei mit ${meta.sheetNames.length} Blättern — aktiv: „${meta.sheetNames[meta.activeSheet] || meta.activeSheet}“. Blatt oben bei Bedarf wechseln.`))}</div></div>`;
      }
      if (!this.state.activeDatasetId && ((this.state.dataset && this.state.dataset.rows && this.state.dataset.rows.length) || this.state.corpusText) && t.guard && t.guard.userFileActive) {
        const fName = meta.fileName || "archivo";
        const fRows = (this.state.dataset && this.state.dataset.nRows) || (this.lastResult && this.lastResult.docsCount) || 0;
        let sheetHtml = "";
        if (this.activeXlsxBuffer && Array.isArray(meta.sheetNames) && meta.sheetNames.length > 1) {
          const sLbl = t.sheetLabel || tr5("Hoja:", "Sheet:", "Planilha:", "Feuille :", "Blatt:");
          sheetHtml = `<label for="stSheetSel" style="display:inline-flex;align-items:center;gap:.3rem;font-weight:600;margin:0;">${esc(sLbl)}
            <select id="stSheetSel" aria-label="${esc(sLbl)}">${meta.sheetNames.map((sn, idx) => `<option value="${idx}"${(meta.activeSheet === sn || meta.activeSheet === idx || meta.sheetIndex === idx) ? " selected" : ""}>${esc(sn)}</option>`).join("")}</select>
          </label>`;
        }
        banners += `<div class="st-userfile-bar"><span><strong>${esc(tpl(t.guard.userFileActive, { name: fName, n: fRows }))}</strong></span><span class="st-userfile-acts">${sheetHtml}<button type="button" id="stResetDemoBtn">${esc(t.guard.backToDemo || "Reset")}</button></span></div>`;
      }
      if (!this.state.activeDatasetId && meta.ignoredMetaCols && meta.ignoredMetaCols.length && t.guard && t.guard.piiShield) {
        const shown = meta.ignoredMetaCols.slice(0, 3).map(c => `«${c}»`).join(", ") + (meta.ignoredMetaCols.length > 3 ? ` (+${meta.ignoredMetaCols.length - 3})` : "");
        banners += `<div class="bvc-st-banner ok"><div>${esc(tpl(t.guard.piiShield, { cols: shown }))}</div></div>`;
      }
      if (!this.state.activeDatasetId && !this.smartGuideDismissed && this.state.dataset && this.state.dataset.nRows > 0) {
        const dsG = this.state.dataset;
        const likertN = meta.likertTextCount || 0;
        const openN = (meta.openTextCols && meta.openTextCols.length) || 0;
        const numN = (meta.realNumericCols && meta.realNumericCols.length) || 0;
        const hasGrp = (dsG.columns || []).some(c => dsG.schema[c] && (dsG.schema[c].type === "categorical" || dsG.schema[c].type === "binary") && dsG.schema[c].nUnique >= 2 && dsG.schema[c].nUnique <= 12);
        const rts = (global.BivecStudioI18n && global.BivecStudioI18n.ROUTES) || {};
        const cleanerUrl = (global.BivecI18n && global.BivecI18n.route("cleaner", this.lang))
          || ({ es: "/herramientas/limpiar-encuestas-excel/", pt: "/pt/limpeza-dados-questionario/", en: "/en/survey-data-cleaner/", fr: "/fr/nettoyer-enquete-excel/" }[this.lang] || "/en/survey-data-cleaner/");
        const mlUrl = { es: "/herramientas/machine-learning-redes-neuronales/", pt: "/pt/ferramentas/machine-learning-redes-neurais/", en: "/en/tools/machine-learning-neural-network-builder/", fr: "/fr/outils/machine-learning-reseaux-neurones/" }[this.lang] || "/en/tools/machine-learning-neural-network-builder/";
        const guideBtns = [];
        if (likertN >= 3) {
          const lb = tr5("1. Limpiar Likert y bots", "1. Clean Likert & bots", "1. Limpar Likert e bots", "1. Nettoyer Likert & bots", "1. Likert & Bots bereinigen (EN)");
          guideBtns.push(`<a class="st-guard-link primary" href="${cleanerUrl}">${lb}</a>`);
        }
        if (hasGrp && (numN >= 1 || likertN >= 2) && this.moduleId !== "table1" && rts.table1 && rts.table1[this.lang]) {
          const lb = tr5("Tabla 1 en Word", "Table 1 Word", "Tabela 1 Word", "Tableau 1 Word", "Tabelle 1 Word");
          guideBtns.push(`<a class="st-guard-link" href="${esc(rts.table1[this.lang])}">${lb}</a>`);
        }
        if (openN >= 1 && this.moduleId !== "iramuteq" && rts.iramuteq && rts.iramuteq[this.lang]) {
          const lb = tr5(`Preguntas abiertas (${openN}) · Texto`, `Open text (${openN}) · Lexical`, `Texto aberto (${openN}) · Léxico`, `Verbatims (${openN}) · Lexical`, `Freitext (${openN}) · Lexikalisch`);
          guideBtns.push(`<a class="st-guard-link" href="${esc(rts.iramuteq[this.lang])}">${lb}</a>`);
        }
        if (numN >= 2 && dsG.nRows >= 20) {
          const lb = tr5("Predecir con AutoML / Red Neuronal", "Predict with AutoML / NN", "Prever com AutoML / Rede Neural", "Prédire avec AutoML / Réseau", "Vorhersage mit AutoML / NN");
          guideBtns.push(`<a class="st-guard-link" href="${mlUrl}">${lb}</a>`);
        }
        if (guideBtns.length) {
          const gTitle = tr5(
            `Ruta sugerida para tu archivo (${dsG.nRows} filas · ${numN} numéricas · ${likertN} Likert · ${openN} texto abierto):`,
            `Smart Route (${dsG.nRows} rows · ${numN} numeric · ${likertN} Likert · ${openN} open-text):`,
            `Rota sugerida (${dsG.nRows} linhas · ${numN} numéricas · ${likertN} Likert · ${openN} texto aberto):`,
            `Parcours suggéré (${dsG.nRows} lignes · ${numN} numériques · ${likertN} Likert · ${openN} texte ouvert) :`,
            `Empfohlener Ablauf (${dsG.nRows} Zeilen · ${numN} numerisch · ${likertN} Likert · ${openN} Freitext):`
          );
          banners += `<div class="bvc-st-banner ok" id="stSmartGuide" style="flex-direction:column;align-items:flex-start;gap:.45rem;background:#F8FAFC;border-color:#CBD5E1;color:#0F172A;"><div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:8px;"><span><strong>${esc(gTitle)}</strong></span><button type="button" id="stDismissGuideBtn" style="border:none;background:transparent;color:#64748B;cursor:pointer;font-weight:700;font-size:0.875rem;padding:2px 6px;" aria-label="${esc(tr5("Cerrar", "Close", "Fechar", "Fermer", "Schließen"))}">✕</button></div><div style="display:flex;flex-wrap:wrap;gap:.4rem;">${guideBtns.join("")}</div></div>`;
        }
      }
      let activePiiScan = null;
      if (!this.state.activeDatasetId && !this.piiDismissed && this.state.dataset && Array.isArray(this.state.dataset.columns) && this.state.dataset.columns.length) {
        if (ensureAuxScript("/shared/bivec-pii-guard.js?v=20261231v467", "BivecPiiGuard", () => this.renderDynamic())) {
          activePiiScan = global.BivecPiiGuard.scanTable(this.state.dataset.columns, this.state.dataset.rows || [], { lang: this.lang });
          if (activePiiScan && activePiiScan.hasPii) {
            banners += global.BivecPiiGuard.renderBannerHtml(activePiiScan, this.lang, {
              showDropBtn: true,
              showDismissBtn: true,
              dropBtnId: "stPiiDropBtn",
              dismissBtnId: "stPiiDismissBtn"
            });
          }
        }
      }
      this._advisorHtml = "";
      if (this.moduleId === "bioplot" && this.lastResult && Array.isArray(this.lastResult.groups) && this.lastResult.groups.length >= 2) {
        if (ensureAuxScript("/shared/bivec-test-advisor.js?v=20261230v420", "BivecTestAdvisor", () => this.renderDynamic())) {
          const grps = this.lastResult.groups.map(g => g.values || []).filter(a => a.length >= 3);
          if (grps.length >= 2) {
            const rec = global.BivecTestAdvisor.recommend({ mode: grps.length === 2 ? "ind2" : "kw", groups: grps, lang: this.lang });
            if (rec) this._advisorHtml = global.BivecTestAdvisor.renderPillHtml(rec, this.lang, { showLink: this.lang === "es" });
          }
        }
      }
      if (this.moduleId === "roc" && this.lastResult && Array.isArray(this.lastResult.curves)) {
        const invCurves = this.lastResult.curves.filter(c => c.invertedWarning);
        if (invCurves.length) {
          const names = invCurves.map(c => `${c.marker} (AUC=${formatCellNum(c.auc, 3, sep)})`).join(", ");
          banners += `<div class="bvc-st-banner warn"><div><strong>${esc(tr5("Predictor con AUC < 0,50 (dirección inversa):", "Predictor with AUC < 0.50 (inverse direction):", "Preditor com AUC < 0,50 (direção inversa):", "Prédicteur avec AUC < 0,50 (sens inversé) :", "Prädiktor mit AUC < 0,50 (inverse Richtung):"))}</strong> ${esc(names)} — ${esc(tr5("No se invirtió en silencio; revisa si valores más bajos indican mayor riesgo.", "Not silently flipped; check whether lower values indicate higher risk.", "Não foi invertido silenciosamente; verifique se valores menores indicam maior risco.", "Non inversé silencieusement ; vérifiez si des valeurs basses indiquent un risque élevé.", "Nicht still invertiert; prüfen Sie, ob niedrigere Werte ein höheres Risiko bedeuten."))}</div></div>`;
        }
      }
      if (this.moduleId === "iramuteq" && this.lastResult && this.lastResult.totalSegments > 0 && this.lastResult.retentionWarning) {
        banners += `<div class="bvc-st-banner warn"><div><strong>${formatCellNum(this.lastResult.retentionPct, 1, sep)}%</strong> (${this.lastResult.classifiedCount}/${this.lastResult.totalSegments}) — ${esc(t.retentionWarn)}</div></div>`;
      }
      if (this.statusMsg) {
        banners += `<div class="bvc-st-banner info"><div>${esc(this.statusMsg)}</div></div>`;
      }
      bEl.innerHTML = banners;
      const piiDropBtn = bEl.querySelector("#stPiiDropBtn");
      if (piiDropBtn && activePiiScan && activePiiScan.piiColNames) {
        piiDropBtn.addEventListener("click", () => {
          const dsNow = this.state.dataset;
          if (!dsNow || !Array.isArray(dsNow.columns)) return;
          const keptCols = dsNow.columns.filter(c => !activePiiScan.piiColNames.has(c));
          if (!keptCols.length) return;
          const keptRows = (dsNow.rows || []).map(row => {
            const obj = {};
            keptCols.forEach(c => { obj[c] = row[c]; });
            return obj;
          });
          this.state.dataset = global.BivecStudioIO.buildDatasetObject(keptCols, keptRows, Object.assign({}, dsNow.meta || {}));
          this.applySmartDefaults(null);
          this.saveUserFileToSession();
          this.recomputeAndRender();
        });
      }
      const piiDisBtn = bEl.querySelector("#stPiiDismissBtn");
      if (piiDisBtn) {
        piiDisBtn.addEventListener("click", () => {
          this.piiDismissed = true;
          const card = piiDisBtn.closest(".bvc-pii-banner");
          if (card) card.remove();
        });
      }
      const sheetSel = bEl.querySelector("#stSheetSel");
      if (sheetSel) sheetSel.addEventListener("change", () => this.switchExcelSheet(sheetSel.value));
      const rstBtn = bEl.querySelector("#stResetDemoBtn");
      if (rstBtn) {
        rstBtn.addEventListener("click", () => {
          this.clearUserFileSession();
          if (this.defaultDatasetId) this.loadRegistryDataset(this.defaultDatasetId);
        });
      }
      const disGuide = bEl.querySelector("#stDismissGuideBtn");
      if (disGuide) {
        disGuide.addEventListener("click", () => {
          this.smartGuideDismissed = true;
          const card = bEl.querySelector("#stSmartGuide");
          if (card) card.remove();
        });
      }

      // 3. Controls Panel + 4. Output Canvas
      this.renderControls();
      this.renderOutput();
    }

    renderControls() {
      const el = this.root.querySelector("#stControls");
      // Snapshot active scroll positions before re-rendering
      el.querySelectorAll(".st-col-list[data-list-cls]").forEach(n => {
        this.colScrollTop[n.getAttribute("data-list-cls")] = n.scrollTop;
      });
      const t = this.t;
      const ds = this.state.dataset || { columns: [], schema: {}, nRows: 0 };
      const o = this.state.opts;
      const cols = ds.columns.filter(c => ds.schema[c] && ds.schema[c].type !== "id" && ds.schema[c].type !== "meta");
      const numCols = cols.filter(c => ds.schema[c].type === "numeric");
      const binCols = cols.filter(c => ds.schema[c].type === "binary" || (ds.schema[c].type === "categorical" && ds.schema[c].nUnique === 2));
      const catCols = cols.filter(c => (ds.schema[c].type === "categorical" || ds.schema[c].type === "binary") && ds.schema[c].nUnique <= 20);
      const txtCols = cols
        .filter(c => ds.schema[c].type === "text")
        .sort((a, b) => ((ds.schema[b].avgLen || 0) * Math.log((ds.schema[b].nUnique || 1) + 1)) - ((ds.schema[a].avgLen || 0) * Math.log((ds.schema[a].nUnique || 1) + 1)));
      const ps = t.plotStyles || {};
      const tm = t.testModes || {};
      const am = t.adjMethods || {};
      const bm = t.bracketModes || {};
      const cf = t.confTypes || {};
      const baM = t.baModes || {};

      const makeSelect = (id, label, list, current, allowNone) => `
        <div class="st-field">
          <label for="${id}">${esc(label)}</label>
          <select id="${id}">
            ${allowNone ? `<option value="">—</option>` : ""}
            ${list.map(c => `<option value="${esc(c)}"${current === c ? " selected" : ""}>${esc((ds.schema[c] && ds.schema[c].label) || c)}</option>`).join("")}
          </select>
        </div>`;

      const renderChip = (cls, c, selectedArr) => {
        const info = ds.schema[c] || { type: "categorical", label: c, spark: [] };
        const chk = (selectedArr || []).includes(c);
        const sparkHtml = info.spark && info.spark.length
          ? `<span class="st-spark">${info.spark.map(h => `<span style="height:${Math.max(2, Math.round(h * 13))}px"></span>`).join("")}</span>`
          : `<span style="font-size:0.8125rem;color:#64748B;flex-shrink:0;">${info.nUnique || ""}</span>`;
        return `<label class="st-col-chip${chk ? " checked" : ""}" title="${esc(info.label)}">
          <span class="st-col-chip-main">
            <input type="checkbox" class="${cls}" value="${esc(c)}" aria-label="${esc(info.label)}"${chk ? " checked" : ""} />
            <span class="st-type-dot st-type-${esc(info.type)}"></span>
            <span class="st-col-chip-txt">${esc(info.label)}</span>
          </span>
          ${sparkHtml}
        </label>`;
      };

      const makeChipList = (cls, label, list, selectedArr, optKey) => {
        const selSet = new Set(selectedArr || []);
        const selCount = list.filter(c => selSet.has(c)).length;
        const qStr = (this.colFilter[cls] || "").trim().toLowerCase();
        const showTools = list.length > 10;
        const filtered = qStr
          ? list.filter(c => (((ds.schema[c] && ds.schema[c].label) || c) + " " + c).toLowerCase().includes(qStr))
          : list;

        let listBody = "";
        if (!qStr && cls === "ctlVarChk") {
          const normalCols = filtered.filter(c => !(ds.schema[c] && ds.schema[c].isLikertText));
          const likertCols = filtered.filter(c => ds.schema[c] && ds.schema[c].isLikertText);
          if (likertCols.length >= 8 && normalCols.length >= 1) {
            const foldLbl = tpl(t.likertFold || "Show {n} text Likert items", { n: likertCols.length });
            const isOpen = Boolean(this.likertFoldOpen[cls]);
            listBody = normalCols.map(c => renderChip(cls, c, selectedArr)).join("")
              + `<details class="st-likert-fold" data-fold-cls="${cls}"${isOpen ? " open" : ""}>
                  <summary>${esc(foldLbl)}</summary>
                  <div class="st-likert-fold-body">${likertCols.map(c => renderChip(cls, c, selectedArr)).join("")}</div>
                </details>`;
          } else {
            listBody = filtered.map(c => renderChip(cls, c, selectedArr)).join("");
          }
        } else {
          listBody = filtered.map(c => renderChip(cls, c, selectedArr)).join("");
        }

        return `
        <div class="st-field">
          <div class="st-col-head">
            <label>${esc(label)}</label>
            <span class="st-col-count">${selCount} / ${list.length}</span>
          </div>
          ${showTools ? `<div class="st-col-tools">
            <input type="search" class="st-col-search" data-col-search="${cls}" value="${esc(this.colFilter[cls] || "")}" placeholder="${esc(t.colSearchPh || "Filter…")}" aria-label="${esc(t.colSearchPh || "Filter")}" />
            <button type="button" class="st-mini-act" data-col-quick="main" data-col-cls="${cls}" data-col-key="${optKey}">${esc(t.colQuickMain || "Top 7")}</button>
            <button type="button" class="st-mini-act" data-col-quick="clear" data-col-cls="${cls}" data-col-key="${optKey}">${esc(t.colQuickClear || "Clear")}</button>
          </div>` : ""}
          <div class="st-col-list" data-list-cls="${cls}">
            ${listBody}
          </div>
        </div>`;
      };

      let basicHtml = "";
      let advHtml = "";

      if (this.moduleId === "table1") {
        const t1Vars = cols.filter(c => c !== o.groupCol && ds.schema[c].type !== "text");
        const t1Ordered = t1Vars.filter(c => !ds.schema[c].isLikertText).concat(t1Vars.filter(c => ds.schema[c].isLikertText));
        basicHtml += makeSelect("ctlGroup", t.colGroup, catCols, o.groupCol, true);
        basicHtml += makeChipList("ctlVarChk", t.colVars, t1Ordered, o.vars, "vars");
        advHtml += `<label class="st-check" for="ctlConsort"><input type="checkbox" id="ctlConsort" aria-label="${esc(t.consortToggle)}"${o.consortMode ? " checked" : ""}/><span>${esc(t.consortToggle)}</span></label>`;
      } else if (this.moduleId === "bioplot") {
        basicHtml += makeSelect("ctlGroup", t.colGroup, catCols, o.groupCol, false);
        basicHtml += makeSelect("ctlValue", t.colValue, numCols, o.valueCol, false);
        basicHtml += `<div class="st-field"><label for="ctlStyle">${esc(t.styleLabel)}</label><select id="ctlStyle">
          <option value="violin"${o.plotStyle==="violin"?" selected":""}>${esc(ps.violin || "Violin + box + dots")}</option>
          <option value="box"${o.plotStyle==="box"?" selected":""}>${esc(ps.box || "Box + dots")}</option>
          <option value="bar"${o.plotStyle==="bar"?" selected":""}>${esc(ps.bar || "Bar + dots")}</option>
          <option value="superplot"${o.plotStyle==="superplot"?" selected":""}>${esc(ps.superplot || "SuperPlot")}</option>
        </select></div>`;
        advHtml += makeSelect("ctlRep", t.colReplicate, catCols.filter(c => c !== o.groupCol), o.replicateCol, true);
        advHtml += `<label class="st-check" for="ctlBrackets"><input type="checkbox" id="ctlBrackets" aria-label="${esc(t.bracketsToggle)}"${o.showBrackets ? " checked" : ""}/><span>${esc(t.bracketsToggle)}</span></label>`;
        advHtml += `<label class="st-check" for="ctlPoints"><input type="checkbox" id="ctlPoints" aria-label="${esc(t.pointsToggle)}"${o.showPoints ? " checked" : ""}/><span>${esc(t.pointsToggle)}</span></label>`;
        advHtml += `<div class="st-field"><label for="ctlTestMode">${esc(t.testModeLabel)}</label><select id="ctlTestMode">
          <option value="auto"${o.testMode==="auto"?" selected":""}>${esc(tm.auto || "Automatic")}</option>
          <option value="param"${o.testMode==="param"?" selected":""}>${esc(tm.param || "Parametric")}</option>
          <option value="nonparam"${o.testMode==="nonparam"?" selected":""}>${esc(tm.nonparam || "Non-parametric")}</option>
        </select></div>`;
        advHtml += `<div class="st-field"><label for="ctlAdj">${esc(t.adjLabel)}</label><select id="ctlAdj">
          <option value="holm"${o.adjMethod==="holm"?" selected":""}>${esc(am.holm || "Holm-Bonferroni")}</option>
          <option value="bh"${o.adjMethod==="bh"?" selected":""}>${esc(am.bh || "Benjamini-Hochberg (FDR)")}</option>
          <option value="bonferroni"${o.adjMethod==="bonferroni"?" selected":""}>${esc(am.bonferroni || "Bonferroni")}</option>
          <option value="none"${o.adjMethod==="none"?" selected":""}>${esc(am.none || "Unadjusted")}</option>
        </select></div>`;
        advHtml += `<div class="st-field"><label for="ctlBMode">${esc(t.bracketModeLabel || "Bracket label")}</label><select id="ctlBMode">
          <option value="stars"${o.bracketMode==="stars"?" selected":""}>${esc(bm.stars || "Stars (* / ** / ***)")}</option>
          <option value="pval"${o.bracketMode==="pval"?" selected":""}>${esc(bm.pval || "Exact p-value")}</option>
        </select></div>`;
      } else if (this.moduleId === "roc") {
        basicHtml += makeSelect("ctlOutcome", t.colOutcome, binCols.length ? binCols : catCols, o.outcomeCol, false);
        basicHtml += makeChipList("ctlMarkerChk", t.colMarkers, numCols.filter(c => c !== o.outcomeCol), o.markers, "markers");
        advHtml += `<label class="st-check" for="ctlPaired"><input type="checkbox" id="ctlPaired" aria-label="${esc(t.pairedToggle)}"${o.paired ? " checked" : ""}/><span>${esc(t.pairedToggle)}</span></label>`;
      } else if (this.moduleId === "km") {
        basicHtml += makeSelect("ctlTime", t.colTime, numCols, o.timeCol, false);
        basicHtml += makeSelect("ctlEvent", t.colEvent, binCols.length ? binCols : catCols, o.eventCol, false);
        basicHtml += makeSelect("ctlGroup", t.colGroup, catCols, o.groupCol, true);
        advHtml += `<label class="st-check" for="ctlCI"><input type="checkbox" id="ctlCI" aria-label="${esc(t.ciToggle)}"${o.showCI ? " checked" : ""}/><span>${esc(t.ciToggle)}</span></label>`;
        advHtml += `<label class="st-check" for="ctlCens"><input type="checkbox" id="ctlCens" aria-label="${esc(t.censorToggle)}"${o.showCensors ? " checked" : ""}/><span>${esc(t.censorToggle)}</span></label>`;
        advHtml += `<div class="st-field"><label for="ctlConfType">${esc(t.confTypeLabel)}</label><select id="ctlConfType">
          <option value="log-log"${o.confType==="log-log"?" selected":""}>${esc(cf["log-log"] || "log-log (NEJM)")}</option>
          <option value="log"${o.confType==="log"?" selected":""}>${esc(cf.log || "log (R)")}</option>
        </select></div>`;
      } else if (this.moduleId === "bland_altman") {
        basicHtml += makeSelect("ctlMethA", t.colMethodA, numCols, o.methodA, false);
        basicHtml += makeSelect("ctlMethB", t.colMethodB, numCols, o.methodB, false);
        advHtml += `<label class="st-check" for="ctlPropBias"><input type="checkbox" id="ctlPropBias" aria-label="${esc(t.propBiasToggle)}"${o.showPropBias ? " checked" : ""}/><span>${esc(t.propBiasToggle)}</span></label>`;
        advHtml += `<div class="st-field"><label for="ctlBaMode">${esc(t.baModeLabel)}</label><select id="ctlBaMode">
          <option value="difference"${o.baMode==="difference"?" selected":""}>${esc(baM.difference || "Difference (A − B)")}</option>
          <option value="percent"${o.baMode==="percent"?" selected":""}>${esc(baM.percent || "Percent (%)")}</option>
          <option value="log_ratio"${o.baMode==="log_ratio"?" selected":""}>${esc(baM.log_ratio || "Log10 ratio")}</option>
        </select></div>`;
      } else if (this.moduleId === "iramuteq") {
        if (!this.state.corpusText && (txtCols.length || cols.length)) {
          basicHtml += makeSelect("ctlTextCol", t.textColLabel, txtCols.length ? txtCols : cols, o.textCol, false);
          advHtml += makeChipList("ctlMetaChk", t.metaColsLabel, catCols.filter(c => !ds.schema[c].isLikertText), o.metaCols, "metaCols");
        }
        basicHtml += `<div class="st-field"><label for="ctlK">${esc(t.kClassesLabel)}: <strong id="ctlKVal">${o.k}</strong></label><input type="range" id="ctlK" min="2" max="6" value="${o.k}" style="width:100%;"/></div>`;
        advHtml += `<div class="st-field"><label for="ctlSegSize">${esc(t.segSizeLabel)}</label><input type="number" id="ctlSegSize" min="15" max="80" value="${o.segSize}"/></div>`;
      }

      // Always expose Manuscript Output Language inside Advanced Options too (usable on Table / Methods / Code tabs!)
      advHtml += `<div class="st-field"><label for="stOutLangAdv">${esc(t.outLangLabel)}</label><select id="stOutLangAdv">
        <option value="en"${this.state.outLang==="en"?" selected":""}>English (PubMed)</option>
        <option value="es"${this.state.outLang==="es"?" selected":""}>Español</option>
        <option value="pt"${this.state.outLang==="pt"?" selected":""}>Português</option>
        <option value="fr"${this.state.outLang==="fr"?" selected":""}>Français</option>
      </select></div>`;

      const advWrap = advHtml
        ? `<details class="st-adv" id="stAdvBox"${this.state.advOpen ? " open" : ""}><summary>${esc(t.advSummary || "Advanced options")}</summary>${advHtml}</details>`
        : "";

      el.innerHTML = basicHtml + advWrap;

      // Restore scrollTop on chip lists
      el.querySelectorAll(".st-col-list[data-list-cls]").forEach(n => {
        const cls = n.getAttribute("data-list-cls");
        if (this.colScrollTop[cls] > 0) n.scrollTop = this.colScrollTop[cls];
      });
      el.querySelectorAll(".st-likert-fold[data-fold-cls]").forEach(d => {
        d.addEventListener("toggle", () => { this.likertFoldOpen[d.getAttribute("data-fold-cls")] = d.open; });
      });

      const advBox = el.querySelector("#stAdvBox");
      if (advBox) advBox.addEventListener("toggle", () => { this.state.advOpen = advBox.open; });

      const outAdv = el.querySelector("#stOutLangAdv");
      if (outAdv) outAdv.addEventListener("change", () => { this.pushUndo(); this.state.outLang = outAdv.value; this.recomputeAndRender(); });

      // Live search filter on wide variable lists
      el.querySelectorAll("[data-col-search]").forEach(inp => {
        inp.addEventListener("input", () => {
          const cls = inp.getAttribute("data-col-search");
          this.colFilter[cls] = inp.value;
          const pos = inp.selectionStart;
          this.renderControls();
          const fresh = el.querySelector(`[data-col-search="${cls}"]`);
          if (fresh) { fresh.focus(); try { fresh.setSelectionRange(pos, pos); } catch {} }
        });
      });

      el.querySelectorAll("[data-col-quick]").forEach(btn => {
        btn.addEventListener("click", () => {
          const action = btn.getAttribute("data-col-quick");
          const key = btn.getAttribute("data-col-key");
          this.pushUndo();
          if (action === "clear") {
            this.state.opts[key] = [];
          } else {
            const t1All = cols.filter(c => c !== o.groupCol && ds.schema[c].type !== "text");
            const ordered = t1All.filter(c => !ds.schema[c].isLikertText).concat(t1All.filter(c => ds.schema[c].isLikertText));
            this.state.opts[key] = key === "markers" ? numCols.filter(c => c !== o.outcomeCol).slice(0, 3) : ordered.slice(0, 7);
          }
          this.recomputeAndRender();
        });
      });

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
          const listEl = cb.closest(".st-col-list");
          if (listEl) this.colScrollTop[cls] = listEl.scrollTop;
          this.pushUndo();
          const cur = new Set(this.state.opts[key] || []);
          if (cb.checked) cur.add(cb.value);
          else cur.delete(cb.value);
          this.state.opts[key] = Array.from(cur);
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
      const ctlKVal = el.querySelector("#ctlKVal");
      if (ctlK) {
        ctlK.addEventListener("input", () => { if (ctlKVal) ctlKVal.textContent = ctlK.value; });
        ctlK.addEventListener("change", () => { this.pushUndo(); this.state.opts.k = Number(ctlK.value); this.state.activeClass = null; this.recomputeAndRender(); });
      }
      const ctlSeg = el.querySelector("#ctlSegSize");
      if (ctlSeg) ctlSeg.addEventListener("change", () => { this.pushUndo(); this.state.opts.segSize = Math.max(15, Math.min(80, Number(ctlSeg.value) || 36)); this.recomputeAndRender(); });
    }

    buildGuardrailHtml() {
      const t = this.t;
      const g = t.guard || {};
      const ds = this.state.dataset || { columns: [], schema: {}, meta: {} };
      const meta = ds.meta || {};
      const routes = (global.BivecStudioI18n && global.BivecStudioI18n.ROUTES) || {};
      const likert = meta.likertTextCount || 0;
      const openN = (meta.openTextCols && meta.openTextCols.length) || 0;
      const realNumN = (meta.realNumericCols && meta.realNumericCols.length) || 0;
      const hasGroups = (ds.columns || []).some(c => ds.schema[c] && (ds.schema[c].type === "categorical" || ds.schema[c].type === "binary") && ds.schema[c].nUnique >= 2 && ds.schema[c].nUnique <= 12);

      let reason = "";
      const modLabels = t.modNames || { table1: "Table 1", bioplot: "BioPlot", roc: "ROC Curve", km: "Kaplan-Meier", bland_altman: "Bland-Altman", iramuteq: "IRaMuTeQ Web" };
      const modName = modLabels[this.moduleId] || this.moduleId;
      if (this.lastResult && this.lastResult.error) {
        reason = t.errSmallCorpus || this.lastResult.error;
      } else if (likert >= 3 && realNumN === 0 && this.moduleId !== "table1" && this.moduleId !== "iramuteq") {
        reason = tpl(g.guardLikert || t.noData, { likert, open: openN });
      } else if (this.moduleId === "roc") {
        reason = g.guardNeedRoc || t.noData;
      } else if (this.moduleId === "km") {
        reason = g.guardNeedKm || t.noData;
      } else if (this.moduleId === "bland_altman") {
        reason = g.guardNeedBa || t.noData;
      } else if (this.moduleId === "iramuteq") {
        reason = g.guardNeedText || t.noData;
      } else {
        reason = tpl(g.guardNeedNum || t.noData, { mod: modName });
      }

      const links = [];
      if (likert >= 3 && g.guardCleanHref) {
        links.push(`<a class="st-guard-link primary" href="${esc(g.guardCleanHref)}">${esc(g.guardCleanCta)}</a>`);
      }
      if (openN >= 1 && this.moduleId !== "iramuteq" && routes.iramuteq && routes.iramuteq[this.lang]) {
        const iraLbl = openN === 1 && g.guardIraCtaOne ? g.guardIraCtaOne : tpl(g.guardIraCta, { open: openN });
        links.push(`<a class="st-guard-link${links.length ? "" : " primary"}" href="${esc(routes.iramuteq[this.lang])}">${esc(iraLbl)}</a>`);
      }
      if (hasGroups && this.moduleId !== "table1" && routes.table1 && routes.table1[this.lang]) {
        links.push(`<a class="st-guard-link" href="${esc(routes.table1[this.lang])}">${esc(g.guardT1Cta)}</a>`);
      }

      return `<div class="st-guardrail" role="alert">
        <h3>${esc(g.guardTitle || t.noData)}</h3>
        <p>${esc(reason)}</p>
        ${links.length ? `<div class="st-guard-links">${links.join("")}</div>` : ""}
      </div>`;
    }

    highlightQuoteUnicode(rawText, hits) {
      const s = String(rawText || "");
      const terms = (hits || []).filter(Boolean).sort((a, b) => b.length - a.length);
      if (!terms.length) return esc(s);
      const pat = terms.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
      let re;
      try {
        re = new RegExp(`(?<![\\p{L}\\p{N}_])(${pat})(?![\\p{L}\\p{N}_])`, "giu");
      } catch {
        re = new RegExp(`\\b(${pat})\\b`, "gi");
      }
      let out = "", lastIdx = 0, m;
      while ((m = re.exec(s)) !== null) {
        out += esc(s.slice(lastIdx, m.index)) + `<mark>${esc(m[0])}</mark>`;
        lastIdx = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      out += esc(s.slice(lastIdx));
      return out;
    }

    async copyTableForWord(btn) {
      const mat = this.buildTableMatrix();
      const safeTsvCell = (v) => {
        const s = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ");
        const trimmed = s.trimStart();
        if (/^[=+@]/.test(trimmed)) return "'" + s;
        if (trimmed.startsWith("-") && !/^(?:-+|-\d+(?:[.,]\d+)?(?:\s*%|\s*\([^)=+@]*\))?)$/.test(trimmed)) return "'" + s;
        return s;
      };
      const tsv = [mat.headers.map(safeTsvCell).join("\t")].concat(mat.rows.map(r => r.cells.map(safeTsvCell).join("\t"))).join("\n");
      const htmlTbl = `<table style="border-collapse:collapse;font-family:Calibri,Arial,sans-serif;font-size:10pt;">
        <thead><tr>${mat.headers.map(h => `<th style="border-top:1.5pt solid #0F172A;border-bottom:1pt solid #0F172A;padding:4px 8px;text-align:left;font-weight:700;">${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${mat.rows.map((r, ri) => `<tr>${r.cells.map((c, ci) => `<td style="padding:3px 8px;${ri === mat.rows.length - 1 ? "border-bottom:1.5pt solid #0F172A;" : ""}${r.isSub && ci === 0 ? "padding-left:18px;" : ""}${r.isHead ? "font-weight:600;" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>`;
      const origTxt = btn ? btn.textContent : "";
      const flash = () => {
        if (!btn) return;
        btn.textContent = this.t.copiedRich || "✓ Copied";
        setTimeout(() => { btn.textContent = origTxt; }, 1600);
      };
      try {
        if (typeof ClipboardItem !== "undefined" && navigator.clipboard && navigator.clipboard.write) {
          await navigator.clipboard.write([new ClipboardItem({
            "text/html": new Blob([htmlTbl], { type: "text/html" }),
            "text/plain": new Blob([tsv], { type: "text/plain" })
          })]);
          flash();
          return;
        }
      } catch {}
      if (global.BivecCopy) global.BivecCopy(tsv, btn);
    }

    renderOutput() {
      const el = this.root.querySelector("#stOutput");
      const t = this.t;
      const sep = t.decSep || ",";
      const o = this.state.opts;
      const tab = this.state.activeTab;
      const pals = t.palettes || {};
      const presL = t.presets || {};
      const fOpts = t.fontScaleOpts || { "1": "100%", "1.15": "+15%", "1.3": "+30%" };
      const tb = (global.BivecStudioI18n.I18N[this.state.outLang] || t).tbl || {};
      const ds = this.state.dataset || { columns: [], schema: {} };

      const tabsHtml = `
        <div class="st-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="${tab==="figure"}" class="st-tab${tab==="figure"?" active":""}" data-tab="figure">${esc(t.tabFigure)}</button>
          <button type="button" role="tab" aria-selected="${tab==="table"}" class="st-tab${tab==="table"?" active":""}" data-tab="table">${esc(t.tabTable)}</button>
          <button type="button" role="tab" aria-selected="${tab==="methods"}" class="st-tab${tab==="methods"?" active":""}" data-tab="methods">${esc(t.tabMethods)}</button>
          <button type="button" role="tab" aria-selected="${tab==="code"}" class="st-tab${tab==="code"?" active":""}" data-tab="code">${esc(t.tabCode)}</button>
        </div>`;

      // 1-Tap Question Switcher right above results when IRaMuTeQ detects >= 2 open-ended questions in Excel/CSV
      let quickQBarHtml = "";
      if (this.moduleId === "iramuteq" && !this.state.corpusText && ds.columns && ds.columns.length) {
        const openCols = ds.columns
          .filter(c => ds.schema[c] && ds.schema[c].type === "text")
          .sort((a, b) => ((ds.schema[b].avgLen || 0) * Math.log((ds.schema[b].nUnique || 1) + 1)) - ((ds.schema[a].avgLen || 0) * Math.log((ds.schema[a].nUnique || 1) + 1)));
        if (openCols.length >= 2) {
          const qLbl = tpl((t.guard && t.guard.quickQLabel) || "Open question ({n}):", { n: openCols.length });
          quickQBarHtml = `<div class="st-q-bar">
            <label for="stQuickTextCol">${esc(qLbl)}</label>
            <select id="stQuickTextCol">
              ${openCols.map(c => `<option value="${esc(c)}"${o.textCol === c ? " selected" : ""}>${esc((ds.schema[c] && ds.schema[c].label) || c)}</option>`).join("")}
            </select>
          </div>`;
        }
      }

      const verdictTxt = this.buildPlainVerdict();
      const verdictHtml = verdictTxt
        ? `<div class="st-takeaway" role="status"><span class="st-takeaway-k">${esc((t.verdict && t.verdict.badge) || "Summary")}</span><p class="st-takeaway-txt">${esc(verdictTxt)}</p></div>`
        : "";

      const isErrorState = !this.lastResult || Boolean(this.lastResult.error);
      let bodyHtml = "";
      if (isErrorState) {
        bodyHtml = this.buildGuardrailHtml();
      } else if (tab === "figure") {
        if (this.lastSvgInfo) {
          const pf = this.lastSvgInfo.preflight;
          const presets = Object.values(global.BivecStudioCharts.JOURNAL_PRESETS);
          const curPresetLbl = presL[o.presetId] || (presets.find(p => p.id === o.presetId) || {}).label || o.presetId;
          if (this.moduleId === "iramuteq" && this.reinertSanitInfo) {
            const si = this.reinertSanitInfo;
            const sc = si.semiCount > 0 ? `${si.semiCount} ";"` : `";"`;
            const chipTxt = this.lang === "en"
              ? `UTF-8 normalized · ${sc} sanitized · 0 R install`
              : this.lang === "pt"
                ? `UTF-8 normalizado · ${sc} sanitizados · 0 instalação R`
                : this.lang === "fr"
                  ? `UTF-8 normalisé · ${sc} nettoyés · 0 installation R`
                  : this.lang === "de"
                    ? `UTF-8 normalisiert · ${sc} bereinigt · 0 R-Installation`
                    : `UTF-8 normalizado · ${sc} sanitizados · 0 instalación R`;
            bodyHtml += `<div class="st-sanit-chip" role="status"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5.2-3.4 9.8-8 11-4.6-1.2-8-5.8-8-11V6l8-4z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg><span>${esc(chipTxt)}</span></div>`;
          }
          bodyHtml += `<div class="st-stage-wrap">
            <button type="button" class="st-zoom-btn" data-zoom-target="main" aria-label="${esc(t.zoomBtn || "Zoom")}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg> ${esc(t.zoomBtn || "Zoom")}</button>
            <div class="st-stage" id="stMainSvgStage">${this.lastSvgInfo.svg}</div>
          </div>`;

          // IRaMuTeQ Full-Width Linked Stack (Similarity Network + 2D AFC + Illustrative Vars + Verbatim Quotes)
          if (this.moduleId === "iramuteq" && this.lastResult.classes) {
            const cls = this.lastResult.classes;
            const act = this.state.activeClass;
            const selClasses = act ? cls.filter(c => c.id === act) : cls;
            const illustPills = selClasses
              .flatMap(c => (c.illustrative || []).slice(0, act ? 5 : 2).map(iv => ({ cls: c.label, tag: iv.star || iv.tag || "", chi2: iv.chi2 })))
              .filter(iv => iv.tag)
              .slice(0, 8);
            const quotes = [].concat(...selClasses.map(c => c.quotes.slice(0, act ? 8 : 2).map(q => Object.assign({ classLabel: c.label, classId: c.id }, q))));
            bodyHtml += `<div class="st-voyant-stack">
              ${this.lastSimSvgInfo ? `<div class="st-subcard">
                <div class="st-subcard-hd">
                  <button type="button" class="st-ov-btn" data-dl-extra="sim-png">PNG</button>
                  <button type="button" class="st-ov-btn" data-dl-extra="sim-svg">SVG</button>
                  <button type="button" class="st-ov-btn" data-zoom-target="sim"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg> ${esc(t.zoomBtn || "Zoom")}</button>
                </div>
                <div class="st-stage" id="stSimStage">${this.lastSimSvgInfo.svg}</div>
              </div>` : ""}
              <div class="st-subcard">
                ${this.lastAfcSvgInfo ? `<div class="st-subcard-hd">
                  <button type="button" class="st-ov-btn" data-dl-extra="afc-png">PNG</button>
                  <button type="button" class="st-ov-btn" data-dl-extra="afc-svg">SVG</button>
                  <button type="button" class="st-ov-btn" data-zoom-target="afc"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg> ${esc(t.zoomBtn || "Zoom")}</button>
                </div>` : ""}
                <div class="st-stage" id="stAfcStage">${this.lastAfcSvgInfo ? this.lastAfcSvgInfo.svg : ""}</div>
              </div>
              <div class="st-subcard">
                <div class="st-class-pills">
                  <button type="button" class="st-class-pill${!act ? " active" : ""}" data-cls-pick="">${esc(t.allClasses)}</button>
                  ${cls.map(c => `<button type="button" class="st-class-pill${act === c.id ? " active" : ""}" data-cls-pick="${c.id}">${esc(c.label)} (${formatCellNum(c.pct, 0, sep)}%)</button>`).join("")}
                </div>
                ${illustPills.length ? `<details class="st-illust"><summary>${esc(String(t.illustLabel || "Variables").replace(/[\s:*()]+$/, ""))} (${illustPills.length})</summary><div class="st-illust-row">${illustPills.map(iv => `<span class="st-illust-pill">${esc(iv.cls)} · *${esc(String(iv.tag).replace(/^\*+/, ""))} (χ²=${formatCellNum(iv.chi2, 1, sep)})</span>`).join("")}</div></details>` : ""}
                <div style="font-size:.9375rem;font-weight:700;margin:.9rem 0 .5rem;">${esc(t.quotesTitle)}</div>
                <div class="st-quotes-grid">
                  ${quotes.map(q => {
                    const txt = this.highlightQuoteUnicode(q.text, q.hits);
                    const quoteStr = `[${q.docId}, ${q.classLabel}, χ²=${q.score}] "${q.text}"`;
                    return `<div class="st-quote-card">
                      <div class="st-quote-meta"><span><strong>${esc(q.classLabel)}</strong> · ${esc(q.docId)} · χ²=${q.score}</span><button type="button" class="st-ov-btn" data-copy-q="${esc(quoteStr)}" title="${esc(t.copyQuote)}" aria-label="${esc(t.copyQuote)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button></div>
                      <div>${txt}</div>
                    </div>`;
                  }).join("")}
                </div>
              </div>
            </div>`;
          }

          // Collapsible Pre-Print + Font Scale + Manuscript Language Drawer
          bodyHtml += `<details class="st-preprint-box" id="stPreprintBox"${this.state.preprintOpen ? " open" : ""}>
            <summary>
              <span>${esc(t.preprintSummary || t.preprintTitle)} · <span style="font-weight:500;color:#475569;">${esc(curPresetLbl)}</span></span>
              <span style="display:inline-flex;align-items:center;gap:.5rem;">
                <span class="st-preflight ${pf.ok ? "ok" : "warn"}">${pf.ok ? "<svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align:-0.15em;\" aria-hidden=\"true\"><polyline points=\"20 6 9 17 4 12\"/></svg>" : ""} ${formatCellNum(pf.effectivePt, 1, sep)} pt</span>
                <span style="font-size:0.8125rem;color:#142B47;font-weight:600;">${esc(t.preprintCustomize || "Customize")}</span>
              </span>
            </summary>
            <div class="st-preprint-grid">
              <label>${esc(t.presetLabel)}
                <select class="st-select" id="stPresetSel" style="min-height:32px;font-size:0.8125rem;">
                  ${presets.map(p => `<option value="${p.id}"${o.presetId === p.id ? " selected" : ""}>${esc(presL[p.id] || p.label)}</option>`).join("")}
                </select>
              </label>
              <label>${esc(t.paletteLabel)}
                <select class="st-select" id="stPalSel" style="min-height:32px;font-size:0.8125rem;">
                  <option value="okabe"${o.palette==="okabe"?" selected":""}>${esc(pals.okabe || "Okabe-Ito")}</option>
                  <option value="nature"${o.palette==="nature"?" selected":""}>${esc(pals.nature || "Nature / Science")}</option>
                  <option value="lancet"${o.palette==="lancet"?" selected":""}>${esc(pals.lancet || "The Lancet")}</option>
                  <option value="viridis"${o.palette==="viridis"?" selected":""}>${esc(pals.viridis || "Viridis")}</option>
                  <option value="bw"${o.palette==="bw"?" selected":""}>${esc(pals.bw || "Grayscale")}</option>
                </select>
              </label>
              <label>${esc(t.fontScaleLabel || "Font size")}
                <select class="st-select" id="stFontScaleSel" style="min-height:32px;font-size:0.8125rem;">
                  <option value="1"${Number(o.fontScale||1)===1?" selected":""}>${esc(fOpts["1"] || "100%")}</option>
                  <option value="1.15"${Number(o.fontScale)===1.15?" selected":""}>${esc(fOpts["1.15"] || "+15%")}</option>
                  <option value="1.3"${Number(o.fontScale)===1.3?" selected":""}>${esc(fOpts["1.3"] || "+30%")}</option>
                </select>
              </label>
              <label>${esc(t.cbLabel)}
                <select class="st-select" id="stCbSel" style="min-height:32px;font-size:0.8125rem;">
                  <option value="normal"${o.colorblind==="normal"?" selected":""}>${esc(t.cbNormal)}</option>
                  <option value="deuter"${o.colorblind==="deuter"?" selected":""}>${esc(t.cbDeuter)}</option>
                  <option value="protan"${o.colorblind==="protan"?" selected":""}>${esc(t.cbProtan)}</option>
                  <option value="tritan"${o.colorblind==="tritan"?" selected":""}>${esc(t.cbTritan)}</option>
                  <option value="bw"${o.colorblind==="bw"?" selected":""}>${esc(t.cbBw)}</option>
                </select>
              </label>
              <label>${esc(t.outLangLabel)}
                <select class="st-select" id="stOutLangSel" style="min-height:32px;font-size:0.8125rem;">
                  <option value="en"${this.state.outLang==="en"?" selected":""}>English (PubMed)</option>
                  <option value="es"${this.state.outLang==="es"?" selected":""}>Español</option>
                  <option value="pt"${this.state.outLang==="pt"?" selected":""}>Português</option>
                  <option value="fr"${this.state.outLang==="fr"?" selected":""}>Français</option>
                </select>
              </label>
            </div>
          </details>`;
        } else {
          bodyHtml = `<p style="color:#64748B;font-size:0.875rem;">${esc(t.noData)}</p>`;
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
                  extra = `<button type="button" class="st-ov-btn" data-ov-var="${esc(row.varName)}" data-ov-next="${nextM}" title="Shapiro-Wilk ${formatCellPExpr(row.shapiroP, sep)}">${esc(row.mode === "param" ? (tb.toMedIqr || "→ Med [IQR]") : (tb.toMeanSd || "→ Mean ± SD"))}</button>`;
                }
                return `<td>${esc(c)}${extra}</td>`;
              }).join("")}</tr>`;
            }).join("")}
          </tbody>
        </table></div>`;
      } else if (tab === "methods") {
        const mText = global.BivecStudioCodegen.generateMethodsText(this.moduleId, this.state.outLang, this.state, this.lastResult);
        const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
        const oL = this.state.outLang;
        const risLbl = ({ es: "Descargar .ris (Zotero)", en: "Download .ris (Zotero)", pt: "Baixar .ris (Zotero)", fr: "Télécharger .ris (Zotero)", de: ".ris (Zotero)" })[oL] || "Download .ris";
        const abntBtn = oL === "pt" ? `<button type="button" class="st-btn st-btn-sm" id="stCopyAbntBtn">ABNT (NBR 6023)</button>` : "";
        const isoBtn = oL === "fr" ? `<button type="button" class="st-btn st-btn-sm" id="stCopyIsoBtn">ISO 690</button>` : "";
        const extraPreview = oL === "pt"
          ? `<div style="margin-top:.55rem;padding-top:.55rem;border-top:1px solid var(--st-line,#E2E8F0);"><strong>ABNT (NBR 6023):</strong> ${esc(cites.abnt)}</div>`
          : (oL === "fr" ? `<div style="margin-top:.55rem;padding-top:.55rem;border-top:1px solid var(--st-line,#E2E8F0);"><strong>ISO 690 :</strong> ${esc(cites.iso690)}</div>` : "");
        bodyHtml = `
          <div class="st-methods-box" id="stMethodsBox">${esc(mText)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-bottom:.9rem;">
            <button type="button" class="st-btn st-btn-sm" id="stCopyMethodsBtn">${esc(t.copyMethods)}</button>
            ${abntBtn}
            <button type="button" class="st-btn st-btn-sm" id="stCopyApaBtn">${esc(t.copyApa)}</button>
            ${isoBtn}
            <button type="button" class="st-btn st-btn-sm" id="stCopyVanBtn">${esc(t.copyVan)}</button>
            <button type="button" class="st-btn st-btn-sm" id="stCopyBibBtn">${esc(t.copyBib)}</button>
            <button type="button" class="st-btn st-btn-sm" id="stDlRisBtn">${esc(risLbl)}</button>
          </div>
          <div style="font-size:0.8125rem;line-height:1.55;color:var(--st-muted,#475569);background:var(--st-subtle,#F8FAFC);border:1px solid var(--st-line,#E2E8F0);border-radius:12px;padding:.75rem .9rem;overflow-wrap:anywhere;">
            <div><strong>APA 7:</strong> ${esc(cites.apa)}</div>${extraPreview}
          </div>`;
      } else if (tab === "code") {
        const rCode = global.BivecStudioCodegen.generateRScript(this.moduleId, this.state, this.lastResult);
        const pyCode = global.BivecStudioCodegen.generatePythonScript(this.moduleId, this.state, this.lastResult);
        const codeUnlocked = Boolean(global.BivecFinal && typeof global.BivecFinal.isPaid === "function" && global.BivecFinal.isPaid());
        const cutPreview = (src) => {
          const lines = String(src || "").split("\n");
          if (lines.length <= 12) return src;
          return lines.slice(0, 12).join("\n") + "\n# ...";
        };
        const codeUpsell = {
          es: ["Scripts completos en R (.R) y Python (.py)", "Desbloquear en Paquete Editorial ($29)"],
          en: ["Full runnable R (.R) & Python (.py) scripts", "Unlock in Publication Kit ($29)"],
          pt: ["Scripts completos em R (.R) e Python (.py)", "Desbloquear no Pacote Editorial ($29)"],
          fr: ["Scripts complets R (.R) et Python (.py)", "Débloquer dans le Pack Publication (29\u00a0$)"],
          de: ["Vollständige R- (.R) & Python-Skripte (.py)", "Im Publikationspaket ($29) freischalten"]
        }[this.lang] || ["Full runnable R (.R) & Python (.py) scripts", "Unlock in Publication Kit ($29)"];
        bodyHtml = `<div class="st-code-grid">
          <div class="st-code-card">
            <div class="st-code-hd"><span>R Studio (.R)</span>${codeUnlocked ? `<button type="button" class="st-btn st-btn-sm" id="stCopyRBtn" style="min-height:26px;">${esc(t.copyR)}</button>` : `<button type="button" class="st-btn st-btn-sm st-btn-pro" data-unlock-kit="1" style="min-height:26px;">${esc(codeUpsell[1])}</button>`}</div>
            <pre class="st-code-pre" id="stRPre">${esc(codeUnlocked ? rCode : cutPreview(rCode))}</pre>
          </div>
          <div class="st-code-card">
            <div class="st-code-hd"><span>Python (.py · SciPy)</span>${codeUnlocked ? `<button type="button" class="st-btn st-btn-sm" id="stCopyPyBtn" style="min-height:26px;">${esc(t.copyPy)}</button>` : `<button type="button" class="st-btn st-btn-sm st-btn-pro" data-unlock-kit="1" style="min-height:26px;">${esc(codeUpsell[1])}</button>`}</div>
            <pre class="st-code-pre" id="stPyPre">${esc(codeUnlocked ? pyCode : cutPreview(pyCode))}</pre>
          </div>
        </div>` + (codeUnlocked ? "" : `<div style="margin-top:.75rem;padding:.75rem .95rem;border-radius:12px;border:1px solid #0F766E;background:rgba(15,118,110,.06);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.65rem;font-size:0.875rem;"><span><strong>${esc(codeUpsell[0])}:</strong> TIFF 600 DPI + SVG + Word (.docx) + R/Python.</span><button type="button" class="st-btn st-btn-pro" data-unlock-kit="1" style="background:#0F766E;color:#fff;border-color:#0F766E;">${esc(codeUpsell[1])}</button></div>`);
      }

      const hasRows = Boolean(this.state.dataset && this.state.dataset.rows && this.state.dataset.rows.length);
      const isDemoNow = Boolean(this.state.activeDatasetId);
      const demoL = {
        es: ["Estás viendo un ejemplo de prueba.", "Sube tu propio Excel o SPSS (.sav) para analizar tus datos reales.", "Subir mi archivo"],
        en: ["You are viewing a sample dataset.", "Upload your own Excel or SPSS (.sav) file to analyze your real data.", "Upload my file"],
        pt: ["Você está vendo um exemplo de teste.", "Envie seu próprio Excel ou SPSS (.sav) para analisar seus dados reais.", "Enviar meu arquivo"],
        fr: ["Vous consultez un exemple de démonstration.", "Importez votre propre Excel ou SPSS (.sav) pour analyser vos données.", "Importer mon fichier"],
        de: ["Sie sehen einen Beispieldatensatz.", "Laden Sie Ihre eigene Excel- oder SPSS-Datei (.sav) für echte Analysen hoch.", "Meine Datei laden"]
      }[this.lang] || ["You are viewing a sample dataset.", "Upload your own Excel or SPSS (.sav) file to analyze your real data.", "Upload my file"];
      const demoBannerHtml = isDemoNow
        ? `<div class="wb-demo-pill" role="status"><strong>${esc(demoL[0])}</strong></div>`
        : "";
      const primaryFreeIsTable = this.moduleId === "table1" || !this.lastSvgInfo;
      const primaryFreeLbl = primaryFreeIsTable
        ? ({ es: "Copiar tabla para Word", en: "Copy table for Word", pt: "Copiar tabela para Word", fr: "Copier le tableau pour Word", de: "Word-Tabelle kopieren (gratis)" }[this.lang] || "Copy table for Word")
        : ({ es: "Descargar vista previa (PNG 150 DPI)", en: "Download preview image (PNG 150 DPI)", pt: "Baixar prévia (PNG 150 DPI)", fr: "Télécharger l'aperçu (PNG 150 DPI)", de: "PNG-Vorschau laden (150 DPI)" }[this.lang] || "Download preview image (PNG 150 DPI)");
      // Cierre común a todas las herramientas (shared/bivec-final.js): una acción principal, lo demás explicado y el kit de pago aparte
      const cita = { a: 'id="stQuickCiteBtn"', x: t.copyApa, k: "cita" };
      const btnPrimary = 'id="stPrimaryFreeBtn"';
      const exportStrip = isErrorState || !global.BivecFinal ? "" : global.BivecFinal.html({
        ej: isDemoNow,
        pri: { a: btnPrimary, x: primaryFreeLbl, k: primaryFreeIsTable ? "tabla" : "png" },
        ops: [
          primaryFreeIsTable ? null : { a: 'id="stCopyTblFree"', x: t.copyTable, k: "tabla" },
          primaryFreeIsTable && this.lastSvgInfo ? { a: 'id="stDlPngFree"', x: t.dlPngFree, k: "png" } : null,
          this.lastSvgInfo ? { a: 'id="stDlSvgFree"', x: t.dlSvgFree, k: "svg" } : null,
          hasRows ? { a: 'id="stExportSavBtn"', x: t.exportSav, k: "sav" } : null,
          cita,
          { a: 'id="stProformaBtn"', x: t.proformaBtn, k: "proforma" }
        ],
        kit: { a: 'id="stDlZipPro"' },
        nota: t.verifiedParity
      });

      el.innerHTML = demoBannerHtml + tabsHtml + quickQBarHtml + verdictHtml + bodyHtml + (this._advisorHtml || "") + exportStrip;

      el.querySelectorAll("[data-unlock-kit]").forEach(b => b.addEventListener("click", () => this.handleAntiReviewerZip()));

      const demoUpBtn = el.querySelector("#stDemoUploadBtn");
      if (demoUpBtn) {
        demoUpBtn.addEventListener("click", () => {
          const fi = this.root.querySelector("#stFileInput");
          if (fi) fi.click();
        });
      }
      const primaryFreeBtn = el.querySelector("#stPrimaryFreeBtn");
      if (primaryFreeBtn) {
        primaryFreeBtn.addEventListener("click", () => {
          if (primaryFreeIsTable) this.copyTableForWord(primaryFreeBtn);
          else if (this.lastSvgInfo) global.BivecStudioExport.downloadFreePng(this.lastSvgInfo, `bivec_${this.moduleId}_150dpi.png`);
        });
      }

      const quickQSel = el.querySelector("#stQuickTextCol");
      if (quickQSel) {
        quickQSel.addEventListener("change", () => {
          this.pushUndo();
          this.state.opts.textCol = quickQSel.value;
          this.state.activeClass = null;
          this.recomputeAndRender();
        });
      }

      // Bind tab switching
      el.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
        this.state.activeTab = b.getAttribute("data-tab");
        this.renderOutput();
      }));

      // Bind SVG tap-to-zoom & secondary IRaMuTeQ downloads
      el.querySelectorAll("[data-zoom-target]").forEach(b => b.addEventListener("click", () => {
        const tgt = b.getAttribute("data-zoom-target");
        const info = tgt === "sim" ? this.lastSimSvgInfo : (tgt === "afc" ? this.lastAfcSvgInfo : this.lastSvgInfo);
        if (info && info.svg) this.openSvgZoom(info.svg, this.buildCtrlBrief());
      }));
      el.querySelectorAll("[data-dl-extra]").forEach(b => b.addEventListener("click", async () => {
        const act = b.getAttribute("data-dl-extra");
        const simStem = ({ es: "similitud", en: "similarity", pt: "similaridade", fr: "similitude", de: "aehnlichkeit" })[this.state.outLang || this.lang] || "similarity";
        if (act === "sim-png" && this.lastSimSvgInfo) global.BivecStudioExport.downloadFreePng(this.lastSimSvgInfo, `bivec_iramuteq_${simStem}_150dpi.png`);
        if (act === "afc-png" && this.lastAfcSvgInfo) global.BivecStudioExport.downloadFreePng(this.lastAfcSvgInfo, "bivec_iramuteq_afc2d_150dpi.png");
        if (act === "sim-svg" || act === "afc-svg") {
          const ok = global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
            ? await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass") : { unlocked: false };
          if (ok === true || (ok && ok.unlocked)) {
            if (act === "sim-svg" && this.lastSimSvgInfo) global.BivecStudioExport.downloadFreeSvg(this.lastSimSvgInfo, `bivec_iramuteq_${simStem}.svg`);
            if (act === "afc-svg" && this.lastAfcSvgInfo) global.BivecStudioExport.downloadFreeSvg(this.lastAfcSvgInfo, "bivec_iramuteq_afc2d.svg");
          } else {
            this.handleAntiReviewerZip();
          }
        }
      }));

      // Persist Pre-Print drawer open state & bind selectors
      const ppBox = el.querySelector("#stPreprintBox");
      if (ppBox) ppBox.addEventListener("toggle", () => { this.state.preprintOpen = ppBox.open; });
      const bindPre = (id, key, isNum) => {
        const n = el.querySelector("#" + id);
        if (n) n.addEventListener("change", () => { this.pushUndo(); this.state.opts[key] = isNum ? Number(n.value) : n.value; this.recomputeAndRender(); });
      };
      bindPre("stPresetSel", "presetId", false);
      bindPre("stPalSel", "palette", false);
      bindPre("stFontScaleSel", "fontScale", true);
      bindPre("stCbSel", "colorblind", false);
      const outSel = el.querySelector("#stOutLangSel");
      if (outSel) outSel.addEventListener("change", () => { this.pushUndo(); this.state.outLang = outSel.value; this.recomputeAndRender(); });

      // Table 1 per-row override
      el.querySelectorAll("[data-ov-var]").forEach(b => b.addEventListener("click", () => {
        this.pushUndo();
        this.state.opts.rowOverrides[b.getAttribute("data-ov-var")] = b.getAttribute("data-ov-next");
        this.recomputeAndRender();
      }));

      // Interactive Reinert class filtering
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
      const closeMenu = () => { const m = el.querySelector("#stFreeMenu"); if (m) m.open = false; };
      const btnPng = el.querySelector("#stDlPngFree");
      if (btnPng) btnPng.addEventListener("click", () => { closeMenu(); global.BivecStudioExport.downloadFreePng(this.lastSvgInfo, `bivec_${this.moduleId}_150dpi.png`); });
      const btnSvg = el.querySelector("#stDlSvgFree");
      if (btnSvg) btnSvg.addEventListener("click", async () => {
        closeMenu();
        const ok = global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function"
          ? await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass") : { unlocked: false };
        if (ok === true || (ok && ok.unlocked)) {
          global.BivecStudioExport.downloadFreeSvg(this.lastSvgInfo, `bivec_${this.moduleId}_editable.svg`);
        } else {
          this.handleAntiReviewerZip();
        }
      });
      const btnCopyTbl = el.querySelector("#stCopyTblFree");
      if (btnCopyTbl) btnCopyTbl.addEventListener("click", () => { this.copyTableForWord(btnCopyTbl); });
      const btnSav = el.querySelector("#stExportSavBtn");
      if (btnSav) btnSav.addEventListener("click", () => {
        closeMenu();
        if (this.state.dataset && this.state.dataset.rows && this.state.dataset.rows.length) {
          const blob = global.BivecStudioIO.exportSavBlob(this.state.dataset);
          global.BivecStudioExport.triggerDownload(blob, `bivec_${this.moduleId}_clean.sav`);
        }
      });
      const btnZip = el.querySelector("#stDlZipPro");
      if (btnZip) btnZip.addEventListener("click", () => this.handleAntiReviewerZip());
      const btnProf = el.querySelector("#stProformaBtn");
      if (btnProf) btnProf.addEventListener("click", () => {
        closeMenu();
        if (global.BivecPaywall && typeof global.BivecPaywall.downloadProformaPdf === "function") {
          global.BivecPaywall.downloadProformaPdf({
            plan: "study_pass",
            suiteName: `BIVEC Studio · Publication Kit (${({ table1: "Tabla 1", bioplot: "BioPlot", roc: "ROC + DeLong", km: "Kaplan-Meier", bland_altman: "Bland-Altman", iramuteq: "IRaMuTeQ Web", ml: "ML & Redes" }[this.moduleId] || this.moduleId)})`,
            country: this.lang.toUpperCase()
          });
        }
      });

      const cites = global.BivecStudioCodegen.generateCitations(this.state.outLang);
      const bindCopy = (id, text) => {
        const b = el.querySelector("#" + id);
        if (b && global.BivecCopy) b.addEventListener("click", () => global.BivecCopy(text, b));
      };
      bindCopy("stQuickCiteBtn", this.state.outLang === "pt" ? cites.abnt : cites.apa);
      bindCopy("stCopyApaBtn", cites.apa);
      bindCopy("stCopyAbntBtn", cites.abnt);
      bindCopy("stCopyIsoBtn", cites.iso690);
      bindCopy("stCopyVanBtn", cites.vancouver);
      bindCopy("stCopyBibBtn", cites.bibtex);
      const btnRis = el.querySelector("#stDlRisBtn");
      if (btnRis && cites.ris) {
        btnRis.addEventListener("click", () => {
          const blob = new Blob([cites.ris], { type: "application/x-research-info-systems;charset=utf-8" });
          if (global.BivecStudioExport && global.BivecStudioExport.triggerDownload) {
            global.BivecStudioExport.triggerDownload(blob, `bivec_studio_${this.moduleId}_2026.ris`);
          }
        });
      }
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

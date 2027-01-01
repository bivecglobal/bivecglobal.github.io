/* ==========================================================================
   BIVEC Open Lab — Standard Group Psychometric Bridge Network Module v30.3
   Embedded natively inside BIVEC's 5 group panels:
     1) PHQ-9 / GAD-7  (test-phq-gad-es)
     2) Burnout CBI-19 (test-burnout-cbi)
     3) Big Five BF-ES (test-big-five-es)
     4) NOM-035 MX     (shared/psicosocial-panel.js · Guías II y III)
     5) MDT-58 EC      (shared/psicosocial-panel.js · 8 dimensiones)
   Lazy-loads BivecStudioNet + BivecStudioNetCharts (EBICglasso, 1:1 parity
   with Python bivec-psychometrics v1.2.0). Strictly activates at N >= 25.
   Zero PII: operates purely on anonymized numeric item/dimension matrices.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BivecGroupNetwork = factory();
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const MIN_N = 25;
  const NET_ENGINE_URL = "/shared/studio/bivec-studio-net.js?v=20261228v302";
  const NET_CHARTS_URL = "/shared/studio/bivec-studio-net-charts.js?v=20261229v394";

  // Canonical IPIP-NEO-120 negative items & 30 facets (1-indexed, exact BF-ES parity — 55 reversed items)
  const BF_NEG = new Set([
    9,19,24,30,39,40,48,49,51,53,54,60,62,67,68,69,70,73,74,75,78,79,80,81,83,84,85,88,89,
    90,92,94,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,113,114,115,116,118,119,120
  ]);
  const BF_FACETS = [
    { c: "N1_Ansiedad",      dom: "N", core: true,  items: [1,31,61,91] },
    { c: "N2_Enojo",         dom: "N", core: false, items: [6,36,66,96] },
    { c: "N3_Depresion",     dom: "N", core: true,  items: [11,41,71,101] },
    { c: "N4_Autoconsc",     dom: "N", core: false, items: [16,46,76,106] },
    { c: "N5_Inmoderac",     dom: "N", core: false, items: [21,51,81,111] },
    { c: "N6_Vulnerab",      dom: "N", core: false, items: [26,56,86,116] },
    { c: "E1_Cordialidad",   dom: "E", core: true,  items: [2,32,62,92] },
    { c: "E2_Gregarismo",    dom: "E", core: false, items: [7,37,67,97] },
    { c: "E3_Asertividad",   dom: "E", core: false, items: [12,42,72,102] },
    { c: "E4_Actividad",     dom: "E", core: false, items: [17,47,77,107] },
    { c: "E5_Emociones",     dom: "E", core: false, items: [22,52,82,112] },
    { c: "E6_Alegria",       dom: "E", core: true,  items: [27,57,87,117] },
    { c: "O1_Imaginacion",   dom: "O", core: true,  items: [3,33,63,93] },
    { c: "O2_Arte",          dom: "O", core: false, items: [8,38,68,98] },
    { c: "O3_Emocionalid",   dom: "O", core: false, items: [13,43,73,103] },
    { c: "O4_Aventura",      dom: "O", core: false, items: [18,48,78,108] },
    { c: "O5_Intelecto",     dom: "O", core: true,  items: [23,53,83,113] },
    { c: "O6_Liberalismo",   dom: "O", core: false, items: [28,58,88,118] },
    { c: "A1_Confianza",     dom: "A", core: true,  items: [4,34,64,94] },
    { c: "A2_Moralidad",     dom: "A", core: false, items: [9,39,69,99] },
    { c: "A3_Altruismo",     dom: "A", core: true,  items: [14,44,74,104] },
    { c: "A4_Cooperacion",   dom: "A", core: false, items: [19,49,79,109] },
    { c: "A5_Modestia",      dom: "A", core: false, items: [24,54,84,114] },
    { c: "A6_Simpatia",      dom: "A", core: false, items: [29,59,89,119] },
    { c: "C1_Autoeficac",    dom: "C", core: true,  items: [5,35,65,95] },
    { c: "C2_Orden",         dom: "C", core: false, items: [10,40,70,100] },
    { c: "C3_SentDeber",     dom: "C", core: false, items: [15,45,75,105] },
    { c: "C4_Logro",         dom: "C", core: false, items: [20,50,80,110] },
    { c: "C5_Autodiscip",    dom: "C", core: true,  items: [25,55,85,115] },
    { c: "C6_Cautela",       dom: "C", core: false, items: [30,60,90,120] }
  ];

  const PHQ_LABELS = [
    "PHQ_Anhedonia", "PHQ_Animo", "PHQ_Sueno", "PHQ_Fatiga", "PHQ_Apetito",
    "PHQ_Culpa", "PHQ_Concentr", "PHQ_Psicomot", "PHQ_Item9"
  ];
  const GAD_LABELS = [
    "GAD_Nervios", "GAD_Incontrol", "GAD_Preocup", "GAD_Relajar",
    "GAD_Inquietud", "GAD_Irritab", "GAD_Miedo"
  ];

  const CBI_ITEMS = [
    { lbl: "PB_Cansancio",   comm: "PB", rev: false },
    { lbl: "PB_AgotFisico",  comm: "PB", rev: false },
    { lbl: "PB_AgotPsicol",  comm: "PB", rev: false },
    { lbl: "PB_NoPuedoMas",  comm: "PB", rev: false },
    { lbl: "PB_Desgaste",    comm: "PB", rev: false },
    { lbl: "PB_Debilidad",   comm: "PB", rev: false },
    { lbl: "WB_AgotEmoc",    comm: "WB", rev: false },
    { lbl: "WB_Quemado",     comm: "WB", rev: false },
    { lbl: "WB_Frustracion", comm: "WB", rev: false },
    { lbl: "WB_FinJornada",  comm: "WB", rev: false },
    { lbl: "WB_Manana",      comm: "WB", rev: false },
    { lbl: "WB_CadaHora",    comm: "WB", rev: false },
    { lbl: "WB_SinEnergia",  comm: "WB", rev: true  },
    { lbl: "CB_DuroTrato",   comm: "CB", rev: false },
    { lbl: "CB_ConsumeEner", comm: "CB", rev: false },
    { lbl: "CB_FrustrTrato", comm: "CB", rev: false },
    { lbl: "CB_Desbalance",  comm: "CB", rev: false },
    { lbl: "CB_CansadTrato", comm: "CB", rev: false },
    { lbl: "CB_Continuidad", comm: "CB", rev: false }
  ];

  const MDT_COMM = {
    D1: "Demandas", D6: "Demandas",
    D2: "Control_Org", D4: "Control_Org", D5: "Control_Org",
    D3: "Liderazgo_D8", D7: "Liderazgo_D8", D8: "Liderazgo_D8"
  };

  const MDT_SHORT = {
    D1: "D1_CargaRitmo",
    D2: "D2_Competenc",
    D3: "D3_Liderazgo",
    D4: "D4_Control",
    D5: "D5_Organizac",
    D6: "D6_Recuperac",
    D7: "D7_Soporte",
    D8: "D8_AcosoSalud"
  };

  const NOM_CAT_SHORT = {
    "Ambiente de trabajo": "Ambiente",
    "Factores propios de la actividad": "Actividad",
    "Organización del tiempo de trabajo": "Tiempo",
    "Liderazgo y relaciones en el trabajo": "Liderazgo",
    "Entorno organizacional": "Entorno"
  };

  const _scriptPromises = {};
  const _activeState = {};

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanShortNom(name) {
    const clean = String(name || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9 ]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(w => w.length > 2 || /^[A-Z]/.test(w))
      .slice(0, 2)
      .join("_");
    return clean.slice(0, 16) || "Dominio";
  }

  function injectStyles() {
    if (typeof document === "undefined" || document.getElementById("bvcGrpNetCss")) return;
    const st = document.createElement("style");
    st.id = "bvcGrpNetCss";
    st.textContent = `
      .bvc-gn-card { margin: 0.9rem 0; padding: 1.05rem 1.1rem; border: 1px solid #CBD5E1; border-radius: 14px; background: #FFFFFF; box-shadow: 0 1px 3px rgba(15,23,42,0.04); }
      .bvc-gn-top { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 0.7rem; }
      .bvc-gn-kicker { display: inline-block; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #0F766E; margin-bottom: 0.2rem; }
      .bvc-gn-h { margin: 0 0 0.25rem; font-size: 1rem; font-weight: 800; color: #142B47; }
      .bvc-gn-sub { margin: 0; font-size: 0.84rem; color: #475569; line-height: 1.48; max-width: 68ch; }
      .bvc-gn-btn { min-height: 40px; padding: 0.5rem 0.95rem; border: 1px solid #142B47; border-radius: 10px; background: #142B47; color: #FFFFFF; font: 700 0.84rem/1.2 "Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; cursor: pointer; transition: opacity 0.14s, background 0.14s; }
      .bvc-gn-btn:hover { background: #1E3A5F; }
      .bvc-gn-btn:disabled { opacity: 0.6; cursor: wait; }
      .bvc-gn-btn-soft { background: #F1F5F9; color: #142B47; border-color: #CBD5E1; }
      .bvc-gn-btn-soft:hover { background: #E2E8F0; }
      .bvc-gn-prog-wrap { margin-top: 0.75rem; }
      .bvc-gn-prog-bar { height: 8px; border-radius: 999px; background: #E2E8F0; overflow: hidden; margin-bottom: 0.4rem; }
      .bvc-gn-prog-fill { height: 100%; border-radius: 999px; background: #0F766E; }
      .bvc-gn-prog-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem; font-size: 0.82rem; color: #334155; }
      .bvc-gn-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.65rem; margin: 0.9rem 0; }
      .bvc-gn-kpi { padding: 0.72rem 0.82rem; border: 1px solid #E2E8F0; border-top: 3px solid #142B47; border-radius: 10px; background: #F8FAFC; }
      .bvc-gn-kpi.is-amber { border-top-color: #D97706; }
      .bvc-gn-kpi.is-teal { border-top-color: #0F766E; }
      .bvc-gn-kpi small { display: block; font-size: 0.75rem; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.03em; }
      .bvc-gn-kpi strong { display: block; margin-top: 0.18rem; font-size: 0.98rem; font-weight: 800; color: #0F172A; word-break: break-word; }
      .bvc-gn-kpi span { display: block; margin-top: 0.16rem; font-size: 0.78rem; color: #475569; }
      .bvc-gn-svg-wrap { border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF; padding: 0.4rem; overflow-x: auto; }
      .bvc-gn-svg-wrap svg { display: block; width: 100%; height: auto; max-width: 760px; margin: 0 auto; }
      .bvc-gn-sim-bar { margin: 0.7rem 0; padding: 0.72rem 0.9rem; border: 1px solid #CBD5E1; border-left: 4px solid #0F766E; border-radius: 10px; background: #F0FDF4; font-size: 0.83rem; color: #1E293B; line-height: 1.48; }
      .bvc-gn-apa { margin: 0.75rem 0 0; padding: 0.78rem 0.9rem; border: 1px solid #E2E8F0; border-radius: 10px; background: #F8FAFC; font-size: 0.82rem; color: #1E293B; line-height: 1.55; }
      .bvc-gn-actions { display: flex; flex-wrap: wrap; gap: 0.48rem; margin-top: 0.72rem; align-items: center; }
      .bvc-gn-note { margin-top: 0.55rem; font-size: 0.79rem; color: #475569; line-height: 1.45; }
      .bvc-gn-err { margin-top: 0.7rem; padding: 0.72rem 0.88rem; border: 1px solid #FECACA; border-radius: 10px; background: #FEF2F2; color: #991B1B; font-size: 0.83rem; }
      @media (max-width: 680px) { .bvc-gn-kpis { grid-template-columns: 1fr; } }
    `;
    document.head.appendChild(st);
  }

  function loadScriptOnce(url) {
    if (_scriptPromises[url]) return _scriptPromises[url];
    _scriptPromises[url] = new Promise(function (resolve, reject) {
      if (typeof document === "undefined") { resolve(); return; }
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { delete _scriptPromises[url]; reject(new Error("No se pudo cargar " + url)); };
      document.head.appendChild(s);
    });
    return _scriptPromises[url];
  }

  function ensureEngines() {
    const tasks = [];
    if (typeof window !== "undefined") {
      if (!window.BivecStudioNet) tasks.push(loadScriptOnce(NET_ENGINE_URL));
      if (!window.BivecStudioNetCharts) tasks.push(loadScriptOnce(NET_CHARTS_URL));
    }
    return Promise.all(tasks).then(function () {
      const net = typeof window !== "undefined" ? window.BivecStudioNet : null;
      const charts = typeof window !== "undefined" ? window.BivecStudioNetCharts : null;
      if (!net || !charts) throw new Error("El motor de psicometría de redes no quedó disponible.");
      return { net, charts };
    });
  }

  function dropZeroVarianceColumns(rows, labels, communities) {
    if (!rows.length || !labels.length) return { rows: [], labels: [], communities: [], dropped: [] };
    const p = labels.length;
    const keepIdx = [];
    const dropped = [];
    for (let j = 0; j < p; j++) {
      let minV = Infinity, maxV = -Infinity;
      for (let i = 0; i < rows.length; i++) {
        const v = rows[i][j];
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
      if (maxV - minV > 1e-9) keepIdx.push(j);
      else dropped.push(labels[j]);
    }
    return {
      rows: rows.map(r => keepIdx.map(j => r[j])),
      labels: keepIdx.map(j => labels[j]),
      communities: keepIdx.map(j => communities[j]),
      dropped
    };
  }

  function filterPreferredValidRows(rawRows) {
    const list = Array.isArray(rawRows) ? rawRows : [];
    const clean = list.filter(r => r && r.normative_tier !== "quarantine" && !r.flagged);
    if (clean.length >= MIN_N) return { rows: clean, usedOnlyValid: true };
    return { rows: list, usedOnlyValid: false };
  }

  function extractMatrix(family, rowsOrItems, meta) {
    meta = meta || {};
    const filtered = filterPreferredValidRows(rowsOrItems);
    const src = filtered.rows;
    const notes = [];
    if (filtered.usedOnlyValid && src.length < (rowsOrItems || []).length) {
      notes.push("Se excluyeron " + ((rowsOrItems || []).length - src.length) + " protocolo(s) en cuarentena de consistencia.");
    }

    if (family === "phq-gad") {
      const modeHint = String(meta.mode || "").toLowerCase();
      const hasPhqRows = [];
      const hasGadRows = [];
      const bothRows = [];
      for (let i = 0; i < src.length; i++) {
        const s = String(src[i].responses_120 || "");
        const pVals = [];
        for (let k = 0; k < 9; k++) {
          const ch = s[k];
          if (ch >= "0" && ch <= "3") pVals.push(Number(ch));
        }
        const gVals = [];
        for (let k = 0; k < 7; k++) {
          const ch = s[9 + k];
          if (ch >= "0" && ch <= "3") gVals.push(Number(ch));
        }
        if (pVals.length === 9) hasPhqRows.push(pVals);
        if (gVals.length === 7) hasGadRows.push(gVals);
        if (pVals.length === 9 && gVals.length === 7) bothRows.push(pVals.concat(gVals));
      }
      let rows, labels, communities, scopeLabel;
      if (modeHint === "phq9" || (bothRows.length < MIN_N && hasPhqRows.length >= MIN_N && modeHint !== "gad7")) {
        rows = hasPhqRows;
        labels = PHQ_LABELS.slice();
        communities = PHQ_LABELS.map(() => "PHQ9");
        scopeLabel = "PHQ-9 (9 síntomas)";
      } else if (modeHint === "gad7" || (bothRows.length < MIN_N && hasGadRows.length >= MIN_N)) {
        rows = hasGadRows;
        labels = GAD_LABELS.slice();
        communities = GAD_LABELS.map(() => "GAD7");
        scopeLabel = "GAD-7 (7 síntomas)";
      } else {
        rows = bothRows;
        labels = PHQ_LABELS.concat(GAD_LABELS);
        communities = PHQ_LABELS.map(() => "PHQ9").concat(GAD_LABELS.map(() => "GAD7"));
        scopeLabel = "PHQ-9 + GAD-7 (16 síntomas · 2 dominios)";
      }
      const dv = dropZeroVarianceColumns(rows, labels, communities);
      if (dv.dropped.length) notes.push("Sin varianza en el grupo (omitidos): " + dv.dropped.join(", ") + ".");
      return { rows: dv.rows, labels: dv.labels, communities: dv.communities, scopeLabel, notes };
    }

    if (family === "cbi-19") {
      const rows19 = [];
      const rows13 = [];
      for (let i = 0; i < src.length; i++) {
        const s = String(src[i].responses_120 || "");
        const v13 = [];
        for (let k = 0; k < 13; k++) {
          const ch = s[k];
          if (ch >= "0" && ch <= "4") {
            const raw = Number(ch);
            v13.push(CBI_ITEMS[k].rev ? (4 - raw) : raw);
          }
        }
        if (v13.length === 13) {
          rows13.push(v13);
          const v6 = [];
          for (let k = 13; k < 19; k++) {
            const ch = s[k];
            if (ch >= "0" && ch <= "4") v6.push(Number(ch));
          }
          if (v6.length === 6) rows19.push(v13.concat(v6));
        }
      }
      const use19 = rows19.length >= MIN_N;
      const sliceItems = use19 ? CBI_ITEMS : CBI_ITEMS.slice(0, 13);
      const rows = use19 ? rows19 : rows13;
      const labels = sliceItems.map(x => x.lbl);
      const communities = sliceItems.map(x => x.comm);
      const scopeLabel = use19
        ? "Burnout CBI-19 (19 ítems · PB, WB y CB)"
        : "Burnout CBI (13 ítems · PB y WB sin atención a clientes)";
      const dv = dropZeroVarianceColumns(rows, labels, communities);
      if (dv.dropped.length) notes.push("Sin varianza en el grupo (omitidos): " + dv.dropped.join(", ") + ".");
      return { rows: dv.rows, labels: dv.labels, communities: dv.communities, scopeLabel, notes };
    }

    if (family === "bf-es") {
      const validStrings = [];
      for (let i = 0; i < src.length; i++) {
        const s = String(src[i].responses_120 || "");
        if (s.length === 120 && /^[1-5]{120}$/.test(s)) validStrings.push(s);
      }
      const useAll30 = validStrings.length >= 80;
      const facetSpec = useAll30 ? BF_FACETS : BF_FACETS.filter(f => f.core);
      if (!useAll30) {
        notes.push("Para estabilidad estadística con N < 80, la red analiza 10 facetas núcleo (2 por dominio). Al superar N = 80 activa automáticamente las 30 facetas.");
      }
      const rows = validStrings.map(s => {
        const proc = new Array(120);
        for (let k = 0; k < 120; k++) {
          const v = Number(s[k]);
          proc[k] = BF_NEG.has(k + 1) ? (6 - v) : v;
        }
        return facetSpec.map(f => f.items.reduce((acc, it) => acc + proc[it - 1], 0));
      });
      const labels = facetSpec.map(f => f.c);
      const communities = facetSpec.map(f => f.dom);
      const scopeLabel = useAll30
        ? "Big Five BF-ES (30 facetas · 5 dominios)"
        : "Big Five BF-ES (10 facetas núcleo · 5 dominios)";
      const dv = dropZeroVarianceColumns(rows, labels, communities);
      if (dv.dropped.length) notes.push("Sin varianza en el grupo (omitidos): " + dv.dropped.join(", ") + ".");
      return { rows: dv.rows, labels: dv.labels, communities: dv.communities, scopeLabel, notes };
    }

    if (family === "nom035") {
      const validItems = src.filter(x => x && x.scored && Array.isArray(x.scored.domains) && x.scored.domains.length >= 3);
      if (!validItems.length) return { rows: [], labels: [], communities: [], scopeLabel: "NOM-035", notes };
      const refDoms = validItems[0].scored.domains;
      const labels = refDoms.map(d => cleanShortNom(d.name));
      const communities = refDoms.map(d => NOM_CAT_SHORT[d.cat] || cleanShortNom(d.cat || "NOM035"));
      const rows = validItems.map(x => refDoms.map((_, di) => Number(x.scored.domains[di].score)));
      const scopeLabel = "NOM-035 (" + labels.length + " dominios · " + (new Set(communities)).size + " categorías DOF)";
      const dv = dropZeroVarianceColumns(rows, labels, communities);
      if (dv.dropped.length) notes.push("Sin varianza en el grupo (omitidos): " + dv.dropped.join(", ") + ".");
      return { rows: dv.rows, labels: dv.labels, communities: dv.communities, scopeLabel, notes };
    }

    if (family === "mdt58") {
      const validItems = src.filter(x => x && x.scored && Array.isArray(x.scored.dimensions) && x.scored.dimensions.length === 8);
      if (!validItems.length) return { rows: [], labels: [], communities: [], scopeLabel: "MDT-58", notes };
      const refDims = validItems[0].scored.dimensions;
      const labels = refDims.map(d => MDT_SHORT[d.code] || (d.code + "_" + cleanShortNom(d.name)));
      const communities = refDims.map(d => MDT_COMM[d.code] || "MDT58");
      // Invert MDT-58 score (max - score) so higher = greater psychosocial risk intensity
      const rows = validItems.map(x => refDims.map((_, di) => {
        const dm = x.scored.dimensions[di];
        return Number(dm.max) - Number(dm.score);
      }));
      notes.push("En MDT-58 las puntuaciones se expresan en intensidad de riesgo (máximo − puntaje) para que las conexiones positivas indiquen co-activación de riesgo.");
      const scopeLabel = "Ecuador MDT-58 (8 dimensiones · 3 ejes SST)";
      const dv = dropZeroVarianceColumns(rows, labels, communities);
      if (dv.dropped.length) notes.push("Sin varianza en el grupo (omitidos): " + dv.dropped.join(", ") + ".");
      return { rows: dv.rows, labels: dv.labels, communities: dv.communities, scopeLabel, notes };
    }

    throw new Error("Familia de instrumento no soportada para red grupal: " + family);
  }

  function buildApaSummary(result, meta) {
    const s = result.summary;
    const topB = (result.top_bridge_symptoms && result.top_bridge_symptoms[0]) || null;
    const topH = (result.top_central_symptoms && result.top_central_symptoms[0]) || result.nodes[0];
    const bridgeTxt = topB && topB.bridge_strength > 0
      ? `El nodo puente principal entre dominios fue ${topB.label} [${topB.community}] (Bridge Strength = ${topB.bridge_strength.toFixed(2)}, R² = ${(topB.predictability_r2 * 100).toFixed(1)} %).`
      : "No se observaron conexiones puente inter-dominio por encima de la penalización EBIC.";
    return `Se estimó una red psicométrica regularizada EBICglasso (Spearman, γ = ${s.gamma}, λ = ${s.optimal_lambda}) sobre N = ${s.n_complete} protocolos completos de ${meta.scopeLabel} (${s.n_nodes} nodos, ${s.n_edges} aristas parciales no nulas; densidad = ${(s.density * 100).toFixed(1)} %). ${bridgeTxt} El nodo con mayor centralidad global (Strength) fue ${topH.label} (Strength = ${topH.strength.toFixed(2)}, Expected Influence = ${topH.expected_influence.toFixed(2)}). La predictibilidad media de la red (Haslbeck y Waldorp, 2018) fue R̄² = ${(s.mean_predictability_r2 * 100).toFixed(1)} % (conectividad/vulnerabilidad: ${s.vulnerability_level}). Calculado localmente con el estándar abierto BIVEC-PSY (EBICglasso · 0 PII).`;
  }

  function renderCardHtml(opts) {
    opts = opts || {};
    injectStyles();
    const id = esc(opts.containerId || "bivecGroupNetCard");
    const totalN = Number(opts.totalN || 0);
    const ready = totalN >= MIN_N;
    const pct = Math.min(100, Math.round((totalN / MIN_N) * 100));
    const title = opts.title || "Red de Síntomas y Factores Puente (Estándar BIVEC-PSY)";
    const subtitle = opts.subtitle || "Identifica qué síntoma o factor conecta distintos dominios en este grupo (EBICglasso, Bridge Strength y simulación de intervención −1 DE) sin enviar datos extra al servidor.";

    if (!ready) {
      const faltan = Math.max(1, MIN_N - totalN);
      return `
        <div id="${id}" class="bvc-gn-card">
          <div class="bvc-gn-top">
            <div>
              <span class="bvc-gn-kicker">Psicometría de Redes · Estándar BIVEC-PSY</span>
              <h3 class="bvc-gn-h">${esc(title)}</h3>
              <p class="bvc-gn-sub">${esc(subtitle)}</p>
            </div>
          </div>
          <div class="bvc-gn-prog-wrap">
            <div class="bvc-gn-prog-bar"><div class="bvc-gn-prog-fill" style="width:${pct}%;"></div></div>
            <div class="bvc-gn-prog-meta">
              <span>Progreso para estimación estadística estable: <strong>${totalN} / ${MIN_N}</strong> protocolos (faltan ${faltan})</span>
              <a href="/herramientas/psicometria-redes/" style="color:#0F766E;font-weight:700;text-decoration:underline;">Probar con demo en Studio →</a>
            </div>
          </div>
        </div>`;
    }

    return `
      <div id="${id}" class="bvc-gn-card">
        <div class="bvc-gn-top">
          <div>
            <span class="bvc-gn-kicker">Psicometría de Redes · Estándar BIVEC-PSY (Activo · N = ${totalN})</span>
            <h3 class="bvc-gn-h">${esc(title)}</h3>
            <p class="bvc-gn-sub">${esc(subtitle)}</p>
          </div>
          <button type="button" class="bvc-gn-btn" id="${id}_runBtn">Analizar Red Puente (N = ${totalN})</button>
        </div>
        <div id="${id}_body"></div>
      </div>`;
  }

  function renderResultInto(containerId, result, extracted, activeIdx) {
    const body = document.getElementById(containerId + "_body");
    if (!body || !window.BivecStudioNetCharts) return;
    const charts = window.BivecStudioNetCharts;
    const s = result.summary;
    const topB = (result.top_bridge_symptoms && result.top_bridge_symptoms[0]) || null;
    const topH = (result.top_central_symptoms && result.top_central_symptoms[0]) || result.nodes[0];
    const apa = buildApaSummary(result, extracted);

    const svgNet = charts.renderNetworkSvg(result, { activeNodeIdx: activeIdx });
    const svgCent = charts.renderCentralitySvg(result, {});

    let simHtml = `<div class="bvc-gn-sim-bar"><strong>Simulador de intervención (−1 DE):</strong> Haz clic en cualquier nodo del grafo para estimar qué otros síntomas o factores bajarían al intervenir primero en ese punto (propagación a 2 pasos sobre correlaciones parciales).</div>`;
    if (activeIdx >= 0 && result.intervention_simulation && result.intervention_simulation[activeIdx]) {
      const sim = result.intervention_simulation[activeIdx];
      const topAff = (sim.top_affected_nodes || []).slice(0, 4)
        .map(a => `${a.node} (${a.delta_sd > 0 ? "+" : ""}${a.delta_sd.toFixed(2)} DE)`).join(", ");
      simHtml = `<div class="bvc-gn-sim-bar"><strong>Simulación activa (−1,0 DE en ${esc(sim.label)}):</strong> Alivio acumulado estimado = <strong>${sim.total_downstream_relief_sd.toFixed(2)} DE</strong> · Alivio inter-dominio = <strong>${sim.cross_community_relief_sd.toFixed(2)} DE</strong>${topAff ? ` · Impacto principal: ${esc(topAff)}` : ""}. <button type="button" class="bvc-gn-btn bvc-gn-btn-soft" style="min-height:28px;padding:0.2rem 0.55rem;font-size:0.75rem;margin-left:0.4rem;" data-gn-reset="1">Limpiar selección</button></div>`;
    }

    const notesHtml = extracted.notes && extracted.notes.length
      ? `<div class="bvc-gn-note">${esc(extracted.notes.join(" "))}</div>`
      : "";

    body.innerHTML = `
      <div class="bvc-gn-kpis">
        <div class="bvc-gn-kpi is-amber">
          <small>Nodo puente #1</small>
          <strong>${esc(topB && topB.bridge_strength > 0 ? topB.label : "Sin puente inter-dominio")}</strong>
          <span>${topB && topB.bridge_strength > 0 ? ("Bridge = " + topB.bridge_strength.toFixed(2) + " · " + esc(topB.community)) : "Dominio único o aristas intra-grupo"}</span>
        </div>
        <div class="bvc-gn-kpi">
          <small>Nodo más central</small>
          <strong>${esc(topH.label)}</strong>
          <span>Strength = ${topH.strength.toFixed(2)} · R² = ${(topH.predictability_r2 * 100).toFixed(1)} %</span>
        </div>
        <div class="bvc-gn-kpi is-teal">
          <small>Predictibilidad R̄² · Red</small>
          <strong>${(s.mean_predictability_r2 * 100).toFixed(1)} % · ${esc(s.vulnerability_level)}</strong>
          <span>N = ${s.n_complete} · ${s.n_edges} aristas · λ = ${s.optimal_lambda}</span>
        </div>
      </div>
      ${simHtml}
      <div class="bvc-gn-svg-wrap" id="${esc(containerId)}_svgWrap">${svgNet}</div>
      <details style="margin-top:0.7rem;border:1px solid #E2E8F0;border-radius:10px;padding:0.55rem 0.85rem;background:#F8FAFC;">
        <summary style="cursor:pointer;font-size:0.83rem;font-weight:700;color:#142B47;">Ver gráfico de Centralidad y Bridge Strength (${s.n_nodes} nodos)</summary>
        <div class="bvc-gn-svg-wrap" style="margin-top:0.55rem;">${svgCent}</div>
      </details>
      <div class="bvc-gn-apa" id="${esc(containerId)}_apa">${esc(apa)}</div>
      <div class="bvc-gn-actions">
        <button type="button" class="bvc-gn-btn bvc-gn-btn-soft" data-gn-copy="1">Copiar párrafo APA 7</button>
        <button type="button" class="bvc-gn-btn bvc-gn-btn-soft" data-gn-svg="1">Descargar grafo (.svg)</button>
        <a href="/herramientas/psicometria-redes/" style="font-size:0.8rem;font-weight:700;color:#0F766E;text-decoration:underline;margin-left:auto;">Ajustar γ o subir matriz en Studio →</a>
      </div>
      ${notesHtml}
    `;

    body.querySelectorAll(".st-net-node").forEach(ndEl => {
      const idx = Number(ndEl.getAttribute("data-node-idx"));
      const toggle = () => {
        const nextIdx = activeIdx === idx ? -1 : idx;
        renderResultInto(containerId, result, extracted, nextIdx);
      };
      ndEl.addEventListener("click", toggle);
      ndEl.addEventListener("keydown", ev => {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(); }
      });
    });

    const resetBtn = body.querySelector("[data-gn-reset]");
    if (resetBtn) resetBtn.addEventListener("click", () => renderResultInto(containerId, result, extracted, -1));

    const copyBtn = body.querySelector("[data-gn-copy]");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(apa).then(() => {
            copyBtn.textContent = "Copiado";
            setTimeout(() => { copyBtn.textContent = "Copiar párrafo APA 7"; }, 1800);
          }).catch(() => {});
        }
      });
    }

    const svgBtn = body.querySelector("[data-gn-svg]");
    if (svgBtn) {
      svgBtn.addEventListener("click", () => {
        const blob = new Blob([svgNet], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "BIVEC_Red_Puente_" + (extracted.family || "grupo") + ".svg";
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 200);
      });
    }
  }

  function wireCard(containerId, opts) {
    opts = opts || {};
    const btn = document.getElementById(containerId + "_runBtn");
    if (!btn) return;
    _activeState[containerId] = opts;
    btn.addEventListener("click", async function () {
      const body = document.getElementById(containerId + "_body");
      const origTxt = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Calculando red EBICglasso...";
      try {
        const engines = await ensureEngines();
        let dataRows = opts.items || null;
        let meta = Object.assign({}, opts.meta || {});
        if (!dataRows) {
          if (!opts.exportUrl) throw new Error("Falta la fuente de datos del estudio.");
          const r = await fetch(opts.exportUrl, { headers: opts.headers || {}, cache: "no-store" });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.ok || !Array.isArray(d.rows)) {
            throw new Error(d.error || "No se pudo leer la matriz anónima del estudio.");
          }
          dataRows = d.rows;
          if (d.study && d.study.instrument_id && !meta.instrumentId) meta.instrumentId = d.study.instrument_id;
        }
        const extracted = extractMatrix(opts.family, dataRows, meta);
        extracted.family = opts.family;
        if (extracted.rows.length < MIN_N) {
          throw new Error("Se requieren al menos " + MIN_N + " protocolos completos válidos para estimar la red (encontrados: " + extracted.rows.length + ").");
        }
        if (extracted.labels.length < 3) {
          throw new Error("Se requieren al menos 3 nodos con varianza positiva para construir la red.");
        }
        const result = engines.net.analyzePsychometricNetwork({
          rows: extracted.rows,
          labels: extracted.labels,
          communities: extracted.communities,
          corrMethod: "spearman",
          estimator: "ebic_glasso",
          gamma: 0.5
        });
        renderResultInto(containerId, result, extracted, -1);
        btn.textContent = "Recalcular Red Puente (N = " + result.summary.n_complete + ")";
      } catch (err) {
        if (body) body.innerHTML = `<div class="bvc-gn-err"><strong>No se pudo generar la red grupal:</strong> ${esc(err && err.message ? err.message : String(err))}</div>`;
        btn.textContent = origTxt;
      } finally {
        btn.disabled = false;
      }
    });
  }

  return {
    MIN_N,
    extractMatrix,
    dropZeroVarianceColumns,
    buildApaSummary,
    renderCardHtml,
    wireCard
  };
});

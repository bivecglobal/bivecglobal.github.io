/* ==========================================================================
   BIVEC Studio ML & Neural Publication SVG Charts v25.0 (MIT License)
   Nature / Lancet / IEEE clean vector figures — 600 DPI TIFF/PNG/SVG ready.
   ========================================================================== */
(function (global) {
  "use strict";

  const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif";
  const PALETTE = ["#0F766E", "#7C3AED", "#D97706", "#2563EB", "#DC2626", "#059669", "#DB2777", "#475569"];

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function trunc(s, maxLen) {
    const t = String(s || "");
    return t.length > maxLen ? t.slice(0, maxLen - 1) + "…" : t;
  }

  function fmt(v, dec) {
    if (!Number.isFinite(v)) return "0";
    return v.toFixed(dec !== undefined ? dec : 3);
  }

  function svgShell(w, h, inner, titleText) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(titleText || "BIVEC ML Figure")}" style="max-width:100%;height:auto;display:block;background:#FFFFFF;font-family:${FONT};">` +
      `<rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF"/>` +
      inner +
      `<text x="${w - 14}" y="${h - 8}" text-anchor="end" font-size="9.5" fill="#94A3B8">BIVEC ML &amp; Neural Studio</text>` +
      `</svg>`;
    const widthMm = 180;
    const heightMm = Math.round((widthMm * h) / Math.max(1, w));
    return { svg, widthPx: w, heightPx: h, widthMm, heightMm };
  }

  const ML_I18N = {
    es: {
      panelLeaderboard: "Torneo AutoML",
      panelXai: "Explicabilidad XAI (Importancia)",
      noPredictors: "Sin predictores evaluables",
      xaiAxis: "al permutar variable (validación)",
      panelTopology: "Arquitectura Neural",
      panelLoss: "Curva de Aprendizaje (Loss por Época)",
      epochsAxis: "Época",
      panelPca: "Mapa PCA 2D + K-Means++",
      panelAe: "Detección de Anomalías (Autoencoder)",
      alertsWord: "alertas",
      thresholdP95: "Umbral P95",
      sortedCases: "Casos ordenados por error MSE",
      panelRoc: "Curva ROC Validada (Out-of-Fold)",
      rocX: "1 − Especificidad (FPR)",
      rocY: "Sensibilidad (TPR)",
      panelCm: "Matriz de Confusión",
      panelCmMulti: "Matriz de Confusión Multiclase",
      actualPrefix: "Real:",
      predPrefix: "Pred:",
      recallByClass: "Recall por Clase (Out-of-Fold)",
      obsVsPred: "Real vs. Predicho",
      actualVal: "Valor Real",
      predValCv: "Valor Predicho (CV)",
      residVsPred: "Residuos vs. Predicho",
      predValHat: "Valor Predicho (ŷ)",
      panelSemantic: "Mapa Semántico 2D",
      clusterWord: "Clúster",
      panelSentiment: "Polaridad / Sentimiento del Corpus",
      sentPos: "Positivo",
      sentNeu: "Neutral",
      sentNeg: "Negativo / Riesgo"
    },
    en: {
      panelLeaderboard: "AutoML Benchmark",
      panelXai: "Explainable AI (Permutation Importance)",
      noPredictors: "No evaluable predictors",
      xaiAxis: "when permuting feature (validation)",
      panelTopology: "Neural Architecture",
      panelLoss: "Learning Curve (Loss per Epoch)",
      epochsAxis: "Epoch",
      panelPca: "2D PCA Map + K-Means++",
      panelAe: "Anomaly Detection (Autoencoder)",
      alertsWord: "alerts",
      thresholdP95: "P95 Threshold",
      sortedCases: "Cases sorted by MSE error",
      panelRoc: "Validated ROC Curve (Out-of-Fold)",
      rocX: "1 − Specificity (FPR)",
      rocY: "Sensitivity (TPR)",
      panelCm: "Confusion Matrix",
      panelCmMulti: "Multiclass Confusion Matrix",
      actualPrefix: "Actual:",
      predPrefix: "Pred:",
      recallByClass: "Recall by Class (Out-of-Fold)",
      obsVsPred: "Observed vs. Predicted",
      actualVal: "Observed Value",
      predValCv: "Predicted Value (CV)",
      residVsPred: "Residuals vs. Predicted",
      predValHat: "Predicted Value (ŷ)",
      panelSemantic: "2D Semantic Map",
      clusterWord: "Cluster",
      panelSentiment: "Corpus Sentiment / Polarity",
      sentPos: "Positive",
      sentNeu: "Neutral",
      sentNeg: "Negative / Risk"
    },
    pt: {
      panelLeaderboard: "Torneio AutoML",
      panelXai: "Explicabilidade XAI (Importância)",
      noPredictors: "Sem preditores avaliáveis",
      xaiAxis: "ao permutar variável (validação)",
      panelTopology: "Arquitetura Neural",
      panelLoss: "Curva de Aprendizado (Loss por Época)",
      epochsAxis: "Época",
      panelPca: "Mapa PCA 2D + K-Means++",
      panelAe: "Detecção de Anomalias (Autoencoder)",
      alertsWord: "alertas",
      thresholdP95: "Limiar P95",
      sortedCases: "Casos ordenados por erro MSE",
      panelRoc: "Curva ROC Validada (Out-of-Fold)",
      rocX: "1 − Especificidade (FPR)",
      rocY: "Sensibilidade (TPR)",
      panelCm: "Matriz de Confusão",
      panelCmMulti: "Matriz de Confusão Multiclasse",
      actualPrefix: "Real:",
      predPrefix: "Prev:",
      recallByClass: "Recall por Classe (Out-of-Fold)",
      obsVsPred: "Observado vs. Previsto",
      actualVal: "Valor Real",
      predValCv: "Valor Previsto (CV)",
      residVsPred: "Resíduos vs. Previsto",
      predValHat: "Valor Previsto (ŷ)",
      panelSemantic: "Mapa Semântico 2D",
      clusterWord: "Cluster",
      panelSentiment: "Polaridade / Sentimento do Corpus",
      sentPos: "Positivo",
      sentNeu: "Neutro",
      sentNeg: "Negativo / Risco"
    },
    fr: {
      panelLeaderboard: "Tournoi AutoML",
      panelXai: "Explicabilité XAI (Importance)",
      noPredictors: "Aucun prédicteur évaluable",
      xaiAxis: "par permutation de variable (validation)",
      panelTopology: "Architecture Neurale",
      panelLoss: "Courbe d'apprentissage (Perte par époque)",
      epochsAxis: "Époque",
      panelPca: "Carte PCA 2D + K-Means++",
      panelAe: "Détection d'anomalies (Autoencodeur)",
      alertsWord: "alertes",
      thresholdP95: "Seuil P95",
      sortedCases: "Cas triés par erreur MSE",
      panelRoc: "Courbe ROC validée (Out-of-Fold)",
      rocX: "1 − Spécificité (FPR)",
      rocY: "Sensibilité (TPR)",
      panelCm: "Matrice de confusion",
      panelCmMulti: "Matrice de confusion multiclasse",
      actualPrefix: "Réel :",
      predPrefix: "Préd :",
      recallByClass: "Rappel par classe (Out-of-Fold)",
      obsVsPred: "Observé vs. Prédit",
      actualVal: "Valeur observée",
      predValCv: "Valeur prédite (CV)",
      residVsPred: "Résidus vs. Prédit",
      predValHat: "Valeur prédite (ŷ)",
      panelSemantic: "Carte sémantique 2D",
      clusterWord: "Groupe",
      panelSentiment: "Polarité / Sentiment du corpus",
      sentPos: "Positif",
      sentNeu: "Neutre",
      sentNeg: "Négatif / Risque"
    },
    de: {
      panelLeaderboard: "AutoML-Vergleich",
      panelXai: "Erklärbare KI (Merkmalswichtigkeit)",
      noPredictors: "Keine auswertbaren Prädiktoren",
      xaiAxis: "bei Variablen-Permutation (Validierung)",
      panelTopology: "Neuronale Architektur",
      panelLoss: "Lernkurve (Verlust je Epoche)",
      epochsAxis: "Epoche",
      panelPca: "2D-PCA-Karte + K-Means++",
      panelAe: "Anomalieerkennung (Autoencoder)",
      alertsWord: "Warnungen",
      thresholdP95: "P95-Schwelle",
      sortedCases: "Fälle sortiert nach MSE-Fehler",
      panelRoc: "Validierte ROC-Kurve (Out-of-Fold)",
      rocX: "1 − Spezifität (FPR)",
      rocY: "Sensitivität (TPR)",
      panelCm: "Konfusionsmatrix",
      panelCmMulti: "Mehrklassen-Konfusionsmatrix",
      actualPrefix: "Real:",
      predPrefix: "Prog:",
      recallByClass: "Trefferquote je Klasse (Out-of-Fold)",
      obsVsPred: "Beobachtet vs. Prognostiziert",
      actualVal: "Beobachteter Wert",
      predValCv: "Prognostizierter Wert (CV)",
      residVsPred: "Residuen vs. Prognose",
      predValHat: "Prognostizierter Wert (ŷ)",
      panelSemantic: "Semantische 2D-Karte",
      clusterWord: "Cluster",
      panelSentiment: "Korpus-Polarität / Stimmung",
      sentPos: "Positiv",
      sentNeu: "Neutral",
      sentNeg: "Negativ / Risiko"
    }
  };

  function resolveLabels(labels) {
    let code = "";
    if (labels && labels.lang) code = String(labels.lang).slice(0, 2).toLowerCase();
    else if (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) {
      code = String(document.documentElement.lang).slice(0, 2).toLowerCase();
    }
    const base = ML_I18N[code] || ML_I18N.es;
    return Object.assign({}, base, labels || {});
  }

  // --------------------------------------------------------------------------
  // 1. AutoML Leaderboard + Explainable AI (XAI) Permutation Importance
  // --------------------------------------------------------------------------
  function renderLeaderboardAndXaiSvg(res, labels) {
    const W = 940, H = 400;
    const L = resolveLabels(labels);
    const rows = (res.leaderboard || []).slice();
    const mName = res.winner ? res.winner.metrics.primaryMetricName : "Score";
    const isR2 = mName === "R²";
    const minVal = isR2 ? Math.min(0, ...rows.map(r => r.metrics.primaryMetric)) : 0;
    const maxVal = isR2 ? Math.max(1, ...rows.map(r => r.metrics.primaryMetric + r.foldSd)) : 1.0;
    const span = Math.max(0.1, maxVal - minVal);

    // Panel A: AutoML Leaderboard (x: 16..480)
    let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelLeaderboard)} (${res.kFolds}-Fold CV · ${esc(mName)})</text>`;
    const ax0 = 178, ax1 = 448, ay0 = 52, rowH = 42;
    const xMap = v => ax0 + ((Math.max(minVal, Math.min(maxVal, v)) - minVal) / span) * (ax1 - ax0);

    // Grid lines
    for (let g = 0; g <= 4; g++) {
      const gv = minVal + (span * g) / 4;
      const gx = xMap(gv);
      pA += `<line x1="${gx.toFixed(1)}" y1="${ay0 - 6}" x2="${gx.toFixed(1)}" y2="${ay0 + rows.length * rowH}" stroke="#E2E8F0" stroke-width="1"/>`;
      pA += `<text x="${gx.toFixed(1)}" y="${ay0 + rows.length * rowH + 16}" text-anchor="middle" font-size="10" fill="#64748B">${fmt(gv, 2)}</text>`;
    }

    // Baseline vertical dashed line
    if (res.baseline) {
      const bx = xMap(res.baseline.metrics.primaryMetric);
      pA += `<line x1="${bx.toFixed(1)}" y1="${ay0 - 8}" x2="${bx.toFixed(1)}" y2="${ay0 + rows.length * rowH}" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4,3"/>`;
    }

    rows.forEach((m, i) => {
      const y = ay0 + i * rowH;
      const val = m.metrics.primaryMetric;
      const xZero = xMap(Math.max(0, minVal));
      const xBar = xMap(val);
      const bx = Math.min(xZero, xBar);
      const bw = Math.max(2, Math.abs(xBar - xZero));
      const isWin = res.winner && m.id === res.winner.id;
      const isNN = m.id === "deep_mlp";
      const isBase = m.id === "baseline";
      const fill = isWin ? "#0F766E" : (isNN ? "#7C3AED" : (isBase ? "#CBD5E1" : "#3B82F6"));

      const shortLbl = m.id === "deep_mlp"
        ? `Deep NN [${(res.deepNN.hiddenLayers || []).join("-")}]`
        : m.label.replace(/\s*\(.*?\)/g, "");
      pA += `<text x="${ax0 - 8}" y="${y + 18}" text-anchor="end" font-size="11" font-weight="${isWin || isNN ? "700" : "500"}" fill="${isBase ? "#64748B" : "#1E293B"}">${esc(trunc(shortLbl, 24))}</text>`;
      pA += `<rect x="${bx.toFixed(1)}" y="${y + 5}" width="${bw.toFixed(1)}" height="22" rx="4" fill="${fill}" opacity="${isBase ? "0.7" : "0.92"}"/>`;

      // Error bar (+/- SD across folds)
      if (!isBase && m.foldSd > 0.001) {
        const eLo = xMap(val - m.foldSd);
        const eHi = xMap(val + m.foldSd);
        pA += `<line x1="${eLo.toFixed(1)}" y1="${y + 16}" x2="${eHi.toFixed(1)}" y2="${y + 16}" stroke="#0F172A" stroke-width="1.3"/>`;
        pA += `<line x1="${eLo.toFixed(1)}" y1="${y + 12}" x2="${eLo.toFixed(1)}" y2="${y + 20}" stroke="#0F172A" stroke-width="1.3"/>`;
        pA += `<line x1="${eHi.toFixed(1)}" y1="${y + 12}" x2="${eHi.toFixed(1)}" y2="${y + 20}" stroke="#0F172A" stroke-width="1.3"/>`;
      }
      const badge = isWin ? " ★" : "";
      pA += `<text x="${(Math.max(xBar, xZero) + 6).toFixed(1)}" y="${y + 20}" font-size="10.5" font-weight="700" fill="#0F172A">${fmt(val, 3)}${badge}</text>`;
    });

    // Divider
    let pB = `<line x1="498" y1="18" x2="498" y2="${H - 26}" stroke="#E2E8F0" stroke-width="1"/>`;
    // Panel B: XAI Feature Importance
    const imps = (res.featureImportance || []).slice(0, 8);
    pB += `<text x="518" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.panelXai)}</text>`;
    const bx0 = 678, bx1 = 895, by0 = 56, brH = 38;
    const maxImp = imps.length ? Math.max(1e-5, imps[0].importance) : 1;

    if (!imps.length) {
      pB += `<text x="710" y="190" text-anchor="middle" font-size="12" fill="#64748B">${esc(L.noPredictors)}</text>`;
    } else {
      imps.forEach((f, i) => {
        const y = by0 + i * brH;
        const bw = Math.max(3, (f.importance / maxImp) * (bx1 - bx0));
        const col = i === 0 ? "#0F766E" : (i < 3 ? "#0D9488" : "#64748B");
        pB += `<text x="${bx0 - 8}" y="${y + 16}" text-anchor="end" font-size="11" font-weight="${i < 3 ? "600" : "400"}" fill="#1E293B">${esc(trunc(f.feature, 22))}</text>`;
        pB += `<rect x="${bx0}" y="${y + 4}" width="${bw.toFixed(1)}" height="18" rx="4" fill="${col}" opacity="0.9"/>`;
        pB += `<text x="${(bx0 + bw + 6).toFixed(1)}" y="${y + 17}" font-size="10" font-weight="600" fill="#334155">+${fmt(f.importance, 3)}</text>`;
      });
      pB += `<text x="${(bx0 + bx1) / 2}" y="${H - 22}" text-anchor="middle" font-size="10" fill="#64748B">Δ ${esc(mName)} ${esc(L.xaiAxis)}</text>`;
    }

    return svgShell(W, H, pA + pB, "BIVEC AutoML & XAI");
  }

  // --------------------------------------------------------------------------
  // 2. Neural Network Topology + Train/Validation Loss Curve
  // --------------------------------------------------------------------------
  function renderNeuralArchitectureAndLossSvg(nnObj, labels) {
    const W = 940, H = 390;
    const L = resolveLabels(labels);
    const dims = nnObj.dims || [4, 16, 8, 1];
    const layers = nnObj.layers || [];
    const nLayers = dims.length;

    // Panel A: Visual Topology (x: 20..470)
    let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelTopology)} [${dims.join(" → ")}] · ${nnObj.totalParams || 0} params</text>`;
    const tx0 = 56, tx1 = 438, ty0 = 62, ty1 = 328;
    const maxShow = 8;
    const nodeCoords = [];

    for (let l = 0; l < nLayers; l++) {
      const lx = nLayers > 1 ? tx0 + (l / (nLayers - 1)) * (tx1 - tx0) : (tx0 + tx1) / 2;
      const count = dims[l];
      const shown = Math.min(count, maxShow);
      const pts = [];
      for (let i = 0; i < shown; i++) {
        const ly = shown === 1 ? (ty0 + ty1) / 2 : ty0 + (i / (shown - 1)) * (ty1 - ty0);
        pts.push({ x: lx, y: ly });
      }
      nodeCoords.push({ pts, total: count, shown, x: lx });
    }

    // Draw edges colored by real learned weights
    for (let l = 0; l < nLayers - 1; l++) {
      const src = nodeCoords[l];
      const dst = nodeCoords[l + 1];
      const layW = layers[l] ? layers[l].W : null;
      const fanIn = layers[l] ? layers[l].fanIn : src.total;
      let maxAbsW = 0.01;
      if (layW) {
        for (let k = 0; k < Math.min(layW.length, 400); k++) {
          const a = Math.abs(layW[k]);
          if (a > maxAbsW) maxAbsW = a;
        }
      }
      for (let i = 0; i < src.shown; i++) {
        for (let j = 0; j < dst.shown; j++) {
          const wVal = layW ? (layW[j * fanIn + i] || 0) : 0.2;
          const norm = Math.min(1, Math.abs(wVal) / maxAbsW);
          const stroke = wVal >= 0 ? "#0F766E" : "#E11D48";
          const alpha = (0.12 + 0.58 * norm).toFixed(2);
          const sw = (0.6 + 1.5 * norm).toFixed(2);
          pA += `<line x1="${src.pts[i].x.toFixed(1)}" y1="${src.pts[i].y.toFixed(1)}" x2="${dst.pts[j].x.toFixed(1)}" y2="${dst.pts[j].y.toFixed(1)}" stroke="${stroke}" stroke-opacity="${alpha}" stroke-width="${sw}"/>`;
        }
      }
    }

    // Draw nodes & layer footers
    nodeCoords.forEach((col, l) => {
      const isIn = l === 0, isOut = l === nLayers - 1;
      const fill = isIn ? "#0F172A" : (isOut ? "#0F766E" : "#7C3AED");
      col.pts.forEach(pt => {
        pA += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8.5" fill="${fill}" stroke="#FFFFFF" stroke-width="2"/>`;
      });
      if (col.total > col.shown) {
        pA += `<text x="${col.x.toFixed(1)}" y="${ty1 + 18}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#64748B">+${col.total - col.shown}</text>`;
      }
      const lTitle = isIn ? "Input" : (isOut ? "Output" : `H${l}`);
      pA += `<text x="${col.x.toFixed(1)}" y="${ty1 + 36}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1E293B">${lTitle} (${col.total})</text>`;
    });
    // Legend for weight polarity
    pA += `<circle cx="32" cy="${H - 14}" r="4" fill="#0F766E"/><text x="41" y="${H - 10}" font-size="9.5" fill="#475569">w &gt; 0</text>`;
    pA += `<circle cx="92" cy="${H - 14}" r="4" fill="#E11D48"/><text x="101" y="${H - 10}" font-size="9.5" fill="#475569">w &lt; 0</text>`;
    if (nnObj.activation) {
      pA += `<text x="155" y="${H - 10}" font-size="9.5" fill="#64748B">Act: ${esc(nnObj.activation)} · Dropout: ${Math.round((nnObj.dropout || 0) * 100)}%</text>`;
    }

    // Panel B: Train vs Validation Loss Curve (x: 500..920)
    let pB = `<line x1="488" y1="18" x2="488" y2="${H - 24}" stroke="#E2E8F0" stroke-width="1"/>`;
    const hist = nnObj.history || [];
    pB += `<text x="510" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.panelLoss)}</text>`;

    const gx0 = 556, gx1 = 906, gy0 = 58, gy1 = 324;
    if (hist.length >= 2) {
      const maxEp = hist[hist.length - 1].epoch;
      let minL = Infinity, maxL = -Infinity;
      hist.forEach(h => {
        if (Number.isFinite(h.trainLoss)) { minL = Math.min(minL, h.trainLoss); maxL = Math.max(maxL, h.trainLoss); }
        if (Number.isFinite(h.valLoss)) { minL = Math.min(minL, h.valLoss); maxL = Math.max(maxL, h.valLoss); }
      });
      if (!Number.isFinite(minL) || maxL <= minL) { minL = 0; maxL = 1; }
      const pad = (maxL - minL) * 0.08;
      minL = Math.max(0, minL - pad);
      maxL = maxL + pad;

      const xEp = ep => gx0 + ((ep - 1) / Math.max(1, maxEp - 1)) * (gx1 - gx0);
      const yLs = v => gy1 - ((Math.max(minL, Math.min(maxL, v)) - minL) / Math.max(1e-9, maxL - minL)) * (gy1 - gy0);

      for (let g = 0; g <= 4; g++) {
        const yv = minL + ((maxL - minL) * g) / 4;
        const yy = yLs(yv);
        pB += `<line x1="${gx0}" y1="${yy.toFixed(1)}" x2="${gx1}" y2="${yy.toFixed(1)}" stroke="#E2E8F0" stroke-width="1"/>`;
        pB += `<text x="${gx0 - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748B">${fmt(yv, 2)}</text>`;
      }
      pB += `<line x1="${gx0}" y1="${gy1}" x2="${gx1}" y2="${gy1}" stroke="#94A3B8" stroke-width="1.2"/>`;
      pB += `<line x1="${gx0}" y1="${gy0}" x2="${gx0}" y2="${gy1}" stroke="#94A3B8" stroke-width="1.2"/>`;

      const trPts = hist.map(h => `${xEp(h.epoch).toFixed(1)},${yLs(h.trainLoss).toFixed(1)}`).join(" ");
      const vaPts = hist.map(h => `${xEp(h.epoch).toFixed(1)},${yLs(h.valLoss).toFixed(1)}`).join(" ");
      pB += `<polyline points="${trPts}" fill="none" stroke="#2563EB" stroke-width="2.2"/>`;
      pB += `<polyline points="${vaPts}" fill="none" stroke="#7C3AED" stroke-width="2.4"/>`;

      if (nnObj.bestEpoch) {
        const bx = xEp(nnObj.bestEpoch);
        pB += `<line x1="${bx.toFixed(1)}" y1="${gy0}" x2="${bx.toFixed(1)}" y2="${gy1}" stroke="#0F766E" stroke-width="1.4" stroke-dasharray="4,3"/>`;
        pB += `<text x="${Math.min(gx1 - 6, bx + 5).toFixed(1)}" y="${gy0 + 14}" text-anchor="${bx > gx1 - 90 ? "end" : "start"}" font-size="9.5" font-weight="700" fill="#0F766E">Best Ep ${nnObj.bestEpoch}</text>`;
      }

      // Legend & axes
      pB += `<line x1="650" y1="45" x2="670" y2="45" stroke="#2563EB" stroke-width="2.4"/><text x="675" y="48.5" font-size="10" fill="#334155">Train Loss</text>`;
      pB += `<line x1="755" y1="45" x2="775" y2="45" stroke="#7C3AED" stroke-width="2.4"/><text x="780" y="48.5" font-size="10" fill="#334155">Val Loss</text>`;
      pB += `<text x="${(gx0 + gx1) / 2}" y="${gy1 + 30}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.epochsAxis)} (1 – ${maxEp})</text>`;
    }

    return svgShell(W, H, pA + pB, "BIVEC Deep Neural Network Topology and Learning Curve");
  }

  // --------------------------------------------------------------------------
  // 3. Diagnostic Evaluation SVG (ROC+CM / Multi-CM / Pred-vs-Obs / PCA+AE)
  // --------------------------------------------------------------------------
  function renderDiagnosticsSvg(res, labels) {
    const W = 940, H = 390;
    const L = resolveLabels(labels);

    // Case A: Unsupervised PCA + Autoencoder Anomaly Curve
    if (res.task === "unsupervised") {
      const pts = res.pca.points || [];
      const cl = res.kmeans.labels || [];
      const k = res.kmeans.k || 3;
      const v1 = (res.pca.varExplained[0] * 100).toFixed(1);
      const v2 = (res.pca.varExplained[1] * 100).toFixed(1);

      let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelPca)} (k=${k}, Silhouette=${fmt(res.kmeans.silhouette, 3)})</text>`;
      const x0 = 64, x1 = 448, y0 = 56, y1 = 330;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      pts.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
      if (maxX <= minX) { minX -= 1; maxX += 1; }
      if (maxY <= minY) { minY -= 1; maxY += 1; }
      const mx = v => x0 + ((v - minX) / (maxX - minX)) * (x1 - x0);
      const my = v => y1 - ((v - minY) / (maxY - minY)) * (y1 - y0);

      pA += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
      const step = Math.max(1, Math.floor(pts.length / 450));
      for (let i = 0; i < pts.length; i += step) {
        const col = PALETTE[cl[i] % PALETTE.length];
        pA += `<circle cx="${mx(pts[i][0]).toFixed(1)}" cy="${my(pts[i][1]).toFixed(1)}" r="3.6" fill="${col}" fill-opacity="0.72" stroke="#FFFFFF" stroke-width="0.6"/>`;
      }
      pA += `<text x="${(x0 + x1) / 2}" y="${y1 + 24}" text-anchor="middle" font-size="10.5" fill="#475569">PC1 (${v1}%)</text>`;
      pA += `<text x="20" y="${(y0 + y1) / 2}" transform="rotate(-90 20 ${(y0 + y1) / 2})" text-anchor="middle" font-size="10.5" fill="#475569">PC2 (${v2}%)</text>`;

      // Panel B: Autoencoder Reconstruction Error (Sorted)
      let pB = `<line x1="482" y1="18" x2="482" y2="${H - 24}" stroke="#E2E8F0" stroke-width="1"/>`;
      const ae = res.autoencoder;
      pB += `<text x="504" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.panelAe)} · ${ae.nAnomalies} ${esc(L.alertsWord)}</text>`;
      const sortedErr = (ae.errors || []).slice().sort((a, b) => a - b);
      const bx0 = 548, bx1 = 910, by0 = 56, by1 = 330;
      const maxE = Math.max(ae.thresholdP95 * 1.2, sortedErr[sortedErr.length - 1] || 1);
      const ex = i => bx0 + (i / Math.max(1, sortedErr.length - 1)) * (bx1 - bx0);
      const ey = v => by1 - (Math.min(maxE, v) / maxE) * (by1 - by0);

      pB += `<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
      const poly = [];
      const estep = Math.max(1, Math.floor(sortedErr.length / 180));
      for (let i = 0; i < sortedErr.length; i += estep) poly.push(`${ex(i).toFixed(1)},${ey(sortedErr[i]).toFixed(1)}`);
      poly.push(`${ex(sortedErr.length - 1).toFixed(1)},${ey(sortedErr[sortedErr.length - 1]).toFixed(1)}`);
      pB += `<polyline points="${poly.join(" ")}" fill="none" stroke="#7C3AED" stroke-width="2.2"/>`;
      const py95 = ey(ae.thresholdP95);
      pB += `<line x1="${bx0}" y1="${py95.toFixed(1)}" x2="${bx1}" y2="${py95.toFixed(1)}" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="5,3"/>`;
      pB += `<text x="${bx0 + 8}" y="${(py95 - 6).toFixed(1)}" font-size="10" font-weight="700" fill="#DC2626">${esc(L.thresholdP95)} = ${fmt(ae.thresholdP95, 3)}</text>`;
      pB += `<text x="${(bx0 + bx1) / 2}" y="${by1 + 24}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.sortedCases)}</text>`;
      return svgShell(W, H, pA + pB, "BIVEC PCA Clusters & Autoencoder Anomalies");
    }

    const wMet = res.winner.metrics;

    // Case B: Binary Classification (ROC Curve + Confusion Matrix)
    if (res.task === "binary") {
      let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelRoc)} · AUC = ${fmt(wMet.auc, 3)}</text>`;
      const rx0 = 70, rx1 = 420, ry0 = 56, ry1 = 330;
      const mx = v => rx0 + v * (rx1 - rx0);
      const my = v => ry1 - v * (ry1 - ry0);
      pA += `<rect x="${rx0}" y="${ry0}" width="${rx1 - rx0}" height="${ry1 - ry0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
      pA += `<line x1="${rx0}" y1="${ry1}" x2="${rx1}" y2="${ry0}" stroke="#94A3B8" stroke-dasharray="4,4" stroke-width="1.3"/>`;

      // Plot Deep NN ROC (purple dashed) + Winner ROC (teal solid)
      const nnRoc = res.deepNN && res.deepNN.cvMetrics && res.deepNN.cvMetrics.rocCurve;
      if (nnRoc && res.winner.id !== "deep_mlp") {
        const nnPts = nnRoc.map(pt => `${mx(pt.fpr).toFixed(1)},${my(pt.tpr).toFixed(1)}`).join(" ");
        pA += `<polyline points="${nnPts}" fill="none" stroke="#7C3AED" stroke-width="2" stroke-dasharray="5,3"/>`;
      }
      const wPts = (wMet.rocCurve || []).map(pt => `${mx(pt.fpr).toFixed(1)},${my(pt.tpr).toFixed(1)}`).join(" ");
      pA += `<polyline points="${wPts}" fill="none" stroke="#0F766E" stroke-width="2.8"/>`;
      pA += `<text x="${(rx0 + rx1) / 2}" y="${ry1 + 28}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.rocX)}</text>`;
      pA += `<text x="24" y="${(ry0 + ry1) / 2}" transform="rotate(-90 24 ${(ry0 + ry1) / 2})" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.rocY)}</text>`;

      // Panel B: 2x2 Confusion Matrix
      let pB = `<line x1="472" y1="18" x2="472" y2="${H - 24}" stroke="#E2E8F0" stroke-width="1"/>`;
      pB += `<text x="500" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.panelCm)} (${esc(trunc(res.winner.label, 22))})</text>`;
      const cm = wMet.confusion || [[0, 0], [0, 0]];
      const total = Math.max(1, cm[0][0] + cm[0][1] + cm[1][0] + cm[1][1]);
      const cx0 = 590, cy0 = 86, cell = 112;
      const cls = res.classes || ["0", "1"];

      for (let r = 0; r < 2; r++) {
        pB += `<text x="${cx0 - 12}" y="${cy0 + r * cell + cell / 2 + 4}" text-anchor="end" font-size="11" font-weight="600" fill="#334155">${esc(L.actualPrefix)} ${esc(trunc(cls[r], 12))}</text>`;
        pB += `<text x="${cx0 + r * cell + cell / 2}" y="${cy0 - 14}" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">${esc(L.predPrefix)} ${esc(trunc(cls[r], 12))}</text>`;
        for (let c = 0; c < 2; c++) {
          const val = cm[r][c];
          const frac = val / total;
          const diag = r === c;
          const fill = diag ? `rgba(15,118,110,${(0.14 + 0.72 * frac).toFixed(2)})` : `rgba(220,38,38,${(0.08 + 0.65 * frac).toFixed(2)})`;
          const txtCol = frac > 0.45 && diag ? "#FFFFFF" : "#0F172A";
          pB += `<rect x="${cx0 + c * cell}" y="${cy0 + r * cell}" width="${cell - 4}" height="${cell - 4}" rx="8" fill="${fill}" stroke="#CBD5E1"/>`;
          pB += `<text x="${cx0 + c * cell + cell / 2 - 2}" y="${cy0 + r * cell + cell / 2 - 4}" text-anchor="middle" font-size="22" font-weight="800" fill="${txtCol}">${val}</text>`;
          pB += `<text x="${cx0 + c * cell + cell / 2 - 2}" y="${cy0 + r * cell + cell / 2 + 18}" text-anchor="middle" font-size="11" fill="${txtCol}">${(frac * 100).toFixed(1)}%</text>`;
        }
      }
      pB += `<text x="${cx0 + cell}" y="${cy0 + cell * 2 + 28}" text-anchor="middle" font-size="10.5" fill="#475569">Acc = ${(wMet.accuracy * 100).toFixed(1)}% · F1 = ${fmt(wMet.f1, 3)} · Brier = ${fmt(wMet.brier, 3)}</text>`;
      return svgShell(W, H, pA + pB, "BIVEC Binary Classification ROC and Confusion Matrix");
    }

    // Case C: Multiclass Classification
    if (res.task === "multiclass") {
      const cm = wMet.confusion || [];
      const K = cm.length || 1;
      const cls = res.classes || [];
      let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelCmMulti)} (Acc = ${(wMet.accuracy * 100).toFixed(1)}%)</text>`;
      const cx0 = 128, cy0 = 72;
      const cell = Math.min(72, Math.floor(250 / K));
      let maxCell = 1;
      cm.forEach(r => r.forEach(v => { if (v > maxCell) maxCell = v; }));

      for (let r = 0; r < K; r++) {
        pA += `<text x="${cx0 - 8}" y="${cy0 + r * cell + cell / 2 + 4}" text-anchor="end" font-size="10.5" font-weight="600" fill="#334155">${esc(trunc(cls[r], 12))}</text>`;
        pA += `<text x="${cx0 + r * cell + cell / 2}" y="${cy0 - 10}" text-anchor="middle" font-size="10" font-weight="600" fill="#334155">${esc(trunc(cls[r], 9))}</text>`;
        for (let c = 0; c < K; c++) {
          const val = cm[r][c];
          const frac = val / maxCell;
          const fill = r === c ? `rgba(15,118,110,${(0.15 + 0.75 * frac).toFixed(2)})` : `rgba(220,38,38,${(0.05 + 0.55 * frac).toFixed(2)})`;
          pA += `<rect x="${cx0 + c * cell}" y="${cy0 + r * cell}" width="${cell - 3}" height="${cell - 3}" rx="5" fill="${fill}" stroke="#CBD5E1"/>`;
          pA += `<text x="${cx0 + c * cell + cell / 2 - 1.5}" y="${cy0 + r * cell + cell / 2 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${frac > 0.6 && r === c ? "#FFFFFF" : "#0F172A"}">${val}</text>`;
        }
      }

      let pB = `<line x1="482" y1="18" x2="482" y2="${H - 24}" stroke="#E2E8F0" stroke-width="1"/>`;
      pB += `<text x="504" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.recallByClass)}</text>`;
      const bx0 = 630, bx1 = 890, by0 = 66, brH = Math.min(44, Math.floor(260 / K));
      for (let c = 0; c < K; c++) {
        const rowSum = cm[c].reduce((a, b) => a + b, 0);
        const rec = rowSum ? cm[c][c] / rowSum : 0;
        const y = by0 + c * brH;
        const bw = Math.max(3, rec * (bx1 - bx0));
        pB += `<text x="${bx0 - 8}" y="${y + 16}" text-anchor="end" font-size="11" font-weight="600" fill="#1E293B">${esc(trunc(cls[c], 16))}</text>`;
        pB += `<rect x="${bx0}" y="${y + 3}" width="${bw.toFixed(1)}" height="20" rx="4" fill="${PALETTE[c % PALETTE.length]}"/>`;
        pB += `<text x="${(bx0 + bw + 6).toFixed(1)}" y="${y + 17}" font-size="10.5" font-weight="700" fill="#0F172A">${(rec * 100).toFixed(1)}%</text>`;
      }
      return svgShell(W, H, pA + pB, "BIVEC Multiclass Diagnostics");
    }

    // Case D: Regression (Observed vs Predicted + Residuals)
    const ys = wMet.ySample || [];
    const ps = wMet.predSample || [];
    let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.obsVsPred)} (R² = ${fmt(wMet.r2, 3)} · RMSE = ${fmt(wMet.rmse, 2)})</text>`;
    const x0 = 68, x1 = 444, y0 = 56, y1 = 330;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < ys.length; i++) {
      lo = Math.min(lo, ys[i], ps[i]);
      hi = Math.max(hi, ys[i], ps[i]);
    }
    if (!Number.isFinite(lo) || hi <= lo) { lo = 0; hi = 1; }
    const mx = v => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
    const my = v => y1 - ((v - lo) / (hi - lo)) * (y1 - y0);

    pA += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
    pA += `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y0}" stroke="#0F766E" stroke-width="1.6" stroke-dasharray="5,3"/>`;
    for (let i = 0; i < ys.length; i++) {
      pA += `<circle cx="${mx(ys[i]).toFixed(1)}" cy="${my(ps[i]).toFixed(1)}" r="3.4" fill="#2563EB" fill-opacity="0.68"/>`;
    }
    pA += `<text x="${(x0 + x1) / 2}" y="${y1 + 26}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.actualVal)} (${esc(trunc(res.targetCol, 22))})</text>`;
    pA += `<text x="22" y="${(y0 + y1) / 2}" transform="rotate(-90 22 ${(y0 + y1) / 2})" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.predValCv)}</text>`;

    // Panel B: Residuals
    let pB = `<line x1="482" y1="18" x2="482" y2="${H - 24}" stroke="#E2E8F0" stroke-width="1"/>`;
    pB += `<text x="504" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.residVsPred)} (MAE = ${fmt(wMet.mae, 2)})</text>`;
    const bx0 = 556, bx1 = 910, by0 = 56, by1 = 330;
    const resids = ys.map((y, i) => y - ps[i]);
    let maxAbsR = 1e-6;
    resids.forEach(r => { if (Math.abs(r) > maxAbsR) maxAbsR = Math.abs(r); });
    const rx = v => bx0 + ((v - lo) / (hi - lo)) * (bx1 - bx0);
    const ry = v => by1 - ((v + maxAbsR) / (2 * maxAbsR)) * (by1 - by0);
    const yZero = ry(0);

    pB += `<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
    pB += `<line x1="${bx0}" y1="${yZero.toFixed(1)}" x2="${bx1}" y2="${yZero.toFixed(1)}" stroke="#DC2626" stroke-width="1.4" stroke-dasharray="4,3"/>`;
    for (let i = 0; i < resids.length; i++) {
      pB += `<circle cx="${rx(ps[i]).toFixed(1)}" cy="${ry(resids[i]).toFixed(1)}" r="3.2" fill="#7C3AED" fill-opacity="0.65"/>`;
    }
    pB += `<text x="${(bx0 + bx1) / 2}" y="${by1 + 26}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(L.predValHat)}</text>`;
    return svgShell(W, H, pA + pB, "BIVEC Regression Diagnostics");
  }

  // --------------------------------------------------------------------------
  // 4. Level 3 Semantic Map & Sentiment SVG
  // --------------------------------------------------------------------------
  function renderSemanticMapSvg(nlpRes, labels) {
    const W = 940, H = 360;
    const L = resolveLabels(labels);
    const pts = nlpRes.pca.points || [];
    const cl = nlpRes.kmeans.labels || [];
    const k = nlpRes.kmeans.k || 3;

    let pA = `<text x="20" y="28" font-size="13.5" font-weight="700" fill="#0F172A">A. ${esc(L.panelSemantic)} (${esc(nlpRes.engine)} · n=${nlpRes.nDocs})</text>`;
    const x0 = 56, x1 = 468, y0 = 52, y1 = 304;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(p => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    if (maxX <= minX) { minX -= 1; maxX += 1; }
    if (maxY <= minY) { minY -= 1; maxY += 1; }
    const mx = v => x0 + ((v - minX) / (maxX - minX)) * (x1 - x0);
    const my = v => y1 - ((v - minY) / (maxY - minY)) * (y1 - y0);

    pA += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#F8FAFC" stroke="#CBD5E1"/>`;
    for (let i = 0; i < pts.length; i++) {
      const col = PALETTE[cl[i] % PALETTE.length];
      pA += `<circle cx="${mx(pts[i][0]).toFixed(1)}" cy="${my(pts[i][1]).toFixed(1)}" r="4.2" fill="${col}" fill-opacity="0.78" stroke="#FFFFFF" stroke-width="0.7"/>`;
    }
    for (let c = 0; c < k; c++) {
      const lx = 58 + c * 138;
      pA += `<circle cx="${lx}" cy="${y1 + 22}" r="4.5" fill="${PALETTE[c % PALETTE.length]}"/><text x="${lx + 9}" y="${y1 + 26}" font-size="10" font-weight="600" fill="#334155">${esc(L.clusterWord)} ${c + 1} (${nlpRes.kmeans.counts[c]})</text>`;
    }

    // Panel B: Sentiment distribution
    let pB = `<line x1="496" y1="18" x2="496" y2="${H - 22}" stroke="#E2E8F0" stroke-width="1"/>`;
    pB += `<text x="518" y="28" font-size="13.5" font-weight="700" fill="#0F172A">B. ${esc(L.panelSentiment)}</text>`;
    const sc = nlpRes.sentCounts || { Positive: 0, Neutral: 0, Negative: 0 };
    const total = Math.max(1, sc.Positive + sc.Neutral + sc.Negative);
    const items = [
      { key: "Positive", label: L.sentPos, val: sc.Positive, col: "#059669" },
      { key: "Neutral", label: L.sentNeu, val: sc.Neutral, col: "#64748B" },
      { key: "Negative", label: L.sentNeg, val: sc.Negative, col: "#DC2626" }
    ];
    const bx0 = 640, bx1 = 885, by0 = 86;
    items.forEach((it, idx) => {
      const y = by0 + idx * 66;
      const pct = (it.val / total) * 100;
      const bw = Math.max(4, (it.val / total) * (bx1 - bx0));
      pB += `<text x="${bx0 - 10}" y="${y + 20}" text-anchor="end" font-size="11.5" font-weight="600" fill="#1E293B">${esc(it.label)}</text>`;
      pB += `<rect x="${bx0}" y="${y + 4}" width="${bx1 - bx0}" height="24" rx="5" fill="#F1F5F9"/>`;
      pB += `<rect x="${bx0}" y="${y + 4}" width="${bw.toFixed(1)}" height="24" rx="5" fill="${it.col}"/>`;
      pB += `<text x="${(bx0 + bw + 8).toFixed(1)}" y="${y + 20}" font-size="11" font-weight="700" fill="#0F172A">${it.val} (${pct.toFixed(1)}%)</text>`;
    });

    return svgShell(W, H, pA + pB, "BIVEC Semantic Embeddings and Sentiment Map");
  }

  global.BivecStudioMLCharts = {
    renderLeaderboardAndXaiSvg,
    renderNeuralArchitectureAndLossSvg,
    renderDiagnosticsSvg,
    renderSemanticMapSvg
  };
})(typeof window !== "undefined" ? window : globalThis);

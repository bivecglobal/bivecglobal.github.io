/* ==========================================================================
   BIVEC Studio ML & Deep Neural Engine v27.0 (MIT License)
   100% browser-local & Node.js / OpenCode compatible (0 external dependencies).
   - Level 1: Leakage-free k-Fold AutoML (Ridge/Logistic, CART + IF-THEN Rules,
     Random Forest, Gradient Boosting GBDT, Distance-Weighted KNN, K-Means++/PCA)
   - Level 2: Custom Deep Neural Network Builder (MLP + Anomaly Autoencoder)
     with exact Backprop, He/Xavier init, Adam, Cosine LR, Dropout, L2, Early Stop
   - Explainable AI (XAI): Permutation Importance + Local What-If Perturbation
   - Reproducible Codegen: Python (scikit-learn + PyTorch), R, TRIPOD-AI/APA 7,
     and portable MIT JSON model export/inference.
   ========================================================================== */
(function (global) {
  "use strict";

  const VERSION = "25.0.0-mit";

  // --------------------------------------------------------------------------
  // 1. Deterministic PRNG & Math Utilities
  // --------------------------------------------------------------------------
  function mulberry32(seed) {
    let a = (seed >>> 0) || 42;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randNormal(rng) {
    let u = 0, v = 0;
    while (u <= 1e-12) u = rng();
    while (v <= 1e-12) v = rng();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function clamp(x, lo, hi) {
    return x < lo ? lo : (x > hi ? hi : x);
  }

  function sigmoid(x) {
    if (x >= 0) {
      const z = Math.exp(-x);
      return 1 / (1 + z);
    }
    const z = Math.exp(x);
    return z / (1 + z);
  }

  function softmax(arr) {
    let m = -Infinity;
    for (let i = 0; i < arr.length; i++) if (arr[i] > m) m = arr[i];
    const out = new Float64Array(arr.length);
    let s = 0;
    for (let i = 0; i < arr.length; i++) {
      const e = Math.exp(clamp(arr[i] - m, -40, 40));
      out[i] = e;
      s += e;
    }
    const inv = s > 0 ? 1 / s : 1 / arr.length;
    for (let i = 0; i < arr.length; i++) out[i] *= inv;
    return out;
  }

  function median(nums) {
    if (!nums.length) return 0;
    const s = nums.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : 0.5 * (s[mid - 1] + s[mid]);
  }

  function quantile(nums, q) {
    if (!nums.length) return 0;
    const s = nums.slice().sort((a, b) => a - b);
    const pos = clamp(q, 0, 1) * (s.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    if (lo === hi) return s[lo];
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
  }

  function parseNum(v) {
    if (v === null || v === undefined || v === "") return NaN;
    if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
    if (global.BivecStudioIO && typeof global.BivecStudioIO.parseLocaleNumber === "function") {
      return global.BivecStudioIO.parseLocaleNumber(v);
    }
    const s = String(v).trim().replace(/,/g, ".");
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function shuffleInPlace(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // Gaussian elimination with partial pivoting for Ridge (p x p)
  function solveLinearSystem(A, b) {
    const n = b.length;
    const M = new Array(n);
    for (let i = 0; i < n; i++) {
      const row = new Float64Array(n + 1);
      for (let j = 0; j < n; j++) row[j] = A[i * n + j];
      row[n] = b[i];
      M[i] = row;
    }
    for (let col = 0; col < n; col++) {
      let piv = col;
      let maxAbs = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        const v = Math.abs(M[r][col]);
        if (v > maxAbs) { maxAbs = v; piv = r; }
      }
      if (maxAbs < 1e-12) continue;
      if (piv !== col) {
        const tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      }
      const diag = M[col][col];
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / diag;
        if (factor === 0) continue;
        for (let k = col; k <= n; k++) M[r][k] -= factor * M[col][k];
      }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let sum = M[i][n];
      for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
      const diag = M[i][i];
      x[i] = Math.abs(diag) > 1e-12 ? sum / diag : 0;
    }
    return x;
  }

  // --------------------------------------------------------------------------
  // 2. Task Auto-Detection & Leakage-Free Preprocessing
  // --------------------------------------------------------------------------
  const POSITIVE_LABELS = new Set([
    "1", "true", "yes", "si", "sí", "sim", "oui", "ja",
    "positive", "positivo", "positif", "positiv",
    "high", "alto", "alta", "elevé", "hoch",
    "case", "caso", "event", "evento", "churn", "churned", "risk", "riesgo", "disease"
  ]);

  function detectTargetTask(rows, targetCol, schema) {
    if (!targetCol || targetCol === "__unsupervised__") {
      return { task: "unsupervised", classes: [], positiveClass: null, validCount: rows.length };
    }
    const rawVals = [];
    const numVals = [];
    const counts = new Map();
    for (let i = 0; i < rows.length; i++) {
      const v = rows[i][targetCol];
      if (v === null || v === undefined || String(v).trim() === "") continue;
      const s = String(v).trim();
      rawVals.push(s);
      counts.set(s, (counts.get(s) || 0) + 1);
      const num = parseNum(v);
      if (Number.isFinite(num)) numVals.push(num);
    }
    const uniq = Array.from(counts.keys());
    const numRatio = rawVals.length ? numVals.length / rawVals.length : 0;
    const colInfo = schema && schema[targetCol];

    if (uniq.length < 2) {
      return { task: "invalid", reason: "Target has fewer than 2 distinct values", classes: uniq, validCount: rawVals.length };
    }
    if (uniq.length === 2) {
      // Order classes so positiveClass is index 1
      const sorted = uniq.slice().sort((a, b) => {
        const na = parseNum(a), nb = parseNum(b);
        if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
        const pa = POSITIVE_LABELS.has(a.toLowerCase()) ? 1 : 0;
        const pb = POSITIVE_LABELS.has(b.toLowerCase()) ? 1 : 0;
        if (pa !== pb) return pa - pb;
        return a.localeCompare(b);
      });
      return { task: "binary", classes: sorted, positiveClass: sorted[1], validCount: rawVals.length };
    }
    if (numRatio >= 0.85 && uniq.length > 6 && (!colInfo || colInfo.type === "numeric")) {
      return { task: "regression", classes: [], positiveClass: null, validCount: numVals.length };
    }
    if (uniq.length <= 10 && (numRatio < 0.85 || uniq.length <= 6)) {
      const sorted = uniq.slice().sort((a, b) => {
        const na = parseNum(a), nb = parseNum(b);
        if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
        return a.localeCompare(b);
      });
      return { task: "multiclass", classes: sorted, positiveClass: null, validCount: rawVals.length };
    }
    if (numRatio >= 0.85) {
      return { task: "regression", classes: [], positiveClass: null, validCount: numVals.length };
    }
    return { task: "invalid", reason: "Categorical target has >10 classes; pick a binary, numeric, or <=10-class target", classes: uniq.slice(0, 12), validCount: rawVals.length };
  }

  const OPEN_TEXT_COL_RE = /(?:comment|review|open_|_open|texto|comentario|opini[oó]n|observa|verbat|relato|entrevista|feedback|abierta|discurso)/i;

  function isOpenTextColumn(colName, colInfo) {
    if (!colInfo || colInfo.pii || colInfo.type === "numeric" || colInfo.isDate || colInfo.type === "id") return false;
    if (colInfo.type === "text") return true;
    if ((colInfo.avgLen || 0) >= 35 && !colInfo.isLikertText) return true;
    if (OPEN_TEXT_COL_RE.test(colName) && (colInfo.avgLen || 0) >= 18) return true;
    return false;
  }

  function suggestDefaultColumns(dataset) {
    const schema = dataset.schema || {};
    const cols = dataset.columns || [];
    const textCols = cols.filter(c => isOpenTextColumn(c, schema[c]));
    const textSet = new Set(textCols);
    const usable = cols.filter(c => {
      const s = schema[c];
      if (!s) return false;
      if (s.pii || s.type === "id" || s.type === "meta" || s.isDate) return false;
      if (textSet.has(c) || s.nUnique <= 1) return false;
      return true;
    });
    // Prefer canonical target names
    const TARGET_RE = /^(?:target|outcome|y|label|class|churned?|turnover_intent|risk_level|species|status|event|diagnosis|dx|malignant|mortality|death|survived|grade|g3|score|nps_score|re78|phq9|burnout|resultado|clase|riesgo)/i;
    let target = usable.find(c => TARGET_RE.test(c)) || null;
    if (!target) {
      // Prefer binary or low-card categorical, then numeric
      target = usable.find(c => schema[c] && schema[c].nUnique === 2)
        || usable.find(c => schema[c] && schema[c].nUnique >= 3 && schema[c].nUnique <= 6 && schema[c].type !== "numeric")
        || usable.slice().reverse().find(c => schema[c] && schema[c].type === "numeric")
        || usable[usable.length - 1]
        || "__unsupervised__";
    }
    const predictors = usable.filter(c => c !== target && !(schema[c] && schema[c].isLikertText && usable.length > 24)).slice(0, 24);
    if (!predictors.length) {
      const fallback = usable.filter(c => c !== target).slice(0, 24);
      return { target, predictors: fallback, textCol: textCols[0] || null };
    }
    return { target, predictors, textCol: textCols[0] || null };
  }

  function fitPreprocessor(trainRows, predictorCols, schema) {
    const specs = [];
    const featureNames = [];
    const featureToCol = [];
    const MAX_CAT_LEVELS = 8;

    for (let ci = 0; ci < predictorCols.length; ci++) {
      const col = predictorCols[ci];
      const info = schema && schema[col];
      const nums = [];
      const catCounts = new Map();
      let nTotal = 0;

      for (let i = 0; i < trainRows.length; i++) {
        const v = trainRows[i][col];
        if (v === null || v === undefined || String(v).trim() === "") continue;
        nTotal++;
        const num = parseNum(v);
        if (Number.isFinite(num)) {
          nums.push(num);
        }
        const s = String(v).trim();
        catCounts.set(s, (catCounts.get(s) || 0) + 1);
      }

      const numRatio = nTotal ? nums.length / nTotal : 0;
      const isNumeric = (info && info.type === "numeric") || (numRatio >= 0.75 && nums.length >= 2);

      if (isNumeric) {
        const med = median(nums);
        let sum = 0;
        for (let i = 0; i < nums.length; i++) sum += nums[i];
        const mean = nums.length ? sum / nums.length : 0;
        let sq = 0;
        for (let i = 0; i < nums.length; i++) {
          const d = nums[i] - mean;
          sq += d * d;
        }
        const std = nums.length > 1 ? Math.sqrt(sq / nums.length) : 1;
        const safeStd = std > 1e-9 ? std : 1;
        let minV = nums.length ? nums[0] : 0;
        let maxV = nums.length ? nums[0] : 1;
        for (let i = 1; i < nums.length; i++) {
          if (nums[i] < minV) minV = nums[i];
          if (nums[i] > maxV) maxV = nums[i];
        }
        specs.push({
          col,
          kind: "numeric",
          median: med,
          mean,
          std: safeStd,
          min: minV,
          max: maxV,
          dimIndex: featureNames.length
        });
        featureNames.push(col);
        featureToCol.push(col);
      } else {
        const entries = Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1]);
        const mode = entries.length ? entries[0][0] : "";
        const topLevels = entries.slice(0, MAX_CAT_LEVELS).map(e => e[0]);
        const hasOther = entries.length > MAX_CAT_LEVELS;
        const levels = hasOther ? topLevels.concat(["__other__"]) : topLevels;
        const startIdx = featureNames.length;
        // Binary categorical -> 1 indicator; multi-level -> one-hot
        if (levels.length === 2) {
          specs.push({
            col,
            kind: "binary_cat",
            mode,
            levels,
            posLevel: levels[1],
            dimIndex: startIdx
          });
          featureNames.push(`${col}=${levels[1]}`);
          featureToCol.push(col);
        } else if (levels.length >= 3) {
          specs.push({
            col,
            kind: "onehot",
            mode,
            levels,
            hasOther,
            dimIndex: startIdx
          });
          for (let li = 0; li < levels.length; li++) {
            featureNames.push(`${col}=${levels[li]}`);
            featureToCol.push(col);
          }
        }
      }
    }

    return {
      specs,
      featureNames,
      featureToCol,
      dim: featureNames.length,
      predictorCols: predictorCols.slice()
    };
  }

  function transformRow(row, prep) {
    const x = new Float64Array(prep.dim);
    for (let si = 0; si < prep.specs.length; si++) {
      const sp = prep.specs[si];
      const raw = row[sp.col];
      if (sp.kind === "numeric") {
        let num = parseNum(raw);
        if (!Number.isFinite(num)) num = sp.median;
        // Robust clip extreme 1e9 outliers at +/- 10 SD during training/inference
        x[sp.dimIndex] = clamp((num - sp.mean) / sp.std, -10, 10);
      } else if (sp.kind === "binary_cat") {
        const s = (raw === null || raw === undefined || String(raw).trim() === "") ? sp.mode : String(raw).trim();
        x[sp.dimIndex] = s === sp.posLevel ? 1 : 0;
      } else if (sp.kind === "onehot") {
        const s = (raw === null || raw === undefined || String(raw).trim() === "") ? sp.mode : String(raw).trim();
        let idx = sp.levels.indexOf(s);
        if (idx === -1 && sp.hasOther) idx = sp.levels.length - 1;
        if (idx >= 0) x[sp.dimIndex + idx] = 1;
      }
    }
    return x;
  }

  function transformMatrix(rows, prep) {
    const X = new Array(rows.length);
    for (let i = 0; i < rows.length; i++) X[i] = transformRow(rows[i], prep);
    return X;
  }

  // --------------------------------------------------------------------------
  // 3. Metrics (Exact AUC-ROC, F1, Accuracy, Brier, Confusion Matrix, R2, RMSE)
  // --------------------------------------------------------------------------
  function computeBinaryAuc(yTrue, probs) {
    const n = yTrue.length;
    let nPos = 0, nNeg = 0;
    const pairs = new Array(n);
    for (let i = 0; i < n; i++) {
      const y = yTrue[i] ? 1 : 0;
      if (y) nPos++; else nNeg++;
      pairs[i] = { y, p: Number.isFinite(probs[i]) ? probs[i] : 0.5 };
    }
    if (nPos === 0 || nNeg === 0) return { auc: 0.5, rocCurve: [{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }] };
    pairs.sort((a, b) => b.p - a.p);

    // Exact Mann-Whitney U with tie handling + ROC polyline
    let tp = 0, fp = 0, prevTp = 0, prevFp = 0;
    let auc = 0;
    const roc = [{ fpr: 0, tpr: 0 }];
    let i = 0;
    while (i < n) {
      let j = i + 1;
      while (j < n && Math.abs(pairs[j].p - pairs[i].p) <= 1e-12) j++;
      for (let k = i; k < j; k++) {
        if (pairs[k].y) tp++; else fp++;
      }
      auc += (fp - prevFp) * 0.5 * (tp + prevTp);
      roc.push({ fpr: fp / nNeg, tpr: tp / nPos });
      prevTp = tp;
      prevFp = fp;
      i = j;
    }
    // Downsample ROC polyline cleanly if > 120 points
    let rocThin = roc;
    if (roc.length > 120) {
      rocThin = [roc[0]];
      const step = (roc.length - 1) / 100;
      for (let k = 1; k < 100; k++) rocThin.push(roc[Math.round(k * step)]);
      rocThin.push(roc[roc.length - 1]);
    }
    return { auc: auc / (nPos * nNeg), rocCurve: rocThin };
  }

  function evaluatePredictions(task, yTrue, predObj, classes) {
    const n = yTrue.length;
    if (task === "binary") {
      const probs = predObj.probs;
      let tp = 0, fp = 0, tn = 0, fn = 0, brier = 0, logloss = 0;
      for (let i = 0; i < n; i++) {
        const y = yTrue[i];
        const p = clamp(Number.isFinite(probs[i]) ? probs[i] : 0.5, 1e-7, 1 - 1e-7);
        const yhat = p >= 0.5 ? 1 : 0;
        if (y === 1 && yhat === 1) tp++;
        else if (y === 0 && yhat === 1) fp++;
        else if (y === 0 && yhat === 0) tn++;
        else fn++;
        brier += (p - y) * (p - y);
        logloss += -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
      }
      const acc = (tp + tn) / n;
      const prec = (tp + fp) ? tp / (tp + fp) : 0;
      const rec = (tp + fn) ? tp / (tp + fn) : 0;
      const spec = (tn + fp) ? tn / (tn + fp) : 0;
      const f1 = (prec + rec) ? (2 * prec * rec) / (prec + rec) : 0;
      const rocInfo = computeBinaryAuc(yTrue, probs);
      return {
        primaryMetricName: "AUC-ROC",
        primaryMetric: rocInfo.auc,
        auc: rocInfo.auc,
        accuracy: acc,
        f1,
        precision: prec,
        recall: rec,
        specificity: spec,
        brier: brier / n,
        logLoss: logloss / n,
        confusion: [[tn, fp], [fn, tp]],
        rocCurve: rocInfo.rocCurve
      };
    }

    if (task === "multiclass") {
      const K = classes.length;
      const probsMatrix = predObj.probsMatrix;
      const cm = Array.from({ length: K }, () => new Array(K).fill(0));
      let correct = 0, logloss = 0;
      for (let i = 0; i < n; i++) {
        const y = yTrue[i];
        const rowP = probsMatrix[i];
        let bestC = 0, bestP = -1;
        for (let c = 0; c < K; c++) {
          if (rowP[c] > bestP) { bestP = rowP[c]; bestC = c; }
        }
        cm[y][bestC]++;
        if (bestC === y) correct++;
        logloss += -Math.log(clamp(rowP[y] || 1e-7, 1e-7, 1));
      }
      let f1Sum = 0;
      for (let c = 0; c < K; c++) {
        const tp = cm[c][c];
        let colSum = 0, rowSum = 0;
        for (let j = 0; j < K; j++) { colSum += cm[j][c]; rowSum += cm[c][j]; }
        const p = colSum ? tp / colSum : 0;
        const r = rowSum ? tp / rowSum : 0;
        f1Sum += (p + r) ? (2 * p * r) / (p + r) : 0;
      }
      const f1Macro = f1Sum / K;
      return {
        primaryMetricName: "F1-Macro",
        primaryMetric: f1Macro,
        accuracy: correct / n,
        f1: f1Macro,
        logLoss: logloss / n,
        confusion: cm
      };
    }

    // Regression
    const preds = predObj.preds;
    let sumY = 0, sumP = 0;
    for (let i = 0; i < n; i++) { sumY += yTrue[i]; sumP += preds[i]; }
    const meanY = sumY / n, meanP = sumP / n;
    let sse = 0, sst = 0, sae = 0, cov = 0, vy = 0, vp = 0;
    for (let i = 0; i < n; i++) {
      const err = yTrue[i] - preds[i];
      sse += err * err;
      sae += Math.abs(err);
      const dy = yTrue[i] - meanY;
      const dp = preds[i] - meanP;
      sst += dy * dy;
      cov += dy * dp;
      vy += dy * dy;
      vp += dp * dp;
    }
    const rmse = Math.sqrt(sse / n);
    const mae = sae / n;
    const r2 = sst > 1e-12 ? 1 - (sse / sst) : 0;
    const r = (vy > 1e-12 && vp > 1e-12) ? cov / Math.sqrt(vy * vp) : 0;
    return {
      primaryMetricName: "R²",
      primaryMetric: r2,
      r2,
      rmse,
      mae,
      pearsonR: r,
      ySample: yTrue.slice(0, 400),
      predSample: preds.slice(0, 400)
    };
  }

  // --------------------------------------------------------------------------
  // 4. Stratified / Standard k-Fold Splitter
  // --------------------------------------------------------------------------
  function makeFolds(y, task, kFolds, rng) {
    const n = y.length;
    const k = clamp(kFolds || 5, 2, Math.min(10, Math.floor(n / 4)));
    const folds = Array.from({ length: k }, () => []);

    if (task === "binary" || task === "multiclass") {
      const byClass = new Map();
      for (let i = 0; i < n; i++) {
        const c = y[i];
        if (!byClass.has(c)) byClass.set(c, []);
        byClass.get(c).push(i);
      }
      let cursor = 0;
      byClass.forEach(idxs => {
        shuffleInPlace(idxs, rng);
        for (let i = 0; i < idxs.length; i++) {
          folds[cursor % k].push(idxs[i]);
          cursor++;
        }
      });
    } else {
      const idxs = Array.from({ length: n }, (_, i) => i);
      shuffleInPlace(idxs, rng);
      for (let i = 0; i < n; i++) folds[i % k].push(idxs[i]);
    }
    return folds;
  }

  // --------------------------------------------------------------------------
  // 5. Classical MIT Models (Level 1)
  // --------------------------------------------------------------------------

  // 5A. Dummy Baseline
  function trainBaseline(X, y, task, nClasses) {
    if (task === "binary") {
      let pos = 0;
      for (let i = 0; i < y.length; i++) if (y[i] === 1) pos++;
      const p = y.length ? pos / y.length : 0.5;
      return {
        type: "baseline",
        p,
        predict(Xtest) {
          return { probs: new Float64Array(Xtest.length).fill(p) };
        }
      };
    }
    if (task === "multiclass") {
      const cnt = new Float64Array(nClasses);
      for (let i = 0; i < y.length; i++) cnt[y[i]]++;
      for (let c = 0; c < nClasses; c++) cnt[c] /= Math.max(1, y.length);
      return {
        type: "baseline",
        probs: cnt,
        predict(Xtest) {
          const out = new Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) out[i] = cnt;
          return { probsMatrix: out };
        }
      };
    }
    let s = 0;
    for (let i = 0; i < y.length; i++) s += y[i];
    const m = y.length ? s / y.length : 0;
    return {
      type: "baseline",
      mean: m,
      predict(Xtest) {
        return { preds: new Float64Array(Xtest.length).fill(m) };
      }
    };
  }

  // 5B. Ridge Linear / L2 Logistic / L2 Softmax Regression
  function trainLinearModel(X, y, task, nClasses, opts) {
    const n = X.length;
    const d = X[0] ? X[0].length : 0;
    const lambda = (opts && opts.lambda !== undefined) ? opts.lambda : 1.0;

    if (task === "regression") {
      const p = d + 1; // + intercept
      const XtX = new Float64Array(p * p);
      const Xty = new Float64Array(p);
      for (let i = 0; i < n; i++) {
        const xi = X[i];
        const yi = y[i];
        Xty[0] += yi;
        XtX[0] += 1;
        for (let j = 0; j < d; j++) {
          const xj = xi[j];
          XtX[j + 1] += xj;
          XtX[(j + 1) * p] += xj;
          Xty[j + 1] += xj * yi;
          for (let k = j; k < d; k++) {
            const v = xj * xi[k];
            XtX[(j + 1) * p + (k + 1)] += v;
            if (k !== j) XtX[(k + 1) * p + (j + 1)] += v;
          }
        }
      }
      for (let j = 1; j < p; j++) XtX[j * p + j] += lambda;
      const wAll = solveLinearSystem(XtX, Xty);
      const bias = wAll[0];
      const weights = wAll.slice(1);
      return {
        type: "linear",
        bias,
        weights: Array.from(weights),
        predict(Xtest) {
          const preds = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) {
            let s = bias;
            const xi = Xtest[i];
            for (let j = 0; j < d; j++) s += weights[j] * xi[j];
            preds[i] = s;
          }
          return { preds };
        }
      };
    }

    if (task === "binary") {
      const w = new Float64Array(d);
      let b = 0;
      const mW = new Float64Array(d), vW = new Float64Array(d);
      let mB = 0, vB = 0;
      const lr = 0.08, beta1 = 0.9, beta2 = 0.999, eps = 1e-8;
      const reg = lambda / Math.max(1, n);
      const steps = 160;
      for (let t = 1; t <= steps; t++) {
        const gW = new Float64Array(d);
        let gB = 0;
        for (let i = 0; i < n; i++) {
          const xi = X[i];
          let z = b;
          for (let j = 0; j < d; j++) z += w[j] * xi[j];
          const err = sigmoid(z) - y[i];
          gB += err;
          for (let j = 0; j < d; j++) gW[j] += err * xi[j];
        }
        const invN = 1 / Math.max(1, n);
        gB *= invN;
        const bc1 = 1 - Math.pow(beta1, t);
        const bc2 = 1 - Math.pow(beta2, t);
        mB = beta1 * mB + (1 - beta1) * gB;
        vB = beta2 * vB + (1 - beta2) * gB * gB;
        b -= lr * (mB / bc1) / (Math.sqrt(vB / bc2) + eps);
        for (let j = 0; j < d; j++) {
          const g = gW[j] * invN + reg * w[j];
          mW[j] = beta1 * mW[j] + (1 - beta1) * g;
          vW[j] = beta2 * vW[j] + (1 - beta2) * g * g;
          w[j] -= lr * (mW[j] / bc1) / (Math.sqrt(vW[j] / bc2) + eps);
        }
      }
      return {
        type: "logistic",
        bias: b,
        weights: Array.from(w),
        predict(Xtest) {
          const probs = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) {
            let z = b;
            const xi = Xtest[i];
            for (let j = 0; j < d; j++) z += w[j] * xi[j];
            probs[i] = sigmoid(z);
          }
          return { probs };
        }
      };
    }

    // Multiclass Softmax Regression with Adam + L2
    const K = nClasses;
    const W = Array.from({ length: K }, () => new Float64Array(d));
    const B = new Float64Array(K);
    const mW = Array.from({ length: K }, () => new Float64Array(d));
    const vW = Array.from({ length: K }, () => new Float64Array(d));
    const mB = new Float64Array(K), vB = new Float64Array(K);
    const lr = 0.08, beta1 = 0.9, beta2 = 0.999, eps = 1e-8;
    const reg = lambda / Math.max(1, n);
    const logits = new Float64Array(K);

    for (let t = 1; t <= 160; t++) {
      const gW = Array.from({ length: K }, () => new Float64Array(d));
      const gB = new Float64Array(K);
      for (let i = 0; i < n; i++) {
        const xi = X[i];
        for (let c = 0; c < K; c++) {
          let z = B[c];
          const wc = W[c];
          for (let j = 0; j < d; j++) z += wc[j] * xi[j];
          logits[c] = z;
        }
        const p = softmax(logits);
        for (let c = 0; c < K; c++) {
          const err = p[c] - (y[i] === c ? 1 : 0);
          gB[c] += err;
          const gc = gW[c];
          for (let j = 0; j < d; j++) gc[j] += err * xi[j];
        }
      }
      const invN = 1 / Math.max(1, n);
      const bc1 = 1 - Math.pow(beta1, t);
      const bc2 = 1 - Math.pow(beta2, t);
      for (let c = 0; c < K; c++) {
        const gb = gB[c] * invN;
        mB[c] = beta1 * mB[c] + (1 - beta1) * gb;
        vB[c] = beta2 * vB[c] + (1 - beta2) * gb * gb;
        B[c] -= lr * (mB[c] / bc1) / (Math.sqrt(vB[c] / bc2) + eps);
        for (let j = 0; j < d; j++) {
          const g = gW[c][j] * invN + reg * W[c][j];
          mW[c][j] = beta1 * mW[c][j] + (1 - beta1) * g;
          vW[c][j] = beta2 * vW[c][j] + (1 - beta2) * g * g;
          W[c][j] -= lr * (mW[c][j] / bc1) / (Math.sqrt(vW[c][j] / bc2) + eps);
        }
      }
    }
    return {
      type: "softmax",
      biases: Array.from(B),
      weights: W.map(r => Array.from(r)),
      predict(Xtest) {
        const out = new Array(Xtest.length);
        const lgt = new Float64Array(K);
        for (let i = 0; i < Xtest.length; i++) {
          const xi = Xtest[i];
          for (let c = 0; c < K; c++) {
            let z = B[c];
            const wc = W[c];
            for (let j = 0; j < d; j++) z += wc[j] * xi[j];
            lgt[c] = z;
          }
          out[i] = softmax(lgt);
        }
        return { probsMatrix: out };
      }
    };
  }

  // 5C. CART Decision Tree (Classification & Regression) + IF-THEN Rules
  function buildCartTree(X, y, indices, task, nClasses, opts, rng) {
    const maxDepth = opts.maxDepth || 5;
    const minLeaf = opts.minLeaf || 3;
    const d = X[0] ? X[0].length : 0;
    const maxFeatures = opts.maxFeatures || d;
    const isReg = task === "regression";

    function nodeValue(idxs) {
      if (isReg) {
        let s = 0;
        for (let i = 0; i < idxs.length; i++) s += y[idxs[i]];
        return idxs.length ? s / idxs.length : 0;
      }
      if (task === "binary") {
        let pos = 0;
        for (let i = 0; i < idxs.length; i++) if (y[idxs[i]] === 1) pos++;
        return idxs.length ? pos / idxs.length : 0.5;
      }
      const probs = new Float64Array(nClasses);
      for (let i = 0; i < idxs.length; i++) probs[y[idxs[i]]]++;
      const inv = 1 / Math.max(1, idxs.length);
      for (let c = 0; c < nClasses; c++) probs[c] *= inv;
      return probs;
    }

    function impurity(idxs) {
      const m = idxs.length;
      if (m <= 1) return 0;
      if (isReg) {
        let s = 0;
        for (let i = 0; i < m; i++) s += y[idxs[i]];
        const mean = s / m;
        let sse = 0;
        for (let i = 0; i < m; i++) {
          const diff = y[idxs[i]] - mean;
          sse += diff * diff;
        }
        return sse / m;
      }
      if (task === "binary") {
        let pos = 0;
        for (let i = 0; i < m; i++) if (y[idxs[i]] === 1) pos++;
        const p = pos / m;
        return 1 - p * p - (1 - p) * (1 - p);
      }
      const cnt = new Float64Array(nClasses);
      for (let i = 0; i < m; i++) cnt[y[idxs[i]]]++;
      let sumSq = 0;
      for (let c = 0; c < nClasses; c++) {
        const p = cnt[c] / m;
        sumSq += p * p;
      }
      return 1 - sumSq;
    }

    function splitNode(idxs, depth) {
      const m = idxs.length;
      const baseImp = impurity(idxs);
      if (depth >= maxDepth || m < minLeaf * 2 || baseImp <= 1e-10) {
        return { leaf: true, val: nodeValue(idxs), n: m };
      }

      // Feature subset
      let featIdxs;
      if (maxFeatures < d) {
        featIdxs = Array.from({ length: d }, (_, i) => i);
        for (let i = 0; i < maxFeatures; i++) {
          const j = i + Math.floor(rng() * (d - i));
          const tmp = featIdxs[i]; featIdxs[i] = featIdxs[j]; featIdxs[j] = tmp;
        }
        featIdxs = featIdxs.slice(0, maxFeatures);
      } else {
        featIdxs = Array.from({ length: d }, (_, i) => i);
      }

      let bestGain = 1e-9;
      let bestFeat = -1;
      let bestThresh = 0;
      let bestLeft = null;
      let bestRight = null;

      for (let fi = 0; fi < featIdxs.length; fi++) {
        const f = featIdxs[fi];
        const vals = new Array(m);
        for (let i = 0; i < m; i++) vals[i] = X[idxs[i]][f];
        vals.sort((a, b) => a - b);
        if (vals[0] === vals[m - 1]) continue;

        // Candidate thresholds (up to 16 evenly spaced quantiles)
        const nCands = Math.min(16, m - 1);
        const step = (m - 1) / nCands;
        let prevT = NaN;
        for (let ci = 0; ci < nCands; ci++) {
          const pos = Math.floor((ci + 0.5) * step);
          const t = 0.5 * (vals[pos] + vals[Math.min(m - 1, pos + 1)]);
          if (t === prevT) continue;
          prevT = t;

          const left = [], right = [];
          for (let i = 0; i < m; i++) {
            const idx = idxs[i];
            if (X[idx][f] <= t) left.push(idx); else right.push(idx);
          }
          if (left.length < minLeaf || right.length < minLeaf) continue;
          const gain = baseImp - (left.length / m) * impurity(left) - (right.length / m) * impurity(right);
          if (gain > bestGain) {
            bestGain = gain;
            bestFeat = f;
            bestThresh = t;
            bestLeft = left;
            bestRight = right;
          }
        }
      }

      if (bestFeat === -1) {
        return { leaf: true, val: nodeValue(idxs), n: m };
      }
      return {
        leaf: false,
        feat: bestFeat,
        thresh: bestThresh,
        n: m,
        left: splitNode(bestLeft, depth + 1),
        right: splitNode(bestRight, depth + 1)
      };
    }

    const root = splitNode(indices, 0);

    function predictOneRaw(x) {
      let node = root;
      while (!node.leaf) {
        node = x[node.feat] <= node.thresh ? node.left : node.right;
      }
      return node.val;
    }

    return {
      type: "cart",
      root,
      predictOneRaw,
      predict(Xtest) {
        if (isReg) {
          const preds = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) preds[i] = predictOneRaw(Xtest[i]);
          return { preds };
        }
        if (task === "binary") {
          const probs = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) probs[i] = predictOneRaw(Xtest[i]);
          return { probs };
        }
        const out = new Array(Xtest.length);
        for (let i = 0; i < Xtest.length; i++) out[i] = predictOneRaw(Xtest[i]);
        return { probsMatrix: out };
      }
    };
  }

  function extractTreeRules(tree, prep, task, classes, maxRules) {
    const rules = [];
    function unscale(featIdx, zThresh) {
      for (let i = 0; i < prep.specs.length; i++) {
        const sp = prep.specs[i];
        if (sp.kind === "numeric" && sp.dimIndex === featIdx) {
          return { label: sp.col, val: sp.mean + zThresh * sp.std, isNum: true };
        }
      }
      return { label: prep.featureNames[featIdx] || `X${featIdx}`, val: zThresh, isNum: false };
    }
    function walk(node, conds) {
      if (node.leaf) {
        let outcome = "";
        let score = 0;
        if (task === "binary") {
          score = node.val;
          outcome = `${classes[1]}: ${(node.val * 100).toFixed(1)}% (n=${node.n})`;
        } else if (task === "multiclass") {
          let bc = 0;
          for (let c = 1; c < node.val.length; c++) if (node.val[c] > node.val[bc]) bc = c;
          score = node.val[bc];
          outcome = `${classes[bc]}: ${(score * 100).toFixed(1)}% (n=${node.n})`;
        } else {
          score = node.n;
          outcome = `ŷ = ${node.val.toFixed(2)} (n=${node.n})`;
        }
        rules.push({ conditions: conds.slice(), outcome, n: node.n, score });
        return;
      }
      const info = unscale(node.feat, node.thresh);
      const leftCond = info.isNum ? `${info.label} ≤ ${info.val.toFixed(2)}` : `${info.label} = No`;
      const rightCond = info.isNum ? `${info.label} > ${info.val.toFixed(2)}` : `${info.label} = ${{ en: "Yes", pt: "Sim", fr: "Oui" }[((typeof document !== "undefined" && document.documentElement.lang) || "es").slice(0, 2)] || "Sí"}`;
      walk(node.left, conds.concat([leftCond]));
      walk(node.right, conds.concat([rightCond]));
    }
    walk(tree.root, []);
    rules.sort((a, b) => b.n - a.n);
    return rules.slice(0, maxRules || 6);
  }

  // 5D. Random Forest
  function* trainRandomForest(X, y, task, nClasses, opts, rng) {
    const n = X.length;
    const d = X[0] ? X[0].length : 0;
    const nTrees = (opts && opts.nTrees) || 28;
    const maxDepth = (opts && opts.maxDepth) || 6;
    const minLeaf = Math.max(2, Math.floor(n * 0.015));
    const maxFeatures = Math.max(1, Math.round(Math.sqrt(d)));
    const trees = [];

    for (let t = 0; t < nTrees; t++) {
      const boot = new Array(n);
      for (let i = 0; i < n; i++) boot[i] = Math.floor(rng() * n);
      trees.push(buildCartTree(X, y, boot, task, nClasses, { maxDepth, minLeaf, maxFeatures }, rng));
      yield;
    }

    return {
      type: "random_forest",
      nTrees,
      trees,
      predict(Xtest) {
        const m = Xtest.length;
        if (task === "regression") {
          const preds = new Float64Array(m);
          for (let i = 0; i < m; i++) {
            let s = 0;
            for (let t = 0; t < nTrees; t++) s += trees[t].predictOneRaw(Xtest[i]);
            preds[i] = s / nTrees;
          }
          return { preds };
        }
        if (task === "binary") {
          const probs = new Float64Array(m);
          for (let i = 0; i < m; i++) {
            let s = 0;
            for (let t = 0; t < nTrees; t++) s += trees[t].predictOneRaw(Xtest[i]);
            probs[i] = s / nTrees;
          }
          return { probs };
        }
        const out = new Array(m);
        for (let i = 0; i < m; i++) {
          const avg = new Float64Array(nClasses);
          for (let t = 0; t < nTrees; t++) {
            const tp = trees[t].predictOneRaw(Xtest[i]);
            for (let c = 0; c < nClasses; c++) avg[c] += tp[c];
          }
          for (let c = 0; c < nClasses; c++) avg[c] /= nTrees;
          out[i] = avg;
        }
        return { probsMatrix: out };
      }
    };
  }

  // 5E. Gradient Boosted Trees (GBDT — XGBoost/LightGBM style)
  function* trainGradientBoosting(X, y, task, nClasses, opts, rng) {
    const n = X.length;
    const nEstimators = (opts && opts.nEstimators) || 32;
    const lr = (opts && opts.lr) || 0.12;
    const maxDepth = (opts && opts.maxDepth) || 3;
    const minLeaf = Math.max(3, Math.floor(n * 0.02));
    const allIdx = Array.from({ length: n }, (_, i) => i);

    if (task === "regression") {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += y[i];
      const base = sum / Math.max(1, n);
      const F = new Float64Array(n).fill(base);
      const resid = new Float64Array(n);
      const trees = [];
      for (let m = 0; m < nEstimators; m++) {
        for (let i = 0; i < n; i++) resid[i] = y[i] - F[i];
        const tree = buildCartTree(X, resid, allIdx, "regression", 1, { maxDepth, minLeaf }, rng);
        trees.push(tree);
        for (let i = 0; i < n; i++) F[i] += lr * tree.predictOneRaw(X[i]);
        yield;
      }
      return {
        type: "gbdt",
        base,
        lr,
        trees,
        predict(Xtest) {
          const preds = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) {
            let s = base;
            for (let t = 0; t < trees.length; t++) s += lr * trees[t].predictOneRaw(Xtest[i]);
            preds[i] = s;
          }
          return { preds };
        }
      };
    }

    if (task === "binary") {
      let pos = 0;
      for (let i = 0; i < n; i++) if (y[i] === 1) pos++;
      const p0 = clamp(pos / Math.max(1, n), 1e-4, 1 - 1e-4);
      const base = Math.log(p0 / (1 - p0));
      const F = new Float64Array(n).fill(base);
      const grad = new Float64Array(n);
      const trees = [];
      for (let m = 0; m < nEstimators; m++) {
        for (let i = 0; i < n; i++) {
          const pi = sigmoid(F[i]);
          // Newton-scaled pseudo-residual clipped for stability
          grad[i] = clamp((y[i] - pi) / Math.max(0.08, pi * (1 - pi)), -4, 4);
        }
        const tree = buildCartTree(X, grad, allIdx, "regression", 1, { maxDepth, minLeaf }, rng);
        trees.push(tree);
        for (let i = 0; i < n; i++) F[i] += lr * tree.predictOneRaw(X[i]);
        yield;
      }
      return {
        type: "gbdt",
        base,
        lr,
        trees,
        predict(Xtest) {
          const probs = new Float64Array(Xtest.length);
          for (let i = 0; i < Xtest.length; i++) {
            let s = base;
            for (let t = 0; t < trees.length; t++) s += lr * trees[t].predictOneRaw(Xtest[i]);
            probs[i] = sigmoid(s);
          }
          return { probs };
        }
      };
    }

    // Multiclass One-vs-Rest GBDT
    const K = nClasses;
    const perClass = [];
    const nEstMC = Math.min(20, nEstimators);
    for (let c = 0; c < K; c++) {
      const yBin = new Float64Array(n);
      for (let i = 0; i < n; i++) yBin[i] = y[i] === c ? 1 : 0;
      perClass.push(yield* trainGradientBoosting(X, yBin, "binary", 2, { nEstimators: nEstMC, lr: 0.14, maxDepth: 2 }, rng));
    }
    return {
      type: "gbdt",
      perClass,
      predict(Xtest) {
        const m = Xtest.length;
        const raw = perClass.map(mdl => mdl.predict(Xtest).probs);
        const out = new Array(m);
        for (let i = 0; i < m; i++) {
          const p = new Float64Array(K);
          let s = 0;
          for (let c = 0; c < K; c++) { p[c] = raw[c][i]; s += p[c]; }
          const inv = s > 0 ? 1 / s : 1 / K;
          for (let c = 0; c < K; c++) p[c] *= inv;
          out[i] = p;
        }
        return { probsMatrix: out };
      }
    };
  }

  // 5F. Distance-Weighted K-Nearest Neighbors
  function trainKNN(X, y, task, nClasses) {
    const n = X.length;
    const d = X[0] ? X[0].length : 0;
    let k = Math.max(3, Math.min(15, Math.round(Math.sqrt(n))));
    if (k % 2 === 0) k++;
    if (k > n) k = Math.max(1, n);

    function predict(Xtest) {
      const m = Xtest.length;
      const dists = new Array(n);
      if (task === "regression") {
        const preds = new Float64Array(m);
        for (let i = 0; i < m; i++) {
          const xi = Xtest[i];
          for (let j = 0; j < n; j++) {
            let s = 0;
            const xj = X[j];
            for (let f = 0; f < d; f++) { const diff = xi[f] - xj[f]; s += diff * diff; }
            dists[j] = { dist: Math.sqrt(s), y: y[j] };
          }
          dists.sort((a, b) => a.dist - b.dist);
          let num = 0, den = 0;
          for (let t = 0; t < k; t++) {
            const w = 1 / (dists[t].dist + 1e-4);
            num += w * dists[t].y;
            den += w;
          }
          preds[i] = den > 0 ? num / den : 0;
        }
        return { preds };
      }
      if (task === "binary") {
        const probs = new Float64Array(m);
        for (let i = 0; i < m; i++) {
          const xi = Xtest[i];
          for (let j = 0; j < n; j++) {
            let s = 0;
            const xj = X[j];
            for (let f = 0; f < d; f++) { const diff = xi[f] - xj[f]; s += diff * diff; }
            dists[j] = { dist: Math.sqrt(s), y: y[j] };
          }
          dists.sort((a, b) => a.dist - b.dist);
          let pos = 0, den = 0;
          for (let t = 0; t < k; t++) {
            const w = 1 / (dists[t].dist + 1e-4);
            if (dists[t].y === 1) pos += w;
            den += w;
          }
          probs[i] = den > 0 ? pos / den : 0.5;
        }
        return { probs };
      }
      const out = new Array(m);
      for (let i = 0; i < m; i++) {
        const xi = Xtest[i];
        for (let j = 0; j < n; j++) {
          let s = 0;
          const xj = X[j];
          for (let f = 0; f < d; f++) { const diff = xi[f] - xj[f]; s += diff * diff; }
          dists[j] = { dist: Math.sqrt(s), y: y[j] };
        }
        dists.sort((a, b) => a.dist - b.dist);
        const p = new Float64Array(nClasses);
        let den = 0;
        for (let t = 0; t < k; t++) {
          const w = 1 / (dists[t].dist + 1e-4);
          p[dists[t].y] += w;
          den += w;
        }
        for (let c = 0; c < nClasses; c++) p[c] /= Math.max(1e-9, den);
        out[i] = p;
      }
      return { probsMatrix: out };
    }

    return { type: "knn", k, predict };
  }

  // --------------------------------------------------------------------------
  // 6. Level 2: Custom Deep Neural Network Engine (MLP + Anomaly Autoencoder)
  //    Exact Analytical Backpropagation + Adam + Cosine LR + Dropout + Early Stop
  // --------------------------------------------------------------------------
  function actForward(x, name) {
    if (name === "relu") return x > 0 ? x : 0;
    if (name === "leaky_relu") return x > 0 ? x : 0.05 * x;
    if (name === "tanh") return Math.tanh(x);
    if (name === "sigmoid") return sigmoid(x);
    if (name === "gelu") {
      // Exact tanh approximation of GELU
      const c = 0.7978845608028654 * (x + 0.044715 * x * x * x);
      return 0.5 * x * (1 + Math.tanh(clamp(c, -20, 20)));
    }
    return x > 0 ? x : 0;
  }

  function actDerivative(preAct, postAct, name) {
    if (name === "relu") return preAct > 0 ? 1 : 0;
    if (name === "leaky_relu") return preAct > 0 ? 1 : 0.05;
    if (name === "tanh") {
      const t = Math.tanh(preAct);
      return 1 - t * t;
    }
    if (name === "sigmoid") {
      const s = sigmoid(preAct);
      return s * (1 - s);
    }
    if (name === "gelu") {
      const x = preAct;
      const k = 0.7978845608028654;
      const inner = clamp(k * (x + 0.044715 * x * x * x), -20, 20);
      const t = Math.tanh(inner);
      const sech2 = 1 - t * t;
      return 0.5 * (1 + t) + 0.5 * x * sech2 * k * (1 + 3 * 0.044715 * x * x);
    }
    return preAct > 0 ? 1 : 0;
  }

  function* trainDeepNeuralNetwork(Xtrain, yTrain, Xval, yVal, task, nClasses, cfg, rng) {
    const n = Xtrain.length;
    const dIn = Xtrain[0] ? Xtrain[0].length : 0;
    const isAutoencoder = task === "autoencoder";
    const dOut = isAutoencoder ? dIn : (task === "multiclass" ? nClasses : 1);

    // Target scaling for regression stability
    let yMean = 0, yStd = 1;
    if (task === "regression") {
      for (let i = 0; i < n; i++) yMean += yTrain[i];
      yMean /= Math.max(1, n);
      let sq = 0;
      for (let i = 0; i < n; i++) { const df = yTrain[i] - yMean; sq += df * df; }
      yStd = Math.sqrt(sq / Math.max(1, n));
      if (yStd < 1e-9) yStd = 1;
    }

    const rawHidden = Array.isArray(cfg.hiddenLayers) && cfg.hiddenLayers.length ? cfg.hiddenLayers : [32, 16];
    const hiddenLayers = rawHidden.slice(0, 5).map(u => clamp(Math.round(u) || 16, 2, 128));
    const activation = cfg.activation || "relu";
    const dropout = clamp(cfg.dropout !== undefined ? Number(cfg.dropout) : 0.15, 0, 0.55);
    const l2 = clamp(cfg.l2 !== undefined ? Number(cfg.l2) : 0.001, 0, 0.2);
    const baseLr = clamp(cfg.lr !== undefined ? Number(cfg.lr) : 0.01, 0.0002, 0.1);
    const epochs = clamp(Math.round(cfg.epochs || 80), 10, 220);
    const batchSize = clamp(Math.round(cfg.batchSize || Math.min(32, Math.max(8, Math.floor(n / 6)))), 4, 128);
    const patience = clamp(Math.round(cfg.patience || 18), 5, 60);

    const dims = [dIn].concat(hiddenLayers).concat([dOut]);
    const L = dims.length - 1;

    // Initialize weights (He for ReLU/GELU/LeakyReLU, Xavier for Tanh/Sigmoid)
    const layers = [];
    const useHe = (activation === "relu" || activation === "leaky_relu" || activation === "gelu");
    for (let l = 0; l < L; l++) {
      const fanIn = dims[l], fanOut = dims[l + 1];
      const scale = (l < L - 1 && useHe)
        ? Math.sqrt(2 / Math.max(1, fanIn))
        : Math.sqrt(2 / Math.max(1, fanIn + fanOut));
      const W = new Float64Array(fanOut * fanIn);
      for (let i = 0; i < W.length; i++) W[i] = randNormal(rng) * scale;
      layers.push({
        fanIn,
        fanOut,
        W,
        b: new Float64Array(fanOut),
        mW: new Float64Array(fanOut * fanIn),
        vW: new Float64Array(fanOut * fanIn),
        mB: new Float64Array(fanOut),
        vB: new Float64Array(fanOut)
      });
    }

    function forwardSingle(x, isTrain) {
      const pre = new Array(L);
      const act = new Array(L + 1);
      const masks = new Array(L);
      act[0] = x;
      for (let l = 0; l < L; l++) {
        const lay = layers[l];
        const prev = act[l];
        const z = new Float64Array(lay.fanOut);
        for (let o = 0; o < lay.fanOut; o++) {
          let s = lay.b[o];
          const rowOff = o * lay.fanIn;
          for (let i = 0; i < lay.fanIn; i++) s += lay.W[rowOff + i] * prev[i];
          z[o] = s;
        }
        pre[l] = z;
        if (l < L - 1) {
          const a = new Float64Array(lay.fanOut);
          const mask = isTrain && dropout > 0 ? new Float64Array(lay.fanOut) : null;
          const keep = 1 - dropout;
          const invKeep = keep > 0 ? 1 / keep : 1;
          for (let o = 0; o < lay.fanOut; o++) {
            let v = actForward(z[o], activation);
            if (mask) {
              const m = rng() < keep ? invKeep : 0;
              mask[o] = m;
              v *= m;
            }
            a[o] = v;
          }
          act[l + 1] = a;
          masks[l] = mask;
        } else {
          // Output head
          if (task === "binary") {
            act[l + 1] = new Float64Array([sigmoid(z[0])]);
          } else if (task === "multiclass") {
            act[l + 1] = softmax(z);
          } else {
            act[l + 1] = z;
          }
        }
      }
      return { pre, act, masks };
    }

    function computeLoss(Xset, ySet) {
      if (!Xset || !Xset.length) return 0;
      let total = 0;
      for (let i = 0; i < Xset.length; i++) {
        const out = forwardSingle(Xset[i], false).act[L];
        if (task === "binary") {
          const p = clamp(out[0], 1e-7, 1 - 1e-7);
          const y = ySet[i];
          total += -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
        } else if (task === "multiclass") {
          const p = clamp(out[ySet[i]], 1e-7, 1);
          total += -Math.log(p);
        } else if (task === "autoencoder") {
          const xi = Xset[i];
          let mse = 0;
          for (let j = 0; j < dIn; j++) { const df = out[j] - xi[j]; mse += df * df; }
          total += mse / Math.max(1, dIn);
        } else {
          const yNorm = (ySet[i] - yMean) / yStd;
          const df = out[0] - yNorm;
          total += 0.5 * df * df;
        }
      }
      return total / Xset.length;
    }

    function cloneWeights() {
      return layers.map(l => ({ W: new Float64Array(l.W), b: new Float64Array(l.b) }));
    }
    function restoreWeights(snap) {
      for (let l = 0; l < L; l++) {
        layers[l].W.set(snap[l].W);
        layers[l].b.set(snap[l].b);
      }
    }

    const idxs = Array.from({ length: n }, (_, i) => i);
    const history = [];
    let bestValLoss = Infinity;
    let bestEpoch = 0;
    let bestSnap = cloneWeights();
    let staleEpochs = 0;
    let adamStep = 0;
    const beta1 = 0.9, beta2 = 0.999, eps = 1e-8;

    for (let ep = 1; ep <= epochs; ep++) {
      shuffleInPlace(idxs, rng);
      // Cosine annealing LR
      const lrNow = baseLr * (0.1 + 0.9 * 0.5 * (1 + Math.cos(Math.PI * (ep - 1) / epochs)));

      for (let start = 0; start < n; start += batchSize) {
        const end = Math.min(n, start + batchSize);
        const bs = end - start;
        const gW = layers.map(l => new Float64Array(l.W.length));
        const gB = layers.map(l => new Float64Array(l.b.length));

        for (let bi = start; bi < end; bi++) {
          const idx = idxs[bi];
          const x = Xtrain[idx];
          const { pre, act, masks } = forwardSingle(x, true);

          // Output delta dL/dz_L
          let delta = new Float64Array(dOut);
          const out = act[L];
          if (task === "binary") {
            delta[0] = out[0] - yTrain[idx];
          } else if (task === "multiclass") {
            for (let c = 0; c < dOut; c++) delta[c] = out[c] - (yTrain[idx] === c ? 1 : 0);
          } else if (task === "autoencoder") {
            const invD = 2 / Math.max(1, dIn);
            for (let j = 0; j < dIn; j++) delta[j] = (out[j] - x[j]) * invD;
          } else {
            const yNorm = (yTrain[idx] - yMean) / yStd;
            delta[0] = out[0] - yNorm;
          }

          for (let l = L - 1; l >= 0; l--) {
            const lay = layers[l];
            const prevA = act[l];
            const gWl = gW[l], gBl = gB[l];
            for (let o = 0; o < lay.fanOut; o++) {
              const dO = clamp(delta[o], -5, 5);
              gBl[o] += dO;
              const rowOff = o * lay.fanIn;
              for (let i = 0; i < lay.fanIn; i++) {
                gWl[rowOff + i] += dO * prevA[i];
              }
            }
            if (l > 0) {
              const nextDelta = new Float64Array(lay.fanIn);
              for (let i = 0; i < lay.fanIn; i++) {
                let s = 0;
                for (let o = 0; o < lay.fanOut; o++) s += lay.W[o * lay.fanIn + i] * delta[o];
                const dAct = actDerivative(pre[l - 1][i], act[l][i], activation);
                const maskVal = masks[l - 1] ? masks[l - 1][i] : 1;
                nextDelta[i] = clamp(s * dAct * maskVal, -5, 5);
              }
              delta = nextDelta;
            }
          }
        }

        // Adam step
        adamStep++;
        const bc1 = 1 - Math.pow(beta1, adamStep);
        const bc2 = 1 - Math.pow(beta2, adamStep);
        const invBs = 1 / bs;
        for (let l = 0; l < L; l++) {
          const lay = layers[l];
          const gWl = gW[l], gBl = gB[l];
          for (let i = 0; i < lay.b.length; i++) {
            const g = clamp(gBl[i] * invBs, -5, 5);
            lay.mB[i] = beta1 * lay.mB[i] + (1 - beta1) * g;
            lay.vB[i] = beta2 * lay.vB[i] + (1 - beta2) * g * g;
            lay.b[i] -= lrNow * (lay.mB[i] / bc1) / (Math.sqrt(lay.vB[i] / bc2) + eps);
          }
          for (let i = 0; i < lay.W.length; i++) {
            const g = clamp(gWl[i] * invBs + l2 * lay.W[i], -5, 5);
            lay.mW[i] = beta1 * lay.mW[i] + (1 - beta1) * g;
            lay.vW[i] = beta2 * lay.vW[i] + (1 - beta2) * g * g;
            lay.W[i] -= lrNow * (lay.mW[i] / bc1) / (Math.sqrt(lay.vW[i] / bc2) + eps);
          }
        }
      }

      yield;
      const trLoss = computeLoss(Xtrain, yTrain);
      const vaLoss = (Xval && Xval.length) ? computeLoss(Xval, yVal) : trLoss;
      history.push({ epoch: ep, trainLoss: trLoss, valLoss: vaLoss });

      if (vaLoss + 1e-5 < bestValLoss) {
        bestValLoss = vaLoss;
        bestEpoch = ep;
        bestSnap = cloneWeights();
        staleEpochs = 0;
      } else {
        staleEpochs++;
        if (staleEpochs >= patience && ep >= 20) break;
      }
    }

    restoreWeights(bestSnap);

    // Count total trainable parameters
    let totalParams = 0;
    for (let l = 0; l < L; l++) totalParams += layers[l].W.length + layers[l].b.length;

    function predict(Xtest) {
      const m = Xtest.length;
      if (task === "binary") {
        const probs = new Float64Array(m);
        for (let i = 0; i < m; i++) probs[i] = forwardSingle(Xtest[i], false).act[L][0];
        return { probs };
      }
      if (task === "multiclass") {
        const out = new Array(m);
        for (let i = 0; i < m; i++) out[i] = forwardSingle(Xtest[i], false).act[L];
        return { probsMatrix: out };
      }
      if (task === "autoencoder") {
        const errors = new Float64Array(m);
        const bottleneckIdx = Math.ceil(L / 2);
        const latent = new Array(m);
        for (let i = 0; i < m; i++) {
          const fw = forwardSingle(Xtest[i], false);
          const out = fw.act[L];
          let mse = 0;
          for (let j = 0; j < dIn; j++) { const df = out[j] - Xtest[i][j]; mse += df * df; }
          errors[i] = mse / Math.max(1, dIn);
          latent[i] = Array.from(fw.act[bottleneckIdx]);
        }
        return { reconstructionErrors: errors, latent };
      }
      const preds = new Float64Array(m);
      for (let i = 0; i < m; i++) {
        preds[i] = forwardSingle(Xtest[i], false).act[L][0] * yStd + yMean;
      }
      return { preds };
    }

    return {
      type: isAutoencoder ? "deep_autoencoder" : "deep_mlp",
      dims,
      hiddenLayers,
      activation,
      dropout,
      l2,
      baseLr,
      totalParams,
      epochsTrained: history.length,
      bestEpoch,
      bestValLoss,
      history,
      yMean,
      yStd,
      layers: layers.map(l => ({
        fanIn: l.fanIn,
        fanOut: l.fanOut,
        W: Array.from(l.W),
        b: Array.from(l.b)
      })),
      predict
    };
  }

  // --------------------------------------------------------------------------
  // 7. Unsupervised Engine: PCA (2D) + K-Means++ (Silhouette) + Fast Text SVD
  // --------------------------------------------------------------------------
  function computePCA2D(X) {
    const n = X.length;
    const d = X[0] ? X[0].length : 0;
    if (n < 3 || d < 2) {
      return { points: X.map(r => [r[0] || 0, r[1] || 0]), varExplained: [1, 0], loadings: [] };
    }
    // Center columns
    const mean = new Float64Array(d);
    for (let i = 0; i < n; i++) for (let j = 0; j < d; j++) mean[j] += X[i][j];
    for (let j = 0; j < d; j++) mean[j] /= n;

    // Covariance matrix C = (1/(n-1)) X_c^T X_c
    const C = new Float64Array(d * d);
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < d; a++) {
        const xa = X[i][a] - mean[a];
        for (let b = a; b < d; b++) {
          const v = xa * (X[i][b] - mean[b]);
          C[a * d + b] += v;
          if (b !== a) C[b * d + a] += v;
        }
      }
    }
    const inv = 1 / Math.max(1, n - 1);
    let totalVar = 0;
    for (let i = 0; i < d * d; i++) C[i] *= inv;
    for (let j = 0; j < d; j++) totalVar += Math.max(0, C[j * d + j]);
    if (totalVar <= 1e-12) totalVar = 1;

    function topEigen(mat) {
      const v = new Float64Array(d);
      for (let j = 0; j < d; j++) v[j] = (j % 2 === 0 ? 1 : -0.7) / Math.sqrt(d);
      let eigVal = 0;
      for (let it = 0; it < 45; it++) {
        const w = new Float64Array(d);
        for (let a = 0; a < d; a++) {
          let s = 0;
          const off = a * d;
          for (let b = 0; b < d; b++) s += mat[off + b] * v[b];
          w[a] = s;
        }
        let norm = 0;
        for (let j = 0; j < d; j++) norm += w[j] * w[j];
        norm = Math.sqrt(norm);
        if (!Number.isFinite(norm) || norm <= 1e-15 * Math.max(1, totalVar)) break;
        eigVal = norm;
        for (let j = 0; j < d; j++) v[j] = w[j] / norm;
      }
      return { vec: v, val: eigVal };
    }

    const e1 = topEigen(C);
    const C2 = new Float64Array(C);
    for (let a = 0; a < d; a++) {
      for (let b = 0; b < d; b++) C2[a * d + b] -= e1.val * e1.vec[a] * e1.vec[b];
    }
    const e2 = topEigen(C2);

    const points = new Array(n);
    for (let i = 0; i < n; i++) {
      let p1 = 0, p2 = 0;
      for (let j = 0; j < d; j++) {
        const xc = X[i][j] - mean[j];
        p1 += xc * e1.vec[j];
        p2 += xc * e2.vec[j];
      }
      points[i] = [p1, p2];
    }
    return {
      points,
      varExplained: [clamp(e1.val / totalVar, 0, 1), clamp(e2.val / totalVar, 0, 1)],
      loadings: [Array.from(e1.vec), Array.from(e2.vec)]
    };
  }

  function runKMeansPlusPlus(X, k, rng) {
    rng = typeof rng === "function" ? rng : Math.random;
    const n = X.length;
    const d = X[0] ? X[0].length : 0;
    if (!n || !d) return { labels: new Int32Array(0), centroids: [], k: 0, inertia: 0 };
    k = clamp(k, 2, Math.min(8, Math.max(2, Math.floor(n / 3))));

    function sqDist(a, b) {
      let s = 0;
      for (let j = 0; j < d; j++) { const df = a[j] - b[j]; s += df * df; }
      return s;
    }

    // K-Means++ seeding
    const centroids = [new Float64Array(X[Math.floor(rng() * n)])];
    const minD2 = new Float64Array(n).fill(Infinity);
    for (let c = 1; c < k; c++) {
      let sumD2 = 0;
      for (let i = 0; i < n; i++) {
        const d2 = sqDist(X[i], centroids[c - 1]);
        if (d2 < minD2[i]) minD2[i] = d2;
        sumD2 += minD2[i];
      }
      let r = rng() * sumD2;
      let chosen = Math.floor(rng() * n);
      for (let i = 0; i < n; i++) {
        r -= minD2[i];
        if (r <= 0) { chosen = i; break; }
      }
      centroids.push(new Float64Array(X[chosen]));
    }

    const labels = new Int32Array(n);
    for (let iter = 0; iter < 35; iter++) {
      let changed = 0;
      for (let i = 0; i < n; i++) {
        let bestC = 0, bestD = Infinity;
        for (let c = 0; c < k; c++) {
          const dd = sqDist(X[i], centroids[c]);
          if (dd < bestD) { bestD = dd; bestC = c; }
        }
        if (labels[i] !== bestC) { labels[i] = bestC; changed++; }
      }
      if (changed === 0 && iter > 0) break;
      const sums = Array.from({ length: k }, () => new Float64Array(d));
      const cnts = new Int32Array(k);
      for (let i = 0; i < n; i++) {
        const c = labels[i];
        cnts[c]++;
        for (let j = 0; j < d; j++) sums[c][j] += X[i][j];
      }
      for (let c = 0; c < k; c++) {
        if (cnts[c] > 0) {
          for (let j = 0; j < d; j++) centroids[c][j] = sums[c][j] / cnts[c];
        }
      }
    }

    // Silhouette score (subsampled to max 300 points for speed)
    const sampleIdx = n <= 300 ? Array.from({ length: n }, (_, i) => i) : Array.from({ length: 300 }, (_, i) => Math.floor(i * n / 300));
    let silSum = 0;
    for (let si = 0; si < sampleIdx.length; si++) {
      const i = sampleIdx[si];
      const ci = labels[i];
      const clusterSum = new Float64Array(k);
      const clusterCnt = new Int32Array(k);
      for (let sj = 0; sj < sampleIdx.length; sj++) {
        if (si === sj) continue;
        const j = sampleIdx[sj];
        const dist = Math.sqrt(sqDist(X[i], X[j]));
        clusterSum[labels[j]] += dist;
        clusterCnt[labels[j]]++;
      }
      const a = clusterCnt[ci] > 0 ? clusterSum[ci] / clusterCnt[ci] : 0;
      let b = Infinity;
      for (let c = 0; c < k; c++) {
        if (c === ci || clusterCnt[c] === 0) continue;
        const avg = clusterSum[c] / clusterCnt[c];
        if (avg < b) b = avg;
      }
      if (!Number.isFinite(b)) b = 0;
      const denom = Math.max(a, b);
      silSum += denom > 1e-12 ? (b - a) / denom : 0;
    }
    const silhouette = silSum / Math.max(1, sampleIdx.length);
    const counts = new Array(k).fill(0);
    for (let i = 0; i < n; i++) counts[labels[i]]++;

    return { k, labels: Array.from(labels), counts, silhouette, centroids: centroids.map(c => Array.from(c)) };
  }

  // Instant Zero-Download Text Embedding + Multilingual Lexicon Sentiment (Level 3 Fallback)
  const POS_LEX = new Set(["bueno", "buena", "excelente", "genial", "bien", "feliz", "apoyo", "respeto", "satisfecho", "satisfecha", "claro", "clara", "rapido", "rápido", "útil", "util", "good", "great", "excellent", "happy", "support", "clear", "helpful", "bom", "boa", "ótimo", "otimo", "apoio", "bon", "très", "bienveillant", "gut", "sehr", "super", "positiv", "positive", "positivo"]);
  const NEG_LEX = new Set(["malo", "mala", "pesimo", "pésimo", "horrible", "estres", "estrés", "agotado", "agotamiento", "presion", "presión", "burnout", "difícil", "dificil", "lento", "error", "problema", "confuso", "confusa", "falta", "nunca", "peor", "terrible", "bad", "poor", "stress", "exhausted", "hard", "slow", "confusing", "worst", "ruim", "péssimo", "estresse", "difícil", "mauvais", "stressant", "problème", "schlecht", "schwer", "stressig"]);

  function runInstantTextNLP(texts, kClusters, seed) {
    const rng = mulberry32(seed || 42);
    const clean = texts.map(t => String(t || "").trim());
    const tokenized = clean.map(s =>
      s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length >= 3)
    );
    const df = new Map();
    tokenized.forEach(toks => {
      const seen = new Set(toks);
      seen.forEach(w => df.set(w, (df.get(w) || 0) + 1));
    });
    const vocab = Array.from(df.entries())
      .filter(([, c]) => c >= 2 && c <= clean.length * 0.85)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 64)
      .map(e => e[0]);

    const V = Math.max(2, vocab.length);
    const idxMap = new Map(vocab.map((w, i) => [w, i]));
    const X = tokenized.map(toks => {
      const vec = new Float64Array(V);
      let norm = 0;
      toks.forEach(w => {
        const idx = idxMap.get(w);
        if (idx !== undefined) {
          const idf = Math.log((clean.length + 1) / ((df.get(w) || 1) + 1)) + 1;
          vec[idx] += idf;
        }
      });
      for (let j = 0; j < V; j++) norm += vec[j] * vec[j];
      norm = Math.sqrt(norm) || 1;
      for (let j = 0; j < V; j++) vec[j] /= norm;
      return vec;
    });

    const pca = computePCA2D(X);
    const km = runKMeansPlusPlus(X, kClusters || 3, rng);
    const sentiments = tokenized.map(toks => {
      let pos = 0, neg = 0;
      toks.forEach(w => {
        if (POS_LEX.has(w)) pos++;
        if (NEG_LEX.has(w)) neg++;
      });
      if (pos > neg) return { label: "Positive", score: clamp(0.6 + 0.1 * (pos - neg), 0.55, 0.96) };
      if (neg > pos) return { label: "Negative", score: clamp(0.6 + 0.1 * (neg - pos), 0.55, 0.96) };
      return { label: "Neutral", score: 0.62 };
    });

    // Top terms per semantic cluster
    const clusterTerms = Array.from({ length: km.k }, (_, c) => {
      const tf = new Map();
      for (let i = 0; i < clean.length; i++) {
        if (km.labels[i] !== c) continue;
        tokenized[i].forEach(w => { if (idxMap.has(w)) tf.set(w, (tf.get(w) || 0) + 1); });
      }
      return Array.from(tf.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e[0]);
    });

    const sentCounts = { Positive: 0, Neutral: 0, Negative: 0 };
    sentiments.forEach(s => { sentCounts[s.label]++; });

    return {
      engine: "instant-tfidf-svd-mit",
      nDocs: clean.length,
      vocabSize: vocab.length,
      pca,
      kmeans: km,
      clusterTerms,
      sentiments,
      sentCounts,
      samples: clean.slice(0, 12).map((txt, i) => ({
        text: txt.slice(0, 160),
        cluster: km.labels[i] + 1,
        sentiment: sentiments[i].label,
        confidence: sentiments[i].score
      }))
    };
  }

  // --------------------------------------------------------------------------
  // 8. Explainability (XAI): Permutation Feature Importance + What-If Explainer
  // --------------------------------------------------------------------------
  function* computePermutationImportance(model, Xval, yVal, prep, task, classes, rng) {
    if (!Xval.length || !prep.predictorCols.length) return [];
    const baseEval = evaluatePredictions(task, yVal, model.predict(Xval), classes);
    const baseScore = baseEval.primaryMetric;

    // Group feature indices by original column name
    const colToDims = new Map();
    for (let j = 0; j < prep.featureToCol.length; j++) {
      const col = prep.featureToCol[j];
      if (!colToDims.has(col)) colToDims.set(col, []);
      colToDims.get(col).push(j);
    }

    const repeats = Xval.length <= 250 ? 4 : 2;
    const importances = [];
    const n = Xval.length;

    for (const [colName, dims] of colToDims) {
      yield;
      let dropSum = 0;
      for (let rep = 0; rep < repeats; rep++) {
        const perm = Array.from({ length: n }, (_, i) => i);
        shuffleInPlace(perm, rng);
        const Xperm = new Array(n);
        for (let i = 0; i < n; i++) {
          const copy = new Float64Array(Xval[i]);
          const src = Xval[perm[i]];
          for (let di = 0; di < dims.length; di++) copy[dims[di]] = src[dims[di]];
          Xperm[i] = copy;
        }
        const ev = evaluatePredictions(task, yVal, model.predict(Xperm), classes);
        dropSum += (baseScore - ev.primaryMetric);
      }
      importances.push({
        feature: colName,
        importance: Math.max(0, dropSum / repeats),
        rawDrop: dropSum / repeats
      });
    }

    importances.sort((a, b) => b.importance - a.importance);
    const maxImp = importances.length ? Math.max(1e-6, importances[0].importance) : 1;
    importances.forEach(item => { item.relPct = (item.importance / maxImp) * 100; });
    return importances;
  }

  function predictSingleWithExplanation(bundle, rawInput) {
    const { prep, model, task, classes } = bundle;
    const x = transformRow(rawInput, prep);
    const predObj = model.predict([x]);

    // Build neutral baseline row (median / mode for every predictor)
    const baseRow = {};
    prep.specs.forEach(sp => {
      baseRow[sp.col] = sp.kind === "numeric" ? sp.median : sp.mode;
    });
    const xBase = transformRow(baseRow, prep);

    let mainVal = 0;
    let label = "";
    let probs = null;

    if (task === "binary") {
      mainVal = predObj.probs[0];
      label = mainVal >= 0.5 ? classes[1] : classes[0];
      probs = [1 - mainVal, mainVal];
    } else if (task === "multiclass") {
      probs = Array.from(predObj.probsMatrix[0]);
      let bc = 0;
      for (let c = 1; c < probs.length; c++) if (probs[c] > probs[bc]) bc = c;
      mainVal = probs[bc];
      label = classes[bc];
    } else if (task === "regression") {
      mainVal = predObj.preds[0];
      label = mainVal.toFixed(3);
    }

    // Marginal leave-one-out contribution vs baseline
    const contribs = [];
    for (let si = 0; si < prep.specs.length; si++) {
      const sp = prep.specs[si];
      const xAbl = new Float64Array(x);
      if (sp.kind === "numeric" || sp.kind === "binary_cat") {
        xAbl[sp.dimIndex] = xBase[sp.dimIndex];
      } else {
        for (let k = 0; k < sp.levels.length; k++) xAbl[sp.dimIndex + k] = xBase[sp.dimIndex + k];
      }
      const pAbl = model.predict([xAbl]);
      let ablVal = 0;
      if (task === "binary") ablVal = pAbl.probs[0];
      else if (task === "multiclass") {
        const bc = classes.indexOf(label);
        ablVal = pAbl.probsMatrix[0][bc >= 0 ? bc : 0];
      } else ablVal = pAbl.preds[0];

      contribs.push({
        feature: sp.col,
        value: rawInput[sp.col],
        delta: mainVal - ablVal
      });
    }
    contribs.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

    return { task, value: mainVal, label, probs, classes, topDrivers: contribs.slice(0, 6) };
  }

  // --------------------------------------------------------------------------
  // 9. Master Orchestrator: Run AutoML Tournament + Custom Deep Neural Network
  // --------------------------------------------------------------------------
  /** El cálculo se hace por pasos (cada yield es una pausa posible); el resultado es el mismo con o sin pausas. */
  function runFullMLPipeline(dataset, options) {
    const it = pipelineSteps(dataset, options);
    let r = it.next();
    while (!r.done) r = it.next();
    return r.value;
  }

  /** Igual, pero suelta la pantalla cada pocos milisegundos para que no se congele. sigue() === false lo detiene. */
  async function runFullMLPipelineAsync(dataset, options, sigue) {
    const it = pipelineSteps(dataset, options), now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
    let t = now(), r = it.next();
    while (!r.done) {
      if (now() - t > 24) {
        await new Promise(ok => {
          if (typeof MessageChannel === "undefined") { setTimeout(ok, 0); return; }
          const c = new MessageChannel();
          c.port1.onmessage = () => { c.port1.close(); c.port2.close(); ok(); };
          c.port2.postMessage(0);
        });
        if (sigue && !sigue()) return null;
        t = now();
      }
      r = it.next();
    }
    return r.value;
  }

  function* pipelineSteps(dataset, options) {
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const opts = options || {};
    const seed = Number(opts.seed) || 42;
    const rng = mulberry32(seed);
    const schema = dataset.schema || {};
    const allRows = dataset.rows || [];
    const targetCol = opts.targetCol;
    const predictorCols = (opts.predictorCols || []).filter(c => c !== targetCol);

    if (!allRows.length) {
      return { error: "Dataset is empty" };
    }

    // Subsample gracefully if > 2,500 rows for instant browser UX
    const MAX_ROWS = 2500;
    let rows = allRows;
    let subsampled = false;
    if (allRows.length > MAX_ROWS) {
      const idx = Array.from({ length: allRows.length }, (_, i) => i);
      shuffleInPlace(idx, rng);
      rows = idx.slice(0, MAX_ROWS).map(i => allRows[i]);
      subsampled = true;
    }

    const taskInfo = detectTargetTask(rows, targetCol, schema);

    // UNSUPERVISED + DEEP AUTOENCODER MODE
    if (taskInfo.task === "unsupervised" || opts.mode === "unsupervised") {
      if (!predictorCols.length) return { error: "Select at least 2 predictor variables for Unsupervised Clustering & Autoencoder" };
      const prep = fitPreprocessor(rows, predictorCols.slice(0, 28), schema);
      if (prep.dim < 2) return { error: "Need at least 2 encoded numeric/categorical dimensions" };
      const X = transformMatrix(rows, prep);
      const pca = computePCA2D(X);

      // Auto-select best k by Silhouette (or use user k)
      const kGrid = opts.kClusters ? [clamp(opts.kClusters, 2, 8)] : [2, 3, 4, 5];
      let bestKm = null;
      const kScores = [];
      for (let ki = 0; ki < kGrid.length; ki++) {
        const km = runKMeansPlusPlus(X, kGrid[ki], mulberry32(seed + ki * 17));
        yield;
        kScores.push({ k: km.k, silhouette: km.silhouette });
        if (!bestKm || km.silhouette > bestKm.silhouette) bestKm = km;
      }

      // Level 2 Deep Autoencoder for Anomaly Detection (internal 80/20 early-stopping split)
      const bottleneck = Math.max(2, Math.min(8, Math.floor(prep.dim / 2)));
      const encH = Math.max(bottleneck + 2, Math.min(32, prep.dim * 2));
      let XaeTr = X, XaeVal = null;
      if (X.length >= 25) {
        const aeIdx = Array.from({ length: X.length }, (_, i) => i);
        shuffleInPlace(aeIdx, mulberry32(seed + 98));
        const nVal = Math.max(5, Math.floor(X.length * 0.2));
        XaeVal = aeIdx.slice(0, nVal).map(i => X[i]);
        XaeTr = aeIdx.slice(nVal).map(i => X[i]);
      }
      const ae = yield* trainDeepNeuralNetwork(XaeTr, null, XaeVal, null, "autoencoder", 0, {
        hiddenLayers: [encH, bottleneck, encH],
        activation: opts.nnActivation || "tanh",
        dropout: 0.05,
        l2: 0.001,
        lr: Number(opts.nnLr) || 0.015,
        epochs: clamp(Number(opts.nnEpochs) || 70, 20, 160)
      }, mulberry32(seed + 99));
      const aePred = ae.predict(X);
      const errs = Array.from(aePred.reconstructionErrors);
      const p95 = quantile(errs, 0.95);
      const anomalies = [];
      for (let i = 0; i < errs.length; i++) {
        if (errs[i] >= p95) anomalies.push({ rowIndex: i + 1, error: errs[i], cluster: bestKm.labels[i] + 1 });
      }
      anomalies.sort((a, b) => b.error - a.error);

      const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);
      return {
        version: VERSION,
        task: "unsupervised",
        nTotal: allRows.length,
        nUsed: rows.length,
        subsampled,
        predictorCols: prep.predictorCols,
        encodedDim: prep.dim,
        seed,
        elapsedMs,
        prep,
        pca,
        kmeans: bestKm,
        kScores,
        autoencoder: {
          dims: ae.dims,
          totalParams: ae.totalParams,
          epochsTrained: ae.epochsTrained,
          bestLoss: ae.bestValLoss,
          history: ae.history,
          thresholdP95: p95,
          errors: errs,
          nAnomalies: anomalies.length,
          topAnomalies: anomalies.slice(0, 12),
          layers: ae.layers
        }
      };
    }

    if (taskInfo.task === "invalid") {
      return { error: taskInfo.reason || "Invalid target variable" };
    }
    if (!predictorCols.length) {
      return { error: "Select at least 1 predictor variable" };
    }

    // Filter rows with valid target
    const validRows = [];
    const y = [];
    const classMap = new Map(taskInfo.classes.map((c, i) => [c, i]));
    for (let i = 0; i < rows.length; i++) {
      const v = rows[i][targetCol];
      if (v === null || v === undefined || String(v).trim() === "") continue;
      if (taskInfo.task === "regression") {
        const num = parseNum(v);
        if (!Number.isFinite(num)) continue;
        validRows.push(rows[i]);
        y.push(num);
      } else {
        const s = String(v).trim();
        if (!classMap.has(s)) continue;
        validRows.push(rows[i]);
        y.push(classMap.get(s));
      }
    }

    if (validRows.length < 16) {
      return { error: `Need at least 16 valid rows for cross-validated ML (found ${validRows.length})` };
    }

    const cappedPredictors = predictorCols.slice(0, 28);
    const n = validRows.length;
    const task = taskInfo.task;
    const classes = taskInfo.classes;
    const nClasses = classes.length;
    const kFolds = n >= 40 ? clamp(Number(opts.kFolds) || 5, 3, 5) : 3;
    const folds = makeFolds(y, task, kFolds, mulberry32(seed));

    const nnCfg = {
      hiddenLayers: Array.isArray(opts.nnLayers) && opts.nnLayers.length ? opts.nnLayers : [32, 16],
      activation: opts.nnActivation || "relu",
      dropout: opts.nnDropout !== undefined ? Number(opts.nnDropout) : 0.15,
      l2: opts.nnL2 !== undefined ? Number(opts.nnL2) : 0.001,
      lr: opts.nnLr !== undefined ? Number(opts.nnLr) : 0.01,
      epochs: clamp(Number(opts.nnEpochs) || 75, 20, 200)
    };

    const modelSpecs = [
      { id: "baseline", label: { en: "Baseline (chance / mean)", pt: "Linha de base (acaso / média)", fr: "Référence (hasard / moyenne)" }[((typeof document !== "undefined" && document.documentElement.lang) || "es").slice(0, 2)] || "Línea base (azar / media)", family: "Benchmark", level: 0 },
      { id: "linear", label: task === "regression" ? "Ridge Regression (L2)" : "Logistic / Softmax (L2)", family: "Linear", level: 1 },
      { id: "cart", label: "Decision Tree (CART)", family: "Tree", level: 1 },
      { id: "rf", label: `Random Forest (28 ${{ en: "trees", pt: "árvores", fr: "arbres" }[((typeof document !== "undefined" && document.documentElement.lang) || "es").slice(0, 2)] || "árboles"})`, family: "Ensemble", level: 1 },
      { id: "gbdt", label: "Gradient Boosting (GBDT)", family: "Boosting", level: 1 },
      { id: "knn", label: "K-Nearest Neighbors", family: "Instance", level: 1 },
      { id: "deep_mlp", label: `Deep Neural Net [${nnCfg.hiddenLayers.join("-")}] (${nnCfg.activation})`, family: "Deep Learning", level: 2 }
    ];

    // Out-of-fold prediction storage
    const oofStore = {};
    modelSpecs.forEach(ms => {
      oofStore[ms.id] = {
        probs: new Float64Array(n),
        preds: new Float64Array(n),
        probsMatrix: new Array(n),
        foldScores: []
      };
    });

    // Run strict leakage-free k-Fold Cross-Validation
    let lastFoldValX = null, lastFoldValY = null, lastFoldPrep = null, lastFoldWinnerModels = {};
    for (let f = 0; f < kFolds; f++) {
      const valIdx = folds[f];
      const valSet = new Set(valIdx);
      const trIdx = [];
      for (let i = 0; i < n; i++) if (!valSet.has(i)) trIdx.push(i);

      const trRows = trIdx.map(i => validRows[i]);
      const vaRows = valIdx.map(i => validRows[i]);
      const yTr = trIdx.map(i => y[i]);
      const yVa = valIdx.map(i => y[i]);

      // Fit preprocessor STRICTLY on training fold
      const foldPrep = fitPreprocessor(trRows, cappedPredictors, schema);
      if (foldPrep.dim === 0) return { error: "Selected predictors have zero variance or no valid values" };
      const Xtr = transformMatrix(trRows, foldPrep);
      const Xva = transformMatrix(vaRows, foldPrep);

      const foldRng = mulberry32(seed + f * 101);
      // Internal early-stopping holdout strictly inside Xtr (keeps outer fold Xva, yVa 100% leakage-free)
      let XnnTr = Xtr, yNnTr = yTr, XnnEs = null, yNnEs = null;
      if (Xtr.length >= 25) {
        const innerFolds = makeFolds(yTr, task, 5, mulberry32(seed + f * 101 + 7));
        const esSet = new Set(innerFolds[0]);
        if (esSet.size >= 4 && Xtr.length - esSet.size >= 15) {
          XnnTr = []; yNnTr = []; XnnEs = []; yNnEs = [];
          for (let ii = 0; ii < Xtr.length; ii++) {
            if (esSet.has(ii)) { XnnEs.push(Xtr[ii]); yNnEs.push(yTr[ii]); }
            else { XnnTr.push(Xtr[ii]); yNnTr.push(yTr[ii]); }
          }
        }
      }
      const trainedFold = {
        baseline: trainBaseline(Xtr, yTr, task, nClasses),
        linear: trainLinearModel(Xtr, yTr, task, nClasses, { lambda: 1.0 }),
        cart: buildCartTree(Xtr, yTr, Array.from({ length: Xtr.length }, (_, i) => i), task, nClasses, { maxDepth: 5, minLeaf: Math.max(3, Math.floor(Xtr.length * 0.02)) }, foldRng),
        rf: yield* trainRandomForest(Xtr, yTr, task, nClasses, { nTrees: 24, maxDepth: 6 }, foldRng),
        gbdt: yield* trainGradientBoosting(Xtr, yTr, task, nClasses, { nEstimators: 28, lr: 0.12, maxDepth: 3 }, foldRng),
        knn: trainKNN(Xtr, yTr, task, nClasses),
        deep_mlp: yield* trainDeepNeuralNetwork(XnnTr, yNnTr, XnnEs, yNnEs, task, nClasses, { ...nnCfg, epochs: Math.min(nnCfg.epochs, 65) }, foldRng)
      };

      yield;
      modelSpecs.forEach(ms => {
        const predObj = trainedFold[ms.id].predict(Xva);
        const ev = evaluatePredictions(task, yVa, predObj, classes);
        oofStore[ms.id].foldScores.push(ev.primaryMetric);
        for (let k = 0; k < valIdx.length; k++) {
          const origI = valIdx[k];
          if (task === "binary") oofStore[ms.id].probs[origI] = predObj.probs[k];
          else if (task === "multiclass") oofStore[ms.id].probsMatrix[origI] = predObj.probsMatrix[k];
          else oofStore[ms.id].preds[origI] = predObj.preds[k];
        }
      });

      if (f === kFolds - 1) {
        lastFoldValX = Xva;
        lastFoldValY = yVa;
        lastFoldPrep = foldPrep;
        lastFoldWinnerModels = trainedFold;
      }
    }

    // Aggregate out-of-fold leaderboard
    const leaderboard = modelSpecs.map(ms => {
      const store = oofStore[ms.id];
      const predObj = task === "binary" ? { probs: store.probs }
        : (task === "multiclass" ? { probsMatrix: store.probsMatrix } : { preds: store.preds });
      const metrics = evaluatePredictions(task, y, predObj, classes);
      const meanFold = store.foldScores.reduce((a, b) => a + b, 0) / store.foldScores.length;
      const sdFold = Math.sqrt(store.foldScores.reduce((a, b) => a + (b - meanFold) * (b - meanFold), 0) / Math.max(1, store.foldScores.length));
      return {
        id: ms.id,
        label: ms.label,
        family: ms.family,
        level: ms.level,
        metrics,
        foldMean: meanFold,
        foldSd: sdFold
      };
    });

    // Rank real models (exclude dummy baseline from winning unless everything ties)
    const rankedReal = leaderboard.filter(m => m.id !== "baseline").sort((a, b) => b.metrics.primaryMetric - a.metrics.primaryMetric);
    const winner = rankedReal[0];
    const baselineEntry = leaderboard.find(m => m.id === "baseline");
    const liftOverBaseline = winner.metrics.primaryMetric - baselineEntry.metrics.primaryMetric;

    // Fit FINAL production models on full dataset (with 80/20 holdout for final Deep NN curve)
    const fullPrep = fitPreprocessor(validRows, cappedPredictors, schema);
    const Xfull = transformMatrix(validRows, fullPrep);
    const splitIdx = folds[0];
    const splitSet = new Set(splitIdx);
    const nnTrX = [], nnTrY = [], nnVaX = [], nnVaY = [];
    for (let i = 0; i < n; i++) {
      if (splitSet.has(i)) { nnVaX.push(Xfull[i]); nnVaY.push(y[i]); }
      else { nnTrX.push(Xfull[i]); nnTrY.push(y[i]); }
    }

    const finalRng = mulberry32(seed + 777);
    const finalDeepNN = yield* trainDeepNeuralNetwork(nnTrX, nnTrY, nnVaX, nnVaY, task, nClasses, nnCfg, finalRng);
    const finalCart = buildCartTree(Xfull, y, Array.from({ length: n }, (_, i) => i), task, nClasses, { maxDepth: 4, minLeaf: Math.max(4, Math.floor(n * 0.03)) }, finalRng);
    const decisionRules = extractTreeRules(finalCart, fullPrep, task, classes, 6);

    // Train winning model on full dataset for What-If live predictor
    let finalWinnerModel;
    if (winner.id === "deep_mlp") finalWinnerModel = finalDeepNN;
    else if (winner.id === "linear") finalWinnerModel = trainLinearModel(Xfull, y, task, nClasses, { lambda: 1.0 });
    else if (winner.id === "cart") finalWinnerModel = finalCart;
    else if (winner.id === "rf") finalWinnerModel = yield* trainRandomForest(Xfull, y, task, nClasses, { nTrees: 32, maxDepth: 6 }, finalRng);
    else if (winner.id === "gbdt") finalWinnerModel = yield* trainGradientBoosting(Xfull, y, task, nClasses, { nEstimators: 36, lr: 0.12, maxDepth: 3 }, finalRng);
    else finalWinnerModel = trainKNN(Xfull, y, task, nClasses);

    // Explainability: Permutation Importance on held-out fold for both Winner & Deep NN
    const winnerImportance = yield* computePermutationImportance(lastFoldWinnerModels[winner.id], lastFoldValX, lastFoldValY, lastFoldPrep, task, classes, mulberry32(seed + 303));
    const nnImportance = yield* computePermutationImportance(lastFoldWinnerModels.deep_mlp, lastFoldValX, lastFoldValY, lastFoldPrep, task, classes, mulberry32(seed + 404));

    const elapsedMs = Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - t0);

    return {
      version: VERSION,
      task,
      targetCol,
      classes,
      positiveClass: taskInfo.positiveClass,
      predictorCols: fullPrep.predictorCols,
      encodedDim: fullPrep.dim,
      nTotal: allRows.length,
      nUsed: n,
      subsampled,
      kFolds,
      seed,
      elapsedMs,
      leaderboard: rankedReal.concat([baselineEntry]),
      winner,
      baseline: baselineEntry,
      liftOverBaseline,
      featureImportance: winnerImportance,
      nnFeatureImportance: nnImportance,
      decisionRules,
      deepNN: {
        dims: finalDeepNN.dims,
        hiddenLayers: finalDeepNN.hiddenLayers,
        activation: finalDeepNN.activation,
        dropout: finalDeepNN.dropout,
        l2: finalDeepNN.l2,
        lr: finalDeepNN.baseLr,
        totalParams: finalDeepNN.totalParams,
        epochsTrained: finalDeepNN.epochsTrained,
        bestEpoch: finalDeepNN.bestEpoch,
        bestValLoss: finalDeepNN.bestValLoss,
        history: finalDeepNN.history,
        layers: finalDeepNN.layers,
        cvMetrics: leaderboard.find(m => m.id === "deep_mlp").metrics
      },
      // Live predictor bundles
      predictorBundle: {
        prep: fullPrep,
        model: finalWinnerModel,
        task,
        classes,
        modelId: winner.id,
        modelLabel: winner.label
      },
      nnPredictorBundle: {
        prep: fullPrep,
        model: finalDeepNN,
        task,
        classes,
        modelId: "deep_mlp",
        modelLabel: `Deep Neural Net [${finalDeepNN.hiddenLayers.join("-")}]`
      }
    };
  }

  // --------------------------------------------------------------------------
  // 10. Reproducible MIT Codegen (Python scikit-learn + PyTorch, R, TRIPOD-AI)
  // --------------------------------------------------------------------------
  function generatePythonCode(res) {
    if (!res || res.error) return "";
    const predsPy = JSON.stringify(res.predictorCols || []);
    if (res.task === "unsupervised") {
      const aeDims = res.autoencoder ? res.autoencoder.dims : [8, 4, 2, 4, 8];
      return `# ============================================================================
# BIVEC ML & Neural Studio v27.0 — Reproducible Python + PyTorch Code (MIT)
# Unsupervised K-Means++ Clustering, PCA & Deep Autoencoder Anomaly Detection
# ============================================================================
import pandas as pd
import numpy as np
import torch, torch.nn as nn
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

df = pd.read_csv("your_dataset.csv")  # or pd.read_excel(...)
FEATURES = ${predsPy}
X_raw = df[FEATURES]
num_cols = X_raw.select_dtypes(include=[np.number]).columns.tolist()
cat_cols = [c for c in FEATURES if c not in num_cols]

prep = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("oh", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])
X = prep.fit_transform(X_raw)
X = X.toarray() if hasattr(X, "toarray") else X

# 1. K-Means++ & PCA
km = KMeans(n_clusters=${res.kmeans.k}, init="k-means++", n_init=10, random_state=${res.seed})
labels = km.fit_predict(X)
print(f"K-Means++ (k=${res.kmeans.k}) Silhouette = {silhouette_score(X, labels):.4f}")

# 2. PyTorch Deep Autoencoder (${aeDims.join(" -> ")})
class BivecAutoencoder(nn.Module):
    def __init__(self, d_in):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_in, ${aeDims[1]}), nn.Tanh(),
            nn.Linear(${aeDims[1]}, ${aeDims[2]}), nn.Tanh(),
            nn.Linear(${aeDims[2]}, ${aeDims[3]}), nn.Tanh(),
            nn.Linear(${aeDims[3]}, d_in)
        )
    def forward(self, x): return self.net(x)

torch.manual_seed(${res.seed})
model = BivecAutoencoder(X.shape[1])
opt = torch.optim.Adam(model.parameters(), lr=0.015, weight_decay=1e-3)
Xt = torch.tensor(X, dtype=torch.float32)
for epoch in range(${res.autoencoder.epochsTrained}):
    opt.zero_grad()
    loss = nn.MSELoss()(model(Xt), Xt)
    loss.backward(); opt.step()
recon_err = ((model(Xt) - Xt) ** 2).mean(dim=1).detach().numpy()
p95 = np.percentile(recon_err, 95)
print(f"Anomalies above P95 ({p95:.4f}): {(recon_err >= p95).sum()}")
`;
    }

    const nn = res.deepNN;
    const actMap = { relu: "nn.ReLU()", leaky_relu: "nn.LeakyReLU(0.05)", gelu: "nn.GELU()", tanh: "nn.Tanh()", sigmoid: "nn.Sigmoid()" };
    const pyAct = actMap[nn.activation] || "nn.ReLU()";
    const isReg = res.task === "regression";
    const isBin = res.task === "binary";
    const cvClass = isReg ? "KFold" : "StratifiedKFold";
    const scoreStr = isBin ? "roc_auc" : (isReg ? "r2" : "f1_macro");

    const seqLines = [];
    let prevDim = "d_in";
    nn.hiddenLayers.forEach(h => {
      seqLines.push(`            nn.Linear(${prevDim}, ${h}), ${pyAct}, nn.Dropout(${nn.dropout}),`);
      prevDim = String(h);
    });
    const outUnits = isReg || isBin ? 1 : res.classes.length;
    seqLines.push(`            nn.Linear(${prevDim}, ${outUnits})`);

    return `# ============================================================================
# BIVEC ML & Neural Studio v27.0 — Reproducible Python + PyTorch Code (MIT)
# Task: ${res.task.toUpperCase()} | Target: ${res.targetCol} | Winner: ${res.winner.label}
# ============================================================================
import pandas as pd
import numpy as np
import torch, torch.nn as nn
from sklearn.model_selection import ${cvClass}, cross_val_score
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.linear_model import ${isReg ? "Ridge" : "LogisticRegression"}
from sklearn.ensemble import ${isReg ? "RandomForestRegressor, GradientBoostingRegressor" : "RandomForestClassifier, GradientBoostingClassifier"}

df = pd.read_csv("your_dataset.csv")  # or pd.read_excel(...)
TARGET = ${JSON.stringify(res.targetCol)}
FEATURES = ${predsPy}
df = df.dropna(subset=[TARGET])
X_raw, y = df[FEATURES], df[TARGET]

num_cols = X_raw.select_dtypes(include=[np.number]).columns.tolist()
cat_cols = [c for c in FEATURES if c not in num_cols]
prep = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("oh", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])

# 1. Leakage-Free ${res.kFolds}-Fold AutoML Benchmark
cv = ${cvClass}(n_splits=${res.kFolds}, shuffle=True, random_state=${res.seed})
models = {
    "Linear/L2": ${isReg ? "Ridge(alpha=1.0)" : "LogisticRegression(max_iter=1000, C=1.0)"},
    "RandomForest": ${isReg ? "RandomForestRegressor" : "RandomForestClassifier"}(n_estimators=100, max_depth=6, random_state=${res.seed}),
    "GradientBoosting": ${isReg ? "GradientBoostingRegressor" : "GradientBoostingClassifier"}(n_estimators=100, learning_rate=0.1, max_depth=3, random_state=${res.seed}),
}
for name, est in models.items():
    pipe = Pipeline([("prep", prep), ("model", est)])
    scores = cross_val_score(pipe, X_raw, y, cv=cv, scoring="${scoreStr}")
    print(f"{name:18s} | CV ${scoreStr}: {scores.mean():.4f} ± {scores.std():.4f}")

# 2. Exact Custom PyTorch Neural Network [${nn.dims.join(" -> ")}] (${nn.totalParams} params)
class BivecDeepMLP(nn.Module):
    def __init__(self, d_in):
        super().__init__()
        self.net = nn.Sequential(
${seqLines.join("\n")}
        )
    def forward(self, x):
        return self.net(x)

torch.manual_seed(${res.seed})
# optimizer = torch.optim.Adam(model.parameters(), lr=${nn.lr}, weight_decay=${nn.l2})
# loss_fn   = ${isBin ? "nn.BCEWithLogitsLoss()" : (isReg ? "nn.MSELoss()" : "nn.CrossEntropyLoss()")}
`;
  }

  function generateRCode(res) {
    if (!res || res.error) return "";
    const predsR = (res.predictorCols || []).map(c => `"${c}"`).join(", ");
    if (res.task === "unsupervised") {
      return `# BIVEC ML & Neural Studio v27.0 — Reproducible R Code (MIT)
library(readr); library(cluster)
df <- read_csv("your_dataset.csv")
X <- scale(na.omit(df[, c(${predsR})]))
set.seed(${res.seed})
km <- kmeans(X, centers = ${res.kmeans.k}, nstart = 25)
sil <- silhouette(km$cluster, dist(X))
cat(sprintf("K-Means++ (k=%d) Mean Silhouette = %.4f\\n", ${res.kmeans.k}, mean(sil[, 3])))
`;
    }
    return `# BIVEC ML & Neural Studio v27.0 — Reproducible R (tidymodels) Code (MIT)
library(tidymodels)
set.seed(${res.seed})
df <- read_csv("your_dataset.csv")
# Target: ${res.targetCol} (${res.task}) | Predictors: ${predsR}
folds <- ${res.task === "regression" ? "vfold_cv" : "vfold_cv"}(df, v = ${res.kFolds}${res.task === "regression" ? "" : `, strata = "${res.targetCol}"`})
rec <- recipe(${res.targetCol} ~ ., data = df[, c("${res.targetCol}", ${predsR})]) |>
  step_impute_median(all_numeric_predictors()) |>
  step_normalize(all_numeric_predictors()) |>
  step_dummy(all_nominal_predictors())
rf_spec <- rand_forest(trees = 200) |> set_engine("ranger", importance = "permutation") |> set_mode("${res.task === "regression" ? "regression" : "classification"}")
res_rf <- fit_resamples(workflow() |> add_recipe(rec) |> add_model(rf_spec), folds)
collect_metrics(res_rf)
`;
  }

  function generateApaTripodText(res, lang) {
    if (!res || res.error) return "";
    const L = lang || "es";
    if (res.task === "unsupervised") {
      const sil = res.kmeans.silhouette.toFixed(3);
      const v1 = (res.pca.varExplained[0] * 100).toFixed(1);
      const v2 = (res.pca.varExplained[1] * 100).toFixed(1);
      if (L === "pt") {
        return `Um pipeline local não supervisionado (BIVEC Studio v27.0, licença MIT, semente = ${res.seed}) foi aplicado a n = ${res.nUsed} observações e ${res.predictorCols.length} variáveis padronizadas. O algoritmo K-Means++ identificou k = ${res.kmeans.k} agrupamentos com coeficiente Silhouette médio de ${sil} (PCA 2D explicou ${v1}% + ${v2}% da variância). Adicionalmente, um Autoencoder Profundo [${res.autoencoder.dims.join("-")}] (${res.autoencoder.totalParams} parâmetros, otimizador Adam) detectou ${res.autoencoder.nAnomalies} casos atípicos acima do percentil 95 de erro de reconstrução (MSE ≥ ${res.autoencoder.thresholdP95.toFixed(3)}).`;
      }
      if (L === "en") {
        return `A browser-local unsupervised pipeline (BIVEC Studio v27.0, MIT license, seed = ${res.seed}) was applied to n = ${res.nUsed} observations across ${res.predictorCols.length} standardized features. K-Means++ identified k = ${res.kmeans.k} clusters (mean Silhouette = ${sil}; 2D PCA explained ${v1}% + ${v2}% of variance). A Deep Autoencoder [${res.autoencoder.dims.join("-")}] (${res.autoencoder.totalParams} parameters, Adam optimizer) flagged ${res.autoencoder.nAnomalies} anomalous observations exceeding the 95th-percentile reconstruction MSE (≥ ${res.autoencoder.thresholdP95.toFixed(3)}).`;
      }
      if (L === "fr") {
        return `Un pipeline local non supervisé (BIVEC Studio v27.0, licence MIT, graine = ${res.seed}) a analysé n = ${res.nUsed} observations sur ${res.predictorCols.length} variables standardisées. K-Means++ a identifié k = ${res.kmeans.k} groupes (Silhouette moyen = ${sil} ; ACP 2D = ${v1}% + ${v2}% de variance). Un Auto-encodeur profond [${res.autoencoder.dims.join("-")}] (${res.autoencoder.totalParams} paramètres, Adam) a signalé ${res.autoencoder.nAnomalies} profils atypiques au-dessus du 95e centile d'erreur de reconstruction (MSE ≥ ${res.autoencoder.thresholdP95.toFixed(3)}).`;
      }
      if (L === "de") {
        return `Eine lokal ausgeführte unüberwachte Pipeline (BIVEC Studio v27.0, MIT-Lizenz, Seed = ${res.seed}) analysierte n = ${res.nUsed} Beobachtungen über ${res.predictorCols.length} standardisierte Merkmale. K-Means++ identifizierte k = ${res.kmeans.k} Cluster (mittlerer Silhouette-Koeffizient = ${sil}; 2D-PCA erklärte ${v1}% + ${v2}% der Varianz). Ein tiefer Autoencoder [${res.autoencoder.dims.join("-")}] (${res.autoencoder.totalParams} Parameter, Adam) markierte ${res.autoencoder.nAnomalies} Anomalien oberhalb des 95. Perzentils (MSE ≥ ${res.autoencoder.thresholdP95.toFixed(3)}).`;
      }
      return `Se aplicó un flujo no supervisado 100 % local (BIVEC Studio v27.0, licencia MIT, semilla = ${res.seed}) sobre n = ${res.nUsed} observaciones y ${res.predictorCols.length} variables estandarizadas. K-Means++ identificó k = ${res.kmeans.k} conglomerados con índice Silhouette medio de ${sil} (el ACP 2D explicó ${v1} % + ${v2} % de la varianza). Complementariamente, una red neuronal Autoencoder profunda [${res.autoencoder.dims.join("-")}] (${res.autoencoder.totalParams} parámetros, optimizador Adam) detectó ${res.autoencoder.nAnomalies} casos atípicos por encima del percentil 95 de error de reconstrucción (MSE ≥ ${res.autoencoder.thresholdP95.toFixed(3)}).`;
    }

    const w = res.winner;
    const nn = res.deepNN;
    const mName = w.metrics.primaryMetricName;
    const mVal = w.metrics.primaryMetric.toFixed(3);
    const bVal = res.baseline.metrics.primaryMetric.toFixed(3);
    const nnVal = nn.cvMetrics.primaryMetric.toFixed(3);
    const top3 = (res.featureImportance || []).slice(0, 3).map(f => f.feature).join(", ");

    if (L === "pt") {
      return `Seguindo as diretrizes TRIPOD-AI, foram avaliados seis modelos preditivos locais (BIVEC Studio v27.0, licença MIT, semente = ${res.seed}) para predizer "${res.targetCol}" em n = ${res.nUsed} participantes utilizando validação cruzada ${res.kFolds}-fold sem vazamento de dados (imputação e padronização ajustadas apenas em cada partição de treino). O melhor modelo foi ${w.label}, alcançando ${mName} = ${mVal} (DP = ${w.foldSd.toFixed(3)}) versus ${bVal} na linha de base. A rede neural profunda personalizada [${nn.dims.join("-")}] (${nn.activation}, dropout = ${(nn.dropout * 100).toFixed(0)}%, ${nn.totalParams} parâmetros, otimizador Adam) obteve ${mName} = ${nnVal}. Os preditores mais influentes por importância de permutação foram: ${top3}.`;
    }
    if (L === "en") {
      return `Following TRIPOD-AI reporting standards, six predictive models were benchmarked locally (BIVEC Studio v27.0, MIT license, seed = ${res.seed}) to predict "${res.targetCol}" across n = ${res.nUsed} observations using leakage-free ${res.kFolds}-fold cross-validation (imputation and scaling fitted strictly within each training fold). The top-performing model was ${w.label}, achieving ${mName} = ${mVal} (SD = ${w.foldSd.toFixed(3)}) vs. ${bVal} for the baseline benchmark. The custom Deep Neural Network [${nn.dims.join("-")}] (${nn.activation}, dropout = ${(nn.dropout * 100).toFixed(0)}%, ${nn.totalParams} trainable parameters, Adam optimizer) achieved ${mName} = ${nnVal}. Top predictors by out-of-fold permutation importance were: ${top3}.`;
    }
    if (L === "fr") {
      return `Conformément aux recommandations TRIPOD-AI, six modèles prédictifs ont été évalués localement (BIVEC Studio v27.0, licence MIT, graine = ${res.seed}) pour prédire « ${res.targetCol} » sur n = ${res.nUsed} observations par validation croisée à ${res.kFolds} plis sans fuite de données. Le meilleur modèle a été ${w.label} avec ${mName} = ${mVal} (ET = ${w.foldSd.toFixed(3)}) contre ${bVal} pour la référence aléatoire. Le réseau de neurones profond personnalisé [${nn.dims.join("-")}] (${nn.activation}, dropout = ${(nn.dropout * 100).toFixed(0)} %, ${nn.totalParams} paramètres, Adam) a atteint ${mName} = ${nnVal}. Principaux prédicteurs par importance de permutation : ${top3}.`;
    }
    if (L === "de") {
      return `Gemäß TRIPOD-AI wurden sechs lokal ausgeführte Vorhersagemodelle (BIVEC Studio v27.0, MIT-Lizenz, Seed = ${res.seed}) zur Vorhersage von „${res.targetCol}“ bei n = ${res.nUsed} Fällen mittels datenleckfreier ${res.kFolds}-facher Kreuzvalidierung verglichen. Das beste Modell war ${w.label} mit ${mName} = ${mVal} (SD = ${w.foldSd.toFixed(3)}) gegenüber ${bVal} als Baseline. Das benutzerdefinierte tiefe neuronale Netz [${nn.dims.join("-")}] (${nn.activation}, Dropout = ${(nn.dropout * 100).toFixed(0)} %, ${nn.totalParams} Parameter, Adam) erreichte ${mName} = ${nnVal}. Wichtigste Prädiktoren laut Permutations-Wichtigkeit: ${top3}.`;
    }
    return `Siguiendo las directrices TRIPOD-AI, se evaluaron seis modelos predictivos 100 % locales (BIVEC Studio v27.0, licencia MIT, semilla = ${res.seed}) para predecir «${res.targetCol}» en n = ${res.nUsed} observaciones mediante validación cruzada ${res.task === "regression" ? "" : "estratificada "}de ${res.kFolds} pliegues sin fuga de datos (imputación, estandarización y parada temprana ajustadas exclusivamente dentro de cada pliegue de entrenamiento). El modelo ganador fue ${w.label}, alcanzando ${mName} = ${mVal} (DE = ${w.foldSd.toFixed(3)}) frente a ${bVal} de la línea base. La red neuronal profunda personalizada [${nn.dims.join("-")}] (${nn.activation}, dropout = ${(nn.dropout * 100).toFixed(0)} %, ${nn.totalParams} parámetros entrenables, optimizador Adam) logró ${mName} = ${nnVal}. Los predictores más determinantes por importancia de permutación fueron: ${top3}.`;
  }

  function serializeModelJson(res) {
    if (!res || res.error) return "{}";
    const payload = {
      schema: "bivec-mit-model-v1",
      license: "MIT",
      software: `BIVEC ML & Neural Studio ${VERSION}`,
      exportedAtUTC: new Date().toISOString(),
      task: res.task,
      targetCol: res.targetCol || null,
      classes: res.classes || [],
      predictorCols: res.predictorCols || [],
      seed: res.seed,
      preprocessor: res.predictorBundle ? res.predictorBundle.prep : (res.prep || null),
      winnerSummary: res.winner ? { id: res.winner.id, label: res.winner.label, metrics: res.winner.metrics } : null,
      deepNeuralNetwork: res.deepNN ? {
        dims: res.deepNN.dims,
        activation: res.deepNN.activation,
        dropout: res.deepNN.dropout,
        l2: res.deepNN.l2,
        totalParams: res.deepNN.totalParams,
        bestEpoch: res.deepNN.bestEpoch,
        layers: res.deepNN.layers
      } : (res.autoencoder ? {
        dims: res.autoencoder.dims,
        totalParams: res.autoencoder.totalParams,
        thresholdP95: res.autoencoder.thresholdP95,
        layers: res.autoencoder.layers
      } : null)
    };
    return JSON.stringify(payload, null, 2);
  }

  const api = {
    VERSION,
    detectTargetTask,
    suggestDefaultColumns,
    fitPreprocessor,
    transformMatrix,
    runFullMLPipeline,
    runFullMLPipelineAsync,
    runInstantTextNLP,
    computePCA2D,
    runKMeansPlusPlus,
    predictSingleWithExplanation,
    generatePythonCode,
    generateRCode,
    generateApaTripodText,
    serializeModelJson
  };

  global.BivecStudioML = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

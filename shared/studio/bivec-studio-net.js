/* ==========================================================================
   BIVEC Studio — Psychometric Network Analysis Engine v30.2 (MIT · 0-PII)
   Exact 1:1 mathematical parity with Python `bivec_psychometrics.network_psychometrics`
   - Spearman / Pearson correlation + PD shrinkage fallback
   - Friedman-Hastie-Tibshirani (2008) Graphical Lasso + Foygel-Drton (2010) EBIC
   - Strength, Expected Influence (Robinaugh 2016), Bridge Strength & Bridge EI (Jones 2021)
   - Node Predictability R^2 (Haslbeck & Waldorp 2018)
   - Global Vulnerability Density & Deterministic 2-step Intervention Relief Simulation
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BivecStudioNet = factory();
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function ranksMid(values) {
    const n = values.length;
    const idx = values.map((v, i) => [i, v]).sort((a, b) => a[1] - b[1]);
    const ranks = new Array(n);
    let i = 0;
    while (i < n) {
      let j = i;
      const v = idx[i][1];
      while (j + 1 < n && idx[j + 1][1] === v) j++;
      const avg = 0.5 * (i + j) + 1.0;
      for (let k = i; k <= j; k++) ranks[idx[k][0]] = avg;
      i = j + 1;
    }
    return ranks;
  }

  function pearsonCorrMatrix(cols) {
    const p = cols.length;
    const n = cols[0].length;
    const means = new Array(p);
    const centered = new Array(p);
    const norms = new Array(p);
    for (let i = 0; i < p; i++) {
      let m = 0;
      for (let r = 0; r < n; r++) m += (cols[i][r] - m) / (r + 1);
      means[i] = m;
      let maxAbs = 0;
      for (let r = 0; r < n; r++) {
        const ad = Math.abs(cols[i][r] - m);
        if (ad > maxAbs) maxAbs = ad;
      }
      if (!Number.isFinite(maxAbs) || maxAbs <= 1e-15 * Math.abs(m) || maxAbs === 0) {
        throw new Error("Variable at index " + i + " has zero variance across complete cases.");
      }
      const c = new Float64Array(n);
      let ss = 0;
      for (let r = 0; r < n; r++) {
        const u = (cols[i][r] - m) / maxAbs;
        c[r] = u;
        ss += u * u;
      }
      const nm = Math.sqrt(ss);
      if (!Number.isFinite(nm) || nm <= 0) {
        throw new Error("Variable at index " + i + " has zero variance across complete cases.");
      }
      centered[i] = c;
      norms[i] = nm;
    }
    const S = Array.from({ length: p }, () => new Array(p).fill(0));
    for (let i = 0; i < p; i++) {
      S[i][i] = 1.0;
      const ci = centered[i];
      const ni = norms[i];
      for (let j = i + 1; j < p; j++) {
        const cj = centered[j];
        let dot = 0;
        for (let r = 0; r < n; r++) dot += ci[r] * cj[r];
        const val = Math.max(-0.999999, Math.min(0.999999, dot / (ni * norms[j])));
        S[i][j] = val;
        S[j][i] = val;
      }
    }
    return S;
  }

  function choleskyLogDet(M) {
    const p = M.length;
    const L = Array.from({ length: p }, () => new Array(p).fill(0));
    let logdet = 0.0;
    for (let i = 0; i < p; i++) {
      for (let j = 0; j <= i; j++) {
        let s = M[i][j];
        for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
        if (i === j) {
          if (s <= 1e-12 || !Number.isFinite(s)) return null;
          const v = Math.sqrt(s);
          L[i][j] = v;
          logdet += 2.0 * Math.log(v);
        } else {
          L[i][j] = s / L[j][j];
        }
      }
    }
    return logdet;
  }

  function ensurePdCorrelation(S) {
    const p = S.length;
    if (choleskyLogDet(S) !== null) return { S: S.map(r => r.slice()), eps: 0.0 };
    const epsList = [1e-4, 1e-3, 5e-3, 1e-2, 5e-2, 1e-1];
    for (let eIdx = 0; eIdx < epsList.length; eIdx++) {
      const eps = epsList[eIdx];
      const cand = Array.from({ length: p }, (_, i) =>
        Array.from({ length: p }, (_, j) => (1.0 - eps) * S[i][j] + (i === j ? eps : 0.0))
      );
      if (choleskyLogDet(cand) !== null) return { S: cand, eps };
    }
    const eye = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === j ? 1.0 : 0.0)));
    return { S: eye, eps: 1.0 };
  }

  function invertSymmetricPd(M) {
    const p = M.length;
    const aug = Array.from({ length: p }, (_, i) => {
      const row = new Array(2 * p);
      for (let j = 0; j < p; j++) {
        row[j] = M[i][j];
        row[p + j] = i === j ? 1.0 : 0.0;
      }
      return row;
    });
    for (let col = 0; col < p; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(aug[col][col]);
      for (let r = col + 1; r < p; r++) {
        const a = Math.abs(aug[r][col]);
        if (a > maxAbs) {
          maxAbs = a;
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-14) throw new Error("Matrix is singular and cannot be inverted.");
      if (pivotRow !== col) {
        const tmp = aug[col];
        aug[col] = aug[pivotRow];
        aug[pivotRow] = tmp;
      }
      const rowC = aug[col];
      const piv = rowC[col];
      for (let k = 0; k < 2 * p; k++) rowC[k] /= piv;
      for (let r = 0; r < p; r++) {
        if (r === col) continue;
        const factor = aug[r][col];
        if (factor === 0.0) continue;
        const rowR = aug[r];
        for (let k = 0; k < 2 * p; k++) rowR[k] -= factor * rowC[k];
      }
    }
    const inv = Array.from({ length: p }, (_, i) => aug[i].slice(p, 2 * p));
    for (let i = 0; i < p; i++) {
      for (let j = i + 1; j < p; j++) {
        const avg = 0.5 * (inv[i][j] + inv[j][i]);
        inv[i][j] = avg;
        inv[j][i] = avg;
      }
    }
    return inv;
  }

  function softThreshold(z, lam) {
    if (z > lam) return z - lam;
    if (z < -lam) return z + lam;
    return 0.0;
  }

  function graphicalLasso(S, rho, tol = 1e-4, maxIter = 80) {
    const p = S.length;
    if (rho <= 1e-12) {
      return { Theta: invertSymmetricPd(S), W: S.map(r => r.slice()) };
    }
    const W = S.map(r => r.slice());
    const betas = Array.from({ length: p }, () => new Array(p - 1).fill(0.0));
    const m = p - 1;

    for (let outer = 0; outer < maxIter; outer++) {
      let maxDiff = 0.0;
      for (let j = 0; j < p; j++) {
        const idx = [];
        for (let k = 0; k < p; k++) if (k !== j) idx.push(k);
        const b = betas[j];
        const s12 = new Array(m);
        const W11 = new Array(m);
        for (let a = 0; a < m; a++) {
          s12[a] = S[idx[a]][j];
          const rowA = new Array(m);
          const ia = idx[a];
          for (let c = 0; c < m; c++) rowA[c] = W[ia][idx[c]];
          W11[a] = rowA;
        }
        const rVec = new Array(m);
        for (let a = 0; a < m; a++) {
          let sum = 0.0;
          const rowA = W11[a];
          for (let c = 0; c < m; c++) sum += rowA[c] * b[c];
          rVec[a] = sum;
        }
        for (let inner = 0; inner < 60; inner++) {
          let innerDiff = 0.0;
          for (let a = 0; a < m; a++) {
            const diagA = W11[a][a];
            if (diagA <= 1e-12) continue;
            const oldBa = b[a];
            const z = s12[a] - (rVec[a] - diagA * oldBa);
            const newBa = softThreshold(z, rho) / diagA;
            const delta = newBa - oldBa;
            if (delta !== 0.0) {
              b[a] = newBa;
              const colA = W11[a];
              for (let c = 0; c < m; c++) rVec[c] += colA[c] * delta;
              const ad = Math.abs(delta);
              if (ad > innerDiff) innerDiff = ad;
            }
          }
          if (innerDiff < tol * 0.25) break;
        }
        betas[j] = b;
        for (let a = 0; a < m; a++) {
          const k = idx[a];
          const val = rVec[a];
          const diff = Math.abs(val - W[k][j]);
          if (diff > maxDiff) maxDiff = diff;
          W[k][j] = val;
          W[j][k] = val;
        }
      }
      if (maxDiff < tol) break;
    }

    const Theta = Array.from({ length: p }, () => new Array(p).fill(0.0));
    for (let j = 0; j < p; j++) {
      const idx = [];
      for (let k = 0; k < p; k++) if (k !== j) idx.push(k);
      const b = betas[j];
      let dotWb = 0.0;
      for (let a = 0; a < m; a++) dotWb += W[idx[a]][j] * b[a];
      const denom = Math.max(1e-10, W[j][j] - dotWb);
      const tJJ = 1.0 / denom;
      Theta[j][j] = tJJ;
      for (let a = 0; a < m; a++) Theta[idx[a]][j] = -b[a] * tJJ;
    }
    for (let i = 0; i < p; i++) {
      for (let j = i + 1; j < p; j++) {
        const avg = 0.5 * (Theta[i][j] + Theta[j][i]);
        Theta[i][j] = avg;
        Theta[j][i] = avg;
      }
    }
    return { Theta, W };
  }

  function precisionToPartialCorr(Theta, zeroTol = 1e-4) {
    const p = Theta.length;
    const P = Array.from({ length: p }, () => new Array(p).fill(0.0));
    for (let i = 0; i < p; i++) {
      const tii = Theta[i][i];
      for (let j = i + 1; j < p; j++) {
        const tjj = Theta[j][j];
        let val = 0.0;
        if (tii > 0.0 && tjj > 0.0) {
          val = -Theta[i][j] / Math.sqrt(tii * tjj);
          val = Math.max(-0.9999, Math.min(0.9999, val));
          if (Math.abs(val) < zeroTol) val = 0.0;
        }
        P[i][j] = val;
        P[j][i] = val;
      }
    }
    return P;
  }

  function computeEbic(S, Theta, P, n, gamma) {
    const p = S.length;
    const logdet = choleskyLogDet(Theta);
    if (logdet === null) return null;
    let trSt = 0.0;
    for (let i = 0; i < p; i++) {
      for (let k = 0; k < p; k++) trSt += S[i][k] * Theta[i][k];
    }
    const ll = 0.5 * n * (logdet - trSt);
    let edges = 0;
    for (let i = 0; i < p; i++) {
      for (let j = i + 1; j < p; j++) if (Math.abs(P[i][j]) > 1e-4) edges++;
    }
    return -2.0 * ll + edges * Math.log(Math.max(2, n)) + 4.0 * gamma * edges * Math.log(Math.max(2, p));
  }

  function autoDetectCommunities(labels, weightMatrix) {
    const prefixMap = labels.map(lbl => {
      const parts = String(lbl).trim().replace(/[-\s]+/g, "_").split("_");
      return parts.length >= 2 && parts[0].length >= 2 ? parts[0].toUpperCase() : "";
    });
    const distinct = new Set(prefixMap.filter(Boolean));
    if (distinct.size >= 2 && prefixMap.every(Boolean)) return prefixMap;

    const p = labels.length;
    const comm = Array.from({ length: p }, (_, i) => i);
    for (let it = 0; it < 15; it++) {
      let changed = false;
      for (let i = 0; i < p; i++) {
        const scores = new Map();
        for (let j = 0; j < p; j++) {
          if (i === j) continue;
          const w = Math.abs(weightMatrix[i][j]);
          if (w > 1e-4) scores.set(comm[j], (scores.get(comm[j]) || 0) + w);
        }
        if (scores.size) {
          let bestC = comm[i];
          let bestS = -1;
          for (const [c, sc] of scores.entries()) {
            if (sc > bestS + 1e-12 || (Math.abs(sc - bestS) <= 1e-12 && c < bestC)) {
              bestS = sc;
              bestC = c;
            }
          }
          if (bestC !== comm[i]) {
            comm[i] = bestC;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    const ordered = new Map();
    return comm.map(c => {
      if (!ordered.has(c)) ordered.set(c, "Grupo_" + (ordered.size + 1));
      return ordered.get(c);
    });
  }

  function zScores(vals) {
    const n = vals.length;
    if (!n) return [];
    const mean = vals.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(vals.reduce((a, x) => a + (x - mean) * (x - mean), 0) / n);
    if (sd <= 1e-12) return vals.map(() => 0.0);
    return vals.map(x => roundN((x - mean) / sd, 4));
  }

  function roundN(x, d) {
    const f = Math.pow(10, d);
    return Math.round((x + Number.EPSILON) * f) / f;
  }

  function analyzePsychometricNetwork(opts) {
    const rows = opts.rows || [];
    const labels = opts.labels || [];
    const communities = opts.communities || null;
    const corrMethod = opts.corrMethod || "spearman";
    const estimator = opts.estimator || "ebic_glasso";
    const gamma = opts.gamma !== undefined ? Number(opts.gamma) : 0.5;
    const nLambda = opts.nLambda || 18;
    const minLambdaRatio = opts.minLambdaRatio || 0.05;
    const edgeThreshold = opts.edgeThreshold || 0.0;

    const p = labels.length;
    if (p < 3) throw new Error("Psychometric network analysis requires at least 3 variables (nodes).");
    if (p > 60) throw new Error("Maximum supported variables per network is 60.");
    if (communities && communities.length !== p) throw new Error("communities length must match labels length.");

    function parseNetNumber(raw) {
      if (typeof raw === "number") return Number.isFinite(raw) ? raw : NaN;
      if (typeof globalThis !== "undefined" && globalThis.BivecStudioIO && typeof globalThis.BivecStudioIO.parseLocaleNumber === "function") {
        return globalThis.BivecStudioIO.parseLocaleNumber(raw);
      }
      let s = String(raw == null ? "" : raw)
        .replace(/[\uFF10-\uFF19]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        .replace(/\uFF0E/g, ".").replace(/\uFF0C/g, ",").replace(/\uFF0B/g, "+")
        .replace(/[\uFF0D\u2212\u2013\u2014]/g, "-")
        .replace(/[\u00A0\u202F\s]+/g, "").trim();
      if (!s) return NaN;
      if (/^[+-]?,\d+$/.test(s)) s = s.replace(",", "0.");
      else if (/^[+-]?\.\d+$/.test(s)) s = s.replace(".", "0.");
      else if (/^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
      else if (/^[+-]?\d{1,3}(,\d{3})+\.\d+$/.test(s)) s = s.replace(/,/g, "");
      else if (/^[+-]?\d+,\d+$/.test(s)) s = s.replace(",", ".");
      const n = Number(s);
      return Number.isFinite(n) ? n : NaN;
    }

    const cleanRows = [];
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length !== p) continue;
      const vals = new Array(p);
      let ok = true;
      for (let j = 0; j < p; j++) {
        const v = row[j];
        if (v === null || v === undefined || v === "") { ok = false; break; }
        const fv = parseNetNumber(v);
        if (!Number.isFinite(fv)) { ok = false; break; }
        vals[j] = fv;
      }
      if (ok) cleanRows.push(vals);
    }

    const n = cleanRows.length;
    if (n < Math.max(10, p + 2)) {
      throw new Error("Insufficient complete observations (n=" + n + ") for p=" + p + " nodes.");
    }

    const cols = Array.from({ length: p }, (_, j) => cleanRows.map(r => r[j]));
    const workCols = corrMethod === "spearman" ? cols.map(ranksMid) : cols;
    const SRaw = pearsonCorrMatrix(workCols);
    const pdRes = ensurePdCorrelation(SRaw);
    const S = pdRes.S;

    let Theta, WCov, P;
    let bestLambda = 0.0;
    let bestEbic = null;
    const lambdaTrace = [];

    if (estimator === "partial_corr") {
      Theta = invertSymmetricPd(S);
      WCov = S.map(r => r.slice());
      P = precisionToPartialCorr(Theta, Math.max(1e-4, edgeThreshold));
      bestEbic = computeEbic(S, Theta, P, n, gamma);
    } else {
      let maxOff = 0.0;
      for (let i = 0; i < p; i++) {
        for (let j = i + 1; j < p; j++) {
          const a = Math.abs(S[i][j]);
          if (a > maxOff) maxOff = a;
        }
      }
      if (maxOff <= 1e-6) {
        Theta = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => (i === j ? 1.0 : 0.0)));
        WCov = Theta.map(r => r.slice());
        P = Array.from({ length: p }, () => new Array(p).fill(0.0));
        bestEbic = computeEbic(S, Theta, P, n, gamma);
      } else {
        const lamMax = maxOff;
        const lamMin = Math.max(1e-4, lamMax * minLambdaRatio);
        let best = null;
        for (let k = 0; k < nLambda; k++) {
          const lam = lamMax * Math.pow(lamMin / lamMax, k / Math.max(1, nLambda - 1));
          const gl = graphicalLasso(S, lam);
          const candP = precisionToPartialCorr(gl.Theta, 1e-4);
          const eb = computeEbic(S, gl.Theta, candP, n, gamma);
          if (eb === null || !Number.isFinite(eb)) continue;
          let nE = 0;
          for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) if (Math.abs(candP[i][j]) > 1e-4) nE++;
          lambdaTrace.push({ lambda: roundN(lam, 5), ebic: roundN(eb, 3), edges: nE });
          if (best === null || eb < best.eb) {
            best = { eb, lam, Theta: gl.Theta, W: gl.W, P: candP };
          }
        }
        if (best === null) {
          Theta = invertSymmetricPd(S);
          WCov = S.map(r => r.slice());
          P = precisionToPartialCorr(Theta, 1e-4);
          bestEbic = computeEbic(S, Theta, P, n, gamma);
        } else {
          bestEbic = best.eb;
          bestLambda = best.lam;
          Theta = best.Theta;
          WCov = best.W;
          P = best.P;
        }
      }
      if (edgeThreshold > 0.0) {
        for (let i = 0; i < p; i++) {
          for (let j = 0; j < p; j++) if (Math.abs(P[i][j]) < edgeThreshold) P[i][j] = 0.0;
        }
      }
    }

    const commList = communities
      ? communities.map(c => String(c || "").trim() || "Grupo_1")
      : autoDetectCommunities(labels, P);
    const distinctCommunities = Array.from(new Set(commList));
    const hasMulti = distinctCommunities.length >= 2;

    let SigmaHat;
    try {
      SigmaHat = invertSymmetricPd(Theta);
    } catch (_e) {
      SigmaHat = WCov;
    }
    const predictability = new Array(p);
    for (let i = 0; i < p; i++) {
      const denom = Theta[i][i] * SigmaHat[i][i];
      predictability[i] = denom > 1.0 ? roundN(Math.max(0.0, Math.min(0.9999, 1.0 - 1.0 / denom)), 4) : 0.0;
    }

    const edges = [];
    let posEdges = 0;
    let negEdges = 0;
    let globalStrength = 0.0;
    for (let i = 0; i < p; i++) {
      for (let j = i + 1; j < p; j++) {
        const w = P[i][j];
        if (Math.abs(w) <= 1e-4) continue;
        globalStrength += Math.abs(w);
        if (w > 0) posEdges++; else negEdges++;
        const isBridge = hasMulti && commList[i] !== commList[j];
        edges.push({
          source: i,
          target: j,
          source_label: String(labels[i]),
          target_label: String(labels[j]),
          community_source: commList[i],
          community_target: commList[j],
          weight: roundN(w, 4),
          abs_weight: roundN(Math.abs(w), 4),
          sign: w > 0 ? "positive" : "negative",
          is_bridge: isBridge
        });
      }
    }
    edges.sort((a, b) => (b.abs_weight - a.abs_weight) || (a.source - b.source) || (a.target - b.target));

    const maxPossibleEdges = (p * (p - 1)) / 2;
    const density = maxPossibleEdges ? edges.length / maxPossibleEdges : 0.0;
    const meanR2 = predictability.reduce((a, b) => a + b, 0) / p;

    const strengths = new Array(p);
    const eis = new Array(p);
    const bStrengths = new Array(p);
    const bEis = new Array(p);
    const degrees = new Array(p);
    const bDegrees = new Array(p);
    const knockoutDrops = new Array(p);
    const interventionSims = [];

    for (let i = 0; i < p; i++) {
      let st = 0, ei = 0, bst = 0, bei = 0, deg = 0, bdeg = 0;
      for (let j = 0; j < p; j++) {
        if (i === j) continue;
        const w = P[i][j];
        if (Math.abs(w) <= 1e-4) continue;
        st += Math.abs(w);
        ei += w;
        deg++;
        if (hasMulti && commList[i] !== commList[j]) {
          bst += Math.abs(w);
          bei += w;
          bdeg++;
        }
      }
      strengths[i] = roundN(st, 4);
      eis[i] = roundN(ei, 4);
      bStrengths[i] = roundN(bst, 4);
      bEis[i] = roundN(bei, 4);
      degrees[i] = deg;
      bDegrees[i] = bdeg;
      knockoutDrops[i] = roundN(globalStrength > 1e-9 ? st / globalStrength : 0.0, 4);

      const deltaNodes = new Array(p).fill(0.0);
      deltaNodes[i] = -1.0;
      for (let j = 0; j < p; j++) {
        if (j === i) continue;
        const d1 = -P[i][j];
        let d2 = 0.0;
        for (let m = 0; m < p; m++) {
          if (m === i || m === j) continue;
          d2 += -0.5 * P[i][m] * P[m][j];
        }
        deltaNodes[j] = roundN(d1 + d2, 4);
      }
      let totalRelief = 0.0;
      let crossRelief = 0.0;
      const affected = [];
      for (let j = 0; j < p; j++) {
        if (j === i) continue;
        if (deltaNodes[j] < 0) {
          totalRelief += -deltaNodes[j];
          if (commList[j] !== commList[i]) crossRelief += -deltaNodes[j];
        }
        if (Math.abs(deltaNodes[j]) >= 0.03) {
          affected.push({ index: j, node: String(labels[j]), community: commList[j], delta_sd: deltaNodes[j] });
        }
      }
      affected.sort((a, b) => Math.abs(b.delta_sd) - Math.abs(a.delta_sd));
      interventionSims.push({
        node_index: i,
        label: String(labels[i]),
        community: commList[i],
        direct_global_strength_share: knockoutDrops[i],
        total_downstream_relief_sd: roundN(totalRelief, 4),
        cross_community_relief_sd: roundN(crossRelief, 4),
        delta_vector: deltaNodes,
        top_affected_nodes: affected.slice(0, 6)
      });
    }

    const stZ = zScores(strengths);
    const eiZ = zScores(eis);
    const bstZ = zScores(bStrengths);
    const beiZ = zScores(bEis);

    const hubOrder = Array.from({ length: p }, (_, i) => i).sort((a, b) => (strengths[b] - strengths[a]) || (a - b));
    const bridgeOrder = Array.from({ length: p }, (_, i) => i).sort((a, b) => (bStrengths[b] - bStrengths[a]) || (strengths[b] - strengths[a]) || (a - b));
    const topK = Math.max(1, Math.min(3, Math.floor(p / 4) || 1));
    const topHubSet = new Set(hubOrder.slice(0, topK));
    const topBridgeSet = hasMulti
      ? new Set(bridgeOrder.slice(0, topK).filter(i => bStrengths[i] > 0.0))
      : new Set();

    const nodesOut = Array.from({ length: p }, (_, i) => ({
      index: i,
      label: String(labels[i]),
      community: commList[i],
      degree: degrees[i],
      bridge_degree: bDegrees[i],
      strength: strengths[i],
      strength_z: stZ[i],
      expected_influence: eis[i],
      expected_influence_z: eiZ[i],
      bridge_strength: bStrengths[i],
      bridge_strength_z: bstZ[i],
      bridge_expected_influence: bEis[i],
      bridge_expected_influence_z: beiZ[i],
      predictability_r2: predictability[i],
      knockout_global_strength_share: knockoutDrops[i],
      is_top_hub: topHubSet.has(i),
      is_top_bridge: topBridgeSet.has(i)
    }));

    const commSummary = distinctCommunities.map(cName => {
      const members = [];
      for (let i = 0; i < p; i++) if (commList[i] === cName) members.push(i);
      let intW = 0.0, extW = 0.0;
      for (let a = 0; a < members.length; a++) {
        for (let b = a + 1; b < members.length; b++) {
          const w = Math.abs(P[members[a]][members[b]]);
          if (w > 1e-4) intW += w;
        }
        for (let j = 0; j < p; j++) {
          if (commList[j] !== cName) {
            const w = Math.abs(P[members[a]][j]);
            if (w > 1e-4) extW += w;
          }
        }
      }
      const mR2 = members.reduce((s, i) => s + predictability[i], 0) / members.length;
      return {
        community: cName,
        n_nodes: members.length,
        mean_predictability_r2: roundN(mR2, 4),
        internal_strength: roundN(intW, 4),
        bridge_load: roundN(extW, 4)
      };
    });

    const meanStrength = strengths.reduce((a, b) => a + b, 0) / p;
    let vulnLevel = "Baja";
    if (meanR2 >= 0.45 || (density >= 0.45 && meanStrength >= 0.90)) vulnLevel = "Alta";
    else if (meanR2 >= 0.25 || meanStrength >= 0.55) vulnLevel = "Moderada";

    return {
      schema: "bivec-psychometric-network/v1",
      privacy: "zero_pii_item_level_network",
      summary: {
        n_complete: n,
        n_dropped_missing: rows.length - n,
        n_nodes: p,
        n_edges: edges.length,
        max_possible_edges: maxPossibleEdges,
        density: roundN(density, 4),
        global_strength: roundN(globalStrength, 4),
        mean_node_strength: roundN(meanStrength, 4),
        positive_edges: posEdges,
        negative_edges: negEdges,
        bridge_edges: edges.filter(e => e.is_bridge).length,
        mean_predictability_r2: roundN(meanR2, 4),
        vulnerability_level: vulnLevel,
        corr_method: corrMethod,
        estimator: estimator,
        gamma: gamma,
        optimal_lambda: roundN(bestLambda, 5),
        optimal_ebic: bestEbic !== null ? roundN(bestEbic, 3) : null,
        pd_shrinkage_eps: pdRes.eps
      },
      top_central_symptoms: hubOrder.slice(0, 3).map(i => nodesOut[i]),
      top_bridge_symptoms: hasMulti ? bridgeOrder.slice(0, 3).filter(i => bStrengths[i] > 0.0).map(i => nodesOut[i]) : [],
      communities: commSummary,
      nodes: nodesOut,
      edges: edges,
      intervention_simulation: interventionSims,
      weight_matrix: P.map(r => r.map(x => roundN(x, 4))),
      corr_matrix: SRaw.map(r => r.map(x => roundN(x, 4))),
      lambda_trace: lambdaTrace
    };
  }

  // Deterministic PRNG (Mulberry32) + Box-Muller for reproducible 0.0s demo psychometric datasets
  function makeRng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const gauss = () => {
      const u1 = Math.max(1e-9, next());
      const u2 = next();
      return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    };
    return { next, gauss };
  }

  function clampLikert(val, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(val)));
  }

  function buildDemoDataset(key, lang) {
    const isEn = lang === "en";
    const isPt = lang === "pt";
    const isFr = lang === "fr";
    const isDe = lang === "de";

    if (key === "sst_psychosocial") {
      const rng = makeRng(2026058);
      const labels = isEn
        ? ["DEM_Workload", "DEM_Pace", "DEM_Shifts", "DEM_WorkHome", "CTL_Autonomy", "CTL_Support", "CTL_RoleClarity", "CTL_Recognition", "OUT_Burnout", "OUT_Somatic", "OUT_Sleep", "OUT_Turnover"]
        : isPt
          ? ["DEM_Sobrecarga", "DEM_Ritmo", "DEM_Turnos", "DEM_CasaTrab", "CTL_Autonomia", "CTL_ApoioChefia", "CTL_Clareza", "CTL_Reconhec", "OUT_Burnout", "OUT_Somatico", "OUT_Sono", "OUT_Rotacao"]
          : isFr
            ? ["DEM_Charge", "DEM_Rythme", "DEM_Horaires", "DEM_ViePro", "CTL_Autonomie", "CTL_Soutien", "CTL_Clarte", "CTL_Reconn", "OUT_Burnout", "OUT_Somatique", "OUT_Sommeil", "OUT_Depart"]
            : isDe
              ? ["DEM_Ueberlast", "DEM_Tempo", "DEM_Schicht", "DEM_Konflikt", "CTL_Autonomie", "CTL_Rueckhalt", "CTL_Rollenklar", "CTL_Anerkenn", "OUT_Burnout", "OUT_Somatik", "OUT_Schlaf", "OUT_Fluktuat"]
              : ["DEM_Sobrecarga", "DEM_Ritmo", "DEM_Turnos", "DEM_CasaTrab", "CTL_Autonomia", "CTL_ApoyoJefe", "CTL_Claridad", "CTL_Reconoc", "OUT_Burnout", "OUT_Somatico", "OUT_Sueno", "OUT_Rotacion"];
      const communities = ["DEM", "DEM", "DEM", "DEM", "CTL", "CTL", "CTL", "CTL", "OUT", "OUT", "OUT", "OUT"];
      const rows = [];
      for (let i = 0; i < 220; i++) {
        const fDem = rng.gauss(), fCtl = rng.gauss(), fOut = rng.gauss(), fBr1 = rng.gauss(), fBr2 = rng.gauss();
        const d1 = 2.5 + 0.85 * fDem + 0.45 * rng.gauss();
        const d2 = 2.5 + 0.82 * fDem + 0.45 * rng.gauss();
        const d3 = 2.2 + 0.65 * fDem + 0.50 * fBr1 + 0.45 * rng.gauss();
        const d4 = 2.4 + 0.65 * fDem + 0.78 * fBr1 + 0.35 * rng.gauss(); // Bridge DEM <-> OUT
        const c1 = 3.1 + 0.85 * fCtl + 0.45 * rng.gauss();
        const c2 = 3.0 + 0.70 * fCtl - 0.65 * fBr2 + 0.35 * rng.gauss(); // Protective Bridge CTL <-> OUT
        const c3 = 3.2 + 0.80 * fCtl + 0.45 * rng.gauss();
        const c4 = 2.9 + 0.78 * fCtl + 0.45 * rng.gauss();
        const o1 = 2.4 + 0.75 * fOut + 0.72 * fBr1 + 0.68 * fBr2 + 0.32 * rng.gauss(); // Core Burnout bridge
        const o2 = 2.2 + 0.80 * fOut + 0.42 * rng.gauss();
        const o3 = 2.3 + 0.68 * fOut + 0.65 * fBr1 + 0.38 * rng.gauss();
        const o4 = 2.1 + 0.75 * fOut + 0.55 * fBr2 + 0.42 * rng.gauss();
        rows.push([d1, d2, d3, d4, c1, c2, c3, c4, o1, o2, o3, o4].map(v => clampLikert(v, 1, 5)));
      }
      return { key, n: rows.length, labels, communities, rows };
    }

    if (key === "bigfive_wellbeing") {
      const rng = makeRng(2026120);
      const labels = isEn
        ? ["BF_Neuroticism", "BF_Extraversion", "BF_Openness", "BF_Agreeable", "BF_Conscient", "WB_Anxiety", "WB_Depression", "WB_SelfEsteem", "WB_Burnout", "WB_LifeSat"]
        : isPt
          ? ["BF_Neurotic", "BF_Extraversao", "BF_Abertura", "BF_Amabilid", "BF_Conscien", "WB_Ansiedade", "WB_Depressao", "WB_Autoestima", "WB_Burnout", "WB_Satisfacao"]
          : isFr
            ? ["BF_Nevrosisme", "BF_Extravers", "BF_Ouverture", "BF_Agreabil", "BF_Conscience", "WB_Anxiete", "WB_Depression", "WB_EstimeSoi", "WB_Burnout", "WB_SatisfVie"]
            : isDe
              ? ["BF_Neurotiz", "BF_Extravers", "BF_Offenheit", "BF_Vertraegl", "BF_Gewissenh", "WB_Angst", "WB_Depression", "WB_Selbstwert", "WB_Burnout", "WB_Zufried"]
              : ["BF_Neuroticismo", "BF_Extraversion", "BF_Apertura", "BF_Amabilidad", "BF_Responsab", "WB_Ansiedad", "WB_Depresion", "WB_Autoestima", "WB_Burnout", "WB_Satisfacc"];
      const communities = ["BF", "BF", "BF", "BF", "BF", "WB", "WB", "WB", "WB", "WB"];
      const rows = [];
      for (let i = 0; i < 240; i++) {
        const fN = rng.gauss(), fE = rng.gauss(), fO = rng.gauss(), fA = rng.gauss(), fC = rng.gauss(), fDist = rng.gauss();
        const n1 = 50 + 10 * fN + 3 * rng.gauss();
        const e1 = 50 + 10 * fE - 2.5 * fN + 3 * rng.gauss();
        const o1 = 50 + 9 * fO + 3 * rng.gauss();
        const a1 = 50 + 9 * fA + 2 * fE + 3 * rng.gauss();
        const c1 = 50 + 9 * fC - 2 * fN + 3 * rng.gauss();
        const anx = 8 + 3.2 * fN + 2.8 * fDist + 1.4 * rng.gauss();
        const dep = 8 + 2.8 * fN + 3.2 * fDist - 1.6 * fE + 1.4 * rng.gauss();
        const est = 28 - 3.6 * fN - 3.0 * fDist + 2.4 * fE + 1.8 * fC + 1.8 * rng.gauss(); // Protective negative bridge
        const bur = 45 + 9 * fN + 11 * fDist - 5 * fC + 5 * rng.gauss();
        const sat = 24 - 2.5 * fDist + 2.6 * fE + 2.0 * fA + 1.5 * fC + 1.8 * rng.gauss();
        rows.push([n1, e1, o1, a1, c1, anx, dep, est, bur, sat].map(v => roundN(v, 1)));
      }
      return { key, n: rows.length, labels, communities, rows };
    }

    // Default: clinical_phq_gad_cbi (N = 260, 15 nodes across PHQ-9, GAD-7, CBI-19)
    const rng = makeRng(2026907);
    const labels = isEn
      ? ["PHQ_Anhedonia", "PHQ_Mood", "PHQ_Insomnia", "PHQ_Fatigue", "PHQ_Guilt", "GAD_Nervous", "GAD_Worry", "GAD_Restless", "GAD_Irritable", "GAD_Fear", "CBI_PhysExhaust", "CBI_EmoExhaust", "CBI_WorkDrain", "CBI_Frustrat", "CBI_LowEnergy"]
      : isPt
        ? ["PHQ_Anedonia", "PHQ_Humor", "PHQ_Insonia", "PHQ_Fadiga", "PHQ_Culpa", "GAD_Nervos", "GAD_Preocup", "GAD_Inquieto", "GAD_Irritab", "GAD_Medo", "CBI_ExaustFis", "CBI_ExaustEmo", "CBI_DesgTrab", "CBI_Frustrac", "CBI_SemEnergia"]
        : isFr
          ? ["PHQ_Anhedonie", "PHQ_Humeur", "PHQ_Insomnie", "PHQ_Fatigue", "PHQ_Culpabil", "GAD_Nervosite", "GAD_Inquiet", "GAD_Agitation", "GAD_Irritab", "GAD_Peur", "CBI_EpuisPhys", "CBI_EpuisEmo", "CBI_UsurePro", "CBI_Frustrat", "CBI_BasseEner"]
          : isDe
            ? ["PHQ_Anhedonie", "PHQ_Stimmung", "PHQ_Schlafst", "PHQ_Muedigk", "PHQ_Schuld", "GAD_Nervos", "GAD_Sorgen", "GAD_Unruhe", "GAD_Reizbar", "GAD_Angst", "CBI_KoerpErsch", "CBI_EmoErsch", "CBI_ArbBelast", "CBI_Frustrat", "CBI_Energielos"]
            : ["PHQ_Anhedonia", "PHQ_Animo", "PHQ_Insomnio", "PHQ_Fatiga", "PHQ_Culpa", "GAD_Nervios", "GAD_Preocup", "GAD_Inquietud", "GAD_Irritab", "GAD_Miedo", "CBI_AgotFisico", "CBI_AgotEmoc", "CBI_DesgLab", "CBI_Frustrac", "CBI_SinEnergia"];
    const communities = ["PHQ9", "PHQ9", "PHQ9", "PHQ9", "PHQ9", "GAD7", "GAD7", "GAD7", "GAD7", "GAD7", "CBI19", "CBI19", "CBI19", "CBI19", "CBI19"];
    const rows = [];
    for (let i = 0; i < 260; i++) {
      const fPhq = rng.gauss(), fGad = rng.gauss(), fCbi = rng.gauss();
      const fSleepBridge = rng.gauss(); // Connects PHQ_Insomnio <-> GAD_Preocup <-> CBI_AgotFisico
      const fEmoBridge = rng.gauss();   // Connects GAD_Irritab <-> CBI_AgotEmoc <-> PHQ_Fatiga
      const p1 = 1.4 + 0.88 * fPhq + 0.45 * rng.gauss();
      const p2 = 1.4 + 0.90 * fPhq + 0.42 * rng.gauss();
      const p3 = 1.5 + 0.58 * fPhq + 0.78 * fSleepBridge + 0.34 * rng.gauss(); // Bridge #1: Insomnio
      const p4 = 1.5 + 0.60 * fPhq + 0.65 * fEmoBridge + 0.38 * rng.gauss();
      const p5 = 1.1 + 0.80 * fPhq + 0.48 * rng.gauss();

      const g1 = 1.4 + 0.85 * fGad + 0.44 * rng.gauss();
      const g2 = 1.5 + 0.68 * fGad + 0.66 * fSleepBridge + 0.36 * rng.gauss();
      const g3 = 1.3 + 0.82 * fGad + 0.45 * rng.gauss();
      const g4 = 1.4 + 0.60 * fGad + 0.74 * fEmoBridge + 0.36 * rng.gauss();   // Bridge #2: Irritabilidad
      const g5 = 1.1 + 0.78 * fGad + 0.46 * rng.gauss();

      const c1 = 2.4 + 0.64 * fCbi + 0.76 * fSleepBridge + 0.35 * rng.gauss(); // Bridge #3: Agotamiento físico
      const c2 = 2.5 + 0.65 * fCbi + 0.76 * fEmoBridge + 0.34 * rng.gauss();   // Bridge #4: Agotamiento emocional
      const c3 = 2.3 + 0.86 * fCbi + 0.42 * rng.gauss();
      const c4 = 2.2 + 0.82 * fCbi + 0.45 * rng.gauss();
      const c5 = 2.3 + 0.78 * fCbi + 0.45 * rng.gauss();

      rows.push([
        clampLikert(p1, 0, 3), clampLikert(p2, 0, 3), clampLikert(p3, 0, 3), clampLikert(p4, 0, 3), clampLikert(p5, 0, 3),
        clampLikert(g1, 0, 3), clampLikert(g2, 0, 3), clampLikert(g3, 0, 3), clampLikert(g4, 0, 3), clampLikert(g5, 0, 3),
        clampLikert(c1, 0, 4), clampLikert(c2, 0, 4), clampLikert(c3, 0, 4), clampLikert(c4, 0, 4), clampLikert(c5, 0, 4)
      ]);
    }
    return { key: "clinical_phq_gad_cbi", n: rows.length, labels, communities, rows };
  }

  return {
    ranksMid,
    pearsonCorrMatrix,
    graphicalLasso,
    precisionToPartialCorr,
    analyzePsychometricNetwork,
    buildDemoDataset
  };
});

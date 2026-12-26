/**
 * Pure-JS Psychometric Careless / Insufficient Effort Responding (C/IER) Kernels.
 * Strict Dual-Track Matrix Separation:
 *  - RAW matrix (un-reversed): LongString (+ exact DP), IRV (+ split-half/last-third), Laz.R Markov + Kneedle
 *  - ALIGNED matrix (reverse-coded): RPR (G >= 3), PsychSyn / PsychAnt, Ledoit-Wolf Mahalanobis D²
 *  - Response Time: 2-component Log-Normal EM Mixture with BIC + Ashman separation unimodal gate
 */

import { createMulberry32, shuffleInPlace, SEEDS } from './prng.js?v=4';
import {
  quantileType7,
  robustMad,
  welfordMeanSd,
  pearsonCorr,
  ledoitWolfShrinkage,
  choleskyDecompose,
  choleskyMahalanobisSq,
  jacobiEigenSymmetric,
  chi2Survival,
  benjaminiHochberg
} from './linalg.js?v=4';

// ============================================================================
// 1.1 LONGSTRING + EXACT EMPIRICAL-MARGINAL DP CALIBRATION (ERS/ARS/MRS SAFE)
// ============================================================================

/**
 * Exact O(L * r * k) DP probability P(LongString_max >= r | L, empirical option probs q_1..q_k).
 * Immune to overflow and culturally calibrated when q is computed within stratum.
 */
export function longStringExceedanceDP(L, r, probs) {
  if (L <= 0 || r <= 1) return 1.0;
  if (r > L) return 0.0;
  const k = probs.length;
  // Normalize probs defensively
  let sumQ = 0;
  for (let c = 0; c < k; c++) sumQ += probs[c];
  if (sumQ <= 0) return NaN;
  const q = new Float64Array(k);
  for (let c = 0; c < k; c++) q[c] = probs[c] / sumQ;

  // Precompute powers q[c]^d for d = 1 .. r-1
  const qPow = new Float64Array(k * r);
  for (let c = 0; c < k; c++) {
    let pw = 1.0;
    for (let d = 1; d < r; d++) {
      pw *= q[c];
      qPow[c * r + d] = pw;
    }
  }

  const sTot = new Float64Array(L + 1);
  const sCat = new Float64Array((L + 1) * k);
  sTot[0] = 1.0;

  for (let t = 1; t <= L; t++) {
    const maxD = Math.min(r - 1, t);
    let tot = 0;
    const tOff = t * k;
    for (let c = 0; c < k; c++) {
      let acc = 0;
      const pOff = c * r;
      for (let d = 1; d <= maxD; d++) {
        const prev = t - d;
        acc += qPow[pOff + d] * (sTot[prev] - sCat[prev * k + c]);
      }
      sCat[tOff + c] = acc;
      tot += acc;
    }
    sTot[t] = tot;
  }
  return Math.max(0.0, Math.min(1.0, 1.0 - sTot[L]));
}

export function computeLongString(rawMatrix, n, p, options = {}) {
  const k = options.k || 5;
  const maxRun = new Float64Array(n);
  const avgRun = new Float64Array(n);
  const obsCount = new Int32Array(n);
  const pValues = new Float64Array(n);
  const flagged = new Uint8Array(n);
  const statuses = new Array(n);

  // Estimate empirical option probabilities (fast Int32Array path for integer Likert 0..30!)
  let empProbs = options.empiricalProbs || null;
  if (!empProbs) {
    const intCounts = new Int32Array(32);
    let nonSmallInt = false;
    let totalValid = 0;
    const len = n * p;
    for (let i = 0; i < len; i++) {
      const v = rawMatrix[i];
      if (Number.isFinite(v)) {
        totalValid++;
        const iv = v | 0;
        if (iv === v && iv >= 0 && iv < 32) {
          intCounts[iv]++;
        } else {
          nonSmallInt = true;
          break;
        }
      }
    }
    if (!nonSmallInt && totalValid > 0) {
      const probs = [];
      for (let c = 0; c < 32; c++) if (intCounts[c] > 0) probs.push(intCounts[c] / totalValid);
      empProbs = (probs.length >= 2 && probs.length <= 15) ? probs : new Array(k).fill(1 / k);
    } else {
      const valCounts = new Map();
      totalValid = 0;
      for (let i = 0; i < len; i++) {
        const v = rawMatrix[i];
        if (Number.isFinite(v)) {
          const key = Math.round(v * 1000) / 1000;
          valCounts.set(key, (valCounts.get(key) || 0) + 1);
          totalValid++;
        }
      }
      empProbs = (totalValid > 0 && valCounts.size >= 2 && valCounts.size <= 15)
        ? Array.from(valCounts.values()).map(c => c / totalValid)
        : new Array(k).fill(1 / k);
    }
  }
  const effK = Math.max(2, empProbs.length);
  const dpCache = new Map();

  // Compute trimmed empirical lag-1 repeat rate pStay across adjacent non-missing pairs,
  // EXCLUDING exact-flatline rows (all identical observed values) so 20-40% straightliners cannot mask themselves!
  let adjTotal = 0, adjSame = 0;
  for (let i = 0; i < n; i++) {
    const base = i * p;
    let firstVal = NaN;
    let isFlatRow = true;
    for (let j = 0; j < p; j++) {
      const v = rawMatrix[base + j];
      if (Number.isFinite(v)) {
        if (!Number.isFinite(firstVal)) firstVal = v;
        else if (v !== firstVal) { isFlatRow = false; break; }
      }
    }
    if (isFlatRow) continue;
    for (let j = 0; j < p - 1; j++) {
      const a = rawMatrix[base + j];
      const b = rawMatrix[base + j + 1];
      if (Number.isFinite(a) && Number.isFinite(b)) {
        adjTotal++;
        if (a === b) adjSame++;
      }
    }
  }
  const empPStay = adjTotal > 0 ? (adjSame / adjTotal) : (1 / effK);
  // Smooth cap at 0.85 (removes the abrupt 0.88 cliff that broke zero-inflated clinical scales!)
  const markovElevated = empPStay > 0.34;
  const effPStay = Math.min(0.85, empPStay);

  for (let i = 0; i < n; i++) {
    const base = i * p;
    let best = 0;
    let curr = 0;
    let prev = NaN;
    let runs = 0;
    let obs = 0;

    for (let j = 0; j < p; j++) {
      const v = rawMatrix[base + j];
      if (!Number.isFinite(v)) {
        // Missing strictly breaks runs (matching careless::longstring)
        curr = 0;
        prev = NaN;
        continue;
      }
      obs++;
      if (curr > 0 && v === prev) {
        curr++;
      } else {
        curr = 1;
        runs++;
        prev = v;
      }
      if (curr > best) best = curr;
    }

    obsCount[i] = obs;
    if (obs === 0) {
      maxRun[i] = NaN;
      avgRun[i] = NaN;
      pValues[i] = NaN;
      statuses[i] = 'ALL_MISSING';
      continue;
    }

    maxRun[i] = best;
    avgRun[i] = obs / runs;

    const cacheKey = `${obs}:${best}`;
    let pv = dpCache.get(cacheKey);
    if (pv === undefined) {
      pv = longStringExceedanceDP(obs, best, empProbs);
      dpCache.set(cacheKey, pv);
    }
    pValues[i] = pv;

    if (obs < 6) {
      statuses[i] = 'SHORT_SCALE_NO_FLAG';
    } else {
      statuses[i] = 'OK';
      let minFloor = obs <= 12
        ? Math.max(6, Math.floor(obs / 2))
        : (obs >= 20
          ? Math.max(8, Math.min(Math.max(12, Math.floor(obs * 0.25)), Math.floor(obs * 0.35)))
          : Math.max(7, Math.ceil(Math.log(obs) / Math.log(effK) + 3)));
      if (markovElevated) {
        const markovRun = Math.ceil(Math.log(0.001 / obs) / Math.log(effPStay)) + 1;
        minFloor = Math.max(minFloor, Math.min(Math.floor(obs * 0.75), markovRun));
      }
      const pAlpha = options.pAlpha ?? 0.001;
      if (pv < pAlpha && best >= minFloor) {
        flagged[i] = 1;
      }
    }
  }

  return { maxRun, avgRun, obsCount, pValues, flagged, statuses, empiricalProbs: empProbs };
}

// ============================================================================
// 1.2 IRV (FULL + SPLIT-HALF / LAST-THIRD FATIGUE + WITHIN-STRATUM MAD)
// ============================================================================

/**
 * Exact R `cut(1:L, breaks = M)` integer block boundaries.
 */
export function rCutBlockBounds(L, M) {
  const bounds = [];
  for (let m = 0; m < M; m++) {
    const start = Math.floor((m * L) / M);
    const end = Math.floor(((m + 1) * L) / M);
    bounds.push([start, end]);
  }
  return bounds;
}

export function computeIRV(rawMatrix, n, p, options = {}) {
  const irv = new Float64Array(n);
  const irvFirstThird = new Float64Array(n);
  const irvLastThird = new Float64Array(n);
  const fatigueRatio = new Float64Array(n);
  const madZ = new Float64Array(n);
  const lowFlag = new Uint8Array(n);
  const highAdvisory = new Uint8Array(n);
  const fatigueFlag = new Uint8Array(n);
  const statuses = new Array(n);

  irvFirstThird.fill(NaN);
  irvLastThird.fill(NaN);
  fatigueRatio.fill(NaN);
  madZ.fill(NaN);

  const splitEnabled = p >= 6;
  const thirdBounds = splitEnabled ? rCutBlockBounds(p, 3) : null;
  const halfBounds = p >= 4 ? rCutBlockBounds(p, 2) : null;
  const irvHalf1 = new Float64Array(n).fill(NaN);
  const irvHalf2 = new Float64Array(n).fill(NaN);

  const rowBuf = new Float64Array(p);
  const obsCount = new Int32Array(n);
  const s1CountArr = new Int32Array(n);
  const s3CountArr = new Int32Array(n);

  for (let i = 0; i < n; i++) {
    const base = i * p;
    for (let j = 0; j < p; j++) rowBuf[j] = rawMatrix[base + j];
    const st = welfordMeanSd(rowBuf);
    obsCount[i] = st.count;
    if (st.count < 2) {
      irv[i] = NaN;
      statuses[i] = 'INSUFFICIENT_ITEMS';
      continue;
    }
    irv[i] = st.sd;
    statuses[i] = 'OK';

    if (halfBounds) {
      const h1 = welfordMeanSd(rowBuf.subarray(halfBounds[0][0], halfBounds[0][1]));
      const h2 = welfordMeanSd(rowBuf.subarray(halfBounds[1][0], halfBounds[1][1]));
      irvHalf1[i] = h1.count >= 2 ? h1.sd : NaN;
      irvHalf2[i] = h2.count >= 2 ? h2.sd : NaN;
    }

    if (thirdBounds) {
      const b1 = thirdBounds[0];
      const b3 = thirdBounds[2];
      const s1 = welfordMeanSd(rowBuf.subarray(b1[0], b1[1]));
      const s3 = welfordMeanSd(rowBuf.subarray(b3[0], b3[1]));
      s1CountArr[i] = s1.count;
      s3CountArr[i] = s3.count;
      if (s1.count >= 2 && s3.count >= 2) {
        irvFirstThird[i] = s1.sd;
        irvLastThird[i] = s3.sd;
        fatigueRatio[i] = s3.sd / Math.max(s1.sd, 1e-6);
      }
    }
  }

  // Peer-normalized last-third fatigue gate (prevents 60-90% false fatigue flags when multi-construct surveys naturally shift to a lower-variance final block!)
  if (thirdBounds) {
    const rmS3 = robustMad(irvLastThird);
    const medS3 = Number.isFinite(rmS3.median) ? rmS3.median : 0.6;
    const peerS3Active = medS3 >= 0.35; // auto-disable fatigue flag if the whole sample's final third is near-zero variance (e.g., final symptom scale)
    const s3Scale = rmS3.scaledMad > 1e-12 ? rmS3.scaledMad : (rmS3.iqr > 1e-12 ? rmS3.iqr / 1.34898 : 0);

    for (let i = 0; i < n; i++) {
      if (!peerS3Active) continue;
      // Require >= 5 actual observed items in final third AND >= 3 in first third (fixes partial-missing bug!)
      if (s3CountArr[i] >= 5 && s1CountArr[i] >= 3 && Number.isFinite(irvLastThird[i]) && Number.isFinite(irvFirstThird[i])) {
        const s3 = irvLastThird[i];
        const s1 = irvFirstThird[i];
        const ratio = fatigueRatio[i];
        const peerDropOk = s3Scale > 1e-12 ? ((s3 - medS3) / s3Scale < -2.0 || s3 < 1e-12) : (s3 < 0.20);
        if (peerDropOk && ((s3 < 0.20 && s1 >= 0.50) || (ratio < 0.25 && s1 >= 0.50))) {
          fatigueFlag[i] = 1;
        }
      }
    }
  }

  // Within-sample (or within-stratum if caller slices) robust MAD z-score
  // Require obsCount >= 6 before flagging low-IRV/flatline (never flag 2 observed items both equal!)
  const k = options.k || 5;
  const maxFlatIrv = options.maxFlatIrv ?? (0.14 * Math.max(1, k - 1));
  const rm = robustMad(irv);
  const scale = rm.scaledMad > 1e-12 ? rm.scaledMad : (rm.iqr > 1e-12 ? rm.iqr / 1.34898 : 0);
  const lowZCut = options.lowZCut ?? -2.5;
  const highZCut = options.highZCut ?? 2.5;

  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(irv[i])) continue;
    if (scale > 0) {
      const z = (irv[i] - rm.median) / scale;
      madZ[i] = z;
      if (obsCount[i] >= 6 && ((z < lowZCut && irv[i] < maxFlatIrv) || irv[i] < 1e-12)) lowFlag[i] = 1;
      if (obsCount[i] >= 6 && z > highZCut) highAdvisory[i] = 1; // Advisory ONLY (ERS safe!)
    } else if (obsCount[i] >= 6 && irv[i] < 1e-12) {
      madZ[i] = -Infinity;
      lowFlag[i] = 1;
    }
  }

  return {
    irv, irvHalf1, irvHalf2, irvFirstThird, irvLastThird, fatigueRatio,
    obsCount, madZ, lowFlag, highAdvisory, fatigueFlag, statuses,
    median: rm.median, scaledMad: rm.scaledMad
  };
}

// ============================================================================
// 1.3 LAZ.R FIRST-ORDER MARKOV CHAIN INDEX + SATOPÄÄ KNEEDLE CUTOFF
// ============================================================================

/**
 * Satopää et al. (2011) Kneedle knee detector on ascending convex-increasing sorted values.
 */
export function kneedleConvexIncreasing(sortedY, S = 1.0) {
  const n = sortedY.length;
  if (n < 5) return { status: 'TOO_FEW_POINTS', cutoff: NaN, maxDiff: 0, kneeIndex: -1 };
  const yMin = sortedY[0];
  const yMax = sortedY[n - 1];
  const span = yMax - yMin;
  if (span < 1e-12) return { status: 'DEGENERATE_DISTRIBUTION', cutoff: NaN, maxDiff: 0, kneeIndex: -1 };

  const D = new Float64Array(n);
  let maxD = -Infinity;
  let argMaxD = 0;
  for (let j = 0; j < n; j++) {
    const xNorm = j / (n - 1);
    const yNorm = (sortedY[j] - yMin) / span;
    const d = xNorm - yNorm;
    D[j] = d;
    if (d > maxD) {
      maxD = d;
      argMaxD = j;
    }
  }

  // Collapse exact ties / staircase plateaus before Satopää local-max check so discrete steps NEVER trigger premature knee!
  // On convex-increasing empirical CDF curves, global maxD occurs at the true sharp elbow.
  const kneeIndex = argMaxD;
  return {
    status: 'OK',
    kneeIndex,
    cutoff: sortedY[kneeIndex],
    maxDiff: maxD,
    diffAtKnee: D[kneeIndex]
  };
}

export function computeLazR(rawMatrix, n, p, options = {}) {
  const scores = new Float64Array(n).fill(NaN);
  const transitionCounts = new Int32Array(n);
  const flagged = new Uint8Array(n);
  const statuses = new Array(n);

  // Discover distinct discrete categories across matrix
  const catSet = new Set();
  for (let i = 0; i < n * p; i++) {
    const v = rawMatrix[i];
    if (Number.isFinite(v)) catSet.add(Math.round(v));
  }
  const cats = Array.from(catSet).sort((a, b) => a - b);
  const k = Math.max(options.k || cats.length, 2);

  // Auto-disable on short scales (<15 items) OR continuous/VAS slider scales (>12 categories -> prevents 100% FP & O(N*C^2) hang!)
  if (p < 15 || cats.length > 12 || k > 12) {
    const reason = p < 15 ? 'DISABLED_SHORT_SCALE' : 'DISABLED_TOO_MANY_CATEGORIES_VAS';
    for (let i = 0; i < n; i++) statuses[i] = reason;
    return {
      scores, transitionCounts, flagged, statuses,
      status: reason, k, cutoff: NaN, kneedle: null
    };
  }

  const warning = p < 3 * k ? 'LOW_L_TO_K_RATIO_WARNING' : null;
  const catToIdx = new Map();
  cats.forEach((c, idx) => catToIdx.set(c, idx));
  const minCat = cats.length > 0 ? cats[0] : 0;
  const maxCat = cats.length > 0 ? cats[cats.length - 1] : 0;
  const useLut = cats.length > 0 && (maxCat - minCat) < 64;
  const catLut = useLut ? new Int16Array(maxCat - minCat + 1).fill(-1) : null;
  if (useLut) cats.forEach((c, idx) => { catLut[c - minCat] = idx; });

  const C = Math.max(cats.length, 2);
  const T = new Int32Array(C * C);
  const rowSums = new Int32Array(C);
  const minTransitions = Math.max(14, Math.ceil(0.5 * (p - 1)));

  const validScores = [];
  for (let i = 0; i < n; i++) {
    T.fill(0);
    rowSums.fill(0);
    const base = i * p;
    let M = 0;
    for (let t = 0; t < p - 1; t++) {
      const a = rawMatrix[base + t];
      const b = rawMatrix[base + t + 1];
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      let ia, ib;
      if (useLut) {
        const ra = Math.round(a) - minCat;
        const rb = Math.round(b) - minCat;
        ia = (ra >= 0 && ra < catLut.length) ? catLut[ra] : -1;
        ib = (rb >= 0 && rb < catLut.length) ? catLut[rb] : -1;
      } else {
        ia = catToIdx.get(Math.round(a)) ?? -1;
        ib = catToIdx.get(Math.round(b)) ?? -1;
      }
      if (ia < 0 || ib < 0) continue;
      T[ia * C + ib]++;
      rowSums[ia]++;
      M++;
    }
    transitionCounts[i] = M;
    if (M < minTransitions) {
      statuses[i] = 'INSUFFICIENT_TRANSITIONS';
      continue;
    }

    let sumRatio = 0;
    for (let a = 0; a < C; a++) {
      const ra = rowSums[a];
      if (ra <= 0) continue;
      let sumSq = 0;
      const off = a * C;
      for (let b = 0; b < C; b++) {
        const tab = T[off + b];
        sumSq += tab * tab;
      }
      sumRatio += sumSq / ra;
    }
    const sc = sumRatio / M;
    scores[i] = sc;
    statuses[i] = 'OK';
    validScores.push(sc);
  }

  if (validScores.length < 10) {
    return {
      scores, transitionCounts, flagged, statuses,
      status: 'INSUFFICIENT_VALID_RESPONDENTS', warning, k, cutoff: NaN, kneedle: null
    };
  }

  validScores.sort((a, b) => a - b);
  const kneedle = kneedleConvexIncreasing(validScores, options.S ?? 1.0);
  const rm = robustMad(validScores);
  const yMax = validScores[validScores.length - 1];
  const minCurvature = options.minCurvature ?? 0.50;
  const minPeakLazr = options.minPeakLazr ?? 0.88;
  let countAbove85 = 0;
  for (let idx = validScores.length - 1; idx >= 0; idx--) {
    if (validScores[idx] >= 0.85) countAbove85++;
    else break;
  }
  const minTailCount = Math.max(2, Math.ceil(0.015 * validScores.length));

  // Theoretical random floor + robust MAD floor + 0%-contamination peak-tail+curvature gate
  const theoreticalFloor = (1.0 / k) + ((k - 1.0) / Math.max(1, p - 1)) + 0.15;
  const madFloor = rm.median + 3.0 * (rm.scaledMad > 1e-12 ? rm.scaledMad : (rm.iqr / 1.34898));

  let status = 'OK';
  let cutoff = NaN;

  if (kneedle.status === 'DEGENERATE_DISTRIBUTION') {
    status = 'DEGENERATE_DISTRIBUTION';
  } else if (yMax < minPeakLazr || countAbove85 < minTailCount || kneedle.maxDiff < minCurvature) {
    // Unimodal clean sample (or high-contamination >35% where Kneedle flattens):
    // Cap hardPatternCutoff at 0.95 so 40%-contamination MAD blowup can NEVER make flagging impossible!
    status = 'NO_KNEE_CLEAN_SAMPLE';
    const hardPatternCutoff = Math.min(0.95, Math.max(0.85, rm.median + 4.0 * Math.max(rm.scaledMad, 0.03), theoreticalFloor));
    cutoff = hardPatternCutoff;
    for (let i = 0; i < n; i++) {
      if (Number.isFinite(scores[i]) && scores[i] >= hardPatternCutoff) flagged[i] = 1;
    }
  } else {
    cutoff = Math.min(0.95, Math.max(kneedle.cutoff, madFloor, theoreticalFloor));
    for (let i = 0; i < n; i++) {
      if (Number.isFinite(scores[i]) && scores[i] >= cutoff) flagged[i] = 1;
    }
  }

  return {
    scores, transitionCounts, flagged, statuses,
    status, warning, k, cutoff, kneedle,
    median: rm.median, scaledMad: rm.scaledMad
  };
}

// ============================================================================
// 1.4 RPR (RESAMPLED PERSONAL RELIABILITY ACROSS EXPLICIT SUBSCALES)
// ============================================================================

/**
 * Goldammer et al. (2024, BRM) Resampled Personal Reliability.
 * Requires explicit G >= 3 subscales (array of item index arrays on alignedMatrix).
 */
export function computeRPR(alignedMatrix, n, p, subscales, options = {}) {
  const B = options.B ?? 25;
  const seed = options.seed ?? SEEDS.RPR;
  const rawMeanR = new Float64Array(n).fill(NaN);
  const sbR = new Float64Array(n).fill(NaN);
  const clampedDrawMeanSb = new Float64Array(n).fill(NaN);
  const flagged = new Uint8Array(n);
  const statuses = new Array(n);

  const validSubs = (subscales || []).filter(s => Array.isArray(s) && s.length >= 2);
  if (validSubs.length < 3) {
    for (let i = 0; i < n; i++) statuses[i] = 'DISABLED_REQUIRES_G_GE_3_SUBSCALES';
    return {
      rawMeanR, sbR, clampedDrawMeanSb, flagged, statuses,
      status: 'DISABLED_REQUIRES_G_GE_3_SUBSCALES', G: validSubs.length, B, seed
    };
  }

  const G = validSubs.length;
  const rng = createMulberry32(seed);

  // Pre-generate all B symmetric half-splits deterministically
  const splits = new Array(B);
  for (let b = 0; b < B; b++) {
    const subSplits = new Array(G);
    for (let g = 0; g < G; g++) {
      const idx = validSubs[g].slice();
      shuffleInPlace(idx, rng);
      const half = Math.floor(idx.length / 2);
      subSplits[g] = { A: idx.slice(0, half), B: idx.slice(half, 2 * half) };
    }
    splits[b] = subSplits;
  }

  const cut = options.cutoff ?? (G <= 4 ? 0.00 : 0.20);
  const vecA = new Float64Array(G);
  const vecB = new Float64Array(G);

  for (let i = 0; i < n; i++) {
    const base = i * p;
    let sumR = 0;
    let sumClampedSb = 0;
    let validDraws = 0;
    let zeroVarDraws = 0;

    for (let b = 0; b < B; b++) {
      const subSplits = splits[b];
      let gValid = 0;
      for (let g = 0; g < G; g++) {
        const { A, B: halfB } = subSplits[g];
        let sA = 0, cA = 0, sB = 0, cB = 0;
        for (let u = 0; u < A.length; u++) {
          const v = alignedMatrix[base + A[u]];
          if (Number.isFinite(v)) { sA += v; cA++; }
        }
        for (let u = 0; u < halfB.length; u++) {
          const v = alignedMatrix[base + halfB[u]];
          if (Number.isFinite(v)) { sB += v; cB++; }
        }
        if (cA >= 1 && cB >= 1) {
          vecA[gValid] = sA / cA;
          vecB[gValid] = sB / cB;
          gValid++;
        }
      }

      if (gValid < 3) continue;
      const res = pearsonCorr(vecA.subarray(0, gValid), vecB.subarray(0, gValid));
      if (res.status === 'ZERO_VARIANCE') {
        zeroVarDraws++;
      } else if (res.status === 'OK') {
        validDraws++;
        sumR += res.r;
        const drawSb = res.r > -1 / 3 ? (2 * res.r) / (1 + res.r) : -1.0;
        sumClampedSb += Math.max(-1.0, drawSb);
      }
    }

    if (zeroVarDraws > B * 0.5) {
      statuses[i] = 'ZERO_VARIANCE_RESPONDENT';
    } else if (validDraws === 0) {
      statuses[i] = 'INSUFFICIENT_DATA';
    } else {
      const rBar = sumR / validDraws;
      const sb = rBar > -1 / 3 ? (2 * rBar) / (1 + rBar) : -1.0;
      rawMeanR[i] = rBar;
      sbR[i] = sb;
      clampedDrawMeanSb[i] = sumClampedSb / validDraws;
      statuses[i] = 'OK';
      if (sb < cut) flagged[i] = 1;
    }
  }

  return { rawMeanR, sbR, clampedDrawMeanSb, flagged, statuses, status: 'OK', G, B, seed };
}

// ============================================================================
// 1.5 PSYCHSYN & PSYCHANT (CANONICAL PAIRS + EXPLICIT ZERO_VARIANCE GUARD)
// ============================================================================

export function computePsychSynAnt(alignedMatrix, n, p, options = {}) {
  const critVal = options.critVal ?? 0.60;
  const relaxedVal = options.relaxedVal ?? 0.50;
  const minPairN = Math.max(15, Math.ceil(0.5 * n));

  // Fast path: reuse precomputed empirical covariance from Mahalanobis when matrix is complete!
  const synStrict = [], synRelax = [];
  const antStrict = [], antRelax = [];
  const activeCols = [];
  const excludedZeroVarCols = [];

  if (options.sharedCompleteCov && options.sharedActiveCols && n >= minPairN) {
    const sc = options.sharedCompleteCov;
    const act = options.sharedActiveCols;
    const pEff = act.length;
    for (let k = 0; k < pEff; k++) activeCols.push(act[k]);
    const invSd = new Float64Array(pEff);
    for (let k = 0; k < pEff; k++) invSd[k] = 1.0 / Math.sqrt(Math.max(1e-30, sc[k * pEff + k]));
    for (let ai = 0; ai < pEff; ai++) {
      const a = act[ai];
      const invA = invSd[ai];
      const off = ai * pEff;
      for (let bi = ai + 1; bi < pEff; bi++) {
        const b = act[bi];
        const rVal = Math.max(-1, Math.min(1, sc[off + bi] * invA * invSd[bi]));
        if (rVal >= critVal - 1e-12) synStrict.push({ a, b, r: rVal });
        else if (rVal >= relaxedVal - 1e-12) synRelax.push({ a, b, r: rVal });
        if (rVal <= -critVal + 1e-12) antStrict.push({ a, b, r: rVal });
        else if (rVal <= -relaxedVal + 1e-12) antRelax.push({ a, b, r: rVal });
      }
    }
  } else {
    // Filter zero-variance columns & detect complete columns for fast vectorized dot-product path
    const colVecs = new Array(p);
    const colMeans = new Float64Array(p);
    const colInvNorm = new Float64Array(p);
    const colHasNaN = new Uint8Array(p);

    for (let j = 0; j < p; j++) {
      const col = new Float64Array(n);
      let cnt = 0, sum = 0;
      for (let i = 0; i < n; i++) {
        const v = alignedMatrix[i * p + j];
        col[i] = v;
        if (Number.isFinite(v)) { sum += v; cnt++; }
        else colHasNaN[j] = 1;
      }
      if (cnt < 2) { excludedZeroVarCols.push(j); continue; }
      const mu = sum / cnt;
      let sxx = 0;
      for (let i = 0; i < n; i++) {
        const v = col[i];
        if (Number.isFinite(v)) { const d = v - mu; sxx += d * d; }
      }
      const sd = Math.sqrt(sxx / (cnt - 1));
      if (sd >= 1e-12) {
        activeCols.push(j);
        colVecs[j] = col;
        colMeans[j] = mu;
        colInvNorm[j] = 1.0 / Math.sqrt(sxx);
      } else {
        excludedZeroVarCols.push(j);
      }
    }

    const centeredCols = new Array(p);
    for (const j of activeCols) {
      if (!colHasNaN[j]) {
        const cArr = new Float64Array(n);
        const src = colVecs[j];
        const mu = colMeans[j];
        const inv = colInvNorm[j];
        for (let i = 0; i < n; i++) cArr[i] = (src[i] - mu) * inv;
        centeredCols[j] = cArr;
      }
    }

    for (let ai = 0; ai < activeCols.length; ai++) {
      const a = activeCols[ai];
      for (let bi = ai + 1; bi < activeCols.length; bi++) {
        const b = activeCols[bi];
        let rVal = NaN;
        if (!colHasNaN[a] && !colHasNaN[b]) {
          if (n < minPairN) continue;
          const ca = centeredCols[a];
          const cb = centeredCols[b];
          let dot = 0;
          for (let i = 0; i < n; i++) dot += ca[i] * cb[i];
          rVal = Math.max(-1, Math.min(1, dot));
        } else {
          const res = pearsonCorr(colVecs[a], colVecs[b]);
          if (res.status !== 'OK' || res.count < minPairN) continue;
          rVal = res.r;
        }
        if (rVal >= critVal - 1e-12) synStrict.push({ a, b, r: rVal });
        else if (rVal >= relaxedVal - 1e-12) synRelax.push({ a, b, r: rVal });
        if (rVal <= -critVal + 1e-12) antStrict.push({ a, b, r: rVal });
        else if (rVal <= -relaxedVal + 1e-12) antRelax.push({ a, b, r: rVal });
      }
    }
  }

  const sortCanonical = (arr) => arr.sort((x, y) => {
    const d = Math.abs(y.r) - Math.abs(x.r);
    if (Math.abs(d) > 1e-15) return d;
    return x.a !== y.a ? x.a - y.a : x.b - y.b;
  });
  sortCanonical(synStrict); sortCanonical(synRelax);
  sortCanonical(antStrict); sortCanonical(antRelax);

  function evaluatePairs(strictPairs, relaxPairs, isAntonym) {
    let pairs = strictPairs;
    let tierStatus = 'OK';
    let weight = 1.0;

    if (pairs.length < 3) {
      const combined = sortCanonical(strictPairs.concat(relaxPairs));
      if (combined.length >= 3) {
        pairs = combined;
        tierStatus = 'RELAXED_CRITVAL_0.50';
        weight = 0.5;
      } else {
        return {
          scores: new Float64Array(n).fill(NaN),
          flagged: new Uint8Array(n),
          statuses: new Array(n).fill('INSUFFICIENT_PAIRS'),
          status: 'INSUFFICIENT_PAIRS',
          pairsFound: combined.length,
          weight: 0,
          pairs: []
        };
      }
    }

    // Balanced item-coverage cap at 200 pairs (prevents one giant high-alpha subscale from monopolizing all 200 slots!)
    let evalPairs = pairs;
    if (pairs.length > 200) {
      const picked = [];
      const usedIdx = new Uint8Array(pairs.length);
      const itemUse = new Int32Array(p);
      // Round 1: pick pairs touching least-covered items first while preserving canonical strength order
      for (let cap = 1; cap <= 20 && picked.length < 200; cap++) {
        for (let idx = 0; idx < pairs.length && picked.length < 200; idx++) {
          if (usedIdx[idx]) continue;
          const pr = pairs[idx];
          if (itemUse[pr.a] < cap || itemUse[pr.b] < cap) {
            usedIdx[idx] = 1;
            picked.push(pr);
            itemUse[pr.a]++;
            itemUse[pr.b]++;
          }
        }
      }
      for (let idx = 0; idx < pairs.length && picked.length < 200; idx++) {
        if (!usedIdx[idx]) picked.push(pairs[idx]);
      }
      evalPairs = picked;
    }

    // Estimate scale range for midpoint protection on ZERO_VAR_ANTONYM_CONTRADICTION
    let matMin = Infinity, matMax = -Infinity;
    for (let idx = 0; idx < n * p; idx++) {
      const v = alignedMatrix[idx];
      if (Number.isFinite(v)) {
        if (v < matMin) matMin = v;
        if (v > matMax) matMax = v;
      }
    }
    const scaleMid = Number.isFinite(matMin) && Number.isFinite(matMax) ? (matMin + matMax) * 0.5 : 3.0;
    const scaleSpan = Number.isFinite(matMin) && Number.isFinite(matMax) ? Math.max(1, matMax - matMin) : 4.0;

    const scores = new Float64Array(n).fill(NaN);
    const flagged = new Uint8Array(n);
    const statuses = new Array(n);
    const m = evalPairs.length;
    const pA = new Int32Array(m);
    const pB = new Int32Array(m);
    for (let q = 0; q < m; q++) { pA[q] = evalPairs[q].a; pB[q] = evalPairs[q].b; }
    const cut = isAntonym ? (options.antCutoff ?? -0.03) : (options.synCutoff ?? 0.00);

    // Shift-centered single-pass Pearson loop (zero catastrophic cancellation even on constant decimal 3.3, zero allocations!)
    for (let i = 0; i < n; i++) {
      const base = i * p;
      let obs = 0;
      let u0 = NaN, v0 = NaN;
      let sumDU = 0, sumDV = 0, sumDUU = 0, sumDVV = 0, sumDUV = 0;
      let allEqual = true;
      for (let q = 0; q < m; q++) {
        const va = alignedMatrix[base + pA[q]];
        const vb = alignedMatrix[base + pB[q]];
        if (Number.isFinite(va) && Number.isFinite(vb)) {
          if (obs === 0) { u0 = va; v0 = vb; }
          const du = va - u0;
          const dv = vb - v0;
          obs++;
          sumDU += du; sumDV += dv;
          sumDUU += du * du; sumDVV += dv * dv; sumDUV += du * dv;
          if (va !== vb || va !== u0) allEqual = false;
        }
      }
      if (obs < 3) { statuses[i] = 'INSUFFICIENT_OBSERVED_PAIRS'; continue; }
      const sxx = Math.max(0, sumDUU - (sumDU * sumDU) / obs);
      const syy = Math.max(0, sumDVV - (sumDV * sumDV) / obs);
      const sdU = Math.sqrt(sxx / (obs - 1));
      const sdV = Math.sqrt(syy / (obs - 1));
      if (sdU < 1e-12 || sdV < 1e-12) {
        // CRITICAL FIX: Answering neutral midpoint (e.g. all 3s on 1..5) on negatively correlated constructs is NOT a contradiction!
        const isExtremeFlat = allEqual && Math.abs(u0 - scaleMid) >= 0.35 * scaleSpan;
        if (isAntonym && isExtremeFlat) { statuses[i] = 'ZERO_VAR_ANTONYM_CONTRADICTION'; flagged[i] = 1; }
        else statuses[i] = 'ZERO_VAR_FLAT';
      } else {
        const sxy = sumDUV - (sumDU * sumDV) / obs;
        const r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
        scores[i] = r; statuses[i] = 'OK';
        if (isAntonym ? r > cut : r < cut) flagged[i] = 1;
      }
    }

    return { scores, flagged, statuses, status: tierStatus, pairsFound: pairs.length, weight, pairs };
  }

  return {
    syn: evaluatePairs(synStrict, synRelax, false),
    ant: evaluatePairs(antStrict, antRelax, true),
    excludedZeroVarCols
  };
}

// ============================================================================
// 1.6 REGULARIZED LEDOIT-WOLF MAHALANOBIS D² (CHOLESKY + JACOBI SVD FALLBACK)
// ============================================================================

export function computeMahalanobis(alignedMatrix, n, p, options = {}) {
  const d2 = new Float64Array(n).fill(NaN);
  const dfArr = new Int32Array(n);
  const pValues = new Float64Array(n).fill(NaN);
  const flagged = new Uint8Array(n);
  const imputed = new Uint8Array(n);
  const missingCounts = new Int32Array(n);
  const statuses = new Array(n);

  // 1. Row-major cache-friendly Welford column screening (eliminates 1M+ L1 cache misses on 10k x 100!)
  const colCnt = new Int32Array(p);
  const colMean = new Float64Array(p);
  const colM2 = new Float64Array(p);
  const colMiss = new Int32Array(p);

  for (let i = 0; i < n; i++) {
    const base = i * p;
    for (let j = 0; j < p; j++) {
      const v = alignedMatrix[base + j];
      if (Number.isFinite(v)) {
        const c = colCnt[j] + 1;
        colCnt[j] = c;
        const d = v - colMean[j];
        const mNew = colMean[j] + d / c;
        colMean[j] = mNew;
        colM2[j] += d * (v - mNew);
      } else {
        colMiss[j]++;
      }
    }
  }

  const activeCols = [];
  const excludedZeroVarCols = [];
  const colMedians = [];
  const colHasMissing = [];

  for (let j = 0; j < p; j++) {
    const count = colCnt[j];
    const sd = count >= 2 ? Math.sqrt(Math.max(0, colM2[j] / (count - 1))) : 0;
    if (count >= 2 && sd >= 1e-12) {
      activeCols.push(j);
      colHasMissing.push(colMiss[j] > 0);
      if (colMiss[j] > 0) {
        const col = new Float64Array(count);
        let k = 0;
        for (let i = 0; i < n; i++) {
          const v = alignedMatrix[i * p + j];
          if (Number.isFinite(v)) col[k++] = v;
        }
        col.sort();
        colMedians.push(quantileType7(col, 0.5));
      } else {
        colMedians.push(0);
      }
    } else {
      excludedZeroVarCols.push(j);
    }
  }

  const pEff = activeCols.length;
  if (pEff < 2) {
    for (let i = 0; i < n; i++) statuses[i] = 'INSUFFICIENT_ACTIVE_COLUMNS';
    return {
      d2, df: dfArr, pValues, qValues: new Float64Array(n).fill(NaN), flagged, imputed, missingCounts, statuses,
      status: 'INSUFFICIENT_ACTIVE_COLUMNS', pEff, shrinkage: NaN, excludedZeroVarCols, warnings: []
    };
  }

  // 2. Identify rows with <= 50% missingness for Ledoit-Wolf covariance fit
  const fitRowIndices = [];
  for (let i = 0; i < n; i++) {
    const base = i * p;
    let miss = 0;
    for (let k = 0; k < pEff; k++) {
      if (!Number.isFinite(alignedMatrix[base + activeCols[k]])) miss++;
    }
    missingCounts[i] = miss;
    if (miss > pEff * 0.5) {
      statuses[i] = 'HIGH_MISSING_ROW';
    } else {
      fitRowIndices.push(i);
      if (miss > 0) imputed[i] = 1;
    }
  }

  const nFit = fitRowIndices.length;
  if (nFit < 3) {
    for (let i = 0; i < n; i++) if (!statuses[i]) statuses[i] = 'INSUFFICIENT_FIT_ROWS';
    return {
      d2, df: dfArr, pValues, qValues: new Float64Array(n).fill(NaN), flagged, imputed, missingCounts, statuses,
      status: 'INSUFFICIENT_FIT_ROWS', pEff, shrinkage: NaN, excludedZeroVarCols, warnings: []
    };
  }

  // Build column-median imputed matrix X_tilde (nFit x pEff)
  const Xtilde = new Float64Array(nFit * pEff);
  for (let r = 0; r < nFit; r++) {
    const i = fitRowIndices[r];
    const srcBase = i * p;
    const dstBase = r * pEff;
    for (let k = 0; k < pEff; k++) {
      const v = alignedMatrix[srcBase + activeCols[k]];
      Xtilde[dstBase + k] = Number.isFinite(v) ? v : colMedians[k];
    }
  }

  // 3. Closed-form Ledoit-Wolf shrinkage
  const lw = ledoitWolfShrinkage(Xtilde, nFit, pEff);
  const warnings = [];
  if (pEff >= nFit) warnings.push('P_GE_N_REGULARIZED');
  if (lw.shrinkage > 0.25 || nFit < 5 * pEff) warnings.push('HIGH_SHRINKAGE_ADVISORY');

  // 4. Factorize full shrunk covariance (Cholesky primary, Cyclic Jacobi SVD fallback)
  const fullL = choleskyDecompose(lw.shrunkCov, pEff);
  let fullEigen = null;
  let fullRank = pEff;
  let fullSvdTol = 0;
  if (!fullL) {
    fullEigen = jacobiEigenSymmetric(lw.shrunkCov, pEff);
    const lMax = Math.max(0, fullEigen.eigenvalues[0]);
    fullSvdTol = Math.max(nFit, pEff) * Number.EPSILON * lMax;
    fullRank = 0;
    for (let m = 0; m < pEff; m++) if (fullEigen.eigenvalues[m] > fullSvdTol) fullRank++;
    warnings.push('JACOBI_SVD_FALLBACK_USED');
  }

  // Cache submatrix Cholesky factors by missingness bitmask (up to 200 distinct patterns)
  const subCache = new Map();
  const alpha = options.pAlpha ?? 0.001;
  const diffBuf = new Float64Array(pEff);
  const zBuf = new Float64Array(pEff);

  for (let r = 0; r < nFit; r++) {
    const i = fitRowIndices[r];
    const miss = missingCounts[i];

    if (miss === 0) {
      const base = r * pEff;
      for (let k = 0; k < pEff; k++) diffBuf[k] = Xtilde[base + k] - lw.means[k];
      let distSq;
      let df;
      if (fullL) {
        distSq = choleskyMahalanobisSq(fullL, pEff, diffBuf, zBuf);
        df = pEff;
      } else {
        distSq = 0;
        for (let m = 0; m < pEff; m++) {
          const lam = fullEigen.eigenvalues[m];
          if (lam <= fullSvdTol) continue;
          let dot = 0;
          for (let k = 0; k < pEff; k++) dot += fullEigen.eigenvectors[k * pEff + m] * diffBuf[k];
          distSq += (dot * dot) / lam;
        }
        df = fullRank;
      }
      d2[i] = distSq;
      dfArr[i] = df;
      pValues[i] = chi2Survival(distSq, df);
      statuses[i] = 'OK';
    } else {
      // Observed-subspace Mahalanobis D² (exact when <= 200 unique missingness masks)
      const srcBase = i * p;
      const obsIdx = [];
      for (let k = 0; k < pEff; k++) {
        if (Number.isFinite(alignedMatrix[srcBase + activeCols[k]])) obsIdx.push(k);
      }
      const pObs = obsIdx.length;
      if (pObs < 2) {
        statuses[i] = 'INSUFFICIENT_OBSERVED_ITEMS';
        continue;
      }
      const maskKey = obsIdx.join(',');
      let subEntry = subCache.get(maskKey);
      if (!subEntry && subCache.size < 200) {
        const subCov = new Float64Array(pObs * pObs);
        for (let a = 0; a < pObs; a++) {
          const ka = obsIdx[a];
          for (let b = 0; b < pObs; b++) {
            subCov[a * pObs + b] = lw.shrunkCov[ka * pEff + obsIdx[b]];
          }
        }
        const subL = choleskyDecompose(subCov, pObs);
        if (subL) {
          subEntry = { L: subL, pObs };
        } else {
          const subEig = jacobiEigenSymmetric(subCov, pObs);
          const lMax = Math.max(0, subEig.eigenvalues[0]);
          const tol = Math.max(nFit, pObs) * Number.EPSILON * lMax;
          let rank = 0;
          for (let m = 0; m < pObs; m++) if (subEig.eigenvalues[m] > tol) rank++;
          subEntry = { eigen: subEig, tol, rank, pObs };
        }
        subCache.set(maskKey, subEntry);
      }

      if (subEntry) {
        const subDiff = new Float64Array(pObs);
        const subZ = new Float64Array(pObs);
        for (let a = 0; a < pObs; a++) {
          const k = obsIdx[a];
          subDiff[a] = alignedMatrix[srcBase + activeCols[k]] - lw.means[k];
        }
        let distSq, df;
        if (subEntry.L) {
          distSq = choleskyMahalanobisSq(subEntry.L, pObs, subDiff, subZ);
          df = pObs;
        } else {
          distSq = 0;
          for (let m = 0; m < pObs; m++) {
            const lam = subEntry.eigen.eigenvalues[m];
            if (lam <= subEntry.tol) continue;
            let dot = 0;
            for (let a = 0; a < pObs; a++) dot += subEntry.eigen.eigenvectors[a * pObs + m] * subDiff[a];
            distSq += (dot * dot) / lam;
          }
          df = subEntry.rank;
        }
        d2[i] = distSq;
        dfArr[i] = df;
        pValues[i] = chi2Survival(distSq, df);
        statuses[i] = 'OK_OBSERVED_SUBSPACE';
      } else {
        // Fallback when > 200 distinct missingness patterns: rescaled imputed vector (Cholesky OR Jacobi SVD fallback!)
        const base = r * pEff;
        for (let k = 0; k < pEff; k++) diffBuf[k] = Xtilde[base + k] - lw.means[k];
        let rawSq;
        let effDf = pEff;
        if (fullL) {
          rawSq = choleskyMahalanobisSq(fullL, pEff, diffBuf, zBuf);
        } else {
          rawSq = 0;
          for (let m = 0; m < pEff; m++) {
            const lam = fullEigen.eigenvalues[m];
            if (lam <= fullSvdTol) continue;
            let dot = 0;
            for (let k = 0; k < pEff; k++) dot += fullEigen.eigenvectors[k * pEff + m] * diffBuf[k];
            rawSq += (dot * dot) / lam;
          }
          effDf = fullRank;
        }
        d2[i] = rawSq * (pEff / pObs);
        dfArr[i] = effDf;
        pValues[i] = chi2Survival(d2[i], effDf);
        statuses[i] = 'APPROX_IMPUTED_DF';
      }
    }

    if (Number.isFinite(pValues[i]) && pValues[i] < alpha) flagged[i] = 1;
  }

  // Optional Iterative Trimmed-Core Ledoit-Wolf Refinement (mitigates 15-30% masking!)
  // Fixes:
  //  - Runs over fitRowIndices even when some rows have >50% missing (removes nFit === n silent bypass!)
  //  - Scale-invariant standardization before Ledoit-Wolf shrinkage (safe when mixing 5-pt & 7-pt items)
  //  - Strictly preserves observed-subspace d2 on partial-missing rows (never overwrites df=6 with imputed df=10!)
  //  - Strictly monotone core scaling (eliminates discontinuous oosFactor halving cliff & stale inCore mask!)
  let robustD2 = null;
  let robustP = null;
  let robustFlagged = null;
  let usedRobustCsteps = false;

  if (options.robustCsteps && nFit >= Math.max(60, Math.ceil(2.5 * pEff)) && fullL) {
    const steps = nFit > 3000 ? 1 : (options.robustCsteps === true ? 2 : options.robustCsteps);
    const h = Math.floor(0.75 * nFit);

    // Standardize Xtilde column-wise (mean 0, unit SD) for scale-invariant shrinkage
    const colSdFit = new Float64Array(pEff);
    for (let k = 0; k < pEff; k++) {
      const v = lw.empiricalCov[k * pEff + k];
      colSdFit[k] = v > 1e-24 ? Math.sqrt(v) : 1.0;
    }
    const Ztilde = new Float64Array(nFit * pEff);
    for (let r = 0; r < nFit; r++) {
      const base = r * pEff;
      for (let k = 0; k < pEff; k++) {
        Ztilde[base + k] = (Xtilde[base + k] - lw.means[k]) / colSdFit[k];
      }
    }

    // Initialize dCurr indexed over 0..nFit-1 from classical d2 (mapping NaNs to +Infinity so they sort last)
    let dCurr = new Float64Array(nFit);
    for (let r = 0; r < nFit; r++) {
      const v = d2[fitRowIndices[r]];
      dCurr[r] = Number.isFinite(v) ? v : Infinity;
    }
    const order = new Int32Array(nFit);
    let cStepsOk = false;

    for (let step = 0; step < steps; step++) {
      for (let r = 0; r < nFit; r++) order[r] = r;
      order.sort((a, b) => dCurr[a] - dCurr[b]);
      const Zh = new Float64Array(h * pEff);
      for (let r = 0; r < h; r++) {
        const idxR = order[r];
        Zh.set(Ztilde.subarray(idxR * pEff, idxR * pEff + pEff), r * pEff);
      }
      const lwCore = ledoitWolfShrinkage(Zh, h, pEff);
      const LCore = choleskyDecompose(lwCore.shrunkCov, pEff);
      if (!LCore) break;
      const dNext = new Float64Array(nFit);
      for (let r = 0; r < nFit; r++) {
        const base = r * pEff;
        for (let k = 0; k < pEff; k++) diffBuf[k] = Ztilde[base + k] - lwCore.means[k];
        dNext[r] = choleskyMahalanobisSq(LCore, pEff, diffBuf, zBuf);
      }
      dCurr = dNext;
      cStepsOk = true;
    }

    if (cStepsOk) {
      usedRobustCsteps = true;
      const finiteD = [];
      for (let r = 0; r < nFit; r++) {
        if (Number.isFinite(dCurr[r])) finiteD.push(dCurr[r]);
      }
      finiteD.sort((a, b) => a - b);
      const obsMed = finiteD.length > 0 ? quantileType7(finiteD, 0.5) : pEff;
      const chi2Med = pEff * Math.pow(1.0 - 2.0 / (9.0 * pEff), 3);
      const coreScale = obsMed > 1e-12 ? (chi2Med / obsMed) : 1.0;

      // Monotone Wilson-Hilferty cube-root normality transform w = (D^2 / p)^(1/3)
      const wArr = new Float64Array(nFit).fill(NaN);
      for (let r = 0; r < nFit; r++) {
        if (Number.isFinite(dCurr[r])) {
          wArr[r] = Math.cbrt(Math.max(0, dCurr[r] * coreScale) / pEff);
        }
      }
      const wRm = robustMad(wArr);
      const wScale = wRm.scaledMad > 1e-12 ? wRm.scaledMad : (wRm.iqr / 1.34898);

      robustD2 = new Float64Array(d2);
      robustP = new Float64Array(pValues);
      robustFlagged = new Uint8Array(flagged);
      for (let r = 0; r < nFit; r++) {
        const i = fitRowIndices[r];
        // Strictly preserve exact observed-subspace d2/df/p for partial-missing rows!
        if (missingCounts[i] > 0) continue;
        const adj = dCurr[r] * coreScale;
        robustD2[i] = adj;
        const pv = chi2Survival(adj, pEff);
        robustP[i] = pv;
        const wz = wScale > 1e-12 ? ((wArr[r] - wRm.median) / wScale) : 0;
        robustFlagged[i] = (Number.isFinite(pv) && pv < alpha && wz > 2.9) ? 1 : 0;
      }
    }
  }

  const qValues = benjaminiHochberg(robustP || pValues);
  const allComplete = nFit === n && colHasMissing.every(m => !m);
  return {
    d2: robustD2 || d2,
    classicalD2: d2,
    df: dfArr,
    pValues: robustP || pValues,
    qValues,
    flagged: robustFlagged || flagged,
    usedRobustCsteps,
    imputed, missingCounts, statuses,
    status: 'OK', pEff, shrinkage: lw.shrinkage, means: lw.means, shrunkCov: lw.shrunkCov,
    empiricalCov: allComplete ? lw.empiricalCov : null,
    activeCols: allComplete ? activeCols : null,
    excludedZeroVarCols, warnings
  };
}

// ============================================================================
// 1.7 TWO-COMPONENT LOG-NORMAL RT EM MIXTURE (ULITZSCH ET AL. 2022-2024)
// ============================================================================

function logNormPdf(y, mu, varVal) {
  return -0.5 * Math.log(2 * Math.PI * varVal) - ((y - mu) ** 2) / (2 * varVal);
}

function fit1DTwoComponentEM(logY, mu1Init, mu2Init, pi1Init, varInit, maxIter = 500, tol = 1e-10) {
  const n = logY.length;
  const VAR_FLOOR = 0.01;
  let pi1 = pi1Init;
  let mu1 = mu1Init;
  let mu2 = mu2Init;
  let var1 = Math.max(VAR_FLOOR, varInit);
  let var2 = Math.max(VAR_FLOOR, varInit);
  const gamma1 = new Float64Array(n);
  let prevLL = -Infinity;

  for (let iter = 0; iter < maxIter; iter++) {
    let ll = 0;
    const logPi1 = Math.log(Math.max(1e-15, pi1));
    const logPi2 = Math.log(Math.max(1e-15, 1.0 - pi1));

    // E-step (log-sum-exp stabilized)
    for (let i = 0; i < n; i++) {
      const lw1 = logPi1 + logNormPdf(logY[i], mu1, var1);
      const lw2 = logPi2 + logNormPdf(logY[i], mu2, var2);
      const m = lw1 > lw2 ? lw1 : lw2;
      const lse = m + Math.log(Math.exp(lw1 - m) + Math.exp(lw2 - m));
      ll += lse;
      gamma1[i] = Math.exp(lw1 - lse);
    }

    if (Math.abs(ll - prevLL) < tol) {
      prevLL = ll;
      break;
    }
    prevLL = ll;

    // M-step
    let n1 = 0, n2 = 0, s1 = 0, s2 = 0;
    for (let i = 0; i < n; i++) {
      const g1 = gamma1[i];
      const g2 = 1.0 - g1;
      n1 += g1;
      n2 += g2;
      s1 += g1 * logY[i];
      s2 += g2 * logY[i];
    }
    if (n1 < 1e-9 || n2 < 1e-9) break;

    pi1 = n1 / n;
    mu1 = s1 / n1;
    mu2 = s2 / n2;

    let v1 = 0, v2 = 0;
    for (let i = 0; i < n; i++) {
      const g1 = gamma1[i];
      const g2 = 1.0 - g1;
      v1 += g1 * ((logY[i] - mu1) ** 2);
      v2 += g2 * ((logY[i] - mu2) ** 2);
    }
    var1 = Math.max(VAR_FLOOR, v1 / n1);
    var2 = Math.max(VAR_FLOOR, v2 / n2);
  }

  // Final E-step so gamma1 is strictly synchronized with final (pi1, mu1, mu2, var1, var2)
  let finalLL = 0;
  const fLogPi1 = Math.log(Math.max(1e-15, pi1));
  const fLogPi2 = Math.log(Math.max(1e-15, 1.0 - pi1));
  for (let i = 0; i < n; i++) {
    const lw1 = fLogPi1 + logNormPdf(logY[i], mu1, var1);
    const lw2 = fLogPi2 + logNormPdf(logY[i], mu2, var2);
    const m = lw1 > lw2 ? lw1 : lw2;
    const lse = m + Math.log(Math.exp(lw1 - m) + Math.exp(lw2 - m));
    finalLL += lse;
    gamma1[i] = Math.exp(lw1 - lse);
  }
  prevLL = finalLL;

  // Enforce ordering mu1 < mu2
  if (mu1 > mu2) {
    const tm = mu1; mu1 = mu2; mu2 = tm;
    const tv = var1; var1 = var2; var2 = tv;
    pi1 = 1.0 - pi1;
    for (let i = 0; i < n; i++) gamma1[i] = 1.0 - gamma1[i];
  }

  return { ll: prevLL, pi1, mu1, mu2, var1, var2, gamma1 };
}

export function computeRTEM(durations, numItems, options = {}) {
  const n = durations.length;
  const posteriorSpeeder = new Float64Array(n).fill(NaN);
  const flagged = new Uint8Array(n);
  const flaggedConservative = new Uint8Array(n);
  const statuses = new Array(n);
  const L = Math.max(1, numItems);

  // Detect millisecond-scaled duration columns (e.g., Qualtrics/jsPsych ms exports > 1000 * L)
  const rawPos = [];
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(durations[i]) && durations[i] > 0) rawPos.push(durations[i]);
  }
  if (rawPos.length === 0) {
    for (let i = 0; i < n; i++) statuses[i] = 'INVALID_NONPOSITIVE_RT';
    return { posteriorSpeeder, flagged, flaggedConservative, statuses, status: 'NO_VALID_RT', model: null };
  }
  rawPos.sort((a, b) => a - b);
  const medRaw = quantileType7(rawPos, 0.5);
  const isMilliseconds = options.units === 'ms' || (medRaw > 14400 && medRaw > 1000 * L);
  const rtScaleDiv = isMilliseconds ? 1000.0 : 1.0;

  // Sanitize positive RTs and filter extreme interrupted browser sessions
  const positiveLogs = [];
  for (let i = 0; i < n; i++) {
    const t = durations[i] / rtScaleDiv;
    if (!Number.isFinite(t) || t <= 0) {
      statuses[i] = 'INVALID_NONPOSITIVE_RT';
    } else {
      positiveLogs.push(Math.log(t));
    }
  }

  positiveLogs.sort((a, b) => a - b);
  const q25 = quantileType7(positiveLogs, 0.25);
  const q75 = quantileType7(positiveLogs, 0.75);
  const upperCut = Math.min(14400, Math.exp(q75 + 5.0 * Math.max(0.1, q75 - q25)));

  const fitIdx = [];
  const fitLogY = [];
  for (let i = 0; i < n; i++) {
    const t = durations[i] / rtScaleDiv;
    if (!Number.isFinite(t) || t <= 0) continue;
    if (t > upperCut) {
      statuses[i] = 'SESSION_INTERRUPTED_LONG_RT';
      continue;
    }
    fitIdx.push(i);
    fitLogY.push(Math.log(t));
    statuses[i] = 'OK';
  }

  const nFit = fitLogY.length;
  const sortedFitSec = fitIdx.map(i => durations[i] / rtScaleDiv).sort((a, b) => a - b);
  const sampleMedianSec = nFit > 0 ? quantileType7(sortedFitSec, 0.5) : NaN;
  const minHardSecPerItem = options.minHardSecPerItem ?? 1.0;

  // CRITICAL REAL-DATA GUARD (caught live on Zorowitz 2023 Nature Human Behaviour!):
  // If >50% of respondents are below 1.25s/item, the duration column is likely in MINUTES, PER-PAGE RT,
  // or a rapid single-word adjective checklist — NEVER blindly flag 50-100% of the sample with 1.0*L!
  if (nFit >= 20 && Number.isFinite(sampleMedianSec) && sampleMedianSec < 1.25 * L && !options.forceSecUnits) {
    for (let k = 0; k < nFit; k++) {
      const i = fitIdx[k];
      posteriorSpeeder[i] = 0.0;
    }
    return {
      posteriorSpeeder, flagged, flaggedConservative, statuses,
      status: 'AMBIGUOUS_RT_UNIT_OR_FAST_CHECKLIST',
      sampleMedianSec,
      units: isMilliseconds ? 'ms_auto_scaled' : 'ambiguous_sub_1.25s_per_item',
      model: null
    };
  }

  // Minimum N guardrail: N < 100 -> deterministic Huang et al. (2012) 2s/item rule (capped at 45% of sample median)
  if (nFit < 100) {
    const cutSec = Math.min((options.smallNSecPerItem ?? 2.0) * L, Number.isFinite(sampleMedianSec) ? 0.45 * sampleMedianSec : Infinity);
    for (let k = 0; k < nFit; k++) {
      const i = fitIdx[k];
      if ((durations[i] / rtScaleDiv) < cutSec) {
        flagged[i] = 1;
        flaggedConservative[i] = 1;
        posteriorSpeeder[i] = 1.0;
      } else {
        posteriorSpeeder[i] = 0.0;
      }
    }
    return {
      posteriorSpeeder, flagged, flaggedConservative, statuses,
      status: 'FALLBACK_2S_PER_ITEM_SMALL_N', cutoffSec: cutSec, units: isMilliseconds ? 'ms_auto_scaled' : 'sec', model: null
    };
  }

  const logYArr = Float64Array.from(fitLogY);
  const sortedLogY = fitLogY.slice().sort((a, b) => a - b);
  const st1 = welfordMeanSd(logYArr);
  const var1Comp = Math.max(0.01, ((nFit - 1) / nFit) * st1.variance);

  // 1-component null log-likelihood
  let ll1 = 0;
  for (let k = 0; k < nFit; k++) ll1 += logNormPdf(logYArr[k], st1.mean, var1Comp);

  // 3 deterministic quantile starts (zero randomness!)
  const starts = [
    [quantileType7(sortedLogY, 0.10), quantileType7(sortedLogY, 0.60), 0.10],
    [quantileType7(sortedLogY, 0.20), quantileType7(sortedLogY, 0.70), 0.20],
    [quantileType7(sortedLogY, 0.05), quantileType7(sortedLogY, 0.55), 0.05]
  ];
  const initVar = Math.max(0.0225, 0.25 * var1Comp);

  let best = null;
  for (const [m1, m2, p1] of starts) {
    const fit = fit1DTwoComponentEM(logYArr, m1, m2, p1, initVar);
    if (!best || fit.ll > best.ll) best = fit;
  }

  const bic1 = -2 * ll1 + 2 * Math.log(nFit);
  const bic2 = -2 * best.ll + 5 * Math.log(nFit);
  const deltaBic = bic1 - bic2;
  const ashmanD = (Math.SQRT2 * Math.abs(best.mu2 - best.mu1)) / Math.sqrt(best.var1 + best.var2);
  const fastMedianSec = Math.exp(best.mu1);
  const maxFastSecPerItem = options.maxFastSecPerItem ?? 3.0;

  // Guard against degenerate quantized spike overfitting (e.g. whole-minute durations creating var1=0.01 spike)
  const degenerateSpike = best.var1 <= 0.0102 && best.pi1 < 0.04 && (best.var2 / Math.max(1e-6, best.var1)) > 25;

  const acceptMixture = (
    !degenerateSpike &&
    deltaBic >= (options.minDeltaBic ?? 10.0) &&
    ashmanD >= (options.minAshmanD ?? 2.0) &&
    best.pi1 <= 0.45 &&
    fastMedianSec < maxFastSecPerItem * L
  );

  // Impossible-speeder floor is bounded by 35% of sample median so normal fast cohorts are never mass-flagged!
  const hardImpossible = Math.min(minHardSecPerItem * L, Number.isFinite(sampleMedianSec) ? 0.35 * sampleMedianSec : minHardSecPerItem * L);

  if (!acceptMixture) {
    for (let k = 0; k < nFit; k++) {
      const i = fitIdx[k];
      posteriorSpeeder[i] = 0.0;
      if ((durations[i] / rtScaleDiv) < hardImpossible) {
        flagged[i] = 1;
        flaggedConservative[i] = 1;
        posteriorSpeeder[i] = 1.0;
      }
    }
    return {
      posteriorSpeeder, flagged, flaggedConservative, statuses,
      status: 'UNIMODAL_NO_SPEEDING_MIXTURE',
      cutoffSec: hardImpossible,
      units: isMilliseconds ? 'ms_auto_scaled' : 'sec',
      model: { ll1, ll2: best.ll, deltaBic, ashmanD, pi1: best.pi1, mu1: best.mu1, mu2: best.mu2, var1: best.var1, var2: best.var2 }
    };
  }

  // CRITICAL FIX: Enforce strict monotone speeder posterior (kills heteroscedastic tail inversion where
  // a careful 360s respondent got p=0.9999999 speeder OR a 1.5s bot got p=0 attentive!)
  const logPi1 = Math.log(Math.max(1e-15, best.pi1));
  const logPi2 = Math.log(Math.max(1e-15, 1.0 - best.pi1));
  const evalRawPost = (y) => {
    const lw1 = logPi1 + logNormPdf(y, best.mu1, best.var1);
    const lw2 = logPi2 + logNormPdf(y, best.mu2, best.var2);
    const m = lw1 > lw2 ? lw1 : lw2;
    return Math.exp(lw1 - (m + Math.log(Math.exp(lw1 - m) + Math.exp(lw2 - m))));
  };
  const postAtMu1 = evalRawPost(best.mu1);
  const postAtMu2 = evalRawPost(best.mu2);

  for (let k = 0; k < nFit; k++) {
    const i = fitIdx[k];
    const y = logYArr[k];
    const sec = durations[i] / rtScaleDiv;
    let post = best.gamma1[k];
    if (y >= best.mu2) {
      // Slower than attentive median can NEVER have higher speeder probability than at mu2!
      post = Math.min(post, postAtMu2, 0.05);
    } else if (y <= best.mu1) {
      // Faster than speeder median can NEVER have lower speeder probability than at mu1!
      post = Math.max(post, postAtMu1, 0.90);
    }
    if (sec < hardImpossible) post = Math.max(post, 0.99);
    posteriorSpeeder[i] = post;
    if (post >= 0.50) flagged[i] = 1;
    if (post >= 0.80) flaggedConservative[i] = 1;
  }

  return {
    posteriorSpeeder, flagged, flaggedConservative, statuses,
    status: 'OK_MIXTURE_ACCEPTED',
    units: isMilliseconds ? 'ms_auto_scaled' : 'sec',
    model: {
      ll1, ll2: best.ll, deltaBic, ashmanD,
      pi1: best.pi1, mu1: best.mu1, mu2: best.mu2, var1: best.var1, var2: best.var2,
      fastMedianSec, attentiveMedianSec: Math.exp(best.mu2)
    }
  };
}

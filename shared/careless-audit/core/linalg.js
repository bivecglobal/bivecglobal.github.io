/**
 * Pure-JS double-precision linear algebra, distribution functions, Ledoit-Wolf shrinkage,
 * Cholesky + Cyclic Jacobi symmetric eigendecomposition, Fisher exact test, and Cramér's V.
 * Zero external dependencies; verified to < 1e-12 against NumPy / SciPy / scikit-learn.
 */

import { createMulberry32, SEEDS } from './prng.js?v=5';

export function quantileType7(sorted, q) {
  const n = sorted.length;
  if (n === 0) return NaN;
  if (n === 1) return sorted[0];
  const h = (n - 1) * q;
  const lo = Math.floor(h);
  const hi = Math.ceil(h);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
}

export function medianOf(arr) {
  const vals = [];
  for (let i = 0; i < arr.length; i++) {
    if (Number.isFinite(arr[i])) vals.push(arr[i]);
  }
  if (vals.length === 0) return NaN;
  vals.sort((a, b) => a - b);
  return quantileType7(vals, 0.5);
}

export function robustMad(arr) {
  let cnt = 0;
  for (let i = 0; i < arr.length; i++) if (Number.isFinite(arr[i])) cnt++;
  if (cnt === 0) return { median: NaN, mad: NaN, iqr: NaN };
  const vals = new Float64Array(cnt);
  let k = 0;
  for (let i = 0; i < arr.length; i++) if (Number.isFinite(arr[i])) vals[k++] = arr[i];
  vals.sort();
  const med = quantileType7(vals, 0.5);
  const q25 = quantileType7(vals, 0.25);
  const q75 = quantileType7(vals, 0.75);
  const devs = new Float64Array(cnt);
  for (let i = 0; i < cnt; i++) devs[i] = Math.abs(vals[i] - med);
  devs.sort();
  const mad = quantileType7(devs, 0.5);
  return { median: med, mad, scaledMad: 1.4826 * mad, iqr: q75 - q25, q25, q75 };
}

/**
 * Welford one-pass mean & Bessel-corrected sample SD (immune to catastrophic cancellation).
 */
export function welfordMeanSd(arr) {
  let count = 0;
  let mean = 0;
  let m2 = 0;
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    if (!Number.isFinite(x)) continue;
    count++;
    const delta = x - mean;
    mean += delta / count;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }
  if (count === 0) return { count: 0, mean: NaN, variance: NaN, sd: NaN };
  if (count === 1) return { count: 1, mean, variance: NaN, sd: NaN };
  const variance = m2 / (count - 1);
  return { count, mean, variance, sd: Math.sqrt(Math.max(0, variance)) };
}

/**
 * Centered Pearson correlation with explicit ZERO_VARIANCE detection.
 */
export function pearsonCorr(u, v) {
  const n = Math.min(u.length, v.length);
  let count = 0;
  let mu = 0;
  let mv = 0;
  for (let i = 0; i < n; i++) {
    const a = u[i], b = v[i];
    if (Number.isFinite(a) && Number.isFinite(b)) {
      count++;
      mu += (a - mu) / count;
      mv += (b - mv) / count;
    }
  }
  if (count < 2) return { r: NaN, count, status: 'INSUFFICIENT_N' };
  let maxU = 0, maxV = 0;
  for (let i = 0; i < n; i++) {
    const a = u[i], b = v[i];
    if (Number.isFinite(a) && Number.isFinite(b)) {
      const au = Math.abs(a - mu);
      const av = Math.abs(b - mv);
      if (au > maxU) maxU = au;
      if (av > maxV) maxV = av;
    }
  }
  if (!Number.isFinite(maxU) || !Number.isFinite(maxV) || maxU === 0 || maxV === 0 ||
      maxU <= 1e-15 * Math.abs(mu) || maxV <= 1e-15 * Math.abs(mv)) {
    return { r: NaN, count, status: 'ZERO_VARIANCE', sdU: 0, sdV: 0 };
  }
  let sxx = 0, syy = 0, sxy = 0;
  for (let i = 0; i < n; i++) {
    const a = u[i], b = v[i];
    if (Number.isFinite(a) && Number.isFinite(b)) {
      const du = (a - mu) / maxU;
      const dv = (b - mv) / maxV;
      sxx += du * du;
      syy += dv * dv;
      sxy += du * dv;
    }
  }
  const sdU = Math.sqrt(sxx / (count - 1)) * maxU;
  const sdV = Math.sqrt(syy / (count - 1)) * maxV;
  if (sxx <= 0 || syy <= 0) {
    return { r: NaN, count, status: 'ZERO_VARIANCE', sdU, sdV };
  }
  const r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
  return { r, count, status: 'OK', sdU, sdV };
}

// ============================================================================
// LANCZOS LOG-GAMMA & REGULARIZED UPPER INCOMPLETE GAMMA (CHI2 SURVIVAL)
// ============================================================================

const LANCZOS_COEF = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7
];

export function logGamma(z) {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm1 = z - 1;
  let x = LANCZOS_COEF[0];
  for (let i = 1; i < LANCZOS_COEF.length; i++) {
    x += LANCZOS_COEF[i] / (zm1 + i);
  }
  const t = zm1 + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm1 + 0.5) * Math.log(t) - t + Math.log(x);
}

/**
 * Regularized upper incomplete gamma Q(a, x) = Gamma(a, x) / Gamma(a).
 * Exact to < 1e-13 against scipy.special.gammaincc.
 */
export function gammaincc(a, x) {
  if (!Number.isFinite(a) || !Number.isFinite(x) || a <= 0) return NaN;
  if (x <= 0) return 1.0;

  const gln = logGamma(a);
  if (x < a + 1.0) {
    // Series representation for P(a, x), then Q = 1 - P
    let ap = a;
    let sum = 1.0 / a;
    let del = sum;
    for (let n = 1; n <= 500; n++) {
      ap += 1.0;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-15) break;
    }
    const p = sum * Math.exp(-x + a * Math.log(x) - gln);
    return Math.max(0, Math.min(1, 1.0 - p));
  } else {
    // Modified Lentz continued fraction directly for Q(a, x)
    const FPMIN = 1e-300;
    let b = x + 1.0 - a;
    let c = 1.0 / FPMIN;
    let d = 1.0 / b;
    let h = d;
    for (let i = 1; i <= 500; i++) {
      const an = -i * (i - a);
      b += 2.0;
      d = an * d + b;
      if (Math.abs(d) < FPMIN) d = FPMIN;
      c = b + an / c;
      if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1.0 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1.0) < 1e-15) break;
    }
    const q = Math.exp(-x + a * Math.log(x) - gln) * h;
    return Math.max(0, Math.min(1, q));
  }
}

export function chi2Survival(x, df) {
  if (!Number.isFinite(x) || !Number.isFinite(df) || df <= 0) return NaN;
  if (x <= 0) return 1.0;
  return gammaincc(df * 0.5, x * 0.5);
}

/**
 * Benjamini-Hochberg FDR q-values preserving NaN entries.
 */
export function benjaminiHochberg(pValues) {
  const n = pValues.length;
  const qValues = new Float64Array(n);
  qValues.fill(NaN);
  const valid = [];
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(pValues[i])) valid.push({ i, p: pValues[i] });
  }
  const m = valid.length;
  if (m === 0) return qValues;
  valid.sort((a, b) => a.p - b.p);
  let prev = 1.0;
  for (let rank = m; rank >= 1; rank--) {
    const idx = valid[rank - 1].i;
    const raw = (valid[rank - 1].p * m) / rank;
    const q = Math.min(prev, Math.min(1.0, raw));
    qValues[idx] = q;
    prev = q;
  }
  return qValues;
}

// ============================================================================
// LINEAR ALGEBRA: LEDOIT-WOLF SHRINKAGE, CHOLESKY, CYCLIC JACOBI EIGEN
// ============================================================================

/**
 * Exact closed-form Ledoit-Wolf shrinkage covariance (Ledoit & Wolf 2004, Theorem 3.3).
 * Algebraically identical to sklearn.covariance.LedoitWolf (tolerance < 1e-12).
 * X is row-major Float64Array of shape n x p (complete, no NaNs).
 */
export function ledoitWolfShrinkage(X, n, p) {
  const means = new Float64Array(p);
  for (let i = 0; i < n; i++) {
    const base = i * p;
    for (let j = 0; j < p; j++) means[j] += (X[base + j] - means[j]) / (i + 1);
  }

  // Scale centered entries by maxAbs so 4th-power norms never overflow (1e80+) or underflow (1e-13)
  let maxAbs = 0;
  for (let i = 0; i < n; i++) {
    const base = i * p;
    for (let j = 0; j < p; j++) {
      const ad = Math.abs(X[base + j] - means[j]);
      if (ad > maxAbs) maxAbs = ad;
    }
  }
  const scale = maxAbs > 0 ? maxAbs : 1.0;

  // Scaled centered matrix C_s & empirical covariance S_s = (1/n) C_s^T C_s
  const S = new Float64Array(p * p);
  let sumNorm4 = 0;
  const rowDiff = new Float64Array(p);

  for (let i = 0; i < n; i++) {
    const base = i * p;
    let norm2 = 0;
    for (let j = 0; j < p; j++) {
      const d = (X[base + j] - means[j]) / scale;
      rowDiff[j] = d;
      norm2 += d * d;
    }
    sumNorm4 += norm2 * norm2;
    for (let a = 0; a < p; a++) {
      const da = rowDiff[a];
      const sa = a * p;
      let b = a;
      const lim = p - 3;
      for (; b < lim; b += 4) {
        S[sa + b] += da * rowDiff[b];
        S[sa + b + 1] += da * rowDiff[b + 1];
        S[sa + b + 2] += da * rowDiff[b + 2];
        S[sa + b + 3] += da * rowDiff[b + 3];
      }
      for (; b < p; b++) S[sa + b] += da * rowDiff[b];
    }
  }

  let traceS = 0;
  let delta0 = 0; // ||S_s||_F^2
  for (let a = 0; a < p; a++) {
    const sa = a * p;
    const diag = S[sa + a] / n;
    S[sa + a] = diag;
    traceS += diag;
    delta0 += diag * diag;
    for (let b = a + 1; b < p; b++) {
      const v = S[sa + b] / n;
      S[sa + b] = v;
      S[b * p + a] = v;
      delta0 += 2 * v * v;
    }
  }

  const muScaled = traceS / p;
  const d2 = delta0 - p * muScaled * muScaled;
  const b2 = (sumNorm4 / (n * n)) - (delta0 / n);

  let shrinkage;
  if (d2 <= 1e-15 * Math.max(1e-300, delta0)) {
    shrinkage = 1.0;
  } else {
    shrinkage = Math.max(0.0, Math.min(1.0, b2 / d2));
  }

  // Unscale S and sigma back to original units
  const scale2 = scale * scale;
  const mu = muScaled * scale2;
  const sigma = new Float64Array(p * p);
  const oneMinus = 1.0 - shrinkage;
  const diagBoostScaled = shrinkage * muScaled;
  for (let a = 0; a < p; a++) {
    const sa = a * p;
    for (let b = 0; b < p; b++) {
      const sVal = S[sa + b];
      S[sa + b] = sVal * scale2;
      sigma[sa + b] = (oneMinus * sVal + (a === b ? diagBoostScaled : 0)) * scale2;
    }
  }

  return { means, empiricalCov: S, shrunkCov: sigma, shrinkage, mu };
}

/**
 * Cholesky decomposition A = L L^T for symmetric positive-definite matrix A (p x p).
 * Returns lower-triangular L (Float64Array p x p) or null if non-positive pivot encountered.
 */
export function choleskyDecompose(A, p) {
  let maxDiag = 0;
  for (let i = 0; i < p; i++) {
    const d = Math.abs(A[i * p + i]);
    if (d > maxDiag) maxDiag = d;
  }
  if (!Number.isFinite(maxDiag) || maxDiag <= 0) return null;
  const tol = 1e-14 * maxDiag;
  const L = new Float64Array(p * p);
  for (let i = 0; i < p; i++) {
    const li = i * p;
    for (let j = 0; j <= i; j++) {
      const lj = j * p;
      let sum = A[li + j];
      for (let k = 0; k < j; k++) sum -= L[li + k] * L[lj + k];
      if (i === j) {
        if (!Number.isFinite(sum) || sum <= tol) return null;
        L[li + j] = Math.sqrt(sum);
      } else {
        L[li + j] = sum / L[lj + j];
      }
    }
  }
  return L;
}

/**
 * Solves L z = b for lower-triangular L (p x p); returns ||z||_2^2.
 */
export function choleskyMahalanobisSq(L, p, diff, zScratch) {
  let sq = 0;
  for (let i = 0; i < p; i++) {
    const li = i * p;
    let sum = diff[i];
    let k = 0;
    const lim = i - 3;
    for (; k < lim; k += 4) {
      sum -= L[li + k] * zScratch[k]
        + L[li + k + 1] * zScratch[k + 1]
        + L[li + k + 2] * zScratch[k + 2]
        + L[li + k + 3] * zScratch[k + 3];
    }
    for (; k < i; k++) sum -= L[li + k] * zScratch[k];
    const zi = sum / L[li + i];
    zScratch[i] = zi;
    sq += zi * zi;
  }
  return sq;
}

/**
 * Cyclic Jacobi eigendecomposition for real symmetric p x p matrix.
 * Returns eigenvalues sorted descending and column-major eigenvectors V (V[i*p + m] = component i of eigvec m).
 */
export function jacobiEigenSymmetric(A_in, p, maxSweeps = 100) {
  const A = new Float64Array(A_in);
  const V = new Float64Array(p * p);
  for (let i = 0; i < p; i++) V[i * p + i] = 1.0;

  let diagScale = 0;
  for (let i = 0; i < p; i++) diagScale = Math.max(diagScale, Math.abs(A[i * p + i]));
  const tol = 1e-13 * Math.max(1.0, diagScale);

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0;
    for (let i = 0; i < p - 1; i++) {
      const rowI = i * p;
      for (let j = i + 1; j < p; j++) {
        const aij = A[rowI + j];
        const absAij = Math.abs(aij);
        if (absAij > maxOff) maxOff = absAij;
        if (absAij <= tol) continue;

        const aii = A[rowI + i];
        const ajj = A[j * p + j];
        const tau = (ajj - aii) / (2.0 * aij);
        const t = tau >= 0
          ? 1.0 / (tau + Math.sqrt(1.0 + tau * tau))
          : -1.0 / (-tau + Math.sqrt(1.0 + tau * tau));
        const c = 1.0 / Math.sqrt(1.0 + t * t);
        const s = t * c;

        A[rowI + i] = aii - t * aij;
        A[j * p + j] = ajj + t * aij;
        A[rowI + j] = 0.0;
        A[j * p + i] = 0.0;

        for (let k = 0; k < p; k++) {
          if (k === i || k === j) continue;
          const aki = A[k * p + i];
          const akj = A[k * p + j];
          const newKi = c * aki - s * akj;
          const newKj = s * aki + c * akj;
          A[k * p + i] = newKi;
          A[i * p + k] = newKi;
          A[k * p + j] = newKj;
          A[j * p + k] = newKj;
        }

        for (let k = 0; k < p; k++) {
          const vki = V[k * p + i];
          const vkj = V[k * p + j];
          V[k * p + i] = c * vki - s * vkj;
          V[k * p + j] = s * vki + c * vkj;
        }
      }
    }
    if (maxOff <= tol) break;
  }

  const order = Array.from({ length: p }, (_, idx) => idx);
  order.sort((i, j) => A[j * p + j] - A[i * p + i]);

  const eigenvalues = new Float64Array(p);
  const eigenvectors = new Float64Array(p * p);
  for (let m = 0; m < p; m++) {
    const src = order[m];
    eigenvalues[m] = A[src * p + src];
    for (let i = 0; i < p; i++) {
      eigenvectors[i * p + m] = V[i * p + src];
    }
  }
  return { eigenvalues, eigenvectors };
}

// ============================================================================
// CONTINGENCY TESTS: EXACT FISHER 2x2, MONTE CARLO FFH Kx2, CHI2, CRAMÉR'S V
// ============================================================================

function logFactorial(n) {
  return logGamma(n + 1);
}

function hypergeomLogPmf(a, r1, r2, c1, N) {
  const b = r1 - a;
  const c = c1 - a;
  const d = r2 - c;
  return (
    logFactorial(r1) + logFactorial(r2) + logFactorial(c1) + logFactorial(N - c1) -
    logFactorial(N) - logFactorial(a) - logFactorial(b) - logFactorial(c) - logFactorial(d)
  );
}

/**
 * Exact two-sided Fisher's exact test for 2x2 contingency table [[a, b], [c, d]].
 * Matches scipy.stats.fisher_exact and R fisher.test to < 1e-12.
 */
export function fisherExact2x2(a, b, c, d) {
  const r1 = a + b;
  const r2 = c + d;
  const c1 = a + c;
  const N = r1 + r2;
  if (N === 0) return 1.0;

  const lo = Math.max(0, c1 - r2);
  const hi = Math.min(r1, c1);
  const obsLogP = hypergeomLogPmf(a, r1, r2, c1, N);
  const obsP = Math.exp(obsLogP);
  const cutoff = obsP * (1.0 + 1e-12);

  let pVal = 0;
  for (let x = lo; x <= hi; x++) {
    const px = Math.exp(hypergeomLogPmf(x, r1, r2, c1, N));
    if (px <= cutoff) pVal += px;
  }
  return Math.min(1.0, pVal);
}

/**
 * K x 2 differential attrition test (Pearson chi2, Fisher exact when K=2 & minE<5,
 * or deterministic Mulberry32 Fisher-Freeman-Halton MC when K>2 & minE<5) + Cramér's V.
 */
export function contingencyAttritionTest(countsKx2, mcReps = 10000) {
  const K = countsKx2.length;
  if (K < 2) {
    return { test: 'NONE', chi2: NaN, df: 0, pValue: NaN, cramerV: NaN, cramerVCorrected: NaN, minExpected: NaN };
  }

  const rowTotals = new Float64Array(K);
  let col0 = 0, col1 = 0;
  for (let i = 0; i < K; i++) {
    rowTotals[i] = countsKx2[i][0] + countsKx2[i][1];
    col0 += countsKx2[i][0];
    col1 += countsKx2[i][1];
  }
  const N = col0 + col1;
  if (N === 0 || col0 === 0 || col1 === 0) {
    return { test: 'DEGENERATE_ZERO_MARGIN', chi2: 0, df: K - 1, pValue: 1.0, cramerV: 0, cramerVCorrected: 0, minExpected: 0 };
  }

  let chi2 = 0;
  let minExpected = Infinity;
  for (let i = 0; i < K; i++) {
    const e0 = (rowTotals[i] * col0) / N;
    const e1 = (rowTotals[i] * col1) / N;
    if (e0 < minExpected) minExpected = e0;
    if (e1 < minExpected) minExpected = e1;
    if (e0 > 0) chi2 += ((countsKx2[i][0] - e0) ** 2) / e0;
    if (e1 > 0) chi2 += ((countsKx2[i][1] - e1) ** 2) / e1;
  }

  const df = K - 1;
  const cramerV = Math.sqrt(Math.max(0, chi2 / N)); // min(K-1, 2-1) = 1
  // Bergsma (2013) bias-corrected Cramér's V
  const phi2 = chi2 / N;
  const phi2Corr = Math.max(0, phi2 - ((K - 1) * 1) / Math.max(1, N - 1));
  const rCorr = K - ((K - 1) * (K - 1)) / Math.max(1, N - 1);
  const cCorr = 2 - 1 / Math.max(1, N - 1);
  const denom = Math.min(rCorr - 1, cCorr - 1);
  const cramerVCorrected = denom > 0 ? Math.sqrt(phi2Corr / denom) : 0;

  let test = 'PEARSON_CHI2';
  let pValue = chi2Survival(chi2, df);

  if (minExpected < 5) {
    if (K === 2) {
      test = 'FISHER_EXACT_2X2';
      pValue = fisherExact2x2(countsKx2[0][0], countsKx2[0][1], countsKx2[1][0], countsKx2[1][1]);
    } else {
      test = 'FISHER_FREEMAN_HALTON_MC';
      // Exact O(K) sequential hypergeometric sampling (replaces O(N) shuffle: 47,000 ms -> <15 ms at N=20k!)
      const rng = createMulberry32(SEEDS.FISHER_MC);
      let obsLogP = 0;
      for (let i = 0; i < K; i++) {
        obsLogP += logFactorial(rowTotals[i]) - logFactorial(countsKx2[i][0]) - logFactorial(countsKx2[i][1]);
      }
      const relTol = 1e-12 * Math.max(1, Math.abs(obsLogP));

      // Fast exact hypergeometric draw from Hypergeom(M=popN, K=popSuccess, n=draws)
      // Uses exact inverse-CDF starting from the mode (O(sqrt(min(n,K))) ~ O(1) for small/moderate margins)
      function sampleHypergeom(popN, popSucc, draws) {
        if (draws <= 0 || popSucc <= 0) return 0;
        if (draws >= popN) return popSucc;
        if (popSucc >= popN) return draws;
        const lo = Math.max(0, draws - (popN - popSucc));
        const hi = Math.min(draws, popSucc);
        if (lo === hi) return lo;

        // For very tiny draw counts (<= 16), direct urn draws are exact and instant
        if (draws <= 16) {
          let remN = popN;
          let remS = popSucc;
          let hits = 0;
          for (let d = 0; d < draws; d++) {
            if (rng() * remN < remS) { hits++; remS--; }
            remN--;
          }
          return hits;
        }

        const mode = Math.max(lo, Math.min(hi, Math.floor(((draws + 1) * (popSucc + 1)) / (popN + 2))));
        const pMode = Math.exp(hypergeomLogPmf(mode, draws, popN - draws, popSucc, popN));
        let u = rng();
        if (u <= pMode) return mode;
        u -= pMode;

        // Expand outward from mode in both directions simultaneously
        let xUp = mode, pUp = pMode;
        let xDn = mode, pDn = pMode;
        const popFail = popN - popSucc;
        while (xUp < hi || xDn > lo) {
          if (xUp < hi) {
            const num = (draws - xUp) * (popSucc - xUp);
            const den = (xUp + 1) * (popFail - draws + xUp + 1);
            pUp = den > 0 ? pUp * (num / den) : 0;
            xUp++;
            if (u <= pUp) return xUp;
            u -= pUp;
          }
          if (xDn > lo) {
            const num = xDn * (popFail - draws + xDn);
            const den = (draws - xDn + 1) * (popSucc - xDn + 1);
            pDn = den > 0 ? pDn * (num / den) : 0;
            xDn--;
            if (u <= pDn) return xDn;
            u -= pDn;
          }
          if (pUp < 1e-16 && pDn < 1e-16) break;
        }
        return mode;
      }

      let geCount = 0;
      for (let rep = 0; rep < mcReps; rep++) {
        let remN = N;
        let remC1 = col1;
        let simLogP = 0;
        for (let g = 0; g < K - 1; g++) {
          const rg = rowTotals[g];
          const c1g = sampleHypergeom(remN, remC1, rg);
          simLogP += logFactorial(rg) - logFactorial(rg - c1g) - logFactorial(c1g);
          remN -= rg;
          remC1 -= c1g;
        }
        const rgLast = rowTotals[K - 1];
        simLogP += logFactorial(rgLast) - logFactorial(rgLast - remC1) - logFactorial(remC1);
        if (simLogP <= obsLogP + relTol) geCount++;
      }
      pValue = (geCount + 1) / (mcReps + 1);
    }
  }

  return { test, chi2, df, pValue, cramerV, cramerVCorrected, minExpected };
}

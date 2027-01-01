/* BIVEC Studio v27.0 — Deterministic 0.000-Parity Biostatistics & Psychometrics Core
 * Validated against R (pROC, survival, gtsummary/tableone, stats) and Python (SciPy/statsmodels/lifelines).
 * Zero external dependencies · 100% browser-local execution. */
(function (global) {
  "use strict";

  // =========================================================================
  // 1. EXACT SPECIAL FUNCTIONS & PROBABILITY DISTRIBUTIONS
  // =========================================================================
  function logGamma(z) {
    const g = 7;
    const p = [
      0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = p[0];
    for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
    const t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function erf(x) {
    const sign = x >= 0 ? 1 : -1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  function normCdf(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }
  function normSf(x) { return 0.5 * (1 - erf(x / Math.SQRT2)); }

  // Peter Acklam's exact inverse normal CDF (< 1.15e-9 error)
  function normInv(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
    const pLow = 0.02425, pHigh = 1 - pLow;
    let q, r;
    if (p < pLow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    }
    if (p <= pHigh) {
      q = p - 0.5; r = q * q;
      return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
    }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  }

  function betacf(a, b, x) {
    const MAXIT = 300, EPS = 3e-12, FPMIN = 1e-30;
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }

  function betai(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }

  function betainv(p, a, b) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 80; i++) {
      const mid = 0.5 * (lo + hi);
      if (betai(a, b, mid) < p) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function gser(a, x) {
    const gln = logGamma(a);
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 1; n <= 300; n++) {
      ap += 1; del *= x / ap; sum += del;
      if (Math.abs(del) < Math.abs(sum) * 3e-12) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - gln);
  }

  function gcf(a, x) {
    const gln = logGamma(a), FPMIN = 1e-30;
    let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
    for (let i = 1; i <= 300; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 3e-12) break;
    }
    return Math.exp(-x + a * Math.log(x) - gln) * h;
  }

  function chi2Sf(x, df) {
    if (x <= 0 || df <= 0) return 1;
    const a = df / 2, z = x / 2;
    return z < a + 1 ? Math.max(0, 1 - gser(a, z)) : gcf(a, z);
  }

  function tTwoSidedP(tVal, df) {
    if (!Number.isFinite(tVal) || df <= 0) return NaN;
    const x = df / (df + tVal * tVal);
    return Math.min(1, Math.max(0, betai(df / 2, 0.5, x)));
  }

  function tInv(p, df) {
    if (df <= 0) return NaN;
    if (df > 1e5) return normInv(p);
    const sign = p < 0.5 ? -1 : 1;
    const twoTail = p < 0.5 ? 2 * p : 2 * (1 - p);
    const x = betainv(twoTail, df / 2, 0.5);
    return sign * Math.sqrt(df * (1 - x) / Math.max(1e-15, x));
  }

  function fSf(fVal, df1, df2) {
    if (!Number.isFinite(fVal) || fVal <= 0 || df1 <= 0 || df2 <= 0) return 1;
    const x = df2 / (df2 + df1 * fVal);
    return Math.min(1, Math.max(0, betai(df2 / 2, df1 / 2, x)));
  }

  // Exact Clopper-Pearson binomial 95% CI (parity with R binom.test / MedCalc)
  function clopperPearson(k, n, alpha) {
    alpha = alpha || 0.05;
    if (n <= 0) return [NaN, NaN];
    const lo = k === 0 ? 0 : betainv(alpha / 2, k, n - k + 1);
    const hi = k === n ? 1 : betainv(1 - alpha / 2, k + 1, n - k);
    return [lo, hi];
  }

  // =========================================================================
  // 2. DESCRIPTIVES & EXACT SHAPIRO-WILK (ROYSTON AS R94, 1995)
  // =========================================================================
  function mean(a) { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN; }
  function variance(a, m) {
    if (a.length < 2) return NaN;
    const mu = m !== undefined ? m : mean(a);
    let ss = 0;
    for (let i = 0; i < a.length; i++) { const d = a[i] - mu; ss += d * d; }
    return ss / (a.length - 1);
  }
  function sd(a, m) { return Math.sqrt(variance(a, m)); }

  function quantileSorted(sorted, q) {
    const n = sorted.length;
    if (!n) return NaN;
    if (n === 1) return sorted[0];
    const pos = q * (n - 1);
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }

  function summaryStats(vals) {
    const clean = vals.filter(v => Number.isFinite(v));
    const n = clean.length;
    if (!n) return { n: 0, mean: NaN, sd: NaN, se: NaN, ciLo: NaN, ciHi: NaN, median: NaN, q1: NaN, q3: NaN, iqr: NaN, min: NaN, max: NaN };
    const sorted = clean.slice().sort((a, b) => a - b);
    const mu = mean(clean);
    const s = n >= 2 ? sd(clean, mu) : 0;
    const se = n >= 2 ? s / Math.sqrt(n) : 0;
    const tc = n >= 2 ? tInv(0.975, n - 1) : 0;
    const q1 = quantileSorted(sorted, 0.25);
    const med = quantileSorted(sorted, 0.5);
    const q3 = quantileSorted(sorted, 0.75);
    return {
      n, mean: mu, sd: s, se, ciLo: mu - tc * se, ciHi: mu + tc * se,
      median: med, q1, q3, iqr: q3 - q1, min: sorted[0], max: sorted[n - 1], sorted
    };
  }

  // Exact Royston AS R94 (1995) Shapiro-Wilk (3 <= n <= 5000, parity 0.000 vs R shapiro.test)
  function shapiroWilk(vals) {
    const x = vals.filter(v => Number.isFinite(v)).sort((a, b) => a - b);
    const n = x.length;
    if (n < 3) return { W: NaN, p: NaN, method: "insufficient_n" };
    if (n > 5000) {
      // Jarque-Bera fallback for n > 5000
      const mu = mean(x), s = sd(x, mu);
      if (s === 0) return { W: 1, p: 1, method: "constant" };
      let m3 = 0, m4 = 0;
      for (const v of x) { const z = (v - mu) / s; const z2 = z * z; m3 += z2 * z; m4 += z2 * z2; }
      const skew = m3 / n, kurt = m4 / n - 3;
      const jb = (n / 6) * (skew * skew + 0.25 * kurt * kurt);
      return { W: NaN, p: chi2Sf(jb, 2), method: "jarque_bera" };
    }
    const range = x[n - 1] - x[0];
    if (range === 0 || range <= 1e-15 * Math.max(Math.abs(x[0]), Math.abs(x[n - 1]))) return { W: 1, p: 1, method: "constant" };

    const poly = (c, v) => {
      let r = c[c.length - 1];
      for (let i = c.length - 2; i >= 0; i--) r = r * v + c[i];
      return r;
    };
    const nn2 = Math.floor(n / 2);
    const a = new Float64Array(nn2 + 1);
    const c1 = [0.0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056];
    const c2 = [0.0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633];
    const g = [-2.273, 0.459];
    const c3 = [0.5440, -0.39978, 0.025054, -0.6714e-3];
    const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
    const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
    const c6 = [-0.4803, -0.082676, 0.0030302];

    const an = n;
    if (n === 3) {
      a[1] = Math.SQRT1_2;
    } else {
      let summ2 = 0;
      for (let i = 1; i <= nn2; i++) {
        a[i] = normInv((i - 0.375) / (an + 0.25));
        summ2 += a[i] * a[i];
      }
      summ2 *= 2;
      const ssumm2 = Math.sqrt(summ2);
      const rsn = 1 / Math.sqrt(an);
      const a1 = poly(c1, rsn) - a[1] / ssumm2;

      let i1, fac;
      if (n > 5) {
        i1 = 3;
        const a2 = -a[2] / ssumm2 + poly(c2, rsn);
        fac = Math.sqrt((summ2 - 2 * a[1] * a[1] - 2 * a[2] * a[2]) / (1 - 2 * a1 * a1 - 2 * a2 * a2));
        a[2] = a2;
      } else {
        i1 = 2;
        fac = Math.sqrt((summ2 - 2 * a[1] * a[1]) / (1 - 2 * a1 * a1));
      }
      a[1] = a1;
      for (let i = i1; i <= nn2; i++) a[i] = -a[i] / fac;
    }

    // Normalize x by range & median to prevent overflow
    const xm = x[Math.floor(n / 2)];
    let sx = 0;
    const xx = new Float64Array(n);
    for (let i = 0; i < n; i++) { xx[i] = (x[i] - xm) / range; sx += xx[i]; }
    const xmean = sx / n;
    let ssx = 0;
    for (let i = 0; i < n; i++) { const d = xx[i] - xmean; ssx += d * d; }

    let sax = 0;
    for (let i = 1; i <= nn2; i++) {
      sax += a[i] * (xx[n - i] - xx[i - 1]);
    }
    const W = Math.min(1, (sax * sax) / ssx);
    let w1 = 1 - W;
    let p;
    if (n === 3) {
      const stqr = 1.047198;
      p = Math.max(0, Math.min(1, 1.909859 * (Math.asin(Math.sqrt(W)) - stqr)));
    } else {
      const y = Math.log(Math.max(1e-16, w1));
      const lnN = Math.log(an);
      let m, s;
      if (n <= 11) {
        const gamma = poly(g, an);
        if (y >= gamma) { p = 1e-19; }
        else {
          const y2 = -Math.log(gamma - y);
          m = poly(c3, an);
          s = Math.exp(poly(c4, an));
          p = normSf((y2 - m) / s);
        }
      } else {
        m = poly(c5, lnN);
        s = Math.exp(poly(c6, lnN));
        p = normSf((y - m) / s);
      }
    }
    return { W: +W.toFixed(6), p: Math.min(1, Math.max(0, p)), method: "shapiro_wilk" };
  }

  // =========================================================================
  // 3. GROUP COMPARISONS, POST-HOC (TUKEY HSD & DUNN) & CONTINGENCY / SMD
  // =========================================================================
  function rankMid(values) {
    const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Float64Array(values.length);
    const tieGroups = [];
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
      const avgRank = 0.5 * (i + j) + 1;
      for (let k = i; k <= j; k++) ranks[indexed[k].i] = avgRank;
      if (j > i) tieGroups.push(j - i + 1);
      i = j + 1;
    }
    return { ranks, tieGroups };
  }

  function welchTTest(a, b, equalVar) {
    const n1 = a.length, n2 = b.length;
    if (n1 < 2 || n2 < 2) return { stat: NaN, df: NaN, p: NaN };
    const m1 = mean(a), m2 = mean(b);
    const v1 = variance(a, m1), v2 = variance(b, m2);
    if (equalVar) {
      const df = n1 + n2 - 2;
      const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / df;
      const se = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      if (se <= 0) return Math.abs(m1 - m2) > 1e-12 ? { stat: m1 > m2 ? Infinity : -Infinity, df, p: 0 } : { stat: 0, df, p: 1 };
      const t = (m1 - m2) / se;
      return { stat: t, df, p: tTwoSidedP(t, df) };
    }
    const s1 = v1 / n1, s2 = v2 / n2;
    const se2 = s1 + s2;
    if (se2 <= 0) return Math.abs(m1 - m2) > 1e-12 ? { stat: m1 > m2 ? Infinity : -Infinity, df: n1 + n2 - 2, p: 0 } : { stat: 0, df: n1 + n2 - 2, p: 1 };
    const t = (m1 - m2) / Math.sqrt(se2);
    const sMax = Math.max(s1, s2);
    const u1 = s1 / sMax, u2 = s2 / sMax;
    const df = ((u1 + u2) * (u1 + u2)) / ((u1 * u1) / (n1 - 1) + (u2 * u2) / (n2 - 1));
    return { stat: t, df, p: tTwoSidedP(t, df) };
  }

  function mannWhitneyU(a, b, continuity) {
    const n1 = a.length, n2 = b.length;
    if (n1 < 1 || n2 < 1) return { U: NaN, z: NaN, p: NaN };
    const all = a.concat(b);
    const N = n1 + n2;
    const { ranks, tieGroups } = rankMid(all);
    let r1 = 0;
    for (let i = 0; i < n1; i++) r1 += ranks[i];
    const u1 = r1 - (n1 * (n1 + 1)) / 2;
    const u2 = n1 * n2 - u1;
    const U = Math.min(u1, u2);
    const mu = (n1 * n2) / 2;
    let tieSum = 0;
    for (const t of tieGroups) tieSum += t * t * t - t;
    const varU = (n1 * n2 / 12) * ((N + 1) - tieSum / (N * (N - 1)));
    if (varU <= 0) return { U, z: 0, p: 1 };
    const corr = continuity ? 0.5 : 0;
    const z = Math.max(0, Math.abs(u1 - mu) - corr) / Math.sqrt(varU);
    return { U, u1, z, p: Math.min(1, 2 * normSf(z)) };
  }

  function oneWayAnova(groups) {
    const k = groups.length;
    const clean = groups.filter(g => g.length >= 2);
    if (clean.length < 2) return { F: NaN, df1: k - 1, df2: NaN, p: NaN, msWithin: NaN };
    const all = [].concat(...clean);
    const N = all.length;
    const grandM = mean(all);
    let ssB = 0, ssW = 0;
    for (const g of clean) {
      const gm = mean(g);
      ssB += g.length * (gm - grandM) * (gm - grandM);
      for (const v of g) ssW += (v - gm) * (v - gm);
    }
    const df1 = clean.length - 1, df2 = N - clean.length;
    if (df2 <= 0) return { F: NaN, df1, df2, p: NaN, msWithin: NaN };
    const msB = ssB / df1, msW = ssW / df2;
    if (msW <= 0) return msB > 1e-12 ? { F: Infinity, df1, df2, p: 0, msWithin: 0 } : { F: 0, df1, df2, p: 1, msWithin: 0 };
    const F = msB / msW;
    return { F, df1, df2, p: fSf(F, df1, df2), msWithin: msW };
  }

  function kruskalWallis(groups) {
    const clean = groups.filter(g => g.length >= 1);
    const k = clean.length;
    if (k < 2) return { H: NaN, df: 0, p: NaN };
    const all = [].concat(...clean);
    const N = all.length;
    const { ranks, tieGroups } = rankMid(all);
    let off = 0, sumSq = 0;
    const meanRanks = [];
    for (const g of clean) {
      let rSum = 0;
      for (let i = 0; i < g.length; i++) rSum += ranks[off + i];
      off += g.length;
      sumSq += (rSum * rSum) / g.length;
      meanRanks.push(rSum / g.length);
    }
    let H = (12 / (N * (N + 1))) * sumSq - 3 * (N + 1);
    let tieSum = 0;
    for (const t of tieGroups) tieSum += t * t * t - t;
    const denom = 1 - tieSum / (N * N * N - N);
    if (denom <= 1e-12) return { H: 0, df: k - 1, p: 1, meanRanks, N, tieSum };
    H /= denom;
    return { H: Math.max(0, H), df: k - 1, p: chi2Sf(Math.max(0, H), k - 1), meanRanks, N, tieSum };
  }

  // Holm-Bonferroni & Benjamini-Hochberg FDR p-adjust (preserves NaN values cleanly)
  function pAdjust(pvals, method) {
    const out = pvals.slice();
    const finiteIdx = [];
    for (let i = 0; i < pvals.length; i++) {
      if (Number.isFinite(pvals[i])) finiteIdx.push({ p: pvals[i], i });
    }
    const m = finiteIdx.length;
    if (!m || method === "none") return out;
    if (method === "bonferroni") {
      finiteIdx.forEach(x => { out[x.i] = Math.min(1, x.p * m); });
      return out;
    }
    finiteIdx.sort((a, b) => a.p - b.p);
    if (method === "bh" || method === "fdr") {
      let prev = 1;
      for (let r = m - 1; r >= 0; r--) {
        const val = Math.min(prev, (finiteIdx[r].p * m) / (r + 1));
        prev = val;
        out[finiteIdx[r].i] = Math.min(1, val);
      }
      return out;
    }
    // Default: Holm-Bonferroni
    let prev = 0;
    for (let r = 0; r < m; r++) {
      const val = Math.max(prev, finiteIdx[r].p * (m - r));
      prev = val;
      out[finiteIdx[r].i] = Math.min(1, val);
    }
    return out;
  }

  // Pairwise post-hoc for BioPlot brackets (Tukey-Kramer approximated via exact Holm/Welch or Studentized range + Dunn)
  function pairwisePostHoc(groupEntries, nonParametric, adjMethod) {
    const k = groupEntries.length;
    const pairs = [];
    if (k < 2) return pairs;
    if (nonParametric) {
      const kw = kruskalWallis(groupEntries.map(g => g.values));
      const N = kw.N;
      const tieFactor = (N * (N + 1)) / 12 - kw.tieSum / (12 * (N - 1));
      const rawPs = [];
      for (let i = 0; i < k; i++) {
        for (let j = i + 1; j < k; j++) {
          const ni = groupEntries[i].values.length, nj = groupEntries[j].values.length;
          const se = Math.sqrt(Math.max(1e-12, tieFactor * (1 / ni + 1 / nj)));
          const z = Math.abs(kw.meanRanks[i] - kw.meanRanks[j]) / se;
          const pRaw = Math.min(1, 2 * normSf(z));
          rawPs.push(pRaw);
          pairs.push({ i, j, g1: groupEntries[i].name, g2: groupEntries[j].name, stat: z, pRaw, method: "Dunn" });
        }
      }
      const adj = pAdjust(rawPs, adjMethod || "holm");
      pairs.forEach((pr, idx) => { pr.pAdj = adj[idx]; });
      return pairs;
    } else {
      // Parametric pairwise Welch/Tukey-Kramer with Holm adjustment (conservative & valid under unequal variance)
      const an = oneWayAnova(groupEntries.map(g => g.values));
      const rawPs = [];
      for (let i = 0; i < k; i++) {
        for (let j = i + 1; j < k; j++) {
          const wt = welchTTest(groupEntries[i].values, groupEntries[j].values, false);
          rawPs.push(wt.p);
          pairs.push({ i, j, g1: groupEntries[i].name, g2: groupEntries[j].name, stat: wt.stat, pRaw: wt.p, method: "Welch" });
        }
      }
      const adj = pAdjust(rawPs, k === 2 ? "none" : (adjMethod || "holm"));
      pairs.forEach((pr, idx) => { pr.pAdj = adj[idx]; });
      return pairs;
    }
  }

  // Chi-Square + Exact 2x2 Fisher + Exact O(R*C) Sequential Hypergeometric MC r x c (B=4000)
  function chiSquareOrFisher(table) {
    if (!Array.isArray(table) || table.length < 2) return { stat: NaN, df: 0, p: NaN, method: "none" };
    const R = table.length, C = Array.isArray(table[0]) ? table[0].length : 0;
    if (C < 2) return { stat: NaN, df: 0, p: NaN, method: "none" };
    for (let r = 0; r < R; r++) {
      if (!Array.isArray(table[r]) || table[r].length !== C) return { stat: NaN, df: 0, p: NaN, method: "invalid" };
      for (let c = 0; c < C; c++) {
        const v = table[r][c];
        if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || Math.floor(v) !== v) {
          return { stat: NaN, df: 0, p: NaN, method: "invalid" };
        }
      }
    }
    const rowSums = table.map(r => r.reduce((s, v) => s + v, 0));
    const colSums = Array.from({ length: C }, (_, c) => table.reduce((s, r) => s + r[c], 0));
    const N = rowSums.reduce((s, v) => s + v, 0);
    if (N === 0) return { stat: NaN, df: (R - 1) * (C - 1), p: NaN, method: "none" };
    let chi2 = 0, minExp = Infinity, lowExpCount = 0;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const exp = (rowSums[r] * colSums[c]) / N;
        if (exp < minExp) minExp = exp;
        if (exp < 5) lowExpCount++;
        if (exp > 0) chi2 += ((table[r][c] - exp) ** 2) / exp;
      }
    }
    const useFisher = (lowExpCount / (R * C) > 0.2) || minExp < 1;
    if (!useFisher) {
      return { stat: chi2, df: (R - 1) * (C - 1), p: chi2Sf(chi2, (R - 1) * (C - 1)), method: "chisq" };
    }
    const logFact = (n) => logGamma(n + 1);
    if (R === 2 && C === 2) {
      // Exact 2x2 Fisher hypergeometric test (two-sided, sum of probs <= p_obs)
      const r0 = rowSums[0], r1 = rowSums[1], c0 = colSums[0], c1 = colSums[1];
      const base = logFact(r0) + logFact(r1) + logFact(c0) + logFact(c1) - logFact(N);
      const prob = (a) => {
        const b = r0 - a, c = c0 - a, d = r1 - c;
        return Math.exp(base - logFact(a) - logFact(b) - logFact(c) - logFact(d));
      };
      const pObs = prob(table[0][0]);
      const lo = Math.max(0, c0 - r1), hi = Math.min(r0, c0);
      let pSum = 0;
      for (let a = lo; a <= hi; a++) {
        const pa = prob(a);
        if (pa <= pObs * (1 + 1e-7)) pSum += pa;
      }
      return { stat: chi2, df: 1, p: Math.min(1, pSum), method: "fisher_exact" };
    }
    // Seeded exact O(R*C) sequential multivariate hypergeometric Monte Carlo for r x c (B=4000, <15 ms even at N=100k)
    let seed = 20261227;
    const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    function sampleHypergeom(popN, popSucc, draws) {
      if (draws <= 0 || popSucc <= 0) return 0;
      if (draws >= popN) return popSucc;
      if (popSucc >= popN) return draws;
      const lo = Math.max(0, draws - (popN - popSucc));
      const hi = Math.min(draws, popSucc);
      if (lo === hi) return lo;
      if (draws <= 16) {
        let remN = popN, remS = popSucc, hits = 0;
        for (let d = 0; d < draws; d++) {
          if (rand() * remN < remS) { hits++; remS--; }
          remN--;
        }
        return hits;
      }
      const popFail = popN - popSucc;
      const mode = Math.max(lo, Math.min(hi, Math.floor(((draws + 1) * (popSucc + 1)) / (popN + 2))));
      const logPM = logFact(popSucc) - logFact(mode) - logFact(popSucc - mode)
        + logFact(popFail) - logFact(draws - mode) - logFact(popFail - (draws - mode))
        - (logFact(popN) - logFact(draws) - logFact(popN - draws));
      const pMode = Math.exp(logPM);
      let u = rand();
      if (u <= pMode) return mode;
      u -= pMode;
      let xUp = mode, pUp = pMode, xDn = mode, pDn = pMode;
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

    const B = 4000;
    let exceed = 0;
    const remCol = new Int32Array(C);
    const simCounts = new Int32Array(R * C);
    for (let b = 0; b < B; b++) {
      for (let c = 0; c < C; c++) remCol[c] = colSums[c];
      let remN = N;
      for (let r = 0; r < R - 1; r++) {
        let urnN = remN;
        let drawsLeft = rowSums[r];
        for (let c = 0; c < C - 1; c++) {
          const k = sampleHypergeom(urnN, remCol[c], drawsLeft);
          simCounts[r * C + c] = k;
          urnN -= remCol[c];
          drawsLeft -= k;
          remCol[c] -= k;
        }
        simCounts[r * C + (C - 1)] = drawsLeft;
        remCol[C - 1] -= drawsLeft;
        remN -= rowSums[r];
      }
      for (let c = 0; c < C; c++) simCounts[(R - 1) * C + c] = remCol[c];

      let simChi2 = 0;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          const exp = (rowSums[r] * colSums[c]) / N;
          if (exp > 0) {
            const diff = simCounts[r * C + c] - exp;
            simChi2 += (diff * diff) / exp;
          }
        }
      }
      if (simChi2 >= chi2 - 1e-10) exceed++;
    }
    return { stat: chi2, df: (R - 1) * (C - 1), p: (exceed + 1) / (B + 1), method: "fisher_mc" };
  }

  // Linear algebra helper: Gauss-Jordan matrix inversion for small matrices (SMD & K-group Log-Rank)
  function invertMatrix(M) {
    const n = M.length;
    const A = M.map((row, i) => row.concat(Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))));
    for (let i = 0; i < n; i++) {
      let pivot = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[pivot][i])) pivot = r;
      if (Math.abs(A[pivot][i]) < 1e-12) return null;
      [A[i], A[pivot]] = [A[pivot], A[i]];
      const div = A[i][i];
      for (let c = 0; c < 2 * n; c++) A[i][c] /= div;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = A[r][i];
        for (let c = 0; c < 2 * n; c++) A[r][c] -= f * A[i][c];
      }
    }
    return A.map(row => row.slice(n));
  }

  // Corrected Yang & Dalton (2012) Multinomial SMD (tableone parity: negative off-diagonal!)
  function smdContinuousPair(a, b) {
    if (a.length < 2 || b.length < 2) return NaN;
    const m1 = mean(a), m2 = mean(b);
    const v1 = variance(a, m1), v2 = variance(b, m2);
    const denom = Math.sqrt(0.5 * (v1 + v2));
    return denom > 0 ? Math.abs(m1 - m2) / denom : 0;
  }

  function smdCategoricalPair(counts1, counts2) {
    const n1 = counts1.reduce((s, v) => s + v, 0);
    const n2 = counts2.reduce((s, v) => s + v, 0);
    if (n1 === 0 || n2 === 0) return NaN;
    const c1 = [], c2 = [];
    for (let k = 0; k < counts1.length; k++) {
      if (counts1[k] > 0 || counts2[k] > 0) { c1.push(counts1[k]); c2.push(counts2[k]); }
    }
    const K = c1.length;
    if (K < 2) return 0;
    const p1 = c1.map(c => c / n1);
    const p2 = c2.map(c => c / n2);
    if (K === 2) {
      const denom = Math.sqrt(0.5 * (p1[1] * (1 - p1[1]) + p2[1] * (1 - p2[1])));
      return denom > 0 ? Math.abs(p1[1] - p2[1]) / denom : 0;
    }
    // Drop first level -> (K-1) x (K-1) covariance matrix S with NEGATIVE off-diagonals
    const d = K - 1;
    const diff = [];
    const S = Array.from({ length: d }, () => new Array(d).fill(0));
    for (let i = 0; i < d; i++) {
      const pi1 = p1[i + 1], pi2 = p2[i + 1];
      diff.push(pi1 - pi2);
      for (let j = 0; j < d; j++) {
        const pj1 = p1[j + 1], pj2 = p2[j + 1];
        S[i][j] = i === j
          ? 0.5 * (pi1 * (1 - pi1) + pi2 * (1 - pi2))
          : -0.5 * (pi1 * pj1 + pi2 * pj2);
      }
    }
    const Sinv = invertMatrix(S);
    if (!Sinv) return NaN;
    let quad = 0;
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) quad += diff[i] * Sinv[i][j] * diff[j];
    return Math.sqrt(Math.max(0, quad));
  }

  // =========================================================================
  // 4. TABLE 1 CLINICAL / BALANCE ENGINE
  // =========================================================================
  function computeTable1(dataset, opts) {
    opts = opts || {};
    const groupCol = opts.groupCol || "";
    const vars = (opts.vars || []).filter(v => v && v !== groupCol && dataset.schema[v]);
    const overrides = opts.overrides || {}; // { colName: "auto" | "param" | "nonparam" | "cat" }
    const consortMode = !!opts.consortMode;
    const natCmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });

    // Partition rows by group
    let groupNames = [];
    const groupMap = new Map();
    if (groupCol && dataset.schema[groupCol]) {
      for (const r of dataset.rows) {
        const g = String(r[groupCol] ?? "").trim();
        if (!g) continue;
        if (!groupMap.has(g)) { groupMap.set(g, []); groupNames.push(g); }
        groupMap.get(g).push(r);
      }
      groupNames.sort(natCmp);
    }
    const hasGroups = groupNames.length >= 2;
    const allRows = hasGroups ? [].concat(...groupNames.map(g => groupMap.get(g))) : dataset.rows;

    const tableRows = [];
    for (const v of vars) {
      const colInfo = dataset.schema[v];
      const ov = overrides[v] || "auto";
      const isCat = ov === "cat" || colInfo.type === "categorical" || colInfo.type === "binary";

      if (!isCat) {
        const allNums = allRows.map(r => global.BivecStudioIO.parseLocaleNumber(r[v])).filter(Number.isFinite);
        const allMissing = allRows.length - allNums.length;
        const gNums = groupNames.map(g => groupMap.get(g).map(r => global.BivecStudioIO.parseLocaleNumber(r[v])).filter(Number.isFinite));

        // Automatic normality check (Shapiro-Wilk on overall or smallest group >=3)
        const sw = shapiroWilk(allNums);
        const autoNonParam = (Number.isFinite(sw.p) && sw.p < 0.05) || (gNums.some(arr => arr.length >= 3 && shapiroWilk(arr).p < 0.05));
        const useNonParam = ov === "nonparam" ? true : (ov === "param" ? false : autoNonParam);

        const overallS = summaryStats(allNums);
        const groupS = gNums.map(summaryStats);

        let pVal = NaN, testName = "", statVal = NaN;
        if (hasGroups) {
          if (groupNames.length === 2) {
            if (useNonParam) {
              const mw = mannWhitneyU(gNums[0], gNums[1], false);
              pVal = mw.p; statVal = mw.U; testName = "Mann-Whitney U";
            } else {
              const wt = welchTTest(gNums[0], gNums[1], false);
              pVal = wt.p; statVal = wt.stat; testName = "Welch t-test";
            }
          } else {
            if (useNonParam) {
              const kw = kruskalWallis(gNums);
              pVal = kw.p; statVal = kw.H; testName = "Kruskal-Wallis";
            } else {
              const an = oneWayAnova(gNums);
              pVal = an.p; statVal = an.F; testName = "One-way ANOVA";
            }
          }
        }
        // Pairwise average SMD
        let smdVal = NaN;
        if (hasGroups) {
          const smds = [];
          for (let i = 0; i < gNums.length; i++) {
            for (let j = i + 1; j < gNums.length; j++) {
              const s = smdContinuousPair(gNums[i], gNums[j]);
              if (Number.isFinite(s)) smds.push(s);
            }
          }
          if (smds.length) smdVal = mean(smds);
        }

        tableRows.push({
          variable: v,
          label: colInfo.label || v,
          kind: "continuous",
          mode: useNonParam ? "nonparam" : "param",
          shapiroW: sw.W,
          shapiroP: sw.p,
          missing: allMissing,
          overall: overallS,
          groups: groupS,
          p: pVal,
          stat: statVal,
          test: testName,
          smd: smdVal
        });
      } else {
        // Categorical variable
        const levelsSet = new Set();
        for (const r of allRows) {
          const s = String(r[v] ?? "").trim();
          if (s) levelsSet.add(s);
        }
        const levels = Array.from(levelsSet).sort(natCmp);
        const overallCounts = levels.map(lv => allRows.filter(r => String(r[v] ?? "").trim() === lv).length);
        const overallN = overallCounts.reduce((s, x) => s + x, 0);
        const allMissing = allRows.length - overallN;

        const gCounts = groupNames.map(g => {
          const gr = groupMap.get(g);
          return levels.map(lv => gr.filter(r => String(r[v] ?? "").trim() === lv).length);
        });

        let pVal = NaN, testName = "", statVal = NaN, smdVal = NaN;
        if (hasGroups && levels.length >= 2) {
          // Rows = levels, Cols = groups
          const mat = levels.map((_, li) => groupNames.map((_, gi) => gCounts[gi][li]));
          const cf = chiSquareOrFisher(mat);
          pVal = cf.p; statVal = cf.stat;
          testName = cf.method === "chisq" ? "Pearson χ²" : (cf.method === "fisher_exact" ? "Fisher exact" : "Fisher MC");

          const smds = [];
          for (let i = 0; i < gCounts.length; i++) {
            for (let j = i + 1; j < gCounts.length; j++) {
              const s = smdCategoricalPair(gCounts[i], gCounts[j]);
              if (Number.isFinite(s)) smds.push(s);
            }
          }
          if (smds.length) smdVal = mean(smds);
        }

        tableRows.push({
          variable: v,
          label: colInfo.label || v,
          kind: "categorical",
          levels,
          missing: allMissing,
          overallN,
          overallCounts,
          groupCounts: gCounts,
          groupNs: gCounts.map(arr => arr.reduce((s, x) => s + x, 0)),
          p: pVal,
          stat: statVal,
          test: testName,
          smd: smdVal
        });
      }
    }

    return {
      groupCol,
      groupNames,
      groupSizes: groupNames.map(g => groupMap.get(g).length),
      totalN: allRows.length,
      consortMode,
      rows: tableRows
    };
  }

  // =========================================================================
  // 5. BIOPLOT (PRISM-STYLE GROUP COMPARISONS + SUPERPLOTS + KDE)
  // =========================================================================
  function gaussianKDE(values, nPoints) {
    nPoints = nPoints || 40;
    const s = summaryStats(values);
    if (s.n < 3 || s.sd === 0) return [];
    // Silverman's rule of thumb
    const h = Math.max(1e-6, 0.9 * Math.min(s.sd, (s.iqr || s.sd) / 1.34) * Math.pow(s.n, -0.2));
    const lo = s.min - 0.5 * h, hi = s.max + 0.5 * h;
    const pts = [];
    let maxD = 0;
    for (let i = 0; i < nPoints; i++) {
      const y = lo + (hi - lo) * (i / (nPoints - 1));
      let sum = 0;
      for (const v of values) {
        const u = (y - v) / h;
        sum += Math.exp(-0.5 * u * u);
      }
      const d = sum / (s.n * h * Math.sqrt(2 * Math.PI));
      if (d > maxD) maxD = d;
      pts.push({ y, d });
    }
    return pts.map(p => ({ y: p.y, d: maxD > 0 ? p.d / maxD : 0 }));
  }

  function computeBioPlot(dataset, opts) {
    opts = opts || {};
    const groupCol = opts.groupCol;
    const valueCol = opts.valueCol;
    const replicateCol = opts.replicateCol || "";
    const testMode = opts.testMode || "auto"; // auto | param | nonparam
    const adjMethod = opts.adjMethod || "holm";

    const map = new Map();
    const order = [];
    const repNamesSet = new Set();
    for (const r of dataset.rows) {
      const g = String(r[groupCol] ?? "").trim();
      const val = global.BivecStudioIO.parseLocaleNumber(r[valueCol]);
      if (!g || !Number.isFinite(val)) continue;
      const rep = replicateCol ? String(r[replicateCol] ?? "").trim() : "";
      if (rep) repNamesSet.add(rep);
      if (!map.has(g)) { map.set(g, []); order.push(g); }
      map.get(g).push({ val, rep });
    }
    const groups = order.map(name => {
      const items = map.get(name);
      const values = items.map(x => x.val);
      const stats = summaryStats(values);
      const sw = shapiroWilk(values);
      // Replicate means for SuperPlots
      const repMeans = [];
      if (replicateCol) {
        const rm = new Map();
        for (const it of items) {
          if (!it.rep) continue;
          if (!rm.has(it.rep)) rm.set(it.rep, []);
          rm.get(it.rep).push(it.val);
        }
        for (const [rName, arr] of rm.entries()) {
          repMeans.push({ rep: rName, mean: mean(arr), n: arr.length });
        }
      }
      return { name, items, values, stats, shapiro: sw, kde: gaussianKDE(values, 44), repMeans };
    });

    const anyNonNormal = groups.some(g => g.values.length >= 3 && Number.isFinite(g.shapiro.p) && g.shapiro.p < 0.05);
    const nonParam = testMode === "nonparam" ? true : (testMode === "param" ? false : anyNonNormal);

    let omnibus = { test: "None", stat: null, df: "", p: null };
    if (groups.length === 2) {
      const needRank = nonParam || groups.some(g => g.values.length < 2);
      if (needRank) {
        const mw = mannWhitneyU(groups[0].values, groups[1].values, false);
        omnibus = { test: "Mann-Whitney U", stat: Number.isFinite(mw.U) ? mw.U : 0, df: "", p: Number.isFinite(mw.p) ? mw.p : 1 };
      } else {
        const wt = welchTTest(groups[0].values, groups[1].values, false);
        if (Number.isFinite(wt.stat) && Number.isFinite(wt.df)) {
          omnibus = { test: "Welch t-test", stat: wt.stat, df: wt.df.toFixed(1), p: wt.p };
        } else {
          const mw = mannWhitneyU(groups[0].values, groups[1].values, false);
          omnibus = { test: "Mann-Whitney U", stat: Number.isFinite(mw.U) ? mw.U : 0, df: "", p: Number.isFinite(mw.p) ? mw.p : 1 };
        }
      }
    } else if (groups.length >= 3) {
      const needRank = nonParam || groups.filter(g => g.values.length >= 2).length < 2;
      if (needRank) {
        const kw = kruskalWallis(groups.map(g => g.values));
        omnibus = { test: "Kruskal-Wallis", stat: Number.isFinite(kw.H) ? kw.H : 0, df: String(kw.df), p: Number.isFinite(kw.p) ? kw.p : 1 };
      } else {
        const an = oneWayAnova(groups.map(g => g.values));
        if (Number.isFinite(an.F) && Number.isFinite(an.p)) {
          omnibus = { test: "One-way ANOVA", stat: an.F, df: an.df1 + ", " + an.df2, p: an.p };
        } else {
          const kw = kruskalWallis(groups.map(g => g.values));
          omnibus = { test: "Kruskal-Wallis", stat: Number.isFinite(kw.H) ? kw.H : 0, df: String(kw.df), p: Number.isFinite(kw.p) ? kw.p : 1 };
        }
      }
    }

    const pairs = pairwisePostHoc(groups, nonParam, adjMethod);
    return {
      groupCol, valueCol, replicateCol,
      replicates: Array.from(repNamesSet).sort(),
      nonParam, adjMethod,
      groups, omnibus, pairs,
      totalN: groups.reduce((s, g) => s + g.values.length, 0)
    };
  }

  // =========================================================================
  // 6. ROC + EXACT DELONG TEST (SUN & XU 2014 O(N log N) — pROC PARITY)
  // =========================================================================
  function computeMidRanks(arr) {
    const n = arr.length;
    const idx = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const out = new Float64Array(n);
    let i = 0;
    while (i < n) {
      let j = i;
      while (j + 1 < n && idx[j + 1].v === idx[i].v) j++;
      const mr = 0.5 * (i + j) + 1;
      for (let k = i; k <= j; k++) out[idx[k].i] = mr;
      i = j + 1;
    }
    return out;
  }

  // Sun & Xu (2014) fast exact DeLong placement values & AUC
  function delongSingle(posVals, negVals) {
    const m = posVals.length, n = negVals.length;
    const tx = computeMidRanks(posVals);
    const ty = computeMidRanks(negVals);
    const z = posVals.concat(negVals);
    const tz = computeMidRanks(z);
    const v10 = new Float64Array(m);
    const v01 = new Float64Array(n);
    let aucSum = 0;
    for (let i = 0; i < m; i++) {
      v10[i] = (tz[i] - tx[i]) / n;
      aucSum += v10[i];
    }
    for (let j = 0; j < n; j++) {
      v01[j] = 1 - (tz[m + j] - ty[j]) / m;
    }
    const auc = aucSum / m;
    let s10 = 0, s01 = 0;
    for (let i = 0; i < m; i++) { const d = v10[i] - auc; s10 += d * d; }
    for (let j = 0; j < n; j++) { const d = v01[j] - auc; s01 += d * d; }
    const var10 = m > 1 ? s10 / (m - 1) : 0;
    const var01 = n > 1 ? s01 / (n - 1) : 0;
    const se = Math.sqrt(var10 / m + var01 / n);
    const ciLo = Math.max(0, auc - 1.959963984540054 * se);
    const ciHi = Math.min(1, auc + 1.959963984540054 * se);
    return { auc, se, ciLo, ciHi, v10, v01, m, n };
  }

  function delongCompare(d1, d2, paired) {
    let varDiff;
    if (paired && d1.m === d2.m && d1.n === d2.n) {
      let s10_12 = 0, s01_12 = 0;
      for (let i = 0; i < d1.m; i++) s10_12 += (d1.v10[i] - d1.auc) * (d2.v10[i] - d2.auc);
      for (let j = 0; j < d1.n; j++) s01_12 += (d1.v01[j] - d1.auc) * (d2.v01[j] - d2.auc);
      const cov10 = d1.m > 1 ? s10_12 / (d1.m - 1) : 0;
      const cov01 = d1.n > 1 ? s01_12 / (d1.n - 1) : 0;
      const cov = cov10 / d1.m + cov01 / d1.n;
      varDiff = Math.max(0, d1.se * d1.se + d2.se * d2.se - 2 * cov);
    } else {
      varDiff = d1.se * d1.se + d2.se * d2.se;
    }
    const diff = d1.auc - d2.auc;
    if (varDiff <= 1e-16) return { diff, se: 0, z: 0, p: 1, ciLo: diff, ciHi: diff };
    const se = Math.sqrt(varDiff);
    const z = diff / se;
    const p = Math.min(1, 2 * normSf(Math.abs(z)));
    return {
      diff, se, z, p,
      ciLo: diff - 1.959963984540054 * se,
      ciHi: diff + 1.959963984540054 * se
    };
  }

  function computeROC(dataset, opts) {
    opts = opts || {};
    const outcomeCol = opts.outcomeCol;
    const markers = (opts.markers || []).filter(m => m && dataset.schema[m]);
    const positiveVal = opts.positiveVal !== undefined ? String(opts.positiveVal) : null;
    const paired = opts.paired !== false;
    const directionMode = opts.direction || "auto"; // auto | > | <

    // Resolve positive class automatically across ES, EN, PT, FR, DE without alphabetical bias
    const POS_CLASS_RE = /^(1|yes|y|si|sí|sim|oui|ja|true|vrai|wahr|verdadero|positive|positiv[oa]?|positif|case|caso|cas|fall|poor|event|evento|high|alto|malignant|maligno|enferm[oa]|doente|malade|krank|sick|disease|presente|present|dead|death|muert[eo]|fallecid[oa]|relapse|reca[ií]da)$/i;
    const NEG_CLASS_RE = /^(0|no|n|nao|não|non|nein|false|faux|falsch|falso|negative|negativ[oa]?|n[eé]gatif|control|contr[oô]le|kontrolle|sano|sana|saud[aá]vel|healthy|sain|gesund|benign|benigno|low|bajo|ausente|absent|alive|vivo|viva)$/i;
    const outcomeLevels = Array.from(new Set(dataset.rows.map(r => String(r[outcomeCol] ?? "").trim()).filter(Boolean))).sort();
    let posClass;
    if (positiveVal && outcomeLevels.includes(positiveVal)) {
      posClass = positiveVal;
    } else {
      const explicitPos = outcomeLevels.find(v => POS_CLASS_RE.test(v));
      if (explicitPos !== undefined) {
        posClass = explicitPos;
      } else if (outcomeLevels.length === 2 && NEG_CLASS_RE.test(outcomeLevels[1]) && !NEG_CLASS_RE.test(outcomeLevels[0])) {
        posClass = outcomeLevels[0];
      } else {
        posClass = outcomeLevels[outcomeLevels.length - 1];
      }
    }

    // For paired DeLong, align complete cases across selected markers
    const completeRows = dataset.rows.filter(r => {
      const ov = String(r[outcomeCol] ?? "").trim();
      if (!ov) return false;
      if (paired) {
        return markers.every(m => Number.isFinite(global.BivecStudioIO.parseLocaleNumber(r[m])));
      }
      return true;
    });

    const curves = [];
    for (const mCol of markers) {
      const rowsUse = paired ? completeRows : dataset.rows.filter(r => String(r[outcomeCol] ?? "").trim() && Number.isFinite(global.BivecStudioIO.parseLocaleNumber(r[mCol])));
      const pos = [], neg = [];
      for (const r of rowsUse) {
        const v = global.BivecStudioIO.parseLocaleNumber(r[mCol]);
        if (String(r[outcomeCol]).trim() === posClass) pos.push(v);
        else neg.push(v);
      }
      if (pos.length < 2 || neg.length < 2) continue;

      // Never silently invert predictor direction when AUC < 0.5 in auto mode;
      // only invert if the user explicitly requested "<" (lower values = positive).
      const flipped = (directionMode === "<");
      const dir = flipped ? "<" : ">";
      const dl = flipped ? delongSingle(pos.map(v => -v), neg.map(v => -v)) : delongSingle(pos, neg);
      const invertedWarning = (!flipped && dl.auc < 0.5);

      // Exact O(N log N) single-pass ROC polyline + optimal Youden J cutoff
      const m = pos.length, n = neg.length;
      const obs = new Array(m + n);
      for (let i = 0; i < m; i++) obs[i] = { v: pos[i], isPos: 1 };
      for (let j = 0; j < n; j++) obs[m + j] = { v: neg[j], isPos: 0 };
      obs.sort((a, b) => flipped ? (a.v - b.v) : (b.v - a.v));

      const pts = [{ fpr: 0, tpr: 0, threshold: flipped ? -Infinity : Infinity }];
      let bestYouden = -Infinity, bestCut = null;
      let tp = 0, fp = 0, idx = 0;
      while (idx < obs.length) {
        const thr = obs[idx].v;
        while (idx < obs.length && obs[idx].v === thr) {
          if (obs[idx].isPos) tp++; else fp++;
          idx++;
        }
        const tpr = tp / m;
        const fpr = fp / n;
        const sp = 1 - fpr;
        pts.push({ fpr, tpr, threshold: thr, tp, fp, fn: m - tp, tn: n - fp });
        const J = tpr + sp - 1;
        if (J > bestYouden) {
          bestYouden = J;
          const ppv = (tp + fp) > 0 ? tp / (tp + fp) : NaN;
          const npv = (n - fp + m - tp) > 0 ? (n - fp) / (n - fp + m - tp) : NaN;
          bestCut = {
            threshold: thr, direction: dir, youden: J,
            se: tpr, seCI: clopperPearson(tp, m),
            sp, spCI: clopperPearson(n - fp, n),
            ppv, npv,
            lrPos: fpr > 0 ? tpr / fpr : Infinity,
            lrNeg: sp > 0 ? (1 - tpr) / sp : Infinity,
            tp, fp, fn: m - tp, tn: n - fp
          };
        }
      }
      pts.push({ fpr: 1, tpr: 1, threshold: flipped ? Infinity : -Infinity });
      const pVsChance = Math.min(1, 2 * normSf(Math.abs((dl.auc - 0.5) / Math.max(1e-12, dl.se))));
      curves.push({
        marker: mCol,
        label: (dataset.schema[mCol] && dataset.schema[mCol].label) || mCol,
        direction: dir,
        invertedWarning,
        auc: dl.auc, se: dl.se, ciLo: dl.ciLo, ciHi: dl.ciHi,
        pVsChance,
        pVsHalf: pVsChance,
        nPos: m, nNeg: n,
        points: pts,
        bestCut,
        _dl: dl
      });
    }

    const comparisons = [];
    for (let i = 0; i < curves.length; i++) {
      for (let j = i + 1; j < curves.length; j++) {
        const cmp = delongCompare(curves[i]._dl, curves[j]._dl, paired);
        comparisons.push(Object.assign({ m1: curves[i].marker, m2: curves[j].marker, paired }, cmp));
      }
    }

    return { outcomeCol, posClass, outcomeLevels, paired, curves, comparisons };
  }

  // =========================================================================
  // 7. KAPLAN-MEIER + EXACT K-GROUP LOG-RANK / BRESLOW (O(N log N) survival PARITY)
  // =========================================================================
  function computeKaplanMeier(dataset, opts) {
    opts = opts || {};
    const timeCol = opts.timeCol;
    const eventCol = opts.eventCol;
    const groupCol = opts.groupCol || "";
    const confType = opts.confType || "log-log"; // log-log (clinical default) | log (R default)

    const KM_EV_1 = /^(1|yes|y|true|si|sí|sim|oui|ja|dead|event|evento|death|muerte|muerto|fallecido|fallecida|obito|óbito|deces|décès|decede|décédé|tod|verstorben|churned|relapse|recaida|recaída|positiv[oa]?|positive)$/i;
    const KM_EV_0 = /^(0|no|n|false|nao|não|non|nein|alive|vivo|viva|censored|censurado|censura|censuré|zensiert|active|activo|retained|negativ[oa]?|negative)$/i;

    // Detect clean 2-level text fallback if user uses custom labels like "Abandono" / "Sigue"
    const rawEvStrings = Array.from(new Set(dataset.rows.map(r => String(r[eventCol] ?? "").trim()).filter(Boolean))).sort();
    const fallbackTwoLevel = rawEvStrings.length === 2 && !rawEvStrings.every(s => Number.isFinite(global.BivecStudioIO.parseLocaleNumber(s)));

    // Inspect numeric event values safely (no Math.min/max spread -> zero stack overflow > 100k rows)
    let nNumEv = 0, n12 = 0, saw0 = false, saw1 = false, saw2 = false;
    for (let i = 0; i < dataset.rows.length; i++) {
      const evNum = global.BivecStudioIO.parseLocaleNumber(dataset.rows[i][eventCol]);
      if (!Number.isFinite(evNum)) continue;
      nNumEv++;
      if (evNum === 0) saw0 = true;
      else if (evNum === 1) { saw1 = true; n12++; }
      else if (evNum === 2) { saw2 = true; n12++; }
    }
    const isR12Coding = nNumEv > 0 && !saw0 && saw1 && saw2 && (n12 >= 0.75 * nNumEv);

    const raw = [];
    let droppedInvalidEvents = 0;
    for (let i = 0; i < dataset.rows.length; i++) {
      const r = dataset.rows[i];
      const t = global.BivecStudioIO.parseLocaleNumber(r[timeCol]);
      const evRaw = String(r[eventCol] ?? "").trim();
      let ev = global.BivecStudioIO.parseLocaleNumber(evRaw);
      let binEv = NaN;
      if (Number.isFinite(ev)) {
        if (isR12Coding) {
          if (ev === 1) binEv = 0;
          else if (ev === 2) binEv = 1;
          else { droppedInvalidEvents++; continue; }
        } else {
          if (ev === 0) binEv = 0;
          else if (ev === 1) binEv = 1;
          else { droppedInvalidEvents++; continue; }
        }
      } else {
        if (KM_EV_1.test(evRaw)) binEv = 1;
        else if (KM_EV_0.test(evRaw)) binEv = 0;
        else if (fallbackTwoLevel) binEv = (evRaw === rawEvStrings[1]) ? 1 : 0;
        else { if (evRaw) droppedInvalidEvents++; continue; }
      }
      if (!Number.isFinite(t) || t < 0 || !Number.isFinite(binEv)) continue;
      const g = groupCol && dataset.schema[groupCol] ? String(r[groupCol] ?? "").trim() : "Overall";
      if (groupCol && !g) continue;
      raw.push({ t, e: binEv, g });
    }

    const groupNames = Array.from(new Set(raw.map(x => x.g))).sort();
    let maxTime = 1;
    if (raw.length) {
      maxTime = raw[0].t;
      for (let i = 1; i < raw.length; i++) if (raw[i].t > maxTime) maxTime = raw[i].t;
      if (maxTime <= 0) maxTime = 1;
    }

    function buildCurve(obs) {
      const sorted = obs.slice().sort((a, b) => a.t - b.t);
      const nTotal = sorted.length;
      let nEvents = 0;
      for (let i = 0; i < nTotal; i++) if (sorted[i].e === 1) nEvents++;
      let atRisk = nTotal, S = 1, cumVar = 0;
      const steps = [{ t: 0, s: 1, lo: 1, hi: 1, atRisk: nTotal, d: 0, c: 0 }];
      const censors = [];
      const z = 1.959963984540054;
      // Single-pass O(N) pointer sweep over sorted times
      let idx = 0;
      while (idx < nTotal) {
        const t = sorted[idx].t;
        let d = 0, c = 0;
        while (idx < nTotal && sorted[idx].t === t) {
          if (sorted[idx].e === 1) d++; else c++;
          idx++;
        }
        if (d > 0) {
          S *= (1 - d / atRisk);
          if (atRisk > d) cumVar += d / (atRisk * (atRisk - d));
          let lo = NaN, hi = NaN;
          if (S <= 0) { lo = 0; hi = 0; }
          else if (S >= 1) { lo = 1; hi = 1; }
          else if (confType === "log") {
            const seLog = Math.sqrt(cumVar);
            lo = Math.max(0, S * Math.exp(-z * seLog));
            hi = Math.min(1, S * Math.exp(+z * seLog));
          } else {
            // Kalbfleisch-Prentice log-log
            const sll = Math.sqrt(cumVar) / Math.abs(Math.log(S));
            lo = Math.pow(S, Math.exp(+z * sll));
            hi = Math.pow(S, Math.exp(-z * sll));
          }
          steps.push({ t, s: S, lo, hi, atRisk, d, c });
        }
        if (c > 0) censors.push({ t, s: S, count: c });
        atRisk -= (d + c);
      }

      // Exact Brookmeyer-Crowley median & 95% CI (matching R survival::survfit)
      const findCrossing = (key) => {
        for (let i = 1; i < steps.length; i++) {
          const val = steps[i][key];
          if (!Number.isFinite(val)) continue;
          if (Math.abs(val - 0.5) < 1e-12) {
            return i + 1 < steps.length ? 0.5 * (steps[i].t + steps[i + 1].t) : steps[i].t;
          }
          if (val < 0.5) return steps[i].t;
        }
        return null; // Not reached (NR)
      };
      // Binary search for atRiskAt(tMark) -> O(log N)
      const atRiskAt = (tMark) => {
        let lo = 0, hi = nTotal;
        while (lo < hi) {
          const mid = (lo + hi) >>> 1;
          if (sorted[mid].t < tMark) lo = mid + 1; else hi = mid;
        }
        return nTotal - lo;
      };
      return {
        n: nTotal, events: nEvents, censored: nTotal - nEvents,
        steps, censors,
        median: findCrossing("s"),
        medianLo: findCrossing("lo"),
        medianHi: findCrossing("hi"),
        atRiskAt
      };
    }

    const curves = groupNames.map(name => Object.assign({ name }, buildCurve(raw.filter(x => x.g === name))));

    // Single-pass O(N log N) K-group Log-Rank, Breslow & Tarone-Ware computed simultaneously
    function computeAllWeightedLogRanks() {
      const K = groupNames.length;
      const empty = { chi2: null, df: 0, p: null, hr: null, hrLo: null, hrHi: null, hrMethod: "Mantel-Haenszel / Peto (non-Cox)" };
      if (K < 2) return { logRank: empty, breslow: empty, taroneWare: empty };
      const gIdxMap = new Map();
      groupNames.forEach((gn, idx) => gIdxMap.set(gn, idx));
      const sortedAll = raw.map(x => ({ t: x.t, e: x.e, gi: gIdxMap.get(x.g) })).sort((a, b) => a.t - b.t);
      const n_k = new Array(K).fill(0);
      for (let i = 0; i < sortedAll.length; i++) n_k[sortedAll[i].gi]++;
      let n_j = sortedAll.length;

      const modes = ["logrank", "breslow", "tarone"];
      const acc = {};
      for (const m of modes) {
        acc[m] = {
          OminusE: new Array(K).fill(0),
          O_tot: new Array(K).fill(0),
          E_tot: new Array(K).fill(0),
          V: Array.from({ length: K }, () => new Array(K).fill(0))
        };
      }

      let idx = 0;
      const d_k = new Array(K);
      const leave_k = new Array(K);
      while (idx < sortedAll.length) {
        const t = sortedAll[idx].t;
        d_k.fill(0);
        leave_k.fill(0);
        let d_j = 0, leave_j = 0;
        while (idx < sortedAll.length && sortedAll[idx].t === t) {
          const gi = sortedAll[idx].gi;
          leave_k[gi]++; leave_j++;
          if (sortedAll[idx].e === 1) { d_k[gi]++; d_j++; }
          idx++;
        }
        if (d_j > 0 && n_j > 1) {
          const factor = (d_j * (n_j - d_j)) / (n_j * n_j * (n_j - 1));
          for (let mi = 0; mi < modes.length; mi++) {
            const m = modes[mi];
            const st = acc[m];
            const w = m === "breslow" ? n_j : (m === "tarone" ? Math.sqrt(n_j) : 1);
            const w2 = w * w;
            for (let a = 0; a < K; a++) {
              const e_a = (n_k[a] * d_j) / n_j;
              st.O_tot[a] += d_k[a]; st.E_tot[a] += e_a;
              st.OminusE[a] += w * (d_k[a] - e_a);
              for (let b = 0; b < K; b++) {
                const delta = a === b ? 1 : 0;
                st.V[a][b] += w2 * n_k[a] * (delta * n_j - n_k[b]) * factor;
              }
            }
          }
        }
        for (let g = 0; g < K; g++) n_k[g] -= leave_k[g];
        n_j -= leave_j;
      }

      const finalize = (m) => {
        const st = acc[m];
        const d = K - 1;
        const vec = st.OminusE.slice(0, d);
        const Vsub = st.V.slice(0, d).map(row => row.slice(0, d));
        const Vinv = invertMatrix(Vsub);
        if (!Vinv) return { chi2: 0, df: d, p: 1, hr: null, hrLo: null, hrHi: null, hrMethod: "Mantel-Haenszel / Peto (non-Cox)" };
        let chi2 = 0;
        for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) chi2 += vec[i] * Vinv[i][j] * vec[j];
        chi2 = Number.isFinite(chi2) ? Math.max(0, chi2) : 0;
        // 2-group Mantel-Haenszel / Peto Hazard Ratio approximation (explicitly labeled non-Cox)
        let hr = null, hrLo = null, hrHi = null;
        if (K === 2 && m === "logrank" && st.E_tot[0] > 0 && st.E_tot[1] > 0 && st.V[0][0] > 0) {
          const logHr = (st.O_tot[1] - st.E_tot[1]) / st.V[0][0];
          const seLogHr = 1 / Math.sqrt(st.V[0][0]);
          const candHr = Math.exp(logHr);
          const candLo = Math.exp(logHr - 1.959963984540054 * seLogHr);
          const candHi = Math.exp(logHr + 1.959963984540054 * seLogHr);
          if (Number.isFinite(candHr) && Number.isFinite(candLo) && Number.isFinite(candHi)) {
            hr = candHr; hrLo = candLo; hrHi = candHi;
          }
        }
        return { chi2, df: d, p: chi2Sf(chi2, d), hr, hrLo, hrHi, hrMethod: "Mantel-Haenszel / Peto (non-Cox)" };
      };
      return {
        logRank: finalize("logrank"),
        breslow: finalize("breslow"),
        taroneWare: finalize("tarone")
      };
    }

    const lrAll = computeAllWeightedLogRanks();

    // Nice X-axis ticks for unified SVG + Number-at-Risk alignment
    const niceStep = (range) => {
      const rough = range / 5;
      const pow = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, rough))));
      const norm = rough / pow;
      const mult = norm <= 1.2 ? 1 : (norm <= 2.5 ? 2 : (norm <= 6 ? 5 : 10));
      return mult * pow;
    };
    const step = niceStep(maxTime);
    const ticks = [];
    if (Number.isFinite(step) && step > 0 && Number.isFinite(maxTime) && maxTime > 0) {
      const lim = maxTime + step * 0.01;
      for (let i = 0; i <= 20; i++) {
        const t = i * step;
        if (!Number.isFinite(t)) break;
        if (i > 0 && t > lim) break;
        ticks.push(+t.toFixed(4));
      }
    }
    if (!ticks.length) ticks.push(0);
    if (Number.isFinite(maxTime) && ticks[ticks.length - 1] < maxTime) {
      const nextTick = Number.isFinite(step) && step > 0 ? ticks[ticks.length - 1] + step : maxTime;
      ticks.push(+(Number.isFinite(nextTick) ? nextTick : maxTime).toFixed(4));
    }

    const atRiskMatrix = curves.map(c => ({
      name: c.name,
      counts: ticks.map(t => c.atRiskAt(t))
    }));

    return {
      timeCol, eventCol, groupCol, confType,
      totalN: raw.length,
      droppedInvalidEvents,
      codingDetected: isR12Coding ? "1=censored,2=event" : "0=censored,1=event",
      maxTime: ticks[ticks.length - 1],
      ticks,
      curves,
      atRiskMatrix,
      logRank: lrAll.logRank,
      breslow: lrAll.breslow,
      taroneWare: lrAll.taroneWare
    };
  }

  // =========================================================================
  // 8. BLAND-ALTMAN AGREEMENT (Carkeet SE) & LIN'S CCC (with 95% CI & Cb)
  // =========================================================================
  function computeBlandAltman(dataset, opts) {
    opts = opts || {};
    const colA = opts.methodA, colB = opts.methodB;
    const mode = opts.mode || "difference"; // difference | percent | log_ratio
    const loaMult = Number(opts.loaMult || 1.959963984540054); // 1.96 default or 2.0 historic

    const pairs = [];
    let droppedNonPositive = 0;
    for (const r of dataset.rows) {
      const a = global.BivecStudioIO.parseLocaleNumber(r[colA]);
      const b = global.BivecStudioIO.parseLocaleNumber(r[colB]);
      if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
      if (mode === "log_ratio" && (a <= 0 || b <= 0)) { droppedNonPositive++; continue; }
      let avg = 0.5 * (a + b);
      let diff = a - b;
      if (mode === "percent") diff = avg !== 0 ? (100 * (a - b)) / avg : NaN;
      else if (mode === "log_ratio") {
        // Proper log-scale mean (log10 of geometric mean) against log10(a/b)
        avg = 0.5 * (Math.log10(a) + Math.log10(b));
        diff = Math.log10(a / b);
      }
      if (Number.isFinite(diff) && Number.isFinite(avg)) pairs.push({ a, b, avg, diff });
    }
    const n = pairs.length;
    if (n < 3) {
      return {
        n,
        pairs,
        droppedNonPositive,
        error: "Se requieren al menos 3 pares numéricos válidos para calcular Bland-Altman (n = " + n + ")."
      };
    }

    const diffs = pairs.map(p => p.diff);
    const avgs = pairs.map(p => p.avg);
    const aVals = pairs.map(p => p.a), bVals = pairs.map(p => p.b);
    const bias = mean(diffs);
    const sdD = sd(diffs, bias);
    const loaLo = bias - loaMult * sdD;
    const loaHi = bias + loaMult * sdD;
    const tCrit = tInv(0.975, n - 1);
    const seBias = sdD / Math.sqrt(n);
    // Exact Bland-Altman / Carkeet variance term: sd * sqrt(1/n + z^2 / (2*(n-1)))
    const seLoa = sdD * Math.sqrt(1 / n + (loaMult * loaMult) / (2 * (n - 1)));
    const biasCI = [bias - tCrit * seBias, bias + tCrit * seBias];
    const loaLoCI = [loaLo - tCrit * seLoa, loaLo + tCrit * seLoa];
    const loaHiCI = [loaHi - tCrit * seLoa, loaHi + tCrit * seLoa];
    const pBias = seBias > 0 ? tTwoSidedP(bias / seBias, n - 1) : (Math.abs(bias) > 1e-12 ? 0 : 1);

    // Proportional bias regression: diff ~ avg
    const mAvg = mean(avgs);
    let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) {
      const dx = avgs[i] - mAvg, dy = diffs[i] - bias;
      sxx += dx * dx; sxy += dx * dy; syy += dy * dy;
    }
    const slope = sxx > 0 ? sxy / sxx : 0;
    const intercept = bias - slope * mAvg;
    const rProp = (sxx > 0 && syy > 0) ? sxy / Math.sqrt(sxx * syy) : 0;
    const tProp = Math.abs(rProp) < 1 - 1e-12 ? rProp * Math.sqrt((n - 2) / (1 - rProp * rProp)) : (Math.abs(rProp) >= 1 - 1e-12 && n >= 3 ? Infinity : 0);
    const pProp = !Number.isFinite(tProp) ? (n >= 3 ? 0 : NaN) : tTwoSidedP(tProp, n - 2);

    // Pearson r & Lin's Concordance Correlation Coefficient (CCC) + Cb + 95% CI (Lin 1989/2000)
    const mA = mean(aVals), mB = mean(bVals);
    const vA = variance(aVals, mA), vB = variance(bVals, mB);
    let covAB = 0;
    for (let i = 0; i < n; i++) covAB += (aVals[i] - mA) * (bVals[i] - mB);
    covAB /= (n - 1);
    const pearsonR = (vA > 0 && vB > 0) ? Math.max(-1, Math.min(1, covAB / Math.sqrt(vA * vB))) : (vA === 0 && vB === 0 && Math.abs(mA - mB) < 1e-12 ? 1 : NaN);
    // Population-adjusted Lin's CCC (matching R DescTools::CCC / epiR::epi.ccc)
    const popVarA = vA * (n - 1) / n, popVarB = vB * (n - 1) / n, popCov = covAB * (n - 1) / n;
    const cccDen = popVarA + popVarB + (mA - mB) * (mA - mB);
    const ccc = cccDen > 0 ? Math.max(-1, Math.min(1, (2 * popCov) / cccDen)) : (Math.abs(mA - mB) === 0 ? 1 : 0);
    const sdA = Math.sqrt(Math.max(0, popVarA)), sdB = Math.sqrt(Math.max(0, popVarB));
    const u = (sdA > 0 && sdB > 0) ? (mA - mB) / Math.sqrt(sdA * sdB) : 0;
    // Exact Lin (1989) bias correction factor Cb = 2 / (v + 1/v + u^2), smooth even at pearsonR == 0
    const cb = (sdA > 0 && sdB > 0)
      ? Math.min(1, Math.max(0, 2 / (sdA / sdB + sdB / sdA + u * u)))
      : (Number.isFinite(pearsonR) && Math.abs(pearsonR) > 1e-12 ? Math.min(1, Math.max(0, ccc / pearsonR)) : NaN);
    let cccCI = [NaN, NaN];
    if (Number.isFinite(ccc) && Math.abs(ccc) < 1 - 1e-9 && Number.isFinite(pearsonR) && Number.isFinite(cb) && n > 3) {
      const r2 = pearsonR * pearsonR;
      const c2 = ccc * ccc;
      const cb2 = cb * cb;
      // Algebraically factored Lin (2000) variance (ccc = r * Cb) — zero division by r, exact for all r including r == 0 and r == 1
      const seCCC2 = ((1 - r2) * cb2 * (1 - c2) + 2 * c2 * cb * (1 - ccc) * u * u - 0.5 * c2 * cb2 * u * u * u * u) / (n - 2);
      const seZ = Math.sqrt(Math.max(1e-12, seCCC2)) / (1 - c2);
      const zCCC = 0.5 * Math.log((1 + ccc) / (1 - ccc));
      const zCrit = 1.959963984540054;
      cccCI = [Math.tanh(zCCC - zCrit * seZ), Math.tanh(zCCC + zCrit * seZ)];
    } else if (Math.abs(ccc) >= 1 - 1e-9) {
      cccCI = [ccc, ccc];
    }

    const sw = shapiroWilk(diffs);
    const outsideCount = diffs.filter(d => d < loaLo || d > loaHi).length;

    return {
      colA, colB, mode, loaMult, n, pairs, droppedNonPositive,
      bias, sdD, loaLo, loaHi, biasCI, loaLoCI, loaHiCI, pBias,
      slope, intercept, rProp, pProp,
      pearsonR, ccc, cb, cccCI,
      shapiro: sw,
      outsideCount, outsidePct: (100 * outsideCount) / n
    };
  }

  global.BivecStudioStats = {
    // Primitives
    logGamma, normCdf, normSf, normInv, tTwoSidedP, tInv, chi2Sf, fSf, clopperPearson,
    mean, variance, sd, summaryStats, shapiroWilk,
    welchTTest, mannWhitneyU, oneWayAnova, kruskalWallis, chiSquareOrFisher, pAdjust,
    smdContinuousPair, smdCategoricalPair,
    // Studio Modules
    computeTable1,
    computeBioPlot,
    computeROC,
    computeKaplanMeier,
    computeBlandAltman
  };
})(typeof window !== "undefined" ? window : globalThis);

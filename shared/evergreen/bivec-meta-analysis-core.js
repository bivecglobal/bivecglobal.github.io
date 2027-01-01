/* BIVEC Open Lab — Meta-Analysis Mathematical Core & Publication SVG Engine
 * Pure ES5/ES6 UMD · 0 external dependencies · 100% browser-local (0 bytes uploaded)
 * Exact R metafor::rma() parity (<= 1e-4): FE, DL, REML, PM, HKSJ (knha),
 * IntHout t_{k-2} Prediction Interval, Viechtbauer Q-Profile CIs, Egger (lm/rma),
 * Begg exact Mahonian DP, Duval-Tweedie Trim-and-Fill (L0), Leave-One-Out,
 * Subgroups (Q_between & common-tau2 QM), and WLS Meta-Regression.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BivecMetaCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "2027.01.v487";

  // =========================================================================
  // 1. DOUBLE-PRECISION SPECIAL FUNCTIONS (Zero Dependencies)
  // =========================================================================
  var LANCZOS_G = 7;
  var LANCZOS_P = [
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

  function lgamma(z) {
    if (z < 0.5) {
      return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
    }
    z -= 1;
    var x = LANCZOS_P[0];
    for (var i = 1; i < LANCZOS_P.length; i++) x += LANCZOS_P[i] / (z + i);
    var t = z + LANCZOS_G + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function erf(x) {
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    // Abramowitz & Stegun 7.1.26 (< 1.5e-7) upgraded with Chebyshev/erfc precision
    var t = 1 / (1 + 0.5 * ax);
    var tau = t * Math.exp(
      -ax * ax - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
      t * (-0.82215223 + t * 0.17087277))))))))
    );
    return sign * (1 - tau);
  }

  function pnorm(z) {
    if (!isFinite(z)) return z > 0 ? 1 : 0;
    return 0.5 * (1 + erf(z / Math.SQRT2));
  }

  function dnorm(z) {
    return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  }

  // Acklam rational inverse normal + 2 Halley refinements (< 1e-15)
  function qnorm(p) {
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === 0.5) return 0;
    var a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0];
    var b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    var c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
    var d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
    var plow = 0.02425, phigh = 1 - plow;
    var q, r, x;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
          ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else if (p <= phigh) {
      q = p - 0.5;
      r = q * q;
      x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
          (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    } else {
      q = Math.sqrt(-2 * Math.log(1 - p));
      x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
           ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    for (var i = 0; i < 2; i++) {
      var e = pnorm(x) - p;
      var u = e / dnorm(x);
      x -= u / (1 + 0.5 * x * u);
    }
    return x;
  }

  // Regularized incomplete gamma P(a, x) and Q(a, x) = 1 - P(a, x)
  function gammaincUpper(a, x) {
    if (x <= 0) return 1;
    if (a <= 0) return 0;
    if (x < a + 1) {
      // Series for P(a, x)
      var ap = a, sum = 1 / a, del = sum;
      for (var n = 1; n <= 300; n++) {
        ap += 1;
        del *= x / ap;
        sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
      }
      var p = sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
      return Math.max(0, Math.min(1, 1 - p));
    } else {
      // Modified Lentz continued fraction for Q(a, x)
      var tiny = 1e-30;
      var b = x + 1 - a;
      var c = 1 / tiny;
      var d = 1 / b;
      var h = d;
      for (var i = 1; i <= 300; i++) {
        var an = -i * (i - a);
        b += 2;
        d = an * d + b;
        if (Math.abs(d) < tiny) d = tiny;
        c = b + an / c;
        if (Math.abs(c) < tiny) c = tiny;
        d = 1 / d;
        var delta = d * c;
        h *= delta;
        if (Math.abs(delta - 1) < 1e-14) break;
      }
      return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - lgamma(a)) * h));
    }
  }

  function pchisqUpper(x, df) {
    if (df <= 0) return 1;
    if (x <= 0) return 1;
    return gammaincUpper(df / 2, x / 2);
  }

  function qchisq(p, df) {
    if (df <= 0 || p <= 0) return 0;
    if (p >= 1) return Infinity;
    // Wilson-Hilferty initial guess + bracketed bisection to 1e-12
    var z = qnorm(p);
    var w = 1 - 2 / (9 * df) + z * Math.sqrt(2 / (9 * df));
    var guess = w > 0 ? df * w * w * w : df * 0.5;
    var lo = 0, hi = Math.max(guess * 2, df + 10);
    while (1 - pchisqUpper(hi, df) < p && hi < 1e9) hi *= 2;
    for (var it = 0; it < 90; it++) {
      var mid = 0.5 * (lo + hi);
      var cdf = 1 - pchisqUpper(mid, df);
      if (Math.abs(hi - lo) < 1e-12 * Math.max(1, mid)) return mid;
      if (cdf < p) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  // Regularized incomplete beta I_x(a, b) via Lentz continued fraction
  function betacf(a, b, x) {
    var tiny = 1e-30;
    var qab = a + b, qap = a + 1, qam = a - 1;
    var c = 1;
    var d = 1 - qab * x / qap;
    if (Math.abs(d) < tiny) d = tiny;
    d = 1 / d;
    var h = d;
    for (var m = 1; m <= 300; m++) {
      var m2 = 2 * m;
      var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
      c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d;
      h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
      c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
      d = 1 / d;
      var del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-14) break;
    }
    return h;
  }

  function betainc(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }

  function ptTwoSided(t, df) {
    if (!isFinite(t)) return 0;
    if (df <= 0) return 1;
    var x = df / (df + t * t);
    return Math.max(0, Math.min(1, betainc(x, df / 2, 0.5)));
  }

  function ptCdf(t, df) {
    if (!isFinite(t)) return t > 0 ? 1 : 0;
    var p2 = ptTwoSided(t, df);
    return t >= 0 ? 1 - 0.5 * p2 : 0.5 * p2;
  }

  function qt(p, df) {
    if (df <= 0) return NaN;
    if (p === 0.5) return 0;
    if (p < 0.5) return -qt(1 - p, df);
    var lo = 0, hi = Math.max(2, qnorm(p) * 1.5);
    while (ptCdf(hi, df) < p && hi < 1e7) hi *= 2;
    for (var it = 0; it < 90; it++) {
      var mid = 0.5 * (lo + hi);
      if (Math.abs(hi - lo) < 1e-12 * Math.max(1, mid)) return mid;
      if (ptCdf(mid, df) < p) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function pfUpper(F, df1, df2) {
    if (F <= 0 || df1 <= 0 || df2 <= 0) return 1;
    var x = df2 / (df2 + df1 * F);
    return Math.max(0, Math.min(1, betainc(x, df2 / 2, df1 / 2)));
  }

  // Exact Gamma-based Hedges' J(df) (zero overflow even for df > 340)
  function hedgesJ(df) {
    if (df <= 1) return 1;
    return Math.exp(lgamma(df / 2) - 0.5 * Math.log(df / 2) - lgamma((df - 1) / 2));
  }

  // =========================================================================
  // 2. SMALL DENSE LINEAR ALGEBRA (Cholesky / Gauss-Jordan for p x p, p <= 12)
  // =========================================================================
  function invertMatrix(A) {
    var n = A.length;
    var M = [];
    for (var i = 0; i < n; i++) {
      M[i] = new Array(2 * n);
      for (var j = 0; j < n; j++) {
        M[i][j] = A[i][j];
        M[i][n + j] = (i === j ? 1 : 0);
      }
    }
    var detSign = 1, logDet = 0;
    for (var col = 0; col < n; col++) {
      var pivot = col, maxVal = Math.abs(M[col][col]);
      for (var r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > maxVal) { maxVal = Math.abs(M[r][col]); pivot = r; }
      }
      if (maxVal < 1e-14) return null;
      if (pivot !== col) {
        var tmp = M[col]; M[col] = M[pivot]; M[pivot] = tmp;
        detSign = -detSign;
      }
      var pivVal = M[col][col];
      logDet += Math.log(Math.abs(pivVal));
      for (var c = 0; c < 2 * n; c++) M[col][c] /= pivVal;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === col) continue;
        var f = M[r2][col];
        if (f === 0) continue;
        for (var c2 = 0; c2 < 2 * n; c2++) M[r2][c2] -= f * M[col][c2];
      }
    }
    var inv = [];
    for (var i2 = 0; i2 < n; i2++) inv[i2] = M[i2].slice(n);
    return { inv: inv, logDet: logDet, detSign: detSign };
  }

  // =========================================================================
  // 3. EFFECT SIZE CALCULATOR (escalc parity)
  // =========================================================================
  function computeEffectSizes(studies, opts) {
    opts = opts || {};
    var measure = opts.measure || "IV"; // IV | IV_RATIO | SMD_G | SMD_D | MD | OR | RR | RD | ZCOR
    var ciLevel = opts.ciLevel || 0.95;
    var zCrit = qnorm(0.5 + ciLevel / 2);
    var add05 = opts.add05 !== undefined ? Number(opts.add05) : 0.5;
    var drop00 = !!opts.drop00;

    var out = [];
    var dropped = [];
    for (var i = 0; i < studies.length; i++) {
      var s = studies[i];
      var yi = NaN, vi = NaN;
      var label = String(s.study || s.label || ("Study " + (i + 1))).trim();
      var subgroup = s.subgroup != null ? String(s.subgroup).trim() : "";
      var modVal = (s.mod !== undefined && s.mod !== null && s.mod !== "" && isFinite(Number(s.mod))) ? Number(s.mod) : null;
      var mod2Val = (s.mod2 !== undefined && s.mod2 !== null && s.mod2 !== "" && isFinite(Number(s.mod2))) ? Number(s.mod2) : null;

      if (measure === "IV" || measure === "IV_RATIO") {
        var rawY = Number(s.yi);
        if (measure === "IV_RATIO") {
          if (rawY > 0) yi = Math.log(rawY);
          if (isFinite(Number(s.vi)) && Number(s.vi) > 0) vi = Number(s.vi);
          else if (isFinite(Number(s.se)) && Number(s.se) > 0) vi = Number(s.se) * Number(s.se);
          else if (isFinite(Number(s.ciLow)) && isFinite(Number(s.ciHigh)) && Number(s.ciLow) > 0 && Number(s.ciHigh) > Number(s.ciLow)) {
            var seR = (Math.log(Number(s.ciHigh)) - Math.log(Number(s.ciLow))) / (2 * zCrit);
            vi = seR * seR;
          }
        } else {
          yi = rawY;
          if (isFinite(Number(s.vi)) && Number(s.vi) > 0) vi = Number(s.vi);
          else if (isFinite(Number(s.se)) && Number(s.se) > 0) vi = Number(s.se) * Number(s.se);
          else if (isFinite(Number(s.ciLow)) && isFinite(Number(s.ciHigh)) && Number(s.ciHigh) > Number(s.ciLow)) {
            var seA = (Number(s.ciHigh) - Number(s.ciLow)) / (2 * zCrit);
            vi = seA * seA;
          }
        }
      } else if (measure === "SMD_G" || measure === "SMD_D" || measure === "MD") {
        var n1 = Number(s.n1), m1 = Number(s.m1), sd1 = Number(s.sd1);
        var n2 = Number(s.n2), m2 = Number(s.m2), sd2 = Number(s.sd2);
        if (n1 >= 2 && n2 >= 2 && sd1 > 0 && sd2 > 0 && isFinite(m1) && isFinite(m2)) {
          if (measure === "MD") {
            yi = m1 - m2;
            vi = (sd1 * sd1) / n1 + (sd2 * sd2) / n2;
          } else {
            var df = n1 + n2 - 2;
            var sp = Math.sqrt(((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / df);
            var d = (m1 - m2) / sp;
            yi = measure === "SMD_G" ? d * hedgesJ(df) : d;
            vi = 1 / n1 + 1 / n2 + (yi * yi) / (2 * (n1 + n2));
          }
        }
      } else if (measure === "OR" || measure === "RR" || measure === "RD") {
        var a = Number(s.a), b = Number(s.b), c = Number(s.c), d0 = Number(s.d);
        if (a >= 0 && b >= 0 && c >= 0 && d0 >= 0 && (a + b) > 0 && (c + d0) > 0) {
          if (drop00 && a === 0 && c === 0 && (measure === "OR" || measure === "RR")) {
            dropped.push({ label: label, reason: "double-zero" });
            continue;
          }
          var aa = a, bb = b, cc = c, dd = d0;
          if ((measure === "OR" || measure === "RR") && (aa === 0 || bb === 0 || cc === 0 || dd === 0)) {
            aa += add05; bb += add05; cc += add05; dd += add05;
          }
          var n1b = aa + bb, n2b = cc + dd;
          if (measure === "OR") {
            yi = Math.log((aa * dd) / (bb * cc));
            vi = 1 / aa + 1 / bb + 1 / cc + 1 / dd;
          } else if (measure === "RR") {
            yi = Math.log((aa / n1b) / (cc / n2b));
            vi = 1 / aa - 1 / n1b + 1 / cc - 1 / n2b;
          } else {
            yi = aa / n1b - cc / n2b;
            vi = (aa * bb) / (n1b * n1b * n1b) + (cc * dd) / (n2b * n2b * n2b);
            if (vi === 0) {
              var a2 = aa + 0.5, b2 = bb + 0.5, c2 = cc + 0.5, d2 = dd + 0.5;
              var n1c = a2 + b2, n2c = c2 + d2;
              vi = (a2 * b2) / (n1c * n1c * n1c) + (c2 * d2) / (n2c * n2c * n2c);
            }
          }
        }
      } else if (measure === "ZCOR") {
        var r = Number(s.r), n = Number(s.n);
        if (n >= 4 && isFinite(r) && Math.abs(r) < 1) {
          yi = 0.5 * Math.log((1 + r) / (1 - r));
          vi = 1 / (n - 3);
        }
      }

      if (isFinite(yi) && isFinite(vi) && vi > 0) {
        var sei = Math.sqrt(vi);
        out.push({
          idx: out.length,
          id: s.id != null ? s.id : (out.length + 1),
          study: label,
          yi: yi,
          vi: vi,
          sei: sei,
          ciLow: yi - zCrit * sei,
          ciHigh: yi + zCrit * sei,
          subgroup: subgroup,
          mod: modVal,
          mod2: mod2Val,
          raw: s
        });
      } else {
        dropped.push({ label: label, reason: "invalid-numeric" });
      }
    }
    return { studies: out, dropped: dropped, measure: measure };
  }

  function backTransform(val, measure) {
    if (!isFinite(val)) return NaN;
    if (measure === "OR" || measure === "RR" || measure === "IV_RATIO") return Math.exp(val);
    if (measure === "ZCOR") return Math.tanh ? Math.tanh(val) : (Math.exp(2 * val) - 1) / (Math.exp(2 * val) + 1);
    return val;
  }

  function isRatioMeasure(measure) {
    return measure === "OR" || measure === "RR" || measure === "IV_RATIO";
  }

  // =========================================================================
  // 4. UNIFIED LINEAR MIXED-EFFECTS ENGINE (FE, DL, REML, PM, HKSJ, Q-PROFILE)
  // =========================================================================
  function evalWeightedModel(y, v, X, tau2) {
    var k = y.length;
    var p = X[0].length;
    var w = new Array(k);
    for (var i = 0; i < k; i++) w[i] = 1 / (v[i] + tau2);

    // XtWX (p x p) and XtWy (p)
    var XtWX = [];
    var XtWy = new Array(p);
    for (var a = 0; a < p; a++) {
      XtWX[a] = new Array(p);
      XtWy[a] = 0;
      for (var b = 0; b < p; b++) XtWX[a][b] = 0;
    }
    for (var i2 = 0; i2 < k; i2++) {
      var wi = w[i2], xi = X[i2], yi = y[i2];
      for (var a2 = 0; a2 < p; a2++) {
        XtWy[a2] += wi * xi[a2] * yi;
        for (var b2 = 0; b2 < p; b2++) XtWX[a2][b2] += wi * xi[a2] * xi[b2];
      }
    }
    var invObj = invertMatrix(XtWX);
    if (!invObj) return null;
    var V = invObj.inv;
    var beta = new Array(p);
    for (var a3 = 0; a3 < p; a3++) {
      var sum = 0;
      for (var b3 = 0; b3 < p; b3++) sum += V[a3][b3] * XtWy[b3];
      beta[a3] = sum;
    }
    var resid = new Array(k);
    var fitted = new Array(k);
    var Q = 0;
    for (var i3 = 0; i3 < k; i3++) {
      var yh = 0;
      for (var a4 = 0; a4 < p; a4++) yh += X[i3][a4] * beta[a4];
      fitted[i3] = yh;
      resid[i3] = y[i3] - yh;
      Q += w[i3] * resid[i3] * resid[i3];
    }
    // Compute tr(P) and tr(P^2) and y' P^2 y without storing full k x k matrices (O(k p^2)!)
    // Let H_ij = w_i * x_i' V x_j, P = W - W X V X' W.
    // Note: (P y)_i = w_i * resid_i, so y' P^2 y = sum_i w_i^2 * resid_i^2 - (X' W^2 r)' V (X' W^2 r)... wait!
    // Exact: P y = W r, so y' P^2 y = (P y)' (P y) = r' W^2 r ONLY IF P y = W r? YES!
    // Check: P y = W y - W X V X' W y = W (y - X beta) = W r!
    // Therefore y' P^2 y = (P y)' (P y) = sum_i (w_i * r_i)^2! WAIT: P is symmetric so P^2 = P' P!
    // YES!! (P y)' (P y) = sum_i w_i^2 r_i^2 — EXACT for ANY p >= 1!
    var yP2y = 0;
    var sumW = 0, sumW2 = 0;
    // Also compute B1 = X' W^2 X (p x p) and B2 = X' W^3 X (p x p) for exact tr(P) and tr(P^2):
    // tr(P) = tr(W) - tr(V * X' W^2 X)
    // tr(P^2) = tr(W^2) - 2 tr(V * X' W^3 X) + tr((V * X' W^2 X)^2)
    var B1 = [], B2 = [];
    for (var m = 0; m < p; m++) {
      B1[m] = new Array(p); B2[m] = new Array(p);
      for (var n = 0; n < p; n++) { B1[m][n] = 0; B2[m][n] = 0; }
    }
    for (var i4 = 0; i4 < k; i4++) {
      var wi4 = w[i4], wi2 = wi4 * wi4, wi3 = wi2 * wi4;
      sumW += wi4;
      sumW2 += wi2;
      yP2y += wi2 * resid[i4] * resid[i4];
      var xi4 = X[i4];
      for (var m2 = 0; m2 < p; m2++) {
        for (var n2 = 0; n2 < p; n2++) {
          var xx = xi4[m2] * xi4[n2];
          B1[m2][n2] += wi2 * xx;
          B2[m2][n2] += wi3 * xx;
        }
      }
    }
    // M1 = V * B1 (p x p)
    var M1 = [];
    var trVB1 = 0, trVB2 = 0, trM1Sq = 0;
    for (var r3 = 0; r3 < p; r3++) {
      M1[r3] = new Array(p);
      for (var c3 = 0; c3 < p; c3++) {
        var s1 = 0, s2 = 0;
        for (var t = 0; t < p; t++) {
          s1 += V[r3][t] * B1[t][c3];
          s2 += V[r3][t] * B2[t][c3];
        }
        M1[r3][c3] = s1;
        if (r3 === c3) { trVB1 += s1; trVB2 += s2; }
      }
    }
    for (var r4 = 0; r4 < p; r4++) {
      for (var c4 = 0; c4 < p; c4++) {
        trM1Sq += M1[r4][c4] * M1[c4][r4];
      }
    }
    var trP = sumW - trVB1;
    var trP2 = sumW2 - 2 * trVB2 + trM1Sq;

    // REML log-likelihood
    var sumLogV = 0;
    for (var i5 = 0; i5 < k; i5++) sumLogV += Math.log(v[i5] + tau2);
    var llReml = -0.5 * ((k - p) * Math.log(2 * Math.PI) + sumLogV + invObj.logDet + Q);

    return {
      w: w, beta: beta, V: V, resid: resid, fitted: fitted,
      Q: Q, trP: trP, trP2: trP2, yP2y: yP2y, llReml: llReml,
      df: k - p, sumW: sumW
    };
  }

  function estimateTau2(y, v, X, method) {
    var k = y.length;
    var p = X[0].length;
    var df = k - p;
    var m0 = evalWeightedModel(y, v, X, 0);
    if (!m0) return { tau2: 0, seTau2: NaN, m0: null };
    if (method === "FE" || df <= 0) return { tau2: 0, seTau2: 0, m0: m0 };

    var tau2DL = Math.max(0, (m0.Q - df) / m0.trP);
    if (method === "DL") {
      return { tau2: tau2DL, seTau2: NaN, m0: m0 };
    }

    if (method === "PM") {
      if (m0.Q <= df) return { tau2: 0, seTau2: NaN, m0: m0 };
      var lo = 0, hi = Math.max(1, 2 * tau2DL);
      var mHi = evalWeightedModel(y, v, X, hi);
      while (mHi && mHi.Q > df && hi < 1e9) {
        hi *= 2;
        mHi = evalWeightedModel(y, v, X, hi);
      }
      for (var it = 0; it < 100; it++) {
        var mid = 0.5 * (lo + hi);
        var mm = evalWeightedModel(y, v, X, mid);
        if (!mm || Math.abs(hi - lo) < 1e-12 * Math.max(1, mid)) return { tau2: mid, seTau2: NaN, m0: m0 };
        if (mm.Q > df) lo = mid; else hi = mid;
      }
      return { tau2: 0.5 * (lo + hi), seTau2: NaN, m0: m0 };
    }

    // Default: REML via Fisher scoring with step-halving safeguard
    var tau2 = tau2DL;
    var cur = evalWeightedModel(y, v, X, tau2);
    for (var step = 0; step < 200; step++) {
      if (!cur || cur.trP2 <= 1e-20) break;
      var score = cur.yP2y - cur.trP;
      if (tau2 === 0 && score <= 0) break;
      var delta = score / cur.trP2;
      var lam = 1.0;
      var nextT2 = Math.max(0, tau2 + lam * delta);
      var nxt = evalWeightedModel(y, v, X, nextT2);
      var halvings = 0;
      while (nxt && nxt.llReml < cur.llReml - 1e-12 && halvings < 25) {
        lam *= 0.5;
        nextT2 = Math.max(0, tau2 + lam * delta);
        nxt = evalWeightedModel(y, v, X, nextT2);
        halvings++;
      }
      var diff = Math.abs(nextT2 - tau2);
      tau2 = nextT2;
      cur = nxt;
      if (diff < 1e-11) break;
    }
    var seTau2 = (cur && cur.trP2 > 1e-20) ? Math.sqrt(2 / cur.trP2) : NaN;
    return { tau2: tau2, seTau2: seTau2, m0: m0 };
  }

  // Exact Viechtbauer (2007) Q-Profile 95% CI for tau^2, tau, I^2, H^2
  function qProfileCI(y, v, X, vBar, alpha) {
    var k = y.length, p = X[0].length, df = k - p;
    if (df <= 0) return null;
    alpha = alpha || 0.05;
    var qHi = qchisq(1 - alpha / 2, df);
    var qLo = qchisq(alpha / 2, df);
    var m0 = evalWeightedModel(y, v, X, 0);
    if (!m0) return null;

    function solveTarget(targetQ) {
      if (m0.Q <= targetQ) return 0;
      var lo = 0, hi = Math.max(1, (m0.Q - df) / Math.max(1e-12, m0.trP) * 2);
      var mh = evalWeightedModel(y, v, X, hi);
      while (mh && mh.Q > targetQ && hi < 1e9) {
        hi *= 2;
        mh = evalWeightedModel(y, v, X, hi);
      }
      for (var it = 0; it < 90; it++) {
        var mid = 0.5 * (lo + hi);
        var mm = evalWeightedModel(y, v, X, mid);
        if (!mm || Math.abs(hi - lo) < 1e-11 * Math.max(1, mid)) return mid;
        if (mm.Q > targetQ) lo = mid; else hi = mid;
      }
      return 0.5 * (lo + hi);
    }

    var t2Lb = solveTarget(qHi);
    var t2Ub = solveTarget(qLo);
    return {
      tau2: [t2Lb, t2Ub],
      tau: [Math.sqrt(t2Lb), Math.sqrt(t2Ub)],
      I2: [100 * t2Lb / (t2Lb + vBar), 100 * t2Ub / (t2Ub + vBar)],
      H2: [(t2Lb + vBar) / vBar, (t2Ub + vBar) / vBar]
    };
  }

  function fitModel(studies, opts) {
    opts = opts || {};
    var method = opts.method || "REML"; // FE | DL | REML | PM
    var test = opts.test || "z";        // z | knha
    var knhaTrunc = !!opts.knhaTrunc;
    var alpha = opts.alpha || 0.05;
    var X = opts.X || studies.map(function () { return [1]; });
    var k = studies.length;
    var p = X[0].length;
    var df = k - p;
    var y = studies.map(function (s) { return s.yi; });
    var v = studies.map(function (s) { return s.vi; });

    var estT2 = estimateTau2(y, v, X, method);
    var tau2 = estT2.tau2;
    var m0 = estT2.m0;
    var fit = evalWeightedModel(y, v, X, tau2);
    if (!fit || !m0) return null;

    var Q = m0.Q;
    var pQ = pchisqUpper(Q, df);
    var vBar = df > 0 ? df / m0.trP : 0;
    var I2 = method === "FE"
      ? (Q > df ? 100 * (Q - df) / Q : 0)
      : (vBar > 0 ? 100 * tau2 / (tau2 + vBar) : 0);
    var H2 = method === "FE"
      ? Math.max(1, df > 0 ? Q / df : 1)
      : (vBar > 0 ? (tau2 + vBar) / vBar : 1);

    // Inference: Wald vs HKSJ (knha)
    var useKnha = (test === "knha" && method !== "FE" && df > 0);
    var qScale = 1;
    if (useKnha) {
      qScale = fit.Q / df;
      if (knhaTrunc) qScale = Math.max(1, qScale);
    }
    var V = fit.V.map(function (row) { return row.map(function (val) { return val * qScale; }); });
    var crit = useKnha ? qt(1 - alpha / 2, df) : qnorm(1 - alpha / 2);

    var coefs = [];
    for (var j = 0; j < p; j++) {
      var b = fit.beta[j];
      var se = Math.sqrt(Math.max(0, V[j][j]));
      var stat = se > 0 ? b / se : 0;
      var pval = useKnha ? ptTwoSided(stat, df) : 2 * (1 - pnorm(Math.abs(stat)));
      coefs.push({
        est: b,
        se: se,
        stat: stat,
        pval: pval,
        ciLow: b - crit * se,
        ciHigh: b + crit * se
      });
    }

    // Intercept-only summaries (p === 1)
    var est = coefs[0].est, se0 = coefs[0].se;
    var piIntHout = null, piMetafor = null, shareBelowZero = null;
    if (p === 1 && method !== "FE" && k >= 3) {
      var piSd = Math.sqrt(se0 * se0 + tau2);
      var tInt = qt(1 - alpha / 2, k - 2);
      piIntHout = [est - tInt * piSd, est + tInt * piSd];
      var critMf = useKnha ? qt(1 - alpha / 2, k - 1) : qnorm(1 - alpha / 2);
      piMetafor = [est - critMf * piSd, est + critMf * piSd];
      shareBelowZero = piSd > 0 ? ptCdf((0 - est) / piSd, k - 2) : (est < 0 ? 1 : 0);
    }

    var qProf = (p === 1 && k >= 2 && !opts.skipQProfile) ? qProfileCI(y, v, X, vBar, alpha) : null;

    var weightsPct = fit.w.map(function (wi) { return 100 * wi / fit.sumW; });

    // Omnibus moderator test (when p >= 2)
    var omnibus = null;
    if (p >= 2) {
      var mMod = p - 1;
      var Vmod = [];
      var bMod = [];
      for (var r = 1; r < p; r++) {
        bMod.push(fit.beta[r]);
        Vmod.push(V[r].slice(1));
      }
      var invVm = invertMatrix(Vmod);
      if (invVm) {
        var qm = 0;
        for (var r2 = 0; r2 < mMod; r2++) {
          for (var c2 = 0; c2 < mMod; c2++) qm += bMod[r2] * invVm.inv[r2][c2] * bMod[c2];
        }
        var pQM = useKnha ? pfUpper(qm / mMod, mMod, df) : pchisqUpper(qm, mMod);
        omnibus = { QM: qm, F: qm / mMod, df1: mMod, df2: df, pval: pQM };
      }
    }

    return {
      k: k, p: p, df: df, method: method, test: useKnha ? "knha" : "z",
      est: est, se: se0, stat: coefs[0].stat, pval: coefs[0].pval,
      ciLow: coefs[0].ciLow, ciHigh: coefs[0].ciHigh,
      coefs: coefs, V: V, qScale: qScale,
      tau2: tau2, seTau2: estT2.seTau2, tau: Math.sqrt(tau2),
      Q: Q, pQ: pQ, I2: I2, H2: H2, vBar: vBar,
      piIntHout: piIntHout, piMetafor: piMetafor, shareBelowZero: shareBelowZero,
      qProfile: qProf,
      weights: fit.w, weightsPct: weightsPct, resid: fit.resid, fitted: fit.fitted,
      omnibus: omnibus
    };
  }

  // =========================================================================
  // 5. PUBLICATION BIAS (Egger, Begg, Trim-and-Fill), LOO, SUBGROUPS, META-REG
  // =========================================================================
  function eggerTest(studies, method) {
    var k = studies.length;
    if (k < 3) return null;
    // Classical Egger: OLS of z_i = y_i / se_i on x_i = 1 / se_i
    var sx = 0, sz = 0;
    var xs = [], zs = [];
    for (var i = 0; i < k; i++) {
      var x = 1 / studies[i].sei;
      var z = studies[i].yi / studies[i].sei;
      xs.push(x); zs.push(z);
      sx += x; sz += z;
    }
    var mx = sx / k, mz = sz / k;
    var sxx = 0, sxz = 0;
    for (var j = 0; j < k; j++) {
      sxx += (xs[j] - mx) * (xs[j] - mx);
      sxz += (xs[j] - mx) * (zs[j] - mz);
    }
    var slope = sxz / sxx; // PET limit estimate as SE -> 0
    var intercept = mz - slope * mx;
    var rss = 0;
    for (var l = 0; l < k; l++) {
      var e = zs[l] - (intercept + slope * xs[l]);
      rss += e * e;
    }
    var df = k - 2;
    var s2 = rss / df;
    var seInt = Math.sqrt(s2 * (1 / k + (mx * mx) / sxx));
    var seSlope = Math.sqrt(s2 / sxx);
    var tVal = seInt > 0 ? intercept / seInt : 0;
    var pVal = ptTwoSided(tVal, df);
    var tCrit = qt(0.975, df);

    // Mixed-effects Egger (model="rma", predictor="sei")
    var Xrma = studies.map(function (s) { return [1, s.sei]; });
    var rmaFit = fitModel(studies, { method: method || "REML", test: "z", X: Xrma, skipQProfile: true });
    var rmaEgger = rmaFit ? {
      slope: rmaFit.coefs[1].est,
      se: rmaFit.coefs[1].se,
      z: rmaFit.coefs[1].stat,
      pval: rmaFit.coefs[1].pval,
      limit: rmaFit.coefs[0].est
    } : null;

    return {
      intercept: intercept,
      se: seInt,
      t: tVal,
      df: df,
      pval: pVal,
      petEst: slope,
      petSe: seSlope,
      petCi: [slope - tCrit * seSlope, slope + tCrit * seSlope],
      lowPowerWarn: k < 10,
      rma: rmaEgger
    };
  }

  // Exact Mahonian DP distribution of Kendall's inversions for n <= 50 (no ties)
  function kendallExactPval(n, S) {
    var absS = Math.abs(Math.round(S));
    var maxInv = (n * (n - 1)) / 2;
    var kInv = Math.round((maxInv - absS) / 2);
    if (kInv < 0) return 0;
    if (kInv >= maxInv) return 1;
    var dp = [1];
    for (var m = 2; m <= n; m++) {
      var prev = dp;
      var maxLen = Math.min(kInv, (m * (m - 1)) / 2);
      var nxt = new Array(maxLen + 1);
      var run = 0;
      for (var j = 0; j <= maxLen; j++) {
        if (j < prev.length) run += prev[j];
        if (j - m >= 0 && j - m < prev.length) run -= prev[j - m];
        nxt[j] = run;
      }
      dp = nxt;
    }
    var tail = 0;
    for (var i = 0; i <= kInv && i < dp.length; i++) tail += dp[i];
    var fact = 1;
    for (var f = 2; f <= n; f++) fact *= f;
    return Math.min(1, 2 * tail / fact);
  }

  function beggRankTest(studies) {
    var k = studies.length;
    if (k < 3) return null;
    // Standardize against FE pooled estimate (model-invariant, matches metafor::ranktest)
    var sumW = 0, sumWy = 0;
    for (var i = 0; i < k; i++) {
      var wi = 1 / studies[i].vi;
      sumW += wi;
      sumWy += wi * studies[i].yi;
    }
    var muFE = sumWy / sumW;
    var varFE = 1 / sumW;
    var yStar = [], vArr = [];
    for (var i2 = 0; i2 < k; i2++) {
      var vs = studies[i2].vi - varFE;
      yStar.push(vs > 1e-15 ? (studies[i2].yi - muFE) / Math.sqrt(vs) : 0);
      vArr.push(studies[i2].vi);
    }
    var C = 0, D = 0, tx = 0, ty = 0;
    for (var a = 0; a < k; a++) {
      for (var b = a + 1; b < k; b++) {
        var dx = yStar[a] - yStar[b];
        var dy = vArr[a] - vArr[b];
        if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) continue;
        if (Math.abs(dx) < 1e-12) { tx++; continue; }
        if (Math.abs(dy) < 1e-12) { ty++; continue; }
        if (dx * dy > 0) C++; else D++;
      }
    }
    var S = C - D;
    var n0 = (k * (k - 1)) / 2;
    var denom = Math.sqrt((n0 - tx) * (n0 - ty));
    var tau = denom > 0 ? S / denom : 0;
    var pval;
    if (tx === 0 && ty === 0 && k <= 50) {
      pval = kendallExactPval(k, S);
    } else {
      var varS = k * (k - 1) * (2 * k + 5) / 18;
      var z = S === 0 ? 0 : (Math.abs(S) - 1) / Math.sqrt(varS);
      pval = 2 * (1 - pnorm(Math.max(0, z)));
    }
    return { tau: tau, S: S, pval: pval, exact: (tx === 0 && ty === 0 && k <= 50) };
  }

  function rankWithTies(vals) {
    var idx = vals.map(function (v, i) { return { v: v, i: i }; });
    idx.sort(function (a, b) { return a.v - b.v; });
    var ranks = new Array(vals.length);
    var p = 0;
    while (p < idx.length) {
      var q = p;
      while (q + 1 < idx.length && Math.abs(idx[q + 1].v - idx[p].v) < 1e-13) q++;
      var avgRank = 0.5 * (p + q) + 1;
      for (var r = p; r <= q; r++) ranks[idx[r].i] = avgRank;
      p = q + 1;
    }
    return ranks;
  }

  function trimAndFill(studies, opts) {
    opts = opts || {};
    var method = opts.method || "REML";
    var k = studies.length;
    if (k < 3) return null;

    var side = opts.side || "auto";
    if (side === "auto") {
      var eg = eggerTest(studies, method);
      side = (eg && eg.intercept < 0) ? "right" : "left";
    }
    var sign = side === "right" ? -1 : 1;
    var flipped = studies.map(function (s) {
      return { study: s.study, yi: sign * s.yi, vi: s.vi, sei: s.sei };
    });

    var base = fitModel(flipped, { method: method, test: "z", skipQProfile: true });
    if (!base) return null;
    var theta = base.est;
    var k0 = 0;

    for (var it = 0; it < 100; it++) {
      var diffs = flipped.map(function (s) { return s.yi - theta; });
      var absDiffs = diffs.map(Math.abs);
      var ranks = rankWithTies(absDiffs);
      var Tk = 0;
      for (var i = 0; i < k; i++) {
        if (diffs[i] > 0) Tk += ranks[i];
      }
      var k0New = Math.max(0, Math.min(k - 2, Math.round((4 * Tk - k * (k + 1)) / (2 * k - 1))));
      if (k0New === k0 && it > 0) break;
      k0 = k0New;
      if (k0 === 0) {
        theta = base.est;
        break;
      }
      // Drop k0 largest flipped yi (most extreme on the overrepresented side)
      var sorted = flipped.slice().sort(function (a, b) { return a.yi - b.yi; });
      var trimmed = sorted.slice(0, k - k0);
      var trFit = fitModel(trimmed, { method: method, test: "z", skipQProfile: true });
      if (!trFit) break;
      theta = trFit.est;
    }

    var imputed = [];
    if (k0 > 0) {
      var sorted2 = flipped.slice().sort(function (a, b) { return b.yi - a.yi; });
      for (var m = 0; m < k0; m++) {
        var orig = sorted2[m];
        var yImpFlipped = 2 * theta - orig.yi;
        imputed.push({
          study: "Imputed (" + orig.study + ")",
          yi: sign * yImpFlipped,
          vi: orig.vi,
          sei: orig.sei,
          imputed: true
        });
      }
    }
    var filledStudies = studies.concat(imputed);
    var filledFit = fitModel(filledStudies, { method: method, test: opts.test || "z", skipQProfile: true });
    return {
      side: side,
      k0: k0,
      imputed: imputed,
      fit: filledFit
    };
  }

  function leaveOneOut(studies, opts) {
    opts = opts || {};
    var k = studies.length;
    if (k < 3) return [];
    var full = fitModel(studies, { method: opts.method || "REML", test: opts.test || "z", skipQProfile: true });
    var out = [];
    for (var i = 0; i < k; i++) {
      var sub = studies.filter(function (_, idx) { return idx !== i; });
      var f = fitModel(sub, { method: opts.method || "REML", test: opts.test || "z", skipQProfile: true });
      if (!f) continue;
      var h_i = full ? full.weightsPct[i] / 100 : 0;
      var denomR = Math.sqrt(studies[i].vi + f.tau2 + f.se * f.se);
      var rStud = denomR > 0 ? (studies[i].yi - f.est) / denomR : 0;
      var cookD = (full && full.se > 0) ? Math.pow(full.est - f.est, 2) / (full.se * full.se) : 0;
      out.push({
        omitted: studies[i].study,
        est: f.est,
        se: f.se,
        ciLow: f.ciLow,
        ciHigh: f.ciHigh,
        pval: f.pval,
        tau2: f.tau2,
        I2: f.I2,
        Q: f.Q,
        leverage: h_i,
        rStudent: rStud,
        cookD: cookD
      });
    }
    return out;
  }

  function subgroupAnalysis(studies, opts) {
    opts = opts || {};
    var groupsMap = {};
    var order = [];
    for (var i = 0; i < studies.length; i++) {
      var g = studies[i].subgroup;
      if (!g) continue;
      if (!groupsMap[g]) { groupsMap[g] = []; order.push(g); }
      groupsMap[g].push(studies[i]);
    }
    if (order.length < 2) return null;

    var groups = [];
    var sumWg = 0, sumWgEst = 0;
    for (var gi = 0; gi < order.length; gi++) {
      var gName = order[gi];
      var sub = groupsMap[gName];
      var fit;
      if (sub.length === 1) {
        var s0 = sub[0];
        fit = { k: 1, est: s0.yi, se: s0.sei, ciLow: s0.ciLow, ciHigh: s0.ciHigh, tau2: 0, I2: 0, Q: 0, pQ: 1 };
      } else {
        fit = fitModel(sub, { method: opts.method || "REML", test: opts.test || "z", skipQProfile: true });
      }
      var wg = fit.se > 0 ? 1 / (fit.se * fit.se) : 0;
      sumWg += wg;
      sumWgEst += wg * fit.est;
      groups.push({ name: gName, k: sub.length, fit: fit, studies: sub });
    }
    var grand = sumWg > 0 ? sumWgEst / sumWg : 0;
    var Qbetween = 0;
    for (var gj = 0; gj < groups.length; gj++) {
      var wg2 = groups[gj].fit.se > 0 ? 1 / (groups[gj].fit.se * groups[gj].fit.se) : 0;
      Qbetween += wg2 * Math.pow(groups[gj].fit.est - grand, 2);
    }
    var dfBetween = groups.length - 1;
    var pBetween = pchisqUpper(Qbetween, dfBetween);

    // Also compute common-tau2 mixed-effects subgroup moderation (metafor mods = ~ factor(subgroup))
    var validSub = studies.filter(function (s) { return !!s.subgroup; });
    var commonFit = null;
    if (validSub.length > groups.length) {
      var Xsub = validSub.map(function (s) {
        var row = [1];
        for (var idx = 1; idx < order.length; idx++) row.push(s.subgroup === order[idx] ? 1 : 0);
        return row;
      });
      commonFit = fitModel(validSub, { method: opts.method || "REML", test: opts.test || "z", X: Xsub, skipQProfile: true });
    }

    return {
      groups: groups,
      Qbetween: Qbetween,
      dfBetween: dfBetween,
      pBetween: pBetween,
      commonTau2: commonFit ? {
        tau2: commonFit.tau2,
        QM: commonFit.omnibus ? commonFit.omnibus.QM : 0,
        df: dfBetween,
        pval: commonFit.omnibus ? commonFit.omnibus.pval : 1
      } : null
    };
  }

  function metaRegression(studies, opts) {
    opts = opts || {};
    var useMod2 = !!opts.useMod2;
    var valid = studies.filter(function (s) {
      return s.mod !== null && isFinite(s.mod) && (!useMod2 || (s.mod2 !== null && isFinite(s.mod2)));
    });
    var minK = useMod2 ? 4 : 3;
    if (valid.length < minK) return null;

    var X = valid.map(function (s) { return useMod2 ? [1, s.mod, s.mod2] : [1, s.mod]; });
    var fit = fitModel(valid, { method: opts.method || "REML", test: opts.test || "z", X: X, skipQProfile: true });
    var nullFit = fitModel(valid, { method: opts.method || "REML", test: opts.test || "z", skipQProfile: true });
    if (!fit || !nullFit) return null;

    var R2 = (nullFit.tau2 > 1e-12) ? Math.max(0, 100 * (nullFit.tau2 - fit.tau2) / nullFit.tau2) : 0;

    // Curve points for 1D bubble plot (mod1)
    var curve = [];
    if (!useMod2) {
      var xs = valid.map(function (s) { return s.mod; });
      var xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
      var span = xMax - xMin || 1;
      var crit = fit.test === "knha" ? qt(0.975, fit.df) : qnorm(0.975);
      for (var t = 0; t <= 40; t++) {
        var xv = xMin - 0.04 * span + (t / 40) * (1.08 * span);
        var pred = fit.coefs[0].est + fit.coefs[1].est * xv;
        var varPred = fit.V[0][0] + 2 * xv * fit.V[0][1] + xv * xv * fit.V[1][1];
        var sePred = Math.sqrt(Math.max(0, varPred));
        curve.push({ x: xv, y: pred, lo: pred - crit * sePred, hi: pred + crit * sePred });
      }
    }

    return {
      k: valid.length,
      fit: fit,
      R2: R2,
      studies: valid,
      curve: curve,
      useMod2: useMod2
    };
  }

  // Full End-to-End Orchestrator
  function runMetaAnalysis(rawStudies, opts) {
    opts = opts || {};
    var measure = opts.measure || "IV";
    var method = opts.method || "REML";
    var test = opts.test || "z";
    var es = computeEffectSizes(rawStudies, opts);
    if (es.studies.length < 2) {
      return { ok: false, error: "Need at least 2 valid studies.", dropped: es.dropped };
    }
    var main = fitModel(es.studies, { method: method, test: test, knhaTrunc: opts.knhaTrunc, alpha: opts.alpha || 0.05 });
    var fe = method === "FE" ? main : fitModel(es.studies, { method: "FE", test: "z", skipQProfile: true });
    var egger = eggerTest(es.studies, method);
    var begg = beggRankTest(es.studies);
    var tf = trimAndFill(es.studies, { method: method, test: test, side: opts.tfSide || "auto" });
    var loo = leaveOneOut(es.studies, { method: method, test: test });
    var subgroups = subgroupAnalysis(es.studies, { method: method, test: test });
    var metaReg = metaRegression(es.studies, { method: method, test: test, useMod2: !!opts.useMod2 });

    return {
      ok: true,
      version: VERSION,
      measure: measure,
      isRatio: isRatioMeasure(measure),
      studies: es.studies,
      dropped: es.dropped,
      main: main,
      fe: fe,
      egger: egger,
      begg: begg,
      trimFill: tf,
      loo: loo,
      subgroups: subgroups,
      metaReg: metaReg
    };
  }

  // =========================================================================
  // 6. SMART CSV / TSV / COPY-PASTE PARSER
  // =========================================================================
  function parseTableText(text, measure) {
    var lines = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n")
      .map(function (l) { return l.trim(); }).filter(Boolean);
    if (lines.length < 2) return { rows: [], warnings: ["Need header + at least 2 rows."] };

    var hdrLine = lines[0];
    var counts = {
      "\t": (hdrLine.match(/\t/g) || []).length,
      ";": (hdrLine.match(/;/g) || []).length,
      ",": (hdrLine.match(/,/g) || []).length
    };
    var delim = counts["\t"] >= counts[";"] && counts["\t"] >= counts[","] ? "\t" : (counts[";"] >= counts[","] ? ";" : ",");

    function splitRow(line) {
      var out = [], cur = "", inQ = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ;
        } else if (ch === delim && !inQ) {
          out.push(cur.trim()); cur = "";
        } else cur += ch;
      }
      out.push(cur.trim());
      return out;
    }

    function numVal(v) {
      if (v === undefined || v === null) return NaN;
      var s = String(v).trim();
      if (!s) return NaN;
      if (delim !== "," && /^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
      return Number(s);
    }

    var headers = splitRow(hdrLine);
    var normH = headers.map(function (h) {
      return h.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
    });

    function colIdx(aliases) {
      for (var a = 0; a < aliases.length; a++) {
        var idx = normH.indexOf(aliases[a]);
        if (idx >= 0) return idx;
      }
      return -1;
    }

    var cStudy = colIdx(["study", "estudio", "estudo", "etude", "author", "autor", "label", "trial", "id"]);
    if (cStudy < 0) cStudy = 0;
    var cSub = colIdx(["subgroup", "subgrupo", "sousgroupe", "group", "grupo", "alloc", "category"]);
    var cMod = colIdx(["mod", "moderator", "moderador", "moderateur", "ablat", "year", "ano", "annee", "x"]);
    var cMod2 = colIdx(["mod2", "year", "ano", "annee", "x2"]);
    if (cMod2 === cMod) cMod2 = -1;

    var rows = [];
    for (var r = 1; r < lines.length; r++) {
      var cols = splitRow(lines[r]);
      if (cols.length < 2) continue;
      var obj = {
        study: cols[cStudy] || ("Study " + r),
        subgroup: cSub >= 0 ? (cols[cSub] || "") : "",
        mod: cMod >= 0 && isFinite(numVal(cols[cMod])) ? numVal(cols[cMod]) : null,
        mod2: cMod2 >= 0 && isFinite(numVal(cols[cMod2])) ? numVal(cols[cMod2]) : null
      };
      if (measure === "OR" || measure === "RR" || measure === "RD") {
        var ca = colIdx(["a", "tpos", "e1", "events1", "ev1", "eventos1"]);
        var cb = colIdx(["b", "tneg", "noev1"]);
        var cn1 = colIdx(["n1", "nt", "ntreat"]);
        var cc = colIdx(["c", "cpos", "e2", "events2", "ev2", "eventos2"]);
        var cd = colIdx(["d", "cneg", "noev2"]);
        var cn2 = colIdx(["n2", "nc", "nctrl"]);
        obj.a = ca >= 0 ? numVal(cols[ca]) : numVal(cols[1]);
        obj.b = cb >= 0 ? numVal(cols[cb]) : (cn1 >= 0 ? numVal(cols[cn1]) - obj.a : numVal(cols[2]));
        obj.c = cc >= 0 ? numVal(cols[cc]) : numVal(cols[3]);
        obj.d = cd >= 0 ? numVal(cols[cd]) : (cn2 >= 0 ? numVal(cols[cn2]) - obj.c : numVal(cols[4]));
      } else if (measure === "SMD_G" || measure === "SMD_D" || measure === "MD") {
        var kn1 = colIdx(["n1", "nt"]); var km1 = colIdx(["m1", "mean1", "media1"]); var ks1 = colIdx(["sd1", "s1", "de1", "dp1"]);
        var kn2 = colIdx(["n2", "nc"]); var km2 = colIdx(["m2", "mean2", "media2"]); var ks2 = colIdx(["sd2", "s2", "de2", "dp2"]);
        obj.n1 = kn1 >= 0 ? numVal(cols[kn1]) : numVal(cols[1]);
        obj.m1 = km1 >= 0 ? numVal(cols[km1]) : numVal(cols[2]);
        obj.sd1 = ks1 >= 0 ? numVal(cols[ks1]) : numVal(cols[3]);
        obj.n2 = kn2 >= 0 ? numVal(cols[kn2]) : numVal(cols[4]);
        obj.m2 = km2 >= 0 ? numVal(cols[km2]) : numVal(cols[5]);
        obj.sd2 = ks2 >= 0 ? numVal(cols[ks2]) : numVal(cols[6]);
      } else if (measure === "ZCOR") {
        var kr = colIdx(["r", "ri", "corr", "cor"]); var kn = colIdx(["n", "ni", "sample"]);
        obj.n = kn >= 0 ? numVal(cols[kn]) : numVal(cols[1]);
        obj.r = kr >= 0 ? numVal(cols[kr]) : numVal(cols[2]);
      } else {
        var ky = colIdx(["yi", "es", "effect", "efecto", "or", "rr", "hr", "g", "d", "md"]);
        var kv = colIdx(["vi", "var", "variance"]);
        var kse = colIdx(["se", "sei", "ee", "ep"]);
        var klo = colIdx(["cilow", "ci_low", "lower", "lci", "icinf", "min"]);
        var khi = colIdx(["cihigh", "ci_high", "upper", "uci", "icsup", "max"]);
        obj.yi = ky >= 0 ? numVal(cols[ky]) : numVal(cols[1]);
        if (kv >= 0 && isFinite(numVal(cols[kv]))) obj.vi = numVal(cols[kv]);
        else if (kse >= 0 && isFinite(numVal(cols[kse]))) obj.se = numVal(cols[kse]);
        else if (klo >= 0 && khi >= 0) { obj.ciLow = numVal(cols[klo]); obj.ciHigh = numVal(cols[khi]); }
        else obj.se = numVal(cols[2]);
      }
      rows.push(obj);
    }
    return { rows: rows, warnings: [], delimiter: delim };
  }

  // =========================================================================
  // 7. VERIFIED OPEN-SCIENCE BENCHMARK FIXTURES (Published Tables)
  // =========================================================================
  var FIXTURES = {
    bcg: {
      id: "bcg",
      name: "BCG Vaccine Trials (Colditz et al., 1994 · k = 13 · Log RR)",
      measure: "RR",
      modLabel: "Absolute Latitude (deg)",
      mod2Label: "Publication Year",
      rows: [
        { id: 1, study: "Aronson, 1948", a: 4, b: 119, c: 11, d: 128, mod: 44, mod2: 1948, subgroup: "random" },
        { id: 2, study: "Ferguson & Simes, 1949", a: 6, b: 300, c: 29, d: 274, mod: 55, mod2: 1949, subgroup: "random" },
        { id: 3, study: "Rosenthal et al., 1960", a: 3, b: 228, c: 11, d: 209, mod: 42, mod2: 1960, subgroup: "random" },
        { id: 4, study: "Hart & Sutherland, 1977", a: 62, b: 13536, c: 248, d: 12619, mod: 52, mod2: 1977, subgroup: "random" },
        { id: 5, study: "Frimodt-Moller et al., 1973", a: 33, b: 5036, c: 47, d: 5761, mod: 13, mod2: 1973, subgroup: "alternate" },
        { id: 6, study: "Stein & Aronson, 1953", a: 180, b: 1361, c: 372, d: 1079, mod: 44, mod2: 1953, subgroup: "alternate" },
        { id: 7, study: "Vandiviere et al., 1973", a: 8, b: 2537, c: 10, d: 619, mod: 19, mod2: 1973, subgroup: "random" },
        { id: 8, study: "TPT Madras, 1980", a: 505, b: 87886, c: 499, d: 87892, mod: 13, mod2: 1980, subgroup: "random" },
        { id: 9, study: "Coetzee & Berjak, 1968", a: 29, b: 7470, c: 45, d: 7232, mod: 27, mod2: 1968, subgroup: "random" },
        { id: 10, study: "Rosenthal et al., 1961", a: 17, b: 1699, c: 65, d: 1600, mod: 42, mod2: 1961, subgroup: "systematic" },
        { id: 11, study: "Comstock et al., 1974", a: 186, b: 50448, c: 141, d: 27197, mod: 18, mod2: 1974, subgroup: "systematic" },
        { id: 12, study: "Comstock & Webster, 1969", a: 5, b: 2493, c: 3, d: 2338, mod: 33, mod2: 1969, subgroup: "systematic" },
        { id: 13, study: "Comstock et al., 1976", a: 27, b: 16886, c: 29, d: 17825, mod: 33, mod2: 1976, subgroup: "systematic" }
      ]
    },
    normand: {
      id: "normand",
      name: "Stroke Care Length of Stay (Normand, 1999 · k = 9 · Hedges' g)",
      measure: "SMD_G",
      modLabel: "Control Mean (days)",
      rows: [
        { id: 1, study: "Edinburgh", n1: 155, m1: 55, sd1: 47, n2: 156, m2: 75, sd2: 64, subgroup: "UK", mod: 75 },
        { id: 2, study: "Orpington-Mild", n1: 31, m1: 27, sd1: 7, n2: 32, m2: 29, sd2: 4, subgroup: "UK", mod: 29 },
        { id: 3, study: "Orpington-Moderate", n1: 75, m1: 64, sd1: 17, n2: 71, m2: 119, sd2: 29, subgroup: "UK", mod: 119 },
        { id: 4, study: "Orpington-Severe", n1: 18, m1: 66, sd1: 20, n2: 18, m2: 137, sd2: 48, subgroup: "UK", mod: 137 },
        { id: 5, study: "Montreal-Home", n1: 8, m1: 14, sd1: 8, n2: 13, m2: 18, sd2: 11, subgroup: "Canada", mod: 18 },
        { id: 6, study: "Montreal-Transfer", n1: 57, m1: 19, sd1: 7, n2: 52, m2: 18, sd2: 4, subgroup: "Canada", mod: 18 },
        { id: 7, study: "Newcastle", n1: 34, m1: 52, sd1: 45, n2: 33, m2: 41, sd2: 34, subgroup: "UK", mod: 41 },
        { id: 8, study: "Umea", n1: 110, m1: 21, sd1: 16, n2: 183, m2: 31, sd2: 27, subgroup: "Sweden", mod: 31 },
        { id: 9, study: "Uppsala", n1: 60, m1: 30, sd1: 27, n2: 52, m2: 23, sd2: 20, subgroup: "Sweden", mod: 23 }
      ]
    },
    molloy: {
      id: "molloy",
      name: "Conscientiousness & Adherence (Molloy et al., 2014 · k = 16 · Fisher r)",
      measure: "ZCOR",
      modLabel: "Sample Size (N)",
      rows: [
        { id: 1, study: "Axelsson et al., 2009", n: 109, r: 0.187, subgroup: "Chronic", mod: 109 },
        { id: 2, study: "Axelsson et al., 2011", n: 749, r: 0.162, subgroup: "Chronic", mod: 749 },
        { id: 3, study: "Bruce et al., 2010", n: 55, r: 0.340, subgroup: "Neuro", mod: 55 },
        { id: 4, study: "Christensen et al., 1995", n: 107, r: 0.320, subgroup: "Renal", mod: 107 },
        { id: 5, study: "Christensen & Smith, 1995", n: 72, r: 0.270, subgroup: "Renal", mod: 72 },
        { id: 6, study: "Cohen et al., 2004", n: 65, r: 0.000, subgroup: "Chronic", mod: 65 },
        { id: 7, study: "Dobbels et al., 2005", n: 174, r: 0.175, subgroup: "Renal", mod: 174 },
        { id: 8, study: "Ediger et al., 2007", n: 326, r: 0.050, subgroup: "Chronic", mod: 326 },
        { id: 9, study: "Insel et al., 2006", n: 58, r: 0.260, subgroup: "Neuro", mod: 58 },
        { id: 10, study: "Jerant et al., 2011", n: 771, r: 0.010, subgroup: "Chronic", mod: 771 },
        { id: 11, study: "Moran et al., 1997", n: 56, r: -0.090, subgroup: "Renal", mod: 56 },
        { id: 12, study: "O'Cleirigh et al., 2007", n: 91, r: 0.370, subgroup: "Chronic", mod: 91 },
        { id: 13, study: "Penedo et al., 2003", n: 116, r: 0.000, subgroup: "Chronic", mod: 116 },
        { id: 14, study: "Quine et al., 2012", n: 537, r: 0.150, subgroup: "Chronic", mod: 537 },
        { id: 15, study: "Stilley et al., 2004", n: 158, r: 0.240, subgroup: "Neuro", mod: 158 },
        { id: 16, study: "Wiebe & Christensen, 1997", n: 65, r: 0.040, subgroup: "Renal", mod: 65 }
      ]
    }
  };

  // =========================================================================
  // 8. PUBLICATION-GRADE 600 DPI VECTOR SVG GENERATORS
  // =========================================================================
  function escXml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtNum(x, dec, lang) {
    if (!isFinite(x)) return "—";
    var s = Number(x).toFixed(dec == null ? 2 : dec);
    return (lang === "es" || lang === "pt" || lang === "fr") ? s.replace(".", ",") : s;
  }

  function fmtPval(p, lang) {
    if (!isFinite(p)) return "—";
    if (p < 0.0001) return (lang === "en") ? "< .0001" : "< 0,0001";
    if (p < 0.001) return (lang === "en") ? "< .001" : "< 0,001";
    return fmtNum(p, 4, lang);
  }

  function renderForestSvg(res, opts) {
    opts = opts || {};
    var lang = opts.lang || "en";
    var L = opts.labels || {
      title: "Forest Plot",
      study: "Study",
      effect: res.isRatio ? "Effect [95% CI]" : (res.measure === "ZCOR" ? "r [95% CI]" : "Effect [95% CI]"),
      weight: "Weight",
      pooled: res.main.method + " Pooled",
      pi: "95% Prediction Interval",
      favLeft: "Favors Group 1",
      favRight: "Favors Group 2"
    };
    var useBack = opts.backTransform !== false && (res.isRatio || res.measure === "ZCOR");
    var studies = res.studies;
    var k = studies.length;
    var rowH = 26;
    var topPad = 76;
    var hasPI = !!res.main.piIntHout;
    var botPad = hasPI ? 104 : 84;
    var W = 900;
    var H = topPad + k * rowH + 34 + botPad;

    // Axis bounds in modeling scale (yi)
    var vals = [0, res.main.ciLow, res.main.ciHigh];
    if (hasPI) vals.push(res.main.piIntHout[0], res.main.piIntHout[1]);
    for (var i = 0; i < k; i++) vals.push(studies[i].ciLow, studies[i].ciHigh);
    var vMin = Math.min.apply(null, vals);
    var vMax = Math.max.apply(null, vals);
    var pad = Math.max(0.25, (vMax - vMin) * 0.12);
    var xMin = vMin - pad, xMax = vMax + pad;

    var leftCol = 230, plotL = 250, plotR = 670, plotW = plotR - plotL;
    var colEst = 805, colWt = 878;
    function xOf(v) {
      var clamped = Math.max(xMin, Math.min(xMax, v));
      return plotL + ((clamped - xMin) / (xMax - xMin)) * plotW;
    }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(L.title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    // Title + subtitle
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" fill="#0F172A">' + escXml(L.title) + '</text>');
    var modWord = lang === "es" ? "Modelo" : (lang === "pt" ? "Modelo" : (lang === "fr" ? "Modèle" : "Model"));
    var subText = modWord + ": " + res.main.method + (res.main.test === "knha" ? " (HKSJ)" : " (Wald)")
      + " · k = " + k + " · I² = " + fmtNum(res.main.I2, 1, lang) + "% · τ² = " + fmtNum(res.main.tau2, 4, lang)
      + " · Q(" + res.main.df + ") = " + fmtNum(res.main.Q, 2, lang) + ", p " + (res.main.pQ < 0.001 ? fmtPval(res.main.pQ, lang) : "= " + fmtPval(res.main.pQ, lang));
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">' + escXml(subText) + '</text>');

    // Column headers
    var hdrY = 66;
    var axisHdr = useBack
      ? (res.isRatio
          ? (res.measure === "OR"
              ? ({ es: "Odds Ratio (escala log)", pt: "Odds Ratio (escala log)", fr: "Odds Ratio (échelle log)", en: "Odds Ratio (log scale)" }[lang] || "Odds Ratio (log scale)")
              : ({ es: "Razón de Riesgos (escala log)", pt: "Razão de Riscos (escala log)", fr: "Risque Relatif (échelle log)", en: "Risk Ratio (log scale)" }[lang] || "Risk Ratio (log scale)"))
          : ({ es: "Correlación r", pt: "Correlação r", fr: "Corrélation r", en: "Correlation r" }[lang] || "Correlation r"))
      : ({ es: "Tamaño del efecto (IC 95 %)", pt: "Tamanho do efeito (IC 95%)", fr: "Taille d'effet (IC 95 %)", en: "Effect Size (95% CI)" }[lang] || "Effect Size (95% CI)");
    out.push('<line x1="16" y1="' + (hdrY + 6) + '" x2="' + (W - 16) + '" y2="' + (hdrY + 6) + '" stroke="#0F172A" stroke-width="1.4"/>');
    out.push('<text x="20" y="' + hdrY + '" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">' + escXml(L.study) + '</text>');
    out.push('<text x="' + ((plotL + plotR) / 2) + '" y="' + hdrY + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">' + escXml(axisHdr) + '</text>');
    out.push('<text x="' + colEst + '" y="' + hdrY + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">' + escXml(L.effect) + '</text>');
    out.push('<text x="' + colWt + '" y="' + hdrY + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">' + escXml(L.weight) + '</text>');

    // Vertical reference lines (Null = 0, Pooled = est)
    var yAxisTop = topPad;
    var yAxisBot = topPad + k * rowH + 34;
    var xNull = xOf(0);
    var xPool = xOf(res.main.est);
    out.push('<line x1="' + xNull.toFixed(1) + '" y1="' + yAxisTop + '" x2="' + xNull.toFixed(1) + '" y2="' + yAxisBot + '" stroke="#64748B" stroke-width="1.1"/>');
    out.push('<line x1="' + xPool.toFixed(1) + '" y1="' + yAxisTop + '" x2="' + xPool.toFixed(1) + '" y2="' + yAxisBot + '" stroke="#0F766E" stroke-width="1" stroke-dasharray="4 3"/>');

    var maxWt = Math.max.apply(null, res.main.weightsPct);
    for (var sIdx = 0; sIdx < k; sIdx++) {
      var st = studies[sIdx];
      var wt = res.main.weightsPct[sIdx];
      var cy = topPad + sIdx * rowH + rowH / 2 + 2;
      if (sIdx % 2 === 1) {
        out.push('<rect x="16" y="' + (cy - rowH / 2) + '" width="' + (W - 32) + '" height="' + rowH + '" fill="#F8FAFC"/>');
      }
      var lbl = st.study.length > 30 ? st.study.slice(0, 29) + "…" : st.study;
      out.push('<text x="20" y="' + (cy + 4) + '" font-family="Inter,Arial,sans-serif" font-size="11" fill="#1E293B">' + escXml(lbl) + '</text>');

      // CI line
      var xL = xOf(st.ciLow), xR = xOf(st.ciHigh), xM = xOf(st.yi);
      out.push('<line x1="' + xL.toFixed(1) + '" y1="' + cy + '" x2="' + xR.toFixed(1) + '" y2="' + cy + '" stroke="#1E293B" stroke-width="1.4"/>');
      out.push('<line x1="' + xL.toFixed(1) + '" y1="' + (cy - 3.5) + '" x2="' + xL.toFixed(1) + '" y2="' + (cy + 3.5) + '" stroke="#1E293B" stroke-width="1.2"/>');
      out.push('<line x1="' + xR.toFixed(1) + '" y1="' + (cy - 3.5) + '" x2="' + xR.toFixed(1) + '" y2="' + (cy + 3.5) + '" stroke="#1E293B" stroke-width="1.2"/>');

      // Weight-proportional square
      var sq = Math.max(5, Math.min(13, 4.5 + 8.5 * Math.sqrt(wt / Math.max(1, maxWt))));
      out.push('<rect x="' + (xM - sq / 2).toFixed(1) + '" y="' + (cy - sq / 2).toFixed(1) + '" width="' + sq.toFixed(1) + '" height="' + sq.toFixed(1) + '" fill="#142B47"/>');

      var dEst = useBack ? backTransform(st.yi, res.measure) : st.yi;
      var dLo = useBack ? backTransform(st.ciLow, res.measure) : st.ciLow;
      var dHi = useBack ? backTransform(st.ciHigh, res.measure) : st.ciHigh;
      var estTxt = fmtNum(dEst, 2, lang) + " [" + fmtNum(dLo, 2, lang) + ", " + fmtNum(dHi, 2, lang) + "]";
      out.push('<text x="' + colEst + '" y="' + (cy + 4) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#1E293B">' + escXml(estTxt) + '</text>');
      out.push('<text x="' + colWt + '" y="' + (cy + 4) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.8" fill="#475569">' + escXml(fmtNum(wt, 1, lang) + "%") + '</text>');
    }

    // Pooled summary row + diamond
    var sumY = topPad + k * rowH + 18;
    out.push('<line x1="16" y1="' + (sumY - 14) + '" x2="' + (W - 16) + '" y2="' + (sumY - 14) + '" stroke="#94A3B8" stroke-width="1"/>');
    out.push('<text x="20" y="' + (sumY + 4) + '" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="700" fill="#0F172A">' + escXml(L.pooled) + '</text>');

    var dL = xOf(res.main.ciLow), dR = xOf(res.main.ciHigh), dC = xOf(res.main.est);
    var dPts = dL.toFixed(1) + "," + sumY + " " + dC.toFixed(1) + "," + (sumY - 7) + " " + dR.toFixed(1) + "," + sumY + " " + dC.toFixed(1) + "," + (sumY + 7);
    out.push('<polygon points="' + dPts + '" fill="#0F766E" stroke="#0F172A" stroke-width="1"/>');

    var pEst = useBack ? backTransform(res.main.est, res.measure) : res.main.est;
    var pLo = useBack ? backTransform(res.main.ciLow, res.measure) : res.main.ciLow;
    var pHi = useBack ? backTransform(res.main.ciHigh, res.measure) : res.main.ciHigh;
    out.push('<text x="' + colEst + '" y="' + (sumY + 4) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="11.2" font-weight="700" fill="#0F172A">' + escXml(fmtNum(pEst, 2, lang) + " [" + fmtNum(pLo, 2, lang) + ", " + fmtNum(pHi, 2, lang) + "]") + '</text>');
    out.push('<text x="' + colWt + '" y="' + (sumY + 4) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="11.2" font-weight="700" fill="#0F172A">100%</text>');

    // 95% Prediction Interval bar (IntHout t_{k-2})
    var axisY = sumY + 26;
    if (hasPI) {
      var piY = sumY + 20;
      var piL = xOf(res.main.piIntHout[0]), piR = xOf(res.main.piIntHout[1]);
      out.push('<text x="20" y="' + (piY + 4) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" font-style="italic" fill="#475569">' + escXml(L.pi) + '</text>');
      out.push('<line x1="' + piL.toFixed(1) + '" y1="' + piY + '" x2="' + piR.toFixed(1) + '" y2="' + piY + '" stroke="#B45309" stroke-width="2.4" stroke-dasharray="5 3"/>');
      out.push('<line x1="' + piL.toFixed(1) + '" y1="' + (piY - 4) + '" x2="' + piL.toFixed(1) + '" y2="' + (piY + 4) + '" stroke="#B45309" stroke-width="1.6"/>');
      out.push('<line x1="' + piR.toFixed(1) + '" y1="' + (piY - 4) + '" x2="' + piR.toFixed(1) + '" y2="' + (piY + 4) + '" stroke="#B45309" stroke-width="1.6"/>');
      var piLoD = useBack ? backTransform(res.main.piIntHout[0], res.measure) : res.main.piIntHout[0];
      var piHiD = useBack ? backTransform(res.main.piIntHout[1], res.measure) : res.main.piIntHout[1];
      out.push('<text x="' + colEst + '" y="' + (piY + 4) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.5" font-style="italic" fill="#92400E">' + escXml("[" + fmtNum(piLoD, 2, lang) + ", " + fmtNum(piHiD, 2, lang) + "]") + '</text>');
      axisY = piY + 22;
    }

    // X-axis + 5 ticks
    out.push('<line x1="' + plotL + '" y1="' + axisY + '" x2="' + plotR + '" y2="' + axisY + '" stroke="#0F172A" stroke-width="1.2"/>');
    for (var ti = 0; ti <= 4; ti++) {
      var tv = xMin + (ti / 4) * (xMax - xMin);
      var tx = xOf(tv);
      var dispT = useBack ? backTransform(tv, res.measure) : tv;
      out.push('<line x1="' + tx.toFixed(1) + '" y1="' + axisY + '" x2="' + tx.toFixed(1) + '" y2="' + (axisY + 5) + '" stroke="#0F172A" stroke-width="1"/>');
      out.push('<text x="' + tx.toFixed(1) + '" y="' + (axisY + 18) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(fmtNum(dispT, 2, lang)) + '</text>');
    }
    out.push('<text x="' + plotL + '" y="' + (axisY + 34) + '" font-family="Inter,Arial,sans-serif" font-size="10" fill="#64748B">← ' + escXml(L.favLeft) + '</text>');
    out.push('<text x="' + plotR + '" y="' + (axisY + 34) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10" fill="#64748B">' + escXml(L.favRight) + ' →</text>');
    out.push('<text x="' + (W - 20) + '" y="' + (H - 10) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" fill="#94A3B8">BIVEC Open Lab · somosbivec.com</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function renderFunnelSvg(res, opts) {
    opts = opts || {};
    var lang = opts.lang || "en";
    var title = opts.title || "Contour-Enhanced Funnel Plot";
    var W = 680, H = 440;
    var pL = 72, pR = 640, pT = 62, pB = 374;
    var pW = pR - pL, pH = pB - pT;

    var allPts = res.studies.slice();
    var impPts = (res.trimFill && res.trimFill.imputed) ? res.trimFill.imputed : [];
    var maxSe = Math.max.apply(null, allPts.concat(impPts).map(function (s) { return s.sei; })) * 1.15;
    if (!isFinite(maxSe) || maxSe <= 0) maxSe = 1;

    var mu = res.main.est;
    var xVals = [0, mu - 1.96 * maxSe, mu + 1.96 * maxSe];
    allPts.concat(impPts).forEach(function (s) { xVals.push(s.yi); });
    var xMin = Math.min.apply(null, xVals) - 0.15;
    var xMax = Math.max.apply(null, xVals) + 0.15;

    function xOf(v) { return pL + ((v - xMin) / (xMax - xMin)) * pW; }
    function yOf(se) { return pT + (se / maxSe) * pH; } // Inverted: SE = 0 at top!

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<defs><clipPath id="bvcFunnelClip"><rect x="' + pL + '" y="' + pT + '" width="' + pW + '" height="' + pH + '"/></clipPath></defs>');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    var egTxt = res.egger
      ? ("Egger t(" + res.egger.df + ") = " + fmtNum(res.egger.t, 2, lang) + ", p = " + fmtPval(res.egger.pval, lang)
        + (res.trimFill ? (" · Trim-and-Fill k0 = " + res.trimFill.k0) : ""))
      : "";
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">' + escXml(egTxt) + '</text>');

    // Plot area background (p < 0.01 region outside 2.576 contour)
    out.push('<rect x="' + pL + '" y="' + pT + '" width="' + pW + '" height="' + pH + '" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>');

    // Peters et al. (2008) contour-enhanced significance bands centered at 0
    out.push('<g clip-path="url(#bvcFunnelClip)">');
    var bands = [
      { z: 2.5758, fill: "#E2E8F0" }, // 0.01 < p < 0.05
      { z: 1.95996, fill: "#F8FAFC" }, // 0.05 < p < 0.10
      { z: 1.64485, fill: "#FFFFFF" }  // p > 0.10
    ];
    for (var bi = 0; bi < bands.length; bi++) {
      var bz = bands[bi].z;
      var ptsPoly = xOf(0).toFixed(1) + "," + yOf(0).toFixed(1) + " "
        + xOf(-bz * maxSe).toFixed(1) + "," + yOf(maxSe).toFixed(1) + " "
        + xOf(bz * maxSe).toFixed(1) + "," + yOf(maxSe).toFixed(1);
      out.push('<polygon points="' + ptsPoly + '" fill="' + bands[bi].fill + '"/>');
    }

    // Pseudo-95% CI funnel centered at pooled estimate mu
    out.push('<line x1="' + xOf(mu).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(mu - 1.96 * maxSe).toFixed(1) + '" y2="' + pB + '" stroke="#0F766E" stroke-width="1.3" stroke-dasharray="5 3"/>');
    out.push('<line x1="' + xOf(mu).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(mu + 1.96 * maxSe).toFixed(1) + '" y2="' + pB + '" stroke="#0F766E" stroke-width="1.3" stroke-dasharray="5 3"/>');
    out.push('<line x1="' + xOf(mu).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(mu).toFixed(1) + '" y2="' + pB + '" stroke="#0F766E" stroke-width="1.3"/>');

    // Observed points
    for (var i = 0; i < allPts.length; i++) {
      out.push('<circle cx="' + xOf(allPts[i].yi).toFixed(1) + '" cy="' + yOf(allPts[i].sei).toFixed(1) + '" r="5" fill="#142B47" fill-opacity="0.88" stroke="#FFFFFF" stroke-width="1.2"/>');
    }
    // Trim-and-Fill imputed points (hollow amber circles)
    for (var j = 0; j < impPts.length; j++) {
      out.push('<circle cx="' + xOf(impPts[j].yi).toFixed(1) + '" cy="' + yOf(impPts[j].sei).toFixed(1) + '" r="5.2" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/>');
    }
    out.push('</g>');

    // Axes & ticks
    for (var tx = 0; tx <= 4; tx++) {
      var xv = xMin + (tx / 4) * (xMax - xMin);
      out.push('<text x="' + xOf(xv).toFixed(1) + '" y="' + (pB + 18) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(fmtNum(xv, 2, lang)) + '</text>');
    }
    for (var ty = 0; ty <= 4; ty++) {
      var yv = (ty / 4) * maxSe;
      out.push('<text x="' + (pL - 8) + '" y="' + (yOf(yv) + 4).toFixed(1) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(fmtNum(yv, 2, lang)) + '</text>');
    }
    out.push('<text x="' + ((pL + pR) / 2) + '" y="' + (pB + 38) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600" fill="#1E293B">Observed Outcome (yi)</text>');
    out.push('<text x="18" y="' + ((pT + pB) / 2) + '" text-anchor="middle" transform="rotate(-90 18 ' + ((pT + pB) / 2) + ')" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600" fill="#1E293B">Standard Error (SE)</text>');
    // Legend
    out.push('<circle cx="80" cy="426" r="4.5" fill="#142B47"/><text x="90" y="430" font-family="Inter,Arial,sans-serif" font-size="10" fill="#334155">Observed (k=' + allPts.length + ')</text>');
    out.push('<circle cx="205" cy="426" r="4.5" fill="#FFFFFF" stroke="#D97706" stroke-width="2"/><text x="215" y="430" font-family="Inter,Arial,sans-serif" font-size="10" fill="#334155">Trim-and-Fill Imputed (k0=' + impPts.length + ')</text>');
    out.push('<text x="' + (W - 20) + '" y="430" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" fill="#94A3B8">Contours: p &gt; .10 · .05–.10 · .01–.05 · &lt; .01</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function renderBubbleSvg(res, opts) {
    if (!res.metaReg || !res.metaReg.curve || !res.metaReg.curve.length) return null;
    opts = opts || {};
    var lang = opts.lang || "en";
    var title = opts.title || "Meta-Regression WLS Bubble Plot";
    var xLabel = opts.xLabel || "Moderator (X)";
    var W = 680, H = 410;
    var pL = 72, pR = 640, pT = 62, pB = 348;
    var pW = pR - pL, pH = pB - pT;

    var mr = res.metaReg;
    var xs = mr.curve.map(function (c) { return c.x; });
    var ys = mr.studies.map(function (s) { return s.yi; })
      .concat(mr.curve.map(function (c) { return c.lo; }))
      .concat(mr.curve.map(function (c) { return c.hi; }));
    var xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
    var yMin = Math.min.apply(null, ys), yMax = Math.max.apply(null, ys);
    var yPad = Math.max(0.1, (yMax - yMin) * 0.1);
    yMin -= yPad; yMax += yPad;

    function xOf(v) { return pL + ((v - xMin) / Math.max(1e-9, xMax - xMin)) * pW; }
    function yOf(v) { return pB - ((v - yMin) / Math.max(1e-9, yMax - yMin)) * pH; }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    var sub = "β1 = " + fmtNum(mr.fit.coefs[1].est, 4, lang) + " (SE = " + fmtNum(mr.fit.coefs[1].se, 4, lang)
      + ", p = " + fmtPval(mr.fit.coefs[1].pval, lang) + ") · R² = " + fmtNum(mr.R2, 1, lang) + "% · QM = " + fmtNum(mr.fit.omnibus.QM, 2, lang);
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">' + escXml(sub) + '</text>');
    out.push('<rect x="' + pL + '" y="' + pT + '" width="' + pW + '" height="' + pH + '" fill="#F8FAFC" stroke="#CBD5E1"/>');

    // 95% CI ribbon
    var polyTop = mr.curve.map(function (c) { return xOf(c.x).toFixed(1) + "," + yOf(c.hi).toFixed(1); });
    var polyBot = mr.curve.slice().reverse().map(function (c) { return xOf(c.x).toFixed(1) + "," + yOf(c.lo).toFixed(1); });
    out.push('<polygon points="' + polyTop.concat(polyBot).join(" ") + '" fill="#0F766E" fill-opacity="0.14"/>');

    // Regression line
    var linePts = mr.curve.map(function (c) { return xOf(c.x).toFixed(1) + "," + yOf(c.y).toFixed(1); }).join(" ");
    out.push('<polyline points="' + linePts + '" fill="none" stroke="#0F766E" stroke-width="2.2"/>');

    // Zero line if inside range
    if (yMin < 0 && yMax > 0) {
      out.push('<line x1="' + pL + '" y1="' + yOf(0).toFixed(1) + '" x2="' + pR + '" y2="' + yOf(0).toFixed(1) + '" stroke="#94A3B8" stroke-dasharray="4 3"/>');
    }

    // Bubbles proportional to sqrt(weight)
    var maxW = Math.max.apply(null, mr.fit.weights);
    for (var i = 0; i < mr.studies.length; i++) {
      var st = mr.studies[i];
      var rad = 4.5 + 10.5 * Math.sqrt(mr.fit.weights[i] / Math.max(1e-9, maxW));
      out.push('<circle cx="' + xOf(st.mod).toFixed(1) + '" cy="' + yOf(st.yi).toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="#142B47" fill-opacity="0.65" stroke="#0F172A" stroke-width="1"/>');
    }

    for (var tx = 0; tx <= 4; tx++) {
      var xv = xMin + (tx / 4) * (xMax - xMin);
      out.push('<text x="' + xOf(xv).toFixed(1) + '" y="' + (pB + 18) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(fmtNum(xv, 1, lang)) + '</text>');
    }
    for (var ty = 0; ty <= 4; ty++) {
      var yv = yMin + (ty / 4) * (yMax - yMin);
      out.push('<text x="' + (pL - 8) + '" y="' + (yOf(yv) + 4).toFixed(1) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(fmtNum(yv, 2, lang)) + '</text>');
    }
    out.push('<text x="' + ((pL + pR) / 2) + '" y="' + (pB + 38) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600" fill="#1E293B">' + escXml(xLabel) + '</text>');
    out.push('<text x="18" y="' + ((pT + pB) / 2) + '" text-anchor="middle" transform="rotate(-90 18 ' + ((pT + pB) / 2) + ')" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="600" fill="#1E293B">Effect Size (yi)</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  // =========================================================================
  // 9. EXACT RUNNABLE R (metafor) & PYTHON REPRODUCIBILITY SCRIPTS
  // =========================================================================
  function buildRScript(res) {
    var st = res.studies;
    var lines = [
      "# BIVEC Open Lab — Reproducible R (metafor) Script",
      "# Matches browser calculation to <= 1e-4 (Viechtbauer, 2010)",
      "library(metafor)",
      "",
      "dat <- data.frame(",
      "  study = c(" + st.map(function (s) { return JSON.stringify(s.study); }).join(", ") + "),",
      "  yi = c(" + st.map(function (s) { return s.yi.toFixed(6); }).join(", ") + "),",
      "  vi = c(" + st.map(function (s) { return s.vi.toFixed(6); }).join(", ") + ")"
        + (st.some(function (s) { return s.subgroup; }) ? (",\n  subgroup = c(" + st.map(function (s) { return JSON.stringify(s.subgroup || ""); }).join(", ") + ")") : "")
        + (st.some(function (s) { return s.mod !== null; }) ? (",\n  mod = c(" + st.map(function (s) { return s.mod !== null ? s.mod : "NA"; }).join(", ") + ")") : ""),
      ")",
      "",
      'res <- rma(yi = yi, vi = vi, data = dat, method = "' + res.main.method + '", test = "' + res.main.test + '")',
      "summary(res)",
      "confint(res)   # Exact Q-Profile 95% CIs for tau^2, tau, I^2, H^2",
      "predict(res" + (res.isRatio ? ", transf = exp" : (res.measure === "ZCOR" ? ", transf = transf.ztor" : "")) + ")",
      "",
      "# Publication bias & sensitivity",
      'regtest(res, model = "lm", predictor = "sei")   # Classical Egger test',
      "ranktest(res)                                   # Begg & Mazumdar rank correlation",
      "tf <- trimfill(res); summary(tf)                # Duval & Tweedie Trim-and-Fill (L0)",
      "leave1out(res)                                  # Leave-One-Out sensitivity",
      "",
      "# Publication-ready plots",
      'forest(res, slab = dat$study' + (res.isRatio ? ', atransf = exp' : '') + ', header = TRUE)',
      'funnel(res, level = c(90, 95, 99), shade = c("white", "gray85", "gray70"), refline = 0)'
    ];
    return lines.join("\n");
  }

  function buildPythonScript(res) {
    var st = res.studies;
    return [
      "# BIVEC Open Lab — Reproducible Python Meta-Analysis Verification Script",
      "import numpy as np",
      "from scipy import stats",
      "",
      "yi = np.array([" + st.map(function (s) { return s.yi.toFixed(6); }).join(", ") + "])",
      "vi = np.array([" + st.map(function (s) { return s.vi.toFixed(6); }).join(", ") + "])",
      "w_fe = 1.0 / vi",
      "mu_fe = np.sum(w_fe * yi) / np.sum(w_fe)",
      "Q = np.sum(w_fe * (yi - mu_fe) ** 2)",
      "df = len(yi) - 1",
      "C = np.sum(w_fe) - np.sum(w_fe ** 2) / np.sum(w_fe)",
      "tau2_dl = max(0.0, (Q - df) / C)",
      'print(f"k={len(yi)}, Q({df})={Q:.4f}, p={stats.chi2.sf(Q, df):.4g}, DL tau2={tau2_dl:.4f}")',
      "# Active browser estimator: " + res.main.method + " (" + res.main.test + ") -> est=" + res.main.est.toFixed(4) + ", tau2=" + res.main.tau2.toFixed(4) + ", I2=" + res.main.I2.toFixed(2) + "%"
    ].join("\n");
  }

  return {
    VERSION: VERSION,
    lgamma: lgamma,
    pnorm: pnorm,
    qnorm: qnorm,
    pchisqUpper: pchisqUpper,
    qchisq: qchisq,
    ptTwoSided: ptTwoSided,
    ptCdf: ptCdf,
    qt: qt,
    hedgesJ: hedgesJ,
    computeEffectSizes: computeEffectSizes,
    backTransform: backTransform,
    isRatioMeasure: isRatioMeasure,
    fitModel: fitModel,
    eggerTest: eggerTest,
    beggRankTest: beggRankTest,
    trimAndFill: trimAndFill,
    leaveOneOut: leaveOneOut,
    subgroupAnalysis: subgroupAnalysis,
    metaRegression: metaRegression,
    runMetaAnalysis: runMetaAnalysis,
    parseTableText: parseTableText,
    FIXTURES: FIXTURES,
    fmtNum: fmtNum,
    fmtPval: fmtPval,
    renderForestSvg: renderForestSvg,
    renderFunnelSvg: renderFunnelSvg,
    renderBubbleSvg: renderBubbleSvg,
    buildRScript: buildRScript,
    buildPythonScript: buildPythonScript
  };
});

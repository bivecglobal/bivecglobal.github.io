/* BIVEC Open Lab: Deterministic Statistical Core (Zero-PII Browser + Node Parity Engine v1.0)
 * Verified against Python/SciPy & R (psych, irr, effectsize) to <= 1e-4 precision.
 */
(function (global) {
  "use strict";

  /* ── 1. Rounding & Formatting (ROUND_HALF_UP, Spanish decimal comma) ── */
  function roundHalfUp(x, decimals) {
    if (!Number.isFinite(x)) return NaN;
    var d = decimals == null ? 3 : decimals;
    var f = Math.pow(10, d);
    var sign = x < 0 ? -1 : 1;
    var shifted = Math.abs(x) * f + 1e-12;
    var res = sign * (Math.floor(shifted + 0.5) / f);
    return Math.abs(res) < 1e-15 ? 0 : res;
  }

  function fmt(x, d) {
    if (!Number.isFinite(x)) return "--";
    var dec = d == null ? 3 : d;
    var r = roundHalfUp(x, dec);
    return r.toFixed(dec).replace(".", ",");
  }

  function fmtP(p) {
    if (!Number.isFinite(p)) return "--";
    if (p < 0.001) return "< 0,001";
    return fmt(p, 3);
  }

  function escH(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ── 2. Exact Special Functions & Distributions ── */
  function logGamma(z) {
    var g = 7;
    var p = [
      0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
    ];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    var x = p[0];
    for (var i = 1; i < g + 2; i++) x += p[i] / (z + i);
    var t = z + g + 0.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }

  function logChoose(n, k) {
    if (k < 0 || k > n) return -Infinity;
    return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
  }

  function erf(x) {
    var sign = x < 0 ? -1 : 1;
    x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return sign * y;
  }

  function normCdf(z) {
    return 0.5 * (1 + erf(z / Math.SQRT2));
  }

  function normSf2(z) {
    return Math.max(0, Math.min(1, 1 - erf(Math.abs(z) / Math.SQRT2)));
  }

  function invNorm(p) {
    if (p <= 0 || p >= 1) return NaN;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var plow = 0.02425, phigh = 1 - plow;
    var q, r;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (phigh < p) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function gammaQ(a, x) {
    if (x <= 0) return 1;
    if (x < a + 1) {
      var ap = a, sum = 1 / a, del = sum;
      for (var n = 1; n <= 200; n++) {
        ap += 1;
        del *= x / ap;
        sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-12) break;
      }
      return Math.max(0, Math.min(1, 1 - sum * Math.exp(-x + a * Math.log(x) - logGamma(a))));
    }
    var b = x + 1 - a, c = 1 / 1e-30, d = 1 / b, h = d;
    for (var i = 1; i <= 200; i++) {
      var an = -i * (i - a);
      b += 2;
      d = an * d + b;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = b + an / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      var del2 = d * c;
      h *= del2;
      if (Math.abs(del2 - 1) < 1e-12) break;
    }
    return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - logGamma(a)) * h));
  }

  function chi2Pval(chi2, df) {
    return (df > 0 && chi2 >= 0) ? gammaQ(df / 2, chi2 / 2) : 1;
  }

  function betacf(a, b, x) {
    var qab = a + b, qap = a + 1, qam = a - 1;
    var c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    d = 1 / d;
    var h = d;
    for (var m = 1; m <= 200; m++) {
      var m2 = 2 * m;
      var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d;
      if (Math.abs(d) < 1e-30) d = 1e-30;
      c = 1 + aa / c;
      if (Math.abs(c) < 1e-30) c = 1e-30;
      d = 1 / d;
      var del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-12) break;
    }
    return h;
  }

  function betaInc(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }

  function tPval2(t, df) {
    if (!Number.isFinite(t) || df <= 0) return NaN;
    var x = df / (df + t * t);
    return Math.max(0, Math.min(1, betaInc(df / 2, 0.5, x)));
  }

  function fisherExact2x2(a, b, c, d) {
    var r1 = a + b, r2 = c + d, c1 = a + c, n = r1 + r2;
    if (n <= 0) return 1;
    function prob(k) {
      return Math.exp(logChoose(r1, k) + logChoose(r2, c1 - k) - logChoose(n, c1));
    }
    var pObs = prob(a);
    var lo = Math.max(0, r1 + c1 - n);
    var hi = Math.min(r1, c1);
    var sum = 0;
    for (var k = lo; k <= hi; k++) {
      var pk = prob(k);
      if (pk <= pObs * (1 + 1e-9) + 1e-15) sum += pk;
    }
    return Math.min(1, sum);
  }

  /* ── 3. Basic Descriptives & Parsers ── */
  function mean(a) {
    return a.reduce(function (s, v) { return s + v; }, 0) / a.length;
  }

  function variance(a) {
    var m = mean(a);
    return a.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / (a.length - 1);
  }

  function quantile(sorted, q) {
    if (!sorted.length) return NaN;
    var pos = (sorted.length - 1) * q;
    var base = Math.floor(pos);
    var rest = pos - base;
    return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
  }

  function median(a) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    return quantile(s, 0.5);
  }

  function iqr(a) {
    var s = a.slice().sort(function (x, y) { return x - y; });
    return quantile(s, 0.75) - quantile(s, 0.25);
  }

  function rankMid(arr) {
    var indexed = arr.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return a.v - b.v; });
    var ranks = new Array(arr.length);
    var tieSum = 0;
    var i = 0;
    while (i < indexed.length) {
      var j = i;
      while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
      var avgR = (i + j + 2) / 2;
      var t = j - i + 1;
      if (t > 1) tieSum += t * t * t - t;
      for (var k = i; k <= j; k++) ranks[indexed[k].i] = avgR;
      i = j + 1;
    }
    return { ranks: ranks, tieSum: tieSum };
  }

  function pearsonCore(x, y) {
    var mx = mean(x), my = mean(y), num = 0, dx2 = 0, dy2 = 0;
    for (var i = 0; i < x.length; i++) {
      var dx = x[i] - mx, dy = y[i] - my;
      num += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    if (dx2 < 1e-12 || dy2 < 1e-12) return 0;
    return Math.max(-1, Math.min(1, num / Math.sqrt(dx2 * dy2)));
  }

  function parseLocalizedNum(raw) {
    var s = String(raw == null ? "" : raw).trim().replace(/^"|"$/g, "").replace(/\u00A0/g, "").replace(/\s+/g, "");
    if (!s) return NaN;
    // Handle leading decimal comma/dot (",78" -> "0.78", "-,78" -> "-0.78") common in SPSS/AMOS/Jamovi
    if (/^-?,\d+$/.test(s)) s = s.replace(",", "0.");
    else if (/^-?\.\d+$/.test(s)) s = s.replace(".", "0.");
    // Handle both LATAM/ES thousands ("1.200,50") and US thousands ("1,200.50") plus decimal comma ("3,45")
    else if (/^-?\d{1,3}(?:\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d{1,3}(?:,\d{3})+\.\d+$/.test(s)) s = s.replace(/,/g, "");
    else if (s.indexOf(",") >= 0 && s.indexOf(".") === -1 && /^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
    if (!/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(s)) return NaN;
    var v = Number(s);
    return Number.isFinite(v) ? v : NaN;
  }

  function splitCsvLine(line, delim) {
    if (delim instanceof RegExp) return line.trim().split(delim).map(function (c) { return c.trim().replace(/^"|"$/g, ""); });
    var out = [], cur = "", inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === delim && !inQ) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseTable(raw) {
    var lines = String(raw || "")
      .split(/\r?\n/)
      .map(function (s) { return s.replace(/\r$/, ""); })
      .filter(function (s) { return s.trim() !== ""; });
    if (!lines.length) return { headers: [], rows: [] };
    var hasTab = lines.some(function (l) { return l.indexOf("\t") >= 0; });
    var hasSemi = !hasTab && lines.some(function (l) { return l.indexOf(";") >= 0; });
    var sep = /\s+/;
    if (hasTab) {
      sep = "\t";
    } else if (hasSemi) {
      sep = ";";
    } else {
      // Distinguish real CSV ("3,4","5,6" or "1.2,3.4") from whitespace-separated Spanish decimal commas ("3,4  5,1")
      var dataSample = lines.length > 1 ? lines.slice(1, Math.min(6, lines.length)) : lines.slice(0, 1);
      var looksSpaceDecimal = dataSample.every(function (l) {
        var ws = l.trim().split(/\s+/);
        return ws.length >= 2 && ws.some(function (tok) { return /^-?(?:\d*,\d+|\d{1,3}(?:\.\d{3})+,\d+)$/.test(tok); });
      }) && !dataSample.some(function (l) { return /,\s/.test(l) || /"[^"]*,[^"]*"/.test(l); });
      var hasQuotedComma = dataSample.some(function (l) { return /"[^"]*,\s*[^"]*"/.test(l); });
      var hasCommaOutsideSpaceDec = !looksSpaceDecimal && lines.slice(0, Math.min(5, lines.length)).some(function (l) {
        return splitCsvLine(l, ",").length > 1 && !/^-?\d+,\d+$/.test(l.trim());
      });
      if (hasQuotedComma || hasCommaOutsideSpaceDec) sep = ",";
    }
    var rows = lines.map(function (l) { return splitCsvLine(l, sep); });
    var isNum = function (t) { return Number.isFinite(parseLocalizedNum(t)); };
    var firstNums = rows[0].filter(isNum).length;
    var firstIsHeader = firstNums < Math.ceil(rows[0].length * 0.6);
    var headers = firstIsHeader ? rows[0] : rows[0].map(function (_, i) { return "Columna " + (i + 1); });
    return { headers: headers, rows: firstIsHeader ? rows.slice(1) : rows, firstIsHeader: firstIsHeader };
  }

  /* ── 4. Calculator 1: Spearman & Pearson ── */
  function calcSpearmanPearson(x, y) {
    var n = x.length;
    if (n < 4 || y.length !== n) return { error: "Se requieren al menos 4 pares numéricos válidos (X, Y)." };
    var df = n - 2;
    var rP = pearsonCore(x, y);
    var tP = Math.abs(rP) >= 1 - 1e-12 ? NaN : rP * Math.sqrt(df / (1 - rP * rP));
    var pP = Math.abs(rP) >= 1 - 1e-12 ? 0 : tPval2(tP, df);
    var rx = rankMid(x).ranks, ry = rankMid(y).ranks;
    var rho = pearsonCore(rx, ry);
    var tS = Math.abs(rho) >= 1 - 1e-12 ? NaN : rho * Math.sqrt(df / (1 - rho * rho));
    var pS = Math.abs(rho) >= 1 - 1e-12 ? 0 : tPval2(tS, df);

    // Fisher-z 95% CI for rho (Bonett & Wright 2000 SE) and Pearson r
    var zCrit = 1.95996398454;
    function fisherCi(val, se) {
      if (Math.abs(val) >= 1 - 1e-12 || n <= 3) return [val, val];
      var z = 0.5 * Math.log((1 + val) / (1 - val));
      return [Math.tanh(z - zCrit * se), Math.tanh(z + zCrit * se)];
    }
    var ciRho = fisherCi(rho, Math.sqrt((1 + (rho * rho) / 2) / (n - 3)));
    var ciR = fisherCi(rP, 1 / Math.sqrt(n - 3));
    return {
      n: n, df: df,
      rho: rho, tS: tS, pS: pS, rho2: rho * rho, ciRho: ciRho,
      rP: rP, tP: tP, pP: pP, r2: rP * rP, ciR: ciR
    };
  }

  /* ── 5. Calculator 2: Chi-Square + Cramér's V + Exact Fisher 2x2 ── */
  function calcChiSquare(mat) {
    var R = mat.length;
    var C = R ? Math.min.apply(null, mat.map(function (r) { return r.length; })) : 0;
    if (R < 2 || C < 2) return { error: "Se requiere una tabla de contingencia mínima de 2 × 2 frecuencias." };
    var rowSum = mat.map(function (r) { return r.slice(0, C).reduce(function (a, b) { return a + b; }, 0); });
    var colSum = new Array(C).fill(0);
    var N = 0;
    for (var i = 0; i < R; i++) {
      for (var j = 0; j < C; j++) {
        if (!Number.isFinite(mat[i][j]) || mat[i][j] < 0) {
          return { error: "Todas las frecuencias observadas deben ser números reales no negativos (≥ 0)." };
        }
        colSum[j] += mat[i][j];
        N += mat[i][j];
      }
    }
    if (N <= 0) return { error: "La suma total de frecuencias debe ser mayor a 0." };
    var chi2 = 0, lowExp = 0, expected = [];
    for (var i2 = 0; i2 < R; i2++) {
      var eRow = [];
      for (var j2 = 0; j2 < C; j2++) {
        var exp = (rowSum[i2] * colSum[j2]) / N;
        eRow.push(exp);
        if (exp < 5) lowExp++;
        if (exp > 0) chi2 += Math.pow(mat[i2][j2] - exp, 2) / exp;
      }
      expected.push(eRow);
    }
    var df = (R - 1) * (C - 1);
    var p = chi2Pval(chi2, df);
    var kMin = Math.min(R - 1, C - 1);
    var cramerV = Math.sqrt(chi2 / (N * kMin));
    var phi = (R === 2 && C === 2) ? Math.sqrt(chi2 / N) : NaN;
    var pFisher = (R === 2 && C === 2 && N <= 5000) ? fisherExact2x2(Math.round(mat[0][0]), Math.round(mat[0][1]), Math.round(mat[1][0]), Math.round(mat[1][1])) : NaN;
    return {
      R: R, C: C, N: N, df: df, chi2: chi2, p: p,
      cramerV: cramerV, phi: phi, pFisher: pFisher,
      lowExp: lowExp, lowPct: (lowExp / (R * C)) * 100,
      rowSum: rowSum, colSum: colSum, expected: expected
    };
  }

  /* ── 6. Calculator 3: Mann-Whitney U + Welch t + r_rb + Cohen d / Hedges g ── */
  function hedgesJ(df) {
    if (df <= 1) return 1;
    return Math.exp(logGamma(df / 2) - 0.5 * Math.log(df / 2) - logGamma((df - 1) / 2));
  }

  function calcMannWhitney(g1, g2) {
    if (g1.length < 3 || g2.length < 3) return { error: "Se requieren al menos 3 datos numéricos válidos en cada grupo." };
    var n1 = g1.length, n2 = g2.length, N = n1 + n2;
    var pooled = g1.concat(g2);
    var rm = rankMid(pooled);
    var R1 = 0, R2 = 0;
    for (var i = 0; i < n1; i++) R1 += rm.ranks[i];
    for (var j = n1; j < N; j++) R2 += rm.ranks[j];
    var U1 = R1 - (n1 * (n1 + 1)) / 2;
    var U2 = n1 * n2 - U1;
    var U = Math.min(U1, U2);
    var muU = (n1 * n2) / 2;
    var sdU = Math.sqrt((n1 * n2 / 12) * ((N + 1) - rm.tieSum / (N * (N - 1))));
    var Z = sdU > 0 ? (U - muU) / sdU : 0;
    var pU = normSf2(Z);
    var rRbSigned = (2 * U1) / (n1 * n2) - 1; // positive when Group 1 > Group 2
    var rRb = Math.abs(rRbSigned);
    var rZ = Math.abs(Z) / Math.sqrt(N);
    var smallSampleCaution = (n1 < 10 || n2 < 10);

    var m1 = mean(g1), m2 = mean(g2), v1 = variance(g1), v2 = variance(g2);
    var se = Math.sqrt(v1 / n1 + v2 / n2);
    var zeroVariance = se <= 1e-12;
    var tW = !zeroVariance ? (m1 - m2) / se : (Math.abs(m1 - m2) > 1e-12 ? NaN : 0);
    var dfW = !zeroVariance ? Math.pow(v1 / n1 + v2 / n2, 2) / (Math.pow(v1 / n1, 2) / (n1 - 1) + Math.pow(v2 / n2, 2) / (n2 - 1)) : (N - 2);
    var pT = !zeroVariance ? tPval2(tW, dfW) : (Math.abs(m1 - m2) > 1e-12 ? 0 : 1);
    var sp = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (N - 2));
    var dCohen = sp > 0 ? (m1 - m2) / sp : 0;
    var gHedges = dCohen * hedgesJ(N - 2);
    return {
      n1: n1, n2: n2, N: N,
      U1: U1, U2: U2, U: U, Z: Z, pU: pU, rRb: rRb, rRbSigned: rRbSigned, rZ: rZ,
      smallSampleCaution: smallSampleCaution,
      zeroVariance: zeroVariance,
      meanRank1: R1 / n1, meanRank2: R2 / n2,
      m1: m1, sd1: Math.sqrt(v1), med1: median(g1), iqr1: iqr(g1),
      m2: m2, sd2: Math.sqrt(v2), med2: median(g2), iqr2: iqr(g2),
      tW: tW, dfW: dfW, pT: pT, dCohen: dCohen, gHedges: gHedges
    };
  }

  /* ── 7. Calculator 4: Kuder-Richardson 20 (KR-20) ── */
  function normalizeBinaryCell(raw) {
    var s = String(raw == null ? "" : raw).trim().toLowerCase();
    if (s === "1" || s === "si" || s === "sí" || s === "true" || s === "v" || s === "verdadero" || s === "correcto" || s === "acierto") return 1;
    if (s === "0" || s === "no" || s === "false" || s === "f" || s === "falso" || s === "incorrecto" || s === "error") return 0;
    return NaN;
  }

  function kr20Core(rows, colsIdx) {
    var n = rows.length, k = colsIdx.length;
    if (n < 2 || k < 2) return NaN;
    var sumPQ = 0;
    for (var c = 0; c < k; c++) {
      var ci = colsIdx[c], ones = 0;
      for (var r = 0; r < n; r++) ones += rows[r][ci];
      var p = ones / n;
      sumPQ += p * (1 - p);
    }
    var totals = rows.map(function (row) {
      var s = 0;
      for (var c2 = 0; c2 < k; c2++) s += row[colsIdx[c2]];
      return s;
    });
    var tMean = mean(totals);
    var tVarPop = totals.reduce(function (acc, t) { return acc + (t - tMean) * (t - tMean); }, 0) / n;
    if (tVarPop <= 1e-12) return 0;
    return (k / (k - 1)) * (1 - sumPQ / tVarPop);
  }

  function calcKr20(rows, headers) {
    var n = rows.length, k = headers.length;
    if (n < 3 || k < 2) return { error: "Se requieren al menos 3 personas y 2 ítems dicotómicos (0/1 o Sí/No)." };
    var allIdx = headers.map(function (_, i) { return i; });
    var kr20 = kr20Core(rows, allIdx);
    var totals = rows.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); });
    var tMean = mean(totals), tSd = Math.sqrt(variance(totals));
    var sumPQ = 0;
    var zeroVarItems = [];
    var negItems = [];
    var items = [];
    for (var c = 0; c < k; c++) {
      var col = rows.map(function (r) { return r[c]; });
      var p = mean(col), q = 1 - p, pq = p * q;
      sumPQ += pq;
      var rest = totals.map(function (t, i) { return t - col[i]; });
      var rit = pq > 1e-12 ? pearsonCore(col, rest) : 0;
      var without = allIdx.filter(function (x) { return x !== c; });
      var krDel = k > 2 ? kr20Core(rows, without) : NaN;
      if (pq <= 1e-12) zeroVarItems.push(headers[c]);
      else if (rit < 0) negItems.push(headers[c]);
      items.push({ name: headers[c], p: p, q: q, pq: pq, rit: rit, krDel: krDel });
    }
    var avgP = items.reduce(function (s, it) { return s + it.p; }, 0) / k;
    var kr21 = (tSd * tSd > 1e-12) ? (k / (k - 1)) * (1 - (k * avgP * (1 - avgP)) / ((tSd * tSd) * ((n - 1) / n))) : 0;
    return {
      n: n, k: k, kr20: kr20, kr21: kr21,
      sumPQ: sumPQ, totalMean: tMean, totalSd: tSd, avgDifficulty: avgP,
      zeroVarItems: zeroVarItems, negItems: negItems, items: items
    };
  }

  /* ── 8. Calculator 5: AVE & Composite Reliability (CR / Omega AFC) ── */
  function calcAveCr(loadings, maxInterFactorCorr) {
    var vals = loadings.filter(function (x) { return Number.isFinite(x) && Math.abs(x) <= 1; });
    var k = vals.length;
    if (k < 2) return { error: "Ingresa al menos 2 cargas factoriales estandarizadas (entre -1 y 1)." };
    var sumL = 0, sumL2 = 0, sumErr = 0, weak50 = 0, weak70 = 0;
    var items = vals.map(function (l, idx) {
      var l2 = l * l;
      var err = Math.max(0, 1 - l2);
      sumL += l;
      sumL2 += l2;
      sumErr += err;
      if (Math.abs(l) < 0.50) weak50++;
      if (Math.abs(l) < 0.70) weak70++;
      return { index: idx + 1, loading: l, r2: l2, errorVar: err };
    });
    var ave = sumL2 / k;
    var sqrtAve = Math.sqrt(ave);
    var denom = sumL * sumL + sumErr;
    var cr = denom > 1e-12 ? (sumL * sumL) / denom : 0;
    var flPass = Number.isFinite(maxInterFactorCorr) ? (sqrtAve > Math.abs(maxInterFactorCorr)) : null;
    return {
      k: k, ave: ave, sqrtAve: sqrtAve, cr: cr,
      sumL: sumL, sumL2: sumL2, sumErr: sumErr,
      weak50: weak50, weak70: weak70,
      maxInterFactorCorr: Number.isFinite(maxInterFactorCorr) ? maxInterFactorCorr : null,
      fornellLarckerPass: flPass, items: items
    };
  }

  /* ── 9. Calculator 6: Lawshe CVR & Tristán-López (2008) CVR' + CVI ── */
  // Wilson, Pan & Schumsky (2012) exact one-tailed alpha=0.05 critical CVR values (N = 5..40)
  var LAWSHE_CRIT_05 = {
    5: 0.736, 6: 0.672, 7: 0.622, 8: 0.582, 9: 0.548, 10: 0.520,
    11: 0.496, 12: 0.475, 13: 0.456, 14: 0.440, 15: 0.425, 16: 0.411,
    17: 0.399, 18: 0.388, 19: 0.378, 20: 0.368, 21: 0.359, 22: 0.351,
    23: 0.343, 24: 0.336, 25: 0.329, 26: 0.323, 27: 0.317, 28: 0.311,
    29: 0.305, 30: 0.300, 35: 0.278, 40: 0.260
  };
  var LAWSHE_CLASSIC_1975 = {
    5: 0.99, 6: 0.99, 7: 0.99, 8: 0.75, 9: 0.78, 10: 0.62,
    11: 0.59, 12: 0.56, 13: 0.54, 14: 0.51, 15: 0.49, 20: 0.42,
    25: 0.37, 30: 0.33, 35: 0.31, 40: 0.29
  };

  function lawsheCriticalWilson(N) {
    if (N < 5) return 0.99;
    if (LAWSHE_CRIT_05[N] != null) return LAWSHE_CRIT_05[N];
    return 1.64485362695 / Math.sqrt(N);
  }

  function calcLawshe(itemsInput) {
    // itemsInput: [{ name, ne, N }]
    if (!itemsInput || !itemsInput.length) return { error: "Ingresa al menos 1 ítem con total de jueces (N ≥ 3) y expertos que lo marcaron esencial (ne)." };
    var TRISTAN_CUTOFF = 0.5823;
    var rows = [];
    var sumCvrAll = 0, sumCvrPrimeAll = 0, sumCvrRetained = 0, retainedTristan = 0, retainedWilson = 0;
    for (var i = 0; i < itemsInput.length; i++) {
      var it = itemsInput[i];
      var N = Math.round(it.N), ne = Math.round(it.ne);
      if (N < 3 || ne < 0 || ne > N) return { error: "Error en " + it.name + ": verifica que N ≥ 3 y 0 ≤ ne ≤ N." };
      var cvr = (ne - N / 2) / (N / 2);
      var cvrPrime = ne / N; // Identical to (CVR + 1) / 2 per Tristán-López (2008)
      var critW = lawsheCriticalWilson(N);
      var passTristan = cvrPrime > TRISTAN_CUTOFF;
      var passWilson = cvr >= critW;
      sumCvrAll += cvr;
      sumCvrPrimeAll += cvrPrime;
      if (passTristan) { retainedTristan++; sumCvrRetained += cvr; }
      if (passWilson) retainedWilson++;
      rows.push({
        name: it.name, ne: ne, N: N,
        cvr: cvr, cvrPrime: cvrPrime, critWilson: critW,
        passTristan: passTristan, passWilson: passWilson
      });
    }
    var k = rows.length;
    return {
      k: k,
      tristanCutoff: TRISTAN_CUTOFF,
      cviGlobal: sumCvrAll / k,
      cviPrimeGlobal: sumCvrPrimeAll / k,
      cviRetained: retainedTristan > 0 ? sumCvrRetained / retainedTristan : NaN,
      retainedTristan: retainedTristan,
      retainedWilson: retainedWilson,
      items: rows
    };
  }

  /* ── 10. Calculator 7: Cohen's d, Hedges' g & Glass's Delta (95% CI) ── */
  function calcEffectSizeD(m1, sd1, n1, m2, sd2, n2) {
    if (!Number.isFinite(m1) || !Number.isFinite(m2) || !Number.isFinite(sd1) || !Number.isFinite(sd2) || sd1 < 0 || sd2 < 0 || n1 < 2 || n2 < 2) {
      return { error: "Verifica medias, desviaciones estándar (≥ 0) y tamaños muestrales (n₁ ≥ 2, n₂ ≥ 2)." };
    }
    var df = n1 + n2 - 2;
    var sp = Math.sqrt(((n1 - 1) * sd1 * sd1 + (n2 - 1) * sd2 * sd2) / df);
    if (sp <= 1e-12) return { error: "La desviación estándar combinada es 0; no es posible dividir entre cero." };
    var d = (m1 - m2) / sp;
    var J = hedgesJ(df);
    var g = J * d;
    var glassDelta = sd2 > 1e-12 ? (m1 - m2) / sd2 : NaN;
    var seD = Math.sqrt((n1 + n2) / (n1 * n2) + (d * d) / (2 * (n1 + n2)));
    var seG = J * seD;
    var z95 = 1.95996398454;
    var ciD = [d - z95 * seD, d + z95 * seD];
    var ciG = [g - z95 * seG, g + z95 * seG];
    var aRatio = (n1 + n2) * (n1 + n2) / (n1 * n2);
    var rEquiv = d / Math.sqrt(d * d + aRatio);
    var cles = normCdf(Math.abs(d) / Math.SQRT2);
    var absD = Math.abs(d);
    var mag = absD >= 0.80 ? "grande" : (absD >= 0.50 ? "mediano" : (absD >= 0.20 ? "pequeño" : "trivial"));
    return {
      n1: n1, n2: n2, N: n1 + n2, df: df, sp: sp, J: J,
      d: d, g: g, glassDelta: glassDelta,
      seD: seD, seG: seG, ciD: ciD, ciG: ciG,
      rEquiv: rEquiv, cles: cles, magnitude: mag
    };
  }

  /* ── 11. Calculator 8: Cohen's Kappa (Unweighted + Linear/Quadratic Weighted) & Fleiss' Kappa ── */
  function landisKoch(k) {
    if (!Number.isFinite(k)) return "Indefinido (acuerdo esperado = 1,00)";
    if (k < 0) return "Pobre (menor al azar)";
    if (k <= 0.20) return "Leve";
    if (k <= 0.40) return "Aceptable (Fair)";
    if (k <= 0.60) return "Moderado";
    if (k <= 0.80) return "Sustancial (Bueno)";
    return "Casi perfecto (Excelente)";
  }

  function calcCohenKappa(mat, labels) {
    var K = mat.length;
    if (K < 2 || mat.some(function (r) { return r.length !== K; })) {
      return { error: "Se requiere una matriz cuadrada (k × k, mínimo 2 × 2) de acuerdos entre 2 jueces." };
    }
    var N = 0;
    var rowSum = new Array(K).fill(0), colSum = new Array(K).fill(0);
    for (var i = 0; i < K; i++) {
      for (var j = 0; j < K; j++) {
        var v = mat[i][j];
        if (!Number.isFinite(v) || v < 0) return { error: "Las frecuencias deben ser números ≥ 0." };
        N += v;
        rowSum[i] += v;
        colSum[j] += v;
      }
    }
    if (N <= 0) return { error: "El total de casos (N) debe ser mayor a 0." };

    var pMat = mat.map(function (r) { return r.map(function (v) { return v / N; }); });
    var pi = rowSum.map(function (v) { return v / N; });
    var pj = colSum.map(function (v) { return v / N; });

    var po = 0, pe = 0;
    for (var d = 0; d < K; d++) { po += pMat[d][d]; pe += pi[d] * pj[d]; }
    var denom = 1 - pe;
    var kappa = denom > 1e-12 ? (po - pe) / denom : NaN;

    // Exact Fleiss, Cohen & Everitt (1969) asymptotic SE (general CI + null H0 for Z/p)
    var seK = NaN, seK0 = NaN, z = NaN, pVal = NaN, ci95 = [NaN, NaN];
    if (Number.isFinite(kappa)) {
      var A = 0, B = 0, C = Math.pow(po * pe - 2 * pe + po, 2);
      for (var ii = 0; ii < K; ii++) {
        A += pMat[ii][ii] * Math.pow(1 - (pi[ii] + pj[ii]) * (1 - kappa), 2);
      }
      for (var i2 = 0; i2 < K; i2++) {
        for (var j2 = 0; j2 < K; j2++) {
          if (i2 !== j2) B += pMat[i2][j2] * Math.pow(pj[i2] + pi[j2], 2);
        }
      }
      B *= Math.pow(1 - kappa, 2);
      var varK = (A + B - C) / (N * denom * denom);
      seK = Math.sqrt(Math.max(0, varK));

      // Null variance (Fleiss, Cohen & Everitt 1969, eq. 13)
      var sumPiPjSum = 0;
      for (var i3 = 0; i3 < K; i3++) sumPiPjSum += pi[i3] * pj[i3] * (pi[i3] + pj[i3]);
      var varK0 = (pe + pe * pe - sumPiPjSum) / (N * denom * denom);
      seK0 = Math.sqrt(Math.max(0, varK0));
      z = seK0 > 1e-12 ? kappa / seK0 : 0;
      pVal = normSf2(z);
      var z95 = 1.95996398454;
      ci95 = [Math.max(-1, kappa - z95 * seK), Math.min(1, kappa + z95 * seK)];
    }

    // Linear & Quadratic Weighted Kappa (for ordinal K >= 3)
    function weightedKappa(power) {
      if (K < 2) return NaN;
      var num = 0, den = 0;
      for (var r = 0; r < K; r++) {
        for (var c = 0; c < K; c++) {
          var w = Math.pow(Math.abs(r - c) / (K - 1), power);
          num += w * pMat[r][c];
          den += w * pi[r] * pj[c];
        }
      }
      return den > 1e-12 ? 1 - num / den : NaN;
    }

    return {
      K: K, N: N, labels: labels || mat.map(function (_, idx) { return "Cat " + (idx + 1); }),
      po: po, pe: pe, kappa: kappa,
      se: seK, se0: seK0, z: z, p: pVal, ci95: ci95,
      kappaLinear: weightedKappa(1),
      kappaQuadratic: weightedKappa(2),
      interpretation: landisKoch(kappa)
    };
  }

  function calcFleissKappa(countMat, catLabels) {
    // countMat: N subjects x K categories, where each row sums to n raters (constant n >= 2)
    var N = countMat.length;
    if (N < 2) return { error: "Se requieren al menos 2 sujetos o ítems evaluados." };
    var K = countMat[0].length;
    if (K < 2) return { error: "Se requieren al menos 2 categorías de respuesta." };
    var n = countMat[0].reduce(function (a, b) { return a + b; }, 0);
    if (n < 2) return { error: "Se requieren al menos 2 jueces por sujeto." };
    for (var i = 0; i < N; i++) {
      if (countMat[i].length !== K) return { error: "Todas las filas deben tener el mismo número de categorías." };
      var rs = countMat[i].reduce(function (a, b) { return a + b; }, 0);
      if (rs !== n) return { error: "Fleiss requiere el mismo número de jueces (n = " + n + ") en cada fila (revisa fila " + (i + 1) + ")." };
    }
    var colSum = new Array(K).fill(0);
    var pBarSum = 0;
    for (var i2 = 0; i2 < N; i2++) {
      var sq = 0;
      for (var j = 0; j < K; j++) {
        colSum[j] += countMat[i2][j];
        sq += countMat[i2][j] * countMat[i2][j];
      }
      pBarSum += (sq - n) / (n * (n - 1));
    }
    var pBar = pBarSum / N;
    var pj = colSum.map(function (c) { return c / (N * n); });
    var pe = pj.reduce(function (s, p) { return s + p * p; }, 0);
    var denom = 1 - pe;
    var kappa = denom > 1e-12 ? (pBar - pe) / denom : NaN;

    // Exact Fleiss, Nee & Landis (1979) null variance
    var sumPj3 = pj.reduce(function (s, p) { return s + p * p * p; }, 0);
    var se0 = NaN, z = NaN, pVal = NaN, ci95 = [NaN, NaN];
    if (Number.isFinite(kappa)) {
      var varK0 = (2 / (N * n * (n - 1))) * ((pe - (2 * n - 3) * pe * pe + 2 * (n - 2) * sumPj3) / (denom * denom));
      se0 = Math.sqrt(Math.max(0, varK0));
      z = se0 > 1e-12 ? kappa / se0 : 0;
      pVal = normSf2(z);
      var z95 = 1.95996398454;
      ci95 = [Math.max(-1, kappa - z95 * se0), Math.min(1, kappa + z95 * se0)];
    }

    // Per-category kappa_j
    var perCat = pj.map(function (p, jIdx) {
      var numJ = 0;
      for (var r = 0; r < N; r++) numJ += countMat[r][jIdx] * (n - countMat[r][jIdx]);
      var denJ = N * n * (n - 1) * p * (1 - p);
      var kj = denJ > 1e-12 ? 1 - numJ / denJ : NaN;
      return {
        label: (catLabels && catLabels[jIdx]) || ("Categoría " + (jIdx + 1)),
        prop: p,
        kappa: kj
      };
    });

    return {
      N: N, nRaters: n, K: K,
      pBar: pBar, pe: pe, kappa: kappa,
      se: se0, z: z, p: pVal, ci95: ci95,
      perCategory: perCat,
      interpretation: landisKoch(kappa)
    };
  }

  /* ── 12. Calculator 9: Bidirectional Effect Size Converter (d, r, r2, eta2, f, OR, CLES) ── */
  function convertEffectSize(metric, value) {
    if (!Number.isFinite(value)) return { error: "Ingresa un número válido." };
    var d;
    if (metric === "d") {
      d = value;
    } else if (metric === "r") {
      if (Math.abs(value) >= 1) return { error: "r debe estar estrictamente entre -1 y 1." };
      d = (2 * value) / Math.sqrt(1 - value * value);
    } else if (metric === "r2" || metric === "eta2") {
      if (value < 0 || value >= 1) return { error: "r² / η² debe estar entre 0 y < 1." };
      var rPos = Math.sqrt(value);
      d = (2 * rPos) / Math.sqrt(1 - value);
    } else if (metric === "f") {
      if (value < 0) return { error: "f de Cohen debe ser ≥ 0." };
      d = 2 * value;
    } else if (metric === "or") {
      if (value <= 0) return { error: "Odds Ratio (OR) debe ser estrictamente mayor a 0." };
      d = Math.log(value) * Math.sqrt(3) / Math.PI;
    } else {
      return { error: "Métrica no reconocida." };
    }
    var r = d / Math.sqrt(d * d + 4);
    var r2 = r * r;
    var eta2 = r2;
    var f = Math.abs(d) / 2;
    var logOr = d * Math.PI / Math.sqrt(3);
    var orVal = Math.exp(logOr);
    var cles = normCdf(Math.abs(d) / Math.SQRT2);
    var absD = Math.abs(d);
    var mag = absD >= 0.80 ? "grande" : (absD >= 0.50 ? "mediano" : (absD >= 0.20 ? "pequeño" : "trivial"));
    return {
      d: d, r: r, r2: r2, eta2: eta2, f: f,
      logOr: logOr, or: orVal, cles: cles, magnitude: mag
    };
  }

  var api = {
    version: "1.0.0",
    roundHalfUp: roundHalfUp,
    fmt: fmt,
    fmtP: fmtP,
    escH: escH,
    logGamma: logGamma,
    erf: erf,
    normCdf: normCdf,
    normSf2: normSf2,
    invNorm: invNorm,
    chi2Pval: chi2Pval,
    tPval2: tPval2,
    fisherExact2x2: fisherExact2x2,
    mean: mean,
    variance: variance,
    median: median,
    iqr: iqr,
    rankMid: rankMid,
    pearsonCore: pearsonCore,
    parseTable: parseTable,
    parseLocalizedNum: parseLocalizedNum,
    normalizeBinaryCell: normalizeBinaryCell,
    hedgesJ: hedgesJ,
    lawsheCriticalWilson: lawsheCriticalWilson,
    landisKoch: landisKoch,
    calcSpearmanPearson: calcSpearmanPearson,
    calcChiSquare: calcChiSquare,
    calcMannWhitney: calcMannWhitney,
    calcKr20: calcKr20,
    calcAveCr: calcAveCr,
    calcLawshe: calcLawshe,
    calcEffectSizeD: calcEffectSizeD,
    calcCohenKappa: calcCohenKappa,
    calcFleissKappa: calcFleissKappa,
    convertEffectSize: convertEffectSize
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (global) global.BivecStatsCore = api;
})(typeof window !== "undefined" ? window : globalThis);

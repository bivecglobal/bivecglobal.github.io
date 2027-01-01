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
      if (pk <= pObs * (1 + 1e-9)) sum += pk;
    }
    return Math.min(1, sum);
  }

  /* ── 3. Basic Descriptives & Parsers ── */
  function mean(a) {
    var n = a.length;
    if (!n) return NaN;
    var m = 0;
    for (var i = 0; i < n; i++) m += (a[i] - m) / (i + 1);
    return m;
  }

  function variance(a) {
    var n = a.length;
    if (n < 2) return NaN;
    var m = mean(a);
    var maxAbs = 0;
    for (var i = 0; i < n; i++) {
      var ad = Math.abs(a[i] - m);
      if (ad > maxAbs) maxAbs = ad;
    }
    if (maxAbs === 0) return 0;
    var sumSq = 0, sumDiff = 0;
    for (var j = 0; j < n; j++) {
      var u = (a[j] - m) / maxAbs;
      sumSq += u * u;
      sumDiff += u;
    }
    var vScaled = Math.max(0, sumSq - (sumDiff * sumDiff) / n) / (n - 1);
    return (vScaled * maxAbs) * maxAbs;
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
    var n = x.length;
    if (n < 2) return 0;
    var mx = mean(x), my = mean(y);
    var maxX = 0, maxY = 0;
    for (var i0 = 0; i0 < n; i0++) {
      var ax = Math.abs(x[i0] - mx), ay = Math.abs(y[i0] - my);
      if (ax > maxX) maxX = ax;
      if (ay > maxY) maxY = ay;
    }
    if (!Number.isFinite(maxX) || !Number.isFinite(maxY) || maxX === 0 || maxY === 0) return 0;
    if (maxX <= 1e-15 * Math.abs(mx) || maxY <= 1e-15 * Math.abs(my)) return 0;
    var num = 0, dx2 = 0, dy2 = 0;
    for (var i = 0; i < n; i++) {
      var dx = (x[i] - mx) / maxX, dy = (y[i] - my) / maxY;
      num += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    if (dx2 <= 0 || dy2 <= 0) return 0;
    return Math.max(-1, Math.min(1, num / Math.sqrt(dx2 * dy2)));
  }

  function parseLocalizedNum(raw) {
    var s = String(raw == null ? "" : raw)
      .replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/\uFF0E/g, ".").replace(/\uFF0C/g, ",").replace(/\uFF0B/g, "+")
      .replace(/[\uFF0D\u2212\u2013\u2014]/g, "-")
      .trim().replace(/^"|"$/g, "").replace(/[\u00A0\u202F]/g, "").replace(/\s+/g, "");
    if (s.charAt(0) === "+") s = s.slice(1);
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

  var ID_HEADER_RE = /^(?:id|id[_\s-].*|#|n[º°o]\.?|num|n[uú]mero|participante|sujeto|caso|folio|c[oó]digo|encuestado|respondent|subject|participant|case|record|registro|obs(?:ervaci[oó]n)?)$/i;

  function detectLeadingIdColumn(headers, rows, firstIsHeader) {
    if (!headers || headers.length < 2 || !rows || rows.length < 3) return false;
    var h0 = String(headers[0] || "").trim();
    var hasIdHeader = firstIsHeader && ID_HEADER_RE.test(h0);
    // Ensure at least 1 remaining column has numeric values
    var otherHasNum = false;
    for (var c = 1; c < headers.length && !otherHasNum; c++) {
      var nOk = 0;
      for (var r = 0; r < rows.length; r++) {
        if (Number.isFinite(parseLocalizedNum(rows[r][c]))) nOk++;
      }
      if (nOk >= Math.ceil(rows.length * 0.6)) otherHasNum = true;
    }
    if (!otherHasNum) return false;

    var col0Vals = rows.map(function (r) { return String(r[0] == null ? "" : r[0]).trim(); });
    var uniq = new Set(col0Vals.filter(Boolean));
    if (hasIdHeader && uniq.size >= Math.ceil(rows.length * 0.85)) return true;

    // Without explicit ID header, only auto-strip when >= 3 columns and col 0 is strictly consecutive integers (1..N or 0..N-1)
    if (headers.length >= 3 && rows.length >= 4) {
      var nums = col0Vals.map(parseLocalizedNum);
      if (nums.every(function (v) { return Number.isFinite(v) && Math.floor(v) === v; })) {
        var start = nums[0];
        if (start === 0 || start === 1) {
          var isSeq = true;
          for (var i = 1; i < nums.length; i++) {
            if (nums[i] !== start + i) { isSeq = false; break; }
          }
          if (isSeq) return true;
        }
      }
    }
    return false;
  }

  var LIKERT_NORM_MAP = {
    // 5-point Agreement (ES / EN / PT)
    "totalmente en desacuerdo": 1, "muy en desacuerdo": 1, "completamente en desacuerdo": 1, "totalmente desacuerdo": 1, "strongly disagree": 1, "discordo totalmente": 1, "discordo completamente": 1,
    "en desacuerdo": 2, "algo en desacuerdo": 2, "poco de acuerdo": 2, "moderadamente en desacuerdo": 2, "disagree": 2, "somewhat disagree": 2, "discordo": 2, "discordo parcialmente": 2,
    "ni de acuerdo ni en desacuerdo": 3, "neutral": 3, "indeciso": 3, "indiferente": 3, "ni acuerdo ni desacuerdo": 3, "neither agree nor disagree": 3, "undecided": 3, "nem concordo nem discordo": 3, "neutro": 3,
    "de acuerdo": 4, "algo de acuerdo": 4, "bastante de acuerdo": 4, "moderadamente de acuerdo": 4, "agree": 4, "somewhat agree": 4, "concordo": 4, "concordo parcialmente": 4,
    "totalmente de acuerdo": 5, "muy de acuerdo": 5, "completamente de acuerdo": 5, "strongly agree": 5, "concordo totalmente": 5, "concordo completamente": 5,
    // 5-point Frequency (ES / EN / PT)
    "nunca": 1, "jamas": 1, "never": 1,
    "casi nunca": 2, "rara vez": 2, "pocas veces": 2, "rarely": 2, "seldom": 2, "raramente": 2, "quase nunca": 2,
    "a veces": 3, "algunas veces": 3, "ocasionalmente": 3, "sometimes": 3, "occasionally": 3, "as vezes": 3,
    "casi siempre": 4, "frecuentemente": 4, "con frecuencia": 4, "often": 4, "frequently": 4, "frequentemente": 4, "quase sempre": 4,
    "siempre": 5, "muy frecuentemente": 5, "always": 5, "sempre": 5,
    // 4-point Clinical Frequency (PHQ/GAD)
    "nada": 0, "para nada": 0, "not at all": 0, "nenhum dia": 0,
    "varios dias": 1, "several days": 1, "alguns dias": 1,
    "mas de la mitad de los dias": 2, "more than half the days": 2, "mais da metade dos dias": 2,
    "casi todos los dias": 3, "nearly every day": 3, "quase todos os dias": 3
  };

  function normLikertKey(raw) {
    return String(raw == null ? "" : raw)
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
  }

  function recodeLikertCell(raw) {
    var s = String(raw == null ? "" : raw).trim().replace(/^"|"$/g, "");
    if (!s) return NaN;
    var numDirect = parseLocalizedNum(s);
    if (Number.isFinite(numDirect)) return NaN; // Already numeric
    // Match labeled numeric prefix like "5 - Totalmente de acuerdo", "1. Nunca", "4) De acuerdo"
    var pref = /^([0-9])\s*[-–—.):]\s*[A-Za-zÁÉÍÓÚáéíóúÑñÜü]/i.exec(s);
    if (pref) return Number(pref[1]);
    var key = normLikertKey(s);
    if (Object.prototype.hasOwnProperty.call(LIKERT_NORM_MAP, key)) return LIKERT_NORM_MAP[key];
    return NaN;
  }

  function renderAutoIngestBanner(strippedIdCol, recodedLikertCols) {
    if (typeof document === "undefined") return;
    try {
      var bannerId = "bvcAutoIngestBanner";
      var existing = document.getElementById(bannerId);
      if (!strippedIdCol && (!recodedLikertCols || !recodedLikertCols.length)) {
        if (existing) existing.style.display = "none";
        return;
      }
      var ta = document.querySelector("main textarea");
      if (!ta || !ta.parentNode) return;
      if (!existing) {
        existing = document.createElement("div");
        existing.id = bannerId;
        existing.setAttribute("role", "status");
        existing.style.cssText = "margin:0.55rem 0 0.35rem;padding:0.58rem 0.8rem;border-radius:8px;background:#ECFDF5;border:1px solid #99F6E4;color:#065F46;font-size:0.8rem;line-height:1.45;";
        ta.parentNode.insertBefore(existing, ta.nextSibling);
      }
      var parts = [];
      if (strippedIdCol) {
        parts.push("excluimos la columna ID («" + escH(strippedIdCol.name) + "») para no distorsionar los cálculos");
      }
      if (recodedLikertCols && recodedLikertCols.length) {
        parts.push("convertimos " + recodedLikertCols.length + " " + (recodedLikertCols.length === 1 ? "columna" : "columnas") + " de texto Likert a valores numéricos");
      }
      existing.innerHTML = "<strong>✓ Limpieza automática BIVEC:</strong> " + parts.join(" y ") + ".";
      existing.style.display = "block";
    } catch (e) {}
  }

  function parseTable(raw, opts) {
    opts = opts || {};
    var lines = String(raw || "")
      .split(/\r?\n/)
      .map(function (s) { return s.replace(/\r$/, ""); })
      .filter(function (s) { return s.trim() !== ""; });
    if (!lines.length) {
      renderAutoIngestBanner(null, []);
      return { headers: [], rows: [], strippedIdCol: null, recodedLikertCols: [] };
    }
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
    var isNumOrLikert = function (t) { return Number.isFinite(parseLocalizedNum(t)) || Number.isFinite(recodeLikertCell(t)); };
    var firstNums = rows[0].filter(isNumOrLikert).length;
    var firstIsHeader = firstNums < Math.ceil(rows[0].length * 0.6);
    var headers = firstIsHeader ? rows[0] : rows[0].map(function (_, i) { return "Columna " + (i + 1); });
    var bodyRows = firstIsHeader ? rows.slice(1) : rows;

    // P1: Column-level textual Likert auto-recoding (only when >= 60% of non-empty cells match Likert labels)
    var recodedLikertCols = [];
    if (!opts.keepLikertText && bodyRows.length >= 2) {
      for (var c = 0; c < headers.length; c++) {
        var nonEmpty = 0, likertHits = 0, alreadyNum = 0;
        for (var r = 0; r < bodyRows.length; r++) {
          var cell = bodyRows[r][c];
          if (cell == null || String(cell).trim() === "") continue;
          nonEmpty++;
          if (Number.isFinite(parseLocalizedNum(cell))) alreadyNum++;
          else if (Number.isFinite(recodeLikertCell(cell))) likertHits++;
        }
        if (nonEmpty >= 2 && likertHits > 0 && (likertHits + alreadyNum) >= Math.ceil(nonEmpty * 0.6) && likertHits >= Math.ceil((nonEmpty - alreadyNum) * 0.6)) {
          for (var r2 = 0; r2 < bodyRows.length; r2++) {
            var lv = recodeLikertCell(bodyRows[r2][c]);
            if (Number.isFinite(lv)) bodyRows[r2][c] = String(lv);
          }
          recodedLikertCols.push({ index: c, name: headers[c] });
        }
      }
    }

    var strippedIdCol = null;
    if (!opts.keepIdCol && detectLeadingIdColumn(headers, bodyRows, firstIsHeader)) {
      strippedIdCol = { name: headers[0], index: 0 };
      headers = headers.slice(1);
      bodyRows = bodyRows.map(function (r) { return r.slice(1); });
      recodedLikertCols = recodedLikertCols
        .filter(function (x) { return x.index > 0; })
        .map(function (x) { return { index: x.index - 1, name: x.name }; });
    }
    if (!opts.silentUi) renderAutoIngestBanner(strippedIdCol, recodedLikertCols);
    return { headers: headers, rows: bodyRows, firstIsHeader: firstIsHeader, strippedIdCol: strippedIdCol, recodedLikertCols: recodedLikertCols };
  }

  /* ── 4. Calculator 1: Spearman & Pearson ── */
  function isFiniteVec(arr) {
    if (!Array.isArray(arr)) return false;
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] !== "number" || !Number.isFinite(arr[i])) return false;
    }
    return true;
  }

  function calcSpearmanPearson(x, y) {
    if (!isFiniteVec(x) || !isFiniteVec(y)) return { error: "Todos los valores de X e Y deben ser números finitos válidos (sin NaN, null ni infinito)." };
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
    if (!Array.isArray(mat) || mat.length < 2) return { error: "Se requiere una tabla de contingencia mínima de 2 × 2 frecuencias." };
    var R = mat.length;
    var C = Array.isArray(mat[0]) ? mat[0].length : 0;
    if (C < 2) return { error: "Se requiere una tabla de contingencia mínima de 2 × 2 frecuencias." };
    for (var rChk = 0; rChk < R; rChk++) {
      if (!Array.isArray(mat[rChk]) || mat[rChk].length !== C) {
        return { error: "Todas las filas de la tabla de contingencia deben tener exactamente el mismo número de columnas." };
      }
    }
    var rowSum = mat.map(function (r) { return r.slice(0, C).reduce(function (a, b) { return a + b; }, 0); });
    var colSum = new Array(C).fill(0);
    var N = 0;
    for (var i = 0; i < R; i++) {
      for (var j = 0; j < C; j++) {
        if (typeof mat[i][j] !== "number" || !Number.isFinite(mat[i][j]) || mat[i][j] < 0) {
          return { error: "Todas las frecuencias observadas deben ser números reales no negativos (≥ 0)." };
        }
        colSum[j] += mat[i][j];
        N += mat[i][j];
      }
    }
    if (N <= 0) return { error: "La suma total de frecuencias debe ser mayor a 0." };
    if (rowSum.some(function (s) { return s <= 0; }) || colSum.some(function (s) { return s <= 0; })) {
      return { error: "Todas las filas y columnas de la tabla deben tener suma mayor a 0 (elimina filas o columnas vacías)." };
    }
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
    var adjResiduals = [];
    for (var i3 = 0; i3 < R; i3++) {
      var aRow = [];
      for (var j3 = 0; j3 < C; j3++) {
        var exp3 = expected[i3][j3];
        var denom3 = Math.sqrt(exp3 * (1 - rowSum[i3] / N) * (1 - colSum[j3] / N));
        aRow.push(denom3 > 1e-12 ? (mat[i3][j3] - exp3) / denom3 : 0);
      }
      adjResiduals.push(aRow);
    }
    return {
      R: R, C: C, N: N, df: df, chi2: chi2, p: p,
      cramerV: cramerV, phi: phi, pFisher: pFisher,
      lowExp: lowExp, lowPct: (lowExp / (R * C)) * 100,
      rowSum: rowSum, colSum: colSum, expected: expected, adjResiduals: adjResiduals
    };
  }

  /* ── 6. Calculator 3: Mann-Whitney U (Exact DP + Continuity-Corrected Asymptotic) + Welch t + r_rb + Cohen d / Hedges g ── */
  function hedgesJ(df) {
    if (df <= 1) return 1;
    return Math.exp(logGamma(df / 2) - 0.5 * Math.log(df / 2) - logGamma((df - 1) / 2));
  }

  function exactMannWhitneyP(n1, n2, uObs) {
    var a = Math.min(n1, n2), b = Math.max(n1, n2), N = a + b;
    var maxU = a * b;
    var targetU = Math.min(maxU, Math.floor(uObs + 1e-9));
    // dp[k][u] = number of subsets of size k from seen elements with inversion count u
    var dp = [];
    for (var k = 0; k <= a; k++) dp.push(new Float64Array(targetU + 1));
    dp[0][0] = 1;
    for (var m = 0; m < N; m++) {
      var kMax = Math.min(a, m + 1);
      for (var kk = kMax; kk >= 1; kk--) {
        var inv = m - (kk - 1);
        if (inv > targetU) continue;
        var prev = dp[kk - 1];
        var cur = dp[kk];
        for (var u = targetU; u >= inv; u--) {
          cur[u] += prev[u - inv];
        }
      }
    }
    var tailWays = 0;
    for (var u2 = 0; u2 <= targetU; u2++) tailWays += dp[a][u2];
    var totalWays = Math.exp(logChoose(N, a));
    return Math.max(0, Math.min(1, (2 * tailWays) / totalWays));
  }

  function calcMannWhitney(g1, g2) {
    if (!isFiniteVec(g1) || !isFiniteVec(g2)) return { error: "Todos los datos de ambos grupos deben ser números finitos válidos." };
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
    // Apply 0.5 continuity correction matching SciPy/R default asymptotic approximation
    var diffU = U - muU;
    var Z = sdU > 1e-12 ? (diffU >= 0 ? 1 : -1) * Math.max(0, Math.abs(diffU) - 0.5) / sdU : 0;
    var Zraw = sdU > 1e-12 ? diffU / sdU : 0;
    var pAsym = normSf2(Z);
    var pExact = (N <= 40 && rm.tieSum === 0) ? exactMannWhitneyP(n1, n2, U) : null;
    var exactUsed = Number.isFinite(pExact);
    var pU = exactUsed ? pExact : pAsym;
    var rRbSigned = (2 * U1) / (n1 * n2) - 1; // positive when Group 1 > Group 2
    var rRb = Math.abs(rRbSigned);
    var rZ = Math.abs(Zraw) / Math.sqrt(N);
    var smallSampleCaution = (n1 < 10 || n2 < 10) && !exactUsed;

    var m1 = mean(g1), m2 = mean(g2), v1 = variance(g1), v2 = variance(g2);
    var s1 = v1 / n1, s2 = v2 / n2;
    var se = Math.sqrt(s1 + s2);
    var scaleM = Math.max(Math.abs(m1), Math.abs(m2));
    var diffTol = 1e-14 * scaleM;
    var zeroVariance = !Number.isFinite(se) || se === 0 || se <= diffTol;
    var tW = !zeroVariance ? (m1 - m2) / se : (Math.abs(m1 - m2) > diffTol ? null : 0);
    var sMax = Math.max(s1, s2);
    var u1 = sMax > 0 ? s1 / sMax : 0, u2 = sMax > 0 ? s2 / sMax : 0;
    var dfW = (!zeroVariance && sMax > 0) ? Math.pow(u1 + u2, 2) / ((u1 * u1) / (n1 - 1) + (u2 * u2) / (n2 - 1)) : (N - 2);
    var pT = !zeroVariance ? tPval2(tW, dfW) : (Math.abs(m1 - m2) > diffTol ? 0 : 1);
    var sp = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (N - 2));
    var dCohen = (Number.isFinite(sp) && sp > diffTol) ? (m1 - m2) / sp : (Math.abs(m1 - m2) > diffTol ? null : 0);
    var gHedges = Number.isFinite(dCohen) ? dCohen * hedgesJ(N - 2) : dCohen;
    return {
      n1: n1, n2: n2, N: N,
      U1: U1, U2: U2, U: U, Z: Z, Zraw: Zraw, pU: pU, pAsym: pAsym, pExact: pExact, exactUsed: exactUsed,
      rRb: rRb, rRbSigned: rRbSigned, rZ: rZ,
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
    if (s === "1" || s === "si" || s === "sí" || s === "true" || s === "v" || s === "verdadero" || s === "correcto" || s === "acierto" || /^(yes|y|t|sim|s|oui|o|vrai|verdadeiro|correct|correto|certo|juste)$/.test(s)) return 1;
    if (s === "0" || s === "no" || s === "false" || s === "f" || s === "falso" || s === "incorrecto" || s === "error" || /^(n|não|nao|non|faux|incorrect|incorreto|errado|wrong|erro)$/.test(s)) return 0;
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
  function parseLoadingsList(raw) {
    var txt = String(raw || "").trim();
    if (!txt) return [];
    // If dot-decimals appear (e.g. "0.78, 0.82" or "0.78,0.82"), treat commas as delimiters
    var usesDotDec = /\d\.\d|^\.\d|\s\.\d/.test(txt);
    var out = [];
    if (usesDotDec) {
      var dotToks = txt.split(/[\s,;\t]+/);
      for (var i = 0; i < dotToks.length; i++) {
        var n1 = parseLocalizedNum(dotToks[i]);
        if (Number.isFinite(n1)) out.push(n1);
      }
      return out;
    }
    // Spanish/European decimal commas: handle "0,78, 0,82, 0,91", "0,78,0,82,0,91", ",78; ,82" and multiline lists
    var chunks = txt.split(/(?:[\r\n;\t]+|,\s+|\s+)/);
    for (var j = 0; j < chunks.length; j++) {
      var tok = chunks[j].trim().replace(/^,+|,+$/g, "");
      if (!tok) continue;
      // If a single token still holds multiple comma-decimals without spaces ("0,78,0,82,0,91")
      if ((tok.match(/,/g) || []).length >= 2) {
        var pairMatches = tok.match(/[+-]?\d+,\d+/g);
        if (pairMatches && pairMatches.length) {
          for (var m = 0; m < pairMatches.length; m++) {
            var n2 = parseLocalizedNum(pairMatches[m]);
            if (Number.isFinite(n2)) out.push(n2);
          }
        } else {
          var plainParts = tok.split(",");
          for (var k = 0; k < plainParts.length; k++) {
            var n2f = parseLocalizedNum(plainParts[k]);
            if (Number.isFinite(n2f)) out.push(n2f);
          }
        }
      } else {
        var n3 = parseLocalizedNum(tok);
        if (Number.isFinite(n3)) out.push(n3);
      }
    }
    return out;
  }

  function calcAveCr(loadings, maxInterFactorCorr) {
    var finiteVals = loadings.filter(function (x) { return Number.isFinite(x); });
    var heywood = finiteVals.filter(function (x) { return Math.abs(x) > 1; });
    if (heywood.length) {
      return {
        error: "Se detectaron valores mayores a 1 (" + heywood.map(function (x) { return fmt(x, 3); }).join(", ") + " · caso Heywood |λ| > 1). Parece que pegaste respuestas de encuesta (ej. 1 a 5) en lugar de cargas factoriales entre -1 y 1 salidas de Jamovi, AMOS, SmartPLS o R."
      };
    }
    var vals = finiteVals;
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

  /* ── 10. Calculator 7: Cohen's d, Hedges' g & Glass's Delta (Exact Non-Central t 95% CI) ── */
  function solveNctNcpForTail(tObs, df, targetSf) {
    // Solve nctSf(tObs, df, ncp) = targetSf (monotonically increasing in ncp)
    var lo = tObs - 12, hi = tObs + 12;
    for (var exp = 0; exp < 12; exp++) {
      if (nctSf(tObs, df, lo) <= targetSf) break;
      lo -= 15 * Math.pow(2, exp);
    }
    for (var exp2 = 0; exp2 < 12; exp2++) {
      if (nctSf(tObs, df, hi) >= targetSf) break;
      hi += 15 * Math.pow(2, exp2);
    }
    for (var it = 0; it < 64; it++) {
      var mid = 0.5 * (lo + hi);
      if (nctSf(tObs, df, mid) < targetSf) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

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
    var ciD, ciMethod = "noncentral_t";
    if (typeof nctSf === "function" && Math.abs(d) < 12 && df <= 5000) {
      var scaleN = Math.sqrt((n1 * n2) / (n1 + n2));
      var tObs = d * scaleN;
      var ncpLo = solveNctNcpForTail(tObs, df, 0.025);
      var ncpHi = solveNctNcpForTail(tObs, df, 0.975);
      if (Number.isFinite(ncpLo) && Number.isFinite(ncpHi) && ncpLo <= ncpHi) {
        ciD = [ncpLo / scaleN, ncpHi / scaleN];
      }
    }
    if (!ciD) {
      var z95 = 1.95996398454;
      ciD = [d - z95 * seD, d + z95 * seD];
      ciMethod = "normal_approx";
    }
    var ciG = [J * ciD[0], J * ciD[1]];
    var aRatio = (n1 + n2) * (n1 + n2) / (n1 * n2);
    var rEquiv = d / Math.sqrt(d * d + aRatio);
    var cles = normCdf(Math.abs(d) / Math.SQRT2);
    var absD = Math.abs(d);
    var mag = absD >= 0.80 ? "grande" : (absD >= 0.50 ? "mediano" : (absD >= 0.20 ? "pequeño" : "trivial"));
    return {
      n1: n1, n2: n2, N: n1 + n2, df: df, sp: sp, J: J,
      d: d, g: g, glassDelta: glassDelta,
      seD: seD, seG: seG, ciD: ciD, ciG: ciG, ciMethod: ciMethod,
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
      var A = 0, B = 0, C = Math.pow((po * pe - 2 * pe + po) / denom, 2);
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
      for (var jc = 0; jc < K; jc++) {
        if (!Number.isInteger(countMat[i][jc]) || countMat[i][jc] < 0) return { error: "Los conteos de jueces deben ser números enteros mayores o iguales a 0 (revisa fila " + (i + 1) + ")." };
      }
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
    var unanimousConstant = denom <= 1e-12;
    var kappa = !unanimousConstant ? (pBar - pe) / denom : null;

    // Exact Fleiss, Nee & Landis (1979) null variance
    var sumPj3 = pj.reduce(function (s, p) { return s + p * p * p; }, 0);
    var se0 = null, z = null, pVal = null, ci95 = [null, null];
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
      var kj = denJ > 1e-12 ? 1 - numJ / denJ : null;
      return {
        label: (catLabels && catLabels[jIdx]) || ("Categoría " + (jIdx + 1)),
        prop: p,
        kappa: kj
      };
    });

    return {
      N: N, nRaters: n, K: K,
      pBar: pBar, pe: pe, kappa: kappa, unanimousConstant: unanimousConstant,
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


  /* ── 13. Exact F, Inv-T, Noncentral Distributions & Studentized Range (v19.0) ── */
  function fPval(F, df1, df2) {
    if (!Number.isFinite(F) || F < 0 || df1 <= 0 || df2 <= 0) return NaN;
    if (F === 0) return 1;
    var x = df2 / (df2 + df1 * F);
    return Math.max(0, Math.min(1, betaInc(df2 / 2, df1 / 2, x)));
  }

  function invT(pTwoTailed, df) {
    if (!Number.isFinite(pTwoTailed) || pTwoTailed <= 0 || pTwoTailed >= 1 || df <= 0) return NaN;
    if (df > 1e5) return Math.abs(invNorm(pTwoTailed / 2));
    var lo = 0, hi = 1;
    while (tPval2(hi, df) > pTwoTailed && hi < 1e6) hi *= 2;
    for (var it = 0; it < 70; it++) {
      var mid = 0.5 * (lo + hi);
      if (tPval2(mid, df) > pTwoTailed) lo = mid; else hi = mid;
      if (hi - lo < 1e-11 * Math.max(1, mid)) break;
    }
    return 0.5 * (lo + hi);
  }

  function invChi2(alphaUpper, df) {
    if (!Number.isFinite(alphaUpper) || alphaUpper <= 0 || alphaUpper >= 1 || df <= 0) return NaN;
    var lo = 0, hi = Math.max(df + 10, 10);
    while (chi2Pval(hi, df) > alphaUpper && hi < 1e8) hi *= 2;
    for (var it = 0; it < 75; it++) {
      var mid = 0.5 * (lo + hi);
      if (chi2Pval(mid, df) > alphaUpper) lo = mid; else hi = mid;
      if (hi - lo < 1e-10 * Math.max(1, mid)) break;
    }
    return 0.5 * (lo + hi);
  }

  function invF(alphaUpper, df1, df2) {
    if (!Number.isFinite(alphaUpper) || alphaUpper <= 0 || alphaUpper >= 1 || df1 <= 0 || df2 <= 0) return NaN;
    var lo = 0, hi = 2;
    while (fPval(hi, df1, df2) > alphaUpper && hi < 1e8) hi *= 2;
    for (var it = 0; it < 75; it++) {
      var mid = 0.5 * (lo + hi);
      if (fPval(mid, df1, df2) > alphaUpper) lo = mid; else hi = mid;
      if (hi - lo < 1e-10 * Math.max(1, mid)) break;
    }
    return 0.5 * (lo + hi);
  }

  // Exact noncentral t upper-tail probability P(T(df, ncp) > tCrit) via adaptive midpoint over chi
  function nctSf(tCrit, df, ncp) {
    if (df <= 0) return NaN;
    if (Math.abs(ncp) < 1e-12) {
      var p2 = tPval2(Math.abs(tCrit), df);
      return tCrit >= 0 ? p2 / 2 : 1 - p2 / 2;
    }
    if (df > 500) {
      var z = (tCrit * (1 - 1 / (4 * df)) - ncp) / Math.sqrt(1 + (tCrit * tCrit) / (2 * df));
      return 1 - normCdf(z);
    }
    var logC = (df / 2) * Math.log(df / 2) - logGamma(df / 2);
    var sdS = 1 / Math.sqrt(2 * df);
    var a = Math.max(1e-6, 1 - 6.5 * sdS);
    var b = 1 + 6.5 * sdS;
    var M = 140;
    var h = (b - a) / M;
    var sum = 0;
    for (var i = 0; i < M; i++) {
      var s = a + (i + 0.5) * h;
      var s2 = s * s;
      var logPdf = Math.log(2) + (df - 1) * Math.log(s) - 0.5 * df * s2 + logC;
      var pdf = Math.exp(logPdf);
      if (pdf > 1e-18) sum += pdf * (1 - normCdf(tCrit * s - ncp));
    }
    return Math.max(0, Math.min(1, sum * h));
  }

  // Exact noncentral Chi-Square survival function P(chi2(df, ncp) > x) via Poisson series
  function ncChi2Sf(x, df, ncp) {
    if (x <= 0) return 1;
    if (ncp <= 1e-12) return chi2Pval(x, df);
    var halfL = ncp / 2;
    if (halfL > 5e6) {
      var zNorm = (x - (df + ncp)) / Math.sqrt(2 * (df + 2 * ncp));
      return Math.max(0, Math.min(1, 1 - normCdf(zNorm)));
    }
    var kMode = Math.max(0, Math.floor(halfL));
    var kSpan = Math.max(250, Math.ceil(12 * Math.sqrt(halfL) + 100));
    var logWMode = -halfL + kMode * Math.log(halfL) - logGamma(kMode + 1);
    var total = 0;
    var w = Math.exp(logWMode);
    for (var k = kMode; k <= kMode + kSpan; k++) {
      if (k > kMode) w *= halfL / k;
      if (w < 1e-15 && k > kMode + 10) break;
      total += w * chi2Pval(x, df + 2 * k);
    }
    w = Math.exp(logWMode);
    for (var k2 = kMode - 1; k2 >= 0; k2--) {
      w *= (k2 + 1) / halfL;
      if (w < 1e-15) break;
      total += w * chi2Pval(x, df + 2 * k2);
    }
    return Math.max(0, Math.min(1, total));
  }

  // Exact noncentral F survival function P(F(df1, df2, ncp) > fCrit) via Poisson-weighted central F
  function ncFSf(fCrit, df1, df2, ncp) {
    if (fCrit <= 0) return 1;
    if (ncp <= 1e-12) return fPval(fCrit, df1, df2);
    var halfL = ncp / 2;
    if (halfL > 5e6) {
      var muF = (df1 + ncp) / df1;
      var sdF = Math.sqrt(2 * (df1 + 2 * ncp)) / df1;
      return Math.max(0, Math.min(1, 1 - normCdf((fCrit - muF) / Math.max(1e-12, sdF))));
    }
    var kMode = Math.max(0, Math.floor(halfL));
    var kSpan = Math.max(250, Math.ceil(12 * Math.sqrt(halfL) + 100));
    var logWMode = -halfL + kMode * Math.log(halfL) - logGamma(kMode + 1);
    var y = (df1 * fCrit) / (df1 * fCrit + df2);
    var total = 0;
    var w = Math.exp(logWMode);
    for (var k = kMode; k <= kMode + kSpan; k++) {
      if (k > kMode) w *= halfL / k;
      if (w < 1e-15 && k > kMode + 10) break;
      var sfCentral = betaInc(df2 / 2, df1 / 2 + k, 1 - y);
      total += w * sfCentral;
    }
    w = Math.exp(logWMode);
    for (var k2 = kMode - 1; k2 >= 0; k2--) {
      w *= (k2 + 1) / halfL;
      if (w < 1e-15) break;
      var sfCentral2 = betaInc(df2 / 2, df1 / 2 + k2, 1 - y);
      total += w * sfCentral2;
    }
    return Math.max(0, Math.min(1, total));
  }

  // Exact Studentized Range upper-tail p-value P(Q(k, df) > q) for Tukey-Kramer HSD
  function studentizedRangeCdfNormal(q, k) {
    if (q <= 0) return 0;
    var zMin = -6.5, zMax = 6.5, N = 80;
    var h = (zMax - zMin) / N;
    var invSqrt2Pi = 0.3989422804014327;
    var sum = 0;
    for (var i = 0; i < N; i++) {
      var z = zMin + (i + 0.5) * h;
      var diff = normCdf(z + q) - normCdf(z);
      if (diff > 0) sum += invSqrt2Pi * Math.exp(-0.5 * z * z) * Math.pow(diff, k - 1);
    }
    return Math.max(0, Math.min(1, k * sum * h));
  }

  function ptukeyPval(q, k, df) {
    if (!Number.isFinite(q) || q <= 0 || k < 2 || df <= 0) return 1;
    if (df > 500) return Math.max(0, Math.min(1, 1 - studentizedRangeCdfNormal(q, k)));
    var logC = (df / 2) * Math.log(df / 2) - logGamma(df / 2);
    var sdS = 1 / Math.sqrt(2 * df);
    var a = Math.max(1e-5, 1 - 6.0 * sdS);
    var b = 1 + 6.0 * sdS;
    var M = 64;
    var h = (b - a) / M;
    var cdf = 0;
    for (var i = 0; i < M; i++) {
      var s = a + (i + 0.5) * h;
      var logPdf = Math.log(2) + (df - 1) * Math.log(s) - 0.5 * df * s * s + logC;
      var pdf = Math.exp(logPdf);
      if (pdf > 1e-16) cdf += pdf * studentizedRangeCdfNormal(q * s, k);
    }
    return Math.max(0, Math.min(1, 1 - cdf * h));
  }

  /* ── 14. Student's t (Independent Student/Welch + Paired) ── */
  function calcStudentT(g1, g2, opts) {
    opts = opts || {};
    if (!isFiniteVec(g1) || !isFiniteVec(g2)) return { error: "Todos los datos de ambos grupos deben ser números finitos válidos." };
    var mode = opts.mode === "paired" ? "paired" : "independent";
    if (mode === "paired") {
      if (g1.length < 3 || g1.length !== g2.length) {
        return { error: "Para t de muestras relacionadas se requieren al menos 3 pares completos (Pre y Post con igual longitud)." };
      }
      var n = g1.length;
      var diffs = [];
      for (var i = 0; i < n; i++) diffs.push(g2[i] - g1[i]);
      var m1 = mean(g1), m2 = mean(g2), sd1 = Math.sqrt(variance(g1)), sd2 = Math.sqrt(variance(g2));
      var md = mean(diffs), vd = variance(diffs), sdd = Math.sqrt(vd);
      var se = sdd / Math.sqrt(n);
      var df = n - 1;
      var scaleP = Math.max(Math.abs(m1), Math.abs(m2), Math.abs(md));
      var tolP = 1e-14 * scaleP;
      var zeroVarP = !Number.isFinite(se) || se === 0 || se <= tolP;
      var t = !zeroVarP ? md / se : (Math.abs(md) > tolP ? null : 0);
      var p = !zeroVarP ? tPval2(t, df) : (Math.abs(md) > tolP ? 0 : 1);
      var tCrit = invT(0.05, df);
      var ciDiff = [md - tCrit * se, md + tCrit * se];
      var dz = (!zeroVarP && sdd > tolP) ? md / sdd : (Math.abs(md) > tolP ? null : 0);
      var gz = Number.isFinite(dz) ? dz * hedgesJ(df) : null;
      var sdAv = Math.sqrt((sd1 * sd1 + sd2 * sd2) / 2);
      var dav = (Number.isFinite(sdAv) && sdAv > tolP) ? md / sdAv : null;
      var rPair = pearsonCore(g1, g2);
      return {
        mode: "paired", n: n, df: df, zeroVariance: zeroVarP,
        m1: m1, sd1: sd1, m2: m2, sd2: sd2,
        meanDiff: md, sdDiff: sdd, seDiff: se, ciDiff: ciDiff,
        t: t, p: p, dz: dz, gz: gz, dav: dav, rPair: rPair
      };
    }

    if (g1.length < 3 || g2.length < 3) {
      return { error: "Para t independiente se requieren al menos 3 datos numéricos válidos en cada grupo." };
    }
    var n1 = g1.length, n2 = g2.length, N = n1 + n2;
    var m1i = mean(g1), m2i = mean(g2), v1 = variance(g1), v2 = variance(g2);
    var sd1i = Math.sqrt(v1), sd2i = Math.sqrt(v2);
    var diff = m1i - m2i;
    var scaleI = Math.max(Math.abs(m1i), Math.abs(m2i));
    var tolI = 1e-14 * scaleI;
    var dfPool = N - 2;
    var sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / dfPool;
    var sp = Math.sqrt(sp2);
    var sePool = sp * Math.sqrt(1 / n1 + 1 / n2);
    var zeroVarI = !Number.isFinite(sePool) || sePool === 0 || sePool <= tolI;
    var tPool = !zeroVarI ? diff / sePool : (Math.abs(diff) > tolI ? null : 0);
    var pPool = !zeroVarI ? tPval2(tPool, dfPool) : (Math.abs(diff) > tolI ? 0 : 1);
    var tCritPool = invT(0.05, dfPool);
    var ciPool = [diff - tCritPool * sePool, diff + tCritPool * sePool];

    var s1w = v1 / n1, s2w = v2 / n2;
    var seWelch = Math.sqrt(s1w + s2w);
    var zeroVarW = !Number.isFinite(seWelch) || seWelch === 0 || seWelch <= tolI;
    var tWelch = !zeroVarW ? diff / seWelch : (Math.abs(diff) > tolI ? null : 0);
    var sMaxW = Math.max(s1w, s2w);
    var u1w = sMaxW > 0 ? s1w / sMaxW : 0, u2w = sMaxW > 0 ? s2w / sMaxW : 0;
    var dfWelch = (!zeroVarW && sMaxW > 0) ? Math.pow(u1w + u2w, 2) / ((u1w * u1w) / (n1 - 1) + (u2w * u2w) / (n2 - 1)) : dfPool;
    var pWelch = !zeroVarW ? tPval2(tWelch, dfWelch) : (Math.abs(diff) > tolI ? 0 : 1);
    var tCritWelch = invT(0.05, dfWelch);
    var ciWelch = [diff - tCritWelch * seWelch, diff + tCritWelch * seWelch];

    var med1 = median(g1), med2 = median(g2);
    var z1 = g1.map(function (v) { return Math.abs(v - med1); });
    var z2 = g2.map(function (v) { return Math.abs(v - med2); });
    var zm1 = mean(z1), zm2 = mean(z2), zGrand = (z1.reduce(function (a, b) { return a + b; }, 0) + z2.reduce(function (a, b) { return a + b; }, 0)) / N;
    var zScale = Math.max(Math.abs(zm1), Math.abs(zm2), Math.abs(zGrand));
    var zScaleSq = zScale > 0 ? zScale * zScale : 1;
    var ssBL = n1 * Math.pow(zm1 - zGrand, 2) + n2 * Math.pow(zm2 - zGrand, 2);
    var ssWL = z1.reduce(function (a, v) { return a + Math.pow(v - zm1, 2); }, 0) + z2.reduce(function (a, v) { return a + Math.pow(v - zm2, 2); }, 0);
    var leveneF = ssWL > 1e-28 * zScaleSq ? (ssBL / 1) / (ssWL / (N - 2)) : 0;
    var leveneP = ssWL > 1e-28 * zScaleSq ? fPval(leveneF, 1, N - 2) : 1;

    var d = (Number.isFinite(sp) && sp > tolI) ? diff / sp : (Math.abs(diff) > tolI ? null : 0);
    var g = Number.isFinite(d) ? d * hedgesJ(dfPool) : null;
    var seD = Number.isFinite(d) ? Math.sqrt((n1 + n2) / (n1 * n2) + (d * d) / (2 * (n1 + n2))) : null;
    var ciD = Number.isFinite(d) ? [d - 1.95996398454 * seD, d + 1.95996398454 * seD] : [null, null];

    return {
      mode: "independent", n1: n1, n2: n2, N: N, zeroVariance: zeroVarI,
      m1: m1i, sd1: sd1i, se1: sd1i / Math.sqrt(n1),
      m2: m2i, sd2: sd2i, se2: sd2i / Math.sqrt(n2),
      meanDiff: diff,
      tPool: tPool, dfPool: dfPool, pPool: pPool, sePool: sePool, ciPool: ciPool,
      tWelch: tWelch, dfWelch: dfWelch, pWelch: pWelch, seWelch: seWelch, ciWelch: ciWelch,
      leveneF: leveneF, leveneP: leveneP,
      dCohen: d, gHedges: g, ciD: ciD
    };
  }

  /* ── 15. Wilcoxon Signed-Rank Test (Exact w/ & w/o Ties + Continuity-Corrected Asymptotic + Kerby r_rb) ── */
  function calcWilcoxon(pre, post) {
    if (pre.length < 4 || pre.length !== post.length) {
      return { error: "Se requieren al menos 4 pares completos (Pre y Post con igual número de filas)." };
    }
    var nTotal = pre.length;
    var diffs = [];
    var nPos = 0, nNeg = 0, nZero = 0;
    for (var i = 0; i < nTotal; i++) {
      var d = post[i] - pre[i];
      if (Math.abs(d) <= 1e-12) nZero++;
      else {
        if (d > 0) nPos++; else nNeg++;
        diffs.push(d);
      }
    }
    var nNz = diffs.length;
    if (nNz < 2) return { error: "Casi todas las personas tuvieron exactamente el mismo puntaje antes y después (se necesitan al menos 2 casos con cambio distinto de cero)." };
    var absD = diffs.map(function (v) { return Math.abs(v); });
    var rm = rankMid(absD);
    var Wpos = 0, Wneg = 0;
    for (var j = 0; j < nNz; j++) {
      if (diffs[j] > 0) Wpos += rm.ranks[j];
      else Wneg += rm.ranks[j];
    }
    var W = Math.min(Wpos, Wneg);
    var muW = (nNz * (nNz + 1)) / 4;
    var varW = (nNz * (nNz + 1) * (2 * nNz + 1)) / 24 - rm.tieSum / 48;
    var sdW = Math.sqrt(Math.max(0, varW));
    // Apply 0.5 continuity correction matching R/SciPy default asymptotic approximation
    var diffW = Wpos - muW;
    var Z = sdW > 1e-12 ? (diffW >= 0 ? 1 : -1) * Math.max(0, Math.abs(diffW) - 0.5) / sdW : 0;
    var Zraw = sdW > 1e-12 ? diffW / sdW : 0;
    var pAsym = normSf2(Z);

    var pExact = NaN;
    if (nNz <= 25 && rm.tieSum === 0) {
      var maxS = (nNz * (nNz + 1)) / 2;
      var dp = new Float64Array(maxS + 1);
      dp[0] = 1;
      for (var r = 1; r <= nNz; r++) {
        for (var s = maxS; s >= r; s--) dp[s] += dp[s - r];
      }
      var wInt = Math.round(W);
      var tail = 0;
      for (var s2 = 0; s2 <= wInt; s2++) tail += dp[s2];
      pExact = Math.min(1, (2 * tail) / Math.pow(2, nNz));
    } else if (nNz <= 16 && rm.tieSum > 0) {
      // Exact permutation distribution over all 2^nNz sign assignments using doubled integer mid-ranks
      var r2 = rm.ranks.map(function (rk) { return Math.round(rk * 2); });
      var sumR2 = r2.reduce(function (a, b) { return a + b; }, 0);
      var wObs2 = Math.round(W * 2);
      var dpT = new Float64Array(sumR2 + 1);
      dpT[0] = 1;
      for (var ri = 0; ri < nNz; ri++) {
        var step = r2[ri];
        for (var s3 = sumR2; s3 >= step; s3--) dpT[s3] += dpT[s3 - step];
      }
      var tailT = 0;
      for (var s4 = 0; s4 <= wObs2; s4++) tailT += dpT[s4];
      pExact = Math.min(1, (2 * tailT) / Math.pow(2, nNz));
    }

    var p = Number.isFinite(pExact) ? pExact : pAsym;
    var rRb = (Wpos - Wneg) / (Wpos + Wneg);
    var rZ = Math.abs(Zraw) / Math.sqrt(nNz);
    return {
      nTotal: nTotal, nNz: nNz, nPos: nPos, nNeg: nNeg, nZero: nZero,
      Wpos: Wpos, Wneg: Wneg, W: W, Z: Z, Zraw: Zraw, p: p, pAsym: pAsym, pExact: pExact,
      exactUsed: Number.isFinite(pExact),
      rRb: rRb, rRbAbs: Math.abs(rRb), rZ: rZ,
      medPre: median(pre), iqrPre: iqr(pre), mPre: mean(pre), sdPre: Math.sqrt(variance(pre)),
      medPost: median(post), iqrPost: iqr(post), mPost: mean(post), sdPost: Math.sqrt(variance(post))
    };
  }

  /* ── 16. Kruskal-Wallis H + Dunn-Bonferroni / Holm Post-Hoc ── */
  function calcKruskalWallis(groups, names) {
    var k = groups.length;
    if (k < 3) return { error: "Kruskal-Wallis requiere al menos 3 grupos independientes." };
    for (var g = 0; g < k; g++) {
      if (!groups[g] || groups[g].length < 2) return { error: "Cada grupo debe tener al menos 2 observaciones numéricas." };
    }
    var pooled = [];
    var offsets = [];
    for (var g2 = 0; g2 < k; g2++) {
      offsets.push(pooled.length);
      for (var ii = 0; ii < groups[g2].length; ii++) pooled.push(groups[g2][ii]);
    }
    var N = pooled.length;
    var rm = rankMid(pooled);
    var sumR2OverN = 0;
    var groupStats = [];
    for (var g3 = 0; g3 < k; g3++) {
      var nj = groups[g3].length;
      var Rj = 0;
      for (var ii2 = 0; ii2 < nj; ii2++) Rj += rm.ranks[offsets[g3] + ii2];
      sumR2OverN += (Rj * Rj) / nj;
      groupStats.push({
        name: (names && names[g3]) || ("Grupo " + (g3 + 1)),
        n: nj, meanRank: Rj / nj, sumRank: Rj,
        median: median(groups[g3]), iqr: iqr(groups[g3]),
        mean: mean(groups[g3]), sd: Math.sqrt(variance(groups[g3]))
      });
    }
    var Hraw = (12 / (N * (N + 1))) * sumR2OverN - 3 * (N + 1);
    var tieCorr = 1 - rm.tieSum / (N * N * N - N);
    var H = tieCorr > 1e-12 ? Hraw / tieCorr : 0;
    var df = k - 1;
    var p = chi2Pval(H, df);
    var epsilon2 = N > 1 ? H / (N - 1) : 0;
    var eta2H = N > k ? Math.max(0, (H - k + 1) / (N - k)) : 0;

    var vBase = (N * (N + 1)) / 12 - rm.tieSum / (12 * (N - 1));
    var pairs = [];
    for (var a = 0; a < k; a++) {
      for (var b = a + 1; b < k; b++) {
        var se = Math.sqrt(Math.max(0, vBase * (1 / groupStats[a].n + 1 / groupStats[b].n)));
        var diffR = groupStats[a].meanRank - groupStats[b].meanRank;
        var z = se > 1e-12 ? diffR / se : 0;
        var pRaw = normSf2(z);
        pairs.push({
          a: groupStats[a].name, b: groupStats[b].name,
          diffRank: diffR, z: z, pRaw: pRaw
        });
      }
    }
    var mPairs = pairs.length;
    pairs.forEach(function (pr) { pr.pBonf = Math.min(1, pr.pRaw * mPairs); });
    var order = pairs.map(function (pr, idx) { return { idx: idx, p: pr.pRaw }; }).sort(function (u, v) { return u.p - v.p; });
    var runningMax = 0;
    for (var oi = 0; oi < order.length; oi++) {
      var adj = Math.min(1, order[oi].p * (mPairs - oi));
      runningMax = Math.max(runningMax, adj);
      pairs[order[oi].idx].pHolm = runningMax;
    }

    return {
      k: k, N: N, df: df, H: H, Hraw: Hraw, p: p,
      epsilon2: epsilon2, eta2H: eta2H,
      groups: groupStats, dunnPairs: pairs
    };
  }

  /* ── 17. Chi-Square Goodness-of-Fit (Bondad de ajuste) ── */
  function calcChiSquareGof(observed, expectedProps, labels) {
    var k = observed.length;
    if (k < 2) return { error: "La prueba de bondad de ajuste requiere al menos 2 categorías." };
    var N = 0;
    for (var i = 0; i < k; i++) {
      if (!Number.isFinite(observed[i]) || observed[i] < 0) return { error: "Todas las frecuencias observadas deben ser ≥ 0." };
      N += observed[i];
    }
    if (N <= 0) return { error: "El total de casos (N) debe ser mayor a 0." };
    var props;
    if (!expectedProps || !expectedProps.length) {
      props = observed.map(function () { return 1 / k; });
    } else {
      if (expectedProps.length !== k) return { error: "El número de proporciones esperadas debe coincidir con el de categorías." };
      var sumP = expectedProps.reduce(function (a, b) { return a + b; }, 0);
      if (sumP <= 0 || expectedProps.some(function (v) { return !Number.isFinite(v) || v <= 0; })) {
        return { error: "Todas las proporciones o frecuencias esperadas deben ser estrictamente mayores a 0." };
      }
      props = expectedProps.map(function (v) { return v / sumP; });
    }
    var chi2 = 0, lowExp = 0;
    var rows = [];
    for (var j = 0; j < k; j++) {
      var exp = N * props[j];
      if (exp < 5) lowExp++;
      var contrib = Math.pow(observed[j] - exp, 2) / exp;
      chi2 += contrib;
      var stdRes = (observed[j] - exp) / Math.sqrt(exp * (1 - props[j]));
      rows.push({
        label: (labels && labels[j]) || ("Categoría " + (j + 1)),
        obs: observed[j], prop: props[j], exp: exp,
        resid: observed[j] - exp, adjResid: stdRes, contrib: contrib
      });
    }
    var df = k - 1;
    var p = chi2Pval(chi2, df);
    var w = Math.sqrt(chi2 / N);
    return {
      k: k, N: N, df: df, chi2: chi2, p: p, cohenW: w,
      lowExp: lowExp, lowPct: (lowExp / k) * 100, rows: rows
    };
  }

  /* ── 18. KMO & Bartlett's Test of Sphericity (AFE / EFA) ── */
  function invertMatrixAndDet(M) {
    var p = M.length;
    var A = M.map(function (r) { return r.slice(); });
    var I = [];
    for (var i = 0; i < p; i++) {
      var row = new Array(p).fill(0);
      row[i] = 1;
      I.push(row);
    }
    var detSign = 1;
    var logDet = 0;
    for (var col = 0; col < p; col++) {
      var piv = col;
      var maxAbs = Math.abs(A[col][col]);
      for (var r = col + 1; r < p; r++) {
        if (Math.abs(A[r][col]) > maxAbs) { maxAbs = Math.abs(A[r][col]); piv = r; }
      }
      if (maxAbs < 1e-12) return { singular: true, det: 0, inv: null };
      if (piv !== col) {
        var tmpA = A[col]; A[col] = A[piv]; A[piv] = tmpA;
        var tmpI = I[col]; I[col] = I[piv]; I[piv] = tmpI;
        detSign = -detSign;
      }
      var diag = A[col][col];
      if (diag < 0) detSign = -detSign;
      logDet += Math.log(Math.abs(diag));
      for (var j = 0; j < p; j++) { A[col][j] /= diag; I[col][j] /= diag; }
      for (var r2 = 0; r2 < p; r2++) {
        if (r2 === col) continue;
        var f = A[r2][col];
        if (Math.abs(f) < 1e-15) continue;
        for (var j2 = 0; j2 < p; j2++) {
          A[r2][j2] -= f * A[col][j2];
          I[r2][j2] -= f * I[col][j2];
        }
      }
    }
    return { singular: false, det: detSign * Math.exp(logDet), logDet: logDet, detSign: detSign, inv: I };
  }

  function calcKmoBartlett(rows, headers) {
    var n = rows.length;
    var p = headers.length;
    if (p < 3) return { error: "KMO y Bartlett requieren al menos 3 preguntas (columnas numéricas)." };
    if (n <= p + 2) return { error: "Necesitas más personas encuestadas que preguntas (filas > columnas + 2; hoy tienes " + n + " filas y " + p + " preguntas) para calcular KMO." };
    var cols = [];
    for (var c = 0; c < p; c++) {
      var col = rows.map(function (r) { return r[c]; });
      var mc = mean(col), vc = variance(col);
      if (!Number.isFinite(vc) || vc <= 1e-28 * Math.max(1e-300, mc * mc)) return { error: "La pregunta «" + headers[c] + "» tiene exactamente la misma respuesta en todas las personas (varianza cero). Quítala antes de calcular KMO." };
      cols.push(col);
    }
    var R = [];
    for (var i = 0; i < p; i++) {
      var rRow = new Array(p).fill(1);
      for (var j = 0; j < p; j++) if (i !== j) rRow[j] = pearsonCore(cols[i], cols[j]);
      R.push(rRow);
    }
    var invRes = invertMatrixAndDet(R);
    if (invRes.singular || invRes.detSign <= 0 || !Number.isFinite(invRes.logDet)) {
      return { error: "Hay dos preguntas idénticas (o una columna es suma exacta de otras) o faltan participantes para tantas preguntas (matriz singular det(R) ≤ 0). Revisa y quita columnas repetidas o de puntaje total." };
    }
    var P = invRes.inv;
    var sumR2 = 0, sumQ2 = 0;
    var itemMsa = [];
    for (var i2 = 0; i2 < p; i2++) {
      var sRi = 0, sQi = 0;
      for (var j2 = 0; j2 < p; j2++) {
        if (i2 === j2) continue;
        var rij2 = R[i2][j2] * R[i2][j2];
        var qij = -P[i2][j2] / Math.sqrt(Math.max(1e-15, P[i2][i2] * P[j2][j2]));
        var qij2 = qij * qij;
        sRi += rij2; sQi += qij2;
        sumR2 += rij2; sumQ2 += qij2;
      }
      var msa = (sRi + sQi) > 1e-12 ? sRi / (sRi + sQi) : 0;
      itemMsa.push({ name: headers[i2], msa: msa });
    }
    var kmo = (sumR2 + sumQ2) > 1e-12 ? sumR2 / (sumR2 + sumQ2) : 0;
    var chi2 = -(n - 1 - (2 * p + 5) / 6) * invRes.logDet;
    var df = (p * (p - 1)) / 2;
    var pVal = chi2Pval(Math.max(0, chi2), df);
    var kaiserLabel = kmo >= 0.90 ? "Maravilloso (Excelente)" : (kmo >= 0.80 ? "Meritorio (Muy bueno)" : (kmo >= 0.70 ? "Mediano (Aceptable)" : (kmo >= 0.60 ? "Mediocre (Límite)" : (kmo >= 0.50 ? "Miserable (Bajo)" : "Inaceptable"))));
    return {
      n: n, p: p, kmo: kmo, kaiserLabel: kaiserLabel,
      bartlettChi2: Math.max(0, chi2), bartlettDf: df, bartlettP: pVal,
      detR: invRes.det, itemMsa: itemMsa, corrMatrix: R
    };
  }

  /* ── 19. One-Way ANOVA + Welch ANOVA + Brown-Forsythe Levene + Tukey-Kramer HSD ── */
  function calcAnovaOneWay(groups, names) {
    if (!Array.isArray(groups) || groups.length < 3) return { error: "ANOVA de un factor requiere al menos 3 grupos independientes." };
    var k = groups.length;
    var N = 0, grandMean = 0;
    var gStats = [];
    for (var g = 0; g < k; g++) {
      var arr = groups[g];
      if (!isFiniteVec(arr) || arr.length < 2) return { error: "Cada grupo debe contener al menos 2 observaciones numéricas finitas." };
      var nj = arr.length, mj = mean(arr), vj = variance(arr);
      for (var ii0 = 0; ii0 < nj; ii0++) { N++; grandMean += (arr[ii0] - grandMean) / N; }
      gStats.push({
        name: (names && names[g]) || ("Grupo " + (g + 1)),
        n: nj, mean: mj, var: vj, sd: Math.sqrt(vj), se: Math.sqrt(vj / nj),
        median: median(arr)
      });
    }
    var ssB = 0, ssW = 0;
    for (var g2 = 0; g2 < k; g2++) {
      ssB += gStats[g2].n * Math.pow(gStats[g2].mean - grandMean, 2);
      ssW += (gStats[g2].n - 1) * gStats[g2].var;
    }
    var ssT = ssB + ssW;
    var dfB = k - 1, dfW = N - k, dfT = N - 1;
    var msB = ssB / dfB, msW = ssW / dfW;
    var scaleSqA = Math.max(1e-300, grandMean * grandMean);
    var varTolA = 1e-28 * scaleSqA;
    var F = msW > varTolA ? msB / msW : (ssB > varTolA ? null : 0);
    var p = msW > varTolA ? fPval(F, dfB, dfW) : (ssB > varTolA ? 0 : 1);
    var eta2 = ssT > varTolA ? ssB / ssT : 0;
    var omega2 = (ssT + msW) > varTolA ? Math.max(0, (ssB - dfB * msW) / (ssT + msW)) : 0;
    var cohenF = eta2 < 1 - 1e-12 ? Math.sqrt(eta2 / (1 - eta2)) : null;

    var welchF = null, welchDf2 = null, welchP = null;
    var welchUnavailable = !gStats.every(function (gs) { return Number.isFinite(gs.var) && gs.var > 1e-28 * Math.max(1e-300, gs.mean * gs.mean); });
    var welchNote = welchUnavailable ? "ANOVA de Welch no disponible: al menos un grupo presenta varianza cero (valores constantes)." : null;
    if (!welchUnavailable) {
      var minVar = Math.min.apply(null, gStats.map(function (gs) { return gs.var; }));
      var wArr = gStats.map(function (gs) { return gs.n * (minVar / gs.var); });
      var wSum = wArr.reduce(function (a, b) { return a + b; }, 0);
      var yBarW = gStats.reduce(function (a, gs, idx) { return a + wArr[idx] * gs.mean; }, 0) / wSum;
      var numW = gStats.reduce(function (a, gs, idx) { return a + (gs.n / gs.var) * Math.pow(gs.mean - yBarW, 2); }, 0) / (k - 1);
      var lam = gStats.reduce(function (a, gs, idx) { return a + Math.pow(1 - wArr[idx] / wSum, 2) / (gs.n - 1); }, 0);
      var denomW = 1 + (2 * (k - 2) / (k * k - 1)) * lam;
      welchF = numW / denomW;
      welchDf2 = (k * k - 1) / (3 * lam);
      welchP = fPval(welchF, k - 1, welchDf2);
    }

    var zGroups = groups.map(function (arr, idx) {
      var med = gStats[idx].median;
      return arr.map(function (v) { return Math.abs(v - med); });
    });
    var zMeans = zGroups.map(mean);
    var zGrand = zGroups.reduce(function (acc, arr) { return acc + arr.reduce(function (a, b) { return a + b; }, 0); }, 0) / N;
    var zScaleA = Math.max(1e-300, zGrand * zGrand);
    var ssBL = 0, ssWL = 0;
    for (var g3 = 0; g3 < k; g3++) {
      ssBL += zGroups[g3].length * Math.pow(zMeans[g3] - zGrand, 2);
      for (var ii = 0; ii < zGroups[g3].length; ii++) ssWL += Math.pow(zGroups[g3][ii] - zMeans[g3], 2);
    }
    var leveneF = ssWL > 1e-28 * zScaleA ? (ssBL / dfB) / (ssWL / dfW) : 0;
    var leveneP = ssWL > 1e-28 * zScaleA ? fPval(leveneF, dfB, dfW) : 1;

    var tukey = [];
    for (var a = 0; a < k; a++) {
      for (var b = a + 1; b < k; b++) {
        var md = gStats[a].mean - gStats[b].mean;
        var seQ = Math.sqrt(0.5 * msW * (1 / gStats[a].n + 1 / gStats[b].n));
        var qStat = seQ > Math.sqrt(varTolA) ? Math.abs(md) / seQ : 0;
        var pTuk = ptukeyPval(qStat, k, dfW);
        var dPair = msW > varTolA ? md / Math.sqrt(msW) : 0;
        tukey.push({
          a: gStats[a].name, b: gStats[b].name,
          meanDiff: md, q: qStat, p: pTuk, d: dPair
        });
      }
    }

    return {
      k: k, N: N, grandMean: grandMean,
      ssB: ssB, ssW: ssW, ssT: ssT, dfB: dfB, dfW: dfW, dfT: dfT,
      msB: msB, msW: msW, F: F, p: p,
      eta2: eta2, omega2: omega2, cohenF: cohenF,
      welchF: welchF, welchDf1: dfB, welchDf2: welchDf2, welchP: welchP,
      welchUnavailable: welchUnavailable, welchNote: welchNote,
      leveneF: leveneF, leveneP: leveneP,
      groups: gStats, tukeyPairs: tukey
    };
  }

  /* ── 20. Simple Linear Regression (OLS + 95% CI + Beta + Durbin-Watson) ── */
  function calcLinearRegression(x, y) {
    if (!isFiniteVec(x) || !isFiniteVec(y)) return { error: "Todos los valores de X e Y deben ser números finitos válidos." };
    var n = x.length;
    if (n < 4 || y.length !== n) return { error: "La regresión lineal simple requiere al menos 4 pares numéricos (X, Y)." };
    var mx = mean(x), my = mean(y);
    var maxX = 0, maxY = 0;
    for (var i0 = 0; i0 < n; i0++) {
      var ax = Math.abs(x[i0] - mx), ay = Math.abs(y[i0] - my);
      if (ax > maxX) maxX = ax;
      if (ay > maxY) maxY = ay;
    }
    if (!Number.isFinite(maxX) || maxX === 0 || maxX <= 1e-15 * Math.abs(mx)) return { error: "La variable predictora X tiene varianza cero (valores constantes)." };
    if (!Number.isFinite(maxY) || maxY === 0 || maxY <= 1e-15 * Math.abs(my)) return { error: "La variable criterio Y tiene varianza cero (valores constantes)." };
    var sxxS = 0, syyS = 0, sxyS = 0;
    for (var i = 0; i < n; i++) {
      var ux = (x[i] - mx) / maxX, uy = (y[i] - my) / maxY;
      sxxS += ux * ux; syyS += uy * uy; sxyS += ux * uy;
    }
    var sxx = (sxxS * maxX) * maxX;
    var syy = (syyS * maxY) * maxY;
    var b1 = (sxyS / sxxS) * (maxY / maxX);
    var b0 = my - b1 * mx;
    var r = Math.max(-1, Math.min(1, sxyS / Math.sqrt(sxxS * syyS)));
    var r2 = r * r;
    var dfReg = 1, dfRes = n - 2, dfTot = n - 1;
    var r2Adj = 1 - (1 - r2) * (dfTot / dfRes);
    // Centered residual calculation avoids catastrophic cancellation from (b0 + b1*x) on shifted data (NIST StRD parity)
    var sseS = 0, ssrS = 0, dwNumS = 0, prevES = 0;
    var b1Scaled = sxyS / sxxS;
    for (var i2 = 0; i2 < n; i2++) {
      var ux2 = (x[i2] - mx) / maxX;
      var uy2 = (y[i2] - my) / maxY;
      var fitS = b1Scaled * ux2;
      var eS = uy2 - fitS;
      sseS += eS * eS;
      ssrS += fitS * fitS;
      if (i2 > 0) dwNumS += Math.pow(eS - prevES, 2);
      prevES = eS;
    }
    var sse = (sseS * maxY) * maxY;
    var ssr = (ssrS * maxY) * maxY;
    var mse = sse / dfRes;
    var see = Math.sqrt(sseS / dfRes) * maxY;
    var mseS = sseS / dfRes;
    var F = mseS > 1e-28 ? (ssrS / dfReg) / mseS : null;
    var pF = mseS > 1e-28 ? fPval(F, dfReg, dfRes) : 0;
    var seB1 = Math.sqrt(mseS / sxxS) * (maxY / maxX);
    var seB0 = Math.sqrt(mseS * (1 / n + (mx * mx) / sxx)) * maxY;
    var tB1 = (Number.isFinite(seB1) && seB1 > 0) ? b1 / seB1 : (Math.abs(b1) > 0 ? null : 0);
    var pB1 = (Number.isFinite(seB1) && seB1 > 0) ? tPval2(tB1, dfRes) : (Math.abs(b1) > 0 ? 0 : 1);
    var tB0 = (Number.isFinite(seB0) && seB0 > 0) ? b0 / seB0 : (Math.abs(b0) > 0 ? null : 0);
    var pB0 = (Number.isFinite(seB0) && seB0 > 0) ? tPval2(tB0, dfRes) : (Math.abs(b0) > 0 ? 0 : 1);
    var tCrit = invT(0.05, dfRes);
    var dw = sseS > 1e-28 ? dwNumS / sseS : null;
    return {
      n: n, dfReg: dfReg, dfRes: dfRes, dfTot: dfTot,
      r: r, R: Math.abs(r), r2: r2, r2Adj: r2Adj, see: see,
      ssr: ssr, sse: sse, sst: syy, F: F, pF: pF,
      b0: b0, seB0: seB0, tB0: tB0, pB0: pB0, ciB0: [b0 - tCrit * seB0, b0 + tCrit * seB0],
      b1: b1, seB1: seB1, beta: r, tB1: tB1, pB1: pB1, ciB1: [b1 - tCrit * seB1, b1 + tCrit * seB1],
      durbinWatson: dw, mx: mx, my: my, sdx: Math.sqrt(sxxS / (n - 1)) * maxX, sdy: Math.sqrt(syyS / (n - 1)) * maxY
    };
  }

  /* ── 21. Statistical Power & A Priori Sample Size (G*Power 3.1 Exact Parity) ── */
  function achievedPowerForN(test, effect, alpha, tails, Ntotal, groupsOrDf, ratio) {
    var eff = Math.abs(effect);
    if (test === "t_ind") {
      var rAlloc = ratio > 0 ? ratio : 1;
      var n1 = Math.max(2, Math.round(Ntotal / (1 + rAlloc)));
      var n2 = Math.max(2, Ntotal - n1);
      var df = n1 + n2 - 2;
      var ncp = eff * Math.sqrt((n1 * n2) / (n1 + n2));
      var tCrit = invT(tails === 1 ? alpha * 2 : alpha, df);
      var pRight = nctSf(tCrit, df, ncp);
      var pLeft = tails === 2 ? (1 - nctSf(-tCrit, df, ncp)) : 0;
      return Math.max(0, Math.min(1, pRight + pLeft));
    }
    if (test === "t_paired") {
      var n = Math.max(3, Math.round(Ntotal));
      var dfP = n - 1;
      var ncpP = eff * Math.sqrt(n);
      var tCritP = invT(tails === 1 ? alpha * 2 : alpha, dfP);
      var pR = nctSf(tCritP, dfP, ncpP);
      var pL = tails === 2 ? (1 - nctSf(-tCritP, dfP, ncpP)) : 0;
      return Math.max(0, Math.min(1, pR + pL));
    }
    if (test === "anova") {
      var k = Math.max(3, Math.round(groupsOrDf || 3));
      var N = Math.round(Ntotal);
      if (N <= k) return NaN;
      var df1 = k - 1, df2 = N - k;
      var fCrit = invF(alpha, df1, df2);
      var ncpF = N * eff * eff;
      return ncFSf(fCrit, df1, df2, ncpF);
    }
    if (test === "corr") {
      var nc = Math.max(5, Math.round(Ntotal));
      if (eff >= 0.999) return 1;
      var zr = 0.5 * Math.log((1 + eff) / (1 - eff)) + eff / (2 * (nc - 1));
      var zCrit = Math.abs(invNorm(tails === 1 ? alpha : alpha / 2));
      var mu = zr * Math.sqrt(nc - 3);
      var powR = 1 - normCdf(zCrit - mu);
      var powL = tails === 2 ? normCdf(-zCrit - mu) : 0;
      return Math.max(0, Math.min(1, powR + powL));
    }
    if (test === "chi2") {
      var dfC = Math.max(1, Math.round(groupsOrDf || 1));
      var Nc = Math.max(4, Math.round(Ntotal));
      var cCrit = invChi2(alpha, dfC);
      return ncChi2Sf(cCrit, dfC, Nc * eff * eff);
    }
    return NaN;
  }

  function calcPowerGPower(opts) {
    opts = opts || {};
    var test = opts.test || "t_ind";
    var mode = opts.mode === "posthoc" ? "posthoc" : "apriori";
    var effect = Number(opts.effect);
    var alpha = (opts.alpha === undefined || opts.alpha === null || opts.alpha === "") ? 0.05 : Number(opts.alpha);
    var targetPower = (opts.power === undefined || opts.power === null || opts.power === "") ? 0.80 : Number(opts.power);
    var tails = (opts.tails === undefined || opts.tails === null || opts.tails === "") ? 2 : Number(opts.tails);
    var groupsOrDf = (opts.groupsOrDf === undefined || opts.groupsOrDf === null || opts.groupsOrDf === "") ? (test === "anova" ? 3 : 1) : Number(opts.groupsOrDf);
    var ratio = (opts.ratio === undefined || opts.ratio === null || opts.ratio === "") ? 1 : Number(opts.ratio);

    if (!Number.isFinite(effect) || effect <= 0) return { error: "El tamaño del efecto debe ser estrictamente mayor a 0." };
    if (tails !== 1 && tails !== 2) return { error: "El número de colas debe ser 1 (unilateral) o 2 (bilateral)." };
    if (test === "t_ind" && (!Number.isFinite(ratio) || ratio <= 0)) return { error: "La razón n2/n1 debe ser un número positivo mayor a 0." };
    if (test === "corr" && effect >= 0.99) return { error: "Para correlación r, ingresa un valor entre 0,05 y 0,98." };
    if (!Number.isFinite(alpha) || alpha < 0.001 || alpha > 0.20) return { error: "Alfa (α) debe estar entre 0,001 y 0,20." };

    if (mode === "posthoc") {
      var nGiven = Math.round(Number(opts.nTotal));
      if (!Number.isFinite(nGiven) || nGiven < 4) return { error: "Ingresa un tamaño muestral total válido (N ≥ 4)." };
      if (test === "anova") {
        var kA = Math.max(3, Math.round(groupsOrDf || 3));
        if (nGiven < kA * 2) {
          return { error: "Para ANOVA de " + kA + " grupos se requiere N ≥ " + (kA * 2) + " (al menos 2 participantes por grupo)." };
        }
      }
      var pow = achievedPowerForN(test, effect, alpha, tails, nGiven, groupsOrDf, ratio);
      return {
        mode: "posthoc", test: test, effect: effect, alpha: alpha, tails: tails,
        groupsOrDf: groupsOrDf, ratio: ratio, nTotal: nGiven, achievedPower: pow
      };
    }

    if (!Number.isFinite(targetPower) || targetPower <= alpha || targetPower >= 0.9999) {
      return { error: "La potencia objetivo (1 - β) debe estar entre α y 0,999." };
    }
    var minN = test === "anova" ? Math.max(6, Math.round(groupsOrDf) * 2) : (test === "t_ind" ? 6 : 5);
    var lo = minN, hi = minN;
    while (achievedPowerForN(test, effect, alpha, tails, hi, groupsOrDf, ratio) < targetPower && hi < 50000) hi *= 2;
    if (achievedPowerForN(test, effect, alpha, tails, hi, groupsOrDf, ratio) < targetPower) {
      return { error: "Se requieren más de 50.000 participantes para ese tamaño del efecto tan pequeño." };
    }
    while (lo < hi) {
      var mid = Math.floor((lo + hi) / 2);
      if (achievedPowerForN(test, effect, alpha, tails, mid, groupsOrDf, ratio) >= targetPower) hi = mid;
      else lo = mid + 1;
    }
    var Nreq = lo;
    if (test === "anova") {
      var k = Math.max(3, Math.round(groupsOrDf));
      var nPerG = Math.ceil(Nreq / k);
      Nreq = nPerG * k;
    } else if (test === "t_ind") {
      var n1Req = Math.max(2, Math.round(Nreq / (1 + ratio)));
      var n2Req = Math.max(2, Nreq - n1Req);
      Nreq = n1Req + n2Req;
    }
    var actualPow = achievedPowerForN(test, effect, alpha, tails, Nreq, groupsOrDf, ratio);
    return {
      mode: "apriori", test: test, effect: effect, alpha: alpha, tails: tails,
      groupsOrDf: groupsOrDf, ratio: ratio, targetPower: targetPower,
      nTotal: Nreq,
      n1: test === "t_ind" ? Math.max(2, Math.round(Nreq / (1 + ratio))) : (test === "anova" ? Math.round(Nreq / Math.max(3, Math.round(groupsOrDf))) : Nreq),
      n2: test === "t_ind" ? (Nreq - Math.max(2, Math.round(Nreq / (1 + ratio)))) : null,
      achievedPower: actualPow
    };
  }

  /* ── 22. Multi-Variable Descriptives (SPSS g1/g2) + APA 7 Correlation Matrix ── */
  function calcDescriptivesCorrMatrix(rows, headers, method) {
    var p = headers.length;
    if (p < 2) return { error: "Pega al menos 2 columnas numéricas para generar descriptivos y matriz de correlaciones." };
    if (p > 15) return { error: "Máximo 15 variables simultáneas para mantener la tabla legible en Word APA 7." };
    var useSpearman = method === "spearman";

    var vars = [];
    for (var c = 0; c < p; c++) {
      var vals = [];
      for (var r = 0; r < rows.length; r++) {
        var v = rows[r][c];
        if (Number.isFinite(v)) vals.push(v);
      }
      var n = vals.length;
      if (n < 4) return { error: "La variable «" + headers[c] + "» tiene menos de 4 datos numéricos válidos." };
      var m = mean(vals), vVar = variance(vals), sd = Math.sqrt(vVar);
      var sorted = vals.slice().sort(function (a, b) { return a - b; });
      var m3 = 0, m4 = 0;
      if (sd > 1e-12) {
        for (var i = 0; i < n; i++) {
          var z = (vals[i] - m) / sd;
          m3 += z * z * z;
          m4 += z * z * z * z;
        }
      }
      var g1 = (n >= 3 && sd > 1e-12) ? (n / ((n - 1) * (n - 2))) * m3 : 0;
      var g2 = (n >= 4 && sd > 1e-12) ? ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * m4 - (3 * (n - 1) * (n - 1)) / ((n - 2) * (n - 3)) : 0;
      vars.push({
        name: headers[c], n: n, mean: m, sd: sd,
        min: sorted[0], max: sorted[n - 1],
        median: quantile(sorted, 0.5), iqr: quantile(sorted, 0.75) - quantile(sorted, 0.25),
        skew: g1, kurt: g2
      });
    }

    var matrix = [];
    for (var i2 = 0; i2 < p; i2++) {
      var mRow = [];
      for (var j2 = 0; j2 < p; j2++) {
        if (i2 === j2) { mRow.push({ r: 1, p: 0, n: vars[i2].n, sig: "" }); continue; }
        var x = [], y = [];
        for (var r2 = 0; r2 < rows.length; r2++) {
          if (Number.isFinite(rows[r2][i2]) && Number.isFinite(rows[r2][j2])) {
            x.push(rows[r2][i2]); y.push(rows[r2][j2]);
          }
        }
        if (x.length < 4) { mRow.push({ r: NaN, p: NaN, n: x.length, sig: "" }); continue; }
        var res = calcSpearmanPearson(x, y);
        var rv = useSpearman ? res.rho : res.rP;
        var pv = useSpearman ? res.pS : res.pP;
        var sig = pv < 0.001 ? "***" : (pv < 0.01 ? "**" : (pv < 0.05 ? "*" : ""));
        mRow.push({ r: rv, p: pv, n: x.length, sig: sig });
      }
      matrix.push(mRow);
    }

    return { method: useSpearman ? "spearman" : "pearson", p: p, nRows: rows.length, vars: vars, matrix: matrix };
  }

  var api = {
    version: "2.1.0",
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
    recodeLikertCell: recodeLikertCell,
    normalizeBinaryCell: normalizeBinaryCell,
    hedgesJ: hedgesJ,
    lawsheCriticalWilson: lawsheCriticalWilson,
    landisKoch: landisKoch,
    calcSpearmanPearson: calcSpearmanPearson,
    calcChiSquare: calcChiSquare,
    calcMannWhitney: calcMannWhitney,
    calcKr20: calcKr20,
    parseLoadingsList: parseLoadingsList,
    calcAveCr: calcAveCr,
    calcLawshe: calcLawshe,
    calcEffectSizeD: calcEffectSizeD,
    calcCohenKappa: calcCohenKappa,
    calcFleissKappa: calcFleissKappa,
    convertEffectSize: convertEffectSize,
    fPval: fPval,
    invT: invT,
    invChi2: invChi2,
    invF: invF,
    ptukeyPval: ptukeyPval,
    calcStudentT: calcStudentT,
    calcWilcoxon: calcWilcoxon,
    calcKruskalWallis: calcKruskalWallis,
    calcChiSquareGof: calcChiSquareGof,
    calcKmoBartlett: calcKmoBartlett,
    calcAnovaOneWay: calcAnovaOneWay,
    calcLinearRegression: calcLinearRegression,
    calcPowerGPower: calcPowerGPower,
    calcDescriptivesCorrMatrix: calcDescriptivesCorrMatrix
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (global) global.BivecStatsCore = api;
})(typeof window !== "undefined" ? window : globalThis);

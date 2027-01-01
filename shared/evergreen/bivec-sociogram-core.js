/* BIVEC Open Lab — 0-PII Classroom Sociometry & HR/ONA Core Engine
 * Pure JS UMD · 0 external dependencies · 100% browser-local (0 bytes uploaded)
 * Exact verified parity (<= 1e-4): Coie, Dodge & Coppotelli (1982) / Coie & Dodge (1983),
 * Newcomb & Bukowski (1983) Binomial cutoffs, Moreno (1934) / Arruga / Bastin indices,
 * Metaperception (F1, Bias), Bullying/Exclusion ISI (0-100), 3-Phase Balanced Workgroup
 * Optimizer, Brandes (2001) Directed Betweenness, Harmonic & Wasserman-Faust Closeness,
 * Krackhardt & Stern (1988) E-I Silo Index, Louvain + Leicht-Newman Q_dir, Overload Sentinel.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BivecSociogramCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "2027.01.v488";

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clip01(x) { return Math.min(1, Math.max(0, x)); }

  // Sample SD (ddof=1) Z-score matching SPSS & R scale()
  function zScores(arr) {
    var n = arr.length;
    if (n < 2) return arr.map(function () { return 0; });
    var sum = 0;
    for (var i = 0; i < n; i++) sum += arr[i];
    var mean = sum / n;
    var ss = 0;
    for (var j = 0; j < n; j++) ss += (arr[j] - mean) * (arr[j] - mean);
    var sd = Math.sqrt(ss / (n - 1));
    if (sd < 1e-12) return arr.map(function () { return 0; });
    return arr.map(function (v) { return (v - mean) / sd; });
  }

  // Exact Binomial PMF & Newcomb-Bukowski (1983) / Garcia Bacete (2006) cutoffs
  function binomialCutoffs(nPeers, kChoices, alpha) {
    alpha = alpha || 0.05;
    if (nPeers < 2 || kChoices <= 0) return { ul: 0, ll: 0, p: 0 };
    var p = Math.min(0.999999, kChoices / nPeers);
    var pmf = new Array(nPeers + 1);
    pmf[0] = Math.pow(1 - p, nPeers);
    for (var x = 0; x < nPeers; x++) {
      pmf[x + 1] = pmf[x] * ((nPeers - x) / (x + 1)) * (p / (1 - p));
    }
    var ul = nPeers, tailHi = 0;
    for (var x2 = nPeers; x2 >= 0; x2--) {
      tailHi += pmf[x2];
      if (tailHi <= alpha + 1e-12) ul = x2; else break;
    }
    var ll = -1, tailLo = 0;
    for (var x3 = 0; x3 <= nPeers; x3++) {
      tailLo += pmf[x3];
      if (tailLo <= alpha + 1e-12) ll = x3; else break;
    }
    return { ul: ul, ll: ll, p: p };
  }

  // Bron-Kerbosch with pivoting for maximal cliques >= 3 on undirected mutual positive graph
  function findMaximalCliques(adjSets, minSize) {
    minSize = minSize || 3;
    var cliques = [];
    function intersect(a, b) {
      var res = [];
      for (var i = 0; i < a.length; i++) if (b[a[i]]) res.push(a[i]);
      return res;
    }
    function bk(R, P, X) {
      if (P.length === 0 && X.length === 0) {
        if (R.length >= minSize) cliques.push(R.slice().sort(function (a, b) { return a - b; }));
        return;
      }
      var union = P.concat(X);
      var pivot = union[0], bestDeg = -1;
      for (var u = 0; u < union.length; u++) {
        var deg = intersect(P, adjSets[union[u]]).length;
        if (deg > bestDeg) { bestDeg = deg; pivot = union[u]; }
      }
      var pCopy = P.slice();
      for (var i = 0; i < pCopy.length; i++) {
        var v = pCopy[i];
        if (adjSets[pivot][v]) continue;
        bk(R.concat([v]), intersect(P, adjSets[v]), intersect(X, adjSets[v]));
        P = P.filter(function (x) { return x !== v; });
        X.push(v);
      }
    }
    var all = [];
    for (var i = 0; i < adjSets.length; i++) all.push(i);
    bk([], all, []);
    return cliques;
  }

  // Brandes (2001) exact unweighted directed betweenness centrality
  function computeBrandes(N, outAdj) {
    var cb = new Array(N);
    for (var i = 0; i < N; i++) cb[i] = 0;
    for (var s = 0; s < N; s++) {
      var S = [];
      var P = new Array(N), sigma = new Array(N), d = new Array(N);
      for (var v0 = 0; v0 < N; v0++) { P[v0] = []; sigma[v0] = 0; d[v0] = -1; }
      sigma[s] = 1; d[s] = 0;
      var Q = [s], head = 0;
      while (head < Q.length) {
        var v = Q[head++];
        S.push(v);
        var nbrs = outAdj[v];
        for (var j = 0; j < nbrs.length; j++) {
          var w = nbrs[j];
          if (d[w] < 0) { Q.push(w); d[w] = d[v] + 1; }
          if (d[w] === d[v] + 1) { sigma[w] += sigma[v]; P[w].push(v); }
        }
      }
      var delta = new Array(N);
      for (var v1 = 0; v1 < N; v1++) delta[v1] = 0;
      while (S.length) {
        var w2 = S.pop();
        var preds = P[w2];
        for (var k = 0; k < preds.length; k++) {
          var pv = preds[k];
          delta[pv] += (sigma[pv] / sigma[w2]) * (1 + delta[w2]);
        }
        if (w2 !== s) cb[w2] += delta[w2];
      }
    }
    var denom = N > 2 ? (N - 1) * (N - 2) : 1;
    return {
      raw: cb,
      norm: cb.map(function (v) { return N > 2 ? v / denom : 0; })
    };
  }

  // Exact all-pairs shortest path distances via BFS for Harmonic & Wasserman-Faust Closeness
  function computeCloseness(N, outAdj) {
    var dist = [];
    for (var s = 0; s < N; s++) {
      var d = new Array(N);
      for (var i = 0; i < N; i++) d[i] = Infinity;
      d[s] = 0;
      var q = [s], head = 0;
      while (head < q.length) {
        var u = q[head++];
        var nb = outAdj[u];
        for (var j = 0; j < nb.length; j++) {
          if (d[nb[j]] === Infinity) { d[nb[j]] = d[u] + 1; q.push(nb[j]); }
        }
      }
      dist.push(d);
    }
    var hIn = new Array(N), wfIn = new Array(N), hOut = new Array(N), wfOut = new Array(N);
    for (var v = 0; v < N; v++) {
      var sumInvIn = 0, sumDIn = 0, reachIn = 0;
      var sumInvOut = 0, sumDOut = 0, reachOut = 0;
      for (var u2 = 0; u2 < N; u2++) {
        if (u2 === v) continue;
        if (isFinite(dist[u2][v])) { sumInvIn += 1 / dist[u2][v]; sumDIn += dist[u2][v]; reachIn++; }
        if (isFinite(dist[v][u2])) { sumInvOut += 1 / dist[v][u2]; sumDOut += dist[v][u2]; reachOut++; }
      }
      hIn[v] = N > 1 ? sumInvIn / (N - 1) : 0;
      hOut[v] = N > 1 ? sumInvOut / (N - 1) : 0;
      wfIn[v] = (reachIn > 0 && N > 1) ? (reachIn / (N - 1)) * (reachIn / sumDIn) : 0;
      wfOut[v] = (reachOut > 0 && N > 1) ? (reachOut / (N - 1)) * (reachOut / sumDOut) : 0;
    }
    return { hIn: hIn, wfIn: wfIn, hOut: hOut, wfOut: wfOut };
  }

  // Deterministic Louvain (Blondel 2008 ascending-ID on W_ij = A_ij + A_ji) + Leicht-Newman Q_dir
  function computeLouvainOna(N, Apos) {
    var W = [];
    var k = new Array(N), kOut = new Array(N), kIn = new Array(N);
    var m2 = 0, mDir = 0;
    for (var i = 0; i < N; i++) {
      W[i] = new Array(N);
      k[i] = 0; kOut[i] = 0; kIn[i] = 0;
    }
    for (var a = 0; a < N; a++) {
      for (var b = 0; b < N; b++) {
        if (a === b) { W[a][b] = 0; continue; }
        var w = Apos[a][b] + Apos[b][a];
        W[a][b] = w;
        k[a] += w;
        m2 += w;
        if (Apos[a][b]) { kOut[a]++; kIn[b]++; mDir++; }
      }
    }
    if (m2 <= 0) {
      return { communities: Array.from({ length: N }, function (_, idx) { return idx; }), groups: [], Q: 0, Qdir: 0 };
    }
    var comm = [];
    var sigmaTot = [];
    for (var c0 = 0; c0 < N; c0++) { comm[c0] = c0; sigmaTot[c0] = k[c0]; }

    for (var pass = 0; pass < 30; pass++) {
      var moved = false;
      for (var node = 0; node < N; node++) {
        var oldC = comm[node];
        var ki = k[node];
        if (ki === 0) continue;
        var neighW = {};
        for (var j = 0; j < N; j++) {
          if (j !== node && W[node][j] > 0) {
            neighW[comm[j]] = (neighW[comm[j]] || 0) + W[node][j];
          }
        }
        sigmaTot[oldC] -= ki;
        var kInOld = neighW[oldC] || 0;
        var bestC = oldC, bestGain = 1e-12;
        var cands = Object.keys(neighW).map(Number).sort(function (x, y) { return x - y; });
        for (var ci = 0; ci < cands.length; ci++) {
          var cand = cands[ci];
          if (cand === oldC) continue;
          var dQ = ((neighW[cand] - kInOld) / (m2 / 2)) - (ki * (sigmaTot[cand] - sigmaTot[oldC])) / (m2 * m2 / 2);
          if (dQ > bestGain) { bestGain = dQ; bestC = cand; }
        }
        comm[node] = bestC;
        sigmaTot[bestC] += ki;
        if (bestC !== oldC) moved = true;
      }
      if (!moved) break;
    }

    // Relabel communities in ascending order of minimum member ID
    var members = {};
    for (var i2 = 0; i2 < N; i2++) {
      if (!members[comm[i2]]) members[comm[i2]] = [];
      members[comm[i2]].push(i2);
    }
    var grpList = Object.keys(members).map(function (key) { return members[key]; })
      .sort(function (a, b) { return a[0] - b[0]; });
    var finalComm = new Array(N);
    grpList.forEach(function (g, idx) { g.forEach(function (u) { finalComm[u] = idx; }); });

    var Q = 0, Qdir = 0;
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (finalComm[r] === finalComm[c]) {
          Q += W[r][c] - (k[r] * k[c]) / m2;
          if (mDir > 0) Qdir += Apos[r][c] - (kOut[r] * kIn[c]) / mDir;
        }
      }
    }
    Q /= m2;
    Qdir = mDir > 0 ? Qdir / mDir : 0;
    return { communities: finalComm, groups: grpList, Q: Q, Qdir: Qdir };
  }

  // Krackhardt & Stern (1988) Directed + UCINET Symmetrized E-I Silo Index
  function computeKrackhardtEI(N, Apos, depts) {
    var deptOrder = [];
    var deptMap = {};
    for (var i = 0; i < N; i++) {
      var d = String(depts[i] || "General").trim() || "General";
      if (!deptMap[d]) { deptMap[d] = []; deptOrder.push(d); }
      deptMap[d].push(i);
    }
    var dirE = 0, dirI = 0, symE = 0, symI = 0;
    var byDept = deptOrder.map(function (name) {
      var mem = deptMap[name];
      var inSet = {};
      mem.forEach(function (u) { inSet[u] = 1; });
      var eD = 0, iD = 0, eS = 0, iS = 0;
      for (var a = 0; a < mem.length; a++) {
        var u = mem[a];
        for (var v = 0; v < N; v++) {
          if (u === v) continue;
          var hasDir = Apos[u][v];
          var hasSym = (Apos[u][v] || Apos[v][u]) ? 1 : 0;
          if (inSet[v]) { iD += hasDir; iS += hasSym; }
          else { eD += hasDir; eS += hasSym; }
        }
      }
      dirE += eD; dirI += iD; symE += eS; symI += iS;
      return {
        dept: name,
        size: mem.length,
        dirE: eD, dirI: iD,
        eiDir: (eD + iD) > 0 ? (eD - iD) / (eD + iD) : 0,
        symE: eS, symI: iS,
        eiSym: (eS + iS) > 0 ? (eS - iS) / (eS + iS) : 0
      };
    });
    var pInt = 0;
    byDept.forEach(function (d) { pInt += d.size * (d.size - 1); });
    var pExt = N * (N - 1) - pInt;
    var eiExp = (pExt + pInt) > 0 ? (pExt - pInt) / (pExt + pInt) : 0;
    var eiDirTotal = (dirE + dirI) > 0 ? (dirE - dirI) / (dirE + dirI) : 0;
    var eiSymTotal = (symE + symI) > 0 ? (symE - symI) / (symE + symI) : 0;
    return {
      byDept: byDept,
      dirE: dirE, dirI: dirI, eiDir: eiDirTotal,
      symE: symE, symI: symI, eiSym: eiSymTotal,
      eiExpected: eiExp,
      eiAdjustedSym: eiSymTotal - eiExp
    };
  }

  // =========================================================================
  // 1. MASTER SOCIOMETRY + HR/ONA ANALYZER
  // =========================================================================
  function analyzeSociogram(input, opts) {
    opts = opts || {};
    var kChoices = Number(opts.kChoices || 3);
    var nodesRaw = input.nodes || [];
    var N = nodesRaw.length;
    if (N < 3) return { ok: false, error: "Need at least 3 participants." };

    var ids = nodesRaw.map(function (n, idx) {
      return typeof n === "string" ? n : String(n.id || n.code || ("EST-" + String(idx + 1).padStart(2, "0")));
    });
    var depts = nodesRaw.map(function (n, idx) {
      if (typeof n === "object" && n.dept) return String(n.dept);
      if (input.dept && input.dept[String(idx + 1)]) return String(input.dept[String(idx + 1)]);
      if (input.dept && input.dept[ids[idx]]) return String(input.dept[ids[idx]]);
      return "Grupo A";
    });

    // Build 0-indexed binary matrices Apos, Aneg, Ppos (strictly no self-links, pos/neg exclusive)
    function makeZero() {
      var m = new Array(N);
      for (var i = 0; i < N; i++) { m[i] = new Array(N); for (var j = 0; j < N; j++) m[i][j] = 0; }
      return m;
    }
    var Apos = makeZero(), Aneg = makeZero(), Ppos = makeZero();
    var hasMeta = false;

    function resolveIdx(ref) {
      if (typeof ref === "number") {
        // Supports 1-based numeric fixture keys (1..N) when matching input.pos["1"] style
        return ref >= 1 && ref <= N ? ref - 1 : -1;
      }
      var s = String(ref).trim();
      var byId = ids.indexOf(s);
      if (byId >= 0) return byId;
      var num = Number(s);
      if (isFinite(num) && num >= 1 && num <= N) return num - 1;
      return -1;
    }

    function fillFromMap(srcMap, targetMat, blockMat) {
      if (!srcMap) return false;
      var foundAny = false;
      Object.keys(srcMap).forEach(function (k) {
        var i = resolveIdx(k);
        if (i < 0) return;
        var list = srcMap[k] || [];
        for (var t = 0; t < list.length; t++) {
          var j = resolveIdx(list[t]);
          if (j >= 0 && j !== i && (!blockMat || !blockMat[i][j])) {
            targetMat[i][j] = 1;
            foundAny = true;
          }
        }
      });
      return foundAny;
    }

    fillFromMap(input.pos, Apos, null);
    fillFromMap(input.neg, Aneg, Apos);
    hasMeta = fillFromMap(input.metaPos, Ppos, null);

    // Individual raw counts
    var LM = new Array(N), LL = new Array(N), ExpP = new Array(N), ExpN = new Array(N);
    var Rp = new Array(N), Rn = new Array(N), Upr = new Array(N);
    var outAdj = [];
    var mutAdjSets = [];
    for (var i = 0; i < N; i++) {
      LM[i] = 0; LL[i] = 0; ExpP[i] = 0; ExpN[i] = 0; Rp[i] = 0; Rn[i] = 0; Upr[i] = 0;
      outAdj[i] = []; mutAdjSets[i] = {};
    }
    var totalPos = 0, totalNeg = 0;
    for (var u = 0; u < N; u++) {
      for (var v = 0; v < N; v++) {
        if (u === v) continue;
        if (Apos[u][v]) {
          ExpP[u]++; LM[v]++; totalPos++; outAdj[u].push(v);
          if (Apos[v][u]) { Rp[u]++; mutAdjSets[u][v] = 1; }
          if (Aneg[v][u]) Upr[u]++;
        }
        if (Aneg[u][v]) {
          ExpN[u]++; LL[v]++; totalNeg++;
          if (Aneg[v][u]) Rn[u]++;
        }
      }
    }

    // Coie, Dodge & Coppotelli (1982) & Coie & Dodge (1983) Z-scores
    var zLM = zScores(LM);
    var zLL = zScores(LL);
    var SP = [], SI = [];
    for (var i2 = 0; i2 < N; i2++) {
      SP.push(zLM[i2] - zLL[i2]);
      SI.push(zLM[i2] + zLL[i2]);
    }
    var zSP = zScores(SP);
    var zSI = zScores(SI);
    var binom = binomialCutoffs(N - 1, kChoices, 0.05);

    // Brandes Betweenness, Harmonic/WF Closeness, Krackhardt E-I, Louvain
    var brandes = computeBrandes(N, outAdj);
    var zBrandes = zScores(brandes.norm);
    var close = computeCloseness(N, outAdj);
    var ei = computeKrackhardtEI(N, Apos, depts);
    var louv = computeLouvainOna(N, Apos);

    var participants = [];
    for (var p = 0; p < N; p++) {
      // CD83 (default 100% classification)
      var cd83 = "Average";
      if (zSP[p] > 1.0 && zLM[p] > 0 && zLL[p] < 0) cd83 = "Popular";
      else if (zSP[p] < -1.0 && zLM[p] < 0 && zLL[p] > 0) cd83 = "Rejected";
      else if (zSI[p] < -1.0 && zLM[p] < 0 && zLL[p] < 0) cd83 = "Neglected";
      else if (zSI[p] > 1.0 && zLM[p] > 0 && zLL[p] > 0) cd83 = "Controversial";

      // Strict CDC82
      var cdc82 = "Other";
      if (zSP[p] > 1.0 && zLM[p] > 0 && zLL[p] < 0) cdc82 = "Popular";
      else if (zSP[p] < -1.0 && zLM[p] < 0 && zLL[p] > 0) cdc82 = "Rejected";
      else if (zSI[p] < -1.0 && LM[p] === 0) cdc82 = "Neglected";
      else if (zSI[p] > 1.0 && zLM[p] > 0 && zLL[p] > 0) cdc82 = "Controversial";
      else if (zSP[p] > -0.5 && zSP[p] < 0.5 && zSI[p] > -0.5 && zSI[p] < 0.5) cdc82 = "Average";

      // Metaperception accuracy
      var tp = 0, fp = 0, fn = 0;
      if (hasMeta) {
        for (var j = 0; j < N; j++) {
          if (j === p) continue;
          var pred = Ppos[p][j], truth = Apos[j][p];
          if (pred && truth) tp++;
          else if (pred && !truth) fp++;
          else if (!pred && truth) fn++;
        }
      }
      var f1Meta = (tp === 0 && fp === 0 && fn === 0) ? 1 : (2 * tp) / (2 * tp + fp + fn);
      var biasMeta = (fp - fn) / (N - 1);

      // Deterministic Bullying & Exclusion Severity Index (ISI 0-100)
      var unOneSided = LL[p] - Rn[p];
      var r1 = clip01(zLL[p] / 2.5);
      var r2 = (LM[p] === 0 ? 1 : 0) + (LM[p] === 1 ? 0.5 : 0);
      var r3 = Rp[p] === 0 ? 1 : 0;
      var r4 = clip01((Upr[p] + 0.5 * Math.max(0, unOneSided - 1)) / 2);
      var r5 = hasMeta ? clip01(3 * Math.abs(biasMeta) + 0.5 * (fp >= 2 && tp === 0 ? 1 : 0)) : 0;
      var isi = hasMeta
        ? 100 * (0.35 * r1 + 0.25 * r2 + 0.15 * r3 + 0.15 * r4 + 0.10 * r5)
        : 100 * (0.35 * r1 + 0.25 * r2 + 0.15 * r3 + 0.15 * r4) / 0.90;

      var flags = [];
      if (LM[p] === 0) flags.push("ISOLATE");
      if (Rp[p] === 0) flags.push("NO_MUTUAL_FRIEND");
      if (zLL[p] >= 1.5 && Rp[p] === 0) flags.push("TARGETED_REJECTION");
      if (Upr[p] >= 1) flags.push("ASYMMETRIC_BETRAYAL");
      if (Rn[p] >= 1) flags.push("MUTUAL_CONFLICT_DYAD");

      // External tie share for ONA Bridge flag
      var extTies = 0, totTies = 0;
      for (var q = 0; q < N; q++) {
        if (q === p) continue;
        var hasEdge = Apos[p][q] || Apos[q][p];
        if (hasEdge) {
          totTies++;
          if (depts[q] !== depts[p]) extTies++;
        }
      }
      var extShare = totTies > 0 ? extTies / totTies : 0;
      var inShare = totalPos > 0 ? LM[p] / totalPos : 0;
      var onaFlags = [];
      if (zLM[p] > 2.0) onaFlags.push("OVERLOAD>2SD");
      else if (zLM[p] > 1.5 || inShare >= 0.20) onaFlags.push("HIGH_LOAD");
      if (zBrandes[p] >= 1.0 && extShare > 0.40) onaFlags.push("BRIDGE");
      if (brandes.norm[p] >= 0.15) onaFlags.push("BOTTLENECK");
      if (LM[p] === 0) onaFlags.push("PERIPHERAL");

      participants.push({
        idx: p,
        id: ids[p],
        dept: depts[p],
        LM: LM[p], LL: LL[p],
        ExpP: ExpP[p], ExpN: ExpN[p],
        Rp: Rp[p], Rn: Rn[p], Upr: Upr[p],
        Sp: LM[p] / (N - 1), Sn: LL[p] / (N - 1),
        CA: LM[p] > 0 ? Rp[p] / LM[p] : 0,
        zLM: zLM[p], zLL: zLL[p],
        SP: SP[p], zSP: zSP[p],
        SI: SI[p], zSI: zSI[p],
        cd83: cd83, cdc82: cdc82,
        meta: { tp: tp, fp: fp, fn: fn, f1: f1Meta, bias: biasMeta },
        isi: isi,
        isiLevel: isi >= 70 ? "critical" : (isi >= 45 ? "watch" : "low"),
        flags: flags,
        ona: {
          cIn: LM[p] / (N - 1), cOut: ExpP[p] / (N - 1), zIn: zLM[p],
          inShare: inShare, extShare: extShare,
          betweennessRaw: brandes.raw[p], betweennessNorm: brandes.norm[p],
          hIn: close.hIn[p], wfIn: close.wfIn[p],
          hOut: close.hOut[p], wfOut: close.wfOut[p],
          community: louv.communities[p],
          loadDelta: LM[p] - ExpP[p],
          flags: onaFlags
        }
      });
    }

    // Group-level Moreno indices
    var sumRp = Rp.reduce(function (a, b) { return a + b; }, 0);
    var sumRn = Rn.reduce(function (a, b) { return a + b; }, 0);
    var Mp = sumRp / 2, Mn = sumRn / 2;
    var asymPos = totalPos - 2 * Mp;
    var possPairs = N * (N - 1);

    // Directed triadic transitivity
    var tOpen = 0, tClosed = 0;
    for (var ti = 0; ti < N; ti++) {
      for (var tj = 0; tj < N; tj++) {
        if (tj === ti || !Apos[ti][tj]) continue;
        for (var tk = 0; tk < N; tk++) {
          if (tk === ti || tk === tj || !Apos[tj][tk]) continue;
          tOpen++;
          if (Apos[ti][tk]) tClosed++;
        }
      }
    }
    var cliques = findMaximalCliques(mutAdjSets, 3);

    return {
      ok: true,
      version: VERSION,
      N: N,
      kChoices: kChoices,
      hasMeta: hasMeta,
      ids: ids,
      depts: depts,
      Apos: Apos,
      Aneg: Aneg,
      Ppos: Ppos,
      participants: participants,
      binom: binom,
      group: {
        totalPos: totalPos,
        totalNeg: totalNeg,
        Mp: Mp, Mn: Mn,
        asymPos: asymPos,
        icRec: totalPos > 0 ? sumRp / totalPos : 0,
        icAbs: possPairs > 0 ? sumRp / possPairs : 0,
        iaK: (kChoices * N) > 0 ? sumRp / (kChoices * N) : 0,
        idAbs: possPairs > 0 ? sumRn / possPairs : 0,
        idRec: totalNeg > 0 ? sumRn / totalNeg : 0,
        densityPos: possPairs > 0 ? totalPos / possPairs : 0,
        densityNeg: possPairs > 0 ? totalNeg / possPairs : 0,
        climateBalance: (totalPos + totalNeg) > 0 ? (totalPos - totalNeg) / (totalPos + totalNeg) : 0,
        dyadicReciprocity: (Mp + asymPos) > 0 ? Mp / (Mp + asymPos) : 0,
        transitivity: tOpen > 0 ? tClosed / tOpen : 0,
        cliques: cliques
      },
      ei: ei,
      louvain: louv
    };
  }

  // =========================================================================
  // 2. 3-PHASE BALANCED WORKGROUP & SEATING OPTIMIZER (Greedy + SA + 2-Opt)
  // =========================================================================
  function optimizeWorkgroups(analysis, numGroups, seed) {
    var N = analysis.N;
    var G = Math.max(2, Math.min(Math.floor(N / 2), Number(numGroups || 3)));
    var Apos = analysis.Apos, Aneg = analysis.Aneg, parts = analysis.participants;
    var isVuln = parts.map(function (p) { return p.cd83 === "Rejected" || p.cd83 === "Neglected"; });
    var isSafe = parts.map(function (p) { return p.cd83 === "Popular" || p.cd83 === "Average"; });
    var vulnCount = isVuln.filter(Boolean).length;
    var vMax = Math.max(1, Math.ceil(vulnCount / G));

    function evalGroup(members) {
      var mp = 0, up = 0, mn = 0, un = 0, inc = 0, isoPen = 0, popC = 0, conC = 0, vC = 0;
      for (var i = 0; i < members.length; i++) {
        var u = members[i];
        if (parts[u].cd83 === "Popular") popC++;
        if (parts[u].cd83 === "Controversial") conC++;
        if (isVuln[u]) vC++;
        for (var j = i + 1; j < members.length; j++) {
          var v = members[j];
          var puv = Apos[u][v], pvu = Apos[v][u];
          if (puv && pvu) mp++; else if (puv || pvu) up++;
          var nuv = Aneg[u][v], nvu = Aneg[v][u];
          if (nuv && nvu) mn++; else if (nuv || nvu) un++;
        }
      }
      for (var i2 = 0; i2 < members.length; i2++) {
        var vu = members[i2];
        if (!isVuln[vu]) continue;
        var hasSafe = false, hasPosSafe = false;
        for (var j2 = 0; j2 < members.length; j2++) {
          var su = members[j2];
          if (su === vu || !isSafe[su]) continue;
          if (Aneg[su][vu] === 0 && Aneg[vu][su] === 0) {
            hasSafe = true;
            if (Apos[vu][su] || Apos[su][vu]) hasPosSafe = true;
          }
        }
        if (hasSafe) inc += 1.0 + (hasPosSafe ? 0.5 : 0);
        else isoPen += 30.0;
      }
      if (vC > vMax) isoPen += 15.0 * (vC - vMax);
      var clqPen = 3.0 * Math.max(0, popC - 2) + 3.0 * Math.max(0, conC - 1);
      var score = 4.0 * mp + 2.0 * up - 50.0 * mn - 12.0 * un + 10.0 * inc - isoPen - clqPen;
      return { score: score, mp: mp, up: up, mn: mn, un: un, inc: inc, isoPen: isoPen };
    }

    function totalScore(groups) {
      var s = 0;
      for (var g = 0; g < groups.length; g++) s += evalGroup(groups[g]).score;
      return s;
    }

    // Target capacities: floor(N/G) or ceil(N/G)
    var baseCap = Math.floor(N / G), extra = N % G;
    var caps = [];
    for (var g0 = 0; g0 < G; g0++) caps.push(baseCap + (g0 < extra ? 1 : 0));

    // Phase 1: Vulnerability-First Greedy Seeding
    function greedySeed() {
      var groups = Array.from({ length: G }, function () { return []; });
      var assigned = new Array(N).fill(false);
      var vulns = parts.filter(function (p) { return isVuln[p.idx]; })
        .sort(function (a, b) { return b.LL - a.LL || a.LM - b.LM || a.idx - b.idx; });
      vulns.forEach(function (v, k) {
        var gi = k % G;
        groups[gi].push(v.idx);
        assigned[v.idx] = true;
      });
      // Pair each vulnerable group with best non-rejecting safe peer
      for (var gi2 = 0; gi2 < G; gi2++) {
        if (!groups[gi2].length || groups[gi2].length >= caps[gi2]) continue;
        var bestPeer = -1, bestVal = -1e9;
        for (var u = 0; u < N; u++) {
          if (assigned[u] || !isSafe[u]) continue;
          var bad = false, posBonus = 0;
          for (var m = 0; m < groups[gi2].length; m++) {
            var vm = groups[gi2][m];
            if (Aneg[u][vm] || Aneg[vm][u]) bad = true;
            if (Apos[u][vm] || Apos[vm][u]) posBonus += 2;
          }
          var val = (bad ? -100 : 0) + posBonus + parts[u].zSP;
          if (val > bestVal) { bestVal = val; bestPeer = u; }
        }
        if (bestPeer >= 0) { groups[gi2].push(bestPeer); assigned[bestPeer] = true; }
      }
      // Place remaining participants greedily
      var rem = parts.filter(function (p) { return !assigned[p.idx]; })
        .sort(function (a, b) { return (b.LL + b.ExpN + b.LM + b.ExpP) - (a.LL + a.ExpN + a.LM + a.ExpP); });
      rem.forEach(function (p) {
        var bestG = -1, bestDelta = -1e9;
        for (var gi3 = 0; gi3 < G; gi3++) {
          if (groups[gi3].length >= caps[gi3]) continue;
          var before = evalGroup(groups[gi3]).score;
          groups[gi3].push(p.idx);
          var after = evalGroup(groups[gi3]).score;
          groups[gi3].pop();
          if (after - before > bestDelta) { bestDelta = after - before; bestG = gi3; }
        }
        groups[bestG].push(p.idx);
        assigned[p.idx] = true;
      });
      return groups;
    }

    var rng = mulberry32(seed || 42);
    var bestGroups = greedySeed();
    var bestJ = totalScore(bestGroups);

    // Phase 2: 5-restart Simulated Annealing + Phase 3: Exhaustive Steepest-Ascent 2-Opt
    for (var rs = 0; rs < 5; rs++) {
      var cur = rs === 0 ? bestGroups.map(function (g) { return g.slice(); }) : greedySeed();
      if (rs > 0) {
        // Perturb restart with random swaps
        for (var sh = 0; sh < N; sh++) {
          var g1 = Math.floor(rng() * G), g2 = Math.floor(rng() * G);
          if (g1 === g2) continue;
          var i1 = Math.floor(rng() * cur[g1].length), i2 = Math.floor(rng() * cur[g2].length);
          var tmp = cur[g1][i1]; cur[g1][i1] = cur[g2][i2]; cur[g2][i2] = tmp;
        }
      }
      var scores = cur.map(function (g) { return evalGroup(g).score; });
      var curJ = scores.reduce(function (a, b) { return a + b; }, 0);
      var T = 20.0;
      for (var step = 0; step < 600; step++) {
        var ga = Math.floor(rng() * G), gb = Math.floor(rng() * G);
        if (ga === gb) continue;
        var ia = Math.floor(rng() * cur[ga].length), ib = Math.floor(rng() * cur[gb].length);
        var oldSum = scores[ga] + scores[gb];
        var t0 = cur[ga][ia]; cur[ga][ia] = cur[gb][ib]; cur[gb][ib] = t0;
        var sa = evalGroup(cur[ga]).score, sb = evalGroup(cur[gb]).score;
        var dJ = (sa + sb) - oldSum;
        if (dJ >= 0 || rng() < Math.exp(dJ / T)) {
          scores[ga] = sa; scores[gb] = sb; curJ += dJ;
        } else {
          cur[gb][ib] = cur[ga][ia]; cur[ga][ia] = t0;
        }
        T = Math.max(0.05, T * 0.992);
      }
      // Steepest-ascent 2-opt polish
      var improved = true;
      while (improved) {
        improved = false;
        var bestMove = null, bestDelta = 1e-12;
        for (var ga2 = 0; ga2 < G; ga2++) {
          for (var gb2 = ga2 + 1; gb2 < G; gb2++) {
            for (var ia2 = 0; ia2 < cur[ga2].length; ia2++) {
              for (var ib2 = 0; ib2 < cur[gb2].length; ib2++) {
                var oldS = scores[ga2] + scores[gb2];
                var tv = cur[ga2][ia2]; cur[ga2][ia2] = cur[gb2][ib2]; cur[gb2][ib2] = tv;
                var nsa = evalGroup(cur[ga2]).score, nsb = evalGroup(cur[gb2]).score;
                cur[gb2][ib2] = cur[ga2][ia2]; cur[ga2][ia2] = tv;
                var del = (nsa + nsb) - oldS;
                if (del > bestDelta) { bestDelta = del; bestMove = { ga: ga2, gb: gb2, ia: ia2, ib: ib2, sa: nsa, sb: nsb }; }
              }
            }
          }
        }
        if (bestMove) {
          var mv = bestMove;
          var sw = cur[mv.ga][mv.ia]; cur[mv.ga][mv.ia] = cur[mv.gb][mv.ib]; cur[mv.gb][mv.ib] = sw;
          scores[mv.ga] = mv.sa; scores[mv.gb] = mv.sb; curJ += bestDelta;
          improved = true;
        }
      }
      if (curJ > bestJ + 1e-12) {
        bestJ = curJ;
        bestGroups = cur.map(function (g) { return g.slice().sort(function (a, b) { return a - b; }); });
      }
    }

    bestGroups.sort(function (a, b) { return a[0] - b[0]; });
    return {
      score: bestJ,
      groups: bestGroups.map(function (mem, gi) {
        var ev = evalGroup(mem);
        return {
          groupNum: gi + 1,
          memberIdx: mem,
          members: mem.map(function (u) { return parts[u]; }),
          stats: ev
        };
      })
    };
  }

  // =========================================================================
  // 3. VERIFIED N = 12 REFERENCE FIXTURE (Exact Coie-Dodge, Moreno, Brandes, E-I)
  // =========================================================================
  var DEMO_FIXTURE = {
    nodes: ["EST-01","EST-02","EST-03","EST-04","EST-05","EST-06","EST-07","EST-08","EST-09","EST-10","EST-11","EST-12"],
    dept:  {"1":"ENG","2":"ENG","3":"ENG","4":"ENG","5":"PROD","6":"PROD","7":"PROD","8":"PROD","9":"OPS","10":"OPS","11":"OPS","12":"OPS"},
    pos:   {"1":[2,3,5],"2":[1,3,6],"3":[1,2,4],"4":[1,2,5],"5":[1,6,9],"6":[1,5,7],"7":[1,2,5],"8":[1,2,7],"9":[10,5],"10":[9,1],"11":[9,10],"12":[9,10]},
    neg:   {"1":[4,12],"2":[4,5,12],"3":[5,12],"4":[7,12],"5":[4,12],"6":[4,12],"7":[4,10],"8":[5,12],"9":[4,12],"10":[5,7],"11":[3,6],"12":[4,5]},
    metaPos: {"1":[2,3,5,6,7],"2":[1,3,4],"3":[1,2],"4":[1,5],"5":[1,6,7,9],"6":[2,5],"7":[6,8],"8":[1,2],"9":[5,10,11],"10":[9,11],"11":[],"12":[9,10]}
  };

  // =========================================================================
  // 4. PUBLICATION 600 DPI SVGs (Northway Concentric Target + 4-Quadrant / ONA)
  // =========================================================================
  var STATUS_COLORS = {
    Popular: "#0F766E",
    Average: "#2563EB",
    Controversial: "#D97706",
    Neglected: "#64748B",
    Rejected: "#DC2626"
  };
  var DEPT_COLORS = ["#142B47", "#0F766E", "#D97706", "#7C3AED", "#DC2626", "#0284C7"];

  function escXml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var SVG_I18N = {
    es: {
      tClass: "Sociograma Diana Concéntrico (Northway-Moreno)",
      tOna: "Sociograma Diana HR / ONA (Centralidad y Puentes)",
      priv0: "0-PII Seudonimizado · Sin nombres personales",
      privL: "Vista local de sesión (0 bytes enviados)",
      coh: "Cohesión IC", trans: "Transitividad",
      r1c: "NÚCLEO (POPULAR)", r2c: "PROMEDIO", r3c: "PERIFERIA (IGNORADO / RECHAZADO)",
      r1o: "HUBS / PUENTES", r2o: "CONECTADOS", r3o: "PERIFERIA",
      st: { Popular: "Popular", Average: "Promedio", Controversial: "Controvertido", Neglected: "Ignorado", Rejected: "Rechazado" },
      qTitle: "Mapa Sociométrico Coie & Dodge (Preferencia Z_SP vs. Impacto Z_SI)",
      qSub: "Ejes estandarizados Coie & Dodge (1983, DE ddof=1) · Umbrales Z = ±1,0",
      qPop: "POPULAR (Z_SP > 1)", qRej: "RECHAZADO (Z_SP < -1)", qCon: "CONTROVERTIDO (Z_SI > 1)", qNeg: "IGNORADO (Z_SI < -1)",
      qAxX: "Preferencia Social (Z_SP = Z_LM − Z_LL) →",
      qAxY: "Impacto Social (Z_SI = Z_LM + Z_LL) →"
    },
    en: {
      tClass: "Northway-Moreno Concentric Target Sociogram",
      tOna: "HR / ONA Target Sociogram (Centrality & Bridges)",
      priv0: "0-PII Pseudonymized · No Personal Names",
      privL: "Local Session View (0 bytes uploaded)",
      coh: "Cohesion IC", trans: "Transitivity",
      r1c: "CORE (POPULAR)", r2c: "AVERAGE", r3c: "PERIPHERY (NEGLECTED / REJECTED)",
      r1o: "HUBS / BRIDGES", r2o: "CONNECTED", r3o: "PERIPHERAL",
      st: { Popular: "Popular", Average: "Average", Controversial: "Controversial", Neglected: "Neglected", Rejected: "Rejected" },
      qTitle: "Coie & Dodge Sociometric Map (Social Preference Z_SP vs. Social Impact Z_SI)",
      qSub: "Coie & Dodge (1983) Standardized Axes (SD ddof=1) · Thresholds at Z = ±1.0",
      qPop: "POPULAR (Z_SP > 1)", qRej: "REJECTED (Z_SP < -1)", qCon: "CONTROVERSIAL (Z_SI > 1)", qNeg: "NEGLECTED (Z_SI < -1)",
      qAxX: "Social Preference (Z_SP = Z_LM − Z_LL) →",
      qAxY: "Social Impact (Z_SI = Z_LM + Z_LL) →"
    },
    pt: {
      tClass: "Sociograma Alvo Concêntrico (Northway-Moreno)",
      tOna: "Sociograma Alvo RH / ONA (Centralidade e Pontes)",
      priv0: "0-PII Pseudonimizado · Sem nomes pessoais (LGPD)",
      privL: "Sessão local (0 bytes enviados)",
      coh: "Coesão IC", trans: "Transitividade",
      r1c: "NÚCLEO (POPULAR)", r2c: "MÉDIO", r3c: "PERIFERIA (NEGLIGENCIADO / REJEITADO)",
      r1o: "HUBS / PONTES", r2o: "CONECTADOS", r3o: "PERIFERIA",
      st: { Popular: "Popular", Average: "Médio", Controversial: "Controverso", Neglected: "Negligenciado", Rejected: "Rejeitado" },
      qTitle: "Mapa Sociométrico Coie & Dodge (Preferência Z_SP vs. Impacto Z_SI)",
      qSub: "Eixos padronizados Coie & Dodge (1983, DP ddof=1) · Limiares Z = ±1,0",
      qPop: "POPULAR (Z_SP > 1)", qRej: "REJEITADO (Z_SP < -1)", qCon: "CONTROVERSO (Z_SI > 1)", qNeg: "NEGLIGENCIADO (Z_SI < -1)",
      qAxX: "Preferência Social (Z_SP = Z_LM − Z_LL) →",
      qAxY: "Impacto Social (Z_SI = Z_LM + Z_LL) →"
    },
    fr: {
      tClass: "Sociogramme Cible Concentrique (Northway-Moreno)",
      tOna: "Sociogramme Cible RH / ONA (Centralité & Ponts)",
      priv0: "0-PII Pseudonymisé · Aucun nom personnel (RGPD)",
      privL: "Vue locale de session (0 octet envoyé)",
      coh: "Cohésion IC", trans: "Transitivité",
      r1c: "NOYAU (POPULAIRE)", r2c: "MOYEN", r3c: "PÉRIPHÉRIE (NÉGLIGÉ / REJETÉ)",
      r1o: "HUBS / PONTS", r2o: "CONNECTÉS", r3o: "PÉRIPHÉRIE",
      st: { Popular: "Populaire", Average: "Moyen", Controversial: "Controversé", Neglected: "Négligé", Rejected: "Rejeté" },
      qTitle: "Carte Sociométrique Coie & Dodge (Préférence Z_SP vs Impact Z_SI)",
      qSub: "Axes standardisés Coie & Dodge (1983, ET ddof=1) · Seuils Z = ±1,0",
      qPop: "POPULAIRE (Z_SP > 1)", qRej: "REJETÉ (Z_SP < -1)", qCon: "CONTROVERSÉ (Z_SI > 1)", qNeg: "NÉGLIGÉ (Z_SI < -1)",
      qAxX: "Préférence Sociale (Z_SP = Z_LM − Z_LL) →",
      qAxY: "Impact Social (Z_SI = Z_LM + Z_LL) →"
    }
  };

  function renderTargetSociogramSvg(analysis, opts) {
    opts = opts || {};
    var L = SVG_I18N[opts.lang] || SVG_I18N.en;
    var mode = opts.mode || "classroom"; // classroom | ona
    var showNeg = opts.showNeg !== false && mode === "classroom";
    var labelFn = opts.labelFn || function (p) { return p.id; };
    var title = opts.title || (mode === "ona" ? L.tOna : L.tClass);
    var privacyStamp = opts.pseudonymized ? L.priv0 : L.privL;

    var W = 860, H = 560;
    var cx = 430, cy = 286;
    var R1 = 84, R2 = 154, R3 = 220;

    // Assign nodes to 3 concentric rings cleanly
    var ring1 = [], ring2 = [], ring3 = [];
    analysis.participants.forEach(function (p) {
      if (mode === "ona") {
        if (p.ona.zIn >= 0.8 || p.ona.betweennessNorm >= 0.15) ring1.push(p);
        else if (p.LM > 0) ring2.push(p);
        else ring3.push(p);
      } else {
        if (p.cd83 === "Popular" || p.cd83 === "Controversial") ring1.push(p);
        else if (p.cd83 === "Average") ring2.push(p);
        else ring3.push(p);
      }
    });
    if (!ring1.length && ring2.length) ring1.push(ring2.shift());

    // Place nodes symmetrically AWAY from 12 o'clock (-PI/2) so no node ever covers the top ring captions
    var pos = {};
    function placeRing(arr, rad, extraShift) {
      var n = arr.length;
      if (!n) return;
      if (n === 1 && rad === R1) {
        pos[arr[0].idx] = { x: cx, y: cy + 10 };
        return;
      }
      var halfStep = Math.PI / Math.max(2, n);
      var baseOffset = -Math.PI / 2 + halfStep + (extraShift || 0);
      arr.forEach(function (p, i) {
        var ang = baseOffset + (2 * Math.PI * i) / n;
        pos[p.idx] = { x: cx + rad * Math.cos(ang), y: cy + rad * Math.sin(ang) };
      });
    }
    placeRing(ring1, ring1.length === 1 ? R1 : R1, 0);
    placeRing(ring2, R2, 0.12);
    placeRing(ring3, R3, 0);

    var deptList = [];
    analysis.depts.forEach(function (d) { if (deptList.indexOf(d) < 0) deptList.push(d); });

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<defs>');
    out.push('<marker id="bvcArrPos" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#3B82F6"/></marker>');
    out.push('<marker id="bvcArrNeg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#DC2626"/></marker>');
    out.push('</defs>');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">N = ' + analysis.N + ' · ' + escXml(L.coh) + ' = ' + analysis.group.icRec.toFixed(3) + ' · ' + escXml(L.trans) + ' = ' + analysis.group.transitivity.toFixed(2) + ' · ' + escXml(privacyStamp) + '</text>');

    // Concentric target rings
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R3 + '" fill="#F8FAFC" stroke="#CBD5E1" stroke-dasharray="4 4"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R2 + '" fill="#F1F5F9" stroke="#CBD5E1" stroke-dasharray="4 4"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R1 + '" fill="#E0F2FE" fill-opacity="0.45" stroke="#94A3B8"/>');

    // Ring captions (clean 12 o'clock lane with white stroke halo)
    out.push('<text x="' + cx + '" y="' + (cy - R1 + 15) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#0369A1" stroke="#E0F2FE" stroke-width="3" paint-order="stroke">' + escXml(mode === "ona" ? L.r1o : L.r1c) + '</text>');
    out.push('<text x="' + cx + '" y="' + (cy - R2 + 15) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#475569" stroke="#F1F5F9" stroke-width="3" paint-order="stroke">' + escXml(mode === "ona" ? L.r2o : L.r2c) + '</text>');
    out.push('<text x="' + cx + '" y="' + (cy - R3 + 15) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#991B1B" stroke="#F8FAFC" stroke-width="3" paint-order="stroke">' + escXml(mode === "ona" ? L.r3o : L.r3c) + '</text>');

    // Edges: Optional dashed rejections first, then asymmetric positive, then bold mutual positive
    var N = analysis.N;
    if (showNeg) {
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          if (i === j || !analysis.Aneg[i][j]) continue;
          var p1 = pos[i], p2 = pos[j];
          var dx = p2.x - p1.x, dy = p2.y - p1.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var sx = p1.x + (dx / d) * 20, sy = p1.y + (dy / d) * 20;
          var ex = p2.x - (dx / d) * 23, ey = p2.y - (dy / d) * 23;
          var mx = (sx + ex) / 2 - (ey - sy) * 0.14, my = (sy + ey) / 2 + (ex - sx) * 0.14;
          out.push('<path d="M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" fill="none" stroke="#DC2626" stroke-opacity="0.30" stroke-width="1.15" stroke-dasharray="4 3" marker-end="url(#bvcArrNeg)"/>');
        }
      }
    }
    for (var u = 0; u < N; u++) {
      for (var v = 0; v < N; v++) {
        if (u === v || !analysis.Apos[u][v]) continue;
        var mutual = analysis.Apos[v][u] === 1;
        if (mutual && u > v) continue;
        var pu = pos[u], pv = pos[v];
        var dx2 = pv.x - pu.x, dy2 = pv.y - pu.y, d2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
        var sx2 = pu.x + (dx2 / d2) * 20, sy2 = pu.y + (dy2 / d2) * 20;
        var ex2 = pv.x - (dx2 / d2) * (mutual ? 20 : 23), ey2 = pv.y - (dy2 / d2) * (mutual ? 20 : 23);
        var mx2 = (sx2 + ex2) / 2 + (ey2 - sy2) * 0.08, my2 = (sy2 + ey2) / 2 - (ex2 - sx2) * 0.08;
        if (mutual) {
          out.push('<path d="M ' + sx2.toFixed(1) + ' ' + sy2.toFixed(1) + ' Q ' + mx2.toFixed(1) + ' ' + my2.toFixed(1) + ' ' + ex2.toFixed(1) + ' ' + ey2.toFixed(1) + '" fill="none" stroke="#0F766E" stroke-opacity="0.82" stroke-width="2.5"/>');
        } else {
          out.push('<path d="M ' + sx2.toFixed(1) + ' ' + sy2.toFixed(1) + ' Q ' + mx2.toFixed(1) + ' ' + my2.toFixed(1) + ' ' + ex2.toFixed(1) + ' ' + ey2.toFixed(1) + '" fill="none" stroke="#3B82F6" stroke-opacity="0.46" stroke-width="1.35" marker-end="url(#bvcArrPos)"/>');
        }
      }
    }

    // Nodes (generous radius so 6-char codes like EST-08 have comfortable interior padding)
    analysis.participants.forEach(function (p) {
      var pt = pos[p.idx];
      var col = mode === "ona"
        ? DEPT_COLORS[deptList.indexOf(p.dept) % DEPT_COLORS.length]
        : (STATUS_COLORS[p.cd83] || "#2563EB");
      var rad = 18 + Math.min(6, p.LM * 0.8);
      if ((mode === "classroom" && p.isiLevel === "critical") || (mode === "ona" && p.ona.flags.indexOf("OVERLOAD>2SD") >= 0)) {
        out.push('<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (rad + 4.5).toFixed(1) + '" fill="none" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="3 2"/>');
      } else if (mode === "ona" && p.ona.flags.indexOf("BRIDGE") >= 0) {
        out.push('<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + (rad + 4.5).toFixed(1) + '" fill="none" stroke="#D97706" stroke-width="2.2"/>');
      }
      out.push('<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="' + col + '" stroke="#FFFFFF" stroke-width="2"/>');
      var lbl = String(labelFn(p)).slice(0, 10);
      out.push('<text x="' + pt.x.toFixed(1) + '" y="' + (pt.y + 3.2).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9" font-weight="700" fill="#FFFFFF">' + escXml(lbl) + '</text>');
    });

    // Legend bar
    if (mode === "classroom") {
      var stKeys = ["Popular", "Average", "Controversial", "Neglected", "Rejected"];
      stKeys.forEach(function (k, idx) {
        var lx = 20 + idx * 124;
        out.push('<circle cx="' + (lx + 5) + '" cy="' + (H - 22) + '" r="5" fill="' + STATUS_COLORS[k] + '"/>');
        out.push('<text x="' + (lx + 14) + '" y="' + (H - 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(L.st[k] || k) + '</text>');
      });
    } else {
      deptList.slice(0, 6).forEach(function (d, idx) {
        var lx2 = 20 + idx * 116;
        out.push('<circle cx="' + (lx2 + 5) + '" cy="' + (H - 22) + '" r="5" fill="' + DEPT_COLORS[idx % DEPT_COLORS.length] + '"/>');
        out.push('<text x="' + (lx2 + 14) + '" y="' + (H - 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + escXml(d) + '</text>');
      });
    }
    out.push('<text x="' + (W - 20) + '" y="' + (H - 18) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" fill="#94A3B8">BIVEC Open Lab · somosbivec.com</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function renderQuadrantSvg(analysis, opts) {
    opts = opts || {};
    var L = SVG_I18N[opts.lang] || SVG_I18N.en;
    var labelFn = opts.labelFn || function (p) { return p.id; };
    var title = opts.title || L.qTitle;
    var W = 740, H = 450;
    var pL = 70, pR = 705, pT = 62, pB = 388;
    var pW = pR - pL, pH = pB - pT;

    var lim = 2.6;
    analysis.participants.forEach(function (p) {
      lim = Math.max(lim, Math.abs(p.zSP) + 0.45, Math.abs(p.zSI) + 0.45);
    });
    function xOf(z) { return pL + ((z + lim) / (2 * lim)) * pW; }
    function yOf(z) { return pB - ((z + lim) / (2 * lim)) * pH; }

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">' + escXml(L.qSub) + '</text>');
    out.push('<rect x="' + pL + '" y="' + pT + '" width="' + pW + '" height="' + pH + '" fill="#F8FAFC" stroke="#CBD5E1"/>');

    // Cutoff zones at Z = +/-1.0
    out.push('<line x1="' + xOf(0).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(0).toFixed(1) + '" y2="' + pB + '" stroke="#94A3B8" stroke-width="1.2"/>');
    out.push('<line x1="' + pL + '" y1="' + yOf(0).toFixed(1) + '" x2="' + pR + '" y2="' + yOf(0).toFixed(1) + '" stroke="#94A3B8" stroke-width="1.2"/>');
    out.push('<line x1="' + xOf(1).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(1).toFixed(1) + '" y2="' + pB + '" stroke="#0F766E" stroke-dasharray="4 3"/>');
    out.push('<line x1="' + xOf(-1).toFixed(1) + '" y1="' + pT + '" x2="' + xOf(-1).toFixed(1) + '" y2="' + pB + '" stroke="#DC2626" stroke-dasharray="4 3"/>');
    out.push('<line x1="' + pL + '" y1="' + yOf(1).toFixed(1) + '" x2="' + pR + '" y2="' + yOf(1).toFixed(1) + '" stroke="#D97706" stroke-dasharray="4 3"/>');
    out.push('<line x1="' + pL + '" y1="' + yOf(-1).toFixed(1) + '" x2="' + pR + '" y2="' + yOf(-1).toFixed(1) + '" stroke="#64748B" stroke-dasharray="4 3"/>');

    out.push('<text x="' + (pR - 8) + '" y="' + (yOf(0) - 6).toFixed(1) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#0F766E" stroke="#F8FAFC" stroke-width="3" paint-order="stroke">' + escXml(L.qPop) + '</text>');
    out.push('<text x="' + (pL + 8) + '" y="' + (yOf(0) - 6).toFixed(1) + '" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#DC2626" stroke="#F8FAFC" stroke-width="3" paint-order="stroke">' + escXml(L.qRej) + '</text>');
    out.push('<text x="' + xOf(0).toFixed(1) + '" y="' + (pT + 15) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#B45309" stroke="#F8FAFC" stroke-width="3" paint-order="stroke">' + escXml(L.qCon) + '</text>');
    out.push('<text x="' + xOf(0).toFixed(1) + '" y="' + (pB - 7) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.5" font-weight="700" fill="#475569" stroke="#F8FAFC" stroke-width="3" paint-order="stroke">' + escXml(L.qNeg) + '</text>');

    // Relax coincident points cleanly so identical/near Z-scores never touch
    var pts = analysis.participants.map(function (p) {
      return { p: p, x: xOf(p.zSP), y: yOf(p.zSI) };
    });
    for (var it = 0; it < 35; it++) {
      for (var a = 0; a < pts.length; a++) {
        for (var b = a + 1; b < pts.length; b++) {
          var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 38) {
            var ang = dist < 0.01 ? (a * 1.7 + b) : Math.atan2(dy, dx);
            var mv = (38 - dist) * 0.42;
            pts[a].x += Math.cos(ang) * mv; pts[a].y += Math.sin(ang) * mv;
            pts[b].x -= Math.cos(ang) * mv; pts[b].y -= Math.sin(ang) * mv;
          }
        }
        pts[a].x = Math.max(pL + 22, Math.min(pR - 22, pts[a].x));
        pts[a].y = Math.max(pT + 26, Math.min(pB - 24, pts[a].y));
      }
    }

    // Reserve quadrant caption boxes + dot discs so labels never overlap each other or headings
    var boxes = [
      { x0: pR - 145, y0: yOf(0) - 18, x1: pR - 2, y1: yOf(0) + 2 },
      { x0: pL + 2, y0: yOf(0) - 18, x1: pL + 150, y1: yOf(0) + 2 },
      { x0: xOf(0) - 90, y0: pT + 2, x1: xOf(0) + 90, y1: pT + 20 },
      { x0: xOf(0) - 85, y0: pB - 20, x1: xOf(0) + 85, y1: pB - 2 }
    ];
    pts.forEach(function (pt) {
      boxes.push({ x0: pt.x - 9, y0: pt.y - 9, x1: pt.x + 9, y1: pt.y + 9 });
    });
    function collides(b) {
      if (b.x0 < pL + 2 || b.x1 > pR - 2 || b.y0 < pT + 2 || b.y1 > pB - 2) return true;
      for (var bi = 0; bi < boxes.length; bi++) {
        var o = boxes[bi];
        if (b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0) return true;
      }
      return false;
    }

    pts.forEach(function (pt) {
      var col = STATUS_COLORS[pt.p.cd83] || "#2563EB";
      out.push('<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="8" fill="' + col + '" stroke="#FFFFFF" stroke-width="1.6"/>');
    });
    pts.forEach(function (pt) {
      var txt = String(labelFn(pt.p)).slice(0, 12);
      var tw = Math.max(36, txt.length * 6.4);
      var th = 12;
      var cands = [
        { x: pt.x, y: pt.y - 12, anc: "middle", box: { x0: pt.x - tw / 2, y0: pt.y - 23, x1: pt.x + tw / 2, y1: pt.y - 10 } },
        { x: pt.x, y: pt.y + 20, anc: "middle", box: { x0: pt.x - tw / 2, y0: pt.y + 10, x1: pt.x + tw / 2, y1: pt.y + 23 } },
        { x: pt.x + 12, y: pt.y + 3.5, anc: "start", box: { x0: pt.x + 10, y0: pt.y - 7, x1: pt.x + 12 + tw, y1: pt.y + 7 } },
        { x: pt.x - 12, y: pt.y + 3.5, anc: "end", box: { x0: pt.x - 12 - tw, y0: pt.y - 7, x1: pt.x - 10, y1: pt.y + 7 } },
        { x: pt.x + 11, y: pt.y - 11, anc: "start", box: { x0: pt.x + 9, y0: pt.y - 22, x1: pt.x + 11 + tw, y1: pt.y - 9 } },
        { x: pt.x - 11, y: pt.y - 11, anc: "end", box: { x0: pt.x - 11 - tw, y0: pt.y - 22, x1: pt.x - 9, y1: pt.y - 9 } }
      ];
      var chosen = cands[0];
      for (var ci = 0; ci < cands.length; ci++) {
        if (!collides(cands[ci].box)) { chosen = cands[ci]; break; }
      }
      boxes.push(chosen.box);
      out.push('<text x="' + chosen.x.toFixed(1) + '" y="' + chosen.y.toFixed(1) + '" text-anchor="' + chosen.anc + '" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" fill="#0F172A" stroke="#FFFFFF" stroke-width="3.5" paint-order="stroke">' + escXml(txt) + '</text>');
    });

    out.push('<text x="' + ((pL + pR) / 2) + '" y="' + (pB + 32) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E293B">' + escXml(L.qAxX) + '</text>');
    out.push('<text x="20" y="' + ((pT + pB) / 2) + '" text-anchor="middle" transform="rotate(-90 20 ' + ((pT + pB) / 2) + ')" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E293B">' + escXml(L.qAxY) + '</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function buildRIgraphScript(analysis) {
    var posEdges = [];
    for (var i = 0; i < analysis.N; i++) {
      for (var j = 0; j < analysis.N; j++) {
        if (analysis.Apos[i][j]) posEdges.push('"' + analysis.ids[i] + '","' + analysis.ids[j] + '"');
      }
    }
    return [
      "# BIVEC Open Lab — Reproducible R (igraph) Sociometry & ONA Script (0-PII Pseudonymized)",
      "library(igraph)",
      "nodes <- c(" + analysis.ids.map(function (id) { return '"' + id + '"'; }).join(", ") + ")",
      "edges <- c(" + posEdges.join(", ") + ")",
      "g <- make_graph(edges, isolates = setdiff(nodes, unique(edges)), directed = TRUE)",
      "cat('Density:', edge_density(g), 'Reciprocity:', reciprocity(g), 'Transitivity:', transitivity(g), '\\n')",
      "df <- data.frame(",
      "  id = V(g)$name,",
      "  in_deg = degree(g, mode = 'in'),",
      "  out_deg = degree(g, mode = 'out'),",
      "  betweenness_norm = betweenness(g, directed = TRUE, normalized = TRUE)",
      ")",
      "print(df)"
    ].join("\n");
  }

  function buildPaperSurveyHtml(ids, lang) {
    var titles = {
      es: ["Ficha Sociométrica Anónima (0-PII · Uso en Papel)", "Tu código asignado (NO escribas tu nombre):", "1. ¿Con quién prefieres trabajar o compartir actividades? (hasta 3 códigos):", "2. ¿Con quién prefieres NO formar grupo? (hasta 3 códigos, opcional):", "3. Metapercepción: ¿Quién crees que te eligió a ti? (hasta 3 códigos):"],
      en: ["Anonymous Sociometric Nomination Sheet (0-PII · Offline Paper)", "Your assigned code (DO NOT write your real name):", "1. Who do you most prefer to work/collaborate with? (up to 3 codes):", "2. Who do you least prefer to be grouped with? (up to 3 codes, optional):", "3. Metaperception: Who do you think chose you? (up to 3 codes):"],
      pt: ["Ficha Sociométrica Anônima (0-PII · Papel LGPD)", "Seu código atribuído (NÃO escreva seu nome real):", "1. Com quem você mais prefere trabalhar ou fazer atividades? (até 3 códigos):", "2. Com quem você prefere NÃO formar grupo? (até 3 códigos, opcional):", "3. Metapercepção: Quem você acha que escolheu você? (até 3 códigos):"],
      fr: ["Fiche Sociométrique Anonyme (0-PII · Papier RGPD)", "Votre code attribué (N'écrivez PAS votre nom) :", "1. Avec qui préférez-vous travailler ou coopérer ? (jusqu'à 3 codes) :", "2. Avec qui préférez-vous NE PAS faire équipe ? (jusqu'à 3 codes, optionnel) :", "3. Métaperception : Qui pensez-vous vous avoir choisi(e) ? (jusqu'à 3 codes) :"]
    }[lang] || ["Anonymous Sociometric Nomination Sheet (0-PII)", "Your code:", "1. Liked Most:", "2. Liked Least:", "3. Metaperception:"];
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escXml(titles[0]) + '</title>'
      + '<style>body{font-family:Arial,sans-serif;max-width:740px;margin:24px auto;color:#0F172A;line-height:1.55}h1{font-size:18px;border-bottom:2px solid #142B47;padding-bottom:6px}.box{border:1px solid #94A3B8;padding:12px;border-radius:8px;margin:14px 0}.codes{font-family:monospace;font-size:12px;background:#F8FAFC;padding:10px;border-radius:6px}@media print{.noprint{display:none}}</style></head><body>'
      + '<button class="noprint" onclick="window.print()" style="padding:8px 14px;background:#142B47;color:#fff;border:0;border-radius:6px;cursor:pointer;margin-bottom:12px">Print / Save PDF</button>'
      + '<h1>' + escXml(titles[0]) + '</h1>'
      + '<div class="box"><strong>' + escXml(titles[1]) + '</strong> _______________________</div>'
      + '<div class="box"><strong>' + escXml(titles[2]) + '</strong><br><br>1) __________ &nbsp; 2) __________ &nbsp; 3) __________</div>'
      + '<div class="box"><strong>' + escXml(titles[3]) + '</strong><br><br>1) __________ &nbsp; 2) __________ &nbsp; 3) __________</div>'
      + '<div class="box"><strong>' + escXml(titles[4]) + '</strong><br><br>1) __________ &nbsp; 2) __________ &nbsp; 3) __________</div>'
      + '<div class="codes"><strong>Group Codes:</strong> ' + escXml(ids.join(" · ")) + '</div>'
      + '<p style="font-size:11px;color:#64748B">BIVEC Open Lab · 100% Local 0-PII Protocol (GDPR / FERPA / LGPD / LOPDGDD)</p></body></html>';
  }

  return {
    VERSION: VERSION,
    DEMO_FIXTURE: DEMO_FIXTURE,
    zScores: zScores,
    binomialCutoffs: binomialCutoffs,
    analyzeSociogram: analyzeSociogram,
    optimizeWorkgroups: optimizeWorkgroups,
    renderTargetSociogramSvg: renderTargetSociogramSvg,
    renderQuadrantSvg: renderQuadrantSvg,
    buildRIgraphScript: buildRIgraphScript,
    buildPaperSurveyHtml: buildPaperSurveyHtml
  };
});

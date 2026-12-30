/**
 * CarelessAudit Core Orchestrator (v1.0.0 — BIVEC Open Lab, MIT).
 * Features:
 *  - Strict Dual-Track Matrix Separation (rawMatrix vs polarity-aligned matrix)
 *  - Optional Cross-Cultural Stratified Within-Group Calibration (prevents ERS/ARS/MRS false positives)
 *  - 3 Convergent Multi-Hurdle Tiers (Lenient / Moderate / Strict) + Before-vs-After Sensitivity
 *  - Probable un-reversed item detector
 *  - Built-in deterministic N=300 multilingual demo dataset generator (ES/EN/PT)
 */

import { createMulberry32, SEEDS } from './prng.js?v=5';
import {
  computeLongString,
  computeIRV,
  computeLazR,
  computeRPR,
  computePsychSynAnt,
  computeMahalanobis,
  computeRTEM
} from './indices.js?v=5';
import { computeOpenTextForensics } from './text-forensics.js?v=5';
import { computeSensitivityReport, precomputeRawSensitivity, detectProbableUnreversedItems } from './sensitivity.js?v=5';

export const ENGINE_VERSION = '1.0.0';

/**
 * Builds polarity-aligned matrix by reverse-coding specified 0-based item indices: x' = min + max - x.
 */
export function buildAlignedMatrix(rawMatrix, n, p, reverseIndices = [], itemRanges = null) {
  const aligned = new Float64Array(rawMatrix);
  if (!reverseIndices || reverseIndices.length === 0) return aligned;

  const revSet = new Set(reverseIndices);
  for (const j of revSet) {
    if (j < 0 || j >= p) continue;
    let minV = itemRanges && itemRanges[j] ? itemRanges[j].min : Infinity;
    let maxV = itemRanges && itemRanges[j] ? itemRanges[j].max : -Infinity;
    if (!Number.isFinite(minV) || !Number.isFinite(maxV)) {
      for (let i = 0; i < n; i++) {
        const v = rawMatrix[i * p + j];
        if (Number.isFinite(v)) {
          if (v < minV) minV = v;
          if (v > maxV) maxV = v;
        }
      }
    }
    const sumBound = minV + maxV;
    if (!Number.isFinite(sumBound)) continue;
    for (let i = 0; i < n; i++) {
      const idx = i * p + j;
      if (Number.isFinite(aligned[idx])) aligned[idx] = sumBound - aligned[idx];
    }
  }
  return aligned;
}

/**
 * Helper: runs a single-stratum subset through raw & aligned psychometric indices.
 */
function runStratumIndices(rawSub, alignedSub, nSub, p, k, subscales, durationsSub, options) {
  const itemOrderRandomized = options.itemOrderRandomized === true;
  const longstring = itemOrderRandomized
    ? {
        maxRun: new Float64Array(nSub).fill(NaN),
        avgRun: new Float64Array(nSub).fill(NaN),
        obsCount: new Int32Array(nSub),
        pValues: new Float64Array(nSub).fill(NaN),
        flagged: new Uint8Array(nSub),
        statuses: new Array(nSub).fill('DISABLED_RANDOMIZED_ITEM_ORDER')
      }
    : computeLongString(rawSub, nSub, p, { k, pAlpha: options.lsAlpha ?? 0.001 });
  const irv = computeIRV(rawSub, nSub, p, { k, lowZCut: options.irvLowZ ?? -2.5 });
  const lazr = itemOrderRandomized
    ? {
        scores: new Float64Array(nSub).fill(NaN),
        flagged: new Uint8Array(nSub),
        statuses: new Array(nSub).fill('DISABLED_RANDOMIZED_ITEM_ORDER'),
        status: 'DISABLED_RANDOMIZED_ITEM_ORDER',
        cutoff: NaN
      }
    : computeLazR(rawSub, nSub, p, { k, minCurvature: options.kneedleMinCurvature ?? 0.50 });
  const rpr = computeRPR(alignedSub, nSub, p, subscales, {
    B: options.rprB ?? 25,
    seed: options.rprSeed ?? SEEDS.RPR,
    cutoff: options.rprCutoff
  });
  const mahad = computeMahalanobis(alignedSub, nSub, p, {
    pAlpha: options.mahadAlpha ?? 0.001,
    robustCsteps: options.robustMahad !== false ? 2 : 0
  });
  const psych = computePsychSynAnt(alignedSub, nSub, p, {
    critVal: options.synCritVal ?? 0.60,
    synCutoff: options.synCutoff ?? 0.00,
    antCutoff: options.antCutoff ?? -0.03,
    sharedCompleteCov: mahad.empiricalCov,
    sharedActiveCols: mahad.activeCols
  });
  const rt = durationsSub ? computeRTEM(durationsSub, p, options) : null;

  return { longstring, irv, lazr, rpr, psych, mahad, rt };
}

function inferModalScaleK(itemCols, rawMatrix, n, p) {
  if (itemCols && itemCols.length > 0) {
    const freq = new Map();
    for (const c of itemCols) {
      if (Number.isFinite(c.k) && c.k >= 2 && c.k <= 11) {
        freq.set(c.k, (freq.get(c.k) || 0) + 1);
      }
    }
    let bestK = 5, bestCnt = 0;
    for (const [kv, cnt] of freq.entries()) {
      if (cnt > bestCnt || (cnt === bestCnt && kv > bestK)) { bestK = kv; bestCnt = cnt; }
    }
    if (bestCnt > 0) return bestK;
  }
  const uniq = new Set();
  const lim = Math.min(n * p, 50000);
  for (let i = 0; i < lim; i++) {
    const v = rawMatrix[i];
    if (Number.isFinite(v)) uniq.add(Math.round(v));
  }
  return uniq.size >= 2 && uniq.size <= 11 ? uniq.size : 5;
}

/**
 * Runs complete CarelessAudit pipeline on a typed matrix dataset.
 */
export function runCarelessAudit(dataset, options = {}) {
  const { n, p, rawMatrix } = dataset;
  const reverseIndices = options.reverseIndices || [];
  const itemOrderRandomized = options.itemOrderRandomized === true;
  const groupRole = options.groupRole === 'experimental_arm' ? 'experimental_arm' : 'observational';

  // Guard: refuse silent all-NaN audit if fewer than 2 active numeric Likert items exist
  if (!Number.isFinite(p) || p < 2 || !Number.isFinite(n) || n < 1) {
    const emptyMask = new Uint8Array(Math.max(0, n || 0)).fill(1);
    const emptyF = () => new Float64Array(Math.max(0, n || 0)).fill(NaN);
    const emptyU = () => new Uint8Array(Math.max(0, n || 0));
    const emptySens = {
      nRaw: n || 0, nClean: n || 0, nExcluded: 0, excludedPct: 0,
      scales: [], correlations: { pairs: [], meanAbsDeltaR: NaN, maxAbsDeltaR: NaN, signFlipCount: 0, sigFlipCount: 0 },
      attrition: null, covariateBalance: null
    };
    return {
      engineVersion: ENGINE_VERSION,
      n: n || 0, p: p || 0, k: 0,
      stratified: false, unipolarProtected: false, itemOrderRandomized, groupRole,
      reverseIndices: [], scales: [], alignedMatrix: new Float64Array(0), subscaleMeans: [],
      warnings: ['NO_NUMERIC_ITEMS_TO_AUDIT'],
      strataSummaries: [], probableUnreversed: [],
      indices: {
        longstringMax: emptyF(), longstringAvg: emptyF(), longstringP: emptyF(), longstringFlag: emptyU(),
        irv: emptyF(), irvLastThird: emptyF(), irvMadZ: emptyF(), irvLowFlag: emptyU(), irvHighAdvisory: emptyU(), irvFatigueFlag: emptyU(),
        lazrScore: emptyF(), lazrFlag: emptyU(),
        rprRaw: emptyF(), rprSb: emptyF(), rprFlag: emptyU(), rprStatus: [],
        psychSyn: emptyF(), psychSynFlag: emptyU(), psychSynStatus: [],
        psychAnt: emptyF(), psychAntFlag: emptyU(), psychAntStatus: [],
        mahadD2: emptyF(), mahadP: emptyF(), mahadQ: emptyF(), mahadFlag: emptyU(), mahadStatus: [],
        rtPosterior: emptyF(), rtFlag: emptyU(), rtConservativeFlag: emptyU()
      },
      textForensics: null,
      triage: {
        flagCount: emptyU(), reasons: Array.from({ length: Math.max(0, n || 0) }, () => []),
        exactDupOf: new Int32Array(Math.max(0, n || 0)).fill(-1),
        keepLenient: emptyMask.slice(), keepModerate: emptyMask.slice(), keepStrict: emptyMask.slice()
      },
      sensitivity: { lenient: emptySens, moderate: emptySens, strict: emptySens }
    };
  }

  const k = options.k || inferModalScaleK(dataset.itemCols, rawMatrix, n, p);
  const itemRanges = dataset.itemCols ? dataset.itemCols.map(c => ({ min: c.min, max: c.max })) : null;
  const alignedMatrix = buildAlignedMatrix(rawMatrix, n, p, reverseIndices, itemRanges);

  // Detect global scale floor & unipolar asymptomatic prevalence (protects healthy all-0 PHQ-9/CBI-19/NOM-035/MDT-58 respondents!)
  let globalMin = Infinity;
  for (let idx = 0; idx < n * p; idx++) {
    const v = rawMatrix[idx];
    if (Number.isFinite(v) && v < globalMin) globalMin = v;
  }
  let floorFlatCount = 0;
  const rowAllAtFloor = new Uint8Array(n);
  const rowObsCount = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const base = i * p;
    let obs = 0;
    let allFloor = true;
    for (let j = 0; j < p; j++) {
      const v = rawMatrix[base + j];
      if (Number.isFinite(v)) {
        obs++;
        if (Math.abs(v - globalMin) > 1e-9) allFloor = false;
      }
    }
    rowObsCount[i] = obs;
    if (obs >= 6 && allFloor) {
      rowAllAtFloor[i] = 1;
      floorFlatCount++;
    }
  }
  const floorFlatRate = n > 0 ? floorFlatCount / n : 0;
  const unipolarProtected = options.unipolarScale === true ||
    (options.unipolarScale !== false && reverseIndices.length === 0 && (globalMin === 0 || floorFlatRate >= 0.05));

  // Build scales list: user-supplied subscales or single full-scale default
  const scales = (options.scales && options.scales.length > 0)
    ? options.scales
    : [{ name: options.defaultScaleName || 'Full_Scale', indices: Array.from({ length: p }, (_, j) => j) }];
  const subscaleArrays = scales.map(s => s.indices);

  // Detect probable un-reversed items across each scale
  const probableUnreversed = [];
  for (const sc of scales) {
    const ur = detectProbableUnreversedItems(alignedMatrix, n, p, sc.indices);
    for (const idx of ur.flaggedIndices) probableUnreversed.push({ scale: sc.name, itemIndex: idx });
  }

  // Decide whether to run Stratified Within-Group Calibration (cross-cultural ERS/ARS/MRS protection)
  // Per Montgomery, Nyhan, & Torres (2018, AJPS): NEVER run within-arm threshold calibration on randomized experimental arms!
  const allowStratify = options.stratifyByGroup && groupRole !== 'experimental_arm' && dataset.groups && dataset.groups.length === n;
  const groups = allowStratify ? dataset.groups : null;
  const strataMap = new Map();
  if (groups) {
    for (let i = 0; i < n; i++) {
      const g = String(groups[i] ?? 'Unknown');
      let arr = strataMap.get(g);
      if (!arr) { arr = []; strataMap.set(g, arr); }
      arr.push(i);
    }
  }
  // Stratify all groups with n >= 30; pool sub-30 minority strata together (fixes 1-blank-cell disabling stratification across 1,500 rows!)
  const largeStrata = new Map();
  const pooledSmall = [];
  if (groups) {
    for (const [g, arr] of strataMap.entries()) {
      if (arr.length >= 30) largeStrata.set(g, arr);
      else for (const idx of arr) pooledSmall.push(idx);
    }
    if (pooledSmall.length > 0) {
      if (pooledSmall.length >= 30) largeStrata.set('__OTHER_SMALL_STRATA__', pooledSmall);
      else if (largeStrata.size >= 2) largeStrata.set('__POOLED_SMALL__', pooledSmall);
    }
  }
  const validStrata = Boolean(groups && Array.from(largeStrata.values()).filter(a => a.length >= 30).length >= 2);

  // Allocate unified per-respondent output buffers
  const out = {
    longstringMax: new Float64Array(n).fill(NaN),
    longstringAvg: new Float64Array(n).fill(NaN),
    longstringP: new Float64Array(n).fill(NaN),
    longstringFlag: new Uint8Array(n),

    irv: new Float64Array(n).fill(NaN),
    irvLastThird: new Float64Array(n).fill(NaN),
    irvMadZ: new Float64Array(n).fill(NaN),
    irvLowFlag: new Uint8Array(n),
    irvHighAdvisory: new Uint8Array(n),
    irvFatigueFlag: new Uint8Array(n),

    lazrScore: new Float64Array(n).fill(NaN),
    lazrFlag: new Uint8Array(n),

    rprRaw: new Float64Array(n).fill(NaN),
    rprSb: new Float64Array(n).fill(NaN),
    rprFlag: new Uint8Array(n),
    rprStatus: new Array(n),

    psychSyn: new Float64Array(n).fill(NaN),
    psychSynFlag: new Uint8Array(n),
    psychSynStatus: new Array(n),

    psychAnt: new Float64Array(n).fill(NaN),
    psychAntFlag: new Uint8Array(n),
    psychAntStatus: new Array(n),

    mahadD2: new Float64Array(n).fill(NaN),
    mahadP: new Float64Array(n).fill(NaN),
    mahadQ: new Float64Array(n).fill(NaN),
    mahadFlag: new Uint8Array(n),
    mahadStatus: new Array(n),

    rtPosterior: new Float64Array(n).fill(NaN),
    rtFlag: new Uint8Array(n),
    rtConservativeFlag: new Uint8Array(n)
  };

  const strataSummaries = [];
  const synStrictEligible = new Uint8Array(n);
  const mahadRobustActive = new Uint8Array(n);
  let internalSharedFullCov = null;

  if (!validStrata) {
    const res = runStratumIndices(rawMatrix, alignedMatrix, n, p, k, subscaleArrays, dataset.durations, options);
    out.longstringMax.set(res.longstring.maxRun);
    out.longstringAvg.set(res.longstring.avgRun);
    out.longstringP.set(res.longstring.pValues);
    out.longstringFlag.set(res.longstring.flagged);

    out.irv.set(res.irv.irv);
    out.irvLastThird.set(res.irv.irvLastThird);
    out.irvMadZ.set(res.irv.madZ);
    out.irvLowFlag.set(res.irv.lowFlag);
    out.irvHighAdvisory.set(res.irv.highAdvisory);
    out.irvFatigueFlag.set(res.irv.fatigueFlag);

    out.lazrScore.set(res.lazr.scores);
    out.lazrFlag.set(res.lazr.flagged);

    out.rprRaw.set(res.rpr.rawMeanR);
    out.rprSb.set(res.rpr.sbR);
    out.rprFlag.set(res.rpr.flagged);
    out.rprStatus = res.rpr.statuses;

    out.psychSyn.set(res.psych.syn.scores);
    out.psychSynFlag.set(res.psych.syn.flagged);
    out.psychSynStatus = res.psych.syn.statuses;

    out.psychAnt.set(res.psych.ant.scores);
    out.psychAntFlag.set(res.psych.ant.flagged);
    out.psychAntStatus = res.psych.ant.statuses;

    out.mahadD2.set(res.mahad.d2);
    out.mahadP.set(res.mahad.pValues);
    out.mahadQ.set(res.mahad.qValues);
    out.mahadFlag.set(res.mahad.flagged);
    out.mahadStatus = res.mahad.statuses;

    if (res.psych.syn.status === 'OK' && (res.psych.syn.pairsFound || 0) >= 5) synStrictEligible.fill(1);
    if (res.mahad.usedRobustCsteps) mahadRobustActive.fill(1);

    if (res.rt) {
      out.rtPosterior.set(res.rt.posteriorSpeeder);
      out.rtFlag.set(res.rt.flagged);
      out.rtConservativeFlag.set(res.rt.flaggedConservative);
    }

    if (res.mahad.empiricalCov && res.mahad.activeCols && res.mahad.activeCols.length === p) {
      internalSharedFullCov = { cov: res.mahad.empiricalCov, means: res.mahad.means, n };
    }

    strataSummaries.push({
      stratum: 'ALL',
      n,
      lazrStatus: res.lazr.status,
      lazrCutoff: res.lazr.cutoff,
      rprStatus: res.rpr.status,
      psychSynStatus: res.psych.syn.status,
      psychSynPairs: res.psych.syn.pairsFound,
      psychAntStatus: res.psych.ant.status,
      psychAntPairs: res.psych.ant.pairsFound,
      mahadShrinkage: res.mahad.shrinkage,
      mahadUsedRobust: Boolean(res.mahad.usedRobustCsteps),
      mahadWarnings: res.mahad.warnings,
      rtStatus: res.rt ? res.rt.status : 'DISABLED_NO_DURATION',
      rtModel: res.rt ? res.rt.model : null
    });
  } else {
    // Stratified within-group calibration (ERS/ARS/MRS protection!)
    for (const [label, indices] of largeStrata.entries()) {
      const m = indices.length;
      const rawSub = new Float64Array(m * p);
      const alignedSub = new Float64Array(m * p);
      const durSub = dataset.durations ? new Float64Array(m) : null;
      for (let r = 0; r < m; r++) {
        const src = indices[r];
        rawSub.set(rawMatrix.subarray(src * p, src * p + p), r * p);
        alignedSub.set(alignedMatrix.subarray(src * p, src * p + p), r * p);
        if (durSub) durSub[r] = dataset.durations[src];
      }

      const res = runStratumIndices(rawSub, alignedSub, m, p, k, subscaleArrays, durSub, options);
      const isSynStrict = res.psych.syn.status === 'OK' && (res.psych.syn.pairsFound || 0) >= 5;
      const isMahadRob = Boolean(res.mahad.usedRobustCsteps);
      for (let r = 0; r < m; r++) {
        const dst = indices[r];
        out.longstringMax[dst] = res.longstring.maxRun[r];
        out.longstringAvg[dst] = res.longstring.avgRun[r];
        out.longstringP[dst] = res.longstring.pValues[r];
        out.longstringFlag[dst] = res.longstring.flagged[r];

        out.irv[dst] = res.irv.irv[r];
        out.irvLastThird[dst] = res.irv.irvLastThird[r];
        out.irvMadZ[dst] = res.irv.madZ[r];
        out.irvLowFlag[dst] = res.irv.lowFlag[r];
        out.irvHighAdvisory[dst] = res.irv.highAdvisory[r];
        out.irvFatigueFlag[dst] = res.irv.fatigueFlag[r];

        out.lazrScore[dst] = res.lazr.scores[r];
        out.lazrFlag[dst] = res.lazr.flagged[r];

        out.rprRaw[dst] = res.rpr.rawMeanR[r];
        out.rprSb[dst] = res.rpr.sbR[r];
        out.rprFlag[dst] = res.rpr.flagged[r];
        out.rprStatus[dst] = res.rpr.statuses[r];

        out.psychSyn[dst] = res.psych.syn.scores[r];
        out.psychSynFlag[dst] = res.psych.syn.flagged[r];
        out.psychSynStatus[dst] = res.psych.syn.statuses[r];

        out.psychAnt[dst] = res.psych.ant.scores[r];
        out.psychAntFlag[dst] = res.psych.ant.flagged[r];
        out.psychAntStatus[dst] = res.psych.ant.statuses[r];

        out.mahadD2[dst] = res.mahad.d2[r];
        out.mahadP[dst] = res.mahad.pValues[r];
        out.mahadQ[dst] = res.mahad.qValues[r];
        out.mahadFlag[dst] = res.mahad.flagged[r];
        out.mahadStatus[dst] = res.mahad.statuses[r];

        if (isSynStrict) synStrictEligible[dst] = 1;
        if (isMahadRob) mahadRobustActive[dst] = 1;

        if (res.rt) {
          out.rtPosterior[dst] = res.rt.posteriorSpeeder[r];
          out.rtFlag[dst] = res.rt.flagged[r];
          out.rtConservativeFlag[dst] = res.rt.flaggedConservative[r];
        }
      }

      strataSummaries.push({
        stratum: label,
        n: m,
        lazrStatus: res.lazr.status,
        lazrCutoff: res.lazr.cutoff,
        rprStatus: res.rpr.status,
        psychSynStatus: res.psych.syn.status,
        psychSynPairs: res.psych.syn.pairsFound,
        psychAntStatus: res.psych.ant.status,
        psychAntPairs: res.psych.ant.pairsFound,
        mahadShrinkage: res.mahad.shrinkage,
        mahadUsedRobust: isMahadRob,
        mahadWarnings: res.mahad.warnings,
        rtStatus: res.rt ? res.rt.status : 'DISABLED_NO_DURATION',
        rtModel: res.rt ? res.rt.model : null
      });
    }
  }

  // Open-text forensics (dataset-wide cross-row duplicate & literal LLM wrapper scan)
  const textForensics = dataset.openTexts
    ? computeOpenTextForensics(dataset.openTexts, options)
    : null;

  // Convergent Multi-Hurdle Triage across 3 transparent tiers (strictly monotone: keepLenient >= keepModerate >= keepStrict)
  const flagCount = new Uint8Array(n);
  const reasons = new Array(n);
  const exactDupOf = new Int32Array(n).fill(-1);
  const exactDupList = dataset.diagnostics && Array.isArray(dataset.diagnostics.exactDuplicateResponseRows)
    ? dataset.diagnostics.exactDuplicateResponseRows
    : [];
  for (const dup of exactDupList) {
    if (dup && dup.rowIndex >= 0 && dup.rowIndex < n) {
      exactDupOf[dup.rowIndex] = dup.duplicateOfOriginalRowNumber ?? (dup.duplicateOfRowIndex + 1);
    }
  }
  const excludeExactDuplicates = options.excludeExactDuplicates === true;
  const keepLenient = new Uint8Array(n).fill(1);
  const keepModerate = new Uint8Array(n).fill(1);
  const keepStrict = new Uint8Array(n).fill(1);

  for (let i = 0; i < n; i++) {
    const rList = [];
    // Protect asymptomatic/healthy all-floor responders on unipolar clinical/workplace scales (PHQ-9, CBI-19, NOM-035, MDT-58)!
    const isProtectedAsymptomatic = unipolarProtected && rowAllAtFloor[i] === 1;

    // Family 1: Flat / Invariant responding (LongString OR Low-IRV)
    const flatHit = !isProtectedAsymptomatic && (out.longstringFlag[i] || out.irvLowFlag[i]);
    if (!isProtectedAsymptomatic && out.longstringFlag[i]) rList.push('LongString');
    if (!isProtectedAsymptomatic && out.irvLowFlag[i]) rList.push('Low_IRV');

    // Family 2: Sequential Markov Pattern (Laz.R)
    const patternHit = !isProtectedAsymptomatic && out.lazrFlag[i];
    if (patternHit) rList.push('LazR_Pattern');

    // Family 3: Late-survey fatigue collapse
    const fatigueHit = !isProtectedAsymptomatic && out.irvFatigueFlag[i];
    if (fatigueHit) rList.push('Late_Fatigue');

    // Family 4: Internal inconsistency (RPR OR per-stratum strict PsychSyn [r>=0.60, >=5 pairs] OR PsychAnt)
    const synActive = synStrictEligible[i] === 1;
    const inconsHit = out.rprFlag[i] || (synActive && out.psychSynFlag[i]) || out.psychAntFlag[i];
    if (out.rprFlag[i]) rList.push('Low_RPR');
    if (synActive && out.psychSynFlag[i]) rList.push('Low_PsychSyn');
    if (out.psychAntFlag[i]) rList.push('PsychAnt_Fail');

    // Family 5: Multivariate outlier (Mahalanobis D² p < 0.001)
    const mahadHit = out.mahadFlag[i];
    if (mahadHit) rList.push('Mahalanobis_D2');

    // Family 6: Speeder (RT EM posterior)
    const rtHit = out.rtFlag[i];
    const rtStrong = out.rtConservativeFlag[i];
    if (rtHit) rList.push('Speeder_RT');

    // Family 7: Open-text exact/near clone or LLM wrapper
    const textHit = textForensics ? textForensics.anyFlag[i] : 0;
    const textHard = textForensics ? (textForensics.exactDupHigh[i] || textForensics.llmWrapperFlag[i]) : 0;
    if (textForensics) {
      if (textForensics.llmWrapperFlag[i]) rList.push('LLM_Wrapper');
      if (textForensics.exactDupFlag[i]) rList.push('Exact_DupText');
      else if (textForensics.nearDupFlag[i]) rList.push('Near_DupText');
    }

    const famCount = (flatHit ? 1 : 0) + (patternHit ? 1 : 0) + (fatigueHit ? 1 : 0) +
      (inconsHit ? 1 : 0) + (mahadHit ? 1 : 0) + (rtHit ? 1 : 0) + (textHit ? 1 : 0);

    flagCount[i] = famCount;
    reasons[i] = rList;

    const exactFlatCertain = (!isProtectedAsymptomatic && out.irv[i] < 1e-12 && rowObsCount[i] >= 10 && !validStrata);
    const extremeSingle = (
      exactFlatCertain ||
      (patternHit && out.lazrScore[i] >= 0.95) ||
      (textHard === 1) ||
      (!unipolarProtected && mahadRobustActive[i] === 1 && out.mahadFlag[i] === 1 && p >= 20) ||
      (!unipolarProtected && mahadRobustActive[i] === 1 && out.mahadFlag[i] === 1 && out.mahadP[i] < 1e-5 && p >= 12)
    );

    if (famCount >= 2 || exactFlatCertain || textHard === 1) {
      keepLenient[i] = 0;
    }
    if (famCount >= 2 || extremeSingle || (rtStrong && (out.longstringP[i] < 0.01 || out.mahadP[i] < 0.01 || out.rprSb[i] < 0.45))) {
      keepModerate[i] = 0;
    }
    if (famCount >= 1) {
      keepStrict[i] = 0;
    }
    if (excludeExactDuplicates && exactDupOf[i] > 0) {
      rList.push('Exact_Duplicate_Row');
      keepLenient[i] = 0;
      keepModerate[i] = 0;
      keepStrict[i] = 0;
    }
    if (!keepLenient[i]) keepModerate[i] = 0;
    if (!keepModerate[i]) keepStrict[i] = 0;
  }

  // Compute respondent-level aligned subscale means (ready for SPSS/Jamovi Clean_Data export!)
  const subscaleMeans = scales.map(sc => {
    const arr = new Float64Array(n).fill(NaN);
    const idxs = sc.indices || [];
    if (idxs.length === 0) return { name: sc.name, values: arr };
    for (let i = 0; i < n; i++) {
      let sum = 0, cnt = 0;
      const base = i * p;
      for (let m = 0; m < idxs.length; m++) {
        const v = alignedMatrix[base + idxs[m]];
        if (Number.isFinite(v)) { sum += v; cnt++; }
      }
      if (cnt > 0) arr[i] = sum / cnt;
    }
    return { name: sc.name, values: arr };
  });

  // Before-vs-After Sensitivity across all 3 tiers (precomputing RAW once & reusing empiricalCov when complete!)
  const sharedFullCov = (!validStrata && scales.length === 1 && scales[0].indices.length === p && internalSharedFullCov)
    ? internalSharedFullCov : null;
  const precomputedRaw = precomputeRawSensitivity(alignedMatrix, n, p, scales, sharedFullCov);
  const sensOpts = {
    precomputedRaw,
    runBootstrap: options.runBootstrap === true,
    bootstrapB: options.bootstrapB ?? 1000,
    bootstrapSeed: options.bootstrapSeed ?? SEEDS.BOOT,
    bootstrapOmega: options.bootstrapOmega !== false,
    fisherMcReps: options.fisherMcReps ?? 10000,
    preTreatmentCovariates: options.preTreatmentCovariates || null
  };
  const groupVec = dataset.groups && dataset.groups.length === n ? dataset.groups : null;

  const sensitivity = {
    lenient: computeSensitivityReport(alignedMatrix, n, p, scales, keepLenient, groupVec, { ...sensOpts, runBootstrap: false }),
    moderate: computeSensitivityReport(alignedMatrix, n, p, scales, keepModerate, groupVec, sensOpts),
    strict: computeSensitivityReport(alignedMatrix, n, p, scales, keepStrict, groupVec, { ...sensOpts, runBootstrap: false })
  };

  const auditWarnings = [];
  if (p < 12) auditWarnings.push('SHORT_SCALE_LOW_STATISTICAL_POWER');
  if (n < 30) auditWarnings.push('SMALL_SAMPLE_LOW_CALIBRATION_POWER');
  if (dataset.itemCols && dataset.itemCols.some(c => c && c.descendingPolarity)) {
    auditWarnings.push('DESCENDING_SCALE_POLARITY');
  }
  if (exactDupList.length > 0) {
    auditWarnings.push('EXACT_DUPLICATE_SUBMISSION_ROWS_DETECTED');
  }

  return {
    engineVersion: ENGINE_VERSION,
    n,
    p,
    k,
    stratified: validStrata,
    unipolarProtected,
    itemOrderRandomized,
    groupRole,
    reverseIndices: reverseIndices.slice(),
    scales: scales.map(s => ({ name: s.name, indices: s.indices.slice() })),
    alignedMatrix,
    subscaleMeans,
    warnings: auditWarnings,
    strataSummaries,
    probableUnreversed,
    indices: out,
    textForensics,
    triage: {
      flagCount,
      reasons,
      exactDupOf,
      keepLenient,
      keepModerate,
      keepStrict
    },
    sensitivity
  };
}

/**
 * Built-in deterministic N=300 Burnout & Job Satisfaction Demo Dataset (localized ES / EN / PT).
 * Engineered to demonstrate:
 *  - Straightliners causing a healthy alpha drop on Scale A (0.91 -> 0.88) while Scale B omega rises
 *  - Zig-zag / diagonal patterners caught by Laz.R & Mahalanobis
 *  - Speeders + duplicate open-text clones
 *  - Balanced Moderate tier vs differential attrition alert at Strict tier
 */
export function generateBuiltInDemo(locale = 'es') {
  const rng = createMulberry32(SEEDS.DEMO);
  const randNorm = () => {
    const u1 = Math.max(1e-12, rng());
    const u2 = rng();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  };

  const n = 300;
  const p = 18; // 9 Exhaustion + 9 Satisfaction (with 2 reverse-keyed: indices 12 and 16)
  const rawMatrix = new Float64Array(n * p);
  const durations = new Float64Array(n);
  const groups = new Array(n);
  const openTexts = new Array(n);
  const archetypes = new Array(n).fill('attentive');

  const gLabels = locale === 'en'
    ? ['LatAm', 'EU/US']
    : (locale === 'pt' ? ['América Latina', 'Europa/EUA'] : locale === 'fr' ? ['Amérique latine', 'Europe/États-Unis'] : ['Latinoamérica', 'Europa/EE. UU.']);

  const cloneText = locale === 'en'
    ? 'Very good survey thank you for sharing this interesting study.'
    : (locale === 'pt'
      ? 'Pesquisa muito boa obrigado por compartilhar este estudo interessante.'
      : locale === 'fr' ? 'Très bonne enquête merci de partager cette étude si intéressante.'
      : 'Muy buena encuesta gracias por compartir este estudio tan interesante.');

  const cleanSubjects = locale === 'en'
    ? ['Monday meetings', 'project handoffs', 'documentation updates', 'quarterly reviews', 'hybrid schedules', 'office acoustics', 'mentoring sessions', 'sprint planning', 'client feedback', 'tool onboarding', 'lunch breaks', 'training budgets']
    : (locale === 'pt'
      ? ['reuniões de segunda', 'entregas de projetos', 'atualizações de processos', 'revisões trimestrais', 'horários híbridos', 'acústica do escritório', 'sessões de mentoria', 'planejamento semanal', 'retorno de clientes', 'treinamento inicial', 'pausas de almoço', 'cursos técnicos']
      : locale === 'fr' ? ['les réunions du lundi', 'les remises de projet', 'les mises à jour des processus', 'les bilans trimestriels', 'les horaires hybrides', 'l’acoustique du bureau', 'les séances de mentorat', 'le planning de la semaine', 'les retours des clients', 'la formation initiale', 'les pauses déjeuner', 'les outils numériques']
      : ['reuniones de lunes', 'entregas de proyectos', 'actualizaciones de procesos', 'revisiones trimestrales', 'horarios híbridos', 'acústica de oficina', 'sesiones de mentoría', 'planificación semanal', 'comentarios de clientes', 'capacitación inicial', 'pausas activas', 'herramientas digitales']);
  const cleanVerbs = locale === 'en'
    ? ['felt noticeably smoother after we adjusted ownership', 'could benefit from clearer written priorities next month', 'helped our team stay calm under tight release dates', 'still create occasional bottlenecks when tickets spike', 'improved morale across both junior and senior staff', 'deserve more dedicated focus time without interruptions']
    : (locale === 'pt'
      ? ['fluíram melhor depois que ajustamos responsabilidades', 'poderiam ter prioridades escritas mais claras no próximo mês', 'ajudaram a equipe a manter calma em prazos apertados', 'ainda geram gargalos pontuais quando o volume aumenta', 'elevaram o ânimo entre profissionais juniores e seniores', 'merecem blocos de foco sem interrupções constantes']
      : locale === 'fr' ? ['se passent mieux depuis que les rôles sont clairs', 'auraient besoin de priorités écrites plus claires', 'ont aidé l’équipe à rester calme avant les échéances', 'créent encore des blocages les semaines chargées', 'ont remonté le moral des nouveaux et des anciens', 'méritent du temps de concentration sans interruption']
      : ['fluyeron mejor tras aclarar responsabilidades internas', 'necesitan prioridades escritas más claras para el próximo mes', 'ayudaron al equipo a mantener calma en fechas límite', 'todavía generan cuellos de botella en semanas pico', 'mejoraron el ánimo entre personal nuevo y experimentado', 'merecen bloques de concentración sin interrupciones']);

  const reverseIdx = new Set([12, 16]);
  const toLikert = (z) => Math.max(1, Math.min(5, Math.round(3.0 + z * 1.15)));

  for (let i = 0; i < n; i++) {
    const isGroupB = i >= 150;
    groups[i] = isGroupB ? gLabels[1] : gLabels[0];
    const fExh = randNorm();
    const fSat = -0.62 * fExh + Math.sqrt(1 - 0.62 * 0.62) * randNorm();

    const base = i * p;
    for (let j = 0; j < 9; j++) {
      rawMatrix[base + j] = toLikert(0.75 * fExh + 0.66 * randNorm());
    }
    for (let j = 9; j < 18; j++) {
      const val = toLikert(0.75 * fSat + 0.66 * randNorm());
      rawMatrix[base + j] = reverseIdx.has(j) ? (6 - val) : val;
    }

    // Honest duration ~ LogNormal(ln(138), 0.35)
    durations[i] = Math.round(Math.exp(Math.log(138) + 0.35 * randNorm()));
    // ~15% of honest respondents leave a unique short comment (matching real survey rates)
    if (i % 7 === 0) {
      const sIdx = Math.floor(i / 7) % cleanSubjects.length;
      const vIdx = Math.floor(i / 21) % cleanVerbs.length;
      openTexts[i] = `${cleanSubjects[sIdx]} ${cleanVerbs[vIdx]} (${i + 1}).`;
    } else {
      openTexts[i] = '';
    }
  }

  // Plant 14 straightliners (balanced 7/7)
  for (let idx = 0; idx < 14; idx++) {
    const i = idx < 7 ? (10 + idx) : (160 + idx - 7);
    const val = (idx % 2 === 0) ? 5 : 1;
    rawMatrix.fill(val, i * p, i * p + p);
    durations[i] = 24 + (idx % 7);
    archetypes[i] = 'straightliner';
  }

  // Plant 12 zig-zag / diagonal patterners (balanced 6/6)
  for (let idx = 0; idx < 12; idx++) {
    const i = idx < 6 ? (30 + idx) : (180 + idx - 6);
    const base = i * p;
    for (let j = 0; j < p; j++) {
      rawMatrix[base + j] = idx % 2 === 0
        ? (j % 2 === 0 ? 1 : 5)
        : ((j % 5) + 1);
    }
    durations[i] = 28 + (idx % 6);
    archetypes[i] = 'zigzag_pattern';
  }

  // Plant 8 duplicate open-text + random bots (4/4)
  for (let idx = 0; idx < 8; idx++) {
    const i = idx < 4 ? (50 + idx) : (200 + idx - 4);
    const base = i * p;
    for (let j = 0; j < p; j++) rawMatrix[base + j] = 1 + Math.floor(rng() * 5);
    durations[i] = 22 + idx;
    openTexts[i] = cloneText;
    archetypes[i] = 'dup_text_bot';
  }

  // Plant 18 mild single-flag fast responders biased toward Group B (caught at Strict tier -> differential attrition lesson!)
  for (let idx = 0; idx < 18; idx++) {
    const i = 220 + idx;
    durations[i] = 32 + (idx % 5);
    archetypes[i] = 'groupB_fast_strict_only';
  }

  const itemNames = [
    ...Array.from({ length: 9 }, (_, j) => `exh_${j + 1}`),
    ...Array.from({ length: 9 }, (_, j) => (reverseIdx.has(9 + j) ? `sat_${j + 1}r` : `sat_${j + 1}`))
  ];
  const headers = ['respondent_id', 'group', 'duration_sec', ...itemNames, 'open_comment'];

  // Materialize full rows including ID, group, duration, and open comment so demo Excel showcases all features!
  const rows = Array.from({ length: n }, (_, i) => [
    `R${String(i + 1).padStart(3, '0')}`,
    groups[i],
    String(durations[i]),
    ...Array.from({ length: p }, (_, j) => String(rawMatrix[i * p + j])),
    openTexts[i] || ''
  ]);

  const itemCols = itemNames.map((name, j) => ({ index: j + 3, name, role: 'item', min: 1, max: 5, k: 5 }));
  const colMeta = [
    { index: 0, name: 'respondent_id', role: 'meta' },
    { index: 1, name: 'group', role: 'group' },
    { index: 2, name: 'duration_sec', role: 'duration' },
    ...itemCols,
    { index: p + 3, name: 'open_comment', role: 'open_text' }
  ];

  return {
    n,
    p,
    rawMatrix,
    durations,
    groups,
    openTexts,
    archetypes,
    reverseIndices: [12, 16],
    scales: [
      { name: locale === 'en' ? 'Exhaustion' : (locale === 'pt' ? 'Exaustão' : locale === 'fr' ? 'Épuisement' : 'Agotamiento'), indices: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
      { name: locale === 'en' ? 'Satisfaction' : (locale === 'pt' ? 'Satisfação' : locale === 'fr' ? 'Satisfaction' : 'Satisfacción'), indices: [9, 10, 11, 12, 13, 14, 15, 16, 17] }
    ],
    colMeta,
    itemCols,
    groupCol: colMeta[1],
    openTextCols: [colMeta[p + 3]],
    originalRowNumbers: Array.from({ length: n }, (_, i) => i + 2),
    headers,
    rows,
    diagnostics: {
      fileName: `bivec_demo_300_${locale}.xlsx`,
      format: 'demo',
      encoding: 'utf-8',
      platform: 'bivec_demo',
      durationSource: 'duration_sec',
      rtStatus: 'ACTIVE',
      fuzzyTypoCorrections: [],
      exactDuplicateResponseRows: [],
      customLikertGroups: [],
      mixedScaleWidths: { detected: false, distinctK: [5], counts: { 5: 18 } },
      warnings: []
    }
  };
}

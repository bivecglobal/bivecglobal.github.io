/**
 * Reproducible Exporters for CarelessAudit (Zero External Dependencies):
 *  - Multi-sheet styled .xlsx (Raw_Audit, Clean_Data [TRUE NUMERIC SPSS/Jamovi ready], Sensitivity, Codebook, Metadata)
 *  - UTF-8 BOM .csv exporter supporting 'raw_audit', 'clean_numeric', and 'numeric_audit' modes + OWASP guards
 *  - Injection-safe reproducible .R script (CRAN careless + psych) wired cleanly to numeric audited CSV
 *  - Deterministic JSON Audit Manifest (0-PII, SHA-256 + seeds + full parser & sensitivity diagnostics)
 *  - 100% localized ES / EN / PT APA 7 Methods, ABNT NBR 10520:2023 (PT-BR), BibTeX, RIS, and OSF Preregistration
 */

import { buildXlsx, guardFormulaInjection } from './zip-ooxml.js?v=5';
import { ENGINE_VERSION } from './audit-engine.js?v=6';
import { SEEDS } from './prng.js?v=5';

const CONTROL_AND_BIDI_RE = /[\x00-\x1f\x7f\u2028\u2029\u202A-\u202E\u2066-\u2069]/g;

export const ETHICAL_SCOPE_GUARDRAIL =
  'ANALYTICAL EXCLUSION ONLY: Statistical C/IER flags are for post-hoc analytical sensitivity screening only. ' +
  'DO NOT use these flags to reject participant payment on Prolific (violates Prolific rejection policy without pre-approved attention checks or >3 SD below-mean duration), ' +
  'to claw back commercial panel invoices without pre-fieldwork SOW thresholds (ISO 20252 / ESOMAR), ' +
  'to delete asymptomatic workers from statutory NOM-035 / MDT-58 reports, or to make automated employee profiling decisions (GDPR Art. 22 / LFPDPPP). ' +
  'Flags reflect response-pattern anomalies under user-declared parameters, never participant dishonesty or researcher misconduct. ' +
  'Static Likert screening cannot reliably detect persona-consistent autonomous LLM agents (Westwood, 2025, PNAS).';

function sanitizeComment(s) {
  return String(s ?? '').replace(CONTROL_AND_BIDI_RE, ' ').trim();
}

function sanitizeBasename(fileName) {
  let base = String(fileName || 'survey_data.csv').replace(CONTROL_AND_BIDI_RE, '');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(base)) base = 'survey_data.csv';
  base = base.replace(/^.*[\\/]/, '').replace(/^\.+/, '').replace(/:/g, '_').trim();
  return base || 'survey_data.csv';
}

function escapeRString(s) {
  return String(s ?? '')
    .replace(CONTROL_AND_BIDI_RE, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
}

function quoteRIdentifier(colName) {
  const safe = String(colName ?? 'col')
    .replace(CONTROL_AND_BIDI_RE, '_')
    .replace(/[`\\]/g, '_')
    .slice(0, 120);
  return '`' + safe + '`';
}

function fmtNum(v, dec = 3) {
  return Number.isFinite(v) ? Number(v.toFixed(dec)) : '';
}

function fmtPval(v) {
  if (!Number.isFinite(v)) return '';
  if (v === 0) return '0';
  if (v > 0 && v < 1e-6) return v.toExponential(2);
  return Number(v.toFixed(6));
}

function fmtDecLocale(v, dec, locale) {
  if (!Number.isFinite(v)) return 'N/A';
  const s = v.toFixed(dec);
  return (locale === 'es' || locale === 'pt' || locale === 'fr') ? s.replace('.', ',') : s;
}

function buildBaseRow(parsedDataset, i, origHeadersLen) {
  let base;
  if (parsedDataset.rows && parsedDataset.rows[i]) {
    base = parsedDataset.rows[i].slice(0, origHeadersLen);
  } else if (parsedDataset.rawMatrix && parsedDataset.p) {
    base = [];
    const p = parsedDataset.p;
    for (let j = 0; j < Math.min(p, origHeadersLen); j++) {
      const v = parsedDataset.rawMatrix[i * p + j];
      base.push(Number.isFinite(v) ? v : '');
    }
  } else {
    base = [];
  }
  while (base.length < origHeadersLen) base.push('');
  return base;
}

/**
 * Builds clean SPSS/Jamovi/JASP/Excel-ready column headers and numeric row emitter.
 * Emits REAL JS numbers (<v>5</v> in OOXML, never text strings!) for all mapped Likert items,
 * clean '' missing for NaN/sentinels, optional short headers (P1/Q1), optional <col>_rev columns,
 * and aligned subscale mean scores (ca_score_<Scale>).
 */
function buildCleanNumericSchema(parsedDataset, auditResult, options = {}) {
  const origHeaders = parsedDataset.headers || [];
  const itemCols = parsedDataset.itemCols || [];
  const colMeta = parsedDataset.colMeta || [];
  const locale = options.locale || 'es';
  const shortenHeaders = options.shortenHeaders === true;
  const excludePii = options.excludePii === true;
  const reverseExportMode = options.reverseExportMode || 'append'; // 'append' | 'inplace' | 'none'
  const includeSubscaleScores = options.includeSubscaleScores !== false && Array.isArray(auditResult.subscaleMeans) && auditResult.subscaleMeans.length > 0;

  // Detect accidental PII columns (emails, phones, national/tax IDs, personal names, addresses) for anonymization
  const piiColSet = new Set();
  if (excludePii) {
    const sampleRows = parsedDataset.rows || [];
    const guard = typeof globalThis !== 'undefined' ? globalThis.BivecPiiGuard : null;
    if (guard && typeof guard.scanTable === 'function') {
      const scan = guard.scanTable(origHeaders, sampleRows, { lang: locale, maxSample: 40 });
      scan.piiColIndices.forEach((idx) => piiColSet.add(idx));
    } else {
      const sampleN = Math.min(30, sampleRows.length);
      const piiHdrRe = /(?:^|[\s_-])(correo|e-?mail|direcci[oó]n\s+de\s+correo|email\s+address|tel[eé]fono|celular|m[oó]vil|whatsapp|phone|mobile|c[eé]dula|dni|ruc|curp|rfc|rut|nie|nif|cpf|ssn|pasaporte|passport|documento\s+de\s+identidad|nombre\s+completo|nombres?\s+y\s+apellidos?|apellidos?|first\s*name|last\s*name|full\s*name|surname|direcci[oó]n\s+domiciliaria|domicilio|street\s+address)(?:$|[\s_-])/i;
      for (let c = 0; c < origHeaders.length; c++) {
        const hLow = String(origHeaders[c] || '').trim().toLowerCase().replace(/[_-]+/g, ' ');
        let emailHits = 0, idPhoneHits = 0;
        for (let r = 0; r < sampleN; r++) {
          const cell = String(sampleRows[r]?.[c] ?? '').trim();
          if (!cell) continue;
          if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cell)) emailHits++;
          else if (/^(?:[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d|\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]|\d{8}[A-Z]|\d{3}\.\d{3}\.\d{3}-\d{2}|\+\d{1,3}[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4})$/i.test(cell)) idPhoneHits++;
        }
        if (piiHdrRe.test(hLow) || (sampleN >= 3 && (emailHits / sampleN >= 0.35 || idPhoneHits / sampleN >= 0.45))) {
          piiColSet.add(c);
        }
      }
    }
  }

  // Map original column index -> active matrix index j (0..p-1)
  const origIdxToMatJ = new Map();
  for (let j = 0; j < itemCols.length; j++) {
    const ic = itemCols[j];
    const colIdx = typeof ic.index === 'number' ? ic.index : origHeaders.indexOf(ic.name);
    if (colIdx >= 0) origIdxToMatJ.set(colIdx, j);
  }

  // Also map zero-variance mapped Likert items from _parsedCols / _keepIndices so they export numerically too!
  const zeroVarIdxSet = new Set();
  for (const cm of colMeta) {
    if (cm && cm.role === 'item_zero_var' && parsedDataset._parsedCols && parsedDataset._parsedCols[cm.index]) {
      zeroVarIdxSet.add(cm.index);
    }
  }

  const revSet = new Set(auditResult.reverseIndices || []);
  const itemPrefix = locale === 'es' ? 'P' : 'Q';
  const openPrefix = locale === 'en' ? 'Open_' : (locale === 'fr' ? 'Ouverte_' : 'Abierta_');
  const usedShort = new Set();
  const exportHeaders = origHeaders.slice();
  const shortHeaderMap = new Map();

  const toSpssSafeName = (raw, fallback) => {
    let s = String(raw || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!s || /^[0-9]/.test(s)) s = `${fallback}${s ? '_' + s : ''}`;
    if (s.length > 48) s = s.slice(0, 48).replace(/_+$/g, '');
    return s || fallback;
  };

  if (shortenHeaders) {
    let seq = 1;
    let openSeq = 1;
    let metaSeq = 1;
    for (let c = 0; c < origHeaders.length; c++) {
      if (piiColSet.has(c)) continue;
      if (origIdxToMatJ.has(c) || zeroVarIdxSet.has(c)) {
        const rawH = origHeaders[c];
        const needsShort = rawH.length > 24 || !/^[A-Za-z][A-Za-z0-9_]{0,60}$/.test(rawH);
        let cand = needsShort ? `${itemPrefix}${seq++}` : rawH;
        while (usedShort.has(cand.toLowerCase())) cand = `${itemPrefix}${seq++}`;
        usedShort.add(cand.toLowerCase());
        exportHeaders[c] = cand;
        if (cand !== rawH) shortHeaderMap.set(c, cand);
      } else {
        const cm = colMeta[c];
        const rawH = origHeaders[c];
        let cand;
        if (cm && cm.role === 'open_text') {
          cand = `${openPrefix}${openSeq++}`;
        } else if (/^[A-Za-z][A-Za-z0-9_]{0,60}$/.test(rawH)) {
          cand = rawH;
        } else {
          cand = toSpssSafeName(rawH, `Var_${metaSeq++}`);
        }
        let uniqueCand = cand;
        let suffix = 2;
        while (usedShort.has(uniqueCand.toLowerCase())) uniqueCand = `${cand}_${suffix++}`;
        usedShort.add(uniqueCand.toLowerCase());
        exportHeaders[c] = uniqueCand;
        if (uniqueCand !== rawH) shortHeaderMap.set(c, uniqueCand);
      }
    }
  }

  const keptColIndices = [];
  for (let c = 0; c < origHeaders.length; c++) {
    if (!piiColSet.has(c)) keptColIndices.push(c);
  }

  const revAppendCols = [];
  if (reverseExportMode === 'append' && auditResult.alignedMatrix && revSet.size > 0) {
    for (const j of Array.from(revSet).sort((a, b) => a - b)) {
      if (j < 0 || j >= itemCols.length) continue;
      const colIdx = typeof itemCols[j].index === 'number' ? itemCols[j].index : origHeaders.indexOf(itemCols[j].name);
      const baseName = colIdx >= 0 ? exportHeaders[colIdx] : itemCols[j].name;
      revAppendCols.push({ j, header: `${baseName}_rev` });
    }
  }

  const splitMultiSelect = options.splitMultiSelect === true;

  const scoreCols = [];
  if (includeSubscaleScores) {
    for (const sm of auditResult.subscaleMeans) {
      const safeName = toSpssSafeName(sm.name || 'Scale', 'Scale');
      scoreCols.push({ header: `ca_score_${safeName}`, values: sm.values });
    }
  }

  // Google Forms comma-separated multi-select checkbox columns -> binary 0/1 SPSS/Excel columns (original column kept intact)
  const multiSelectExpansions = [];
  if (splitMultiSelect) {
    const usedDummy = new Set(keptColIndices.map(c => exportHeaders[c].toLowerCase()));
    const nRows = auditResult.n || (parsedDataset.rows ? parsedDataset.rows.length : 0);
    for (const c of keptColIndices) {
      const cm = colMeta[c];
      if (!cm || cm.role !== 'multi_select') continue;
      const freq = new Map();
      const labelByKey = new Map();
      for (let r = 0; r < nRows; r++) {
        const rawCell = String(parsedDataset.rows?.[r]?.[c] ?? '').trim();
        if (!rawCell) continue;
        const parts = rawCell.split(/[,;]+/).map(s => s.trim()).filter(Boolean);
        const seenRow = new Set();
        for (const pt of parts) {
          const k = pt.toLowerCase();
          if (seenRow.has(k)) continue;
          seenRow.add(k);
          freq.set(k, (freq.get(k) || 0) + 1);
          if (!labelByKey.has(k)) labelByKey.set(k, pt);
        }
      }
      const topKeys = Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 25)
        .map(([k]) => k);
      if (topKeys.length < 2) continue;
      const baseH = toSpssSafeName(exportHeaders[c], `Multi_${c + 1}`).slice(0, 22);
      for (const k of topKeys) {
        const optSlug = toSpssSafeName(labelByKey.get(k), 'Opt').slice(0, 22);
        let cand = `${baseH}__${optSlug}`;
        let suf = 2;
        while (usedDummy.has(cand.toLowerCase())) cand = `${baseH}__${optSlug}_${suf++}`;
        usedDummy.add(cand.toLowerCase());
        multiSelectExpansions.push({ colIdx: c, optKey: k, header: cand });
      }
    }
  }

  const cleanHeaders = keptColIndices.map(c => exportHeaders[c])
    .concat(revAppendCols.map(r => r.header))
    .concat(scoreCols.map(s => s.header))
    .concat(multiSelectExpansions.map(m => m.header));

  const p = auditResult.p;
  const rawMat = parsedDataset.rawMatrix;
  const alignedMat = auditResult.alignedMatrix;
  const keepIndices = parsedDataset._keepIndices;

  const buildNumericRow = (i) => {
    const rawBase = buildBaseRow(parsedDataset, i, origHeaders.length);
    const out = [];
    for (const c of keptColIndices) {
      if (origIdxToMatJ.has(c)) {
        const j = origIdxToMatJ.get(c);
        const useAligned = reverseExportMode === 'inplace' && revSet.has(j) && alignedMat && alignedMat.length === auditResult.n * p;
        const val = useAligned ? alignedMat[i * p + j] : (rawMat ? rawMat[i * p + j] : NaN);
        out.push(Number.isFinite(val) ? val : '');
      } else if (zeroVarIdxSet.has(c)) {
        const srcRow = keepIndices ? keepIndices[i] : i;
        const val = parsedDataset._parsedCols[c][srcRow];
        out.push(Number.isFinite(val) ? val : '');
      } else if (colMeta[c] && colMeta[c].role === 'duration' && parsedDataset.durations) {
        const dv = parsedDataset.durations[i];
        out.push(Number.isFinite(dv) ? Number(dv.toFixed(3)) : '');
      } else {
        out.push(rawBase[c]);
      }
    }
    for (const ra of revAppendCols) {
      const v = alignedMat[i * p + ra.j];
      out.push(Number.isFinite(v) ? v : '');
    }
    for (const sc of scoreCols) {
      const v = sc.values[i];
      out.push(Number.isFinite(v) ? Number(v.toFixed(4)) : '');
    }
    if (multiSelectExpansions.length) {
      const rowTokenCache = new Map();
      for (const ms of multiSelectExpansions) {
        let tokSet = rowTokenCache.get(ms.colIdx);
        if (tokSet === undefined) {
          const rawCell = String(rawBase[ms.colIdx] ?? '').trim();
          tokSet = rawCell
            ? new Set(rawCell.split(/[,;]+/).map(s => s.trim().toLowerCase()).filter(Boolean))
            : null;
          rowTokenCache.set(ms.colIdx, tokSet);
        }
        out.push(tokSet === null ? '' : (tokSet.has(ms.optKey) ? 1 : 0));
      }
    }
    return out;
  };

  return { cleanHeaders, exportHeaders, shortHeaderMap, revAppendCols, scoreCols, multiSelectExpansions, piiColSet, buildNumericRow };
}

function buildAuditAppend(parsedDataset, auditResult, i) {
  const idx = auditResult.indices;
  const tr = auditResult.triage;
  const tf = auditResult.textForensics;
  const origRowNum = parsedDataset.originalRowNumbers ? parsedDataset.originalRowNumbers[i] : (i + 2);
  const dupOf = tr.exactDupOf && tr.exactDupOf[i] > 0 ? tr.exactDupOf[i] : '';
  const clusterId = tf && tf.clusterId && tf.clusterId[i] >= 0 ? tf.clusterId[i] : '';
  return [
    origRowNum,
    fmtNum(idx.longstringMax[i], 0),
    fmtNum(idx.longstringAvg[i], 3),
    fmtNum(idx.irv[i], 4),
    fmtNum(idx.irvLastThird[i], 4),
    fmtNum(idx.lazrScore[i], 4),
    fmtNum(idx.rprSb[i], 4),
    fmtNum(idx.psychSyn[i], 4),
    fmtNum(idx.psychAnt[i], 4),
    fmtNum(idx.mahadD2[i], 4),
    fmtPval(idx.mahadP[i]),
    fmtNum(idx.rtPosterior[i], 4),
    clusterId,
    dupOf,
    tr.flagCount[i],
    tr.keepLenient[i],
    tr.keepModerate[i],
    tr.keepStrict[i],
    tr.reasons[i].join('; ')
  ];
}

const AUDIT_COLS = [
  'ca_original_row', 'ca_longstring_max', 'ca_longstring_avg', 'ca_irv', 'ca_irv_last_third',
  'ca_lazr_markov', 'ca_rpr_sb', 'ca_psychsyn', 'ca_psychant', 'ca_mahad_d2', 'ca_mahad_p',
  'ca_rt_post_speeder', 'ca_text_cluster', 'ca_exact_dup_of', 'ca_flag_families',
  'ca_keep_lenient', 'ca_keep_moderate', 'ca_keep_strict', 'ca_reasons'
];

/**
 * Generates multi-sheet styled .xlsx Uint8Array (non-destructive flag-first export + TRUE NUMERIC Clean_Data + Codebook).
 */
export async function exportAuditedXlsx(parsedDataset, auditResult, options = {}) {
  const tier = options.tier || 'moderate';
  const cleanOnly = options.cleanOnly !== false;
  const manualOverrides = options.manualKeepOverrides || null; // optional Map<rowIndex, 0|1>
  const baseKeepMask = tier === 'lenient'
    ? auditResult.triage.keepLenient
    : (tier === 'strict' ? auditResult.triage.keepStrict : auditResult.triage.keepModerate);

  const keepMask = new Uint8Array(auditResult.n);
  for (let i = 0; i < auditResult.n; i++) {
    if (manualOverrides && manualOverrides.has(i)) keepMask[i] = manualOverrides.get(i) ? 1 : 0;
    else keepMask[i] = baseKeepMask[i];
  }

  const origHeaders = parsedDataset.headers || [];
  const rawRows = [origHeaders.concat(AUDIT_COLS)];
  const highlighted = new Set();

  const numericSchema = buildCleanNumericSchema(parsedDataset, auditResult, options);
  const cleanRows = [numericSchema.cleanHeaders];

  for (let i = 0; i < auditResult.n; i++) {
    const baseRow = buildBaseRow(parsedDataset, i, origHeaders.length);
    const append = buildAuditAppend(parsedDataset, auditResult, i);
    rawRows.push(baseRow.concat(append));
    if (!keepMask[i]) highlighted.add(i + 1);
    if (!cleanOnly || keepMask[i]) {
      cleanRows.push(numericSchema.buildNumericRow(i));
    }
  }

  // Sensitivity sheet (enriched with Bootstrap CIs, correlation flips, pre-treatment SMD, and Cramer's V corr)
  const sensRows = [
    [
      'Tier', 'Scale', 'N_Raw', 'N_Clean', 'Excluded_Pct',
      'Alpha_Raw', 'Alpha_Clean', 'Delta_Alpha', 'Alpha_CI95_Low', 'Alpha_CI95_High',
      'Omega_Raw', 'Omega_Clean', 'Delta_Omega', 'Omega_CI95_Low', 'Omega_CI95_High',
      'Mean_Raw', 'Mean_Clean', 'SD_Raw', 'SD_Clean', 'Cohen_d_Shift',
      'Mean_Abs_Delta_r', 'Sign_Flips_r', 'Sig_Flips_r',
      'Attrition_p', 'Cramer_V', 'Cramer_V_Corrected', 'Max_PreTreatment_SMD'
    ]
  ];
  for (const tName of ['lenient', 'moderate', 'strict']) {
    const sObj = auditResult.sensitivity[tName];
    for (const sc of sObj.scales) {
      const bci = sc.bootstrapCI || null;
      const aCi = bci ? (bci.alphaCleanCI || bci.alphaClean) : null;
      const oCi = bci ? (bci.omegaCleanCI || bci.omegaClean) : null;
      sensRows.push([
        tName, sc.name, sObj.nRaw, sObj.nClean, fmtNum(sObj.excludedPct, 2),
        fmtNum(sc.alphaRaw, 4), fmtNum(sc.alphaClean, 4), fmtNum(sc.deltaAlpha, 4),
        aCi ? fmtNum(aCi[0], 4) : '', aCi ? fmtNum(aCi[1], 4) : '',
        fmtNum(sc.omegaRaw, 4), fmtNum(sc.omegaClean, 4), fmtNum(sc.deltaOmega, 4),
        oCi ? fmtNum(oCi[0], 4) : '', oCi ? fmtNum(oCi[1], 4) : '',
        fmtNum(sc.meanRaw, 4), fmtNum(sc.meanClean, 4), fmtNum(sc.sdRaw, 4), fmtNum(sc.sdClean, 4),
        fmtNum(sc.cohenDShift, 4),
        fmtNum(sObj.correlations?.meanAbsDeltaR, 4),
        sObj.correlations?.signFlipCount ?? 0,
        sObj.correlations?.sigFlipCount ?? 0,
        sObj.attrition ? fmtPval(sObj.attrition.pValue) : '',
        sObj.attrition ? fmtNum(sObj.attrition.cramerV, 4) : '',
        sObj.attrition ? fmtNum(sObj.attrition.cramerVCorrected, 4) : '',
        sObj.covariateBalance ? fmtNum(sObj.covariateBalance.maxAbsSmdClean, 4) : ''
      ]);
    }
  }

  // Codebook sheet (advisor-proof transparent recoding, typos, reverse items & full question labels!)
  const codebookRows = [
    ['Col_Index', 'Original_Header', 'Export_Header', 'Role', 'Scale_Block', 'Reverse_Coded', 'Options_k', 'Min', 'Max', 'Recoding_Source', 'Value_Map', 'Typos_Recovered', 'Sentinels_To_Missing', 'Full_Question_Label']
  ];
  const diag = parsedDataset.diagnostics || {};
  const fuzzyByCol = new Map();
  for (const ft of (diag.fuzzyTypoCorrections || [])) {
    let arr = fuzzyByCol.get(ft.column);
    if (!arr) { arr = []; fuzzyByCol.set(ft.column, arr); }
    arr.push(`"${ft.raw}" -> ${ft.rank} (${ft.matched})`);
  }
  const itemCols = parsedDataset.itemCols || [];
  const revSet = new Set(auditResult.reverseIndices || []);
  const matJByOrigCol = new Map();
  itemCols.forEach((ic, j) => {
    const ci = typeof ic.index === 'number' ? ic.index : origHeaders.indexOf(ic.name);
    if (ci >= 0) matJByOrigCol.set(ci, j);
  });
  const scaleByMatJ = new Map();
  for (const sc of (auditResult.scales || [])) {
    for (const j of (sc.indices || [])) scaleByMatJ.set(j, sc.name);
  }
  const colMeta = parsedDataset.colMeta || origHeaders.map((h, idx) => ({ index: idx, name: h, role: matJByOrigCol.has(idx) ? 'item' : 'meta' }));
  for (let c = 0; c < origHeaders.length; c++) {
    const cm = colMeta[c] || { index: c, name: origHeaders[c], role: 'meta' };
    const matJ = matJByOrigCol.has(c) ? matJByOrigCol.get(c) : -1;
    const isRev = matJ >= 0 && revSet.has(matJ);
    const scaleName = matJ >= 0 ? (scaleByMatJ.get(matJ) || '') : '';
    const vMapStr = cm.valueMap
      ? Object.entries(cm.valueMap).map(([k, v]) => `${k}=${v}`).join(' | ')
      : '';
    const sentStr = Array.isArray(cm.sentinelsRecoded) ? cm.sentinelsRecoded.join(', ') : '';
    const typoStr = (fuzzyByCol.get(origHeaders[c]) || []).join('; ');
    const qLabel = (parsedDataset.questionLabels && parsedDataset.questionLabels[c]) ? parsedDataset.questionLabels[c] : origHeaders[c];
    const recodeSrc = cm.textLikertMapping || (cm.leadingAnchorParsed ? 'leading_numeric_anchor' : (cm.role === 'item' ? 'numeric_native' : ''));
    const exportColLabel = numericSchema.piiColSet && numericSchema.piiColSet.has(c)
      ? '[EXCLUDED_PII]'
      : (numericSchema.exportHeaders[c] || origHeaders[c]);
    codebookRows.push([
      c + 1,
      origHeaders[c],
      exportColLabel,
      cm.role || '',
      scaleName,
      isRev ? 'YES' : (matJ >= 0 ? 'NO' : ''),
      Number.isFinite(cm.k) ? cm.k : '',
      Number.isFinite(cm.min) ? cm.min : '',
      Number.isFinite(cm.max) ? cm.max : '',
      recodeSrc,
      vMapStr,
      typoStr,
      sentStr,
      qLabel
    ]);
  }

  // Metadata sheet (complete audit & parser diagnostics ledger)
  const locale = options.locale || 'es';
  const canonicalUrl = locale === 'en'
    ? 'https://somosbivec.com/en/survey-data-cleaner/'
    : (locale === 'pt' ? 'https://somosbivec.com/pt/limpeza-dados-questionario/' : locale === 'fr' ? 'https://somosbivec.com/fr/nettoyer-enquete-excel/' : 'https://somosbivec.com/herramientas/limpiar-encuestas-excel/');
  const revNames = Array.from(revSet).sort((a, b) => a - b).map(j => itemCols[j]?.name || `#${j + 1}`);
  const metaRows = [
    ['Property', 'Value'],
    ['Software', `CarelessAudit v${ENGINE_VERSION} (BIVEC Open Lab, MIT)`],
    ['Canonical_URL', canonicalUrl],
    ['Selected_Tier', tier],
    ['Clean_Data_Mode', cleanOnly ? `Filtered_Numeric (${tier})` : 'All_Rows_Numeric_Recoded'],
    ['Reverse_Export_Mode', options.reverseExportMode || 'append'],
    ['Headers_Shortened', String(Boolean(options.shortenHeaders))],
    ['PII_Emails_Excluded', String(Boolean(options.excludePii && numericSchema.piiColSet && numericSchema.piiColSet.size > 0))],
    ['Input_File_Name', diag.fileName || 'not_provided'],
    ['Input_File_SHA256', options.inputSha256 || 'not_provided'],
    ['Golden_Vector_SHA256', options.goldenSha256 || 'verified_local'],
    ['Detected_Platform', diag.platform || 'generic'],
    ['Detected_Encoding', diag.encoding || 'utf-8'],
    ['Detected_Sheet', diag.sheetName || 'N/A'],
    ['Preamble_Rows_Skipped', diag.preambleRowsSkipped || 0],
    ['Qualtrics_Header_Rows_Stripped', diag.qualtricsHeaderRowsStripped || 0],
    ['Quarantined_Preview_Or_Incomplete', diag.quarantinedPreviewOrIncompleteRows || 0],
    ['Quarantined_Summary_Footer_Rows', diag.quarantinedSummaryRows || 0],
    ['Quarantined_All_Missing_Rows', diag.quarantinedAllMissingRows || 0],
    ['Sentinel_Missing_Recoded', diag.sentinelMissingRecoded || 0],
    ['Excel_Formula_Errors_Sanitized', diag.excelFormulaErrorsSanitized || 0],
    ['Fuzzy_Typos_Recovered_Count', (diag.fuzzyTypoCorrections || []).length],
    ['Sibling_Pools_Resolved', diag.siblingPoolsResolved || 0],
    ['Exact_Duplicate_Rows_Detected', (diag.exactDuplicateResponseRows || []).length],
    ['Mixed_Scale_Widths', diag.mixedScaleWidths?.detected ? JSON.stringify(diag.mixedScaleWidths.distinctK) : 'none'],
    ['Seed_RPR', SEEDS.RPR],
    ['Seed_Bootstrap', SEEDS.BOOT],
    ['Seed_MinHash', SEEDS.MINHASH],
    ['Stratified_Cross_Cultural', String(auditResult.stratified)],
    ['Unipolar_Floor_Protection', String(Boolean(auditResult.unipolarProtected))],
    ['Item_Order_Randomized', String(Boolean(auditResult.itemOrderRandomized))],
    ['Group_Role', auditResult.groupRole || 'observational'],
    ['Reverse_Coded_Items', revNames.length > 0 ? revNames.join(', ') : 'none'],
    ['Probable_Unreversed_Alert', (auditResult.probableUnreversed || []).map(u => itemCols[u.itemIndex]?.name || `#${u.itemIndex + 1}`).join(', ') || 'none'],
    ['Audit_Warnings', (auditResult.warnings || []).join('; ') || 'none'],
    ['RT_Status_Primary', auditResult.strataSummaries?.[0]?.rtStatus || diag.rtStatus || 'DISABLED_NO_DURATION'],
    ['N_Analyzed', auditResult.n],
    ['N_Clean_Exported', cleanRows.length - 1],
    ['Items_p', auditResult.p],
    ['Options_k', auditResult.k],
    ['Ethical_Scope_Guardrail', ETHICAL_SCOPE_GUARDRAIL]
  ];

  const sheetNames = locale === 'es'
    ? { clean: 'Base_limpia', raw: 'Original_marcado', sens: 'Antes_vs_Despues', code: 'Libro_de_codigos', meta: 'Metadatos' }
    : (locale === 'pt'
      ? { clean: 'Base_limpa', raw: 'Original_marcado', sens: 'Antes_vs_Depois', code: 'Livro_de_codigos', meta: 'Metadados' }
      : locale === 'fr'
      ? { clean: 'Base_propre', raw: 'Original_marque', sens: 'Avant_vs_Apres', code: 'Dictionnaire', meta: 'Metadonnees' }
      : { clean: 'Clean_Data', raw: 'Raw_Audit', sens: 'Sensitivity', code: 'Codebook', meta: 'Metadata' });

  const includeCleanSheet = options.includeCleanSheet !== false && (auditResult.n * (origHeaders.length + AUDIT_COLS.length) <= 500000);
  const sheets = [];
  if (includeCleanSheet) sheets.push({ name: sheetNames.clean, rows: cleanRows });
  sheets.push({ name: sheetNames.raw, rows: rawRows, highlightedRows: highlighted });
  sheets.push({ name: sheetNames.sens, rows: sensRows });
  sheets.push({ name: sheetNames.code, rows: codebookRows });
  sheets.push({ name: sheetNames.meta, rows: metaRows });

  const built = await buildXlsx(sheets);
  return {
    ...built,
    meta: {
      cleanSheetIncluded: includeCleanSheet,
      sheetNames: sheets.map(s => s.name),
      tier,
      nRaw: auditResult.n,
      nClean: cleanRows.length - 1
    }
  };
}

/**
 * Exports UTF-8 BOM CSV with OWASP formula neutralization (including Row-0 headers!).
 * Modes:
 *  - 'raw_audit' (default): all rows verbatim + full ca_* audit columns (non-destructive)
 *  - 'clean_numeric': tier-filtered rows with TRUE numeric Likert values + optional _rev + subscale means (SPSS/Jamovi/JASP ready!)
 *  - 'numeric_audit': all rows with numeric Likert values + full ca_* audit columns (ready for R script replay!)
 */
export function exportAuditedCsv(parsedDataset, auditResult, options = {}) {
  const delim = options.delimiter || ',';
  const mode = options.mode || 'raw_audit';
  const tier = options.tier || 'moderate';
  const manualOverrides = options.manualKeepOverrides || null;
  const origHeaders = parsedDataset.headers || [];
  const flattenNewlines = mode === 'clean_numeric';

  const esc = (v) => {
    let s = v === null || v === undefined ? '' : String(v);
    if (flattenNewlines && (s.includes('\n') || s.includes('\r'))) {
      s = s.replace(/\r\n|\r|\n/g, ' ').replace(/\s{2,}/g, ' ').trim();
    }
    s = guardFormulaInjection(s);
    if (s.includes('"') || s.includes(delim) || s.includes('\n') || s.includes('\r')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  if (mode === 'clean_numeric' || mode === 'numeric_audit') {
    const baseKeepMask = tier === 'lenient'
      ? auditResult.triage.keepLenient
      : (tier === 'strict' ? auditResult.triage.keepStrict : auditResult.triage.keepModerate);
    const numericSchema = buildCleanNumericSchema(parsedDataset, auditResult, options);
    const hdr = mode === 'numeric_audit'
      ? numericSchema.cleanHeaders.concat(AUDIT_COLS)
      : numericSchema.cleanHeaders;
    const lines = [hdr.map(h => esc(h)).join(delim)];

    for (let i = 0; i < auditResult.n; i++) {
      const keep = manualOverrides && manualOverrides.has(i) ? (manualOverrides.get(i) ? 1 : 0) : baseKeepMask[i];
      if (mode === 'clean_numeric' && options.cleanOnly !== false && !keep) continue;
      const numRow = numericSchema.buildNumericRow(i);
      const outRow = mode === 'numeric_audit'
        ? numRow.concat(buildAuditAppend(parsedDataset, auditResult, i))
        : numRow;
      lines.push(outRow.map(v => esc(v)).join(delim));
    }
    return '\uFEFF' + lines.join('\r\n');
  }

  // Default 'raw_audit' (non-destructive verbatim archive)
  const lines = [origHeaders.concat(AUDIT_COLS).map(h => esc(h)).join(delim)];
  for (let i = 0; i < auditResult.n; i++) {
    const base = buildBaseRow(parsedDataset, i, origHeaders.length);
    const row = base.concat(buildAuditAppend(parsedDataset, auditResult, i));
    lines.push(row.map(v => esc(v)).join(delim));
  }
  return '\uFEFF' + lines.join('\r\n');
}

/**
 * Generates an injection-safe supplementary R starter script (CRAN `careless` + `psych`).
 * Wired cleanly to the exported numeric audited CSV (UTF-8-BOM) so text Likert, Qualtrics headers,
 * preambles, and summary rows NEVER crash R with 100% NA or delete real rows!
 */
export function generateReproducibleRScript(parsedDataset, auditResult, options = {}) {
  const safeFile = escapeRString(sanitizeBasename(options.fileName || 'careless_audit_numeric.csv'));
  const itemNames = (parsedDataset.itemCols || []).map(c => `"${escapeRString(c.name)}"`);
  const safeQuotes = (parsedDataset.itemCols || []).map(c => quoteRIdentifier(c.name));
  const rawDoi = sanitizeComment(options.doi || '');
  const safeDoi = /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(rawDoi) ? rawDoi : 'https://somosbivec.com/herramientas/limpiar-encuestas-excel/';
  const rawSha = sanitizeComment(options.inputSha256 || 'local-session');
  const safeSha = /^[0-9a-f]{64}$/i.test(rawSha) ? rawSha : 'local-session';
  const revItems = (auditResult.reverseIndices || []).map(j => parsedDataset.itemCols?.[j]?.name).filter(Boolean);

  return `# Generated by CarelessAudit v${ENGINE_VERSION} (BIVEC Open Lab, 2026)
# URL: https://somosbivec.com/en/survey-data-cleaner/ | License: MIT | DOI: ${safeDoi}
# Input SHA-256: ${safeSha}
# Seeds: RPR=${SEEDS.RPR} | Bootstrap=${SEEDS.BOOT}
# Reverse-coded items (${revItems.length}): ${revItems.length > 0 ? revItems.map(sanitizeComment).join(', ') : 'none'}
# NOTE: Export the "Numeric Audit CSV" from CarelessAudit first so text Likert labels, Qualtrics headers,
# title preambles, and summary footers are already cleanly converted into numeric columns + ca_keep_* flags.
# ETHICAL GUARDRAIL: ${sanitizeComment(ETHICAL_SCOPE_GUARDRAIL)}

suppressPackageStartupMessages({
  library(careless)
  library(psych)
})

set.seed(${SEEDS.RPR})

# 1. Load numeric audited CSV exported by CarelessAudit (handles UTF-8 BOM cleanly)
raw_df <- read.csv("${safeFile}", check.names = FALSE, stringsAsFactors = FALSE, fileEncoding = "UTF-8-BOM")

item_cols <- c(${itemNames.join(', ')})
# Sanitized column identifiers: ${safeQuotes.slice(0, 6).join(', ')}${safeQuotes.length > 6 ? ', ...' : ''}
X <- as.data.frame(lapply(raw_df[, item_cols, drop = FALSE], function(v) suppressWarnings(as.numeric(as.character(v)))))

# 2. Supplementary C/IER Indices (LongString & IRV on raw items; classical Mahalanobis with singular guard)
ls_res   <- longstring(X, avg = TRUE)
irv_res  <- irv(X, split = TRUE, num.split = 3)
mahad_d2 <- tryCatch(mahad(X, plot = FALSE, flag = TRUE, confidence = 0.999), error = function(e) list(flagged = rep(FALSE, nrow(X))))

# 3. Raw vs. Screened Reliability Check (using ca_keep_moderate == 1 when present)
alpha_raw <- psych::alpha(X, check.keys = TRUE)$total$raw_alpha
if ("ca_keep_moderate" %in% names(raw_df)) {
  X_clean <- X[raw_df$ca_keep_moderate == 1, , drop = FALSE]
  alpha_clean <- psych::alpha(X_clean, check.keys = TRUE)$total$raw_alpha
  cat(sprintf("N_raw = %d | N_clean (Moderate) = %d | alpha_raw = %.4f | alpha_clean = %.4f\\n",
              nrow(X), nrow(X_clean), alpha_raw, alpha_clean))
} else {
  cat(sprintf("N_raw = %d | alpha_raw = %.4f\\n", nrow(X), alpha_raw))
}
`;
}

/**
 * Generates deterministic JSON Audit Manifest (0-PII, contains zero raw respondent rows).
 */
export function generateAuditManifest(auditResult, options = {}) {
  const ds = options.parsedDataset || null;
  const diag = ds && ds.diagnostics ? ds.diagnostics : null;
  const itemCols = ds && ds.itemCols ? ds.itemCols : [];
  const revNames = (auditResult.reverseIndices || []).map(j => itemCols[j]?.name || `#${j + 1}`);

  return JSON.stringify({
    schema: 'bivec.careless-audit.manifest.v1',
    software: 'CarelessAudit',
    version: ENGINE_VERSION,
    license: 'MIT',
    url: 'https://somosbivec.com/en/survey-data-cleaner/',
    inputSha256: options.inputSha256 || null,
    goldenVectorSha256: options.goldenSha256 || null,
    deterministicSeeds: SEEDS,
    misconductDisclaimer: ETHICAL_SCOPE_GUARDRAIL,
    parserDiagnostics: diag ? {
      platform: diag.platform || 'generic',
      format: diag.format || 'delimited',
      encoding: diag.encoding || 'utf-8',
      decimalComma: Boolean(diag.decimalComma),
      sheetName: diag.sheetName || null,
      preambleRowsSkipped: diag.preambleRowsSkipped || 0,
      qualtricsHeaderRowsStripped: diag.qualtricsHeaderRowsStripped || 0,
      quarantinedPreviewOrIncompleteRows: diag.quarantinedPreviewOrIncompleteRows || 0,
      quarantinedSummaryRows: diag.quarantinedSummaryRows || 0,
      quarantinedAllMissingRows: diag.quarantinedAllMissingRows || 0,
      sentinelMissingRecoded: diag.sentinelMissingRecoded || 0,
      excelFormulaErrorsSanitized: diag.excelFormulaErrorsSanitized || 0,
      fuzzyTypoCorrections: diag.fuzzyTypoCorrections || [],
      siblingPoolsResolved: diag.siblingPoolsResolved || 0,
      mixedScaleWidths: diag.mixedScaleWidths || null,
      exactDuplicateRowCount: (diag.exactDuplicateResponseRows || []).length,
      koboBulkSyncWarning: Boolean(diag.koboBulkSyncWarning),
      warnings: diag.warnings || []
    } : null,
    parameters: {
      nAnalyzed: auditResult.n,
      itemsP: auditResult.p,
      optionsK: auditResult.k,
      stratifiedCrossCultural: auditResult.stratified,
      unipolarFloorProtected: Boolean(auditResult.unipolarProtected),
      itemOrderRandomized: Boolean(auditResult.itemOrderRandomized),
      groupRole: auditResult.groupRole || 'observational',
      reverseCodedItems: revNames,
      scales: (auditResult.scales || []).map(s => ({ name: s.name, itemCount: s.indices.length })),
      probableUnreversedItems: (auditResult.probableUnreversed || []).map(u => itemCols[u.itemIndex]?.name || `#${u.itemIndex + 1}`),
      warnings: auditResult.warnings || []
    },
    strataSummaries: auditResult.strataSummaries || [],
    tiers: {
      lenient: {
        nClean: auditResult.sensitivity.lenient.nClean,
        excludedPct: Number(auditResult.sensitivity.lenient.excludedPct.toFixed(2))
      },
      moderate: {
        nClean: auditResult.sensitivity.moderate.nClean,
        excludedPct: Number(auditResult.sensitivity.moderate.excludedPct.toFixed(2)),
        scales: auditResult.sensitivity.moderate.scales.map(s => ({
          name: s.name,
          alphaRaw: fmtNum(s.alphaRaw, 4),
          alphaClean: fmtNum(s.alphaClean, 4),
          omegaUnidimRaw: fmtNum(s.omegaRaw, 4),
          omegaUnidimClean: fmtNum(s.omegaClean, 4),
          cohenDShift: fmtNum(s.cohenDShift, 4),
          bootstrapCI: s.bootstrapCI || null
        })),
        correlationSignFlips: auditResult.sensitivity.moderate.correlations?.signFlipCount ?? 0,
        correlationSigFlips: auditResult.sensitivity.moderate.correlations?.sigFlipCount ?? 0,
        attritionP: auditResult.sensitivity.moderate.attrition
          ? fmtNum(auditResult.sensitivity.moderate.attrition.pValue, 6)
          : null,
        maxPreTreatmentSmd: auditResult.sensitivity.moderate.covariateBalance
          ? fmtNum(auditResult.sensitivity.moderate.covariateBalance.maxAbsSmdClean, 4)
          : null
      },
      strict: {
        nClean: auditResult.sensitivity.strict.nClean,
        excludedPct: Number(auditResult.sensitivity.strict.excludedPct.toFixed(2))
      }
    }
  }, null, 2);
}

/**
 * 100% localized, conditionally accurate APA 7 Methods, ABNT (NBR 10520:2023 for PT-BR),
 * BibTeX, RIS, and OSF Preregistration text (ES / EN / PT).
 * NEVER leaks English tokens into ES/PT and NEVER claims "stable" when alpha, omega, r,
 * correlation sign/significance, or Cohen's d shifted materially!
 */
export function generateApa7AndPreregistration(auditResult, locale = 'es', tier = 'moderate', options = {}) {
  const s = auditResult.sensitivity[tier] || auditResult.sensitivity.moderate;
  const diag = options.parsedDataset?.diagnostics || null;
  const nRaw = s.nRaw;
  const nExc = s.nExcluded;
  const pct = fmtDecLocale(s.excludedPct, 1, locale);
  const nClean = s.nClean;

  const tierLabels = {
    es: { lenient: 'suave', moderate: 'moderado', strict: 'estricto' },
    pt: { lenient: 'leve', moderate: 'moderado', strict: 'rigoroso' },
    fr: { lenient: 'léger', moderate: 'modéré', strict: 'strict' },
    en: { lenient: 'lenient', moderate: 'moderate', strict: 'strict' }
  };
  const tierLocal = (tierLabels[locale] || tierLabels.es)[tier] || tier;

  const localizeScaleName = (name) => {
    if (name === 'Full_Scale') {
      return locale === 'en' ? 'Full scale' : (locale === 'pt' ? 'Escala geral' : locale === 'fr' ? 'Échelle complète' : 'Escala general');
    }
    return name;
  };

  const isMultidimOmegaCollapse = (sc) =>
    Number.isFinite(sc.omegaClean) && Number.isFinite(sc.alphaClean) &&
    sc.omegaClean < 0.25 && (sc.alphaClean - sc.omegaClean) > 0.35;

  const anyMultidimOmega = s.scales.some(isMultidimOmegaCollapse);

  const scaleSummary = s.scales.map(sc => {
    const alR = fmtDecLocale(sc.alphaRaw, 2, locale);
    const alC = fmtDecLocale(sc.alphaClean, 2, locale);
    if (isMultidimOmegaCollapse(sc)) {
      return `${localizeScaleName(sc.name)}: α = ${alR} → ${alC}`;
    }
    const omR = fmtDecLocale(sc.omegaRaw, 2, locale);
    const omC = fmtDecLocale(sc.omegaClean, 2, locale);
    return `${localizeScaleName(sc.name)}: α = ${alR} → ${alC}, ω = ${omR} → ${omC}`;
  }).join('; ');

  const maxAbsDeltaOmega = s.scales.reduce((m, sc) => (!isMultidimOmegaCollapse(sc) && Number.isFinite(sc.deltaOmega)) ? Math.max(m, Math.abs(sc.deltaOmega)) : m, 0);
  const maxAbsDeltaAlpha = s.scales.reduce((m, sc) => Number.isFinite(sc.deltaAlpha) ? Math.max(m, Math.abs(sc.deltaAlpha)) : m, 0);
  const maxAbsCohenD = s.scales.reduce((m, sc) => Number.isFinite(sc.cohenDShift) ? Math.max(m, Math.abs(sc.cohenDShift)) : m, 0);
  const meanAbsDeltaR = Number.isFinite(s.correlations?.meanAbsDeltaR) ? s.correlations.meanAbsDeltaR : 0;
  const signFlips = s.correlations?.signFlipCount || 0;
  const sigFlips = s.correlations?.sigFlipCount || 0;
  const materialShift = maxAbsDeltaOmega > 0.05 || maxAbsDeltaAlpha > 0.05 || meanAbsDeltaR > 0.05 || maxAbsCohenD > 0.20 || signFlips > 0 || sigFlips > 0;
  const attrAlert = Boolean(s.attrition && Number.isFinite(s.attrition.pValue) && s.attrition.pValue < 0.05);
  const attrP = attrAlert ? (locale === 'es' || locale === 'pt' || locale === 'fr' ? String(fmtPval(s.attrition.pValue)).replace('.', ',') : String(fmtPval(s.attrition.pValue))) : '';
  const attrV = attrAlert && Number.isFinite(s.attrition.cramerV) ? fmtDecLocale(s.attrition.cramerV, 2, locale) : '';

  const preQuarantined = diag ? ((diag.quarantinedPreviewOrIncompleteRows || 0) + (diag.quarantinedSummaryRows || 0)) : 0;
  const typoCount = diag && Array.isArray(diag.fuzzyTypoCorrections) ? diag.fuzzyTypoCorrections.length : 0;
  const unipolarNote = Boolean(auditResult.unipolarProtected);
  const canonicalUrl = locale === 'en'
    ? 'https://somosbivec.com/en/survey-data-cleaner/'
    : (locale === 'pt' ? 'https://somosbivec.com/pt/limpeza-dados-questionario/' : locale === 'fr' ? 'https://somosbivec.com/fr/nettoyer-enquete-excel/' : 'https://somosbivec.com/herramientas/limpiar-encuestas-excel/');

  let apa7;
  let abnt = null;
  let osf;

  if (locale === 'en') {
    const preClause = preQuarantined > 0 ? ` Prior to auditing, ${preQuarantined} preview/incomplete or summary footer rows were quarantined automatically.` : '';
    const typoClause = typoCount > 0 ? ` Deterministic fuzzy-label matching recovered ${typoCount} minor spelling typo(s) under strict polarity verification.` : '';
    const uniClause = unipolarNote ? ' Unipolar floor protection was enabled so valid asymptomatic all-minimum responses were preserved.' : '';
    const omegaNote = anyMultidimOmega ? ' Unidimensional ω was omitted because items span multiple factors or include unreversed items.' : '';
    const sensClause = materialShift
      ? `Before-vs-after sensitivity analyses revealed material parameter shifts (${scaleSummary}); therefore, both raw and screened estimates should be reported transparently.${omegaNote}`
      : `Before-vs-after sensitivity analyses indicated stable reliability across raw and screened samples (${scaleSummary}).${omegaNote}`;
    const attrClause = attrAlert
      ? ` Differential attrition across subgroups was statistically significant (p = ${attrP}, Cramer's V = ${attrV}), warranting intent-to-treat (ITT) and sensitivity reporting (Montgomery et al., 2018).`
      : '';
    apa7 = `Data quality and careless/insufficient-effort responding (C/IER) were screened locally in the browser (0-PII) using CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}), following Ward and Meade (2023) multi-indicator recommendations.${preClause}${typoClause}${uniClause} Of the analyzed sample (N = ${nRaw}), n = ${nExc} (${pct}%) cases met the ${tierLocal} convergent analytical screening rule, yielding N = ${nClean}. ${sensClause}${attrClause}`;
    osf = `Data Screening & Sensitivity Plan (OSF Preregistration): Prior to hypothesis testing, we will audit careless/insufficient-effort responding locally (0-PII) using CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}). Cases triggering >= 2 orthogonal indicator families under the Moderate tier will be flagged non-destructively, and full before-vs-after sensitivity estimates (raw vs. screened) will be archived with the SHA-256 JSON manifest. Screening flags are strictly analytical and will not be used to reject participant compensation.`;
  } else if (locale === 'fr') {
    const preClause = preQuarantined > 0 ? ` Avant l'analyse, ${preQuarantined} lignes d'essai, incomplètes ou de résumé ont été écartées automatiquement.` : '';
    const typoClause = typoCount > 0 ? ` La normalisation déterministe a corrigé ${typoCount} faute(s) de frappe dans les étiquettes Likert, avec contrôle strict de la polarité.` : '';
    const uniClause = unipolarNote ? ' Les réponses valides au minimum sur toute la ligne (absence de symptômes) ont été conservées.' : '';
    const omegaNote = anyMultidimOmega ? ' Le ω unidimensionnel a été omis, car les items couvrent plusieurs facteurs ou contiennent des items inversés non signalés.' : '';
    const sensClause = materialShift
      ? `L'analyse de sensibilité avant et après montre des écarts notables (${scaleSummary}) ; il est donc recommandé de présenter à la fois l'échantillon brut et l'échantillon nettoyé.${omegaNote}`
      : `L'analyse de sensibilité avant et après montre une fidélité stable entre l'échantillon brut et l'échantillon nettoyé (${scaleSummary}).${omegaNote}`;
    const attrClause = attrAlert
      ? ` L'attrition diffère entre les sous-groupes (p = ${attrP}, V de Cramér = ${attrV}) ; il faut donc présenter l'analyse complète avec l'analyse nettoyée (Montgomery et al., 2018).`
      : '';
    apa7 = `La qualité des données et les réponses inattentives (C/IER) ont été contrôlées localement dans le navigateur avec CarelessAudit (v${ENGINE_VERSION} ; BIVEC Open Lab, 2026 ; ${canonicalUrl}), selon les recommandations multi-indicateurs de Ward et Meade (2023).${preClause}${typoClause}${uniClause} Dans l'échantillon analysé (N = ${nRaw}), n = ${nExc} (${pct} %) cas ont rempli la règle analytique convergente (niveau ${tierLocal}), ce qui donne N = ${nClean}. ${sensClause}${attrClause}`;
    osf = `Plan de nettoyage et de sensibilité (préenregistrement OSF) : avant de tester les hypothèses, nous contrôlerons localement les réponses inattentives avec CarelessAudit (v${ENGINE_VERSION} ; BIVEC Open Lab, 2026 ; ${canonicalUrl}), au niveau modéré (au moins 2 familles d'indicateurs indépendantes), et nous archiverons le tableau complet de sensibilité avec le manifeste SHA-256.`;
  } else if (locale === 'pt') {
    const preClause = preQuarantined > 0 ? ` Antes da auditoria, ${preQuarantined} linhas de teste, incompletas ou de resumo foram colocadas em quarentena automaticamente.` : '';
    const typoClause = typoCount > 0 ? ` A normalização determinística recuperou ${typoCount} pequeno(s) erro(s) de digitação nos rótulos Likert com verificação estrita de polaridade.` : '';
    const uniClause = unipolarNote ? ' Ativou-se a proteção unipolar de piso para preservar respondentes válidos assintomáticos com resposta mínima constante.' : '';
    const omegaNote = anyMultidimOmega ? ' O ω unidimensional foi omitido porque os itens abrangem múltiplos fatores ou contêm itens invertidos não especificados.' : '';
    const sensClause = materialShift
      ? `As análises de sensibilidade antes e depois revelaram variações relevantes nos parâmetros (${scaleSummary}); portanto, recomenda-se reportar tanto os resultados brutos quanto os depurados.${omegaNote}`
      : `As análises de sensibilidade antes e depois indicaram estabilidade dos índices entre a amostra bruta e a depurada (${scaleSummary}).${omegaNote}`;
    const attrClause = attrAlert
      ? ` Observou-se atrito diferencial entre subgrupos (p = ${attrP}, V de Cramér = ${attrV}), recomendando-se reportar a amostra completa e a depurada em paralelo (Montgomery et al., 2018).`
      : '';
    const attrClauseAbnt = attrAlert
      ? ` Observou-se atrito diferencial entre subgrupos (p = ${attrP}; V de Cramér = ${attrV}), recomendando-se reportar a amostra completa e a depurada em paralelo (Montgomery; Nyhan; Torres, 2018).`
      : '';

    apa7 = `A qualidade dos dados e as respostas descuidadas ou aleatórias (C/IER) foram auditadas localmente no navegador (0-PII) por meio do CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}), seguindo as diretrizes multi-indicador de Ward e Meade (2023).${preClause}${typoClause}${uniClause} Da amostra analisada (N = ${nRaw}), n = ${nExc} (${pct}%) casos atenderam ao critério analítico convergente (${tierLocal}), resultando em N = ${nClean}. ${sensClause}${attrClause}`;
    abnt = `A limpeza de dados e a triagem de respostas descuidadas ou aleatórias (C/IER) foram realizadas localmente no navegador, sem envio de dados a servidores externos, utilizando o software livre CarelessAudit, versão ${ENGINE_VERSION} (BIVEC Open Lab, 2026), conforme recomendações multi-indicador da literatura (Ward; Meade, 2023).${preClause}${typoClause}${uniClause} Da amostra inicial analisada (N = ${nRaw}), excluíram-se analiticamente n = ${nExc} (${pct}%) protocolos pelo critério convergente ${tierLocal}, totalizando N = ${nClean} respostas válidas. ${sensClause}${attrClauseAbnt}\n\nReferência (ABNT NBR 6023:2018): BIVEC OPEN LAB. CarelessAudit: auditor local determinístico de qualidade de dados e conversão Likert (v${ENGINE_VERSION}). 2026. Disponível em: ${canonicalUrl}.`;
    osf = `Plano de Limpeza de Dados (Pré-registro OSF): Antes dos testes de hipóteses, auditaremos respostas descuidadas localmente (0-PII) com CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}), aplicando o critério Moderado (>= 2 famílias ortogonais) e arquivando a análise completa de sensibilidade junto ao manifesto SHA-256.`;
  } else {
    const preClause = preQuarantined > 0 ? ` Antes de la auditoría, se apartaron automáticamente ${preQuarantined} filas de prueba, incompletas o de resumen final.` : '';
    const typoClause = typoCount > 0 ? ` La normalización determinista recuperó ${typoCount} errata(s) menor(es) en etiquetas Likert con verificación estricta de polaridad.` : '';
    const uniClause = unipolarNote ? ' Se mantuvo activa la protección unipolar de piso para conservar como válidas las respuestas asintomáticas en el valor mínimo.' : '';
    const omegaNote = anyMultidimOmega ? ' El ω unidimensional se omitió porque el conjunto agrupa múltiples dimensiones o ítems inversos sin especificar.' : '';
    const sensClause = materialShift
      ? `El análisis de sensibilidad antes y después detectó cambios relevantes en los parámetros (${scaleSummary}); por ello, se recomienda reportar de forma transparente tanto la muestra bruta como la depurada.${omegaNote}`
      : `El análisis de sensibilidad antes y después mostró estabilidad entre la muestra bruta y la depurada (${scaleSummary}).${omegaNote}`;
    const attrClause = attrAlert
      ? ` Se detectó atrición diferencial entre subgrupos (p = ${attrP}, V de Cramér = ${attrV}), por lo que se debe reportar el análisis completo junto al depurado (Montgomery et al., 2018).`
      : '';
    apa7 = `La calidad de los datos y las respuestas descuidadas o de esfuerzo insuficiente (C/IER) se auditaron localmente en el navegador (0-PII) mediante CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}), siguiendo las recomendaciones multi-indicador de Ward y Meade (2023).${preClause}${typoClause}${uniClause} De la muestra analizada (N = ${nRaw}), n = ${nExc} (${pct} %) casos cumplieron la regla analítica convergente (${tierLocal}), obteniendo N = ${nClean}. ${sensClause}${attrClause}`;
    osf = `Plan de Depuración y Sensibilidad (Prerregistro OSF): Antes de contrastar hipótesis, auditaremos las respuestas descuidadas localmente (0-PII) con CarelessAudit (v${ENGINE_VERSION}; BIVEC Open Lab, 2026; ${canonicalUrl}), aplicando el criterio Moderado (>= 2 familias ortogonales) y archivando la tabla completa de sensibilidad junto al manifiesto SHA-256.`;
  }

  const bibtex = `@software{bivec_carelessaudit_2026,
  author       = {Imbaquingo, Alexander and {BIVEC Open Lab}},
  title        = {{CarelessAudit}: Zero-Upload Deterministic Survey Data-Quality and Sensitivity Auditor},
  version      = {${ENGINE_VERSION}},
  year         = {2026},
  license      = {MIT},
  url          = {${canonicalUrl}}
}`;

  const ris = `TY  - COMP\r\nAU  - Imbaquingo, Alexander\r\nAU  - BIVEC Open Lab\r\nTI  - CarelessAudit: Zero-Upload Deterministic Survey Data-Quality and Sensitivity Auditor\r\nPY  - 2026\r\nVL  - ${ENGINE_VERSION}\r\nUR  - ${canonicalUrl}\r\nER  - \r\n`;

  return { apa7, abnt, osf, bibtex, ris };
}

/**
 * CarelessAudit Dedicated ES-Module Web Worker (100% Local, Zero Network Calls).
 * Keeps UI responsive even on 50,000-row Excel / Qualtrics files.
 */

import { sha256File } from './core/sha256.js?v=5';
import { parseSurveyFile, applyDatasetOverrides } from './core/csv-parser.js?v=5';
import { runCarelessAudit, generateBuiltInDemo } from './core/audit-engine.js?v=5';
import {
  exportAuditedXlsx,
  exportAuditedCsv,
  generateReproducibleRScript,
  generateAuditManifest,
  generateApa7AndPreregistration
} from './core/exporters.js?v=20261227v296';

let currentRawInput = null;
let currentFileName = 'dataset.csv';
let currentSha256 = null;
let baseParsed = null;
let activeDataset = null;
let lastAudit = null;

function summarizeDatasetForUI(ds) {
  const colPreview = (ds.colMeta || []).map(c => ({
    index: c.index,
    name: c.name,
    role: c.role,
    k: c.k,
    min: c.min,
    max: c.max,
    textLikertMapping: c.textLikertMapping || null,
    leadingAnchorParsed: Boolean(c.leadingAnchorParsed),
    descendingPolarity: Boolean(c.descendingPolarity),
    questionLabel: ds.questionLabels && ds.questionLabels[c.index] ? ds.questionLabels[c.index] : ''
  }));
  const itemCols = (ds.itemCols || []).map((c, j) => ({
    matrixIndex: j,
    index: c.index,
    name: c.name,
    k: c.k,
    min: c.min,
    max: c.max,
    textLikertMapping: c.textLikertMapping || null,
    descendingPolarity: Boolean(c.descendingPolarity),
    questionLabel: ds.questionLabels && ds.questionLabels[c.index] ? ds.questionLabels[c.index] : ''
  }));
  // Sample first 200 row previews for UI inspector without shipping huge raw arrays unnecessarily
  const maxPrev = Math.min(ds.n, 2000);
  const rowSnippets = new Array(maxPrev);
  const p = ds.p;
  for (let i = 0; i < maxPrev; i++) {
    const sample = [];
    const lim = Math.min(p, 8);
    for (let j = 0; j < lim; j++) {
      const v = ds.rawMatrix[i * p + j];
      sample.push(Number.isFinite(v) ? v : '·');
    }
    rowSnippets[i] = {
      rowIndex: i,
      originalRow: ds.originalRowNumbers ? ds.originalRowNumbers[i] : (i + 2),
      sample: sample.join(', ') + (p > lim ? '…' : ''),
      duration: ds.durations && Number.isFinite(ds.durations[i]) ? Math.round(ds.durations[i]) : null,
      group: ds.groups ? ds.groups[i] : null
    };
  }
  return {
    n: ds.n,
    p: ds.p,
    headers: ds.headers || [],
    colMeta: colPreview,
    itemCols,
    groupCol: ds.groupCol ? { index: ds.groupCol.index, name: ds.groupCol.name } : null,
    hasDurations: Boolean(ds.durations),
    hasOpenText: Boolean(ds.openTexts),
    diagnostics: ds.diagnostics || {},
    rowSnippets,
    totalSnippetsCapped: ds.n > maxPrev,
    sha256: currentSha256
  };
}

function summarizeAuditForUI(audit, locale = 'es') {
  const n = audit.n;
  const idx = audit.indices;
  const tr = audit.triage;

  // Compact per-row triage payload for interactive inspector (max 2000 rows for instant DOM)
  const cap = Math.min(n, 2000);
  const rows = new Array(cap);
  for (let i = 0; i < cap; i++) {
    rows[i] = {
      i,
      flagCount: tr.flagCount[i],
      reasons: tr.reasons[i] || [],
      exactDupOf: tr.exactDupOf ? tr.exactDupOf[i] : -1,
      keepLenient: tr.keepLenient[i],
      keepModerate: tr.keepModerate[i],
      keepStrict: tr.keepStrict[i],
      lsMax: Number.isFinite(idx.longstringMax[i]) ? idx.longstringMax[i] : null,
      irv: Number.isFinite(idx.irv[i]) ? Number(idx.irv[i].toFixed(2)) : null,
      rtPost: Number.isFinite(idx.rtPosterior[i]) ? Number(idx.rtPosterior[i].toFixed(2)) : null
    };
  }

  // Exact full-dataset bucket counts (computed over ALL n rows, even when n > 2000!)
  const buckets = { flat: 0, pattern: 0, fatigue: 0, inconsistent: 0, outlier: 0, speeder: 0, text: 0, exactDup: 0 };
  for (let i = 0; i < n; i++) {
    const r = tr.reasons[i] || [];
    if (r.includes('LongString') || r.includes('Low_IRV')) buckets.flat++;
    if (r.includes('LazR_Pattern')) buckets.pattern++;
    if (r.includes('Late_Fatigue')) buckets.fatigue++;
    if (r.includes('Low_RPR') || r.includes('Low_PsychSyn') || r.includes('PsychAnt_Fail')) buckets.inconsistent++;
    if (r.includes('Mahalanobis_D2')) buckets.outlier++;
    if (r.includes('Speeder_RT')) buckets.speeder++;
    if (r.includes('LLM_Wrapper') || r.includes('Exact_DupText') || r.includes('Near_DupText')) buckets.text++;
    if (tr.exactDupOf && tr.exactDupOf[i] > 0) buckets.exactDup++;
  }

  const texts = {
    lenient: generateApa7AndPreregistration(audit, locale, 'lenient', { parsedDataset: activeDataset }),
    moderate: generateApa7AndPreregistration(audit, locale, 'moderate', { parsedDataset: activeDataset }),
    strict: generateApa7AndPreregistration(audit, locale, 'strict', { parsedDataset: activeDataset })
  };

  return {
    engineVersion: audit.engineVersion,
    n: audit.n,
    p: audit.p,
    k: audit.k,
    stratified: audit.stratified,
    unipolarProtected: audit.unipolarProtected,
    itemOrderRandomized: audit.itemOrderRandomized,
    groupRole: audit.groupRole,
    reverseIndices: audit.reverseIndices || [],
    scales: audit.scales || [],
    warnings: audit.warnings || [],
    probableUnreversed: audit.probableUnreversed || [],
    strataSummaries: audit.strataSummaries || [],
    sensitivity: audit.sensitivity,
    buckets,
    rows,
    texts
  };
}

self.onmessage = async (ev) => {
  const { id, type, payload } = ev.data || {};
  try {
    if (type === 'PARSE_FILE') {
      const { buffer, fileName, sheetIndex = 0 } = payload;
      currentRawInput = new Uint8Array(buffer);
      currentFileName = fileName || 'dataset.csv';
      currentSha256 = await sha256File(currentRawInput);
      baseParsed = await parseSurveyFile(currentRawInput, { fileName: currentFileName, sheetIndex });
      activeDataset = baseParsed;
      lastAudit = null;
      self.postMessage({ id, ok: true, result: summarizeDatasetForUI(activeDataset) });
      return;
    }

    if (type === 'SWITCH_SHEET') {
      if (!currentRawInput) throw new Error('NO_FILE_LOADED');
      baseParsed = await parseSurveyFile(currentRawInput, { fileName: currentFileName, sheetIndex: payload.sheetIndex || 0 });
      activeDataset = baseParsed;
      lastAudit = null;
      self.postMessage({ id, ok: true, result: summarizeDatasetForUI(activeDataset) });
      return;
    }

    if (type === 'LOAD_DEMO') {
      const locale = payload.locale || 'es';
      baseParsed = generateBuiltInDemo(locale);
      activeDataset = baseParsed;
      currentRawInput = null;
      currentFileName = `bivec_demo_300_${locale}.xlsx`;
      currentSha256 = 'demo_deterministic_seed_20260401';
      lastAudit = null;
      self.postMessage({ id, ok: true, result: summarizeDatasetForUI(activeDataset), demoDefaults: { reverseIndices: baseParsed.reverseIndices, scales: baseParsed.scales } });
      return;
    }

    if (type === 'APPLY_OVERRIDES_AND_AUDIT') {
      if (!baseParsed) throw new Error('NO_FILE_LOADED');
      const { overrides, auditOptions = {}, locale = 'es' } = payload;
      activeDataset = overrides && Object.keys(overrides).length > 0
        ? applyDatasetOverrides(baseParsed, overrides)
        : baseParsed;
      lastAudit = runCarelessAudit(activeDataset, auditOptions);
      self.postMessage({
        id,
        ok: true,
        dataset: summarizeDatasetForUI(activeDataset),
        audit: summarizeAuditForUI(lastAudit, locale)
      });
      return;
    }

    if (type === 'RUN_AUDIT') {
      if (!activeDataset) throw new Error('NO_FILE_LOADED');
      const { auditOptions = {}, locale = 'es' } = payload;
      lastAudit = runCarelessAudit(activeDataset, auditOptions);
      self.postMessage({
        id,
        ok: true,
        audit: summarizeAuditForUI(lastAudit, locale)
      });
      return;
    }

    if (type === 'EXPORT_XLSX') {
      if (!activeDataset || !lastAudit) throw new Error('NO_AUDIT_READY');
      const manualMap = payload.manualOverrides ? new Map(payload.manualOverrides) : null;
      const res = await exportAuditedXlsx(activeDataset, lastAudit, {
        ...payload.options,
        manualKeepOverrides: manualMap,
        inputSha256: currentSha256
      });
      const bytes = res.bytes;
      self.postMessage({ id, ok: true, bytes: bytes.buffer, meta: res.meta }, [bytes.buffer]);
      return;
    }

    if (type === 'EXPORT_CSV') {
      if (!activeDataset || !lastAudit) throw new Error('NO_AUDIT_READY');
      const manualMap = payload.manualOverrides ? new Map(payload.manualOverrides) : null;
      const csv = exportAuditedCsv(activeDataset, lastAudit, {
        ...payload.options,
        manualKeepOverrides: manualMap
      });
      self.postMessage({ id, ok: true, text: csv });
      return;
    }

    if (type === 'EXPORT_R') {
      if (!activeDataset || !lastAudit) throw new Error('NO_AUDIT_READY');
      const code = generateReproducibleRScript(activeDataset, lastAudit, {
        fileName: payload.fileName || 'bivec_numeric_audit.csv',
        inputSha256: currentSha256
      });
      self.postMessage({ id, ok: true, text: code });
      return;
    }

    if (type === 'EXPORT_MANIFEST') {
      if (!activeDataset || !lastAudit) throw new Error('NO_AUDIT_READY');
      const json = generateAuditManifest(lastAudit, {
        parsedDataset: activeDataset,
        inputSha256: currentSha256
      });
      self.postMessage({ id, ok: true, text: json });
      return;
    }

    throw new Error(`UNKNOWN_ACTION:${type}`);
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: { message: err && err.message ? err.message : String(err), code: err && err.code ? err.code : null }
    });
  }
};

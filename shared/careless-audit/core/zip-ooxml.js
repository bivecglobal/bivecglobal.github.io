/**
 * Zero-dependency, CVE-free OOXML (.xlsx) ZIP reader & multi-sheet styled writer.
 * Uses W3C native CompressionStream / DecompressionStream ('deflate-raw') supported in
 * Chrome 103+, Firefox 113+, Safari/iOS 16.4+, and Node.js >= 20.12 (zero external deps, zero DOMParser).
 *
 * Security & correctness defenses:
 * - Legacy BIFF8 (.xls) magic-byte detection
 * - Zip-bomb limits (entry count <= 1000, allowlisted OOXML paths, max uncompressed bytes, max ratio 100:1)
 * - Supports t="s" (sharedStrings), t="inlineStr", t="str", t="b", t="e" (#N/A, #DIV/0!, etc.)
 * - Sparse cell coordinates (e.g. AA42), <mergeCells> header forward-fill, date1904 Mac & 1900 Lotus leap bug
 * - Writer strips illegal XML 1.0 control chars, defends against OWASP formula/DDE injection, preserves
 *   leading-zero IDs, truncates >32,767 chars (logged), sanitizes sheet names, adds freeze panes + autoFilter
 */

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder('utf-8');

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

async function runStreamTransform(bytes, transform) {
  const writer = transform.writable.getWriter();
  const writePromise = writer.write(bytes).then(() => writer.close());
  const reader = transform.readable.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.length;
  }
  await writePromise;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const ch of chunks) {
    out.set(ch, pos);
    pos += ch.length;
  }
  return out;
}

async function inflateRawWithLimit(compressed, maxBytes, maxRatio = 100) {
  if (typeof DecompressionStream !== 'function') {
    const err = new Error('This browser lacks native DecompressionStream for .xlsx reading. Export as .csv or use a modern browser.');
    err.code = 'UNSUPPORTED_BROWSER_COMPRESSION_STREAM';
    throw err;
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  let writeErr = null;
  const writePromise = writer.write(compressed).then(() => writer.close()).catch((e) => { writeErr = e; });
  const reader = ds.readable.getReader();
  const chunks = [];
  let total = 0;
  let aborted = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > maxBytes || (total > 1024 * 1024 && total / Math.max(1, compressed.length) > maxRatio)) {
        aborted = true;
        await reader.cancel().catch(() => {});
        const err = new Error('ZIP_BOMB_LIMIT_EXCEEDED');
        err.code = 'ZIP_BOMB_LIMIT_EXCEEDED';
        throw err;
      }
      chunks.push(value);
    }
  } finally {
    await writePromise;
  }
  if (!aborted && writeErr && total === 0) {
    throw writeErr;
  }
  const out = new Uint8Array(total);
  let pos = 0;
  for (const ch of chunks) {
    out.set(ch, pos);
    pos += ch.length;
  }
  return out;
}

async function deflateRawOrStore(bytes) {
  if (typeof CompressionStream !== 'function') {
    return { method: 0, data: bytes };
  }
  try {
    const comp = await runStreamTransform(bytes, new CompressionStream('deflate-raw'));
    return { method: 8, data: comp };
  } catch {
    // Graceful ZIP Method 0 (STORE) fallback on legacy browsers lacking 'deflate-raw'
    return { method: 0, data: bytes };
  }
}

function readU16(v, o) { return v.getUint16(o, true); }
function readU32(v, o) { return v.getUint32(o, true); }

function normalizeZipPath(rawName) {
  const cleaned = String(rawName || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = [];
  for (const seg of cleaned.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') return null; // path traversal rejected
    parts.push(seg);
  }
  return parts.join('/');
}

function resolveOoxmlRelativePath(baseDir, target) {
  const cleanTarget = String(target || '').replace(/\\/g, '/');
  if (cleanTarget.startsWith('/')) {
    return normalizeZipPath(cleanTarget.slice(1));
  }
  const combined = baseDir ? `${baseDir}/${cleanTarget}` : cleanTarget;
  const parts = [];
  for (const seg of combined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      if (parts.length === 0) return null;
      parts.pop();
    } else {
      parts.push(seg);
    }
  }
  return parts.join('/');
}

function isAllowedOoxmlPath(name) {
  if (!name || name.includes('..') || name.startsWith('/')) return false;
  const low = name.toLowerCase();
  return (
    low === '[content_types].xml' ||
    low === '_rels/.rels' ||
    /^xl\/[^/]+\.xml$/i.test(low) ||
    /^xl\/_rels\/[^/]+\.xml\.rels$/i.test(low) ||
    /^xl\/worksheets\/[^/]+\.xml$/i.test(low)
  );
}

/**
 * Unzips allowlisted OOXML parts with strict zip-bomb, CRC-32, bounds & duplicate-entry guards.
 */
async function readOoxmlZipEntries(bytes, options = {}) {
  const maxEntries = options.maxEntries ?? 1000;
  const maxTotalUncompressed = options.maxUncompressedBytes ?? (128 * 1024 * 1024);
  const maxEntryUncompressed = options.maxEntryUncompressedBytes ?? (64 * 1024 * 1024);
  const maxRatio = options.maxCompressionRatio ?? 100;

  if (bytes.length >= 8 &&
    bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 && bytes[5] === 0xb1 && bytes[6] === 0x1a && bytes[7] === 0xe1) {
    const err = new Error('Legacy binary .xls (BIFF8) is not supported. Save as .xlsx or .csv.');
    err.code = 'LEGACY_XLS_UNSUPPORTED';
    throw err;
  }

  if (bytes.length < 22) throw new Error('INVALID_XLSX_ZIP');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Locate EOCD signature 0x06054b50 from end (max comment 65535)
  let eocdOffset = -1;
  const minPos = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minPos; i--) {
    if (readU32(view, i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error('INVALID_XLSX_ZIP_NO_EOCD');

  let cdEntries = readU16(view, eocdOffset + 10);
  let cdOffset = readU32(view, eocdOffset + 16);

  // Check ZIP64 locator (signature 0x07064b50 right before EOCD)
  if (eocdOffset >= 20 && readU32(view, eocdOffset - 20) === 0x07064b50) {
    const z64Off = Number(view.getBigUint64(eocdOffset - 12, true));
    if (z64Off >= 0 && z64Off + 56 <= bytes.length && readU32(view, z64Off) === 0x06064b50) {
      cdEntries = Number(view.getBigUint64(z64Off + 32, true));
      cdOffset = Number(view.getBigUint64(z64Off + 48, true));
    }
  }

  if (cdEntries > maxEntries) {
    const err = new Error(`ZIP entry limit exceeded (${cdEntries} > ${maxEntries})`);
    err.code = 'ZIP_BOMB_ENTRY_COUNT';
    throw err;
  }

  const entries = new Map(); // lowercased normalized path -> Uint8Array
  let pos = cdOffset;
  let cumulativeUncompressed = 0;

  for (let i = 0; i < cdEntries; i++) {
    if (pos + 46 > bytes.length || readU32(view, pos) !== 0x02014b50) {
      throw new Error('INVALID_ZIP_CENTRAL_DIR');
    }
    const method = readU16(view, pos + 10);
    const expectedCrc = readU32(view, pos + 16);
    let compSize = readU32(view, pos + 20);
    let uncompSize = readU32(view, pos + 24);
    const nameLen = readU16(view, pos + 28);
    const extraLen = readU16(view, pos + 30);
    const commentLen = readU16(view, pos + 32);
    let localHeaderOff = readU32(view, pos + 42);

    const rawName = TEXT_DECODER.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    const normName = normalizeZipPath(rawName);

    // Parse ZIP64 extra field if needed
    if (compSize === 0xffffffff || uncompSize === 0xffffffff || localHeaderOff === 0xffffffff) {
      let exPos = pos + 46 + nameLen;
      const exEnd = exPos + extraLen;
      while (exPos + 4 <= exEnd) {
        const tag = readU16(view, exPos);
        const sz = readU16(view, exPos + 2);
        if (tag === 0x0001) {
          let p64 = exPos + 4;
          if (uncompSize === 0xffffffff && p64 + 8 <= exEnd) {
            uncompSize = Number(view.getBigUint64(p64, true));
            p64 += 8;
          }
          if (compSize === 0xffffffff && p64 + 8 <= exEnd) {
            compSize = Number(view.getBigUint64(p64, true));
            p64 += 8;
          }
          if (localHeaderOff === 0xffffffff && p64 + 8 <= exEnd) {
            localHeaderOff = Number(view.getBigUint64(p64, true));
          }
          break;
        }
        exPos += 4 + sz;
      }
    }

    pos += 46 + nameLen + extraLen + commentLen;

    if (!normName || !isAllowedOoxmlPath(normName)) continue;
    const key = normName.toLowerCase();
    if (entries.has(key)) {
      const err = new Error(`Duplicate ZIP entry detected (${normName}): potential parser differential.`);
      err.code = 'DUPLICATE_ZIP_ENTRY';
      throw err;
    }

    if (uncompSize > maxTotalUncompressed || (compSize > 0 && uncompSize / compSize > maxRatio && uncompSize > 1024 * 1024)) {
      const err = new Error('ZIP_BOMB_RATIO_OR_SIZE_EXCEEDED');
      err.code = 'ZIP_BOMB_LIMIT_EXCEEDED';
      throw err;
    }

    if (localHeaderOff + 30 > bytes.length || readU32(view, localHeaderOff) !== 0x04034b50) {
      throw new Error('INVALID_ZIP_LOCAL_HEADER');
    }
    const lhNameLen = readU16(view, localHeaderOff + 26);
    const lhExtraLen = readU16(view, localHeaderOff + 28);
    const dataStart = localHeaderOff + 30 + lhNameLen + lhExtraLen;
    if (dataStart < 0 || dataStart + compSize > bytes.length) {
      throw new Error('INVALID_ZIP_ENTRY_BOUNDS');
    }
    const compData = bytes.subarray(dataStart, dataStart + compSize);

    let raw;
    if (method === 0) {
      if (uncompSize > 0 && compData.length !== uncompSize) {
        throw new Error('INVALID_ZIP_STORED_LENGTH');
      }
      raw = compData;
    } else if (method === 8) {
      const entryLimit = Math.min(maxEntryUncompressed, maxTotalUncompressed - cumulativeUncompressed);
      raw = await inflateRawWithLimit(compData, entryLimit, maxRatio);
    } else {
      throw new Error(`UNSUPPORTED_ZIP_METHOD_${method}`);
    }

    // Verify CRC-32 integrity (guards against corrupt or tampered ZIP streams)
    if (expectedCrc !== 0 && crc32(raw) !== expectedCrc) {
      const err = new Error(`ZIP CRC-32 mismatch on ${normName}`);
      err.code = 'ZIP_CRC_MISMATCH';
      throw err;
    }

    cumulativeUncompressed += raw.length;
    if (cumulativeUncompressed > maxTotalUncompressed) {
      const err = new Error('ZIP_BOMB_CUMULATIVE_SIZE_EXCEEDED');
      err.code = 'ZIP_BOMB_LIMIT_EXCEEDED';
      throw err;
    }

    entries.set(key, raw);
  }

  return entries;
}

function decodeXmlEntities(str) {
  if (!str || !str.includes('&')) return str;
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, ent) => {
    if (ent === 'amp') return '&';
    if (ent === 'lt') return '<';
    if (ent === 'gt') return '>';
    if (ent === 'quot') return '"';
    if (ent === 'apos') return "'";
    if (ent[0] === '#') {
      const code = ent[1] === 'x' || ent[1] === 'X'
        ? parseInt(ent.slice(2), 16)
        : parseInt(ent.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    }
    return _;
  });
}

function colLettersToIndex(letters) {
  if (!letters || letters.length > 4) return -1;
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    const ch = letters.charCodeAt(i);
    if (ch < 65 || ch > 90) return -1;
    idx = idx * 26 + (ch - 64);
  }
  return idx - 1;
}

function indexToColLetters(idx) {
  let n = idx + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function parseCellRef(ref) {
  const m = /^([A-Z]{1,4})(\d{1,7})$/i.exec(ref);
  if (!m) return null;
  const col = colLettersToIndex(m[1].toUpperCase());
  const row = parseInt(m[2], 10) - 1;
  if (col < 0 || row < 0) return null;
  return { col, row };
}

/**
 * Converts Excel serial date to ISO UTC timestamp string & Unix seconds.
 * Accounts for Windows 1900 Lotus leap-year bug (serial >= 60) and Mac 1904 epoch (+1462 days).
 */
export function excelSerialToDateIso(serial, is1904 = false) {
  if (!Number.isFinite(serial)) return null;
  let days = serial;
  let epochMs;
  if (is1904) {
    epochMs = Date.UTC(1904, 0, 1);
  } else {
    epochMs = Date.UTC(1899, 11, 30);
    if (days < 60) days += 1;
  }
  const ms = Math.round(epochMs + days * 86400000);
  if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) return null;
  return new Date(ms).toISOString();
}

function getAttr(attrs, name) {
  const re = new RegExp(`(?:^|\\s)(?:[a-z0-9_-]+:)?${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = re.exec(attrs);
  return m ? (m[1] !== undefined ? m[1] : m[2]) : null;
}

function parseSharedStrings(xml) {
  const out = [];
  // Handles self-closing <si/>, namespace prefixes <x:si>, and strips CJK phonetic ruby <rPh>...</rPh>
  const siRe = /<(?:[a-z0-9_-]+:)?si\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?si>)/gi;
  const rPhRe = /<(?:[a-z0-9_-]+:)?rPh\b[^>]*>[\s\S]*?<\/(?:[a-z0-9_-]+:)?rPh>/gi;
  const tRe = /<(?:[a-z0-9_-]+:)?t\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?t>)/gi;
  let m;
  while ((m = siRe.exec(xml)) !== null) {
    const inner = m[2];
    if (!inner) {
      out.push('');
      continue;
    }
    const cleanInner = inner.includes('rPh') ? inner.replace(rPhRe, '') : inner;
    let text = '';
    tRe.lastIndex = 0;
    let tm;
    while ((tm = tRe.exec(cleanInner)) !== null) {
      if (tm[1] !== undefined) text += decodeXmlEntities(tm[1]);
    }
    out.push(text);
  }
  return out;
}

function parseDateStyleIndices(stylesXml) {
  const dateStyleSet = new Set();
  const timeDurationStyleSet = new Set();
  if (!stylesXml) return { dateStyleSet, timeDurationStyleSet };

  // Builtin pure-date/datetime IDs (14-17, 22) vs pure time/duration IDs (18-21, 45-47)
  const builtinDateIds = new Set([14, 15, 16, 17, 22]);
  const builtinTimeIds = new Set([18, 19, 20, 21, 45, 46, 47]);
  const customDateIds = new Set();
  const customTimeIds = new Set();

  const numFmtTagRe = /<(?:[a-z0-9_-]+:)?numFmt\b([^>]*)\/?>/gi;
  let m;
  while ((m = numFmtTagRe.exec(stylesXml)) !== null) {
    const attrs = m[1];
    const idStr = getAttr(attrs, 'numFmtId');
    const codeStr = getAttr(attrs, 'formatCode');
    if (!idStr || codeStr === null) continue;
    const id = parseInt(idStr, 10);
    // Strip quoted literals, backslash-escaped literal chars (\i, \t, etc.), and bracket tokens (except elapsed [h]/[m]/[s])
    const decoded = decodeXmlEntities(codeStr);
    const hasElapsedTime = /\[(?:h+|m+|s+)\]/i.test(decoded);
    const stripped = decoded
      .replace(/"[^"]*"/g, '')
      .replace(/\\./g, '')
      .replace(/\[[^\]]*\]/g, '')
      .toLowerCase();
    const hasDateTok = /(?:y{2,4}|d{1,4})/.test(stripped);
    const hasTimeTok = hasElapsedTime || /(?:h{1,2}|s{1,2})/.test(stripped);
    if (hasDateTok) {
      customDateIds.add(id);
    } else if (hasTimeTok && !hasDateTok) {
      customTimeIds.add(id);
    }
  }

  const cellXfsMatch = /<(?:[a-z0-9_-]+:)?cellXfs\b[^>]*>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?cellXfs>/i.exec(stylesXml);
  if (cellXfsMatch) {
    const xfRe = /<(?:[a-z0-9_-]+:)?xf\b([^>]*)\/?>/gi;
    let idx = 0;
    let xm;
    while ((xm = xfRe.exec(cellXfsMatch[1])) !== null) {
      const idStr = getAttr(xm[1], 'numFmtId');
      if (idStr !== null) {
        const fid = parseInt(idStr, 10);
        if (builtinDateIds.has(fid) || customDateIds.has(fid)) {
          dateStyleSet.add(idx);
        } else if (builtinTimeIds.has(fid) || customTimeIds.has(fid)) {
          timeDurationStyleSet.add(idx);
        }
      }
      idx++;
    }
  }
  return { dateStyleSet, timeDurationStyleSet };
}

function parseWorkbookMeta(wbXml, relsXml, wbDir = 'xl') {
  const is1904 = /<(?:[a-z0-9_-]+:)?workbookPr\b[^>]*date1904\s*=\s*(?:"(?:1|true)"|'(?:1|true)')/i.test(wbXml);
  const relMap = new Map();
  if (relsXml) {
    const rRe = /<(?:[a-z0-9_-]+:)?Relationship\b([^>]*)\/?>/gi;
    let rm;
    while ((rm = rRe.exec(relsXml)) !== null) {
      const id = getAttr(rm[1], 'Id');
      const target = getAttr(rm[1], 'Target');
      if (id && target) {
        const resolved = resolveOoxmlRelativePath(wbDir, target);
        if (resolved) relMap.set(id, resolved.toLowerCase());
      }
    }
  }

  const sheets = [];
  const sRe = /<(?:[a-z0-9_-]+:)?sheet\b([^>]*)\/?>/gi;
  let sm;
  while ((sm = sRe.exec(wbXml)) !== null) {
    const attrs = sm[1];
    const nameStr = getAttr(attrs, 'name');
    const rid = getAttr(attrs, 'id');
    const state = getAttr(attrs, 'state');
    const name = nameStr ? decodeXmlEntities(nameStr) : `Sheet${sheets.length + 1}`;
    const path = (rid && relMap.get(rid)) || `xl/worksheets/sheet${sheets.length + 1}.xml`;
    const hidden = state === 'hidden' || state === 'veryHidden';
    sheets.push({ name, path: path.toLowerCase(), hidden });
  }
  return { is1904, sheets };
}

/**
 * Reads an .xlsx file (Uint8Array / ArrayBuffer) into structured rows with full OOXML diagnostics.
 */
export async function parseXlsx(inputBytes, options = {}) {
  const bytes = inputBytes instanceof Uint8Array ? inputBytes : new Uint8Array(inputBytes);
  const entries = await readOoxmlZipEntries(bytes, options);
  const maxRowsCap = options.maxRows ?? 250000;
  const maxColsCap = options.maxCols ?? 2000;

  // Locate workbook path via _rels/.rels if present, fallback to xl/workbook.xml
  let wbPath = 'xl/workbook.xml';
  if (entries.has('_rels/.rels')) {
    const rootRels = TEXT_DECODER.decode(entries.get('_rels/.rels'));
    const rRe = /<(?:[a-z0-9_-]+:)?Relationship\b([^>]*)\/?>/gi;
    let rm;
    while ((rm = rRe.exec(rootRels)) !== null) {
      const type = getAttr(rm[1], 'Type') || '';
      const target = getAttr(rm[1], 'Target');
      if (target && type.toLowerCase().includes('officedocument')) {
        const res = resolveOoxmlRelativePath('', target);
        if (res && entries.has(res.toLowerCase())) {
          wbPath = res.toLowerCase();
          break;
        }
      }
    }
  }

  const wbRaw = entries.get(wbPath);
  if (!wbRaw) throw new Error('INVALID_XLSX_NO_WORKBOOK');
  const wbXml = TEXT_DECODER.decode(wbRaw);
  const slashPos = wbPath.lastIndexOf('/');
  const wbDir = slashPos >= 0 ? wbPath.slice(0, slashPos) : '';
  const wbFile = slashPos >= 0 ? wbPath.slice(slashPos + 1) : wbPath;
  const relsPath = (wbDir ? `${wbDir}/_rels/${wbFile}.rels` : `_rels/${wbFile}.rels`).toLowerCase();
  const relsXml = entries.has(relsPath) ? TEXT_DECODER.decode(entries.get(relsPath)) : '';
  const { is1904, sheets } = parseWorkbookMeta(wbXml, relsXml, wbDir || 'xl');
  if (sheets.length === 0) throw new Error('INVALID_XLSX_NO_SHEETS');

  const visibleSheets = sheets.filter(s => !s.hidden);
  const chosen = options.sheetIndex != null
    ? sheets[options.sheetIndex]
    : (visibleSheets[0] || sheets[0]);
  if (!chosen || !entries.has(chosen.path)) {
    throw new Error(`XLSX_SHEET_NOT_FOUND_${chosen ? chosen.path : 'none'}`);
  }

  const sharedStrings = entries.has('xl/sharedstrings.xml')
    ? parseSharedStrings(TEXT_DECODER.decode(entries.get('xl/sharedstrings.xml')))
    : [];
  const { dateStyleSet, timeDurationStyleSet } = entries.has('xl/styles.xml')
    ? parseDateStyleIndices(TEXT_DECODER.decode(entries.get('xl/styles.xml')))
    : { dateStyleSet: new Set(), timeDurationStyleSet: new Set() };

  const sheetXml = TEXT_DECODER.decode(entries.get(chosen.path));

  // Parse mergeCells for header forward-fill (bounded against XFD banner OOM bombs!)
  const merges = [];
  const mergeRe = /<(?:[a-z0-9_-]+:)?mergeCell\b([^>]*)\/?>/gi;
  let mm;
  while ((mm = mergeRe.exec(sheetXml)) !== null) {
    const refStr = getAttr(mm[1], 'ref');
    if (!refStr) continue;
    const parts = refStr.split(':');
    if (parts.length !== 2) continue;
    const start = parseCellRef(parts[0]);
    const end = parseCellRef(parts[1]);
    if (start && end && start.row <= 2 && end.col < maxColsCap && (end.col - start.col) <= 200) {
      merges.push({ r1: start.row, c1: start.col, r2: end.row, c2: end.col });
    }
  }

  const rowsMap = new Map();
  let maxRow = -1;
  let maxCol = -1;
  let excelFormulaErrors = 0;

  // Scan <row> elements supporting self-closing <row r="2"/> and optional namespace prefixes
  const rowRe = /<(?:[a-z0-9_-]+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?row>)/gi;
  const cellRe = /<(?:[a-z0-9_-]+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?c>)/gi;
  const tInlineRe = /<(?:[a-z0-9_-]+:)?t\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?t>)/gi;
  const vRe = /<(?:[a-z0-9_-]+:)?v\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:[a-z0-9_-]+:)?v>)/i;
  let rowMatch;
  let fallbackRowIdx = 0;

  while ((rowMatch = rowRe.exec(sheetXml)) !== null) {
    const rAttr = getAttr(rowMatch[1], 'r');
    const rowIdx = rAttr ? (parseInt(rAttr, 10) - 1) : fallbackRowIdx;
    fallbackRowIdx = rowIdx + 1;
    const rowInner = rowMatch[2];
    if (!rowInner || rowIdx < 0 || rowIdx >= maxRowsCap) continue;
    const rowCells = new Map();

    cellRe.lastIndex = 0;
    let cMatch;
    let fallbackCol = 0;
    while ((cMatch = cellRe.exec(rowInner)) !== null) {
      const cAttrs = cMatch[1];
      const cInner = cMatch[2] || '';
      const refStr = getAttr(cAttrs, 'r');
      const parsedRef = refStr ? parseCellRef(refStr) : null;
      const colIdx = parsedRef ? parsedRef.col : fallbackCol;
      fallbackCol = colIdx + 1;
      if (colIdx < 0 || colIdx >= maxColsCap) continue;

      const type = getAttr(cAttrs, 't') || 'n';
      const sStr = getAttr(cAttrs, 's');
      const styleIdx = sStr !== null ? parseInt(sStr, 10) : -1;

      let val = '';
      if (type === 'e') {
        excelFormulaErrors++;
        val = '';
      } else if (type === 'inlineStr') {
        tInlineRe.lastIndex = 0;
        let tm;
        let acc = '';
        while ((tm = tInlineRe.exec(cInner)) !== null) {
          if (tm[1] !== undefined) acc += decodeXmlEntities(tm[1]);
        }
        val = acc;
      } else {
        const vM = vRe.exec(cInner);
        if (vM && vM[1] !== undefined) {
          const rawV = decodeXmlEntities(vM[1]);
          if (type === 's') {
            const si = parseInt(rawV, 10);
            val = (si >= 0 && si < sharedStrings.length) ? sharedStrings[si] : '';
          } else if (type === 'b') {
            val = rawV === '1' ? 'TRUE' : 'FALSE';
          } else if (type === 'str') {
            if (/^#(N\/A|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|NULL!)$/i.test(rawV.trim())) {
              excelFormulaErrors++;
              val = '';
            } else {
              val = rawV;
            }
          } else {
            const num = Number(rawV);
            if (Number.isFinite(num) && dateStyleSet.has(styleIdx)) {
              const iso = excelSerialToDateIso(num, is1904);
              val = iso || rawV;
            } else if (Number.isFinite(num) && timeDurationStyleSet.has(styleIdx) && num >= 0 && num < 2) {
              // Convert Excel pure time/duration fraction (e.g. mm:ss = 0.0023148 -> 200 seconds)
              val = String(Number((num * 86400).toFixed(3)));
            } else {
              val = rawV;
            }
          }
        }
      }

      if (val !== '' && val !== null) {
        rowCells.set(colIdx, String(val));
        if (colIdx > maxCol) maxCol = colIdx;
        if (rowIdx > maxRow) maxRow = rowIdx;
      }
    }
    if (rowCells.size > 0) rowsMap.set(rowIdx, rowCells);
  }

  // Forward-fill merged cells in top 3 header rows (bounded to actual maxColsCap)
  let mergedHeadersFilled = 0;
  for (const mg of merges) {
    if (mg.r1 <= 2) {
      const topRow = rowsMap.get(mg.r1);
      const topVal = topRow ? topRow.get(mg.c1) : undefined;
      if (topVal !== undefined && topVal !== '') {
        for (let r = mg.r1; r <= Math.min(mg.r2, 2); r++) {
          let targetRow = rowsMap.get(r);
          if (!targetRow) { targetRow = new Map(); rowsMap.set(r, targetRow); }
          for (let c = mg.c1; c <= mg.c2; c++) {
            if (!targetRow.has(c)) {
              targetRow.set(c, topVal);
              if (c > maxCol) maxCol = c;
              if (r > maxRow) maxRow = r;
              mergedHeadersFilled++;
            }
          }
        }
      }
    }
  }

  // Guard dense materialization against sparse-coordinate OOM bombs (e.g., 1 cell at XFD1048576)
  const colWidth = Math.max(0, maxCol + 1);
  if ((maxRow + 1) * colWidth > 25_000_000) {
    // Emit only populated rows in sorted order instead of allocating ghost rows
    const sortedKeys = Array.from(rowsMap.keys()).sort((a, b) => a - b);
    const rows = [];
    for (const r of sortedKeys) {
      const rMap = rowsMap.get(r);
      const arr = new Array(colWidth).fill('');
      for (const [c, v] of rMap.entries()) arr[c] = v;
      rows.push(arr);
    }
    return { rows, sheetName: chosen.name, sheetNames: sheets.map(s => s.name), is1904, excelFormulaErrors, mergedHeadersFilled };
  }

  const rows = [];
  for (let r = 0; r <= maxRow; r++) {
    const rMap = rowsMap.get(r);
    const arr = new Array(colWidth).fill('');
    if (rMap) {
      for (const [c, v] of rMap.entries()) arr[c] = v;
    }
    rows.push(arr);
  }

  return {
    rows,
    sheetName: chosen.name,
    sheetNames: sheets.map(s => s.name),
    is1904,
    excelFormulaErrors,
    mergedHeadersFilled
  };
}

// ============================================================================
// OOXML MULTI-SHEET STYLED .XLSX WRITER (0 DEPS, OWASP & EXCEL-LIMIT HARDENED)
// ============================================================================

function stripIllegalXml10(str) {
  // Remove illegal XML 1.0 control chars and lone UTF-16 surrogates
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < str.length ? str.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += str[i] + str[i + 1];
        i++;
      }
      continue;
    }
    if (code >= 0xdc00 && code <= 0xdfff) continue; // lone low surrogate
    if (
      code === 0x09 || code === 0x0a || code === 0x0d ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd)
    ) {
      out += str[i];
    }
  }
  return out;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function guardFormulaInjection(str) {
  if (!str) return str;
  // Exempt pure finite numeric literals (e.g. "-2", "-1.45", "+3") so negative data values are NOT corrupted!
  if (/^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(str.trim())) return str;
  // Guard leading tabs/CR/LF AND leading whitespace before formula trigger chars (=, +, -, @, fullwidth)
  if (/^[\t\r\n]|^[\s\u0000-\u0020]*[=+\-@＝＋－＠]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function sanitizeSheetName(name, usedNames) {
  let clean = String(name || 'Sheet')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, '')
    .replace(/[\\/*?:\[\]]/g, '_')
    .replace(/^'+|'+$/g, '')
    .trim();
  if (!clean) clean = 'Sheet';
  if (/^history$/i.test(clean)) clean = clean.slice(0, 26) + '_Data';
  if (clean.length > 31) clean = clean.slice(0, 31).replace(/^'+|'+$/g, '').trim() || 'Sheet';
  let candidate = clean;
  let suffix = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    const tag = `_${suffix++}`;
    candidate = clean.slice(0, 31 - tag.length) + tag;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

function buildStylesXml() {
  // Style 0: default | Style 1: BIVEC Navy header bold white | Style 2: soft amber flagged row | Style 3: 3-decimal float
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="10"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F2942"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><bottom style="thin"><color rgb="FFE2E8F0"/></bottom></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="4">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
    <xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
    <xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
</styleSheet>`;
}

function buildWorksheetXml(sheet, stats) {
  const rows = sheet.rows || [];
  const freezeHeader = sheet.freezeHeader !== false && rows.length > 0;
  const autoFilter = sheet.autoFilter !== false && rows.length > 1 && rows[0].length > 0;
  const highlightedRows = sheet.highlightedRows || null; // Set of 0-based row indices

  const parts = [];
  parts.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>');
  parts.push('<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">');

  if (freezeHeader) {
    parts.push('<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>');
  }

  // Column widths from sample of first 50 rows
  const numCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
  if (numCols > 0) {
    parts.push('<cols>');
    for (let c = 0; c < numCols; c++) {
      let maxLen = 10;
      const lim = Math.min(rows.length, 50);
      for (let r = 0; r < lim; r++) {
        const v = rows[r][c];
        if (v !== null && v !== undefined) {
          const l = String(v).length;
          if (l > maxLen) maxLen = l;
        }
      }
      const w = Math.min(42, Math.max(10, maxLen + 3));
      parts.push(`<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`);
    }
    parts.push('</cols>');
  }

  parts.push('<sheetData>');
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const rowNum = r + 1;
    const isHeader = r === 0 && sheet.styledHeader !== false;
    const isFlagged = highlightedRows && highlightedRows.has(r);
    const defaultStyle = isHeader ? 1 : (isFlagged ? 2 : 0);

    let rowXml = `<row r="${rowNum}">`;
    for (let c = 0; c < row.length; c++) {
      const val = row[c];
      if (val === null || val === undefined || val === '') continue;
      const ref = indexToColLetters(c) + rowNum;

      if (typeof val === 'number' && Number.isFinite(val)) {
        rowXml += `<c r="${ref}"${defaultStyle ? ` s="${defaultStyle}"` : ''}><v>${val}</v></c>`;
      } else if (typeof val === 'boolean') {
        rowXml += `<c r="${ref}" t="b"${defaultStyle ? ` s="${defaultStyle}"` : ''}><v>${val ? 1 : 0}</v></c>`;
      } else {
        let s = stripIllegalXml10(String(val));
        // Guard BOTH headers (Row 0) AND data rows BEFORE truncating to Excel's hard 32,767 char limit!
        const guarded = guardFormulaInjection(s);
        if (guarded !== s) {
          stats.formulaGuardedCells++;
          s = guarded;
        }
        if (s.length > 32767) {
          let cut = 32767;
          // Avoid splitting a UTF-16 surrogate pair
          const hiCode = s.charCodeAt(cut - 1);
          if (hiCode >= 0xd800 && hiCode <= 0xdbff) cut--;
          s = s.slice(0, cut);
          stats.truncatedCells++;
        }
        const escaped = escapeXml(s);
        const spaceAttr = (/^\s|\s$/.test(s) || s.includes('\n')) ? ' xml:space="preserve"' : '';
        rowXml += `<c r="${ref}" t="inlineStr"${defaultStyle ? ` s="${defaultStyle}"` : ''}><is><t${spaceAttr}>${escaped}</t></is></c>`;
      }
    }
    rowXml += '</row>';
    parts.push(rowXml);
  }
  parts.push('</sheetData>');

  if (autoFilter && numCols > 0) {
    parts.push(`<autoFilter ref="A1:${indexToColLetters(numCols - 1)}${rows.length}"/>`);
  }
  parts.push('</worksheet>');
  return parts.join('');
}

async function buildZipArchive(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = TEXT_ENCODER.encode(file.name);
    const rawBytes = typeof file.content === 'string'
      ? TEXT_ENCODER.encode(file.content)
      : file.content;
    const crc = crc32(rawBytes);
    const { method: zipMethod, data: compBytes } = await deflateRawOrStore(rawBytes);

    // Local file header (30 + nameLen)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lhv = new DataView(lh.buffer);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true);       // version needed 2.0
    lhv.setUint16(6, 0x0800, true);   // UTF-8 filename flag
    lhv.setUint16(8, zipMethod, true); // 8=deflate, 0=STORE fallback
    lhv.setUint16(10, 0, true);
    lhv.setUint16(12, 0x5999, true);  // fixed deterministic DOS date
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, compBytes.length, true);
    lhv.setUint32(22, rawBytes.length, true);
    lhv.setUint16(26, nameBytes.length, true);
    lhv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, compBytes);

    // Central directory header (46 + nameLen)
    const ch = new Uint8Array(46 + nameBytes.length);
    const chv = new DataView(ch.buffer);
    chv.setUint32(0, 0x02014b50, true);
    chv.setUint16(4, 20, true);
    chv.setUint16(6, 20, true);
    chv.setUint16(8, 0x0800, true);
    chv.setUint16(10, zipMethod, true);
    chv.setUint16(12, 0, true);
    chv.setUint16(14, 0x5999, true);
    chv.setUint32(16, crc, true);
    chv.setUint32(20, compBytes.length, true);
    chv.setUint32(24, rawBytes.length, true);
    chv.setUint16(28, nameBytes.length, true);
    chv.setUint16(30, 0, true);
    chv.setUint16(32, 0, true);
    chv.setUint16(34, 0, true);
    chv.setUint16(36, 0, true);
    chv.setUint32(38, 0, true);
    chv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + compBytes.length;
  }

  let cdSize = 0;
  for (const c of centralParts) cdSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + cdSize + 22;
  const out = new Uint8Array(totalLen);
  let p = 0;
  for (const part of localParts) { out.set(part, p); p += part.length; }
  for (const part of centralParts) { out.set(part, p); p += part.length; }
  out.set(eocd, p);
  return out;
}

/**
 * Generates a styled, multi-sheet .xlsx Uint8Array (0 dependencies, OWASP & Excel-safe).
 * sheets: [{ name, rows: any[][], freezeHeader?, autoFilter?, highlightedRows?: Set<number> }]
 */
export async function buildXlsx(sheets) {
  const usedNames = new Set();
  const cleanSheets = sheets.map(s => ({
    ...s,
    safeName: sanitizeSheetName(s.name, usedNames)
  }));

  const stats = { truncatedCells: 0, formulaGuardedCells: 0 };
  const files = [];

  const overrides = cleanSheets.map((_, i) =>
    `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
  ).join('');

  files.push({
    name: '[Content_Types].xml',
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${overrides}
</Types>`
  });

  files.push({
    name: '_rels/.rels',
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  });

  const wbSheetsXml = cleanSheets.map((s, i) =>
    `<sheet name="${escapeXml(s.safeName)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
  ).join('');

  files.push({
    name: 'xl/workbook.xml',
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${wbSheetsXml}</sheets>
</workbook>`
  });

  const wbRelsXml = cleanSheets.map((_, i) =>
    `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
  ).join('') + `<Relationship Id="rId${cleanSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`;

  files.push({
    name: 'xl/_rels/workbook.xml.rels',
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${wbRelsXml}</Relationships>`
  });

  files.push({ name: 'xl/styles.xml', content: buildStylesXml() });

  for (let i = 0; i < cleanSheets.length; i++) {
    files.push({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      content: buildWorksheetXml(cleanSheets[i], stats)
    });
  }

  const bytes = await buildZipArchive(files);
  return { bytes, stats };
}

/* BIVEC Studio v27.0 — Universal Zero-Upload Browser File Parser (.sav/.zsav, .xlsx, .csv/.tsv, .docx, .txt, SVG Boomerang) + Native SPSS .sav Writer */
(function (global) {
  "use strict";

  const MAX_ROWS = 100000;
  const MAX_COLS = 300;
  const MAX_INFLATED = 64 * 1024 * 1024;
  const SENTINEL_CODES = new Set([-9, -99, -999, 99, 999, 9999]);

  // ---------- Utility: Native DEFLATE-RAW / ZLIB Decompression ----------
  async function inflateBytes(u8, format) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Tu navegador no soporta DecompressionStream para archivos comprimidos (.xlsx/.zsav). Actualiza el navegador o exporta tu tabla como .csv.");
    }
    const ds = new DecompressionStream(format || "deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    const reader = ds.readable.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_INFLATED) throw new Error("Inflated file exceeds 64 MB safety limit");
      chunks.push(value);
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) { out.set(c, off); off += c.byteLength; }
    return out;
  }

  // ---------- Minimal Pure-JS ZIP Reader (STORE=0 + DEFLATE=8) ----------
  async function readZipEntries(arrayBuffer) {
    const u8 = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    // Find End of Central Directory (0x06054b50)
    let eocd = -1;
    const minOff = Math.max(0, u8.length - 65557);
    for (let i = u8.length - 22; i >= minOff; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Invalid ZIP archive");
    const cdCount = dv.getUint16(eocd + 10, true);
    if (cdCount > 4096) throw new Error("ZIP archive exceeds maximum entry limit");
    const cdOffset = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder("utf-8");
    const map = new Map();
    let ptr = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (ptr + 46 > u8.length || dv.getUint32(ptr, true) !== 0x02014b50) break;
      const compMethod = dv.getUint16(ptr + 10, true);
      const compSize = dv.getUint32(ptr + 20, true);
      const nameLen = dv.getUint16(ptr + 28, true);
      const extraLen = dv.getUint16(ptr + 30, true);
      const commLen = dv.getUint16(ptr + 32, true);
      const localOff = dv.getUint32(ptr + 42, true);
      if (ptr + 46 + nameLen > u8.length) break;
      const name = dec.decode(u8.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commLen;
      if (name.endsWith("/")) continue;
      if (localOff + 30 > u8.length || dv.getUint32(localOff, true) !== 0x04034b50) continue;
      const lNameLen = dv.getUint16(localOff + 26, true);
      const lExtraLen = dv.getUint16(localOff + 28, true);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      if (dataStart < 0 || compSize < 0 || dataStart + compSize > u8.length) continue;
      const raw = u8.subarray(dataStart, dataStart + compSize);
      map.set(name, {
        name,
        compMethod,
        getBytes: async () => {
          if (compMethod === 0) return raw;
          if (compMethod === 8) return await inflateBytes(raw, "deflate-raw");
          throw new Error("Unsupported ZIP compression method: " + compMethod);
        },
        getText: async () => {
          const b = compMethod === 0 ? raw : await inflateBytes(raw, "deflate-raw");
          return dec.decode(b);
        }
      });
    }
    return map;
  }

  // ---------- Number & Locale Normalization (5 Languages: ES, EN, PT, FR, DE) ----------
  const MISSING_STR_RE = /^(na|n\/a|n\/d|s\/d|nan|null|none|missing|dk|unk|unknown|nr|n\/r|ns\/nr|ns-nr|sin dato|sin respuesta|no responde|no sabe|prefiero no responder|prefer not to say|n[aã]o sabe|sem dado|sem resposta|n[aã]o informado|n[aã]o respondeu|ne sait pas|nsp|sans r[eé]ponse|sans objet|non renseign[eé]|keine angabe|k\.a\.|wei[sß] nicht|fehlt|unbekannt|\.|--|-|—|#n\/a|#value!|#div\/0!|#ref!|#name\?|#num!|#null!)$/i;
  const TRAILING_UNIT_RE = /^([+-]?\s*(?:(?:us|mx|co|cl|ar)?\$|s\/|€|£|¥)?\s*\d(?:[\d.,]+(?:\s+[\d.,]+)*)?(?:[eE][+-]?\d+)?)\s*(%|años?|anos?|yrs?|years?|mes(?:es)?|months?|d[ií]as?|days?|kg|mg\/dl|mmol\/l|mmhg|g\/dl|g|cm|mm|m|l\/min|ml|hrs?|h|min|seg|s|pts?|puntos?|bpm|lpm|°c|°f)?$/i;
  const SUMMARY_ROW_RE = /^(total|totales|subtotal|sub-total|promedio|promedios|media|mean|average|sum|suma|resumen|general|global|grand\s+total|n\s*=\s*\d*)$/i;

  function normalizeUnicodeNumChars(raw) {
    return String(raw == null ? "" : raw)
      .replace(/[\uFF10-\uFF19]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/\uFF0E/g, ".")
      .replace(/\uFF0C/g, ",")
      .replace(/\uFF0B/g, "+")
      .replace(/[\uFF0D\u2212\u2013\u2014]/g, "-")
      .replace(/[\u00A0\u202F]/g, " ");
  }

  function cleanNumericToken(v) {
    let s = normalizeUnicodeNumChars(v).trim();
    if (!s || MISSING_STR_RE.test(s)) return "";
    if (/^\d{1,4}[-\/\.]\d{1,2}[-\/\.]\d{2,4}/.test(s) || /^\+\d{8,}/.test(s.replace(/[\s\-()]/g, ""))) return "";
    const um = TRAILING_UNIT_RE.exec(s);
    if (um) s = um[1];
    s = s.replace(/^(?:(?:us|mx|co|cl|ar)?\$|s\/|€|£|¥)/i, "").replace(/%$/, "").replace(/\s+/g, "");
    return s;
  }

  function inferColumnDecimalMode(rows, col, delimiter) {
    let commaDec = 0, dotDec = 0, comma3 = 0, dot3 = 0, comma3BigOrRound = 0, dot3BigOrRound = 0, plainLargeInts = 0;
    const lim = Math.min(rows.length, 600);
    for (let i = 0; i < lim; i++) {
      const raw = rows[i][col];
      if (raw == null || typeof raw === "number") continue;
      const s = cleanNumericToken(raw);
      if (!s) continue;
      if (/^[+-]?\d+,\d+[eE][+-]?\d+$/.test(s) || /^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) { commaDec += 3; continue; }
      if (/^[+-]?\d+\.\d+[eE][+-]?\d+$/.test(s) || /^[+-]?\d{1,3}(,\d{3})+\.\d+$/.test(s)) { dotDec += 3; continue; }
      if (/^[+-]?\d{1,3}(\.\d{3}){2,}$/.test(s)) { commaDec += 2; continue; } // e.g. 1.000.000
      if (/^[+-]?\d{1,3}(,\d{3}){2,}$/.test(s)) { dotDec += 2; continue; }   // e.g. 1,000,000
      if (/^[+-]?0?,\d+$/.test(s)) { commaDec += 2; continue; }               // 0,234 or ,234 is ALWAYS decimal
      if (/^[+-]?0?\.\d+$/.test(s)) { dotDec += 2; continue; }                // 0.234 or .234 is ALWAYS decimal
      if (/^[+-]?\d+,\d{1,2}$/.test(s) || /^[+-]?\d+,\d{4,}$/.test(s)) { commaDec++; continue; }
      if (/^[+-]?\d+\.\d{1,2}$/.test(s) || /^[+-]?\d+\.\d{4,}$/.test(s)) { dotDec++; continue; }
      if (/^[+-]?\d{1,3},\d{3}$/.test(s)) {
        comma3++;
        const parts = s.replace(/^[+-]/, "").split(",");
        if (Number(parts[0]) >= 10 || /00$/.test(parts[1])) comma3BigOrRound++;
        continue;
      }
      if (/^[+-]?\d{1,3}\.\d{3}$/.test(s)) {
        dot3++;
        const parts = s.replace(/^[+-]/, "").split(".");
        if (Number(parts[0]) >= 10 || /00$/.test(parts[1])) dot3BigOrRound++;
        continue;
      }
      if (/^[+-]?\d{3,}$/.test(s)) { plainLargeInts++; }
    }
    if (commaDec > dotDec) return "comma";
    if (dotDec > commaDec) return "dot";
    if (delimiter === ";") return "comma";
    if (comma3 > 0 && dot3 === 0 && (comma3BigOrRound === comma3 || plainLargeInts > 0)) return "dot";
    if (dot3 > 0 && comma3 === 0 && (dot3BigOrRound === dot3 && plainLargeInts > 0)) return "comma";
    return "auto";
  }

  function parseLocaleNumber(v, decimalMode) {
    if (v === null || v === undefined) return NaN;
    if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
    let s = cleanNumericToken(v);
    if (!s) return NaN;
    const mode = decimalMode || "auto";
    // Leading decimal comma/dot (",78" -> "0.78", "-,78" -> "-0.78") from SPSS/AMOS/APA tables
    if (/^[+-]?,\d+$/.test(s)) {
      s = s.replace(",", "0.");
    } else if (/^[+-]?\.\d+$/.test(s)) {
      s = s.replace(".", "0.");
    } else if (/^[+-]?\d+,\d+[eE][+-]?\d+$/.test(s)) {
      // Unambiguous scientific notation with European decimal comma: e.g. "1,2e-4"
      s = s.replace(",", ".");
    } else if (/^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) {
      // European thousands + decimal comma: 1.234,56
      s = s.replace(/\./g, "").replace(",", ".");
    } else if (/^[+-]?\d{1,3}(,\d{3})+\.\d+$/.test(s)) {
      // Anglo thousands + decimal dot: 1,234.56
      s = s.replace(/,/g, "");
    } else if (/^[+-]?\d{1,3}(,\d{3}){2,}$/.test(s)) {
      // Multiple comma-thousands groups: 1,000,000
      s = s.replace(/,/g, "");
    } else if (/^[+-]?\d{1,3}(\.\d{3}){2,}$/.test(s)) {
      // Multiple dot-thousands groups: 1.000.000
      s = s.replace(/\./g, "");
    } else if (/^[+-]?0,\d+$/.test(s)) {
      // Leading zero before comma is always decimal (never thousands)
      s = s.replace(",", ".");
    } else if (/^[+-]?\d{1,3},\d{3}$/.test(s)) {
      // Ambiguous 3-digit comma (e.g. "1,234"): obey column decimalMode
      s = (mode === "dot") ? s.replace(/,/g, "") : s.replace(",", ".");
    } else if (/^[+-]?\d{1,3}\.\d{3}$/.test(s)) {
      // Ambiguous 3-digit dot (e.g. "1.234"): obey column decimalMode
      s = (mode === "comma") ? s.replace(/\./g, "") : s;
    } else if (/^[+-]?\d+,\d+$/.test(s)) {
      s = s.replace(",", ".");
    }
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function extractUnitToken(v) {
    const s = normalizeUnicodeNumChars(v).trim();
    const m = TRAILING_UNIT_RE.exec(s);
    return (m && m[2]) ? m[2].trim() : "";
  }

  // ---------- Header & Summary Row Helpers (Shared by CSV & XLSX) ----------
  function dedupeHeaders(rawH) {
    const used = new Set();
    return rawH.slice(0, MAX_COLS).map((h, idx) => {
      let base = String(h == null ? "" : h).replace(/[\u00A0\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
      if (!base) base = "V" + (idx + 1);
      if (base === "__proto__" || base === "constructor" || base === "prototype") base = "col_" + base;
      let cand = base;
      let k = 2;
      while (used.has(cand)) { cand = base + "_" + (k++); }
      used.add(cand);
      return cand;
    });
  }

  function detectHeaderRowIdx(grid) {
    if (!grid || grid.length < 2) return 0;
    const countNE = (arr) => arr ? arr.filter(v => v !== undefined && String(v).trim() !== "").length : 0;
    const probeMax = Math.min(8, grid.length);
    const widths = [];
    for (let i = 0; i < Math.min(20, grid.length); i++) widths.push(countNE(grid[i]));
    const maxW = Math.max(...widths);
    if (maxW <= 1) return 0;
    const minTarget = Math.max(2, Math.ceil(maxW * 0.6));
    for (let r = 0; r < probeMax; r++) {
      const arr = grid[r];
      const w = countNE(arr);
      if (w < minTarget) continue;
      // Check that row looks mostly like header strings (not mostly numeric data)
      const nonEmpty = arr.filter(v => v !== undefined && String(v).trim() !== "").map(v => String(v).trim());
      const numCnt = nonEmpty.filter(v => Number.isFinite(parseLocaleNumber(v))).length;
      if (numCnt / nonEmpty.length <= 0.45) return r;
    }
    return 0;
  }

  function stripTrailingSummaryRows(dataRows, columns) {
    let skipped = 0;
    while (dataRows.length > 2) {
      const last = dataRows[dataRows.length - 1];
      let firstVal = "";
      for (let c = 0; c < columns.length; c++) {
        const s = String(last[columns[c]] == null ? "" : last[columns[c]]).trim();
        if (s) { firstVal = s; break; }
      }
      if (SUMMARY_ROW_RE.test(firstVal)) {
        dataRows.pop();
        skipped++;
      } else {
        break;
      }
    }
    return skipped;
  }

  // ---------- CSV / TSV / Paste Parser (Quote-Aware & Preamble-Safe) ----------
  function splitLogicalRecords(text, maxRecs) {
    const recs = [];
    let cur = "", inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQ && text[i + 1] === '"') { cur += '""'; i++; }
        else { inQ = !inQ; cur += ch; }
      } else if (!inQ && (ch === "\n" || ch === "\r")) {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        if (cur.trim()) {
          recs.push(cur);
          if (recs.length >= maxRecs) break;
        }
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim() && recs.length < maxRecs) recs.push(cur);
    return recs;
  }

  function detectDelimiter(text) {
    const sample = splitLogicalRecords(text, 16);
    if (!sample.length) return ",";
    const candidates = ["\t", ";", ",", "|"];
    let best = ",", bestScore = -1;
    for (const sep of candidates) {
      const counts = sample.map(rec => {
        let c = 0, inQ = false;
        for (let i = 0; i < rec.length; i++) {
          const ch = rec[i];
          if (ch === '"') {
            if (inQ && rec[i + 1] === '"') i++;
            else inQ = !inQ;
          } else if (!inQ && ch === sep) {
            c++;
          }
        }
        return c;
      });
      // Ignore top 1-3 preamble banner lines with 0 delimiters when computing consistency
      const nonZero = counts.filter(c => c > 0);
      if (!nonZero.length) continue;
      const minC = Math.min(...nonZero), maxC = Math.max(...nonZero);
      const modeFreq = nonZero.filter(c => c === maxC).length;
      const consistency = minC === maxC ? 3.0 : (1.2 / (1 + maxC - minC)) * (0.5 + modeFreq / nonZero.length);
      const score = (maxC + 0.5) * consistency * (nonZero.length / sample.length) + (sep === "\t" ? 0.35 : 0);
      if (score > bestScore) { bestScore = score; best = sep; }
    }
    return best;
  }

  function parseDelimitedText(text, forcedDelim) {
    let clean = String(text || "").replace(/^\uFEFF/, "");
    const sepDir = /^sep="?([;,\t|])"?[ \t]*(?:\r\n|\r|\n)/i.exec(clean);
    if (sepDir) {
      if (!forcedDelim) forcedDelim = sepDir[1];
      clean = clean.slice(sepDir[0].length);
    }
    const delim = (typeof forcedDelim === "string" && forcedDelim.length) ? forcedDelim : detectDelimiter(clean);
    const rows = [];
    let row = [], field = "", inQ = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQ) {
        if (ch === '"') {
          if (clean[i + 1] === '"') { field += '"'; i++; }
          else inQ = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') { inQ = true; }
        else if (ch === delim) { row.push(field); field = ""; }
        else if (ch === "\n") {
          row.push(field); field = "";
          if (row.some(c => c.trim() !== "")) rows.push(row);
          row = [];
          if (rows.length > MAX_ROWS + 8) break;
        } else if (ch === "\r") {
          continue;
        } else {
          field += ch;
        }
      }
    }
    row.push(field);
    if (row.some(c => c.trim() !== "")) rows.push(row);
    if (!rows.length) return { columns: [], rows: [], meta: { source: "csv", delimiter: delim } };

    const headerRowIdx = detectHeaderRowIdx(rows);
    const truncatedCols = (rows[headerRowIdx] && rows[headerRowIdx].length > MAX_COLS);
    const columns = dedupeHeaders(rows[headerRowIdx]);

    const dataRows = [];
    let truncatedRows = rows.length > MAX_ROWS + 8;
    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const arr = rows[r];
      const obj = Object.create(null);
      let anyNonEmpty = false;
      for (let c = 0; c < columns.length; c++) {
        const rawVal = arr[c] !== undefined ? String(arr[c]).replace(/\u00A0/g, " ").trim() : "";
        if (rawVal) anyNonEmpty = true;
        obj[columns[c]] = rawVal;
      }
      if (anyNonEmpty) {
        if (dataRows.length >= MAX_ROWS) { truncatedRows = true; break; }
        dataRows.push(obj);
      }
    }
    const skippedSummaryRows = stripTrailingSummaryRows(dataRows, columns);
    return buildDatasetObject(columns, dataRows, {
      source: "csv",
      delimiter: delim,
      preambleSkipped: headerRowIdx,
      skippedSummaryRows,
      truncatedRows,
      truncatedCols
    });
  }

  // ---------- Pure-JS .xlsx Multi-Sheet Parser ----------
  function colLettersToIndex(ref) {
    const m = /^([A-Z]+)/i.exec(ref || "");
    if (!m) return -1;
    let idx = 0;
    const letters = m[1].toUpperCase();
    for (let i = 0; i < letters.length; i++) idx = idx * 26 + (letters.charCodeAt(i) - 64);
    return idx - 1;
  }

  function safeFromCodePoint(cp) {
    if (!Number.isInteger(cp) || cp < 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return "";
    return String.fromCodePoint(cp);
  }

  function decodeXmlEntities(s) {
    return String(s || "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
      .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => safeFromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, d) => safeFromCodePoint(parseInt(d, 10)))
      .replace(/&amp;/g, "&");
  }

  function getXmlAttr(attrs, name) {
    const re = new RegExp(`(?:^|\\s)${name}="([^"]*)"`, "i");
    const m = re.exec(attrs || "");
    return m ? decodeXmlEntities(m[1]) : "";
  }

  async function parseXlsxBuffer(arrayBuffer, sheetIndex) {
    const entries = await readZipEntries(arrayBuffer);
    // Parse sharedStrings.xml if present (strip phonetic <rPh> blocks)
    const sharedStrings = [];
    const ssEntry = entries.get("xl/sharedStrings.xml");
    if (ssEntry) {
      const xml = await ssEntry.getText();
      const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
      let m;
      while ((m = siRe.exec(xml))) {
        const inner = m[1].replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
        let txt = "";
        const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let tm;
        while ((tm = tRe.exec(inner))) txt += decodeXmlEntities(tm[1]);
        sharedStrings.push(txt);
      }
    }

    // Parse workbook.xml + rels order-independently
    const sheets = [];
    const wbEntry = entries.get("xl/workbook.xml");
    const relsEntry = entries.get("xl/_rels/workbook.xml.rels");
    const ridMap = new Map();
    if (relsEntry) {
      const rxml = await relsEntry.getText();
      const rRe = /<Relationship\b([^>]*)\/?>/g;
      let rm;
      while ((rm = rRe.exec(rxml))) {
        const id = getXmlAttr(rm[1], "Id");
        let tgt = getXmlAttr(rm[1], "Target").replace(/^\/+/, "");
        if (id && tgt) {
          if (!tgt.startsWith("xl/")) tgt = "xl/" + tgt;
          ridMap.set(id, tgt);
        }
      }
    }
    if (wbEntry) {
      const wxml = await wbEntry.getText();
      const sRe = /<sheet\b([^>]*)\/?>/g;
      let sm;
      while ((sm = sRe.exec(wxml))) {
        const name = getXmlAttr(sm[1], "name");
        const rid = getXmlAttr(sm[1], "r:id");
        const spath = ridMap.get(rid);
        if (spath && entries.has(spath)) sheets.push({ name: name || spath, path: spath });
      }
    }
    if (!sheets.length) {
      for (const k of entries.keys()) {
        if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)) sheets.push({ name: k.split("/").pop(), path: k });
      }
      sheets.sort((a, b) => a.path.localeCompare(b.path));
    }
    if (!sheets.length) throw new Error("No worksheets found in .xlsx file");
    const idxNum = Number(sheetIndex);
    const selIdx = Number.isFinite(idxNum) ? Math.max(0, Math.min(sheets.length - 1, idxNum)) : 0;
    const sheetXml = await entries.get(sheets[selIdx].path).getText();

    const grid = [];
    const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
    let rMatch;
    let maxCol = 0;
    while ((rMatch = rowRe.exec(sheetXml))) {
      const rowArr = [];
      // Match self-closing empty cells first so they never swallow the next cell!
      const cellRe = /<c\b([^>]*)\/>|<c\b([^>]*)>([\s\S]*?)<\/c>/g;
      let cMatch;
      let seqCol = 0;
      while ((cMatch = cellRe.exec(rMatch[1]))) {
        const isSelfClosing = cMatch[1] !== undefined;
        const attrs = isSelfClosing ? cMatch[1] : cMatch[2];
        const body = isSelfClosing ? "" : cMatch[3];
        const refVal = getXmlAttr(attrs, "r");
        const colIdx = refVal ? colLettersToIndex(refVal) : seqCol;
        seqCol = colIdx + 1;
        if (isSelfClosing || colIdx < 0 || colIdx >= MAX_COLS) continue;
        const t = getXmlAttr(attrs, "t");
        let val = "";
        if (t === "s") {
          const vm = /<v>([\s\S]*?)<\/v>/.exec(body);
          const si = vm ? parseInt(vm[1], 10) : -1;
          val = (si >= 0 && si < sharedStrings.length) ? sharedStrings[si] : "";
        } else if (t === "inlineStr") {
          const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
          let tm;
          while ((tm = tRe.exec(body))) val += decodeXmlEntities(tm[1]);
        } else if (t === "b") {
          const vm = /<v>([\s\S]*?)<\/v>/.exec(body);
          val = vm && vm[1] === "1" ? "1" : "0";
        } else if (t === "e") {
          val = ""; // Formula error cell (#REF!, #DIV/0!, etc.) -> treat as missing
        } else {
          const vm = /<v>([\s\S]*?)<\/v>/.exec(body);
          val = vm ? decodeXmlEntities(vm[1]) : "";
        }
        rowArr[colIdx] = String(val).replace(/\u00A0/g, " ").trim();
        if (colIdx + 1 > maxCol) maxCol = colIdx + 1;
      }
      if (rowArr.some(v => v !== undefined && v !== "")) grid.push(rowArr);
      if (grid.length > MAX_ROWS + 8) break;
    }
    if (!grid.length) throw new Error("Selected worksheet is empty");
    const headerRowIdx = detectHeaderRowIdx(grid);
    const rawHeaders = [];
    for (let c = 0; c < maxCol; c++) rawHeaders.push((grid[headerRowIdx] && grid[headerRowIdx][c]) || "");
    const columns = dedupeHeaders(rawHeaders);

    const dataRows = [];
    for (let r = headerRowIdx + 1; r < grid.length; r++) {
      const obj = Object.create(null);
      let anyNonEmpty = false;
      for (let c = 0; c < columns.length; c++) {
        const v = grid[r][c] !== undefined ? grid[r][c] : "";
        if (v) anyNonEmpty = true;
        obj[columns[c]] = v;
      }
      if (anyNonEmpty) dataRows.push(obj);
      if (dataRows.length >= MAX_ROWS) break;
    }
    const skippedSummaryRows = stripTrailingSummaryRows(dataRows, columns);
    return buildDatasetObject(columns, dataRows, {
      source: "xlsx",
      sheetNames: sheets.map(s => s.name),
      activeSheet: selIdx,
      multiSheetWarning: sheets.length > 1,
      preambleSkipped: headerRowIdx,
      skippedSummaryRows,
      truncatedRows: grid.length > MAX_ROWS + 8 || dataRows.length >= MAX_ROWS,
      truncatedCols: maxCol >= MAX_COLS
    });
  }

  // ---------- Pure-JS .docx Text Extractor (for IRaMuTeQ / Reinert) ----------
  async function parseDocxText(arrayBuffer) {
    const entries = await readZipEntries(arrayBuffer);
    const docEntry = entries.get("word/document.xml");
    if (!docEntry) throw new Error("Invalid .docx file (missing word/document.xml)");
    const xml = await docEntry.getText();
    const paras = [];
    const pRe = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
    let pm;
    while ((pm = pRe.exec(xml))) {
      let line = "";
      const tRe = /<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g;
      let tm;
      while ((tm = tRe.exec(pm[1]))) line += decodeXmlEntities(tm[1]);
      line = line.trim();
      if (line) paras.push(line);
    }
    return paras.join("\n");
  }

  // ---------- Pure-JS Binary SPSS .sav / .zsav Reader ($FL2 / $FL3) ----------
  async function parseSpssSavBuffer(arrayBuffer) {
    const u8 = new Uint8Array(arrayBuffer);
    if (u8.length < 176) {
      throw new Error("Truncated or invalid SPSS .sav/.zsav file (header shorter than 176 bytes).");
    }
    const dv = new DataView(arrayBuffer);
    const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
    if (magic !== "$FL2" && magic !== "$FL3") {
      throw new Error("Not a valid SPSS .sav/.zsav binary file (expected $FL2 or $FL3)");
    }
    // Endianness check via layout_code at offset 64 (expected 2 or 3)
    const leLayout = dv.getInt32(64, true);
    const littleEndian = (leLayout === 2 || leLayout === 3);
    const rI32 = (off) => {
      if (off < 0 || off + 4 > u8.length) throw new Error("Truncated or corrupt SPSS .sav/.zsav binary record.");
      return dv.getInt32(off, littleEndian);
    };
    const rF64 = (off) => {
      if (off < 0 || off + 8 > u8.length) throw new Error("Truncated or corrupt SPSS .sav/.zsav binary record.");
      return dv.getFloat64(off, littleEndian);
    };
    const rI64 = (off) => {
      if (off < 0 || off + 8 > u8.length) throw new Error("Truncated or corrupt SPSS .sav/.zsav binary record.");
      return Number(dv.getBigInt64(off, littleEndian));
    };

    const nominalCaseSize = rI32(68);
    const compression = rI32(72); // 0=none, 1=bytecode RLE, 2=zlib ($FL3)
    const ncasesHeader = rI32(80);
    const bias = rF64(84);
    let pos = 176;

    const slots = []; // 1 slot per 8-byte element in case record
    const vars = [];  // logical variables (ignoring string continuation slots type=-1)
    const valueLabelsList = [];
    let sysmisVal = -1.7976931348623157e+308;
    let encoding = "utf-8";
    const longNameMap = new Map();
    const displayParams = [];

    const readAscii = (start, len) => {
      if (start < 0 || len < 0 || start + len > u8.length) throw new Error("Truncated or corrupt SPSS .sav/.zsav string.");
      let s = "";
      for (let i = 0; i < len; i++) {
        const b = u8[start + i];
        if (b !== 0) s += String.fromCharCode(b);
      }
      return s.trim();
    };

    const decodeBytes = (bytes) => {
      try { return new TextDecoder(encoding).decode(bytes).replace(/\0+$/, "").trim(); }
      catch { return new TextDecoder("latin1").decode(bytes).replace(/\0+$/, "").trim(); }
    };

    // Walk dictionary records until recType === 999
    while (pos + 4 <= u8.length) {
      const recType = rI32(pos);
      pos += 4;
      if (recType === 2) {
        const type = rI32(pos); pos += 4;
        const hasVarLabel = rI32(pos); pos += 4;
        const nMissing = rI32(pos); pos += 4;
        pos += 8; // print & write formats
        const shortName = readAscii(pos, 8); pos += 8;
        let label = "";
        if (hasVarLabel === 1) {
          const lLen = rI32(pos); pos += 4;
          if (lLen < 0 || pos + lLen > u8.length) throw new Error("Corrupt SPSS variable label length.");
          const pad = (4 - (lLen % 4)) % 4;
          label = decodeBytes(u8.subarray(pos, pos + lLen));
          pos += lLen + pad;
        }
        const missingVals = [];
        let missingRange = null;
        if (nMissing !== 0) {
          const cnt = Math.abs(nMissing);
          if (cnt > 3) throw new Error("Corrupt SPSS missing value count.");
          const rawM = [];
          for (let k = 0; k < cnt; k++) { rawM.push(rF64(pos)); pos += 8; }
          if (nMissing > 0) {
            for (const mv of rawM) missingVals.push(mv);
          } else {
            missingRange = [rawM[0], rawM[1]];
            if (cnt === 3) missingVals.push(rawM[2]);
          }
        }
        const slotIndex = slots.length + 1; // 1-based dictionary slot
        if (type === -1) {
          slots.push({ isContinuation: true, parent: vars[vars.length - 1] });
        } else {
          const v = {
            slotIndex,
            shortName,
            name: shortName,
            type, // 0 = numeric, >0 = string byte length
            label,
            missingVals,
            missingRange,
            valueLabels: new Map(),
            measure: 0 // 1=nom, 2=ord, 3=scale
          };
          vars.push(v);
          slots.push({ isContinuation: false, variable: v });
        }
      } else if (recType === 3) {
        const count = rI32(pos); pos += 4;
        if (count < 0 || count > 100000) throw new Error("Corrupt SPSS value-label count.");
        const map = new Map();
        for (let k = 0; k < count; k++) {
          if (pos + 9 > u8.length) throw new Error("Truncated SPSS value-label entry.");
          const valBytes = u8.subarray(pos, pos + 8);
          const numVal = rF64(pos);
          pos += 8;
          const lblLen = u8[pos]; pos += 1;
          if (pos + lblLen > u8.length) throw new Error("Truncated SPSS value-label text.");
          const lblTxt = decodeBytes(u8.subarray(pos, pos + lblLen));
          pos += lblLen;
          const rem = (1 + lblLen) % 8;
          if (rem) pos += (8 - rem);
          map.set(numVal, lblTxt);
          // Also keep string key for string vars
          map.set("__str__" + decodeBytes(valBytes), lblTxt);
        }
        // Next record should be recType === 4
        if (pos + 8 <= u8.length && rI32(pos) === 4) {
          pos += 4;
          const vCount = rI32(pos); pos += 4;
          if (vCount < 0 || pos + vCount * 4 > u8.length) throw new Error("Corrupt SPSS value-label index count.");
          const targetSlots = [];
          for (let k = 0; k < vCount; k++) { targetSlots.push(rI32(pos)); pos += 4; }
          valueLabelsList.push({ map, targetSlots });
        }
      } else if (recType === 6) {
        const nLines = rI32(pos); pos += 4;
        if (nLines < 0 || pos + nLines * 80 > u8.length) throw new Error("Corrupt SPSS document record.");
        pos += nLines * 80;
      } else if (recType === 7) {
        const subtype = rI32(pos); pos += 4;
        const elemSize = rI32(pos); pos += 4;
        const elemCount = rI32(pos); pos += 4;
        const byteLen = elemSize * elemCount;
        if (elemSize < 0 || elemCount < 0 || byteLen < 0 || pos + byteLen > u8.length) {
          throw new Error("Corrupt SPSS extension record.");
        }
        const subStart = pos;
        if (subtype === 3 && elemCount >= 8) {
          const cp = rI32(subStart + 7 * 4);
          if (cp === 65001) encoding = "utf-8";
          else if (cp === 1252) encoding = "windows-1252";
        } else if (subtype === 4 && elemCount >= 1) {
          sysmisVal = rF64(subStart);
        } else if (subtype === 11) {
          const step = elemCount === vars.length * 3 ? 3 : 2;
          for (let i = 0; i < vars.length && i * step < elemCount; i++) {
            displayParams.push(rI32(subStart + i * step * 4));
          }
        } else if (subtype === 13) {
          const txt = decodeBytes(u8.subarray(subStart, subStart + byteLen));
          for (const pair of txt.split("\t")) {
            const eq = pair.indexOf("=");
            if (eq > 0) longNameMap.set(pair.slice(0, eq).trim().toUpperCase(), pair.slice(eq + 1).trim());
          }
        } else if (subtype === 20) {
          const encStr = readAscii(subStart, byteLen).toLowerCase();
          if (encStr.includes("utf")) encoding = "utf-8";
          else if (encStr.includes("1252") || encStr.includes("latin")) encoding = "windows-1252";
        }
        pos += byteLen;
      } else if (recType === 999) {
        pos += 4; // filler int
        break;
      } else {
        throw new Error("Unexpected SPSS dictionary record type: " + recType);
      }
    }

    // Apply long names, measures, value labels
    vars.forEach((v, idx) => {
      const ln = longNameMap.get(v.shortName.toUpperCase());
      if (ln) v.name = ln;
      if (displayParams[idx]) v.measure = displayParams[idx];
    });
    for (const vl of valueLabelsList) {
      for (const sIdx of vl.targetSlots) {
        const slot = slots[sIdx - 1];
        if (slot && slot.variable) {
          for (const [k, txt] of vl.map.entries()) slot.variable.valueLabels.set(k, txt);
        }
      }
    }

    // Decode data payload
    let dataBytes = u8.subarray(Math.min(pos, u8.length));
    let dataOffset = 0;
    if (compression === 2) {
      // $FL3 zlib compressed blocks: ZHeader (24 bytes) + trailer at end
      // ZHeader: zheader_ofs(8), ztrailer_ofs(8), ztrailer_len(8)
      const zTrailerOfs = rI64(pos + 8);
      const zBlockCount = rI64(zTrailerOfs + 16);
      if (zBlockCount < 0 || zBlockCount > 100000) throw new Error("Corrupt SPSS .zsav block count.");
      const blockParts = [];
      let totalB = 0;
      let trPos = zTrailerOfs + 24;
      for (let b = 0; b < zBlockCount; b++) {
        const compOfs = rI64(trPos + 8);
        const compLen = rI32(trPos + 16);
        trPos += 24;
        if (compOfs < 0 || compLen < 0 || compOfs + compLen > u8.length) throw new Error("Corrupt SPSS .zsav compressed block.");
        const inflated = await inflateBytes(u8.subarray(compOfs, compOfs + compLen), "deflate");
        totalB += inflated.byteLength;
        if (totalB > MAX_INFLATED) throw new Error("SPSS .zsav decompressed payload exceeds 64 MB safety limit.");
        blockParts.push(inflated);
      }
      dataBytes = new Uint8Array(totalB);
      let off = 0;
      for (const p of blockParts) { dataBytes.set(p, off); off += p.byteLength; }
      dataOffset = 0;
    }

    const dView = new DataView(dataBytes.buffer, dataBytes.byteOffset, dataBytes.byteLength);
    const rDF64 = (off) => {
      if (off < 0 || off + 8 > dataBytes.byteLength) return sysmisVal;
      return dView.getFloat64(off, littleEndian);
    };
    const totalSlots = slots.length || (nominalCaseSize > 0 ? nominalCaseSize : 0);
    if (totalSlots <= 0 || !vars.length) throw new Error("Corrupt SPSS .sav/.zsav file: zero variable slots.");
    const isMissingNum = (v, val) => {
      if (!Number.isFinite(val) || Math.abs(val) > 1e300 || val === sysmisVal) return "sysmis";
      if (v.missingVals.some(m => m === val)) return "user";
      if (v.missingRange && val >= v.missingRange[0] && val <= v.missingRange[1]) return "user";
      return null;
    };

    const rawCases = [];
    let userMissingExcluded = 0;
    const uncleanedSums = new Map();
    const cleanSums = new Map();
    let dPtr = dataOffset;

    if (compression === 0) {
      const nRows = ncasesHeader > 0 ? Math.min(ncasesHeader, MAX_ROWS) : Math.floor(dataBytes.length / (totalSlots * 8));
      for (let r = 0; r < nRows && dPtr + totalSlots * 8 <= dataBytes.length; r++) {
        const rowSlots = [];
        for (let s = 0; s < totalSlots; s++) {
          rowSlots.push(dataBytes.subarray(dPtr, dPtr + 8));
          dPtr += 8;
        }
        rawCases.push(rowSlots);
      }
    } else {
      // Bytecode RLE decompression (compression === 1 or 2)
      let cmdBuf = null, cmdIdx = 8;
      let eof = false;
      const nextSlot = () => {
        while (!eof) {
          if (!cmdBuf || cmdIdx >= 8) {
            if (dPtr + 8 > dataBytes.length) { eof = true; return null; }
            cmdBuf = dataBytes.subarray(dPtr, dPtr + 8);
            dPtr += 8;
            cmdIdx = 0;
          }
          const code = cmdBuf[cmdIdx++];
          if (code === 0) continue; // padding
          if (code === 252) { eof = true; return null; } // EOF
          if (code === 253) {
            if (dPtr + 8 > dataBytes.length) { eof = true; return null; }
            const slice = dataBytes.subarray(dPtr, dPtr + 8);
            dPtr += 8;
            return { kind: "raw", bytes: slice };
          }
          if (code === 254) return { kind: "spaces" };
          if (code === 255) return { kind: "sysmis" };
          return { kind: "num", val: code - bias };
        }
        return null;
      };
      while (!eof && rawCases.length < MAX_ROWS) {
        const rowSlots = [];
        for (let s = 0; s < totalSlots; s++) {
          const item = nextSlot();
          if (!item) { eof = true; break; }
          rowSlots.push(item);
        }
        if (rowSlots.length === totalSlots) rawCases.push(rowSlots);
      }
    }

    // Assemble rows with Variable Labels + Value Labels + User-Missing exclusion
    vars.forEach((v, idx) => {
      if (!v.name) v.name = "V" + (idx + 1);
      if (v.name === "__proto__" || v.name === "constructor" || v.name === "prototype") v.name = "col_" + v.name;
    });
    const columns = dedupeHeaders(vars.map(v => v.name));
    vars.forEach((v, idx) => { if (columns[idx]) v.name = columns[idx]; });
    const variableLabels = Object.create(null);
    const valueLabelsExport = Object.create(null);
    const measureExport = Object.create(null);
    const missingCodesExport = Object.create(null);

    vars.forEach(v => {
      if (v.label) variableLabels[v.name] = v.label;
      if (v.measure) measureExport[v.name] = v.measure === 1 ? "nominal" : (v.measure === 2 ? "ordinal" : "scale");
      if (v.missingVals.length || v.missingRange) missingCodesExport[v.name] = v.missingVals.slice();
      if (v.valueLabels.size) {
        const obj = Object.create(null);
        for (const [k, txt] of v.valueLabels.entries()) {
          if (typeof k === "number") obj[String(k)] = txt;
        }
        valueLabelsExport[v.name] = obj;
      }
    });

    const dataRows = [];
    for (const rSlots of rawCases) {
      const rowObj = Object.create(null);
      let sCursor = 0;
      for (const v of vars) {
        if (v.type === 0) {
          const item = rSlots[sCursor++];
          if (!item) { rowObj[v.name] = ""; continue; }
          let val = NaN;
          if (compression === 0) {
            if (item.byteLength === 8) {
              const tmp = new DataView(item.buffer, item.byteOffset, 8);
              val = tmp.getFloat64(0, littleEndian);
            }
          } else {
            if (item.kind === "num") val = item.val;
            else if (item.kind === "raw" && item.bytes && item.bytes.byteLength === 8) {
              const tmp = new DataView(item.bytes.buffer, item.bytes.byteOffset, 8);
              val = tmp.getFloat64(0, littleEndian);
            }
          }
          const missKind = isMissingNum(v, val);
          if (missKind === "user") {
            userMissingExcluded++;
            if (!uncleanedSums.has(v.name)) uncleanedSums.set(v.name, { sum: 0, n: 0 });
            uncleanedSums.get(v.name).sum += val;
            uncleanedSums.get(v.name).n += 1;
            rowObj[v.name] = "";
          } else if (missKind === "sysmis") {
            rowObj[v.name] = "";
          } else {
            if (!uncleanedSums.has(v.name)) uncleanedSums.set(v.name, { sum: 0, n: 0 });
            uncleanedSums.get(v.name).sum += val;
            uncleanedSums.get(v.name).n += 1;
            if (!cleanSums.has(v.name)) cleanSums.set(v.name, { sum: 0, n: 0 });
            cleanSums.get(v.name).sum += val;
            cleanSums.get(v.name).n += 1;
            // For nominal/ordinal variables WITH value labels, map to human label!
            const hasLbl = v.valueLabels.has(val);
            if (hasLbl && (v.measure === 1 || v.measure === 2)) {
              rowObj[v.name] = v.valueLabels.get(val);
            } else {
              rowObj[v.name] = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(6)));
            }
          }
        } else {
          if (v.type < 0 || v.type > 32767) throw new Error("Corrupt SPSS .sav/.zsav string variable length.");
          const nSlotsStr = Math.ceil(v.type / 8);
          if (sCursor + nSlotsStr > rSlots.length) throw new Error("Corrupt SPSS .sav/.zsav string continuation slots.");
          const buf = new Uint8Array(nSlotsStr * 8);
          for (let k = 0; k < nSlotsStr; k++) {
            const item = rSlots[sCursor++];
            if (!item) { buf.fill(32, k * 8, (k + 1) * 8); continue; }
            if (compression === 0 && item.byteLength === 8) buf.set(item, k * 8);
            else if (item.kind === "raw" && item.bytes && item.bytes.byteLength === 8) buf.set(item.bytes, k * 8);
            else buf.fill(32, k * 8, (k + 1) * 8);
          }
          const strVal = decodeBytes(buf);
          rowObj[v.name] = v.valueLabels.get("__str__" + strVal) || strVal;
        }
      }
      dataRows.push(rowObj);
    }

    // Highlight impact of excluded user-missing codes on the first affected scale variable
    let missingImpact = null;
    for (const v of vars) {
      if (v.missingVals.length && v.measure === 3 && cleanSums.has(v.name) && uncleanedSums.has(v.name)) {
        const c = cleanSums.get(v.name), u = uncleanedSums.get(v.name);
        if (u.n > c.n) {
          missingImpact = {
            column: v.name,
            label: v.label || v.name,
            codes: v.missingVals,
            cleanMean: +(c.sum / c.n).toFixed(2),
            uncleanedMean: +(u.sum / u.n).toFixed(2),
            excludedRows: u.n - c.n
          };
          break;
        }
      }
    }

    return buildDatasetObject(columns, dataRows, {
      source: "sav",
      variableLabels,
      valueLabels: valueLabelsExport,
      measures: measureExport,
      missingCodes: missingCodesExport,
      userMissingExcluded,
      missingImpact
    });
  }

  // ---------- Pure-JS Native SPSS .sav Binary Writer ($FL2, Uncompressed UTF-8) ----------
  function exportSavBlob(dataset) {
    const cols = dataset.columns || [];
    const rows = dataset.rows || [];
    const enc = new TextEncoder();
    const varsMeta = cols.map((col, idx) => {
      const info = dataset.schema[col] || {};
      const isNum = info.type === "numeric" || info.type === "binary";
      const uniq = isNum ? [] : Array.from(new Set(rows.map(r => String(r[col] ?? "").trim()).filter(Boolean)));
      const catMap = new Map();
      if (!isNum) uniq.forEach((u, i) => catMap.set(u, i + 1));
      const short8 = ("V" + (idx + 1) + "_" + col.replace(/[^A-Za-z0-9]/g, "")).toUpperCase().slice(0, 8).padEnd(8, " ");
      return {
        col,
        short8,
        label: (dataset.meta && dataset.meta.variableLabels && dataset.meta.variableLabels[col]) || col,
        isNum,
        catMap,
        measure: isNum ? (info.type === "binary" ? 1 : 3) : 1
      };
    });

    const parts = [];
    const pushBuf = (b) => parts.push(b instanceof Uint8Array ? b : new Uint8Array(b));
    const i32 = (v) => { const b = new ArrayBuffer(4); new DataView(b).setInt32(0, v, true); return new Uint8Array(b); };
    const f64 = (v) => { const b = new ArrayBuffer(8); new DataView(b).setFloat64(0, v, true); return new Uint8Array(b); };
    const padAscii = (s, n) => {
      const out = new Uint8Array(n); out.fill(32);
      const b = enc.encode(s); out.set(b.subarray(0, n), 0); return out;
    };

    // Header (176 bytes)
    pushBuf(enc.encode("$FL2"));
    pushBuf(padAscii("@(#) SPSS DATA FILE - BIVEC Studio v21", 60));
    pushBuf(i32(2));
    pushBuf(i32(varsMeta.length));
    pushBuf(i32(0)); // uncompressed
    pushBuf(i32(0));
    pushBuf(i32(rows.length));
    pushBuf(f64(100.0));
    pushBuf(padAscii("27 Dec 26", 9));
    pushBuf(padAscii("00:00:00", 8));
    pushBuf(padAscii("Exported by BIVEC Studio (100% browser-local)", 64));
    pushBuf(new Uint8Array([0, 0, 0]));

    // Variable Records (Type 2)
    for (const vm of varsMeta) {
      const lb = enc.encode(vm.label).subarray(0, 240);
      const pad = (4 - (lb.length % 4)) % 4;
      const fmt = (5 << 16) | (8 << 8) | (vm.isNum ? 2 : 0);
      pushBuf(i32(2)); pushBuf(i32(0)); pushBuf(i32(1)); pushBuf(i32(0));
      pushBuf(i32(fmt)); pushBuf(i32(fmt));
      pushBuf(padAscii(vm.short8, 8));
      pushBuf(i32(lb.length));
      pushBuf(lb);
      if (pad) { const p = new Uint8Array(pad); p.fill(32); pushBuf(p); }
    }

    // Value Labels (Type 3 + 4) for categorical columns
    varsMeta.forEach((vm, idx) => {
      if (!vm.catMap.size) return;
      pushBuf(i32(3));
      pushBuf(i32(vm.catMap.size));
      for (const [txt, num] of vm.catMap.entries()) {
        const tb = enc.encode(txt).subarray(0, 120);
        pushBuf(f64(num));
        pushBuf(new Uint8Array([tb.length]));
        pushBuf(tb);
        const rem = (1 + tb.length) % 8;
        if (rem) { const p = new Uint8Array(8 - rem); p.fill(32); pushBuf(p); }
      }
      pushBuf(i32(4)); pushBuf(i32(1)); pushBuf(i32(idx + 1));
    });

    // Subtype 3, 4, 11, 13, 20
    const SYSMIS = -1.7976931348623157e+308;
    pushBuf(i32(7)); pushBuf(i32(3)); pushBuf(i32(4)); pushBuf(i32(8));
    [28, 0, 0, -1, 1, 2, 2, 65001].forEach(x => pushBuf(i32(x)));
    pushBuf(i32(7)); pushBuf(i32(4)); pushBuf(i32(8)); pushBuf(i32(3));
    [SYSMIS, 1.7976931348623157e+308, SYSMIS].forEach(x => pushBuf(f64(x)));
    pushBuf(i32(7)); pushBuf(i32(11)); pushBuf(i32(4)); pushBuf(i32(varsMeta.length * 3));
    varsMeta.forEach(vm => { pushBuf(i32(vm.measure)); pushBuf(i32(10)); pushBuf(i32(1)); });
    const lvn = enc.encode(varsMeta.map(vm => {
      const safeLong = String(vm.col || vm.short8).replace(/[\t\r\n=]+/g, "_").trim().slice(0, 64) || vm.short8.trim();
      return vm.short8.trim() + "=" + safeLong;
    }).join("\t"));
    pushBuf(i32(7)); pushBuf(i32(13)); pushBuf(i32(1)); pushBuf(i32(lvn.length)); pushBuf(lvn);
    const u8e = enc.encode("UTF-8");
    pushBuf(i32(7)); pushBuf(i32(20)); pushBuf(i32(1)); pushBuf(i32(u8e.length)); pushBuf(u8e);

    // Dictionary end (999)
    pushBuf(i32(999)); pushBuf(i32(0));

    // Data rows
    for (const r of rows) {
      for (const vm of varsMeta) {
        const raw = r[vm.col];
        if (vm.isNum) {
          const v = parseLocaleNumber(raw);
          pushBuf(f64(Number.isFinite(v) ? v : SYSMIS));
        } else {
          const s = String(raw ?? "").trim();
          const code = vm.catMap.get(s);
          pushBuf(f64(code !== undefined ? code : SYSMIS));
        }
      }
    }
    return new Blob(parts, { type: "application/octet-stream" });
  }

  // ---------- Column Traffic-Light Classifier & BIVEC Schema Auto-Detector ----------
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const DATE_STR_RE = /^(?:\d{4}[-\/\.]\d{1,2}[-\/\.]\d{1,2}|\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{2,4})(?:[T\s]\d{1,2}:\d{2}(?::\d{2})?)?/;
  const LIKERT_PREFIX_RE = /^\s*(?:[0-9]|10)\s*[\.\-\):]\s*\S/;
  const LIKERT_TEXT_RE = /^(?:(?:totalmente|muy|completamente|bastante|algo|poco|ni|en)\s+(?:de\s+acuerdo|en\s+desacuerdo|desacuerdo|satisfech[oa]|insatisfech[oa])|de\s+acuerdo|en\s+desacuerdo|neutral|indiferente|nunca|casi\s+nunca|rara\s+vez|a\s+veces|algunas\s+veces|frecuentemente|casi\s+siempre|siempre|concordo(?:\s+totalmente|\s+parcialmente)?|discordo(?:\s+totalmente|\s+parcialmente)?|neutro|raramente|às\s+vezes|frequentemente|strongly\s+(?:agree|disagree)|somewhat\s+(?:agree|disagree)|agree|disagree|neither\s+agree\s+nor\s+disagree|never|rarely|sometimes|often|always|tout\s+à\s+fait\s+d['’]accord|plutôt\s+(?:d['’]accord|pas\s+d['’]accord)|pas\s+du\s+tout\s+d['’]accord|d['’]accord|jamais|parfois|souvent|toujours|stimme\s+(?:voll|eher|nicht|gar\s+nicht)\s+zu|teils\/teils|nie|selten|manchmal|oft|immer)$/i;
  const ID_HEADER_RE = /^(?:id|nr|no|num|subject|subject_?id|participant|participant_?id|employee_?id|user_?id|folio|c[oó]digo|case_?id|rownames|c[eé]dula|dni|rut|curp|cpf|matr[ií]cula|expediente|historia|correo|e-?mail|direcci[oó]n de correo|email address|adresse e-?mail|endere[cç]o de e-?mail|nombre|apellidos?|nome|full.?name|pr[eé]nom|vorname|nachname|tel[eé]fono|phone|celular|whatsapp|ip.?address)/i;
  const DATE_HEADER_RE = /^(?:marca temporal|timestamp|carimbo de data|horodateur|zeitstempel|fecha|date|hora(?![a-z_]*s\b)(?!s_)|created_?at|updated_?at|submitted|submission|start.?time|end.?time|completion.?time)/i;

  function buildDatasetObject(columns, rows, meta) {
    meta = meta || {};
    const schema = Object.create(null);
    const nRows = rows.length;
    const ignoredMetaCols = [];
    const openTextCols = [];
    const realNumericCols = [];
    const normalizedCategories = [];
    let likertTextCount = 0;

    for (const col of columns) {
      let nValid = 0, nNum = 0, nSentinels = 0, totalLen = 0;
      let nEmail = 0, nDateStr = 0, nLikertPre = 0, nNoSpace = 0;
      const decimalMode = inferColumnDecimalMode(rows, col, meta.delimiter);
      const uniq = new Set();
      const foldCounts = new Map();
      const unitCounts = new Map();
      const numVals = [];
      for (let i = 0; i < nRows; i++) {
        const raw = rows[i][col];
        const s = String(raw == null ? "" : raw).replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
        if (!s || MISSING_STR_RE.test(s)) continue;
        nValid++;
        totalLen += s.length;
        if (uniq.size < 300) uniq.add(s);
        const low = s.toLowerCase();
        if (foldCounts.size < 80) {
          let m = foldCounts.get(low);
          if (!m) { m = new Map(); foldCounts.set(low, m); }
          m.set(s, (m.get(s) || 0) + 1);
        }
        if (EMAIL_RE.test(s)) nEmail++;
        if (DATE_STR_RE.test(s)) nDateStr++;
        if (LIKERT_PREFIX_RE.test(s) || LIKERT_TEXT_RE.test(s)) nLikertPre++;
        if (!/\s/.test(s)) nNoSpace++;
        const num = parseLocaleNumber(s, decimalMode);
        if (Number.isFinite(num)) {
          nNum++;
          if (SENTINEL_CODES.has(num)) nSentinels++;
          if (numVals.length < 5000) numVals.push(num);
          const ut = extractUnitToken(s);
          if (ut) unitCounts.set(ut, (unitCounts.get(ut) || 0) + 1);
        }
      }
      const nMissing = nRows - nValid;
      const numRatio = nValid > 0 ? nNum / nValid : 0;
      const avgLen = nValid > 0 ? totalLen / nValid : 0;
      const emailRatio = nValid > 0 ? nEmail / nValid : 0;
      const dateStrRatio = nValid > 0 ? nDateStr / nValid : 0;
      const likertPreRatio = nValid > 0 ? nLikertPre / nValid : 0;
      const noSpaceRatio = nValid > 0 ? nNoSpace / nValid : 0;
      const colLabel = (meta.variableLabels && meta.variableLabels[col]) || col;
      const isIdName = ID_HEADER_RE.test(col.trim()) || ID_HEADER_RE.test(colLabel.trim());
      const isDateName = DATE_HEADER_RE.test(col.trim()) || DATE_HEADER_RE.test(colLabel.trim());
      let minNum = null, maxNum = null;
      for (let k = 0; k < numVals.length; k++) {
        if (minNum === null || numVals[k] < minNum) minNum = numVals[k];
        if (maxNum === null || numVals[k] > maxNum) maxNum = numVals[k];
      }
      const isExcelSerialDate = isDateName && numRatio >= 0.85 && minNum !== null && minNum >= 20000 && maxNum <= 80000;
      const isLikertText = numRatio < 0.2 && likertPreRatio >= 0.80 && uniq.size >= 2 && uniq.size <= 10;

      let type = "categorical";
      let pii = false;
      let isDate = false;

      if (emailRatio >= 0.35 || (isIdName && uniq.size >= Math.max(5, Math.min(250, nValid * 0.45)))) {
        type = "id";
        pii = true;
      } else if (isExcelSerialDate || dateStrRatio >= 0.70 || (isDateName && numRatio < 0.5 && uniq.size >= Math.max(5, Math.min(250, nValid * 0.45)))) {
        type = "meta";
        isDate = true;
      } else if (numRatio < 0.2 && !isLikertText && avgLen <= 40 && noSpaceRatio >= 0.75 && nValid >= 25 && uniq.size >= Math.max(20, Math.min(240, nValid * 0.75))) {
        type = "id";
        pii = true;
      } else if (isLikertText) {
        type = "categorical";
      } else if (numRatio < 0.2 && avgLen >= 18 && uniq.size >= Math.max(8, Math.min(180, nValid * 0.22))) {
        type = "text";
      } else if (numRatio >= 0.88 && nValid > 0) {
        if (uniq.size === 2 && Array.from(uniq).every(u => { const v = parseLocaleNumber(u, decimalMode); return v === 0 || v === 1; })) {
          type = "binary";
        } else if (meta.measures && (meta.measures[col] === "nominal" || meta.measures[col] === "ordinal") && uniq.size <= 10) {
          type = "categorical";
        } else {
          type = "numeric";
        }
      } else {
        type = "categorical";
      }

      // Canonicalize numeric strings using the inferred column decimalMode so downstream modules
      // never suffer 1000x shifts on ambiguous values like "1,234" vs "1.234".
      if ((type === "numeric" || type === "binary") && !pii && !isDate && decimalMode !== "auto") {
        for (let i = 0; i < nRows; i++) {
          const raw = rows[i][col];
          if (raw == null || typeof raw === "number") continue;
          const s = String(raw).replace(/\u00A0/g, " ").trim();
          if (!s || MISSING_STR_RE.test(s)) continue;
          if (/[.,]/.test(s)) {
            const parsed = parseLocaleNumber(s, decimalMode);
            if (Number.isFinite(parsed)) rows[i][col] = String(parsed);
          }
        }
      }

      // Canonicalize case/whitespace variants in low-cardinality categorical columns
      // e.g. "Control", " control ", "CONTROL\u00A0" -> "Control"
      let nUniqueFinal = uniq.size;
      if (type === "categorical" && !pii && !isDate && foldCounts.size >= 1 && foldCounts.size <= 30) {
        const canonMap = new Map();
        let hasVariant = false;
        for (const [low, variants] of foldCounts.entries()) {
          if (variants.size > 1) hasVariant = true;
          let bestSpell = "", bestCnt = -1;
          for (const [sp, cnt] of variants.entries()) {
            // Prefer title/mixed case over ALL CAPS / all lower on ties
            const score = cnt * 10 + (/[A-Z]/.test(sp[0] || "") && /[a-z]/.test(sp.slice(1)) ? 2 : 0);
            if (score > bestCnt) { bestCnt = score; bestSpell = sp; }
          }
          canonMap.set(low, bestSpell);
        }
        if (hasVariant) {
          const cleanSet = new Set();
          for (let i = 0; i < nRows; i++) {
            const raw = rows[i][col];
            const s = String(raw == null ? "" : raw).replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
            if (!s || MISSING_STR_RE.test(s)) continue;
            const cSpell = canonMap.get(s.toLowerCase()) || s;
            rows[i][col] = cSpell;
            cleanSet.add(cSpell);
          }
          nUniqueFinal = cleanSet.size;
          normalizedCategories.push(col);
        }
      }

      // Extract uniform measurement unit if >= 70% of numeric values share one
      let unitStr = "";
      if (type === "numeric" && unitCounts.size) {
        let topU = "", topC = 0;
        for (const [u, cnt] of unitCounts.entries()) {
          if (cnt > topC) { topC = cnt; topU = u; }
        }
        if (topC >= nNum * 0.70) unitStr = topU;
      }

      if (type === "id" || type === "meta") ignoredMetaCols.push(col);
      if (isLikertText) likertTextCount++;
      if (type === "text") openTextCols.push(col);
      if (type === "numeric") realNumericCols.push(col);

      // Compute mini-histogram bins (8 bins) for sparkline pills
      let spark = [];
      let minV = null, maxV = null;
      if ((type === "numeric" || type === "binary") && numVals.length >= 2) {
        minV = minNum;
        maxV = maxNum;
        const span = maxV - minV || 1;
        spark = new Array(8).fill(0);
        for (const v of numVals) {
          const bi = Math.min(7, Math.floor(((v - minV) / span) * 8));
          spark[bi]++;
        }
        const mS = Math.max(...spark) || 1;
        spark = spark.map(x => +(x / mS).toFixed(2));
      }

      // Sentinel warning only if column has continuous values far from 99/999 (e.g. max jumps by >3x)
      const hasSentinelWarning = (meta.source !== "sav") && type === "numeric" && nSentinels > 0 && nSentinels < nNum * 0.15 && maxV !== null && minV !== null && (maxV >= 99 && (numVals.filter(v => v < 90).length > nNum * 0.7));

      schema[col] = {
        name: col,
        label: colLabel,
        type,
        decimalMode,
        pii,
        isDate,
        isLikertText,
        avgLen: +avgLen.toFixed(1),
        nValid,
        nMissing,
        nUnique: nUniqueFinal,
        min: minV,
        max: maxV,
        spark,
        hasSentinelWarning,
        unit: unitStr
      };
    }

    // Detect BIVEC native instrument exports automatically
    const colLower = new Set(columns.map(c => c.toLowerCase()));
    let bivecProfile = null;
    if (colLower.has("cbi_work") || colLower.has("cbi_personal")) bivecProfile = "cbi19";
    else if (colLower.has("phq9_total") || colLower.has("phq9")) bivecProfile = "phq_gad";
    else if (colLower.has("riesgo_nom035") || colLower.has("nom035")) bivecProfile = "nom035";
    else if (colLower.has("mdt58")) bivecProfile = "mdt58";
    else if (colLower.has("open_comment") || colLower.has("open_review")) bivecProfile = "mixed_qual";

    return {
      columns,
      rows,
      nRows,
      schema,
      meta: Object.assign({ bivecProfile, ignoredMetaCols, likertTextCount, openTextCols, realNumericCols, normalizedCategories }, meta)
    };
  }

  // ---------- SVG Boomerang Extractor ----------
  function extractBoomerangFromSvg(svgText) {
    const m = /<metadata[^>]*id="bivec-boomerang"[^>]*>([\s\S]*?)<\/metadata>/i.exec(String(svgText || ""));
    if (!m) return null;
    try {
      const raw = decodeXmlEntities(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1").trim());
      return JSON.parse(raw);
    } catch { return null; }
  }

  function decodeTextBytes(buf) {
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (u8.length >= 2 && u8[0] === 0xFF && u8[1] === 0xFE) {
      try { return new TextDecoder("utf-16le").decode(u8.subarray(2)); } catch {}
    }
    if (u8.length >= 2 && u8[0] === 0xFE && u8[1] === 0xFF) {
      try { return new TextDecoder("utf-16be").decode(u8.subarray(2)); } catch {}
    }
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(u8);
    } catch {
      try { return new TextDecoder("windows-1252").decode(u8); } catch { return new TextDecoder("utf-8").decode(u8); }
    }
  }

  // ---------- Unified File / Blob / Text Dispatcher ----------
  async function parseAnyFile(file, opts) {
    opts = opts || {};
    const name = String(file.name || "dataset.csv");
    const ext = (name.split(".").pop() || "").toLowerCase();
    const buf = await file.arrayBuffer();
    if (ext === "sav" || ext === "zsav") {
      const ds = await parseSpssSavBuffer(buf);
      ds.meta.fileName = name;
      ds.meta.rawBuffer = buf;
      return ds;
    }
    if (ext === "xlsx") {
      const ds = await parseXlsxBuffer(buf, opts.sheetIndex || 0);
      ds.meta.fileName = name;
      ds.meta.rawBuffer = buf;
      return ds;
    }
    if (ext === "docx") {
      const text = await parseDocxText(buf);
      return { isCorpusText: true, text, meta: { source: "docx", fileName: name, rawBuffer: buf } };
    }
    if (ext === "svg") {
      const txt = decodeTextBytes(buf);
      const recipe = extractBoomerangFromSvg(txt);
      if (recipe) return { isBoomerang: true, recipe, meta: { source: "svg-boomerang", fileName: name } };
      throw new Error("SVG file does not contain a BIVEC Boomerang recipe");
    }
    const txt = decodeTextBytes(buf);
    if (ext === "txt" && (/^\*{4}\s+\*/m.test(txt) || opts.preferText)) {
      return { isCorpusText: true, text: txt, meta: { source: "txt", fileName: name, rawBuffer: buf } };
    }
    const ds = parseDelimitedText(txt);
    ds.meta.fileName = name;
    ds.meta.rawBuffer = buf;
    return ds;
  }

  async function computeSha256Hex(input) {
    const bytes = input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : (input instanceof Uint8Array ? input : new TextEncoder().encode(String(input || "")));
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return "sha256-unavailable-insecure-context";
  }

  global.BivecStudioIO = {
    parseAnyFile,
    parseDelimitedText,
    parseXlsxBuffer,
    parseSpssSavBuffer,
    parseDocxText,
    exportSavBlob,
    extractBoomerangFromSvg,
    parseLocaleNumber,
    inferColumnDecimalMode,
    buildDatasetObject,
    computeSha256Hex,
    readZipEntries
  };
})(typeof window !== "undefined" ? window : globalThis);

/**
 * Zero-Telemetry 100% Offline APA 7 / ABNT Word (.docx) Generator for CarelessAudit.
 * Uses STORE-mode OpenXML ZIP (zero network calls — strictly compatible with connect-src 'none').
 */

import { crc32 } from './core/zip-ooxml.js?v=4';

function xmlEsc(s) {
  return String(s ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildStoreZip(entries) {
  const enc = new TextEncoder();
  const locals = [];
  const centrals = [];
  let offset = 0;
  const now = new Date();
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
  const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;

  for (const entry of entries) {
    const nb = enc.encode(entry.name);
    const db = typeof entry.content === 'string' ? enc.encode(entry.content) : entry.content;
    const crc = crc32(db);
    const lh = new Uint8Array(30 + nb.length);
    const ldv = new DataView(lh.buffer);
    ldv.setUint32(0, 0x04034b50, true);
    ldv.setUint16(4, 20, true);
    ldv.setUint16(6, 0x0800, true);
    ldv.setUint16(8, 0, true);
    ldv.setUint16(10, dosTime, true);
    ldv.setUint16(12, dosDate, true);
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, db.length, true);
    ldv.setUint32(22, db.length, true);
    ldv.setUint16(26, nb.length, true);
    lh.set(nb, 30);
    locals.push(lh, db);

    const ch = new Uint8Array(46 + nb.length);
    const cdv = new DataView(ch.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0x0800, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, dosTime, true);
    cdv.setUint16(14, dosDate, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, db.length, true);
    cdv.setUint32(24, db.length, true);
    cdv.setUint16(28, nb.length, true);
    cdv.setUint32(42, offset, true);
    ch.set(nb, 46);
    centrals.push(ch);
    offset += lh.length + db.length;
  }

  const cdSz = centrals.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, cdSz, true);
  edv.setUint32(16, offset, true);

  const out = new Uint8Array(offset + cdSz + 22);
  let pos = 0;
  for (const p of locals) { out.set(p, pos); pos += p.length; }
  for (const p of centrals) { out.set(p, pos); pos += p.length; }
  out.set(eocd, pos);
  return out;
}

function paraXml(text, opts = {}) {
  const rPr = [];
  if (opts.bold) rPr.push('<w:b/>');
  if (opts.italic) rPr.push('<w:i/>');
  if (opts.size) rPr.push(`<w:sz w:val="${opts.size}"/><w:szCs w:val="${opts.size}"/>`);
  if (opts.color) rPr.push(`<w:color w:val="${opts.color}"/>`);
  rPr.push('<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>');
  const spAfter = opts.after ?? 140;
  const spBefore = opts.before ?? 0;
  const line = opts.line ?? 276;
  const keepNext = opts.keepNext ? '<w:keepNext/>' : '';
  return `<w:p><w:pPr>${keepNext}<w:spacing w:before="${spBefore}" w:after="${spAfter}" w:line="${line}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rPr.join('')}</w:rPr><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r></w:p>`;
}

function apaTableXml(headers, rows) {
  const colCount = headers.length;
  const totalW = 9360;
  const firstW = Math.round(totalW * 0.24);
  const restW = Math.floor((totalW - firstW) / Math.max(1, colCount - 1));
  const widths = [firstW, ...Array.from({ length: colCount - 1 }, () => restW)];
  const grid = widths.map(w => `<w:gridCol w:w="${w}"/>`).join('');

  const buildRow = (cells, isHdr, isLast) => {
    const bTop = isHdr ? '<w:top w:val="single" w:sz="12" w:space="0" w:color="0F172A"/>' : '';
    const bBot = (isHdr || isLast) ? '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="0F172A"/>' : '<w:bottom w:val="nil"/>';
    const trPr = `<w:trPr><w:cantSplit/>${isHdr ? '<w:tblHeader/>' : ''}</w:trPr>`;
    const tcs = cells.map((c, idx) => {
      const jc = idx === 0 ? 'left' : 'right';
      const bold = isHdr ? '<w:b/>' : '';
      return `<w:tc><w:tcPr><w:tcW w:w="${widths[idx]}" w:type="dxa"/><w:tcBorders>${bTop}<w:left w:val="nil"/>${bBot}<w:right w:val="nil"/></w:tcBorders><w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar></w:tcPr><w:p><w:pPr><w:jc w:val="${jc}"/><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr>${bold}<w:sz w:val="20"/><w:szCs w:val="20"/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/></w:rPr><w:t xml:space="preserve">${xmlEsc(c)}</w:t></w:r></w:p></w:tc>`;
    }).join('');
    return `<w:tr>${trPr}${tcs}</w:tr>`;
  };

  return `<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="single" w:sz="12" w:space="0" w:color="0F172A"/><w:bottom w:val="single" w:sz="12" w:space="0" w:color="0F172A"/><w:left w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${buildRow(headers, true, rows.length === 0)}${rows.map((r, i) => buildRow(r, false, i === rows.length - 1)).join('')}</w:tbl>`;
}

export function buildApa7SensitivityDocx({ locale = 'es', tier = 'moderate', tableTitle, tableHeaders, tableRows, methodsText, noteText, sha256 }) {
  const isPt = locale === 'pt';
  const isEn = locale === 'en';
  const tblLabel = isEn ? 'Table 1' : (isPt ? 'Tabela 1' : 'Tabla 1');
  const secTitle = isEn
    ? 'Survey Data-Quality Screening and Before-vs-After Sensitivity Summary (APA 7)'
    : (isPt ? 'Resumo de Limpeza de Dados e Análise de Sensibilidade (ABNT / APA 7)' : 'Resumen de Limpieza de Datos y Análisis de Sensibilidad (APA 7)');
  const methHeading = isEn ? 'Suggested Methods Paragraph' : (isPt ? 'Redação sugerida para a Metodologia' : 'Párrafo sugerido para Metodología');
  const provLine = `BIVEC Open Lab · CarelessAudit v1.0.0 (MIT · 0-PII Local) · SHA-256: ${sha256 || 'local'}`;

  const bodyXml = [
    paraXml(secTitle, { bold: true, size: 28, color: '142B47', after: 180, keepNext: true }),
    paraXml(tblLabel, { bold: true, size: 24, after: 40, keepNext: true }),
    paraXml(tableTitle, { italic: true, size: 24, after: 120, keepNext: true }),
    apaTableXml(tableHeaders, tableRows),
    paraXml(noteText, { italic: true, size: 20, color: '334155', before: 100, after: 220 }),
    paraXml(methHeading, { bold: true, size: 24, color: '142B47', before: 80, after: 100, keepNext: true }),
    ...String(methodsText || '').split(/\n+/).filter(Boolean).map(p => paraXml(p, { size: 24, after: 140 })),
    paraXml(provLine, { size: 18, color: '64748B', before: 200, after: 0 })
  ].join('');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${bodyXml}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body>
</w:document>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  return buildStoreZip([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rels },
    { name: 'word/document.xml', content: documentXml }
  ]);
}

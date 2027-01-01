/**
 * Zero-Telemetry 100% Offline APA 7 / ABNT Word (.docx) Generator for CarelessAudit.
 * Uses STORE-mode OpenXML ZIP (zero network calls — strictly compatible with connect-src 'none').
 */

import { crc32 } from './core/zip-ooxml.js?v=5';

function xmlEsc(s) {
  return String(s ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, '')
    .replace(/([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uD800-\uDFFF]/g, (_, pair) => pair || '')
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

function sha256HexSync(str) {
  const bytes = new TextEncoder().encode(String(str || ''));
  const K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]);
  const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) & ~63);
  const msg = new Uint8Array(padLen);
  msg.set(bytes);
  msg[bytes.length] = 0x80;
  const dv = new DataView(msg.buffer);
  dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  dv.setUint32(padLen - 4, bitLen >>> 0, false);
  const W = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ ((~e) & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map(x => x.toString(16).padStart(8, '0')).join('');
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(String(str || ''));
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function buildCarelessAuditCapsule({ locale, tier, tableTitle, tableHeaders, tableRows, methodsText }) {
  const cpSlice = (v, n) => Array.from(String(v ?? '').trim()).slice(0, n).join('');
  const headers = (tableHeaders || []).slice(0, 10).map(c => cpSlice(c, 44));
  const allRows = Array.isArray(tableRows) ? tableRows : [];
  const rows = allRows.slice(0, 16).map(row => (Array.isArray(row) ? row : []).slice(0, 10).map(c => cpSlice(c, 44)));
  const fullSha = sha256HexSync(JSON.stringify({ t: 'limpiar-encuestas-excel', h: tableHeaders || [], r: allRows, p: [String(methodsText || '')] }));
  const payload = {
    v: 1,
    t: 'limpiar-encuestas-excel',
    tt: String(tableTitle || 'CarelessAudit C/IER (' + String(tier || 'moderate') + ')').slice(0, 120),
    d: new Date().toISOString().slice(0, 10),
    l: locale === 'en' ? 'en' : (locale === 'pt' ? 'pt' : locale === 'fr' ? 'fr' : 'es'),
    h: headers,
    r: rows,
    nr: allRows.length,
    txt: String(methodsText || '').replace(/\s+/g, ' ').trim().slice(0, 380)
  };
  let pSha = sha256HexSync(JSON.stringify(payload));
  let token = toBase64Url(JSON.stringify({ p: payload, s: pSha.slice(0, 24), f: fullSha.slice(0, 24) }));
  if (token.length > 1750) {
    payload.r = rows.slice(0, 8);
    payload.txt = payload.txt.slice(0, 180);
    pSha = sha256HexSync(JSON.stringify(payload));
    token = toBase64Url(JSON.stringify({ p: payload, s: pSha.slice(0, 24), f: fullSha.slice(0, 24) }));
  }
  return { url: 'https://somosbivec.com/v/#audit=' + token, sha: fullSha, shortSha: fullSha.slice(0, 16).toUpperCase() };
}

export function buildApa7SensitivityDocx({ locale = 'es', tier = 'moderate', tableTitle, tableHeaders, tableRows, methodsText, noteText, sha256 }) {
  const isPt = locale === 'pt';
  const isEn = locale === 'en';
  const isFr = locale === 'fr';
  const tblLabel = isEn ? 'Table 1' : (isPt ? 'Tabela 1' : isFr ? 'Tableau 1' : 'Tabla 1');
  const secTitle = isEn
    ? 'Survey Data-Quality Screening (C/IER) and Sensitivity Annex (APA 7)'
    : (isPt ? 'Anexo de Auditoria C/IER e Análise de Sensibilidade (ABNT / APA 7)' : isFr ? 'Annexe : contrôle des réponses inattentives et analyse de sensibilité (APA 7)' : 'Anexo de Auditoría C/IER y Análisis de Sensibilidad Muestral (APA 7)');
  const methHeading = isEn ? 'Suggested Methods Paragraph' : (isPt ? 'Redação sugerida para a Metodologia' : isFr ? 'Paragraphe proposé pour la méthode' : 'Párrafo sugerido para Metodología');
  const aiHeading = isEn
    ? 'Deterministic Computation Statement (0% Generative AI)'
    : (isPt ? 'Declaração de Cálculo Determinístico (0% IA Generativa)' : isFr ? 'Déclaration de calcul déterministe (sans IA générative)' : 'Declaración de Cálculo Determinista (0 % IA Generativa)');
  const aiBody = isEn
    ? 'All careless/insufficient-effort response indices (LongString, IRV, Mahalanobis D² and reliability sensitivity) were computed deterministically and locally in the browser (0 bytes uploaded, 0% generative AI, MIT open-source engine).'
    : (isPt
      ? 'Todos os índices de respostas descuidadas C/IER (LongString, IRV, Mahalanobis D² e sensibilidade de fidedignidade) foram calculados de forma determinística e local no navegador (0 bytes enviados, 0% IA generativa, motor MIT).'
      : isFr ? 'Tous les indices de réponses inattentives (LongString, IRV, Mahalanobis D² et sensibilité de la fidélité) ont été calculés de façon déterministe et locale dans le navigateur (0 octet envoyé, sans IA générative, moteur libre MIT).' : 'Todos los índices de respuestas descuidadas C/IER (LongString, IRV, Mahalanobis D² y sensibilidad de fiabilidad) fueron calculados de forma determinista y local en el navegador (0 bytes subidos, 0 % IA generativa, motor MIT reproducible).');
  const capsule = buildCarelessAuditCapsule({ locale, tier, tableTitle, tableHeaders, tableRows, methodsText });
  const verifyLine = isEn
    ? `Independent 1-click verification (table + R replication script): ${capsule.url}`
    : (isPt ? `Verificação independente em 1 clique (tabela + script R): ${capsule.url}` : isFr ? `Vérification indépendante en 1 clic (tableau + script R) : ${capsule.url}` : `Verificación independiente en 1 clic (tabla + script R): ${capsule.url}`);
  const provLine = `BIVEC Open Lab · CarelessAudit v1.0.0 (MIT · 0-PII Local · 0 % IA) · SHA-256 archivo: ${sha256 || 'local'} · Cápsula: ${capsule.shortSha}`;

  const bodyXml = [
    paraXml(secTitle, { bold: true, size: 28, color: '142B47', after: 180, keepNext: true }),
    paraXml(tblLabel, { bold: true, size: 24, after: 40, keepNext: true }),
    paraXml(tableTitle, { italic: true, size: 24, after: 120, keepNext: true }),
    apaTableXml(tableHeaders, tableRows),
    paraXml(noteText, { italic: true, size: 20, color: '334155', before: 100, after: 220 }),
    paraXml(methHeading, { bold: true, size: 24, color: '142B47', before: 80, after: 100, keepNext: true }),
    ...String(methodsText || '').split(/\n+/).filter(Boolean).map(p => paraXml(p, { size: 24, after: 140 })),
    paraXml(aiHeading, { bold: true, size: 20, color: '142B47', before: 160, after: 60, keepNext: true }),
    paraXml(aiBody, { size: 19, color: '334155', after: 80 }),
    paraXml(verifyLine, { size: 17, color: '1D4ED8', after: 100 }),
    paraXml(provLine, { size: 18, color: '64748B', before: 80, after: 0 })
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


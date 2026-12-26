/**
 * Unicode-Safe Cross-Row Open-Text Forensics (Zero ESL-Biased Perplexity/Burstiness!).
 * 3-stage sub-quadratic O(N) architecture:
 *  Stage 1: NFKC + ZWSP/BiDi strip + Unicode \p{L}\p{M}\p{N} exact-hash collapse (exempts short replies <15 cp)
 *  Stage 2: Script-aware shingling (CJK/Thai char 3-grams; space-delimited char 5-grams + word 3-grams)
 *           + Kirsch-Mitzenmacher 64-perm MinHash in flat Uint32Array
 *  Stage 3: Zero-alloc numeric LSH (16 bands x 4 rows) + Union-Find DSU + exact Jaccard verification (>= 0.80)
 *  Stage 4: Literal ES / EN / PT pasted LLM chat-wrapper markers ONLY (never perplexity/burstiness!)
 */

import { SEEDS } from './prng.js?v=5';

const CJK_OR_THAI_RE = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Thai}/u;
const INVISIBLE_SPOOF_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g;
const UNICODE_PUNCT_SYM_RE = /[\p{P}\p{S}]+/gu;

// Literal copy-paste LLM boilerplate wrappers ONLY (ES / EN / PT / ID / DE)
// Uses Unicode-aware boundaries (?<![\p{L}\p{N}_])...(?![\p{L}\p{N}_]) so accented words like "está" ALWAYS match!
const LLM_WRAPPER_PATTERNS = [
  // English
  /(?<![\p{L}\p{N}_])as an (?:ai|artificial intelligence)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])as a (?:large )?language model(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])i cannot fulfill this request(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])i(?:'m| am) sorry,?\s+(?:but )?i cannot (?:assist|help|fulfill|provide)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])(?:certainly|sure|of course)!\s+here (?:is|are)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])here(?:'s| is) a (?:possible |suggested |sample |draft )?(?:response|answer)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])regenerate response(?![\p{L}\p{N}_])/iu,
  // Spanish
  /(?<![\p{L}\p{N}_])como (?:un )?modelo de lenguaje(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])como (?:una )?(?:inteligencia artificial|ia)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])como asistente de ia(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])no puedo cumplir con esta solicitud(?![\p{L}\p{N}_])/iu,
  /(?:¡|(?<![\p{L}\p{N}_]))(?:claro|por supuesto)!\s+aqu[ií] (?:tienes|est[aá]n?)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])regenerar respuesta(?![\p{L}\p{N}_])/iu,
  // Portuguese
  /(?<![\p{L}\p{N}_])como (?:um )?modelo de linguagem(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])como (?:uma )?(?:intelig[eê]ncia artificial|ia)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])como assistente de ia(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])n[aã]o posso atender a esta solicita[çc][aã]o(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])(?:claro|com certeza)!\s+aqui est[aáã]o?(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])regenerar resposta(?![\p{L}\p{N}_])/iu,
  // Indonesian
  /(?<![\p{L}\p{N}_])sebagai (?:sebuah )?model bahasa(?:\s+(?:ai|besar))?(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])sebagai (?:sebuah |asisten )?(?:ai|kecerdasan buatan)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])saya tidak dapat memenuhi permintaan ini(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])(?:tentu|tentu saja|baik)!\s+berikut (?:ini )?(?:adalah|merupakan|beberapa|saran|contoh|jawaban)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])buat ulang respons(?![\p{L}\p{N}_])/iu,
  // German
  /(?<![\p{L}\p{N}_])als (?:ein )?(?:ki-)?sprachmodell(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])als gro(?:ß|ss)es sprachmodell(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])als (?:eine )?(?:k[üu]nstliche intelligenz|ki-assistent|ki)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])ich kann diese anfrage nicht erf[üu]llen(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])(?:gerne|nat[üu]rlich|selbstverst[äa]ndlich)!\s+hier (?:ist|sind)(?![\p{L}\p{N}_])/iu,
  /(?<![\p{L}\p{N}_])antwort neu generieren(?![\p{L}\p{N}_])/iu
];

// Honest standard "no comment" / non-substantive replies exempted from exact/near duplicate flags (5 languages)
const BENIGN_FILLER_REPLIES = new Set([
  // EN
  'no comment', 'no comments', 'no comments at this time', 'nothing to add', 'nothing to add at this time',
  'none at the moment', 'everything is fine', 'no feedback', 'all good', 'not applicable', 'no additional comments',
  'i have no comments', 'nothing further to add',
  // ES
  'sin comentarios', 'ningun comentario', 'ningún comentario', 'sin comentarios adicionales',
  'no tengo comentarios', 'no tengo nada que agregar', 'nada que agregar', 'nada que añadir',
  'todo esta bien', 'todo está bien', 'todo esta muy bien', 'todo está muy bien',
  'ninguna observacion', 'ninguna observación', 'sin observaciones',
  // PT
  'sem comentarios', 'sem comentários', 'nenhum comentario', 'nenhum comentário',
  'sem comentarios adicionais', 'sem comentários adicionais', 'nada a declarar',
  'nada a acrescentar', 'nao tenho nada a acrescentar', 'não tenho nada a acrescentar',
  'tudo certo', 'tudo bem', 'sem observacoes', 'sem observações',
  // ID
  'tidak ada', 'tidak ada komentar', 'tidak ada saran', 'tidak ada masukan',
  'belum ada', 'belum ada masukan', 'belum ada saran', 'cukup baik',
  'sudah cukup baik', 'sudah baik', 'tidak ada yang perlu ditambahkan',
  // DE
  'keine', 'keine angabe', 'keine angaben', 'keine anmerkungen', 'keine weiteren anmerkungen',
  'keine kommentare', 'keine weiteren kommentare', 'keine weiteren angaben',
  'nichts hinzuzufuegen', 'nichts hinzuzufügen', 'alles in ordnung', 'alles gut', 'kein kommentar'
]);

export function normalizeUnicodeText(s) {
  if (!s) return '';
  return String(s)
    .normalize('NFKC')
    .toLowerCase()
    .replace(INVISIBLE_SPOOF_RE, '')
    .replace(UNICODE_PUNCT_SYM_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function codepointLength(str) {
  let count = 0;
  for (const _ of str) count++;
  return count;
}

function fnv1a32(str, seedOffset = 0) {
  let h = (0x811c9dc5 ^ seedOffset) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function dualHash64Key(str) {
  const h1 = fnv1a32(str, 0);
  const h2 = fnv1a32(str, 0x9e3779b9);
  return (h1 * 4294967296) + h2; // exact up to 53 bits if combined carefully; use string only for exact map
}

export function buildShingles(normText) {
  const set = new Set();
  const cps = Array.from(normText);
  const len = cps.length;
  if (CJK_OR_THAI_RE.test(normText)) {
    const compact = cps.filter(c => c !== ' ');
    const g = 3;
    for (let i = 0; i + g <= compact.length; i++) {
      set.add('c3:' + compact.slice(i, i + g).join(''));
    }
  } else {
    const gChar = 5;
    for (let i = 0; i + gChar <= len; i++) {
      set.add('c5:' + cps.slice(i, i + gChar).join(''));
    }
    const words = normText.split(' ').filter(Boolean);
    for (let i = 0; i + 3 <= words.length; i++) {
      set.add('w3:' + words[i] + ' ' + words[i + 1] + ' ' + words[i + 2]);
    }
  }
  return set;
}

export function exactJaccard(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  const small = setA.size <= setB.size ? setA : setB;
  const large = setA.size <= setB.size ? setB : setA;
  let inter = 0;
  for (const s of small) {
    if (large.has(s)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

/**
 * Runs complete Unicode-safe cross-row open-text forensics on an array of strings (length N).
 */
export function computeOpenTextForensics(texts, options = {}) {
  const n = texts ? texts.length : 0;
  const minExactLen = options.minExactLen ?? 15;
  const minNearLen = options.minNearLen ?? 25;
  const jaccardThreshold = options.jaccardThreshold ?? 0.80;

  const exactDupFlag = new Uint8Array(n);
  const exactDupHigh = new Uint8Array(n);
  const nearDupFlag = new Uint8Array(n);
  const llmWrapperFlag = new Uint8Array(n);
  const anyFlag = new Uint8Array(n);
  const clusterId = new Int32Array(n).fill(-1);
  const maxJaccard = new Float64Array(n).fill(0);

  if (n === 0) {
    return { exactDupFlag, exactDupHigh, nearDupFlag, llmWrapperFlag, anyFlag, clusterId, maxJaccard, exactClusters: [], nearPairs: [] };
  }

  // Stage 1 + Stage 4: Exact normalized hash collapse & literal LLM wrapper scan
  const normTexts = new Array(n);
  const exactGroups = new Map(); // normText -> array of row indices

  for (let i = 0; i < n; i++) {
    const raw = texts[i] || '';
    if (raw) {
      // Strip invisible spoof characters + NFKC before LLM wrapper test so ZWSP/NBSP cannot evade regex
      const cleanedForWrapper = String(raw).normalize('NFKC').replace(INVISIBLE_SPOOF_RE, '').replace(/\u00A0/g, ' ');
      for (let p = 0; p < LLM_WRAPPER_PATTERNS.length; p++) {
        if (LLM_WRAPPER_PATTERNS[p].test(cleanedForWrapper)) {
          llmWrapperFlag[i] = 1;
          anyFlag[i] = 1;
          break;
        }
      }
    }

    const norm = normalizeUnicodeText(raw);
    normTexts[i] = norm;
    const cpLen = codepointLength(norm);
    if (cpLen >= minExactLen && !BENIGN_FILLER_REPLIES.has(norm)) {
      let arr = exactGroups.get(norm);
      if (!arr) { arr = []; exactGroups.set(norm, arr); }
      arr.push(i);
    }
  }

  const exactClusters = [];
  let nextCluster = 0;
  const uniqueLong = []; // { norm, cpLen, rows, shingles }

  for (const [norm, rows] of exactGroups.entries()) {
    const cpLen = codepointLength(norm);
    if (rows.length >= 2) {
      const cid = nextCluster++;
      const isHigh = cpLen >= 30 || rows.length >= 3;
      exactClusters.push({ clusterId: cid, count: rows.length, cpLen, isHigh, rows });
      for (const r of rows) {
        exactDupFlag[r] = 1;
        if (isHigh) exactDupHigh[r] = 1;
        anyFlag[r] = 1;
        clusterId[r] = cid;
        maxJaccard[r] = 1.0;
      }
    }
    if (cpLen >= minNearLen) {
      uniqueLong.push({ norm, cpLen, rows, shingles: null });
    }
  }

  // Stage 2 & 3: Near-duplicate Jaccard (Exact pairwise if U <= 500; MinHash + zero-alloc LSH + DSU if U > 500)
  const U = uniqueLong.length;
  const nearPairs = [];

  if (U >= 2) {
    // Union-Find DSU over unique strings
    const parent = new Int32Array(U);
    for (let u = 0; u < U; u++) parent[u] = u;
    const find = (x) => {
      while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
      return x;
    };
    const unite = (a, b) => {
      const ra = find(a), rb = find(b);
      if (ra !== rb) parent[rb] = ra;
    };

    // Small bounded LRU cache for on-demand shingle sets (prevents 1.5 GB OOM on 50k open-text surveys!)
    const shingleCache = new Map();
    const MAX_SHINGLE_CACHE = 512;
    const getShingles = (u) => {
      if (uniqueLong[u].shingles) return uniqueLong[u].shingles;
      let s = shingleCache.get(u);
      if (s) return s;
      s = buildShingles(uniqueLong[u].norm);
      if (shingleCache.size >= MAX_SHINGLE_CACHE) {
        shingleCache.delete(shingleCache.keys().next().value);
      }
      shingleCache.set(u, s);
      return s;
    };

    const verifyAndLink = (a, b) => {
      const j = exactJaccard(getShingles(a), getShingles(b));
      if (j >= jaccardThreshold) {
        unite(a, b);
        nearPairs.push({ uA: a, uB: b, jaccard: j });
        for (const r of uniqueLong[a].rows) {
          nearDupFlag[r] = 1;
          anyFlag[r] = 1;
          if (j > maxJaccard[r]) maxJaccard[r] = j;
        }
        for (const r of uniqueLong[b].rows) {
          nearDupFlag[r] = 1;
          anyFlag[r] = 1;
          if (j > maxJaccard[r]) maxJaccard[r] = j;
        }
      }
    };

    if (U <= 500) {
      for (let u = 0; u < U; u++) {
        uniqueLong[u].shingles = buildShingles(uniqueLong[u].norm);
      }
      for (let a = 0; a < U; a++) {
        for (let b = a + 1; b < U; b++) {
          verifyAndLink(a, b);
        }
      }
    } else {
      // Streaming Kirsch-Mitzenmacher MinHash (K = 64, 16 bands x 4 rows) without retaining shingle sets in RAM!
      const K = 64;
      const BANDS = 16;
      const ROWS_PER_BAND = 4;
      const sigs = new Uint32Array(U * K);
      sigs.fill(0xffffffff);

      for (let u = 0; u < U; u++) {
        const base = u * K;
        const shSet = buildShingles(uniqueLong[u].norm);
        for (const sh of shSet) {
          const h1 = fnv1a32(sh, SEEDS.MINHASH);
          const h2 = (fnv1a32(sh, SEEDS.MINHASH ^ 0x5bd1e995) | 1) >>> 0;
          for (let k = 0; k < K; k++) {
            const hv = (h1 + Math.imul(k, h2)) >>> 0;
            if (hv < sigs[base + k]) sigs[base + k] = hv;
          }
        }
      }

      // Zero-alloc numeric LSH with capped bucket representatives (immune to super-buckets!)
      const MAX_BUCKET_REPS = 16;
      const testedPairs = new Set();

      for (let band = 0; band < BANDS; band++) {
        const headMap = new Map();
        const nextPtr = new Int32Array(U).fill(-1);
        const countMap = new Map();
        const kStart = band * ROWS_PER_BAND;

        for (let u = 0; u < U; u++) {
          const base = u * K + kStart;
          let hA = (0x811c9dc5 ^ band) >>> 0;
          let hB = (0x9e3779b9 ^ band) >>> 0;
          for (let r = 0; r < ROWS_PER_BAND; r++) {
            const val = sigs[base + r];
            hA = Math.imul(hA ^ val, 0x01000193) >>> 0;
            hB = Math.imul(hB ^ ((val >>> 16) | (val << 16)), 0x85ebca6b) >>> 0;
          }
          const key = (hA & 0x1fffff) * 4294967296 + hB;

          const head = headMap.get(key);
          if (head === undefined) {
            headMap.set(key, u);
            countMap.set(key, 1);
          } else {
            let cur = head;
            let checked = 0;
            while (cur !== -1 && checked < MAX_BUCKET_REPS) {
              const pKey = cur < u ? (cur * U + u) : (u * U + cur);
              if (!testedPairs.has(pKey)) {
                testedPairs.add(pKey);
                verifyAndLink(cur, u);
              }
              cur = nextPtr[cur];
              checked++;
            }
            const cnt = countMap.get(key);
            if (cnt < MAX_BUCKET_REPS) {
              nextPtr[u] = head;
              headMap.set(key, u);
              countMap.set(key, cnt + 1);
            }
          }
        }
      }
    }

    // Unified DSU clusterId assignment (reuses existing exact clusterId when near-duplicate links to exact cluster!)
    const rootToCid = new Map();
    for (let u = 0; u < U; u++) {
      const root = find(u);
      const anyNear = uniqueLong[u].rows.some(r => nearDupFlag[r] === 1);
      if (!anyNear) continue;
      if (!rootToCid.has(root)) {
        const existing = uniqueLong[u].rows.map(r => clusterId[r]).find(id => id !== -1);
        if (existing !== undefined) rootToCid.set(root, existing);
      }
    }
    for (let u = 0; u < U; u++) {
      const root = find(u);
      const anyNear = uniqueLong[u].rows.some(r => nearDupFlag[r] === 1);
      if (!anyNear) continue;
      let cid = rootToCid.get(root);
      if (cid === undefined) {
        cid = nextCluster++;
        rootToCid.set(root, cid);
      }
      for (const r of uniqueLong[u].rows) {
        clusterId[r] = cid;
      }
    }
  }

  return {
    exactDupFlag, exactDupHigh, nearDupFlag, llmWrapperFlag, anyFlag,
    clusterId, maxJaccard, exactClusters, nearPairs
  };
}

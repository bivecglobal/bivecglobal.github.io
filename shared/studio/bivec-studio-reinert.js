/* BIVEC Studio v27.0 — Lexical Hierarchical Classification Engine inspired by Reinert (CHD + 2D AFC + Illustrative Variables + Linked UCE Quotes)
 * 100% browser-local · Lightweight 5-language suffix stemming (distinct from desktop IRaMuTeQ morphological dictionaries) */
(function (global) {
  "use strict";

  const STOPWORDS = {
    pt: new Set("a,o,as,os,de,do,da,dos,das,em,no,na,nos,nas,por,pelo,pela,pelos,pelas,para,com,sem,sob,sobre,entre,até,após,desde,contra,que,quem,qual,quais,onde,quando,como,porque,pois,mas,porém,todavia,contudo,entretanto,ou,nem,se,caso,e,é,são,foi,foram,ser,estar,está,estão,estava,estou,sou,somos,ter,tem,têm,tenho,tinha,tinham,haver,há,fazer,faz,faço,fazemos,pode,posso,podem,um,uma,uns,umas,este,esta,estes,estas,esse,essa,esses,essas,aquele,aquela,isto,isso,aquilo,meu,minha,meus,minhas,seu,sua,seus,suas,nosso,nossa,nossos,nossas,eu,tu,você,vocês,ele,ela,nós,eles,elas,me,te,se,lhe,nos,não,sim,mais,menos,muito,muita,muitos,muitas,pouco,pouca,poucos,poucas,todo,toda,todos,todas,outro,outra,outros,outras,mesmo,mesma,já,ainda,sempre,nunca,também,apenas,só,somente,bem,mal,aqui,ali,lá,assim,então,né,tipo,tá,pra,pro,ao,aos,à,às,num,numa,desse,dessa,deste,desta,disso,disto,cada,durante,quase,vez,vezes,dia,dias,algo,alguém,coisa,coisas".split(",")),
    es: new Set("el,la,los,las,un,una,unos,unas,de,del,al,a,en,por,para,con,sin,sobre,entre,hasta,desde,contra,tras,durante,mediante,según,que,quien,quienes,cual,cuales,donde,cuando,como,porque,pues,pero,sino,aunque,mas,o,u,ni,si,sí,no,y,e,es,son,fue,fueron,ser,soy,somos,estar,está,están,estaba,estoy,estamos,tener,tiene,tienen,tenía,tengo,tenemos,haber,hay,hacer,hace,hago,hacemos,puede,puedo,pueden,poder,este,esta,estos,estas,ese,esa,esos,esas,aquel,aquella,esto,eso,aquello,mi,mis,tu,tus,su,sus,nuestro,nuestra,nuestros,nuestras,yo,tú,él,ella,nosotros,ellos,ellas,me,te,se,le,les,nos,lo,más,menos,muy,mucho,mucha,muchos,muchas,poco,poca,pocos,pocas,todo,toda,todos,todas,otro,otra,otros,otras,mismo,misma,ya,aún,todavía,siempre,nunca,también,solo,sólo,apenas,bien,mal,aquí,allí,así,entonces,bueno,cada,casi,vez,veces,hacia,algo,algún,alguna,algunos,alguien,cosa,cosas".split(",")),
    fr: new Set("le,la,les,un,une,des,du,de,d,au,aux,à,en,dans,par,pour,avec,sans,sur,sous,entre,vers,chez,depuis,pendant,contre,selon,que,qui,quoi,dont,où,quand,comment,pourquoi,car,mais,ou,et,donc,or,ni,si,ne,pas,non,oui,ce,cet,cette,ces,cela,ceci,ça,mon,ma,mes,ton,ta,tes,son,sa,ses,notre,nos,votre,vos,leur,leurs,je,tu,il,elle,on,nous,vous,ils,elles,me,te,se,lui,y,est,sont,été,être,suis,sommes,avoir,a,ont,avait,ai,fait,faire,peut,peux,peuvent,plus,moins,très,trop,peu,beaucoup,tout,toute,tous,toutes,autre,autres,même,mêmes,déjà,encore,toujours,jamais,aussi,seulement,bien,mal,ici,là,ainsi,alors,chaque,presque,fois,lors,après,avant,reste,restent,quelque,choses".split(",")),
    en: new Set("the,a,an,and,or,but,nor,so,yet,for,of,in,on,at,to,from,by,with,without,about,above,below,into,through,during,before,after,under,between,among,against,is,are,was,were,be,been,being,am,have,has,had,do,does,did,don,didn,doesn,wasn,weren,isn,aren,couldn,wouldn,shouldn,haven,hasn,won,can,will,would,shall,should,could,may,might,must,this,that,these,those,i,you,he,she,it,we,they,me,him,her,us,them,my,your,his,its,our,their,mine,yours,ours,theirs,who,whom,which,what,where,when,why,how,all,any,both,each,few,more,most,other,some,such,no,not,only,own,same,than,too,very,just,also,even,still,already,never,always,well,here,there,then,thus,much,many,often,remain,remains,really,thing,things,something".split(",")),
    de: new Set("der,die,das,den,dem,des,ein,eine,einer,einem,einen,eines,und,oder,aber,doch,denn,weil,dass,ob,wenn,als,wie,wo,wann,warum,in,im,an,am,auf,aus,bei,mit,nach,seit,von,vom,zu,zum,zur,für,gegen,ohne,um,über,unter,vor,hinter,zwischen,durch,ist,sind,war,waren,bin,sein,haben,hat,hatte,habe,werden,wird,wurde,kann,können,muss,müssen,ich,du,er,sie,es,wir,ihr,mein,dein,sein,unser,euer,nicht,kein,keine,sehr,mehr,viel,viele,alle,auch,noch,schon,nur,immer,nie,hier,dort,dann,so,etwas".split(","))
  };

  // Scientific, technical & domain-critical 2-letter acronyms preserved during tokenization
  const KEEP_2LETTER = new Set(["ia","ai","ph","o2","ti","ml","rr","ci","ic","iq","hr","or","km","sd","rh","it","bi","qa","qr","db","os","tv","pc","ip","ux","ui","fe","co"]);

  function stripAccents(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  // Exact 1-df chi-square survival function: P(X^2_1 >= x) = erfc(sqrt(x / 2))
  function erfcApprox(x) {
    const z = Math.abs(x);
    const t = 1 / (1 + 0.5 * z);
    const ans = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? ans : 2 - ans;
  }
  function chi2Df1P(chi2) {
    if (!Number.isFinite(chi2) || chi2 <= 0) return 1;
    if (global.BivecStudioStats && typeof global.BivecStudioStats.chi2Sf === "function") {
      return global.BivecStudioStats.chi2Sf(chi2, 1);
    }
    return Math.min(1, Math.max(0, erfcApprox(Math.sqrt(chi2 / 2))));
  }

  // Lightweight suffix normalization across ES, PT, FR, EN, DE (note: not a full morphological dictionary)
  function normalizeRoot(word, lang) {
    let w = stripAccents(word);
    if (w.length <= 4) return w;
    if (lang === "pt") {
      if (w.endsWith("coes") && w.length > 6) return w.slice(0, -4) + "cao";
      if (w.endsWith("oes") && w.length > 5) return w.slice(0, -3) + "ao";
      if (w.endsWith("ais") && w.length > 5) return w.slice(0, -3) + "al";
      if (w.endsWith("eis") && w.length > 5) return w.slice(0, -3) + "el";
      if (w.endsWith("res") && w.length > 5) return w.slice(0, -2);
      if (w.endsWith("mente") && w.length > 8) return w.slice(0, -5);
      if (w.endsWith("ando") && w.length > 7) return w.slice(0, -4) + "ar";
      if (w.endsWith("endo") && w.length > 7) return w.slice(0, -4) + "er";
      if (w.endsWith("indo") && w.length > 7) return w.slice(0, -4) + "ir";
      if (w.endsWith("s") && !w.endsWith("ss") && w.length > 4) return w.slice(0, -1);
    } else if (lang === "es") {
      if (w.endsWith("ciones") && w.length > 7) return w.slice(0, -2);
      if (w.endsWith("mente") && w.length > 8) return w.slice(0, -5);
      if (w.endsWith("ces") && w.length > 5) return w.slice(0, -3) + "z";
      if (w.endsWith("ando") && w.length > 7) return w.slice(0, -4) + "ar";
      if (w.endsWith("iendo") && w.length > 8) return w.slice(0, -5) + "er";
      if (w.endsWith("es") && w.length > 6 && /[rlndz]$/.test(w.slice(0, -2))) return w.slice(0, -2);
      if (w.endsWith("s") && w.length > 4) return w.slice(0, -1);
    } else if (lang === "fr") {
      if (w.endsWith("eaux") && w.length > 5) return w.slice(0, -1);
      if (w.endsWith("aux") && w.length > 5) return w.slice(0, -3) + "al";
      if (w.endsWith("tions") && w.length > 7) return w.slice(0, -1);
      if (w.endsWith("ment") && w.length > 8) return w.slice(0, -4);
      if (w.endsWith("ant") && w.length > 6) return w.slice(0, -3) + "er";
      if (w.endsWith("s") && w.length > 4) return w.slice(0, -1);
      if (w.endsWith("x") && w.length > 5) return w.slice(0, -1);
    } else if (lang === "en") {
      if (w.endsWith("ies") && w.length > 5) return w.slice(0, -3) + "y";
      if (w.endsWith("ation") && w.length > 8) return w.slice(0, -5) + "e";
      if (w.endsWith("ment") && w.length > 7) return w.slice(0, -4);
      if (w.endsWith("ing") && w.length > 6) return w.slice(0, -3);
      if (w.endsWith("ed") && w.length > 5) return w.slice(0, -2);
      if (w.endsWith("ly") && w.length > 6) return w.slice(0, -2);
      if (w.endsWith("s") && !w.endsWith("ss") && w.length > 4) return w.slice(0, -1);
    } else if (lang === "de") {
      if (w.endsWith("ungen") && w.length > 7) return w.slice(0, -2);
      if (w.endsWith("heiten") && w.length > 8) return w.slice(0, -2);
      if (w.endsWith("keiten") && w.length > 8) return w.slice(0, -2);
      if (w.endsWith("ischen") && w.length > 8) return w.slice(0, -2);
      if (w.endsWith("lichen") && w.length > 8) return w.slice(0, -2);
      if (w.endsWith("ieren") && w.length > 7) return w.slice(0, -2);
      if (w.endsWith("ern") && w.length > 6) return w.slice(0, -1);
      if (w.endsWith("ten") && w.length > 6) return w.slice(0, -2);
      if (w.endsWith("en") && w.length > 6) return w.slice(0, -2);
      if (w.endsWith("er") && w.length > 6) return w.slice(0, -2);
      if (w.endsWith("es") && w.length > 6) return w.slice(0, -2);
    }
    return w;
  }

  // Parse classic IRaMuTeQ **** corpus OR plain multi-line text OR structured dataset rows
  function parseCorpusInput(input, opts) {
    opts = opts || {};
    const docs = [];
    if (typeof input === "string") {
      const txt = input.replace(/^\uFEFF/, "").trim();
      if (/^\*{4}\s+/m.test(txt)) {
        const blocks = txt.split(/^\*{4}\s+/m).filter(b => b.trim());
        blocks.forEach((blk, idx) => {
          const nl = blk.indexOf("\n");
          const header = nl >= 0 ? blk.slice(0, nl).trim() : "";
          const body = nl >= 0 ? blk.slice(nl + 1).trim() : blk.trim();
          const stars = (header.match(/\*[A-Za-z0-9_\u00C0-\u024F-]+/g) || []).map(s => s.toLowerCase());
          if (body) docs.push({ id: "D" + (idx + 1), stars, text: body });
        });
      } else {
        const paras = txt.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
        const list = paras.length >= 4 ? paras : txt.split(/\n+/).map(p => p.trim()).filter(Boolean);
        list.forEach((body, idx) => docs.push({ id: "D" + (idx + 1), stars: ["*doc_" + (idx + 1)], text: body }));
      }
    } else if (input && Array.isArray(input.rows)) {
      const cols = Array.isArray(input.columns) ? input.columns : (input.rows[0] ? Object.keys(input.rows[0]) : []);
      const textCol = opts.textCol || cols.find(c => input.schema && input.schema[c] && input.schema[c].type === "text") || cols[cols.length - 1];
      const metaCols = (opts.metaCols || []).filter(c => c && c !== textCol);
      input.rows.forEach((r, idx) => {
        const body = String(r[textCol] ?? "").trim();
        if (!body) return;
        const stars = metaCols.map(mc => {
          const val = String(r[mc] ?? "").trim().toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/gi, "_").replace(/^_|_$/g, "");
          return val ? ("*" + mc.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_" + val) : "";
        }).filter(Boolean);
        docs.push({ id: "R" + (idx + 1), stars, text: body });
      });
    }
    return docs;
  }

  // Segment documents into UCE / Text Segments (~segSize words, never crossing document boundary)
  function segmentDocs(docs, segSize) {
    segSize = segSize || 36;
    const segs = [];
    for (const d of docs) {
      const sents = d.text.split(/(?<=[.!?;])\s+/).map(s => s.trim()).filter(Boolean);
      let buf = [], wc = 0;
      const flush = () => {
        if (buf.length) {
          segs.push({ docId: d.id, stars: d.stars, text: buf.join(" ") });
          buf = []; wc = 0;
        }
      };
      for (const s of sents) {
        const sw = s.split(/\s+/).length;
        if (wc > 0 && wc + sw > segSize) flush();
        buf.push(s); wc += sw;
        if (wc >= segSize) flush();
      }
      flush();
    }
    return segs;
  }

  // Tokenize segments -> Sparse Document-Feature Matrix (DFM) preserving best surface form per root
  function buildDFM(segments, lang, customStop, minFreq) {
    const sw = new Set();
    for (const w of (STOPWORDS[lang] || STOPWORDS.es)) {
      sw.add(w);
      sw.add(stripAccents(w));
    }
    (customStop || []).forEach(w => { const t = w.toLowerCase().trim(); if (t) { sw.add(t); sw.add(stripAccents(t)); } });
    const rootSurface = new Map(); // root -> Map(surface -> count)
    const docFreq = new Map();
    const segTokens = [];

    for (const seg of segments) {
      const words = (seg.text.match(/[A-Za-z0-9\u00C0-\u024F]{2,}/g) || []);
      const rootsInSeg = new Set();
      for (const raw of words) {
        const low = raw.toLowerCase();
        const plain = stripAccents(low);
        if (/^\d+$/.test(low)) continue;
        if (low.length === 2 && !KEEP_2LETTER.has(plain)) continue;
        if (sw.has(low) || sw.has(plain)) continue;
        const root = low.length === 2 ? plain : normalizeRoot(low, lang);
        if ((root.length < 3 && !KEEP_2LETTER.has(root)) || sw.has(root)) continue;
        rootsInSeg.add(root);
        if (!rootSurface.has(root)) rootSurface.set(root, new Map());
        const sm = rootSurface.get(root);
        sm.set(low, (sm.get(low) || 0) + 1);
      }
      for (const r of rootsInSeg) docFreq.set(r, (docFreq.get(r) || 0) + 1);
      segTokens.push(Array.from(rootsInSeg));
    }

    const minDf = Math.max(2, minFreq || 3);
    const vocab = [];
    const rootToId = new Map();
    const surfaceLabel = [];
    for (const [root, df] of docFreq.entries()) {
      if (df >= minDf && df < segments.length * 0.92) {
        rootToId.set(root, vocab.length);
        vocab.push(root);
        // Pick most frequent real surface form (never ugly chopped stems!)
        let bestW = root, bestC = -1;
        for (const [surf, c] of rootSurface.get(root).entries()) {
          if (c > bestC) { bestC = c; bestW = surf; }
        }
        surfaceLabel.push(bestW);
      }
    }

    // Sparse rows: array of sorted term IDs per segment
    const rows = segTokens.map(rList => {
      const ids = [];
      for (const r of rList) {
        const id = rootToId.get(r);
        if (id !== undefined) ids.push(id);
      }
      return ids;
    });

    return { vocab, surfaceLabel, rows, V: vocab.length };
  }

  // Exact 2x2 Chi-Square for term over-representation in a class (signed: positive if over-represented)
  function chi2Signed(a, b, c, d) {
    const N = a + b + c + d;
    if (N === 0) return 0;
    const denom = (a + b) * (c + d) * (a + c) * (b + d);
    if (denom <= 0) return 0;
    const det = a * d - b * c;
    const chi2 = (N * det * det) / denom;
    return det >= 0 ? chi2 : -chi2;
  }

  // Exact Reinert Bipartition on a subset of segment indices (1st CA axis via deflated power iteration + O(nnz) chi2 sweep)
  function bipartitionSubset(segIndices, dfm) {
    const M = segIndices.length;
    if (M < 6) return null;

    // Active terms within this subset (freq >= 2)
    const tFreq = new Int32Array(dfm.V);
    let totalNnz = 0;
    for (const si of segIndices) {
      for (const tid of dfm.rows[si]) { tFreq[tid]++; totalNnz++; }
    }
    const activeTerms = [];
    const globalToLocal = new Int32Array(dfm.V).fill(-1);
    for (let t = 0; t < dfm.V; t++) {
      if (tFreq[t] >= 2 && tFreq[t] < M) {
        globalToLocal[t] = activeTerms.length;
        activeTerms.push(t);
      }
    }
    const K = activeTerms.length;
    if (K < 3 || totalNnz === 0) return null;

    // Build local sparse rows + marginals
    const locRows = [];
    const rSum = new Float64Array(M);
    const cSum = new Float64Array(K);
    let Ntot = 0;
    for (let i = 0; i < M; i++) {
      const arr = [];
      for (const tid of dfm.rows[segIndices[i]]) {
        const lt = globalToLocal[tid];
        if (lt >= 0) { arr.push(lt); rSum[i]++; cSum[lt]++; Ntot++; }
      }
      locRows.push(arr);
    }
    if (Ntot === 0) return null;

    // 1st non-trivial CA right singular vector via deflated Power Iteration (deterministic init)
    const invSqrtR = new Float64Array(M);
    const invSqrtC = new Float64Array(K);
    const sqrtR = new Float64Array(M);
    const sqrtC = new Float64Array(K);
    for (let i = 0; i < M; i++) { sqrtR[i] = Math.sqrt(rSum[i] / Ntot); invSqrtR[i] = rSum[i] > 0 ? 1 / Math.sqrt(rSum[i]) : 0; }
    for (let j = 0; j < K; j++) { sqrtC[j] = Math.sqrt(cSum[j] / Ntot); invSqrtC[j] = cSum[j] > 0 ? 1 / Math.sqrt(cSum[j]) : 0; }

    let v = new Float64Array(K);
    for (let j = 0; j < K; j++) v[j] = Math.sin((j + 1) * 1.6180339);
    // Deflate trivial component sqrtC
    const deflate = (vec, base) => {
      let dot = 0;
      for (let i = 0; i < vec.length; i++) dot += vec[i] * base[i];
      for (let i = 0; i < vec.length; i++) vec[i] -= dot * base[i];
      let norm = 0;
      for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
      norm = Math.sqrt(norm) || 1;
      for (let i = 0; i < vec.length; i++) vec[i] /= norm;
    };
    deflate(v, sqrtC);

    const u = new Float64Array(M);
    for (let iter = 0; iter < 28; iter++) {
      u.fill(0);
      for (let i = 0; i < M; i++) {
        if (rSum[i] === 0) continue;
        let acc = 0;
        for (const j of locRows[i]) acc += invSqrtC[j] * v[j];
        u[i] = acc * invSqrtR[i];
      }
      deflate(u, sqrtR);
      v.fill(0);
      for (let i = 0; i < M; i++) {
        if (rSum[i] === 0) continue;
        const ui = u[i] * invSqrtR[i];
        for (const j of locRows[i]) v[j] += ui * invSqrtC[j];
      }
      deflate(v, sqrtC);
    }

    // Canonical sign for 100% deterministic reproducibility
    let maxIdx = 0;
    for (let i = 1; i < M; i++) if (Math.abs(u[i]) > Math.abs(u[maxIdx])) maxIdx = i;
    if (u[maxIdx] < 0) for (let i = 0; i < M; i++) u[i] = -u[i];

    // Row coordinates along 1st CA axis -> sort segments -> sweep split maximizing total sum of 2x2 chi2
    const order = Array.from({ length: M }, (_, i) => i).sort((a, b) => u[a] - u[b]);
    const g1Count = new Int32Array(K);
    const totalTermDoc = new Int32Array(K);
    for (let i = 0; i < M; i++) for (const j of locRows[i]) totalTermDoc[j]++;

    let bestCut = Math.floor(M / 2), bestScore = -1;
    const minSide = Math.max(3, Math.floor(M * 0.14));
    for (let pos = 0; pos < M - 1; pos++) {
      const idx = order[pos];
      for (const j of locRows[idx]) g1Count[j]++;
      const n1 = pos + 1, n2 = M - n1;
      if (n1 < minSide || n2 < minSide) continue;
      let score = 0;
      for (let j = 0; j < K; j++) {
        const a = g1Count[j], b = totalTermDoc[j] - a;
        const c = n1 - a, d = n2 - b;
        score += Math.abs(chi2Signed(a, b, c, d));
      }
      if (score > bestScore) { bestScore = score; bestCut = pos; }
    }

    // Initial partition + Reinert iterative refinement (up to 6 passes)
    const side = new Uint8Array(M); // 0 = left, 1 = right
    for (let pos = bestCut + 1; pos < M; pos++) side[order[pos]] = 1;

    const c0 = new Int32Array(K), c1 = new Int32Array(K);
    let n0 = 0, n1 = 0;
    for (let i = 0; i < M; i++) {
      if (side[i] === 0) { n0++; for (const j of locRows[i]) c0[j]++; }
      else { n1++; for (const j of locRows[i]) c1[j]++; }
    }

    for (let pass = 0; pass < 6; pass++) {
      let moved = 0;
      // Precompute term scores (positive favors side 0, negative favors side 1)
      const wTerm = new Float64Array(K);
      for (let j = 0; j < K; j++) {
        wTerm[j] = chi2Signed(c0[j], c1[j], n0 - c0[j], n1 - c1[j]);
      }
      for (let i = 0; i < M; i++) {
        let s0 = 0;
        for (const j of locRows[i]) s0 += wTerm[j];
        const target = s0 >= 0 ? 0 : 1;
        if (target !== side[i] && ((side[i] === 0 && n0 > minSide) || (side[i] === 1 && n1 > minSide))) {
          side[i] = target;
          if (target === 0) { n0++; n1--; for (const j of locRows[i]) { c0[j]++; c1[j]--; } }
          else { n1++; n0--; for (const j of locRows[i]) { c1[j]++; c0[j]--; } }
          moved++;
        }
      }
      if (moved === 0) break;
    }

    const left = [], right = [];
    for (let i = 0; i < M; i++) {
      if (side[i] === 0) left.push(segIndices[i]);
      else right.push(segIndices[i]);
    }
    return left.length >= 3 && right.length >= 3 ? [left, right] : null;
  }

  // Run Lexical Hierarchical Classification inspired by Reinert (single-pass bipartition + 2D AFC + Linked Quotes)
  function runReinertCHD(input, opts) {
    opts = opts || {};
    const lang = (opts.lang || "es").slice(0, 2).toLowerCase();
    const targetK = Math.max(2, Math.min(8, Number(opts.k || 4)));
    const segSize = Number(opts.segSize || 36);
    const minFreq = Number(opts.minFreq || 2);
    const customStop = opts.customStop || [];

    const docs = parseCorpusInput(input, opts);
    const segments = segmentDocs(docs, segSize);
    const dfm = buildDFM(segments, lang, customStop, minFreq);

    const validSegs = [];
    for (let i = 0; i < segments.length; i++) if (dfm.rows[i].length >= 2) validSegs.push(i);
    if (validSegs.length < 6 || dfm.V < 4) {
      const errMap = {
        es: "Corpus demasiado pequeño para la clasificación jerárquica (se requieren ≥ 6 segmentos con vocabulario suficiente).",
        pt: "Corpus muito pequeno para classificação hierárquica (são necessários ≥ 6 segmentos com vocabulário suficiente).",
        fr: "Corpus trop court pour la classification hiérarchique (≥ 6 segments riches requis).",
        de: "Korpus zu klein für die hierarchische Klassifikation (mindestens 6 inhaltsreiche Segmente erforderlich).",
        en: "Corpus too small for hierarchical lexical classification (need ≥ 6 rich segments)."
      };
      return { error: errMap[lang] || errMap.en, totalSegments: segments.length, classifiedCount: 0, retentionPct: 0, classes: [], afc: { points: [], var1: 0, var2: 0 } };
    }

    // Recursive single-pass bipartition of the largest class until targetK classes
    // (Note: lightweight browser-local implementation inspired by Reinert, without desktop IRaMuTeQ double-grid crossing)
    let clusters = [validSegs.slice()];
    while (clusters.length < targetK) {
      clusters.sort((a, b) => b.length - a.length);
      let splitDone = false;
      for (let i = 0; i < clusters.length; i++) {
        const sp = bipartitionSubset(clusters[i], dfm);
        if (sp) {
          clusters.splice(i, 1, sp[0], sp[1]);
          splitDone = true;
          break;
        }
      }
      if (!splitDone) break;
    }

    const K = clusters.length;
    const segClass = new Int32Array(segments.length).fill(0);
    clusters.forEach((cl, idx) => cl.forEach(si => { segClass[si] = idx + 1; }));

    // Compute per-class lexical profiles (chi2, exact df=1 p-value, frequency, illustrative *variables, verbatim UCE quotes)
    const totalClassified = clusters.reduce((s, c) => s + c.length, 0);
    const globalTermDoc = new Int32Array(dfm.V);
    const starAll = new Map();
    for (const cl of clusters) {
      for (const si of cl) {
        for (const t of dfm.rows[si]) globalTermDoc[t]++;
        for (const st of segments[si].stars) starAll.set(st, (starAll.get(st) || 0) + 1);
      }
    }

    const classes = [];
    for (let cIdx = 0; cIdx < K; cIdx++) {
      const cl = clusters[cIdx];
      const nC = cl.length;
      const inTerm = new Int32Array(dfm.V);
      const inStar = new Map();
      for (const si of cl) {
        for (const t of dfm.rows[si]) inTerm[t]++;
        for (const st of segments[si].stars) inStar.set(st, (inStar.get(st) || 0) + 1);
      }
      const sigWords = [];
      const fallbackWords = [];
      const wordChiMap = new Float64Array(dfm.V);
      for (let t = 0; t < dfm.V; t++) {
        if (inTerm[t] === 0) continue;
        const chi = chi2Signed(inTerm[t], globalTermDoc[t] - inTerm[t], nC - inTerm[t], (totalClassified - nC) - (globalTermDoc[t] - inTerm[t]));
        if (chi > 0) wordChiMap[t] = chi;
        if (chi >= 3.841) {
          sigWords.push({
            termId: t,
            word: dfm.surfaceLabel[t],
            freqIn: inTerm[t],
            freqTotal: globalTermDoc[t],
            pctIn: (100 * inTerm[t]) / Math.max(1, globalTermDoc[t]),
            chi2: chi,
            p: chi2Df1P(chi),
            significant: true
          });
        } else if (chi >= 2.706) {
          fallbackWords.push({
            termId: t,
            word: dfm.surfaceLabel[t],
            freqIn: inTerm[t],
            freqTotal: globalTermDoc[t],
            pctIn: (100 * inTerm[t]) / Math.max(1, globalTermDoc[t]),
            chi2: chi,
            p: chi2Df1P(chi),
            significant: false
          });
        }
      }
      sigWords.sort((a, b) => b.chi2 - a.chi2);
      fallbackWords.sort((a, b) => b.chi2 - a.chi2);
      // Primary: p < 0.05 (chi2 >= 3.841). Only include p < 0.10 exploratory fallback if fewer than 3 terms pass p < 0.05.
      const words = sigWords.length >= 3 ? sigWords : sigWords.concat(fallbackWords.slice(0, Math.max(0, 3 - sigWords.length)));

      // Illustrative *variables associated with this class (p < 0.05, chi2 >= 3.841)
      const illust = [];
      for (const [st, cnt] of inStar.entries()) {
        const totSt = starAll.get(st) || cnt;
        const chi = chi2Signed(cnt, totSt - cnt, nC - cnt, (totalClassified - nC) - (totSt - cnt));
        if (chi >= 3.841) illust.push({ star: st, count: cnt, pct: (100 * cnt) / totSt, chi2: chi, p: chi2Df1P(chi) });
      }
      illust.sort((a, b) => b.chi2 - a.chi2);

      // Verbatim UCE quotes ranked by sum of positive chi2 of terms present
      const quotes = cl.map(si => {
        let score = 0;
        const hits = [];
        for (const t of dfm.rows[si]) {
          if (wordChiMap[t] >= 3.841) { score += wordChiMap[t]; hits.push(dfm.surfaceLabel[t]); }
        }
        return {
          segIndex: si + 1,
          docId: segments[si].docId,
          stars: segments[si].stars,
          text: segments[si].text,
          score: +score.toFixed(1),
          hits: hits.slice(0, 6)
        };
      }).sort((a, b) => b.score - a.score);

      const w1 = (words[0] && words[0].word) || "";
      const w2 = (words[1] && words[1].word) || "";
      const themeWord = ({ en: "Theme", fr: "Thème", de: "Thema", pt: "Tema", es: "Tema" })[lang] || "Theme";
      const topLabel = (w1 && w2 && (w1.length + w2.length + 3) <= 24)
        ? `${w1} / ${w2}`
        : (w1 || `${themeWord} ${cIdx + 1}`);
      classes.push({
        id: cIdx + 1,
        label: `C${cIdx + 1}: ${topLabel}`,
        count: nC,
        pct: (100 * nC) / totalClassified,
        topWords: words.slice(0, 15),
        illustrative: illust.slice(0, 6),
        quotes: quotes.slice(0, 10)
      });
    }

    // 2D Correspondence Factor Analysis (AFC) + Word Co-occurrence Similarity Network (IRaMuTeQ Analyse de Similitude / MST)
    const afc = computeClassWordAFC(classes, dfm, clusters);
    const similitud = computeSimilarityGraph(classes, dfm, clusters);
    const retentionPct = segments.length > 0 ? (100 * totalClassified) / segments.length : 0;

    return {
      lang,
      docsCount: docs.length,
      totalSegments: segments.length,
      classifiedCount: totalClassified,
      retentionPct,
      retentionWarning: retentionPct < 75.0,
      vocabSize: dfm.V,
      classes,
      afc,
      similitud
    };
  }

  function computeSimilarityGraph(classes, dfm, clusters) {
    const K = classes.length;
    if (K < 1) return { nodes: [], edges: [] };
    const perClass = K >= 5 ? 5 : (K >= 4 ? 6 : 8);
    const termMap = new Map();
    for (const cl of classes) {
      for (const tw of cl.topWords.slice(0, perClass)) {
        if (!termMap.has(tw.termId) || tw.chi2 > termMap.get(tw.termId).chi2) {
          termMap.set(tw.termId, {
            termId: tw.termId,
            label: tw.word,
            classId: cl.id,
            freq: tw.freqTotal,
            chi2: tw.chi2
          });
        }
      }
    }
    const nodes = Array.from(termMap.values()).slice(0, 26);
    const N = nodes.length;
    if (N < 4) return { nodes: [], edges: [] };

    const idxByTerm = new Map();
    nodes.forEach((nd, i) => { nd.idx = i; idxByTerm.set(nd.termId, i); });

    // Segment co-occurrence matrix
    const cooc = Array.from({ length: N }, () => new Int32Array(N));
    const allSegs = [].concat(...clusters);
    for (const si of allSegs) {
      const present = [];
      for (const t of dfm.rows[si]) {
        const idx = idxByTerm.get(t);
        if (idx !== undefined) present.push(idx);
      }
      for (let i = 0; i < present.length; i++) {
        for (let j = i + 1; j < present.length; j++) {
          const a = present[i], b = present[j];
          cooc[a][b]++;
          cooc[b][a]++;
        }
      }
    }

    // Build all candidate positive co-occurrence edges
    const allEdges = [];
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const w = cooc[i][j];
        if (w > 0) {
          const sameClass = nodes[i].classId === nodes[j].classId;
          allEdges.push({ a: i, b: j, weight: w, sameClass, score: w + (sameClass ? 0.35 : 0) });
        }
      }
    }
    allEdges.sort((x, y) => y.score - x.score);

    // Kruskal Maximum Spanning Tree (exact IRaMuTeQ Analyse de Similitude backbone)
    const parent = Array.from({ length: N }, (_, i) => i);
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    const mstEdges = [];
    const extraEdges = [];
    for (const e of allEdges) {
      const ra = find(e.a), rb = find(e.b);
      if (ra !== rb) {
        parent[ra] = rb;
        mstEdges.push(Object.assign({ isMst: true }, e));
      } else if (extraEdges.length < 6 && e.weight >= 2) {
        extraEdges.push(Object.assign({ isMst: false }, e));
      }
    }
    const edges = mstEdges.concat(extraEdges);

    // Compute degree & deterministic cluster-seeded Fruchterman-Reingold layout
    const deg = new Int32Array(N);
    for (const e of edges) { deg[e.a]++; deg[e.b]++; }
    const cxByClass = new Map();
    classes.forEach((cl, ci) => {
      const ang = (2 * Math.PI * ci) / Math.max(1, K) - Math.PI / 4;
      cxByClass.set(cl.id, { x: Math.cos(ang) * 0.62, y: Math.sin(ang) * 0.56 });
    });
    const classCounter = new Map();
    const pos = nodes.map((nd) => {
      const c = cxByClass.get(nd.classId) || { x: 0, y: 0 };
      const k = classCounter.get(nd.classId) || 0;
      classCounter.set(nd.classId, k + 1);
      const a = k * 2.3999632; // golden angle deterministic spread
      const r = 0.14 + 0.08 * Math.sqrt(k);
      return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r };
    });

    const maxW = Math.max(1, ...edges.map(e => e.weight));
    for (let iter = 0; iter < 95; iter++) {
      const disp = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
      const temp = 0.14 * (1 - iter / 100);
      // Repulsion between all node pairs
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          let dx = pos[i].x - pos[j].x;
          let dy = pos[i].y - pos[j].y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const same = nodes[i].classId === nodes[j].classId;
          const rep = (same ? 0.045 : 0.085) / (dist * dist);
          const fx = (dx / dist) * rep;
          const fy = (dy / dist) * rep;
          disp[i].x += fx; disp[i].y += fy;
          disp[j].x -= fx; disp[j].y -= fy;
        }
      }
      // Spring attraction along edges
      for (const e of edges) {
        const dx = pos[e.b].x - pos[e.a].x;
        const dy = pos[e.b].y - pos[e.a].y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const ideal = e.sameClass ? 0.28 : 0.52;
        const kPull = (e.isMst ? 0.55 : 0.25) * (0.6 + 0.6 * (e.weight / maxW));
        const f = (dist - ideal) * kPull;
        const fx = (dx / dist) * f;
        const fy = (dy / dist) * f;
        disp[e.a].x += fx; disp[e.a].y += fy;
        disp[e.b].x -= fx; disp[e.b].y -= fy;
      }
      // Gentle pull toward Reinert cluster anchor
      for (let i = 0; i < N; i++) {
        const anc = cxByClass.get(nodes[i].classId) || { x: 0, y: 0 };
        disp[i].x += (anc.x - pos[i].x) * 0.14;
        disp[i].y += (anc.y - pos[i].y) * 0.14;
        const mag = Math.hypot(disp[i].x, disp[i].y) || 1;
        const step = Math.min(mag, temp);
        pos[i].x = Math.max(-1.25, Math.min(1.25, pos[i].x + (disp[i].x / mag) * step));
        pos[i].y = Math.max(-1.15, Math.min(1.15, pos[i].y + (disp[i].y / mag) * step));
      }
    }

    // Normalize coordinates cleanly to [-1, 1]
    const xs = pos.map(p => p.x), ys = pos.map(p => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const spanX = (maxX - minX) || 1, spanY = (maxY - minY) || 1;
    const outNodes = nodes.map((nd, i) => ({
      id: i,
      label: nd.label,
      classId: nd.classId,
      freq: nd.freq,
      chi2: nd.chi2,
      degree: deg[i],
      x: ((pos[i].x - minX) / spanX) * 2 - 1,
      y: ((pos[i].y - minY) / spanY) * 2 - 1
    }));

    return { nodes: outNodes, edges };
  }

  function computeClassWordAFC(classes, dfm, clusters) {
    const K = classes.length;
    if (K < 3) return { points: [], var1: 0, var2: 0 };
    const topTermSet = new Map();
    for (const cl of classes) {
      for (const tw of cl.topWords.slice(0, 7)) {
        if (!topTermSet.has(tw.termId) || tw.chi2 > topTermSet.get(tw.termId).chi2) {
          topTermSet.set(tw.termId, { termId: tw.termId, label: tw.word, classId: cl.id, chi2: tw.chi2 });
        }
      }
    }
    const selTerms = Array.from(topTermSet.values());
    const W = selTerms.length;
    if (W < 3) return { points: [], var1: 0, var2: 0 };

    // Build K x W matrix
    const mat = Array.from({ length: K }, () => new Float64Array(W));
    let N = 0;
    const rSum = new Float64Array(K), cSum = new Float64Array(W);
    for (let c = 0; c < K; c++) {
      for (const si of clusters[c]) {
        const sSet = new Set(dfm.rows[si]);
        for (let w = 0; w < W; w++) {
          if (sSet.has(selTerms[w].termId)) { mat[c][w]++; rSum[c]++; cSum[w]++; N++; }
        }
      }
    }
    if (N === 0) return { points: [], var1: 0, var2: 0 };

    // Standardized residuals S (K x W)
    const S = Array.from({ length: K }, (_, i) => {
      const row = new Float64Array(W);
      for (let j = 0; j < W; j++) {
        const p = mat[i][j] / N, r = rSum[i] / N, c = cSum[j] / N;
        row[j] = (r > 0 && c > 0) ? (p - r * c) / Math.sqrt(r * c) : 0;
      }
      return row;
    });

    // Small K x K Gram matrix G = S * S^T -> extract top 2 eigenvectors via power iteration + deflation
    const G = Array.from({ length: K }, (_, i) =>
      Array.from({ length: K }, (_, j) => {
        let acc = 0;
        for (let t = 0; t < W; t++) acc += S[i][t] * S[j][t];
        return acc;
      })
    );
    let totalInertia = 0;
    for (let i = 0; i < K; i++) totalInertia += G[i][i];

    function topEigen(M) {
      const n = M.length;
      let v = Array.from({ length: n }, (_, i) => Math.cos((i + 1) * 1.37));
      for (let it = 0; it < 40; it++) {
        const nv = new Array(n).fill(0);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) nv[i] += M[i][j] * v[j];
        const norm = Math.sqrt(nv.reduce((s, x) => s + x * x, 0)) || 1;
        v = nv.map(x => x / norm);
      }
      let lam = 0;
      for (let i = 0; i < n; i++) {
        let mv = 0; for (let j = 0; j < n; j++) mv += M[i][j] * v[j];
        lam += v[i] * mv;
      }
      return { val: Math.max(0, lam), vec: v };
    }

    const e1 = topEigen(G);
    const G2 = G.map((row, i) => row.map((v, j) => v - e1.val * e1.vec[i] * e1.vec[j]));
    const e2 = K >= 3 ? topEigen(G2) : { val: 0, vec: new Array(K).fill(0) };

    const s1 = Math.sqrt(e1.val) || 1e-6;
    const s2 = Math.sqrt(e2.val) || 1e-6;

    const points = [];
    for (let i = 0; i < K; i++) {
      const ri = Math.sqrt((rSum[i] / N) || 1e-6);
      points.push({
        kind: "class",
        classId: classes[i].id,
        label: classes[i].label,
        x: (e1.vec[i] * s1) / ri,
        y: (e2.vec[i] * s2) / ri
      });
    }
    for (let j = 0; j < W; j++) {
      const cj = Math.sqrt((cSum[j] / N) || 1e-6);
      let x = 0, y = 0;
      for (let i = 0; i < K; i++) { x += S[i][j] * e1.vec[i]; y += S[i][j] * e2.vec[i]; }
      points.push({
        kind: "word",
        classId: selTerms[j].classId,
        label: selTerms[j].label,
        chi2: selTerms[j].chi2,
        x: x / cj,
        y: y / cj
      });
    }

    return {
      points,
      var1: totalInertia > 0 ? (100 * e1.val) / totalInertia : 0,
      var2: totalInertia > 0 ? (100 * e2.val) / totalInertia : 0
    };
  }

  global.BivecStudioReinert = {
    runReinertCHD,
    parseCorpusInput,
    STOPWORDS
  };
})(typeof window !== "undefined" ? window : globalThis);

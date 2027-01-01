/* BIVEC Open Lab — Bibliometric Network Mapper & Scientometrics Core Engine
 * Pure JS UMD · 0 external dependencies · 100% browser-local (0 bytes uploaded)
 * Parsers: Scopus CSV, Web of Science (Plain Text & TSV), PubMed (NBIB & CSV),
 * RIS (Zotero/Mendeley/SciELO/Redalyc/HAL), BibTeX (.bib), & OpenAlex JSON.
 * Indicators: Annual Production + CAGR, Lotka's Law (Pao 1985), Bradford's Law (Zones 1-3),
 * h/g/m-index, SCP/MCP Countries, Association Strength (Van Eck & Waltman),
 * Seeded Louvain Modularity, Callon Strategic Thematic Map, PCA-aligned Layout + 600 DPI SVG,
 * VOSviewer JSON & Gephi GEXF export.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.BivecBiblioCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "2027.01.v487";

  // Seeded Mulberry32 PRNG for 100% deterministic Louvain & layouts
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cleanText(s) {
    return String(s == null ? "" : s)
      .replace(/^\uFEFF/, "")
      .replace(/[\u00A0\u202F\u200B\uFEFF]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normKey(s) {
    return cleanText(s).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Country alias lookup (ISO-2 + English/Spanish/Portuguese/French country names)
  var COUNTRY_MAP = {
    "usa": "United States", "united states": "United States", "united states of america": "United States", "us": "United States", "estados unidos": "United States", "etats unis": "United States",
    "uk": "United Kingdom", "united kingdom": "United Kingdom", "england": "United Kingdom", "scotland": "United Kingdom", "wales": "United Kingdom", "gb": "United Kingdom", "reino unido": "United Kingdom", "royaume uni": "United Kingdom",
    "brazil": "Brazil", "brasil": "Brazil", "bresil": "Brazil", "br": "Brazil",
    "spain": "Spain", "espana": "Spain", "espagne": "Spain", "es": "Spain",
    "mexico": "Mexico", "mexique": "Mexico", "mx": "Mexico",
    "colombia": "Colombia", "colombie": "Colombia", "co": "Colombia",
    "ecuador": "Ecuador", "equateur": "Ecuador", "ec": "Ecuador",
    "peru": "Peru", "perou": "Peru", "pe": "Peru",
    "chile": "Chile", "chili": "Chile", "cl": "Chile",
    "argentina": "Argentina", "argentine": "Argentina", "ar": "Argentina",
    "france": "France", "fr": "France",
    "canada": "Canada", "ca": "Canada",
    "germany": "Germany", "alemania": "Germany", "alemanha": "Germany", "allemagne": "Germany", "de": "Germany",
    "italy": "Italy", "italia": "Italy", "italie": "Italy", "it": "Italy",
    "portugal": "Portugal", "pt": "Portugal",
    "netherlands": "Netherlands", "paises bajos": "Netherlands", "pays bas": "Netherlands", "nl": "Netherlands",
    "australia": "Australia", "australie": "Australia", "au": "Australia",
    "china": "China", "chine": "China", "cn": "China",
    "switzerland": "Switzerland", "suiza": "Switzerland", "suisse": "Switzerland", "ch": "Switzerland",
    "sweden": "Sweden", "suecia": "Sweden", "suede": "Sweden", "se": "Sweden",
    "belgium": "Belgium", "belgica": "Belgium", "belgique": "Belgium", "be": "Belgium",
    "japan": "Japan", "japon": "Japan", "jp": "Japan",
    "india": "India", "inde": "India", "in": "India",
    "south korea": "South Korea", "korea": "South Korea", "kr": "South Korea",
    "uruguay": "Uruguay", "uy": "Uruguay",
    "costa rica": "Costa Rica", "cr": "Costa Rica"
  };

  function extractCountryFromAffil(aff) {
    var parts = cleanText(aff).split(/[;,]/).map(function (p) { return p.trim(); }).filter(Boolean);
    for (var i = parts.length - 1; i >= 0; i--) {
      var tok = normKey(parts[i]).replace(/\b\d+\b/g, "").trim();
      if (COUNTRY_MAP[tok]) return COUNTRY_MAP[tok];
      var words = tok.split(" ");
      var last2 = words.slice(-2).join(" ");
      var last1 = words[words.length - 1];
      if (COUNTRY_MAP[last2]) return COUNTRY_MAP[last2];
      if (COUNTRY_MAP[last1]) return COUNTRY_MAP[last1];
    }
    return null;
  }

  function decodeLatex(s) {
    var map = {
      "\\'a": "á", "\\'e": "é", "\\'i": "í", "\\'o": "ó", "\\'u": "ú", "\\'n": "ń",
      "\\`a": "à", "\\`e": "è", "\\`u": "ù", "\\^a": "â", "\\^e": "ê", "\\^i": "î", "\\^o": "ô", "\\^u": "û",
      "\\~n": "ñ", "\\~a": "ã", "\\~o": "õ", "\\\"a": "ä", "\\\"e": "ë", "\\\"o": "ö", "\\\"u": "ü",
      "\\c{c}": "ç", "\\c c": "ç", "\\'A": "Á", "\\'E": "É", "\\'I": "Í", "\\'O": "Ó", "\\'U": "Ú"
    };
    var out = String(s || "");
    Object.keys(map).forEach(function (k) {
      out = out.split("{" + k + "}").join(map[k]).split(k).join(map[k]);
    });
    return out.replace(/[{}]/g, "");
  }

  function splitCsvRecords(text, delim) {
    var rows = [], row = [], cur = "", inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '"') {
        if (inQ && text[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ;
      } else if (ch === delim && !inQ) {
        row.push(cur); cur = "";
      } else if ((ch === "\n" || ch === "\r") && !inQ) {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cur);
        if (row.some(function (c) { return c.trim().length > 0; })) rows.push(row);
        row = []; cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.length > 0 || row.length > 0) {
      row.push(cur);
      if (row.some(function (c) { return c.trim().length > 0; })) rows.push(row);
    }
    return rows;
  }

  // =========================================================================
  // 1. MULTI-DATABASE LOCAL PARSERS (Scopus, WoS, PubMed, RIS, BibTeX, OpenAlex)
  // =========================================================================
  function parseScopusOrPubMedCsv(text) {
    var firstLine = (text.split(/\r?\n/)[0] || "");
    var cSemi = (firstLine.match(/;/g) || []).length;
    var cComma = (firstLine.match(/,/g) || []).length;
    var cTab = (firstLine.match(/\t/g) || []).length;
    var delim = cTab >= cSemi && cTab >= cComma ? "\t" : (cSemi > cComma ? ";" : ",");
    var rows = splitCsvRecords(text, delim);
    if (rows.length < 2) return [];
    var hdr = rows[0].map(function (h) { return cleanText(h).toLowerCase(); });
    function idx(names) {
      for (var i = 0; i < names.length; i++) {
        var k = hdr.indexOf(names[i]);
        if (k >= 0) return k;
      }
      return -1;
    }
    var iAu = idx(["authors", "author full names", "au", "af", "author"]);
    var iTi = idx(["title", "ti", "document title"]);
    var iYr = idx(["year", "publication year", "py"]);
    var iSo = idx(["source title", "journal/book", "so", "source", "journal"]);
    var iTc = idx(["cited by", "tc", "times cited", "citations", "cited_by_count"]);
    var iDo = idx(["doi", "di"]);
    var iKw = idx(["author keywords", "de", "keywords"]);
    var iIk = idx(["index keywords", "id"]);
    var iAf = idx(["affiliations", "c1", "authors with affiliations"]);
    var iAb = idx(["abstract", "ab"]);
    var iDt = idx(["document type", "dt"]);

    var out = [];
    for (var r = 1; r < rows.length; r++) {
      var c = rows[r];
      var title = iTi >= 0 ? cleanText(c[iTi]) : "";
      if (!title) continue;
      var rawAu = iAu >= 0 ? cleanText(c[iAu]) : "";
      var auSep = rawAu.indexOf(";") >= 0 ? ";" : ",";
      var authors = rawAu ? rawAu.split(auSep).map(cleanText).filter(Boolean) : [];
      var yrM = String(iYr >= 0 ? c[iYr] : "").match(/\b(19|20)\d{2}\b/);
      var year = yrM ? Number(yrM[0]) : 0;
      var kw = (iKw >= 0 && c[iKw]) ? cleanText(c[iKw]).split(/[;,]/).map(cleanText).filter(Boolean) : [];
      var ik = (iIk >= 0 && c[iIk]) ? cleanText(c[iIk]).split(/[;,]/).map(cleanText).filter(Boolean) : [];
      var affs = (iAf >= 0 && c[iAf]) ? cleanText(c[iAf]).split(";").map(cleanText).filter(Boolean) : [];
      var cSet = {};
      affs.forEach(function (a) { var cn = extractCountryFromAffil(a); if (cn) cSet[cn] = 1; });
      out.push({
        id: "rec_" + r,
        title: title,
        authors: authors,
        year: year,
        source: iSo >= 0 ? cleanText(c[iSo]) : "Unknown Source",
        citations: iTc >= 0 ? (parseInt(cleanText(c[iTc]), 10) || 0) : 0,
        doi: iDo >= 0 ? cleanText(c[iDo]).toLowerCase() : "",
        authorKeywords: kw,
        indexKeywords: ik,
        affiliations: affs,
        countries: Object.keys(cSet),
        abstract: iAb >= 0 ? cleanText(c[iAb]) : "",
        docType: iDt >= 0 ? cleanText(c[iDt]) : "Article"
      });
    }
    return out;
  }

  function parseWosPlainText(text) {
    var lines = text.replace(/\r\n/g, "\n").split("\n");
    var recs = [], cur = null, lastTag = "";
    function pushCur() {
      if (!cur || !cur.title) return;
      var cSet = {};
      cur.affiliations.forEach(function (a) { var cn = extractCountryFromAffil(a); if (cn) cSet[cn] = 1; });
      cur.countries = Object.keys(cSet);
      cur.id = "wos_" + (recs.length + 1);
      recs.push(cur);
    }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (/^ER\s*$/.test(ln)) { pushCur(); cur = null; lastTag = ""; continue; }
      var m = ln.match(/^([A-Z0-9]{2})\s+(.*)$/);
      if (m) {
        var tag = m[1], val = cleanText(m[2]);
        if (tag === "PT") {
          cur = { title: "", authors: [], year: 0, source: "", citations: 0, doi: "", authorKeywords: [], indexKeywords: [], affiliations: [], countries: [], abstract: "", docType: "Article" };
        }
        if (!cur) continue;
        lastTag = tag;
        if (tag === "AU" || tag === "AF") { if (tag === "AU" || !cur.authors.length) cur.authors.push(val); }
        else if (tag === "TI") cur.title = val;
        else if (tag === "SO") cur.source = val;
        else if (tag === "PY") cur.year = parseInt(val, 10) || 0;
        else if (tag === "TC") cur.citations = parseInt(val, 10) || 0;
        else if (tag === "DI") cur.doi = val.toLowerCase();
        else if (tag === "DE") cur.authorKeywords = cur.authorKeywords.concat(val.split(";").map(cleanText).filter(Boolean));
        else if (tag === "ID") cur.indexKeywords = cur.indexKeywords.concat(val.split(";").map(cleanText).filter(Boolean));
        else if (tag === "C1") cur.affiliations.push(val);
        else if (tag === "AB") cur.abstract = val;
        else if (tag === "DT") cur.docType = val;
      } else if (/^\s{2,}/.test(ln) && cur && lastTag) {
        var cont = cleanText(ln);
        if (lastTag === "AU") cur.authors.push(cont);
        else if (lastTag === "TI") cur.title += " " + cont;
        else if (lastTag === "DE") cur.authorKeywords = cur.authorKeywords.concat(cont.split(";").map(cleanText).filter(Boolean));
        else if (lastTag === "ID") cur.indexKeywords = cur.indexKeywords.concat(cont.split(";").map(cleanText).filter(Boolean));
        else if (lastTag === "C1") cur.affiliations.push(cont);
        else if (lastTag === "AB") cur.abstract += " " + cont;
      }
    }
    pushCur();
    return recs;
  }

  function parsePubMedNbib(text) {
    var lines = text.replace(/\r\n/g, "\n").split("\n");
    var recs = [], cur = null, lastTag = "";
    function pushCur() {
      if (!cur || !cur.title) return;
      var cSet = {};
      cur.affiliations.forEach(function (a) { var cn = extractCountryFromAffil(a); if (cn) cSet[cn] = 1; });
      cur.countries = Object.keys(cSet);
      cur.id = "pm_" + (recs.length + 1);
      recs.push(cur);
    }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (!ln.trim()) { pushCur(); cur = null; lastTag = ""; continue; }
      var m = ln.match(/^([A-Z]{2,4})\s*-\s+(.*)$/);
      if (m) {
        var tag = m[1], val = cleanText(m[2]);
        if (tag === "PMID") {
          pushCur();
          cur = { title: "", authors: [], year: 0, source: "", citations: 0, doi: "", authorKeywords: [], indexKeywords: [], affiliations: [], countries: [], abstract: "", docType: "Article" };
        }
        if (!cur) continue;
        lastTag = tag;
        if (tag === "TI") cur.title = val;
        else if (tag === "FAU" || (tag === "AU" && !cur.authors.length)) cur.authors.push(val);
        else if (tag === "JT" || (tag === "TA" && !cur.source)) cur.source = val;
        else if (tag === "DP") { var ym = val.match(/\b(19|20)\d{2}\b/); if (ym) cur.year = Number(ym[0]); }
        else if (tag === "OT") cur.authorKeywords.push(val.replace(/^\*/, ""));
        else if (tag === "MH") cur.indexKeywords.push(val.replace(/^\*/, "").split("/")[0].trim());
        else if (tag === "AD") cur.affiliations.push(val);
        else if (tag === "AB") cur.abstract = val;
        else if ((tag === "LID" || tag === "AID") && /\[doi\]/i.test(val)) cur.doi = val.replace(/\s*\[doi\]/i, "").trim().toLowerCase();
      } else if (/^\s{4,}/.test(ln) && cur && lastTag) {
        var cont = cleanText(ln);
        if (lastTag === "TI") cur.title += " " + cont;
        else if (lastTag === "AB") cur.abstract += " " + cont;
        else if (lastTag === "AD" && cur.affiliations.length) cur.affiliations[cur.affiliations.length - 1] += " " + cont;
      }
    }
    pushCur();
    return recs;
  }

  function parseRis(text) {
    var lines = text.replace(/\r\n/g, "\n").split("\n");
    var recs = [], cur = null;
    function pushCur() {
      if (!cur || !cur.title) return;
      var cSet = {};
      cur.affiliations.forEach(function (a) { var cn = extractCountryFromAffil(a); if (cn) cSet[cn] = 1; });
      cur.countries = Object.keys(cSet);
      cur.id = "ris_" + (recs.length + 1);
      recs.push(cur);
    }
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^([A-Z0-9]{2})\s{1,2}-\s?(.*)$/);
      if (!m) continue;
      var tag = m[1], val = cleanText(m[2]);
      if (tag === "TY") {
        cur = { title: "", authors: [], year: 0, source: "", citations: 0, doi: "", authorKeywords: [], indexKeywords: [], affiliations: [], countries: [], abstract: "", docType: val || "Article" };
      } else if (tag === "ER") {
        pushCur(); cur = null;
      } else if (cur) {
        if (tag === "AU" || tag === "A1") cur.authors.push(val);
        else if ((tag === "TI" || tag === "T1") && !cur.title) cur.title = val;
        else if ((tag === "JO" || tag === "JF" || tag === "T2" || tag === "JA") && !cur.source) cur.source = val;
        else if ((tag === "PY" || tag === "Y1" || tag === "DA") && !cur.year) { var ym = val.match(/\b(19|20)\d{2}\b/); if (ym) cur.year = Number(ym[0]); }
        else if (tag === "KW") cur.authorKeywords = cur.authorKeywords.concat(val.split(/[;,]/).map(cleanText).filter(Boolean));
        else if (tag === "AD" || tag === "C1") cur.affiliations.push(val);
        else if (tag === "DO") cur.doi = val.toLowerCase();
        else if (tag === "AB" || tag === "N2") cur.abstract = (cur.abstract ? cur.abstract + " " : "") + val;
        else if (tag === "N1") { var cm = val.match(/(?:cited\s*by|times\s*cited)[:\s]+(\d+)/i); if (cm) cur.citations = Number(cm[1]); }
      }
    }
    pushCur();
    return recs;
  }

  function parseBibTex(text) {
    var recs = [];
    var parts = text.split(/@[a-zA-Z]+\s*\{/);
    for (var i = 1; i < parts.length; i++) {
      var body = parts[i];
      var firstComma = body.indexOf(",");
      if (firstComma < 0) continue;
      body = body.slice(firstComma + 1);
      var fields = {};
      var reField = /([a-zA-Z_-]+)\s*=\s*(?:\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|(\d+))/g;
      var m;
      while ((m = reField.exec(body)) !== null) {
        fields[m[1].toLowerCase()] = decodeLatex(cleanText(m[2] || m[3] || m[4] || ""));
      }
      if (!fields.title) continue;
      var authors = fields.author ? fields.author.split(/\s+and\s+/i).map(cleanText).filter(Boolean) : [];
      var kw = fields.keywords ? fields.keywords.split(/[;,]/).map(cleanText).filter(Boolean) : [];
      var affs = fields.affiliation ? fields.affiliation.split(";").map(cleanText).filter(Boolean) : [];
      var cSet = {};
      affs.forEach(function (a) { var cn = extractCountryFromAffil(a); if (cn) cSet[cn] = 1; });
      recs.push({
        id: "bib_" + (recs.length + 1),
        title: fields.title,
        authors: authors,
        year: parseInt(fields.year || "0", 10) || 0,
        source: fields.journal || fields.booktitle || "Unknown Source",
        citations: parseInt(fields["times-cited"] || fields.citations || "0", 10) || 0,
        doi: (fields.doi || "").toLowerCase(),
        authorKeywords: kw,
        indexKeywords: [],
        affiliations: affs,
        countries: Object.keys(cSet),
        abstract: fields.abstract || "",
        docType: "Article"
      });
    }
    return recs;
  }

  function parseOpenAlexWorks(jsonObj) {
    var works = Array.isArray(jsonObj) ? jsonObj : (jsonObj && Array.isArray(jsonObj.results) ? jsonObj.results : []);
    return works.map(function (w, idx) {
      var authors = [], countries = {}, affs = [];
      (w.authorships || []).forEach(function (a) {
        if (a.author && a.author.display_name) authors.push(a.author.display_name);
        (a.institutions || []).forEach(function (inst) {
          if (inst.display_name) affs.push(inst.display_name);
          if (inst.country_code) {
            var cn = COUNTRY_MAP[String(inst.country_code).toLowerCase()] || inst.country_code.toUpperCase();
            countries[cn] = 1;
          }
        });
      });
      var kws = (w.keywords || []).map(function (k) { return k.display_name; }).filter(Boolean);
      if (!kws.length && Array.isArray(w.concepts)) {
        kws = w.concepts.filter(function (c) { return c.level >= 1 && c.score > 0.3; }).slice(0, 6).map(function (c) { return c.display_name; });
      }
      return {
        id: w.id || ("oa_" + (idx + 1)),
        title: cleanText(w.title || w.display_name || ""),
        authors: authors,
        year: Number(w.publication_year || 0),
        source: (w.primary_location && w.primary_location.source && w.primary_location.source.display_name) || "OpenAlex Source",
        citations: Number(w.cited_by_count || 0),
        doi: String(w.doi || "").replace(/^https?:\/\/doi\.org\//i, "").toLowerCase(),
        authorKeywords: kws,
        indexKeywords: [],
        affiliations: affs,
        countries: Object.keys(countries),
        abstract: "",
        docType: w.type || "Article"
      };
    }).filter(function (r) { return r.title.length > 0; });
  }

  function parseAuto(rawText) {
    var txt = String(rawText || "").replace(/^\uFEFF/, "");
    var trimmed = txt.trim();
    if (!trimmed) return { format: "empty", records: [] };
    if (trimmed[0] === "{" || trimmed[0] === "[") {
      try { return { format: "OpenAlex JSON", records: parseOpenAlexWorks(JSON.parse(trimmed)) }; } catch (e) {}
    }
    if (/^TY\s{1,2}-/m.test(trimmed)) return { format: "RIS (Zotero/SciELO/Mendeley)", records: parseRis(trimmed) };
    if (/^PMID\s*-/m.test(trimmed)) return { format: "PubMed NBIB/MEDLINE", records: parsePubMedNbib(trimmed) };
    if (/^PT\s+[A-Z]/m.test(trimmed) && /^ER\s*$/m.test(trimmed)) return { format: "Web of Science Plain Text", records: parseWosPlainText(trimmed) };
    if (/@(?:article|inproceedings|book|incollection|misc)\s*\{/i.test(trimmed)) return { format: "BibTeX (.bib)", records: parseBibTex(trimmed) };
    return { format: "Scopus / WoS / PubMed CSV-TSV", records: parseScopusOrPubMedCsv(trimmed) };
  }

  function deduplicateRecords(records) {
    var seenDoi = {}, seenKey = {}, out = [], dups = 0;
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      var d = cleanText(r.doi || "").toLowerCase();
      var fa = r.authors && r.authors[0] ? normKey(r.authors[0].split(/[\s,]+/)[0]) : "";
      var k = fa + "|" + normKey(r.title).slice(0, 80) + "|" + (r.year || 0);
      if ((d && seenDoi[d]) || seenKey[k]) { dups++; continue; }
      if (d) seenDoi[d] = 1;
      seenKey[k] = 1;
      out.push(r);
    }
    return { records: out, duplicatesRemoved: dups };
  }

  // =========================================================================
  // 2. BUILT-IN 60-RECORD OPEN-SCIENCE DEMO CORPUS (4 Clean Clusters, 2015-2026)
  // =========================================================================
  function generateDemoCorpus() {
    var rng = mulberry32(20270101);
    var clusters = [
      {
        name: "Digital CBT & Anxiety",
        kws: ["digital cbt", "anxiety", "depression", "telepsychology", "phq-9", "gad-7", "mobile health", "adherence"],
        journals: ["Journal of Medical Internet Research", "Behaviour Research and Therapy", "Journal of Affective Disorders", "JMIR Mental Health", "Cognitive Behaviour Therapy"],
        yrRange: [2017, 2026], citBase: 32
      },
      {
        name: "Psychometrics & Network Models",
        kws: ["psychometrics", "network analysis", "measurement invariance", "cronbach alpha", "item response theory", "factor analysis", "reliability", "validation"],
        journals: ["Psychological Assessment", "Psychometrika", "Frontiers in Psychology", "European Journal of Psychological Assessment", "Multivariate Behavioral Research"],
        yrRange: [2015, 2025], citBase: 44
      },
      {
        name: "Occupational Burnout & Psychosocial Risk",
        kws: ["burnout", "psychosocial risk", "work stress", "occupational health", "job demands", "workplace well-being", "resilience", "presenteeism"],
        journals: ["Journal of Occupational Health Psychology", "Work & Stress", "International Journal of Environmental Research and Public Health", "Safety Science"],
        yrRange: [2016, 2026], citBase: 26
      },
      {
        name: "AI & Clinical Decision Support",
        kws: ["artificial intelligence", "machine learning", "natural language processing", "suicide prevention", "clinical safety", "explainable ai", "digital phenotyping", "ethics"],
        journals: ["npj Digital Medicine", "The Lancet Digital Health", "Journal of Medical Internet Research", "Frontiers in Psychiatry"],
        yrRange: [2021, 2026], citBase: 38
      }
    ];
    var authorPool = [
      { n: "Silva, M.", c: "Brazil" }, { n: "Costa, R.", c: "Brazil" }, { n: "Oliveira, A.", c: "Brazil" },
      { n: "Garcia, L.", c: "Spain" }, { n: "Martinez, C.", c: "Spain" }, { n: "Lopez, J.", c: "Mexico" },
      { n: "Mendoza, P.", c: "Colombia" }, { n: "Imbaquingo, A.", c: "Ecuador" },
      { n: "Dupont, E.", c: "France" }, { n: "Moreau, S.", c: "France" },
      { n: "Smith, J.", c: "United States" }, { n: "Chen, W.", c: "United States" }, { n: "Patel, N.", c: "United Kingdom" },
      { n: "Taylor, K.", c: "United Kingdom" }, { n: "Weber, H.", c: "Germany" }, { n: "van Dijk, L.", c: "Netherlands" },
      { n: "Tremblay, M.", c: "Canada" }, { n: "Wilson, R.", c: "Australia" }, { n: "Torres, D.", c: "Chile" }, { n: "Vargas, F.", c: "Peru" }
    ];
    var records = [];
    for (var i = 0; i < 60; i++) {
      var ci = i % 4;
      var cl = clusters[ci];
      // Concentrate 50% of papers in first 3 core journals to match Bradford Zones 1-3 cleanly
      var jIdx = rng() < 0.55 ? (i % 2) : Math.floor(rng() * cl.journals.length);
      var yr = cl.yrRange[0] + Math.floor(rng() * (cl.yrRange[1] - cl.yrRange[0] + 1));
      var nAu = 2 + Math.floor(rng() * 3);
      var aus = [], cSet = {};
      // Concentrate prolific authors to follow Lotka's Law
      for (var a = 0; a < nAu; a++) {
        var ai = rng() < 0.45 ? Math.floor(rng() * 6) : Math.floor(rng() * authorPool.length);
        var au = authorPool[ai];
        if (aus.indexOf(au.n) < 0) { aus.push(au.n); cSet[au.c] = 1; }
      }
      // Pick 4 keywords from primary cluster + 1 bridge keyword with 30% chance
      var kws = [];
      for (var k = 0; k < 4; k++) {
        var kw = cl.kws[(Math.floor(i / 4) + k) % cl.kws.length];
        if (kws.indexOf(kw) < 0) kws.push(kw);
      }
      if (rng() < 0.35) {
        var bridge = clusters[(ci + 1) % 4].kws[Math.floor(rng() * 2)];
        if (kws.indexOf(bridge) < 0) kws.push(bridge);
      }
      var age = Math.max(1, 2027 - yr);
      var cites = Math.max(0, Math.round(cl.citBase * (0.25 + rng() * 1.9) * (age / 5)));
      records.push({
        id: "demo_" + (i + 1),
        title: cl.name + ": Empirical Evaluation #" + (i + 1) + " (" + kws[0] + " & " + kws[1] + ")",
        authors: aus,
        year: yr,
        source: cl.journals[jIdx],
        citations: cites,
        doi: "10.9999/bivec.demo." + (2015 + i),
        authorKeywords: kws,
        indexKeywords: [],
        affiliations: Object.keys(cSet),
        countries: Object.keys(cSet),
        abstract: "",
        docType: "Article"
      });
    }
    return records;
  }

  // =========================================================================
  // 3. BIBLIOMETRIC PERFORMANCE INDICATORS (CAGR, Lotka, Bradford, h/g/m, SCP/MCP)
  // =========================================================================
  function calcHGIndex(citesDesc, firstYear, curYear) {
    var h = 0, g = 0, cum = 0;
    for (var i = 0; i < citesDesc.length; i++) {
      var rank = i + 1;
      if (citesDesc[i] >= rank) h = rank;
      cum += citesDesc[i];
      if (cum >= rank * rank) g = rank;
    }
    var span = Math.max(1, (curYear || 2027) - (firstYear || (curYear || 2027)) + 1);
    return { h: h, g: g, m: h / span };
  }

  function computeLotka(authorCounts) {
    var freq = {};
    var totalAuthors = authorCounts.length;
    if (!totalAuthors) return null;
    for (var i = 0; i < totalAuthors; i++) {
      var x = authorCounts[i];
      freq[x] = (freq[x] || 0) + 1;
    }
    var xs = Object.keys(freq).map(Number).sort(function (a, b) { return a - b; });
    var pts = xs.map(function (x) {
      return { papers: x, authors: freq[x], prop: freq[x] / totalAuthors };
    });
    // OLS on (ln x, ln prop)
    var n = pts.length;
    var sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (var j = 0; j < n; j++) {
      var lx = Math.log(pts[j].papers);
      var ly = Math.log(pts[j].prop);
      sx += lx; sy += ly; sxx += lx * lx; sxy += lx * ly; syy += ly * ly;
    }
    var denom = n * sxx - sx * sx;
    var beta = denom > 1e-12 ? -(n * sxy - sx * sy) / denom : 2;
    var r2 = (denom > 1e-12 && (n * syy - sy * sy) > 1e-12)
      ? Math.pow(n * sxy - sx * sy, 2) / (denom * (n * syy - sy * sy))
      : 0;

    // Classical beta = 2 (C = 6/pi^2) KS distance
    var C2 = 6 / (Math.PI * Math.PI);
    var empCdf = 0, theoCdf = 0, maxD = 0;
    for (var k = 0; k < pts.length; k++) {
      empCdf += pts[k].prop;
      theoCdf = Math.min(1, theoCdf + C2 / Math.pow(pts[k].papers, 2));
      maxD = Math.max(maxD, Math.abs(empCdf - theoCdf));
    }
    var ksZ = maxD * Math.sqrt(totalAuthors);
    var ksP = Math.min(1, 2 * Math.exp(-2 * ksZ * ksZ));

    return { beta: beta, r2: r2, ksD: maxD, ksP: ksP, table: pts };
  }

  function computeBradford(sourceList) {
    var sorted = sourceList.slice().sort(function (a, b) { return b.docs - a.docs || b.tc - a.tc; });
    var S = sorted.length;
    if (!S) return null;
    var N = sorted.reduce(function (acc, s) { return acc + s.docs; }, 0);
    var cum = 0, r1 = 0, r2 = 0;
    var rows = sorted.map(function (s, idx) {
      var rank = idx + 1;
      cum += s.docs;
      var zone = cum <= N / 3 ? 1 : (cum <= (2 * N) / 3 ? 2 : 3);
      if (zone === 1) r1 = rank;
      if (zone <= 2) r2 = rank;
      return { rank: rank, source: s.name, docs: s.docs, cumDocs: cum, zone: zone, tc: s.tc, h: s.h };
    });
    if (r1 === 0) { r1 = 1; rows[0].zone = 1; }
    if (r2 <= r1 && S > 1) { r2 = Math.min(S, r1 + 1); rows[r2 - 1].zone = 2; }
    var n1 = rows.filter(function (r) { return r.zone === 1; }).length;
    var n2 = rows.filter(function (r) { return r.zone === 2; }).length;
    var n3 = rows.filter(function (r) { return r.zone === 3; }).length;
    var mult = (n1 > 0 && n2 > 0) ? 0.5 * ((n2 / n1) + (n3 / Math.max(1, n2))) : 1;

    // Log-rank OLS: C(r) = a + b ln(r)
    var sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (var i = 0; i < S; i++) {
      var lx = Math.log(rows[i].rank), y = rows[i].cumDocs;
      sx += lx; sy += y; sxx += lx * lx; sxy += lx * y; syy += y * y;
    }
    var den = S * sxx - sx * sx;
    var r2Fit = (den > 1e-12 && (S * syy - sy * sy) > 1e-12) ? Math.pow(S * sxy - sx * sy, 2) / (den * (S * syy - sy * sy)) : 0;

    return { zones: [n1, n2, n3], multiplier: mult, r2: r2Fit, rows: rows };
  }

  // =========================================================================
  // 4. CO-OCCURRENCE NETWORK, ASSOCIATION STRENGTH, LOUVAIN & CALLON MAP
  // =========================================================================
  function parseThesaurus(text) {
    var map = {}, stop = {};
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var l = line.trim();
      if (!l || l[0] === "#") return;
      if (l.indexOf("->") >= 0) {
        var p = l.split("->");
        var from = normKey(p[0]), to = cleanText(p[1]);
        if (from && !to) stop[from] = 1;
        else if (from && to) map[from] = to.toLowerCase();
      } else if (l.indexOf("=") >= 0) {
        var p2 = l.split("=");
        var f2 = normKey(p2[0]), t2 = cleanText(p2[1]);
        if (f2 && !t2) stop[f2] = 1;
        else if (f2 && t2) map[f2] = t2.toLowerCase();
      } else {
        stop[normKey(l)] = 1;
      }
    });
    return { map: map, stop: stop };
  }

  function runLouvain(nodes, edges, resolution, seed) {
    var n = nodes.length;
    var gamma = resolution || 1.0;
    var rng = mulberry32(seed || 42);
    if (n === 0) return { clusters: [], Q: 0 };

    // Build adjacency list using Association Strength weights
    var adj = [];
    for (var i = 0; i < n; i++) adj[i] = [];
    var m2 = 0;
    var k = new Array(n);
    for (var i0 = 0; i0 < n; i0++) k[i0] = 0;
    for (var e = 0; e < edges.length; e++) {
      var u = edges[e].source, v = edges[e].target, w = edges[e].assoc;
      if (u === v || w <= 0) continue;
      adj[u].push({ to: v, w: w });
      adj[v].push({ to: u, w: w });
      k[u] += w; k[v] += w;
      m2 += 2 * w;
    }
    if (m2 <= 1e-12) {
      return { clusters: nodes.map(function (_, idx) { return idx; }), Q: 0 };
    }

    var comm = new Array(n);
    var sigmaTot = new Array(n);
    for (var i1 = 0; i1 < n; i1++) { comm[i1] = i1; sigmaTot[i1] = k[i1]; }

    var order = [];
    for (var i2 = 0; i2 < n; i2++) order.push(i2);

    // Phase 1 iterative local moving
    for (var pass = 0; pass < 30; pass++) {
      var moved = false;
      // Deterministic Fisher-Yates shuffle
      for (var s = n - 1; s > 0; s--) {
        var j = Math.floor(rng() * (s + 1));
        var tmp = order[s]; order[s] = order[j]; order[j] = tmp;
      }
      for (var oi = 0; oi < n; oi++) {
        var node = order[oi];
        var oldC = comm[node];
        var ki = k[node];
        if (ki === 0) continue;

        var neighW = {};
        var nbrs = adj[node];
        for (var ni = 0; ni < nbrs.length; ni++) {
          var nc = comm[nbrs[ni].to];
          neighW[nc] = (neighW[nc] || 0) + nbrs[ni].w;
        }
        sigmaTot[oldC] -= ki;
        var kInOld = neighW[oldC] || 0;
        var bestC = oldC;
        var bestGain = 1e-7;

        var cands = Object.keys(neighW);
        for (var ci = 0; ci < cands.length; ci++) {
          var cand = Number(cands[ci]);
          if (cand === oldC) continue;
          var dQ = ((neighW[cand] - kInOld) / (m2 / 2)) - gamma * (ki * (sigmaTot[cand] - sigmaTot[oldC])) / (m2 * m2 / 2);
          if (dQ > bestGain) { bestGain = dQ; bestC = cand; }
        }
        comm[node] = bestC;
        sigmaTot[bestC] += ki;
        if (bestC !== oldC) moved = true;
      }
      if (!moved) break;
    }

    // Relabel communities deterministically by descending total occurrence weight
    var cWeight = {};
    for (var r = 0; r < n; r++) cWeight[comm[r]] = (cWeight[comm[r]] || 0) + nodes[r].weight;
    var uniq = Object.keys(cWeight).map(Number).sort(function (a, b) { return cWeight[b] - cWeight[a] || a - b; });
    var remap = {};
    uniq.forEach(function (c, idx) { remap[c] = idx; });
    var finalComm = comm.map(function (c) { return remap[c]; });

    // Compute final modularity Q
    var Q = 0;
    for (var e2 = 0; e2 < edges.length; e2++) {
      var eu = edges[e2].source, ev = edges[e2].target, ew = edges[e2].assoc;
      if (finalComm[eu] === finalComm[ev]) Q += 2 * ew;
    }
    var sumDeg = {};
    for (var d = 0; d < n; d++) sumDeg[finalComm[d]] = (sumDeg[finalComm[d]] || 0) + k[d];
    Object.keys(sumDeg).forEach(function (cid) {
      Q -= gamma * (sumDeg[cid] * sumDeg[cid]) / m2;
    });
    Q /= m2;

    return { clusters: finalComm, Q: Q, numClusters: uniq.length };
  }

  function layoutNetwork(nodes, edges, seed) {
    var n = nodes.length;
    if (n === 0) return;
    var rng = mulberry32(seed || 101);
    var pos = nodes.map(function (_, i) {
      var ang = (2 * Math.PI * i) / Math.max(1, n);
      return { x: Math.cos(ang) + (rng() - 0.5) * 0.25, y: Math.sin(ang) + (rng() - 0.5) * 0.25 };
    });

    // Fruchterman-Reingold weighted by Association Strength (300 annealed steps)
    var area = Math.max(4, n * 0.8);
    var kDist = Math.sqrt(area / Math.max(1, n));
    var temp = Math.sqrt(area) * 0.45;
    for (var iter = 0; iter < 260; iter++) {
      var dx = new Array(n), dy = new Array(n);
      for (var i = 0; i < n; i++) { dx[i] = 0; dy[i] = 0; }
      for (var a = 0; a < n; a++) {
        for (var b = a + 1; b < n; b++) {
          var vx = pos[a].x - pos[b].x, vy = pos[a].y - pos[b].y;
          var dist = Math.sqrt(vx * vx + vy * vy) + 1e-4;
          var rep = (kDist * kDist) / dist;
          var fx = (vx / dist) * rep, fy = (vy / dist) * rep;
          dx[a] += fx; dy[a] += fy;
          dx[b] -= fx; dy[b] -= fy;
        }
      }
      for (var e = 0; e < edges.length; e++) {
        var u = edges[e].source, v = edges[e].target;
        var vx2 = pos[u].x - pos[v].x, vy2 = pos[u].y - pos[v].y;
        var dist2 = Math.sqrt(vx2 * vx2 + vy2 * vy2) + 1e-4;
        var wAttr = Math.min(4, 0.6 + edges[e].assoc * 8);
        var att = (dist2 * dist2 / kDist) * wAttr;
        var fx2 = (vx2 / dist2) * att, fy2 = (vy2 / dist2) * att;
        dx[u] -= fx2; dy[u] -= fy2;
        dx[v] += fx2; dy[v] += fy2;
      }
      // Mild gravity to keep disconnected components tidy
      for (var g = 0; g < n; g++) {
        dx[g] -= pos[g].x * 0.08;
        dy[g] -= pos[g].y * 0.08;
        var mag = Math.sqrt(dx[g] * dx[g] + dy[g] * dy[g]) + 1e-6;
        var step = Math.min(mag, temp);
        pos[g].x += (dx[g] / mag) * step;
        pos[g].y += (dy[g] / mag) * step;
      }
      temp *= 0.975;
    }

    // Canonical 2D PCA orientation (Van Eck & Waltman 2010 Step 3)
    var mx = 0, my = 0;
    for (var m = 0; m < n; m++) { mx += pos[m].x; my += pos[m].y; }
    mx /= n; my /= n;
    var cxx = 0, cyy = 0, cxy = 0;
    for (var c = 0; c < n; c++) {
      pos[c].x -= mx; pos[c].y -= my;
      cxx += pos[c].x * pos[c].x;
      cyy += pos[c].y * pos[c].y;
      cxy += pos[c].x * pos[c].y;
    }
    var theta = 0.5 * Math.atan2(2 * cxy, cxx - cyy);
    var cosT = Math.cos(-theta), sinT = Math.sin(-theta);
    for (var r = 0; r < n; r++) {
      var rx = pos[r].x * cosT - pos[r].y * sinT;
      var ry = pos[r].x * sinT + pos[r].y * cosT;
      pos[r].x = rx; pos[r].y = ry;
    }
    // Normalize to [-1, 1]
    var maxAbs = 1e-6;
    for (var z = 0; z < n; z++) maxAbs = Math.max(maxAbs, Math.abs(pos[z].x), Math.abs(pos[z].y));
    for (var z2 = 0; z2 < n; z2++) {
      nodes[z2].x = pos[z2].x / maxAbs;
      nodes[z2].y = pos[z2].y / maxAbs;
    }
  }

  function buildNetwork(records, opts) {
    opts = opts || {};
    var mode = opts.mode || "keywords"; // keywords | authors | countries
    var fractional = !!opts.fractional;
    var maxNodes = opts.maxNodes || 45;
    var minOcc = opts.minOcc || 2;
    var resolution = opts.resolution || 1.0;
    var thes = parseThesaurus(opts.thesaurus || "");

    var itemFreq = {}, itemYears = {}, itemDocs = {}, itemLabel = {};
    var docItemsList = [];

    for (var d = 0; d < records.length; d++) {
      var rec = records[d];
      var rawList = mode === "authors" ? rec.authors
        : (mode === "countries" ? rec.countries
          : (rec.authorKeywords.length ? rec.authorKeywords : rec.indexKeywords));
      var seenDoc = {};
      var docKeys = [];
      for (var i = 0; i < rawList.length; i++) {
        var orig = cleanText(rawList[i]);
        var nk = normKey(orig);
        if (!nk || nk.length < 2 || thes.stop[nk]) continue;
        if (thes.map[nk]) { orig = thes.map[nk]; nk = normKey(orig); }
        if (seenDoc[nk]) continue;
        seenDoc[nk] = 1;
        docKeys.push(nk);
        itemFreq[nk] = (itemFreq[nk] || 0) + 1;
        if (!itemLabel[nk]) itemLabel[nk] = mode === "keywords" ? orig.toLowerCase() : orig;
        if (rec.year > 0) {
          if (!itemYears[nk]) itemYears[nk] = [];
          itemYears[nk].push(rec.year);
        }
        if (!itemDocs[nk]) itemDocs[nk] = [];
        itemDocs[nk].push(d);
      }
      docItemsList.push({ docIdx: d, keys: docKeys });
    }

    var sortedKeys = Object.keys(itemFreq)
      .filter(function (k) { return itemFreq[k] >= minOcc; })
      .sort(function (a, b) { return itemFreq[b] - itemFreq[a] || a.localeCompare(b); });
    if (sortedKeys.length < 4 && minOcc > 1) {
      sortedKeys = Object.keys(itemFreq).sort(function (a, b) { return itemFreq[b] - itemFreq[a] || a.localeCompare(b); });
    }
    sortedKeys = sortedKeys.slice(0, maxNodes);

    var keyToIdx = {};
    var nodes = sortedKeys.map(function (k, idx) {
      keyToIdx[k] = idx;
      var yrs = itemYears[k] || [];
      var avgY = yrs.length ? yrs.reduce(function (a, b) { return a + b; }, 0) / yrs.length : 2022;
      return {
        id: idx,
        key: k,
        label: itemLabel[k],
        weight: itemFreq[k],
        tls: 0,
        avgYear: avgY,
        docIds: itemDocs[k] || [],
        cluster: 0,
        x: 0, y: 0
      };
    });

    // Sparse co-occurrence counts + Callon equivalence
    var pairW = {}, pairDocs = {};
    for (var di = 0; di < docItemsList.length; di++) {
      var ks = docItemsList[di].keys.filter(function (k) { return keyToIdx[k] !== undefined; });
      var L = ks.length;
      if (L < 2) continue;
      var inc = fractional ? (1 / (L - 1)) : 1;
      for (var a = 0; a < L; a++) {
        for (var b = a + 1; b < L; b++) {
          var u = keyToIdx[ks[a]], v = keyToIdx[ks[b]];
          var pKey = u < v ? (u + "_" + v) : (v + "_" + u);
          pairW[pKey] = (pairW[pKey] || 0) + inc;
          if (!pairDocs[pKey]) pairDocs[pKey] = [];
          pairDocs[pKey].push(docItemsList[di].docIdx);
        }
      }
    }

    var edges = [];
    Object.keys(pairW).forEach(function (pk) {
      var parts = pk.split("_");
      var u = Number(parts[0]), v = Number(parts[1]);
      var c = pairW[pk];
      var assoc = c / (nodes[u].weight * nodes[v].weight);
      var callonE = (c * c) / (nodes[u].weight * nodes[v].weight);
      nodes[u].tls += c;
      nodes[v].tls += c;
      edges.push({ source: u, target: v, weight: c, assoc: assoc, callonE: callonE, docIds: pairDocs[pk] });
    });

    var louv = runLouvain(nodes, edges, resolution, 42);
    for (var ni = 0; ni < nodes.length; ni++) nodes[ni].cluster = louv.clusters[ni];
    layoutNetwork(nodes, edges, 101);

    // Callon Strategic Thematic Map (Centrality vs Density per cluster)
    var clusterNodes = {};
    nodes.forEach(function (nd) {
      if (!clusterNodes[nd.cluster]) clusterNodes[nd.cluster] = [];
      clusterNodes[nd.cluster].push(nd);
    });
    var themes = Object.keys(clusterNodes).map(Number).sort(function (a, b) { return a - b; }).map(function (cid) {
      var cnds = clusterNodes[cid].slice().sort(function (a, b) { return b.weight - a.weight; });
      var inSum = 0, extSum = 0;
      edges.forEach(function (e) {
        var cu = nodes[e.source].cluster, cv = nodes[e.target].cluster;
        if (cu === cid && cv === cid) inSum += e.callonE;
        else if (cu === cid || cv === cid) extSum += e.callonE;
      });
      var centrality = 10 * extSum;
      var density = cnds.length > 0 ? 100 * (inSum / cnds.length) : 0;
      var totOcc = cnds.reduce(function (acc, x) { return acc + x.weight; }, 0);
      var avgYr = cnds.reduce(function (acc, x) { return acc + x.avgYear * x.weight; }, 0) / Math.max(1, totOcc);
      return {
        cluster: cid,
        label: cnds.slice(0, 2).map(function (x) { return x.label; }).join(" · "),
        topTerms: cnds.slice(0, 5).map(function (x) { return x.label; }),
        size: cnds.length,
        totalOcc: totOcc,
        centrality: centrality,
        density: density,
        avgYear: avgYr,
        quadrant: ""
      };
    });

    function median(arr) {
      if (!arr.length) return 0;
      var s = arr.slice().sort(function (a, b) { return a - b; });
      var m = Math.floor(s.length / 2);
      return s.length % 2 ? s[m] : 0.5 * (s[m - 1] + s[m]);
    }
    var medC = median(themes.map(function (t) { return t.centrality; }));
    var medD = median(themes.map(function (t) { return t.density; }));
    themes.forEach(function (t) {
      if (t.centrality >= medC && t.density >= medD) t.quadrant = "motor";
      else if (t.centrality < medC && t.density >= medD) t.quadrant = "niche";
      else if (t.centrality >= medC && t.density < medD) t.quadrant = "basic";
      else t.quadrant = "emerging";
    });

    return {
      mode: mode,
      nodes: nodes,
      edges: edges,
      modularity: louv.Q,
      numClusters: louv.numClusters,
      themes: themes,
      medCentrality: medC,
      medDensity: medD
    };
  }

  // Full Bibliometric Pipeline
  function analyzeCorpus(rawRecords, opts) {
    opts = opts || {};
    var dedup = deduplicateRecords(rawRecords || []);
    var recs = dedup.records;
    var N = recs.length;
    if (!N) return { ok: false, error: "No valid bibliographic records found." };

    var curYear = 2027;
    var yearMap = {}, authorMap = {}, sourceMap = {}, countryMap = {};
    var totalCites = 0;

    for (var i = 0; i < N; i++) {
      var r = recs[i];
      totalCites += r.citations;
      if (r.year > 1900) {
        if (!yearMap[r.year]) yearMap[r.year] = { year: r.year, docs: 0, tc: 0 };
        yearMap[r.year].docs++;
        yearMap[r.year].tc += r.citations;
      }
      var sName = r.source || "Unknown Source";
      if (!sourceMap[sName]) sourceMap[sName] = { name: sName, docs: 0, tc: 0, cites: [], firstYear: r.year || curYear };
      sourceMap[sName].docs++;
      sourceMap[sName].tc += r.citations;
      sourceMap[sName].cites.push(r.citations);
      if (r.year && r.year < sourceMap[sName].firstYear) sourceMap[sName].firstYear = r.year;

      var seenAu = {};
      r.authors.forEach(function (a) {
        var an = cleanText(a);
        if (!an || seenAu[an]) return;
        seenAu[an] = 1;
        if (!authorMap[an]) authorMap[an] = { name: an, docs: 0, tc: 0, cites: [], firstYear: r.year || curYear };
        authorMap[an].docs++;
        authorMap[an].tc += r.citations;
        authorMap[an].cites.push(r.citations);
        if (r.year && r.year < authorMap[an].firstYear) authorMap[an].firstYear = r.year;
      });

      var uCountries = r.countries || [];
      var isMulti = uCountries.length > 1;
      uCountries.forEach(function (c) {
        if (!countryMap[c]) countryMap[c] = { name: c, docs: 0, tc: 0, scp: 0, mcp: 0 };
        countryMap[c].docs++;
        countryMap[c].tc += r.citations;
        if (isMulti) countryMap[c].mcp++; else countryMap[c].scp++;
      });
    }

    var annual = Object.keys(yearMap).map(Number).sort(function (a, b) { return a - b; }).map(function (y) {
      var o = yearMap[y];
      return { year: y, docs: o.docs, tc: o.tc, meanTc: o.tc / o.docs, meanTcPerYr: (o.tc / o.docs) / Math.max(1, curYear - y + 1) };
    });
    var cagr = 0;
    if (annual.length >= 2 && annual[0].docs > 0) {
      var span = annual[annual.length - 1].year - annual[0].year;
      if (span > 0) cagr = (Math.pow(annual[annual.length - 1].docs / annual[0].docs, 1 / span) - 1) * 100;
    }

    function finalizeImpact(mapObj) {
      return Object.keys(mapObj).map(function (k) {
        var o = mapObj[k];
        var cd = o.cites.slice().sort(function (a, b) { return b - a; });
        var idx = calcHGIndex(cd, o.firstYear, curYear);
        return { name: o.name, docs: o.docs, tc: o.tc, h: idx.h, g: idx.g, m: idx.m, firstYear: o.firstYear };
      }).sort(function (a, b) { return b.docs - a.docs || b.tc - a.tc; });
    }

    var authors = finalizeImpact(authorMap);
    var sources = finalizeImpact(sourceMap);
    var countries = Object.keys(countryMap).map(function (k) {
      var c = countryMap[k];
      return { name: c.name, docs: c.docs, tc: c.tc, scp: c.scp, mcp: c.mcp, mcpRatio: c.docs > 0 ? (100 * c.mcp / c.docs) : 0 };
    }).sort(function (a, b) { return b.docs - a.docs || b.tc - a.tc; });
    var topPapers = recs.slice().sort(function (a, b) { return b.citations - a.citations; }).slice(0, 15).map(function (p) {
      return { title: p.title, authors: p.authors.slice(0, 3).join("; "), year: p.year, source: p.source, tc: p.citations, tcPerYr: p.citations / Math.max(1, curYear - (p.year || curYear) + 1) };
    });

    var lotka = computeLotka(authors.map(function (a) { return a.docs; }));
    var bradford = computeBradford(sources);
    var network = buildNetwork(recs, opts);

    return {
      ok: true,
      version: VERSION,
      summary: {
        docs: N,
        duplicatesRemoved: dedup.duplicatesRemoved,
        sources: sources.length,
        authors: authors.length,
        countries: countries.length,
        totalCitations: totalCites,
        meanCitations: totalCites / N,
        yearMin: annual.length ? annual[0].year : 0,
        yearMax: annual.length ? annual[annual.length - 1].year : 0,
        cagr: cagr
      },
      records: recs,
      annual: annual,
      authors: authors,
      sources: sources,
      countries: countries,
      topPapers: topPapers,
      lotka: lotka,
      bradford: bradford,
      network: network
    };
  }

  // =========================================================================
  // 5. 600 DPI PUBLICATION SVG GENERATORS + VOSVIEWER JSON + GEPHI GEXF
  // =========================================================================
  var CLUSTER_PALETTE = ["#142B47", "#0F766E", "#D97706", "#DC2626", "#7C3AED", "#0284C7", "#059669", "#BE185D"];

  function escXml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function yearToViridis(yr, yMin, yMax) {
    var t = (yMax > yMin) ? Math.max(0, Math.min(1, (yr - yMin) / (yMax - yMin))) : 0.5;
    var stops = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
    var scaled = t * (stops.length - 1);
    var idx = Math.min(stops.length - 2, Math.floor(scaled));
    var f = scaled - idx;
    var r = Math.round(stops[idx][0] + f * (stops[idx + 1][0] - stops[idx][0]));
    var g = Math.round(stops[idx][1] + f * (stops[idx + 1][1] - stops[idx][1]));
    var b = Math.round(stops[idx][2] + f * (stops[idx + 1][2] - stops[idx][2]));
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function renderNetworkSvg(analysis, opts) {
    opts = opts || {};
    var viewMode = opts.viewMode || "cluster"; // cluster | overlay
    var title = opts.title || "Bibliometric Co-occurrence Network";
    var net = analysis.network;
    var W = 900, H = 560;
    var pL = 70, pR = 830, pT = 76, pB = 505;
    var cx0 = (pL + pR) / 2, cy0 = (pT + pB) / 2;
    var rx = (pR - pL) / 2.25, ry = (pB - pT) / 2.25;

    var maxW = Math.max.apply(null, net.nodes.map(function (n) { return n.weight; }).concat([1]));
    var yrs = net.nodes.map(function (n) { return n.avgYear; });
    var yMin = Math.min.apply(null, yrs.concat([2018])), yMax = Math.max.apply(null, yrs.concat([2026]));

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="16" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">Nodes: ' + net.nodes.length + ' · Links: ' + net.edges.length + ' · Louvain Clusters: ' + net.numClusters + ' · Modularity Q = ' + net.modularity.toFixed(3) + ' · Association Strength</text>');

    // Pairwise screen-space node separation so dense clusters stay airy and readable
    var pts = net.nodes.map(function (nd) {
      var rad = 6 + 14 * Math.sqrt(nd.weight / maxW);
      return { nd: nd, x: cx0 + nd.x * rx, y: cy0 + nd.y * ry, rad: rad };
    });
    for (var sepIt = 0; sepIt < 35; sepIt++) {
      for (var sa = 0; sa < pts.length; sa++) {
        for (var sb = sa + 1; sb < pts.length; sb++) {
          var sdx = pts[sa].x - pts[sb].x, sdy = pts[sa].y - pts[sb].y;
          var sdist = Math.sqrt(sdx * sdx + sdy * sdy) + 0.01;
          var minD = pts[sa].rad + pts[sb].rad + 14;
          if (sdist < minD) {
            var push = (minD - sdist) * 0.45;
            var ux = sdx / sdist, uy = sdy / sdist;
            pts[sa].x = Math.max(pL + 20, Math.min(pR - 20, pts[sa].x + ux * push));
            pts[sa].y = Math.max(pT + 20, Math.min(pB - 20, pts[sa].y + uy * push));
            pts[sb].x = Math.max(pL + 20, Math.min(pR - 20, pts[sb].x - ux * push));
            pts[sb].y = Math.max(pT + 20, Math.min(pB - 20, pts[sb].y - uy * push));
          }
        }
      }
    }

    // Edges (curved quadratic Bezier, top 240 strongest to stay razor-sharp)
    var sortedEdges = net.edges.slice().sort(function (a, b) { return b.weight - a.weight; }).slice(0, 240);
    var maxEW = sortedEdges.length ? sortedEdges[0].weight : 1;
    for (var ei = 0; ei < sortedEdges.length; ei++) {
      var e = sortedEdges[ei];
      var pu = pts[e.source], pv = pts[e.target];
      var x1 = pu.x, y1 = pu.y, x2 = pv.x, y2 = pv.y;
      var mx = (x1 + x2) / 2 + (y2 - y1) * 0.08;
      var my = (y1 + y2) / 2 - (x2 - x1) * 0.08;
      var col = (viewMode === "overlay")
        ? "#94A3B8"
        : (pu.nd.cluster === pv.nd.cluster ? CLUSTER_PALETTE[pu.nd.cluster % CLUSTER_PALETTE.length] : "#CBD5E1");
      var sw = Math.max(0.7, Math.min(3.5, 0.7 + 2.6 * (e.weight / maxEW)));
      out.push('<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-opacity="0.34" stroke-width="' + sw.toFixed(2) + '"/>');
    }

    // Nodes (interactive data-node-id for browser drill-down!)
    var byWeight = pts.slice().sort(function (a, b) { return a.nd.weight - b.nd.weight; });
    for (var ni = 0; ni < byWeight.length; ni++) {
      var pnd = byWeight[ni], nd = pnd.nd;
      var fill = viewMode === "overlay"
        ? yearToViridis(nd.avgYear, yMin, yMax)
        : CLUSTER_PALETTE[nd.cluster % CLUSTER_PALETTE.length];
      out.push('<circle data-node-id="' + nd.id + '" cx="' + pnd.x.toFixed(1) + '" cy="' + pnd.y.toFixed(1) + '" r="' + pnd.rad.toFixed(1) + '" fill="' + fill + '" fill-opacity="0.88" stroke="#FFFFFF" stroke-width="1.6" style="cursor:pointer"><title>' + escXml(nd.label + " (occ=" + nd.weight + ", avg yr=" + nd.avgYear.toFixed(1) + ")") + '</title></circle>');
    }

    // 4-slot strict zero-overlap AABB label placement sorted by descending weight
    var placed = [];
    var descPts = pts.slice().sort(function (a, b) { return b.nd.weight - a.nd.weight; });
    for (var li = 0; li < descPts.length; li++) {
      var pl = descPts[li], ln = pl.nd;
      var fSize = Math.max(9.5, Math.min(13, 9.5 + 3.2 * (ln.weight / maxW)));
      var txt = ln.label;
      if (txt.length > 26) {
        var cut = txt.lastIndexOf(" ", 24);
        txt = (cut > 10 ? txt.slice(0, cut) : txt.slice(0, 23)) + "…";
      }
      var bw = txt.length * fSize * 0.58 + 10;
      var bh = fSize + 6;
      var candidates = [
        { tx: pl.x, ty: pl.y - pl.rad - 5, anc: "middle", box: { x1: pl.x - bw / 2, x2: pl.x + bw / 2, y1: pl.y - pl.rad - bh - 3, y2: pl.y - pl.rad - 1 } },
        { tx: pl.x, ty: pl.y + pl.rad + fSize + 3, anc: "middle", box: { x1: pl.x - bw / 2, x2: pl.x + bw / 2, y1: pl.y + pl.rad + 1, y2: pl.y + pl.rad + bh + 3 } },
        { tx: pl.x + pl.rad + 5, ty: pl.y + fSize * 0.35, anc: "start", box: { x1: pl.x + pl.rad + 3, x2: pl.x + pl.rad + bw + 3, y1: pl.y - bh / 2, y2: pl.y + bh / 2 } },
        { tx: pl.x - pl.rad - 5, ty: pl.y + fSize * 0.35, anc: "end", box: { x1: pl.x - pl.rad - bw - 3, x2: pl.x - pl.rad - 3, y1: pl.y - bh / 2, y2: pl.y + bh / 2 } }
      ];
      for (var ci0 = 0; ci0 < candidates.length; ci0++) {
        var cand = candidates[ci0];
        var b0 = cand.box;
        if (b0.x1 < 12 || b0.x2 > W - 12 || b0.y1 < pT - 12 || b0.y2 > pB + 16) continue;
        var hit = false;
        for (var pi = 0; pi < placed.length; pi++) {
          var pb = placed[pi];
          if (!(b0.x2 < pb.x1 || b0.x1 > pb.x2 || b0.y2 < pb.y1 || b0.y1 > pb.y2)) { hit = true; break; }
        }
        if (!hit) {
          placed.push(b0);
          out.push('<text x="' + cand.tx.toFixed(1) + '" y="' + cand.ty.toFixed(1) + '" text-anchor="' + cand.anc + '" font-family="Inter,Arial,sans-serif" font-size="' + fSize.toFixed(1) + '" font-weight="700" fill="#0F172A" stroke="#FFFFFF" stroke-width="3.2" paint-order="stroke" style="pointer-events:none">' + escXml(txt) + '</text>');
          break;
        }
      }
    }

    // Legend
    if (viewMode === "overlay") {
      out.push('<text x="20" y="' + (H - 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">Avg. Year: ' + yMin.toFixed(1) + '</text>');
      for (var gi = 0; gi < 20; gi++) {
        var yv = yMin + (gi / 19) * (yMax - yMin);
        out.push('<rect x="' + (125 + gi * 9) + '" y="' + (H - 27) + '" width="9.5" height="10" fill="' + yearToViridis(yv, yMin, yMax) + '"/>');
      }
      out.push('<text x="312" y="' + (H - 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">' + yMax.toFixed(1) + '</text>');
    } else {
      for (var ci = 0; ci < Math.min(6, net.numClusters); ci++) {
        var lx2 = 20 + ci * 125;
        out.push('<circle cx="' + (lx2 + 5) + '" cy="' + (H - 21) + '" r="5" fill="' + CLUSTER_PALETTE[ci % CLUSTER_PALETTE.length] + '"/>');
        out.push('<text x="' + (lx2 + 14) + '" y="' + (H - 17) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" fill="#334155">Cluster ' + (ci + 1) + '</text>');
      }
    }
    out.push('<text x="' + (W - 20) + '" y="' + (H - 17) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="9.5" fill="#94A3B8">BIVEC Open Lab · somosbivec.com</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function renderThematicMapSvg(analysis, opts) {
    opts = opts || {};
    var title = opts.title || "Callon Strategic Thematic Map (Centrality vs. Density)";
    var net = analysis.network;
    var W = 740, H = 460;
    var pL = 68, pR = 700, pT = 64, pB = 398;
    var pW = pR - pL, pH = pB - pT;

    var cs = net.themes.map(function (t) { return t.centrality; });
    var ds = net.themes.map(function (t) { return t.density; });
    var cMin = Math.min.apply(null, cs.concat([0])), cMax = Math.max.apply(null, cs.concat([1])) * 1.15;
    var dMin = Math.min.apply(null, ds.concat([0])), dMax = Math.max.apply(null, ds.concat([1])) * 1.15;
    if (cMax <= cMin) cMax = cMin + 1;
    if (dMax <= dMin) dMax = dMin + 1;

    function xOf(v) { return pL + ((v - cMin) / (cMax - cMin)) * pW; }
    function yOf(v) { return pB - ((v - dMin) / (dMax - dMin)) * pH; }
    var xMid = xOf(net.medCentrality), yMid = yOf(net.medDensity);

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="28" font-family="Inter,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    out.push('<text x="20" y="46" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">Callon et al. (1991) · Bubble area proportional to cluster occurrences · Origin at median</text>');
    out.push('<rect x="' + pL + '" y="' + pT + '" width="' + pW + '" height="' + pH + '" fill="#F8FAFC" stroke="#CBD5E1"/>');
    out.push('<line x1="' + xMid.toFixed(1) + '" y1="' + pT + '" x2="' + xMid.toFixed(1) + '" y2="' + pB + '" stroke="#64748B" stroke-dasharray="5 4"/>');
    out.push('<line x1="' + pL + '" y1="' + yMid.toFixed(1) + '" x2="' + pR + '" y2="' + yMid.toFixed(1) + '" stroke="#64748B" stroke-dasharray="5 4"/>');
    out.push('<text x="' + (pL + 10) + '" y="' + (pT + 18) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="#64748B">NICHE THEMES</text>');
    out.push('<text x="' + (pR - 10) + '" y="' + (pT + 18) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="#0F766E">MOTOR THEMES</text>');
    out.push('<text x="' + (pL + 10) + '" y="' + (pB - 10) + '" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="#B45309">EMERGING / DECLINING</text>');
    out.push('<text x="' + (pR - 10) + '" y="' + (pB - 10) + '" text-anchor="end" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="#1D4ED8">BASIC / TRANSVERSAL</text>');

    var maxOcc = Math.max.apply(null, net.themes.map(function (t) { return t.totalOcc; }).concat([1]));
    var bubs = net.themes.map(function (t) {
      var rad = 18 + 20 * Math.sqrt(t.totalOcc / maxOcc);
      return { t: t, x: xOf(t.centrality), y: yOf(t.density), rad: rad };
    });
    // Relax bubble screen positions so labels never collide
    for (var it = 0; it < 50; it++) {
      for (var ba = 0; ba < bubs.length; ba++) {
        for (var bb = ba + 1; bb < bubs.length; bb++) {
          var dx = bubs[ba].x - bubs[bb].x, dy = bubs[ba].y - bubs[bb].y;
          var dist = Math.sqrt(dx * dx + dy * dy) + 0.01;
          var need = bubs[ba].rad + bubs[bb].rad + 28;
          if (dist < need) {
            var mv = (need - dist) * 0.45;
            var ux = dx / dist, uy = dy / dist;
            bubs[ba].x = Math.max(pL + 74, Math.min(pR - 74, bubs[ba].x + ux * mv));
            bubs[ba].y = Math.max(pT + 46, Math.min(pB - 46, bubs[ba].y + uy * mv));
            bubs[bb].x = Math.max(pL + 74, Math.min(pR - 74, bubs[bb].x - ux * mv));
            bubs[bb].y = Math.max(pT + 46, Math.min(pB - 46, bubs[bb].y - uy * mv));
          }
        }
      }
    }
    bubs.forEach(function (b) {
      var t = b.t;
      var col = CLUSTER_PALETTE[t.cluster % CLUSTER_PALETTE.length];
      var mainTerm = (t.topTerms && t.topTerms[0]) ? t.topTerms[0] : t.label;
      out.push('<circle cx="' + b.x.toFixed(1) + '" cy="' + b.y.toFixed(1) + '" r="' + b.rad.toFixed(1) + '" fill="' + col + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="2"/>');
      out.push('<text x="' + b.x.toFixed(1) + '" y="' + (b.y - 2).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10.5" font-weight="700" fill="#0F172A" stroke="#FFFFFF" stroke-width="2.6" paint-order="stroke">' + escXml(mainTerm) + '</text>');
      out.push('<text x="' + b.x.toFixed(1) + '" y="' + (b.y + 11).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="9.3" fill="#334155">C' + (t.cluster + 1) + ' · occ=' + t.totalOcc + ' · ' + t.avgYear.toFixed(0) + '</text>');
    });

    out.push('<text x="' + ((pL + pR) / 2) + '" y="' + (pB + 32) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E293B">Relevance Degree (Callon Centrality) →</text>');
    out.push('<text x="20" y="' + ((pT + pB) / 2) + '" text-anchor="middle" transform="rotate(-90 20 ' + ((pT + pB) / 2) + ')" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="600" fill="#1E293B">Development Degree (Callon Density) →</text>');
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function renderAnnualSvg(analysis, opts) {
    opts = opts || {};
    var title = opts.title || "Annual Scientific Production";
    var ann = analysis.annual || [];
    var W = 740, H = 310;
    var pL = 62, pR = 710, pT = 56, pB = 258;
    var pW = pR - pL, pH = pB - pT;
    var maxD = Math.max.apply(null, ann.map(function (a) { return a.docs; }).concat([1]));

    var out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + escXml(title) + '">');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>');
    out.push('<text x="20" y="26" font-family="Inter,Arial,sans-serif" font-size="15" font-weight="700" fill="#0F172A">' + escXml(title) + '</text>');
    out.push('<text x="20" y="43" font-family="Inter,Arial,sans-serif" font-size="11" fill="#475569">Total: ' + analysis.summary.docs + ' documents · Annual Growth Rate (CAGR): ' + analysis.summary.cagr.toFixed(1) + '%</text>');
    out.push('<line x1="' + pL + '" y1="' + pB + '" x2="' + pR + '" y2="' + pB + '" stroke="#334155"/>');
    out.push('<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + pB + '" stroke="#334155"/>');

    var bw = ann.length ? Math.max(8, Math.min(44, (pW / ann.length) * 0.68)) : 20;
    for (var i = 0; i < ann.length; i++) {
      var x = pL + ((i + 0.5) / Math.max(1, ann.length)) * pW;
      var bh = (ann[i].docs / maxD) * (pH - 14);
      var y = pB - bh;
      out.push('<rect x="' + (x - bw / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="#0F766E"/>');
      out.push('<text x="' + x.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10" font-weight="700" fill="#142B47">' + ann[i].docs + '</text>');
      if (ann.length <= 16 || i % Math.ceil(ann.length / 12) === 0) {
        out.push('<text x="' + x.toFixed(1) + '" y="' + (pB + 16) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="10" fill="#334155">' + ann[i].year + '</text>');
      }
    }
    out.push('</svg>');
    return { svg: out.join(""), width: W, height: H };
  }

  function exportVosViewerJson(analysis) {
    var net = analysis.network;
    return JSON.stringify({
      network: {
        items: net.nodes.map(function (n) {
          return {
            id: n.id + 1,
            label: n.label,
            x: Number(n.x.toFixed(4)),
            y: Number(n.y.toFixed(4)),
            cluster: n.cluster + 1,
            weights: { Occurrences: n.weight, "Total link strength": Number(n.tls.toFixed(2)) },
            scores: { "Avg. pub. year": Number(n.avgYear.toFixed(2)) }
          };
        }),
        links: net.edges.map(function (e) {
          return { source_id: e.source + 1, target_id: e.target + 1, strength: Number(e.weight.toFixed(4)) };
        })
      }
    }, null, 2);
  }

  function exportGephiGexf(analysis) {
    var net = analysis.network;
    var nodesXml = net.nodes.map(function (n) {
      return '      <node id="' + n.id + '" label="' + escXml(n.label) + '"><attvalues><attvalue for="0" value="' + n.weight + '"/><attvalue for="1" value="' + (n.cluster + 1) + '"/><attvalue for="2" value="' + n.avgYear.toFixed(2) + '"/></attvalues></node>';
    }).join("\n");
    var edgesXml = net.edges.map(function (e, i) {
      return '      <edge id="' + i + '" source="' + e.source + '" target="' + e.target + '" weight="' + e.weight.toFixed(4) + '"/>';
    }).join("\n");
    return '<?xml version="1.0" encoding="UTF-8"?>\n<gexf xmlns="http://gexf.net/1.3" version="1.3">\n  <graph mode="static" defaultedgetype="undirected">\n    <attributes class="node"><attribute id="0" title="occurrences" type="integer"/><attribute id="1" title="cluster" type="integer"/><attribute id="2" title="avg_year" type="float"/></attributes>\n    <nodes>\n' + nodesXml + '\n    </nodes>\n    <edges>\n' + edgesXml + '\n    </edges>\n  </graph>\n</gexf>';
  }

  function buildBibliometrixRScript(analysis) {
    return [
      "# BIVEC Open Lab — Reproducible R (bibliometrix) Companion Script",
      "library(bibliometrix)",
      "# 1. Convert your exported file (Scopus CSV / WoS TXT / PubMed / BibTeX):",
      '# M <- convert2df("your_export.csv", dbsource = "scopus", format = "csv")',
      "# results <- biblioAnalysis(M, sep = ';')",
      "# summary(results, k = 10)",
      "# bradford(M)   # Bradford's Law Zone 1-3 core sources",
      "# lotka(results) # Lotka's Law author productivity",
      "# NetMatrix <- biblioNetwork(M, analysis = 'co-occurrences', network = 'keywords', sep = ';')",
      "# networkPlot(NetMatrix, normalize = 'association', n = 45, cluster = 'louvain')",
      "# thematicMap(M, field = 'DE', n = 250, minfreq = 2)",
      "# Browser session summary: N=" + analysis.summary.docs + " docs, " + analysis.summary.sources + " sources, CAGR=" + analysis.summary.cagr.toFixed(1) + "%, Louvain Q=" + analysis.network.modularity.toFixed(3)
    ].join("\n");
  }

  return {
    VERSION: VERSION,
    parseAuto: parseAuto,
    parseScopusOrPubMedCsv: parseScopusOrPubMedCsv,
    parseWosPlainText: parseWosPlainText,
    parsePubMedNbib: parsePubMedNbib,
    parseRis: parseRis,
    parseBibTex: parseBibTex,
    parseOpenAlexWorks: parseOpenAlexWorks,
    deduplicateRecords: deduplicateRecords,
    generateDemoCorpus: generateDemoCorpus,
    analyzeCorpus: analyzeCorpus,
    renderNetworkSvg: renderNetworkSvg,
    renderThematicMapSvg: renderThematicMapSvg,
    renderAnnualSvg: renderAnnualSvg,
    exportVosViewerJson: exportVosViewerJson,
    exportGephiGexf: exportGephiGexf,
    buildBibliometrixRScript: buildBibliometrixRScript
  };
});

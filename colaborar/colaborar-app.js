const API = "https://api.somosbivec.com";
const INSTRUMENTS = {
  "bf-es-1.3": {
    code: "bf-es-1.3",
    name: "Big Five (BF-ES)",
    kind: "bfes",
    items: 120,
    scaleLbl: "1–5",
    colHint: "i1–i120",
    negItems: new Set([
      9,19,24,30,39,40,48,49,51,53,54,60,62,67,68,69,70,73,74,75,
      78,79,80,81,83,84,85,88,89,90,92,94,96,97,98,99,100,101,102,
      103,104,105,106,107,108,109,110,111,113,114,115,116,118,119,120
    ])
  },
  "phq-gad-es-1.0": {
    code: "phq-gad-es-1.0",
    name: "Depresión y Ansiedad (PHQ-9 + GAD-7)",
    kind: "clinical",
    items: 16,
    needPhq: 9,
    needGad: 7,
    scaleLbl: "0–3",
    colHint: "PHQ1–PHQ9 y GAD1–GAD7"
  },
  "phq9-es-1.0": {
    code: "phq9-es-1.0",
    name: "Depresión (PHQ-9)",
    kind: "clinical",
    items: 9,
    needPhq: 9,
    needGad: 0,
    scaleLbl: "0–3",
    colHint: "PHQ1–PHQ9"
  },
  "gad7-es-1.0": {
    code: "gad7-es-1.0",
    name: "Ansiedad (GAD-7)",
    kind: "clinical",
    items: 7,
    needPhq: 0,
    needGad: 7,
    scaleLbl: "0–3",
    colHint: "GAD1–GAD7"
  },
  "phq8-gad7-es-1.0": {
    code: "phq8-gad7-es-1.0",
    name: "PHQ-8 + GAD-7 (sin ítem 9)",
    kind: "clinical",
    items: 15,
    needPhq: 8,
    needGad: 7,
    scaleLbl: "0–3",
    colHint: "PHQ1–PHQ8 y GAD1–GAD7"
  },
  "cbi-19-es-1.0": {
    code: "cbi-19-es-1.0",
    name: "Burnout Laboral (CBI-19)",
    kind: "burnout",
    items: 19,
    scaleLbl: "0–4 o 0–100",
    colHint: "pb1–pb6, wb1–wb7 y cb1–cb6"
  },
  "onet-mini-ip-es-1.0": {
    code: "onet-mini-ip-es-1.0",
    name: "Orientación Vocacional (Holland · O*NET Mini-IP)",
    kind: "vocacional",
    items: 30,
    scaleLbl: "0–4 (o 1–5)",
    colHint: "v1–v30 (o i1–i30)"
  }
};

const ISO_MAP = {
  "mexico":"MX","colombia":"CO","ecuador":"EC","peru":"PE",
  "argentina":"AR","chile":"CL","espana":"ES","bolivia":"BO","venezuela":"VE",
  "uruguay":"UY","paraguay":"PY","guatemala":"GT","costa rica":"CR","panama":"PA",
  "honduras":"HN","nicaragua":"NI","cuba":"CU","el salvador":"SV",
  "rep. dominicana":"DO","republica dominicana":"DO","puerto rico":"PR",
  "guinea ecuatorial":"GQ",
  "estados unidos":"US","ee.uu.":"US","usa":"US","brasil":"BR","brazil":"BR"
};

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
}

let parsedRows = []; // [{ responses_120, age_yr, sex_code }]
let parsedHash = "";
let needsOrderConfirm = false;
let isDemoAudit = false;
let lastReceipt = null;
let reminderMonths = 6;

function openTab(tab) {
  document.getElementById("tabBtnDatos").classList.toggle("active", tab === "datos");
  document.getElementById("tabBtnDatos").setAttribute("aria-selected", tab === "datos" ? "true" : "false");
  document.getElementById("tabBtnTesis").classList.toggle("active", tab === "tesis");
  document.getElementById("tabBtnTesis").setAttribute("aria-selected", tab === "tesis" ? "true" : "false");
  document.getElementById("tab-datos").classList.toggle("active", tab === "datos");
  document.getElementById("tab-tesis").classList.toggle("active", tab === "tesis");
}

function pickPill(hiddenId, val, btn) {
  document.getElementById(hiddenId).value = val;
  btn.parentElement.querySelectorAll(".opt-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

function closeAllCsels() {
  document.querySelectorAll(".csel.open").forEach(c => {
    c.classList.remove("open");
    const b = c.querySelector(".csel-btn");
    if (b) b.setAttribute("aria-expanded", "false");
  });
}

function toggleCsel(ev, id) {
  ev.stopPropagation();
  const box = document.getElementById(id);
  if (!box) return;
  const willOpen = !box.classList.contains("open");
  closeAllCsels();
  if (willOpen) {
    box.classList.add("open");
    const b = box.querySelector(".csel-btn");
    if (b) b.setAttribute("aria-expanded", "true");
  }
}

function pickCsel(cselId, hiddenId, val, label, btn) {
  document.getElementById(hiddenId).value = val;
  const lbl = document.getElementById(cselId + "Lbl");
  if (lbl) lbl.textContent = label;
  const box = document.getElementById(cselId);
  if (box) {
    box.querySelectorAll(".csel-opt").forEach(o => {
      const on = o === btn;
      o.classList.toggle("active", on);
      o.setAttribute("aria-selected", on ? "true" : "false");
    });
  }
  closeAllCsels();
  if (hiddenId === "dInst") {
    const inst = INSTRUMENTS[val] || INSTRUMENTS["bf-es-1.3"];
    document.getElementById("cardSubData").textContent =
      `Tu navegador audita localmente las ${inst.items} respuestas numéricas (${inst.scaleLbl || "1–5"}), calcula fiabilidad (α y ω) e ignora nombres, correos o documentos. Nada sale de tu equipo salvo que al final decidas aportar.`;
    const tplBtn = document.getElementById("tplLinkBtn");
    if (tplBtn) tplBtn.textContent = `Descargar plantilla CSV (${inst.colHint || "i1–i120"})`;
    if (dzSub) dzSub.textContent = `Acepta Excel de BIVEC, SPSS o Google Forms con columnas ${inst.colHint || "i1–i120"} (máx. 5 MB · 100 % local)`;
    const ap = document.getElementById("auditPanel");
    if (ap) ap.classList.remove("show");
    const rb = document.getElementById("recipBox");
    if (rb) rb.style.display = "none";
    lastAudit = null;
    const pTitle = document.getElementById("previewTitle");
    const pDesc = document.getElementById("previewDesc");
    const pLbl = document.getElementById("previewConfirmLbl");
    if (pTitle) pTitle.textContent = `Archivo sin encabezados ${inst.colHint || "i1–i120"} detectados:`;
    if (pDesc) pDesc.textContent = `encontramos ${inst.items} columnas numéricas que superaron el control de rango (${inst.scaleLbl || "1–5"}). Revisa las primeras y última columna detectadas:`;
    if (pLbl) pLbl.textContent = inst.kind === "clinical"
      ? `Confirmo que estas ${inst.items} columnas corresponden al orden exacto de ${inst.name} (${inst.colHint} en escala original 0–3).`
      : inst.kind === "burnout"
        ? `Confirmo que estas columnas corresponden al orden exacto del CBI-19 (pb1–pb6, wb1–wb7 sin invertir wb7 y opcionalmente cb1–cb6 en escala 0–4 o 0–100).`
        : inst.kind === "vocacional"
          ? `Confirmo que estas 30 columnas corresponden al orden exacto del O*NET Mini-IP de Holland (ítems 1 a 30 en escala 0–4 o 1–5).`
          : `Confirmo que estas 120 columnas corresponden al orden exacto de BF-ES (ítems 1 a 120 en escala original 1–5 sin invertir).`;
    parsedRows = [];
    needsOrderConfirm = false;
    if (previewBox) previewBox.classList.remove("show");
    if (dz) dz.classList.remove("ready", "warn", "bad");
    if (dzTitle) dzTitle.textContent = "Toca o arrastra tu archivo .xlsx o .csv para auditar gratis";
  }
}

document.addEventListener("click", closeAllCsels);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllCsels(); });

function toIsoCountry(raw) {
  const s = (raw || "").trim();
  if (/^[A-Za-z]{2}$/.test(s)) return s.toUpperCase();
  const k = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return ISO_MAP[k] || s.slice(0, 2).toUpperCase() || "NA";
}

function parseLikertVal(v) {
  const s = String(v ?? "").trim();
  if (/^[1-5](?:\.0+)?$/.test(s)) return parseInt(s[0], 10);
  if (/^[1-5]\s*[-–:.]\s*\S/.test(s)) return parseInt(s[0], 10);
  return null;
}

function parseSexVal(v) {
  const s = String(v ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (!s) return "N";
  if (s === "f" || s.startsWith("muj") || s.startsWith("fem")) return "F";
  if (s === "m" || s.startsWith("hom") || s.startsWith("var") || s.startsWith("masc")) return "M";
  if (s === "o" || s.startsWith("otr") || s.startsWith("no bin")) return "O";
  return "N";
}

function parseAgeVal(v) {
  const n = parseInt(String(v ?? "").trim(), 10);
  return (Number.isInteger(n) && n >= 13 && n <= 99) ? n : null;
}

// CAPA 1: Detectar encabezados (i1..i120, item_1..120, P1..120 o Forms "1. ...") y reordenar automaticamente
function detectHeaderMap(rows, expectedN) {
  const maxScan = Math.min(5, rows.length);
  let bestPartial = null;

  for (let rIdx = 0; rIdx < maxScan; rIdx++) {
    const row = rows[rIdx];
    if (!Array.isArray(row) || row.length < expectedN) continue;
    const itemToCol = new Map();
    let ageCol = -1, sexCol = -1;

    row.forEach((cell, cIdx) => {
      const raw = String(cell ?? "").trim();
      const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (ageCol === -1 && /^(edad|age|anos|age_yr)$/.test(norm)) ageCol = cIdx;
      if (sexCol === -1 && /^(sexo|sex|sex_code|genero|gender)$/.test(norm)) sexCol = cIdx;

      let m = raw.match(/^(?:i|item|ítem|p|q|r|bf|bfes|ipip)[_\s.-]?0*(\d{1,3})$/i);
      if (!m) m = raw.match(/^0*(\d{1,3})\s*[.):\-–]\s*\S/);
      if (m) {
        const num = parseInt(m[1], 10);
        if (num >= 1 && num <= expectedN && !itemToCol.has(num)) itemToCol.set(num, cIdx);
      }
    });

    if (itemToCol.size === expectedN) {
      const colMap = [];
      let reordered = false;
      for (let k = 1; k <= expectedN; k++) {
        const col = itemToCol.get(k);
        if (k > 1 && col < colMap[k - 2]) reordered = true;
        colMap.push(col);
      }
      return { status: "exact", headerRow: rIdx, colMap, ageCol, sexCol, reordered, headers: row };
    }
    if (itemToCol.size >= Math.floor(expectedN * 0.5)) {
      const missing = [];
      for (let k = 1; k <= expectedN; k++) { if (!itemToCol.has(k)) missing.push(k); }
      bestPartial = { status: "partial", found: itemToCol.size, missing };
    }
  }
  return bestPartial || { status: "none" };
}

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return 0;
  let mx = 0, my = 0;
  for (let i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
  mx /= n; my /= n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx, b = ys[i] - my;
    num += a * b; dx += a * a; dy += b * b;
  }
  return (dx > 1e-9 && dy > 1e-9) ? (num / Math.sqrt(dx * dy)) : 0;
}

function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// CAPA 2: Huella psicométrica de polaridad (detecta datos ya invertidos, orden alterado u otro cuestionario)
function verifyBfesFingerprint(rowObjs, negSet) {
  const nonFlat = [];
  const rKeyedList = [];
  const rRawList = [];

  for (const obj of rowObjs) {
    const raw = Array.from(obj.responses_120, ch => ch.charCodeAt(0) - 48);
    const mean = raw.reduce((a, b) => a + b, 0) / 120;
    const irv = Math.sqrt(raw.reduce((a, b) => a + (b - mean) * (b - mean), 0) / 120);
    if (irv < 0.20) continue; // ignorar filas planas para no sesgar huella del archivo
    nonFlat.push(raw);

    const oddK = [], evenK = [], oddR = [], evenR = [];
    for (let f = 0; f < 30; f++) {
      const idx = [f + 1, f + 31, f + 61, f + 91];
      const vK = idx.map(n => negSet.has(n) ? (6 - raw[n - 1]) : raw[n - 1]);
      const vR = idx.map(n => raw[n - 1]);
      oddK.push(vK[0] + vK[2]); evenK.push(vK[1] + vK[3]);
      oddR.push(vR[0] + vR[2]); evenR.push(vR[1] + vR[3]);
    }
    rKeyedList.push(pearson(oddK, evenK));
    rRawList.push(pearson(oddR, evenR));
  }

  if (!nonFlat.length) {
    return { ok: false, reason: "Todas las filas detectadas son respuestas constantes sin variación (IRV < 0,20)." };
  }

  const medRPersKeyed = median(rKeyedList);
  const medRPersRaw = median(rRawList);

  if (nonFlat.length >= 10) {
    // Correlacion cruda entre items positivos y negativos dentro de cada uno de los 5 dominios
    const domRs = [];
    for (let d = 0; d < 5; d++) {
      const posArr = [], negArr = [];
      for (const raw of nonFlat) {
        let pSum = 0, nSum = 0;
        for (let i = d + 1; i <= 120; i += 5) {
          if (negSet.has(i)) nSum += raw[i - 1]; else pSum += raw[i - 1];
        }
        posArr.push(pSum); negArr.push(nSum);
      }
      domRs.push(pearson(posArr, negArr));
    }
    const meanDomR = domRs.reduce((a, b) => a + b, 0) / domRs.length;

    // Correlacion cruda entre items positivos y negativos en las 21 facetas mixtas
    const facetRs = [];
    for (let f = 0; f < 30; f++) {
      const idx = [f + 1, f + 31, f + 61, f + 91];
      const posIdx = idx.filter(n => !negSet.has(n));
      const negIdx = idx.filter(n => negSet.has(n));
      if (!posIdx.length || !negIdx.length) continue;
      const pArr = nonFlat.map(r => posIdx.reduce((s, n) => s + r[n - 1], 0));
      const nArr = nonFlat.map(r => negIdx.reduce((s, n) => s + r[n - 1], 0));
      facetRs.push(pearson(pArr, nArr));
    }
    const meanFacetR = facetRs.reduce((a, b) => a + b, 0) / facetRs.length;

    if (meanDomR > 0.20 && medRPersRaw > medRPersKeyed + 0.15) {
      return {
        ok: false,
        reason: "Tus datos parecen ya estar recodificados/invertidos. Sube las respuestas originales (1–5) sin invertir para evitar doble inversión."
      };
    }
    if ((meanDomR > -0.12 && meanFacetR > -0.08) || medRPersKeyed < 0.20) {
      return {
        ok: false,
        reason: "El patrón psicométrico no coincide con el orden oficial de BF-ES (1–120). Verifica que el archivo sea de este instrumento y usa encabezados i1–i120 o la plantilla CSV."
      };
    }
    return { ok: true, medRPersKeyed, meanDomR };
  }

  // Muestras pequenas (N < 10)
  if (medRPersRaw > medRPersKeyed + 0.15 && medRPersRaw > 0.25) {
    return {
      ok: false,
      reason: "Las respuestas parecen ya estar invertidas. Sube los puntajes originales (1–5) sin recodificar."
    };
  }
  if (medRPersKeyed < 0.20) {
    return {
      ok: false,
      reason: "La consistencia interna no coincide con el orden oficial de BF-ES (1–120). Verifica las columnas o usa la plantilla CSV oficial."
    };
  }
  return { ok: true, medRPersKeyed };
}

function loadXlsxLib() {
  if (typeof XLSX !== "undefined") return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "/shared/vendor/xlsx-0.20.3.full.min.js?v=20261227v293";
    s.onload = () => res();
    s.onerror = () => rej(new Error("No se pudo cargar el lector de Excel/CSV. Revisa tu conexión."));
    document.head.appendChild(s);
  });
}

function parseClinicalVal(v) {
  const s = String(v ?? "").trim();
  if (/^[0-3](?:\.0+)?$/.test(s)) return parseInt(s[0], 10);
  if (/^[0-3]\s*[-–:.]\s*\S/.test(s)) return parseInt(s[0], 10);
  return null;
}

function parseClinicalUpload(wb, inst) {
  const pref = ["Base_PHQ_GAD_SPSS", "Base_Grupal_SPSS", "Base_SPSS_Jamovi"];
  const orderedSheets = [...pref.filter(n => wb.SheetNames.includes(n)), ...wb.SheetNames.filter(n => !pref.includes(n))];
  const needPhq = inst.needPhq || 0;
  const needGad = inst.needGad || 0;
  for (const sh of orderedSheets) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
    if (!rows.length) continue;
    // 1. Detección por encabezados PHQ1..PHQ9 y GAD1..GAD7
    for (let rIdx = 0; rIdx < Math.min(6, rows.length); rIdx++) {
      const row = rows[rIdx];
      if (!Array.isArray(row) || row.length < inst.items) continue;
      const phqMap = new Map(), gadMap = new Map();
      let ageCol = -1, sexCol = -1;
      row.forEach((cell, cIdx) => {
        const raw = String(cell ?? "").trim();
        const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (ageCol === -1 && /^(edad|age|anos|age_yr)$/.test(norm)) ageCol = cIdx;
        if (sexCol === -1 && /^(sexo|sex|sex_code|genero|gender)$/.test(norm)) sexCol = cIdx;
        const mp = raw.match(/^phq[_\s.-]?0*([1-9])$/i);
        if (mp && !phqMap.has(Number(mp[1]))) phqMap.set(Number(mp[1]), cIdx);
        const mg = raw.match(/^gad[_\s.-]?0*([1-7])$/i);
        if (mg && !gadMap.has(Number(mg[1]))) gadMap.set(Number(mg[1]), cIdx);
      });
      if (phqMap.size >= needPhq && gadMap.size >= needGad) {
        const out = [];
        for (let r = rIdx + 1; r < rows.length; r++) {
          const line = rows[r];
          if (!Array.isArray(line)) continue;
          let pStr = "", gStr = "", ok = true;
          for (let i = 1; i <= 9; i++) {
            if (i <= needPhq) {
              const v = parseClinicalVal(line[phqMap.get(i)]);
              if (v === null) { ok = false; break; }
              pStr += String(v);
            } else pStr += "-";
          }
          if (!ok) continue;
          for (let i = 1; i <= 7; i++) {
            if (i <= needGad) {
              const v = parseClinicalVal(line[gadMap.get(i)]);
              if (v === null) { ok = false; break; }
              gStr += String(v);
            } else gStr += "-";
          }
          if (!ok) continue;
          out.push({
            responses_17: pStr + gStr + "-",
            age_yr: ageCol >= 0 ? parseAgeVal(line[ageCol]) : null,
            sex_code: sexCol >= 0 ? parseSexVal(line[sexCol]) : "N"
          });
        }
        if (out.length) return { rows: out, mode: "headers_exact", preview: null };
      }
    }
    // 2. Fallback posicional (bloque contiguo de inst.items valores 0–3)
    const outPos = [];
    let detStart = -1, firstVals = null;
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r];
      if (!Array.isArray(line) || line.length < inst.items) continue;
      const nums = line.map(parseClinicalVal);
      for (let st = 0; st <= nums.length - inst.items; st++) {
        let ok = true;
        for (let j = 0; j < inst.items; j++) if (nums[st + j] === null) { ok = false; break; }
        if (ok) {
          if (detStart === -1) { detStart = st; firstVals = nums.slice(st, st + inst.items); }
          if (st === detStart) {
            const sl = nums.slice(st, st + inst.items);
            const pStr = needPhq ? (sl.slice(0, needPhq).join("") + "-".repeat(9 - needPhq)) : "---------";
            const gStr = needGad ? sl.slice(needPhq, needPhq + needGad).join("") : "-------";
            outPos.push({ responses_17: pStr + gStr + "-", age_yr: null, sex_code: "N" });
          }
          break;
        }
      }
    }
    if (outPos.length) {
      return {
        rows: outPos,
        mode: "positional",
        preview: [`Col ${detStart + 1} = ${firstVals[0]}`, `Col ${detStart + 2} = ${firstVals[1]}`, "…", `Col ${detStart + inst.items} = ${firstVals[inst.items - 1]}`]
      };
    }
  }
  throw new Error(`No se encontraron filas válidas con ${inst.items} respuestas en escala 0–3 (${inst.colHint}). Descarga la plantilla CSV oficial si necesitas ajustar tu archivo.`);
}

function parseCbiVal(v) {
  const s = String(v ?? "").trim();
  if (s === "" || s === "-" || /^na$/i.test(s)) return null;
  if (/^(0|25|50|75|100)(?:\.0+)?$/.test(s)) {
    const n = Number(s);
    if (n === 0 || n === 25 || n === 50 || n === 75 || n === 100) return n / 25;
  }
  if (/^[0-4](?:\.0+)?$/.test(s)) return parseInt(s[0], 10);
  if (/^[0-4]\s*[-–:.]\s*\S/.test(s)) return parseInt(s[0], 10);
  return null;
}

function parseBurnoutUpload(wb, inst) {
  const pref = ["Base_SPSS_Jamovi", "Base_CBI19_SPSS", "Base_Grupal_SPSS"];
  const orderedSheets = [...pref.filter(n => wb.SheetNames.includes(n)), ...wb.SheetNames.filter(n => !pref.includes(n))];
  const CANON = ["pb1","pb2","pb3","pb4","pb5","pb6","wb1","wb2","wb3","wb4","wb5","wb6","wb7","cb1","cb2","cb3","cb4","cb5","cb6"];
  for (const sh of orderedSheets) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
    if (!rows.length) continue;
    for (let rIdx = 0; rIdx < Math.min(6, rows.length); rIdx++) {
      const row = rows[rIdx];
      if (!Array.isArray(row) || row.length < 13) continue;
      const colMap = new Map();
      let ageCol = -1, sexCol = -1;
      row.forEach((cell, cIdx) => {
        const raw = String(cell ?? "").trim();
        const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (ageCol === -1 && /^(edad|age|anos|age_yr)$/.test(norm)) ageCol = cIdx;
        if (sexCol === -1 && /^(sexo|sex|sex_code|genero|gender)$/.test(norm)) sexCol = cIdx;
        const mc = norm.match(/^(pb|wb|cb)[_\s.-]?0*([1-7])$/);
        if (mc) {
          const k = mc[1] + String(Number(mc[2]));
          const idx = CANON.indexOf(k);
          if (idx >= 0 && !colMap.has(idx)) colMap.set(idx, cIdx);
        } else {
          const mi = norm.match(/^(?:cbi|i|item|p|q)[_\s.-]?0*(\d{1,2})$/);
          if (mi) {
            const num = Number(mi[1]);
            if (num >= 1 && num <= 19 && !colMap.has(num - 1)) colMap.set(num - 1, cIdx);
          }
        }
      });
      const has13 = Array.from({ length: 13 }, (_, k) => colMap.has(k)).every(Boolean);
      const has19 = has13 && Array.from({ length: 6 }, (_, k) => colMap.has(13 + k)).every(Boolean);
      if (has13) {
        const out = [];
        for (let r = rIdx + 1; r < rows.length; r++) {
          const line = rows[r];
          if (!Array.isArray(line)) continue;
          const vec = [];
          let pbOk = 0, wbOk = 0;
          for (let k = 0; k < (has19 ? 19 : 13); k++) {
            const val = parseCbiVal(line[colMap.get(k)]);
            vec.push(val);
            if (val !== null) { if (k < 6) pbOk++; else if (k < 13) wbOk++; }
          }
          if (pbOk < 3 && wbOk < 4) continue;
          out.push({
            responses_19: vec,
            age_yr: ageCol >= 0 ? parseAgeVal(line[ageCol]) : null,
            sex_code: sexCol >= 0 ? parseSexVal(line[sexCol]) : "N"
          });
        }
        if (out.length) return { rows: out, mode: "headers_exact", preview: null };
      }
    }
    // Positional fallback (19 or 13 contiguous 0-4 / 0-100 columns)
    for (const targetLen of [19, 13]) {
      const outPos = [];
      let detStart = -1, firstVals = null;
      for (let r = 0; r < rows.length; r++) {
        const line = rows[r];
        if (!Array.isArray(line) || line.length < targetLen) continue;
        const nums = line.map(parseCbiVal);
        for (let st = 0; st <= nums.length - targetLen; st++) {
          let ok = true;
          for (let j = 0; j < targetLen; j++) if (nums[st + j] === null) { ok = false; break; }
          if (ok) {
            if (detStart === -1) { detStart = st; firstVals = nums.slice(st, st + targetLen); }
            if (st === detStart) outPos.push({ responses_19: nums.slice(st, st + targetLen), age_yr: null, sex_code: "N" });
            break;
          }
        }
      }
      if (outPos.length) {
        return {
          rows: outPos,
          mode: "positional",
          preview: [`Col ${detStart + 1} = ${firstVals[0]}`, `Col ${detStart + 2} = ${firstVals[1]}`, "…", `Col ${detStart + targetLen} = ${firstVals[targetLen - 1]}`]
        };
      }
    }
  }
  throw new Error("No se encontraron filas válidas del CBI-19 (13 o 19 columnas en escala 0–4 o 0–100: pb1–pb6, wb1–wb7, cb1–cb6). Descarga la plantilla CSV oficial si necesitas ajustar tu archivo.");
}

function parseVocValRaw(v) {
  const s = String(v ?? "").trim();
  if (/^[0-5](?:\.0+)?$/.test(s)) return parseInt(s[0], 10);
  if (/^[0-5]\s*[-–:.]\s*\S/.test(s)) return parseInt(s[0], 10);
  return null;
}

function normalizeVocRows(rawList) {
  let hasZero = false, hasFive = false;
  for (const r of rawList) {
    for (const v of r.vec) { if (v === 0) hasZero = true; if (v === 5) hasFive = true; }
  }
  const shift = (!hasZero && hasFive) ? 1 : 0;
  return rawList.map(r => {
    const adj = r.vec.map(v => v - shift);
    if (adj.some(v => v < 0 || v > 4)) return null;
    return { responses_30: adj.join(""), age_yr: r.age_yr, sex_code: r.sex_code };
  }).filter(Boolean);
}

function parseVocationalUpload(wb, inst) {
  const pref = ["Base_SPSS_Jamovi", "Base_Vocacional_SPSS", "Base_Grupal_SPSS"];
  const orderedSheets = [...pref.filter(n => wb.SheetNames.includes(n)), ...wb.SheetNames.filter(n => !pref.includes(n))];
  for (const sh of orderedSheets) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
    if (!rows.length) continue;
    for (let rIdx = 0; rIdx < Math.min(6, rows.length); rIdx++) {
      const row = rows[rIdx];
      if (!Array.isArray(row) || row.length < 30) continue;
      const itemMap = new Map();
      let ageCol = -1, sexCol = -1;
      row.forEach((cell, cIdx) => {
        const raw = String(cell ?? "").trim();
        const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (ageCol === -1 && /^(edad|age|anos|age_yr)$/.test(norm)) ageCol = cIdx;
        if (sexCol === -1 && /^(sexo|sex|sex_code|genero|gender)$/.test(norm)) sexCol = cIdx;
        let m = raw.match(/^(?:v|voc|ip|onet|i|item|ítem|p|q)[_\s.-]?0*(\d{1,2})$/i);
        if (!m) m = raw.match(/^0*(\d{1,2})\s*[.):\-–]\s*\S/);
        if (m) {
          const num = Number(m[1]);
          if (num >= 1 && num <= 30 && !itemMap.has(num)) itemMap.set(num, cIdx);
        }
      });
      if (itemMap.size === 30) {
        const rawList = [];
        for (let r = rIdx + 1; r < rows.length; r++) {
          const line = rows[r];
          if (!Array.isArray(line)) continue;
          const vec = [];
          let ok = true;
          for (let k = 1; k <= 30; k++) {
            const v = parseVocValRaw(line[itemMap.get(k)]);
            if (v === null) { ok = false; break; }
            vec.push(v);
          }
          if (!ok) continue;
          rawList.push({ vec, age_yr: ageCol >= 0 ? parseAgeVal(line[ageCol]) : null, sex_code: sexCol >= 0 ? parseSexVal(line[sexCol]) : "N" });
        }
        const normRows = normalizeVocRows(rawList);
        if (normRows.length) return { rows: normRows, mode: "headers_exact", preview: null };
      }
    }
    const rawPos = [];
    let detStart = -1, firstVals = null;
    for (let r = 0; r < rows.length; r++) {
      const line = rows[r];
      if (!Array.isArray(line) || line.length < 30) continue;
      const nums = line.map(parseVocValRaw);
      for (let st = 0; st <= nums.length - 30; st++) {
        let ok = true;
        for (let j = 0; j < 30; j++) if (nums[st + j] === null) { ok = false; break; }
        if (ok) {
          if (detStart === -1) { detStart = st; firstVals = nums.slice(st, st + 30); }
          if (st === detStart) rawPos.push({ vec: nums.slice(st, st + 30), age_yr: null, sex_code: "N" });
          break;
        }
      }
    }
    const normPos = normalizeVocRows(rawPos);
    if (normPos.length) {
      return {
        rows: normPos,
        mode: "positional",
        preview: [`Col ${detStart + 1} = ${firstVals[0]}`, `Col ${detStart + 2} = ${firstVals[1]}`, "…", `Col ${detStart + 30} = ${firstVals[29]}`]
      };
    }
  }
  throw new Error("No se encontraron filas completas con 30 ítems vocacionales (v1–v30 o i1–i30 en escala 0–4 o 1–5). Descarga la plantilla CSV oficial si necesitas ajustar tu archivo.");
}

function scanWorkbookPii(wb) {
  try {
    if (!window.BivecPiiGuard || typeof window.BivecPiiGuard.scanTable !== "function" || !wb || !wb.SheetNames) return null;
    for (const sh of wb.SheetNames) {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
      if (!rows || rows.length < 2) continue;
      const headers = Array.isArray(rows[0]) ? rows[0] : [];
      const scan = window.BivecPiiGuard.scanTable(headers, rows.slice(1, 41), { lang: "es" });
      if (scan && scan.hasPii) return scan;
    }
  } catch (e) {}
  return null;
}

async function parseUploadFile(file, inst) {
  await loadXlsxLib();
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const piiScan = scanWorkbookPii(wb);
  const attachPii = (res) => { if (res && piiScan) res.piiScan = piiScan; return res; };
  if (inst.kind === "clinical") return attachPii(parseClinicalUpload(wb, inst));
  if (inst.kind === "burnout") return attachPii(parseBurnoutUpload(wb, inst));
  if (inst.kind === "vocacional") return attachPii(parseVocationalUpload(wb, inst));
  const sheetNames = wb.SheetNames.includes("Base_SPSS_Jamovi")
    ? ["Base_SPSS_Jamovi", ...wb.SheetNames.filter(s => s !== "Base_SPSS_Jamovi")]
    : wb.SheetNames;

  let partialErr = null;

  for (const sh of sheetNames) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sh], { header: 1, defval: "" });
    if (!rows.length) continue;

    // 1. Intentar deteccion exacta por encabezados
    const hm = detectHeaderMap(rows, inst.items);
    if (hm.status === "exact") {
      const out = [];
      for (let r = hm.headerRow + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!Array.isArray(row)) continue;
        let ok = true;
        const digits = [];
        for (let k = 0; k < inst.items; k++) {
          const val = parseLikertVal(row[hm.colMap[k]]);
          if (val === null) { ok = false; break; }
          digits.push(val);
        }
        if (!ok) continue;
        out.push({
          responses_120: digits.join(""),
          age_yr: hm.ageCol >= 0 ? parseAgeVal(row[hm.ageCol]) : null,
          sex_code: hm.sexCol >= 0 ? parseSexVal(row[hm.sexCol]) : "N"
        });
      }
      if (out.length) {
        return attachPii({ rows: out, mode: hm.reordered ? "headers_reordered" : "headers_exact", preview: null });
      }
    } else if (hm.status === "partial" && !partialErr) {
      const sampleMiss = hm.missing.slice(0, 8).map(n => "i" + n).join(", ");
      partialErr = `Se detectaron solo ${hm.found} de ${inst.items} ítems. Faltan: ${sampleMiss}${hm.missing.length > 8 ? "…" : ""}.`;
    }

    // 2. Fallback sin encabezados: buscar bloque contiguo de 120 columnas 1-5
    const outFallback = [];
    let detectedStart = -1;
    let firstRowVals = null;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!Array.isArray(row) || row.length < inst.items) continue;
      const nums = row.map(parseLikertVal);
      for (let start = 0; start <= nums.length - inst.items; start++) {
        let ok = true;
        for (let j = 0; j < inst.items; j++) { if (nums[start + j] === null) { ok = false; break; } }
        if (ok) {
          if (detectedStart === -1) {
            detectedStart = start;
            firstRowVals = nums.slice(start, start + inst.items);
          }
          if (start === detectedStart) {
            outFallback.push({ responses_120: nums.slice(start, start + inst.items).join(""), age_yr: null, sex_code: "N" });
          }
          break;
        }
      }
    }
    if (outFallback.length) {
      const hdrRow = Array.isArray(rows[0]) ? rows[0] : [];
      const colLabel = idx => {
        const h = String(hdrRow[idx] ?? "").trim();
        return (h && !/^[1-5]$/.test(h)) ? h.slice(0, 20) : `Col ${idx + 1}`;
      };
      return attachPii({
        rows: outFallback,
        mode: "positional",
        preview: [
          `${colLabel(detectedStart)} = ${firstRowVals[0]}`,
          `${colLabel(detectedStart + 1)} = ${firstRowVals[1]}`,
          `${colLabel(detectedStart + 2)} = ${firstRowVals[2]}`,
          "…",
          `${colLabel(detectedStart + inst.items - 1)} = ${firstRowVals[inst.items - 1]}`
        ]
      });
    }
  }

  if (partialErr) throw new Error(partialErr);
  throw new Error(`No se encontraron filas completas con ${inst.items} respuestas numéricas (1–5). Descarga la plantilla CSV oficial si necesitas ajustar tu archivo.`);
}

async function sha256Hex(str) {
  try {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
  } catch (e) { return "sha256-local"; }
}

const dz = document.getElementById("dropZone");
const fileInput = document.getElementById("dFile");
const dzTitle = document.getElementById("dzTitle");
const dzSub = document.getElementById("dzSub");
const previewBox = document.getElementById("previewBox");
const previewCols = document.getElementById("previewCols");
const orderConfirmChk = document.getElementById("dOrderConfirm");

let lastAudit = null;

// ============================================================================
// MOTOR DE AUDITORÍA PSICOMÉTRICA 100 % CLIENT-SIDE (α, ω, VALIDEZ, EXCEL, PDF)
// ============================================================================
function computeAlphaOmega(matrix) {
  // matrix: array of N valid respondent vectors of length k
  const n = matrix.length;
  if (n < 3) return { alpha: null, omega: null, mean: null, sd: null, min: null, max: null };
  const k = matrix[0].length;
  if (k < 2) return { alpha: null, omega: null, mean: null, sd: null, min: null, max: null };

  const totals = new Array(n);
  const means = new Array(k).fill(0);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const row = matrix[i];
    for (let j = 0; j < k; j++) { s += row[j]; means[j] += row[j]; }
    totals[i] = s;
  }
  for (let j = 0; j < k; j++) means[j] /= n;
  const meanTot = totals.reduce((a, b) => a + b, 0) / n;
  let varTot = 0;
  let minV = Infinity, maxV = -Infinity;
  for (let i = 0; i < n; i++) {
    varTot += (totals[i] - meanTot) ** 2;
    if (totals[i] < minV) minV = totals[i];
    if (totals[i] > maxV) maxV = totals[i];
  }
  varTot /= (n - 1);
  const sdTot = Math.sqrt(Math.max(0, varTot));

  // Sample covariance matrix S (k x k)
  const S = Array.from({ length: k }, () => new Float64Array(k));
  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    for (let a = 0; a < k; a++) {
      const da = row[a] - means[a];
      for (let b = a; b < k; b++) {
        S[a][b] += da * (row[b] - means[b]);
      }
    }
  }
  let sumItemVar = 0;
  for (let a = 0; a < k; a++) {
    for (let b = a; b < k; b++) {
      const cov = S[a][b] / (n - 1);
      S[a][b] = cov;
      S[b][a] = cov;
    }
    sumItemVar += S[a][a];
  }

  // Exact Cronbach's alpha
  const alpha = varTot > 1e-9 ? (k / (k - 1)) * (1 - sumItemVar / varTot) : null;

  // Exact 1-factor Principal Axis McDonald's omega_total via iterated communalities
  let omega = null;
  if (varTot > 1e-9) {
    const R = Array.from({ length: k }, (_, a) => {
      const row = new Float64Array(k);
      for (let b = 0; b < k; b++) row[b] = S[a][b];
      return row;
    });
    // Initialize diagonal with max absolute off-diagonal covariance (PAF start)
    for (let a = 0; a < k; a++) {
      let mx = 0;
      for (let b = 0; b < k; b++) if (a !== b) mx = Math.max(mx, Math.abs(S[a][b]));
      R[a][a] = Math.min(S[a][a], Math.max(1e-6, mx));
    }
    let vec = new Float64Array(k).fill(1 / Math.sqrt(k));
    let eig = 0;
    for (let paf = 0; paf < 8; paf++) {
      for (let it = 0; it < 20; it++) {
        const nxt = new Float64Array(k);
        for (let a = 0; a < k; a++) {
          let acc = 0;
          for (let b = 0; b < k; b++) acc += R[a][b] * vec[b];
          nxt[a] = acc;
        }
        let norm = 0;
        for (let a = 0; a < k; a++) norm += nxt[a] * nxt[a];
        norm = Math.sqrt(norm);
        if (norm < 1e-12) break;
        eig = norm;
        for (let a = 0; a < k; a++) vec[a] = nxt[a] / norm;
      }
      if (eig <= 0) break;
      for (let a = 0; a < k; a++) {
        const h2 = Math.min(S[a][a] * 0.999, eig * vec[a] * vec[a]);
        R[a][a] = Math.max(1e-6, h2);
      }
    }
    if (eig > 0) {
      const loadings = Array.from(vec, v => Math.sqrt(eig) * v);
      // Orient positive sum
      const sumL = Math.abs(loadings.reduce((a, b) => a + b, 0));
      let sumErr = 0;
      for (let a = 0; a < k; a++) {
        sumErr += Math.max(1e-5, S[a][a] - loadings[a] * loadings[a]);
      }
      omega = (sumL * sumL) / (sumL * sumL + sumErr);
    }
  }
  return {
    alpha: alpha !== null ? Math.max(-1, Math.min(1, alpha)) : null,
    omega: omega !== null ? Math.max(0, Math.min(1, omega)) : null,
    mean: meanTot,
    sd: sdTot,
    min: minV,
    max: maxV
  };
}

function runLocalPsychometricAudit(rows, inst, fileName) {
  const audited = [];
  let flaggedN = 0;
  let item9Pos = 0;

  if (inst.kind === "clinical") {
    const needPhq = inst.needPhq || 0;
    const needGad = inst.needGad || 0;
    rows.forEach((r, idx) => {
      const s = String(r.responses_17 || "");
      const pVals = [];
      for (let i = 0; i < needPhq; i++) pVals.push(Number(s[i]));
      const gVals = [];
      for (let i = 0; i < needGad; i++) gVals.push(Number(s[9 + i]));
      const allAns = [...pVals, ...gVals];
      let maxNz = 0, cur = 0, prev = null;
      for (const x of allAns) {
        if (x > 0 && x === prev) cur++; else if (x > 0) cur = 1; else cur = 0;
        if (cur > maxNz) maxNz = cur;
        prev = x;
      }
      const isFlagged = allAns.length >= 15 && maxNz >= 14;
      if (isFlagged) flaggedN++;
      if (needPhq === 9 && pVals[8] >= 1) item9Pos++;
      audited.push({
        idx: idx + 1,
        valid: !isFlagged,
        reason: isFlagged ? `Cadena idéntica no-cero (${maxNz})` : "Válido",
        pVals, gVals,
        phqTot: needPhq ? pVals.reduce((a, b) => a + b, 0) : null,
        gadTot: needGad ? gVals.reduce((a, b) => a + b, 0) : null,
        age_yr: r.age_yr, sex_code: r.sex_code
      });
    });

    const validRows = audited.filter(x => x.valid);
    const scales = [];
    if (needPhq) {
      const st = computeAlphaOmega(validRows.map(x => x.pVals));
      scales.push({ name: needPhq === 8 ? "Depresión (PHQ-8)" : "Depresión (PHQ-9)", k: needPhq, ...st });
    }
    if (needGad) {
      const st = computeAlphaOmega(validRows.map(x => x.gVals));
      scales.push({ name: "Ansiedad (GAD-7)", k: needGad, ...st });
    }
    if (needPhq && needGad) {
      const st = computeAlphaOmega(validRows.map(x => [...x.pVals, ...x.gVals]));
      scales.push({ name: "Carga combinada (PHQ-ADS)", k: needPhq + needGad, ...st });
    }
    return { inst, fileName, totalN: rows.length, validN: validRows.length, flaggedN, item9Pos, scales, audited };
  }

  if (inst.kind === "burnout") {
    const scoreMean100 = (arr, minOk) => {
      const vals = arr.filter(v => v !== null && v !== undefined && Number.isFinite(v));
      if (vals.length < minOk) return null;
      return (vals.reduce((a, b) => a + b, 0) / vals.length) * 25;
    };
    let hasCbAny = false;
    rows.forEach((r, idx) => {
      const vec = Array.isArray(r.responses_19) ? r.responses_19 : [];
      const pbRaw = vec.slice(0, 6);
      const wbRaw = vec.slice(6, 13);
      const wbKeyed = wbRaw.map((v, i) => (v === null || v === undefined) ? null : (i === 6 ? (4 - v) : v));
      const cbRaw = vec.length >= 19 ? vec.slice(13, 19) : [];
      const cbHas = cbRaw.filter(v => v !== null && v !== undefined).length >= 3;
      if (cbHas) hasCbAny = true;
      const nonNull = vec.filter(v => v !== null && v !== undefined);
      let maxRun = 1, cur = 1;
      for (let i = 1; i < nonNull.length; i++) {
        if (nonNull[i] === nonNull[i - 1]) { cur++; if (cur > maxRun) maxRun = cur; } else cur = 1;
      }
      const isFlagged = maxRun >= 12;
      if (isFlagged) flaggedN++;
      audited.push({
        idx: idx + 1,
        valid: !isFlagged,
        reason: isFlagged ? `Cadena idéntica (LongString=${maxRun})` : "Válido",
        maxRun,
        raw: vec,
        pbKeyed: pbRaw.map(v => v !== null ? v * 25 : null),
        wbKeyed: wbKeyed.map(v => v !== null ? v * 25 : null),
        cbKeyed: cbRaw.map(v => v !== null ? v * 25 : null),
        pbScore: scoreMean100(pbRaw, 3),
        wbScore: scoreMean100(wbKeyed, 4),
        cbScore: cbHas ? scoreMean100(cbRaw, 3) : null,
        age_yr: r.age_yr, sex_code: r.sex_code
      });
    });
    const validRows = audited.filter(x => x.valid);
    const completeMat = (list, len) => list.filter(v => v.length === len && v.every(x => x !== null && Number.isFinite(x)));
    const meanStatsFromArr = (mat, scores) => {
      const st = computeAlphaOmega(mat);
      const sc = scores.filter(v => v !== null && Number.isFinite(v));
      if (sc.length >= 2) {
        const m = sc.reduce((a, b) => a + b, 0) / sc.length;
        const sd = Math.sqrt(sc.reduce((a, b) => a + (b - m) ** 2, 0) / (sc.length - 1));
        st.mean = m; st.sd = sd;
      }
      return st;
    };
    const scales = [
      { name: "Burnout Personal (PB · 0–100)", k: 6, ...meanStatsFromArr(completeMat(validRows.map(x => x.pbKeyed), 6), validRows.map(x => x.pbScore)) },
      { name: "Burnout Laboral (WB · 0–100 · wb7 inv.)", k: 7, ...meanStatsFromArr(completeMat(validRows.map(x => x.wbKeyed), 7), validRows.map(x => x.wbScore)) }
    ];
    if (hasCbAny) {
      scales.push({ name: "Burnout Clientes (CB · 0–100)", k: 6, ...meanStatsFromArr(completeMat(validRows.map(x => x.cbKeyed), 6), validRows.map(x => x.cbScore)) });
    }
    return { inst, fileName, totalN: rows.length, validN: validRows.length, flaggedN, item9Pos: 0, scales, audited };
  }

  if (inst.kind === "vocacional") {
    const RIASEC_NAMES = [
      { code: "R", name: "Realista (R · 0–20)" },
      { code: "I", name: "Investigativo (I · 0–20)" },
      { code: "A", name: "Artístico (A · 0–20)" },
      { code: "S", name: "Social (S · 0–20)" },
      { code: "E", name: "Empresarial (E · 0–20)" },
      { code: "C", name: "Convencional (C · 0–20)" }
    ];
    rows.forEach((r, idx) => {
      const raw = Array.from(String(r.responses_30 || ""), ch => ch.charCodeAt(0) - 48);
      let maxRun = 1, cur = 1;
      for (let i = 1; i < raw.length; i++) {
        if (raw[i] === raw[i - 1]) { cur++; if (cur > maxRun) maxRun = cur; } else cur = 1;
      }
      const isFlagged = maxRun >= 18;
      if (isFlagged) flaggedN++;
      const subVecs = [0, 1, 2, 3, 4, 5].map(d => [raw[d], raw[d + 6], raw[d + 12], raw[d + 18], raw[d + 24]]);
      const subTots = subVecs.map(v => v.reduce((a, b) => a + b, 0));
      audited.push({
        idx: idx + 1,
        valid: !isFlagged,
        reason: isFlagged ? `Patrón invariante (LongString=${maxRun})` : "Válido",
        maxRun, raw, subVecs, subTots,
        age_yr: r.age_yr, sex_code: r.sex_code
      });
    });
    const validRows = audited.filter(x => x.valid);
    const scales = RIASEC_NAMES.map((d, dIdx) => ({
      name: d.name, k: 5, ...computeAlphaOmega(validRows.map(x => x.subVecs[dIdx]))
    }));
    return { inst, fileName, totalN: rows.length, validN: validRows.length, flaggedN, item9Pos: 0, scales, audited };
  }

  // Big Five BF-ES (120 items, 5 domains x 24 items)
  const neg = inst.negItems;
  rows.forEach((r, idx) => {
    const raw = Array.from(r.responses_120, ch => ch.charCodeAt(0) - 48);
    let maxRun = 1, cur = 1;
    for (let i = 1; i < 120; i++) {
      if (raw[i] === raw[i - 1]) { cur++; if (cur > maxRun) maxRun = cur; } else cur = 1;
    }
    const mean = raw.reduce((a, b) => a + b, 0) / 120;
    const irv = Math.sqrt(raw.reduce((a, b) => a + (b - mean) ** 2, 0) / 119);
    const proc = raw.map((v, i) => neg.has(i + 1) ? 6 - v : v);
    const evens = [], odds = [];
    for (let f = 0; f < 30; f++) {
      evens.push(proc[f] + proc[f + 60]);
      odds.push(proc[f + 30] + proc[f + 90]);
    }
    const rr = pearson(evens, odds);
    const rPers = (2 * rr) / (1 + Math.abs(rr));
    const reasons = [];
    if (maxRun >= 12) reasons.push(`LongString=${maxRun}`);
    if (irv < 0.45 || irv > 1.95) reasons.push(`IRV=${irv.toFixed(2)}`);
    if (rPers < 0.30) reasons.push(`r_pers=${rPers.toFixed(2)}`);
    const isFlagged = reasons.length > 0;
    if (isFlagged) flaggedN++;
    const domVecs = [0, 1, 2, 3, 4].map(d => {
      const arr = [];
      for (let i = d; i < 120; i += 5) arr.push(proc[i]);
      return arr;
    });
    const domTots = domVecs.map(v => v.reduce((a, b) => a + b, 0));
    audited.push({
      idx: idx + 1, valid: !isFlagged, reason: isFlagged ? reasons.join("; ") : "Válido",
      maxRun, irv, rPers, domVecs, domTots, raw,
      age_yr: r.age_yr, sex_code: r.sex_code
    });
  });

  const validRows = audited.filter(x => x.valid);
  const domNames = ["Neuroticismo (N)", "Extraversión (E)", "Apertura (O)", "Amabilidad (A)", "Responsabilidad (C)"];
  const scales = domNames.map((nm, dIdx) => {
    const st = computeAlphaOmega(validRows.map(x => x.domVecs[dIdx]));
    return { name: nm, k: 24, ...st };
  });
  return { inst, fileName, totalN: rows.length, validN: validRows.length, flaggedN, item9Pos: 0, scales, audited };
}

function renderAuditPanel(audit) {
  lastAudit = audit;
  const panel = document.getElementById("auditPanel");
  if (!panel) return;
  const fmt2 = v => (v === null || v === undefined || Number.isNaN(v)) ? "--" : v.toFixed(2).replace(".", ",");
  const validPct = audit.totalN ? ((audit.validN / audit.totalN) * 100).toFixed(1).replace(".", ",") : "0,0";
  const alphas = audit.scales.map(s => s.alpha).filter(v => v !== null);
  const omegas = audit.scales.map(s => s.omega).filter(v => v !== null);
  const meanA = alphas.length ? alphas.reduce((a, b) => a + b, 0) / alphas.length : null;
  const meanO = omegas.length ? omegas.reduce((a, b) => a + b, 0) / omegas.length : null;

  document.getElementById("auditKpis").innerHTML = `
    <div class="audit-kpi"><strong>${audit.totalN}</strong><span>Filas analizadas (N)</span></div>
    <div class="audit-kpi"><strong style="color:#0F766E;">${audit.validN} (${validPct} %)</strong><span>Muestra limpia válida</span></div>
    <div class="audit-kpi"><strong style="color:${audit.flaggedN ? "#B45309" : "#0F766E"};">${audit.flaggedN}</strong><span>Descuidadas detectadas</span></div>
    <div class="audit-kpi"><strong>α ${fmt2(meanA)} · ω ${fmt2(meanO)}</strong><span>Fiabilidad media</span></div>
  `;
  document.getElementById("auditTbody").innerHTML = audit.scales.map(s => `
    <tr>
      <td><strong>${esc(s.name)}</strong></td>
      <td>${s.k}</td>
      <td>${fmt2(s.mean)}</td>
      <td>${fmt2(s.sd)}</td>
      <td><strong>${fmt2(s.alpha)}</strong></td>
      <td><strong>${fmt2(s.omega)}</strong></td>
    </tr>
  `).join("");

  const scaleSummary = audit.scales.map(s => `${s.name} (M = ${fmt2(s.mean)}, DE = ${fmt2(s.sd)}, α = ${fmt2(s.alpha)}, ω = ${fmt2(s.omega)})`).join("; ");
  const flagTxt = audit.flaggedN > 0
    ? `Tras el control automático de calidad de respuesta (CONSORT), se excluyeron n = ${audit.flaggedN} protocolos con patrones descuidados, reteniendo una muestra analítica válida de n = ${audit.validN} (${validPct} %).`
    : `El 100 % de los protocolos (n = ${audit.validN}) superó satisfactoriamente los criterios automáticos de calidad de respuesta.`;
  const apaTxt = `Se auditaron N = ${audit.totalN} protocolos del instrumento ${audit.inst.name} mediante el Auditor Psicométrico Abierto de BIVEC Open Lab (somosbivec.com/colaborar/). ${flagTxt} En la muestra depurada se obtuvieron los siguientes estadísticos descriptivos y coeficientes de consistencia interna: ${scaleSummary}.`;
  document.getElementById("auditApaText").textContent = apaTxt;
  panel.classList.add("show");
  const rb = document.getElementById("recipBox");
  const subEl = document.getElementById("auditSub");
  if (isDemoAudit) {
    if (rb) rb.style.display = "none";
    if (subEl) subEl.textContent = "Modo demostración (muestra sintética de prueba) · Sube tu archivo real para habilitar el aporte anónimo a baremos";
  } else {
    if (rb) rb.style.display = "block";
    if (subEl) subEl.textContent = "Calculado 100 % en tu dispositivo · Ningún dato salió de tu navegador";
  }
}

function copyAuditApa(btn) {
  const txt = document.getElementById("auditApaText")?.textContent || "";
  if (!txt) return;
  if (window.BivecCopy) { window.BivecCopy(txt, btn, "✓ Párrafo copiado"); return; }
  const done = () => { const o = btn.textContent; btn.textContent = "✓ Párrafo copiado"; setTimeout(() => btn.textContent = o, 1800); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(done).catch(done); else done();
}

function downloadCleanedAuditExcel() {
  if (!lastAudit || typeof XLSX === "undefined") return;
  const a = lastAudit;
  const wb = XLSX.utils.book_new();
  if (a.inst.kind === "clinical") {
    const rows = a.audited.map(r => {
      const obj = {
        Caso: r.idx, Incluir_Analisis: r.valid ? 1 : 0, Estado_Calidad: r.reason,
        Edad: r.age_yr ?? "", Sexo: r.sex_code || "N",
        PHQ_Total: r.phqTot ?? "", GAD7_Total: r.gadTot ?? ""
      };
      r.pVals.forEach((v, i) => obj["PHQ" + (i + 1)] = v);
      r.gVals.forEach((v, i) => obj["GAD" + (i + 1)] = v);
      return obj;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Base_Limpia_SPSS");
  } else if (a.inst.kind === "burnout") {
    const COLS = ["pb1","pb2","pb3","pb4","pb5","pb6","wb1","wb2","wb3","wb4","wb5","wb6","wb7","cb1","cb2","cb3","cb4","cb5","cb6"];
    const rows = a.audited.map(r => {
      const obj = {
        Caso: r.idx, Incluir_Analisis: r.valid ? 1 : 0, Estado_Calidad: r.reason,
        LongString: r.maxRun, Edad: r.age_yr ?? "", Sexo: r.sex_code || "N",
        CBI_PB_0_100: r.pbScore != null ? Number(r.pbScore.toFixed(2)) : "",
        CBI_WB_0_100: r.wbScore != null ? Number(r.wbScore.toFixed(2)) : "",
        CBI_CB_0_100: r.cbScore != null ? Number(r.cbScore.toFixed(2)) : ""
      };
      r.raw.forEach((v, i) => { if (COLS[i]) obj[COLS[i]] = v ?? ""; });
      return obj;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Base_Limpia_SPSS");
  } else if (a.inst.kind === "vocacional") {
    const rows = a.audited.map(r => {
      const obj = {
        Caso: r.idx, Incluir_Analisis: r.valid ? 1 : 0, Estado_Calidad: r.reason,
        LongString: r.maxRun, Edad: r.age_yr ?? "", Sexo: r.sex_code || "N",
        RIASEC_R: r.subTots[0], RIASEC_I: r.subTots[1], RIASEC_A: r.subTots[2],
        RIASEC_S: r.subTots[3], RIASEC_E: r.subTots[4], RIASEC_C: r.subTots[5]
      };
      r.raw.forEach((v, i) => obj["v" + (i + 1)] = v);
      return obj;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Base_Limpia_SPSS");
  } else {
    const rows = a.audited.map(r => {
      const obj = {
        Caso: r.idx, Incluir_Analisis: r.valid ? 1 : 0, Estado_Calidad: r.reason,
        LongString: r.maxRun, IRV: Number(r.irv.toFixed(2)), r_pers: Number(r.rPers.toFixed(2)),
        Edad: r.age_yr ?? "", Sexo: r.sex_code || "N",
        PD_N: r.domTots[0], PD_E: r.domTots[1], PD_O: r.domTots[2], PD_A: r.domTots[3], PD_C: r.domTots[4]
      };
      r.raw.forEach((v, i) => obj["i" + (i + 1)] = v);
      return obj;
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "Base_Limpia_SPSS");
  }
  const relRows = a.scales.map(s => ({
    Escala: s.name, Items: s.k, N_Validos: a.validN,
    Media: s.mean !== null ? Number(s.mean.toFixed(2)) : "",
    DE: s.sd !== null ? Number(s.sd.toFixed(2)) : "",
    Alpha_Cronbach: s.alpha !== null ? Number(s.alpha.toFixed(3)) : "",
    Omega_McDonald: s.omega !== null ? Number(s.omega.toFixed(3)) : ""
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(relRows), "Fiabilidad_APA");
  XLSX.writeFile(wb, `BIVEC_Auditado_Limpio_${a.inst.code}.xlsx`);
}

function downloadAuditPdfCert(btn) {
  if (!lastAudit) return;
  const orig = btn.textContent;
  btn.disabled = true; btn.textContent = "Generando PDF...";
  const run = () => {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const a = lastAudit;
      const pdfSafe = s => String(s ?? "")
        .replace(/α/g, "Alfa")
        .replace(/ω/g, "Omega")
        .replace(/≥/g, ">=")
        .replace(/≤/g, "<=")
        .replace(/•/g, "-")
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/·/g, "|");
      const fmt2 = v => (v === null || v === undefined || Number.isNaN(v)) ? "-" : v.toFixed(2).replace(".", ",");
      doc.setFillColor(20, 43, 71);
      doc.rect(0, 0, 210, 32, "F");
      doc.setTextColor(148, 163, 184); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
      doc.text(pdfSafe("BIVEC OPEN LAB | CERTIFICADO DE AUDITORÍA PSICOMÉTRICA (100 % LOCAL | 0 PII)"), 14, 12);
      doc.setTextColor(255, 255, 255); doc.setFontSize(16);
      doc.text("Informe de Fiabilidad y Calidad de Datos", 14, 21);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(203, 213, 225);
      doc.text(pdfSafe(`Instrumento: ${a.inst.name}  |  Archivo: ${a.fileName.slice(0, 42)}  |  Fecha: ${new Date().toISOString().slice(0, 10)}`), 14, 27.5);

      let y = 42;
      doc.setTextColor(15, 23, 42); doc.setFont("helvetica", "bold"); doc.setFontSize(10.5);
      doc.text("1. Resumen de Depuración (CONSORT / ITC)", 14, y);
      y += 6;
      doc.setFont("helvetica", "normal"); doc.setFontSize(9.2);
      doc.text(pdfSafe(`- Total de protocolos auditados: N = ${a.totalN}   |   Muestra válida retenida: n = ${a.validN} (${a.totalN ? ((a.validN/a.totalN)*100).toFixed(1) : "0"} %)   |   Descuidadas excluidas: ${a.flaggedN}`), 14, y, { maxWidth: 182 });
      y += 10;

      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5);
      doc.text("2. Tabla de Fiabilidad y Descriptivos (Muestra Válida)", 14, y);
      y += 6;
      doc.setFillColor(241, 245, 249); doc.rect(14, y, 182, 7.5, "F");
      doc.setFontSize(8.5); doc.setTextColor(20, 43, 71);
      doc.text("Escala / Dominio", 16, y + 5.2);
      doc.text("Ítems", 96, y + 5.2);
      doc.text("Media", 114, y + 5.2);
      doc.text("DE", 134, y + 5.2);
      doc.text("Alfa Cronbach", 150, y + 5.2);
      doc.text("Omega McD.", 174, y + 5.2);
      y += 9.5;
      doc.setFont("helvetica", "normal"); doc.setTextColor(15, 23, 42);
      a.scales.forEach(s => {
        doc.text(pdfSafe(s.name), 16, y + 3.5);
        doc.text(String(s.k), 96, y + 3.5);
        doc.text(fmt2(s.mean), 114, y + 3.5);
        doc.text(fmt2(s.sd), 134, y + 3.5);
        doc.setFont("helvetica", "bold");
        doc.text(fmt2(s.alpha), 150, y + 3.5);
        doc.text(fmt2(s.omega), 174, y + 3.5);
        doc.setFont("helvetica", "normal");
        doc.setDrawColor(226, 232, 240); doc.line(14, y + 5.8, 196, y + 5.8);
        y += 8;
      });
      y += 8;

      doc.setFont("helvetica", "bold"); doc.setFontSize(10.5); doc.setTextColor(20, 43, 71);
      doc.text("3. Párrafo Metodológico Sugerido (APA 7)", 14, y);
      y += 6;
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(51, 65, 85);
      const apaTxt = pdfSafe(document.getElementById("auditApaText")?.textContent || "");
      const lines = doc.splitTextToSize(apaTxt, 182);
      doc.text(lines, 14, y);
      y += lines.length * 4.8 + 10;

      doc.setDrawColor(203, 213, 225); doc.line(14, 282, 196, 282);
      doc.setFontSize(7.5); doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(`Procesado localmente en navegador | Huella SHA-256: ${(parsedHash || "").slice(0, 24)} | somosbivec.com/colaborar/`), 14, 287);
      doc.save(`Certificado_Auditoria_Psicometrica_${a.inst.code}.pdf`);
    } catch (e) {
      alert("No se pudo generar el PDF de auditoría.");
    } finally {
      btn.disabled = false; btn.textContent = orig;
    }
  };
  if (window.jspdf && window.jspdf.jsPDF) { run(); return; }
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.integrity = "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"; s.crossOrigin = "anonymous";
  s.onload = run;
  s.onerror = () => { btn.disabled = false; btn.textContent = orig; alert("No se pudo cargar el generador PDF."); };
  document.head.appendChild(s);
}

async function downloadAuditWordAnnex(btn) {
  if (!lastAudit) return;
  const orig = btn ? btn.textContent : "";
  if (btn) { btn.disabled = true; btn.textContent = "Generando Word..."; }
  try {
    if (!window.BivecDocxApa7 || !window.BivecDocxApa7.downloadTableDocx) {
      await new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "/shared/bivec-docx-apa7.js?v=20261230v440";
        s.onload = res;
        s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    const a = lastAudit;
    const fmt2 = v => (v === null || v === undefined || Number.isNaN(v)) ? "-" : v.toFixed(2).replace(".", ",");
    const retPct = a.totalN ? ((a.validN / a.totalN) * 100).toFixed(1).replace(".", ",") : "0,0";
    const rows = (a.scales || []).map(s => [
      String(s.name || ""),
      String(s.k || 0),
      fmt2(s.mean),
      fmt2(s.sd),
      fmt2(s.alpha),
      fmt2(s.omega)
    ]);
    const apaTxt = document.getElementById("auditApaText")?.textContent || "";
    window.BivecDocxApa7.downloadTableDocx({
      filename: `Anexo_CIER_Auditoria_${a.inst.code}.docx`,
      tableNumber: "Tabla A1",
      tableTitle: `Auditoría de Calidad de Datos (C/IER) y Fiabilidad de ${a.inst.name} (N inicial = ${a.totalN}; n válido = ${a.validN}; retención = ${retPct} %)`,
      headers: ["Escala / Dominio", "Ítems", "M", "DE", "α Cronbach", "ω McDonald"],
      rows,
      note: `Depuración determinista local (0 % IA generativa, 0 PII) mediante criterios LongString / IRV / consistencia interna (Ward y Meade, 2023). Casos excluidos por respuesta descuidada: ${a.flaggedN}. Huella SHA-256 del archivo: ${(parsedHash || "local").slice(0, 24)}.`,
      narrativeParagraph: apaTxt,
      toolSlug: "auditoria-cier-colaborar",
      lang: "es"
    });
  } catch (e) {
    console.error(e);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = orig; }
  }
}

function runColabDemoSample() {
  const instVal = document.getElementById("dInst").value || "bf-es-1.3";
  const inst = INSTRUMENTS[instVal] || INSTRUMENTS["bf-es-1.3"];
  const isClin = inst.kind === "clinical";
  const n = 36;
  let csvLines = [];
  if (isClin) {
    const needP = inst.needPhq || 0, needG = inst.needGad || 0;
    const hdr = ["ID"];
    for (let i = 1; i <= needP; i++) hdr.push("PHQ" + i);
    for (let j = 1; j <= needG; j++) hdr.push("GAD" + j);
    csvLines.push(hdr.join(","));
    for (let r = 0; r < n; r++) {
      const base = (r % 4) * 0.85;
      const row = ["DEMO-" + String(r + 1).padStart(2, "0")];
      for (let i = 0; i < needP; i++) {
        const v = Math.max(0, Math.min(3, Math.round(base + (((r * 7 + i * 3) % 5) - 2) * 0.35)));
        row.push(String(v));
      }
      for (let j = 0; j < needG; j++) {
        const v = Math.max(0, Math.min(3, Math.round(base * 0.95 + (((r * 5 + j * 4) % 5) - 2) * 0.35)));
        row.push(String(v));
      }
      csvLines.push(row.join(","));
    }
  } else if (inst.kind === "burnout") {
    const COLS = ["pb1","pb2","pb3","pb4","pb5","pb6","wb1","wb2","wb3","wb4","wb5","wb6","wb7","cb1","cb2","cb3","cb4","cb5","cb6"];
    csvLines.push(["ID", ...COLS].join(","));
    for (let r = 0; r < n; r++) {
      const base = (r % 5) * 0.85;
      const row = ["DEMO-" + String(r + 1).padStart(2, "0")];
      for (let k = 0; k < 19; k++) {
        const keyed = Math.max(0, Math.min(4, Math.round(base + (((r * 7 + k * 5) % 5) - 2) * 0.35)));
        const raw = (k === 12) ? (4 - keyed) : keyed; // wb7 inverted in raw responses
        row.push(String(raw));
      }
      csvLines.push(row.join(","));
    }
  } else if (inst.kind === "vocacional") {
    const hdr = ["ID"];
    for (let i = 1; i <= 30; i++) hdr.push("v" + i);
    csvLines.push(hdr.join(","));
    for (let r = 0; r < n; r++) {
      const prof = [
        (r * 3) % 5, (r * 7 + 1) % 5, (r * 5 + 2) % 5,
        (r * 9 + 3) % 5, (r * 11 + 1) % 5, (r * 13 + 2) % 5
      ];
      const row = ["DEMO-" + String(r + 1).padStart(2, "0")];
      for (let i = 0; i < 30; i++) {
        const d = i % 6;
        const v = Math.max(0, Math.min(4, Math.round(prof[d] * 0.8 + (((r + i) % 3) - 1) * 0.5)));
        row.push(String(v));
      }
      csvLines.push(row.join(","));
    }
  } else {
    const hdr = ["ID"];
    for (let i = 1; i <= 120; i++) hdr.push("i" + i);
    csvLines.push(hdr.join(","));
    const negSet = inst.negItems || new Set();
    for (let r = 0; r < n; r++) {
      const traits = [
        1.4 + ((r * 3) % 10) * 0.34,
        1.5 + ((r * 7) % 10) * 0.33,
        1.6 + ((r * 5) % 10) * 0.31,
        1.4 + ((r * 9) % 10) * 0.34,
        1.5 + ((r * 11) % 10) * 0.33
      ];
      const row = ["DEMO-" + String(r + 1).padStart(2, "0")];
      for (let i = 1; i <= 120; i++) {
        const dom = (i - 1) % 5;
        const noise = (((r * 13 + i * 17) % 5) - 2) * 0.25;
        let keyed = Math.max(1, Math.min(5, Math.round(traits[dom] + noise)));
        let rawVal = negSet.has(i) ? (6 - keyed) : keyed;
        row.push(String(rawVal));
      }
      csvLines.push(row.join(","));
    }
  }
  const f = new File([csvLines.join("\n")], "muestra_ejemplo_" + inst.code + "_n36.csv", { type: "text/csv" });
  isDemoAudit = true;
  handleFile(f, true);
}

async function handleFile(file, demoMode) {
  isDemoAudit = Boolean(demoMode);
  parsedRows = [];
  parsedHash = "";
  lastAudit = null;
  needsOrderConfirm = false;
  orderConfirmChk.checked = false;
  previewBox.classList.remove("show");
  const piiEl = document.getElementById("piiGuardBanner");
  if (piiEl) piiEl.innerHTML = "";
  const apEl = document.getElementById("auditPanel");
  if (apEl) apEl.classList.remove("show");
  const rbEl = document.getElementById("recipBox");
  if (rbEl) rbEl.style.display = "none";
  dz.classList.remove("ready", "warn", "bad");
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    dz.classList.add("bad");
    dzTitle.textContent = file.name;
    dzSub.innerHTML = '<span class="dz-err">El archivo supera los 5 MB permitidos.</span>';
    return;
  }

  const inst = INSTRUMENTS[document.getElementById("dInst").value] || INSTRUMENTS["bf-es-1.3"];
  dzTitle.textContent = "Auditando " + file.name + "...";
  dzSub.textContent = "Calculando α de Cronbach, ω de McDonald, encabezados y calidad psicométrica en tu dispositivo...";

  try {
    const parsed = await parseUploadFile(file, inst);
    if (piiEl && !demoMode && parsed && parsed.piiScan && parsed.piiScan.hasPii && window.BivecPiiGuard) {
      piiEl.innerHTML = window.BivecPiiGuard.renderBannerHtml(parsed.piiScan, "es", { autoExcluded: true });
    }
    if (inst.kind === "bfes") {
      const fp = verifyBfesFingerprint(parsed.rows, inst.negItems);
      if (!fp.ok) {
        dz.classList.add("bad");
        dzTitle.textContent = file.name;
        dzSub.innerHTML = `<span class="dz-err">✕ ${esc(fp.reason)}</span>`;
        return;
      }
    }

    parsedRows = parsed.rows;
    try {
      const fBuf = await file.arrayBuffer();
      const fDig = await crypto.subtle.digest("SHA-256", fBuf);
      parsedHash = Array.from(new Uint8Array(fDig)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      parsedHash = await sha256Hex(parsed.rows.map(r => r.responses_120 || r.responses_17 || r.responses_30 || (Array.isArray(r.responses_19) ? r.responses_19.join(",") : "")).join("\n"));
    }

    // Run instant 100% client-side psychometric audit & deliver free thesis value FIRST!
    const audit = runLocalPsychometricAudit(parsed.rows, inst, file.name);
    renderAuditPanel(audit);

    if (parsed.mode === "positional") {
      needsOrderConfirm = true;
      dz.classList.add("warn");
      dzTitle.textContent = file.name;
      dzSub.innerHTML = `<span class="dz-warn">✓ ${parsed.rows.length} respuestas auditadas · Confirma abajo el orden de columnas si deseas aportar</span>`;
      previewCols.innerHTML = parsed.preview.map(x => `<span class="preview-chip">${esc(x)}</span>`).join("");
      previewBox.classList.add("show");
    } else {
      dz.classList.add("ready");
      dzTitle.textContent = file.name;
      const modeMsg = parsed.mode === "headers_reordered"
        ? `columnas ${inst.colHint} reordenadas automáticamente`
        : `formato oficial ${inst.colHint} verificado`;
      dzSub.innerHTML = `<span class="dz-ok">✓ ${parsed.rows.length} respuestas auditadas · ${modeMsg} · 0 datos enviados</span>`;
    }
  } catch (e) {
    dz.classList.add("bad");
    dzTitle.textContent = file.name;
    dzSub.innerHTML = `<span class="dz-err">✕ ${esc(e.message || "No se pudo leer el archivo.")}</span>`;
  }
}

fileInput.addEventListener("change", () => handleFile(fileInput.files[0]));
["dragover","dragenter"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("drag"); }));
["dragleave","drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("drag"); }));
dz.addEventListener("drop", e => { const f = e.dataTransfer?.files?.[0]; if (f) handleFile(f); });

function downloadTemplateCSV() {
  const inst = INSTRUMENTS[document.getElementById("dInst").value] || INSTRUMENTS["bf-es-1.3"];
  const demoMeta = [
    ["21", "F"], ["25", "M"], ["19", "F"], ["32", "M"],
    ["28", "F"], ["23", "M"], ["36", "F"], ["20", "M"]
  ];
  let headers, rows;
  if (inst.kind === "clinical") {
    const phqCols = inst.needPhq ? Array.from({ length: inst.needPhq }, (_, k) => "PHQ" + (k + 1)) : [];
    const gadCols = inst.needGad ? Array.from({ length: 7 }, (_, k) => "GAD" + (k + 1)) : [];
    headers = ["edad", "sexo", ...phqCols, ...gadCols];
    const baseSev = [0, 1, 2, 1, 3, 0, 2, 1];
    rows = demoMeta.map(([age, sex], r) => {
      const vals = Array.from({ length: phqCols.length + gadCols.length }, (_, k) => {
        const jitter = ((r * 3 + k) % 3) - 1;
        const v = Math.max(0, Math.min(3, baseSev[r] + (k % 2 === 0 ? 0 : jitter)));
        return String(v);
      });
      return [age, sex, ...vals].join(",");
    });
  } else if (inst.kind === "burnout") {
    const COLS = ["pb1","pb2","pb3","pb4","pb5","pb6","wb1","wb2","wb3","wb4","wb5","wb6","wb7","cb1","cb2","cb3","cb4","cb5","cb6"];
    headers = ["edad", "sexo", ...COLS];
    const baseLv = [1, 2, 3, 2, 0, 3, 1, 2];
    rows = demoMeta.map(([age, sex], r) => {
      const vals = COLS.map((_, k) => {
        const keyed = Math.max(0, Math.min(4, baseLv[r] + (((r + k) % 3) - 1)));
        return String(k === 12 ? (4 - keyed) : keyed);
      });
      return [age, sex, ...vals].join(",");
    });
  } else if (inst.kind === "vocacional") {
    headers = ["edad", "sexo", ...Array.from({ length: 30 }, (_, k) => "v" + (k + 1))];
    const profiles = [
      [3, 4, 2, 1, 2, 3], [1, 2, 4, 4, 2, 1], [4, 3, 1, 1, 2, 3], [1, 3, 3, 4, 3, 2],
      [2, 2, 1, 3, 4, 4], [3, 4, 3, 2, 1, 2], [2, 1, 4, 3, 3, 1], [1, 3, 2, 2, 3, 4]
    ];
    rows = demoMeta.map(([age, sex], r) => {
      const vals = Array.from({ length: 30 }, (_, i) => {
        const d = i % 6;
        const v = Math.max(0, Math.min(4, profiles[r][d] + (((r + i) % 3 === 0) ? 0 : ((r + i) % 2 ? 1 : -1)) * (i >= 18 ? 1 : 0)));
        return String(v);
      });
      return [age, sex, ...vals].join(",");
    });
  } else {
    headers = ["edad", "sexo", ...Array.from({ length: inst.items }, (_, k) => "i" + (k + 1))];
    // 8 perfiles variados por dominio [N, E, O, A, C] respetando la polaridad oficial de BF-ES
    const domProfiles = [
      [2, 4, 4, 5, 4], [4, 2, 3, 2, 2], [3, 5, 5, 4, 3], [1, 3, 2, 4, 5],
      [5, 2, 4, 3, 2], [2, 4, 2, 5, 4], [4, 3, 5, 2, 3], [3, 1, 3, 4, 5]
    ];
    rows = demoMeta.map(([age, sex], r) => {
      const vals = Array.from({ length: inst.items }, (_, i) => {
        const d = i % 5;
        const jitter = ((r + Math.floor(i / 5)) % 3 === 0) ? 0 : (((r + i) % 2 === 0) ? 1 : -1);
        const proc = Math.max(1, Math.min(5, domProfiles[r][d] + (i % 4 === 0 ? jitter : 0)));
        const raw = inst.negItems && inst.negItems.has(i + 1) ? (6 - proc) : proc;
        return String(raw);
      });
      return [age, sex, ...vals].join(",");
    });
  }
  const csv = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n") + "\n";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Plantilla_${inst.code.toUpperCase()}_Ejemplo_8Filas.csv`;
  a.click();
}

function buildReminderDates(months) {
  const dt = new Date();
  dt.setMonth(dt.getMonth() + months);
  const dtEnd = new Date(dt.getTime() + 86400000);
  const pad = n => String(n).padStart(2, "0");
  const fmt = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth()+1)}${pad(d.getUTCDate())}`;
  return { start: fmt(dt), end: fmt(dtEnd) };
}

function updateCalendarLinks() {
  if (!lastReceipt) return;
  const { start, end } = buildReminderDates(reminderMonths);
  const title = `Registrar tesis en BIVEC Open Lab (${lastReceipt.code})`;
  const details =
    `Registra el enlace de tu tesis defendida o estudio publicado para aparecer en los créditos públicos de BIVEC Open Lab.\n` +
    `Instrumento: ${lastReceipt.instName}\nCódigo verificable: ${lastReceipt.code}\nEnlace directo: ${lastReceipt.returnUrl}`;
  const gUrl =
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${start}/${end}` +
    `&details=${encodeURIComponent(details)}` +
    `&location=${encodeURIComponent(lastReceipt.returnUrl)}`;
  document.getElementById("gcalLink").href = gUrl;
}

function setReminderMonths(m, btn) {
  reminderMonths = m;
  btn.parentElement.querySelectorAll(".opt-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  updateCalendarLinks();
}

document.getElementById("dataForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const errBox = document.getElementById("dErr");
  const rcCard = document.getElementById("receiptCard");
  errBox.className = "msg-box"; errBox.textContent = "";
  rcCard.classList.remove("show");

  if (isDemoAudit) {
    errBox.className = "msg-box err";
    errBox.textContent = "Esta es una muestra sintética de demostración y no puede enviarse a los baremos reales. Sube tu propio archivo .xlsx o .csv.";
    return;
  }
  if (!parsedRows.length) {
    errBox.className = "msg-box err";
    errBox.textContent = "Primero sube un archivo .xlsx o .csv válido que supere la verificación automática.";
    return;
  }
  if (needsOrderConfirm && !orderConfirmChk.checked) {
    errBox.className = "msg-box err";
    errBox.textContent = "Confirma la casilla de orden de columnas antes de enviar.";
    return;
  }

  const inst = INSTRUMENTS[document.getElementById("dInst").value] || INSTRUMENTS["bf-es-1.3"];
  const btn = document.getElementById("dSubmit");
  btn.disabled = true; btn.textContent = "Enviando y verificando...";
  try {
    const countryRaw = document.getElementById("dCountry").value.trim();
    const country_iso = toIsoCountry(countryRaw);
    const institution = document.getElementById("dOrg").value.trim();
    const study_ref = document.getElementById("dRef").value.trim();
    const website_url = document.getElementById("dHp").value;

    let totalSub = 0, totalGold = 0, totalSilver = 0, totalRej = 0, totalDup = 0;
    let rewardWon = false, dupBatch = false, offlineVerifyUrl = "";
    const receipts = [];
    const sessTok = (() => { try { return localStorage.getItem("bivec:session") || ""; } catch (e) { return ""; } })();
    const reqHeaders = { "Content-Type": "application/json" };
    if (sessTok) reqHeaders["Authorization"] = `Bearer ${sessTok}`;
    for (let i = 0; i < parsedRows.length; i += 200) {
      const chunk = parsedRows.slice(i, i + 200);
      const res = await fetch(`${API}/api/contribute`, {
        method: "POST",
        headers: reqHeaders,
        body: JSON.stringify({
          instrument_version: inst.code,
          instrument_code: inst.code,
          country_iso, institution, study_ref,
          consent_confirmed: true, website_url, rows: chunk
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "No se pudo registrar el aporte en el servidor.");
      if (data.duplicate_batch) dupBatch = true;
      if (data.reward_granted) rewardWon = true;
      totalSub += data.submitted_n || 0;
      totalGold += data.accepted_gold || 0;
      totalSilver += data.accepted_silver || 0;
      totalRej += data.rejected_n || 0;
      totalDup += data.duplicate_n || 0;
      if (data.receipt_code) receipts.push(data.receipt_code);
      if (data.offline_verify_url && !offlineVerifyUrl) offlineVerifyUrl = data.offline_verify_url;
    }

    const code = receipts[0] || ("BIVEC-" + new Date().getFullYear() + "-" + parsedHash.slice(0, 6).toUpperCase());
    const accepted = totalGold + totalSilver;
    const returnUrl = `https://somosbivec.com/colaborar/?ref=${encodeURIComponent(code)}#tesis`;
    const dateUtc = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";

    lastReceipt = {
      code, instName: inst.name, accepted, totalSub, totalRej, totalDup,
      country: countryRaw, institution, hash: parsedHash, dateUtc, returnUrl,
      offlineVerifyUrl: offlineVerifyUrl || "https://somosbivec.com/v/"
    };
    try { localStorage.setItem("bivec_last_contrib_receipt_v1", JSON.stringify(lastReceipt)); } catch (e) {}
    updateCalendarLinks();

    const rewardBanner = (rewardWon || accepted >= 30)
      ? `<div style="margin:.45rem 0;padding:.55rem .75rem;border-radius:8px;background:#ECFDF5;border:1px solid #86EFAC;color:#0F766E;font-weight:700;">✓ Aporte verificado (n = ${accepted}, k-anonimato ≥ 30): tu Certificado de Auditoría C/IER y atribución CRediT para Anexo de Tesis ya están listos para descargar.</div>`
      : "";
    const dupNote = dupBatch
      ? `<strong>Archivo ya registrado previamente</strong> (0 duplicados agregados). Conserva tu comprobante original.<br>`
      : `<strong>${accepted}</strong> protocolos aceptados de ${totalSub} procesados (${totalRej + totalDup} descartados por validez o duplicado).<br>`;

    document.getElementById("rcCode").textContent = code;
    document.getElementById("rcMeta").innerHTML =
      rewardBanner +
      dupNote +
      `Instrumento: ${esc(inst.name)} · País: ${esc(countryRaw)}${institution ? " · " + esc(institution) : ""}<br>` +
      `Enlace directo para volver al defender tu tesis: <a href="${esc(returnUrl)}" style="color:#142B47;text-decoration:underline;font-weight:600;">${esc(returnUrl)}</a><br>` +
      (offlineVerifyUrl ? `Verificación criptográfica perpetua (0 PII): <a href="${esc(offlineVerifyUrl)}" target="_blank" rel="noopener noreferrer" style="color:#1E3A5F;text-decoration:underline;font-weight:600;">Abrir sello en somosbivec.com/v/ ↗</a><br>` : "") +
      `<span class="receipt-hash">Fecha: ${esc(dateUtc)} · Huella SHA-256 del archivo: ${esc(parsedHash.slice(0, 32))}…</span>`;
    rcCard.classList.add("show");

    document.getElementById("tReceipt").value = code;
    document.getElementById("tCountry").value = countryRaw;
    if (institution) document.getElementById("tInst").value = institution;
    if (accepted > 0) document.getElementById("tN").value = String(accepted);

    parsedRows = [];
    needsOrderConfirm = false;
    previewBox.classList.remove("show");
    const keepCode = inst.code;
    const keepLbl = document.getElementById("cselDataInstLbl")?.textContent || "Big Five (BF-ES · 120 ítems)";
    document.getElementById("dataForm").reset();
    document.getElementById("dInst").value = keepCode;
    const keepBtn = document.querySelector(`#cselDataInst .csel-opt[data-val="${keepCode}"]`);
    if (keepBtn) pickCsel("cselDataInst", "dInst", keepCode, keepLbl, keepBtn);
    else {
      dz.classList.remove("ready", "warn", "bad");
      dzTitle.textContent = "Toca o arrastra tu archivo .xlsx o .csv para auditar gratis";
      dzSub.textContent = `Acepta Excel de BIVEC, SPSS o Google Forms con columnas ${inst.colHint || "i1–i120"} (máx. 5 MB · 100 % local)`;
    }
  } catch (e) {
    errBox.className = "msg-box err";
    errBox.textContent = e.message || "Error de conexión al verificar el aporte.";
  } finally {
    btn.disabled = false; btn.textContent = "Enviar puntajes anónimos y generar constancia";
  }
});

function copyReceipt(btn) {
  if (!lastReceipt) return;
  const txt =
    `COMPROBANTE DE APORTE ANÓNIMO | BIVEC OPEN LAB\n` +
    `Instrumento: ${lastReceipt.instName}\n` +
    `Código verificable: ${lastReceipt.code}\n` +
    `Protocolos aceptados: ${lastReceipt.accepted} (de ${lastReceipt.totalSub} procesados)\n` +
    `País: ${lastReceipt.country}${lastReceipt.institution ? " · " + lastReceipt.institution : ""}\n` +
    `Fecha: ${lastReceipt.dateUtc}\n` +
    `Huella SHA-256: ${lastReceipt.hash}\n` +
    `Registrar tesis al defender: ${lastReceipt.returnUrl}`;
  if (window.BivecCopy) { window.BivecCopy(txt, btn, "✓ Copiado"); return; }
  const done = () => { const o = btn.textContent; btn.textContent = "✓ Copiado"; setTimeout(() => btn.textContent = o, 1800); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(done).catch(done); else done();
}

function downloadCalendarReminder() {
  if (!lastReceipt) return;
  const { start, end } = buildReminderDates(reminderMonths);
  const nowUtc = new Date();
  const pad = n => String(n).padStart(2, "0");
  const stamp = `${nowUtc.getUTCFullYear()}${pad(nowUtc.getUTCMonth()+1)}${pad(nowUtc.getUTCDate())}T${pad(nowUtc.getUTCHours())}${pad(nowUtc.getUTCMinutes())}${pad(nowUtc.getUTCSeconds())}Z`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BIVEC Open Lab//Consorcio Abierto//ES",
    "BEGIN:VEVENT",
    `UID:${lastReceipt.code}@somosbivec.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:Registrar tesis en BIVEC Open Lab (${lastReceipt.code})`,
    `DESCRIPTION:Registra el enlace de tu tesis defendida o estudio publicado para aparecer en los creditos publicos de BIVEC Open Lab.\\nInstrumento: ${lastReceipt.instName}\\nCodigo: ${lastReceipt.code}\\nEnlace directo: ${lastReceipt.returnUrl}`,
    `URL:${lastReceipt.returnUrl}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Recordatorio_BIVEC_${lastReceipt.code}.ics`;
  a.click();
}

function goRegisterWithCode() {
  openTab("tesis");
  document.getElementById("tab-tesis").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("thesisForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const btn = document.getElementById("tSubmit");
  const msg = document.getElementById("tMsg");
  msg.className = "msg-box"; msg.textContent = "";
  btn.disabled = true; btn.textContent = "Registrando...";
  try {
    const receipt = document.getElementById("tReceipt").value.trim();
    const author = document.getElementById("tAuthor").value.trim();
    const link = document.getElementById("tLink").value.trim();
    const contactVal = [author, receipt ? "Ref " + receipt : ""].filter(Boolean).join(" · ");
    const payload = {
      instrument_code: document.getElementById("tInstCode").value || "bf-es-1.3",
      institution: document.getElementById("tInst").value.trim(),
      country_iso: toIsoCountry(document.getElementById("tCountry").value.trim()),
      use_case: document.getElementById("tUse").value,
      sample_n: parseInt(document.getElementById("tN").value, 10) || 1,
      year_num: new Date().getFullYear(),
      contact_name: contactVal,
      orcid_or_url: link,
      website_url: document.getElementById("tHp").value
    };
    const res = await fetch(`${API}/api/impact/adoptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(out.error || "No se pudo completar el registro.");
    const savedThesisCert = {
      type: "thesis",
      code: receipt || ("TESIS-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase()),
      instName: (INSTRUMENTS[payload.instrument_code] || {}).name || payload.instrument_code,
      accepted: payload.sample_n,
      country: document.getElementById("tCountry").value.trim(),
      institution: payload.institution,
      author: author || payload.institution,
      link: link,
      dateUtc: new Date().toISOString().slice(0, 10)
    };
    window._lastThesisCert = savedThesisCert;
    msg.className = "msg-box ok";
    msg.innerHTML = '<strong>✓ Tesis / estudio registrado con éxito.</strong> Tras revisión breve aparecerá en <a href="../impacto/" style="color:#065f46;text-decoration:underline;font-weight:700;">Impacto Abierto</a>.<div style="margin-top:0.65rem;"><button type="button" class="btn btn-sm" onclick="openConstanciaPreview(window._lastThesisCert, false)">Descargar Constancia Oficial (PNG / PDF)</button></div>';
    document.getElementById("thesisForm").reset();
    const firstTBtn = document.querySelector('#cselThesisInst .csel-opt[data-val="bf-es-1.3"]');
    if (firstTBtn) pickCsel("cselThesisInst", "tInstCode", "bf-es-1.3", "Big Five (BF-ES · IPIP-NEO-120)", firstTBtn);
    else document.getElementById("tInstCode").value = "bf-es-1.3";
    document.getElementById("tUse").value = "tesis";
    document.querySelectorAll("#tab-tesis .pill-row").forEach(row => {
      row.querySelectorAll(".opt-pill").forEach((p, idx) => p.classList.toggle("active", idx === 0));
    });
  } catch (e) {
    msg.className = "msg-box err";
    msg.textContent = e.message || "Error al registrar el estudio.";
  } finally {
    btn.disabled = false; btn.textContent = "Registrar tesis y obtener constancia";
  }
});

async function openConstanciaPreview(rec, isSample) {
  const d = rec || {
    type: "sample",
    code: "BIVEC-2026-EJEMPLO",
    instName: "Big Five (BF-ES · IPIP-NEO-120)",
    accepted: 185,
    country: "Latinoamérica / España",
    institution: "Universidad de ejemplo · Facultad de Psicología",
    author: "Nombre del investigador / tesista",
    dateUtc: new Date().toISOString().slice(0, 10),
    hash: "9f86d081884c7d659a2feaa0c55ad015",
    offlineVerifyUrl: "https://somosbivec.com/v/"
  };
  let bg = document.getElementById("bivecCertModal");
  if (!bg) {
    bg = document.createElement("div");
    bg.id = "bivecCertModal";
    bg.style.cssText = "position:fixed;inset:0;z-index:10060;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:1rem;";
    bg.onclick = function (e) { if (e.target === bg) closeConstanciaModal(false); };
    document.body.appendChild(bg);
  }
  if (!window._bivecCertHistPushed) {
    try { history.pushState({ bivecCert: true }, ""); window._bivecCertHistPushed = true; } catch (e) {}
  }

  // Lazy-load QR generator for clean scannable seal
  if (typeof window.qrcode !== "function") {
    try {
      await new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.integrity = "sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"; s.crossOrigin = "anonymous";
        s.onload = res; s.onerror = rej; document.head.appendChild(s);
      });
    } catch (e) {}
  }

  const verifyHref = d.offlineVerifyUrl || "https://somosbivec.com/v/";
  const qrPayload = d.offlineVerifyUrl && d.offlineVerifyUrl.length <= 260 ? d.offlineVerifyUrl : "https://somosbivec.com/v/";
  const W = 1600, H = 1130, M = 88;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  if (typeof ctx.roundRect !== "function") {
    ctx.roundRect = function (x, y, w, h, r) {
      const rr = Math.min(Number(r) || 0, w / 2, h / 2);
      this.moveTo(x + rr, y); this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr); this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr); this.closePath();
    };
  }

  // Pure white scientific sheet (exact Big Five editorial line: #1E3A5F / #1B2430 / #5C6878 / #F4F7FA / #DAE1EA)
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);

  // Pure Typographic Swiss Wordmark (BIVEC | OPEN LAB: zero tentative icon!)
  ctx.fillStyle = "#102033"; ctx.font = "800 28px Inter, Arial, sans-serif";
  ctx.fillText("BIVEC", M, 84);
  const _bw = ctx.measureText("BIVEC").width;
  ctx.fillStyle = "#CBD5E1"; ctx.fillRect(M + _bw + 14, 60, 2, 28);
  ctx.fillStyle = "#475569"; ctx.font = "600 18px Inter, Arial, sans-serif";
  ctx.fillText("O P E N   L A B", M + _bw + 30, 83);
  ctx.fillStyle = "#64748B"; ctx.font = "400 16px Inter, Arial, sans-serif";
  ctx.fillText("somosbivec.com · Registro público de contribuciones e impacto científico (sin datos personales)", M, 108);

  // Subtle rectangular editorial stamp (no neon pill)
  const stTxt = isSample ? "VISTA DE EJEMPLO" : "REGISTRO VERIFICADO · 0 PII";
  ctx.font = "700 16px Inter, Arial, sans-serif";
  const stW = Math.ceil(ctx.measureText(stTxt).width + 30);
  ctx.fillStyle = isSample ? "#F4F7FA" : "#EEF6F4";
  ctx.strokeStyle = isSample ? "#DAE1EA" : "#B7DFD4";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(W - M - stW, 64, stW, 38, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = isSample ? "#5C6878" : "#0F5132";
  ctx.textAlign = "center"; ctx.fillText(stTxt, W - M - stW / 2, 89); ctx.textAlign = "left";

  ctx.strokeStyle = "#DAE1EA"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, 126); ctx.lineTo(W - M, 126); ctx.stroke();

  const certHeading = d.type === "thesis"
    ? "CONSTANCIA DE REGISTRO DE ESTUDIO EN CIENCIA ABIERTA"
    : "CONSTANCIA DE CONTRIBUCIÓN A BAREMOS ABIERTOS";
  ctx.fillStyle = "#1E3A5F"; ctx.font = "700 34px Inter, Arial, sans-serif";
  ctx.fillText(certHeading, M, 184);
  ctx.fillStyle = "#5C6878"; ctx.font = "500 20px Inter, Arial, sans-serif";
  ctx.fillText("Acreditación metodológica bajo principios FAIR, CRediT (Data Curation) y privacidad sin datos personales (0 PII)", M, 218);

  ctx.strokeStyle = "#1E3A5F"; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(M, 240); ctx.lineTo(W - M, 240); ctx.stroke();

  ctx.fillStyle = "#5C6878"; ctx.font = "500 20px Inter, Arial, sans-serif";
  ctx.fillText("Se otorga la presente constancia verificable a:", M, 286);
  ctx.fillStyle = "#1B2430"; ctx.font = "700 36px Inter, Arial, sans-serif";
  ctx.fillText((d.author || d.institution || "Investigador / Institución").slice(0, 62), M, 336);
  if (d.institution && d.author && d.institution !== d.author) {
    ctx.fillStyle = "#5C6878"; ctx.font = "600 22px Inter, Arial, sans-serif";
    ctx.fillText(d.institution.slice(0, 80), M, 372);
  }

  // Big-Five-style clean filiation table (#F4F7FA, hairline #DAE1EA)
  const cardY = 408, cardH = 336;
  ctx.fillStyle = "#F4F7FA"; ctx.strokeStyle = "#DAE1EA"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(M, cardY, W - M * 2, cardH, 8); ctx.fill(); ctx.stroke();
  const rows = [
    ["Instrumento aplicado", d.instName || "Instrumento BIVEC"],
    ["Muestra validada", "n = " + (d.accepted || 0) + " protocolos anónimos (0 datos personales)"],
    ["País / Región", d.country || "Hispanoamérica y España"],
    ["Código de constancia", d.code || "BIVEC-2026"],
    ["Fecha de emisión (UTC)", d.dateUtc || new Date().toISOString().slice(0, 10)]
  ];
  let ry = cardY + 52;
  rows.forEach((r, idx) => {
    if (idx > 0) {
      ctx.strokeStyle = "#E6EBF1"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(M + 24, ry - 34); ctx.lineTo(W - M - 24, ry - 34); ctx.stroke();
    }
    ctx.fillStyle = "#5C6878"; ctx.font = "700 20px Inter, Arial, sans-serif";
    ctx.fillText(r[0], M + 32, ry);
    ctx.fillStyle = idx === 3 ? "#1E3A5F" : "#1B2430"; ctx.font = (idx === 3 ? "700" : "600") + " 21px Inter, Arial, sans-serif";
    ctx.fillText(String(r[1]).slice(0, 70), M + 360, ry);
    ry += 62;
  });

  // Bottom verification block with crisp QR + Navy left accent
  const boxY = 782, boxH = 224;
  ctx.fillStyle = "#F4F7FA"; ctx.strokeStyle = "#DAE1EA"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(M, boxY, W - M * 2, boxH, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1E3A5F"; ctx.fillRect(M, boxY, 7, boxH);

  const qrSize = 176, qrX = M + 28, qrY = boxY + 24;
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(qrX, qrY, qrSize, qrSize);
  ctx.strokeStyle = "#DAE1EA"; ctx.lineWidth = 2; ctx.strokeRect(qrX, qrY, qrSize, qrSize);
  if (typeof window.qrcode === "function") {
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(qrPayload); qr.make();
      const cnt = qr.getModuleCount(), pad = 10, cell = (qrSize - pad * 2) / cnt;
      ctx.fillStyle = "#1B2430";
      for (let rr = 0; rr < cnt; rr++) for (let cc = 0; cc < cnt; cc++) {
        if (qr.isDark(rr, cc)) ctx.fillRect(qrX + pad + cc * cell, qrY + pad + rr * cell, Math.ceil(cell), Math.ceil(cell));
      }
    } catch (e) {}
  }

  const tx = qrX + qrSize + 36;
  ctx.fillStyle = "#1E3A5F"; ctx.font = "700 22px Inter, Arial, sans-serif";
  ctx.fillText("Verificación criptográfica independiente (ECDSA P-256 · SHA-256)", tx, boxY + 52);
  ctx.fillStyle = "#1B2430"; ctx.font = "400 18.5px Inter, Arial, sans-serif";
  ctx.fillText("Privacidad verificada: solo se procesan puntajes numéricos agregados sin nombres ni correos.", tx, boxY + 88);
  ctx.fillText("Comprueba la integridad del archivo o la firma en somosbivec.com/v/ o somosbivec.com/impacto/.", tx, boxY + 116);
  if (d.hash) {
    ctx.fillStyle = "#1E3A5F"; ctx.font = "700 17px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("SHA-256 archivo: " + String(d.hash).slice(0, 48) + "...", tx, boxY + 158);
  }
  ctx.fillStyle = "#5C6878"; ctx.font = "600 17px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText("Verificador oficial: somosbivec.com/v/  ·  Código: " + String(d.code || "BIVEC"), tx, boxY + 190);

  // Running footer hairline (Big Five 1:1)
  ctx.strokeStyle = "#DAE1EA"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, H - 78); ctx.lineTo(W - M, H - 78); ctx.stroke();
  ctx.fillStyle = "#5C6878"; ctx.font = "500 17px Inter, Arial, sans-serif";
  ctx.fillText("BIVEC Open Lab · somosbivec.com/impacto/ · Ciencia Abierta en Psicometría", M, H - 44);
  ctx.textAlign = "right";
  ctx.fillText("Estándar AERA / APA / NCME · ITC · 0 PII", W - M, H - 44);
  ctx.textAlign = "left";

  const card = document.createElement("div");
  card.style.cssText = "box-sizing:border-box;background:#fff;border-radius:14px;max-width:780px;width:100%;padding:1.1rem;box-shadow:0 20px 50px rgba(15,23,42,0.3);max-height:92vh;overflow-y:auto;overflow-x:hidden;";
  card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;margin-bottom:0.8rem;">
    <strong style="font-size:0.98rem;color:#1E3A5F;min-width:0;">${isSample ? "Vista previa · Constancia BIVEC Open Lab" : "Constancia Oficial · BIVEC Open Lab"}</strong>
    <button type="button" onclick="closeConstanciaModal(false)" aria-label="Cerrar" style="border:1px solid #DAE1EA;background:#F4F7FA;width:34px;height:34px;border-radius:8px;font-size:1.2rem;cursor:pointer;flex-shrink:0;">×</button>
  </div>
  <div id="bivecCertCanvasHost" style="background:#F4F7FA;border:1px solid #DAE1EA;border-radius:8px;padding:0.5rem;text-align:center;margin-bottom:0.85rem;overflow:hidden;"></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.5rem;width:100%;">
    ${isSample
      ? '<span style="grid-column:1/-1;font-size:0.82rem;color:#475569;line-height:1.5;">Esta constancia se genera con tus datos reales y código QR verificable al enviar tu aporte o registrar tu tesis.</span>'
      : '<button type="button" id="bivecCertDlPng" class="btn btn-sm" style="width:100%;justify-content:center;">Descargar Imagen (PNG HD)</button><button type="button" id="bivecCertDlDocx" class="btn btn-soft btn-sm" style="width:100%;justify-content:center;">Anexo en Word (.docx)</button><button type="button" id="bivecCertDlPdf" class="btn btn-soft btn-sm" style="width:100%;justify-content:center;">PDF A4 (texto real)</button>' + (d.offlineVerifyUrl ? `<a class="btn btn-soft btn-sm" href="${esc(d.offlineVerifyUrl)}" target="_blank" rel="noopener noreferrer" style="width:100%;justify-content:center;">Verificar firma ↗</a>` : '')}
  </div>`;
  bg.innerHTML = "";
  bg.appendChild(card);
  c.style.cssText = "max-width:100%;height:auto;border-radius:4px;box-shadow:0 2px 10px rgba(15,23,42,0.08);";
  card.querySelector("#bivecCertCanvasHost").appendChild(c);
  if (!isSample) {
    const safe = String(d.code || "BIVEC").replace(/[^A-Za-z0-9_-]/g, "_");
    card.querySelector("#bivecCertDlPng").onclick = () => {
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = `Constancia_BIVEC_${safe}.png`;
      a.click();
    };
    card.querySelector("#bivecCertDlDocx").onclick = async () => {
      if (!window.BivecDocxApa7 || !window.BivecDocxApa7.downloadImageAnnexDocx) {
        try {
          await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "/shared/bivec-docx-apa7.js?v=20261230v440"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
        } catch (e) {}
      }
      if (window.BivecDocxApa7 && window.BivecDocxApa7.downloadImageAnnexDocx) {
        window.BivecDocxApa7.downloadImageAnnexDocx({
          filename: `Constancia_BIVEC_${safe}.docx`,
          annexHeading: certHeading,
          annexSubtitle: `${d.instName || "BIVEC Open Lab"} · Código ${d.code || ""}`,
          pngDataUrl: c.toDataURL("image/png"),
          widthPx: W,
          heightPx: H,
          landscape: true,
          verifyUrl: verifyHref,
          captionText: `Constancia oficial emitida por BIVEC Open Lab (código ${d.code || ""}; n = ${d.accepted || 0}; fecha ${d.dateUtc || ""}). Verificación criptográfica independiente: ${verifyHref}.`,
          toolSlug: "constancia-colaborar-word"
        });
      }
    };
    card.querySelector("#bivecCertDlPdf").onclick = async () => {
      const getCtor = () => (window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : null);
      let Ctor = getCtor();
      if (!Ctor) {
        try {
          await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.integrity = "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"; s.crossOrigin = "anonymous"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
          Ctor = getCtor();
        } catch (e) {}
      }
      if (!Ctor) { card.querySelector("#bivecCertDlPng").click(); return; }
      const doc = new Ctor({ orientation: "landscape", unit: "mm", format: "a4" });
      const PM = 16, PW = 297, CW = PW - PM * 2;
      // Vector Big Five editorial header
      doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(16, 32, 51);
      doc.text("BIVEC", PM, 15.6);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(71, 85, 105);
      doc.text("|  OPEN LAB  ·  CIENCIA ABIERTA EN PSICOMETRÍA", PM + 16, 15.6);
      doc.setTextColor(30, 58, 95); doc.text(`CÓDIGO: ${d.code || "BIVEC"}`, PW - PM, 15.6, { align: "right" });
      doc.setDrawColor(218, 225, 234); doc.setLineWidth(0.35); doc.line(PM, 21, PW - PM, 21);

      doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.setTextColor(30, 58, 95);
      doc.text(certHeading, PM, 32);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(92, 104, 120);
      doc.text("Acreditación metodológica bajo principios FAIR, CRediT (Data Curation) y privacidad sin datos personales (0 PII)", PM, 38);
      doc.setDrawColor(30, 58, 95); doc.setLineWidth(0.6); doc.line(PM, 41.5, PW - PM, 41.5);

      doc.setFontSize(9); doc.setTextColor(92, 104, 120);
      doc.text("Se otorga la presente constancia verificable a:", PM, 50);
      doc.setFont("helvetica", "bold"); doc.setFontSize(16); doc.setTextColor(27, 36, 48);
      doc.text(String(d.author || d.institution || "Investigador / Institución").slice(0, 70), PM, 59);
      if (d.institution && d.author && d.institution !== d.author) {
        doc.setFont("helvetica", "normal"); doc.setFontSize(10.5); doc.setTextColor(92, 104, 120);
        doc.text(String(d.institution).slice(0, 88), PM, 65.5);
      }

      const fy = 74;
      doc.setFillColor(244, 247, 250); doc.setDrawColor(218, 225, 234); doc.setLineWidth(0.3);
      doc.roundedRect(PM, fy, CW, 56, 1.5, 1.5, "FD");
      let py = fy + 9;
      rows.forEach(([rk, rv]) => {
        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(92, 104, 120);
        doc.text(rk + ":", PM + 6, py);
        doc.setFont("helvetica", "normal"); doc.setTextColor(27, 36, 48);
        doc.text(String(rv).slice(0, 82), PM + 62, py);
        py += 10.2;
      });

      const by = 140;
      doc.setFillColor(244, 247, 250); doc.setDrawColor(218, 225, 234);
      doc.roundedRect(PM, by, CW, 42, 1.2, 1.2, "FD");
      doc.setFillColor(30, 58, 95); doc.rect(PM, by, 1.4, 42, "F");
      if (typeof window.qrcode === "function") {
        try {
          const qr = window.qrcode(0, "M"); qr.addData(qrPayload); qr.make();
          const cnt = qr.getModuleCount(), qSz = 32, pad = 2, cell = (qSz - pad * 2) / cnt;
          doc.setFillColor(255, 255, 255); doc.rect(PM + 5, by + 5, qSz, qSz, "F");
          doc.setFillColor(27, 36, 48);
          for (let rr = 0; rr < cnt; rr++) for (let cc = 0; cc < cnt; cc++) {
            if (qr.isDark(rr, cc)) doc.rect(PM + 5 + pad + cc * cell, by + 5 + pad + rr * cell, cell + 0.04, cell + 0.04, "F");
          }
        } catch (e) {}
      }
      const btx = PM + 43;
      doc.setFont("helvetica", "bold"); doc.setFontSize(9.8); doc.setTextColor(30, 58, 95);
      doc.text("Verificación criptográfica independiente (ECDSA P-256 · SHA-256)", btx, by + 10);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(27, 36, 48);
      doc.text("Solo se procesan puntajes numéricos agregados (0 PII). Verifica la firma digital o la huella del archivo en línea:", btx, by + 16.5);
      if (d.hash) {
        doc.setFont("courier", "bold"); doc.setFontSize(8); doc.setTextColor(30, 58, 95);
        doc.text("SHA-256 archivo: " + String(d.hash).slice(0, 64), btx, by + 25);
      }
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(30, 58, 95);
      doc.text("Abrir verificador criptográfico oficial (somosbivec.com/v/) ->", btx, by + 33.5);
      doc.link(btx, by + 29.5, 115, 6, { url: verifyHref });

      doc.setDrawColor(218, 225, 234); doc.line(PM, 193, PW - PM, 193);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(92, 104, 120);
      doc.text("BIVEC Open Lab · somosbivec.com/impacto/ · Ciencia Abierta en Psicometría", PM, 198.5);
      doc.text("Estándar AERA / APA / NCME · ITC · 0 PII", PW - PM, 198.5, { align: "right" });
      doc.save(`Constancia_BIVEC_${safe}.pdf`);
    };
  }
}

function closeConstanciaModal(fromPopState) {
  const m = document.getElementById("bivecCertModal");
  if (m) m.remove();
  if (!fromPopState && window._bivecCertHistPushed) {
    window._bivecCertHistPushed = false;
    if (history.state && history.state.bivecCert) {
      window._bivecCertHistIgnore = true;
      try { history.back(); } catch (e) { window._bivecCertHistIgnore = false; }
    }
  } else {
    window._bivecCertHistPushed = false;
  }
}
window.addEventListener("popstate", function () {
  if (window._bivecCertHistIgnore) { window._bivecCertHistIgnore = false; return; }
  if (document.getElementById("bivecCertModal")) closeConstanciaModal(true);
}, true);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && document.getElementById("bivecCertModal")) closeConstanciaModal(false);
});

// Auto-abrir Tab 2 con codigo pre-llenado o restaurar último comprobante guardado localmente
(function initFromUrl(){
  try {
    const saved = JSON.parse(localStorage.getItem("bivec_last_contrib_receipt_v1") || "null");
    if (saved && saved.code && !document.getElementById("tReceipt").value) {
      document.getElementById("tReceipt").value = saved.code;
      if (saved.country && !document.getElementById("tCountry").value) document.getElementById("tCountry").value = saved.country;
      if (saved.institution && !document.getElementById("tInst").value) document.getElementById("tInst").value = saved.institution;
      if (saved.accepted && !document.getElementById("tN").value) document.getElementById("tN").value = String(saved.accepted);
    }
  } catch (e) {}
  const params = new URLSearchParams(location.search);
  const instParam = params.get("inst");
  if (instParam && INSTRUMENTS[instParam]) {
    const dBtn = document.querySelector(`#cselDataInst .csel-opt[onclick*="'${instParam}'"]`);
    if (dBtn) pickCsel("cselDataInst", "dInst", instParam, INSTRUMENTS[instParam].name, dBtn);
    const tBtn = document.querySelector(`#cselThesisInst .csel-opt[onclick*="'${instParam}'"]`);
    if (tBtn) pickCsel("cselThesisInst", "tInstCode", instParam, INSTRUMENTS[instParam].name, tBtn);
  }
  const ref = params.get("ref");
  if (ref) {
    document.getElementById("tReceipt").value = ref.trim();
    openTab("tesis");
  } else if (location.hash === "#tesis" || location.hash === "#tab-tesis") {
    openTab("tesis");
    const tEl = document.getElementById("tab-tesis");
    if (tEl) setTimeout(() => tEl.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
})();

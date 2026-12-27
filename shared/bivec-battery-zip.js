(function (global) {
  "use strict";

  const NEG_ITEMS = new Set([
    9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75,
    78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102,
    103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120
  ]);

  const BF_NORMS = {
    general: { label: "General Hispanohablante (N = 2.518)", N:[64.27,14.42], E:[83.42,13.09], O:[86.62,11.17], A:[87.25,11.65], C:[88.23,13.73] },
    varones: { label: "Varones (n = 1.356)", N:[61.91,13.79], E:[83.07,13.08], O:[85.55,11.24], A:[85.37,11.57], C:[87.77,13.84] },
    mujeres: { label: "Mujeres (n = 1.162)", N:[67.03,14.67], E:[83.82,13.10], O:[87.87,10.96], A:[89.44,11.35], C:[88.77,13.58] }
  };

  const BF_DOMAINS = [
    { code:"N", name:"Neuroticismo", sem:5.02, poleLo:"Estabilidad / Calma", poleHi:"Reactividad / Tensión",
      hi:"Reactividad emocional superior al promedio normativo; mayor sensibilidad ante estresores, preocupación anticipatoria o tensión.",
      mid:"Equilibrio emocional dentro del rango esperado; responde a los desafíos cotidianos con recuperación habitual.",
      lo:"Alta estabilidad emocional, serenidad frente a la presión y baja reactividad ante contratiempos.",
      facets:[
        { c:"N1", n:"Ansiedad", items:[1,31,61,91], m:12.02, sd:3.57 }, { c:"N2", n:"Enojo", items:[6,36,66,96], m:10.99, sd:4.23 },
        { c:"N3", n:"Depresión", items:[11,41,71,101], m:8.74, sd:3.38 }, { c:"N4", n:"Autoconsciencia", items:[16,46,76,106], m:11.31, sd:3.30 },
        { c:"N5", n:"Inmoderación*", items:[21,51,81,111], m:11.49, sd:2.85 }, { c:"N6", n:"Vulnerabilidad", items:[26,56,86,116], m:9.72, sd:3.34 }
      ]},
    { code:"E", name:"Extraversión", sem:4.76, poleLo:"Reserva / Autonomía", poleHi:"Sociabilidad / Energía",
      hi:"Alta orientación interpersonal, sociabilidad, asertividad, vigor conductual y búsqueda de estimulación.",
      mid:"Balance funcional entre sociabilidad y autonomía; se adapta tanto a dinámicas grupales como a trabajo independiente.",
      lo:"Estilo reservado, reflexivo e independiente; prefiere entornos tranquilos e interacciones selectivas.",
      facets:[
        { c:"E1", n:"Cordialidad", items:[2,32,62,92], m:14.81, sd:3.54 }, { c:"E2", n:"Gregarismo", items:[7,37,67,97], m:12.71, sd:3.76 },
        { c:"E3", n:"Asertividad", items:[12,42,72,102], m:14.87, sd:3.14 }, { c:"E4", n:"Nivel de Actividad*", items:[17,47,77,107], m:12.72, sd:2.84 },
        { c:"E5", n:"Búsqueda de Emociones", items:[22,52,82,112], m:12.48, sd:3.15 }, { c:"E6", n:"Alegría", items:[27,57,87,117], m:15.83, sd:3.11 }
      ]},
    { code:"O", name:"Apertura a la Experiencia", sem:5.20, poleLo:"Práctico / Concreto", poleHi:"Curioso / Exploratorio",
      hi:"Alta permeabilidad cognitiva, curiosidad intelectual, sensibilidad estética, creatividad y flexibilidad ante ideas nuevas.",
      mid:"Equilibrio entre pensamiento práctico e interés selectivo por la novedad y la exploración intelectual.",
      lo:"Enfoque práctico, concreto y orientado a lo conocido, con preferencia por métodos probados y estables.",
      facets:[
        { c:"O1", n:"Imaginación", items:[3,33,63,93], m:14.90, sd:3.41 }, { c:"O2", n:"Intereses Artísticos", items:[8,38,68,98], m:15.08, sd:3.38 },
        { c:"O3", n:"Emocionalidad", items:[13,43,73,103], m:15.25, sd:2.89 }, { c:"O4", n:"Aventura", items:[18,48,78,108], m:13.59, sd:3.09 },
        { c:"O5", n:"Intelecto", items:[23,53,83,113], m:15.25, sd:3.26 }, { c:"O6", n:"Liberalismo*", items:[28,58,88,118], m:12.55, sd:3.00 }
      ]},
    { code:"A", name:"Amabilidad", sem:4.74, poleLo:"Directo / Escéptico", poleHi:"Cooperativo / Empático",
      hi:"Elevada disposición prosocial, empatía, confianza, cooperación y orientación a relaciones armoniosas.",
      mid:"Disposición interpersonal equilibrada; combina cooperación y empatía con criterios firmes de autoprotección.",
      lo:"Estilo directo, analítico o escéptico; prioriza la objetividad y el criterio propio sobre el consenso.",
      facets:[
        { c:"A1", n:"Confianza", items:[4,34,64,94], m:13.72, sd:3.49 }, { c:"A2", n:"Moralidad", items:[9,39,69,99], m:16.24, sd:3.04 },
        { c:"A3", n:"Altruismo", items:[14,44,74,104], m:16.28, sd:2.75 }, { c:"A4", n:"Cooperación*", items:[19,49,79,109], m:15.13, sd:3.10 },
        { c:"A5", n:"Modestia", items:[24,54,84,114], m:11.22, sd:3.31 }, { c:"A6", n:"Empatía", items:[29,59,89,119], m:14.68, sd:3.01 }
      ]},
    { code:"C", name:"Responsabilidad", sem:4.59, poleLo:"Espontáneo / Flexible", poleHi:"Metódico / Disciplinado",
      hi:"Elevada autorregulación ejecutiva, planificación metódica, sentido del deber, orientación al logro y cautela al decidir.",
      mid:"Cumplimiento funcional con flexibilidad razonable entre estructura, orden y espontaneidad.",
      lo:"Estilo espontáneo y flexible; suele operar mejor con metas cortas o estructuras externas de apoyo.",
      facets:[
        { c:"C1", n:"Autoeficacia", items:[5,35,65,95], m:15.75, sd:2.36 }, { c:"C2", n:"Orden", items:[10,40,70,100], m:13.19, sd:4.11 },
        { c:"C3", n:"Sentido del Deber", items:[15,45,75,105], m:15.98, sd:2.69 }, { c:"C4", n:"Orientación al Logro", items:[20,50,80,110], m:15.55, sd:3.24 },
        { c:"C5", n:"Autodisciplina", items:[25,55,85,115], m:14.23, sd:3.13 }, { c:"C6", n:"Cautela", items:[30,60,90,120], m:13.53, sd:3.92 }
      ]}
  ];

  const PHQ_ITEMS = [
    { code:"PHQ1", text:"Poco interés o placer en hacer cosas" },
    { code:"PHQ2", text:"Se ha sentido decaído(a), deprimido(a) o sin esperanzas" },
    { code:"PHQ3", text:"Dificultad para quedarse o permanecer dormido(a), o ha dormido demasiado" },
    { code:"PHQ4", text:"Se ha sentido cansado(a) o con poca energía" },
    { code:"PHQ5", text:"Poco apetito o comer en exceso" },
    { code:"PHQ6", text:"Se ha sentido mal con usted mismo(a), o que es un fracaso" },
    { code:"PHQ7", text:"Dificultad para concentrarse en cosas tales como leer o ver televisión" },
    { code:"PHQ8", text:"Movimientos o habla notablemente lentos, o inquietud psicomotora" },
    { code:"PHQ9", text:"Pensamientos de estar mejor muerto(a) o de lastimarse de alguna manera" }
  ];
  const GAD_ITEMS = [
    { code:"GAD1", text:"Se ha sentido nervioso(a), ansioso(a) o con los nervios de punta" },
    { code:"GAD2", text:"No ha sido capaz de parar o controlar su preocupación" },
    { code:"GAD3", text:"Se ha preocupado demasiado por motivos diferentes" },
    { code:"GAD4", text:"Ha tenido dificultad para relajarse" },
    { code:"GAD5", text:"Se ha sentido tan inquieto(a) que no ha podido quedarse quieto(a)" },
    { code:"GAD6", text:"Se ha molestado o irritado fácilmente" },
    { code:"GAD7", text:"Ha tenido miedo de que algo terrible fuera a pasar" }
  ];
  const OPT_LABELS = ["Ningún día", "Varios días", "Más de la mitad de los días", "Casi todos los días"];
  const PHQ_CW = [[0,15,2,37.4,6.4],[1,35,6,42.7,5.3],[2,45,11,45.9,4.8],[3,55,18,48.3,4.7],[4,62,25,50.5,4.3],[5,68,33,52.5,4.0],[6,73,40,54.2,3.8],[7,77,47,55.8,3.7],[8,81,54,57.2,3.6],[9,84,60,58.6,3.5],[10,86,65,59.9,3.4],[11,88,70,61.1,3.3],[12,89,74,62.3,3.3],[13,91,78,63.5,3.2],[14,92,82,64.7,3.2],[15,93,84,65.8,3.2],[16,94,87,66.9,3.2],[17,95,90,68.0,3.1],[18,96,91,69.2,3.2],[19,97,93,70.3,3.2],[20,98,94,71.5,3.2],[21,98,96,72.7,3.3],[22,99,97,74.0,3.4],[23,99,98,75.3,3.5],[24,99,98,76.7,3.6],[25,99,99,78.3,3.7],[26,99,99,80.0,3.8],[27,99,99,82.3,3.8]];
  const GAD_CW = [[0,23,2,38.5,6.1],[1,51,6,44.5,4.6],[2,60,11,47.9,4.0],[3,66,18,50.4,3.7],[4,72,25,52.6,3.5],[5,77,34,54.6,3.4],[6,80,42,56.3,3.3],[7,83,52,57.9,3.3],[8,85,60,59.4,3.3],[9,87,66,60.9,3.2],[10,89,72,62.3,3.2],[11,90,76,63.7,3.2],[12,92,81,65.0,3.1],[13,93,84,66.4,3.1],[14,94,88,67.7,3.1],[15,95,90,69.0,3.1],[16,96,93,70.4,3.2],[17,97,95,71.9,3.3],[18,98,96,73.5,3.4],[19,98,98,75.3,3.6],[20,99,99,77.2,3.7],[21,99,99,80.1,4.1]];

  const CLINICAL_IDS = new Set(["phq-gad-es-1.0", "phq9-es-1.0", "gad7-es-1.0", "phq8-gad7-es-1.0"]);
  const NAVY = [20, 43, 71], INK = [27, 36, 48], MUTED = [92, 104, 120], SOFT = [244, 247, 250], LINE = [218, 225, 234], TEAL = [15, 118, 110];

  const _scriptCache = {};
  function loadScript(url) {
    if (_scriptCache[url]) return _scriptCache[url];
    _scriptCache[url] = new Promise((resolve, reject) => {
      const _sri = {"https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js":"sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz","https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js":"sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk","https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js":"sha384-Xl/CUCfJbzsngMp0CFxkmF0VW/8C160IsGujqeQlIhaGxKz2+JsIGORFqtCPeldF","https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js":"sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG","https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js":"sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y","https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js":"sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js":"sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e"};
      const s = document.createElement("script");
      s.src = url;
      if (_sri[url]) { s.integrity = _sri[url]; s.crossOrigin = "anonymous"; }
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { delete _scriptCache[url]; reject(new Error("No se pudo cargar una librería de exportación.")); };
      document.head.appendChild(s);
    });
    return _scriptCache[url];
  }

  async function ensureLibs(needZip) {
    const tasks = [];
    if (!global.jspdf || !global.jspdf.jsPDF) {
      tasks.push(loadScript("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"));
    }
    if (needZip && !global.JSZip) {
      tasks.push(loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"));
    }
    if (tasks.length) await Promise.all(tasks);
    if (!global.jspdf?.jsPDF?.API?.autoTable) {
      await loadScript("https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js");
    }
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmtEs(n, d) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return "—";
    return Number(n).toFixed(d || 0).replace(".", ",");
  }

  function fmtDate(ts) {
    if (!ts) return new Date().toLocaleDateString("es-EC");
    const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
    return isNaN(d.getTime()) ? new Date().toLocaleDateString("es-EC") : d.toLocaleDateString("es-EC");
  }

  function fmtIsoDate(ts) {
    if (!ts) return "";
    const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
    return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  }

  function fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (!s) return "No registrada";
    const m = Math.floor(s / 60), r = s % 60;
    return m > 0 ? `${m} min ${r} s` : `${r} s`;
  }

  function safeFileCode(raw, fallback) {
    const cleaned = String(raw || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\-_]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 32);
    return cleaned || fallback || "PART";
  }

  function csvCell(v) {
    let s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function normCdf(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.39894228 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z >= 0 ? 1 - p : p;
  }

  function levelFromT(t) {
    if (t < 35) return "Muy bajo";
    if (t < 45) return "Bajo";
    if (t <= 55) return "Promedio";
    if (t <= 65) return "Alto";
    return "Muy alto";
  }

  function phqBand(v, is8) {
    if (v === null || v === undefined) return "—";
    if (v <= 4) return "Mínima";
    if (v <= 9) return "Leve";
    if (v <= 14) return "Moderada";
    if (v <= 19) return "Moderadamente severa";
    return is8 ? "Severa" : "Severa";
  }

  function gadBand(v) {
    if (v === null || v === undefined) return "—";
    if (v <= 4) return "Mínima";
    if (v <= 9) return "Leve";
    if (v <= 14) return "Moderada";
    return "Severa";
  }

  function adsBand(v) {
    if (v === null || v === undefined) return "—";
    if (v < 10) return "Mínima";
    if (v < 20) return "Leve";
    if (v < 30) return "Moderada";
    return "Severa";
  }

  function scoreBigFiveRow(row) {
    const str = String(row.responses_120 || "");
    if (str.length !== 120) return null;
    const rawNums = str.split("").map(Number);
    const normKey = row.sex_code === "M" ? "varones" : (row.sex_code === "F" ? "mujeres" : "general");
    const norm = BF_NORMS[normKey] || BF_NORMS.general;

    let maxRun = 1, cur = 1;
    for (let i = 1; i < 120; i++) {
      if (rawNums[i] === rawNums[i - 1]) { cur++; if (cur > maxRun) maxRun = cur; }
      else cur = 1;
    }
    const meanRaw = rawNums.reduce((a, b) => a + b, 0) / 120;
    const irv = Math.sqrt(rawNums.reduce((a, b) => a + (b - meanRaw) ** 2, 0) / 119);
    const proc = rawNums.map((v, i) => NEG_ITEMS.has(i + 1) ? 6 - v : v);

    const evens = [], odds = [];
    BF_DOMAINS.forEach(d => d.facets.forEach(f => {
      evens.push(proc[f.items[0] - 1] + proc[f.items[2] - 1]);
      odds.push(proc[f.items[1] - 1] + proc[f.items[3] - 1]);
    }));
    const n = evens.length;
    const me = evens.reduce((a, b) => a + b, 0) / n;
    const mo = odds.reduce((a, b) => a + b, 0) / n;
    let num = 0, de = 0, do2 = 0;
    for (let i = 0; i < n; i++) {
      const xe = evens[i] - me, xo = odds[i] - mo;
      num += xe * xo; de += xe * xe; do2 += xo * xo;
    }
    const rRaw = (de && do2) ? num / Math.sqrt(de * do2) : 0;
    const rPers = (2 * rRaw) / (1 + Math.abs(rRaw));

    const domains = BF_DOMAINS.map(d => {
      const pd = d.facets.reduce((s, f) => s + f.items.reduce((ss, it) => ss + proc[it - 1], 0), 0);
      const [nm, nsd] = norm[d.code];
      const z = (pd - nm) / nsd;
      const t = 50 + 10 * z;
      const pct = Math.max(1, Math.min(99, Math.round(normCdf(z) * 100)));
      const ciLo = Math.max(20, t - 1.96 * d.sem);
      const ciHi = Math.min(80, t + 1.96 * d.sem);
      const lvl = levelFromT(t);
      const interp = t < 45 ? d.lo : (t > 55 ? d.hi : d.mid);
      const facets = d.facets.map(f => {
        const fpd = f.items.reduce((ss, it) => ss + proc[it - 1], 0);
        const fz = (fpd - f.m) / f.sd;
        const ft = 50 + 10 * fz;
        const fpct = Math.max(1, Math.min(99, Math.round(normCdf(fz) * 100)));
        return { code: f.c, name: f.n, pd: fpd, t: ft, pct: fpct, level: levelFromT(ft) };
      });
      return { code: d.code, name: d.name, pd, t, pct, ciLo, ciHi, level: lvl, interp, poleLo: d.poleLo, poleHi: d.poleHi, facets };
    });

    const valid = row.normative_tier !== "quarantine";
    return {
      normLabel: norm.label,
      maxRun,
      irv,
      rPers,
      valid,
      dur: fmtDur(row.duration_sec),
      fecha: fmtDate(row.created_at),
      domains
    };
  }

  function scorePhqRow(row, instId) {
    const s17 = String(row.responses_120 || "-----------------");
    const isPhq8 = instId === "phq8-gad7-es-1.0";
    const usePhq = instId !== "gad7-es-1.0";
    const useGad = instId !== "phq9-es-1.0";
    const answers = {};
    const phqList = [], gadList = [];
    for (let i = 0; i < 9; i++) {
      if (s17[i] >= "0" && s17[i] <= "3") { answers["PHQ" + (i + 1)] = Number(s17[i]); phqList.push(Number(s17[i])); }
    }
    for (let i = 0; i < 7; i++) {
      if (s17[9 + i] >= "0" && s17[9 + i] <= "3") { answers["GAD" + (i + 1)] = Number(s17[9 + i]); gadList.push(Number(s17[9 + i])); }
    }
    const phqVal = usePhq ? ((typeof row.t_n === "number" && row.t_n >= 0) ? row.t_n / 10 : (phqList.length ? phqList.reduce((a, b) => a + b, 0) : null)) : null;
    const gadVal = useGad ? ((typeof row.t_e === "number" && row.t_e >= 0) ? row.t_e / 10 : (gadList.length ? gadList.reduce((a, b) => a + b, 0) : null)) : null;
    const adsVal = (phqVal !== null && gadVal !== null) ? ((typeof row.t_o === "number" && row.t_o >= 0) ? row.t_o / 10 : phqVal + gadVal) : null;
    const item9 = (!isPhq8 && usePhq && answers.PHQ9 !== undefined) ? answers.PHQ9 : ((typeof row.t_a === "number" && row.t_a >= 0) ? row.t_a : null);
    const item9Alert = Boolean((row.validity_flags || 0) & 16) || (!isPhq8 && item9 !== null && item9 >= 1);
    const questions = [
      ...(usePhq ? (isPhq8 ? PHQ_ITEMS.slice(0, 8) : PHQ_ITEMS) : []),
      ...(useGad ? GAD_ITEMS : [])
    ];
    const answeredVals = questions.map(q => answers[q.code]).filter(v => v !== undefined);
    const mean = answeredVals.length ? answeredVals.reduce((a, b) => a + b, 0) / answeredVals.length : 0;
    const irv = answeredVals.length > 1 ? Math.sqrt(answeredVals.reduce((a, b) => a + (b - mean) ** 2, 0) / (answeredVals.length - 1)) : 0;
    return {
      instId, isPhq8, usePhq, useGad,
      phq: phqVal, phqBand: phqBand(phqVal, isPhq8),
      gad: gadVal, gadBand: gadBand(gadVal),
      ads: adsVal, adsBand: adsBand(adsVal),
      item9, item9Alert,
      answers, questions,
      nItems: answeredVals.length,
      irv,
      maxRun: row.longstring || 0,
      elapsedSec: row.duration_sec || 0,
      valid: row.normative_tier !== "quarantine",
      fecha: fmtDate(row.created_at)
    };
  }

  function drawLogo(doc, dataUrl) {
    try {
      const fmt = /^data:image\/jpe?g/i.test(dataUrl) ? "JPEG" : (/^data:image\/webp/i.test(dataUrl) ? "WEBP" : "PNG");
      const props = doc.getImageProperties(dataUrl);
      const ratio = (props && props.width && props.height) ? (props.width / props.height) : 2.5;
      const maxW = 24, maxH = 6.5;
      let w = maxH * ratio, h = maxH;
      if (w > maxW) { w = maxW; h = maxW / ratio; }
      doc.addImage(dataUrl, fmt, 14, 4.2 + (maxH - h) / 2, w, h, undefined, "FAST");
      return 14 + w + 3;
    } catch (e) { return 14; }
  }

  function stampHeadersFooters(doc, { clinic, isPro, logoUrl, headerTitle, footerDefault }) {
    const total = doc.internal.getNumberOfPages();
    for (let p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...MUTED);
      if (isPro && logoUrl) {
        const tx = drawLogo(doc, logoUrl);
        doc.text(clinic ? clinic.toUpperCase() : headerTitle, tx, 9.5);
      } else {
        doc.text(clinic ? clinic.toUpperCase() : (isPro ? headerTitle : `${headerTitle} · BIVEC OPEN LAB`), 14, 10);
      }
      doc.text(`Página ${p} de ${total}`, 196, 10, { align: "right" });
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
      doc.line(14, 12, 196, 12);
      doc.line(14, 283, 196, 283);
      doc.setFontSize(7.1); doc.setTextColor(...MUTED);
      doc.text(isPro ? (clinic || footerDefault) : "BIVEC Open Lab · somosbivec.com · Ciencia abierta estandarizada", 14, 287.5);
      doc.text("Estándar AERA / APA / NCME · ITC", 196, 287.5, { align: "right" });
    }
  }

  function renderBigFiveIntoDoc(doc, bf, meta, opts) {
    const fit1 = (t, w) => (doc.splitTextToSize(String(t || ""), w)[0] || "");
    const partBanner = opts.partPrefix ? `${opts.partPrefix} · ` : "";
    let y = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
    doc.text(`${partBanner}INFORME DE PERSONALIDAD · BIG FIVE (BF-ES)`, 14, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
    doc.text("Modelo de Cinco Factores y 30 Facetas (IPIP-NEO-120 · Estándar AERA / APA / NCME e ITC)", 14, y);
    y += 4.2;

    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
    doc.roundedRect(14, y, 182, 18, 1.5, 1.5, "FD");
    doc.setFontSize(8.2); doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold"); doc.text("Evaluado/a:", 18, y + 6);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.label, 64), 39, y + 6);
    doc.setFont("helvetica", "bold"); doc.text("Evaluador/a:", 108, y + 6);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.evaluator, 62), 130, y + 6);
    doc.setFont("helvetica", "bold"); doc.text("Ámbito:", 18, y + 12.5);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.scope, 64), 39, y + 12.5);
    doc.setFont("helvetica", "bold"); doc.text("Fecha / Baremo:", 108, y + 12.5);
    doc.setFont("helvetica", "normal"); doc.text(fit1(`${bf.fecha} · ${bf.normLabel.split("(")[0].trim()}`, 58), 134, y + 12.5);
    y += 23.5;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("I. VALIDEZ Y CALIDAD DEL PROTOCOLO", 14, y);
    y += 2.5;
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.8, cellPadding: 2, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      head: [["Indicador", "Valor", "Criterio", "Estado"]],
      body: [
        ["Tiempo activo", bf.dur, ">= 4 min", bf.valid ? "Conforme" : "Revisar"],
        ["Racha máxima idéntica (LongString)", String(bf.maxRun), "< 12", bf.maxRun < 12 ? "Conforme" : "Revisar"],
        ["Variabilidad intra-sujeto (IRV)", fmtEs(bf.irv, 2), "0,45 – 1,95", (bf.irv >= 0.45 && bf.irv <= 1.95) ? "Conforme" : "Revisar"],
        ["Consistencia interna personal (r)", fmtEs(bf.rPers, 2), ">= 0,30", bf.rPers >= 0.30 ? "Conforme" : "Revisar"]
      ]
    });
    y = doc.lastAutoTable.finalY + 7;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("II. PERFIL GRÁFICO DE LOS CINCO FACTORES (PUNTUACIÓN T)", 14, y);
    y += 5;
    const gx = 58, gw = 104, gh = 7.5;
    doc.setFontSize(7.2); doc.setTextColor(...MUTED);
    [20, 35, 45, 50, 55, 65, 80].forEach(tv => {
      const tx = gx + ((tv - 20) / 60) * gw;
      doc.text(String(tv), tx, y, { align: "center" });
    });
    y += 2.5;
    bf.domains.forEach(d => {
      doc.setFillColor(244, 247, 250); doc.rect(gx, y, gw, gh, "F");
      const bL = gx + ((45 - 20) / 60) * gw, bW = ((55 - 45) / 60) * gw;
      doc.setFillColor(226, 232, 240); doc.rect(bL, y, bW, gh, "F");
      doc.setDrawColor(...LINE); doc.rect(gx, y, gw, gh, "S");
      const midX = gx + ((50 - 20) / 60) * gw;
      doc.setDrawColor(148, 163, 184); doc.line(midX, y, midX, y + gh);
      const tClamped = Math.max(20, Math.min(80, d.t));
      const dotX = gx + ((tClamped - 20) / 60) * gw;
      doc.setFillColor(...NAVY); doc.circle(dotX, y + gh / 2, 2.2, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.1); doc.setTextColor(...INK);
      doc.text(`${d.name} (${d.code})`, 14, y + 5.1);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(...NAVY);
      doc.text(`T ${fmtEs(d.t, 0)} · P${d.pct} · ${d.level}`, 165, y + 5.1);
      y += gh + 3.2;
    });
    y += 4;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("III. RESUMEN NORMATIVO POR FACTOR (IC 95 %)", 14, y);
    y += 2.5;
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.7, cellPadding: 2, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      head: [["Factor", "PD", "T", "IC 95 %", "Pc", "Nivel", "Síntesis interpretativa"]],
      columnStyles: { 0: { cellWidth: 28, fontStyle: "bold" }, 1: { cellWidth: 11, halign: "center" }, 2: { cellWidth: 11, halign: "center" }, 3: { cellWidth: 18, halign: "center" }, 4: { cellWidth: 11, halign: "center" }, 5: { cellWidth: 18 }, 6: { cellWidth: 85 } },
      body: bf.domains.map(d => [d.name, String(d.pd), fmtEs(d.t, 0), `${fmtEs(d.ciLo, 0)}–${fmtEs(d.ciHi, 0)}`, `P${d.pct}`, d.level, d.interp])
    });

    // Page 2: 30 Facets
    doc.addPage();
    let y2 = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...NAVY);
    doc.text("IV. DESGLOSE DE LAS 30 FACETAS DEL BIG FIVE (BF-ES)", 14, y2);
    y2 += 3;
    const facetRows = [];
    bf.domains.forEach(d => {
      d.facets.forEach(f => {
        facetRows.push([d.code, `${f.code} · ${f.name}`, String(f.pd), fmtEs(f.t, 1), `P${f.pct}`, f.level]);
      });
    });
    doc.autoTable({
      startY: y2, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.4, cellPadding: 1.65, textColor: INK, lineColor: LINE, lineWidth: 0.2 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: { 0: { cellWidth: 12, halign: "center", fontStyle: "bold" }, 1: { cellWidth: 74 }, 2: { cellWidth: 16, halign: "center" }, 3: { cellWidth: 20, halign: "center" }, 4: { cellWidth: 20, halign: "center" }, 5: { cellWidth: 40 } },
      head: [["Dom.", "Faceta", "PD", "Punt. T", "Percentil", "Nivel normativo"]],
      body: facetRows
    });
    let yEnd = doc.lastAutoTable.finalY + 6;
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.1); doc.setTextColor(...MUTED);
    doc.text("*Facetas con fiabilidad moderada; interpretar siempre junto al puntaje del macrodominio.", 14, yEnd);
    if (opts.drawSignature && meta.includeSig && yEnd < 245) {
      yEnd += 14;
      doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
      doc.line(22, yEnd, 88, yEnd);
      doc.line(120, yEnd, 186, yEnd);
      doc.setFontSize(7.9); doc.setTextColor(...MUTED);
      doc.text(fit1(meta.evaluator, 66), 55, yEnd + 4.5, { align: "center" });
      doc.text("Profesional responsable / Firma", 55, yEnd + 8.5, { align: "center" });
      doc.text(bf.fecha, 153, yEnd + 4.5, { align: "center" });
      doc.text("Fecha y registro", 153, yEnd + 8.5, { align: "center" });
    }
  }

  function renderPhqIntoDoc(doc, phq, meta, opts) {
    const fit1 = (t, w) => (doc.splitTextToSize(String(t || ""), w)[0] || "");
    const partBanner = opts.partPrefix ? `${opts.partPrefix} · ` : "";
    let y = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
    doc.text(`${partBanner}INFORME DE CRIBADO · PHQ-9 Y GAD-7`, 14, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...MUTED);
    doc.text("Escalas de Depresión y Ansiedad en Español · Baremos Hispanos Estratificados (N = 275.908)", 14, y);
    y += 4.2;

    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
    doc.roundedRect(14, y, 182, 18, 1.5, 1.5, "FD");
    doc.setFontSize(8.2); doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold"); doc.text("Evaluado/a:", 18, y + 6);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.label, 64), 39, y + 6);
    doc.setFont("helvetica", "bold"); doc.text("Evaluador/a:", 108, y + 6);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.evaluator, 62), 130, y + 6);
    doc.setFont("helvetica", "bold"); doc.text("Ámbito:", 18, y + 12.5);
    doc.setFont("helvetica", "normal"); doc.text(fit1(meta.scope, 64), 39, y + 12.5);
    doc.setFont("helvetica", "bold"); doc.text("Fecha / Calidad:", 108, y + 12.5);
    doc.setFont("helvetica", "normal"); doc.text(fit1(`${phq.fecha} · ${phq.valid ? "Conforme" : "Revisar"}`, 58), 134, y + 12.5);
    y += 23.5;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("I. PERFIL GRÁFICO DE SINTOMATOLOGÍA (ÚLTIMAS 2 SEMANAS)", 14, y);
    y += 4.5;

    function drawBar(title, score, mx, band, cut, extraTxt) {
      doc.setFillColor(255, 255, 255); doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
      doc.roundedRect(14, y, 182, 22, 2, 2, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.9); doc.setTextColor(...INK);
      doc.text(title, 18, y + 6.5);
      doc.setTextColor(...NAVY);
      doc.text(`${fmtEs(score, score % 1 ? 1 : 0)} / ${mx}  ·  ${band}`, 192, y + 6.5, { align: "right" });
      const bx = 18, by = y + 10.2, bw = 174, bh = 3.8, cPct = cut / mx;
      doc.setFillColor(187, 247, 208); doc.rect(bx, by, bw * (cPct * 0.5), bh, "F");
      doc.setFillColor(253, 230, 138); doc.rect(bx + bw * (cPct * 0.5), by, bw * (cPct * 0.5), bh, "F");
      doc.setFillColor(253, 186, 116); doc.rect(bx + bw * cPct, by, bw * (1 - cPct) * 0.45, bh, "F");
      doc.setFillColor(252, 165, 165); doc.rect(bx + bw * (cPct + (1 - cPct) * 0.45), by, bw * (1 - cPct) * 0.55, bh, "F");
      doc.setDrawColor(71, 85, 105); doc.setLineWidth(0.35);
      doc.line(bx + bw * cPct, by - 1.2, bx + bw * cPct, by + bh + 1.2);
      const px = bx + Math.min(1, Math.max(0, score / mx)) * bw;
      doc.setFillColor(...NAVY); doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.6);
      doc.circle(px, by + bh / 2, 2.3, "FD");
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...MUTED);
      doc.text(extraTxt, 18, y + 19.2);
      doc.text(`Corte orientativo >= ${cut}`, 192, y + 19.2, { align: "right" });
      y += 25;
    }

    if (phq.phq !== null) {
      const cw = PHQ_CW[Math.min(27, Math.max(0, Math.round(phq.phq)))] || [0, 0, 0, 50, 0];
      drawBar(phq.isPhq8 ? "PHQ-8 · Sintomatología depresiva" : "PHQ-9 · Sintomatología depresiva", phq.phq, phq.isPhq8 ? 24 : 27, phq.phqBand, 10, `Percentil General: P${cw[1]}  ·  PROMIS T: ${fmtEs(cw[3], 1)} (±${fmtEs(cw[4], 1)})`);
    }
    if (phq.gad !== null) {
      const cw = GAD_CW[Math.min(21, Math.max(0, Math.round(phq.gad)))] || [0, 0, 0, 50, 0];
      drawBar("GAD-7 · Sintomatología ansiosa", phq.gad, 21, phq.gadBand, 10, `Percentil General: P${cw[1]}  ·  PROMIS T: ${fmtEs(cw[3], 1)} (±${fmtEs(cw[4], 1)})`);
    }
    if (phq.ads !== null) {
      drawBar(phq.isPhq8 ? "PHQ-ADS-15 · Carga emocional combinada" : "PHQ-ADS-16 · Carga emocional combinada", phq.ads, phq.isPhq8 ? 45 : 48, phq.adsBand, 20, "Índice combinado de carga emocional depresiva y ansiosa.");
    }

    if (phq.item9Alert) {
      doc.setFillColor(255, 247, 237); doc.setDrawColor(194, 65, 12); doc.setLineWidth(0.4);
      doc.roundedRect(14, y, 182, 17, 2, 2, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.4); doc.setTextColor(124, 45, 18);
      doc.text(`PRIORIDAD CLÍNICA — Ítem 9 marcado (${phq.item9} / 3)`, 18, y + 5.8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.8);
      doc.text("Se requiere valoración directa de seguridad y acompañamiento. Líneas gratuitas 24/7: EC 171 opc. 6, ES 024, MX 800 911 2000, PE 113 opc. 5, CO 106, CL *4141, US 988.", 18, y + 10.8, { maxWidth: 174 });
      y += 20.5;
    }

    // Page 2: Item breakdown + signature
    doc.addPage();
    let y2 = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("II. DESGLOSE DE RESPUESTAS POR REACTIVO", 14, y2);
    y2 += 3;
    doc.autoTable({
      startY: y2, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.7, cellPadding: 1.9, textColor: INK, lineColor: LINE, lineWidth: 0.22 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: { 0: { cellWidth: 16, fontStyle: "bold" }, 1: { cellWidth: 106 }, 2: { cellWidth: 44 }, 3: { cellWidth: 16, halign: "center", fontStyle: "bold" } },
      head: [["Código", "Síntoma evaluado", "Respuesta", "Pts"]],
      body: phq.questions.map(q => [q.code, q.text, phq.answers[q.code] !== undefined ? OPT_LABELS[phq.answers[q.code]] : "—", phq.answers[q.code] !== undefined ? String(phq.answers[q.code]) : "—"])
    });
    y2 = doc.lastAutoTable.finalY + 9;
    if (opts.drawSignature && meta.includeSig && y2 < 245) {
      doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
      doc.line(22, y2 + 14, 88, y2 + 14);
      doc.line(120, y2 + 14, 186, y2 + 14);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...MUTED);
      doc.text(fit1(meta.evaluator, 66), 55, y2 + 18.5, { align: "center" });
      doc.text("Profesional responsable / Firma", 55, y2 + 22.5, { align: "center" });
      doc.text(phq.fecha, 153, y2 + 18.5, { align: "center" });
      doc.text("Fecha y registro", 153, y2 + 22.5, { align: "center" });
    }
  }

  function resolveMeta(study, wsDef) {
    const scopeMap = {
      clinica: "Clínico / Evaluación Psicológica",
      investigacion: "Académico / Investigación",
      tesis: "Académico / Investigación",
      organizaciones: "Organizacional / Bienestar",
      rrhh: "Organizacional / Bienestar",
      educacion: "Educativo / Docencia",
      educativo: "Educativo / Docencia",
      general: "Evaluación Psicológica"
    };
    let locDef = {};
    let lsLogo = "";
    try { locDef = JSON.parse(localStorage.getItem("bivec:report_defaults") || "{}") || {}; } catch (e) {}
    try { lsLogo = localStorage.getItem("bivec:report_logo_dataurl") || ""; } catch (e) {}
    const rDef = wsDef || locDef || {};
    const hasCloudEval = study.report_evaluator !== null && study.report_evaluator !== undefined;
    const hasCloudSig = study.report_include_sig !== null && study.report_include_sig !== undefined;
    const evaluator = hasCloudEval ? (study.report_evaluator || "Autoadministrado") : (rDef.evaluator || "Evaluador/a");
    const clinic = study.report_clinic_set ? (study.institution || "") : ((study.institution || "").trim() || rDef.clinic || "");
    const includeSig = hasCloudSig ? Boolean(study.report_include_sig) : (typeof rDef.includeSig === "boolean" ? rDef.includeSig : true);
    const logoUrl = (wsDef && wsDef.logo) || locDef.logo || lsLogo || "";
    return { evaluator, clinic, includeSig, logoUrl, scope: scopeMap[study.purpose] || "Evaluación Psicológica" };
  }

  function pairBatteryRows(bfRows, phqRows) {
    const order = [];
    const map = new Map();
    const getKey = (r, prefix) => {
      const raw = String(r.participant_code || "").trim();
      if (!raw || raw.toLowerCase() === "anónimo") return `__anon_${prefix}_${r.id}`;
      return raw.toLowerCase();
    };
    (bfRows || []).forEach(r => {
      const k = getKey(r, "bf");
      if (!map.has(k)) { map.set(k, { key: k, displayCode: String(r.participant_code || "").trim() || `ID-${r.id}`, bf: null, phq: null }); order.push(k); }
      map.get(k).bf = r;
    });
    (phqRows || []).forEach(r => {
      const k = getKey(r, "phq");
      if (!map.has(k)) { map.set(k, { key: k, displayCode: String(r.participant_code || "").trim() || `ID-${r.id}`, bf: null, phq: null }); order.push(k); }
      const entry = map.get(k);
      if (!entry.displayCode && r.participant_code) entry.displayCode = String(r.participant_code).trim();
      entry.phq = r; // latest chronological take wins if repeat measurements exist
    });
    return order.map(k => map.get(k));
  }

  function scoreVocRow(row) {
    let sj = null;
    try { sj = row.scores_json ? JSON.parse(row.scores_json) : null; } catch (e) {}
    const str = String(row.responses_120 || "");
    let sc = null;
    if (sj && sj.R != null && sj.C != null) {
      sc = { R: Number(sj.R), I: Number(sj.I), A: Number(sj.A), S: Number(sj.S), E: Number(sj.E), C: Number(sj.C) };
    } else if (/^[0-4]{30}$/.test(str)) {
      const a = str.split("").map(Number);
      const sumIdx = (idxs) => idxs.reduce((s, p) => s + a[p - 1], 0);
      sc = {
        R: sumIdx([1,7,13,19,25]), I: sumIdx([2,8,14,20,26]), A: sumIdx([3,9,15,21,27]),
        S: sumIdx([4,10,16,22,28]), E: sumIdx([5,11,17,23,29]), C: sumIdx([6,12,18,24,30])
      };
    } else {
      sc = { R: Number(row.t_n || 0), I: Number(row.t_e || 0), A: Number(row.t_o || 0), S: Number(row.t_a || 0), E: Number(row.t_c || 0), C: 0 };
    }
    const order = ["R", "I", "A", "S", "E", "C"];
    const names = { R: "Realista", I: "Investigativo", A: "Artístico", S: "Social", E: "Empresarial", C: "Convencional" };
    const ranked = order.slice().sort((a, b) => sc[b] - sc[a] || order.indexOf(a) - order.indexOf(b));
    const spread = sc[ranked[0]] - sc[ranked[5]];
    const code3 = (sj && sj.code3) || (spread <= 2 ? "INDIFERENCIADO" : ranked.slice(0, 3).join(""));
    return {
      scores: sc, ranked: ranked.map((k, i) => ({ rank: i + 1, code: k, name: names[k], score: sc[k], pct: Math.round((sc[k] / 20) * 100) })),
      code3, spread, valid: row.normative_tier !== "quarantine", date: fmtIsoDate(row.created_at)
    };
  }

  function scoreCbiRow(row) {
    let sj = null;
    try { sj = row.scores_json ? JSON.parse(row.scores_json) : null; } catch (e) {}
    const pb = sj && sj.PB != null ? Number(sj.PB) : (row.t_n != null && Number(row.t_n) >= 0 ? Number(row.t_n) : null);
    const wb = sj && sj.WB != null ? Number(sj.WB) : (row.t_e != null && Number(row.t_e) >= 0 ? Number(row.t_e) : null);
    const cb = sj && sj.CB != null ? Number(sj.CB) : (row.t_o != null && Number(row.t_o) >= 0 ? Number(row.t_o) : null);
    const band = (v) => v == null ? "No aplica" : (v >= 75 ? "Severo (≥ 75)" : (v >= 50 ? "Moderado (50–74)" : "Bajo (< 50)"));
    return {
      pb, wb, cb, pbBand: band(pb), wbBand: band(wb), cbBand: band(cb),
      alertPb75: pb != null && pb >= 75,
      valid: row.normative_tier !== "quarantine", date: fmtIsoDate(row.created_at)
    };
  }

  function renderVocIntoDoc(doc, vs, meta, opts = {}) {
    const M = 18;
    let y = 26;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...BRAND.navy);
    doc.text((opts.partPrefix ? opts.partPrefix + " · " : "") + "PERFIL VOCACIONAL DE HOLLAND (RIASEC · O*NET MINI-IP)", M, y);
    y += 6;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...BRAND.muted);
    doc.text(`Evaluado/a: ${meta.label || "Anónimo"}   |   Fecha: ${vs.date || "-"}   |   Código dominante: ${vs.code3} (D = ${vs.spread})`, M, y);
    y += 7;
    if (doc.autoTable) {
      doc.autoTable({
        startY: y, margin: { left: M, right: M },
        head: [["Orden", "Área RIASEC", "Puntaje (0–20)", "Porcentaje"]],
        body: vs.ranked.map(a => [`${a.rank}.°`, `${a.code} · ${a.name}`, `${a.score} / 20`, `${a.pct} %`]),
        styles: { font: "helvetica", fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: BRAND.navy, textColor: [255,255,255] },
        alternateRowStyles: { fillColor: BRAND.soft }
      });
      y = doc.lastAutoTable.finalY + 8;
    }
    doc.setFontSize(8.5); doc.setTextColor(...BRAND.muted);
    doc.text("Atribución: O*NET® Career Exploration Tools (USDOL/ETA, O*NET Tools Developer License). Protocolo BIVEC-MT-03.", M, y, { maxWidth: 174 });
    if (opts.drawSignature && meta.includeSig) {
      y += 14;
      doc.setDrawColor(...BRAND.line); doc.line(M, y, M + 70, y);
      doc.setFontSize(8.5); doc.text(meta.evaluator || "Profesional orientador/a", M, y + 4.5);
    }
  }

  function renderCbiIntoDoc(doc, cs, meta, opts = {}) {
    const M = 18;
    let y = 26;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...BRAND.navy);
    doc.text((opts.partPrefix ? opts.partPrefix + " · " : "") + "DESGASTE OCUPACIONAL — BURNOUT CBI-19 (0–100)", M, y);
    y += 6;
    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(...BRAND.muted);
    doc.text(`Evaluado/a: ${meta.label || "Anónimo"}   |   Fecha: ${cs.date || "-"}   |   Estado: ${cs.valid ? "Protocolo válido" : "Revisar validez"}`, M, y);
    y += 7;
    if (doc.autoTable) {
      doc.autoTable({
        startY: y, margin: { left: M, right: M },
        head: [["Subescala CBI-19", "Puntaje (0–100)", "Nivel orientativo"]],
        body: [
          ["PB · Desgaste Personal (6 ítems)", cs.pb != null ? cs.pb.toFixed(1).replace(".", ",") : "ND", cs.pbBand],
          ["WB · Desgaste Laboral (7 ítems, wb7 inv.)", cs.wb != null ? cs.wb.toFixed(1).replace(".", ",") : "ND", cs.wbBand],
          ["CB · Desgaste por Clientes (6 ítems)", cs.cb != null ? cs.cb.toFixed(1).replace(".", ",") : "Omitida", cs.cbBand]
        ],
        styles: { font: "helvetica", fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: BRAND.navy, textColor: [255,255,255] },
        alternateRowStyles: { fillColor: BRAND.soft }
      });
      y = doc.lastAutoTable.finalY + 8;
    }
    if (cs.alertPb75) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(153, 27, 27);
      doc.text("Alerta de cuidado: Desgaste Personal >= 75. Se recomienda entrevista confidencial y acompañamiento psicosocial.", M, y, { maxWidth: 174 });
      y += 7;
    }
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...BRAND.muted);
    doc.text("Instrumento: Copenhagen Burnout Inventory (Kristensen et al., 2005; Molinero Ruiz et al., 2013; BIVEC-MT-04 v2.0).", M, y, { maxWidth: 174 });
    if (opts.drawSignature && meta.includeSig) {
      y += 14;
      doc.setDrawColor(...BRAND.line); doc.line(M, y, M + 70, y);
      doc.setFontSize(8.5); doc.text(meta.evaluator || "Evaluador/a", M, y + 4.5);
    }
  }

  function classifyInst(instId) {
    const id = String(instId || "bf-es-1.3").toLowerCase();
    if (CLINICAL_IDS.has(id)) return "phq";
    if (id.indexOf("onet") !== -1 || id.indexOf("voc") !== -1) return "voc";
    if (id.indexOf("cbi") !== -1 || id.indexOf("burnout") !== -1) return "cbi";
    return "bf";
  }

  function scoreAnyRow(row, instId) {
    if (!row) return null;
    const kind = classifyInst(instId);
    if (kind === "phq") return { kind, data: scorePhqRow(row, instId) };
    if (kind === "voc") return { kind, data: scoreVocRow(row) };
    if (kind === "cbi") return { kind, data: scoreCbiRow(row) };
    const bf = scoreBigFiveRow(row);
    return bf ? { kind: "bf", data: bf } : null;
  }

  function renderAnyIntoDoc(doc, scored, meta, opts) {
    if (!scored || !scored.data) return;
    if (scored.kind === "phq") renderPhqIntoDoc(doc, scored.data, meta, opts);
    else if (scored.kind === "voc") renderVocIntoDoc(doc, scored.data, meta, opts);
    else if (scored.kind === "cbi") renderCbiIntoDoc(doc, scored.data, meta, opts);
    else renderBigFiveIntoDoc(doc, scored.data, meta, opts);
  }

  function labelForKind(kind) {
    if (kind === "phq") return { slug: "PHQ9_GAD7", title: "PHQ-9 / GAD-7", hdr: "INFORME DE CRIBADO · PHQ-9 Y GAD-7" };
    if (kind === "voc") return { slug: "Vocacional_RIASEC", title: "Vocacional (Holland)", hdr: "INFORME VOCACIONAL · HOLLAND RIASEC" };
    if (kind === "cbi") return { slug: "Burnout_CBI19", title: "Burnout (CBI-19)", hdr: "INFORME DE BURNOUT · CBI-19" };
    return { slug: "BigFive", title: "Big Five", hdr: "INFORME DE PERSONALIDAD · BIG FIVE (BF-ES)" };
  }

  async function generateBatteryZip({ apiBase, studyCode, authToken, layout = "merged", onProgress, onToast }) {
    await ensureLibs(true);
    if (!global.JSZip || !global.jspdf?.jsPDF) throw new Error("No se pudieron cargar las herramientas de PDF/ZIP.");
    if (onProgress) onProgress("Descargando datos de ambos tests...");
    const r = await fetch(`${apiBase}/api/studies/${encodeURIComponent(studyCode)}/export?include_partner=1`, {
      headers: { "Authorization": `Bearer ${authToken}` },
      cache: "no-store"
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo cargar el estudio.");

    const primarySt = d.study || {};
    const partner = d.partner || null;
    const ent = d.entitlements || {};
    const wsDef = d.workspace_defaults || null;
    const isPro = Boolean(ent.zip_bulk || primarySt.tier === "pro" || primarySt.tier === "study_pass" || wsDef?.plan === "pro");
    const metaBase = resolveMeta(primarySt, wsDef);

    const inst1Id = primarySt.instrument_id || "bf-es-1.3";
    const inst2Id = partner?.study?.instrument_id || "";
    const kind1 = classifyInst(inst1Id);
    const kind2 = inst2Id ? classifyInst(inst2Id) : "";
    const lbl1 = labelForKind(kind1);
    const lbl2 = kind2 ? labelForKind(kind2) : null;

    const paired = pairBatteryRows(d.rows || [], partner?.rows || []);
    if (!paired.length) throw new Error("Aún no hay respuestas para exportar.");

    const limit = isPro ? paired.length : Math.min(5, paired.length);
    const subset = paired.slice(0, limit);
    const zip = new global.JSZip();
    const { jsPDF } = global.jspdf;
    const usedNames = new Map();
    const roster = global.BivecLocalRoster || null;
    const hasRoster = Boolean(roster && typeof roster.count === "function" && roster.count() > 0);
    const csvLines = [
      [
        ...(hasRoster ? ["Nombre_Local"] : []),
        "Codigo_Participante", "Estado_Bateria",
        `Fecha_${lbl1.slug}`, `Resumen_${lbl1.slug}`,
        ...(lbl2 ? [`Fecha_${lbl2.slug}`, `Resumen_${lbl2.slug}`] : []),
        "Alerta_Clinica_o_PB75", "Archivo_PDF"
      ].join(",")
    ];

    function summarizeScored(sc) {
      if (!sc || !sc.data) return "";
      if (sc.kind === "bf") return sc.data.domains.map(x => `${x.code}=${Math.round(x.t)}`).join(" ");
      if (sc.kind === "phq") return `PHQ=${sc.data.phq ?? "-"} GAD=${sc.data.gad ?? "-"}`;
      if (sc.kind === "voc") return `${sc.data.code3} (R${sc.data.scores.R}-I${sc.data.scores.I}-A${sc.data.scores.A}-S${sc.data.scores.S}-E${sc.data.scores.E}-C${sc.data.scores.C})`;
      if (sc.kind === "cbi") return `PB=${sc.data.pb ?? "-"} WB=${sc.data.wb ?? "-"} CB=${sc.data.cb ?? "-"}`;
      return "";
    }

    let alertCount = 0;
    const uniqueName = (pathStr) => {
      const n = (usedNames.get(pathStr) || 0) + 1;
      usedNames.set(pathStr, n);
      return n > 1 ? pathStr.replace(/\.pdf$/i, `_${n}.pdf`) : pathStr;
    };

    for (let i = 0; i < subset.length; i++) {
      if (i > 0 && i % 4 === 0) await new Promise(r => setTimeout(r, 0));
      if (onProgress) onProgress(`Generando informe ${i + 1} de ${subset.length}...`);
      const item = subset[i];
      const realName = hasRoster ? roster.getName(item.displayCode) : "";
      const safeId = realName
        ? `${safeFileCode(realName, "Persona")}_${safeFileCode(item.displayCode, `P${i + 1}`)}`
        : safeFileCode(item.displayCode, `P${i + 1}`);
      const sc1 = item.bf ? scoreAnyRow(item.bf, inst1Id) : null;
      const sc2 = (item.phq && inst2Id) ? scoreAnyRow(item.phq, inst2Id) : null;
      const hasAlert = Boolean((sc1?.kind === "phq" && sc1.data.item9Alert) || (sc2?.kind === "phq" && sc2.data.item9Alert) || (sc1?.kind === "cbi" && sc1.data.alertPb75) || (sc2?.kind === "cbi" && sc2.data.alertPb75));
      if (hasAlert) alertCount++;
      const meta = { ...metaBase, label: realName ? `${realName} (${item.displayCode})` : item.displayCode };
      const statusTxt = (sc1 && sc2) ? "Completa (2 tests)" : (sc1 ? `Solo ${lbl1.title}` : `Solo ${lbl2 ? lbl2.title : "Parte 2"}`);
      const filesForRow = [];

      if (layout === "folders") {
        if (sc1) {
          const doc = new jsPDF({ unit: "mm", format: "a4" });
          renderAnyIntoDoc(doc, sc1, meta, { drawSignature: true });
          stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: lbl1.hdr, footerDefault: `Informe ${lbl1.title} · Uso profesional` });
          const fn = uniqueName(`01_${lbl1.slug}/${safeId}_${lbl1.slug}.pdf`);
          zip.file(fn, doc.output("arraybuffer"));
          filesForRow.push(fn);
        }
        if (sc2 && lbl2) {
          const doc = new jsPDF({ unit: "mm", format: "a4" });
          renderAnyIntoDoc(doc, sc2, meta, { drawSignature: true });
          stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: lbl2.hdr, footerDefault: `Informe ${lbl2.title} · Uso profesional` });
          const fn = uniqueName(`02_${lbl2.slug}/${safeId}_${lbl2.slug}.pdf`);
          zip.file(fn, doc.output("arraybuffer"));
          filesForRow.push(fn);
        }
      } else {
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        if (sc1 && sc2 && lbl2) {
          renderAnyIntoDoc(doc, sc1, meta, { partPrefix: "PARTE 1", drawSignature: false });
          doc.addPage();
          renderAnyIntoDoc(doc, sc2, meta, { partPrefix: "PARTE 2", drawSignature: true });
          stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: `INFORME INTEGRADO · ${lbl1.title.toUpperCase()} + ${lbl2.title.toUpperCase()}`, footerDefault: "Informe psicométrico integrado · Uso profesional" });
          const fn = uniqueName(`${safeId}_Informe_Completo.pdf`);
          zip.file(fn, doc.output("arraybuffer"));
          filesForRow.push(fn);
        } else if (sc1) {
          renderAnyIntoDoc(doc, sc1, meta, { drawSignature: true });
          stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: lbl1.hdr, footerDefault: `Informe ${lbl1.title} · Uso profesional` });
          const fn = uniqueName(`${safeId}_Solo_${lbl1.slug}.pdf`);
          zip.file(fn, doc.output("arraybuffer"));
          filesForRow.push(fn);
        } else if (sc2 && lbl2) {
          renderAnyIntoDoc(doc, sc2, meta, { drawSignature: true });
          stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: lbl2.hdr, footerDefault: `Informe ${lbl2.title} · Uso profesional` });
          const fn = uniqueName(`${safeId}_Solo_${lbl2.slug}.pdf`);
          zip.file(fn, doc.output("arraybuffer"));
          filesForRow.push(fn);
        }
      }

      csvLines.push([
        ...(hasRoster ? [realName || ""] : []),
        item.displayCode,
        statusTxt,
        item.bf ? fmtIsoDate(item.bf.created_at) : "",
        summarizeScored(sc1),
        ...(lbl2 ? [item.phq ? fmtIsoDate(item.phq.created_at) : "", summarizeScored(sc2)] : []),
        hasAlert ? "SI" : "NO",
        filesForRow.join(" | ")
      ].map(csvCell).join(","));
    }

    zip.file("00_Resumen_Grupo.csv", "\uFEFF" + csvLines.join("\r\n"));
    if (!isPro && paired.length > 5) {
      zip.file("LEEME_AMPLIAR_CUPO_PRO.txt",
        `BIVEC Open Lab — Muestra gratuita de descarga masiva (.zip)\r\n` +
        `Estudio: ${studyCode}\r\n` +
        `Incluye las primeras 5 personas de ${paired.length} evaluadas + 00_Resumen_Grupo.csv.\r\n` +
        `Para desbloquear las ${paired.length} personas completas sin marca BIVEC:\r\n` +
        `https://somosbivec.com/instituciones/?plan=evento_pro&estudio=${encodeURIComponent(studyCode)}#planes\r\n`
      );
    }

    if (onProgress) onProgress("Empaquetando archivo .zip...");
    const blob = await zip.generateAsync({ type: "blob", compression: "STORE" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `BIVEC_${safeFileCode(studyCode, "Grupo")}_${layout === "folders" ? "2Carpetas" : "Informes_Unidos"}.zip`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 450);

    if (onToast) {
      onToast(
        !isPro && paired.length > 5
          ? `Muestra de 5 personas descargada (+ 00_Resumen_Grupo.csv)`
          : `ZIP descargado (${subset.length} personas + 00_Resumen_Grupo.csv)`
      );
    }
    return { count: subset.length, totalPeople: paired.length, isSample: !isPro && paired.length > 5, alertCount };
  }

  async function downloadSingleCombinedPdf({ apiBase, studyCode, authToken, participantCode, onToast }) {
    await ensureLibs(false);
    const r = await fetch(`${apiBase}/api/studies/${encodeURIComponent(studyCode)}/export?include_partner=1`, {
      headers: { "Authorization": `Bearer ${authToken}` },
      cache: "no-store"
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.error || "No se pudieron cargar los datos de ambos tests.");
    const primarySt = d.study || {};
    const partner = d.partner || null;
    if (!partner) throw new Error("Esta evaluación no tiene un segundo test vinculado.");
    const ent = d.entitlements || {};
    const wsDef = d.workspace_defaults || null;
    const isPro = Boolean(ent.zip_bulk || primarySt.tier === "pro" || primarySt.tier === "study_pass" || wsDef?.plan === "pro");
    const inst1Id = primarySt.instrument_id || "bf-es-1.3";
    const inst2Id = partner.study?.instrument_id || "phq-gad-es-1.0";
    const lbl1 = labelForKind(classifyInst(inst1Id));
    const lbl2 = labelForKind(classifyInst(inst2Id));

    const normTarget = String(participantCode || "").trim().toLowerCase();
    const findMatch = (rows) => {
      if (!rows || !rows.length) return null;
      if (normTarget) {
        const hit = [...rows].reverse().find(x => String(x.participant_code || "").trim().toLowerCase() === normTarget);
        if (hit) return hit;
      }
      return rows[rows.length - 1];
    };
    const row1 = findMatch(d.rows || []);
    const row2 = findMatch(partner.rows || []);
    if (!row1 || !row2) throw new Error("Aún falta completar una de las dos partes para generar el PDF unido.");

    const sc1 = scoreAnyRow(row1, inst1Id);
    const sc2 = scoreAnyRow(row2, inst2Id);
    if (!sc1 || !sc2) throw new Error("No se pudieron interpretar los vectores de esta batería.");

    const meta = { ...resolveMeta(primarySt, wsDef), label: participantCode || row1.participant_code || row2.participant_code || "Evaluado/a" };
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    renderAnyIntoDoc(doc, sc1, meta, { partPrefix: "PARTE 1", drawSignature: false });
    doc.addPage();
    renderAnyIntoDoc(doc, sc2, meta, { partPrefix: "PARTE 2", drawSignature: true });
    stampHeadersFooters(doc, { clinic: meta.clinic, isPro, logoUrl: meta.logoUrl, headerTitle: `INFORME INTEGRADO · ${lbl1.title.toUpperCase()} + ${lbl2.title.toUpperCase()}`, footerDefault: "Informe psicométrico integrado · Uso profesional" });
    doc.save(`${safeFileCode(meta.label, "Persona")}_Informe_Completo.pdf`);
    if (onToast) onToast(`PDF integrado (${lbl1.title} + ${lbl2.title}) descargado`);
  }

  async function generateEvolutionPdf({ study, longitudinal, evaluator, clinic, includeSig, isPro, logoUrl, label, previewCb }) {
    await ensureLibs(false);
    if (!longitudinal || !Array.isArray(longitudinal.points) || longitudinal.points.length < 2) {
      throw new Error("Se necesitan al menos 2 mediciones (T1 y T2) para generar el Informe de Evolución.");
    }
    const { jsPDF } = global.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pts = longitudinal.points;
    const first = pts[0], last = pts[pts.length - 1];
    const chg = longitudinal.change_baseline || {};
    const fit1 = (t, w) => (doc.splitTextToSize(String(t || ""), w)[0] || "");
    const hasPhq = pts.some(p => p.phq !== null);
    const hasGad = pts.some(p => p.gad !== null);
    const isPhq8 = (longitudinal.instrument_id || study?.instrument_id) === "phq8-gad7-es-1.0";

    let y = 19;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
    doc.text(`INFORME DE EVOLUCIÓN LONGITUDINAL (T1 – T${pts.length})`, 14, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.4); doc.setTextColor(...MUTED);
    doc.text("Seguimiento clínico PHQ-9 / GAD-7 · Cambio mínimo relevante (MCID >= 20 %) e Índice de Cambio Confiable (RCI 95 % IRT-EAP)", 14, y);
    y += 4.2;

    doc.setFillColor(...SOFT); doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
    doc.roundedRect(14, y, 182, 17, 1.5, 1.5, "FD");
    doc.setFontSize(8.1); doc.setTextColor(...INK);
    doc.setFont("helvetica", "bold"); doc.text("Evaluado/a:", 18, y + 5.8);
    doc.setFont("helvetica", "normal"); doc.text(fit1(label || last.participant_code || "Código anónimo", 64), 39, y + 5.8);
    doc.setFont("helvetica", "bold"); doc.text("Evaluador/a:", 108, y + 5.8);
    doc.setFont("helvetica", "normal"); doc.text(fit1(evaluator || "Evaluador/a", 62), 130, y + 5.8);
    doc.setFont("helvetica", "bold"); doc.text("Ventana:", 18, y + 12);
    doc.setFont("helvetica", "normal"); doc.text(fit1(`${fmtDate(first.created_at)} a ${fmtDate(last.created_at)} (${chg.days_between ?? 0} días)`, 64), 39, y + 12);
    doc.setFont("helvetica", "bold"); doc.text("Mediciones:", 108, y + 12);
    doc.setFont("helvetica", "normal"); doc.text(`${pts.length} tomas registradas`, 130, y + 12);
    y += 22.5;

    // Vector Evolution Chart
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("I. CURVA DE EVOLUCIÓN SINTOMÁTICA", 14, y);
    y += 3.5;
    const cx = 24, cy = y + 3, cw = 166, ch = 46;
    const maxY = isPhq8 ? 24 : 27;
    doc.setFillColor(255, 255, 255); doc.setDrawColor(...LINE); doc.setLineWidth(0.3);
    doc.roundedRect(14, y, 182, ch + 14, 1.8, 1.8, "FD");

    // Horizontal gridlines & y-axis labels
    [0, 5, 10, 15, 20, maxY].forEach(val => {
      const py = cy + ch - (val / maxY) * ch;
      if (val === 10) {
        doc.setDrawColor(180, 83, 9); doc.setLineWidth(0.35);
        if (typeof doc.setLineDashPattern === "function") doc.setLineDashPattern([2, 1.5], 0);
        doc.line(cx, py, cx + cw, py);
        if (typeof doc.setLineDashPattern === "function") doc.setLineDashPattern([], 0);
      } else {
        doc.setDrawColor(232, 237, 243); doc.setLineWidth(0.2);
        doc.line(cx, py, cx + cw, py);
      }
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.8); doc.setTextColor(...MUTED);
      doc.text(String(val), cx - 2.5, py + 1.2, { align: "right" });
    });

    const xFor = (idx) => pts.length === 1 ? cx + cw / 2 : cx + (idx / (pts.length - 1)) * cw;
    const yFor = (v) => cy + ch - (Math.max(0, Math.min(maxY, v)) / maxY) * ch;

    function drawSeries(key, rgb, yOff) {
      const validPts = pts.map((p, i) => ({ x: xFor(i), y: p[key] !== null ? yFor(p[key]) : null, v: p[key], alert: p.item9_alert })).filter(p => p.y !== null);
      if (!validPts.length) return;
      doc.setDrawColor(...rgb); doc.setLineWidth(0.75);
      for (let i = 1; i < validPts.length; i++) {
        doc.line(validPts[i - 1].x, validPts[i - 1].y, validPts[i].x, validPts[i].y);
      }
      validPts.forEach(p => {
        doc.setFillColor(...rgb); doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.45);
        doc.circle(p.x, p.y, 1.8, "FD");
        if (key === "phq" && p.alert) {
          doc.setDrawColor(185, 28, 28); doc.setLineWidth(0.5);
          doc.circle(p.x, p.y, 3.0, "S");
        }
        doc.setFont("helvetica", "bold"); doc.setFontSize(7.1); doc.setTextColor(...rgb);
        doc.text(fmtEs(p.v, p.v % 1 ? 1 : 0), p.x, p.y + yOff, { align: "center" });
      });
    }
    if (hasPhq) drawSeries("phq", NAVY, -3.2);
    if (hasGad) drawSeries("gad", TEAL, 5.2);

    // X-axis labels
    pts.forEach((p, i) => {
      doc.setFont("helvetica", "normal"); doc.setFontSize(6.9); doc.setTextColor(...MUTED);
      doc.text(`T${p.t_index} (${fmtDate(p.created_at).slice(0, 5)})`, xFor(i), cy + ch + 5.5, { align: "center" });
    });
    // Legend
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.1);
    let lx = 20;
    if (hasPhq) { doc.setTextColor(...NAVY); doc.text(`● ${isPhq8 ? "PHQ-8" : "PHQ-9"} (Depresión)`, lx, cy + ch + 10.2); lx += 40; }
    if (hasGad) { doc.setTextColor(...TEAL); doc.text("● GAD-7 (Ansiedad)", lx, cy + ch + 10.2); lx += 36; }
    doc.setTextColor(180, 83, 9); doc.text("--- Umbral clínico (10)", lx, cy + ch + 10.2);
    y += ch + 20;

    // Psychometric Change Table (Baseline T1 -> Tn)
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text(`II. ANÁLISIS PSICOMÉTRICO DE CAMBIO (T1 → T${pts.length})`, 14, y);
    y += 2.5;
    const chgRows = [];
    if (chg.phq) {
      const c = chg.phq;
      chgRows.push([
        isPhq8 ? "Depresión (PHQ-8)" : "Depresión (PHQ-9)",
        `${c.t1} → ${c.t2}`,
        `${c.delta_raw > 0 ? "+" : ""}${c.delta_raw} pts`,
        c.pct_reduction !== null ? `${fmtEs(c.pct_reduction, 1)} %` : "—",
        c.z_rci_irt !== null ? fmtEs(c.z_rci_irt, 2) : "—",
        c.verdict_es
      ]);
    }
    if (chg.gad) {
      const c = chg.gad;
      chgRows.push([
        "Ansiedad (GAD-7)",
        `${c.t1} → ${c.t2}`,
        `${c.delta_raw > 0 ? "+" : ""}${c.delta_raw} pts`,
        c.pct_reduction !== null ? `${fmtEs(c.pct_reduction, 1)} %` : "—",
        c.z_rci_irt !== null ? fmtEs(c.z_rci_irt, 2) : "—",
        c.verdict_es
      ]);
    }
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.7, cellPadding: 2.1, textColor: INK, lineColor: LINE, lineWidth: 0.25 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      columnStyles: { 0: { cellWidth: 32, fontStyle: "bold" }, 1: { cellWidth: 18, halign: "center" }, 2: { cellWidth: 18, halign: "center" }, 3: { cellWidth: 18, halign: "center" }, 4: { cellWidth: 16, halign: "center" }, 5: { cellWidth: 80 } },
      head: [["Escala", "T1 → Tn", "Cambio", "Reducc. %", "RCI (z)", "Interpretación psicométrica"]],
      body: chgRows.length ? chgRows : [["—", "—", "—", "—", "—", "Sin escalas comparables"]]
    });
    y = doc.lastAutoTable.finalY + 6;

    // Session-by-session table (up to last 8 takes on 1 page)
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...NAVY);
    doc.text("III. HISTORIAL POR MEDICIÓN", 14, y);
    y += 2.5;
    const shownPts = pts.slice(-8);
    doc.autoTable({
      startY: y, margin: { left: 14, right: 14 }, theme: "grid",
      styles: { font: "helvetica", fontSize: 7.5, cellPadding: 1.8, textColor: INK, lineColor: LINE, lineWidth: 0.22 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: SOFT },
      head: [["Toma", "Fecha", isPhq8 ? "PHQ-8" : "PHQ-9", "GAD-7", "PHQ-ADS", "Ítem 9", "Calidad"]],
      body: shownPts.map(p => [
        `T${p.t_index}`,
        fmtDate(p.created_at),
        p.phq !== null ? `${fmtEs(p.phq, p.phq % 1 ? 1 : 0)} (${phqBand(p.phq, isPhq8)})` : "—",
        p.gad !== null ? `${fmtEs(p.gad, p.gad % 1 ? 1 : 0)} (${gadBand(p.gad)})` : "—",
        p.ads !== null ? fmtEs(p.ads, p.ads % 1 ? 1 : 0) : "—",
        isPhq8 ? "N/A" : (p.item9 !== null ? (p.item9_alert ? `Alerta (${p.item9}/3)` : "0") : "—"),
        p.valid ? "Conforme" : "Revisar"
      ])
    });
    y = doc.lastAutoTable.finalY + 5;

    if (chg.shrout_warning) {
      doc.setFillColor(255, 251, 235); doc.setDrawColor(217, 119, 6); doc.setLineWidth(0.3);
      doc.roundedRect(14, y, 182, 11, 1.5, 1.5, "FD");
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(146, 64, 14);
      doc.text("Nota metodológica (efecto de elevación inicial): pasaron <= 7 días entre tomas; pequeños descensos tempranos pueden reflejar habituación al cuestionario. Interpretar junto a la entrevista clínica.", 17, y + 4.8, { maxWidth: 176 });
      y += 14;
    }

    if (last.item9_alert) {
      doc.setFillColor(255, 247, 237); doc.setDrawColor(194, 65, 12); doc.setLineWidth(0.35);
      doc.roundedRect(14, y, 182, 11, 1.5, 1.5, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(124, 45, 18);
      doc.text(`PRIORIDAD CLÍNICA EN T${last.t_index}: Ítem 9 positivo (${last.item9}/3). Confirmar valoración directa de seguridad y plan de apoyo.`, 17, y + 6.5, { maxWidth: 176 });
      y += 14;
    }

    if (includeSig && y < 252) {
      doc.setDrawColor(...LINE); doc.setLineWidth(0.35);
      doc.line(22, y + 14, 88, y + 14);
      doc.line(120, y + 14, 186, y + 14);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...MUTED);
      doc.text(fit1(evaluator || "Evaluador/a", 66), 55, y + 18.2, { align: "center" });
      doc.text("Profesional responsable / Firma", 55, y + 22, { align: "center" });
      doc.text(fmtDate(last.created_at), 153, y + 18.2, { align: "center" });
      doc.text("Fecha de emisión", 153, y + 22, { align: "center" });
    }

    stampHeadersFooters(doc, {
      clinic,
      isPro,
      logoUrl,
      headerTitle: "INFORME DE EVOLUCIÓN · PHQ-9 / GAD-7",
      footerDefault: "Informe de evolución clínica · Uso profesional"
    });
    const fname = `Evolucion_${safeFileCode(label || last.participant_code, "Paciente")}_T1_T${pts.length}.pdf`;
    if (typeof previewCb === "function") {
      previewCb(doc, fname, `Vista previa · Evolución T1–T${pts.length} (1 página)`);
    } else {
      doc.save(fname);
    }
    return { doc, fileName: fname };
  }

  function injectZipModalStyles() {
    if (document.getElementById("bbz-styles")) return;
    const s = document.createElement("style");
    s.id = "bbz-styles";
    s.textContent = `
      .bbz-bg{position:fixed;inset:0;background:rgba(15,23,42,.52);backdrop-filter:blur(3px);z-index:9990;display:none;align-items:center;justify-content:center;padding:1rem;}
      .bbz-bg.open{display:flex;}
      .bbz-card{width:100%;max-width:440px;background:#fff;border:1px solid #E2E8F0;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.22);padding:1.3rem 1.35rem;color:#0F172A;font-family:inherit;}
      .bbz-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.5rem;}
      .bbz-top h3{margin:0;font-size:1.03rem;font-weight:700;color:#0F172A;}
      .bbz-x{background:none;border:none;color:#64748B;cursor:pointer;width:32px;height:32px;border-radius:8px;font-size:1.25rem;display:inline-flex;align-items:center;justify-content:center;}
      .bbz-x:hover{background:#F1F5F9;color:#0F172A;}
      .bbz-opt{display:flex;align-items:flex-start;gap:.65rem;padding:.75rem .8rem;border:1.5px solid #E2E8F0;border-radius:11px;background:#fff;cursor:pointer;margin-bottom:.55rem;transition:border-color .14s,background .14s;}
      .bbz-opt.sel{border-color:#142B47;background:#F8FAFC;}
      .bbz-opt input{margin:.18rem 0 0;accent-color:#142B47;flex-shrink:0;}
      .bbz-opt strong{display:block;font-size:.85rem;color:#0F172A;margin-bottom:.15rem;}
      .bbz-opt span{display:block;font-size:.76rem;color:#64748B;line-height:1.42;}
      .bbz-tag{display:inline-block;font-size:.67rem;font-weight:700;padding:.08rem .42rem;border-radius:999px;background:#ECFDF5;color:#0F766E;margin-left:.35rem;vertical-align:middle;}
      .bbz-prog{font-size:.79rem;color:#142B47;font-weight:600;text-align:center;min-height:1.2rem;margin:.35rem 0 .65rem;}
      .bbz-btn{width:100%;min-height:44px;border-radius:10px;border:1px solid #142B47;background:#142B47;color:#fff;font:inherit;font-size:.87rem;font-weight:600;cursor:pointer;}
      .bbz-btn:hover{background:#0F2138;}
      .bbz-btn:disabled{opacity:.65;cursor:wait;}
      @media(max-width:600px){.bbz-bg{padding:0;align-items:flex-end;}.bbz-card{border-radius:18px 18px 0 0;max-width:100%;}}
    `;
    document.head.appendChild(s);
  }

  function openBatteryZipModal(cfg) {
    injectZipModalStyles();
    let bg = document.getElementById("bivecBatZipModal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "bivecBatZipModal";
      bg.className = "bbz-bg";
      bg.setAttribute("role", "dialog");
      bg.setAttribute("aria-modal", "true");
      bg.innerHTML = `<div class="bbz-card" id="bivecBatZipCard"></div>`;
      bg.addEventListener("click", (e) => { if (e.target === bg && !bg.dataset.busy) closeZipModal(false); });
      document.body.appendChild(bg);
    }
    if (!global.__bbzBackBound) {
      global.__bbzBackBound = true;
      global.addEventListener("popstate", (ev) => {
        if (global.__bbzHistIgnore) {
          global.__bbzHistIgnore = false;
          if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
          return;
        }
        const m = document.getElementById("bivecBatZipModal");
        if (m && m.classList.contains("open") && !m.dataset.busy) {
          closeZipModal(true);
          if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        }
      }, true);
      document.addEventListener("keydown", (ev) => {
        const m = document.getElementById("bivecBatZipModal");
        if (ev.key === "Escape" && m && m.classList.contains("open") && !m.dataset.busy) {
          closeZipModal(false);
          if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        }
      }, true);
    }
    function closeZipModal(fromPop) {
      const m = document.getElementById("bivecBatZipModal");
      if (m) m.classList.remove("open");
      if (!fromPop && global.__bbzHistPushed) {
        global.__bbzHistPushed = false;
        if (history.state && history.state.bbzModal) {
          global.__bbzHistIgnore = true;
          try { history.back(); } catch (e) { global.__bbzHistIgnore = false; }
        }
      } else {
        global.__bbzHistPushed = false;
      }
    }
    const card = document.getElementById("bivecBatZipCard");
    let chosenLayout = "merged";
    const render = () => {
      card.innerHTML = `
        <div class="bbz-top">
          <h3>Descargar informes de ambos tests (.zip)</h3>
          <button type="button" class="bbz-x" id="bbzCloseBtn" aria-label="Cerrar">&times;</button>
        </div>
        <p style="margin:0 0 .85rem;font-size:.8rem;color:#64748B;line-height:1.45;">
          El archivo se arma directo en tu dispositivo e incluye siempre <strong>00_Resumen_Grupo.csv</strong> con puntajes emparejados y alertas.
        </p>
        <label class="bbz-opt ${chosenLayout === "merged" ? "sel" : ""}" data-lay="merged">
          <input type="radio" name="bbzLayout" value="merged" ${chosenLayout === "merged" ? "checked" : ""}>
          <div>
            <strong>1 PDF unido por persona <span class="bbz-tag">Recomendado</span></strong>
            <span>Un solo archivo por evaluado con Big Five + Depresión/Ansiedad seguidos (<code>CODIGO_Informe_Completo.pdf</code>).</span>
          </div>
        </label>
        <label class="bbz-opt ${chosenLayout === "folders" ? "sel" : ""}" data-lay="folders">
          <input type="radio" name="bbzLayout" value="folders" ${chosenLayout === "folders" ? "checked" : ""}>
          <div>
            <strong>2 carpetas separadas por test</strong>
            <span>Carpeta <code>01_Big_Five/</code> y carpeta <code>02_PHQ9_GAD7/</code> por separado (útil para colegios o RR.HH.).</span>
          </div>
        </label>
        ${global.BivecLocalRoster ? (() => {
          const rn = global.BivecLocalRoster.count();
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;background:${rn ? "#ECFDF5" : "#F8FAFC"};border:1px solid ${rn ? "#A7F3D0" : "#E2E8F0"};border-radius:9px;padding:.52rem .72rem;font-size:.75rem;margin-bottom:.6rem;color:${rn ? "#065F46" : "#334155"};">
            <span>${rn ? `<strong>Lista privada activa (${rn}):</strong> los PDFs saldrán con nombres reales.` : "<strong>¿Tienes lista de nombres en Excel?</strong> Cárgala aquí solo en tu navegador."}</span>
            <button type="button" id="bbzRosterBtn" style="border:1px solid #CBD5E1;background:#fff;color:#142B47;border-radius:7px;padding:.35rem .65rem;min-height:36px;font:inherit;font-size:.75rem;font-weight:600;cursor:pointer;white-space:nowrap;">${rn ? "Cambiar" : "Cargar .xlsx"}</button>
          </div>`;
        })() : ""}
        ${(!cfg.isPro && Number(cfg.totalN || 0) > 5) ? `<div style="background:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;border-radius:9px;padding:.55rem .7rem;font-size:.75rem;margin-bottom:.6rem;line-height:1.45;">Modo muestra gratuita: incluirá hasta <strong>5 personas</strong>. <button type="button" id="bbzUpgradeInline" style="border:none;background:none;padding:0;color:#142B47;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;">Desbloquear todas ($29 USD)</button></div>` : ""}
        <div id="bbzProg" class="bbz-prog"></div>
        <button type="button" id="bbzGoBtn" class="bbz-btn">${(!cfg.isPro && Number(cfg.totalN || 0) > 5) ? "Descargar muestra (5 personas .zip)" : "Generar y descargar .zip"}</button>
      `;
      card.querySelectorAll(".bbz-opt").forEach(el => {
        el.onclick = () => {
          if (bg.dataset.busy) return;
          chosenLayout = el.dataset.lay;
          render();
        };
      });
      const rBtn = document.getElementById("bbzRosterBtn");
      if (rBtn && global.BivecLocalRoster) {
        rBtn.onclick = () => {
          if (bg.dataset.busy) return;
          global.BivecLocalRoster.openLoadModal({ studyCode: cfg.studyCode, onLoaded: () => render() });
        };
      }
      const cl = document.getElementById("bbzCloseBtn");
      if (cl) cl.onclick = () => { if (!bg.dataset.busy) closeZipModal(false); };
      const up = document.getElementById("bbzUpgradeInline");
      if (up && typeof cfg.onUpgrade === "function") {
        up.onclick = () => { closeZipModal(true); cfg.onUpgrade(); };
      }
      const go = document.getElementById("bbzGoBtn");
      if (go) {
        go.onclick = async () => {
          bg.dataset.busy = "1";
          go.disabled = true;
          const prog = document.getElementById("bbzProg");
          try {
            const out = await generateBatteryZip({
              apiBase: cfg.apiBase,
              studyCode: cfg.studyCode,
              authToken: cfg.authToken,
              layout: chosenLayout,
              onProgress: (txt) => { if (prog) prog.textContent = txt; },
              onToast: cfg.onToast
            });
            bg.classList.remove("open");
            if (typeof cfg.onDone === "function") cfg.onDone(out);
          } catch (e) {
            if (prog) prog.textContent = "";
            if (cfg.onToast) cfg.onToast(e.message || "Error al generar el ZIP.", true);
          } finally {
            delete bg.dataset.busy;
            go.disabled = false;
          }
        };
      }
    };
    render();
    bg.classList.add("open");
    if (!global.__bbzHistPushed) {
      try { history.pushState({ bbzModal: true }, ""); global.__bbzHistPushed = true; } catch (e) {}
    }
  }

  global.BivecBatteryZip = {
    openBatteryZipModal,
    generateBatteryZip,
    downloadSingleCombinedPdf,
    generateEvolutionPdf
  };
})(window);

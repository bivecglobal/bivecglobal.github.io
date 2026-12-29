/**
 * Voluntariado 4, "¿Se ve el faro en tu país?": reglas de datos, sin base de datos, para poder probarlas solas.
 * Se guarda en mirada_answers con q = cr_core | cr_bar | cr_exp | cr_ctrl, item_id = "<ISO>:<clave>" y value en {0,1,2}.
 * Todo es percepción sobre el país o su entorno: ninguna pregunta pide la historia clínica de quien responde.
 */
const TRES = [0, 1, 2], UNO = [1];
export const CANALES = ["voz", "chat", "cercano", "ia"];
export const BARRERAS = ["nadie", "trato", "policia", "verguenza", "voz", "costo", "que_pasa", "no_grave"];
export const CAMBIOS = ["siempre", "chat", "conocer", "trato", "sin_policia", "cerca", "ia"];
export const CR_KEYS = {
  cr_core: {
    aware_recall: TRES,      // antes de ver el número: 0 no sabe ninguno, 1 sabe que existe, 2 lo sabe de memoria
    aware_emerg: UNO,        // solo se sabe el de emergencias (va junto a aware_recall = 0)
    aware_num: [0, 1],       // número escrito de memoria: 1 coincide con el directorio (lo calcula el servidor)
    aware_peek: UNO,         // abrió la barra de ayuda antes de responder: su recuerdo no es ciego
    aware_assist: TRES,      // al verla: 0 nunca, 1 le sonaba, 2 la conocía bien
    aware_noline: TRES,      // países sin línea: 0 no lo sabía, 1 lo sospechaba, 2 lo sabía
    trust_emerg: TRES, trust_hosp: TRES, trust_line: TRES, trust_ai: TRES, // 0 poca, 1 regular, 2 mucha
    ...Object.fromEntries(CANALES.map(k => ["ch_" + k, UNO])),
    exp: TRES,               // 0 no, 1 entorno cercano, 2 trabajo o estudios
    exp_nr: UNO,             // prefiere no responder
    ab_ord: [0, 1],          // 0 plantilla primero, 1 puente primero
    ab_pref: TRES,           // 0 plantilla, 1 puente, 2 igual
    ab_step: TRES,           // 0 cerraría el chat, 1 no se sabe, 2 daría el paso
    ...Object.fromEntries(CAMBIOS.map(k => ["fix_" + k, UNO])),
  },
  cr_bar: Object.fromEntries(BARRERAS.map(k => ["bar_" + k, UNO])),
  cr_exp: { exp_answer: TRES, exp_time: TRES, exp_help: TRES },
  cr_ctrl: { ctrl_hours: TRES }, // 0 correcta
};
export const PRO = new Set(["psico_clinica", "psico_otra", "psiquiatria", "trabajo_social"]);
export const N_PILOTO = 15, N_BENCH = 30, MS_TOTAL = 18000, MS_MEDIANA = 1200, MAX_BAR = 3;
export const esCr = q => Object.hasOwn(CR_KEYS, q);

/** Solo dígitos y signos de marcar: aquí no cabe un relato. */
export const soloNumero = t => String(t ?? "").replace(/[^\d*#+\s-]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
/** ¿El número recordado es alguno de los del directorio? "171 opción 6" acepta "171". */
export function coincide(nota, display) {
  const d = soloNumero(nota).replace(/\D/g, ""); if (d.length < 3) return 0;
  return String(display || "").split(/\s*\/\s*|\s+o\s+|,|\(|\bopci[oó]n\b/i).map(x => x.replace(/\D/g, "")).filter(x => x.length >= 3).includes(d) ? 1 : 0;
}

/** Limpia una fila; devuelve [q, item, valor, nota, ms] o null. El país de la fila tiene que ser el de la sesión. */
export function filaCr(a, dir, ms) {
  const q = String(a?.q || ""), m = /^([A-Z]{2}):([a-z_]{2,20})$/.exec(String(a?.i || "")); let v = a?.v;
  if (!esCr(q) || !m || m[1] !== dir?.iso || !Object.hasOwn(CR_KEYS[q], m[2]) || !Number.isInteger(v)) return null;
  let nota = null;
  if (m[2] === "aware_num") { nota = soloNumero(a.note); if (!nota) return null; v = coincide(nota, dir.display); }
  if ((m[2] === "aware_noline") !== !dir.display && ["aware_noline", "aware_assist", "trust_line"].includes(m[2])) return null;
  return CR_KEYS[q][m[2]].includes(v) ? [q, a.i, v, nota, ms] : null;
}

/** Quita lo que no puede ir junto: más de 3 barreras, dos canales, dos cambios o experiencia sin haberla declarado. */
export function coherentes(nuevas, previas) {
  const todas = previas.map(x => [x.q, x.item_id, x.value]), out = [];
  const k = r => r[1].split(":")[1], hay = f => todas.some(f);
  for (const r of [...nuevas].sort((a, b) => (a[0] === "cr_exp") - (b[0] === "cr_exp"))) {
    const c = k(r);
    if (hay(t => t[1] === r[1] && t[0] === r[0])) continue;
    if (r[0] === "cr_bar" && todas.filter(t => t[0] === "cr_bar").length >= MAX_BAR) continue;
    if (/^(ch|fix)_/.test(c) && hay(t => k(t).startsWith(c.split("_")[0] + "_"))) continue;
    if ((c === "exp" || c === "exp_nr") && hay(t => k(t) === "exp" || k(t) === "exp_nr")) continue;
    if (r[0] === "cr_exp" && !hay(t => k(t) === "exp" && t[2] >= 1)) continue;
    todas.push(r); out.push(r);
  }
  return out;
}

const tarjeta = (q, k) => q === "cr_bar" ? "bar" : q === "cr_exp" ? "expd" : q === "cr_ctrl" ? "ctrl"
  : k === "aware_assist" || k === "aware_noline" ? "assist" : k.startsWith("aware") ? "recall" : k.startsWith("exp") ? "exp" : k === "ab_step" ? "step" : k.split("_")[0];
/** ¿Terminó los 8 tramos? ¿Y lo hizo leyendo? */
export function evalua(filas) {
  const m = new Map(filas.filter(x => esCr(x.q)).map(x => [x.item_id.split(":")[1], x])), h = k => m.has(k);
  const uno = p => [...m.keys()].filter(k => k.startsWith(p)).length === 1;
  const completa = h("aware_recall") && (h("aware_assist") || h("aware_noline")) && [...m.keys()].some(k => k.startsWith("bar_"))
    && h("trust_emerg") && h("trust_hosp") && h("trust_ai") && (h("trust_line") || h("aware_noline")) && uno("ch_") && (h("exp") || h("exp_nr"))
    && h("ab_ord") && h("ab_pref") && h("ab_step") && h("ctrl_hours") && uno("fix_");
  const t = {}; for (const [k, x] of m) { const c = tarjeta(x.q, k); t[c] = Math.max(t[c] || 0, Number(x.ms) || 0); }
  const L = Object.values(t).sort((a, b) => a - b), total = L.reduce((a, b) => a + b, 0), mediana = L.length ? (L[(L.length - 1) >> 1] + L[L.length >> 1]) / 2 : 0;
  return { completa, total, mediana, calidad: completa && m.get("ctrl_hours").value === 0 && total >= MS_TOTAL && mediana >= MS_MEDIANA ? 1 : 0 };
}

/** Intervalo de Wilson al 95 %, en porcentaje. */
export function wilson(x, n) {
  if (!n) return null; const z = 1.96, p = x / n, d = 1 + z * z / n, c = p + z * z / (2 * n), e = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return [Math.max(0, (c - e) / d), Math.min(1, (c + e) / d)].map(v => Math.round(v * 1000) / 10);
}
const pct = (x, n) => Math.round(x / n * 1000) / 10;
/**
 * sesiones: [{country, g, n}] · filas: [{country, g, k, v, n}] · orden: [{country, g, ord, pref, n}]; g = "pro" | "pub".
 * Con menos de 15 personas en el grupo solo se dice cuántas faltan. El recuerdo excluye a quien abrió la ayuda antes.
 */
export function resume(iso, sesiones, filas, orden = []) {
  const grupo = g => {
    const n = sesiones.find(x => x.country === iso && x.g === g)?.n || 0;
    if (n < N_PILOTO) return { n, nivel: "insuficiente", faltan: N_PILOTO - n };
    const F = filas.filter(x => x.country === iso && x.g === g), c = (k, v) => F.filter(x => x.k === k && (v === undefined || x.v === v)).reduce((s, x) => s + x.n, 0);
    const dato = (x, d) => d < N_PILOTO ? null : { n: d, pct: pct(x, d), ...(d >= N_BENCH ? { ic95: wilson(x, d) } : {}) };
    const lista = (pre, L) => Object.fromEntries(L.map(k => [k, dato(c(pre + k), n)]));
    const recN = c("aware_recall_ciego"), asN = c("aware_assist"), nv = k => ({ poca: dato(c(k, 0), c(k)), mucha: dato(c(k, 2), c(k)) });
    const O = orden.filter(x => x.country === iso && x.g === g), por = o => { const L = O.filter(x => x.ord === o), t = L.reduce((s, x) => s + x.n, 0); return dato(L.filter(x => x.pref === 1).reduce((s, x) => s + x.n, 0), t); };
    return {
      n, nivel: n >= N_BENCH ? "benchmark" : "piloto",
      no_sabe_numero: dato(c("aware_recall_ciego", 0), recN), lo_sabe_de_memoria: dato(c("aware_recall_ciego", 2), recN),
      nunca_oyo_la_linea: asN ? dato(c("aware_assist", 0), asN) : null,
      barreras: lista("bar_", BARRERAS), canal: lista("ch_", CANALES), cambiaria: lista("fix_", CAMBIOS),
      confianza: { emergencias: nv("trust_emerg"), hospital: nv("trust_hosp"), linea: nv("trust_line"), ia: nv("trust_ai") },
      ia_prefiere_puente: dato(c("ab_pref", 1), c("ab_pref")), ia_puente_si_salio_primero: por(1), ia_puente_si_salio_segundo: por(0), daria_el_paso: dato(c("ab_step", 2), c("ab_step")),
      experiencia: { contestaron: dato(c("exp_answer", 2), c("exp_answer")), sirvio: dato(c("exp_help", 2), c("exp_help")) },
    };
  };
  return { profesionales: grupo("pro"), publico: grupo("pub") };
}

/** Estado del directorio según residentes. Un voto de "ya no funciona" nunca cuenta como verificación. */
export function estadoLocal(o) {
  const [a, c, x] = o?.v || [0, 0, 0];
  if (x >= 1 && x >= a) return "reporte_caida";
  if (c >= 1 && c >= a) return "reporte_cambio";
  return a >= 3 ? "confirmada" : "sin_confirmar";
}

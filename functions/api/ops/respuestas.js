/**
 * Respuestas anónimas de los tests en inglés, portugués y francés. Cada idioma tiene su propia base D1 (DB_EN, DB_PT, DB_FR):
 * las normas de un idioma nunca se mezclan con las de otro, ni con las respuestas en español (que viven en otra base).
 * Solo se guarda con permiso y mayoría de edad. No se guarda la IP, el nombre, la fecha de nacimiento ni el navegador.
 * Del país solo el código que da Cloudflare, y opcionalmente franja de edad, sexo y nivel educativo si la persona los marca.
 */
const BASE = { en: "DB_EN", pt: "DB_PT", fr: "DB_FR" };
const rango = (a, b) => v => Number.isInteger(v) && v >= a && v <= b, cien = v => [0, 25, 50, 75, 100].includes(v);
const TESTS = { big_five: [120, rango(1, 5)], phq_gad: [16, rango(0, 3)], phq9: [9, rango(0, 3)], gad7: [7, rango(0, 3)], rses: [10, rango(1, 4)], cbi: [19, cien], holland: [30, rango(0, 4)] };
const ORIGENES = new Set(["https://somosbivec.com", "https://www.somosbivec.com", "http://localhost:8788"]);
const CONSENT = "2027-01-02", golpes = new Map();
const AGE_BANDS = new Set(["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]);
const SEX_CODES = new Set(["F", "M", "O", "NR"]);
const EDU_ISCED = new Set(["sec", "tec", "uni", "pos", "NR"]);
const pickOpt = (v, set) => { const s = typeof v === "string" ? v.trim() : ""; return set.has(s) ? s : null; };
const BOT_UA = /bot|crawl|spider|slurp|yandex|bingbot|googlebot|duckduck|applebot|petalbot|bytespider|ahrefs|semrush|claude-agent|gptbot|oai-searchbot|perplexity|headless|curl\/|python|wget|axios|go-http|node-fetch|lighthouse|bivec-?audit|bivec-seo-auditor|nexus 5x|compatible\)/i;
const BF_NEG = new Set([9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75, 78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120]);
const RSES_REV = new Set([2, 4, 7, 8, 9]);
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const frena = ip => { const t = Date.now(), h = (golpes.get(ip) || []).filter(x => t - x < 3600000); h.push(t); golpes.set(ip, h); if (golpes.size > 5000) golpes.clear(); return h.length > 20; };

function irv(arr) {
  const m = arr.reduce((a, x) => a + x, 0) / arr.length;
  return Math.sqrt(arr.reduce((a, x) => a + (x - m) * (x - m), 0) / Math.max(1, arr.length - 1));
}
function esPeriodico(arr) {
  if (arr.length < 18 || irv(arr) < 0.01) return false;
  for (const k of [2, 3]) {
    let eq = 0;
    for (let i = k; i < arr.length; i++) if (arr[i] === arr[i - k]) eq++;
    if (eq / (arr.length - k) >= 0.85) return true;
  }
  return false;
}
function bfEvenOdd(r) {
  // Consistencia personal par-impar en 30 facetas (Meade & Craig, 2012)
  const fac = Array.from({ length: 30 }, () => []);
  for (let i = 0; i < 120; i++) {
    const n = i + 1, d = i % 5, f = Math.floor(i / 5) % 6;
    const sc = BF_NEG.has(n) ? (6 - r[i]) : r[i];
    fac[d * 6 + f].push(sc);
  }
  const ev = fac.map(v => (v[0] + v[2]) / 2), od = fac.map(v => (v[1] + v[3]) / 2);
  const me = ev.reduce((a, x) => a + x, 0) / 30, mo = od.reduce((a, x) => a + x, 0) / 30;
  let num = 0, de = 0, d2 = 0;
  for (let i = 0; i < 30; i++) { const a = ev[i] - me, b = od[i] - mo; num += a * b; de += a * a; d2 += b * b; }
  return (de > 0 && d2 > 0) ? (num / Math.sqrt(de * d2)) : 0;
}
function rsesCoherente(r) {
  let sp = 0, sr = 0;
  for (let i = 0; i < 10; i++) { if (RSES_REV.has(i)) sr += r[i]; else sp += r[i]; }
  return Math.abs((sp / 5) + (sr / 5) - 5) < 2.2;
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ ok: false }, 405);
  const o = request.headers.get("Origin"); if (o && !ORIGENES.has(o)) return json({ ok: false }, 403);
  const ua = request.headers.get("User-Agent") || "";
  if (!ua || BOT_UA.test(ua)) return json({ ok: true, ignored: "bot" });
  if (frena(request.headers.get("CF-Connecting-IP") || "?")) return json({ ok: false }, 429);
  if (Number(request.headers.get("Content-Length") || 0) > 6000) return json({ ok: false }, 413);
  let b; try { b = await request.json(); } catch { return json({ ok: false }, 400); }
  const db = env[BASE[b?.lang]], T = Object.hasOwn(TESTS, b?.test) ? TESTS[b.test] : null;
  if (!db || !T || b.adulto !== true) return json({ ok: false }, 400);
  if (!/^[a-f0-9-]{36}$/.test(String(b.id)) || !Array.isArray(b.r) || b.r.length !== T[0] || !b.r.every(T[1])) return json({ ok: false }, 400);
  if (!Array.isArray(b.ms) || b.ms.length !== T[0] || !b.ms.every(x => Number.isInteger(x) && x >= 0 && x <= 36e5)) return json({ ok: false }, 400);
  const m = [...b.ms].sort((x, y) => x - y), med = m[m.length >> 1], seg = Math.round(b.ms.reduce((a, x) => a + Math.min(x, 30000), 0) / 1000);
  const rap = Math.round(b.ms.filter(x => x < 1200).length / b.ms.length * 100);
  let racha = 1, c = 1; for (let i = 1; i < b.r.length; i++) { c = b.r[i] === b.r[i - 1] ? c + 1 : 1; if (c > racha) racha = c; }
  // Todo igual es normal en el PHQ-9 y GAD-7 (todo cero), pero no en los tests con frases invertidas.
  // Los descuidados (rápidos, rachas, alternancia 1-2-1-2 o inconsistencia en ítems invertidos) quedan marcados valida = 0.
  let psicoOk = true;
  if (b.test === "big_five") psicoOk = irv(b.r) >= 0.35 && !esPeriodico(b.r) && bfEvenOdd(b.r) >= 0.15;
  else if (b.test === "rses") psicoOk = irv(b.r) >= 0.35 && rsesCoherente(b.r);
  else if (b.test === "holland" || b.test === "cbi") psicoOk = !esPeriodico(b.r);
  const valida = psicoOk && b.ms.every(x => x > 0) && rap <= 40 && (b.test === "phq_gad" || b.test === "phq9" || b.test === "gad7" || racha < Math.min(14, T[0])) ? 1 : 0;
  const pais = String(request.headers.get("CF-IPCountry") || "").replace(/[^A-Z]/g, "").slice(0, 2);
  const ageBand = pickOpt(b.age_band, AGE_BANDS), sexCode = pickOpt(b.sex_code, SEX_CODES), eduIsced = pickOpt(b.edu_isced, EDU_ISCED);
  const rJson = JSON.stringify(b.r);
  const dup = await db.prepare("SELECT 1 FROM respuestas WHERE test = ? AND r = ? AND pais = ? AND creado >= datetime('now', '-10 minutes') LIMIT 1").bind(b.test, rJson, pais).first();
  if (dup) return json({ ok: true, dup: true });
  await db.prepare("INSERT OR IGNORE INTO respuestas (id, test, r, ms, segundos, mediana_ms, pct_rapidas, racha, avisos, valida, pais, consent, age_band, sex_code, edu_isced) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(b.id, b.test, rJson, JSON.stringify(b.ms), seg, med, rap, racha, Math.min(9, Number(b.avisos) || 0), valida, pais, CONSENT, ageBand, sexCode, eduIsced).run();
  return json({ ok: true });
}

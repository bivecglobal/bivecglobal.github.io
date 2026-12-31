/**
 * Respuestas anónimas de los tests en inglés, portugués y francés. Cada idioma tiene su propia base D1 (DB_EN, DB_PT, DB_FR):
 * las normas de un idioma nunca se mezclan con las de otro, ni con las respuestas en español (que viven en otra base).
 * Solo se guarda con permiso y mayoría de edad. No se guarda la IP, el nombre, la edad ni el navegador. Del país, solo el código que da Cloudflare.
 */
const BASE = { en: "DB_EN", pt: "DB_PT", fr: "DB_FR" };
const rango = (a, b) => v => Number.isInteger(v) && v >= a && v <= b, cien = v => [0, 25, 50, 75, 100].includes(v);
const TESTS = { big_five: [120, rango(1, 5)], phq_gad: [16, rango(0, 3)], phq9: [9, rango(0, 3)], gad7: [7, rango(0, 3)], rses: [10, rango(1, 4)], cbi: [19, cien], holland: [30, rango(0, 4)] };
const ORIGENES = new Set(["https://somosbivec.com", "https://www.somosbivec.com", "http://localhost:8788"]);
const CONSENT = "2026-12-29", golpes = new Map();
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const frena = ip => { const t = Date.now(), h = (golpes.get(ip) || []).filter(x => t - x < 3600000); h.push(t); golpes.set(ip, h); if (golpes.size > 5000) golpes.clear(); return h.length > 20; };

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ ok: false }, 405);
  const o = request.headers.get("Origin"); if (o && !ORIGENES.has(o)) return json({ ok: false }, 403);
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
  // Los descuidados se guardan marcados (valida = 0) para poder estudiarlos, pero no cuentan para las normas.
  const valida = b.ms.every(x => x > 0) && rap <= 40 && (b.test === "phq_gad" || b.test === "phq9" || b.test === "gad7" || racha < Math.min(14, T[0])) ? 1 : 0;
  const pais = String(request.headers.get("CF-IPCountry") || "").replace(/[^A-Z]/g, "").slice(0, 2);
  await db.prepare("INSERT OR IGNORE INTO respuestas (id, test, r, ms, segundos, mediana_ms, pct_rapidas, racha, avisos, valida, pais, consent) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(b.id, b.test, JSON.stringify(b.r), JSON.stringify(b.ms), seg, med, rap, racha, Math.min(9, Number(b.avisos) || 0), valida, pais, CONSENT).run();
  return json({ ok: true });
}

/**
 * Sello de informes: POST { h } guarda la huella SHA-256 de un informe y devuelve su código; GET ?c=código la devuelve.
 * No recibe puntajes, nombres ni textos: solo la huella. Los puntajes viajan en el QR, después de "#".
 */
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Strict-Transport-Security": "max-age=31536000; includeSubDomains", "X-Robots-Tag": "noindex", ...h } });
const TABLA = "CREATE TABLE IF NOT EXISTS informe_sellos (codigo TEXT PRIMARY KEY, huella TEXT NOT NULL, creado TEXT NOT NULL DEFAULT (datetime('now')))";
const golpes = new Map();
function normIp(ip) {
  const s = String(ip || "x").trim();
  if (s.includes(":")) return s.split(":").slice(0, 4).join(":") + "::/64";
  return s;
}
function limitado(request, max) {
  const ip = normIp(request.headers.get("CF-Connecting-IP") || "x"), t = Date.now(), v = golpes.get(ip);
  if (golpes.size > 3000) { for (const [k, val] of golpes) if (t > val.fin) golpes.delete(k); }
  if (!v || t > v.fin) { golpes.set(ip, { n: 1, fin: t + 60000 }); return false; }
  return ++v.n > max;
}
export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (!env?.DB) return json({ ok: false }, 503);
  if (limitado(request, request.method === "POST" ? 15 : 40)) return json({ ok: false, error: "Demasiados intentos. Espera un minuto." }, 429);
  if (request.method === "GET") {
    const c = (url.searchParams.get("c") || "").toUpperCase().replace(/^INF-/, "");
    if (!/^[0-9A-F]{12}$/.test(c)) return json({ ok: false }, 400);
    const r = await env.DB.prepare("SELECT codigo, huella, creado FROM informe_sellos WHERE codigo = ?").bind(c).first().catch(() => null);
    return r ? json({ ok: true, codigo: r.codigo, huella: r.huella, creado: r.creado }) : json({ ok: false }, 404);
  }
  if (request.method !== "POST") return json({ ok: false }, 405);
  const o = request.headers.get("Origin");
  if (!o || (o !== url.origin && o !== "https://somosbivec.com" && o !== "https://www.somosbivec.com")) return json({ ok: false }, 403);
  const cuerpo = await request.text(); if (cuerpo.length > 300) return json({ ok: false }, 413);
  let h = ""; try { h = String(JSON.parse(cuerpo).h || ""); } catch {}
  if (!/^[0-9a-f]{64}$/.test(h)) return json({ ok: false }, 400);
  const codigo = h.slice(0, 12).toUpperCase(), pon = () => env.DB.prepare("INSERT OR IGNORE INTO informe_sellos (codigo, huella) VALUES (?, ?)").bind(codigo, h).run();
  try { await pon(); } catch { await env.DB.prepare(TABLA).run(); await pon(); }
  return json({ ok: true, codigo });
}

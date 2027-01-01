/**
 * BIVEC Open Lab — Mis logos (MIT). Lista privada de logos de cada cuenta, en D1 `bfes-db`.
 *   GET    /api/mi/logos            -> { ok, logos: [{ id, name, data }] }
 *   POST   /api/mi/logos {name,data}-> guarda uno (el mismo logo no se repite)
 *   DELETE /api/mi/logos?id=…       -> borra uno propio
 * Se borran solos al eliminar la cuenta (ON DELETE CASCADE).
 */
const MAX_LOGOS = 12, MAX_LEN = 400000;
const RE = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
const TABLA = "CREATE TABLE IF NOT EXISTS user_logos (id TEXT NOT NULL, user_id TEXT NOT NULL, name TEXT NOT NULL DEFAULT '', data TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (user_id, id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)";
const hex = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Strict-Transport-Security": "max-age=31536000; includeSubDomains", "X-Robots-Tag": "noindex, nofollow" } });
const RL = new Map();
let _logosTableReady = false;
const rateLimited = (req, bucket, max) => {
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const key = `${bucket}:${ip}`, now = Date.now(), cur = RL.get(key);
  if (RL.size > 3000) for (const [k, v] of RL) if (v.t < now) RL.delete(k);
  if (!cur || cur.t < now) { RL.set(key, { n: 1, t: now + 600000 }); return false; }
  return ++cur.n > max;
};
const badOrigin = req => {
  const o = req.headers.get("Origin");
  if (!o) return true;
  try {
    const u = new URL(o);
    if (u.origin === "https://somosbivec.com" || u.origin === "https://www.somosbivec.com") return false;
    const reqHost = new URL(req.url).hostname;
    if ((reqHost === "localhost" || reqHost === "127.0.0.1") && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) return false;
    return true;
  } catch { return true; }
};
const validImageMagic = (fmt, b64) => {
  try {
    const head = atob(b64.slice(0, 24));
    const b = Array.from(head, c => c.charCodeAt(0));
    if (fmt === "png") return b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 && b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A;
    if (fmt === "jpeg") return b.length >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF;
    if (fmt === "webp") return b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
    return false;
  } catch { return false; }
};

export async function onRequest({ request, env }) {
  try {
    if (!["GET", "POST", "DELETE"].includes(request.method)) return json({ error: "Método no permitido." }, 405);
    if (rateLimited(request, request.method === "GET" ? "g" : "w", request.method === "GET" ? 90 : 30)) return json({ error: "Demasiadas solicitudes. Intenta en unos minutos." }, 429);
    if ((request.method === "POST" || request.method === "DELETE") && badOrigin(request)) return json({ error: "Origen no permitido." }, 403);
    const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!token || token.length > 512) return json({ error: "Inicia sesión para ver tus logos." }, 401);
    const s = await env.DB.prepare("SELECT user_id FROM sessions WHERE token_hash = ?1 AND expires_at > ?2 AND created_at > ?2 - 7776000").bind(await hex(token), Math.floor(Date.now() / 1000)).first();
    if (!s) return json({ error: "Tu sesión terminó. Vuelve a entrar." }, 401);
    const uid = s.user_id;
    if (!_logosTableReady) {
      await env.DB.prepare(TABLA).run();
      _logosTableReady = true;
    }

    if (request.method === "GET") {
      const r = await env.DB.prepare("SELECT id, name, data FROM user_logos WHERE user_id = ? ORDER BY created_at DESC LIMIT ?").bind(uid, MAX_LOGOS).all();
      return json({ ok: true, logos: r.results || [] });
    }
    if (request.method === "DELETE") {
      const id = String(new URL(request.url).searchParams.get("id") || "").slice(0, 40);
      await env.DB.prepare("DELETE FROM user_logos WHERE user_id = ? AND id = ?").bind(uid, id).run();
      return json({ ok: true });
    }
    if (Number(request.headers.get("Content-Length") || 0) > MAX_LEN + 2000) return json({ error: "Ese logo pesa demasiado." }, 413);
    let b = null; try { b = JSON.parse(await request.text()); } catch (e) {}
    const data = String((b && b.data) || ""), name = String((b && b.name) || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);
    if (data.length > MAX_LEN) return json({ error: "Ese logo pesa demasiado." }, 413);
    const mImg = RE.exec(data);
    if (!mImg || !validImageMagic(mImg[1], mImg[2])) return json({ error: "Usa una imagen PNG, JPG o WebP." }, 400);
    const id = (await hex(data)).slice(0, 24);
    // El límite se comprueba dentro del mismo INSERT, para que dos subidas a la vez no lo pasen.
    const w = await env.DB.prepare("INSERT INTO user_logos (id, user_id, name, data, created_at) SELECT ?1, ?2, ?3, ?4, ?5 WHERE (SELECT COUNT(*) FROM user_logos WHERE user_id = ?2) < ?6 OR EXISTS (SELECT 1 FROM user_logos WHERE user_id = ?2 AND id = ?1) ON CONFLICT (user_id, id) DO UPDATE SET created_at = excluded.created_at").bind(id, uid, name, data, Math.floor(Date.now() / 1000), MAX_LOGOS).run();
    if (!w.meta.changes) return json({ error: `Ya tienes ${MAX_LOGOS} logos guardados. Borra uno para agregar otro.`, code: "LLENO" }, 409);
    return json({ ok: true, id });
  } catch (e) {
    return json({ error: "No se pudo guardar ahora. Intenta de nuevo." }, 500);
  }
}

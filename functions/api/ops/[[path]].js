/**
 * BIVEC Open Lab — Same-Origin Solo-Founder Operations API (MIT)
 * Cloudflare Pages Function at /api/ops/* bound to D1 `bfes-db` (env.DB).
 *
 * Public write endpoints (zero-PII, length-capped, spam-guarded):
 *   POST /api/ops/feedback   -> Stores voluntary bug/idea/question in `user_feedback`
 *   POST /api/ops/telemetry  -> Increments `funnel_telemetry` or logs JS error in `client_errors`
 *
 * Founder-only admin endpoints (verified via existing /api/me Bearer token):
 *   GET   /api/ops/admin/overview -> Usage stats (7d/30d), recent client errors, feedback inbox, D1 totals
 *   PATCH /api/ops/admin/feedback -> Marks feedback item status ('open' | 'resolved' | 'archived')
 */

const ADMIN_EMAILS = new Set([
  "alex.imba95@gmail.com",
  "lab@somosbivec.com",
]);

const ALLOWED_ORIGINS = new Set([
  "https://somosbivec.com",
  "https://www.somosbivec.com",
  "http://localhost:8788",
  "http://127.0.0.1:8788",
]);

const MAX_BODY_BYTES = 8192;
const RL_BUCKETS = new Map();

function checkRateLimit(bucketKey, maxHits, windowMs) {
  const now = Date.now();
  if (RL_BUCKETS.size > 4000) {
    for (const [k, v] of RL_BUCKETS) {
      if (now >= v.resetAt) RL_BUCKETS.delete(k);
    }
  }
  const cur = RL_BUCKETS.get(bucketKey);
  if (!cur || now >= cur.resetAt) {
    RL_BUCKETS.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (cur.count >= maxHits) return false;
  cur.count += 1;
  return true;
}

function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim() ||
    "unknown"
  ).slice(0, 64);
}

function isAllowedOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.somosbivec\.pages\.dev$/i.test(origin);
}

async function readJsonCapped(request) {
  const cl = Number(request.headers.get("Content-Length") || 0);
  if (cl > MAX_BODY_BYTES) return null;
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function cleanStr(v, maxLen) {
  return String(v || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen);
}

function cleanPath(p) {
  const s = cleanStr(p, 160).split("?")[0].split("#")[0];
  return s.startsWith("/") ? s : "/" + s;
}

async function verifyAdmin(request) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ") || auth.length < 16) return null;
  try {
    const resp = await fetch("https://api.somosbivec.com/api/me", {
      headers: { Authorization: auth, Accept: "application/json" },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const email = String(data?.user?.email || "").toLowerCase().trim();
    if (!ADMIN_EMAILS.has(email)) return null;
    return { email, name: data?.user?.name || "Admin" };
  } catch {
    return null;
  }
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const method = request.method.toUpperCase();
  const parts = Array.isArray(params.path) ? params.path : (params.path ? [params.path] : []);
  const route = "/" + parts.join("/");

  if (method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (!env.DB) {
    return json({ ok: false, error: "D1 binding unavailable" }, 503);
  }

  // 1. PUBLIC: Receive voluntary user feedback (bugs, ideas, questions)
  if (route === "/feedback" && method === "POST") {
    if (!isAllowedOrigin(request)) {
      return json({ ok: false, error: "Forbidden origin" }, 403);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`fb:${ip}`, 6, 10 * 60 * 1000)) {
      return json({ ok: false, error: "Demasiados envíos seguidos. Intenta nuevamente en unos minutos." }, 429);
    }
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") {
        return json({ ok: false, error: "Invalid request payload" }, 400);
      }
      // Simple honeypot anti-bot field
      if (body.website || body.hp) return json({ ok: true, id: 0 });
      const kindRaw = cleanStr(body.kind, 20).toLowerCase();
      const kind = ["bug", "idea", "question"].includes(kindRaw) ? kindRaw : "idea";
      const message = cleanStr(body.message, 1500);
      if (message.length < 4) {
        return json({ ok: false, error: "Escribe al menos 4 caracteres." }, 400);
      }
      const pagePath = cleanPath(body.page_path || "/");
      const lang = cleanStr(body.lang || "es", 8).toLowerCase();
      const email = cleanStr(body.email || "", 120);
      const viewport = cleanStr(body.viewport || "", 48);

      const res = await env.DB.prepare(
        `INSERT INTO user_feedback (kind, page_path, lang, message, contact_email, viewport, status)
         VALUES (?, ?, ?, ?, ?, ?, 'open')`
      ).bind(kind, pagePath, lang, message, email, viewport).run();

      return json({ ok: true, id: res?.meta?.last_row_id || 1 });
    } catch {
      return json({ ok: false, error: "Invalid request payload" }, 400);
    }
  }

  // 2. PUBLIC: Receive zero-PII tool usage events or client JS error reports
  if (route === "/telemetry" && method === "POST") {
    if (!isAllowedOrigin(request)) {
      return json({ ok: false, error: "Forbidden origin" }, 403);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`tel:${ip}`, 60, 60 * 1000)) {
      return json({ ok: true, throttled: true }, 202);
    }
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") return json({ ok: false }, 400);
      const ev = cleanStr(body.event || "view", 40).toLowerCase().replace(/[^a-z0-9_\-]/g, "");
      const slug = cleanStr(body.slug || body.page_path || "/", 120);
      const utcDay = new Date().toISOString().slice(0, 10);

      if (ev === "js_error") {
        if (!checkRateLimit(`err:${ip}`, 12, 60 * 1000)) {
          return json({ ok: true, throttled: true }, 202);
        }
        const errMsg = cleanStr(body.error_msg || "Unknown JS error", 300);
        const pagePath = cleanPath(body.page_path || "/");
        const lang = cleanStr(body.lang || "es", 8);
        const viewport = cleanStr(body.viewport || "", 48);
        await env.DB.prepare(
          `INSERT INTO client_errors (page_path, lang, error_msg, viewport, hits)
           VALUES (?, ?, ?, ?, 1)`
        ).bind(pagePath, lang, errMsg, viewport).run();
      } else {
        await env.DB.prepare(
          `INSERT INTO funnel_telemetry (utc_day, event_name, tool_slug, hits)
           VALUES (?, ?, ?, 1)
           ON CONFLICT(utc_day, event_name, tool_slug)
           DO UPDATE SET hits = hits + 1`
        ).bind(utcDay, ev || "view", slug).run();
      }
      return json({ ok: true });
    } catch {
      return json({ ok: false }, 400);
    }
  }

  // 3. ADMIN ONLY: Solo-Founder Control Center Overview
  if (route === "/admin/overview" && method === "GET") {
    const admin = await verifyAdmin(request);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);

    const [topTools, dailyHits, recentFeedback, recentErrors, counts] = await Promise.all([
      env.DB.prepare(
        `SELECT tool_slug, event_name, SUM(hits) AS total_hits, MAX(utc_day) AS last_day
         FROM funnel_telemetry
         WHERE utc_day >= date('now', '-30 days')
         GROUP BY tool_slug, event_name
         ORDER BY total_hits DESC
         LIMIT 40`
      ).all(),
      env.DB.prepare(
        `SELECT utc_day, SUM(hits) AS total_hits
         FROM funnel_telemetry
         WHERE utc_day >= date('now', '-14 days')
         GROUP BY utc_day
         ORDER BY utc_day DESC`
      ).all(),
      env.DB.prepare(
        `SELECT id, created_at, kind, page_path, lang, message, contact_email, viewport, status
         FROM user_feedback
         ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, id DESC
         LIMIT 60`
      ).all(),
      env.DB.prepare(
        `SELECT id, created_at, page_path, lang, error_msg, viewport
         FROM client_errors
         ORDER BY id DESC
         LIMIT 40`
      ).all(),
      env.DB.prepare(
        `SELECT
           (SELECT COUNT(*) FROM users) AS total_users,
           (SELECT COUNT(*) FROM studies) AS total_studies,
           (SELECT COUNT(*) FROM protocols) AS total_protocols,
           (SELECT COUNT(*) FROM user_feedback WHERE status = 'open') AS open_feedback,
           (SELECT COUNT(*) FROM client_errors WHERE created_at >= datetime('now', '-7 days')) AS errors_7d`
      ).first(),
    ]);

    return json({
      ok: true,
      admin: admin.email,
      counts: counts || {},
      dailyHits: dailyHits?.results || [],
      topTools: topTools?.results || [],
      feedback: recentFeedback?.results || [],
      errors: recentErrors?.results || [],
    });
  }

  // 4. ADMIN ONLY: Update feedback status
  if (route === "/admin/feedback" && method === "PATCH") {
    const admin = await verifyAdmin(request);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);
    try {
      const body = await request.json();
      const id = Number(body.id);
      const st = ["open", "resolved", "archived"].includes(body.status) ? body.status : "resolved";
      if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: "Invalid id" }, 400);
      await env.DB.prepare(`UPDATE user_feedback SET status = ? WHERE id = ?`).bind(st, id).run();
      return json({ ok: true, id, status: st });
    } catch {
      return json({ ok: false, error: "Invalid payload" }, 400);
    }
  }

  return json({ ok: false, error: "Not found" }, 404);
}

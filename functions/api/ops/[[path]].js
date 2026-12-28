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

  // 2B. PUBLIC: Store zero-PII LATAM support-network & AI-use context signal (adults >= 18 only)
  if (route === "/context-signal" && method === "POST") {
    if (!isAllowedOrigin(request)) {
      return json({ ok: false, error: "Forbidden origin" }, 403);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`ctx:${ip}`, 20, 10 * 60 * 1000)) {
      return json({ ok: true, throttled: true }, 202);
    }
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") return json({ ok: false }, 400);
      // Hard minor guard: never store signals for under-18 respondents
      if (body.is_minor === true || (body.age_yr !== undefined && body.age_yr !== null && Number(body.age_yr) > 0 && Number(body.age_yr) < 18)) {
        return json({ ok: true, stored: false, reason: "minor_excluded" }, 200);
      }

      const instRaw = cleanStr(body.instrument, 24).toLowerCase();
      const allowedInst = new Set(["phq-gad", "phq9", "gad7", "cbi-19", "bf-es", "rses-10"]);
      if (!allowedInst.has(instRaw)) return json({ ok: false, error: "Invalid instrument" }, 400);

      const allowSupport = new Set(["nadie", "pares", "familia", "profesional", "ia", "comunidad", "na"]);
      const allowNetSize = new Set(["0", "1", "2_3", "4_plus", "na"]);
      const allowAiUse = new Set(["never", "rare", "weekly", "daily", "na"]);
      const allowBarrier = new Set(["none", "cost", "wait", "stigma", "distrust", "na"]);
      const allowAgeBand = new Set(["18-24", "25-34", "35-49", "50+", "na"]);
      const allowSex = new Set(["F", "M", "O", "na"]);

      const supportFirst = allowSupport.has(String(body.support_first || "na")) ? String(body.support_first || "na") : "na";
      const networkSize = allowNetSize.has(String(body.network_size || "na")) ? String(body.network_size || "na") : "na";
      const aiEmoUse = allowAiUse.has(String(body.ai_emo_use || "na")) ? String(body.ai_emo_use || "na") : "na";
      const accessBarrier = allowBarrier.has(String(body.access_barrier || "na")) ? String(body.access_barrier || "na") : "na";
      const rawCare = Number(body.caregiver_load);
      const caregiverLoad = Number.isInteger(rawCare) && rawCare >= 1 && rawCare <= 5 ? rawCare : null;

      // Require at least 1 context response to store a row
      if (supportFirst === "na" && networkSize === "na" && aiEmoUse === "na" && accessBarrier === "na" && caregiverLoad === null) {
        return json({ ok: true, stored: false, reason: "empty_context" }, 200);
      }

      const countryRaw = cleanStr(body.country_iso || "INT", 4).toUpperCase().replace(/[^A-Z]/g, "");
      const countryIso = countryRaw.length >= 2 && countryRaw.length <= 3 ? countryRaw : "INT";
      const ageBand = allowAgeBand.has(String(body.age_band || "na")) ? String(body.age_band || "na") : "na";
      const sexCode = allowSex.has(String(body.sex_code || "na")) ? String(body.sex_code || "na") : "na";
      const rawHour = Number(body.hour_local);
      const hourLocal = Number.isInteger(rawHour) && rawHour >= 0 && rawHour <= 23 ? rawHour : null;
      const pScore = Number.isFinite(Number(body.primary_score)) ? Math.round(Number(body.primary_score) * 100) / 100 : null;
      const sScore = Number.isFinite(Number(body.secondary_score)) ? Math.round(Number(body.secondary_score) * 100) / 100 : null;
      const sevBand = cleanStr(body.severity_band || "na", 24).toLowerCase().replace(/[^a-z0-9_\-]/g, "") || "na";
      const item9Pos = body.item9_positive ? 1 : 0;
      const utcDay = new Date().toISOString().slice(0, 10);

      await env.DB.prepare(
        `INSERT INTO latam_context_signals
         (utc_day, hour_local, country_iso, age_band, sex_code, instrument, primary_score, secondary_score, severity_band, item9_positive, support_first, network_size, caregiver_load, ai_emo_use, access_barrier, context_ver)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'v1')`
      ).bind(
        utcDay, hourLocal, countryIso, ageBand, sexCode, instRaw, pScore, sScore, sevBand, item9Pos,
        supportFirst, networkSize, caregiverLoad, aiEmoUse, accessBarrier
      ).run();

      return json({ ok: true, stored: true });
    } catch {
      return json({ ok: false }, 400);
    }
  }

  // 2C. PUBLIC: k-anonymized (k >= 15) LATAM Support & AI Pulse for open APIs / BIVEC-PSY
  if (route === "/latam-pulse" && method === "GET") {
    try {
      const [totRow, byInst, byCountry, bySupport, byAi, byBarrier, byHourBand] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS n FROM latam_context_signals`).first(),
        env.DB.prepare(`SELECT instrument, COUNT(*) AS n FROM latam_context_signals GROUP BY instrument HAVING COUNT(*) >= 15 ORDER BY n DESC`).all(),
        env.DB.prepare(`SELECT country_iso, COUNT(*) AS n FROM latam_context_signals GROUP BY country_iso HAVING COUNT(*) >= 15 ORDER BY n DESC`).all(),
        env.DB.prepare(`SELECT support_first, COUNT(*) AS n FROM latam_context_signals WHERE support_first != 'na' GROUP BY support_first HAVING COUNT(*) >= 15 ORDER BY n DESC`).all(),
        env.DB.prepare(`SELECT ai_emo_use, COUNT(*) AS n FROM latam_context_signals WHERE ai_emo_use != 'na' GROUP BY ai_emo_use HAVING COUNT(*) >= 15 ORDER BY n DESC`).all(),
        env.DB.prepare(`SELECT access_barrier, COUNT(*) AS n FROM latam_context_signals WHERE access_barrier != 'na' GROUP BY access_barrier HAVING COUNT(*) >= 15 ORDER BY n DESC`).all(),
        env.DB.prepare(`SELECT CASE WHEN hour_local BETWEEN 0 AND 5 THEN '00-05_madrugada' WHEN hour_local BETWEEN 6 AND 11 THEN '06-11_manana' WHEN hour_local BETWEEN 12 AND 17 THEN '12-17_tarde' WHEN hour_local BETWEEN 18 AND 23 THEN '18-23_noche' ELSE 'na' END AS band, COUNT(*) AS n FROM latam_context_signals GROUP BY band HAVING COUNT(*) >= 15`).all(),
      ]);
      const totalN = Number(totRow?.n || 0);
      return new Response(JSON.stringify({
        ok: true,
        schema: "bivec-latam-pulse/v1",
        k_anonymity_min: 15,
        zero_pii: true,
        total_signals: totalN >= 15 ? totalN : `<15`,
        cells_unlocked: totalN >= 15,
        by_instrument: byInst?.results || [],
        by_country: byCountry?.results || [],
        by_support_first: bySupport?.results || [],
        by_ai_emo_use: byAi?.results || [],
        by_access_barrier: byBarrier?.results || [],
        by_circadian_band: byHourBand?.results || [],
      }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=600",
        },
      });
    } catch {
      return json({ ok: false, error: "Pulse unavailable" }, 500);
    }
  }

  // 3. ADMIN ONLY: Solo-Founder Control Center Overview
  if (route === "/admin/overview" && method === "GET") {
    const admin = await verifyAdmin(request);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);

    const [topTools, dailyHits, recentFeedback, recentErrors, counts, contextSummary] = await Promise.all([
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
           (SELECT COUNT(*) FROM latam_context_signals) AS total_context_signals,
           (SELECT COUNT(*) FROM user_feedback WHERE status = 'open') AS open_feedback,
           (SELECT COUNT(*) FROM client_errors WHERE created_at >= datetime('now', '-7 days')) AS errors_7d`
      ).first(),
      env.DB.prepare(
        `SELECT instrument, country_iso, COUNT(*) AS n
         FROM latam_context_signals
         GROUP BY instrument, country_iso
         ORDER BY n DESC
         LIMIT 25`
      ).all(),
    ]);

    return json({
      ok: true,
      admin: admin.email,
      counts: counts || {},
      contextSummary: contextSummary?.results || [],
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

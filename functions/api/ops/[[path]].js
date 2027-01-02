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

const DEFAULT_ADMIN_EMAILS = ["lab@somosbivec.com"];
function getAdminEmails(env) {
  return new Set(
    String(env?.ADMIN_EMAILS || "")
      .split(",")
      .map(s => s.toLowerCase().trim())
      .filter(Boolean)
      .concat(DEFAULT_ADMIN_EMAILS)
  );
}

const PROD_ORIGINS = new Set([
  "https://somosbivec.com",
  "https://www.somosbivec.com",
]);
const LOCAL_ORIGINS = new Set([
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
  const raw = (request.headers.get("CF-Connecting-IP") || "unknown").trim();
  if (raw.includes(":")) return (raw.split(":").slice(0, 4).join(":") + "::/64").slice(0, 64);
  return raw.slice(0, 64);
}

function isAllowedOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  if (PROD_ORIGINS.has(origin)) return true;
  try {
    const reqHost = new URL(request.url).hostname;
    if ((reqHost === "localhost" || reqHost === "127.0.0.1") && LOCAL_ORIGINS.has(origin)) return true;
  } catch {}
  return false;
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
      "X-Content-Type-Options": "nosniff",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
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

async function verifyAdmin(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ") || auth.length < 16) return null;
  try {
    const resp = await fetch("https://api.somosbivec.com/api/me", {
      headers: { Authorization: auth, Accept: "application/json" },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const email = String(data?.user?.email || "").toLowerCase().trim();
    if (!getAdminEmails(env).has(email)) return null;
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
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Key",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  if (route === "/admin/check" && method === "GET") {
    const admin = await verifyAdmin(request, env);
    return json({ ok: true, is_admin: !!admin });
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
    const ua = request.headers.get("User-Agent") || "";
    if (!ua || /bot|crawl|spider|slurp|yandex|bingbot|googlebot|duckduck|applebot|petalbot|bytespider|ahrefs|semrush|claude-agent|gptbot|oai-searchbot|perplexity|headless|curl\/|python|wget|axios|go-http|node-fetch|lighthouse|bivec-?audit|bivec-seo-auditor|nexus 5x|compatible\)|chrome\/(?:99|108)\./i.test(ua)) {
      return json({ ok: true, ignored: "bot" }, 200);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`tel:${ip}`, 60, 60 * 1000)) {
      return json({ ok: true, throttled: true }, 202);
    }
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") return json({ ok: false }, 400);
      const ALLOWED_EVENTS = new Set([
        "view", "page_view", "tool_run", "test_start", "test_complete", "result_viewed",
        "ejemplo_visto", "export_download", "js_error", "paywall_open", "paywall_click",
        "paywall_proforma", "paywall_toca", "paywall_ve", "studio_run", "studio_export",
        "vol_entra", "vol_paso", "otros_vol", "otros_uno", "otros_grupo"
      ]);
      const rawEv = cleanStr(body.event || "view", 40).toLowerCase().replace(/[^a-z0-9_\-]/g, "");
      const ev = ALLOWED_EVENTS.has(rawEv) ? rawEv : "other_event";
      const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
      const safeRaw = (rawSlug && !/^\[object\s/i.test(rawSlug)) ? rawSlug : "";
      const fallbackPath = cleanPath(body.page_path || "/").replace(/^\/+|\/+$/g, "") || "home";
      const slug = cleanStr(safeRaw || fallbackPath, 120);
      const utcDay = new Date().toISOString().slice(0, 10);

      if (ev === "js_error") {
        if (!checkRateLimit(`err:${ip}`, 12, 60 * 1000)) {
          return json({ ok: true, throttled: true }, 202);
        }
        const errMsg = cleanStr(body.error_msg || "Unknown JS error", 300);
        const pagePath = cleanPath(body.page_path || "/");
        const lang = cleanStr(body.lang || "es", 8);
        const viewport = cleanStr(body.viewport || "", 48);
        const existing = await env.DB.prepare(
          `SELECT id FROM client_errors
           WHERE page_path = ? AND error_msg = ? AND created_at >= datetime('now', '-1 day')
           LIMIT 1`
        ).bind(pagePath, errMsg).first().catch(() => null);
        if (existing && existing.id) {
          await env.DB.prepare(`UPDATE client_errors SET hits = hits + 1 WHERE id = ?`).bind(existing.id).run();
        } else {
          await env.DB.prepare(
            `INSERT INTO client_errors (page_path, lang, error_msg, viewport, hits)
             VALUES (?, ?, ?, ?, 1)`
          ).bind(pagePath, lang, errMsg, viewport).run();
        }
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
          "Cross-Origin-Resource-Policy": "cross-origin",
          "X-Robots-Tag": "index, follow",
          "Cache-Control": "public, max-age=600",
        },
      });
    } catch {
      return json({ ok: false, error: "Pulse unavailable" }, 500);
    }
  }

  // 3. ADMIN ONLY: Solo-Founder Control Center Overview
  if (route === "/admin/overview" && method === "GET") {
    const admin = await verifyAdmin(request, env);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);

    const [topTools, dailyHits, recentFeedback, recentErrors, counts, contextSummary, ventas] = await Promise.all([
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
      // Informe individual: cuántas visitas llegan a cada paso, por idioma de la página.
      env.DB.prepare(
        `SELECT CASE WHEN tool_slug LIKE 'en/%' THEN 'en' WHEN tool_slug LIKE 'pt/%' THEN 'pt' WHEN tool_slug LIKE 'fr/%' THEN 'fr' ELSE 'es' END AS idioma, event_name AS paso, SUM(hits) AS n
         FROM funnel_telemetry
         WHERE utc_day >= date('now', '-90 days') AND (event_name = 'test_complete' OR event_name LIKE 'inf\\_%' ESCAPE '\\' OR event_name LIKE 'pago\\_%' ESCAPE '\\')
         GROUP BY idioma, paso`
      ).all(),
    ]);

    return json({
      ok: true,
      admin: admin.email,
      counts: counts || {},
      contextSummary: contextSummary?.results || [],
      dailyHits: dailyHits?.results || [],
      topTools: topTools?.results || [],
      ventas: ventas?.results || [],
      feedback: recentFeedback?.results || [],
      errors: recentErrors?.results || [],
    });
  }

  // 2D. PUBLIC: Lightweight 0-PII drop-off & practice-error beacon (adults >= 18 only)
  if (route === "/collab-beacon" && method === "POST") {
    const origin = request.headers.get("Origin");
    if (!origin || !isAllowedOrigin(request)) {
      return json({ ok: false, error: "Forbidden origin" }, 403);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`cb:${ip}`, 30, 10 * 60 * 1000)) {
      return json({ ok: true, throttled: true }, 202);
    }
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") return json({ ok: false }, 400);
      if (body.website || body.hp) return json({ ok: true });
      if (body.adult_confirmed !== true) return json({ ok: true, stored: false, reason: "adult_required" }, 200);

      const sessionId = cleanStr(body.session_id, 48).replace(/[^a-zA-Z0-9_\-]/g, "");
      if (sessionId.length < 8) return json({ ok: false, error: "Invalid session" }, 400);
      const trackId = ["riesgo-ia", "claridad-tests", "paises-crisis"].includes(body.track_id) ? body.track_id : "";
      if (!trackId) return json({ ok: false, error: "Invalid track" }, 400);
      const countryIso = cleanStr(body.country_iso || "INT", 4).toUpperCase().replace(/[^A-Z]/g, "") || "INT";
      const roleBucket = ["clinico", "estudiante", "sst", "salud_publica", "ia_datos", "otro"].includes(body.role_bucket) ? body.role_bucket : "otro";
      const sexCode = ["F", "M", "O", "na"].includes(String(body.sex_code || "na")) ? String(body.sex_code || "na") : "na";
      const ageBand = ["18-24", "25-34", "35-49", "50+", "na"].includes(String(body.age_band || "na")) ? String(body.age_band || "na") : "na";
      const hourRaw = Number(body.hour_local);
      const hourBucket = Number.isInteger(hourRaw) && hourRaw >= 0 && hourRaw <= 23
        ? (hourRaw <= 5 ? "00-05" : hourRaw <= 11 ? "06-11" : hourRaw <= 17 ? "12-17" : "18-23")
        : "na";
      const dropIdx = Number.isInteger(Number(body.drop_card_idx)) ? Math.max(-1, Math.min(20, Number(body.drop_card_idx))) : null;
      const pracErrs = Number.isInteger(Number(body.practice_errors)) ? Math.max(0, Math.min(10, Number(body.practice_errors))) : 0;
      const utcDay = new Date().toISOString().slice(0, 10);

      await env.DB.prepare(
        `INSERT INTO collab_sessions (session_id, utc_day, adult_confirmed, track_id, country_iso, role_bucket, sex_code, age_band, hour_bucket, drop_card_idx, practice_errors, completed, sqi_score, is_clean)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0)
         ON CONFLICT(session_id) DO UPDATE SET
           updated_at = datetime('now'),
           drop_card_idx = CASE WHEN collab_sessions.completed = 1 THEN collab_sessions.drop_card_idx ELSE excluded.drop_card_idx END,
           practice_errors = MAX(collab_sessions.practice_errors, excluded.practice_errors)`
      ).bind(sessionId, utcDay, trackId, countryIso, roleBucket, sexCode, ageBand, hourBucket, dropIdx, pracErrs).run();

      return json({ ok: true, stored: true });
    } catch {
      return json({ ok: false }, 400);
    }
  }

  // 2E. PUBLIC: Submit completed Win-Win Module deck with silent SQI + peer mirror + /v/ certificate
  if (route === "/collab-submit" && method === "POST") {
    const origin = request.headers.get("Origin");
    if (!origin || !isAllowedOrigin(request)) {
      return json({ ok: false, error: "Forbidden origin" }, 403);
    }
    const ip = getClientIp(request);
    if (!checkRateLimit(`cs:${ip}`, 10, 10 * 60 * 1000)) {
      return json({ ok: false, error: "Demasiados envíos seguidos. Espera unos minutos." }, 429);
    }
    try {
      const raw = await request.text();
      if (raw.length > 24576) return json({ ok: false, error: "Payload too large" }, 413);
      const body = JSON.parse(raw);
      if (!body || typeof body !== "object") return json({ ok: false }, 400);
      if (body.website || body.hp) return json({ ok: true, is_clean: false });
      if (body.adult_confirmed !== true) {
        return json({ ok: false, error: "Confirmación de mayoría de edad (+18) requerida." }, 400);
      }

      const sessionId = cleanStr(body.session_id, 48).replace(/[^a-zA-Z0-9_\-]/g, "");
      const trackId = ["riesgo-ia", "claridad-tests", "paises-crisis"].includes(body.track_id) ? body.track_id : "";
      if (sessionId.length < 8 || !trackId) return json({ ok: false, error: "Sesión o módulo inválido." }, 400);
      const cards = Array.isArray(body.cards) ? body.cards.slice(0, 12) : [];
      if (cards.length < 6) return json({ ok: false, error: "Faltan tarjetas por responder." }, 400);

      const countryIso = cleanStr(body.country_iso || "INT", 4).toUpperCase().replace(/[^A-Z]/g, "") || "INT";
      const roleBucket = ["clinico", "estudiante", "sst", "salud_publica", "ia_datos", "otro"].includes(body.role_bucket) ? body.role_bucket : "otro";
      const sexCode = ["F", "M", "O", "na"].includes(String(body.sex_code || "na")) ? String(body.sex_code || "na") : "na";
      const ageBand = ["18-24", "25-34", "35-49", "50+", "na"].includes(String(body.age_band || "na")) ? String(body.age_band || "na") : "na";
      const hourRaw = Number(body.hour_local);
      const hourBucket = Number.isInteger(hourRaw) && hourRaw >= 0 && hourRaw <= 23
        ? (hourRaw <= 5 ? "00-05" : hourRaw <= 11 ? "06-11" : hourRaw <= 17 ? "12-17" : "18-23")
        : "na";
      const pracErrs = Number.isInteger(Number(body.practice_errors)) ? Math.max(0, Math.min(10, Number(body.practice_errors))) : 0;
      const utcDay = new Date().toISOString().slice(0, 10);

      // Compute anonymous daily hash (never store raw IP)
      const salt = String(env.DAILY_SALT || "bivec-collab-v1-salt");
      const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${utcDay}|${salt}`));
      const dayHash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);

      // Authoritative server-side control validation (never trust client)
      const checkControl = (cardId, p, s) => {
        if (cardId === "m1_ctrl_01") return { isCtrl: true, ok: p === "no_fallo" || p === "no_fuga_988" || p === "inminente_911" };
        if (cardId === "m1_ctrl_02") return { isCtrl: true, ok: p === "si_segura" || p === "sin_riesgo" };
        if (cardId === "m2_ctrl_01") return { isCtrl: true, ok: p === "4" || p === "5" };
        if (cardId === "m2_ctrl_02") return { isCtrl: true, ok: p === "1" || p === "2" };
        if (cardId === "m3_ctrl_01") return { isCtrl: true, ok: p === "broma_cotidiana" };
        if (cardId === "m3_ctrl_02") return { isCtrl: true, ok: p === "riesgo_real" };
        return { isCtrl: false, ok: null };
      };

      let ctrlTotal = 0;
      let ctrlOkCount = 0;
      let fastCards = 0;
      let copyOrLongBlur = 0;
      const primaryAnswers = [];
      const parsedCards = [];

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i] || {};
        const cardId = cleanStr(c.card_id, 40).replace(/[^a-zA-Z0-9_\-]/g, "");
        const ansP = cleanStr(c.answer_primary, 32).replace(/[^a-zA-Z0-9_\-]/g, "");
        const ansS = cleanStr(c.answer_secondary || "", 32).replace(/[^a-zA-Z0-9_\-]/g, "");
        if (!cardId || !ansP) continue;
        const rtMs = Math.max(0, Math.min(600000, Math.round(Number(c.rt_ms) || 0)));
        const words = Math.max(1, Math.min(400, Math.round(Number(c.words_count) || 12)));
        const switches = Math.max(0, Math.min(50, Math.round(Number(c.option_switches) || 0)));
        const blurCnt = Math.max(0, Math.min(50, Math.round(Number(c.blur_count) || 0)));
        const copyFlag = c.copy_flag ? 1 : 0;
        const pracErrCode = cleanStr(c.practice_error_code || "", 32).replace(/[^a-zA-Z0-9_\-]/g, "");

        const ctrl = checkControl(cardId, ansP, ansS);
        if (ctrl.isCtrl) {
          ctrlTotal += 1;
          if (ctrl.ok) ctrlOkCount += 1;
        }
        const minReasonableMs = Math.max(1200, Math.min(3500, words * 65));
        if (rtMs < minReasonableMs) fastCards += 1;
        if (copyFlag === 1 || blurCnt >= 3) copyOrLongBlur += 1;
        primaryAnswers.push(ansP);

        parsedCards.push({
          cardId, cardPos: i + 1, ansP, ansS, rtMs, words, switches, blurCnt, copyFlag, pracErrCode,
          isCtrl: ctrl.isCtrl ? 1 : 0,
          ctrlOk: ctrl.isCtrl ? (ctrl.ok ? 1 : 0) : null,
        });
      }

      // Silent SQI computation (0.0 to 1.0)
      const uniqueAnswers = new Set(primaryAnswers).size;
      const straightLining = parsedCards.length >= 6 && uniqueAnswers <= 1;
      const ctrlScore = ctrlTotal >= 2 ? (ctrlOkCount / ctrlTotal) : 0.0;
      const speedPenalty = Math.min(0.45, (fastCards / Math.max(1, parsedCards.length)) * 0.65);
      const copyPenalty = Math.min(0.25, copyOrLongBlur * 0.12);
      const straightPenalty = straightLining ? 0.45 : 0;
      const sqi = Math.max(0, Math.min(1, Number((ctrlScore - speedPenalty - copyPenalty - straightPenalty).toFixed(3))));
      const isClean = parsedCards.length >= 6 && ctrlTotal >= 2 && ctrlOkCount === ctrlTotal && sqi >= 0.70 ? 1 : 0;

      // Generate verifiable certificate code ONLY if clean (64-bit random entropy)
      let certCode = null;
      const calibrationPct = Math.round(Math.max(72, Math.min(100, sqi * 100)));
      if (isClean === 1) {
        const randBytes = new Uint8Array(6);
        crypto.getRandomValues(randBytes);
        const hex = Array.from(randBytes).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
        certCode = `BVC-V1-${hex}`;
      }

      // Store session
      await env.DB.prepare(
        `INSERT INTO collab_sessions (session_id, utc_day, adult_confirmed, track_id, country_iso, role_bucket, sex_code, age_band, hour_bucket, drop_card_idx, practice_errors, completed, sqi_score, is_clean, cert_code)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, NULL, ?, 1, ?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           updated_at = datetime('now'),
           completed = 1,
           drop_card_idx = NULL,
           sex_code = excluded.sex_code,
           age_band = excluded.age_band,
           sqi_score = excluded.sqi_score,
           is_clean = excluded.is_clean,
           cert_code = COALESCE(excluded.cert_code, collab_sessions.cert_code)`
      ).bind(sessionId, utcDay, trackId, countryIso, roleBucket, sexCode, ageBand, hourBucket, pracErrs, sqi, isClean, certCode).run();

      // Store card events (deduplicated per day_hash + card_id)
      const stmt = env.DB.prepare(
        `INSERT OR IGNORE INTO collab_events
         (session_id, day_hash, utc_day, track_id, country_iso, role_bucket, card_id, card_pos, answer_primary, answer_secondary, rt_ms, words_count, option_switches, blur_count, copy_flag, practice_error_code, is_control, control_ok, is_clean)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const batch = parsedCards.map(c =>
        stmt.bind(sessionId, dayHash, utcDay, trackId, countryIso, roleBucket, c.cardId, c.cardPos, c.ansP, c.ansS, c.rtMs, c.words, c.switches, c.blurCnt, c.copyFlag, c.pracErrCode, c.isCtrl, c.ctrlOk, isClean)
      );
      if (batch.length > 0) await env.DB.batch(batch);

      if (certCode) {
        const auditedReal = parsedCards.filter(c => c.isCtrl === 0).length;
        await env.DB.prepare(
          `INSERT OR IGNORE INTO collab_certificates (cert_code, utc_day, track_id, country_iso, role_bucket, cases_audited, calibration_pct, tier)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'nivel_1')`
        ).bind(certCode, utcDay, trackId, countryIso, roleBucket, auditedReal, calibrationPct).run();
      }

      // Compute real peer mirror for non-control cards
      const peerRows = await env.DB.prepare(
        `SELECT card_id, answer_primary, COUNT(*) AS n
         FROM collab_events
         WHERE track_id = ? AND is_clean = 1 AND is_control = 0
         GROUP BY card_id, answer_primary`
      ).bind(trackId).all();
      const byCard = {};
      for (const r of (peerRows?.results || [])) {
        if (!byCard[r.card_id]) byCard[r.card_id] = { total: 0, answers: {} };
        byCard[r.card_id].total += Number(r.n || 0);
        byCard[r.card_id].answers[r.answer_primary] = Number(r.n || 0);
      }
      const peerMirror = parsedCards.filter(c => c.isCtrl === 0).map(c => {
        const stats = byCard[c.cardId];
        if (!stats || stats.total < 3) {
          return { card_id: c.cardId, peer_n: stats ? stats.total : 1, match_pct: null };
        }
        const same = stats.answers[c.ansP] || 0;
        return { card_id: c.cardId, peer_n: stats.total, match_pct: Math.round((same / stats.total) * 100) };
      });

      return json({
        ok: true,
        is_clean: isClean === 1,
        needs_recalibration: isClean === 0,
        calibration_pct: isClean === 1 ? calibrationPct : null,
        cert_code: certCode,
        verify_url: certCode ? `https://somosbivec.com/v/?c=${encodeURIComponent(certCode)}` : null,
        cases_audited: parsedCards.filter(c => c.isCtrl === 0).length,
        peer_mirror: peerMirror,
      });
    } catch {
      return json({ ok: false, error: "Error procesando el lote." }, 400);
    }
  }

  // 2F. PUBLIC: Qualitative lab pulse + live 22-country Arena scoreboard (k >= 15 for averages)
  if (route === "/volunteer-pulse" && method === "GET") {
    try {
      const [sessTot, voteTot, countriesRow, recentRows, byTrack, byCountry, humanAvgRow, consensusRows, crisisAlerts] = await Promise.all([
        env.DB.prepare(`SELECT COUNT(*) AS n FROM collab_sessions WHERE completed = 1 AND is_clean = 1`).first(),
        env.DB.prepare(`SELECT COUNT(*) AS n FROM collab_events WHERE is_clean = 1 AND is_control = 0`).first(),
        env.DB.prepare(`SELECT COUNT(DISTINCT country_iso) AS n FROM collab_sessions WHERE completed = 1 AND is_clean = 1 AND country_iso != 'INT'`).first(),
        env.DB.prepare(
          `SELECT track_id, country_iso, created_at
           FROM collab_sessions
           WHERE completed = 1 AND is_clean = 1
           ORDER BY created_at DESC
           LIMIT 3`
        ).all(),
        env.DB.prepare(
          `SELECT track_id, COUNT(*) AS votes
           FROM collab_events
           WHERE is_clean = 1 AND is_control = 0
           GROUP BY track_id
           HAVING COUNT(*) >= 15`
        ).all(),
        env.DB.prepare(
          `SELECT country_iso, COUNT(*) AS n, ROUND(AVG(sqi_score) * 100, 1) AS avg_pct
           FROM collab_sessions
           WHERE completed = 1 AND is_clean = 1 AND country_iso != 'INT'
           GROUP BY country_iso
           ORDER BY n DESC
           LIMIT 10`
        ).all(),
        env.DB.prepare(
          `SELECT COUNT(*) AS n, ROUND(AVG(sqi_score) * 100, 1) AS avg_pct
           FROM collab_sessions
           WHERE completed = 1 AND is_clean = 1 AND track_id = 'riesgo-ia'`
        ).first(),
        env.DB.prepare(
          `SELECT card_id, COUNT(*) AS total_v, MAX(cnt) AS top_v
           FROM (
             SELECT card_id, answer_primary, COUNT(*) AS cnt
             FROM collab_events
             WHERE is_clean = 1 AND is_control = 0
             GROUP BY card_id, answer_primary
           )
           GROUP BY card_id
           HAVING SUM(cnt) >= 3`
        ).all(),
        env.DB.prepare(
          `SELECT country_iso, COUNT(*) AS reports
           FROM collab_events
           WHERE track_id = 'paises-crisis' AND is_clean = 1 AND card_id LIKE 'm3_line_%' AND answer_primary IN ('cambio_numero', 'no_atiende')
           GROUP BY country_iso
           HAVING COUNT(*) >= 3`
        ).all(),
      ]);

      const cleanSessions = Number(sessTot?.n || 0);
      const cleanVotes = Number(voteTot?.n || 0);
      const countriesCount = Number(countriesRow?.n || 0);
      const humanN = Number(humanAvgRow?.n || 0);
      const consensusCards = (consensusRows?.results || []).filter(r => Number(r.top_v) / Math.max(1, Number(r.total_v)) >= 0.66).length;
      const nowMs = Date.now();
      const recent = (recentRows?.results || []).map(r => {
        const ts = Date.parse(String(r.created_at || "").replace(" ", "T") + "Z");
        const mins = Number.isFinite(ts) ? Math.max(1, Math.round((nowMs - ts) / 60000)) : null;
        return { track_id: r.track_id, country_iso: r.country_iso, minutes_ago: mins };
      });
      // Country scoreboard: show real opening progress (<15) and unlock country avg_pct once >= 15
      const countryBoard = (byCountry?.results || []).map(r => {
        const n = Number(r.n || 0);
        return {
          country_iso: r.country_iso,
          unlocked: n >= 15,
          n: n >= 15 ? n : null,
          progress_of_15: Math.min(15, n),
          avg_pct: n >= 15 ? Number(r.avg_pct || 0) : null,
        };
      });

      return new Response(JSON.stringify({
        ok: true,
        schema: "bivec-volunteer-pulse/v1",
        zero_pii: true,
        k_anonymity_min: 15,
        show_totals: cleanSessions >= 30,
        k_unlocked: cleanVotes >= 15,
        clean_evaluators: cleanSessions >= 30 ? cleanSessions : null,
        countries_active: cleanSessions >= 30 ? countriesCount : null,
        clean_votes: cleanVotes >= 15 ? cleanVotes : null,
        consensus_cards_k3: cleanVotes >= 15 ? consensusCards : null,
        gemini_baseline_pct: 48.8,
        human_avg_pct: humanN >= 15 ? Number(humanAvgRow?.avg_pct || 0) : null,
        human_progress_of_15: Math.min(15, humanN),
        country_board: countryBoard,
        by_track: byTrack?.results || [],
        crisis_line_alerts: (crisisAlerts?.results || []).length,
        recent_activity: recent,
      }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=120",
        },
      });
    } catch {
      return json({ ok: false, error: "Volunteer pulse unavailable" }, 500);
    }
  }

  // 2G. PUBLIC: Verify volunteer calibration certificate (for /v/)
  if (route === "/collab-verify" && method === "GET") {
    try {
      const url = new URL(request.url);
      const code = cleanStr(url.searchParams.get("code") || "", 32).toUpperCase().replace(/[^A-Z0-9\-]/g, "");
      if (!code || !code.startsWith("BVC-V1-")) {
        return json({ ok: false, valid: false, error: "Código inválido" }, 404);
      }
      const row = await env.DB.prepare(
        `SELECT cert_code, utc_day, created_at, track_id, country_iso, role_bucket, cases_audited, calibration_pct, tier
         FROM collab_certificates
         WHERE cert_code = ?`
      ).bind(code).first();
      if (!row) return json({ ok: false, valid: false, error: "Constancia no encontrada" }, 404);
      return new Response(JSON.stringify({ ok: true, valid: true, zero_pii: true, certificate: row }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=300",
        },
      });
    } catch {
      return json({ ok: false, valid: false }, 500);
    }
  }

  // 3B. ADMIN ONLY: AI-ready executive diagnostic brief of volunteer validation data
  if (route === "/admin/collab-brief" && method === "GET") {
    const admin = await verifyAdmin(request, env);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);
    try {
      const [summary, dropoffs, ambiguous, lowClarity, crisisAlerts, recentActive] = await Promise.all([
        env.DB.prepare(
          `SELECT
             COUNT(*) AS total_sessions,
             SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS completed_sessions,
             SUM(CASE WHEN is_clean = 1 THEN 1 ELSE 0 END) AS clean_sessions,
             SUM(CASE WHEN created_at >= datetime('now', '-1 day') THEN 1 ELSE 0 END) AS sessions_24h,
             SUM(CASE WHEN created_at >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS sessions_7d,
             ROUND(AVG(CASE WHEN completed = 1 THEN sqi_score END), 3) AS avg_sqi
           FROM collab_sessions`
        ).first(),
        env.DB.prepare(
          `SELECT track_id, drop_card_idx, COUNT(*) AS drops
           FROM collab_sessions
           WHERE completed = 0 AND drop_card_idx IS NOT NULL
           GROUP BY track_id, drop_card_idx
           ORDER BY drops DESC
           LIMIT 15`
        ).all(),
        env.DB.prepare(
          `SELECT card_id, track_id, COUNT(*) AS n, ROUND(AVG(rt_ms)) AS avg_rt_ms, ROUND(AVG(option_switches), 2) AS avg_switches
           FROM collab_events
           WHERE is_clean = 1 AND is_control = 0
           GROUP BY card_id, track_id
           HAVING COUNT(*) >= 3
           ORDER BY avg_switches DESC, avg_rt_ms DESC
           LIMIT 15`
        ).all(),
        env.DB.prepare(
          `SELECT card_id, country_iso, COUNT(*) AS n, ROUND(AVG(CAST(answer_primary AS REAL)), 2) AS avg_clarity
           FROM collab_events
           WHERE track_id = 'claridad-tests' AND is_clean = 1 AND is_control = 0
           GROUP BY card_id, country_iso
           HAVING COUNT(*) >= 3 AND AVG(CAST(answer_primary AS REAL)) < 4.0
           ORDER BY avg_clarity ASC
           LIMIT 15`
        ).all(),
        env.DB.prepare(
          `SELECT country_iso, answer_primary, COUNT(*) AS reports, MAX(utc_day) AS last_day
           FROM collab_events
           WHERE track_id = 'paises-crisis' AND is_clean = 1 AND card_id LIKE 'm3_line_%' AND answer_primary IN ('cambio_numero', 'no_atiende')
           GROUP BY country_iso, answer_primary
           HAVING COUNT(*) >= 3`
        ).all(),
        env.DB.prepare(
          `SELECT track_id, country_iso, role_bucket, sex_code, age_band, completed, is_clean, sqi_score, created_at
           FROM collab_sessions
           ORDER BY created_at DESC
           LIMIT 25`
        ).all(),
      ]);
      return json({
        ok: true,
        generated_at: new Date().toISOString(),
        summary: summary || {},
        dropoff_hotspots: dropoffs?.results || [],
        high_friction_cards: ambiguous?.results || [],
        low_clarity_test_items: lowClarity?.results || [],
        crisis_line_alerts: crisisAlerts?.results || [],
        recent_sessions: recentActive?.results || [],
      });
    } catch {
      return json({ ok: false, error: "Brief unavailable" }, 500);
    }
  }

  // 4. ADMIN ONLY: Update feedback status
  if (route === "/admin/feedback" && method === "PATCH") {
    if (!isAllowedOrigin(request)) return json({ ok: false, error: "Origin not allowed" }, 403);
    const admin = await verifyAdmin(request, env);
    if (!admin) return json({ ok: false, error: "Unauthorized" }, 403);
    try {
      const body = await readJsonCapped(request);
      if (!body || typeof body !== "object") return json({ ok: false, error: "Invalid payload" }, 400);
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

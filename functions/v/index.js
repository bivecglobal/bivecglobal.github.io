/**
 * Dynamic Open Graph & Twitter Card rewriter for verified volunteer certificates at /v/?c=BVC-*
 * Zero PII leakage: only displays participant name when pub = 1 AND approved = 1,
 * and strictly enforces COALESCE(quality, 1) != 0 before rewriting metadata.
 */

const PAIS = {
  AR: "Argentina", BO: "Bolivia", CL: "Chile", CO: "Colombia", CR: "Costa Rica",
  CU: "Cuba", DO: "República Dominicana", EC: "Ecuador", ES: "España",
  US: "Estados Unidos", GQ: "Guinea Ecuatorial", GT: "Guatemala", HN: "Honduras",
  MX: "México", NI: "Nicaragua", PA: "Panamá", PY: "Paraguay", PE: "Perú",
  PR: "Puerto Rico", SV: "El Salvador", UY: "Uruguay", VE: "Venezuela", XX: "Español"
};

const PROG = {
  SM: {
    title: "Colaboración en Seguridad de IA (BIVEC-PSY)",
    desc: "Constancia verificada de colaboración voluntaria evaluando casos ficticios de crisis y expresiones locales en español.",
    img: "https://somosbivec.com/voluntariado/fin-mirada.png"
  },
  CL: {
    title: "Revisión Lingüística Abierta (BIVEC)",
    desc: "Constancia verificada de revisión lingüística abierta de preguntas psicométricas gratuitas en español.",
    img: "https://somosbivec.com/voluntariado/fin-claridad.png"
  },
  AI: {
    title: "Auditoría Ciega de Seguridad en IA (BIVEC-PSY)",
    desc: "Constancia verificada de auditoría ciega de respuestas de inteligencia artificial ante escenarios ficticios de crisis.",
    img: "https://somosbivec.com/voluntariado/fin-auditoria.png"
  },
  LN: {
    title: "Mapeo Abierto de Acceso y Barreras en Crisis (BIVEC-PSY)",
    desc: "Constancia verificada de aporte abierto sobre conocimiento y barreras de acceso a líneas gratuitas de ayuda en 22 países.",
    img: "https://somosbivec.com/voluntariado/fin-lineas.png"
  }
};

export async function onRequest({ request, env, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const url = new URL(request.url);
  const raw = (url.searchParams.get("c") || url.searchParams.get("code") || "").trim().toUpperCase();
  const m = /^BVC-(SM|CL|AI|LN)-[0-9A-F]{10}$/.exec(raw);
  if (!m || !env?.DB) return next();

  const res = await next();
  const ct = res.headers.get("content-type") || "";
  if (!res.ok || !ct.includes("text/html")) return res;

  try {
    const row = await env.DB.prepare(
      `SELECT cert, country, created_at, is_test,
              CASE WHEN pub = 1 AND approved = 1 THEN name END AS name
         FROM mirada_sessions
        WHERE cert = ? AND COALESCE(quality, 1) != 0`
    ).bind(raw).first();

    if (!row || row.is_test === 1) return res;

    const info = PROG[m[1]];
    const pais = PAIS[row.country] || "Español";
    const fecha = String(row.created_at || "").slice(0, 10);
    const holder = row.name ? `${row.name} — ` : "";
    const ogTitle = `${holder}${info.title} | BIVEC Open Lab`;
    const ogDesc = `${info.desc} País: ${pais}. Código verificado ${row.cert}${fecha ? ` (${fecha})` : ""}.`;
    const canonicalUrl = `https://somosbivec.com/v/?c=${encodeURIComponent(row.cert)}`;

    const rewritten = new HTMLRewriter()
      .on("title", {
        element(el) { el.setInnerContent(ogTitle); }
      })
      .on('meta[name="description"]', {
        element(el) { el.setAttribute("content", ogDesc); }
      })
      .on('meta[property="og:title"]', {
        element(el) { el.setAttribute("content", ogTitle); }
      })
      .on('meta[property="og:description"]', {
        element(el) { el.setAttribute("content", ogDesc); }
      })
      .on('meta[property="og:url"]', {
        element(el) { el.setAttribute("content", canonicalUrl); }
      })
      .on('meta[property="og:image"]', {
        element(el) { el.setAttribute("content", info.img); }
      })
      .on('meta[name="twitter:image"]', {
        element(el) { el.setAttribute("content", info.img); }
      })
      .on("head", {
        element(el) {
          const escAttr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
          el.append(
            `<meta name="twitter:title" content="${escAttr(ogTitle)}" />\n` +
            `<meta name="twitter:description" content="${escAttr(ogDesc)}" />\n`,
            { html: true }
          );
        }
      })
      .transform(res);

    const headers = new Headers(rewritten.headers);
    headers.set("Cache-Control", "public, max-age=300");
    return new Response(rewritten.body, { status: rewritten.status, headers });
  } catch (err) {
    console.error("v-og", err?.message);
    return res;
  }
}

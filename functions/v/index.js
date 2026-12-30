/**
 * Dynamic Open Graph & Twitter Card rewriter for verified volunteer certificates at /v/?c=BVC-*
 * Zero PII leakage: only displays participant name when pub = 1 AND approved = 1,
 * and strictly enforces COALESCE(quality, 1) != 0 before rewriting metadata.
 */

import { IDIOMAS } from "../_mirada_idiomas.js";

/** Vista previa al compartir en los otros idiomas. Solo el Voluntariado 1 existe en ellos. */
const OTROS = {
  "/en/verify/": { l: "en", t: "AI Safety Collaboration (BIVEC-PSY)", d: "Verified certificate of voluntary work reviewing fictional crisis messages.", p: "Country", c: "Verified code", otro: "Another country" },
  "/pt/verificar/": { l: "pt", loc: "pt-BR", t: "Colaboração em Segurança de IA (BIVEC-PSY)", d: "Declaração verificada de colaboração voluntária na revisão de mensagens fictícias de crise.", p: "País", c: "Código verificado", otro: "Outro país" },
  "/fr/verifier/": { l: "fr", t: "Collaboration en sécurité de l'IA (BIVEC-PSY)", d: "Attestation vérifiée de contribution bénévole à l'examen de messages de crise fictifs.", p: "Pays", c: "Code vérifié", otro: "Autre pays" },
};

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
const ruta = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/", O = OTROS[ruta];
    const bases = [["es", env.DB], ...Object.entries(IDIOMAS).map(([l, x]) => [l, env[x.db]])].sort((a, b) => (b[0] === (O?.l || "es")) - (a[0] === (O?.l || "es")));
    let row = null;
    for (const [, base] of bases) {
      if (!base || row) continue;
      try { row = await base.prepare(
      `SELECT cert, country, created_at, is_test,
              CASE WHEN pub = 1 AND approved = 1 THEN name END AS name
         FROM mirada_sessions
        WHERE cert = ? AND COALESCE(quality, 1) != 0`
      ).bind(raw).first(); } catch (e) { console.error("v-og base", e?.message); }
    }

    if (!row || row.is_test === 1) return res;

    const info = O && m[1] === "SM" ? { title: O.t, desc: O.d, img: `https://somosbivec.com/voluntariado/og-${O.l}.png` } : PROG[m[1]];
    let pais = PAIS[row.country];
    if (O || !pais) { try { pais = row.country === "XX" ? O?.otro : new Intl.DisplayNames([O?.loc || O?.l || "es"], { type: "region" }).of(row.country); } catch { pais = row.country; } }
    const fecha = String(row.created_at || "").slice(0, 10);
    const holder = row.name ? `${row.name} — ` : "";
    const ogTitle = `${holder}${info.title} | BIVEC Open Lab`;
    const ogDesc = `${info.desc} ${O?.p || "País"}: ${pais}. ${O?.c || "Código verificado"} ${row.cert}${fecha ? ` (${fecha})` : ""}.`;
    const canonicalUrl = `https://somosbivec.com${O ? ruta : "/v/"}?c=${encodeURIComponent(row.cert)}`;

    let sawTwTitle = false, sawTwDesc = false;
    const escAttr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
      .on('meta[name="twitter:title"]', {
        element(el) { sawTwTitle = true; el.setAttribute("content", ogTitle); }
      })
      .on('meta[name="twitter:description"]', {
        element(el) { sawTwDesc = true; el.setAttribute("content", ogDesc); }
      })
      .on("head", {
        element(el) {
          el.onEndTag(end => {
            let extra = "";
            if (!sawTwTitle) extra += `<meta name="twitter:title" content="${escAttr(ogTitle)}" />\n`;
            if (!sawTwDesc) extra += `<meta name="twitter:description" content="${escAttr(ogDesc)}" />\n`;
            if (extra) end.before(extra, { html: true });
          });
        }
      })
      .transform(res);

    const headers = new Headers(rewritten.headers);
    headers.set("Cache-Control", "public, max-age=300");
    headers.set("CDN-Cache-Control", "public, max-age=300");
    return new Response(rewritten.body, { status: rewritten.status, headers });
  } catch (err) {
    console.error("v-og", err?.message);
    return res;
  }
}

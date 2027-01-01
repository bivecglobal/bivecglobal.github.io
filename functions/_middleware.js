/**
 * BIVEC Open Lab — Hardened Markdown for Agents Middleware (Accept: text/markdown · v477)
 * Static assets are excluded via /_routes.json so Pages Functions execute ONLY on HTML/API routes.
 * Fixes v476 table-swallow bug (< inside cells), double entity decoding, YAML escaping,
 * RFC 9110 Accept q-value parsing, unguarded new URL(), and Vary/CDN cache isolation.
 */

const NAMED_ENTITIES = {
  nbsp: " ",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  middot: "·",
  mdash: "—",
  ndash: "–",
  rarr: "→",
  larr: "←",
  harr: "↔",
  le: "≤",
  ge: "≥",
  minus: "−",
  times: "×",
  plusmn: "±",
  ne: "≠",
  approx: "≈",
  deg: "°",
  copy: "©",
  euro: "€",
  hellip: "…",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  chi: "χ",
  omega: "ω",
  rho: "ρ",
  sigma: "σ",
  mu: "μ",
  sup2: "²",
  sup3: "³",
  laquo: "«",
  raquo: "»",
};

function decodeEntities(s) {
  return String(s || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&([a-z][a-z0-9]{1,8});/gi, (m, name) => {
      const low = name.toLowerCase();
      if (low === "amp") return m; // decode &amp; strictly LAST to prevent double-decoding
      return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, low) ? NAMED_ENTITIES[low] : m;
    })
    .replace(/&amp;/gi, "&");
}

function yamlStr(s) {
  return JSON.stringify(decodeEntities(String(s || "")).replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim());
}

function prefersMarkdown(acceptHeader) {
  const raw = String(acceptHeader || "").trim();
  if (!raw || !raw.toLowerCase().includes("text/markdown")) return false;
  let mdQ = -1;
  let htmlQ = -1;
  for (const part of raw.split(",")) {
    const segs = part.trim().split(";").map((x) => x.trim().toLowerCase());
    const type = segs[0];
    let q = 1.0;
    for (let i = 1; i < segs.length; i++) {
      if (segs[i].startsWith("q=")) {
        const parsed = parseFloat(segs[i].slice(2));
        if (Number.isFinite(parsed)) q = Math.max(0, Math.min(1, parsed));
      }
    }
    if (type === "text/markdown") mdQ = Math.max(mdQ, q);
    else if (type === "text/html") htmlQ = Math.max(htmlQ, q);
  }
  return mdQ > 0 && mdQ >= htmlQ;
}

function safeAbsUrl(href, baseUrl) {
  try {
    const u = new URL(href, baseUrl);
    if (u.protocol === "http:" || u.protocol === "https:" || u.protocol === "mailto:") {
      return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function stripBlockTag(html, tag) {
  const openRe = new RegExp(`<${tag}\\b[^>]*>`, "i");
  const closeRe = new RegExp(`<\\/${tag}\\s*>`, "i");
  let out = html;
  let guard = 0;
  while (guard++ < 400) {
    const om = openRe.exec(out);
    if (!om) break;
    const afterOpen = om.index + om[0].length;
    const cm = closeRe.exec(out.slice(afterOpen));
    if (!cm) {
      out = out.slice(0, om.index);
      break;
    }
    out = out.slice(0, om.index) + out.slice(afterOpen + cm.index + cm[0].length);
  }
  return out;
}

function htmlToMarkdown(html, url) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const langMatch = html.match(/<html[^>]+lang=["']([^"']+)["']/i);

  const mains = [...html.matchAll(/<main\b[^>]*>([\s\S]*?)<\/main>/gi)];
  let body = mains.length ? mains.map((m) => m[1]).join("\n\n") : html;

  // Strip non-content elements iteratively (zero quadratic backtracking)
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  for (const tag of ["script", "style", "svg", "noscript", "template", "iframe", "nav", "select", "textarea"]) {
    body = stripBlockTag(body, tag);
  }
  // Remove hidden UI screens & empty form controls
  body = body.replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, "");

  // Protect <pre><code> blocks as fenced Markdown before tag stripping
  const codeBlocks = [];
  body = body.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    if (!text) return "";
    const tok = `\u0000CODE_${codeBlocks.length}\u0000`;
    codeBlocks.push("\n\n```\n" + text + "\n```\n\n");
    return tok;
  });

  // Convert tables to Markdown — keep entities ENCODED until the very end so `<` never triggers tag-stripper!
  const tableBlocks = [];
  body = body.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_, tbl) => {
    const rows = [];
    const trMatches = tbl.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = (tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || []).map((c) =>
        c.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().replace(/\|/g, "\\|")
      );
      if (cells.length) rows.push(cells);
    }
    if (!rows.length) return "";
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r) => r.concat(Array(Math.max(0, width - r.length)).fill(""));
    const mdRows = [
      "| " + pad(rows[0]).join(" | ") + " |",
      "| " + Array(width).fill("---").join(" | ") + " |",
      ...rows.slice(1).map((r) => "| " + pad(r).join(" | ") + " |"),
    ];
    const tok = `\u0000TBL_${tableBlocks.length}\u0000`;
    tableBlocks.push("\n\n" + mdRows.join("\n") + "\n\n");
    return tok;
  });

  // Headings, links, lists, paragraphs (all before final tag strip)
  body = body
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, "\n\n# $1\n\n")
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, "\n\n## $1\n\n")
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, "\n\n### $1\n\n")
    .replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, "\n\n#### $1\n\n")
    .replace(/<a\b[^>]*href=(?:"([^"#][^"]*)"|'([^'#][^']*)')[^>]*>([\s\S]*?)<\/a>/gi, (_, h1, h2, text) => {
      const href = (h1 || h2 || "").trim();
      const clean = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (!clean) return "";
      const abs = safeAbsUrl(href, url);
      return abs ? `[${clean}](${abs})` : clean;
    })
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<\/(p|div|section|article|summary|tr|dt|dd|figcaption)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  // Restore protected tables & code fences, then decode all HTML entities ONCE at the very end
  body = body
    .replace(/\u0000TBL_(\d+)\u0000/g, (_, idx) => tableBlocks[Number(idx)] || "")
    .replace(/\u0000CODE_(\d+)\u0000/g, (_, idx) => codeBlocks[Number(idx)] || "");

  body = decodeEntities(body)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  const header = [
    "---",
    `title: ${yamlStr(titleMatch ? titleMatch[1] : "BIVEC Open Lab")}`,
    `canonical: ${yamlStr(canonMatch ? canonMatch[1] : url)}`,
    `lang: ${yamlStr(langMatch ? langMatch[1] : "es")}`,
    descMatch ? `description: ${yamlStr(descMatch[1])}` : null,
    'publisher: "BIVEC Open Lab (https://somosbivec.com)"',
    'privacy: "0-PII, 100% browser-local"',
    "---",
    "",
  ]
    .filter((x) => x !== null)
    .join("\n");

  return header + body + "\n";
}

export async function onRequest(context) {
  const { request, next } = context;
  if (request.method !== "GET" && request.method !== "HEAD") return next();

  const accept = request.headers.get("Accept") || "";
  const wantsMd = prefersMarkdown(accept);

  if (!wantsMd) {
    const res = await next();
    const ctype = (res.headers.get("Content-Type") || "").toLowerCase();
    if (res.ok && ctype.includes("text/html") && !(res.headers.get("Vary") || "").toLowerCase().includes("accept")) {
      const h = new Headers(res.headers);
      h.append("Vary", "Accept");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return next();
  }
  if (url.pathname.startsWith("/api/") || /\.(js|css|json|xml|pdf|png|webp|svg|woff2|ico|txt|csv|xlsx|docx|sav)$/i.test(url.pathname)) {
    return next();
  }

  const res = await next();
  const ctype = (res.headers.get("Content-Type") || "").toLowerCase();
  if (!res.ok || !ctype.includes("text/html")) return res;

  const html = await res.text();
  const md = htmlToMarkdown(html, request.url);
  const headers = new Headers(res.headers);
  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.set("Vary", "Accept");
  headers.set("Cache-Control", "private, no-store");
  headers.set("CDN-Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Markdown-Tokens", String(Math.ceil(md.length / 4)));
  headers.delete("Content-Length");

  return new Response(request.method === "HEAD" ? null : md, {
    status: res.status,
    headers,
  });
}

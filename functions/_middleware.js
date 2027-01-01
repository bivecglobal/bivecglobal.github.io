/**
 * BIVEC Open Lab — Markdown for Agents Middleware (Accept: text/markdown)
 * Zero-overhead passthrough for normal browsers and API routes.
 * When an AI agent explicitly sends `Accept: text/markdown` on a public HTML route,
 * strips chrome/scripts/styles and returns clean, quotable Markdown with `Vary: Accept`.
 */

function decodeEntities(s) {
  return String(s || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&middot;/g, "·")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&rarr;/g, "→")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    });
}

function htmlToMarkdown(html, url) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
  const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const langMatch = html.match(/<html[^>]+lang=["']([^"']+)["']/i);

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = mainMatch ? mainMatch[1] : html;

  // Strip non-content elements
  body = body
    .replace(/<(script|style|svg|noscript|template|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Convert simple tables to Markdown tables
  body = body.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_, tbl) => {
    const rows = [];
    const trMatches = tbl.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (const tr of trMatches) {
      const cells = (tr.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]>/gi) || []).map((c) =>
        decodeEntities(c.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).replace(/\|/g, "\\|")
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
    return "\n\n" + mdRows.join("\n") + "\n\n";
  });

  // Headings, links, lists, paragraphs
  body = body
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, "\n\n# $1\n\n")
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, "\n\n## $1\n\n")
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, "\n\n### $1\n\n")
    .replace(/<a\b[^>]*href=["']([^"'#][^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => {
      const clean = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const abs = href.startsWith("http") ? href : new URL(href, url).toString();
      return clean ? `[${clean}](${abs})` : "";
    })
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<\/(p|div|section|article|summary|tr)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  body = decodeEntities(body)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  const header = [
    "---",
    `title: "${decodeEntities(titleMatch ? titleMatch[1].trim() : "BIVEC Open Lab").replace(/"/g, "'")}"`,
    `canonical: "${canonMatch ? canonMatch[1] : url}"`,
    `lang: "${langMatch ? langMatch[1] : "es"}"`,
    descMatch ? `description: "${decodeEntities(descMatch[1]).replace(/"/g, "'")}"` : null,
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

  const accept = (request.headers.get("Accept") || "").toLowerCase();
  const wantsMd = accept.includes("text/markdown") && !accept.includes("text/html");
  if (!wantsMd) return next();

  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/") || /\.(js|css|json|xml|pdf|png|webp|svg|woff2|ico|txt|csv|xlsx|docx)$/i.test(url.pathname)) {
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
  headers.set("X-Markdown-Tokens", String(Math.ceil(md.length / 4)));
  headers.delete("Content-Length");

  return new Response(request.method === "HEAD" ? null : md, {
    status: res.status,
    headers,
  });
}

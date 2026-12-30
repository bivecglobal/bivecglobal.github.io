/**
 * Edge fast-path for LinkedIn job-ad links pointing to /voluntariado/?de=li_*
 * Sends LinkedIn applicants straight into /segunda-mirada/?de=... (0 extra clicks,
 * preserving full source tracking) while keeping /voluntariado/ normal for web/Google visitors.
 */
/** Cada página de voluntariado lleva al ejercicio en su mismo idioma. */
const DESTINO = { "/en/volunteering/": "/en/volunteering/crisis-chat/", "/pt/voluntariado/": "/pt/voluntariado/apoio-em-crise/", "/fr/benevolat/": "/fr/benevolat/soutien-en-crise/" };
export async function onRequest({ request, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const url = new URL(request.url);
  const de = (url.searchParams.get("de") || "").trim();
  if (/^(?:li(?:_[a-z]{2,8})?|linkedin(?:_[a-z]{2,8})?)$/i.test(de)) {
    const clean = de.replace(/[^\w-]/g, "").slice(0, 24);
    const target = new URL(DESTINO[url.pathname.replace(/\/?$/, "/")] || "/segunda-mirada/", url.origin);
    target.searchParams.set("de", clean);
    if (url.searchParams.has("prueba")) target.searchParams.set("prueba", "1");
    if (url.searchParams.has("nuevo")) target.searchParams.set("nuevo", "1");
    return new Response(null, {
      status: 302,
      headers: {
        Location: target.toString(),
        "Cache-Control": "no-store",
      },
    });
  }
  return next();
}

/**
 * Edge fast-path for LinkedIn job-ad links pointing to /voluntariado/?de=li_*
 * Sends LinkedIn applicants straight into /segunda-mirada/?de=... (0 extra clicks,
 * preserving full source tracking) while keeping /voluntariado/ normal for web/Google visitors.
 */
/** Cada página de voluntariado lleva al ejercicio en su mismo idioma. */
const DESTINO = { "/en/volunteering/": "/en/volunteering/crisis-chat/", "/pt/voluntariado/": "/pt/voluntariado/apoio-em-crise/", "/fr/benevolat/": "/fr/benevolat/soutien-en-crise/" };
const TRACKS = { mirada: "/segunda-mirada/", claridad: "/claridad/", auditoria: "/auditoria-ia/", lineas: "/lineas-ayuda/" };
export async function onRequest({ request, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/?$/, "/");
  const deRaw = (url.searchParams.get("de") || "").trim();
  const utm = (url.searchParams.get("utm_source") || "").trim().toLowerCase();
  const de = deRaw || (utm === "linkedin" ? "linkedin" : "");
  const track = (url.searchParams.get("track") || "").trim().toLowerCase();
  const isTrack = path === "/voluntariado/" && Boolean(TRACKS[track]);
  const isLinkedIn = /^(?:li(?:_[a-z0-9_-]{2,20})?|linkedin(?:_[a-z0-9_-]{2,20})?)$/i.test(de);
  if (isTrack || isLinkedIn) {
    const dest = isTrack ? TRACKS[track] : (DESTINO[path] || "/segunda-mirada/");
    const target = new URL(dest, url.origin);
    const clean = de.replace(/[^\w-]/g, "").slice(0, 24);
    if (clean) target.searchParams.set("de", clean);
    const pais = (url.searchParams.get("pais") || "").trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(pais)) target.searchParams.set("pais", pais);
    if (url.searchParams.has("prueba")) target.searchParams.set("prueba", "1");
    if (url.searchParams.has("test")) target.searchParams.set("test", "1");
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

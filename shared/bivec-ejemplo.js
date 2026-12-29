/* BIVEC · Cuenta de ejemplo. Personas y respuestas inventadas, con las respuestas reales del servidor ya grabadas en /ejemplo/datos/.
   Solo se carga con ?ejemplo=1 o con un código DEMO1…DEMO7. No envía ni guarda nada: ni en el servidor ni en la cuenta de quien mira. */
(function (w, d) {
  "use strict";
  if (w.BivecEjemplo) return;
  var V = "20261229v376", TOK = "cuenta-de-ejemplo", SP = Storage.prototype, G = SP.getItem, S = SP.setItem, X = SP.removeItem, LS = w.localStorage, SS = w.sessionStorage, real = w.fetch.bind(w);
  var libre = /^bivec:(theme|lang)$/;
  // Todo lo que las páginas guarden aquí queda aparte, para no tocar los datos de la cuenta verdadera.
  SP.getItem = function (k) { k = String(k); if (libre.test(k)) return G.call(this, k); if (this === LS && k === "bivec:session") return TOK; return G.call(SS, (this === LS ? "ejL:" : "ejS:") + k); };
  SP.setItem = function (k, v) { k = String(k); if (libre.test(k)) return S.call(this, k, v); if (k === "bivec:session") return; S.call(SS, (this === LS ? "ejL:" : "ejS:") + k, String(v)); };
  SP.removeItem = function (k) { k = String(k); if (libre.test(k)) return X.call(this, k); X.call(SS, (this === LS ? "ejL:" : "ejS:") + k); };
  SP.clear = function () { var q = this === LS ? "ejL:" : "ejS:", l = [], i; for (i = 0; i < SS.length; i++) if (SS.key(i).indexOf(q) === 0) l.push(SS.key(i)); l.forEach(function (k) { X.call(SS, k); }); };
  function plan() { return G.call(SS, "ejemplo:plan") === "pago" ? "pago" : "gratis"; }
  var cajas = {};
  function caja(n) { return cajas[n] = cajas[n] || real("/ejemplo/datos/" + n + ".json?v=" + V).then(function (r) { if (!r.ok) throw new Error("sin ejemplo"); return r.json(); }); }
  function resp(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json" } }); }
  function saca(x, k) { var p = x.pago[k], g = x.gratis[k]; if (plan() === "pago" || g === undefined) return p; return g.__d ? Object.assign({}, p, g.__d) : g; }
  function da(v) { return v === undefined ? resp({ error: "Esto no está en el ejemplo." }, 404) : v.__e ? resp({ error: v.error || "No disponible en este plan." }, v.__e) : resp(v); }
  var NO = "Es una cuenta de ejemplo: aquí no se guardan cambios. En tu cuenta sí funciona.";
  function logos(m, u, b) { var l = JSON.parse(G.call(SS, "ejemplo:logos") || "[]"); if (m === "POST") l.unshift({ id: "e" + Date.now(), name: b.name || "", data: b.data }); if (m === "DELETE") l = l.filter(function (x) { return x.id !== u.searchParams.get("id"); }); if (m !== "GET") S.call(SS, "ejemplo:logos", JSON.stringify(l)); return resp({ ok: true, logos: l }); }
  w.fetch = async function (q, o) {
    var url = new URL(typeof q === "string" ? q : q.url || String(q), location.href), m = String((o && o.method) || (q && q.method) || "GET").toUpperCase(), p = url.pathname, c;
    if (p.indexOf("/api/") !== 0) return real(q, o);
    if (p === "/api/mi/logos") return logos(m, url, o && o.body ? JSON.parse(o.body) : {});
    if (/^\/api\/(ops|track|telemetry)\b/.test(p)) return resp({ ok: true });
    if (p === "/api/submit") return resp({ ok: true, stored: false, tier: "discard" });
    if (p === "/api/institutional/request") return resp({ error: "Es una cuenta de ejemplo: aquí no se pide ningún pago." }, 403);
    if (m !== "GET" && m !== "HEAD") return resp({ error: NO }, 403);
    if (p === "/api/me") { var yo = JSON.parse(JSON.stringify((await caja("cuenta")).me[plan()])); yo.projects.sort(function (a, b) { return a.name < b.name ? -1 : 1; }); return resp(yo); }
    if (p === "/api/geo") return resp({ ok: true, country: "EC" });
    if (p === "/api/billing/config") return resp({ ok: true, enabled: false });
    if ((c = p.match(/^\/api\/studies\/([^/]+)\/(summary|export|meta|protocols\/(\d+))$/i))) {
      var x; try { x = await caja(decodeURIComponent(c[1]).toUpperCase()); } catch (e) { return resp({ error: "Esto no está en el ejemplo." }, 404); }
      if (c[3]) return da(saca(x.p, c[3]));
      if (c[2] === "export" && url.searchParams.get("include_partner") && x.r.pago["export?include_partner=1"]) return da(saca(x.r, "export?include_partner=1"));
      return da(saca(x.r, c[2]));
    }
    return resp({ error: "Esto no está en el ejemplo." }, 404);
  };
  // Quien vuelve a «Mi cuenta» sigue dentro del ejemplo.
  d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.closest(".ejb")) return; try { var u = new URL(a.href, location.href); if (u.origin === location.origin && /^\/app\/?(index\.html)?$/.test(u.pathname) && !u.searchParams.has("ejemplo")) { u.searchParams.set("ejemplo", "1"); a.href = u.href; } } catch (x) {} }, true);
  function barra() {
    if (d.querySelector(".ejb") || !d.body) return; var s = d.createElement("style");
    s.textContent = ".ejb{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 14px;background:#142B47;color:#fff;padding:8px 14px;font:500 15px/1.35 Inter,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;position:relative;z-index:60}.ejb>span{flex:0 1 auto}.ejb div{display:flex;background:#ffffff1f;border-radius:10px;padding:3px}.ejb button,.ejb a{font:600 14.5px/1 inherit;font-family:inherit;min-height:42px;padding:0 13px;border:0;border-radius:8px;background:transparent;color:#fff;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}.ejb button[aria-pressed=true]{background:#fff;color:#142B47}.ejb a{text-decoration:underline;text-underline-offset:3px;padding:0 6px}.ejb :focus-visible{outline:3px solid #5EEAD4;outline-offset:2px}@media print{.ejb{display:none}}";
    d.head.appendChild(s); var b = d.createElement("div"), pl = plan(), enApp = /^\/app\//.test(location.pathname); b.className = "ejb no-print"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Cuenta de ejemplo");
    b.innerHTML = '<span>Ejemplo con personas inventadas</span><div role="group" aria-label="Ver como"><button type="button" data-pl="gratis" aria-pressed="' + (pl === "gratis") + '">Gratis</button><button type="button" data-pl="pago" aria-pressed="' + (pl === "pago") + '">Pagado</button></div>' + (enApp ? '<a href="/app/">Salir</a>' : '<a href="/app/?ejemplo=1">Ver todos</a>');
    b.addEventListener("click", function (e) { var t = e.target.closest("[data-pl]"); if (!t || t.dataset.pl === plan()) return; S.call(SS, "ejemplo:plan", t.dataset.pl); var l = [], i; for (i = 0; i < SS.length; i++) if (/^ejS:/.test(SS.key(i))) l.push(SS.key(i)); l.forEach(function (k) { X.call(SS, k); }); location.reload(); });
    d.body.insertBefore(b, d.body.firstChild);
    var n = d.createElement("meta"); n.name = "robots"; n.content = "noindex"; d.head.appendChild(n);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", barra); else barra();
  w.BivecEjemplo = { plan: plan };
})(window, document);

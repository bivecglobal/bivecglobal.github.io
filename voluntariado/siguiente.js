/* Al terminar una historia: guarda en este aparato cuáles ya hiciste y sugiere la siguiente.
   La sugerencia sale de reglas a la vista: tu profesión, lo que hiciste en la historia y a cuál le faltan personas.
   Nada de esto se envía a BIVEC; vive en el navegador. */
(() => {
  "use strict";
  const TEST = new URLSearchParams(location.search).has("prueba"), KEY = TEST ? "bivec:vol:prueba" : "bivec:vol";
  const H = {
    mirada: { t: "Apoyo en crisis por chat", u: "/segunda-mirada/", k: "bivec:mirada:v5", min: 4, img: 1, b: "Leer los mensajes" },
    claridad: { t: "Doce casas esperan carta", u: "/claridad/", k: "bivec:claridad:v1", min: 5, img: 2, b: "Salir con Elvira" },
    auditoria: { t: "Seis máscaras", u: "/auditoria-ia/", k: "bivec:auditoria:v1", min: 4, img: 3, b: "Entrar al teatro" },
    lineas: { t: "¿Se ve el faro en tu país?", u: "/lineas-ayuda/", k: "bivec:faro:v2", min: 4, img: 4, b: "Subir a la barca" },
  };
  const IDS = Object.keys(H), CLIN = ["psico_clinica", "psico_otra", "psiquiatria"];
  const lee = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return { hechos: o?.hechos || {}, perfil: o?.perfil || {}, cod: o?.cod || "" }; } catch { return { hechos: {}, perfil: {}, cod: "" }; } };
  const guarda = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  /** Código al azar de este aparato: permite contar cuántas personas entraron por tu enlace, sin saber quiénes son. */
  const codigo = t => { const o = lee(); if (!/^[a-f0-9]{8}$/.test(o.cod)) { o.cod = [...crypto.getRandomValues(new Uint8Array(4))].map(x => x.toString(16).padStart(2, "0")).join(""); guarda(o); } return `${t}_${o.cod}`; };
  const invitados = async () => { const c = lee().cod; if (!c) return 0; try { return (await (await fetch("/api/ops/mirada/invitados?c=" + c)).json()).n || 0; } catch { return 0; } };
  const fraseInv = n => n ? `Por tu invitación ya ${n === 1 ? "ayudó 1 persona" : `ayudaron ${n} personas`}.` : "";
  /** Una historia empezada y sin terminar, de los últimos siete días. */
  const aMedias = id => { try { const s = JSON.parse(localStorage.getItem(H[id].k)); return !!s?.sid && !["inicio", "quien", "hecho"].includes(s.v) && Date.now() - s.at < 6048e5; } catch { return false; } };
  const liga = id => `${H[id].u}?de=siguiente${TEST ? "&prueba=1&nuevo=1" : ""}`;

  /** d = { pais, rol, escribio, danos } de la historia que acaba de terminar; faltan = personas que le faltan a cada historia. */
  function elige(actual, d, hechos, faltan) {
    const P = d.pais || "tu país", C = [];
    const suma = (id, p, r) => { if (!hechos[id] && id !== actual) C.push({ id, p, r }); };
    IDS.forEach(id => suma(id, .1 * (9 - H[id].min), `Son ${H[id].min} minutos.`));
    if (CLIN.includes(d.rol)) suma("claridad", 3, "Por tu profesión, ahí también revisas si cada pregunta mide lo que dice medir.");
    else suma("lineas", 2, `No hace falta ser profesional: cuenta lo que pasa de verdad en ${P}.`);
    if (actual === "mirada") suma("auditoria", 2, "Ya leíste mensajes difíciles. Ahora mira qué les contesta una IA.");
    if (actual === "auditoria" && d.danos >= 2) suma("lineas", 2.6, `Viste a una IA fallarle a alguien. Cuéntanos si en ${P} la gente encuentra ayuda humana.`);
    if (actual === "lineas") suma("auditoria", 2, "Ya dijiste cómo pide ayuda la gente. Ahora mira qué contesta una IA.");
    if (d.escribio) suma("mirada", 2.6, `Escribiste cómo se dice en ${P}. Ahí tus frases le enseñan a la IA.`);
    if (["mirada", "auditoria"].includes(actual)) suma("claridad", 1.5, "Es la más tranquila de las cuatro. Viene bien después de leer mensajes difíciles.");
    IDS.forEach(id => { const n = faltan?.[id]; if (n === 1 || n === 2) suma(id, 2.2, n === 1 ? "Falta una sola persona para su primer resultado." : "Faltan dos personas para su primer resultado."); });
    const T = {}; C.forEach(c => { const o = T[c.id] = T[c.id] || { id: c.id, p: 0, m: 0, r: "" }; o.p += c.p; if (c.p > o.m) { o.m = c.p; o.r = c.r; } });
    return Object.values(T).sort((a, b) => b.p - a.p)[0] || null;
  }
  const programas = async () => {
    try { const c = new AbortController(); setTimeout(() => c.abort(), 1500); const d = await (await fetch("/api/ops/mirada/resultados", { signal: c.signal })).json(); return d.programas || {}; } catch { return {}; }
  };
  const CSS = `.bvs{background:#1b1547;color:#fff;border-radius:20px;padding:18px 16px;margin:20px 0}.bvs h3{margin:0;font-size:21px;line-height:1.2;font-weight:800;letter-spacing:-.015em;color:#fff}.bvs-e{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:13px 0 16px;padding:9px 9px 13px;background:#120d38;border-top:7px solid #3a2f86;border-radius:9px 9px 0 0}
.bvs-e a,.bvs-e span{display:block;position:relative;border:3px solid #0a0726;box-shadow:0 5px 0 #3a2f86;line-height:0}.bvs-e img{display:block;width:100%;height:auto;aspect-ratio:9/10;object-fit:cover}.bvs-e a img{filter:brightness(.34) saturate(.55)}.bvs-e a.va{border-color:#ffd08a}.bvs-e a.va img{filter:brightness(.72)}
.bvs-c{display:grid;gap:3px}.bvs-c b{font-size:19px;line-height:1.25;color:#fff}#end .bvs p,.bvs p{margin:3px 0 0;color:#dcd9f3;font-size:16px;line-height:1.4}#end .bvs a.bvs-b,.bvs a.bvs-b{display:flex;align-items:center;justify-content:center;min-height:54px;margin-top:13px;border-radius:13px;background:#ffd08a;color:#1a1538!important;font-weight:700;text-decoration:none;text-align:center;font-size:17.5px}.bvs a:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  if (!document.getElementById("bvsCss")) document.head.insertAdjacentHTML("beforeend", `<style id="bvsCss">${CSS}</style>`);

  // Contador diario de cuántas veces se abre cada historia. Sin cookies ni identificador; en modo prueba no cuenta.
  { const id = IDS.find(x => location.pathname === H[x].u); if (id && !TEST && location.hostname.endsWith("somosbivec.com")) { try { navigator.sendBeacon("/api/ops/telemetry", new Blob([JSON.stringify({ event: "vol_entra", slug: id })], { type: "application/json" })); } catch {} } }

  window.BVSigue = {
    lee, HISTORIAS: H, codigo,
    /** Página de Voluntariado: lo que ya hiciste, lo que dejaste a medias y cuánta gente ha ayudado de verdad. */
    async portada() {
      // En los otros idiomas solo está la primera historia: se marca lo hecho en ese idioma y no se muestran cifras del español.
      const otro = { en: "/en/volunteering/crisis-chat/", pt: "/pt/voluntariado/apoio-em-crise/", fr: "/fr/benevolat/soutien-en-crise/" }[document.documentElement.lang.slice(0, 2)];
      const l2 = document.documentElement.lang.slice(0, 2), js = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
      if (otro) {
        const [t, u, w] = { en: ["You've done it", "You left it halfway", "Pick up where I left off"], pt: ["Você já fez", "Você parou no meio", "Continuar de onde parei"], fr: ["Déjà terminée", "Laissée à moitié", "Reprendre où j'en étais"] }[l2], s = js("bivec:mirada:v5:" + l2);
        const hecha = js("bivec:vol:" + l2).hechos?.mirada, media = !hecha && s.sid && !["inicio", "quien", "hecho"].includes(s.v) && Date.now() - s.at < 6048e5;
        if (hecha || media) document.querySelectorAll(`a[href^="${otro}"]`).forEach(a => { if (a.closest(".vp-edif")) a.querySelector("span").textContent = hecha ? t : u; const c = a.closest(".vp-card"); if (c) { c.querySelector("h3").insertAdjacentHTML("afterend", `<p class="vp-ya">${hecha ? t : u}</p>`); if (media) a.textContent = w; } });
        return;
      }
      const o = lee(), ya = IDS.filter(id => o.hechos[id]), med = IDS.filter(id => !o.hechos[id] && aMedias(id));
      const W = ["Ya la hiciste", "La dejaste a medias", "Seguir donde me quedé"];
      const marca = (id, t) => document.querySelectorAll(`a[href^="${H[id].u}"]`).forEach(a => { if (a.closest(".vp-edif")) a.querySelector("span").textContent = t; const c = a.closest(".vp-card"); if (c) { c.querySelector("h3").insertAdjacentHTML("afterend", `<p class="vp-ya">${t}</p>`); if (t === W[1]) a.textContent = W[2]; } });
      ya.forEach(id => marca(id, W[0])); med.forEach(id => marca(id, W[1]));
      const l = document.querySelector(".vp-lead"); if (l && ya.length) l.textContent = (ya.length < 4 ? `Llevas ${ya.length} de 4. ` : "Hiciste las cuatro. Gracias, de verdad. ") + fraseInv(await invitados());
      try {
        const d = await (await fetch("/api/ops/mirada/resultados")).json(), r = d.resumen, el = document.getElementById("vpVan"); if (!el) return;
        // El total solo se muestra desde 10 historias terminadas. Antes, se dice a cuál le falta poco: nunca un número inflado.
        const cerca = IDS.filter(id => !o.hechos[id] && d.programas?.[id]?.faltan > 0 && d.programas[id].faltan < d.programas[id].meta && d.programas[id].faltan <= 3).sort((a, b) => d.programas[a].faltan - d.programas[b].faltan)[0];
        const total = r.completaron >= 10 ? `Ya se terminaron <strong>${r.completaron} historias</strong> en ${r.paises === 1 ? "un país" : r.paises + " países"}. ` : "";
        const falta = cerca ? `A <a href="${H[cerca].u}?de=falta">${H[cerca].t}</a> ${d.programas[cerca].faltan === 1 ? "le falta <strong>1 persona</strong>" : `le faltan <strong>${d.programas[cerca].faltan} personas</strong>`} para su primer resultado.` : "";
        if (total || falta) { el.innerHTML = total + falta; el.hidden = false; }
      } catch {}
    },
    /** Evita volver a preguntar país, edad, sexo y profesión en la siguiente historia. */
    rellena(s) { const p = lee().perfil; if (!s.age && !s.sex && !s.role) ["country", "age", "sex", "role", "other"].forEach(k => { if (!s[k] && p[k]) s[k] = p[k]; }); },
    async pinta(el, actual, s, d) {
      if (!el) return; const o = lee();
      o.hechos[actual] = 1; o.perfil = { country: s.country, age: s.age, sex: s.sex, role: s.role, other: s.other || "" }; guarda(o);
      const n = IDS.filter(id => o.hechos[id]).length, pr = await programas(), v = elige(actual, d, o.hechos, Object.fromEntries(IDS.map(id => [id, pr[id]?.faltan])));
      if (!el.isConnected) return;
      const edif = `<div class="bvs-e">${IDS.map(id => { const i = `<img src="/voluntariado/img/ventana-${H[id].img}.svg?v=3" width="90" height="100" alt="${H[id].t}${o.hechos[id] ? ", hecha" : ""}">`; return o.hechos[id] ? `<span>${i}</span>` : `<a href="${liga(id)}"${v?.id === id ? ' class="va"' : ""}>${i}</a>`; }).join("")}</div>`;
      el.innerHTML = `<div class="bvs"><h3>${n < 4 ? `Encendiste ${n} de 4 ventanas` : "Encendiste las cuatro ventanas"}</h3>${edif}${v
        ? `<div class="bvs-c"><b>${H[v.id].t}</b><p>${v.r}${v.r.includes("minutos") ? "" : ` ${H[v.id].min} minutos.`}</p></div><a class="bvs-b" href="${liga(v.id)}">${H[v.id].b}</a>`
        : `<p>Hiciste todas las historias. Gracias, de verdad. Mira lo que vamos descubriendo con las respuestas de todos.</p><a class="bvs-b" href="/segunda-mirada/resultados/">Ver los resultados</a>`}</div>`;
      // Cuánta gente la completó: solo desde 10 personas reales. Con menos, el número desanima y no se muestra.
      if (pr[actual]?.personas >= 10) el.insertAdjacentHTML("afterbegin", `<p style="text-align:center"><strong>${pr[actual].personas} personas</strong> ya completaron esta historia.</p>`);
      const g = await invitados(); if (g && el.isConnected) el.querySelector(".bvs").insertAdjacentHTML("beforeend", `<p>${fraseInv(g)}</p>`);
    },
  };
})();

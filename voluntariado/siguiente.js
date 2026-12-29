/* Al terminar una historia: guarda en este aparato cuáles ya hiciste y sugiere la siguiente.
   La sugerencia sale de reglas a la vista: tu profesión, lo que hiciste en la historia y a cuál le faltan personas.
   Nada de esto se envía a BIVEC; vive en el navegador. */
(() => {
  "use strict";
  const TEST = new URLSearchParams(location.search).has("prueba"), KEY = TEST ? "bivec:vol:prueba" : "bivec:vol";
  const H = {
    mirada: { t: "Apoyo en crisis por chat", u: "/segunda-mirada/", min: 8, img: 1, b: "Leer los mensajes" },
    claridad: { t: "Doce casas esperan carta", u: "/claridad/", min: 5, img: 2, b: "Salir con Elvira" },
    auditoria: { t: "Seis máscaras", u: "/auditoria-ia/", min: 4, img: 3, b: "Entrar al teatro" },
    lineas: { t: "¿Se ve el faro en tu país?", u: "/lineas-ayuda/", min: 4, img: 4, b: "Subir a la barca" },
  };
  const IDS = Object.keys(H), CLIN = ["psico_clinica", "psico_otra", "psiquiatria"];
  const lee = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return { hechos: o?.hechos || {}, perfil: o?.perfil || {} }; } catch { return { hechos: {}, perfil: {} }; } };
  const guarda = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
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
  const faltan = async () => {
    try { const c = new AbortController(); setTimeout(() => c.abort(), 1500); const d = await (await fetch("/api/ops/mirada/resultados", { signal: c.signal })).json(); return Object.fromEntries(IDS.map(id => [id, d.programas?.[id]?.faltan])); } catch { return {}; }
  };
  const CSS = `.bvs{background:#1b1547;color:#fff;border-radius:20px;padding:18px 16px;margin:20px 0}.bvs h3{margin:0;font-size:21px;line-height:1.2;font-weight:800;letter-spacing:-.015em;color:#fff}.bvs-e{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:13px 0 16px;padding:9px 9px 13px;background:#120d38;border-top:7px solid #3a2f86;border-radius:9px 9px 0 0}
.bvs-e a,.bvs-e span{display:block;position:relative;border:3px solid #0a0726;box-shadow:0 5px 0 #3a2f86;line-height:0}.bvs-e img{display:block;width:100%;height:auto;aspect-ratio:9/10;object-fit:cover}.bvs-e a img{filter:brightness(.34) saturate(.55)}.bvs-e a.va{border-color:#ffd08a}.bvs-e a.va img{filter:brightness(.72)}
.bvs-c{display:grid;gap:3px}.bvs-c b{font-size:19px;line-height:1.25;color:#fff}#end .bvs p,.bvs p{margin:3px 0 0;color:#dcd9f3;font-size:16px;line-height:1.4}#end .bvs a.bvs-b,.bvs a.bvs-b{display:flex;align-items:center;justify-content:center;min-height:54px;margin-top:13px;border-radius:13px;background:#ffd08a;color:#1a1538!important;font-weight:700;text-decoration:none;text-align:center;font-size:17.5px}.bvs a:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  if (!document.getElementById("bvsCss")) document.head.insertAdjacentHTML("beforeend", `<style id="bvsCss">${CSS}</style>`);

  window.BVSigue = {
    lee, HISTORIAS: H,
    /** Evita volver a preguntar país, edad, sexo y profesión en la siguiente historia. */
    rellena(s) { const p = lee().perfil; if (!s.age && !s.sex && !s.role) ["country", "age", "sex", "role", "other"].forEach(k => { if (!s[k] && p[k]) s[k] = p[k]; }); },
    async pinta(el, actual, s, d) {
      if (!el) return; const o = lee();
      o.hechos[actual] = 1; o.perfil = { country: s.country, age: s.age, sex: s.sex, role: s.role, other: s.other || "" }; guarda(o);
      const n = IDS.filter(id => o.hechos[id]).length, v = elige(actual, d, o.hechos, n < 4 ? await faltan() : {});
      if (!el.isConnected) return;
      const edif = `<div class="bvs-e">${IDS.map(id => { const i = `<img src="/voluntariado/img/ventana-${H[id].img}.svg" width="90" height="100" alt="${H[id].t}${o.hechos[id] ? ", hecha" : ""}">`; return o.hechos[id] ? `<span>${i}</span>` : `<a href="${liga(id)}"${v?.id === id ? ' class="va"' : ""}>${i}</a>`; }).join("")}</div>`;
      el.innerHTML = `<div class="bvs"><h3>${n < 4 ? `Encendiste ${n} de 4 ventanas` : "Encendiste las cuatro ventanas"}</h3>${edif}${v
        ? `<div class="bvs-c"><b>${H[v.id].t}</b><p>${v.r}${v.r.includes("minutos") ? "" : ` ${H[v.id].min} minutos.`}</p></div><a class="bvs-b" href="${liga(v.id)}">${H[v.id].b}</a>`
        : `<p>Hiciste todas las historias. Gracias, de verdad. Mira lo que vamos descubriendo con las respuestas de todos.</p><a class="bvs-b" href="/segunda-mirada/resultados/">Ver los resultados</a>`}</div>`;
    },
  };
})();

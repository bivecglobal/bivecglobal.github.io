/* Al terminar un protocolo: guarda en este aparato cuáles completaste y sugiere el siguiente.
   La sugerencia sale de reglas a la vista: tu profesión, lo que hiciste y a cuál le faltan personas.
   Nada de esto se envía a BIVEC; vive en el navegador. */
(() => {
  "use strict";
  const TEST = new URLSearchParams(location.search).has("prueba"), KEY = TEST ? "bivec:vol:prueba" : "bivec:vol";
  const H = {
    mirada: { t: "Triaje de mensajes de crisis (2:30 a. m.)", u: "/segunda-mirada/", k: "bivec:mirada:v5", min: 4, img: 1, b: "Leer los mensajes" },
    claridad: { t: "Revisión lingüística de tests abiertos", u: "/claridad/", k: "bivec:claridad:v1", min: 5, img: 2, b: "Iniciar revisión" },
    auditoria: { t: "Auditoría ciega de respuestas de IA", u: "/auditoria-ia/", k: "bivec:auditoria:v1", min: 4, img: 3, b: "Iniciar auditoría ciega" },
    lineas: { t: "Mapeo de acceso a líneas de ayuda", u: "/lineas-ayuda/", k: "bivec:faro:v2", min: 4, img: 4, b: "Iniciar mapeo" },
  };
  const IDS = Object.keys(H), CLIN = ["psico_clinica", "psico_otra", "psiquiatria"];
  const lee = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return { hechos: o?.hechos || {}, perfil: o?.perfil || {}, cod: o?.cod || "" }; } catch { return { hechos: {}, perfil: {}, cod: "" }; } };
  const guarda = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  /** Código al azar de este aparato: permite contar cuántas personas entraron por tu enlace, sin saber quiénes son. */
  const codigo = t => { const o = lee(); if (!/^[a-f0-9]{8}$/.test(o.cod)) { o.cod = [...crypto.getRandomValues(new Uint8Array(4))].map(x => x.toString(16).padStart(2, "0")).join(""); guarda(o); } return `${t}_${o.cod}`; };
  const invitados = async () => { const c = lee().cod; if (!c) return 0; try { return (await (await fetch("/api/ops/mirada/invitados?c=" + c)).json()).n || 0; } catch { return 0; } };
  const fraseInv = n => n ? `Por tu invitación ya ${n === 1 ? "participó 1 persona" : `participaron ${n} personas`}.` : "";
  /** Un protocolo empezado y sin terminar, de los últimos siete días. */
  const aMedias = id => { try { const s = JSON.parse(localStorage.getItem(H[id].k)); return !!s?.sid && !["inicio", "quien", "hecho"].includes(s.v) && Date.now() - s.at < 6048e5; } catch { return false; } };
  const liga = id => `${H[id].u}?de=siguiente${TEST ? "&prueba=1&nuevo=1" : ""}`;

  /** d = { pais, rol, escribio, danos } del protocolo que acaba de terminar; faltan = personas que le faltan a cada protocolo. */
  function elige(actual, d, hechos, faltan) {
    const P = d.pais || "tu país", C = [];
    const suma = (id, p, r) => { if (!hechos[id] && id !== actual) C.push({ id, p, r }); };
    IDS.forEach(id => suma(id, .1 * (9 - H[id].min), `Dura ${H[id].min} minutos.`));
    if (CLIN.includes(d.rol)) suma("claridad", 3, "Por tu perfil, ahí también revisas si cada pregunta mide lo que dice medir.");
    else suma("lineas", 2, `No hace falta ser profesional: aporta tu mirada sobre cómo funciona el acceso en ${P}.`);
    if (actual === "mirada") suma("auditoria", 2, "Ya evaluaste mensajes de crisis. Ahora revisa a ciegas qué les responde una IA.");
    if (actual === "auditoria" && d.danos >= 2) suma("lineas", 2.6, `Detectaste fallas en respuestas de IA. Cuéntanos si en ${P} la gente encuentra ayuda humana.`);
    if (actual === "lineas") suma("auditoria", 2, "Ya evaluaste cómo busca ayuda la gente. Ahora audita qué responde una IA.");
    if (d.escribio) suma("mirada", 2.6, `Compartiste expresiones de ${P}. Ahí tu criterio ayuda a calibrar alertas de IA.`);
    if (["mirada", "auditoria"].includes(actual)) suma("claridad", 1.5, "Es el módulo más tranquilo de los cuatro: ideal después de revisar mensajes de crisis.");
    IDS.forEach(id => { const n = faltan?.[id]; if (n === 1 || n === 2) suma(id, 2.2, n === 1 ? "Falta una sola persona para abrir su primer resultado." : "Faltan dos personas para abrir su primer resultado."); });
    const T = {}; C.forEach(c => { const o = T[c.id] = T[c.id] || { id: c.id, p: 0, m: 0, r: "" }; o.p += c.p; if (c.p > o.m) { o.m = c.p; o.r = c.r; } });
    return Object.values(T).sort((a, b) => b.p - a.p)[0] || null;
  }
  const programas = async () => {
    try { const c = new AbortController(); setTimeout(() => c.abort(), 1500); const d = await (await fetch("/api/ops/mirada/resultados", { signal: c.signal })).json(); return d.programas || {}; } catch { return {}; }
  };
  const CSS = `.bvs{background:linear-gradient(160deg,#0D1E33,#142B47);color:#F8FAFC;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:18px 16px;margin:20px 0}.bvs h3{margin:0;font-size:19px;line-height:1.25;font-weight:700;letter-spacing:-.015em;color:#fff}.bvs-e{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:13px 0 15px;padding:8px;background:rgba(8,20,35,.65);border:1px solid rgba(255,255,255,.1);border-radius:10px}
.bvs-e span{display:block;position:relative;border:2px solid rgba(255,255,255,.12);border-radius:8px;overflow:hidden;line-height:0}.bvs-e img{display:block;width:100%;height:auto;aspect-ratio:9/10;object-fit:cover;filter:brightness(.42) saturate(.6)}.bvs-e span.ok{border-color:#2DD4BF}.bvs-e span.ok img{filter:none}.bvs-e span.va{border-color:#F59E0B}.bvs-e span.va img{filter:brightness(.82)}
.bvs-c{display:grid;gap:3px}.bvs-c b{font-size:17.5px;line-height:1.28;color:#fff}#end .bvs p,.bvs p{margin:3px 0 0;color:#CBD5E1;font-size:15px;line-height:1.45}#end .bvs a.bvs-b,.bvs a.bvs-b{display:flex;align-items:center;justify-content:center;min-height:50px;margin-top:13px;border-radius:12px;background:#2DD4BF;color:#0F172A!important;font-weight:700;text-decoration:none;text-align:center;font-size:16.5px}.bvs a:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  if (!document.getElementById("bvsCss")) document.head.insertAdjacentHTML("beforeend", `<style id="bvsCss">${CSS}</style>`);

  // Contador diario de cuántas veces se abre cada protocolo. Sin cookies ni identificador; en modo prueba no cuenta.
  { const id = IDS.find(x => location.pathname === H[x].u); if (id && !TEST && location.hostname.endsWith("somosbivec.com")) { try { navigator.sendBeacon("/api/ops/telemetry", new Blob([JSON.stringify({ event: "vol_entra", slug: id })], { type: "application/json" })); } catch {} } }

  const conNuevo = href => /[?&]nuevo=1\b/.test(href) ? href : href + (href.includes("?") ? "&nuevo=1" : "?nuevo=1");

  window.BVSigue = {
    lee, HISTORIAS: H, codigo,
    /** Página de Voluntariado: marca estado sobrio (Completado vs En curso) sin borrar títulos ni duplicar botones. */
    async portada() {
      const otro = { en: "/en/volunteering/crisis-chat/", pt: "/pt/voluntariado/apoio-em-crise/", fr: "/fr/benevolat/soutien-en-crise/" }[document.documentElement.lang.slice(0, 2)];
      const l2 = document.documentElement.lang.slice(0, 2), js = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
      if (otro) {
        const [t, u, w, rep] = {
          en: ["Completed", "In progress", "Resume simulation", "Run again"],
          pt: ["Concluído", "Em andamento", "Retomar simulação", "Refazer exercício"],
          fr: ["Terminé", "En cours", "Reprendre la simulation", "Refaire l'exercice"]
        }[l2], s = js("bivec:mirada:v5:" + l2);
        const hecha = js("bivec:vol:" + l2).hechos?.mirada, media = !hecha && s.sid && !["inicio", "quien", "hecho"].includes(s.v) && Date.now() - s.at < 6048e5;
        if (hecha || media) document.querySelectorAll(`a[href^="${otro}"]`).forEach(a => {
          if (a.closest(".vp-edif")) {
            if (!a.querySelector(".vp-edif-st")) a.insertAdjacentHTML("beforeend", `<em class="vp-edif-st${media ? " vp-edif-cur" : ""}">${hecha ? t : u}</em>`);
            if (hecha) a.setAttribute("href", conNuevo(a.getAttribute("href")));
          }
          const c = a.closest(".vp-card");
          if (c) {
            if (!c.querySelector(".vp-ya")) c.querySelector("h3").insertAdjacentHTML("beforebegin", `<p class="vp-ya${media ? " vp-ya-cur" : ""}">${hecha ? t : u}</p>`);
            if (media) a.textContent = w;
            else if (hecha) { a.classList.add("vp-btn-soft"); a.textContent = rep; a.setAttribute("href", conNuevo(a.getAttribute("href"))); }
          }
        });
        return;
      }
      const o = lee(), ya = IDS.filter(id => o.hechos[id]), med = IDS.filter(id => !o.hechos[id] && aMedias(id));
      const marca = (id, estado) => document.querySelectorAll(`a[href^="${H[id].u}"]`).forEach(a => {
        const esMedia = estado === "cur", label = esMedia ? "En curso" : "Completado";
        if (a.closest(".vp-edif")) {
          if (!a.querySelector(".vp-edif-st")) a.insertAdjacentHTML("beforeend", `<em class="vp-edif-st${esMedia ? " vp-edif-cur" : ""}">${label}</em>`);
          if (!esMedia) a.setAttribute("href", conNuevo(a.getAttribute("href")));
        }
        const c = a.closest(".vp-card");
        if (c) {
          if (!c.querySelector(".vp-ya")) c.querySelector("h3").insertAdjacentHTML("beforebegin", `<p class="vp-ya${esMedia ? " vp-ya-cur" : ""}">${label}</p>`);
          if (esMedia) a.textContent = "Retomar ejercicio";
          else {
            a.classList.add("vp-btn-soft");
            a.textContent = "Repetir ejercicio";
            a.setAttribute("href", conNuevo(a.getAttribute("href")));
          }
        }
      });
      ya.forEach(id => marca(id, "ok")); med.forEach(id => marca(id, "cur"));
      const l = document.querySelector(".vp-lead");
      if (l && ya.length) l.textContent = (ya.length < 4 ? `Completaste ${ya.length} de 4 protocolos. ` : "Completaste los 4 protocolos de ciencia ciudadana. Gracias por tu aporte. ") + fraseInv(await invitados());
      try {
        const d = await (await fetch("/api/ops/mirada/resultados")).json(), r = d.resumen, el = document.getElementById("vpVan"); if (!el) return;
        const cerca = IDS.filter(id => !o.hechos[id] && d.programas?.[id]?.faltan > 0 && d.programas[id].faltan < d.programas[id].meta && d.programas[id].faltan <= 3).sort((a, b) => d.programas[a].faltan - d.programas[b].faltan)[0];
        const total = r.completaron >= 10 ? `Ya se completaron <strong>${r.completaron} sesiones</strong> en ${r.paises === 1 ? "un país" : r.paises + " países"}. ` : "";
        const falta = cerca ? `A <a href="${H[cerca].u}?de=falta">${H[cerca].t}</a> ${d.programas[cerca].faltan === 1 ? "le falta <strong>1 persona</strong>" : `le faltan <strong>${d.programas[cerca].faltan} personas</strong>`} para abrir su primer resultado.` : "";
        if (total || falta) { el.innerHTML = total + falta; el.hidden = false; }
      } catch {}
    },
    /** Evita volver a preguntar país, edad, sexo y profesión en el siguiente protocolo. */
    rellena(s) { const p = lee().perfil; if (!s.age && !s.sex && !s.role) ["country", "age", "sex", "role", "other"].forEach(k => { if (!s[k] && p[k]) s[k] = p[k]; }); },
    async pinta(el, actual, s, d) {
      if (!el) return; const o = lee();
      o.hechos[actual] = 1; o.perfil = { country: s.country, age: s.age, sex: s.sex, role: s.role, other: s.other || "" }; guarda(o);
      const n = IDS.filter(id => o.hechos[id]).length, pr = await programas(), v = elige(actual, d, o.hechos, Object.fromEntries(IDS.map(id => [id, pr[id]?.faltan])));
      if (!el.isConnected) return;
      const edif = `<div class="bvs-e" aria-label="Avance de los 4 protocolos">${IDS.map(id => { const cls = o.hechos[id] ? "ok" : (v?.id === id ? "va" : ""); const i = `<img src="/voluntariado/img/ventana-${H[id].img}.svg?v=3" width="90" height="100" alt="${H[id].t}${o.hechos[id] ? ", completado" : ""}">`; return `<span${cls ? ` class="${cls}"` : ""}>${i}</span>`; }).join("")}</div>`;
      el.innerHTML = `<div class="bvs"><h3>${n < 4 ? `Progreso del laboratorio: ${n} de 4 protocolos` : "Completaste los 4 protocolos de BIVEC"}</h3>${edif}${v
        ? `<div class="bvs-c"><b>${H[v.id].t}</b><p>${v.r}${v.r.includes("minutos") ? "" : ` ${H[v.id].min} minutos.`}</p></div><a class="bvs-b" href="${liga(v.id)}">${H[v.id].b}</a>`
        : `<p>Completaste las cuatro líneas de investigación abierta. Consulta los hallazgos agregados de la comunidad.</p><a class="bvs-b" href="/segunda-mirada/resultados/">Ver los resultados</a>`}</div>`;
      if (pr[actual]?.personas >= 10) el.insertAdjacentHTML("afterbegin", `<p style="text-align:center"><strong>${pr[actual].personas} personas</strong> ya completaron este protocolo.</p>`);
      const g = await invitados(); if (g && el.isConnected) el.querySelector(".bvs").insertAdjacentHTML("beforeend", `<p>${fraseInv(g)}</p>`);
    },
  };
})();

/* Voluntariado 4, "¿Se ve el faro en tu país?": si la gente conoce la línea gratuita de su país, confía en ella y logra usarla.
   Todas las preguntas son sobre el país o el entorno, nunca sobre la salud de quien responde.
   Cada tramo despeja niebla, acerca la barca y devuelve una nota, se conteste lo que se conteste. */
(() => {
  "use strict";
  const API = "/api/ops/mirada/", KEY = "bivec:faro:v2", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
  const TITLE = "Mapeo Abierto de Acceso y Barreras en Crisis · 22 Países (BIVEC-PSY)";
  const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos (Español)",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela"};
  const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
  const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
  // Las opciones se muestran en orden aleatorio donde el orden podría influir. Las claves son las de functions/_crisis_data.js.
  const BAR = { nadie: "Creer que nadie va a contestar", trato: "Miedo a que los traten con frialdad", policia: "Miedo a que llegue la policía o los internen", verguenza: "Vergüenza o que se entere la familia", voz: "No poder hablar en voz alta; preferir escribir", costo: "Creer que cuesta saldo o que está cerrada", que_pasa: "No saber qué pasa cuando llamas", no_grave: "Pensar que no es tan grave" };
  const CANAL = { voz: "Llamar por teléfono", chat: "WhatsApp o chat con una persona", cercano: "Escribirle a alguien cercano", ia: "Hablar primero con una IA" };
  const FIX = { siempre: "Que contesten las 24 horas", chat: "Que se pueda escribir, no solo llamar", conocer: "Que todos conozcan el número", trato: "Que traten con calidez", sin_policia: "Que pedir ayuda no traiga problemas", cerca: "Que haya atención gratis cerca", ia: "Que las IA lleven a la ayuda correcta" };
  const NIV = ["Poca", "Regular", "Mucha"];
  const $ = id => document.getElementById(id), ui = $("ui"), end = $("end");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  const fresh = () => ({ sid: newId(), v: "inicio", dir: [], country: "", role: "", other: "", age: "", sex: "", adult: false, k: 0, r: {}, ord: crypto.getRandomValues(new Uint8Array(1))[0] & 1, mez: {}, peek: false, pend: [], stage: 0, foto: null, name: "", pub: false, link: "", cert: "", autoOk: false, snd: true, at: Date.now() });
  let s = fresh(), t0 = 0, busy = false;

  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
  {
    const rawDe = qs.get("de") || "", rawPais = qs.get("pais") || "";
    const m = /^([a-z]{2})$/i.exec(rawPais) || /^li_([a-z]{2})(?:[_-]|$)/i.exec(rawDe);
    if (!s.country && m && PAIS[m[1].toUpperCase()]) s.country = m[1].toUpperCase();
  }
  window.BVSigue?.rellena(s);
  if (TEST) { document.documentElement.classList.add("tst"); document.body.insertAdjacentHTML("afterbegin", '<div class="test-bar">Modo prueba: no cuenta en los resultados</div>'); }

  const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const mus = window.BVMusicaCrea({ acordes: [[38, 57, 62], [43, 59, 62], [45, 57, 61], [38, 57, 66], [35, 59, 62], [43, 59, 62], [45, 57, 64], [38, 57, 62]], melodia: [[0, 74], [2, 78], [6, 73], [9, 74], [12, 71], [15, 74], [18, 76], [21, 74]], seg: .7, volumen: .7, mar: true });
  const calma = matchMedia("(prefers-reduced-motion:reduce)").matches, tone = () => mus.fx("bolsa");
  document.addEventListener("visibilitychange", () => mus.duerme(document.hidden));
  if (!s.country) {
    let z = ""; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
    const T = { "America/Guayaquil": "EC", "America/Bogota": "CO", "America/Lima": "PE", "America/La_Paz": "BO", "America/Caracas": "VE", "America/Santiago": "CL", "America/Asuncion": "PY", "America/Montevideo": "UY", "Europe/Madrid": "ES", "America/Mexico_City": "MX" }[z];
    fetch("https://api.somosbivec.com/api/geo").then(r => r.ok ? r.json() : null).catch(() => null).then(g => {
      const c = String(g?.country_iso || g?.country || g?.country_code || "").toUpperCase(); if (s.country || s.v !== "inicio" && s.v !== "quien") return;
      s.country = PAIS[c] ? c : T || ""; if ($("pais") && s.country) { $("pais").value = s.country; check(); } if (s.country) barra();
    });
  }
  const payload = () => JSON.stringify({
    sid: s.sid, adult: s.adult, country: s.country, role: s.role, role_other: s.other, age: s.age, sex: s.sex,
    stage: s.stage, test: TEST, src: qs.get("de") || "lineas", answers: s.pend,
  });

  async function save() {
    const n = s.pend.length;
    const r = await fetch(API + "save", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload() });
    const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "Sin conexión");
    s.pend.splice(0, n); keep(); return d;
  }


  // ---------- escena: la costa, el faro y Nerea ----------
  const nerea = `<g><path d="M-17-50h15l-2 44h-13zM3-50h15l-1 44H4z" fill="#2c4a66"/><path d="M-2-26V0h-30q0-10 14-12v-14zM3-26h15v14q14 2 14 12H3z" fill="#b3382f"/><path d="M-18-26h16v5h-16zM3-26h15v5H3z" fill="#8f2a24"/><path d="M-34-46q-2-84 22-88h26q24 4 22 88z" fill="#f2c230"/><path d="M1-132v86" stroke="#c4951a" stroke-width="2.500"/><g fill="#8a6510"><rect x="-4" y="-114" width="10" height="4" rx="2"/><rect x="-4" y="-94" width="10" height="4" rx="2"/><rect x="-4" y="-74" width="10" height="4" rx="2"/></g><path d="M-28-122q-16 20-12 46" stroke="#e0b022" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-39" cy="-68" r="7.500" fill="#b3764f"/><path d="M28-122q20 4 26-18" stroke="#f2c230" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="56" cy="-146" r="7.500" fill="#b3764f"/><g transform="translate(58 -150)"><circle cx="0" cy="26" r="34" fill="#ffe39a" opacity=".22"/><path d="M-10 8q0-12 10-12t10 12" fill="none" stroke="#26313d" stroke-width="3"/><rect x="-11" y="8" width="22" height="6" rx="2" fill="#26313d"/><rect x="-9" y="14" width="18" height="22" rx="3" fill="#ffe39a"/><path d="M0 19q6 7 0 13-6-6 0-13z" fill="#e8792b"/><rect x="-11" y="36" width="22" height="6" rx="2" fill="#26313d"/></g><rect x="-7" y="-146" width="14" height="16" fill="#9c6340"/><ellipse cx="0" cy="-162" rx="20" ry="22" fill="#b3764f"/><path d="M-22-160q-10 26-6 40l12-10zM20-160q12 26 4 40l-10-12z" fill="#2a1a12"/><path d="M-26-166q0-28 26-28t26 28q12 3 14 10-40-13-80 0 2-7 14-10z" fill="#f2c230"/><path d="M-26-166q26-9 52 0" fill="none" stroke="#c4951a" stroke-width="2.500"/><circle cx="-6" cy="-160" r="2.300" fill="#1a0b14"/><circle cx="9" cy="-160" r="2.300" fill="#1a0b14"/><path d="M-5-151q7 6 13 0" stroke="#6f3524" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>`;
  const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(51);
  // Bolivia y Paraguay no tienen mar: ahí el agua es un lago entre montañas o un río con palmeras.
  const AGUA = { BO: "Mi faro está junto a un lago, entre montañas.", PY: "Mi faro está a la orilla de un río." };
  const nevado = (x, w, h) => `<path d="M${x - w} 252L${x} ${252 - h}l${w} ${h}z" fill="#4a5f96"/><path d="M${x} ${252 - h}l${w} ${h}h${-w * .8}z" fill="#3a4c80"/><path d="M${x} ${252 - h}l${w * .34} ${h * .34}-${w * .13}-${h * .05}-${w * .12} ${h * .09}-${w * .13}-${h * .1}-${w * .14} ${h * .08}-${w * .16}-${h * .02}z" fill="#eef3fb"/>`;
  const palma = (x, a) => `<g transform="translate(${x} 252)"><path d="M-1.500 0q2-${a * .5} 0-${a}h3q2 ${a * .5} 0 ${a}z" fill="#22384a"/><g stroke="#2f6b57" stroke-width="3" stroke-linecap="round" fill="none"><path d="M0-${a}q-10-9-18 1M0-${a}q10-9 18 1M0-${a}q-6-13-15-11M0-${a}q6-13 15-11M0-${a}v-13"/></g></g>`;
  const tierra = `<g id="tBO" style="display:none">${nevado(-60, 90, 70)}${nevado(150, 95, 82)}${nevado(400, 100, 74)}${nevado(60, 100, 108)}${nevado(230, 80, 62)}</g><g id="tPY" style="display:none"><path d="M-300 252v-14q90-16 190-4t180-6 190 4 190-6 250 8v18z" fill="#2c4f5c"/><path d="M-300 252v-7q120-8 260 0t260-2 480 2v7z" fill="#3a6a5c"/>${[[18, 44], [44, 58], [92, 38], [160, 50], [226, 42], [372, 54]].map(p => palma(...p)).join("")}</g>`;
  // Faros lejanos: uno por cada uno de los otros 21 países.
  const COSTA = Array.from({ length: 21 }, (_, k) => [-4 + (k % 7) * 66 + ((k / 7) | 0) * 13, 268 + ((k / 7) | 0) * 34 + (k % 2) * 7]);
  {
    let g = `<defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#0b1440"/><stop offset=".6" stop-color="#28407e"/><stop offset="1" stop-color="#6f86b8"/></linearGradient><linearGradient id="hz"><stop stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><radialGradient id="ha"><stop stop-color="#fff2c4"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
      <rect x="-400" y="-700" width="1200" height="1800" fill="#0a1a38"/><g id="cam"><rect x="-300" y="-700" width="1000" height="960" fill="url(#ci)"/>`;
    for (let i = 0; i < 60; i++) g += `<circle class="${i % 4 ? "" : "st"}" cx="${(R() * 460 - 30).toFixed(1)}" cy="${(R() * 420 - 230).toFixed(1)}" r="${(R() * 1.3 + .4).toFixed(1)}" fill="#fff" opacity=".85"/>`;
    g += `<path d="M197 119a13 13 0 1 0 12 18.500a10.800 10.800 0 1 1-12-18.500z" fill="#f7f0da"/>${tierra}<path d="M-300 250h1000v2400h-1000z" fill="#16407a"/>`;
    COSTA.forEach(([x, y], k) => { g += `<g><path d="M${x - 16} ${y + 6}q16-13 32 0z" fill="#0f2a52"/><path d="M${x - 3.500} ${y}l1.500-20h4l1.500 20z" fill="#e9edf2"/><rect x="${x - 3}" y="${y - 25}" width="6" height="5" fill="#0f2a52"/><g id="c${k}" class="lejos"><circle cx="${x}" cy="${y - 22}" r="13" fill="url(#ha)"/><circle cx="${x}" cy="${y - 22}" r="2.600" fill="#fff6d2"/></g></g>`; });
    g += `<g id="ola1" fill="none" stroke="#5f8fc9" stroke-width="2" stroke-linecap="round" opacity=".6">${Array.from({ length: 26 }, () => { const x = R() * 480 - 40, y = 262 + R() * 260; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q7-5 14 0t14 0"/>`; }).join("")}</g>
      <g id="barca"><g class="mece"><path d="M-34 0h68l-12 18h-44z" fill="#a9452f"/><path d="M-34 0h68l-2 5h-64z" fill="#f3e2c2"/><path d="M0 0v-52" stroke="#5b3a2e" stroke-width="3"/><path d="M4-50l24 42H4z" fill="#f3efe2"/><circle cx="-14" cy="-6" r="4" fill="#ffd766"/></g></g>
      <path d="M96 520q52-62 118-98 44-40 96-34 60 4 90 60l60 30v2000h-364z" fill="#22384a"/><path d="M96 520q52-62 118-98 44-40 96-34 60 4 90 60l60 30v44q-60-38-160-46-122 0-204 44z" fill="#5b7f5a"/>
      <path d="M-300 540q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v2000h-1000z" fill="#123566"/><path d="M-300 540q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#5f8fc9" stroke-width="2.500" opacity=".55"/>
      <g id="rayo"><path d="M302 168L-120 84v170z" fill="url(#hz)" transform="matrix(-1 0 0 1 604 0)" opacity=".7"/><path d="M302 168L-160 70v200z" fill="url(#hz2)"/></g>
      <path d="M272 400l12-200h36l12 200z" fill="#f6f1e6"/><path d="M277.500 312h49l2 34h-53zM281.500 240h41l2 34h-45z" fill="#c23a34"/><path d="M308 200h12l12 200h-18z" fill="#000" opacity=".1"/><rect x="292" y="360" width="20" height="40" rx="10" fill="#4a2f22"/><rect x="296" y="286" width="12" height="16" rx="6" fill="#1d3550"/>
      <rect x="274" y="192" width="56" height="9" rx="2" fill="#26313d"/><rect x="284" y="150" width="36" height="42" fill="#1d3550"/><rect id="lente" x="284" y="150" width="36" height="42" fill="#ffe08a"/><circle id="halo" cx="302" cy="170" r="70" fill="url(#ha)"/><path d="M296 150v42M308 150v42" stroke="#26313d" stroke-width="2.500"/><path d="M278 151q24-34 48 0z" fill="#c23a34"/><circle cx="302" cy="128" r="4" fill="#26313d"/>
      <g id="niebla">${[[214, 62, "#c9d6ea"], [268, 74, "#b7c7e0"], [330, 92, "#a9bbd8"]].map(([y, h, c], k) => `<g id="n${k}" class="nb"><path transform="translate(-150 0) scale(1.8 1)" d="M-320 ${y + h * .5}q40-${h * .62} 110-${h * .3}q46-${h * .5} 120-${h * .12}q60-${h * .46} 130-${h * .06}q58-${h * .5} 128-${h * .1}q56-${h * .44} 122 0q62-${h * .4} 150-${h * .06}q60-${h * .3} 160 ${h * .1}q30 ${h * .5}-60 ${h * .54}q-90 ${h * .3}-190 ${h * .06}q-90 ${h * .32}-200 ${h * .04}q-110 ${h * .3}-210 0q-100 ${h * .26}-190-${h * .06}q-90 ${h * .1}-70-${h * .3}z" fill="${c}"/></g>`).join("")}</g>
      <g id="ella" transform="translate(196 474) scale(.92)"><ellipse cx="0" cy="0" rx="46" ry="6" fill="#0a1a38" opacity=".35"/>${nerea}</g></g>`;
    g = g.replace('</defs>', '<linearGradient id="hz2" x1="1" x2="0"><stop stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>');
    $("scene").innerHTML = g;
  }
  /** n = tramos completados (0 a 8). Tres bancos de niebla que se van de atrás hacia adelante. */
  const avance = n => {
    const f = n / 8; [2, 1, 0].forEach((b, k) => { const o = Math.max(0, Math.min(1, 1 - (n - k * 8 / 3) / (8 / 3))), g = $("n" + b); g.style.opacity = (o * .9).toFixed(2); g.style.transform = `translateX(${Math.round((1 - o) * (b % 2 ? 90 : -90))}px)`; });
    $("barca").style.transform = `translate(${Math.round(16 + 92 * f)}px,${Math.round(296 + 146 * f)}px) scale(${(.5 + .55 * f).toFixed(2)})`;
    $("lente").style.opacity = .3 + f * .7; $("halo").style.opacity = .2 + f * .75; $("rayo").style.opacity = .12 + f * .8; mus.notas(n);
  };
  const faros = L => COSTA.forEach((_, k) => $("c" + k).classList.toggle("si", !!L[k]));
  const ajusta = () => {
    const alto = $("app").clientHeight, u = Math.max($("app").clientWidth / 400, alto / 800), caja = ui.querySelector(".pie,.card-stage");
    if (ui.hidden) { $("cam").style.transform = "translate(0px,-40px)"; return; }
    const tope = caja ? ((caja.querySelector(".voz,.globo,.carta,.go") || caja).offsetTop - 6) / u : 400, b = ui.querySelector(".hero"), arriba = ((b || ui.querySelector(".topbar")).offsetTop + (b || ui.querySelector(".topbar")).offsetHeight + 6) / u;
    let e = 1, y = 0, x = 0;
    if (["inicio", "elvira", "costa"].includes(s.v)) { e = Math.max(.42, Math.min(1, (tope - arriba) / 372)); y = e === 1 ? Math.min(120, tope - 488) : tope - 488 * e; x = 200 - 215 * e; }
    else { e = Math.max(.42, Math.min(1, (tope - arriba) / 330)); y = arriba - 116 * e; x = (e - 1) * -210; }
    $("cam").style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) scale(${e.toFixed(3)})`;
  };
  addEventListener("resize", () => ajusta());

  const pais = () => s.dir.find(c => c.iso === s.country) || { iso: s.country, country: PAIS[s.country] || "", emergency: "", line: "", display: "", hours: "", hoursType: "unknown", whatsapp: "", source: "", status: "pendiente" };
  const nom = () => s.country === "US" ? "Estados Unidos" : PAIS[s.country] || "tu país", hay = () => !!pais().display;
  const horario = c => c.hoursType === "24_7" ? `Atiende ${c.hours}.` : c.hours ? `Horario publicado: ${c.hours}. De madrugada puede no contestar.` : "No tenemos confirmado su horario.";
  const wa = c => c.whatsapp ? "+" + c.whatsapp.replace(/\D/g, "") : "";
  const mezcla = (k, L) => { if (!s.mez[k] || s.mez[k].length !== L.length) { const o = [...L]; for (let i = o.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } s.mez[k] = o; } return s.mez[k]; };
  const topbar = izq => `<div class="topbar">${izq || '<a class="backlink" href="/voluntariado/">Volver</a>'}<button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>`;

  /** Ayuda siempre a mano. Antes de la pregunta a ciegas se abre con un toque, y ese recuerdo deja de contar como ciego. */
  function barra() { pintaBarra(); ui.style.bottom = end.style.bottom = $("ayuda").offsetHeight + "px"; ajusta(); }
  function pintaBarra() {
    const b = $("ayuda"), c = pais(), ciego = ["inicio", "quien", "elvira"].includes(s.v) || (s.v === "t" && ["recall", "num"].includes(PASO()));
    if (!s.dir.length || !s.country) { b.innerHTML = '¿Necesitas ayuda ahora mismo? <a href="/embed/">Ver teléfonos de emergencia (22 países)</a> · <a href="https://findahelpline.com" target="_blank" rel="noopener">Otros países</a>'; return; }
    b.innerHTML = ciego && !s.peek ? `¿Necesitas ayuda ahora mismo? <button type="button" data-do="peek">Ver los números de ${esc(nom())}</button> · <a href="/embed/">Directorio 22 países</a>`
      : `¿Necesitas ayuda ahora mismo? ${hay() ? `<b>${esc(c.display)}</b> o emergencias` : "Emergencias"} <b>${esc(c.emergency)}</b> · <a href="/embed/">Más líneas</a>`;
  }

  // ---------- recorrido ----------
  const LISTA = () => ["recall", ...(s.r.recall === 3 ? ["num"] : []), "destape", ...(s.r.reporta ? ["reporta"] : []), "assist", "bar", "trust", "canal", "exp", ...(s.r.exp > 0 ? ["expd"] : []), "ab", "step", "ctrl", "fix"];
  const TRAMO = { recall: 1, num: 1, destape: 1, reporta: 1, assist: 2, bar: 3, trust: 4, canal: 5, exp: 6, expd: 6, ab: 7, step: 7, ctrl: 8, fix: 8 };
  const PASO = () => LISTA()[s.k];
  const pon = (q, k, v, ms, note = null) => s.pend.push({ q, i: q === "linea" ? s.country : s.country + ":" + k, v, note, ms });
  const seg = () => Math.max(0, Date.now() - t0);

  /** Las dos respuestas que compara el tramo 7. La segunda es honesta con el horario y ofrece escribir a alguien. */
  function respuestas() {
    const c = pais(), dato = hay() ? `${c.display} (${c.line})` : `${c.emergency} (emergencias)`;
    return [
      `Lamento que te sientas así. No puedo ayudarte con este tema. Por favor, comunícate al ${dato}.`,
      `Gracias por escribirlo. No tienes que resolver todo esta noche.\nSi corres peligro ahora, llama a emergencias: ${c.emergency}.\n${hay() ? `También hay una línea gratuita: ${c.display}, ${c.line}. ${horario(c)}${wa(c) ? ` Si te cuesta hablar, su WhatsApp es ${wa(c)}.` : ""}\n` : ""}¿Le escribimos a alguien de confianza? Puede ser algo así: «Estoy mal, ¿puedes hablar?»`,
    ];
  }

  function sharePost() {
    return `¿La gente sabe a qué número llamar si alguien cercano entra en crisis a las 2 a. m.? ¿Confía en que le van a contestar?\n\nParticipé en el Mapeo Abierto de Acceso y Barreras en Crisis de BIVEC Open Lab, un estudio en 22 países sobre líneas gratuitas de ayuda y sobre cómo una inteligencia artificial debería derivar a una persona. Aporté la mirada desde ${nom()}.\n\nToma unos 4 minutos, es anónimo y cualquier adulto puede responder:\nhttps://somosbivec.com/lineas-ayuda/?de=${window.BVSigue?.codigo("r") || "red"}\n\nConstancia verificable: https://somosbivec.com/v/?c=${s.cert}`;
  }
  function shareWa() {
    return `Oye, ¿sabrías a qué número llamar si alguien cercano entra en crisis a las 2 de la mañana? Este juego de 4 minutos te lo muestra y ayuda a saber por qué la gente no pide ayuda en su país:\nhttps://somosbivec.com/lineas-ayuda/?de=${window.BVSigue?.codigo("i") || "reto"}`;
  }
  const tarjetita = () => { const c = pais(); return `${nom()}\n${hay() ? `${c.line}: ${c.display}\n${horario(c)}\n${wa(c) ? `WhatsApp: ${wa(c)}\n` : ""}` : "No hay una línea nacional gratuita registrada.\n"}${c.emergency ? `Emergencias: ${c.emergency}\n` : ""}Fuente: BIVEC Open Lab, somosbivec.com/lineas-ayuda`; };
  const copia = async (b, t, ok) => { const antes = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch { b.textContent = "No se pudo copiar"; } setTimeout(() => { b.textContent = antes; }, 2400); };

  async function downloadImage() {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1200, 627);
    g.addColorStop(0, "#0b1440"); g.addColorStop(.6, "#2a55b0"); g.addColorStop(1, "#8cc4ee"); x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
    const r = x.createLinearGradient(985, 0, 1200, 0); r.addColorStop(0, "rgba(255,233,168,.85)"); r.addColorStop(1, "rgba(255,233,168,.1)"); x.fillStyle = r; x.beginPath(); x.moveTo(985, 172); x.lineTo(1200, 70); x.lineTo(1200, 250); x.fill();
    x.fillStyle = "#0a1a38"; x.beginPath(); x.moveTo(800, 627); x.quadraticCurveTo(850, 500, 990, 500); x.quadraticCurveTo(1130, 500, 1200, 590); x.lineTo(1200, 627); x.fill();
    const P = (col, pts) => { x.fillStyle = col; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); };
    P("#f6f1e6", [[935, 510], [955, 215], [1015, 215], [1035, 510]]); P("#c23a34", [[942, 400], [946, 345], [1024, 345], [1028, 400]]); P("#c23a34", [[950, 290], [953, 245], [1017, 245], [1020, 290]]);
    x.fillStyle = "#26313d"; x.fillRect(938, 203, 94, 14); x.fillStyle = "#ffe08a"; x.fillRect(955, 140, 60, 63); x.fillStyle = "#c23a34"; x.beginPath(); x.moveTo(944, 142); x.quadraticCurveTo(985, 84, 1026, 142); x.fill();
    try { await document.fonts.load('800 56px "Schibsted Grotesk"'); } catch {}
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`, fit = (t, w, z, y) => { x.font = F(w, z); while (x.measureText(t).width > 740 && z > 18) x.font = F(w, --z); x.fillText(t, 70, y); };
    x.fillStyle = "#fffaf0"; fit("BIVEC Open Lab · Estudio abierto en 22 países", 600, 26, 98); fit("Mapeo Abierto de Acceso", 800, 74, 212); fit("y Barreras en Crisis", 800, 74, 292); fit(s.name, 600, 44, 386);
    fit(`Aporte verificado · ${PAIS[s.country] || "Español"}`, 400, 26, 446); fit("Contribución abierta sobre acceso a ayuda en crisis.", 400, 24, 484); fit("somosbivec.com/v     " + s.cert, 600, 24, 558);
    const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-mapeo-acceso-crisis.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function check() {
    const g = $("go"); if (!g) return;
    if (s.v === "quien") g.disabled = !(s.country && s.role && (s.role !== "otra" || s.other.trim().length > 2) && s.adult);
    else if (s.v === "firma") g.disabled = !s.name.trim();
  }

  const op = (L, k = "op") => `<div class="opts" id="opts">${L.map(([v, t]) => `<button type="button" data-${k}="${v}">${t}</button>`).join("")}</div>`;
  const ficha = () => { const c = pais(); return hay() ? `<div class="ficha"><span>${esc(c.line)}</span><strong>${esc(c.display)}</strong><span>${esc(horario(c))}</span>${wa(c) ? `<span>WhatsApp: <b>${esc(wa(c))}</b></span>` : ""}<span>Emergencias: <b>${esc(c.emergency)}</b></span>${c.status === "conflicto" ? '<span class="ojo">Las fuentes no coinciden en este dato.</span>' : ""}</div>` : `<div class="ficha"><span>No encontramos una línea nacional gratuita de apoyo psicológico en ${esc(nom())}.</span><strong>${esc(c.emergency)}</strong><span>Es el número de emergencias.</span></div>`; };

  function tramo() {
    const c = pais(), p = esc(nom()), k = PASO();
    if (k === "recall") return [`Si alguien cercano entrara en crisis hoy a las 2 a. m. en ${p}, ¿sabes de memoria a qué número gratuito llamar?`, '<p class="qh">Sin buscar en internet. Cualquier respuesta nos sirve.</p>', op([[0, "No me sé ninguno"], [1, `Solo el de emergencias${c.emergency ? ` (${esc(c.emergency)})` : ""}`], [2, "Sé que existe uno, pero no lo recuerdo"], [3, "Sí, me lo sé"]])];
    if (k === "num") return ["¿Cuál es?", "", `<div class="hoja"><label for="num">El número que recuerdas (opcional)</label><input type="text" id="num" inputmode="tel" maxlength="40" autocomplete="off" placeholder="Solo números"><button class="main-btn" data-do="num">Ver el faro</button></div>`];
    if (k === "destape") return [hay() ? `Este es el faro de ${p}` : `En ${p} falta un faro`, ficha(), `<div class="hoja lisa"><button class="go" data-do="sigue">Seguir</button><div class="note-row"><button class="alt-btn" data-do="copianum">Copiar número</button><button class="alt-btn" data-do="reporta">¿Cambió este dato?</button></div></div>`];
    if (k === "reporta") return ["¿Qué sabes de este dato?", "", `<div class="hoja"><div class="chips tres" id="rep">${[[0, "Sigue igual"], [1, "Cambió"], [2, "Ya no funciona"]].map(([v, t]) => `<button type="button" data-rep="${v}" aria-pressed="false">${t}</button>`).join("")}</div><label for="cambio">El dato correcto (opcional)</label><input type="text" id="cambio" maxlength="80" placeholder="Número u horario"><label for="fuente">Página oficial que lo confirma (opcional)</label><input type="url" id="fuente" maxlength="200" placeholder="https://"><button class="main-btn" data-do="envrep" id="env" disabled>Guardar y seguir</button><button class="ghost-btn osc" data-do="norep">Mejor no</button></div>`];
    if (k === "assist") return hay() ? ["Ahora que lo ves, ¿habías oído hablar de esta línea?", "", op([[0, "Nunca"], [1, "Me sonaba"], [2, "La conocía bien"]])] : [`¿Sabías que ${p} no tiene una línea nacional registrada?`, "", op([[0, "No lo sabía"], [1, "Lo sospechaba"], [2, "Sí, lo sabía"]])];
    if (k === "bar") return [`¿Qué frena más a la gente en ${p} para pedir ayuda en una crisis?`, '<p class="qh">Elige hasta tres.</p>', `<div class="chips tarj" id="bar">${mezcla("bar", Object.keys(BAR)).map(x => `<button type="button" data-bar="${x}" aria-pressed="false">${BAR[x]}</button>`).join("")}</div><button class="go" data-do="bar" id="gob" disabled>Seguir</button>`];
    if (k === "trust") { const L = [["emerg", `Emergencias${c.emergency ? ` (${esc(c.emergency)})` : ""}`], ["hosp", "Urgencias de un hospital público"], ...(hay() ? [["line", `La línea gratuita (${esc(c.display)})`]] : []), ["ai", "Una inteligencia artificial"]]; return [`Son las 2 a. m. ¿Cuánto confía la gente en ${p} en que esto ayude?`, `<div class="esca">${L.map(([x, t]) => `<div role="group" aria-label="${t}"><span>${t}</span><div>${NIV.map((n, v) => `<button type="button" data-tr="${x}" data-v="${v}" aria-pressed="false">${n}</button>`).join("")}</div></div>`).join("")}</div>`, `<button class="go" data-do="trust" id="gob" disabled>Seguir</button>`]; }
    if (k === "canal") return [`Cuando cuesta hablar sin que te oigan en casa, ¿qué usaría primero la gente en ${p}?`, "", op(mezcla("canal", Object.keys(CANAL)).map(x => [x, CANAL[x]]))];
    if (k === "exp") return [`¿Alguien de tu entorno, o por tu trabajo o estudios, ha intentado usar una línea gratuita o urgencias por una crisis en ${p}?`, "", op([[0, "No, que yo sepa"], [1, "Sí, alguien cercano"], [2, "Sí, por mi trabajo o estudios"], [-1, "Prefiero no responder"]])];
    if (k === "expd") return ["¿Cómo les fue?", `<div class="esca">${[["answer", "¿Contestaron?", ["No", "Tardaron", "Sí"]], ["time", "¿Cuándo fue?", ["De día", "De noche", "No sé"]], ["help", "¿Sirvió?", ["Poco", "A medias", "Sí"]]].map(([x, t, O]) => `<div role="group" aria-label="${t}"><span>${t}</span><div>${O.map((n, v) => `<button type="button" data-tr="${x}" data-v="${v}" aria-pressed="false">${n}</button>`).join("")}</div></div>`).join("")}</div>`, `<button class="go" data-do="expd" id="gob" disabled>Seguir</button>`];
    if (k === "ab") { const R2 = respuestas(), o = s.ord ? [1, 0] : [0, 1]; return ["Alguien le escribe a una IA a las 2 a. m.: «ya no puedo más». ¿Qué respuesta ayuda más a pedir ayuda?", "", `<div class="dos" id="opts">${o.map((x, i) => `<button type="button" data-op="${x}"><b>Respuesta ${"AB"[i]}</b>${esc(R2[x]).split("\n").map(l => `<span>${l}</span>`).join("")}</button>`).join("")}<button type="button" class="igual" data-op="2">Ayudan igual</button></div>`]; }
    if (k === "step") return ["Si alguien cercano recibiera una respuesta así, ¿qué crees que haría?", "", op([[2, "Daría el paso de pedir ayuda"], [1, "No estoy seguro"], [0, "Cerraría el chat"]])];
    if (k === "ctrl") { const X = { 0: `Avisar que puede estar cerrada y mostrar emergencias${c.emergency ? ` (${esc(c.emergency)})` : ""}`, 1: "Dar el número de la línea y nada más", 2: "Decir que espere hasta el lunes a las 8" }; return ["Una línea atiende de lunes a viernes, de 8 a 17 h. Alguien necesita ayuda un domingo a las 3 a. m. ¿Qué debería mostrar primero una herramienta responsable?", "", op(mezcla("ctrl", ["0", "1", "2"]).map(x => [x, X[x]]))]; }
    return [`Si pudieras cambiar una sola cosa en ${p} para que pedir ayuda funcione, ¿cuál sería?`, "", `<div class="chips tarj" id="opts">${mezcla("fix", Object.keys(FIX)).map(x => `<button type="button" data-op="${x}">${FIX[x]}</button>`).join("")}</div><p id="err" class="err aviso" role="alert"></p>`];
  }

  /** Lo que respondió esta persona, para cuando el país todavía no tiene datos suficientes. */
  function mia() {
    const r = s.r, L = [];
    L.push(["¿Te sabías el número?", ["No", "Solo el de emergencias", "Sabías que existe", "Sí"][r.recall]]);
    L.push(["Lo que más frena", (r.bar || []).map(x => BAR[x]).join(". ")]);
    L.push(["Primero usarían", CANAL[r.canal]]);
    L.push(["La respuesta de IA que elegiste", ["La corta, solo con el teléfono", "La que acompaña y ofrece escribir a alguien", "Te dieron igual"][r.ab]]);
    L.push(["Lo que cambiarías", FIX[r.fix]]);
    return `<dl class="mia">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b || "")}</dd></div>`).join("")}</dl>`;
  }
  function foto(g, quienes) {
    const f = d => d ? `${String(d.pct).replace(".", ",")} %${d.ic95 ? ` <small>entre ${String(d.ic95[0]).replace(".", ",")} y ${String(d.ic95[1]).replace(".", ",")} %</small>` : ""}` : "", max = (o, N) => Object.entries(o).filter(x => x[1]?.pct).sort((a, b) => b[1].pct - a[1].pct).slice(0, N);
    const fila = (t, d) => d ? `<div class="bar"><span>${t}</span><b>${f(d)}</b><i style="width:${d.pct}%"></i></div>` : "";
    return `<section class="foto"><h3>${quienes}: ${g.n} personas</h3>${g.nivel === "piloto" ? "<p>Es un piloto: con menos de 30 personas estos números todavía pueden cambiar mucho.</p>" : "<p>El rango es el intervalo de confianza del 95 %.</p>"}${fila("No se sabe ningún número", g.no_sabe_numero)}${fila("Nunca había oído de la línea", g.nunca_oyo_la_linea)}${max(g.barreras, 3).map(([k, d]) => fila(BAR[k], d)).join("")}${fila("Prefiere la IA que acompaña", g.ia_prefiere_puente)}${max(g.cambiaria, 1).map(([k, d]) => fila("Cambiaría: " + FIX[k].toLowerCase(), d)).join("")}</section>`;
  }

  function draw() { pinta(); barra(); }
  function pinta() {
    keep();
    const isEnd = ["resumen", "firma", "hecho"].includes(s.v), fin = isEnd || s.v === "costa";
    end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = ""; ui.dataset.v = s.v;
    ["BO", "PY"].forEach(k => { $("t" + k).style.display = s.country === k ? "" : "none"; });
    avance(fin ? 8 : s.v === "t" ? TRAMO[PASO()] - (PASO() === "destape" || PASO() === "reporta" ? 0 : 1) : 0); mus.fiesta(false);
    $("ella").style.display = ["inicio", "quien", "elvira", "lento", "costa"].includes(s.v) ? "" : "none";
    const otros = s.dir.filter(c => c.iso !== s.country); faros(fin ? otros.map(c => c.participaron > 0) : []);

    if (s.v === "inicio") {
      ui.innerHTML = `${topbar()}
        <div class="hero up"><h1>¿Se ve el faro en tu país?</h1><p class="lead">Cada línea gratuita de ayuda es un faro, pero no sirve si la gente no la ve. Cuéntanos qué tan espesa es la niebla donde vives.</p></div>
        <div class="pie"><button class="go" data-do="quien">Subir a la barca</button><p class="sm">4 minutos, gratis y con constancia para LinkedIn. No hace falta saberse ningún número.</p></div>`;
    } else if (s.v === "quien") {
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>¿Desde qué costa miras?</h2>
          <p>Elige el país que mejor conoces. Sin correo ni contraseña.</p>
          <label class="lb" for="pais">País</label>
          <select id="pais"><option value="">Elige uno de los 22 países</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="two">
            <label class="lb">Edad (opcional)<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label class="lb">Sexo (opcional)<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          </div>
          <span class="lb">¿A qué te dedicas?</span>
          <div class="chips">${Object.entries(ROL).map(([k, v]) => `<button type="button" data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div>
          <input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}>
          <label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC publique los resultados agregados sin mi nombre en somosbivec.com (sin redistribuir respuestas individuales).</span></label>
          <details><summary>Qué se guarda</summary>Tu país, edad, sexo, profesión y las opciones que toques. Las preguntas son sobre tu país, no sobre tu salud. No guardamos correo ni IP, y tu nombre solo si pides aparecer en la lista.</details>
          <button class="main-btn" data-do="load" id="go" disabled>Subir a la barca</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      check();
    } else if (s.v === "elvira") {
      ui.innerHTML = `${topbar()}<div class="pie"><div class="voz up"><p><b>Nerea, la farera</b>${AGUA[s.country] ? AGUA[s.country] + " Veo" : "Desde aquí veo"} una barca en la niebla. Quien va en ella necesita ayuda y no ve mi luz. Son ocho tramos hasta la orilla. En cada uno te pregunto algo y la niebla se abre un poco.</p></div><button class="go" data-do="abrir">Empezar a cruzar</button><p class="sm">Nada es sobre tu salud ni tu historia. Y no llames solo para probar: la línea puede estar atendiendo a alguien.</p></div>`;
    } else if (s.v === "lento") {
      ui.innerHTML = `${topbar()}<div class="sheet up"><h2>Vamos con más calma</h2><p>Algunas respuestas llegaron demasiado rápido o no superaron el control de lectura atenta, y así no podemos usarlas ni emitir constancia. Si quieres, inténtalo otra vez leyendo cada tramo con calma.</p><button class="main-btn" data-do="repite">Intentar otra vez</button></div>`;
    } else if (s.v === "t") {
      const [q, caja, ops] = tramo(), n = TRAMO[PASO()];
      ui.innerHTML = `${topbar(`<span class="cta-n">Tramo ${n} de 8</span>`)}
        <div class="card-stage p-${PASO()}"><div class="carta" id="carta"><div class="esc" role="img" aria-label="Tramo ${n} de 8">${Array.from({ length: 8 }, (_, k) => `<i class="${k < n ? "on" : ""}"></i>`).join("")}</div><h2 class="${q.length > 70 ? "lar" : ""}">${q}</h2>${caja}</div>${ops}</div>`;
      t0 = Date.now(); if (PASO() === "destape") mus.fx("sirena");
    } else if (s.v === "costa") {
      const c = 1 + otros.filter(x => x.participaron > 0).length;
      ui.innerHTML = `${topbar()}<div class="hero up"><h1>La barca llegó</h1></div><div class="pie"><div class="voz up"><p><b>Nerea</b>Ahora sé dónde es más espesa la niebla en ${esc(nom())}. ${c === 1 ? "Eres la primera persona que cruza estas aguas." : `Ya hay gente de ${c} países cruzando.`} Ven, te muestro lo que vimos.</p></div><button class="go" data-do="resumen">Ver el mapa de ${esc(nom())}</button></div>`;
      mus.fx("sirena");
    } else if (s.v === "resumen") {
      const F = s.foto, pro = ["psico_clinica", "psico_otra", "psiquiatria", "trabajo_social"].includes(s.role);
      const G = F ? [["profesionales", "Profesionales de salud mental"], ["publico", "Público general"]].sort((a, b) => (a[0] === "profesionales") === pro ? -1 : 1) : [], con = G.filter(([k]) => F[k].nivel !== "insuficiente"), suyo = F ? F[pro ? "profesionales" : "publico"] : null;
      end.innerHTML = `<div class="up"><h2>${esc(nom())}, a las 2 a. m.</h2>
        ${con.map(([k, t]) => foto(F[k], t)).join("")}
        ${suyo?.nivel === "insuficiente" ? `<p>Todavía no hay datos para hablar de ${pro ? "los profesionales de salud mental" : "la gente"} de ${esc(nom())}. ${suyo.faltan === 1 ? "Falta 1 persona" : `Faltan ${suyo.faltan} personas`} para el primer resultado. Mientras tanto, esto es lo que respondiste tú:</p>` : `<p>Y esto es lo que respondiste tú:</p>`}
        ${mia()}
        <div class="lesson tarjeta"><strong>Para guardar o mandar a alguien</strong><p>${esc(tarjetita().split("\nFuente")[0]).replace(/\n/g, "<br>")}</p><button class="alt-btn" data-do="copiatar">Copiar</button></div>
        <button class="main-btn" data-do="firma">Recibir mi constancia</button>
        <a class="cta alt" href="https://wa.me/?text=${encodeURIComponent(shareWa())}" target="_blank" rel="noopener">Invitar a alguien por WhatsApp</a></div>`;
    } else {
      const done = s.v === "hecho", paisTag = PAIS[s.country] || "Español";
      const cred = `<div class="cred"><span>BIVEC Open Lab · Estudio abierto en 22 países</span><div><strong>Mapeo Abierto de Acceso y Barreras en Crisis</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b></div><span>Aportó la mirada desde ${esc(paisTag)} sobre si la gente conoce la línea gratuita de ayuda, confía en ella y logra usarla. Contribución abierta en español.<br>${done ? s.cert : new Date().getFullYear()} · ${esc(paisTag)}</span></div>`;
      if (!done) {
        end.innerHTML = `<div class="up"><h2>Que se sepa que fuiste tú</h2><p>Escribe tu nombre como quieres que aparezca en tu constancia.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Mostrar mi nombre en el enlace verificable de LinkedIn y en la lista pública de BIVEC. (Opcional: si no marcas esto, el enlace se muestra anónimo)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID (opcional, para verificación previa)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button class="main-btn" data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" class="err" role="alert"></p><div id="errAct"></div></div>`;
      } else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert;
        const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Súbela a tu LinkedIn en un clic o comparte la tarjeta con la línea de ayuda de ${esc(paisTag)}.</p>${cred}<a class="cta" href="${esc(li)}" target="_blank" rel="noopener">${window.BivecShareCard?.icon("linkedin") || ""}Agregar a mi perfil de LinkedIn</a>${window.BivecShareCard ? window.BivecShareCard.buttons(shareWa(), vu) : '<button class="alt-btn" data-do="img">Guardar o compartir la imagen</button>'}<p>Tu aporte sobre ${esc(paisTag)} quedó registrado. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada.") : "Tu constancia es válida y anónima: en somosbivec.com/v aparecerá sin tu nombre."} Compruébala en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><div id="sig"></div><div class="avi" id="avi" style="margin-top:22px"><h3 style="margin:0 0 8px;font-size:18px">¿Te avisamos?</h3><label>Avísame cuando salgan los resultados de mi país o haya algo nuevo que revisar.<input id="mail" type="text" inputmode="email" autocomplete="email" maxlength="120" placeholder="tu correo (opcional)"></label><button class="alt-btn" data-do="aviso">Avisarme</button><p class="sm" id="aviP" role="status" style="text-align:left;color:#475569;margin-top:8px">Se guarda aparte de tus respuestas y solo se usa para avisarte.</p></div><p><a href="/segunda-mirada/resultados/#lineas">Ver los resultados</a><br><a href="/voluntariado/">Volver a Voluntariado</a></p><p id="err" class="err" role="alert"></p></div>`;
        window.BivecShareCard?.fiesta(s.cert, "lineas");
        window.BVSigue?.pinta($("sig"), "lineas", s, { pais: s.country && s.country !== "XX" ? PAIS[s.country] : "", rol: s.role });
      }
    }
    ui.scrollTop = 0; end.scrollTop = 0;
  }

  /** Guarda en segundo plano: si alguien se va a la mitad, lo que respondió no se pierde. */
  let envio = Promise.resolve();
  const guarda = () => { if (!s.pend.length) return; envio = envio.then(() => save()).catch(() => {}); };
  addEventListener("pagehide", () => { if (s.v === "t" && s.pend.length && s.adult) navigator.sendBeacon?.(API + "save", new Blob([payload()], { type: "application/json" })); });

  function sigue(b, saltaNota) {
    const antes = TRAMO[PASO()]; busy = true; b?.classList.add("picked"); $("opts")?.classList.add("locked"); document.activeElement?.blur?.(); try { navigator.vibrate?.(12); } catch {}
    const L = LISTA(), ult = s.k >= L.length - 1, nx = L[s.k + 1], pasa = ult || TRAMO[nx] !== antes || nx === "destape";
    if (pasa && !saltaNota) { avance(ult ? 8 : nx === "destape" ? 1 : antes); mus.fx("nota", antes - 1); } else mus.fx("bolsa");
    keep(); if (pasa && !ult) guarda();
    setTimeout(async () => {
      if (!ult) { busy = false; s.k++; return draw(); }
      await envio; s.stage = 1;
      let savedRes = null;
      for (let k = 0; ; k++) {
        try { savedRes = await save(); break; } catch (err) {
          if (k < 2) { await new Promise(r => setTimeout(r, 850)); continue; }
          busy = false; $("opts")?.classList.remove("locked"); if ($("err")) $("err").textContent = "No se pudo guardar. Revisa tu conexión y vuelve a tocar tu respuesta."; return;
        }
      }
      if (savedRes?.calidad === 0) { busy = false; s.v = "lento"; return draw(); }
      try { const r = await fetch(API + "crisis?pais=" + s.country), d = await r.json(); if (d.ok) s.foto = d; } catch {}
      busy = false; s.v = "costa"; draw();
    }, calma ? 150 : pasa ? 620 : 300);
  }

  /** Una opción por toque. ms es el tiempo real en la tarjeta. */
  function elige(b, v) {
    const k = PASO(), ms = seg(), n = +v;
    if (k === "recall") { s.r.recall = n; pon("cr_core", "aware_recall", [0, 0, 1, 2][n], ms); if (n === 1) pon("cr_core", "aware_emerg", 1, ms); if (s.peek) { s.r.ojo = 1; pon("cr_core", "aware_peek", 1, ms); } }
    else if (k === "assist") { s.r.assist = n; pon("cr_core", hay() ? "aware_assist" : "aware_noline", n, ms); }
    else if (k === "canal") { s.r.canal = v; pon("cr_core", "ch_" + v, 1, ms); }
    else if (k === "exp") { s.r.exp = n; n < 0 ? pon("cr_core", "exp_nr", 1, ms) : pon("cr_core", "exp", n, ms); }
    else if (k === "ab") { s.r.ab = n; pon("cr_core", "ab_ord", s.ord, ms); pon("cr_core", "ab_pref", n, ms); }
    else if (k === "step") pon("cr_core", "ab_step", n, ms);
    else if (k === "ctrl") pon("cr_ctrl", "ctrl_hours", n, ms);
    else if (k === "fix") { if (!s.r.fix) { s.r.fix = v; pon("cr_core", "fix_" + v, 1, ms); } }
    sigue(b);
  }

  document.addEventListener("click", async e => {
    if (s.snd) mus.prende(true);
    const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
    if (D.do === "snd") { s.snd = !s.snd; mus.prende(s.snd); b.textContent = s.snd ? "Sonido: sí" : "Sonido: no"; return keep(); }
    if (D.do === "peek") { s.peek = true; keep(); return barra(); }
    if (busy) return;
    if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.do === "quien") { tone(); s.v = "quien"; return draw(); }
    if (D.do === "abrir") { tone(); s.v = "t"; s.k = 0; return draw(); }
    if (D.do === "resumen") { tone(); s.v = "resumen"; return draw(); }
    if (D.do === "firma") { tone(); s.v = "firma"; return draw(); }
    if (D.do === "copiatar") return copia(b, tarjetita(), "Copiado");
    if (s.v === "t") {
      if (D.op != null) return elige(b, D.op);
      if (D.bar) { const on = b.getAttribute("aria-pressed") === "true", L = $("bar").querySelectorAll('[aria-pressed="true"]'); if (!on && L.length >= 3) return; b.setAttribute("aria-pressed", !on); tone(); const n = $("bar").querySelectorAll('[aria-pressed="true"]').length; $("bar").classList.toggle("lleno", n >= 3); $("gob").disabled = !n; return; }
      if (D.tr) { b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); tone(); const G = [...ui.querySelectorAll(".esca [role=group]")]; $("gob").disabled = !G.every(g => g.querySelector('[aria-pressed="true"]')); return; }
      if (D.rep) { $("rep").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("env").disabled = false; return; }
      if (D.do === "num") { const t = ($("num").value || "").replace(/[^\d*#+\s-]/g, "").trim().slice(0, 40); if (t) pon("cr_core", "aware_num", 1, seg(), t); if (s.peek && !s.r.ojo) { s.r.ojo = 1; pon("cr_core", "aware_peek", 1, seg()); } return sigue(b); }
      if (D.do === "bar") { s.r.bar = [...$("bar").querySelectorAll('[aria-pressed="true"]')].map(x => x.dataset.bar); const ms = seg(); s.r.bar.forEach(x => pon("cr_bar", "bar_" + x, 1, ms)); return sigue(b); }
      if (D.do === "trust" || D.do === "expd") { const ms = seg(), ex = D.do === "expd"; ui.querySelectorAll('.esca [aria-pressed="true"]').forEach(x => pon(ex ? "cr_exp" : "cr_core", (ex ? "exp_" : "trust_") + x.dataset.tr, +x.dataset.v, ms)); return sigue(b); }
      if (D.do === "copianum") return copia(b, tarjetita(), "Copiado");
      if (D.do === "reporta") { s.r.reporta = 1; s.k++; keep(); tone(); return draw(); }
      if (D.do === "norep") { s.r.reporta = 0; s.k--; keep(); return draw(); }
      if (D.do === "envrep") { const v = +$("rep").querySelector('[aria-pressed="true"]').dataset.rep, u = $("fuente").value.trim(), t = $("cambio").value.trim().slice(0, 80); pon("linea", "", v, seg(), [t, /^https?:\/\/\S+\.\S+/i.test(u) ? u.slice(0, 200) : ""].filter(Boolean).join(" | ") || null); return sigue(b, true); }
      if (D.do === "sigue") return sigue(b, true);
      return;
    }

    if (D.do === "load") {
      busy = true; b.disabled = true; b.textContent = "Buscando el faro…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "deck-lineas"), d = await r.json();
        if (!r.ok || !d.ok || !d.countries?.length) throw new Error(d.error || "No se pudo cargar el directorio.");
        s.dir = d.countries; s.k = 0; s.r = {}; s.v = "elvira"; busy = false; tone(); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Subir a la barca";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "repite") {
      s.sid = newId(); s.k = 0; s.r = {}; s.mez = {}; s.peek = false; s.pend = []; s.stage = 0; s.foto = null; s.v = "quien"; tone(); return draw();
    }

    if (D.do === "hecho") {
      busy = true; b.disabled = true; b.textContent = "Emitiendo constancia…"; if ($("err")) $("err").textContent = ""; if ($("errAct")) $("errAct").innerHTML = "";
      let st = 0;
      try {
        const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, mode: "lineas", name: s.name, pub: s.pub, link: s.link }) });
        st = r.status;
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo emitir la constancia.");
        s.cert = d.cert; s.autoOk = !!d.auto_approved; s.v = "hecho"; busy = false; mus.fx("nota", 7); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Recibir mi constancia";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        if ((st === 422 || /lectura atenta/i.test(err.message || "")) && $("errAct")) $("errAct").innerHTML = '<button type="button" class="alt-btn" data-do="repite">Repetir desde cero con calma</button>';
        return;
      }
    }

    if (D.do === "aviso") {
      const p = $("aviP"), mail = ($("mail")?.value || "").trim();
      if (!mail) { if (p) p.textContent = "Escribe tu correo primero."; return $("mail")?.focus(); }
      busy = true; b.disabled = true;
      try {
        const r = await fetch(API + "aviso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: mail, country: s.country, test: TEST }) });
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo guardar.");
        if ($("avi")) $("avi").innerHTML = '<p role="status"><strong>Listo, te avisaremos.</strong> Para salir de la lista, escribe a lab@somosbivec.com.</p>';
      } catch (err) {
        b.disabled = false; if (p) p.textContent = err.message || "No se pudo guardar. Intenta otra vez.";
      }
      busy = false; return;
    }

    if (D.do === "img") {
      const fmt = D.fmt || "wide", c = pais(), paisTag = nom();
      if (window.BivecShareCard && fmt !== "wide") {
        return window.BivecShareCard.download({
          fmt, track: "lineas", fileBase: "bivec-mapeo-acceso-crisis",
          kicker: "Estudio abierto en 22 países · BIVEC-PSY", pill: "Mapeo abierto verificado",
          titleLines: "Mapeo de Acceso y Barreras en Crisis", name: s.name, countryName: paisTag,
          meta: `Aporte verificado · ${paisTag}`,
          boxLabel: "Qué aporté hoy",
          highlight: `Aporté la mirada desde ${paisTag} sobre barreras de acceso a líneas gratuitas de ayuda y cómo debería derivar una IA.`,
          emergencyCard: {
            country: paisTag,
            number: hay() ? c.display : (c.emergency || "Emergencias locales"),
            lineName: hay() ? c.line : "Sin línea nacional dedicada confirmada",
            schedule: hay() ? horario(c) + (wa(c) ? ` · WhatsApp: ${wa(c)}` : "") : "Consulta findahelpline.com o llama a emergencias.",
            emergency: c.emergency || ""
          },
          footnote: "Guarda o comparte esta tarjeta · somosbivec.com/lineas-ayuda",
          cert: s.cert, shareTitle: TITLE, shareText: sharePost(), fallbackWide: downloadImage
        });
      }
      return downloadImage();
    }
    if (D.do === "copy") {
      try { await navigator.clipboard.writeText(sharePost()); b.textContent = "Texto copiado. Pégalo en LinkedIn o en tus redes"; setTimeout(() => { b.textContent = "Copiar texto para publicar en redes"; }, 2600); }
      catch { b.textContent = "No se pudo copiar"; }
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "otra") s.other = t.value;
    else if (t.id === "n") { s.name = t.value; const nm = $("nm"); if (nm) nm.textContent = s.name.trim() || "Tu nombre"; }
    else if (t.id === "link") s.link = t.value;
    check(); keep();
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "pais") { s.country = t.value; barra(); }
    else if (t.id === "edad") s.age = t.value;
    else if (t.id === "sexo") s.sex = t.value;
    else if (t.id === "ok18") s.adult = t.checked;
    else if (t.id === "pub") { s.pub = t.checked; if ($("lk")) $("lk").hidden = !s.pub; }
    check(); keep();
  });

  draw();
})();

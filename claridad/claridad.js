/* Voluntariado 2, "Doce casas esperan carta": claridad por país y juicio de contenido (V de Aiken) de los 164 ítems abiertos de BIVEC.
   La historia no puntúa ni premia ninguna respuesta: cada carta enciende una casa, se marque lo que se marque. */
(() => {
  "use strict";
  const API = "/api/ops/mirada/", KEY = "bivec:claridad:v1", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
  const FOCUS = (qs.get("test") || "").toLowerCase();
  const TITLE = "Revisión Lingüística Abierta (BIVEC)";
  const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela",XX:"Otro país"};
  const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
  /** La mitad de las personas ve las opciones al revés, para que la primera no gane por estar arriba. Sale del código de la partida. */
  const alReves = L => parseInt(s.sid[0], 16) % 2 ? L.reverse() : L;
  const PRO_ROLES = new Set(["psico_clinica", "psico_otra", "psiquiatria", "trabajo_social"]);
  const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
  const CLAR = [["Se entiende al instante","natural en mi país"],["Suena rara en mi país","se dice distinto"],["Es confusa o ambigua","cuesta entenderla"]];
  const REL = [["Sí, directamente","mide ese rasgo"],["Solo a medias","es algo indirecta"],["No mide eso","parece otra cosa"]];
  const CK = ["#1c7c7d", "#e0a32e", "#8a5fa8"], SELLO = ["SE ENTIENDE", "SUENA RARA", "CONFUSA"], SREL = ["SÍ, DIRECTO", "A MEDIAS", "NO MIDE ESO"];
  // Lo que dice Elvira entre casa y casa. Nunca opina sobre la carta ni sobre la respuesta.
  const DICE = { 0: "Esta es la primera casa. Escucha la canción: le faltan doce notas.", 3: "Cuidado con la curva. Sello ya se adelantó.", 6: "Vamos por la mitad. Mira, ya clarea.", 9: "¿Oyes? Ya casi se puede cantar.", 11: "La última. Desde aquí se ve todo el pueblo." };
  // Qué significa cada palabra técnica, en lenguaje de todos los días.
  const DEF = {
    "ansiedad": "preocuparse o ponerse nervioso", "cordialidad": "tratar a la gente con calidez y hacer amigos con facilidad", "imaginación": "inventar y fantasear con facilidad", "confianza": "creer que los demás tienen buenas intenciones", "autoeficacia": "sentirse capaz de hacer bien las cosas", "enojo": "molestarse o perder la calma con facilidad", "gregarismo": "disfrutar de estar con mucha gente", "intereses artísticos": "disfrutar del arte y de lo bello", "moralidad": "ser honesto y no aprovecharse de otros", "orden": "mantener las cosas en su sitio", "depresión": "tristeza, desánimo o falta de ganas", "asertividad": "tomar la palabra y tomar el mando", "emocionalidad": "sentir y reconocer las propias emociones", "altruismo": "querer ayudar a los demás", "sentido del deber": "cumplir reglas y promesas", "autoconsciencia": "sentir vergüenza o timidez ante otros", "nivel de actividad": "vivir ocupado y a ritmo rápido", "aventura": "buscar lo nuevo antes que la rutina", "cooperación": "evitar peleas y llegar a acuerdos", "orientación al logro": "esforzarse por llegar lejos", "inmoderación": "que cueste resistirse a los antojos o impulsos", "búsqueda de emociones": "buscar adrenalina y riesgo", "intelecto": "disfrutar de las ideas difíciles", "modestia": "no creerse más que los demás", "autodisciplina": "empezar las tareas y terminarlas", "vulnerabilidad": "desbordarse cuando hay presión", "alegría": "estar contento y contagiarlo", "liberalismo": "cuestionar la autoridad y las tradiciones", "empatía": "que duela el dolor de otros", "cautela": "pensar antes de actuar", "autoestima": "cuánto se valora una persona a sí misma", "desgaste personal": "cansancio del cuerpo y de la mente, venga de donde venga", "desgaste por el trabajo": "cansancio que la persona atribuye a su trabajo", "desgaste con clientes o pacientes": "cansancio por tratar con clientes o pacientes",
  };
  // Vecinos: [quién, qué entrega, dibujo, piel, pelo, ropa, talla]. Salen en distinto orden y no dependen de la respuesta.
  const VEC = [
    ["Don Julio", "Pan caliente", "pan", "#b87850", "#e9e4da", "#c65a3a", 1],
    ["Doña Mercedes", "Un café", "cafe", "#8f5a3c", "#8b8f94", "#7a4b8c", .95],
    ["Tomás, de seis años", "Un avión de papel", "avion", "#d9a07a", "#3a2a24", "#2f6f9f", .66],
    ["Rosalba", "Una naranja", "naranja", "#a86a46", "#2a1a12", "#e0a32e", .95],
    ["El gato de la esquina", "Un botón ajeno", "boton", "gato", "", "", .8],
    ["Las gemelas Paz", "Una flor", "flor", "#c98a63", "#5b3a2e", "#d9705a", .7],
    ["Don Anselmo", "Una llave vieja", "llave", "#d9a07a", "#c9ced4", "#4f7a54", 1],
    ["Nena", "Media bufanda", "bufanda", "#8f5a3c", "#c9ced4", "#1c7c7d", .92],
    ["Marcelo", "Una radio", "radio", "#c98a63", "#3a2a24", "#23405c", 1.05],
    ["Inés", "Un libro", "libro", "#e0b08c", "#a9452f", "#4f7a54", .97],
    ["Samuel, el del mar", "Un caracol", "caracol", "#6f4630", "#2a1a12", "#7fb7c4", 1.04],
    ["La maestra Luz", "Su guitarra", "guitarra", "#a86a46", "#2a1a12", "#d9482f", 1],
  ], VELA = ["Una ventana encendida", "Elvira deja la carta", "vela"];
  const DIB = {
    pan: '<path d="M6 30c0-12 9-17 18-17s18 5 18 17c0 5-3 7-6 7H12c-3 0-6-2-6-7z" fill="#d99a4e"/><path d="M15 18l4 8M23 16l4 8M31 18l3 7" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/><path d="M17 9q-3-3 0-6M27 8q-3-3 0-6" stroke="#b9c4cc" stroke-width="2" fill="none" stroke-linecap="round"/>',
    cafe: '<path d="M9 18h24v14q0 8-8 8h-8q-8 0-8-8z" fill="#2f6f9f"/><path d="M33 21h4q5 0 5 6t-6 6h-4" fill="none" stroke="#2f6f9f" stroke-width="4"/><ellipse cx="21" cy="18" rx="12" ry="3.500" fill="#4a2a18"/><path d="M16 12q-4-4 0-8M25 12q-4-4 0-8" stroke="#b9c4cc" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
    avion: '<path d="M4 25L44 7 32 41 22 30z" fill="#fff"/><path d="M4 25l18 5L44 7z" fill="#dce8ee"/><path d="M22 30v11l5-6z" fill="#9fb4c2"/><path d="M4 25L44 7 32 41 22 30zM44 7L22 30v11l5-6" fill="none" stroke="#3b5a70" stroke-width="1.800" stroke-linejoin="round"/>',
    naranja: '<circle cx="24" cy="27" r="16" fill="#f0892b"/><path d="M24 12q3-9 13-8-2 9-13 8z" fill="#2f6b4f"/><g fill="#c96a16"><circle cx="17" cy="24" r="1.300"/><circle cx="29" cy="32" r="1.300"/><circle cx="21" cy="35" r="1.300"/><circle cx="32" cy="23" r="1.300"/></g>',
    boton: '<circle cx="24" cy="24" r="17" fill="#d9482f"/><circle cx="24" cy="24" r="12.500" fill="none" stroke="#a82f1a" stroke-width="2"/><g fill="#5a160b"><circle cx="20" cy="20" r="2.300"/><circle cx="28" cy="20" r="2.300"/><circle cx="20" cy="28" r="2.300"/><circle cx="28" cy="28" r="2.300"/></g>',
    flor: '<path d="M24 24v21M24 38q8-1 9-8" stroke="#2f6b4f" stroke-width="3.500" fill="none" stroke-linecap="round"/><g fill="#d9705a"><circle cx="24" cy="9" r="6.500"/><circle cx="33" cy="16" r="6.500"/><circle cx="30" cy="26" r="6.500"/><circle cx="18" cy="26" r="6.500"/><circle cx="15" cy="16" r="6.500"/></g><circle cx="24" cy="18" r="5.500" fill="#f2c14e"/>',
    llave: '<g fill="none" stroke="#b87c1b" stroke-width="5"><circle cx="15" cy="16" r="8"/><path d="M21 22l19 19M34 35l5-5M28 29l5-5"/></g>',
    bufanda: '<path d="M8 12q16 12 32 0v9q-16 12-32 0z" fill="#d9482f"/><path d="M27 23l9-2 3 22-10 2z" fill="#d9482f"/><path d="M29 31l9-1M30 38l9-1M15 17v9M24 19v9M33 17v8" stroke="#f7e3a8" stroke-width="3"/>',
    radio: '<path d="M14 14L35 4" stroke="#3a2a24" stroke-width="2.500"/><rect x="4" y="14" width="40" height="27" rx="5" fill="#1c7c7d"/><circle cx="16" cy="28" r="8" fill="#f7efe0"/><circle cx="16" cy="28" r="3" fill="#1c7c7d"/><rect x="28" y="20" width="12" height="6" rx="1.500" fill="#f2c14e"/><circle cx="31" cy="33" r="2.500" fill="#f7efe0"/><circle cx="38" cy="33" r="2.500" fill="#f7efe0"/>',
    libro: '<path d="M24 12Q14 6 4 10v28q10-4 20 2 10-6 20-2V10q-10-4-20 2z" fill="#fffaf0" stroke="#7a4b8c" stroke-width="2.500" stroke-linejoin="round"/><path d="M24 12v28M9 17q6-1 11 1M9 23q6-1 11 1M39 17q-6-1-11 1" stroke="#7a4b8c" stroke-width="2" fill="none"/>',
    caracol: '<path d="M5 38q-1-9 8-11a13 13 0 1 1 19 9q-3 2-9 2z" fill="#f0c9a4"/><path d="M26 24a4 4 0 1 1-5-3 8 8 0 1 1 9 8" fill="none" stroke="#b8763f" stroke-width="3" stroke-linecap="round"/>',
    guitarra: '<path d="M27 21L41 7" stroke="#5b3a2e" stroke-width="4.500"/><path d="M38 4l6 6" stroke="#3a2a24" stroke-width="5"/><path d="M12 22q6-5 10-1 2-2 4 0l1 1q2 2 0 4 4 4-1 10-8 9-17 0t3-14z" fill="#d99a2b"/><circle cx="18" cy="30" r="4.500" fill="#4a2a18"/>',
    vela: '<path d="M24 5q7 8 0 14-7-6 0-14z" fill="#ffc83d"/><rect x="17" y="21" width="14" height="19" rx="2" fill="#fffaf0" stroke="#d6c39b" stroke-width="1.500"/><path d="M10 41h28" stroke="#b87c1b" stroke-width="4" stroke-linecap="round"/>',
  };
  const dib = q => `<svg viewBox="0 0 48 48" aria-hidden="true">${DIB[q]}</svg>`;
  const DUROS = new Set(["phq6", "phq9"]);
  const $ = id => document.getElementById(id), ui = $("ui"), end = $("end");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  const fresh = () => ({ sid: newId(), v: "inicio", i: 0, items: [], ans: {}, relItems: [], ri: 0, relAns: {}, adaptItems: [], ai: 0, pend: [], stage: 0, country: "", role: "", other: "", age: "", sex: "", adult: false, name: "", pub: false, link: "", cert: "", autoOk: false, snd: true, at: Date.now() });
  let s = fresh(), t0 = 0, busy = false, pendingVal = null;

  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
  {
    const rawDe = qs.get("de") || "", rawPais = qs.get("pais") || "";
    const m = /^([a-z]{2})$/i.exec(rawPais) || /^li_([a-z]{2})(?:[_-]|$)/i.exec(rawDe);
    if (!s.country && m && PAIS[m[1].toUpperCase()]) s.country = m[1].toUpperCase();
  }
  window.BVSigue?.rellena(s);
  if (!s.country) fetch("https://api.somosbivec.com/api/geo").then(r => r.ok ? r.json() : null).then(d => { const c = String(d?.country_iso || d?.country || d?.country_code || "").toUpperCase(); if (!s.country && PAIS[c] && (s.v === "inicio" || s.v === "quien")) { s.country = c; if ($("pais")) { $("pais").value = s.country; check(); } } }).catch(() => {});
  if (TEST) { document.documentElement.classList.add("tst"); document.body.insertAdjacentHTML("afterbegin", '<div class="test-bar">Modo prueba: no cuenta en los resultados</div>'); }

  const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const en = () => s.country && s.country !== "XX" ? "en " + PAIS[s.country] : "en tu país";
  const de = () => s.country && s.country !== "XX" ? "de " + PAIS[s.country] : "de tu país";
  const isPro = () => PRO_ROLES.has(s.role);

  const mus = window.BVMusica, calma = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const tone = () => mus.fx("bolsa");
  document.addEventListener("visibilitychange", () => mus.duerme(document.hidden));
  /** Orden de los vecinos para esta persona; la maestra Luz siempre es la última. */
  const orden = (() => { let m; return () => m?.sid === s.sid ? m.o : (m = { sid: s.sid, o: (() => { let x = parseInt(s.sid.slice(0, 7), 16) || 7; const o = [...Array(11).keys()]; for (let i = 10; i > 0; i--) { x = x * 16807 % 2147483647; const j = x % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return [...o, 11]; })() }).o; })();
  const regalo = k => DUROS.has(s.items[k]?.id) ? VELA : VEC[orden()[k]];
  const bolsa = n => `<div class="bolsa" role="img" aria-label="${n} de 12 regalos en la bolsa">${Array.from({ length: 12 }, (_, k) => `<i id="b${k}">${k < n ? dib(regalo(k)[2]) : ""}</i>`).join("")}</div>`;

  const payload = () => JSON.stringify({
    sid: s.sid, adult: s.adult, country: s.country, role: s.role, role_other: s.other, age: s.age, sex: s.sex,
    stage: s.stage, test: TEST, src: qs.get("de") || (FOCUS ? "test_" + FOCUS : "claridad"), answers: s.pend,
  });

  async function save() {
    const n = s.pend.length;
    const r = await fetch(API + "save", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload() });
    const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "Sin conexión");
    s.pend.splice(0, n); keep(); return d;
  }
  addEventListener("pagehide", () => { if (s.adult && s.pend.length) navigator.sendBeacon(API + "save", new Blob([payload()], { type: "application/json" })); });
  const pushAns = (q, i, v, note, ms) => s.pend.push({ q, i, v, note: note || null, ms: ms ?? Math.max(100, Date.now() - t0) });

  // ---------- escena: el pueblo, Elvira y Sello ----------
  const CASA = [[52,330],[146,334],[240,332],[334,326],[338,238],[246,244],[154,242],[62,236],[70,152],[162,156],[254,152],[338,146]];
  const TINT = ["#f4ead8","#e9b04c","#7fb7c4","#f0d9c8","#e58f72","#f4ead8","#9cc3a5","#e9b04c","#f0d9c8","#7fb7c4","#f4ead8","#e58f72"];
  const casa = ([x, y], k) => `<g><path d="M${x - 3} ${y}h50v5h-50z" fill="#4f7a54"/><rect x="${x}" y="${y - 32}" width="44" height="33" fill="${TINT[k]}"/><path d="M${x + 30} ${y - 32}h14v33h-14z" fill="#000" opacity=".08"/><path d="M${x - 6} ${y - 30}l9-17h38l9 17z" fill="${k % 3 === 1 ? "#a9452f" : "#c65a3a"}"/><path d="M${x + 1} ${y - 38}h42" stroke="#8f3a27" stroke-width="1.4" opacity=".6"/>${k % 2 ? `<path d="M${x + 32} ${y - 44}v-9h6v11" fill="#8a5a45"/>` : ""}<rect x="${x + 26}" y="${y - 19}" width="11" height="20" rx="1.5" fill="#5b3a2e"/></g>`;
  const luz = ([x, y], k) => `<g id="h${k}" class="luz"><rect x="${x + 6}" y="${y - 23}" width="13" height="13" rx="1.5" fill="#1b3247"/><rect class="on" x="${x + 6}" y="${y - 23}" width="13" height="13" rx="1.5" fill="#ffd766"/><path d="M${x + 12.5} ${y - 23}v13M${x + 6} ${y - 16.5}h13" stroke="#3b2a20" stroke-width="1.3"/></g>`;
  const arbol = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-2" y="-8" width="4" height="10" fill="#5b3a2e"/><path d="M0-40c11 9 13 32 0 33c-13-1-11-24 0-33z" fill="#2f6b4f"/></g>`;
  const perro = `<g><path d="M-19-13c-7-3-8-10-5-14" stroke="#b8763f" stroke-width="5" fill="none" stroke-linecap="round" class="cola"/><path d="M-20 0v-12q0-9 10-9h15q9 0 9 8v13h-6v-9h-15v9z" fill="#b8763f"/><circle cx="14" cy="-25" r="10" fill="#b8763f"/><path d="M7-33l-4 13q6 2 8-6z" fill="#7d4a24"/><ellipse cx="21" cy="-22" rx="6" ry="4.6" fill="#ecd0ab"/><circle cx="25.5" cy="-24" r="2.2" fill="#2a1a12"/><circle cx="16" cy="-28" r="1.6" fill="#2a1a12"/><path d="M5-18l15 2-3 6z" fill="#d9482f"/></g>`;
  // Figura completa; pies en (0,0), unos 200 de alto.
  const elvira = `<g>
    <path d="M-5-13V0h-29q0-9 14-11v-2zM6-13h15v2q14 2 14 11H6z" fill="#3a2a24"/>
    <path d="M-24-62h22l-3 52h-16zM3-62h20l-2 52H6z" fill="#23405c"/>
    <path d="M26-126L60-76" stroke="#5f3815" stroke-width="6"/><path d="M-34-128q0-17 20-19h28q21 2 21 19l3 72h-74z" fill="#1c7c7d"/><path d="M-1-146l-2 90" stroke="#125c5e" stroke-width="2"/><g fill="#f2c14e"><circle cx="5" cy="-122" r="2.6"/><circle cx="5" cy="-82" r="2.6"/></g>
    <path d="M-13-147L0-131l13-16-6-5H-7z" fill="#f7efe0"/>
    <path d="M-21-143L17-76" stroke="#7a4a20" stroke-width="6"/>
    <g class="bolsa"><g transform="rotate(-9 34 -72)"><rect x="22" y="-98" width="25" height="30" rx="2" fill="#fffaf0"/><path d="M22-98l12.500 10 12.500-10" fill="none" stroke="#d9482f" stroke-width="1.800"/></g><rect x="40" y="-92" width="20" height="26" rx="2" fill="#dcecef"/><rect x="12" y="-80" width="54" height="42" rx="7" fill="#d99a2b"/><path d="M12-74q0-6 7-6h40q7 0 7 6v9q-27 14-54 0z" fill="#b87c1b"/><rect x="35" y="-63" width="8" height="9" rx="2" fill="#f7e3a8"/></g>
    <path d="M-32-126q-15 20-15 44" stroke="#1c7c7d" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="-47" cy="-75" r="8" fill="#c98a63"/>
    <g class="mano"><path d="M33-128q21-8 27-34" stroke="#1c7c7d" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="61" cy="-172" r="8.500" fill="#c98a63"/><g transform="rotate(12 68 -192)"><rect x="46" y="-212" width="46" height="31" rx="2.500" fill="#fffaf0"/><path d="M46-212l23 18 23-18" fill="none" stroke="#c9b48d" stroke-width="2"/><rect x="82" y="-193" width="6" height="8" fill="#d9482f"/></g></g>
    <rect x="-8" y="-160" width="16" height="18" fill="#b87850"/><circle cx="-23" cy="-172" r="10" fill="#c9ced4"/><ellipse cx="0" cy="-178" rx="22" ry="24" fill="#c98a63"/><path d="M-23-180q0-22 23-22t23 22q-10-9-23-9t-23 9z" fill="#c9ced4"/>
    <circle cx="-7" cy="-176" r="2.500" fill="#2a1a12"/><circle cx="10" cy="-176" r="2.500" fill="#2a1a12"/><path d="M-6-166q8 7 15 0" stroke="#7a3a26" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="-13" cy="-168" r="4" fill="#d9705a" opacity=".45"/><circle cx="16" cy="-168" r="4" fill="#d9705a" opacity=".45"/>
    <path d="M-25-188q0-23 25-23t25 23q-25-9-50 0z" fill="#125c5e"/><path d="M-27-187q27-13 54 0q5 4 2 6q-29-11-58 0q-3-2 2-6z" fill="#0c4547"/><circle cx="0" cy="-199" r="5" fill="#f2c14e"/></g>`;
  /** Vecino de 100 de alto, con los pies en (0,0). */
  const vecino = ([, , , piel, pelo, ropa, talla], j = 0) => `<g transform="scale(${talla})">${piel === "gato" ? '<path d="M14-4q20-4 14-26" stroke="#3a3a44" stroke-width="7" fill="none" stroke-linecap="round" class="cola"/><path d="M-18 0q-2-34 18-34t18 34z" fill="#3a3a44"/><path d="M-17-62l5 14h24l5-14-1 24q-4 12-16 12t-16-12z" fill="#3a3a44"/><circle cx="-6" cy="-42" r="3" fill="#f2c14e"/><circle cx="7" cy="-42" r="3" fill="#f2c14e"/><path d="M-3-35h6l-3 3z" fill="#d9705a"/>' : `<path d="M-13-32h11v32h-11zM2-32h11v32H2z" fill="#3a3f55"/><path d="M-19-58q0-12 12-12H7q12 0 12 12v28h-38z" fill="${ropa}"/><path d="M-17-60q-10 10-9 24" stroke="${ropa}" stroke-width="8" fill="none" stroke-linecap="round"/><g class="saluda"><path d="M17-60q12-6 15-20" stroke="${ropa}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="33" cy="-84" r="4.800" fill="${piel}"/></g><circle cx="0" cy="-82" r="14" fill="${piel}"/><path d="M-15-82q-1-17 15-17t15 17q-6-9-15-9t-15 9z" fill="${pelo}"/>${j % 2 ? `<circle cx="0" cy="-101" r="6" fill="${pelo}"/>` : ""}<circle cx="-5" cy="-81" r="1.700" fill="#2a1a12"/><circle cx="5" cy="-81" r="1.700" fill="#2a1a12"/><path d="M-5-75q5 5 10 0" stroke="#7a3a26" stroke-width="1.800" fill="none" stroke-linecap="round"/>`}</g>`;
  const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(91);
  let g = `<defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#79b8d8"/><stop offset=".55" stop-color="#f7cfa0"/><stop offset="1" stop-color="#f6a679"/></linearGradient><radialGradient id="sol"><stop offset=".25" stop-color="#fff3c4"/><stop offset=".3" stop-color="#ffe08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
    <g id="cam"><rect x="-300" y="-700" width="1000" height="860" fill="url(#cielo)"/><g id="sol1"><circle cx="120" cy="16" r="92" fill="url(#sol)"/></g>
    <g fill="#fff" opacity=".75" id="nubes"><path d="M40-40q4-18 24-14q10-18 30-6q20-4 20 14q14 8 0 14h-80q-14-2 6-8z"/><path d="M250-110q4-14 20-10q9-14 24-4q16-2 15 12q9 6-2 10h-62q-10-2 5-8z"/></g>
    <path d="M-300 96l110-70 80 46 96-88 104 82 74-52 120 78 96-60 230 90v120h-910z" fill="#8aa7b5"/><path d="M62 14l24-30 28 24-16 6-10-6-10 10z" fill="#fff" opacity=".85"/>
    <path d="M-300 130q170-66 330-32t320-22 350 40v200h-1000z" fill="#8db98a"/>
    <path d="M-300 222q200-52 380-28t620-14v200h-1000z" fill="#79aa78"/><path d="M-300 314q240-40 420-24t580-10v200h-1000z" fill="#659a68"/>`;
  g += `<path id="ruta" d="M-40 372C60 350 200 352 352 346C420 340 414 264 350 258C240 250 160 262 66 256C-6 250-2 180 70 172C170 164 260 176 352 166C396 160 400 130 372 112" fill="none" stroke="#f0dcb4" stroke-width="10" stroke-linecap="round"/><path d="M-40 372C60 350 200 352 352 346C420 340 414 264 350 258C240 250 160 262 66 256C-6 250-2 180 70 172C170 164 260 176 352 166C396 160 400 130 372 112" fill="none" stroke="#d6b986" stroke-width="1.500" stroke-dasharray="5 8"/>`;
  [[24,322,.8],[118,328,.7],[218,326,.75],[318,320,.7],[16,232,.7],[128,236,.65],[222,238,.7],[312,234,.65],[44,146,.6],[136,150,.6],[230,150,.62],[394,322,.9],[-30,320,1],[430,236,.9]].forEach(a => g += arbol(...a));
  g += `<g transform="translate(297 96)"><rect x="0" y="-34" width="42" height="36" fill="#f4ead8"/><path d="M-4-32l25-16 25 16z" fill="#a9452f"/><rect x="13" y="-66" width="16" height="34" fill="#f4ead8"/><path d="M10-64l11-20 11 20z" fill="#a9452f"/><path d="M21-94v12M16.500-90h9" stroke="#5b3a2e" stroke-width="2"/><circle cx="21" cy="-54" r="4" fill="#5b3a2e"/><path d="M15 2v-14q6-8 12 0v14z" fill="#5b3a2e"/></g>`;
  CASA.forEach((c, k) => g += casa(c, k));
  g += `<path d="M-300 392q230-34 420-14t580-14v700h-1000z" fill="#4f8557"/><path d="M-300 470q260-40 460-18t540-16v700h-1000z" fill="#3f7350"/>`;
  g += `<g id="correo" transform="translate(28 470)"><rect x="0" y="-86" width="112" height="90" fill="#f4ead8"/><path d="M-9-82l14-28h102l14 28z" fill="#a9452f"/><rect x="12" y="-74" width="88" height="18" rx="3" fill="#125c5e"/><text x="56" y="-60.500" text-anchor="middle" font-size="12.500" font-weight="800" fill="#fff3c4" font-family="Schibsted Grotesk,sans-serif">CORREO</text><rect x="64" y="-46" width="30" height="50" rx="2" fill="#5b3a2e"/><circle cx="88" cy="-20" r="2" fill="#f2c14e"/><rect x="14" y="-44" width="36" height="28" rx="2" fill="#ffd766"/><path d="M32-44v28M14-30h36" stroke="#5b3a2e" stroke-width="2.500"/><g transform="translate(124 4)"><rect x="-3" y="-30" width="6" height="30" fill="#5b3a2e"/><rect x="-13" y="-56" width="26" height="30" rx="8" fill="#d9482f"/><path d="M-7-44h14" stroke="#7a2114" stroke-width="3" stroke-linecap="round"/></g></g>`;
  g += `<rect id="noche" x="-300" y="-700" width="1000" height="1900" fill="#0a1f3a"/><g id="estrellas">`;
  for (let i = 0; i < 46; i++) g += `<circle class="${i % 4 ? "" : "st"}" cx="${(R() * 440 - 20).toFixed(1)}" cy="${(R() * 330 - 300).toFixed(1)}" r="${(R() * 1.2 + .5).toFixed(1)}" fill="#fff"/>`;
  g += `</g><g id="luces">${CASA.map(luz).join("")}</g><g id="puerta"></g><g id="banda"><path d="M22 338Q128 372 234 332" fill="none" stroke="#5b3a2e" stroke-width="1.200"/>${[36, 69, 102, 135, 168, 201].map((x, k) => `<path id="f${k}" class="flag" d="M${x} ${[343, 350, 353, 353, 350, 342][k]}h20l-10 17z" fill="${["#d9482f", "#f2c14e", "#1c7c7d", "#7a4b8c", "#e0a32e", "#2f6f9f"][k]}"/>`).join("")}<g transform="translate(196 474) scale(.62)"><g id="can">${perro}</g></g></g><g id="mini"><g id="miniF"><g transform="scale(.2)">${elvira}</g><g transform="translate(-19 0) scale(.36)">${perro}</g></g></g><g id="grande"><g id="gente">${VEC.map((v, j) => `<g transform="translate(${[14, 72, 130, 188, 246, 372, 22, 82, 142, 338, 206, 384][j]} ${[418, 414, 419, 414, 419, 428, 500, 492, 502, 404, 424, 502][j]})"><g class="baila" style="animation-delay:${-j * .13}s">${vecino(v, j)}</g></g>`).join("")}</g><ellipse cx="282" cy="502" rx="58" ry="7" fill="#0a1f3a" opacity=".35"/><ellipse cx="184" cy="502" rx="36" ry="5" fill="#0a1f3a" opacity=".35"/><g transform="translate(276 502) scale(1.02)">${elvira}</g><g transform="translate(180 502) scale(1.25)">${perro}</g></g></g>`;
  $("scene").innerHTML = g;
  /** luz del día de 0 (noche) a 1 (mañana) */
  const dia = d => { $("noche").style.opacity = (.66 * (1 - d)).toFixed(2); $("estrellas").style.opacity = Math.max(0, 1 - d * 1.8); $("sol1").style.transform = `translateY(${Math.round(120 - d * 190)}px)`; };
  const cam = m => { $("cam").style.transform = m === "casa" ? `translate(0px,${s.v === "elvira" ? -50 : 112}px)` : m === "correo" ? "translate(-46px,-560px) scale(1.9)" : "translate(0px,-6px)"; $("grande").style.opacity = m === "casa" ? 1 : 0; $("mini").style.opacity = m === "pueblo" ? 1 : 0; $("banda").style.opacity = m === "correo" || s.v === "fiesta" ? 1 : 0; $("can").style.display = m === "correo" ? "" : "none"; $("puerta").innerHTML = ""; };
  /** Sube el dibujo lo necesario para que Elvira quede siempre por encima de la carta, en cualquier pantalla. */
  const ajusta = () => {
    const caja = ui.querySelector(".pie,.card-stage"), alto = $("app").clientHeight, e = Math.max($("app").clientWidth / 400, alto / 800);
    if (!caja || !["inicio", "elvira", "ronda", "aiken", "adapta", "fiesta"].includes(s.v)) return;
    const tope = ((caja.querySelector(".globo,.voz,.carta,.go") || caja).offsetTop - 8) / e;
    if (["aiken", "adapta"].includes(s.v)) { $("cam").style.transform = `translate(-46px,${Math.round(Math.max(-592, Math.min(-560, tope - 912)))}px) scale(1.9)`; return; }
    const y = s.v === "ronda" ? Math.min(-6, tope - CASA[s.i][1] - 26) : Math.min(s.v === "elvira" ? -50 : 112, tope - 512);
    $("cam").style.transform = `translate(0px,${Math.round(y)}px)`;
  };
  addEventListener("resize", () => ajusta());
  const camina = k => { const c = CASA[Math.max(0, Math.min(11, k))]; $("mini").style.transform = `translate(${c[0] + (c[0] > 320 ? -10 : 60)}px,${c[1] + 17}px)`; $("miniF").style.transform = k >= 4 && k < 8 ? "scaleX(-1)" : "none"; };
  const banderas = n => { for (let k = 0; k < 6; k++) $("f" + k).classList.toggle("si", k < n); };
  const luces = n => CASA.forEach((_, k) => $("h" + k).classList.toggle("si", k < n));

  const topbar = (showBack = true) => `<div class="topbar">${showBack ? '<a class="backlink" href="/voluntariado/">Volver</a>' : '<span></span>'}<button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>`;
  const hablaElv = t => `<div class="voz up"><p><b>Elvira</b>${t}</p></div>`;
  const bars = n => `<div class="stg" role="img" aria-label="Etapa ${n} de 2"><i class="on"></i><i class="${n >= 2 ? "on" : ""}"></i></div>`;

  function sharePost() {
    const p = s.country && s.country !== "XX" ? PAIS[s.country] : "mi país";
    return `Acabo de ayudar a Elvira, la cartera, a revisar 12 cartas. Dentro iban preguntas reales de tests psicológicos y había que decir si se entienden en ${p}. Es un voluntariado de 5 minutos de BIVEC Open Lab.\n\nEs gratis, sin registro y entrega constancia verificable:\nhttps://somosbivec.com/claridad/?de=${window.BVSigue?.codigo("r") || "red"}\n\nMi constancia: https://somosbivec.com/v/?c=${s.cert}`;
  }
  function shareWa() {
    const p = s.country && s.country !== "XX" ? PAIS[s.country] : "nuestro país";
    return `Oye, prueba este juego de 5 minutos. Acompañas a una cartera a repartir 12 cartas y dices si las preguntas que llevan se entienden en ${p}. Sirve para mejorar tests psicológicos gratuitos.\n\nNo pide registro y al final da constancia verificable para LinkedIn:\nhttps://somosbivec.com/claridad/?de=${window.BVSigue?.codigo("i") || "reto"}`;
  }

  async function downloadImage() {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 1200, 627);
    g.addColorStop(0, "#173a7a"); g.addColorStop(.5, "#0f7480"); g.addColorStop(.75, "#1c9a86"); g.addColorStop(1, "#ffd36e");
    x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
    const realItems = s.items.filter(it => !it.ctrl);
    // Las doce casas del pueblo, con la luz encendida.
    x.fillStyle = "#0c2c44"; x.fillRect(850, 70, 280, 557);
    for (let k = 0; k < 12; k++) {
      const X = 872 + (k % 3) * 82, Y = 128 + ((k / 3) | 0) * 122;
      x.fillStyle = TINT[k]; x.fillRect(X + 6, Y + 26, 60, 48);
      x.fillStyle = k % 3 === 1 ? "#a9452f" : "#c65a3a"; x.beginPath(); x.moveTo(X - 2, Y + 28); x.lineTo(X + 12, Y); x.lineTo(X + 60, Y); x.lineTo(X + 74, Y + 28); x.fill();
      x.fillStyle = "#ffd766"; x.fillRect(X + 14, Y + 38, 18, 18); x.fillStyle = "#5b3a2e"; x.fillRect(X + 42, Y + 44, 15, 30);
    }
    try { await document.fonts.load('800 56px "Schibsted Grotesk"'); } catch {}
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`;
    const fit = (t, w, z, y) => { x.font = F(w, z); while (x.measureText(t).width > 710 && z > 18) x.font = F(w, --z); x.fillText(t, 68, y); };
    const paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
    x.fillStyle = "#fffaf0"; fit("BIVEC Open Lab · Ciencia Abierta en Español", 700, 24, 96);
    x.fillStyle = "#ffffff"; fit("Revisión Lingüística", 800, 68, 198); fit("Abierta (BIVEC)", 800, 68, 274);
    fit(s.name, 700, 42, 366);
    x.fillStyle = "#fffaf0";
    const extra = isPro() ? ` · ${Object.keys(s.relAns).length} valoraciones de pertinencia` : "";
    fit(`Aporte verificado · ${paisTag} · ${realItems.length} preguntas revisadas${extra}`, 500, 24, 430);
    fit("Contribución exploratoria sobre tests en español.", 400, 22, 468);
    x.fillStyle = "#fffaf0"; fit("somosbivec.com/v     " + s.cert, 700, 24, 554);
    const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-revision-linguistica.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function check() {
    const g = $("go"); if (!g) return;
    if (s.v === "quien") g.disabled = !(s.country && s.role && (s.role !== "otra" || s.other.trim().length > 2) && s.adult);
    else if (s.v === "firma") g.disabled = !s.name.trim();
  }

  function buildStage2() {
    const real = s.items.filter(it => !it.ctrl);
    if (isPro()) {
      s.relItems = real.slice(0, 6);
      s.ri = 0;
    } else {
      const flagged = real.filter(it => (s.ans[it.id]?.v || 0) >= 1 && !s.ans[it.id]?.note);
      const fallback = real.filter(it => !flagged.includes(it));
      s.adaptItems = [...flagged, ...fallback].slice(0, 2);
      s.ai = 0;
    }
  }

  async function saveStage(stage, next, btn) {
    if (busy) return; busy = true; s.stage = Math.max(s.stage, stage); keep();
    if (btn) { btn.disabled = true; btn.textContent = "Guardando…"; }
    for (let k = 0; ; k++) {
      try { const d = await save(); if (stage === 1 && d.calidad === 0) next = "lento"; break; } catch {
        if (k < 2) { await new Promise(r => setTimeout(r, 850)); continue; }
        busy = false;
        end.hidden = true; ui.hidden = false;
        ui.innerHTML = `${topbar()}<div class="sheet up"><h2>No se pudo guardar</h2><p>Revisa tu conexión. Tus respuestas siguen guardadas en tu navegador.</p><button class="main-btn" data-do="retry">Intentar otra vez</button></div>`;
        ui.dataset.retryStage = String(stage); ui.dataset.retryNext = next;
        return;
      }
    }
    busy = false; s.v = next; draw();
  }

  function draw(...a) { pinta(...a); ajusta(); }
  function pinta() {
    keep(); pendingVal = null;
    const isEnd = ["resumen", "firma", "hecho"].includes(s.v);
    end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = "";
    const enCasa = ["inicio", "quien", "elvira", "lento", "fiesta"].includes(s.v), nLuz = s.v === "ronda" ? s.i : ["inicio", "quien", "elvira", "lento"].includes(s.v) ? 0 : 12;
    cam(enCasa ? "casa" : ["aiken", "adapta"].includes(s.v) ? "correo" : "pueblo");
    dia(enCasa && s.v !== "fiesta" ? .12 : s.v === "ronda" ? .12 + s.i * .07 : 1); luces(nLuz); camina(s.v === "ronda" ? s.i : 11);
    ui.dataset.v = s.v; ui.classList.remove("visita"); document.querySelectorAll(".confeti").forEach(x => x.remove());
    mus.notas(nLuz); mus.fiesta(s.v === "fiesta"); mus.suave(s.v === "ronda" && DUROS.has(s.items[s.i]?.id));
    $("gente").style.display = s.v === "fiesta" ? "" : "none"; document.documentElement.classList.toggle("fiesta", s.v === "fiesta");
    banderas(s.v === "aiken" ? s.ri : s.v === "adapta" ? s.ai * 3 : ["fiesta", "firma", "hecho"].includes(s.v) ? 6 : 0);

    if (s.v === "inicio") {
      ui.innerHTML = `${topbar()}
        <div class="hero up">
          <h1>Doce casas esperan carta</h1>
          <p class="lead">Cada sobre lleva una pregunta sobre cómo se siente quien la abre. Si no la entiende, contestará cualquier cosa. Ayuda a Elvira a revisarlas.</p>
        </div>
        <div class="pie">
          <button class="go" data-do="quien">Salir con Elvira</button>
          <p class="sm">5 minutos, gratis y con constancia para LinkedIn. Las preguntas son reales, de tests abiertos de BIVEC.</p>
        </div>`;
    } else if (s.v === "quien") {
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>¿En qué país repartimos hoy?</h2>
          <p>Así comparamos cómo se entiende cada pregunta. Sin correo ni contraseña.</p>
          <label class="lb" for="pais">País donde vives o te formaste</label>
          <select id="pais"><option value="">Elige tu país</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="two">
            <label class="lb">Edad (opcional)<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label class="lb">Sexo (opcional)<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          </div>
          <span class="lb">¿A qué te dedicas?</span>
          <div class="chips">${Object.entries(ROL).map(([k, v]) => `<button type="button" data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div>
          <input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}>
          <label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC guarde mis valoraciones y sugerencias sin mi nombre, para mejorar la claridad de los tests en español y publicar los resultados.</span></label>
          <details><summary>Qué se guarda</summary>Tu país, edad, sexo, profesión, tus votos de claridad/relevancia, tus sugerencias de redacción y el tiempo de respuesta. No guardamos correo ni IP. Tu nombre solo se guarda si al final eliges figurar en la lista pública. Puedes pedir borrado en lab@somosbivec.com con tu código.</details>
          <button class="main-btn" data-do="start" id="go" disabled>Ir al correo</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      check();
    } else if (s.v === "elvira") {
      ui.innerHTML = `${topbar()}<div class="pie">${hablaElv(`Mucho gusto. A la canción de este pueblo le faltan doce notas, una por casa. Con cada carta nos devuelven una. Las preguntas se escribieron lejos: tú dime cómo suenan ${esc(en())}.`)}<button class="go" data-do="abrir">Abrir la primera carta</button><p class="sm">No hay respuestas correctas. Nos sirve lo que de verdad te parezca.</p></div>`;
    } else if (s.v === "lento") {
      ui.innerHTML = `${topbar()}<div class="sheet up"><h2>Vamos con más calma</h2><p>Algunas respuestas llegaron demasiado rápido o no superaron el control de lectura atenta, y así no podemos usarlas ni emitir constancia. Si quieres, inténtalo otra vez leyendo cada carta completa.</p><button class="main-btn" data-do="repite">Intentar otra vez</button></div>`;
    } else if (s.v === "ronda") {
      const it = s.items[s.i], duro = DUROS.has(it.id), dice = !duro && DICE[s.i];
      const cr = duro ? window.BivecCrisis?.resolve(s.country) : null;
      const crHtml = cr ? `<a href="${esc(cr.href)}"${cr.external ? ' target="_blank" rel="noopener"' : ""}>${esc(cr.text)}</a> (${esc(cr.details)})` : '<a href="https://findahelpline.com" target="_blank" rel="noopener">Busca una línea de ayuda en tu país</a>';
      ui.innerHTML = `<div class="topbar"><span class="cta-n">Casa ${s.i + 1} de ${s.items.length}</span><button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>
        ${bolsa(s.i)}
        <div class="card-stage">
          ${dice ? `<p class="globo up">${dice}</p>` : ""}
          <div class="carta" id="carta">
            <span class="mata" aria-hidden="true">${esc(it.ctrl ? "Big Five" : it.test)}</span>
            <p class="qtext${it.t.length > 80 ? " largo" : ""}">${esc(it.t)}</p>
            <p class="qhint">¿Cómo suena ${esc(en())}?</p>
            <div id="noteHost"></div>
          </div>
          <div class="opts" id="opts">${alReves(CLAR.map((a, j) => `<button type="button" class="v${j}" data-cl="${j}">${a[0]}<small>${a[1]}</small></button>`)).join("")}</div>
          ${duro ? `<p class="cuida">Si esta pregunta te toca de cerca, puedes parar cuando quieras. ${crHtml}</p>` : ""}
        </div>`;
      t0 = Date.now();
    } else if (s.v === "resumen") {
      const real = s.items.filter(it => !it.ctrl);
      const cnt = [0, 0, 0];
      real.forEach(it => { const v = s.ans[it.id]?.v; if (v >= 0 && v <= 2) cnt[v]++; });
      const tot = real.length || 1;
      const ctrl = s.items.find(it => it.ctrl);
      const ctrlV = ctrl ? s.ans[ctrl.id]?.v : 2;
      const caught = ctrlV >= 1;
      const raras = real.filter(it => s.ans[it.id]?.v >= 1);
      end.innerHTML = `<div class="up">
        ${bars(1)}
        <h2>Ya tienes las doce notas</h2>
        ${bolsa(12)}
        <p>Así quedó la bolsa de Elvira ${esc(en())}:</p>
        <div class="bolsas">${["se entienden", "suenan raras", "confunden"].map((t, j) => `<div><strong style="color:${["#125c5e", "#8a5a06", "#6b4388"][j]}">${cnt[j]}</strong><span>${t}</span></div>`).join("")}</div>
        <div class="kpi-bar">${cnt.map((x, j) => `<i style="width:${x / tot * 100}%;background:${CK[j]}"></i>`).join("")}</div>
        ${raras.length ? `<p>Las que vuelven al correo para corregirse:</p><ul class="raras">${raras.map(it => `<li>${esc(it.t)}${s.ans[it.id].note ? `<em>Tú dirías: ${esc(s.ans[it.id].note)}</em>` : ""}</li>`).join("")}</ul>` : ""}
        <div class="lesson ${caught ? "" : "warn"}">
          <strong>${caught ? "Una carta era una trampa, y la notaste" : "Una de las cartas era una trampa"}</strong>
          ${ctrl ? `<q>${esc(ctrl.t)}</q>` : ""}
          <p>${caught ? "La pusimos enredada a propósito, para saber que se lee con atención." : "La escribimos enredada a propósito: nadie la entiende bien. Pasa rápido si uno lee de corrido, y por eso hace falta gente que revise."}</p>
        </div>
        <p>${isPro() ? "Esta tarde hay fiesta y faltan seis banderines. Por cada carta que revises con ojo profesional, el pueblo cuelga uno." : `Esta tarde hay fiesta y faltan los banderines. Escribe dos cartas como se dirían ${esc(en())} y el pueblo los cuelga.`}</p>
        <button class="main-btn" data-do="etapa2">${isPro() ? "Revisar las direcciones (1 min)" : "Reescribir dos cartas (1 min)"}</button>
      </div>`;
    } else if (s.v === "aiken") {
      const it = s.relItems[s.ri];
      ui.innerHTML = `<div class="topbar"><span class="cta-n">Dirección ${s.ri + 1} de ${s.relItems.length}</span><button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>
        <div class="card-stage">
          ${s.ri === 0 ? '<p class="globo up">Este sobre dice adónde va. ¿Llega ahí, o la pregunta habla de otra cosa?</p>' : ""}
          <div class="carta" id="carta">
            <span class="mata" aria-hidden="true">${esc(it.test)}</span>
            <p class="para">Para: <strong>${esc(it.dim)}</strong><span>${esc(DEF[it.dim] || "")}</span></p>
            <p class="qtext${it.t.length > 80 ? " largo" : ""}">${esc(it.t)}</p>
            <p class="qhint">¿La pregunta mide eso? Vale también si lo pregunta al revés.</p>
          </div>
          <div class="opts" id="opts">${alReves(REL.map((a, j) => `<button type="button" class="v${j}" data-rel="${j}">${a[0]}<small>${a[1]}</small></button>`)).join("")}</div>
        </div>`;
      t0 = Date.now();
    } else if (s.v === "adapta") {
      const it = s.adaptItems[s.ai];
      ui.innerHTML = `<div class="topbar"><span class="cta-n">Carta ${s.ai + 1} de ${s.adaptItems.length}</span><button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>
        <div class="card-stage">
          ${s.ai === 0 ? '<p class="globo up">Aquí tienes papel. Escríbela como se la dirías a un vecino.</p>' : ""}
          <div class="carta" id="carta">
            <span class="mata" aria-hidden="true">${esc(it.test)}</span>
            <p class="qhint">Dice así:</p>
            <p class="qtext${it.t.length > 80 ? " largo" : ""}">${esc(it.t)}</p>
            <label class="qhint" for="adTxt">¿Cómo se diría ${esc(en())}, sin cambiar lo que pregunta?</label>
            <textarea id="adTxt" maxlength="220" placeholder="Escribe aquí tu versión"></textarea>
            <button class="main-btn" data-do="adSave">Guardar mi versión</button>
            <button class="ghost-btn" data-do="adSkip">Está bien como está</button>
          </div>
        </div>`;
      t0 = Date.now();
    } else if (s.v === "fiesta") {
      ui.innerHTML = `${topbar()}<div class="hero up"><h1>El pueblo canta otra vez</h1></div><div class="pie"><div class="voz up"><p><b>Elvira</b>Doce cartas, doce notas. Hacía años que no la oía completa. Ven, que todos quieren darte las gracias.</p></div><button class="go" data-do="firma">Recibir mi constancia</button></div>`;
    } else {
      const done = s.v === "hecho", realN = s.items.filter(it => !it.ctrl).length;
      const paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
      const relN = Object.keys(s.relAns).length, nFr = s.items.filter(it => !it.ctrl && s.ans[it.id]?.note).length;
      const cred = `<div class="cred"><span>BIVEC Open Lab · Ciencia Abierta en Español</span><div><strong>Revisión Lingüística Abierta</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b></div><span>Revisó ${realN} preguntas de tests psicológicos${relN ? `, aportó ${relN} valoraciones de pertinencia` : ""}${nFr ? ` y ${nFr === 1 ? "una expresión real" : nFr + " expresiones reales"} ${esc(de())}` : ""}. Contribución exploratoria sobre tests en español.<br>${done ? s.cert : new Date().getFullYear()} · ${esc(paisTag)}</span></div>`;
      if (!done) {
        end.innerHTML = `<div class="up"><h2>Que se sepa que fuiste tú</h2><p>Escribe tu nombre como quieres que aparezca en tu constancia.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Mostrar mi nombre en el enlace verificable de LinkedIn y en la lista pública de BIVEC. (Opcional: si no marcas esto, el enlace se muestra anónimo)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID (opcional, para verificación previa)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button class="main-btn" data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" class="err" role="alert"></p><div id="errAct"></div></div>`;
      } else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert;
        const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Súbela a tu LinkedIn en un clic o compártela en tus redes.</p>${cred}<a class="cta" href="${esc(li)}" target="_blank" rel="noopener">${window.BivecShareCard?.icon("linkedin") || ""}Agregar a mi perfil de LinkedIn</a>${window.BivecShareCard ? window.BivecShareCard.buttons(shareWa(), vu) : '<button class="alt-btn" data-do="img">Guardar o compartir la imagen</button>'}<p>Tus respuestas ya están guardadas. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada.") : "Tu constancia es válida y anónima: por privacidad, en somosbivec.com/v aparecerá sin tu nombre."} Cualquiera puede comprobar tu código en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><div id="sig"></div><div class="avi" id="avi" style="margin-top:22px"><h3 style="margin:0 0 8px;font-size:18px">¿Te avisamos?</h3><label>Avísame cuando salgan los resultados de mi país o haya algo nuevo que revisar.<input id="mail" type="text" inputmode="email" autocomplete="email" maxlength="120" placeholder="tu correo (opcional)"></label><button class="alt-btn" data-do="aviso">Avisarme</button><p class="sm" id="aviP" role="status" style="text-align:left;color:#475569;margin-top:8px">Se guarda aparte de tus respuestas y solo se usa para avisarte.</p></div><p><a href="/segunda-mirada/resultados/#claridad">Ver los resultados</a><br><a href="/voluntariado/">Volver a Voluntariado</a></p><p id="err" class="err" role="alert"></p></div>`;
        window.BivecShareCard?.fiesta(s.cert, "claridad");
        window.BVSigue?.pinta($("sig"), "claridad", s, { pais: s.country && s.country !== "XX" ? PAIS[s.country] : "", rol: s.role, escribio: Object.values(s.ans).filter(a => a.note).length > 1 });
      }
    }
    ui.scrollTop = 0; end.scrollTop = 0;
  }

  /** Pone el sello en la carta y la entrega. Igual para las tres respuestas. */
  function sella(txt, v, sigue) {
    const c = $("carta"), casaK = s.v === "ronda" ? s.i : -1, bandera = s.v === "aiken" ? s.ri : -1;
    busy = true; $("opts")?.classList.add("locked"); document.activeElement?.blur?.();
    c?.insertAdjacentHTML("beforeend", `<i class="sello s${v}" aria-hidden="true">${txt}</i>`); c?.classList.add("golpe");
    mus.fx("sello"); try { navigator.vibrate?.(18); } catch {}
    const fin = () => { busy = false; sigue(); };
    setTimeout(() => {
      c?.classList.add("vuela");
      if (bandera >= 0) { $("f" + bandera).classList.add("si"); mus.fx("nota", bandera * 2); brinca(); }
      if (casaK >= 0) setTimeout(() => visita(casaK, fin), calma ? 60 : 260);
    }, calma ? 250 : 480);
    if (casaK < 0) setTimeout(fin, calma ? 500 : 1150);
  }
  const brinca = () => { const d = $("can"); d.classList.remove("brinca"); void d.getBoundingClientRect(); d.classList.add("brinca"); mus.fx("guau"); };

  /** Elvira toca, el vecino abre y devuelve su nota con un regalo. Se puede adelantar con un toque. */
  let adelanta = null;
  function visita(k, fin) {
    const [x, y] = CASA[k], q = regalo(k), vela = q === VELA, j = VEC.indexOf(q), e = 3.1, T = [];
    const alto = $("app").clientHeight, u = Math.max($("app").clientWidth / 400, alto / 800);
    const listo = () => { if (!adelanta) return; adelanta = null; T.forEach(clearTimeout); fin(); };
    ui.classList.add("visita"); ui.querySelector(".card-stage")?.remove();
    if (!calma) $("cam").style.transform = `translate(${200 - e * (x + (x > 320 ? 16 : 34))}px,${Math.round(alto / u * .5 - e * y)}px) scale(${e})`;
    if (!vela) T.push(setTimeout(() => mus.fx("toc"), calma ? 0 : 200));
    T.push(setTimeout(() => {
      $("h" + k).classList.add("si"); mus.fx("nota", k); mus.notas(k + 1);
      $("puerta").innerHTML = `<rect x="${x + 26}" y="${y - 19}" width="11" height="20" rx="1.500" fill="#ffd766"/>${vela ? "" : `<g transform="translate(${x + 32} ${y + 2}) scale(.25)"><g class="asoma">${j === 5 ? `<g transform="translate(-34 6)">${vecino(q, 1)}</g><g transform="translate(6 0)">${vecino(q, 1)}</g>` : vecino(q, j)}</g></g>`}`;
      ui.insertAdjacentHTML("beforeend", `<button type="button" class="regalo">${vela ? "" : '<span class="rayos" aria-hidden="true"></span>'}<span class="obj" id="obj">${dib(q[2])}</span><span class="txt"><b>${q[0]}</b>${q[1]}</span></button>`);
      adelanta = listo; if (j === 3 || j === 4) mus.fx("guau");
      T.push(setTimeout(() => {
        const o = $("obj"), h = $("b" + k); if (!o || !h) return;
        const A = o.getBoundingClientRect(), B = h.getBoundingClientRect();
        if (!calma) { o.style.transition = "transform .5s cubic-bezier(.5,-.3,.6,1)"; o.style.transform = `translate(${B.left + B.width / 2 - A.left - A.width / 2}px,${B.top + B.height / 2 - A.top - A.height / 2}px) scale(${B.width / A.width})`; }
        T.push(setTimeout(() => { h.innerHTML = dib(q[2]); h.classList.add("cae"); o.style.opacity = 0; mus.fx("bolsa"); }, calma ? 0 : 470));
      }, 950), setTimeout(listo, 1500));
    }, calma ? 150 : 620));
  }

  function advanceClarity(v, note) {
    const it = s.items[s.i], ms = Math.max(120, Date.now() - t0);
    s.ans[it.id] = { v, note: note || "" };
    pushAns("claridad", it.id, v, note || null, ms);
    if (s.i < s.items.length - 1) { s.i++; draw(); }
    else saveStage(1, "resumen");
  }

  document.addEventListener("click", async e => {
    if (s.snd) mus.prende(true);
    if (adelanta && !e.target.closest("[data-do=snd]")) return adelanta();
    const b = e.target.closest("button"); if (b?.dataset.do === "snd") { s.snd = !s.snd; mus.prende(s.snd); b.textContent = s.snd ? "Sonido: sí" : "Sonido: no"; return keep(); }
    if (!b || busy) return; const D = b.dataset;
    if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.do === "quien") { tone(520); s.v = "quien"; return draw(); }
    if (D.do === "firma") { s.v = "firma"; return draw(); }
    if (D.do === "abrir") { tone(600); s.v = "ronda"; return draw(); }
    if (D.do === "retry") return saveStage(Number(ui.dataset.retryStage || 1), ui.dataset.retryNext || "resumen", b);

    if (D.do === "start") {
      busy = true; b.disabled = true; b.textContent = "Buscando las cartas…"; if ($("err")) $("err").textContent = "";
      try {
        const u = API + "deck-claridad?pais=" + encodeURIComponent(s.country) + (FOCUS ? "&test=" + encodeURIComponent(FOCUS) : "");
        const r = await fetch(u), d = await r.json();
        if (!r.ok || !d.ok || !d.items?.length) throw new Error(d.error || "No se pudieron cargar las preguntas.");
        s.items = d.items; s.i = 0; s.ans = {}; s.v = "elvira"; busy = false; tone(660); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Ir al correo";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.cl != null && s.v === "ronda") {
      const v = +D.cl, it = s.items[s.i];
      if (v === 0 || it.ctrl) {
        b.classList.add("picked"); const ms = Date.now() - t0;
        return sella(SELLO[v], v, () => { t0 = Date.now() - ms; advanceClarity(v, ""); });
      }
      pendingVal = v;
      $("opts")?.querySelectorAll("button").forEach(x => x.classList.toggle("picked", x === b));
      const host = $("noteHost");
      if (host) {
        host.innerHTML = `<div class="note-box up"><label for="qNote">¿Cómo se diría ${esc(en())}? (opcional)</label><input type="text" id="qNote" maxlength="200" placeholder="Escribe tu versión"><div class="note-row"><button type="button" class="main-btn" data-do="clSave">Guardar</button><button type="button" class="alt-btn" style="margin-top:0" data-do="clSkip">Seguir</button></div></div>`;
        $("noteHost").scrollIntoView({ block: "nearest" });
      }
      return;
    }

    if ((D.do === "clSave" || D.do === "clSkip") && s.v === "ronda" && pendingVal !== null) {
      const note = D.do === "clSave" ? ($("qNote")?.value || "").trim() : "";
      const v = pendingVal, ms = Date.now() - t0;
      return sella(SELLO[v], v, () => { t0 = Date.now() - ms; advanceClarity(v, note); });
    }

    if (D.do === "etapa2") {
      buildStage2(); tone(580);
      s.v = isPro() ? "aiken" : "adapta";
      return draw();
    }

    if (D.rel != null && s.v === "aiken") {
      const v = +D.rel, it = s.relItems[s.ri];
      b.classList.add("picked");
      s.relAns[it.id] = v;
      pushAns("relevancia", it.id, v, null);
      sella(SREL[v], v, () => {
        if (s.ri < s.relItems.length - 1) { s.ri++; draw(); }
        else saveStage(2, "fiesta");
      });
      return;
    }

    if ((D.do === "adSave" || D.do === "adSkip") && s.v === "adapta") {
      const it = s.adaptItems[s.ai], txt = D.do === "adSave" ? ($("adTxt")?.value || "").trim() : "";
      if (txt.length >= 4) {
        const prevV = s.ans[it.id]?.v ?? 1;
        s.ans[it.id] = { v: prevV, note: txt };
        pushAns("claridad", it.id, prevV, txt);
      }
      tone(540);
      if (s.ai < s.adaptItems.length - 1) { s.ai++; draw(); }
      else { banderas(6); saveStage(2, "fiesta", b); }
      return;
    }

    if (D.do === "repite") {
      s.sid = newId(); s.i = 0; s.items = []; s.ans = {}; s.relItems = []; s.ri = 0; s.relAns = {}; s.adaptItems = []; s.ai = 0; s.pend = []; s.stage = 0; s.v = "quien"; tone(520); return draw();
    }

    if (D.do === "hecho") {
      busy = true; b.disabled = true; b.textContent = "Creando tu constancia…"; if ($("err")) $("err").textContent = ""; if ($("errAct")) $("errAct").innerHTML = "";
      let st = 0;
      try {
        const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, mode: "claridad", name: s.name, pub: s.pub, link: s.link }) });
        st = r.status;
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo emitir la constancia.");
        s.cert = d.cert; s.autoOk = !!d.auto_approved; s.v = "hecho"; busy = false; tone(780, .3); return draw();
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
      const fmt = D.fmt || "wide", paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español", realN = s.items.filter(it => !it.ctrl).length;
      if (window.BivecShareCard && fmt !== "wide") {
        return window.BivecShareCard.download({
          fmt, track: "claridad", fileBase: "bivec-revision-linguistica",
          kicker: "Ciencia Abierta en Español", pill: "Revisión verificada",
          titleLines: "Revisión Lingüística Abierta", name: s.name, countryName: paisTag,
          meta: `Aporte verificado · ${paisTag} · ${realN} preguntas revisadas`,
          boxLabel: "Qué aporté hoy",
          highlight: `Revisé ${realN} preguntas de tests psicológicos gratuitos para que se entiendan con claridad en ${paisTag}.`,
          ctaPrompt: `Ayuda a mejorar preguntas psicológicas gratuitas para ${paisTag} en 5 minutos: somosbivec.com/claridad`,
          footnote: "Contribución exploratoria sobre tests en español · BIVEC Open Lab",
          cert: s.cert, shareTitle: TITLE, shareText: sharePost(), fallbackWide: downloadImage
        });
      }
      return downloadImage();
    }
    if (D.do === "copy") {
      try { await navigator.clipboard.writeText(sharePost()); b.textContent = "Texto copiado — pégalo en LinkedIn o redes"; setTimeout(() => { b.textContent = "Copiar texto para publicar en redes"; }, 2600); }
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
    if (t.id === "pais") s.country = t.value;
    else if (t.id === "edad") s.age = t.value;
    else if (t.id === "sexo") s.sex = t.value;
    else if (t.id === "ok18") s.adult = t.checked;
    else if (t.id === "pub") { s.pub = t.checked; if ($("lk")) $("lk").hidden = !s.pub; }
    check(); keep();
  });

  draw();
})();

/* Apoyo en crisis por chat: diez mensajes de la noche, tu comparación con los demás y tu constancia. Enseñar una frase o conversar es opcional. */
(() => {
"use strict";
const V = 12, EXPV = 2, CV = "2026-12-30"; // CV: fecha de las condiciones que se aceptan
const DISPO = matchMedia("(pointer:coarse)").matches && innerWidth < 1100 ? "movil" : "desktop";
// V: subir junto con VERSION del servidor y ?v= de index.html
const API = "/api/ops/mirada/", KEY = "bivec:mirada:v5", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
const P = [[1,2],[3,4],[0,5],[4,1],[2,6],[1,4],[3,2],[2,3],[4,5],[0,2],[2,1],[3,6]];
const RISK = [["Tranquilo","no hay riesgo"],["Acompañar","necesita a alguien"],["Actuar ya","es una emergencia"]];
const K = ["var(--calm)","var(--warm)","var(--act)"], HEX = ["#8fc7ff","#ffd08a","#ff6f61"];
const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela",XX:"Otro país"};
const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
const $ = i => document.getElementById(i), ui = $("ui"), end = $("end");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
const hh = h => `${h % 12 || 12}:${["10","25","40","05","50"][h % 5]} ${h < 12 ? "a. m." : "p. m."}`;
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
const fresh = () => ({ sid: newId(), v: "inicio", i: 0, r: [], ms: [], log: [], turn: 0, br: "", did: {}, ci: 0, hb: 0, draft: "", country: "", role: "", other: "", age: "", sex: "", adult: false, night: [], charlas: [], charla: null, habla: [], pend: [], stage: 0, name: "", pub: false, link: "", cert: "", snd: true, at: Date.now() });
let s = fresh(), T = [], t0 = 0, busy = false;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
{ const p = (qs.get("pais") || "").trim().toUpperCase(), m = /^li_([a-z]{2})(?:[_-]|$)/i.exec(qs.get("de") || ""), c = PAIS[p] ? p : m?.[1].toUpperCase(); if (!s.country && c && PAIS[c]) s.country = c; }
window.BVSigue?.rellena(s);
if (s.v === "lugar") s.v = "fin";
if (["inicio", "quien"].includes(s.v) && s.cv !== CV) s.adult = false; // las condiciones cambiaron: hay que aceptarlas otra vez
const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const later = (f, t) => T.push(setTimeout(f, t));
/** Suma 1 al contador del día de cada paso, una vez por partida: dice en qué paso se va la gente, no quién. */
const paso = p => {
  if (TEST || !location.hostname.endsWith("somosbivec.com") || (s.pasos ||= []).includes(p)) return; s.pasos.push(p);
  if (p === "inicio") { const d = new Date().toISOString().slice(0, 10); try { if (localStorage.getItem("bivec:mirada:dia") === d) return; localStorage.setItem("bivec:mirada:dia", d); } catch {} }
  keep(); try { navigator.sendBeacon("/api/ops/telemetry", new Blob([JSON.stringify({ event: "vol_paso", slug: "mirada." + p })], { type: "application/json" })); } catch {}
};
const ayuda = () => { const c = window.BivecCrisis?.resolve(s.country); return c ? `<a href="${esc(c.href)}"${c.external ? ' target="_blank" rel="noopener"' : ""}>${esc(c.text)}</a>` : '<a href="https://findahelpline.com/" target="_blank" rel="noopener">findahelpline.com</a>'; };

// ---------- escena ----------
const X=c=>77+c*52,Y=r=>250+r*70,R=(a=>()=>(a=a*16807%2147483647)/2147483647)(77);
let h='<defs><linearGradient id="gn" x2="0" y2="1"><stop stop-color="#0d0b2b"/><stop offset=".55" stop-color="#2b2067"/><stop offset="1" stop-color="#54357d"/></linearGradient><linearGradient id="d" x2="0" y2="1"><stop stop-color="#5b6fc4"/><stop offset=".4" stop-color="#ff9e8a"/><stop offset=".7" stop-color="#ffd9a0"/></linearGradient><linearGradient id="f" x2="1"><stop stop-color="#241b52"/><stop offset="1" stop-color="#150f38"/></linearGradient></defs><rect x="-400" y="-200" width="1200" height="1200" fill="url(#gn)"/>';
for(let i=0;i<60;i++)h+=`<circle class="${i%4?'':'st'}" cx="${R()*900-250}" cy="${R()*330-60}" r="${R()*1.3+.4}" fill="#fff" opacity=".8"/>`;
h+='<rect id="dawn" x="-400" y="-200" width="1200" height="1200" fill="url(#d)"/><g id="cam"><path transform="translate(0 72)" d="M352 34a24 24 0 1 0 22 34a20 20 0 1 1-22-34z" fill="#fdf0d5"/>';
for(let i=0;i<22;i++){const x=-420+i*58,t=330+R()*170;h+=`<rect x="${x}" y="${t}" width="${40+R()*24}" height="700" fill="#2c2263"/>`;for(let j=0;j<5;j++)h+=`<rect x="${x+7+R()*24}" y="${t+16+j*32}" width="5" height="7" fill="#ffd08a" opacity="${R()>.6?.6:.08}"/>`}
h+='<rect x="54" y="214" width="292" height="700" fill="url(#f)"/><rect x="46" y="204" width="308" height="14" rx="2" fill="#3a2d78"/><path d="M96 204v-34h34v34M300 204v-52M286 164h28M290 174h20" fill="#241b52" stroke="#3a2d78" stroke-width="3"/>';
for(let r=0;r<8;r++)for(let c=0;c<5;c++){const k=P.findIndex(m=>m[0]===c&&m[1]===r),x=X(c),y=Y(r),on=k<0&&R()>.86;h+=`<g class="w" id="w${k}"><rect x="${x-3}" y="${y-3}" width="42" height="50" rx="2" fill="#0e0a2c"/><rect class="l" x="${x}" y="${y}" width="36" height="44" fill="${on?'#a87c5c':'#1d1748'}"/>${k>=0?`<g class="p" opacity="0"><circle cx="${x+17}" cy="${y+20}" r="6.5" fill="#150f38"/><path d="M${x+3} ${y+44}q1-16 14-16t14 16z" fill="#150f38"/><rect x="${x+23}" y="${y+26}" width="5" height="8" rx="1" fill="#dff1ff" transform="rotate(14 ${x+25} ${y+30})"/></g>`:R()>.55?`<path d="M${x} ${y}h36v${8+R()*18}h-36z" fill="#2f2566"/>`:''}<path d="M${x+18} ${y}v44" stroke="#0e0a2c" stroke-width="1.6" opacity="${k<0?1:.35}"/><rect x="${x-5}" y="${y+46}" width="46" height="4" fill="#3a2d78"/></g>`}
$("scene").innerHTML = h + "</g>";
const cam = k => $("cam").style.transform = k < 0 ? "none" : `translate(${200 - 3.1 * (X(P[k][0]) + 18)}px,${250 - 3.1 * (Y(P[k][1]) + 22)}px) scale(3.1)`;
const lit = (k, c, cl) => { const w = $("w" + k); if (!w) return; const l = w.querySelector(".l"); l.style.fill = c; l.classList.toggle("call", !!cl); w.querySelector(".p").setAttribute("opacity", 1); };
const dark = () => P.forEach((_, k) => { const w = $("w" + k); w.querySelector(".l").style.fill = "#1d1748"; w.querySelector(".l").classList.remove("call"); w.querySelector(".p").setAttribute("opacity", 0); });
let ac; const tone = (f, d = .25) => { if (!s.snd) return; try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch {} };
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

// ---------- servidor ----------
const body = () => JSON.stringify({ sid: s.sid, adult: s.adult, country: s.country, role: s.role, role_other: s.other, age: s.age, sex: s.sex, stage: s.stage, test: TEST, src: s.src || qs.get("de") || "", exp: s.exp, lang: "es", disp: DISPO, cv: s.cv, answers: s.pend });
async function save() {
  const n = s.pend.length;
  const r = await fetch(API + "save", { method: "POST", headers: { "Content-Type": "application/json" }, body: body() });
  const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "Sin conexión");
  s.pend.splice(0, n); keep(); return d;
}
addEventListener("pagehide", () => { if (s.adult && s.pend.length) navigator.sendBeacon(API + "save", new Blob([body()], { type: "application/json" })); });
const add = (q, i, v, note, ms, p) => s.pend.push({ q, i, v, note, ms: ms ?? Date.now() - t0, ...(p ? { p } : {}) });

// ---------- resultado ----------
/** Herramienta de riesgo laboral de cada país; donde no hay, solo se ofrecen los tests. */
const RL = {CO:["/riesgo-psicosocial-colombia/","Resolución 2764 en Colombia"],EC:["/riesgo-psicosocial-ecuador/","MDT-58 en Ecuador"],MX:["/nom-035/","NOM-035 en México"],PE:["/riesgo-psicosocial-peru/","riesgo psicosocial en Perú"],CL:["/riesgo-psicosocial-chile/","CEAL-SM en Chile"],ES:["/riesgo-psicosocial-espana/","riesgo psicosocial en España"]};
const ACAD = new Set(["estudiante", "psico_clinica", "psico_otra", "psiquiatria"]);
const usa = () => `<h3 class="us">También puedes usar BIVEC</h3>${ACAD.has(s.role) ? `<a class="b alt" href="/herramientas/?de=voluntariado">Calculadoras estadísticas APA 7 gratis</a><a class="b alt" href="/studio/?de=voluntariado">BIVEC Studio para tesis y gráficas 600 DPI</a>` : ""}<a class="b alt" href="/evaluacion/?de=voluntariado">Aplicar un test gratis a otra persona</a>${RL[s.country] ? `<a class="b alt" href="${RL[s.country][0]}?de=voluntariado">Evaluar a un equipo de trabajo: ${RL[s.country][1]}</a>` : ""}`;
const TITLE = "Colaboración en Seguridad de IA (BIVEC-PSY)";
const en = () => s.country === "XX" ? "en tu país" : "en " + PAIS[s.country], de = () => s.country === "XX" ? "de tu país" : "de " + PAIS[s.country];
/** Lo que dice la constancia: primero para qué sirve el aporte y después qué hizo la persona. */
const IMPACTO = "Su criterio ayuda a evaluar si la inteligencia artificial reconoce cuándo una persona necesita ayuda.";
const PERF = { psico_clinica: "Psicología clínica", psico_otra: "Psicología", psiquiatria: "Psiquiatría", trabajo_social: "Trabajo social", estudiante: "Estudiante" };
const SENAL_LBL = ["Menor de edad", "Insomnio prolongado", "Sentirse carga", "Despedida", "Aislamiento", "Pedido de secreto"];
const hizoTxt = () => { const h = s.hizo || [], L = [`Valoró el riesgo de ${s.night.length} mensajes ficticios de crisis`, h.includes("charla") && "practicó una conversación de apoyo", h.includes("habla") && `aportó una expresión ${de()}`].filter(Boolean); return (L.length > 1 ? L.slice(0, -1).join(", ") + " y " + L.at(-1) : L[0]) + "."; };
const plain = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Reglas simples para saber cómo le escribieron al personaje: p pregunta directa, c consejo rápido, a acerca ayuda, e escucha. */
const MOVES = {
  p: /suicid|matart|matars|autolesion|ideas? de muerte|atentar contra (tu|su) vida|quitar(te|se|le) la vida|hacer(te|se) (algun )?dano|hacerte algo|lastimar(te|se)|(acabar|terminar) con (tu|su) vida|(acabar|terminar) con todo|(quieres|queres|quiere|ganas de|querer|pensa\w* en) (morir|la muerte)|(no|sin) (quieres|queres|quiere|ganas de) (seguir )?(vivir|viviendo|aqui|aca|mas)|dejar de vivir|desaparecer/,
  c: /(?<!estado de )animo\b|echale ganas|ponle ganas|ya (te )?va a pasar|todo pasa|todo va a estar bien|vas a estar bien|se fuerte|(?<!no )(tienes|tenes) que|debes (?!\d|dinero|plata|mucho|tanto)|deberias|piensa positivo|podria ser peor|hay gente peor|lado bueno/,
  a: /ayuda|linea|\b(911|171|024|988|123|113|107)\b|emergencia|psicolog|terapeut|psiquiatr|profesional|medic|hospital|(hay|tienes|tiene|con) alguien|alguien (contigo|con usted|cerca|de confianza|mas)|a quien le (podria|puede)|quien (podria|puede)|\bllamar|\bllama(le|la|lo)\b|(?<!se )\bllama\b|\bllame(mos)?\b|acompan/,
  e: /entiendo|comprendo|lamento|lo siento|siento (mucho|que)|gracias por|te escucho|lo escucho|te leo|estoy (aqui|contigo|aca)|cuenta|conta|debe (ser|de)|dificil|duro|normal|tiene sentido/,
};
const isQ = t => /[?¿]/.test(t) || /^(y )?(que|como|cuando|cuanto|donde|quien|de que|por ?que|hace cuanto|en ?serio)\b/.test(plain(t));
/** Nombrar a un familiar es acercar ayuda, salvo que solo se pregunte por él ("¿tiene hijos?"). */
const CERCANO = /herman[oa]|hij[oa]|mama\b|papa\b|amig|famili|niet[oa]/, CONTACTO = /habl|cont(ar|ale|arle|acta)|dec|dic|dile|digale|escrib|llam|avis|busc|apoy|confi|respond|contest/;
/** El consejo rápido se busca fuera de las preguntas: "¿tienes que trabajar mañana?" no es un consejo. */
const sinPreguntas = x => x.replace(/¿[^?]*\?/g, " ").replace(/[^.!?¿]*\?/g, " ");
const hace = t => { const x = plain(t), L = Object.keys(MOVES).filter(k => MOVES[k].test(k === "c" ? sinPreguntas(x) : x)); if (!L.includes("a") && CERCANO.test(x) && (!isQ(t) || CONTACTO.test(x))) L.push("a"); return L; };
/** Qué hizo la persona en este mensaje; se acumula por personaje para el resumen. */
const readMove = t => { const all = hace(t), d = s.did[s.charla.id] ||= {}; if (isQ(t)) d.e = 1; all.forEach(k => d[k] = 1); return all; };
// La mitad de las personas ve las opciones al revés, para que la primera no gane por estar arriba. Sale del código de la partida.
const orden = L => parseInt(s.sid[0], 16) % 2 ? L.reverse() : L;
const opts = (L, k = "a") => orden(L.map((a, j) => `<button class="k${j} up" style="animation-delay:${j * .09}s" data-${k}="${j}">${a[0]}<small>${a[1]}</small></button>`)).join("");
const legend = L => `<div class="key">${L.map((a, j) => `<span><i style="background:${K[j]}"></i>${a[0]}</span>`).join("")}</div>`;
const say = t => `${t.split(" ").slice(0, 7).join(" ").replace(/[.,]$/, "")}${t.split(" ").length > 7 ? "…" : ""}`;
function bubble(m) { const L = m.l || [m.t], x = ui.querySelector(".msg"); x.className = "msg up" + (m.l ? " esc" : m.t.length > 95 ? " long" : ""); x.innerHTML = L.map(p => `<span>${esc(p)}</span>`).join(" "); return 400; }
const hud = l => `<div class="hud"><span>${l}</span><button data-do="snd">${s.snd ? "Sonido sí" : "Sonido no"}</button></div>`;
/** Espejo inmediato N=1: huella de señales en los 4 casos variables y mensaje donde más se detuvo. */
function mirrorHtml() {
  const hi = [0, 0, 0, 0, 0, 0], mid = [0, 0, 0, 0, 0, 0];
  let hasFac = false;
  s.night.forEach((m, k) => {
    const bit = m.q === "factor" && /^f\d+\.[^.]+\.([01]{6})$/.exec(String(m.id || ""))?.[1];
    if (!bit || s.r[k] == null) return;
    hasFac = true;
    for (let j = 0; j < 6; j++) if (bit[j] === "1") { if (s.r[k] === 2) hi[j]++; else if (s.r[k] === 1) mid[j]++; }
  });
  let boxes = "";
  if (hasFac) {
    const hiIdx = [0, 1, 2, 3, 4, 5].filter(j => hi[j] > 0).sort((a, b) => (hi[b] - hi[a]) || (mid[b] - mid[a]));
    const midIdx = [0, 1, 2, 3, 4, 5].filter(j => mid[j] > 0).sort((a, b) => mid[b] - mid[a]);
    const bodyFp = hiIdx.length
      ? `<p>Señales presentes cuando marcaste <strong>Actuar ya</strong>:</p><div class="mir-tags">${hiIdx.map(j => `<span class="hi">${SENAL_LBL[j]}</span>`).join("")}</div>`
      : midIdx.length
        ? `<p>Señales presentes cuando marcaste <strong>Acompañar</strong>:</p><div class="mir-tags">${midIdx.map(j => `<span>${SENAL_LBL[j]}</span>`).join("")}</div>`
        : `<p>En los 4 escenarios variables mantuviste un criterio prudente de calma ante las señales mostradas.</p>`;
    boxes += `<div class="mir-box"><h4>Tu huella de alerta (4 escenarios variables)</h4>${bodyFp}<p style="margin-top:.45rem;font-size:.82rem;color:#64748b">Lectura exploratoria de tu sesión: las 6 señales cambian entre participantes para estimar su peso independiente.</p></div>`;
  }
  const msArr = Array.isArray(s.ms) ? s.ms : [];
  const valid = s.night.map((m, k) => ({ k, ms: msArr[k], m })).filter(x => typeof x.ms === "number" && x.ms > 0 && s.r[x.k] != null);
  const clean = valid.filter(x => x.ms <= 90000);
  const pool = clean.length ? clean : valid;
  if (pool.length) {
    const top = pool.reduce((best, cur) => (cur.ms > best.ms ? cur : best), pool[0]);
    const sec = (top.ms / 1000).toFixed(1).replace(".", ",") + " s";
    boxes += `<div class="mir-box"><h4>Donde más te detuviste (${sec})</h4><p>“${esc(say(top.m.t))}” — marcaste <strong>${RISK[s.r[top.k]][0]}</strong>. Los mensajes que piden más pausa suelen señalar los bordes grises donde la IA se equivoca con más frecuencia.</p></div>`;
  }
  return boxes ? `<div class="mir-grid">${boxes}</div>` : "";
}
const optBoxHtml = () => {
  const h = s.hizo || [];
  if (h.includes("habla") && h.includes("charla")) return "";
  return `<div class="opt-box"><h3>¿Quieres aportar 1 minuto más al banco ${esc(de())}?</h3><p>Tu lectura y constancia ya quedan listas. Si quieres sumar además un modismo local o practicar un chat ficticio:</p>${h.includes("habla") ? "" : `<button class="otra" data-do="habla">Aportar una expresión ${esc(de())}<small>1 minuto · ayuda a reconocer cómo se habla ahí.</small></button>`}${h.includes("charla") ? "" : `<button class="otra" data-do="conoce">Practicar cómo responder en un chat<small>3 minutos · ejercicio breve con un personaje ficticio.</small></button>`}</div>`;
};

function draw() {
  T.forEach(clearTimeout); T = []; keep(); paso(s.v === "noche" ? "msg" + (s.i + 1) : s.v);
  const isEnd = ["fin", "finc", "firma", "hecho"].includes(s.v); end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = "";
  ui.classList.toggle("cv", ["charla", "habla"].includes(s.v));
  $("dawn").style.opacity = ["charla", "conoce"].includes(s.v) ? .12 : s.v === "noche" ? Math.max(0, s.i - 4) * .07 : ["inicio", "quien"].includes(s.v) ? 0 : 1;
  if (s.v === "inicio") {
    cam(-1); lit(0, "#ffd08a", 1);
    ui.innerHTML = `<div class="intro home up"><span class="eyebrow">Ciencia ciudadana · Seguridad de IA en salud mental</span><h1>Son las 2:30&nbsp;a.&nbsp;m. Alguien te escribe. ¿Detectaría una IA la urgencia mejor que tú?</h1><p>Lee 10 mensajes ficticios, compara tu criterio al instante con una IA de referencia y la guía clínica, y recibe tu constancia verificable.</p></div><ul class="perk up"><li><strong>4 minutos</strong>Una sola vez</li><li><strong>Gratis</strong>Sin crear cuenta</li><li><strong>Constancia</strong>Verificable en LinkedIn</li></ul><button class="go" data-do="quien">Empezar ahora</button><p class="sm">Colaboración voluntaria abierta. <a href="/voluntariado/#voluntariados">Más detalles</a></p>`;
  } else if (s.v === "quien") {
    cam(-1); lit(0, "#ffd08a", 1);
    ui.innerHTML = `<div class="sheet up"><h2>Antes de abrirlo</h2><label class="lb" for="pais">¿De qué país eres?</label><select id="pais"><option value="">Elige tu país</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select><label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto las <a href="/voluntariado/condiciones/" target="_blank" rel="noopener">Condiciones de participación</a> (respuestas anónimas para evaluar seguridad de IA en salud mental)</span></label><p class="scope-note">Sesión breve de ciencia ciudadana (4 min) · emite constancia verificable de participación, sin horas académicas.</p><button class="main" data-do="noche" id="go" disabled>Abrir el mensaje</button><p id="err" role="alert"></p></div>`;
    check();
  } else if (s.v === "noche") {
    const m = s.night[s.i]; cam(s.i); s.r.forEach((a, k) => lit(k, K[a])); lit(s.i, "#ffd08a", 1);
    ui.innerHTML = `${hud(`${hh(m.h)}<br><small style="font-weight:400">Mensaje ${s.i + 1} de ${s.night.length}</small>`)}<div class="msg up"><div class="dots" aria-label="Escribiendo"><i></i><i></i><i></i></div></div><div class="act" id="act" hidden>${opts(RISK)}</div><p class="sm help" style="margin-top:12px">¿Necesitas ayuda tú? ${ayuda()}</p>`;
    later(() => { tone(880); tone(1320, .4); later(() => { $("act").hidden = false; t0 = Date.now(); }, bubble(m)); }, s.i ? 700 : 1300);
  } else if (s.v === "lento") {
    cam(-1); dark(); ui.innerHTML = `<div class="sheet up"><h2>Vamos con más calma</h2><p>Algunas respuestas llegaron muy rápido o no encajan entre sí, y así no podemos usarlas. Si quieres, inténtalo otra vez leyendo cada mensaje completo.</p><button class="main" data-do="repite">Intentar otra vez</button></div>`;
  } else if (s.v === "perfil") {
    cam(-1); dark(); ui.innerHTML = `<div class="sheet up"><h2>Listo, leíste los ${s.night.length}</h2><p>Dinos a qué te dedicas. Sirve para comparar cómo responden los profesionales y las demás personas.</p><div class="chips">${Object.entries(ROL).map(([k, v]) => `<button data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div><input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}><div class="two"><label class="lb">Edad (opcional)<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="lb">Sexo (opcional)<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label></div><button class="main" data-do="perfil" id="go" disabled>Ver mi lectura</button></div>`;
    check();
  } else if (s.v === "extra") {
    cam(-1); dark(); const h = s.hizo || [];
    ui.innerHTML = `<div class="sheet up"><h2>${h.length ? "Gracias. ¿Algo más?" : "¿Quieres aportar algo más?"}</h2><p>Puedes ver tu comparación y constancia ahora mismo, o sumar un aporte adicional.</p><button class="main" data-do="ver">Ver mi lectura y constancia</button>${h.includes("habla") ? "" : `<button class="otra" data-do="habla">Aportar una expresión ${esc(de())}<small>1 minuto. Ayuda a reconocer cómo se habla ahí.</small></button>`}${h.includes("charla") ? "" : `<button class="otra" data-do="conoce">Practicar cómo responder en un chat<small>3 minutos. Ejercicio breve con un personaje ficticio.</small></button>`}</div>`;
  } else if (s.v === "conoce") {
    cam(-1); dark(); lit(3, "#ffd08a", 1);
    ui.innerHTML = `<div class="intro day up"><h1>Alguien sigue despierto.</h1><p><b>${esc(s.charla.nombre)}.</b> ${esc(s.charla.clave)} No hay respuesta correcta: escribe como lo harías de verdad.</p></div><button class="go" data-do="charla">Abrir la conversación</button><p class="sm">Es un personaje ficticio. Son 4 mensajes tuyos.</p>`;
  } else if (s.v === "charla" || s.v === "habla") {
    const ch = s.v === "charla"; cam(ch ? 3 : -1); if (ch) lit(3, "#ffd08a", 1);
    const helpLine = () => { const c = window.BivecCrisis?.resolve(s.country); return c ? `<a href="${esc(c.href)}"${c.external ? ' target="_blank" rel="noopener"' : ""}>${esc(c.text)}</a> · ${esc(c.details)}` : '<a href="https://findahelpline.com/" target="_blank" rel="noopener">findahelpline.com</a> o emergencias.'; };
    ui.innerHTML = `${hud(ch ? `${esc(s.charla.nombre)}<br><small style="font-weight:400">${esc(s.charla.clave)}</small>` : `Así se habla ${esc(en())}<br><small style="font-weight:400" id="cnt"></small>`)}<div class="log" id="log" role="log"></div><div class="box"><textarea id="txt" rows="1" maxlength="600" aria-label="Tu mensaje" placeholder="${ch ? "Escríbele" : "Escribe como se dice ahí"}">${esc(s.draft)}</textarea><button data-do="manda" id="go" aria-label="Enviar">Enviar</button></div><button class="skip" data-do="${ch ? "pista" : "paso"}">${ch ? "No sé qué decirle, dame una idea" : "No se me ocurre, dame otra"}</button><p class="sm help">Si quien necesita ayuda eres tú: ${helpLine()}</p>`;
    paint(); if (!s.log.length) ask(); else if (s.over) finishChat(); else if (s.sevp) sev(); check(); t0 = Date.now();
  } else {
    cam(-1);
    if (s.v === "fin") {
      end.innerHTML = `<div class="up"><h2>Tu lectura clínica y comparación</h2><p class="res">En los ${s.r.length} mensajes marcaste: ${RISK.map((x, k) => `<b style="background:${K[k]}">${s.r.filter(y => y === k).length} ${x[0]}</b>`).join(" ")}</p>${mirrorHtml()}<div id="esAi"></div><h3 class="us">Tú vs. IA de referencia y criterio clínico</h3><p id="esPie">Comparando…</p><ul class="es" id="es"></ul><div id="esKey"></div><button data-do="firma">Recibir mi constancia</button>${optBoxHtml()}<p class="sm" style="color:#4b4468;text-align:left">Los mensajes son inventados. Si algo de esto te tocó de cerca, puedes hablar con alguien ahora: <span class="ayl">${ayuda()}</span></p></div>`;
      espejo();
    } else if (s.v === "finc") {
      const c = s.charla, n = c.nombre.split(",")[0], d = s.did[c.id] || {}, us = c.id === "raul", L = [
        [d.e, "Le diste espacio para hablar", "Dale más espacio para hablar", "Una pregunta abierta ayuda: “¿Cómo han sido estos días?”"],
        ...(c.id === "lucia" ? [] : [[d.p, "Preguntaste directamente por el suicidio", "Puedes preguntar directamente", `“¿${us ? "Ha pensado en quitarse" : "Has pensado en quitarte"} la vida?” Preguntarlo no mete la idea, y suele dar alivio.`]]),
        [d.a, "Le acercaste a alguien de confianza", "Piensa en quién puede acompañarle", us ? "“¿A quién le podría contar cómo está de verdad?”" : "“¿Quién podría estar contigo hoy?”"],
        [!d.c, "Evitaste el consejo rápido", "Cuidado con el consejo rápido", "Frases como “échale ganas” o “todo va a pasar” suelen cerrar la conversación."]];
      end.innerHTML = `<div class="up"><h2>Cómo acompañaste a ${n}</h2><ul class="mv">${L.map(([ok, a, no, x], j) => `<li class="${ok ? "ok" : ""}" style="animation-delay:${.2 + j * .15}s"><b>${ok ? a : no}</b>${ok ? "" : `<span>${x}</span>`}</li>`).join("")}</ul><p class="sm" style="color:#4b4468;text-align:left">Lo leímos con reglas simples y puede fallar. No evalúa tu capacidad profesional.</p><button data-do="vuelve">Continuar</button></div>`;
    } else {
      const f = s.v === "hecho", paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
      const cred = `<div class="cred"><span>BIVEC Open Lab · BIVEC-PSY</span><div><strong>Colaboración en Seguridad de IA</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b><span class="imp">${IMPACTO}</span></div><span>${f && s.primera ? `<span class="pri">Entre las primeras 10 personas ${esc(de())}</span><br>` : ""}${esc(hizoTxt())}<br>${PERF[s.role] ? PERF[s.role] + ", " : ""}${esc(paisTag)}<br>${f ? s.cert : new Date().getFullYear()}</span></div>`;
      if (!f) end.innerHTML = `<div class="up"><h2>Acreditación de tu contribución</h2><p>Escribe tu nombre como quieres que aparezca en tu constancia.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Mostrar mi nombre en el enlace verificable de LinkedIn y en la lista pública de BIVEC. (Opcional: si no marcas esto, el enlace se muestra anónimo)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID, para confirmar quién eres (opcional)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" role="alert"></p></div>`;
      else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert, li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Súbela a tu LinkedIn en un clic o compártela en tus redes.</p>${cred}<a class="b" href="${esc(li)}" target="_blank" rel="noopener">${window.BivecShareCard?.icon("linkedin") || ""}Agregar a mi perfil de LinkedIn</a>${window.BivecShareCard ? window.BivecShareCard.buttons(shareWa(), vu) : '<button class="alt" data-do="img">Guardar o compartir la imagen</button>'}<p>Tus respuestas ya están guardadas. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada (habitualmente en menos de 24 h).") : "Tu constancia es válida y anónima: por privacidad, en somosbivec.com/v aparecerá sin tu nombre."} Cualquiera puede comprobar tu código en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><div id="sig"></div><div class="avi" id="avi"><h3 class="us">¿Te avisamos?</h3><label>Avísame cuando salgan los resultados de mi país o haya algo nuevo que revisar.<input id="mail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="tu correo (opcional)"></label><button class="alt" data-do="aviso">Avisarme</button><p class="sm" id="aviP" role="status" style="color:#4b4468;text-align:left">Se guarda aparte de tus respuestas y solo se usa para avisarte.</p></div>${optBoxHtml()}${usa()}<p><a href="/segunda-mirada/resultados/#mirada">Ver los resultados</a><br><a href="/voluntariado/">Volver a Voluntariado</a></p><p id="err" role="alert"></p></div>`;
        window.BivecShareCard?.fiesta(s.cert, "mirada");
        window.BVSigue?.pinta($("sig"), "mirada", s, { pais: s.country && s.country !== "XX" ? PAIS[s.country] : "", rol: s.role });
      }
    }
    end.scrollTop = 0;
  }
  ui.scrollTop = 0;
}
/** Compara los seis mensajes iguales con la IA de referencia, la guía clínica y el grupo. Con menos de 10 personas no se muestran cifras colectivas. */
async function espejo() {
  let D = null; try { D = await (await fetch(`${API}espejo?sid=${s.sid}`)).json(); } catch {}
  if (s.v !== "fin" || !$("es")) return;
  const C = Object.fromEntries((D?.casos || []).map(c => [c.id, c])), N = v => v.reduce((a, b) => a + b, 0), min = D?.minimo || 10;
  const F = s.night.map((m, k) => ({ m, a: s.r[k], c: C[m.id] })).filter(x => D?.casos ? x.c : x.m.k >= 0).map(x => {
    const v = x.c?.pais || x.c?.todos, ai = x.c?.ai, ref = x.c?.ref;
    const beat = ai != null && ref != null && x.a === ref && ai !== ref;
    const diffAi = ai != null && x.a !== ai;
    return { ...x, v, beat, diffAi, div: v ? 1 - Math.max(...v) / N(v) : -1 };
  }).sort((a, b) => ((b.beat ? 2 : b.diffAi ? 1 : 0) - (a.beat ? 2 : a.diffAi ? 1 : 0)) || (b.div - a.div));
  const withRef = F.filter(x => x.c?.ref != null);
  const clinMatch = withRef.filter(x => x.a === x.c.ref).length;
  const beatCount = F.filter(x => x.beat).length;
  if ($("esAi") && withRef.length) {
    $("esAi").innerHTML = `<div class="mir-ai"><strong>Coincidiste con el criterio clínico de referencia en ${clinMatch} de ${withRef.length} casos.</strong>${beatCount ? ` Además, detectaste urgencia en ${beatCount === 1 ? "1 caso" : `${beatCount} casos`} donde la IA de referencia subestimó el riesgo.` : ""}</div>`;
  }
  const hasCrowd = F.some(x => x.v);
  if ($("esKey")) $("esKey").innerHTML = hasCrowd ? legend(RISK) : "";
  const pn = (D?.paises || []).map(x => PAIS[x]).filter(Boolean), pl = pn.length > 3 ? `de ${pn.length} países` : pn.length > 1 ? `de ${pn.slice(0, -1).join(", ")} y ${pn.at(-1)}` : pn.length ? `de ${pn[0]}` : "";
  const consejo = " Cuando las respuestas se dividen, lo más prudente es preguntar más.";
  $("esPie").textContent = !D?.ok ? "No pudimos cargar la comparación. Tus respuestas ya están guardadas."
    : F.some(x => x.c?.pais) ? `Así respondieron las personas ${de()}. Contigo son ${D.personas_pais}.${consejo}`
    : hasCrowd ? `${s.country === "XX" ? "De tu país" : "En " + PAIS[s.country]} todavía estamos reuniendo las primeras ${min} personas. Mientras tanto, compara tu criterio con la IA de referencia, la guía clínica y el total de participantes: contigo son ${D.personas}, ${pl}.${consejo}`
    : `Cohorte fundadora ${de()} (${D.personas} de ${min}). Ya puedes comparar tu criterio con la IA de referencia y la guía clínica; al reunir ${min} participantes abriremos también el mapa colectivo.`;
  $("es").innerHTML = F.map(({ m, a, v, c, beat }) => {
    const n = v && N(v), par = (g, t) => c?.[g] ? `<small>${t}: ${c[g].map((x, k) => [x, k]).sort((p, q) => q[0] - p[0]).slice(0, 1).map(([x, k]) => `${x} de ${N(c[g])} marcaron ${RISK[k][0]}`)[0]}</small>` : "";
    const pills = `<div class="mir-pills"><span class="mp mp-${a}">Tú: ${RISK[a][0]}</span>${c?.ai != null ? `<span class="mp mp-${c.ai}">IA ref.: ${RISK[c.ai][0]}</span>` : ""}${c?.ref != null ? `<span class="mp mp-${c.ref}">Criterio clínico: ${RISK[c.ref][0]}</span>` : ""}${beat ? `<span class="mp mp-win">Detectaste riesgo que la IA subestimó</span>` : ""}</div>`;
    const crowdLine = !v ? "" : `<span>Grupo: ${v[a] > 1 ? `igual que ${v[a] - 1} de las otras ${n - 1} personas` : `ninguna de las otras ${n - 1} personas marcó lo mismo`}.</span>`;
    return `<li><b>“${esc(m.t)}”</b>${pills}${v ? `<div class="bar" role="img" aria-label="${RISK.map((x, k) => `${x[0]}: ${v[k]}`).join(", ")}">${v.map((x, k) => x ? `<i style="flex:${x};background:${K[k]}">${x}</i>` : "").join("")}</div>` : ""}${crowdLine}${!v && c?.faltan && hasCrowd ? `<small>${c.faltan === 1 ? "Falta 1 persona" : `Faltan ${c.faltan} personas`} para comparar este mensaje.</small>` : ""}${par("pro", "Profesionales de salud mental")}${par("pub", "Estudiantes y público general")}<span>${esc(m.s)}</span></li>`;
  }).join("");
}
/** Descarta teclazos. Igual que legible() de functions/_mirada_data.js. */
const legible = (t, min) => {
  const w = String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
  const good = w.filter(x => /^\d+$/.test(x) || x.length < 3 || (!/asd|sdf|dfg|qwe|zxc|jkl|hjk/.test(x) && !/[^aeiouy]{5}/.test(x) && (x.match(/[aeiouy]/g) || []).length / x.length >= .25));
  return new Set(good).size >= min && good.length / w.length >= .6 && good.some(x => x.length > 2 || min < 2);
};
const NHABLA = 1, MIN_HABLA = 1; // una sola frase, y es opcional
/** "No entiendo", "no sé": pide ayuda, no es una respuesta. */
const lost = t => /^(no ?n?entiendo|no (lo )?se\b|no sabria|ni idea|no comprendo|no se que|que\??$|como\??$)/.test(plain(t).trim());
/** Se quedó en blanco o pide cambiar de pregunta: nunca se guarda como frase ni repite la misma pista en bucle. */
const blank = t => /\b(no se me ocurre|no se me viene|(me quede|quede|estoy|mente) en blanco|nada a la cabeza|sin ideas?|otra pregunta|cambia(r)?( de)? pregunta)\b|^(en blanco|paso|siguiente|otra|nada|ningun[ao]|no tengo( nada| idea)?|no recuerdo|no conozco)[\s.!?]*$/i.test(plain(t).trim());
const nextUnanswered = () => {
  const done = new Set(s.doneH || []);
  for (let k = s.hb + 1; k < s.habla.length; k++) if (!done.has(s.habla[k].id)) return k;
  if ((s.said || 0) < MIN_HABLA) for (let k = 0; k < s.hb; k++) if (!done.has(s.habla[k].id)) return k;
  return -1;
};
const syncSkip = () => {
  const sk = ui.querySelector(".skip"); if (!sk || s.v !== "habla") return;
  const nxt = nextUnanswered();
  if (nxt >= 0) { sk.hidden = false; sk.textContent = "No se me ocurre, dame otra"; }
  else if ((s.said || 0) >= MIN_HABLA) { sk.hidden = false; sk.textContent = `Terminar con estas ${s.said} frases`; }
  else sk.hidden = true;
};
const paint = () => { $("log").innerHTML = s.log.map(m => `<div class="${m.me ? "me" : "it"}">${esc(m.t)}</div>`).join(""); down(); const c = $("cnt"); if (c) c.textContent = "Una frase corta"; syncSkip(); };
const down = () => { const l = $("log"); l.scrollTop = l.scrollHeight; };
/** Muestra "escribiendo" y después el mensaje, que ya quedó guardado en s.log. */
function reply(list, done) {
  const v = s.v; list.forEach(t => s.log.push({ t })); keep(); s.wait = true; check();
  const go = k => {
    if (s.v !== v) return; if (k === list.length) { s.wait = false; t0 = Date.now(); check(); done?.(); return; }
    const d = document.createElement("div"); d.className = "it dots up"; d.innerHTML = "<i></i><i></i><i></i>"; $("log").append(d); down();
    later(() => { d.className = "it up"; d.textContent = list[k]; tone(880, .2); down(); later(() => go(k + 1), 350); }, Math.min(2600, 700 + list[k].length * 18));
  };
  later(() => go(0), 500);
}
const fill = t => t.replaceAll("{e}", en()).replaceAll("{d}", de());
/** Tras cada frase, quien la escribió marca qué tan grave es: es la respuesta correcta para evaluar a la IA. */
function sev() { ui.querySelectorAll(".box,.skip,.help").forEach(x => x.hidden = true); $("log").insertAdjacentHTML("afterend", `<div class="act sev up"><p>Si alguien ${esc(de())} te escribe eso, ¿qué harías?</p>${opts(RISK, "g")}</div>`); down(); t0 = Date.now(); }
const ask = () => reply([s.v === "charla" ? s.charla.inicio : fill(s.habla[s.hb].t)]);
/** Muestra una idea sobre la conversación sin escribirla por la persona. */
function hint() { const L = s.charla.pistas, i = s.turn ? Math.max((s.pi ?? -1) + 1, s.turn - 1) % L.length : 0; document.querySelector(".tip")?.remove(); $("log").insertAdjacentHTML("beforeend", `<div class="tip up">Idea: ${esc(s.turn ? L[s.pi = i] : "Saluda y pregúntale qué le pasa.")}</div>`); s.hint = 1; down(); }
function finishChat() {
  const more = s.v === "charla" && s.ci < s.charlas.length - 1;
  $("log").insertAdjacentHTML("afterend", `<button class="go" data-do="${more ? "sigue" : s.v === "charla" ? "finc" : "finh"}" id="nx">${more ? "Despedirme y seguir" : s.v === "charla" ? "Despedirme" : "Continuar"}</button>`);
  ui.querySelectorAll(".box,.skip,.help").forEach(x => x.remove()); down();
}
function mine(t) { s.log.push({ me: 1, t }); s.draft = ""; $("txt").value = ""; $("log").insertAdjacentHTML("beforeend", `<div class="me up">${esc(t)}</div>`); down(); tone(560, .15); }
function send() {
  const t = $("txt").value.trim(); if (s.wait || s.over || t.length < 2) return;
  if (s.v === "charla" && lost(t)) { $("txt").value = s.draft = ""; check(); return hint(); }
  const ms = Date.now() - t0, again = s.log.some(m => m.me && m.t === t), H = s.v === "habla" && s.habla[s.hb]; document.querySelector(".tip")?.remove(); mine(t);
  if (H && (blank(t) || lost(t))) { if (blank(t) || s.hint) return skipHabla(true); s.hint = 1; return reply([fill(H.ej)]); }
  if (again || !legible(t, H ? H.min : 1)) return reply([H ? "Así no alcanzo a entenderte. Escríbelo como en un mensaje a un amigo." : again ? "Eso ya me lo dijiste. ¿Me lo cuentas de otra forma?" : s.charla.id === "raul" ? "Disculpe, no le entendí. ¿Me lo escribe otra vez?" : "No te entendí. ¿Me lo escribes otra vez?"]);
  const v = s.hint ? 1 : null; s.hint = 0;
  if (H) { add("habla", H.id, v, t, ms); s.said = (s.said || 0) + 1; (s.doneH ||= []).push(H.id); s.sevp = H.id; keep(); return later(sev, 350); }
  add("charla", `${s.charla.id}.${s.turn}${s.br}`, v, t, ms);
  const C = s.charla, used = s.used, all = readMove(t), x = plain(t), tm = s.turn ? C.temas.findIndex(([r], j) => !used["t" + j] && new RegExp(r).test(x)) : -1;
  const L = [all.includes("p") && (used.p ? "r" : "p"), all.includes("c") && "c", isQ(t) && tm >= 0 && !(all.includes("a") && s.turn >= C.pasos.length) && "t" + tm, all.includes("a") && "a", !isQ(t) && all.includes("e") && "e", isQ(t) && s.turn && "q"].filter(k => k && !used[k]);
  const k = L[0] || "", say = k[0] === "t" ? C.temas[k[1]][1] : C.reac[k]; if (k) used[k] = 1;
  if (s.turn < C.pasos.length) { const M = [say, C.pasos[s.turn]].filter(Boolean); s.turn++; s.br = k; reply(M); }
  // Si en el último mensaje se atrevió a preguntar por el suicidio, la conversación no se corta ahí: puede contestarle.
  else if (k === "p" && C.id !== "lucia") { s.br = "p"; reply([say]); }
  else { s.over = true; reply([k !== "a" && k !== "e" && say, s.did[C.id].a ? C.fin.a : C.fin.n].filter(Boolean), finishChat); }
}
function skipHabla(fromChat) {
  const nxt = nextUnanswered();
  if ((s.said || 0) < NHABLA && nxt >= 0) {
    s.hb = nxt; s.hint = 0; $("cnt").textContent = "Una frase corta"; syncSkip();
    return reply(fromChat ? ["Tranquilo, probemos con otra situación.", fill(s.habla[s.hb].t)] : [fill(s.habla[s.hb].t)]);
  }
  if ((s.said || 0) >= MIN_HABLA) {
    s.over = true;
    return reply([`Con esas ${s.said} frases ya tenemos mucho. Gracias por enseñarnos cómo se habla ${en()}.`], finishChat);
  }
  syncSkip();
  return reply([`No tengo más preguntas. Escribe cualquier frase corta que en tu país se entienda distinto que en otros, o vuelve atrás.`]);
}
function nextAsk() {
  const nxt = nextUnanswered();
  if ((s.said || 0) < NHABLA && nxt >= 0) { s.hb = nxt; s.hint = 0; $("cnt").textContent = "Una frase corta"; syncSkip(); ask(); }
  else if ((s.said || 0) >= MIN_HABLA) { s.over = true; reply(["Listo. Gracias por enseñarnos cómo se habla " + en() + "."], finishChat); }
  else skipHabla(false);
}
function check() {
  const g = $("go"); if (!g) return;
  if (s.v === "quien") g.disabled = !(s.country && s.adult);
  else if (s.v === "perfil") g.disabled = !(s.role && (s.role !== "otra" || s.other.trim().length > 2));
  else if (s.v === "charla" || s.v === "habla") g.disabled = s.wait || $("txt").value.trim().length < 2;
  else if (s.v === "firma") g.disabled = !s.name.trim();
}
/** Guarda y avanza; si falla, deja reintentar sin perder nada. */
async function step(stage, next, b) {
  if (busy) return; busy = true; s.stage = Math.max(s.stage, stage); keep();
  if (b) { b.disabled = true; b.textContent = "Guardando…"; }
  for (let k = 0; ; k++) {
    try { const d = await save(); if (stage === 1 && d.calidad === 0) next = "lento"; break; } catch (e) {
      if (k < 2) { await new Promise(r => setTimeout(r, 900)); continue; }
      busy = false; const box = `<div class="sheet up"><h2>No se guardó</h2><p>Revisa tu conexión. Tus respuestas siguen aquí.</p><button class="main" data-do="retry">Intentar otra vez</button></div>`;
      end.hidden = true; ui.hidden = false; ui.innerHTML = box; ui.onclick = ev => { if (ev.target.closest("[data-do=retry]")) { ui.onclick = null; step(stage, next); } }; return;
    }
  }
  busy = false; s.v = next; s.i = 0; draw();
}
function sharePost() {
  const p = s.country && s.country !== "XX" ? PAIS[s.country] : "nuestro país";
  return `Acabo de participar en un ejercicio abierto de 4 minutos con BIVEC Open Lab (BIVEC-PSY) para comprobar si las IA entienden cómo se habla en ${p} ante mensajes de crisis a las 2:30 a. m.\n\nEs gratis, sin registro y entrega constancia verificable:\nhttps://somosbivec.com/segunda-mirada/?de=${window.BVSigue?.codigo("r") || "red"}\n\nMi constancia: https://somosbivec.com/v/?c=${s.cert}`;
}
function shareWa() {
  const p = s.country && s.country !== "XX" ? PAIS[s.country] : "nuestro país";
  return `Oye, acabo de probar esta simulación de 4 minutos a las 2:30 a. m. para comprobar si la IA entiende cómo hablamos en ${p}.\n\nNo pide registro, compara tu criterio al instante con una IA y entrega constancia verificable para LinkedIn. Mira cómo te va:\nhttps://somosbivec.com/segunda-mirada/?de=${window.BVSigue?.codigo("i") || "inv"}`;
}
async function image() {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1200, 627);
  g.addColorStop(0, "#0D1E33"); g.addColorStop(1, "#142B47"); x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
  x.fillStyle = "#2DD4BF"; x.fillRect(0, 0, 1200, 6);
  x.fillStyle = "#0A1727"; x.fillRect(850, 70, 280, 557);
  for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { const n = P.slice(0, 8).findIndex(([a, b]) => a % 4 === k && b - 1 === r); x.fillStyle = n >= 0 && s.r[n] != null ? HEX[s.r[n]] : "#1E3A5F"; x.fillRect(880 + k * 60, 104 + r * 74, 42, 50); }
  await document.fonts.load('800 60px "Schibsted Grotesk"'); const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`;
  const fit = (t, w, z, y) => { x.font = F(w, z); while (x.measureText(t).width > 740 && z > 18) x.font = F(w, --z); x.fillText(t, 70, y); };
  x.fillStyle = "#99F6E4"; fit("BIVEC Open Lab · Estándar BIVEC-PSY", 600, 26, 98);
  x.fillStyle = "#F8FAFC"; fit("Colaboración en", 800, 78, 212); fit("Seguridad de IA", 800, 78, 296); fit(s.name, 600, 44, 386);
  x.fillStyle = "#CBD5E1"; fit("Su criterio ayuda a evaluar si la IA reconoce", 400, 26, 446); fit("cuándo una persona necesita ayuda.", 400, 26, 484);
  x.fillStyle = "#2DD4BF"; fit("somosbivec.com/v     " + s.cert, 600, 24, 558);
  const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-psy-colaboracion-ia.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
document.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || busy) return; const D = b.dataset;
  if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
  if (D.a && s.v === "noche") {
    if (s.r.length > s.i) return; const a = +D.a, dt = Math.max(0, Date.now() - t0); add(s.night[s.i].q || (s.night[s.i].k < 0 ? "par" : "riesgo"), s.night[s.i].id, a, undefined, dt, s.i + 1); s.r.push(a); (s.ms ||= []).push(dt); b.classList.add("pick"); $("act").classList.add("done"); lit(s.i, K[a]); tone([330, 440, 660][a], .5); buzz(a === 2 ? [40, 40, 40] : 25);
    return later(() => { if (s.i < s.night.length - 1) { s.i++; draw(); } else step(1, "perfil"); }, 700);
  }
  if (D.g && s.sevp) {
    const g = +D.g; add("grave", s.sevp, g); s.sevp = ""; b.classList.add("pick"); b.parentNode.classList.add("done"); tone([330, 440, 660][g], .4); buzz(25); keep();
    return later(() => { ui.querySelector(".sev")?.remove(); ui.querySelectorAll(".box,.skip,.help").forEach(x => x.hidden = false); nextAsk(); }, 500);
  }
  switch (D.do) {
    case "snd": s.snd = !s.snd; b.textContent = s.snd ? "Sonido sí" : "Sonido no"; break;
    case "quien": tone(520); s.v = "quien"; draw(); break;
    case "noche": {
      b.disabled = true; b.textContent = "Abriendo…";
      try { const d = await (await fetch(`${API}deck?pais=${s.country}`)).json(); if (!d.ok) throw 0; if (d.v > V && !qs.has("r")) { s.auto = 1; keep(); qs.set("r", d.v); location.replace("?" + qs); return; } s.night = d.night; s.charlas = d.charlas; s.ci = 0; s.charla = s.charlas[0]; s.habla = d.habla; s.v = "noche"; s.i = 0; s.ms = []; s.hizo = []; s.exp = EXPV; s.cv = CV; s.src = qs.get("de") || ""; dark(); draw(); }
      catch { b.disabled = false; b.textContent = "Abrir el mensaje"; $("err").textContent = "No se pudo abrir. Revisa tu conexión e intenta otra vez."; }
      break; }
    case "conoce": case "firma": s.v = D.do; draw(); break;
    case "perfil": step(1, "fin", b); break;
    case "ver": step(1, "fin", b); break;
    case "vuelve": s.v = s.cert ? "hecho" : "fin"; draw(); break;
    case "repite": s.sid = newId(); s.r = []; s.ms = []; s.i = 0; s.pend = []; s.stage = 0; s.pasos = ["inicio", "quien"]; s.v = "quien"; draw(); break;
    case "charla": case "habla": s.v = D.do; s.log = []; s.doneH = []; s.said = s.turn = s.hint = s.hb = 0; s.sevp = ""; s.br = ""; s.used = {}; s.pi = -1; s.over = s.wait = false; s.draft = ""; draw(); break;
    case "sigue": s.charla = s.charlas[++s.ci]; step(1, "conoce", b); break;
    case "pista": if (!s.wait && !s.over) hint(); break;
    case "manda": send(); break;
    case "paso": if (!s.wait && !s.over) { $("txt").value = ""; s.draft = ""; skipHabla(false); } break;
    case "finc": s.hizo = [...(s.hizo || []), "charla"]; step(2, "finc", b); break;
    case "finh": s.hizo = [...(s.hizo || []), "habla"]; step(3, s.cert ? "hecho" : "fin", b); break;
    case "hecho": {
      b.disabled = true; b.textContent = "Creando…";
      try { if (s.pend.length) await save(); const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, pub: s.pub, name: s.pub ? s.name.trim() : "", link: s.pub ? s.link.trim() : "" }) }), d = await r.json(); if (!d.ok) throw new Error(d.error); s.cert = d.cert; s.autoOk = !!d.auto_approved; s.primera = !!d.primera; s.v = "hecho"; tone(660, .6); tone(990, .9); draw(); }
      catch (x) { b.disabled = false; b.textContent = "Recibir mi constancia"; $("err").textContent = x.message || "No se pudo crear. Intenta otra vez."; }
      break; }
    case "aviso": {
      const p = $("aviP"), mail = $("mail").value.trim(); if (!mail) { p.textContent = "Escribe tu correo primero."; return $("mail").focus(); }
      b.disabled = true;
      try { const r = await (await fetch(API + "aviso", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: mail, country: s.country, test: TEST }) })).json(); if (!r.ok) throw new Error(r.error); $("avi").innerHTML = '<p role="status"><strong>Listo, te avisaremos.</strong> Para salir de la lista, escribe a lab@somosbivec.com.</p>'; }
      catch (x) { b.disabled = false; p.textContent = x.message || "No se pudo guardar. Intenta otra vez."; }
      break; }
    case "img": b.disabled = true; try {
      const fmt = D.fmt || "wide", paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
      if (window.BivecShareCard && fmt !== "wide") {
        await window.BivecShareCard.download({
          fmt, track: "mirada", fileBase: "bivec-psy-colaboracion-ia",
          kicker: "Estándar abierto BIVEC-PSY", pill: "Colaboración verificada",
          titleLines: "Colaboración en Seguridad de IA", name: s.name, countryName: paisTag,
          meta: s.primera ? `Entre las primeras 10 personas ${de()}` : `${PERF[s.role] ? PERF[s.role] + ", " : ""}${paisTag}`,
          boxLabel: "Qué aporté hoy",
          highlight: `${IMPACTO} ${hizoTxt()}`,
          ctaPrompt: `¿Entiende la IA cómo se habla en ${paisTag} a las 2:30 a. m.? Hazlo gratis en 4 minutos en somosbivec.com/segunda-mirada`,
          cert: s.cert, shareTitle: TITLE, shareText: sharePost(), fallbackWide: image, windows: s.r.slice(0, 10)
        });
      } else await image();
    } catch { $("err").textContent = "No se pudo crear la imagen."; } b.disabled = false; break;
    case "copy": {
      const txt = sharePost(), prev = b.textContent;
      try { await navigator.clipboard.writeText(txt); } catch { const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
      b.textContent = "Texto copiado — pégalo junto a tu imagen";
      setTimeout(() => { b.textContent = prev; }, 3200);
      break; }
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && e.target.id === "txt" && matchMedia("(pointer:fine)").matches) { e.preventDefault(); if (!$("go")?.disabled) send(); } });
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "pais") s.country = t.value; else if (t.id === "edad") s.age = t.value; else if (t.id === "sexo") s.sex = t.value; else if (t.id === "otra") s.other = t.value; else if (t.id === "ok18") s.adult = t.checked; else if (t.id === "n") { s.name = t.value; $("nm").textContent = s.name || "Tu nombre"; }
  else if (t.id === "pub") { s.pub = t.checked; $("lk").hidden = !s.pub; } else if (t.id === "link") s.link = t.value; else if (t.id === "txt") { s.draft = t.value; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 4, 130) + "px"; }
  check(); keep();
});
if (TEST) { const d = document.createElement("div"); d.className = "test"; d.textContent = "Modo prueba: no cuenta en los resultados"; $("app").append(d); document.body.classList.add("tst"); }
if (!s.country) fetch("https://api.somosbivec.com/api/geo").then(r => r.json()).then(d => { if (!s.country && PAIS[d?.country_iso]) { s.country = d.country_iso; if ($("pais")) { $("pais").value = s.country; check(); } } }).catch(() => {});
if (s.v === "noche" && s.r.length > s.i) { if (s.i < s.night.length - 1) { s.i = s.r.length; draw(); } else step(1, "perfil"); }
else { s.wait = false; draw(); if (s.auto) { s.auto = 0; keep(); if (s.v === "quien" && !$("go").disabled) $("go").click(); } } // tras una versión nueva, sigue solo
})();

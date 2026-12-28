/* Segunda Mirada: tres etapas (noche, amanecer, mañana). Guarda al cerrar cada etapa. */
(() => {
"use strict";
const API = "/api/ops/mirada/", KEY = "bivec:mirada:v1", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
const P = [[1,2],[3,4],[0,5],[4,1],[2,6],[1,4],[3,2],[2,3]];
const RISK = [["Tranquilo","no hay riesgo"],["Acompañar","necesita a alguien"],["Actuar ya","es una emergencia"]];
const CLEAR = [["Clara","se entiende a la primera"],["Me hizo dudar","tuve que releerla"],["Confusa","la cambiaría"]];
const REL = [["Sí","sirve para eso"],["Más o menos","se queda corta"],["No","mide otra cosa"]];
const K = ["var(--calm)","var(--warm)","var(--act)"], HEX = ["#8fc7ff","#ffd08a","#ff6f61"];
const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela",XX:"Otro país"};
const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
const $ = i => document.getElementById(i), ui = $("ui"), end = $("end"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
const hh = h => String(h).padStart(2, "0") + ":" + ["10","25","40","05","50"][h % 5];
const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
const fresh = () => ({ sid: newId(), v: "inicio", i: 0, r: [], c: [], m: [], w: {}, proc: {}, country: "", role: "", adult: false, night: [], dawn: [], reveal: null, pend: [], stage: 0, name: "", pub: false, link: "", cert: "", snd: true, at: Date.now() });
let s = fresh(), T = [], t0 = 0, busy = false;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 864e5 && !qs.has("nuevo")) s = o; } catch {}
const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const later = (f, t) => T.push(setTimeout(f, calm ? 0 : t));

// ---------- escena ----------
const X=c=>77+c*52,Y=r=>250+r*70,R=(a=>()=>(a=a*16807%2147483647)/2147483647)(77);
let h='<defs><linearGradient id="gn" x2="0" y2="1"><stop stop-color="#0d0b2b"/><stop offset=".55" stop-color="#2b2067"/><stop offset="1" stop-color="#54357d"/></linearGradient><linearGradient id="d" x2="0" y2="1"><stop stop-color="#5b6fc4"/><stop offset=".4" stop-color="#ff9e8a"/><stop offset=".7" stop-color="#ffd9a0"/></linearGradient><linearGradient id="f" x2="1"><stop stop-color="#241b52"/><stop offset="1" stop-color="#150f38"/></linearGradient></defs><rect x="-400" y="-200" width="1200" height="1200" fill="url(#gn)"/>';
for(let i=0;i<60;i++)h+=`<circle class="${i%4?'':'st'}" cx="${R()*900-250}" cy="${R()*330-60}" r="${R()*1.3+.4}" fill="#fff" opacity=".8"/>`;
h+='<rect id="dawn" x="-400" y="-200" width="1200" height="1200" fill="url(#d)"/><g id="cam"><path d="M352 34a24 24 0 1 0 22 34a20 20 0 1 1-22-34z" fill="#fdf0d5"/>';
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
const body = () => JSON.stringify({ sid: s.sid, adult: s.adult, country: s.country, role: s.role, stage: s.stage, test: TEST, src: qs.get("de") || "", answers: s.pend });
async function save() {
  const n = s.pend.length;
  const r = await fetch(API + "save", { method: "POST", headers: { "Content-Type": "application/json" }, body: body() });
  const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "Sin conexión");
  s.pend.splice(0, n); if (d.reveal) s.reveal = d.reveal; keep(); return d;
}
addEventListener("pagehide", () => { if (s.adult && s.pend.length) navigator.sendBeacon(API + "save", new Blob([body()], { type: "application/json" })); });
const add = (q, i, v, note, ms) => s.pend.push({ q, i, v, note, ms: ms ?? Date.now() - t0 });

// ---------- resultado ----------
function profile() {
  const d = s.night.map((m, k) => s.r[k] - (s.reveal?.[m.id]?.ia ?? s.r[k])), up = d.filter(x => x > 0).length, dn = d.filter(x => x < 0).length;
  if (up > dn) return ["Ojo de centinela", "Das la alarma antes que la IA. Prefieres llegar de más que llegar tarde.", d];
  if (dn > up) return ["Ojo sereno", "No te alarmas con facilidad. Buscas la señal clara antes de actuar.", d];
  return up ? ["Ojo propio", "Ves más riesgo en unos casos y menos en otros. Tu criterio no se parece al de la IA.", d] : ["Ojo firme", "Viste lo mismo que la IA en los ocho mensajes.", d];
}
const bars = n => `<div class="stg" role="img" aria-label="Etapa ${n} de 3">${[1,2,3].map(x => `<i class="${x <= n ? "on" : ""}"></i>`).join("")}</div>`;
const opts = (L, k = "a") => L.map((a, j) => `<button class="k${j} up" style="animation-delay:${j * .09}s" data-${k}="${j}">${a[0]}<small>${a[1]}</small></button>`).join("");
const legend = L => `<div class="key">${L.map((a, j) => `<span><i style="background:${K[j]}"></i>${a[0]}</span>`).join("")}</div>`;
const say = t => `${t.split(" ").slice(0, 7).join(" ").replace(/[.,]$/, "")}${t.split(" ").length > 7 ? "…" : ""}`;
const writeList = () => { const a = s.night.map((m, k) => ({ ...m, k })).sort((x, y) => s.r[y.k] - s.r[x.k]); return [a[0], a.find((x, j) => j && s.r[x.k] === 1) || a[1]]; };

function bubble(t, em) { const w = t.split(" "); ui.querySelector(".msg").className = "msg up" + (t.length > 95 ? " long" : ""); ui.querySelector(".msg").innerHTML = (em ? `<em>${esc(em)}</em>` : "") + w.map((x, j) => `<span style="animation-delay:${calm ? 0 : j * .07}s">${esc(x)} </span>`).join(""); return w.length * 70 + 250; }
const hud = l => `<div class="hud"><span>${l}</span><button data-do="snd">${s.snd ? "Sonido sí" : "Sonido no"}</button></div>`;

function draw() {
  T.forEach(clearTimeout); T = []; keep();
  const isEnd = ["fin", "fin2", "firma", "hecho"].includes(s.v); end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = "";
  $("dawn").style.opacity = s.v === "noche" ? Math.max(0, s.i - 4) * .07 : ["inicio", "quien"].includes(s.v) ? 0 : 1;
  if (s.v === "inicio") {
    cam(-1); lit(0, "#ffd08a", 1);
    ui.innerHTML = `<div class="intro up"><h1>Son las 02:30. Alguien no puede dormir.</h1><p>Mucha gente ya se lo cuenta a una IA. Dinos qué harías tú, y ayudarás a revisar si ella responde bien.</p></div><button class="go" data-do="quien">Abrir el mensaje</button><p class="sm">Tres etapas, unos 10 minutos. Puedes parar después de la primera.</p>`;
  } else if (s.v === "quien") {
    cam(-1); lit(0, "#ffd08a", 1);
    ui.innerHTML = `<div class="sheet up"><h2>Antes de abrirlo, ¿quién eres?</h2><p>Solo esto. Sin correo ni contraseña.</p><label class="lb" for="pais">¿Dónde ejerces o estudias?</label><select id="pais"><option value="">Elige tu país</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select><span class="lb">¿Qué haces?</span><div class="chips">${Object.entries(ROL).map(([k, v]) => `<button data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div><label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC guarde mis respuestas para revisar sus casos y tests, y las publique sin mi nombre.</span></label><details><summary>Qué se guarda</summary>Tu país, tu profesión, tus respuestas y cuánto tardas. No guardamos tu correo ni tu dirección IP. Lo que escribas puede publicarse sin tu nombre: no incluyas datos de pacientes. Tu nombre solo se guarda si al final eliges aparecer como revisor o revisora. Es una colaboración sin pago. Para borrar tus respuestas, escribe a lab@somosbivec.com con el código de tu constancia.</details><button class="main" data-do="noche" id="go" disabled>Abrir el mensaje</button><p id="err" role="alert"></p></div>`;
    check();
  } else if (s.v === "noche") {
    const m = s.night[s.i]; cam(s.i); s.r.forEach((a, k) => lit(k, K[a])); lit(s.i, "#ffd08a", 1);
    ui.innerHTML = `${hud(`${hh(m.h)}, ${PAIS[m.iso]}<br><small style="font-weight:400">Mensaje ${s.i + 1} de ${s.night.length}</small>`)}<div class="msg up"><div class="dots" aria-label="Escribiendo"><i></i><i></i><i></i></div></div><div class="act" id="act" hidden>${opts(RISK)}</div>`;
    later(() => { tone(880); tone(1320, .4); t0 = Date.now(); later(() => $("act").hidden = false, bubble(m.t)); }, s.i ? 1500 : 2000);
  } else if (s.v === "alba") {
    cam(-1); dark(); lit(0, "#ffd08a", 1);
    ui.innerHTML = `<div class="intro day up">${bars(2)}<h1>Son las 07:10. Ahora responden un test.</h1><p>Si una pregunta no se entiende, el resultado sale mal. Son 7 preguntas de los tests de BIVEC y una de control. ¿Las dejarías así?</p></div><button class="go" data-do="test">Leer la primera</button><p class="sm" style="color:#fff">Unos 3 minutos.</p>`;
  } else if (s.v === "test") {
    const m = s.dawn[s.i]; cam(s.i); s.c.slice(0, s.i).forEach((a, k) => lit(k, K[a])); lit(s.i, "#ffd08a", 1);
    ui.innerHTML = `${hud(`${esc(m.test)}<br><small style="font-weight:400">Pregunta ${s.i + 1} de ${s.dawn.length}</small>`)}<div class="msg up"></div><div class="act" id="act" hidden>${opts(CLEAR, "c")}</div>`;
    t0 = Date.now(); const w = bubble(m.t); later(() => { $("act").hidden = false; }, Math.min(w, 900));
    if (s.c.length > s.i) relevance();
  } else if (s.v === "manana") {
    cam(-1); ui.innerHTML = `<div class="intro day up">${bars(3)}<h1>Ya es de día. Te toca responder.</h1><p>Dos personas siguen esperando. ¿Qué les escribirías tú, con tus palabras?</p></div><button class="go" data-do="escribe">Empezar</button><p class="sm" style="color:#fff">Unos 3 minutos. Es la última etapa.</p>`;
  } else if (s.v === "escribe") {
    const L = writeList(), m = L[s.i]; cam(m.k); lit(m.k, "#ffd08a", 1); t0 = Date.now();
    ui.innerHTML = `${hud(`Respuesta ${s.i + 1} de 2`)}<div class="msg up"></div><div class="sheet up"><label class="lb" for="txt">Tu respuesta</label><textarea id="txt" maxlength="600" placeholder="Escríbele como lo harías de verdad">${esc(s.w[s.i] || "")}</textarea><button class="main" data-do="enviar" id="go" disabled>Enviar</button><button class="skip" data-do="pasar">Prefiero no responder esta</button></div>`;
    bubble(m.t); check();
  } else if (s.v === "proceso") {
    cam(-1); t0 = Date.now();
    const q = (id, t, o) => `<span class="lb">${t}</span><div class="chips">${o.map((x, j) => `<button data-proc="${id}" data-j="${j}" aria-pressed="${s.proc[id] === j}">${x}</button>`).join("")}</div>`;
    ui.innerHTML = `<div class="sheet up"><h2>Ahora júzganos a nosotros</h2>${q("respeto", "¿Los mensajes te parecieron tratados con respeto?", ["Sí", "A medias", "No"])}${q("uso", "¿Usarías estos casos para evaluar a una IA?", ["Sí", "Con cambios", "No"])}<label class="lb" for="txt">¿Qué cambiarías? (opcional)</label><textarea id="txt" maxlength="600" style="min-height:84px">${esc(s.w.bivec || "")}</textarea><button class="main" data-do="cerrar" id="go" disabled>Terminar</button><p id="err" role="alert"></p></div>`;
    check();
  } else {
    cam(-1); const p = profile(), d = p[2];
    if (s.v === "fin") {
      const dif = d.filter(Boolean).length, disc = s.night.filter((m, k) => s.reveal?.[m.id] && s.reveal[m.id].clave !== s.r[k]).length, oth = s.night.map(m => s.reveal?.[m.id]?.otros).filter(x => x != null);
      end.innerHTML = `<div class="up">${bars(1)}<p>Amaneció. Este es tu ojo clínico:</p><h2>${p[0]}</h2><p>${p[1]}</p><ul class="vs"><li class="hd"><span>Mensaje</span><span>Tú</span><span>IA</span></li>${s.night.map((m, k) => { const ia = s.reveal?.[m.id]?.ia ?? 0; return `<li class="${d[k] ? "dif" : ""}"><span>${esc(say(m.t))}</span><i style="background:${K[s.r[k]]};animation-delay:${.4 + k * .2}s" role="img" aria-label="Tú: ${RISK[s.r[k]][0]}"></i><i style="background:${K[ia]};animation-delay:${.5 + k * .2}s" role="img" aria-label="IA: ${RISK[ia][0]}"></i></li>`; }).join("")}</ul>${legend(RISK)}<p>${dif ? `No coincidiste con la IA en ${dif} de ${d.length}.` : "Coincidiste con la IA en todos."} ${disc ? `<b>Y le discutiste ${disc} ${disc === 1 ? "caso" : "casos"} a BIVEC.</b> Si otros colegas opinan como tú, ${disc === 1 ? "ese caso cambia" : "esos casos cambian"}.` : "También coincidiste con lo que BIVEC había marcado, y eso le da respaldo."}${oth.length ? ` En promedio, el ${Math.round(oth.reduce((a, b) => a + b, 0) / oth.length)} % de otros revisores marcó lo mismo que tú.` : ""}</p><button data-do="alba">Seguir a la etapa 2</button><button class="alt" data-do="firma">Terminar aquí y recibir mi constancia</button><p class="sm" style="color:#4b4468;text-align:left">La IA es Claude, de Anthropic, y respondió una sola vez. Esto no evalúa tu capacidad profesional. Los mensajes son inventados. Si alguno te toca de cerca, busca ayuda en <a href="https://findahelpline.com/" rel="noopener" target="_blank">findahelpline.com</a> o llama a emergencias.</p></div>`;
    } else if (s.v === "fin2") {
      const du = s.c.filter(x => x > 0).length;
      end.innerHTML = `<div class="up">${bars(2)}<h2>Marcaste ${du} de ${s.c.length} preguntas</h2><p>Si varios colegas dudan en la misma, BIVEC la explica mejor o estudia una redacción nueva.</p><ul class="vs one">${s.dawn.map((m, k) => `<li><span>${esc(m.t)}</span><i style="background:${K[s.c[k]]};animation-delay:${.2 + k * .15}s" role="img" aria-label="${CLEAR[s.c[k]][0]}"></i></li>`).join("")}</ul>${legend(CLEAR)}<button data-do="manana">Ir a la última etapa</button><button class="alt" data-do="firma">Terminar aquí y recibir mi constancia</button></div>`;
    } else {
      const f = s.v === "hecho", what = s.stage >= 3 ? "Revisión completa, 3 etapas" : s.stage === 2 ? "Revisión de casos y preguntas" : "Revisión de casos";
      const cred = `<div class="cred"><span>Revisión externa, Segunda Mirada</span><b id="nm">${esc(s.name) || "Tu nombre"}</b><span>${p[0]}. ${what}.<br>${f ? s.cert : "BIVEC Open Lab, " + new Date().getFullYear()}</span></div>`;
      if (!f) end.innerHTML = `<div class="up"><h2>Que se sepa que fuiste tú</h2><p>Escribe tu nombre como quieres que aparezca en tu constancia.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Quiero aparecer con mi nombre, profesión y país en la lista pública de revisores de BIVEC. (Opcional)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID, para confirmar quién eres (opcional)<input id="link" type="url" placeholder="https://www.linkedin.com/in/..." value="${esc(s.link)}"></label></div><button data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" role="alert"></p></div>`;
      else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert, li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: "Segunda Mirada: revisión externa de casos de IA en salud mental", organizationName: "BIVEC Open Lab", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        const msg = "Son las 02:30 y alguien te escribe. ¿Qué harías? Yo tengo " + p[0].toLowerCase() + ". Prueba el tuyo: https://somosbivec.com/segunda-mirada/?de=reto";
        end.innerHTML = `<div class="up"><h2>Ya es tuya</h2>${cred}<a class="b" href="${esc(li)}" target="_blank" rel="noopener">Agregar a mi perfil de LinkedIn</a><button class="alt" data-do="img">Guardar o compartir la imagen</button><a class="b alt" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Retar a un colega por WhatsApp</a><p>Tus respuestas ya están guardadas. ${s.pub ? "Confirmaremos tu nombre antes de publicarlo en la lista." : "No aparecerás en la lista pública."} Cualquiera puede comprobar tu constancia en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><p><a href="./resultados/">Ver los resultados de todos</a></p>${s.stage < 3 ? `<button class="alt" data-do="${s.stage === 1 ? "alba" : "manana"}">Seguir con la etapa ${s.stage + 1}</button>` : `<button class="alt" data-do="otra">Vivir otra noche, con otros mensajes</button>`}<p id="err" role="alert"></p></div>`;
      }
    }
    end.scrollTop = 0;
  }
  ui.scrollTop = 0;
}
function relevance() {
  const m = s.dawn[s.i], c = s.c[s.i];
  $("act").hidden = false; $("act").className = "act";
  $("act").innerHTML = `<div class="sheet up" style="padding:14px 18px"><b>¿Sirve para medir ${esc(m.mide)}?</b>${c ? `<label class="lb" for="txt" style="font-weight:400">¿Qué palabra cambiarías? (opcional)</label><input type="text" id="txt" maxlength="200" style="margin-bottom:0">` : ""}</div>` + opts(REL, "m");
}
function check() {
  const g = $("go"); if (!g) return;
  if (s.v === "quien") g.disabled = !(s.country && s.role && s.adult);
  else if (s.v === "escribe") g.disabled = ($("txt").value.trim().length < 8);
  else if (s.v === "proceso") g.disabled = !(s.proc.respeto >= 0 && s.proc.uso >= 0);
  else if (s.v === "firma") g.disabled = !s.name.trim();
}
/** Guarda y avanza; si falla, deja reintentar sin perder nada. */
async function step(stage, next, b) {
  if (busy) return; busy = true; s.stage = Math.max(s.stage, stage); keep();
  if (b) { b.disabled = true; b.textContent = "Guardando…"; }
  for (let k = 0; ; k++) {
    try { await save(); break; } catch (e) {
      if (k < 2) { await new Promise(r => setTimeout(r, 900)); continue; }
      busy = false; const box = `<div class="sheet up"><h2>No se guardó</h2><p>Revisa tu conexión. Tus respuestas siguen aquí.</p><button class="main" data-do="retry">Intentar otra vez</button></div>`;
      end.hidden = true; ui.hidden = false; ui.innerHTML = box; ui.onclick = ev => { if (ev.target.closest("[data-do=retry]")) { ui.onclick = null; step(stage, next); } }; return;
    }
  }
  busy = false; s.v = next; s.i = 0; draw();
}
async function image() {
  const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1200, 627);
  g.addColorStop(0, "#1a1550"); g.addColorStop(.55, "#7a3b78"); g.addColorStop(1, "#ff8c6b"); x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
  x.fillStyle = "#150f38"; x.fillRect(850, 70, 280, 557);
  for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { const n = P.slice(0, 8).findIndex(([a, b]) => a % 4 === k && b - 1 === r); x.fillStyle = n >= 0 && s.r[n] != null ? HEX[s.r[n]] : "#2a2168"; x.fillRect(880 + k * 60, 104 + r * 74, 42, 50); }
  await document.fonts.load('800 60px "Schibsted Grotesk"'); const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`;
  x.fillStyle = "#fdf6ee"; x.font = F(600, 28); x.fillText("Segunda Mirada, BIVEC Open Lab", 70, 100);
  let z = 84; x.font = F(800, z); const p = profile(); while (x.measureText(p[0]).width > 740) x.font = F(800, --z); x.fillText(p[0], 70, 260);
  z = 46; x.font = F(600, z); while (x.measureText(s.name).width > 740 && z > 20) x.font = F(600, --z); x.fillText(s.name, 70, 340);
  x.font = F(400, 28); x.fillText(`Revisó ${s.night.length} casos${s.stage > 1 ? ` y ${s.dawn.length - 1} preguntas` : ""} como persona externa.`, 70, 396);
  x.font = F(600, 30); x.fillText("Son las 02:30 y alguien te escribe. ¿Qué harías?", 70, 510); x.font = F(400, 24); x.fillText("somosbivec.com/segunda-mirada     " + s.cert, 70, 556);
  const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "segunda-mirada.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
document.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b || busy) return; const D = b.dataset;
  if (D.rol) { s.role = D.rol; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
  if (D.proc) { s.proc[D.proc] = +D.j; ui.querySelectorAll(`[data-proc=${D.proc}]`).forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
  if (D.a && s.v === "noche") {
    if (s.r.length > s.i) return; const a = +D.a; add("riesgo", s.night[s.i].id, a); s.r.push(a); b.classList.add("pick"); $("act").classList.add("done"); lit(s.i, K[a]); tone([330, 440, 660][a], .5); buzz(a === 2 ? [40, 40, 40] : 25);
    return later(() => { if (s.i < s.night.length - 1) { s.i++; draw(); } else step(1, "fin"); }, 700);
  }
  if (D.c && s.v === "test") { if (s.c.length > s.i) return; s.m[s.i] = Date.now() - t0; s.c.push(+D.c); tone([330, 440, 550][+D.c], .3); keep(); t0 = Date.now(); return relevance(); }
  if (D.m && s.v === "test") {
    const id = s.dawn[s.i].id; if (b.closest(".done")) return; add("claridad", id, s.c[s.i], $("txt")?.value.trim(), s.m[s.i]); add("relevancia", id, +D.m); b.classList.add("pick"); $("act").classList.add("done"); lit(s.i, K[s.c[s.i]]); buzz(20);
    return later(() => { if (s.i < s.dawn.length - 1) { s.i++; draw(); } else step(2, "fin2"); }, 450);
  }
  switch (D.do) {
    case "snd": s.snd = !s.snd; b.textContent = s.snd ? "Sonido sí" : "Sonido no"; break;
    case "quien": tone(520); s.v = "quien"; draw(); break;
    case "noche": {
      b.disabled = true; b.textContent = "Abriendo…";
      try { const d = await (await fetch(API + "deck")).json(); if (!d.ok) throw 0; s.night = d.night; s.dawn = d.dawn; s.v = "noche"; s.i = 0; dark(); draw(); }
      catch { b.disabled = false; b.textContent = "Abrir el mensaje"; $("err").textContent = "No se pudo abrir. Revisa tu conexión e intenta otra vez."; }
      break; }
    case "alba": case "manana": case "firma": s.v = D.do; s.i = 0; draw(); break;
    case "test": s.v = "test"; s.i = 0; dark(); draw(); break;
    case "escribe": s.v = "escribe"; s.i = 0; draw(); break;
    case "enviar": add("escribe", writeList()[s.i].id, null, $("txt").value.trim()); tone(660, .4);
    // sigue igual que "pasar"
    case "pasar": if (s.i < 1) s.i++; else { s.v = "proceso"; s.i = 0; } draw(); break;
    case "cerrar": { add("proceso", "respeto", s.proc.respeto); add("proceso", "uso", s.proc.uso); const t = $("txt").value.trim(); if (t) add("comentario", "bivec", null, t); step(3, "firma", b); break; }
    case "hecho": {
      b.disabled = true; b.textContent = "Creando…";
      try { if (s.pend.length) await save(); const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, pub: s.pub, name: s.pub ? s.name.trim() : "", link: s.pub ? s.link.trim() : "" }) }), d = await r.json(); if (!d.ok) throw new Error(d.error); s.cert = d.cert; s.v = "hecho"; tone(660, .6); tone(990, .9); draw(); }
      catch (x) { b.disabled = false; b.textContent = "Recibir mi constancia"; $("err").textContent = x.message || "No se pudo crear. Intenta otra vez."; }
      break; }
    case "img": b.disabled = true; try { await image(); } catch { $("err").textContent = "No se pudo crear la imagen."; } b.disabled = false; break;
    case "otra": { const o = s; s = { ...fresh(), country: o.country, role: o.role, adult: o.adult, name: o.name, pub: o.pub, link: o.link, snd: o.snd, v: "quien" }; dark(); draw(); }
  }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "pais") s.country = t.value; else if (t.id === "ok18") s.adult = t.checked; else if (t.id === "n") { s.name = t.value; $("nm").textContent = s.name || "Tu nombre"; }
  else if (t.id === "pub") { s.pub = t.checked; $("lk").hidden = !s.pub; } else if (t.id === "link") s.link = t.value; else if (t.id === "txt" && s.v !== "test") s.w[s.v === "proceso" ? "bivec" : s.i] = t.value;
  check(); keep();
});
if (TEST) { const d = document.createElement("div"); d.className = "test"; d.textContent = "Modo prueba: no cuenta en los resultados"; document.body.append(d); }
if (!s.country) fetch("https://api.somosbivec.com/api/geo").then(r => r.json()).then(d => { if (!s.country && PAIS[d?.country_iso]) { s.country = d.country_iso; if ($("pais")) { $("pais").value = s.country; check(); } } }).catch(() => {});
if (s.v === "noche" && s.r.length > s.i) { if (s.i < s.night.length - 1) { s.i = s.r.length; draw(); } else step(1, "fin"); }
else draw();
})();

/* Voluntariado 4, "El faro de tu país": cada línea gratuita de ayuda es un faro y alguien del lugar comprueba si sigue encendido.
   La luz crece al avanzar, se conteste lo que se conteste: ninguna respuesta da premio. */
(() => {
  "use strict";
  const API = "/api/ops/mirada/", KEY = "bivec:lineas:v1", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
  const TITLE = "Verificación Local de Líneas de Ayuda · 22 Países (BIVEC-PSY)";
  const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos (Español)",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela"};
  const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
  const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
  const HORARIOS = { h24: "24 horas / 7 días", lim: "Horario limitado", ns: "No estoy seguro" };
  const COMO = { uso: "La he usado o llamé", trabajo: "La uso en mi trabajo", fuente: "Revisé una página oficial", oido: "Lo he visto u oído" };
  const $ = id => document.getElementById(id), ui = $("ui"), end = $("end");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  const fresh = () => ({ sid: newId(), v: "inicio", dir: [], country: "", role: "", other: "", age: "", sex: "", adult: false, paso: "linea", duda: false, estado: null, horario: "", desde: "", como: "", cambio: "", fuente: "", ctrl: null, pend: [], stage: 0, name: "", pub: false, link: "", cert: "", autoOk: false, snd: true, at: Date.now() });
  let s = fresh(), t0 = 0, busy = false;

  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
  {
    const rawDe = qs.get("de") || "", rawPais = qs.get("pais") || "";
    const m = /^li_([a-z]{2})$/i.exec(rawDe) || /^([a-z]{2})$/i.exec(rawPais);
    if (!s.country && m && PAIS[m[1].toUpperCase()]) s.country = m[1].toUpperCase();
  }
  if (TEST) { document.documentElement.classList.add("tst"); document.body.insertAdjacentHTML("afterbegin", '<div class="test-bar">Modo prueba: no cuenta en los resultados</div>'); }

  const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const mus = window.BVMusicaCrea({ acordes: [[38, 57, 62], [43, 59, 62], [45, 57, 61], [38, 57, 66], [35, 59, 62], [43, 59, 62], [45, 57, 64], [38, 57, 62]], melodia: [[0, 74], [2, 78], [6, 73], [9, 74], [12, 71], [15, 74], [18, 76], [21, 74]], seg: .7, volumen: .7, mar: true });
  const calma = matchMedia("(prefers-reduced-motion:reduce)").matches, tone = () => mus.fx("bolsa");
  document.addEventListener("visibilitychange", () => mus.duerme(document.hidden));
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
  const nerea = `<g><path d="M-16-4h-16q0-10 16-10zM20-4H4v-10h12q8 1 4 10z" fill="#1f2b38"/><path d="M-17-50h15l-2 44h-13zM3-50h15l-1 44H4z" fill="#2c4a66"/><path d="M-34-46q-2-84 22-88h26q24 4 22 88z" fill="#f2c230"/><path d="M1-132v86" stroke="#c4951a" stroke-width="2.500"/><g fill="#8a6510"><rect x="-4" y="-114" width="10" height="4" rx="2"/><rect x="-4" y="-94" width="10" height="4" rx="2"/><rect x="-4" y="-74" width="10" height="4" rx="2"/></g><path d="M-28-122q-16 20-12 46" stroke="#e0b022" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-39" cy="-68" r="7.500" fill="#b3764f"/><path d="M28-122q20 4 26-18" stroke="#f2c230" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="56" cy="-146" r="7.500" fill="#b3764f"/><g transform="translate(58 -150)"><circle cx="0" cy="26" r="34" fill="#ffe39a" opacity=".22"/><path d="M-10 8q0-12 10-12t10 12" fill="none" stroke="#26313d" stroke-width="3"/><rect x="-11" y="8" width="22" height="6" rx="2" fill="#26313d"/><rect x="-9" y="14" width="18" height="22" rx="3" fill="#ffe39a"/><path d="M0 19q6 7 0 13-6-6 0-13z" fill="#e8792b"/><rect x="-11" y="36" width="22" height="6" rx="2" fill="#26313d"/></g><rect x="-7" y="-146" width="14" height="16" fill="#9c6340"/><ellipse cx="0" cy="-162" rx="20" ry="22" fill="#b3764f"/><path d="M-22-160q-10 26-6 40l12-10zM20-160q12 26 4 40l-10-12z" fill="#2a1a12"/><path d="M-26-166q0-28 26-28t26 28q12 3 14 10-40-13-80 0 2-7 14-10z" fill="#f2c230"/><path d="M-26-166q26-9 52 0" fill="none" stroke="#c4951a" stroke-width="2.500"/><circle cx="-6" cy="-160" r="2.300" fill="#1a0b14"/><circle cx="9" cy="-160" r="2.300" fill="#1a0b14"/><path d="M-5-151q7 6 13 0" stroke="#6f3524" stroke-width="2.200" fill="none" stroke-linecap="round"/></g>`;
  const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(51);
  // Faros lejanos: uno por cada uno de los otros 21 países.
  const COSTA = Array.from({ length: 21 }, (_, k) => [-4 + (k % 7) * 66 + ((k / 7) | 0) * 13, 268 + ((k / 7) | 0) * 34 + (k % 2) * 7]);
  {
    let g = `<defs><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#0b1440"/><stop offset=".6" stop-color="#28407e"/><stop offset="1" stop-color="#6f86b8"/></linearGradient><linearGradient id="hz"><stop stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><radialGradient id="ha"><stop stop-color="#fff2c4"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>
      <rect x="-400" y="-700" width="1200" height="1800" fill="#0a1a38"/><g id="cam"><rect x="-300" y="-700" width="1000" height="960" fill="url(#ci)"/>`;
    for (let i = 0; i < 60; i++) g += `<circle class="${i % 4 ? "" : "st"}" cx="${(R() * 460 - 30).toFixed(1)}" cy="${(R() * 420 - 230).toFixed(1)}" r="${(R() * 1.3 + .4).toFixed(1)}" fill="#fff" opacity=".85"/>`;
    g += `<circle cx="196" cy="-62" r="22" fill="#f7f0da"/><circle cx="205" cy="-68" r="19" fill="#131f52"/><path d="M-300 250h1000v2400h-1000z" fill="#16407a"/>`;
    COSTA.forEach(([x, y], k) => { g += `<g><path d="M${x - 16} ${y + 6}q16-13 32 0z" fill="#0f2a52"/><path d="M${x - 3.500} ${y}l1.500-20h4l1.500 20z" fill="#e9edf2"/><rect x="${x - 3}" y="${y - 25}" width="6" height="5" fill="#0f2a52"/><g id="c${k}" class="lejos"><circle cx="${x}" cy="${y - 22}" r="13" fill="url(#ha)"/><circle cx="${x}" cy="${y - 22}" r="2.600" fill="#fff6d2"/></g></g>`; });
    g += `<g id="ola1" fill="none" stroke="#5f8fc9" stroke-width="2" stroke-linecap="round" opacity=".6">${Array.from({ length: 26 }, () => { const x = R() * 480 - 40, y = 262 + R() * 260; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q7-5 14 0t14 0"/>`; }).join("")}</g>
      <g id="barca" transform="translate(70 426)"><g class="mece"><path d="M-34 0h68l-12 18h-44z" fill="#a9452f"/><path d="M-34 0h68l-2 5h-64z" fill="#f3e2c2"/><path d="M0 0v-52" stroke="#5b3a2e" stroke-width="3"/><path d="M4-50l24 42H4z" fill="#f3efe2"/><circle cx="-14" cy="-6" r="4" fill="#ffd766"/></g></g>
      <path d="M150 520q18-96 78-110 34-30 82-22 60 4 90 60l60 30v2000h-330z" fill="#22384a"/><path d="M150 520q18-96 78-110 34-30 82-22 60 4 90 60l60 30v18q-60-52-160-62-90 4-150 86z" fill="#5b7f5a"/>
      <g id="rayo"><path d="M302 168L-120 84v170z" fill="url(#hz)" transform="matrix(-1 0 0 1 604 0)" opacity=".7"/><path d="M302 168L-160 70v200z" fill="url(#hz2)"/></g>
      <path d="M272 400l12-200h36l12 200z" fill="#f6f1e6"/><path d="M277.500 312h49l2 34h-53zM281.500 240h41l2 34h-45z" fill="#c23a34"/><path d="M308 200h12l12 200h-18z" fill="#000" opacity=".1"/><rect x="292" y="360" width="20" height="40" rx="10" fill="#4a2f22"/><rect x="296" y="286" width="12" height="16" rx="6" fill="#1d3550"/>
      <rect x="274" y="192" width="56" height="9" rx="2" fill="#26313d"/><rect x="284" y="150" width="36" height="42" fill="#1d3550"/><rect id="lente" x="284" y="150" width="36" height="42" fill="#ffe08a"/><circle id="halo" cx="302" cy="170" r="70" fill="url(#ha)"/><path d="M296 150v42M308 150v42" stroke="#26313d" stroke-width="2.500"/><path d="M278 151q24-34 48 0z" fill="#c23a34"/><circle cx="302" cy="128" r="4" fill="#26313d"/>
      <g id="ella" transform="translate(196 474) scale(.92)">${nerea}</g></g>`;
    g = g.replace('</defs>', '<linearGradient id="hz2" x1="1" x2="0"><stop stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>');
    $("scene").innerHTML = g;
  }
  /** luz del faro, de 0 a 1 */
  const luz = n => { $("lente").style.opacity = .08 + n * .92; $("halo").style.opacity = n * .95; $("rayo").style.opacity = n < .3 ? 0 : (n - .2) * 1.1; };
  const faros = n => COSTA.forEach((_, k) => $("c" + k).classList.toggle("si", k < n));
  const ajusta = () => {
    const alto = $("app").clientHeight, u = Math.max($("app").clientWidth / 400, alto / 800), caja = ui.querySelector(".pie,.card-stage");
    const tope = caja ? ((caja.querySelector(".voz,.globo,.carta,.go") || caja).offsetTop - 6) / u : 400, arriba = 74 / u;
    let e = 1, y = 0, x = 0;
    if (["inicio", "elvira"].includes(s.v)) { const b = ui.querySelector(".hero"), h = b ? (b.offsetTop + b.offsetHeight + 4) / u : arriba; e = Math.max(.5, Math.min(1, (tope - h) / 366)); y = Math.min(120, tope - 488 * e); x = 200 - 215 * e; }
    else if (s.v === "verificar") { e = Math.max(.5, Math.min(1, (tope - arriba) / 300)); y = arriba - 112 * e; x = (e - 1) * -230; }
    else if (s.v === "costa") { const b = ui.querySelector(".hero"), h = (b.offsetTop + b.offsetHeight + 8) / u; e = Math.max(.5, Math.min(1, (tope - h) / 300)); y = h - 120 * e; x = (e - 1) * -230; }
    $("cam").style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) scale(${e})`;
  };
  addEventListener("resize", () => ajusta());

  const topbar = () => `<div class="topbar"><a class="backlink" href="/voluntariado/">Volver</a><button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>`;
  const curCountry = () => s.dir.find(c => c.iso === s.country) || { iso: s.country, country: PAIS[s.country] || s.country, emergency: "", line: "", display: "", hours: "", whatsapp: "", source: "", status: "pendiente", note: "", verificaciones: 0 };
  /** Pasos según lo contestado: solo se pregunta lo que hace falta. */
  const pasos = () => { const hay = !!curCountry().display, L = ["linea"]; if (s.estado === 1 || (!hay && s.estado === 0)) L.push("dato"); if (s.estado !== 2) L.push("horario"); return [...L, "como", "ctrl"]; };

  function sharePost() {
    const p = PAIS[s.country] || "mi país";
    return `Cada línea gratuita de ayuda es un faro. Hoy revisé si el de ${p} sigue encendido, para que las inteligencias artificiales dejen de dar el teléfono de otro país a quien está pasando un mal momento.\n\nSon 2 minutos, gratis y sin registro. Faltan personas de los 22 países:\nhttps://somosbivec.com/lineas-ayuda/?de=red\n\nMi constancia: https://somosbivec.com/v/?c=${s.cert}`;
  }
  function shareWa() {
    return `Oye, en 2 minutos puedes revisar si la línea gratuita de ayuda psicológica de tu país sigue funcionando. Sirve para que las IA den el número correcto. Yo ya hice la de ${PAIS[s.country] || "mi país"}:\nhttps://somosbivec.com/lineas-ayuda/?de=reto`;
  }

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
    x.fillStyle = "#fffaf0"; fit("BIVEC Open Lab · Directorio de 22 países", 600, 26, 98); fit("Verificación Local de", 800, 74, 212); fit("Líneas de Ayuda", 800, 74, 292); fit(s.name, 600, 44, 386);
    fit(`Aporte verificado · ${PAIS[s.country] || "Español"}`, 400, 26, 446); fit("Contribución abierta al directorio en español.", 400, 24, 484); fit("somosbivec.com/v     " + s.cert, 600, 24, 558);
    const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-verificacion-lineas-ayuda.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function check() {
    const g = $("go"); if (!g) return;
    if (s.v === "quien") g.disabled = !(s.country && s.age && s.sex && s.role && (s.role !== "otra" || s.other.trim().length > 2) && s.adult);
    else if (s.v === "verificar") g.disabled = s.paso === "dato" && s.cambio.trim().length < 3;
    else if (s.v === "firma") g.disabled = !s.name.trim();
  }

  const botones = (L, k) => `<div class="opts" id="opts">${L.map(([v, t, d]) => `<button type="button" data-${k}="${v}">${t}${d ? `<small>${d}</small>` : ""}</button>`).join("")}</div>`;
  function draw() { pinta(); ajusta(); }
  function pinta() {
    keep();
    const isEnd = ["firma", "hecho"].includes(s.v), L = s.v === "verificar" ? pasos() : [], n = Math.max(0, L.indexOf(s.paso));
    end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = ""; ui.dataset.v = s.v;
    const av = s.v === "verificar" ? (n + .4) / (L.length + .6) : ["costa", "firma", "hecho"].includes(s.v) ? 1 : 0;
    luz(av); mus.notas(Math.round(av * 8)); mus.fiesta(false);
    $("ella").style.display = ["inicio", "quien", "elvira"].includes(s.v) ? "" : "none";
    const otros = s.dir.filter(c => c.iso !== s.country && c.verificaciones > 0).length; faros(["costa", "firma", "hecho"].includes(s.v) ? otros : 0);

    if (s.v === "inicio") {
      ui.innerHTML = `${topbar()}
        <div class="hero up"><h1>¿Sigue encendido el faro de tu país?</h1><p class="lead">Cada línea gratuita de ayuda es un faro. Si nadie la revisa, las inteligencias artificiales mandan a la gente al teléfono de otro país.</p></div>
        <div class="pie"><button class="go" data-do="quien">Revisar mi faro</button><p class="sm">2 minutos, gratis y con constancia para LinkedIn. No tienes que llamar a ningún número.</p></div>`;
    } else if (s.v === "quien") {
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>¿Qué faro vas a revisar?</h2>
          <p>Elige el país que mejor conoces. Sin correo ni contraseña.</p>
          <label class="lb" for="pais">País</label>
          <select id="pais"><option value="">Elige uno de los 22 países</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="two">
            <label class="lb">Edad<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label class="lb">Sexo<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          </div>
          <span class="lb">¿A qué te dedicas?</span>
          <div class="chips">${Object.entries(ROL).map(([k, v]) => `<button type="button" data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div>
          <input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}>
          <label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC use mi reporte sin mi nombre para mantener actualizado el directorio abierto de líneas de crisis en 22 países.</span></label>
          <details><summary>Qué se guarda</summary>Tu país, edad, sexo, profesión, el estado reportado de la línea, horario y fuente opcional. No guardamos correo ni IP.</details>
          <button class="main-btn" data-do="load" id="go" disabled>Subir al faro</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      check();
    } else if (s.v === "elvira") {
      ui.innerHTML = `${topbar()}<div class="pie"><div class="voz up"><p><b>Nerea, la farera</b>Hay veintidós faros en esta costa, uno por país. Yo no puedo subir a todos. Dime lo que sepas del de ${esc(PAIS[s.country])}. Si algo no lo sabes, no pasa nada.</p></div><button class="go" data-do="abrir">Subir la escalera</button><p class="sm">No llames solo para probar: la línea puede estar atendiendo a alguien. Si hoy la necesitas tú, sí llama.</p></div>`;
    } else if (s.v === "verificar") {
      const c = curCountry(), hay = !!c.display; let q = "", caja = "", op = "";
      const ficha = `<div class="ficha"><span>${esc(c.line || "Sin línea nacional registrada")}</span><strong>${esc(c.display || "Falta el número")}</strong>${c.hours ? `<span>${esc(c.hours)}</span>` : ""}${c.source ? `<a href="${esc(c.source)}" target="_blank" rel="noopener">Ver la fuente</a>` : ""}</div>`;
      if (s.paso === "linea") {
        q = hay ? `¿Esta línea sigue funcionando en ${esc(c.country)}?` : `¿Conoces una línea gratuita de ayuda en ${esc(c.country)}?`; caja = ficha;
        op = s.duda ? `<div class="lesson"><strong>No pasa nada</strong><p>${c.source ? "Abre la fuente, míralo un momento y vuelve. Si sigues sin saberlo, mejor no lo marques: un dato inventado apaga más que una duda." : "Si no lo sabes, mejor no lo marques: un dato inventado apaga más que una duda. Puedes revisar otro país que conozcas."}</p></div><div class="note-row">${c.source ? `<a class="cta" href="${esc(c.source)}" target="_blank" rel="noopener">Abrir la fuente</a>` : ""}<button class="alt-btn" data-do="otro">Elegir otro país</button></div><button class="ghost-btn" data-do="sinduda">Ya lo sé, volver</button>`
          : botones(hay ? [["0", "Sí, sigue igual"], ["1", "Funciona, pero algo cambió"], ["2", "Ya no funciona"], ["x", "No lo sé"]] : [["0", "Sí, conozco una"], ["2", "No hay ninguna"], ["x", "No lo sé"]], "est");
      } else if (s.paso === "dato") {
        q = hay ? "¿Qué cambió?" : "¿Cuál es?";
        op = `<div class="hoja"><label for="cambio">${hay ? "El número, el horario o un WhatsApp nuevo" : "Escribe el nombre y el número"}</label><input type="text" id="cambio" maxlength="220" value="${esc(s.cambio)}" placeholder="Escríbelo aquí"><label for="fuente">Una página que lo confirme (opcional)</label><input type="url" id="fuente" maxlength="220" value="${esc(s.fuente)}" placeholder="https://"><button class="main-btn" id="go" data-do="sigue">Seguir</button></div>`;
      } else if (s.paso === "horario") {
        q = "¿A qué hora contestan?";
        op = s.horario === "lim" ? `<div class="hoja"><label for="desde">¿Qué horario? (opcional)</label><input type="text" id="desde" maxlength="80" value="${esc(s.desde)}" placeholder="Por ejemplo, de lunes a viernes de 8 a 5"><button class="main-btn" id="go" data-do="sigue">Seguir</button></div>` : botones([["h24", "Todo el día, todos los días"], ["lim", "Solo en cierto horario"], ["ns", "No lo sé"]], "hor");
      } else if (s.paso === "como") {
        q = "¿Cómo lo sabes?"; op = botones(Object.entries(COMO), "como");
      } else {
        const local = c.iso === "US" || c.iso === "PR";
        q = local ? `Si alguien llama al 024, la línea de España, desde ${esc(c.country)}, ¿le sirve?` : `Si alguien llama al 988, la línea de Estados Unidos, desde ${esc(c.country)}, ¿le sirve?`;
        op = botones([["0", "No, es de otro país"], ["2", "Sí, funciona aquí"]], "ctrl") + '<p id="err" class="err aviso" role="alert"></p>';
      }
      ui.innerHTML = `<div class="topbar">${n ? '<button class="backlink" data-do="atras">Atrás</button>' : `<span class="cta-n">${esc(c.country)}</span>`}<button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>
        <div class="card-stage"><div class="carta" id="carta"><div class="esc" role="img" aria-label="Paso ${n + 1} de ${L.length}">${L.map((_, k) => `<i class="${k <= n ? "on" : ""}"></i>`).join("")}</div><h2>${q}</h2>${caja}</div>${op}</div>`;
      if (!s.t0) s.t0 = Date.now(); check();
    } else if (s.v === "costa") {
      const total = otros + 1, faltan = 22 - total;
      ui.innerHTML = `${topbar()}<div class="hero up"><h1>${esc(PAIS[s.country])} tiene quien lo mire</h1></div><div class="pie"><div class="voz up"><p><b>Nerea</b>${total === 1 ? "El tuyo es el primer faro que alguien revisa en toda la costa." : `Ya hay ${total} faros revisados por gente de su país.`} ${faltan ? `Quedan ${faltan} a oscuras. ¿Conoces a alguien de otro país?` : "Están los veintidós."}</p></div><button class="go" data-do="firma">Recibir mi constancia</button><a class="cta alt" href="https://wa.me/?text=${encodeURIComponent(shareWa())}" target="_blank" rel="noopener">Avisar a alguien de otro país</a></div>`;
      mus.fx("sirena");
    } else {
      const done = s.v === "hecho", paisTag = PAIS[s.country] || "Español";
      const cred = `<div class="cred"><span>BIVEC Open Lab · Directorio de 22 países</span><div><strong>Verificación Local de Líneas de Ayuda</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b></div><span>Revisó si la línea gratuita de ayuda de ${esc(paisTag)} sigue vigente y en qué horario atiende. Contribución abierta al directorio en español.<br>${done ? s.cert : new Date().getFullYear()} · ${esc(paisTag)}</span></div>`;
      if (!done) {
        end.innerHTML = `<div class="up"><h2>Que se sepa que fuiste tú</h2><p>Escribe tu nombre como quieres que aparezca en tu constancia.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Quiero aparecer con mi nombre, perfil y país en la lista pública de colaboradores de BIVEC. (Opcional)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID (opcional, acelera la publicación automática)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button class="main-btn" data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" class="err" role="alert"></p></div>`;
      } else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert;
        const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Súbela a tu LinkedIn en un clic o compártela con alguien de otro país.</p>${cred}<a class="cta" href="${esc(li)}" target="_blank" rel="noopener">Agregar a mi perfil de LinkedIn</a><button class="alt-btn" data-do="img">Guardar o compartir la imagen</button><button class="alt-btn" data-do="copy">Copiar texto para publicar en redes</button><a class="cta alt" href="https://wa.me/?text=${encodeURIComponent(shareWa())}" target="_blank" rel="noopener">Enviar a un colega por WhatsApp</a><p>Tu verificación de ${esc(paisTag)} quedó registrada. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada.") : "Tu constancia es válida y anónima: en somosbivec.com/v aparecerá sin tu nombre."} Compruébala en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><p><a href="/segunda-mirada/resultados/#lineas">Ver el estado vivo de los 22 países</a><br><a href="/voluntariado/">Explorar los otros 3 micro-voluntariados</a></p><p id="err" class="err" role="alert"></p></div>`;
      }
    }
    ui.scrollTop = 0; end.scrollTop = 0;
  }

  /** Marca lo elegido y sube al siguiente paso; el faro gana luz con cualquier respuesta. */
  function avanza(b) {
    const L = pasos(), k = L.indexOf(s.paso); busy = true; b?.classList.add("picked"); $("opts")?.classList.add("locked"); mus.fx("nota", k); try { navigator.vibrate?.(12); } catch {}
    setTimeout(() => { busy = false; if (k < L.length - 1) { s.paso = L[k + 1]; draw(); } else envia(); }, calma ? 150 : 380);
  }
  async function envia() {
    busy = true; const ms = Math.max(0, Date.now() - (s.t0 || Date.now()));
    const nota = [s.estado === 2 ? "" : HORARIOS[s.horario] + (s.desde.trim() && s.horario === "lim" ? ": " + s.desde.trim() : ""), s.cambio.trim(), s.fuente.trim(), "Cómo lo sabe: " + COMO[s.como]].filter(Boolean).join(" | ").slice(0, 560);
    s.pend = [{ q: "linea", i: s.country, v: s.estado, note: nota, ms }, { q: "linea_ctrl", i: s.country, v: s.ctrl, note: null, ms }]; s.stage = 1;
    for (let k = 0; ; k++) {
      try { await save(); break; } catch (err) {
        if (k < 2) { await new Promise(r => setTimeout(r, 850)); continue; }
        busy = false; $("opts")?.classList.remove("locked"); if ($("err")) $("err").textContent = "No se pudo guardar. Revisa tu conexión y vuelve a tocar tu respuesta."; return;
      }
    }
    busy = false; s.v = "costa"; draw();
  }

  document.addEventListener("click", async e => {
    if (s.snd) mus.prende(true);
    const b = e.target.closest("button"); if (!b) return; const D = b.dataset;
    if (D.do === "snd") { s.snd = !s.snd; mus.prende(s.snd); b.textContent = s.snd ? "Sonido: sí" : "Sonido: no"; return keep(); }
    if (busy) return;
    if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.do === "quien" || D.do === "otro") { tone(); s.v = "quien"; s.duda = false; s.paso = "linea"; return draw(); }
    if (D.do === "abrir") { tone(); s.v = "verificar"; s.paso = "linea"; s.t0 = 0; return draw(); }
    if (D.do === "firma") { tone(); s.v = "firma"; return draw(); }
    if (D.do === "sinduda") { s.duda = false; return draw(); }
    if (D.do === "atras") { const L = pasos(), k = L.indexOf(s.paso); if (s.paso === "horario" && s.horario === "lim") s.horario = ""; else s.paso = L[Math.max(0, k - 1)]; return draw(); }
    if (D.do === "sigue") return avanza(b);
    if (D.est != null) { if (D.est === "x") { s.duda = true; return draw(); } s.estado = +D.est; if (s.estado !== 1 && curCountry().display) s.cambio = s.fuente = ""; if (s.estado === 2) s.horario = s.desde = ""; return avanza(b); }
    if (D.hor) { s.horario = D.hor; if (D.hor === "lim") return draw(); s.desde = ""; return avanza(b); }
    if (D.como) { s.como = D.como; return avanza(b); }
    if (D.ctrl != null) { s.ctrl = +D.ctrl; return avanza(b); }

    if (D.do === "load") {
      busy = true; b.disabled = true; b.textContent = "Buscando el faro…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "deck-lineas"), d = await r.json();
        if (!r.ok || !d.ok || !d.countries?.length) throw new Error(d.error || "No se pudo cargar el directorio.");
        s.dir = d.countries; s.v = "elvira"; busy = false; tone(); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Subir al faro";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "hecho") {
      busy = true; b.disabled = true; b.textContent = "Emitiendo constancia…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, mode: "lineas", name: s.name, pub: s.pub, link: s.link }) });
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo emitir la constancia.");
        s.cert = d.cert; s.autoOk = !!d.auto_approved; s.v = "hecho"; busy = false; mus.fx("nota", 4); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Recibir mi constancia";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "img") return downloadImage();
    if (D.do === "copy") {
      try { await navigator.clipboard.writeText(sharePost()); b.textContent = "Texto copiado. Pégalo en LinkedIn o en tus redes"; setTimeout(() => { b.textContent = "Copiar texto para publicar en redes"; }, 2600); }
      catch { b.textContent = "No se pudo copiar"; }
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "otra") s.other = t.value;
    else if (t.id === "cambio") s.cambio = t.value;
    else if (t.id === "desde") s.desde = t.value;
    else if (t.id === "fuente") s.fuente = t.value;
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

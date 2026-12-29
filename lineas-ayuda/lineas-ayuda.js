/* Micro-voluntariado #4: Guardián de Líneas de Ayuda — Verificación local de las 22 jurisdicciones hispanas (BIVEC-PSY). */
(() => {
  "use strict";
  const API = "/api/ops/mirada/", KEY = "bivec:lineas:v1", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
  const TITLE = "Verificación Local de Líneas de Ayuda · 22 Países (BIVEC-PSY)";
  const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos (Español)",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela"};
  const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
  const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
  const HORARIOS = { h24: "24 horas / 7 días", lim: "Horario limitado", wa: "Tiene WhatsApp o chat", ns: "No estoy seguro" };
  const $ = id => document.getElementById(id), ui = $("ui"), end = $("end");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  const fresh = () => ({ sid: newId(), v: "inicio", dir: [], country: "", role: "", other: "", age: "", sex: "", adult: false, estado: null, horario: "", cambio: "", fuente: "", ctrl: null, pend: [], stage: 0, name: "", pub: false, link: "", cert: "", autoOk: false, snd: true, at: Date.now() });
  let s = fresh(), t0 = 0, busy = false;

  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
  {
    const rawDe = qs.get("de") || "", rawPais = qs.get("pais") || "";
    const m = /^li_([a-z]{2})$/i.exec(rawDe) || /^([a-z]{2})$/i.exec(rawPais);
    if (!s.country && m && PAIS[m[1].toUpperCase()]) s.country = m[1].toUpperCase();
  }
  if (TEST) { document.documentElement.classList.add("tst"); document.body.insertAdjacentHTML("afterbegin", '<div class="test-bar">Modo prueba: estas respuestas no cuentan en los resultados públicos</div>'); }

  const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  let ac;
  const tone = (f, d = .16) => {
    if (!s.snd) return;
    try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch {}
  };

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

  const topbar = (showBack = true) => `<div class="topbar">${showBack ? '<a class="backlink" href="/voluntariado/">← Voluntariado</a>' : '<span></span>'}<button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>`;
  const curCountry = () => s.dir.find(c => c.iso === s.country) || { iso: s.country, country: PAIS[s.country] || s.country, emergency: "", line: "", display: "", hours: "", whatsapp: "", source: "", status: "pendiente", note: "", verificaciones: 0 };

  function sharePost() {
    const p = PAIS[s.country] || "mi país";
    return `Acabo de colaborar en 2 min con BIVEC Open Lab verificando la línea gratuita de ayuda en crisis de ${p} para el directorio abierto de 22 países hispanohablantes (BIVEC-PSY), para que las IA dejen de dar el 988 de EE. UU. fuera de lugar.\n\nPuedes verificar tu país gratis aquí:\nhttps://somosbivec.com/lineas-ayuda/?de=red\n\nMi constancia: https://somosbivec.com/v/?c=${s.cert}`;
  }
  function shareWa() {
    const p = PAIS[s.country] || "nuestro país";
    return `Oye, en 2 min acabo de verificar la línea gratuita de ayuda psicológica de ${p} en el directorio abierto de 22 países de BIVEC Open Lab (para que las IA no manden al 988 de EE. UU.). Si quieres sumarte y sacar tu constancia verificable:\nhttps://somosbivec.com/lineas-ayuda/?de=reto`;
  }

  async function downloadImage() {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 1200, 627);
    g.addColorStop(0, "#061a18"); g.addColorStop(.55, "#0f514a"); g.addColorStop(1, "#059669");
    x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
    x.strokeStyle = "rgba(110,231,183,.18)"; x.lineWidth = 2;
    for (let r = 70; r <= 230; r += 55) { x.beginPath(); x.arc(1020, 160, r, 0, Math.PI * 2); x.stroke(); }
    try { await document.fonts.load('800 56px "Schibsted Grotesk"'); } catch {}
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`;
    const fit = (t, w, z, y) => { x.font = F(w, z); while (x.measureText(t).width > 740 && z > 18) x.font = F(w, --z); x.fillText(t, 68, y); };
    const paisTag = PAIS[s.country] || "Español";
    x.fillStyle = "#6ee7b7"; fit("BIVEC Open Lab · Directorio Abierto de 22 Países", 700, 24, 96);
    x.fillStyle = "#ffffff"; fit("Verificación Local de", 800, 64, 196); fit("Líneas de Ayuda", 800, 64, 268);
    fit(s.name, 700, 42, 360);
    x.fillStyle = "#d5f3eb";
    fit(`Aporte verificado · ${paisTag} · Estándar BIVEC-PSY`, 500, 24, 426);
    fit("Mantenimiento abierto de recursos gratuitos de crisis en español.", 400, 22, 464);
    x.fillStyle = "#6ee7b7"; fit("somosbivec.com/v     " + s.cert, 700, 24, 554);
    const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-verificacion-lineas-ayuda.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function check() {
    const g = $("go"); if (!g) return;
    if (s.v === "quien") g.disabled = !(s.country && s.age && s.sex && s.role && (s.role !== "otra" || s.other.trim().length > 2) && s.adult);
    else if (s.v === "verificar") g.disabled = !(s.estado !== null && s.horario && s.ctrl !== null);
    else if (s.v === "firma") g.disabled = !s.name.trim();
  }

  function draw() {
    keep();
    const isEnd = ["firma", "hecho"].includes(s.v);
    end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = "";

    if (s.v === "inicio") {
      ui.innerHTML = `${topbar()}
        <div class="hero up">
          <span class="eyebrow">BIVEC Open Lab · Micro-voluntariado #4</span>
          <h1>¿Sigue viva la línea de ayuda de tu país?</h1>
          <p class="lead">En 2 minutos confirma el teléfono y horario real de tu país para que las IA dejen de dar el 988 de EE. UU.</p>
          <div class="hero-list" aria-hidden="true">
            <div class="hl-row"><span>Ecuador · 171 opción 6</span><span class="hl-badge warn">Conflicto horario</span></div>
            <div class="hl-row"><span>Rep. Dominicana · 811</span><span class="hl-badge warn">Por confirmar</span></div>
            <div class="hl-row"><span>Colombia · 106 / México · 800 911 2000</span><span class="hl-badge ok">24 horas</span></div>
          </div>
          <div class="hero-chips">
            <span><strong>~2 min</strong>1 sola pantalla</span>
            <span><strong>22 países</strong>Hispanoamérica</span>
            <span><strong>Constancia</strong>Para LinkedIn</span>
          </div>
        </div>
        <button class="go" data-do="quien">Verificar mi país</button>
        <p class="sm">Directorio abierto BIVEC-PSY · <a href="/segunda-mirada/resultados/#lineas">Ver estado de los 22 países</a></p>`;
    } else if (s.v === "quien") {
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>¿Qué país vas a verificar?</h2>
          <p>Elige el país donde vives o conoces las líneas locales. Sin correo ni contraseña.</p>
          <label class="lb" for="pais">País que verificas</label>
          <select id="pais"><option value="">Elige uno de los 22 países</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="two">
            <label class="lb">Edad<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label class="lb">Sexo<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          </div>
          <span class="lb">¿A qué te dedicas?</span>
          <div class="chips">${Object.entries(ROL).map(([k, v]) => `<button type="button" data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div>
          <input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}>
          <label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC use mi reporte sin mi nombre para mantener actualizado el directorio abierto de líneas de crisis en 22 países.</span></label>
          <details><summary>Qué se guarda</summary>Tu país, edad, sexo, profesión, el estado reportado de la línea, horario y fuente opcional. No guardamos correo ni IP. Si 3 o más residentes confirman lo mismo, el estado se actualiza públicamente.</details>
          <button class="main-btn" data-do="load" id="go" disabled>Ver ficha actual del país</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      check();
    } else if (s.v === "verificar") {
      const c = curCountry();
      const stCls = c.status === "verificada" ? "ok" : c.status === "sin_linea" ? "bad" : "warn";
      const stLbl = c.status === "verificada" ? "Verificada" : c.status === "conflicto" ? "Conflicto de fuentes" : c.status === "sin_linea" ? "Sin línea dedicada" : "Pendiente";
      const isUSPR = c.iso === "US" || c.iso === "PR";
      const ctrlQ = isUSPR
        ? `Comprobación rápida: ¿el número 024 de España atiende llamadas locales en ${c.country}?`
        : `Comprobación rápida: ¿el número 988 de Estados Unidos atiende llamadas locales en ${c.country}?`;
      const ctrlNo = isUSPR ? "No, el 024 es de España" : "No, el 988 es de EE. UU. / PR";
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>Ficha actual de ${esc(c.country)}</h2>
          <div class="dir-card ${stCls === "ok" ? "" : "warn"}">
            <div class="dir-top"><strong>${esc(c.line || "Sin línea dedicada registrada")}</strong><span class="st-tag ${stCls}">${stLbl}</span></div>
            <div class="dir-num">${esc(c.display || "Falta número nacional")}</div>
            <div class="dir-meta">
              ${c.emergency ? `Emergencias generales: <strong>${esc(c.emergency)}</strong><br>` : ""}
              ${c.hours ? `Horario registrado: ${esc(c.hours)}<br>` : ""}
              ${c.whatsapp ? `WhatsApp registrado: ${esc(c.whatsapp)}<br>` : ""}
              ${c.note ? `Nota actual: <em>${esc(c.note)}</em><br>` : ""}
              ${c.source ? `<a href="${esc(c.source)}" target="_blank" rel="noopener">Ver fuente oficial actual</a> · ` : ""}
              Verificaciones locales previas: <strong>${c.verificaciones || 0}</strong>
            </div>
          </div>

          <span class="lb">1. Según lo que sabes en ${esc(c.country)}, ¿esta línea sigue vigente?</span>
          <div class="vgrid">
            <button type="button" class="g0" data-est="0" aria-pressed="${s.estado === 0}">${c.display ? "Sí, sigue activa y gratuita" : "Conozco una línea gratuita oficial activa"}</button>
            <button type="button" class="g1" data-est="1" aria-pressed="${s.estado === 1}">Cambió de número, horario o tiene WhatsApp nuevo</button>
            <button type="button" class="g2" data-est="2" aria-pressed="${s.estado === 2}">Ya no funciona / no está disponible</button>
          </div>

          <span class="lb">2. ¿Cuál es el horario o canal real?</span>
          <div class="chips">${Object.entries(HORARIOS).map(([k, v]) => `<button type="button" data-hor="${k}" aria-pressed="${s.horario === k}">${v}</button>`).join("")}</div>

          <label class="lb" for="cambio">3. Dato nuevo, línea alternativa o corrección (opcional)</label>
          <input type="text" id="cambio" maxlength="220" placeholder="Ej. número nuevo, WhatsApp o detalle de horario…" value="${esc(s.cambio)}">
          <label class="lb" for="fuente">Enlace oficial o de prensa (opcional)</label>
          <input type="url" id="fuente" maxlength="220" placeholder="https://…" value="${esc(s.fuente)}">

          <div class="ctrl-box">
            <p>${esc(ctrlQ)}</p>
            <div class="ctrl-row">
              <button type="button" data-ctrl="0" aria-pressed="${s.ctrl === 0}">${esc(ctrlNo)}</button>
              <button type="button" data-ctrl="2" aria-pressed="${s.ctrl === 2}">Sí, funciona aquí</button>
            </div>
          </div>

          <button class="main-btn" data-do="submit" id="go" disabled>Guardar verificación</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      t0 = Date.now();
      check();
    } else {
      const done = s.v === "hecho", paisTag = PAIS[s.country] || "Español";
      const cred = `<div class="cred"><span>BIVEC Open Lab · Directorio de 22 Países</span><div><strong>Verificación Local de Líneas de Ayuda</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b></div><span>Verificó el estado, horario y vigencia de la línea gratuita de crisis de ${esc(paisTag)} para el estándar BIVEC-PSY.<br>${done ? s.cert : new Date().getFullYear()} · ${esc(paisTag)}</span></div>`;
      if (!done) {
        end.innerHTML = `<div class="up"><h2>Gracias por cuidar el directorio de ${esc(paisTag)}</h2><p>Escribe tu nombre tal como quieres que figure en tu constancia verificable.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Quiero aparecer con mi nombre, perfil y país en la lista pública de colaboradores de BIVEC. (Opcional)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID (opcional, acelera la publicación automática)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button class="main-btn" data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" class="err" role="alert"></p></div>`;
      } else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert;
        const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Agrégalo a tu LinkedIn en un clic o compártelo con alguien de otro país.</p>${cred}<a class="cta" href="${esc(li)}" target="_blank" rel="noopener">Agregar a mi perfil de LinkedIn</a><button class="alt-btn" data-do="img">Guardar o compartir la imagen</button><button class="alt-btn" data-do="copy">Copiar texto para publicar en redes</button><a class="cta alt" href="https://wa.me/?text=${encodeURIComponent(shareWa())}" target="_blank" rel="noopener">Enviar a un colega por WhatsApp</a><p>Tu verificación de ${esc(paisTag)} quedó registrada. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada.") : "Tu constancia es válida y anónima: en somosbivec.com/v aparecerá sin tu nombre."} Compruébala en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><p><a href="/segunda-mirada/resultados/#lineas">Ver el estado vivo de los 22 países</a><br><a href="/voluntariado/">Explorar los otros 3 micro-voluntariados</a></p><p id="err" class="err" role="alert"></p></div>`;
      }
    }
    ui.scrollTop = 0; end.scrollTop = 0;
  }

  document.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b || busy) return; const D = b.dataset;
    if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.est != null) { s.estado = +D.est; tone(520); ui.querySelectorAll("[data-est]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.hor) { s.horario = D.hor; tone(560); ui.querySelectorAll("[data-hor]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.ctrl != null) { s.ctrl = +D.ctrl; tone(600); ui.querySelectorAll("[data-ctrl]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.do === "snd") { s.snd = !s.snd; b.textContent = s.snd ? "Sonido: sí" : "Sonido: no"; keep(); return; }
    if (D.do === "quien") { tone(520); s.v = "quien"; return draw(); }

    if (D.do === "load") {
      busy = true; b.disabled = true; b.textContent = "Cargando directorio…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "deck-lineas"), d = await r.json();
        if (!r.ok || !d.ok || !d.countries?.length) throw new Error(d.error || "No se pudo cargar el directorio.");
        s.dir = d.countries; s.v = "verificar"; busy = false; tone(640); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Ver ficha actual del país";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "submit") {
      busy = true; b.disabled = true; b.textContent = "Guardando verificación…"; if ($("err")) $("err").textContent = "";
      const ms = Math.max(1100, Date.now() - t0);
      const summaryNote = [HORARIOS[s.horario], s.cambio.trim(), s.fuente.trim()].filter(Boolean).join(" | ").slice(0, 560);
      s.pend = [
        { q: "linea", i: s.country, v: s.estado, note: summaryNote, ms },
        { q: "linea_ctrl", i: s.country, v: s.ctrl, note: null, ms },
      ];
      s.stage = 1;
      try {
        await save();
        busy = false; s.v = "firma"; tone(720); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Guardar verificación";
        if ($("err")) $("err").textContent = err.message || "No se pudo guardar. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "hecho") {
      busy = true; b.disabled = true; b.textContent = "Emitiendo constancia…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, mode: "lineas", name: s.name, pub: s.pub, link: s.link }) });
        const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.error || "No se pudo emitir la constancia.");
        s.cert = d.cert; s.autoOk = !!d.auto_approved; s.v = "hecho"; busy = false; tone(780, .3); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Recibir mi constancia";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.do === "img") return downloadImage();
    if (D.do === "copy") {
      try { await navigator.clipboard.writeText(sharePost()); b.textContent = "Texto copiado — pégalo en LinkedIn o redes"; setTimeout(() => { b.textContent = "Copiar texto para publicar en redes"; }, 2600); }
      catch { b.textContent = "No se pudo copiar"; }
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "otra") s.other = t.value;
    else if (t.id === "cambio") s.cambio = t.value;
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

/* Micro-voluntariado #2: Validación lingüística y de contenido (claridad por país + V de Aiken) sobre 164 ítems abiertos de BIVEC. */
(() => {
  "use strict";
  const API = "/api/ops/mirada/", KEY = "bivec:claridad:v1", qs = new URLSearchParams(location.search), TEST = qs.has("prueba");
  const FOCUS = (qs.get("test") || "").toLowerCase();
  const TITLE = "Validación Lingüística y Psicométrica Abierta (BIVEC)";
  const PAIS = {AR:"Argentina",BO:"Bolivia",CL:"Chile",CO:"Colombia",CR:"Costa Rica",CU:"Cuba",DO:"República Dominicana",EC:"Ecuador",ES:"España",US:"Estados Unidos",GQ:"Guinea Ecuatorial",GT:"Guatemala",HN:"Honduras",MX:"México",NI:"Nicaragua",PA:"Panamá",PY:"Paraguay",PE:"Perú",PR:"Puerto Rico",SV:"El Salvador",UY:"Uruguay",VE:"Venezuela",XX:"Otro país"};
  const ROL = {psico_clinica:"Psicología clínica",psico_otra:"Otra área de psicología",psiquiatria:"Psiquiatría",trabajo_social:"Trabajo social",estudiante:"Estudiante",otra:"Otra profesión"};
  const PRO_ROLES = new Set(["psico_clinica", "psico_otra", "psiquiatria", "trabajo_social"]);
  const EDAD = ["18-24","25-34","35-44","45-54","55-64","65+"], SEXO = {mujer:"Mujer",hombre:"Hombre",otro:"Otro",nd:"Prefiero no decir"};
  const CLAR = [["Se entiende al instante","natural en mi país"],["Suena rara en mi país","se diría de otra forma"],["Es confusa o ambigua","cuesta entenderla"]];
  const REL = [["Sí, directamente","mide ese rasgo"],["Solo a medias","es algo indirecta"],["No mide eso","parece otra cosa"]];
  const CK = ["#14b8a6", "#f59e0b", "#ef4444"];
  const $ = id => document.getElementById(id), ui = $("ui"), end = $("end");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt() + ";");
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
  const fresh = () => ({ sid: newId(), v: "inicio", i: 0, items: [], ans: {}, relItems: [], ri: 0, relAns: {}, adaptItems: [], ai: 0, pend: [], stage: 0, country: "", role: "", other: "", age: "", sex: "", adult: false, name: "", pub: false, link: "", cert: "", autoOk: false, snd: true, at: Date.now() });
  let s = fresh(), t0 = 0, busy = false, pendingVal = null;

  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.sid && o.v !== "inicio" && Date.now() - o.at < 6048e5 && !qs.has("nuevo")) s = o; } catch {}
  {
    const rawDe = qs.get("de") || "", rawPais = qs.get("pais") || "";
    const m = /^li_([a-z]{2})$/i.exec(rawDe) || /^([a-z]{2})$/i.exec(rawPais);
    if (!s.country && m && PAIS[m[1].toUpperCase()]) s.country = m[1].toUpperCase();
  }
  if (TEST) { document.documentElement.classList.add("tst"); document.body.insertAdjacentHTML("afterbegin", '<div class="test-bar">Modo prueba: estas respuestas no cuentan en los resultados públicos</div>'); }

  const keep = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const en = () => s.country && s.country !== "XX" ? "en " + PAIS[s.country] : "en tu país";
  const de = () => s.country && s.country !== "XX" ? "de " + PAIS[s.country] : "de tu país";
  const isPro = () => PRO_ROLES.has(s.role);

  let ac;
  const tone = (f, d = .16) => {
    if (!s.snd) return;
    try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch {}
  };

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

  const topbar = (showBack = true) => `<div class="topbar">${showBack ? '<a class="backlink" href="/voluntariado/">← Voluntariado</a>' : '<span></span>'}<button class="sndbtn" data-do="snd">${s.snd ? "Sonido: sí" : "Sonido: no"}</button></div>`;
  const bars = n => `<div class="stg" role="img" aria-label="Etapa ${n} de 2"><i class="on"></i><i class="${n >= 2 ? "on" : ""}"></i></div>`;

  function sharePost() {
    const p = s.country && s.country !== "XX" ? PAIS[s.country] : "mi país";
    return `Acabo de colaborar en un micro-voluntariado de 5 min con BIVEC Open Lab revisando la claridad lingüística y de contenido de tests psicológicos abiertos para ${p}.\n\nEs gratis, sin registro y entrega constancia verificable:\nhttps://somosbivec.com/claridad/?de=red\n\nMi constancia: https://somosbivec.com/v/?c=${s.cert}`;
  }
  function shareWa() {
    const p = s.country && s.country !== "XX" ? PAIS[s.country] : "nuestro país";
    return `Oye, acabo de hacer este micro-voluntariado de 5 min donde revisas 12 preguntas de tests psicológicos para comprobar si se entienden bien en ${p}.\n\nNo pide registro y al final da constancia verificable para LinkedIn:\nhttps://somosbivec.com/claridad/?de=reto`;
  }

  async function downloadImage() {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 627; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 1200, 627);
    g.addColorStop(0, "#09182c"); g.addColorStop(.58, "#11444c"); g.addColorStop(1, "#0f766e");
    x.fillStyle = g; x.fillRect(0, 0, 1200, 627);
    x.strokeStyle = "rgba(94,234,212,.16)"; x.lineWidth = 2;
    for (let r = 80; r <= 240; r += 55) { x.beginPath(); x.arc(1030, 140, r, 0, Math.PI * 2); x.stroke(); }
    const realItems = s.items.filter(it => !it.ctrl);
    realItems.slice(0, 11).forEach((it, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2), v = s.ans[it.id]?.v ?? 0;
      x.fillStyle = "rgba(255,255,255,.10)"; x.fillRect(830 + col * 165, 110 + row * 72, 145, 52);
      x.fillStyle = CK[v] || CK[0]; x.fillRect(830 + col * 165, 110 + row * 72, 10, 52);
    });
    try { await document.fonts.load('800 56px "Schibsted Grotesk"'); } catch {}
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk",sans-serif`;
    const fit = (t, w, z, y) => { x.font = F(w, z); while (x.measureText(t).width > 710 && z > 18) x.font = F(w, --z); x.fillText(t, 68, y); };
    const paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
    x.fillStyle = "#5eead4"; fit("BIVEC Open Lab · Ciencia Abierta en Español", 700, 24, 96);
    x.fillStyle = "#ffffff"; fit("Validación Lingüística", 800, 68, 198); fit("y Psicométrica Abierta", 800, 68, 274);
    fit(s.name, 700, 42, 366);
    x.fillStyle = "#dbe7f5";
    const extra = isPro() ? ` · ${Object.keys(s.relAns).length} juicios V de Aiken` : "";
    fit(`Aporte verificado · ${paisTag} · ${realItems.length} preguntas revisadas${extra}`, 500, 24, 430);
    fit("Revisión abierta sobre Big Five, PHQ-9, GAD-7, Rosenberg y CBI-19.", 400, 22, 468);
    x.fillStyle = "#5eead4"; fit("somosbivec.com/v     " + s.cert, 700, 24, 554);
    const b = await new Promise(r => c.toBlob(r, "image/png")), f = new File([b], "bivec-validacion-psicometrica.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: TITLE, text: sharePost() }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function check() {
    const g = $("go"); if (!g) return;
    if (s.v === "quien") g.disabled = !(s.country && s.age && s.sex && s.role && (s.role !== "otra" || s.other.trim().length > 2) && s.adult);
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
      try { await save(); break; } catch {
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

  function draw() {
    keep(); pendingVal = null;
    const isEnd = ["resumen", "firma", "hecho"].includes(s.v);
    end.hidden = !isEnd; ui.hidden = isEnd; (isEnd ? ui : end).innerHTML = "";

    if (s.v === "inicio") {
      ui.innerHTML = `${topbar()}
        <div class="hero up">
          <span class="eyebrow">BIVEC Open Lab · Micro-voluntariado #2</span>
          <h1>¿Se entienden estos tests en tu país?</h1>
          <p class="lead">Revisa 12 preguntas reales de psicología y marca si suenan naturales o confusas donde vives.</p>
          <div class="hero-art" aria-hidden="true">
            <div class="hero-sample"><span>“Pierdo los estribos con facilidad.”</span><span class="hero-badge">Big Five</span></div>
            <div class="hero-sample"><span>“Me siento abatido o decaído.”</span><span class="hero-badge">PHQ-9 · CBI-19</span></div>
          </div>
          <div class="hero-chips">
            <span><strong>~5 min</strong>1 sola vez</span>
            <span><strong>Gratis</strong>Sin cuenta ni CV</span>
            <span><strong>Constancia</strong>Para LinkedIn</span>
          </div>
        </div>
        <button class="go" data-do="quien">Empezar ahora</button>
        <p class="sm">Colaboración voluntaria sin pago · 164 ítems abiertos (<a href="/segunda-mirada/resultados/#preguntas">ver resultados</a>)</p>`;
    } else if (s.v === "quien") {
      ui.innerHTML = `${topbar()}
        <div class="sheet up">
          <h2>Antes de empezar, ¿de dónde nos ayudas?</h2>
          <p>Solo esto para comparar cómo se entiende cada pregunta por país. Sin correo ni contraseña.</p>
          <label class="lb" for="pais">País donde vives o te formaste</label>
          <select id="pais"><option value="">Elige tu país</option>${Object.entries(PAIS).map(([k, v]) => `<option value="${k}" ${k === s.country ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="two">
            <label class="lb">Edad<select id="edad"><option value="">Elige</option>${EDAD.map(x => `<option ${x === s.age ? "selected" : ""}>${x}</option>`).join("")}</select></label>
            <label class="lb">Sexo<select id="sexo"><option value="">Elige</option>${Object.entries(SEXO).map(([k, v]) => `<option value="${k}" ${k === s.sex ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          </div>
          <span class="lb">¿A qué te dedicas?</span>
          <div class="chips">${Object.entries(ROL).map(([k, v]) => `<button type="button" data-rol="${k}" aria-pressed="${k === s.role}">${v}</button>`).join("")}</div>
          <input type="text" id="otra" maxlength="60" placeholder="¿Cuál es tu profesión?" aria-label="¿Cuál es tu profesión?" value="${esc(s.other)}" ${s.role === "otra" ? "" : "hidden"}>
          <label class="ck"><input type="checkbox" id="ok18" ${s.adult ? "checked" : ""}><span>Tengo 18 años o más y acepto que BIVEC guarde mis valoraciones y sugerencias sin mi nombre como datos abiertos para mejorar la claridad de los tests en español.</span></label>
          <details><summary>Qué se guarda</summary>Tu país, edad, sexo, profesión, tus votos de claridad/relevancia, tus sugerencias de redacción y el tiempo de respuesta. No guardamos correo ni IP. Tu nombre solo se guarda si al final eliges figurar en la lista pública. Puedes pedir borrado en lab@somosbivec.com con tu código.</details>
          <button class="main-btn" data-do="start" id="go" disabled>Abrir las 12 preguntas</button>
          <p id="err" class="err" role="alert"></p>
        </div>`;
      check();
    } else if (s.v === "ronda") {
      const it = s.items[s.i], pct = Math.round((s.i / s.items.length) * 100);
      ui.innerHTML = `${topbar(false)}
        <div class="prog-wrap">
          <div class="prog-meta"><span>Etapa 1 · Claridad por país</span><span>Pregunta ${s.i + 1} de ${s.items.length}</span></div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="card-stage up">
          <div class="qcard">
            <span class="qtag">${esc(it.ctrl ? "Pregunta de test" : it.test)}</span>
            <p class="qtext">“${esc(it.t)}”</p>
            <p class="qhint">¿Qué tan claro y natural suena esto ${esc(en())}?</p>
            <div id="noteHost"></div>
          </div>
          <div class="opts" id="opts">${CLAR.map((a, j) => `<button type="button" class="v${j}" data-cl="${j}">${a[0]}<small>${a[1]}</small></button>`).join("")}</div>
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
      const testsList = [...new Set(real.map(it => it.test))].join(", ");
      const nextLbl = isPro() ? "Seguir: Juicio de contenido (V de Aiken · 1 min)" : "Seguir: Sugerir 2 ajustes locales (1 min)";
      end.innerHTML = `<div class="up">
        ${bars(1)}
        <h2>Lo que acabas de auditar</h2>
        <p>Revisaste <strong>${real.length} preguntas reales</strong> de ${esc(testsList)} desde ${esc(PAIS[s.country] || "tu país")}.</p>
        <div class="kpi-bar">${cnt.map((x, j) => `<i style="width:${x / tot * 100}%;background:${CK[j]}"></i>`).join("")}</div>
        <div class="legend">
          <span><i style="background:${CK[0]}"></i>Claras: ${cnt[0]}</span>
          <span><i style="background:${CK[1]}"></i>Suenan raras: ${cnt[1]}</span>
          <span><i style="background:${CK[2]}"></i>Confusas: ${cnt[2]}</span>
        </div>
        <div class="lesson ${caught ? "" : "warn"}">
          <strong>${caught ? "Buen ojo: detectaste la pregunta trampa de doble negación" : "Dato psicométrico: había una pregunta trampa oculta"}</strong>
          ${ctrl ? `<q>“${esc(ctrl.t)}”</q>` : ""}
          <p>${caught ? "En psicometría, las dobles negaciones arruinan la confiabilidad (Alfa de Cronbach) porque confunden a quien responde. Detectarla confirma que leíste con atención." : "En psicometría, una frase con múltiples negaciones confunde a quien responde y daña los resultados del test. Por eso es clave validar cada pregunta con lectores reales."}</p>
        </div>
        <p>${isPro() ? "Como eres profesional del área, en la etapa final harás un juicio rápido de validez de contenido (V de Aiken) sobre 6 de estas preguntas." : `En la última etapa (dura menos de 1 minuto), puedes proponer cómo sonarían más naturales 2 preguntas ${esc(en())}.`}</p>
        <button class="main-btn" data-do="etapa2">${nextLbl}</button>
      </div>`;
    } else if (s.v === "aiken") {
      const it = s.relItems[s.ri], pct = Math.round((s.ri / s.relItems.length) * 100);
      ui.innerHTML = `${topbar(false)}
        <div class="prog-wrap">
          <div class="prog-meta"><span>Etapa 2 · Validez de contenido (V de Aiken)</span><span>${s.ri + 1} de ${s.relItems.length}</span></div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="card-stage up">
          <div class="qcard">
            <span class="qtag rel">${esc(it.test)} · Juicio experto</span>
            <p class="qtext">“${esc(it.t)}”</p>
            <div class="qconstruct">Constructo que busca medir: <strong>${esc(it.dim)}</strong></div>
            <p class="qhint">Según tu criterio técnico, ¿esta pregunta evalúa realmente <strong>${esc(it.dim)}</strong>?</p>
          </div>
          <div class="opts" id="opts">${REL.map((a, j) => `<button type="button" class="v${j}" data-rel="${j}">${a[0]}<small>${a[1]}</small></button>`).join("")}</div>
        </div>`;
      t0 = Date.now();
    } else if (s.v === "adapta") {
      const it = s.adaptItems[s.ai], pct = Math.round((s.ai / s.adaptItems.length) * 100);
      ui.innerHTML = `${topbar(false)}
        <div class="prog-wrap">
          <div class="prog-meta"><span>Etapa 2 · Redacción local (${esc(PAIS[s.country] || "tu país")})</span><span>${s.ai + 1} de ${s.adaptItems.length}</span></div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="card-stage up">
          <div class="qcard">
            <span class="qtag">${esc(it.test)} · ${esc(it.dim)}</span>
            <p class="qtext">“${esc(it.t)}”</p>
            <p class="qhint">¿Cómo escribirías esta frase para que suene más natural ${esc(en())}? (Si te parece perfecta así, puedes saltar.)</p>
            <textarea id="adTxt" maxlength="220" placeholder="Escribe tu propuesta natural aquí…"></textarea>
            <button class="main-btn" data-do="adSave">Guardar propuesta</button>
            <button class="ghost-btn" data-do="adSkip">Dejarla como está y seguir</button>
          </div>
        </div>`;
      t0 = Date.now();
    } else {
      const done = s.v === "hecho", realN = s.items.filter(it => !it.ctrl).length;
      const paisTag = s.country && s.country !== "XX" ? PAIS[s.country] : "Español";
      const relN = Object.keys(s.relAns).length;
      const cred = `<div class="cred"><span>BIVEC Open Lab · Ciencia Abierta en Español</span><div><strong>Validación Lingüística y Psicométrica</strong><b id="nm">${esc(s.name) || "Tu nombre"}</b></div><span>Revisó ${realN} ítems de tests abiertos${relN ? ` y aportó ${relN} juicios de validez (V de Aiken)` : ""} ${esc(de())}.<br>${done ? s.cert : new Date().getFullYear()} · ${esc(paisTag)}</span></div>`;
      if (!done) {
        end.innerHTML = `<div class="up">${bars(2)}<h2>Tu constancia está casi lista</h2><p>Escribe tu nombre tal como quieres que figure en tu constancia verificable.</p>${cred}<label>Tu nombre<input id="n" type="text" maxlength="60" autocomplete="name" value="${esc(s.name)}"></label><label class="ck"><input type="checkbox" id="pub" ${s.pub ? "checked" : ""}><span>Quiero aparecer con mi nombre, profesión y país en la lista pública de colaboradores de BIVEC. (Opcional)</span></label><div id="lk" ${s.pub ? "" : "hidden"}><label>Tu perfil de LinkedIn u ORCID (opcional, acelera la publicación automática)<input id="link" type="text" inputmode="url" placeholder="linkedin.com/in/tu-perfil" value="${esc(s.link)}"></label></div><button class="main-btn" data-do="hecho" id="go" ${s.name.trim() ? "" : "disabled"}>Recibir mi constancia</button><p id="err" class="err" role="alert"></p></div>`;
      } else {
        const now = new Date(), vu = "https://somosbivec.com/v/?c=" + s.cert;
        const li = "https://www.linkedin.com/profile/add?" + new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: TITLE, organizationId: "71159362", issueYear: now.getFullYear(), issueMonth: now.getMonth() + 1, certUrl: vu, certId: s.cert });
        end.innerHTML = `<div class="up"><h2>Tu constancia está lista</h2><p>Agrégalo a tu LinkedIn en un clic o compártelo con colegas.</p>${cred}<a class="cta" href="${esc(li)}" target="_blank" rel="noopener">Agregar a mi perfil de LinkedIn</a><button class="alt-btn" data-do="img">Guardar o compartir la imagen</button><button class="alt-btn" data-do="copy">Copiar texto para publicar en redes</button><a class="cta alt" href="https://wa.me/?text=${encodeURIComponent(shareWa())}" target="_blank" rel="noopener">Enviar a un colega por WhatsApp</a><p>Tus respuestas ya están guardadas. ${s.pub ? (s.autoOk ? "Tu nombre y perfil ya quedaron publicados en la lista y en tu constancia verificada." : "Confirmaremos tu nombre antes de publicarlo en la lista y en tu constancia verificada.") : "Tu constancia es válida y anónima: por privacidad, en somosbivec.com/v aparecerá sin tu nombre."} Comprueba tu código en <a href="${vu}" target="_blank" rel="noopener">somosbivec.com/v</a>.</p><p><a href="/segunda-mirada/resultados/#preguntas">Ver resultados de claridad y V de Aiken</a><br><a href="/segunda-mirada/?de=claridad">¿Tienes 8 min? Haz también el voluntariado de IA en crisis</a><br><a href="/voluntariado/">Volver a Voluntariado</a></p><p id="err" class="err" role="alert"></p></div>`;
      }
    }
    ui.scrollTop = 0; end.scrollTop = 0;
  }

  function advanceClarity(v, note) {
    const it = s.items[s.i], ms = Math.max(120, Date.now() - t0);
    s.ans[it.id] = { v, note: note || "" };
    pushAns("claridad", it.id, v, note || null, ms);
    if (s.i < s.items.length - 1) { s.i++; draw(); }
    else saveStage(1, "resumen");
  }

  document.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b || busy) return; const D = b.dataset;
    if (D.rol) { s.role = D.rol; if ($("otra")) $("otra").hidden = s.role !== "otra"; ui.querySelectorAll("[data-rol]").forEach(x => x.setAttribute("aria-pressed", x === b)); return check(); }
    if (D.do === "snd") { s.snd = !s.snd; b.textContent = s.snd ? "Sonido: sí" : "Sonido: no"; keep(); return; }
    if (D.do === "quien") { tone(520); s.v = "quien"; return draw(); }
    if (D.do === "retry") return saveStage(Number(ui.dataset.retryStage || 1), ui.dataset.retryNext || "resumen", b);

    if (D.do === "start") {
      busy = true; b.disabled = true; b.textContent = "Cargando preguntas…"; if ($("err")) $("err").textContent = "";
      try {
        const u = API + "deck-claridad?pais=" + encodeURIComponent(s.country) + (FOCUS ? "&test=" + encodeURIComponent(FOCUS) : "");
        const r = await fetch(u), d = await r.json();
        if (!r.ok || !d.ok || !d.items?.length) throw new Error(d.error || "No se pudieron cargar las preguntas.");
        s.items = d.items; s.i = 0; s.ans = {}; s.v = "ronda"; busy = false; tone(660); return draw();
      } catch (err) {
        busy = false; b.disabled = false; b.textContent = "Abrir las 12 preguntas";
        if ($("err")) $("err").textContent = err.message || "Sin conexión. Intenta otra vez.";
        return;
      }
    }

    if (D.cl != null && s.v === "ronda") {
      const v = +D.cl, it = s.items[s.i];
      tone([660, 480, 360][v]);
      if (v === 0 || it.ctrl) {
        b.classList.add("picked"); $("opts")?.classList.add("locked");
        busy = true; setTimeout(() => { busy = false; advanceClarity(v, ""); }, 260);
        return;
      }
      pendingVal = v;
      $("opts")?.querySelectorAll("button").forEach(x => x.classList.toggle("picked", x === b));
      const host = $("noteHost");
      if (host) {
        host.innerHTML = `<div class="note-box up"><label for="qNote">Opcional: ¿cómo sonaría más natural ${esc(en())}?</label><input type="text" id="qNote" maxlength="200" placeholder="Ej. una frase más cotidiana en tu país…"><div class="note-row"><button type="button" class="main-btn" data-do="clSave">Guardar y seguir</button><button type="button" class="alt-btn" style="margin-top:0" data-do="clSkip">Seguir sin escribir</button></div></div>`;
        $("qNote")?.focus();
      }
      return;
    }

    if ((D.do === "clSave" || D.do === "clSkip") && s.v === "ronda" && pendingVal !== null) {
      const note = D.do === "clSave" ? ($("qNote")?.value || "").trim() : "";
      return advanceClarity(pendingVal, note);
    }

    if (D.do === "etapa2") {
      buildStage2(); tone(580);
      s.v = isPro() ? "aiken" : "adapta";
      return draw();
    }

    if (D.rel != null && s.v === "aiken") {
      const v = +D.rel, it = s.relItems[s.ri];
      b.classList.add("picked"); $("opts")?.classList.add("locked"); tone([680, 500, 380][v]);
      s.relAns[it.id] = v;
      pushAns("relevancia", it.id, v, null);
      busy = true;
      setTimeout(() => {
        busy = false;
        if (s.ri < s.relItems.length - 1) { s.ri++; draw(); }
        else saveStage(2, "firma");
      }, 260);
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
      else saveStage(2, "firma", b);
      return;
    }

    if (D.do === "hecho") {
      busy = true; b.disabled = true; b.textContent = "Creando tu constancia…"; if ($("err")) $("err").textContent = "";
      try {
        const r = await fetch(API + "finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: s.sid, mode: "claridad", name: s.name, pub: s.pub, link: s.link }) });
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

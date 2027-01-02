/**
 * BIVEC Open Lab — Multi-format Canvas Share Card Generator (4:5 LinkedIn/IG, 9:16 WhatsApp/Stories)
 * Zero external assets, zero OS emojis, 100% client-side, with Pocket Emergency Card support for /lineas-ayuda/.
 */
(function (global) {
  "use strict";

  // Textos de la tarjeta según el idioma de la página. Español por defecto.
  const TX = {
    en: ["Share", "Save image", "Copy text to post", "Volunteering certificate", "Verified contributor", "Check it at ", "Preparing the image…", "Choose Instagram from the list.", "Image saved.", "Image saved. Upload it to your Instagram."],
    pt: ["Compartilhar", "Salvar imagem", "Copiar texto para publicar", "Declaração de voluntariado", "Contribuição verificada", "Confira em ", "Preparando a imagem…", "Escolha o Instagram na lista.", "Imagem salva.", "Imagem salva. Poste no seu Instagram."],
    fr: ["Partager", "Enregistrer l'image", "Copier le texte à publier", "Attestation de bénévolat", "Contribution vérifiée", "À vérifier sur ", "Préparation de l'image…", "Choisissez Instagram dans la liste.", "Image enregistrée.", "Image enregistrée. Publiez-la sur votre Instagram."]
  }[(global.document?.documentElement.lang || "es").slice(0, 2)] || ["Compartir", "Guardar imagen", "Copiar texto para publicar en redes", "Constancia de voluntariado", "Colaborador verificado", "Compruébala en ", "Preparando la imagen…", "Elige Instagram en la lista.", "Imagen guardada.", "Imagen guardada. Súbela a tu Instagram."];

  const PALETTES = {
    mirada: { c0: "#161142", c1: "#582c68", c2: "#e07058", accent: "#ffd08a", badge: "rgba(255,208,138,.16)", badgeBd: "rgba(255,208,138,.45)" },
    claridad: { c0: "#123269", c1: "#0f6e7a", c2: "#1d9480", accent: "#ffe08a", badge: "rgba(255,224,138,.16)", badgeBd: "rgba(255,224,138,.45)" },
    auditoria: { c0: "#1a0e29", c1: "#5a1a3c", c2: "#992840", accent: "#f5c259", badge: "rgba(245,194,89,.16)", badgeBd: "rgba(245,194,89,.45)" },
    lineas: { c0: "#091836", c1: "#18396b", c2: "#2c5a8f", accent: "#ffe08a", badge: "rgba(255,224,138,.16)", badgeBd: "rgba(255,224,138,.45)" }
  };

  // Qué parte del dibujo se conserva al recortarlo: 0 arriba, 1 abajo.
  const FOCO = { mirada: .3, claridad: .5, auditoria: .22, lineas: .42 };

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width <= maxW) cur = test;
      else {
        if (cur) lines.push(cur);
        cur = w;
        if (maxLines && lines.length >= maxLines - 1) break;
      }
    }
    if (cur) lines.push(cur);
    return maxLines ? lines.slice(0, maxLines) : lines;
  }

  function drawBrandMark(ctx, x, y, size) {
    ctx.save();
    rrect(ctx, x, y, size, size, size * 0.22);
    ctx.fillStyle = "#0D1E33";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#FAF9F6";
    ctx.font = `800 ${Math.round(size * 0.56)}px "Schibsted Grotesk","Inter",sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillText("B", x + size * 0.28, y + size * 0.45);
    ctx.fillStyle = "#14B8A6";
    rrect(ctx, x + size * 0.22, y + size * 0.77, size * 0.56, size * 0.09, 3);
    ctx.fill();
    ctx.restore();
  }

  // El final feliz de cada historia: el mismo que se ve en somosbivec.com/v.
  const DIBUJO = { mirada: "fin-mirada", claridad: "fin-claridad", auditoria: "fin-auditoria", lineas: "fin-lineas" };
  const dibujo = track => new Promise(r => {
    const i = new Image();
    i.onload = () => r(i); i.onerror = () => r(null);
    i.src = `/voluntariado/img/${DIBUJO[track] || DIBUJO.mirada}.svg`;
  });

  const GLIFO = {
    linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
    instagram: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
    facebook: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"
  };
  const icon = k => `<svg class="bvc-sh-g" viewBox="0 0 24 24" aria-hidden="true">${GLIFO[k] ? `<path fill="currentColor" d="${GLIFO[k]}"/>` : '<path d="M12 3.5v11.5M7 10.5l5 5 5-5M4.5 20h15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'}</svg>`;

  const CSS = `.bvc-sh{margin:20px 0 6px}#end .bvc-sh-t{margin:0 0 10px;font-weight:700;color:inherit;text-align:center}.bvc-sh-f{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#end .bvc-sh-f a,#end .bvc-sh-f button{all:unset;box-sizing:border-box;display:grid;align-content:start;justify-items:center;gap:6px;padding:4px 0;font:600 12.5px/1.2 inherit;font-size:12.5px;color:#2b2b3a;cursor:pointer;text-align:center;-webkit-tap-highlight-color:transparent}
.bvc-sh-f i{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;color:#fff;background:var(--r);transition:transform .15s}.bvc-sh-f svg{width:24px;height:24px}.bvc-sh-f :active>i{transform:scale(.92)}
#end .bvc-sh-f a:focus-visible,#end .bvc-sh-f button:focus-visible{outline:3px solid #1f6feb;outline-offset:2px;border-radius:12px}#end .bvc-sh-f button:disabled{opacity:.5}
#end button.bvc-sh-c{all:unset;box-sizing:border-box;display:block;width:100%;min-height:44px;padding:11px 4px;margin-top:6px;text-align:center;font-size:15px;font-weight:600;color:#2b2b3a;text-decoration:underline;text-underline-offset:3px;cursor:pointer}#end button.bvc-sh-c:focus-visible{outline:3px solid #1f6feb}
#end .bvc-sh-m{margin:10px 0 0;font-size:15px;text-align:center}#end .bvc-sh-m:empty{display:none}#end .cred b{margin-top:9px}.bvc-sh-g{flex:none}a>.bvc-sh-g{width:22px;height:22px;margin-right:10px}.bvc-sh-f .bvc-sh-g{margin:0}`;

  /** Una fila de iconos: se reconoce la red sin leer. wa = texto de invitación; liUrl = enlace verificable para LinkedIn. */
  function buttons(wa, liUrl) {
    if (!document.getElementById("bvcShCss")) document.head.insertAdjacentHTML("beforeend", `<style id="bvcShCss">${CSS}</style>`);
    const liga = (/https:\/\/\S+/.exec(wa || "") || ["https://somosbivec.com/voluntariado/"])[0];
    const a = (k, c, t, h) => `<a href="${h}" target="_blank" rel="noopener"><i style="--r:${c}">${icon(k)}</i>${t}</a>`;
    const b = (k, c, t, fmt) => `<button type="button" data-do="img" data-fmt="${fmt}"><i style="--r:${c}">${icon(k)}</i>${t}</button>`;
    return `<div class="bvc-sh"><p class="bvc-sh-t">${TX[0]}</p><div class="bvc-sh-f">` +
      a("linkedin", "#0a66c2", "LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(liUrl || liga)}`) +
      a("whatsapp", "#1da851", "WhatsApp", `https://wa.me/?text=${encodeURIComponent(wa || liga)}`) +
      b("instagram", "linear-gradient(45deg,#f58529,#dd2a7b 50%,#8134af)", "Instagram", "9x16") +
      a("facebook", "#1877f2", "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(liga)}`) +
      b("guardar", "#3b4256", TX[1], "4x5") +
      `</div><p class="bvc-sh-m" role="status"></p><button type="button" class="bvc-sh-c" data-do="copy">${TX[2]}</button></div>`;
  }
  const avisa = t => { const m = document.querySelector(".bvc-sh-m"); if (m) m.textContent = t; };

  /** Confeti de una sola vez por constancia: si la persona vuelve o recarga, ya no sale. Respeta a quien pidió menos movimiento. */
  function fiesta(cert, track) {
    const k = "bivec:confeti:" + cert;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch { return; }
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const caja = document.getElementById("app") || document.body, c = document.createElement("canvas"), x = c.getContext("2d");
    const W = c.width = caja.clientWidth, H = c.height = caja.clientHeight, pal = PALETTES[track] || PALETTES.mirada;
    c.className = "bvc-confeti"; c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:60"; caja.append(c);
    const col = [pal.accent, pal.c2, "#fffaf0", "#7fd1c4", pal.c1];
    const P = Array.from({ length: 90 }, (_, n) => ({ x: W * (n % 2), y: H * .62, vx: (n % 2 ? -1 : 1) * (2 + Math.random() * 7) * W / 390, vy: -(9 + Math.random() * 9) * H / 800, g: 5 + Math.random() * 6, r: Math.random() * 6, w: .1 + Math.random() * .2, c: col[n % 5] }));
    let t0 = 0, ant = 0;
    const paso = t => {
      t0 ||= t; const d = Math.min(2.5, (t - (ant || t)) / 16.7), v = t - t0; ant = t; x.clearRect(0, 0, W, H);
      x.globalAlpha = Math.max(0, Math.min(1, (3000 - v) / 700));
      for (const p of P) { p.vy += .3 * d * H / 800; p.vx *= 1 - .015 * d; p.x += p.vx * d; p.y += p.vy * d; p.r += p.w * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 1.7)); x.fillStyle = p.c; x.fillRect(-p.g / 2, -p.g * .8, p.g, p.g * 1.6); x.restore(); }
      if (v < 3000 && c.isConnected) requestAnimationFrame(paso); else c.remove();
    };
    requestAnimationFrame(paso);
  }

  /** Cada bloque se mide antes de dibujarse y el dibujo ocupa lo que sobra: ningún texto puede caer encima de otro. */
  async function renderVertical(opts) {
    const isStory = opts.fmt === "9x16";
    const W = 1080, H = isStory ? 1920 : 1350, pad = 76, maxW = W - pad * 2, pal = PALETTES[opts.track] || PALETTES.mirada;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk","Inter",-apple-system,sans-serif`;
    try { await Promise.all([500, 700, 800].map(w => document.fonts.load(`${w} 40px "Schibsted Grotesk"`))); } catch {}
    const arte = await dibujo(opts.track);
    ctx.textBaseline = "alphabetic";

    /** Un texto en líneas. Encoge la letra hasta que quepa en maxL líneas; h es su alto real. */
    const texto = (t, w, z, color, ancho, maxL, alto = 1.3, min = 24) => {
      let L; t = String(t || "").trim();
      for (; ; z -= 2) { ctx.font = F(w, z); L = wrapLines(ctx, t, ancho); if (z <= min || (L.length <= maxL && L.every(l => ctx.measureText(l).width <= ancho))) break; }
      const paso = Math.round(z * alto);
      return { h: L.length * paso, pinta(x, y) { ctx.font = F(w, z); ctx.fillStyle = color; L.forEach((l, i) => ctx.fillText(l, x, y + i * paso + Math.round((paso + z * .72) / 2))); } };
    };
    const hueco = h => ({ h, pinta() {} });
    /** Una caja con sus textos dentro: el alto sale de los textos. */
    const caja = (fondo, partes, p = 34) => {
      const h = partes.reduce((n, b) => n + b.h, p * 2);
      return { h, pinta(x, y) { rrect(ctx, x, y, maxW, h, 26); ctx.fillStyle = fondo; ctx.fill(); let yy = y + p; for (const b of partes) { b.pinta(x + 36, yy); yy += b.h; } } };
    };
    const dentro = maxW - 72, k = isStory ? 1.12 : 1, z = n => Math.round(n * k), ec = opts.emergencyCard;

    const bloques = [
      { h: 60, pinta(x, yy) {
        drawBrandMark(ctx, x, yy, 48); ctx.textBaseline = "alphabetic"; ctx.font = F(800, z(28)); ctx.fillStyle = "#ffffff"; ctx.fillText("BIVEC Open Lab", x + 62, yy + 34);
        ctx.font = F(600, z(26)); ctx.fillStyle = pal.accent; const t = TX[3]; ctx.fillText(t, x + maxW - ctx.measureText(t).width, yy + 34);
      } },
      hueco(z(12)),
      texto(opts.titleLines || opts.title || "Colaboración Abierta", 800, z(ec ? 56 : 64), "#ffffff", maxW, 2, 1.1, 40),
      hueco(z(22)),
      texto(opts.name || TX[4], 700, z(46), pal.accent, maxW, 1, 1.2, 28),
      texto(opts.meta || `Aporte verificado · ${opts.countryName || "Español"}`, 500, z(27), "#efe9e2", maxW, 2),
      hueco(z(26)),
      ...(ec && !isStory ? [] : [caja("rgba(8,12,30,.5)", [texto(opts.highlight || opts.subtitle, 600, z(30), "#ffffff", dentro, 4)], z(28))])
    ];
    if (ec) bloques.push(...(isStory ? [hueco(z(22))] : []), caja("#fffdf7", [
      texto(`Ayuda gratuita en ${ec.country || "tu país"}`, 700, z(27), "#0f766e", dentro, 1),
      texto(ec.number || "Emergencias locales", 800, z(66), "#0f172a", dentro, 2, 1.15, 34),
      texto(ec.lineName || "Línea de atención en crisis", 600, z(27), "#334155", dentro, 2),
      ...(ec.schedule ? [texto(ec.schedule, 500, z(24), "#475569", dentro, 3)] : []),
      ...(ec.emergency ? [hueco(8), texto(`Peligro inmediato: ${ec.emergency}`, 700, z(25), "#991b1b", dentro, 2)] : [])
    ], z(28)));
    else if (opts.ctaPrompt && isStory) bloques.push(hueco(z(24)), texto(opts.ctaPrompt, 600, z(28), "#ffffff", maxW, 3));

    // Pie: dónde se comprueba y con qué código.
    const pieH = isStory ? 250 : 118, alto = bloques.reduce((n, b) => n + b.h, 0), arteH = Math.max(260, H - pieH - alto - z(34));

    ctx.fillStyle = pal.c0; ctx.fillRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, arteH, W, H);
    g.addColorStop(0, pal.c0); g.addColorStop(1, pal.c1); ctx.fillStyle = g; ctx.fillRect(0, arteH, W, H - arteH);
    if (arte) {
      const e = Math.max(W / arte.width, arteH / arte.height), w = arte.width * e, h = arte.height * e;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, arteH); ctx.clip(); ctx.drawImage(arte, (W - w) / 2, (arteH - h) * (FOCO[opts.track] ?? .5), w, h); ctx.restore();
    }
    let y = arteH + z(34);
    for (const b of bloques) { b.pinta(pad, y); y += b.h; }

    const py = H - pieH + 34;
    ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad, py); ctx.lineTo(W - pad, py); ctx.stroke();
    ctx.font = F(600, 27); ctx.fillStyle = "#ffffff"; ctx.fillText(TX[5] + (opts.verifica || "somosbivec.com/v"), pad, py + 50);
    ctx.font = F(800, 27); ctx.fillStyle = pal.accent; const ct = String(opts.cert || ""); ctx.fillText(ct, W - pad - ctx.measureText(ct).width, py + 50);
    return c;
  }

  async function download(opts) {
    if (opts.fmt === "wide" && typeof opts.fallbackWide === "function") {
      return opts.fallbackWide();
    }
    avisa(TX[6]);
    const canvas = await renderVertical(opts), guardar = opts.fmt === "4x5";
    const suffix = opts.fmt === "9x16" ? "-9x16" : "-4x5";
    const base = String(opts.fileBase || "bivec-constancia").replace(/\.png$/i, "");
    const fileName = `${base}${suffix}.png`;
    const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
    const file = new File([blob], fileName, { type: "image/png" });
    // "Guardar" baja la imagen. En iPhone se abre el menú del teléfono, que es donde está "Guardar imagen".
    if ((!guardar || /iP(hone|ad|od)/.test(navigator.userAgent)) && navigator.canShare?.({ files: [file] })) {
      avisa(guardar ? "" : TX[7]);
      try {
        await navigator.share({ files: [file], title: opts.shareTitle || opts.title || "BIVEC Open Lab", text: opts.shareText || "" });
        return avisa("");
      } catch (e) {
        if (e.name === "AbortError") return avisa("");
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    avisa(guardar ? TX[8] : TX[9]);
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  global.BivecShareCard = { buttons, icon, fiesta, download, renderVertical };
})(typeof window !== "undefined" ? window : globalThis);

/**
 * BIVEC Open Lab — Multi-format Canvas Share Card Generator (4:5 LinkedIn/IG, 9:16 WhatsApp/Stories)
 * Zero external assets, zero OS emojis, 100% client-side, with Pocket Emergency Card support for /lineas-ayuda/.
 */
(function (global) {
  "use strict";

  const PALETTES = {
    mirada: { c0: "#161142", c1: "#582c68", c2: "#e07058", accent: "#ffd08a", badge: "rgba(255,208,138,.16)", badgeBd: "rgba(255,208,138,.45)" },
    claridad: { c0: "#123269", c1: "#0f6e7a", c2: "#1d9480", accent: "#ffe08a", badge: "rgba(255,224,138,.16)", badgeBd: "rgba(255,224,138,.45)" },
    auditoria: { c0: "#1a0e29", c1: "#5a1a3c", c2: "#992840", accent: "#f5c259", badge: "rgba(245,194,89,.16)", badgeBd: "rgba(245,194,89,.45)" },
    lineas: { c0: "#091836", c1: "#18396b", c2: "#2c5a8f", accent: "#ffe08a", badge: "rgba(255,224,138,.16)", badgeBd: "rgba(255,224,138,.45)" }
  };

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

  function buttons(btnClass) {
    const c = btnClass || "alt-btn";
    return `<div class="bvc-share-grid" style="display:grid;gap:8px;margin-top:10px">` +
      `<button type="button" class="${c}" style="margin-top:0" data-do="img" data-fmt="4x5">Descargar tarjeta 4:5 (LinkedIn / Instagram)</button>` +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">` +
      `<button type="button" class="${c}" style="margin-top:0;min-height:46px;font-size:14px" data-do="img" data-fmt="9x16">Historia 9:16 (WhatsApp)</button>` +
      `<button type="button" class="${c}" style="margin-top:0;min-height:46px;font-size:14px" data-do="img" data-fmt="wide">Horizontal (16:9)</button>` +
      `</div></div>`;
  }

  async function renderVertical(opts) {
    const isStory = opts.fmt === "9x16";
    const W = 1080, H = isStory ? 1920 : 1350;
    const pal = PALETTES[opts.track] || PALETTES.mirada;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");

    try { await document.fonts.load('800 56px "Schibsted Grotesk"'); } catch {}
    const F = (w, z) => `${w} ${z}px "Schibsted Grotesk","Inter",-apple-system,sans-serif`;

    // Rich vertical gradient background
    const g = ctx.createLinearGradient(0, 0, W * 0.85, H);
    g.addColorStop(0, pal.c0);
    g.addColorStop(0.55, pal.c1);
    g.addColorStop(1, pal.c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle editorial rings (zero clutter)
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W - 110, 170, 290, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W - 110, 170, 420, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(90, H - 220, 320, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    const pad = 80;
    const maxW = W - pad * 2;
    let y = isStory ? 150 : 88;

    // Header brand lockup
    drawBrandMark(ctx, pad, y, 64);
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "alphabetic";
    ctx.font = F(800, 28);
    ctx.fillText("BIVEC Open Lab", pad + 82, y + 28);
    ctx.fillStyle = "rgba(255,250,240,0.82)";
    ctx.font = F(500, 22);
    ctx.fillText(opts.kicker || "Ciencia Abierta en Español", pad + 82, y + 58);

    y += isStory ? 135 : 108;

    // Program pill
    const pillTxt = (opts.pill || "CONSTANCIA VERIFICABLE").toUpperCase();
    ctx.font = F(700, 20);
    const pillW = Math.min(maxW, ctx.measureText(pillTxt).width + 44);
    rrect(ctx, pad, y, pillW, 46, 23);
    ctx.fillStyle = pal.badge;
    ctx.fill();
    ctx.strokeStyle = pal.badgeBd;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = pal.accent;
    ctx.fillText(pillTxt, pad + 22, y + 30);

    y += isStory ? 115 : 96;

    // Main title
    ctx.fillStyle = "#FFFFFF";
    let titleSize = isStory ? 74 : 68;
    ctx.font = F(800, titleSize);
    const titleLines = wrapLines(ctx, opts.titleLines || opts.title || "Colaboración Abierta", maxW, 3);
    for (const ln of titleLines) {
      while (ctx.measureText(ln).width > maxW && titleSize > 38) { titleSize -= 2; ctx.font = F(800, titleSize); }
      ctx.fillText(ln, pad, y);
      y += titleSize * 1.14;
    }

    y += isStory ? 34 : 22;

    // Holder name + country
    ctx.fillStyle = pal.accent;
    let nameSize = 46;
    ctx.font = F(700, nameSize);
    const nameStr = String(opts.name || "Colaborador verificado").trim();
    while (ctx.measureText(nameStr).width > maxW && nameSize > 26) { nameSize -= 2; ctx.font = F(700, nameSize); }
    ctx.fillText(nameStr, pad, y);
    y += 46;

    ctx.fillStyle = "rgba(255,250,240,0.88)";
    ctx.font = F(500, 27);
    ctx.fillText(opts.meta || `Aporte verificado · ${opts.countryName || "Español"}`, pad, y);
    y += isStory ? 74 : 52;

    // Highlight box (personal delta / summary)
    const boxH = isStory ? 235 : 190;
    rrect(ctx, pad, y, maxW, boxH, 26);
    ctx.fillStyle = "rgba(10,18,36,0.46)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.font = F(700, 22);
    ctx.fillText((opts.boxLabel || "QUÉ APORTÉ HOY").toUpperCase(), pad + 34, y + 48);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = F(700, isStory ? 34 : 30);
    const hLines = wrapLines(ctx, opts.highlight || opts.subtitle || "", maxW - 68, 3);
    let hy = y + (isStory ? 104 : 94);
    for (const ln of hLines) {
      ctx.fillText(ln, pad + 34, hy);
      hy += isStory ? 44 : 38;
    }

    y += boxH + (isStory ? 48 : 34);

    // Optional Pocket Emergency Card (high-utility viral block for /lineas-ayuda/)
    if (opts.emergencyCard) {
      const ec = opts.emergencyCard;
      const ecH = isStory ? 450 : 285;
      rrect(ctx, pad, y, maxW, ecH, 28);
      ctx.fillStyle = "#FFFDF7";
      ctx.fill();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#0F766E";
      ctx.font = F(800, 22);
      ctx.fillText(`GUARDA O COMPARTE · AYUDA GRATUITA EN ${String(ec.country || "TU PAÍS").toUpperCase()}`, pad + 36, y + 50);

      ctx.fillStyle = "#0F172A";
      let numSz = isStory ? 84 : 64;
      ctx.font = F(800, numSz);
      const numTxt = ec.number || "Emergencias locales";
      while (ctx.measureText(numTxt).width > maxW - 72 && numSz > 34) { numSz -= 2; ctx.font = F(800, numSz); }
      ctx.fillText(numTxt, pad + 36, y + (isStory ? 152 : 126));

      ctx.fillStyle = "#334155";
      ctx.font = F(600, isStory ? 30 : 25);
      const dLines = wrapLines(ctx, ec.lineName || "Línea de atención en crisis", maxW - 72, 2);
      let dy = y + (isStory ? 218 : 176);
      for (const ln of dLines) { ctx.fillText(ln, pad + 36, dy); dy += isStory ? 38 : 32; }

      ctx.fillStyle = "#475569";
      ctx.font = F(500, isStory ? 26 : 22);
      const sLines = wrapLines(ctx, ec.schedule || "", maxW - 72, 2);
      for (const ln of sLines) { ctx.fillText(ln, pad + 36, dy + 8); dy += isStory ? 34 : 28; }

      if (ec.emergency) {
        ctx.fillStyle = "#991B1B";
        ctx.font = F(700, isStory ? 26 : 22);
        ctx.fillText(`Peligro inmediato: emergencias ${ec.emergency}`, pad + 36, y + ecH - (isStory ? 54 : 36));
      }
    } else if (opts.ctaPrompt) {
      // Clean civic invitation card on 9:16 stories / 4:5 posts
      const invH = isStory ? 260 : 175;
      rrect(ctx, pad, y, maxW, invH, 24);
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.fill();
      ctx.fillStyle = pal.accent;
      ctx.font = F(700, 22);
      ctx.fillText("TÚ TAMBIÉN PUEDES PARTICIPAR (GRATIS)", pad + 34, y + 48);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = F(600, isStory ? 32 : 27);
      const cLines = wrapLines(ctx, opts.ctaPrompt, maxW - 68, 3);
      let cy = y + (isStory ? 102 : 92);
      for (const ln of cLines) { ctx.fillText(ln, pad + 34, cy); cy += isStory ? 42 : 34; }
    }

    // Footer verification bar
    const footY = H - (isStory ? 160 : 112);
    ctx.strokeStyle = "rgba(255,255,255,0.24)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pad, footY - 34); ctx.lineTo(W - pad, footY - 34); ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = F(700, 26);
    ctx.fillText("Verifica en: somosbivec.com/v", pad, footY + 10);
    ctx.fillStyle = pal.accent;
    ctx.font = F(800, 28);
    const certTxt = String(opts.cert || "");
    const cw = ctx.measureText(certTxt).width;
    ctx.fillText(certTxt, W - pad - cw, footY + 10);

    ctx.fillStyle = "rgba(255,250,240,0.72)";
    ctx.font = F(400, 21);
    ctx.fillText(opts.footnote || "Contribución abierta sobre casos ficticios · BIVEC Open Lab", pad, footY + 50);

    return c;
  }

  async function download(opts) {
    if (opts.fmt === "wide" && typeof opts.fallbackWide === "function") {
      return opts.fallbackWide();
    }
    const canvas = await renderVertical(opts);
    const suffix = opts.fmt === "9x16" ? "-9x16" : "-4x5";
    const base = String(opts.fileBase || "bivec-constancia").replace(/\.png$/i, "");
    const fileName = `${base}${suffix}.png`;
    const blob = await new Promise(r => canvas.toBlob(r, "image/png"));
    const file = new File([blob], fileName, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: opts.shareTitle || opts.title || "BIVEC Open Lab", text: opts.shareText || "" });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  global.BivecShareCard = { buttons, download, renderVertical };
})(typeof window !== "undefined" ? window : globalThis);

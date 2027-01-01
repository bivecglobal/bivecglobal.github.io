/**
 * BIVEC Open Lab — 0-PII Profile PNG Card & Private #hash Comparator (ES, EN, PT-BR, FR)
 * Strict non-clinical allowlist: ONLY bf120, ipip50, riasec, swls, who5.
 * Zero server storage: comparison scores travel exclusively inside location.hash (#cmp=),
 * which browsers never transmit in HTTP requests.
 */
(function (global) {
  "use strict";

  var ALLOWED = {
    bf120: { dims: 5, min: 0, max: 100, mode: "radar" },
    ipip50: { dims: 5, min: 0, max: 100, mode: "radar" },
    riasec: { dims: 6, min: 0, max: 100, mode: "radar" },
    swls: { dims: 1, min: 5, max: 35, mode: "single" },
    who5: { dims: 1, min: 0, max: 100, mode: "single" }
  };

  var I18N = {
    es: {
      badge: "0-PII · 100 % en tu navegador",
      shareTitle: "Comparte o compara tu resultado",
      shareSub: "Descarga una tarjeta visual PNG lista para redes o genera un enlace privado para compararte con un amigo o pareja sin guardar datos.",
      btnPng: "Descargar tarjeta PNG",
      btnStoryPng: "Story 9:16 PNG",
      btnCompare: "Comparar con un amigo o pareja",
      btnComparePng: "Descargar imagen comparativa (PNG)",
      nickLabel: "Tu nombre o apodo corto (opcional, máximo 18 caracteres):",
      nickPh: "Ej. Alex",
      defaultPeer: "Tu contacto",
      you: "Tú",
      btnCopyLink: "Copiar enlace comparador",
      btnWhatsApp: "Enviar por WhatsApp",
      privacyNote: "Tus puntajes viajan únicamente dentro del enlace (#cmp). Ningún servidor los guarda ni los ve.",
      copied: "Enlace comparador copiado. Envíalo por WhatsApp o chat.",
      pngSaved: "Tarjeta PNG lista.",
      pngFail: "No se pudo generar la imagen en este navegador.",
      incomingTitle: "{name} te compartió su perfil para compararlo contigo",
      incomingBody: "Sus puntajes viajan solo dentro de este enlace (100 % privado, 0 datos en servidores). Responde el test abajo para ver su gráfico comparativo al instante.",
      dismiss: "Quitar",
      cmpTitle: "Comparación privada: {you} vs. {peer}",
      cmpSub: "Gráfico generado localmente en tu dispositivo a partir del enlace #cmp.",
      affinityLbl: "Afinidad general",
      closest: "Mayor coincidencia: {dim} ({you} vs. {peer})",
      diff: "Mayor contraste complementario: {dim} ({you} vs. {peer})",
      singleClose: "Puntajes muy cercanos ({delta} puntos de diferencia).",
      singleDiff: "Diferencia actual de {delta} puntos entre ambos perfiles.",
      waText: "Acabo de hacer {title} en BIVEC Open Lab. Hazlo tú también en este enlace privado y mira en qué coincidimos: {url}",
      cardFooter: "somosbivec.com · 100 % privado en navegador (0-PII)",
      cardEyebrow: "PERFIL VISUAL · BIVEC OPEN LAB",
      cardCmpEyebrow: "COMPARACIÓN PRIVADA · BIVEC OPEN LAB",
      pointsUnit: "pts"
    },
    en: {
      badge: "0-PII · 100% browser-local",
      shareTitle: "Share or compare your profile",
      shareSub: "Download a clean PNG profile card or create a private link to compare scores with a friend or partner with zero server storage.",
      btnPng: "Download PNG card",
      btnStoryPng: "9:16 Story PNG",
      btnCompare: "Compare with a friend or partner",
      btnComparePng: "Download comparison card (PNG)",
      nickLabel: "Your first name or nickname (optional, max 18 chars):",
      nickPh: "e.g. Alex",
      defaultPeer: "Your friend",
      you: "You",
      btnCopyLink: "Copy comparison link",
      btnWhatsApp: "Share on WhatsApp",
      privacyNote: "Scores travel strictly inside the link fragment (#cmp). No server ever receives or stores them.",
      copied: "Comparison link copied. Send it via WhatsApp or chat.",
      pngSaved: "PNG card ready.",
      pngFail: "Could not generate PNG in this browser.",
      incomingTitle: "{name} shared their profile to compare with yours",
      incomingBody: "Their scores live only inside this link (100% private, zero server storage). Complete the test below to see your side-by-side chart immediately.",
      dismiss: "Dismiss",
      cmpTitle: "Private comparison: {you} vs. {peer}",
      cmpSub: "Generated 100% locally in your browser from the #cmp link.",
      affinityLbl: "Overall affinity",
      closest: "Closest match: {dim} ({you} vs. {peer})",
      diff: "Biggest complementary difference: {dim} ({you} vs. {peer})",
      singleClose: "Very close scores ({delta}-point difference).",
      singleDiff: "Current difference of {delta} points between both profiles.",
      waText: "I just took the {title} on BIVEC Open Lab. Take it via this private link to compare our profiles side by side: {url}",
      cardFooter: "somosbivec.com · 100% browser-local (0-PII)",
      cardEyebrow: "PROFILE CARD · BIVEC OPEN LAB",
      cardCmpEyebrow: "PRIVATE COMPARISON · BIVEC OPEN LAB",
      pointsUnit: "pts"
    },
    pt: {
      badge: "0-PII · 100% no seu navegador",
      shareTitle: "Compartilhe ou compare seu perfil",
      shareSub: "Baixe um cartão visual em PNG pronto para redes ou gere um link privado para comparar resultados com um amigo ou parceiro sem salvar dados.",
      btnPng: "Baixar cartão PNG",
      btnStoryPng: "Story 9:16 PNG",
      btnCompare: "Comparar com um amigo ou parceiro",
      btnComparePng: "Baixar imagem comparativa (PNG)",
      nickLabel: "Seu primeiro nome ou apelido (opcional, até 18 caracteres):",
      nickPh: "Ex. Alex",
      defaultPeer: "Seu contato",
      you: "Você",
      btnCopyLink: "Copiar link comparador",
      btnWhatsApp: "Enviar no WhatsApp",
      privacyNote: "Suas pontuações viajam apenas dentro do link (#cmp). Nenhum servidor recebe ou armazena esses dados.",
      copied: "Link comparador copiado. Envie pelo WhatsApp ou chat.",
      pngSaved: "Cartão PNG pronto.",
      pngFail: "Não foi possível gerar a imagem neste navegador.",
      incomingTitle: "{name} compartilhou o perfil para comparar com o seu",
      incomingBody: "Os resultados viajam somente neste link (100% privado, zero dados em servidores). Responda o teste abaixo para ver o gráfico comparativo na hora.",
      dismiss: "Remover",
      cmpTitle: "Comparação privada: {you} vs. {peer}",
      cmpSub: "Gráfico gerado localmente no seu dispositivo a partir do link #cmp.",
      affinityLbl: "Afinidade geral",
      closest: "Maior sintonia: {dim} ({you} vs. {peer})",
      diff: "Maior diferença complementar: {dim} ({you} vs. {peer})",
      singleClose: "Pontuações muito próximas ({delta} pontos de diferença).",
      singleDiff: "Diferença atual de {delta} pontos entre os dois perfis.",
      waText: "Acabei de fazer {title} no BIVEC Open Lab. Responda por este link privado para comparar nossos perfis lado a lado: {url}",
      cardFooter: "somosbivec.com · 100% local no navegador (0-PII)",
      cardEyebrow: "CARTÃO DE PERFIL · BIVEC OPEN LAB",
      cardCmpEyebrow: "COMPARAÇÃO PRIVADA · BIVEC OPEN LAB",
      pointsUnit: "pts"
    },
    fr: {
      badge: "0-PII · 100 % dans le navigateur",
      shareTitle: "Partager ou comparer votre profil",
      shareSub: "Téléchargez une carte visuelle PNG ou créez un lien privé pour comparer vos résultats avec un proche sans aucune donnée enregistrée sur serveur.",
      btnPng: "Télécharger la carte PNG",
      btnStoryPng: "Story 9:16 PNG",
      btnCompare: "Comparer avec un ami ou proche",
      btnComparePng: "Télécharger l'image comparative (PNG)",
      nickLabel: "Votre prénom ou pseudo (facultatif, 18 car. max.) :",
      nickPh: "Ex. Alex",
      defaultPeer: "Votre proche",
      you: "Vous",
      btnCopyLink: "Copier le lien comparateur",
      btnWhatsApp: "Partager sur WhatsApp",
      privacyNote: "Vos scores voyagent uniquement dans le fragment du lien (#cmp). Aucun serveur ne les reçoit ni ne les stocke.",
      copied: "Lien comparateur copié. Envoyez-le par WhatsApp ou message.",
      pngSaved: "Carte PNG prête.",
      pngFail: "Impossible de générer l'image dans ce navigateur.",
      incomingTitle: "{name} a partagé son profil pour le comparer au vôtre",
      incomingBody: "Ses scores résident uniquement dans ce lien (100 % privé, zéro serveur). Répondez au test ci-dessous pour voir votre graphique comparatif.",
      dismiss: "Masquer",
      cmpTitle: "Comparaison privée : {you} vs {peer}",
      cmpSub: "Graphique calculé localement sur votre appareil depuis le lien #cmp.",
      affinityLbl: "Affinité globale",
      closest: "Point le plus proche : {dim} ({you} vs {peer})",
      diff: "Différence complémentaire : {dim} ({you} vs {peer})",
      singleClose: "Scores très proches ({delta} points d'écart).",
      singleDiff: "Écart actuel de {delta} points entre les deux profils.",
      waText: "Je viens de passer {title} sur BIVEC Open Lab. Passez-le via ce lien privé pour comparer nos profils côte à côte : {url}",
      cardFooter: "somosbivec.com · 100 % local dans le navigateur (0-PII)",
      cardEyebrow: "CARTE DE PROFIL · BIVEC OPEN LAB",
      cardCmpEyebrow: "COMPARAISON PRIVÉE · BIVEC OPEN LAB",
      pointsUnit: "pts"
    }
  };

  function getLang(lang) {
    var k = String(lang || (global.document && global.document.documentElement.lang) || "es").slice(0, 2).toLowerCase();
    return I18N[k] ? k : "es";
  }

  function tr(lang, key, vars) {
    var dict = I18N[getLang(lang)] || I18N.es;
    var s = dict[key] || I18N.es[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return s;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanNick(raw) {
    return String(raw || "")
      .replace(/[<>"'`\\/\r\n\t]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 18);
  }

  function toB64Url(str) {
    var bytes;
    if (typeof TextEncoder !== "undefined") {
      bytes = new TextEncoder().encode(str);
    } else {
      var utf8 = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(utf8.length);
      for (var i = 0; i < utf8.length; i++) bytes[i] = utf8.charCodeAt(i);
    }
    var bin = "";
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    var b64 = (typeof btoa === "function") ? btoa(bin) : Buffer.from(bytes).toString("base64");
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromB64Url(token) {
    if (!token || !/^[A-Za-z0-9_-]{4,512}$/.test(token)) return null;
    var b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = (typeof atob === "function") ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }

  function isAllowedTest(testKey) {
    return Boolean(testKey && Object.prototype.hasOwnProperty.call(ALLOWED, testKey));
  }

  function encodePayload(testKey, scores, nick) {
    if (!isAllowedTest(testKey)) return null;
    var spec = ALLOWED[testKey];
    if (!Array.isArray(scores) || scores.length !== spec.dims) return null;
    var cleanScores = [];
    for (var i = 0; i < scores.length; i++) {
      var v = Number(scores[i]);
      if (!isFinite(v)) return null;
      v = Math.round(Math.max(spec.min, Math.min(spec.max, v)));
      cleanScores.push(v);
    }
    var payload = { v: 1, t: testKey, s: cleanScores };
    var n = cleanNick(nick);
    if (n) payload.n = n;
    return toB64Url(JSON.stringify(payload));
  }

  function decodeHash(hashStr, expectedTest) {
    if (!isAllowedTest(expectedTest)) return null;
    var m = String(hashStr || "").match(/(?:^|[#&])cmp=([A-Za-z0-9_-]+)/);
    if (!m) return null;
    try {
      var raw = fromB64Url(m[1]);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || obj.v !== 1 || obj.t !== expectedTest) return null;
      var spec = ALLOWED[expectedTest];
      if (!Array.isArray(obj.s) || obj.s.length !== spec.dims) return null;
      var s = [];
      for (var i = 0; i < spec.dims; i++) {
        var v = Number(obj.s[i]);
        if (!isFinite(v) || v < spec.min || v > spec.max) return null;
        s.push(Math.round(v));
      }
      return {
        t: expectedTest,
        n: cleanNick(obj.n || ""),
        s: s
      };
    } catch (e) {
      return null;
    }
  }

  function buildShareUrl(testKey, scores, nick, baseUrl) {
    var tok = encodePayload(testKey, scores, nick);
    if (!tok) return null;
    var base = baseUrl || (global.location ? (global.location.origin + global.location.pathname) : "https://somosbivec.com/");
    return base.split("#")[0].split("?")[0] + "#cmp=" + tok;
  }

  function computeComparison(testKey, myScores, peerScores, labels) {
    if (!isAllowedTest(testKey)) return null;
    var spec = ALLOWED[testKey];
    var span = Math.max(1, spec.max - spec.min);
    var diffs = [];
    var sumAbs = 0;
    for (var i = 0; i < spec.dims; i++) {
      var a = Number(myScores[i]);
      var b = Number(peerScores[i]);
      var d = Math.abs(a - b);
      sumAbs += d / span;
      diffs.push({ i: i, label: (labels && labels[i]) || ("D" + (i + 1)), a: Math.round(a), b: Math.round(b), d: Math.round(d) });
    }
    var meanNormDiff = sumAbs / spec.dims;
    var affinity = Math.round(Math.max(0, Math.min(100, (1 - meanNormDiff) * 100)));
    var byClose = diffs.slice().sort(function (x, y) { return x.d - y.d; });
    var byFar = diffs.slice().sort(function (x, y) { return y.d - x.d; });
    return {
      affinity: affinity,
      diffs: diffs,
      closest: byClose[0],
      farthest: byFar[0]
    };
  }

  function buildRadarSvg(labels, myScores, peerScores, myName, peerName) {
    var n = myScores.length;
    var W = 360, H = 270, cx = 180, cy = 138, R = 76;
    function pt(idx, frac) {
      var ang = (-Math.PI / 2) + (idx * 2 * Math.PI / n);
      return { x: cx + Math.cos(ang) * R * frac, y: cy + Math.sin(ang) * R * frac };
    }
    var rings = [0.25, 0.5, 0.75, 1.0].map(function (f) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var p = pt(i, f);
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
      }
      return '<polygon points="' + pts.join(" ") + '" fill="none" stroke="#CBD5E1" stroke-width="1"/>';
    }).join("");

    var axes = "";
    var lbls = "";
    for (var i = 0; i < n; i++) {
      var outer = pt(i, 1.0);
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + outer.x.toFixed(1) + '" y2="' + outer.y.toFixed(1) + '" stroke="#CBD5E1" stroke-width="1"/>';
      var lp = pt(i, 1.24);
      var anchor = lp.x < cx - 14 ? "end" : (lp.x > cx + 14 ? "start" : "middle");
      var clean = String(labels[i] || "").split("(")[0].split("/")[0].trim();
      var parts = clean.split(/\s+/);
      var line1 = clean, line2 = "";
      if (clean.length > 14 && parts.length >= 2) {
        line1 = parts[0];
        line2 = parts.slice(1).join(" ");
        if (line2.length > 15) line2 = line2.slice(0, 14) + "…";
      } else if (clean.length > 16) {
        line1 = clean.slice(0, 15) + "…";
      }
      var yBase = line2 ? (lp.y - 2) : (lp.y + 4);
      lbls += '<text x="' + lp.x.toFixed(1) + '" y="' + yBase.toFixed(1) + '" text-anchor="' + anchor + '" font-size="11" font-weight="600" fill="currentColor">'
        + esc(line1)
        + (line2 ? '<tspan x="' + lp.x.toFixed(1) + '" dy="13">' + esc(line2) + '</tspan>' : '')
        + '</text>';
    }

    function poly(vals, fill, stroke) {
      var pts = [];
      var dots = "";
      for (var k = 0; k < n; k++) {
        var p = pt(k, Math.max(0.08, Math.min(1, Number(vals[k]) / 100)));
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
        dots += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.6" fill="' + stroke + '" stroke="#FFFFFF" stroke-width="1.2"/>';
      }
      return '<polygon points="' + pts.join(" ") + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>' + dots;
    }

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="320" height="240" role="img" aria-label="' + esc(myName + " vs " + peerName) + '" style="max-width:100%;height:auto;color:#334155;">'
      + rings + axes
      + poly(peerScores, "rgba(15, 118, 110, 0.22)", "#0F766E")
      + poly(myScores, "rgba(20, 43, 71, 0.18)", "#142B47")
      + lbls
      + "</svg>";
  }

  function rrect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawBrand(ctx, x, y) {
    rrect(ctx, x, y, 48, 48, 11);
    ctx.fillStyle = "#142B47";
    ctx.fill();
    ctx.fillStyle = "#FAF9F6";
    ctx.font = "800 28px Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText("B", x + 14, y + 32);
    ctx.fillStyle = "#14B8A6";
    rrect(ctx, x + 10, y + 37, 28, 4, 2);
    ctx.fill();
    ctx.fillStyle = "#0F172A";
    ctx.font = "800 28px Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText("BIVEC", x + 62, y + 32);
    ctx.fillStyle = "#0F766E";
    ctx.font = "600 28px Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText("Open Lab", x + 162, y + 32);
  }

  function wrapCanvas(ctx, text, maxW, maxLines) {
    var words = String(text || "").trim().split(/\s+/).filter(Boolean);
    var lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + " " + words[i] : words[i];
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = words[i];
        if (maxLines && lines.length >= maxLines - 1) break;
      }
    }
    if (cur) lines.push(cur);
    return maxLines ? lines.slice(0, maxLines) : lines;
  }

  function renderSinglePngCanvas(cfg) {
    var lang = getLang(cfg.lang);
    var spec = ALLOWED[cfg.testKey];
    var W = 1080, H = 1350, pad = 74;
    var cv = global.document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");

    // Clean editorial white/slate background
    g.fillStyle = "#F8FAFC";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#142B47";
    g.fillRect(0, 0, W, 18);

    // Header
    drawBrand(g, pad, 70);
    g.font = "700 20px Inter, -apple-system, sans-serif";
    var badgeTxt = tr(lang, "badge");
    var bw = g.measureText(badgeTxt).width + 36;
    g.fillStyle = "#ECFDF5";
    rrect(g, W - pad - bw, 74, bw, 42, 21);
    g.fill();
    g.strokeStyle = "#A7F3D0";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#065F46";
    g.fillText(badgeTxt, W - pad - bw + 18, 102);

    // Title block
    g.fillStyle = "#0F766E";
    g.font = "700 22px Inter, -apple-system, sans-serif";
    g.fillText(tr(lang, "cardEyebrow"), pad, 182);

    g.fillStyle = "#0F172A";
    g.font = "800 50px Inter, -apple-system, sans-serif";
    var titleLines = wrapCanvas(g, cfg.title || "BIVEC Profile", W - pad * 2, 2);
    var ty = 244;
    titleLines.forEach(function (ln) { g.fillText(ln, pad, ty); ty += 58; });

    if (cfg.primaryMetric) {
      g.fillStyle = "#142B47";
      g.font = "700 32px Inter, -apple-system, sans-serif";
      g.fillText(String(cfg.primaryMetric) + (cfg.primaryBand ? "  ·  " + cfg.primaryBand : ""), pad, ty + 8);
      ty += 48;
    }

    // Main white card
    var cardY = Math.max(338, ty + 14);
    var cardH = 770;
    g.fillStyle = "#FFFFFF";
    rrect(g, pad, cardY, W - pad * 2, cardH, 28);
    g.fill();
    g.strokeStyle = "#E2E8F0";
    g.lineWidth = 2;
    g.stroke();

    var inX = pad + 48;
    var inW = W - pad * 2 - 96;

    if (spec.mode === "radar") {
      var n = cfg.scores.length;
      var stepY = Math.min(114, Math.floor((cardH - 96) / n));
      var by = cardY + 72;
      for (var i = 0; i < n; i++) {
        var val = Math.round(cfg.scores[i]);
        var lbl = String(cfg.labels[i] || "");
        var sub = (cfg.bands && cfg.bands[i]) ? (" · " + cfg.bands[i]) : "";
        g.fillStyle = "#0F172A";
        g.font = "700 28px Inter, -apple-system, sans-serif";
        g.fillText(lbl, inX, by);
        var valTxt = val + "%" + sub;
        g.fillStyle = "#0F766E";
        g.font = "800 28px Inter, -apple-system, sans-serif";
        g.fillText(valTxt, inX + inW - g.measureText(valTxt).width, by);

        g.fillStyle = "#E2E8F0";
        rrect(g, inX, by + 18, inW, 24, 12);
        g.fill();
        g.fillStyle = (i % 2 === 0) ? "#0F766E" : "#142B47";
        rrect(g, inX, by + 18, Math.max(24, Math.round(inW * (val / 100))), 24, 12);
        g.fill();
        by += stepY;
      }
    } else {
      // Single-dimension gauge card (SWLS / WHO-5)
      var rawVal = Math.round(cfg.scores[0]);
      var pct = Math.round(((rawVal - spec.min) / Math.max(1, spec.max - spec.min)) * 100);
      g.fillStyle = "#0F766E";
      g.font = "800 128px Inter, -apple-system, sans-serif";
      var bigTxt = cfg.testKey === "swls" ? (rawVal + " / 35") : (rawVal + " / 100");
      g.fillText(bigTxt, inX, cardY + 210);

      g.fillStyle = "#142B47";
      g.font = "700 38px Inter, -apple-system, sans-serif";
      g.fillText(cfg.primaryBand || "", inX, cardY + 286);

      g.fillStyle = "#E2E8F0";
      rrect(g, inX, cardY + 344, inW, 38, 19);
      g.fill();
      g.fillStyle = "#0F766E";
      rrect(g, inX, cardY + 344, Math.max(38, Math.round(inW * (pct / 100))), 38, 19);
      g.fill();

      g.fillStyle = "#475569";
      g.font = "500 28px Inter, -apple-system, sans-serif";
      var descLines = wrapCanvas(g, cfg.subtitle || "", inW, 5);
      var dy = cardY + 455;
      descLines.forEach(function (ln) { g.fillText(ln, inX, dy); dy += 42; });
    }

    // Norm / citation strip inside bottom of card
    if (cfg.normNote) {
      g.fillStyle = "#64748B";
      g.font = "500 22px Inter, -apple-system, sans-serif";
      var nLines = wrapCanvas(g, cfg.normNote, inW, 2);
      var ny = cardY + cardH - 58;
      nLines.forEach(function (ln) { g.fillText(ln, inX, ny); ny += 30; });
    }

    // Footer
    var fy = H - 110;
    g.strokeStyle = "#CBD5E1";
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(pad, fy - 24); g.lineTo(W - pad, fy - 24); g.stroke();
    g.fillStyle = "#142B47";
    g.font = "700 25px Inter, -apple-system, sans-serif";
    g.fillText(tr(lang, "cardFooter"), pad, fy + 26);
    return cv;
  }


  function renderStoryPngCanvas(cfg) {
    var base = renderSinglePngCanvas(cfg);
    var W = 1080, H = 1920;
    var cv = global.document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");
    var grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0F2238");
    grad.addColorStop(1, "#0D4A4B");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    var pad = 42, cw = W - pad * 2, ch = Math.round(cw * (base.height / base.width));
    var cy = Math.round((H - ch) / 2);
    g.save();
    rrect(g, pad, cy, cw, ch, 34);
    g.clip();
    g.drawImage(base, pad, cy, cw, ch);
    g.restore();
    g.strokeStyle = "rgba(94,234,212,0.55)";
    g.lineWidth = 3;
    rrect(g, pad, cy, cw, ch, 34);
    g.stroke();
    g.fillStyle = "#E2E8F0";
    g.font = "700 28px Inter, -apple-system, sans-serif";
    var topTxt = "BIVEC Open Lab · 0-PII";
    g.fillText(topTxt, Math.round((W - g.measureText(topTxt).width) / 2), cy - 48);
    g.fillStyle = "#5EEAD4";
    g.font = "700 30px Inter, -apple-system, sans-serif";
    var botTxt = "somosbivec.com";
    g.fillText(botTxt, Math.round((W - g.measureText(botTxt).width) / 2), cy + ch + 74);
    return cv;
  }

  function renderComparePngCanvas(cfg, peer, cmp) {
    var lang = getLang(cfg.lang);
    var spec = ALLOWED[cfg.testKey];
    var W = 1080, H = 1350, pad = 74;
    var cv = global.document.createElement("canvas");
    cv.width = W; cv.height = H;
    var g = cv.getContext("2d");

    g.fillStyle = "#F8FAFC";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#0F766E";
    g.fillRect(0, 0, W, 18);

    drawBrand(g, pad, 68);
    var peerLbl = peer.n || tr(lang, "defaultPeer");
    var youLbl = tr(lang, "you");

    g.fillStyle = "#0F766E";
    g.font = "700 22px Inter, -apple-system, sans-serif";
    g.fillText(tr(lang, "cardCmpEyebrow"), pad, 174);

    g.fillStyle = "#0F172A";
    g.font = "800 46px Inter, -apple-system, sans-serif";
    g.fillText(tr(lang, "cmpTitle", { you: youLbl, peer: peerLbl }), pad, 234);

    g.fillStyle = "#475569";
    g.font = "600 28px Inter, -apple-system, sans-serif";
    g.fillText(cfg.title + "  ·  " + tr(lang, "affinityLbl") + ": " + cmp.affinity + "%", pad, 286);

    var cardY = 326, cardH = 820;
    g.fillStyle = "#FFFFFF";
    rrect(g, pad, cardY, W - pad * 2, cardH, 28);
    g.fill();
    g.strokeStyle = "#99F6E4";
    g.lineWidth = 2.5;
    g.stroke();

    // Legend
    var lx = pad + 48, ly = cardY + 54;
    g.fillStyle = "#142B47";
    g.beginPath(); g.arc(lx + 10, ly - 8, 10, 0, Math.PI * 2); g.fill();
    g.font = "700 26px Inter, -apple-system, sans-serif";
    g.fillText(youLbl, lx + 30, ly);

    var pOff = lx + 170;
    g.fillStyle = "#0F766E";
    g.beginPath(); g.arc(pOff + 10, ly - 8, 10, 0, Math.PI * 2); g.fill();
    g.fillText(peerLbl, pOff + 30, ly);

    var inX = pad + 48, inW = W - pad * 2 - 96;
    if (spec.mode === "radar") {
      // Draw Radar at top of card
      var n = cfg.scores.length;
      var cx = W / 2, cy = cardY + 260, R = 152;
      function pt(idx, frac) {
        var ang = (-Math.PI / 2) + (idx * 2 * Math.PI / n);
        return { x: cx + Math.cos(ang) * R * frac, y: cy + Math.sin(ang) * R * frac };
      }
      [0.25, 0.5, 0.75, 1.0].forEach(function (f) {
        g.beginPath();
        for (var i = 0; i < n; i++) {
          var p = pt(i, f);
          if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
        }
        g.closePath();
        g.strokeStyle = "#CBD5E1"; g.lineWidth = 2; g.stroke();
      });
      function drawPoly(vals, fill, stroke) {
        g.beginPath();
        for (var k = 0; k < n; k++) {
          var p = pt(k, Math.max(0.08, Math.min(1, vals[k] / 100)));
          if (k === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
        }
        g.closePath();
        g.fillStyle = fill; g.fill();
        g.strokeStyle = stroke; g.lineWidth = 4; g.stroke();
      }
      drawPoly(peer.s, "rgba(15, 118, 110, 0.22)", "#0F766E");
      drawPoly(cfg.scores, "rgba(20, 43, 71, 0.18)", "#142B47");

      // Labels around radar
      g.fillStyle = "#334155";
      g.font = "700 22px Inter, -apple-system, sans-serif";
      for (var j = 0; j < n; j++) {
        var lp = pt(j, 1.24);
        var sl = String(cfg.labels[j] || "").split("(")[0].trim();
        var tw = g.measureText(sl).width;
        g.fillText(sl, lp.x - tw / 2, lp.y + 8);
      }

      // Summary bars below radar
      var by = cardY + 492;
      var step = Math.min(54, Math.floor(300 / n));
      for (var r = 0; r < n; r++) {
        var d = cmp.diffs[r];
        g.fillStyle = "#0F172A";
        g.font = "700 22px Inter, -apple-system, sans-serif";
        g.fillText(d.label, inX, by);
        var txt = d.a + "%  vs.  " + d.b + "%";
        g.fillStyle = "#475569";
        g.fillText(txt, inX + inW - g.measureText(txt).width, by);
        g.fillStyle = "#E2E8F0";
        rrect(g, inX, by + 10, inW, 10, 5); g.fill();
        g.fillStyle = "#142B47";
        rrect(g, inX, by + 10, Math.max(12, Math.round(inW * (d.a / 100))), 10, 5); g.fill();
        g.fillStyle = "#E2E8F0";
        rrect(g, inX, by + 23, inW, 10, 5); g.fill();
        g.fillStyle = "#0F766E";
        rrect(g, inX, by + 23, Math.max(12, Math.round(inW * (d.b / 100))), 10, 5); g.fill();
        by += step;
      }
    } else {
      var span = Math.max(1, spec.max - spec.min);
      var aVal = Math.round(cfg.scores[0]), bVal = Math.round(peer.s[0]);
      var aPct = Math.round(((aVal - spec.min) / span) * 100);
      var bPct = Math.round(((bVal - spec.min) / span) * 100);
      var unit = cfg.testKey === "swls" ? " / 35" : " / 100";

      g.fillStyle = "#142B47";
      g.font = "700 32px Inter, -apple-system, sans-serif";
      g.fillText(youLbl + ": " + aVal + unit, inX, cardY + 210);
      g.fillStyle = "#E2E8F0";
      rrect(g, inX, cardY + 236, inW, 38, 19); g.fill();
      g.fillStyle = "#142B47";
      rrect(g, inX, cardY + 236, Math.max(38, Math.round(inW * (aPct / 100))), 38, 19); g.fill();

      g.fillStyle = "#0F766E";
      g.font = "700 32px Inter, -apple-system, sans-serif";
      g.fillText(peerLbl + ": " + bVal + unit, inX, cardY + 370);
      g.fillStyle = "#E2E8F0";
      rrect(g, inX, cardY + 396, inW, 38, 19); g.fill();
      g.fillStyle = "#0F766E";
      rrect(g, inX, cardY + 396, Math.max(38, Math.round(inW * (bPct / 100))), 38, 19); g.fill();

      g.fillStyle = "#0F172A";
      g.font = "800 54px Inter, -apple-system, sans-serif";
      g.fillText(tr(lang, "affinityLbl") + ": " + cmp.affinity + "%", inX, cardY + 560);
    }

    var fy = H - 106;
    g.strokeStyle = "#CBD5E1"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(pad, fy - 24); g.lineTo(W - pad, fy - 24); g.stroke();
    g.fillStyle = "#142B47";
    g.font = "700 25px Inter, -apple-system, sans-serif";
    g.fillText(tr(lang, "cardFooter"), pad, fy + 26);
    return cv;
  }

  function exportCanvasPng(cv, fileName, title, statusEl, lang) {
    try {
      cv.toBlob(function (blob) {
        if (!blob) {
          if (statusEl) statusEl.textContent = tr(lang, "pngFail");
          return;
        }
        try {
          var file = new File([blob], fileName, { type: "image/png" });
          if (/Android|iP(hone|ad|od)/i.test(navigator.userAgent || "") && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: title || "BIVEC Open Lab" }).then(function () {
              if (statusEl) statusEl.textContent = tr(lang, "pngSaved");
            }).catch(function () {
              triggerDownload(blob, fileName, statusEl, lang);
            });
            return;
          }
        } catch (e) {}
        triggerDownload(blob, fileName, statusEl, lang);
      }, "image/png");
    } catch (e) {
      if (statusEl) statusEl.textContent = tr(lang, "pngFail");
    }
  }

  function triggerDownload(blob, fileName, statusEl, lang) {
    var url = URL.createObjectURL(blob);
    var a = global.document.createElement("a");
    a.href = url;
    a.download = fileName;
    global.document.body.appendChild(a);
    a.click();
    a.remove();
    if (statusEl) statusEl.textContent = tr(lang, "pngSaved");
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 5000);
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    try {
      var ta = global.document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0;";
      global.document.body.appendChild(ta);
      ta.select();
      var ok = global.document.execCommand("copy");
      ta.remove();
      done(Boolean(ok));
    } catch (e) {
      done(false);
    }
  }

  var SVG_DL = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  var SVG_CMP = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
  var SVG_LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  function mountIncomingBanner(container, testKey, lang) {
    if (!container || !isAllowedTest(testKey) || !global.location) return null;
    var peer = decodeHash(global.location.hash, testKey);
    if (!peer) return null;
    var l = getLang(lang);
    var prev = container.querySelector(".bpc-banner");
    if (prev) prev.remove();
    var div = global.document.createElement("div");
    div.className = "bpc-banner";
    div.setAttribute("role", "region");
    div.innerHTML = '<div class="bpc-banner-body">'
      + '<strong>' + esc(tr(l, "incomingTitle", { name: peer.n || tr(l, "defaultPeer") })) + '</strong>'
      + '<span>' + esc(tr(l, "incomingBody")) + '</span>'
      + '</div>'
      + '<button type="button" class="bpc-banner-close">' + esc(tr(l, "dismiss")) + '</button>';
    div.querySelector(".bpc-banner-close").addEventListener("click", function () {
      div.remove();
      try {
        if (history && history.replaceState) {
          history.replaceState(null, "", global.location.pathname + global.location.search);
        }
      } catch (e) {}
    });
    container.insertBefore(div, container.firstChild);
    return peer;
  }

  function mountResultWidget(container, cfg) {
    if (!container || !cfg || !isAllowedTest(cfg.testKey) || cfg.hideIfApply) return null;
    var l = getLang(cfg.lang);
    var spec = ALLOWED[cfg.testKey];
    var peer = global.location ? decodeHash(global.location.hash, cfg.testKey) : null;

    var old = container.querySelector(".bpc-wrap");
    if (old) old.remove();

    var wrap = global.document.createElement("section");
    wrap.className = "bpc-wrap no-print";
    wrap.setAttribute("aria-label", tr(l, "shareTitle"));

    var html = "";

    // 1. Live Comparison Card if incoming #cmp= peer exists
    var cmp = null;
    if (peer) {
      cmp = computeComparison(cfg.testKey, cfg.scores, peer.s, cfg.labels);
      var youLbl = tr(l, "you");
      var peerLbl = peer.n || tr(l, "defaultPeer");
      var unit = spec.mode === "radar" ? "%" : (" " + tr(l, "pointsUnit"));
      var insightHtml = "";
      if (spec.mode === "radar") {
        insightHtml = '<ul class="bpc-insights">'
          + '<li>' + esc(tr(l, "closest", { dim: cmp.closest.label, you: cmp.closest.a + unit, peer: cmp.closest.b + unit })) + '</li>'
          + '<li>' + esc(tr(l, "diff", { dim: cmp.farthest.label, you: cmp.farthest.a + unit, peer: cmp.farthest.b + unit })) + '</li>'
          + '</ul>';
      } else {
        var delta = Math.abs(Math.round(cfg.scores[0]) - Math.round(peer.s[0]));
        insightHtml = '<p class="bpc-sub" style="margin:0;">' + esc(tr(l, delta <= 4 ? "singleClose" : "singleDiff", { delta: delta })) + '</p>';
      }

      var barsHtml = '<div class="bpc-cmp-bars">' + cmp.diffs.map(function (d) {
        var span = Math.max(1, spec.max - spec.min);
        var pa = Math.round(((d.a - spec.min) / span) * 100);
        var pb = Math.round(((d.b - spec.min) / span) * 100);
        return '<div class="bpc-bar-row">'
          + '<div class="bpc-bar-head"><strong>' + esc(d.label) + '</strong><span>' + esc(youLbl) + ': ' + d.a + unit + ' · ' + esc(peerLbl) + ': ' + d.b + unit + '</span></div>'
          + '<div class="bpc-dual-tracks">'
          + '<div class="bpc-bar-track"><div class="bpc-bar-fill bpc-bar-fill--you" style="width:' + Math.max(4, pa) + '%"></div></div>'
          + '<div class="bpc-bar-track"><div class="bpc-bar-fill bpc-bar-fill--peer" style="width:' + Math.max(4, pb) + '%"></div></div>'
          + '</div></div>';
      }).join("") + '</div>';

      html += '<div class="bpc-card bpc-card--compare">'
        + '<div class="bpc-head"><div><h3 class="bpc-title">' + esc(tr(l, "cmpTitle", { you: youLbl, peer: peerLbl })) + '</h3><p class="bpc-sub">' + esc(tr(l, "cmpSub")) + '</p></div>'
        + '<span class="bpc-pill">' + SVG_LOCK + esc(tr(l, "badge")) + '</span></div>'
        + '<div class="bpc-cmp-grid' + (spec.mode === "single" ? " bpc-cmp-grid--single" : "") + '">'
        + (spec.mode === "radar"
            ? '<div class="bpc-radar-box"><div class="bpc-legend"><span class="bpc-leg-item"><i class="bpc-leg-dot bpc-leg-dot--you"></i>' + esc(youLbl) + '</span><span class="bpc-leg-item"><i class="bpc-leg-dot bpc-leg-dot--peer"></i>' + esc(peerLbl) + '</span></div>' + buildRadarSvg(cfg.labels, cfg.scores, peer.s, youLbl, peerLbl) + '</div>'
            : '<div class="bpc-legend" style="justify-content:flex-start"><span class="bpc-leg-item"><i class="bpc-leg-dot bpc-leg-dot--you"></i>' + esc(youLbl) + '</span><span class="bpc-leg-item"><i class="bpc-leg-dot bpc-leg-dot--peer"></i>' + esc(peerLbl) + '</span></div>')
        + '<div class="bpc-affinity-box"><div class="bpc-affinity-top"><strong>' + esc(tr(l, "affinityLbl")) + '</strong><span class="bpc-affinity-num">' + cmp.affinity + '%</span></div>' + insightHtml + barsHtml + '</div>'
        + '</div>'
        + '<div class="bpc-actions"><button type="button" class="bpc-btn bpc-btn--pri" data-bpc="cmp-png">' + SVG_DL + '<span>' + esc(tr(l, "btnComparePng")) + '</span></button></div>'
        + '<p class="bpc-status" data-bpc-status="cmp" role="status" aria-live="polite"></p>'
        + '</div>';
    }

    // 2. Share & Create #cmp Link Card
    html += '<div class="bpc-card">'
      + '<div class="bpc-head"><div><h3 class="bpc-title">' + esc(tr(l, "shareTitle")) + '</h3><p class="bpc-sub">' + esc(tr(l, "shareSub")) + '</p></div>'
      + '<span class="bpc-pill">' + SVG_LOCK + esc(tr(l, "badge")) + '</span></div>'
      + '<div class="bpc-actions">'
      + '<button type="button" class="bpc-btn bpc-btn--pri" data-bpc="png">' + SVG_DL + '<span>' + esc(tr(l, "btnPng")) + '</span></button>'
      + '<button type="button" class="bpc-btn bpc-btn--sec" data-bpc="story-png">' + SVG_DL + '<span>' + esc(tr(l, "btnStoryPng")) + '</span></button>'
      + '<button type="button" class="bpc-btn bpc-btn--sec" data-bpc="toggle" aria-expanded="true">' + SVG_CMP + '<span>' + esc(tr(l, "btnCompare")) + '</span></button>'
      + '</div>'
      + '<div class="bpc-panel" data-bpc-panel>'
      + '<label class="bpc-label" for="bpcNickInput_' + esc(cfg.testKey) + '">' + esc(tr(l, "nickLabel")) + '</label>'
      + '<div class="bpc-field-row">'
      + '<input type="text" maxlength="18" autocomplete="off" class="bpc-input" id="bpcNickInput_' + esc(cfg.testKey) + '" placeholder="' + esc(tr(l, "nickPh")) + '" />'
      + '<button type="button" class="bpc-btn bpc-btn--pri" data-bpc="copy">' + esc(tr(l, "btnCopyLink")) + '</button>'
      + '<a class="bpc-btn bpc-btn--wa" data-bpc="wa" href="#" target="_blank" rel="noopener">' + esc(tr(l, "btnWhatsApp")) + '</a>'
      + '</div>'
      + '<p class="bpc-privacy-note">' + SVG_LOCK + '<span>' + esc(tr(l, "privacyNote")) + '</span></p>'
      + '</div>'
      + '<p class="bpc-status" data-bpc-status="main" role="status" aria-live="polite"></p>'
      + '</div>';

    wrap.innerHTML = html;
    container.appendChild(wrap);

    var mainStatus = wrap.querySelector('[data-bpc-status="main"]');
    var cmpStatus = wrap.querySelector('[data-bpc-status="cmp"]');
    var panel = wrap.querySelector("[data-bpc-panel]");
    var nickInput = wrap.querySelector(".bpc-input");
    var waLink = wrap.querySelector('[data-bpc="wa"]');

    function currentLink() {
      return buildShareUrl(cfg.testKey, cfg.scores, nickInput ? nickInput.value : "", cfg.baseUrl);
    }

    function syncWa() {
      if (!waLink) return;
      var url = currentLink() || "https://somosbivec.com/";
      waLink.href = "https://wa.me/?text=" + encodeURIComponent(tr(l, "waText", { title: cfg.title || "BIVEC", url: url }));
    }

    syncWa();
    if (nickInput) nickInput.addEventListener("input", syncWa);

    var btnPng = wrap.querySelector('[data-bpc="png"]');
    if (btnPng) {
      btnPng.addEventListener("click", function () {
        var cv = renderSinglePngCanvas(cfg);
        exportCanvasPng(cv, "bivec-" + cfg.testKey + "-perfil.png", cfg.title, mainStatus, l);
      });
    }
    var btnStory = wrap.querySelector('[data-bpc="story-png"]');
    if (btnStory) {
      btnStory.addEventListener("click", function () {
        var cv = renderStoryPngCanvas(cfg);
        exportCanvasPng(cv, "bivec-" + cfg.testKey + "-story-9x16.png", cfg.title, mainStatus, l);
      });
    }

    var btnToggle = wrap.querySelector('[data-bpc="toggle"]');
    if (btnToggle && panel) {
      btnToggle.addEventListener("click", function () {
        var open = panel.hasAttribute("hidden");
        if (open) {
          panel.removeAttribute("hidden");
          btnToggle.setAttribute("aria-expanded", "true");
          syncWa();
        } else {
          panel.setAttribute("hidden", "");
          btnToggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    var btnCopy = wrap.querySelector('[data-bpc="copy"]');
    if (btnCopy) {
      btnCopy.addEventListener("click", function () {
        var url = currentLink();
        if (!url) return;
        copyText(url, function () {
          if (mainStatus) mainStatus.textContent = tr(l, "copied");
        });
      });
    }

    var btnCmpPng = wrap.querySelector('[data-bpc="cmp-png"]');
    if (btnCmpPng && peer && cmp) {
      btnCmpPng.addEventListener("click", function () {
        var cv = renderComparePngCanvas(cfg, peer, cmp);
        exportCanvasPng(cv, "bivec-" + cfg.testKey + "-comparacion.png", cfg.title, cmpStatus, l);
      });
    }

    return wrap;
  }

  var API = {
    ALLOWED: ALLOWED,
    isAllowedTest: isAllowedTest,
    encodePayload: encodePayload,
    decodeHash: decodeHash,
    buildShareUrl: buildShareUrl,
    computeComparison: computeComparison,
    buildRadarSvg: buildRadarSvg,
    renderSinglePngCanvas: renderSinglePngCanvas,
    renderComparePngCanvas: renderComparePngCanvas,
    mountIncomingBanner: mountIncomingBanner,
    mountResultWidget: mountResultWidget
  };

  global.BivecProfileCompare = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);

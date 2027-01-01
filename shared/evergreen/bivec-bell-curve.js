/* BIVEC Open Lab — Interactive Psychometric Bell Curve & 7-Scale Converter (Z, T, Percentile, IQ-15, IQ-16, Scaled, Stanine) */
(function (global) {
  "use strict";

  var COPY = {
    es: {
      badges: ["7 escalas sincronizadas en vivo", "Descarga PNG 600 DPI · SVG · Word (.docx)", "100 % local en navegador"],
      sliderLbl: "Desliza o escribe cualquier puntaje psicométrico",
      zLbl: "Puntuación Z (M = 0, DE = 1)",
      tLbl: "Puntuación T (M = 50, DE = 10)",
      pLbl: "Percentil (0.1 – 99.9)",
      iq15Lbl: "CI Wechsler (M = 100, DE = 15)",
      iq16Lbl: "CI Stanford-Binet (M = 100, DE = 16)",
      scLbl: "Escalar Wechsler (M = 10, DE = 3)",
      stLbl: "Estanino (1 – 9)",
      bandLbl: "Clasificación descriptiva (Wechsler)",
      bands: ["Muy inferior (≤ 69)", "Limítrofe (70–79)", "Promedio bajo (80–89)", "Promedio (90–109)", "Promedio alto (110–119)", "Superior (120–129)", "Muy superior (≥ 130)"],
      areaBelow: "Por debajo o igual al puntaje: {p} % · Por encima: {q} %",
      dlPng: "Descargar gráfica PNG 600 DPI",
      dlSvg: "Descargar SVG vectorial",
      dlDocx: "Exportar a Word (.docx)",
      docTitle: "Equivalencia Psicométrica y Curva Normal",
      docCols: ["Escala", "Valor equivalente"],
      docNote: "Nota. Conversión exacta bajo distribución normal estándar (BIVEC Open Lab, somosbivec.com).",
      copyBtn: "Copiar equivalencias",
      copied: "¡Copiado!",
      iqShort: "CI"
    },
    en: {
      badges: ["7 psychometric scales synced live", "Export 600 DPI PNG · SVG · Word (.docx)", "100% local in browser"],
      sliderLbl: "Slide or enter any psychometric score",
      zLbl: "Z-score (M = 0, SD = 1)",
      tLbl: "T-score (M = 50, SD = 10)",
      pLbl: "Percentile (0.1 – 99.9)",
      iq15Lbl: "Wechsler IQ (M = 100, SD = 15)",
      iq16Lbl: "Stanford-Binet IQ (M = 100, SD = 16)",
      scLbl: "Scaled Score (M = 10, SD = 3)",
      stLbl: "Stanine (1 – 9)",
      bandLbl: "Descriptive band (Wechsler)",
      bands: ["Extremely Low (≤ 69)", "Borderline (70–79)", "Low Average (80–89)", "Average (90–109)", "High Average (110–119)", "Superior (120–129)", "Very Superior (≥ 130)"],
      areaBelow: "At or below this score: {p}% · Above: {q}%",
      dlPng: "Download 600 DPI PNG",
      dlSvg: "Download vector SVG",
      dlDocx: "Export to Word (.docx)",
      docTitle: "Psychometric Score Conversion & Normal Curve",
      docCols: ["Scale", "Equivalent score"],
      docNote: "Note. Exact standard normal conversion generated locally with BIVEC Open Lab (somosbivec.com).",
      copyBtn: "Copy equivalents",
      copied: "Copied!",
      iqShort: "IQ"
    },
    pt: {
      badges: ["7 escalas psicométricas sincronizadas", "Baixar PNG 600 DPI · SVG · Word (.docx)", "100% local no navegador"],
      sliderLbl: "Deslize ou digite qualquer escore psicométrico",
      zLbl: "Escore Z (M = 0, DP = 1)",
      tLbl: "Escore T (M = 50, DP = 10)",
      pLbl: "Percentil (0.1 – 99.9)",
      iq15Lbl: "QI Wechsler (M = 100, DP = 15)",
      iq16Lbl: "QI Stanford-Binet (M = 100, DP = 16)",
      scLbl: "Ponderado Wechsler (M = 10, DP = 3)",
      stLbl: "Estanino (1 – 9)",
      bandLbl: "Classificação descritiva (Wechsler)",
      bands: ["Extremamente baixo (≤ 69)", "Limítrofe (70–79)", "Médio inferior (80–89)", "Médio (90–109)", "Médio superior (110–119)", "Superior (120–129)", "Muito superior (≥ 130)"],
      areaBelow: "Abaixo ou igual ao escore: {p}% · Acima: {q}%",
      dlPng: "Baixar gráfico PNG 600 DPI",
      dlSvg: "Baixar SVG vetorial",
      dlDocx: "Exportar para Word (.docx)",
      docTitle: "Conversão Psicométrica e Curva Normal",
      docCols: ["Escala", "Valor equivalente"],
      docNote: "Fonte: Conversão exata pela distribuição normal padrão via BIVEC Open Lab (somosbivec.com).",
      copyBtn: "Copiar equivalências",
      copied: "Copiado!",
      iqShort: "QI"
    },
    fr: {
      badges: ["7 échelles psychométriques synchronisées", "Export PNG 600 DPI · SVG · Word (.docx)", "100 % local dans le navigateur"],
      sliderLbl: "Glissez ou saisissez un score psychométrique",
      zLbl: "Score Z (M = 0, ÉT = 1)",
      tLbl: "Score T (M = 50, ÉT = 10)",
      pLbl: "Rang percentile (0.1 – 99.9)",
      iq15Lbl: "QI Wechsler (M = 100, ÉT = 15)",
      iq16Lbl: "QI Stanford-Binet (M = 100, ÉT = 16)",
      scLbl: "Note standard (M = 10, ÉT = 3)",
      stLbl: "Stanine (1 – 9)",
      bandLbl: "Zone descriptive (Wechsler)",
      bands: ["Très faible (≤ 69)", "Limite (70–79)", "Moyen faible (80–89)", "Moyen (90–109)", "Moyen fort (110–119)", "Supérieur (120–129)", "Très supérieur (≥ 130)"],
      areaBelow: "Inférieur ou égal à ce score : {p} % · Supérieur : {q} %",
      dlPng: "Télécharger graphique PNG 600 DPI",
      dlSvg: "Télécharger SVG vectoriel",
      dlDocx: "Exporter en Word (.docx)",
      docTitle: "Conversion Psychométrique et Courbe Normale",
      docCols: ["Échelle", "Valeur équivalente"],
      docNote: "Note. Conversion exacte selon la loi normale centrée réduite via BIVEC Open Lab (somosbivec.com).",
      copyBtn: "Copier les équivalences",
      copied: "Copié !",
      iqShort: "QI"
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function parseDec(v) {
    if (global.BivecOoxmlKit && global.BivecOoxmlKit.parseLocaleNumber) {
      return global.BivecOoxmlKit.parseLocaleNumber(v);
    }
    var n = parseFloat(String(v == null ? "" : v).replace(",", "."));
    return isFinite(n) ? n : NaN;
  }

  function convertFromZ(z) {
    var S = global.BivecStatsCore;
    z = Number(z);
    if (!isFinite(z)) z = 0;
    z = Math.max(-3.5, Math.min(3.5, z));
    var p = S.normCdf(z) * 100;
    var t = 50 + 10 * z;
    var iq15 = 100 + 15 * z;
    var iq16 = 100 + 16 * z;
    var sc = Math.max(1, Math.min(19, 10 + 3 * z));
    var st = Math.max(1, Math.min(9, Math.round(5 + 2 * z)));
    var iq15Round = Math.round(iq15);
    var bandIdx = iq15Round < 70 ? 0 : iq15Round < 80 ? 1 : iq15Round < 90 ? 2 : iq15Round < 110 ? 3 : iq15Round < 120 ? 4 : iq15Round < 130 ? 5 : 6;
    return { z: z, t: t, p: p, iq15: iq15, iq16: iq16, sc: sc, stanine: st, bandIdx: bandIdx };
  }

  function buildBellSvg(v, T) {
    var W = 820, H = 370;
    var padL = 64, padR = 30, padT = 36, baseY = 235;
    var plotW = W - padL - padR;
    var plotH = 185;
    function xOf(z) { return padL + ((z + 3.5) / 7) * plotW; }
    function pdf(z) { return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI); }
    var maxPdf = pdf(0);
    function yOf(z) { return baseY - (pdf(z) / maxPdf) * plotH; }

    var curvePts = [];
    var shadePts = [xOf(-3.5).toFixed(1) + "," + baseY];
    for (var i = 0; i <= 140; i++) {
      var zz = -3.5 + (i / 140) * 7;
      var px = xOf(zz).toFixed(1);
      var py = yOf(zz).toFixed(1);
      curvePts.push(px + "," + py);
      if (zz <= v.z) shadePts.push(px + "," + py);
    }
    var mx = xOf(v.z), my = yOf(v.z);
    shadePts.push(mx.toFixed(1) + "," + my.toFixed(1));
    shadePts.push(mx.toFixed(1) + "," + baseY);

    var ticks = [-3, -2, -1, 0, 1, 2, 3];
    var grid = ticks.map(function (tk) {
      var tx = xOf(tk).toFixed(1);
      return '<line x1="' + tx + '" y1="' + padT + '" x2="' + tx + '" y2="' + baseY + '" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="3 3"/>';
    }).join("");

    var axes = [
      { y: baseY + 24, lbl: "Z", fn: function (tk) { return (tk > 0 ? "+" : "") + tk; } },
      { y: baseY + 48, lbl: "T", fn: function (tk) { return String(50 + 10 * tk); } },
      { y: baseY + 72, lbl: (T && T.iqShort) || "IQ", fn: function (tk) { return String(100 + 15 * tk); } },
      { y: baseY + 96, lbl: "%", fn: function (tk) { return (global.BivecStatsCore.normCdf(tk) * 100).toFixed(tk === 0 ? 0 : 1); } }
    ].map(function (ax) {
      var row = '<text x="16" y="' + ax.y + '" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#475569">' + ax.lbl + '</text>';
      row += ticks.map(function (tk) {
        return '<text x="' + xOf(tk).toFixed(1) + '" y="' + ax.y + '" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" fill="#334155">' + ax.fn(tk) + '</text>';
      }).join("");
      return row;
    }).join("");

    var tipX = mx > W - 210 ? mx - 178 : mx + 12;
    var tipY = Math.max(padT + 4, Math.min(baseY - 78, my - 10));

    return {
      width: W,
      height: H,
      svg:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect width="' + W + '" height="' + H + '" fill="#FFFFFF"/>' +
          grid +
          '<polygon points="' + shadePts.join(" ") + '" fill="#0F766E" fill-opacity="0.18"/>' +
          '<polyline points="' + curvePts.join(" ") + '" fill="none" stroke="#142B47" stroke-width="2.6"/>' +
          '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '" stroke="#94A3B8" stroke-width="1.5"/>' +
          '<line x1="' + mx.toFixed(1) + '" y1="' + padT + '" x2="' + mx.toFixed(1) + '" y2="' + baseY + '" stroke="#0F766E" stroke-width="2" stroke-dasharray="5 3"/>' +
          '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="5.5" fill="#0F766E" stroke="#FFFFFF" stroke-width="2"/>' +
          '<rect x="' + tipX.toFixed(1) + '" y="' + tipY.toFixed(1) + '" width="166" height="72" rx="8" fill="#142B47"/>' +
          '<text x="' + (tipX + 12).toFixed(1) + '" y="' + (tipY + 21).toFixed(1) + '" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#FFFFFF">P = ' + v.p.toFixed(1) + '%</text>' +
          '<text x="' + (tipX + 12).toFixed(1) + '" y="' + (tipY + 41).toFixed(1) + '" font-family="Inter, Arial, sans-serif" font-size="12" fill="#A7F3D0">Z = ' + (v.z >= 0 ? '+' : '') + v.z.toFixed(2) + ' · T = ' + v.t.toFixed(1) + '</text>' +
          '<text x="' + (tipX + 12).toFixed(1) + '" y="' + (tipY + 59).toFixed(1) + '" font-family="Inter, Arial, sans-serif" font-size="12" fill="#E2E8F0">' + ((T && T.iqShort) || "IQ") + ' = ' + v.iq15.toFixed(0) + ' · St = ' + v.stanine + '</text>' +
          axes +
        '</svg>'
    };
  }

  function mount(rootId, lang) {
    var root = document.getElementById(rootId);
    if (!root) return;
    var T = COPY[lang] || COPY.es;
    var curZ = 1.0;
    var lastSvg = null;
    var presets = [
      { lbl: "Z = −2", z: -2 },
      { lbl: "Z = −1", z: -1 },
      { lbl: "Z = 0 (" + T.iqShort + " 100)", z: 0 },
      { lbl: "Z = +1 (" + T.iqShort + " 115)", z: 1 },
      { lbl: "Z = +2 (" + T.iqShort + " 130)", z: 2 },
      { lbl: T.iqShort + " 70", z: -2 },
      { lbl: T.iqShort + " 85", z: -1 }
    ];

    root.innerHTML =
      '<div class="bev-app">' +
        '<div class="bev-badges">' +
          T.badges.map(function (b, i) { return '<span class="bev-badge' + (i === 0 ? ' bev-badge--ok' : '') + '">' + esc(b) + '</span>'; }).join("") +
        '</div>' +
        '<div class="bev-panel">' +
          '<div class="bev-field">' +
            '<label for="bcSlider">' + esc(T.sliderLbl) + '</label>' +
            '<input type="range" id="bcSlider" min="-3.5" max="3.5" step="0.01" value="1.00" style="width:100%;accent-color:var(--bev-teal);" />' +
          '</div>' +
          '<div class="bev-chips">' +
            presets.map(function (pr) {
              return '<button type="button" class="bev-chip" data-bc-preset="' + pr.z + '">' + esc(pr.lbl) + '</button>';
            }).join("") +
          '</div>' +
          '<div class="bev-grid-3">' +
            '<div class="bev-field"><label for="bcZ">' + esc(T.zLbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcZ" class="bev-input" /></div>' +
            '<div class="bev-field"><label for="bcT">' + esc(T.tLbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcT" class="bev-input" /></div>' +
            '<div class="bev-field"><label for="bcP">' + esc(T.pLbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcP" class="bev-input" /></div>' +
            '<div class="bev-field"><label for="bcIq15">' + esc(T.iq15Lbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcIq15" class="bev-input" /></div>' +
            '<div class="bev-field"><label for="bcIq16">' + esc(T.iq16Lbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcIq16" class="bev-input" /></div>' +
            '<div class="bev-field"><label for="bcSc">' + esc(T.scLbl) + '</label><input type="text" inputmode="decimal" autocomplete="off" id="bcSc" class="bev-input" /></div>' +
          '</div>' +
          '<div class="bev-kpis" id="bcKpis"></div>' +
          '<div class="bev-svg-stage" id="bcStage"></div>' +
          '<div class="bev-row bev-row--stack-sm" style="margin-top:0.9rem;">' +
            '<button type="button" class="bev-btn bev-btn--primary" id="bcDlPng">' + esc(T.dlPng) + '</button>' +
            '<button type="button" class="bev-btn" id="bcDlSvg">' + esc(T.dlSvg) + '</button>' +
            '<button type="button" class="bev-btn bev-btn--teal" id="bcDlDocx">' + esc(T.dlDocx) + '</button>' +
            '<button type="button" class="bev-btn" id="bcCopyBtn">' + esc(T.copyBtn) + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var inputs = {
      slider: root.querySelector("#bcSlider"),
      z: root.querySelector("#bcZ"),
      t: root.querySelector("#bcT"),
      p: root.querySelector("#bcP"),
      iq15: root.querySelector("#bcIq15"),
      iq16: root.querySelector("#bcIq16"),
      sc: root.querySelector("#bcSc")
    };
    var kpis = root.querySelector("#bcKpis");
    var stage = root.querySelector("#bcStage");
    var copyBtn = root.querySelector("#bcCopyBtn");

    function updateAll(source) {
      var v = convertFromZ(curZ);
      if (source !== "slider") inputs.slider.value = v.z.toFixed(2);
      if (source !== "z") inputs.z.value = v.z.toFixed(2);
      if (source !== "t") inputs.t.value = v.t.toFixed(1);
      if (source !== "p") inputs.p.value = v.p.toFixed(1);
      if (source !== "iq15") inputs.iq15.value = v.iq15.toFixed(0);
      if (source !== "iq16") inputs.iq16.value = v.iq16.toFixed(0);
      if (source !== "sc") inputs.sc.value = v.sc.toFixed(1);

      kpis.innerHTML =
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.bandLbl) + '</span><span class="bev-kpi-val" style="font-size:1.05rem;">' + esc(T.bands[v.bandIdx]) + '</span></div>' +
        '<div class="bev-kpi"><span class="bev-kpi-lbl">' + esc(T.stLbl) + '</span><span class="bev-kpi-val">' + v.stanine + ' / 9</span></div>' +
        '<div class="bev-kpi"><span class="bev-kpi-lbl">P(X ≤ x)</span><span class="bev-kpi-val">' + v.p.toFixed(1) + '%</span></div>';

      lastSvg = buildBellSvg(v, T);
      stage.innerHTML = lastSvg.svg + '<p style="margin:0.55rem 0 0;font-size:0.8125rem;color:var(--bev-muted,#475569);">' + esc(T.areaBelow.replace("{p}", v.p.toFixed(1)).replace("{q}", (100 - v.p).toFixed(1))) + '</p>';
    }

    inputs.slider.addEventListener("input", function () { var n = parseDec(inputs.slider.value); if (!isFinite(n)) return; curZ = n; updateAll("slider"); });
    inputs.z.addEventListener("input", function () { var n = parseDec(inputs.z.value); if (!isFinite(n)) return; curZ = n; updateAll("z"); });
    inputs.t.addEventListener("input", function () { var n = parseDec(inputs.t.value); if (!isFinite(n)) return; curZ = (n - 50) / 10; updateAll("t"); });
    inputs.p.addEventListener("input", function () {
      var n = parseDec(inputs.p.value);
      if (!isFinite(n)) return;
      var pv = Math.max(0.0005, Math.min(0.9995, n / 100));
      curZ = global.BivecStatsCore.invNorm(pv);
      updateAll("p");
    });
    inputs.iq15.addEventListener("input", function () { var n = parseDec(inputs.iq15.value); if (!isFinite(n)) return; curZ = (n - 100) / 15; updateAll("iq15"); });
    inputs.iq16.addEventListener("input", function () { var n = parseDec(inputs.iq16.value); if (!isFinite(n)) return; curZ = (n - 100) / 16; updateAll("iq16"); });
    inputs.sc.addEventListener("input", function () { var n = parseDec(inputs.sc.value); if (!isFinite(n)) return; curZ = (n - 10) / 3; updateAll("sc"); });

    root.querySelectorAll("[data-bc-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var z = parseFloat(btn.getAttribute("data-bc-preset"));
        if (!isFinite(z)) return;
        curZ = z;
        updateAll("");
      });
    });

    copyBtn.addEventListener("click", function () {
      var v = convertFromZ(curZ);
      var txt = "Z = " + v.z.toFixed(2) + " | T = " + v.t.toFixed(1) + " | P = " + v.p.toFixed(1) + "% | " + T.iqShort + "(15) = " + v.iq15.toFixed(0) + " | " + T.iqShort + "(16) = " + v.iq16.toFixed(0) + " | Sc = " + v.sc.toFixed(1) + " | St = " + v.stanine + " (" + T.bands[v.bandIdx] + ")";
      if (global.BivecOoxmlKit && global.BivecOoxmlKit.copyTextWithFeedback) {
        global.BivecOoxmlKit.copyTextWithFeedback(copyBtn, txt, T.copied, T.copyBtn);
      }
    });

    root.querySelector("#bcDlSvg").addEventListener("click", function () {
      if (!lastSvg) return;
      global.BivecOoxmlKit.triggerDownload(lastSvg.svg, "BIVEC_Bell_Curve_" + lang + ".svg", "image/svg+xml;charset=utf-8");
    });
    root.querySelector("#bcDlPng").addEventListener("click", function () {
      if (!lastSvg) return;
      global.BivecOoxmlKit.svgToPng(lastSvg.svg, lastSvg.width, lastSvg.height, 3).then(function (png) {
        global.BivecOoxmlKit.triggerDownload(png.blob, "BIVEC_Bell_Curve_600DPI_" + lang + ".png", "image/png");
      });
    });
    root.querySelector("#bcDlDocx").addEventListener("click", function () {
      if (!lastSvg) return;
      var v = convertFromZ(curZ);
      global.BivecOoxmlKit.svgToPng(lastSvg.svg, lastSvg.width, lastSvg.height, 3).then(function (png) {
        var bytes = global.BivecOoxmlKit.buildDocxBytes({
          blocks: [
            { type: "title", text: T.docTitle },
            { type: "image", pngBytes: png.bytes, width: png.width, height: png.height, alt: T.docTitle },
            {
              type: "table",
              headers: T.docCols,
              rows: [
                [T.zLbl, v.z.toFixed(2)],
                [T.tLbl, v.t.toFixed(1)],
                [T.pLbl, v.p.toFixed(1) + "%"],
                [T.iq15Lbl, v.iq15.toFixed(0)],
                [T.iq16Lbl, v.iq16.toFixed(0)],
                [T.scLbl, v.sc.toFixed(1)],
                [T.stLbl, String(v.stanine)],
                [T.bandLbl, T.bands[v.bandIdx]]
              ]
            },
            { type: "note", text: T.docNote }
          ]
        });
        global.BivecOoxmlKit.triggerDownload(bytes, "BIVEC_Bell_Curve_" + lang + ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      });
    });

    updateAll("");
  }

  global.BivecBellCurve = { mount: mount, convertFromZ: convertFromZ };
  if (typeof module !== "undefined" && module.exports) module.exports = global.BivecBellCurve;
})(typeof window !== "undefined" ? window : globalThis);

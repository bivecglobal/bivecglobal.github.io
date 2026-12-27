/* BIVEC Studio v21 — Publication-Grade SVG Figure Engine
 * Supports Journal Width Presets (mm), Okabe-Ito/Nature/Viridis/B&W Palettes,
 * Live Font Preflight Audit (pt), SVG Boomerang Recipe Metadata, and Interactive Tooltips. */
(function (global) {
  "use strict";

  const PALETTES = {
    nature:   ["#1B4F72", "#C0392B", "#148F77", "#D68910", "#6C3483", "#2E86C1"],
    okabe:    ["#0072B2", "#D55E00", "#009E73", "#CC79A7", "#E69F00", "#56B4E9"],
    lancet:   ["#00468B", "#ED0000", "#42B540", "#0099B4", "#925E9F", "#FDAF91"],
    viridis:  ["#440154", "#31688E", "#35B779", "#90D743", "#FDE725", "#21918C"],
    bw:       ["#111827", "#4B5563", "#6B7280", "#9CA3AF", "#374151", "#1F2937"]
  };

  const JOURNAL_PRESETS = {
    nature_1: { id: "nature_1", label: "Nature / Science (1 col · 89 mm)",  widthMm: 89,  heightMm: 74,  minPt: 5.5, basePt: 7.5 },
    nature_2: { id: "nature_2", label: "Nature / Science (2 col · 183 mm)", widthMm: 183, heightMm: 118, minPt: 6.0, basePt: 8.5 },
    lancet_1: { id: "lancet_1", label: "The Lancet (1 col · 75 mm)",        widthMm: 75,  heightMm: 66,  minPt: 5.5, basePt: 7.0 },
    lancet_2: { id: "lancet_2", label: "The Lancet (2 col · 154 mm)",       widthMm: 154, heightMm: 105, minPt: 6.0, basePt: 8.0 },
    nejm_2:   { id: "nejm_2",   label: "NEJM / JAMA (178 mm)",              widthMm: 178, heightMm: 115, minPt: 6.0, basePt: 8.5 },
    apa7:     { id: "apa7",     label: "APA 7 Manuscript (165 mm)",         widthMm: 165, heightMm: 108, minPt: 7.0, basePt: 9.0 }
  };

  const COLORBLIND_FILTERS = `
    <filter id="bvc-cb-deuter"><feColorMatrix type="matrix" values="0.625 0.375 0 0 0  0.70 0.30 0 0 0  0 0.30 0.70 0 0  0 0 0 1 0"/></filter>
    <filter id="bvc-cb-protan"><feColorMatrix type="matrix" values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"/></filter>
    <filter id="bvc-cb-tritan"><feColorMatrix type="matrix" values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"/></filter>
    <filter id="bvc-cb-bw"><feColorMatrix type="matrix" values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"/></filter>
  `;

  function escXml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtNum(v, dec, decSep) {
    if (!Number.isFinite(v)) return "—";
    const s = v.toFixed(dec == null ? 2 : dec);
    return decSep === "," ? s.replace(".", ",") : s;
  }

  function fmtP(p, decSep, apaNoZero) {
    if (!Number.isFinite(p)) return "—";
    if (p < 0.001) return apaNoZero ? "< .001" : ("< 0" + (decSep || ".") + "001");
    let s = p.toFixed(3);
    if (apaNoZero && s.startsWith("0.")) s = s.slice(1);
    else if (decSep === ",") s = s.replace(".", ",");
    return s;
  }

  function fmtPExpr(p, decSep, apaNoZero) { const s = fmtP(p, decSep, apaNoZero); return s.startsWith("<") ? `p ${s}` : `p = ${s}`; }

  function pStars(p) {
    if (!Number.isFinite(p)) return "";
    if (p < 0.001) return "***";
    if (p < 0.01) return "**";
    if (p < 0.05) return "*";
    return "ns";
  }

  function niceTicks(minV, maxV, count) {
    count = count || 5;
    if (!Number.isFinite(minV) || !Number.isFinite(maxV)) return [0, 1];
    if (minV === maxV) { minV -= 1; maxV += 1; }
    const span = maxV - minV;
    const rough = span / Math.max(2, count);
    const pow = Math.pow(10, Math.floor(Math.log10(rough)));
    const f = rough / pow;
    const step = (f <= 1.2 ? 1 : (f <= 2.4 ? 2 : (f <= 5.5 ? 5 : 10))) * pow;
    const start = Math.floor(minV / step) * step;
    const end = Math.ceil(maxV / step) * step;
    const out = [];
    for (let v = start; v <= end + step * 0.01; v += step) out.push(+v.toFixed(6));
    return out;
  }

  function buildSvgShell(w, h, inner, opts) {
    opts = opts || {};
    const preset = JOURNAL_PRESETS[opts.presetId] || JOURNAL_PRESETS.nature_2;
    const cbMode = opts.colorblind || "normal";
    const filterAttr = cbMode === "deuter" ? ' filter="url(#bvc-cb-deuter)"'
      : (cbMode === "protan" ? ' filter="url(#bvc-cb-protan)"'
      : (cbMode === "tritan" ? ' filter="url(#bvc-cb-tritan)"'
      : (cbMode === "bw" ? ' filter="url(#bvc-cb-bw)"' : "")));

    // Compute live Preflight Font Audit (effective pt when printed at preset.widthMm)
    const ptPerSvgUnit = (preset.widthMm / 25.4) * 72 / w;
    const smallestFontPx = opts.minFontPx || 10.5;
    const effectivePt = +(smallestFontPx * ptPerSvgUnit).toFixed(1);
    const preflightOk = effectivePt >= preset.minPt;

    const metaBlock = opts.boomerangRecipe
      ? `<metadata id="bivec-boomerang">${escXml(JSON.stringify(opts.boomerangRecipe))}</metadata>`
      : "";

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" data-width-mm="${preset.widthMm}" data-height-mm="${+(preset.widthMm * (h / w)).toFixed(1)}" style="font-family:Arial,Helvetica,'Liberation Sans',sans-serif;background:#FFFFFF;">`
      + metaBlock
      + `<defs>${COLORBLIND_FILTERS}</defs>`
      + `<rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF"/>`
      + `<g${filterAttr}>${inner}</g>`
      + `</svg>`;

    return {
      svg,
      widthPx: w,
      heightPx: h,
      widthMm: preset.widthMm,
      heightMm: +(preset.widthMm * (h / w)).toFixed(1),
      preflight: {
        effectivePt,
        minRequiredPt: preset.minPt,
        ok: preflightOk,
        presetLabel: preset.label
      }
    };
  }

  // Deterministic pseudo-random jitter so plots never jump on re-render
  function seededJitter(seedInt) {
    let s = (seedInt * 2654435761) >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s / 4294967296) - 0.5; };
  }

  // =========================================================================
  // 1. BIOPLOT STUDIO SVG (BAR+POINTS, BOX+POINTS, VIOLIN, SUPERPLOTS + BRACKETS)
  // =========================================================================
  function renderBioPlotSvg(res, opts) {
    opts = opts || {};
    const style = opts.plotStyle || "violin"; // bar | box | violin | superplot
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const decSep = opts.decSep || ".";
    const showBrackets = opts.showBrackets !== false;
    const bracketMode = opts.bracketMode || "stars"; // stars | pval
    const showPoints = opts.showPoints !== false;
    const w = 720, h = 460;
    const padL = 74, padR = 28, padT = 76, padB = 68;
    const pw = w - padL - padR, ph = h - padT - padB;
    const groups = res.groups || [];
    if (!groups.length) return buildSvgShell(w, h, `<text x="${w/2}" y="${h/2}" text-anchor="middle" fill="#64748B" font-size="14">No data</text>`, opts);

    const allVals = [].concat(...groups.map(g => g.values));
    let minY = Math.min(...allVals), maxY = Math.max(...allVals);
    if (style === "bar" && minY > 0) minY = 0;
    const span = (maxY - minY) || 1;
    // Leave top room for significance brackets
    const sigPairs = showBrackets ? res.pairs.filter(p => p.pAdj < 0.05 || groups.length === 2).slice(0, 4) : [];
    const topHeadroom = sigPairs.length ? span * (0.14 + sigPairs.length * 0.09) : span * 0.08;
    const yTicks = niceTicks(minY - (style === "bar" ? 0 : span * 0.05), maxY + topHeadroom, 5);
    const yMin = yTicks[0], yMax = yTicks[yTicks.length - 1];
    const yScale = (v) => padT + ph - ((v - yMin) / Math.max(1e-12, yMax - yMin)) * ph;
    const xStep = pw / groups.length;
    const xCenter = (i) => padL + xStep * (i + 0.5);

    let g = "";
    // Title & subtitle
    const title = opts.title || `${res.valueCol} × ${res.groupCol}`;
    const sub = `${res.omnibus.test}: ${fmtPExpr(res.omnibus.p, decSep, opts.apaNoZero)} · n = ${res.totalN}`;
    g += `<text x="${padL}" y="26" font-size="15" font-weight="700" fill="#0F172A">${escXml(title)}</text>`;
    g += `<text x="${padL}" y="44" font-size="11.5" fill="#475569">${escXml(sub)}</text>`;

    // Y gridlines & ticks
    for (const tv of yTicks) {
      const yy = yScale(tv);
      g += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${padL + pw}" y2="${yy.toFixed(1)}" stroke="#E2E8F0" stroke-width="0.8"/>`;
      g += `<line x1="${padL - 5}" y1="${yy.toFixed(1)}" x2="${padL}" y2="${yy.toFixed(1)}" stroke="#0F172A" stroke-width="1.2"/>`;
      g += `<text x="${padL - 9}" y="${(yy + 3.8).toFixed(1)}" text-anchor="end" font-size="11" fill="#334155">${escXml(fmtNum(tv, Math.abs(tv) >= 100 ? 0 : 1, decSep))}</text>`;
    }
    // Axes (Prism-style left + bottom only)
    g += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="#0F172A" stroke-width="1.4"/>`;
    g += `<line x1="${padL}" y1="${padT + ph}" x2="${padL + pw}" y2="${padT + ph}" stroke="#0F172A" stroke-width="1.4"/>`;

    // Y-axis label
    const yLab = opts.yLabel || res.valueCol;
    g += `<text x="20" y="${(padT + ph / 2).toFixed(1)}" transform="rotate(-90 20 ${(padT + ph / 2).toFixed(1)})" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(yLab)}</text>`;

    const maxBoxW = Math.min(58, xStep * 0.44);
    const repColors = PALETTES.okabe;
    const repList = res.replicates || [];

    groups.forEach((grp, idx) => {
      const cx = xCenter(idx);
      const col = colors[idx % colors.length];
      const st = grp.stats;
      const jit = seededJitter(101 + idx * 37);

      if (style === "violin" && grp.kde && grp.kde.length > 2) {
        const halfW = Math.min(46, xStep * 0.36);
        let dPath = "";
        grp.kde.forEach((pt, k) => {
          const x = cx + pt.d * halfW;
          const y = yScale(pt.y);
          dPath += (k === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
        });
        for (let k = grp.kde.length - 1; k >= 0; k--) {
          const pt = grp.kde[k];
          const x = cx - pt.d * halfW;
          const y = yScale(pt.y);
          dPath += "L" + x.toFixed(1) + "," + y.toFixed(1);
        }
        dPath += "Z";
        g += `<path d="${dPath}" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="1.5"/>`;
      }

      if (style === "bar") {
        const y0 = yScale(Math.max(yMin, 0));
        const ym = yScale(st.mean);
        const top = Math.min(y0, ym), bh = Math.abs(y0 - ym);
        g += `<rect x="${(cx - maxBoxW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${maxBoxW.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="1.6" rx="2"/>`;
        // Error bar (Mean +/- SD)
        const eLo = yScale(st.mean - st.sd), eHi = yScale(st.mean + st.sd);
        g += `<line x1="${cx.toFixed(1)}" y1="${eHi.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${eLo.toFixed(1)}" stroke="#0F172A" stroke-width="1.5"/>`;
        g += `<line x1="${(cx - 8).toFixed(1)}" y1="${eHi.toFixed(1)}" x2="${(cx + 8).toFixed(1)}" y2="${eHi.toFixed(1)}" stroke="#0F172A" stroke-width="1.5"/>`;
        g += `<line x1="${(cx - 8).toFixed(1)}" y1="${eLo.toFixed(1)}" x2="${(cx + 8).toFixed(1)}" y2="${eLo.toFixed(1)}" stroke="#0F172A" stroke-width="1.5"/>`;
      }

      if (style === "box" || style === "violin") {
        const bw = style === "violin" ? Math.min(18, maxBoxW * 0.38) : maxBoxW;
        const yQ1 = yScale(st.q1), yQ3 = yScale(st.q3), yMed = yScale(st.median);
        const whiskLo = Math.max(st.min, st.q1 - 1.5 * st.iqr);
        const whiskHi = Math.min(st.max, st.q3 + 1.5 * st.iqr);
        g += `<line x1="${cx.toFixed(1)}" y1="${yScale(whiskHi).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yScale(whiskLo).toFixed(1)}" stroke="#0F172A" stroke-width="1.3"/>`;
        g += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${yQ3.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, yQ1 - yQ3).toFixed(1)}" fill="${style === "violin" ? "#FFFFFF" : col}" fill-opacity="${style === "violin" ? "0.9" : "0.26"}" stroke="${col}" stroke-width="1.6" rx="2"/>`;
        g += `<line x1="${(cx - bw / 2).toFixed(1)}" y1="${yMed.toFixed(1)}" x2="${(cx + bw / 2).toFixed(1)}" y2="${yMed.toFixed(1)}" stroke="#0F172A" stroke-width="2.2"/>`;
      }

      // Individual observations (jittered points)
      if (showPoints || style === "superplot") {
        const maxDraw = Math.min(grp.items.length, 400);
        const spread = style === "superplot" ? Math.min(44, xStep * 0.34) : Math.min(28, xStep * 0.24);
        for (let k = 0; k < maxDraw; k++) {
          const it = grp.items[k];
          const px = cx + jit() * spread;
          const py = yScale(it.val);
          const pCol = (style === "superplot" && it.rep && repList.length)
            ? repColors[repList.indexOf(it.rep) % repColors.length]
            : col;
          g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${style === "superplot" ? "2.6" : "2.8"}" fill="${pCol}" fill-opacity="${style === "superplot" ? "0.45" : "0.62"}" stroke="#FFFFFF" stroke-width="0.4"><title>${escXml(grp.name)}${it.rep ? " · " + escXml(it.rep) : ""}: ${fmtNum(it.val, 2, decSep)}</title></circle>`;
        }
      }

      // SuperPlot replicate means + grand mean bar
      if (style === "superplot") {
        const ym = yScale(st.mean), eHi = yScale(st.mean + st.sd), eLo = yScale(st.mean - st.sd);
        g += `<line x1="${(cx - 18).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${(cx + 18).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="#0F172A" stroke-width="2.4"/>`;
        g += `<line x1="${cx.toFixed(1)}" y1="${eHi.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${eLo.toFixed(1)}" stroke="#0F172A" stroke-width="1.3"/>`;
        grp.repMeans.forEach((rm, rIdx) => {
          const rCol = repColors[repList.indexOf(rm.rep) % repColors.length];
          const rx = cx + (rIdx - (grp.repMeans.length - 1) / 2) * 11;
          const ry = yScale(rm.mean);
          g += `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="5.6" fill="${rCol}" stroke="#0F172A" stroke-width="1.4"><title>${escXml(grp.name)} · ${escXml(rm.rep)} mean = ${fmtNum(rm.mean, 2, decSep)} (n=${rm.n})</title></circle>`;
        });
      }

      // X tick + Group label + n
      g += `<line x1="${cx.toFixed(1)}" y1="${padT + ph}" x2="${cx.toFixed(1)}" y2="${padT + ph + 5}" stroke="#0F172A" stroke-width="1.2"/>`;
      g += `<text x="${cx.toFixed(1)}" y="${padT + ph + 20}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0F172A">${escXml(grp.name.slice(0, 18))}</text>`;
      g += `<text x="${cx.toFixed(1)}" y="${padT + ph + 35}" text-anchor="middle" font-size="10.5" fill="#64748B">n = ${st.n}</text>`;
    });

    // Automatic Prism-style Significance Brackets (*, **, ***, or exact p)
    if (sigPairs.length) {
      const baseTopY = yScale(maxY) - 14;
      sigPairs.forEach((pr, bIdx) => {
        const x1 = xCenter(pr.i), x2 = xCenter(pr.j);
        const by = Math.max(padT + 8, baseTopY - bIdx * 22);
        const lbl = bracketMode === "pval" ? ("p = " + fmtP(pr.pAdj, decSep, opts.apaNoZero)) : pStars(pr.pAdj);
        g += `<path d="M${x1.toFixed(1)},${(by + 6).toFixed(1)} L${x1.toFixed(1)},${by.toFixed(1)} L${x2.toFixed(1)},${by.toFixed(1)} L${x2.toFixed(1)},${(by + 6).toFixed(1)}" fill="none" stroke="#0F172A" stroke-width="1.2"/>`;
        g += `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${(by - 4).toFixed(1)}" text-anchor="middle" font-size="${lbl === "ns" || bracketMode === "pval" ? "10.5" : "12.5"}" font-weight="700" fill="#0F172A">${escXml(lbl)}</text>`;
      });
    }

    // SuperPlot replicate legend
    if (style === "superplot" && repList.length) {
      let lx = padL + pw - repList.length * 88;
      repList.slice(0, 5).forEach((rn, rIdx) => {
        const rCol = repColors[rIdx % repColors.length];
        g += `<circle cx="${(lx + 6).toFixed(1)}" cy="22" r="4.5" fill="${rCol}" stroke="#0F172A" stroke-width="1"/>`;
        g += `<text x="${(lx + 15).toFixed(1)}" y="26" font-size="10.5" fill="#334155">${escXml(rn)}</text>`;
        lx += 88;
      });
    }

    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 10.5 }, opts));
  }

  // =========================================================================
  // 2. MULTI-CURVE ROC + DELONG SVG
  // =========================================================================
  function renderRocSvg(res, opts) {
    opts = opts || {};
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const decSep = opts.decSep || ".";
    const w = 680, h = 500;
    const padL = 72, padR = 32, padT = 62, padB = 64;
    const size = Math.min(w - padL - padR, h - padT - padB);
    const x0 = padL, y0 = padT;
    const xS = (v) => x0 + v * size;
    const yS = (v) => y0 + size - v * size;

    let g = "";
    g += `<text x="${x0}" y="26" font-size="15" font-weight="700" fill="#0F172A">${escXml(opts.title || ("ROC · " + res.outcomeCol + " (" + res.posClass + ")"))}</text>`;
    const subCmp = res.comparisons.length
      ? `DeLong (${res.paired ? "paired" : "unpaired"}): ${res.comparisons[0].m1} vs ${res.comparisons[0].m2}, ${fmtPExpr(res.comparisons[0].p, decSep, opts.apaNoZero)}`
      : `${res.curves.length} curve(s) · Exact Sun & Xu (2014) DeLong 95% CI`;
    g += `<text x="${x0}" y="44" font-size="11.5" fill="#475569">${escXml(subCmp)}</text>`;

    // Grid + axes
    for (let k = 0; k <= 5; k++) {
      const v = k * 0.2;
      const xx = xS(v), yy = yS(v);
      g += `<line x1="${xx.toFixed(1)}" y1="${y0}" x2="${xx.toFixed(1)}" y2="${y0 + size}" stroke="#F1F5F9" stroke-width="0.9"/>`;
      g += `<line x1="${x0}" y1="${yy.toFixed(1)}" x2="${x0 + size}" y2="${yy.toFixed(1)}" stroke="#F1F5F9" stroke-width="0.9"/>`;
      g += `<text x="${xx.toFixed(1)}" y="${y0 + size + 18}" text-anchor="middle" font-size="11" fill="#334155">${fmtNum(v, 1, decSep)}</text>`;
      g += `<text x="${x0 - 10}" y="${(yy + 3.8).toFixed(1)}" text-anchor="end" font-size="11" fill="#334155">${fmtNum(v, 1, decSep)}</text>`;
    }
    g += `<rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="none" stroke="#0F172A" stroke-width="1.3"/>`;
    g += `<line x1="${x0}" y1="${y0 + size}" x2="${x0 + size}" y2="${y0}" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="5,4"/>`;

    g += `<text x="${(x0 + size / 2).toFixed(1)}" y="${y0 + size + 42}" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(opts.xLabel || "1 − Specificity (False Positive Rate)")}</text>`;
    g += `<text x="20" y="${(y0 + size / 2).toFixed(1)}" transform="rotate(-90 20 ${(y0 + size / 2).toFixed(1)})" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(opts.yLabel || "Sensitivity (True Positive Rate)")}</text>`;

    // Curves + optimal Youden diamond
    res.curves.forEach((c, idx) => {
      const col = colors[idx % colors.length];
      const pts = c.points.map(p => `${xS(p.fpr).toFixed(1)},${yS(p.tpr).toFixed(1)}`).join(" ");
      g += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;
      if (c.bestCut) {
        const bx = xS(1 - c.bestCut.sp), by = yS(c.bestCut.se);
        g += `<polygon points="${bx.toFixed(1)},${(by-5.5).toFixed(1)} ${(bx+5.5).toFixed(1)},${by.toFixed(1)} ${bx.toFixed(1)},${(by+5.5).toFixed(1)} ${(bx-5.5).toFixed(1)},${by.toFixed(1)}" fill="${col}" stroke="#FFFFFF" stroke-width="1.3"><title>${escXml(c.marker)} Youden J=${fmtNum(c.bestCut.youden, 3, decSep)} @ ${fmtNum(c.bestCut.threshold, 2, decSep)} (Se=${fmtNum(c.bestCut.se*100,1,decSep)}%, Sp=${fmtNum(c.bestCut.sp*100,1,decSep)}%)</title></polygon>`;
      }
    });

    // Legend box inside lower-right
    const legH = 18 + res.curves.length * 20;
    const legW = Math.min(260, size * 0.68);
    const lx = x0 + size - legW - 10, ly = y0 + size - legH - 10;
    g += `<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${legW.toFixed(1)}" height="${legH}" rx="6" fill="#FFFFFF" fill-opacity="0.93" stroke="#CBD5E1" stroke-width="1"/>`;
    res.curves.forEach((c, idx) => {
      const col = colors[idx % colors.length];
      const ry = ly + 18 + idx * 20;
      g += `<line x1="${(lx + 10).toFixed(1)}" y1="${(ry - 4).toFixed(1)}" x2="${(lx + 26).toFixed(1)}" y2="${(ry - 4).toFixed(1)}" stroke="${col}" stroke-width="2.6"/>`;
      g += `<text x="${(lx + 32).toFixed(1)}" y="${ry.toFixed(1)}" font-size="10.8" fill="#0F172A"><tspan font-weight="700">${escXml(c.marker.slice(0, 14))}</tspan> AUC ${fmtNum(c.auc, 3, decSep)} (${fmtNum(c.ciLo, 2, decSep)}–${fmtNum(c.ciHi, 2, decSep)})</text>`;
    });

    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 10.8 }, opts));
  }

  // =========================================================================
  // 3. UNIFIED KAPLAN-MEIER + PIXEL-ALIGNED NUMBER-AT-RISK TABLE IN ONE SVG
  // =========================================================================
  function renderKaplanMeierSvg(res, opts) {
    opts = opts || {};
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const decSep = opts.decSep || ".";
    const showCI = opts.showCI !== false;
    const showCensors = opts.showCensors !== false;
    const nGrp = res.curves.length;
    const maxNameLen = Math.max(8, ...res.curves.map(c => c.name.length));
    const padL = Math.max(84, Math.min(148, 22 + maxNameLen * 6.8));
    const padR = 28, padT = 62;
    const plotH = 310;
    const tableTop = padT + plotH + 46;
    const rowH = 20;
    const h = tableTop + 26 + nGrp * rowH + 14;
    const w = 740;
    const pw = w - padL - padR;

    const xScale = (t) => padL + (t / Math.max(1e-9, res.maxTime)) * pw;
    const yScale = (s) => padT + plotH - s * plotH;

    let g = "";
    const title = opts.title || `Kaplan-Meier · ${res.timeCol} × ${res.groupCol || "Overall"}`;
    const lrTxt = Number.isFinite(res.logRank.p)
      ? `Log-Rank χ² = ${fmtNum(res.logRank.chi2, 2, decSep)}, ${fmtPExpr(res.logRank.p, decSep, opts.apaNoZero)}${Number.isFinite(res.logRank.hr) ? ` · HR = ${fmtNum(res.logRank.hr, 2, decSep)} (${fmtNum(res.logRank.hrLo, 2, decSep)}–${fmtNum(res.logRank.hrHi, 2, decSep)})` : ""}`
      : `n = ${res.totalN} · 95% CI (${res.confType})`;
    g += `<text x="${padL}" y="26" font-size="15" font-weight="700" fill="#0F172A">${escXml(title)}</text>`;
    g += `<text x="${padL}" y="44" font-size="11.5" fill="#475569">${escXml(lrTxt)}</text>`;

    // Y grid + ticks (0.0 to 1.0)
    for (let k = 0; k <= 5; k++) {
      const sv = k * 0.2;
      const yy = yScale(sv);
      g += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${padL + pw}" y2="${yy.toFixed(1)}" stroke="#E2E8F0" stroke-width="0.8"/>`;
      g += `<line x1="${padL - 5}" y1="${yy.toFixed(1)}" x2="${padL}" y2="${yy.toFixed(1)}" stroke="#0F172A" stroke-width="1.2"/>`;
      g += `<text x="${padL - 9}" y="${(yy + 3.8).toFixed(1)}" text-anchor="end" font-size="11" fill="#334155">${fmtNum(sv, 1, decSep)}</text>`;
    }
    // 0.5 median dashed guide
    g += `<line x1="${padL}" y1="${yScale(0.5).toFixed(1)}" x2="${padL + pw}" y2="${yScale(0.5).toFixed(1)}" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4,4"/>`;

    // Axes
    g += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#0F172A" stroke-width="1.4"/>`;
    g += `<line x1="${padL}" y1="${padT + plotH}" x2="${padL + pw}" y2="${padT + plotH}" stroke="#0F172A" stroke-width="1.4"/>`;
    g += `<text x="20" y="${(padT + plotH / 2).toFixed(1)}" transform="rotate(-90 20 ${(padT + plotH / 2).toFixed(1)})" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(opts.yLabel || "Survival Probability")}</text>`;

    // X ticks using EXACT same xScale used for Number-at-Risk table below!
    for (const tv of res.ticks) {
      const xx = xScale(tv);
      g += `<line x1="${xx.toFixed(1)}" y1="${padT + plotH}" x2="${xx.toFixed(1)}" y2="${padT + plotH + 5}" stroke="#0F172A" stroke-width="1.2"/>`;
      g += `<text x="${xx.toFixed(1)}" y="${padT + plotH + 19}" text-anchor="middle" font-size="11" fill="#334155">${escXml(String(tv))}</text>`;
    }
    g += `<text x="${(padL + pw / 2).toFixed(1)}" y="${padT + plotH + 36}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0F172A">${escXml(opts.xLabel || res.timeCol)}</text>`;

    // Curves + 95% CI step ribbons + censoring ticks (+)
    res.curves.forEach((c, idx) => {
      const col = colors[idx % colors.length];
      if (showCI && c.steps.length > 1) {
        let up = "", dn = [];
        for (let i = 0; i < c.steps.length; i++) {
          const st = c.steps[i];
          const nx = i + 1 < c.steps.length ? xScale(c.steps[i + 1].t) : xScale(Math.max(st.t, c.censors.length ? c.censors[c.censors.length - 1].t : st.t));
          const x1 = xScale(st.t);
          const yHi = yScale(Number.isFinite(st.hi) ? st.hi : st.s);
          const yLo = yScale(Number.isFinite(st.lo) ? st.lo : st.s);
          up += (i === 0 ? "M" : "L") + `${x1.toFixed(1)},${yHi.toFixed(1)} L${nx.toFixed(1)},${yHi.toFixed(1)} `;
          dn.push(`${nx.toFixed(1)},${yLo.toFixed(1)}`, `${x1.toFixed(1)},${yLo.toFixed(1)}`);
        }
        const poly = up + "L" + dn.reverse().join(" L") + " Z";
        g += `<path d="${poly}" fill="${col}" fill-opacity="0.14" stroke="none"/>`;
      }
      // Step curve path
      let dPath = "";
      for (let i = 0; i < c.steps.length; i++) {
        const st = c.steps[i];
        const xx = xScale(st.t), yy = yScale(st.s);
        if (i === 0) dPath += `M${xx.toFixed(1)},${yy.toFixed(1)}`;
        else dPath += ` H${xx.toFixed(1)} V${yy.toFixed(1)}`;
      }
      const lastCens = c.censors.length ? c.censors[c.censors.length - 1].t : 0;
      const lastT = Math.max(c.steps[c.steps.length - 1].t, lastCens);
      if (lastT > c.steps[c.steps.length - 1].t) dPath += ` H${xScale(lastT).toFixed(1)}`;
      g += `<path d="${dPath}" fill="none" stroke="${col}" stroke-width="2.3"/>`;

      if (showCensors) {
        for (const cen of c.censors) {
          const cx = xScale(cen.t), cy = yScale(cen.s);
          g += `<line x1="${cx.toFixed(1)}" y1="${(cy - 3.8).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(cy + 3.8).toFixed(1)}" stroke="${col}" stroke-width="1.3"><title>${escXml(c.name)} censored at t=${cen.t}</title></line>`;
        }
      }
    });

    // Legend top-right
    const legW = 215, legH = 14 + nGrp * 19;
    const lx = padL + pw - legW - 8, ly = padT + 8;
    g += `<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${legW}" height="${legH}" rx="6" fill="#FFFFFF" fill-opacity="0.92" stroke="#CBD5E1" stroke-width="0.9"/>`;
    res.curves.forEach((c, idx) => {
      const col = colors[idx % colors.length];
      const ry = ly + 17 + idx * 19;
      g += `<line x1="${(lx + 10).toFixed(1)}" y1="${(ry - 4).toFixed(1)}" x2="${(lx + 26).toFixed(1)}" y2="${(ry - 4).toFixed(1)}" stroke="${col}" stroke-width="2.5"/>`;
      const medStr = Number.isFinite(c.median) ? fmtNum(c.median, 1, decSep) : "NR";
      g += `<text x="${(lx + 32).toFixed(1)}" y="${ry.toFixed(1)}" font-size="10.8" fill="#0F172A"><tspan font-weight="700">${escXml(c.name.slice(0, 14))}</tspan> (med=${medStr})</text>`;
    });

    // UNIFIED NUMBER-AT-RISK TABLE (aligned pixel-perfect to xScale(tick)!)
    g += `<line x1="${padL}" y1="${tableTop}" x2="${padL + pw}" y2="${tableTop}" stroke="#CBD5E1" stroke-width="1"/>`;
    g += `<text x="${padL - 8}" y="${tableTop + 16}" text-anchor="end" font-size="11" font-weight="700" fill="#0F172A">${escXml(opts.atRiskLabel || "Number at risk")}</text>`;
    res.atRiskMatrix.forEach((row, rIdx) => {
      const col = colors[rIdx % colors.length];
      const ry = tableTop + 34 + rIdx * rowH;
      g += `<text x="${padL - 8}" y="${ry}" text-anchor="end" font-size="10.8" font-weight="600" fill="${col}">${escXml(row.name.slice(0, 18))}</text>`;
      row.counts.forEach((cnt, tIdx) => {
        const xx = xScale(res.ticks[tIdx]);
        g += `<text x="${xx.toFixed(1)}" y="${ry}" text-anchor="middle" font-size="10.8" fill="#334155">${cnt}</text>`;
      });
    });

    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 10.8 }, opts));
  }

  // =========================================================================
  // 4. BLAND-ALTMAN AGREEMENT SVG
  // =========================================================================
  function renderBlandAltmanSvg(res, opts) {
    opts = opts || {};
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const decSep = opts.decSep || ".";
    const w = 700, h = 450;
    const padL = 74, padR = 96, padT = 62, padB = 62;
    const pw = w - padL - padR, ph = h - padT - padB;
    if (!res.pairs || res.pairs.length < 3) return buildSvgShell(w, h, `<text x="${w/2}" y="${h/2}" text-anchor="middle" fill="#64748B">n &lt; 3</text>`, opts);

    const avgs = res.pairs.map(p => p.avg), diffs = res.pairs.map(p => p.diff);
    const xTicks = niceTicks(Math.min(...avgs), Math.max(...avgs), 5);
    const yAll = diffs.concat([res.loaLoCI[0], res.loaHiCI[1], 0]);
    const yTicks = niceTicks(Math.min(...yAll), Math.max(...yAll), 5);
    const xS = (v) => padL + ((v - xTicks[0]) / Math.max(1e-9, xTicks[xTicks.length - 1] - xTicks[0])) * pw;
    const yS = (v) => padT + ph - ((v - yTicks[0]) / Math.max(1e-9, yTicks[yTicks.length - 1] - yTicks[0])) * ph;

    let g = "";
    const title = opts.title || `Bland-Altman · ${res.colA} vs ${res.colB}`;
    const sub = `Bias = ${fmtNum(res.bias, 2, decSep)} · LoA = [${fmtNum(res.loaLo, 2, decSep)}, ${fmtNum(res.loaHi, 2, decSep)}] · Lin CCC = ${fmtNum(res.ccc, 3, decSep)} (n = ${res.n})`;
    g += `<text x="${padL}" y="26" font-size="15" font-weight="700" fill="#0F172A">${escXml(title)}</text>`;
    g += `<text x="${padL}" y="44" font-size="11.2" fill="#475569">${escXml(sub)}</text>`;

    for (const tv of yTicks) {
      const yy = yS(tv);
      g += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${padL + pw}" y2="${yy.toFixed(1)}" stroke="#F1F5F9" stroke-width="0.9"/>`;
      g += `<text x="${padL - 9}" y="${(yy + 3.8).toFixed(1)}" text-anchor="end" font-size="11" fill="#334155">${fmtNum(tv, 1, decSep)}</text>`;
    }
    for (const tv of xTicks) {
      const xx = xS(tv);
      g += `<line x1="${xx.toFixed(1)}" y1="${padT + ph}" x2="${xx.toFixed(1)}" y2="${padT + ph + 5}" stroke="#0F172A" stroke-width="1.2"/>`;
      g += `<text x="${xx.toFixed(1)}" y="${padT + ph + 19}" text-anchor="middle" font-size="11" fill="#334155">${fmtNum(tv, 1, decSep)}</text>`;
    }
    g += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="#0F172A" stroke-width="1.3"/>`;
    g += `<line x1="${padL}" y1="${padT + ph}" x2="${padL + pw}" y2="${padT + ph}" stroke="#0F172A" stroke-width="1.3"/>`;

    // Zero reference line
    if (yTicks[0] <= 0 && yTicks[yTicks.length - 1] >= 0) {
      g += `<line x1="${padL}" y1="${yS(0).toFixed(1)}" x2="${padL + pw}" y2="${yS(0).toFixed(1)}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2,3"/>`;
    }

    // 95% CI shaded bands for Bias and LoA
    const drawBand = (ci, color) => {
      const y1 = yS(ci[1]), y2 = yS(ci[0]);
      g += `<rect x="${padL}" y="${Math.min(y1, y2).toFixed(1)}" width="${pw}" height="${Math.abs(y2 - y1).toFixed(1)}" fill="${color}" fill-opacity="0.11"/>`;
    };
    drawBand(res.biasCI, colors[0]);
    drawBand(res.loaHiCI, colors[1]);
    drawBand(res.loaLoCI, colors[1]);

    // Bias & LoA horizontal lines + right-margin annotations
    const yBias = yS(res.bias), yHi = yS(res.loaHi), yLo = yS(res.loaLo);
    g += `<line x1="${padL}" y1="${yBias.toFixed(1)}" x2="${padL + pw}" y2="${yBias.toFixed(1)}" stroke="${colors[0]}" stroke-width="2"/>`;
    g += `<line x1="${padL}" y1="${yHi.toFixed(1)}" x2="${padL + pw}" y2="${yHi.toFixed(1)}" stroke="${colors[1]}" stroke-width="1.8" stroke-dasharray="6,4"/>`;
    g += `<line x1="${padL}" y1="${yLo.toFixed(1)}" x2="${padL + pw}" y2="${yLo.toFixed(1)}" stroke="${colors[1]}" stroke-width="1.8" stroke-dasharray="6,4"/>`;

    g += `<text x="${padL + pw + 6}" y="${(yHi + 3.5).toFixed(1)}" font-size="10.2" font-weight="600" fill="${colors[1]}">+1.96 SD: ${fmtNum(res.loaHi, 1, decSep)}</text>`;
    g += `<text x="${padL + pw + 6}" y="${(yBias + 3.5).toFixed(1)}" font-size="10.2" font-weight="700" fill="${colors[0]}">Bias: ${fmtNum(res.bias, 2, decSep)}</text>`;
    g += `<text x="${padL + pw + 6}" y="${(yLo + 3.5).toFixed(1)}" font-size="10.2" font-weight="600" fill="${colors[1]}">−1.96 SD: ${fmtNum(res.loaLo, 1, decSep)}</text>`;

    // Optional proportional bias trend line
    if (opts.showPropBias) {
      const rx1 = xTicks[0], rx2 = xTicks[xTicks.length - 1];
      g += `<line x1="${xS(rx1).toFixed(1)}" y1="${yS(res.intercept + res.slope * rx1).toFixed(1)}" x2="${xS(rx2).toFixed(1)}" y2="${yS(res.intercept + res.slope * rx2).toFixed(1)}" stroke="#0F766E" stroke-width="1.5" stroke-dasharray="3,3"/>`;
    }

    // Scatter points
    for (const pt of res.pairs) {
      const out = pt.diff < res.loaLo || pt.diff > res.loaHi;
      g += `<circle cx="${xS(pt.avg).toFixed(1)}" cy="${yS(pt.diff).toFixed(1)}" r="4.2" fill="${out ? colors[1] : colors[0]}" fill-opacity="0.78" stroke="#FFFFFF" stroke-width="0.9"><title>Mean=${fmtNum(pt.avg, 2, decSep)}, Diff=${fmtNum(pt.diff, 2, decSep)} (A=${pt.a}, B=${pt.b})</title></circle>`;
    }

    g += `<text x="${(padL + pw / 2).toFixed(1)}" y="${padT + ph + 42}" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(opts.xLabel || `Mean of ${res.colA} & ${res.colB}`)}</text>`;
    const yLab = res.mode === "percent" ? `Difference % (${res.colA} − ${res.colB}) / Mean` : (res.mode === "log_ratio" ? `log10(${res.colA} / ${res.colB})` : `Difference (${res.colA} − ${res.colB})`);
    g += `<text x="20" y="${(padT + ph / 2).toFixed(1)}" transform="rotate(-90 20 ${(padT + ph / 2).toFixed(1)})" text-anchor="middle" font-size="12" font-weight="600" fill="#0F172A">${escXml(opts.yLabel || yLab)}</text>`;

    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 10.2 }, opts));
  }

  // =========================================================================
  // 5. IRAMUTEQ / REINERT CHD DENDROGRAM + 2D AFC SVG
  // =========================================================================
  function renderReinertDendrogramSvg(res, opts) {
    opts = opts || {};
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const activeClass = opts.activeClass || null;
    const k = res.classes.length;
    const w = 740, h = 420;
    const colW = (w - 60) / Math.max(1, k);
    let g = "";
    g += `<text x="28" y="26" font-size="15" font-weight="700" fill="#0F172A">${escXml(opts.title || "Reinert CHD Dendrogram")}</text>`;
    g += `<text x="28" y="44" font-size="11.2" fill="#475569">${res.classifiedCount} / ${res.totalSegments} UCE (${res.retentionPct.toFixed(1)}%) · ${k} classes</text>`;

    // Draw clean hierarchical tree connectors above columns
    const treeTop = 62, barTop = 128;
    const centers = res.classes.map((_, i) => 30 + colW * (i + 0.5));
    if (k >= 2) {
      g += `<line x1="${centers[0].toFixed(1)}" y1="${treeTop}" x2="${centers[k - 1].toFixed(1)}" y2="${treeTop}" stroke="#334155" stroke-width="1.8"/>`;
      for (let i = 0; i < k; i++) {
        const midY = treeTop + ((i % 2) * 20 + 26);
        g += `<line x1="${centers[i].toFixed(1)}" y1="${treeTop}" x2="${centers[i].toFixed(1)}" y2="${barTop}" stroke="#334155" stroke-width="1.6"/>`;
        if (i < k - 1 && i % 2 === 0 && k >= 4) {
          g += `<line x1="${centers[i].toFixed(1)}" y1="${midY}" x2="${centers[i + 1].toFixed(1)}" y2="${midY}" stroke="#64748B" stroke-width="1.3" stroke-dasharray="3,2"/>`;
        }
      }
    }

    res.classes.forEach((cl, idx) => {
      const col = colors[idx % colors.length];
      const cx = centers[idx];
      const boxW = Math.min(155, colW - 14);
      const isAct = activeClass === cl.id;
      const strokeW = isAct ? 2.8 : 1.3;
      g += `<g class="bvc-chd-col" data-class-id="${cl.id}" style="cursor:pointer;">`;
      g += `<rect x="${(cx - boxW / 2).toFixed(1)}" y="${barTop}" width="${boxW.toFixed(1)}" height="42" rx="6" fill="${col}" fill-opacity="${isAct ? "1" : "0.86"}" stroke="#0F172A" stroke-width="${isAct ? 2 : 0}"/>`;
      g += `<text x="${cx.toFixed(1)}" y="${barTop + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">${escXml(cl.label)}</text>`;
      g += `<text x="${cx.toFixed(1)}" y="${barTop + 34}" text-anchor="middle" font-size="10.5" fill="#F8FAFC">${cl.pct.toFixed(1)}% (n=${cl.count})</text>`;

      // Top chi2 characteristic words box
      const listH = 226;
      g += `<rect x="${(cx - boxW / 2).toFixed(1)}" y="${barTop + 48}" width="${boxW.toFixed(1)}" height="${listH}" rx="6" fill="${isAct ? "#F8FAFC" : "#FFFFFF"}" stroke="${isAct ? col : "#CBD5E1"}" stroke-width="${strokeW}"/>`;
      cl.topWords.slice(0, 10).forEach((tw, wIdx) => {
        const wy = barTop + 67 + wIdx * 20;
        g += `<text x="${(cx - boxW / 2 + 10).toFixed(1)}" y="${wy}" font-size="10.8" font-weight="${wIdx < 3 ? "700" : "500"}" fill="#0F172A">${escXml(tw.word.slice(0, 16))}</text>`;
        g += `<text x="${(cx + boxW / 2 - 8).toFixed(1)}" y="${wy}" text-anchor="end" font-size="9.8" fill="#64748B">χ² ${tw.chi2.toFixed(1)}</text>`;
      });
      g += `</g>`;
    });

    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 9.8 }, opts));
  }

  function renderReinertAfcSvg(res, opts) {
    opts = opts || {};
    const colors = PALETTES[opts.palette || "okabe"] || PALETTES.okabe;
    const activeClass = opts.activeClass || null;
    const w = 680, h = 440;
    const padL = 62, padR = 30, padT = 56, padB = 54;
    const pw = w - padL - padR, ph = h - padT - padB;
    const pts = (res.afc && res.afc.points) || [];
    if (!pts.length) return buildSvgShell(w, h, `<text x="${w/2}" y="${h/2}" text-anchor="middle" fill="#64748B">AFC requires ≥ 3 classes</text>`, opts);

    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const maxAbsX = Math.max(0.5, ...xs.map(Math.abs)) * 1.32;
    const maxAbsY = Math.max(0.5, ...ys.map(Math.abs)) * 1.32;
    const xS = (v) => padL + ((v + maxAbsX) / (2 * maxAbsX)) * pw;
    const yS = (v) => padT + ph - ((v + maxAbsY) / (2 * maxAbsY)) * ph;

    let g = "";
    g += `<text x="${padL}" y="24" font-size="14.5" font-weight="700" fill="#0F172A">${escXml(opts.title || "Correspondence Analysis (AFC 2D)")}</text>`;
    g += `<text x="${padL}" y="41" font-size="11" fill="#475569">Dim 1: ${(res.afc.var1 || 0).toFixed(1)}% · Dim 2: ${(res.afc.var2 || 0).toFixed(1)}%</text>`;

    g += `<rect x="${padL}" y="${padT}" width="${pw}" height="${ph}" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1"/>`;
    g += `<line x1="${padL}" y1="${yS(0).toFixed(1)}" x2="${padL + pw}" y2="${yS(0).toFixed(1)}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4,3"/>`;
    g += `<line x1="${xS(0).toFixed(1)}" y1="${padT}" x2="${xS(0).toFixed(1)}" y2="${padT + ph}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4,3"/>`;

    const placed = [];
    for (const p of pts) {
      const col = colors[(p.classId - 1) % colors.length];
      const dim = activeClass && activeClass !== p.classId;
      const px = xS(p.x), py = yS(p.y);
      if (p.kind === "class") {
        const onRight = px > padL + pw * 0.62;
        const tx = onRight ? px - 11 : px + 11;
        const anchor = onRight ? "end" : "start";
        g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7.5" fill="${col}" fill-opacity="${dim ? 0.25 : 0.95}" stroke="#0F172A" stroke-width="1.4" data-class-id="${p.classId}" style="cursor:pointer;"/>`;
        g += `<text x="${tx.toFixed(1)}" y="${(py + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11.2" font-weight="700" fill="${col}" fill-opacity="${dim ? 0.3 : 1}">${escXml(p.label)}</text>`;
        placed.push({ x: px, y: py });
      } else {
        let wy = Math.max(padT + 14, Math.min(padT + ph - 10, py));
        let wx = Math.max(padL + 36, Math.min(padL + pw - 36, px));
        for (let tries = 0; tries < 6; tries++) {
          const hit = placed.some(q => Math.abs(q.x - wx) < 58 && Math.abs(q.y - wy) < 13);
          if (!hit) break;
          wy += (tries % 2 === 0 ? 13 : -13) * Math.ceil((tries + 1) / 2);
          wy = Math.max(padT + 14, Math.min(padT + ph - 10, wy));
        }
        placed.push({ x: wx, y: wy });
        g += `<text x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" text-anchor="middle" font-size="${p.chi2 > 18 ? 11 : 9.8}" font-weight="${p.chi2 > 18 ? "700" : "400"}" fill="${col}" fill-opacity="${dim ? 0.2 : 0.92}">${escXml(p.label)}</text>`;
      }
    }
    return buildSvgShell(w, h, g, Object.assign({ minFontPx: 9.8 }, opts));
  }

  global.BivecStudioCharts = {
    PALETTES,
    JOURNAL_PRESETS,
    fmtNum,
    fmtP,
    pStars,
    renderBioPlotSvg,
    renderRocSvg,
    renderKaplanMeierSvg,
    renderBlandAltmanSvg,
    renderReinertDendrogramSvg,
    renderReinertAfcSvg
  };
})(typeof window !== "undefined" ? window : globalThis);

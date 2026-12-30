/* ==========================================================================
   BIVEC Studio — Psychometric Network Publication-Grade SVG Charts v30.2 (MIT)
   - Deterministic Fruchterman-Reingold spring layout (grouped community start)
   - Haslbeck-Waldorp R^2 predictability halo ring per node
   - Colorblind-safe Okabe-Ito community palette + Amber bridge ring highlight
   - Positive (teal) vs. Negative/Protective (crimson) weighted edges
   - Interactive node click for live 2-step intervention relief overlay
   - Dual-panel Standardized Centrality & Bridge Centrality lollipop SVG
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BivecStudioNetCharts = factory();
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const PALETTE = [
    { fill: "#E0F2FE", stroke: "#0369A1", ink: "#0C4A6E" }, // Blue
    { fill: "#EDE9FE", stroke: "#6D28D9", ink: "#4C1D95" }, // Violet
    { fill: "#DCFCE7", stroke: "#15803D", ink: "#14532D" }, // Emerald
    { fill: "#FEF3C7", stroke: "#B45309", ink: "#78350F" }, // Amber
    { fill: "#FCE7F3", stroke: "#BE185D", ink: "#831843" }, // Rose
    { fill: "#E2E8F0", stroke: "#334155", ink: "#0F172A" }  // Slate
  ];

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shortLabel(lbl) {
    const clean = String(lbl || "").replace(/^[A-Z0-9]{2,5}_/, "");
    return clean.length > 15 ? clean.slice(0, 14) + "…" : clean;
  }

  function computeSpringLayout(result, width, height) {
    const nodes = result.nodes;
    const p = nodes.length;
    const comms = Array.from(new Set(nodes.map(n => n.community)));
    const cx = width * 0.5;
    const cy = height * 0.52;
    const rx = width * 0.34;
    const ry = height * 0.34;

    // Group-ordered circular initialization so communities start spatially coherent
    const order = Array.from({ length: p }, (_, i) => i).sort((a, b) => {
      const ca = comms.indexOf(nodes[a].community);
      const cb = comms.indexOf(nodes[b].community);
      return (ca - cb) || (b - a);
    });
    const pos = new Array(p);
    for (let k = 0; k < p; k++) {
      const idx = order[k];
      const ang = (2 * Math.PI * k) / p - Math.PI / 2;
      pos[idx] = { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) };
    }

    // Fruchterman-Reingold weighted iterations (deterministic)
    const area = (width * 0.72) * (height * 0.72);
    const kIdeal = Math.sqrt(area / Math.max(4, p));
    const W = result.weight_matrix;
    const iters = 140;
    let temp = Math.min(width, height) * 0.12;

    for (let it = 0; it < iters; it++) {
      const disp = Array.from({ length: p }, () => ({ x: 0, y: 0 }));
      for (let i = 0; i < p; i++) {
        for (let j = i + 1; j < p; j++) {
          let dx = pos[i].x - pos[j].x;
          let dy = pos[i].y - pos[j].y;
          let dist = Math.hypot(dx, dy);
          if (dist < 1.0) { dx = 1.0; dy = 0.5; dist = 1.12; }
          // Strong repulsion to guarantee non-overlapping labels
          const rep = (kIdeal * kIdeal * 1.15) / dist;
          const fx = (dx / dist) * rep;
          const fy = (dy / dist) * rep;
          disp[i].x += fx; disp[i].y += fy;
          disp[j].x -= fx; disp[j].y -= fy;

          const w = Math.abs(W[i][j]);
          if (w > 1e-4) {
            const att = ((dist * dist) / kIdeal) * (0.45 + 1.8 * w);
            const ax = (dx / dist) * att;
            const ay = (dy / dist) * att;
            disp[i].x -= ax; disp[i].y -= ay;
            disp[j].x += ax; disp[j].y += ay;
          }
        }
      }
      // Gentle gravity toward center
      for (let i = 0; i < p; i++) {
        disp[i].x += (cx - pos[i].x) * 0.08;
        disp[i].y += (cy - pos[i].y) * 0.08;
        const dMag = Math.hypot(disp[i].x, disp[i].y);
        if (dMag > 1e-6) {
          const step = Math.min(dMag, temp);
          pos[i].x += (disp[i].x / dMag) * step;
          pos[i].y += (disp[i].y / dMag) * step;
        }
        pos[i].x = Math.max(76, Math.min(width - 76, pos[i].x));
        pos[i].y = Math.max(72, Math.min(height - 54, pos[i].y));
      }
      temp *= 0.965;
    }

    // Final hard anti-collision relaxation pass (min center distance = 78px)
    const minDist = p > 18 ? 60 : 80;
    for (let pass = 0; pass < 35; pass++) {
      for (let i = 0; i < p; i++) {
        for (let j = i + 1; j < p; j++) {
          const dx = pos[i].x - pos[j].x;
          const dy = pos[i].y - pos[j].y;
          const d = Math.hypot(dx, dy);
          if (d < minDist && d > 0.01) {
            const push = (minDist - d) * 0.52;
            const ux = dx / d, uy = dy / d;
            pos[i].x = Math.max(74, Math.min(width - 74, pos[i].x + ux * push));
            pos[i].y = Math.max(70, Math.min(height - 54, pos[i].y + uy * push));
            pos[j].x = Math.max(74, Math.min(width - 74, pos[j].x - ux * push));
            pos[j].y = Math.max(70, Math.min(height - 54, pos[j].y - uy * push));
          }
        }
      }
    }
    return pos;
  }

  function renderNetworkSvg(result, opts) {
    opts = opts || {};
    const width = opts.width || 760;
    const height = opts.height || 520;
    const activeNodeIdx = typeof opts.activeNodeIdx === "number" ? opts.activeNodeIdx : -1;
    const labels = opts.uiLabels || {};

    const nodes = result.nodes;
    const edges = result.edges;
    const comms = result.communities.map(c => c.community);
    const commColor = {};
    comms.forEach((c, idx) => { commColor[c] = PALETTE[idx % PALETTE.length]; });

    const pos = computeSpringLayout(result, width, height);
    const maxAbsW = edges.length ? Math.max(...edges.map(e => e.abs_weight), 0.15) : 0.5;
    const sim = activeNodeIdx >= 0 ? result.intervention_simulation[activeNodeIdx] : null;
    const deltaVec = sim ? sim.delta_vector : null;

    const svgParts = [];
    svgParts.push(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height + 20}" width="${width}" height="${height + 20}" role="group" aria-label="${esc(labels.svgTitle || "Red Psicométrica EBICglasso")}" style="font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;background:#FFFFFF;border-radius:12px;">`
    );
    svgParts.push(`<rect x="0" y="0" width="${width}" height="${height + 20}" fill="#FFFFFF"/>`);

    // Header legend strip (communities + positive/negative + R^2 halo)
    let lx = 18;
    const ly = 24;
    comms.slice(0, 5).forEach(c => {
      const col = commColor[c];
      svgParts.push(`<circle cx="${lx + 6}" cy="${ly - 4}" r="5.5" fill="${col.fill}" stroke="${col.stroke}" stroke-width="2"/>`);
      svgParts.push(`<text x="${lx + 16}" y="${ly}" font-size="11.5" font-weight="600" fill="#1E293B">${esc(c)}</text>`);
      lx += 24 + Math.min(110, c.length * 7.2 + 12);
    });
    // Right legend: positive vs negative edges
    svgParts.push(`<line x1="${width - 240}" y1="${ly - 4}" x2="${width - 220}" y2="${ly - 4}" stroke="#0F766E" stroke-width="2.8" stroke-linecap="round"/>`);
    svgParts.push(`<text x="${width - 214}" y="${ly}" font-size="11" font-weight="600" fill="#334155">${esc(labels.legPos || "+ Positiva")}</text>`);
    svgParts.push(`<line x1="${width - 142}" y1="${ly - 4}" x2="${width - 122}" y2="${ly - 4}" stroke="#BE123C" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>`);
    svgParts.push(`<text x="${width - 116}" y="${ly}" font-size="11" font-weight="600" fill="#334155">${esc(labels.legNeg || "− Protectora")}</text>`);
    svgParts.push(`<line x1="16" y1="38" x2="${width - 16}" y2="38" stroke="#E2E8F0" stroke-width="1"/>`);

    // Draw edges
    edges.forEach(e => {
      const p1 = pos[e.source];
      const p2 = pos[e.target];
      const normW = Math.min(1, e.abs_weight / maxAbsW);
      const sw = (1.1 + normW * 4.4).toFixed(2);
      const isHighlight = activeNodeIdx >= 0 && (e.source === activeNodeIdx || e.target === activeNodeIdx);
      const baseOp = activeNodeIdx >= 0 ? (isHighlight ? 0.95 : 0.16) : (0.28 + normW * 0.62);
      const stroke = e.sign === "positive" ? "#0F766E" : "#BE123C";
      const dash = e.sign === "negative" ? ' stroke-dasharray="6 4"' : "";
      svgParts.push(
        `<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${baseOp.toFixed(2)}"${dash} stroke-linecap="round"><title>${esc(e.source_label)} — ${esc(e.target_label)}: w = ${e.weight.toFixed(3)}${e.is_bridge ? " (Bridge)" : ""}</title></line>`
      );
      // Show numeric weight label on top bridge edges or active node edges
      if (isHighlight || (activeNodeIdx < 0 && e.is_bridge && e.abs_weight >= maxAbsW * 0.42)) {
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        svgParts.push(`<rect x="${(mx - 17).toFixed(1)}" y="${(my - 8.5).toFixed(1)}" width="34" height="16" rx="4" fill="#FFFFFF" fill-opacity="0.92" stroke="#E2E8F0" stroke-width="0.8"/>`);
        svgParts.push(`<text x="${mx.toFixed(1)}" y="${(my + 3.2).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${stroke}">${e.weight > 0 ? "+" : ""}${e.weight.toFixed(2)}</text>`);
      }
    });

    // Draw nodes with R^2 predictability ring (Haslbeck & Waldorp) & bridge amber ring
    const baseR = nodes.length > 18 ? 17 : 22;
    nodes.forEach((nd, i) => {
      const pt = pos[i];
      const col = commColor[nd.community] || PALETTE[0];
      const r = baseR + Math.min(5, nd.strength * 2.1);
      const rOuter = r + 4.5;
      const circ = 2 * Math.PI * rOuter;
      const r2Len = Math.max(0, Math.min(1, nd.predictability_r2)) * circ;
      const isAct = i === activeNodeIdx;
      const delta = deltaVec ? deltaVec[i] : 0;

      svgParts.push(`<g class="st-net-node" data-node-idx="${i}" tabindex="0" role="button" aria-label="${esc(nd.label)}, R2 ${Math.round(nd.predictability_r2 * 100)}%" style="cursor:pointer;">`);

      // Subtle background track for R^2 ring
      svgParts.push(`<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${rOuter.toFixed(1)}" fill="none" stroke="#E2E8F0" stroke-width="3.2"/>`);
      // Active R^2 arc starting at 12 o'clock
      if (r2Len > 0.5) {
        svgParts.push(
          `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${rOuter.toFixed(1)}" fill="none" stroke="${nd.is_top_bridge ? "#D97706" : col.stroke}" stroke-width="3.2" stroke-dasharray="${r2Len.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${pt.x.toFixed(1)} ${pt.y.toFixed(1)})"/>`
        );
      }

      // Main node circle
      svgParts.push(
        `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${isAct ? "#142B47" : col.fill}" stroke="${isAct ? "#0F172A" : (nd.is_top_bridge ? "#D97706" : col.stroke)}" stroke-width="${isAct ? "3" : (nd.is_top_bridge ? "2.6" : "1.8")}"/>`
      );

      // Node short label inside or directly below
      const lbl = shortLabel(nd.label);
      const numBadge = String(i + 1);
      svgParts.push(
        `<text x="${pt.x.toFixed(1)}" y="${(pt.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="${isAct ? "#FFFFFF" : col.ink}">${esc(numBadge)}</text>`
      );

      // Clean pill label below circle (high contrast)
      const pillW = Math.max(54, Math.min(118, lbl.length * 6.5 + 14));
      const py = pt.y + rOuter + 14;
      svgParts.push(`<rect x="${(pt.x - pillW / 2).toFixed(1)}" y="${(py - 10.5).toFixed(1)}" width="${pillW.toFixed(1)}" height="16.5" rx="5" fill="#FFFFFF" fill-opacity="0.94" stroke="${nd.is_top_bridge ? "#F59E0B" : "#CBD5E1"}" stroke-width="0.9"/>`);
      svgParts.push(`<text x="${pt.x.toFixed(1)}" y="${(py + 1.2).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#0F172A">${esc(lbl)}</text>`);

      // Intervention delta badge if active
      if (activeNodeIdx >= 0 && (isAct || Math.abs(delta) >= 0.04)) {
        const badgeTxt = isAct ? "−1.0 SD" : (delta > 0 ? "+" : "") + delta.toFixed(2);
        const badgeBg = isAct ? "#142B47" : (delta < 0 ? "#0F766E" : "#BE123C");
        svgParts.push(`<rect x="${(pt.x + r * 0.45).toFixed(1)}" y="${(pt.y - r - 12).toFixed(1)}" width="46" height="16" rx="8" fill="${badgeBg}"/>`);
        svgParts.push(`<text x="${(pt.x + r * 0.45 + 23).toFixed(1)}" y="${(pt.y - r - 0.8).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">${badgeTxt}</text>`);
      }

      svgParts.push(`<title>${esc(nd.label)} [${esc(nd.community)}] · Strength: ${nd.strength.toFixed(2)} · Bridge: ${nd.bridge_strength.toFixed(2)} · R²: ${(nd.predictability_r2 * 100).toFixed(1)}%</title></g>`);
    });

    // Footer footnote inside SVG (publication quality)
    const foot = `EBICglasso (γ = ${result.summary.gamma}, λ = ${result.summary.optimal_lambda}) · N = ${result.summary.n_complete} · ${result.summary.n_edges} ${labels.edgesWord || "aristas"} · R̄² = ${(result.summary.mean_predictability_r2 * 100).toFixed(1)} % · ${labels.ringNote || "Anillo exterior = R² (ámbar = nodo puente)"}`;
    svgParts.push(`<text x="16" y="${height + 10}" font-size="10.5" font-weight="500" fill="#475569">${esc(foot)}</text>`);
    svgParts.push(`</svg>`);
    return svgParts.join("");
  }

  function renderCentralitySvg(result, opts) {
    opts = opts || {};
    const labels = opts.uiLabels || {};
    const nodes = result.nodes.slice().sort((a, b) => (b.bridge_strength - a.bridge_strength) || (b.strength - a.strength));
    const rowH = 26;
    const topPad = 48;
    const botPad = 32;
    const width = 760;
    const height = Math.max(240, topPad + nodes.length * rowH + botPad);

    const lblColW = 165;
    const panelGap = 36;
    const panelW = (width - lblColW - panelGap - 28) / 2;
    const p1X = lblColW;
    const p2X = lblColW + panelW + panelGap;

    const maxStr = Math.max(0.2, ...nodes.map(n => Math.max(n.strength, Math.abs(n.expected_influence))));
    const maxBr = Math.max(0.2, ...nodes.map(n => n.bridge_strength));

    const out = [];
    out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(labels.centSvgTitle || "Centralidad y Síntomas Puente")}" style="font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;background:#FFFFFF;border-radius:12px;">`);
    out.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF"/>`);

    // Panel titles
    out.push(`<text x="${p1X}" y="22" font-size="12" font-weight="700" fill="#142B47">${esc(labels.p1Title || "Fuerza (Strength) vs. R²")}</text>`);
    out.push(`<text x="${p2X}" y="22" font-size="12" font-weight="700" fill="#B45309">${esc(labels.p2Title || "Centralidad Puente (Bridge Strength)")}</text>`);
    out.push(`<line x1="${p1X}" y1="34" x2="${p1X + panelW}" y2="34" stroke="#CBD5E1" stroke-width="1"/>`);
    out.push(`<line x1="${p2X}" y1="34" x2="${p2X + panelW}" y2="34" stroke="#CBD5E1" stroke-width="1"/>`);

    nodes.forEach((nd, idx) => {
      const y = topPad + idx * rowH + 10;
      const bg = idx % 2 === 0 ? "#F8FAFC" : "#FFFFFF";
      out.push(`<rect x="10" y="${y - 12}" width="${width - 20}" height="${rowH}" fill="${bg}" rx="4"/>`);
      out.push(`<text x="${lblColW - 10}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="${nd.is_top_bridge ? "700" : "500"}" fill="${nd.is_top_bridge ? "#92400E" : "#1E293B"}">${esc(shortLabel(nd.label))}</text>`);

      // Panel 1: Strength bar + R2 dot
      const wStr = (nd.strength / maxStr) * (panelW - 44);
      out.push(`<rect x="${p1X}" y="${y - 5}" width="${Math.max(2, wStr).toFixed(1)}" height="10" rx="5" fill="#142B47" fill-opacity="0.86"/>`);
      out.push(`<text x="${(p1X + wStr + 6).toFixed(1)}" y="${y + 4}" font-size="10.5" font-weight="600" fill="#334155">${nd.strength.toFixed(2)}</text>`);

      // Panel 2: Bridge Strength bar
      const wBr = (nd.bridge_strength / maxBr) * (panelW - 44);
      const brFill = nd.is_top_bridge ? "#D97706" : "#0F766E";
      out.push(`<rect x="${p2X}" y="${y - 5}" width="${Math.max(2, wBr).toFixed(1)}" height="10" rx="5" fill="${brFill}" fill-opacity="${nd.bridge_strength > 0 ? "0.9" : "0.2"}"/>`);
      out.push(`<text x="${(p2X + wBr + 6).toFixed(1)}" y="${y + 4}" font-size="10.5" font-weight="${nd.is_top_bridge ? "700" : "600"}" fill="${nd.is_top_bridge ? "#92400E" : "#334155"}">${nd.bridge_strength.toFixed(2)}</text>`);
    });

    out.push(`<text x="14" y="${height - 10}" font-size="10.5" fill="#475569">${esc(labels.centFoot || "Ordenado por Bridge Strength (Jones et al., 2021) · Ámbar = principales nodos puente entre dominios")}</text>`);
    out.push(`</svg>`);
    return out.join("");
  }

  return {
    computeSpringLayout,
    renderNetworkSvg,
    renderCentralitySvg
  };
});

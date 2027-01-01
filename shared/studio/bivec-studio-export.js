/* BIVEC Studio v27.0 — 600 DPI PNG (pHYs, up to 4400 px), Multi-Strip Lossless 600 DPI TIFF, Editable Word (.docx) & Anti-Reviewer #2 .zip Exporter */
(function (global) {
  "use strict";

  // Local CRC32 for PNG pHYs chunk injection
  const CRC_TBL = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TBL[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // Inject PNG pHYs chunk (DPI metadata: 600 DPI = 23622 pixels/meter) right after IHDR
  function injectPngDpi(pngBytes, dpi) {
    dpi = dpi || 600;
    const ppm = Math.round(dpi / 0.0254);
    const chunk = new Uint8Array(21);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9, false); // data length
    chunk.set([112, 72, 89, 115], 4); // "pHYs"
    dv.setUint32(8, ppm, false);
    dv.setUint32(12, ppm, false);
    chunk[16] = 1; // meters
    dv.setUint32(17, crc32(chunk.subarray(4, 17)), false);
    // PNG signature (8) + IHDR chunk (25) = offset 33
    const out = new Uint8Array(pngBytes.length + chunk.length);
    out.set(pngBytes.subarray(0, 33), 0);
    out.set(chunk, 33);
    out.set(pngBytes.subarray(33), 33 + chunk.length);
    return out;
  }

  // PackBits lossless RLE compression for Baseline TIFF 6.0 (24-bit RGB scanlines)
  function packBitsRow(rowBytes) {
    const out = [];
    const n = rowBytes.length;
    let i = 0;
    while (i < n) {
      let run = 1;
      while (i + run < n && run < 128 && rowBytes[i + run] === rowBytes[i]) run++;
      if (run >= 3) {
        out.push((257 - run) & 0xff, rowBytes[i]);
        i += run;
      } else {
        const start = i;
        let lit = 0;
        while (i < n && lit < 128) {
          if (i + 2 < n && rowBytes[i] === rowBytes[i + 1] && rowBytes[i] === rowBytes[i + 2]) break;
          i++; lit++;
        }
        out.push((lit - 1) & 0xff);
        for (let k = 0; k < lit; k++) out.push(rowBytes[start + k]);
      }
    }
    return new Uint8Array(out);
  }

  // Assemble Multi-Strip Baseline TIFF 6.0 (RGB 24-bit, PackBits lossless, exact DPI tags)
  function encodeMultiStripTiff(width, height, stripsRgb, rowsPerStrip, dpi) {
    dpi = dpi || 600;
    const compStrips = stripsRgb.map(strip => {
      const rows = strip.rows;
      const rowChunks = [];
      let tot = 0;
      for (let r = 0; r < rows; r++) {
        const packed = packBitsRow(strip.rgb.subarray(r * width * 3, (r + 1) * width * 3));
        rowChunks.push(packed);
        tot += packed.length;
      }
      const joined = new Uint8Array(tot);
      let off = 0;
      for (const c of rowChunks) { joined.set(c, off); off += c.length; }
      return joined;
    });

    const nStrips = compStrips.length;
    const nTags = 12;
    const ifdOffset = 8;
    const ifdSize = 2 + nTags * 12 + 4;
    let extraOff = ifdOffset + ifdSize;
    const bpsOff = extraOff; extraOff += 6;
    const xResOff = extraOff; extraOff += 8;
    const yResOff = extraOff; extraOff += 8;
    const stripOffsetsPos = nStrips > 1 ? extraOff : 0;
    if (nStrips > 1) extraOff += nStrips * 4;
    const stripCountsPos = nStrips > 1 ? extraOff : 0;
    if (nStrips > 1) extraOff += nStrips * 4;

    let dataPos = extraOff;
    const stripOffsets = [];
    const stripCounts = [];
    for (const s of compStrips) {
      stripOffsets.push(dataPos);
      stripCounts.push(s.length);
      dataPos += s.length;
    }

    const buf = new ArrayBuffer(dataPos);
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);
    // Header: Little-endian "II", magic 42, IFD offset
    u8[0] = 73; u8[1] = 73;
    dv.setUint16(2, 42, true);
    dv.setUint32(4, ifdOffset, true);

    let p = ifdOffset;
    dv.setUint16(p, nTags, true); p += 2;
    const putTag = (tag, type, count, val) => {
      dv.setUint16(p, tag, true);
      dv.setUint16(p + 2, type, true);
      dv.setUint32(p + 4, count, true);
      if (type === 3 && count === 1) { dv.setUint16(p + 8, val, true); dv.setUint16(p + 10, 0, true); }
      else dv.setUint32(p + 8, val, true);
      p += 12;
    };
    putTag(256, 4, 1, width);                                               // ImageWidth
    putTag(257, 4, 1, height);                                              // ImageLength
    putTag(258, 3, 3, bpsOff);                                              // BitsPerSample [8,8,8]
    putTag(259, 3, 1, 32773);                                               // Compression = PackBits (lossless)
    putTag(262, 3, 1, 2);                                                   // Photometric = RGB
    putTag(273, 4, nStrips, nStrips > 1 ? stripOffsetsPos : stripOffsets[0]);// StripOffsets
    putTag(277, 3, 1, 3);                                                   // SamplesPerPixel = 3 (no alpha)
    putTag(278, 4, 1, rowsPerStrip);                                        // RowsPerStrip
    putTag(279, 4, nStrips, nStrips > 1 ? stripCountsPos : stripCounts[0]); // StripByteCounts
    putTag(282, 5, 1, xResOff);                                             // XResolution
    putTag(283, 5, 1, yResOff);                                             // YResolution
    putTag(296, 3, 1, 2);                                                   // ResolutionUnit = inches
    dv.setUint32(p, 0, true); // next IFD = 0

    // Extra tag data
    dv.setUint16(bpsOff, 8, true); dv.setUint16(bpsOff + 2, 8, true); dv.setUint16(bpsOff + 4, 8, true);
    dv.setUint32(xResOff, dpi, true); dv.setUint32(xResOff + 4, 1, true);
    dv.setUint32(yResOff, dpi, true); dv.setUint32(yResOff + 4, 1, true);
    if (nStrips > 1) {
      for (let i = 0; i < nStrips; i++) {
        dv.setUint32(stripOffsetsPos + i * 4, stripOffsets[i], true);
        dv.setUint32(stripCountsPos + i * 4, stripCounts[i], true);
      }
    }
    for (let i = 0; i < nStrips; i++) u8.set(compStrips[i], stripOffsets[i]);
    return u8;
  }

  // Load SVG string into an HTMLImageElement cleanly
  // Un nombre de variable raro (un & suelto, &nbsp; o un carácter invisible copiado de Excel) no puede impedir la descarga.
  const ENT = { nbsp: "\u00a0", ndash: "–", mdash: "—", middot: "·", times: "×", minus: "−", alpha: "α", beta: "β", omega: "ω", chi: "χ", le: "≤", ge: "≥" };
  function limpiaSvg(t) {
    return String(t || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
      .replace(/&([a-z]+);/gi, (m, n) => /^(amp|lt|gt|quot|apos)$/.test(n) ? m : (ENT[n] || "&amp;" + n + ";"))
      .replace(/&(?!(?:#\d+|#x[\da-f]+|[a-z]+);)/gi, "&amp;");
  }
  function loadSvgImage(svgText) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([limpiaSvg(svgText)], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("La figura no se pudo convertir en imagen")); };
      img.src = url;
    });
  }

  // Render SVG to true 600 DPI PNG (with pHYs) and Multi-Strip 600 DPI Lossless TIFF (Safari-safe!)
  async function rasterizeSvg600Dpi(svgInfo, targetDpi) {
    const dpi = targetDpi || 600;
    const widthMm = svgInfo.widthMm || 165;
    const heightMm = svgInfo.heightMm || (svgInfo.widthPx && svgInfo.heightPx ? Math.round((widthMm * svgInfo.heightPx) / Math.max(1, svgInfo.widthPx)) : 108);
    // Multi-strip TIFF uses 512px strips (Safari-safe up to 4400px = true 600 DPI for 183mm Nature 2-col!)
    const exactW = Math.round((widthMm / 25.4) * dpi);
    const exactH = Math.round((heightMm / 25.4) * dpi);
    const scaleCap = exactW > 4400 ? (4400 / exactW) : 1;
    const outW = Math.max(400, Math.round(exactW * scaleCap));
    const outH = Math.max(300, Math.round(exactH * scaleCap));
    const tiffDpi = Math.round((outW * 25.4) / widthMm);

    const img = await loadSvgImage(svgInfo.svg);

    // 1) Multi-strip TIFF rendering (512 px strips -> NEVER hits Safari 16.7 MP canvas cap!)
    const stripH = 512;
    const stripCanvas = document.createElement("canvas");
    stripCanvas.width = outW;
    stripCanvas.height = stripH;
    const sctx = stripCanvas.getContext("2d", { willReadFrequently: true });
    const stripsRgb = [];
    for (let y = 0; y < outH; y += stripH) {
      const curH = Math.min(stripH, outH - y);
      if (stripCanvas.height !== curH) stripCanvas.height = curH;
      sctx.fillStyle = "#FFFFFF";
      sctx.fillRect(0, 0, outW, curH);
      sctx.save();
      sctx.translate(0, -y);
      sctx.drawImage(img, 0, 0, outW, outH);
      sctx.restore();
      const rgba = sctx.getImageData(0, 0, outW, curH).data;
      const rgb = new Uint8Array(outW * curH * 3);
      for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
        rgb[j] = rgba[i]; rgb[j + 1] = rgba[i + 1]; rgb[j + 2] = rgba[i + 2];
      }
      stripsRgb.push({ rows: curH, rgb });
    }
    stripCanvas.width = 0; stripCanvas.height = 0;
    const tiffBytes = encodeMultiStripTiff(outW, outH, stripsRgb, stripH, tiffDpi);

    // 2) PNG with truthful pHYs DPI, clamped <= 15 MP to stay safely below iOS Safari WebKit's 16.7 MP canvas limit
    let pngW = Math.min(outW, 4400);
    let pngH = Math.max(1, Math.round(pngW * (outH / outW)));
    const MAX_PNG_PIXELS = 15000000;
    if (pngW * pngH > MAX_PNG_PIXELS) {
      const f = Math.sqrt(MAX_PNG_PIXELS / (pngW * pngH));
      pngW = Math.max(1, Math.floor(pngW * f));
      pngH = Math.max(1, Math.floor(pngH * f));
    }
    const pngDpi = Math.round((pngW * 25.4) / widthMm);
    const pCanvas = document.createElement("canvas");
    pCanvas.width = pngW; pCanvas.height = pngH;
    const pctx = pCanvas.getContext("2d");
    pctx.fillStyle = "#FFFFFF";
    pctx.fillRect(0, 0, pngW, pngH);
    pctx.drawImage(img, 0, 0, pngW, pngH);
    const pngBlob = await new Promise(res => pCanvas.toBlob(res, "image/png"));
    pCanvas.width = 0; pCanvas.height = 0;
    if (!pngBlob) throw new Error("No se pudo generar la imagen PNG en este dispositivo");
    const pngRaw = new Uint8Array(await pngBlob.arrayBuffer());
    const pngBytes = injectPngDpi(pngRaw, pngDpi);

    return { tiffBytes, pngBytes, widthPx: outW, heightPx: outH, dpi: tiffDpi };
  }

  function triggerDownload(blob, filename) {
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, filename, { directo: true });
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); URL.revokeObjectURL(url); }, 4500);
  }

  // Free 150 DPI PNG preview download (always free, zero login)
  async function downloadFreePng(svgInfo, filename) {
    const img = await loadSvgImage(svgInfo.svg);
    let w = Math.max(1, Math.round((svgInfo.widthPx || 900) * 2));
    let h = Math.max(1, Math.round((svgInfo.heightPx || 600) * 2));
    if (w * h > 15000000) {
      const f = Math.sqrt(15000000 / (w * h));
      w = Math.max(1, Math.floor(w * f));
      h = Math.max(1, Math.floor(h * f));
    }
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    c.width = 0; c.height = 0;
    if (!blob) throw new Error("No se pudo exportar la vista previa PNG");
    const bytes = injectPngDpi(new Uint8Array(await blob.arrayBuffer()), 150);
    triggerDownload(new Blob([bytes], { type: "image/png" }), filename || "bivec_figure_150dpi.png");
  }

  function downloadFreeSvg(svgInfo, filename) {
    triggerDownload(new Blob([svgInfo.svg], { type: "image/svg+xml;charset=utf-8" }), filename || "bivec_figure_editable.svg");
  }

  // Build Editable Word (.docx) using BivecDocxApa7._internals (zero duplication!)
  function buildManuscriptDocxBytes(opts) {
    const D = global.BivecDocxApa7;
    if (!D || !D.downloadTableDocx) throw new Error("BivecDocxApa7 not loaded");
    const blob = D.downloadTableDocx({
      toolSlug: opts.toolSlug || ("studio-" + (opts.moduleId || "table1")),
      toolUrl: opts.toolUrl || (typeof location !== "undefined" ? location.href.split("#")[0].split("?")[0] : "https://somosbivec.com/en/studio/"),
      lang: opts.lang || "en",
      filename: opts.filename || "BIVEC_Manuscript_Table_and_Methods.docx",
      tableNumber: opts.tableNumber || "Table 1",
      tableTitle: opts.title || "Statistical Summary",
      headers: opts.headers || ["Metric", "Value"],
      rows: opts.rows || [["No rows", "—"]],
      note: opts.note || "",
      paragraphs: opts.methodsText ? [opts.methodsText] : [],
      references: opts.citation ? [opts.citation] : [],
      returnBlob: true
    });
    return blob;
  }

  // One-Click Publication Kit .zip (Paywall-Gated via BivecPaywall)
  async function exportAntiReviewerZip(ctx) {
    let unlocked = false;
    if (global.BivecPaywall && typeof global.BivecPaywall.checkLocalSuiteAccess === "function") {
      const access = await global.BivecPaywall.checkLocalSuiteAccess("studio_manuscript_pass");
      unlocked = Boolean(access === true || (access && access.unlocked === true));
    }
    if (!unlocked) {
      if (global.BivecPaywall && typeof global.BivecPaywall.open === "function") {
        const paga = () => {
          try { sessionStorage.setItem("bivec:pending_studio_zip", ctx.moduleId || "studio"); } catch {}
          global.BivecPaywall.open({
            trigger: "studio_manuscript_pass",
            studyTitle: ctx.bundleTitle || "Publication Kit (.zip)"
          });
        };
        // Primero se ve qué trae el kit, con los datos de la persona; si la muestra no carga, se abre el pago directamente.
        try {
          if (!global.BivecStudioKit) await new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "/shared/studio/bivec-studio-kit.js?v=20261231v467"; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
          global.BivecStudioKit.abre(ctx, paga);
        } catch (e) { paga(); }
      }
      return { blockedByPaywall: true };
    }

    const enc = new TextEncoder();
    const entries = [];
    const baseName = (ctx.baseName || "BIVEC_Publication_Kit").replace(/[^A-Za-z0-9_-]/g, "_");

    // 1. 600 DPI TIFF + PNG + Editable SVG (primary + any extra figures such as Similitud & AFC 2D!)
    if (ctx.svgInfo && ctx.svgInfo.svg) {
      const rast = await rasterizeSvg600Dpi(ctx.svgInfo, 600);
      entries.push({ name: `01_${baseName}_600DPI_Lossless.tiff`, content: rast.tiffBytes });
      entries.push({ name: `02_${baseName}_HighRes.png`, content: rast.pngBytes });
      entries.push({ name: `03_${baseName}_Editable.svg`, content: enc.encode(ctx.svgInfo.svg) });
    }
    if (Array.isArray(ctx.extraSvgs)) {
      for (const ex of ctx.extraSvgs) {
        if (!ex || !ex.svgInfo || !ex.svgInfo.svg) continue;
        const tag = String(ex.tag || "extra").replace(/[^A-Za-z0-9_-]/g, "_");
        const rast = await rasterizeSvg600Dpi(ex.svgInfo, 600);
        entries.push({ name: `03b_${baseName}_${tag}_600DPI.tiff`, content: rast.tiffBytes });
        entries.push({ name: `03c_${baseName}_${tag}.svg`, content: enc.encode(ex.svgInfo.svg) });
      }
    }

    // 2. Native Editable Word (.docx)
    const docxBlob = buildManuscriptDocxBytes({
      moduleId: ctx.moduleId,
      filename: `04_${baseName}_Table_and_Methods.docx`,
      lang: ctx.outLang || "en",
      toolUrl: ctx.toolUrl,
      tableNumber: ctx.tableNumber || "Table 1",
      title: ctx.tableTitle || ctx.bundleTitle,
      headers: ctx.tableHeaders,
      rows: ctx.tableRows,
      note: ctx.tableNote,
      methodsText: ctx.methodsText,
      citation: ctx.citationApa
    });
    const docxBytes = new Uint8Array(await docxBlob.arrayBuffer());
    entries.push({ name: `04_${baseName}_Table_and_Methods.docx`, content: docxBytes });

    // 3. Reproducible Dual Scripts (.R and .py)
    entries.push({ name: `05_Reproducibility/analysis_${ctx.moduleId}.R`, content: enc.encode(ctx.rScript || "") });
    entries.push({ name: `05_Reproducibility/analysis_${ctx.moduleId}.py`, content: enc.encode(ctx.pyScript || "") });

    // 4. Offline SHA-256 Local Processing Integrity Certificate
    const dataHash = await global.BivecStudioIO.computeSha256Hex(ctx.rawDataFingerprint || JSON.stringify(ctx.tableRows || []));
    const cert = {
      schema: "bivec-local-integrity-v1",
      software: "BIVEC Studio v1.9.0 (https://somosbivec.com/)",
      module: ctx.moduleId,
      executedAtUTC: new Date().toISOString(),
      executionMode: "100% browser-local (0 bytes uploaded to external servers)",
      privacy_architecture: ["100% Browser-Local RAM", "0 Bytes Uploaded to Servers", "No Cloud File Transfer"],
      datasetName: ctx.datasetName || "user_dataset",
      datasetRows: ctx.datasetRows || 0,
      datasetSha256: dataHash,
      verifyUrl: "https://somosbivec.com/v/",
      citations: ctx.citations || {}
    };
    entries.push({ name: `06_Integrity_Certificate_SHA256.json`, content: enc.encode(JSON.stringify(cert, null, 2)) });
    if (ctx.citations && ctx.citations.ris) {
      entries.push({ name: `07_Citation_Zotero_Mendeley.ris`, content: enc.encode(ctx.citations.ris) });
    }

    // Build .zip with exact application/zip MIME
    const zipBlob = global.BivecDocxApa7._internals.buildZipBlob(entries, "application/zip");
    triggerDownload(zipBlob, `${baseName}_BIVEC_Kit.zip`);
    return { blockedByPaywall: false, sizeBytes: zipBlob.size, files: entries.map(e => e.name), sha256: dataHash };
  }

  global.BivecStudioExport = {
    injectPngDpi,
    packBitsRow,
    encodeMultiStripTiff,
    rasterizeSvg600Dpi,
    downloadFreePng,
    downloadFreeSvg,
    buildManuscriptDocxBytes,
    exportAntiReviewerZip,
    triggerDownload
  };
})(typeof window !== "undefined" ? window : globalThis);

/**
 * BIVEC Open Lab — Nómina Local 100 % en Memoria del Navegador (0 PII en Servidor)
 * Permite a evaluadores gestionar 200+ nombres reales generando códigos anónimos (EST-001..200)
 * y estampar nombres reales al descargar PDFs/ZIPs sin enviar jamás un nombre a BIVEC.
 */
(function (global) {
  if (global.BivecLocalRoster) return;

  // Strictly tab-scoped in-memory map (hydrated via sessionStorage so Stage 1 <-> Stage 2 tabs keep loaded names; erased on tab close; never sent to server)
  const ROSTER_SS_KEY = "bivec:local_roster_v1";
  let _map = new Map();
  let _studyCode = "";
  try {
    const raw = sessionStorage.getItem(ROSTER_SS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.entries)) {
        _studyCode = String(parsed.studyCode || "");
        for (const pair of parsed.entries) {
          if (Array.isArray(pair) && pair[0] && pair[1]) _map.set(String(pair[0]), String(pair[1]));
        }
      }
    }
  } catch (e) {}

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function normKey(code) {
    return String(code || "").trim().toLowerCase();
  }

  function sanitizeFilePart(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40);
  }

  function getName(code) {
    if (!code || !_map.size) return "";
    return _map.get(normKey(code)) || "";
  }

  function count() {
    return _map.size;
  }

  function clear() {
    _map.clear();
    _studyCode = "";
    try { sessionStorage.removeItem(ROSTER_SS_KEY); } catch (e) {}
  }

  function setMap(entries, studyCode) {
    _map.clear();
    _studyCode = studyCode || "";
    for (const [k, v] of entries) {
      const nk = normKey(k);
      const nv = String(v || "").trim().slice(0, 100);
      if (nk && nv) _map.set(nk, nv);
    }
    try {
      sessionStorage.setItem(ROSTER_SS_KEY, JSON.stringify({ studyCode: _studyCode, entries: [..._map.entries()] }));
    } catch (e) {}
    return _map.size;
  }

  function formatDisplay(code) {
    const nm = getName(code);
    return nm ? `${nm} (${code})` : (code || "Anónimo");
  }

  function formatPdfFilename(code, suffix) {
    const nm = getName(code);
    const safeCode = sanitizeFilePart(code || "Anonimo");
    if (nm) {
      return `${sanitizeFilePart(nm)}_${safeCode}${suffix ? "_" + suffix : ""}.pdf`;
    }
    return `${safeCode}${suffix ? "_" + suffix : ""}.pdf`;
  }

  function ensureStyles() {
    if (document.getElementById("bvcRosterStyles")) return;
    const st = document.createElement("style");
    st.id = "bvcRosterStyles";
    st.textContent = `
      .bvcr-bg{position:fixed;inset:0;background:rgba(15,23,42,.56);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:1rem;z-index:9998;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}
      .bvcr-bg.open{display:flex;}
      .bvcr-card{background:#fff;border:1px solid #E2E8F0;border-radius:16px;width:100%;max-width:620px;max-height:90dvh;overflow-y:auto;padding:1.35rem 1.45rem;box-shadow:0 24px 60px rgba(15,23,42,.24);color:#0F172A;text-align:left;}
      .bvcr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:.75rem;margin-bottom:.75rem;}
      .bvcr-tag{display:inline-flex;align-items:center;gap:.35rem;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#0F766E;background:#ECFDF5;border:1px solid #A7F3D0;padding:.2rem .55rem;border-radius:999px;}
      .bvcr-x{width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;color:#475569;font-size:1.15rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}
      .bvcr-h{margin:.35rem 0 .25rem;font-size:1.06rem;font-weight:700;color:#0F172A;}
      .bvcr-sub{margin:0 0 .85rem;font-size:.82rem;color:#475569;line-height:1.5;}
      .bvcr-row{display:grid;grid-template-columns:1fr 1fr;gap:.65rem;margin-bottom:.7rem;}
      .bvcr-fld label{display:block;font-size:.76rem;font-weight:600;color:#334155;margin-bottom:.25rem;}
      .bvcr-fld input,.bvcr-fld textarea{width:100%;border:1px solid #CBD5E1;border-radius:9px;padding:.55rem .7rem;font:inherit;font-size:.82rem;color:#0F172A;background:#fff;}
      .bvcr-fld textarea{min-height:125px;resize:vertical;line-height:1.45;}
      .bvcr-tbl-wrap{max-height:185px;overflow-y:auto;border:1px solid #E2E8F0;border-radius:10px;margin:.7rem 0;}
      .bvcr-tbl{width:100%;border-collapse:collapse;font-size:.77rem;}
      .bvcr-tbl th{position:sticky;top:0;background:#F8FAFC;text-align:left;padding:.45rem .6rem;border-bottom:1px solid #E2E8F0;color:#475569;font-weight:700;}
      .bvcr-tbl td{padding:.4rem .6rem;border-bottom:1px solid #F1F5F9;color:#0F172A;}
      .bvcr-note{background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;border-radius:10px;padding:.65rem .8rem;font-size:.77rem;line-height:1.48;margin:.65rem 0;}
      .bvcr-acts{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:.85rem;}
      .bvcr-btn{flex:1 1 170px;min-height:42px;border-radius:10px;border:1px solid #142B47;background:#142B47;color:#fff;font:inherit;font-size:.84rem;font-weight:600;cursor:pointer;padding:.5rem .9rem;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;}
      .bvcr-btn:hover{background:#0D1E33;}
      .bvcr-btn.soft{background:#fff;color:#142B47;border-color:#CBD5E1;}
      .bvcr-btn.soft:hover{background:#F8FAFC;border-color:#142B47;}
      .bvcr-btn:disabled{opacity:.55;cursor:not-allowed;}
      .bvcr-dz{border:1.5px dashed #94A3B8;border-radius:12px;background:#F8FAFC;padding:1.25rem 1rem;text-align:center;cursor:pointer;transition:border-color .14s,background .14s;}
      .bvcr-dz:hover{border-color:#142B47;background:#F1F5F9;}
      @media(max-width:520px){.bvcr-row{grid-template-columns:minmax(0,1fr);}.bvcr-fld input,.bvcr-fld textarea{font-size:16px !important;}}
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    ensureStyles();
    let bg = document.getElementById("bvcRosterModal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "bvcRosterModal";
      bg.className = "bvcr-bg";
      bg.innerHTML = `<div class="bvcr-card" id="bvcRosterCard" role="dialog" aria-modal="true"></div>`;
      document.body.appendChild(bg);
    }
    return { bg, card: document.getElementById("bvcRosterCard") };
  }

  let _bvcrHistPushed = false;
  let _bvcrHistIgnore = false;

  function isModalOpen() {
    const bg = document.getElementById("bvcRosterModal");
    return Boolean(bg && bg.classList.contains("open"));
  }

  function pushRosterHist() {
    if (!_bvcrHistPushed) {
      try { history.pushState({ bvcrModal: true }, ""); _bvcrHistPushed = true; } catch (e) {}
    }
  }

  function closeModal(fromPopState) {
    const bg = document.getElementById("bvcRosterModal");
    if (bg) bg.classList.remove("open");
    if (!fromPopState && _bvcrHistPushed) {
      _bvcrHistPushed = false;
      if (history.state && history.state.bvcrModal) {
        _bvcrHistIgnore = true;
        try { history.back(); } catch (e) { _bvcrHistIgnore = false; }
      }
    } else {
      _bvcrHistPushed = false;
    }
  }

  if (!global.__bvcrBackBound) {
    global.__bvcrBackBound = true;
    global.addEventListener("popstate", function (ev) {
      if (_bvcrHistIgnore) {
        _bvcrHistIgnore = false;
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
        return;
      }
      if (isModalOpen()) {
        closeModal(true);
        if (ev && typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      }
    }, true);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isModalOpen()) {
        closeModal(false);
        if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
      }
    }, true);
  }

  let _xlsxLoadPromise = null;
  function ensureXlsxLoaded() {
    if (typeof global.XLSX !== "undefined") return Promise.resolve(true);
    if (typeof document === "undefined") return Promise.resolve(false);
    if (_xlsxLoadPromise) return _xlsxLoadPromise;
    _xlsxLoadPromise = new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.async = true;
      s.onload = function () { resolve(typeof global.XLSX !== "undefined"); };
      s.onerror = function () { _xlsxLoadPromise = null; resolve(false); };
      document.head.appendChild(s);
    });
    return _xlsxLoadPromise;
  }

  async function readSheetRows(file) {
    const name = String(file?.name || "").toLowerCase();
    if (name.endsWith(".csv") || name.endsWith(".txt")) {
      const txt = await file.text();
      const lines = txt.replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim());
      if (!lines.length) return [];
      const sep = (lines[0].split(";").length > lines[0].split(",").length) ? ";" : ",";
      return lines.map(l => l.split(sep).map(c => c.trim().replace(/^"|"$/g, "")));
    }
    await ensureXlsxLoaded();
    if (typeof global.XLSX !== "undefined") {
      const buf = await file.arrayBuffer();
      const wb = global.XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      return global.XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    }
    throw new Error("Para leer archivos .xlsx, asegúrate de tener conexión o sube el archivo en formato .csv.");
  }

  async function parseKeyFileToEntries(file) {
    const rows = await readSheetRows(file);
    if (!rows.length) return [];
    const header = rows[0].map(h => String(h || "").trim().toLowerCase());
    let codeCol = header.findIndex(h => /^(codigo|código|code|pid|id|clave)$/.test(h));
    let nameCol = header.findIndex(h => /^(nombre|nombre_real|nombre completo|participante|estudiante|persona|apellidos|name)$/.test(h));
    let startRow = 1;
    if (codeCol === -1 || nameCol === -1) {
      // Fallback: assume col 0 = Codigo, col 1 = Nombre (or detect whether row 0 is header)
      if (rows[0].length >= 2) {
        const looksHeader = /cod|nom|name|id/i.test(header[0] + " " + header[1]);
        codeCol = 0;
        nameCol = 1;
        startRow = looksHeader ? 1 : 0;
      } else {
        return [];
      }
    }
    const out = [];
    for (let i = startRow; i < rows.length; i++) {
      const r = rows[i] || [];
      const c = String(r[codeCol] || "").trim();
      const n = String(r[nameCol] || "").trim();
      if (c && n) out.push([c, n]);
    }
    return out;
  }

  async function parseNamesFromFile(file) {
    const rows = await readSheetRows(file);
    if (!rows.length) return [];
    const header = rows[0].map(h => String(h || "").trim().toLowerCase());
    let nameCol = header.findIndex(h => /nombre|participante|estudiante|persona|apellido|name/.test(h));
    let startRow = 1;
    if (nameCol === -1) {
      nameCol = 0;
      startRow = /nombre|name|lista|estudiante/i.test(header[0] || "") ? 1 : 0;
    }
    const out = [];
    for (let i = startRow; i < rows.length; i++) {
      const val = String((rows[i] || [])[nameCol] || "").trim();
      if (val && val.length >= 2) out.push(val);
    }
    return out;
  }

  function buildRosterRows(names, prefix, studyCode, baseUrl, modeParam) {
    const cleanPfx = String(prefix || "EST").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "EST";
    const padLen = names.length >= 1000 ? 4 : 3;
    return names.map((nm, idx) => {
      const num = String(idx + 1).padStart(padLen, "0");
      const code = `${cleanPfx}-${num}`;
      const url = `${baseUrl}?estudio=${encodeURIComponent(studyCode)}&pid=${encodeURIComponent(code)}${modeParam || ""}`;
      const wa = `Hola ${nm.split(/\s+/)[0]}, aquí tienes tu enlace personal y confidencial para la evaluación (tu código asignado es ${code}): ${url}`;
      return { code, name: nm, url, wa };
    });
  }

  function safeSpreadCell(v) {
    const s = String(v == null ? "" : v);
    return /^[=+\-@\t\r]/.test(s) ? ("'" + s) : s;
  }
  function csvSafe(v) {
    return '"' + safeSpreadCell(v).replace(/"/g, '""') + '"';
  }

  async function downloadKeyExcel(rows, studyCode) {
    const safeCode = sanitizeFilePart(studyCode || "ESTUDIO");
    await ensureXlsxLoaded();
    if (typeof global.XLSX !== "undefined") {
      const wb = global.XLSX.utils.book_new();
      const ws1 = global.XLSX.utils.aoa_to_sheet([
        ["Codigo", "Nombre_Real", "Enlace_Personalizado", "Mensaje_WhatsApp"],
        ...rows.map(r => [safeSpreadCell(r.code), safeSpreadCell(r.name), safeSpreadCell(r.url), safeSpreadCell(r.wa)])
      ]);
      ws1["!cols"] = [{ wch: 14 }, { wch: 30 }, { wch: 56 }, { wch: 64 }];
      global.XLSX.utils.book_append_sheet(wb, ws1, "Nomina_Privada");

      const ws2 = global.XLSX.utils.aoa_to_sheet([
        ["LLAVE PRIVADA LOCAL — BIVEC OPEN LAB (0 DATOS PERSONALES EN SERVIDOR)"],
        ["1. Este archivo se generó 100 % en tu dispositivo. Ningún nombre salió jamás de tu navegador."],
        ["2. Envía a cada persona su 'Enlace_Personalizado' (su código anónimo se autocompleta)."],
        ["3. Cuando terminen, vuelve a tu panel de estudio y carga este archivo en 'Nómina Local' para descargar tus PDFs y .zip con los nombres reales automáticamente."],
        ["4. Guarda este archivo bajo tu custodia conforme a la ley de protección de datos de tu país."]
      ]);
      ws2["!cols"] = [{ wch: 95 }];
      global.XLSX.utils.book_append_sheet(wb, ws2, "Privacidad_y_Uso");
      global.XLSX.writeFile(wb, `Llave_Privada_LOCAL_${safeCode}.xlsx`);
      return;
    }
    // Clean UTF-8 BOM CSV fallback (CSV/DDE formula injection neutralized)
    const csvLines = [
      "Codigo,Nombre_Real,Enlace_Personalizado",
      ...rows.map(r => `${csvSafe(r.code)},${csvSafe(r.name)},${csvSafe(r.url)}`)
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const fname = `Llave_Privada_LOCAL_${safeCode}.csv`;
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, fname);
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
  }

  function openPrepModal(opts) {
    const { bg, card } = ensureModal();
    const studyCode = opts?.studyCode || "GRUPO";
    const baseUrl = opts?.baseUrl || (location.origin + location.pathname);
    const modeParam = opts?.modeParam || "";
    let currentRows = [];

    card.innerHTML = `
      <div class="bvcr-top">
        <div>
          <span class="bvcr-tag">Solo en tu dispositivo · Sin nombres en servidor</span>
          <h3 class="bvcr-h">Lista privada de códigos y nombres</h3>
          <p class="bvcr-sub">Pega tu lista de participantes o sube un Excel/CSV. Tu navegador genera códigos anónimos (<code>EST-001</code>…) y descarga un <strong>Excel privado con códigos y enlaces</strong> sin enviar ningún nombre a internet.</p>
        </div>
        <button type="button" class="bvcr-x" id="bvcrClose" aria-label="Cerrar">&times;</button>
      </div>
      <div class="bvcr-row">
        <div class="bvcr-fld">
          <label for="bvcrPrefix">Prefijo del código</label>
          <input id="bvcrPrefix" type="text" value="EST" maxlength="8" placeholder="Ej. EST, PAC, EMP">
        </div>
        <div class="bvcr-fld">
          <label>O cargar lista desde Excel / CSV</label>
          <input id="bvcrFileIn" type="file" accept=".xlsx,.xls,.csv,.txt" style="padding:.4rem .5rem;">
        </div>
      </div>
      <div class="bvcr-fld">
        <label for="bvcrNames">Pega los nombres (uno por línea · soporta 200+ personas)</label>
        <textarea id="bvcrNames" placeholder="Ej.&#10;María Fernanda Pérez&#10;Juan Carlos López&#10;Ana Lucía Morales"></textarea>
      </div>
      <div id="bvcrPrevBox" style="display:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:.55rem;font-size:.78rem;color:#334155;">
          <strong id="bvcrCntLbl">0 participantes</strong>
          <span style="color:#0F766E;font-weight:600;">Listo para descargar tu Excel privado</span>
        </div>
        <div class="bvcr-tbl-wrap">
          <table class="bvcr-tbl">
            <thead><tr><th>Código</th><th>Nombre (solo local)</th><th>Enlace listo</th></tr></thead>
            <tbody id="bvcrTbody"></tbody>
          </table>
        </div>
      </div>
      <div class="bvcr-note">
        <strong>Privacidad garantizada:</strong> ningún nombre se sube ni se guarda en BIVEC. Después de aplicar el test, vuelve aquí y carga este mismo Excel para que tus PDFs y descargas salgan con nombres reales automáticamente.
      </div>
      <div class="bvcr-acts">
        <button type="button" class="bvcr-btn" id="bvcrDlBtn" disabled>Descargar Excel de códigos y nombres (.xlsx)</button>
        <button type="button" class="bvcr-btn soft" id="bvcrSwitchLoad" style="flex:0 1 auto;">Ya tengo mi lista → Cargar</button>
      </div>
    `;
    bg.classList.add("open");
    pushRosterHist();
    document.getElementById("bvcrClose").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    const ta = document.getElementById("bvcrNames");
    const pfxEl = document.getElementById("bvcrPrefix");
    const dlBtn = document.getElementById("bvcrDlBtn");
    const prevBox = document.getElementById("bvcrPrevBox");
    const tbody = document.getElementById("bvcrTbody");
    const cntLbl = document.getElementById("bvcrCntLbl");

    function refresh() {
      const names = (ta.value || "").split(/\r?\n/).map(s => s.trim()).filter(s => s.length >= 2).slice(0, 2000);
      currentRows = buildRosterRows(names, pfxEl.value, studyCode, baseUrl, modeParam);
      dlBtn.disabled = currentRows.length === 0;
      prevBox.style.display = currentRows.length ? "block" : "none";
      cntLbl.textContent = `${currentRows.length} ${currentRows.length === 1 ? "participante" : "participantes"} con código único`;
      tbody.innerHTML = currentRows.slice(0, 40).map(r =>
        `<tr><td><strong>${esc(r.code)}</strong></td><td>${esc(r.name)}</td><td style="font-family:monospace;font-size:.7rem;color:#64748B;">…?estudio=${esc(studyCode)}&pid=${esc(r.code)}</td></tr>`
      ).join("") + (currentRows.length > 40 ? `<tr><td colspan="3" style="text-align:center;color:#64748B;">… y ${currentRows.length - 40} personas más en el Excel descargable</td></tr>` : "");
    }

    ta.addEventListener("input", refresh);
    pfxEl.addEventListener("input", refresh);
    document.getElementById("bvcrFileIn").addEventListener("change", async ev => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      try {
        const names = await parseNamesFromFile(f);
        if (!names.length) { alert("No se encontraron nombres en el archivo."); return; }
        ta.value = names.join("\n");
        refresh();
      } catch (e) {
        alert(e.message || "No se pudo leer el archivo.");
      }
    });

    dlBtn.onclick = () => {
      if (!currentRows.length) return;
      setMap(currentRows.map(r => [r.code, r.name]), studyCode);
      downloadKeyExcel(currentRows, studyCode);
      if (typeof opts?.onLoaded === "function") opts.onLoaded(_map.size);
    };
    document.getElementById("bvcrSwitchLoad").onclick = () => openLoadModal(opts);
  }

  function openLoadModal(opts) {
    const { bg, card } = ensureModal();
    const curN = _map.size;
    card.innerHTML = `
      <div class="bvcr-top">
        <div>
          <span class="bvcr-tag">Solo en esta pestaña · Sin nombres en servidor</span>
          <h3 class="bvcr-h">Ver nombres reales en el panel y en los PDFs</h3>
          <p class="bvcr-sub">Carga tu Excel de códigos y nombres (o cualquier Excel/CSV con columnas <strong>Codigo</strong> y <strong>Nombre</strong>) para ver nombres reales en este panel y estamparlos en tus PDFs y descargas <code>.zip</code>.</p>
        </div>
        <button type="button" class="bvcr-x" id="bvcrClose" aria-label="Cerrar">&times;</button>
      </div>
      ${curN > 0 ? `<div class="bvcr-note" style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;"><span><strong>Lista activa:</strong> ${curN} nombres cargados solo en esta pestaña.</span><button type="button" class="bvcr-btn soft" id="bvcrClearBtn" style="flex:0 0 auto;min-height:32px;padding:.25rem .65rem;font-size:.76rem;">Quitar lista</button></div>` : ""}
      <label class="bvcr-dz" for="bvcrLoadInput">
        <strong style="display:block;font-size:.88rem;color:#142B47;margin-bottom:.25rem;">Haz clic para seleccionar tu Excel o CSV de códigos y nombres</strong>
        <span style="font-size:.77rem;color:#64748B;">Se procesa al instante en tu navegador y se borra automáticamente al cerrar la pestaña.</span>
        <input id="bvcrLoadInput" type="file" accept=".xlsx,.xls,.csv,.txt" style="display:none;">
      </label>
      <div id="bvcrLoadStatus" style="margin-top:.65rem;font-size:.8rem;color:#0F766E;font-weight:600;"></div>
      <div class="bvcr-acts">
        <button type="button" class="bvcr-btn soft" id="bvcrGoPrep">Crear nueva lista de códigos (200+ personas)</button>
        <button type="button" class="bvcr-btn" id="bvcrDoneBtn" style="flex:0 1 auto;">Listo</button>
      </div>
    `;
    bg.classList.add("open");
    pushRosterHist();
    document.getElementById("bvcrClose").onclick = () => closeModal(false);
    document.getElementById("bvcrDoneBtn").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };
    const clr = document.getElementById("bvcrClearBtn");
    if (clr) {
      clr.onclick = () => {
        clear();
        if (typeof opts?.onLoaded === "function") opts.onLoaded(0);
        openLoadModal(opts);
      };
    }
    document.getElementById("bvcrGoPrep").onclick = () => openPrepModal(opts);
    document.getElementById("bvcrLoadInput").addEventListener("change", async ev => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const stEl = document.getElementById("bvcrLoadStatus");
      try {
        const entries = await parseKeyFileToEntries(f);
        if (!entries.length) {
          stEl.style.color = "#B91C1C";
          stEl.textContent = "No se encontraron pares Codigo + Nombre en el archivo.";
          return;
        }
        const n = setMap(entries, opts?.studyCode || "");
        stEl.style.color = "#0F766E";
        stEl.textContent = `✓ ${n} nombres cargados solo en esta pestaña (ningún nombre sale de tu equipo).`;
        if (typeof opts?.onLoaded === "function") opts.onLoaded(n);
        setTimeout(closeModal, 750);
      } catch (e) {
        stEl.style.color = "#B91C1C";
        stEl.textContent = e.message || "Error al leer el archivo.";
      }
    });
  }

  global.BivecLocalRoster = {
    getName,
    count,
    clear,
    setMap,
    formatDisplay,
    formatPdfFilename,
    parseKeyFileToEntries,
    openPrepModal,
    openLoadModal,
    closeModal
  };
})(window);

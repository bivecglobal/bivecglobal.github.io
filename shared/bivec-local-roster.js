/**
 * BIVEC Open Lab — Nómina Local 100 % en Memoria del Navegador (0 PII en Servidor)
 * Permite a evaluadores gestionar 200+ nombres reales generando códigos anónimos (EST-001..200),
 * estampar nombres reales al descargar PDFs/ZIPs sin enviar jamás un nombre a BIVEC,
 * y exportar/restaurar respaldos portables cifrados con AES-256-GCM (PBKDF2 600k + Recovery Kit 256-bit).
 */
(function (global) {
  if (global.BivecLocalRoster) return;

  // Strictly tab-scoped in-memory map (hydrated via sessionStorage so Stage 1 <-> Stage 2 tabs keep loaded names; erased on tab close; never sent to server)
  const ROSTER_SS_KEY = "bivec:local_roster_v1";
  const PBKDF2_DEFAULT_ITERS = 600000;
  let _map = new Map();
  let _studyCode = "";
  try {
    if (typeof sessionStorage !== "undefined") {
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
    try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(ROSTER_SS_KEY); } catch (e) {}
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
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(ROSTER_SS_KEY, JSON.stringify({ studyCode: _studyCode, entries: [..._map.entries()] }));
      }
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

  // =========================================================================
  // ENVELOPE AES-256-GCM + PBKDF2-SHA256 (600,000 iters) + 256-BIT RECOVERY KEY
  // Zero server storage: lets clinicians safely carry or back up their local
  // roster across devices while preserving strict 0-PII on BIVEC servers.
  // =========================================================================
  function getWebCrypto() {
    const c = (typeof crypto !== "undefined" && crypto) || (global && global.crypto);
    if (!c || !c.subtle || !c.getRandomValues) {
      throw new Error("Este navegador no soporta cifrado WebCrypto AES-256-GCM (requiere HTTPS).");
    }
    return c;
  }

  function u8ToB64u(u8) {
    let bin = "";
    for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64uToU8(b64u) {
    let s = String(b64u || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function generateRecoveryKey() {
    const c = getWebCrypto();
    const bytes = new Uint8Array(32);
    c.getRandomValues(bytes);
    const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, "0").toUpperCase()).join("");
    return hex.match(/.{1,8}/g).join("-");
  }

  function parseRecoveryKeyBytes(secret) {
    const clean = String(secret || "").replace(/[\s-]+/g, "");
    if (!/^[0-9a-fA-F]{64}$/.test(clean)) return null;
    const out = new Uint8Array(32);
    for (let i = 0; i < 32; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    return out;
  }

  async function derivePassKek(passphrase, saltBytes, iterations) {
    const c = getWebCrypto();
    const baseKey = await c.subtle.importKey(
      "raw",
      new TextEncoder().encode(String(passphrase)),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return c.subtle.deriveKey(
      { name: "PBKDF2", salt: saltBytes, iterations: iterations || PBKDF2_DEFAULT_ITERS, hash: "SHA-256" },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function deriveRecoveryKek(recBytes, saltBytes) {
    const c = getWebCrypto();
    const baseKey = await c.subtle.importKey("raw", recBytes, "HKDF", false, ["deriveKey"]);
    return c.subtle.deriveKey(
      {
        name: "HKDF",
        hash: "SHA-256",
        salt: saltBytes,
        info: new TextEncoder().encode("bivec-roster-recovery-v1")
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function encryptRosterEnvelope(entries, studyCode, passphrase, opts) {
    if (!Array.isArray(entries) || !entries.length) {
      throw new Error("No hay participantes para cifrar.");
    }
    const pass = String(passphrase || "");
    if (pass.length < 8) {
      throw new Error("Usa una contraseña de al menos 8 caracteres para cifrar el respaldo.");
    }
    const c = getWebCrypto();
    const iterations = Math.max(100000, Number((opts && opts.iterations) || PBKDF2_DEFAULT_ITERS));
    const createdAt = new Date().toISOString();
    const cleanEntries = entries
      .map(p => [String(p[0] || "").trim(), String(p[1] || "").trim().slice(0, 100)])
      .filter(p => p[0] && p[1]);

    // 1. Random 256-bit DEK encrypts the payload once
    const rawDek = new Uint8Array(32);
    c.getRandomValues(rawDek);
    const dekKey = await c.subtle.importKey("raw", rawDek, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
    const dataIv = new Uint8Array(12);
    c.getRandomValues(dataIv);
    const plaintext = new TextEncoder().encode(JSON.stringify({
      studyCode: String(studyCode || ""),
      createdAt,
      entries: cleanEntries
    }));
    const dataCt = new Uint8Array(await c.subtle.encrypt({ name: "AES-GCM", iv: dataIv }, dekKey, plaintext));

    // 2. Slot A: Passphrase KEK via PBKDF2-SHA256 (600,000 iters)
    const passSalt = new Uint8Array(16);
    const passIv = new Uint8Array(12);
    c.getRandomValues(passSalt);
    c.getRandomValues(passIv);
    const passKek = await derivePassKek(pass, passSalt, iterations);
    const wrappedPass = new Uint8Array(await c.subtle.encrypt({ name: "AES-GCM", iv: passIv }, passKek, rawDek));

    // 3. Slot B: 256-bit printable Recovery Key via HKDF-SHA256
    const recoveryKey = generateRecoveryKey();
    const recBytes = parseRecoveryKeyBytes(recoveryKey);
    const recSalt = new Uint8Array(16);
    const recIv = new Uint8Array(12);
    c.getRandomValues(recSalt);
    c.getRandomValues(recIv);
    const recKek = await deriveRecoveryKek(recBytes, recSalt);
    const wrappedRec = new Uint8Array(await c.subtle.encrypt({ name: "AES-GCM", iv: recIv }, recKek, rawDek));

    // Zero raw DEK bytes in memory
    rawDek.fill(0);

    const vault = {
      format: "bivec-roster-envelope-v1",
      version: 1,
      cipher: "AES-256-GCM",
      kdf: "PBKDF2-SHA256",
      studyCode: String(studyCode || ""),
      count: cleanEntries.length,
      createdAt,
      data: { iv: u8ToB64u(dataIv), ct: u8ToB64u(dataCt) },
      slots: {
        passphrase: {
          salt: u8ToB64u(passSalt),
          iterations,
          iv: u8ToB64u(passIv),
          wrappedDek: u8ToB64u(wrappedPass)
        },
        recovery: {
          kdf: "HKDF-SHA256",
          salt: u8ToB64u(recSalt),
          iv: u8ToB64u(recIv),
          wrappedDek: u8ToB64u(wrappedRec)
        }
      }
    };
    return { vault, recoveryKey };
  }

  async function decryptRosterEnvelope(vaultObj, secret) {
    if (!vaultObj || vaultObj.format !== "bivec-roster-envelope-v1" || !vaultObj.data || !vaultObj.slots) {
      throw new Error("El archivo no es una bóveda cifrada válida de BIVEC (.bivec-roster.json).");
    }
    const sec = String(secret || "").trim();
    if (!sec) throw new Error("Ingresa tu contraseña o tu Recovery Key de 256 bits.");
    const c = getWebCrypto();
    let rawDek = null;

    async function tryRecovery(recBytes) {
      const slot = vaultObj.slots.recovery;
      if (!slot || !slot.salt || !slot.iv || !slot.wrappedDek) return null;
      const recKek = await deriveRecoveryKek(recBytes, b64uToU8(slot.salt));
      const buf = await c.subtle.decrypt(
        { name: "AES-GCM", iv: b64uToU8(slot.iv) },
        recKek,
        b64uToU8(slot.wrappedDek)
      );
      return new Uint8Array(buf);
    }

    async function tryPassphrase(pass) {
      const slot = vaultObj.slots.passphrase;
      if (!slot || !slot.salt || !slot.iv || !slot.wrappedDek) return null;
      const rawIters = Number(slot.iterations || PBKDF2_DEFAULT_ITERS);
      if (!Number.isFinite(rawIters) || rawIters < 100000 || rawIters > 2000000) return null;
      const passKek = await derivePassKek(pass, b64uToU8(slot.salt), Math.floor(rawIters));
      const buf = await c.subtle.decrypt(
        { name: "AES-GCM", iv: b64uToU8(slot.iv) },
        passKek,
        b64uToU8(slot.wrappedDek)
      );
      return new Uint8Array(buf);
    }

    const recBytes = parseRecoveryKeyBytes(sec);
    if (recBytes) {
      try { rawDek = await tryRecovery(recBytes); } catch (e) {}
    }
    if (!rawDek) {
      try { rawDek = await tryPassphrase(sec); } catch (e) {}
    }
    if (!rawDek) {
      throw new Error("Contraseña o Recovery Key incorrecta (o el archivo fue modificado).");
    }

    try {
      const dekKey = await c.subtle.importKey("raw", rawDek, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      rawDek.fill(0);
      const plainBuf = await c.subtle.decrypt(
        { name: "AES-GCM", iv: b64uToU8(vaultObj.data.iv) },
        dekKey,
        b64uToU8(vaultObj.data.ct)
      );
      const payload = JSON.parse(new TextDecoder().decode(plainBuf));
      if (!payload || !Array.isArray(payload.entries)) {
        throw new Error("La bóveda descifrada no contiene una nómina válida.");
      }
      return payload;
    } catch (e) {
      throw new Error("No se pudo descifrar la bóveda (contraseña incorrecta o archivo dañado).");
    }
  }

  function downloadJsonFile(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json;charset=utf-8" });
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      global.BivecDownload.smartDownload(blob, filename);
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function openPrintableRecoveryKit(studyCode, recoveryKey, totalN) {
    const w = window.open("", "_blank", "noopener,noreferrer,width=720,height=560");
    if (!w) return;
    const today = new Date().toISOString().slice(0, 10);
    w.document.open();
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Recovery Kit AES-256 · ${esc(studyCode)}</title>
      <style>body{font-family:Inter,Arial,sans-serif;color:#0F172A;max-width:620px;margin:28px auto;padding:24px;border:2px solid #142B47;border-radius:12px;}
      h1{font-size:18px;margin:0 0 6px;color:#142B47;}p{font-size:13px;line-height:1.5;color:#334155;}
      .key{font-family:Consolas,Menlo,monospace;font-size:15px;font-weight:700;letter-spacing:0.06em;background:#F8FAFC;border:1.5px dashed #142B47;border-radius:8px;padding:14px;word-break:break-all;margin:14px 0;color:#0F172A;}
      .meta{font-size:12px;color:#64748B;border-top:1px solid #E2E8F0;padding-top:10px;margin-top:16px;}
      @media print{button{display:none!important;}}</style></head><body>
      <h1>BIVEC Open Lab · Recovery Kit (Cifrado Local AES-256-GCM)</h1>
      <p><strong>Estudio:</strong> ${esc(studyCode)} · <strong>Participantes cifrados:</strong> ${Number(totalN || 0)} · <strong>Fecha:</strong> ${esc(today)}</p>
      <p>Guarda esta hoja impresa en un lugar seguro. Si olvidas la contraseña de tu archivo <code>.bivec-roster.json</code>, esta clave de recuperación de 256 bits desbloquea tu nómina en cualquier equipo sin enviar ningún nombre a internet.</p>
      <div class="key">${esc(recoveryKey)}</div>
      <p style="font-size:12px;color:#991B1B;"><strong>Importante:</strong> BIVEC nunca recibe esta clave ni tus nombres. Si pierdes tanto tu contraseña como esta hoja, nadie podrá recuperar el archivo cifrado.</p>
      <div class="meta">Cifrado: Envelope AES-256-GCM · Derivación: PBKDF2-SHA256 (600.000 iteraciones) + HKDF-SHA256 · 0 PII en servidor</div>
      <button onclick="window.print()" style="margin-top:14px;padding:9px 16px;background:#142B47;color:#fff;border:0;border-radius:8px;font-weight:600;cursor:pointer;">Imprimir / Guardar PDF</button>
      </body></html>`);
    w.document.close();
  }

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById("bvcRosterStyles")) return;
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
      .bvcr-vault{background:#F8FAFC;border:1px solid #CBD5E1;border-radius:10px;padding:.75rem .85rem;margin:.75rem 0 0;}
      .bvcr-vault summary{font-size:.82rem;font-weight:700;color:#142B47;cursor:pointer;list-style:none;}
      .bvcr-vault summary::-webkit-details-marker{display:none;}
      .bvcr-rec{margin-top:.65rem;padding:.7rem .8rem;background:#FFFBEB;border:1px solid #FDE68A;border-radius:9px;font-size:.76rem;color:#78350F;}
      .bvcr-rec-key{display:block;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.76rem;font-weight:700;color:#0F172A;background:#fff;border:1px dashed #D97706;border-radius:7px;padding:.5rem .6rem;margin:.45rem 0;word-break:break-all;}
      .bvcr-err{margin-top:.45rem;font-size:.78rem;font-weight:600;color:#B91C1C;}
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
    if (typeof document === "undefined") return false;
    const bg = document.getElementById("bvcRosterModal");
    return Boolean(bg && bg.classList.contains("open"));
  }

  function pushRosterHist() {
    if (!_bvcrHistPushed && typeof history !== "undefined") {
      try { history.pushState({ bvcrModal: true }, ""); _bvcrHistPushed = true; } catch (e) {}
    }
  }

  function closeModal(fromPopState) {
    if (typeof document === "undefined") return;
    const bg = document.getElementById("bvcRosterModal");
    if (bg) bg.classList.remove("open");
    if (!fromPopState && _bvcrHistPushed) {
      _bvcrHistPushed = false;
      if (typeof history !== "undefined" && history.state && history.state.bvcrModal) {
        _bvcrHistIgnore = true;
        try { history.back(); } catch (e) { _bvcrHistIgnore = false; }
      }
    } else {
      _bvcrHistPushed = false;
    }
  }

  if (typeof document !== "undefined" && typeof global.addEventListener === "function" && !global.__bvcrBackBound) {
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
      s.src = "/shared/vendor/xlsx-0.20.3.full.min.js?v=20261227v293";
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
          <p class="bvcr-sub">Pega tu lista de participantes o sube un Excel/CSV. Tu navegador genera códigos anónimos (<code>EST-001</code>…) y descarga un <strong>Excel privado</strong> o una <strong>bóveda cifrada AES-256</strong> sin enviar ningún nombre a internet.</p>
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
      <div id="bvcrPrepErr" class="bvcr-err" role="alert"></div>
      <div id="bvcrPrevBox" style="display:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:.55rem;font-size:.78rem;color:#334155;">
          <strong id="bvcrCntLbl">0 participantes</strong>
          <span style="color:#0F766E;font-weight:600;">Listo para descargar</span>
        </div>
        <div class="bvcr-tbl-wrap">
          <table class="bvcr-tbl">
            <thead><tr><th>Código</th><th>Nombre (solo local)</th><th>Enlace listo</th></tr></thead>
            <tbody id="bvcrTbody"></tbody>
          </table>
        </div>
      </div>
      <div class="bvcr-note">
        <strong>Privacidad garantizada:</strong> ningún nombre se sube ni se guarda en BIVEC. Después de aplicar el test, carga tu Excel o tu bóveda cifrada aquí para estampar los nombres reales en tus PDFs y descargas.
      </div>
      <div class="bvcr-acts">
        <button type="button" class="bvcr-btn" id="bvcrDlBtn" disabled>Descargar Excel privado (.xlsx)</button>
        <button type="button" class="bvcr-btn soft" id="bvcrSwitchLoad" style="flex:0 1 auto;">Ya tengo mi lista → Cargar</button>
      </div>
      <details class="bvcr-vault" id="bvcrVaultBox">
        <summary>Respaldo portátil cifrado AES-256 + Recovery Kit (opcional para cambiar de PC o móvil)</summary>
        <p style="margin:.45rem 0 .55rem;font-size:.77rem;color:#475569;line-height:1.45;">Cifra tu lista localmente con <strong>AES-256-GCM</strong> (PBKDF2 600.000 iteraciones) y genera una clave de recuperación impresa de 256 bits por si olvidas tu contraseña.</p>
        <div style="display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;">
          <input id="bvcrVaultPass" type="password" autocomplete="new-password" minlength="8" placeholder="Crea una contraseña (mín. 8 caracteres)" style="flex:1 1 200px;border:1px solid #CBD5E1;border-radius:8px;padding:.5rem .65rem;font:inherit;font-size:.8rem;" />
          <button type="button" class="bvcr-btn soft" id="bvcrVaultDlBtn" disabled style="flex:0 1 auto;min-height:38px;font-size:.8rem;">Cifrar y descargar (.bivec-roster.json)</button>
        </div>
        <div id="bvcrVaultMsg" style="margin-top:.45rem;font-size:.77rem;font-weight:600;"></div>
        <div id="bvcrRecCard" class="bvcr-rec" style="display:none;"></div>
      </details>
    `;
    bg.classList.add("open");
    pushRosterHist();
    document.getElementById("bvcrClose").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    const ta = document.getElementById("bvcrNames");
    const pfxEl = document.getElementById("bvcrPrefix");
    const dlBtn = document.getElementById("bvcrDlBtn");
    const vaultDlBtn = document.getElementById("bvcrVaultDlBtn");
    const prepErr = document.getElementById("bvcrPrepErr");
    const prevBox = document.getElementById("bvcrPrevBox");
    const tbody = document.getElementById("bvcrTbody");
    const cntLbl = document.getElementById("bvcrCntLbl");

    function refresh() {
      prepErr.textContent = "";
      const names = (ta.value || "").split(/\r?\n/).map(s => s.trim()).filter(s => s.length >= 2).slice(0, 2000);
      currentRows = buildRosterRows(names, pfxEl.value, studyCode, baseUrl, modeParam);
      dlBtn.disabled = currentRows.length === 0;
      vaultDlBtn.disabled = currentRows.length === 0;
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
      prepErr.textContent = "";
      try {
        const names = await parseNamesFromFile(f);
        if (!names.length) {
          prepErr.textContent = "No se encontraron nombres en el archivo seleccionado.";
          return;
        }
        ta.value = names.join("\n");
        refresh();
      } catch (e) {
        prepErr.textContent = e.message || "No se pudo leer el archivo.";
      }
    });

    dlBtn.onclick = () => {
      if (!currentRows.length) return;
      setMap(currentRows.map(r => [r.code, r.name]), studyCode);
      downloadKeyExcel(currentRows, studyCode);
      if (typeof opts?.onLoaded === "function") opts.onLoaded(_map.size);
    };

    vaultDlBtn.onclick = async () => {
      if (!currentRows.length) return;
      const passEl = document.getElementById("bvcrVaultPass");
      const msgEl = document.getElementById("bvcrVaultMsg");
      const recCard = document.getElementById("bvcrRecCard");
      const pass = String(passEl.value || "");
      if (pass.length < 8) {
        msgEl.style.color = "#B91C1C";
        msgEl.textContent = "Escribe una contraseña de al menos 8 caracteres.";
        return;
      }
      vaultDlBtn.disabled = true;
      vaultDlBtn.textContent = "Cifrando AES-256...";
      msgEl.style.color = "#334155";
      msgEl.textContent = "Derivando clave segura en tu dispositivo (PBKDF2 600k)...";
      try {
        const entries = currentRows.map(r => [r.code, r.name]);
        setMap(entries, studyCode);
        const { vault, recoveryKey } = await encryptRosterEnvelope(entries, studyCode, pass);
        const safeCode = sanitizeFilePart(studyCode || "ESTUDIO");
        downloadJsonFile(vault, `Llave_Cifrada_AES256_${safeCode}.bivec-roster.json`);
        msgEl.style.color = "#0F766E";
        msgEl.textContent = `✓ Bóveda cifrada descargada (${entries.length} personas · AES-256-GCM · 0 PII en servidor).`;
        recCard.style.display = "block";
        recCard.innerHTML = `
          <strong>Tu Recovery Key de emergencia (256 bits):</strong> guárdala impresa o en tu gestor de contraseñas. Te permite recuperar la lista aunque olvides la contraseña.
          <code class="bvcr-rec-key">${esc(recoveryKey)}</code>
          <div style="display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.4rem;">
            <button type="button" class="bvcr-btn soft" id="bvcrCopyRecBtn" style="flex:0 1 auto;min-height:34px;font-size:.76rem;padding:.3rem .7rem;">Copiar Recovery Key</button>
            <button type="button" class="bvcr-btn soft" id="bvcrPrintRecBtn" style="flex:0 1 auto;min-height:34px;font-size:.76rem;padding:.3rem .7rem;">Imprimir Recovery Kit</button>
          </div>`;
        const cpBtn = document.getElementById("bvcrCopyRecBtn");
        if (cpBtn) {
          cpBtn.onclick = () => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(recoveryKey).then(() => { cpBtn.textContent = "✓ Copiada"; setTimeout(() => { cpBtn.textContent = "Copiar Recovery Key"; }, 1800); }).catch(() => {});
            }
          };
        }
        const prBtn = document.getElementById("bvcrPrintRecBtn");
        if (prBtn) prBtn.onclick = () => openPrintableRecoveryKit(studyCode, recoveryKey, entries.length);
        if (typeof opts?.onLoaded === "function") opts.onLoaded(_map.size);
      } catch (e) {
        msgEl.style.color = "#B91C1C";
        msgEl.textContent = e.message || "Error al cifrar el respaldo.";
      } finally {
        vaultDlBtn.disabled = currentRows.length === 0;
        vaultDlBtn.textContent = "Cifrar y descargar (.bivec-roster.json)";
      }
    };

    document.getElementById("bvcrSwitchLoad").onclick = () => openLoadModal(opts);
  }

  function openLoadModal(opts) {
    const { bg, card } = ensureModal();
    const curN = _map.size;
    let pendingVault = null;
    card.innerHTML = `
      <div class="bvcr-top">
        <div>
          <span class="bvcr-tag">Solo en esta pestaña · Sin nombres en servidor</span>
          <h3 class="bvcr-h">Ver nombres reales en el panel y en los PDFs</h3>
          <p class="bvcr-sub">Carga tu Excel/CSV de códigos y nombres o tu <strong>bóveda cifrada <code>.bivec-roster.json</code></strong> para ver nombres reales en este panel y estamparlos en tus PDFs y descargas <code>.zip</code>.</p>
        </div>
        <button type="button" class="bvcr-x" id="bvcrClose" aria-label="Cerrar">&times;</button>
      </div>
      ${curN > 0 ? `<div class="bvcr-note" style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;"><span><strong>Lista activa:</strong> ${curN} nombres cargados solo en esta pestaña.</span><button type="button" class="bvcr-btn soft" id="bvcrClearBtn" style="flex:0 0 auto;min-height:32px;padding:.25rem .65rem;font-size:.76rem;">Quitar lista</button></div>` : ""}
      <label class="bvcr-dz" for="bvcrLoadInput">
        <strong style="display:block;font-size:.88rem;color:#142B47;margin-bottom:.25rem;">Haz clic para seleccionar tu Excel, CSV o bóveda cifrada (.bivec-roster.json)</strong>
        <span style="font-size:.77rem;color:#64748B;">Se procesa al instante en tu navegador y se borra automáticamente al cerrar la pestaña.</span>
        <input id="bvcrLoadInput" type="file" accept=".xlsx,.xls,.csv,.txt,.json" style="display:none;">
      </label>
      <div id="bvcrUnlockBox" style="display:none;margin-top:.75rem;padding:.75rem .85rem;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:10px;">
        <label for="bvcrUnlockSecret" style="display:block;font-size:.78rem;font-weight:700;color:#142B47;margin-bottom:.3rem;">Bóveda AES-256 detectada · Ingresa tu contraseña o Recovery Key</label>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
          <input id="bvcrUnlockSecret" type="password" placeholder="Contraseña o Recovery Key (XXXX-XXXX-...)" style="flex:1 1 200px;border:1px solid #CBD5E1;border-radius:8px;padding:.5rem .65rem;font:inherit;font-size:.82rem;" />
          <button type="button" class="bvcr-btn" id="bvcrUnlockBtn" style="flex:0 1 auto;min-height:38px;font-size:.8rem;">Desbloquear lista</button>
        </div>
      </div>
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

    async function doUnlockVault() {
      const stEl = document.getElementById("bvcrLoadStatus");
      const secEl = document.getElementById("bvcrUnlockSecret");
      const uBtn = document.getElementById("bvcrUnlockBtn");
      if (!pendingVault) return;
      uBtn.disabled = true;
      uBtn.textContent = "Descifrando...";
      stEl.style.color = "#334155";
      stEl.textContent = "Verificando clave AES-256-GCM en tu dispositivo...";
      try {
        const payload = await decryptRosterEnvelope(pendingVault, secEl.value);
        const n = setMap(payload.entries, payload.studyCode || opts?.studyCode || "");
        stEl.style.color = "#0F766E";
        stEl.textContent = `✓ Bóveda desbloqueada: ${n} nombres cargados solo en esta pestaña (0 PII en servidor).`;
        if (typeof opts?.onLoaded === "function") opts.onLoaded(n);
        setTimeout(() => closeModal(false), 750);
      } catch (e) {
        stEl.style.color = "#B91C1C";
        stEl.textContent = e.message || "No se pudo desbloquear la bóveda.";
      } finally {
        uBtn.disabled = false;
        uBtn.textContent = "Desbloquear lista";
      }
    }

    document.getElementById("bvcrUnlockBtn").onclick = doUnlockVault;
    document.getElementById("bvcrUnlockSecret").addEventListener("keydown", ev => {
      if (ev.key === "Enter") { ev.preventDefault(); doUnlockVault(); }
    });

    document.getElementById("bvcrLoadInput").addEventListener("change", async ev => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const stEl = document.getElementById("bvcrLoadStatus");
      const unlockBox = document.getElementById("bvcrUnlockBox");
      pendingVault = null;
      unlockBox.style.display = "none";
      try {
        if (String(f.name || "").toLowerCase().endsWith(".json")) {
          const parsed = JSON.parse(await f.text());
          if (parsed && parsed.format === "bivec-roster-envelope-v1") {
            pendingVault = parsed;
            unlockBox.style.display = "block";
            stEl.style.color = "#142B47";
            stEl.textContent = `Bóveda cifrada lista (${parsed.count || 0} participantes). Escribe tu contraseña o Recovery Key para abrirla.`;
            const secEl = document.getElementById("bvcrUnlockSecret");
            if (secEl) { secEl.value = ""; secEl.focus(); }
            return;
          }
          throw new Error("El archivo JSON no corresponde a una bóveda cifrada de BIVEC.");
        }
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
        setTimeout(() => closeModal(false), 750);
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
    generateRecoveryKey,
    encryptRosterEnvelope,
    decryptRosterEnvelope,
    openPrepModal,
    openLoadModal,
    closeModal
  };
})(typeof window !== "undefined" ? window : globalThis);

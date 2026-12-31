/**
 * BIVEC Open Lab — Local 0-PII Guard (v29.4)
 * 100% client-side deterministic detector for accidental personal data
 * (emails, phones, national/tax IDs, personal names, home addresses)
 * before processing, exporting, or donating tabular datasets.
 * Zero network calls, zero external ML weights, zero PII ever sent.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.BivecPiiGuard = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CURP_MX_RE = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/i;
  const RFC_MX_RE = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i;
  const RUT_CL_RE = /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/;
  const DNI_ES_RE = /^(?:\d{8}[A-Za-z]|[XYZxyz]\d{7}[A-Za-z])$/;
  const CPF_BR_RE = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
  const ISO_DATE_RE = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}(?:[T\s]\d{1,2}:\d{2})?/;
  const DMY_DATE_RE = /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}(?:\s+\d{1,2}:\d{2})?/;

  const SAFE_HEADER_RE = /^(?:id|id[_\s-]?anon|codigo|c[oó]digo|code|clave|folio|token|participant[_\s-]?id|subject[_\s-]?id|case[_\s-]?id|edad|age|sexo|sex|g[eé]nero|gender|pa[ií]s|country|ciudad|city|regi[oó]n|region|grupo|group|cohorte|cohort|carrera|career|grado|curso|sede|[aá]rea|area|departamento|department|puesto|cargo|role|fecha|date|marca\s+temporal|timestamp|tiempo|time|duration|duraci[oó]n|score|puntaje|total|nivel|level|class|clase|status|estado|treatment|tratamiento|species|especie|island|isla)$/i;

  const EMAIL_HDR_RE = /(?:^|[\s_-])(correo|e-?mail|direcci[oó]n\s+de\s+correo|email\s+address|recipientemail|mail)(?:$|[\s_-])/i;
  const PHONE_HDR_RE = /(?:^|[\s_-])(tel[eé]fono|celular|m[oó]vil|whatsapp|phone|mobile|telephone|fone|handy|t[eé]l[eé]phone|contacto\s+tel)(?:$|[\s_-])/i;
  const ID_HDR_RE = /(?:^|[\s_-])(c[eé]dula|dni|ruc|curp|rfc|rut|nie|nif|cpf|ssn|pasaporte|passport|documento\s+de\s+identidad|n[uú]mero\s+de\s+documento|nro\.?\s*doc|identificaci[oó]n\s+civil|c\.?\s*i\.?|c\.?\s*c\.?)(?:$|[\s_-])/i;
  const NAME_HDR_RE = /(?:^|[\s_-])(nombre\s+completo|nombres?\s+y\s+apellidos?|apellidos?\s+y\s+nombres?|nombre\s+del\s+(?:paciente|estudiante|trabajador|participante|empleado|evaluado)|apellidos?|first\s*name|last\s*name|full\s*name|surname|recipient(?:first|last)name|vorname|nachname|pr[eé]nom|nom\s+complet|nome\s+completo)(?:$|[\s_-])/i;
  const GENERIC_NAME_HDR_RE = /^(?:nombre|nombres|name|paciente|patient|trabajador|empleado|estudiante)$/i;
  const ADDR_HDR_RE = /(?:^|[\s_-])(direcci[oó]n(?:\s+domiciliaria|\s+de\s+casa|\s+postal)?|domicilio|street\s+address|home\s+address|endere[cç]o|wohnadresse|adresse\s+postale)(?:$|[\s_-])/i;

  function normHeader(h) {
    return String(h == null ? "" : h).trim().replace(/\s+/g, " ");
  }

  function isValidEcuadorCedula(str) {
    if (!/^\d{10}$/.test(str)) return false;
    const prov = parseInt(str.slice(0, 2), 10);
    if (!((prov >= 1 && prov <= 24) || prov === 30)) return false;
    const third = parseInt(str[2], 10);
    if (third > 6) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      let d = parseInt(str[i], 10);
      if (i % 2 === 0) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
    }
    const check = (10 - (sum % 10)) % 10;
    return check === parseInt(str[9], 10);
  }

  function looksLikePhone(raw) {
    const s = String(raw || "").trim();
    if (!s || s.length < 8 || s.length > 22) return false;
    if (ISO_DATE_RE.test(s) || DMY_DATE_RE.test(s)) return false;
    if (/[a-zA-Z@]/.test(s)) return false;
    // Reject standard decimal numbers like 1234.56 or 0.00123456
    if (/^-?\d+[.,]\d+$/.test(s)) return false;
    const hasPhonePunct = /^\+/.test(s) || /\(\d{2,4}\)/.test(s) || /[\s-]\d{3,4}[\s-]\d{3,4}/.test(s);
    const digits = s.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 15) return false;
    if (hasPhonePunct) return true;
    // Unformatted LATAM mobile (e.g. 0987654321 or 593987654321 or 5215512345678)
    if (/^(?:09\d{8}|5939\d{8}|521?\d{10}|573\d{9}|519\d{8}|569\d{8}|34[67]\d{8})$/.test(digits)) {
      return !isValidEcuadorCedula(digits);
    }
    return false;
  }

  function looksLikeNationalId(raw) {
    const s = String(raw || "").trim();
    if (!s || s.length < 8 || s.length > 22) return false;
    if (CURP_MX_RE.test(s) || RFC_MX_RE.test(s) || RUT_CL_RE.test(s) || DNI_ES_RE.test(s) || CPF_BR_RE.test(s)) {
      return true;
    }
    if (isValidEcuadorCedula(s)) return true;
    return false;
  }

  function looksLikeHumanFullName(raw) {
    const s = String(raw || "").trim();
    if (!s || s.length < 6 || s.length > 64) return false;
    if (/\d/.test(s) || /[@/:;=_]/.test(s)) return false;
    const parts = s.split(/\s+/);
    if (parts.length < 2 || parts.length > 5) return false;
    const wordOk = parts.every(w => /^[A-ZÁÉÍÓÚÜÑÀÂÇÈÊËÎÏÔÙÛÄÖÜß][a-záéíóúüñàâçèêëîïôùûäöüß'-]{1,20}$/.test(w) || /^(?:de|del|la|las|los|y|da|do|dos|das|van|von)$/i.test(w));
    return wordOk;
  }

  const I18N = {
    es: {
      email: "correo electrónico",
      phone: "teléfono",
      national_id: "documento de identidad / RUC / RFC",
      person_name: "nombres de personas",
      address: "dirección domiciliaria",
      title: "Protección 0 PII local: detectamos posibles datos personales",
      body: "Todo se analizó solo en tu dispositivo (nada salió de tu navegador). Columnas señaladas:",
      excludeBtn: "Omitir columnas personales",
      dismissBtn: "Entendido",
      excludedNote: "Estas columnas se excluyen automáticamente al exportar o compartir."
    },
    en: {
      email: "email address",
      phone: "phone number",
      national_id: "national / tax ID",
      person_name: "personal names",
      address: "home address",
      title: "Local 0-PII Shield: possible personal identifiers detected",
      body: "Scanned 100% inside your browser (0 bytes uploaded). Flagged columns:",
      excludeBtn: "Drop personal columns",
      dismissBtn: "Dismiss",
      excludedNote: "These columns are automatically excluded from clean exports."
    },
    pt: {
      email: "e-mail",
      phone: "telefone",
      national_id: "CPF / documento de identidade",
      person_name: "nomes pessoais",
      address: "endereço",
      title: "Proteção 0 PII local: possíveis dados pessoais detectados",
      body: "Verificado 100% no seu navegador (0 bytes enviados). Colunas sinalizadas:",
      excludeBtn: "Remover colunas pessoais",
      dismissBtn: "Entendi",
      excludedNote: "Essas colunas são excluídas automaticamente ao exportar."
    },
    fr: {
      email: "adresse e-mail",
      phone: "téléphone",
      national_id: "identifiant national / fiscal",
      person_name: "noms personnels",
      address: "adresse postale",
      title: "Bouclier 0 PII local : identifiants personnels détectés",
      body: "Analysé à 100 % dans votre navigateur (0 octet envoyé). Colonnes signalées :",
      excludeBtn: "Retirer ces colonnes",
      dismissBtn: "Fermer",
      excludedNote: "Ces colonnes sont exclues automatiquement des exports."
    },
    de: {
      email: "E-Mail-Adresse",
      phone: "Telefonnummer",
      national_id: "Ausweis- / Steuer-ID",
      person_name: "Personennamen",
      address: "Wohnadresse",
      title: "Lokaler 0-PII-Schutz: mögliche personenbezogene Daten erkannt",
      body: "100 % lokal im Browser geprüft (0 Bytes hochgeladen). Markierte Spalten:",
      excludeBtn: "Persönliche Spalten entfernen",
      dismissBtn: "Verstanden",
      excludedNote: "Diese Spalten werden beim Export automatisch ausgeschlossen."
    }
  };

  function getLangPack(lang) {
    const k = String(lang || "es").slice(0, 2).toLowerCase();
    return I18N[k] || I18N.es;
  }

  /**
   * Scan a table (either rows as array-of-arrays or array-of-objects keyed by header).
   */
  function scanTable(headers, rows, opts) {
    const o = opts || {};
    const L = getLangPack(o.lang);
    const cols = Array.isArray(headers) ? headers : [];
    const data = Array.isArray(rows) ? rows : [];
    const maxSample = Math.min(Number(o.maxSample) || 40, data.length);
    const isObjRows = data.length > 0 && !Array.isArray(data[0]) && typeof data[0] === "object";

    const findings = [];
    const piiColIndices = new Set();
    const piiColNames = new Set();

    for (let c = 0; c < cols.length; c++) {
      const colName = normHeader(cols[c]);
      const hdrMatch = colName.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
      if (SAFE_HEADER_RE.test(colName) || SAFE_HEADER_RE.test(hdrMatch)) continue;

      const vals = [];
      for (let r = 0; r < maxSample; r++) {
        const row = data[r];
        if (!row) continue;
        const v = isObjRows ? row[cols[c]] : row[c];
        const s = String(v == null ? "" : v).trim();
        if (s !== "") vals.push(s);
      }

      const n = vals.length;
      let emailHits = 0, phoneHits = 0, idHits = 0, nameHits = 0;
      const uniq = new Set();
      for (let i = 0; i < n; i++) {
        const s = vals[i];
        uniq.add(s.toLowerCase());
        if (EMAIL_RE.test(s)) emailHits++;
        if (looksLikeNationalId(s)) idHits++;
        else if (looksLikePhone(s)) phoneHits++;
        if (looksLikeHumanFullName(s)) nameHits++;
      }

      let kind = null;
      let hits = 0;
      let reason = "";

      if (EMAIL_HDR_RE.test(hdrMatch) || (n >= 2 && emailHits / n >= 0.35)) {
        kind = "email"; hits = emailHits; reason = EMAIL_HDR_RE.test(hdrMatch) ? "header" : "values";
      } else if (ID_HDR_RE.test(hdrMatch) || (n >= 3 && idHits / n >= 0.45)) {
        kind = "national_id"; hits = idHits; reason = ID_HDR_RE.test(hdrMatch) ? "header" : "values";
      } else if (PHONE_HDR_RE.test(hdrMatch) || (n >= 3 && phoneHits / n >= 0.45)) {
        kind = "phone"; hits = phoneHits; reason = PHONE_HDR_RE.test(hdrMatch) ? "header" : "values";
      } else if (ADDR_HDR_RE.test(hdrMatch)) {
        kind = "address"; hits = n; reason = "header";
      } else if (NAME_HDR_RE.test(hdrMatch)) {
        kind = "person_name"; hits = nameHits || n; reason = "header";
      } else if (GENERIC_NAME_HDR_RE.test(hdrMatch) && n >= 3 && (nameHits / n >= 0.5 || uniq.size / n >= 0.7)) {
        kind = "person_name"; hits = nameHits; reason = "header+values";
      }

      if (kind) {
        piiColIndices.add(c);
        piiColNames.add(cols[c]);
        findings.push({
          colIndex: c,
          colName: colName || ("Col " + (c + 1)),
          rawHeader: cols[c],
          kind,
          kindLabel: L[kind] || kind,
          hits,
          sampleN: n,
          reason
        });
      }
    }

    return {
      hasPii: findings.length > 0,
      count: findings.length,
      findings,
      piiColIndices,
      piiColNames
    };
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderBannerHtml(scan, lang, opts) {
    if (!scan || !scan.hasPii) return "";
    const L = getLangPack(lang);
    const o = opts || {};
    const shieldSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:1px;" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none"/></svg>';
    const colsHtml = scan.findings
      .slice(0, 6)
      .map(f => `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#FFF;border:1px solid #F59E0B;font-size:0.8125rem;font-weight:600;color:#78350F;">${escHtml(f.colName)} <small style="font-weight:500;color:#92400E;">(${escHtml(f.kindLabel)})</small></span>`)
      .join(" ");
    const extraCount = scan.findings.length > 6 ? ` <span style="font-size:0.8125rem;color:#92400E;">+${scan.findings.length - 6}</span>` : "";
    const actionBtn = o.showDropBtn
      ? `<button type="button" id="${escHtml(o.dropBtnId || "bvcPiiDropBtn")}" style="min-height:34px;padding:0 12px;border-radius:12px;border:1px solid #B45309;background:#B45309;color:#FFF;font:inherit;font-size:0.8125rem;font-weight:600;cursor:pointer;">${escHtml(L.excludeBtn)}</button>`
      : "";
    const dismissBtn = o.showDismissBtn
      ? `<button type="button" id="${escHtml(o.dismissBtnId || "bvcPiiDismissBtn")}" style="min-height:34px;padding:0 10px;border-radius:12px;border:1px solid #F59E0B;background:#FFF;color:#78350F;font:inherit;font-size:0.8125rem;font-weight:600;cursor:pointer;">${escHtml(L.dismissBtn)}</button>`
      : "";
    const noteHtml = o.autoExcluded ? `<div style="margin-top:4px;font-size:0.8125rem;color:#92400E;">${escHtml(L.excludedNote)}</div>` : "";
    return `<div class="bvc-pii-banner" role="alert" style="margin:0 0 12px;padding:11px 14px;border-radius:12px;border:1px solid #F59E0B;background:#FFFBEB;color:#78350F;font-size:0.8125rem;line-height:1.48;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px;">
      <div style="display:flex;align-items:flex-start;gap:9px;flex:1 1 280px;min-width:0;">
        ${shieldSvg}
        <div style="min-width:0;">
          <strong style="display:block;color:#78350F;margin-bottom:3px;">${escHtml(L.title)}</strong>
          <div>${escHtml(L.body)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">${colsHtml}${extraCount}</div>
          ${noteHtml}
        </div>
      </div>
      ${(actionBtn || dismissBtn) ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">${actionBtn}${dismissBtn}</div>` : ""}
    </div>`;
  }

  return {
    version: "29.4",
    scanTable,
    renderBannerHtml,
    isValidEcuadorCedula,
    looksLikePhone,
    looksLikeNationalId,
    looksLikeHumanFullName
  };
});

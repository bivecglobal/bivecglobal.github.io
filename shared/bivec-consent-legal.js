/**
 * BIVEC Open Lab — Country-Adapted Informed Consent, Mandatory Gate & Verifiable Anexo (PDF A4 + PNG HD)
 * Zero-PII architecture · 8 LatAm/Spain/International legal frameworks · HMAC QR verification
 */
(function (global) {
  if (global.BivecConsent) return;

  const COUNTRIES = {
    EC: {
      code: "EC",
      name: "Ecuador",
      shortLaw: "LOPDP Ecuador (2021) y lineamientos CEISH-MSP",
      fullLaw: "Ley Orgánica de Protección de Datos Personales del Ecuador (R.O. Suplemento 459, 2021) y normativa de Comités de Ética de Investigación en Seres Humanos (CEISH-MSP).",
      rights: "Participación libre y voluntaria, retiro sin consecuencias en cualquier momento, confidencialidad absoluta y derechos de acceso, rectificación y eliminación de datos sobre el registro pseudonimizado ante el responsable del estudio.",
      crisis: "Línea 171 opción 6 (MSP) · Emergencias 911"
    },
    CO: {
      code: "CO",
      name: "Colombia",
      shortLaw: "Ley 1581 de 2012 y Resolución 8430 de 1993",
      fullLaw: "Ley Estatutaria 1581 de 2012 (Protección de Datos Personales), Decreto 1377 de 2013 y Resolución 8430 de 1993 del Ministerio de Salud (investigación sin riesgo).",
      rights: "Participación voluntaria, revocatoria en cualquier instante y garantía de Hábeas Data (conocer, actualizar, rectificar y suprimir el registro anonimizado ante el responsable).",
      crisis: "Línea 106 · Línea 192 opción 4"
    },
    MX: {
      code: "MX",
      name: "México",
      shortLaw: "LFPDPPP (2025 · SABG) y Reglamento LGS en Investigación",
      fullLaw: "Nueva Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP, DOF 20 mar. 2025 · autoridad SABG) y Reglamento de la Ley General de Salud en Materia de Investigación para la Salud.",
      rights: "Participación voluntaria, abandono libre sin perjuicio y ejercicio de derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) respecto a su código anónimo ante el responsable del estudio.",
      crisis: "Línea de la Vida 800 911 2000 (24/7) · 911"
    },
    PE: {
      code: "PE",
      name: "Perú",
      shortLaw: "Ley N.° 29733 (LPDP) y lineamientos CIEI",
      fullLaw: "Ley N.° 29733 (Ley de Protección de Datos Personales) y directrices vigentes de Comités Institucionales de Ética en Investigación (CIEI / INS).",
      rights: "Participación libre y confidencial, derecho a retirarse sin penalización y ejercicio de derechos ARCO sobre el código pseudonimizado.",
      crisis: "Línea 113 opción 5 (MINSA) · WhatsApp 955 557 000"
    },
    CL: {
      code: "CL",
      name: "Chile",
      shortLaw: "Ley N.° 21.719 (vigencia oct. 2027 · Ley 21.855) y Ley N.° 20.120",
      fullLaw: "Ley N.° 19.628 vigente y reforma de la Ley N.° 21.719 sobre Protección de Datos Personales (vigencia diferida al 15 oct. 2027 por Ley N.° 21.855) junto con la Ley N.° 20.120 sobre investigación científica en el ser humano.",
      rights: "Consentimiento libre e informado, revocación sin consecuencias y derechos de acceso, rectificación, supresión y oposición sobre su registro anónimo.",
      crisis: "Línea *4141 (Prevención del Suicidio MINSAL)"
    },
    AR: {
      code: "AR",
      name: "Argentina",
      shortLaw: "Ley N.° 25.326 y Res. 1480/2011",
      fullLaw: "Ley N.° 25.326 de Protección de los Datos Personales y Guía para Investigaciones con Seres Humanos (Resolución MS 1480/2011).",
      rights: "Participación voluntaria, secreto estadístico, retiro libre en cualquier momento y derechos de acceso, rectificación y supresión ante el responsable.",
      crisis: "Línea 135 (CABA/GBA) · 0800 345 1435 (Nacional)"
    },
    ES: {
      code: "ES",
      name: "España",
      shortLaw: "RGPD (UE 2016/679) y LOPDGDD (LO 3/2018)",
      fullLaw: "Reglamento General de Protección de Datos (UE) 2016/679 y Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).",
      rights: "Base jurídica de consentimiento explícito, retirada libre en cualquier momento y derechos de acceso, rectificación, supresión, limitación y oposición (ARSULIPO) sobre su registro pseudonimizado.",
      crisis: "Línea 024 (Atención a la conducta suicida) · 112"
    },
    INT: {
      code: "INT",
      name: "Internacional / LatAm",
      shortLaw: "Declaración de Helsinki, CIOMS/OMS e ITC",
      fullLaw: "Declaración de Helsinki de la Asociación Médica Mundial, Pautas Éticas Internacionales CIOMS/OMS y Directrices de la International Test Commission (ITC) para evaluación digital.",
      rights: "Participación libre y voluntaria, confidencialidad estricta sin captura de identidad civil y derecho a interrumpir o solicitar la eliminación del registro anónimo.",
      crisis: "Servicios locales de urgencias o líneas nacionales de atención en crisis"
    }
  };

  const PURPOSE_LABELS = {
    investigacion: "Investigación académica / tesis universitaria",
    tesis: "Investigación académica / tesis universitaria",
    clinica: "Evaluación y seguimiento clínico / psicológico",
    educacion: "Evaluación educativa / orientación estudiantil",
    educativo: "Evaluación educativa / orientación estudiantil",
    organizaciones: "Evaluación organizacional / gestión humana",
    general: "Evaluación técnica estandarizada"
  };

  const INST_NAMES = {
    "bf-es-1.3": "Test de Personalidad Big Five en Español (BF-ES · IPIP-NEO-120)",
    "phq-gad-es-1.0": "Tamizaje Clínico de Depresión y Ansiedad (PHQ-9 + GAD-7 · PHQ-ADS)",
    "phq9-es-1.0": "Cuestionario de Salud del Paciente — Depresión (PHQ-9)",
    "gad7-es-1.0": "Escala de Trastorno de Ansiedad Generalizada (GAD-7)",
    "phq8-gad7-es-1.0": "Tamizaje Poblacional de Depresión y Ansiedad (PHQ-8 + GAD-7)",
    "battery": "Batería combinada BF-ES (IPIP-NEO-120) + PHQ-9 / GAD-7 (2 etapas)"
  };

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function getCountry(code) {
    const k = String(code || "INT").trim().toUpperCase().slice(0, 3);
    return COUNTRIES[k] || COUNTRIES.INT;
  }

  function getConsentVersion(jurisdiction) {
    return `2.0-${getCountry(jurisdiction).code}`;
  }

  function buildShortSummary(opts) {
    const c = getCountry(opts?.jurisdiction);
    const isMinorCtx = (opts?.purpose === "educacion" || opts?.purpose === "educativo");
    const instTxt = opts?.institution ? ` bajo la responsabilidad de ${opts.institution}` : "";
    const minorBit = isMinorCtx ? " En caso de menores de edad, se requiere autorización del representante legal y asentimiento del estudiante." : "";
    return `Participación voluntaria y sin datos personales (no se solicita nombre completo, cédula ni correo)${instTxt}. Marco normativo: ${c.shortLaw}. Orientación técnica no diagnóstica.${minorBit}`;
  }

  function buildFullClauses(opts) {
    const c = getCountry(opts?.jurisdiction);
    const instName = INST_NAMES[opts?.instrument_id] || opts?.instrument_name || "Instrumento psicométrico estandarizado (BIVEC Open Lab)";
    const purpLabel = PURPOSE_LABELS[opts?.purpose] || PURPOSE_LABELS.general;
    const isMinorCtx = (opts?.purpose === "educacion" || opts?.purpose === "educativo");
    const isClinical = Boolean(opts?.is_clinical || /^phq|^gad/i.test(opts?.instrument_id || ""));
    const clauses = [
      {
        title: "1. Finalidad y naturaleza del instrumento",
        body: `Esta evaluación utiliza ${instName} con finalidad de ${purpLabel.toLowerCase()}${opts?.institution ? ` (${opts.institution})` : ""}. Sus resultados constituyen apoyo técnico estandarizado y no reemplazan una entrevista clínica integral ni constituyen diagnóstico médico o psicológico.`
      },
      {
        title: "2. Privacidad y minimización de datos (0 datos personales)",
        body: "La plataforma BIVEC Open Lab no solicita ni almacena nombre completo, documento de identidad, correo electrónico, dirección ni IP vinculada a tus respuestas. Si el estudio emplea un código o alias de participante, la correspondencia con la identidad real pertenece exclusivamente al evaluador responsable fuera de los servidores de BIVEC."
      },
      {
        title: `3. Marco legal aplicable (${c.name})`,
        body: `El tratamiento de las respuestas anonimizadas se acoge a: ${c.fullLaw} Derechos garantizados: ${c.rights}`
      },
      {
        title: "4. Voluntariedad y retiro",
        body: "Tu participación es completamente libre y voluntaria. Puedes detenerte o cerrar la ventana antes de finalizar sin ningún perjuicio académico, laboral o personal."
      }
    ];
    if (isMinorCtx) {
      clauses.push({
        title: "5. Cláusula para ámbito educativo y menores de edad",
        body: "Si el participante es menor de edad conforme a la legislación vigente, esta aplicación presupone la autorización previa de su padre, madre o representante legal (asentimiento informado del estudiante y consentimiento parental gestionado por la institución educativa)."
      });
    }
    if (isClinical) {
      clauses.push({
        title: `${clauses.length + 1}. Seguridad clínica y líneas de apoyo`,
        body: `Si experimentas malestar intenso o pensamientos de autolesión, busca ayuda profesional inmediata (${c.crisis}). Esta herramienta no brinda atención de urgencias en tiempo real.`
      });
    }
    if (opts?.ceish_ref || opts?.ethics_contact) {
      const bits = [];
      if (opts.ceish_ref) bits.push(`Código de aprobación ética (CEISH/IRB): ${opts.ceish_ref}.`);
      if (opts.ethics_contact) bits.push(`Contacto del responsable / comité de ética: ${opts.ethics_contact}.`);
      clauses.push({
        title: `${clauses.length + 1}. Trazabilidad ética del estudio`,
        body: bits.join(" ")
      });
    }
    return clauses;
  }

  function ensureStyles() {
    if (document.getElementById("bvcConsentStyles")) return;
    const st = document.createElement("style");
    st.id = "bvcConsentStyles";
    st.textContent = `
      .bvcc-bg,.bvcc-bg *{box-sizing:border-box;}
      .bvcc-bg{position:fixed;inset:0;background:rgba(15,23,42,.58);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:12px;z-index:9998;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overflow-x:hidden;}
      .bvcc-bg.open{display:flex;}
      .bvcc-card{background:#fff;border:1px solid #DAE1EA;border-radius:14px;width:100%;max-width:640px;max-height:92dvh;overflow-y:auto;overflow-x:hidden;padding:1.15rem 1.2rem;box-shadow:0 24px 60px rgba(15,23,42,.26);color:#1B2430;text-align:left;}
      .bvcc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:.65rem;margin-bottom:.75rem;}
      .bvcc-top>div{min-width:0;flex:1;}
      .bvcc-kicker{display:inline-flex;align-items:center;gap:.35rem;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#1E3A5F;background:#F4F7FA;border:1px solid #DAE1EA;padding:.2rem .55rem;border-radius:5px;max-width:100%;white-space:normal;line-height:1.3;}
      .bvcc-x{width:34px;height:34px;border-radius:8px;border:1px solid #DAE1EA;background:#fff;color:#475569;font-size:1.15rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}
      .bvcc-x:hover{background:#F4F7FA;color:#0F172A;}
      .bvcc-h{margin:.4rem 0 .25rem;font-size:1.02rem;font-weight:700;letter-spacing:-.015em;color:#1E3A5F;line-height:1.25;word-break:break-word;}
      .bvcc-sub{margin:0 0 .85rem;font-size:.8rem;color:#5C6878;line-height:1.48;word-break:break-word;}
      .bvcc-cl{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:.75rem .9rem;margin-bottom:.55rem;}
      .bvcc-cl strong{display:block;font-size:.81rem;color:#142B47;margin-bottom:.2rem;}
      .bvcc-cl p{margin:0;font-size:.79rem;color:#334155;line-height:1.52;}
      .bvcc-chk{display:flex;align-items:flex-start;gap:.58rem;padding:.75rem .85rem;border:1.5px solid #CBD5E1;border-radius:10px;background:#fff;cursor:pointer;margin:.85rem 0;font-size:.83rem;color:#0F172A;line-height:1.45;}
      .bvcc-chk.err{border-color:#DC2626;background:#FEF2F2;}
      .bvcc-chk input{margin-top:.18rem;width:17px;height:17px;accent-color:#142B47;flex-shrink:0;}
      .bvcc-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.85rem;width:100%;}
      .bvcc-btn{width:100%;min-height:42px;border-radius:9px;border:1px solid #1E3A5F;background:#1E3A5F;color:#fff;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;padding:.55rem .8rem;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;text-align:center;line-height:1.25;text-decoration:none;}
      .bvcc-btn.primary-full{grid-column:1 / -1;min-height:44px;font-size:.86rem;}
      .bvcc-btn:hover{background:#142B47;}
      .bvcc-btn.soft{background:#fff;color:#1E3A5F;border-color:#CBD5E1;}
      .bvcc-btn.soft:hover{background:#F4F7FA;border-color:#1E3A5F;}
      .bvcc-btn:disabled{opacity:.6;cursor:wait;}
      .bvcc-prev-wrap{border:1px solid #DAE1EA;border-radius:10px;background:#F4F7FA;padding:.55rem;margin:.7rem 0;text-align:center;overflow:hidden;}
      .bvcc-prev-wrap canvas{display:block;margin:0 auto;max-width:100% !important;width:auto !important;max-height:360px;height:auto !important;border-radius:4px;box-shadow:0 4px 16px rgba(15,23,42,.1);background:#fff;}
      .bvcc-seal{display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.73rem;color:#1E3A5F;background:#EEF2F7;padding:.14rem .45rem;border-radius:5px;font-weight:700;word-break:break-all;}
      @media(max-width:520px){
        .bvcc-card{padding:.95rem .95rem;border-radius:12px;}
        .bvcc-acts{grid-template-columns:1fr;}
        .bvcc-prev-wrap canvas{max-height:290px;}
      }
    `;
    document.head.appendChild(st);
  }

  function ensureModal() {
    ensureStyles();
    let bg = document.getElementById("bvcConsentModal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "bvcConsentModal";
      bg.className = "bvcc-bg";
      bg.innerHTML = `<div class="bvcc-card" id="bvcConsentCard" role="dialog" aria-modal="true"></div>`;
      document.body.appendChild(bg);
    }
    return { bg, card: document.getElementById("bvcConsentCard") };
  }

  let _bvccHistPushed = false;
  let _bvccHistIgnore = false;

  function isModalOpen() {
    const bg = document.getElementById("bvcConsentModal");
    return Boolean(bg && bg.classList.contains("open"));
  }

  function pushConsentHist() {
    if (!_bvccHistPushed) {
      try { history.pushState({ bvccModal: true }, ""); _bvccHistPushed = true; } catch (e) {}
    }
  }

  function closeModal(fromPopState) {
    const bg = document.getElementById("bvcConsentModal");
    if (bg) bg.classList.remove("open");
    if (!fromPopState && _bvccHistPushed) {
      _bvccHistPushed = false;
      if (history.state && history.state.bvccModal) {
        _bvccHistIgnore = true;
        try { history.back(); } catch (e) { _bvccHistIgnore = false; }
      }
    } else {
      _bvccHistPushed = false;
    }
  }

  if (!global.__bvccBackBound) {
    global.__bvccBackBound = true;
    global.addEventListener("popstate", function (ev) {
      if (_bvccHistIgnore) { _bvccHistIgnore = false; return; }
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

  function openFullSheet(opts) {
    const { bg, card } = ensureModal();
    const c = getCountry(opts?.jurisdiction);
    const clauses = buildFullClauses(opts);
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">Hoja de Consentimiento Informado · ${esc(c.name)}</span>
          <h3 class="bvcc-h">${esc(opts?.title || "Consentimiento informado para evaluación psicológica")}</h3>
          <p class="bvcc-sub">Versión <strong>${esc(getConsentVersion(c.code))}</strong> · ${esc(c.shortLaw)}</p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      ${clauses.map(cl => `<div class="bvcc-cl"><strong>${esc(cl.title)}</strong><p>${esc(cl.body)}</p></div>`).join("")}
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn" id="bvccOkBtn">Entendido</button>
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    document.getElementById("bvccOkBtn").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };
  }

  /**
   * Mandatory 1-screen consent gate for direct-entry modes (?directo=1 / ?applyHere=1).
   * Resolves true ONLY when participant explicitly checks consent and clicks accept.
   */
  function requireConsentGate(opts) {
    return new Promise(resolve => {
      const { bg, card } = ensureModal();
      const c = getCountry(opts?.jurisdiction);
      const summary = buildShortSummary(opts);
      const clauses = buildFullClauses(opts);
      card.innerHTML = `
        <div class="bvcc-top">
          <div>
            <span class="bvcc-kicker">Consentimiento obligatorio · ${esc(c.name)}</span>
            <h3 class="bvcc-h">${esc(opts?.title || "Antes de comenzar tu evaluación")}</h3>
            <p class="bvcc-sub">${esc(summary)}</p>
          </div>
        </div>
        <details style="margin-bottom:.75rem;border:1px solid #E2E8F0;border-radius:10px;background:#F8FAFC;padding:.55rem .8rem;">
          <summary style="cursor:pointer;font-size:.8rem;font-weight:600;color:#142B47;">Leer hoja completa de consentimiento (${esc(c.shortLaw)})</summary>
          <div style="margin-top:.65rem;">
            ${clauses.map(cl => `<div class="bvcc-cl" style="background:#fff;"><strong>${esc(cl.title)}</strong><p>${esc(cl.body)}</p></div>`).join("")}
          </div>
        </details>
        <label class="bvcc-chk" id="bvccGateLbl">
          <input type="checkbox" id="bvccGateChk">
          <span>He leído la información anterior y <strong>acepto participar voluntariamente</strong> en esta evaluación sin entrega de datos personales identificables.</span>
        </label>
        <div id="bvccGateErr" style="display:none;color:#B91C1C;font-size:.79rem;font-weight:600;margin:-.3rem 0 .6rem;">Debes marcar la casilla de consentimiento informado para iniciar.</div>
        <div class="bvcc-acts">
          <button type="button" class="bvcc-btn" id="bvccGateAccept">Acepto y comenzar</button>
          <button type="button" class="bvcc-btn soft" id="bvccGateCancel" style="flex:0 1 auto;">Cancelar</button>
        </div>
      `;
      bg.classList.add("open");
      pushConsentHist();
      bg.onclick = null; // Must actively choose accept or cancel
      document.getElementById("bvccGateAccept").onclick = () => {
        const chk = document.getElementById("bvccGateChk");
        if (!chk || !chk.checked) {
          document.getElementById("bvccGateLbl")?.classList.add("err");
          const er = document.getElementById("bvccGateErr");
          if (er) er.style.display = "block";
          return;
        }
        closeModal(false);
        resolve({ accepted: true, consent_ver: getConsentVersion(c.code), consent_ts: Math.floor(Date.now() / 1000) });
      };
      document.getElementById("bvccGateCancel").onclick = () => {
        closeModal(false);
        resolve({ accepted: false });
      };
    });
  }

  let _qrLoader = null;
  function loadQrLib() {
    if (typeof global.qrcode === "function") return Promise.resolve(global.qrcode);
    if (_qrLoader) return _qrLoader;
    _qrLoader = new Promise(resolve => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
      s.onload = () => resolve(typeof global.qrcode === "function" ? global.qrcode : null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
    return _qrLoader;
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function fmtUtcDate(ts) {
    if (!ts) return "Sin registros aún";
    const d = new Date(Number(ts) * 1000);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  }

  const BF_PALETTE = {
    navy: "#1E3A5F",
    navyRgb: [30, 58, 95],
    ink: "#1B2430",
    inkRgb: [27, 36, 48],
    muted: "#5C6878",
    mutedRgb: [92, 104, 120],
    soft: "#F4F7FA",
    softRgb: [244, 247, 250],
    line: "#DAE1EA",
    lineRgb: [218, 225, 234],
    teal: "#0F766E",
    tealRgb: [15, 118, 110],
    steel: "#6C94B5",
    dark: "#102033",
    darkRgb: [16, 32, 51],
    okBg: "#EEF6F4",
    okBorder: "#B7DFD4",
    okText: "#0F5132"
  };

  function ensureRoundRect(ctx) {
    if (typeof ctx.roundRect !== "function") {
      ctx.roundRect = function (x, y, w, h, r) {
        const rr = Math.min(Number(r) || 0, w / 2, h / 2);
        this.moveTo(x + rr, y);
        this.arcTo(x + w, y, x + w, y + h, rr);
        this.arcTo(x + w, y + h, x, y + h, rr);
        this.arcTo(x, y + h, x, y, rr);
        this.arcTo(x, y, x + w, y, rr);
        this.closePath();
      };
    }
  }

  /**
   * Draws the exact BIVEC geometric monogram (favicon.svg) on Canvas so every annex shares unmistakable brand DNA.
   */
  function drawBivecMonogram(ctx, x, y, size) {
    ensureRoundRect(ctx);
    const s = size / 32;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = BF_PALETTE.dark;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, 7 * s);
    ctx.fill();

    ctx.strokeStyle = "#FAF9F6";
    ctx.lineWidth = 2.1 * s;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(9.5 * s, 22.5 * s);
    ctx.lineTo(16 * s, 9.5 * s);
    ctx.lineTo(22.5 * s, 22.5 * s);
    ctx.stroke();

    ctx.strokeStyle = BF_PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(12.2 * s, 18.2 * s);
    ctx.lineTo(19.8 * s, 18.2 * s);
    ctx.stroke();

    ctx.fillStyle = BF_PALETTE.teal;
    ctx.beginPath();
    ctx.arc(16 * s, 9.5 * s, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FAF9F6";
    ctx.beginPath();
    ctx.arc(9.5 * s, 22.5 * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = BF_PALETTE.steel;
    ctx.beginPath();
    ctx.arc(22.5 * s, 22.5 * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBivecMonogramPdf(doc, x, y, sizeMm) {
    const s = sizeMm / 32;
    doc.setFillColor(...BF_PALETTE.darkRgb);
    doc.roundedRect(x, y, sizeMm, sizeMm, 7 * s, 7 * s, "F");
    doc.setDrawColor(250, 249, 246);
    doc.setLineWidth(2.1 * s);
    doc.line(x + 9.5 * s, y + 22.5 * s, x + 16 * s, y + 9.5 * s);
    doc.line(x + 16 * s, y + 9.5 * s, x + 22.5 * s, y + 22.5 * s);
    doc.setDrawColor(...BF_PALETTE.tealRgb);
    doc.line(x + 12.2 * s, y + 18.2 * s, x + 19.8 * s, y + 18.2 * s);
    doc.setFillColor(...BF_PALETTE.tealRgb);
    doc.circle(x + 16 * s, y + 9.5 * s, 2.6 * s, "F");
    doc.setFillColor(250, 249, 246);
    doc.circle(x + 9.5 * s, y + 22.5 * s, 2.2 * s, "F");
    doc.setFillColor(108, 148, 181);
    doc.circle(x + 22.5 * s, y + 22.5 * s, 2.2 * s, "F");
  }

  function drawQrCanvas(ctx, qrFactory, url, qrX, qrY, qrSize) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);
    if (qrFactory && url) {
      try {
        const qr = qrFactory(0, "M");
        qr.addData(url);
        qr.make();
        const cnt = qr.getModuleCount();
        const pad = Math.round(qrSize * 0.065);
        const cell = (qrSize - pad * 2) / cnt;
        ctx.fillStyle = BF_PALETTE.ink;
        for (let r = 0; r < cnt; r++) {
          for (let col = 0; col < cnt; col++) {
            if (qr.isDark(r, col)) {
              ctx.fillRect(qrX + pad + col * cell, qrY + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
          }
        }
        return;
      } catch (e) {}
    }
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 18px monospace";
    ctx.fillText("somosbivec.com/v/", qrX + 12, qrY + qrSize / 2);
  }

  function drawQrPdf(doc, qrFactory, url, xMm, yMm, sizeMm) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...BF_PALETTE.lineRgb);
    doc.setLineWidth(0.3);
    doc.rect(xMm, yMm, sizeMm, sizeMm, "FD");
    if (qrFactory && url) {
      try {
        const qr = qrFactory(0, "M");
        qr.addData(url);
        qr.make();
        const cnt = qr.getModuleCount();
        const pad = sizeMm * 0.065;
        const cell = (sizeMm - pad * 2) / cnt;
        doc.setFillColor(...BF_PALETTE.inkRgb);
        for (let r = 0; r < cnt; r++) {
          for (let col = 0; col < cnt; col++) {
            if (qr.isDark(r, col)) {
              doc.rect(xMm + pad + col * cell, yMm + pad + r * cell, cell + 0.04, cell + 0.04, "F");
            }
          }
        }
      } catch (e) {}
    }
  }

  async function ensureJsPdf() {
    const getCtor = () => (global.jspdf && global.jspdf.jsPDF ? global.jspdf.jsPDF : (typeof global.jsPDF === "function" ? global.jsPDF : null));
    let Ctor = getCtor();
    if (!Ctor) {
      try {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
        Ctor = getCtor();
      } catch (e) {}
    }
    return Ctor;
  }

  async function ensureDocxLib() {
    if (global.BivecDocxApa7 && typeof global.BivecDocxApa7.downloadImageAnnexDocx === "function") {
      return global.BivecDocxApa7;
    }
    try {
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "/shared/bivec-docx-apa7.js?v=20261220v2";
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    } catch (e) {}
    return global.BivecDocxApa7 || null;
  }

  function resolveStudyMetrics(opts) {
    const study = opts?.study || {};
    const audit = opts?.consentAudit || {};
    const kpi = opts?.kpi || {};
    const jur = audit.jurisdiction || study.jurisdiction || "INT";
    const c = getCountry(jur);
    const isTpl = Boolean(opts && opts.isTemplate);
    const isIndividual = !isTpl && /^IND-/i.test(String(study.code || ""));
    const brandName = (opts?.clinic || study.institution || "").trim();
    const evalName = (opts?.evaluator || "").trim();
    const instId = study.instrument_id || opts?.instrument_id || "bf-es-1.3";
    const instName = INST_NAMES[instId] || study.instrument_name || instId;
    const purpName = PURPOSE_LABELS[study.purpose] || PURPOSE_LABELS.investigacion;
    const totalN = Number(audit.total_n ?? kpi.total_n ?? opts?.totalN ?? 0);
    const validN = Number(audit.valid_n ?? kpi.valid_n ?? opts?.validN ?? totalN);
    const flaggedN = Number(audit.flagged_n ?? kpi.flagged_n ?? Math.max(0, totalN - validN));
    const consN = Number(audit.consented_n ?? totalN);
    const firstTs = audit.first_response_ts || audit.first_consent_ts || null;
    const lastTs = audit.last_response_ts || audit.last_consent_ts || null;
    const seal = audit.verify_seal || "VERIFICADO-SERVIDOR";
    const verifyUrl = audit.verify_url || (study.code ? `https://api.somosbivec.com/api/verify/${encodeURIComponent(study.code)}` : "https://somosbivec.com/v/");
    const qrVerifyUrl = (!isTpl && study.code)
      ? `https://somosbivec.com/v/?c=${encodeURIComponent(study.code)}${audit.verify_seal ? `&s=${encodeURIComponent(audit.verify_seal)}` : ""}`
      : "https://somosbivec.com/v/";
    const offlineVerifyUrl = audit.offline_verify_url || qrVerifyUrl;
    const datasetSha = audit.dataset_sha256 || "";
    const ceishRef = audit.ceish_ref || study.ceish_ref || "";
    const ethicsContact = audit.ethics_contact || study.ethics_contact || "";
    const firstRecordUtc = isTpl ? `Modelo previo (${new Date().toISOString().slice(0, 10)})` : (firstTs ? fmtUtcDate(firstTs) : (study.created_at ? `Creado ${fmtUtcDate(study.created_at)}` : "Sin registros aún"));
    const lastRecordUtc = isTpl ? "Sin recolección en servidor" : (lastTs ? fmtUtcDate(lastTs) : "Sin registros aún");
    return {
      study, audit, c, jur, isTpl, isIndividual, brandName, evalName, instId, instName, purpName,
      totalN, validN, flaggedN, consN, firstTs, lastTs, firstRecordUtc, lastRecordUtc,
      seal, verifyUrl, qrVerifyUrl, offlineVerifyUrl, datasetSha, ceishRef, ethicsContact
    };
  }

  /**
   * Draws a precision geometric Swiss-style institutional seal (zero clipart, pure vector math)
   * reinforcing authority and authenticity on printed/PNG thesis annexes.
   */
  function drawOfficialSealCanvas(ctx, cx, cy, r, isVerified) {
    ctx.save();
    ctx.translate(cx, cy);
    const ringCol = isVerified ? "#1E3A5F" : "#64748B";
    const accentCol = isVerified ? "#0F766E" : "#64748B";

    // Subtle concentric guilloché rings
    ctx.strokeStyle = ringCol;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, Math.PI * 2); ctx.stroke();

    // 36 precision radial ticks between outer and inner ring
    for (let i = 0; i < 36; i++) {
      const ang = (i * Math.PI * 2) / 36;
      const len = i % 3 === 0 ? 7 : 3.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (r - 9), Math.sin(ang) * (r - 9));
      ctx.lineTo(Math.cos(ang) * (r - 9 - len), Math.sin(ang) * (r - 9 - len));
      ctx.stroke();
    }

    ctx.beginPath(); ctx.arc(0, 0, r - 24, 0, Math.PI * 2); ctx.stroke();

    // Center subtle BIVEC mark & verified check
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = isVerified ? "#EEF6F4" : "#F4F7FA";
    ctx.beginPath(); ctx.arc(0, 0, r - 27, 0, Math.PI * 2); ctx.fill();

    // Crisp vector check + BIVEC label inside seal
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(-5, 6);
    ctx.lineTo(20, -20);
    ctx.stroke();

    ctx.fillStyle = ringCol;
    ctx.font = "800 13px Inter, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BIVEC OPEN LAB", 0, 26);
    ctx.fillStyle = accentCol;
    ctx.font = "700 11.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(isVerified ? "VERIFICADO · 0 PII" : "MODELO PREVIO", 0, 42);
    ctx.restore();
  }

  /**
   * Draws shared Big-Five editorial A4 header + footer on Canvas (1654 x 2339 px @ 200 DPI)
   * Pure white scientific sheet, BIVEC monogram, crisp hairline dividers, ZERO dark-blue AI blocks!
   */
  function drawEditorialSheetChrome(ctx, W, H, cfg) {
    ensureRoundRect(ctx);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp print margin top running bar (matches Big Five PDF 1:1)
    const M = 110;
    drawBivecMonogram(ctx, M, 66, 50);

    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 18.5px Inter, Arial, sans-serif";
    ctx.fillText(cfg.topLeft || "PROTOCOLO ESTANDARIZADO · BIVEC OPEN LAB", M + 66, 87);
    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "500 17px Inter, Arial, sans-serif";
    ctx.fillText("somosbivec.com · Infraestructura abierta de psicometría (0 datos personales)", M + 66, 112);

    // Right side of running bar: Code + Stamp neatly stacked ABOVE hairline (ZERO collision with title!)
    ctx.textAlign = "right";
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 18px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(cfg.topRight || "ANEXO OFICIAL", W - M, 84);
    ctx.textAlign = "left";

    if (cfg.stampText) {
      ctx.font = "700 14.5px Inter, Arial, sans-serif";
      const stW = Math.ceil(ctx.measureText(cfg.stampText).width + 26);
      const stX = W - M - stW;
      const stY = 93;
      ctx.fillStyle = cfg.stampOk ? BF_PALETTE.okBg : BF_PALETTE.soft;
      ctx.strokeStyle = cfg.stampOk ? BF_PALETTE.okBorder : BF_PALETTE.line;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(stX, stY, stW, 30, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = cfg.stampOk ? BF_PALETTE.okText : BF_PALETTE.muted;
      ctx.textAlign = "center";
      ctx.fillText(cfg.stampText, stX + stW / 2, stY + 20.5);
      ctx.textAlign = "left";
    }

    // Crisp hairline divider
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(M, 138);
    ctx.lineTo(W - M, 138);
    ctx.stroke();

    // Main editorial Navy title on pure white paper (full width — NEVER collides with anything!)
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 35px Inter, Arial, sans-serif";
    ctx.fillText(cfg.title, M, 198);

    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "500 21px Inter, Arial, sans-serif";
    ctx.fillText(cfg.subtitle, M, 234);

    // Thick Navy editorial underline under masthead (exact Big Five .rep-banner DNA!)
    ctx.strokeStyle = BF_PALETTE.navy;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(M, 258);
    ctx.lineTo(W - M, 258);
    ctx.stroke();

    // Bottom running footer hairline (exact Big Five footer DNA)
    const footY = H - 96;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(M, footY);
    ctx.lineTo(W - M, footY);
    ctx.stroke();

    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "500 17px Inter, Arial, sans-serif";
    ctx.fillText(cfg.footLeft || `BIVEC Open Lab · somosbivec.com · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`, M, footY + 34);
    ctx.textAlign = "right";
    ctx.fillText("Estándar AERA / APA / NCME · ITC · 0 PII", W - M, footY + 34);
    ctx.textAlign = "left";
  }

  /**
   * Draws a Big-Five-style 2-column filiation box (#F4F7FA, hairline #DAE1EA border)
   */
  function drawFiliationCard(ctx, M, W, y, metaRows) {
    ensureRoundRect(ctx);
    const labelX = M + 28;
    const valX = M + 370;
    const valMaxW = W - M - valX - 28;
    ctx.font = "600 19px Inter, Arial, sans-serif";
    const measured = metaRows.map(r => {
      const vl = wrapLines(ctx, r[1], valMaxW).slice(0, 3);
      return { lbl: r[0], lines: vl.length ? vl : ["—"], bold: Boolean(r[2]) };
    });
    let rowsH = 0;
    measured.forEach(r => { rowsH += (r.lines.length * 25) + 14; });
    const cardH = Math.max(220, rowsH + 38);

    ctx.fillStyle = BF_PALETTE.soft;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(M, y, W - M * 2, cardH, 8);
    ctx.fill();
    ctx.stroke();

    let ry = y + 36;
    measured.forEach((r, i) => {
      if (i > 0) {
        ctx.strokeStyle = "#E6EBF1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(M + 20, ry - 22);
        ctx.lineTo(W - M - 20, ry - 22);
        ctx.stroke();
      }
      ctx.fillStyle = BF_PALETTE.muted;
      ctx.font = "700 18.5px Inter, Arial, sans-serif";
      ctx.fillText(r.lbl, labelX, ry);
      ctx.fillStyle = r.bold ? BF_PALETTE.navy : BF_PALETTE.ink;
      ctx.font = (r.bold ? "700" : "600") + " 19px Inter, Arial, sans-serif";
      r.lines.forEach((ln, idx) => {
        ctx.fillText(ln, valX, ry + idx * 25);
      });
      ry += (r.lines.length * 25) + 14;
    });
    return y + cardH;
  }

  /**
   * ANEXO 1: ANEXO DE CONSENTIMIENTO INFORMADO (Big Five Timeless Editorial A4 Canvas)
   */
  async function renderAnexoCanvas(opts) {
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);
    const clauses = buildFullClauses({
      jurisdiction: m.jur,
      purpose: m.study.purpose,
      instrument_id: m.instId,
      institution: m.brandName,
      ceish_ref: m.ceishRef,
      ethics_contact: m.ethicsContact
    });

    const W = 1654, H = 2339, M = 110;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const docTitle = m.c.code === "ES"
      ? "HOJA DE INFORMACIÓN Y CONSENTIMIENTO INFORMADO"
      : "ANEXO DE CONSENTIMIENTO INFORMADO";

    drawEditorialSheetChrome(ctx, W, H, {
      topLeft: `ANEXO 1 · MARCO ÉTICO (${m.c.name.toUpperCase()})`,
      topRight: m.isTpl ? "MODELO DE ANTEPROYECTO" : `CÓDIGO: ${m.study.code || "ESTUDIO"}`,
      title: docTitle,
      subtitle: `Marco legal: ${m.c.shortLaw} · Arquitectura sin datos personales (0 PII)`,
      stampText: m.isTpl ? "MODELO PREVIO · SIN SELLO" : "REGISTRO VERIFICADO · 0 PII",
      stampOk: !m.isTpl,
      footLeft: `BIVEC Open Lab · somosbivec.com · Versión consentimiento v${getConsentVersion(m.jur)} · Emitido ${new Date().toISOString().slice(0, 10)}`
    });

    const coverageTxt = m.isTpl
      ? `Modelo previo a recolección (aceptación electrónica obligatoria antes del Ítem 1 · v${getConsentVersion(m.jur)})`
      : (m.isIndividual
          ? (m.totalN > 0
              ? `1 de 1 participante confirmó aceptación electrónica previa al Ítem 1 (v${getConsentVersion(m.jur)})`
              : `Pendiente de respuesta del participante (0 de 1 · v${getConsentVersion(m.jur)})`)
          : `${m.consN} de ${m.totalN} participantes aceptaron el consentimiento previo al Ítem 1 (v${getConsentVersion(m.jur)})`);

    const studyRowLbl = m.isTpl ? "Anteproyecto / Estudio" : (m.isIndividual ? "Evaluación individual" : "Estudio grupal");
    const metaRows = [
      [studyRowLbl, m.isTpl ? (m.study.title || "Anteproyecto de investigación") : `${m.study.title || m.study.code || "Estudio"}  (Código: ${m.study.code || "—"})`, true],
      ["Institución / Responsable", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "Por definir"],
      ["Instrumento aplicado", m.instName],
      ["Finalidad y jurisdicción", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`],
      ["Consentimientos registrados", coverageTxt, !m.isTpl],
      ["Fecha del primer registro", m.firstRecordUtc],
      ["Fecha del último registro", m.lastRecordUtc, !m.isTpl]
    ];
    if (m.ceishRef) metaRows.push(["Aprobación ética (CEISH/IRB)", m.ceishRef]);

    let y = drawFiliationCard(ctx, M, W, 282, metaRows) + 42;

    // Section I: Legal Clauses (generous readable editorial typography filling A4 with balanced whitespace)
    const boxY = 1796;
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 23px Inter, Arial, sans-serif";
    ctx.fillText("I. TEXTO DEL CONSENTIMIENTO INFORMADO EXHIBIDO A CADA PARTICIPANTE", M, y);
    y += 16;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(M, y);
    ctx.lineTo(W - M, y);
    ctx.stroke();
    y += 38;

    for (const cl of clauses) {
      ctx.font = "400 21px Inter, Arial, sans-serif";
      const lines = wrapLines(ctx, cl.body, W - M * 2);
      const blockH = 30 + (lines.length * 30) + 26;
      if (y + blockH > boxY - 40) break;
      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "700 22px Inter, Arial, sans-serif";
      ctx.fillText(cl.title, M, y);
      y += 30;
      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = "400 21px Inter, Arial, sans-serif";
      for (const ln of lines) {
        ctx.fillText(ln, M, y);
        y += 30;
      }
      y += 26;
    }

    // Section II: Verification Strip (Big Five editorial left-accent callout + Precision Circular Seal!)
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("II. TRAZABILIDAD Y VERIFICACIÓN PÚBLICA DEL CONSENTIMIENTO", M, boxY - 16);

    ctx.fillStyle = BF_PALETTE.soft;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(M, boxY, W - M * 2, 268, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.fillRect(M, boxY, 7, 268);

    if (m.isTpl) {
      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "700 24px Inter, Arial, sans-serif";
      ctx.fillText("Documento modelo previo a recolección (sin sello de servidor)", M + 36, boxY + 58);
      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = "400 20px Inter, Arial, sans-serif";
      const mLines = wrapLines(
        ctx,
        "Este documento respalda anteproyectos ante comités de ética (CEISH / CIEI / CEI / CEC). No certifica respuestas recolectadas. Al crear tu evaluación real en Mi cuenta (somosbivec.com/app/), el sistema genera automáticamente el Anexo oficial con conteo no editable, fecha del último registro y código QR verificable.",
        W - M * 2 - 260
      );
      let my = boxY + 100;
      mLines.forEach(ln => { ctx.fillText(ln, M + 36, my); my += 29; });
      drawOfficialSealCanvas(ctx, W - M - 115, boxY + 134, 88, false);
    } else {
      const qrSize = 208;
      const qrX = M + 28, qrY = boxY + 30;
      drawQrCanvas(ctx, qrFactory, m.qrVerifyUrl, qrX, qrY, qrSize);

      const tx = qrX + qrSize + 34;
      const textMaxW = (W - M - 225) - tx;
      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "700 23px Inter, Arial, sans-serif";
      ctx.fillText("Verificación pública y criptográfica (0 PII)", tx, boxY + 56);

      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = "400 19px Inter, Arial, sans-serif";
      const vLines = wrapLines(
        ctx,
        "Escanea el código QR con cualquier celular o ingresa el código del estudio en somosbivec.com/v/ para confirmar el conteo real no editable de consentimientos y las fechas exactas de campo.",
        textMaxW
      );
      let vy = boxY + 92;
      vLines.forEach(ln => { ctx.fillText(ln, tx, vy); vy += 27; });

      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "700 19.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(`Código: ${m.study.code || "—"}   ·   Sello: ${m.seal}`, tx, boxY + 206);
      ctx.fillStyle = BF_PALETTE.muted;
      ctx.font = "600 17px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(`Verifica en: somosbivec.com/v/?c=${m.study.code || ""}`, tx, boxY + 238);

      drawOfficialSealCanvas(ctx, W - M - 112, boxY + 134, 88, true);
    }

    // Signature line above running footer
    const sigY = 2164;
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(M, sigY);
    ctx.lineTo(M + 540, sigY);
    ctx.stroke();
    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.fillText(m.evalName ? `Investigador / Responsable: ${m.evalName}` : "Firma del investigador / psicólogo responsable", M, sigY + 28);

    ctx.textAlign = "right";
    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "500 18px Inter, Arial, sans-serif";
    ctx.fillText(`Último registro: ${m.lastRecordUtc}`, W - M, sigY + 28);
    ctx.textAlign = "left";

    return canvas;
  }

  /**
   * True selectable-text Vector PDF for ANEXO 1 (matches Big Five PDF 1:1 + clickable doc.link)
   */
  async function downloadConsentVectorPdf(opts, safeCode) {
    const jsPdfCtor = await ensureJsPdf();
    if (!jsPdfCtor) return false;
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);
    const clauses = buildFullClauses({
      jurisdiction: m.jur,
      purpose: m.study.purpose,
      instrument_id: m.instId,
      institution: m.brandName,
      ceish_ref: m.ceishRef,
      ethics_contact: m.ethicsContact
    });

    const doc = new jsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4" });
    const M = 14, W = 210, CW = W - M * 2;
    drawBivecMonogramPdf(doc, M, 8, 6.2);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text(`ANEXO 1 · MARCO ÉTICO (${m.c.name.toUpperCase()}) · BIVEC OPEN LAB`, M + 8.5, 11.2);
    doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text(m.isTpl ? "MODELO PREVIO" : `CÓDIGO: ${m.study.code || "ESTUDIO"}`, W - M, 11.2, { align: "right" });
    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3); doc.line(M, 15.5, W - M, 15.5);

    let y = 23;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text(m.c.code === "ES" ? "HOJA DE INFORMACIÓN Y CONSENTIMIENTO INFORMADO" : "ANEXO DE CONSENTIMIENTO INFORMADO", M, y);
    y += 5.2;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text(`Marco legal: ${m.c.shortLaw} · Arquitectura sin datos personales (0 PII)`, M, y);
    y += 2.5;
    doc.setDrawColor(...BF_PALETTE.navyRgb); doc.setLineWidth(0.55); doc.line(M, y, W - M, y);
    y += 4.5;

    const covTxt = m.isTpl
      ? `Modelo previo a recolección (aceptación electrónica obligatoria antes del Ítem 1 · v${getConsentVersion(m.jur)})`
      : `${m.consN} de ${m.totalN} participantes confirmaron aceptación electrónica previa al Ítem 1 (v${getConsentVersion(m.jur)})`;
    const meta = [
      ["Estudio / Código:", m.isTpl ? (m.study.title || "Anteproyecto") : `${m.study.title || m.study.code || "Estudio"} (${m.study.code || "—"})`],
      ["Institución / Responsable:", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "Por definir"],
      ["Instrumento aplicado:", m.instName],
      ["Finalidad y jurisdicción:", `${m.purpName} · ${m.c.name}`],
      ["Consentimientos registrados:", covTxt],
      ["Fecha del primer registro:", m.firstRecordUtc],
      ["Fecha del último registro:", m.lastRecordUtc]
    ];
    if (m.ceishRef) meta.push(["Aprobación CEISH / IRB:", m.ceishRef]);

    const metaH = meta.length * 5.8 + 4;
    doc.setFillColor(...BF_PALETTE.softRgb); doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3);
    doc.roundedRect(M, y, CW, metaH, 1.5, 1.5, "FD");
    let my = y + 5.2;
    meta.forEach(([k, v]) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.mutedRgb);
      doc.text(k, M + 3.5, my);
      doc.setFont("helvetica", "normal"); doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(doc.splitTextToSize(String(v), CW - 52)[0] || "", M + 48, my);
      my += 5.8;
    });
    y += metaH + 7;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("I. TEXTO DEL CONSENTIMIENTO INFORMADO EXHIBIDO A CADA PARTICIPANTE", M, y);
    y += 2;
    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.25); doc.line(M, y, W - M, y);
    y += 5;

    const boxY = 232;
    for (const cl of clauses) {
      const lines = doc.splitTextToSize(cl.body, CW);
      const bh = 4.5 + lines.length * 4.1 + 3.2;
      if (y + bh > boxY - 8) break;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.4); doc.setTextColor(...BF_PALETTE.navyRgb);
      doc.text(cl.title, M, y);
      y += 4.3;
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.1); doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(lines, M, y);
      y += lines.length * 4.1 + 3.2;
    }

    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("II. TRAZABILIDAD Y VERIFICACIÓN PÚBLICA DEL CONSENTIMIENTO", M, boxY - 2.5);
    doc.setFillColor(...BF_PALETTE.softRgb); doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3);
    doc.roundedRect(M, boxY, CW, 34, 1.2, 1.2, "FD");
    doc.setFillColor(...BF_PALETTE.navyRgb); doc.rect(M, boxY, 1.2, 34, "F");

    if (m.isTpl) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(...BF_PALETTE.navyRgb);
      doc.text("Documento modelo previo a recolección (sin sello de servidor)", M + 5, boxY + 8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(doc.splitTextToSize("Este modelo respalda anteproyectos ante comités de ética (CEISH / CIEI / CEI). Al crear tu estudio real en somosbivec.com/app/, se emitirá el anexo con conteo no editable, fecha del último registro y QR verificable.", CW - 10), M + 5, boxY + 14);
    } else {
      drawQrPdf(doc, qrFactory, m.qrVerifyUrl, M + 4, boxY + 3.5, 27);
      const tx = M + 35;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(...BF_PALETTE.navyRgb);
      doc.text("Verificación pública y criptográfica (0 PII)", tx, boxY + 8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(doc.splitTextToSize("Escanea el QR o haz clic en el enlace inferior para verificar la existencia del estudio, el conteo no editable de consentimientos y las fechas exactas de campo.", CW - 40), tx, boxY + 13);
      doc.setFont("courier", "bold"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.navyRgb);
      doc.text(`Sello: ${m.seal}`, tx, boxY + 24.5);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(...BF_PALETTE.navyRgb);
      const linkLbl = "Abrir verificador oficial en somosbivec.com/v/ ->";
      doc.text(linkLbl, tx, boxY + 30);
      doc.link(tx, boxY + 26.5, 85, 5.5, { url: m.offlineVerifyUrl || m.verifyUrl });
    }

    // Signature + footer
    doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.25); doc.line(M, 276, M + 68, 276);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text(m.evalName ? `Responsable: ${m.evalName}` : "Firma del investigador responsable", M, 279.8);
    doc.text(`Último registro: ${m.lastRecordUtc}`, W - M, 279.8, { align: "right" });

    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3); doc.line(M, 283, W - M, 283);
    doc.setFontSize(7.2);
    doc.text(`BIVEC Open Lab · somosbivec.com · v${getConsentVersion(m.jur)} · Emitido ${new Date().toISOString().slice(0, 10)}`, M, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC · 0 PII", W - M, 287.5, { align: "right" });

    doc.save(`Anexo1_Consentimiento_Informado_${safeCode}.pdf`);
    return true;
  }

  /**
   * ANEXO 2: CONSTANCIA TÉCNICA DE APLICACIÓN DIGITAL Y VERIFICACIÓN DE DATOS
   * Matches the Big Five report visual identity 1:1 (pure white clinical paper, Navy headers, crisp tables, QR)
   */
  async function renderVerificationAnnexCanvas(opts) {
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);

    const W = 1654, H = 2339, M = 110;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    drawEditorialSheetChrome(ctx, W, H, {
      topLeft: "ANEXO 2 · EVIDENCIA DE APLICACIÓN Y TRAZABILIDAD DE DATOS",
      topRight: `CÓDIGO: ${m.study.code || "ESTUDIO"}`,
      title: "CONSTANCIA TÉCNICA DE APLICACIÓN Y VERIFICACIÓN DE DATOS",
      subtitle: "Registro electrónico de recolección, auditoría psicométrica automática y verificación criptográfica (0 PII)",
      stampText: m.totalN > 0 ? `MUESTRA VERIFICADA · N = ${m.totalN}` : "ESTUDIO ACTIVO · SIN RESPUESTAS",
      stampOk: m.totalN > 0,
      footLeft: `BIVEC Open Lab · somosbivec.com/v/ · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`
    });

    const metaRows = [
      ["Estudio / Investigación", `${m.study.title || m.study.code || "Estudio"}  (Código: ${m.study.code || "—"})`, true],
      ["Institución / Responsable", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "No especificada"],
      ["Instrumento aplicado", m.instName],
      ["Finalidad y jurisdicción", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`]
    ];
    if (m.ceishRef) metaRows.push(["Referencia CEISH / IRB", m.ceishRef]);

    let y = drawFiliationCard(ctx, M, W, 282, metaRows) + 34;

    // 4-Tile Executive KPI Summary Strip (gives immediate academic gravitas & fills A4 harmoniously!)
    const validPct = m.totalN > 0 ? ((m.validN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "—";
    const consPct = m.totalN > 0 ? ((m.consN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "—";
    const lastShortDate = m.lastTs ? new Date(Number(m.lastTs) * 1000).toISOString().slice(0, 10) : "—";
    const kpiTiles = [
      ["PROTOCOLOS RECIBIDOS", String(m.totalN), "Registro íntegro en servidor"],
      ["PROTOCOLOS VÁLIDOS", `${m.validN} (${validPct})`, `${m.flaggedN} marcados para revisión`],
      ["CONSENTIMIENTO PREVIO", `${m.consN} / ${m.totalN}`, `${consPct} previo al Ítem 1`],
      ["CORTE ÚLTIMO REGISTRO", lastShortDate, m.lastTs ? fmtUtcDate(m.lastTs).slice(11) : "Sin registros aún"]
    ];
    const kGap = 18;
    const kW = (W - M * 2 - kGap * 3) / 4;
    const kH = 122;
    kpiTiles.forEach((kt, idx) => {
      const kx = M + idx * (kW + kGap);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = BF_PALETTE.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(kx, y, kW, kH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = idx === 1 ? BF_PALETTE.teal : BF_PALETTE.navy;
      ctx.fillRect(kx, y, kW, 5);

      ctx.fillStyle = BF_PALETTE.muted;
      ctx.font = "700 14px Inter, Arial, sans-serif";
      ctx.fillText(kt[0], kx + 18, y + 32);

      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "800 26px Inter, Arial, sans-serif";
      ctx.fillText(kt[1], kx + 18, y + 73);

      ctx.fillStyle = BF_PALETTE.muted;
      ctx.font = "500 15.5px Inter, Arial, sans-serif";
      ctx.fillText(kt[2], kx + 18, y + 102);
    });
    y += kH + 44;

    // SECTION I: CRONOLOGÍA DE RECOLECCIÓN Y COBERTURA DE MUESTRA (Big Five grid table style!)
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 23px Inter, Arial, sans-serif";
    ctx.fillText("I. CRONOLOGÍA DE RECOLECCIÓN Y AUDITORÍA DE CALIDAD PSICOMÉTRICA", M, y);
    y += 18;

    const tblRows = [
      ["Protocolos totales recibidos (N)", String(m.totalN), "Registro electrónico íntegro en servidor BIVEC"],
      ["Protocolos psicométricamente válidos (n)", `${m.validN}  (${validPct})`, "Superan control de tiempo activo, varianza e ítems"],
      ["Protocolos marcados para revisión / excluidos", String(m.flaggedN), "Velocidad extrema, racha plana (LongString) u omisión"],
      ["Cobertura de consentimiento informado", `${m.consN} / ${m.totalN}  (${consPct})`, `Aceptación electrónica obligatoria previa al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Marca temporal de apertura efectiva de la muestra"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Marca temporal de corte del último protocolo recibido"]
    ];

    const col1W = 500, col2W = 350, col3W = W - M * 2 - col1W - col2W;
    const headH = 56;
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.fillRect(M, y, W - M * 2, headH);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 19px Inter, Arial, sans-serif";
    ctx.fillText("Indicador auditable", M + 20, y + 35);
    ctx.fillText("Registro verificado", M + col1W + 20, y + 35);
    ctx.fillText("Criterio técnico / trazabilidad", M + col1W + col2W + 20, y + 35);
    y += headH;

    tblRows.forEach((r, idx) => {
      const rh = 66;
      ctx.fillStyle = idx % 2 === 1 ? BF_PALETTE.soft : "#FFFFFF";
      ctx.fillRect(M, y, W - M * 2, rh);
      ctx.strokeStyle = BF_PALETTE.line;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(M, y, W - M * 2, rh);

      const isHighlight = idx === 1 || idx === 5;
      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = (isHighlight ? "700" : "600") + " 18.5px Inter, Arial, sans-serif";
      ctx.fillText(r[0], M + 20, y + 40);

      ctx.fillStyle = isHighlight ? BF_PALETTE.navy : BF_PALETTE.ink;
      ctx.font = "700 19px Inter, Arial, sans-serif";
      ctx.fillText(r[1], M + col1W + 20, y + 40);

      ctx.fillStyle = BF_PALETTE.muted;
      ctx.font = "400 17.5px Inter, Arial, sans-serif";
      const noteLines = wrapLines(ctx, r[2], col3W - 32).slice(0, 2);
      if (noteLines.length === 1) {
        ctx.fillText(noteLines[0], M + col1W + col2W + 20, y + 40);
      } else {
        ctx.fillText(noteLines[0], M + col1W + col2W + 20, y + 29);
        ctx.fillText(noteLines[1], M + col1W + col2W + 20, y + 50);
      }
      y += rh;
    });

    y += 46;

    // SECTION II: GARANTÍA DE INTEGRIDAD, PRIVACIDAD Y ALCANCE METODOLÓGICO
    const boxY = 1796;
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 23px Inter, Arial, sans-serif";
    ctx.fillText("II. CONTROLES DE INTEGRIDAD, PRIVACIDAD (0 PII) Y ALCANCE", M, y);
    y += 14;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(M, y);
    ctx.lineTo(W - M, y);
    ctx.stroke();
    y += 34;

    const guarantees = [
      ["Privacidad por diseño (0 datos personales):", "La infraestructura de BIVEC Open Lab no solicita ni almacena nombres civiles, documentos de identidad, correos electrónicos ni direcciones IP asociadas a las respuestas psicométricas."],
      ["Control psicométrico automatizado:", "Cada protocolo es evaluado automáticamente según tiempo activo de respuesta, detección de respuestas repetitivas (LongString), variabilidad intra-sujeto y consistencia interna conforme a estándares AERA / APA / NCME e ITC."],
      ["Alcance de esta constancia:", "Certifica únicamente la existencia digital de la recolección, las marcas temporales del primer y último registro, las métricas agregadas de calidad y la no alteración del certificado desde su emisión. No reemplaza cartas de autorización firmadas por centros anfitriones ni avala de forma clínica la identidad física de los participantes."]
    ];
    guarantees.forEach(([gt, gb]) => {
      ctx.font = "400 19.5px Inter, Arial, sans-serif";
      const glines = wrapLines(ctx, gb, W - M * 2);
      if (y + 28 + glines.length * 27 > boxY - 38) return;
      ctx.fillStyle = BF_PALETTE.navy;
      ctx.font = "700 20.5px Inter, Arial, sans-serif";
      ctx.fillText(gt, M, y);
      y += 28;
      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = "400 19.5px Inter, Arial, sans-serif";
      glines.forEach(ln => { ctx.fillText(ln, M, y); y += 27; });
      y += 20;
    });

    // SECTION III: SELLO CRIPTOGRÁFICO DE VERIFICACIÓN INDEPENDIENTE + CIRCULAR INSTITUTIONAL SEAL
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("III. VERIFICACIÓN CRIPTOGRÁFICA INDEPENDIENTE (TRIBUNALES Y JURADOS)", M, boxY - 16);

    ctx.fillStyle = BF_PALETTE.soft;
    ctx.strokeStyle = BF_PALETTE.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(M, boxY, W - M * 2, 272, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.fillRect(M, boxY, 7, 272);

    const qrSize = 212;
    const qrX = M + 30, qrY = boxY + 30;
    drawQrCanvas(ctx, qrFactory, m.qrVerifyUrl, qrX, qrY, qrSize);

    const tx = qrX + qrSize + 34;
    const textMaxW = (W - M - 225) - tx;
    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 23px Inter, Arial, sans-serif";
    ctx.fillText("Verificación en vivo y firma perpetua ECDSA P-256", tx, boxY + 54);

    ctx.fillStyle = BF_PALETTE.ink;
    ctx.font = "400 18.5px Inter, Arial, sans-serif";
    const vLines = wrapLines(
      ctx,
      "Escanea el código QR desde papel o pantalla para abrir el dossier oficial verificado en somosbivec.com/v/, o comprueba el archivo Excel/CSV bit a bit mediante su huella SHA-256.",
      textMaxW
    );
    let vy = boxY + 88;
    vLines.forEach(ln => { ctx.fillText(ln, tx, vy); vy += 26; });

    ctx.fillStyle = BF_PALETTE.navy;
    ctx.font = "700 19.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(`Código: ${m.study.code || "—"}   ·   Sello: ${m.seal}`, tx, boxY + 186);
    if (m.datasetSha) {
      ctx.fillStyle = BF_PALETTE.ink;
      ctx.font = "600 15.5px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(`SHA-256 base: ${m.datasetSha.slice(0, 38)}...`, tx, boxY + 216);
    }
    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "600 17px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(`Verifica en: somosbivec.com/v/?c=${m.study.code || ""}`, tx, boxY + 246);

    drawOfficialSealCanvas(ctx, W - M - 112, boxY + 136, 88, m.totalN > 0);

    // Signature line
    const sigY = 2164;
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(M, sigY);
    ctx.lineTo(M + 540, sigY);
    ctx.stroke();
    ctx.fillStyle = BF_PALETTE.muted;
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.fillText(m.evalName ? `Investigador / Responsable: ${m.evalName}` : "Firma del investigador / tesista responsable", M, sigY + 28);
    ctx.textAlign = "right";
    ctx.fillText(`Corte último registro: ${m.lastRecordUtc}`, W - M, sigY + 28);
    ctx.textAlign = "left";

    return canvas;
  }

  /**
   * True selectable-text Vector PDF for ANEXO 2 (Big Five editorial line + clickable doc.link)
   */
  async function downloadVerificationVectorPdf(opts, safeCode) {
    const jsPdfCtor = await ensureJsPdf();
    if (!jsPdfCtor) return false;
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);
    const doc = new jsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4" });
    const M = 14, W = 210, CW = W - M * 2;

    drawBivecMonogramPdf(doc, M, 8, 6.2);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.5); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text("ANEXO 2 · EVIDENCIA DE APLICACIÓN Y TRAZABILIDAD DE DATOS · BIVEC OPEN LAB", M + 8.5, 11.2);
    doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text(`CÓDIGO: ${m.study.code || "ESTUDIO"}`, W - M, 11.2, { align: "right" });
    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3); doc.line(M, 15.5, W - M, 15.5);

    let y = 23;
    doc.setFont("helvetica", "bold"); doc.setFontSize(12.2); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("CONSTANCIA TÉCNICA DE APLICACIÓN Y VERIFICACIÓN DE DATOS", M, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.4); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text("Evidencia de recolección digital, auditoría psicométrica automática y verificación criptográfica (0 PII)", M, y);
    y += 2.5;
    doc.setDrawColor(...BF_PALETTE.navyRgb); doc.setLineWidth(0.55); doc.line(M, y, W - M, y);
    y += 5;

    const meta = [
      ["Estudio / Investigación:", `${m.study.title || m.study.code || "Estudio"} (${m.study.code || "—"})`],
      ["Institución / Responsable:", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "No especificada"],
      ["Instrumento aplicado:", m.instName],
      ["Finalidad y jurisdicción:", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`]
    ];
    if (m.ceishRef) meta.push(["Referencia CEISH / IRB:", m.ceishRef]);
    const metaH = meta.length * 5.8 + 4;
    doc.setFillColor(...BF_PALETTE.softRgb); doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3);
    doc.roundedRect(M, y, CW, metaH, 1.5, 1.5, "FD");
    let my = y + 5.2;
    meta.forEach(([k, v]) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.mutedRgb);
      doc.text(k, M + 3.5, my);
      doc.setFont("helvetica", "normal"); doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(doc.splitTextToSize(String(v), CW - 52)[0] || "", M + 48, my);
      my += 5.8;
    });
    y += metaH + 8;

    doc.setFont("helvetica", "bold"); doc.setFontSize(9.4); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("I. CRONOLOGÍA DE RECOLECCIÓN Y AUDITORÍA DE CALIDAD PSICOMÉTRICA", M, y);
    y += 3;

    const validPct = m.totalN > 0 ? ((m.validN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "—";
    const consPct = m.totalN > 0 ? ((m.consN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "—";
    const tblRows = [
      ["Protocolos totales recibidos (N)", String(m.totalN), "Registro íntegro en servidor BIVEC"],
      ["Protocolos psicométricamente válidos (n)", `${m.validN} (${validPct})`, "Superan tiempo activo y consistencia"],
      ["Marcados para revisión / excluidos", String(m.flaggedN), "Velocidad extrema, racha plana u omisión"],
      ["Cobertura de consentimiento informado", `${m.consN} / ${m.totalN} (${consPct})`, `Aceptación previa al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Inicio efectivo de recolección"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Corte del último protocolo recibido"]
    ];

    // Draw clean grid table natively (no plugin dependency)
    const c1 = 62, c2 = 44, c3 = CW - c1 - c2;
    doc.setFillColor(...BF_PALETTE.navyRgb); doc.rect(M, y, CW, 7, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(255, 255, 255);
    doc.text("Indicador auditable", M + 2.5, y + 4.8);
    doc.text("Registro verificado", M + c1 + 2.5, y + 4.8);
    doc.text("Criterio técnico", M + c1 + c2 + 2.5, y + 4.8);
    y += 7;

    tblRows.forEach((r, idx) => {
      const rh = 8;
      if (idx % 2 === 1) { doc.setFillColor(...BF_PALETTE.softRgb); doc.rect(M, y, CW, rh, "F"); }
      doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.25); doc.rect(M, y, CW, rh, "S");
      doc.setFont("helvetica", idx === 1 || idx === 5 ? "bold" : "normal"); doc.setFontSize(7.9);
      doc.setTextColor(...BF_PALETTE.inkRgb);
      doc.text(r[0], M + 2.5, y + 5.2);
      doc.setFont("helvetica", "bold"); doc.setTextColor(...BF_PALETTE.navyRgb);
      doc.text(r[1], M + c1 + 2.5, y + 5.2);
      doc.setFont("helvetica", "normal"); doc.setTextColor(...BF_PALETTE.mutedRgb);
      doc.text(doc.splitTextToSize(r[2], c3 - 4)[0] || "", M + c1 + c2 + 2.5, y + 5.2);
      y += rh;
    });

    y += 10;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.4); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("II. GARANTÍA DE INTEGRIDAD, PRIVACIDAD (0 PII) Y ALCANCE", M, y);
    y += 2;
    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.line(M, y, W - M, y);
    y += 5.5;
    const notes = [
      "1. Privacidad por diseño (0 PII): BIVEC Open Lab no solicita ni almacena nombres civiles, documentos de identidad, correos electrónicos ni IP vinculada a las respuestas.",
      "2. Auditoría automática: cada protocolo se evalúa según tiempo de respuesta, racha idéntica (LongString) y consistencia interna conforme a estándares AERA / APA / NCME e ITC.",
      "3. Alcance metodológico: esta constancia certifica la existencia digital de la recolección, las marcas temporales del primer y último registro y las métricas agregadas de validez; no reemplaza cartas de autorización firmadas por instituciones anfitrionas."
    ];
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(...BF_PALETTE.inkRgb);
    notes.forEach(n => {
      const ls = doc.splitTextToSize(n, CW);
      doc.text(ls, M, y);
      y += ls.length * 4.2 + 3;
    });

    const boxY = 224;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9.2); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("III. VERIFICACIÓN CRIPTOGRÁFICA INDEPENDIENTE", M, boxY - 2.5);
    doc.setFillColor(...BF_PALETTE.softRgb); doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3);
    doc.roundedRect(M, boxY, CW, 40, 1.2, 1.2, "FD");
    doc.setFillColor(...BF_PALETTE.navyRgb); doc.rect(M, boxY, 1.2, 40, "F");

    drawQrPdf(doc, qrFactory, m.qrVerifyUrl, M + 4, boxY + 4, 32);
    const tx = M + 40;
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("Verificación pública y firma perpetua ECDSA P-256", tx, boxY + 8.5);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(...BF_PALETTE.inkRgb);
    doc.text(doc.splitTextToSize("Escanea el código QR o haz clic en el enlace inferior para verificar las cifras y fechas de este estudio de forma independiente y permanente, sin requerir cuenta ni servidor.", CW - 44), tx, boxY + 13.5);
    doc.setFont("courier", "bold"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text(`Sello: ${m.seal}`, tx, boxY + 26.5);
    if (m.datasetSha) {
      doc.setFont("courier", "normal"); doc.setFontSize(7.2); doc.setTextColor(...BF_PALETTE.mutedRgb);
      doc.text(`SHA-256: ${m.datasetSha.slice(0, 48)}...`, tx, boxY + 31);
    }
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...BF_PALETTE.navyRgb);
    doc.text("Abrir verificador criptográfico offline (somosbivec.com/v/) ->", tx, boxY + 36.2);
    doc.link(tx, boxY + 32.5, 105, 5.5, { url: m.offlineVerifyUrl || m.verifyUrl });

    doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.25); doc.line(M, 275, M + 68, 275);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(...BF_PALETTE.mutedRgb);
    doc.text(m.evalName ? `Responsable: ${m.evalName}` : "Firma del investigador / tesista", M, 279);
    doc.text(`Último registro: ${m.lastRecordUtc}`, W - M, 279, { align: "right" });

    doc.setDrawColor(...BF_PALETTE.lineRgb); doc.setLineWidth(0.3); doc.line(M, 283, W - M, 283);
    doc.setFontSize(7.2);
    doc.text(`BIVEC Open Lab · somosbivec.com/v/ · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`, M, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC · 0 PII", W - M, 287.5, { align: "right" });

    doc.save(`Anexo2_Constancia_Aplicacion_${safeCode}.pdf`);
    return true;
  }

  async function openAnexoModal(opts) {
    const { bg, card } = ensureModal();
    const m = resolveStudyMetrics(opts);
    const titleLbl = m.c.code === "ES" ? "Hoja de Información y Consentimiento Informado" : "Anexo de Consentimiento Informado";
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">${m.isTpl ? "Anexo 1 · Modelo de anteproyecto (CEISH / IRB)" : "Anexo 1 · Marco ético " + esc(m.c.name)}</span>
          <h3 class="bvcc-h">${esc(titleLbl)}</h3>
          <p class="bvcc-sub">${m.isTpl ? "Borrador con la línea gráfica editorial BIVEC (sin sello de recolección)." : `Último registro: <strong>${esc(m.lastRecordUtc)}</strong> · Sello: <span class="bvcc-seal">${esc(m.seal)}</span>`}</p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      <div id="bvccPrevWrap" class="bvcc-prev-wrap">
        <div style="padding:2rem 1rem;font-size:.84rem;color:#64748B;">Generando vista previa editorial de alta resolución...</div>
      </div>
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn primary-full" id="bvccDlPng" disabled>Descargar Imagen Oficial (PNG HD)</button>
        <button type="button" class="bvcc-btn soft" id="bvccDlDocx" disabled>Anexo en Word (.docx)</button>
        <button type="button" class="bvcc-btn soft" id="bvccDlPdf" disabled>PDF A4 (texto real)</button>
        ${(!m.isTpl && m.qrVerifyUrl) ? `<a class="bvcc-btn soft primary-full" href="${esc(m.qrVerifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir página de verificación oficial ↗</a>` : ""}
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    try {
      const canvas = await renderAnexoCanvas(opts);
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) {
        wrap.innerHTML = "";
        wrap.appendChild(canvas);
      }
      const safeCode = String(m.study.code || "ESTUDIO").replace(/[^A-Za-z0-9_-]/g, "_");
      const pngBtn = document.getElementById("bvccDlPng");
      const docxBtn = document.getElementById("bvccDlDocx");
      const pdfBtn = document.getElementById("bvccDlPdf");

      if (pngBtn) {
        pngBtn.disabled = false;
        pngBtn.onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `Anexo1_Consentimiento_Informado_${safeCode}.png`;
          a.click();
        };
      }
      if (docxBtn) {
        docxBtn.disabled = false;
        docxBtn.onclick = async () => {
          docxBtn.disabled = true;
          docxBtn.textContent = "Generando Word...";
          try {
            const lib = await ensureDocxLib();
            if (lib && lib.downloadImageAnnexDocx) {
              const targetHref = m.isTpl ? "https://somosbivec.com/herramientas/consentimiento-informado-tesis/" : (m.offlineVerifyUrl || m.verifyUrl);
              lib.downloadImageAnnexDocx({
                filename: `Anexo1_Consentimiento_Informado_${safeCode}.docx`,
                annexHeading: "Anexo 1. " + titleLbl,
                annexSubtitle: `${m.instName} · Marco legal: ${m.c.shortLaw}`,
                pngDataUrl: canvas.toDataURL("image/png"),
                widthPx: canvas.width,
                heightPx: canvas.height,
                verifyUrl: targetHref,
                captionText: m.isTpl
                  ? `Modelo de consentimiento informado adaptado a ${m.c.shortLaw} (0 datos personales), generado en BIVEC Open Lab (${targetHref}).`
                  : `Constancia electrónica de consentimiento informado emitida por BIVEC Open Lab (${m.consN} de ${m.totalN} aceptaciones previas al Ítem 1; último registro: ${m.lastRecordUtc}; sello ${m.seal}). Verificación independiente: ${targetHref}.`,
                toolSlug: "anexo-consentimiento-word"
              });
            }
          } finally {
            docxBtn.disabled = false;
            docxBtn.textContent = "Anexo en Word (.docx)";
          }
        };
      }
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.onclick = async () => {
          pdfBtn.textContent = "Generando PDF...";
          pdfBtn.disabled = true;
          try {
            const ok = await downloadConsentVectorPdf(opts, safeCode);
            if (!ok && pngBtn) pngBtn.click();
          } finally {
            pdfBtn.textContent = "PDF A4 (texto real)";
            pdfBtn.disabled = false;
          }
        };
      }
    } catch (e) {
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) wrap.innerHTML = `<div style="padding:1rem;color:#B91C1C;font-size:.82rem;">No se pudo generar la vista previa: ${esc(e.message || e)}</div>`;
    }
  }

  /**
   * Opens ANEXO 2 Modal: Constancia Técnica de Aplicación Digital y Verificación de Datos
   */
  async function openVerificationAnnexModal(opts) {
    const { bg, card } = ensureModal();
    const m = resolveStudyMetrics(opts);
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">Anexo 2 · Evidencia de aplicación y trazabilidad</span>
          <h3 class="bvcc-h">Constancia Técnica de Aplicación y Verificación de Datos</h3>
          <p class="bvcc-sub">Muestra verificada: <strong>${m.validN} válidos de ${m.totalN}</strong> · Último registro: <strong>${esc(m.lastRecordUtc)}</strong> · Sello: <span class="bvcc-seal">${esc(m.seal)}</span></p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      <div id="bvccPrevWrap" class="bvcc-prev-wrap">
        <div style="padding:2rem 1rem;font-size:.84rem;color:#64748B;">Generando constancia oficial de alta resolución...</div>
      </div>
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn primary-full" id="bvccV2Png" disabled>Descargar Imagen Oficial (PNG HD)</button>
        <button type="button" class="bvcc-btn soft" id="bvccV2Docx" disabled>Anexo en Word (.docx)</button>
        <button type="button" class="bvcc-btn soft" id="bvccV2Pdf" disabled>PDF A4 (texto real)</button>
        <a class="bvcc-btn soft primary-full" href="${esc(m.qrVerifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir página de verificación oficial ↗</a>
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    try {
      const canvas = await renderVerificationAnnexCanvas(opts);
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) {
        wrap.innerHTML = "";
        wrap.appendChild(canvas);
      }
      const safeCode = String(m.study.code || "ESTUDIO").replace(/[^A-Za-z0-9_-]/g, "_");
      const pngBtn = document.getElementById("bvccV2Png");
      const docxBtn = document.getElementById("bvccV2Docx");
      const pdfBtn = document.getElementById("bvccV2Pdf");

      if (pngBtn) {
        pngBtn.disabled = false;
        pngBtn.onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `Anexo2_Constancia_Aplicacion_${safeCode}.png`;
          a.click();
        };
      }
      if (docxBtn) {
        docxBtn.disabled = false;
        docxBtn.onclick = async () => {
          docxBtn.disabled = true;
          docxBtn.textContent = "Generando Word...";
          try {
            const lib = await ensureDocxLib();
            if (lib && lib.downloadImageAnnexDocx) {
              const targetHref = m.offlineVerifyUrl || m.verifyUrl;
              lib.downloadImageAnnexDocx({
                filename: `Anexo2_Constancia_Aplicacion_${safeCode}.docx`,
                annexHeading: "Anexo 2. Constancia Técnica de Aplicación Digital y Verificación de Datos",
                annexSubtitle: `${m.instName} · Estudio ${m.study.code || ""}`,
                pngDataUrl: canvas.toDataURL("image/png"),
                widthPx: canvas.width,
                heightPx: canvas.height,
                verifyUrl: targetHref,
                captionText: `Constancia técnica emitida automáticamente por BIVEC Open Lab (N = ${m.totalN} recibidos, n = ${m.validN} válidos; primer registro: ${m.firstRecordUtc}; último registro: ${m.lastRecordUtc}; sello ${m.seal}). Verificación criptográfica independiente: ${targetHref}.`,
                toolSlug: "anexo-verificacion-word"
              });
            }
          } finally {
            docxBtn.disabled = false;
            docxBtn.textContent = "Anexo en Word (.docx)";
          }
        };
      }
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.onclick = async () => {
          pdfBtn.textContent = "Generando PDF...";
          pdfBtn.disabled = true;
          try {
            const ok = await downloadVerificationVectorPdf(opts, safeCode);
            if (!ok && pngBtn) pngBtn.click();
          } finally {
            pdfBtn.textContent = "PDF A4 (texto real)";
            pdfBtn.disabled = false;
          }
        };
      }
    } catch (e) {
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) wrap.innerHTML = `<div style="padding:1rem;color:#B91C1C;font-size:.82rem;">No se pudo generar la vista previa: ${esc(e.message || e)}</div>`;
    }
  }

  global.BivecConsent = {
    COUNTRIES,
    getCountry,
    getConsentVersion,
    buildShortSummary,
    buildFullClauses,
    openFullSheet,
    requireConsentGate,
    drawBivecMonogram,
    renderAnexoCanvas,
    renderVerificationAnnexCanvas,
    openAnexoModal,
    openVerificationAnnexModal,
    closeModal
  };
})(window);

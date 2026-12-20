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
      .bvcc-bg{position:fixed;inset:0;background:rgba(15,23,42,.56);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:1rem;z-index:9998;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}
      .bvcc-bg.open{display:flex;}
      .bvcc-card{background:#fff;border:1px solid #E2E8F0;border-radius:16px;width:100%;max-width:600px;max-height:90dvh;overflow-y:auto;padding:1.35rem 1.45rem;box-shadow:0 24px 60px rgba(15,23,42,.24);color:#0F172A;text-align:left;}
      .bvcc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:.75rem;margin-bottom:.75rem;}
      .bvcc-kicker{display:inline-flex;align-items:center;gap:.35rem;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#0F766E;background:#ECFDF5;border:1px solid #A7F3D0;padding:.2rem .55rem;border-radius:999px;}
      .bvcc-x{width:32px;height:32px;border-radius:8px;border:1px solid #E2E8F0;background:#fff;color:#475569;font-size:1.15rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}
      .bvcc-x:hover{background:#F8FAFC;color:#0F172A;}
      .bvcc-h{margin:.35rem 0 .25rem;font-size:1.08rem;font-weight:700;letter-spacing:-.015em;color:#0F172A;}
      .bvcc-sub{margin:0 0 .9rem;font-size:.82rem;color:#475569;line-height:1.5;}
      .bvcc-cl{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:.75rem .9rem;margin-bottom:.55rem;}
      .bvcc-cl strong{display:block;font-size:.81rem;color:#142B47;margin-bottom:.2rem;}
      .bvcc-cl p{margin:0;font-size:.79rem;color:#334155;line-height:1.52;}
      .bvcc-chk{display:flex;align-items:flex-start;gap:.58rem;padding:.75rem .85rem;border:1.5px solid #CBD5E1;border-radius:10px;background:#fff;cursor:pointer;margin:.85rem 0;font-size:.83rem;color:#0F172A;line-height:1.45;}
      .bvcc-chk.err{border-color:#DC2626;background:#FEF2F2;}
      .bvcc-chk input{margin-top:.18rem;width:17px;height:17px;accent-color:#142B47;flex-shrink:0;}
      .bvcc-acts{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:.9rem;}
      .bvcc-btn{flex:1 1 170px;min-height:42px;border-radius:10px;border:1px solid #142B47;background:#142B47;color:#fff;font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;padding:.55rem .95rem;display:inline-flex;align-items:center;justify-content:center;gap:.4rem;}
      .bvcc-btn:hover{background:#0D1E33;}
      .bvcc-btn.soft{background:#fff;color:#142B47;border-color:#CBD5E1;}
      .bvcc-btn.soft:hover{background:#F8FAFC;border-color:#142B47;}
      .bvcc-btn:disabled{opacity:.6;cursor:wait;}
      .bvcc-prev-wrap{border:1px solid #E2E8F0;border-radius:12px;background:#F8FAFC;padding:.65rem;margin:.75rem 0;text-align:center;}
      .bvcc-prev-wrap canvas{max-width:100%;height:auto;border-radius:6px;box-shadow:0 4px 16px rgba(15,23,42,.08);background:#fff;}
      .bvcc-seal{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.76rem;color:#142B47;background:#EEF2F7;padding:.2rem .5rem;border-radius:6px;font-weight:700;}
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

  /**
   * Renders an editorial, print-grade A4 high-res Canvas (1654 x 2339 px @ 200 DPI)
   * of the Informed Consent Annex & Cryptographic Verification Certificate.
   */
  async function renderAnexoCanvas(opts) {
    const qrFactory = await loadQrLib();
    const study = opts?.study || {};
    const audit = opts?.consentAudit || {};
    const jur = audit.jurisdiction || study.jurisdiction || "INT";
    const c = getCountry(jur);
    const brandName = (opts?.clinic || study.institution || "").trim();
    const evalName = (opts?.evaluator || "").trim();
    const instName = INST_NAMES[study.instrument_id] || study.instrument_name || study.instrument_id || "Instrumento BIVEC Open Lab";
    const purpName = PURPOSE_LABELS[study.purpose] || PURPOSE_LABELS.investigacion;
    const verifyUrl = audit.verify_url || `https://api.somosbivec.com/api/verify/${encodeURIComponent(study.code || "")}`;
    const seal = audit.verify_seal || "VERIFICADO-SERVIDOR";
    const totalN = Number(audit.total_n ?? opts?.totalN ?? 0);
    const consN = Number(audit.consented_n ?? totalN);
    const clauses = buildFullClauses({
      jurisdiction: jur,
      purpose: study.purpose,
      instrument_id: study.instrument_id,
      institution: brandName,
      ceish_ref: audit.ceish_ref || study.ceish_ref,
      ethics_contact: audit.ethics_contact || study.ethics_contact
    });

    const W = 1654, H = 2339;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Clean white A4 page
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Subtle outer academic border
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    // Top navy institutional banner
    ctx.fillStyle = "#142B47";
    ctx.fillRect(56, 56, W - 112, 186);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText("BIVEC OPEN LAB · CONSTANCIA DE CONSENTIMIENTO INFORMADO", 104, 118);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 40px Inter, Arial, sans-serif";
    ctx.fillText("Anexo de Consentimiento y Trazabilidad Ética", 104, 174);

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "500 23px Inter, Arial, sans-serif";
    ctx.fillText(`Marco legal: ${c.shortLaw}  ·  Arquitectura sin datos personales (0 PII)`, 104, 214);

    // Safe roundRect polyfill for Safari < 15.4 and older Android WebViews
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

    // Verification badge pill on top right (dynamically sized so text NEVER overflows box)
    const isTpl = Boolean(opts && opts.isTemplate);
    const isIndividual = !isTpl && /^IND-/i.test(String(study.code || ""));
    const pillTxt = isTpl ? "MODELO PREVIO · SIN SELLO" : "VERIFICADO POR SERVIDOR";
    ctx.font = "700 20px Inter, Arial, sans-serif";
    const pillW = Math.ceil(ctx.measureText(pillTxt).width + 52);
    const pillH = 50;
    const pillX = W - 104 - pillW;
    const pillY = 86;
    ctx.fillStyle = isTpl ? "#334155" : "#0F766E";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 25);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText(pillTxt, pillX + pillW / 2, pillY + 32);
    ctx.textAlign = "left";

    // Study Summary Card (2-pass dynamic height supporting up to 3 wrapped lines with zero clipping)
    let y = 278;
    const coverageTxt = isTpl
      ? `Modelo previo a recolección (aceptación electrónica obligatoria antes del Ítem 1 · v${getConsentVersion(jur)})`
      : (isIndividual
          ? (totalN > 0
              ? `1 participante confirmó aceptación electrónica previa al Ítem 1 (Versión ${getConsentVersion(jur)})`
              : `Pendiente de respuesta del participante (0 de 1 · Versión ${getConsentVersion(jur)})`)
          : `${consN} de ${totalN} participantes aceptaron el consentimiento previo al Ítem 1 (Versión ${getConsentVersion(jur)})`);
    const studyRowLbl = isTpl ? "Anteproyecto / Estudio" : (isIndividual ? "Evaluación individual" : "Estudio grupal");
    const metaRows = [
      [studyRowLbl, isTpl ? (study.title || "Anteproyecto de investigación") : `${study.title || study.code || "Estudio"}  (Código: ${study.code || "—"})`],
      ["Institución / Responsable", [brandName, evalName].filter(Boolean).join(" · ") || "Por definir"],
      ["Instrumento aplicado", instName],
      ["Finalidad y ámbito", purpName],
      ["Jurisdicción y norma", c.fullLaw],
      ["Consentimientos registrados", coverageTxt],
      ["Ventana temporal (UTC)", isTpl ? `Modelo generado el ${new Date().toISOString().slice(0, 10)} (sin recolección en servidor)` : (audit.first_consent_ts ? `${fmtUtcDate(audit.first_consent_ts)}  —  ${fmtUtcDate(audit.last_consent_ts)}` : `Evaluación creada el ${fmtUtcDate(study.created_at)}`)]
    ];
    if (audit.ceish_ref || study.ceish_ref) {
      metaRows.push(["Aprobación ética (CEISH/IRB)", audit.ceish_ref || study.ceish_ref]);
    }
    const labelX = 136;
    const valX = 486;
    const valMaxW = W - valX - 136;
    ctx.font = "600 20px Inter, Arial, sans-serif";
    const measuredRows = metaRows.map(r => {
      const vl = wrapLines(ctx, r[1], valMaxW).slice(0, 3);
      return { lbl: r[0], lines: vl.length ? vl : ["—"] };
    });
    let totalRowsH = 0;
    measuredRows.forEach(r => { totalRowsH += (r.lines.length * 26) + 18; });
    const cardH = Math.max(330, totalRowsH + 54);

    ctx.fillStyle = "#F8FAFC";
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(104, y, W - 208, cardH, 16);
    ctx.fill();
    ctx.stroke();

    let ry = y + 44;
    measuredRows.forEach(r => {
      ctx.fillStyle = "#64748B";
      ctx.font = "700 20px Inter, Arial, sans-serif";
      ctx.fillText(r.lbl, labelX, ry);
      ctx.fillStyle = "#0F172A";
      ctx.font = "600 20px Inter, Arial, sans-serif";
      r.lines.forEach((ln, idx) => {
        ctx.fillText(ln, valX, ry + idx * 26);
      });
      ry += (r.lines.length * 26) + 18;
    });

    y = y + cardH + 40;

    // Legal clauses section (strictly clipped BEFORE verification footer box)
    const boxY = 1860;
    ctx.fillStyle = "#142B47";
    ctx.font = "700 27px Inter, Arial, sans-serif";
    ctx.fillText("Texto del Consentimiento Informado exhibido a cada participante", 104, y);
    y += 16;
    ctx.strokeStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(104, y);
    ctx.lineTo(W - 104, y);
    ctx.stroke();
    y += 34;

    for (const cl of clauses) {
      ctx.font = "400 20px Inter, Arial, sans-serif";
      const lines = wrapLines(ctx, cl.body, W - 208);
      const blockH = 28 + (lines.length * 27) + 16;
      if (y + blockH > boxY - 28) break;
      ctx.fillStyle = "#142B47";
      ctx.font = "700 22px Inter, Arial, sans-serif";
      ctx.fillText(cl.title, 104, y);
      y += 28;
      ctx.fillStyle = "#334155";
      ctx.font = "400 20px Inter, Arial, sans-serif";
      for (const ln of lines) {
        ctx.fillText(ln, 104, y);
        y += 27;
      }
      y += 16;
    }

    // Bottom Verification / Anti-Fraud Notice Box
    ctx.fillStyle = "#F1F5F9";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(104, boxY, W - 208, 250, 16);
    ctx.fill();
    ctx.stroke();

    if (isTpl) {
      ctx.fillStyle = "#142B47";
      ctx.font = "700 25px Inter, Arial, sans-serif";
      ctx.fillText("Documento modelo previo a recolección (sin sello de servidor)", 140, boxY + 58);
      ctx.fillStyle = "#334155";
      ctx.font = "400 21px Inter, Arial, sans-serif";
      const mLines = wrapLines(
        ctx,
        "Este documento sirve como anexo editable de anteproyecto para comités de ética (CEISH / IRB). No certifica respuestas recolectadas. Al crear tu evaluación real en Mi cuenta (somosbivec.com/app/), el sistema generará automáticamente el Anexo Verificador oficial con conteo no editable de consentimientos aceptados y código QR verificable en servidor.",
        W - 280
      );
      let my = boxY + 100;
      mLines.forEach(ln => { ctx.fillText(ln, 140, my); my += 30; });
    } else {
      const qrSize = 196;
      const qrX = 132, qrY = boxY + 27;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(qrX, qrY, qrSize, qrSize);
      if (qrFactory) {
        try {
          const qr = qrFactory(0, "M");
          qr.addData(verifyUrl);
          qr.make();
          const cnt = qr.getModuleCount();
          const pad = 12;
          const cell = (qrSize - pad * 2) / cnt;
          ctx.fillStyle = "#0F172A";
          for (let r = 0; r < cnt; r++) {
            for (let col = 0; col < cnt; col++) {
              if (qr.isDark(r, col)) {
                ctx.fillRect(qrX + pad + col * cell, qrY + pad + r * cell, Math.ceil(cell), Math.ceil(cell));
              }
            }
          }
        } catch (e) {}
      } else {
        ctx.fillStyle = "#142B47";
        ctx.font = "700 18px monospace";
        ctx.fillText("QR OFFLINE", qrX + 34, qrY + 105);
      }

      const tx = qrX + qrSize + 36;
      ctx.fillStyle = "#142B47";
      ctx.font = "700 25px Inter, Arial, sans-serif";
      ctx.fillText("Verificación criptográfica pública (HMAC-SHA256 · 0 PII)", tx, boxY + 56);

      ctx.fillStyle = "#334155";
      ctx.font = "400 20px Inter, Arial, sans-serif";
      const vLines = wrapLines(ctx, "Escanea el código QR o abre el enlace para confirmar en vivo en el servidor de BIVEC Open Lab que esta evaluación existe, la cantidad real de consentimientos aceptados (no editable) y el marco normativo aplicado, sin exponer identidad de ningún participante.", W - tx - 130);
      let vy = boxY + 92;
      vLines.forEach(ln => { ctx.fillText(ln, tx, vy); vy += 27; });

      ctx.fillStyle = "#0F172A";
      ctx.font = "700 21px monospace";
      ctx.fillText(`Sello: ${seal}`, tx, boxY + 194);
      ctx.fillStyle = "#475569";
      ctx.font = "500 17px monospace";
      ctx.fillText(verifyUrl.slice(0, 84), tx, boxY + 224);
    }

    // Signature line + date at bottom
    const sigY = 2195;
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(104, sigY);
    ctx.lineTo(660, sigY);
    ctx.stroke();
    ctx.fillStyle = "#475569";
    ctx.font = "600 19px Inter, Arial, sans-serif";
    ctx.fillText(evalName ? `Responsable: ${evalName}` : "Firma del investigador / psicólogo responsable", 104, sigY + 28);

    ctx.textAlign = "right";
    ctx.fillStyle = "#64748B";
    ctx.font = "500 19px Inter, Arial, sans-serif";
    ctx.fillText(`Emitido el ${new Date().toISOString().slice(0, 10)} · somosbivec.com`, W - 104, sigY + 28);
    ctx.textAlign = "left";

    return canvas;
  }

  async function openAnexoModal(opts) {
    const { bg, card } = ensureModal();
    const study = opts?.study || {};
    const audit = opts?.consentAudit || {};
    const seal = audit.verify_seal || "";
    const verifyUrl = audit.verify_url || "";
    const c = getCountry(audit.jurisdiction || study.jurisdiction || "INT");

    const isTplModal = Boolean(opts && opts.isTemplate);
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">${isTplModal ? "Modelo editable para anteproyecto (CEISH / IRB)" : "Anexo verificador oficial · " + esc(c.name)}</span>
          <h3 class="bvcc-h">Anexo de Consentimiento Informado</h3>
          <p class="bvcc-sub">${isTplModal ? "Borrador personalizado sin sello de recolección. Para obtener conteo real y QR verificable, crea tu evaluación en Mi cuenta." : `Conteo automático no editable del servidor. Sello: <span class="bvcc-seal">${esc(seal || "SERVIDOR")}</span>`}</p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      <div id="bvccPrevWrap" class="bvcc-prev-wrap">
        <div style="padding:2rem 1rem;font-size:.84rem;color:#64748B;">Generando vista previa de alta resolución...</div>
      </div>
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn" id="bvccDlPdf" disabled>Descargar Anexo PDF (A4)</button>
        <button type="button" class="bvcc-btn soft" id="bvccDlPng" disabled>Descargar Imagen PNG (HD)</button>
        ${(!isTplModal && verifyUrl) ? `<a class="bvcc-btn soft" href="${esc(verifyUrl)}" target="_blank" rel="noopener noreferrer" style="flex:0 1 auto;text-decoration:none;">Verificar QR ↗</a>` : ""}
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
        canvas.style.maxHeight = "370px";
        canvas.style.width = "auto";
        wrap.appendChild(canvas);
      }
      const safeCode = String(study.code || "ESTUDIO").replace(/[^A-Za-z0-9_-]/g, "_");
      const pdfBtn = document.getElementById("bvccDlPdf");
      const pngBtn = document.getElementById("bvccDlPng");
      if (pngBtn) {
        pngBtn.disabled = false;
        pngBtn.onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `Anexo_Consentimiento_${safeCode}.png`;
          a.click();
        };
      }
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.onclick = async () => {
          const getCtor = () => (global.jspdf && global.jspdf.jsPDF ? global.jspdf.jsPDF : (typeof global.jsPDF === "function" ? global.jsPDF : null));
          let jsPdfCtor = getCtor();
          if (!jsPdfCtor) {
            pdfBtn.textContent = "Preparando PDF...";
            pdfBtn.disabled = true;
            try {
              await new Promise((resolve, reject) => {
                const s = document.createElement("script");
                s.src = "https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";
                s.onload = resolve;
                s.onerror = reject;
                document.head.appendChild(s);
              });
              jsPdfCtor = getCtor();
            } catch (e) {}
            pdfBtn.textContent = "Descargar Anexo PDF (A4)";
            pdfBtn.disabled = false;
          }
          if (!jsPdfCtor) {
            if (pngBtn) pngBtn.click();
            return;
          }
          const doc = new jsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4" });
          doc.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, 210, 297, undefined, "FAST");
          doc.save(`Anexo_Consentimiento_${safeCode}.pdf`);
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
    renderAnexoCanvas,
    openAnexoModal,
    closeModal
  };
})(window);

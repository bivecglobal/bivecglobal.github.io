/**
 * BIVEC Open Lab: Single Source of Truth for 22 Pan-Hispanic Jurisdictions, Informed Consent,
 * Mandatory Gate & Swiss Editorial Annexes (PNG HD + Word .docx + Vector PDF A4)
 * Pure Typographic Wordmark (BIVEC | OPEN LAB: zero tentative icon) · 4-Mode & 2-Test Battery Aware · 0 PII
 */
(function (global) {
  if (global.BivecConsent && global.BivecConsent.__v === "2026.12.20-swiss22") return;

  const COUNTRIES = {
    AR: {
      code: "AR", name: "Argentina", committeeAcronym: "CEI",
      shortLaw: "Ley N.° 25.326 y Res. MSAL 1480/2011",
      fullLaw: "Ley N.° 25.326 de Protección de Datos Personales y Guía para Investigaciones con Seres Humanos (Res. MSAL 1480/2011).",
      rights: "Participación voluntaria, secreto estadístico, retiro libre en cualquier momento y derechos de acceso, rectificación y supresión ante el responsable.",
      crisis: "Línea Nacional de Salud Mental (Ministerio de Salud): 0800-999-0091 (24 horas) · Asistencia al Suicida (CAS Buenos Aires / Nacional): 135 (CABA/GBA) · 0800-345-1435 (todo el país) (24 horas) · Emergencias: 911 / 107"
    },
    BO: {
      code: "BO", name: "Bolivia", committeeAcronym: "CNB / CEI",
      shortLaw: "CPE Art. 130 (Privacidad) y lineamientos CNB",
      fullLaw: "Constitución Política del Estado (Art. 130, Acción de Protección de Privacidad) y lineamientos éticos del Comité Nacional de Bioética (CNB).",
      rights: "Participación libre y confidencial, retiro sin consecuencias y resguardo estricto de los datos anonimizados ante el responsable.",
      crisis: "Familia Segura (UNICEF): 800 11 3040 (todos los días, 06:00 a 24:00) · Emergencias: 110 / 911"
    },
    CL: {
      code: "CL", name: "Chile", committeeAcronym: "CEC",
      shortLaw: "Ley N.° 19.628, reforma Ley N.° 21.719 (vig. oct. 2027) y Ley N.° 20.120",
      fullLaw: "Ley N.° 19.628 vigente, reforma de la Ley N.° 21.719 (vigencia diferida al 15 oct. 2027 por Ley N.° 21.855) y Ley N.° 20.120 sobre investigación científica en el ser humano.",
      rights: "Consentimiento libre e informado, revocación sin consecuencias y derechos de acceso, rectificación, supresión y oposición sobre su registro anónimo.",
      crisis: "Prevención del Suicidio (MINSAL): *4141 (24 horas, solo desde celulares) · Emergencias: 131"
    },
    CO: {
      code: "CO", name: "Colombia", committeeAcronym: "CEI",
      shortLaw: "Ley Estatutaria 1581 de 2012 y Res. 8430 de 1993",
      fullLaw: "Ley Estatutaria 1581 de 2012 (Protección de Datos Personales), Decreto 1377 de 2013 y Resolución 8430 de 1993 del Ministerio de Salud (investigación sin riesgo).",
      rights: "Participación voluntaria, revocatoria en cualquier instante y garantía de Hábeas Data sobre el registro anonimizado ante el responsable.",
      crisis: "Línea nacional de salud mental (MinSalud): 106 (24 horas) · Emergencias: 123"
    },
    CR: {
      code: "CR", name: "Costa Rica", committeeAcronym: "CEC / CONIS",
      shortLaw: "Ley N.° 8968 y Ley N.° 9234 (Inv. Biomédica)",
      fullLaw: "Ley N.° 8968 de Protección frente al Tratamiento de Datos Personales (PRODHAB) y Ley N.° 9234 Reguladora de Investigación Biomédica (CEC / CONIS).",
      rights: "Participación voluntaria, retiro libre en cualquier momento y derechos de acceso, corrección y eliminación sobre tu registro.",
      crisis: "Aquí Estoy (Colegio de Psicología): 800-273-7869 (horario limitado; las fuentes no coinciden) · Emergencias: 911"
    },
    CU: {
      code: "CU", name: "Cuba", committeeAcronym: "CEI",
      shortLaw: "Ley N.° 149/2022 y lineamientos CEI",
      fullLaw: "Ley N.° 149/2022 de Protección de Datos Personales (Art. 97 Constitución) y lineamientos de Comités de Ética de la Investigación (CEI).",
      rights: "Participación voluntaria, retiro sin perjuicio y derechos de acceso, rectificación y cancelación sobre el registro anonimizado.",
      crisis: "Línea Confidencial: 103 (horario actual sin confirmar) · Emergencias: 104"
    },
    DO: {
      code: "DO", name: "República Dominicana", committeeAcronym: "CONABIOS / CEI",
      shortLaw: "Ley N.° 172-13 y lineamientos CONABIOS",
      fullLaw: "Ley N.° 172-13 sobre Protección Integral de los Datos Personales y lineamientos éticos de CONABIOS / comités institucionales.",
      rights: "Participación libre, confidencialidad y derechos de acceso, corrección y borrado sobre tu código anónimo.",
      crisis: "Cuida tu Salud Mental (Ministerio de Salud): 811 (antes 809-200-1400) (horario sin confirmar) · Emergencias: 911"
    },
    EC: {
      code: "EC", name: "Ecuador", committeeAcronym: "CEISH",
      shortLaw: "LOPDP Ecuador (2021) y lineamientos CEISH-MSP",
      fullLaw: "Ley Orgánica de Protección de Datos Personales del Ecuador (R.O. Supl. 459, 2021) y normativa MSP de Comités de Ética de Investigación en Seres Humanos (CEISH).",
      rights: "Participación voluntaria, retiro libre y derechos de acceso, corrección y eliminación sobre tu código anónimo ante el responsable.",
      crisis: "Línea de salud mental (MSP): 171 opción 6 (07:00 a 20:00 según el MSP; fuera de ese horario no está confirmado) · Emergencias: 911"
    },
    ES: {
      code: "ES", name: "España", committeeAcronym: "CEI / CEIm",
      shortLaw: "RGPD (UE 2016/679), LOPDGDD (LO 3/2018) y Ley 14/2007",
      fullLaw: "Reglamento General de Protección de Datos (UE 2016/679), Ley Orgánica 3/2018 (LOPDGDD) y Ley 14/2007 de Investigación Biomédica.",
      rights: "Consentimiento libre, retiro en cualquier momento y derechos de acceso, rectificación, borrado, limitación y oposición.",
      crisis: "Atención a la conducta suicida (Ministerio de Sanidad): 024 (24 horas) · Emergencias: 112"
    },
    GQ: {
      code: "GQ", name: "Guinea Ecuatorial", committeeAcronym: "CEI",
      shortLaw: "Ley Núm. 1/2016 (Datos Personales) y Helsinki / CIOMS",
      fullLaw: "Ley Núm. 1/2016 sobre Protección de Datos Personales de Guinea Ecuatorial y principios éticos internacionales de Helsinki y CIOMS/OMS.",
      rights: "Participación voluntaria, confidencialidad sin datos personales identificables y retiro libre en cualquier momento.",
      crisis: "Emergencias: 112 / 115"
    },
    GT: {
      code: "GT", name: "Guatemala", committeeAcronym: "CEI",
      shortLaw: "Decreto N.° 57-2008 (LAIP) y lineamientos CEI",
      fullLaw: "Decreto N.° 57-2008 (Ley de Acceso a la Información Pública, Art. 9 sobre datos sensibles y hábeas data) y lineamientos éticos CEI / Helsinki.",
      rights: "Participación voluntaria, confidencialidad de datos sensibles, retiro sin consecuencias y resguardo del registro anonimizado.",
      crisis: "Apoyo psicológico ALMA (FUNDEGUA): 1582 (lunes a viernes, 07:00 a 19:00) · Emergencias: 110 / 122 / 123"
    },
    HN: {
      code: "HN", name: "Honduras", committeeAcronym: "CEIB / CEI",
      shortLaw: "Constitución Arts. 76/182, Decreto N.° 170-2006 y CEIB",
      fullLaw: "Constitución de la República (Arts. 76 y 182, Hábeas Data), Decreto N.° 170-2006 (LTAIP Arts. 23–25) y lineamientos éticos CEIB / Helsinki.",
      rights: "Participación voluntaria, retiro libre y garantía de Hábeas Data y confidencialidad sobre el registro anonimizado.",
      crisis: "Teléfono de la Esperanza: 150 (lunes a viernes, 08:00 a 20:00) · Emergencias: 911"
    },
    MX: {
      code: "MX", name: "México", committeeAcronym: "CEI",
      shortLaw: "LFPDPPP / LGPDPPSO (DOF 2025 · SABG) y Regl. LGS",
      fullLaw: "Nueva LFPDPPP y LGPDPPSO (DOF 20 mar. 2025 · autoridad SABG) y Reglamento de la Ley General de Salud en Materia de Investigación.",
      rights: "Participación voluntaria, retiro sin perjuicio y derechos ARCO (Acceso, Rectificación, Cancelación y Oposición) sobre su código anónimo.",
      crisis: "Línea de la Vida (CONASAMA): 800 911 2000 (24 horas) · Emergencias: 911"
    },
    NI: {
      code: "NI", name: "Nicaragua", committeeAcronym: "CEIS / CEI",
      shortLaw: "Ley N.° 787 y lineamientos CEIS-MINSA",
      fullLaw: "Ley N.° 787 de Protección de Datos Personales (Decreto N.° 36-2012) y directrices éticas CEIS-MINSA / Declaración de Helsinki.",
      rights: "Participación libre, confidencialidad y derechos de acceso, rectificación y cancelación ante el responsable del estudio.",
      crisis: "Emergencias: 128 / 118"
    },
    PA: {
      code: "PA", name: "Panamá", committeeAcronym: "CNBI / CBI",
      shortLaw: "Ley N.° 81 de 2019 y Ley N.° 84 de 2019",
      fullLaw: "Ley N.° 81 de 2019 sobre Protección de Datos Personales (ANTAI) y Ley N.° 84 de 2019 sobre Investigación para la Salud (CNBI / CBI).",
      rights: "Participación voluntaria, retiro sin consecuencias y derechos ARCO sobre su registro anonimizado ante el responsable.",
      crisis: "Tu Vida Importa (MIDES): 147 (24 horas) · Emergencias: 911"
    },
    PE: {
      code: "PE", name: "Perú", committeeAcronym: "CIEI",
      shortLaw: "Ley N.° 29733 (D.S. 016-2024-JUS) y lineamientos CIEI",
      fullLaw: "Ley N.° 29733 de Protección de Datos Personales, su Reglamento D.S. N.° 016-2024-JUS (ANPD) y directrices de Comités Institucionales de Ética (CIEI).",
      rights: "Participación libre y confidencial, retiro sin penalización y derechos de acceso, corrección y cancelación sobre tu código anónimo.",
      crisis: "Salud mental (MINSA): 113 opción 5 (24 horas) · Emergencias: 106 / 911"
    },
    PR: {
      code: "PR", name: "Puerto Rico", committeeAcronym: "IRB",
      shortLaw: "Leyes 11-2005 / 39-2012, HIPAA y Common Rule (IRB)",
      fullLaw: "Leyes Núm. 11-2005 y 39-2012, estándares federales HIPAA (45 CFR 160/164) cuando aplique y Common Rule (45 CFR 46 · IRB).",
      rights: "Participación voluntaria, retiro en cualquier momento sin penalidad y protección estricta de privacidad sin identificadores personales.",
      crisis: "Línea PAS (ASSMCA): 988 o 1-800-981-0023 (24 horas) · Emergencias: 911"
    },
    PY: {
      code: "PY", name: "Paraguay", committeeAcronym: "CEI",
      shortLaw: "Ley N.° 7.593/2025, Constitución Art. 135 y CEI",
      fullLaw: "Ley N.° 7.593/2025 de Protección de Datos Personales (vacatio legis hasta nov. 2027), Constitución Art. 135 (Hábeas Data) y lineamientos CEI.",
      rights: "Participación voluntaria, confidencialidad, retiro sin perjuicio y garantía de Hábeas Data sobre su registro anonimizado.",
      crisis: "Línea de crisis (Ministerio de Salud): 155 (24 horas) · Emergencias: 911"
    },
    SV: {
      code: "SV", name: "El Salvador", committeeAcronym: "CNEIS / CEIS",
      shortLaw: "Ley de Protección de Datos (D.L. 144/2024) y CNEIS",
      fullLaw: "Ley para la Protección de Datos Personales (Decreto Legislativo N.° 144, nov. 2024 · ACE) y lineamientos éticos del CNEIS / CEIS.",
      rights: "Participación libre y voluntaria, retiro en cualquier momento y derechos de acceso, rectificación y supresión sobre el registro anónimo.",
      crisis: "ISSS Te Escucha: 7071-1302 (24 horas) · Emergencias: 911 / 132"
    },
    US: {
      code: "US", name: "Estados Unidos (Español)", committeeAcronym: "IRB",
      shortLaw: "HIPAA (45 CFR 160/164) y Common Rule (45 CFR 46 · IRB)",
      fullLaw: "Normativa federal aplicable (HIPAA 45 CFR 160/164 en salud y Common Rule 45 CFR 46 · IRB), leyes estatales vigentes y minimización sin datos personales.",
      rights: "Participación completamente voluntaria, retiro libre sin consecuencias y confidencialidad estricta sin captura de identidad civil.",
      crisis: "Línea de Prevención del Suicidio y Crisis: 988, opción 2 (24 horas; también SMS «AYUDA» al 988) · Emergencias: 911"
    },
    UY: {
      code: "UY", name: "Uruguay", committeeAcronym: "CEI / CNEI",
      shortLaw: "Ley N.° 18.331 y Decreto N.° 158/019",
      fullLaw: "Ley N.° 18.331 de Protección de Datos Personales y Hábeas Data (URCDP) y Decreto N.° 158/019 sobre Investigación en Seres Humanos.",
      rights: "Participación voluntaria, retiro libre y derechos de acceso, rectificación, inclusión y supresión sobre el registro anonimizado.",
      crisis: "Línea Vida (ASSE): 0800 0767 o *0767 (24 horas) · Emergencias: 911"
    },
    VE: {
      code: "VE", name: "Venezuela", committeeAcronym: "Comité de Bioética",
      shortLaw: "Constitución (CRBV) Arts. 28/60 y Comité de Bioética",
      fullLaw: "Constitución de la República Bolivariana de Venezuela (Arts. 28 y 60, Hábeas Data e intimidad) y lineamientos de Comités de Bioética / Helsinki.",
      rights: "Participación libre y voluntaria, retiro sin perjuicio y resguardo estricto de la confidencialidad sin datos personales identificables.",
      crisis: "LAPSI (Federación de Psicólogos): 0212-416-3116 / 0424-290-7338 (viernes a domingo, 08:00 a 20:00) · Emergencias: 911"
    },
    INT: {
      code: "INT", name: "Internacional / Multi-país", committeeAcronym: "Comité de Ética / IRB",
      shortLaw: "Declaración de Helsinki, CIOMS/OMS e ITC",
      fullLaw: "Declaración de Helsinki de la Asociación Médica Mundial, Pautas Éticas Internacionales CIOMS/OMS y Directrices de la International Test Commission (ITC).",
      rights: "Participación libre y voluntaria, confidencialidad estricta sin captura de identidad civil y derecho a interrumpir o retirar el registro anónimo.",
      crisis: "Emergencias de tu país o directorio findahelpline.com"
    }
  };

  // Alphabetical Spanish-speaking list (22) + INT at end (ZERO Ecuador bias!)
  const COUNTRY_ORDER = [
    "AR", "BO", "CL", "CO", "CR", "CU", "EC", "SV", "ES", "US",
    "GT", "GQ", "HN", "MX", "NI", "PA", "PY", "PE", "PR", "DO", "UY", "VE"
  ];

  const TZ_TO_ISO = {
    "America/Argentina/Buenos_Aires": "AR", "America/Buenos_Aires": "AR", "America/Cordoba": "AR", "America/Mendoza": "AR",
    "America/La_Paz": "BO",
    "America/Santiago": "CL", "America/Punta_Arenas": "CL", "Pacific/Easter": "CL",
    "America/Bogota": "CO",
    "America/Costa_Rica": "CR",
    "America/Havana": "CU",
    "America/Santo_Domingo": "DO",
    "America/Guayaquil": "EC", "Pacific/Galapagos": "EC",
    "Europe/Madrid": "ES", "Atlantic/Canary": "ES", "Africa/Ceuta": "ES",
    "Africa/Malabo": "GQ",
    "America/Guatemala": "GT",
    "America/Tegucigalpa": "HN",
    "America/Mexico_City": "MX", "America/Monterrey": "MX", "America/Tijuana": "MX", "America/Merida": "MX", "America/Cancun": "MX", "America/Chihuahua": "MX", "America/Hermosillo": "MX", "America/Mazatlan": "MX", "America/Ciudad_Juarez": "MX", "America/Matamoros": "MX",
    "America/Managua": "NI",
    "America/Panama": "PA",
    "America/Lima": "PE",
    "America/Puerto_Rico": "PR",
    "America/Asuncion": "PY",
    "America/El_Salvador": "SV",
    "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US", "America/Detroit": "US", "America/Indiana/Indianapolis": "US",
    "America/Montevideo": "UY",
    "America/Caracas": "VE"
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
    "phq9-es-1.0": "Cuestionario de Salud del Paciente: Depresión (PHQ-9)",
    "gad7-es-1.0": "Escala de Trastorno de Ansiedad Generalizada (GAD-7)",
    "phq8-gad7-es-1.0": "Tamizaje Poblacional de Depresión y Ansiedad (PHQ-8 + GAD-7)",
    "onet-mini-ip-es-1.0": "Perfil de Intereses Vocacionales de Holland en Español (O*NET® Mini-IP · 30 ítems)",
    "bivec-ip30-beta-2.0": "Banco Exploratorio de Intereses Vocacionales (BIVEC-IP-30 v2.0-beta · Fase de calibración)",
    "cbi-19-es-1.0": "Cuestionario de Burnout de Copenhague en Español (CBI-19 · Desgaste Personal, Laboral y por Clientes)",
    "nom035-g1-mx-1.0": "NOM-035-STPS-2018 · Guía de Referencia I (Acontecimientos Traumáticos Severos · 20 ítems)",
    "nom035-g2-mx-1.0": "NOM-035-STPS-2018 · Guía de Referencia II (Factores de Riesgo Psicosocial · 46 ítems)",
    "nom035-g3-mx-1.0": "NOM-035-STPS-2018 · Guía de Referencia III (Riesgo Psicosocial y Entorno Organizacional · 72 ítems)",
    "mdt-rps-58-ec-1.0": "Cuestionario Oficial de Evaluación de Riesgo Psicosocial MDT-58 (Ecuador · D.E. 255 / SUT)"
  };

  const SHORT_INST_NAMES = {
    "bf-es-1.3": "Big Five (BF-ES · 120 ítems)",
    "phq-gad-es-1.0": "PHQ-9 + GAD-7 (Depresión y Ansiedad)",
    "phq9-es-1.0": "PHQ-9 (Depresión)",
    "gad7-es-1.0": "GAD-7 (Ansiedad)",
    "phq8-gad7-es-1.0": "PHQ-8 + GAD-7 (Poblacional)",
    "onet-mini-ip-es-1.0": "Orientación Vocacional (Holland · 30 ítems)",
    "bivec-ip30-beta-2.0": "Vocacional BIVEC-IP-30 (Beta)",
    "cbi-19-es-1.0": "Burnout Laboral (CBI-19 · 19 ítems)",
    "nom035-g1-mx-1.0": "NOM-035 Guía I (ATS · 20 ítems)",
    "nom035-g2-mx-1.0": "NOM-035 Guía II (46 ítems)",
    "nom035-g3-mx-1.0": "NOM-035 Guía III (72 ítems)",
    "mdt-rps-58-ec-1.0": "Riesgo Psicosocial MDT-58 (Ecuador)"
  };

  const SWISS = {
    inkDeep: "#102033", inkDeepRgb: [16, 32, 51],
    navy: "#1E3A5F", navyRgb: [30, 58, 95],
    body: "#1B2430", bodyRgb: [27, 36, 48],
    slate: "#475569", slateRgb: [71, 85, 105],
    micro: "#64748B", microRgb: [100, 116, 139],
    sealOk: "#0F5132", sealOkRgb: [15, 81, 50],
    sealAccent: "#0F766E", sealAccentRgb: [15, 118, 110],
    sealDraft: "#475569", sealDraftRgb: [71, 85, 105],
    ruleStrong: "#CBD5E1", ruleStrongRgb: [203, 213, 225],
    ruleSoft: "#E2E8F0", ruleSoftRgb: [226, 232, 240],
    paperTint: "#F8FAFC", paperTintRgb: [248, 250, 252]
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

  function detectBrowserJurisdiction() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz && TZ_TO_ISO[tz] && COUNTRIES[TZ_TO_ISO[tz]]) return TZ_TO_ISO[tz];
      if (tz.startsWith("America/Argentina/")) return "AR";
    } catch (e) {}
    try {
      const langs = Array.isArray(navigator.languages) ? navigator.languages : [navigator.language || ""];
      for (const l of langs) {
        const m = String(l || "").match(/[-_]([A-Za-z]{2})(?:[-_]|$)/);
        if (m) {
          const iso = m[1].toUpperCase();
          if (COUNTRIES[iso] && iso !== "INT") return iso;
        }
      }
    } catch (e) {}
    return null;
  }

  let _geoCachePromise = null;
  let _geoIsoCache = null;
  function fetchGeoJurisdiction() {
    if (_geoCachePromise) return _geoCachePromise;
    _geoCachePromise = fetch("https://api.somosbivec.com/api/geo")
      .then(r => r.ok ? r.json() : {})
      .then(d => {
        const iso = String(d?.country_iso || "").trim().toUpperCase().slice(0, 2);
        _geoIsoCache = (iso && COUNTRIES[iso] && iso !== "INT") ? iso : null;
        return _geoIsoCache;
      })
      .catch(() => null);
    return _geoCachePromise;
  }

  // Synchronous deterministic resolver (NEVER returns a Promise object to sync callers!)
  function resolveDefaultJurisdiction(workspaceDefault) {
    const ws = String(workspaceDefault || "").trim().toUpperCase().slice(0, 3);
    if (ws && COUNTRIES[ws]) return ws;
    try {
      const saved = String(localStorage.getItem("bivec:jurisdiction") || "").trim().toUpperCase().slice(0, 3);
      if (saved && COUNTRIES[saved]) return saved;
    } catch (e) {}
    if (_geoIsoCache && COUNTRIES[_geoIsoCache]) return _geoIsoCache;
    const browserIso = detectBrowserJurisdiction();
    if (browserIso) return browserIso;
    return "INT";
  }

  async function resolveDefaultJurisdictionAsync(workspaceDefault) {
    const ws = String(workspaceDefault || "").trim().toUpperCase().slice(0, 3);
    if (ws && COUNTRIES[ws]) return ws;
    try {
      const saved = String(localStorage.getItem("bivec:jurisdiction") || "").trim().toUpperCase().slice(0, 3);
      if (saved && COUNTRIES[saved]) return saved;
    } catch (e) {}
    const edgeIso = await fetchGeoJurisdiction();
    if (edgeIso) return edgeIso;
    const browserIso = detectBrowserJurisdiction();
    if (browserIso) return browserIso;
    return "INT";
  }

  // Backward & forward compatible: accepts (el, {selected, includeLawHint}) OR (el, "PE", {includeLaw})
  function populateJurisdictionSelect(selectEl, optsOrSelected, extraOpts) {
    if (!selectEl) return;
    let opts = {};
    if (typeof optsOrSelected === "string") {
      opts = Object.assign({}, extraOpts || {}, { selected: optsOrSelected });
    } else if (optsOrSelected && typeof optsOrSelected === "object") {
      opts = optsOrSelected;
    }
    const rawSel = String(opts.selected || "INT").trim().toUpperCase();
    const selected = COUNTRIES[rawSel] ? rawSel : "INT";
    const includeHint = (opts.includeLawHint !== false) && (opts.includeLaw !== false);
    const frag = document.createDocumentFragment();
    const g1 = document.createElement("optgroup");
    g1.label = "Países hispanohablantes (21)";
    COUNTRY_ORDER.forEach(code => {
      const c = COUNTRIES[code];
      const o = document.createElement("option");
      o.value = c.code;
      o.textContent = includeHint ? `${c.name}: ${c.shortLaw}` : c.name;
      if (c.code === selected) o.selected = true;
      g1.appendChild(o);
    });
    const g2 = document.createElement("optgroup");
    g2.label = "Estudios multi-país u otros";
    const oInt = document.createElement("option");
    oInt.value = "INT";
    oInt.textContent = includeHint ? `${COUNTRIES.INT.name}: ${COUNTRIES.INT.shortLaw}` : COUNTRIES.INT.name;
    if (selected === "INT" || !COUNTRIES[selected]) oInt.selected = true;
    g2.appendChild(oInt);
    frag.appendChild(g1);
    frag.appendChild(g2);
    selectEl.innerHTML = "";
    selectEl.appendChild(frag);
  }

  function getCrisisHelpline(code) {
    const c = getCountry(code);
    return { iso: c.code, country: c.name, line: c.crisis };
  }

  function formatInstrumentLabel(instId, partnerInstId, isStage2) {
    const n1 = INST_NAMES[instId] || instId || "Instrumento estandarizado BIVEC";
    if (!partnerInstId) return n1;
    const s1 = SHORT_INST_NAMES[isStage2 ? partnerInstId : instId] || (isStage2 ? partnerInstId : instId);
    const s2 = SHORT_INST_NAMES[isStage2 ? instId : partnerInstId] || (isStage2 ? instId : partnerInstId);
    return `Batería combinada (2 etapas): ${s1} + ${s2}`;
  }

  function buildShortSummary(opts) {
    const isMinorCtx = (opts?.purpose === "educacion" || opts?.purpose === "educativo");
    const instTxt = opts?.institution ? ` (${opts.institution})` : "";
    const batBit = opts?.partner_instrument_id ? " Responderás 2 cuestionarios cortos seguidos." : "";
    const minorBit = isMinorCtx ? " Si eres menor de edad, se requiere autorización de tu madre, padre o representante legal." : "";
    return `Tus respuestas son anónimas${instTxt}. Tu empresa, colegio o universidad nunca verá tu nombre ni qué marcaste (no pedimos nombre, documento ni correo). Puedes dejar de responder en cualquier momento.${batBit}${minorBit}`;
  }

  function buildFullClauses(opts) {
    const c = getCountry(opts?.jurisdiction);
    const partnerInst = opts?.partner_instrument_id || "";
    const instName = formatInstrumentLabel(opts?.instrument_id, partnerInst, Boolean(opts?.is_stage2));
    const purpLabel = PURPOSE_LABELS[opts?.purpose] || PURPOSE_LABELS.general;
    const isMinorCtx = (opts?.purpose === "educacion" || opts?.purpose === "educativo");
    const isClinical = Boolean(
      opts?.is_clinical ||
      /^phq|^gad/i.test(opts?.instrument_id || "") ||
      /^phq|^gad/i.test(partnerInst)
    );
    const clauses = [
      {
        title: "Finalidad y alcance",
        body: `Esta evaluación usa ${instName} con fines de ${purpLabel.toLowerCase()}${opts?.institution ? ` (${opts.institution})` : ""}. Sus resultados sirven como apoyo orientativo y no reemplazan una consulta ni un diagnóstico profesional.`
      },
      {
        title: "Privacidad (sin datos personales)",
        body: "BIVEC Open Lab no pide ni guarda tu nombre completo, documento de identidad, correo electrónico ni dirección IP junto a tus respuestas. Si el estudio usa un código anónimo, solo el profesional evaluador conoce a quién corresponde."
      },
      {
        title: `Marco legal (${c.name})`,
        body: `El tratamiento de respuestas anónimas cumple con: ${c.fullLaw} Derechos garantizados: ${c.rights}`
      },
      {
        title: "Participación libre y retiro",
        body: "Participar es totalmente voluntario. Puedes detenerte o cerrar la ventana antes de terminar sin ninguna consecuencia académica, clínica, laboral ni personal."
      }
    ];
    const isCorpSst = /^nom035|^mdt/i.test(opts?.instrument_id || "");
    if (!isCorpSst) {
      clauses.push({
        title: "Aporte anónimo a baremos abiertos",
        body: "Al aceptar este consentimiento y realizar la evaluación (si tienes 18 años o más), tus puntajes numéricos y país podrán sumarse de forma completamente anónima, sin nombre, correo ni dirección IP, a los baremos abiertos y estudios estadísticos de BIVEC. Nunca incluimos respuestas de menores de edad ni evaluaciones laborales, y puedes excluir tu respuesta antes de ver tus resultados si lo prefieres."
      });
    }
    if (isMinorCtx) {
      clauses.push({
        title: "Ámbito educativo y menores",
        body: "Si el participante es menor de edad conforme a la ley vigente, esta aplicación presupone la autorización previa del padre, madre o representante legal junto con el asentimiento informado del estudiante."
      });
    }
    if (isClinical) {
      clauses.push({
        title: "Seguridad clínica y apoyo",
        body: `Ante malestar intenso o pensamientos de autolesión, acude a ayuda profesional inmediata (${c.crisis}). Esta herramienta no brinda atención de urgencias en tiempo real.`
      });
    }
    if (opts?.ceish_ref || opts?.ethics_contact) {
      const bits = [];
      if (opts.ceish_ref) bits.push(`Referencia de aprobación ética (${c.committeeAcronym}): ${opts.ceish_ref}.`);
      if (opts.ethics_contact) bits.push(`Contacto del responsable o comité: ${opts.ethics_contact}.`);
      clauses.push({
        title: `Trazabilidad (${c.committeeAcronym})`,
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
      .bvcc-bg{position:fixed;inset:0;background:rgba(16,32,51,.60);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:12px;z-index:9998;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overflow-x:hidden;}
      .bvcc-bg.open{display:flex;}
      .bvcc-card{background:#fff;border:1px solid #CBD5E1;border-radius:10px;width:100%;max-width:650px;max-height:92dvh;overflow-y:auto;overflow-x:hidden;padding:1.15rem 1.25rem;box-shadow:0 24px 60px rgba(16,32,51,.26);color:#1B2430;text-align:left;}
      .bvcc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:.65rem;margin-bottom:.75rem;padding-bottom:.65rem;border-bottom:1px solid #E2E8F0;}
      .bvcc-top>div{min-width:0;flex:1;}
      .bvcc-kicker{display:block;font-size:.69rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#0F766E;margin-bottom:.25rem;line-height:1.3;}
      .bvcc-x{width:34px;height:34px;border-radius:6px;border:1px solid #CBD5E1;background:#fff;color:#475569;font-size:1.15rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}
      .bvcc-x:hover{background:#F8FAFC;color:#102033;}
      .bvcc-h{margin:0 0 .28rem;font-size:1.05rem;font-weight:700;letter-spacing:-.015em;color:#102033;line-height:1.25;word-break:break-word;}
      .bvcc-sub{margin:0;font-size:.8rem;color:#475569;line-height:1.5;word-break:break-word;}
      .bvcc-cl{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:.75rem .9rem;margin-bottom:.55rem;}
      .bvcc-cl strong{display:block;font-size:.81rem;color:#102033;margin-bottom:.2rem;}
      .bvcc-cl p{margin:0;font-size:.79rem;color:#334155;line-height:1.52;}
      .bvcc-chk{display:flex;align-items:flex-start;gap:.58rem;padding:.75rem .85rem;border:1.5px solid #CBD5E1;border-radius:8px;background:#fff;cursor:pointer;margin:.85rem 0;font-size:.83rem;color:#1B2430;line-height:1.45;}
      .bvcc-chk.err{border-color:#DC2626;background:#FEF2F2;}
      .bvcc-chk input{margin-top:.18rem;width:17px;height:17px;accent-color:#102033;flex-shrink:0;}
      .bvcc-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.85rem;width:100%;}
      .bvcc-btn{width:100%;min-height:42px;border-radius:6px;border:1px solid #102033;background:#102033;color:#fff;font:inherit;font-size:.82rem;font-weight:600;cursor:pointer;padding:.55rem .8rem;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;text-align:center;line-height:1.25;text-decoration:none;}
      .bvcc-btn.primary-full{grid-column:1 / -1;min-height:44px;font-size:.86rem;}
      .bvcc-btn:hover{background:#1E3A5F;border-color:#1E3A5F;}
      .bvcc-btn.soft{background:#fff;color:#102033;border-color:#CBD5E1;}
      .bvcc-btn.soft:hover{background:#F8FAFC;border-color:#102033;}
      .bvcc-btn:disabled{opacity:.6;cursor:wait;}
      .bvcc-prev-wrap{border:1px solid #CBD5E1;border-radius:6px;background:#F1F5F9;padding:.6rem;margin:.7rem 0;text-align:center;overflow:hidden;}
      .bvcc-prev-wrap canvas{display:block;margin:0 auto;max-width:100% !important;width:auto !important;max-height:375px;height:auto !important;box-shadow:0 4px 16px rgba(16,32,51,.12);background:#fff;}
      .bvcc-seal{display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.73rem;color:#102033;background:#F8FAFC;border:1px solid #CBD5E1;padding:.1rem .4rem;border-radius:3px;font-weight:700;word-break:break-all;}
      @media(max-width:520px){
        .bvcc-card{padding:.95rem;border-radius:8px;}
        .bvcc-acts{grid-template-columns:1fr;}
        .bvcc-prev-wrap canvas{max-height:295px;}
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

  let _pendingGateResolve = null;

  function closeModal(fromPopState) {
    const bg = document.getElementById("bvcConsentModal");
    if (bg) bg.classList.remove("open");
    if (_pendingGateResolve) {
      const fn = _pendingGateResolve;
      _pendingGateResolve = null;
      fn({ accepted: false });
    }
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
      if (global.BivecVisor && global.BivecVisor.abierto()) return;
      if (_bvccHistIgnore) {
        _bvccHistIgnore = false;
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

  function openFullSheet(opts) {
    const { bg, card } = ensureModal();
    const c = getCountry(opts?.jurisdiction);
    const clauses = buildFullClauses(opts);
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">Consentimiento Informado · ${esc(c.name)}</span>
          <h3 class="bvcc-h">${esc(opts?.title || "Hoja de información para la evaluación")}</h3>
          <p class="bvcc-sub">Versión <strong>${esc(getConsentVersion(c.code))}</strong> · ${esc(c.shortLaw)}</p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      ${clauses.map((cl, i) => `<div class="bvcc-cl"><strong>${i + 1}. ${esc(cl.title)}</strong><p>${esc(cl.body)}</p></div>`).join("")}
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn primary-full" id="bvccOkBtn">Entendido</button>
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    document.getElementById("bvccOkBtn").onclick = () => closeModal(false);
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };
  }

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
        <details style="margin-bottom:.75rem;border:1px solid #CBD5E1;border-radius:6px;background:#F8FAFC;padding:.55rem .8rem;">
          <summary style="cursor:pointer;font-size:.8rem;font-weight:600;color:#102033;">Leer hoja completa de consentimiento (${esc(c.shortLaw)})</summary>
          <div style="margin-top:.65rem;">
            ${clauses.map((cl, i) => `<div class="bvcc-cl" style="background:#fff;"><strong>${i + 1}. ${esc(cl.title)}</strong><p>${esc(cl.body)}</p></div>`).join("")}
          </div>
        </details>
        <label class="bvcc-chk" id="bvccGateLbl">
          <input type="checkbox" id="bvccGateChk">
          <span>Entiendo que mis respuestas son anónimas y <strong>acepto participar de forma voluntaria</strong>.</span>
        </label>
        <div id="bvccGateErr" style="display:none;color:#991B1B;font-size:.79rem;font-weight:600;margin:-.3rem 0 .6rem;">Marca la casilla para comenzar.</div>
        <div class="bvcc-acts">
          <button type="button" class="bvcc-btn" id="bvccGateAccept">Acepto y comenzar</button>
          <button type="button" class="bvcc-btn soft" id="bvccGateCancel">Cancelar</button>
        </div>
      `;
      _pendingGateResolve = resolve;
      bg.classList.add("open");
      pushConsentHist();
      bg.onclick = null;
      document.getElementById("bvccGateAccept").onclick = () => {
        const chk = document.getElementById("bvccGateChk");
        if (!chk || !chk.checked) {
          document.getElementById("bvccGateLbl")?.classList.add("err");
          const er = document.getElementById("bvccGateErr");
          if (er) er.style.display = "block";
          return;
        }
        const fn = _pendingGateResolve;
        _pendingGateResolve = null;
        closeModal(false);
        if (fn) fn({ accepted: true, consent_ver: getConsentVersion(c.code), consent_ts: Math.floor(Date.now() / 1000) });
      };
      document.getElementById("bvccGateCancel").onclick = () => {
        closeModal(false);
      };
    });
  }

  let _qrLoader = null;
  function loadQrLib() {
    if (typeof global.qrcode === "function") return Promise.resolve(global.qrcode);
    if (_qrLoader) return _qrLoader;
    _qrLoader = new Promise(resolve => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.integrity = "sha384-lQXOAyZwHXE55JFyrOMB7nY2Wv+m5ZWNtJcHrd1rceRQXAYNLak8ukN5TjBTcIwz"; s.crossOrigin = "anonymous";
      s.onload = () => resolve(typeof global.qrcode === "function" ? global.qrcode : null);
      s.onerror = () => { _qrLoader = null; try { s.remove(); } catch (e) {} resolve(null); };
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

  /* Universal optical tracking helper for crisp Swiss uppercase typography across all browsers */
  function measureTracked(ctx, text, trackingPx) {
    const str = String(text || "");
    if (!trackingPx || str.length <= 1) return ctx.measureText(str).width;
    let w = 0;
    for (let i = 0; i < str.length; i++) {
      w += ctx.measureText(str[i]).width + (i < str.length - 1 ? trackingPx : 0);
    }
    return w;
  }

  function drawTrackedText(ctx, text, x, y, trackingPx, align) {
    const str = String(text || "");
    if (!trackingPx) {
      const prev = ctx.textAlign;
      if (align) ctx.textAlign = align;
      ctx.fillText(str, x, y);
      ctx.textAlign = prev;
      return;
    }
    const totalW = measureTracked(ctx, str, trackingPx);
    let cx = x;
    if (align === "center") cx = x - totalW / 2;
    else if (align === "right") cx = x - totalW;
    const prev = ctx.textAlign;
    ctx.textAlign = "left";
    for (let i = 0; i < str.length; i++) {
      ctx.fillText(str[i], cx, y);
      cx += ctx.measureText(str[i]).width + trackingPx;
    }
    ctx.textAlign = prev;
  }

  function fmtUtcDate(ts) {
    if (!ts) return "Sin registros aún";
    const d = new Date(Number(ts) * 1000);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  }

  function drawQrCanvas(ctx, qrFactory, url, qrX, qrY, qrSize) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.strokeStyle = SWISS.ruleStrong;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(qrX, qrY, qrSize, qrSize);
    if (qrFactory && url) {
      try {
        const qr = qrFactory(0, "M");
        qr.addData(url);
        qr.make();
        const cnt = qr.getModuleCount();
        const pad = Math.round(qrSize * 0.07);
        const cell = (qrSize - pad * 2) / cnt;
        ctx.fillStyle = SWISS.inkDeep;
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
    ctx.fillStyle = SWISS.navy;
    ctx.font = "700 16px monospace";
    ctx.fillText("somosbivec.com/v/", qrX + 12, qrY + qrSize / 2);
  }

  function drawQrPdf(doc, qrFactory, url, xMm, yMm, sizeMm) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...SWISS.ruleStrongRgb);
    doc.setLineWidth(0.28);
    doc.rect(xMm, yMm, sizeMm, sizeMm, "FD");
    if (qrFactory && url) {
      try {
        const qr = qrFactory(0, "M");
        qr.addData(url);
        qr.make();
        const cnt = qr.getModuleCount();
        const pad = sizeMm * 0.07;
        const cell = (sizeMm - pad * 2) / cnt;
        doc.setFillColor(...SWISS.inkDeepRgb);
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
          s.src = "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"; s.integrity = "sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3"; s.crossOrigin = "anonymous";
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
        s.src = "/shared/bivec-docx-apa7.js?v=20261231v476";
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
    const bat = opts?.battery || audit.battery_audit || null;
    const jur = audit.jurisdiction || study.jurisdiction || "INT";
    const c = getCountry(jur);
    const isTpl = Boolean(opts && opts.isTemplate);
    const isIndividual = !isTpl && /^IND-/i.test(String(study.code || ""));
    const brandName = (opts?.clinic || study.institution || "").trim();
    const evalName = (opts?.evaluator || "").trim();
    const instId = study.instrument_id || opts?.instrument_id || "bf-es-1.3";
    const partnerInstId = bat?.partner_instrument_id || study.next_instrument_id || "";
    const isStage2 = bat?.role === "stage2";
    const instName = formatInstrumentLabel(instId, partnerInstId, isStage2);
    const purpName = PURPOSE_LABELS[study.purpose] || PURPOSE_LABELS.investigacion;
    const totalN = Number(audit.total_n ?? kpi.total_n ?? opts?.totalN ?? 0);
    const validN = Number(audit.valid_n ?? kpi.valid_n ?? opts?.validN ?? totalN);
    const flaggedN = Number(audit.flagged_n ?? kpi.flagged_n ?? Math.max(0, totalN - validN));
    const consN = Number(audit.consented_n ?? totalN);
    const parseAnyTs = (v) => {
      if (v === null || v === undefined || v === "") return null;
      if (typeof v === "number" && Number.isFinite(v) && v > 0) return v > 1e12 ? Math.floor(v / 1000) : Math.floor(v);
      const s = String(v).trim();
      if (/^\d{9,13}$/.test(s)) { const n = Number(s); return n > 1e12 ? Math.floor(n / 1000) : n; }
      const ms = Date.parse(s);
      return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
    };
    const firstTs = parseAnyTs(audit.first_response_ts ?? audit.first_response_utc ?? audit.first_consent_ts ?? audit.first_consent_utc);
    const lastTs = parseAnyTs(audit.last_response_ts ?? audit.last_response_utc ?? audit.last_consent_ts ?? audit.last_consent_utc);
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
    const lastShortDate = lastTs ? new Date(Number(lastTs) * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

    let coverageTxt = "";
    if (isTpl) {
      coverageTxt = `Modelo previo a recolección (aceptación electrónica obligatoria antes del Ítem 1 · v${getConsentVersion(jur)})`;
    } else if (isIndividual) {
      if (totalN === 0) coverageTxt = `Pendiente de aceptación del evaluado (0 de 1 · v${getConsentVersion(jur)})`;
      else if (totalN === 1) coverageTxt = `Confirmado electrónicamente por el evaluado antes del Ítem 1 (1 de 1 · v${getConsentVersion(jur)})`;
      else coverageTxt = `Confirmado en ${consN} de ${totalN} sesiones registradas (T1–T${totalN} · v${getConsentVersion(jur)})`;
    } else {
      coverageTxt = `${consN} de ${totalN} participantes confirmaron aceptación previa al Ítem 1 (v${getConsentVersion(jur)})`;
    }

    return {
      study, audit, bat, c, jur, isTpl, isIndividual, brandName, evalName,
      instId, partnerInstId, isStage2, instName, purpName,
      totalN, validN, flaggedN, consN, firstTs, lastTs, firstRecordUtc, lastRecordUtc, lastShortDate,
      coverageTxt, seal, verifyUrl, qrVerifyUrl, offlineVerifyUrl, datasetSha, ceishRef, ethicsContact
    };
  }

  /**
   * PURE TYPOGRAPHIC SWISS WORDMARK: `BIVEC | OPEN LAB` (ZERO tentative icon!)
   */
  function drawTypographicWordmarkCanvas(ctx, x, y) {
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "800 28px Inter, Arial, sans-serif";
    ctx.fillText("BIVEC", x, y);
    const bw = ctx.measureText("BIVEC").width;

    ctx.fillStyle = SWISS.ruleStrong;
    ctx.fillRect(x + bw + 16, y - 24, 2, 28);

    ctx.fillStyle = SWISS.slate;
    ctx.font = "600 18px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "OPEN LAB", x + bw + 34, y - 1, 3.2, "left");
  }

  function drawTypographicWordmarkPdf(doc, xMm, yMm) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("BIVEC", xMm, yMm);
    const bw = doc.getTextWidth("BIVEC");
    doc.setDrawColor(...SWISS.ruleStrongRgb);
    doc.setLineWidth(0.35);
    doc.line(xMm + bw + 2.2, yMm - 3.6, xMm + bw + 2.2, yMm + 0.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...SWISS.slateRgb);
    doc.text("OPEN LAB", xMm + bw + 4.4, yMm - 0.3, { charSpace: 0.75 });
  }

  /**
   * SWISS ARCHITECTURAL DOUBLE-RULE NOTARIAL SEAL (border-radius: 0, zero clipart, B&W laser crisp!)
   */
  function drawDoubleRuleSealCanvas(ctx, sx, sy, sw, sh, cfg) {
    const col = cfg.isDraft ? SWISS.sealDraft : SWISS.sealOk;
    const subCol = cfg.isDraft ? SWISS.micro : SWISS.sealAccent;
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(sx, sy, sw, sh);

    // Outer frame 2.5px
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx, sy, sw, sh);

    // Inner frame 1.2px inset 6px
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(sx + 6, sy + 6, sw - 12, sh - 12);
    ctx.restore();

    // Solid top header band inside inner frame
    ctx.fillStyle = col;
    ctx.fillRect(sx + 6, sy + 6, sw - 12, 34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 12.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "BIVEC  |  OPEN LAB", sx + sw / 2, sy + 27.5, 2.0, "center");

    // Bold tracked verdict
    ctx.fillStyle = col;
    ctx.font = "800 23px Inter, Arial, sans-serif";
    drawTrackedText(ctx, cfg.verdict || "VERIFICADO", sx + sw / 2, sy + 84, 2.8, "center");

    // Technical sub-line
    ctx.fillStyle = subCol;
    ctx.font = "700 12.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(cfg.sub || "ECDSA P-256 · SIN DATOS PERSONALES", sx + sw / 2, sy + 111);

    // Hairline rule
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + 24, sy + 128);
    ctx.lineTo(sx + sw - 24, sy + 128);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Metadata archive lines (guaranteed ≥ 40px horizontal breathing room!)
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 12px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(cfg.line1 || "REGISTRO EN SERVIDOR", sx + sw / 2, sy + 153);
    ctx.fillStyle = SWISS.slate;
    ctx.font = "500 11.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(cfg.line2 || "", sx + sw / 2, sy + 175);
    ctx.textAlign = "left";
    ctx.restore();
  }

  function drawDoubleRuleSealPdf(doc, sxMm, syMm, swMm, shMm, cfg) {
    const colRgb = cfg.isDraft ? SWISS.sealDraftRgb : SWISS.sealOkRgb;
    const subRgb = cfg.isDraft ? SWISS.microRgb : SWISS.sealAccentRgb;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...colRgb);
    doc.setLineWidth(0.45);
    doc.rect(sxMm, syMm, swMm, shMm, "FD");
    doc.setLineWidth(0.18);
    doc.rect(sxMm + 0.9, syMm + 0.9, swMm - 1.8, shMm - 1.8, "S");

    doc.setFillColor(...colRgb);
    doc.rect(sxMm + 0.9, syMm + 0.9, swMm - 1.8, 4.8, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(6.1); doc.setTextColor(255, 255, 255);
    doc.text("BIVEC | OPEN LAB", sxMm + swMm / 2, syMm + 4.1, { align: "center" });

    doc.setFont("helvetica", "bold"); doc.setFontSize(10.2); doc.setTextColor(...colRgb);
    doc.text(cfg.verdict || "VERIFICADO", sxMm + swMm / 2, syMm + 12.2, { align: "center" });
    doc.setFont("courier", "bold"); doc.setFontSize(5.7); doc.setTextColor(...subRgb);
    doc.text(cfg.sub || "ECDSA P-256 · 0 PII", sxMm + swMm / 2, syMm + 16, { align: "center" });

    doc.setDrawColor(...colRgb); doc.setLineWidth(0.18);
    doc.line(sxMm + 3.5, syMm + 18.2, sxMm + swMm - 3.5, syMm + 18.2);

    doc.setFont("courier", "bold"); doc.setFontSize(5.5); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text(String(cfg.line1 || "").slice(0, 26), sxMm + swMm / 2, syMm + 21.8, { align: "center" });
    doc.setFont("courier", "normal"); doc.setFontSize(5.4); doc.setTextColor(...SWISS.slateRgb);
    doc.text(String(cfg.line2 || "").slice(0, 26), sxMm + swMm / 2, syMm + 25.1, { align: "center" });
  }

  /**
   * Shared Swiss Editorial Masthead + Running Footer (ZERO icon, ZERO rounded green pill!)
   */
  function drawSwissSheetChrome(ctx, W, H, M, cfg) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Top running bar: pure typographic wordmark left + neutral APA-compatible document category right
    drawTypographicWordmarkCanvas(ctx, M, 102);
    ctx.fillStyle = SWISS.micro;
    ctx.font = "400 15.5px Inter, Arial, sans-serif";
    ctx.fillText("somosbivec.com  ·  Infraestructura abierta de psicometría (sin datos personales)", M, 128);

    ctx.fillStyle = SWISS.navy;
    ctx.font = "700 14px Inter, Arial, sans-serif";
    drawTrackedText(ctx, cfg.topRightLabel, W - M, 97, 1.4, "right");

    ctx.textAlign = "right";
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 16px ui-monospace, Menlo, Consolas, monospace";
    const statusWord = cfg.isDraft ? "MODELO PREVIO" : "VERIFICADO";
    const stCol = cfg.isDraft ? SWISS.slate : SWISS.sealOk;
    ctx.fillStyle = stCol;
    ctx.font = "700 13.5px Inter, Arial, sans-serif";
    const sw = measureTracked(ctx, statusWord, 1.4);
    drawTrackedText(ctx, statusWord, W - M, 127, 1.4, "right");
    ctx.fillStyle = SWISS.ruleStrong;
    ctx.fillText("·", W - M - sw - 12, 127);
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 15.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(cfg.topRightCode || "ESTUDIO", W - M - sw - 28, 127);
    ctx.textAlign = "left";

    // Crisp hairline divider
    ctx.strokeStyle = SWISS.ruleStrong;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, 148); ctx.lineTo(W - M, 148); ctx.stroke();

    // Main Editorial Title (full A4 width: NEVER collides!)
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "800 32.5px Inter, Arial, sans-serif";
    ctx.fillText(cfg.title, M, 204);

    ctx.fillStyle = SWISS.slate;
    ctx.font = "400 19px Inter, Arial, sans-serif";
    ctx.fillText(cfg.subtitle, M, 239);

    // Master 3px anchor hairline
    ctx.strokeStyle = SWISS.inkDeep;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(M, 266); ctx.lineTo(W - M, 266); ctx.stroke();

    // Bottom running footer hairline
    const footY = H - 102;
    ctx.strokeStyle = SWISS.ruleStrong;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, footY); ctx.lineTo(W - M, footY); ctx.stroke();
    ctx.fillStyle = SWISS.micro;
    ctx.font = "400 16px Inter, Arial, sans-serif";
    ctx.fillText(cfg.footLeft || `BIVEC Open Lab · somosbivec.com · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`, M, footY + 34);
    ctx.textAlign = "right";
    ctx.fillText("Estándar AERA / APA / NCME · ITC · Sin datos personales", W - M, footY + 34);
    ctx.textAlign = "left";
  }

  /**
   * Open Swiss Tabular Filiation Sheet (border-radius: 0, no side borders, hairline dividers)
   */
  function drawSwissFiliationTable(ctx, M, W, y, metaRows) {
    const labelW = 350;
    const valX = M + labelW + 24;
    const valMaxW = W - M - valX - 8;
    ctx.font = "600 18.5px Inter, Arial, sans-serif";
    const measured = metaRows.map(r => {
      const vl = wrapLines(ctx, r[1], valMaxW).slice(0, 2);
      return { lbl: r[0].toUpperCase(), lines: vl.length ? vl : ["-"], accent: r[2] || "" };
    });

    let curY = y;
    measured.forEach((r, idx) => {
      const rh = Math.max(44, r.lines.length * 24 + 20);
      if (idx % 2 === 1) {
        ctx.fillStyle = "#FAFBFD";
        ctx.fillRect(M, curY, W - M * 2, rh);
      }
      ctx.fillStyle = SWISS.micro;
      ctx.font = "700 13px Inter, Arial, sans-serif";
      drawTrackedText(ctx, r.lbl, M + 8, curY + 27, 1.1, "left");

      ctx.fillStyle = r.accent === "ok" ? SWISS.sealOk : (r.accent === "deep" ? SWISS.inkDeep : SWISS.body);
      ctx.font = (r.accent ? "700" : "600") + " 18px Inter, Arial, sans-serif";
      r.lines.forEach((ln, li) => {
        ctx.fillText(ln, valX, curY + 28 + li * 24);
      });

      curY += rh;
      ctx.strokeStyle = idx === measured.length - 1 ? SWISS.inkDeep : SWISS.ruleSoft;
      ctx.lineWidth = idx === measured.length - 1 ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(M, curY); ctx.lineTo(W - M, curY); ctx.stroke();
    });
    return curY;
  }

  /**
   * 3-Zone Official Certification Band (QR | Aligned Crypto Specs | Double-Rule Notarial Seal)
   */
  function drawThreeZoneVerificationBand(ctx, qrFactory, M, W, boxY, m, cfg) {
    const CW = W - M * 2;
    const BH = 264;
    ctx.fillStyle = SWISS.paperTint;
    ctx.fillRect(M, boxY, CW, BH);
    ctx.strokeStyle = SWISS.inkDeep;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(M, boxY); ctx.lineTo(W - M, boxY); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, boxY + BH); ctx.lineTo(W - M, boxY + BH); ctx.stroke();

    const sealW = 336, sealH = 204;
    const sealX = W - M - sealW;
    const div2X = sealX - 24;

    if (m.isTpl) {
      ctx.fillStyle = SWISS.inkDeep;
      ctx.font = "700 22px Inter, Arial, sans-serif";
      ctx.fillText("Documento modelo previo a recolección (sin sello de servidor)", M + 20, boxY + 58);
      ctx.fillStyle = SWISS.body;
      ctx.font = "400 18.5px Inter, Arial, sans-serif";
      const ml = wrapLines(
        ctx,
        `Este documento sirve como borrador para comités de ética (${m.c.committeeAcronym}). No certifica respuestas recolectadas. Al crear tu evaluación real en Mi cuenta (somosbivec.com/app/), el sistema genera automáticamente la constancia oficial con conteo no editable, fecha del último registro y QR verificable.`,
        div2X - (M + 40)
      );
      let my = boxY + 96;
      ml.forEach(ln => { ctx.fillText(ln, M + 20, my); my += 27; });

      ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(div2X, boxY + 20); ctx.lineTo(div2X, boxY + BH - 20); ctx.stroke();

      drawDoubleRuleSealCanvas(ctx, sealX, boxY + 30, sealW, sealH, {
        isDraft: true,
        verdict: "MODELO PREVIO",
        sub: "ANTEPROYECTO · SIN SELLO",
        line1: `MARCO: ${m.c.code} (${m.c.committeeAcronym})`,
        line2: `GENERADO: ${new Date().toISOString().slice(0, 10)}`
      });
      return;
    }

    // Zone 1: Crisp QR + caption
    const qrSize = 194;
    const qrX = M + 14, qrY = boxY + 20;
    drawQrCanvas(ctx, qrFactory, m.qrVerifyUrl, qrX, qrY, qrSize);
    ctx.fillStyle = SWISS.micro;
    ctx.font = "700 10.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "ESCANEAR PARA VALIDAR", qrX + qrSize / 2, boxY + 238, 1.3, "center");

    const div1X = qrX + qrSize + 24;
    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(div1X, boxY + 20); ctx.lineTo(div1X, boxY + BH - 20); ctx.stroke();

    // Zone 2: Aligned Cryptographic Registry Specs
    const tx = div1X + 26;
    const z2W = div2X - tx - 20;
    ctx.fillStyle = SWISS.sealAccent;
    ctx.font = "700 13px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "VERIFICACIÓN INDEPENDIENTE · SIN DATOS PERSONALES", tx, boxY + 42, 1.2, "left");

    ctx.fillStyle = SWISS.body;
    ctx.font = "400 17px Inter, Arial, sans-serif";
    const descLines = wrapLines(ctx, cfg.desc, z2W).slice(0, 3);
    let dy = boxY + 72;
    descLines.forEach(ln => { ctx.fillText(ln, tx, dy); dy += 24; });

    // Clean aligned spec rows (no manual space padding!)
    const rowY1 = boxY + 162;
    ctx.fillStyle = SWISS.micro; ctx.font = "700 11.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "CÓDIGO", tx, rowY1, 1.0, "left");
    ctx.fillStyle = SWISS.inkDeep; ctx.font = "700 17px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(String(m.study.code || "-").slice(0, 22), tx + 100, rowY1);

    const rowY2 = boxY + 196;
    ctx.fillStyle = SWISS.micro; ctx.font = "700 11.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "SELLO", tx, rowY2, 1.0, "left");
    ctx.fillStyle = SWISS.sealOk; ctx.font = "700 16.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(String(m.seal || "-").slice(0, 28), tx + 100, rowY2);

    const rowY3 = boxY + 230;
    ctx.fillStyle = SWISS.micro; ctx.font = "700 11.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "PORTAL", tx, rowY3, 1.0, "left");
    ctx.fillStyle = SWISS.navy; ctx.font = "600 15.5px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(`somosbivec.com/v/?c=${m.study.code || ""}`.slice(0, 44), tx + 100, rowY3);

    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(div2X, boxY + 20); ctx.lineTo(div2X, boxY + BH - 20); ctx.stroke();

    // Zone 3: Double-Rule Swiss Architectural Seal
    drawDoubleRuleSealCanvas(ctx, sealX, boxY + 30, sealW, sealH, {
      isDraft: false,
      verdict: m.totalN > 0 ? "VERIFICADO" : "ACTIVO",
      sub: "ECDSA P-256 · 0 PII",
      line1: `SELLO: ${String(m.seal).slice(0, 18)}`,
      line2: `CORTE: ${m.lastShortDate} UTC`
    });
  }

  function drawDualSignatureFooter(ctx, M, W, sigY, m) {
    ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, sigY); ctx.lineTo(M + 580, sigY); ctx.stroke();
    ctx.fillStyle = SWISS.inkDeep; ctx.font = "600 17.5px Inter, Arial, sans-serif";
    ctx.fillText(m.evalName ? `Investigador / Responsable: ${m.evalName}` : "Firma del investigador / profesional responsable", M, sigY + 28);
    ctx.fillStyle = SWISS.micro; ctx.font = "400 15px Inter, Arial, sans-serif";
    ctx.fillText(m.brandName || "Custodia ética institucional bajo responsabilidad del titular", M, sigY + 52);

    ctx.textAlign = "right";
    ctx.fillStyle = SWISS.inkDeep; ctx.font = "600 17px Inter, Arial, sans-serif";
    ctx.fillText("Emisión electrónica verificable: BIVEC Open Lab", W - M, sigY + 28);
    ctx.fillStyle = SWISS.micro; ctx.font = "500 15.5px Inter, Arial, sans-serif";
    ctx.fillText(`Último registro: ${m.lastRecordUtc}  ·  v${getConsentVersion(m.jur)}`, W - M, sigY + 52);
    ctx.textAlign = "left";
  }

  /**
   * DOCUMENT 1: CONSENTIMIENTO INFORMADO (Zero fixed "ANEXO 1", 2-column Swiss clauses, Mandatory Gate Box, 0 dead space)
   */
  async function renderAnexoCanvas(opts) {
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);
    const clauses = buildFullClauses({
      jurisdiction: m.jur,
      purpose: m.study.purpose,
      instrument_id: m.instId,
      partner_instrument_id: m.partnerInstId,
      is_stage2: m.isStage2,
      institution: m.brandName,
      ceish_ref: m.ceishRef,
      ethics_contact: m.ethicsContact
    });

    const W = 1654, H = 2339, M = 116;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");

    const docTitle = m.isIndividual
      ? "CONSTANCIA DE CONSENTIMIENTO INFORMADO"
      : (m.c.code === "ES" ? "HOJA DE INFORMACIÓN Y CONSENTIMIENTO INFORMADO" : "CONSENTIMIENTO INFORMADO Y TRAZABILIDAD ÉTICA");

    drawSwissSheetChrome(ctx, W, H, M, {
      topRightLabel: m.isIndividual ? `EVALUACIÓN INDIVIDUAL · ${m.c.name.toUpperCase()}` : `MARCO ÉTICO · ${m.c.name.toUpperCase()}`,
      topRightCode: m.isTpl ? "ANTEPROYECTO" : `CÓDIGO: ${m.study.code || "ESTUDIO"}`,
      isDraft: m.isTpl,
      title: docTitle,
      subtitle: `Marco legal: ${m.c.shortLaw} · Comité de referencia: ${m.c.committeeAcronym} · Sin datos personales`,
      footLeft: `BIVEC Open Lab · somosbivec.com · Consentimiento v${getConsentVersion(m.jur)} · Emitido ${new Date().toISOString().slice(0, 10)}`
    });

    const studyLbl = m.isTpl ? "Anteproyecto / Estudio" : (m.isIndividual ? "Evaluación individual" : (m.bat ? "Estudio grupal (2 tests)" : "Estudio grupal"));
    const metaRows = [
      [studyLbl, m.isTpl ? (m.study.title || "Anteproyecto de investigación") : `${m.study.title || m.study.code || "Estudio"}  (${m.study.code || "-"})`, "deep"],
      ["Institución / Responsable", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "Por definir"],
      ["Instrumento aplicado", m.instName],
      ["Finalidad y jurisdicción", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`],
      ["Aceptación registrada", m.coverageTxt, m.isTpl ? "" : "ok"],
      [m.isIndividual ? "Fecha de registro (UTC)" : "Fecha del primer registro", m.firstRecordUtc],
      [m.isIndividual ? "Última actualización (UTC)" : "Fecha del último registro", m.lastRecordUtc, m.isTpl ? "" : "deep"]
    ];
    if (m.ceishRef) metaRows.push([`Aprobación ética (${m.c.committeeAcronym})`, m.ceishRef, "deep"]);

    let y = drawSwissFiliationTable(ctx, M, W, 286, metaRows) + 42;

    // Section I: 2-Column Swiss Clauses Grid (68-84 chars/line: zero wall of text, zero empty A4 chasm!)
    const gateBoxY = 1468;
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 17.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "I. TEXTO ÍNTEGRO DEL CONSENTIMIENTO EXHIBIDO AL PARTICIPANTE", M, y, 1.3, "left");
    y += 14;
    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
    y += 28;

    const colTitleW = 320;
    const bodyX = M + colTitleW + 32;
    const bodyMaxW = W - M - bodyX;
    clauses.forEach((cl, idx) => {
      ctx.font = "400 18.5px Inter, Arial, sans-serif";
      const bLines = wrapLines(ctx, cl.body, bodyMaxW);
      ctx.font = "700 17.5px Inter, Arial, sans-serif";
      const tLines = wrapLines(ctx, cl.title, colTitleW - 36).slice(0, 2);
      const rowH = Math.max(bLines.length * 27, tLines.length * 24 + 22) + 22;
      if (y + rowH > gateBoxY - 22) return;

      ctx.fillStyle = SWISS.micro;
      ctx.font = "700 13px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(String(idx + 1).padStart(2, "0"), M, y + 2);

      ctx.fillStyle = SWISS.inkDeep;
      ctx.font = "700 17.5px Inter, Arial, sans-serif";
      tLines.forEach((tl, ti) => ctx.fillText(tl, M + 34, y + 2 + ti * 24));

      ctx.fillStyle = SWISS.body;
      ctx.font = "400 18.5px Inter, Arial, sans-serif";
      bLines.forEach((bl, bi) => ctx.fillText(bl, bodyX, y + 2 + bi * 27));

      y += rowH;
      ctx.strokeStyle = SWISS.ruleSoft; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(M, y - 10); ctx.lineTo(W - M, y - 10); ctx.stroke();
    });

    // Verbatim Mandatory Gate Acceptance Box (flows cleanly under last clause without dead gap)
    const gY = Math.min(1490, Math.max(y + 34, 1340));
    const gH = 180;
    ctx.fillStyle = SWISS.paperTint;
    ctx.fillRect(M, gY, W - M * 2, gH);
    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1.5;
    ctx.strokeRect(M, gY, W - M * 2, gH);
    ctx.fillStyle = SWISS.inkDeep;
    ctx.fillRect(M, gY, 5, gH);

    ctx.fillStyle = SWISS.navy;
    ctx.font = "700 14px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "COMPUERTA ELECTRÓNICA OBLIGATORIA PREVIA AL ÍTEM 1", M + 28, gY + 34, 1.2, "left");

    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "italic 600 18.5px Inter, Arial, sans-serif";
    const quoteLines = wrapLines(
      ctx,
      "«[✓] He leído la información anterior y acepto participar voluntariamente en esta evaluación sin entrega de datos personales identificables.»",
      W - M * 2 - 56
    );
    let qy = gY + 68;
    quoteLines.forEach(ql => { ctx.fillText(ql, M + 28, qy); qy += 27; });

    ctx.fillStyle = SWISS.slate;
    ctx.font = "400 16.5px Inter, Arial, sans-serif";
    const gNote = wrapLines(
      ctx,
      "El sistema impide técnicamente avanzar al primer reactivo sin confirmación explícita de esta casilla. Cada envío queda asociado a su versión normativa y marca temporal UTC sin almacenar identidad civil.",
      W - M * 2 - 56
    );
    let gny = qy + 8;
    gNote.forEach(gl => { ctx.fillText(gl, M + 28, gny); gny += 23; });

    // Section II: 3-Zone Verification Band
    const boxY = 1746;
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 17.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "II. TRAZABILIDAD Y VERIFICACIÓN PÚBLICA DEL CONSENTIMIENTO", M, boxY - 18, 1.3, "left");

    drawThreeZoneVerificationBand(ctx, qrFactory, M, W, boxY, m, {
      desc: m.isIndividual
        ? "Escanea el código QR o ingresa el código en somosbivec.com/v/ para verificar la existencia de esta evaluación individual y la confirmación electrónica de consentimiento."
        : "Escanea el código QR o ingresa el código del estudio en somosbivec.com/v/ para confirmar el conteo real no editable de consentimientos aceptados y las fechas de registro."
    });

    drawDualSignatureFooter(ctx, M, W, 2124, m);
    return canvas;
  }

  /**
   * True Vector PDF for Consentimiento Informado (1:1 Swiss Wordmark + Double-Rule Seal + Clickable Link)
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
      partner_instrument_id: m.partnerInstId,
      is_stage2: m.isStage2,
      institution: m.brandName,
      ceish_ref: m.ceishRef,
      ethics_contact: m.ethicsContact
    });

    const doc = new jsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4" });
    const M = 15, W = 210, CW = W - M * 2;
    drawTypographicWordmarkPdf(doc, M, 13.2);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.navyRgb);
    doc.text(m.isIndividual ? `EVALUACIÓN INDIVIDUAL · ${m.c.name.toUpperCase()}` : `MARCO ÉTICO · ${m.c.name.toUpperCase()}`, W - M, 11.2, { align: "right" });
    doc.setFont("courier", "bold"); doc.setFontSize(7.5); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text(m.isTpl ? "ANTEPROYECTO · MODELO PREVIO" : `CÓDIGO: ${m.study.code || "ESTUDIO"}`, W - M, 14.8, { align: "right" });
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.3); doc.line(M, 17.5, W - M, 17.5);

    let y = 24.5;
    const pdfTitle = m.isIndividual
      ? "CONSTANCIA DE CONSENTIMIENTO INFORMADO"
      : (m.c.code === "ES" ? "HOJA DE INFORMACIÓN Y CONSENTIMIENTO INFORMADO" : "CONSENTIMIENTO INFORMADO Y TRAZABILIDAD ÉTICA");
    doc.setFont("helvetica", "bold"); doc.setFontSize(12.5); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text(pdfTitle, M, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(...SWISS.slateRgb);
    doc.text(`Marco legal: ${m.c.shortLaw} · Comité: ${m.c.committeeAcronym} · Sin datos personales`, M, y);
    y += 2.6;
    doc.setDrawColor(...SWISS.inkDeepRgb); doc.setLineWidth(0.6); doc.line(M, y, W - M, y);
    y += 4;

    const meta = [
      [m.isIndividual ? "EVALUACIÓN:" : "ESTUDIO:", m.isTpl ? (m.study.title || "Anteproyecto") : `${m.study.title || m.study.code || "Estudio"} (${m.study.code || "-"})`],
      ["RESPONSABLE:", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "Por definir"],
      ["INSTRUMENTO:", m.instName],
      ["MARCO LEGAL:", `${m.purpName} · ${m.c.name}`],
      ["ACEPTACIÓN:", m.coverageTxt],
      [m.isIndividual ? "REGISTRO (UTC):" : "PRIMER REGISTRO:", m.firstRecordUtc],
      [m.isIndividual ? "ACTUALIZACIÓN:" : "ÚLTIMO REGISTRO:", m.lastRecordUtc]
    ];
    if (m.ceishRef) meta.push([`COMITÉ (${m.c.committeeAcronym}):`, m.ceishRef]);

    meta.forEach(([k, v], idx) => {
      if (idx % 2 === 1) { doc.setFillColor(250, 251, 253); doc.rect(M, y, CW, 5.8, "F"); }
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.microRgb);
      doc.text(k, M + 1.5, y + 4);
      doc.setFont("helvetica", idx === 0 || idx === 4 ? "bold" : "normal"); doc.setFontSize(8); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(doc.splitTextToSize(String(v), CW - 44)[0] || "", M + 42, y + 4);
      y += 5.8;
      doc.setDrawColor(...(idx === meta.length - 1 ? SWISS.inkDeepRgb : SWISS.ruleSoftRgb));
      doc.setLineWidth(idx === meta.length - 1 ? 0.35 : 0.18);
      doc.line(M, y, W - M, y);
    });
    y += 7;

    doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("I. TEXTO ÍNTEGRO DEL CONSENTIMIENTO EXHIBIDO AL PARTICIPANTE", M, y);
    y += 2;
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.25); doc.line(M, y, W - M, y);
    y += 4.5;

    const gateY = 192;
    clauses.forEach((cl, idx) => {
      const bLines = doc.splitTextToSize(cl.body, CW - 44);
      const bh = Math.max(bLines.length * 3.8, 7) + 3.2;
      if (y + bh > gateY - 4) return;
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.setTextColor(...SWISS.inkDeepRgb);
      doc.text(`${String(idx + 1).padStart(2, "0")}. ${cl.title}`, M, y + 3, { maxWidth: 41 });
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.9); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(bLines, M + 44, y + 3);
      y += bh;
      doc.setDrawColor(...SWISS.ruleSoftRgb); doc.setLineWidth(0.15); doc.line(M, y - 1, W - M, y - 1);
    });

    // Mandatory Gate Box
    const gBoxY = Math.max(y + 3, 190);
    doc.setFillColor(...SWISS.paperTintRgb); doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.25);
    doc.rect(M, gBoxY, CW, 21, "FD");
    doc.setFillColor(...SWISS.inkDeepRgb); doc.rect(M, gBoxY, 1.1, 21, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.3); doc.setTextColor(...SWISS.navyRgb);
    doc.text("COMPUERTA ELECTRÓNICA OBLIGATORIA PREVIA AL ÍTEM 1", M + 4, gBoxY + 5);
    doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text(doc.splitTextToSize("«[✓] He leído la información anterior y acepto participar voluntariamente en esta evaluación sin entrega de datos personales identificables.»", CW - 8), M + 4, gBoxY + 9.8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.slateRgb);
    doc.text("El sistema impide avanzar al primer ítem sin confirmación explícita, registrando versión legal y marca temporal UTC.", M + 4, gBoxY + 18.2);

    // 3-Zone Verification Band + Double-Rule Seal
    const boxY = 224;
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("II. TRAZABILIDAD Y VERIFICACIÓN PÚBLICA", M, boxY - 2.5);
    doc.setFillColor(...SWISS.paperTintRgb); doc.rect(M, boxY, CW, 36, "F");
    doc.setDrawColor(...SWISS.inkDeepRgb); doc.setLineWidth(0.5); doc.line(M, boxY, W - M, boxY);
    doc.setLineWidth(0.3); doc.line(M, boxY + 36, W - M, boxY + 36);

    if (m.isTpl) {
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.5); doc.setTextColor(...SWISS.inkDeepRgb);
      doc.text("Modelo previo a recolección (sin sello de servidor)", M + 4, boxY + 8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.8); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(doc.splitTextToSize(`Borrador para comités de ética (${m.c.committeeAcronym}). Al crear tu estudio en somosbivec.com/app/, se emitirá la constancia oficial con QR verificable.`, CW - 56), M + 4, boxY + 14);
      drawDoubleRuleSealPdf(doc, W - M - 46, boxY + 4, 46, 28, { isDraft: true, verdict: "MODELO PREVIO", sub: "SIN SELLO", line1: `MARCO: ${m.c.code}`, line2: new Date().toISOString().slice(0, 10) });
    } else {
      drawQrPdf(doc, qrFactory, m.qrVerifyUrl, M + 3, boxY + 4, 28);
      const tx = M + 35;
      doc.setFont("helvetica", "bold"); doc.setFontSize(8.2); doc.setTextColor(...SWISS.inkDeepRgb);
      doc.text("Verificación pública y criptográfica", tx, boxY + 8);
      doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(doc.splitTextToSize("Escanea el QR o abre el enlace para verificar el registro oficial y sus fechas de campo.", CW - 88), tx, boxY + 13);
      doc.setFont("courier", "bold"); doc.setFontSize(7.6); doc.setTextColor(...SWISS.sealOkRgb);
      doc.text(`Sello: ${m.seal}`, tx, boxY + 24.5);
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(...SWISS.navyRgb);
      doc.text(`Abrir somosbivec.com/v/?c=${m.study.code || ""} ->`, tx, boxY + 30.5);
      doc.link(tx, boxY + 26.8, 78, 5.5, { url: m.qrVerifyUrl });
      drawDoubleRuleSealPdf(doc, W - M - 46, boxY + 4, 46, 28, {
        isDraft: false, verdict: m.totalN > 0 ? "VERIFICADO" : "ACTIVO",
        sub: "ECDSA P-256 · 0 PII", line1: `SELLO: ${String(m.seal).slice(0, 16)}`, line2: `CORTE: ${m.lastShortDate}`
      });
    }

    doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.25); doc.line(M, 274, M + 68, 274);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...SWISS.microRgb);
    doc.text(m.evalName ? `Responsable: ${m.evalName}` : "Firma del responsable", M, 278);
    doc.text(`Último registro: ${m.lastRecordUtc}`, W - M, 278, { align: "right" });
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.3); doc.line(M, 283, W - M, 283);
    doc.setFontSize(7.1);
    doc.text(`BIVEC Open Lab · somosbivec.com · v${getConsentVersion(m.jur)} · Emitido ${new Date().toISOString().slice(0, 10)}`, M, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC · Sin datos personales", W - M, 287.5, { align: "right" });

    const consentFname = `Consentimiento_Informado_${safeCode}.pdf`;
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      await global.BivecDownload.smartDownload(doc.output("blob"), consentFname);
    } else {
      doc.save(consentFname);
    }
    return true;
  }

  /**
   * DOCUMENT 2: CONSTANCIA TÉCNICA DE APLICACIÓN DIGITAL Y VERIFICACIÓN DE DATOS (Group & 2-Test Battery Aware)
   */
  async function renderVerificationAnnexCanvas(opts) {
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);

    const W = 1654, H = 2339, M = 116;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");

    drawSwissSheetChrome(ctx, W, H, M, {
      topRightLabel: m.bat ? "CONSTANCIA DE CAMPO · BATERÍA 2 TESTS" : "CONSTANCIA DE CAMPO · EVIDENCIA DE APLICACIÓN",
      topRightCode: `CÓDIGO: ${m.study.code || "ESTUDIO"}`,
      isDraft: m.totalN === 0,
      title: "CONSTANCIA TÉCNICA DE APLICACIÓN Y VERIFICACIÓN DE DATOS",
      subtitle: "Registro electrónico de recolección, auditoría psicométrica automática y verificación criptográfica (sin datos personales)",
      footLeft: `BIVEC Open Lab · somosbivec.com/v/ · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`
    });

    const metaRows = [
      ["Estudio / Investigación", `${m.study.title || m.study.code || "Estudio"}  (${m.study.code || "-"})`, "deep"],
      ["Institución / Responsable", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "No especificada"],
      ["Instrumento aplicado", m.instName],
      ["Finalidad y jurisdicción", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`]
    ];
    if (m.ceishRef) metaRows.push([`Aprobación ética (${m.c.committeeAcronym})`, m.ceishRef, "deep"]);

    let y = drawSwissFiliationTable(ctx, M, W, 286, metaRows) + 32;

    // Hairline Executive Metric Ledger (NO rounded SaaS cards, NO clipped top bars!)
    const validPct = m.totalN > 0 ? ((m.validN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "-";
    const consPct = m.totalN > 0 ? ((m.consN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "-";
    const LEDGER_INST = {
      "bf-es-1.3": "Big Five (BF-ES)",
      "phq-gad-es-1.0": "PHQ-9 + GAD-7",
      "phq8-gad7-es-1.0": "PHQ-8 + GAD-7",
      "phq9-es-1.0": "PHQ-9 (Depresión)",
      "gad7-es-1.0": "GAD-7 (Ansiedad)",
      "onet-mini-ip-es-1.0": "Vocacional (Holland)",
      "bivec-ip30-beta-2.0": "Vocacional (Beta)",
      "cbi-19-es-1.0": "Burnout (CBI-19)"
    };
    const ledgerCols = m.bat ? [
      ["PROTOCOLOS ETAPA 1", String(m.isStage2 ? m.bat.partner_total_n : m.totalN), LEDGER_INST[m.isStage2 ? m.partnerInstId : m.instId] || "Parte 1", false],
      ["PROTOCOLOS ETAPA 2", String(m.isStage2 ? m.totalN : m.bat.partner_total_n), LEDGER_INST[m.isStage2 ? m.instId : m.partnerInstId] || "Parte 2", false],
      ["EMPAREJADOS COMPLETOS", String(m.bat.paired_n ?? 0), "Completaron ambas etapas", true],
      ["ÚLTIMO REGISTRO (UTC)", m.lastShortDate, m.lastTs ? fmtUtcDate(m.lastTs).slice(11) : "Sin registros", false]
    ] : [
      ["PROTOCOLOS RECIBIDOS", String(m.totalN), "Registro íntegro en servidor", false],
      ["PROTOCOLOS VÁLIDOS", `${m.validN} (${validPct})`, `${m.flaggedN} marcados para revisión`, true],
      ["CONSENTIMIENTO PREVIO", `${m.consN} / ${m.totalN}`, `${consPct} previo al Ítem 1`, true],
      ["ÚLTIMO REGISTRO (UTC)", m.lastShortDate, m.lastTs ? fmtUtcDate(m.lastTs).slice(11) : "Sin registros", false]
    ];

    const CW = W - M * 2;
    const lH = 118;
    ctx.fillStyle = "#FAFBFD";
    ctx.fillRect(M, y, CW, lH);
    ctx.strokeStyle = SWISS.inkDeep; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, y + lH); ctx.lineTo(W - M, y + lH); ctx.stroke();

    const colW = CW / 4;
    ledgerCols.forEach((lc, idx) => {
      const lx = M + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = SWISS.ruleSoft; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(lx, y + 16); ctx.lineTo(lx, y + lH - 16); ctx.stroke();
      }
      ctx.fillStyle = SWISS.micro;
      ctx.font = "700 12px Inter, Arial, sans-serif";
      drawTrackedText(ctx, lc[0], lx + 20, y + 32, 1.0, "left");
      ctx.fillStyle = lc[3] ? SWISS.sealOk : SWISS.inkDeep;
      ctx.font = "800 28px Inter, Arial, sans-serif";
      ctx.fillText(lc[1], lx + 20, y + 73);
      ctx.fillStyle = SWISS.slate;
      ctx.font = "400 14.5px Inter, Arial, sans-serif";
      ctx.fillText(String(lc[2]).slice(0, 28), lx + 20, y + 100);
    });
    y += lH + 44;

    // SECTION I: OPEN APA 7 / SWISS SCIENTIFIC TABLE (NO heavy blue header bar, NO vertical gridlines!)
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 17.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "I. CRONOLOGÍA DE RECOLECCIÓN Y AUDITORÍA DE CALIDAD PSICOMÉTRICA", M, y, 1.3, "left");
    y += 18;

    const tblRows = m.bat ? [
      [`Etapa 1 · ${SHORT_INST_NAMES[m.isStage2 ? m.partnerInstId : m.instId] || "Parte 1"}`, `${m.isStage2 ? m.bat.partner_total_n : m.totalN} recibidos (${m.isStage2 ? m.bat.partner_valid_n : m.validN} válidos)`, `Código: ${m.isStage2 ? m.bat.partner_code : m.study.code}`],
      [`Etapa 2 · ${SHORT_INST_NAMES[m.isStage2 ? m.instId : m.partnerInstId] || "Parte 2"}`, `${m.isStage2 ? m.totalN : m.bat.partner_total_n} recibidos (${m.isStage2 ? m.validN : m.bat.partner_valid_n} válidos)`, `Código: ${m.isStage2 ? m.study.code : m.bat.partner_code}`],
      ["Protocolos emparejados completos (ambas etapas)", `${m.bat.paired_n ?? 0} participantes`, "Mismo código anónimo completó Parte 1 y Parte 2"],
      ["Cobertura de consentimiento informado", `${m.consN} / ${m.totalN} (${consPct})`, `Aceptación electrónica obligatoria previa al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Marca temporal de apertura efectiva de la muestra"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Marca temporal de corte del último protocolo recibido"]
    ] : [
      ["Protocolos totales recibidos (N)", String(m.totalN), "Registro electrónico íntegro en servidor oficial"],
      ["Protocolos psicométricamente válidos (n)", `${m.validN} (${validPct})`, "Superan control de tiempo activo, varianza e ítems"],
      ["Protocolos marcados para revisión / excluidos", String(m.flaggedN), "Velocidad extrema, patrón uniforme (LongString) u omisión"],
      ["Cobertura de consentimiento informado", `${m.consN} / ${m.totalN} (${consPct})`, `Aceptación electrónica obligatoria previa al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Marca temporal de apertura efectiva de la muestra"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Marca temporal de corte del último protocolo recibido"]
    ];

    const c1W = 500, c2W = 360, c3W = CW - c1W - c2W;
    // Open APA 7 Table Header
    ctx.fillStyle = SWISS.paperTint;
    ctx.fillRect(M, y, CW, 48);
    ctx.strokeStyle = SWISS.inkDeep; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, y + 48); ctx.lineTo(W - M, y + 48); ctx.stroke();

    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 13px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "INDICADOR AUDITABLE", M + 14, y + 30, 1.1, "left");
    drawTrackedText(ctx, "REGISTRO VERIFICADO", M + c1W + 14, y + 30, 1.1, "left");
    drawTrackedText(ctx, "CRITERIO TÉCNICO / TRAZABILIDAD", M + c1W + c2W + 14, y + 30, 1.1, "left");
    y += 48;

    tblRows.forEach((r, idx) => {
      const rh = 64;
      if (idx % 2 === 1) { ctx.fillStyle = "#FAFBFD"; ctx.fillRect(M, y, CW, rh); }
      const isStrong = idx === 1 || idx === 5 || (m.bat && idx === 2);
      ctx.fillStyle = SWISS.body;
      ctx.font = (isStrong ? "700" : "500") + " 18px Inter, Arial, sans-serif";
      ctx.fillText(r[0], M + 14, y + 39);

      ctx.fillStyle = isStrong ? SWISS.inkDeep : SWISS.navy;
      ctx.font = "700 18.5px Inter, Arial, sans-serif";
      ctx.fillText(r[1], M + c1W + 14, y + 39);

      ctx.fillStyle = SWISS.slate;
      ctx.font = "400 16.5px Inter, Arial, sans-serif";
      const nLines = wrapLines(ctx, r[2], c3W - 22).slice(0, 2);
      if (nLines.length === 1) ctx.fillText(nLines[0], M + c1W + c2W + 14, y + 39);
      else { ctx.fillText(nLines[0], M + c1W + c2W + 14, y + 28); ctx.fillText(nLines[1], M + c1W + c2W + 14, y + 49); }

      y += rh;
      ctx.strokeStyle = idx === tblRows.length - 1 ? SWISS.inkDeep : SWISS.ruleSoft;
      ctx.lineWidth = idx === tblRows.length - 1 ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
    });

    y += 46;

    // SECTION II: 2-Column Swiss Integrity, Privacy & Honest Scope
    const boxY = 1746;
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 17.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "II. CONTROLES DE INTEGRIDAD, PRIVACIDAD Y ALCANCE METODOLÓGICO", M, y, 1.3, "left");
    y += 14;
    ctx.strokeStyle = SWISS.ruleStrong; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
    y += 28;

    const guarantees = [
      ["Privacidad por diseño", "BIVEC Open Lab no solicita ni almacena nombres civiles, documentos de identidad, correos electrónicos ni direcciones IP asociadas a las respuestas psicométricas."],
      ["Auditoría psicométrica", "Cada protocolo es evaluado automáticamente según tiempo activo de respuesta, detección de respuestas repetitivas (LongString), variabilidad intra-sujeto y consistencia interna conforme a estándares AERA / APA / NCME e ITC."],
      ["Alcance metodológico", "Certifica exclusivamente la recolección digital, las marcas temporales del primer y último registro, las métricas agregadas de calidad y la autenticidad del certificado. No sustituye cartas de autorización firmadas por centros anfitriones."]
    ];
    const gTitleW = 300, gBodyX = M + gTitleW + 30, gBodyW = W - M - gBodyX;
    guarantees.forEach(([gt, gb], idx) => {
      ctx.font = "400 18.5px Inter, Arial, sans-serif";
      const glines = wrapLines(ctx, gb, gBodyW);
      const gh = glines.length * 26.5 + 24;
      if (y + gh > boxY - 40) return;
      ctx.fillStyle = SWISS.inkDeep;
      ctx.font = "700 17.5px Inter, Arial, sans-serif";
      ctx.fillText(`${String(idx + 1).padStart(2, "0")}. ${gt}`, M, y + 2);
      ctx.fillStyle = SWISS.body;
      ctx.font = "400 18.5px Inter, Arial, sans-serif";
      glines.forEach((ln, li) => ctx.fillText(ln, gBodyX, y + 2 + li * 26.5));
      y += gh;
      ctx.strokeStyle = SWISS.ruleSoft; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(M, y - 10); ctx.lineTo(W - M, y - 10); ctx.stroke();
    });

    // SECTION III: 3-Zone Verification Band + Double-Rule Architectural Seal
    ctx.fillStyle = SWISS.inkDeep;
    ctx.font = "700 17.5px Inter, Arial, sans-serif";
    drawTrackedText(ctx, "III. VERIFICACIÓN CRIPTOGRÁFICA INDEPENDIENTE (TRIBUNALES Y JURADOS)", M, boxY - 18, 1.3, "left");

    drawThreeZoneVerificationBand(ctx, qrFactory, M, W, boxY, m, {
      desc: "Escanea el código QR desde papel o pantalla para contrastar las cifras, fechas de campo y cobertura de este estudio directamente en el registro público de BIVEC Open Lab."
    });

    drawDualSignatureFooter(ctx, M, W, 2124, m);
    return canvas;
  }

  /**
   * True Vector PDF for Constancia de Aplicación (1:1 Swiss Editorial + Double-Rule Seal + Clickable Link)
   */
  async function downloadVerificationVectorPdf(opts, safeCode) {
    const jsPdfCtor = await ensureJsPdf();
    if (!jsPdfCtor) return false;
    const qrFactory = await loadQrLib();
    const m = resolveStudyMetrics(opts);
    const doc = new jsPdfCtor({ orientation: "portrait", unit: "mm", format: "a4" });
    const M = 15, W = 210, CW = W - M * 2;

    drawTypographicWordmarkPdf(doc, M, 13.2);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.navyRgb);
    doc.text(m.bat ? "CONSTANCIA DE CAMPO · BATERÍA 2 TESTS" : "CONSTANCIA DE CAMPO · EVIDENCIA DE APLICACIÓN", W - M, 11.2, { align: "right" });
    doc.setFont("courier", "bold"); doc.setFontSize(7.5); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text(`CÓDIGO: ${m.study.code || "ESTUDIO"}`, W - M, 14.8, { align: "right" });
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.3); doc.line(M, 17.5, W - M, 17.5);

    let y = 24.5;
    doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("CONSTANCIA TÉCNICA DE APLICACIÓN Y VERIFICACIÓN DE DATOS", M, y);
    y += 5;
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.2); doc.setTextColor(...SWISS.slateRgb);
    doc.text("Registro electrónico de recolección, auditoría psicométrica automática y verificación criptográfica (sin datos personales)", M, y);
    y += 2.6;
    doc.setDrawColor(...SWISS.inkDeepRgb); doc.setLineWidth(0.6); doc.line(M, y, W - M, y);
    y += 4;

    const meta = [
      ["ESTUDIO:", `${m.study.title || m.study.code || "Estudio"} (${m.study.code || "-"})`],
      ["RESPONSABLE:", [m.brandName, m.evalName].filter(Boolean).join(" · ") || "No especificada"],
      ["INSTRUMENTO:", m.instName],
      ["MARCO LEGAL:", `${m.purpName} · ${m.c.name} (${m.c.shortLaw})`]
    ];
    if (m.ceishRef) meta.push([`COMITÉ (${m.c.committeeAcronym}):`, m.ceishRef]);

    meta.forEach(([k, v], idx) => {
      if (idx % 2 === 1) { doc.setFillColor(250, 251, 253); doc.rect(M, y, CW, 5.8, "F"); }
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.microRgb);
      doc.text(k, M + 1.5, y + 4);
      doc.setFont("helvetica", idx === 0 ? "bold" : "normal"); doc.setFontSize(8); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(doc.splitTextToSize(String(v), CW - 44)[0] || "", M + 42, y + 4);
      y += 5.8;
      doc.setDrawColor(...(idx === meta.length - 1 ? SWISS.inkDeepRgb : SWISS.ruleSoftRgb));
      doc.setLineWidth(idx === meta.length - 1 ? 0.35 : 0.18);
      doc.line(M, y, W - M, y);
    });
    y += 8;

    doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("I. CRONOLOGÍA DE RECOLECCIÓN Y AUDITORÍA DE CALIDAD PSICOMÉTRICA", M, y);
    y += 3;

    const validPct = m.totalN > 0 ? ((m.validN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "-";
    const consPct = m.totalN > 0 ? ((m.consN / m.totalN) * 100).toFixed(1).replace(".", ",") + " %" : "-";
    const tblRows = m.bat ? [
      [`Etapa 1 (${SHORT_INST_NAMES[m.isStage2 ? m.partnerInstId : m.instId] || "Parte 1"})`, `${m.isStage2 ? m.bat.partner_total_n : m.totalN} (${m.isStage2 ? m.bat.partner_valid_n : m.validN} vál.)`, `Código ${m.isStage2 ? m.bat.partner_code : m.study.code}`],
      [`Etapa 2 (${SHORT_INST_NAMES[m.isStage2 ? m.instId : m.partnerInstId] || "Parte 2"})`, `${m.isStage2 ? m.totalN : m.bat.partner_total_n} (${m.isStage2 ? m.validN : m.bat.partner_valid_n} vál.)`, `Código ${m.isStage2 ? m.study.code : m.bat.partner_code}`],
      ["Emparejados completos (ambas etapas)", `${m.bat.paired_n ?? 0} casos`, "Completaron Etapa 1 y Etapa 2"],
      ["Cobertura de consentimiento", `${m.consN} / ${m.totalN} (${consPct})`, `Previo al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Inicio efectivo de campo"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Corte último protocolo"]
    ] : [
      ["Protocolos totales recibidos (N)", String(m.totalN), "Registro íntegro en servidor"],
      ["Protocolos psicométricamente válidos (n)", `${m.validN} (${validPct})`, "Superan tiempo y consistencia"],
      ["Marcados para revisión / excluidos", String(m.flaggedN), "Velocidad o patrón plano"],
      ["Cobertura de consentimiento", `${m.consN} / ${m.totalN} (${consPct})`, `Previo al Ítem 1 (v${getConsentVersion(m.jur)})`],
      ["Fecha del primer registro (UTC)", m.firstRecordUtc, "Inicio efectivo de campo"],
      ["Fecha del último registro (UTC)", m.lastRecordUtc, "Corte último protocolo"]
    ];

    const c1 = 64, c2 = 46, c3 = CW - c1 - c2;
    doc.setFillColor(...SWISS.paperTintRgb); doc.rect(M, y, CW, 7, "F");
    doc.setDrawColor(...SWISS.inkDeepRgb); doc.setLineWidth(0.45); doc.line(M, y, W - M, y);
    doc.setLineWidth(0.3); doc.line(M, y + 7, W - M, y + 7);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("INDICADOR AUDITABLE", M + 2, y + 4.7);
    doc.text("REGISTRO VERIFICADO", M + c1 + 2, y + 4.7);
    doc.text("CRITERIO TÉCNICO", M + c1 + c2 + 2, y + 4.7);
    y += 7;

    tblRows.forEach((r, idx) => {
      const rh = 8;
      if (idx % 2 === 1) { doc.setFillColor(250, 251, 253); doc.rect(M, y, CW, rh, "F"); }
      doc.setFont("helvetica", idx === 1 || idx === 5 ? "bold" : "normal"); doc.setFontSize(7.9);
      doc.setTextColor(...SWISS.bodyRgb);
      doc.text(doc.splitTextToSize(r[0], c1 - 3)[0] || "", M + 2, y + 5.2);
      doc.setFont("helvetica", "bold"); doc.setTextColor(...SWISS.inkDeepRgb);
      doc.text(r[1], M + c1 + 2, y + 5.2);
      doc.setFont("helvetica", "normal"); doc.setTextColor(...SWISS.slateRgb);
      doc.text(doc.splitTextToSize(r[2], c3 - 3)[0] || "", M + c1 + c2 + 2, y + 5.2);
      y += rh;
      doc.setDrawColor(...(idx === tblRows.length - 1 ? SWISS.inkDeepRgb : SWISS.ruleSoftRgb));
      doc.setLineWidth(idx === tblRows.length - 1 ? 0.35 : 0.18);
      doc.line(M, y, W - M, y);
    });

    y += 10;
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.8); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("II. CONTROLES DE INTEGRIDAD, PRIVACIDAD Y ALCANCE METODOLÓGICO", M, y);
    y += 2;
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.25); doc.line(M, y, W - M, y);
    y += 5.5;
    [
      "1. Privacidad por diseño: BIVEC Open Lab no solicita ni almacena nombres civiles, documentos de identidad, correos ni direcciones IP asociadas a las respuestas.",
      "2. Auditoría automática: cada protocolo se evalúa según tiempo activo, patrón uniforme (LongString) y consistencia interna conforme a estándares AERA / APA / NCME e ITC.",
      "3. Alcance: certifica la recolección digital, las marcas temporales del primer y último registro y las métricas agregadas de calidad; no sustituye cartas de autorización firmadas por centros anfitriones."
    ].forEach(n => {
      const ls = doc.splitTextToSize(n, CW);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8.1); doc.setTextColor(...SWISS.bodyRgb);
      doc.text(ls, M, y);
      y += ls.length * 4.2 + 3.2;
    });

    const boxY = 224;
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("III. VERIFICACIÓN CRIPTOGRÁFICA INDEPENDIENTE", M, boxY - 2.5);
    doc.setFillColor(...SWISS.paperTintRgb); doc.rect(M, boxY, CW, 36, "F");
    doc.setDrawColor(...SWISS.inkDeepRgb); doc.setLineWidth(0.5); doc.line(M, boxY, W - M, boxY);
    doc.setLineWidth(0.3); doc.line(M, boxY + 36, W - M, boxY + 36);

    drawQrPdf(doc, qrFactory, m.qrVerifyUrl, M + 3, boxY + 4, 28);
    const tx = M + 35;
    doc.setFont("helvetica", "bold"); doc.setFontSize(8.3); doc.setTextColor(...SWISS.inkDeepRgb);
    doc.text("Certificado verificable en vivo y offline", tx, boxY + 8);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...SWISS.bodyRgb);
    doc.text(doc.splitTextToSize("Escanea el QR o abre el enlace para confirmar las cifras y fechas del estudio en el registro público de BIVEC.", CW - 88), tx, boxY + 13);
    doc.setFont("courier", "bold"); doc.setFontSize(7.6); doc.setTextColor(...SWISS.sealOkRgb);
    doc.text(`Sello: ${m.seal}`, tx, boxY + 24.5);
    doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(...SWISS.navyRgb);
    doc.text(`Abrir somosbivec.com/v/?c=${m.study.code || ""} ->`, tx, boxY + 30.5);
    doc.link(tx, boxY + 26.8, 78, 5.5, { url: m.qrVerifyUrl });

    drawDoubleRuleSealPdf(doc, W - M - 46, boxY + 4, 46, 28, {
      isDraft: m.totalN === 0, verdict: m.totalN > 0 ? "VERIFICADO" : "ACTIVO",
      sub: "ECDSA P-256 · 0 PII", line1: `SELLO: ${String(m.seal).slice(0, 16)}`, line2: `CORTE: ${m.lastShortDate}`
    });

    doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.25); doc.line(M, 274, M + 68, 274);
    doc.setFont("helvetica", "normal"); doc.setFontSize(7.4); doc.setTextColor(...SWISS.microRgb);
    doc.text(m.evalName ? `Responsable: ${m.evalName}` : "Firma del investigador", M, 278);
    doc.text(`Último registro: ${m.lastRecordUtc}`, W - M, 278, { align: "right" });
    doc.setDrawColor(...SWISS.ruleStrongRgb); doc.setLineWidth(0.3); doc.line(M, 283, W - M, 283);
    doc.setFontSize(7.1);
    doc.text(`BIVEC Open Lab · somosbivec.com/v/ · Emitido ${new Date().toISOString().slice(0, 10)} (UTC)`, M, 287.5);
    doc.text("Estándar AERA / APA / NCME · ITC · Sin datos personales", W - M, 287.5, { align: "right" });

    const certFname = `Constancia_Aplicacion_${safeCode}.pdf`;
    if (global.BivecDownload && typeof global.BivecDownload.smartDownload === "function") {
      await global.BivecDownload.smartDownload(doc.output("blob"), certFname);
    } else {
      doc.save(certFname);
    }
    return true;
  }

  /** En el celular la hoja se ve pequeña: con la lupa se lee completa antes de descargarla. */
  function ampliable(wrap, canvas, titulo) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "bvcc-btn soft"; b.style.marginTop = ".6rem";
    b.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M7.5 10.5h6M10.5 7.5v6"/></svg> Ampliar para leer';
    const ver = () => {
      const abre = () => global.BivecVisor.imagen(canvas, titulo);
      if (global.BivecVisor) return abre();
      const s = document.createElement("script"); s.src = "/shared/bivec-visor.js?v=20261231v467"; s.onload = abre; document.head.appendChild(s);
    };
    b.onclick = ver; canvas.style.cursor = "zoom-in"; canvas.onclick = ver; wrap.appendChild(b);
  }

  async function openAnexoModal(opts) {
    const { bg, card } = ensureModal();
    const m = resolveStudyMetrics(opts);
    const titleLbl = m.isIndividual
      ? "Constancia de Consentimiento Informado"
      : (m.c.code === "ES" ? "Hoja de Información y Consentimiento Informado" : "Consentimiento Informado para Anexo");
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">${m.isTpl ? `Modelo previo · ${esc(m.c.name)} (${esc(m.c.committeeAcronym)})` : (m.isIndividual ? `Evaluación individual · ${esc(m.c.name)}` : `Marco ético · ${esc(m.c.name)} (${esc(m.c.committeeAcronym)})`)}</span>
          <h3 class="bvcc-h">${esc(titleLbl)}</h3>
          <p class="bvcc-sub">${m.isTpl ? "Borrador listo para comité de ética (sin sello de recolección)." : `Último registro: <strong>${esc(m.lastRecordUtc)}</strong> · Sello: <span class="bvcc-seal">${esc(m.seal)}</span>`}</p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      <div id="bvccPrevWrap" class="bvcc-prev-wrap">
        <div style="padding:2rem 1rem;font-size:.84rem;color:#64748B;">Generando vista previa editorial de alta resolución...</div>
      </div>
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn primary-full" id="bvccDlPng" disabled>Descargar Imagen para Anexo (.png)</button>
        <button type="button" class="bvcc-btn soft" id="bvccDlDocx" disabled>Anexo listo en Word (.docx)</button>
        <button type="button" class="bvcc-btn soft" id="bvccDlPdf" disabled>Descargar PDF A4</button>
        ${(!m.isTpl && m.qrVerifyUrl) ? `<button type="button" class="bvcc-btn soft" id="bvccCopyUrl">Copiar enlace /v/</button><a class="bvcc-btn soft" href="${esc(m.qrVerifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir verificación ↗</a>` : ""}
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    const copyUrlBtn1 = document.getElementById("bvccCopyUrl");
    if (copyUrlBtn1 && m.qrVerifyUrl) {
      copyUrlBtn1.onclick = () => {
        if (window.BivecCopy) window.BivecCopy(m.qrVerifyUrl, copyUrlBtn1, "✓ Enlace copiado");
        else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(m.qrVerifyUrl).then(() => { copyUrlBtn1.textContent = "✓ Enlace copiado"; setTimeout(() => { copyUrlBtn1.textContent = "Copiar enlace /v/"; }, 1800); });
        }
      };
    }
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    try {
      const canvas = await renderAnexoCanvas(opts);
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) { wrap.innerHTML = ""; wrap.appendChild(canvas); ampliable(wrap, canvas, titleLbl); }
      const safeCode = String(m.study.code || "ESTUDIO").replace(/[^A-Za-z0-9_-]/g, "_");
      const pngBtn = document.getElementById("bvccDlPng");
      const docxBtn = document.getElementById("bvccDlDocx");
      const pdfBtn = document.getElementById("bvccDlPdf");

      if (pngBtn) {
        pngBtn.disabled = false;
        pngBtn.onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `Consentimiento_Informado_${safeCode}.png`;
          a.click();
        };
      }
      if (docxBtn) {
        docxBtn.disabled = false;
        docxBtn.onclick = async () => {
          docxBtn.disabled = true; docxBtn.textContent = "Generando Word...";
          try {
            const lib = await ensureDocxLib();
            if (lib && lib.downloadImageAnnexDocx) {
              const targetHref = m.isTpl ? "https://somosbivec.com/herramientas/consentimiento-informado-tesis/" : (m.offlineVerifyUrl || m.qrVerifyUrl);
              lib.downloadImageAnnexDocx({
                filename: `Consentimiento_Informado_${safeCode}.docx`,
                annexHeading: titleLbl,
                annexSubtitle: `${m.instName} · ${m.c.name} (${m.c.shortLaw})`,
                pngDataUrl: canvas.toDataURL("image/png"),
                widthPx: canvas.width,
                heightPx: canvas.height,
                verifyUrl: targetHref,
                captionText: m.isTpl
                  ? `Modelo de consentimiento informado adaptado a ${m.c.shortLaw} (sin datos personales), generado en BIVEC Open Lab (${targetHref}).`
                  : `Constancia electrónica de consentimiento informado emitida por BIVEC Open Lab (${m.coverageTxt}; último registro: ${m.lastRecordUtc}; sello ${m.seal}). Verificación oficial: ${targetHref}.`,
                toolSlug: "anexo-consentimiento-word"
              });
            }
          } finally {
            docxBtn.disabled = false; docxBtn.textContent = "Anexo listo en Word (.docx)";
          }
        };
      }
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.onclick = async () => {
          pdfBtn.textContent = "Generando PDF..."; pdfBtn.disabled = true;
          try {
            const ok = await downloadConsentVectorPdf(opts, safeCode);
            if (!ok && pngBtn) pngBtn.click();
          } finally {
            pdfBtn.textContent = "Descargar PDF A4"; pdfBtn.disabled = false;
          }
        };
      }
    } catch (e) {
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) wrap.innerHTML = `<div style="padding:1rem;color:#991B1B;font-size:.82rem;">No se pudo generar la vista previa: ${esc(e.message || e)}</div>`;
    }
  }

  async function openVerificationAnnexModal(opts) {
    const { bg, card } = ensureModal();
    const m = resolveStudyMetrics(opts);
    if (m.isIndividual) {
      // Clinical 1-person mode should ALWAYS show Consentimiento Informado, never group sample certificate!
      return openAnexoModal(opts);
    }
    card.innerHTML = `
      <div class="bvcc-top">
        <div>
          <span class="bvcc-kicker">${m.bat ? "Constancia de campo · Batería combinada (2 tests)" : "Constancia de campo · Evidencia de aplicación"}</span>
          <h3 class="bvcc-h">Certificado de Aplicación y Muestra</h3>
          <p class="bvcc-sub">${m.bat ? `Emparejados completos: <strong>${m.bat.paired_n ?? 0}</strong> · ` : `Muestra: <strong>${m.validN} válidos de ${m.totalN}</strong> · `}Último registro: <strong>${esc(m.lastRecordUtc)}</strong> · Sello: <span class="bvcc-seal">${esc(m.seal)}</span></p>
        </div>
        <button type="button" class="bvcc-x" id="bvccClose" aria-label="Cerrar">&times;</button>
      </div>
      <div id="bvccPrevWrap" class="bvcc-prev-wrap">
        <div style="padding:2rem 1rem;font-size:.84rem;color:#64748B;">Generando constancia oficial de alta resolución...</div>
      </div>
      <div class="bvcc-acts">
        <button type="button" class="bvcc-btn primary-full" id="bvccV2Png" disabled>Descargar Imagen para Anexo (.png)</button>
        <button type="button" class="bvcc-btn soft" id="bvccV2Docx" disabled>Anexo listo en Word (.docx)</button>
        <button type="button" class="bvcc-btn soft" id="bvccV2Pdf" disabled>Descargar PDF A4</button>
        <button type="button" class="bvcc-btn soft" id="bvccV2CopyUrl">Copiar enlace /v/</button>
        <a class="bvcc-btn soft" href="${esc(m.qrVerifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir verificación ↗</a>
      </div>
    `;
    bg.classList.add("open");
    pushConsentHist();
    document.getElementById("bvccClose").onclick = () => closeModal(false);
    const copyUrlBtn2 = document.getElementById("bvccV2CopyUrl");
    if (copyUrlBtn2 && m.qrVerifyUrl) {
      copyUrlBtn2.onclick = () => {
        if (window.BivecCopy) window.BivecCopy(m.qrVerifyUrl, copyUrlBtn2, "✓ Enlace copiado");
        else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(m.qrVerifyUrl).then(() => { copyUrlBtn2.textContent = "✓ Enlace copiado"; setTimeout(() => { copyUrlBtn2.textContent = "Copiar enlace /v/"; }, 1800); });
        }
      };
    }
    bg.onclick = ev => { if (ev.target === bg) closeModal(false); };

    try {
      const canvas = await renderVerificationAnnexCanvas(opts);
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) { wrap.innerHTML = ""; wrap.appendChild(canvas); ampliable(wrap, canvas, titleLbl); }
      const safeCode = String(m.study.code || "ESTUDIO").replace(/[^A-Za-z0-9_-]/g, "_");
      const pngBtn = document.getElementById("bvccV2Png");
      const docxBtn = document.getElementById("bvccV2Docx");
      const pdfBtn = document.getElementById("bvccV2Pdf");

      if (pngBtn) {
        pngBtn.disabled = false;
        pngBtn.onclick = () => {
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `Constancia_Aplicacion_${safeCode}.png`;
          a.click();
        };
      }
      if (docxBtn) {
        docxBtn.disabled = false;
        docxBtn.onclick = async () => {
          docxBtn.disabled = true; docxBtn.textContent = "Generando Word...";
          try {
            const lib = await ensureDocxLib();
            if (lib && lib.downloadImageAnnexDocx) {
              const targetHref = m.offlineVerifyUrl || m.qrVerifyUrl;
              lib.downloadImageAnnexDocx({
                filename: `Constancia_Aplicacion_${safeCode}.docx`,
                annexHeading: "Constancia Técnica de Aplicación Digital y Verificación de Datos",
                annexSubtitle: `${m.instName} · Estudio ${m.study.code || ""}`,
                pngDataUrl: canvas.toDataURL("image/png"),
                widthPx: canvas.width,
                heightPx: canvas.height,
                verifyUrl: targetHref,
                captionText: `Constancia técnica emitida por BIVEC Open Lab (N = ${m.totalN} recibidos, n = ${m.validN} válidos; primer registro: ${m.firstRecordUtc}; último registro: ${m.lastRecordUtc}; sello ${m.seal}). Verificación oficial: ${targetHref}.`,
                toolSlug: "anexo-verificacion-word"
              });
            }
          } finally {
            docxBtn.disabled = false; docxBtn.textContent = "Anexo listo en Word (.docx)";
          }
        };
      }
      if (pdfBtn) {
        pdfBtn.disabled = false;
        pdfBtn.onclick = async () => {
          pdfBtn.textContent = "Generando PDF..."; pdfBtn.disabled = true;
          try {
            const ok = await downloadVerificationVectorPdf(opts, safeCode);
            if (!ok && pngBtn) pngBtn.click();
          } finally {
            pdfBtn.textContent = "Descargar PDF A4"; pdfBtn.disabled = false;
          }
        };
      }
    } catch (e) {
      const wrap = document.getElementById("bvccPrevWrap");
      if (wrap) wrap.innerHTML = `<div style="padding:1rem;color:#991B1B;font-size:.82rem;">No se pudo generar la vista previa: ${esc(e.message || e)}</div>`;
    }
  }

  global.BivecConsent = {
    __v: "2026.12.20-swiss22",
    COUNTRIES,
    COUNTRY_ORDER,
    getCountry,
    getConsentVersion,
    detectBrowserJurisdiction,
    fetchGeoJurisdiction,
    resolveDefaultJurisdiction,
    resolveDefaultJurisdictionAsync,
    populateJurisdictionSelect,
    getCrisisHelpline,
    formatInstrumentLabel,
    buildShortSummary,
    buildFullClauses,
    openFullSheet,
    requireConsentGate,
    drawTypographicWordmarkCanvas,
    drawDoubleRuleSealCanvas,
    renderAnexoCanvas,
    renderVerificationAnnexCanvas,
    openAnexoModal,
    openVerificationAnnexModal,
    closeModal
  };
})(window);

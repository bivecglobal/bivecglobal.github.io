/* BIVEC Open Lab: directorio de líneas de crisis.
   ARCHIVO GENERADO por tools/build_crisis_lines.js. Edita shared/crisis-lines.json, no este archivo. */
(function (global) {
  "use strict";
  const DATA = {"schema_version":"2.0.0","updated_on":"2027-01-01","scope":"22 países o territorios hispanohablantes y una opción internacional (INT). Los números de emergencia provienen del directorio anterior y están pendientes de una verificación propia.","fallback_url":"https://findahelpline.com/","countries":[{"iso":"AR","country":"Argentina","emergency":{"tel":"911","display":"911 / 107"},"lines":[{"name":"Línea Nacional de Salud Mental (Ministerio de Salud)","tel":"08009990091","display":"0800-999-0091","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.argentina.gob.ar/node/513585","source_type":"oficial","checked_on":"2027-01-01","status":"verificada"},{"name":"Asistencia al Suicida (CAS Buenos Aires / Nacional)","tel":"135","display":"135 (CABA/GBA) · 0800-345-1435 (todo el país)","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.asistenciaalsuicida.org.ar/","source_type":"operador","checked_on":"2027-01-01","status":"verificada"}]},{"iso":"BO","country":"Bolivia","timezone":"America/La_Paz","emergency":{"tel":"110","display":"110 / 911"},"lines":[{"name":"Familia Segura (UNICEF)","tel":"800113040","display":"800 11 3040","hours":{"type":"limited","text":"todos los días, 06:00 a 24:00","open":[{"days":[0,1,2,3,4,5,6],"from":"06:00","to":"24:00"}]},"source_url":"https://www.unicef.org/bolivia/comunicados-prensa/familia-segura-atendi%C3%B3-110-mil-llamadas-en-tres-a%C3%B1os-la-salud-mental-es","source_type":"operador","checked_on":"2026-12-28","status":"verificada","whatsapp":"+59177797667"}]},{"iso":"CL","country":"Chile","emergency":{"tel":"131","display":"131"},"lines":[{"name":"Prevención del Suicidio (MINSAL)","tel":"*4141","display":"*4141","hours":{"type":"24_7","text":"24 horas, solo desde celulares"},"source_url":"https://www.minsal.cl/linea-de-atencion-4141-no-estas-solo-no-estas-sola/","source_type":"oficial","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"CO","country":"Colombia","emergency":{"tel":"123","display":"123"},"lines":[{"name":"Línea nacional de salud mental (MinSalud)","tel":"106","display":"106","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VS/PP/ET/directorio-salud-mental-prevencion-suicidio-minsalud.pdf","source_type":"oficial","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"CR","country":"Costa Rica","timezone":"America/Costa_Rica","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Aquí Estoy (Colegio de Psicología)","tel":"8002737869","display":"800-273-7869","hours":{"type":"unknown","text":"horario limitado; las fuentes no coinciden"},"source_url":"https://obs.ucr.ac.cr/wp-content/uploads/2026/08/Directorio-agosto-2026.pdf","source_type":"secundaria","checked_on":"2026-12-28","status":"conflicto","note":"UCR 2026: L-V 08:00-12:00 y 13:00-17:00. Otras fuentes: tarde y noche."}]},{"iso":"CU","country":"Cuba","timezone":"America/Havana","emergency":{"tel":"104","display":"104"},"lines":[{"name":"Línea Confidencial","tel":"103","display":"103","hours":{"type":"unknown","text":"horario actual sin confirmar"},"source_url":"https://www.paho.org/es/cuba-estrategia-atencion-integral-frente-al-covid-19","source_type":"secundaria","checked_on":"2026-12-28","status":"pendiente","note":"La OPS la describió como 24 horas durante la pandemia."}]},{"iso":"DO","country":"República Dominicana","timezone":"America/Santo_Domingo","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Cuida tu Salud Mental (Ministerio de Salud)","tel":"811","display":"811 (antes 809-200-1400)","hours":{"type":"unknown","text":"horario sin confirmar"},"source_url":"https://eldinero.com.do/359638/gobierno-fortalece-atencion-en-salud-mental-con-mas-unidades-y-especialistas/","source_type":"prensa","checked_on":"2026-12-28","status":"conflicto","note":"Prensa de 2026 anuncia el 811 en reemplazo del 809-200-1400; otra fuente cita 711."}]},{"iso":"EC","country":"Ecuador","timezone":"America/Guayaquil","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea de salud mental (MSP)","tel":"171","display":"171 opción 6","hours":{"type":"limited","text":"07:00 a 20:00 según el MSP; fuera de ese horario no está confirmado","open":[{"days":[0,1,2,3,4,5,6],"from":"07:00","to":"20:00"}]},"source_url":"https://www.salud.gob.ec/?p=77493","source_type":"oficial","checked_on":"2026-12-28","status":"conflicto","note":"Nota del MSP de enero de 2023. Diario Expreso indica 24/7."}]},{"iso":"ES","country":"España","emergency":{"tel":"112","display":"112"},"lines":[{"name":"Atención a la conducta suicida (Ministerio de Sanidad)","tel":"024","display":"024","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.sanidad.gob.es/linea024/home.htm","source_type":"oficial","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"GQ","country":"Guinea Ecuatorial","timezone":"Africa/Malabo","emergency":{"tel":"112","display":"112 / 115"},"lines":[]},{"iso":"GT","country":"Guatemala","timezone":"America/Guatemala","emergency":{"tel":"122","display":"110 / 122 / 123"},"lines":[{"name":"Apoyo psicológico ALMA (FUNDEGUA)","tel":"1582","display":"1582","hours":{"type":"limited","text":"lunes a viernes, 07:00 a 19:00","open":[{"days":[1,2,3,4,5],"from":"07:00","to":"19:00"}]},"source_url":"https://emisorasunidas.com/tendencias/2026/09/09/apoyo-psicologico-inmediato-en-guatemala/","source_type":"prensa","checked_on":"2026-12-28","status":"verificada","whatsapp":"+50230071582"}]},{"iso":"HN","country":"Honduras","timezone":"America/Tegucigalpa","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Teléfono de la Esperanza","tel":"150","display":"150","hours":{"type":"limited","text":"lunes a viernes, 08:00 a 20:00","open":[{"days":[1,2,3,4,5],"from":"08:00","to":"20:00"}]},"source_url":"https://www.laprensa.hn/honduras/salud-mental-suicidios-honduras-enfermedades-mentales-depresion-KVLP1327962","source_type":"prensa","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"MX","country":"México","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea de la Vida (CONASAMA)","tel":"8009112000","display":"800 911 2000","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.paho.org/es/noticias/18-6-2024-celebran-25-anos-linea-vida","source_type":"organismo internacional","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"NI","country":"Nicaragua","timezone":"America/Managua","emergency":{"tel":"128","display":"128 / 118"},"lines":[]},{"iso":"PA","country":"Panamá","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Tu Vida Importa (MIDES)","tel":"147","display":"147","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.telemetro.com/nacionales/necesitas-ayuda-linea-147-del-mides-no-estas-solo-n6053730","source_type":"prensa","checked_on":"2026-12-28","status":"verificada","whatsapp":"+50766942747"}]},{"iso":"PE","country":"Perú","emergency":{"tel":"106","display":"106 / 911"},"lines":[{"name":"Salud mental (MINSA)","tel":"113","display":"113 opción 5","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.gob.pe/institucion/minsa/noticias/1445771-minsa-ofrece-atencion-gratuita-en-salud-mental-ante-casos-de-violencia-y-acoso-escolar","source_type":"oficial","checked_on":"2026-12-28","status":"verificada","whatsapp":"+51955557000"}]},{"iso":"PR","country":"Puerto Rico","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea PAS (ASSMCA)","tel":"988","display":"988 o 1-800-981-0023","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://docs.pr.gov/files/ASSMCA/Op%C3%BAsculos/L%C3%ADnea%20PAS/BROCHURE%20-%20988%20GRIS.pdf","source_type":"oficial","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"PY","country":"Paraguay","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea de crisis (Ministerio de Salud)","tel":"155","display":"155","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.hoy.com.py/nacionales/2026/09/10/dia-mundial-para-prevencion-del-suicidio-cambiemos-la-narrativa-lo-que-te-pasa-importa","source_type":"prensa","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"SV","country":"El Salvador","emergency":{"tel":"911","display":"911 / 132"},"lines":[{"name":"ISSS Te Escucha","tel":"70711302","display":"7071-1302","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.eldiariodehoy.com/?p=34425","source_type":"prensa","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"US","country":"Estados Unidos (Español)","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea de Prevención del Suicidio y Crisis","tel":"988","display":"988, opción 2","hours":{"type":"24_7","text":"24 horas; también SMS «AYUDA» al 988"},"source_url":"https://988lifeline.org/get-help/","source_type":"operador","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"UY","country":"Uruguay","emergency":{"tel":"911","display":"911"},"lines":[{"name":"Línea Vida (ASSE)","tel":"08000767","display":"0800 0767 o *0767","hours":{"type":"24_7","text":"24 horas"},"source_url":"https://www.gub.uy/ministerio-salud-publica/comunicacion/publicaciones/normativa-sobre-prevencion-del-suicidio","source_type":"oficial","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"VE","country":"Venezuela","timezone":"America/Caracas","emergency":{"tel":"911","display":"911"},"lines":[{"name":"LAPSI (Federación de Psicólogos)","tel":"02124163116","display":"0212-416-3116 / 0424-290-7338","hours":{"type":"limited","text":"viernes a domingo, 08:00 a 20:00","open":[{"days":[5,6,0],"from":"08:00","to":"20:00"}]},"source_url":"https://eldiario.com/2024/10/10/donde-acudir-ayuda-gratuita-salud-mental/","source_type":"prensa","checked_on":"2026-12-28","status":"verificada"}]},{"iso":"INT","country":"Otro país","emergency":null,"lines":[]}]};
  const FALLBACK = DATA.fallback_url;
  const BY_ISO = {};
  DATA.countries.forEach(c => { BY_ISO[c.iso] = c; });

  // Verified international crisis helplines for EN, PT and FR (kept separate from ES DATA.countries to preserve 22-country Hispanic directory parity).
  const INTL = {
    BR: { iso: "BR", country: { pt: "Brasil", en: "Brazil", fr: "Brésil", es: "Brasil" }, emergency: { tel: "192", display: "192 (SAMU) / 190" }, lines: [{ name: "CVV — Centro de Valorização da Vida", tel: "188", display: "188", hours: { type: "24_7", text: { pt: "24 horas", en: "24/7", fr: "24 h/24", es: "24 horas" } } }] },
    PT: { iso: "PT", country: { pt: "Portugal", en: "Portugal", fr: "Portugal", es: "Portugal" }, emergency: { tel: "112", display: "112" }, lines: [{ name: "Linha Nacional de Prevenção do Suicídio / SNS 24", tel: "1411", display: "1411 / 808 24 24 24", hours: { type: "24_7", text: { pt: "24 horas", en: "24/7", fr: "24 h/24", es: "24 horas" } } }] },
    US_EN: { iso: "US", country: { en: "United States", pt: "Estados Unidos", fr: "États-Unis", es: "Estados Unidos" }, emergency: { tel: "911", display: "911" }, lines: [{ name: "988 Suicide & Crisis Lifeline", tel: "988", display: { en: "988 (call or text)", fr: "988 (appel ou SMS)", pt: "988 (ligação ou SMS)", es: "988 (llamada o SMS)" }, hours: { type: "24_7", text: { en: "24/7", pt: "24 horas", fr: "24 h/24", es: "24 horas" } } }] },
    GB: { iso: "GB", country: { en: "United Kingdom", pt: "Reino Unido", fr: "Royaume-Uni", es: "Reino Unido" }, emergency: { tel: "999", display: "999" }, lines: [{ name: "Samaritans / NHS 111 (option 2)", tel: "116123", display: "116 123 / 111", hours: { type: "24_7", text: { en: "24/7", pt: "24 horas", fr: "24 h/24", es: "24 horas" } } }] },
    CA: { iso: "CA", country: { en: "Canada", pt: "Canadá", fr: "Canada", es: "Canadá" }, emergency: { tel: "911", display: "911" }, lines: [{ name: "988 Suicide Crisis Helpline / 988 Ligne d’aide en cas de crise", tel: "988", display: { en: "988 (call or text)", fr: "988 (appel ou texto)", pt: "988 (ligação ou SMS)", es: "988 (llamada o SMS)" }, hours: { type: "24_7", text: { en: "24/7", pt: "24 horas", fr: "24 h/24", es: "24 horas" } } }] },
    AU: { iso: "AU", country: { en: "Australia", pt: "Austrália", fr: "Australie", es: "Australia" }, emergency: { tel: "000", display: "000" }, lines: [{ name: "Lifeline Australia", tel: "131114", display: "13 11 14", hours: { type: "24_7", text: { en: "24/7", pt: "24 horas", fr: "24 h/24", es: "24 horas" } } }] },
    FR: { iso: "FR", country: { fr: "France", en: "France", pt: "França", es: "Francia" }, emergency: { tel: "15", display: "15 (SAMU) / 112" }, lines: [{ name: "Numéro national de prévention du suicide", tel: "3114", display: "3114", hours: { type: "24_7", text: { fr: "24 h/24, 7 j/7", en: "24/7", pt: "24 horas", es: "24 horas" } } }] },
    BE: { iso: "BE", country: { fr: "Belgique", en: "Belgium", pt: "Bélgica", es: "Bélgica" }, emergency: { tel: "112", display: "112" }, lines: [{ name: "Centre de Prévention du Suicide", tel: "080032123", display: "0800 32 123", hours: { type: "24_7", text: { fr: "24 h/24, 7 j/7", en: "24/7", pt: "24 horas", es: "24 horas" } } }] },
    CH: { iso: "CH", country: { fr: "Suisse", en: "Switzerland", pt: "Suíça", es: "Suiza" }, emergency: { tel: "144", display: "144 / 112" }, lines: [{ name: "La Main Tendue / Die Dargebotene Hand", tel: "143", display: "143", hours: { type: "24_7", text: { fr: "24 h/24, 7 j/7", en: "24/7", pt: "24 horas", es: "24 horas" } } }] }
  };

  const T = {
    es: { others: "Más opciones: findahelpline.com.", find: "Buscar ayuda en mi país (findahelpline.com)", imm: "Si hay peligro inmediato, llama al número de emergencias de tu país.", call: d => `Llamar: ${d}`, callEm: d => `Llamar a emergencias: ${d}`, hrs: h => `Horario: ${h}.`, immEm: d => `Si hay peligro inmediato, llama a emergencias: ${d}.`, noLine: "No encontramos una línea nacional de apoyo.", closed: (n, d, h) => `${n}, ${d}: ahora puede estar cerrada. Horario: ${h}.`, descInt: "Emergencias de tu país o directorio findahelpline.com", emLbl: "Emergencias", intCty: "Otro país", wa: w => `WhatsApp: ${w}.` },
    en: { others: "More options: findahelpline.com.", find: "Find free support in my country (findahelpline.com)", imm: "If you are in immediate danger, call your local emergency number.", call: d => `Call: ${d}`, callEm: d => `Call emergency services: ${d}`, hrs: h => `Hours: ${h}.`, immEm: d => `If you are in immediate danger, call emergency services: ${d}.`, noLine: "No national support helpline listed.", closed: (n, d, h) => `${n}, ${d}: may be closed right now. Hours: ${h}.`, descInt: "Local emergency services or findahelpline.com directory", emLbl: "Emergency", intCty: "Other country", wa: w => `WhatsApp: ${w}.` },
    pt: { others: "Mais opções: findahelpline.com.", find: "Buscar ajuda no meu país (findahelpline.com)", imm: "Se houver perigo imediato, ligue para o número de emergência do seu país.", call: d => `Ligar: ${d}`, callEm: d => `Ligar para emergência: ${d}`, hrs: h => `Horário: ${h}.`, immEm: d => `Se houver perigo imediato, ligue para emergência: ${d}.`, noLine: "Não encontramos uma linha nacional de apoio.", closed: (n, d, h) => `${n}, ${d}: pode estar fechada agora. Horário: ${h}.`, descInt: "Emergência do seu país ou diretório findahelpline.com", emLbl: "Emergência", intCty: "Outro país", wa: w => `WhatsApp: ${w}.` },
    fr: { others: "Autres options : findahelpline.com.", find: "Trouver de l’aide dans mon pays (findahelpline.com)", imm: "En cas de danger immédiat, appelez le numéro d’urgence de votre pays.", call: d => `Appeler : ${d}`, callEm: d => `Appeler les urgences : ${d}`, hrs: h => `Horaires : ${h}.`, immEm: d => `En cas de danger immédiat, appelez les urgences : ${d}.`, noLine: "Aucune ligne nationale d’écoute répertoriée.", closed: (n, d, h) => `${n}, ${d} : peut être fermée actuellement. Horaires : ${h}.`, descInt: "Urgences de votre pays ou répertoire findahelpline.com", emLbl: "Urgences", intCty: "Autre pays", wa: w => `WhatsApp : ${w}.` }
  };

  function detectLang(lang) {
    if (lang) { const s = String(lang).slice(0, 2).toLowerCase(); if (T[s]) return s; }
    if (global.BivecI18n && typeof global.BivecI18n.getLang === "function") return global.BivecI18n.getLang();
    if (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) {
      const s = document.documentElement.lang.slice(0, 2).toLowerCase();
      if (T[s]) return s;
    }
    return "es";
  }

  function lookup(iso, lang) {
    const code = String(iso || "").toUpperCase();
    if (code === "US" && lang !== "es") return INTL.US_EN;
    if (INTL[code]) return INTL[code];
    return BY_ISO[code] || BY_ISO.INT;
  }

  function locText(v, lang) { return (v && typeof v === "object") ? (v[lang] || v.en || v.es || "") : String(v || ""); }

  function localParts(timezone, now) {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, hourCycle: "h23" });
    const p = {};
    f.formatToParts(now).forEach(x => { p[x.type] = x.value; });
    const hr = Number(p.hour) % 24;
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min: hr * 60 + Number(p.minute) };
  }
  const toMin = s => { const a = s.split(":"); return Number(a[0]) * 60 + Number(a[1]); };

  /** true = abierta, false = fuera de horario, null = no se sabe. */
  function isOpen(country, line, now) {
    if (line.hours.type === "24_7") return true;
    if (line.hours.type !== "limited" || !country.timezone) return null;
    try {
      const t = localParts(country.timezone, now || new Date());
      return line.hours.open.some(w => w.days.includes(t.day) && t.min >= toMin(w.from) && t.min < toMin(w.to));
    } catch (e) { return null; }
  }

  /** Decide qué mostrar primero. Si la línea está cerrada o no hay certeza, van primero emergencias. */
  function resolve(iso, now, lang) {
    const lg = detectLang(lang);
    const tx = T[lg] || T.es;
    const c = lookup(iso, lg);
    const cName = c.iso === "INT" ? tx.intCty : locText(c.country, lg);
    const line = c.lines[0] || null;
    const lineDisp = line ? locText(line.display, lg) : "";
    const open = line ? isOpen(c, line, now) : null;
    if (!c.emergency) {
      return { iso: c.iso, country: cName, line: null, lines: [], open: null, primary: "directory", text: tx.find, href: FALLBACK, external: true,
        details: tx.imm };
    }
    const em = c.emergency;
    const waNote = line && line.whatsapp ? ` ${tx.wa(line.whatsapp)}` : "";
    if (line && open === true) {
      const hTxt = locText(line.hours.text, lg);
      return { iso: c.iso, country: cName, line, lines: c.lines, open, primary: "line", text: tx.call(lineDisp), href: `tel:${line.tel}`, external: false,
        details: `${cName}: ${line.name}. ${tx.hrs(hTxt)}${waNote} ${tx.immEm(em.display)} ${tx.others}` };
    }
    const hTxt = line ? locText(line.hours.text, lg) : "";
    const why = !line ? tx.noLine
      : open === false ? tx.closed(line.name, lineDisp, hTxt)
      : `${line.name}, ${lineDisp}: ${hTxt}.`;
    return { iso: c.iso, country: cName, line, lines: c.lines, open, primary: "emergency", text: tx.callEm(em.display), href: `tel:${em.tel}`, external: false,
      details: `${cName}. ${why}${waNote} ${tx.others}` };
  }

  /** Texto fijo para consentimientos y documentos: siempre incluye el horario. */
  function describe(iso, lang) {
    const lg = detectLang(lang);
    const tx = T[lg] || T.es;
    const c = lookup(iso, lg);
    if (!c.emergency) return tx.descInt;
    return c.lines.map(l => `${l.name}: ${locText(l.display, lg)} (${locText(l.hours.text, lg)})`).concat(`${tx.emLbl}: ${c.emergency.display}`).join(" · ");
  }

  const api = { DATA, INTL, resolve, describe, isOpen, list: () => DATA.countries.slice() };
  global.BivecCrisis = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

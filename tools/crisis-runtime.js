/* BIVEC Open Lab: directorio de líneas de crisis.
   ARCHIVO GENERADO por tools/build_crisis_lines.js. Edita shared/crisis-lines.json, no este archivo. */
(function (global) {
  "use strict";
  const DATA = /*__DATA__*/null;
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

/* BIVEC Open Lab: directorio de líneas de crisis.
   ARCHIVO GENERADO por tools/build_crisis_lines.js. Edita shared/crisis-lines.json, no este archivo. */
(function (global) {
  "use strict";
  const DATA = /*__DATA__*/null;
  const FALLBACK = DATA.fallback_url;
  const BY_ISO = {};
  DATA.countries.forEach(c => { BY_ISO[c.iso] = c; });

  function localParts(timezone, now) {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const p = {};
    f.formatToParts(now).forEach(x => { p[x.type] = x.value; });
    return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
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
  function resolve(iso, now) {
    const c = BY_ISO[String(iso || "").toUpperCase()] || BY_ISO.INT;
    const line = c.lines[0] || null;
    const open = line ? isOpen(c, line, now) : null;
    const others = "Más opciones: findahelpline.com.";
    if (!c.emergency) {
      return { iso: c.iso, country: c.country, line: null, open: null, primary: "directory", text: "Buscar ayuda en mi país (findahelpline.com)", href: FALLBACK, external: true,
        details: "Si hay peligro inmediato, llama al número de emergencias de tu país." };
    }
    const em = c.emergency;
    if (line && open === true) {
      return { iso: c.iso, country: c.country, line, open, primary: "line", text: `Llamar: ${line.display}`, href: `tel:${line.tel}`, external: false,
        details: `${c.country}: ${line.name}. Horario: ${line.hours.text}. Si hay peligro inmediato, llama a emergencias: ${em.display}. ${others}` };
    }
    const why = !line ? "No encontramos una línea nacional de apoyo."
      : open === false ? `${line.name}, ${line.display}: ahora puede estar cerrada. Horario: ${line.hours.text}.`
      : `${line.name}, ${line.display}: ${line.hours.text}.`;
    return { iso: c.iso, country: c.country, line, open, primary: "emergency", text: `Llamar a emergencias: ${em.display}`, href: `tel:${em.tel}`, external: false,
      details: `${c.country}. ${why} ${others}` };
  }

  /** Texto fijo para consentimientos y documentos: siempre incluye el horario. */
  function describe(iso) {
    const c = BY_ISO[String(iso || "").toUpperCase()] || BY_ISO.INT;
    if (!c.emergency) return "Emergencias de tu país o directorio findahelpline.com";
    return c.lines.map(l => `${l.name}: ${l.display} (${l.hours.text})`).concat(`Emergencias: ${c.emergency.display}`).join(" · ");
  }

  const api = { DATA, resolve, describe, isOpen, list: () => DATA.countries.slice() };
  global.BivecCrisis = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

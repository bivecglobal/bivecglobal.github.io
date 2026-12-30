const fs = require("fs"), path = require("path"), assert = require("assert"), vm = require("vm");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const src = read("shared/bivec-informe.js");
// Los cuatro tests usan el mismo informe y la misma pantalla de resultados.
for (const [d, js, m] of [["test-big-five-es", "bfes-app.js", "bf"], ["test-phq-gad-es", "phqgad-app.js", "phq"], ["test-burnout-cbi", "cbi-app.js", "cbi"], ["test-orientacion-vocacional", "vocational-standalone.js", "voc"]]) {
  const h = read(d + "/index.html"); assert(h.includes("/shared/bivec-informe.js?v=") && h.includes("/shared/bivec-informe.css?v="), d);
  assert(read(d + "/" + js).includes("modelos." + m + "("), d + ": no usa el modelo común");
}
const w = { addEventListener() {} }; vm.runInNewContext(src, { window: w, document: { addEventListener() {} }, Date, String, Object, JSON, isNaN, Number });
const M = w.BivecInforme.modelos, txt = m => JSON.stringify(m);
const phq = i9 => M.phq({ res: { phq9: 12, phq9_band: "Moderada", gad7: null, ads16: null }, preguntas: [], respuestas: { PHQ9: i9 }, opciones: ["Ningún día", "Varios días"], nombre: "Ana" });
// Con el ítem 9 marcado, el informe pide valorar el riesgo y da una línea de ayuda; sin marcarlo, no.
assert(/Valorar de forma directa el riesgo/.test(txt(phq(1))) && /Ayuda inmediata/.test(txt(phq(1))));
assert(!/Ayuda inmediata/.test(txt(phq(0))));
// Ítem 9 marcado con total bajo: nunca "seguimiento habitual".
const bajo = txt(M.phq({ res: { phq9: 3, phq9_band: "Mínima", gad7: null, ads16: null }, preguntas: [], respuestas: { PHQ9: 1 }, opciones: ["Ningún día", "Varios días"] }));
assert(!/seguimiento habitual/.test(bajo) && /sea cual sea el puntaje total/.test(bajo));
const e = v => ({ score: v, answered: 6, band: { lbl: "x" } }), cbi = v => txt(M.cbi({ res: { PB: e(v), WB: e(20), CB: { omitted: true }, alertPB75: v >= 75 } }));
assert(/Ayuda disponible/.test(cbi(80)) && !/Ayuda disponible/.test(cbi(30)));
assert(/no reemplazan un diagnóstico/.test(txt(phq(0))));
// Sin plan se conserva la marca; el borrador es propio de cada resultado; nada se envía.
assert(/return pro \? \(\(!E\.mudo && \(E\.centro/.test(src) && /huella\(JSON\.stringify/.test(src) && !/fetch\(|sendBeacon|XMLHttpRequest/.test(src));
// Los dos legales (México y Ecuador) también usan la línea común para la copia personal; el documento del grupo no se toca.
for (const d of ["test-nom-035", "test-riesgo-psicosocial-ecuador"]) { const h = read(d + "/index.html"); assert(h.includes("heroResultado(") && h.includes("/shared/bivec-informe.js?v=") && !/ejemplo real/i.test(h), d); }
assert(/!cfg\.isGroup && !cfg\.returnBytes && global\.BivecInforme/.test(read("shared/psicosocial-panel.js")) && M.mdt && M.nom && M.ats);
// Grupo: el informe del equipo respeta el mínimo de personas, y el PDF que une dos tests ya no depende de una variable que no existe.
assert(M.grupoVoc && /global\.BivecInforme\.abrir\(modeloGrupo/.test(read("orientacion-vocacional/vocational-export.js")));
assert(/a\.suppressed\) \{ F\.push\(\[a\.name, a\.suppressionReason/.test(read("test-burnout-cbi/cbi-b2b-v2.js")));
assert(!/\bBRAND\b/.test(read("shared/bivec-battery-zip.js")) && !/\n\s+renderAnyIntoDoc\(/.test(read("shared/bivec-battery-zip.js")));
// Selección de personal lleva puesto y preguntas de entrevista; la familia nunca lee la respuesta sobre presión familiar.
const v2 = read("test-orientacion-vocacional/vocational-v2-engine.js"), fam = v2.slice(v2.indexOf("function modeloFamilia"), v2.indexOf("/** Guion de entrevista"));
assert(fam.length > 500 && !/presi[oó]n|indecision|triage/i.test(fam) && /family_pressure_confidential_flag/.test(v2.slice(v2.indexOf("function modeloGuion"))));
assert(/sel \? \{ h: "Relación con el puesto"/.test(src));
console.log("PASS: verify_informe_v346");
// v365: ver antes de bajar, QR sin datos personales, frases listas y registro sin siglas de un solo país.
{
  const vis = read("shared/bivec-visor.js"), sel = read("shared/bivec-sello.js"), api = read("functions/api/ops/sello.js"), dl = read("shared/bivec-download.js");
  assert(!/SENESCYT|ACESS/.test(src) && /FRASES/.test(src) && /muestra: 1/.test(src));
  assert(!/fetch\(|sendBeacon/.test(vis.replace(/navigator\.share/g, "")), "el visor no envía el documento");
  assert(/body: JSON\.stringify\(\{ h: hex \}\)/.test(sel) && (sel.match(/fetch\(/g) || []).length === 1, "el sello solo envía la huella");
  assert(/cuerpo\.length > 300/.test(api) && !/puntaje|nombre/i.test(api.split("*/")[1]));
  assert(/\\\.pdf\$\/i\.test\(filename\) && !\(o && o\.directo\)/.test(dl));
  assert(/verificaInforme/.test(read("v/index.html")));
}
// v367: los seis tests terminan con un botón "Ver informe"; lo de pago se ve con marca de agua antes de pagar.
{
  for (const f of ["test-big-five-es/bfes-app.js", "test-phq-gad-es/index.html", "test-burnout-cbi/index.html", "test-orientacion-vocacional/index.html", "test-nom-035/index.html", "test-riesgo-psicosocial-ecuador/index.html"]) assert(/Ver informe</.test(read(f)), f);
  const pp = read("shared/psicosocial-panel.js"), fa = read("shared/bivec-prl-factory.js");
  assert(/muestra: true/.test(pp) && /venta: \{/.test(pp) && !/ppUpgradeChip/.test(pp));
  assert(/muestraPdf\(modeloDe\(spec\)\)/.test(fa) && (fa.match(/BivecPaywall\.open\(/g) || []).length === 1);
}

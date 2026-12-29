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
const e = v => ({ score: v, answered: 6, band: { lbl: "x" } }), cbi = v => txt(M.cbi({ res: { PB: e(v), WB: e(20), CB: { omitted: true }, alertPB75: v >= 75 } }));
assert(/Ayuda disponible/.test(cbi(80)) && !/Ayuda disponible/.test(cbi(30)));
assert(/no reemplazan un diagnóstico/.test(txt(phq(0))));
// Sin plan se conserva la marca; el borrador es propio de cada resultado; nada se envía.
assert(/return pro \? \(E\.centro/.test(src) && /huella\(JSON\.stringify/.test(src) && !/fetch\(|sendBeacon|XMLHttpRequest/.test(src));
console.log("PASS: verify_informe_v346");

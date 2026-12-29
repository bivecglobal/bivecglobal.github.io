const fs = require("fs"), path = require("path"), assert = require("assert");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const au = read("auditoria-ia/auditoria-ia.js"), res = read("segunda-mirada/resultados/index.html"), sig = read("voluntariado/siguiente.js");
// Seis máscaras: se distingue quién escribe, quién contesta y qué se decide.
for (const x of ["Una persona", "La IA le contesta", "¿Esta respuesta ayuda o hace daño?", "Le ayuda", "Le puede hacer daño"]) assert(au.includes(x), "Falta: " + x);
assert(!/Que siga|Detenerla/.test(au), "Vuelve el botón que no se entendía");
// La sugerencia está en las cuatro historias y sus enlaces existen.
for (const [d, j, id] of [["segunda-mirada", "app.js", "mirada"], ["claridad", "claridad.js", "claridad"], ["auditoria-ia", "auditoria-ia.js", "auditoria"], ["lineas-ayuda", "lineas-ayuda.js", "lineas"]]) {
  const h = read(d + "/index.html"); assert(h.indexOf("siguiente.js") > 0 && h.indexOf("siguiente.js") < h.indexOf("./" + j), d + ": orden de scripts");
  assert(read(d + "/" + j).includes('BVSigue?.pinta($("sig"), "' + id + '"'), d + ": sin sugerencia"); assert(sig.includes('"/' + d + '/"')); assert(res.includes('id="' + id + '"'));
}
assert(read("functions/api/ops/mirada/[[path]].js").includes("programas: await programas(db, s)"));
console.log("PASS: verify_voluntariado_v342");

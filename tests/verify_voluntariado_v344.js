const fs = require("fs"), path = require("path"), assert = require("assert");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const api = read("functions/api/ops/mirada/[[path]].js");
// Sin sesgo de orden: la mitad ve las opciones al revés.
for (const f of ["segunda-mirada/app.js", "claridad/claridad.js", "auditoria-ia/auditoria-ia.js"]) assert(/parseInt\(s\.sid\[0\], 16\) % 2 \? L\.reverse\(\)/.test(read(f)), f + ": opciones siempre en el mismo orden");
// Disentir de BIVEC no descarta.
assert(api.includes("extremos < 2") && !api.includes("okV14"));
// Exportar todo exige administrador.
const adminIdx = api.indexOf("await admin(request");
assert(adminIdx > 0 && adminIdx < api.indexOf('=== "respuestas"'));
// Se cuentan partidas, no personas.
assert(!/personas (completaron|participaron|terminaron)/.test(read("estandar/index.html") + read("impacto/index.html") + read("voluntariado/siguiente.js")));
console.log("PASS: verify_voluntariado_v344");

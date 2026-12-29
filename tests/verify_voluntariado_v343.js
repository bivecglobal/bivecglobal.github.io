const fs = require("fs"), path = require("path"), assert = require("assert");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const api = read("functions/api/ops/mirada/[[path]].js"), res = read("segunda-mirada/resultados/index.html"), sig = read("voluntariado/siguiente.js");
// Los datos del voluntariado se muestran, no se descargan.
assert(!/href="\/api\/ops\/mirada\/resultados"/.test(res) && !/creativecommons|"Dataset"/.test(res), "Resultados vuelve a ofrecer la descarga");
assert(api.includes("Sec-Fetch-Site") && !api.includes('licencia: "CC BY'), "La API vuelve a abrir los datos");
for (const f of ["segunda-mirada/app.js", "claridad/claridad.js", "auditoria-ia/auditoria-ia.js", "lineas-ayuda/lineas-ayuda.js", "voluntariado/index.html"]) assert(!read(f).includes("datos abiertos"), f + ": promete datos abiertos");
// Contador honesto: el total solo desde 10 personas.
assert(sig.includes("r.completaron >= 10") && res.includes("s.completaron >= 10"));
assert(api.includes('route === "invitados"'));
console.log("PASS: verify_voluntariado_v343");
// Bolivia y Paraguay no tienen mar: el faro no les habla de costa.
const faro = read("lineas-ayuda/lineas-ayuda.js");
assert(faro.includes("BO: \"Mi faro está junto a un lago") && faro.includes("PY: \"Mi faro está a la orilla de un río") && !/hasta la costa|esta costa/.test(faro));

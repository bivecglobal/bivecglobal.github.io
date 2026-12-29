// v368: lo que se responde nunca va en un riel; el botón principal siempre a mano; calculadoras con subida de archivo
const fs = require("fs"), path = require("path"), assert = require("assert");
const R = path.join(__dirname, ".."), lee = f => fs.readFileSync(path.join(R, f), "utf8");
const m = lee("shared/bivec-movil.js"), a = lee("shared/bivec-accion.js");
assert(/p !== m && !p\.querySelector\(USA\)/.test(m) && /!t\.querySelector\(USA\) && F\.length > 2/.test(m), "ni tarjetas ni tablas con controles pueden ser riel");
assert(/classList\.remove\("bvp-riel"\)/.test(m), "un riel cuyo contenido cambió se deshace");
let n = 0;
for (const d of fs.readdirSync(path.join(R, "herramientas"))) { const f = `herramientas/${d}/index.html`; if (fs.existsSync(path.join(R, f))) { assert(lee(f).includes("bivec-accion.js"), f); n++; } }
for (const f of ["big-five", "phq-9", "gad-7", "phq-gad", "burnout-laboral", "orientacion-vocacional", "nom-035", "riesgo-psicosocial-ecuador", "escala-rosenberg", "studio"]) assert(lee(f + "/index.html").includes("bivec-accion.js"), f);
assert(!/fetch\(|XMLHttpRequest|sendBeacon/.test(a), "los archivos no se envían a ningún lado");
// el código escrito dentro de cada página debe poder leerse entero (una línea mal puesta dejó sin botones el consentimiento)
const vm = require("vm");
for (const d of fs.readdirSync(path.join(R, "herramientas"))) { const f = path.join(R, "herramientas", d, "index.html"); if (!fs.existsSync(f)) continue; for (const s of fs.readFileSync(f, "utf8").matchAll(/<script(?![^>]*(?:src=|json|module|template))[^>]*>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new vm.Script(s[1]), d + ": código roto"); }
console.log("OK v368: " + n + " calculadoras con botón a mano");

// v370: la constancia muestra el final feliz de cada historia, en la página, en la imagen para compartir y en la vista previa
const fs = require("fs"), path = require("path"), assert = require("assert"), R = path.join(__dirname, ".."), lee = f => fs.readFileSync(path.join(R, f), "utf8");
for (const n of ["mirada", "claridad", "auditoria", "lineas"]) {
  assert(lee(`voluntariado/img/fin-${n}.svg`).startsWith("<svg"), n); assert(fs.statSync(path.join(R, `voluntariado/fin-${n}.png`)).size < 120000, n);
  for (const f of ["v/index.html", "shared/bivec-share-card.js"]) assert(lee(f).includes(`"fin-${n}"`), f);
  assert(lee("functions/v/index.js").includes(`/voluntariado/fin-${n}.png`), "vista previa " + n);
}
console.log("OK v370: cuatro finales");

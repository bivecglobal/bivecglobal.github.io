// v372: una tarjeta casi transparente sobre fondo oscuro no se pinta de claro (dejaba letras blancas sobre blanco)
const fs = require("fs"), path = require("path"), assert = require("assert");
const m = fs.readFileSync(path.join(__dirname, "../shared/bivec-movil.js"), "utf8");
assert(/luz\(e\.parentElement\)/.test(m), "luz() debe contar el fondo de detrás");
console.log("OK v372: contraste");

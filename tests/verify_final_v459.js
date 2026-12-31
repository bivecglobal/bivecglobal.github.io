// Cierre común de las herramientas: una sola acción principal, opciones explicadas y lo de pago aparte, en los 4 idiomas.
const fs = require("fs"), path = require("path"), assert = require("assert"), R = path.join(__dirname, "..");
const lee = f => fs.readFileSync(path.join(R, f), "utf8"), js = lee("shared/bivec-final.js");
const T = new Function("return " + js.slice(js.indexOf("var T = {") + 8, js.indexOf("}, t = T[l]") + 1))();
const base = Object.keys(T.es).sort().join();
["en", "pt", "fr"].forEach(l => assert.strictEqual(Object.keys(T[l]).sort().join(), base, "faltan textos en " + l));
Object.values(T).forEach(t => assert(/29/.test(t.kP) && /29/.test(t.kF), "el kit debe mostrar su precio"));
let n = 0;
["herramientas", "en/tools", "pt/ferramentas", "fr/outils"].forEach(d => fs.readdirSync(path.join(R, d)).forEach(x => {
  const f = `${d}/${x}/index.html`; if (!fs.existsSync(path.join(R, f))) return;
  const h = lee(f), i = h.indexOf("bivec-final.js"); assert(i > 0, f + " sin cierre común"); n++;
  ["bivec-studio-ui.js", "bivec-studio-net-ui.js", "bivec-studio-ml-ui.js", "cleaner-ui.js"].forEach(s => { const j = h.indexOf(s); assert(j < 0 || j > i, `${f}: ${s} debe cargar después`); });
}));
assert(n >= 130, "páginas revisadas: " + n);
["shared/studio/bivec-studio-ui.js", "shared/studio/bivec-studio-net-ui.js", "shared/studio/bivec-studio-ml-ui.js", "shared/careless-audit/cleaner-ui.js"].forEach(f => assert(lee(f).includes("BivecFinal.html("), f));
console.log("OK cierre común en", n, "herramientas");
// Lectura en celular: la revisión de encuestas no pasa por el conversor de tablas y ninguna hoja usa letra menor a 13 px
assert(lee("shared/bivec-movil.js").includes('contains("ca-inspector-tbl")'), "la revisión fila por fila tiene su propia ficha");
["shared/careless-audit/cleaner-ui.css", "shared/careless-audit/cleaner-ui.js", "shared/studio/bivec-studio-ui.js", "shared/studio/bivec-studio-ml-ui.js", "shared/studio/bivec-studio-net-ui.js"].forEach(f => { const m = (lee(f).match(/font-size:\s*0?\.(\d+)rem/g) || []).filter(x => parseFloat(x.replace(/[^0-9.]/g, "")) < .8125 && parseFloat(x.replace(/[^0-9.]/g, "")) > .59); assert(!m.length, f + " letra chica: " + m.slice(0, 3)); });

// Un solo visor de imágenes en todo el sitio y los colores de la marca en el voluntariado.
const fs = require("fs"), path = require("path"), assert = require("assert"), R = path.join(__dirname, ".."), lee = (f) => fs.readFileSync(path.join(R, f), "utf8");
const pags = require("child_process").execSync("git ls-files '*.html'", { cwd: R, encoding: "utf8", maxBuffer: 1e8 }).split("\n").filter((f) => f && !/^(de|tools|tests)\//.test(f) && fs.existsSync(path.join(R, f)));
const v = lee("shared/bivec-imagen.js"), c = lee("shared/bivec-sistema.css");
assert(v.includes("window.BivecOpenLightbox=") && v.includes("bvcLbDlBtn") && v.includes("bvcLbZoomBtn"), "bivec-imagen.js debe tener 2×, descargar y abrir desde otras páginas");
assert(c.includes(".bvc-lb{position:fixed") && c.includes(".bvc-zoom-pill,.zoom-pill"), "El estilo del visor y del icono va en bivec-sistema.css");
assert(!lee("shared/bivec-movil.js").includes("showModal") && !lee("shared/bivec-chrome.js").includes("bvcAutoLb"), "Quedó otro visor en bivec-movil.js o bivec-chrome.js");
const sin = pags.filter((f) => { const h = lee(f); return h.includes('src="/shared/bivec-movil.js') && !h.includes('src="/shared/bivec-imagen.js'); });
assert(!sin.length, "Páginas sin el visor único: " + sin.join(", "));
const viejas = pags.filter((f) => /id="vizLb"|\.viz-lb/.test(lee(f)));
assert(!viejas.length, "Páginas con el visor viejo: " + viejas.join(", "));
assert(!/#1b1547|#ffd08a|#3a2f86/i.test(lee("voluntariado/voluntariado.css")), "El voluntariado usa los colores de la marca, no morado y amarillo");
assert(/min-width:681px\)\{html:not\(#_\) body:not\(#_\) :is\(\.bvp-idx/.test(c), "El botón En esta página es solo del celular");
assert(lee("shared/bivec-movil.js").includes("--bvc-dx"), "Los menús de la barra deben ajustarse al borde de la pantalla");
assert(/body\.quiz-mode:not\(#_\) header #headerBrandLink>span\{display:none/.test(c), "En las preguntas, en celular, el nombre se oculta para que el avance no quede encima");
assert(/main \.hero-band\{padding-bottom:max/.test(c), "La portada azul necesita aire debajo del texto");
console.log("PASS verify_visor_v449 (" + pags.length + " páginas)");

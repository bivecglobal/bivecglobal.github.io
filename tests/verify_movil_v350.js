const fs = require("fs"), path = require("path"), assert = require("assert");
const R = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(R, f), "utf8");
const css = read("shared/bivec-movil.css"), js = read("shared/bivec-movil.js");
// La portada de una guía no puede estirarse más que la pantalla (cortaba 8 páginas principales).
assert(/\.hero-grid>\*[^{]*\{min-width:0\}/.test(css));
// En PC no cambia nada: fuera del corte de 680 px solo se ocultan las piezas propias.
const fuera = css.slice(css.indexOf("*/") + 2, css.indexOf("@media (max-width:680px)")).trim();
assert.strictEqual(fuera, ".bvt-elige,.bvt-mas,.bvm-tabs,.bvt-vs,.bvp-pos{display:none}");
// v353: sin cajas dentro de cajas, listas y rieles; el cuestionario y los voluntariados no se tocan.
assert(/\.bvp-in/.test(css) && /\.bvp-riel/.test(css) && /\.bvt-riel/.test(css) && /function cajas\(/.test(js) && /sinCajas = test \|\|/.test(js));
assert.strictEqual((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
// Toda página con cabecera común lleva la capa del celular.
(function anda(d) { for (const f of fs.readdirSync(path.join(R, d), { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/^(\.git|node_modules|portada|segunda-mirada|app|ci_templates)$/.test(f.name)) anda(p); } else if (/\.html$/.test(f.name)) { const h = read(p); if (h.includes("bvc-hdr") && h.includes("</head>")) assert(h.includes("/shared/bivec-movil.js?v="), p); } } })("");
// Las fichas conservan el significado de tabla para lectores de pantalla.
assert(/setAttribute\("role", "table"\)/.test(js) && /setAttribute\("role", "row"\)/.test(js) && /setAttribute\("role", "cell"\)/.test(js));
console.log("PASS: verify_movil_v350");

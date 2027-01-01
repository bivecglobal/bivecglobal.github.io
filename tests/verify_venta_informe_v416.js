// El informe individual: PDF gratis ya hecho, edición aparte y el pago de un solo informe primero, en todos los tests e idiomas.
const assert = require("assert"), fs = require("fs"), r = f => fs.readFileSync(__dirname + "/../" + f, "utf8");
const casos = { "test-burnout-cbi/cbi-app.js": 1, "test-phq-gad-es/phqgad-app.js": 1, "test-orientacion-vocacional/vocational-standalone.js": 1, "shared/psicosocial-panel.js": 1, "shared/bivec-testes-pt.js": 1, "shared/i18n/en/bivec-testes.js": 1, "shared/i18n/fr/bivec-testes.js": 1 };
for (const f of Object.keys(casos)) {
  const s = r(f); assert(/directo: 1/.test(s), f + ": abre el PDF gratis ya hecho"); assert(s.includes("report_edit"), f + ": ofrece primero un solo informe");
  assert(!/JSON\.parse\(localStorage\.getItem\("bivec:session"\)/.test(s), f + ": la sesión es un código, no un JSON");
}
assert(/directo: 1/.test(r("escala-rosenberg/index.html")) && /sinCobro: 1/.test(r("escala-rosenberg/index.html")), "escala-rosenberg/index.html: 100% gratis no comercial");
const inf = r("shared/bivec-informe.js"), x = r("shared/bivec-informe-i18n.js"), pw = r("shared/bivec-paywall.js");
for (const k of ["edTab", "guardarB", "ribDir", "prepPdf", "noVista", "guard30", "noGuard"]) { assert.strictEqual(inf.split(k + ': "').length, 3, "es y pt: " + k); assert.strictEqual(x.split(k + ': "').length, 3, "en y fr: " + k); }
for (const e of ["inf_abre", "inf_edita", "inf_gratis", "inf_pagar"]) assert(inf.includes('mide("' + e + '")'), "se cuenta " + e);
for (const e of ["ve", "toca", "pide"]) assert(pw.includes('mide("' + e + '")'), "se cuenta pago_" + e);
assert(!pw.includes('textContent = "Enviando..."') && !pw.includes('textContent = "Preparando pago..."'), "avisos del pago en el idioma de la página");
for (const f of ["shared/bivec-testes-pt.js", "shared/bivec-calc-i18n.js"]) assert(!/trackOnce\([^)]*[{]/.test(r(f)), f + ": el contador recibe un nombre, no un objeto");
console.log("OK verify_venta_informe_v416");
// v417: la sesión iniciada no firma por nadie; la firma sale solo si la persona la pide o abre el informe desde su panel.
assert(inf.includes("function decideFirma(m, E)") && !/E\.firma = m\.firma !== false && !!E\.prof/.test(inf), "la firma no se pone sola");
for (const k of ["sinDat", "ponDat", "soyPro", "ponFirma"]) { assert(inf.split(k + ': "').length === 3 && x.split(k + ': "').length === 3, "4 idiomas: " + k); }
console.log("OK firma a pedido");
// v418: al terminar, el mismo cierre en todos los tests: informe, Excel con código para comprobar y cómo aplicarlo a otra persona.
assert(inf.includes("async function excel(m)") && inf.includes("excel: excel, comprobar: comprobar"), "un solo Excel para todos");
for (const f of ["test-phq-gad-es/index.html", "test-burnout-cbi/index.html", "test-orientacion-vocacional/index.html", "test-big-five-es/bfes-app.js"]) assert(r(f).includes("<bivec-otros></bivec-otros>"), f + ": aplicar a otra persona");
for (const f of ["test-phq-gad-es", "test-burnout-cbi", "test-orientacion-vocacional", "test-big-five-es"]) assert(r(f + "/index.html").includes("/shared/bivec-otros.js?v="), f + ": carga la tarjeta");
for (const f of ["test-big-five-es/bfes-app.js", "test-burnout-cbi/cbi-app.js"]) assert(r(f).includes('addWorksheet("Comprobar")'), f + ": Excel comprobable");
for (const f of ["shared/bivec-testes-pt.js", "shared/i18n/en/bivec-testes.js", "shared/i18n/fr/bivec-testes.js"]) { const s = r(f); for (const k of ["bptXls", "bptEnvia", "bptShareRes", "leeResultado()", "if (recebido) return; try"]) assert(s.includes(k), f + ": " + k); assert(s.includes('"#r="'), f + ": las respuestas viajan después de #"); }
assert(r("escala-rosenberg/index.html").includes("abreRecibido()"), "Rosenberg recibe resultados");
console.log("OK cierre de tests v418");
// v422: responder no vuelve a dibujar la pantalla ni mueve las respuestas de sitio.
for (const f of ["shared/bivec-testes-pt.js", "shared/i18n/en/bivec-testes.js", "shared/i18n/fr/bivec-testes.js"]) assert(r(f).includes("cambiaPregunta(uno, it, cur, pct)") && r(f).includes("reservaAlto()"), f + ": sin saltos al responder");
for (const f of ["test-phq-gad-es/phqgad-app.js", "test-burnout-cbi/cbi-app.js", "test-orientacion-vocacional/vocational-standalone.js", "test-big-five-es/bfes-app.js"]) assert(r(f).includes("window.BivecAlto("), f + ": reserva el alto de la pregunta");
console.log("OK sin saltos v422");
// v424: al cerrar sesión no queda en el dispositivo nada de la cuenta (logo, nombre, registro ni borradores).
for (const f of ["shared/bivec-auth.js", "app/index.html"]) for (const k of ["bivec:report_logo_dataurl", "bivec:logos", "bivec:informe_prof", "informe_borrador"]) assert(r(f).includes(k), f + ": al salir borra " + k);
console.log("OK salida limpia v424");

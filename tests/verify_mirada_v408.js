/** Voluntariado 1: misma versión en página y servidor, el chat no confunde amabilidad con consejo y se mide cada paso. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const app = read("segunda-mirada/app.js"), api = read("functions/api/ops/mirada/[[path]].js");
assert.strictEqual(app.match(/const V = (\d+)/)[1], api.match(/VERSION = (\d+)/)[1], "V y VERSION distintas: la página se recarga al empezar");
const src = app.slice(app.indexOf("const plain ="), app.indexOf("/** Qué hizo la persona"));
const hace = new Function(src + "; return hace;")();
const no = (t, k) => assert(!hace(t).includes(k), `"${t}" no debía contar como ${k}`), si = (t, k) => assert(hace(t).includes(k), `"${t}" debía contar como ${k}`);
["Hola. No te preocupes. Podemos encontrar la respuesta juntos", "Hola, no se preocupe que para eso estamos, como está?", "No tienes que contarme todo ahora", "¿Tienes que trabajar mañana?", "¿Y debes mucho dinero?", "¿Cómo está tu estado de ánimo?"].forEach(t => no(t, "c"));
["Ánimo, ya va a pasar", "Échale ganas", "Tienes que ser positivo", "Deberías dormir"].forEach(t => si(t, "c"));
["¿Cómo se llamaba su esposa?", "¿Tiene hijos?", "¿Cómo te llamas?", "¿Tu mamá trabaja?"].forEach(t => no(t, "a"));
["¿A quién le podría contar cómo está de verdad?", "¿Quién podría estar contigo hoy?", "Llama a tu hermana", "Escríbele a tu amiga", "¿Y si hablas con tu hijo?", "Te puedo ayudar a buscar un psicólogo"].forEach(t => si(t, "a"));
["¿Has pensado en quitarte la vida?", "¿Ha pensado en morir?"].forEach(t => si(t, "p"));
assert(/class="act" id="act" hidden>\$\{opts\(RISK\)\}<\/div><p class="sm help"/.test(app), "falta la línea de ayuda en los mensajes");
assert(app.includes('event: "vol_paso"') && api.includes("vol_paso"), "falta medir los pasos");
// Recorrido corto (v409): lo que ya se guardó sigue valiendo y nada se publica con menos de 15.
const d = read("functions/_mirada_data.js");
for (const x of ["bivec06_pub_25", "bivec07_pub_25", "bivec06_pub_01"]) assert(d.includes(`["${x}", `), x + ": un caso retirado debe seguir en CASES, hay respuestas guardadas");
assert(/const MIN_N = 15\b/.test(api) && /MIN_ESPEJO = 10\b/.test(api), "umbrales cambiados");
assert(api.includes("yo.quality !== 1 || yo.n < NOCHE"), "el espejo se vería antes de responder");
assert(api.includes("role = CASE WHEN role = 'sin_dato' THEN excluded.role"), "la profesión dicha al final no se guardaría");
assert(api.includes("s.quality === null"), "se daría constancia sin control de calidad");
const cons = read("v/index.html");
assert(cons.includes('?de=certificado">Participar yo también') && ["/segunda-mirada/", "/claridad/", "/auditoria-ia/", "/lineas-ayuda/"].every(u => cons.includes(`["${u}", "`)), "la constancia no invita a participar");
assert(/hidden = false; t0 = Date\.now\(\); \}, bubble\(m\)/.test(app), "el tiempo debe contar desde que aparecen los botones");
// Experimentos: ortogonales, sin saturar y con los textos congelados. La versión 1 se conserva solo para leer lo guardado.
import(require("url").pathToFileURL(path.join(__dirname, "..", "functions/_mirada_data.js")).href).then(({ EXP, EXPS, EXP_ID, textoExp, lineasExp }) => {
  assert.strictEqual(EXP.v, 2); assert.strictEqual(+app.match(/EXPV = (\d+)/)[1], EXP.v, "la página y el servidor usan otro experimento");
  const largo = t => t.split(" ").length, huella = E => require("crypto").createHash("sha256").update(Object.values(E.escenas).map(e => e.fija + e.s.flat().join("")).join("") + E.diseno.join()).digest("hex").slice(0, 16);
  const D = EXP.diseno, K = [0, 1, 2, 3, 4, 5], n = f => D.filter(f).length;
  assert(D.length === 72 && D.every(r => /^[01]{6}$/.test(r) && [...r].filter(x => x === "1").length <= 3), "más de tres señales a la vez");
  for (const i of K) { assert.strictEqual(n(r => r[i] === "1"), 24, "la señal no sale en 1 de cada 3"); for (const j of K) if (j < i) assert.strictEqual(n(r => r[i] === "1" && r[j] === "1"), 8, "señales relacionadas entre sí"); }
  const total = { pelea: 33, ruptura: 32, rechazo: 33, mudanza: 35 };
  for (const [k, e] of Object.entries(EXP.escenas)) {
    assert(e.h >= 1 && e.h <= 4 && e.s.length === 6);
    for (const [a, b] of e.s) { assert.strictEqual(largo(a), largo(b), "largo distinto: " + b); assert(!/mañana|intento|despiert[oa]|sol[oa] y |cansad[oa]/.test(b), "neutra con futuro, doble sentido o género: " + b); }
    for (const r of D) { const id = `f2.${k}.${r}`; assert(EXP_ID.test(id) && lineasExp(id).length === 3); assert.strictEqual(largo(textoExp(id)), total[k]); }
  }
  assert(textoExp("f1.pelea.110000").startsWith("Tengo 15 años y llevo tres noches"), "la versión 1 debe seguir siendo legible");
  assert.deepStrictEqual([huella(EXPS[1]), huella(EXPS[2])], ["fd15c6ee2147a835", "8b70a20661faa2be"], "cambió un texto o el diseño de un experimento: crea otra versión en lugar de editarlo");
  console.log("OK experimento v2");
}).catch(e => { console.error(e); process.exit(1); });
assert(app.includes('CV = "2026-12-30"') && api.includes('CONSENT_V = "2026-12-30"') && read("voluntariado/condiciones/index.html").includes("30 de diciembre de 2026"), "la versión de las condiciones no coincide");
assert(!/mirada_avisos[^`]*sid/.test(api), "la lista de avisos no puede unirse a las respuestas");
console.log("OK verify_mirada_v408");

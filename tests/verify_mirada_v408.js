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
console.log("OK verify_mirada_v408");

/** Voluntariado 1 en inglés, portugués y francés: textos congelados, mismo diseño que en español, bases separadas y todo conectado. */
const fs = require("fs"), path = require("path"), assert = require("assert"), R = path.join(__dirname, ".."), url = f => require("url").pathToFileURL(path.join(R, f)).href;
const lee = f => fs.readFileSync(path.join(R, f), "utf8"), api = lee("functions/api/ops/mirada/[[path]].js"), cli = lee("segunda-mirada/idiomas.js"), app = lee("segunda-mirada/app.js");
const P = { en: ["en/volunteering/", "en/volunteering/crisis-chat/", "en/verify/", "conditions/"], pt: ["pt/voluntariado/", "pt/voluntariado/apoio-em-crise/", "pt/verificar/", "condicoes/"], fr: ["fr/benevolat/", "fr/benevolat/soutien-en-crise/", "fr/verifier/", "conditions/"] };
Promise.all([import(url("functions/_mirada_idiomas.js")), import(url("functions/_mirada_data.js"))]).then(([{ IDIOMAS, lineasIdioma }, { EXP }]) => {
  const huella = o => require("crypto").createHash("sha256").update(JSON.stringify([o.fijos, o.escenas])).digest("hex").slice(0, 16), n = t => t.split(" ").length;
  const H = { en: "9e053ea95a65e166", pt: "7bae5e2f014a09cb", fr: "066f0c8574179adb" };
  assert.deepStrictEqual(Object.keys(IDIOMAS), ["en", "pt", "fr"]);
  assert.strictEqual(new Set(Object.values(IDIOMAS).map(x => x.db)).size, 3, "dos idiomas comparten base");
  for (const [l, I] of Object.entries(IDIOMAS)) {
    assert.strictEqual(I.db, "DB_" + l.toUpperCase()); assert.strictEqual(I.v, EXP.v, l + ": otro experimento que en español");
    assert.strictEqual(huella(I), H[l], l + ": cambió un texto aprobado; crea otra versión en lugar de editarlo");
    assert.deepStrictEqual(Object.keys(I.fijos).sort(), [...api.match(/"bivec07_pub_30", "bivec06_pub_04"[^\]]*/)[0].matchAll(/"(\w+)"/g)].map(m => m[1]).concat("bivec04_pub_b02").sort(), l + ": los seis fijos no son los mismos");
    assert.deepStrictEqual(Object.keys(I.fijos).sort(), Object.keys(I.senales).sort());
    assert.deepStrictEqual(Object.keys(I.escenas), Object.keys(EXP.escenas));
    for (const [k, e] of Object.entries(I.escenas)) {
      assert.strictEqual(e.s.length, 6);
      for (const [a, b] of e.s) assert.strictEqual(n(a), n(b), `${l} ${k}: largo distinto en "${a}"`);
      const E = EXP.escenas[k].s[0], edad = t => t.match(/\d+/)[0]; assert.deepStrictEqual(e.s[0].map(edad), E.map(edad), "edades distintas a las del español");
      assert.strictEqual(new Set(EXP.diseno.map(d => n(lineasIdioma(l, k, d).join(" ")))).size, 1, "el largo delata la combinación");
    }
    assert(I.paises.includes("XX") && new Set(I.paises).size === I.paises.length);
    const enCli = cli.match(new RegExp(`${l}: "([A-Z ]+)"`))[1].split(" "); assert.deepStrictEqual([...enCli, "XX"], I.paises, l + ": la página y el servidor tienen países distintos");
    assert(I.habla.every(h => !/[{}]/.test(h.join(""))), "queda una marca sin reemplazar");
    // Páginas: conectadas entre sí, sin español y con sus cuatro versiones declaradas.
    const [vol, yo, ver, cond] = P[l], s = lee(yo + "index.html"), v = lee(ver + "index.html");
    assert(lee(vol + "index.html").includes(`href="/${yo}?de=voluntariado"`), l + ": la página de voluntariado no lleva al ejercicio");
    for (const h of ["es", "pt-BR", "en", "fr"]) for (const x of [s, v]) assert(x.includes(`hreflang="${h}"`), `${l}: falta la versión ${h}`);
    assert(s.includes("/segunda-mirada/idiomas.js?v=") && !s.includes("app.js") && s.includes(`href="/${yo}${cond}"`) && !/Empezar|voluntariado gratuito|Lee 10/.test(s));
    assert(lee(yo + cond + "index.html").includes('content="noindex, follow"') && v.includes("bivec-verifica-i18n.js"));
    assert(cli.includes(`"/${ver}"`) && cli.includes(`"/${yo}"`) && lee("shared/bivec-verifica-i18n.js").includes(`"/${yo}"`), l + ": direcciones distintas en el código");
    assert(lee("v/index.html").includes(`"/${yo}", "/${ver}"`), "/v/ no reconoce " + l); assert(lee("functions/v/index.js").includes(`"/${ver}"`));
    for (const f of [ver, vol]) assert(fs.existsSync(path.join(R, "functions", f, "index.js")), "falta la función de " + f);
    for (const f of [`segunda-mirada/og-${l}.png`, `voluntariado/og-${l}.png`]) assert(fs.statSync(path.join(R, f)).size < 200000, f);
  }
  for (const k of ["V = (\\d+)", "EXPV = (\\d+)", 'CV = "([\\d-]+)"']) assert.strictEqual(cli.match(new RegExp(k))[1], app.match(new RegExp(k))[1], "versión distinta: " + k);
  assert(/db = I \? env\[I\.db\] : env\.DB/.test(api), "cada idioma debe usar su base"); assert(api.includes("buscaCert(env, code,") && api.includes("buscaCert(env, c, \"SELECT cert\")"), "la constancia debe buscarse en las cuatro bases");
  assert(api.includes("espejo|save|finish|aviso|verify|invitados|panel"), "las historias en español quedarían abiertas en otros idiomas");
  assert(cli.includes('"mirada_" + L') && cli.includes("`mirada_${L}.${p}`"), "los contadores se mezclarían con los del español");
  const sc = lee("shared/bivec-share-card.js"); assert(!/\bW\[\d\]/.test(sc) && (sc.match(/TX\[\d\]/g) || []).length === 10, "textos de la tarjeta mal conectados");
  console.log("OK verify_mirada_idiomas");
}).catch(e => { console.error(e.message); process.exit(1); });

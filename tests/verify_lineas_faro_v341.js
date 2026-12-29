/* Voluntariado 4, "¿Se ve el faro en tu país?": reglas de datos y textos. */
const assert = require("assert"), fs = require("fs"), path = require("path"), R = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(R, f), "utf8");
(async () => {
  const m = await import("../functions/_crisis_data.js"), { CRISIS_DIR } = await import("../functions/_auditoria_data.js");
  const EC = CRISIS_DIR.find(c => c.iso === "EC"), NI = CRISIS_DIR.find(c => c.iso === "NI"), f = (q, k, v, note, d = EC, iso = d.iso) => m.filaCr({ q, i: iso + ":" + k, v, note }, d, 3000);
  // un solo país, claves y valores cerrados
  assert(f("cr_core", "aware_recall", 0)); assert.equal(f("cr_core", "aware_recall", 0, "", EC, "PE"), null); assert.equal(f("cr_core", "aware_recall", 3), null);
  assert.equal(f("cr_core", "inventada", 1), null); assert.equal(f("cr_bar", "bar_voz", 0), null); assert.equal(f("cr_core", "constructor", 1), null);
  assert.equal(f("cr_core", "trust_line", 1, "", NI), null, "sin línea no se puede confiar en ella"); assert(f("cr_core", "aware_noline", 1, "", NI)); assert.equal(f("cr_core", "aware_noline", 1), null);
  // el texto de memoria solo admite números, y el servidor decide si coincide
  assert.deepEqual(f("cr_core", "aware_num", 1, "171 mi prima Ana").slice(2, 4), [1, "171"]); assert.equal(f("cr_core", "aware_num", 1, "988")[2], 0); assert.equal(f("cr_core", "aware_num", 1, "no me acuerdo"), null);
  for (const c of CRISIS_DIR.filter(c => c.display)) assert.equal(m.coincide(c.display.split(/\/| o |,|\(|opción/)[0], c.display), 1, c.iso);
  // combinaciones imposibles
  const F = L => L.map(([q, k, v]) => [q, "EC:" + k, v, null, 3000]);
  assert.equal(m.coherentes(F([["cr_bar", "bar_voz", 1], ["cr_bar", "bar_costo", 1], ["cr_bar", "bar_trato", 1], ["cr_bar", "bar_nadie", 1]]), []).length, 3);
  assert.equal(m.coherentes(F([["cr_exp", "exp_help", 2], ["cr_core", "exp", 0]]), []).length, 1); assert.equal(m.coherentes(F([["cr_exp", "exp_help", 2], ["cr_core", "exp", 1]]), []).length, 2);
  assert.equal(m.coherentes(F([["cr_core", "ch_voz", 1]]), [{ q: "cr_core", item_id: "EC:ch_ia", value: 1 }]).length, 0);
  // calidad
  const base = ["aware_recall:0", "aware_assist:1", "trust_emerg:1", "trust_hosp:1", "trust_line:2", "trust_ai:0", "ch_chat:1", "exp:0", "ab_ord:1", "ab_pref:1", "ab_step:2", "fix_chat:1"].map(x => ({ q: "cr_core", item_id: "EC:" + x.split(":")[0], value: +x.split(":")[1], ms: 3000 }));
  const todo = (ctrl, ms) => [...base, { q: "cr_bar", item_id: "EC:bar_voz", value: 1 }, { q: "cr_ctrl", item_id: "EC:ctrl_hours", value: ctrl }].map(x => ({ ...x, ms }));
  assert.equal(m.evalua(todo(0, 3000)).calidad, 1); assert.equal(m.evalua(todo(1, 3000)).calidad, 0); assert.equal(m.evalua(todo(0, 900)).calidad, 0); assert.equal(m.evalua(todo(0, 1500)).calidad, 0, "menos de 18 s en total");
  assert.equal(m.evalua(todo(0, 3000).slice(1)).completa, false);
  // publicación: nada con menos de 15, intervalo desde 30, grupos separados
  const res = n => m.resume("EC", [{ country: "EC", g: "pub", n }], [{ country: "EC", g: "pub", k: "bar_voz", v: 1, n: 10 }, { country: "EC", g: "pro", k: "bar_voz", v: 1, n: 99 }]);
  assert.deepEqual(res(14).publico, { n: 14, nivel: "insuficiente", faltan: 1 }); assert.equal(res(20).publico.nivel, "piloto"); assert.equal(res(20).publico.barreras.voz.pct, 50); assert(!res(20).publico.barreras.voz.ic95);
  assert.equal(res(40).publico.nivel, "benchmark"); assert.equal(res(40).publico.barreras.voz.ic95.length, 2); assert.equal(res(40).profesionales.nivel, "insuficiente"); assert.equal(res(40).publico.experiencia.sirvio, null);
  // "ya no funciona" nunca es una verificación
  assert.equal(m.estadoLocal({ v: [0, 0, 3] }), "reporte_caida"); assert.equal(m.estadoLocal({ v: [3, 0, 0] }), "confirmada"); assert.equal(m.estadoLocal({ v: [1, 2, 0] }), "reporte_cambio"); assert.equal(m.estadoLocal(null), "sin_confirmar");
  // página
  const js = read("lineas-ayuda/lineas-ayuda.js"), T = "Mapeo Abierto de Acceso y Barreras en Crisis · 22 Países (BIVEC-PSY)";
  for (const x of ["lineas-ayuda/lineas-ayuda.js", "v/index.html", "voluntariado/index.html"]) assert(read(x).includes(T), "falta el título nuevo en " + x);
  assert(!/Math\.max\(\s*1[01]00/.test(js), "los tiempos deben ser reales"); assert(!js.includes("<textarea"), "sin cajas de relato"); assert(js.includes('id="niebla"'));
  for (const k of [...m.BARRERAS, ...m.CAMBIOS, ...m.CANALES]) assert(new RegExp("\\b" + k + "\\b").test(js), "falta la opción " + k);
  assert(!read("segunda-mirada/resultados/index.html").includes("l.verificaciones >= 3 ? `Verificada local"));
  console.log("PASS: verify_lineas_faro_v341.js");
})().catch(e => { console.error(e); process.exit(1); });

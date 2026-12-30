const assert=require("assert"),fs=require("fs"),r=f=>fs.readFileSync(__dirname+"/../"+f,"utf8");
const inf=r("shared/bivec-informe.js"),bf=r("test-big-five-es/bfes-app.js"),pw=r("shared/bivec-paywall.js"),app=r("app/index.html"),ps=r("shared/psicosocial-panel.js");
assert(inf.includes("async function libre(m, E0)")&&inf.includes("grupoBf: grupoBf"),"informe libre y grupal");
assert((bf.match(/directo: 1/g)||[]).length===2,"Big Five usa la vista directa en persona y grupo");
assert(/PRECIOS = \{ informe: [^\n]*\? 5 : 3, grupo: \d+, anual: \d+ \}/.test(pw),"los precios viven en un solo lugar");
assert(pw.includes('cfg.prices && cfg.prices.report_pass'),"el pago por informe solo cobra si el servidor lo ofrece");
assert(app.includes('id="evalPag"')&&app.includes("Cargando tus evaluaciones"),"panel con páginas y aviso de carga");
assert(ps.includes("Math.min(9,"),"desde 10 personas no es gratis en Ecuador ni México");
console.log("OK verify_informe_v373");

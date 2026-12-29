const assert=require("assert"),fs=require("fs"),r=f=>fs.readFileSync(__dirname+"/../"+f,"utf8");
const f=r("functions/api/mi/logos.js"),i=r("shared/bivec-informe.js"),a=r("app/index.html");
assert(f.includes("ON DELETE CASCADE"),"los logos se borran con la cuenta");
assert((f.match(/WHERE user_id = \?/g)||[]).length>=4,"cada consulta filtra por su cuenta");
assert(!f.includes("svg"),"solo imagenes sin codigo");
assert(!i.includes("E.marca")&&i.includes("bivec-logos.js"),"PDF gratis sin logo y lista de logos");
assert(a.includes("pintaMisLogos();"),"lista en Ajustes");
console.log("OK verify_logos_v375");

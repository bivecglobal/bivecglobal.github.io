const assert=require("assert"),fs=require("fs"),R=__dirname+"/../",r=f=>fs.readFileSync(R+f,"utf8");
const e=r("shared/bivec-ejemplo.js"),me=JSON.parse(r("ejemplo/datos/cuenta.json")).me;
for(const f of ["app","test-big-five-es","test-phq-gad-es","test-orientacion-vocacional","test-burnout-cbi","test-nom-035","test-riesgo-psicosocial-ecuador"]) assert(r(f+"/index.html").includes("bivec-ejemplo.js"),f+" abre la cuenta de ejemplo");
for(const s of me.pago.studies){assert(/^(IND-)?DEMO[1-7]-/.test(s.code),s.code);assert(fs.existsSync(R+"ejemplo/datos/"+s.code+".json"),"falta "+s.code);}
assert(me.pago.studies.length>=60&&me.gratis.workspaces[0].plan==="free");
assert(e.includes("ejL:")&&!/real\((?!"\/ejemplo|q, o\))/.test(e.replace("w.fetch.bind(w)","")),"el ejemplo no toca la cuenta real");
console.log("OK verify_ejemplo_v376");

const fs=require("fs"),a=require("assert"),r=f=>fs.readFileSync(f,"utf8"),D="riesgo-psicosocial-ecuador/";
for(const p of["","registro-sut-indicadores/","reglamento-sisat-00004-2026/","protocolo-acoso-laboral-mdt-2025-102-186/","recursos/"]){const h=r(D+p+"index.html");
a.equal((h.match(/class="bvc-carpeta"/g)||[]).length,1,p);a.equal((h.match(/bivec-carpeta\.js/g)||[]).length,1,p);}
a(fs.existsSync(D+"archivos/Ejemplo_Documento_Maestro_MDT58_SUT_60_Empleados_BIVEC.docx"));
const pin=r("planes/index.html").match(/bivec-paywall\.js\?v=(\w+)/)[1];a(r("shared/bivec-carpeta.js").includes("bivec-paywall.js?v="+pin),"versión del pago distinta");
a(r("shared/bivec-paywall.js").includes("/app/?nueva=group&inst=mdt58&unlocked=1"));a(r("app/index.html").includes("estabaAbierto"));
console.log("carpeta SUT OK");

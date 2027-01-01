// Ningún título lleva año, salvo números oficiales de normas, nombres de estándares y rangos de datos.
const fs=require("fs"),cp=require("child_process");
const fs_=cp.execSync("git ls-files '*.html'",{encoding:"utf8"}).split("\n").filter(f=>f&&fs.existsSync(f)&&!/^(de|tests)\//.test(f));
const OK=/0{2,3}\d+-20\d\d|MDT-20\d\d|SPDP?[-\w ]*20\d\d|LFPDPPP 2025|STPS-20\d\d|CONSORT 2025|Guia MTE 2025|ISO \d+:20\d\d|20\d\d a 20\d\d/g;
const P=[/<title[^>]*>([\s\S]*?)<\/title>/g,/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g,/<summary[^>]*>([\s\S]*?)<\/summary>/g,/<meta[^>]*(?:name|property)="(?:description|og:title|og:description|twitter:title|twitter:description)"[^>]*content="([^"]*)"/g,/"headline"\s*:\s*"([^"]*)"/g];
const mal=[];
for(const f of fs_){const s=fs.readFileSync(f,"utf8");for(const p of P)for(const m of s.matchAll(p)){const t=m[1].replace(/<[^>]+>/g,"").replace(OK,"");if(/\b20(2[5-9]|3\d)\b/.test(t))mal.push(f+": "+t.trim().slice(0,110));}}
if(mal.length){console.error("Títulos con año:\n"+mal.join("\n"));process.exit(1);}
console.log("Títulos sin año OK ("+fs_.length+" páginas)");

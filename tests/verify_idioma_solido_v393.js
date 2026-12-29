#!/usr/bin/env node
// Quien entra en un idioma se queda en ese idioma: ningún enlace lleva a otro, salvo el selector de idiomas y /app/.
const fs=require("fs"),path=require("path"),R=path.resolve(__dirname,"..");
const todas=[];(function f(d){for(const x of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,x.name);if(x.isDirectory())f(p);else if(x.name==="index.html")todas.push(p)}}).call(0,path.join(R,"en"));
for(const l of["pt","fr"])(function f(d){for(const x of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,x.name);if(x.isDirectory())f(p);else if(x.name==="index.html")todas.push(p)}})(path.join(R,l));
const malos={};let n=0;
for(const f of todas){
  const rel=path.relative(R,f),l=rel.slice(0,2);
  let s=fs.readFileSync(f,"utf8").replace(/<link[^>]*>/g,"").replace(/<div class="bvc-ftr-col">\s*<p class="bvc-ftr-h">(Languages|Idiomas|Langues)<\/p>[\s\S]*?<\/div>/,"").replace(/<div[^>]*data-idiomas[\s\S]*?<\/div>/g,"").replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/g,"");
  for(const m of s.matchAll(/href=\\?["'](?:https:\/\/somosbivec\.com)?(\/[^"'\\#?]*)[^"']*["']([^>]*)>([^<]{0,40})/g)){
    const u=m[1];if(u.startsWith(`/${l}/`)||u==="/app/"||/\.[a-z0-9]{1,5}$/i.test(u)||(/volunteering|voluntariado|benevolat/.test(rel)&&/^\/(segunda-mirada|claridad|auditoria-ia|lineas-ayuda)\/$/.test(u)))continue;
    n++;const k=`${l}  ${u}`;(malos[k]=malos[k]||[]).push(rel+" | "+m[3].trim());
  }
}
const K=Object.keys(malos).sort();for(const k of K)console.log(k,"x"+malos[k].length,"·",malos[k][0]);
if(n){console.log("FAIL",n,"enlaces cambian de idioma");process.exit(1)}
console.log("OK",todas.length,"páginas: ningún enlace cambia de idioma");

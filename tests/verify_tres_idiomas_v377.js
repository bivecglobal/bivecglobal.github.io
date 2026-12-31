// Cuatro idiomas (es, en, pt, fr) y páginas espejo completas. El alemán sigue retirado.
const assert=require("assert"),fs=require("fs"),path=require("path"),R=path.join(__dirname,".."),r=f=>fs.readFileSync(path.join(R,f),"utf8"),U="https://somosbivec.com";
(function anda(d){for(const e of fs.readdirSync(path.join(R,d),{withFileTypes:true})){const p=path.posix.join(d,e.name);if(e.isDirectory()){if(!/^(de|node_modules|\.git|tests|tools)$/.test(p))anda(p);}else if(p.endsWith(".html")){assert(!/hreflang="de"|href="(https:\/\/somosbivec\.com)?\/de\//.test(r(p)),p+" aun ofrece aleman");}}})("");
const red=r("_redirects");assert(red.includes("/de/* /en/studio/ 301"));assert(!/^\/fr\//m.test(red),"el frances ya no se redirige");
const rutas=JSON.parse(r("tools/espejo/rutas.json")),mapa=r("sitemap.xml"),pal=s=>s.slice(s.indexOf("<main"),s.indexOf("</main>")).replace(/<(script|style|svg)[\s\S]*?<\/\1>/g," ").replace(/<[^>]+>/g," ").split(/\s+/).filter(x=>/[a-záéíóúñ]{2}/i.test(x)).length;
let n=0;
for(const [es,v] of Object.entries(rutas)){
  const todas={es,...Object.fromEntries(["en","pt","fr"].filter(l=>v[l]).map(l=>[l,v[l]]))};
  const orig=r(es.slice(1)+"index.html").replace(/<!-- BIVEC:SOLOES:INI -->[\s\S]*?<!-- BIVEC:SOLOES:FIN -->/g,""); // dudas que solo existen en español
  for(const [l,u] of Object.entries(todas)){
    const s=r(u.slice(1)+"index.html");
    const ni=/name="robots"\s+content="[^"]*noindex/i.test(s);
    for(const [k,w] of Object.entries(todas))assert(s.includes(`hreflang="${k==="pt"?"pt-BR":k}" href="${U}${w}"`),`${u}: falta su version ${k}`);
    if(!ni)assert(mapa.includes(`<loc>${U}${u}</loc>`),u+" no esta en sitemap.xml");
    if(!(Array.isArray(v.espejo)?v.espejo.includes(l):v.espejo)||l==="es")continue;
    n++;
    assert(pal(s)>=pal(orig)*(/^\/(en|pt|fr)\/$/.test(u)?0.75:0.93),`${u}: pagina recortada (${pal(s)} palabras contra ${pal(orig)} en español)`);
    assert(s.includes(`<html lang="${l==="pt"?"pt-BR":l}"`)&&s.includes(`rel="canonical" href="${U}${u}"`),u+": idioma o canonical");
    const propia=/hreflang="es" href="https:\/\/somosbivec\.com\/(voluntariado\/|herramientas\/)?"/.test(s); // portada y voluntariado llevan sus propias preguntas e imágenes
    if(es==="/accesibilidad/"||es==="/developers/")continue; // páginas de servicio: sin preguntas ni imagen propias
    if(!propia)assert(s.includes("BIVEC:LOCAL:INI"),u+": faltan las preguntas propias de ese idioma");
    if(!propia&&!s.includes(`bvc-local`+`"`)||!propia&&!["/en/tests/","/pt/avaliacao/","/fr/tests/"].includes(u))assert(/<!-- BIVEC:EJEMPLO:INI -->[\s\S]*<img [^>]*alt="[^"]{20,}"/.test(s),u+": falta la imagen");
    for(const x of s.matchAll(/<img [^>]*src="(\/[^"]+)"/g))assert(fs.existsSync(path.join(R,x[1].split("?")[0])),u+": imagen "+x[1]);
    for(const x of s.matchAll(/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(x[1]);
    assert(!/[¿¡]|\b(Descargar|también|según|más de|tamaño)\b/.test(s.slice(s.indexOf("<main"),s.indexOf("</main>"))),u+": quedo texto en español");
  }
}
assert(n>=21);
assert(!/4\.475|38\(4\), 312/.test(r("shared/bivec-testes-pt-data.js")+r("pt/phq-gad/index.html")),"citas del PHQ-9 y GAD-7 en Brasil");
console.log("OK verify_tres_idiomas_v377 ("+n+" paginas espejo)");

const assert=require("assert"),fs=require("fs"),path=require("path"),R=path.join(__dirname,".."),r=f=>fs.readFileSync(path.join(R,f),"utf8");
(function anda(d){for(const e of fs.readdirSync(path.join(R,d),{withFileTypes:true})){const p=path.posix.join(d,e.name);if(e.isDirectory()){if(!/^(fr|de|node_modules|\.git|tests)$/.test(p))anda(p);}else if(p.endsWith(".html")){const s=r(p);assert(!/hreflang="(fr|de)|href="(https:\/\/somosbivec\.com)?\/(fr|de)\//.test(s),p+" aun ofrece frances o aleman");}}})("");
const red=r("_redirects");for(const l of ["/fr/* /en/ 301","/de/* /en/studio/ 301"])assert(red.includes(l),l);
assert(!/4\.475|38\(4\), 312/.test(r("shared/bivec-testes-pt-data.js")+r("pt/phq-gad/index.html")),"citas del PHQ-9 y GAD-7 en Brasil");
console.log("OK verify_tres_idiomas_v377");

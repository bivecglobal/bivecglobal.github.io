// Saca los ítems de los mismos archivos que usan los tests en línea, para que el PDF nunca diga otra cosa.
const fs = require("fs"), path = require("path"), vm = require("vm"), R = path.join(__dirname, "..");
const lee = (f) => fs.readFileSync(path.join(R, f), "utf8");
const corre = (src) => { const c = {}; c.window = c; c.globalThis = c; vm.createContext(c); vm.runInContext(src, c); return c; };
const escalas = (f) => { const s = lee(f), i = s.lastIndexOf("})(typeof window"); return corre(s.slice(0, i) + "\nglobal.__S = SCALES; try { global.__K = IPIP50_KEY; } catch (e) {}\n" + s.slice(i)); };
const es = lee("test-phq-gad-es/phqgad-app.js"), arr = (n) => corre("this.X = " + es.match(new RegExp("const " + n + "\\s*=\\s*(\\[[\\s\\S]*?\\n\\]);"))[1]).X;
const w = escalas("shared/evergreen/bivec-wellbeing-scales.js");
process.stdout.write(JSON.stringify({
  es: { phq9: arr("PHQ_ITEMS"), gad7: arr("GAD_ITEMS") },
  en: corre(lee("shared/i18n/en/bivec-testes-data.js")).BIVEC_TESTES_DATA,
  pt: corre(lee("shared/bivec-testes-pt-data.js")).BIVEC_TESTES_PT_DATA,
  fr: corre(lee("shared/i18n/fr/bivec-testes-data.js")).BIVEC_TESTES_DATA,
  clinical: escalas("shared/evergreen/bivec-clinical-scales.js").__S, wellbeing: w.__S, ipip50Key: w.__K
}));

// Nada debe quedarse en un año viejo: pie de página, informes que se generan y nombres de archivo.
const fs = require("fs"), path = require("path"), assert = require("assert"), vm = require("vm");
const R = path.join(__dirname, ".."), read = (f) => fs.readFileSync(path.join(R, f), "utf8");
const chrome = read("shared/bivec-chrome.js");
const code = chrome.slice(chrome.indexOf('(function(){var y=new Date().getFullYear();if(y<=2026)'));
assert(code.length < 2000, "falta el año automático del pie");
const fin = code.slice(0, code.indexOf("\n"));
for (const [anio, espera] of [[2026, "© 2026 BIVEC"], [2027, "© 2026–2027 BIVEC"], [2035, "© 2026–2035 BIVEC"]]) {
  const s = { textContent: "© 2026 BIVEC" };
  vm.runInNewContext(fin + fin, { Date: class { getFullYear() { return anio; } }, document: { readyState: "complete", querySelectorAll: () => [s] } });
  assert.strictEqual(s.textContent, espera);
}
for (const f of ["index.html", "en/index.html", "pt/index.html", "fr/index.html"]) { const h = read(f); assert(/bvc-ftr-bot">\s*<span>© 2026 /.test(h) && /bivec-chrome\.js/.test(h), f + ": pie sin año automático"); }
const rep = read("shared/psicosocial-reports.js");
assert(!/(SUT|ECUADOR|Ecuador|Psicosociales)[ _·]+20\d\d\b/.test(rep), "el informe de Ecuador tiene un año escrito a mano");
for (const f of ["riesgo-psicosocial-ecuador/index.html", "riesgo-psicosocial-ecuador/recursos/index.html", "riesgo-psicosocial-ecuador/registro-sut-indicadores/index.html", "test-riesgo-psicosocial-ecuador/index.html", "app/index.html", "instituciones/index.html"])
  assert(!/(SUT|Ecuador) 20\d\d\b/.test(read(f).replace(/Qué carrera estudiar en Ecuador 20\d\d/g, "")), f + ": año escrito a mano");
console.log("PASS verify_anio_v475");

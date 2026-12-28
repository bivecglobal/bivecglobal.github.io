#!/usr/bin/env node
/* Genera todas las copias del directorio de crisis desde shared/crisis-lines.json.
   Uso: node tools/build_crisis_lines.js          (escribe)
        node tools/build_crisis_lines.js --check  (falla si algo quedó desactualizado) */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const P = r => path.join(ROOT, r);
const check = process.argv.includes("--check");
const data = JSON.parse(fs.readFileSync(P("shared/crisis-lines.json"), "utf8"));
const stale = [];
function put(rel, txt) {
  const old = fs.existsSync(P(rel)) ? fs.readFileSync(P(rel), "utf8") : null;
  if (old === txt) return;
  if (check) stale.push(rel); else { fs.writeFileSync(P(rel), txt); console.log("actualizado", rel); }
}
const js = fs.readFileSync(P("tools/crisis-runtime.js"), "utf8").replace("/*__DATA__*/null", () => JSON.stringify(data));
put("shared/bivec-crisis.js", js);
const m = { exports: {} };
new Function("module", "window", js)(m, undefined);
const describe = m.exports.describe;

// Bloques "XX: { ... crisis: "..." }" en consentimientos y generadores de tesis.
["shared/bivec-consent-legal.js", "tesis/index.html", "herramientas/consentimiento-informado-tesis/index.html"].forEach(rel => {
  let cur = null, n = 0;
  const out = fs.readFileSync(P(rel), "utf8").split("\n").map(line => {
    const h = line.match(/^\s*([A-Z]{2,3}): \{/);
    if (h) cur = h[1];
    if (!cur || !/\bcrisis: "/.test(line)) return line;
    n++;
    return line.replace(/\bcrisis: "(?:[^"\\]|\\.)*"/, () => "crisis: " + JSON.stringify(describe(cur)));
  }).join("\n");
  if (!n) throw new Error("Sin bloques crisis en " + rel);
  put(rel, out);
});
// Clave de puntuación descargable (conserva el resto del archivo).
{
  const rel = "test-phq-gad-es/archivos/clave_puntuacion_PHQ9_GAD7.json";
  const k = JSON.parse(fs.readFileSync(P(rel), "utf8"));
  k.crisis_helplines_2026 = data.countries.filter(c => c.emergency).map(c => ({
    iso: c.iso, country: c.country,
    name: c.lines[0] ? c.lines[0].name : "Sin línea nacional encontrada",
    phone: c.lines[0] ? c.lines[0].display : "",
    schedule: c.lines[0] ? c.lines[0].hours.text : "",
    emergency: c.emergency.display
  }));
  put(rel, JSON.stringify(k, null, 2) + "\n");
}
// Paquete Python, si el repositorio está al lado: BIVEC_PSY_DIR=../bivec-psychometrics
if (process.env.BIVEC_PSY_DIR) {
  const f = path.resolve(process.env.BIVEC_PSY_DIR, "src/bivec_psychometrics/data/crisis_lines.json");
  const old = JSON.parse(fs.readFileSync(f, "utf8"));
  const out = { schema_version: data.schema_version, verified_at: data.updated_on, scope: data.scope, disclaimer: old.disclaimer,
    countries: data.countries.map(c => ({ iso: c.iso, country: c.country, line: describe(c.iso), ...(c.timezone ? { timezone: c.timezone } : {}), emergency: c.emergency, lines: c.lines })) };
  const txt = JSON.stringify(out, null, 2) + "\n";
  if (fs.readFileSync(f, "utf8") !== txt) { if (check) stale.push(f); else { fs.writeFileSync(f, txt); console.log("actualizado", f); } }
}
if (stale.length) { console.error("Desactualizado: " + stale.join(", ") + ". Ejecuta node tools/build_crisis_lines.js"); process.exit(1); }
console.log("Directorio de crisis OK (" + data.countries.length + " entradas)");

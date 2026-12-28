#!/usr/bin/env python3
"""Menú principal en español: única fuente. Escribe el de computadora en cada página y el de celular en bivec-chrome.js.
Uso: python3 tools/menus.py   (después subir ?v= de bivec-chrome.js si cambió el de celular)"""
import glob, re, pathlib, json
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHEV = '<svg class="bvc-chev" width="{0}" height="{0}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>'
# (ruta, título, detalle). Sin detalle = solo en celular.
MENU = [
 ("tests", "Tests", "bvcDdTests", "Tests validados", [
  ("/evaluacion/", "Ver los 7 instrumentos gratis", "Comparativa, modalidades y manuales"),
  ("/big-five/", "Big Five (Personalidad)", "120 preguntas · 30 facetas · IPIP-NEO-120"),
  ("/phq-gad/", "Depresión y Ansiedad (PHQ-9 / GAD-7)", "Tamizaje clínico · 16 preguntas · baremos"),
  ("/orientacion-vocacional/", "Orientación Vocacional (Holland)", "30 actividades · carreras y salarios"),
  ("/burnout-laboral/", "Burnout Laboral (CBI-19)", "Desgaste personal, laboral y con clientes"),
  ("/escala-rosenberg/", "Autoestima de Rosenberg (RSES-10)", "10 ítems · baremos España y SPSS")]),
 ("herramientas", "Calculadoras", "bvcDdTools", "Calculadoras estadísticas APA 7", [
  ("/herramientas/", "Ver las 27 calculadoras gratis", "t Student, ANOVA, KMO, G*Power, regresión y tablas APA 7"),
  ("/herramientas/limpiar-encuestas-excel/", "Limpiar encuestas Excel (1–5)", "Pasa Google Forms Likert a números y detecta azar"),
  ("/herramientas/alfa-cronbach-omega/", "Alfa de Cronbach y Omega (ω)", "Fiabilidad Likert + tabla Word APA 7"),
  ("/herramientas/v-de-aiken/", "V de Aiken (juicio de expertos)", "Validez de contenido con IC 95 %"),
  ("/herramientas/correlacion-spearman-apa7/", "Correlación Spearman y Pearson", "Tabla APA 7 lista para tesis"),
  ("/herramientas/prueba-normalidad-shapiro-wilk/", "Normalidad (Shapiro-Wilk y K-S)", "Decide prueba paramétrica o no paramétrica"),
  ("/herramientas/consentimiento-informado-tesis/", "Consentimiento informado (22 países)", "Plantilla editable en Word (.docx)"),
  ("/herramientas/formato-juicio-expertos-word/", "Formato Juicio de Expertos (.docx)", "Carta, matriz de validación y constancia Word")]),
 ("/studio/", "BIVEC Studio"),
 ("riesgo", "Riesgo laboral", "bvcDdRisk", "Riesgo psicosocial laboral por país", [
  ("/riesgo-psicosocial-ecuador/", "Ecuador (MDT-58)", "Cuestionario, informe Word y Plan Anual SUT"),
  ("/nom-035/", "México (NOM-035)", "Guías I, II y III · informe Word Numeral 7.7"),
  ("/riesgo-psicosocial-colombia/", "Colombia (Res. 2764)", "Puntajes 0–100 y borrador del PVE"),
  ("/riesgo-psicosocial-peru/", "Perú (SUNAFIL)", "Matriz IPERC y plan del Comité SST"),
  ("/riesgo-psicosocial-chile/", "Chile (CEAL-SM)", "Acta del Comité y Carta Gantt"),
  ("/riesgo-psicosocial-espana/", "España (F-PSICO 4.1)", "Informe PRL y plan de acción")]),
 ("/tesis/", "Para tesis"),
 ("/instituciones/#planes", "Planes"),
 ("/voluntariado/", "Voluntariado"),
 ("comunidad", "Más", "bvcDdComm", "Recursos y transparencia", [
  ("/colaborar/", "Colaborar con baremos y tesis", "Valida tu base en el navegador"),
  ("/v/", "Verificar constancia (QR)", "Comprueba códigos y sellos de estudio"),
  ("/nosotros/", "Acerca del proyecto y ética", "Autoría, fuentes primarias y revisión abierta"),
  ("/privacidad/", "Privacidad y anonimato", "Sin nombres ni correos en los tests"),
  ("/accesibilidad/", "Accesibilidad", None),
  ("/developers/", "Desarrolladores, API e IA", "Código abierto y conexión con otros sistemas")]),
]
# En pantallas de 901 a 1160 px no caben en la barra: pasan a "Más".
ANGOSTO = {"/tesis/": ("Para tesis", "Guía, matriz y ficha para tu tutor"), "/instituciones/#planes": ("Planes", "Qué es gratis y qué incluye cada plan")}
def nav():
    o = ['<nav class="bvc-nav" aria-label="Navegación principal">']
    for m in MENU:
        if len(m) == 2: o.append(f'      <a class="bvc-nav-link{" bvc-ancho" if m[0] in ANGOSTO else ""}" href="{m[0]}">{m[1]}</a>'); continue
        k, t, i, lab, items = m
        o += [f'      <div class="bvc-nav-item" data-dd="{k}">',
              f'        <button type="button" class="bvc-nav-trigger" aria-expanded="false" aria-controls="{i}">{t} {CHEV.format(13)}</button>',
              f'        <div id="{i}" class="bvc-dd bvc-dd-narrow" role="region" aria-label="{lab}">']
        o += [f'          <a class="bvc-dd-a" href="{a}"><strong>{b}</strong><span>{c}</span></a>' for a, b, c in items if c]
        if k == "comunidad": o += [f'          <a class="bvc-dd-a bvc-angosto" href="{a}"><strong>{b}</strong><span>{c}</span></a>' for a, (b, c) in ANGOSTO.items()]
        o += ['        </div>', '      </div>']
    return "\n".join(o + ['    </nav>'])
def mob():
    o = ""
    for m in MENU:
        if len(m) == 2: o += f'<a class="bvc-mob-a" href="{m[0]}">{m[1]}</a>'; continue
        o += f'<details class="bvc-mob-acc"><summary>{m[1]} {CHEV.format(16)}</summary><div class="bvc-mob-acc-body">' + "".join(f'<a class="bvc-mob-a" href="{a}">{b}</a>' for a, b, _ in m[4]) + '</div></details>'
    return o
if __name__ == "__main__":
    n = 0
    for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
        rel = pathlib.Path(f).relative_to(ROOT).parts
        if rel[0] in ("en", "pt", "fr", "de", "node_modules"): continue
        s = open(f, encoding="utf-8", newline="").read()
        nl = "\r\n" if "\r\n" in s else "\n"
        t = re.sub(r'<nav class="bvc-nav".*?</nav>', lambda _: nav().replace("\n", nl), s, count=1, flags=re.S)
        if t != s: open(f, "w", encoding="utf-8", newline="").write(t); n += 1
    p = ROOT / "shared/bivec-chrome.js"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"/\*MENU\*/.*?/\*FIN\*/", lambda _: "/*MENU*/" + json.dumps(mob(), ensure_ascii=False) + "/*FIN*/", s, flags=re.S)
    p.write_text(s, encoding="utf-8")
    print("páginas actualizadas:", n)

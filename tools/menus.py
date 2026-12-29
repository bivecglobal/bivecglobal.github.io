#!/usr/bin/env python3
"""Menú principal en español: única fuente. Escribe el de computadora en cada página y el de celular en bivec-chrome.js.
Uso: python3 tools/menus.py   (después subir ?v= de bivec-chrome.js si cambió el de celular)"""
import glob, re, pathlib, json
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHEV = '<svg class="bvc-chev" width="{0}" height="{0}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>'
# (ruta, título, detalle). None = solo en celular; vacío = enlace final a la lista completa. Un texto suelto es el subtítulo que abre una columna.
MENU = [
 ("tests", "Tests", "bvcDdTests", "Tests por tema", [
  "Psicológicos",
  ("/big-five/", "Personalidad (Big Five)", "120 preguntas · 15 a 20 min"),
  ("/phq-gad/", "Depresión y ansiedad (PHQ-9 / GAD-7)", "16 preguntas · 3 min"),
  ("/orientacion-vocacional/", "Orientación vocacional (Holland)", "30 actividades · 4 min"),
  ("/burnout-laboral/", "Burnout (CBI-19)", "19 preguntas · 3 min"),
  ("/escala-rosenberg/", "Autoestima (Rosenberg)", "10 preguntas"),
  ("/evaluacion/", "Ver todos los tests →", ""),
  "Riesgo laboral por país",
  ("/riesgo-psicosocial-ecuador/", "Ecuador", "MDT-58"),
  ("/nom-035/", "México", "NOM-035"),
  ("/riesgo-psicosocial-colombia/", "Colombia", "Resolución 2764"),
  ("/riesgo-psicosocial-peru/", "Perú", "SUNAFIL"),
  ("/riesgo-psicosocial-chile/", "Chile", "CEAL-SM"),
  ("/riesgo-psicosocial-espana/", "España", "F-PSICO 4.1")]),
 ("herramientas", "Herramientas", "bvcDdTools", "Herramientas para tus datos y tu tesis", [
  "¿Qué necesitas?",
  ("/studio/", "BIVEC Studio", "Gráficas y análisis desde tu archivo Excel o SPSS"),
  ("/herramientas/limpiar-encuestas-excel/", "Limpiar una encuesta", "Pasa las respuestas de Google Forms a números"),
  ("/herramientas/contraste-hipotesis-apa7/", "Saber qué prueba usar", "Te ayuda a elegir la prueba estadística"),
  ("/tesis/", "Guía para tesis", "Qué test usar, citas y ficha para tu tutor"),
  ("/herramientas/consentimiento-informado-tesis/", "Consentimiento informado", "Plantilla en Word"),
  ("/herramientas/formato-juicio-expertos-word/", "Formato de juicio de expertos", "Plantilla en Word"),
  "Calculadoras",
  ("/herramientas/alfa-cronbach-omega/", "Alfa de Cronbach y Omega", "¿Mi cuestionario es confiable?"),
  ("/herramientas/v-de-aiken/", "V de Aiken", "¿Los expertos están de acuerdo?"),
  ("/herramientas/tamano-muestral-tesis/", "Tamaño de muestra", "¿A cuántas personas necesito?"),
  ("/herramientas/prueba-normalidad-shapiro-wilk/", "Shapiro-Wilk", "¿Mis datos son normales?"),
  ("/herramientas/correlacion-spearman-apa7/", "Spearman y Pearson", "¿Dos variables se relacionan?"),
  ("/herramientas/", "Ver las 27 calculadoras →", "")]),
 ("/instituciones/#planes", "Planes"),
 ("comunidad", "Más", "bvcDdComm", "Proyecto y participación", [
  "Participa",
  ("/voluntariado/", "Voluntariado en línea", "8 minutos, con constancia"),
  ("/segunda-mirada/resultados/", "Resultados del voluntariado", "Datos por país y colaboradores"),
  ("/colaborar/", "Colaborar con tu tesis o base", "Valida tus datos en el navegador"),
  ("/v/", "Verificar una constancia", "Comprueba un código o QR"),
  "El proyecto",
  ("/nosotros/", "Acerca de BIVEC", "Quién lo hace y con qué fuentes"),
  ("/impacto/", "Impacto y transparencia", "Actividad real y correcciones"),
  ("/estandar/", "Estándar de IA (BIVEC-PSY)", "Cómo evaluamos a las IA"),
  ("/privacidad/", "Privacidad", "Sin nombres ni correos en los tests"),
  ("/accesibilidad/", "Accesibilidad", None),
  ("/developers/", "Desarrolladores", "API y código abierto")]),
]
# Otros idiomas: la misma barra corta en todos. (páginas que existen en cada idioma)
def _t(b, n, r):  # carpeta, títulos de columnas, 8 herramientas
    return [n[0], *r[:5], n[1], *r[5:]]
IDIOMAS = {
 "en": ("Main navigation", [("/en/studio/", "BIVEC Studio"),
  ("herramientas", "Tools", "bvcDdTools", "Studio tools", _t("", ("Charts and tables", "Text and models"), [
   ("/en/tools/table-1-generator/", "Table 1", "Describe your sample"), ("/en/tools/bioplot-scientific-graphs/", "BioPlot", "Compare groups in a chart"),
   ("/en/tools/roc-curve-delong/", "ROC curve", "How accurate is a test?"), ("/en/tools/kaplan-meier-survival/", "Kaplan-Meier", "Time until an event"),
   ("/en/tools/bland-altman-plot/", "Bland-Altman", "Do two methods agree?"), ("/en/tools/iramuteq-reinert-web/", "IRaMuTeQ Web", "Interviews and open text"),
   ("/en/tools/machine-learning-neural-network-builder/", "Machine learning", "Train predictive models"), ("/en/tools/psychometric-network-analysis/", "Network analysis", "How symptoms connect")])),
  ("/en/survey-data-cleaner/", "Survey cleaner"), ("/en/datasets/", "Datasets"), ("/en/", "About"), ("/", "Español")]),
 "pt": ("Navegação principal", [("/pt/studio/", "BIVEC Studio"),
  ("herramientas", "Ferramentas", "bvcDdTools", "Ferramentas do Studio", _t("", ("Gráficos e tabelas", "Texto e modelos"), [
   ("/pt/ferramentas/tabela-1-clinica/", "Tabela 1", "Descreva sua amostra"), ("/pt/ferramentas/bioplot-graficos-cientificos/", "BioPlot", "Compare grupos em um gráfico"),
   ("/pt/ferramentas/curva-roc-delong/", "Curva ROC", "Quão preciso é um teste?"), ("/pt/ferramentas/curva-kaplan-meier/", "Kaplan-Meier", "Tempo até um evento"),
   ("/pt/ferramentas/grafico-bland-altman/", "Bland-Altman", "Dois métodos concordam?"), ("/pt/ferramentas/iramuteq-online-reinert/", "IRaMuTeQ Online", "Entrevistas e texto livre"),
   ("/pt/ferramentas/machine-learning-redes-neurais/", "Machine learning", "Treine modelos preditivos"), ("/pt/ferramentas/psicometria-redes/", "Análise de redes", "Como os sintomas se conectam")])),
  ("/pt/limpeza-dados-questionario/", "Limpar questionário"), ("/pt/guias/como-fazer-tabela-1-artigo-cientifico-word-p-valor/", "Guia"), ("/", "Español")]),
 "fr": ("Navigation principale", [("/fr/studio/", "BIVEC Studio"),
  ("herramientas", "Outils", "bvcDdTools", "Outils du Studio", _t("", ("Graphiques et tableaux", "Texte et modèles"), [
   ("/fr/outils/generateur-tableau-1/", "Tableau 1", "Décrire votre échantillon"), ("/fr/outils/bioplot-graphiques-scientifiques/", "BioPlot", "Comparer des groupes"),
   ("/fr/outils/courbe-roc-delong/", "Courbe ROC", "Un test est-il précis ?"), ("/fr/outils/courbe-kaplan-meier/", "Kaplan-Meier", "Temps avant un événement"),
   ("/fr/outils/graphique-bland-altman/", "Bland-Altman", "Deux méthodes concordent-elles ?"), ("/fr/outils/iramuteq-en-ligne-reinert/", "IRaMuTeQ en ligne", "Entretiens et texte libre"),
   ("/fr/outils/machine-learning-reseaux-neurones/", "Machine learning", "Entraîner des modèles"), ("/fr/outils/psychometrie-reseaux/", "Analyse de réseaux", "Comment les symptômes se relient")])),
  ("/fr/guides/iramuteq-erreur-r-none1-mac-alternative-en-ligne/", "Guide"), ("/", "Español")]),
 "de": ("Hauptnavigation", [("/de/studio/", "BIVEC Studio"),
  ("herramientas", "Werkzeuge", "bvcDdTools", "Studio-Werkzeuge", _t("", ("Diagramme und Tabellen", "Modelle"), [
   ("/de/tools/tabelle-1-generator/", "Tabelle 1", "Stichprobe beschreiben"), ("/de/tools/bioplot-wissenschaftliche-grafiken/", "BioPlot", "Gruppen vergleichen"),
   ("/de/tools/roc-kurve-delong/", "ROC-Kurve", "Wie genau ist ein Test?"), ("/de/tools/kaplan-meier-kurve/", "Kaplan-Meier", "Zeit bis zu einem Ereignis"),
   ("/de/tools/bland-altman-diagramm/", "Bland-Altman", "Stimmen zwei Methoden überein?"),
   ("/de/tools/machine-learning-neuronale-netze/", "Machine Learning", "Modelle trainieren"), ("/de/tools/psychometrische-netzwerkanalyse/", "Netzwerkanalyse", "Wie Symptome zusammenhängen")])),
  ("/", "Español")]),
}
def nav(menu=None, etiqueta="Navegación principal"):
    o = [f'<nav class="bvc-nav" aria-label="{etiqueta}">']
    for m in menu or MENU:
        if len(m) == 2: o.append(f'      <a class="bvc-nav-link" href="{m[0]}">{m[1]}</a>'); continue
        k, t, i, lab, items = m
        cols = isinstance(items[0], str)
        o += [f'      <div class="bvc-nav-item" data-dd="{k}">',
              f'        <button type="button" class="bvc-nav-trigger" aria-expanded="false" aria-controls="{i}">{t} {CHEV.format(13)}</button>',
              f'        <div id="{i}" class="bvc-dd bvc-dd-{"wide" if cols else "narrow"}" role="region" aria-label="{lab}">']
        for n, x in enumerate(items):
            if isinstance(x, str): o += (['          </div>'] if n else []) + ['          <div class="bvc-dd-col">', f'          <div class="bvc-dd-label">{x}</div>']
            elif x[2] == "": o.append(f'          <a class="bvc-dd-a bvc-dd-todo" href="{x[0]}"><strong>{x[1]}</strong></a>')
            elif x[2]: o.append(f'          <a class="bvc-dd-a" href="{x[0]}"><strong>{x[1]}</strong><span>{x[2]}</span></a>')
        o += (['          </div>'] if cols else []) + ['        </div>', '      </div>']
    return "\n".join(o + ['    </nav>'])
def mob(menu=None):
    o = ""
    for m in menu or MENU:
        if len(m) == 2: o += f'<a class="bvc-mob-a" href="{m[0]}">{m[1]}</a>'; continue
        o += f'<details class="bvc-mob-acc"><summary>{m[1]} {CHEV.format(16)}</summary><div class="bvc-mob-acc-body">'
        o += "".join(f'<div class="bvc-dd-label">{x}</div>' if isinstance(x, str) else f'<a class="bvc-mob-a{" bvc-dd-todo" if x[2] == "" else ""}" href="{x[0]}">{x[1]}</a>' for x in m[4]) + '</div></details>'
    return o
if __name__ == "__main__":
    n = 0
    for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
        rel = pathlib.Path(f).relative_to(ROOT).parts
        if rel[0] == "node_modules": continue
        s = open(f, encoding="utf-8", newline="").read()
        nl = "\r\n" if "\r\n" in s else "\n"
        et, menu = IDIOMAS.get(rel[0], (None, None)) if len(rel) > 1 else (None, None)
        t = re.sub(r'<nav class="bvc-nav".*?</nav>', lambda _: (nav(menu, et) if menu else nav()).replace("\n", nl), s, count=1, flags=re.S)
        if menu: t = re.sub(r'(<nav class="bvc-mob-list"[^>]*>).*?</nav>', lambda x: x[1] + mob(menu) + "</nav>", t, count=1, flags=re.S)
        if t != s: open(f, "w", encoding="utf-8", newline="").write(t); n += 1
    p = ROOT / "shared/bivec-chrome.js"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"/\*MENU\*/.*?/\*FIN\*/", lambda _: "/*MENU*/" + json.dumps(mob(), ensure_ascii=False) + "/*FIN*/", s, flags=re.S)
    p.write_text(s, encoding="utf-8")
    print("páginas actualizadas:", n)

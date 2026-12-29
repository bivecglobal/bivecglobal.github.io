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
 ("studio", "Studio", "bvcDdStudio", "Módulos de BIVEC Studio (Excel, SPSS y texto)", [
  "Tablas y gráficas 600 DPI",
  ("/herramientas/tabla-1-clinica/", "Tabla 1 Clínica", "Describe tu muestra en Word APA 7"),
  ("/herramientas/bioplot-graficas-cientificas/", "BioPlot 600 DPI", "Compara grupos en una gráfica de revista"),
  ("/herramientas/curva-roc-delong/", "Curva ROC + DeLong", "¿Qué tan preciso es un test o puntaje?"),
  ("/herramientas/curva-kaplan-meier/", "Kaplan-Meier", "Supervivencia y tiempo hasta un evento"),
  ("/herramientas/grafico-bland-altman/", "Bland-Altman", "¿Dos instrumentos o evaluadores concuerdan?"),
  "Texto, redes y modelos",
  ("/herramientas/iramuteq-web-reinert/", "IRaMuTeQ Web", "Entrevistas, texto libre y método Reinert"),
  ("/herramientas/psicometria-redes/", "Psicometría de Redes", "Redes EBICglasso y síntomas puente"),
  ("/herramientas/machine-learning-redes-neuronales/", "Machine Learning", "Modelos predictivos en tu navegador"),
  ("/studio/", "Abrir BIVEC Studio →", "")]),
 ("herramientas", "Calculadoras", "bvcDdTools", "Calculadoras APA 7 y recursos para tu tesis", [
  "Tesis y encuestas",
  ("/herramientas/limpiar-encuestas-excel/", "Limpiar una encuesta", "Pasa Google Forms a números y detecta azar"),
  ("/herramientas/contraste-hipotesis-apa7/", "Saber qué prueba usar", "Te ayuda a elegir la prueba estadística"),
  ("/tesis/", "Guía para tesis", "Qué test usar, citas APA 7 y ficha para tu tutor"),
  ("/herramientas/consentimiento-informado-tesis/", "Consentimiento informado", "Plantilla editable en Word (CEISH)"),
  ("/herramientas/formato-juicio-expertos-word/", "Formato de juicio de expertos", "Plantilla en Word para validar ítems"),
  "Calculadoras APA 7",
  ("/herramientas/alfa-cronbach-omega/", "Alfa de Cronbach y Omega", "¿Mi cuestionario es confiable?"),
  ("/herramientas/v-de-aiken/", "V de Aiken", "¿Los expertos están de acuerdo?"),
  ("/herramientas/tamano-muestral-tesis/", "Tamaño de muestra", "¿A cuántas personas necesito?"),
  ("/herramientas/prueba-normalidad-shapiro-wilk/", "Shapiro-Wilk", "¿Mis datos son normales?"),
  ("/herramientas/correlacion-spearman-apa7/", "Spearman y Pearson", "¿Dos variables se relacionan?"),
  ("/herramientas/", "Ver las 27 calculadoras →", "")]),
 ("/instituciones/#planes", "Planes"),
 ("comunidad", "Más", "bvcDdComm", "Proyecto y participación", [
  "Participa",
  ("/voluntariado/", "Voluntariado en línea", "4 a 8 minutos, con constancia"),
  ("/segunda-mirada/resultados/", "Resultados del voluntariado", "Datos por país y colaboradores"),
  ("/colaborar/", "Colaborar con tu tesis o base", "Valida tus datos en el navegador"),
  ("/v/", "Verificar una constancia", "Comprueba un código o QR"),
  "El proyecto",
  ("/nosotros/", "Acerca de BIVEC", "Quién lo hace y con qué fuentes"),
  ("/impacto/", "Impacto y transparencia", "Actividad real y correcciones"),
  ("/estandar/", "Estándar de IA (BIVEC-PSY)", "Cómo evaluamos a las IA"),
  ("/developers/", "Desarrolladores", "API y código abierto")]),
]
# Otros idiomas: barra limpia sin enlace duplicado a Studio junto al logo.
def _t(b, n, r, hub):  # carpeta, títulos de columnas, módulos, enlace final al hub Studio
    return [n[0], *r[:5], n[1], *r[5:], hub]
IDIOMAS = {
 "en": ("Main navigation", [
  ("studio", "Studio", "bvcDdStudio", "BIVEC Studio modules", _t("", ("Charts and tables", "Text and models"), [
   ("/en/tools/table-1-generator/", "Table 1", "Describe your sample"), ("/en/tools/bioplot-scientific-graphs/", "BioPlot", "Compare groups in a chart"),
   ("/en/tools/roc-curve-delong/", "ROC curve", "How accurate is a test?"), ("/en/tools/kaplan-meier-survival/", "Kaplan-Meier", "Time until an event"),
   ("/en/tools/bland-altman-plot/", "Bland-Altman", "Do two methods agree?"), ("/en/tools/iramuteq-reinert-web/", "IRaMuTeQ Web", "Interviews and open text"),
   ("/en/tools/machine-learning-neural-network-builder/", "Machine learning", "Train predictive models"), ("/en/tools/psychometric-network-analysis/", "Network analysis", "How symptoms connect")],
   ("/en/studio/", "Open BIVEC Studio Hub →", ""))),
  ("/en/survey-data-cleaner/", "Survey cleaner"), ("/en/datasets/", "Datasets"), ("/en/", "About"), ("/", "Español")]),
 "pt": ("Navegação principal", [
  ("studio", "Studio", "bvcDdStudio", "Módulos do BIVEC Studio", _t("", ("Gráficos e tabelas", "Texto e modelos"), [
   ("/pt/ferramentas/tabela-1-clinica/", "Tabela 1", "Descreva sua amostra"), ("/pt/ferramentas/bioplot-graficos-cientificos/", "BioPlot", "Compare grupos em um gráfico"),
   ("/pt/ferramentas/curva-roc-delong/", "Curva ROC", "Quão preciso é um teste?"), ("/pt/ferramentas/curva-kaplan-meier/", "Kaplan-Meier", "Tempo até um evento"),
   ("/pt/ferramentas/grafico-bland-altman/", "Bland-Altman", "Dois métodos concordam?"), ("/pt/ferramentas/iramuteq-online-reinert/", "IRaMuTeQ Online", "Entrevistas e texto livre"),
   ("/pt/ferramentas/machine-learning-redes-neurais/", "Machine learning", "Treine modelos preditivos"), ("/pt/ferramentas/psicometria-redes/", "Análise de redes", "Como os sintomas se conectam")],
   ("/pt/studio/", "Abrir BIVEC Studio →", ""))),
  ("/pt/limpeza-dados-questionario/", "Limpar questionário"), ("/pt/guias/como-fazer-tabela-1-artigo-cientifico-word-p-valor/", "Guia"), ("/", "Español")]),
 "fr": ("Navigation principale", [
  ("studio", "Studio", "bvcDdStudio", "Modules BIVEC Studio", _t("", ("Graphiques et tableaux", "Texte et modèles"), [
   ("/fr/outils/generateur-tableau-1/", "Tableau 1", "Décrire votre échantillon"), ("/fr/outils/bioplot-graphiques-scientifiques/", "BioPlot", "Comparer des groupes"),
   ("/fr/outils/courbe-roc-delong/", "Courbe ROC", "Un test est-il précis ?"), ("/fr/outils/courbe-kaplan-meier/", "Kaplan-Meier", "Temps avant un événement"),
   ("/fr/outils/graphique-bland-altman/", "Bland-Altman", "Deux méthodes concordent-elles ?"), ("/fr/outils/iramuteq-en-ligne-reinert/", "IRaMuTeQ en ligne", "Entretiens et texte libre"),
   ("/fr/outils/machine-learning-reseaux-neurones/", "Machine learning", "Entraîner des modèles"), ("/fr/outils/psychometrie-reseaux/", "Analyse de réseaux", "Comment les symptômes se relient")],
   ("/fr/studio/", "Ouvrir BIVEC Studio →", ""))),
  ("/fr/guides/iramuteq-erreur-r-none1-mac-alternative-en-ligne/", "Guide"), ("/", "Español")]),
 "de": ("Hauptnavigation", [
  ("studio", "Studio", "bvcDdStudio", "BIVEC Studio-Module", _t("", ("Diagramme und Tabellen", "Modelle"), [
   ("/de/tools/tabelle-1-generator/", "Tabelle 1", "Stichprobe beschreiben"), ("/de/tools/bioplot-wissenschaftliche-grafiken/", "BioPlot", "Gruppen vergleichen"),
   ("/de/tools/roc-kurve-delong/", "ROC-Kurve", "Wie genau ist ein Test?"), ("/de/tools/kaplan-meier-kurve/", "Kaplan-Meier", "Zeit bis zu einem Ereignis"),
   ("/de/tools/bland-altman-diagramm/", "Bland-Altman", "Stimmen zwei Methoden überein?"),
   ("/de/tools/machine-learning-neuronale-netze/", "Machine Learning", "Modelle trainieren"), ("/de/tools/psychometrische-netzwerkanalyse/", "Netzwerkanalyse", "Wie Symptome zusammenhängen")],
   ("/de/studio/", "BIVEC Studio öffnen →", ""))),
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
_ICO_T = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{0}</svg>'
_DOCK_ICO = {
 "tests": _ICO_T.format('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>'),
 "studio": _ICO_T.format('<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>'),
 "calc": _ICO_T.format('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'),
 "data": _ICO_T.format('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>'),
 "search": _ICO_T.format('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
 "menu": _ICO_T.format('<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>'),
}
_DOCK_CFG = {
 "es": ("Navegación principal del celular", [("/evaluacion/", "Tests", "tests"), ("/studio/", "Studio", "studio"), ("/herramientas/", "Calc.", "calc")], "Buscar", "Menú"),
 "en": ("Mobile main navigation", [("/en/studio/", "Studio", "studio"), ("/en/survey-data-cleaner/", "Cleaner", "calc"), ("/en/datasets/", "Datasets", "data")], "Search", "Menu"),
 "pt": ("Navegação principal do celular", [("/pt/studio/", "Studio", "studio"), ("/pt/limpeza-dados-questionario/", "Limpeza", "calc")], "Buscar", "Menu"),
 "fr": ("Navigation principale mobile", [("/fr/studio/", "Studio", "studio")], "Chercher", "Menu"),
 "de": ("Mobile Hauptnavigation", [("/de/studio/", "Studio", "studio")], "Suche", "Menü"),
}
_ST_MOD_RE = re.compile(r"^/herramientas/(tabla-1-clinica|bioplot-graficas-cientificas|curva-roc-delong|curva-kaplan-meier|grafico-bland-altman|iramuteq-web-reinert|machine-learning-redes-neuronales|psicometria-redes)(/|$)")

def dock_html(rel_parts, has_cmdk):
    lang = rel_parts[0] if len(rel_parts) > 1 and rel_parts[0] in ("en", "pt", "fr", "de") else "es"
    if rel_parts[-1] == "index.html":
        page_path = "/" + "/".join(rel_parts[:-1]) + ("/" if len(rel_parts) > 1 else "")
    else:
        page_path = "/" + "/".join(rel_parts)
    aria, links, s_lbl, m_lbl = _DOCK_CFG[lang]
    cual = -1
    if lang == "es":
        if page_path.startswith("/studio/") or _ST_MOD_RE.match(page_path):
            cual = 1
        elif (page_path.startswith("/herramientas/") and not _ST_MOD_RE.match(page_path)) or page_path.startswith("/tesis/"):
            cual = 2
        elif re.match(r"^/(evaluacion|big-five|phq-|gad-7|burnout|orientacion|escala-|nom-035|riesgo-|test-)", page_path):
            cual = 0
    elif lang == "en":
        if page_path.startswith("/en/datasets/"): cual = 2
        elif page_path.startswith("/en/survey-data-cleaner/"): cual = 1
        elif page_path.startswith("/en/studio/") or page_path.startswith("/en/tools/"): cual = 0
    elif lang == "pt":
        if page_path.startswith("/pt/limpeza-dados-questionario/"): cual = 1
        elif page_path.startswith("/pt/studio/") or page_path.startswith("/pt/ferramentas/"): cual = 0
    else:
        if page_path.startswith(f"/{lang}/studio/") or re.match(r"^/(fr/outils|de/tools)/", page_path): cual = 0
    parts = [f'<a href="{h}"{" aria-current=\"page\"" if i == cual else ""}>{_DOCK_ICO[ic]}<span>{lb}</span></a>' for i, (h, lb, ic) in enumerate(links)]
    if has_cmdk:
        parts.append(f'<button type="button" data-busca>{_DOCK_ICO["search"]}<span>{s_lbl}</span></button>')
    parts.append(f'<span data-slot5 style="display:contents"><button type="button" data-menu aria-label="{m_lbl}">{_DOCK_ICO["menu"]}<span>{m_lbl}</span></button></span>')
    return f'<nav class="bvm-tabs no-print" aria-label="{aria}">' + "".join(parts) + "</nav>"

if __name__ == "__main__":
    n = 0
    for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
        rel = pathlib.Path(f).relative_to(ROOT).parts
        if rel[0] == "node_modules": continue
        s = open(f, encoding="utf-8", newline="").read()
        nl = "\r\n" if "\r\n" in s else "\n"
        if rel[0] in ("en", "pt", "fr"): continue  # los escribe tools/espejo/cabecera.py
        et, menu = IDIOMAS.get(rel[0], (None, None)) if len(rel) > 1 else (None, None)
        t = re.sub(r'<nav class="bvc-nav".*?</nav>', lambda _: (nav(menu, et) if menu else nav()).replace("\n", nl), s, count=1, flags=re.S)
        if menu: t = re.sub(r'(<nav class="bvc-mob-list"[^>]*>).*?</nav>', lambda x: x[1] + mob(menu) + "</nav>", t, count=1, flags=re.S)
        if '<nav class="bvm-tabs' in t:
            t = re.sub(r'<nav class="bvm-tabs\b.*?</nav>', lambda _: dock_html(rel, 'id="bvcCmdkTrigger"' in t), t, count=1, flags=re.S)
        if t != s: open(f, "w", encoding="utf-8", newline="").write(t); n += 1
    p = ROOT / "shared/bivec-chrome.js"
    s = p.read_text(encoding="utf-8")
    s = re.sub(r"/\*MENU\*/.*?/\*FIN\*/", lambda _: "/*MENU*/" + json.dumps(mob(), ensure_ascii=False) + "/*FIN*/", s, flags=re.S)
    p.write_text(s, encoding="utf-8")
    print("páginas actualizadas:", n)

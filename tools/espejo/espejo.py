#!/usr/bin/env python3
"""Espejo: arma la misma página en inglés (en) y portugués de Brasil (pt) a partir de la página en español.
  python3 tools/espejo/espejo.py saca  ruta/          -> textos que hay que escribir
  python3 tools/espejo/espejo.py arma                 -> escribe las páginas y dice qué textos faltan
Los textos viven en tools/espejo/textos/<lang>.json y las rutas en tools/espejo/rutas.json.
El HTML y los cálculos son los mismos que en español: solo cambian los textos, las direcciones y el formato de los números."""
import re, sys, json, os, html
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); AQUI = os.path.join(RAIZ, 'tools', 'espejo')
LINEA = r'strong|em|b|i|a|code|span|sub|sup|br|small|abbr|mark|kbd|time|cite|u|wbr'
TROZO = re.compile(r'((?:<!--[\s\S]*?-->)|<script\b[\s\S]*?</script>|<style\b[\s\S]*?</style>|<svg\b[\s\S]*?</svg>|</?(?!(?:' + LINEA + r')\b)[a-zA-Z][^>]*>)', re.I)
LETRA = re.compile(r'[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}')
CAD = re.compile(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'|`(?:[^`\\]|\\.)*`')
ATR = re.compile(r'\b(placeholder|aria-label|title|alt|data-label|data-tip|data-bvc-tip|content)="([^"]*)"')
def lee(p): return open(os.path.join(RAIZ, p), encoding='utf8', newline='').read()
def js(p): return json.load(open(os.path.join(AQUI, p), encoding='utf8')) if os.path.exists(os.path.join(AQUI, p)) else {}
def limpia(t):
    a = len(t) - len(t.lstrip()); b = len(t.rstrip()); return t[:a], t[a:b], t[b:]
def solo_marcas(t): return not LETRA.search(re.sub(r'<[^>]+>|&\w+;', '', t))
HIJO = re.compile(r'<(' + LINEA + r')\b[^>]*>', re.I)
def hijos(t):
    """Si el trozo es solo una fila de etiquetas (sin texto suelto), lo parte para traducir cada una por separado."""
    out, i = [], 0
    while i < len(t):
        m = HIJO.match(t, i)
        if not m:
            j = t.find('<', i); j = len(t) if j < 0 else j
            if j == i: return None
            if LETRA.search(re.sub(r'&\w+;', '', t[i:j])): return None
            out.append((0, t[i:j])); i = j; continue
        g = m.group(1).lower()
        if g in ('br', 'wbr'): out.append((0, m.group(0))); i = m.end(); continue
        n, k = 1, m.end()
        for c in re.compile(r'<(/?)' + g + r'\b[^>]*>', re.I).finditer(t, k):
            n += -1 if c.group(1) else 1
            if not n: break
        else: return None
        out += [(0, m.group(0)), (1, t[m.end():c.start()]), (0, c.group(0))]; i = c.end()
    return out
def frase(t, cambia, c='txt'):
    if solo_marcas(t): return t
    a, m, b = limpia(t); h = hijos(m)
    if h: return a + ''.join(frase(x, cambia, c) if k else ATR.sub(lambda q: f'{q.group(1)}="{cambia(q.group(2), "atr")}"' if q.group(1) != 'content' and LETRA.search(q.group(2)) else q.group(0), x) for k, x in h) + b
    return a + cambia(m, c) + b
EXACTOS = {' y P67 = ', ' y b = ', 'Puntaje_Directo;Frecuencia;Percentil;Puntuacion_Z;Puntuacion_T;Estanino;Nivel', 'Caso;Puntaje_Directo;Percentil;Puntuacion_Z;Puntuacion_T;Estanino;Nivel', 'Baremo_Tabla_BIVEC.csv', 'Casos_Baremados_SPSS_BIVEC.csv', 'cuestionable', 'a priori', 'baja', 'moderada', 'alta', 'muy alta', 'Ansiedad_Puntaje', 'excelente', 'buena', 'aceptable', 'Juez_', 'Atentamente,', 'Autor(es)', 'BIVEC_Plantilla_Tabulacion_', 'Jueces.csv', 'BIVEC_Formato_Juicio_Expertos_', 'n_Jueces', 'Resultados_V_de_Aiken_BIVEC.csv', '=(PROMEDIO(B2:F2)-$H$1)/($H$2-$H$1)', '=(5/(5-1))*(1-(SUMA(B52:F52)/G52))'}
CODIGO = re.compile(r'^[.#\[]\w|^(use strict|https?://)|^[\w./#-]+\.(js|css|png|svg)|^(verdict |v-ok|btn |wb-|st-|bva-|bvc-|translate|rotate|rgba?\()|^[a-z]+\[|\bfill="|\bcx="|\bx1?="|^" (cy|width|height|stroke|x|y|r)="')
VALORES = {  # ejemplos escritos dentro de casillas
 'Estrés académico y estrategias de afrontamiento en estudiantes universitarios': {'en': 'Academic stress and coping strategies in university students', 'pt': 'Estresse acadêmico e estratégias de enfrentamento em estudantes universitários', 'fr': "Stress universitaire et stratégies d'adaptation chez les étudiants"},
 'María Fernanda Paredes López': {'en': 'Emily Carter', 'pt': 'Mariana Souza Ribeiro', 'fr': 'Camille Moreau'},
 'Facultad de Ciencias Humanas y Sociales': {'en': 'School of Social Sciences', 'pt': 'Faculdade de Ciências Humanas e Sociais', 'fr': 'Faculté des sciences humaines et sociales'},
 'Cuestionario de Estrés Académico Universitario (CEAU-8)': {'en': 'University Academic Stress Questionnaire (8 items)', 'pt': 'Questionário de Estresse Acadêmico Universitário (8 itens)', 'fr': 'Questionnaire de stress universitaire (8 items)'},
 'Estrés académico': {'en': 'Academic stress', 'pt': 'Estresse acadêmico', 'fr': 'Stress universitaire'},
}
def es_texto_js(lit):
    """¿Este literal de código es un texto que lee una persona?"""
    x = lit[1:-1]
    if x in EXACTOS: return True
    if re.match(r'^BIVEC_\w+\.(docx|csv|xlsx|png|svg|txt|json)$', x): return True
    if 'aria-label="' in x or 'title="' in x or 'placeholder="' in x: return True
    if CODIGO.search(x) or not (LETRA.search(x) or x in (' y ', ' %', ') y ', ' a ', ' de ')): return False
    if x in (' y ', ' %', ') y ', ' a ', ' de '): return True
    t = re.sub(r'<[^>]*>', '\x00', re.sub(r'<[^>]*$', '\x00', re.sub(r'^[^<>]*["\'/]>', '\x00', x))).replace('&lt;', '<').replace('\x00', '')
    if not LETRA.search(t): return False
    if re.search(r'[áéíóúñÁÉÍÓÚÑ¿¡✓→]', t): return True
    if x == t and re.match(r'^[a-z][\w-]*( [a-z][\w-]*)*$', t) and ' ' not in t.strip(): return x != x.strip()
    if re.search(r'\\[tn]\S', x) and re.search(r'[A-Za-z]{3}', x): return True
    return bool(re.search(r'[A-Za-z]{2,}', t) and (re.search(r'\s', x) or re.match(r'^[A-Z][a-z]{3,}$', x)))
def partes(s):
    """Devuelve (cabeza, principal, resto): el menú y el pie vienen de la plantilla del idioma."""
    i, j = s.index('<main'), s.index('</main>') + 7; return s[:i], s[i:j], s[j:]
def codigo(t, cambia):
    f = lambda m: m.group(0)[0] + cambia(m.group(0)[1:-1], 'js' + m.group(0)[0]) + m.group(0)[-1]
    t = re.sub(r'headers: ?\[[^\]]*\]', lambda h: CAD.sub(lambda m: f(m) if LETRA.search(m.group(0)) and not es_texto_js(m.group(0)) else m.group(0), h.group(0)), t)
    return CAD.sub(lambda m: f(m) if es_texto_js(m.group(0)) else m.group(0), t)
def recorre(s, cambia):
    out = []
    for k, t in enumerate(TROZO.split(s)):
        if k % 2:
            if re.match(r'<script', t, re.I) and 'ld+json' not in t[:80] and ' src=' not in t.split('>')[0]:
                i = t.index('>') + 1; t = t[:i] + codigo(t[i:], cambia)
            elif not re.match(r'<(script|style|!--)', t, re.I):
                t = ATR.sub(lambda m: f'{m.group(1)}="{cambia(m.group(2), "atr")}"' if LETRA.search(m.group(2)) and m.group(1) != 'content' else m.group(0), t)
                t = re.sub(r'\b(onclick|onchange)="([^"]*)"', lambda m: f'{m.group(1)}="{codigo(m.group(2), cambia)}"', t)
            out.append(t); continue
        if solo_marcas(t): out.append(t); continue
        out.append(frase(t, cambia))
    return ''.join(out)
def cabeza(s):
    h = s[:s.index('</head>')]; g = lambda r: (re.search(r, h) or [None, ''])[1]
    return {'title': g(r'<title>([^<]*)'), 'desc': g(r'name="description" content="([^"]*)'), 'ogt': g(r'property="og:title" content="([^"]*)'), 'ogd': g(r'property="og:description" content="([^"]*)')}
def ld(s): return re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', s)
CLAVES = {'name', 'headline', 'description', 'text', 'alternativeHeadline', 'abstract', 'about', 'keywords', 'featureList', 'alternateName', 'jobTitle'}
def ld_cambia(o, f, k=None):
    if isinstance(o, dict): return {a: ld_cambia(b, f, a) for a, b in o.items()}
    if isinstance(o, list): return [ld_cambia(b, f, k) for b in o]
    return f(o, 'ld') if isinstance(o, str) and k in CLAVES and LETRA.search(o) else o
def final_js(s):
    r = s[s.index('</main>'):]; return re.findall(r'<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>[\s\S]*?</script>', r)
# Lo que cambia en una página antes de traducirla (lo que no existe o no aplica fuera del español).
def previo(es, s):
    s = s.replace('="./', '="/').replace(', ./img/', ', /img/')
    if es == '/':
        s = re.sub(r'\s*<li><div><div class="ini-t-row"><strong>Riesgo laboral en (?:Ecuador|México)[\s\S]*?</li>', '', s)
        s = s.replace('href="/tesis/">\n        <span class="ini-art', 'href="/herramientas/contraste-hipotesis-apa7/">\n        <span class="ini-art').replace('href="/instituciones/#sst"', 'href="/herramientas/iramuteq-web-reinert/"')
        for a, b in (('Evaluar mi empresa', 'Analizar entrevistas'), ('Riesgo psicosocial laboral con informe Word y Excel.', 'Agrupa los temas de tus textos sin instalar R.'), ('Ver normativa', 'Abrir análisis de texto'), ('Qué test elegir, cómo citarlo y 24 calculadoras APA 7.', 'Di qué quieres comparar y te indicamos la prueba.'), ('Ver guía de tesis', 'Elegir mi prueba'), ('Avanzar mi tesis', 'Elegir prueba estadística'), ('6 suites laborales SST, ', ''), ('7 tests', '5 tests'), ('7 escalas', '5 escalas'), ('27 calculadoras', '24 calculadoras')): s = s.replace(a, b)
    if es == '/evaluacion/':  # sin riesgo laboral por país, muestras ni guías que solo existen en español
        s = s.replace('"../', '"/').replace("'../", "'/")
        s = re.sub(r'\s*<!-- SUITE (?:MEXICO|ECUADOR)[^>]*-->\s*<article[\s\S]*?</article>', '', s); s = re.sub(r'\s*<div class="collab-bar"[\s\S]*?</div>\s*</div>', '', s, count=1); s = re.sub(r'\s*<div class="collab-bar">[\s\S]*?</div>', '', s)
        s = re.sub(r'fetch\("https://api\.somosbivec\.com/api/stats/public"\)[\s\S]*?catch\(function\(\)\{\}\);', '', s)
        s = re.sub(r'\s*<button type="button" class="btn-secondary" onclick="openRepPreview[^>]*>[^<]*</button>', '', s); s = re.sub(r'\s*<a class="btn-secondary" href="/(?!phq-9/|gad-7/)[^"]*">[^<]*</a>', '', s); s = s.replace('>Guía PHQ-9</a>', '>PHQ-9</a>').replace('>Guía GAD-7</a>', '>GAD-7</a>'); s = re.sub(r'\s*<section class="road-wrap"[\s\S]*?</section>', '', s)
    if es == '/herramientas/':  # sin riesgo laboral por país ni guías que solo existen en español
        s = re.sub(r'\s*<section id="sst"[\s\S]*?</section>', '', s); s = re.sub(r'\s*<button[^>]*>Normativa SST \(6\)</button>', '', s)
        s = re.sub(r'\s*<section class="bvc-calc-bridge"[\s\S]*?</section>', '', s); s = re.sub(r'\s*<div style="border-top:1px solid var\(--line\);padding-top:0.8rem[\s\S]*?</div>', '', s); s = re.sub(r'\s*<span>¿Eres jurado[\s\S]*?</span>', '', s)
    return s
RUT0 = json.load(open(os.path.join(AQUI, 'rutas.json'), encoding='utf8'))
ALIAS = {l: {k: RUT0[v][l] for k, v in {'/instituciones/': '/planes/', '/test-big-five-es/': '/big-five/', '/test-phq-gad-es/': '/phq-gad/', '/test-orientacion-vocacional/': '/orientacion-vocacional/', '/test-burnout-cbi/': '/burnout-laboral/', '/colaborar/': '/herramientas/limpiar-encuestas-excel/', '/planes/': '/instituciones/'}.items() if RUT0[v].get(l)} for l in ('en', 'pt', 'fr')}
for _l, _u in (('en', '/en/account/'), ('pt', '/pt/conta/'), ('fr', '/fr/compte/')): ALIAS[_l]['/app/'] = _u
for _l, _u in (('en', '/en/datasets/'), ('pt', '/pt/dados-abertos/'), ('fr', '/fr/donnees-ouvertes/')): ALIAS[_l]['/en/datasets/'] = _u
def textos(ruta):
    s = previo('/' + ruta, lee(ruta + 'index.html')); L = []; f = lambda t, c: (L.append((c, t)), t)[1]
    for v in cabeza(s).values(): v and f(v, 'cab')
    for x in ld(s): ld_cambia(json.loads(x), f)
    recorre(partes(s)[1], f)
    for x in final_js(s):
        if len(x) > 600: recorre(x, f)
    vis = {}; [vis.setdefault(t, c) for c, t in L]; return vis

# ---------- textos ----------
LANGS = {'en': {'html': 'en', 'og': 'en_US', 'home': '/en/'}, 'pt': {'html': 'pt-BR', 'og': 'pt_BR', 'home': '/pt/'}, 'fr': {'html': 'fr', 'og': 'fr_FR', 'home': '/fr/'}}
def clave(t): return re.sub(r'\s+', ' ', re.sub(r'\\[nt]', ' ', html.unescape(t))).strip()
def aplica(tr, t):
    """tr: '=viejo=nuevo' o '~viejo~nuevo' cambian solo esa parte; '=' deja igual; {1}..{n} son las etiquetas del original; {u} su dirección."""
    if tr == '=': return t
    if tr[:1] in '=~' and tr.count(tr[0]) >= 2:
        q = tr[1:].split(tr[0])
        for a, b in zip(q[::2], q[1::2]): t = t.replace(a, b)
        return t
    if '{' in tr:
        e = re.findall(r'<[^>]+>', t); tr = re.sub(r'\{(\d+)\}', lambda m: e[int(m.group(1)) - 1] if int(m.group(1)) <= len(e) else m.group(0), tr)
        u = re.search(r'https://[^\s)]+', t); tr = tr.replace('{u}', u.group(0) if u else '{u}')
    return t[:len(t) - len(t.lstrip())] + tr + t[len(t.rstrip()):]
def pon(t, tr, c, l=''):
    if c.startswith('js'): tr = re.sub(r'(?<!\\)' + c[2], lambda m: '\\' + c[2], tr)
    if tr[:1] == '%' and t[:2] == ' %' and l != 'fr': t = t[1:]
    x = aplica(tr, t)
    if c.startswith('js'):
        return re.sub(r'<(?=[ \d])', '&lt;', x) if '&lt;' in t else x
    if c == 'ld': return html.unescape(re.sub(r'<[^>]+>', '', x) if '<' in tr and '<' not in t else x)
    x = re.sub(r'&(?!#?\w+;)', '&amp;', x)
    if c == 'txt': return re.sub(r'<(?![a-zA-Z/!])', '&lt;', x)
    return html.unescape(x).replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;').replace('\t', '&#9;').replace('\n', '&#10;')
def fija_fr(x):
    """Francés: espacio que no se corta antes de : ; ? ! % » y después de «."""
    return ''.join(p if p[:1] == '<' else re.sub(r'« ', '«\u00a0', re.sub(r'(?<=\S) (?=[:;?!%»](?:\W|$))', '\u00a0', p)) for p in re.split(r'(<[^>]+>)', x))
class Lengua:
    def __init__(s, l): s.l, s.d, s.falta = l, js(f'textos/{l}.json'), {}
    def __call__(s, t, c):
        if t == ' %': return ' %' if s.l == 'fr' else '%'
        k = clave(t); tr = s.d.get(t) if t != k and t in s.d else s.d.get(k)
        if tr is None and k in PROPIOS: return t
        if tr is None: s.falta.setdefault(k, c); return t
        x = pon(t, tr, c, s.l)
        return fija_fr(x) if s.l == 'fr' and c == 'txt' else x
# ---------- direcciones ----------
RUTAS = js('rutas.json')
def refleja(r, l): return r.get(l) and (l in r['espejo'] if isinstance(r.get('espejo'), list) else r.get('espejo'))
def ruta(u, l):
    m = re.match(r'(https://somosbivec\.com)?(/[^?#]*)([?#].*)?$', u)
    if not m: return u
    d, p, q = m.group(1) or '', m.group(2), m.group(3) or ''
    if p in ALIAS[l]: return d + ALIAS[l][p] + q
    if p in RUTAS and RUTAS[p].get(l): return d + RUTAS[p][l] + q
    return u
def enlaces(s, l):
    s = re.sub(r'\b(href|action)="(/[^"]*|https://somosbivec\.com/[^"]*)"', lambda m: f'{m.group(1)}="{ruta(m.group(2), l)}"' + (' hreflang="es"' if m.group(1) == 'href' and ruta(m.group(2), l) == m.group(2) and re.match(r'(https://somosbivec\.com)?/([a-z0-9-]+/)*([?#].*)?$', m.group(2)) and not re.match(r'(https://somosbivec\.com)?/(en|pt|fr|app|v|shared|datasets)/', m.group(2)) else ''), s)
    return re.sub(r'https://somosbivec\.com/[a-z0-9/-]*/(?=[)\s\'"<.,])', lambda m: ruta(m.group(0), l), s)
COMPARTIDOS = ['bivec-stats-core', 'bivec-docx-apa7', 'bivec-smart-input', 'bivec-accion']
VER = open(os.path.join(AQUI, 'version.txt')).read().strip() if os.path.exists(os.path.join(AQUI, 'version.txt')) else '1'
def compartidos(s, l):
    return re.sub(r'/shared/(' + '|'.join(COMPARTIDOS) + r')\.js\?v=[\w.]+', lambda m: f'/shared/i18n/{l}/{m.group(1)}.js?v={VER}', s)
def numeros(s, l):
    """Inglés: punto decimal, y sin el cero en p, η², ω², ε², R² y r (APA 7)."""
    if l != 'en': return s
    s = s.replace('p.toFixed(3).replace(".", ",")', 'p.toFixed(3).replace(/^0/, "")').replace('"= " + fmt(r.p, 3)', '"= " + fmt(r.p, 3).replace(/^0/, "")')
    if 'normRows' not in s: s = s.replace('return Number(n).toFixed(2).replace(".", ",");', 'return Number(n).toFixed(2).replace(/^0\\./, ".");')
    s = s.replace('return Number(n).toFixed(d == null ? 3 : d).replace(".", ",");', 'var v = Number(n).toFixed(d == null ? 3 : d); return d == null || d === 3 ? v.replace(/^(-?)0\\./, "$1.") : v;')
    s = re.sub(r'"(?:-?\d,\d+(?:\\n|(?=")))+"', lambda m: re.sub(r'(\d),(\d)', r'\1.\2', m.group(0)), s)
    s = s.replace('.replace(".", ",")', '').replace('.join(";")', '.join(",")')
    s = re.sub(r'(["\'])((?:&lt;|<|p)? ?)0,(\d+)\1', r'\1\2.\3\1', s)
    s = s.replace('"< .001" : "= " + S.fmt(', '"< .001" : "= " + S.fmtP0(')
    return re.sub(r'((?:[ηωε]²(?:_H)?|R²|r_rb|\bp(?:_\w+)?|\br) = " \+ S\.fmt)\(', r'\1P0(', s)
LOC = {'en': 'en-US', 'pt': 'pt-BR', 'fr': 'fr-FR'}
PRUEBA = {'en': 'Work Burnout (CBI-19)', 'pt': 'Burnout no Trabalho (CBI-19)', 'fr': 'Burnout au travail (CBI-19)'}
def codigo_pagina(s, l):
    s = s.replace('data-locale="es"', f'data-locale="{l}"').replace('lang: "es"', f'lang: "{l}"').replace('renderPillHtml(rec, "es")', f'renderPillHtml(rec, "{l}")')
    s = s.replace('Agotamiento Laboral (CBI-19)', PRUEBA[l]).replace('Sesión T', {'en': 'Session T', 'pt': 'Sessão T', 'fr': 'Séance T'}[l]).replace('>Corte (', {'en': '>Cutoff (', 'pt': '>Corte (', 'fr': '>Seuil ('}[l])
    s = s.replace('"indice-de-lawshe-cvr/" : "v-de-aiken/"', '"%s/" : "%s/"' % tuple(RUTAS[f'/herramientas/{x}/'][l].strip('/').split('/')[-1] for x in ('indice-de-lawshe-cvr', 'v-de-aiken')))
    if l == 'en': s = s.replace('[hdr.join(";")]', '[hdr.join(",")]').replace('concat(blanks).join(";")', 'concat(blanks).join(",")')  # Excel en inglés separa con coma
    s = re.sub(r'(matHeaders = \[[^\]]*)"DE"', lambda m: m.group(1) + '"' + {'en': 'SD', 'pt': 'DP', 'fr': 'ET'}[l] + '"', s)
    if l == 'en':
        s = re.sub(r'([≥≤] ?)(\d+),(\d+)', r'\1\2.\3', s)
        s = s.replace('.replace(/^0,/, ",").replace(/^-0,/, "-,")', '.replace(/^0\\./, ".").replace(/^-0\\./, "-.")').replace('? "ρ" : "r") + " = " + S.fmt(', '? "ρ" : "r") + " = " + S.fmtP0(')
    s = re.sub(r'href=\\"(/[^"\\]*)\\"', lambda m: 'href=\\"' + ruta(m.group(1), l) + '\\"', s)
    def _js_rutas(m):
        tag, body = m.group(1), m.group(2)
        if 'ld+json' in tag or ' src=' in tag: return m.group(0)
        body = re.sub(r'(["\'])(/(?:studio|herramientas|evaluacion)/[^"\']*)\1', lambda k: k.group(1) + ruta(k.group(2), l) + k.group(1) if ruta(k.group(2), l) != k.group(2) else k.group(0), body)
        return tag + body + '</script>'
    s = re.sub(r'(<script\b[^>]*>)([\s\S]*?)</script>', _js_rutas, s, flags=re.I)
    if l != 'fr': s = re.sub(r'(<option[^>]*>)([^<]*)', lambda m: m.group(1) + re.sub(r'(\d) %', r'\1%', re.sub(r'(\d),(\d)', r'\1.\2', m.group(2)) if l == 'en' else m.group(2)), s)
    s = re.sub(r'(</strong>) (?=[,.])', r'\1', s)
    if l != 'fr': s = re.sub(r'(["\']) %(?= ?["\'(,;)<])', r'\1%', s)
    return numeros(re.sub(r'(toLocale\w*String\(["\'])es(?:-\w+)?(["\'])', lambda m: m.group(1) + LOC[l] + m.group(2), s), l)
# ---------- imagen de ejemplo y preguntas propias de cada idioma ----------
IMG = js('imagenes.json'); LOCAL = js('local.json')
TIT = {'es': 'Así se ve el resultado', 'en': 'What the result looks like', 'pt': 'Como fica o resultado', 'fr': 'À quoi ressemble le résultat'}
E = lambda t: html.escape(t, quote=True)
def mete(s, marca, bloque):
    s = re.sub(r'\n?<!-- ' + marca + r':INI -->[\s\S]*?<!-- ' + marca + r':FIN -->', '', s)
    if not bloque: return s
    b = f'\n<!-- {marca}:INI -->{bloque}<!-- {marca}:FIN -->'
    for m in (r'\s*<section class="bpt-faq"', r'\s*<aside class="wb-next-strip', r'\s*<div class="bvc-fresh-meta"', r'\s*</main>'):
        k = re.search(m, s)
        if k: return s[:k.start()] + b + s[k.start():]
    return s
def con_imagen(s, url, l):
    """Imagen real del resultado: visible en la página, elegida como imagen principal para Google Imágenes y al compartir."""
    s0 = s; s = re.sub(r'[ \t]*<script type="application/ld\+json" data-bvc="img">[\s\S]*?</script>\n?', '', s); d = IMG.get(url)
    if not d: return mete(s, 'BIVEC:EJEMPLO', '')
    U = 'https://somosbivec.com'; H = 'pt-BR' if l == 'pt' else l
    blo = f'<section class="bvc-ejemplo" style="margin:1.75rem 0;"><h2 style="font-size:1.125rem;margin:0 0 .75rem;">{d.get("tit") or TIT[l]}</h2><figure style="margin:0;"><img src="{d["src"]}" width="{d["w"]}" height="{d["h"]}" loading="lazy" decoding="async" alt="{E(d["alt"])}" style="width:100%;max-width:760px;height:auto;border-radius:12px;border:1px solid #E2E8F0;display:block;" /><figcaption style="margin-top:.6rem;font-size:0.875rem;color:#475569;max-width:70ch;">{E(d["cap"])}</figcaption></figure></section>'
    if f'<!-- BIVEC:EJEMPLO:INI -->{blo}<!-- BIVEC:EJEMPLO:FIN -->' not in s: s = mete(s, 'BIVEC:EJEMPLO', blo)
    im = {'@type': 'ImageObject', 'contentUrl': U + d['src'], 'url': U + d['src'], 'width': d['w'], 'height': d['h'], 'encodingFormat': 'image/webp', 'caption': d['alt'], 'inLanguage': H, 'creditText': 'BIVEC Open Lab', 'creator': {'@type': 'Organization', 'name': 'BIVEC Open Lab', 'url': U + '/'}}
    x = '<script type="application/ld+json" data-bvc="img">' + json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', '@id': U + url + '#webpage', 'url': U + url, 'inLanguage': H, 'primaryImageOfPage': im}, ensure_ascii=False) + '</script>'
    if x in s0 and f'<!-- BIVEC:EJEMPLO:INI -->{blo}<!-- BIVEC:EJEMPLO:FIN -->' in s0: return s0
    s = s.replace('</head>', x + '\n</head>', 1)
    if d.get('og') != 0: s = re.sub(r'((?:property="og:image"|name="twitter:image") content=")[^"]*', lambda m: m.group(1) + U + d['src'], s)
    if 'max-image-preview:large' not in s: s = re.sub(r'(<link rel="canonical")', r'<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />\n  \1', s, count=1) if 'name="robots"' not in s else s
    return s
SEO = json.load(open(os.path.join(AQUI, '..', 'seo_es.json'), encoding='utf8'))
FUE = {'es': 'Fuentes', 'en': 'Sources', 'pt': 'Fontes', 'fr': 'Sources'}
def quita_seo(s):
    s = re.sub(r'[ \t]*<script type="application/ld\+json" data-bvc="(?:faqes|ref)">[\s\S]*?</script>\n?', '', s)
    return mete(mete(s, 'BIVEC:SOLOES', ''), 'BIVEC:FUENTES', '')
def con_fuentes(s, es, l, extra=None):
    """Fuentes con enlace a la publicación original (visibles y en datos estructurados). Mismas para los cuatro idiomas."""
    s = mete(re.sub(r'[ \t]*<script type="application/ld\+json" data-bvc="ref">[\s\S]*?</script>\n?', '', s), 'BIVEC:FUENTES', ''); R = [SEO['refs'][k] for k in SEO['fuentes'].get(es, [])]; O = SEO['oficial'].get(es, []) if l == 'es' else []
    if R or O:
        li = ''.join(f'<li style="margin:.35rem 0;">{E(t)}' + (f' <a href="https://doi.org/{E(d)}" rel="noopener" target="_blank" style="color:#0F766E;text-decoration:underline;overflow-wrap:anywhere;">doi.org/{E(d)}</a>' if d else '') + '</li>' for t, d in R) + ''.join(f'<li style="margin:.35rem 0;"><a href="{E(u)}" rel="noopener" target="_blank" style="color:#0F766E;text-decoration:underline;">{E(t)}</a></li>' for t, u in O)
        s = mete(s, 'BIVEC:FUENTES', f'<section class="bvc-fuentes" style="margin:1.75rem 0;"><h2 style="font-size:1.125rem;margin:0 0 .5rem;">{FUE[l]}</h2><ul style="margin:0;padding-left:1.1rem;font-size:0.875rem;line-height:1.6;max-width:76ch;">{li}</ul></section>')
    can = re.search(r'rel="canonical" href="([^"]*)', s); o = dict(extra or {})
    if R: o['citation'] = [dict({'@type': 'ScholarlyArticle', 'name': t}, **({'sameAs': 'https://doi.org/' + d} if d else {})) for t, d in R]
    if o and can and es != '/nosotros/': s = s.replace('</head>', '<script type="application/ld+json" data-bvc="ref">' + json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', '@id': can.group(1) + '#webpage', 'url': can.group(1), **o}, ensure_ascii=False) + '</script>\n</head>', 1)
    return s
def con_nivel(s, es, l):
    """Textos, preguntas y lámina que igualan la página con la española (nivel.py y laminas.py)."""
    import nivel
    return nivel.pon(s, es, l, mete)
SOCIAL = {'/studio/': '/herramientas/bioplot-graficas-cientificas/', '/herramientas/': '/herramientas/alfa-cronbach-omega/', '/evaluacion/': '/big-five/'}
def portada_social(s, es, l):
    """Páginas índice: al compartirlas sale una imagen real en su idioma."""
    d = IMG.get(RUTAS.get(SOCIAL.get(es), {}).get(l))
    return re.sub(r'((?:property="og:image"|name="twitter:image") content=")[^"]*', lambda m: m.group(1) + 'https://somosbivec.com' + d['src'], s) if d else s
def con_local(s, es, l):
    q = (LOCAL.get('paginas', {}).get(l) or {}).get(es)
    if not q: return s
    q = [[fija_fr(p), fija_fr(r), f] for p, r, f in q] if l == 'fr' else q
    v, F = [], []
    for p, r, f in q: v.append(f'<h3 style="font-size:1rem;margin:1.1rem 0 .3rem;">{E(p)}</h3><p style="margin:0;font-size:0.9375rem;line-height:1.65;max-width:72ch;">{E(r)}</p>'); F += [x for x in f if x not in F]
    if F: v.append(f'<p style="margin:1.1rem 0 0;font-size:0.8125rem;line-height:1.6;color:#475569;">{LOCAL["fuentes"][l]}' + '; '.join(f'<a href="{E(u)}" rel="noopener" target="_blank" style="color:#0F766E;text-decoration:underline;">{E(t)}</a>' for t, u in F) + '.</p>')
    s = mete(s, 'BIVEC:LOCAL', f'<section class="bvc-local" style="margin:1.75rem 0;"><h2 style="font-size:1.125rem;margin:0 0 .4rem;">{LOCAL["titulo"][l]}</h2>' + ''.join(v) + '</section>')
    def faq(m):
        o = json.loads(m.group(1))
        for g in (o.get('@graph') or [o]):
            if g.get('@type') == 'FAQPage': g['mainEntity'] += [{'@type': 'Question', 'name': p, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for p, r, _ in q]
        return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>'
    return re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>', faq, s)
# ---------- armado ----------
def plantilla(l): return open(os.path.join(AQUI, 'plantilla', l + '.html'), encoding='utf8').read().split('<!--MAIN-->')
def alternos(es):
    r = RUTAS[es]; U = 'https://somosbivec.com'
    return ''.join(f'  <link rel="alternate" hreflang="{h}" href="{U}{p}" />\n' for h, p in [('es', es)] + ([('pt-BR', r['pt']), ('pt', r['pt'])] if r.get('pt') else []) + ([('en', r['en'])] if r.get('en') else []) + ([('fr', r['fr'])] if r.get('fr') else []) + [('x-default', es)])
def pon_alternos(s, es):
    s = re.sub(r'[ \t]*<link rel="alternate" hreflang="[^>]*>\r?\n?', '', s)
    return re.sub(r'([ \t]*<link rel="canonical"[^>]*>)\r?\n', lambda m: m.group(1) + '\n' + alternos(es), s, count=1)
def arma(es, l, L):
    s = quita_seo(previo(es, lee(es[1:] + 'index.html'))); cfg = LANGS[l]; cab, main, fin = partes(s); hdr, pie = plantilla(l)
    head = cab[:cab.index('<body')]; body = re.search(r'<body[^>]*>', cab).group(0)
    head = re.sub(r'<html lang="[^"]*"', f'<html lang="{cfg["html"]}" data-es="{es}"', head)
    head = re.sub(r'(<title>)([^<]*)', lambda m: m.group(1) + pon_t(L, m.group(2), 'txt'), head)
    head = re.sub(r'((?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)") content=")([^"]*)', lambda m: m.group(1) + pon_t(L, m.group(2), 'cab'), head)
    head = re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>', lambda m: '<script type="application/ld+json">' + enlaces(json.dumps(ld_lengua(ld_cambia(sin_ajenos(sin_img(json.loads(m.group(1))), l), L), cfg['html']), ensure_ascii=False), l) + '</script>', head)
    head = re.sub(r'[ \t]*<meta property="og:locale:alternate"[^>]*>\r?\n', '', head).replace('content="es_ES"', f'content="{cfg["og"]}"')
    head = re.sub(r'(href|src)="(?:\.\./)+(favicon\.svg|apple-touch-icon\.png|shared/)', r'\1="/\2', head)
    U = 'https://somosbivec.com'
    head = re.sub(r'((?:rel="canonical" href|property="og:url" content)=")[^"]*', lambda m: m.group(1) + U + RUTAS[es][l], head)
    head = pon_alternos(head, es)
    main = mete(main, 'BIVEC:EJEMPLO', '')
    if IMG.get(RUTAS[es][l]): main = re.sub(r'\s*<figure[^>]*>\s*<img src="/herramientas/img/[\s\S]*?</figure>', '', main)
    head = re.sub(r'<script type="application/ld\+json" data-bvc="img">[\s\S]*?</script>\n?', '', head)
    main = recorre(main, L)
    main = re.sub(r'href="\.\./([^"]*)"', r'href="/herramientas/\1"', main)
    medio = ''.join(re.findall(r'<script\b[\s\S]*?</script>\n?', fin[:fin.index('<footer')])) if '<footer' in fin else ''; scr = medio + fin[fin.index('</footer>') + 9:]; scr = recorre(scr, L)
    if 'bivec-i18n-pages.css' not in head: pass
    ex = os.path.join(AQUI, 'extra', f'{l}-inicio.html')
    if es == '/' and os.path.exists(ex): main = main.replace('  <!-- FAQ -->', open(ex, encoding='utf8').read() + '  <!-- FAQ -->', 1)
    main = re.sub(r'aria-label="([^"{]+)"', lambda m: f'aria-label="{L.d[m.group(1)]}"' if L.d.get(m.group(1), '=')[:1] not in '=~{' else m.group(0), main)
    for a, b in VALORES.items(): main = main.replace(f'value="{a}"', f'value="{b[l]}"')
    if es == '/voluntariado/':
        av_es = {'en': ' (in Spanish)', 'pt': ' (em espanhol)', 'fr': ' (en espagnol)'}[l]
        main = re.sub(r'(<a class="vp-btn" href="/(?:claridad|auditoria-ia|lineas-ayuda)/[^>]*>)([^<]*)', lambda m: m.group(1) + m.group(2) + av_es, main)
        main = re.sub(r'(<a href="/(?:claridad|auditoria-ia|lineas-ayuda)/[^"]*" aria-label="[^"]*)("[^>]*>[\s\S]*?<span aria-hidden="true">)([^<]*)(</span></a>)', lambda m: m.group(1) + av_es + m.group(2) + m.group(3) + av_es + m.group(4), main)
    if es in ('/', '/voluntariado/'): hdr = hdr.replace(' aria-current="page"', '')
    if es == '/' and ruta('/evaluacion/', l) == '/evaluacion/':  # mientras no haya tests en este idioma, la portada no los ofrece
        main = re.sub(r'\s*<p class="hero-sublink">[\s\S]*?</p>', '', main); main = re.sub(r'\s*<section class="ini-sec" aria-labelledby="secTestsHome">[\s\S]*?</section>', '', main)
        main = re.sub(r'\s*<a href="/evaluacion/">\s*<span class="ini-art[\s\S]*?</a>', '', main, count=1); main = re.sub(r'\s*<li><a href="/test-[^"]*"[\s\S]*?</li>', '', main)
    if es == '/' and ruta('/instituciones/', l) == '/instituciones/': main = re.sub(r'\s*<a class="ini-spec-link" href="/planes/">[\s\S]*?</a>', '', main)
    main = main.replace('font-weight:600;color:#475569;">', 'font-weight:600;color:#475569;white-space:nowrap;">')
    o = head + body + '\n' + hdr + enlaces(main, l) + '\n' + pie + enlaces(scr, l)
    if es == '/': o = re.sub(r'\s*<li>\s*<a href="[^"]*" hreflang="es"[^>]*>[\s\S]*?</li>', '', o)
    if es == '/herramientas/': o = re.sub(r'\s*<a class="tool-card"[^>]*hreflang="es"[\s\S]*?</a>', '', o)
    o = codigo_pagina(compartidos(o, l), l)
    o = o.replace('href="/">Español', f'href="{es}">Español')
    for k in LANGS:
        if k != l: o = re.sub(r'<a href="/' + k + r'/"([^>]*)>(English|Português|Français)', lambda m: f'<a href="{RUTAS[es][k]}"{m.group(1)}>{m.group(2)}', o)
    o = portada_social(con_imagen(con_local(o, es, l), RUTAS[es][l], l), es, l); o = con_fuentes(con_nivel(o, es, l), es, l)
    o = re.sub(r'"/herramientas/archivos/BIVEC_Ficha_Juicio_Expertos_V_Aiken_APA7\.docx"( download)?', lambda _: '"' + RUTAS['/herramientas/formato-juicio-expertos-word/'][l] + '"', o)
    if es == '/voluntariado/': o = re.sub(r'\s*<p><a href="/segunda-mirada/resultados/"[\s\S]*?</p>', '', o)
    o = solido(o, l)
    if l != 'fr': o = o.replace('«', '“').replace('»', '”')
    return re.sub(r'<!-- BIVEC:(?:HEADER|FOOTER):(?:START|END) -->\n?', '', o)
RELATOS = '/segunda-mirada/|/claridad/|/auditoria-ia/|/lineas-ayuda/'
def solido(s, l):
    """Quien entra en un idioma se queda en él: quita de la página los enlaces internos que llevan a otro idioma."""
    i, j = s.index('<main') if '<main' in s else s.index('<body'), s.index('</main>') if '</main>' in s else s.index('<footer class="bvc-ftr"'); m = s[i:j]
    m = re.sub(r'\s*<details class="bvc-st-idioma">[\s\S]*?</details>', '', m); m = re.sub(r'\s*<div class="ca-langs"[\s\S]*?</div>', '', m)
    otro = lambda u: not re.match(rf'(https://somosbivec\.com)?/({l}/|shared/)', u) and re.match(r'(https://somosbivec\.com)?/(?!/)', u) and not re.search(r'\.[a-z0-9]{1,5}$', u.split('?')[0].split('#')[0], re.I) and not re.match('(https://somosbivec.com)?(' + RELATOS + ')\\?', u)
    def f(x):
        a, t = x.group(2), x.group(3); u = re.search(r'href="([^"]*)"', a)
        if not u or not otro(u.group(1)): return x.group(0)
        if re.search(r'class="[^"]*(cross-card|btn|tool-card|bvc-st|ini-vol-sec)', a) or re.search(r'<(strong|h3)\b', t): return ''
        v = re.sub(r'<[^>]+>', '', t).strip()
        return '\x00' if v[-1:] in '→↓↗' else x.group(1) + t
    m = re.sub(r'(\s*)<a\b([^>]*)>([\s\S]*?)</a>', f, m)
    m = re.sub(r'\x00\s*·\s*|\s*·\s*\x00|\x00', ' ', m); m = re.sub(r'(?:\s|&nbsp;)*(?:<li>\s*</li>)', '', m)
    return s[:i] + m + s[j:]
def pon_t(L, t, c): return L(t, 'txt' if c == 'txt' else 'atr') if LETRA.search(t) else t
def ld_lengua(o, h):
    if isinstance(o, dict): return {k: (h if k == 'inLanguage' else ld_lengua(v, h)) for k, v in o.items()}
    return [ld_lengua(x, h) for x in o] if isinstance(o, list) else o
def sin_ajenos(o, l):
    """En las listas (ItemList) deja solo páginas que existen en este idioma."""
    if isinstance(o, dict):
        o = {k: sin_ajenos(v, l) for k, v in o.items()}
        if o.get('@type') == 'ItemList' and isinstance(o.get('itemListElement'), list):
            L = [x for x in o['itemListElement'] if not (lambda u: isinstance(u, str) and u.startswith('https://somosbivec.com/') and ruta(u, l) == u)(x.get('url') or (x['item'].get('url') if isinstance(x.get('item'), dict) else x.get('item')))]
            for n, x in enumerate(L, 1): x['position'] = n
            o['itemListElement'] = L
            if 'numberOfItems' in o: o['numberOfItems'] = len(L)
        return o
    return [sin_ajenos(x, l) for x in o] if isinstance(o, list) else o
def sin_img(o):
    """La infografía en español no describe la página en otro idioma."""
    if isinstance(o, dict) and '@graph' in o: o['@graph'] = [x for x in o['@graph'] if x.get('@type') != 'ImageObject']
    if isinstance(o, dict): return {k: sin_img(v) for k, v in o.items() if k not in ('image', 'primaryImageOfPage')}
    return [sin_img(x) for x in o] if isinstance(o, list) else o
def mapa():
    """sitemap.xml: cada página con sus versiones en otros idiomas y su imagen."""
    s = lee('sitemap.xml'); U = 'https://somosbivec.com'; hoy = __import__('datetime').date.today().isoformat(); nuevas = ''
    for es, r in RUTAS.items():
        vs = [('es', es)] + ([('pt-BR', r['pt']), ('pt', r['pt'])] if r.get('pt') else []) + ([('en', r['en'])] if r.get('en') else []) + ([('fr', r['fr'])] if r.get('fr') else [])
        alt = ''.join(f'    <xhtml:link rel="alternate" hreflang="{h}" href="{U}{p}"/>\n' for h, p in vs + [('x-default', es)])
        vistos = set()
        for h, p in vs:
            if p in vistos: continue
            vistos.add(p)
            fp = 'index.html' if p == '/' else p.lstrip('/') + 'index.html'
            if os.path.exists(os.path.join(RAIZ, fp)) and re.search(r'name=["\']robots["\'][^>]*noindex', lee(fp), re.I):
                s = re.sub(r'\s*<url>\s*<loc>' + re.escape(U + p) + r'</loc>[\s\S]*?</url>\n?', '\n', s)
                continue
            m = re.search(r'  <url>\s*<loc>' + re.escape(U + p) + r'</loc>[\s\S]*?</url>\n', s); d = IMG.get(p)
            b = m.group(0) if m else f'  <url>\n    <loc>{U}{p}</loc>\n    <lastmod>{hoy}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>\n'
            c = re.sub(r'\s*<xhtml:link[^>]*/>', '', b)
            if d and d['src'] not in c: c = c.replace('  </url>', f'    <image:image>\n      <image:loc>{U}{d["src"]}</image:loc>\n    </image:image>\n  </url>'); c = re.sub(r'<lastmod>[^<]*', f'<lastmod>{hoy}', c)
            if es == '/' and '<image:' not in c: c = c.replace('  </url>', f'    <image:image>\n      <image:loc>{U}/img/hero-researcher-bivec.webp</image:loc>\n    </image:image>\n  </url>')
            c = re.sub(r'\s*</url>', '\n' + alt.rstrip('\n') + '\n  </url>', c, count=1)
            if m: s = s.replace(m.group(0), c)
            else: nuevas += c
    return escribe('sitemap.xml', s.replace('</urlset>', nuevas + '</urlset>'))
def compartido(n, l, L):
    s = lee(f'shared/{n}.js'); f = lambda t, c: pon(t, L.d[clave(t)], c) if clave(t) in L.d and clave(t) not in NOTOCAR else t
    if n == 'bivec-stats-core':
        i = s.index('5 - Totalmente de acuerdo') if '5 - Totalmente de acuerdo' in s else 0; i = s.index('\n', i); a, b = s[:i], s[i:]
        b = CAD.sub(lambda m: m.group(0)[0] + f(m.group(0)[1:-1], 'js' + m.group(0)[0]) + m.group(0)[-1] if es_texto_js(m.group(0)) or m.group(0)[1:-1] in MAGNITUD else m.group(0), b)
        for k in MAGNITUD: b = b.replace(f'"{k}"', f'"{MAGNITUD[k][l]}"')
        s = a + b
        s = s.replace('  function escH(s) {', '  function fmtP0(x, d) { return fmt(x, d)' + ('.replace(/^(-?)0\\./, "$1.")' if l == 'en' else '') + '; }\n\n  function escH(s) {', 1)
        s = s.replace('fmt: fmt,', 'fmt: fmt, fmtP0: fmtP0,', 1); assert 'fmtP0: fmtP0' in s
        if l == 'en':
            s = s.replace('.replace(".", ",");\n  }', ';\n  }', 1).replace('return "< 0,001";', 'return "< .001";').replace('return fmt(p, 3);', 'return fmtP0(p, 3);', 1)
            s = s.replace('else if (s.indexOf(",") >= 0 && s.indexOf(".") === -1', 'else if (/^-?[1-9]\\d{0,2}(?:,\\d{3})+$/.test(s)) s = s.replace(/,/g, "");\n    else if (s.indexOf(",") >= 0 && s.indexOf(".") === -1', 1)
    else:
        if n == 'bivec-smart-input': s = s.replace('Sí / No', {'en': 'Yes / No', 'pt': 'Sim / Não', 'fr': 'Oui / Non'}[l])
        s = CAD.sub(lambda m: m.group(0)[0] + f(m.group(0)[1:-1], 'js' + m.group(0)[0]) + m.group(0)[-1] if es_texto_js(m.group(0)) or m.group(0) in ('" de "',) else m.group(0), s)
        s = re.sub(r'(["\'])(/herramientas/[^"\']*|/evaluacion/|/studio/)\1(?!\s*:)', lambda m: m.group(1) + ruta(m.group(2), l) + m.group(1), s)
    P = '(document.documentElement.getAttribute("data-es")||location.pathname)'
    if n == 'bivec-docx-apa7':
        s = s.replace('"https://somosbivec.com/herramientas/" + toolSlug + "/"', '"https://somosbivec.com" + location.pathname').replace('"https://somosbivec.com/herramientas/"', f'"https://somosbivec.com{RUTAS["/herramientas/"][l]}"').replace('opts.lang || "es"', f'opts.lang || "{l}"').replace('location.pathname', P).replace('"https://somosbivec.com" + ' + P, '"https://somosbivec.com" + location.pathname')
        # Evitar fuga a /herramientas/consentimiento-informado-tesis/ (solo ES) en el toast post-Word de tamaño muestral
        gp = RUTAS['/herramientas/potencia-estadistica-gpower/'][l]
        gpl = {'en': 'Next step: Statistical power (G*Power) →', 'pt': 'Próximo passo: Poder estatístico (G*Power) →', 'fr': 'Étape suivante : Puissance statistique (G*Power) →'}[l]
        s = re.sub(r'("/herramientas/tamano-muestral-tesis/":\s*\{\s*href:\s*)"/herramientas/consentimiento-informado-tesis/",(\s*label:\s*)"[^"]*"', lambda m: f'{m.group(1)}"{gp}",{m.group(2)}"{gpl}"', s)
        st_lbl = {'en': '600 DPI charts in Studio →', 'pt': 'Gráficos 600 DPI no Studio →', 'fr': 'Graphiques 600 DPI dans Studio →'}[l]
        s = s.replace('href="/studio/"', f'href="/{l}/studio/"').replace('Gráficos 600 DPI en Studio →', st_lbl)
        # Localizar citas de software (.docx) y barra colapsable de citas (ABNT en PT, ISO 690 en FR, APA 7 §9.38)
        sw_cite = {
            'en': 'Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab: Open browser-local psychometrics and computational statistics infrastructure* (Version 1.9.0) [Computer software]. BIVEC Open Lab. https://somosbivec.com/en/',
            'pt': 'Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab: Infraestrutura aberta de psicometria e estatística computacional no navegador* (Versão 1.9.0) [Software web]. BIVEC Open Lab. https://somosbivec.com/pt/',
            'fr': 'Imbaquingo Castro, J. A. (2026). *BIVEC Open Lab : Infrastructure ouverte de psychométrie et statistique computationnelle dans le navigateur* (Version 1.9.0) [Logiciel]. BIVEC Open Lab. https://somosbivec.com/fr/',
        }[l]
        bfes_cite = {
            'en': 'Imbaquingo Castro, J. A. (2026). *Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120)* [Big Five Personality Test (BF-ES): Technical manual, Spanish ed.] (Version 1.3.0). BIVEC Open Lab. ',
            'pt': 'Imbaquingo Castro, J. A. (2026). *Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120)* [Teste de Personalidade Big Five (BF-ES): Manual técnico, ed. em espanhol] (Versão 1.3.0). BIVEC Open Lab. ',
            'fr': 'Imbaquingo Castro, J. A. (2026). *Test de Personalidad Big Five (BF-ES): Manual del Cuestionario de los Cinco Factores (30 Facetas · IPIP-NEO-120)* [Test de personnalité Big Five (BF-ES) : Manuel technique, éd. en espagnol] (Version 1.3.0). BIVEC Open Lab. ',
        }[l]
        cite_ui = {
            'en': {
                'lang': 'en', 'verLbl': 'Version', 'swLbl': 'Computer software', 'availLbl': 'Available from:',
                'defaultFmt': 'apa', 'fmts': ['apa', 'vancouver', 'bibtex'],
                'summary': 'How to cite this tool', 'badges': 'APA 7 · BibTeX · .ris',
                'toolbarBtn': 'Copy APA 7 citation', 'copied': '✓ Citation copied',
                'copyBtn': 'Copy citation', 'risBtn': 'Download .ris (Zotero)',
                'note': 'Always cite the original authors of the statistical method first; this reference is for the web software only.',
                'aboutUrl': '/en/about/', 'aboutLbl': 'Authorship & ORCID',
            },
            'pt': {
                'lang': 'pt', 'verLbl': 'Versão', 'swLbl': 'Software web', 'availLbl': 'Disponível em:',
                'defaultFmt': 'abnt', 'fmts': ['abnt', 'apa', 'vancouver', 'bibtex'],
                'summary': 'Como citar esta ferramenta', 'badges': 'ABNT · APA 7 · BibTeX · .ris',
                'toolbarBtn': 'Copiar citação ABNT', 'copied': '✓ Citação copiada',
                'copyBtn': 'Copiar citação', 'risBtn': 'Baixar .ris (Zotero)',
                'note': 'Cite primeiro os autores originais do método estatístico; esta referência corresponde apenas ao software web.',
                'aboutUrl': '/pt/sobre/', 'aboutLbl': 'Autoria e ORCID',
            },
            'fr': {
                'lang': 'fr', 'verLbl': 'Version', 'swLbl': 'Logiciel', 'availLbl': 'Disponible sur :',
                'defaultFmt': 'apa', 'fmts': ['apa', 'iso690', 'vancouver', 'bibtex'],
                'summary': 'Comment citer cet outil', 'badges': 'APA 7 · ISO 690 · BibTeX · .ris',
                'toolbarBtn': 'Copier la citation APA 7', 'copied': '✓ Citation copiée',
                'copyBtn': 'Copier la citation', 'risBtn': 'Télécharger .ris (Zotero)',
                'note': 'Citez toujours d’abord les auteurs originaux de la méthode statistique ; cette référence concerne uniquement le logiciel web.',
                'aboutUrl': '/fr/a-propos/', 'aboutLbl': 'Auteur et ORCID',
            },
        }[l]
        s = re.sub(r'var SOFTWARE_CITATION =\s*"[^"]*";', f'var SOFTWARE_CITATION =\n    {json.dumps(sw_cite, ensure_ascii=False)};', s, count=1)
        s = re.sub(r'var BFES_CITATION =\s*"[^"]*"\s*\+\s*BFES_DOI;', f'var BFES_CITATION =\n    {json.dumps(bfes_cite, ensure_ascii=False)} +\n    BFES_DOI;', s, count=1)
        s = re.sub(r'/\* BIVEC_CITE_UI_START \*/[\s\S]*?/\* BIVEC_CITE_UI_END \*/', f'/* BIVEC_CITE_UI_START */\n  var CITE_UI = {json.dumps(cite_ui, ensure_ascii=False)};\n  /* BIVEC_CITE_UI_END */', s, count=1)
    if n == 'bivec-smart-input': s = s.replace('</strong> ,', '</strong>,').replace('global.location && global.location.pathname || ""', P)
    if n == 'bivec-accion': s = s.replace('P = location.pathname', 'P = ' + P).replace('/^(No se|El archivo|Tu navegador)/', '/^(The file|O arquivo|Não foi|Le fichier|Impossible)/')
    return f'/* Generado por tools/espejo/espejo.py a partir de /shared/{n}.js: no editar aquí. */\n' + s
MAGNITUD = {'grande': {'en': 'large', 'pt': 'grande', 'fr': 'grand'}, 'mediano': {'en': 'medium', 'pt': 'médio', 'fr': 'moyen'}, 'pequeño': {'en': 'small', 'pt': 'pequeno', 'fr': 'petit'}, 'trivial': {'en': 'trivial', 'pt': 'trivial', 'fr': 'négligeable'}}
NOTOCAR = {'en', 'BIVEC Open Lab'}
PROPIOS = {'BIVEC Open Lab', 'Jaime Alexander Imbaquingo Castro', 'BIVEC Studio', 'Heywood (|λ|>1)'}
def escribe(p, s):
    if p[:3] in ('en/', 'pt/', 'fr/'): s = s.replace('/og-bivec.png', f'/og-bivec-{p[:2]}.png')
    f = os.path.join(RAIZ, p); os.makedirs(os.path.dirname(f), exist_ok=True)
    if os.path.exists(f) and open(f, encoding='utf8', newline='').read() == s: return 0
    open(f, 'w', encoding='utf8', newline='').write(s); return 1
def todo(rutas=None):
    n = 0; faltan = {}
    for l in LANGS:
        L = Lengua(l)
        for c in COMPARTIDOS: n += escribe(f'shared/i18n/{l}/{c}.js', compartido(c, l, L))
        for es, r in RUTAS.items():
            if refleja(r, l) and (not rutas or es in rutas):
                L.falta = {}; n += escribe(r[l][1:] + 'index.html', arma(es, l, L))
                if L.falta: faltan[f'{l} {es}'] = L.falta
    for es, r in RUTAS.items():
        for l, u in [('es', es)] + [(l, r[l]) for l in LANGS if r.get(l) and not refleja(r, l)]:
            s = lee(u[1:] + 'index.html'); s = con_imagen(pon_alternos(s, es), u, l); s = s if l == 'es' else con_nivel(s, es, l); s = con_fuentes(s, es, l) if l != 'es' and es in SEO['fuentes'] and es != '/escala-rosenberg/' else s; n += escribe(u[1:] + 'index.html', s if l == 'es' else solido(s, l))
    return n + mapa(), faltan
if __name__ == '__main__':
    o = sys.argv[1]
    if o == 'saca':
        for r in sys.argv[2:]:
            for t, c in textos(r).items(): print(c + '\t' + t.replace('\n', '\\n'))
    elif o == 'arma':
        n, F = todo(sys.argv[2:]); print('archivos escritos:', n)
        for k, v in F.items(): print(k, len(v)); [print('   ', c, '|', t[:160]) for t, c in v.items()]

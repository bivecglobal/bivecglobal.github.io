#!/usr/bin/env python3
"""Arma cuatro guías en español: NOM-035 Guía II y Guía III, tutorial de IRaMuTeQ y cómo interpretar el Big Five.
Las preguntas, dominios y rangos de la NOM-035 salen de shared/nom035-engine.js. Uso: python3 tools/guias_nuevas.py y luego tools/seo_es.py"""
import re, os, json, html, subprocess
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); U = 'https://somosbivec.com'; E = lambda t: html.escape(t, quote=False)
lee = lambda f: open(os.path.join(R, f), encoding='utf8').read()
ORC = 'https://orcid.org/0009-0001-3526-946X'
CSS = '''<style data-bvc="guia-nueva">
.gn p,.gn li{line-height:1.7;max-width:70ch}.gn h2{margin:2.4rem 0 .7rem}.gn h3{margin:1.6rem 0 .4rem;font-size:1.0625rem}
.gn .cta-row{display:flex;flex-wrap:wrap;gap:.6rem;margin:1.2rem 0 1.6rem}
.gn-t{width:100%;min-width:0;border-collapse:collapse;font-size:0.9375rem;margin:.8rem 0 1.2rem}.gn-t th,.gn-t td{padding:.6rem .5rem;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:top;line-height:1.5}.gn-t th{font-size:0.875rem;font-weight:700;background:#F8FAFC}
.gn-t td:last-child,.gn-t th:last-child{padding-right:.4rem}.gn-q td:first-child{width:2.4rem;font-weight:700}.gn-q td:last-child{width:4.6rem;text-align:center;font-weight:700}.gn-q th:last-child{text-align:center}
.gn-t.gn-q .gn-f td{background:#F1F5F9;font-weight:600;text-align:left;width:auto}.gn-n{white-space:nowrap}.gn .tbl-wrap{border:0;border-radius:0;box-shadow:none;margin:.8rem 0 1.2rem;padding:0}.gn .tbl-wrap .gn-t{margin:0}
.gn-c{border:1px solid #CBD5E1;border-radius:16px;padding:1.1rem;margin:1.2rem 0}.gn-c label{display:block;font-weight:700;margin-bottom:.4rem}.gn-c input{font:inherit;font-size:1.125rem;width:8rem;min-height:46px;padding:.4rem .7rem;border:1px solid #94A3B8;border-radius:12px}.gn-c output{display:block;margin-top:.8rem;line-height:1.6}
.gn details{border-bottom:1px solid #E2E8F0;padding:.8rem 0}.gn summary{font-weight:700;cursor:pointer;line-height:1.45}.gn .byl{font-size:0.875rem;color:#475569;margin-top:2rem}
.gn pre{white-space:pre-wrap;background:#F1F5F9;border-radius:12px;padding:1rem;font-size:0.875rem;line-height:1.6}
.gn{max-width:none}.gn>*{max-width:760px}.gn>.gn-w{max-width:none}
.gn-r{margin:2.2rem 0 1rem}.gn-r h2{margin:0 0 .3rem}.gn-r p{margin:.2rem 0 1.2rem}
.gn-e{display:flex;gap:3px;margin-top:2.6rem;position:relative}.gn-e>span{height:30px;min-width:0}.gn-e>span:first-child{border-radius:16px 0 0 16px}.gn-e>span:nth-child(5){border-radius:0 16px 16px 0}
.gn-e>i{position:absolute;top:-34px;transform:translateX(-50%);font-style:normal;font-weight:700;font-size:0.9375rem;background:#142B47;color:#fff;border-radius:12px;padding:.15rem .55rem;transition:left .25s}.gn-e>i:after{content:"";position:absolute;left:50%;top:100%;width:3px;height:38px;margin-left:-1.5px;background:#142B47}
.gn-l{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.6rem;margin:1rem 0 0;padding:0;list-style:none}.gn-l li{font-size:0.9375rem;line-height:1.35;max-width:none}.gn-l b{display:block}.gn-l i{display:inline-block;width:.7rem;height:.7rem;border-radius:3px;margin-right:.35rem}
.gn-i{display:flex;flex-wrap:wrap;align-items:center;gap:.7rem 1rem;margin:1.4rem 0 0}.gn-i label{font-weight:700}.gn-i input{font:inherit;font-size:1.125rem;width:7rem;min-height:46px;padding:.4rem .7rem;border:1px solid #94A3B8;border-radius:12px;background:#fff;color:#0F172A}.gn-r output{display:block;margin-top:.9rem;line-height:1.6;max-width:70ch}
.gn-g{margin:0 0 2rem}.gn-g h3{display:flex;align-items:baseline;gap:.6rem;margin:2rem 0 .2rem;padding-bottom:.5rem;border-bottom:3px solid #142B47;font-size:1.125rem}.gn-g h3 span{font-weight:400;font-size:0.875rem;color:#475569;margin-left:auto;white-space:nowrap}
.gn-g ol{list-style:none;margin:0;padding:0}.gn-g li{display:grid;grid-template-columns:2rem minmax(0,1fr) 2.3rem;gap:.5rem;align-items:start;padding:.65rem 0;border-bottom:1px solid #E2E8F0;max-width:none;line-height:1.5}.gn-g li>b{font-variant-numeric:tabular-nums}
.gn-p{justify-self:end;width:2rem;height:2rem;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:0.9375rem}.gn-p4{background:#142B47;color:#fff}.gn-p0{border:2px solid #0F766E;color:#0F766E}
.gn-g .gn-s{margin:1rem 0 0;padding:.8rem 1rem;background:#FEF3E2;border-radius:12px;max-width:none}
.gn-k{display:flex;flex-wrap:wrap;gap:.5rem 1.4rem;align-items:center;margin:1rem 0}.gn-k>span{display:flex;align-items:center;gap:.5rem}
.gn-b{margin:1.4rem 0 1.8rem}.gn-b>div{padding:1rem 0;border-bottom:1px solid #E2E8F0}.gn-b h3{margin:0 0 .5rem;display:flex;justify-content:space-between;gap:1rem}.gn-b h3 span{font-weight:700;color:#0F766E}
.gn-v{position:relative;height:26px;border-radius:12px;background:#E2E8F0}.gn-v:before{content:"";position:absolute;left:41.3%;width:17.4%;top:0;bottom:0;background:#99E5D6}.gn-v u{position:absolute;top:11px;height:4px;background:#142B47;border-radius:2px;text-decoration:none}.gn-v i{position:absolute;top:3px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#142B47;border:3px solid #fff}
.gn-x{display:grid;grid-template-columns:1fr 1fr;gap:.4rem 2rem;margin-top:.7rem}.gn-x p{margin:0;line-height:1.5;font-size:1rem}.gn-x p:last-child{text-align:right}.gn-x b{display:block}
.gn-c4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.6rem 2.4rem;margin:1.6rem 0;max-width:980px!important}.gn-c4 h3{margin:0 0 .4rem}.gn-c4 p{margin:0;font-size:1rem;line-height:1.75}.gn-c4 mark{color:#0F172A;padding:.05em .3em;border-radius:5px;font-weight:600}
.m1{background:#BFDDF3}.m2{background:#FAD3AE}.m3{background:#A9E5D3}.m4{background:#F1C6DD}
@media(max-width:640px){.gn-l{grid-template-columns:1fr;gap:.35rem}.gn-l b{display:inline;margin-right:.4rem}.gn-c4{grid-template-columns:1fr}.gn-x{gap:.4rem 1.2rem}.gn-x p:last-child{text-align:left}}
@media(min-width:1000px){.gn-g{columns:2;column-gap:3.5rem}.gn-g section{break-inside:avoid-column}.gn-g section.lar{break-inside:auto}.gn-g h3{break-after:avoid;margin-top:0;padding-top:1.4rem}.gn-g li{break-inside:avoid}}
@media(prefers-reduced-motion:reduce){.gn-e>i{transition:none}}
</style>'''
def pagina(url, plantilla, titulo, desc, h1, migas, cuerpo, faq, og, lang='es', guion=''):
    t = lee(plantilla); a = t.index('<link rel="preload" as="font"') if '<link rel="preload" as="font"' in t else t.index('<link rel="preload"')
    cab = t[a:t.index('<main')]; cab = re.sub(r'<script type="application/ld\+json"[\s\S]*?</script>\n?', '', cab).replace('</head>', CSS + '\n</head>', 1)
    if url.startswith('/guias/'): cab = cab.replace('data-bivec-section="tests" data-serie="riesgo"', 'data-bivec-section="studio" data-serie="datos"').replace('<a href="/evaluacion/" aria-current="page">', '<a href="/evaluacion/">').replace('<a href="/studio/"><svg', '<a href="/studio/" aria-current="page"><svg')
    pie = t[t.index('</main>'):]; k = pie.index('</footer>') + 9; cr = re.search(r'<script src="/shared/bivec-chrome\.js[^>]*></script>', t)
    pie = pie[:k] + ('\n  ' + cr.group(0) if cr and cr.group(0) not in cab else '') + '\n' + guion + '</body>\n</html>\n'
    g = [{'@type': 'TechArticle', '@id': U + url + '#article', 'headline': h1, 'description': desc, 'inLanguage': lang, 'datePublished': '2026-12-30', 'dateModified': '2026-12-30', 'mainEntityOfPage': U + url, 'image': U + og,
          'author': {'@type': 'Person', '@id': U + '/nosotros/#person', 'name': 'Jaime Alexander Imbaquingo Castro', 'url': U + '/nosotros/', 'sameAs': ORC}, 'publisher': {'@type': 'Organization', '@id': U + '/#organization', 'name': 'BIVEC Open Lab', 'url': U + '/'}},
         {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': U + u} for i, (n, u) in enumerate(migas + [(h1, url)])]},
         {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': re.sub('<[^>]+>', '', r)}} for q, r in faq]}]
    top = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#142B47" />
  <script>try{{if(localStorage.getItem("bivec:session"))document.documentElement.classList.add("bvc-signed");}}catch(e){{}}</script>
  <title>{titulo} | BIVEC</title>
  <meta name="description" content="{desc}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
  <link rel="canonical" href="{U}{url}" />
  <link rel="alternate" hreflang="es" href="{U}{url}" />
  <link rel="alternate" hreflang="x-default" href="{U}{url}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="BIVEC Open Lab" />
  <meta property="og:title" content="{titulo} | BIVEC" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{U}{url}" />
  <meta property="og:image" content="{U}{og}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{titulo} | BIVEC" />
  <meta name="twitter:description" content="{desc}" />
  <meta name="twitter:image" content="{U}{og}" />
  <script type="application/ld+json">{json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False)}</script>
  '''
    m = '<main id="main-content" data-medida="amplia">\n<nav class="crumb" aria-label="Ruta" style="font-size:0.875rem;margin-bottom:1rem;">' + ' / '.join(f'<a href="{u}">{n}</a>' for n, u in migas) + f'</nav>\n<article class="gn">\n<h1>{h1}</h1>\n' + cuerpo + '\n<h2>Preguntas frecuentes</h2>\n' + '\n'.join(f'<details><summary>{q}</summary><p>{r}</p></details>' for q, r in faq) + '\n<p class="byl">Escrito por <a href="/nosotros/" style="text-decoration:underline;">Jaime Alexander Imbaquingo Castro</a>, psicólogo clínico. Revisado el <time datetime="2026-12-30">30 de diciembre de 2026</time>.</p>\n</article>\n  '
    f = os.path.join(R, url[1:], 'index.html'); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf8').write(top + cab + m + pie); print(url)
B = lambda u, t, s='': f'<a class="btn{" btn-soft" if s else ""}" href="{u}"{" download" if "/archivos/" in u else ""}>{t}</a>'
A = lambda u, t: f'<a href="{u}" style="text-decoration:underline;">{t}</a>'
def tabla(cab, filas, cl=''): return f'<div class="tbl-wrap" tabindex="0" role="group" aria-label="Tabla de datos"><table class="gn-t {cl}"><thead><tr>' + ''.join(f'<th scope="col">{c}</th>' for c in cab) + '</tr></thead><tbody>' + ''.join(f if isinstance(f, str) else '<tr>' + ''.join(f'<td>{c}</td>' for c in f) + '</tr>' for f in filas) + '</tbody></table></div>'

N = json.loads(subprocess.run(['node', '-e', '''const e=require("./shared/nom035-engine.js");const g=(k,I,F,S)=>({items:I.map(i=>({n:i.n,t:i.text,s:e.itemPoints(k,i.n,0)})),filtros:F,spec:S});console.log(JSON.stringify({niveles:e.LEVEL_ORDER.map(l=>e.LEVELS[l]),g2:g("g2",e.GUIA2_ITEMS,e.GUIA2_FILTERS,e.G2_SPEC),g3:g("g3",e.GUIA3_ITEMS,e.GUIA3_FILTERS,e.G3_SPEC)}))'''], cwd=R, capture_output=True, text=True, check=True).stdout)
def junta(l):
    o = []; i = 0
    while i < len(l):
        j = i
        while j + 1 < len(l) and l[j + 1] == l[j] + 1: j += 1
        o.append(f'{l[i]} a {l[j]}' if j > i + 1 else ', '.join(map(str, l[i:j + 1]))); i = j + 1
    return ', '.join(o)
r5 = lambda c: [f'0 a {c[0] - 1}' if c[0] > 1 else '0'] + [(f'{c[i]} a {c[i + 1] - 1}' if c[i + 1] - 1 > c[i] else f'{c[i]}') for i in range(3)] + [f'{c[3]} o más']
def nom(k, url, num, quien, otra, xlsx, desc, intro, extra_faq):
    g = N[k]; S = g['spec']; T = len(g['items']); mx = T * 4; c = r5(S['finalCuts']); cero = [i['n'] for i in g['items'] if i['s'] == 0]; cuatro = [i['n'] for i in g['items'] if i['s'] == 4]; fil = {f['beforeItem']: f for f in g['filtros']}
    COL = ['#0284C7', '#15803D', '#CA8A04', '#EA580C', '#DC2626']; lim = [0] + S['finalCuts'] + [mx]; ini = S['finalCuts'][2] - 9
    regla = f'''<section class="gn-r gn-w"><h2>Tu total, en la regla de la norma</h2><p>Escribe la suma de las {T} preguntas y mira en qué nivel cae.</p>
<div class="gn-e" aria-hidden="true">''' + ''.join(f'<span style="flex:{lim[i + 1] - lim[i]};background:{COL[i]}"></span>' for i in range(5)) + f'''<i id="mar" style="left:{ini / mx * 100:.1f}%">{ini}</i></div>
<ul class="gn-l">''' + ''.join(f'<li><b><i style="background:{COL[i]}"></i>{l["label"]}</b>{c[i]}</li>' for i, l in enumerate(N['niveles'])) + f'''</ul>
<div class="gn-i"><label for="tot">Tu total (0 a {mx})</label><input id="tot" type="number" inputmode="numeric" min="0" max="{mx}" placeholder="{ini}" /></div><output id="niv" for="tot" aria-live="polite">Ejemplo: con {ini} puntos el riesgo es medio.</output></section>'''
    DN = {n: d['name'] for d in S['domains'] for n in d['items']}; gr = []
    for i in g['items']:
        if not gr or gr[-1][0] != DN[i['n']]: gr.append((DN[i['n']], []))
        gr[-1][1].append(i)
    preg = ''
    for nm, L in gr:
        fl = fil.get(L[0]['n']); preg += f'<section{" class=lar" if len(L) > 9 else ""}><h3>{E(nm)}<span>{junta([i["n"] for i in L])}</span></h3>' + (f'<p class="gn-s"><strong>{E(fl["question"].rstrip(":"))}: sí o no.</strong> Si la respuesta es no, estas preguntas no se contestan y suman 0.</p>' if fl else '') + '<ol>' + ''.join(f'<li><b>{i["n"]}</b><span>{E(i["t"])}</span><span class="gn-p gn-p{i["s"]}" aria-label="Siempre vale {i["s"]}">{i["s"]}</span></li>' for i in L) + '</ol></section>'
    q = []
    for i in g['items']:
        if i['n'] in fil: f = fil[i['n']]; q.append(f'<tr class="gn-f"><td colspan="3">{E(f["question"].rstrip(":"))}: sí o no. Si responde “no”, las preguntas {junta(f["appliesToItems"])} no se contestan y suman 0.</td></tr>')
        q.append([i['n'], E(i['t']), i['s']])
    dom = lambda L: [[f'<strong>{E(d["name"])}</strong><br><span style="color:#475569;">Preguntas {junta(d["items"])}</span>', f'<span class="gn-n">{r5(d["cuts"])[2]}</span>', f'<span class="gn-n">{r5(d["cuts"])[3]}</span>', f'<span class="gn-n">{r5(d["cuts"])[4]}</span>'] for d in L]
    jor = next(d for d in S['domains'] if d['id'] == 'jornada'); a, b = jor['items']
    cu = f'''<p class="lead">{intro}</p>
<div class="cta-row">{B(f'/test-nom-035/?guia={k}', f'Aplicar la Guía {num} gratis')}{B('/nom-035/archivos/Cuadernillos_NOM035_Guias_I_II_III_BIVEC.pdf', 'Cuestionario en PDF', 1)}{B(f'/nom-035/archivos/{xlsx}', 'Excel que califica solo', 1)}</div>
{regla}
<h2>¿Quién debe usarla?</h2>
{tabla(['Trabajadores', 'Qué se aplica'], quien)}
<h2>Las {T} preguntas</h2>
<p>Son las del Diario Oficial de la Federación, agrupadas por tema. Se responden con siempre, casi siempre, algunas veces, casi nunca o nunca.</p>
<div class="gn-k"><span><span class="gn-p gn-p4">4</span> “Siempre” suma 4 puntos</span><span><span class="gn-p gn-p0">0</span> “Siempre” suma 0 puntos</span></div>
<div class="gn-g gn-w">{preg}</div>
<h2>Cómo se califica</h2>
<p>Hay dos grupos de preguntas y se puntúan al revés. Este es el error más común al hacerlo a mano.</p>
{tabla(['Preguntas', 'Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca', 'Nunca'], [[junta(cero), 0, 1, 2, 3, 4], [junta(cuatro), 4, 3, 2, 1, 0]])}
<p><strong>Ejemplo.</strong> El dominio “Jornada de trabajo” usa las preguntas {a} y {b}. Si alguien responde “casi siempre” en la {a} (3 puntos) y “algunas veces” en la {b} (2 puntos), suma 5: riesgo alto en ese dominio, que va de {jor['cuts'][2]} a {jor['cuts'][3] - 1}.</p>
<h2>Qué significa el total</h2>
<p>Suma todas las preguntas. El total va de 0 a {mx}.</p>
{tabla(['Nivel', 'Total', 'Qué pide la norma'], [[f'<strong>{l["label"]}</strong>', f'<span class="gn-n">{c[i]}</span>', E(l['action'])] for i, l in enumerate(N['niveles'])])}
<h2>Rangos por categoría y dominio</h2>
<p>El total no basta: la norma también pide mirar cada categoría y cada dominio, porque ahí se ve qué hay que cambiar. Por debajo del rango medio, el riesgo es bajo o nulo.</p>
<h3>Categorías</h3>
{tabla(['Categoría', 'Medio', 'Alto', 'Muy alto'], dom(S['categories']))}
<h3>Dominios</h3>
{tabla(['Dominio', 'Medio', 'Alto', 'Muy alto'], dom(S['domains']))}
<h2>Qué hacer después</h2>
<ol><li>Reúne los resultados por centro o área, sin nombres.</li><li>Prepara el {A('/nom-035/informe-resultados-numeral-7-7/', 'informe de resultados del numeral 7.7')}.</li><li>Si salió medio, alto o muy alto, arma el programa de intervención.</li><li>Repite la evaluación al menos cada dos años.</li></ol>
<p>En BIVEC puedes reunir gratis hasta 200 respuestas. El informe completo es gratis hasta 9 trabajadores; de 10 a 500 cuesta 29 dólares, un solo pago.</p>
<p>También te sirve: {otra} · {A('/nom-035/guia-1-ats/', 'Guía I, eventos traumáticos')} · {A('/nom-035/calculadora-muestra/', 'calculadora de muestra')} · {A('/nom-035/', 'todo sobre la NOM-035')}.</p>
<h2>Fuente</h2>
<p>{A('https://dof.gob.mx/normasOficiales/7415/stps2a11_C/stps2a11_C.html', 'NOM-035-STPS-2018, Diario Oficial de la Federación, 23 de octubre de 2018')}. Comparamos la puntuación, los dominios y los rangos con ese texto el 30 de diciembre de 2026.</p>'''
    gu = f'''<script>(function(){{var c={json.dumps(S['finalCuts'])},n={json.dumps([[l['label'], l['action']] for l in N['niveles']], ensure_ascii=False)},t=document.getElementById("tot"),k=document.getElementById("mar"),o=document.getElementById("niv");t.addEventListener("input",function(){{var v=t.value.trim();if(!v){{o.textContent="El nivel aparece aquí.";return}}var x=Number(v);if(!Number.isInteger(x)||x<0||x>{mx}){{o.textContent="Escribe un número entero de 0 a {mx}.";return}}k.style.left=x/{mx}*100+"%";k.textContent=x;var i=0;while(i<4&&x>=c[i])i++;o.textContent="";var b=document.createElement("strong");b.textContent="Riesgo: "+n[i][0]+". ";o.appendChild(b);o.appendChild(document.createTextNode(n[i][1]))}})}})();</script>
'''
    faq = [('¿Es obligatorio usar este cuestionario?', 'No exactamente. Lo obligatorio es identificar los factores de riesgo psicosocial. La guía es una forma de hacerlo; la norma permite usar otro cuestionario si cumple los requisitos de validez que pide.')] + extra_faq + [
        ('¿Debe llevar el nombre del trabajador?', 'No hace falta. Sirve para ver las condiciones de trabajo del centro, no para evaluar a una persona. Presentar los resultados por grupo ayuda a que la gente responda con sinceridad.'),
        ('¿Un resultado alto significa que la persona está enferma?', 'No. Mide las condiciones de trabajo, no la salud mental de quien responde. No es un diagnóstico.')]
    pagina(url, 'nom-035/guia-1-ats/index.html', f'NOM-035 Guía {num}: las {T} Preguntas y Cómo Calificarla', desc, f'Guía {num} de la NOM-035: las {T} preguntas y cómo se califican', [('Inicio', '/'), ('NOM-035', '/nom-035/')], cu, faq, '/nom-035/img/og-nom-035.png', 'es-MX', gu)
Q = lambda x: [['1 a 15', 'Política de prevención y ' + A('/nom-035/guia-1-ats/', 'Guía I')], ['16 a 50', ('<strong>Guía II</strong>' if x == 2 else A('/nom-035/guia-2/', 'Guía II')) + ', a todas las personas'], ['Más de 50', ('<strong>Guía III</strong>' if x == 3 else A('/nom-035/guia-3/', 'Guía III')) + ', a todas o a una ' + A('/nom-035/calculadora-muestra/', 'muestra')]]
nom('g3', '/nom-035/guia-3/', 'III', Q(3), A('/nom-035/guia-2/', 'Guía II, de 16 a 50 trabajadores'), 'Plantilla_Autocalificable_NOM035_Guia3_SinMacros_BIVEC.xlsx', 'Cuestionario NOM-035 Guía III: las 72 preguntas del DOF, cuántos puntos vale cada respuesta y los rangos por categoría y dominio. PDF y Excel gratis.',
    'Es el cuestionario de la NOM-035 para centros con más de 50 trabajadores. Tiene 72 preguntas y mide las condiciones de trabajo y el entorno de la organización. Aquí están todas, con sus puntos y sus rangos oficiales.',
    [('¿A cuántas personas se aplica la Guía III?', 'A todas, o a una muestra elegida al azar. Por ejemplo, con 100 trabajadores la norma pide 80. Usa la ' + A('/nom-035/calculadora-muestra/', 'calculadora de muestra') + ' para tu caso.'), ('¿En qué se diferencia de la Guía II?', 'La Guía III añade 26 preguntas y una categoría más, el entorno organizacional: reconocimiento, sentido de pertenencia y estabilidad.')])
nom('g2', '/nom-035/guia-2/', 'II', Q(2), A('/nom-035/guia-3/', 'Guía III, más de 50 trabajadores'), 'Plantilla_Autocalificable_NOM035_Guia2_SinMacros_BIVEC.xlsx', 'Cuestionario NOM-035 Guía II para 16 a 50 trabajadores: las 46 preguntas del DOF, cuántos puntos vale cada respuesta y los rangos. PDF y Excel gratis.',
    'Es el cuestionario de la NOM-035 para centros de 16 a 50 trabajadores. Tiene 46 preguntas y mide las condiciones de trabajo. Aquí están todas, con sus puntos y sus rangos oficiales.',
    [('¿Se puede aplicar solo a una muestra?', 'No. La Guía II se aplica a todas las personas que trabajan en el centro. La muestra solo existe para la Guía III.'), ('¿En qué se diferencia de la Guía III?', 'La Guía II tiene 46 preguntas y cuatro categorías. La Guía III tiene 72 y añade el entorno organizacional. Los rangos también son distintos: no uses los de una con la otra.')])

pagina('/guias/iramuteq-tutorial-paso-a-paso/', 'nom-035/guia-1-ats/index.html', 'Tutorial de IRaMuTeQ en Español Paso a Paso', 'Cómo usar IRaMuTeQ desde cero: preparar el texto, hacer la clasificación de Reinert, leer el dendrograma y escribir el resultado en tu tesis.', 'Tutorial de IRaMuTeQ paso a paso, desde preparar el texto hasta escribir el resultado', [('Inicio', '/'), ('Studio', '/studio/'), ('IRaMuTeQ Web', '/herramientas/iramuteq-web-reinert/')], f'''<p class="lead">IRaMuTeQ agrupa las palabras que suelen aparecer juntas y te muestra de qué temas habla la gente en tus entrevistas o encuestas. No interpreta por ti: te da los grupos, y tú decides qué significan.</p>
<div class="cta-row">{B('/herramientas/iramuteq-web-reinert/', 'Probar en línea, sin instalar')}{B('/guias/iramuteq-error-r-mac-windows-alternativa-online/', 'Me sale un error de R', 1)}</div>
<h2>Antes de empezar: dos caminos</h2>
{tabla(['', 'Programa IRaMuTeQ', 'IRaMuTeQ Web de BIVEC'], [['<strong>Instalar</strong>', 'Sí, junto con R', 'No'], ['<strong>Archivos</strong>', 'Texto (.txt) con líneas de asteriscos', 'Excel, CSV, Word o texto'], ['<strong>Análisis</strong>', 'Reinert, similitud, factorial, especificidades y nube de palabras', 'Reinert, similitud y mapa factorial'], ['<strong>Cuándo conviene</strong>', 'Tu tutor pide el programa original o necesitas especificidades', 'Quieres un resultado rápido o R te da problemas']])}
<p>Son programas distintos. Los dos usan el método de Reinert, pero los grupos pueden variar un poco. Di en tu tesis cuál usaste.</p>
<h2>Paso 1. Prepara el texto</h2>
<p>Cada entrevista o respuesta empieza con una línea de cuatro asteriscos y sus datos. Así el programa sabe quién habla:</p>
<pre tabindex="0"><code>**** *ent_01 *sexo_mujer *turno_noche
En las guardias dobles casi no hay descanso y falta personal.

**** *ent_02 *sexo_hombre *turno_dia
Mi jefa escucha y eso me ayuda a trabajar tranquilo.</code></pre>
<ul><li>No uses espacios ni tildes en los datos: <code>*turno_noche</code>, no <code>*turno noche</code>.</li><li>Quita los asteriscos que estén dentro del relato.</li><li>Borra las preguntas del entrevistador. Si las dejas, el programa agrupará tus palabras, no las de la gente.</li><li>Une las expresiones que van juntas: <code>salud_mental</code>.</li><li>Guarda el archivo como texto en UTF-8.</li></ul>
<p>Si usas la versión web con Excel, sáltate los asteriscos: basta con una columna de texto y una fila por persona.</p>
<h2>Paso 2. Haz la clasificación de Reinert</h2>
<h3>En el programa</h3>
<ol><li>Abre tu archivo como corpus de texto, con idioma español y codificación UTF-8.</li><li>Haz clic derecho sobre el corpus y elige el análisis de texto por el método de Reinert.</li><li>Deja los valores de inicio la primera vez y acepta.</li></ol>
<p>Los nombres de los menús cambian un poco según la versión y el idioma.</p>
<h3>En la versión web</h3>
<ol><li>Toca “Subir datos” y elige tu archivo.</li><li>Escoge la columna que tiene las respuestas.</li><li>Mueve “Número de temas” y compara. Empieza con 4.</li></ol>
<h2>Paso 3. Lee el resultado</h2>
<p>Este ejemplo usa los textos de práctica de la herramienta: 40 relatos cortos sobre enfermería, <strong>escritos para probarla, no entrevistas reales</strong>.</p>
<div class="gn-c4"><div><h3>Tema 1</h3><p>“La comunicación estructurada entre <mark class="m1">supervisión</mark>, medicina y enfermería en el relevo evita duplicidades y errores de <mark class="m1">protocolo</mark>.”</p></div><div><h3>Tema 2</h3><p>“Cuando un <mark class="m2">paciente</mark> recibe el alta tras semanas graves, sentimos el verdadero sentido del cuidado clínico y del <mark class="m2">vínculo</mark> humano.”</p></div><div><h3>Tema 3</h3><p>“Cubrimos <mark class="m3">guardias</mark> dobles con frecuencia, <mark class="m3">falta</mark> personal técnico y la fatiga física afecta la vigilancia de los monitores.”</p></div><div><h3>Tema 4</h3><p>“Pedir <mark class="m4">apoyo</mark> <mark class="m4">psicológico</mark> sin estigma y marcar límites claros entre <mark class="m4">hospital</mark> y hogar protege mi bienestar a largo plazo.”</p></div></div>
<p>Las palabras marcadas son las más propias de cada tema. Cada uno reúne el 25 % de los fragmentos.</p>
<ul><li><strong>Porcentaje clasificado.</strong> Aquí se clasificaron los 80 fragmentos, el 100 %. Con entrevistas reales es normal que quede menos. Suele pedirse 75 % o más.</li><li><strong>Dendrograma.</strong> Es el árbol de temas. Los que se separan más tarde se parecen más.</li><li><strong>Chi cuadrado (χ²).</strong> Cuanto más alto, más propia de ese tema es la palabra. En el ejemplo, “paciente” tiene 69,7 en el tema 2.</li><li><strong>Citas típicas.</strong> Léelas siempre. Son las que te dicen de qué trata cada grupo.</li></ul>
<p>El ejemplo sale perfecto, con cuatro temas iguales, porque los textos se escribieron así. Si el tuyo sale desordenado, no está mal: es lo habitual.</p>
<h2>Paso 4. Ponles nombre a los temas</h2>
<p>El programa solo numera los grupos. Para nombrarlos, mira las diez primeras palabras, lee cinco o más citas y vuelve a las entrevistas completas. Mejor si otra persona también propone nombres y los comparan.</p>
<p>En el ejemplo, “turno, guardias, falta” no es un nombre. Al leer las citas, que hablan de cansancio y poco personal, un buen nombre sería “Sobrecarga en los turnos”.</p>
<h2>Paso 5. Escríbelo en tu tesis</h2>
<p>Cambia lo que está entre corchetes por tus datos:</p>
<pre tabindex="0"><code>Se analizaron [40] textos con la clasificación jerárquica descendente de Reinert, en [IRaMuTeQ, versión X / IRaMuTeQ Web de BIVEC]. Se clasificó el [100] % de los [80] segmentos y se obtuvieron [cuatro] clases. La clase [3], “[Sobrecarga en los turnos]”, reunió el [25] % de los segmentos, con palabras como [turno, guardias y falta].</code></pre>
<p>Después de cada clase, añade una o dos citas textuales con el código del participante.</p>
<h2>Errores frecuentes</h2>
<ul><li><strong>Usar muy poco texto.</strong> Con unas pocas frases, los grupos cambian con cualquier ajuste.</li><li><strong>Creer que un porcentaje alto es lo más importante.</strong> Solo dice cuánto texto usa ese vocabulario.</li><li><strong>Contar palabras y no leer.</strong> “No tengo apoyo” y “tengo apoyo” comparten palabra y dicen lo contrario.</li></ul>''',
 [('¿IRaMuTeQ es gratis?', 'Sí. El programa es libre y se descarga de iramuteq.org. Necesita R, que también es gratis. La versión web de BIVEC tampoco cobra por hacer el análisis.'),
  ('¿Cuántas entrevistas necesito?', 'No hay un número único. Depende de cuánto habla cada persona y de lo parecido que sea el tema. Revisa si los grupos se mantienen al cambiar el número de clases; si cambian mucho, probablemente te falta texto.'),
  ('¿Mis entrevistas se suben a internet?', 'En la versión web de BIVEC, no: el análisis se hace en tu navegador. Aun así, quita nombres y datos que identifiquen a las personas antes de analizar.'),
  ('¿Reemplaza a ATLAS.ti o NVivo?', 'No. IRaMuTeQ agrupa por palabras que aparecen juntas. ATLAS.ti y NVivo sirven para codificar a mano. Muchas tesis usan los dos enfoques.')], '/herramientas/img/ejemplo-iramuteq-web-reinert.webp')

FAC = [('Neuroticismo', 'Sientes más las preocupaciones y el estrés. También puedes notar antes los problemas.', 'Te alteras menos bajo presión. A veces puedes restar importancia a un riesgo real.'),
 ('Extraversión', 'Buscas compañía y actividad, y te expresas con facilidad. Puede costarte trabajar a solas mucho tiempo.', 'Prefieres grupos pequeños y ambientes tranquilos. No significa timidez.'),
 ('Apertura', 'Te atraen las ideas nuevas, el arte y lo distinto. Puede costarte la rutina.', 'Prefieres lo práctico y lo conocido. No mide inteligencia.'),
 ('Amabilidad', 'Tiendes a confiar y a cooperar. Puede costarte decir que no.', 'Eres más directo y competitivo. Puedes chocar más con otras personas.'),
 ('Responsabilidad', 'Te organizas, planificas y terminas lo que empiezas. Puedes ser muy exigente contigo.', 'Eres más flexible y espontáneo. Puede costarte cumplir plazos.')]
PER = [('Responsabilidad', 62, 88, 'Alto', 6.5), ('Apertura', 57, 76, 'Alto', 9.2), ('Amabilidad', 53, 62, 'Promedio', 7.8), ('Extraversión', 49, 46, 'Promedio', 7.1), ('Neuroticismo', 43, 24, 'Bajo', 6.8)]
XP = lambda t: round((t - 20) / 60 * 100, 1)
pagina('/big-five/interpretar-resultados/', 'big-five/seleccion-personal/index.html', 'Cómo Interpretar el Test Big Five: Puntajes y Factores', 'Qué significa cada puntaje del Big Five: puntuación T, percentil, qué es alto o bajo en los cinco factores y un ejemplo resuelto en palabras sencillas.', 'Cómo interpretar los resultados del Big Five', [('Inicio', '/'), ('Big Five', '/big-five/')], f'''<p class="lead">El Big Five no te pone en un tipo de persona. Te dice, en cinco rasgos, si te describes más o menos que otras personas. Ni alto ni bajo es mejor: cada lado ayuda en unas situaciones y complica otras.</p>
<div class="cta-row">{B('/test-big-five-es/', 'Hacer el test gratis')}{B('/big-five/calificar-spss-excel/', 'Calificar un test en papel', 1)}</div>
<h2>Paso 1. Entiende el número</h2>
<p>El informe da una <strong>puntuación T</strong>. El promedio es 50. El <strong>percentil</strong> dice lo mismo de otra forma: percentil 70 significa que tu puntaje supera al de unas 70 de cada 100 personas del grupo de comparación.</p>
{tabla(['Nivel', 'Puntuación T', 'Percentil'], [['Muy bajo', 'menos de 37,2', 'menos de 10'], ['Bajo', '37,2 a 44,7', '10 a 29'], ['<strong>Promedio</strong>', '<strong>44,8 a 55,2</strong>', '<strong>30 a 70</strong>'], ['Alto', '55,3 a 62,8', '71 a 90'], ['Muy alto', 'más de 62,8', 'más de 90']])}
<figure style="margin:1.2rem 0;"><img src="/big-five/img/curva-puntuaciones-t-big-five-bfes.webp" width="1400" height="840" loading="lazy" decoding="async" alt="Curva para leer la puntuación T del Big Five: de muy bajo a muy alto, con sus percentiles" style="width:100%;height:auto;border:1px solid #E2E8F0;border-radius:12px;" /><figcaption style="font-size:0.875rem;color:#475569;margin-top:.5rem;">Niveles de la puntuación T en el Big Five de BIVEC.</figcaption></figure>
<h2>Paso 2. Lee los cinco factores</h2>
<p>Son tendencias, no reglas. Una persona puede actuar distinto según el lugar y el momento.</p>
<div class="gn-b">{''.join(f'<div><h3>{n}</h3><div class="gn-x"><p><b>Si sale bajo</b>{lo}</p><p><b>Si sale alto</b>{hi}</p></div></div>' for n, hi, lo in FAC)}</div>
<h2>Paso 3. Mira las facetas</h2>
<p>Cada factor se divide en seis facetas. Dos personas con la misma Extraversión pueden ser muy distintas: una por sociable, otra por activa. Si dentro de un factor hay facetas altas y bajas, no te quedes con el promedio: describe las diferencias.</p>
<p>Las facetas tienen solo 4 preguntas cada una, así que son menos precisas que los factores. Tómalas como pistas. La lista completa está en la {A('/big-five/', 'guía del Big Five')}.</p>
<h2>Ejemplo resuelto</h2>
<p>Este perfil es inventado para practicar:</p>
<div class="gn-b">{''.join(f'<div><h3>{n}<span>{v}, percentil {p}</span></h3><div class="gn-v" role="img" aria-label="{n}: T {t}, percentil {p}, nivel {v.lower()}"><u style="left:{XP(t - m)}%;width:{round(2 * m / 60 * 100, 1)}%"></u><i style="left:{XP(t)}%"></i></div></div>' for n, t, p, v, m in PER)}</div>
<p>La franja verde es el promedio. El punto es el resultado y la línea, su margen de error.</p>
<p><strong>Una lectura correcta:</strong> “Se describe como una persona organizada, con interés por ideas nuevas y calma ante la presión. En el trato con otros y en su nivel de actividad social está dentro de lo habitual”.</p>
<p><strong>Una lectura incorrecta:</strong> “Es una persona exitosa, sin problemas emocionales y apta para ser jefa”. El test no dice nada de eso.</p>
<h2>Paso 4. Ten en cuenta el margen de error</h2>
<p>Ningún test es exacto. En estos factores, el margen es de unos 6 a 9 puntos T hacia arriba o hacia abajo. Por eso, 54 y 57 son casi lo mismo, aunque uno diga “promedio” y el otro “alto”. Fíjate en las diferencias grandes.</p>
<h2>Qué no puedes concluir</h2>
<ul><li><strong>No es un diagnóstico.</strong> Neuroticismo alto no significa tener ansiedad o depresión.</li><li><strong>No decide una contratación.</strong> Úsalo, como mucho, para preparar la entrevista. Mira {A('/big-five/seleccion-personal/', 'cómo usarlo en selección de personal')}.</li><li><strong>No mide capacidad ni inteligencia.</strong></li><li><strong>Depende de cómo respondes.</strong> Si contestas para quedar bien, o muy rápido, el resultado no sirve.</li></ul>
<h2>Con quién se te compara</h2>
<p>El grupo de comparación son 2.518 personas hispanohablantes de 15 países que respondieron por internet. No es una muestra al azar de cada país: México y España suman más de la mitad. Dilo si usas el test en una tesis.</p>''',
 [('¿Cuál es el mejor resultado en el Big Five?', 'Ninguno. No hay un perfil ideal. Lo que ayuda en un trabajo o una relación puede estorbar en otra.'),
  ('¿La personalidad cambia con los años?', 'Un poco. Suele ser bastante estable en la vida adulta, pero no es fija. Si repites el test, fíjate en cambios grandes, no en unos pocos puntos.'),
  ('¿Qué hago si no me reconozco en el resultado?', 'Revisa primero si respondiste con calma y pensando en cómo eres casi siempre. Si aun así no encaja, confía más en tu historia que en el número, o háblalo con un profesional.'),
  ('¿Es lo mismo que 16 personalidades?', 'No. Los tests de 16 personalidades te asignan un tipo. El Big Five te ubica en cinco escalas continuas, sin tipos.')], '/big-five/img/curva-puntuaciones-t-big-five-bfes.webp')

#!/usr/bin/env python3
"""Tests en inglés y francés: genera el motor y los ítems desde el portugués (shared/bivec-testes-pt.js) y tools/espejo/tests/. Uso: python3 tools/espejo/testes.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import espejo as e
A = os.path.join(e.AQUI, 'tests'); J = lambda n: json.load(open(os.path.join(A, n), encoding='utf8'))
CAD = re.compile(r'"(?:[^"\\\n]|\\.)*"|\'(?:[^\'\\\n]|\\.)*\'')
def motor(l):
    s = e.lee('shared/bivec-testes-pt.js'); D = J('motor.json'); i = ('en', 'fr').index(l); usados = set()
    def f(m):
        q, t = m.group(0)[0], m.group(0)[1:-1]
        if t not in D: return m.group(0)
        usados.add(t); r = D[t][i]
        if r == '=': return m.group(0)
        if r[:1] == '~':
            p = r[1:].split('~'); r = t
            for a, b in zip(p[::2], p[1::2]): assert a in t, (a, t); r = r.replace(a, b)
        if l == 'fr': r = re.sub(r' (?=[;:!?»%])', '\u00a0', r) if '<' not in r else r
        return q + r.replace(q, '\\' + q) + q
    s = CAD.sub(f, s)
    falta = [t for t in D if t not in usados]; assert not falta, falta[:3]
    s = s.replace('lang: "pt"', f'lang: "{l}"').replace('BIVEC_TESTES_PT_DATA', 'BIVEC_TESTES_DATA').replace('BivecTestesPT', 'BivecTestes').replace('bivec:pt_test_v1:', f'bivec:{l}_test_v1:').replace('"pt-BR"', '"en-US"' if l == 'en' else '"fr-FR"')
    s = s.replace('+ " anos"', '' if l == 'en' else '+ " ans"').replace('pais: "BR"', 'pais: "US"' if l == 'en' else 'pais: "FR"').replace('_ptbr.csv', f'_{l}.csv').replace('informe_pt', f'informe_{l}').replace('"autoconhecimento"', '""')
    s = s.replace('["instrumento", "data", "ambito", "segundos", "mediana_ms", "pct_menos_1200ms", "sequencia_igual"]', '["instrument", "date", "setting", "seconds", "median_ms", "pct_under_1200ms", "max_identical_run"]' if l == 'en' else '["instrument", "date", "contexte", "secondes", "mediane_ms", "pct_moins_1200ms", "suite_identique"]')
    if l == 'en': s = s.replace('.replace(".", ",")', '').replace('15 a 20', '15 to 20')
    else: s = s.replace('15 a 20', '15 à 20')
    s = s.replace('" de " + N + ")"', '" of " + N + ")"' if l == 'en' else '" sur " + N + ")"').replace("</strong> de '", "</strong> of '" if l == 'en' else "</strong> sur '").replace('" de 40 · "', '" of 40 · "' if l == 'en' else '" sur 40 · "')
    s = s.replace('" de 20', '" of 20' if l == 'en' else '" sur 20').replace('"120 de 120"', '"120 of 120"' if l == 'en' else '"120 sur 120"')
    for n in ('27', '21', '48'): s = s.replace(f'" de {n} · "', f'" of {n} · "' if l == 'en' else f'" sur {n} · "')
    s = s.replace('" de 3)."', '" of 3)."' if l == 'en' else '" sur 3)."').replace('.join(" e ")', '.join(" and ")' if l == 'en' else '.join(" et ")').replace("'º · '", "' · '")
    return '/* Generado por tools/espejo/testes.py: no editar aquí. */\n' + s[s.index('(function'):]
def datos(l):
    d = J(f'{l}.json'); it = J('ipip120.json')[l]; N = J('normas_us.json')
    neg = set(map(int, re.findall(r'\d+', re.search(r'BF_NEG = new Set\(\[([\s\S]*?)\]', e.lee('shared/bivec-testes-pt-data.js')).group(1))))
    b = d['big_five']; b['items'] = [{'id': f'BF{n}', 'n': n, 'd': (n - 1) % 5, 'f': ((n - 1) // 5) % 6, 'rev': n in neg, 't': t} for n, t in enumerate(it, 1)]
    for x in b['domains']: x['mean'], x['sd'] = round(N[x['code']][0] * 6, 2), round(N[x['code']][1] * 6, 2); x['fn'] = N[x['code'] + 'f']
    assert len(it) == 120 and len(neg) == 55 and len(d['holland']['items']) == 30 and len(d['cbi']['items']) == 19 and len(d['phq_gad']['items']) == 16 and len(d['rses']['items']) == 10
    return f'/* Generado por tools/espejo/testes.py desde tools/espejo/tests/{l}.json: no editar aquí. */\nwindow.BIVEC_TESTES_DATA=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
def paginas(l):
    import importlib.util, html
    sp = importlib.util.spec_from_file_location('paginas', os.path.join(A, 'paginas.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    base = e.lee('pt/phq-gad/index.html'); hdr, pie = e.plantilla(l); n = 0; V = e.VER; i = ('en', 'fr').index(l); X = html.escape
    tx = lambda t: re.sub(r' (?=[;:!?»%])', '\u00a0', re.sub(r'« ', '«\u00a0', t)) if l == 'fr' else t
    for k, d in m.PAG[l].items():
        d = {a: (tx(b) if isinstance(b, str) and a not in ('es', 'u') else b) for a, b in d.items()}; U = 'https://somosbivec.com'; ti = d['t'] + ' | BIVEC'
        assert len(ti) <= 66 and 110 <= len(d['d']) <= 162, (l, k, len(ti), len(d['d']))
        ld = {'@context': 'https://schema.org', '@graph': [{'@type': 'WebApplication', 'name': d['h'], 'url': U + d['u'], 'inLanguage': l, 'description': d['d'], 'applicationCategory': 'HealthApplication', 'operatingSystem': 'Web', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'publisher': {'@type': 'Organization', 'name': 'BIVEC Open Lab', 'url': U + '/'}},
            {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'BIVEC Open Lab', 'item': f'{U}/{l}/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Tests', 'item': f'{U}/{l}/tests/'}, {'@type': 'ListItem', 'position': 3, 'name': d['h'], 'item': U + d['u']}]},
            {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': tx(q), 'acceptedAnswer': {'@type': 'Answer', 'text': tx(a)}} for q, a in d['f']]}]}
        head = base[:base.index('<body')]
        head = re.sub(r'<html[^>]*>', f'<html lang="{l}">', head); head = re.sub(r'<title>[^<]*', '<title>' + X(ti, False), head)
        head = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda x: x.group(1) + X(d['d']), head); head = re.sub(r'(property="og:title" content=")[^"]*', lambda x: x.group(1) + X(ti), head)
        head = re.sub(r'((?:rel="canonical" href|property="og:url" content)=")[^"]*', lambda x: x.group(1) + U + d['u'], head)
        if 'property="og:locale"' in head: head = re.sub(r'property="og:locale" content="[^"]*"', f'property="og:locale" content="{e.LANGS[l]["og"]}"', head)
        else: head = head.replace('  <meta property="og:title"', f'  <meta property="og:locale" content="{e.LANGS[l]["og"]}" />\n  <meta property="og:title"', 1)
        head = re.sub(r'<script type="application/ld\+json">[\s\S]*?</script>', lambda _: '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>', head)
        if 'max-image-preview' not in head: head = head.replace('  <link rel="canonical"', '  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />\n  <link rel="canonical"', 1)
        nota = {'en': '<strong>Please note:</strong> this questionnaire is for screening, research, teaching and self-knowledge. It does not replace a diagnosis or treatment.', 'fr': '<strong>À savoir :</strong> ce questionnaire sert au dépistage, à la recherche, à l’enseignement et à la connaissance de soi. Il ne remplace ni un diagnostic ni un traitement.'}[l]
        body = f'''<body class="bpt-page" data-serie="tests">
<a class="bvc-skip-link" href="#main-content">{['Skip to main content', 'Aller au contenu principal'][i]}</a>
{hdr}<main id="main-content" class="bpt-wrap">
  <nav class="bpt-crumb" aria-label="{['Breadcrumb', "Fil d'Ariane"][i]}"><a href="/{l}/">BIVEC Open Lab</a><span>/</span><a href="/{l}/tests/">Tests</a></nav>
  <section class="bpt-hero"><span class="bpt-eyebrow">{d['k']}</span><h1>{d['h']}</h1><p class="lead">{d['p']}</p></section>
  <div id="bptTestRoot"></div>
  <section class="bpt-guia bpt-seo-extra">{d['g']}</section>
  <section class="bpt-faq" aria-label="{['Frequently asked questions', 'Questions fréquentes'][i]}"><h2 class="bpt-sec-h">{['Frequently asked questions', 'Questions fréquentes'][i]}</h2>{''.join(f'<details><summary>{tx(q)}</summary><p>{tx(a)}</p></details>' for q, a in d['f'])}</section>
  <p class="bpt-satepsi">{tx(nota)}</p>
</main>
{pie}
  <link rel="stylesheet" href="/shared/bivec-informe.css?v=20261231v467" />
  <script src="/shared/bivec-paywall.js?v={V}" defer></script>
  <script src="/shared/bivec-informe-i18n.js?v={V}" defer></script>
  <script src="/shared/bivec-informe.js?v=20270101v483" defer></script>
  <script src="/shared/i18n/{l}/bivec-testes-data.js?v={V}" defer></script>
  <script src="/shared/i18n/{l}/bivec-testes.js?v=20261231v467" defer></script>
  <script>document.addEventListener("DOMContentLoaded",function(){{if(window.BivecTestes)BivecTestes.mount("bptTestRoot","{k}");}});</script>
</body>
</html>
'''
        o = e.con_imagen(e.pon_alternos(head, d['es']) + body, d['u'], l); n += e.escribe(d['u'][1:] + 'index.html', o)
        print(l, k, 'palabras', len(re.sub(r'<[^>]+>', ' ', o[o.index('<main'):o.index('</main>')]).split()))
    return n
def imagenes():
    """Tests en portugués: su imagen de ejemplo. Páginas índice: al compartirlas sale una imagen real en su idioma."""
    n = 0
    for u in ('/pt/big-five/', '/pt/phq-gad/', '/pt/phq-9/', '/pt/gad-7/', '/pt/burnout-laboral/', '/pt/escala-rosenberg/', '/pt/orientacao-vocacional/'): n += e.escribe(u[1:] + 'index.html', e.con_imagen(e.lee(u[1:] + 'index.html'), u, 'pt'))
    for l in e.LANGS: f = e.RUTAS['/studio/'][l][1:] + 'index.html'; n += e.escribe(f, e.portada_social(e.lee(f), '/studio/', l))
    return n
if __name__ == '__main__':
    for l in ('en', 'fr'): print(l, e.escribe(f'shared/i18n/{l}/bivec-testes.js', motor(l)), e.escribe(f'shared/i18n/{l}/bivec-testes-data.js', datos(l)), paginas(l))
    print('imagenes', imagenes())

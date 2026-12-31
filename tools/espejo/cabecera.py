#!/usr/bin/env python3
"""Cabecera, menú, barra del celular y pie en inglés, portugués y francés: salen de la portada en español.
Un enlace aparece solo cuando su página existe en ese idioma (rutas.json). Uso: python3 tools/espejo/cabecera.py  y después espejo.py arma"""
import re, os, sys, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import espejo as e, menus as m
T = json.load(open(os.path.join(e.AQUI, 'cabecera.json'), encoding='utf8'))
def t(x, l):
    if x in T: return T[x][('en', 'pt', 'fr').index(l)]
    raise SystemExit('Falta en cabecera.json: ' + x)
def va(u, l):
    """Dirección en ese idioma, o None si la página todavía no existe."""
    p, h, q = u.partition('#'); r = e.ruta(p, l)
    return None if r == p else r + h + q
def menu(l):
    o = []
    for x in m.MENU:
        if len(x) == 2:
            if va(x[0], l): o.append((va(x[0], l), t(x[1], l)))
            continue
        k, tit, i, lab, its = x; n = []; 
        for y in its:
            if isinstance(y, str):
                if n and isinstance(n[-1], str): n.pop()
                n.append(t(y, l))
            elif y[0] == '/instituciones/#sst': continue
            elif va(y[0], l): n.append((va(y[0], l), t(y[1], l), t(y[2], l) if y[2] else ''))
        if k == 'comunidad': n.append((e.ALIAS[l]['/en/datasets/'],) + {'en': ('Open datasets', 'Free data to practise and replicate'), 'pt': ('Dados abertos', 'Dados grátis para praticar e replicar'), 'fr': ('Données ouvertes', 'Données gratuites pour s’exercer')}[l])
        if n and isinstance(n[-1], str): n.pop()
        if len(n) == 1 or not n: continue
        if sum(not isinstance(y, str) for y in n) == 1: y = [y for y in n if not isinstance(y, str)][0]; o.append((y[0], y[1])); continue
        o.append((k, t(tit, l), i, t(lab, l), n))
    return o
SEP = '<div class="bvc-dd-label">'
def piezas(l):
    s = e.lee('index.html'); H = re.search(r'<header id="siteHeader"[\s\S]*?</header>', s).group(0); F = re.search(r'<footer class="bvc-ftr"[\s\S]*?</footer>', s).group(0)
    H = re.sub(r'<nav class="bvc-nav"[\s\S]*?</nav>', lambda _: m.nav(menu(l), t('Navegación principal', l)), H)
    H = H.replace('href="/" aria-label="BIVEC Open Lab, inicio"', f'href="/{l}/" aria-label="{t("BIVEC Open Lab, inicio", l)}"')
    for a in ('Buscar herramienta, test o pregunta — Ctrl K', 'Cambiar entre modo claro y oscuro', 'Abrir menú', 'Iniciar sesión', 'Mi cuenta'): H = H.replace(a, t(a, l))
    m._DOCK_CFG[l] = (t('Navegación principal del celular', l), [(va(u, l) or f'/{l}/', t(n, l), i) for u, n, i in m._DOCK_CFG['es'][1] if va(u, l)], t('Buscar', l), t('Menú', l))
    a, links, sl, ml = m._DOCK_CFG[l]
    dock = f'<nav class="bvm-tabs no-print" aria-label="{a}">' + ''.join(f'<a href="{h}">{m._DOCK_ICO[i]}<span>{n}</span></a>' for h, n, i in links) + f'<button type="button" data-busca>{m._DOCK_ICO["search"]}<span>{sl}</span></button><span data-slot5 style="display:contents"><button type="button" data-menu aria-label="{ml}">{m._DOCK_ICO["menu"]}<span>{ml}</span></button></span></nav>'
    H = H.replace('href="/app/"', f'href="{e.ALIAS[l]["/app/"]}"')
    H += f'\n<div id="bvcMobDrawer" class="bvc-mob-drw" hidden>\n  <nav class="bvc-mob-list" aria-label="{t("Navegación móvil", l)}"></nav>\n</div>\n<div id="bvcMobBackdrop" class="bvc-mob-bg" hidden></div>\n{dock}'
    F = F.replace('href="/" aria-label="BIVEC Open Lab, inicio"', f'href="/{l}/" aria-label="{t("BIVEC Open Lab, inicio", l)}"')
    def col(c):
        L = re.findall(r'<a href="([^"]*)"([^>]*)>([^<]*)</a>', c.group(0)); h = re.search(r'bvc-ftr-h">([^<]*)', c.group(0)).group(1)
        if h == 'Idiomas':
            return f'<div class="bvc-ftr-col">\n        <p class="bvc-ftr-h">{t("Idiomas", l)}</p>\n        <a href="/en/">English</a>\n        <a href="/pt/">Português</a>\n        <a href="/fr/">Français</a>\n        <a href="/">Español</a>\n      </div>'
        if h == 'Psicosocial LATAM': return ''
        k = ''.join(f'\n        <a href="{va(u, l)}"{x}>{t(n, l)}</a>' for u, x, n in L if va(u, l) and va(u.split('#')[0], l))
        if not k: return ''
        return f'<div class="bvc-ftr-col">\n        <p class="bvc-ftr-h">{t(h, l)}</p>{k}\n      </div>'
    F = re.sub(r'<div class="bvc-ftr-col">[\s\S]*?</div>', col, F)
    F = re.sub(r'(<p>|<span>)([^<]{20,})(</p>|</span>)', lambda x: x.group(1) + t(x.group(2), l) + x.group(3), F)
    if 'href="/en/">English</a>' not in F:
        i = F.index('</div>\n    <div class="bvc-ftr-bot">')
        F = F[:i] + f'  <div class="bvc-ftr-col">\n        <p class="bvc-ftr-h">{t("Idiomas", l)}</p>\n        <a href="/en/">English</a>\n        <a href="/pt/">Português</a>\n        <a href="/fr/">Français</a>\n        <a href="/">Español</a>\n      </div>\n    ' + F[i:]
    return H, F
def buscador():
    """Buscador: en cada idioma, solo páginas de ese idioma. Los datos van dentro de bivec-cmdk.js, entre /*BUSCA*/ y /*FIN*/."""
    import subprocess, html
    s = e.lee('shared/bivec-cmdk.js'); s = re.sub(r'/\*BUSCA\*/[\s\S]*?/\*FIN\*/', '/*BUSCA*/{}/*FIN*/', s); e.escribe('shared/bivec-cmdk.js', s)
    es = json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(require("./shared/bivec-cmdk.js").buildCatalog("es").map(x=>[x.id,x.group,x.url,x.kw])))'], cwd=e.RAIZ))
    limpia = lambda x: html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', x))).strip(); B = {}
    for l in ('en', 'pt', 'fr'):
        o = []; vistos = set()
        def pon(i, g, u, kw):
            if u in vistos: return
            vistos.add(u); x = e.lee(u[1:].split('#')[0] + 'index.html'); h = limpia(re.search(r'<h1[^>]*>([\s\S]*?)</h1>', x).group(1)); d = limpia(re.search(r'name="description" content="([^"]*)', x).group(1)); d = d if len(d) < 92 else d[:88].rsplit(' ', 1)[0] + '…'
            t = limpia(re.search(r'<title>([^<]*)', x).group(1)).split(' | ')[0]
            o.append({'id': i, 'group': g, 'url': u, 'title': h if len(h) < 80 else t, 'sub': d, 'kw': (kw + ' ' + t).lower()})
        for i, g, u, kw in es:
            r = va(u, l)
            if r and u != '/app/': pon(i, g, r, kw)
        pon('hub-' + l, 'page', f'/{l}/', 'home inicio accueil bivec')
        pon('hub-' + l + '-ds', 'page', e.ALIAS[l]['/en/datasets/'], 'datasets open data dados abertos donnees csv')
        o.append({'id': 'hub-app', 'group': 'page', 'url': e.ALIAS[l]['/app/'], 'title': t('Mi cuenta', l), 'sub': {'en': 'Sign in, saved logo and Pro', 'pt': 'Entrar, logo salvo e Pro', 'fr': 'Connexion, logo enregistré et Pro'}[l], 'kw': 'account login sign in pricing plans conta entrar preços planos compte connexion prix tarifs'})
        B[l] = o
    return e.escribe('shared/bivec-cmdk.js', s.replace('/*BUSCA*/{}/*FIN*/', '/*BUSCA*/' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + '/*FIN*/'))
def main():
    n = 0
    for l in ('en', 'pt', 'fr'):
        H, F = piezas(l); s = H + '\n<!--MAIN-->\n' + F + '\n'
        n += e.escribe(f'tools/espejo/plantilla/{l}.html', s)
        esp = {r[l] for r in e.RUTAS.values() if e.refleja(r, l)}
        for f in glob.glob(f'{e.RAIZ}/{l}/**/index.html', recursive=True):
            p = os.path.relpath(f, e.RAIZ)
            if '/' + p[:-10] in esp: continue
            s = e.lee(p); fin = '\n' if '\r\n' not in s else '\r\n'
            t2 = re.sub(r'<header id="siteHeader"[\s\S]*?</header>[\s\S]*?(?=<main|<div class="bvc-page|<!-- BIVEC:HEADER:END)', lambda _: H.split('\n<nav class="bvm-tabs')[0] + '\n', s, count=1) if '<nav class="bvm-tabs' in s and 'BIVEC:HEADER:END' in s else re.sub(r'<header id="siteHeader"[\s\S]*?</header>[\s\S]*?(?=<main)', lambda _: H + '\n', s, count=1)
            if 'BIVEC:HEADER:END' in s: t2 = re.sub(r'<nav class="bvm-tabs[\s\S]*?</nav>', lambda _: '<nav class="bvm-tabs' + H.split('\n<nav class="bvm-tabs')[1], t2, count=1)
            t2 = re.sub(r'<footer class="bvc-ftr"[\s\S]*?</footer>', lambda _: F, t2, count=1)
            t2 = e.solido(t2, l)
            if '<header id="siteHeader"' not in s: print('SIN CABECERA', p)
            n += e.escribe(p, t2)
    n += buscador(); print('cabeceras:', n)
if __name__ == '__main__': main()

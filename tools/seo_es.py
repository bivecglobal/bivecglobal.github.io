#!/usr/bin/env python3
"""Páginas en español: imagen real, preguntas, fuentes enlazadas, autor y fecha. Datos en tools/seo_es.json.
Uso: python3 tools/seo_es.py            (aplica; luego tools/espejo/todo.sh)
     python3 tools/seo_es.py img http://localhost:8788 [url...]   (vuelve a sacar las imágenes)"""
import sys, os, re, json, io, html, subprocess, datetime
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, 'espejo')); import espejo as e, laminas
D = e.SEO; IMJ = os.path.join(e.AQUI, 'imagenes.json'); E = lambda t: html.escape(t, quote=True); U = 'https://somosbivec.com'
F = lambda u: 'index.html' if u == '/' else u[1:] + ('index.html' if u.endswith('/') else '.html')
def imagenes(base, solo):
    from PIL import Image
    from playwright.sync_api import sync_playwright
    J = e.js('imagenes.json')
    def guarda(im, u, k):
        n = u.strip('/').split('/')[-1]; src = f'/{u.strip("/").split("/")[0]}/img/{k}-{n}.webp'; im = im.convert('RGB'); im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(e.RAIZ + src), exist_ok=True); im.save(e.RAIZ + src, 'WEBP', quality=82, method=6); return src
    with sync_playwright() as p:
        b = p.chromium.launch()
        for u, (k, alt, cap, tit) in D['img'].items():
            if solo and u not in solo: continue
            if k[0] == '=': src = J[k[1:]]['src']
            elif k[0] != '@': src = k
            elif k[:5] in ('@pdf:', '@doc:'):
                f, n = k[5:].rsplit(':', 1); f = ('/tmp/dx/' if k[1] == 'd' else e.RAIZ + '/') + f
                r = subprocess.run(['pdftoppm', '-r', '150', '-f', n, '-l', n, '-png', f], capture_output=True).stdout; src = guarda(Image.open(io.BytesIO(r)), u, 'hoja')
            else:
                g = b.new_page(viewport={'width': 1280, 'height': 1000}, device_scale_factor=2); g.goto(base + u); g.wait_for_timeout(2500)
                if k == '@bvi': g.close(); print('informe aparte', u); continue
                T = g.evaluate("""n=>{const t=document.querySelectorAll('main table')[n];const c=e=>{const q=e.querySelector('select');if(q)return q.selectedOptions[0]?.text||'';const i=e.querySelectorAll('input');if(i.length)return[...i].map(x=>x.value).join(' ');return e.innerText.trim()};return t&&[...t.rows].map(r=>[...r.cells].map(c))}""", int(k.split(':')[1])); g.close()
                if not T: print('SIN TABLA', u); continue
                T = [[c for c, h in zip(r, T[0]) if h != 'Acción'] for r in T[:14]]; print('  ', T[1])
                h = b.new_page(viewport={'width': 1200, 'height': 675}); h.set_content('<html lang="es"><style>*{box-sizing:border-box;margin:0}body{font-family:Inter,sans-serif;color:#0F172A;background:#fff}.k{padding:52px 56px 36px}h1{font-size:31px;line-height:1.25;color:#142B47;margin-bottom:26px}table{width:100%;border-collapse:collapse;font-size:20px;line-height:1.4}th{background:#142B47;color:#fff;text-align:left;padding:14px;font-weight:600}td{padding:13px 14px;border-bottom:1px solid #CBD5E1;vertical-align:top}td:first-child{font-weight:600}.p{display:flex;justify-content:space-between;margin-top:28px;font-size:1.125rem;font-weight:600;color:#142B47}.p span:last-child{color:#0F766E}</style><div class="k"><h1>' + E(alt) + '</h1>' + ('<p style="margin:-14px 0 22px;font-size:20px;color:#475569">Datos de ejemplo</p>' if 'ejemplo' in cap else '') + '<table>' + ''.join('<tr>' + ''.join(f'<{"th" if i == 0 else "td"}>{E(x)}</{"th" if i == 0 else "td"}>' for x in r) + '</tr>' for i, r in enumerate(T)) + '</table><div class="p"><span>BIVEC Open Lab</span><span>somosbivec.com</span></div></div>'); h.wait_for_timeout(200)
                src = guarda(Image.open(io.BytesIO(h.query_selector('.k').screenshot())), u, 'tabla'); h.close()
            w, h_ = Image.open(e.RAIZ + src).size; J[u] = {'src': src, 'w': w, 'h': h_, 'alt': alt, 'cap': cap, 'tit': tit, 'og': 0}; print(u, src, w, h_, os.path.getsize(e.RAIZ + src) // 1024, 'KB')
    json.dump(J, open(IMJ, 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
def junta_faq(s, q):
    """Si la página ya tiene preguntas desplegables, mete las nuevas al final de esa lista con su mismo diseño."""
    i = s.find('<main'); L = [m for m in re.finditer(r'<details([^>]*)>\s*<summary([^>]*)>([^<]*\?)[\s\S]*?</summary>\s*<(p|div)([^>]*)>[\s\S]*?</\4>\s*</details>', s[i:]) if '<details' not in m.group(0)[8:]]
    if not L: return None
    m = L[-1]; r = re.search(r'\?([\s\S]*?)</summary>', m.group(0)).group(1); at = re.sub(r'\s(?:open|id="[^"]*")', '', m.group(1)); f = i + m.end()
    return s[:f] + '\n<!-- BIVEC:SOLOES:INI -->' + ''.join(f'<details{at}><summary{m.group(2)}>{E(p)}{r}</summary><{m.group(4)}{m.group(5)}>{E(t)}</{m.group(4)}></details>' for p, t in q) + '<!-- BIVEC:SOLOES:FIN -->' + s[f:]
def aplica():
    m = e.lee('sitemap.xml'); hoy = datetime.date.today().isoformat(); n = 0
    for u in re.findall(r'<loc>' + U + r'(/[^<]*)</loc>\s*<lastmod>', m):
        if re.match('/(en|pt|fr)/', u): continue
        f = F(u)
        if not os.path.exists(os.path.join(e.RAIZ, f)): continue
        a = e.lee(f); s = e.quita_seo(a)
        if u in D['img'] and u in e.IMG: s = e.con_imagen(s, u, 'es')
        q = D['faq'].get(u)
        if q:
            ya = junta_faq(s, q)
            if ya: s = ya
            else: s = e.mete(s, 'BIVEC:SOLOES', '<section class="bvc-dudas" style="margin:1.75rem 0;"><h2 style="font-size:1.125rem;margin:0 0 .4rem;">Dudas frecuentes</h2>' + ''.join(f'<h3 style="font-size:1rem;margin:1.1rem 0 .3rem;">{E(p)}</h3><p style="margin:0;font-size:0.9375rem;line-height:1.65;max-width:72ch;">{E(r)}</p>' for p, r in q) + '</section>')
            if 'FAQPage' not in s: s = s.replace('</head>', '<script type="application/ld+json" data-bvc="faqes">' + json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': p, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for p, r in q]}, ensure_ascii=False) + '</script>\n</head>', 1)
        if u.startswith('/test-'): s = re.sub(r'<style data-bvc="quiz">[\s\S]*?</style>\n?', '', s).replace('</head>', '<style data-bvc="quiz">body.quiz-mode .bvc-ejemplo,body.quiz-mode .bvc-dudas{display:none}</style>\n</head>', 1)
        ld = ''.join(re.findall(r'<script type="application/ld\+json"(?: data-bvc="(?:img|faqes)")?>([\s\S]*?)</script>', s)); x = {}
        if '"author"' not in ld and u not in ('/', '/embed/', '/prensa/'): x['author'] = {'@type': 'Person', '@id': U + '/nosotros/#person', 'name': 'Jaime Alexander Imbaquingo Castro', 'url': U + '/nosotros/', 'sameAs': 'https://orcid.org/0009-0001-3526-946X'}
        if '"dateModified"' not in ld: x['dateModified'] = re.search(re.escape(U + u) + r'</loc>\s*<lastmod>([^<]*)', m)[1]
        s = e.con_fuentes(s, u, 'es', x)
        if s != a:
            n += 1; e.escribe(f, s); b = re.search(r'  <url>\s*<loc>' + re.escape(U + u) + r'</loc>[\s\S]*?</url>', m).group(0); c = re.sub(r'<lastmod>[^<]*', '<lastmod>' + hoy, b); d = e.IMG.get(u)
            if d and d['src'] not in c: c = re.sub(r'\n\s*</url>', f'\n    <image:image>\n      <image:loc>{U}{d["src"]}</image:loc>\n    </image:image>\n  </url>', c)
            m = m.replace(b, c)
        b = re.search(r'  <url>\s*<loc>' + re.escape(U + u) + r'</loc>[\s\S]*?</url>', m).group(0); i = re.search(r'<img\b[^>]*src="([^"?]+\.(?:webp|png|jpg))', s[s.find('<main'):])
        if i and '<image:' not in b:
            r = os.path.normpath(os.path.join('/' + os.path.dirname(f), i[1])); m = m.replace(b, re.sub(r'\n\s*</url>', f'\n    <image:image>\n      <image:loc>{U}{r}</image:loc>\n    </image:image>\n  </url>', b)) if os.path.exists(e.RAIZ + r) else m
    for es, r in e.RUTAS.items():  # láminas de fórmula en el mapa del sitio, para Google Imágenes
        for l in e.LANGS:
            g = r.get(l) and laminas.info(es.strip('/').split('/')[-1], l)
            if g: m = re.sub(r'(<loc>' + re.escape(U + r[l]) + r'</loc>(?:(?!</url>)[\s\S])*?)(\n\s*</url>)', lambda x: x[1] + ('' if g['src'] in x[1] else f'\n    <image:image>\n      <image:loc>{U}{g["src"]}</image:loc>\n    </image:image>') + x[2], m, count=1)
    for es, r in e.RUTAS.items():  # páginas en otros idiomas que no salen del espejo
        for l in e.LANGS:
            if r.get(l) and not e.refleja(r, l) and es in D['fuentes'] and es != '/escala-rosenberg/': n += e.escribe(r[l][1:] + 'index.html', e.con_fuentes(e.lee(r[l][1:] + 'index.html'), es, l))
    e.escribe('sitemap.xml', m); print('páginas cambiadas:', n)
imagenes(sys.argv[2], sys.argv[3:]) if sys.argv[1:2] == ['img'] else aplica()

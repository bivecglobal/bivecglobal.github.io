#!/usr/bin/env python3
"""Páginas con contenido propio en inglés, portugués y francés: planes, cuenta, privacidad, términos, acerca de y datos abiertos.
Textos en propias/textos.py; el diseño sale de instituciones/index.html. Uso: python3 tools/espejo/propias.py (después de cabecera.py)"""
import re, os, sys, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'propias'))
import espejo as e, textos as t, datos
X = html.escape; U = 'https://somosbivec.com'; V = e.VER; MOV = re.search(r'bivec-movil\.js\?v=\w+', e.lee('index.html')).group(0)
CSS = '''<style>.pr{max-width:760px;margin:0 auto}.pr .hero-head{text-align:left;margin:0 0 1.4rem;max-width:none}.pr .lead{margin:0}.pr h2{font-size:1.18rem;margin:1.9rem 0 .5rem;letter-spacing:-.015em}.pr p,.pr li{font-size:1rem;line-height:1.7}.pr p{margin:0 0 .8rem}.pr ul{margin:0 0 .8rem;padding-left:1.15rem}.pr li{margin:0 0 .45rem}.pr main a,.pr section a:not(.btn):not(.pr-pill){color:var(--brand);text-decoration:underline;text-underline-offset:2px}.pr-links,html.bvm-js main .pr-links.bvp-chips{display:flex!important;flex-flow:row wrap!important;overflow-x:visible!important;gap:.5rem!important;margin:.35rem 0 .9rem!important;padding:0!important}.pr-pill{display:inline-flex;align-items:center;min-height:38px;padding:.35rem .8rem;border:1px solid var(--line);border-radius:999px;background:var(--bg);color:var(--brand);font-size:.88rem;font-weight:600;text-decoration:none}.pr-pill:hover{border-color:var(--brand)}.pr-mig{font-size:.86rem;color:var(--muted);margin:0 0 1rem}.pr-mig a{color:var(--ok);font-weight:600}.pr-uno{margin:1.2rem auto 0;max-width:720px;text-align:center;font-size:.95rem;color:var(--muted)}.pr-uno strong{color:var(--ink)}.acc-box>summary{min-height:48px}.acc-body p{font-size:.95rem;line-height:1.65;margin:.9rem 0 0;color:var(--muted)}.cta-caja{border:1px solid var(--line);border-radius:14px;padding:1.2rem 1.25rem;margin:0 0 1rem}.cta-caja h2{margin:0 0 .4rem}.cta-fila{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:.9rem}.cta-fila .btn{width:auto;min-height:44px}.cta-ir{display:grid;gap:.6rem;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.pr section .cta-ir a{display:block;border:1px solid var(--line);border-radius:12px;padding:.9rem 1rem;text-decoration:none;color:inherit}.cta-ir strong{display:block;color:var(--ink)}.cta-ir span{font-size:.88rem;color:var(--muted)}.cta-campo{width:100%;max-width:340px;height:46px;padding:0 .8rem;border:1px solid var(--line-strong);border-radius:10px;font:inherit;font-size:16px;background:var(--bg);color:var(--ink)}.sha{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;overflow-wrap:anywhere;background:var(--subtle);border-radius:8px;padding:.6rem .7rem;margin:0 0 .7rem}.pr pre{overflow:auto;background:var(--subtle);border:1px solid var(--line);border-radius:10px;padding:.9rem;font-size:.8rem;line-height:1.55}@media(max-width:820px){.tiers-grid{grid-template-columns:1fr}}</style>'''
def cabeza(d, l, es, ld, indexa=True, alt=None):
    s = e.lee('instituciones/index.html'); h = s[:s.index('<body')]; h = re.sub(r'<html[^>]*>', f'<html lang="{e.LANGS[l]["html"]}">', h)
    h = re.sub(r'\s*<script type="application/ld\+json"[^>]*>[\s\S]*?</script>', '', h); h = re.sub(r'<title>[^<]*', '<title>' + X(d['t'], False), h)
    h = re.sub(r'((?:name="(?:description|twitter:description)"|property="og:description") content=")[^"]*', lambda m: m.group(1) + X(d['d']), h)
    h = re.sub(r'((?:name="twitter:title"|property="og:title") content=")[^"]*', lambda m: m.group(1) + X(d['t']), h)
    h = re.sub(r'((?:rel="canonical" href|property="og:url" content)=")[^"]*', lambda m: m.group(1) + U + d['u'], h)
    h = re.sub(r'[ \t]*<meta property="og:locale:alternate"[^>]*>\r?\n', '', h).replace('content="es_ES"', f'content="{e.LANGS[l]["og"]}"').replace('content="es_LA"', f'content="{e.LANGS[l]["og"]}"')
    h = re.sub(r'[ \t]*<meta name="(?:robots|keywords)"[^>]*>\r?\n', '', h); h = h.replace('<title>', f'<meta name="robots" content="{"index, follow, max-snippet:-1, max-image-preview:large" if indexa else "noindex, follow"}" />\n  <title>', 1)
    h = re.sub(r'[ \t]*<link rel="alternate" hreflang="[^>]*>\r?\n?', '', h)
    if es in e.RUTAS: h = e.pon_alternos(h, es)
    elif alt: h = re.sub(r'([ \t]*<link rel="canonical"[^>]*>)\r?\n', lambda m: m.group(1) + '\n' + ''.join(f'  <link rel="alternate" hreflang="{k}" href="{U}{p}" />\n' for k, p in alt), h, count=1)
    h = re.sub(r'\s*<script src="\.\./shared/[^>]*></script>', '', h).replace('"../', '"/')
    if ld: h = h.replace('</head>', '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': ld + [{'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'BIVEC Open Lab', 'item': f'{U}/{l}/'}, {'@type': 'ListItem', 'position': 2, 'name': d['c'], 'item': U + d['u']}]}]}, ensure_ascii=False) + '</script>\n</head>')
    return h.replace('</head>', CSS + '\n</head>')
def nb(x, l): return ''.join(p if p[:1] == '<' else re.sub(r'(?<=\S) (?=[;:!?»%$])', '\u00a0', re.sub(r'« ', '«\u00a0', p)) for p in re.split(r'(<[^>]+>)', x)) if l == 'fr' else x
def pagina(d, l, es, main, ld, js='', **k):
    H, F = e.plantilla(l); sal = {'en': 'Skip to main content', 'pt': 'Pular para o conteúdo principal', 'fr': 'Aller au contenu principal'}[l]
    H = H.replace(' aria-current="page"', '')
    o = cabeza(d, l, es, ld, **k) + f'<body>\n<a class="bvc-skip-link" href="#main-content">{sal}</a>\n{H}<main id="main-content" data-medida="amplia">\n{nb(main, l)}\n</main>\n{F}\n<script src="/shared/{MOV}" defer></script>\n{js}\n</body>\n</html>\n'
    return e.escribe(d['u'][1:] + 'index.html', o)
def planes(l):
    d = t.PLAN[l]; c = ''
    for i, (k, n, pr, per, para, li, b, pie) in enumerate(d['k']):
        bt = f'<a class="btn btn-soft" href="{b[1]}">{b[2]}</a>' if b[0] == 'a' else f'<button type="button" class="btn{" btn-soft" if i != 1 else ""}" data-plan="{b[1]}">{b[2]}</button>'
        c += f'<article class="tier-card{" featured" if i == 1 else ""}"><span class="tier-kicker">{k}</span><h2>{n}</h2><div class="tier-price">{pr} <small>{per}</small></div><p class="tier-for">{para}</p><ul class="tier-list">{"".join(f"<li>{x}</li>" for x in li)}</ul>{bt}<p class="tier-foot">{pie}</p></article>'
    nec = ''.join(f'<a href="{u}"><span>{n}</span><b{" class=g" if g else ""}>{p}</b></a>' for n, p, u, g in t.NEC[l][1])
    m = f'<div class="hero-head"><h1>{d["h"]}</h1><p class="lead">{d["p"]}</p></div>\n<div class="pq"><h2>{t.NEC[l][0]}</h2>{nec}</div>\n<section id="planes" aria-label="{d["c"]}"><div class="tiers-grid" id="tarjetas">{c}</div><p class="pr-uno">{d["u1"]}</p><p class="trust-line">{d["trust"]}</p></section>\n'
    m += f'<section class="sec"><h2>{d["cmp"]}</h2><div class="cmp-wrap" tabindex="0" role="group" aria-label="{d["cmp"]}"><table class="cmp-tbl"><thead><tr>{"".join(f"<th scope=col>{x}</th>" for x in d["th"])}</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<th scope="row" style="font-weight:500">{x}</th>' if i == 0 else f'<td class="{"cmp-no" if x == "—" else "cmp-yes"}">{x}</td>' for i, x in enumerate(f)) + '</tr>' for f in d['tb']) + '</tbody></table></div></section>\n'
    m += f'<section class="sec"><h2>{d["fh"]}</h2><div class="support-stack" style="margin-top:1rem">' + ''.join(f'<details class="acc-box"><summary>{q}<span class="acc-plus" aria-hidden="true">+</span></summary><div class="acc-body"><p>{a}</p></div></details>' for q, a in d['f']) + '</div></section>'
    P = [('Free', '0'), ('One report', '5' if l in ('en', 'fr') else '3'), ('One-Time Pass', '29'), ('BIVEC Pro', '149')]
    ld = [{'@type': 'Product', 'name': 'BIVEC Open Lab', 'description': d['d'], 'brand': {'@type': 'Brand', 'name': 'BIVEC'}, 'offers': [{'@type': 'Offer', 'name': n, 'price': p, 'priceCurrency': 'USD', 'url': U + d['u'], 'availability': 'https://schema.org/InStock'} for n, p in P]}, {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in d['f']]}]
    js = f'<script src="/shared/bivec-paywall.js?v={V}" defer></script>\n<script>document.addEventListener("click",function(e){{var b=e.target.closest&&e.target.closest("[data-plan]");if(!b||!window.BivecPaywall)return;var p=b.dataset.plan;window.BivecPaywall.open({{trigger:p==="pro_annual"?"account_plan":"study_pass",preferredPlan:p,lockPlan:true,source:"planes_{l}",onUnlocked:function(){{location.href="{t.CUENTA[l]["u"]}";}}}});}});</script>'
    return pagina(d, l, '/instituciones/', m, ld, js)
def cuenta(l):
    d = t.CUENTA[l]; x = d['x']; alt = [(k, t.CUENTA[j]['u']) for k, j in (('pt-BR', 'pt'), ('pt', 'pt'), ('en', 'en'), ('fr', 'fr'))] + [('es', '/app/'), ('x-default', '/app/')]; d = {**d, 'c': d['h']}
    m = f'''<div class="pr"><div class="hero-head"><h1>{d['h']}</h1><p class="lead">{d['p']}</p></div>
<section class="cta-caja" id="ctaFuera"><h2>{x['entrar']}</h2><div class="cta-fila"><button type="button" class="btn" data-entra="login">{x['entrar']}</button><button type="button" class="btn btn-soft" data-entra="register">{x['crear']}</button></div></section>
<section class="cta-caja" id="ctaDentro" hidden><h2 id="ctaNombre">{x['cargando']}</h2><p id="ctaCorreo" style="margin:0;color:var(--muted)"></p><p style="margin:.7rem 0 0"><strong>{x['plan']}:</strong> <span id="ctaPlan">…</span></p><div class="cta-fila"><a class="btn btn-soft" href="{t.PLAN[l]['u']}">{x['verplan']}</a><button type="button" class="btn btn-soft" id="ctaSalir">{x['salir']}</button></div></section>
<section class="cta-caja" id="ctaLogos"><h2>{x['logos']}</h2><p>{x['logosp']}</p><div id="ctaLista"></div><label class="btn btn-soft btn-auto" style="cursor:pointer;min-height:44px">{x['subir']}<input type="file" id="ctaArchivo" accept="image/png,image/jpeg,image/webp" class="bvc-oculto" style="position:absolute;width:1px;height:1px;opacity:0"></label><p id="ctaAviso" role="status" style="margin:.7rem 0 0;font-size:.92rem;color:var(--muted)"></p></section>
<section><h2>{x['hacer']}</h2><div class="cta-ir">{''.join(f'<a href="{u}"><strong>{a}</strong><span>{b}</span></a>' for u, a, b in d['a'])}</div></section>
<section class="cta-caja" id="forgot" style="margin-top:1.4rem"><h2>{x['olvido']}</h2><p>{x['olvidop']}</p><form id="ctaOlvido" class="cta-fila"><input class="cta-campo" type="email" required autocomplete="email" placeholder="{x['correo']}" aria-label="{x['correo']}"><button class="btn" type="submit">{x['enviar']}</button></form><p id="ctaOlvidoMsg" role="status" style="margin:.7rem 0 0"></p></section>
<p class="pr-mig" style="margin-top:1.4rem">{x['borrar']} {t.M}</p></div>'''
    js = f'<script src="/shared/bivec-logos.js?v={V}" defer></script>\n<script>window.BVC_CTA={json.dumps({k: x[k] for k in ("gratis", "pro", "guardado", "forma", "enviado", "error", "manual")}, ensure_ascii=False)};</script>\n<script src="/shared/bivec-cuenta-i18n.js?v={V}" defer></script>'
    return pagina(d, l, '/app/', m, None, js, indexa=False, alt=alt)
def texto(es, l):
    d = t.TEXTO[es][l]; f = lambda p: '<ul>' + ''.join(f'<li>{x}</li>' for x in p) + '</ul>' if isinstance(p, list) else (p if str(p).startswith('<div') else f'<p>{p}</p>')
    m = f'<div class="pr"><p class="pr-mig"><a href="/{l}/">BIVEC Open Lab</a> › {d["c"]}</p><div class="hero-head"><h1>{d["h"]}</h1><p class="lead">{d["p"]}</p></div>\n' + '\n'.join(f'<section><h2>{h}</h2>{"".join(map(f, ps))}</section>' for h, ps in d['s']) + '</div>'
    ld = [{'@type': 'AboutPage' if es == '/nosotros/' else 'WebPage', 'name': d['h'], 'url': U + d['u'], 'description': d['d'], 'inLanguage': e.LANGS[l]['html'], 'dateModified': '2026-12-30'}]
    if es == '/nosotros/':
        ld.append({'@type': 'Person', '@id': f'{U}/nosotros/#person', 'name': 'Jaime Alexander Imbaquingo Castro', 'jobTitle': {'en': 'Clinical Psychologist & Lead Maintainer', 'pt': 'Psicólogo Clínico e Mantenedor', 'fr': 'Psychologue clinicien et mainteneur'}[l], 'affiliation': {'@type': 'Organization', 'name': 'BIVEC Open Lab', 'url': f'{U}/{l}/'}, 'sameAs': ['https://orcid.org/0009-0001-3526-946X', 'https://github.com/bivecglobal']})
    return pagina(d, l, es, m, ld)
def main():
    n = 0
    for l in ('en', 'pt', 'fr'):
        n += planes(l) + cuenta(l) + sum(texto(es, l) for es in t.TEXTO)
        d = datos.D[l]; alt = [(k, datos.D[j]['u']) for k, j in (('pt-BR', 'pt'), ('pt', 'pt'), ('en', 'en'), ('fr', 'fr'), ('x-default', 'en'))]
        n += pagina(d, l, '-', datos.cuerpo(l), datos.ld(l), datos.JS, alt=alt)
    m = e.lee('sitemap.xml'); alt = ''.join(f'    <xhtml:link rel="alternate" hreflang="{k}" href="{U}{datos.D[j]["u"]}"/>\n' for k, j in (('pt-BR', 'pt'), ('pt', 'pt'), ('en', 'en'), ('fr', 'fr'), ('x-default', 'en')))
    for l in datos.D:
        u = U + datos.D[l]['u']; m = re.sub(r'  <url>\s*<loc>' + re.escape(u) + r'</loc>[\s\S]*?</url>\n', '', m)
        m = m.replace('</urlset>', f'  <url>\n    <loc>{u}</loc>\n    <lastmod>2026-12-29</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n{alt}  </url>\n</urlset>')
    n += e.escribe('sitemap.xml', m); print('propias:', n); return n
if __name__ == '__main__': main()

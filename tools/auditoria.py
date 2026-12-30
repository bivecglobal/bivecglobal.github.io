# Auditoría de todas las páginas: enlaces, idioma, títulos, mapa del sitio. Uso: python3 tools/auditoria.py
import sys,re,json,glob,os,html;0
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))+'/';os.chdir(R)
P=[p for p in glob.glob('**/index.html',recursive=True) if not p.startswith(('node_modules','tools/','tests/'))]+['index.html']
P=sorted({p for p in P if not p.startswith('de/')});S={('/'+p[:-10]):open(p,encoding='utf8').read() for p in P}
red=open('_redirects').read();redir={l.split()[0].rstrip('*').rstrip('/')+'/' for l in red.split('\n') if l.strip() and l[0]=='/'}
def existe(u):
    u=u.split('#')[0].split('?')[0]
    if not u:return True
    if u.endswith('/'):return u in S or u in redir or any(u.startswith(r) for r in redir if len(r)>1 and (r.rstrip('/')+'/*') in red)
    return os.path.exists(R+u[1:]) or u+'/' in S or u in red
E={};add=lambda k,x:E.setdefault(k,[]).append(x)
sm=set(re.findall(r'<loc>https://somosbivec\.com([^<]*)</loc>',open('sitemap.xml').read()))
lang=lambda u:u[1:3] if u[:4] in('/en/','/pt/','/fr/') else 'es'
T={};Dd={}
for u,s in S.items():
    noidx='noindex' in (re.search(r'name="robots" content="([^"]*)',s) or [0,''])[1]; redirpag='http-equiv="refresh"' in s
    if redirpag: continue
    t=html.unescape((re.search(r'<title>([^<]*)',s) or [0,''])[1]);d=html.unescape((re.search(r'name="description" content="([^"]*)',s) or [0,''])[1])
    if not noidx:
        if not 20<=len(t)<=65:add('título largo o corto',f'{u} {len(t)}')
        if not 80<=len(d)<=165:add('descripción fuera de rango',f'{u} {len(d)}')
        T.setdefault(t,[]).append(u);Dd.setdefault(d,[]).append(u)
        if u not in sm:add('no está en el mapa del sitio',u)
        c=(re.search(r'rel="canonical" href="https://somosbivec\.com([^"]*)',s) or [0,''])[1]
        if c!=u:add('canonical distinto',f'{u} → {c}')
        n=len(re.findall(r'<h1\b',s))
        if n!=1:add('h1 distinto de 1',f'{u} {n}')
        for x in re.findall(r'<script type="application/ld\+json"[^>]*>([\s\S]*?)</script>',s):
            try:json.loads(x)
            except Exception as e:add('JSON-LD roto',u)
        if 'max-image-preview' not in s:add('sin max-image-preview',u)
        for k,h in re.findall(r'rel="alternate" hreflang="([^"]*)" href="https://somosbivec\.com([^"]*)"',s):
            if h not in S:add('hreflang a página inexistente',f'{u} {k} {h}')
            elif 'hreflang' in S[h] and f'href="https://somosbivec.com{u}"' not in S[h]:add('hreflang no recíproco',f'{u} → {h}')
    hl=(re.search(r'<html[^>]*lang="([a-z]{2})',s) or [0,'?'])[1]
    if hl!=lang(u):add('lang de html',f'{u} {hl}')
    for a in re.findall(r'(?:href|src)="(/[^"/][^"]*|/)"',s):
        if not existe(html.unescape(a)) and not a.startswith(('/api/','/cdn-cgi/','/shared/i18n/')) :add('enlace roto',f'{u} → {a}')
    if lang(u)!='es':
        b=s[s.index('<body'):];b=re.sub(r'<(script|style)[\s\S]*?</\1>','',b)
        for a in re.findall(r'<a\b[^>]*href="(/[^"]*)"',b):
            q=a.split('?')[0].split('#')[0]
            if q.endswith('/') and lang(q)!=lang(u) and not re.search(r'<a\b[^>]*href="'+re.escape(a)+r'"[^>]*>\s*(English|Português|Français|Español)',b):add('salta de idioma',f'{u} → {a}')
    for m in re.findall(r'<img\b[^>]*>',s):
        if 'alt=' not in m:add('imagen sin alt',u)
for D,n in((T,'título repetido'),(Dd,'descripción repetida')):
    for k,v in D.items():
        if len(v)>1:add(n,f'{v}')
for u in sm:
    if u and u.endswith('/') and u not in S:add('mapa con página inexistente',u)
print(len(S),'páginas')
for k,v in sorted(E.items(),key=lambda x:-len(x[1])):
    v=sorted(set(v));print(f'\n## {k}: {len(v)}');[print('  ',x[:170]) for x in v[:14]]

#!/usr/bin/env python3
"""Páginas más ligeras: deja a la vista la primera sección y guarda el resto en secciones que se abren con un toque.
No borra texto: Google y el buscador de la página lo siguen leyendo. Se puede ejecutar varias veces. Uso: python3 tools/aligerar.py"""
import glob, pathlib, re, sys
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parent.parent
VOID = set("area base br col embed hr img input link meta source track wbr path rect circle line".split())
OMITIR = {"index.html", "terminos", "privacidad", "guias", "guides", "evaluacion", "impacto", "voluntariado", "segunda-mirada", "colaborar", "v", "instituciones", "accesibilidad"}
VER = {"es": "Ver ▾", "en": "Show ▾", "pt": "Ver ▾", "fr": "Voir ▾", "de": "Anzeigen ▾"}
class Hijos(HTMLParser):
    """Hijos directos de <main> con su posición en el texto."""
    def __init__(s, t):
        super().__init__(convert_charrefs=False); s.t = t; s.L = [0]
        for l in t.splitlines(True): s.L.append(s.L[-1] + len(l))
        s.on = False; s.k = []; s.st = []; s.ok = True; s.feed(t)
    def pos(s): a, b = s.getpos(); return s.L[a - 1] + b
    def handle_starttag(s, g, a):
        if g == "main" and not s.on: s.on = True; return
        if not s.on or g in VOID: return
        if not s.st: s.k.append([g, dict(a), s.pos(), None])
        s.st.append(g)
    def handle_startendtag(s, g, a): pass
    def handle_endtag(s, g):
        if not s.on: return
        if g == "main": s.on = False; s.fin = s.pos(); s.ok = not s.st; return
        if g in s.st:
            while s.st and s.st.pop() != g: pass
            if not s.st: s.k[-1][3] = s.t.index(">", s.pos()) + 1
def pal(x): return len(re.sub(r"<(style|script|svg)\b.*?</\1>|<[^>]+>", " ", x, flags=re.S).split())
FORM = re.compile(r"<(textarea|input|select|canvas|form)\b|<button(?![^>]*(?:copy|copiar))", re.I)
H2 = re.compile(r"<h2\b([^>]*)>(.*?)</h2>\s*", re.S)
def caja(at, tit, cuerpo, ver):
    at = re.sub(r'\sstyle="[^"]*"', "", at)
    at = re.sub(r'class="([^"]*)"', r'class="\1 bvc-sec-acc-h"', at) if "class=" in at else at + ' class="bvc-sec-acc-h"'
    return f'<details class="bvc-sec-acc"><summary class="bvc-sec-acc-sum"><h2{at}>{tit}</h2><span class="bvc-sec-acc-ico" aria-hidden="true">{ver}</span></summary><div class="bvc-sec-acc-body">\n{cuerpo}\n</div></details>'
def aligerar(s, ver, dejar=1):
    if 'hero-grid' in s: dejar = 0  # la portada ya explica de qué va
    p = Hijos(s)
    if not p.k or not p.ok or any(k[3] is None for k in p.k): return s
    B = []; act = None  # bloques: (inicio, fin, tipo)
    for g, a, i, j in p.k:
        c = a.get("class") or ""
        if g == "h2": act = [i, j, "h2"]; B.append(act)
        elif act and g not in ("section", "aside", "nav", "article") and not re.search(r"bvc-|byline|silo|cluster|related|sub-foot|bridge", c): act[1] = j
        else:
            act = None
            if g == "section" and "hero" not in c and "bridge" not in c and "rel-hub" not in c and "bvc-sec-acc" not in s[i:j]: B.append([i, j, "section"])
    n = 0; cam = []
    for i, j, t in B:
        x = s[i:j]; h = H2.search(x)
        if not h: continue
        n += 1
        faq = len(re.findall(r"<details\b", x)) >= 3
        if n <= dejar or faq or FORM.search(x) or pal(x) < 55: continue
        if t == "h2": cam.append((i, j, caja(h[1], h[2], x[h.end():], ver)))
        else:
            o = x.index(">") + 1
            if pal(x[o:h.start()]) > 14: continue
            cam.append((i, j, x[:o] + "\n" + caja(h[1], h[2], x[o:h.start()] + x[h.end():x.rindex("</section>")], ver) + "\n</section>"))
    for i, j, y in reversed(cam): s = s[:i] + y + s[j:]
    return s
if __name__ == "__main__":
    m = 0
    for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
        rel = pathlib.Path(f).relative_to(ROOT).parts
        if rel[0] in OMITIR or (len(rel) > 2 and rel[1] in OMITIR): continue
        o = open(f, encoding="utf-8", newline="").read()
        if 'class="bvc-hdr"' not in o: continue
        crlf = "\r\n" in o; s = o.replace("\r\n", "\n"); l = (re.search(r'<html[^>]*lang="(\w\w)', s) or [0, "es"])[1]
        # firma y fecha: del comienzo al final de la página
        a = s.index("<main"); z = s.rindex("</main>"); q = s[a:z]
        fm = re.search(r'<div (?:class="(?:bvc-ymyl-byline|byline)"|style="display:flex;flex-wrap:wrap;align-items:center;gap:0\.45rem 0\.7rem;font-size:0\.78rem)[^>]*>(?:(?!<div|</div>).)*?(?:Imbaquingo)(?:(?!<div|</div>).)*?</div>\s*', q, re.S)
        if fm and "bvc-autoria" not in q: s = s[:a] + q[:fm.start()] + q[fm.end():].rstrip() + '\n  <div class="bvc-autoria">' + fm[0].strip() + "</div>\n" + s[z:]
        s = aligerar(s, VER.get(l, VER["es"]))
        if crlf: s = s.replace("\n", "\r\n")
        if s != o: open(f, "w", encoding="utf-8", newline="").write(s); m += 1
    print("páginas aligeradas:", m)

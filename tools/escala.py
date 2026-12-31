"""Deja en una sola escala las esquinas, los tamaños de letra y los grosores de todas las páginas.
Se ejecuta sobre los originales (no sobre en/pt/fr generados) y es repetible: la segunda vez no cambia nada."""
import re, subprocess, sys
FUERA = re.compile(r'^(en/verify|pt/verificar|fr/verifier|de|portada|segunda-mirada|claridad|auditoria-ia|lineas-ayuda|embed)/|/(segunda-mirada|chat-support|apoio|soutien)[^/]*/|bivec-informe|tests/|chat/|soutien-en|apoio-em|voluntariado1|laminas|imagenes|escala\.py')
def rad(px):
    if px in (0, 50) or px < 8 or px > 40: return None
    return 12 if px < 14 else 16
def _r(m):
    def n(k):
        v = float(k[1]); px = v * 16 if k[2] in ('rem', 'em') else v; r = rad(px)
        return k[0] if r is None or r == px else f'{r}px'
    return m[1] + re.sub(r'(?<![\w.#-])(\d*\.?\d+)(px|rem|em)\b', n, m[2])
PASOS = [13, 14, 15, 16, 17, 18, 20, 22, 24]
def _f(m):
    v = float(m[2]); px = v * 16 if m[3] == 'rem' else v
    if px > 24.5 or px < (9.5 if m[3] == 'rem' else 12.7): return m[0]  # nada por debajo de 13 px en pantalla; los px de los gráficos no se tocan
    c = min(PASOS, key=lambda p: abs(p - px)); return m[0] if abs(c - px) < .01 else m[1] + f'{c/16:.4f}'.rstrip('0').rstrip('.') + 'rem'
def uno(s):
    s = re.sub(r'(border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:)([^;}"\']+)', _r, s)
    s = re.sub(r'(font-size\s*:\s*)(\d*\.?\d+)(rem|px)\b', _f, s)
    return re.sub(r'(font-weight\s*:\s*)(650|750|800)\b', r'\g<1>700', s)
if __name__ == '__main__':
    n = 0
    for f in subprocess.check_output(['git', 'ls-files', '*.html', '*.css', 'tools/espejo/*.py', 'tools/*.py', 'tools/espejo/textos/*.json', 'tools/espejo/extra/*', 'tools/espejo/propias/*', 'shared/studio/*-ui.js', 'shared/careless-audit/cleaner-ui.js', 'shared/bivec-docx-apa7.js', 'shared/bivec-chrome.js', 'shared/bivec-accion.js', 'shared/bivec-smart-input.js', 'shared/bivec-paywall.js', 'shared/bivec-pii-guard.js', 'shared/bivec-testes.js'], text=True).split('\n'):
        if not f or FUERA.search(f): continue
        a = open(f, encoding='utf8').read(); b = uno(a)
        if a != b: n += 1; print(f); open(f, 'w', encoding='utf8').write(b)
    print("archivos ajustados:", n)

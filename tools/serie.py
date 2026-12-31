#!/usr/bin/env python3
"""Serie gráfica BIVEC: un dibujo por familia, todos con las piezas del logo (bloque redondeado y barra verde).
Escribe el bloque SERIE de shared/bivec-chrome.css. Uso: python3 tools/serie.py"""
import pathlib, urllib.parse, math
N, T, A, Z = "#1F4A7A", "#14B8A6", "#E3A33B", "#5B8DC9"
W, H = 720, 400
def r(x, y, w, h, c, o, rx=None): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{min(w,h)/2 if rx is None else rx}" fill="{c}" fill-opacity="{o}"/>'
def ci(x, y, q, c, o): return f'<circle cx="{x}" cy="{y}" r="{q}" fill="{c}" fill-opacity="{o}"/>'
def tests():  # perfil: barras de distinto largo
    o = ""
    for i, (a, b) in enumerate([(150, 330), (90, 470), (210, 300), (120, 520), (60, 380), (180, 430), (110, 280)]):
        y = 26 + i * 50; x = W - b - 10 - a // 3
        o += r(x, y, b, 18, N, .09) + r(x, y, int(b * [.62, .8, .5, .35, .7, .55, .9][i]), 18, T if i in (1, 4) else (Z if i == 3 else N), .42 if i in (1, 4) else .24)
    return o
def datos():  # columnas, puntos y tendencia
    hs = [70, 110, 95, 150, 190, 170, 230, 275, 250, 320]; o = ""
    for i, h in enumerate(hs): o += r(130 + i * 58, 380 - h, 34, h, T if i == 7 else N, .34 if i == 7 else .10, 10)
    pts = [(147 + i * 58, 350 - h * .92) for i, h in enumerate(hs)]
    o += '<polyline points="' + " ".join(f"{x},{y:.0f}" for x, y in pts) + f'" fill="none" stroke="{Z}" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    return o + "".join(ci(x, round(y), 7, Z if i % 3 else T, .8) for i, (x, y) in enumerate(pts))
def riesgo():  # mapa de niveles
    m = ["0001021", "0012110", "1021001", "0110210", "2001100", "0100012"]; o = ""
    for y, l in enumerate(m):
        for x, k in enumerate(l): o += r(188 + x * 74, 14 + y * 62, 62, 50, (N, T, A)[int(k)], (.09, .36, .5)[int(k)], 12)
    return o
def proyecto():  # red de personas y datos
    P = [(560, 90, 26), (430, 60, 14), (660, 190, 18), (470, 190, 34), (330, 140, 18), (580, 300, 22), (400, 310, 16), (290, 250, 12), (680, 60, 11), (220, 170, 9), (500, 360, 10)]
    E = [(0, 1), (0, 2), (0, 3), (1, 3), (1, 4), (3, 4), (3, 5), (3, 6), (2, 5), (4, 7), (6, 7), (0, 8), (4, 9), (7, 9), (6, 10), (5, 10)]
    o = "".join(f'<path d="M{P[a][0]} {P[a][1]}L{P[b][0]} {P[b][1]}" stroke="{N}" stroke-opacity=".2" stroke-width="3"/>' for a, b in E)
    return o + "".join(f'<rect x="{x-q}" y="{y-q}" width="{2*q}" height="{2*q}" rx="{q*.45:.0f}" fill="{T if i in (0, 6) else Z if i in (4, 5) else N}" fill-opacity="{.5 if i in (0,4,5,6) else .24}"/>' for i, (x, y, q) in enumerate(P))
def uri(b): return 'url("data:image/svg+xml,' + urllib.parse.quote(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{b}</svg>', safe=" ='/:;,.()-") .replace("%22", "'") + '")'
CSS = "/* SERIE:INICIO (generado por tools/serie.py) */\n" + "\n".join(f'body[data-serie="{k}"]{{--serie:{uri(f())}}}' for k, f in dict(tests=tests, datos=datos, riesgo=riesgo, proyecto=proyecto).items()) + """
body[data-serie]{position:relative;margin:0}
body[data-serie]::before{content:"";position:absolute;z-index:-1;top:60px;left:0;right:0;height:440px;background:linear-gradient(180deg,#EDF4FA 0%,#F6FAFC 50%,rgba(246,250,252,0) 100%);pointer-events:none}
@media(min-width:901px){body[data-serie]::after{content:"";position:absolute;z-index:-1;top:60px;right:max(0px,calc(50% - 720px));width:min(600px,43vw);height:360px;background:var(--serie) right top/contain no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 45%),linear-gradient(180deg,#000 55%,transparent);mask:linear-gradient(90deg,transparent,#000 45%),linear-gradient(180deg,#000 55%,transparent);-webkit-mask-composite:source-in;mask-composite:intersect;pointer-events:none}}
/* Una sola medida: el contenido empieza donde empieza el logo */
body[data-serie]>main:not(.smr-main):not(.vol-main){box-sizing:border-box}
@media(min-width:901px){
body[data-serie]>main[data-medida]{max-width:1160px!important;padding-left:20px!important;padding-right:20px!important}
body[data-serie] :is(.wrap,.vp-wrap,.smr-in):not(.vp-wrap .vp-wrap){max-width:1160px;padding-left:20px;padding-right:20px}
body[data-serie] h1+div[style*="font-size:0.8125rem"]{max-width:740px}
body[data-serie]>main[data-medida="lectura"]>:is(p,ul,ol){max-width:76ch}
}
/* Enlaces sin estilo propio */
:where(body[data-serie] main a:not([class])){color:#0B5C8A}
/* Títulos: dos tamaños en todo el sitio */
body[data-serie] main h1{font-weight:700!important;letter-spacing:-.028em!important;line-height:1.12!important;font-size:clamp(1.75rem,1.2rem + 2vw,2.7rem)!important;text-wrap:balance}
@media(min-width:901px){body[data-serie] main h1{max-width:740px}}
body[data-serie][data-bvc-tool] main h1{font-size:clamp(1.55rem,1.2rem + 1.3vw,2.15rem)!important}
.tool-card .tool-top{min-height:30px}
@media(max-width:900px){body[data-serie]::before{top:52px}}
/* SERIE:FIN */
"""
if __name__ != "__main__": raise SystemExit("Ejecutar directamente")
p = pathlib.Path(__file__).resolve().parent.parent / "shared/bivec-chrome.css"
s = p.read_text(encoding="utf-8")
if "/* SERIE:INICIO" in s: s = s[:s.index("/* SERIE:INICIO")] + CSS + s[s.index("/* SERIE:FIN */") + 16:]
else: s += CSS
p.write_text(s, encoding="utf-8"); print("CSS de la serie:", len(CSS))

#!/usr/bin/env python3
"""PDF de la Escala de Rosenberg (cuestionario y calificación), con los mismos ítems que la página. Uso: python3 tools/pdf_rosenberg.py"""
import re, os
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s = open(R + '/escala-rosenberg/index.html', encoding='utf8').read()
I = re.findall(r'\{ n: (\d+), rev: (?:true|false),\s*t: "([^"]+)"', s); assert len(I) == 10
CSS = '@page{size:A4;margin:16mm 16mm 14mm}*{box-sizing:border-box}body{font:11.5pt/1.45 Inter,Arial,sans-serif;color:#0F172A;margin:0}h1{font-size:19pt;color:#142B47;margin:0 0 2mm}h2{font-size:13pt;color:#142B47;margin:6mm 0 2mm}p{margin:0 0 3mm}.c{display:flex;gap:6mm;margin:4mm 0 5mm}.c span{flex:1;border-bottom:1px solid #64748B;padding-bottom:1mm;font-size:10pt}table{width:100%;border-collapse:collapse}th{background:#142B47;color:#fff;font-size:9.5pt;padding:2.4mm 1.5mm;text-align:center}th:first-child{text-align:left;padding-left:3mm}td{border-bottom:1px solid #CBD5E1;padding:2.7mm 1.5mm;text-align:center}td:first-child{text-align:left;padding-left:3mm}.o{display:inline-block;width:6.4mm;height:6.4mm;border:1.4px solid #142B47;border-radius:50%;font-size:9pt;line-height:5.9mm;text-align:center}.f{margin-top:7mm;font-size:8.8pt;color:#475569}.s{break-before:page}.b td{padding:2.6mm 3mm;text-align:left}.b th{text-align:left;padding-left:3mm}'
H = f'''<html lang="es"><head><title>Escala de Autoestima de Rosenberg en español (PDF para imprimir) | BIVEC Open Lab</title><meta name="author" content="BIVEC Open Lab"><meta name="description" content="Cuestionario de 10 preguntas y hoja de calificación"><style>{CSS}</style></head><body>
<h1>Escala de Autoestima de Rosenberg</h1><p>Lee cada frase y marca el número que mejor te describe. No hay respuestas correctas ni incorrectas.</p>
<div class="c"><span>Código:</span><span>Edad:</span><span>Fecha:</span></div>
<table><tr><th>Frase</th><th style="width:21mm">Muy en desacuerdo</th><th style="width:21mm">En desacuerdo</th><th style="width:21mm">De acuerdo</th><th style="width:21mm">Muy de acuerdo</th></tr>{''.join(f"<tr><td>{n}. {t}</td>" + ''.join(f'<td><span class="o">{k}</span></td>' for k in (1,2,3,4)) + '</tr>' for n, t in I)}</table>
<p class="f">Rosenberg, M. (1965). Society and the adolescent self-image. Princeton University Press. Uso libre para educación e investigación, citando al autor. Descargado de somosbivec.com/escala-rosenberg/</p>
<div class="s"><h1>Cómo se califica</h1><p>Esta hoja es para quien aplica la escala. No la entregues a quien responde.</p>
<table class="b"><tr><th>Preguntas</th><th>Qué hacer</th></tr><tr><td>1, 2, 4, 6 y 7</td><td>Suma el número marcado.</td></tr><tr><td>3, 5, 8, 9 y 10</td><td>Resta el número marcado a 5 y suma el resultado. Un 1 vale 4, un 2 vale 3, un 3 vale 2 y un 4 vale 1.</td></tr></table>
<h2>Qué significa el total (de 10 a 40)</h2><table class="b"><tr><th>Total</th><th>Autoestima</th></tr><tr><td>30 a 40</td><td>Elevada</td></tr><tr><td>26 a 29</td><td>Media</td></tr><tr><td>10 a 25</td><td>Baja: conviene explorar qué la está afectando</td></tr></table>
<h2>Hoja de cálculo</h2><table class="b"><tr><th>Suma de 1, 2, 4, 6 y 7</th><th>Suma de 3, 5, 8, 9 y 10 (ya invertidas)</th><th>Total</th></tr><tr><td style="height:14mm"></td><td></td><td></td></tr></table>
<h2>Antes de interpretar</h2><p>El resultado es orientativo y no es un diagnóstico. Compáralo con valores de referencia de personas de edad y país parecidos. Si alguien expresa ideas de hacerse daño, busca ayuda profesional de inmediato.</p>
<p>Para calificar en línea y descargar el informe en Word: somosbivec.com/escala-rosenberg/</p></div></body></html>'''
f = R + '/escala-rosenberg/archivos/Escala_de_Rosenberg_Autoestima_PDF_BIVEC.pdf'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.set_content(H); g.pdf(path=f, prefer_css_page_size=True, print_background=True, tagged=True)
print(os.path.getsize(f))

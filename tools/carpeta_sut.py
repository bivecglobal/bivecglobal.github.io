#!/usr/bin/env python3
"""Pone el recuadro de la carpeta SUT en las páginas de Ecuador. Se puede repetir. Uso: python3 tools/carpeta_sut.py"""
import re
from pathlib import Path
R = Path(__file__).resolve().parent.parent / "riesgo-psicosocial-ecuador"
EJ = "/riesgo-psicosocial-ecuador/archivos/Ejemplo_Documento_Maestro_MDT58_SUT_60_Empleados_BIVEC.docx"
# página, origen para medir, texto que queda justo después del recuadro, frase
P = [("index.html", "guia", '<section id="marco2026" class="sec">', "Informe, plan anual y Excel con los indicadores, con el logo de tu empresa."),
 ("registro-sut-indicadores/index.html", "registro", "<h2>3. Checklist de la Carpeta", "Informe, plan anual y Excel con los dos indicadores ya calculados, con el logo de tu empresa."),
 ("reglamento-sisat-00004-2026/index.html", "sisat", "<h2>1. Las 5 Categorías", "Informe, plan anual y Excel con los indicadores, con el logo de tu empresa."),
 ("protocolo-acoso-laboral-mdt-2025-102-186/index.html", "acoso", "<h2>2. Los 4 ejes", "Informe, plan anual y Excel. Incluye las alertas de acoso y discriminación del cuestionario."),
 ("recursos/index.html", "recursos", "<h2>Por qué reemplazar las plantillas", "Si no quieres llenar las plantillas a mano: informe, plan anual y Excel con tus resultados y tu logo.")]
V = "20270101v494"
for f, o, antes, txt in P:
    p = R / f; s = p.read_text(encoding="utf8")
    s = re.sub(r"\s*<!-- CARPETA:INI -->.*?<!-- CARPETA:FIN -->\n?", "\n", s, flags=re.S)
    i = s.index(antes); i = s.rindex("\n", 0, i) + 1
    caja = f'''  <!-- CARPETA:INI --><aside class="bvc-carpeta" aria-label="Carpeta para el SUT">
    <div><p class="bvc-carpeta-t">Los documentos para el SUT, ya armados</p>
    <p>{txt}</p>
    <p>Tu equipo responde desde el celular y tú descargas los archivos. Un profesional habilitado debe revisarlos y firmarlos.</p></div>
    <div><p class="bvc-carpeta-p">$29 <small>una vez, hasta 500 trabajadores</small></p>
    <button type="button" class="btn" data-carpeta data-origen="{o}">Comprar la carpeta</button>
    <a href="{EJ}" download>Ver un ejemplo en Word</a>
    <a href="/app/?view=grupos&amp;inst=mdt58&amp;mode=register" rel="nofollow">Empezar gratis y pagar al descargar</a>
    <p class="bvc-carpeta-m" role="status"></p></div>
  </aside><!-- CARPETA:FIN -->
'''
    s = s[:i] + caja + s[i:]
    s = re.sub(r'\s*<script src="/shared/bivec-carpeta\.js[^>]*></script>', "", s)
    s = s.replace("</body>", f'<script src="/shared/bivec-carpeta.js?v={V}" defer></script>\n</body>', 1)
    p.write_text(s, encoding="utf8"); print(f)

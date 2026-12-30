#!/usr/bin/env python3
"""Imagen real del informe de cada test en inglés, portugués y francés, con respuestas de ejemplo; la anota en imagenes.json.
Uso: python3 tools/espejo/imagenes_tests.py http://localhost:8788 [en pt fr]   (después: todo.sh)"""
import sys, os, json, io, re
from playwright.sync_api import sync_playwright
from PIL import Image
import espejo as e
T = {  # clave: (preguntas, patrón de respuestas, {idioma: (url, archivo, alt)})
 'big_five': (120, [3, 2, 3, 3, 1, 3, 1, 3, 2, 2, 4], {
  'en': ('/en/big-five-personality-test/', 'big-five-personality-test-report-example', 'Example Big Five personality test report with the five trait scores'),
  'pt': ('/pt/big-five/', 'exemplo-relatorio-teste-big-five', 'Exemplo de relatório do teste de personalidade Big Five com a pontuação dos cinco fatores'),
  'fr': ('/fr/test-big-five/', 'exemple-rapport-test-big-five', 'Exemple de rapport du test de personnalité Big Five avec les scores des cinq dimensions')}),
 'phq_gad': (16, [1, 1, 2, 1, 0, 1, 1, 0, 0, 1, 1, 2, 1, 0, 1, 1], {
  'en': ('/en/phq-9-gad-7-test/', 'phq-9-gad-7-report-example', 'Example PHQ-9 and GAD-7 report with depression and anxiety scores'),
  'pt': ('/pt/phq-gad/', 'exemplo-relatorio-phq-9-gad-7', 'Exemplo de relatório PHQ-9 e GAD-7 com a pontuação de depressão e ansiedade'),
  'fr': ('/fr/test-phq-9-gad-7/', 'exemple-rapport-phq-9-gad-7', 'Exemple de rapport PHQ-9 et GAD-7 avec les scores de dépression et d’anxiété')}),
 'cbi': (19, [1, 2, 0, 1, 3, 2], {
  'en': ('/en/burnout-test-cbi/', 'copenhagen-burnout-inventory-report-example', 'Example Copenhagen Burnout Inventory (CBI) report with personal, work and client burnout scores'),
  'pt': ('/pt/burnout-laboral/', 'exemplo-relatorio-teste-burnout-cbi', 'Exemplo de relatório do teste de burnout CBI com as pontuações pessoal, no trabalho e com clientes'),
  'fr': ('/fr/test-burnout-cbi/', 'exemple-rapport-test-burnout-cbi', 'Exemple de rapport du test de burnout CBI avec les scores personnel, professionnel et relationnel')}),
 'rses': (10, [2, 2, 1, 2, 1, 1, 2, 1, 1, 2], {
  'en': ('/en/rosenberg-self-esteem-scale/', 'rosenberg-self-esteem-scale-report-example', 'Example Rosenberg Self-Esteem Scale report with the total score'),
  'pt': ('/pt/escala-rosenberg/', 'exemplo-relatorio-escala-autoestima-rosenberg', 'Exemplo de relatório da Escala de Autoestima de Rosenberg com a pontuação total'),
  'fr': ('/fr/echelle-estime-de-soi-rosenberg/', 'exemple-rapport-echelle-estime-de-soi-rosenberg', 'Exemple de rapport de l’échelle d’estime de soi de Rosenberg avec le score total')}),
 'holland': (30, [4, 3, 1, 2, 4, 0, 3], {
  'en': ('/en/holland-code-career-test/', 'holland-code-riasec-report-example', 'Example Holland code (RIASEC) career test report with the six interest scores'),
  'pt': ('/pt/orientacao-vocacional/', 'exemplo-relatorio-teste-vocacional-riasec', 'Exemplo de relatório do teste vocacional de Holland (RIASEC) com os seis interesses'),
  'fr': ('/fr/test-holland-riasec/', 'exemple-rapport-test-holland-riasec', 'Exemple de rapport du test d’orientation de Holland (RIASEC) avec les six scores d’intérêt')}),
}
CAP = {'en': 'Results section of the report you get at the end, filled in with sample answers.', 'pt': 'Parte de resultados do relatório que você recebe no final, preenchida com respostas de exemplo.', 'fr': 'Partie des résultats du rapport que vous obtenez à la fin, remplie avec des réponses d’exemple.'}
CSS = '.bvi-hoja{padding:34px 44px!important;box-shadow:none!important;min-height:0!important}.bvi-hoja>*:not(.bvi-run):not(h1):not(.sub):not(.ver),.bvi-hoja .bvi-s button,.bvi-hoja [class*=add],.bvi-hoja .bvi-frases{display:none!important}.bvi-ribbon,[aria-live]{display:none!important}'
def main(base, ls):
    D = e.js('imagenes.json')
    with sync_playwright() as p:
        b = p.chromium.launch()
        for k, (n, pat, L) in T.items():
            for l in ls:
                u, arch, alt = L[l]; c = b.new_context(viewport={'width': 1100, 'height': 1000}, device_scale_factor=2); g = c.new_page()
                g.goto(base + u); g.wait_for_timeout(600); g.check('#bptCons'); g.click('[data-act=empezar]')
                for i in range(n):
                    g.evaluate('([i,v])=>{const o=document.querySelectorAll(".bpt-opt");o[v%o.length].click()}', [i, pat[i % len(pat)]]); g.wait_for_timeout(430)
                    if g.locator('.bpt-aviso').count(): g.wait_for_timeout(1000); g.click('.bpt-aviso button')
                g.wait_for_timeout(800); g.click('#bptOpenReport'); g.wait_for_timeout(1200)
                g.evaluate("()=>{const h=document.querySelector('.bvi-hoja'),s=[...h.querySelectorAll('.bvi-s')];s.find(x=>/^\\s*III\\./.test(x.innerText)).classList.add('ver')}"); g.add_style_tag(content=CSS); g.wait_for_timeout(300)
                im = Image.open(io.BytesIO(g.query_selector('.bvi-hoja').screenshot())).convert('RGB'); im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
                src = f'/{l}/img/{arch}.webp'; f = e.RAIZ + src; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f, 'WEBP', quality=84, method=6)
                D[u] = {'src': src, 'w': 1200, 'h': im.height, 'alt': alt, 'cap': CAP[l]}; print(l, src, im.size, os.path.getsize(f) // 1024, 'KB'); c.close()
    json.dump(D, open(e.AQUI + '/imagenes.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
main(sys.argv[1], sys.argv[2:] or ['en', 'pt', 'fr'])
